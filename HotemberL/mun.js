// Stable IDs, outside the public catalog, forge and gacha. Same format as book.
const munRecipes={}
function munSet(prefix,station,sprite,stars,taste,rows){
 rows.forEach(([name,main,side,g,h],i)=>{
  munRecipes['mun_'+prefix+i]=[name,sprite,0,{[main]:g,[side]:h},stars,0,'',station,taste]
 })
}
munSet('s','steamer',6,3,[2,1,1,0],[
 ['Cá hồi hấp sen hồng','ca_hoi','cu_sen',160,80],
 ['Cá mú hấp nấm hương','ca_mu','nam_huong',180,70],
 ['Tôm sú hấp cam vàng','tom_su','cam',150,80],
 ['Mực hấp gừng bến sông','muc','gung',200,30],
 ['Nghêu hấp khế xanh','ngheu','khe',220,65],
 ['Cá diêu hồng hấp cải thìa','ca_dieu_hong','cai_thia',185,110],
 ['Sò hấp bí ngòi','so','bi_ngoi',150,100],
 ['Cá chép hấp bầu non','ca_chep','bau',200,130],
 ['Đậu hũ hấp nấm trăng','dau_phu','nam_mo',170,85],
 ['Gà hấp cải non','thit_ga','cai_non',170,90]
])
munSet('p','pot',12,3,[2,1,0,1],[
 ['Canh bí đỏ cua đồng nhà Mun','bi_do','cua',200,90],
 ['Súp bắp non gà xé','bap_non','uc_ga',120,100],
 ['Cá bống kho nghệ vàng','ca_bong','cu_nghe',200,25],
 ['Sườn non hầm củ sen trắng','suon_non','cu_sen',180,140],
 ['Bò hầm khoai môn mềm','thit_bo','khoai_mon',150,120],
 ['Canh ngao cải xanh đầu mùa','ngheu','cai_be_xanh',180,90],
 ['Vịt om sấu xanh','thit_vit','qua_sau',200,80],
 ['Canh đậu hũ rong biển non','dau_phu','rong_bien',140,45],
 ['Súp cà rốt đậu đỏ','ca_rot','dau_do',120,85],
 ['Cá thu kho cà chua bi','ca_thu','ca_chua',170,100]
])
munSet('f','pan',1,4,[3,1,1,1],[
 ['Bò xào nấm kim châm xém cạnh','thit_bo','nam_kim_cham',175,100],
 ['Tôm áp chảo sốt chanh dây','tom','chanh_day',165,65],
 ['Ba chỉ rang khế chua','thit_ba_chi','khe',160,75],
 ['Gà xào đậu que giòn','uc_ga','dau_que',140,130],
 ['Mực xào ớt chuông ba màu','muc','ot_chuong',150,110],
 ['Cá ngừ áp chảo sốt xoài','ca_ngu','xoai',180,65],
 ['Đậu phụ rim nấm rơm','dau_phu','nam_rom',180,110],
 ['Bắp bò xào cần xanh','bap_bo','can_tay',150,80],
 ['Tép rang hành tím giòn','tep','hanh_tim',120,35],
 ['Bánh khoai tây trứng vàng','khoai_tay','trung_ga',170,60]
])
munSet('g','grill',1,5,[2,2,0,1],[
 ['Cánh gà nướng cam mật','canh_ga','cam',220,95],
 ['Cá hồi nướng măng tây non','ca_hoi','mang_tay',175,90],
 ['Xiên bò nướng ớt chuông','than_bo','ot_chuong',190,85],
 ['Mực nướng nghệ bờ sông','muc','cu_nghe',185,25],
 ['Cà tím nướng thịt bằm','ca_tim','thit_bam',180,100],
 ['Heo nướng táo đỏ nhà Mun','than_heo','tao',170,95],
 ['Tôm thẻ nướng chanh vàng','tom_the_loai_to','chanh',260,40],
 ['Sườn nướng sốt lê','suon_non','le',230,85],
 ['Nấm nướng bí đỏ trăng non','nam_bao_ngu','bi_do',140,165],
 ['Đùi gà nướng gừng thơm','dui_ga','gung',200,30]
])
munSet('b','bowl',11,4,[1,2,2,0],[
 ['Gỏi xoài đậu phộng giòn','xoai','dau_phong',150,40],
 ['Salad xà lách cà chua ban mai','rau_xa_lach','ca_chua',135,110],
 ['Dưa leo trộn táo xanh','dua_leo','tao',160,85],
 ['Nộm đu đủ cà rốt sợi','du_du','ca_rot',155,70],
 ['Bưởi trộn bắp cải','buoi','bap_cai',175,85],
 ['Dâu tây trộn việt quất mát lạnh','dau_tay','qua_viet_quat',110,90],
 ['Lê trộn cải xoăn','le','cai_xoan',120,65],
 ['Gỏi khế dưa leo đầu hè','khe','dua_leo',90,145],
 ['Salad dưa hấu hạt lựu','dua_hau','trai_luu',165,80],
 ['Trái cây đôi bạn chuối xoài','chuoi','xoai',140,115]
])

