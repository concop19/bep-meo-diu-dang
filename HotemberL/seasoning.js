const spiceMeta=[
 {key:'salt',name:'Muối',flavor:'Mặn',color:'#ffffff',stroke:'#9cb8c9',shape:'crystal'},
 {key:'sugar',name:'Đường',flavor:'Ngọt',color:'#ffe391',stroke:'#c78a2e',shape:'crystal'},
 {key:'sour',name:'Chanh',flavor:'Chua',color:'#e5f279',stroke:'#7aa337',shape:'drop'},
 {key:'spicy',name:'Ớt',flavor:'Cay',color:'#e85631',stroke:'#8c2612',shape:'flake'}
]
const perfectTol=()=>0.25+0.15*db.cat.skills[3]
const fmtVal=n=>Number.isInteger(n)?String(n):n.toFixed(1)

let pourState=null
let selectedJar=null // null | 0 | 1 | 2 | 3 | 'fish_sauce' | 'water'

function seasonImg(key,cls=''){
 const raw=seasonArt[key]
 if(!raw)return ''
 return raw.startsWith('data:')?`<img class="${cls}" src="${raw}" alt="" draggable="false">`:raw
}

function playPotSfx(kind,levelVal=0){
 if(!db.settings.sound||!window.AudioContext)return
 try{
  const ctx=new AudioContext(),now=ctx.currentTime
  if(kind==='splash'){
   const osc=ctx.createOscillator(),gain=ctx.createGain()
   osc.type='sine';osc.frequency.setValueAtTime(340,now)
   osc.frequency.exponentialRampToValueAtTime(115,now+.12)
   osc.frequency.exponentialRampToValueAtTime(260,now+.22)
   gain.gain.setValueAtTime(.09,now);gain.gain.exponentialRampToValueAtTime(.001,now+.24)
   osc.connect(gain).connect(ctx.destination);osc.start(now);osc.stop(now+.25)
   osc.onended=()=>ctx.close()
  }else if(kind==='pick'){
   const osc=ctx.createOscillator(),gain=ctx.createGain()
   osc.type='triangle';osc.frequency.setValueAtTime(520,now)
   osc.frequency.exponentialRampToValueAtTime(740,now+.06)
   gain.gain.setValueAtTime(.06,now);gain.gain.exponentialRampToValueAtTime(.001,now+.08)
   osc.connect(gain).connect(ctx.destination);osc.start(now);osc.stop(now+.09)
   osc.onended=()=>ctx.close()
  }else if(kind==='sprinkle'){
   const len=Math.floor(ctx.sampleRate*.09),buf=ctx.createBuffer(1,len,ctx.sampleRate),ch=buf.getChannelData(0)
   for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*(1-i/len)
   const src=ctx.createBufferSource(),flt=ctx.createBiquadFilter(),gain=ctx.createGain()
   src.buffer=buf;flt.type='bandpass';flt.frequency.value=1900+levelVal*360;flt.Q.value=2.4
   gain.gain.setValueAtTime(.07,now);gain.gain.exponentialRampToValueAtTime(.001,now+.09)
   src.connect(flt).connect(gain).connect(ctx.destination);src.start(now)
   src.onended=()=>ctx.close()
  }else if(kind==='ding'){
   const osc=ctx.createOscillator(),gain=ctx.createGain()
   osc.type='triangle';osc.frequency.setValueAtTime(784,now)
   osc.frequency.setValueAtTime(1046,now+.07)
   gain.gain.setValueAtTime(.08,now);gain.gain.exponentialRampToValueAtTime(.001,now+.26)
   osc.connect(gain).connect(ctx.destination);osc.start(now);osc.stop(now+.27)
   osc.onended=()=>ctx.close()
  }else if(kind==='water'){
   const osc=ctx.createOscillator(),gain=ctx.createGain()
   osc.type='sine';osc.frequency.setValueAtTime(520,now)
   osc.frequency.exponentialRampToValueAtTime(280,now+.18)
   gain.gain.setValueAtTime(.07,now);gain.gain.exponentialRampToValueAtTime(.001,now+.2)
   osc.connect(gain).connect(ctx.destination);osc.start(now);osc.stop(now+.21)
   osc.onended=()=>ctx.close()
  }
 }catch{}
}

function flavorStatus(val,target){
 const tol=perfectTol(),d=val-target
 if(Math.abs(d)<=tol)return 'ok'
 if(d>tol)return 'over'
 return 'under'
}

