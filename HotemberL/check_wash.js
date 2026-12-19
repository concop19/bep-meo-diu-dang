(()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const rng=Math.random
 try{
  db=newGame();db.introSeen=db.starterSpun=true
  db.menu=suggestMenu();db.counter.tables[1]=1
  const foodie=guests.find(g=>g.vip&&!g.course)
  db.unlockedCustomers.push(foodie.id)
  db.recipes[db.menu[0]].stars=4
  db.shift=plannedShift(1)
  const chance=foodVipChance(db.menu)
  check(chance>0,'VIP fixture')
  Math.random=()=>chance*1.025
  check(!guest(queueGuest().guest).vip,'baseline VIP threshold')
  db.counter.queue=[null,null];db.shift.clean=true
  const order=queueGuest()
  check(order.guest===foodie.id,'clean VIP threshold')
  const price=servicePrice(getDish(order.recipe))
  const receipt=resolveOrder(queue().indexOf(order),2)
  check(receipt.tipFish===Math.round(price*.15*1.05),'bonus tip')
 }finally{Math.random=rng}
 db=newGame();db.starterSpun=db.introSeen=true
 db.settings.motion=innerWidth>320;db.settings.large=innerWidth===320
 db.currencies.fish=1000
 go('home')
 for(let i=0;i<4;i++)buyWash(i)
 check(washLevel()===4&&db.currencies.fish===550,'upgrades')
 db.washLevel=0
 db.shift=plannedShift(1)
 db.shift.regular=[]
 toggleRealShift()
 check(!db.wash&&!db.completedShifts,'empty shift')
 closeSheet()
 const sh=db.shift=plannedShift(2)
 sh.regular=[];sh.served=3
 for(const takeaway of [true,false,false])recordShiftService({takeaway,place:takeaway?null:[0,0],guest:guests[0].id,recipe:'fish'},2)
 recordShiftService({takeaway:false},0)
 toggleRealShift()
 check(!db.wash&&sh.active&&!sh.open,'wait for eating')
 advanceShift(40);endRealShift()
 check(db.wash?.n===2&&!db.shift.active,'mixed shift')
 closeSheet();startMenuShift({recipe:'fish',cost:1})
 check(!db.shift.active&&!!document.querySelector('.washIntro'),'supply guard')
 check($('sheet').scrollWidth<=$('sheet').clientWidth+1,'mode layout')
 closeSheet();acceptSupply(0)
 check(!db.shift.active&&!!document.querySelector('.washIntro'),'supply button')
 closeSheet();openShiftPrepCheck()
 check(!document.querySelector('#menuPlanner'),'planner guard')
 const mixed=db.wash
 db.wash=null;db.mun.shifts=4
 db.shift=plannedShift(5);db.shift.open=false;db.shift.served=1;db.shift.partySize=0
 endRealShift()
 check(munPending()&&JSON.parse(localStorage.getItem(key)).wash.n===0,'Mun save')
 munSettle();munClose()
 check(!munPending()&&db.wash?.n===0,'Mun keeps cleanup')
 db.wash=mixed
 go('home');$('toast').hidden=true;openWash('chill')
})()
