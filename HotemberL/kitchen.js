let skyMode='sunny'
const SKY_MAP={sunny:'warm',cloudy:'warm',foggy:'warm',watercolor:'warm',rainy:'rain',snowy:'cold',stormy:'storm'}
const SKY_SPEECH={
 sunny:'Trời nắng đẹp quá, mình nấu món gì thanh mát nhé!',
 cloudy:'Trời có mây dịu mát, mở cửa sổ thật dễ chịu!',
 foggy:'Sương sớm mờ ảo quá, bếp mình ấm cúng hẳn lên!',
 rainy:'Ôi, tiếng mưa rơi ngoài cửa sổ tí tách kìa!',
 snowy:'Brr… Tuyết rơi rồi! Nấu một bát súp nóng nhé!',
 stormy:'Á! Sấm chớp kìa, mau nấu đồ ấm thôi!',
 watercolor:'Bầu trời màu nước dịu êm đẹp như tranh vậy!'
}
function applyKitchenWeather(wId){
 skyMode=weatherSkies[wId]?wId:'sunny'
 weather=SKY_MAP[skyMode]||'warm'
 const img=$('windowSkyImg')
 if(img&&weatherSkies[skyMode])img.setAttribute('href',weatherSkies[skyMode])
 const beam=$('sunbeam')
 if(beam)beam.style.opacity={sunny:'0.95',watercolor:'0.65',cloudy:'0.32',foggy:'0.22',rainy:'0',snowy:'0',stormy:'0'}[skyMode]??'0.5'
 let art=''
 if(skyMode==='rainy'||skyMode==='stormy'){
  const n=skyMode==='stormy'?52:34
  for(let i=0;i<n;i++){
   const x=86+(i*47)%223,y=108+(i*71)%338
   art+=grp(grp(strokePath('m0 0 -5 14','#E4F4FF',1.7),`class="rain" style="animation-delay:-${(i*.27).toFixed(2)}s"`),`transform="translate(${x} ${y})"`)
  }
  if(skyMode==='stormy')art+=path('m245 150 -24 49 17 -5 -10 35 32 -61 -18 6Z','#FFF2BA','class="flash"')
 }else if(skyMode==='snowy'){
  for(let i=0;i<26;i++){
   const x=92+(i*53)%208,y=114+(i*67)%320,r=1.8+(i%3)*.8
   art+=grp(grp(circle(0,0,r,'#FFFFFF','opacity="0.88"'),`class="leaf" style="animation-delay:-${(i*.42).toFixed(2)}s"`),`transform="translate(${x} ${y})"`)
  }
 }else if(skyMode==='foggy'){
  art+=rect(86,290,218,150,'#EFF7F5',0,'opacity="0.28"')
 }else if(skyMode==='watercolor'){
  for(let i=0;i<8;i++){
   const x=104+(i*49)%184,y=140+(i*59)%250
   art+=grp(grp(circle(0,0,2.4,'#FFF6C8','opacity="0.8"'),`class="leaf" style="animation-delay:-${(i*.55).toFixed(2)}s"`),`transform="translate(${x} ${y})"`)
  }
 }else{
  for(let i=0;i<7;i++){
   const x=94+(i*57)%205,y=124+(i*69)%290
   art+=grp(grp(path('M-5 0 Q0 -6 7 0 Q0 5 -5 0',i%2?'#8DA663':'#CCA452'),`class="leaf" style="animation-delay:-${(i*.48).toFixed(2)}s"`),`transform="translate(${x} ${y})"`)
  }
 }
 const wa=$('weatherArt')
 if(wa)wa.innerHTML=art
 if(windowOpen&&$('speech'))$('speech').textContent=SKY_SPEECH[skyMode]||''
 if(windowOpen&&skyMode==='snowy')parent.postMessage({sfx:'sfx_cat_chef_shiver'},'*')
}

