// =========================================================================
// Opening Story Cutscene: Thought-Bubble Pop ("BÙM!") -> 9:16 4-Scene Video
// -> Seamless Drop-in to Kitchen (#home)
// =========================================================================

const INTRO_SCENES=[
 {
  id:1,start:0.00,end:15.10,
  shortVi:'Bị Sa Thải',shortEn:'Laid Off',
  titleVi:'Cảnh 1 · Bị Sa Thải & Chán Đời',
  titleEn:'Scene 1 · Laid Off & Lost',
  capVi:'Rời Tech Corp với chiếc thùng giấy, bầu trời cũng đổ mưa theo tâm trạng…',
  capEn:'Laid off from Tech Corp with a cardboard box and a raincloud overhead…',
  img:'./assets/onboardVideo/scene_1.jpg'
 },
 {
  id:2,start:15.10,end:35.24,
  shortVi:'Cháo Nghêu',shortEn:'Porridge Spark',
  titleVi:'Cảnh 2 · Cú Sốc Tiệm Cháo Nghêu',
  titleEn:'Scene 2 · The Clam Porridge Spark',
  capVi:'Một tô cháo nghêu nóng hổi bên vệ đường đánh thức giấc mơ mở bếp!',
  capEn:'A steaming bowl of street-side clam porridge sparks a brand-new dream!',
  img:'./assets/onboardVideo/scene_2.jpg'
 },
 {
  id:3,start:35.24,end:45.31,
  shortVi:'Vay Mở Quán',shortEn:'The Loan',
  titleVi:'Cảnh 3 · Vay Nặng Lãi & Khai Trương',
  titleEn:'Scene 3 · The Loan & Grand Opening',
  capVi:'Lăn dấu chân đỏ ký giấy vay Đại Ca Mèo Xám để dựng nên Bếp Mèo!',
  capEn:'A red pawprint on Boss Grey Cat’s loan contract to open the diner!',
  img:'./assets/onboardVideo/scene_3.jpg'
 },
 {
  id:4,start:45.31,end:65.50,
  shortVi:'Đòi Nợ & Luật Chơi',shortEn:'Pay Up!',
  titleVi:'Cảnh 4 · Giang Hồ Đòi Nợ & Luật Chơi',
  titleEn:'Scene 4 · Pay Up! & The Rules',
  capVi:'Nấu ăn chuẩn vị kiếm Cá trả nợ đúng hạn — quyết giữ trọn căn bếp ước mơ!',
  capEn:'Cook delicious meals, earn Fish, and pay off the debt to keep the kitchen!',
  img:'./assets/onboardVideo/scene_4.jpg'
 }
]

const INTRO_VIDEO_SOURCES=[
 './assets/onboardVideo/intro_web.mp4',
 './assets/onboardVideo/cat-dev-to-chef-origin_9x16_master.mp4'
]
const INTRO_POSTER='./assets/onboardVideo/intro_poster.jpg'
const INTRO_TOTAL_SEC=65.50

let introState={
 open:false,
 stage:'bubble', // 'bubble' | 'video' | 'storyboard' | 'ended'
 srcIdx:0,
 sceneIdx:0,
 muted:false,
 paused:false,
 sbTimer:null,
 burstTimer:null
}

function playIntroPopSfx(){
 if(!db?.settings?.sound)return
 try{
  const AC=window.AudioContext||window.webkitAudioContext
  if(!AC)return
  const ctx=new AC(),now=ctx.currentTime
  // Soft rising bubble pop + warm sparkle chime
  const osc=ctx.createOscillator(),gainNode=ctx.createGain()
  osc.type='sine'
  osc.frequency.setValueAtTime(220,now)
  osc.frequency.exponentialRampToValueAtTime(760,now+0.09)
  osc.frequency.exponentialRampToValueAtTime(140,now+0.18)
  gainNode.gain.setValueAtTime(0.001,now)
  gainNode.gain.linearRampToValueAtTime(0.24,now+0.02)
  gainNode.gain.exponentialRampToValueAtTime(0.001,now+0.20)
  osc.connect(gainNode);gainNode.connect(ctx.destination)
  osc.start(now);osc.stop(now+0.21)

  const chime=ctx.createOscillator(),cg=ctx.createGain()
  chime.type='triangle'
  chime.frequency.setValueAtTime(523.25,now+0.08)
  chime.frequency.setValueAtTime(659.25,now+0.15)
  chime.frequency.setValueAtTime(783.99,now+0.22)
  cg.gain.setValueAtTime(0.001,now+0.08)
  cg.gain.linearRampToValueAtTime(0.14,now+0.10)
  cg.gain.exponentialRampToValueAtTime(0.001,now+0.42)
  chime.connect(cg);cg.connect(ctx.destination)
  chime.start(now+0.08);chime.stop(now+0.44)
  setTimeout(()=>{try{ctx.close()}catch{}},550)
 }catch{}
}

