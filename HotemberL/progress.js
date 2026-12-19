
let recipeTab='owned',recipeQuery='',recipeFilter='all',recipePage=0
const PAGE_SIZE=24
const GACHA_POOLS=(()=>{
 const p3=['shrimp'],p4=['squid'],p5=['crab']
 for(const r of dishCatalog){
  const k='d_'+r[0]
  if(r[2]===5)p5.push(k)
  else if(r[2]===4)p4.push(k)
  else if(r[2]===3)p3.push(k)
 }
 return {3:p3,4:p4,5:p5}
})()

function dishHealthTags(d){
 const tags=[]
 if(d.glSafe>=.85)tags.push('<em class="hTag gi">GI thấp</em>')
 if(d.naSafe>=.8)tags.push('<em class="hTag na">Ít muối</em>')
 if(d.coolScore>=.65)tags.push('<em class="hTag cool">Thanh mát</em>')
 return tags.join('')
}

function filteredCatalog(){
 const q=fold(recipeQuery)
 return dishCatalog.filter(r=>{
  if(recipeFilter==='gi'&&r[6]<.85)return false
  if(recipeFilter==='lowna'&&r[7]<.8)return false
  if(recipeFilter==='cool'&&r[8]<.65)return false
  if(recipeFilter==='s5'&&(db.recipes['d_'+r[0]]?.stars||r[2])<5)return false
  if(['B','T','N'].includes(recipeFilter)&&r[11]!==recipeFilter)return false
  if(q&&!fold(r[1]).includes(q))return false
  return true
 })
}

function setRecipeFilter(f){recipeFilter=f;recipePage=0;render(true)}
function setRecipePage(p){recipePage=Math.max(0,p);render()}
function unlockCatalogDish(key){
 const d=getDish(key)
 if(!d||db.recipes[d.key])return
 if(!pay(d.price))return
 AudioEngine?.play('sfx_buy_item_checkout',{volume:0.8})
 grant(d.key,false);save();closeSheet();render(true)
 toast('🎉 Đã mở khóa '+d.name+' vào thực đơn quán!')
}
function cookCatalogDish(key){
 const d=getDish(key)
 if(!d||!db.recipes[d.key])return
 const locked=Object.keys(d.req).find(id=>items[id].price&&!isIngUnlocked(id))
 if(locked)return ingredientInfo(locked)
 closeSheet()
 if(ensureShift().active)return shiftPanel()
 openShiftPrepCheck(key)
}
const ACTION_LABELS={
 WASH_CLEAN:['Rửa sạch','Wash'],CUT_SLICE:['Cắt thái','Slice'],CRUSH_POUND:['Giã / Băm','Crush'],MARINATE:['Ướp','Marinate'],
 MIX_TOSS:['Trộn đều','Mix'],DRAIN:['Vắt ráo','Drain'],ADD_INGREDIENT:['Thêm đồ','Add'],STIR_FRY:['Xào','Stir-fry'],
 BOIL_SIMMER:['Đun / Ninh','Simmer'],STEAM:['Hấp','Steam'],FRY_SEAR:['Chiên / Áp chảo','Pan-fry'],GRILL_ROAST:['Nướng','Grill'],
 SEASON:['Nêm nếm','Season'],PLATE_SERVE:['Trình bày','Plate']
}
const actionLbl=a=>ACTION_LABELS[a]?tr(ACTION_LABELS[a][0],ACTION_LABELS[a][1]):a
function inspectDish(key){
 const d=getDish(key)
 if(!d)return
 const owned=!!db.recipes[d.key]
 const reqHtml=Object.entries(d.req).map(([sl,g])=>{
  const it=items[sl]
  return row(`<b>${it?it.name:sl} · ${g} g</b>`,btn((!isIngUnlocked(sl)?'🔒 ':grams(sl)<g?tr('Thiếu · ','Short · '):tr('Có · ','Have · '))+grams(sl)+' g ＋',`lot('${sl}')`,'chip'))
 }).join('')
 const stepsHtml=(d.steps&&d.steps.length)
  ? d.steps.map(([ins,act],idx)=>`<div class="cookStepRow"><span class="stepNumBadge">${idx+1}</span><div>${act?`<em class="actTag">${actionLbl(act)}</em>`:''}<p>${esc(ins)}</p></div></div>`).join('')
  : `<div class="cookStepRow"><span class="stepNumBadge">1</span><div><em class="actTag">${tr('Sơ chế','Prep')}</em><p>${tr(`Cắt nguyên liệu chính đúng gram trên thớt (${Object.entries(d.req).map(([sl,g])=>(items[sl]?.name||sl)+' '+g+'g').join(', ')}).`,`Slice main ingredients to target weight (${Object.entries(d.req).map(([sl,g])=>(items[sl]?.name||sl)+' '+g+'g').join(', ')}).`)}</p></div></div>
     <div class="cookStepRow"><span class="stepNumBadge">2</span><div><em class="actTag">${tr('Nêm nếm','Season')}</em><p>${tr(`Nấu khoảng ${d.cookMin} phút và nêm gia vị khớp khẩu vị khách hàng.`,`Cook for ~${d.cookMin} min and season to match guest preferences.`)}</p></div></div>`
 show(d.name,`<div class="inspectHero">${dishImg(d.key,128,'inspectImg')}
  <div class="inspectMeta">
   <span class="insStars">${'★'.repeat(owned?db.recipes[d.key].stars:d.stars)}</span>
   <small>${REGION_LABELS[d.region]||'Toàn quốc'} · ${d.cookMin} ${tr('phút','min')} · ${d.kcal||'—'} kcal</small>
   <small>${tr('Giá ca này','Shift price')} <b>${servicePrice(d)}${weatherTag(weatherBonus(d))} ${tr('Cá','Fish')}</b></small>
   <div class="hTagRow">${dishHealthTags(d)}</div>
  </div></div>`+
  panel(`<b>${tr('Nguyên liệu chính cần sơ chế','Main Ingredients')}</b>`+reqHtml)+
  dishPerks(d)+forgeShortcut(d)+
  panel(`<b>📖 ${tr(`Các bước chế biến (${d.steps?.length||2} bước)`,`Cooking Steps (${d.steps?.length||2} steps)`)}</b><div class="stepsList">${stepsHtml}</div>`)+
  (owned
   ? btn(tr(unlockedDish(d)?'🍽 Đưa lên quầy nấu ngay →':'🔒 Xem nguyên liệu cần mở',unlockedDish(d)?'🍽 Cook at Counter →':'🔒 Missing ingredients'),`cookCatalogDish('${d.key}')`,'cta')
   : d.price?btn(`${tr('Mở khóa công thức','Unlock Recipe')} · ${d.price} ${tr("Cá · Không kèm nguyên liệu","Fish · Ingredients separate")}`,`unlockCatalogDish('${d.key}')`,'cta'):btn(tr('🔨 Đập Hộp Món Ăn →','🔨 Open Dish Forge →'),"closeSheet();drawTab='forge';go('draw')",'cta'))+
  btn(tr('Đóng','Close'),'closeSheet()','line'))
}

function renderCatalogList(){
 const list=filteredCatalog()
 const totalPages=Math.max(1,Math.ceil(list.length/PAGE_SIZE))
 const page=Math.min(recipePage,totalPages-1)
 const slice=list.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE)
 const cardsHtml=slice.length?`<div class="catGrid">${slice.map(r=>{
  const k='d_'+r[0],d=getDish(k),owned=!!db.recipes[k]
  return `<button class="catCard ${rarityClass(r[2])} ${owned?'owned':''}" onclick="inspectDish('${k}')">
   ${dishImg(k,64,'catThumb')}
   <div class="catInfo">
    <b>${r[1]}</b>
    <small>${'★'.repeat(dishStars(d))} · ${REGION_LABELS[r[11]]||'Việt Nam'} · ${servicePrice(d)} Cá</small>
    <div class="hTagRow">${dishHealthTags(d)}</div>
    <em class="catStatus">${owned?'✓ Đã mở · Nấu ngay':'🔒 Mở · '+d.price+' Cá'}</em>
   </div>
  </button>`
 }).join('')}</div>`:panel('Không tìm thấy món phù hợp. Hãy thử từ khóa khác nhé!')
 const pager=`<div class="pager">
  ${btn('‹ Trước',`setRecipePage(${page-1})`,page>0?'chip':'chip dimBtn')}
  <span>Trang <b>${page+1}</b> / ${totalPages} (${list.length} món)</span>
  ${btn('Sau ›',`setRecipePage(${page+1})`,page<totalPages-1?'chip':'chip dimBtn')}
 </div>`
 return cardsHtml+pager
}

