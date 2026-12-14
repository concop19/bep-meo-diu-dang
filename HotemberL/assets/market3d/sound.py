"""Original synthesized field beds and one-shots. No recordings or network calls."""
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter,sosfilt
import json
P=Path(__file__).resolve().parent
out=P/'audio';out.mkdir(exist_ok=True)
sr=24000
rng=np.random.default_rng(5034)
manifest=[]
def start(seconds):
 global bus
 bus=np.zeros(round(seconds*sr))
def note(at,hz,dur,vol=.3,end=None,attack=.008,decay=4,noise=0):
 t=np.arange(round(sr*dur))/sr;k=t/dur
 env=np.minimum(t/attack,1)*np.exp(-decay*k)*np.minimum((dur-t)*66,1)
 wave=np.sin(2*np.pi*t*(hz+(.5*((end or hz)-hz))*k))
 if noise:
  raw=sosfilt(butter(2,[max(20,hz*.67),min(10500,hz*1.45)],'bandpass',fs=sr,output='sos'),rng.standard_normal(len(t)))
  wave=wave*(1-noise)+raw*noise*1.6
 n=int(sr*at);idx=(n+np.arange(len(t)))%len(bus)
 np.add.at(bus,idx,wave*vol*env)
def ping(at,hz,vol=.22):
 for ratio,dur,amp in [(1,.56,1),(2.01,.22,.33),(3.02,.16,.11)]:note(at,hz*ratio,dur,vol*amp)
def water(at,n,vol):
 for j in range(n):
  f=rng.uniform(320,1350)
  note(at+j*.034,f,.09,vol,f*1.63,noise=.13)
def save(group,name,title,loop=False):
 id='MC0'+str(group);fn=id+'_'+name+'.wav'
 # Snap edges to zero with equal slopes for seamless ambience.
 bus[:240]*=np.sin(np.linspace(0,np.pi/2,240))**2
 bus[-240:]*=np.cos(np.linspace(0,np.pi/2,240))**2
 signal=bus*(.21 if loop else .72)/max(np.max(np.abs(bus)),.01)
 sf.write(out/fn,signal,sr,subtype='PCM_16')
 sf.write(out/fn.replace('.wav','.ogg'),signal,sr,format='OGG',subtype='VORBIS')
 manifest.append(dict(key=fn[:-4],id=id,label=title,seconds=len(bus)/sr,loop=loop))
start(.19);note(0,221,.13,.32,100);note(.014,1620,.09,.15,noise=.95);save(75,'step','Bước chân')
start(.38);note(0,210,.21,.33,72);note(.092,164,.23,.33,80);save(75,'bump','Chạm vật cản')
start(.52);note(0,290,.21,.22,146);water(.021,5,.068);save(75,'raft','Đáp bè')
start(.87);note(0,1160,.51,.21,noise=1);note(.02,372,.55,.31,90);water(.22,10,.14);save(75,'splash','Hụt chân')
for n,label,fs in [('fish','Nhặt Cá',[659,988]),('ticket','Nhận phiếu',[784,988,1319]),('gate','Tới chợ',[523,659,784,1047,1319,1568])]:
 start(.72+.123*len(fs))
 for k,f in enumerate(fs):ping(k*.113,f)
 save(75,n,label)
for j,(zone,title) in enumerate(zip('VGSRDP',['Vườn • chim sâu','Ngõ • lò gốm','Bến • mái chèo','Đồng • gió qua lúa','Đồi • lá trà','Phố • đèn giấy'])):
 start(8)
 for f in (210,512,1600):
  note(0,f,8,.06 if f!=512 else .14,attack=.27,decay=.11,noise=1)
 for k in range(8):
  t=k+.17+rng.random()*.25
  if j==0 and k in (1,3,6):
   note(t,2350,.17,.079,3420);note(t+.15,2750,.24,.057,1860)
  if j==1:
   note(t,1300,.14,.11,noise=.99)
   if k in (1,5):ping(t,836,.041);ping(t+.093,1130,.029)
  if j==2:
   note(t,786,.71,.085,attack=.16,noise=1);water(t+.28,5,.023)
  if j==3:
   note(t,1480,.81,.073,attack=.31,noise=1)
   if k%3==1:note(t,582,.76,.051,660,.27,2,.15)
  if j==4:
   for _ in range(8):note(t+rng.random()*.71,4200,.19,.031,noise=1)
  if j==5:
   note(t,288,.46,.101,noise=.94)
   if k in (0,2,3,6):ping(t,[784,0,660,523,0,0,587][k],.031)
 save(76,zone,title,True)
start(.87);ping(0,1319);ping(.144,1661,.12);save(77,'bell','Chuông xe')
start(1.2);note(0,730,1.17,.3,attack=.35,decay=1.8,noise=.97);save(77,'road','Lốp xe')
start(1.25)
for k in range(10):note(.125*k,94,.157,.13,54,noise=.35)
save(77,'engine','Máy chậm',True)
start(.67);note(0,958,.591,.12,405,noise=.45);note(.12,1692,.45,.11,noise=1);save(77,'brake','Phanh xe')
(P/'sounds.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=1),encoding='utf8')

