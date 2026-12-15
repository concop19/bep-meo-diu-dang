// Reusable Storybook SVG Icon & Code Visual Components (Wave A0 / A1 / A5 / A6)
const ico=(name,size=18,cls='')=>iconArt[name]?`<span class="ico ${cls}" style="--is:${size}px" aria-hidden="true">${iconArt[name].startsWith('data:')?`<img src="${iconArt[name]}" alt="" draggable="false">`:iconArt[name]}</span>`:''
const uiSvg=(name,cls='')=>uiArt[name]?`<span class="uiSvg ${cls}" aria-hidden="true">${uiArt[name]}</span>`:''
const docSvg=(name,cls='')=>docArt[name]?`<span class="docSvg ${cls}" aria-hidden="true">${docArt[name].startsWith('data:')?`<img src="${docArt[name]}" alt="" draggable="false">`:docArt[name]}</span>`:''

// Public Anime Food Dish Images (concop19/daily-mate-assets/food_anime) with CDN + Offline Sprite Fallback
const DISH_IMG_BASE='https://concop19.github.io/daily-mate-assets/food_anime/'
const DISH_IMG_CDN='https://cdn.jsdelivr.net/gh/concop19/daily-mate-assets@main/food_anime/'
function dishFallback(img,dishId,sprite,size){
 if(!img.dataset.cdn){
  img.dataset.cdn='1'
  img.src=`${DISH_IMG_CDN}dish_${dishId}.jpg`
  return
 }
 const host=img.parentElement
 if(host)host.outerHTML=food(sprite,size)
}
function dishImg(key,size=54,cls=''){
 const d=getDish(key)
 if(!d||!d.dishId)return food(d?d.sprite:6,size)
 return `<span class="dishPhoto ${cls}" style="--ds:${size}px"><img loading="lazy" decoding="async" src="${DISH_IMG_BASE}dish_${d.dishId}.jpg" alt="${esc(d.name)}" onerror="dishFallback(this,'${d.dishId}',${d.sprite},${size})" draggable="false"></span>`
}

// Unified 414-Ingredient SVG Resolver (405 exact ingredients-by-id SVGs + 167 slicing SVGs + 11-category fallback)
const SLICE_CAT_FALLBACK={
 'Thịt':'thit_heo','Hải sản':'ca_tuoi','Sữa & Trứng':'trung_ga','Đã chế biến':'do_hop',
 'Ngũ cốc & Tinh bột':'gao_lut','Dầu & Mỡ':'dau_an','Rau củ':'rau_cai',
 'Trái cây':'tao','Đậu & Hạt':'dau_hat','Gia vị':'gia_vi_lo','Đồ uống':'do_uong'
}
function sliceArtKey(id){
 if(sliceArt[id])return id
 const n=String(id||'')
 if(n.includes('bong_cai')||n.includes('sup_lo'))return sliceArt.bong_cai?'bong_cai':'rau_cu'
 if(n.includes('ca_rot'))return sliceArt.ca_rot?'ca_rot':'rau_cai'
 if(n.includes('ca_chua'))return sliceArt.ca_chua?'ca_chua':'rau_cai'
 if(n.includes('khoai'))return sliceArt.khoai_tay?'khoai_tay':'rau_cai'
 if(n.includes('hanh_tay'))return sliceArt.hanh_tay?'hanh_tay':'rau_cai'
 if(n.includes('hanh'))return sliceArt.hanh_la?'hanh_la':'rau_cai'
 if(n.includes('sua'))return sliceArt.sua?'sua':'trung_ga'
 if(n.includes('suon'))return sliceArt.suon_non?'suon_non':'thit_heo'
 if(n.includes('ba_chi')||n.includes('ba_roi'))return sliceArt.ba_chi?'ba_chi':'thit_heo'
 if(n.includes('gio_heo')||n.includes('chan_gio'))return sliceArt.gio_heo?'gio_heo':'thit_heo'
 if(n.includes('canh_ga'))return sliceArt.canh_ga?'canh_ga':'thit_ga'
 if(n.includes('dui_ga'))return sliceArt.dui_ga?'dui_ga':'thit_ga'
 if(n.includes('uc_ga'))return sliceArt.uc_ga?'uc_ga':'thit_ga'
 if(n.includes('bo')&&items[id]?.category==='Thịt')return sliceArt.thit_bo?'thit_bo':'thit_heo'
 if(n.includes('ga'))return sliceArt.thit_ga?'thit_ga':'thit_heo'
 if(n.includes('vit')||n.includes('ngan'))return sliceArt.thit_vit?'thit_vit':'thit_heo'
 if(n.includes('tom')||n.includes('tep'))return sliceArt.tom?'tom':'ca_tuoi'
 if(n.includes('muc')||n.includes('bach_tuoc'))return sliceArt.muc?'muc':'ca_tuoi'
 if(n.includes('cua')||n.includes('ghe'))return sliceArt.cua?'cua':'ca_tuoi'
 if(n.includes('ca_'))return sliceArt.ca_tuoi?'ca_tuoi':'rau_cai'
 if(n.includes('bun')||n.includes('pho')||n.includes('mi_')||n.includes('mien'))return sliceArt.bun_mi?'bun_mi':'gao_lut'
 if(n.includes('dau_hu')||n.includes('dau_phu'))return sliceArt.dau_phu?'dau_phu':'do_hop'
 if(n.includes('nam_'))return sliceArt.nam_huong?'nam_huong':'rau_cai'
 if(n.includes('cai_')||n.includes('rau_'))return sliceArt.rau_cai?'rau_cai':'rau_cu'
 const fb=SLICE_CAT_FALLBACK[items[id]?.category]
 return (fb&&sliceArt[fb])?fb:'rau_cai'
}
function ingSvg(id,w=44){
 const raw=ingArt[id]||sliceArt[id]||sliceArt[sliceArtKey(id)]
 if(!raw)return `<span style="font-size:${Math.round(w*.5)}px">${items[id]?.icon||'🥗'}</span>`
 return `<span class="ingSvg" style="--iw:${w}px" aria-hidden="true">${raw}</span>`
}

