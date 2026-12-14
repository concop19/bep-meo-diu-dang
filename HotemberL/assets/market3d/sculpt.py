"""Market crossing • one Blender metre per cell. X right, Y up the path, Z vertical."""
LOW=False
from math import sin,cos,tau,pi,radians
from mathutils import Vector as V, Matrix, Euler
from contextlib import contextmanager
import random
wood='9c5a32'; bark='693b2c'; honey='e3a85c'; gold='ffbf41'; straw='ffda86'
cream='fff0cc'; white='fffaf0'; dark='392832'; clay='c95737'; brick='a74335'
teal='39776c'; pine='286054'; lime='97c64e'; green='568e3e'; jade='398052'
rose='eb7390'; petal='ffb7ac'; sky='8bd3db'; glass='416378'; tire='32303a'; steel='8b9b9b'
def tint(col,k):
 return ''.join('%02x'%max(0,min(255,round(int(col[j:j+2],16)*k))) for j in (0,2,4))
def radial(n,off=0):
 for j in range(n):
  a=tau*j/n+off
  yield cos(a),sin(a)
def new(i,v):
 global groups,part,transform,rng
 groups={};part='body';transform=Matrix.Identity(4);rng=random.Random(i*87+v)
@contextmanager
def pose(p=(0,0,0),rot=(0,0,0),scale=1,name=None):
 global transform,part
 old=transform;last=part
 if isinstance(scale,(float,int)):scale=(scale,)*3
 transform=old@Matrix.Translation(V(p))@Euler(tuple(map(radians,rot))).to_matrix().to_4x4()@Matrix.Diagonal((*scale,1))
 if name:part=name
 try:yield
 finally:transform=old;part=last
def solid(points,faces,col):
 v,f,c=groups.setdefault(part,([],[],[]))
 n=len(v);v.extend(transform@V(p) for p in points)
 for j,face in enumerate(faces):
  if len(face)<3:continue
  f.append(tuple(n+k for k in face));c.append(col if isinstance(col,str) else col[j%len(col)])
def loft(rings,col):
 pts=[];faces=[];prev=[]
 for ring in rings:
  cur=list(range(len(pts),len(pts)+len(ring)));pts.extend(ring)
  if not prev:faces.append(cur[::-1])
  else:
   for j in range(max(len(cur),len(prev))):
    faces.append(list(dict.fromkeys([prev[j%len(prev)],prev[(j+1)%len(prev)],cur[(j+1)%len(cur)],cur[j%len(cur)]])))
  prev=cur
 faces.append(prev);solid(pts,faces,col)
def box(x,y,z,w,d,h,c,b=0):
 if LOW:b=0
 a=w/2;k=d/2;l=h/2;b=min(b,a*.85,k*.85,l*.9)
 def loop(Z,r=0):
  X=a-r;Y=k-r;u=b*.7
  pts=[(-X,-Y),(X,-Y),(X,Y),(-X,Y)] if not b else [(-X+u,-Y),(X-u,-Y),(X,-Y+u),(X,Y-u),(X-u,Y),(-X+u,Y),(-X,Y-u),(-X,-Y+u)]
  return [(x+i,y+j,z+Z) for i,j in pts]
 loft([loop(-l,b*.48),loop(-l+b),loop(l-b),loop(l,b*.48)] if b else [loop(-l),loop(l)],c)
def lathe(x,y,z,profile,c,n=10,ys=1,off=0):
 if LOW:n=min(n,7)
 loft([[(x+r*u,y+r*v*ys,z+h) for u,v in radial(n,off)] if r else [(x,y,z+h)] for h,r in profile],c)
def cyl(x,y,z,r,h,c,top=None,n=10,ys=1):
 lathe(x,y,z,[(-h/2,r),(h/2,r if top is None else top)],c,n,ys)
def ball(x,y,z,a,b,d,c,n=8,m=5):
 if LOW:n=min(n,6);m=min(m,3) if a>.108 else 2
 lathe(x,y,z,[(d*sin(pi*(j/m-.5)),a*cos(pi*(j/m-.5)) if 0<j<m else 0) for j in range(m+1)],c,n,b/a)
def rod(a,b,r,c,r2=None,n=7):
 if LOW:n=4 if r<.05 else min(n,7)
 a=V(a);b=V(b);vec=b-a
 if vec.length<1e-6:return
 mat=vec.to_track_quat('Z','Y').to_matrix()
 loft([[p+mat@V((u*R,v*R,0)) for u,v in radial(n)] for p,R in [(a,r),(b,r if r2 is None else r2)]],c)
def pipe(pts,r,c,n=6):
 for a,b in zip(pts,pts[1:]):rod(a,b,r,c,n=n)
def ring(x,y,z,r,t,c,n=16):
 pts=[(x+r*u,y+r*v,z) for u,v in radial(n)]
 pipe(pts+[pts[0]],t,c,5)
def leaf(a,b,w,c,arch=.045,split=False):
 a=V(a);b=V(b);v=b-a;u=V((-v.y,v.x,0)).normalized()*w
 if LOW:
  mid=(a+b)*.5+V((0,0,arch))
  solid([a,mid+u,b,mid-u],[(0,3,2),(0,2,1)],c)
  return
 pts=[];faces=[]
 for j in range(6):
  k=j/5;mid=a+v*k+V((0,0,arch*sin(pi*k)));r=(.025,.73,1,.83,.5,.02)[j]
  for s in (-1,0,1):pts.append(mid+u*s*r+V((0,0,-abs(s)*r*w*.32))-(v*.12 if split and j==3 and s==1 else V((0,0,0))))
  if j:
   for l in (0,1):
    h=(j-1)*3+l;faces.extend([(h,h+4,h+1),(h,h+3,h+4)])
 solid(pts,faces,[c,c,tint(c,.87),tint(c,.87)])
def blossom(x,y,z,r,c):
 if LOW:
  ball(x,y,z,r,r,.54*r,c,6,2);ball(x,y,z+.48*r,.47*r,.47*r,.26*r,gold,5,2)
  return
 for u,v in radial(5):
  ball(x+u*r*.55,y+v*r*.55,z,r*.5,r*.47,r*.38,c,5,3)
 ball(x,y,z+r*.28,r*.39,r*.39,r*.38,gold,6,3)