function munNew(){return {shifts:0,paid:0,phase:'active'}}
function munPending(){return ['due','seize'].includes(db.mun?.phase)}
function munTotal(m){return 600+550*(5-m.paid)}
function munEnd(snap){
 const m=db.mun
 if(!m||!snap.served||m.phase==='done')return
 m.shifts++
 if(m.phase==='grace'||m.shifts===7*(m.paid+1)){
  m.phase=m.phase==='grace'?'seize':'due'
  m.summary={served:snap.served,fish:snap.fish||0}
 }
}

// Compute in thousandths of a Fish. Only round once, after pooling all grams.
function munQuote(){
 const cash=Math.min(db.currencies.fish,600)
 let left=(600-cash)*1000
 const stock=[],decor=[]
 for(const [id,g] of Object.entries(db.fridgeGrams)){
  const price=items[id]?.price
  if(!price||g<=0||left<=0)continue
  const take=Math.min(g,Math.ceil(left/price))
  stock.push({id,take})
  left-=take*price
 }
 const defaults=new Set([...baseOwned,...Object.values(initialLook)])
 const list=[...HALL_DECOR_CATALOG,...goods.filter(([tab,,,id])=>tab===2&&!defaults.has(id))
  .map(([,name,k,id,cost,coin])=>({name,k,id,cost,coin}))]
 const options=list.filter(x=>!defaults.has(x.id)&&db.owned.includes(x.id))
  .map(x=>({...x,value:Math.floor((db.decorPaid?.[x.id]??x.cost)*(x.coin==='bell'?100:1)/2)}))
  .sort((a,b)=>(a.coin==='bell')-(b.coin==='bell')||a.value-b.value)
 for(const item of options){
  if(left<=0)break
  if(!item.value)continue
  decor.push(item)
  left-=item.value*1000
 }
 return {stock,decor,cash,short:Math.max(0,Math.ceil(left/1000)),refund:Math.max(0,Math.floor(-left/1000))}
}

