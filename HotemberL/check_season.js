(()=>{
// Isolated headless fixture. Keep game logic, skip DOM painting, music and repeated disk writes.
const factor=SPEED_FACTOR,speed=Math.abs(factor),check=(ok,msg)=>{if(!ok)throw Error(msg)}
clearInterval(patienceInterval)
let seed=2741
Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
render=refreshCounter=paintShiftHud=toast=show=animateService=save=updateRaceHud=()=>{}
route='cook'
db=newGame();db.introSeen=db.starterSpun=true
db.settings.assist=factor<0;db.settings.sound=false;db.settings.motion=false
migrateDiner()
check(db.currencies.fish===150&&hallTotalSeats()===4,'initial state')
let peakBytes=0,planned=0,parties=0,won=0,spent=0,missed=0,lowest=150
const kit=Object.keys(db.recipes),periods=[]
for(let n=1;n<=30;n++){
 db.menu=kit.slice(0,menuLimit())
 function replenish(){
  const q=quickQuote()
  if(!Object.keys(q.missing).length)return
  const before=db.currencies.fish
  buyQuick(q.cost,q.loan)
  spent+=before-db.currencies.fish
  check(db.currencies.fish>=0,'negative wallet')
  lowest=Math.min(lowest,db.currencies.fish)
 }
 replenish()
 draftMenu=db.menu.slice()
 // Reset schedule randomness per shift so different cooking speeds see the same itinerary within each tier.
 seed=193007+n*907
 startMenuShift()
 const sh=ensureShift()
 check(sh.active,'cannot open '+n+' with '+db.currencies.fish)
 planned+=sh.maxGuests
 if(sh.partySize)parties++
 let cooking=null,readyAt=0
 while(!shiftFinished()){
  check(sh.elapsed<sh.duration+400,'stuck '+n)
  tickPatience()
  if(pendingOrders().some(o=>Object.keys(o.short).length)||sh.regular.length&&!db.menu.some(k=>portions(k)))replenish()
  for(const o of pendingOrders().sort((a,b)=>a.patienceLeft-b.patienceLeft)){
   if(!o.place&&freePlace(o))admit(o)
  }
  if(!pendingOrders().includes(cooking)){
   cooking=hallOrders().sort((a,b)=>a.patienceLeft-b.patienceLeft)[0]
   if(!cooking)continue
   route='cook';seatIndex=queue().indexOf(cooking)
   check(RecipeInventoryEngine.validateDishStock(cooking.recipe).ok,'unfunded dish '+n)
   cooking.prep={cut:required(cooking).map(x=>x[1]),taste:guest(cooking.guest).taste.slice(),stage:2}
   readyAt=sh.elapsed+Math.round(speed*(sh.help?.85:1)*BALANCE.cookSeconds[sh.tier])
  }
  if(sh.elapsed>=readyAt){
   // Alternating exact and slightly off target, scored by the shipping engine.
   if(sh.served%2)cooking.prep.taste[0]=Math.abs(cooking.prep.taste[0]-1.3)
   const oldStrikes=cooking.strikes
   check(current()===cooking,'wrong ticket '+JSON.stringify({n,seatIndex,queue:queue()}))
   serve()
   check(!pendingOrders().includes(cooking)||cooking.strikes!==oldStrikes,'serve no-op '+JSON.stringify({n,cooking,stock:RecipeInventoryEngine.validateDishStock(cooking.recipe)}))
   if(cooking.strikes&&pendingOrders().includes(cooking))cooking=null
   check(Object.values(db.fridgeGrams).every(x=>x>=0),'negative stock')
  }
 }
 check(sh.partySent===sh.partySize&&sh.shown<=sh.maxGuests,'guest cap '+n)
 if(sh.bonus)won++
 missed+=sh.shown-sh.served
 endRealShift()
 if(munPending())munClose()
 check(db.completedShifts===n&&db.mun.shifts===n,'empty shift '+JSON.stringify({n,sh,mun:db.mun,completed:db.completedShifts,fish:db.currencies.fish,fridge:db.fridgeGrams}))
 db=JSON.parse(JSON.stringify(db));migrateDiner()
 peakBytes=Math.max(peakBytes,new TextEncoder().encode(JSON.stringify(db)).length)
 if(n%5===0)periods.push([n,db.currencies.fish,db.mun.arrears])
}
check(peakBytes<50000&&hallTotalSeats()===4,'save/seats '+peakBytes)
return {planned,served:db.served,missed,parties,won,spent,lowest,periods,peakBytes}
})()
