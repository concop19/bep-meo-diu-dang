/* Headless policy layered on the season harness. Never bundled into the game. */
function journeyPolicy(cfg){
 const {seed,policy,speed}=cfg
 const rows=[],original=new Set(db.unlockedIngredients),bought=new Set(),used=new Set()
 const stats={trips:0,crossings:0,unlocks:0,unlockCost:0,forge:0,forged:0,market:0,express:0,auto:0,failures:0,relief:0,rest:0,prizes:0,weather:0,missDebt:0,seat:0,fridge:0,munTypes:0,munDishes:0}
 const cash=()=>db.currencies.fish
 // Player behaviour, cooking errors and trip outcomes do not consume game RNG.
 function draw(n,salt){
  let v=(seed*104729+n*7919+salt*982451653)|0
  v=Math.imul(v^(v>>>16),0x7feb352d)
  v=Math.imul(v^(v>>>15),0x846ca68b)
  return ((v^(v>>>16))>>>0)/4294967296
 }
 go=p=>{route=p}
 munOpen=setBearAnim=ingredientInfo=startForgeAnim=startGachaSpin=refreshMarketCart=()=>{}
 let turn=0,attempt=0,auto=false,meal,counts,rankPre
 const recoveries=[]
 function clearSpace(){
  const quote=quickQuote(),need=Object.values(quote.missing).reduce((a,b)=>a+b,0)
  const free=fridgeFree()
  if(need<=free||quote.loan)return false
  const keep=new Set(db.menu.flatMap(k=>targetSlots(getDish(k))))
  const stock=Object.keys(db.fridgeGrams).filter(id=>grams(id)>0&&!quote.missing[id])
   .sort((a,b)=>Number(keep.has(a))-Number(keep.has(b))||grams(b)-grams(a))
  for(const id of stock){
   while(grams(id)>0&&fridgeFree()<need)liquidateIngredient(id,Math.min(100,grams(id)))
   if(fridgeFree()>=need)break
  }
  recoveries.push({turn,need,free,cleared:fridgeFree()-free})
  return fridgeFree()>=need
 }
 const casual=policy==="casual"
 function purchase(target,reserve){
  marketCart={}
  let space=fridgeFree(),budget=cash()-reserve
  for(const [id,g] of Object.entries(target)){
   const step=buyTiers(id)[0]
   const add=Math.ceil((g-grams(id))/step)*step
   if(add<=0||space<add||packPrice(id,add)>budget)continue
   marketCart[id]=add
   space-=add;budget-=packPrice(id,add)
  }
  if(!Object.keys(marketCart).length)return
  const before=cash()
  checkoutCart()
  stats.market+=before-cash()
 }
 function plan(n){
  turn=n;attempt=0
  db.marketPassUntil=0
  for(const [k,r] of Object.entries(db.recipes))if((!casual||n%5===0)&&r.stars<5&&r.shards>=costs[r.stars-1])upgrade(k)
  if(!db.signature)db.signature=Object.keys(db.recipes).find(k=>db.recipes[k].stars===5&&!academyMeals.has(k))
  const due=BALANCE.debt[db.mun.paid]||0
  const buffer=BALANCE.reserve+Math.ceil(due*((n-1)%5+1)/5)
  if(!stats.seat&&cash()>=buffer+200&&seatOffer(3)){
   buyTable(3,0,200,'fish')
   if(hallTotalSeats()>4)stats.seat=n
  }
  const nxt=nextFridgeTier()
  if(!stats.fridge&&nxt&&cash()>=buffer+nxt.price+100&&canUpgrade()){
   trial=goods.findIndex(x=>x[3]===nxt.id)
   if(trial>=0)equip()
   if(owns(nxt.id))stats.fridge=n
  }
  const read=policy!=='stock'&&policy!=='delivery'&&draw(n,1)<cfg.read
  const visit=n>1&&policy!=='delivery'&&draw(n,2)<cfg.visit
  const enter=visit&&draw(n,3)<cfg.cross
  if(visit)stats.trips++
  if(enter){
   stats.crossings++
   grantMarketPass()
   if(read&&(policy==='explore'||casual)&&!db.mun.arrears){
    const owned=new Set(db.unlockedIngredients)
    const leads=db.weatherPicks.filter(id=>!owned.has(id)).map(id=>({id,...linkedDishes(id,owned)}))
     .filter(x=>x.possible.length).sort((a,b)=>Number(unlockCost(b.id)<=cash())-Number(unlockCost(a.id)<=cash())||b.rare.length-a.rare.length||b.possible.length-a.possible.length)
    const pick=leads[0]
    if(pick&&cash()>=buffer+unlockCost(pick.id)+100&&dinerTier()<4){
     const before=cash()
     unlockMarketIng(pick.id)
     if(!isIngUnlocked(pick.id))throw Error('unlock failed')
     stats.unlockCost+=before-cash();stats.unlocks++;bought.add(pick.id)
    }
    const candidates=[...bought].reverse().flatMap(id=>linkedDishes(id,new Set(db.unlockedIngredients)).fresh)
     .map(r=>getDish('d_'+r[0])).filter(d=>targetSlots(d).length>=2)
    const score=d=>1000*Number(canTarget(d))+weatherBonus(d)*3+dishMargin(d)
    candidates.sort((a,b)=>score(b)-score(a))
    if(candidates.length&&cash()>=buffer+90&&dinerTier()<4){
     const d=candidates[0]
     forgeTarget=canTarget(d)?d.key:null
     forgeSlots=targetSlots(d).slice(0,forgeTarget?4:3)
     forgeUseSpice=db.currencies.spice>=5
     purchase(Object.fromEntries(forgeSlots.map(k=>[k,50])),buffer+50)
     if(forgeSlots.every(k=>grams(k)>=50)&&forgePool(forgeSlots,forgeTarget).length){
      const before=cash(),count=Object.keys(db.recipes).length
      doForgeDish()
      if(before-cash()!==50)throw Error('forge cost')
      stats.forge++
      if(Object.keys(db.recipes).length>count)stats.forged++
     }
    }
   }
   // Plan one portion per dish, then repeat according to expected guest count.
   const mode=read?'weather':'auto'
   const keys=suggestMenu(mode)
   // Additional branch: plan for variety instead of just topping up the suggested menu.
   if(cfg.case===8){
    const rules=menuRules()
    const ranked=[...rules.eligible].sort((a,b)=>dishMargin(getDish(b))-dishMargin(getDish(a)))
    keys.splice(0,keys.length,...ranked.slice(0,menuLimit()))
   }
   if(cfg.guided){
    const plan=regularPlan()
    purchase(plan.target,Math.min(40,buffer))
   }
   const target={}
   const total=Math.max(keys.length,BALANCE.guests[dinerTier()])
   for(let i=0;i<total&&keys.length;i++){
    for(const [id,g] of Object.entries(getDish(keys[i%keys.length]).req))target[id]=(target[id]||0)+g
   }
   purchase(target,Math.min(40,buffer))
  }
  return cfg.guided?'newTypes':read?'weather':'auto'
 }
 function onOpen(){
  if(menuRules().target>draftMenu.filter(k=>!academyMeals.has(k)&&portions(k)).length)stats.relief++
  if(Object.keys(db.rotation||{}).some(k=>tasteCycle(k).wait))stats.rest++
 }
 function prep(o,sh){
  attempt++
  auto=db.recipes[o.recipe].stars>=3&&draw(turn,attempt+100)<(casual?.35:.8)
  const jitter=.8+.4*draw(turn,attempt+300)
  return auto?5:Math.round(BALANCE.cookSeconds[sh.tier]*speed*jitter*(sh.help?.85:1))
 }
 function cook(o){
  const p=draw(turn,attempt+500)
  if(!auto&&p<.5)o.prep.taste[0]=Math.abs(o.prep.taste[0]-1.3)
  if(!auto&&p<.08*speed)o.prep.taste=o.prep.taste.map(v=>v<2?4:0)
  if(auto)stats.auto++
  const before=db.served
  serve(auto)
  if(db.served===before){stats.failures++;return}
  const d=getDish(o.recipe)
  if(weatherBonus(d))stats.weather++
  for(const id of targetSlots(d))if(!original.has(id))used.add(id)
 }
 function beforePay(sh){
  if(sh.varietyPrize)stats.prizes++
  counts=rankStats();rankPre=dinerTier()+1
  meal=Object.keys(db.recipes).length
 }
 function afterPay(sh,spent,planned,won,peak){
  const current=rankStats()
  if(db.mun.arrears)stats.missDebt++
  stats.munTypes+=current[2]-counts[2]
  stats.munDishes+=Object.keys(db.recipes).length-meal
  stats.express=spent
  rows.push({...stats,n:turn,starter:db.starterIndex,rankGuests:creditedGuests(),servedTypes:current[3],rankBeforePay:rankPre,rankPlayed:sh.tier+1,rankNext:dinerTier()+1,types:current[2],usable:current[1],typesBeforeReward:counts[2],usableBeforeReward:counts[1],
   distinctNewUsed:used.size,boughtUsed:[...bought].filter(k=>used.has(k)).length,
   served:db.served,planned,won,fish:cash(),arrears:db.mun.arrears,loan:db.mun.loan,bytes:peak})
 }
 return {plan,onOpen,prep,cook,beforePay,afterPay,rows,clearSpace,recoveries}
}
