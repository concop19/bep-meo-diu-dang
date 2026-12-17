// =========================================================================
// 60FPS HIERARCHICAL SKELETAL ANIMATION ENGINE FOR BEAR SHOPKEEPER & CAT
// Matches files/studio/cat/animation.js smoothness, blink, lerp & expressions
// =========================================================================

let bearRaf=0,bearLastTs=0,bearTime=0,bearBlinkT=0
let bearAnim='wave',bearAnimUntil=0,bearClickBounce=0,bearFaceKey='',catFaceKey=''
let bearPose={rootY:0,rootRot:0,bodySx:1,bodySy:1,headRot:0,headY:0,earL:0,earR:0,armL:0,armR:0,glassY:0}
let bearLine=''

const BEAR_LINES={
 wave:[
  ['Chào Chủ Quán! Hôm nay cá tươi ngon lắm!','Welcome Chef! Fresh catch is in today!'],
  ['Ghé sạp bác Gấu chọn đồ ngon nhé!','Pick the freshest ingredients right here!'],
  ['Sáng sớm sạp bác vừa nhập rau củ giòn ngọt!','Crisp morning veggies just arrived!']
 ],
 pack:[
  ['Hàng tươi chuẩn vị! Bác gói ngay vào giỏ nhé!','Top quality! Packing right into your basket!'],
  ['Chọn khéo quá, nấu món nào cũng thơm lừng!','Great pick — your guests will love it!'],
  ['Bác cân đủ gram chuẩn không thiếu một lạng!','Weighed to perfection, every single gram!']
 ],
 deal:[
  ['Ồ, có mã giảm giá! Bác tính giá hời liền!','Ooh, a discount pass! Special price for you!'],
  ['Voucher xịn quá, hôm nay mua sỉ lời to nhé!','Awesome voucher! Big savings at my stall!']
 ],
 cheer:[
  ['Cảm ơn cháu! Chúc quán hôm nay đắt khách!','Thank you! Wishing you a bustling shift!'],
  ['Đã đóng gói cẩn thận — cất vào tủ lạnh thôi!','All packed & chilled — straight to your fridge!']
 ],
 worry:[
  ['Ôi tủ lạnh sắp chật rồi, nâng cấp tủ thêm chỗ nhé!','Oh my, fridge is almost full — time to upgrade!'],
  ['Chưa đủ Cá rồi cháu ơi, qua cầu 3D kiếm thêm nhé!','Short on Fish! Try the 3D River Run for bonus Fish!']
 ],
 tap:[
  ['Hì hì, nhột bác quá! Cháu cần mua gì nào?','Hehe, that tickles! What can I get you?'],
  ['Kính bác vừa lau sáng bóng để chọn cá tươi đó!','Just polished my glasses to pick the best fish!'],
  ['Khách khen quán cháu suốt đó, cố lên nha!','Everyone in town raves about your cat diner!']
 ]
}

