"""Run in Blender background with factory startup. One collection per variant."""
import bpy,sys,math,os,json,csv,struct
from pathlib import Path
from mathutils import Vector as V,Quaternion
P=Path(__file__).resolve().parent
sys.path.insert(0,str(P))
import sculpt as S
source=P.parents[2]/'docs/market-journey/ASSET_LIST.csv'
rows=list(csv.reader(source.open(encoding='utf-8-sig')))[1:]
assert len(rows)==77
mobile='--mobile' in sys.argv
models=P/'models'/('mobile' if mobile else '')
models.mkdir(exist_ok=True,parents=True)
# Build a clean scene without changing any open document.
if not bpy.app.background or bpy.data.filepath:raise RuntimeError('Use blender -b --factory-startup')
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene;scene.name='Chợ ven sông • Bộ mẫu';scene.render.fps=24;scene.frame_end=96
scene.unit_settings.system='METRIC'
scene.view_settings.view_transform='Standard'
scene.world=bpy.data.worlds.new('Sương sớm');scene.world.color=(.53,.64,.75)
scene.render.engine='CYCLES';scene.cycles.samples=10;scene.cycles.use_denoising=True
scene.render.resolution_x=1600;scene.render.resolution_y=1000
mat=bpy.data.materials.new('Men mờ • Màu theo mặt');mat.use_nodes=True
nodes=mat.node_tree.nodes
vc=nodes.new('ShaderNodeVertexColor');vc.layer_name='Color';vc.location=(-490,120)
bs=nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.87
mat.node_tree.links.new(vc.outputs['Color'],bs.inputs['Base Color'])
palette={}
def rgb(h):
 if h not in palette:
  u=[int(h[j:j+2],16)/255 for j in (0,2,4)]
  palette[h]=tuple(((v+.055)/1.055)**2.4 if v>.04045 else v/12.92 for v in u)+(1.,)
 return palette[h]
def mesh(name,pts,faces,cols):
 me=bpy.data.meshes.new(name)
 me.from_pydata(pts,[],faces);me.update()
 if me.validate():raise ValueError(name)
 me.materials.append(mat)
 ca=me.color_attributes.new(name='Color',type='BYTE_COLOR',domain='CORNER')
 ca.data.foreach_set('color_srgb',[q for face,c in zip(faces,cols) for _ in face for q in tuple(int(c[j:j+2],16)/255 for j in (0,2,4))+(1,)])
 return me
def xyz(p):return (p[0],p[2],-p[1])
def track(i,v,part):
 # Keyframes in Blender coordinates. Each track loops seamlessly.
 if part.startswith('wheel') or part=='mill':
  return ('rotation',(0,1,0) if part!='mill' else (1,0,0),[0,90,180,270,360],1.32 if part!='mill' else 5) if part!='mill' or v else None
 if i==71 and part=='arm1':return ('rotation',(0,1,0),[-12,15,-12,15,-12] if not v else [0,-8,0],1.8)
 if part=='head':return ('rotation',(1,0,0),[0,10,0] if i==71 and v else [0,3,0],2.3)
 if part=='tail':return ('rotation',(0,0,1),[-11,11,-11],1.7)
 if part in ('canopy','fronds','flower'):return ('rotation',(0,1,0),[-2,2,-2],3.4)
 if part=='root':
  if i==64:
   if v==4:return ('translation',(0,1,0),[0,.18,0],.46)
   return ('translation',(0,0,1),[[0,.012,0],[0,.17,.235,.17,0],[0,-.03,0],[0,.035,0],[0],[0,.12,0,.12,0],[0,.07,-.25,0]][v],[1.8,.25,.22,1.3,1,.81,.72][v])
  if i in (66,67):return ('translation',(0,0,1),[0,.06,0] if not v else [0,.19,.45,0],1.6 if not v else .66)
def keyframes(data,pivot):
 kind,axis,values,duration=data
 prev=None
 for j,value in enumerate(values):
  time=duration*j/(len(values)-1)
  val=Quaternion(V(axis),math.radians(value)) if kind=='rotation' else V(pivot)+V(axis)*value
  if kind=='rotation':
   if prev is not None and val.dot(prev)<0:val.negate()
   prev=val
  yield time,val
