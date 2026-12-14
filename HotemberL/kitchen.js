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
}

addEventListener('load',()=>{
  drawWeather=()=>applyKitchenWeather(skyMode)
  applyKitchenWeather(skyMode)
  $('catPlacement').addEventListener('dblclick',()=>send('chef'))
  const send=route=>parent.postMessage({route},'*')
  for(const [id,key] of Object.entries({fridgeHotspot:'fridge',medicineSlot:'doctor',potHotspot:'orders'})){
    $(id).addEventListener('click',()=>setTimeout(()=>send(key),450))
  }
  addEventListener('message',e=>{
    if(e.source!==parent)return
    if(e.data.setWeather){applyKitchenWeather(e.data.setWeather);return}
    if(e.data.serviceChange){changeGuests(e.data);return}
    if(e.data.refreshGuests){
      placeGuests(e.data.diners,e.data.motion)
      return
    }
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
    setAnimation(motion?'wave':'idle')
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
function placeGuests(diners,motion){
  guestPlayers.splice(0).forEach(actor=>actor.player.destroy())
  const layer=$('waitingGuests')
  layer.replaceChildren()
  const positions=[
    [], [[263,164]],
    [[108,150],[263,164]],
    [[104,136],[207,141],[287,141]],
    [[104,126],[217,113],[277,114],[337,110]]
  ]
  diners.forEach((diner,index)=>mountGuest(diner,positions[diners.length][index],motion))
}
function mountGuest({seat,name,dish,animation},[cx,width],motion){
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
    const actor={group,player,cx,width,y}
    guestPlayers.push(actor)
    return actor
}


// Animate in viewBox units so that the fridge and counter occlude the walk.
function walkGuest(actor,entering){
  const {group,cx,width,y}=actor
  const from=entering?450:cx, to=entering?cx:-55
  const duration=850+Math.abs(to-from)*3.2
  const steps=Math.round(duration/315)
  return new Promise(resolve=>{
    const start=performance.now()
    function frame(now){
      const t=Math.min(1,Math.max(0,(now-start)/duration))
      const progress=t*t*(3-2*t)
      const phase=progress*Math.PI*steps
      const x=from+(to-from)*progress
      const lift=Math.abs(Math.sin(phase))*4
      const lean=-4*Math.sin(Math.PI*t)+2*Math.sin(phase*2)
      group.setAttribute('transform',`translate(${x-width/2} ${y-lift}) rotate(${lean} ${width/2} ${width*.68})`)
      if(t<1)requestAnimationFrame(frame)
      else resolve()
    }
    frame(start)
  })
}
async function changeGuests({diners,leaving,motion,serviceChange}){
  const layer=$('waitingGuests')
  const keep=new Set(diners.map(d=>d.seat))
  const survivor=diners.length===1&&leaving.length===1&&leaving[0]===0
    ?guestPlayers.find(a=>a.group.dataset.seat==='1'):null
  const exiting=guestPlayers.filter(a=>a!==survivor&&(leaving.includes(+a.group.dataset.seat)||!keep.has(+a.group.dataset.seat)))
  await Promise.all(exiting.map(async actor=>{
    layer.prepend(actor.group)
    if(motion)await walkGuest(actor,false)
    actor.player.destroy()
    actor.group.remove()
    guestPlayers.splice(guestPlayers.indexOf(actor),1)
  }))
  if(survivor)survivor.group.dataset.seat=0
  for(const d of diners){
    if(guestPlayers.some(a=>+a.group.dataset.seat===d.seat))continue
    const actor=mountGuest(d,d.side==='left'?[108,150]:[263,164],motion)
    layer.prepend(actor.group)
    if(motion)await walkGuest(actor,true)
  }
  parent.postMessage({serviceDone:serviceChange},'*')
}