let ingBookCat=''
function renderIngredientBook(){
 const unlocked=new Set(ensureUnlockedIngredients()),allIds=Object.keys(items)
 const catsList=[...new Set(Object.values(items).map(x=>x.category))]
 const list=allIds.filter(k=>!ingBookCat||items[k].category===ingBookCat)
 const pct=Math.round(unlocked.size/allIds.length*100)
 return `<section class="card bookProgress">
  <div class="row"><b>🧺 ${tr('Tiến độ Bộ Sưu Tập Nguyên Liệu','Ingredient Collection Progress')}</b><b>${unlocked.size} / ${allIds.length} (${pct}%)</b></div>
  <div class="capTrack"><div class="capFill" style="width:${pct}%"></div></div>
  <small>${tr('Quay Nguyên liệu tại Máy Quay hoặc mở khóa ở Chợ để lấp đầy bộ sưu tập & làm phôi Đập Hộp!','Spin Ingredient Gacha or unlock items in the Market to complete your book & fuse dishes!')}</small>
 </section>
 <div class="briefCollection">${collectionHint()}</div>
 ${collectionRewards(unlocked.size)}
 ${btn(tr('Chỉ thiếu một loại','One ingredient away'),'missingIdeas()','line')}
 <div class="filterChips">${btn(tr('Tất cả','All'),"ingBookCat='';render(true)",'chip'+(!ingBookCat?' on':''))}${catsList.map(c=>btn(c,`ingBookCat='${c}';render(true)`,'chip'+(ingBookCat===c?' on':''))).join('')}</div>
 <div class="ingBookGrid">${list.map(k=>{
  const has=unlocked.has(k),it=items[k],p=ingredientUnlockPrice(k)
  return `<button class="ingBookCard ${has?'has':'locked'}" onclick="ingredientInfo('${k}')">
   <div class="ingBookPic">${ingSvg(k,46)}</div>
   <b>${it.name}${weatherTag(weatherPct(k))}</b><small>${ingredientStats(k)}</small>
   <small>${has?(grams(k)?weigh(grams(k)):tr('✓ Đã mở','✓ Owned')):`🔒 ${p} ${tr('Cá','Fish')}`}</small>
  </button>`
 }).join('')}</div>`
}
function recipes(){
 if(recipeTab==='mun'&&db.mun?.phase!=='done')recipeTab='owned'
 const ownedKeys=Object.keys(db.recipes).filter(k=>getDish(k)).sort((a,b)=>(db.recipes[b]?.stars||1)-(db.recipes[a]?.stars||1))
 const lockedCore=Object.keys(book).filter(k=>!db.recipes[k])
 const unlockedIngN=ensureUnlockedIngredients().length
 const tabs=`<div class="tabs recipeTabs">
  ${btn(`📖 ${tr('Sách Công Thức','Recipe Book')} (${ownedKeys.length})`,"recipeTab='owned';render(true)",recipeTab==='owned'?'on':'')}
  ${btn(`🧺 ${tr('Nguyên Liệu','Ingredients')} (${unlockedIngN}/${Object.keys(items).length})`,"recipeTab='ingredients';render(true)",recipeTab==='ingredients'?'on':'')}
  ${btn(`📚 ${tr('Từ điển','Catalog')} (${dishCatalog.length})`,"recipeTab='catalog';render(true)",recipeTab==='catalog'?'on':'')}
 </div>`
 if(recipeTab==='ingredients'){
  return head(tr('Sách Bộ Sưu Tập','Collection Books'))+row(wallet(),btn(tr('Quay nguyên liệu','Spin ingredients'),"drawTab='ing';go('draw')",'chip'))+tabs+renderIngredientBook()
 }
 if(recipeTab==='catalog'){
  const filters=[
   ['all',tr('Tất cả','All')],['gi',tr('🟢 GI Thấp','🟢 Low GI')],['lowna',tr('💙 Ít muối','💙 Low Na')],['cool',tr('🍃 Thanh mát','🍃 Cooling')],
   ['s5',tr('⭐ 5★ Đặc sản','⭐ 5★ Rare')],['B',tr('Miền Bắc','North')],['T',tr('Miền Trung','Central')],['N',tr('Miền Nam','South')]
  ]
  return head(tr('Sách Công Thức','Recipe Book'))+row(wallet(),btn(tr('🔨 Đập Hộp Món','🔨 Dish Forge'),"drawTab='forge';go('draw')",'chip'))+tabs+
  `<div class="catSearch"><input type="search" id="recipeSearchInput" placeholder="${tr(`Tìm trong ${dishCatalog.length.toLocaleString('vi-VN')} món Việt (phở, cá kho, canh chua…)`,`Search ${dishCatalog.length.toLocaleString('en-US')} dishes…`)}" value="${esc(recipeQuery)}" oninput="recipeQuery=this.value;recipePage=0;$('catResults').innerHTML=renderCatalogList()"></div>`+
  `<div class="filterChips">${filters.map(([id,lbl])=>btn(lbl,`setRecipeFilter('${id}')`,'chip'+(recipeFilter===id?' on':''))).join('')}</div>`+
  `<div id="catResults">${renderCatalogList()}</div>`
 }
 const cardFor=k=>{
  const d=getDish(k),r=db.recipes[k],st=r?.stars||d.stars
  return `<section class="card ${rarityClass(st)}">
   <div class="recRow" onclick="inspectDish('${k}')">${dishImg(k,60)}<div class="recMeta"><b>${db.signature===k?"👑 ":""}${munRecipes[k]?'🐾 Mun · ':''}${d.name}</b><small>${servicePrice(d)}${weatherTag(weatherBonus(d))} ${tr('Cá','Fish')} · ${'★'.repeat(st)}${d.steps?.length?` · ${d.steps.length} ${tr('bước','steps')}`:''}</small><div class="hTagRow">${dishHealthTags(d)}</div></div></div>
   <div class="recActs">${r?(r.stars<5?btn(tr('Nâng sao','Star Up')+' · '+r.shards+'/'+costs[r.stars-1]+' '+tr('mảnh','shards'),`upgrade('${k}')`,'line'):`<span class="maxBadge">★ ${tr('Đã tối đa','MAX')}</span>`)+btn(tr('Nấu ngay','Cook Now'),`cookCatalogDish('${k}')`,'chip')
   :d.price?btn(tr('Mua','Buy')+' · '+d.price+' '+tr('Cá','Fish'),`unlockCatalogDish('${k}')`,'chip'):academyMeals.has(k)?link(tr('Thi chứng chỉ','Cert Exam'),'doctor','chip'):btn(tr('🔨 Đập hộp','🔨 Forge'),"drawTab='forge';go('draw')",'chip')}</div>
  </section>`
 }
 return head(tr('Sách Công Thức','Recipe Book'))+row(wallet(),btn(tr('🔨 Đập Hộp Món','🔨 Dish Forge'),"drawTab='forge';go('draw')",'chip'))+tabs+
 `<section class="card bookProgress"><div class="row"><b>📖 ${tr('Sách Công Thức Đã Lưu','Saved Recipes')}</b><b>${ownedKeys.length} / ${dishCatalog.length.toLocaleString('vi-VN')} ${tr('món','dishes')}</b></div><small>${tr('Chạm vào từng món để xem đầy đủ Các bước nấu (Cooking Steps). Đập Hộp Món Ăn để sưu tầm thêm!','Tap any dish to read full Cooking Steps. Use the Dish Forge Box to discover more!')}</small></section>`+
 (db.mun?.phase==='done'?btn(recipeTab==='mun'?tr('Xem tất cả','Show all'):tr('🐾 50 món nhà Mun','🐾 Mun’s 50 dishes'),"recipeTab='"+(recipeTab==='mun'?'owned':'mun')+"';render()", 'line'):'')+
 ownedKeys.filter(k=>recipeTab!=='mun'||munRecipes[k]).map(cardFor).join('')+
 (recipeTab!=='mun'&&lockedCore.length?`<div class="gachaDivider"><span>${tr('Món cốt lõi chưa mở','Locked Core Dishes')}</span></div>`+lockedCore.map(cardFor).join(''):'')
}
function upgrade(k){
 let r=db.recipes[k],n=costs[r.stars-1]
 if(r.shards>=n){r.shards-=n;r.stars++;render(true)}else toast('Phục vụ món này để nhận mảnh')
}

// =========================================================================
// MÁY QUAY BÍ KÍP — 60FPS 2D PHYSICS CAPSULE SHUFFLING ("XÀO XÀO") ENGINE
// =========================================================================
const CAPSULE_PALETTE=[
 ['#f69fb6','#f9c7d5'], ['#8cc8eb','#cde8f7'], ['#f8b279','#fde0c2'],
 ['#8ed6a8','#cef0d9'], ['#f9dc78','#fef1be'], ['#c2a4ee','#e3d4fa'],
 ['#f28879','#fad0c9'], ['#96d8d4','#d1f1ef'], ['#f6b3d0','#fce0ec'],
 ['#f7c66c','#fee7ba'], ['#a9c4f2','#dbe6fa']
]
let gachaBalls=[],gachaRaf=null,gachaSpin=null,gachaLastTs=0

