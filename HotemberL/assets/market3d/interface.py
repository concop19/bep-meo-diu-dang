"""Self-contained vector plates for UI and motion study, 320 x 240."""
from pathlib import Path
P=Path(__file__).resolve().parent/'ui';P.mkdir(exist_ok=True)
ink='#513221';ochre='#ad4c2c';cream='#fff9ee';teal='#356f5b'
def rect(x,y,w,h,r,c,stroke=ink):
 return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}" stroke="{stroke}" stroke-width="2"/>'
def text(x,y,s,n,c=ink):
 return f'<text x="{x}" y="{y}" font-size="{n}" text-anchor="middle" fill="{c}">{s}</text>'
def save(i,v,s):
 (P/f'MC0{i}_{v}.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><g font-family="Segoe UI,Arial,sans-serif" font-weight="700" stroke-linejoin="round" stroke-linecap="round">'+s+'</g></svg>',encoding='utf8')
def fish(x,y):
 return f'<g transform="translate({x} {y})"><path d="M-16 0Q-7 -15 9 -3L17 -9V9L9 3Q-7 15 -16 0Z" fill="#7bc7dc" stroke="{ink}" stroke-width="2"/><circle cx="-8" cy="-1" r="2" fill="{ink}"/></g>'
def ticket(x,y):
 return f'<g transform="translate({x} {y}) rotate(-12)"><path d="M-17 -11H17V-4Q10 0 17 4V11H-17V4Q-10 0 -17 -4Z" stroke="{ink}" stroke-width="2" fill="#ffd465"/>{text(0,6,"%",18,ochre)}</g>'
for v in range(2):
 s=rect(9,81,302,81,20,'#995331')+rect(9,77,302,81,20,cream)
 s+=text(67,113,'8 / 18',17+v*5)+fish(132,106)+text(174,113,'20',18+5*v)+ticket(220,106)+text(271,113,'10%',16+4*v)
 s+=rect(27,132,266,10,5,'#ead8bd','none')+rect(27,132,118,10,5,teal,'none')
 save(68,v,s)
for v in range(3):
 s=''
 for j,(x,y) in enumerate([(160,82),(96,146),(160,146),(224,146)]):
  press=j==0 and v==1
  s+=rect(x-28,y-24,56,56,15,'#955532')
  s+=rect(x-28,y-28+4*press,56,56,15,ochre if press else '#dccfc2' if v==2 else cream)
  s+=f'<path transform="translate({x} {y+4*press}) rotate({[0,-90,180,90][j]})" d="M0 -13L13 5H5V13H-5V5H-13Z" fill="{cream if press else "#a19385" if v==2 else teal}"/>'
 save(69,v,s)
 s=rect(12,16,296,216,23,'#a4633b')+rect(12,11,296,216,23,cream)
 s+=text(160,55,['Đã tới Chợ Sỉ','Mèo hụt chân rồi','Đi thẳng tới chợ?'][v],22)
 s+=text(160,88,['+30 Cá   ·   Giảm 10%','Ví và tủ vẫn nguyên vẹn','Bỏ qua quà dọc đường'][v],15,teal)
 s+=rect(37,111,246,48,14,ochre,ochre)+text(160,141,['Vào chợ','Thử lại','Đi thẳng'][v],17,cream)
 s+=text(160,195,['Đi lại','Đi thẳng tới chợ','Quay lại'][v],15,ochre)
 save(70,v,s)
for i in (72,73,74):
 for v in range(2):
  s=''
  if i==72:
   s=ticket(160,160) if v else fish(160,160)
   for j in range(3):
    s+=f'<circle cx="160" cy="156" r="6" fill="#ffb32b" stroke="#b66121"><animateTransform attributeName="transform" type="translate" values="0 0;{j*23-23} -65;73 -128" dur="1.35s" begin="{j*.12}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" dur="1.35s" begin="{j*.12}s" repeatCount="indefinite"/></circle>'
  if i==73:
   for j in range(2+v):
    s+=f'<ellipse cx="160" cy="124" rx="71" ry="31" fill="none" stroke="{["#5cbbc8","#fdf6dd","#5294ad"][j]}" stroke-width="5" stroke-dasharray="24 10 45 8"><animate attributeName="rx" values="9;{84+19*v}" dur="1.3s" begin="{j*.2}s" repeatCount="indefinite"/><animate attributeName="ry" values="6;43" dur="1.3s" begin="{j*.2}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1.3s" begin="{j*.2}s" repeatCount="indefinite"/></ellipse>'
  if i==74 and not v:
   for j in range(23):
    x=14+j*97%285
    s+=f'<path d="M0 0Q9 4 4 13" fill="none" stroke="{[ochre,teal,"#edac2a","#e58391"][j%4]}" stroke-width="5"><animateTransform attributeName="transform" type="translate" values="{x} -20;{x+18} 96;{x-8} 260" dur="1.9s" begin="{-j*.21}s" repeatCount="indefinite"/></path>'
  save(i,v,s)

