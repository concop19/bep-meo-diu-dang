// =========================================================================
// RecipeInventoryEngine:
// 1. Controlled Starter 10-Ingredient Spin -> Fixed Gram Kit -> 5 Exact Matched Dishes
// 2. Strict Fridge <-> Dish Validator (zero cooking/serving when any ingredient is short)
// 3. Exact Dish-to-Ingredient Matcher for Starter Kits & Dish Forge Box
// =========================================================================

const RecipeInventoryEngine=(()=>{
 const SOLID_CATS=new Set(['Thịt','Hải sản','Rau củ','Trái cây'])
 const PROTEIN_CATS=new Set(['Thịt','Hải sản'])
 const VEG_CATS=new Set(['Rau củ','Trái cây'])

 let _pools=null
 function buildPools(){
  if(_pools)return _pools
  const freq={}
  for(const r of dishCatalog){
   const reqs=r[5]||[]
   if(reqs.length<2)continue
   for(const [sl] of reqs){
    if(items[sl])freq[sl]=(freq[sl]||0)+1
   }
  }
  const byFreq=arr=>arr.filter(sl=>items[sl]&&(freq[sl]||0)>=6).sort((a,b)=>(freq[b]||0)-(freq[a]||0))
  const allSlugs=Object.keys(items)
  const proteins=byFreq(allSlugs.filter(sl=>PROTEIN_CATS.has(items[sl].category)&&items[sl].prep==='slice')).slice(0,22)
  const vegs=byFreq(allSlugs.filter(sl=>VEG_CATS.has(items[sl].category)&&items[sl].prep==='slice')).slice(0,26)
  const extras=byFreq(allSlugs.filter(sl=>!PROTEIN_CATS.has(items[sl].category)&&!VEG_CATS.has(items[sl].category)&&items[sl].price>0)).slice(0,14)
  _pools={proteins,vegs,extras,freq}
  return _pools
 }

 function sampleUnique(arr,n,excludeSet){
  const pool=arr.filter(x=>!excludeSet.has(x))
  const out=[]
  while(out.length<n&&pool.length){
   // Bias slightly toward higher-synergy ingredients near the front while keeping strong variety
   const span=Math.min(pool.length,Math.max(6,Math.ceil(pool.length*.75)))
   const idx=Math.floor(Math.random()*span)
   const pick=pool.splice(idx,1)[0]
   excludeSet.add(pick)
   out.push(pick)
  }
  return out
 }

 function matchDishesFromIngredients(ingList,{maxStars=2,minReqs=2,limit=5}={}){
  const set=new Set(ingList)
  const candidates=[]
  for(const r of dishCatalog){
   const stars=r[2],reqs=r[5]||[]
   if(stars>maxStars||reqs.length<minReqs)continue
   if(reqs.every(([sl])=>set.has(sl))){
    const d=getDish('d_'+r[0])
    if(d)candidates.push(d)
   }
  }
  // Prefer diverse cooking stations (pot/pan/steamer/bowl/grill) and varied main ingredients
  candidates.sort((a,b)=>(Object.keys(b.req).length-Object.keys(a.req).length)||(a.stars-b.stars)||(Math.random()-.5))
  const chosen=[],usedStations=new Set(),usedFirstIng=new Set()
  for(const d of candidates){
   if(chosen.length>=limit)break
   const firstIng=Object.keys(d.req)[0]
   if(!usedStations.has(d.station)||!usedFirstIng.has(firstIng)){
    chosen.push(d);usedStations.add(d.station);usedFirstIng.add(firstIng)
   }
  }
  for(const d of candidates){
   if(chosen.length>=limit)break
   if(!chosen.some(x=>x.key===d.key))chosen.push(d)
  }
  return chosen
 }

 function allocateStarterGrams(ingList,dishes){
  const maxNeed={}
  for(const d of dishes){
   for(const [sl,g] of Object.entries(d.req||{})){
    maxNeed[sl]=Math.max(maxNeed[sl]||0,g)
   }
  }
  const gramsMap={}
  let total=0
  for(const sl of ingList){
   const isSlice=items[sl]?.prep==='slice'
   const base=isSlice?350:200
   const g=Math.max(base,Math.ceil((maxNeed[sl]||0)/50)*50)
   gramsMap[sl]=g
   total+=g
  }
  // Keep total strictly inside Tier 1 Fridge capacity (3,500g) while never dipping below maxNeed
  const cap=3500
  if(total>cap){
   let excess=total-cap
   for(const sl of ingList){
    if(excess<=0)break
    const floorG=Math.max(150,maxNeed[sl]||150)
    const cut=Math.min(excess,Math.max(0,gramsMap[sl]-floorG))
    if(cut>0){gramsMap[sl]-=cut;excess-=cut;total-=cut}
   }
  }
  return {gramsMap,totalGrams:total}
 }

 function rollStarter10(){
  const {proteins,vegs,extras}=buildPools()
  let best=null
  for(let attempt=0;attempt<40;attempt++){
   const picked=new Set()
   const pCount=3+Math.floor(Math.random()*2) // 3-4 proteins
   const vCount=4+Math.floor(Math.random()*2) // 4-5 veg/fruit
   const eCount=10-pCount-vCount              // 1-3 pantry/tofu/egg
   const list=[
    ...sampleUnique(proteins,pCount,picked),
    ...sampleUnique(vegs,vCount,picked),
    ...sampleUnique(extras,eCount,picked)
   ]
   if(list.length<10){
    list.push(...sampleUnique([...vegs,...proteins,...extras],10-list.length,picked))
   }
   let dishes=matchDishesFromIngredients(list,{maxStars:2,minReqs:2,limit:5})
   if(dishes.length<5){
    const extra3=matchDishesFromIngredients(list,{maxStars:3,minReqs:2,limit:5})
    for(const d of extra3){if(dishes.length<5&&!dishes.some(x=>x.key===d.key))dishes.push(d)}
   }
   const stations=new Set(dishes.map(d=>d.station)).size
   const score=dishes.length*10+stations*3
   if(!best||score>best.score){
    best={ingredients:list.slice(0,10),dishes:dishes.slice(0,5),score,stations}
   }
   if(dishes.length>=5&&stations>=3)break
  }
  // Guaranteed fallback seed if random pool ever fell short
  if(!best||best.dishes.length<5){
   const seed=['thit_heo','thit_bo','tom','ca_chua','ca_rot','hanh_tay','hanh_tim','rau_cu','dau_phu','trung_ga'].filter(sl=>items[sl])
   const dishes=matchDishesFromIngredients(seed,{maxStars:3,minReqs:2,limit:5})
   best={ingredients:seed,dishes,score:50,stations:new Set(dishes.map(d=>d.station)).size}
  }
  const {gramsMap,totalGrams}=allocateStarterGrams(best.ingredients,best.dishes)
  return {ingredients:best.ingredients,dishes:best.dishes,gramsMap,totalGrams,stations:best.stations}
 }

 function applyStarterRoll(res){
  if(!res||!res.ingredients?.length)return false
  // Replace starter fridge & recipes cleanly with the rolled 10 ingredients + 5 exact matched dishes
  db.unlockedIngredients=[...new Set(res.ingredients)]
  db.fridgeGrams={}
  for(const [sl,g] of Object.entries(res.gramsMap))db.fridgeGrams[sl]=g
  db.recipes=Object.fromEntries(Object.entries(db.recipes).filter(([k])=>munRecipes[k]))
  for(const k of Object.keys(db.recipes))grant(k)
  for(const d of res.dishes){
   db.recipes[d.key]=makeRecipe(d.stars)
  }
  db.starterSpun=true
  // Refresh waiting queue so guests immediately order from the newly matched 5 dishes
  const firstDish=res.dishes[0]
  if(firstDish&&queue()[0]){
   const g=guest(queue()[0].guest)||guests[0]
   const pMax=orderPatienceMax(firstDish,g)
   queue()[0]={guest:g.id,recipe:firstDish.key,strikes:0,arrival:1,patienceMax:pMax,patienceLeft:pMax}
  }
  save()
  return true
 }

 function validateDishStock(dishKey){
  const d=getDish(dishKey)
  if(!d)return {ok:false,dish:null,items:[],missing:[],totalDeficitGrams:0}
  const list=Object.entries(d.req||{}).map(([slug,need])=>{
   const have=grams(slug)
   const deficit=Math.max(0,need-have)
   return {slug,name:items[slug]?.name||slug,need,have,deficit,ok:deficit===0,unlocked:isIngUnlocked(slug),prep:items[slug]?.prep||'slice'}
  })
  const missing=list.filter(x=>!x.ok)
  return {
   ok:missing.length===0,
   dish:d,
   items:list,
   missing,
   totalDeficitGrams:missing.reduce((s,x)=>s+x.deficit,0)
  }
 }

 function matchForgeDishes(slots){
  if(!Array.isArray(slots)||slots.length<2)return []
  const selSet=new Set(slots)
  const scored=[]
  for(const r of dishCatalog){
   const reqSlugs=(r[5]||[]).map(x=>x[0])
   const allSlugs=r[17]||reqSlugs
   let reqHits=0,allHits=0
   for(const s of slots){
    if(reqSlugs.includes(s))reqHits++
    if(allSlugs.includes(s))allHits++
   }
   if(reqHits>=2||(reqHits>=1&&allHits>=2)){
    const key='d_'+r[0]
    const reqCoverage=reqSlugs.length?reqHits/reqSlugs.length:0
    const allReqOwned=reqSlugs.every(sl=>selSet.has(sl)||isIngUnlocked(sl))
    scored.push({key,stars:r[2],hits:reqHits*3+allHits+(allReqOwned?2:0)+reqCoverage*2,owned:!!db.recipes[key]})
   }
  }
  scored.sort((a,b)=>(a.owned-b.owned)||(b.hits-a.hits)||(b.stars-a.stars))
  return scored
 }

 function evaluateDishScore(o,g,d){
  const reqs=Object.entries(d?.req||{}),p=o?.prep||{}
  const tol=typeof perfectTol==='function'?perfectTol(o):0.25
  const ingDetails=reqs.map(([slug,need],i)=>{
   const actual=p.cut?.[i]||0
   const isDirect=items[slug]?.prep==='direct'
   const sc=isDirect?(actual>=need?{score:100,errPct:0,tier:'ok'}:{score:0,errPct:100,tier:'bad'}):sliceIngScore(actual,need)
   return {slug,name:items[slug]?.name||slug,need,actual,isDirect,...sc}
  })
  const prepScore=ingDetails.length?Math.round(ingDetails.reduce((s,x)=>s+x.score,0)/ingDetails.length):100
  const taste=p.taste||[0,0,0,0],target=g?.taste||[2,1,1,0]
  const flavScores=target.map((t,i)=>{
   const diff=Math.abs((taste[i]||0)-t)
   if(diff<=tol)return 100
   return Math.max(0,Math.round(100-((diff-tol)/1.8)*100))
  })
  const rawSeason=Math.round(flavScores.reduce((s,n)=>s+n,0)/4)
  const seasonScore=Math.min(100,rawSeason+(p.acted?5:0))
  const totalScore=Math.round(prepScore*0.5+seasonScore*0.5)
  const grade=totalScore>=85?2:totalScore>=60?1:0
  // Payout multiplier scales directly with 100-point score (100pts = 1.08x bonus, 60pts = 0.60x penalty, <60 = 0)
  const payScale=grade===0?0:(totalScore>=85?(0.85+(totalScore-85)*0.015):(0.60+(totalScore-60)*0.01))
  const beautyBonus=typeof shopBeauty==='function'?Math.min(10,Math.round(shopBeauty()/20)):0
  const returnPct=grade===0?Math.max(15,Math.min(35,Math.round(totalScore*0.5))):Math.max(40,Math.min(98,Math.round(totalScore*0.88+beautyBonus)))
  return {prepScore,seasonScore,totalScore,grade,payScale:+payScale.toFixed(3),returnPct,ingDetails,tol}
 }

 return {rollStarter10,applyStarterRoll,matchDishesFromIngredients,validateDishStock,matchForgeDishes,evaluateDishScore}
})()