const FLAVOR_KEYS=['salty','sweet','sour','spicy']
const FLAVOR_LABELS=['Mặn','Ngọt','Chua','Cay']

// 10 Customer Types (T1.7) mapped cleanly across the 18 guests
const CUSTOMER_TYPES=[
 {id:'thanh_dam',name:'Nhóm Thanh Đạm',badge:'🍃',desc:'Ưa vị dịu nhẹ, ít muối ít cay'},
 {id:'dam_da',name:'Nhóm Đậm Đà',badge:'🍲',desc:'Thích nước dùng đậm vị, cân bằng'},
 {id:'hao_ngot',name:'Nhóm Hảo Ngọt',badge:'🍯',desc:'Chuộng vị ngọt dịu, mềm ấm'},
 {id:'chua_thanh',name:'Nhóm Chua Thanh',badge:'🍋',desc:'Yêu thích vị chua mát giải nhiệt'},
 {id:'cay_nong',name:'Nhóm Cay Nồng',badge:'🌶',desc:'Đam mê hương cay ấm kích thích'},
 {id:'hai_hoa',name:'Nhóm Hài Hòa',badge:'✨',desc:'Đòi hỏi các vị cân đối vừa miệng'},
 {id:'vip_noi_tro',name:'VIP Nội Trợ',badge:'🍳',desc:'Chú trọng độ chuẩn gram & hài hòa'},
 {id:'vip_phe_binh',name:'VIP Phê Bình',badge:'🎩',desc:'Khẩu vị khắt khe, thưởng hậu hĩnh'},
 {id:'vip_hoang_gia',name:'VIP Hoàng Gia',badge:'♛',desc:'Ưa đặc sản thượng hạng, tip lớn'},
 {id:'vip_benh_ly',name:'VIP Đặc Trị Y Khoa',badge:'🩺',desc:'Cần đúng ngưỡng trị liệu (2.5x–3.5x Cá)'}
]

function customerTypeOf(g){
 if(g.course)return {...CUSTOMER_TYPES[9],badge:'🏅',name:academyVIP[g.course][2],desc:'Khách VIP · '+academyVIP[g.course][3].map(k=>getDish(k).name).join(' · ')}
 const idx=guests.indexOf(g)
 if(idx===17)return CUSTOMER_TYPES[9]
 if(idx===16)return CUSTOMER_TYPES[8]
 if(idx===15)return CUSTOMER_TYPES[7]
 if(idx===14)return CUSTOMER_TYPES[6]
 return CUSTOMER_TYPES[idx%6]
}