function introFmtTime(sec){
 const s=Math.max(0,Math.floor(sec||0))
 return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')
}

function introSceneForTime(t){
 for(let i=INTRO_SCENES.length-1;i>=0;i--){
  if(t>=INTRO_SCENES[i].start-0.05)return i
 }
 return 0
}

function maybeStartIntro(){
 if(db.introSeen||introState.open)return false
 if(route!=='home')return false
 openIntroCutscene()
 return true
}

function replayIntro(){
 closeSheet()
 openIntroCutscene()
}

function openIntroCutscene(){
 const layer=$('introLayer')
 if(!layer)return
 clearTimeout(introState.sbTimer)
 clearTimeout(introState.burstTimer)
 introState={
  open:true,
  stage:'bubble',
  srcIdx:0,
  sceneIdx:0,
  muted:!db.settings.sound,
  paused:false,
  sbTimer:null,
  burstTimer:null
 }
 const segs=INTRO_SCENES.map((sc,i)=>
  `<button type="button" class="introSeg" onclick="seekIntroScene(${i})" aria-label="${esc(tr(sc.titleVi,sc.titleEn))}"><i class="introSegFill" id="introSegFill${i}"></i></button>`
 ).join('')
 const sparkles=Array.from({length:8},(_,i)=>`<i class="introSpark" style="--a:${i*45}deg"></i>`).join('')
 const catSvg=typeof mascot==='function'?mascot('chef',156,{outfit:'fish_apron',headwear:'chef_hat',expr:'wow',noShadow:false}):''

 layer.hidden=false
 layer.className='introLayer stage-bubble'
 layer.innerHTML=`
  <div class="introBubbleStage" id="introBubbleStage">
   <div class="introBubbleTop">
    <span class="introOriginTag">✨ ${tr('Khởi nguồn Bếp Mèo','Cat Kitchen Origin')}</span>
    <button type="button" class="introSkipBtn" onclick="skipIntro()">${tr('Bỏ qua ⏭','Skip ⏭')}</button>
   </div>
   <div class="introBubbleCenter">
    <button type="button" class="memoryBubble" id="memoryBubble" onclick="popIntroBubble()" aria-label="${tr('Chạm để nổ bong bóng ký ức và xem câu chuyện mở đầu','Tap to pop memory bubble and watch intro story')}">
     <span class="memoryThumb"><img src="${INTRO_POSTER}" alt="" draggable="false" onerror="this.style.display='none'"></span>
     <span class="memoryVeil"></span>
     <span class="memoryText">
      <span class="memoryQuote">💭 ${tr('Khoan đã… sao mình lại đứng trong căn bếp này nhỉ?','Wait… how did I end up in this kitchen?')}</span>
      <span class="memoryCta">💥 ${tr('Chạm để nhớ lại!','Tap to Remember!')}</span>
      <small>🔊 ${tr('4 cảnh cốt truyện · 1 phút','4 story scenes · 1 min')}</small>
     </span>
    </button>
    <div class="thoughtDots" aria-hidden="true"><i class="td3"></i><i class="td2"></i><i class="td1"></i></div>
    <div class="introCatHero" onclick="popIntroBubble()">${catSvg}</div>
   </div>
  </div>

  <div class="introBurst" id="introBurst" aria-hidden="true">
   <span class="introShockwave"></span>
   <span class="introBoomBadge">${tr('BÙM!','BOOM!')}</span>
   ${sparkles}
  </div>

  <div class="introVideoStage" id="introVideoStage" aria-hidden="true">
   <video id="introVideo" class="introVideo" playsinline webkit-playsinline preload="metadata" poster="${INTRO_POSTER}" src="${INTRO_VIDEO_SOURCES[0]}"></video>
   <div class="introStoryboard" id="introStoryboard" hidden>
    <img id="introSbImg" src="${INTRO_SCENES[0].img}" alt="" draggable="false">
   </div>
   <div class="introTapArea" onclick="toggleIntroPause()" aria-label="${tr('Tạm dừng hoặc phát tiếp','Pause or resume')}">
    <span class="introPauseIcon" id="introPauseIcon" hidden>▶</span>
   </div>
   <div class="introTopBar">
    <div class="introSegs" role="tablist" aria-label="${tr('4 cảnh cốt truyện','4 story scenes')}">${segs}</div>
    <div class="introMetaRow">
     <span class="introTimePill" id="introTimePill">00:00 / ${introFmtTime(INTRO_TOTAL_SEC)}</span>
     <div class="introCtrlGroup">
      <button type="button" class="introCtrlBtn" id="introMuteBtn" onclick="toggleIntroMute()" aria-label="${tr('Bật hoặc tắt tiếng','Mute or unmute')}">${introState.muted?'🔇':'🔊'}</button>
      <button type="button" class="introCtrlBtn" id="introPauseBtn" onclick="toggleIntroPause()" aria-label="${tr('Tạm dừng','Pause')}">⏸</button>
      <button type="button" class="introSkipBtn" onclick="skipIntro()">${tr('Bỏ qua ⏭','Skip ⏭')}</button>
     </div>
    </div>
   </div>
   <div class="introCapBar" id="introCapBar">
    <div class="introCapHead">
     <span class="introSceneBadge" id="introSceneBadge">${esc(tr(INTRO_SCENES[0].titleVi,INTRO_SCENES[0].titleEn))}</span>
     <div class="introJumpBtns">
      <button type="button" class="introJumpBtn" onclick="stepIntroScene(-1)" aria-label="${tr('Cảnh trước','Previous scene')}">‹</button>
      <button type="button" class="introJumpBtn" onclick="stepIntroScene(1)" aria-label="${tr('Cảnh tiếp theo','Next scene')}">›</button>
     </div>
    </div>
    <p class="introCapText" id="introCapText">${esc(tr(INTRO_SCENES[0].capVi,INTRO_SCENES[0].capEn))}</p>
   </div>
   <div class="introEndOverlay" id="introEndOverlay" hidden>
    <div class="introEndCard">
     <span class="introEndBadge">🔥 ${tr('LUẬT CHƠI ĐÃ RÕ!','THE RULES ARE SET!')}</span>
     <h2>${tr('Mở Bếp Nấu Ngon — Trả Nợ Đại Ca!','Cook Deliciously — Pay Off the Debt!')}</h2>
     <p>${tr('Từ chàng mèo Dev thất nghiệp đến bếp trưởng đầy quyết tâm. Nấu thật chuẩn vị, kiếm Cá trả nợ đúng hạn và giữ trọn căn bếp ước mơ nhé!','From laid-off Dev Cat to determined Head Chef. Cook to perfection, earn Fish, and protect your dream kitchen!')}</p>
     ${btn(tr('🍳 Bắt đầu mở Bếp ngay! →','🍳 Open the Kitchen Now! →'),'finishIntro()','cta introStartBtn')}
     ${btn(tr('↺ Xem lại từ đầu','↺ Watch Again'),'restartIntroVideo()','line introReplayLink')}
    </div>
   </div>
  </div>
 `

 const vid=$('introVideo')
 if(vid){
  vid.muted=introState.muted
  vid.addEventListener('timeupdate',syncIntroProgress)
  vid.addEventListener('ended',onIntroEnded)
  vid.addEventListener('error',onIntroVideoError)
  vid.addEventListener('play',()=>updateIntroPauseUi(false))
  vid.addEventListener('pause',()=>{if(introState.stage==='video')updateIntroPauseUi(true)})
 }
}