function getBearFaceSVG(expr,isBlinking){
 // Soft warm brown brows, expressive eyes & cozy bear smile
 const brows=expr==='worry'
  ? `<path d="M 118 93 Q 128 89 138 96" fill="none" stroke="#5A3016" stroke-width="3.2" stroke-linecap="round"/>
     <path d="M 202 93 Q 192 89 182 96" fill="none" stroke="#5A3016" stroke-width="3.2" stroke-linecap="round"/>`
  : expr==='deal'
  ? `<path d="M 118 92 Q 130 85 141 91" fill="none" stroke="#5A3016" stroke-width="3.4" stroke-linecap="round"/>
     <path d="M 179 91 Q 190 88 202 93" fill="none" stroke="#5A3016" stroke-width="3.4" stroke-linecap="round"/>`
  : `<path d="M 119 91 Q 131 85 141 90" fill="none" stroke="#5A3016" stroke-width="3.2" stroke-linecap="round"/>
     <path d="M 179 90 Q 189 85 201 91" fill="none" stroke="#5A3016" stroke-width="3.2" stroke-linecap="round"/>`

 let eyes=''
 if(isBlinking||expr==='joy'||expr==='wave'||expr==='cheer'){
  eyes=`<path d="M 121 109 Q 131 100 141 109" fill="none" stroke="#3D2111" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M 179 109 Q 189 100 199 109" fill="none" stroke="#3D2111" stroke-width="3.8" stroke-linecap="round"/>`
 }else if(expr==='deal'){
  eyes=`<ellipse cx="131" cy="108" rx="6.2" ry="6.8" fill="#3D2111"/>
        <circle cx="128.5" cy="105.5" r="2.5" fill="#FFFFFF"/>
        <circle cx="133.5" cy="110.5" r="1.2" fill="#FFFFFF"/>
        <path d="M 179 108 Q 189 100 199 108" fill="none" stroke="#3D2111" stroke-width="3.8" stroke-linecap="round"/>`
 }else{
  eyes=`<ellipse cx="131" cy="108" rx="6.2" ry="6.8" fill="#3D2111"/>
        <circle cx="128.5" cy="105.5" r="2.5" fill="#FFFFFF"/>
        <circle cx="133.5" cy="110.5" r="1.2" fill="#FFFFFF"/>
        <ellipse cx="189" cy="108" rx="6.2" ry="6.8" fill="#3D2111"/>
        <circle cx="186.5" cy="105.5" r="2.5" fill="#FFFFFF"/>
        <circle cx="191.5" cy="110.5" r="1.2" fill="#FFFFFF"/>`
 }

 let mouth=''
 if(expr==='joy'||expr==='wave'||expr==='cheer'){
  mouth=`<path d="M 160 125 V 131" stroke="#4D2A16" stroke-width="2.6" stroke-linecap="round"/>
         <path d="M 146 131 Q 160 146 174 131 Z" fill="#C95954"/>
         <path d="M 152 137 Q 160 133 168 137 Q 160 143 152 137 Z" fill="#F2958B"/>
         <path d="M 145 130 Q 152 135 160 131 Q 168 135 175 130" fill="none" stroke="#4D2A16" stroke-width="2.6" stroke-linecap="round"/>`
 }else if(expr==='worry'){
  mouth=`<path d="M 160 125 V 131" stroke="#4D2A16" stroke-width="2.4" stroke-linecap="round"/>
         <path d="M 150 137 Q 160 131 170 137" fill="none" stroke="#4D2A16" stroke-width="2.6" stroke-linecap="round"/>`
 }else if(expr==='deal'){
  mouth=`<path d="M 160 125 V 131" stroke="#4D2A16" stroke-width="2.4" stroke-linecap="round"/>
         <path d="M 147 132 Q 160 141 175 129" fill="none" stroke="#4D2A16" stroke-width="2.8" stroke-linecap="round"/>`
 }else{
  mouth=`<path d="M 160 125 V 131" stroke="#4D2A16" stroke-width="2.5" stroke-linecap="round"/>
         <path d="M 148 131 Q 154 137 160 131 Q 166 137 172 131" fill="none" stroke="#4D2A16" stroke-width="2.6" stroke-linecap="round"/>`
 }
 return brows+eyes+mouth
}

function setBearAnim(anim,customLine=''){
 bearAnim=anim||'idle'
 const dur={wave:2.6,pack:1.6,deal:2.6,cheer:2.8,worry:2.4}[bearAnim]||0
 bearAnimUntil=dur?bearTime+dur:0
 if(anim!=='idle')bearClickBounce=1
 const pool=BEAR_LINES[anim]||BEAR_LINES.wave
 const picked=customLine||tr(...pool[Math.floor(Math.random()*pool.length)])
 bearLine=picked
 const sp=$('bearSpeech')
 if(sp){
  sp.textContent=picked
  sp.classList.remove('pop')
  void sp.offsetWidth
  sp.classList.add('pop')
 }
}

function tapBear(){
 const list=BEAR_LINES.tap
 setBearAnim('wave',tr(...list[Math.floor(Math.random()*list.length)]))
 AudioEngine?.play('sfx_bear_shopkeeper_greet',{volume:0.85,jitter:0.03})
}

