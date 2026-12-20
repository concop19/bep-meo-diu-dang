"""Draw standalone table props and build the review sheet. Run with Python 3."""
from pathlib import Path
from math import cos,sin,tau
from xml.etree import ElementTree as ET
import json

root=Path(__file__).resolve().parent
dest=root/'assets'/'table'
dest.mkdir(parents=True,exist_ok=True)
catalog=[]
ink='#653b2b'
cream='#fff4d3'
milk='#fffef4'
gold='#ffc447'
leaf='#589455'
tomato='#df5443'
def p(d,f='none',s=ink,w=3):
    return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}"/>'
def line(d,c=ink,w=2.5):
    return p(d,'none',c,w)
def fill(d,c):
    return p(d,c,'none',0)
def e(x,y,a,b,c,s='none',w=2):
    return f'<ellipse cx="{x:g}" cy="{y:g}" rx="{a:g}" ry="{b:g}" fill="{c}" stroke="{s}" stroke-width="{w}"/>'
def dot(x,y,r,c=milk):
    return e(x,y,r,r,c)
def g(tr,body):
    return f'<g transform="{tr}">{body}</g>'
def at(x,y,body,k=1,r=0):
    return g(f'translate({x:g} {y:g}) rotate({r:g}) scale({k:g})',body)
def grad(key,*colors):
    stops=''.join(f'<stop offset="{i/(len(colors)-1):.3f}" stop-color="{c}"/>' for i,c in enumerate(colors))
    return f'<linearGradient id="{key}" x1=".3" y1="0" x2=".65" y2="1">{stops}</linearGradient>'
def url(k):
    return 'url(#'+k+')'
pal={
 'ivory':('#fffffa','#ffedce','#d59b72'),'pink':('#ffebdf','#ffa497','#e35a63'),
 'red':('#ffb765','#fb6252','#ac3041'),'jade':('#e1ffc3','#87c9a0','#238888'),
 'blue':('#b8f4ff','#66b4dd','#35568f'),'navy':('#7d9acc','#374c84','#232949'),
 'honey':('#ffef97','#ffb432','#de6833'),'wood':('#ffce83','#cf7941','#87422e'),
 'steel':('#d9f5fc','#fffef8','#9db4c3','#648198'),'green':('#dff69b','#89bd4c','#357545'),
 'brown':('#bc7153','#834331','#4f2d2b'),'lilac':('#f7e3ff','#c9a4e8','#9061aa'),
 'pearl':('#fff8dc','#fffef7','#bddee1','#81adb9'),'melon':('#ffdfaa','#fc9484','#ea5164')}
iv,pink,red,jade,blue,navy,honey,wood,steel,green,brown,lilac,pearl,melon=map(url,pal)
shade='#722b192c'
def make(group,slug,name,body,shadow=41,base=93):
    key=group+'-'+slug
    defs=''.join(grad(k,*v) for k,v in pal.items() if url(k) in body)
    art=e(74,base,shadow,6,'#87462b20')+e(73,base-1,shadow*.74,3.8,'#6c33191c')+body
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 112" width="144" height="112" stroke-linecap="round" stroke-linejoin="round"><title>{name}</title><defs>{defs}</defs>{art}</svg>'
    ET.fromstring(svg)
    (dest/(key+'.svg')).write_text(svg+'\n',encoding='utf8')
    catalog.append(dict(id=key,name=name,kind=group))
def scrap(key,name,body,shadow=39,base=90):
    make('scrap',key,name,body,shadow,base)
def eye(x,y):
    return dot(x,y,5,ink)+dot(x-1.5,y-1.5,1.8)
def paw(c):
    return e(0,3,6,4.5,c)+dot(-6,-2,2.5,c)+dot(0,-5,2.5,c)+dot(6,-2,2.5,c)
def blossom(c):
    return ''.join(g(f'rotate({i*72})',e(0,-6,4,6,c)) for i in range(5))+dot(0,0,3,gold)
def sprig(x,y,r=0,k=1):
    return at(x,y,p('M0 0Q-12-16-23-13Q-21 2 0 0Q7-17 21-16Q22 0 0 0',green,'#486233',2.4)+line('M-13-8L0 0L13-10','#608446',1.6),k,r)

