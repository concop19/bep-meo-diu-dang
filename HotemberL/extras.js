// =========================================================================
// Extras Module: i18n (VN/EN), Export/Import Save, FTUE 90s + JIT Tips,
// Golden Hour Vouchers & Wallet, and Full History (Nhật ký Quầy).
// =========================================================================

// --- 1. Bilingual i18n (Vietnamese / English) ---
const isEn=()=>db?.settings?.lang==='en'
const tr=(vi,en)=>isEn()?en:vi

const PAGE_EN={
 home:'Kitchen',hall:'Dining Hall',orders:'Orders',cook:'Slice & Cook',
 practice:'Practice Board',fridge:'Fridge',market:'Wholesale Market',
 customers:'Guests',chef:'Chef Cat',shop:'Kitchen Shop',recipes:'Recipe Book',
 draw:'Recipe Gacha',doctor:'Dr. Cat Academy',quiz:'GI Market Quiz',
 daily:'Daily News',journal:'Diner Journal',settings:'Settings'
}
const NAV_EN={home:'Home',orders:'Orders',customers:'Guests',doctor:'Dr. Cat',shop:'Shop'}

function setLang(code){
 db.settings.lang=code==='en'?'en':'vi'
 save();render(true)
 toast(code==='en'?'Language switched to English':'Đã chuyển sang Tiếng Việt')
}

