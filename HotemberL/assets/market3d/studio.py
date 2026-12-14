"""Compose a second, fully editable scene from linked meshes in the Blender library."""
def display(bpy,P):
 from mathutils import Vector
 import math
 scene=bpy.data.scenes.new('Ngày mở chợ')
 scene.render.engine='CYCLES';scene.cycles.samples=10;scene.cycles.use_denoising=True
 scene.cycles.max_bounces=4;scene.cycles.diffuse_bounces=2
 scene.render.resolution_x=1400;scene.render.resolution_y=900;scene.render.resolution_percentage=100
 scene.render.image_settings.file_format='PNG';scene.render.fps=24
 scene.world=bpy.data.worlds.new('Chiều nắng');scene.world.color=(.68,.79,.98)
 scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
 def link(ob):scene.collection.objects.link(ob);return ob
 def mat(c):
  m=bpy.data.materials.new(c);m.diffuse_color=tuple((int(c[j:j+2],16)/255)**2.2 for j in (0,2,4))+(1,)
  m.use_nodes=True
  m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=m.diffuse_color
  return m
 def slab(name,x,y,z,w,d,h,c,b=.08):
  me=bpy.data.meshes.new(name)
  me.from_pydata([(a*w/2,i*d/2,j*h/2) for j in (-1,1) for a,i in [(-1,-1),(1,-1),(1,1),(-1,1)]],[],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
  me.materials.append(mat(c))
  ob=link(bpy.data.objects.new(name,me));ob.location=(x,y,z)
  mod=ob.modifiers.new('Bo cạnh','BEVEL');mod.width=b;mod.segments=3
  return ob
 def place(i,x,y,z=0,s=1,rot=0,v=0):
  ID=f'MC{i:03d}_{v}'
  src=bpy.data.objects[ID];cp=link(src.copy());cp.animation_data_clear();cp.name=ID+' • Chợ'
  cp.location=(x,y,z);cp.scale=(s,)*3;cp.rotation_euler.z=math.radians(rot)
  for child in src.children:
   o=link(child.copy());o.parent=cp
  return cp
 def lamp(name,loc,power,size,col):
  data=bpy.data.lights.new(name,'AREA');data.energy=power;data.shape='DISK';data.size=size;data.color=col
  a=link(bpy.data.objects.new(name,data));a.location=loc;a.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
 lamp('Nắng mật',(-4,-4,9),1260,5.2,(1,.78,.55))
 lamp('Hắt từ sông',(5,-2,6),610,5.6,(.65,.85,1))
 lamp('Sáng viền',(1,6,8),1100,4.3,(1,.9,.64))
 slab('Bàn trưng bày',0,0,-.94,200,200,.2,'e8d7b9')
 slab('Đế đất',0,0,-.49,10.6,7.1,.69,'a7663d',.2)
 slab('Bờ cỏ',0,.845,-.085,10.65,5.44,.17,'93bc65')
 slab('Mặt nước',0,-2.704,-.166,10.6,1.69,.162,'6bbed0')
 slab('Bến chợ',0,.82,.035,4.9,4.65,.105,'e0b47a')
 for j in (-1,0,1):place(62,0,1.29+j,.105)
 place(58,0,1.61,.095,.91)
 place(57,-2,2.77,.04,.87,0,1);place(57,.7,2.77,.04,.9)
 place(56,-3.65,1.94,0,.92,12,1)
 place(53,3.25,2.04,0,1.08,-16,1)
 place(55,4.37,-1.11,0,.96,-53,1)
 place(52,-4.08,-.24,0,.83,6)
 place(71,.92,.32,.115,1.32,-12)
 place(64,-.44,-.72,.09,1.76,14,5)
 place(43,-2.52,-.85,.066,1.02,-12,0)
 place(44,2.58,-.741,.062,.88,-14,0)
 place(59,1.56,.136,.12,.86,6,3)
 place(59,1.094,-.274,.12,.83,21,1)
 place(59,-1.52,.41,.12,1,17,2)
 for x,y,s,i,v in [(-4.54,2.67,1.4,25,0),(4.15,2.8,1.38,29,1),(-4.57,-1.04,1.25,23,1),(-3.5,.645,1.25,28,1),(4,.107,1.1,40,1),(-2.83,.82,.97,40,1),(2.61,.519,.95,34,0),(4.73,1.01,1.1,35,0),(-4.87,1.14,1.05,35,1),(2.87,2.92,1.1,39,1),(-1.62,2.99,1.1,29,1)]:place(i,x,y,0,s,0,v)
 for j in range(13):place(4,-4.96+j*.176,-1.55+.091*math.sin(j*3.7),0,1.08,0,j%3)
 for j in range(5):place(33,3.03+j*.322,-1.53,0,.61,0,2)
 place(54,-2.83,-2.613,-.079,.957,7,1)
 place(15,.11,-2.067,.084,1.12,0,1)
 place(16,.369,-3.027,-.023,.88,0,0)
 for j in range(6):place(31,2.26+j*.482,-2.67+.327*math.sin(2.5*j),-.068,1.086,0,j%3)
 place(19,1.59,-2.116,-.057);place(19,-1.21,-2.23,-.057)
 cam=link(bpy.data.objects.new('Góc toàn cảnh',bpy.data.cameras.new('Chợ • trực giao')))
 cam.data.type='ORTHO';cam.data.ortho_scale=13.8;cam.location=(5,-16,10.65)
 cam.rotation_euler=(Vector((0,0,.65))-cam.location).to_track_quat('-Z','Y').to_euler()
 scene.camera=cam;scene.frame_set(1)
 scene.render.filepath='//preview/ChoVenSong.png'
 return scene