# Scraps from a meal
scrap('xuong-ca','Xương cá thu',g('rotate(-18 72 55)',
 p('M103 54Q115 36 132 38L126 54L133 69Q115 73 103 54',blue)+line('M112 53L123 46M113 57L123 63','#365580')+
 ''.join(line(f'M{x+10} 39L{x} 55L{x+10} 69',ink,8)+line(f'M{x+10} 39L{x} 55L{x+10} 69',cream,4) for x in (56,72,88))+
 line('M42 55H109',ink,10)+line('M42 55H109',iv,5)+p('M10 56Q21 26 51 35Q39 55 51 75Q22 80 10 56',blue)+fill('M13 58Q31 61 44 56L49 73Q24 78 13 58',cream)+eye(30,49)+line('M19 62l6-1M22 42l9-4',milk,3)),50,86)
scrap('xuong-ga','Xương gà nướng',g('rotate(-26 72 55)',p('M38 45C29 16 4 36 18 53C0 66 26 91 39 64L102 65C117 90 142 66 125 54C142 34 113 20 102 44Z',iv)+fill('M16 63Q22 75 38 57L103 59Q121 79 130 58Q129 81 104 65L39 64Q23 85 16 63',shade)+p('M37 44Q54 38 64 45L57 54L49 51L42 66L33 59Z',wood)+line('M66 49h29M22 40l6-2M112 39l5 1',milk,4)),40,89)
scrap('duoi-tom','Đuôi tôm',p('M84 56Q114 38 128 55Q136 66 111 68Q132 85 110 91Q91 89 81 67',red)+line('M93 64L115 58M94 70L109 80','#b73730')+p('M17 56Q28 9 79 27Q104 36 94 63Q91 75 78 65Q52 45 40 78Z',red)+p('M17 56Q39 45 40 78Q23 86 17 56',iv)+line('M42 28Q62 31 61 53M67 25Q88 33 81 61',cream,5)+line('M29 44l7-7M51 31l9 2',milk,4))
scrap('vo-so','Vỏ sò điệp',p('M52 86Q5 51 23 38Q24 23 41 25Q55 9 68 21Q84 9 97 24Q116 22 118 39Q140 52 92 86L96 94H47Z',pink)+''.join(line(f'M71 84Q{x} 48 {x} {y}',cream,5) for x,y in [(30,44),(46,31),(68,27),(91,31),(111,44)])+p('M48 93Q69 74 96 93Z',iv)+line('M31 37l6-5M58 24h4',milk,4))
scrap('cang-cua','Càng cua',p('M47 66Q23 69 17 83Q32 103 61 83L69 69Z',honey)+p('M39 64Q27 27 77 21Q111 11 128 36L100 34L96 41L84 37L74 49Q85 61 100 52L107 57L125 47Q118 88 72 84Q50 84 39 64',red)+line('M45 49Q50 34 73 29','#ffd893',6)+dot(73,62,4,cream)+dot(61,53,3,cream)+line('M31 76l9 9',tomato,4))
scrap('trung','Vỏ trứng vỡ',p('M16 52L31 61L38 42L53 56L67 39L77 59L89 49Q84 92 50 94Q21 92 16 52',iv)+p('M16 52L29 36L39 42L31 61ZM38 42L52 33L67 39L53 56ZM67 39L85 37L89 49L77 59Z','#cb9366')+p('M70 40L83 34L89 49L102 37L116 48L127 36Q119 6 93 12Q75 17 70 40',iv)+line('M87 23l10-4M30 70l7 9',milk,5)+p('M95 77L111 60L120 80Z',iv))
scrap('xuong-suon','Sườn nướng còn xương',p('M18 33Q30 9 45 33Q84 16 119 54Q134 53 129 73Q109 99 97 76Q74 46 37 58Q22 73 12 54Z',iv)+p('M39 33Q73 13 108 45L97 49L94 64L83 54L71 59L66 47L46 54Z',wood)+line('M53 35l6 10M71 31l5 13M89 37l4 7','#843925',4)+line('M21 42l7-7M107 75l9-6',milk,4))
scrap('vo-oc','Vỏ ốc hương',p('M19 65L34 34Q45 20 58 31Q75 16 93 34Q116 37 121 70Q94 104 53 84Z',honey)+p('M65 76Q94 28 121 70Q98 103 65 76',iv)+e(95,70,15,10,brown)+line('M31 66Q33 38 54 34M48 76Q47 42 75 32M61 72Q70 43 91 44',cream,6)+''.join(dot(x,y,3.5,'#964628') for x,y in [(31,54),(42,43),(54,61),(66,46),(79,37)]))
scrap('vo-dau','Vỏ đậu phộng',at(60,52,p('M-41-4Q-37-25-13-19Q-2-12 11-22Q34-32 42-8Q52 19 17 19L0 14Q-43 31-41-4',honey)+p('M-34-4Q-24-21-4-8Q24-27 35-9Q34 4 13 4L-3 1Q-27 14-34-4',wood)+line('M-29 10l4 6M14 9l4 6M30 6l5 6',cream,3),1,-23)+at(102,74,p('M-26 0Q-14-24 21-9Q31 9 6 13Q-24 14-26 0',honey)+e(1,-2,15,6,wood),1,18))
scrap('loi-bap','Cùi bắp',g('rotate(-24 72 55)',p('M30 30H112Q138 52 112 79H30Z',iv)+e(30,54,14,25,honey,ink,3)+e(30,54,8,16,cream)+''.join(e(x,y,6,7,honey if (x+y)%5<2 else '#ffe7a7','#ca863a',1.6) for x in range(51,117,13) for y in (39,54,69))+line('M49 35h8M75 35h8',milk,3)),47,94)