function playGachaSfx(kind,stars=3){
 if(!db.settings.sound)return
 if(kind==='crank')AudioEngine?.play('sfx_gacha_crank_turn',{volume:0.84})
 else if(kind==='shuffle')AudioEngine?.play('sfx_gacha_balls_shuffle',{volume:0.78})
 else if(kind==='drop')AudioEngine?.play('sfx_gacha_capsule_drop',{volume:0.86})
 else if(kind==='reveal'||kind==='win')AudioEngine?.play(stars>=5?'sfx_gacha_reveal_5star':stars>=4?'sfx_gacha_reveal_4star':'sfx_gacha_reveal_3star',{volume:0.88})
}

function initGachaBalls(){
 const presets=[
  [66,105],[90,108],[114,105],[56,88],[78,90],[102,90],[124,88],
  [66,72],[90,74],[114,72],[90,56]
 ]
 gachaBalls=presets.map(([x,y],i)=>({
  x,y,vx:0,vy:0,r:12.2,ang:(i*37)%360,av:0,
  c1:CAPSULE_PALETTE[i%CAPSULE_PALETTE.length][0],
  c2:CAPSULE_PALETTE[i%CAPSULE_PALETTE.length][1]
 }))
}

function capsuleSvgMarkup(b,i){
 return `<g id="gBall${i}" transform="translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.ang.toFixed(1)})">
  <circle r="${b.r}" fill="#fffaf0" stroke="#513221" stroke-width="1.6"/>
  <path d="M-${b.r} 0 A${b.r} ${b.r} 0 0 1 ${b.r} 0 Z" fill="${b.c1}" stroke="#513221" stroke-width="1.5"/>
  <path d="M-${b.r} 0 H${b.r}" stroke="#513221" stroke-width="1.4"/>
  <circle cx="0" cy="0" r="2.7" fill="#fffdf6" stroke="#513221" stroke-width="1.2"/>
  <path d="M-6 -6 A7 7 0 0 1 4 -7" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".82"/>
 </g>`
}

function gachaMachineSvg(){
 if(!gachaBalls.length)initGachaBalls()
 return `<svg id="gachaSvg" viewBox="0 0 180 218" aria-label="Máy quay bí kíp">
  <defs>
   <linearGradient id="gmBase" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#f0835c"/><stop offset="50%" stop-color="#dc5d3a"/><stop offset="100%" stop-color="#b84225"/>
   </linearGradient>
   <linearGradient id="gmGold" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#ffe89e"/><stop offset="50%" stop-color="#f3be4e"/><stop offset="100%" stop-color="#c98520"/>
   </linearGradient>
   <radialGradient id="gmGlass" cx=".34" cy=".28" r=".72">
    <stop offset="0%" stop-color="#ffffff" stop-opacity=".75"/>
    <stop offset="60%" stop-color="#dff3fa" stop-opacity=".32"/>
    <stop offset="100%" stop-color="#8ec0d4" stop-opacity=".46"/>
   </radialGradient>
   <clipPath id="gachaDomeClip"><circle cx="90" cy="76" r="49.5"/></clipPath>
  </defs>
  <!-- Wooden Pedestal Stand -->
  <g stroke="#513221" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
   <ellipse cx="90" cy="206" rx="68" ry="8" fill="#6b3e1d" opacity=".24" stroke="none"/>
   <rect x="42" y="191" width="12" height="14" rx="3" fill="#9a5c30"/>
   <rect x="126" y="191" width="12" height="14" rx="3" fill="#9a5c30"/>
   <polygon points="28,183 152,183 162,193 18,193" fill="#d99a5b"/>
   <rect x="18" y="193" width="144" height="7" rx="2.5" fill="#aa6934"/>
  </g>
  <!-- Animated Machine Body (shakes when shuffling!) -->
  <g id="gachaRig">
   <!-- Coral-Red & Gold Base -->
   <g stroke="#513221" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M51 122 H129 L139 182 Q139 188 131 188 H49 Q41 188 41 182 Z" fill="url(#gmBase)"/>
    <rect x="46" y="117" width="88" height="10" rx="5" fill="url(#gmGold)"/>
    <path d="M41 178 H139 L138 186 Q137 190 130 190 H50 Q43 190 42 186 Z" fill="url(#gmGold)"/>
    <!-- Subtle specular shine on base -->
    <path d="M54 132 L49 172" stroke="#ffb396" stroke-width="3.5" opacity=".55"/>
    <!-- Prize Chute Recess -->
    <path d="M74 162 H106 V185 Q106 189 101 189 H79 Q74 189 74 185 Z" fill="url(#gmGold)"/>
    <path d="M79 166 H101 V183 Q101 185 98 185 H82 Q79 185 79 183 Z" fill="#5e321a"/>
    <!-- Rotatable Coin Crank Knob -->
    <circle cx="90" cy="144" r="14" fill="url(#gmGold)"/>
    <circle cx="90" cy="144" r="9.5" fill="#ffe89c" stroke-width="1.5"/>
    <g id="gachaCrank" transform="translate(90 144) rotate(0)">
     <rect x="-11" y="-3.2" width="22" height="6.4" rx="3.2" fill="#f3be4e" stroke="#513221" stroke-width="1.8"/>
     <line x1="-6" y1="0" x2="6" y2="0" stroke="#9e5d18" stroke-width="1.4"/>
    </g>
   </g>
   <!-- Back Glass Tint -->
   <circle cx="90" cy="76" r="51" fill="#edf8fc" stroke="#513221" stroke-width="2.4"/>
   <!-- 11 Physics-Simulated Capsules Clipped Inside Glass Dome -->
   <g id="gachaCapsules" clip-path="url(#gachaDomeClip)">
    ${gachaBalls.map(capsuleSvgMarkup).join('')}
   </g>
   <!-- Foreground Glossy Glass Overlay -->
   <circle cx="90" cy="76" r="51" fill="url(#gmGlass)" stroke="#513221" stroke-width="2.4" pointer-events="none"/>
   <path d="M53 56 A42 42 0 0 1 82 33" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" opacity=".76" pointer-events="none"/>
   <circle cx="48" cy="68" r="3" fill="#ffffff" opacity=".72" pointer-events="none"/>
   <!-- Cat-Ear Golden Top Cap -->
   <g stroke="#513221" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M52 38 L47 16 Q47 11 54 14 L73 27 Z" fill="url(#gmGold)"/>
    <path d="M54 34 L52 20 L66 28 Z" fill="#f49d8a" stroke="none"/>
    <path d="M128 38 L133 16 Q133 11 126 14 L107 27 Z" fill="url(#gmGold)"/>
    <path d="M126 34 L128 20 L114 28 Z" fill="#f49d8a" stroke="none"/>
    <path d="M54 36 Q90 15 126 36 Q90 43 54 36 Z" fill="url(#gmGold)"/>
    <circle cx="90" cy="19" r="5.5" fill="#ffe694"/>
   </g>
   <!-- Winning Capsule Popping Out of Chute -->
   <g id="gachaDropBall" transform="translate(90 176) scale(0.2)" opacity="0">
    <circle r="13" fill="#fffaf0" stroke="#513221" stroke-width="2"/>
    <path id="gDropTop" d="M-13 0 A13 13 0 0 1 13 0 Z" fill="#ffd447" stroke="#513221" stroke-width="1.8"/>
    <path d="M-13 0 H13" stroke="#513221" stroke-width="1.6"/>
    <circle cx="0" cy="0" r="3" fill="#fffdf6" stroke="#513221" stroke-width="1.3"/>
   </g>
   <!-- Decorative Sparkles -->
   <g id="gachaSparks" fill="#ffe890" stroke="#c98520" stroke-width="1">
    <path d="M30 46 L33 52 L39 55 L33 58 L30 64 L27 58 L21 55 L27 52 Z"/>
    <path d="M152 44 L154 49 L159 51 L154 53 L152 58 L150 53 L145 51 L150 49 Z"/>
    <circle cx="146" cy="96" r="2.6"/>
    <circle cx="34" cy="108" r="2.2"/>
   </g>
  </g>
 </svg>`
}

function stopGachaAnim(){
 gachaSpin=null
 if(gachaRaf){cancelAnimationFrame(gachaRaf);gachaRaf=null}
 if(typeof stopForgeAnim==='function')stopForgeAnim()
}

