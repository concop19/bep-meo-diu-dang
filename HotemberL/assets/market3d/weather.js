// Weather overlays share a single canvas and a fixed particle field.
const weather=(()=>{
 const styles={
  s:['Nắng sớm','#ffe58a',.07],c:['Mây kéo tới','#888fa5',.15],
  w:['Gió đồng','#cbecda',.07],r:['Mưa rào','#184675',.22],
  f:['Sương sớm','#deedf3',.69],a:['Sau mưa','#f9b080',.09]
 }
 const canvas=document.getElementById('sky'),ctx=canvas.getContext('2d')
 const field=Array.from({length:100},(_,i)=>[i*.56984029%1,i*.75487766%1,.55+i%9/16])
 let current,from,since,wind,lastFrame,slow,light
 let audio,noise,volume,filter
 function silence(){
  if(noise){noise.stop();noise.disconnect();noise=null}
  if(volume){volume.disconnect();filter.disconnect();volume=filter=null}
 }
 function ambience(){
  if(!opt.sound||mode!=='play'||!window.AudioContext)return
  if(!noise){
   audio??=new AudioContext()
   audio.resume().catch(()=>{})
   noise=audio.createBufferSource()
   noise.buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate)
   const samples=noise.buffer.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
   filter=audio.createBiquadFilter()
   volume=audio.createGain();volume.gain.value=0
   noise.connect(filter).connect(volume).connect(audio.destination)
   noise.loop=true;noise.start()
  }
  const rain=current==='r'
  filter.frequency.setTargetAtTime(rain?4500:480,audio.currentTime,.45)
  volume.gain.setTargetAtTime(rain?.055:current==='w'?.09:0,audio.currentTime,.55)
 }
 function reset(){
  current=from=null;wind=1;slow=0;lastFrame=0
  if(world.engine.getHardwareScalingLevel()!==1)world.engine.setHardwareScalingLevel(1)
  light=world.scene.lights.map(l=>l.intensity)
 }
 function change(code,dir){
  if(code!==current){
   from=current;current=code;since=t
   ambience()
   const river=route.rows.slice(player.z).find(r=>r.river)
   wind=river?.river.direction||1
  }
  if(dir)wind=dir
  $('stamp').textContent=route.region[1]+'\n'+styles[code][0]+(code==='w'?(wind>0?' →':' ←'):'')
 }
 function layer(code,weight,w,h){
  if(!weight)return
  const [,color,opacity]=styles[code]
  const grad=ctx.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,color);if(code==='f')grad.addColorStop(.29,color+'bb')
  grad.addColorStop(.55,color+(code==='f'?'15':'55'));grad.addColorStop(1,color+'88')
  ctx.globalAlpha=weight*opacity;ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
  if(!opt.motion||!['w','r','a'].includes(code))return
  ctx.strokeStyle='#e1faff';ctx.lineWidth=1.25
  const n=(code==='r'?96:18)*(slow>=25?.45:1)
  for(let i=0;i<n;i++){
   const [u,v,k]=field[i]
   const x=wrap(u*w+(code==='w'?wind*85:-42)*t*k,w)
   const y=wrap(v*h+t*(code==='w'?26:485)*k,h)
   ctx.globalAlpha=weight*k*.66
   ctx.beginPath()
   if(code==='w'){
    ctx.fillStyle=i%2?'#f4d25e':'#7fa943'
    ctx.ellipse(x,y+16*Math.sin(t*3+i),5,2,t+i,0,Math.PI*2);ctx.fill()
   }else if(code==='a'||i%9===0){
    const age=wrap(t*k+u,1)
    ctx.globalAlpha*=1-age
    ctx.ellipse(u*w,v*h,12*age,4*age,0,0,Math.PI*2);ctx.stroke()
   }else{
    ctx.moveTo(x,y);ctx.lineTo(x-1.5,y+14*k);ctx.stroke()
   }
  }
 }
 function paint(){
  const now=performance.now()
  if(lastFrame&&mode==='play')slow=Math.min(50,Math.max(0,slow+(now-lastFrame>34?1:-1)))
  // Trim distant decoration and particles first, then downsample only the 3D layer.
  if(slow===50&&world.engine.getHardwareScalingLevel()===1)world.engine.setHardwareScalingLevel(1.25)
  lastFrame=now
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  ctx.clearRect(0,0,w,h)
  const blend=from?Math.min(1,(t-since)/3):1
  const dim=code=>code==='r'?.78:code==='c'?.89:code==='f'?.92:1
  world.scene.lights.forEach((l,i)=>l.intensity=light[i]*(dim(from)*(1-blend)+dim(current)*blend))
  layer(from,1-blend,w,h);layer(current,blend,w,h)
  // Mark incoming lanes well before the crossing, even with sound off.
  ctx.globalAlpha=1
  const matrix=world.scene.getTransformMatrix()
  if(!matrix)return
  for(let z=player.z+1;z<=Math.min(player.z+6,route.goal);z++){
   const lane=route.rows[z].traffic
   if(!lane)continue
   const dir=lane.direction
   const p=Bep3D.Vec.TransformCoordinates(new Bep3D.Vec(-2.64*dir,.16,z),matrix)
   const x=(1+p.x)*w/2,y=(1-p.y)*h/2
   if(y<100||y>h-100)continue
   ctx.fillStyle='#513221';ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fill()
   ctx.fillStyle='#ffeb9c';ctx.font='bold 15px Arial';ctx.textAlign='center'
   ctx.fillText(dir===1?'→':'←',x,y+5)
  }
 }
 return {reset,change,paint,ambience,silence,reduced:()=>slow>=25}
})()
