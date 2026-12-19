(()=>{
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 clearInterval(patienceInterval)
 fishFixture()
 db.settings.large=innerWidth===320
 db.settings.motion=true
 db.settings.sound=false
 db.counter.tables=[3,1,1,1,1,1]
 db.fridgeGrams.ca_tuoi=4000
 db.currencies.fish=2000
 const sh=ensureShift()
 sh.regular=[120]
 const first=current()
 first.guest='kitten'
 first.place=[0,0]
 const second={...first,guest:'man_senior_tra',arrival:2,place:[0,3]}
 queue()[2]=second
 sh.shown=2
 function complete(o){
  seatIndex=queue().indexOf(o)
  go('cook')
  check(o.prep,'cook entry')
  o.prep.cut=[200]
  o.prep.taste=guest(o.guest).taste.slice()
  o.prep.stage=2
  serve()
  serve()
  check(route===(o.pickup?'home':'hall')&&!queue().includes(o),'delivery')
 }
 complete(first)
 check(document.querySelector('.mealFlight')&&document.querySelector('.mealReceipt'),'flight and receipt')
 complete(second)
 check(sh.eating.length===2&&sh.served===2&&grams('ca_tuoi')===3600,'once only')
 check(document.querySelectorAll('.biteHead').length===2&&document.querySelector('.biteMouth ellipse'),'bite rig')
 const rig=document.createElement('div')
 document.body.append(rig)
 for(const g of guests){
  rig.innerHTML='<div class="eatingCat">'+icon(g.id,72,false,0)+icon(g.id,72,true,1)+'</div>'
  pets(rig)
  check(rig.querySelectorAll('.biteHead').length===2&&rig.querySelector('.biteMouth ellipse'),g.id)
  rig.replaceChildren()
  cleanup()
 }
 rig.remove()
 chooseTakeaway=()=>true
 for(let n=0;n<4;n++)check(assignOrder(3+n,guests[n]),'takeaway arrival')
 check(pickupOrders().length===1&&pickupLine().length===3,'wait outside')
 const inLine=pickupLine()[0]
 go('hall')
 sh.elapsed=sh.duration-1
 for(const meal of sh.eating)meal.until+=sh.elapsed
 tickPatience()
 const waits=pendingOrders().map(o=>o.patienceLeft).join()
 for(let i=0;i<5;i++)tickPatience()
 check(waits===pendingOrders().map(o=>o.patienceLeft).join(),'frozen after close')
 complete(pickupOrders()[0])
 check(handoff?.order.pickup===1,'bag exchange')
 db.settings.motion=false
 check(inLine.pickup===1&&sh.eating.length===2,'first in line')
 const funds=db.currencies.fish
 db.currencies.fish=0
 buyPickup(1)
 check(pickupCapacity()===1,'insufficient funds')
 db.currencies.fish=funds
 for(let n=1;n<4;n++){
  const cost=db.currencies.fish
  buyPickup(n);buyPickup(n)
  check(pickupCapacity()===n+1&&cost-db.currencies.fish===BALANCE.pickupPrices[n-1],'upgrade '+n)
 }
 check(!pickupLine().length&&pickupOrders().length===3,'fill counter')
 save()
 db=JSON.parse(localStorage.getItem(key));migrateDiner()
 check(pickupCapacity()===4&&pickupOrders().length===3,'reload')
 for(const o of pickupOrders())complete(o)
 check(!shiftFinished()&&db.shift.served===6,'remain until last meal')
 advanceShift(8)
 check(db.shift.eating.length===1&&db.shift.eating[0].guest===second.guest,'14 seconds')
 advanceShift(26)
 check(shiftFinished(),'40 seconds')
 fishFixture()
 db.settings.motion=true
 db.settings.large=innerWidth===320
 db.counter.tables=[3,1,2,1,1,1]
 db.counter.pickupLevel=4
 db.counter.queue=[]
 db.shift.regular=[120]
 db.fridgeGrams.ca_tuoi=4000
 for(let i=0;i<5;i++)assignOrder(i,guests[i])
 check(pickupOrders().length===4&&pickupLine().length===1,'four spots')
 pickupLine()[0].patienceLeft=1
 tickPatience()
 check(!pickupLine().length&&db.history[0].reason==='timeout','outside timeout')
 assignOrder(4,guests[4])
 db.shift.eating=[first,second,{...first,guest:'boy_child_but_chi',arrival:10,place:[2,0]}].map(o=>({...o,duration:diningSeconds(o.guest),until:diningSeconds(o.guest)}))
 go('hall')
 $('toast').hidden=true
 check(!document.querySelector(".pickupBar"),"pickup belongs in kitchen")
 check(document.querySelector('.biteHead').getAnimations().length,'head animation')
 check(document.querySelector('.biteMouth ellipse').getAnimations().length,'mouth animation')
 check($('view').scrollWidth<=$('view').clientWidth+1,'overflow')
 check(JSON.stringify(db).length<50000,'save size')
 go('home')
 $('toast').hidden=true
 chooseTakeaway=realTakeaway
 return 'OK'
})()