function stepGachaPhysics(dt,shuffling){
 const cx=90,cy=76,R=48.2
 for(const b of gachaBalls){
  b.vy+=560*dt
  if(shuffling){
   // Upward air-jet blast near lower dome + vortex swirl ("xào xào"!)
   const dx=b.x-cx,dy=b.y-cy
   if(b.y>84){
    b.vy-=1850*dt
    b.vx+=(Math.random()-.5)*900*dt
   }
   b.vx+=(-dy*15.5+(Math.random()-.5)*420)*dt
   b.vy+=(dx*15.5+(Math.random()-.5)*420)*dt
   b.av+=(Math.random()-.5)*1400*dt
   // Cap speed so motion stays lively & readable
   const spd=Math.hypot(b.vx,b.vy)
   if(spd>360){b.vx=b.vx/spd*360;b.vy=b.vy/spd*360}
   b.av=Math.max(-520,Math.min(520,b.av))
  }else{
   b.vx*=Math.pow(.08,dt)
   b.vy*=Math.pow(.35,dt)
   b.av*=Math.pow(.05,dt)
  }
  b.x+=b.vx*dt
  b.y+=b.vy*dt
  b.ang=(b.ang+b.av*dt)%360
 }
 // 2 iterations of pairwise ball-to-ball elastic collision + circular glass boundary
 const bounce=shuffling?.86:.22
 for(let iter=0;iter<2;iter++){
  for(let i=0;i<gachaBalls.length;i++){
   for(let j=i+1;j<gachaBalls.length;j++){
    const a=gachaBalls[i],b=gachaBalls[j]
    let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
    const minD=a.r+b.r
    if(d<minD&&d>.001){
     const nx=dx/d,ny=dy/d,ov=(minD-d)*.5
     a.x-=nx*ov;a.y-=ny*ov;b.x+=nx*ov;b.y+=ny*ov
     const rvx=b.vx-a.vx,rvy=b.vy-a.vy,vn=rvx*nx+rvy*ny
     if(vn<0){
      const imp=-(1+bounce)*vn*.5
      a.vx-=imp*nx;a.vy-=imp*ny;b.vx+=imp*nx;b.vy+=imp*ny
      if(shuffling){a.av+=(Math.random()-.5)*180;b.av+=(Math.random()-.5)*180}
     }
    }
   }
  }
  for(const b of gachaBalls){
   const dx=b.x-cx,dy=b.y-cy,d=Math.hypot(dx,dy),maxD=R-b.r
   if(d>maxD){
    const nx=dx/d,ny=dy/d
    b.x=cx+nx*maxD;b.y=cy+ny*maxD
    const vn=b.vx*nx+b.vy*ny
    if(vn>0){
     b.vx-=(1+bounce)*vn*nx
     b.vy-=(1+bounce)*vn*ny
    }
   }
  }
 }
}

function paintGachaBalls(){
 for(let i=0;i<gachaBalls.length;i++){
  const el=$('gBall'+i),b=gachaBalls[i]
  if(el)el.setAttribute('transform',`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.ang.toFixed(1)})`)
 }
}

function mountGacha(){
 stopGachaAnim()
 if(!$('gachaSvg'))return
 if(!gachaBalls.length)initGachaBalls()
 // Pre-settle a few steps so balls sit snugly inside dome immediately
 for(let k=0;k<18;k++)stepGachaPhysics(.016,false)
 paintGachaBalls()
}

function skipGachaSpin(){
 if(!gachaSpin)return
 const finish=gachaSpin.finish
 gachaSpin=null
 stopGachaAnim()
 finish()
}

function startGachaSpin(bestStars,onDone){
 stopGachaAnim()
 if(!db.settings.motion||!$('gachaSvg')){onDone();return}
 playGachaSfx('crank')
 // Kick initial upward scatter burst!
 for(const b of gachaBalls){
  b.vx=(Math.random()-.5)*280
  b.vy=-180-Math.random()*220
  b.av=(Math.random()-.5)*520
 }
 const dropColor=bestStars>=5?'#ffca3a':bestStars>=4?'#a77df2':'#76c7e8'
 const dropTop=$('gDropTop')
 if(dropTop)dropTop.setAttribute('fill',dropColor)
 const rig=$('gachaRig'),crank=$('gachaCrank'),drop=$('gachaDropBall')
 const catEl=document.querySelector('.gachaCat')
 const hintEl=$('gachaHint')
 if(catEl)catEl.classList.add('cheering')
 if(hintEl){hintEl.textContent=tr('Chạm để bỏ qua','Tap to skip');hintEl.hidden=false}
 let shufflePlayed=false,winPlayed=false
 const finish=()=>{
  if(rig)rig.setAttribute('transform','')
  if(crank)crank.setAttribute('transform','translate(90 144) rotate(0)')
  if(drop)drop.setAttribute('opacity','0')
  catEl?.classList.remove('cheering','delighted')
  if(hintEl)hintEl.hidden=true
  onDone()
 }
 gachaSpin={t:0,finish}
 gachaLastTs=0
 const loop=ts=>{
  if(!gachaSpin||route!=='draw'||!$('gachaSvg')){stopGachaAnim();gachaSpin=null;return}
  if(!gachaLastTs)gachaLastTs=ts
  const dt=Math.min(.04,(ts-gachaLastTs)/1000)
  gachaLastTs=ts
  gachaSpin.t+=dt
  const t=gachaSpin.t
  // Phase 1 (0..0.38s): Rotate golden crank 360 deg
  if(crank){
   const cAng=Math.min(1,t/.38)*360
   crank.setAttribute('transform',`translate(90 144) rotate(${cAng.toFixed(1)})`)
  }
  // Phase 2 (0.18..1.38s): Intense 2D ball shuffling ("xào xào") + machine rattle!
  const shuffling=t>=.18&&t<=1.38
  stepGachaPhysics(dt,shuffling)
  paintGachaBalls()
  if(shuffling){
   if(!shufflePlayed){shufflePlayed=true;playGachaSfx('shuffle')}
   if(rig){
    const sx=Math.sin(t*58)*2.4,sy=Math.cos(t*46)*1.8,rot=Math.sin(t*36)*1.4
    rig.setAttribute('transform',`translate(${sx.toFixed(2)} ${sy.toFixed(2)}) rotate(${rot.toFixed(2)} 90 165)`)
   }
  }else if(rig){
   rig.setAttribute('transform','')
  }
  // Phase 3 (1.38..1.88s): Winning capsule pops out of the dispenser chute!
  if(t>=1.38){
   if(!winPlayed){winPlayed=true;catEl?.classList.add('delighted');playGachaSfx('drop')}
   const u=Math.min(1,(t-1.38)/.46)
   const bounceY=u<.55?(175+u/.55*26):(201-Math.sin((u-.55)/.45*Math.PI)*10)
   const sc=.35+Math.min(1,u*1.7)*.85
   if(drop){
    drop.setAttribute('opacity','1')
    drop.setAttribute('transform',`translate(90 ${bounceY.toFixed(1)}) scale(${sc.toFixed(2)})`)
   }
  }
  if(t>=1.92){
   const fn=gachaSpin.finish
   gachaSpin=null
   stopGachaAnim()
   fn()
   return
  }
  gachaRaf=requestAnimationFrame(loop)
 }
 gachaRaf=requestAnimationFrame(loop)
}

function buyFeatured(k,cost){
 if(gachaSpin)return
 if(db.recipes[k]){toast('Bạn đã sở hữu '+book[k][0]+' rồi!');return}
 if(pay(cost,'spice')){grant(k,false);render(true);toast('🎉 Đã đổi thành công '+book[k][0]+'!')}
}

