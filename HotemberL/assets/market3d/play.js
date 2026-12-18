'use strict'
const $=id=>document.getElementById(id),D=marketData
let world,route,cat,shadow,mode='menu',t=0,player,seed=0,paused=false,lastHint='',messageUntil=0
const pi=Math.PI
const opt={sound:false,motion:true,large:false}
const params=new URLSearchParams(location.search)
const diner=parent!==window&&params.get('diner')==='1'
let entered=false
function chooseNextRoute(previous){
 seed=randomRoute(D.routes.length,previous)
 $('routes').value=seed
 if(diner)parent.postMessage({type:'river_route',index:seed},'*')
}
function enterMarket(won){
 if(!diner||entered)return
 entered=true
 parent.postMessage({type:'market_arrived',collectedFish:won?player.fish:0,marketDiscount:won?player.discount/100:0},'*')
}
const voices=new Map()
let ambient=null
function sound(name,loop=false){
 if(!opt.sound||mode==='menu')return
 if(voices.has(name)){const prev=voices.get(name);prev.pause();voices.delete(name)}
 const track=D.audio.find(a=>a.key.endsWith('_'+name))
 if(!track)return
 const a=new Audio('audio/'+track.key+'.ogg');a.loop=loop;a.volume=loop?.42:.33
 if(loop){ambient?.pause();ambient=a}
 else{
  if(voices.size>=2){const key=voices.keys().next().value;voices.get(key).pause();voices.delete(key)}
  voices.set(name,a);a.onended=()=>voices.delete(name)
 }
 a.play().catch(()=>{})
}
function quiet(){weather.silence();ambient?.pause();ambient=null;for(const a of voices.values())a.pause();voices.clear()}
function fx(kind,x=0,z=0){
 if(!opt.motion)return
 const area=$('fx'),r=area.getBoundingClientRect()
 const y=r.height/2+(follow-z)*Math.sin(angle)*r.width/span
 const count=kind==='gate'?24:kind==='water'?8:3
 for(let j=0;j<count;j++){
  let b=document.createElement('i')
  const confetti=kind==='gate',splash=kind==='water'
  const x0=r.width*(.5+(x-player.x*.15)/span),a=j*2.4
  const color=confetti?['#ffb647','#fff6ce','#e86845','#298878'][j%4]:splash?'#e3ffff':kind==='ticket'?'#ffcb32':'#fff1a8'
  b.style.cssText='left:'+x0+'px;top:'+y+'px;width:9px;height:'+(confetti?18:9)+'px;background:'+color+';border-radius:'+(confetti?'60% 12%':'100%')
  area.append(b)
  const dx=confetti?Math.cos(a)*r.width*.62:splash?Math.cos(a)*38:r.width*(kind==='ticket'?.7:.425)-x0
  const dy=confetti?Math.sin(a)*164+58:splash?Math.sin(a)*22:25-y
  const anim=b.animate([{transform:'translate(0,0)'},{transform:'translate('+dx*.48+'px,'+(dy*.48-(splash?6:86))+'px) rotate(145deg)'},{transform:'translate('+dx+'px,'+dy+'px) rotate(340deg)',opacity:0}],{duration:confetti?1350:splash?410:750,delay:j*(confetti?11:40),fill:'both'})
  anim.onfinish=()=>b.remove()
 }
}
function model(id,v,x,y,z,s=1,yaw=0,lite=true){
 const key=id+':'+v
 const o=recycled.get(key)?.pop()||world.create(id,v,{lite})
 if((id>=43&&id<=48)||(id>=23&&id<=40)||[16,17,22].includes(id))o.poolKey=key
 world.objects.add(o);o.root.setEnabled(true)
 o.at(x,y,z,s,yaw);o.phase=x*3+z
 return o
}
function base(x,y,z,w,h,d,color){
 // Non-interactive verge and landscape strips, combined by material.
 const {Mesh,Material,Color}=Bep3D
 const obj=new Mesh('verge',world.scene)
 const mat=world.scene.getMaterialByName(color)||new Material(color,world.scene)
 mat.diffuseColor=Color.FromHexString(color);mat.specularColor=Color.Black();mat.backFaceCulling=false
 obj.material=mat
 obj.setVerticesData('position',[-w/2,0,-d/2,w/2,0,-d/2,w/2,0,d/2,-w/2,0,d/2])
 obj.setVerticesData('normal',[0,1,0,0,1,0,0,1,0,0,1,0])
 obj.setIndices([0,1,2,0,2,3]);obj.position.set(x,y,z)
 const wrapper={root:obj,i:0,dispose(){obj.dispose();world.objects.delete(wrapper)}};world.objects.add(wrapper)
 return obj
}
// Keep elapsed play time independent of the capped physics clock.
let elapsed=0,started=null
function duration(now=performance.now()){return elapsed+(started===null?0:now-started)}
function timeText(ms){
 const seconds=Math.floor(ms/1000)
 return [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function clock(){
 const label=timeText(duration())
 if($('clock').textContent!==label)$('clock').textContent=label
}
function stopClock(){elapsed=duration();started=null;clock()}
function build(){
 elapsed=0;started=null;clock();$('fx').replaceChildren()
 for(const pool of recycled.values())for(const o of pool)o.dispose()
 chunks.clear();recycled.clear()
 quiet();world.clear();t=0;lastHint='';messageUntil=0;follow=0
 route=marketLayout(D,seed,$("length").value==="long");player={x:0,z:0,fish:0,discount:0,jump:null,carrier:null,offset:0,direction:pi}
 const {zoneIndex:k,goal}=route
 const tod=route.light.includes('Tối')||route.light.includes('vạng')?3:route.light.includes('Chiều')?1:route.light.includes('mưa')?2:0
 world.light(tod)
 base(0,-.22,goal/2,32,0,goal+42,['#97bb61','#c9ac77','#75bda8','#c5c065','#79a96d','#c0a078'][k])
 route.tod=tod
 weather.reset()
 $('hint').replaceChildren()
 shadow=model(65,0,0,.04,0)
 cat=model(64,0,0,.052,0,1.26,pi,false)
 $('name').textContent=route.name;$('about').textContent=route.region[1]+' · '+goal+' hàng. '+route.tip
 $('stamp').textContent=route.region[1];$('start').textContent='Đi chợ';$('start').disabled=false
 $('end').hidden=true;hud();camera(true);draw()
}

// Each chunk owns only its scene objects. Rows keep the logical state.
const chunks=new Map(),recycled=new Map()
const chunkSize=4
function release(o){
 // Static trees are baked into strips. Keep a few source meshes for the next strip.
 if(o.poolKey&&!o.root.parent){
  const pool=recycled.get(o.poolKey)||[]
  if(pool.length<4){
   o.root.setEnabled(false);world.objects.delete(o)
   pool.push(o);recycled.set(o.poolKey,pool);return
  }
 }
 o.dispose()
}
function stream(depth){
 const lo=Math.max(0,Math.floor((follow-depth-2)/chunkSize))
 const hi=Math.min(Math.floor(route.goal/chunkSize),Math.floor((follow+depth+2)/chunkSize))
 for(const [id,objects] of chunks){
  if(id>=lo&&id<=hi)continue
  for(const o of objects)release(o)
  for(const r of route.rows.slice(id*chunkSize,(id+1)*chunkSize)){
   delete r.vehicles;delete r.logs;delete r.signals
   if(r.prize){delete r.prize.mesh;delete r.prize.shadow}
  }
  chunks.delete(id)
 }
 for(let id=lo;id<=hi;id++)if(!chunks.has(id)){
  const before=new Set(world.objects)
  const slice=route.rows.slice(id*chunkSize,(id+1)*chunkSize)
  buildChunk(slice,before)
  chunks.set(id,[...world.objects].filter(o=>!before.has(o)))
 }
 return route.rows.slice(lo*chunkSize,(hi+1)*chunkSize)
}
function buildChunk(slice,before){
 const {zoneIndex:k,goal,rows,tod}=route
 const treeShadow=(x,z,r=.6)=>{
  const q=model(65,0,x+.08,.019,z+.06,r*2)
  const m=q.children.body
  m.setVerticesData('color',Array.from({length:m.getTotalVertices()*4},(_,j)=>[.39,.51,.24,1][j%4]))
 }
 if(slice[0].z===0){
  base(0,-.026,-2.1,5,0,3.2,'#a5c569')
  model(63,seed%2,0,0,-2.75,1,0)
  for(let j=0;j<7;j++){
   for(let s of [-1,1]){
    let x=s*(1.85+(j%3)*.79)
    model(j%2?24:37,j%2,x,0,-2.8-j*.63,.8+j*.06)
   }
  }
  base(0,-.13,-5.7,11,0,5,'#739955')
 }
 const big=[52,53,54,55,56,57][k],tall=[25,29,30,35,37,39][k],low=[3,27,31,33,38,40][k]
 const entrance=seed%2?1:-1
 for(const row of slice){
  const {z,type}=row;const alt=(z+seed)%2
  const water='rblu'.includes(type),road=!!row.traffic
  if(water){
   model(13,alt,0,-.125,z)
   for(const s of [-1,1]){
    base(s*5,-.12,z,5,0,1,'#6dc1c8')
    if(!'rblu'.includes(rows[z+s]?.type))model(14,k%3,0,-.031,z+s*.492,1,s>0?0:pi)
   }
   if(row.river){
    const side=row.river.side
    row.logs=rafts(row,0).map((x,j)=>{
     const id=side?16:k===2&&seed>=12?22:alt?17:16
     const f=model(id,alt,x,-.033,z,1,row.river.direction>0?0:pi)
     f.root.scaling.x=side?.485:id===22?.884:1
     return f
    })
    model(19,row.river.direction<0?1:0,-2.66,.02,z)
    model(21,alt,2.81,-.11,z)
   }
  }else if(road){
   const roadId=[5,6,5,5,6,7][k]
   model(roadId,roadId===7?(tod===3?1:0):k===1?0:tod===2?1:0,0,-.021,z)
   for(const s of [-1,1]){
    base(s*4.61,-.043,z,4.22,0,.986,roadId===7?'#80786d':roadId===6?'#aa6950':'#d4b486')
    model(9,row.traffic.direction<0?0:1,s*1.98,.036,z)
   }
   row.vehicles=cars(row,0).map((x,j)=>{
    const o=model(row.traffic.id,(seed+j%2)%2,x,.023,z,1,row.traffic.direction===1?0:pi,true)
    if(type==='q'&&j>=3){
     delete o.poolKey
     const tag=model(50,0,0,.598,0);tag.root.parent=o.root;tag.root.position.x=-.91
    }
    return o
   })
   if(type==='s')row.signals=[0,1,2].map(v=>model(11,v,-2.61,0,z-.47))
  }else{
   if(z===goal||type==='k')model(62,tod===3?1:0,0,-.03,z)
   else if(z<2)model(1,tod===2?1:0,0,-.013,z)
   else if(row.key==='F'&&rows[z-1].traffic&&rows[z+1].traffic)model(10,alt,0,-.025,z)
   else if(row.key==='H'&&rows[z-1].river&&rows[z+1].river)model(20,alt,0,0,z)
   else if(k===1||k===5)model(8,k===1?0:1,0,-.026,z)
   else base(0,0,z,5,0,1.006,(k===3?['#bac95d','#c6d276']:k===4?['#8dbd74','#97c376']:['#a3cf72','#acd67d'])[z%2])
   for(let j=0;j<2;j++){
    const sign=j?1:-1
    if(z<goal-1){
     model(j===alt?3:4,(z+seed+j)%3,sign*(2.26+.19*Math.cos(z)),.024,z+.27*sign,.89)
    }
   }
  }
  if(row.deck!==undefined){
   const fly=type==='v',height=fly?1.19:.067
   model(fly?12:row.key==='O'?18:15,alt,row.deck,height,z)
   if(fly)for(const s of [-1,1]){
    const stair=model(15,0,row.deck,.555,z+s*.82)
    stair.root.rotation.x=s*.84;stair.root.scaling.z=1.43
   }
  }
  for(const x of row.blocks){
   let id=type==='k'?59:[23,28,26,34,36,40][k]
   if(row.key==='G'&&x===-1)id=24
   if(row.key==='G'&&x===0)id=26
   model(id,id===23?1:(z+seed)%2,x,.02,z)
   treeShadow(x,z,.86)
  }
  if(row.prize){
   const p=row.prize
   p.mesh=model(p.ticket?67:66,0,p.x,.179+level(p.x,z),z,.86)
   p.shadow=model(65,0,p.x,.04+level(p.x,z),z,.75)
  }
  if(z<goal-1){
   const s=alt?1:-1
   if(z===3||z===Math.floor(goal*.6)||route.long&&z%route.size===4&&z>route.size){
    const id=big
    const side=z===3?entrance:-entrance
    if(id===54)base(side*4,-.017,z,2.98,0,2.83,'#64bfc9')
    else treeShadow(side*3.18,z,1.56)
    model(id,id===55?1:alt,side*3.13,.018,z,id===54?.81:.74,id===54?pi/2:side*.71)
   }else if(!road){
    const id=water?31:z%3===0?tall:low
    if([27,41].includes(id)&&z%3===1)continue
    if(!water&&![3,27,38].includes(id))treeShadow(s*3.02,z,.83)
    model(id,id===33?(seed>10?2:seed>6?1:0):seed%3,s*(water?2.86:3.02),water?-.108:0,z,id===27?.57:.91,s*.14)
    if(!weather.reduced()&&!water&&z%3===1)model(tall,alt,-s*3.08,.008,z,.87,-s*.24)
   }
  }
 }
 if(slice.at(-1).z===goal){
  base(0,.01,goal+6.29,10,0,5.55,'#9abd6e')
  for(let j=0;j<7;j++)for(const s of [-1,1])model(37,j%2,s*(1.85+(j%3)*.79),0,goal+3+j*.79,1+j*.09)
  model(58,tod===3?2:tod,0,0,goal+.4,.884)
  model(71,seed%2,1.43,0,goal+.037,1,-.31,false)
  base(0,0,goal+3.55,15,0,6,'#d4ab75')
  for(const s of [-1,1]){
   model(57,1,s*1.53,0,goal+2.2)
   model(59,k%4,s*2.39,0,goal+1.65)
   model(40,1,s*2.91,0,goal-.36)
  }
 }
 const dynamic=new Set()
 for(const r of slice){
  for(const a of [...(r.logs||[]),...(r.vehicles||[]),...(r.signals||[])])dynamic.add(a)
  if(r.prize){dynamic.add(r.prize.mesh);dynamic.add(r.prize.shadow)}
 }
 const strips=new Map()
 for(const a of world.objects){
  if(before.has(a)||dynamic.has(a)||a.root.parent||[55,71].includes(a.i)||!a.i&&Math.abs(a.root.position.x)<.001&&a.root.getBoundingInfo().boundingBox.extendSize.z>1.6)continue
  const k=Math.floor(a.root.position.z)
  if(!strips.has(k))strips.set(k,[])
  strips.get(k).push(a)
 }
 for(const group of strips.values())world.batch(group,release)
}

function hud(){
 const stage=route.rows[player.z].stage||0
 $('stage').textContent=route.long?'Chặng '+(stage+1)+'/'+stageCount:'Chuyến nhanh'
 document.querySelector('.rail').classList.toggle('stages',route.long)
 weather.change(route.weather[stage],route.rows[player.z+1]?.river?.direction)
 $('distance').textContent=player.z+' / '+route.goal
 $('fish').textContent=player.fish+' Cá';$('discount').textContent='Vé '+player.discount+'%'
 $('bar').style.width=100*player.z/route.goal+'%'
}
const angle=.864
let span=6.48,follow=0
function camera(reset=false){
 const aspect=world.engine.getRenderHeight()/world.engine.getRenderWidth()
 span=Math.min(11,Math.max(7.02,8.15/aspect))
 const aim=player.z+Math.min(1.76,span*aspect*.105)
 follow=reset?aim:follow+(aim-follow)*.18
 world.look(player.x*.15,.095,follow,span,-.083,angle)
}
function message(s,sec=.8){
 if(s!==lastHint){
  const h=$('hint');h.replaceChildren()
  if(s){const m=document.createElement('span');m.textContent=s;h.append(m)}
  lastHint=s
 }
 messageUntil=t+sec
}
function draw(){
 const frameT=opt.motion?t:0
 const viewDepth=span*world.engine.getRenderHeight()/world.engine.getRenderWidth()/Math.sin(angle)/2
 const visible=stream(viewDepth)
 for(const o of world.objects){
  if(!o.i||o.root.parent||o===cat||o===shadow)continue
  const p=o.root.position
  const show=Math.abs(p.z-follow)<viewDepth+1.4&&Math.abs(p.x-player.x*.15)<span/2+1.2
  if(o.root.isEnabled()!==show)o.root.setEnabled(show)
  if(show&&opt.motion&&o.i>0&&(!weather.reduced()||Math.abs(p.z-player.z)<4))o.animate(t,false)
 }
 for(const row of visible){
  if(row.vehicles){
   cars(row,t).forEach((x,j)=>{
    const q=row.vehicles[j];q.root.position.x=x
    q.root.setEnabled(Math.abs(x)<span/2+1.4&&Math.abs(row.z-follow)<viewDepth+1)
   })
   if(row.signals){
    const h=wrap(t,row.traffic.period||8)
    row.signals.forEach((o,j)=>o.root.setEnabled(Math.abs(row.z-follow)<viewDepth+1&&j===(h<(route.long?2.5:2.2)?0:h<3?2:1)))
   }
  }
  if(row.logs)rafts(row,t).forEach((x,j)=>{
   const root=row.logs[j].root
   root.position.x=x
   root.setEnabled(Math.abs(x)<span/2+1.6&&Math.abs(row.z-follow)<viewDepth+1)
  })
  if(row.prize){
   const p=row.prize
   p.mesh.root.setEnabled(!p.taken&&Math.abs(row.z-follow)<viewDepth+1)
   p.shadow.root.setEnabled(!p.taken&&Math.abs(row.z-follow)<viewDepth+1)
   p.mesh.root.rotation.y=.58*Math.sin(frameT*2.2)
   p.mesh.root.position.y=.182+level(p.x,row.z)+.045*Math.sin(frameT*3)
  }
 }
 const a=player.jump
 const t1=a?Math.min(1,(t-a.time)/a.duration):0
 let x=a?a.x+(a.toX-a.x)*t1:player.x,z=a?a.z+(a.toZ-a.z)*t1:player.z
 let h=a?a.h+(a.toH-a.h)*t1:level(player.x,player.z)
 cat.at(x,.057+h+(a?.39*Math.sin(pi*t1):.008*Math.sin(frameT*3)),z,1.26,player.direction)
 if(opt.motion)cat.animate(t,false)
 shadow.at(x,.038+h,z,a?1-.3*Math.sin(pi*t1):1.1)
 clock();camera();world.frame();weather.paint();if($('debug').checked)showBounds()
}
function level(x,z){
 const row=route.rows[z]
 if(row?.type==='v'&&deck(row,x))return 1.19
 if(row?.deck!==undefined&&deck(row,x))return .068
 if(x<=-.57&&[route.rows[z-1],route.rows[z+1]].some(r=>r?.type==='v'))return .39
 return 0
}

const directions={ArrowUp:[0,1,pi],ArrowLeft:[-1,0,pi/2],ArrowRight:[1,0,-pi/2],ArrowDown:[0,-1,0]}
function move(key){
 if(mode!=='play'||player.jump||!directions[key])return
 const [dx,dz,angle]=directions[key],{x,z}=player
 const toZ=z+dz
 if(toZ<0||toZ>route.goal)return
 let toX=dx?x+dx:Math.round(x)
 if(Math.abs(toX)>2.41){message('Đã tới mép đường');return}
 if(!route.rows[toZ].river)toX=Math.round(toX)
 player.direction=angle
 const h=level(x,z),toH=level(toX,toZ)
 player.jump={x,z,toX,toZ,h,toH,time:t,duration:Math.abs(h-toH)>.6?.36:.22}
 player.carrier=null
 sound('step')
 const b=document.querySelector('[data-dir="'+key+'"]');b.classList.add('down')
 setTimeout(()=>b.classList.remove('down'),125)
}
function step(dt){
 t+=dt
 const a=player.jump
 if(a){
  if(t<a.time+a.duration)return
  const r=route.rows[a.toZ],hit=contact(r,a.toX,t)
  if(hit.reason==='block'){
   player.jump={x:a.x+(a.toX-a.x)*.43,z:a.z+(a.toZ-a.z)*.43,h:a.h,toH:a.h,toX:a.x,toZ:a.z,time:t,duration:.15}
   message('Lách qua bên cạnh gốc nhé!');sound('bump');return
  }
  player.x=a.toX;player.z=a.toZ;player.jump=null
  if(hit.reason){finish(hit.reason);return}
  player.carrier=hit.carrier??null;player.offset=hit.offset||0
  if(player.carrier!==null){sound('raft');fx('water',player.x,player.z)}
  if(r.prize&&!r.prize.taken&&Math.abs(r.prize.x-player.x)<.43){
   r.prize.taken=true
   const ticket=r.prize.ticket
   if(ticket)player.discount=10
   else player.fish+=10
   sound(ticket?'ticket':'fish');message(ticket?'Phiếu giảm 10%':'+10 Cá',.62);fx(ticket?'ticket':'fish',player.x,player.z)
  }
  hud()
  if(player.z===route.goal){finish('arrived');return}
  const next=route.rows[player.z+1]
  if(next?.traffic&&!next.heard){sound(next.type==='s'?'brake':next.traffic.id===43?'bell':next.traffic.speed<1.5?'engine':'road');next.heard=true}
 }
 const row=route.rows[player.z]
 if(player.carrier!==null){
  const old=player.x
  const options=rafts(row,t).map(x=>x+player.offset)
  player.x=options.reduce((a,b)=>Math.abs(a-old)<Math.abs(b-old)?a:b)
  if(Math.abs(player.x)>2.41||Math.abs(player.x-old)>.5){finish('edge');return}
 }
 if(row.traffic&&contact(row,player.x,t).reason){finish('car');return}
 if(t>messageUntil){
  const next=route.rows[player.z+1]
  let hint=player.z===0?'Dùng bốn phím để nhảy từng ô':next?.type==='z'?'Tới cổng rồi!':next?.type==='s'?'Qua khi bảng có dấu chân':next?.type==='t'?'Chọn khe trống bên gốc':next?.traffic?'Nhìn đầu xe, chờ đuôi qua':next?.type==='b'?'Đứng thẳng hàng với ván cầu':next?.river?'Chờ bè tới rồi nhảy':player.carrier!==null?'Nhảy lên bờ trước khi trôi xa':''
  if(next?.type==='v')hint='Qua vòm bên trái hoặc chờ xe'
  if(next?.type==='k')hint='Qua hai sọt hàng để tới chợ'
  message(hint,.1)
 }
}
function pause(){
 if(mode!=='play')return
 stopClock();mode='menu';paused=true;quiet();$('menu').hidden=false;$('start').textContent='Tiếp tục'
}
function start(){
 started=performance.now()
 $('menu').hidden=$('end').hidden=true;mode='play';paused=false
 weather.ambience();sound(route.zone,true);message(route.name,1.35)
}
function finish(kind){
 if(mode==='end')return
 stopClock();quiet();mode='end'
 $('summary').textContent=timeText(elapsed)+' · '+player.z+'/'+route.goal+' hàng'
 const won=kind==='arrived',skipped=kind==='skip'
 if(!won){player.fish=0;player.discount=0;hud()}
 if(won){sound('gate');fx('gate',player.x,player.z)}
 else if(!skipped){sound(kind==='car'?'bump':'splash');fx('water',player.x,player.z)}
 $('menu').hidden=true;$('end').hidden=false
 $('resultZone').textContent='BẢN THỬ · '+route.name
 $('title').textContent=won?'Đã tới Chợ Sỉ!':skipped?'Đi thẳng tới chợ':kind==='car'?'Chạm xe rồi':kind==='edge'?'Trôi xa bờ rồi':'Mèo hụt chân rồi'
 $('result').textContent=won?'+'+player.fish+' Cá · Giảm '+player.discount+'% cho chuyến thử. '+route.detail:skipped?'Không nhận quà đường đi. Bản thử giữ nguyên dữ liệu quán.':'Ví và tủ vẫn nguyên vẹn. Thử lại từ sân hay đi thẳng tới chợ?'
 $('again').textContent=won?'Chuyến tiếp theo':skipped?'Về chọn tuyến':'Thử lại'
 $('alt').textContent=won?'Đi lại tuyến này':'Đi thẳng tới chợ'
 $('alt').hidden=skipped;$('back').hidden=skipped
 $('again').onclick=()=>{
  if(skipped)return menu()
  if(won)seed=(seed+1)%D.routes.length
  else chooseNextRoute(seed)
  $('routes').value=seed
  build();start()
 }
 if(!won&&!skipped){
  $('again').textContent='Thử lại · Tuyến mới'
  $('result').textContent='Ví và tủ vẫn nguyên vẹn. Thử một tuyến khác hoặc đi thẳng tới chợ.'
 }
 if(diner){
  $('resultZone').textContent=route.name
  $('back').hidden=true
  if(won){
   $('result').textContent='+'+player.fish+' Cá'+(player.discount?' · Giảm '+player.discount+'% tại sạp':'')
   $('again').textContent='Vào sạp Bác Gấu'
   $('again').onclick=()=>enterMarket(true)
   $('alt').hidden=$('back').hidden=true
  }else $('alt').onclick=()=>enterMarket(false)
  return
 }
 $('alt').onclick=()=>{if(won){build();start()}else{mode='play';finish('skip')}}
}
function menu(){
 mode='menu';paused=false;build();$('menu').hidden=false
}
function showBounds(){
 const canvas=$('bounds'),w=canvas.width=canvas.clientWidth,h=canvas.height=canvas.clientHeight
 const ctx=canvas.getContext('2d'),mat=world.scene.getTransformMatrix()
 function rectangle(x,z,width,depth,y,color){
  ctx.beginPath()
  for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const p=Bep3D.Vec.TransformCoordinates(new Bep3D.Vec(x+i*width/2,y,z+j*depth/2),mat)
   ctx.lineTo((p.x+1)*w/2,(1-p.y)*h/2)
  }
  ctx.closePath();ctx.strokeStyle=color;ctx.lineWidth=1.65;ctx.fillStyle=color+'33';ctx.fill();ctx.stroke()
 }
 for(const r of route.rows){
  if(Math.abs(r.z-player.z)>12)continue
  if(r.traffic)for(const x of cars(r,t))rectangle(x,r.z,r.traffic.length+.218,.87,.21,'#ea2840')
  if(r.river)for(const x of rafts(r,t))rectangle(x,r.z,r.river.side?1.38:2.78,.75,.075,'#1fffd5')
  if(r.deck!==undefined)rectangle(r.deck,r.z,1.86,.95,level(r.deck,r.z)+.08,'#018e6e')
  for(const x of r.blocks)rectangle(x,r.z,1.26,.92,.04,'#ba3030')
  if(r.prize&&!r.prize.taken)rectangle(r.prize.x,r.z,.86,.86,.06,'#ffe51d')
 }
 rectangle(cat.root.position.x,cat.root.position.z,.33,.3,cat.root.position.y,'#fffaf1')
}
function tick(dt){
 if(mode==='play'){
  let remain=dt
  while(remain>0&&mode==='play'){const sub=Math.min(remain,.016);step(sub);remain-=sub}
 }
 draw()
}
async function boot(){
 if(diner){
  document.body.classList.add('diner')
  document.querySelector('#menu small').textContent='CHỢ VEN SÔNG'
  $('pause').setAttribute('aria-label','Tạm dừng')
  $('length').value='long'
  $('skip').onclick=()=>enterMarket(false)
  $('audioOn').checked=opt.sound=params.get('sound')==='1'
  $('big').checked=opt.large=params.get('large')==='1'
  document.body.classList.toggle('big',opt.large)
 }
 world=await openMarketScene($('road'))
 for(let j=0;j<D.routes.length;j++)$('routes').add(new Option((j+1)+' · '+D.routes[j][1],j))
 if(diner)chooseNextRoute(Number(params.get('previous')??-1))
 else{
  seed=Math.min(D.routes.length-1,Math.max(0,(parseInt(location.hash.slice(1))||1)-1))
  $('routes').value=seed
 }
 $('length').onchange=menu
 $('routes').onchange=e=>{seed=+e.target.value;if(!diner)location.hash=seed+1;menu()}
 $('debug').onchange=()=>{$('bounds').hidden=!$('debug').checked;if(route)draw()}
 $('pause').onclick=pause;$('back').onclick=menu;$('start').onclick=start
 if(!diner)$('skip').onclick=()=>finish('skip')
 $('audioOn').onchange=e=>{opt.sound=e.target.checked;if(!opt.sound)quiet()}
 $('moving').checked=opt.motion=(!diner||params.get('motion')!=='0')&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 $('moving').onchange=e=>{opt.motion=e.target.checked;if(route)draw()}
 $('big').onchange=e=>document.body.classList.toggle('big',opt.large=e.target.checked)
 $('left').onchange=e=>{$('pad').classList.toggle('left',e.target.checked);$('stamp').classList.toggle('right',e.target.checked)}
 for(const b of document.querySelectorAll('[data-dir]'))b.onpointerdown=e=>{e.preventDefault();move(b.dataset.dir)}
 onkeydown=e=>{if(e.key==='Escape')pause();if(mode==='play'&&directions[e.key]){e.preventDefault();if(!e.repeat)move(e.key)}}
 addEventListener('pagehide',pause)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 build()
 if(diner){
  start()
  if(document.hidden)pause()
 }
 window.ready=true
 let lastWidth=0,lastHeight=0
 world.engine.runRenderLoop(()=>{
  if(document.hidden)return
  const w=world.engine.getRenderWidth(),h=world.engine.getRenderHeight()
  if(mode!=='play'&&w===lastWidth&&h===lastHeight)return
  lastWidth=w;lastHeight=h
  tick(Math.min(.08,world.engine.getDeltaTime()/1000))
 })
}
boot().catch(e=>{$('name').textContent='Không thể mở cảnh';$('about').textContent=e.message;console.error(e)})