function jarMeta(sel){
 if(typeof sel==='number')return spiceMeta[sel]
 if(sel==='fish_sauce')return {key:'fish_sauce',name:'Nước mắm',flavor:'Đậm vị (+0.3 Mặn)',color:'#c46d25',stroke:'#6e3610',shape:'drop'}
 if(sel==='water')return {key:'water',name:'Nước lọc',flavor:'Làm dịu (-0.5)',color:'#89d2ec',stroke:'#3c7d96',shape:'drop'}
 return null
}

function potStage(o,g,d){
 const p=o.prep,waterLeft=2-(p.waterUsed||0),tol=perfectTol()
 if(!p.dropped)selectedJar=null
 const dishName=d?d.name:getDish(o.recipe).name
 const allOk=g.taste.every((target,idx)=>flavorStatus(p.taste[idx],target)==='ok')

 const bubbles=flavors.map((name,i)=>{
  const v=p.taste[i],t=g.taste[i],st=flavorStatus(v,t)
  const left=Math.max(0,(t-tol)/5*100),right=Math.min(100,(t+tol)/5*100)
  return `<div class="fBubble fGauge ${st}" id="fg${i}">
   <div class="fHead"><b>${ico('flavor_'+FLAVOR_KEYS[i],15)} ${name}</b><span id="fval${i}"><em id="fv${i}">${fmtVal(v)}</em> / ${t} ${st==='ok'?'✓':''}</span></div>
   <div class="fTrack">
    <div class="fSweet" style="left:${left}%;width:${Math.max(8,right-left)}%"></div>
    <div class="fFill" id="ff${i}" style="width:${Math.min(100,v/5*100)}%"></div>
   </div>
  </div>`
 }).join('')

 const jars=spiceMeta.map((m,i)=>`<button type="button" class="spiceJar benchJar ${selectedJar===i?'picked':''}" id="jar${i}" data-spice="${i}" onclick="selectJar(${i})">
  <span class="jarArt">${seasonImg(m.key)}</span>
  <span class="jarTag"><b>${m.name}</b></span>
 </button>`).join('')

 const waterBtn=`<button type="button" class="spiceJar benchJar waterJar ${selectedJar==='water'?'picked':''}" id="jarWater" onclick="selectJar('water')" ${waterLeft<=0?'disabled':''}>
  <span class="jarArt">${seasonImg('water')}</span>
  <span class="jarTag"><b>Nước</b><small>×${waterLeft}</small></span>
 </button>`

 const activeM=jarMeta(selectedJar)
 const pourerHtml=activeM
  ? `<span class="pourArt">${seasonImg(activeM.key)}</span>`
  : ''

 return `<section class="cookBench">
  <header class="benchHead">
   ${link('‹','orders','round')}
   <div class="woodSign"><span>${dishName}</span></div>
   ${btn('☰','menu()','round')}
  </header>
  ${cookStepper(o,2)}

  <div class="orderWire">
   <div class="orderSlip">
    <i class="pin l"></i><i class="pin r"></i>
    ${icon(g.id,46)}
    <div><b>${g.name}:</b><small>${tastes(g)}</small></div>
   </div>
  </div>

  <div class="benchStatusRow">
   <span class="potBadge ${allOk?'ready':''}" id="potStatus">${allOk?'✨ Chuẩn vị hoàn hảo!':'Đang nêm '+dishName.toLowerCase()+'…'}</span>
  </div>

  <div class="flavorCloud">${bubbles}</div>

  <div class="potScene benchPot" id="potScene">
   <button type="button" class="activePourer ${activeM?'ready':''}" id="activePourer" ${activeM?'':'hidden'}
    aria-label="Lắc lọ gia vị đang chọn"
    onpointerdown="startActiveShake(event)" onpointerup="stopActiveShake(event)"
    onpointercancel="stopActiveShake(event)" onlostpointercapture="stopActiveShake(event)"
    oncontextmenu="event.preventDefault()">${pourerHtml}</button>
   <div class="potBurst" id="potBurst" hidden>Chuẩn vị! ✨</div>
   ${seasonArt.pot}
   <span class="sideWoodLid" aria-hidden="true">${seasonImg('wood_lid')}</span>
   <button type="button" class="sideFishSauce ${selectedJar==='fish_sauce'?'picked':''}" id="jarFish" onclick="selectJar('fish_sauce')" aria-label="Chọn Nước mắm">
    <span class="sideArt">${seasonImg('fish_sauce')}</span>
    <span class="jarTag"><b>Nước mắm</b></span>
   </button>
   <button type="button" class="sideTasteBowl" id="btnTaste" onclick="tasteBroth()" aria-label="Nếm thử nước dùng">
    <span class="sideArt">${seasonImg('taste_bowl')}</span>
    <span class="jarTag"><b>Nếm thử</b></span>
   </button>
  </div>

  <div class="benchGuide" id="benchGuide">${activeM?`👆 Chạm hoặc giữ lọ <b>${activeM.name}</b> phía trên nồi để lắc!`:'👇 Chạm chọn 1 lọ gia vị trên bàn bếp để bắt đầu nêm'}</div>

  <div class="spiceTray benchTray" id="spiceTray">${jars}${waterBtn}</div>

  <div class="benchFooter">
   ${btn('Nấu &amp; phục vụ','serve()','cta benchServe')}
   <div class="benchSubBtns">
    ${btn('‹ Cắt lại',"selectedJar=null;current().prep.stage=1;current().prep.dropped=false;render()",'chip')}
    ${db.recipes[o.recipe]?.stars>=3?btn('★ Nấu tự động','serve(true)','chip'):''}
   </div>
  </div>
 </section>`
}