// Kitchen-only play. Timers and tap streaks belong to this frame, never to the save.
const chefMoves=['paw','groom','jump','spin','wave']
const chefReplies=[
 ['Meo? Gọi mình hả?','Meow? Need me?'],
 ['Hì hì, được rồi mà!','Hehe, okay, okay!'],
 ['Đừng chọc mình nữa nha!','Stop poking me, please!'],
 ['Nhột quá, rơi muỗng bây giờ!','That tickles! I’ll drop my spoon!'],
 ['Ê, lo làm việc đi!','Hey, back to work!']
]
const chefReduced=matchMedia('(prefers-reduced-motion: reduce)')
let chefHome=false,chefMotion=false,chefEnglish=false,chefLastMove='',chefTaps=0,chefLastTap=-Infinity
let chefIdleTimer,chefPoseTimer,chefBubbleTimer,chefDragStart=null,chefDragged=false
function chefAct(move){
 clearTimeout(chefPoseTimer)
 chefLastMove=move
 setAnimation(move)
 // Unlike the one-shot studio scenes, waving loops until explicitly stopped.
 if(move==='wave')chefPoseTimer=setTimeout(()=>{
  if(state.animation==='wave'&&!dragging)setAnimation('idle')
 },2200)
}
function randomChefMove(){
 // Keep hand and face gestures in reduced motion, without jumping or spinning.
 const pool=chefMoves.filter(m=>m!==chefLastMove&&(!chefReduced.matches||!['jump','spin'].includes(m)))
 chefAct(pool[Math.floor(Math.random()*pool.length)])
}
function scheduleChefIdle(){
 clearTimeout(chefIdleTimer)
 if(chefHome&&chefMotion)chefIdleTimer=setTimeout(chefIdle,12000+Math.random()*12000)
}
function chefIdle(){
 if(chefHome&&chefMotion&&!document.hidden&&!dragging&&state.animation==='idle'&&
    !guestPlayers.length&&parent.document.getElementById('shade')?.hidden&&
    parent.document.getElementById('introLayer')?.hidden&&!parent.document.querySelector('#munDialog[open]')){
  randomChefMove()
 }
 scheduleChefIdle()
}
function pokeChef(){
 if(!chefHome||chefDragged)return
 const now=performance.now()
 chefTaps=now-chefLastTap>4500?1:chefTaps+1
 chefLastTap=now
 const line=chefTaps<=5?chefReplies[chefTaps-1]:
  chefTaps%2?['Mình méc Bác Gấu đó nha!','I’m telling Uncle Bear!']:['Để mình nấu ăn với chứ!','Let me cook!']
 if(chefMotion)randomChefMove()
 const bubble=$('chefQuip')
 const anchor=new DOMPoint(0,-194).matrixTransform($('catPlacement').getScreenCTM())
 bubble.textContent=line[chefEnglish?1:0]
 bubble.style.top=Math.max(8,anchor.y-bubble.offsetHeight-6)+'px'
 bubble.style.left=Math.min(innerWidth-bubble.offsetWidth/2-8,Math.max(bubble.offsetWidth/2+8,anchor.x))+'px'
 if(chefMotion&&!chefReduced.matches)bubble.animate([{scale:.8,opacity:.2},{scale:1.05},{scale:1,opacity:1}],{duration:240})
 clearTimeout(chefBubbleTimer)
 chefBubbleTimer=setTimeout(()=>bubble.textContent='',2600)
 parent.postMessage({sfx:'sfx_cat_chef_meow_happy'},'*')
 scheduleChefIdle()
}

