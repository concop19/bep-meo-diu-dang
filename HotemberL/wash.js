const washLevel=()=>db.washLevel||0
const washCosts=[40,80,130,200]
const washLimit=w=>w.n?30+12*w.n+6*(w.tables.length-1):20
const washLeft=w=>washLimit(w)-(w.started?(Date.now()-w.started)/1000:0)
const washNear=(a,b,r)=>Math.hypot(a.x-b.x,a.y-b.y)<=r
function washShop(){
 const level=washLevel(),cost=washCosts
 const items=[
  ['sponge',tr('Bọt biển chân mèo','Paw sponge'),tr('Chà rộng hơn 50%','50% wider strokes')],
  ['lemon',tr('Chanh & sả','Lemongrass'),tr('Tẩy dầu nhanh gấp đôi','Double degreasing speed')],
  ['rack',tr('Kệ úp lớn','Wide rack'),tr('Vùng thả rộng hơn','Larger drop area')],
  ['tap',tr('Vòi tăng áp','Power tap'),tr('Xả nhanh gấp đôi','Twice as fast')]
 ]
 show(tr('Dụng cụ vệ sinh','Cleaning tools'),`<div class="washTools"><b>${db.currencies.fish} 🐟</b>${items.map(([id,name,hint],i)=>`<div>${washIcon(id)}<span><b>${name}</b><small>${hint}</small></span>${i===level?btn(cost[i]+' 🐟',`buyWash(${i})`,'chip on'):i<level?'✓':cost[i]+' 🐟'}</div>`).join('')}</div>`+(db.wash?btn(tr('Dọn quán','Clean up'),'openWash()','cta'):''))
}
function buyWash(i){
 if(i!==washLevel()||i>=4||!canUpgrade())return
 if(!pay(washCosts[i],'fish',tr('Dụng cụ vệ sinh','Cleaning tools')))return
 db.washLevel=i+1
 save();render(true);washShop()
}
function openWash(mode){
 let w=db.wash
 if(!w)return
 if(!w.tables)w=upgradeWash(w)
 scrubInit(w)
 if(munPending())return munOpen()
 if(!w.mode&&!mode){
  const info=w.n?w.n+tr(' tô cần rửa',' bowls to wash'):tr('Chỉ gom rác và lau quầy','Trash and counter only')
  return show(tr('Dọn quán','Clean up'),`<div class="washIntro"><div>${washIcon(w.n?'bowl':'bin')}${washIcon(w.n?'sponge':'paper')}${washIcon('cloth')}</div><h3>${info}</h3><small>${tr('Dọn sạch để mở ca tiếp theo','Clean up before opening again')}</small></div>`+
   btn(tr('Chill · Không giới hạn','Chill · No timer'),"openWash('chill')",'cta')+
   btn(tr('Giờ cao điểm','Rush hour')+' · '+washLimit(w)+'s · ×2 🐟',"openWash('rush')",'line')+
   btn(tr('Nâng cấp dụng cụ','Upgrade tools'),'washShop()','line'))
 }
 if(!w.mode){w.mode=mode;save()}
 show(tr('Dọn quán','Clean up'),`<section id="washGame">
 <div class="washTop"><button onclick="closeSheet()" aria-label="${tr('Tạm dừng','Leave')}">‹</button><b id="washStep"></b><span id="washClock"></span></div>
 <div id="washTrail"></div>
 <div id="washCoach"><div>${washSprites.cat()}</div><b id="washHint"></b></div>
 <svg id="washScene" viewBox="0 0 340 420" xmlns="http://www.w3.org/2000/svg">${washDefs()}<g id="wcBackdrop"></g><g id="washPlay"></g><g id="washCursor" pointer-events="none"></g><g id="washFx" pointer-events="none"></g></svg>
 <div id="washTools"></div></section>`)
 AudioEngine.syncScene()
 mountWash(w)
}
function washSound(kind){
 if(!db.settings.sound)return
 const c=AudioEngine.washContext()
 if(!c)return
 const g=c.createGain(),t=c.currentTime,water=kind==='water',d=water?(washLevel()>=4?.42:.84):.13
 let src
 if(water){
  src=c.createBufferSource()
  const buf=c.createBuffer(1,Math.ceil(c.sampleRate*d),c.sampleRate),a=buf.getChannelData(0)
  for(let i=1;i<a.length;i++)a[i]=a[i-1]*.74+(Math.random()-.5)*.44
  src.buffer=buf
 }else{
  src=c.createOscillator()
  const f=kind==='shine'?880:kind==='wipe'?520:295
  src.frequency.setValueAtTime(f,t);src.frequency.exponentialRampToValueAtTime(f*(kind==='wipe'?.6:1.8),t+d)
 }
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(water?.24:.042,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+d)
 src.connect(g);g.connect(c.destination);src.start();src.stop(t+d)
}
function washPayout(w){
 if(db.wash!==w)return
 const doubled=w.mode==='rush'&&washLeft(w)>=0
 const fish=Math.min(14,2+w.n)*(doubled?2:1)
 delete db.wash
 db.cleanNext=true
 db.lastWash={score:100,fish,combo:w.combo,n:w.n}
 earnCurrency('fish',fish,tr('Dọn quán','Clean up'));earnXP(2);save()
 return {fish,doubled}
}
function washFinish(w){
 if(db.wash!==w||!(w.stage==='dry'&&Date.now()>=w.dryUntil||!w.n&&w.stage==='soapTable'&&washCovered(w)))return
 const {fish,doubled}=washPayout(w)
 go('home')
 washSound('shine')
 show(tr('Quán sạch tinh!','Spotless!'),`<div class="washIntro" id="washPrize"><div>${washIcon('star')}${washIcon(w.n?'bowl':'cloth')}${washIcon('star')}</div><h3>${tr('Vệ sinh','Cleanliness')} 100 / 100 · ♥ ♥ ♥</h3>
 <b>+${fish} 🐟 ${doubled?'(×2)':''} · +2 EXP</b>
 <p>${w.combo?'Combo ×'+w.combo+' · +'+10*(w.combo-1)+tr(' điểm',' pts'):''}</p><small>${tr('Ca tới','Next shift')} +5% tip · +5% VIP</small></div>`+btn(tr('Về gian bếp','Back to kitchen'),'closeSheet()','cta'))
}