function selectJar(key){
 const o=current()
 if(!o?.prep||o.prep.stage!==2)return
 if(key==='water'&&(o.prep.waterUsed||0)>=2){
  toast('Nồi đã đầy nước rồi, không pha loãng thêm được nữa!')
  return
 }
 // Tapping the already-equipped jar again triggers a quick shake too!
 if(selectedJar===key){
  shakeEquippedOnce()
  return
 }
 selectedJar=key
 playPotSfx('pick')
 const m=jarMeta(key)
 // Update bench jar highlights
 document.querySelectorAll('.benchJar,.sideFishSauce').forEach(el=>el.classList.remove('picked'))
 const activeBtn=typeof key==='number'?$('jar'+key):key==='water'?$('jarWater'):$('jarFish')
 if(activeBtn)activeBtn.classList.add('picked')
 // Pop the chosen jar into position tilted above the boiling pot!
 const p=$('activePourer')
 if(p&&m){
  p.innerHTML=`<span class="pourArt">${seasonImg(m.key)}</span>`
  p.hidden=false
  p.classList.remove('tapPour','holdPour','jarSwapIn')
  void p.offsetWidth
  p.classList.add('ready','jarSwapIn')
 }
 const guide=$('benchGuide')
 if(guide&&m)guide.innerHTML=`👆 Chạm hoặc giữ lọ <b>${m.name}</b> trên miệng nồi để lắc rắc!`
}

// The painted burner sits at (245,505) in the 540 × 960 bench artwork.
const benchLayout=new ResizeObserver(([entry])=>{
 const bench=entry.target
 const ring=bench.querySelector('.gasRing')
 if(!bench.isConnected||!ring)return
 const {top,height}=ring.getBoundingClientRect()
 const gasY=top+height/2
 const offset=gasY-bench.getBoundingClientRect().top
 bench.style.setProperty('--benchHeight',offset*960/505+'px')
})
function mountPot(){
 benchLayout.disconnect()
 const scene=$('potScene')
 if(!scene)return
 benchLayout.observe(scene.closest('.cookBench'))
 const o=current()
 if(!o||!o.prep||o.prep.stage!==2)return
 const itemsGroup=scene.querySelector('#potItems')
 if(itemsGroup){
  const reqs=required(o),count=reqs.length
  itemsGroup.innerHTML=reqs.map(([k],i)=>{
   const raw=sliceArt[sliceArtKey(k)]||''
   const inner=raw.slice(raw.indexOf('>')+1).split('</svg>')[0]
   const line=o.prep.lines?.[i]
   const g=line&&sliceGeometry(line)
   const cx=count===1?160:(i===0?128:192)
   const cy=count===1?96:(i===0?95:100)
   const clipId=`potClip${i}`
   const clipPoly=g?g.polygon(-1):'0,0 320,0 320,144 0,144'
   return `<g class="potDropItem" style="--dx:${cx}px;--dy:${cy}px;--delay:${i*160}ms">
    <g class="potBobItem" style="--bobDelay:${i*450}ms">
     <defs><clipPath id="${clipId}"><polygon points="${clipPoly}"/></clipPath></defs>
     <g transform="translate(${cx} ${cy}) scale(.46) translate(-160 -72)" clip-path="url(#${clipId})">${inner}</g>
    </g>
   </g>`
  }).join('')
 }
 updateBrothTint()
 if(!o.prep.dropped){
  selectedJar=null
  o.prep.dropped=true
  save()
  scene.classList.add('dropping')
  playPotSfx('splash')
  setTimeout(()=>scene.classList.remove('dropping'),980)
 }
}