addEventListener('load',()=>{
  drawWeather=()=>applyKitchenWeather(skyMode)
  applyKitchenWeather(skyMode)
  document.querySelector('[onclick="toggleWindow()"]')?.addEventListener('click',()=>{
   if(windowOpen&&chefHome)parent.postMessage({weatherInfo:true},'*')
  })
  const chef=$('catPlacement')
  $('phoneFrame').insertAdjacentHTML('beforeend','<output id="chefQuip" aria-live="polite"></output>')
  chef.style.touchAction='manipulation'
  // Keep a steady tap target behind the moving head, even mid-spin.
  const hit=document.createElementNS('http://www.w3.org/2000/svg','rect')
  for(const [name,value] of Object.entries({x:-42,y:-128,width:84,height:122,fill:'transparent'}))hit.setAttribute(name,value)
  chef.prepend(hit)
  const studioClick=chef.onclick
  let tapPointer=null
  chef.addEventListener('pointerdown',e=>{
   if(!chefHome||!e.isPrimary||e.button!==0)return
   tapPointer=e.pointerId
   chefDragged=false
   if(e.target!==$('cheekHit'))chef.setPointerCapture(e.pointerId)
   chefDragStart=e.target===$('cheekHit')?e.clientX:null
  },true)
  chef.addEventListener('pointermove',e=>{
   if(dragging&&chefDragStart!==null&&Math.abs(e.clientX-chefDragStart)>6)chefDragged=true
  })
  chef.onclick=e=>{
   if(!chefHome)return studioClick?.call(chef,e)
   if(!e.detail)pokeChef()
  }
  chef.addEventListener('pointercancel',()=>{tapPointer=null})
  chef.addEventListener('pointerup',e=>{
   if(e.pointerId!==tapPointer)return
   tapPointer=null
   pokeChef()
  })
  const send=route=>parent.postMessage({route},'*')
  for(const [id,key] of Object.entries({fridgeHotspot:'fridge',medicineSlot:'doctor',potHotspot:'orders'})){
    $(id).addEventListener('click',()=>setTimeout(()=>send(key),450))
  }
  addEventListener('message',e=>{
    if(e.source!==parent)return
    if(e.data.setWeather){applyKitchenWeather(e.data.setWeather);return}
    if(e.data.counterWaits){
      for(const wait of e.data.counterWaits){
        const actor=guestPlayers.find(a=>a.visitKey===wait.visitKey)
        if(actor)paintCounterWait(actor,wait)
      }
      return
    }
    if(e.data.serviceChange){changeGuests(e.data);return}
    if(!e.data.look)return
    const {outfit,headwear,fridge,chair,table,pot,motion,weather:wId}=e.data.look
    if(wId)applyKitchenWeather(wId)
    state.outfit=outfit
    state.prop=e.data.look.prop
    state.headwear=headwear
    for(const [key,id] of Object.entries(e.data.look)){
      if(key==='outfit')continue
      const item=collection[key]?.find(x=>x.id===id)
      if(item?.color)paintKitchen(key,item.color)
      else if(item)applyFurniture(key,item)
    }
    $('potHotspot').style.filter=pot==='blue'?'hue-rotate(175deg)':pot==='steel'?'grayscale(1)':''
    placeGuests(e.data.diners,motion)
    if(e.data.home)parent.postMessage({counterReady:true},'*')
    chefHome=e.data.home===true
    chefEnglish=e.data.english===true
    chefMotion=motion
    chefAct(motion?'wave':'idle')
    scheduleChefIdle()
    if(e.data.items){
      const thumbs=e.data.items.map(([key,id])=>{
        if(key==='prop')return '<svg viewBox="25 110 125 150">'+getPropSVG(id)+'</svg>'
        if(key==='headwear')return '<svg viewBox="'+(id==='glasses'?'92 97 136 72':'96 0 128 90')+'">'+getHeadwearSVG(id)+'</svg>'
        const entry=collection[key]?.find(x=>x.id===id)
        if(entry?.color)return '<div class="swatch" style="background:'+entry.color+'"></div>' 
        if(key==='pot')return '<svg viewBox="224 502 94 88" style="filter:'+(id==='blue'?'hue-rotate(175deg)':id==='steel'?'grayscale(1)':'none')+'">'+$('potHotspot').innerHTML+'</svg>'
        return itemPreview(key,{id})
      })
      parent.postMessage({thumbs},'*')
    }
    if(!motion)document.getAnimations().forEach(a=>a.pause())
  })
  parent.postMessage({ready:true},'*')
})

// Kitchen coordinates. The counter drawn after this layer hides the guests' feet.
const guestPlayers=[]
const guestPositions=[
 [],[[110,150]],[[110,150],[265,150]],
 [[100,132],[205,132],[305,132]],
 [[85,109],[165,109],[245,109],[325,109]]
]
function placeGuests(diners,motion){
  guestPlayers.splice(0).forEach(actor=>actor.player.destroy())
  const layer=$('waitingGuests')
  layer.replaceChildren()
  diners.forEach((diner,index)=>mountGuest(diner,guestPositions[diners.length][index],motion))
}
function paintCounterWait(actor,{left,tone,closed}){
    if(!actor.clock)return
    actor.clock.style.display=closed?'none':''
    const color=tone==='crit'?'#b72f26':tone==='warn'?'#98500b':'#23644c'
    actor.clock.setAttribute('color',color)
    actor.clock.querySelector('text').textContent=left+'s'
    actor.group.setAttribute('aria-label',actor.label+' · '+left+'s')
}
function mountGuest({id,visitKey=id,seat,name,dish,animation,left,tone,closed},[cx,width],motion){
    const layer=$('waitingGuests')
    const y=476-width*.68
    const group=document.createElementNS(layer.namespaceURI,'g')
    group.setAttribute('transform','translate('+(cx-width/2)+' '+y+')')
    group.setAttribute('role','button')
    group.setAttribute('tabindex','0')
    group.setAttribute('aria-label',name+' gọi '+dish)
    group.style.cursor='pointer'
    const title=document.createElementNS(layer.namespaceURI,'title')
    title.textContent=name+' · '+dish
    const host=document.createElementNS(layer.namespaceURI,'foreignObject')
    host.setAttribute('width',width)
    host.setAttribute('height',width)
    host.style.pointerEvents='none'
    const wrap=document.createElement('div')
    wrap.style.cssText='width:100%;height:100%;filter:drop-shadow(0 2px 1px #73441c30)'
    host.append(wrap)
    const hit=document.createElementNS(layer.namespaceURI,'rect')
    hit.setAttribute('x',width*.22)
    hit.setAttribute('y',width*.08)
    hit.setAttribute('width',width*.56)
    hit.setAttribute('height',width*.8)
    hit.setAttribute('fill','transparent')
    group.append(title,host,hit)
    layer.append(group)
    const open=()=>parent.postMessage({seat:+group.dataset.seat},'*')
    group.onclick=open
    group.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}}
    group.dataset.seat=seat
    const player=lottie.loadAnimation({container:wrap,renderer:'svg',animationData:animation,loop:true,autoplay:motion})
    const actor={id,visitKey,group,player,cx,width,size:width}
    if(Number.isFinite(left)){
      const clock=document.createElementNS(layer.namespaceURI,'g')
      clock.setAttribute('transform','translate('+width/2+' '+(width*.07-14)+') scale('+width/142+')')
      clock.innerHTML=`<rect x="-28" y="-13" width="56" height="26" rx="13" fill="currentColor" stroke="#fff8e4" stroke-width="2"/>
        <g fill="none" stroke="#fff8e4" stroke-width="1.8" stroke-linecap="round"><circle cx="-15" r="6"/><path d="M-15 -3V0L-12 2"/></g>
        <text x="8" y="5.5" text-anchor="middle" style="font: bold 16px Arial,sans-serif;fill:#fffdf3;font-variant-numeric:tabular-nums"></text>`
      group.append(clock)
      actor.clock=clock
      actor.label=group.getAttribute('aria-label')
      paintCounterWait(actor,{left,tone,closed})
    }
    guestPlayers.push(actor)
    return actor
}