// --- 2. Export / Import Save JSON ---
function exportSave(){
 const payload=JSON.stringify(db,null,2)
 const stamp=new Date().toISOString().slice(0,10).replace(/-/g,'')
 try{
  const blob=new Blob([payload],{type:'application/json'})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download=`bep-meo-save-${stamp}.json`
  document.body.appendChild(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }catch{}
 try{navigator.clipboard?.writeText(payload)}catch{}
 toast(tr('Đã tải file Save JSON & sao chép vào khay nhớ tạm!','Save JSON downloaded & copied to clipboard!'))
}

function openImportSave(){
 show(tr('Nhập dữ liệu Save JSON','Import Save JSON'),
  `<p class="sub">${tr('Chọn file .json đã xuất trước đó hoặc dán trực tiếp nội dung JSON vào ô bên dưới.','Choose a previously exported .json file or paste the raw JSON below.')}</p>
  <label class="filePickBtn">📂 ${tr('Chọn file Save (.json)','Pick Save File (.json)')}
   <input type="file" accept=".json,application/json" onchange="readImportFile(this)">
  </label>
  <textarea id="importBox" class="importBox" rows="6" placeholder='{"version":1,"player":...}'></textarea>
  ${btn(tr('Khôi phục dữ liệu Save','Restore Save Data'),'applyImportSave()','cta')}
  ${btn(tr('Hủy','Cancel'),'closeSheet()','line')}`)
}

function readImportFile(input){
 const f=input?.files?.[0]
 if(!f)return
 const reader=new FileReader()
 reader.onload=()=>{if($('importBox'))$('importBox').value=String(reader.result||'')}
 reader.readAsText(f)
}

function applyImportSave(rawText){
 const raw=rawText!==undefined?rawText:($('importBox')?.value||'')
 if(!raw.trim()){toast(tr('Vui lòng chọn file hoặc dán mã Save JSON!','Please select a file or paste Save JSON!'));return}
 try{
  const parsed=JSON.parse(raw)
  if(!parsed||parsed.version!==1||!parsed.currencies||!parsed.recipes||!parsed.player){
   throw new Error('invalid')
  }
  const base=newGame()
  db={...base,...parsed,starterSpun:!Number.isInteger(parsed.starterIndex)||parsed.starterSpun===true,mun:parsed.mun??null,
   player:{...base.player,...parsed.player},
   currencies:{...base.currencies,...parsed.currencies},
   cat:{...base.cat,...parsed.cat},
   settings:{...base.settings,...(parsed.settings||{})},
   learn:{...makeLearn(),...(parsed.learn||{})},
   ftue:{...makeFtue(),...(parsed.ftue||{})},
   introSeen:typeof parsed.introSeen==='boolean'?parsed.introSeen:!!(parsed.served>0||parsed.ftue?.done||parsed.ftue?.dismissed),
   vouchers:Array.isArray(parsed.vouchers)?parsed.vouchers:[],
   voucherClaimed:parsed.voucherClaimed||{},
   courseExams:parsed.courseExams||{},
   ledger:Array.isArray(parsed.ledger)?parsed.ledger:[],
   unlockedIngredients:Array.isArray(parsed.unlockedIngredients)?parsed.unlockedIngredients:undefined
  }
  db.servedTypes=parsed.servedTypes
  db.rankFloor=parsed.rankFloor
  db.separateUnlocks=!!parsed.separateUnlocks
  db.weatherPicks=parsed.weatherPicks
  migrateDiner();save();closeSheet();go('home')
  toast(tr('Khôi phục Save thành công! Chào mừng trở lại, '+db.player.name,'Save restored! Welcome back, '+db.player.name))
 }catch{
  toast(tr('Mã Save JSON không hợp lệ hoặc sai định dạng!','Invalid Save JSON format!'))
 }
}

// --- 3. FTUE 90s Spotlight Onboarding (5 Steps) & JIT Tips ---
const FTUE_STEPS=[
 {
  id:'name',
  titleVi:'Bước 1/5 · Chào mừng đến Bếp Mèo!',
  titleEn:'Step 1/5 · Welcome to Cat Kitchen!',
  descVi:'Đặt tên Chủ Quán để khách Mèo gọi thân mật (không cần đăng nhập).',
  descEn:'Pick your Chef name (Guest mode — zero login wall).'
 },
 {
  id:'open',
  titleVi:'Bước 2/5 · Mở cửa & Nhận đơn đầu tiên',
  titleEn:'Step 2/5 · Open & Take Your First Order',
  descVi:'Vào quầy Đơn hàng hoặc Sảnh quán để đón khách Bút Chì vào bàn nhé!',
  descEn:'Head to Orders or Dining Hall to welcome your first guest!'
 },
 {
  id:'slice',
  titleVi:'Bước 3/5 · Kéo dao cắt nguyên liệu chuẩn gram',
  titleEn:'Step 3/5 · Slice Ingredients to Target Grams',
  descVi:'Cắt theo số gram ghi trên từng thớt. Chạm để thêm nguyên liệu dùng trực tiếp.',
  descEn:'Slice to each target weight. Tap ingredients that need no cutting.'
 },
 {
  id:'season',
  titleVi:'Bước 4/5 · Chọn lọ, Lắc gia vị & Thu Cá!',
  titleEn:'Step 4/5 · Pick Jar, Shake & Serve!',
  descVi:'Chạm chọn 1 lọ gia vị trên bàn → chạm/giữ lọ trên miệng nồi để lắc rắc khớp vùng xanh!',
  descEn:'Tap a jar on the bench → tap/hold it above the pot to sprinkle into the green sweet spot!'
 },
 {
  id:'gacha',
  titleVi:'Bước 5/5 · Quay Nguyên Liệu 4★ & Đập Hộp Món!',
  titleEn:'Step 5/5 · Spin 4★ Ingredient & Forge a Dish!',
  descVi:'Dùng 1 Vé miễn phí quay Nguyên liệu 4★ mới, sau đó thử sang tab 🔨 Đập Hộp Món Ăn để ghép món đầu tiên!',
  descEn:'Use your free Ticket to spin a 4★ Ingredient, then try the 🔨 Dish Forge tab to craft your first dish!'
 }
]

function trackFtueEvent(ev){
 const f=ensureFtue()
 if(!f.events.includes(ev)){
  f.events.push(ev)
  if(f.events.length>12)f.events.shift()
 }
}

function computedFtueStep(){
 const f=ensureFtue()
 if(f.done||f.dismissed)return -1
 if(db.draws>=1)return 5
 if(db.served>=1)return 4
 const o=current()
 if(o?.prep?.stage===2)return 3
 if(route==='cook'||o?.place)return 2
 if(f.step>=1)return 1
 return 0
}

function ftueStepAction(){
 const f=ensureFtue(),st=computedFtueStep()
 if(st===0){
  const inp=$('ftueName')
  if(inp&&inp.value.trim())db.player.name=inp.value.trim()
  f.step=1;trackFtueEvent('ftue_start');save();render(true)
 }else if(st===1){
  trackFtueEvent('ftue_open_door');f.step=2;save();if(ensureShift().active)go('orders');else openShiftPrepCheck()
 }else if(st===2){
  trackFtueEvent('ftue_slice_done');go('cook')
 }else if(st===3){
  trackFtueEvent('ftue_serve_first');go('cook')
 }else if(st===4){
  trackFtueEvent('ftue_gacha_first');go('draw')
 }else if(st>=5){
  f.done=true;trackFtueEvent('ftue_complete');save();render(true)
 }
}

function dismissFtue(){
 const f=ensureFtue()
 f.dismissed=true;save();render(true)
}

function replayFtue(){
 db.ftue=makeFtue();save();go('home')
 toast(tr('Đã bật lại hướng dẫn Tân thủ 90 giây!','90s Onboarding Guide restarted!'))
}

function ftueBanner(screen){
 const f=ensureFtue()
 if(f.done||f.dismissed)return ''
 const st=computedFtueStep()
 if(st>=5){
  return `<section class="ftueCard done">
   <div class="ftueHead"><b>🎉 ${tr('Hoàn tất Hướng dẫn 90 giây!','90s Onboarding Complete!')}</b>
    <button type="button" class="ftueSkip" onclick="ftueStepAction()">${tr('Đóng ✓','Done ✓')}</button>
   </div>
   <p>${tr('Tuyệt vời! Bạn đã có Nguyên liệu mới — hãy thử Đập Hộp Món Ăn hoặc mở Ca đón khách ngay nhé!','Awesome! You got a new Ingredient — try the Dish Forge Box or open a shift now!')}</p>
   <div class="ftueFoot">${btn(tr('🔨 Thử Đập Hộp Món Ăn →','🔨 Try Dish Forge →'),"ftueStepAction();drawTab='forge';go('draw')",'cta ftueBtn')}</div>
  </section>`
 }
 // Show relevant spotlight banner on key screens without blocking interaction
 const showOn=(st===0&&screen==='home')||(st===1&&(screen==='home'||screen==='orders'))||(st===2&&(screen==='orders'||screen==='cook'))||(st===3&&screen==='cook')||(st===4&&(screen==='home'||screen==='hall'||screen==='orders'||screen==='draw'))
 if(!showOn)return ''
 const meta=FTUE_STEPS[st]
 const dots=FTUE_STEPS.map((_,idx)=>`<i class="${idx<st?'ok':idx===st?'cur':''}"></i>`).join('')
 const ctaLabel=[
  tr('Lưu tên & Bắt đầu →','Save Name & Start →'),
  tr('Vào quầy đón khách →','Go to Orders →'),
  tr('Cắt nguyên liệu →','Slice Ingredients →'),
  tr('Nêm gia vị & Phục vụ','Season & Serve'),
  tr('Đi Quay Nguyên Liệu 4★ →','Spin 4★ Ingredient →')
 ][st]
 return `<section class="ftueCard" data-step="${st}">
  <div class="ftueHead">
   <span class="ftueBadge">✨ ${tr(meta.titleVi,meta.titleEn)}</span>
   <button type="button" class="ftueSkip" onclick="dismissFtue()">${tr('Bỏ qua','Skip')}</button>
  </div>
  <div class="ftueDots">${dots}</div>
  <p>${tr(meta.descVi,meta.descEn)}</p>
  ${st===0?`<div class="ftueNameRow"><input id="ftueName" maxlength="24" value="${esc(db.player.name)}" placeholder="${tr('Tên chủ quán...','Your chef name...')}"></div>`:''}
  <div class="ftueFoot">
   ${st===3&&screen==='cook'?'':btn(ctaLabel,'ftueStepAction()','cta ftueBtn')}
  </div>
 </section>`
}

function dismissJit(id){
 const f=ensureFtue()
 if(!f.jit.includes(id))f.jit.push(id)
 save();render(true)
}

function jitTip(id,titleVi,bodyVi,titleEn,bodyEn){
 const f=ensureFtue()
 if(f.jit.includes(id))return ''
 return `<section class="jitTip">
  <div><b>💡 ${tr(titleVi,titleEn)}</b><small>${tr(bodyVi,bodyEn)}</small></div>
  <button type="button" class="chip" onclick="dismissJit('${id}')">${tr('Đã hiểu','Got it')}</button>
 </section>`
}

// --- 4. Golden Hour Vouchers & Voucher Wallet ---
const VOUCHER_SLOTS=[
 {id:'morning',nameVi:'Chợ Sáng',nameEn:'Morning Market',window:'07:00–09:00',start:420,end:540,target:'market',pct:.20,descVi:'Giảm 20% Chợ Mua Sỉ',descEn:'20% off Wholesale Market'},
 {id:'lunch',nameVi:'Cơm Trưa',nameEn:'Lunch Deal',window:'11:30–13:30',start:690,end:810,target:'shop',pct:.15,descVi:'Giảm 15% Cửa Hàng Bếp',descEn:'15% off Kitchen Shop'},
 {id:'dinner',nameVi:'Bữa Tối',nameEn:'Dinner Spin',window:'18:00–21:00',start:1080,end:1260,target:'draw',pct:.20,descVi:'Giảm 20% Quay Bí Kíp bằng Cá',descEn:'20% off Fish Gacha Spins'}
]

function activeGoldenSlot(now=new Date()){
 const mins=now.getHours()*60+now.getMinutes()
 return VOUCHER_SLOTS.find(s=>mins>=s.start&&mins<=s.end)||null
}

function activeVouchers(target=''){
 const now=Date.now(),list=ensureVouchers()
 return list.filter(v=>(!v.exp||v.exp>now)&&(!target||v.target===target))
}

function bestVoucher(target){
 const list=activeVouchers(target)
 if(!list.length)return null
 return list.slice().sort((a,b)=>b.pct-a.pct)[0]
}

function addVoucher(v){
 const list=ensureVouchers()
 list.unshift({id:'v_'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),...v,exp:v.exp||(Date.now()+48*3600000)})
 // Keep wallet compact (max 12 active)
 const now=Date.now()
 db.vouchers=list.filter(x=>!x.exp||x.exp>now).slice(0,12)
 save()
}

