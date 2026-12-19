(()=>{
const check=(b,s)=>{if(!b)throw Error(s)}
clearInterval(patienceInterval)
chooseTakeaway=()=>false
db=newGame();db.introSeen=true;db.settings.motion=false;go('home')
openStarterBox();revealStarterBox();claimStarterBox()
check(draftMenu.length===0,'empty menu')
document.querySelector('.menuSuggest').click()
check(draftMenu.length===4&&$('sheet').scrollWidth<=$('sheet').clientWidth+1,'starter menu overflow')
const before=JSON.stringify(db.fridgeGrams)
claimStarterBox();check(before===JSON.stringify(db.fridgeGrams),'double claim')
startMenuShift()
let sh=ensureShift()
check(sh.active&&sh.maxGuests>=5&&sh.maxGuests<=9&&!sh.partySize&&counterGuests().length===1,'new shift')
check(hallTotalSeats()===4&&db.menu.includes(current().recipe),'four seats')
const a=current()
check(availableGrams(required(a)[0][0])===grams(required(a)[0][0])-required(a)[0][1],'reserved')
admit(a);check(a.place&&a.patienceLeft===95,'accept')
ringBell();ringBell();check(sh.rings===1,'bell cooldown')
go('cook')
check(current()===a&&a.prep&&$('view').scrollWidth<=$('view').clientWidth+1,'cook from menu')
a.prep.cut=required(a).map(x=>x[1]);a.prep.taste=guest(a.guest).taste.slice();a.prep.stage=2
const seasoningView=document.createElement('div')
seasoningView.innerHTML=potStage(a,guest(a.guest),getDish(a.recipe))
check(seasoningView.querySelectorAll('.benchJar[data-spice]').length===4,'four jars in the starter shift')
serve()
check(sh.served===1&&sh.eating.length===1,'eat')
closeSheet();advanceShift(diningSeconds(a.guest));check(!sh.eating.length,'free chair')
db=newGame();db.starterSpun=true;db.completedShifts=2;db.menu=suggestMenu()
db.settings.motion=false
db.shift=sh=plannedShift(3,()=>.1)
sh.regular=[];db.fridgeGrams={};db.currencies.fish=0
advanceShift(sh.partyAt+4)
check(pendingOrders().length===3&&pendingOrders().every(o=>o.group&&o.outside),'full party')
const quote=quickQuote()
check(quote.cost>0&&quote.cost===quote.loan,'credit')
showQuick();check($('sheet').scrollWidth<=$('sheet').clientWidth+1,'delivery overflow')
buyQuick(quote.cost,quote.loan)
check(db.mun.loan===quote.cost&&db.currencies.fish===0,'Mun pays')
for(const o of pendingOrders()){
 check(!declineOrder(queue().indexOf(o)),'cannot decline')
 admit(o);seatIndex=queue().indexOf(o);go('cook')
 check(o.place&&o.prep,'cook delivered')
 o.prep.cut=required(o).map(x=>x[1]);o.prep.taste=guest(o.guest).taste.slice();o.prep.stage=2
 serve();closeSheet()
}
check(!shiftFinished(),'wait for party to finish eating')
advanceShift(40)
check(sh.bonus===20&&sh.served===3&&shiftFinished(),'whole party bonus')
check(Object.values(db.fridgeGrams).every(n=>n>=0),'negative stock')
endRealShift();check(!ensureShift().active&&db.completedShifts===3,'settled')
check(JSON.stringify(db).length<50000,'save size')
// No cash and no stock. The replacement for the old cash advance cannot be sold.
db=newGame();db.starterSpun=true;db.introSeen=true;db.menu=suggestMenu()
db.fridgeGrams={};db.currencies.fish=0
const offer=supplyOffer()
check(offer&&offer.cost>0,'supplier quote')
acceptSupply(offer.cost)
check(current()?.supply===offer.cost&&fridgeUsed()===0&&!supplyOffer(),'one supplier pack')
db=JSON.parse(localStorage.getItem(key));migrateDiner()
const funded=current()
check(RecipeInventoryEngine.validateDishStock(funded.recipe).ok,'supplier pack reload')
admit(funded);go('cook')
funded.prep.cut=required(funded).map(x=>x[1]);funded.prep.taste=guest(funded.guest).taste.slice();funded.prep.stage=2
serve();closeSheet()
check(db.currencies.fish===db.history[0].baseFish+db.history[0].tipFish-offer.cost&&!db.mun.loan&&!db.advance,'supplier payment once')
db=newGame();db.starterSpun=true;db.introSeen=true;db.menu=suggestMenu()
db.fridgeGrams={};db.currencies.fish=0
acceptSupply(supplyOffer().cost)
declineOrder(queue().indexOf(current()),'timeout')
check(!db.currencies.fish&&!db.mun.loan&&!fridgeUsed()&&!!supplyOffer(),'supplier pack returned on timeout')
// Regular guests still arrive when stock is depleted so players seat them and restock.
db=newGame();db.starterSpun=true;db.introSeen=true;db.menu=suggestMenu()
db.shift=sh=plannedShift(1,()=>.5)
db.fridgeGrams={};db.currencies.fish=200
advanceShift(0)
const shortGuest=counterGuests()[0]
check(!!shortGuest&&Object.keys(shortGuest.short||{}).length>0,'short regular guest arrives')
admit(shortGuest)
check(shortGuest.place&&!RecipeInventoryEngine.validateDishStock(shortGuest.recipe).ok,'seated short guest needs restock')
for(const [id,g] of Object.entries(shortGuest.short))gain(id,g)
check(!Object.keys(shortGuest.short||{}).length&&RecipeInventoryEngine.validateDishStock(shortGuest.recipe).ok,'restock clears short')
// Variable guest count range [5..9] and simultaneous burst arrivals + anti-idle pull-forward.
db=newGame();db.starterSpun=true;db.introSeen=true;db.menu=suggestMenu()
check(plannedShift(1,()=>0).maxGuests===5&&plannedShift(1,()=>.99).maxGuests===9,'guest count range 5-9')
db.shift=sh=plannedShift(1,()=>.5)
sh.regular=[0,20,20,45]
advanceShift(0);check(counterGuests().length===1,'open with 1 guest')
admit(counterGuests()[0])
advanceShift(20);check(counterGuests().length===2,'pair burst arrives together')
// Exercise all six settlement boundaries with the actual order and debt model.
// Fixed cash is a fixture, not an estimate of player earnings.
db=newGame();db.starterSpun=true;db.introSeen=true;db.menu=suggestMenu()
db.currencies.fish=5000
const initialTables=JSON.stringify(hallTables())
check(!seatOffer(0)&&seatOffer(3)===200,'double table cannot skip a seat')
db.shift=plannedShift(1);db.shift.open=false;db.shift.partySize=0
endRealShift();closeSheet()
check(!db.completedShifts&&!db.mun.shifts,'empty shift')
const payments=[]
for(let n=1;n<=30;n++){
 db.shift=sh=plannedShift(n,()=>.99)
 db.fridgeGrams={...getDish(db.menu[0]).req}
 advanceShift(0)
 const order=pendingOrders()[0]
 check(!!order,'scheduled guest '+n)
 order.place=freePlace(order)
 check(order.place,'seat')
 for(const [k,v] of required(order))gain(k,-v)
 resolveOrder(queue().indexOf(order),2)
 sh.open=false;sh.regular=[]
 advanceShift(40)
 const beforePay=db.currencies.fish
 const prevSky=db.weather
 endRealShift()
 check(prevSky!==db.weather,'sky did not change '+n)
 const forecast=JSON.stringify([db.weather,db.weatherPicks])
 db=JSON.parse(localStorage.getItem(key));migrateDiner()
 check(beforePay===db.currencies.fish,'manual debt payment')
 if(munPending()){munSettle();munClose()}
 if(n%5===0)payments.push(beforePay-db.currencies.fish)
 closeSheet()
 const after=db.currencies.fish
 endRealShift()
 check(db.completedShifts===n&&db.mun.shifts===n&&after===db.currencies.fish,'reload and duplicate settlement '+n)
 check(forecast===JSON.stringify([db.weather,db.weatherPicks]),'weather rerolled '+n)
 check(new TextEncoder().encode(JSON.stringify(db)).length<50000,'save size '+n)
}
check(JSON.stringify(payments)===JSON.stringify(BALANCE.debt),'six payments '+payments)
check(JSON.stringify(hallTables())===initialTables,'seating changed')
return 'OK 30 shifts '+payments.join('/')
})()
