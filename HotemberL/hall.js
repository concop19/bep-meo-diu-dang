let focusedDiner=null,arriving=null,hallTimer=null,peekRaf=null,peekTime=0,peekLastTs=0,peekFaceKey=''
const peekPose={rootX:0,rootY:125,rootRot:0,bodySx:1,bodySy:1,headRot:0,headY:0,earDroop:0,armLRot:0,armRRot:0,tailRot:0}
const hallTables=()=>demo?demo.tables:(db.counter.tables||[1,1,0,0,0,0])
const hallOrders=()=>demo?demo.seated:queue().filter(o=>o?.place)
const tableSize=t=>[0,1,2,4][t]
const hallTotalSeats=()=>hallTables().reduce((n,t)=>n+tableSize(t),0)
const specialTable=i=>i===1||i===5
const stopHallPeek=()=>{if(peekRaf){cancelAnimationFrame(peekRaf);peekRaf=null}}
const stopHallTimer=()=>{if(hallTimer){clearTimeout(hallTimer);hallTimer=null};stopHallPeek()}
function computeHallPeekPose(t){
 const p=(t%7.2)/7.2,b=Math.sin(t*2.2)
 const target={rootX:0,rootY:84,rootRot:0,bodySx:1-b*.014,bodySy:1+b*.022,headRot:0,headY:-b*1.8,earDroop:0,armLRot:0,armRRot:0,tailRot:Math.sin(t*2.6)*9}
 let expr='happy'
 if(p<0.14){
  target.rootY=84
  target.earDroop=Math.sin(t*7)*6
 }else if(p<0.36){
  target.rootY=24+Math.sin(t*3)*2.5
  target.rootX=-5
  target.headRot=-8+Math.sin(t*2)*2
  target.earDroop=-4
  target.armLRot=58;target.armRRot=-58
 }else if(p<0.56){
  target.rootY=20+Math.sin(t*3)*2.5
  target.rootX=5
  target.headRot=8+Math.sin(t*2)*2
  target.earDroop=p>0.46?-6:0
  target.armLRot=62;target.armRRot=-62
  if(p>0.47&&p<0.54)expr='wink'
 }else if(p<0.76){
  const hop=Math.abs(Math.sin(t*5))
  target.rootY=-14-hop*5
  target.rootRot=Math.sin(t*5)*2.5
  target.headRot=-5+Math.sin(t*5)*3.5
  target.armRRot=-126+Math.sin(t*14)*20
  target.armLRot=22+hop*8
  target.tailRot=Math.sin(t*10)*16
  expr='joy'
 }else{
  target.rootY=84
  target.earDroop=Math.sin(t*6)*4
 }
 return {target,expr}
}
function applyHallPeekFrame(host,t,instant=false){
 const prefix=host.dataset.rig
 if(!prefix)return
 const {target,expr}=computeHallPeekPose(t)
 const s=instant?1:0.18
 for(const k in target)peekPose[k]+=(target[k]-peekPose[k])*s
 const byId=id=>document.getElementById(prefix+id)
 const setT=(id,v)=>{const el=byId(id);if(el)el.setAttribute('transform',v)}
 setT('rig-root',`translate(${peekPose.rootX.toFixed(2)}, ${peekPose.rootY.toFixed(2)}) rotate(${peekPose.rootRot.toFixed(2)}, 160, 224)`)
 setT('rig-body',`translate(160, 224) scale(${peekPose.bodySx.toFixed(3)}, ${peekPose.bodySy.toFixed(3)}) translate(-160, -224)`)
 setT('rig-head',`translate(0, ${peekPose.headY.toFixed(2)}) rotate(${peekPose.headRot.toFixed(2)}, 160, 178)`)
 setT('rig-ear-l',`rotate(${(-peekPose.earDroop).toFixed(2)}, 118, 80)`)
 setT('rig-ear-r',`rotate(${(peekPose.earDroop).toFixed(2)}, 202, 80)`)
 setT('rig-arm-l',`rotate(${peekPose.armLRot.toFixed(2)}, 120, 194)`)
 setT('rig-arm-r',`rotate(${peekPose.armRRot.toFixed(2)}, 200, 194)`)
 setT('rig-tail',`rotate(${peekPose.tailRot.toFixed(2)}, 194, 236)`)
 const blink=expr==='happy'&&(t%3.6)>3.46
 const fKey=prefix+expr+'_'+blink
 if(fKey!==peekFaceKey){
  peekFaceKey=fKey
  const z2=byId('layer-z2')
  if(z2)z2.innerHTML=mascot.face(expr,blink,prefix)
 }
}
function startHallPeek(){
 stopHallPeek()
 const host=document.querySelector('#view .hallPeekRig')
 if(!host)return
 peekFaceKey=''
 if(!db.settings.motion){applyHallPeekFrame(host,1.8,true);return}
 peekLastTs=0
 const loop=ts=>{
  if(route!=='hall'||!host.isConnected){stopHallPeek();return}
  if(!peekLastTs)peekLastTs=ts
  const dt=Math.min(0.05,(ts-peekLastTs)/1000)
  peekLastTs=ts;peekTime+=dt
  applyHallPeekFrame(host,peekTime,false)
  peekRaf=requestAnimationFrame(loop)
 }
 applyHallPeekFrame(host,peekTime,true)
 peekRaf=requestAnimationFrame(loop)
}
function calcShiftMax(){
 const prof=typeof GuestTrafficEngine==='object'?GuestTrafficEngine.getTrafficProfile():{tier:1,maxGuests:4}
 const bReview=prof.tier>=3&&db.history.length>=3&&hallRating()>=4.7?1:0
 return prof.maxGuests+bReview
}
function playBellSfx(){
 if(!db.settings.sound||!window.AudioContext)return
 try{
  const ctx=new AudioContext(),now=ctx.currentTime
  ;[880,1318].forEach((freq,k)=>{
   const osc=ctx.createOscillator(),g=ctx.createGain()
   osc.type='triangle';osc.frequency.setValueAtTime(freq,now+k*.08)
   g.gain.setValueAtTime(.08,now+k*.08);g.gain.exponentialRampToValueAtTime(.001,now+k*.08+.32)
   osc.connect(g).connect(ctx.destination);osc.start(now+k*.08);osc.stop(now+k*.08+.34)
   if(k===1)osc.onended=()=>ctx.close()
  })
 }catch{}
}
function spawnHallGuest(preferVIP=false,allowWaiting=false){
 if(demo)return false
 const sh=ensureShift()
 if(sh.active&&sh.served+hallOrders().length>=sh.maxGuests)return false
 if(welcomeGuest())return true
 // A guest waits at the counter until the player accepts their dish, bounded by GuestTrafficEngine tier cap.
 const waiting=queue().filter(o=>o&&!o.place)
 const prof=typeof GuestTrafficEngine==='object'?GuestTrafficEngine.getTrafficProfile():{maxConcurrent:2,vipChance:0}
 const activeTotal=hallOrders().length+waiting.length
 if(waiting.length>=4||activeTotal>=prof.maxConcurrent||sh.served+activeTotal>=sh.maxGuests)return false
 const eligible=guests.filter(g=>!visitPending(g)&&db.unlockedCustomers.includes(g.id)&&!queue().some(o=>o?.guest===g.id))
 const available=eligible.filter(g=>freePlace({guest:g.id}))
 const pool=available.length||!allowWaiting||waiting.length?available:eligible
 if(!pool.length)return false
 const vips=pool.filter(g=>g.vip),regs=pool.filter(g=>!g.vip)
 const pick=(preferVIP||db.counter.lure)&&vips.length?pickOne(vips):(vips.length&&prof.vipChance>0&&Math.random()<prof.vipChance?pickOne(vips):pickOne(regs.length?regs:vips))
 let slot=queue().findIndex((o,i)=>!o&&(i===1)===pick.vip)
 if(slot<0)slot=queue().length
 assignOrder(slot,pick)
 return true
}
function welcomeGuest(){
 const sh=ensureShift(),id=db.welcome?.[0]
 if(!id||!sh.open||sh.welcomed||sh.served+hallOrders().length>=sh.maxGuests)return false
 const place=freePlace({guest:id})
 if(!place)return false
 const slot=queue()[1]?queue().length:1
 assignOrder(slot,guest(id))
 db.welcome.shift()
 sh.welcomed=true
 return true
}
function toggleRealShift(){
 if(demo)return
 const sh=ensureShift()
 if(!sh.open){
  if(!sh.active){
   db.shift={...makeShift((sh.number||0)+1),open:true,active:true,maxGuests:calcShiftMax()}
  }else{
   sh.open=true
   if(sh.served===0)sh.maxGuests=calcShiftMax()
  }
  // Keep opening cozy: at most 1 unseated guest greets the player when opening the door (never flood 2-4 at once!)
  const unseatedSlots=queue().map((o,i)=>o&&!o.place?i:-1).filter(i=>i>=0)
  for(const extraIdx of unseatedSlots.slice(1))queue()[extraIdx]=null
  db.shift.welcomed=false
  if(!welcomeGuest()&&!counterGuests().length)spawnHallGuest()
  refreshCounter()
  if(route!=='home')toast(`Đã mở cửa Ca #${db.shift.number} · Tối đa ${db.shift.maxGuests} khách!`)
  return
 }
 sh.open=false;stopHallTimer();save()
 if(!hallOrders().length){endRealShift();return}
 refreshCounter()
 toast(`Đã đóng cửa ngừng đón mới · Còn ${hallOrders().length} khách đang ngồi.`)
}
function ringBell(){
 if(demo)return
 playBellSfx()
 const sh=ensureShift()
 if(!sh.active){
  db.shift={...makeShift((sh.number||0)+1),open:true,active:true,maxGuests:calcShiftMax()}
 }else if(!sh.open){
  sh.welcomed=false
  sh.open=true
 }
 if(sh.served+hallOrders().length>=sh.maxGuests){
  toast('Đã đủ khách cho Ca này! Phục vụ nốt để Tổng kết Ca nhé.')
  return
 }
 if(welcomeGuest()||spawnHallGuest(true,true)){
  if(route==='home')refreshCounter()
  else{save();render(true)}
  toast('🔔 Có khách mới ở quầy!')
 }else{
  toast('Hãy kiểm tra khách đang chờ ở quầy.')
 }
}
let patienceInterval=null
function patienceInfo(o){
 if(!o)return null
 const max=o.patienceMax||orderPatienceMax(getDish(o.recipe),guest(o.guest))
 const left=typeof o.patienceLeft==='number'?o.patienceLeft:max
 const ratio=Math.max(0,Math.min(1,left/max))
 const tone=ratio>.5?'ok':ratio>.25?'warn':'crit'
 return {max,left:Math.ceil(left),ratio,tone}
}
function patienceRingHtml(o,slotIdx){
 if(!o||demo)return ''
 const pi=patienceInfo(o)
 const dash=(pi.ratio*62.83).toFixed(1)
 return `<span class="patClock ${pi.tone}" data-pat-slot="${slotIdx}" title="Thời gian chờ còn ${pi.left}s">
  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" class="patBg"/><circle cx="12" cy="12" r="10" class="patArc" stroke-dasharray="${dash} 62.83"/></svg>
  <em>${pi.left}</em>
 </span>`
}
function startPatienceTicker(){
 if(patienceInterval)return
 patienceInterval=setInterval(tickPatience,1000)
}
function activeRacingGuests(){
 if(demo||!ensureShift().active)return []
 return queue().filter(o=>o&&(o.place||ensureShift().open)).sort((a,b)=>(a.patienceLeft??999)-(b.patienceLeft??999))
}
function marketRaceHudHtml(floating=false){
 const list=activeRacingGuests()
 if(!list.length)return `<div id="raceHud" class="raceHud ${floating?'floating':''}" hidden></div>`
 const urgent=list[0],pi=patienceInfo(urgent),g=guest(urgent.guest),d=getDish(urgent.recipe)
 const extra=list.length>1?` (+${list.length-1})`:''
 return `<div id="raceHud" class="raceHud ${floating?'floating':''} ${pi.tone}">
  <div class="raceHudLeft">
   <span class="raceRunBadge">🏃 ${tr('Đua với khách!','Guest Waiting!')}</span>
   <b>${g.name}</b><small>${d?d.name:urgent.recipe}${extra}</small>
  </div>
  <div class="raceHudTime"><strong id="raceSec">${pi.left}s</strong><div class="raceBar"><i id="raceFill" style="width:${Math.round(pi.ratio*100)}%"></i></div></div>
 </div>`
}
function updateRaceHud(){
 const hud=$('raceHud')
 if(!hud)return
 const list=activeRacingGuests()
 if(!list.length){hud.hidden=true;return}
 hud.hidden=false
 const urgent=list[0],pi=patienceInfo(urgent),g=guest(urgent.guest),d=getDish(urgent.recipe)
 const extra=list.length>1?` (+${list.length-1})`:''
 hud.className=`raceHud ${hud.classList.contains('floating')?'floating':''} ${pi.tone}`
 hud.innerHTML=`<div class="raceHudLeft">
  <span class="raceRunBadge">🏃 ${tr('Đua với khách!','Guest Waiting!')}</span>
  <b>${g.name}</b><small>${d?d.name:urgent.recipe}${extra}</small>
 </div>
 <div class="raceHudTime"><strong id="raceSec">${pi.left}s</strong><div class="raceBar"><i id="raceFill" style="width:${Math.round(pi.ratio*100)}%"></i></div></div>`
}
function tickPatience(){
 const racingRoutes=['hall','orders','cook','river','market','fridge']
 if(demo||!ensureShift().active||!racingRoutes.includes(route))return
 if($('munDialog')?.open)return
 if(!$('shade').hidden&&route!=='river'&&route!=='market')return
 let expiredSlot=-1
 const q=queue(),activeCookIdx=route==='cook'?queue().indexOf(current()):-1
 for(let i=0;i<q.length;i++){
  const o=q[i]
  if(!o)continue
  if(typeof o.patienceMax!=='number'){
   o.patienceMax=orderPatienceMax(getDish(o.recipe),guest(o.guest))
   o.patienceLeft=o.patienceMax
  }
  // Tick for seated guests or guests waiting while doors are open (1.0x real-time while racing to market!)
  if(!o.place&&!ensureShift().open)continue
  const speed=(i===activeCookIdx)?0.5:1.0
  o.patienceLeft=Math.max(0,o.patienceLeft-speed)
  if(o.patienceLeft<=0&&expiredSlot<0){expiredSlot=i;continue}
  const el=document.querySelector(`[data-pat-slot="${i}"]`)
  if(el){
   const pi=patienceInfo(o)
   el.className=`patClock ${pi.tone}`
   const arc=el.querySelector('.patArc')
   if(arc)arc.setAttribute('stroke-dasharray',`${(pi.ratio*62.83).toFixed(1)} 62.83`)
   const em=el.querySelector('em')
   if(em)em.textContent=pi.left
  }
 }
 updateRaceHud()
 if(expiredSlot>=0){
  const res=declineOrder(expiredSlot,'timeout')
  if(res){
   toast(tr(`⏰ ${res.guest.name} chờ quá lâu nên bỏ đi! (${res.repLoss} Uy tín · Giảm tần suất khách)`,`⏰ ${res.guest.name} left after waiting too long! (${res.repLoss} Rep · Slower traffic)`))
   if(route==='river')updateRaceHud()
   else render(true)
  }
 }
}
function shiftPrepReport(){
 const keys=Object.keys(db.recipes||{}).filter(k=>getDish(k))
 const ready=[],missing=[],shortIngs={}
 for(const k of keys){
  const d=getDish(k)
  const lacks=Object.entries(d.req).filter(([sl,need])=>grams(sl)<need)
  if(!lacks.length)ready.push(d)
  else{
   missing.push({dish:d,lacks})
   lacks.forEach(([sl,need])=>{shortIngs[sl]=Math.max(shortIngs[sl]||0,need-grams(sl))})
  }
 }
 return {total:keys.length,ready,missing,shortIngs}
}
function goMarketForShiftMissing(){
 const rep=shiftPrepReport()
 marketTab='owned'
 Object.entries(rep.shortIngs).forEach(([sl,diff])=>{
  if(!isIngUnlocked(sl))ensureUnlockedIngredients().push(sl)
  const step=buyTiers(sl)[0],add=Math.ceil(diff/step)*step
  marketCart[sl]=Math.max(marketCart[sl]||0,add)
 })
 closeSheet();save()
 if(hasMarketPass())go('market')
 else openMarket3D()
}
function openShiftPrepCheck(){
 if(demo)return
 const sh=ensureShift()
 if(sh.open){toggleRealShift();return}
 const rep=shiftPrepReport(),ar=arrivalRate()
 const missHtml=rep.missing.length
  ? `<div class="prepMissList">${rep.missing.slice(0,5).map(m=>`<div class="prepRow"><span>⚠ <b>${m.dish.name}</b></span><small>${m.lacks.map(([sl,n])=>(items[sl]?.name||sl)+` (${grams(sl)}/${n}g)`).join(', ')}</small></div>`).join('')}</div>`
  : `<p class="prepAllOk">✅ ${tr('Tuyệt vời! Tủ lạnh đã đủ nguyên liệu cho toàn bộ thực đơn quán!','Awesome! Your Fridge has enough ingredients for your entire menu!')}</p>`
 show(tr(`Kiểm tra Tủ lạnh · Ca #${(sh.number||0)+1}`,`Pre-Shift Fridge Check · Shift #${(sh.number||0)+1}`),
  `<section class="card prepSummary">
   <div class="row"><span>📖 ${tr('Thực đơn trong Sách:','Menu Recipes:')} <b>${rep.total}</b></span><span>⭐ ${tr('Uy tín:','Rep:')} <b>${ar.rep}/100</b></span></div>
   <div class="row"><small>✅ ${tr('Đủ đồ nấu:','Ready:')} <b>${rep.ready.length}</b></small><small>⚠ ${tr('Thiếu đồ:','Short:')} <b>${rep.missing.length}</b></small><small>${ar.label}</small></div>
  </section>
  ${GuestTrafficEngine.attractionCardHtml()}
  ${missHtml}
  ${rep.missing.length?`<small class="prepRiskNote">🎲 ${tr('Lưu ý: Khách có thể gọi bất kỳ món nào trong Sách Công Thức. Mở cửa khi thiếu đồ sẽ có rủi ro mất Uy tín (-3 đến -8) & giảm tần suất khách nếu không nấu được!','Note: Guests can order any recipe in your Recipe Book. Opening short-stocked risks losing Reputation (-3 to -8) & slower traffic!')}</small>`:''}
  ${rep.missing.length?btn(tr('🛒 Đi Chợ nhập đủ đồ thiếu →','🛒 Buy Missing in Market →'),'goMarketForShiftMissing()','cta'):''}
  ${btn(rep.missing.length?tr('🎲 Đánh cược Mở cửa Ca ngay','🎲 Gamble & Open Shift Anyway'):tr(`🔔 Mở cửa Ca #${(sh.number||0)+1} ngay →`,`🔔 Open Shift #${(sh.number||0)+1} Now →`),'closeSheet();toggleRealShift()',rep.missing.length?'line':'cta')}
  ${btn(tr('Để sau','Later'),'closeSheet()','line')}`)
}
function handleDeclineOrder(slotIdx){
 const o=queue()[slotIdx]
 if(!o)return
 const res=declineOrder(slotIdx,'decline')
 if(!res)return
 toast(tr(`❌ Đã từ chối ${res.guest.name} (${res.repLoss} Uy tín${res.wasSeated?' · Giảm tần suất khách':''})`,`❌ Declined ${res.guest.name} (${res.repLoss} Rep${res.wasSeated?' · Slower traffic':''})`))
 render(true)
}
function scheduleHallArrival(){
 stopHallTimer()
 if(!['hall','home','orders'].includes(route))return
 if(route==='hall')startHallPeek()
 if(demo)return
 const sh=ensureShift()
 if(!sh.active)return
 if(sh.rush&&!sh.rushAnnounced){
  sh.rushAnnounced=true;save()
  toast('✨ Giờ ăn đông khách! Toàn bộ đơn +20% Tip Cá!')
  if(sh.open){
   hallTimer=setTimeout(()=>{
    if(!$('shade').hidden||$('munDialog')?.open){scheduleHallArrival();return}
    if(['hall','home','orders'].includes(route)&&!demo&&ensureShift().open&&spawnHallGuest())refreshCounter()
   },180)
   return
  }
 }
 if(!sh.open)return
 const seated=hallOrders().length
 const waitingCount=queue().filter(o=>o&&!o.place).length
 const prof=typeof GuestTrafficEngine==='object'?GuestTrafficEngine.getTrafficProfile():{maxConcurrent:2}
 if(sh.served+seated>=sh.maxGuests)return
 if(seated+waitingCount>=prof.maxConcurrent)return
 const empty=hallTotalSeats()-seated
 if(empty<=0)return
 const delayMs=typeof GuestTrafficEngine==='object'?GuestTrafficEngine.computeNextArrivalMs(sh):26000
 hallTimer=setTimeout(()=>{
  if(!['hall','home','orders'].includes(route)||demo||!ensureShift().open)return
  if(!$('shade').hidden||$('munDialog')?.open){scheduleHallArrival();return}
  if(spawnHallGuest(false,true))refreshCounter()
 },delayMs)
}
function endRealShift(){
 if(munPending())return munOpen()
 stopHallTimer()
 const sh=ensureShift()
 const snap={number:sh.number||1,served:sh.served,maxGuests:sh.maxGuests,perfect:sh.perfect,fish:sh.fish,bell:sh.bell,xp:sh.xp,reviews:sh.reviews.slice(0,3)}
 db.shift=makeShift(snap.number)
 munEnd(snap)
 if(munPending()){save();render(true);return}
 if(route==='home'&&!document.querySelector('.shiftToggle'))render(true)
 else refreshCounter()
 const r=hallRating()||5.0
 const revHtml=snap.reviews.length?snap.reviews.map(rv=>`<div class="revItem"><b>${rv.guest}</b> <span class="revStars">${rv.grade===2?'★★★★★':rv.grade===1?'★★★★☆':'★★☆☆☆'}</span><small>${rv.dish}</small></div>`).join(''):'<small>Chưa có đánh giá trong ca này.</small>'
 show(`Tổng kết Ca #${snap.number}`,`
  <div class="shiftGrid">
   <div><small>Phục vụ</small><b>${snap.served} / ${snap.maxGuests}</b></div>
   <div><small>Hoàn hảo</small><b>${snap.perfect} món</b></div>
   <div><small>Doanh thu</small><b>${ico('fish',15)} +${snap.fish}</b></div>
   <div><small>Thưởng thêm</small><b>${ico('bell',15)} +${snap.bell} · +${snap.xp} EXP</b></div>
  </div>
  <section class="card reviewCard">
   <div class="row"><b>${ico('star',16)} MèoReview · ${r.toFixed(1)} ★</b><small>${r>=4.5?'Quán Hot (+25% tốc độ)':''}</small></div>
   ${r>=4.5&&db.history.length>=3?`<div class="hotStamp">${uiSvg('stamp_hot')}</div>`:''}
   <div class="revList">${revHtml}</div>
  </section>
  ${munButton()}
  ${btn('Mở Ca mới ngay','closeSheet();toggleRealShift()','cta')}
  ${btn('Về Gian Bếp',"closeSheet();go('home')",'line')}
 `)
}
function freePlace(o){
 const levels=hallTables()
 for(let i=0;i<6;i++){
   if(specialTable(i)!==guest(o.guest).vip)continue
   for(let j=0;j<tableSize(levels[i]);j++){
     if(!hallOrders().some(a=>a.place[0]===i&&a.place[1]===j))return [i,j]
   }
 }
}
function admit(o){
 if(!o||o.place)return
 const sh=ensureShift()
 if(!demo&&sh.active&&sh.served+hallOrders().length>=sh.maxGuests)return toast(tr('Ca đã đủ khách','Shift full'))
 const place=freePlace(o)
 if(!place)return toast(tr('Hết bàn phù hợp. Hãy phục vụ khách hoặc mở thêm bàn.','No suitable table available.'))
 if(!demo&&!sh.active)db.shift={...makeShift(sh.number+1),open:true,active:true,maxGuests:calcShiftMax()}
 o.place=place
 arriving=focusedDiner=o
 if(demo){
  demo.seated.push(o)
  removeDemoGuest()
 }else{
  seatIndex=queue().indexOf(o)
  if(route==='home'){
   // Cozy pacing: do NOT instantly shove another guest to the counter right after accepting!
   // GuestTrafficEngine's scheduleHallArrival() will bring the next guest gently after 26-34s (Lv 1).
   refreshCounter()
  }else go('home')
 }
 toast(tr(`Đã nhận món · Bàn ${place[0]+1}`,`Order accepted · Table ${place[0]+1}`))
}
function hallNext(){
 if(demo)return go('home')
 let n=queue().findIndex(o=>o&&!o.place&&freePlace(o))
 if(n<0){
   const g=guests.find(a=>!visitPending(a)&&db.unlockedCustomers.includes(a.id)&&!queue().some(o=>o?.guest===a.id)&&freePlace({guest:a.id}))
   if(g){
     n=queue().findIndex((o,i)=>!o&&(i===1)===g.vip)
     if(n<0)n=queue().length
     assignOrder(n,g)
   }
 }
 if(n>=0){seatIndex=n;go('orders')}
 else go('home')
}
function pickSeat(i){
 const target=hallOrders()[i]
 if(!demo&&target&&focusedDiner===target){
  seatIndex=queue().indexOf(target)
  go('cook')
  return
 }
 focusedDiner=target
 if(!demo)seatIndex=queue().indexOf(focusedDiner)
 render(true)
}
function trialResponse(value){
 if(!demo||!demo.seated.includes(focusedDiner))return
 focusedDiner.reaction=value
 render(true)
}
function clearTrial(){
 if(!demo||!demo.seated.includes(focusedDiner))return
 demo[focusedDiner.reaction?'happy':'sad']++
 demo.seated.splice(demo.seated.indexOf(focusedDiner),1)
 focusedDiner=null
 if(!demo.seated.length)go('home')
 else render(true)
}
function hallRating(){
 const recent=db.history.slice(0,20)
 return recent.length?recent.reduce((n,h)=>n+[1,4,5][h.grade],0)/recent.length:0
}
function tableOffer(i){
 const tier=hallTables()[i]
 if(demo){
   demo.tables[i]=Math.min(3,tier+1)
   return render(true)
 }
 const min=[1,1,1,6,1,16][i]
 const locked=!tier&&(level()<min?'Cần đầu bếp Lv '+min:i===4&&!(hallRating()>=4.3)?'Cần 4,3 ★ · Điểm tạm tính '+hallRating().toFixed(1)+' ★':'')
 const prices=tier===3?[]:tier===2?[1200,12]:tier===1?[500]:[[0],[0],[400],[800],[1500,15],[0,25]][i]
 show('Bàn '+(i+1)+(specialTable(i)?' · VIP':''),panel(['Mở bàn vuông · 1 chỗ','Nâng lên bàn đôi · 2 chỗ','Nâng lên bàn tròn · 4 chỗ','Bàn gia đình · 4 chỗ'][tier])+
 (locked||prices.map((n,k)=>n?btn((tier?'Nâng cấp':'Mở bàn')+' · '+n+(k?' Chuông':' Cá'),`buyTable(${i},${tier},${n},'${k?'bell':'fish'}')`,'cta'):'').join('')))
}
function buyTable(i,tier,n,coin){
 if(demo||hallTables()[i]!==tier||!pay(n,coin))return
 db.counter.tables=hallTables()
 db.counter.tables[i]++
 render(true)
}
function hallTable(t,i,list){
 const vip=specialTable(i)
 const x=i%2?74:26,y=36+Math.floor(i/2)*23
 const style=`left:${x}%;top:${y}%`
 if(!t)return `<button class="futureTable" style="${style}" onclick="tableOffer(${i})">${uiSvg('blueprint_table','bpTable')}<b>＋ Bàn ${i+1}</b><span>${demo?'Mở thử':['','','400 Cá','Lv 6','4,3 ★','VIP · Lv 16'][i]}</span></button>`
 const seats=[[],[[0,-32]],[[-21,-32],[21,-32]],[[0,-35],[-35,-10],[35,-10],[0,17]]][t]
 const diners=seats.map(([dx,dy],j)=>{
   const idx=list.findIndex(a=>a.place[0]===i&&a.place[1]===j)
   const o=list[idx],front=j===3
   const position=`left:${50+dx}%;top:${50+dy}%;--walkX:${50-x-dx*.42}cqw;--walkY:${(94-y)*1.33-dy*.266}cqw`
   if(!o)return `<i class="hallChair" style="${position}"></i>`
   const g=guest(o.guest),dish=getDish(o.recipe),qSlot=queue().indexOf(o)
   return `<button aria-label="${g.name} · ${dish.name}" onclick="pickSeat(${idx})" class="hallGuest seat${j} ${front?'near':''} ${o===focusedDiner?'picked':''} ${o===arriving?'entering':''}" style="${position}">
    ${patienceRingHtml(o,qSlot)}${icon(o.guest,72,front)}<span>${o.reaction==null?dishImg(o.recipe,28,'miniDish'):o.reaction?'♥':'…'}</span></button>`
 })
 return `<div class="hallTable tier${t} ${vip?'goldRug':''}" style="${style}">
 ${diners.join('')}
 <div class="hallLegs"></div><button class="tableTop" onclick="tableOffer(${i})" aria-label="Bàn ${i+1}"><b>${vip?ico('crown_vip',15)+' ':''}${i+1}</b></button></div>`
}
function hallDecorSvg(look,isOpen){
 const lamp=look.hall_lamp||'hall_lamp_1',plant=look.hall_plant||'hall_plant_1',rug=look.hall_rug||'hall_rug_1'
 const glow=isOpen?'<circle cx="52" cy="54" r="24" fill="#ffe89c" opacity=".32"/><circle cx="308" cy="54" r="24" fill="#ffe89c" opacity=".32"/>':''
 const lights=lamp==='hall_lamp_2'
  ?[4,208].map(x=>`<g transform="translate(${x} -12) scale(1.23 .88)">${decorArt(lamp)}</g>`).join('')
  :[52,308].map(x=>`<path d="M${x} 0V23" stroke="#513221" stroke-width="2"/><g transform="translate(${x-34.2} 22) scale(.57)">${decorArt(lamp)}</g>`).join('')
 return `<svg class="hallDecorLayer" viewBox="0 0 360 487" aria-hidden="true">
  ${glow}${lights}
  <g transform="translate(14 78)" stroke="#513221" stroke-width="2">
   <rect x="0" y="0" width="44" height="30" rx="5" fill="#4f3b2f"/><rect x="4" y="4" width="36" height="22" rx="3" fill="#2f4d3a"/>
   <text x="22" y="18" text-anchor="middle" font-size="9" font-weight="800" fill="${isOpen?'#ffe48f':'#d9c8b4'}" stroke="none">${isOpen?'OPEN':'MENU'}</text>
  </g>
  <g transform="translate(290 80) scale(.6)">${decorArt(plant)}</g>
  <g transform="translate(-2 401) scale(.6)">${decorArt(plant)}</g>
  <g transform="translate(120 408) scale(1 .62)">${decorArt(rug)}</g>
 </svg>`
}
function hall(){
 const list=hallOrders(),tables=hallTables()
 if(!list.includes(focusedDiner))focusedDiner=list.find(o=>!demo&&o===current())||list[0]
 const o=focusedDiner
 if(o&&!demo)seatIndex=queue().indexOf(o)
 const room=tables.map((t,i)=>hallTable(t,i,list)).join('')
 arriving=null
 const action=!o?'':!demo?link(o.prep?.stage===2?tr('🍲 Nấu tiếp ở Nồi →','🍲 Continue at Pot →'):tr('🔪 Vào bếp Cắt & Nấu →','🔪 Cook in Kitchen →'),'cook','on cookCtaPulse'):o.reaction===null?
 btn(tr('🔪 Vào bếp nấu →','🔪 Cook Now →'),'cookDemoOrder(focusedDiner)','on cookCtaPulse')+btn('Hài lòng','trialResponse(true)')+btn('Chưa hài lòng','trialResponse(false)'):btn('Dọn bàn','clearTrial()','on')
 const sh=ensureShift(),totalCap=hallTotalSeats(),bt=beautyTier(),ar=arrivalRate()
 const shiftBar=demo?'':`<div class="hallShiftBar">
  ${munButton()}
  ${btn(sh.open?`Đang mở · ${sh.served}/${sh.maxGuests}`:sh.active?'Mở lại Ca':'Mở cửa Ca','toggleRealShift()',sh.open?'shiftOpen':'shiftClosed')}
  ${!sh.open?btn(tr('📋 Kiểm kho','📋 Check Stock'),'openShiftPrepCheck()','chip'):''}
  ${btn(`${ico('bell',15)} Mời khách`,'ringBell()','bellBtn')}
  ${btn(tr('🎨 Trang trí Sảnh','🎨 Decorate Hall'),'openHallDecor()','chip')}
  ${sh.active&&(!sh.open||sh.served>=sh.maxGuests)?btn('Tổng kết Ca','endRealShift()','chip'):''}
 </div>${sh.active&&sh.rush?`<div class="rushBanner">✨ Giờ ăn đông khách! Toàn bộ đơn nhận <b>+20% Tip Cá</b></div>`:''}`
 const peekCatHtml=mascot('chef',104,{outfit:db.look.outfit,headwear:db.look.headwear,prop:null,expr:'happy',noShadow:true,cls:'hallPeekRig'})
 const hallSky=weatherSkies[currentWeather().id]||weatherSkies.sunny
 const passBg=uiSvg('hall_pass_window','passArt').replaceAll('__HALL_SKY__',hallSky)
 const themeCls=`hallTheme_${db.look.floor||'floor-1'} hallWall_${db.look.wall||'wall-1'} hallTbl_${db.look.table||'table-1'} hallChr_${db.look.chair||'chair-1'}`
 const oSlot=o&&!demo?queue().indexOf(o):-1
 const infoBar=`<section class="hallInfo ${o?'hasOrder':''}">${o?`<div class="hallDish">${dishImg(o.recipe,44)}<div><small>${tr('Bàn','Table')} ${o.place[0]+1} · ${guest(o.guest).name} · <em>${o.prep?.stage===2?tr('Đang nêm ở nồi','Seasoning at pot'):tr('Đang chờ nấu','Waiting to cook')}</em></small><b>${getDish(o.recipe).name}</b></div>${oSlot>=0?patienceRingHtml(o,oSlot):''}</div>`:`<b>${esc(chefDialogue('hall'))}</b>`}
 <div class="hallButtons">${action}${o&&!demo?btn(tr('❌ Từ chối','❌ Decline'),`handleDeclineOrder(${oSlot})`):''}${btn(demo?'Quầy · '+demo.line.length+' khách':guests.some(g=>!visitPending(g)&&db.unlockedCustomers.includes(g.id)&&!list.some(a=>a.guest===g.id)&&freePlace({guest:g.id}))?tr('Đón khách','Seat Guest'):tr('Về quầy','Counter'),'hallNext()')}</div></section>`
 return head('Sảnh quán',btn('Về bếp',"go('home')",'chip'))+shiftBar+infoBar+
 `<div class="beautyBanner"><span>✨ <b>${bt.name}</b> (+${Math.round(bt.tipChance*100)}% Tip)</span><small>⭐ ${tr('Uy tín','Rep')} <b>${ar.rep}</b> · ${ar.label}</small></div>`+
 `<div class="hallScene ${themeCls}">${hallDecorSvg(db.look,sh.open)}<div class="passWindow">${passBg}<div class="passCatClip">${peekCatHtml}</div>${uiSvg('hall_pass_counter','passFg')}${demo?'<b class="passTip">THỬ</b>':btn('+'+tips()*6+' Cá','collect()','passTip')}</div>
 <div class="hallStats"><b>${demo?'Ca thử':ico('fish',15)+' '+db.currencies.fish+'　'+ico('bell',15)+' '+db.currencies.bell}</b><b>${list.length} / ${totalCap} chỗ</b></div>
 <div class="hallDoor"></div>${room}</div>${demo?'':GuestTrafficEngine.attractionCardHtml()+meoReviewPanel()}`
}
