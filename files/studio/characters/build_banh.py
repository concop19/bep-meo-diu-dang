"""Dress the original kitchen rig. Run this file to regenerate cau-banh.svg."""
from pathlib import Path
import xml.etree.ElementTree as ET

here = Path(__file__).resolve().parent
ns = 'http://www.w3.org/2000/svg'
ET.register_namespace('', ns)
svg = ET.parse(here.parent / 'cat/cat.svg').getroot()
svg.attrib.update(viewBox='44 17 244 274', width='400', height='466', role='img',
                  **{'aria-label': 'Cậu Bảnh · Giao hàng tận bếp'})
def part(name):
    return svg.find(f".//*[@id='{name}']")

def add(parent, markup):
    parent.extend(ET.fromstring(f'<g xmlns="{ns}">{markup}</g>'))

# Preserve the original joint coordinates and put the handset in front of the cheek.
part('catPlacement').attrib.pop('transform')
part('catScaleGroup').attrib.pop('transform')
part('layer-z0').set('transform','translate(160 276) scale(1.38 1)')
root = part('rig-root')
arm = part('rig-arm-r')
root.remove(arm)
root.append(arm)
add(svg, """
<style>
svg{--cat-highlight:#ffefd6;--cat-orange:#e8b781;--cat-shadow:#ae6942;--cat-fur:#d99759;--cat-stripe:#965131;--cat-cream:#fff5da}
.bone-overlay,#cheekSkin{display:none}
#rig-root{transform-origin:160px 276px;animation:breath 3.2s ease-in-out infinite}
#rig-head{transform-origin:160px 179px;animation:listen 3.2s ease-in-out infinite}
#rig-arm-r{transform-origin:200px 194px;transform:rotate(-92deg);animation:phone 3.2s ease-in-out infinite}
#rig-arm-l{transform-origin:120px 194px;animation:quote 3.2s ease-in-out infinite}
#rig-tail{transform-origin:196px 244px;animation:tail 2.8s ease-in-out infinite alternate}
#eyes{transform-origin:160px 131px;animation:blink 4.1s infinite}
#glint{transform-origin:208px 117px;animation:shine 3.2s infinite}
#rig-ear-l{transform-origin:125px 92px;animation:twitch 4.1s infinite}
#mouth{transform-origin:160px 153px;animation:talk 3.2s infinite}
@keyframes breath{50%{transform:scale(1.008,.984)}}
@keyframes listen{35%,65%{transform:rotate(4deg) translateY(2px)}}
@keyframes phone{35%,65%{transform:rotate(-88deg)}}
@keyframes quote{35%,65%{transform:rotate(11deg)}}
@keyframes tail{to{transform:rotate(18deg)}}
@keyframes blink{0%,45%,50%,100%{transform:scaleY(1)}47%{transform:scaleY(.07)}}
@keyframes twitch{60%,70%{transform:rotate(0)}65%{transform:rotate(-10deg)}}
@keyframes shine{0%,48%,80%,100%{transform:scale(0)}62%{transform:scale(1.3) rotate(90deg)}}
@keyframes talk{0%,16%,34%,50%,100%{transform:scaleY(1)}8%,25%,43%{transform:scaleY(1.48)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
 <linearGradient id="slick" x2="0" y2="1"><stop stop-color="#665157"/><stop offset="1" stop-color="#322237"/></linearGradient>
 <linearGradient id="jacket" x2="0" y2="1"><stop stop-color="#418a83"/><stop offset="1" stop-color="#174847"/></linearGradient>
 <linearGradient id="gold"><stop stop-color="#da8636"/><stop offset=".5" stop-color="#ffe69c"/><stop offset="1" stop-color="#c67a25"/></linearGradient>
</defs>
""")
add(part('layer-z2'), """
<g fill="#fa957f" opacity=".68"><ellipse cx="115" cy="148" rx="12" ry="6"/><ellipse cx="205" cy="148" rx="12" ry="6"/></g>
<g id="eyes" fill="url(#eyeIris)">
 <circle cx="133" cy="132" r="10"/><circle cx="187" cy="132" r="10"/>
 <g fill="white"><circle cx="130" cy="129" r="3.8"/><circle cx="184" cy="129" r="3.8"/></g>
</g>
<g fill="none" stroke="#482b27" stroke-linecap="round" stroke-width="4">
 <path d="M120 112Q128 106 139 112M179 115Q189 115 196 108"/>
 <path d="M145 153Q154 158 160 148Q168 157 178 149" stroke-width="3"/>
</g>
<path id="mouth" d="M151 154Q162 173 175 152Q164 155 160 150Q157 155 151 154" fill="#b7594c"/>
<path d="M154 141Q160 137 166 141Q166 144 160 148Q154 144 154 141" fill="#e48073"/>
""")
add(part('layer-z3'), """
<path d="M117 179Q106 219 119 257Q160 271 201 257Q214 219 203 179Z" fill="url(#jacket)"/>
<path d="M136 179L160 231L185 179" fill="#fff9e9"/>
<path d="M130 183L120 205L133 206L129 215L158 237L137 182M190 183L200 205L187 206L191 215L162 237L183 182" fill="#68b7a5"/>
<path d="M158 194L144 188Q138 197 145 205L159 199L176 205Q182 195 176 188Z" fill="#b33d36"/>
<circle cx="160" cy="197" r="5" fill="#f4ad48"/>
<g fill="url(#gold)"><circle cx="160" cy="237" r="3.7"/><circle cx="160" cy="249" r="3.7"/></g>
<path d="M178 226L186 218L192 224L196 221L197 228Z" fill="#ffd782"/>
<path d="M175 228H198" stroke="#123a38" stroke-width="4"/>
""")
add(part('layer-z4'), """
<path d="M115 83Q128 63 154 58Q173 55 178 36Q194 43 190 56Q210 51 211 35Q235 72 193 85Q170 94 136 78L124 95Z" fill="url(#slick)"/>
<path d="M141 72Q174 81 183 53Q188 85 141 72M179 79Q211 72 214 52Q221 80 179 79" fill="#95747a"/>
<g id="glasses" stroke="url(#gold)" stroke-width="4" fill="#ffdb7d" fill-opacity=".12">
 <circle cx="132" cy="132" r="20"/><circle cx="188" cy="132" r="20"/>
 <path d="M152 131Q160 126 168 131M94 124L112 130M208 130L226 124" fill="none" stroke="#bc702a"/>
</g>
<path id="glint" d="M208 103L211 114L220 117L211 120L208 130L205 120L196 117L205 114Z" fill="#fffcd4"/>
""")
add(part('layer-z5'), """
<g transform="rotate(-12 96 219)">
 <rect x="61" y="180" width="47" height="63" rx="5" fill="#955037"/>
 <rect x="65" y="185" width="39" height="53" rx="2" fill="#fff3ce"/>
 <rect x="73" y="177" width="22" height="10" rx="3" fill="url(#gold)"/>
 <path d="M71 199H98M71 208H94M71 217H89M71 226H97" stroke="#c59565" stroke-width="3"/>
 <path d="M81 221l5 5 12-16" fill="none" stroke="#378571" stroke-width="4"/>
</g>
""")
add(part('layer-sleeve-l'), """
<path d="M121 186Q103 193 96 216L125 222L133 194Z" fill="url(#jacket)"/>
<path d="M98 216L123 221" stroke="#fae2a4" stroke-width="5"/>
""")
add(part('layer-sleeve-r'), """
<path d="M198 185Q216 194 224 218L196 226L188 196Z" fill="url(#jacket)"/>
<path d="M196 224L222 217" stroke="#ffe8ac" stroke-width="5"/>
<g transform="translate(214 231) rotate(92)">
 <path d="M-4 -51Q24 -24 -6 8" fill="none" stroke="#762e2c" stroke-width="16" stroke-linecap="round"/>
 <path d="M-4 -51Q22 -24 -6 8" fill="none" stroke="#e55643" stroke-width="11"/>
 <g fill="#d84735" stroke="#902f2b" stroke-width="2">
  <rect x="-21" y="-63" width="26" height="24" rx="8" transform="rotate(-23 -8 -51)"/>
  <rect x="-24" y="-3" width="26" height="23" rx="8" transform="rotate(30 -11 8)"/>
 </g>
 <path d="M-15 -55L-7 -58M-19 4L-12 8" stroke="#ffb093" stroke-width="4" stroke-linecap="round"/>
 <ellipse cx="5" cy="-8" rx="12" ry="11" fill="#fff4db"/>
 <path d="M0 -12l-3 5M7 -11L4 -5" stroke="#e4ba8a" stroke-width="2" stroke-linecap="round"/>
</g>
""")
ET.ElementTree(svg).write(here / 'cau-banh.svg', encoding='utf-8')
