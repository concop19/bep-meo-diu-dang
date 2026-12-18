const RecipeInventoryEngine=(()=>{
 function validateDishStock(dishKey){
  const d=getDish(dishKey)
  if(!d)return {ok:false,dish:null,items:[],missing:[],totalDeficitGrams:0}
  const list=Object.entries(d.req||{}).map(([slug,need])=>{
   const have=availableGrams(slug,current()?.recipe===dishKey?current():null)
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
  const available=new Set(ensureUnlockedIngredients())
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
    const allReqOwned=reqSlugs.every(sl=>selSet.has(sl)||available.has(sl))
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
  const flavScores=target.slice(0,flavorCount(o)).map((t,i)=>{
   const diff=Math.abs((taste[i]||0)-t)
   if(diff<=tol)return 100
   return Math.max(0,Math.round(100-((diff-tol)/1.8)*100))
  })
  const rawSeason=Math.round(flavScores.reduce((s,n)=>s+n,0)/flavScores.length)
  const seasonScore=Math.min(100,rawSeason+(p.acted?5:0)+(o.mixed?5:0))
  const totalScore=Math.round(prepScore*0.5+seasonScore*0.5)
  const grade=totalScore>=85?2:totalScore>=60?1:0
  // Payout multiplier scales directly with 100-point score (100pts = 1.08x bonus, 60pts = 0.60x penalty, <60 = 0)
  const payScale=grade===0?0:(totalScore>=85?(0.85+(totalScore-85)*0.015):(0.60+(totalScore-60)*0.01))
  const beautyBonus=typeof shopBeauty==='function'?Math.min(10,Math.round(shopBeauty()/20)):0
  const returnPct=grade===0?Math.max(15,Math.min(35,Math.round(totalScore*0.5))):Math.max(40,Math.min(98,Math.round(totalScore*0.88+beautyBonus)))
  return {prepScore,seasonScore,totalScore,grade,payScale:+payScale.toFixed(3),returnPct,ingDetails,tol}
 }

 return {validateDishStock,matchForgeDishes,evaluateDishScore}
})()

function openStarterBox(){
 if(db.starterSpun)return
 const kit=starterContents(db.starterIndex)
 const balls=kit.unlockedIngredients.map((id,i)=>`
  <div class="luckyBall" style="--paint:${['#fc7552','#57c8b5','#ffbd31','#af8aef'][i]};--i:${i}">
   <div class="luckyPrize">${art(id,58)}<b>${esc(items[id].name)}</b></div>
   <div class="luckyLid"></div><div class="luckyCup"></div>
   <svg class="luckyLock" viewBox="0 0 44 44" fill="#78442c" aria-hidden="true">
    <circle cx="22" cy="22" r="20" fill="#ffe591" stroke="#713720" stroke-width="3"/>
    <circle cx="13" cy="18" r="3"/><circle cx="22" cy="13" r="3.5"/><circle cx="31" cy="18" r="3"/>
    <path d="M13 29Q12 25 19 21Q22 19 25 21Q32 25 31 29Q30 33 22 31Q14 33 13 29"/>
   </svg>
  </div>`).join('')
 show(tr('Quà khai trương','Opening gift'),`
  <div id="luckyDraw">
   <div class="luckyHeading"><small>✦　${tr('BẾP MÈO','CAT KITCHEN')}　✦</small>
    <h1>${tr('Vòng quay may mắn','Lucky draw')}</h1>
    <p>${tr('4 nguyên liệu　•　7 món đầu tay','4 ingredients　•　7 starter dishes')}</p>
   </div>
   <div class="luckyMachine">
    <div class="luckyDrum"><div class="luckyOrbit">${balls}</div>
     <div class="dishBloom" aria-hidden="true">${Object.keys(kit.recipes).map((key,i)=>
      `<div style="--angle:${i*60}deg;--reach:${i?126:0}%;--i:${i}">${dishImg(key,72)}</div>`).join('')}</div>
    </div>
    <div class="luckyBase"><i>★</i><strong>✦  4 / 4  ✦</strong><i>★</i></div>
   </div>
   <div class="luckyControls">
    <p role="status">${tr('Quay một lần, đủ nấu mỗi món một phần!','One spin stocks one serving of every dish!')}</p>
    ${btn(tr('Quay miễn phí','Free spin'),'spinStarterDraw()','cta spinStarter')}
   </div>
  </div>`)
}
function spinStarterDraw(){
 const draw=$('luckyDraw')
 if(!draw||db.starterSpun)return
 if(draw.classList.contains('rolling')||!db.settings.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return revealStarterBox()
 draw.classList.add('rolling')
 const status=draw.querySelector('[role=status]')
 status.textContent=tr('Đang trộn 4 quả cầu…','Mixing the capsules…')
 draw.querySelector('button').textContent=tr('Xem ngay','Show results')
 AudioEngine.play('sfx_gacha_balls_shuffle')
 // A closed or replaced sheet must never reopen itself.
 setTimeout(()=>{
  if(!draw.isConnected)return
  draw.classList.add('cracked')
  AudioEngine.play('sfx_gacha_capsule_drop')
  status.textContent=tr('Đủ nguyên liệu rồi! Mở công thức nào…','Ingredients ready! Unwrapping recipes…')
 },1600)
 setTimeout(()=>{
  if(!draw.isConnected)return
  draw.classList.add('bloom')
  status.textContent=tr('Bùm! 7 món đầu tay của bạn!','Pop! Your first 7 dishes!')
  AudioEngine.play('sfx_gacha_reveal_4star')
 },3200)
 setTimeout(()=>{if(draw.isConnected)revealStarterBox()},4900)
}
function revealStarterBox(){
 if(db.starterSpun||!$('luckyDraw'))return
 const kit=starterContents(db.starterIndex)
 const res={ingredients:kit.unlockedIngredients,gramsMap:kit.fridgeGrams,dishes:Object.keys(kit.recipes).map(getDish),totalGrams:Object.values(kit.fridgeGrams).reduce((s,g)=>s+g,0)}
 if(!$('luckyDraw').classList.contains('bloom'))AudioEngine.play('sfx_gacha_reveal_4star')
 const ingGrid=`<div class="starterIngGrid">${res.ingredients.map(sl=>`<div class="starterIngChip">
  ${art(sl,36)}<div><b>${items[sl]?.name||sl}</b><small>${res.gramsMap[sl]} g</small></div>
 </div>`).join('')}</div>`
 const dishList=`<div class="starterDishList">${res.dishes.map((d,i)=>{
  const sm=stationOf(d)
  const reqTxt=Object.entries(d.req).map(([sl,g])=>`${items[sl]?.name||sl} ${g}g`).join(' + ')
  return `<div class="starterDishRow" style="--i:${i}">
   ${dishImg(d.key,40)}
   <div><b>${d.name}</b><small>${sm.icon} ${tr(sm.nameVi,sm.nameEn)} · ${reqTxt}</small></div>
  </div>`
 }).join('')}</div>`
 show(tr('Bộ món đầu tay','Starter dishes'),`
  <div id="luckyResults">
   <div class="luckyHeading"><small>✦　${tr('QUÀ KHAI TRƯƠNG','OPENING GIFT')}　✦</small>
    <h1>${tr('Mở khóa 7 món!','7 dishes unlocked!')}</h1>
    <p>${tr('4 nguyên liệu','4 ingredients')} · ${res.totalGrams} g</p>
   </div>
   ${ingGrid}
   <div class="recipePrizes">${dishList}</div>
   ${btn(tr('Nhận quà và chọn thực đơn','Claim and choose menu'),'claimStarterBox()','cta claimStarter')}
   <div class="prizeBurst" aria-hidden="true">${Array.from({length:24},(_,i)=>`<i style="--a:${15*i}deg;--r:${105+i%5*30}px"></i>`).join('')}</div>
  </div>`)
}
function claimStarterBox(){
 if(db.starterSpun)return
 db.starterSpun=true
 save();closeSheet();render(true);openShiftPrepCheck()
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
 const TIERS=BALANCE.guests.map((maxGuests,i)=>({
  tier:i+1,nameVi:['Quán nhỏ','Quán quen','Quán xinh','Quán sang','Bếp trưởng'][i],
  nameEn:['Newcomer','Local favorite','Charming diner','Bistro','Master chef'][i],
  maxGuests,vipChance:[0,.08,.18,.28,.38][i],
  nextVi:i===4?'Đã đạt hạng cao nhất':'Hạng tiếp theo · '+BALANCE.thresholds[i+1]+' món đã phục vụ',
  nextEn:i===4?'Top tier':'Next rank · '+BALANCE.thresholds[i+1]+' dishes served'
 }))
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

  const stage=TIERS[shiftTier()]
  return {lv,beauty,recCount,rareCount,rep,avgReturn,chefPts,decorPts,menuPts,repPts,total,stage}
 }

 function getTrafficProfile(){
  const b=getAttractionBreakdown()
  return {...b.stage,maxConcurrent:hallTotalSeats(),attraction:b.total,breakdown:b}
 }

 function attractionCardHtml(){
  const p=getTrafficProfile(),b=p.breakdown

  const bars=[
   [tr('👨‍🍳 Cấp Mèo','👨‍🍳 Chef Lv'),`Lv ${b.lv}`,b.chefPts,30],
   [tr('✨ Trang trí','✨ Decor'),`${b.beauty}đ`,b.decorPts,30],
   [tr('📖 Thực đơn','📖 Menu'),`${b.recCount} ${tr('món','dishes')}`,b.menuPts,20],
   [tr('⭐ Uy tín & Quay lại','⭐ Rep & Return'),`${b.rep} · ${b.avgReturn}%`,b.repPts,20]
  ]
  return `<section class="card trafficCard">
   <div class="row"><b>📣 ${tr(p.nameVi,p.nameEn)}</b><span class="trafficPill">${tr('Sức hút','Attraction')} <b>${b.total}/100</b></span></div>
   <div class="trafficMeta">
    <span>🐾 ${guestRangeText(p.tier-1)} ${tr('khách/Ca','guests/shift')}</span>
    <span>⏱ ${BALANCE.seconds[p.tier-1]}s</span>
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

 return {TIERS,getAttractionBreakdown,getTrafficProfile,attractionCardHtml}
})()