function wcRandom(a,b){return a+Math.random()*(b-a)}
function wcShuffle(list){
 for(let i=list.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[list[i],list[j]]=[list[j],list[i]]
 }
 return list
}
function newWash(n,used={}){
 const tables=Object.entries(used).map(([id,count])=>({id:+id,count}))
 const missing=n-tables.reduce((s,t)=>s+t.count,0)
 if(missing>0||!n)tables.push({id:tables.length,count:missing})
 const w={n,tables,ti:0,mode:'',started:0,done:0,cold:0,combo:0,wet:[],dust:[],marks:[],tap:false}
 wcSetTable(w)
 return w
}
function upgradeWash(old){
 const w=newWash(old.n)
 Object.assign(w,{started:old.started,mode:old.mode,combo:old.combo,done:old.done})
 if(old.stage!=='sort'&&old.n){
  if(w.done>=w.n)w.stage='cold'
  else w.stage='take'
 }
 db.wash=w;save()
 return w
}
function wcSetTable(w){
 const t=w.tables[w.ti],slots=wcShuffle(Array.from({length:9},(_,i)=>({x:68+i%3*102+wcRandom(-11,11),y:78+Math.floor(i/3)*83+wcRandom(-7,7)})))
 w.stage='sort';w.marks=[];w.collected=0;w.refuse=0;w.gloss=[];w.wearVersion=1
 const amount=Math.min(6,t.count)
 // Store references only. Tableware and litter are sampled without replacement.
 const take=kind=>wcShuffle(Object.keys(tableArt).filter(key=>key.startsWith(kind+'-')))
 const bowls=take('bowl'),plates=take('plate'),scraps=take('scrap')
 const offset=Math.random()<.5?1:0
 const dishes=Array.from({length:t.count},(_,i)=>{
  const pool=(i+offset)%2?plates:bowls
  return pool.pop()||take((i+offset)%2?'plate':'bowl')[0]
 })
 w.reserve=dishes.splice(amount)
 w.extra=w.reserve.length
 w.basketArt=[[],[]]
 const cutlery=w.n?wcShuffle(['spoon','chopsticks']).slice(0,Math.min(amount,7-amount)).map(k=>take(k)[0]):[]
 const objects=[...dishes,...cutlery,...scraps.slice(0,w.n?2:3)]
 w.items=objects.map((art,i)=>{
  const kind=art.split('-')[0]
  const dish=kind!=='scrap',utensil=kind==='spoon'||kind==='chopsticks'
  const tilt=utensil?20:dish?8:25
  return {...slots[i],id:i,angle:wcRandom(-tilt,tilt),count:1,dish,utensil,kind,art}
 })
 w.spots=slots.slice(0,w.n?3:2).map(p=>[p.x,p.y,37,24])
 w.soil=scrubTypes(w)
}
function wcSetFloor(w){
 w.stage='sweep'
 const slots=wcShuffle([0,1,2,3,4,5,6,7,8]).map(i=>[66+104*(i%3)+wcRandom(-14,14),139+90*Math.floor(i/3)+wcRandom(-15,15)])
 w.spots=slots.slice(0,4).map(([x,y])=>[x,y,39,25])
 w.soil=scrubTypes(w)
 w.dust=slots.slice(4).map(([x,y],id)=>({x,y,id}))
}
const wcPhases=[['sort','cloth','soapTable'],['take','soap','scrub','rinse','rack','cold','coldRack'],['sweep','mop','fan','dry']]
function wcDots(w){
 const dots=[]
 for(const [k,[x,y,a,b]] of w.spots.entries()){
  for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)
   if((i/3)**2+(j/2)**2<=1)dots.push({x:x+i*a/3,y:y+j*b/2,k})
 }
 return dots
}
function wcGuide(w){
 return {
  sort:tr(w.n?'Chén đĩa, muỗng đũa vào rổ xanh, rác vào rổ đỏ nhé!':'Gom rác vào rổ đỏ nhé!',w.n?'Dishes in green, scraps in red!':'Drag scraps to the red basket'),
  cloth:tr('Lau qua lại 2 lượt trên vết nước lèo','Wipe the broth twice'),
  soapTable:tr('Chà mỡ và vết khô đến khi đủ chấm','Scrub the grease with the soapy pad'),
  take:tr('Kéo một chiếc từ chồng bẩn vào bồn','Drag a dirty dish into the sink'),
  soap:tr('Nhấn chai nước rửa để tạo bọt','Press the soap bottle'),
  scrub:tr('Chà qua lại bằng bọt biển cho đủ chấm','Scrub dirty spots with the sponge'),
  rinse:w.tap?tr('Đưa bát đĩa dưới vòi cho hết bọt','Hold the dish under the tap'):tr('Bấm vòi nước để xả bọt','Turn on the faucet'),
  rack:tr('Kéo lên giá bên phải để chờ tráng','Set the dish on the right rack'),
  cold:w.tap?tr('Kéo từng chiếc bên phải qua nước lạnh','Rinse each dish from the right in cold water'):tr('Bấm mở nước lạnh để tráng lại','Tap to start the cold rinse'),
  coldRack:tr('Úp lên kệ sạch phía trái nhé!','Place it on the left rack'),
  sweep:tr('Dùng chổi đẩy bụi ra cửa phía dưới','Sweep the dust out through the lower door'),
  mop:tr('Lau qua lại cho từng vết sáng lên','Use the mop on each stain'),
  fan:tr('Bật quạt cho sàn khô nhé!','Switch on the fan to dry the floor'),
  dry:tr('Đợi sàn khô rồi mình mở cửa nhé','Let the floor dry before reopening')
 }[w.stage]
}
const wcDryMs=8000
function mountWash(w){
 const svg=$('washScene'),play=$('washPlay'),cursor=$('washCursor'),clock=$('washClock')
 const alive=()=>svg.isConnected&&db.wash===w
 let drag=null,selected='',lastSound=0,drawFrame=0,updateWear,flowFrame,blink=0
 function sparkle(x,y){
  const fx=$('washFx')
  fx.innerHTML=washProp('star',x,y,1.3)+washProp('star',x+22,y-15,.65)+washProp('star',x-19,y+10,.5)
  clearTimeout(blink);blink=setTimeout(()=>fx.replaceChildren(),440)
 }
 function toolFor(){
  return {cloth:'cloth',soapTable:'sponge',scrub:'sponge',sweep:'broom',mop:'mop'}[w.stage]
 }
 function paint(){
  const phase=wcPhases.findIndex(list=>list.includes(w.stage))
  const cold=['cold','coldRack'].includes(w.stage)
  const backdrop=$('wcBackdrop')
  if(+backdrop.dataset.phase!==phase){backdrop.innerHTML=wcSurround(phase);backdrop.dataset.phase=phase}
  const names=[tr('Dọn bàn','Tables'),tr('Rửa chén','Wash'),tr('Lau nhà','Floor')]
  $('washStep').textContent=[w.n?names[0]+' '+(w.ti+1)+' / '+w.tables.length:tr('Lau quầy','Counter'),(cold?tr('Tráng lạnh','Cold rinse'):names[1])+' '+(cold?w.cold:w.done)+' / '+w.n,names[2]+' · '+w.dust.length][phase]
  if(phase===2&&!w.dust.length)$('washStep').textContent=names[2]
  $('washTrail').innerHTML=(w.n?names:[tr('Dọn quầy','Counter')]).map((s,i)=>`<span class="${i===phase?'here':i<phase?'past':''}">${i<phase?'✓':i+1} · ${s}</span>`).join('')
  $('washHint').textContent=wcGuide(w)
  play.innerHTML=phase===0?wcTable(w):phase===1?wcSink(w):wcFloor(w)
  const wear=play.querySelector('#wcWear')
  updateWear=wear?mountScrub(w,wear):null
  const labels={cloth:tr('Khăn lau','Cloth'),sponge:tr('Bọt biển','Sponge'),broom:tr('Chổi quét','Broom'),mop:tr('Cây lau','Mop'),fan:tr('Quạt','Fan'),lemon:tr('Xà phòng','Soap'),tap:tr('Vòi nước','Tap'),rack:tr('Kệ úp','Rack'),bowl:tr('Bát đĩa','Dishes'),trash:tr('Rác','Scraps')}
  const tools=phase===0?(w.stage==='sort'?w.n?['trash','bowl']:['trash']:['cloth','sponge']):phase===1?['bowl','lemon','sponge','tap','rack']:['broom','mop','fan']
  const active=toolFor()||({soap:'lemon',fan:'fan',dry:'fan',take:'bowl',rinse:w.tap?'bowl':'tap',cold:w.tap?'bowl':'tap',rack:'rack',coldRack:'rack'}[w.stage])
  const toolArt=id=>{
   if(w.stage==='sort'){
    const art=id==='trash'?'scrap-xuong-ca':'bowl-tam-the'
    return `<svg viewBox="0 0 144 112">${wcIllustration(art,72,56,144)}</svg>`
   }
   return washSprites[id]?washSprites[id](id==='fan'?w.stage==='dry':'dirty'):washIcon(id)
  }
  $('washTools').innerHTML=tools.map(id=>`<button data-tool="${id}" class="${id===active?'wcReady':''} ${selected===id?'wcChosen':''}" ${id!==active&&!(id==='tap'&&['cold','rinse'].includes(w.stage))?'disabled':''}>${toolArt(id)}<span>${labels[id]}</span></button>`).join('')
  if(w.stage==='dry')updateDry()
 }
 function updateDry(){
  const remaining=Math.max(0,w.dryUntil-Date.now())
  $('wcWet').style.opacity=remaining/wcDryMs
  $('washStep').textContent=tr('Hong khô · ','Drying · ')+Math.ceil(remaining/1000)+'s'
  if(!remaining)washFinish(w)
 }
 function tick(){
  if(!alive())return
  const s=Math.ceil(washLeft(w))
  const label=w.mode==='rush'?(s>0?s+'s ×2':tr('Thưởng ×1','Reward ×1')):'Chill'
  if(clock.textContent!==label)clock.textContent=label
  if(w.stage==='dry')updateDry()
  if(alive())setTimeout(tick,220)
 }
 function change(stage){
  cancelAnimationFrame(drawFrame);drawFrame=0
  drag=null;selected='';cursor.replaceChildren();cancelAnimationFrame(flowFrame)
  w.stage=stage;w.marks=[]
  if(stage!=='soapTable')w.gloss=[]
  if(stage==='soap')w.soil=scrubTypes(w)
  save();paint()
 }
 function action(id){
  if(id==='fan'&&w.stage==='fan'){
   w.dryUntil=Date.now()+wcDryMs;washSound('water');change('dry')
  }else if(id==='tap'&&['rinse','cold'].includes(w.stage)){
   w.tap=!w.tap;if(w.tap)washSound('water')
   save();paint()
  }else if(id==='lemon'&&w.stage==='soap'){
   washSound('bubble');change('scrub');sparkle(285,320)
  }
 }
 function pos(e){
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(drag?.matrix||svg.getScreenCTM().inverse())
  return {x:p.x,y:p.y}
 }
 const near=(p,x,y,r)=>washNear(p,{x,y},r)
 function sweep(p){
  const dx=p.x-drag.last.x,dy=p.y-drag.last.y,len=Math.hypot(dx,dy)
  if(!len)return
  const steps=Math.ceil(len/6)
  for(let j=0;j<steps;j++){
   const tip={x:drag.last.x+j*dx/steps,y:drag.last.y+j*dy/steps}
   for(const d of w.dust){
    if(!washNear(d,tip,38))continue
    const inside=d.x>88&&d.x<252
    d.x=Math.max(18,Math.min(322,d.x+dx/steps*1.16))
    d.y=Math.max(107,Math.min(inside?450:365,d.y+dy/steps*1.16))
   }
   w.dust=w.dust.filter(d=>d.y<409)
  }
  if(!w.dust.length){washSound('shine');change('mop');return}
  drag.dustDirty=true
 }
 function drawDust(){
  for(const node of $('wcDust').children){
   const d=w.dust.find(v=>v.id===+node.dataset.dust)
   if(d)node.setAttribute('transform',`translate(${d.x} ${d.y})`)
   else node.style.display='none'
  }
  $('washStep').textContent=tr('Lau nhà · ','Floor · ')+w.dust.length
 }
 function rub(p){
  if(!scrubLine(w,drag,p))return
  if(!washCovered(w,drag.dots)){
   drag.wearDirty=true
   return
  }
  washSound('shine')
  sparkle(p.x,p.y)
  if(w.stage==='cloth')return change('soapTable')
  if(w.stage==='soapTable'){
   if(!w.n)return washFinish(w)
   if(++w.ti<w.tables.length){wcSetTable(w);return change('sort')}
   return change('take')
  }
  if(w.stage==='scrub')return change('rinse')
  change('fan')
 }

 function rinse(){
  if(!alive()||!drag||!drag.flowStart)return
  const f=Math.min(1,(performance.now()-drag.flowStart)/(washLevel()>=4?330:650))
  if($('wcSud'))$('wcSud').style.opacity=1-f
  if(drag.kind==='cold')cursor.style.opacity=.75+f*.25
  if(f<1){flowFrame=requestAnimationFrame(rinse);return}
  cursor.style.opacity=1
  const cold=drag.kind==='cold'
  const held=drag
  washSound('shine')
  change(cold?'coldRack':'rack')
  sparkle(170,154)
  // Keep the dish in the same hand if the player continues straight to the rack.
  drag=held;drag.kind=w.stage;drag.flowStart=0
  $('wcDish').setAttribute('transform',`translate(${held.last.x} ${held.last.y}) scale(.52)`)
 }
 // Track every turn for scoring, but touch the SVG at most once per frame.
 function drawDrag(){
  drawFrame=0
  if(!drag||!alive())return
  const {x,y}=drag.last
  if(drag.kind==='tool'&&!drag.entered){
   cursor.style.visibility='hidden'
  }else if(['sort','tool','take','cold'].includes(drag.kind)){
   cursor.style.visibility=''
   cursor.setAttribute('transform',`translate(${x} ${y})`)
   if(drag.polish&&db.settings.motion){
    const [streaks,pad]=cursor.children
    const dx=x-drag.drawn.x,dy=y-drag.drawn.y
    streaks.setAttribute('display',Math.hypot(dx,dy)>2?'inline':'none')
    streaks.setAttribute('transform',`rotate(${Math.atan2(dy,dx)*180/Math.PI})`)
    pad.setAttribute('transform',`rotate(${Math.max(-18,Math.min(18,dx*2))})`)
   }
  }else $('wcDish').setAttribute('transform',`translate(${x} ${y}) scale(.54)`)
  drag.drawn=drag.last
  if(drag.wearDirty){updateWear();drag.wearDirty=false}
  if(drag.dustDirty){drawDust();drag.dustDirty=false}
 }
 function move(e){
  if(!drag||drag.id!==e.pointerId||!alive())return
  const p=pos(e),{kind}=drag
  if(kind==='tool'){
   const id=toolFor()
   if(!id)return
   const inScene=p.y>=0&&p.y<=420
   if(!inScene){drag.entered=false;drag.stroke=null;drag.last=p;if(!drawFrame)drawFrame=requestAnimationFrame(drawDrag);return}
   if(!drag.entered){drag.last=p;drag.entered=true}
   if(performance.now()-lastSound>130&&!near(p,drag.last.x,drag.last.y,2)){washSound(id==='sponge'?'bubble':'wipe');lastSound=performance.now()}
   if(w.stage==='sweep')sweep(p)
   else rub(p)
  }else if(kind==='rinse'||kind==='cold'){
    if(near(p,170,149,49)){
     if(!drag.flowStart){drag.flowStart=performance.now();washSound('water');rinse()}
    }else{
     cancelAnimationFrame(flowFrame);drag.flowStart=0
     if($('wcSud'))$('wcSud').style.opacity=1
    }
  }
  if(drag&&alive()){
   drag.last=p
   if(!drawFrame)drawFrame=requestAnimationFrame(drawDrag)
  }
 }
 function begin(e,kind,item){
  if(!w.started){w.started=Date.now();save()}
  svg.setPointerCapture(e.pointerId)
  const last=pos(e)
  drag={kind,id:e.pointerId,last,drawn:last,item,matrix:svg.getScreenCTM().inverse()}
  if(kind==='sort')cursor.innerHTML=wcThing(item,0,0)
  if(kind==='tool'){
   const id=toolFor(),long=id==='broom'||id==='mop'
   drag.polish=w.stage==='cloth'||w.stage==='soapTable'
   cursor.innerHTML=drag.polish?wcPolish(id):washSprites[id]?washPic(id,0,long?-24:0,long?98:75):washProp(id,0,0)
  }
  if(kind==='take'||kind==='cold')cursor.innerHTML=washPic((kind==='cold'?w.cold:w.done)%2?'plate':'bowl',0,0,117,kind==='cold'?'clean':'dirty')
  if(item)play.querySelector('[data-thing="'+item.id+'"]').style.visibility='hidden'
  if(kind==='take'||kind==='cold'){
   const pile=$(kind==='take'?'wcLeft':'wcRight')
   if(pile.lastElementChild)pile.lastElementChild.style.visibility='hidden'
  }
  move(e)
 }
 function choose(e,id){
  if(!w.started){w.started=Date.now();save()}
  if(id===toolFor()){
   selected=id
   $('washTools').querySelector('[data-tool="'+id+'"]')?.classList.add('wcChosen')
   begin(e,'tool')
  }else action(id)
 }
 $('washTools').onpointerdown=e=>{
  const b=e.target.closest('button')
  if(!drag&&b&&!b.disabled&&alive()&&e.button===0)choose(e,b.dataset.tool)
 }
 svg.onpointerdown=e=>{
  if(drag||!alive()||e.button!==0)return
  const p=pos(e),stage=w.stage
  if(stage==='sort'){
   const item=w.items.find(o=>washNear(o,p,o.dish?44:34))
   if(item)begin(e,'sort',item)
  }else if(stage==='fan'&&near(p,170,54,64))choose(e,'fan')
  else if(stage==='soap'&&near(p,51,344,54))choose(e,'lemon')
  else if(toolFor()){
   const id=toolFor()
   if(selected||stage==='cloth'&&near(p,85,356,61)||stage==='soapTable'&&near(p,255,356,61)||stage==='scrub'&&near(p,290,344,55))choose(e,id)
   else $('washTools').querySelector('.wcReady')?.classList.add('wcPrompt')
  }else if(stage==='take'&&near(p,55,105,70))begin(e,'take')
  else if(['cold','rinse'].includes(stage)&&near(p,170,53,52))choose(e,'tap')
  else if(stage==='cold'&&w.tap&&near(p,285,105,68))begin(e,'cold')
  else if((stage==='rack'||stage==='coldRack'||stage==='rinse'&&w.tap)&&near(p,170,285,106))begin(e,stage)
 }
 function stop(e,cancel){
  if(!drag||drag.id!==e.pointerId||!alive())return
  const p=pos(e),{kind,item}=drag
  cancelAnimationFrame(drawFrame);drawFrame=0
  if(drag.wearDirty)updateWear()
  if(drag.dustDirty)drawDust()
  drag=null;cursor.replaceChildren();cursor.style.opacity=1;cancelAnimationFrame(flowFrame)
  if(kind==='tool'){
   if(w.stage==='mop'){
    const wet=$('wcWet'),start=wet.childElementCount
    if(start<w.wet.length)wet.insertAdjacentHTML('beforeend',w.wet.slice(start).map((p,i)=>wcWetPatch(p,start+i)).join(''))
   }
   save();return
  }
  let wrong=false
  if(!cancel){
   if(kind==='sort'){
    const target=item.dish&&!item.utensil&&w.items.find(o=>o!==item&&o.dish&&!o.utensil&&washNear(o,p,43))
    if(target||near(p,item.dish?257:w.n?83:170,356,74)){
     if(item.art){
      const pile=[...(item.pile||[]),item.art]
      if(target)target.pile=[...(target.pile||[]),...pile].slice(-3)
      else{
       const b=+item.dish
       w.basketArt[b]=[...w.basketArt[b],...pile].slice(-4)
      }
     }
     if(target){target.count+=item.count;w.combo=Math.max(w.combo,target.count)}
     else if(item.dish)w.collected+=item.count
     else w.refuse++
     if(item.dish&&!item.utensil&&w.extra){
      item.count=1;w.extra--
      item.pile=[]
      item.art=w.reserve?.pop()
      item.kind=item.art?.split('-')[0]||(item.kind==='plate'?'bowl':'plate')
     }else w.items=w.items.filter(o=>o!==item)
     washSound('bubble');sparkle(p.x,p.y)
     if(!w.items.length)return change('cloth')
    }else if(near(p,item.dish?83:257,356,72))wrong=true
   }else if(kind==='take'&&near(p,170,285,109)){
    w.spots=[[-34,-19],[31,-13],[0,34]].map(([x,y])=>[170+x+wcRandom(-8,8),285+y+wcRandom(-7,7),29,21])
    w.tap=false;washSound('bubble');return change('soap')
   }else if(['rack','coldRack'].includes(kind)){
    const cold=kind==='coldRack'
    if(near(p,cold?55:285,114,washLevel()>=3?85:63)){
     sparkle(p.x,p.y);washSound('shine')
     if(cold){
      if(++w.cold===w.n){w.tap=false;wcSetFloor(w);return change('sweep')}
      return change('cold')
     }
     w.tap=false
     return change(++w.done===w.n?'cold':'take')
    }
   }
  }
  save();paint()
 }
 svg.onpointermove=move
 svg.onpointerup=e=>stop(e,false)
 svg.onpointercancel=svg.onlostpointercapture=e=>stop(e,true)
 paint();tick()
}
