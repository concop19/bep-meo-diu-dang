// Each page uses three consecutive frames. Positions keep faces visible in the wide panel.
const comicPages=[
 ['Chiếc thùng giấy','A cardboard box','Sếp bảo mình thu dọn đồ. Cả sự nghiệp lập trình vừa khít một thùng giấy.','The boss told me to pack up. My whole coding career fit in one box.',0,[59,58,79],'RẦM!','SLAM!'],
 ['Chiều tan sở','After work','Lần đầu tiên mình tan sở sớm đến thế. Giờ đi đâu nhỉ?','I’d never left work this early. Where do I go now?',2,[76,55,53],'Phù…','Sigh…'],
 ['Một tô cháo nghêu','Clam porridge','Mùi gừng thơm quá… “Cô ơi, cho cháu một tô!”','That ginger smells so good… “One bowl, please!”',0,[63,63,60],'Xì xụp','Slurp!'],
 ['Nảy ra ý tưởng','A bright idea','“Cô bán được cả triệu đồng mỗi ngày á?” Khoan… hay là mình mở quán?','“A million đồng a day?” Wait… what if I opened my own diner?',2,[45,58,70],'TING!','DING!'],
 ['Bếp Mèo mở cửa','Opening day','Một dấu chân, một khoản vay của Đại Ca Mun… và mình có căn bếp đầu tiên!','One pawprint, a loan from Boss Mun… and my very own kitchen!',2,[58,68,68],'Cộp!','Stamp!'],
 ['Đến hạn rồi!','Payday!','“Cá của ta đâu?” Chết rồi! Phải nấu thật ngon, kiếm đủ Cá trả nợ để giữ quán thôi.','“Where’s my Fish?” Oh no! Time to cook, earn Fish and pay off the loan to keep my diner.',2,[64,65,64],'Rầm!','Bam!']
]
const introState={open:false,stage:'bubble',page:0,burstTimer:null}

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
 Object.assign(introState,{open:true,stage:'bubble',page:0})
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
     <span class="memoryThumb"><img src="${comicFrames[0]}" alt="" draggable="false" onerror="this.style.display='none'"></span>
     <span class="memoryVeil"></span>
     <span class="memoryText">
      <span class="memoryQuote">💭 ${tr('Khoan đã… sao mình lại đứng trong căn bếp này nhỉ?','Wait… how did I end up in this kitchen?')}</span>
      <span class="memoryCta">💥 ${tr('Chạm để nhớ lại!','Tap to Remember!')}</span>
      <small>${tr('Truyện tranh · 6 trang','Comic · 6 pages')}</small>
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
 `
 $('memoryBubble').focus()
}

function popIntroBubble(){
 if(!introState.open||introState.stage!=='bubble')return
 const layer=$('introLayer')
 playIntroPopSfx()
 introState.stage='burst'
 layer.classList.add('bursting')
 introState.burstTimer=setTimeout(()=>{
  introState.stage='storyboard'
  layer.className='introLayer'
  layer.innerHTML=`<section class="comic">
   <header><strong id="comicTitle"></strong><button class="introSkipBtn" onclick="skipIntro()">${tr('Bỏ qua','Skip')}</button></header>
   <div id="comicArt" aria-hidden="true"></div>
   <p id="comicLine" aria-live="polite"></p>
   <footer><button id="comicBack" aria-label="${tr('Trang trước','Previous page')}" onclick="turnComic(-1)">←</button>
   <span id="comicCount"></span><button id="comicNext"></button></footer>
  </section>`
  const art=$('comicArt')
  let start
  art.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   start=e
   art.setPointerCapture(e.pointerId)
  }
  art.onpointercancel=()=>{start=null}
  art.onpointerup=e=>{
   if(start?.pointerId!==e.pointerId)return
   const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY
   start=null
   if(Math.abs(dx)>Math.max(32,Math.abs(dy)))turnComic(dx<0?1:-1)
  }
  layer.onkeydown=e=>{
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault()
    turnComic(e.key==='ArrowRight'?1:-1)
   }
  }
  turnComic(0)
  $('comicNext').focus({preventScroll:true})
  AudioEngine.syncScene()
 },db.settings.motion?380:0)
}

function turnComic(step){
 const i=introState.page+step
 if(!comicPages[i]||introState.stage!=='storyboard')return
 introState.page=i
 const [vi,en,line,translation,wide,positions,sfx,sfxEn]=comicPages[i]
 const last=i===comicPages.length-1
 $('comicTitle').textContent=tr(vi,en)
 const art=$('comicArt')
 art.className=wide===0?'wideFirst':'wideLast'
 art.style.setProperty('--slide',step<0?'-24px':'24px')
 art.innerHTML=positions.map((y,j)=>`<div style="--j:${j}"><img draggable="false" src="${comicFrames[i*3+j]}" style="object-position:50% ${y}%">${j===(i===5||wide===0?0:1)?`<b>${tr(sfx,sfxEn)}</b>`:''}</div>`).join('')
 $('comicLine').textContent=tr(line,translation)
 $('comicCount').textContent=`${i+1} / ${comicPages.length}`
 $('comicBack').disabled=i===0
 const next=$('comicNext')
 next.textContent=last?tr('Mở quán thôi!','Open diner!'):tr('Vuốt tiếp →','Next →')
 next.onclick=()=>last?finishIntro():turnComic(1)
 if(step)AudioEngine.play(i===4?'sfx_cat_chef_meow_happy':'sfx_ui_sheet_open',{volume:.45})
}

function skipIntro(){finishIntro()}

function finishIntro(keepRoute=false){
 const wasFirstTime=!db.introSeen
 clearTimeout(introState.burstTimer)
 $('introLayer').onkeydown=null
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
