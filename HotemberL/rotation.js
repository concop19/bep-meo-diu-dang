function creditedGuests(){return Math.max(0,db.served-(db.reliefServed||0))}
function migrateMenuProgress(){
 // Only successful orders in the retained ledger can be reconstructed on older saves.
 if(!Array.isArray(db.servedTypes)){
  const prior=rankStats()
  let i=db.rankFloor
  while(i<4&&rankGoals(i+1).slice(0,3).every((goal,j)=>prior[j]>=goal))i++
  db.rankFloor=i
  db.servedTypes=[...new Set((db.history||[]).filter(o=>o.grade>0&&getDish(o.recipe)).flatMap(o=>targetSlots(getDish(o.recipe))))]
 }
 db.reliefServed??=0
}
function rankStats(){
 const types=new Set((db.unlockedIngredients||[]).filter(id=>items[id]?.price))
 const recipes=Object.keys(db.recipes).filter(k=>!academyMeals.has(k)&&getDish(k)&&targetSlots(getDish(k)).every(id=>types.has(id)))
 return [creditedGuests(),recipes.length,types.size,db.servedTypes?.length||0]
}
function rankGoals(i){
 return [BALANCE.thresholds[i],BALANCE.recipeGoals[i],BALANCE.typeGoals[i],BALANCE.servedTypeGoals[i]]
}
function dinerTier(){
 let i=db.rankFloor||0
 if(i===4||creditedGuests()<BALANCE.thresholds[i+1])return i
 const stats=rankStats()
 while(i<4&&rankGoals(i+1).every((goal,j)=>stats[j]>=goal))i++
 return i
}
function nextRankText(i){
 if(i===4)return tr('Đã đạt hạng cao nhất','Top tier')
 const stats=rankStats(),labels=[tr('khách','guests'),tr('món đủ loại','usable dishes'),tr('loại đã mở','unlocked types'),tr('loại đã bán','served types')]
 return tr('Lên hạng ','Next rank ')+(i+2)+' · '+rankGoals(i+1).map((n,j)=>Math.min(n,stats[j])+'/'+n+' '+labels[j]).join(' · ')
}
// Store only recent sales. One counter increment per dish per settled, nonempty shift.
function tasteCycle(k){
 const d=getDish(k),stars=dishStars(d)
 const [run=0,off=0]=db.rotation?.[k]||[]
 const exempt=academyMeals.has(k)||signatureDish(d)
 const fresh=BALANCE.freshShifts[stars-1],rest=BALANCE.restShifts[stars-1]
 const stage=exempt?0:Math.max(0,run-fresh+1)
 const wait=stage>BALANCE.repeatWeight.length?Math.max(0,rest-off):0
 const weight=stage?(BALANCE.repeatWeight[stage-1]??0):100
 const price=stage?(BALANCE.repeatPrice[stage-1]??BALANCE.repeatPrice.at(-1)):100
 return {run,off,rest,fresh,stage,wait,weight,price,exempt}
}
function settleRotation(sh){
 const next={},sold=new Set(sh.soldKeys||[])
 for(const k of new Set([...Object.keys(db.rotation||{}),...sold])){
  if(!db.recipes[k]||!getDish(k))continue
  const t=tasteCycle(k)
  if(t.exempt)continue
  if(sold.has(k))next[k]=[t.wait?t.run:t.run+1,0]
  else if(t.off+1<t.rest)next[k]=[t.run,t.off+1]
 }
 db.rotation=next
}
function cycleLabel(k){
 const t=tasteCycle(k)
 if(t.exempt)return signatureDish(getDish(k))?tr('👑 Món Tủ','👑 Signature'):'VIP'
 if(t.wait)return '💤 '+tr('Nghỉ ','Rest ')+t.wait+tr(' ca',' shifts')
 if(!t.stage)return tr('Bán ','Sold ')+t.run+'/'+(t.fresh+BALANCE.repeatWeight.length)+tr(' ca',' shifts')
 return tr('Sức hút ','Appeal ')+t.weight+'%'+(t.price<100?' · −'+(100-t.price)+'% 🐟':'')
}
const reliefCap=n=>Math.max(1,Math.round(n*BALANCE.reliefTraffic))
function reliefText(){
 return tr('Ca cứu trợ · 60% khách. Vẫn kiếm Cá và hồi món nghỉ. Không tính hạng hay thưởng đa dạng.','Relief · 60% traffic. Earn Fish and rest dishes. No rank credit or variety bonus.')
}
function menuRules(){
 const regular=Object.keys(db.recipes).filter(k=>!academyMeals.has(k)&&getDish(k)&&unlockedDish(getDish(k)))
 const available=regular.filter(k=>!tasteCycle(k).wait)
 const ready=available.filter(k=>portions(k))
 // Emergency service only if every stocked option is resting.
 const spare=!ready.length&&regular.find(k=>portions(k))
 const eligible=new Set(available)
 if(spare)eligible.add(spare)
 const target=BALANCE.minMenu[shiftTier()]
 const need=Math.min(target,ready.length+(spare?1:0))
 return {target,need,eligible,spare,ready}
}
function allowedMenuDish(k,rules){
 return !!db.recipes[k]&&!!getDish(k)&&(academyMeals.has(k)?unlockedDish(getDish(k)):rules.eligible.has(k))
}
function menuReadyCount(keys,rules){
 return keys.filter(k=>rules.eligible.has(k)&&portions(k)).length
}
function varietyTypes(keys){
 return new Set(keys.flatMap(k=>targetSlots(getDish(k)))).size
}
function recordMenuSale(sh,k){
 sh.soldKeys??=[]
 if(!sh.soldKeys.includes(k))sh.soldKeys.push(k)
 if(sh.relief){
  db.reliefServed=(db.reliefServed||0)+1
  return 0
 }
 db.servedTypes??=[]
 for(const id of targetSlots(getDish(k)))if(!db.servedTypes.includes(id))db.servedTypes.push(id)
 const i=sh.tier??shiftTier()
 if(sh.varietyPrize||varietyTypes(sh.soldKeys)<BALANCE.variety[i])return 0
 const prize=BALANCE.varietyPrize[i]
 sh.varietyPrize=prize
 earnCurrency('fish',prize,tr('Thực đơn đa dạng','Variety reward'))
 sh.fish+=prize
 return prize
}
function newsRibbon(rules){
 const i=shiftTier()
 const waiting=Object.keys(db.rotation||{}).filter(k=>db.recipes[k]&&getDish(k)&&tasteCycle(k).wait)
 const headline=i>(db.seenRank||0)?tr(`🎉 Quán vừa lên hạng ${i+1}! Chọn ít nhất ${rules.target} món thường.`,`🎉 Rank ${i+1}! Pick at least ${rules.target} regular dishes.`):
  i<4&&creditedGuests()>=BALANCE.thresholds[i+1]?tr('Đã đủ khách! '+nextRankText(i),'Guest goal reached! '+nextRankText(i)):''
 const warning=rules.spare?tr('Cứu trợ · Tạm bán ','Relief · Serving ')+esc(getDish(rules.spare).name)+tr('. Bán tiếp sẽ chưa hồi sức hút.','. This delays recovery.'):
  waiting.length?tr(`${waiting.length} món đang nghỉ · Đổi món ngay`,`${waiting.length} resting · Swap dishes`):''
 return (headline?`<div class="rankRibbon">${headline}</div>`:'')+
  (warning?`<button class="restRibbon" onclick="document.querySelector('.cycleNote').scrollIntoView({block:'center'})">💤 ${warning} ↓</button>`:'')
}
function rotationNews(){
 const i=shiftTier(),rules=menuRules(),n=BALANCE.variety[i]
 const changed=Object.keys(db.rotation||{}).filter(k=>db.recipes[k]&&getDish(k)&&tasteCycle(k).stage)
 changed.sort((a,b)=>tasteCycle(b).stage-tasteCycle(a).stage)
 const promoted=i>(db.seenRank||0)
 const low=rules.need<rules.target
 return `<section class="rankNote">
  <strong>${promoted?tr('🎉 Lên hạng ','🎉 New rank '):tr('🏡 Quán hạng ','🏡 Rank ')}${i+1} · ${low?guestRangeFor(i).map(reliefCap).join('–'):guestRangeText(i)} ${tr('khách','guests')}</strong>
  <div>${tr(`Cần ${rules.target} món thường đủ hàng, tối đa ${menuLimit()} món. Dùng ${n} loại nguyên liệu trong các món đã bán để nhận`,`Pick ${rules.target}–${menuLimit()} dishes. Serve ${n} ingredient types for`)} <b>+${BALANCE.varietyPrize[i]} 🐟</b></div>
  ${low?`<small>${tr('Phần thưởng này chỉ áp dụng cho ca chuẩn.','Regular shifts only.')}</small>`:''}
  <small>${nextRankText(i)}</small>
  ${i<4&&db.servedTypes.length<BALANCE.servedTypeGoals[i+1]?btn(tr('Xem loại chưa bán','See unserved types'),'showUnserved()','line'):''}
 </section>
 <section class="cycleNote"><b>${changed.length?tr('🐾 Khách muốn đổi vị','🐾 Time for a change'):tr('🐾 Bí kíp giữ khách','🐾 Keep guests curious')}</b>
 ${changed.map(k=>`<div>${esc(getDish(k).name)} · <strong>${cycleLabel(k)}</strong></div>`).join('')}
 <div>${tr('Món 1★ bán 2 ca bắt đầu giảm sức hút, sau 4 ca phải nghỉ. Chỉ tính ca bán được món.','A 1★ dish loses appeal after 2 selling shifts and rests after 4. Only actual sales count.')}</div>
 <details><summary>${tr('Xem lịch nghỉ theo sao','Rest schedule by star')}</summary>
 ${BALANCE.freshShifts.map((v,j)=>`<div>${j+1}★ · ${tr(`Bán tối đa ${v+BALANCE.repeatWeight.length} ca, nghỉ ${BALANCE.restShifts[j]} ca`,`Up to ${v+BALANCE.repeatWeight.length} shifts, rest ${BALANCE.restShifts[j]}`)}</div>`).join('')}
 ${tr('Hai ca cuối còn 75% rồi 40% sức hút, giá còn 95% rồi 85%. Nghỉ đủ ca để hồi phục. Món Tủ và món chứng chỉ được miễn.','Last two shifts retain 75% then 40% appeal, 95% then 85% price. Full rest resets both. Signature and academy dishes are exempt.')}</details></section>`
}