let drawTab='ing',forgeTarget=null,forgeSlots=[],forgeUseSpice=false,forgeRaf=null,forgeRun=null,forgeLastTs=0
const ING_POOLS=(()=>{
 const p3=[],p4=[],p5=[]
 for(const [slug,it] of Object.entries(items)){
  if(!it.price)continue
  if(it.price>=100)p5.push(slug)
  else if(it.price>=60)p4.push(slug)
  else p3.push(slug)
 }
 return {3:p3.length?p3:['ca_tuoi'],4:p4.length?p4:['ca_tuoi'],5:p5.length?p5:['ca_tuoi']}
})()
function forgeBoxSvg(){
 return `<svg id="forgeSvg" class="forgeSvg" viewBox="0 0 200 190" aria-hidden="true">
  <defs>
   <radialGradient id="fgAura" cx="50%" cy="54%" r="48%">
    <stop id="fgAuraInner" offset="0%" stop-color="#ffe57f" stop-opacity=".95"/>
    <stop id="fgAuraMid" offset="55%" stop-color="#ffaa33" stop-opacity=".45"/>
    <stop offset="100%" stop-color="#ffaa33" stop-opacity="0"/>
   </radialGradient>
   <linearGradient id="fgWood" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="var(--giftLight,#ff8c71)"/><stop offset="100%" stop-color="var(--giftDark,#c6344e)"/>
   </linearGradient>
   <linearGradient id="fgLid" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="var(--lidLight,#ffbd8a)"/><stop offset="100%" stop-color="var(--giftLight,#ff8c71)"/>
   </linearGradient>
   <linearGradient id="fgBrass" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#fff0b0"/><stop offset="55%" stop-color="#e8b243"/><stop offset="100%" stop-color="#b4751c"/>
   </linearGradient>
  </defs>
  <ellipse cx="100" cy="166" rx="64" ry="12" fill="#5a2e0e2b"/>
  <!-- Rarity Energy Aura & Rays (hidden until Crack/Burst) -->
  <g id="forgeRays" opacity="0" transform="translate(100 105)">
   <circle r="84" fill="url(#fgAura)"/>
   <g id="forgeRaySpokes" fill="#fff6c4" opacity=".78">
    <polygon points="0,-10 -12,-86 12,-86"/><polygon points="0,-10 -12,-86 12,-86" transform="rotate(45)"/>
    <polygon points="0,-10 -12,-86 12,-86" transform="rotate(90)"/><polygon points="0,-10 -12,-86 12,-86" transform="rotate(135)"/>
    <polygon points="0,-10 -12,-86 12,-86" transform="rotate(180)"/><polygon points="0,-10 -12,-86 12,-86" transform="rotate(225)"/>
    <polygon points="0,-10 -12,-86 12,-86" transform="rotate(270)"/><polygon points="0,-10 -12,-86 12,-86" transform="rotate(315)"/>
   </g>
  </g>
  <!-- Orbiting Catalyst Orbs (suck into crate during Charge) -->
  <g id="forgeOrbs" opacity="0">
   <circle id="fOrb0" cx="38" cy="52" r="9" fill="#ffcf70" stroke="#513221" stroke-width="2"/>
   <circle id="fOrb1" cx="162" cy="52" r="9" fill="#8fd694" stroke="#513221" stroke-width="2"/>
   <circle id="fOrb2" cx="100" cy="24" r="9" fill="#f79bb4" stroke="#513221" stroke-width="2"/>
  </g>
  <g id="forgeCrateRig" stroke="#582d36" stroke-width="3" stroke-linejoin="round">
   <rect x="36" y="85" width="128" height="79" rx="13" fill="url(#fgWood)"/>
   <path d="M40 95H160V109H40Z" fill="#461b34" opacity=".26" stroke="none"/>
   <path d="M44 111V149Q44 156 53 156H149" fill="none" stroke="#ffefbd" opacity=".6"/>
   <rect x="85" y="95" width="30" height="68" fill="url(#fgBrass)"/>
   <path d="M97 103V159" stroke="#fffbba" stroke-width="5"/>
   <g fill="#fff4b4" stroke="none">
    <path d="M57 112l4 9 8 4-8 4-4 9-4-9-8-4 8-4ZM141 119l4 9 8 4-8 4-4 9-4-9-8-4 8-4Z"/>
    <circle cx="72" cy="142" r="3"/><circle cx="129" cy="114" r="3"/>
   </g>
   <!-- Glowing Seam & Crack Lines -->
   <g id="forgeCracks" opacity="0" stroke="#fff8c8" stroke-width="3.2" stroke-linecap="round" fill="none">
    <path d="M52 94 L148 94"/>
    <path d="M84 96 L74 118 L86 132 L78 154"/>
    <path d="M118 96 L128 115 L114 134 L124 156"/>
    <path d="M100 94 L96 122 L106 144"/>
   </g>
   <!-- Crate Lid (pops open on Win / tilts on Fail) -->
   <g id="forgeLidRig">
    <path d="M36 76L47 52H153L164 76Z" fill="url(#fgLid)"/>
    <rect x="29" y="68" width="142" height="31" rx="9" fill="url(#fgLid)"/>
    <path d="M38 78V76H160" stroke="#fff4cd" fill="none" opacity=".7"/>
    <g fill="url(#fgBrass)">
     <path d="M85 98V68L91 52H109L115 68V98Z"/>
     <path d="M96 54Q67 42 50 74L66 72L68 85L102 60L132 85L134 72L150 74Q137 45 96 54Z"/>
     <path d="M100 52C60-4 33 35 56 60Q71 71 100 58Q132 71 144 60C167 35 140-4 100 52Z"/>
     <path d="M90 55Q57 29 59 51Q62 61 90 55ZM110 55Q143 29 141 51Q138 61 110 55Z" fill="#dc782f" stroke-width="2"/>
     <rect x="88" y="43" width="24" height="22" rx="8"/>
     <circle cx="100" cy="101" r="22"/>
    </g>
    <circle cx="100" cy="101" r="16" fill="#fff4bd" stroke="#ad592d" stroke-width="2"/>
    <g fill="var(--seal,#b03b48)" stroke="none">
     <path d="M90 106Q100 90 110 106Q114 114 100 111Q86 114 90 106"/>
     <ellipse cx="91" cy="98" rx="3" ry="4"/><ellipse cx="100" cy="94" rx="3" ry="4"/><ellipse cx="109" cy="98" rx="3" ry="4"/>
    </g>
   </g>
  </g>
  <!-- Burst Sparks on Success -->
  <g id="forgeBurst" opacity="0" fill="#fff3b0" stroke="#c97d18" stroke-width="1.2">
   <circle cx="52" cy="54" r="5"/><circle cx="148" cy="50" r="6"/><circle cx="32" cy="96" r="4"/>
   <circle cx="168" cy="94" r="4.5"/><circle cx="100" cy="28" r="6.5"/>
   <path d="M72 40 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z"/>
   <path d="M132 38 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z"/>
  </g>
  <!-- Comical Smoke Clouds on Fail -->
  <g id="forgeSmoke" opacity="0" fill="#8b837d" stroke="#5a524c" stroke-width="2">
   <circle cx="82" cy="74" r="16"/><circle cx="102" cy="64" r="20"/><circle cx="122" cy="76" r="15"/>
   <circle cx="94" cy="46" r="13" opacity=".8"/><circle cx="114" cy="48" r="11" opacity=".75"/>
  </g>
 </svg>`
}
function playForgeSfx(kind,stars=3){
 if(!db.settings.sound)return
 if(kind==='charge')AudioEngine?.play('sfx_forge_charge_orb',{volume:0.82})
 else if(kind==='crack')AudioEngine?.play('sfx_forge_crack_tension',{volume:0.86})
 else if(kind==='win')AudioEngine?.play(stars>=4?'sfx_forge_win_highstar':'sfx_forge_win_common',{volume:0.9})
 else if(kind==='fail')AudioEngine?.play('sfx_forge_fail_smoke',{volume:0.84})
}
function stopForgeAnim(){
 forgeRun=null
 if(forgeRaf){cancelAnimationFrame(forgeRaf);forgeRaf=null}
}
function skipForgeAnim(){
 if(!forgeRun)return
 const fn=forgeRun.finish
 forgeRun=null;stopForgeAnim();fn()
}
function startForgeAnim(ok,stars,onDone){
 stopForgeAnim()
 if(!db.settings.motion||!$('forgeSvg')){onDone();return}
 const col=stars>=5?['#fff3a1','#ffca3a']:stars>=4?['#e7d0ff','#a77df2']:['#cceeff','#5ec2eb']
 const auraIn=$('fgAuraInner'),auraMid=$('fgAuraMid'),cracks=$('forgeCracks')
 if(auraIn)auraIn.setAttribute('stop-color',col[0])
 if(auraMid)auraMid.setAttribute('stop-color',col[1])
 if(cracks)cracks.setAttribute('stroke',ok?col[0]:'#ff9b70')
 const crate=$('forgeCrateRig'),lid=$('forgeLidRig'),rays=$('forgeRays'),spokes=$('forgeRaySpokes')
 const orbs=$('forgeOrbs'),burst=$('forgeBurst'),smoke=$('forgeSmoke'),hint=$('forgeHint')
 const catEl=document.querySelector('.forgeStage .gachaCat')
 if(catEl)catEl.classList.add('cheering')
 if(hint){hint.textContent=tr('Chạm để bỏ qua','Tap to skip');hint.hidden=false}
 playForgeSfx('charge')
 let cracked=false,ended=false
 const finish=()=>{
  if(crate)crate.setAttribute('transform','')
  if(lid)lid.setAttribute('transform','')
  if(rays)rays.setAttribute('opacity','0')
  if(cracks)cracks.setAttribute('opacity','0')
  if(orbs)orbs.setAttribute('opacity','0')
  if(burst)burst.setAttribute('opacity','0')
  if(smoke)smoke.setAttribute('opacity','0')
  catEl?.classList.remove('cheering','delighted','oops')
  if(hint)hint.hidden=true
  onDone()
 }
 forgeRun={t:0,finish}
 forgeLastTs=0
 const loop=ts=>{
  if(!forgeRun||route!=='draw'||!$('forgeSvg')){stopForgeAnim();forgeRun=null;return}
  if(!forgeLastTs)forgeLastTs=ts
  const dt=Math.min(.04,(ts-forgeLastTs)/1000)
  forgeLastTs=ts;forgeRun.t+=dt
  const t=forgeRun.t
  // Phase 1 (0..0.60s): Orbs pull into crate + accelerating tremble
  if(t<.60){
   const u=t/.60
   if(orbs)orbs.setAttribute('opacity',String((1-u*.75).toFixed(2)))
   const pull=[[38,52],[162,52],[100,24]]
   pull.forEach(([ox,oy],i)=>{
    const el=$('fOrb'+i)
    if(el){el.setAttribute('cx',(ox+(100-ox)*u).toFixed(1));el.setAttribute('cy',(oy+(98-oy)*u).toFixed(1))}
   })
   const amp=1.5+u*4.5
   if(crate)crate.setAttribute('transform',`translate(${(Math.sin(t*52)*amp).toFixed(1)} ${(Math.cos(t*44)*amp*.6).toFixed(1)})`)
  }
  // Phase 2 (0.60..1.25s): High-tension shake + rarity cracks glowing!
  else if(t<1.25){
   if(!cracked){cracked=true;playForgeSfx('crack')}
   const u=(t-.60)/.65
   if(orbs)orbs.setAttribute('opacity','0')
   if(cracks)cracks.setAttribute('opacity',String(Math.min(1,.35+u*.85).toFixed(2)))
   if(rays)rays.setAttribute('opacity',String((ok?u*.75:u*.35).toFixed(2)))
   if(spokes)spokes.setAttribute('transform',`rotate(${(t*95).toFixed(1)})`)
   const amp=5.5+u*3.5
   if(crate)crate.setAttribute('transform',`translate(${(Math.sin(t*78)*amp).toFixed(1)} ${(Math.cos(t*68)*amp*.5).toFixed(1)}) rotate(${(Math.sin(t*55)*3.2).toFixed(1)} 100 130)`)
   if(lid)lid.setAttribute('transform',`translate(0 ${(-u*7).toFixed(1)})`)
  }
  // Phase 3 (1.25..1.85s): Rarity Burst (Win) or Puffed Smoke (Fail)
  else{
   if(!ended){ended=true;catEl?.classList.add(ok?'delighted':'oops');playForgeSfx(ok?'win':'fail',stars)}
   const u=Math.min(1,(t-1.25)/.60)
   if(crate)crate.setAttribute('transform','')
   if(ok){
    if(lid)lid.setAttribute('transform',`translate(0 ${(-16-u*22).toFixed(1)}) rotate(${(-14-u*12).toFixed(1)} 52 78)`)
    if(rays)rays.setAttribute('opacity','1')
    if(spokes)spokes.setAttribute('transform',`rotate(${(t*135).toFixed(1)}) scale(${(1+u*.22).toFixed(2)})`)
    if(burst){burst.setAttribute('opacity',String(Math.min(1,u*1.8).toFixed(2)));burst.setAttribute('transform',`translate(0 ${(-u*12).toFixed(1)})`)}
   }else{
    if(rays)rays.setAttribute('opacity','0')
    if(cracks)cracks.setAttribute('opacity','0')
    if(lid)lid.setAttribute('transform',`translate(4 -5) rotate(8 100 78)`)
    if(smoke){smoke.setAttribute('opacity',String(Math.min(1,u*1.7).toFixed(2)));smoke.setAttribute('transform',`translate(0 ${(-u*18).toFixed(1)})`)}
   }
  }
  if(t>=1.88){
   const fn=forgeRun.finish
   forgeRun=null;stopForgeAnim();fn();return
  }
  forgeRaf=requestAnimationFrame(loop)
 }
 forgeRaf=requestAnimationFrame(loop)
}
function toggleForgeSlot(id){
 if(forgeRun)return
 forgeTarget=null
 const idx=forgeSlots.indexOf(id)
 if(idx>=0)forgeSlots.splice(idx,1)
 else if(forgeSlots.length<3)forgeSlots.push(id)
 else toast(tr('Tối đa 3 nguyên liệu phôi mỗi lần đập!','Max 3 catalyst ingredients per forge!'))
 render(true)
}
function forgeCandidates(slots){
 if(slots.length<2)return []
 const matched=RecipeInventoryEngine.matchForgeDishes(slots)
 if(matched.length)return matched
 const anyHit=[]
 for(const r of dishCatalog){
  const all=r[17]||r[5].map(x=>x[0])
  const hits=slots.filter(s=>all.includes(s)).length
  if(hits>=1)anyHit.push({key:'d_'+r[0],name:r[1],stars:r[2],hits})
 }
 return anyHit
}
function forgeSuccessRate(slots){
 if(slots.length<2)return 0
 if(db.forgePity>=3)return 100
 const base=slots.length>=3?86:68
 const bonus=(db.forgePity||0)*10+(forgeUseSpice&&db.currencies.spice>=5?15:0)
 return Math.min(100,base+bonus)
}
function doForgeDish(){
 if(gachaSpin||forgeRun)return
 if(forgeSlots.length<2)return toast(tr('Chọn ít nhất 2 nguyên liệu phôi để đập hộp!','Pick at least 2 ingredients to forge!'))
 const cands=forgePool(forgeSlots,forgeTarget)
 if(!cands.length)return toast(tr('Chưa có món ăn nào khớp tổ hợp phôi này, hãy đổi nguyên liệu khác!','No dishes match these ingredients — try another combo!'))
 if(forgeSlots.some(id=>!isIngUnlocked(id)||availableGrams(id)<50))return toast(tr('Cần 50 g còn trống mỗi loại','Need 50 g available per ingredient'))
 const rate=forgeSuccessRate(forgeSlots)
 if(db.forgePity>=3)forgeUseSpice=false
 if(forgeUseSpice&&db.currencies.spice<5)return toast(tr('Chưa đủ 5 gia vị','You need 5 spice'))
 if(!spendCurrency('fish',50,tr('Phí Đập Hộp Món Ăn','Dish Forge Fee')))return
 if(forgeUseSpice){
  if(!spendCurrency('spice',5,tr('Gia vị tăng tỷ lệ Đập Hộp','Forge Rate Boost Spice')))return
 }
 forgeSlots.forEach(sl=>gain(sl,-50))
 const ok=Math.random()*100<rate
 let picked=null,known=false,spiceGain=0
 if(ok){
  picked=pickOne(cands)
  known=!!db.recipes[picked.key]
  if(known){
   const r=db.recipes[picked.key]
   const shards={1:5,2:8,3:10,4:20,5:40}[picked.stars]||10
   if(r.stars<5)r.shards+=shards
   else earnCurrency('spice',shards,tr('Đập trùng món 5★','Duplicate 5★ Dish'))
   spiceGain=3;earnCurrency('spice',3,tr('Đập trùng món ăn','Duplicate Forge Dish'))
  }else grant(picked.key,false)
  forgeTarget=null
  db.forgePity=0
 }else{
  db.forgePity=(db.forgePity||0)+1
  spiceGain=2;earnCurrency('spice',2,tr('An ủi Đập Hộp thất bại','Forge Fail Refund'))
 }
 save()
 $('view').scrollTop=0
 startForgeAnim(ok,picked?picked.stars:3,()=>{
  render(true)
  if(!ok){
   show(tr('💥 Ôi! Đập Hộp thất bại!','💥 Oops! Forge Failed!'),
    `<div class="forgeFailBox"><p>${tr('Lửa hơi quá tay nên món ăn chưa thành hình!','The heat was a bit too high — the dish fizzled!')}</p>
     <small>${tr(`Hoàn lại <b>+2 Gia vị Vạn Năng</b> · Tỷ lệ lượt sau <b>${forgeSuccessRate(forgeSlots)}%</b>`,`Refunded <b>+2 Magic Spice</b> · Next chance <b>${forgeSuccessRate(forgeSlots)}%</b>`)}</small></div>`+
    btn(tr('Thử đập lại','Try Again'),'closeSheet()','cta'))
   return
  }
  show(tr(`🎉 Đập Thành Công Món ${'★'.repeat(picked.stars)}!`,`🎉 Forged ${'★'.repeat(picked.stars)} Dish!`),
   `<section class="card ${rarityClass(picked.stars)} pullItem" onclick="inspectDish('${picked.key}')">
    ${dishImg(picked.key,64)}
    <div><b>${picked.name}</b><small>${'★'.repeat(picked.stars)} · ${known?tr(`Đã có trong Sách (+Mảnh & +${spiceGain} Gia vị)`,`Already owned (+Shards & +${spiceGain} Spice)`):tr('✨ Đã lưu vào Sách Công Thức!','✨ Saved to your Recipe Book!')}</small></div>
   </section>
   <div class="forgeResBtns">${btn(tr('📖 Xem Các Bước Nấu','📖 View Cooking Steps'),`closeSheet();inspectDish('${picked.key}')`,'cta')}${btn(tr('Đóng','Close'),'closeSheet()','line')}</div>`)
 })
}
function drawScenery(){
 return uiSvg('draw_market','drawBackdrop')+uiSvg('draw_stand','catStand')+
  `<div class="drawSparkles" aria-hidden="true">${[[12,56],[43,34],[50,57],[85,22],[94,68],[33,19]].map(([x,y],i)=>`<i style="left:${x}%;top:${y}%;animation-delay:-${i*.41}s"></i>`).join('')}</div>`
}
function switchDrawTab(tab){
 if(gachaSpin||forgeRun||tab===drawTab)return
 drawTab=tab
 render()
}
function renderForgeBox(){
 if(db.currencies.spice<5||db.forgePity>=3)forgeUseSpice=false
 const unlocked=ensureUnlockedIngredients().filter(k=>items[k]?.price>0)
 const cands=forgePool(forgeSlots,forgeTarget),rate=forgeSuccessRate(forgeSlots)
 const rCounts=[1,2,3,4,5].map(st=>cands.filter(c=>c.stars===st).length)
 return `<section class="gachaStage forgeStage charge${forgeSlots.length}" onclick="skipForgeAnim()">
   ${drawScenery()}
   <div class="forgeCrateWrap">${forgeBoxSvg()}</div>
   <div class="gachaCat">${mascot('chef',106,{noShadow:true,expr:forgeSlots.length>=2?'joy':'happy'})}</div>
   <div id="forgeHint" class="gachaHint" hidden></div>
  </section>
  <section class="card forgeBoxCard">
   <div class="briefCollection">${collectionHint()}
    ${collectionLevel()?btn(tr('Chọn món muốn ghép','Choose a target'),'targetedRecipes()','line'):btn(tr('Tìm nguyên liệu còn thiếu','Find missing ingredients'),'missingIdeas()','line')}</div>
   ${forgeTarget?`<b>🎯 ${esc(getDish(forgeTarget).name)}</b><small>${tr('Thành công sẽ nhận đúng món này. Đổi nguyên liệu để quay lại ghép ngẫu nhiên.','Success awards this dish. Change ingredients for a random result.')}</small>`:
    `<div class="row"><b>${tr('Nguyên liệu','Ingredients')}</b><small>${tr('Chọn 2–3 loại','Pick 2–3 items')}</small></div>`}
   <div class="forgeSlotRow">${(forgeSlots.length===4?[0,1,2,3]:[0,1,2]).map(i=>{
    const sl=forgeSlots[i]
    return sl?`<button class="forgeSlot filled" onclick="toggleForgeSlot('${sl}')">${ingSvg(sl,38)}<small>${items[sl].name}</small><i>×</i></button>`
             :`<button class="forgeSlot empty" onclick="document.querySelector('.forgeIngGrid').scrollIntoView({block:'start'})"><span>＋</span><small>${i===2?tr('Tùy chọn','Optional'):tr('Chọn','Pick')}</small></button>`
   }).join('')}</div>
   <div class="forgeStats">
    <div class="row"><span>${tr('Món phù hợp:','Matching dishes:')} <b>${cands.length} ${tr('món','dishes')}</b></span><span>${tr('Thành công:','Success rate:')} <b class="${rate>=80?'okRate':''}">${rate}%</b></span></div>
    ${cands.length?`<div class="rateLine">${rCounts.map((n,idx)=>n?`<span class="rBadge r${Math.max(3,idx+1)}">${idx+1}★: ${n}</span>`:'').join('')}</div>`:`<small>${tr('Chạm dấu + để chọn nguyên liệu bên dưới.','Pick at least 2 ingredients to preview dish rarity.')}</small>`}
    ${forgePreview(cands)}
    <small>${tr('Mỗi lượt dùng 50 g mỗi loại. Trượt 3 lần, lượt sau chắc chắn thành công.','Uses 50 g each. Guaranteed after 3 misses.')} (${db.forgePity||0}/3)</small>
    <label class="forgeBuffChk"><input type="checkbox" ${forgeUseSpice?'checked':''} ${db.currencies.spice<5||db.forgePity>=3?'disabled':''} onchange="if(!forgeRun){forgeUseSpice=this.checked;render(true)}"> ${tr(`Dùng <b>5 ✨ Gia vị</b> (+15% thành công · đang có ${db.currencies.spice})`,`Use <b>5 ✨ Spice</b> (+15% success · own ${db.currencies.spice})`)}</label>
   </div>
   ${forgeSlots.filter(id=>availableGrams(id)<50).map(id=>btn(tr('Mua thêm ','Restock ')+items[id].name,`lot('${id}')`,'chip')).join('')}
   ${forgeSlots.length<2?btn(tr('Chọn nguyên liệu','Choose ingredients'),"document.querySelector('.forgeSlot.empty').click()",'cta'):btn(`${tr('Đập hộp','Forge dish')} · 50 🐟`,'doForgeDish()','cta')}
  </section>
  <div class="gachaDivider"><span>${tr(`Nguyên liệu đã mở (${unlocked.length})`,`Pick Catalysts from Unlocked Ingredients (${unlocked.length})`)}</span></div>
  <div class="forgeIngGrid">${unlocked.map(k=>{
   const on=forgeSlots.includes(k)
   return `<button class="forgeIngBtn ${on?'on':''}" onclick="toggleForgeSlot('${k}')">${ingSvg(k,34)}<span>${items[k].name}</span><small>${availableGrams(k)} g${weatherTag(weatherPct(k))}</small></button>`
  }).join('')}</div>`
}
function draw(){
 const pity=db.draws%30
 const pct=Math.min(100,Math.round(pity/30*100))
 const tabs=`<div class="tabs drawTabs">${btn(tr('Quay nguyên liệu','Spin ingredients'),"switchDrawTab('ing')",drawTab==='ing'?'on':'')}${btn(tr('Đập hộp món ăn','Dish Forge'),"switchDrawTab('forge')",drawTab==='forge'?'on':'')}</div>`
 return `<section class="drawPage ${drawTab==='forge'?'forgePage':''}">
  <header class="drawHead">
   ${link('‹',history.state?.from==='orders'?'orders':'home','round pawBack')}
   <div class="ribbonTitle"><span>${tr('Quầy bí kíp','Recipe Arcade')}</span></div>
   ${btn('☰','menu()','round')}
  </header>
  <div class="gachaWallet">
   <span>${ico('fish',15)} <b>${db.currencies.fish}</b></span>
   <span>${ico('bell',15)} <b>${db.currencies.bell}</b></span>
   <span>${ico('ticket',15)} <b>${db.currencies.ticket}</b></span>
   <span>${ico('magic_spice',15)} <b>${db.currencies.spice}</b> ${tr('gia vị','spice')}</span>
  </div>
  ${tabs}
  ${!db.starterSpun?btn(tr('🎁 Quay 4 nguyên liệu và 7 món','🎁 Spin 4 ingredients and 7 dishes'),'openStarterBox()','cta starterCtaBanner'):''}
  ${drawTab==='forge'?renderForgeBox():`
  <section class="gachaStage" onclick="skipGachaSpin()">
   ${drawScenery()}
   <div class="gachaMachineWrap">${gachaMachineSvg()}</div>
   <div class="gachaCat">${mascot('taster',122,{noShadow:true,expr:'happy'})}</div>
   <div id="gachaHint" class="gachaHint" hidden></div>
  </section>
  <section class="gachaScroll">
   <div class="scrollRoll top"></div>
   <div class="scrollBody">
    <div class="rateLine">
     <span class="rBadge r3">${tr('★3 · 75%','★3 Common: 75%')}</span>
     <span class="rBadge r4">${tr('★4 · 20%','★4 Rare: 20%')}</span>
     <span class="rBadge r5">${tr('★5 · 5%','★5 Royal: 5%')}</span>
    </div>
    <p class="pityNote">${tr('Lượt 10 nhận ít nhất 4★ · Lượt 30 chắc chắn 5★','Spin for new Ingredients into your Collection & Fridge (10th: ★4+ · 30th: ★5)')}</p>
    <div class="pityRow">
     <div class="pityTrack">
      <div class="pityFill" style="width:${pct}%"></div>
      <span class="pityPaw" style="left:${Math.max(4,pct)}%">${ico('nav_customers',24)}</span>
     </div>
     ${uiSvg('draw_gift','pityGift')}
    </div>
    <small class="pityCount">${tr('Đã quay:','Spins:')} <b>${pity} / 30</b>${db.draws>=30?` (${tr('Tổng','Total')} ${db.draws})`:''}</small>
   </div>
   <div class="scrollRoll bot"></div>
  </section>
  <div class="gachaDivider"><span>${tr('QUAY 1 LẦN','SPIN ×1')}</span></div>
  ${(()=>{const gv=bestVoucher('draw');const p1=gv?Math.round(BALANCE.draw*(1-gv.pct)):BALANCE.draw,p10=gv?Math.round(BALANCE.draw10*(1-gv.pct)):BALANCE.draw10;return (gv?`<div class="vNotice">🎟 ${tr(`Đang áp ${esc(gv.label)} (-${Math.round(gv.pct*100)}%) cho lượt quay bằng Cá!`,`Applying ${esc(gv.label)} (-${Math.round(gv.pct*100)}%) on Fish spins!`)}</div>`:'')+`
  <div class="rollRow1">
   ${btn(`${ico('fish',16)} ${p1} ${tr('Cá','Fish')}${gv?' 🎟':''}`,"roll('fish',BALANCE.draw,1)",'gBtn gold')}
   ${btn(`${ico('ticket',16)} 1 ${tr('Vé','Ticket')}`,"roll('ticket',1,1)",'gBtn mint')}
   ${btn(`${ico('bell',16)} ${BALANCE.drawBell||2} ${tr('Chuông','Bells')}`,"roll('bell',BALANCE.drawBell||2,1)",'gBtn coral')}
  </div>
  <div class="gachaDivider"><span>${tr('QUAY 10 LẦN','SPIN ×10')}</span></div>
  <div class="rollRow10">
   ${btn(`<em class="tagSave">${gv?'-'+Math.round(gv.pct*100)+'%':'-10%'}</em><span class="gBtnMain">${ico('fish',18)} ${p10} ${tr('Cá','Fish')}</span>`,"roll('fish',BALANCE.draw10,10)",'gBtn gold big')}
   ${btn(`<em class="tagSave">-10%</em><span class="gBtnMain">${ico('bell',18)} ${BALANCE.drawBell10||18} ${tr('Chuông','Bells')}</span>`,"roll('bell',BALANCE.drawBell10||18,10)",'gBtn red big')}
  </div>`})()}`}
  ${ftueBanner('draw')}
  ${btn(tr('📖 Xem Sách Công Thức & Nguyên Liệu','📖 Open Recipe & Ingredient Books'),"go('recipes')",'cta')}
 </section>`
}