function consumeVoucher(id){
 if(!id)return false
 const list=ensureVouchers(),idx=list.findIndex(v=>v.id===id)
 if(idx<0)return false
 list.splice(idx,1);save();return true
}

function claimGoldenVoucher(slotId){
 const today=dayNo(),claimed=db.voucherClaimed??={}
 const slot=VOUCHER_SLOTS.find(s=>s.id===slotId)||activeGoldenSlot()
 if(slot){
  const k=slot.id
  if(claimed[k]===today){toast(tr('Bạn đã nhận voucher khung giờ này hôm nay rồi!','Already claimed this slot today!'));return}
  claimed[k]=today
  addVoucher({code:slot.id.toUpperCase(),label:tr(slot.nameVi+' · '+slot.descVi,slot.nameEn+' · '+slot.descEn),target:slot.target,pct:slot.pct})
  toast('🎟 '+tr('Đã nhận Voucher '+slot.descVi+'!','Claimed '+slot.descEn+'!'))
  render(true);return
 }
 // Outside golden hours: allow claiming a daily -10% Market Practice Voucher once/day
 if(claimed.anytime===today){toast(tr('Hôm nay đã nhận mã tập sự rồi! Quay lại vào 07:00, 11:30 hoặc 18:00 nhé.','Daily starter voucher already claimed! Check back at 07:00, 11:30 or 18:00.'));return}
 claimed.anytime=today
 addVoucher({code:'DAILY10',label:tr('Mã Chợ Ngày · Giảm 10% Chợ Mua Sỉ','Daily Pass · 10% off Market'),target:'market',pct:.10})
 toast('🎟 '+tr('Đã nhận mã Giảm 10% Chợ Mua Sỉ vào Túi Voucher!','Claimed 10% Market Voucher!'))
 render(true)
}