// Taste Bar Chart with Target Thresholds, Overflow Warnings & Satisfaction State (T1.7)
function tasteChart(target,actual=null,tol=0.4){
 let okCount=0,overList=[]
 const cols=FLAVOR_LABELS.map((label,i)=>{
  const t=target[i],tPct=Math.min(100,t/5*100)
  if(!actual){
   return `<div class="tcCol">
    <div class="tcBarWrap"><div class="tcBar base" style="height:${tPct}%"></div><i class="tcThresh" style="bottom:${tPct}%"></i></div>
    <div class="tcFoot">${ico('flavor_'+FLAVOR_KEYS[i],16)}<span>${label}</span><b>${t}</b></div>
   </div>`
  }
  const v=actual[i],diff=+(v-t).toFixed(1),isOver=diff>tol,isOk=Math.abs(diff)<=tol
  if(isOk)okCount++
  if(isOver)overList.push(`Quá ${label} +${diff}`)
  const vPct=Math.min(100,v/5*100)
  const safePct=Math.min(vPct,Math.min(100,(t+tol)/5*100))
  const overPct=isOver?Math.max(0,vPct-safePct):0
  const cls=isOver?'over':isOk?'ok':'under'
  return `<div class="tcCol ${cls}">
   <div class="tcBarWrap">
    <div class="tcBar ${cls}" style="height:${safePct}%"></div>
    ${overPct?`<div class="tcBar overflow" style="bottom:${safePct}%;height:${overPct}%"></div>`:''}
    <i class="tcThresh" style="bottom:${tPct}%" title="Ngưỡng ${t}"></i>
   </div>
   <div class="tcFoot">${ico('flavor_'+FLAVOR_KEYS[i],16)}<span>${label}</span><b>${isOver?'+'+diff:isOk?'✓':v+'/'+t}</b></div>
  </div>`
 }).join('')
 if(!actual)return `<div class="tasteChart">${cols}</div>`
 const pct=Math.round((okCount/4)*100)
 const mood=overList.length?'over':okCount>=4?'perfect':'good'
 const moodText=mood==='perfect'?'Rất hài lòng · Vừa miệng ✓':mood==='good'?'Tạm ổn · Lệch vị nhẹ':'Quá vị! '+overList.join(' · ')
 return `<div class="tasteResult ${mood}">
  <div class="moodRow">${ico('mood_'+mood,34)}<div><b>${moodText}</b><small>Độ khớp khẩu vị: ${pct}%</small></div></div>
  <div class="tasteChart">${cols}</div>
 </div>`
}

// MèoReview Panel (Shop Rating, Cumulative Followers & Hot Shop Stamp)
function meoReviewPanel(){
 const recent=db.history.slice(0,20)
 const avg=recent.length?(recent.reduce((n,h)=>n+[1.5,4,5][h.grade],0)/recent.length):5.0
 const followers=db.history.reduce((n,h)=>n+(h.grade===2?12:h.grade===1?5:0),0)
 const hot=recent.length>=3&&avg>=4.5
 const comments=recent.slice(0,3).map(h=>{
  const g=guest(h.guest),d=getDish(h.recipe)
  const stars=h.grade===2?'★★★★★':h.grade===1?'★★★★☆':'★★☆☆☆'
  const dName=d?d.name:'Món ngon'
  const line=h.grade===2?`${dName} chuẩn vị, cắt rất khéo!`:h.grade===1?`${dName} ngon, hơi lệch vị nhẹ.`:`${dName} chưa hợp khẩu vị hôm nay.`
  return `<div class="revItem"><b>${g?g.name:'Khách'}</b> <span class="revStars">${stars}</span><small>${line}</small></div>`
 }).join('')||'<small>Phục vụ món đầu tiên để nhận đánh giá MèoReview 5★!</small>'
 return `<section class="card reviewCard">
  <div class="row"><b>${ico('star',18)} MèoReview · ${avg.toFixed(1)} ★</b><small>${followers} Follow</small></div>
  ${hot?`<div class="hotStamp">${uiSvg('stamp_hot')}</div>`:''}
  <div class="revList">${comments}</div>
  <div class="revFoot">${btn(tr('Xem toàn bộ Nhật ký Quầy →','View Full Diner Journal →'),"go('journal')",'chip')}</div>
 </section>`
}

