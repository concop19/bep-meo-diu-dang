"""Audit source media and both exported levels. Run with Python 3."""
import json,struct,gzip,xml.etree.ElementTree as ET
from pathlib import Path
import numpy as np
import soundfile as sf
P=Path(__file__).resolve().parent
def read(name):return json.loads((P/name).read_text('utf-8'))
catalog=read('catalog.json')
assert [a['code'] for a in catalog]==[f'MC{i:03d}' for i in range(1,78)]
items=[v for a in catalog for v in a['variants']]
assert len(items)==len(set(v['file'] for v in items))==155+14+17
for v in items:
 f=P/v['file']
 assert f.stem==v.get('key',f.stem)
 if f.suffix=='.svg':assert ET.parse(f).getroot().tag.endswith('svg')
 elif f.suffix=='.wav':
  for source in (f,f.with_suffix('.ogg')):
   a,hz=sf.read(source)
   assert abs(len(a)/hz-v['seconds'])<.01 and np.isfinite(a).all() and np.abs(a).max()>.001
 else:assert f.suffix=='.glb'
for level in ('geometry','mobile'):
 rows=read(level+'.json')
 assert {m['key'] for m in rows}=={v['key'] for v in items if 'triangles' in v}
 for m in rows:
  f=P/'models'/('mobile' if level=='mobile' else '')/(m['key']+'.glb')
  buf=f.read_bytes()
  magic,ver,size,j,tag=struct.unpack_from('<4s4I',buf)
  assert magic==b'glTF' and ver==2 and size==len(buf) and tag==0x4e4f534a
  doc=json.loads(buf[20:20+j])
  assert struct.unpack_from('<II',buf,20+j)==(len(buf)-28-j,0x004e4942)
  arrays=[]
  for ac in doc['accessors']:
   view=doc['bufferViews'][ac['bufferView']]
   assert view['byteOffset']%4==0 and ac['componentType']==5126
   a=np.frombuffer(buf,'<f4',view['byteLength']//4,28+j+view['byteOffset']).reshape(ac['count'],-1)
   assert np.isfinite(a).all()
   if 'min' in ac:
    assert np.allclose(a.min(0),ac['min']) and np.allclose(a.max(0),ac['max'])
   arrays.append(a)
  count=0
  for mesh in doc['meshes']:
   att=mesh['primitives'][0]['attributes']
   pos,n,c=[arrays[att[k]] for k in ('POSITION','NORMAL','COLOR_0')]
   assert len(pos)==len(n)==len(c) and len(pos)%3==0
   assert np.allclose(np.linalg.norm(n,axis=1),1,atol=.001),f
   assert c.min()>=0 and c.max()<=1
   count+=len(pos)//3
  assert count==m['triangles'] and bool(m['motion'])==bool(doc.get('animations'))
  for anim in doc.get('animations',[]):
   for channel in anim['channels']:
    s=anim['samplers'][channel['sampler']]
    times,vals=arrays[s['input']],arrays[s['output']]
    assert np.all(np.diff(times[:,0])>0) and len(times)==len(vals)
    if channel['target']['path']=='rotation':assert np.allclose(np.linalg.norm(vals,axis=1),1)
 print(level,len(rows),'models',sum(m['triangles'] for m in rows),'triangles',sum(bool(m['motion']) for m in rows),'animated')
print('77 groups, 14 SVG, 17 audio pairs passed')
print('Offline game gzip bytes, excluding runtime and sound',sum(len(gzip.compress((P/file).read_bytes())) for file in ['play.html','catalog.js','mobile.js','play.js','lanes.js','viewer.js']))