def paw(x,y,z,r,c):
 ball(x,y,z,r*.56,r*.42,.009,c)
 for u,v in [(-.64,.29),(-.24,.68),(.24,.68),(.64,.29)]:ball(x+u*r,y+v*r,z,r*.21,r*.26,.01,c,6,3)
def pot(x,y,z,r,c=clay):
 with pose((x,y,z),scale=r):
  lathe(0,0,0,[(0,.64),(.22,.8),(1,1),(1.17,.62),(1.32,.51),(1.39,.6),(1.55,.59)],c,12)
  cyl(0,0,1.55,.46,.02,bark)
  for h,R in [(.39,.86),(.9,1),(1.38,.6)]:cyl(0,0,h,R,.085,honey)
def crate(x,y,z,s=1,v=0):
 with pose((x,y,z),scale=s):
  box(0,0,.14,.69,.49,.28,wood,.028)
  for k in range(3):box(0,0,.065+k*.11,.725,.53,.075,honey,.01)
  for i in (-1,1):
   for j in (-1,1):box(i*.305,j*.25,.18,.065,.065,.36,bark)
  if v==1:
   for k in range(3):
    with pose((-.2+.2*k,0,.34),(0,0,-22)):
     ball(0,0,0,.075,.17,.06,sky)
     cyl(0,.15,0,.08,.05,glass,0,3)
     ball(.025,-.105,.04,.018,.018,.02,dark,5,3)
  elif v==3:
   for i in (-1,1):
    ball(.15*i,0,.37,.16,.19,.2,cream)
    cyl(.15*i,0,.57,.04,.1,honey,.09)
    cyl(.15*i,0,.55,.065,.04,brick)
  elif v!=4:
   for k in range(6):
    X=(k%3-1)*.205;Y=(k//3-.5)*.2
    if v==2:
     with pose((X,Y,.35),(0,42,0)):cyl(0,0,0,.035,.26,'f18732',.092,7);leaf((0,0,.11),(.08,0,.22),.06,green)
    else:
     ball(X,Y,.345,.117,.1,.12,lime,7,4)
     for u,w in radial(3):leaf((X,Y,.26),(X+.13*u,Y+.11*w,.43),.077,jade,.02)
def lantern(x,y,z,s=1,v=0):
 with pose((x,y,z),scale=s):
  c=clay if v else gold
  lathe(0,0,0,[(.09,.114),(.13,.168),(.24,.2),(.35,.168),(.4,.114)],c,12)
  for h in (.09,.4):cyl(0,0,h,.105,.04,bark)
  for u,w in radial(8):
   pipe([(r*u,r*w,h) for h,r in [(.09,.115),(.13,.17),(.24,.201),(.35,.17),(.4,.115)]],.006,cream if v else wood,4)
  cyl(0,0,.04,.03,.08,clay,.016,6)
def soil(v):
 cyl(0,0,.006,.38,.012,'b48856',n=11,ys=.77 if v else .98)
 for u,w in radial(5):rod((0,0,.09),(.33*u,.26*w,.02),.052,wood,.013,5)
def paving(i,v):
 if i in [1,5,6,7,8,10,13,20,62]:
  color={1:['ccab6b','af8d61'],5:['d5b889','b18c61'],6:['985945','83766c'],7:['847970','555766'],8:['dcbd86','b4b2a3','996540'],10:['a6ca66']*2,13:['64bfc9','4698ac'],20:['a2c965']*2,62:['e3b97e','b58770']}[i][v]
  box(0,0,-.095,5,1,.19,color)
 if i==1:
  for x in [-2.23,2.23]:
   for j in range(5):ball(x,-.4+j*.2,0,.26+rng.random()*.09,.2,.034,lime if j%2 else green,7,3)
  for j in range(7):paw(-1.5+.5*j,.113*(-1)**j,.005,.09,'996439' if not v else '886044')
  if v:
   for k in range(6):ball(rng.uniform(-2,2),.3*(-1)**k,.004,.22,.08,.008,'abbdab',7,3)
 if i==2:soil(v)
 if i==3:
  for k in (-1,0,1):leaf((0,0,.001),(.12*k,.04,.115-.03*abs(k)),.043,[lime,'dab755','b7d8b2'][v],.025)
 if i==4:
  rod((0,0,0),(.043,0,.127),.009,jade)
  leaf((0,0,.04),(-.073,.03,.083),.03,lime,.018)
  blossom(.04,0,.126,.057,[gold,white,'b28ad5'][v])
 if i in (5,6,7,8,10,20,62):
  for j in (-1,1):
   box(0,j*.468,.009,5,.059,.017,cream if i!=20 else honey)
   if i==5:
    box(0,j*.234,.005,5,.06,.01,tint(color,.88))
    for k in range(10):box(k*.5-2.25,j*.234,.011,.08,.067,.006,tint(color,.8))
   if i==7:
    for k in range(6):box(k*.85-2.13,j*.36,.005,.43,.033,.01,straw)
   if i in (8,10,20):
    for k in range(10):box(.5*k-2.25,j*.423,.035,.47,.105,.07,(cream if k%2==0 else honey) if i!=20 else wood,.014)
  if i in (6,8,62):
   for k in range(4):
    for j in range(10):
     with pose((j*.5-2.25,k*.21-.315,.016),(0,0,(j-4.5)*3 if i==62 else 0)):
      box(0,0,0,.484,.193,.029,tint(color,rng.uniform(1,1.19)))
   if i==6:
    for k in (0,2):
     for j in range(9):box(j*.5-2,k*.21-.315,.034,.495,.192,.011,tint(color,1.24))
  if i==10:
   for j in range(7):
    with pose((j*.65-2,(-1)**j*.21,.01)):
     if not v:blossom(0,0,.02,.066,white)
     else:leaf((-.12,0,0),(.12,.05,.005),.071,green,.018)
  if i==20:
   for x in (-2,2):
    for u,w in radial(5):rod((x,0,.14),(x+u*.32,w*.44,.04),.048,bark,.012)
    if not v:
     with pose((x,0,.1),scale=.55):plants(31,1)
    else:
     with pose((x,0,.1)):plants(32,0)
 if i==9:
  for x in (-.13,.13):
   for j in (-1,1):rod((x-.09*(2*v-1),.135*j,.018),(x+.087*(2*v-1),0,.018),.034,cream,n=5)
 if i==11:
  cyl(0,0,.44,.062,.88,teal);cyl(0,0,.066,.164,.132,bark)
  box(0,0,1,.397,.27,.49,dark,.05)
  box(0,0,1.27,.45,.37,.06,honey,.02)
  with pose((0,-.146,.976),(90,0,0)):
   if v==0:paw(0,0,.008,.155,'97ec98')
   elif v==1:box(0,0,0,.287,.069,.036,'ff6747',.015)
   else:
    for x in (-.1,0,.1):ball(x,0,0,.034,.034,.025,gold)
 if i==13:
  for k in range(17):
   x=rng.uniform(-2.13,2.13);y=rng.uniform(-.46,.46)
   ball(x,y,.002,rng.uniform(.07,.35),.018,.006,[sky,'a1e5df','4aa0af'][k%3],6,2)
 if i==14:
  for k in range(12):
   x=k*5/12-2.292
   if v<2:box(x,0,-.08,.42,.178,.16,'b7814a' if v==0 else brick,.013)
   else:
    for j in (-1,1):cyl(x+.104*j,0,-.06,.107,.28,wood,n=7)
  box(0,-.055,.008,5,.04,.016,cream)
 if i in (12,15,18):
  c=(honey if v else wood) if i!=12 else ('948678' if v else 'bb9345')
  for j in range(7):
   box(0,(j-3)*.143,-.047,2,.135,.095,tint(c,1-.05*(j%3)),.012)
   for x in (-.85,.85):cyl(x,(j-3)*.143,.007,.023,.012,dark,n=6)
  for x in (-.947,.947):
   box(x,0,.047,.07,1,.087,cream if i==18 else bark,.018)
   for y in (-.426,.426):
    cyl(x,y,0,.064,.49,wood,n=8)
    cyl(x,y,.17,.072,.067,straw,n=8)
   if i==12:rod((x,-.44,.22),(x,.44,.22),.043,c)
  if i==12:
   for y in (-.37,.37):
    for j in range(10):
     a=(j+.5)*pi/10
     with pose((.85*cos(a),y,-.92+.76*sin(a)),(0,90-degrees(a),0)):box(0,0,0,.25,.18,.18,c,.018)
  if i==18 and not v:box(0,0,.013,.65,.107,.023,teal)
  if i==18 and v:box(0,0,.009,.8,.08,.014,cream)
 if i in (16,17,22):
  length=3.5 if i==22 else 3
  if i==17:
   rod((-1.5,0,-.18),(1.5,0,-.18),.284,wood,n=12)
   box(0,0,.071,2.96,.45,.068,'cc9154',.024)
   for j in (-1,1):
    for k,c in enumerate([honey,bark,honey,wood,honey]):rod((1.5*j,0,-.18),((1.503+.004*k)*j,0,-.18),.24-k*.044,c,n=11)
   for x in (-1,-.35,.67):ball(x,-.177,.084,.2,.118,.066,green if not v else straw,7,3)
   if v:box(0,0,.101,2.958,.39,.016,'e4ac6c')
  else:
   for j in range(-3,4):
    h=length*.5-.017*(j%2);y=j*.105;c=['a6ba52','c49342'][v]
    rod((-h,y,-.055),(h,y,-.055),.058,tint(c,1-.07*(j%3)),n=8)
    for x in (-1,1):
     rod((h*x,y,-.055),((h+.003)*x,y,-.055),.038,bark,n=8)
     box(x*(length/2-.31),0,.01,.079,.744,.024,wood)
   for x in (-1,1):box(x*(length/2-.23),0,.01,.044,.74,.026,cream)
   if i==22:
    for x in (-1.42,1.42):
     if v:pot(x,0,.02,.24)
     else:crate(x,0,.02,.82)
  for k in range(4):ball(-length/2+.12*k,.29-.188*k,-.054,.13,.052,.021,'bcf1e8',6,3)
 if i==19:
  cyl(0,0,.237,.09,.5,wood);cyl(0,0,.5,.142,.19,clay,0,4)
  for j in range(2):rod((-.072+.143*v,-.094,.13+j*.138),(.072-.143*v,-.094,.229+j*.138),.027,cream)
 if i==21:
  for u,w in radial(6):ball(.16*u,.113*w,.026,.12,.08,.032,jade,7,3)
  blossom(0,0,.069,.112,'a584e2' if not v else lime)
from math import degrees

def plants(i,v):
 if i in (23,24,26,28,34,36,40):soil(0)
 if i in (23,28,30,39):
  H={23:.68,28:.54,30:.89,39:1.36}[i]
  X=.23 if i==30 else 0
  rod((0,0,0),(X,0,H),.116,bark,.07,8)
  if i==30:
   for u,w in radial(7):
    pipe([(.13,0,.49),(.34*u,.204*w,.27),(.59*u,.31*w,-.04 if v else -.19)],.047,wood)
   for u,w in radial(9):cyl(.61*u,.38*w,-.03,.038,.31 if v else .57,bark,0,5)
  for k,(u,w) in enumerate(radial(3,pi*.2)):
   rod((X*.52,0,H*.53),(X+.24*u,.21*w,H+.14),.063,wood,.036)
  with pose(name='canopy'):
   if i==39:
    for j,(r,h) in enumerate([(.8,1.27),(.54,1.68)]):
     for k,(u,w) in enumerate(radial(5)):
      ball(u*r*.46,w*r*.46,h+.02*k,r*.64,r*.62,.235,(['d2763a','c84931','e69738'] if v else [jade,green,lime])[k%3],7,4)
   else:
    for j,(x,y,h,r) in enumerate([(-.21,.05,0,.262),(.176,.05,.08,.286),(0,-.15,.013,.243),(-.056,.012,.29,.278)]):
     R=r*(1.33 if i==30 else (.82 if i==23 and v==2 else 1))
     ball(X+x,y,H+h+.08,R,R*.96,R*.94,[jade,green,'71a745','8cba46'][j] if i!=30 else [pine,teal,jade,'599d57'][j],8,5)
    for j,(u,w) in enumerate(radial(10)):
     h=H+.22+.11*sin(j*4)
     leaf((X+.19*u,.17*w,h),(X+.41*u,.37*w,h+.08),.06,lime,.058)
     if i==28:leaf((X+.26*u,.24*w,h),(X+.39*u-.09*w,.33*w+.09*u,h+.08),.053,green,.04)
    for x,y,h in [(-.28,-.179,.006),(.25,-.235,.145),(.02,-.315,-.074)]:
     if i==23 and v==1:
      ball(x,y,H+h,.114,.112,.126,'ced948',9,6)
      leaf((x,y,H+h+.109),(x+.098,y-.074,H+h+.15),.038,jade,.011)
     if i==23 and v==0:blossom(x,y-.046,H+h,.056,cream)
     if i==28:
      for u,w in radial(5):ball(x+u*.042,y+.042*w,H+h,.038,.037,.126,gold if v else 'bad143',6,4)
 if i==24:
  box(0,0,.125,.72,.69,.2,bark,.04)
  box(0,0,.29,.845,.827,.34,green,.12 if v else .043)
  for j in range(9):
   x=(j%3-1)*.268;y=(j//3-1)*.262
   if v:ball(x,y,.43,.154,.16,.108,[green,'73ae48','80b550'][j%3],7,3)
   else:leaf((x-.086,y,.464),(x+.083,y+.081,.47),.052,lime,.021)
 if i in (25,29):
  for root in range(2 if i==29 and v else 1):
   with pose((root*.42,0,0),(0,(-1)**root*6,0),1-root*.22):
    H=1.05 if i==25 else 1.97
    for j in range(10):
     r=(.145 if i==25 else .075)*(1-j*.05)
     cyl(0,0,(j+.5)*H/10,r,H*.102,('73913c' if j>3 else wood) if i==25 else 'b49871',r*.9,8)
     cyl(0,0,(j+1)*H/10,r,.022,honey,n=8)
    with pose(name='fronds'):
     for j,(u,w) in enumerate(radial(5 if i==25 else 7)):
      a=(0,0,H);b=(u*.73,w*.57,H+.21*sin(j*4))
      leaf(a,b,.185 if i==25 else .087,jade if j%2 else green,.29,True)
      if i==29:
       for s in (-1,1):
        for k in range(1,6):
         t=k/7;p=(u*.72*t,w*.56*t,H+.27*sin(pi*t)+.21*sin(j*4)*t)
         leaf(p,(p[0]-s*w*.16+u*.08,p[1]+s*u*.16+w*.08,p[2]-.14),.037,green,.02)
    if i==25:
     rod((0,0,H),(.22,-.18,H-.13),.032,jade)
     if v:lathe(.22,-.18,H-.13,[(-.32,0),(-.2,.105),(-.12,.104),(0,.032)],'943957',9)
     else:
      for j in range(3):
       for u,w in radial(6):
        rod((.22+u*.047,-.18+w*.047,.72+j*.068),(.22+u*.14,-.18+w*.14,.815+j*.068),.034,lime,.022,6)
    else:
     for u,w in radial(7):ball(.104*u,.102*w,H-.1,.045,.047,.062,clay,5,3)
 if i==26:
  with pose((0,0,.17),(5,-11,0)):
   ball(0,0,0,.344,.302,.21,'98725e' if v else '929798',7,4)
   for j in range(3):ball(j*.098-.14,.034,.16,.149,.16,.057,[jade,green,lime][j],6,3)
 if i in (27,41):
  if i==27:
   for s in (-1,1):cyl(.658*s,0,.64,.038,1.28,bark,n=7)
  for j in range(9):
   x=(j-4)*.164;h=1.32-.0032*(j-4)**2
   kmax=(3+int(abs(j-4)**2*.47)) if i==27 else (4+j*7%6)
   begin=(x,0,h)
   for k in range(kmax):
    b=(x+.051*sin(k*1.7+j),-.06*cos(j+k),h-.089*(k+1))
    rod(begin,b,.014,jade,n=5)
    leaf(b,(b[0]+(-1)**k*.112,b[1]-.074,b[2]-.069),.051,green,.018)
    if (j+k)%3==0:blossom(b[0],-.102,b[2],.082,([rose,white] if i==27 else [petal,brick])[v])
    begin=b
 if i==31:
  # Fan with one missing wedge for the characteristic split pad.
  pts=[(0,0,0)]+[(.29*u,.232*w,.024+.008*cos(j*4)) for j,(u,w) in enumerate(radial(13,-1.25))]
  solid(pts,[(0,j,j+1) for j in range(1,13)],[jade,'479353','64a74c'])
  rod((0,0,-.064),(.03,0,.28),.014,pine)
  with pose((.03,0,.26),(12,0,0),name='flower'):
   if v==2:
    cyl(0,0,.05,.045,.111,'a39f42',.1)
    for u,w in radial(6):ball(.058*u,.058*w,.105,.014,.014,.013,bark,5,3)
   else:
    for j in range(2):
     for k in range(7):
      with pose(rot=(0,0,k*360/7+j*24)):
       with pose((0,.038+j*.022,.071),(18 if not v else 46+j*23,0,0)):
        ball(0,0,.033,.052,.032,.113,petal if not j else rose,7,4)
    ball(0,0,.1,.05,.05,.046,gold)
 if i in (32,33):
  for j in range(7 if i==32 else 11):
   x=(rng.random()-.5)*(.43 if i==32 else .85);y=(rng.random()-.5)*(.22 if i==32 else .58)
   h=(.08 if i==33 and v==3 else (.63 if i==32 else .42))*rng.uniform(.78,1.24)
   c=[green,lime,'dbab43','ac793e'][v]
   rod((x,y,0),(x+.079,y,h),.012,c,n=4)
   if i==33 and v==3:continue
   for s in (-1,1):leaf((x,y,.016),(x+.14*s,y+.025*s,h*.66),.028,c,h*.19)
   if i==32:rod((x+.078,y,h),(x+.182,y,h+.16),.039,white if v else straw,.01)
   elif v:
    for k in range(5):ball(x+.09+k*.023,y,h+.027-.005*k*k,.028,.024,.035,gold if v==2 else 'd3d94d',5,3)
 if i==34:
  lathe(0,0,0,[(.02,.38),(.26,.277),(.56,.115),(.68,.178)],'cb8c30' if v else 'e1b541',13)
  for u,w in radial(16):rod((.37*u,.37*w,.035),(.108*u,.108*w,.57),.014,straw if v else lime,n=4)
  cyl(0,0,.548,.16,.072,wood)
 if i==35:
  for j in range(3+2*v):
   with pose((.12*j-.22,.07*(-1)**j,0),(0,(j-2)*6,0)):
    for k in range(5+(j%3)):
     cyl(0,0,.17+.34*k,.055,.34,jade if j%2 else green,n=7)
     cyl(0,0,.323+.34*k,.062,.027,lime,n=7)
     if k>2:
      for u,w in radial(3,k):leaf((0,0,.34*k),(.296*u,.192*w,.34*k+.13),.047,green,.092)
 if i==36:
  for j in range(3):
   for k in range(3):
    x=(k-1)*.246;y=(j-1)*.233;h=.25+j*.095-.07*(v==1)
    cyl(x,y,h*.5,.057,h,bark,n=5)
    ball(x,y,h,.193,.181,.154,[pine,jade,green][j],7,4)
    if v!=1:
     for s in (-1,1):leaf((x,y,h+.121),(x+s*.092,y+.043,h+.23),.051,lime if v==0 else jade)
 if i==37:
  cyl(0,0,.5,.089,1,wood)
  for j in range(3):
   cyl(.05*sin(3*j),0,.74+j*.365,.55-.092*j,.81+.12*v,[pine,teal,jade][j],.02,9)
 if i==38:
  for u,w in radial(5):
   for j in range(5):
    k=(j+1)*.026;h=.14*sin(k*14)
    rod((u*(k-.026),w*(k-.026),.14*sin((k-.026)*14)),(u*k,w*k,h),.005,jade,n=4)
    if v:
     for s in (-1,1):leaf((u*k,w*k,h),(u*k+w*s*.048,w*k-u*s*.048,h+.022),.013,lime,.011)
   if not v:ball(u*k,w*k,h,.028,.023,.028,lime,6,4)
 if i==40:
  box(0,0,.145,.418,.418,.29,clay,.044);box(0,0,.276,.47,.47,.07,honey,.018)
  cyl(0,0,.395,.049,.2,bark)
  ball(0,0,.72,.341,.312,.425,jade,9,6)
  for j,(u,w) in enumerate(radial(13)):
   h=.7+.21*sin(j*2.25)
   ball(u*.281,w*.274,h,.067,.069,.068,'ff9e27' if v else lime,7,4)
   leaf((u*.26,w*.26,h+.03),(u*.34,w*.34,h+.124),.036,green,.016)

def wheel(x,y,r,bike=False):
 with pose((x,y,r),(90,0,0),name='wheel_'+str(x)+'_'+str(y)):
  if bike:
   ring(0,0,0,r*.94,r*.067,tire,16)
   for u,w in radial(10):rod((0,0,0),(r*u,r*w,0),.006,steel,n=4)
  else:
   cyl(0,0,0,r,.101,tire,n=12)
   cyl(0,0,0,r*.68,.109,cream,n=12)
   cyl(0,0,0,r*.51,.121,steel,n=10)
  cyl(0,0,0,r*.223,.13,clay,n=8)
def stripe(x,y,z,c):
 with pose((x,y,z)):
  box(0,0,.08,.016,.19,.16,c)
  for j in (-1,1):
   with pose((0,.05*j,.003),(j*26,0,0)):box(0,0,0,.018,.086,.105,c)
def vehicle(i,v):
 if i==50:
  stripe(0,0,0,cream if v else brick)
  return
 if i==51:
  rod((0,-.05,.064),(0,-.114,.064),.062,straw if not v else white)
  box(0,.069,.053,.17,.053,.065,brick if not v else 'ff583b',.022)
  return
 if i==43:
  for x in (-.43,.43):wheel(x,0,.224,True)
  for a,b in [((-.43,.22),(-.17,.61)),((-.17,.61),(0,.21)),((0,.21),(-.43,.22)),((0,.21),(.294,.49)),((-.156,.48),(.294,.49)),((.425,.22),(.218,.743))]:
   rod((a[0],0,a[1]),(b[0],0,b[1]),.031,teal)
  rod((.218,-.206,.743),(.218,.206,.743),.022,steel)
  for y in (-.185,.185):rod((.213,y,.743),(.112,y,.761),.026,bark)
  ball(-.167,0,.633,.133,.074,.043,bark)
  rod((0,-.064,.217),(0,.07,.217),.082,steel,n=10)
  cyl(.451,0,.635,.139,.218,honey,.187)
  for k in range(3):cyl(.451,0,.553+.083*k,.153+.018*k,.022,wood)
  for u,w in radial(6):
   leaf((.45,0,.68),(.45+.172*u,.17*w,.876),.073,green)
   if v:blossom(.45+.115*u,.113*w,.895,.065,rose if w>0 else white)
  return
 L=[2.25,1.35,2.35,2.65,2.8,2.5,1.8,2][i-42];a=L/2;W=[.715,0,.65,.709,.7,.71,.61,.62][i-42]
 c={42:[teal,'d8796c','548db6'][v],44:'d26236',45:teal,46:'b94932',47:'508d62',48:'e6aa3b',49:'b56a77'}[i]
 box(0,0,.257,L-.16,W-.08,.19,tire,.04)
 for sign in (-1,1):
  if i!=44:wheel(a-.38,(W/2-.031)*sign,.192)
  wheel(-a+.41,(W/2-.031)*sign,.259 if i==46 else .192)
  box(.03,sign*W*.5,.303,.57,.039,.056,steel)
 if i==44:wheel(a-.28,0,.202)
 if i==42:
  box(0,0,.407,L-.06,W,.329,c,.119)
  box(-.1,0,.653,1.346,W-.058,.375,glass,.144)
  box(-.115,0,.85,1.21,.641,.074,cream,.036)
  for y in (-.322,.322):
   for x in (-.589,-.071,.411):box(x,y,.661,.051,.03,.327,c)
   for x in (-.35,.174):box(x,y*1.112,.516,.112,.02,.031,honey)
  for h in (-.19,.19):box(.818,h,.574,.4,.067,.017,cream)
 else:
  cab=a-.381;w=W*(.83 if i==44 else 1)
  box(cab,0,.443,.733,w,.378,c,.054)
  box(cab-.04,0,.806,.61,w-.04,.373,glass,.067)
  box(cab-.055,0,1.002,.696,w+.047,.093,cream,.041)
  for y in (-1,1):
   for x in (cab+.211,cab-.306):box(x,y*(w/2-.018),.816,.054,.047,.401,c)
   box(cab-.165,y*w*.5,.546,.128,.027,.029,honey)
   box(cab+.236,y*w*.53,.735,.067,.052,.111,dark,.018)
  cx=-.367;span=L-.866
  box(cx,0,.41,span+.05,W,.135,wood,.026)
  if i==45:
   box(cx,0,.86,span,W,.849,steel if v==0 else '639ab8',.048)
   for y in (-1,1):
    box(cx,y*W/2,.879,span,.026,.163,cream)
    for k in range(5):box(cx-.63+.3*k,y*W/2,1.144,.073,.013,.183,sky)
   for k in range(4):rod((-a+.027,-.29+k*.15,.526),(-a+.027,-.185+k*.15,.71),.037,clay)
  elif i==48:
   box(cx,0,.733,span,W,.515,wood,.045)
   rod((cx-span/2,0,.982),(cx+span/2,0,.982),W*.515,clay,n=12)
   for y in (-1,1):
    box(cx,y*.31,.766,span*.91,.03,.394,glass)
    for j in range(4):
     x=cx-.315+.207*j
     if not v:
      with pose((x,y*.34,.769),(0,21,0)):
       ball(0,0,0,.061,.037,.167,honey)
       for k in (-.07,0,.07):box(0,y*.034,k,.081,.012,.015,cream)
     else:cyl(x,y*.346,.752,.058,.236,white);cyl(x,y*.346,.896,.04,.049,sky)
  else:
   for s in (-1,1):
    box(cx,s*W*.475,.562,span,.046,.203,c,.021)
    box(cx+s*span*.48,0,.564,.06,W,.205,c)
   if i==44:
    for j in (-1,0,1):
     if not v:pot(cx+j*.439,0,.5,.21)
     else:
      for k in range(5):cyl(cx+j*.439,0,.534+k*.059,.147,.063,cream,.2,10)
    for x in (-.24,.24):box(cx+x,0,.763,.037,W,.03,honey)
   if i==46:
    for k in range(3):
     x=cx+(k-1)*.563
     box(x,0,.767,.544,.68,.58,'ceb434' if not v else honey,.099)
     for z in (.827,.96):box(x,0,z,.548,.687,.018,straw)
     for X in (-.117,.117):box(x+X,0,.816,.026,.7,.536,bark)
   if i==47:
    for j in (-1,0,1):
     x=cx+.479*j
     cyl(x,0,.682,.185,.416,honey,.24,10)
     cyl(x,0,.889,.219,.016,bark)
     if not v:ball(x,0,.897,.22,.231,.101,green)
    if not v:box(cx,0,1.01,span-.09,.54,.095,teal,.034)
   if i==49:
    for j in range(8):
     x=cx-.391+.26*(j%4);y=.145*(-1)**(j//4)
     rod((x,y,.503),(x,y,.807),.023,green)
     leaf((x,y,.615),(x+.085,y*1.7,.798),.061,lime)
     blossom(x,y,.833+.042*(j%2),.129,rose if v else gold)
 for s in (-1,1):
  box(s*(a-.026),0,.285,.071,W*.92,.092,cream,.022)
  for y in (-1,1):
   if s>0:rod((a-.067,y*W*.301,.437),(a+.003,y*W*.301,.437),.064,'ffec98',n=10)
   else:box(-a+.034,y*W*.315,.409,.045,.131,.071,brick,.015)
 for k in range(3):box(a-.006,0,.387+k*.038,.023,W*.29,.019,dark)

def roof(w,d,h,c):
 for s in (-1,1):
  with pose((0,d*.235*s,h),(s*-24,0,0)):
   box(0,0,0,w,d*.56,.114,c,.031)
   for j in range(13):
    x=(j-6)*w/12
    rod((x,-d*.27,.061),(x,d*.27,.061),.027,tint(c,1.14))
 rod((-w*.53,0,h+d*.121),(w*.53,0,h+d*.121),.07,bark)
def flagline():
 for j in range(8):
  x=-1+j*.25;z=.135*x*x+.22;z1=.135*(x+.25)**2+.22
  rod((x,0,z),(x+.25,0,z1),.009,bark,n=5)
  solid([(x+.016,0,z),(x+.234,0,z1),(x+.133,-.043,z-.184)],[(0,2,1)],[brick,cream,teal,honey][j%4])
def market_sign():
 # Hand-lettered strokes fixed to the sign, legible from the path.
 letters=[[(.9,1),(.18,1),(0,.75),(0,.21),(.2,0),(.9,0)],
 [(0,0),(0,1)],[(.92,0),(.92,1)],[(0,.5),(.92,.5)],
 [(.7,1),(.18,1),(0,.78),(0,.23),(.2,0),(.74,0),(.96,.22),(.96,.78),(.7,1)],[(.88,.94),(1.12,1.17),(1.12,1.32)],[(.48,-.23),(.48,-.29)],
 [(.89,.93),(.68,1),(.21,1),(.05,.83),(.09,.62),(.77,.44),(.91,.23),(.77,.04),(.14,.04),(0,.13)],
 [(.4,0),(.4,.98)],[(.26,1.19),(.48,1.21),(.58,1.35),(.49,1.46),(.21,1.44)]]
 for j,L in enumerate(letters):
  x=[-1.012,-.621,-.621,-.621,-.215,-.215,-.215,.373,.769,.769][j]
  pipe([(x+.274*u,-.116,(v-.49)*.363) for u,v in L],.037,cream)
def scene_prop(i,v):
 if i==52:
  for k in range(4):
   for j,(u,w) in enumerate(radial(12,k%2*pi/12)):
    with pose((u*.51,w*.51,k*.135+.069),(0,0,30*j+15*(k%2))):
     box(0,0,0,.156,.264,.128,[clay,'b15039','b96744'][(j+k)%3],.012)
  cyl(0,0,.31,.45,.035,'24596b')
  for x in (-.542,.542):box(x,0,1.013,.092,.102,1.236,bark)
  rod((-.7,0,1.16),(.7,0,1.16),.049,wood)
  roof(1.57,1.18,1.651,teal)
  h=.47 if v else .873;rod((.065,0,h),(.065,0,1.16),.013,straw)
  cyl(.065,0,h-.086,.106,.175,wood,.131);cyl(.065,0,h,.116,.023,steel)
 if i==53:
  lathe(0,0,0,[(0,1),(.58,.97),(.966,.83),(1.29,.598),(1.49,.278)],'c66644',16)
  for j,(h,r) in enumerate([(.212,1),(.499,1),(.78,.927),(1.03,.81),(1.27,.636)]):cyl(0,0,h,r,.032,brick,n=16)
  cyl(0,0,1.714,.229,.599,brick,.16)
  cyl(0,0,1.993,.204,.115,wood)
  box(0,-.934,.29,.812,.26,.58,dark)
  rod((0,-.81,.566),(0,-1.07,.566),.407,dark,n=14)
  for j in range(9):
   a=pi*j/8
   with pose((.477*cos(a),-1.04,.52+.477*sin(a)),(0,-j*22.5,0)):box(0,0,0,.18,.21,.172,wood,.014)
  for x in (-.477,.477):box(x,-1.04,.237,.17,.239,.474,wood)
  if v:
   for j in range(6):cyl((j-2.5)*.108,-1.11,.202,.077,.38+.23*sin(j*2),gold if j%2 else clay,0,7)
  else:box(0,-1.096,.352,.712,.147,.702,bark,.036)
 if i==54:
  def hull(r,h):return [(1.5*r*u,.52*r*w,h+.23*u**4) for u,w in radial(16)]
  loft([hull(.7,-.197),hull(1,.184),hull(.94,.196),hull(.82,.087)],wood)
  pts=hull(1,.213);pipe(pts+[pts[0]],.046,honey)
  for x in (-.87,0,.87):box(x,0,.192,.17,.791,.068,teal)
  for j in range(7):
   with pose((j*.274-.813,.161*(-1)**j,.264),scale=1+j%2*.22):plants(31,v)
  rod((-.29,0,.692),(-1.34,-.72,-.02),.036,bark)
  with pose((-1.382,-.763,-.058),(0,-24,33)):box(0,0,0,.447,.186,.044,honey,.016)
 if i==55:
  for x in (-.44,.44):
   for s in (-1,1):rod((x,s*.577,0),(x,0,1.04),.069,bark)
  rod((-.636,0,1.04),(.636,0,1.04),.079,honey)
  with pose((0,0,1.04),(0,90,0),name='mill'):
   for z in (-.284,.284):
    ring(0,0,z,.925,.043,wood)
    for u,w in radial(12,v*.18):rod((0,0,z),(.926*u,.926*w,z),.028,honey)
   for j,(u,w) in enumerate(radial(12,v*.18)):
    with pose((u*.898,w*.898,0),(0,0,j*30+v*10.31+23)):
     box(0,0,0,.139,.249,.612,'c17d40')
     box(-.045,0,0,.066,.286,.634,honey)
 if i in (56,57,63):
  d={56:1.77,57:.81,63:1.39}[i]
  if i!=57:box(0,0,.811,2.706,d,1.621,'eab77a',.064)
  for x in (-1.327,1.327):
   for s in (-1,1):box(x,d*.49*s,.861,.168,.161,1.722,bark,.02)
  box(0,-d/2,1.49,2.85,.178,.183,wood)
  roof(3.08,d+.271,1.811,teal if i==56 else brick)
  if i==56:
   for x in [-.87,0,.87]:
    box(x,-.907,.849,.811,.064,1.041,pine)
    with pose((x,-.953,1.335),(71*v,0,0)):
     for j in range(8):box(0,0,-.127*j,.776,.062,.11,honey)
     for j in (-.293,.293):box(j,-.041,-.443,.049,.05,1.031,wood)
   roof(3.1,.723,1.439,green)
  if i==57:
   for j in range(9):
    x=(j-4)*.333
    box(x,-.447,1.402,.338,.342,.237,clay if j%2 else cream)
    ball(x,-.571,1.298,.168,.065,.128,clay if j%2 else cream)
   for x in (-.98,0,.98):lantern(x,-.514,.742,1.16,1-v)
   if v:box(0,-.238,1.3,2.58,.22,.039,straw)
  if i==63:
   box(0,-.728,.47,.934,.09,.943,bark)
   rod((0,-.702,.911),(0,-.793,.911),.468,bark,n=16)
   for j in range(-3,4):box(j*.12,-.79,.543,.107,.041,1.193-abs(j)*.057,wood)
   ball(.284,-.849,.568,.05,.049,.05,gold)
   for x in (-.907,.907):
    box(x,-.716,.916,.542,.082,.616,teal)
    for k in (-.116,.116):
     for h in (.79,1.043):box(x+k,-.776,h,.202,.046,.206,straw)
   for k in range(2):box(0,-.852-.138*k,.117-k*.047,1.3+.183*k,.336,.148,honey,.028)
   crate(.96,-.986,.013,.71+v*.241,0 if v else 4)
 if i==58:
  for x in (-2.399,2.399):
   box(x,0,1.43,.295,.321,2.86,wood,.04)
   for h in (.14,.46,2.26):box(x,0,h,.424,.413,.164,bark,.032)
   rod((x,0,1.916),(x*.74,0,2.538),.092,wood)
   lantern(x*.815,-.682,1.633,1.55,v==2)
   crate(x*1.12,-.44,.028,1.03,2 if x<0 else 0)
  box(0,0,2.67,6,.591,.378,bark,.064)
  for j in range(-6,7):
   x=.466*j;c=([clay,'b4472b','953c3a'][v] if j%2 else cream)
   with pose((x,0,2.722),(13,0,0)):box(0,0,0,.471,1.519,.136,c,.029)
   ball(x,-.747,2.449,.233,.074,.191,c,10,5)
  with pose((0,-.315,3.096)):
   box(0,0,0,2.721,.19,.86,honey,.089)
   box(0,-.089,0,2.59,.05,.708,pine if v!=2 else brick,.024)
   market_sign()
  for x in (-1,1):
   with pose((x*.98,-.359,2.06),scale=.881):flagline()
 if i==59:crate(0,0,0,1,v)
 if i==60:
  with pose(rot=(0,0,v*3)):flagline()
  if v:
   for j in range(8):rod((-.945+j*.25,-.022,.121+.135*(-.875+j*.25)**2),(-.804+j*.25,-.022,.121+.135*(-.875+j*.25)**2),.009,cream)
 if i==61:lantern(0,0,0,1,v)
 if i==62:paving(i,v)

def character(i,v):
 bear=i==71
 fur='a85d32' if bear else 'f59b37'
 accent='703a2a' if bear else 'cb5526'
 shirt='72937c' if bear else '448579'
 h=1 if bear else .96
 with pose(scale=.455 if bear else .293):
  # Grounded feet, contrasting soles, linen collar and apron.
  for s in (-1,1):
   ball(.249*s,-.081,.138,.208,.255,.135,accent if bear else cream,10,5)
  with pose(name='coat'):
   ball(0,0,.718,.558,.481,.649,shirt,14,9)
   cyl(0,0,.39,.494,.129,pine,.562,14,.88)
   cyl(0,0,1.138,.489,.146,pine,.54,14,.89)
   ball(0,-.334,.617,.401,.194,.459,cream,12,8)
   box(0,-.514,.616,.392,.057,.269,wood if bear else clay,.042)
   box(0,-.541,.725,.394,.026,.038,honey)
   for s in (-1,1):rod((s*.242,-.415,.871),(s*.334,-.317,1.196),.044,straw)
  with pose((0,0,1.771),(7 if bear and v else -6 if v==5 else 0,0,0),name='head'):
   for s in (-1,1):
    if bear:
     ball(s*.556,.029,.474,.275,.154,.274,accent,10,6)
     ball(s*.556,-.058,.476,.166,.096,.172,petal,9,5)
    else:
     with pose((s*.502,.009,.46),(0,14*s,0)):
      cyl(0,0,.054,.335,.738,fur,.039,4)
      solid([(-.165,-.198,-.084),(.165,-.198,-.084),(0,-.095,.318)],[(0,1,2)],rose)
   ball(0,0,0,.716,.596,.661,fur,16,10)
   ball(0,-.449,-.188,.474,.206,.324,cream,14,8)
   for s in (-1,1):
    ball(.423*s,-.473,-.127,.129,.037,.068,petal,8,4)
    if v==5 or (not bear and v==6):
     pipe([(.29*s-.068,-.584,.047),(.29*s,-.598,.108),(.29*s+.068,-.584,.047)],.023,dark)
    else:
     ball(.289*s,-.555,.047,.072,.049,.111,dark,10,6)
     ball(.289*s-.017,-.601,.088,.023,.017,.027,white)
    pipe([(0,-.677,-.171),(.044*s,-.67,-.219),(.102*s,-.669,-.207),(.137*s,-.657,-.165)],.013,dark)
    if not bear:
     for k in range(2):rod((.388*s,-.585,-.195-k*.069),(.731*s,-.616,-.135-k*.165),.013,bark,.007)
     for k in range(2):
      with pose((s*.651,.158,.04-k*.177),(0,0,s*16)):ball(0,0,0,.051,.175,.061,accent)
   ball(0,-.657,-.103,.124 if bear else .079,.049,.075 if bear else .044,dark if bear else brick)
   if not bear:
    for j in (-1,0,1):
     ball(j*.176,.457,.341,.073,.089,.148,accent)
    cyl(0,0,.601,.395,.25,white,.446,16)
    cyl(0,0,.554,.421,.051,cream,n=16)
    for j in (-1,0,1):ball(j*.324,.001,.843-.105*abs(j),.328,.399,.318,white,12,7)
    ball(.211,-.378,.592,.105,.082,.089,clay)
    for s in (-1,1):leaf((.207,-.373,.657),(.205+s*.099,-.377,.702),.042,green,.024)
   else:
    with pose(rot=(0,0,7)):
     cyl(0,0,.552,.936,.071,honey,n=18)
     cyl(0,0,.716,.587,.291,'e9b458',.482,16)
     cyl(0,0,.642,.591,.103,clay,.559,16)
  for s in (-1,1):
   with pose((.51*s,0,.941),(-62 if bear and v else -28, s*(-134 if (bear and not v and s==1) or v==5 else -16),0),name='arm'+str(s)):
    ball(0,0,-.124,.181,.191,.301,shirt,9,5)
    ball(0,0,-.393,.153,.171,.172,fur if bear else cream,10,5)
  if not bear:
   with pose(name='tail'):
    for j,(x,y,z) in enumerate([(0,.46,.52),(.105,.583,.393),(.271,.664,.321),(.459,.705,.39),(.624,.684,.541),(.695,.672,.72),(.72,.654,.893)]):
     ball(x,y,z,.144,.136,.149,cream if j==6 else accent if j%2 else fur,8,5)
   with pose((-.732,-.401,.782),(0,-16,0),name='spatula'):
    cyl(0,0,.04,.047,.666,wood)
    box(0,0,.532,.228,.047,.363,steel,.023)
    for x in (-.049,.049):box(x,-.025,.552,.025,.01,.181,glass)
  elif v:crate(0,-.763,.685,1.07)
def prize(i,v):
 if i==65:
  cyl(0,0,.003,.218,.006,'4a5350' if v else '625244',n=20,ys=.76)
 if i==66:
  with pose(rot=(0,0,-12),scale=.74 if v else 1):
   ball(.045,0,.202,.217,.095,.152,sky,12,7)
   ball(.056,-.012,.139,.16,.089,.081,cream,10,6)
   for s in (-1,1):
    with pose((-.197,0,.199+.057*s),(0,s*37,0)):ball(0,0,0,.123,.039,.068,'3986a4')
    ball(.153,s*.077,.234,.028,.016,.031,dark)
    ball(.158,s*.092,.243,.009,.008,.009,white)
    ball(.014,s*.096,.181,.066,.017,.045,gold)
   ball(.026,0,.341,.071,.026,.047,gold)
   if v:ring(0,0,.168,.344,.014,straw)
 if i==67:
  with pose((0,0,.208),(-16,0,9 if v else 0),.72 if v else 1):
   box(0,0,0,.491,.071,.364,gold,.022)
   for x in (-.274,.274):
    for h in (-.112,.112):box(x,0,h,.075,.072,.149,honey,.016)
    box(x*.796,-.043,0,.011,.008,.32,cream)
   rod((-.094,-.049,-.111),(.093,-.049,.114),.021,brick)
   for s in (-1,1):
    with pose((s*.079,-.047,-s*.073),(90,0,0)):ring(0,0,0,.046,.015,brick,9)
def make(i,v):
 new(i,v)
 if i<=22:paving(i,v)
 elif i<=41:plants(i,v)
 elif i<=51:vehicle(i,v)
 elif i<=63:scene_prop(i,v)
 elif i in (64,71):character(i,v)
 else:prize(i,v)
 return groups
