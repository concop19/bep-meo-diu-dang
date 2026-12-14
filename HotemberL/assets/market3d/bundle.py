"""Repack the exported GLBs as an offline, shared game library. No downloads."""
from pathlib import Path
import json,struct,base64,gzip,csv,re,math
P=Path(__file__).resolve().parent
root=P.parents[2]
def load(fn):return json.loads((P/fn).read_text('utf8'))
def js(d):return json.dumps(d,ensure_ascii=False,separators=(',',':'))
def b64(b):return base64.b64encode(b).decode()
def write(f,data):(P/f).write_text(data,encoding='utf8')
game=(root/'Mèo đầu bếp qua đường.html').read_text('utf-8-sig')
engine=game.split('<script type="module">',1)[1].split('class l6 extends Error',1)[0]
assert len(engine)>3000000 and 'class se ' in engine
write('engine.js','// Runtime from the project mini-game, rebuilt by bundle.py\nwindow.Bep3D=(()=>{"use strict";'+engine+'\nreturn {Engine:re,Scene:Qe,Mesh:se,Camera:Xn,Vec:T,Color:Se,Bg:Ze,Material:Ge,Sun:oo,Sky:Eu}})();')
design=root/'docs/market-journey'
review=(design/'REVIEW.html').read_text('utf-8-sig')
data=json.loads(review.split('const {zones,assets,mods,routes}=')[1].splitlines()[0])
data['prizes']=json.loads(review.split('const prizes=')[1].splitlines()[0])
rows=list(csv.reader((design/'ASSET_LIST.csv').open(encoding='utf-8-sig')))[1:]
assert data['assets']==rows
catalog=[];audio=load('sounds.json')
meta=load('geometry.json')
special={68:['Thường','Chữ lớn'],69:['Nghỉ','Nhấn','Khóa'],70:['Đến','Hụt','Bỏ qua'],72:['Cá','Phiếu'],73:['Lên bè','Hụt'],74:['Thường','Tắt']}
packed={};cache={}
def encode(filename):
 raw=(P/'models'/filename).read_bytes()
 magic,ver,size,jlen,tag=struct.unpack_from('<4s4I',raw)
 assert magic==b'glTF' and ver==2 and size==len(raw)
 d=json.loads(raw[20:20+jlen]);offset=28+jlen
 def values(a):
  u=d['accessors'][a];v=d['bufferViews'][u['bufferView']]
  return list(struct.iter_unpack('<'+str(int(u['type'][-1]))+'f',raw[offset+v['byteOffset']:offset+v['byteOffset']+v['byteLength']]))
 result=[]
 for n in d['nodes'][1:]:
  attr=d['meshes'][n['mesh']]['primitives'][0]['attributes']
  pos=values(attr['POSITION']);color=values(attr['COLOR_0'])
  assert len(pos)==len(color) and len(pos)%3==0
  verts={};idx=[]
  for xyz in pos:
   pt=tuple(round(f*6000) for f in xyz)
   idx.append(verts.setdefault(pt,len(verts)))
  def to_byte(x):return round(255*(x*12.92 if x<=.0031308 else 1.055*x**(1/2.4)-.055))
  buf=bytearray(struct.pack('<HH',len(verts),len(idx)//3))
  for p in verts:buf.extend(struct.pack('<hhh',*p))
  for j in range(0,len(idx),3):
   c=color[j]
   if c not in cache:cache[c]=bytes(map(to_byte,c[:3]))
   buf.extend(struct.pack('<HHH',*idx[j:j+3]));buf.extend(cache[c])
  result.append([n['name'],[round(f,5) for f in n['translation']],b64(buf)])
 return result
for i,row in enumerate(rows,1):
 code,category,zone,label,stage,footprint,features,role,module,desc=row
 variants=[]
 if i in special:
  for v,l in enumerate(special[i]):variants.append(dict(label=l,file='ui/'+code+'_'+str(v)+'.svg'))
 elif i>=75:
  variants=[dict(**x,file='audio/'+x['key']+'.wav') for x in audio if x['id']==code]
 else:
  for m in meta:
   if not m['key'].startswith(code+'_'):continue
   variants.append(dict(**m,file='models/'+m['key']+'.glb'))
   packed[m['key']]=encode(m['key']+'.glb')
   variants[-1]['mobile']='models/mobile/'+m['key']+'.glb'
 assert variants
 collision='block' if 'Chặn một ô' in role else 'ride' if i in (16,17,22) else 'vehicle' if 42<=i<=49 else 'stand' if i in (1,8,10,12,15,18,20,62) else 'water' if i==13 else 'pickup' if i in (66,67) else 'player' if i==64 else 'none'
 catalog.append(dict(id=i,code=code,category=category,zone=zone,label=label,stage=stage,footprint=footprint,features=features,role=role,module=module,collision=collision,variants=variants))
write('catalog.json',json.dumps(catalog,indent=1,ensure_ascii=False))
data['assets']=catalog;data['audio']=audio
write('catalog.js','window.marketData='+js(data)+';')
# Compress numeric triangle streams and reuse identical parts across states.
pool={};index={}
for key,parts in packed.items():
 index[key]=[[name,pos,pool.setdefault(blob,len(pool))] for name,pos,blob in parts]
packed=gzip.compress(js([index,list(pool)]).encode(),compresslevel=8,mtime=0)
write('models.js','window.marketBytes="'+b64(packed)+'";')
pool.clear()
for key in index:
 index[key]=[[name,pos,pool.setdefault(blob,len(pool))] for name,pos,blob in encode('mobile/'+key+'.glb')]
reduced=gzip.compress(js([index,list(pool)]).encode(),compresslevel=8,mtime=0)
write('mobile.js','window.marketBytes="'+b64(reduced)+'";')
print(len(reduced),'mobile gzip bytes')
print(len(index),'GLBs;',len(pool),'unique pieces;',len(packed),'gzip bytes')