// 7-Day Visual Streak Strip (matching ui_daily_news.jpg)
function streakStrip(){
 const count=db.dailyStreak.count%7||(db.dailyStreak.count?7:0)
 const cells=[1,2,3,4,5,6,7].map(day=>{
  const done=day<=count,cur=day===count+1||(count===0&&day===1),grand=day===7
  return `<div class="streakDay ${done?'done':''} ${cur?'cur':''} ${grand?'grand':''}">
   ${grand?ico('bell',22)+ico('ticket',18):ico('fish',22)}
   <small>Ngày ${day}</small>${done?'<i class="tick">✓</i>':''}
  </div>`
 }).join('')
 return `<div class="streakStrip">${cells}</div>`
}

// Golden Hour Voucher Status (07-09 / 11:30-13:30 / 18-21) with real Claim & Wallet
function goldenHourCard(){
 const active=activeGoldenSlot(),today=dayNo(),claimed=db.voucherClaimed||{}
 const isClaimed=active?claimed[active.id]===today:claimed.anytime===today
 const slotsRow=VOUCHER_SLOTS.map(s=>{
  const on=active&&active.id===s.id,got=claimed[s.id]===today
  return `<div class="ghSlot ${on?'live':''} ${got?'got':''}"><b>${tr(s.nameVi,s.nameEn)}</b><span>${s.window}</span><small>-${Math.round(s.pct*100)}%${got?' ✓':''}</small></div>`
 }).join('')
 const actionBtn=active
  ? btn(isClaimed?tr('✓ Đã nhận mã khung giờ này','✓ Slot Voucher Claimed'):tr(`🎟 Nhận ngay ${active.descVi}`,`🎟 Claim ${active.descEn}`),`claimGoldenVoucher('${active.id}')`,isClaimed?'line':'cta')
  : btn(isClaimed?tr('✓ Đã nhận mã tập sự hôm nay','✓ Daily Starter Claimed'):tr('🎟 Nhận mã Chợ Ngày (-10% Chợ Sỉ)','🎟 Claim Daily Market Pass (-10%)'),`claimGoldenVoucher('')`,isClaimed?'line':'cta')
 return `<section class="card voucherCard">
  <div class="row">${uiSvg('voucher_badge','vBadge')}<div><b>${tr('Săn Voucher Khung Giờ Vàng','Golden Hour Vouchers')}</b><small>${active?tr(`${active.nameVi} đang mở · ${active.descVi}`,`${active.nameEn} live · ${active.descEn}`):tr('Mở săn miễn phí lúc 07:00, 11:30 & 18:00 mỗi ngày','Free vouchers daily at 07:00, 11:30 & 18:00')}</small></div></div>
  <div class="ghGrid">${slotsRow}</div>
  ${actionBtn}
 </section>`
}

// Doctor Cat GI Blood Sugar Chart + Paw Progress Bar
function giChartCard(){
 return `<section class="card giCard"><b>Biểu đồ Chỉ số Đường huyết (GI)</b>${uiSvg('gi_chart','giSvg')}</section>`
}
function pawProgress(done,total=30){
 const pct=Math.min(100,Math.round(done/total*100))
 return `<div class="pawTrack"><div class="pawFill" style="width:${pct}%"></div><span class="pawKnob" style="left:${pct}%">${ico('paw',22)}</span></div>`
}

// Gacha & Recipe Rarity Class
const rarityClass=stars=>stars>=5?'rarity5':stars>=4?'rarity4':'rarity3'

// 5-Tier Fridge Capacity Bar (3kg -> 6kg -> 10kg -> 16kg -> 25kg)
function fridgeCapBar(){
 const t=fridgeTier(),used=fridgeUsed(),cap=t.cap,nxt=nextFridgeTier()
 const pct=Math.min(100,Math.round(used/cap*100))
 const cls=used>=cap?'full':pct>=80?'warn':''
 return `<section class="fridgeCap ${cls}">
  <div class="row"><b>${ico('skill_fridge',17)} Tủ cấp ${t.tier} · ${(cap/1000).toLocaleString('vi-VN')} kg</b>
  <span>${used.toLocaleString('vi-VN')} g / ${cap.toLocaleString('vi-VN')} g</span></div>
  <div class="capTrack"><div class="capFill" style="width:${pct}%"></div></div>
  <div class="row"><small>${used>cap?'Vượt dung tích (quà tặng)':t.perk}</small>
  ${nxt?btn(`Nâng ${nxt.cap/1000} kg →`,'openFridgeUpgrade()','chip capUpBtn'):'<small>★ Tối đa 25 kg</small>'}</div>
 </section>`
}