function pickGachaIng(tier){
 const pool=ING_POOLS[tier]||ING_POOLS[3]
 const owned=new Set(ensureUnlockedIngredients())
 const fresh=pool.filter(k=>!owned.has(k))
 return pickOne(fresh.length&&Math.random()<.78?fresh:pool)
}
function roll(c,n,t){
 if(c==='fish'&&!canUpgrade())return
 if(c==='fish')n=t===10?BALANCE.draw10:BALANCE.draw
 if(c==='bell')n=t===10?(BALANCE.drawBell10||18):(BALANCE.drawBell||2)
 if(gachaSpin||forgeRun)return
 const gv=c==='fish'?bestVoucher('draw'):null
 const finalCost=gv?Math.max(1,Math.round(n*(1-gv.pct))):n
 if(!spendCurrency(c,finalCost,tr('Quay Nguyên Liệu x','Ingredient Gacha x')+t))return
 if(gv){consumeVoucher(gv.id);toast(`🎟 ${tr(`Đã áp mã giảm ${Math.round(gv.pct*100)}% (còn ${finalCost} Cá)!`,`Applied -${Math.round(gv.pct*100)}% (${finalCost} Fish)!`)}`)}
 const pulls=[]
 let bestStars=3
 while(t--){
  const r=Math.random(),j=++db.draws
  const tier=j===1?(r<.05?5:4):(j%30===0||r<.05?5:j%10===0||r<.25?4:3)
  const sl=pickGachaIng(tier)
  const it=items[sl]
  if(tier>bestStars)bestStars=tier
  const known=isIngUnlocked(sl)
  let spiceGain=0
  if(known){
   gain(sl,200)
   spiceGain=2+Math.floor(Math.random()*4)
   earnCurrency('spice',spiceGain,tr('Quay trùng nguyên liệu ','Duplicate Ingredient ')+it.name)
  }else{
   ensureUnlockedIngredients().push(sl)
   db.lastDiscovery=sl
   gain(sl,300)
  }
  pulls.push({id:sl,name:it.name,stars:tier,known,spiceGain})
 }
 save()
 const reveal=()=>{
  playGachaSfx('reveal',bestStars)
  render(true)
  const fresh=pulls.find(p=>!p.known)
  const html=(fresh?btn(tr('🍽 Cách dùng ','🍽 Use ')+esc(fresh.name),`ingredientInfo('${fresh.id}')`,'line'):'')+`<div class="pullGrid">${pulls.map(p=>`<section onclick="ingredientInfo('${p.id}')" class="card ${rarityClass(p.stars)} pullItem">
   ${ingSvg(p.id,46)}
   <div><b>${p.name}</b><small>${ingredientGain(p.id,new Set(ensureUnlockedIngredients()))}</small><small>${'★'.repeat(p.stars)} · ${p.known?tr(`+200g & +${p.spiceGain} gia vị`,`+200g & +${p.spiceGain} spice`):tr('✨ Mở khóa & +300g vào Tủ!','✨ Unlocked & +300g to Fridge!')}</small></div>
  </section>`).join('')}</div>${btn(tr('🔨 Đem đi Đập Hộp Món Ăn →','🔨 Fuse in Dish Forge Box →'),"closeSheet();drawTab='forge';go('draw')",'cta')}${btn(tr('Đóng','Close'),'closeSheet()','line')}`
  show(pulls.length>1?tr(`🎉 Kết quả quay ${pulls.length} Nguyên liệu`,`🎉 ${pulls.length} Ingredients Pulled`):tr('🎉 Nguyên liệu nhận được','🎉 Ingredient Pulled'),html)
 }
 startGachaSpin(bestStars,reveal)
}