function computeBearTarget(anim,t){
 const tg={rootY:0,rootRot:0,bodySx:1,bodySy:1,headRot:0,headY:0,earL:0,earR:0,armL:0,armR:0,glassY:0}
 if(anim==='idle'){
  const b=Math.sin(t*2.0)
  tg.bodySy=1+b*0.024
  tg.bodySx=1-b*0.014
  tg.headY=-b*2.6
  tg.headRot=Math.sin(t*1.05)*2.6
  tg.earL=Math.sin(t*2.1)*3.5
  tg.earR=-Math.sin(t*2.1)*3.5
  tg.armL=Math.sin(t*2.0)*3.5
  tg.armR=-Math.sin(t*2.0)*3.5
 }else if(anim==='wave'){
  const hop=Math.abs(Math.sin(t*5.0))
  tg.rootY=-hop*11
  tg.rootRot=Math.sin(t*5.0)*2.5
  tg.headRot=-5+Math.sin(t*5.0)*4.5
  tg.headY=-hop*3
  tg.earL=-6-hop*5
  tg.earR=6+hop*5
  tg.armR=-105+Math.sin(t*11)*29
  tg.armL=10+hop*8
 }else if(anim==='pack'){
  const p=Math.sin(t*9.5)
  tg.rootY=-Math.abs(p)*6
  tg.bodySy=1+Math.abs(p)*0.03
  tg.headRot=p*6
  tg.headY=2-Math.abs(p)*3
  tg.armL=-24+p*18
  tg.armR=24-p*18
  tg.earL=p*4
  tg.earR=-p*4
 }else if(anim==='deal'){
  const d=Math.sin(t*3.2)
  tg.headRot=5+d*2.5
  tg.headY=-2+d*1.5
  tg.armL=118+Math.sin(t*6.4)*8
  tg.armR=-12
  tg.glassY=-2.5+Math.sin(t*6.4)*1.2
  tg.earR=7
 }else if(anim==='cheer'){
  const hop=Math.abs(Math.sin(t*6.2))
  tg.rootY=-hop*16
  tg.bodySy=1+hop*0.045
  tg.bodySx=1-hop*0.025
  tg.headRot=Math.sin(t*6.2)*5.5
  tg.armL=122+Math.sin(t*12.4)*16
  tg.armR=-122-Math.sin(t*12.4)*16
  tg.earL=-8-hop*4
  tg.earR=8+hop*4
 }else if(anim==='worry'){
  const w=Math.sin(t*3.6)
  tg.rootY=3
  tg.headRot=-7+w*3.5
  tg.headY=4
  tg.earL=13
  tg.earR=-13
  tg.armL=92+w*7
  tg.armR=-8
 }
 if(bearClickBounce>0.01){
  tg.rootY-=Math.sin(bearClickBounce*Math.PI)*12
 }
 return tg
}

