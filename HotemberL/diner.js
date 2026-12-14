
let seatIndex=0
const current=()=>queue()[seatIndex]||queue()[0]
const wallet=()=>`<span class="walletHud">${ico('fish',16)} ${db.currencies.fish}　${ico('bell',16)} ${db.currencies.bell}　${ico('ticket',16)} ${db.currencies.ticket}</span>`
const tips=()=>Math.max(0,Math.min(8,Math.floor((Date.now()-db.tipsSince)/3600000)))
function collect(){
 if(!tips())return toast('Hũ tích 6 Cá mỗi giờ, tối đa 48 Cá')
 db.currencies.fish+=tips()*6;db.tipsSince=Date.now();render()
}
function home(){
 const w=currentWeather()
 return `<section class="room">${room}<div class="homeTop">${btn('☰','menu()','round')}${link(wallet(),'daily','chip')}${btn(w.icon+' '+w.short,'openWeatherPicker()','chip weatherChip')}${link('⚙','settings','round')}</div>
 <div class="homeFtueWrap">${ftueBanner('home')}</div>
 <div class="utility">${link('Lv '+level()+' · '+tr('Đầu bếp','Chef'),'chef')}${btn(tr('Hũ tip +','Tip +')+tips()*6,'collect()')}${link(tr('Bản tin','Daily'),'daily')}${link(tr('Sảnh quán','Hall'),'hall')}</div><div id="serviceDemo"></div></section>`
}
function openWeatherPicker(){
 const cur=currentWeather()
 show('Thời tiết ngoài cửa sổ',`<p class="wIntro">${cur.icon} <b>${cur.name} · ${cur.temp}</b> — ${cur.tip}</p>
  <div class="weatherGrid">${WEATHER_LIST.map(w=>`<button class="weatherCard ${w.id===cur.id?'on':''}" onclick="pickWeather('${w.id}')">
   <img src="${weatherSkies[w.id]}" alt="" draggable="false">
   <span><b>${w.icon} ${w.name}</b><small>${w.temp}</small></span>
  </button>`).join('')}</div>`)
}
function pickWeather(id){
 db.weather=id;save()
 const w=currentWeather()
 const k=$('kitchen')
 if(k&&k.contentWindow)k.contentWindow.postMessage({setWeather:id},'*')
 const chip=document.querySelector('.weatherChip')
 if(chip)chip.textContent=w.icon+' '+w.short
 closeSheet()
 toast(`${w.icon} Đã đổi bầu trời sang ${w.name} (${w.temp})`)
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
 const o=current(),g=guest(o.guest),d=getDish(o.recipe),waiting=queue().filter(Boolean)
 const many=waiting.length>1
 const vip=queue()[1]
 const skyHref=weatherSkies[currentWeather().id]||weatherSkies.sunny
 const counterRoom=diningRoom.replace('<rect width="112" height="170" fill="url(#sky)"/>',`<image x="-28" y="16" width="136" height="154" preserveAspectRatio="xMidYMax slice" href="${skyHref}"/>`).replace(/<circle cx="69" cy="85"[\s\S]*?<path fill="#73986d"[^/]*\/>/,'')
 return head(tr('Đơn hàng','Orders'),link(tr('Sảnh quán','Hall'),'hall','chip'))+ftueBanner('orders')+
 `<section id="orderScene">${counterRoom}
 ${!vip?vipSeat():''}
 <div class="speaker">${icon(g.id,240)}</div>
 <div class="request">Cho mình <b>${d.name.toLowerCase()}</b> nhé!</div>
 ${many?'<button class="round prev" aria-label="Khách trước" onclick="shiftGuest(-1)">‹</button><button class="round after" aria-label="Khách tiếp theo" onclick="shiftGuest(1)">›</button>':''}
 <div class="counterEdge"><strong>${g.vip?ico('crown_vip',18)+' ':''}${g.name}</strong> <span class="hearts">${o.strikes?ico('heart_full',16)+ico('heart_empty',16):ico('heart_full',16)+ico('heart_full',16)}</span>${many?'　'+(waiting.indexOf(o)+1)+' / '+waiting.length:''}</div>
 </section>
 <article class="ticket">
 <div class="dishLine">${dishImg(o.recipe,54)}<div><h3>${d.name}</h3><small>${'★'.repeat(db.recipes[o.recipe]?.stars||d.stars)} · Giá gốc ${d.base} Cá${d.kcal?' · '+d.kcal+' kcal':''}</small></div>
 <button class="lure" aria-pressed="${db.counter.lure}" onclick="db.counter.lure=!db.counter.lure;render(true)">Bảng VIP<br>${db.counter.lure?'Đang bật':'Đang tắt'}</button></div>
 <div class="flavors">${flavors.map((f,i)=>'<div>'+ico('flavor_'+FLAVOR_KEYS[i],15)+f+' <b>'+g.taste[i]+'</b></div>').join('')}</div>
 ${Object.entries(d.req).map(([id,n])=>row('<b>'+items[id].name+' · '+n+' g</b>',btn((grams(id)<n?'Thiếu · ':'Trong tủ · ')+grams(id)+' g ＋',`lot('${id}')`,'chip'))).join('')}
 </article>
 <div class="orderActions">${btn(o.place?'Đến bàn '+(o.place[0]+1):'Nhận món · Mời vào bàn','admit(current())','cta')}
 <div class="orderLinks">${link('Tủ lạnh','fridge')}<b>🐟 ${db.currencies.fish}</b>${link('Chợ mua sỉ','market')}</div>${link('Thớt tập cắt','practice','line')}</div>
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
 db.unlockedCustomers.push(g.id);refill(g.vip);render(true)
}
const prices=[100,250,500,1000,2000]
function chef(){
 const skillIcons=['skill_cool','skill_fridge','skill_knife','skill_spice']
 return head('Đầu bếp mèo')+row(mascot(level()>=16?'royal':'chef',125),'<h2>'+ (level()<6?'Phụ bếp':level()<16?'Đầu bếp':'Bếp trưởng')+'<br>Lv '+level()+' · '+db.cat.xp+' EXP</h2>')+
 row(wallet(),`<span>${ico('warmth',16)} Ấm cúng ${warmth()}</span>`)+btn('Cho ăn 50 Cá · +25 EXP','if(pay(50)){earnXP(25);render()}','cta')+
 panel(['Món mát','Phù thủy tủ lạnh','Bàn tay vàng','Bậc thầy gia vị'].map((n,i)=>{let v=db.cat.skills[i];return row(`<span>${ico(skillIcons[i],20)} ${n} · Lv ${v}</span>`,v===5?'MAX':btn(prices[v]+' Cá ＋','skill('+i+')','chip'))}).join(''))+
 (!db.counter.extra&&level()<16?btn('Mở thêm ghế · 20 Chuông',"if(pay(20,'bell')){db.counter.extra=true;refill();render()}",'line'):'')+next('Đổi ngoại hình','shop')+next('Sổ công thức','recipes')+next('Chứng chỉ','doctor')
}
function skill(i){let v=db.cat.skills[i];if(v<5&&pay(prices[v])){db.cat.skills[i]++;render(true)}}
function settings(){
 const curLang=db.settings.lang||'vi'
 return head(tr('Cài đặt','Settings'))+
 panel(`<label>${tr('Tên chủ quán','Chef Name')}<input maxlength="24" value="${esc(db.player.name)}" onchange="db.player.name=this.value.trim()||'Chủ quán';render()"></label><small>ID: ${db.player.id}</small>`)+
 ['motion','large','sound'].map((k,i)=>row([tr('Chuyển động','Motion'),tr('Chữ lớn','Large Text'),tr('Âm thanh','Sound FX')][i],btn(db.settings[k]?tr('Bật','On'):tr('Tắt','Off'),`db.settings.${k}=!db.settings.${k};render()`,'chip'))).join('')+
 panel(row(tr('Ngôn ngữ hiển thị','Language'),`<div class="langToggle">${btn(`${ico('flag_vn',16)} Tiếng Việt`,"setLang('vi')",'chip'+(curLang==='vi'?' on':''))}${btn(`${ico('flag_en',16)} English`,"setLang('en')",'chip'+(curLang==='en'?' on':''))}</div>`))+
 panel(`<b>💾 ${tr('Sao lưu & Khôi phục Save JSON','Backup & Restore Save JSON')}</b><small>${tr('Dung lượng Save hiện tại: ','Current Save size: ')}<b>${JSON.stringify(db).length.toLocaleString('vi-VN')} bytes</b></small><div class="saveBtns">${btn(tr('⬇ Xuất Save JSON','⬇ Export JSON'),'exportSave()','cta')}${btn(tr('⬆ Nhập Save JSON','⬆ Import JSON'),'openImportSave()','line')}</div>`)+
 panel(`<div class="row"><div><b>✨ ${tr('Hướng dẫn Tân thủ 90 giây','90s Onboarding Guide')}</b><small>${tr('Xem lại chuỗi 5 bước mở quán & mẹo nhanh','Replay the 5-step starter guide & tips')}</small></div>${btn(tr('Xem lại','Replay'),'replayFtue()','chip')}</div>`)+
 btn(tr('Nhật ký Quầy & MèoReview','Diner Journal & Reviews'),"go('journal')",'line')+
 btn(tr('Xem toàn bộ trò chơi','Open Full Menu'),'menu()','cta')+
 btn(tr('Chơi lại từ đầu','Reset Progress'),`show('${tr('Xóa tiến trình quán?','Reset all progress?')}',btn('${tr('Xác nhận chơi lại','Confirm Reset')}','restart()','cta'))`,'line')
}
function restart(){db=newGame();seatIndex=0;go('home')}

