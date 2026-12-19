(()=>{
 const check=(ok,why)=>{if(!ok)throw Error(why)}
 const reset=()=>{
  db=newGame()
  db.starterSpun=db.introSeen=true
  db.settings.motion=false
  db.currencies.fish=5000
  db.menu=Object.keys(db.recipes).slice(0,4)
  draftMenu=[];marketCart={}
  go('home')
 }
 reset()
 const initial=Object.keys(db.recipes)
 for(let n=0;n<5;n++){
  const normal=plannedShift(3,()=>n/5)
  const relief=plannedShift(3,()=>n/5,true)
  check(relief.maxGuests===Math.round(normal.maxGuests*.6),'relief guest count')
 }
 db.fridgeGrams={};db.currencies.fish=0
 acceptSupply(supplyOffer().cost)
 const ticket=current()
 check(db.shift.relief&&ticket,'supplier relief')
 ticket.place=freePlace(ticket)
 resolveOrder(queue().indexOf(ticket),2)
 check(db.served===1&&db.reliefServed===1&&creditedGuests()===0&&!db.servedTypes.length&&db.currencies.fish>0,'credit separation')
 for(const key of initial){db.served++;recordMenuSale(db.shift,key)}
 check(!db.shift.varietyPrize&&creditedGuests()===0,'no relief bonus')
 save();db=JSON.parse(localStorage.getItem(key));migrateDiner()
 check(db.shift.relief&&creditedGuests()===0&&db.servedTypes.length===0,'relief persisted')
 reset()
 draftMenu=suggestMenu()
 startMenuShift()
 const a=current(),types=targetSlots(getDish(a.recipe))
 check(!db.shift.relief,'regular shift')
 resolveOrder(queue().indexOf(a),0)
 check(!db.servedTypes.length,'failed dish')
 resolveOrder(queue().indexOf(a),2)
 check(db.servedTypes.length===types.length&&types.every(id=>db.servedTypes.includes(id)),'actual serving')
 save();db=JSON.parse(localStorage.getItem(key));migrateDiner()
 check(db.servedTypes.length===types.length&&creditedGuests()===1,'saved types')
 delete db.servedTypes;delete db.reliefServed
 db.rankFloor=2
 migrateDiner()
 check(db.servedTypes.length===types.length&&dinerTier()===2,'legacy rank and successful history')
 reset()
 for(let star=1;star<=5;star++){
  const key=db.menu[0]
  db.recipes[key].stars=star
  db.rotation={}
  const max=[4,4,5,5,6][star-1],rest=[2,2,2,1,1][star-1]
  for(let i=0;i<max;i++){
   const t=tasteCycle(key)
   check(!t.wait&&t.weight===(i===max-1?40:i===max-2?75:100),'repeat weight '+star)
   check(t.price===(i===max-1?85:i===max-2?95:100),'price '+star)
   settleRotation({soldKeys:[key,key]})
  }
  for(let i=rest;i>0;i--){
   check(tasteCycle(key).wait===i,'cooldown '+star)
   settleRotation({soldKeys:[],relief:true})
  }
  check(tasteCycle(key).weight===100,'recovered '+star)
 }
 reset()
 db.mun.paid=6
 const owned=db.unlockedIngredients.slice()
 munRewards(db.mun);munClose()
 check($('munGift')&&Object.keys(munRecipes).every(k=>db.recipes[k]),'gift card')
 check(db.unlockedIngredients.join()===owned.join()&&suggestMenu().every(k=>unlockedDish(getDish(k))),'gift rights')
 const recipe=Object.keys(munRecipes).find(k=>targetSlots(getDish(k)).every(id=>!owned.includes(id)))
 const [id,other]=targetSlots(getDish(recipe))
 db.unlockedIngredients.push(other)
 db.fridgeGrams={[other]:getDish(recipe).req[other]}
 grantMarketPass()
 window.guideFixture={recipe,id,other}
 return 'OK'
})()