# Fruit, vegetables and wrapping
scrap('loi-tao','Lõi táo',line('M69 29Q67 14 78 9',ink,6)+sprig(73,20,-5,.66)+p('M35 34Q65 51 33 76Q64 99 109 79Q79 52 106 33Z',iv)+p('M35 34Q35 16 71 26Q107 14 106 33Q88 44 73 38Q54 46 35 34M33 76Q52 68 68 79Q88 68 109 79Q102 104 72 95Q40 105 33 76',red)+e(66,56,4,8,brown)+e(80,55,3,6,brown)+line('M45 30l9-2M44 81l10 3',milk,4),33,99)
scrap('vo-chuoi','Vỏ chuối',p('M64 48Q81 28 72 13L84 11Q98 30 80 52Q117 38 134 73Q107 62 87 69Q60 93 12 78Q47 75 64 48',honey)+p('M70 48Q47 39 31 53Q40 25 76 38Z',iv)+p('M70 48Q109 55 102 94Q80 81 76 65L65 71Z',honey)+line('M29 78Q55 74 68 57M81 55Q95 62 97 83M85 54l26-1',cream,4)+line('M74 13l10-2M99 91l4 2M13 78l6 2',brown,5))
scrap('dua-hau','Vỏ dưa hấu',p('M10 33Q61 78 128 23Q121 88 73 90Q27 93 10 33',green)+p('M10 33Q62 72 128 23Q113 78 70 78Q28 79 10 33',iv)+p('M10 33Q29 41 42 42Q52 58 65 48Q75 57 91 41Q112 42 128 23Q95 98 10 33',melon)+line('M39 76l1-6M67 86v-6M96 79l-2-5','#347143',4)+dot(52,53,3,ink)+dot(97,49,3,ink))
scrap('vo-cam','Vỏ cam xoắn',p('M31 39Q22 10 81 16Q120 18 114 45Q109 63 67 59Q36 57 40 75L25 75Q14 47 68 45Q105 45 89 34Z',honey)+p('M30 28Q35 49 79 52Q126 54 118 76Q106 98 40 87L22 74Q98 84 96 66Q16 65 30 28',honey)+line('M40 24Q70 12 98 27M34 44Q43 55 83 58M42 80Q70 87 98 75',cream,4)+sprig(94,32,9,.85))
scrap('chanh','Chanh đã vắt',p('M24 48Q17 78 58 89Q95 93 119 60L126 40Z',green)+e(72,46,53,27,'#e2f582',ink,3)+e(72,46,46,22,'#fffed2')+''.join(at(72,46,fill('M4 0L37-15Q47-1 40 13Z','#c4da54'),1,i*45) for i in [])+g('translate(72 46) scale(1 .46)',''.join(g(f'rotate({i*45})',p('M6 0L36-13Q46-4 36 13Z','#b6d754','#8dad48',1.5)) for i in range(8)))+line('M44 40l12 3M80 56l6 4',milk,3)+e(76,46,7,4,cream))
scrap('dau-tay','Cuống dâu tây',p('M32 52Q32 20 77 28Q127 42 105 73Q62 98 32 52',red)+p('M64 49L26 36L50 30L40 13L67 27L87 14L84 30L119 27L97 44L121 60L82 53L66 76L62 56L22 66Z',green)+line('M69 44L62 18','#437035',7)+line('M69 44l24-8M68 46l-23-6','#caef7a',3)+dot(87,66,3,cream)+dot(50,68,3,cream),34,82)
scrap('la-rau','Lá rau héo',p('M21 34Q21 12 50 23Q72 9 84 33Q109 25 109 53L94 65L113 85L104 92L79 74Q59 94 48 77Q20 84 26 62Q5 54 21 34',green)+line('M104 84L42 35M66 55L44 57M75 62L77 39','#dbed9d',5)+dot(38,40,4,'#668535')+dot(54,70,3,'#9da63a'))
scrap('ot','Cuống ớt',p('M26 80Q49 68 54 39Q80 19 108 45Q112 67 93 74L82 65L74 79L58 73Q42 88 26 80',red)+p('M56 38L81 23Q104 3 121 24Q101 16 96 37L110 53L87 44L69 57L71 41Z',green)+line('M62 54L51 67','#ffb772',4)+e(96,81,6,4,cream,ink)+e(111,73,5,3,cream,ink))
scrap('vo-hanh','Vỏ hành tím',p('M36 31L51 14Q55 33 89 29L120 60Q97 96 53 84Q20 71 36 31',lilac)+p('M51 14Q55 39 80 46L98 75Q65 65 51 14','#ffdbdd')+line('M43 32Q42 72 80 80M81 34l23 26','#fff1ce',3)+p('M17 60L40 76L55 92Q23 90 17 60',pink))
scrap('vo-toi','Vỏ tỏi',p('M24 72Q12 35 55 28L66 9Q67 35 90 38Q97 66 66 82L37 76Z',iv)+p('M66 9Q40 61 67 82Q92 88 106 69L91 60L88 36Z',pearl)+line('M51 37Q22 49 39 68M66 32Q68 54 83 68',milk,4)+p('M84 81L114 44Q132 81 84 81',iv))
scrap('la-chuoi','Lá gói bánh',p('M12 46L40 18L69 30L108 21L130 44L108 83L65 92L27 75Z',green)+p('M12 46L63 59L108 21L82 66L129 44L106 84L65 92L27 75Z','#679141')+line('M28 50L47 74M49 55L65 82M76 83L98 65M103 77L118 60','#97c761',3)+line('M39 25L63 55L91 38','#dff1aa',4)+e(68,49,7,4,cream)+e(79,45,4,3,cream))
scrap('giay-vo','Khăn giấy vò',p('M23 55L37 25L64 28L78 13L105 26L120 51L109 80L77 94L54 82L31 86Z',pearl)+fill('M37 25L64 28L58 59L48 48L24 56L36 40M109 80L79 78L92 51L117 51Z','#bad7db')+line('M36 30L56 57L68 45L94 52L109 38M58 58L51 72L80 78L76 91M68 45L76 28','#8ab2be',3)+e(88,37,9,6,'#dc9456')+dot(98,44,4,'#dc9456'))
scrap('tui-tra','Túi trà cũ',line('M58 25Q103-4 122 24Q137 41 111 59',ink,3)+at(53,54,p('M-31-12L-14-33H13L29-13V32H-31Z',iv)+p('M-25-2Q-10 7 23-4V26H-25Z',wood,'#af704c',2)+line('M-9-26h18M-17 17l6-7M7 20l5-9','#8d4c31',4),1,-16)+at(110,65,p('M-14-9L0-19L14-10V19H-14Z',jade)+at(0,2,paw(milk),.94),1,12))
scrap('goi-sot','Gói tương cà',at(70,55,p('M-43-28L-36-23L-28-29H25L21-18L42-11V29L32 24L24 30H-32L-43 26Z',red)+line('M-34-17V17M33-6V17','#aa2d28',3)+e(-3,0,24,20,cream)+dot(-3,4,12,tomato)+sprig(-3,-4,0,.5)+line('M-12 2l3-4',milk),1,-22)+dot(120,26,7,tomato)+dot(128,36,3,tomato))
scrap('giay-keo','Vỏ kẹo',at(72,55,p('M-28-10L-57-24L-53-8L-62 0L-55 9L-58 24L-28 9H29L58 24L55 8L62 1L55-10L58-24L27-10Z',pink)+line('M-42-5l11 5l-12 7M43-7L31 0l12 6','#af5257')+e(0,0,30,21,lilac,ink,3)+line('M-18-14L-9 16M10-16L19 13',cream,6)+at(0,-2,paw(milk),.92),1,-18))
scrap('ly-giay','Cốc giấy bẹp',at(70,55,p('M-36-29L37-23V21L-36 29Z',jade)+p('M-25-28L-18 26H-6L-12-27Z',cream,'none')+e(-36,0,12,29,iv,ink,3)+e(-36,0,7,24,brown)+at(12,0,paw('#327468'),1.45,-90)+line('M34-19L20-13L34-5','#528778',3),1,-23))
scrap('ong-hut','Ống hút gập',at(72,55,line('M-53 15L21 15L43-16L60-16',ink,17)+line('M-53 15L21 15L43-16L60-16',iv,11)+line('M-38 10l6 10M-20 10l6 10M-2 10l6 10M35-12l8 6',tomato,6)+line('M16 11L24 20M21 7L28 14M24 3L31 9','#b57561',2)+e(-53,15,3,6,pink,ink),.97,-19),41,92)
scrap('nap-chai','Nắp chai',g('rotate(13 72 56)',p('M29 42Q72 18 115 42V66Q72 97 29 66Z',blue)+''.join(line(f'M{x} 54v{h}',navy,4) for x,h in [(36,13),(47,18),(60,21),(73,22),(86,21),(99,17),(109,13)])+e(72,43,43,23,blue,ink,3)+e(72,43,35,17,'#33769b')+at(72,43,paw(cream),1.68)+line('M40 36l10-5',milk,3)),38,85)
scrap('khay-banh','Giấy lót bánh',p('M18 41L35 80Q69 102 110 80L128 41Z',pink)+''.join(line(f'M{x} 49L{72+(x-72)*.67} {77+9*sin(i*tau/16):.2f}',cream,5) for i,x in enumerate(range(28,124,12)))+e(73,43,55,22,iv,ink,3)+e(73,44,40,13,'#d59766')+''.join(dot(x,y,r,'#875034') for x,y,r in [(58,48,4),(67,40,3),(87,44,5),(98,48,2)]))
scrap('vo-hop-sua','Hộp sữa rỗng',at(72,57,p('M-35-22L-16-39H29L37-21V33L-9 40L-35 29Z',pearl)+p('M-35-22L-16-39H29L9-22Z',blue)+p('M-35-22H9V37L-35 29Z',jade)+line('M-35 5L-17 15L-35 19M9 1L23-5L36 0','#518489')+e(-12,1,15,17,cream)+at(-12,0,paw(tomato),1.2)+line('M21 17h9M19 23h10',navy,3),.98,16),38,100)


