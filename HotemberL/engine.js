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
  db.recipes={}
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
