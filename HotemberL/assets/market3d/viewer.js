/* Babylon.js adapter. GLB axes +Y up, +X right, front +Z → Babylon +Z away. */
window.openMarketScene=async function(canvas){
 const {Engine,Scene,Mesh,Camera,Vec,Color,Bg,Material,Sun,Sky}=Bep3D
 const packed=Uint8Array.from(atob(marketBytes),x=>x.charCodeAt(0))
 const [parts,pool]=await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
 const engine=new Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true},false)
 const scene=new Scene(engine),camera=new Camera('Chợ ven sông',new Vec(0,7,-8),scene)
 scene.activeCamera=camera;camera.mode=1;camera.minZ=.025;camera.maxZ=160
 const key=new Sun('Nắng',new Vec(.51,-1,.43),scene),sky=new Sky('Trời',new Vec(0,1,0),scene)
 const rgb=h=>Color.FromHexString(h)
 function light(t=0){
  scene.clearColor=new Bg(...[[.95,.914,.807],[.98,.91,.77],[.82,.904,.885],[.183,.252,.36]][t],1)
  sky.intensity=[.74,.78,.74,.85][t];key.intensity=[.39,.44,.33,.43][t]
  sky.groundColor=rgb(['#b39e93','#cd9a83','#ad969e','#8a7c9d'][t])
  sky.diffuse=rgb(['#fff8ed','#fff3eb','#e0f0fb','#abbce2'][t])
  key.diffuse=rgb(['#fff4dd','#ffda9e','#f6f9ee','#ffcb91'][t])
 }
 light()
 const mat=new Material('Sơn lì',scene)
 mat.specularColor=Color.Black();mat.backFaceCulling=false;mat.twoSidedLighting=false
 const cache=new Map,objects=new Set()
 function decode(index){
  if(cache.has(index))return cache.get(index)
  const b=Uint8Array.from(atob(pool[index]),c=>c.charCodeAt(0)),view=new DataView(b.buffer)
  const u=i=>view.getUint16(i,true),l=u(0),n=u(2),points=[],faces=[],colors=[],norm=[]
  const val=i=>view.getInt16(i,true)/6000
  for(let i=0,p=4;i<l;i++,p+=6)points.push([val(p),val(p+2),-val(p+4)])
  for(let i=0,p=4+l*6;i<n;i++,p+=9){
   const a=points[u(p)],m=points[u(p+2)],h=points[u(p+4)]
   const e=m[0]-a[0],f=m[1]-a[1],g=m[2]-a[2],x=h[0]-a[0],y=h[1]-a[1],z=h[2]-a[2]
   let nx=g*y-f*z,ny=e*z-g*x,nz=f*x-e*y,len=Math.hypot(nx,ny,nz)||1
   faces.push(...a,...m,...h)
   for(let j=0;j<3;j++){
    colors.push(b[p+6]/255,b[p+7]/255,b[p+8]/255,1)
    norm.push(nx/len,ny/len,nz/len)
   }
  }
  let data={faces,norm,colors};cache.set(index,data);return data
 }
 function batch(objs,release=o=>o.dispose()){
  // Bake static transforms once per ground strip; keep the actors independent.
  let p=[],n=[],c=[],ix=[],z=objs[0].root.position.z
  for(let o of objs){
   const pieces=o.children?Object.values(o.children):[o.root]
   for(const m of pieces){
    const matrix=m.computeWorldMatrix(true),vs=m.getVerticesData('position'),ns=m.getVerticesData('normal'),cs=m.getVerticesData('color')
    const color=m.material.diffuseColor,base=p.length/3
    for(let j=0;j<vs.length;j+=3){
     const a=Vec.TransformCoordinates(new Vec(vs[j],vs[j+1],vs[j+2]),matrix)
     const b=Vec.TransformNormal(new Vec(ns[j],ns[j+1],ns[j+2]),matrix).normalize()
     p.push(a.x,a.y,a.z-z);n.push(b.x,b.y,b.z)
     if(!cs)c.push(color.r,color.g,color.b,1)
     else {let k=j/3*4;c.push(cs[k],cs[k+1],cs[k+2],1)}
    }
    for(const idx of m.getIndices())ix.push(idx+base)
   }
   release(o)
  }
  const m=new Mesh('Đoạn đường',scene);m.material=mat;m.position.z=z;m.isPickable=false
  m.setVerticesData('position',p);m.setVerticesData('normal',n);m.setVerticesData('color',c);m.setIndices(ix)
  const o={i:-1,root:m,animate(){},dispose(){objects.delete(o);m.dispose()}}
  objects.add(o)
 }
 function create(i,v=0,options={}){
  const a=marketData.assets[i-1],variant=a.variants[v%a.variants.length],name=variant.key
  const root=new Mesh(name,scene),children={}
  root.isPickable=false
  const groups={}
  for(const [part,[x,y,z],index] of parts[name]){
   const separate=!options.merge&&(part!=='body')&&(!options.lite||part==='mill'||i===71)
   const key=separate?part:'body'
   const block=groups[key]??={p:[],n:[],c:[],offset:separate?[x,y,-z]:[0,0,0]}
   const data=decode(index)
   for(let j=0;j<data.faces.length;j+=3){
    block.p.push(data.faces[j]+(separate?0:x),data.faces[j+1]+(separate?0:y),data.faces[j+2]-(separate?0:z))
    block.n.push(data.norm[j],data.norm[j+1],data.norm[j+2])
    const k=j/3*4
    block.c.push(data.colors[k],data.colors[k+1],data.colors[k+2],1)
   }
  }
  for(const [key,d] of Object.entries(groups)){
   const m=new Mesh(name+'-'+key,scene);m.parent=root;m.material=mat;m.isPickable=false
   m.position.set(...d.offset)
   m.setVerticesData('position',d.p);m.setVerticesData('normal',d.n);m.setVerticesData('color',d.c)
   m.setIndices(Array.from({length:d.p.length/3},(_,j)=>j))
   children[key]=m
  }
  const o={root,children,i,v,variant,phase:0,
   at(x,y,z,scale=1,yaw=0){root.position.set(x,y,z);root.scaling.setAll(scale);root.rotation.y=yaw;return this},
   animate(t,detail=true){
    const q=t+this.phase,w=Math.sin(q*3.4)
    for(const [name,m] of Object.entries(children)){
     if(name.startsWith('wheel'))m.rotation.x=q*4
     if(name==='mill'&&v)m.rotation.x=q*1.22
     if(name==='tail')m.rotation.y=w*.24
     if(name==='head')m.rotation.x=(i===71&&v?.135:.043)*w
     if(name==='arm1'&&i===71&&!v)m.rotation.z=.34*Math.sin(q*7)
     if(['canopy','fronds','flower'].includes(name))m.rotation.z=.042*Math.sin(q*1.7)
    }
    if(!detail)return
    if(i===64){
     let r=q%1.6
     root.position.y=[.008*w,.25*Math.abs(Math.sin(q*4)),0,.04*w,0,.11*Math.abs(Math.sin(5*q)),.096*w][v]
     root.scaling.y=[1,1,1-.13*Math.max(0,1-r*4),1,1,1,.91+.09*w][v]
     root.position.z=v===4?.15*Math.sin(q*5):0;root.rotation.z=v===6?w*.19:0
    }
    if(i===66||i===67){root.rotation.y=q*1.54;root.position.y=.042*w+(v?.26*(q%1):0)}
   },
   dispose(){objects.delete(o);root.dispose(false,false)}
  }
  objects.add(o);return o
 }
 let last
 function look(x,y,z,span,yaw=.53,pitch=.55){
  const r=16
  camera.position.set(x+r*Math.sin(yaw)*Math.cos(pitch),y+r*Math.sin(pitch),z-r*Math.cos(yaw)*Math.cos(pitch))
  camera.setTarget(new Vec(x,y,z))
  const ratio=engine.getRenderWidth()/Math.max(1,engine.getRenderHeight())
  camera.orthoLeft=-span/2;camera.orthoRight=span/2;camera.orthoTop=span/ratio/2;camera.orthoBottom=-camera.orthoTop
  last=[x,y,z,span,yaw,pitch]
 }
 const resize=()=>{engine.resize();if(last)look(...last)}
 new ResizeObserver(resize).observe(canvas)
 return {engine,scene,camera,light,create,look,resize,objects,batch,clear(){for(const o of objects)o.dispose()},frame(){scene.render()}}
}