function updateBrothTint(){
 const tint=$('brothTint'),o=current()
 if(!tint||!o?.prep)return
 const [salty,sweet,sour,spicy]=o.prep.taste
 if(spicy>=1){
  tint.setAttribute('fill','#d94a29')
  tint.setAttribute('opacity',Math.min(.42,spicy*.085).toFixed(2))
 }else if(sour>=1.5){
  tint.setAttribute('fill','#b8cf4a')
  tint.setAttribute('opacity',Math.min(.32,sour*.065).toFixed(2))
 }else if(salty+sweet>=3){
  tint.setAttribute('fill','#c97c2b')
  tint.setAttribute('opacity',Math.min(.3,(salty+sweet)*.035).toFixed(2))
 }else{
  tint.setAttribute('opacity','0')
 }
}

function spawnParticles(sel,count=5){
 const layer=$('particles')
 if(!layer)return
 const m=jarMeta(sel)||spiceMeta[0]
 const ns='http://www.w3.org/2000/svg'
 for(let k=0;k<count;k++){
  const el=document.createElementNS(ns,m.shape==='drop'?'ellipse':'rect')
  const sx=152+(Math.random()*24-12),sy=40+Math.random()*10
  const dx=(Math.random()*54-27),dy=48+Math.random()*18
  if(m.shape==='drop'){
   el.setAttribute('cx',sx);el.setAttribute('cy',sy);el.setAttribute('rx',2.6);el.setAttribute('ry',4.2)
  }else{
   el.setAttribute('x',sx);el.setAttribute('y',sy)
   el.setAttribute('width',m.shape==='flake'?5.5:4)
   el.setAttribute('height',m.shape==='flake'?3.4:4)
   el.setAttribute('rx',1)
  }
  el.setAttribute('fill',m.color);el.setAttribute('stroke',m.stroke);el.setAttribute('stroke-width','1')
  el.classList.add('spiceParticle')
  el.style.setProperty('--px',dx.toFixed(1)+'px')
  el.style.setProperty('--py',dy.toFixed(1)+'px')
  el.style.animationDelay=(k*30)+'ms'
  layer.appendChild(el)
  setTimeout(()=>el.remove(),520+k*30)
 }
}

function triggerPourAnim(hold=false){
 const p=$('activePourer')
 if(!p)return
 p.classList.remove('tapPour','holdPour','jarSwapIn')
 void p.offsetWidth
 p.classList.add(hold?'holdPour':'tapPour')
}

function syncFlavorRow(i,wasOk){
 const o=current(),g=guest(o.guest),v=o.prep.taste[i],t=g.taste[i]
 const st=flavorStatus(v,t)
 const gauge=$('fg'+i),valEl=$('fv'+i),fill=$('ff'+i)
 if(gauge){
  gauge.className='fBubble fGauge '+st
  const headSpan=$('fval'+i)
  if(headSpan)headSpan.innerHTML=`<em id="fv${i}">${fmtVal(v)}</em> / ${t} ${st==='ok'?'✓':''}`
 }
 if(valEl)valEl.textContent=fmtVal(v)
 if(fill)fill.style.width=Math.min(100,v/5*100)+'%'
 updateBrothTint()
 if(!wasOk&&st==='ok'){
  playPotSfx('ding')
  navigator.vibrate?.(18)
  const burst=$('potBurst')
  if(burst){
   burst.textContent=flavors[i]+' chuẩn vị! ✨'
   burst.hidden=false
   burst.classList.remove('pop')
   void burst.offsetWidth
   burst.classList.add('pop')
   clearTimeout(burst._t)
   burst._t=setTimeout(()=>burst.hidden=true,900)
  }
 }
 const allOk=g.taste.every((target,idx)=>flavorStatus(o.prep.taste[idx],target)==='ok')
 const statusEl=$('potStatus')
 if(statusEl){
  statusEl.textContent=allOk?'✨ Chuẩn vị hoàn hảo!':`Đang nêm ${flavors[i]}…`
  statusEl.classList.toggle('ready',allOk)
 }
}

function stepSpice(i,amount){
 const o=current(),g=guest(o.guest)
 if(!o?.prep||o.prep.stage!==2)return
 const wasOk=flavorStatus(o.prep.taste[i],g.taste[i])==='ok'
 const next=Math.max(0,Math.min(5,+(o.prep.taste[i]+amount).toFixed(2)))
 o.prep.taste[i]=next
 syncFlavorRow(i,wasOk)
}