const dayNo=()=>Math.floor((Date.now()+7*3600000)/86400000)
function daily(){
 const d=db.dailyStreak,feed=typeof liveDailyFeed!=='undefined'?liveDailyFeed:null
 const headline=feed?`${esc(feed.title)} — ${esc(feed.summary)}`:tr('Hôm nay bếp có cá tươi! Đọc tin để được tăng 30% tiền tip món cá trong 24 giờ.','Fresh fish today! Read the news for +30% Fish dish tips for 24h.')
 const quizCard=()=>{
  if(feed?.quiz?.options?.length){
   const q=feed.quiz
   return panel(`<b>${esc(q.question)}</b>`+q.options.map((opt,idx)=>btn(esc(opt),idx===q.correctIndex?'dailyWin()':"toast('Thử lại nhé')",idx===q.correctIndex?'cta':'line')).join(''))
  }
  return panel('Món nào dùng cá tươi?'+btn('Cá hấp gừng','dailyWin()','cta')+btn('Thịt kho',"toast('Thử lại nhé')",'line'))
 }
 return head(tr('Bản tin quán','Daily News'))+
 jitTip('daily','Mẹo Bản Tin Ngày','Điểm danh + trả lời Mini-Quiz mỗi ngày để nhận +40 Cá, +1 Vé Bí Kíp và săn Voucher Khung Giờ Vàng!','Daily News Tip','Check in + answer the daily quiz for +40 Fish, +1 Ticket, and claim Golden Hour Vouchers!')+
 note(headline,'market')+
 (feed?.article_url?`<div class="row"><small>📰 ${esc(feed.date||'Hôm nay')}</small><a class="chip" href="${esc(feed.article_url)}" target="_blank" rel="noopener">${tr('Đọc bài chi tiết ↗','Read Article ↗')}</a></div>`:'')+
 panel('<b>Chuỗi điểm danh · '+d.count+' ngày</b>'+streakStrip()+'<small>Ngày thứ 7 nhận 5 Chuông và 1 Vé Bí Kíp.</small>')+goldenHourCard()+voucherWalletPanel()+
 (d.date!==dayNo()?btn('Điểm danh & đọc · +20 Cá','checkin()','cta'):d.quiz?panel('Đã nhận thưởng đố vui hôm nay'):quizCard())+next('Đến quầy','orders')
}
function checkin(){
 const d=db.dailyStreak
 if(d.date===dayNo())return
 d.count=d.date===dayNo()-1?d.count+1:1;d.date=dayNo();d.quiz=false;d.buff=Date.now()+86400000
 earnCurrency('fish',20,'Điểm danh Bản tin ngày')
 if(d.count%7===0){earnCurrency('bell',5,'Chuỗi 7 ngày');earnCurrency('ticket',1,'Chuỗi 7 ngày')}
 render()
}
function dailyWin(){
 const d=db.dailyStreak
 if(d.quiz||d.date!==dayNo())return
 d.quiz=true;earnCurrency('fish',20,'Mini-Quiz Bản tin');earnCurrency('ticket',1,'Mini-Quiz Bản tin');render();toast('+20 Cá · +1 Vé')
}
