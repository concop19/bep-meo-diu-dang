"""Read-only round trip with Blender's built-in glTF importer. Run in background."""
from pathlib import Path
import bpy,json
P=Path(__file__).resolve().parent
assert bpy.app.background and Path(bpy.data.filepath).resolve()==P/'ChoVenSong.blend'
assert bpy.data.scenes['Ngày mở chợ'].camera
src=bpy.data.scenes['Chợ ven sông • Bộ mẫu']
for name in ['geometry','mobile']:
 rows=json.loads((P/(name+'.json')).read_text('utf8'))
 assert len(rows)==155
 for m in rows:
  key=m['key']
  if name=='geometry':
   root=src.objects[key]
   assert all(ob.data.color_attributes.get('Color') for ob in root.children if ob.type=='MESH')
  file=P/'models'/('mobile' if name=='mobile' else '')/(key+'.glb')
  bpy.ops.object.select_all(action='DESELECT')
  assert 'FINISHED' in bpy.ops.import_scene.gltf(filepath=str(file))
  objs=bpy.context.selected_objects
  tris=sum(len(ob.data.polygons) for ob in objs if ob.type=='MESH')
  assert tris==m['triangles'],(key,tris,m['triangles'])
  if m['motion']:assert any(ob.animation_data and ob.animation_data.action for ob in objs),key
  bpy.ops.object.delete()
 print('Verified',name,len(rows))
