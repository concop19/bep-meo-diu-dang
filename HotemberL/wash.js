// Save small logical marks, never SVG or canvas data.
function newWash(n){
 return {n,done:0,stage:'sort',mode:'',stack:Array.from({length:n},(_,i)=>({id:i,x:59+109*(i%3),y:213+78*Math.floor(i%6/3),count:1})),
  trash:n?[0,1]:[1,2,3],combo:0,marks:[],started:0}
}
const washLevel=()=>db.washLevel||0
const washCosts=[40,80,130,200]
const washLimit=n=>n?Math.round(15+7.5*n+Math.max(0,n-10)*7.5):15
const washLeft=w=>washLimit(w.n)-(w.started?(Date.now()-w.started)/1000:0)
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
 const w=db.wash
 if(!w)return
 if(munPending())return munOpen()
 if(!w.mode&&!mode){
  const info=w.n?w.n+tr(' tô cần rửa',' bowls to wash'):tr('Chỉ gom rác và lau quầy','Trash and counter only')
  return show(tr('Dọn quán','Clean up'),`<div class="washIntro"><div>${washIcon(w.n?'bowl':'bin')}${washIcon(w.n?'sponge':'paper')}${washIcon('cloth')}</div><h3>${info}</h3><small>${tr('Dọn sạch để mở ca tiếp theo','Clean up before opening again')}</small></div>`+
   btn(tr('Chill · Không giới hạn','Chill · No timer'),"openWash('chill')",'cta')+
   btn(tr('Giờ cao điểm','Rush hour')+' · '+washLimit(w.n)+'s · ×2 🐟',"openWash('rush')",'line')+
   btn(tr('Nâng cấp dụng cụ','Upgrade tools'),'washShop()','line'))
 }
 if(!w.mode){w.mode=mode;w.visible=mode==='rush'?3:6;save()}
 show(tr('Dọn quán','Clean up'),`<section id="washGame"><div class="washTop"><b id="washStep"></b><span id="washClock"></span></div>
 <div class="washTrack"><i id="washProgress"></i></div>
 <svg id="washScene" viewBox="0 0 340 420" xmlns="http://www.w3.org/2000/svg">${washRoom()}<g id="washPlay"></g><g id="washCursor" pointer-events="none"></g></svg>
 <div class="washHint" id="washHint"></div></section>`)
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
 if(db.wash!==w||w.stage!=='wipe'||!washCovered(w))return
 const {fish,doubled}=washPayout(w)
 go('home')
 washSound('shine')
 show(tr('Quán sạch tinh!','Spotless!'),`<div class="washIntro" id="washPrize"><div>${washIcon('star')}${washIcon(w.n?'bowl':'cloth')}${washIcon('star')}</div><h3>${tr('Vệ sinh','Cleanliness')} 100 / 100 · ♥ ♥ ♥</h3>
 <b>+${fish} 🐟 ${doubled?'(×2)':''} · +2 EXP</b>
 <p>${w.combo?'Combo ×'+w.combo+' · +'+10*(w.combo-1)+tr(' điểm',' pts'):''}</p><small>${tr('Ca tới','Next shift')} +5% tip · +5% VIP</small></div>`+btn(tr('Về gian bếp','Back to kitchen'),'closeSheet()','cta'))
}
function washSpots(w){
 if(w.stage==='scrub')return [[170,268,72,72]]
 if(w.stage==='sweep')return [[80,173,37,22],[245,247,35,23],[106,344,39,19]]
 return w.n?[[88,176,60,34],[243,235,56,33],[156,346,78,32]]:[[89,183,57,32],[243,247,60,37]]
}
function washDots(w){
 const dots=[]
 washSpots(w).forEach(([x,y,a,b],k)=>{
  const step=w.stage==='sweep'?21:14
  for(let i=-a;i<=a;i+=step)for(let j=-b;j<=b;j+=step)
   if((i/a)**2+(j/b)**2<=1)dots.push({x:x+i,y:y+j,k})
 })
 return dots
}
function washCovered(w){
 const counts=washSpots(w).map(()=>({total:0,clean:0}))
 washDots(w).forEach(({k},i)=>{
  counts[k].total++
  if(w.marks.includes(i))counts[k].clean++
 })
 return counts.every(({total,clean})=>clean>=total*.8)
}
function washDirt(w){
 const scrub=w.stage==='scrub',sweep=w.stage==='sweep',dots=washDots(w)
 if(sweep)return dots.map(({x,y},i)=>w.marks.includes(i)?'':`<ellipse cx="${x}" cy="${y}" rx="${4+i%4}" ry="4" transform="rotate(${i*37} ${x} ${y})" fill="${['#cd672c','#699148','#ffcc57'][i%3]}" stroke="#8a532c" stroke-width="1.6"/>`).join('')
 const holes=w.marks.map(i=>dots[i]?`<circle cx="${dots[i].x}" cy="${dots[i].y}" r="14" fill="black"/>`:'').join('')
 return `<defs><mask id="wcRub" maskUnits="userSpaceOnUse" x="0" y="0" width="340" height="420"><rect width="340" height="420" fill="white"/>${holes}</mask></defs>
 <g mask="url(#wcRub)">${washSpots(w).map(([x,y,a,b],i)=>washSpill(x,y,a,b,i+w.done)).join('')}</g>
 ${scrub?w.marks.map(i=>dots[i]&&i%2===0?washFoam(dots[i].x,dots[i].y,i):'').join(''):''}`
}
function washTrash(w){
 return w.trash.map(id=>({id,x:w.n?93+154*id:66+104*(id-1),y:w.n?374:252+(id%2)*66}))
}
function washSort(w){
 const pile=(b)=>`<g data-bowl="${b.id}">${Array.from({length:Math.min(4,b.count)},(_,j)=>washProp('bowl',b.x,b.y-j*7,.94)).join('')}
 ${b.count>1?`<text class="wcTag" x="${b.x}" y="${b.y+7}">×${b.count}</text>`:`<ellipse cx="${b.x}" cy="${b.y-7}" rx="25" ry="6" fill="#b66731"/><circle cx="${b.x+9}" cy="${b.y-8}" r="5" fill="#ffe6a6"/>`}</g>`
 const binX=w.n?266:170
 return `${w.n?washProp('sink',85,111)+washProp('tap',114,62,.86):''}${washProp('bin',binX,110)}
 <text x="${binX}" y="166" class="wcTag">${tr('Rác','Trash')}</text>
 ${w.n?`<text x="85" y="166" class="wcTag">${tr('Bồn','Sink')} · ${w.n-w.stack.reduce((n,b)=>n+b.count,0)}/${w.n}</text>`:''}
 ${w.stack.slice(0,w.visible).reverse().map(pile).join('')}
 ${washTrash(w).map(t=>washProp(t.id?'paper':'bone',t.x,t.y,1,`data-trash="${t.id}"`)).join('')}`
}