let pendingStarterRoll=null
function openStarter10Modal(){
 pendingStarterRoll=null
 show(tr('🎁 Hộp Khởi Nghiệp · Quay 10 Nguyên Liệu','🎁 Starter Kit · Spin 10 Ingredients'),
  `<section class="card starterBox">
   <b>🎰 ${tr('Quay 10 nguyên liệu đầu tiên cho quán!','Spin your 10 starter ingredients!')}</b>
   <p>${tr('Hệ thống Engine sẽ tự cấp <b>lượng gram cố định</b> vào Tủ lạnh và tự xây dựng <b>5 món ăn khớp 100%</b> với 10 nguyên liệu bạn quay được.','The Engine grants fixed starter grams into your Fridge and unlocks 5 real dishes matching 100% of your 10 rolled ingredients.')}</p>
  </section>
  ${btn(tr('✨ Quay ngay 10 Nguyên Liệu!','✨ Spin 10 Starter Ingredients!'),'triggerStarter10Spin()','cta')}
  ${btn(tr('Để sau','Later'),'closeSheet()','line')}`)
}

function triggerStarter10Spin(){
 pendingStarterRoll=RecipeInventoryEngine.rollStarter10()
 const res=pendingStarterRoll
 const ingGrid=`<div class="starterIngGrid">${res.ingredients.map(sl=>`<div class="starterIngChip">
  ${art(sl,36)}<div><b>${items[sl]?.name||sl}</b><small>${res.gramsMap[sl]} g</small></div>
 </div>`).join('')}</div>`
 const dishList=`<div class="starterDishList">${res.dishes.map(d=>{
  const sm=stationOf(d)
  const reqTxt=Object.entries(d.req).map(([sl,g])=>`${items[sl]?.name||sl} ${g}g`).join(' + ')
  return `<div class="starterDishRow">
   ${dishImg(d.key,40)}
   <div><b>${d.name}</b><small>${sm.icon} ${tr(sm.nameVi,sm.nameEn)} · ${reqTxt}</small></div>
  </div>`
 }).join('')}</div>`
 show(tr('🎉 10 Nguyên Liệu & 5 Món Khởi Nghiệp','🎉 10 Ingredients & 5 Matched Dishes'),
  `<div class="starterSummary"><span>🧺 <b>10</b> ${tr('nguyên liệu','ingredients')} · <b>${res.totalGrams} g</b></span><span>📖 <b>${res.dishes.length}</b> ${tr('món khớp 100%','matched dishes')}</span></div>
   <h4>🥬 ${tr('10 Nguyên Liệu nhận vào Tủ Lạnh','10 Ingredients Stocked in Fridge')}</h4>${ingGrid}
   <h4>🍲 ${tr('5 Món Ăn Engine xây dựng tương ứng','5 Starter Dishes Built by Engine')}</h4>${dishList}
   ${btn(tr('✅ Nhận Tủ & Mở Quán Ngay!','✅ Claim Kit & Open Kitchen!'),'confirmStarter10Spin()','cta')}
   ${btn(tr('🔄 Quay lại bộ khác','🔄 Re-roll Another Kit'),'triggerStarter10Spin()','line')}`)
}

