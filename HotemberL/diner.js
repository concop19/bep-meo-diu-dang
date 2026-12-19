
let seatIndex=0
const current=()=>queue()[seatIndex]||queue().find(Boolean)
const wallet=(clickable=true)=>clickable
 ?`<button type="button" class="walletHud walletBtn" onclick="openEconomyModal()" title="${tr('Mở Ví & Sổ Thu Chi','Open Wallet & Ledger')}">${ico('fish',16)} ${db.currencies.fish}　${ico('bell',16)} ${db.currencies.bell}　${ico('ticket',16)} ${db.currencies.ticket}</button>`
 :`<span class="walletHud">${ico('fish',16)} ${db.currencies.fish}　${ico('bell',16)} ${db.currencies.bell}　${ico('ticket',16)} ${db.currencies.ticket}</span>`
const tips=()=>Math.max(0,Math.min(8,Math.floor((Date.now()-db.tipsSince)/3600000)))
function collect(){
 if(!tips())return toast('Hũ tích 6 Cá mỗi giờ, tối đa 48 Cá')
 const amt=tips()*6
 earnCurrency('fish',amt,'Thu hoạch Hũ Tip')
 db.tipsSince=Date.now();render()
 toast(`+${amt} Cá từ Hũ Tip!`)
}
let ledgerFilter='all'
function openEconomyModal(filter=ledgerFilter){
 ledgerFilter=filter
 const list=ensureLedger().filter(x=>filter==='all'||x.coin===filter)
 const c=db.currencies,bt=beautyTier(),vCount=activeVouchers().length
 const coinMeta={
  fish:{ico:'fish',name:tr('Cá','Fish')},
  bell:{ico:'bell',name:tr('Chuông','Bell')},
  ticket:{ico:'ticket',name:tr('Vé Bí Kíp','Ticket')},
  spice:{ico:'magic_spice',name:tr('Gia vị Vạn Năng','Magic Spice')}
 }
 const cards=Object.entries(coinMeta).map(([k,m])=>`<div class="ecoCard">${ico(m.ico,20)}<b>${c[k]||0}</b><small>${m.name}</small></div>`).join('')
 const totalIn=ensureLedger().filter(x=>x.coin==='fish'&&x.delta>0).reduce((s,x)=>s+x.delta,0)
 const totalOut=ensureLedger().filter(x=>x.coin==='fish'&&x.delta<0).reduce((s,x)=>s+Math.abs(x.delta),0)
 const rows=list.length?list.slice(0,20).map(x=>{
  const m=coinMeta[x.coin]||coinMeta.fish
  const dt=new Date(x.at).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})
  return `<div class="ledgerRow ${x.delta>0?'in':'out'}">
   <span>${ico(m.ico,15)} <b>${esc(x.reason||tr('Giao dịch','Transaction'))}</b><small>${dt}</small></span>
   <b>${x.delta>0?'+':''}${x.delta}</b>
  </div>`
 }).join(''):`<small class="ledgerEmpty">${tr('Chưa có giao dịch nào được ghi nhận.','No transactions recorded yet.')}</small>`
 const tabs=[['all',tr('Tất cả','All')],['fish',tr('Cá','Fish')],['bell',tr('Chuông','Bell')],['ticket',tr('Vé','Ticket')],['spice',tr('Gia vị','Spice')]]
 show(tr('Ví & Sổ Thu Chi','Wallet & Ledger'),
  `<div class="ecoGrid">${cards}</div>
  <section class="card ecoSummary">
   <div class="row"><span>✨ ${tr('Độ đẹp quán:','Shop Beauty:')} <b>${bt.name} (${bt.score})</b></span><small>+${Math.round(bt.tipChance*100)}% Tip</small></div>
   <div class="row"><span>⭐ ${tr('Uy tín quán:','Reputation:')} <b>${ensureReputation()}/100</b></span><small>${arrivalRate().label}</small></div>
   <div class="row"><small>${tr('Thu gần đây:','Recent In:')} <b>+${totalIn} 🐟</b></small><small>${tr('Chi gần đây:','Recent Out:')} <b>-${totalOut} 🐟</b></small></div>
   ${db.advance?`<div class="row ecoDebt"><small>⚠ ${tr('Đang ứng trước:','Advance Debt:')} <b>${db.advance} Cá</b> (${tr('trả 25%/món','25% repaid/dish')})</small></div>`:''}
   <div class="row"><small>🎟 ${tr('Túi Voucher:','Vouchers:')} <b>${vCount} ${tr('mã','active')}</b></small>${btn(tr('🔔 Nạp Chuông','🔔 Top-Up'),"closeSheet();go('topup')",'chip')}${btn(tr('Bản tin','Daily'),"closeSheet();go('daily')",'chip')}</div>
  </section>
  ${munButton()}
  ${GuestTrafficEngine.attractionCardHtml()}
  <div class="filterChips">${tabs.map(([k,lbl])=>btn(lbl,`openEconomyModal('${k}')`,'chip'+(filter===k?' on':''))).join('')}</div>
  <div class="ledgerList">${rows}</div>`)
}
function counterGuests(){
 const sh=ensureShift()
 if(!sh.active)return []
 return queue().filter(o=>o&&!o.takeaway&&!o.place&&!o.outside).sort((a,b)=>a.arrival-b.arrival)
}
function refreshCounter(){
 save()
 if(route!=='home')return render(true)
 closeSheet()
 document.querySelector('.orderCorner b').textContent=kitchenOrders().length
 const door=document.querySelector('.shiftToggle')
 if(door){
  const open=ensureShift().open
  door.textContent=open?tr('Đóng cửa','Close'):ensureShift().active?tr('Đơn','Orders'):tr('Mở cửa','Open')
  if(!open)document.querySelector('.inviteGuest')?.remove()
  door.classList.toggle('on',!open)
 }
 animateService()
 scheduleHallArrival()
}
function counterWait(o){
 const {left,tone}=patienceInfo(o)
 return {visitKey:[o.guest,o.arrival,o.fur].join("-"),left,tone,closed:finishingOrder(o)}
}
function counterDiners(){
 const list=windowGuests()
 return list.map(o=>({id:o.guest,...counterWait(o),seat:queue().indexOf(o),name:guest(o.guest).name,dish:getDish(o.recipe).name,animation:guestAnimation(o.guest,o.fur)}))
}
function reviewRequest(i){
 $('toast').hidden=true
 const o=queue()[i]
 if(o?.pickup)return cookPickup(o.arrival)
 if(!o||o.place||o.takeaway)return
 const d=getDish(o.recipe)
 show(tr('Khách gọi món','New order'),`
  <div class="kitchenTicket">${dishImg(o.recipe,65)}<div><b>${d.name}</b><small>${guest(o.guest).name} · ${servicePrice(d)}${weatherTag(weatherBonus(d))} ${tr('Cá','Fish')}</small></div></div>
  ${Object.entries(d.req).map(([id,n])=>{const have=availableGrams(id,o);return row(items[id].name,`<b>${have<n?tr('Thiếu ','Short ')+(n-have):n} g</b>`)}).join('')}
  ${freePlace(o)?btn(tr('Nhận món','Accept'),`admit(queue()[${i}])`,'cta acceptTicket'):
   `<p>${tr('Chưa có bàn trống phù hợp. Khách sẽ chờ ở quầy.','No suitable table yet. This guest will wait at the counter.')}</p>`+btn(tr('Xem món chờ nấu','View cooking queue'),'kitchenQueue()','cta')}
  ${btn(tr('Từ chối','Decline'),`declineRequest(${i})`,'line declineTicket')}`)
}
function declineRequest(i){
 const o=queue()[i]
 if(!o||o.place||o.takeaway)return
 if(o.group)return
 declineOrder(i)
 seatIndex=Math.max(0,queue().findIndex(Boolean))
 if(route==='home')refreshCounter()
 else go('home')
 toast(tr('Đã từ chối món (-3 Uy tín)','Order declined (-3 Rep)'))
}
function kitchenQueue(){
 $('toast').hidden=true
 const accepted=kitchenOrders().filter(o=>!demo||o.reaction===null)
 const pending=demo?[]:counterGuests()
 const card=(o,ready)=>{
  const index=demo?demo.seated.indexOf(o):queue().indexOf(o)
  const cmd=!ready?`reviewRequest(${index})`:demo?`cookDemoOrder(demo.seated[${index}])`:`seatIndex=${index};focusedDiner=current();go('cook')`
  const status=ready?orderLocation(o)+' · ':''
  const miss=!demo&&Object.keys(o.short||{}).length
  const action=ready?(miss?tr('Thiếu đồ','Restock'):o.prep?tr('Nấu tiếp','Resume'):tr('Nấu','Cook')):tr('Xem','View')
  return btn(`${dishImg(o.recipe,48)}<div><b>${getDish(o.recipe).name}</b><small>${status}${guest(o.guest).name}${miss?' · ⚠️ '+tr('Thiếu đồ','Short'):''}</small></div><strong>${action} ›</strong>`,cmd,'kitchenTicket')
 }
 show(tr('Món chờ nấu','Cooking queue')+' · '+accepted.length,
  (accepted.length?accepted.map(o=>card(o,true)).join(''):`<p>${tr('Chưa có món chờ nấu.','No accepted orders yet.')}</p>`)+
  (pending.length?`<h3>${tr('Chờ xác nhận','New requests')}</h3>`+pending.map(o=>card(o,false)).join(''):'')+
  (!demo&&!ensureShift().active?btn(tr('Mở cửa','Open diner'),'toggleRealShift()','cta'):'')+
  link(tr('Xem sảnh','View hall'),'hall','line'))
}
function home(){
 const w=currentWeather(),sh=ensureShift(),ar=arrivalRate()
 const done=shiftFinished()
 const guide=ftueBanner('home')
 return `<section class="room">${room}<div class="homeTop">${btn('☰','menu()','round')}${wallet()}${btn(w.icon+' '+w.short,'openWeatherPicker()','chip weatherChip')}${link('⚙','settings','round')}</div>
 <div class="utility">${link('Lv '+level()+' · '+tr('Đầu bếp','Chef'),'chef')}${btn(tr('Hũ tip +','Tip +')+tips()*6,'collect()')}${link(tr('Bản tin','Daily'),'daily')}${link(tr('Chợ sỉ','Market'),'market')}</div>
 ${btn(ico('nav_orders',24)+tr('Chờ nấu','To cook')+' <b>'+kitchenOrders().length+'</b>','kitchenQueue()','orderCorner')}
 <div class="homeControls">
  ${munButton()}
  ${db.wash?btn(tr('Dọn quán','Clean up'),'openWash()','chip shiftToggle on'):done?btn(tr('Tổng kết ca','Summary'),'endRealShift()','chip on'):btn(sh.open?tr('Đóng cửa','Close'):sh.active?tr('Đơn','Orders'):tr('Mở cửa','Open'),'toggleRealShift()','chip shiftToggle '+(sh.open?'':'on'))}
  ${!sh.open?btn(tr('📋 Kho','📋 Prep'),'openShiftPrepCheck()','chip'):''}
  ${sh.open&&!counterGuests().length&&sh.served+kitchenOrders().length<sh.maxGuests?btn(tr('🔔 Mời khách','🔔 Invite'),'ringBell()','chip inviteGuest'):''}
  ${!sh.open&&!db.starterSpun?btn(tr('🎁 4/7','🎁 4/7'),'openStarterBox()','chip on'):''}
  ${link(tr('Sảnh','Hall'),'hall','chip')}
  ${link(tr('Sách','Books'),'recipes','chip')}
  ${btn(`⭐ ${ar.rep}`,'openEconomyModal()','chip')}
  ${guide?btn('?',"show(tr('Hướng dẫn','Guide'),ftueBanner('home'))",'round') :''}
 </div><div id="serviceDemo"></div></section>`
}
function openWeatherPicker(){
 const cur=currentWeather()
 const temp=parseFloat(cur.temp)
 const theme=temp>25?tr('thanh mát','cooling'):temp<25?tr('ấm nóng','warming'):tr('cân bằng','balanced')
 const unlocked=new Set(ensureUnlockedIngredients())
 show(`${cur.icon} ${cur.name} · ${cur.temp}`,`
  <p class="wIntro">${tr('Ca này khách thích nguyên liệu','Guests favour')} <b>${theme}</b>.</p>
  ${db.weatherPicks.map(id=>`<div class="skyDemand" onclick="ingredientInfo('${id}')">
   ${art(id,36)}<div><b>${esc(items[id].name)}</b><br><small>${unlocked.has(id)?grams(id)+' g':tr('Chưa mở','Locked')} · ${weatherRecipes.get(id).length} ${tr('món','dishes')}</small></div>
   <strong>+${weatherPct(id)}%</strong></div>`).join('')}
  <p>${tr('Giá món tăng theo mức cao nhất. Mỗi nguyên liệu hợp thời tiết tiếp theo cộng 5 điểm phần trăm, tối đa 25%.','Dish prices use the highest bonus plus 5 percentage points per extra match, up to 25%.')}</p>`)
}
const flavors=['Mặn','Ngọt','Chua','Cay']
const tastes=g=>g.taste.map((n,i)=>flavors[i]+' '+n).join(' · ')

