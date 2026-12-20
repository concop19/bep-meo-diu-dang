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
function playBellSfx(){
 AudioEngine?.play('sfx_counter_invite_bell',{volume:0.85})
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
 if(!o||demo||finishingOrder(o))return ''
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
 return queue().filter(o=>o&&!finishingOrder(o)&&(o.place||ensureShift().open)).sort((a,b)=>(a.patienceLeft??999)-(b.patienceLeft??999))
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
 const sh=ensureShift()
 if(document.hidden||demo||!sh.active||$('munDialog')?.open)return
 const changed=advanceShift(1)
 paintMeals()
 paintShiftHud()
 if(changed&&$('shade').hidden){
  if(route==='home')refreshCounter()
  if(route==='orders'||route==='hall')render(true)
 }
 if(sh.elapsed%5===0)save()
 const expired=[]
 const q=queue(),activeCookIdx=route==='cook'?queue().indexOf(current()):-1
 for(let i=0;i<q.length;i++){
  const o=q[i]
  if(!o)continue
  if(typeof o.patienceMax!=='number'){
   o.patienceMax=orderPatienceMax(getDish(o.recipe),guest(o.guest))
   o.patienceLeft=o.patienceMax
  }
  if(finishingOrder(o)){
   if(i===activeCookIdx)paintDishWait(o)
   continue
  }

  const speed=(i===activeCookIdx&&readyToCook(o)&&o.prep)?0.5:1.0
  o.patienceLeft=Math.max(0,o.patienceLeft-speed)
  if(o.patienceLeft<=0){expired.push(i);continue}
  if(i===activeCookIdx)paintDishWait(o)
  const countdown=$('shiftCards')?.querySelector('[data-wait="'+i+'"]')
  if(countdown)countdown.textContent=Math.ceil(o.patienceLeft)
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
 if($('shiftCards')&&changed){
  if(shiftFinished())render(true)
  else shiftPanel()
 }
 updateRaceHud()
 for(const expiredSlot of expired){
  const res=declineOrder(expiredSlot,'timeout')
  if(res){
   toast(tr(`⏰ ${res.guest.name} chờ quá lâu nên bỏ đi! (${res.repLoss} Uy tín · Giảm tần suất khách)`,`⏰ ${res.guest.name} left after waiting too long! (${res.repLoss} Rep · Slower traffic)`))
   if(route==='river')updateRaceHud()
   else if(route!=='cook'||expiredSlot===activeCookIdx)render(true)
   else if($('shiftCards')&&!shiftFinished())shiftPanel()
  }
 }
 if(expired.length)syncCookPeek()
 if(route==='home'&&$('kitchen')?.dataset.ready){
  const waits=windowGuests().map(counterWait)
  if(waits.length)$('kitchen').contentWindow.postMessage({counterWaits:waits},'*')
 }
}
function shiftPrepReport(){
 const keys=draftMenu.filter(k=>getDish(k))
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
  if(!isIngUnlocked(sl)){marketTab='unlock';return}
  const step=buyTiers(sl)[0],add=Math.ceil(diff/step)*step
  marketCart[sl]=Math.max(marketCart[sl]||0,add)
 })
 closeSheet();save()
 if(hasMarketPass())go('market')
 else openMarket3D()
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
 if(route==='hall')startHallPeek()
}
function endRealShift(){
 if(!shiftFinished())return
 if(munPending())return munOpen()
 stopHallTimer()
 const sh=ensureShift()
 const snap={number:sh.number||1,served:sh.served,maxGuests:sh.maxGuests,perfect:sh.perfect,fish:sh.fish,bell:sh.bell,xp:sh.xp,reviews:sh.reviews.slice(0,3)}
 logTestShift(sh)
 if(snap.served&&db.completedShifts<2)db.slowStart=(db.slowStart||0)+Math.max(0,sh.shown-sh.served)
 if(snap.served){
  db.wash=newWash(sh.bowls??snap.served,sh.usedTables)
  settleRotation(sh)
  db.completedShifts=(db.completedShifts||0)+1
  Object.assign(db,rollWeather(db))
 }
 db.shift=makeShift(snap.number)
 focusedDiner=null;seatIndex=0
 munEnd(snap)
 save()
 if(munPending()){save();render(true);return}
 render(true)
 const r=hallRating()||5.0
 const revHtml=snap.reviews.length?snap.reviews.map(rv=>`<div class="revItem"><b>${rv.guest}</b> <span class="revStars">${rv.grade===2?'★★★★★':rv.grade===1?'★★★★☆':'★★☆☆☆'}</span><small>${rv.dish}</small></div>`).join(''):'<small>Chưa có đánh giá trong ca này.</small>'
 show(`Tổng kết Ca #${snap.number}`,`
  ${sh.relief?`<div class="reliefCard">${reliefText()}</div>`:''}
  ${sh.varietyPrize?`<div class="rankNote">🌿 ${tr('Thưởng đa dạng','Variety bonus')} +${sh.varietyPrize} 🐟</div>`:''}
  <div class="shiftGrid">
   <div><small>Phục vụ</small><b>${snap.served} / ${snap.maxGuests}</b></div>
   <div><small>Hoàn hảo</small><b>${snap.perfect} món</b></div>
   <div><small>Doanh thu</small><b>${ico('fish',15)} +${snap.fish}</b></div>
   <div><small>Thưởng thêm</small><b>${ico('bell',15)} +${snap.bell} · +${snap.xp} EXP</b></div>
  </div>
  ${snap.served?`<div class="rankNote"><b>${currentWeather().icon} ${tr('Ca tới','Next shift')} · ${currentWeather().name}</b><div>${nextRankText(dinerTier())}</div></div>`:''}
  <section class="card reviewCard">
   <div class="row"><b>${ico('star',16)} MèoReview · ${r.toFixed(1)} ★</b><small>${r>=4.5?'Quán Hot (+25% tốc độ)':''}</small></div>
   ${r>=4.5&&db.history.length>=3?`<div class="hotStamp">${uiSvg('stamp_hot')}</div>`:''}
   <div class="revList">${revHtml}</div>
  </section>
  ${munButton()}
  ${db.completedShifts===2&&db.slowStart>=2&&!db.settings.assist?panel(tr('Có khách đã bỏ về. Bật sơ chế nhanh và thêm 15 giây chờ từ ca 3?','Some guests left. Enable quick prep and 15 extra seconds from shift 3?')+btn(tr('Bật trợ giúp','Enable assist'),'db.settings.assist=true;save();this.disabled=true;this.textContent="✓"','chip')):''}
  ${db.playtest?.shifts.length===5?btn(tr('Tải kết quả 5 ca','Download five shifts'),'downloadTest()','chip'):''}
  ${db.wash?btn(tr('Dọn quán','Clean up'),'openWash()','cta'):btn('Mở Ca mới ngay','closeSheet();toggleRealShift()','cta')}
  ${btn('Về Gian Bếp',"closeSheet();go('home')",'line')}
 `)
}
function freePlace(o){
 if(o.takeaway)return
 const levels=hallTables()
 for(let i=0;i<6;i++){
   if(specialTable(i)!==guest(o.guest).vip)continue
   for(let j=0;j<tableSize(levels[i]);j++){
     if(![...hallOrders(),...(demo?[]:ensureShift().eating||[])].some(a=>a.place[0]===i&&a.place[1]===j))return [i,j]
   }
 }
}
function admit(o){
 if(!o||o.place||o.takeaway)return
 const sh=ensureShift()
 if(!demo&&sh.active&&sh.served+hallOrders().length>=sh.maxGuests)return toast(tr('Ca đã đủ khách','Shift full'))
 const place=freePlace(o)
 if(!place)return toast(tr('Hết bàn phù hợp. Hãy phục vụ khách hoặc mở thêm bàn.','No suitable table available.'))
 if(!demo&&!sh.active)return openShiftPrepCheck()
 if(!demo){
  o.outside=false
  if(!finishingOrder(o))o.patienceLeft=o.patienceMax=orderPatienceMax()
 }
 o.place=place
 arriving=focusedDiner=o
 AudioEngine?.play('sfx_order_accept_slip',{volume:0.82})
 if(demo){
  demo.seated.push(o)
  removeDemoGuest()
 }else{
  if(route==='cook'){save();closeSheet();paintShiftHud();return}
  seatIndex=queue().indexOf(o)
  if(route==='home'){
   refreshCounter()
  }else go('home')
 }
 toast(tr(`Đã nhận món · Bàn ${place[0]+1}`,`Order accepted · Table ${place[0]+1}`))
}
function hallNext(){
 if(demo)return go('home')
 let n=queue().findIndex(o=>o&&!o.place&&freePlace(o))
 if(n<0)return ensureShift().active?shiftPanel():openShiftPrepCheck()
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
 if(!tier&&specialTable(i)&&!db.counter.tables[1])return toast(tr('Mở khi có khách VIP','Unlock with a VIP'))
 const price=seatOffer(i)
 const locked=price?'':tr('Đã đạt giới hạn chỗ ngồi','Seat limit reached')
 const prices=price?[price]:[]
 show('Bàn '+(i+1)+(specialTable(i)?' · VIP':''),panel(['Mở bàn vuông · 1 chỗ','Nâng lên bàn đôi · 2 chỗ','Nâng lên bàn tròn · 4 chỗ','Bàn gia đình · 4 chỗ'][tier])+
 (locked||prices.map((n,k)=>n?btn((tier?'Nâng cấp':'Mở bàn')+' · '+n+(k?' Chuông':' Cá'),`buyTable(${i},${tier},${n},'${k?'bell':'fish'}')`,'cta'):'').join('')))
}
function seatOffer(i){
 const tables=hallTables()
 const seats=tables.reduce((s,t,j)=>s+(specialTable(j)?0:tableSize(t)),0)
 if(specialTable(i)||tables[i]>=2||![0,1].includes(tables[i]))return 0
 return BALANCE.seatPrices[seats-4]||0
}
function buyTable(i,tier,n,coin){
 if(demo||!n||n!==seatOffer(i)||coin!=='fish'||!canUpgrade()||hallTables()[i]!==tier||!pay(n,coin))return
 db.counter.tables=hallTables()
 db.counter.tables[i]++
 render(true)
}
function hallTable(t,i,list){
 const vip=specialTable(i)
 const x=i%2?74:26,y=36+Math.floor(i/2)*23
 const style=`left:${x}%;top:${y}%`
 if(!t)return `<button class="futureTable" style="${style}" onclick="tableOffer(${i})">${uiSvg('blueprint_table','bpTable')}<b>＋ Bàn ${i+1}</b><span>${demo?'Mở thử':['','VIP','','＋','4,3 ★','VIP · Lv 16'][i]}</span></button>`
 const seats=[[],[[0,-32]],[[-21,-32],[21,-32]],[[0,-35],[-35,-10],[35,-10],[0,17]]][t]
 const diners=seats.map(([dx,dy],j)=>{
   const idx=list.findIndex(a=>a.place[0]===i&&a.place[1]===j)
   const o=list[idx],front=j===3
   const position=`left:${50+dx}%;top:${50+dy}%;--walkX:${50-x-dx*.42}cqw;--walkY:${(94-y)*1.33-dy*.266}cqw`
   const seated=!demo&&ensureShift().eating?.find(x=>x.place[0]===i&&x.place[1]===j)
   if(seated)return diningSeat(seated,j,position,front)
   if(!o)return `<i class="hallChair" style="${position}"></i>`
   const g=guest(o.guest),dish=getDish(o.recipe),qSlot=queue().indexOf(o)
   return `<button aria-label="${g.name} · ${dish.name}" onclick="pickSeat(${idx})" class="hallGuest seat${j} ${front?'near':''} ${o===focusedDiner?'picked':''} ${o===arriving?'entering':''}" style="${position}">
    ${patienceRingHtml(o,qSlot)}${icon(o.guest,72,front,o.fur)}<span>${o.reaction==null?dishImg(o.recipe,28,'miniDish'):o.reaction?'♥':'…'}</span></button>`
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
  ${btn(sh.open?`Đang mở · ${sh.served}/${sh.maxGuests}`:sh.active?'Đã đóng cửa':'Mở cửa Ca','toggleRealShift()',sh.open?'shiftOpen':'shiftClosed')}
  ${!sh.open?btn(tr('📋 Kiểm kho','📋 Check Stock'),'openShiftPrepCheck()','chip'):''}
  ${sh.open?btn(`${ico('bell',15)} Mời khách`,'ringBell()','bellBtn'):''}
  ${btn(tr('🎨 Trang trí Sảnh','🎨 Decorate Hall'),'openHallDecor()','chip')}
  ${shiftFinished()?btn('Tổng kết Ca','endRealShift()','chip'):''}
 </div>${sh.active&&sh.rush?`<div class="rushBanner">✨ Giờ ăn đông khách! Toàn bộ đơn nhận <b>+20% Tip Cá</b></div>`:''}`
 const peekCatHtml=mascot('chef',104,{outfit:db.look.outfit,headwear:db.look.headwear,prop:null,expr:'happy',noShadow:true,cls:'hallPeekRig'})
 const hallSky=weatherSkies[currentWeather().id]||weatherSkies.sunny
 const special=db.signature&&db.menu?.includes(db.signature)&&getDish(db.signature)
 const passBg=uiSvg('hall_pass_window','passArt').replaceAll('__HALL_SKY__',hallSky)
 const themeCls=`hallTheme_${db.look.floor||'floor-1'} hallWall_${db.look.wall||'wall-1'} hallTbl_${db.look.table||'table-1'} hallChr_${db.look.chair||'chair-1'}`
 const oSlot=o&&!demo?queue().indexOf(o):-1
 const infoBar=`<section class="hallInfo ${o?'hasOrder':''}">${o?`<div class="hallDish">${dishImg(o.recipe,44)}<div><small>${tr('Bàn','Table')} ${o.place[0]+1} · ${guest(o.guest).name} · <em>${o.prep?.stage===2?tr('Đang nêm ở nồi','Seasoning at pot'):tr('Đang chờ nấu','Waiting to cook')}</em></small><b>${getDish(o.recipe).name}</b></div>${oSlot>=0?patienceRingHtml(o,oSlot):''}</div>`:`<b>${esc(chefDialogue('hall'))}</b>`}
 <div class="hallButtons">${action}${o&&!demo&&!o.group?btn(tr('❌ Từ chối','❌ Decline'),`handleDeclineOrder(${oSlot})`):''}${btn(demo?'Quầy · '+demo.line.length+' khách':guests.some(g=>!visitPending(g)&&db.unlockedCustomers.includes(g.id)&&!list.some(a=>a.guest===g.id)&&freePlace({guest:g.id}))?tr('Đón khách','Seat Guest'):tr('Về quầy','Counter'),'hallNext()')}</div></section>`
 return head('Sảnh quán',btn('Về bếp',"go('home')",'chip'))+shiftBar+infoBar+
 `<div class="beautyBanner"><span>✨ <b>${bt.name}</b> (+${Math.round(bt.tipChance*100)}% Tip)</span><small>⭐ ${tr('Uy tín','Rep')} <b>${ar.rep}</b> · ${ar.label}</small></div>`+
 `${special&&signatureDish(special)?`<div class="signatureSign">👑 ${tr('Món Tủ','Signature')} · ${esc(special.name)} · +15%</div>`:''}<div class="hallScene ${themeCls}">${hallDecorSvg(db.look,sh.open)}<div class="passWindow">${passBg}<div class="passCatClip">${peekCatHtml}</div>${uiSvg('hall_pass_counter','passFg')}${demo?'<b class="passTip">THỬ</b>':btn('+'+tips()*6+' Cá','collect()','passTip')}</div>
 <div class="hallStats"><b>${demo?'Ca thử':ico('fish',15)+' '+db.currencies.fish+'　'+ico('bell',15)+' '+db.currencies.bell}</b><b>${list.length+(demo?0:sh.eating?.length||0)} / ${totalCap} chỗ</b></div>
 <div class="hallDoor"></div>${room}</div>${demo?'':GuestTrafficEngine.attractionCardHtml()+meoReviewPanel()}`
}