// Keep the same Lottie players while the line advances. A new update
// starts from the last painted positions, even mid-stride.
let guestFrame=0
function changeGuests({diners,motion,serviceChange}){
 cancelAnimationFrame(guestFrame)
 const layer=$('waitingGuests')
 const moves=[]
 const plan=(actor,to,size,delay,exit=false)=>{
  const distance=Math.abs(to-actor.cx)
  const duration=motion&&distance>1?Math.min(1420,220+distance*3.1):0
  moves.push({actor,from:actor.cx,startSize:actor.size,to,size,delay:duration?delay:0,duration,exit,steps:Math.max(1,Math.round(distance/46))})
 }
 const remaining=new Map(guestPlayers.map(a=>[a.visitKey,a]))
 let arrivals=0
 diners.forEach((d,i)=>{
  const [x,width]=guestPositions[diners.length][i]
  const key=d.visitKey??d.id
  let actor=remaining.get(key)
  if(actor){
   remaining.delete(key)
   actor.group.dataset.seat=d.seat
   paintCounterWait(actor,d)
   plan(actor,x,width,i*65)
  }else{
   actor=mountGuest(d,[480,width],motion)
   plan(actor,x,width,arrivals++*370)
  }
 })
 let leaving=0
 for(const actor of remaining.values()){
  actor.clock?.remove()
  layer.prepend(actor.group)
  plan(actor,-90,actor.size,leaving++*120,true)
 }
 const start=performance.now()
 layer.style.pointerEvents='none'
 function frame(now){
  let busy=false
  for(const m of moves){
   const {actor,from,startSize,to,size,delay,duration,steps}=m
   const t=duration?Math.min(1,Math.max(0,(now-start-delay)/duration)):1
   const p=t*t*(3-2*t)
   actor.cx=from+(to-from)*p
   actor.size=startSize+(size-startSize)*p
   const phase=p*Math.PI*steps
   const lift=Math.abs(Math.sin(phase))*3.6
   const lean=Math.sign(to-from)*2.5*Math.sin(Math.PI*t)+1.4*Math.sin(phase*2)
   const w=actor.size
   actor.group.setAttribute('transform',`translate(${actor.cx-w/2} ${476-w*.68-lift}) scale(${w/actor.width}) rotate(${lean} ${actor.width/2} ${actor.width*.68})`)
   if(t<1)busy=true
  }
  if(busy){guestFrame=requestAnimationFrame(frame);return}
  for(const {actor,exit} of moves){
   if(!exit)continue
   actor.player.destroy()
   actor.group.remove()
   guestPlayers.splice(guestPlayers.indexOf(actor),1)
  }
  layer.style.pointerEvents=''
  parent.postMessage({serviceDone:serviceChange},'*')
 }
 frame(start)
}
