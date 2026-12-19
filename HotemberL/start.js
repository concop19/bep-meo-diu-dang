$('shade').onclick=e=>{if(e.target===$('shade'))closeSheet()}
addEventListener('keydown',e=>{if(e.key==='Escape')introState?.open?skipIntro():route==='river'?closeMarket3D():closeSheet()})

const pages={home:['Gian bếp',home],hall:['Sảnh quán',hall],orders:['Đơn hàng',orders],cook:['Cắt & nấu',cook],practice:['Thớt tập cắt',practice],fridge:['Tủ lạnh',fridge],market:['Chợ mua sỉ',market],river:['Đi chợ qua sông',riverRun],customers:['Sổ thực khách',customers],chef:['Đầu bếp',chef],shop:['Cửa hàng',shop],recipes:['Sổ công thức',recipes],draw:['Máy quay bí kíp',draw],doctor:['Bác sĩ Mèo',doctor],quiz:['Đi chợ ôn tập',quiz],daily:['Bản tin ngày',daily],journal:['Nhật ký quầy',journal],topup:['Nạp Chuông',topup],settings:['Cài đặt',settings]}
function links(){return Object.entries(pages).filter(([k])=>k!=='river').map(([k,[t]])=>link(isEn()?(PAGE_EN[k]||t):t,k,'side '+(k===route?'on':''))).join('')}
function go(p){
 const from=route
 if(p==='history'){p='shop';history.replaceState({},'','#shop')}
 route=Object.hasOwn(pages,p)?p:'home'
 if(typeof introState==='object'&&introState.open&&route!=='home')finishIntro(true)
 if(location.hash!=='#'+route)history.pushState({from},'','#'+route)
 render()
 if(route==='fridge'&&from!==route)document.querySelector('.fridgeFrame')?.classList.add('arriving')
}
function render(keep=false){
 handoff=null
 const y=keep?$('view').scrollTop:0
 closeSheet()
 document.body.classList.toggle('still',!db.settings.motion)
 $('device').classList.toggle('large',db.settings.large)
 $('rail').innerHTML=`<div class="brand"><b>${tr('Bếp Mèo','Cat Kitchen')}</b><small>${tr('Dịu Dàng','Cozy Diner')}</small></div>`+links()
 document.body.classList.toggle('riverMode',route==='river')
 $('view').className=route
 $('view').innerHTML=pages[route][1]()
 const bar=[['home',ico('nav_home',30),tr('Trang chủ',NAV_EN.home)],['draw',uiSvg('draw_gift','ico'),tr('Đập hộp','Draw')],['customers',ico('nav_customers',30),tr('Thực khách',NAV_EN.customers)],['doctor',ico('nav_doctor',30),tr('Bác sĩ Mèo',NAV_EN.doctor)],['shop',ico('nav_shop',30),tr('Cửa hàng',NAV_EN.shop)]]
 $('bottom').innerHTML=bar.map(([p,i,t])=>link(`<b>${i}</b>${t}`,p,p===route?'active':'')).join('')
 $('reference').innerHTML=panel(`<h2>${esc(db.player.name)}</h2>${mascot('chef',125)}${wallet()}<p>Lv ${level()} · ${db.cat.xp} EXP</p>${db.served} ${tr('món','dishes')} · ${warmth()} ${tr('ấm cúng','warmth')}`)+panel(tr('Đơn đang chờ','Waiting Orders')+queue().map((o,i)=>o?btn(guest(o.guest).name+' · '+getDish(o.recipe).name,`seatIndex=${i};go('orders')`,'line'):'').join('')+next(tr('Vào bếp nấu','Start Cooking'),'cook'))
 if(route==='home')paintService()
 else if(route!=='hall')demo=null
 if(route==='hall'||route==='home'||route==='orders')scheduleHallArrival()
 else stopHallTimer()
 if(route==='orders')bindGuestSwipe()
 if(route==='cook'){
  mountPot()
  paintDishWait(current())
  const tab=$('view').querySelector('.prepTab[aria-pressed=true]')
  if(tab)tab.parentElement.scrollLeft=tab.offsetLeft-tab.parentElement.offsetLeft-(tab.parentElement.clientWidth-tab.clientWidth)/2
 }
 if(route==='shop')paintShop()
 if(route==='draw')mountGacha()
 else stopGachaAnim()
 if(route==='market')mountMarketStage()
 else stopMarketStage()
 paintShiftHud();pets($('view'));paintMeals();syncCookPeek();cleanup()
 if($('kitchen'))$('kitchen').srcdoc=kitchen
 $('view').scrollTop=y;save()
 AudioEngine?.syncScene?.()
 if(munPending())munOpen()
}
addEventListener('popstate',()=>{
 const dest=location.hash.slice(1)
 if(route==='cook'&&['orders','hall'].includes(dest)){
  history.replaceState({},'','#home')
  go('home')
 }else go(dest)
})
migrateDiner()
startPatienceTicker()
GameApiService.init()
go(location.hash.slice(1))
maybeStartIntro()


if(db.introSeen&&!db.starterSpun&&!introState.open)openStarterBox()