function confirmStarter10Spin(){
 if(!pendingStarterRoll)return
 RecipeInventoryEngine.applyStarterRoll(pendingStarterRoll)
 pendingStarterRoll=null
 closeSheet()
 go('home')
 toast(tr('🎉 Đã nạp 10 nguyên liệu vào Tủ lạnh & mở 5 món ăn tương ứng!','🎉 Stocked 10 ingredients & unlocked 5 matched dishes!'))
}

// =========================================================================
// GuestTrafficEngine:
// Regulates cozy guest arrival pacing, shift guest caps, concurrent caps,
// VIP frequency, and patience cushion across 5 Restaurant Tiers based on:
//   1. Chef Level (0-30)
//   2. Shop Beauty / Decor (0-30)
//   3. Recipe Book Depth & Rarity (0-20)
//   4. Reputation & Customer Return Rate (0-20)
// =========================================================================

const GuestTrafficEngine=(()=>{
 const TIERS=[
  {tier:1,nameVi:'Quán Nhỏ Mới Mở',nameEn:'Cozy Newcomer',maxGuests:4,maxConcurrent:2,minDelayMs:26000,maxDelayMs:34000,patienceMul:1.35,vipChance:0,rushEnabled:false,rushFactor:1,breatherMs:5000,nextVi:'Lên Lv 3 & đạt 20đ Sức hút để mở Hạng Quán Quen Khu Phố (6 khách/Ca).',nextEn:'Reach Lv 3 & 20 Attraction to unlock Neighborhood Favorite (6 guests/shift).'},
  {tier:2,nameVi:'Quán Quen Khu Phố',nameEn:'Neighborhood Favorite',maxGuests:6,maxConcurrent:3,minDelayMs:20000,maxDelayMs:26000,patienceMul:1.2,vipChance:0.08,rushEnabled:true,rushFactor:0.9,breatherMs:3500,nextVi:'Lên Lv 6 & đạt 40đ Sức hút (mua thêm đồ Sảnh & đập món 3★) để mở Quán Xinh Nổi Tiếng.',nextEn:'Reach Lv 6 & 40 Attraction (decor & 3★ dishes) for Charming Hotspot.'},
  {tier:3,nameVi:'Quán Xinh Nổi Tiếng',nameEn:'Charming Hotspot',maxGuests:8,maxConcurrent:4,minDelayMs:15000,maxDelayMs:20000,patienceMul:1.1,vipChance:0.18,rushEnabled:true,rushFactor:0.82,breatherMs:2000,nextVi:'Lên Lv 10 & đạt 65đ Sức hút để mở Quán Sang Đắt Khách (10 khách/Ca).',nextEn:'Reach Lv 10 & 65 Attraction for Bustling Bistro (10 guests/shift).'},
  {tier:4,nameVi:'Quán Sang Đắt Khách',nameEn:'Bustling Bistro',maxGuests:10,maxConcurrent:5,minDelayMs:11000,maxDelayMs:15000,patienceMul:1.05,vipChance:0.28,rushEnabled:true,rushFactor:0.78,breatherMs:1000,nextVi:'Lên Lv 16 & đạt 85đ Sức hút để đạt danh hiệu Bếp Trưởng Hoàng Gia!',nextEn:'Reach Lv 16 & 85 Attraction to attain Royal Master Chef!'},
  {tier:5,nameVi:'Bếp Trưởng Hoàng Gia',nameEn:'Royal Master Chef',maxGuests:12,maxConcurrent:6,minDelayMs:8000,maxDelayMs:12000,patienceMul:1.0,vipChance:0.38,rushEnabled:true,rushFactor:0.75,breatherMs:0,nextVi:'Quán đã đạt đỉnh cao Hoàng gia — phục vụ tự do & sưu tầm đủ 2.347 món!',nextEn:'Peak Royal Diner reached — enjoy collecting all 2,347 dishes!'}
 ]

 let lastServedAt=0
 function noteServed(){lastServedAt=Date.now()}

 function getAttractionBreakdown(){
  const lv=typeof level==='function'?level():1
  const beauty=typeof shopBeauty==='function'?shopBeauty():0
  const recEntries=Object.entries(db?.recipes||{})
  const recCount=recEntries.length
  const rareCount=recEntries.filter(([k,v])=>(v?.stars||getDish(k)?.stars||1)>=3).length
  const rep=typeof ensureReputation==='function'?ensureReputation():100
  const retVals=Object.values(db?.customerReturn||{})
  const avgReturn=retVals.length?Math.round(retVals.reduce((s,n)=>s+n,0)/retVals.length):75

  const chefPts=Math.min(30,Math.round(2+lv*1.8))
  const decorPts=Math.min(30,Math.round(beauty/7))
  const menuPts=Math.min(20,Math.round(recCount*0.8+rareCount*2.5))
  const repPts=Math.min(20,Math.round((rep/100)*12+(avgReturn/100)*8))
  const total=Math.min(100,chefPts+decorPts+menuPts+repPts)

  // Strict Level-gated progression so Lv 1-2 is ALWAYS gentle and cozy even at 100 Reputation
  let idx=0
  if(lv>=16&&total>=85)idx=4
  else if(lv>=10&&total>=65)idx=3
  else if(lv>=6&&total>=40)idx=2
  else if(lv>=3&&total>=20)idx=1
  const stage=TIERS[idx]
  return {lv,beauty,recCount,rareCount,rep,avgReturn,chefPts,decorPts,menuPts,repPts,total,stage}
 }

 function getTrafficProfile(){
  const b=getAttractionBreakdown()
  return {...b.stage,attraction:b.total,breakdown:b}
 }

 function computeNextArrivalMs(sh){
  const p=getTrafficProfile(),b=p.breakdown
  // Interpolate smoothly inside tier band [minDelayMs, maxDelayMs] (higher attraction = slightly brisker within tier)
  const tierFloor=[0,20,40,65,85][p.tier-1]
  const tierSpan=[20,20,25,20,15][p.tier-1]
  const frac=Math.max(0,Math.min(1,(b.total-tierFloor)/tierSpan))
  let delay=p.maxDelayMs-frac*(p.maxDelayMs-p.minDelayMs)

  // Reputation & customer satisfaction slow traffic when poor
  const ar=typeof arrivalRate==='function'?arrivalRate():{mul:1,inDebuff:false}
  if(ar.inDebuff||b.rep<50)delay*=1.55
  else if(b.rep<75)delay*=1.28
  if(b.avgReturn<55)delay*=1.2
  if(sh?.rush&&p.rushEnabled)delay*=p.rushFactor

  // Gentle breathing pause after serving a dish in early tiers
  if(p.breatherMs>0&&Date.now()-lastServedAt<10000)delay+=p.breatherMs
  return Math.round(delay)
 }

 function attractionCardHtml(){
  const p=getTrafficProfile(),b=p.breakdown
  const sMin=Math.round(p.minDelayMs/1000),sMax=Math.round(p.maxDelayMs/1000)
  const bars=[
   [tr('👨‍🍳 Cấp Mèo','👨‍🍳 Chef Lv'),`Lv ${b.lv}`,b.chefPts,30],
   [tr('✨ Trang trí','✨ Decor'),`${b.beauty}đ`,b.decorPts,30],
   [tr('📖 Thực đơn','📖 Menu'),`${b.recCount} ${tr('món','dishes')}`,b.menuPts,20],
   [tr('⭐ Uy tín & Quay lại','⭐ Rep & Return'),`${b.rep} · ${b.avgReturn}%`,b.repPts,20]
  ]
  return `<section class="card trafficCard">
   <div class="row"><b>📣 ${tr(p.nameVi,p.nameEn)}</b><span class="trafficPill">${tr('Sức hút','Attraction')} <b>${b.total}/100</b></span></div>
   <div class="trafficMeta">
    <span>🐾 ${p.maxGuests} ${tr('khách/Ca','guests/shift')}</span>
    <span>⏱ ${sMin}–${sMax}s/${tr('khách','guest')}</span>
    <span>🪑 ${tr('Tối đa','Max')} ${p.maxConcurrent} ${tr('cùng lúc','at once')}</span>
   </div>
   <div class="trafficBars">${bars.map(([lbl,val,pts,max])=>`<div class="tBarRow">
    <span>${lbl} <small>(${val})</small></span>
    <div class="tBarTrack"><i style="width:${Math.round(pts/max*100)}%"></i></div>
    <b>${pts}/${max}</b>
   </div>`).join('')}</div>
   <small class="trafficNext">💡 ${tr(p.nextVi,p.nextEn)}</small>
  </section>`
 }

 return {TIERS,noteServed,getAttractionBreakdown,getTrafficProfile,computeNextArrivalMs,attractionCardHtml}
})()