function popIntroBubble(){
 if(!introState.open||introState.stage!=='bubble')return
 const layer=$('introLayer'),vid=$('introVideo')
 if(!layer)return
 playIntroPopSfx()
 introState.stage='video'
 introState.paused=false
 layer.classList.add('bursting')

 // Start video synchronously inside the user tap gesture so mobile iOS/Chrome unlocks audio 100%
 if(vid){
  vid.muted=introState.muted
  try{vid.currentTime=0}catch{}
  const playPromise=vid.play()
  if(playPromise&&typeof playPromise.catch==='function'){
   playPromise.catch(()=>{
    if(!introState.open||introState.stage!=='video')return
    // Fallback to muted playback if browser still blocks audio
    vid.muted=true
    introState.muted=true
    updateIntroMuteUi()
    vid.play().catch(()=>enterIntroStoryboard())
   })
  }
 }else{
  enterIntroStoryboard()
 }

 const burstDelay=db?.settings?.motion?360:60
 introState.burstTimer=setTimeout(()=>{
  if(!introState.open)return
  layer.classList.remove('stage-bubble','bursting')
  layer.classList.add(introState.stage==='storyboard'?'stage-storyboard':'stage-video')
  const vs=$('introVideoStage')
  if(vs)vs.setAttribute('aria-hidden','false')
  syncIntroProgress()
 },burstDelay)
}