function shakeEquippedOnce(){
 const o=current()
 if(!o?.prep||o.prep.stage!==2||selectedJar===null)return
 if(selectedJar==='water'){dilutePot();return}
 if(selectedJar==='fish_sauce'){addFishSauce();return}
 const i=selectedJar
 triggerPourAnim(false)
 spawnParticles(i,7)
 stepSpice(i,0.5)
 playPotSfx('sprinkle',o.prep.taste[i])
 navigator.vibrate?.(10)
 save()
}

function startActiveShake(e){
 if(e.button!==undefined&&e.button!==0)return
 const o=current()
 if(!o?.prep||o.prep.stage!==2||selectedJar===null)return
 if(selectedJar==='water'||selectedJar==='fish_sauce'){
  shakeEquippedOnce()
  return
 }
 const i=selectedJar
 const btnEl=e.currentTarget
 btnEl.setPointerCapture?.(e.pointerId)
 pourState={i,pointerId:e.pointerId,btn:btnEl,started:performance.now(),lastTick:performance.now(),lastFx:0,held:false,raf:0}

 const loop=ts=>{
  if(!pourState||pourState.i!==i)return
  const elapsed=ts-pourState.started
  if(elapsed>=210){
   if(!pourState.held){
    pourState.held=true
    triggerPourAnim(true)
    pourState.lastTick=ts
   }
   const dt=(ts-pourState.lastTick)/1000
   pourState.lastTick=ts
   stepSpice(i,dt*1.35)
   if(ts-pourState.lastFx>145){
    pourState.lastFx=ts
    spawnParticles(i,3)
    playPotSfx('sprinkle',o.prep.taste[i])
   }
  }
  pourState.raf=requestAnimationFrame(loop)
 }
 pourState.raf=requestAnimationFrame(loop)
}

function stopActiveShake(e){
 if(!pourState)return
 if(e.pointerId!==undefined&&pourState.pointerId!==e.pointerId)return
 const st=pourState
 pourState=null
 cancelAnimationFrame(st.raf)
 const o=current(),p=$('activePourer')
 if(p)p.classList.remove('holdPour')
 if(e.type==='pointerup'&&!st.held){
  shakeEquippedOnce()
 }else{
  if(o?.prep)o.prep.taste[st.i]=Math.round(o.prep.taste[st.i]*10)/10
  syncFlavorRow(st.i,true)
  save()
 }
}

function addFishSauce(){
 const o=current()
 if(!o?.prep||o.prep.stage!==2)return
 triggerPourAnim(false)
 spawnParticles('fish_sauce',6)
 stepSpice(0,0.3)
 playPotSfx('sprinkle',o.prep.taste[0])
 save()
 toast('Đã rưới 1 muỗng Nước mắm đậm vị (+0.3 Mặn)!')
}

function dilutePot(){
 const o=current()
 if(!o?.prep||o.prep.stage!==2)return
 o.prep.waterUsed=o.prep.waterUsed||0
 if(o.prep.waterUsed>=2)return toast('Nồi đã đầy nước rồi, không pha loãng thêm được nữa!')
 o.prep.waterUsed++
 triggerPourAnim(false)
 spawnParticles('water',9)
 playPotSfx('water')
 for(let i=0;i<4;i++){
  if(o.prep.taste[i]>0){
   o.prep.taste[i]=Math.max(0,+(o.prep.taste[i]-0.5).toFixed(1))
   syncFlavorRow(i,true)
  }
 }
 const waterBtn=$('jarWater')
 if(waterBtn){
  const left=2-o.prep.waterUsed
  const sm=waterBtn.querySelector('small')
  if(sm)sm.textContent='×'+left
  if(left<=0){
   waterBtn.disabled=true
   waterBtn.classList.remove('picked')
   selectedJar=null
   const p=$('activePourer')
   if(p)p.hidden=true
  }
 }
 save()
 toast('Đã rót gáo nước lọc làm dịu vị (-0.5)')
}

function tasteBroth(){
 const o=current(),g=guest(o.guest)
 if(!o?.prep)return
 const hints=[]
 flavors.forEach((name,i)=>{
  const st=flavorStatus(o.prep.taste[i],g.taste[i])
  if(st==='under')hints.push('thiếu '+name.toLowerCase())
  else if(st==='over')hints.push('hơi dư '+name.toLowerCase())
 })
 if(!hints.length){
  playPotSfx('ding')
  toast('Mèo nếm thử: Ngon chuẩn khẩu vị '+g.name+' rồi! Bưng ra thôi ✨')
 }else{
  toast('Mèo nếm thử: Còn '+hints.join(', ')+' nhé!')
 }
}
