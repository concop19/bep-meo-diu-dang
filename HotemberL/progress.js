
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
  if(recipeFilter==='s5'&&r[2]<5)return false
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
 grant(d.key);save();closeSheet();render(true)
 toast('🎉 Đã mở khóa '+d.name+' vào thực đơn quán!')
}
function cookCatalogDish(key){
 const d=getDish(key)
 if(!d||!db.recipes[d.key])return
 const slot=queue()[0]?0:queue().findIndex(Boolean)
 if(slot>=0){queue()[slot].recipe=d.key;delete queue()[slot].prep;seatIndex=slot}
 else{queue()[0]={guest:guests[0].id,recipe:d.key,strikes:0};seatIndex=0}
 save();closeSheet();go('orders')
 toast('🍽 Đã đưa '+d.name+' lên quầy phục vụ!')
}
function inspectDish(key){
 const d=getDish(key)
 if(!d)return
 const owned=!!db.recipes[d.key]
 const reqHtml=Object.entries(d.req).map(([sl,g])=>{
  const it=items[sl]
  return row(`<b>${it?it.name:sl} · ${g} g</b>`,btn((grams(sl)<g?'Thiếu · ':'Có · ')+grams(sl)+' g ＋',`lot('${sl}')`,'chip'))
 }).join('')
 show(d.name,`<div class="inspectHero">${dishImg(d.key,128,'inspectImg')}
  <div class="inspectMeta">
   <span class="insStars">${'★'.repeat(owned?db.recipes[d.key].stars:d.stars)}</span>
   <small>${REGION_LABELS[d.region]||'Toàn quốc'} · ${d.cookMin} phút · ${d.kcal||'—'} kcal</small>
   <small>Giá phục vụ gốc: <b>${d.base} Cá</b></small>
   <div class="hTagRow">${dishHealthTags(d)}</div>
  </div></div>`+
  panel('<b>Nguyên liệu chính cần sơ chế</b>'+reqHtml)+
  (owned
   ? btn('🍽 Đưa lên quầy nấu ngay →',`cookCatalogDish('${d.key}')`,'cta')
   : d.price?btn(`Mở khóa công thức · ${d.price} Cá`,`unlockCatalogDish('${d.key}')`,'cta'):link('Quay tại Máy bí kíp →','draw','cta'))+
  btn('Đóng','closeSheet()','line'))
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
    <small>${'★'.repeat(r[2])} · ${REGION_LABELS[r[11]]||'Việt Nam'} · ${r[3]} Cá</small>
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

function recipes(){
 const ownedKeys=Object.keys(db.recipes).filter(k=>getDish(k))
 const lockedCore=Object.keys(book).filter(k=>!db.recipes[k])
 const tabs=`<div class="tabs recipeTabs">
  ${btn(`Thực đơn quán (${ownedKeys.length})`,"recipeTab='owned';render(true)",recipeTab==='owned'?'on':'')}
  ${btn(`Kho ${dishCatalog.length.toLocaleString('vi-VN')} món`,"recipeTab='catalog';render(true)",recipeTab==='catalog'?'on':'')}
 </div>`
 if(recipeTab==='catalog'){
  const filters=[
   ['all','Tất cả'],['gi','🟢 GI Thấp'],['lowna','💙 Ít muối'],['cool','🍃 Thanh mát'],
   ['s5','⭐ 5★ Đặc sản'],['B','Miền Bắc'],['T','Miền Trung'],['N','Miền Nam']
  ]
  return head('Sổ công thức')+row(wallet(),link('Máy quay','draw','chip'))+tabs+
  `<div class="catSearch"><input type="search" id="recipeSearchInput" placeholder="Tìm trong ${dishCatalog.length.toLocaleString('vi-VN')} món Việt (phở, cá kho, canh chua…)" value="${esc(recipeQuery)}" oninput="recipeQuery=this.value;recipePage=0;$('catResults').innerHTML=renderCatalogList()"></div>`+
  `<div class="filterChips">${filters.map(([id,lbl])=>btn(lbl,`setRecipeFilter('${id}')`,'chip'+(recipeFilter===id?' on':''))).join('')}</div>`+
  `<div id="catResults">${renderCatalogList()}</div>`
 }
 const cardFor=k=>{
  const d=getDish(k),r=db.recipes[k],st=r?.stars||d.stars
  return `<section class="card ${rarityClass(st)}">
   <div class="recRow" onclick="inspectDish('${k}')">${dishImg(k,60)}<div class="recMeta"><b>${d.name}</b><small>${d.base} Cá · ${'★'.repeat(st)}${d.kcal?' · '+d.kcal+' kcal':''}</small><div class="hTagRow">${dishHealthTags(d)}</div></div></div>
   <div class="recActs">${r?(r.stars<5?btn('Nâng sao · '+r.shards+'/'+costs[r.stars-1]+' mảnh',`upgrade('${k}')`,'line'):'<span class="maxBadge">★ Đã tối đa</span>')+btn('Nấu ngay',`cookCatalogDish('${k}')`,'chip')
   :d.price?btn('Mua · '+d.price+' Cá',`unlockCatalogDish('${k}')`,'chip'):academyMeals.has(k)?link('Thi chứng chỉ','doctor','chip'):link('Quay bí kíp','draw','chip')}</div>
  </section>`
 }
 return head('Sổ công thức')+row(wallet(),link('Máy quay','draw','chip'))+tabs+
 ownedKeys.map(cardFor).join('')+
 (lockedCore.length?'<div class="gachaDivider"><span>Món cốt lõi chưa mở</span></div>'+lockedCore.map(cardFor).join(''):'')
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

function playGachaSfx(kind){
 if(!db.settings.sound||!window.AudioContext)return
 try{
  const ctx=new AudioContext(),now=ctx.currentTime
  if(kind==='crank'){
   [240,340,460].forEach((f,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain()
    o.type='triangle';o.frequency.setValueAtTime(f,now+i*.07)
    g.gain.setValueAtTime(.07,now+i*.07);g.gain.exponentialRampToValueAtTime(.001,now+i*.07+.08)
    o.connect(g).connect(ctx.destination);o.start(now+i*.07);o.stop(now+i*.07+.09)
    if(i===2)o.onended=()=>ctx.close()
   })
  }else if(kind==='pop'){
   const o=ctx.createOscillator(),g=ctx.createGain()
   o.type='sine';o.frequency.setValueAtTime(320+Math.random()*360,now)
   g.gain.setValueAtTime(.035,now);g.gain.exponentialRampToValueAtTime(.001,now+.055)
   o.connect(g).connect(ctx.destination);o.start(now);o.stop(now+.06)
   o.onended=()=>ctx.close()
  }else if(kind==='win'){
   [523,659,784,1046].forEach((f,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain()
    o.type='triangle';o.frequency.setValueAtTime(f,now+i*.075)
    g.gain.setValueAtTime(.08,now+i*.075);g.gain.exponentialRampToValueAtTime(.001,now+i*.075+.28)
    o.connect(g).connect(ctx.destination);o.start(now+i*.075);o.stop(now+i*.075+.3)
    if(i===3)o.onended=()=>ctx.close()
   })
  }
 }catch{}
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
 if(gachaRaf){cancelAnimationFrame(gachaRaf);gachaRaf=null}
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
 if(hintEl){hintEl.textContent='✨ Đang xào quả cầu bí kíp... (chạm để bỏ qua)';hintEl.hidden=false}
 let popAcc=0,winPlayed=false
 const finish=()=>{
  if(rig)rig.setAttribute('transform','')
  if(crank)crank.setAttribute('transform','translate(90 144) rotate(0)')
  if(drop)drop.setAttribute('opacity','0')
  if(catEl)catEl.classList.remove('cheering')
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
   popAcc+=dt
   if(popAcc>.13){popAcc=0;playGachaSfx('pop')}
   if(rig){
    const sx=Math.sin(t*58)*2.4,sy=Math.cos(t*46)*1.8,rot=Math.sin(t*36)*1.4
    rig.setAttribute('transform',`translate(${sx.toFixed(2)} ${sy.toFixed(2)}) rotate(${rot.toFixed(2)} 90 165)`)
   }
  }else if(rig){
   rig.setAttribute('transform','')
  }
  // Phase 3 (1.38..1.88s): Winning capsule pops out of the dispenser chute!
  if(t>=1.38){
   if(!winPlayed){winPlayed=true;playGachaSfx('win')}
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
 if(pay(cost,'spice')){grant(k);render(true);toast('🎉 Đã đổi thành công '+book[k][0]+'!')}
}

function draw(){
 const pity=db.draws%30
 const pct=Math.min(100,Math.round(pity/30*100))
 const featured=[['squid',30],['crab',60]]
 return `<section class="drawPage">
  <header class="drawHead">
   ${link('‹','home','round pawBack')}
   <div class="ribbonTitle"><span>Máy quay bí kíp</span></div>
   ${btn('☰','menu()','round')}
  </header>
  <div class="gachaWallet">
   <span>${ico('fish',15)} <b>${db.currencies.fish}</b></span>
   <span>${ico('bell',15)} <b>${db.currencies.bell}</b></span>
   <span>${ico('ticket',15)} <b>${db.currencies.ticket}</b></span>
   <span>${ico('magic_spice',15)} <b>${db.currencies.spice}</b> gia vị</span>
  </div>
  <section class="gachaStage" onclick="skipGachaSpin()">
   <div class="gachaMachineWrap">${gachaMachineSvg()}</div>
   <div class="gachaCat">${mascot('taster',122,{noShadow:true})}</div>
   <div id="gachaHint" class="gachaHint" hidden></div>
  </section>
  <section class="gachaScroll">
   <div class="scrollRoll top"></div>
   <div class="scrollBody">
    <div class="rateLine">
     <span class="rBadge r3">★3: 75%</span>
     <span class="rBadge r4">★4: 20%</span>
     <span class="rBadge r5">★5: 5%</span>
    </div>
    <p class="pityNote">Lượt thứ 10 đảm bảo ★4 trở lên · Lượt 30 đảm bảo ★5</p>
    <div class="pityRow">
     <div class="pityTrack">
      <div class="pityFill" style="width:${pct}%"></div>
      <span class="pityPaw" style="left:${Math.max(4,pct)}%">${ico('nav_customers',24)}</span>
     </div>
     <span class="pityGift" aria-hidden="true">🎁</span>
    </div>
    <small class="pityCount">Đã quay: <b>${pity} / 30 lượt</b>${db.draws>=30?' (Tổng '+db.draws+' lượt)':''}</small>
   </div>
   <div class="scrollRoll bot"></div>
  </section>
  <div class="gachaDivider"><span>Bí kíp nổi bật</span></div>
  <div class="featuredGrid">
   ${featured.map(([k,sp])=>{
    const owned=!!db.recipes[k],d=getDish(k)
    return `<button class="featCard ${owned?'owned':''}" onclick="buyFeatured('${k}',${sp})">
     <div class="featPic">${dishImg(k,44)}</div>
     <div class="featTxt"><b>${d.name}</b><small>${owned?'✓ Đã sở hữu':sp+' gia vị'}</small></div>
    </button>`
   }).join('')}
  </div>
  <div class="gachaDivider"><span>QUAY 1 LẦN</span></div>
  ${(()=>{const gv=bestVoucher('draw');const p1=gv?Math.round(150*(1-gv.pct)):150,p10=gv?Math.round(1350*(1-gv.pct)):1350;return (gv?`<div class="vNotice">🎟 Đang áp ${esc(gv.label)} (-${Math.round(gv.pct*100)}%) cho lượt quay bằng Cá!</div>`:'')+`
  <div class="rollRow1">
   ${btn(`${ico('fish',16)} ${p1} Cá${gv?' 🎟':''}`,"roll('fish',150,1)",'gBtn gold')}
   ${btn(`${ico('ticket',16)} 1 Vé`,"roll('ticket',1,1)",'gBtn mint')}
   ${btn(`${ico('bell',16)} 5 Chuông`,"roll('bell',5,1)",'gBtn coral')}
  </div>
  <div class="gachaDivider"><span>QUAY 10 LẦN</span></div>
  <div class="rollRow10">
   ${btn(`<em class="tagSave">${gv?'-'+Math.round(gv.pct*100)+'%':'Tiết kiệm'}</em><span class="gBtnMain">${ico('fish',18)} ${p10} Cá</span><em class="tagSale">Giảm giá</em>`,"roll('fish',1350,10)",'gBtn gold big')}
   ${btn(`<em class="tagSave">Tiết kiệm</em><span class="gBtnMain">${ico('bell',18)} 45 Chuông</span>`, "roll('bell',45,10)",'gBtn red big')}
  </div>`})()}
  ${ftueBanner('draw')}
  ${next('Xem Sổ công thức','recipes')}
 </section>`
}

function pickGachaDish(tier){
 const pool=GACHA_POOLS[tier]||GACHA_POOLS[3]
 const fresh=pool.filter(k=>!db.recipes[k])
 return pickOne(fresh.length&&Math.random()<.78?fresh:pool)
}
function roll(c,n,t){
 if(gachaSpin)return
 const gv=c==='fish'?bestVoucher('draw'):null
 const finalCost=gv?Math.max(1,Math.round(n*(1-gv.pct))):n
 if(!pay(finalCost,c))return
 if(gv){consumeVoucher(gv.id);toast(`🎟 Đã áp mã giảm ${Math.round(gv.pct*100)}% (còn ${finalCost} Cá)!`)}
 const pulls=[]
 let bestStars=3
 while(t--){
  const r=Math.random(),j=++db.draws
  // Guaranteed 4★+ on the player's very first Gacha pull (FTUE T1.6)
  const tier=j===1?(r<.05?5:4):(j%30===0||r<.05?5:j%10===0||r<.25?4:3)
  const id=pickGachaDish(tier)
  const d=getDish(id)
  const stars=d.stars
  if(stars>bestStars)bestStars=stars
  const known=db.recipes[d.key]
  let spiceGain=0
  if(known){
   const shards={1:5,2:8,3:10,4:20,5:40}[stars]||10
   if(known.stars===5)db.currencies.spice+=shards
   else known.shards+=shards
   spiceGain=2+Math.floor(Math.random()*4)
   db.currencies.spice+=spiceGain
  }else grant(d.key)
  pulls.push({id:d.key,name:d.name,stars,known:!!known,spiceGain})
 }
 save()
 const reveal=()=>{
  render(true)
  const html=`<div class="pullGrid">${pulls.map(p=>`<section class="card ${rarityClass(p.stars)} pullItem" onclick="inspectDish('${p.id}')">
   ${dishImg(p.id,48)}
   <div><b>${p.name}</b><small>${'★'.repeat(p.stars)} · ${p.known?`Trùng (+${p.spiceGain} gia vị)`:'✨ Bí kíp mới!'}</small></div>
  </section>`).join('')}</div>${btn('Tuyệt vời!','closeSheet()','cta')}`
  show(pulls.length>1?`🎉 Kết quả quay ${pulls.length} lần`:'🎉 Bí kíp nhận được',html)
 }
 startGachaSpin(bestStars,reveal)
}

const dayNo=()=>Math.floor((Date.now()+7*3600000)/86400000)
function daily(){
 const d=db.dailyStreak
 return head(tr('Bản tin quán','Daily News'))+
 jitTip('daily','Mẹo Bản Tin Ngày','Điểm danh + trả lời Mini-Quiz mỗi ngày để nhận +40 Cá, +1 Vé Bí Kíp và săn Voucher Khung Giờ Vàng!','Daily News Tip','Check in + answer the daily quiz for +40 Fish, +1 Ticket, and claim Golden Hour Vouchers!')+
 note('Hôm nay bếp có cá tươi! Đọc tin để được tăng 30% tiền tip món cá trong 24 giờ.','market')+
 panel('<b>Chuỗi điểm danh · '+d.count+' ngày</b>'+streakStrip()+'<small>Ngày thứ 7 nhận 5 Chuông và 1 Vé Bí Kíp.</small>')+goldenHourCard()+voucherWalletPanel()+
 (d.date!==dayNo()?btn('Điểm danh & đọc · +20 Cá','checkin()','cta'):d.quiz?panel('Đã nhận thưởng đố vui hôm nay'):panel('Món nào dùng cá tươi?'+btn('Cá hấp gừng','dailyWin()','cta')+btn('Thịt kho',"toast('Thử lại nhé')",'line')))+next('Đến quầy','orders')
}
function checkin(){
 const d=db.dailyStreak
 if(d.date===dayNo())return
 d.count=d.date===dayNo()-1?d.count+1:1;d.date=dayNo();d.quiz=false;d.buff=Date.now()+86400000
 db.currencies.fish+=20
 if(d.count%7===0){db.currencies.bell+=5;db.currencies.ticket++}
 render()
}
function dailyWin(){
 const d=db.dailyStreak
 if(d.quiz||d.date!==dayNo())return
 d.quiz=true;db.currencies.fish+=20;db.currencies.ticket++;render();toast('+20 Cá · +1 Vé')
}