# Glazed ceramics. Different foot sizes, lips, curves and hand-painted motifs.
def cat():
    return (p('M-15-1L-15-14L-6-8Q0-11 7-8L16-14L15-2Q20 12 0 12Q-20 12-15-1',cream,ink,1.8)
        +fill('M7-7L15-12V0L6-2Z','#ea9644')+fill('M-14-12L-8-7L-15-2Z','#8e6251')
        +dot(-7,0,2.2,ink)+dot(7,0,2.2,ink)+e(-11,4,3,1.8,'#f19887')+e(11,4,3,1.8,'#f19887')+line('M-4 4Q-1 8 0 4Q2 8 4 4',ink,1.6))
fish=p('M-16 0Q-5-14 9-3L17-9V9L9 3Q-5 14-16 0',tomato,'#943627',1.4)+dot(-8,-1,1.8,ink)+line('M-2-6Q4 0-2 6',cream,3)
lotus=fill('M0 9Q-15 5-17-6Q-10-6-6-3L0-14L6-3Q10-6 17-6Q15 5 0 9',pink)+line('M-3 6Q-6-3 0-10Q6-3 3 6',milk,2)+line('M-17 7Q0 13 17 7','#3f806e',3)
wave=''.join(line(f'M{-r} 6A{r} {r} 0 0 1 {r} 6',milk,2.3) for r in [4,9,14])
star=p('M0-13L5-5L14-4L8 3L9 12L0 8L-9 12L-8 3L-14-4L-5-5Z',gold,'#af6626',1.6)+line('M-6-2L-2-4',cream,2)
berry=p('M0 14Q-26-10 0-10Q26-10 0 14',red,'#a7332f',1.4)+sprig(0,-6,0,.54)+dot(-5,0,1.7,cream)+dot(5,0,1.7,cream)+dot(0,6,1.4,cream)
orange=dot(0,0,12,'#ef8b29')+dot(0,0,10,cream)+''.join(g(f'rotate({i*60})',fill('M0 0L-4-8Q0-10 4-8Z',gold)) for i in range(6))
bamboo=line('M-4 11L-1-11M3 10L7-9','#457f57',3)+fill('M0-3Q-15-16-15-9L0 0L-14-3Q-14 5-1 4M4 6Q12-8 17-3Q16 5 4 6','#5b9655')
flower=blossom('#fff3b4')
def leftovers(i,x,y,sx=1,sy=1):
    base=fill('M-32 0Q-31-9-18-7Q-7-15 5-8Q31-11 30-2Q39 6 13 7Q1 14-19 8Q-32 9-32 0',['#dc8549','#c26c39','#dc9b46','#dc7646'][i%4])
    base+=line('M-23-2Q-17-6-10-5','#ffc97a',3)+dot(37,2,2.8,'#c77f46')+dot(-34,-5,2,'#df8e4a')
    bits=[
        line('M-16 4Q-2-6 6 1T25-2','#ffdf92',3)+dot(16,2,3.5,tomato),
        e(1,-2,11,6,cream)+e(2,-2,5,4,honey)+e(-15,2,6,3,brown),
        ''.join(at(a,b,e(0,0,4,2,milk),1,c) for a,b,c in [(-7,0,-8),(5,-4,13),(12,3,21),(-16,3,60)]),
        p('M-11-3L5-6L11 1L-5 6Z',iv,'#985126',1.3)+dot(14,2,3,'#8e4926')]
    base+=bits[i%4]+line('M-22 2l4 2M12-6l4 2M-2 3l3 2','#578645',3)
    return g(f'translate({x} {y}) scale({sx} {sy}) rotate({i%3*6-6})',base)
