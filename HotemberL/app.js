const $=id=>document.getElementById(id)
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const mod=(x,n)=>(x+n)%n
const btn=(label,cmd,cls='')=>`<button class="${cls}" onclick="${cmd}">${label}</button>`
const link=(label,id,cls='')=>btn(label,`go('${id}')`,cls)
// Original Lottie swatches per guest, ordered by coat, markings and secondary patches.
// Keep shared whites, eyes, outlines, accessories and animation keyframes intact.
const guestFurSources={
 boy_child_but_chi:['c3c6ce','737c8c'],boy_toddler_bong:['fff9ef','e9b852','f5c45f'],
 boy_youth_beat:['48444f'],brother:['fff0da','5b575e','f5a044'],father:['f6a03c','cb6b26'],
 girl_child_no:['b8c0c9','7c8b9b'],girl_toddler_sua:['fff4e8','b9afac','f2bc93'],
 girl_youth_may:['e7d8bf','6a5146','92705c'],grandma:['fffcfa','d2ccce'],
 grandpa:['39383f'],kitten:['ffd05f','e5a335'],man_adult_moka:['99715a','654637','e8b887'],
 man_senior_tra:['adb7c2','7a8797'],mother:['969eb8'],sister:['f3c38f','c58c53'],
 tabby_girl:['ba9a83','755645'],woman_adult_la:['eeb46d','cf8744'],
 woman_senior_mai:['f0e9de','b4adb1','d9ba92']
}
const guestFurPalettes=[
 ['bdc9d6','74849c','93a6be'], // silver
 ['ffb35f','cd6929','e88e42'], // ginger
 ['fff6e4','d7b58d','edce9d'], // cream
 ['ce9974','88533c','aa724f'], // milk coffee
 ['555361','302e39','838090'], // charcoal
 ['ffc2cf','cc728c','ee93aa']  // rare pink
]
function rollGuestFur(){return Math.floor(Math.random()*100/19)}
function guestAnimation(id,fur,back=false){
 const data=structuredClone((back&&catsBack[id])||cats[id])
 const source=guestFurSources[id],palette=guestFurPalettes[fur]
 if(!source||!Number.isInteger(fur)||!palette)return data
 function tint(shapes){
  for(const shape of shapes){
   if(shape.it)tint(shape.it)
   if(!['fl','st'].includes(shape.ty)||shape.c?.a!==0)continue
   const rgb=shape.c.k
   const color=rgb.slice(0,3).map(n=>Math.round(n*255).toString(16).padStart(2,'0')).join('')
   const replacement=palette[source.indexOf(color)]
   if(replacement)for(let i=0;i<3;i++)rgb[i]=parseInt(replacement.slice(i*2,i*2+2),16)/255
  }
 }
 for(const layer of data.layers)if(layer.shapes)tint(layer.shapes)
 return data
}
const icon=(id,size=72,back=false,fur)=>`<i class="pet" data-cat="${id}"${Number.isInteger(fur)?` data-fur="${fur}"`:''}${back?' data-back="1"':''} style="--size:${size}px"></i>`
const food=(i,w=72)=>`<i class="food" style="--size:${w}px;background-position:${i%4*100/3}% ${Math.floor(i/4)*100/3}%"></i>`
const head=(title,extra='',back='home')=>`<header>${link('‹',back,'round')}<h2>${title}</h2>${extra||btn('☰','menu()','round')}</header>`
const row=(a,b)=>`<div class="row">${a}${b}</div>`
const panel=s=>`<section class="card">${s}</section>`
const next=(txt,to)=>link(txt+'　→',to,'cta')
const note=(s,cat='kitten')=>`<div class="note">${['doctor','market'].includes(cat)?mascot(cat,88):icon(cat,66)}<div>${s}</div></div>`
let route='home',timer,library=[],step=0
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2400)}
function pets(el){
 el.querySelectorAll('[data-cat]').forEach(node=>{
 const src=guestAnimation(node.dataset.cat,Number(node.dataset.fur),node.dataset.back==='1')
 const eating=node.closest(".eatingCat")
 if(eating)diningPose(src)
 const a=lottie.loadAnimation({container:node,renderer:'svg',loop:true,autoplay:db.settings.motion,animationData:src})
 if(eating)mountBite(node)
 library.push([node,a])
 })
}
function cleanup(){library=library.filter(([node,a])=>{if(node.isConnected)return true;a.destroy();return false})}
function closeSheet(){
 const washing=$('washGame')
 $('shade').hidden=true;$('sheet').innerHTML='';cleanup()
 if(washing)AudioEngine.syncScene()
}
function show(title,html){
 AudioEngine?.play('sfx_ui_sheet_open',{volume:0.55})
 $('shade').hidden=false
 syncCookPeek()
 $('sheet').innerHTML=row(`<h2>${title}</h2>`,btn('×','closeSheet()','round'))+html
 $('sheet').scrollTop=0;cleanup();pets($('sheet'))
}
function menu(){show('Tất cả màn hình',munButton()+links())}
