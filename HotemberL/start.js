$('shade').onclick=e=>{if(e.target===$('shade'))closeSheet()}
addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()})

const pages={home:['Gian bếp',home],hall:['Sảnh quán',hall],orders:['Đơn hàng',orders],cook:['Cắt & nấu',cook],practice:['Thớt tập cắt',practice],fridge:['Tủ lạnh',fridge],market:['Chợ mua sỉ',market],customers:['Sổ thực khách',customers],chef:['Đầu bếp',chef],shop:['Cửa hàng',shop],recipes:['Sổ công thức',recipes],draw:['Máy quay bí kíp',draw],doctor:['Bác sĩ Mèo',doctor],quiz:['Đi chợ ôn tập',quiz],daily:['Bản tin ngày',daily],settings:['Cài đặt',settings]}
function links(){return Object.entries(pages).map(([k,[t]])=>link(t,k,'side '+(k===route?'on':''))).join('')}
function go(p){
 if(p==='history'){p='shop';history.replaceState({},'','#shop')}
 route=Object.hasOwn(pages,p)?p:'home'
 if(location.hash!=='#'+route)history.pushState({},'','#'+route)
 render()
}
function render(keep=false){
 const y=keep?$('view').scrollTop:0
 closeSheet()
 document.body.classList.toggle('still',!db.settings.motion)
 $('device').classList.toggle('large',db.settings.large)
 $('rail').innerHTML='<div class="brand"><b>Bếp Mèo</b><small>Dịu Dàng</small></div>'+links()
 $('view').className=route
 $('view').innerHTML=pages[route][1]()
 const bar=[['home',ico('nav_home',30),'Trang chủ'],['orders',ico('nav_orders',30),'Đơn hàng'],['customers',ico('nav_customers',30),'Thực khách'],['doctor',ico('nav_doctor',30),'Bác sĩ Mèo'],['shop',ico('nav_shop',30),'Cửa hàng']]
 $('bottom').innerHTML=bar.map(([p,i,t])=>link(`<b>${i}</b>${t}`,p,p===route||p==='orders'&&route==='hall'?'active':'')).join('')
 $('reference').innerHTML=panel(`<h2>${esc(db.player.name)}</h2>${mascot('chef',125)}${wallet()}<p>Lv ${level()} · ${db.cat.xp} EXP</p>${db.served} món · ${warmth()} ấm cúng`)+panel('Đơn đang chờ'+queue().map((o,i)=>o?btn(guest(o.guest).name+' · '+getDish(o.recipe).name,`seatIndex=${i};go('orders')`,'line'):'').join('')+next('Vào bếp nấu','cook'))
 if(route==='home')paintService()
 else if(route!=='hall')demo=null
 if(route==='hall')scheduleHallArrival()
 else stopHallTimer()
 if(route==='orders')bindGuestSwipe()
 if(route==='cook')mountPot()
 if(route==='shop')paintShop()
 if(route==='draw')mountGacha()
 else stopGachaAnim()
 cleanup();pets($('view'))
 if($('kitchen'))$('kitchen').srcdoc=kitchen
 $('view').scrollTop=y;save()
}
addEventListener('popstate',()=>go(location.hash.slice(1)))
go(location.hash.slice(1))