bowls=[
 ('tam-the','Tô mèo tam thể',iv,'#df7343',cat(),52,19,23,0),
 ('ca-koi','Tô cá chép',pearl,'#317394',fish,61,16,20,1),
 ('sen','Tô sen ngọc',jade,'#247365',lotus,56,21,25,2),
 ('song','Tô sóng xanh',navy,'#eebc56',wave,63,18,28,3),
 ('quyt','Tô quýt mật',honey,'#b75224',orange,48,20,19,0),
 ('dau','Tô dâu sữa',pink,'#c64155',berry,54,18,29,1),
 ('truc','Tô trúc xanh',iv,'#467755',bamboo,62,19,24,2),
 ('dem','Tô trời sao',lilac,'#704077',star,50,19,17,3),
 ('chan-meo','Tô chân mèo',blue,'#284e80',paw(milk),59,20,22,0),
 ('cuc','Tô cúc vàng',red,'#923a29',flower,55,17,27,2)]
for i,(slug,name,glaze,rim,motif,a,b,foot,style) in enumerate(bowls):
    y=[38,41,42,39][style]
    x=72-a
    profile=[
        f'M{x} {y} Q{x+3} 92 72 92 T{144-x} {y}Z',
        f'M{x} {y} L{72-foot-8} 84 Q72 98 {72+foot+8} 84 L{144-x} {y}Z',
        f'M{x} {y} Q{x+13} 56 {x+14} 71 Q72 114 {130-x} 71 Q{131-x} 55 {144-x} {y}Z',
        f'M{x} {y} Q{x+21} 68 {72-foot} 87 Q72 96 {72+foot} 87 Q{123-x} 68 {144-x} {y}Z'][style]
    body=e(72,91,foot,8,glaze,ink,2.8)+line(f'M{74-foot} 92Q72 101 {70+foot} 92',rim,3)+p(profile,glaze)
    body+=line(f'M{x+16} 61Q{x+20} 69 {x+23} 70','#ffffffa8',4)
    body+=e(72,y,a,b,glaze,ink,3.2)+e(72,y,a-4,b-3,cream,rim,2.8)+e(72,y+1,a-9,b-6,iv,'#cf9f73',1.4)
    body+=line(f'M{x+10} {y-7}Q{40} {y-b+1} 65 {y-b+2}',milk,3)
    body+=leftovers(i,72,y+2,(a-12)/42,.78)
    body+=at(72,73,motif,1.04 if style==0 else .89)
    for sign in (-1,1):
        u=72+sign*(min(28,a-26) if style in (0,1) else min(24,foot))
        body+=at(u,69,wave if i==3 else paw(rim) if i==0 else motif,.44 if style==3 else .55,sign*-17)
    if i in (0,8):
        for xx in (38,106):
            body=at(xx,27,p('M-11 3L-6-13Q-4-17-1-14L10-2Z',glaze,ink,2.6)+fill('M-6 0L-4-9L4-2Z',pink),1,-8 if xx<72 else 16)+body
    make('bowl',slug,name,body,foot+10,98)