function voucherWalletPanel(){
 const list=activeVouchers()
 if(!list.length)return `<section class="card vWallet"><b>🎟 ${tr('Túi Voucher (0)','Voucher Wallet (0)')}</b><small>${tr('Chưa có mã giảm giá nào. Săn ở Khung Giờ Vàng hoặc đi Chợ 3D Qua Sông để nhận mã -10% đến -20%!','No active vouchers yet. Claim Golden Hour deals or cross the 3D Market River!')}</small></section>`
 const routeMap={market:'market',shop:'shop',draw:'draw'}
 return `<section class="card vWallet">
  <b>🎟 ${tr('Túi Voucher','Voucher Wallet')} (${list.length})</b>
  <div class="vList">${list.map(v=>{
   const hrs=Math.max(1,Math.ceil((v.exp-Date.now())/3600000))
   return `<div class="vItem">
    <div><b>${esc(v.label)}</b><small>-${Math.round(v.pct*100)}% · ${tr('Còn '+hrs+' giờ',hrs+'h left')}</small></div>
    ${btn(tr('Dùng →','Use →'),`go('${routeMap[v.target]||'market'}')`,'chip')}
   </div>`
  }).join('')}</div>
 </section>`
}

// --- 5. Full History Screen (Nhật ký Quầy & MèoReview) ---
let journalFilter='all'
function setJournalFilter(f){journalFilter=f;render(true)}