function shiftGuest(direction){
 const waiting=queue().filter(Boolean)
 if(waiting.length<2)return
 const nextGuest=waiting[mod(waiting.indexOf(current())+direction,waiting.length)]
 seatIndex=queue().indexOf(nextGuest)
 render(true)
}
function bindGuestSwipe(){
 const scene=$('orderScene')
 if(!scene)return
 let start
 scene.onpointerdown=e=>{
   if(e.target.closest('button'))return
   start=[e.clientX,e.clientY]
   scene.setPointerCapture(e.pointerId)
 }
 scene.onpointercancel=()=>start=null
 scene.onpointerup=e=>{
   if(!start)return
   const dx=e.clientX-start[0],dy=e.clientY-start[1]
   start=null
   if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy))shiftGuest(dx<0?1:-1)
 }
}
function vipSeat(){
 return `<button class="vipSeat" aria-label="Xem cách mở khách VIP" onclick="go('customers')">
 <svg viewBox="0 0 94 123" aria-hidden="true">
 <path d="M14 117L7 41Q4 24 24 19L47 8L70 19Q90 24 87 41L80 117" fill="#a46030" stroke="#683b24" stroke-width="4"/>
 <path d="M20 100L14 42Q13 30 26 26L47 15L68 26Q82 30 80 42L74 100Z" fill="#993d32" stroke="#ffd182" stroke-width="3"/>
 <path d="M24 44L71 92M70 44L24 92" stroke="#792c24" stroke-width="2" opacity=".5"/>
 <circle cx="47" cy="68" r="4" fill="#edb754"/>
 <path d="M31 30l9 5 7-12 7 12 9-5-4 16H35Z" fill="#ffe187"/>
 <rect x="4" y="91" width="86" height="21" rx="9" fill="#bc5340" stroke="#ffc572" stroke-width="3"/>
 </svg></button>`
}
function orders(){
 const o=current()
 if(!o){
  const sh=ensureShift(),prof=GuestTrafficEngine.getTrafficProfile()
  return head(tr('Đơn hàng','Orders'),link(tr('Sảnh quán','Hall'),'hall','chip'))+
   `<section class="card" style="text-align:center;padding:18px 14px">
    ${mascot('chef',110)}
    <b>${tr('Quán đang yên tĩnh chờ khách kế tiếp…','The diner is calm, waiting for the next guest…')}</b>
    <small>${tr(prof.nameVi,prof.nameEn)} · ${guestRangeText(shiftTier())} ${tr('khách/ca','guests/shift')}</small>
   </section>`+
   (sh.open?btn(tr('🔔 Mời 1 khách vào ngay','🔔 Invite Next Guest Now'),'ringBell();render(true)','cta'):btn(tr('Mở cửa đón khách','Open Diner'),'toggleRealShift()','cta'))+
   GuestTrafficEngine.attractionCardHtml()+
   btn(tr('Về Gian bếp','Back to Kitchen'),"go('home')",'line')
 }
 const g=guest(o.guest),d=getDish(o.recipe),waiting=queue().filter(Boolean)
 const many=waiting.length>1
 const vip=queue()[1]
 const skyHref=weatherSkies[currentWeather().id]||weatherSkies.sunny
 const counterRoom=diningRoom.replace('<rect width="112" height="170" fill="url(#sky)"/>',`<image x="-28" y="16" width="136" height="154" preserveAspectRatio="xMidYMax slice" href="${skyHref}"/>`).replace(/<circle cx="69" cy="85"[\s\S]*?<path fill="#73986d"[^/]*\/>/,'')
 return head(tr('Đơn hàng','Orders'),link(tr('Sảnh quán','Hall'),'hall','chip'))+ftueBanner('orders')+
 `<section id="orderScene">${counterRoom}
 ${!vip?vipSeat():''}
 <div class="speaker">${icon(g.id,240,false,o.fur)}</div>
 <div class="request">${esc(guestDialogue(g,o.strikes?'strike1':'order',{dish:d}))}</div>
 ${many?'<button class="round prev" aria-label="Khách trước" onclick="shiftGuest(-1)">‹</button><button class="round after" aria-label="Khách tiếp theo" onclick="shiftGuest(1)">›</button>':''}
 <div class="counterEdge"><strong>${g.vip?ico('crown_vip',18)+' ':''}${g.name}</strong> <span class="hearts">${o.strikes?ico('heart_full',16)+ico('heart_empty',16):ico('heart_full',16)+ico('heart_full',16)}</span>${patienceRingHtml(o,queue().indexOf(o))}${many?'　'+(waiting.indexOf(o)+1)+' / '+waiting.length:''}</div>
 </section>
 <article class="ticket">${o.takeaway?`<b>${orderLocation(o)}</b>`:''}
 <div class="dishLine">${dishImg(o.recipe,54)}<div><h3>${d.name}</h3><small>${'★'.repeat(db.recipes[o.recipe]?.stars||d.stars)} · ${tr('Vốn','Cost')} ${d.cogs} → <b>${servicePrice(d)}${weatherTag(weatherBonus(d))} ${tr('Cá','Fish')}</b></small></div>
 <button class="lure" aria-pressed="${db.counter.lure}" onclick="db.counter.lure=!db.counter.lure;render(true)">Bảng VIP<br>${db.counter.lure?'Đang bật':'Đang tắt'}</button></div>
 <div class="flavors">${flavors.map((f,i)=>'<div>'+ico('flavor_'+FLAVOR_KEYS[i],15)+f+' <b>'+g.taste[i]+'</b></div>').join('')}</div>
 ${Object.entries(d.req).map(([id,n])=>{const have=availableGrams(id,o);return row('<b>'+items[id].name+' · '+n+' g</b>',btn((have<n?'Thiếu · ':'Trong tủ · ')+have+' g ＋',`lot('${id}')`,'chip'))}).join('')}
 </article>
 <div class="orderActions">
  ${readyToCook(o)
   ? btn(o.prep?.stage===2?tr('🍲 Vào bếp nêm & nấu tiếp →','🍲 Continue at Pot →'):tr('🔪 Vào bếp Cắt & Nấu ngay →','🔪 Go to Kitchen & Cook →'),"go('cook')",'cta cookCtaPulse')
   : o.takeaway?link(orderLocation(o),'home','line'):btn(tr('Nhận món','Accept order'),'admit(current())','cta')}
  ${o.group||o.takeaway?'':o.place?link(tr('Xem sảnh','View hall'),'hall','line')+btn(tr('❌ Từ chối đơn (-8 Uy tín)','❌ Decline Seated (-8 Rep)'),`handleDeclineOrder(${queue().indexOf(o)})`,'line'):btn(tr('Từ chối (-3 Uy tín)','Decline (-3 Rep)'),'declineRequest(queue().indexOf(current()))','line')}
  ${Object.entries(d.req).some(([id,n])=>availableGrams(id,o)<n)?btn(hasMarketPass()?tr('🛒 Vào Sạp Chợ mua đồ thiếu →','🛒 Buy Missing at Stall →'):tr('🚶 Chạy Đi Chợ 3D mua đồ thiếu →','🚶 Race 3D Market for Missing →'),`goMarketForMissing('${o.recipe}')`,'line'):''}
  <div class="orderLinks">${link(tr('Tủ lạnh','Fridge'),'fridge')}<b>🐟 ${db.currencies.fish}</b>${link(tr('Chợ mua sỉ','Market'),'market')}</div>${link(tr('Thớt tập cắt','Practice Board'),'practice','line')}
 </div>
 ${db.advance?'<small>Còn ứng '+db.advance+' Cá · hoàn tối đa 25% mỗi món</small>':''}`
}
function customers(){
 return head('Sổ thực khách')+next('Đầu bếp mèo','chef')+row(db.unlockedCustomers.length+'/18 khách · 10 nhóm',wallet())+
 '<div class="grid">'+guests.map((g,i)=>{
  const tp=customerTypeOf(g),has=db.unlockedCustomers.includes(g.id)
  return btn(icon(g.id,92)+g.name+'<small>'+(g.vip?ico('crown_vip',13)+' ':'')+(has?'♥ Lv '+bond(g.id):ico('lock',12)+' Mở khóa')+'</small><small class="typeTag">'+tp.badge+' '+tp.name.replace('Nhóm ','')+'</small>','visit('+i+')')
 }).join('')+'</div>'+meoReviewPanel()
}
function visit(i){
 const g=guests[i],has=db.unlockedCustomers.includes(g.id),tp=customerTypeOf(g)
 show(g.name,icon(g.id,132)+panel(`<b>${tp.badge} ${tp.name}</b><small>${tp.desc}</small>${tasteChart(g.taste)}`)+(has?
 'Thân thiết Lv '+bond(g.id)+' · '+(db.customersBond[g.id]||0)+' ♥'+next('Xem quầy','orders'):
 g.course?next('Thi chứng chỉ '+academyVIP[g.course][2],'doctor'):i===14&&warmth()<20?next('Cần 20 ấm cúng','shop'):
 btn('Mở khóa · '+g.price+' Cá','unlock('+i+')','cta')))
}
function unlock(i){
 const g=guests[i]
 if(!g||db.unlockedCustomers.includes(g.id)||g.course||i===14&&warmth()<20||!pay(g.price))return
 AudioEngine?.play('sfx_buy_item_checkout',{volume:0.8})
 db.unlockedCustomers.push(g.id);if(g.vip&&!hallTables()[1])db.counter.tables[1]=1;render(true)
}
const prices=[100,250,500,1000,2000]
function chef(){
 const skillIcons=['skill_cool','skill_fridge','skill_knife','skill_spice']
 return head('Đầu bếp mèo')+row(mascot(level()>=16?'royal':'chef',125),'<h2>'+ (level()<6?'Phụ bếp':level()<16?'Đầu bếp':'Bếp trưởng')+'<br>Lv '+level()+' · '+db.cat.xp+' EXP</h2>')+
 row(wallet(),`<span>${ico('warmth',16)} Ấm cúng ${warmth()}</span>`)+btn('Cho ăn 50 Cá · +25 EXP','if(pay(50)){earnXP(25);render()}','cta')+
 panel(['Món mát','Phù thủy tủ lạnh','Bàn tay vàng','Bậc thầy gia vị'].map((n,i)=>{let v=db.cat.skills[i];return row(`<span>${ico(skillIcons[i],20)} ${n} · Lv ${v}</span>`,v===5?'MAX':btn(prices[v]+' Cá ＋','skill('+i+')','chip'))}).join(''))+
 panel(tr('Lv 3 · Gợi ý vị · Lv 6 · Giữ thớt và đong gia vị · Lv 10 · Pha vị · Lv 16 · Nhận diện lọ','Lv 3 · Hints · Lv 6 · Hold board and measure · Lv 10 · Mix · Lv 16 · Identify jars'))+next('Đổi ngoại hình','shop')+next('Sổ công thức','recipes')+next('Chứng chỉ','doctor')
}
function skill(i){if(!canUpgrade())return;let v=db.cat.skills[i];if(v<5&&pay(prices[v])){db.cat.skills[i]++;render(true)}}
function settings(){
 const curLang=db.settings.lang||'vi'
 return head(tr('Cài đặt','Settings'))+
 panel(btn(tr('Chơi thử 5 ca','Five-shift playtest')+(db.playtest?' · '+db.playtest.shifts.length+'/5':''),'openTestInfo()','chip'))+
 panel(`<label><input type="checkbox" ${db.settings.assist?'checked':''} onchange="db.settings.assist=this.checked;save()"> ${tr('Hỗ trợ từ ca 3 · sơ chế nhanh, thêm 15 giây chờ và 20 giây thưởng đoàn','Assist from shift 3 · faster prep, +15s patience and +20s party target')}</label>`)+
 panel(`<label>${tr('Tên chủ quán','Chef Name')}<input maxlength="24" value="${esc(db.player.name)}" onchange="db.player.name=this.value.trim()||'Chủ quán';render()"></label><small>ID: ${db.player.id}</small>`)+
 ['motion','large','sound'].map((k,i)=>row([tr('Chuyển động','Motion'),tr('Chữ lớn','Large Text'),tr('Âm thanh','Sound FX')][i],btn(db.settings[k]?tr('Bật','On'):tr('Tắt','Off'),`db.settings.${k}=!db.settings.${k};render()`,'chip'))).join('')+
 panel(row(tr('Ngôn ngữ hiển thị','Language'),`<div class="langToggle">${btn(`${ico('flag_vn',16)} Tiếng Việt`,"setLang('vi')",'chip'+(curLang==='vi'?' on':''))}${btn(`${ico('flag_en',16)} English`,"setLang('en')",'chip'+(curLang==='en'?' on':''))}</div>`))+
 panel(`<b>💾 ${tr('Sao lưu & Khôi phục Save JSON','Backup & Restore Save JSON')}</b><small>${tr('Dung lượng Save hiện tại: ','Current Save size: ')}<b>${JSON.stringify(db).length.toLocaleString('vi-VN')} bytes</b></small><div class="saveBtns">${btn(tr('⬇ Xuất Save JSON','⬇ Export JSON'),'exportSave()','cta')}${btn(tr('⬆ Nhập Save JSON','⬆ Import JSON'),'openImportSave()','line')}</div>`)+
 panel(`<div class="row"><div><b>🎬 ${tr('Truyện tranh mở đầu','Opening comic')}</b><small>${tr('Đọc lại 6 trang truyện về Mèo Đầu Bếp và Đại Ca Mun','Read the six-page story of Chef Cat and Boss Mun')}</small></div>${btn(tr('Xem lại','Replay'),'replayIntro()','chip')}</div>`)+
 panel(`<div class="row"><div><b>✨ ${tr('Hướng dẫn Tân thủ 90 giây','90s Onboarding Guide')}</b><small>${tr('Xem lại chuỗi 5 bước mở quán & mẹo nhanh','Replay the 5-step starter guide & tips')}</small></div>${btn(tr('Xem lại','Replay'),'replayFtue()','chip')}</div>`)+
 panel(`<label>☁ ${tr('Cloudflare Workers API URL (Tùy chọn)','Cloudflare Workers API URL (Optional)')}<input placeholder="https://bep-meo-api.workers.dev" value="${esc(db.settings.apiUrl||'')}" onchange="db.settings.apiUrl=this.value.trim();save();toast('Đã lưu API URL')"></label>`)+
 btn(tr('🔔 Cửa hàng Nạp Chuông (VietQR / PayPal)','🔔 Bell Top-Up Store (VietQR / PayPal)'),"go('topup')",'cta')+
 btn(tr('Nhật ký Quầy & MèoReview','Diner Journal & Reviews'),"go('journal')",'line')+
 btn(tr('Xem toàn bộ trò chơi','Open Full Menu'),'menu()','cta')+
 btn(tr('Chơi lại từ đầu','Reset Progress'),`show('${tr('Xóa tiến trình quán?','Reset all progress?')}',btn('${tr('Xác nhận chơi lại','Confirm Reset')}','restart()','cta'))`,'line')
}
function restart(){db=newGame();seatIndex=0;go('home');maybeStartIntro()}