def scallop(n):
    def point(i,r):
        return f'{72+62*r*cos(i*tau/n):.2f} {54+39*r*sin(i*tau/n):.2f}'
    return 'M'+point(0,.92)+''.join('Q'+point(i+.5,1.17)+' '+point(i+1,.92) for i in range(n))+'Z'
plates=[
 ('hoa-mai','Đĩa mai vàng',scallop(9),honey,'#bf6928',flower),
 ('ca','Đĩa hình cá','M8 54Q34 3 101 32L134 17L126 54L134 91L101 76Q34 106 8 54Z',blue,'#255385',fish),
 ('la-sen','Đĩa lá sen','M8 58Q4 10 67 17L75 31L85 14Q139 12 136 56Q130 97 65 92Q20 92 8 58Z',green,'#397343',lotus),
 ('sushi','Đĩa sushi gỗ','M23 20H121Q132 20 132 29L139 74Q139 87 128 87H16Q5 87 5 74L12 29Q12 20 23 20Z',wood,'#783f28',bamboo),
 ('trai-tim','Đĩa tim đào','M72 26C31-11-23 40 28 69L72 97L116 69C166 40 113-11 72 26Z',pink,'#bd405b',berry),
 ('men-lam','Đĩa men lam','M7 54A65 38 0 1 0 137 54A65 38 0 1 0 7 54Z',pearl,'#3462a0',wave),
 ('bat-giac','Đĩa bát giác','M39 15H105L134 37V71L104 93H40L10 71V37Z',navy,'#ffcb6a',star),
 ('tai-meo','Đĩa tai mèo','M20 43L17 9L49 23Q72 17 95 23L127 9L124 43C156 107-12 107 20 43Z',iv,'#b35331',paw('#d47651')),
 ('chanh','Đĩa lát chanh','M17 36Q24 11 72 10Q120 11 127 36Q149 92 72 95Q-5 92 17 36Z',jade,'#347964',orange),
 ('tu-diep','Đĩa cỏ bốn lá',scallop(4),lilac,'#7c4b8c',blossom('#faf3ff'))]