function washBasin(w){
 const rinse=w.stage==='rinse',rack=w.stage==='rack'
 return `<rect x="15" y="132" width="310" height="268" rx="44" fill="#d3e9e4" stroke="#694b39" stroke-width="4"/>
 <rect x="26" y="144" width="288" height="244" rx="38" fill="#71b0b6" stroke="#46757e" stroke-width="3"/>
 <rect x="30" y="159" width="280" height="224" rx="35" fill="#9edbdc"/>
 <path d="M44 226q8-9 16-3m216 95h18M62 349h24" fill="none" stroke="#dffffb" stroke-width="5" stroke-linecap="round"/>
 ${washProp('tap',126,74,1.14)}${washProp('rack',263,124,washLevel()>=3?1.2:.95)}
 ${Array.from({length:Math.min(4,w.done)},(_,j)=>`<g transform="translate(263 ${118-j*9}) scale(.66 -.66)">${washProp('bowl',0,0)}</g>`).join('')}
 ${rinse?'<path id="wcWater" d="M148 83V180" stroke="#ecffff" stroke-dasharray="16 6" stroke-width="15" stroke-linecap="round"/>':''}
 <g id="washDish" transform="translate(170 268)">${washPlate()}
 ${rinse?`<g id="wcBubbles" opacity="${1-(w.rinsed||0)}">${washDots({stage:'scrub'}).map((p,i)=>i%2?'':washFoam(p.x-170,p.y-268,i)).join('')}</g>`:''}
 ${rack?washProp('star',-46,-40)+washProp('star',28,17,1.45)+washProp('star',62,-30,.6):''}</g>
 ${w.stage==='scrub'?washDirt(w):''}`
}
function mountWash(w){
 const svg=$('washScene'),play=$('washPlay'),cursor=$('washCursor'),clock=$('washClock')
 let drag=null,lastSound=0,rinseAt=0,rinseBase=0,lastSave=0
 const alive=()=>svg.isConnected&&db.wash===w
 function tick(){
  if(!alive())return
  const s=Math.ceil(washLeft(w))
  if(w.stage==='sort'&&w.started&&w.visible<6&&Date.now()-w.started>1200*(w.visible-2)){
   w.visible++
   paint()
  }
  clock.textContent=w.mode==='rush'?(s>0?s+'s ×2':tr('Thưởng ×1','Reward ×1')):'Chill'
  if(w.mode==='rush')setTimeout(tick,250)
 }
 tick()
 function paint(){
  const sort=w.stage==='sort',floor=['sweep','wipe'].includes(w.stage)
  const title=sort?tr('Gom đồ','Clear'):floor?tr('Lau quán','Tidy up'):tr('Rửa tô','Wash')+' '+(w.done+1)+' / '+w.n
  $('washStep').textContent=title+(sort&&w.combo>1?'  ·  Combo ×'+w.combo:'')
  const hints={
   sort:w.stack.length?tr('Kéo tô vào bồn, xếp chồng để cộng combo','Drag to sink or stack bowls for a combo'):tr('Kéo rác vào thùng','Drag scraps to the bin'),
   scrub:tr('Chà tròn để tạo bọt','Scrub in circles'),
   rinse:tr('Giữ tô hoặc kéo dưới vòi để xả','Hold or drag under the tap'),
   rack:tr('Kéo tô sạch lên kệ gỗ','Drag to the wooden rack'),
   sweep:tr('Quét các vụn thức ăn','Sweep up the crumbs'),
   wipe:tr('Lau hết các vệt bẩn','Wipe away every spill')
  }
  const tool={scrub:'sponge',rinse:'tap',rack:'rack',sweep:'brush',wipe:'cloth',sort:w.stack.length?'bowl':'bin'}[w.stage]
  $('washHint').innerHTML=washIcon(tool)+'<b>'+hints[w.stage]+'</b>'
  const frac=sort?(1-(w.stack.length+w.trash.length)/(w.n+(w.n?2:3)))*.22:floor?(w.stage==='sweep'?.74:.86)+.13*w.marks.length/washDots(w).length:.22+.52*(w.done+['scrub','rinse','rack'].indexOf(w.stage)/3)/w.n
  $('washProgress').style.width=100*frac+'%'
  play.innerHTML=sort?washSort(w):floor?`<path d="M0 296H340V420H0Z" fill="url(#wcTile)"/><rect y="287" width="340" height="13" rx="5" fill="#aa653a"/>`+washDirt(w):washBasin(w)
 }
 function change(stage){
  w.stage=stage;w.marks=[];w.rinsed=0
  drag=null;rinseAt=0;cursor.replaceChildren()
  save();paint()
 }
 function pos(e){
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
  return {x:p.x,y:p.y}
 }
 function rub(p){
  const scrub=w.stage==='scrub',dots=washDots(w)
  const radius=scrub?(washLevel()>=1?39:26):31
  const from=drag.last||p,steps=Math.max(1,Math.ceil(Math.hypot(p.x-from.x,p.y-from.y)/10))
  const old=w.marks.length
  for(let j=1;j<=steps;j++){
   const point={x:from.x+(p.x-from.x)*j/steps,y:from.y+(p.y-from.y)*j/steps}
   dots.forEach((d,i)=>{
    if(!w.marks.includes(i)&&washNear(point,d,radius*(scrub&&washLevel()>=2?Math.SQRT2:1)))w.marks.push(i)
   })
  }
  drag.last=p
  const id=scrub?'sponge':w.stage==='wipe'?'cloth':'brush'
  cursor.innerHTML=washProp(id,p.x,p.y,scrub&&washLevel()>=1?1.24:.88)
  if(old===w.marks.length)return
  if(performance.now()-lastSound>105){washSound(scrub?'bubble':'wipe');lastSound=performance.now()}
  if(washCovered(w)){
   if(w.stage==='wipe')return washFinish(w)
   change(scrub?'rinse':'wipe')
  }else{
   paint()
   if(performance.now()-lastSave>180){save();lastSave=performance.now()}
  }
 }
 function flow(){
  if(!alive()||!rinseAt||!drag||w.stage!=='rinse')return
  w.rinsed=Math.min(1,rinseBase+(performance.now()-rinseAt)/(washLevel()>=4?420:840))
  $('wcBubbles').style.opacity=1-w.rinsed
  if(w.rinsed>=1){washSound('shine');change('rack')}
  else requestAnimationFrame(flow)
 }
 function move(e){
  if(!drag||drag.pointer!==e.pointerId)return
  const p=pos(e)
  if(w.stage==='sort'){
   cursor.innerHTML=washProp(drag.bowl?'bowl':drag.trash.id?'paper':'bone',p.x,p.y)
  }else if(w.stage==='rack'||w.stage==='rinse'){
   const near=washNear(p,{x:148,y:128},78)
   $('washDish').setAttribute('transform',`translate(${p.x} ${p.y}) scale(.68)`)
   if(w.stage==='rinse'&&near&&Math.hypot(p.x-drag.start.x,p.y-drag.start.y)>38){
    washSound('shine');change('rack')
   }
  }else rub(p)
 }
 svg.onpointerdown=e=>{
  if(drag||!alive()||e.button!==0)return
  const p=pos(e)
  let bowl,trash
  if(w.stage==='sort'){
   bowl=w.stack.slice(0,w.visible).find(b=>washNear(b,p,48))
   trash=washTrash(w).find(t=>washNear(t,p,40))
   if(!bowl&&!trash)return
  }
  if(['scrub','rinse','rack'].includes(w.stage)&&!washNear(p,{x:170,y:268},107))return
  if(!w.started){w.started=Date.now();save()}
  svg.setPointerCapture(e.pointerId)
  drag={pointer:e.pointerId,bowl,trash,start:p}
  if(w.stage==='rinse'){
   rinseAt=performance.now();rinseBase=w.rinsed||0
   washSound('water');flow()
  }else move(e)
 }
 svg.onpointermove=move
 function stop(e,cancel){
  if(!drag||drag.pointer!==e.pointerId)return
  const p=pos(e),{bowl,trash}=drag
  if(!cancel&&w.stage==='sort'){
   if(bowl){
    const target=w.stack.slice(0,w.visible).find(b=>b!==bowl&&washNear(p,b,50))
    if(target||washNear(p,{x:85,y:108},76)){
     if(target){target.count+=bowl.count;w.combo=Math.max(w.combo,target.count)}
     if(w.stack.length>6)Object.assign(w.stack[6],{x:bowl.x,y:bowl.y})
     w.stack=w.stack.filter(b=>b!==bowl)
     washSound('bubble')
    }
   }else if(washNear(p,{x:w.n?266:170,y:104},69)){
    w.trash=w.trash.filter(i=>i!==trash.id);washSound('bubble')
   }
   if(!w.stack.length&&!w.trash.length)return change(w.n?'scrub':'wipe')
  }else if(!cancel&&w.stage==='rack'&&washNear(p,{x:263,y:119},washLevel()>=3?92:64)){
   w.done++;washSound('shine')
   change(w.done===w.n?'sweep':'scrub')
   cursor.innerHTML=washProp('star',263,116,1.5)
   setTimeout(()=>{if(!drag)cursor.replaceChildren()},390)
   return
  }
  drag=null;rinseAt=0;cursor.replaceChildren();save();paint()
 }
 svg.onpointerup=e=>stop(e,false)
 svg.onpointercancel=svg.onlostpointercapture=e=>stop(e,true)
 paint()
}