def write_glb(name,objects,meta):
 # Convert Blender's mesh loops to non-indexed flat shaded glTF, one material.
 raw=bytearray();views=[];access=[];meshes=[];ns=[dict(name=name,children=[],extras=meta)]
 anim=dict(name='Loop',samplers=[],channels=[])
 def stream(values,typ):
  dim=len(values[0]);fmt='<'+str(dim)+'f';offset=len(raw)
  for x in values:raw.extend(struct.pack(fmt,*x))
  views.append(dict(buffer=0,byteOffset=offset,byteLength=len(raw)-offset))
  item=dict(bufferView=len(views)-1,componentType=5126,count=len(values),type=typ)
  if typ in ('SCALAR','VEC3'):
   item.update(min=list(map(min,zip(*values))),max=list(map(max,zip(*values))))
  access.append(item)
  return len(access)-1
 def animate(index,data,pivot):
  if not data:return
  keys=list(keyframes(data,pivot))
  a=stream([(t,) for t,_ in keys],'SCALAR')
  b=stream([(q.x,q.z,-q.y,q.w) for t,q in keys],'VEC4') if data[0]=='rotation' else stream([xyz(q) for t,q in keys],'VEC3')
  anim['channels'].append(dict(sampler=len(anim['samplers']),target=dict(node=index,path=data[0])))
  anim['samplers'].append(dict(input=a,output=b,interpolation='LINEAR'))
 animate(0,objects[0][3],(0,0,0))
 count=0
 for part,obj,pivot,data,cols in objects[1:]:
  me=obj.data;me.calc_loop_triangles()
  pos=[];norm=[];color=[]
  for tri in me.loop_triangles:
   if tri.area<1e-12:continue
   count+=1
   for v in tri.vertices:
    pos.append(xyz(me.vertices[v].co));norm.append(xyz(tri.normal));color.append(rgb(cols[tri.polygon_index]))
  attrib=dict(POSITION=stream(pos,'VEC3'),NORMAL=stream(norm,'VEC3'),COLOR_0=stream(color,'VEC4'))
  meshes.append(dict(name=part,primitives=[dict(attributes=attrib,material=0)]))
  ns[0]['children'].append(len(ns))
  animate(len(ns),data,pivot)
  ns.append(dict(name=part,mesh=len(meshes)-1,translation=xyz(pivot)))
 doc=dict(asset=dict(version='2.0',generator='HotemberL • Blender '+bpy.app.version_string),scene=0,scenes=[dict(nodes=[0])],nodes=ns,meshes=meshes,materials=[dict(doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.87))],accessors=access,bufferViews=views,buffers=[dict(byteLength=len(raw))])
 if anim['channels']:doc['animations']=[anim]
 b=json.dumps(doc,ensure_ascii=False,separators=(',',':')).encode()
 b+=b' '*(-len(b)%4)
 (models/(name+'.glb')).write_bytes(struct.pack('<4s4I',b'glTF',2,28+len(b)+len(raw),len(b),0x4e4f534a)+b+struct.pack('<II',len(raw),0x004e4942)+raw)
 return count
def addobject(name,collection,parent=None,m=None):
 obj=bpy.data.objects.new(name,m);collection.objects.link(obj)
 if parent:obj.parent=parent
 else:obj.empty_display_size=.083
 return obj
def build(i,v,label,row,col,pos):
 name=row[0]+'_'+str(v)
 group=bpy.data.collections.new(name+' • '+label);col.children.link(group)
 root=addobject(name,group)
 root.location=pos;root['variant']=label;root['role']=row[7];root['footprint']=row[5]
 objects=[('root',root,V(pos),track(i,v,'root'),[])]
 S.LOW=mobile and i not in (64,71,66,67)
 groups=S.make(i,v)
 pts=[p for ps,fs,cs in groups.values() for p in ps]
 bounds=[list(map(f,zip(*pts))) for f in (min,max)]
 for part,(pts,faces,cols) in groups.items():
  pivot=(V(tuple(map(min,zip(*pts))))+V(tuple(map(max,zip(*pts)))))*.5
  if part=='tail':pivot=V((0,.14,.15))
  if part.startswith('arm'):pivot=V((.51*(1 if part=='arm1' else -1),0,.94))*(.455 if i==71 else .293)
  if part=='body':pivot=V((0,0,0))
  obj=addobject(name+'_'+part,group,root,mesh(name+'_'+part,[p-pivot for p in pts],faces,cols))
  obj.location=pivot
  objects.append((part,obj,pivot,track(i,v,part),cols))
 for part,obj,pivot,data,cols in objects:
  if not data:continue
  obj.rotation_mode='QUATERNION'
  path='rotation_quaternion' if data[0]=='rotation' else 'location'
  for time,val in keyframes(data,pivot):
   setattr(obj,path,val);obj.keyframe_insert(data_path=path,frame=1+round(24*time))
 meta=dict(id=row[0],label=label,role=row[7],cell=row[5],bounds=bounds)
 n=write_glb(name,objects,meta)
 return dict(key=name,label=label,triangles=n,bounds=bounds,parts=list(groups.keys()),motion=[part for part,_,_,anim,_ in objects if anim])
def collection(name):
 c=bpy.data.collections.new(name);scene.collection.children.link(c);return c
allmodels=[];cat=None;ix=0
for i,row in enumerate(rows,1):
 if i in [68,69,70] or i>=72:continue
 if row[1]!=cat:cat=row[1];parent=collection(cat)
 col=bpy.data.collections.new(row[0]+' • '+row[3]);parent.children.link(col)
 variants={11:['Đi','Dừng','Chuyển pha'],60:['Vải','Giấy']}.get(i,row[-1].split(', '))
 for v,label in enumerate(variants):
  allmodels.append(build(i,v,label,row,col,((ix%10)*6.7,-(ix//10)*4.4,0)))
  ix+=1
(P/('mobile.json' if mobile else 'geometry.json')).write_text(json.dumps(allmodels,ensure_ascii=False,indent=1),encoding='utf8')
scene.frame_set(1)
# Save an overview that opens with the vertex palette visible.
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   sp=area.spaces.active;sp.shading.color_type='VERTEX';sp.overlay.show_overlays=False
   sp.region_3d.view_location=(30,-28,0);sp.region_3d.view_distance=65
   sp.region_3d.view_rotation=V((0,1,-1.4)).to_track_quat('-Z','Y')
   sp.region_3d.view_perspective='ORTHO'
scene['Readme']='1 m = 1 ô. Mỗi MC là một bộ mẫu. Màu nằm ở Color trên mặt lưới. Phát timeline để xem chuyển động.'
bpy.context.preferences.filepaths.save_version=0
if not mobile:
 import studio
 showcase=studio.display(bpy,P)
 bpy.ops.wm.save_as_mainfile(filepath=str(P/'ChoVenSong.blend'),compress=True)
print(len(allmodels),'models',sum(m['triangles'] for m in allmodels),'triangles')