for i,(slug,name,d,base,edge,badge) in enumerate(plates):
    body=g('translate(2 7) scale(.972 .96)',p(d,edge,ink,3))+p(d,base,ink,3)
    x,y,a,b=(63,54,37,20) if i==1 else (72,54,42,19) if i in (4,7) else (72,54,45,23)
    if i==3:
        well='M21 32H123L127 74H17Z'
        body+=p(well,iv,edge,2.8)+line('M27 39H115M29 67h72','#eeb975',2)
    else:
        body+=e(x,y,a,b,iv,edge,2.8)+e(x,y+2,a-4,b-4,'#fff8dd')
    if i==1:
        body+=eye(18,54)+line('M108 47l15-12M109 54h11M108 62l15 9',milk,3)
    elif i==7:
        body+=fill('M24 19L41 27L26 35ZM120 19L103 27L118 35Z',pink)+line('M22 59l10 2M24 67l10-2M122 59l-10 2M120 67l-10-2',edge,2.8)
    elif i==5:
        body+=''.join(at(72+55*cos(t*tau/16),54+31*sin(t*tau/16),fill('M-7 0Q0-10 7 0Q0 10-7 0',edge),.92,t*22.5) for t in range(16))
    elif i not in (3,4):
        body+=''.join(dot(72+50*cos(t*tau/12),54+29*sin(t*tau/12),2.3,edge) for t in range(12) if t%3)
    if i not in (1,5):
        body+=at(72,82 if i!=3 else 80,badge,.6 if i!=3 else .44)+at(72,26 if i not in (2,4) else 30,badge,.38)
    body+=line(f'M{x-a+10} 46q8-7 22-7',milk,3.8)+leftovers(i+1,x,y+1,a/41,1.21)
    make('plate',slug,name,body,47,96)