function munButton(){
 const m=db.mun
 const label=!m?tr('Gặp Mun','Meet Mun'):m.phase==='done'?tr('50 món','50 dishes'):
  m.phase==='grace'?tr('Khất 1 ca','Grace'):m.shifts===0?tr('Nợ 3.600','Debt 3,600'):tr('Nợ ','Debt ')+(m.shifts%7)+'/7'
 return btn('📜 '+label,'munOpen()','chip munChip')
}
function munJoin(){
 if(db.mun)return
 db.mun=munNew()
 save();render(true);munOpen()
}
function munGrace(){
 const m=db.mun
 if(m?.phase!=='due'||db.currencies.fish>=600)return
 m.phase='grace'
 save();munClose();render(true)
 toast(tr('Mun sẽ trở lại sau 1 ca có phục vụ khách.','Mun returns after one qualifying shift.'))
}
function munPay(all=false){
 const m=db.mun
 if(!m||m.phase==='done'||(!all&&!munPending()))return
 const amount=all?munTotal(m):600
 if(!spendCurrency('fish',amount,'Đại Ca Mun · '+(all?'Tất toán':'Kỳ '+(m.paid+1))))return
 munFinish(all)
}
function munFinish(all){
 const m=db.mun
 m.paid=all?6:m.paid+1
 m.phase=m.paid===6?'done':'active'
 delete m.summary
 if(m.phase==='done'){
  for(const id of Object.keys(munRecipes))grant(id)
  AudioEngine?.play('sfx_mun_debt_free_50',{volume:0.9})
 }
 save();munClose();render(true)
 if(m.phase==='done')munOpen()
 else toast(tr('Đã trả kỳ ','Paid installment ')+m.paid+'/6')
}
function munCollect(){
 if(db.mun?.phase!=='seize'||db.currencies.fish>=600)return
 const q=munQuote()
 if(q.short){
  // Only gameplay progress is reset. Preserve account identity, preferences and wallet balance.
  const old=db
  db=newGame()
  db.player=old.player
  db.settings=old.settings
  db.currencies.bell=old.currencies.bell
  db.introSeen=true
  recipeTab='owned'
  demo=null;focusedDiner=null;seatIndex=0
  save();munClose();go('home')
  toast(tr('Quán mới · Đã giữ nguyên Chuông','New diner · Bells retained'))
  return
 }
 const fallback={...initialLook,...baseLook}
 spendCurrency('fish',q.cash,'Đại Ca Mun · Thu nợ')
 for(const {id,take} of q.stock){
  gain(id,-take)
  if(!grams(id))delete db.fridgeGrams[id]
 }
 for(const {id,k} of q.decor){
  db.owned=db.owned.filter(x=>x!==id)
  if(db.look[k]===id)db.look[k]=fallback[k]
  if(db.decorPaid)delete db.decorPaid[id]
 }
 earnCurrency('fish',q.refund,'Đại Ca Mun · Hoàn tiền dư')
 munFinish(false)
}
function munClose(){
 if(munPending())return
 $('munDialog')?.close()
 AudioEngine?.syncScene?.()
}
function munOpen(confirm=false){
 let box=$('munDialog')
 if(!box){
  box=document.createElement('dialog')
  box.id='munDialog'
  box.setAttribute('aria-labelledby','munTitle')
  box.addEventListener('cancel',e=>{if(munPending())e.preventDefault()})
  document.body.append(box)
 }
 const m=db.mun,fish=db.currencies.fish,t=tr
 const done=m?.phase==='done',due=munPending(),grace=m?.phase==='grace'
 const total=m&&!done?munTotal(m):0
 const title=done?t('Tự do tài chính','Debt free'):due?t('Mun đến thu nợ','Payment due'):t('Giấy nợ của Mun','Mun’s contract')
 const money=n=>n.toLocaleString(isEn()?'en-US':'vi-VN')+t(' Cá',' Fish')
 const action=(label,cmd,style='cta')=>btn(label,cmd,'munAction '+style)
 const line=(a,b)=>`<div class="munLine"><span>${a}</span><b>${b}</b></div>`
 let body=''
 if(!m){
  body=`<h3>${t('Thử thách 42 ca','42-shift challenge')}</h3><p>${t('Giữ quán hiện tại và nhận khoản nợ 3.600 Cá. Mỗi 7 ca có khách được phục vụ, trả 600 Cá. Trả hết để mở quà bí mật.','Keep your diner and take on 3,600 Fish of debt. Pay 600 every 7 qualifying shifts to earn a secret gift.')}</p>
  <p class="munWarn">${t('Sau 1 ca khất, Mun thu nguyên liệu và đồ trang trí, kể cả đồ mua bằng Chuông. Nếu vẫn thiếu, quán chơi lại từ đầu, chỉ giữ Chuông. Đã tham gia sẽ không thể rút lui.','After one grace shift Mun collects food and decorations including Bell purchases. If still short, restart with only your Bells. Joining is permanent.')}</p>`+
  action(t('Đồng ý tham gia','Join challenge'),'munJoin()')+action(t('Để sau','Later'),'munClose()','line')
 }else if(done){
  body=`<h3>${t('Đã trả hết nợ!','Paid in full!')}</h3><p>${t('“Sổ sách xong rồi. Anh tặng chú bí kíp nhà Mun!”','“All settled. Take my family recipes!”')}</p>`+
  action(t('🎁 Xem 50 công thức mới','🎁 Open 50 recipes'),"munClose();recipeTab='mun';go('recipes')")
 }else if(confirm){
  body=`<h3>${t('Xác nhận tất toán','Confirm payoff')}</h3>`+
  line(t('Số dư ví','Balance'),money(fish))+line(t('Trả một lần','Pay now'),money(total))+
  line(t('Còn lại','Remaining'),money(fish-total))+
  action(t('Trả hết ngay','Pay in full'),'munPay(true)')+action(t('Quay lại','Back'),'munOpen()','line')
 }else{
  const n=m.paid+1,limit=7*n
  const shortage=Math.max(0,600-fish)
  body=`<h3>${t('Kỳ ','Month ')}${n}/6 · ${t('Ca ','Shift ')}${Math.min(m.shifts,42)}/42</h3>
   <div class="munTrack">${Array.from({length:6},(_,i)=>`<span class="${i<m.paid?'paid':i===m.paid?'now':''}">${i<m.paid?'✓':7*(i+1)}</span>`).join('')}</div>
   <p>${due?t('Vừa phục vụ ','Served ')+m.summary.served+t(' khách · Thu ',' guests · Earned ')+money(m.summary.fish):
   grace?t('Còn 1 ca khất. Giá tất toán giữ nguyên.','One grace shift left. Payoff frozen.'):
   t('Còn ','Due in ')+(limit-m.shifts)+t(' ca có phục vụ khách.',' qualifying shifts.')}</p>`+
   line(t('Trong ví','Wallet'),money(fish))+(due?'':line(t('Dư nợ theo lịch','Scheduled balance'),money(600*(6-m.paid))))+line(t('Kỳ này · 500 gốc + 100 lãi','Due · 500 + 100 interest'),money(600))
  if(due&&shortage){
   body+=`<p class="munWarn">${t('Còn thiếu ','Short by ')}${money(shortage)}</p>`
   if(m.phase==='due'){
    body+=`<p>${t('“Anh cho thêm một ca. Sau đó phải trừ vào đồ trong quán đấy!”','“One more shift. Then I collect stock and décor!”')}</p>`+
     action(t('Khất 1 ca · Không thêm lãi','One grace shift · No fee'),'munGrace()')
   }else{
    const q=munQuote()
    const gramsList=q.stock.map(x=>esc(items[x.id].name)+' '+x.take+' g').join(' · ')
    body+=`<div class="munReceipt">${line(t('Thu từ ví','Cash'),money(q.cash))}
     ${gramsList?`<p>${gramsList}</p>`:''}
     ${q.decor.map(x=>line(esc(x.name),money(x.value))).join('')}
     ${line(t('Giá trị tài sản','Asset value'),money(shortage-q.short+q.refund))}
     ${line(t('Hoàn lại ví','Change'),money(q.refund))}</div>`
    if(q.short){
     body+=`<p class="munWarn">${t('Phá sản · Còn thiếu ','Bankrupt · Short by ')}${money(q.short)}. ${t('Mất toàn bộ tiến trình, chỉ giữ ','All progress resets. Keep ')}${db.currencies.bell} 🔔.</p>`+
      action(t('Xác nhận chơi lại từ đầu','Confirm restart'),'munCollect()')
    }else body+=action(t('Xác nhận trả bằng tài sản','Settle with assets'),'munCollect()')
   }
  }else{
   if(due)body+=action(t('Trả kỳ này · 600 Cá','Pay 600 Fish'),'munPay()')
   if(!due||n<6){
    body+=line(t('Tất toán ngay','Payoff'),money(total))+line(t('Lãi được giảm','Interest saved'),money(600*(6-m.paid)-total))
    if(fish>=total)body+=action(t('Trả hết nợ','Pay in full'),'munOpen(true)',due?'line':'cta')
    else body+=`<small>${t('Cần thêm ','Need ')}${money(total-fish)}${t(' để tất toán.',' more.')}</small>`
   }
  }
  body+=`<details><summary>${t('Điều khoản & quà bí mật','Terms & secret gift')}</summary><p>${t('3.000 Cá gốc + 600 Cá lãi. Tất toán giảm nửa lãi các kỳ sau. Khất 1 ca không dời kỳ kế tiếp. Sau đó thu nguyên liệu theo 50% giá niêm yết, rồi trang trí theo 50% giá mua (1 Chuông = 100 Cá), hoàn phần dư. Phá sản chỉ giữ Chuông. Trả hết để nhận quà bí mật.','3,000 principal + 600 interest. Save half of future interest. One grace shift. Food at half list price, then décor at half paid price (1 Bell = 100 Fish). Change refunded. Bankruptcy keeps only Bells. Settle for a secret gift.')}</p></details>`
 }
 box.innerHTML=`<div class="munTop"><strong id="munTitle">${title}</strong>${due?'':btn('×','munClose()','round')}</div><div id="munPortrait"></div>${body}`
 const shadow=$('munPortrait').attachShadow({mode:'open'})
 shadow.innerHTML=munArt.replace('<svg ',`<svg class="${due?'collect':'waving'}" `).replace('100 Cá',due?'600 Cá':'').replace('width="400" height="466"','width="100%" height="100%"')
 if(!box.open)box.showModal()
 AudioEngine?.syncScene?.()
 if(!db.settings.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)for(const a of shadow.querySelector('svg').getAnimations({subtree:true})){a.pause();a.currentTime=due?8000:0}
 box.scrollTop=0
}