function paintMarketFrame(ts){
 if(route!=='market'||!$('bearRig')){stopMarketStage();return}
 if(!bearLastTs)bearLastTs=ts
 const dt=Math.min(0.05,(ts-bearLastTs)/1000)
 bearLastTs=ts

 const moving=db.settings.motion!==false&&!bearReduced.matches
 if(moving){
  bearTime+=dt
  bearBlinkT+=dt
  if(bearClickBounce>0)bearClickBounce=Math.max(0,bearClickBounce-dt*2.8)
  if(bearAnimUntil&&bearTime>=bearAnimUntil){bearAnim='idle';bearAnimUntil=0}
 }

 const tg=computeBearTarget(moving?bearAnim:'idle',bearTime)
 const k=moving?Math.min(1,dt*10):1
 for(const key in bearPose)bearPose[key]=bearPose[key]+(tg[key]-bearPose[key])*k

 const rig=$('bearRig')
 const setT=(id,val)=>{const el=rig.querySelector('#'+id);if(el)el.setAttribute('transform',val)}
 setT('bear-root',`translate(0,${bearPose.rootY.toFixed(2)}) rotate(${bearPose.rootRot.toFixed(2)},160,240)`)
 setT('bear-body',`translate(160,256) scale(${bearPose.bodySx.toFixed(4)},${bearPose.bodySy.toFixed(4)}) translate(-160,-256)`)
 setT('bear-head',`translate(0,${bearPose.headY.toFixed(2)}) rotate(${bearPose.headRot.toFixed(2)},160,152)`)
 setT('bear-ear-l',`rotate(${bearPose.earL.toFixed(2)},104,64)`)
 setT('bear-ear-r',`rotate(${bearPose.earR.toFixed(2)},216,64)`)
 setT('bear-arm-l',`rotate(${bearPose.armL.toFixed(2)},108,178)`)
 setT('bear-arm-r',`rotate(${bearPose.armR.toFixed(2)},212,178)`)
 setT('bear-glasses',`translate(0,${bearPose.glassY.toFixed(2)})`)

 // Auto-blink every ~3.4s
 const bc=bearBlinkT%3.6
 const isBlink=moving&&bc>3.42&&bc<3.57
 const expr=bearAnim==='idle'?'calm':bearAnim==='pack'?'joy':bearAnim
 const fKey=expr+'|'+(isBlink?1:0)
 if(fKey!==bearFaceKey){
  bearFaceKey=fKey
  const faceEl=rig.querySelector('#bear-face')
  if(faceEl)faceEl.innerHTML=getBearFaceSVG(expr,isBlink)
 }

 // Glasses glint on 'deal' (and subtle shimmer periodically)
 const glint=rig.querySelector('#bear-glass-glint')
 if(glint){
  const showGlint=bearAnim==='deal'||(moving&&(bearTime%6.5)>6.0)
  glint.setAttribute('opacity',showGlint?'0.9':'0')
  if(showGlint){
   const prog=bearAnim==='deal'?((bearTime*2.1)%1):((bearTime%6.5)-6.0)/0.5
   const dx=-18+prog*44
   const gl=rig.querySelector('#bear-glint-l'),gr=rig.querySelector('#bear-glint-r')
   if(gl)gl.setAttribute('x',(112+dx).toFixed(1))
   if(gr)gr.setAttribute('x',(170+dx).toFixed(1))
  }
 }

 // Sparkles / Hearts VFX on wave, pack, cheer
 const vfx=rig.querySelector('#bear-vfx')
 if(vfx){
  const activeVfx=bearAnim==='wave'||bearAnim==='cheer'||bearAnim==='deal'
  vfx.setAttribute('opacity',activeVfx?'0.95':'0')
  if(activeVfx){
   const pulse=0.82+Math.sin(bearTime*9)*0.22
   const lift=Math.sin(bearTime*5)*5
   vfx.setAttribute('transform',`translate(0,${(-lift).toFixed(1)})`)
   const s1=rig.querySelector('#bv-star1'),s2=rig.querySelector('#bv-star2'),ht=rig.querySelector('#bv-heart')
   if(s1)s1.setAttribute('transform',`translate(62,84) scale(${pulse.toFixed(2)}) translate(-62,-84)`)
   if(s2)s2.setAttribute('transform',`translate(256,74) scale(${(1.6-pulse).toFixed(2)}) translate(-256,-74)`)
   if(ht)ht.setAttribute('opacity',bearAnim==='cheer'?'1':'0')
  }
 }

 // Synchronize Left-Side Chef Cat (mascot('market')) 60fps breathing, tail wag & cheer!
 const catWrap=$('marketCat')
 const catPet=catWrap?.querySelector('[data-rig]')
 if(catPet){
  const p=catPet.dataset.rig
  const cBob=bearAnim==='cheer'?Math.abs(Math.sin(bearTime*6.2))*13:bearAnim==='pack'?Math.abs(Math.sin(bearTime*8))*6:Math.sin(bearTime*2.3)*2.2
  const cTail=Math.sin(bearTime*(bearAnim==='cheer'?11:3.1))*(bearAnim==='cheer'?16:9)
  const cHead=Math.sin(bearTime*1.4)*3+(bearAnim==='pack'?4:0)
  const cArmR=bearAnim==='cheer'?(-115+Math.sin(bearTime*12)*18):(-12+Math.sin(bearTime*2.3)*6)
  const setC=(id,val)=>{const el=document.getElementById(p+id);if(el)el.setAttribute('transform',val)}
  setC('rig-root',`translate(0,${(-cBob).toFixed(2)})`)
  setC('rig-head',`rotate(${cHead.toFixed(2)},160,180)`)
  setC('rig-tail',`rotate(${cTail.toFixed(2)},194,242)`)
  setC('rig-arm-r',`rotate(${cArmR.toFixed(2)},200,192)`)
  const cBlink=moving&&((bearBlinkT+1.7)%3.8)>3.64
  const cExpr=bearAnim==='worry'?'worried':(bearAnim==='cheer'||bearAnim==='deal'||bearAnim==='wave'?'joy':'happy')
  const cfKey=cExpr+'|'+(cBlink?1:0)
  if(cfKey!==catFaceKey){
   catFaceKey=cfKey
   const fEl=document.getElementById(p+'layer-z2')
   if(fEl)fEl.innerHTML=mascot.face(cExpr,cBlink,p)
  }
 }

 bearRaf=requestAnimationFrame(paintMarketFrame)
}

const bearReduced=matchMedia('(prefers-reduced-motion: reduce)')
let marketTicker=0
function mountMarketStage(){
 const entering=!bearRaf
 stopMarketStage()
 if(route!=='market'||!$('bearRig'))return
 bearLastTs=0;bearFaceKey='';catFaceKey=''
 if(entering){
  bearTime=0;bearBlinkT=0
  $('bearRig').classList.add('welcomeBear')
  setBearAnim('wave',hasMarketPass()?tr('Chào cháu! Hôm nay nấu món gì nào?','Welcome! What’s cooking today?'):tr('Qua sông để mua hàng nhé cháu!','Cross the river to start shopping!'))
  AudioEngine.play('sfx_bear_shopkeeper_greet',{volume:.65})
 }
 bearRaf=requestAnimationFrame(paintMarketFrame)
 let open=hasMarketPass()
 marketTicker=setInterval(()=>{
  if(!$('marketClock'))return
  $('marketClock').textContent=marketTime()
  if(open!==hasMarketPass()){
   open=hasMarketPass()
   refreshMarketCart()
   if(!open)setBearAnim('worry',tr('Hết giờ rồi! Qua sông để mua tiếp nhé.','Time’s up! Cross again to keep shopping.'))
  }
 },1000)
}

function stopMarketStage(){
 clearInterval(marketTicker)
 if(bearRaf){cancelAnimationFrame(bearRaf);bearRaf=0}
}
