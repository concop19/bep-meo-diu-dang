(()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const fit=msg=>check(['sheet','view'].every(id=>$(id).scrollWidth<=$(id).clientWidth+1),msg+' overflow')
 const original=Math.random
 let seed=713
 Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 try{
  clearInterval(patienceInterval)
  db=newGame();db.introSeen=db.starterSpun=true;db.settings.motion=false;db.settings.sound=false
  db.currencies.fish=10000
  go('recipes')
  const near=oneMissing()[0]
  check(near&&!unlockedDish(near.d),'one missing')
  missingIdeas();fit('one missing')
  document.querySelector('.ecoList button').click();fit('ingredient')
  closeSheet();unlockCatalogDish(near.d.key)
  check(db.recipes[near.d.key]&&!isIngUnlocked(near.id),'purchased ingredients')
  db=JSON.parse(localStorage.getItem(key));migrateDiner()
  check(!isIngUnlocked(near.id),'reload locked ingredient')
  grantMarketPass();unlockMarketIng(near.id)
  check(unlockedDish(near.d),'ingredient unlock')
  const row=dishCatalog.find(r=>r[2]===3&&r[5].length===2&&!db.recipes['d_'+r[0]])
  forgeSlots=row[5].map(([id])=>id)
  db.fridgeGrams=Object.fromEntries(forgeSlots.map(id=>[id,500]))
  ensureUnlockedIngredients()
  forgeUseSpice=false;drawTab='forge';go('draw');fit('forge')
  const pool=forgePool(forgeSlots)
  check(pool.some(c=>c.key==='d_'+row[0])&&pool.every(c=>!db.recipes[c.key]&&Object.keys(getDish(c.key).req).length===2&&forgeSlots.every(k=>getDish(c.key).req[k])),'exact match')
  check(document.querySelectorAll('.ecoList button').length===pool.length,'preview')
  check(forgeSuccessRate(forgeSlots)===68&&forgeSuccessRate([...forgeSlots,'x'])===86,'rates')
  const cash=db.currencies.fish
  Math.random=()=>.999
  for(let i=0;i<3;i++){doForgeDish();closeSheet();check(db.forgePity===i+1,'pity '+i)}
  check(forgeSuccessRate(forgeSlots)===100,'guarantee')
  doForgeDish();closeSheet()
  check(!db.forgePity&&pool.some(c=>db.recipes[c.key])&&cash-db.currencies.fish===200&&forgeSlots.every(k=>grams(k)===300),'forge award')
  Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const k='d_'+row[0],d=getDish(k)
  grant(k,false)
  for(const c of pool)grant(c.key,false)
  const newAlternatives=forgePool(forgeSlots)
  check(newAlternatives.every(c=>!db.recipes[c.key])||forgeCandidates(forgeSlots).every(c=>db.recipes[c.key]),'prefer unseen')
  const held=db.currencies.fish
  db.fridgeGrams[forgeSlots[0]]=49
  doForgeDish()
  check(db.currencies.fish===held,'insufficient catalyst')
  db.fridgeGrams[forgeSlots[0]]=300
  check(forgeSuccessRate(forgeSlots)===68,'rate reset')
  forgeUseSpice=true;db.currencies.spice=5
  check(forgeSuccessRate(forgeSlots)===83,'spice odds')
  forgeUseSpice=false
  const start=servicePrice(d)
  db.recipes[k].shards=120
  recipeTab='owned';go('recipes');upgrade(k)
  check(db.recipes[k].stars===4&&db.recipes[k].shards===80&&servicePrice(d)>start,'four stars')
  upgrade(k)
  check(db.recipes[k].stars===5&&servicePrice(d)>start,'upgrade')
  chooseSignature(k);fit('signature')
  check(servicePrice(d)===Math.round((d.base+60)*(1+weatherBonus(d)/100)*1.15),'signature price')
  check(demandWeight(k,guests.find(g=>g.vip&&!g.course))>demandWeight(k,guests[0]),'VIP weight')
  closeSheet()
  db.fridgeGrams={...d.req}
  check(foodVipChance([k])>foodVipChance([]),'vip chance')
  const foodie=guests.find(g=>g.vip&&!g.course)
  db.unlockedCustomers.push(foodie.id)
  db.counter.tables[1]=1
  db.menu=[k];db.shift=plannedShift(1)
  const seeded=Math.random
  Math.random=()=>.06
  check(queueGuest()?.guest===foodie.id,'foodie arrival')
  Math.random=seeded
  db.counter.queue=[null,null];db.shift=makeShift()
  openShiftPrepCheck()
  for(const mode of ['profit','weather','stars','stock']){
   const select=document.querySelector('.menuStrategy')
   select.value=mode;select.dispatchEvent(new Event('change'))
   const score=id=>({profit:dishMargin(getDish(id)),weather:weatherBonus(getDish(id)),stars:db.recipes[id].stars,stock:portions(id)})[mode]
   const ready=Object.keys(db.recipes).filter(id=>portions(id)&&unlockedDish(getDish(id)))
   check(score(draftMenu[0])===Math.max(...ready.map(score))&&draftMenu.every(id=>unlockedDish(getDish(id))),'menu '+mode)
   fit(mode)
  }
  closeSheet();db.menu=[k];go('hall');check(document.querySelector('.signatureSign'),'hall sign');fit('hall')
  db.shift=plannedShift(1);chooseSignature(k);check(db.signature===k,'signature locked')
  db.counter.queue[0]={guest:guests[0].id,recipe:k,strikes:0}
  const price=servicePrice(d),before=db.currencies.fish,entry=resolveOrder(0,2)
  check(entry.baseFish===price&&db.currencies.fish-before===entry.fish,'service price')
  db.shift=makeShift()
  recipeTab='ingredients';go('recipes')
  const tickets=db.currencies.ticket
  db.fridgeGrams={}
  for(const [n,pct] of [[10,0],[25,0],[50,2],[100,4],[200,6],[300,8],[414,10]]){
   db.unlockedIngredients=Object.keys(items).slice(0,n)
   claimCollection();claimCollection()
   check(db.currencies.ticket===tickets+(n===10?1:4)&&collectionDiscount()===pct,'reward '+n)
  }
  check(owns('harvest')&&db.owned.filter(id=>id==='harvest').length===1,'outfit')
  const saved=JSON.parse(localStorage.getItem(key))
  check(saved.signature===k&&saved.collectionTickets===4&&saved.owned.includes('harvest'),'persist rewards')
  check(packPrice('ca_tuoi',500)===Math.round(items.ca_tuoi.price*.9),'price break')
  fit('collection')
  check(new TextEncoder().encode(JSON.stringify(db)).length<50000,'save size')
  db=newGame()
  delete db.separateUnlocks
  db.recipes[k]=makeRecipe(3);db.unlockedIngredients=[];db.fridgeGrams={}
  migrateDiner()
  check(unlockedDish(d),'legacy unlocks')
  // Pair each possible star level on the same starter dishes, guests and skies.
  // Net excludes tips, discounts, progression spending and debt.
  seed=713
  db=newGame()
  const starter=Object.keys(db.recipes).map(getDish)
  const margins=[0,0,0,0,0]
  let orders=0
  for(let n=1;n<=100;n++){
   db.shift=plannedShift(n)
   for(let i=0;i<db.shift.maxGuests;i++){
    const dish=starter[Math.floor(Math.random()*starter.length)]
    for(let s=1;s<=5;s++){
     db.recipes[dish.key].stars=s
     margins[s-1]+=dishMargin(dish)
    }
    db.served++;orders++
   }
   Object.assign(db,rollWeather(db))
  }
  check(margins.every((m,i)=>i===0||m>margins[i-1]),'star progression')
  const means=margins.map(m=>Math.round(100*m/orders)/100)
  return {shifts:100,orders,means,upgradePayback:Math.ceil(360/(means[2]-means[1]))}
 }finally{Math.random=original}
})()