function onIntroVideoError(){
 if(!introState.open)return
 const vid=$('introVideo')
 if(introState.srcIdx+1<INTRO_VIDEO_SOURCES.length&&vid){
  introState.srcIdx++
  vid.src=INTRO_VIDEO_SOURCES[introState.srcIdx]
  if(introState.stage==='video'){
   vid.play().catch(()=>enterIntroStoryboard())
  }
  return
 }
 if(introState.stage==='video')enterIntroStoryboard()
}

function enterIntroStoryboard(){
 if(!introState.open)return
 introState.stage='storyboard'
 AudioEngine?.syncScene?.()
 const layer=$('introLayer'),sb=$('introStoryboard'),vid=$('introVideo')
 if(vid){try{vid.pause()}catch{};vid.hidden=true}
 if(sb)sb.hidden=false
 if(layer){
  layer.classList.remove('stage-bubble','bursting','stage-video')
  layer.classList.add('stage-storyboard')
 }
 renderStoryboardScene(introState.sceneIdx||0)
}

function renderStoryboardScene(idx){
 clearTimeout(introState.sbTimer)
 const clamped=Math.max(0,Math.min(INTRO_SCENES.length-1,idx))
 introState.sceneIdx=clamped
 const sc=INTRO_SCENES[clamped],img=$('introSbImg')
 if(img)img.src=sc.img
 updateIntroSceneUi(clamped,sc.start,INTRO_TOTAL_SEC)
 INTRO_SCENES.forEach((_,i)=>{
  const fill=$('introSegFill'+i)
  if(fill)fill.style.width=(i<clamped?100:i===clamped?100:0)+'%'
 })
 if(!introState.paused){
  introState.sbTimer=setTimeout(()=>{
   if(!introState.open||introState.stage!=='storyboard')return
   if(clamped+1<INTRO_SCENES.length)renderStoryboardScene(clamped+1)
   else onIntroEnded()
  },4200)
 }
}

function syncIntroProgress(){
 if(!introState.open||introState.stage!=='video')return
 const vid=$('introVideo')
 if(!vid)return
 const dur=Number.isFinite(vid.duration)&&vid.duration>1?vid.duration:INTRO_TOTAL_SEC
 const t=Math.min(dur,Math.max(0,vid.currentTime||0))
 const activeIdx=introSceneForTime(t)
 introState.sceneIdx=activeIdx

 INTRO_SCENES.forEach((sc,i)=>{
  const fill=$('introSegFill'+i)
  if(!fill)return
  const segEnd=i===INTRO_SCENES.length-1?Math.max(sc.end,dur):sc.end
  let pct=0
  if(t>=segEnd)pct=100
  else if(t>sc.start)pct=Math.max(0,Math.min(100,((t-sc.start)/(segEnd-sc.start))*100))
  fill.style.width=pct.toFixed(1)+'%'
 })
 updateIntroSceneUi(activeIdx,t,dur)
}

