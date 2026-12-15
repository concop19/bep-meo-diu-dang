const $=id=>document.getElementById(id)
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const mod=(x,n)=>(x+n)%n
const btn=(label,cmd,cls='')=>`<button class="${cls}" onclick="${cmd}">${label}</button>`
const link=(label,id,cls='')=>btn(label,`go('${id}')`,cls)
const icon=(id,size=72,back=false)=>`<i class="pet" data-cat="${id}"${back?' data-back="1"':''} style="--size:${size}px"></i>`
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
 const src=node.dataset.back==='1'&&catsBack[node.dataset.cat]?catsBack[node.dataset.cat]:cats[node.dataset.cat]
 const a=lottie.loadAnimation({container:node,renderer:'svg',loop:true,autoplay:db.settings.motion,animationData:structuredClone(src)})
 library.push([node,a])
 })
}
function cleanup(){library=library.filter(([node,a])=>{if(node.isConnected)return true;a.destroy();return false})}
function closeSheet(){$('shade').hidden=true;$('sheet').innerHTML='';cleanup()}
function show(title,html){
 AudioEngine?.play('sfx_ui_sheet_open',{volume:0.55})
 $('shade').hidden=false
 $('sheet').innerHTML=row(`<h2>${title}</h2>`,btn('×','closeSheet()','round'))+html
 $('sheet').scrollTop=0;cleanup();pets($('sheet'))
}
function menu(){show('Tất cả màn hình',munButton()+links())}