function journal(){
 const all=db.history||[]
 const totalFish=all.reduce((s,h)=>s+(h.fish||0),0)
 const totalBell=all.reduce((s,h)=>s+(h.bell||0),0)
 const perfectN=all.filter(h=>h.grade===2).length
 const followers=all.reduce((n,h)=>n+(h.grade===2?12:h.grade===1?5:0),0)
 const avg=all.length?all.reduce((s,h)=>s+(h.grade===2?5:h.grade===1?4:2),0)/all.length:5
 const pctPerf=all.length?Math.round(perfectN/all.length*100):0

 const list=all.filter(h=>journalFilter==='all'||(journalFilter==='2'&&h.grade===2)||(journalFilter==='1'&&h.grade===1)||(journalFilter==='0'&&h.grade===0))
 const filters=[
  ['all',tr('Tất cả','All')+` (${all.length})`],
  ['2',tr('5★ Hoàn hảo','5★ Perfect')+` (${perfectN})`],
  ['1',tr('Đạt chuẩn','Good')],
  ['0',tr('Chưa đạt','Missed')]
 ]
 const fmtTime=ts=>{
  if(!ts)return ''
  const d=new Date(ts)
  return d.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})+' · '+d.toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit'})
 }
 const comments={
  2:[tr('Ngon tuyệt cú mèo! Đậm đà đúng vị!','Purr-fect flavor!'),tr('Chuẩn không cần chỉnh, sẽ ghé lại!','Spot-on taste, coming back!')],
  1:[tr('Khá vừa miệng, lần sau thêm chút nữa nhé.','Nice & cozy, nearly perfect.'),tr('Ổn áp lắm, cảm ơn đầu bếp mèo!','Good meal, thanks Chef Cat!')],
  0:[tr('Hơi lệch khẩu vị mình một chút…','A bit off my taste buds…'),tr('Lần sau nêm kỹ hơn nhé bếp ơi!','Please adjust seasoning next time!')]
 }
 const cards=list.length?list.map((h,idx)=>{
  const g=guest(h.guest),d=getDish(h.recipe)
  const stars=h.grade===2?5:h.grade===1?4:2
  const tagCls=h.grade===2?'g2':h.grade===1?'g1':'g0'
  const tagTxt=h.grade===2?tr('Hoàn hảo','Perfect'):h.grade===1?tr('Đạt chuẩn','Good'):h.left?tr('Khách rời đi','Left'):tr('Chưa đạt','Retry')
  const cmt=comments[h.grade][idx%2]
  return `<article class="card jRow ${tagCls}">
   <div class="jTop">
    <div class="jWho">${g?icon(g.id,42,false,h.fur):''}<div><b>${g?g.name:h.guest}</b><small>${d?d.name:h.recipe} · ${fmtTime(h.at)}</small></div></div>
    ${dishImg(h.recipe,44)}
   </div>
   <div class="jMeta">
    <span class="jStars">${'★'.repeat(stars)}${'☆'.repeat(5-stars)}</span>
    <span class="jTag ${tagCls}">${tagTxt}</span>
    <span class="jPay">${h.fish?`+${h.fish} 🐟`:''}${h.bell?` +${h.bell} 🔔`:''}${h.ticket?` +${h.ticket} 🎟`:''}</span>
   </div>
   <div class="row"><small class="jCmt">“${cmt}”</small>${d?btn(tr('📖 Cách nấu','📖 Steps'),`inspectDish('${h.recipe}')`,'chip'):''}</div>
  </article>`
 }).join(''):panel(tr('Chưa có lượt phục vụ nào trong mục này. Hãy mở cửa đón khách nhé!','No served orders in this filter yet. Open the diner to welcome guests!'))

 return head(tr('Nhật ký Quầy & MèoReview','Diner Journal & Reviews'))+weeklyPanel()+
 `<section class="card jSummary">
  <div class="jKpi">
   <div><b>${avg.toFixed(1)} ★</b><small>MèoReview</small></div>
   <div><b>${followers}</b><small>Follow</small></div>
   <div><b>${all.length}</b><small>${tr('Lượt nấu','Served')}</small></div>
   <div><b>${pctPerf}%</b><small>${tr('Hoàn hảo','Perfect')}</small></div>
  </div>
  <div class="row jTotals"><span>${tr('Tổng thu ghi nhận:','Recorded earnings:')}</span><b>🐟 ${totalFish}　🔔 ${totalBell}</b></div>
 </section>`+
 `<div class="filterChips">${filters.map(([k,lbl])=>btn(lbl,`setJournalFilter('${k}')`,'chip'+(journalFilter===k?' on':''))).join('')}</div>`+
 `<div class="jList">${cards}</div>`+
 next(tr('Về Sảnh quán','Back to Dining Hall'),'hall')
}