for i,(key,name,c,badge) in enumerate([
 ('chan-meo','Muỗng sứ chân mèo',pink,paw(cream)),('go-dua','Muỗng gỗ dừa',wood,flower),
 ('inox','Muỗng inox cán ngọc',jade,lotus),('men-lam','Muỗng canh men lam',blue,fish),('trang-sao','Muỗng trăng sao',lilac,star)]):
    spoon=[pearl,wood,steel,pearl,honey][i]
    neck=['M46 50Q69 51 99 43Q132 32 131 54Q131 76 102 64Q67 58 45 63Z',
          'M44 48L120 45Q139 54 120 65L44 61Z',
          'M48 51L110 42Q138 54 110 66L48 59Z',
          'M39 47L112 37Q135 37 129 55Q126 65 109 64L43 65Z',
          'M46 49Q77 57 109 41Q122 31 131 54Q126 77 109 68L46 61Z'][i]
    body=p(neck,c)+line('M65 52L99 48','#ffffffa1',3)+at(112,54,badge,.63 if i in (2,3) else .83)
    body+=p(['M9 54Q8 24 43 34Q80 51 43 76Q10 89 9 54Z','M8 55C8 16 67 27 65 55C65 83 8 95 8 55Z','M9 54C10 25 60 30 64 54C60 78 10 83 9 54Z','M8 54Q5 26 42 30Q74 44 64 66Q41 89 17 75Q8 71 8 54Z','M8 54Q10 29 38 33Q58 33 65 54Q57 75 38 76Q9 80 8 54Z'][i],spoon)
    body+=e(35,54,20,14,iv if i!=1 else wood,'#955c3c' if i==1 else '#98725d',2.2)+line('M19 51Q23 43 34 44',milk,3)+leftovers(i,36,56,.48,.65)
    make('spoon',key,name,g('rotate(-28 72 55)',body),42,94)
for i,(key,name,c,tip,badge) in enumerate([
 ('tre','Đũa tre đốt',honey,'#43734c',bamboo),('son','Đũa son hoa mai',red,'#762d2e',flower),
 ('kham','Đũa khảm ngọc',navy,'#cf9157',star),('meo','Đũa chân mèo',pink,'#944538',paw(cream)),
 ('tram','Đũa gỗ trầm',brown,'#cd8551',wave)]):
    def rod(y,angle):
        shape=p('M9-4L123-8Q136-8 135 0Q135 8 124 8L9 4Q4 0 9-4Z',c,ink,2.8)
        shape+=line('M15-1L86-4','#ffffff9c',2.2)+line('M91-6V6M98-6V6',tip,4)+line('M102-6V6',gold,2)
        if i==0:shape+=line('M30-4V4M57-5V5','#b57832',3)
        if i==3:shape+=e(123,0,13,12,red,ink,2)
        return g(f'translate(0 {y}) rotate({angle} 70 0)',shape+at(119,0,badge,.58 if i!=3 else 1.07)+line('M10 0h12','#bc6333',5))
    make('chopsticks',key,name,g('rotate(-25 72 55)',rod(42,-2)+rod(68,2)),43,99)

assert len(catalog)==len({o['id'] for o in catalog})==60
(dest/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
sheet="""<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bếp Mèo · Bộ sưu tập dọn bàn</title><style>
*{box-sizing:border-box}body{margin:auto;padding:28px 3%;max-width:1180px;color:#593322;background:#fff4df;font:16px 'Segoe UI',sans-serif}
header{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #cf9c67}h1{margin:6px 0 16px;font: bold 34px Georgia}
b{font-size:13px;color:#935239;letter-spacing:.15em}html{scrollbar-width:none}section{display:grid;grid-template-columns:repeat(5,1fr);gap:11px}
a{text-align:center;background:#fffdf5;padding:10px 2px 15px;border:1px solid #e8c49d;border-radius:18px;color:inherit;text-decoration:none;font-weight:600}
a:hover{background:#ffe5b8}img{width:90%;display:block;margin:auto}h2{font:bold 24px Georgia;color:#994023;margin:25px 0 12px}
@media(max-width:720px){section{grid-template-columns:repeat(3,1fr)}a{font-size:13px}h1{font-size:24px}}@media(max-width:440px){section{grid-template-columns:repeat(2,1fr)}}
</style><header><div><b>BẾP MÈO DỊU DÀNG</b><h1>Bộ sưu tập dọn bàn</h1></div><b>60 SVG</b></header>"""
for group,label in [('scrap','Rác trên bàn'),('bowl','Tô'),('plate','Đĩa'),('spoon','Muỗng'),('chopsticks','Đũa')]:
    items=[o for o in catalog if o['kind']==group]
    sheet+=f'<h2>{label} · {len(items)}</h2><section>'
    for o in items:
        sheet+=f'<a href="{o["id"]}.svg"><img src="{o["id"]}.svg" alt="">{o["name"]}</a>'
    sheet+='</section>'
(dest/'index.html').write_text(sheet+'</html>',encoding='utf8')
print(len(catalog),'table assets')