function updateIntroSceneUi(idx,t,dur){
 const sc=INTRO_SCENES[idx]||INTRO_SCENES[0]
 const badge=$('introSceneBadge'),cap=$('introCapText'),tp=$('introTimePill')
 if(badge)badge.textContent=tr(sc.titleVi,sc.titleEn)
 if(cap)cap.textContent=tr(sc.capVi,sc.capEn)
 if(tp)tp.textContent=`${introFmtTime(t)} / ${introFmtTime(dur)}`
 document.querySelectorAll('.introSeg').forEach((el,i)=>el.classList.toggle('active',i===idx))
}

function seekIntroScene(idx){
 const i=Math.max(0,Math.min(INTRO_SCENES.length-1,idx))
 const endOv=$('introEndOverlay')
 if(endOv)endOv.hidden=true
 if(introState.stage==='storyboard'){
  renderStoryboardScene(i)
  return
 }
 const vid=$('introVideo')
 if(!vid)return
 introState.stage='video'
 introState.sceneIdx=i
 try{vid.currentTime=INTRO_SCENES[i].start}catch{}
 vid.play().catch(()=>{})
 syncIntroProgress()
}

function stepIntroScene(delta){
 const next=introState.sceneIdx+delta
 if(next<0)seekIntroScene(0)
 else if(next>=INTRO_SCENES.length)onIntroEnded()
 else seekIntroScene(next)
}

function toggleIntroMute(){
 introState.muted=!introState.muted
 const vid=$('introVideo')
 if(vid)vid.muted=introState.muted
 updateIntroMuteUi()
}

function updateIntroMuteUi(){
 const b=$('introMuteBtn')
 if(b)b.textContent=introState.muted?'🔇':'🔊'
}

function toggleIntroPause(){
 if(introState.stage==='ended')return
 if(introState.stage==='storyboard'){
  introState.paused=!introState.paused
  updateIntroPauseUi(introState.paused)
  if(!introState.paused)renderStoryboardScene(introState.sceneIdx)
  else clearTimeout(introState.sbTimer)
  return
 }
 const vid=$('introVideo')
 if(!vid)return
 if(vid.paused){vid.play().catch(()=>{})}
 else vid.pause()
}

function updateIntroPauseUi(isPaused){
 introState.paused=isPaused
 const pb=$('introPauseBtn'),pi=$('introPauseIcon')
 if(pb)pb.textContent=isPaused?'▶':'⏸'
 if(pi)pi.hidden=!isPaused
}

function onIntroEnded(){
 if(!introState.open)return
 clearTimeout(introState.sbTimer)
 introState.stage='ended'
 INTRO_SCENES.forEach((_,i)=>{
  const fill=$('introSegFill'+i)
  if(fill)fill.style.width='100%'
 })
 updateIntroSceneUi(INTRO_SCENES.length-1,INTRO_TOTAL_SEC,INTRO_TOTAL_SEC)
 const endOv=$('introEndOverlay')
 if(endOv)endOv.hidden=false
}

function restartIntroVideo(){
 const endOv=$('introEndOverlay')
 if(endOv)endOv.hidden=true
 if($('introVideo')&&!$('introVideo').hidden){
  introState.stage='video'
  seekIntroScene(0)
 }else{
  introState.stage='storyboard'
  renderStoryboardScene(0)
 }
}

function skipIntro(){
 finishIntro()
}

function finishIntro(keepRoute=false){
 const wasFirstTime=!db.introSeen
 clearTimeout(introState.sbTimer)
 clearTimeout(introState.burstTimer)
 const vid=$('introVideo')
 if(vid){try{vid.pause()}catch{}}
 introState.open=false
 db.introSeen=true
 save()
 AudioEngine?.syncScene?.()
 const layer=$('introLayer')
 if(layer){
  layer.classList.add('closing')
  const delay=db?.settings?.motion?220:0
  setTimeout(()=>{
   if(introState.open)return
   layer.hidden=true
   layer.className='introLayer'
   layer.innerHTML=''
  },delay)
 }
 if(!keepRoute&&wasFirstTime&&route!=='home')go('home')
 if(!keepRoute&&wasFirstTime&&!db.starterSpun)openStarterBox()
}
