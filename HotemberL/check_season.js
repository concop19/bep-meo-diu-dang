(()=>{
// Isolated headless fixture. Keep game logic, skip DOM painting, music and repeated disk writes.
const factor=SPEED_FACTOR,speed=Math.abs(factor),check=(ok,msg)=>{if(!ok)throw Error(msg)}
clearInterval(patienceInterval)
const config=typeof journeyConfig==="undefined"?null:journeyConfig
let seed=config?.seed??2741
Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
render=refreshCounter=paintShiftHud=toast=show=animateService=save=updateRaceHud=()=>{}
route='cook'
db=newGame();db.introSeen=db.starterSpun=true
db.settings.assist=factor<0;db.settings.sound=false;db.settings.motion=false
migrateDiner()
check(db.currencies.fish===150&&hallTotalSeats()===4,'initial state')
let peakBytes=0,planned=0,parties=0,won=0,spent=0,missed=0,lowest=150
const journey=config?journeyPolicy(config):null,periods=[]
for(let n=1;n<=(config?.shifts??30);n++){
 const mode=journey?.plan(n)||"auto"
 db.menu=suggestMenu(mode)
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
 draftMenu=suggestMenu(mode)
 if(journey)journey.onOpen()
 // Reset schedule randomness per shift so different cooking speeds see the same itinerary within each tier.
 seed=193007+n*907+(config?.seed||0)*31
 if(journey&&!draftMenu.some(k=>portions(k))&&supplyOffer())acceptSupply(supplyOffer().cost)
 else startMenuShift()
 let sh=ensureShift()
 if(config?.recover&&!sh.active&&journey.clearSpace()){
  replenish()
  draftMenu=suggestMenu(mode)
  startMenuShift()
  sh=ensureShift()
 }
 if(journey&&!sh.active)return {rows:journey.rows,blocked:n,reason:'opening',recoveries:journey.recoveries,quote:quickQuote(),fish:db.currencies.fish,free:fridgeFree()}
 check(sh.active,'cannot open '+n+' with '+db.currencies.fish)
 planned+=sh.maxGuests
 if(sh.partySize)parties++
 let cooking=null,readyAt=0
 while(!shiftFinished()){
  if(journey&&sh.elapsed>=sh.duration+399)return {rows:journey.rows,blocked:n,reason:'timeout'}
  check(sh.elapsed<sh.duration+400,'stuck '+n)
  tickPatience()
  if(pendingOrders().some(o=>Object.keys(o.short).length)||sh.regular.length&&!db.menu.some(k=>portions(k)))replenish()
  for(const o of pendingOrders().sort((a,b)=>a.patienceLeft-b.patienceLeft)){
   if(!o.takeaway&&!o.place&&freePlace(o))admit(o)
  }
  if(!pendingOrders().includes(cooking)){
   cooking=kitchenOrders().sort((a,b)=>a.patienceLeft-b.patienceLeft)[0]
   if(!cooking)continue
   route='cook';seatIndex=queue().indexOf(cooking)
   if(journey&&!RecipeInventoryEngine.validateDishStock(cooking.recipe).ok){
    const help=supplyOffer()
    if(help)acceptSupply(help.cost)
    if(!RecipeInventoryEngine.validateDishStock(cooking.recipe).ok){cooking=null;continue}
   }
   check(RecipeInventoryEngine.validateDishStock(cooking.recipe).ok,'unfunded dish '+n)
   cooking.prep={cut:required(cooking).map(x=>x[1]),taste:guest(cooking.guest).taste.slice(),stage:2}
   readyAt=sh.elapsed+(journey?journey.prep(cooking,sh):Math.round(speed*(sh.help?.85:1)*BALANCE.cookSeconds[sh.tier]))
  }
  if(sh.elapsed>=readyAt){
   // Alternating exact and slightly off target, scored by the shipping engine.
   if(!journey&&sh.served%2)cooking.prep.taste[0]=Math.abs(cooking.prep.taste[0]-1.3)
   const oldStrikes=cooking.strikes
   check(current()===cooking,'wrong ticket '+JSON.stringify({n,seatIndex,queue:queue()}))
   if(journey)journey.cook(cooking)
   else serve()
   check(!pendingOrders().includes(cooking)||cooking.strikes!==oldStrikes,'serve no-op '+JSON.stringify({n,cooking,stock:RecipeInventoryEngine.validateDishStock(cooking.recipe)}))
   if(cooking.strikes&&pendingOrders().includes(cooking))cooking=null
   check(Object.values(db.fridgeGrams).every(x=>x>=0),'negative stock')
  }
 }
 check(sh.partySent===sh.partySize&&sh.shown<=sh.maxGuests,'guest cap '+n)
 if(sh.bonus)won++
 missed+=sh.shown-sh.served
 if(journey&&!sh.served)return {rows:journey.rows,blocked:n,reason:'empty'}
 journey?.beforePay(sh)
 endRealShift()
 if(munPending())munSettle()
 // The headless economy simulation assumes a completed untimed cleanup.
 if(db.wash)washPayout(db.wash)
 check(db.completedShifts===n&&db.mun.shifts===n,'empty shift '+JSON.stringify({n,sh,mun:db.mun,completed:db.completedShifts,fish:db.currencies.fish,fridge:db.fridgeGrams}))
 db=JSON.parse(JSON.stringify(db));migrateDiner()
 peakBytes=Math.max(peakBytes,new TextEncoder().encode(JSON.stringify(db)).length)
 journey?.afterPay(sh,spent,planned,won,peakBytes)
 if(n%5===0)periods.push([n,db.currencies.fish,db.mun.arrears])
}
if(journey)return {rows:journey.rows,recoveries:journey.recoveries}
check(peakBytes<50000&&hallTotalSeats()===4,'save/seats '+peakBytes)
return {planned,served:db.served,missed,parties,won,spent,lowest,periods,peakBytes}
})()
