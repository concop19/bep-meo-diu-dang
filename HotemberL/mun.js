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


function munNew(){return {version:2,shifts:0,paid:0,loan:0,arrears:0,phase:'active'}}
function migrateMun(){
 const m=db.mun
 if(!m||m.version===2)return
 const paid=m.phase==='done'?6:Math.min(6,m.paid||0)
 db.mun={...munNew(),paid,phase:paid===6?'done':'active',shifts:5*paid+Math.min(4,Math.max(0,(m.shifts||0)-7*paid)),changed:true}
}
function munPending(){return !!db.mun?.statement}
function munLoanDue(m){return Math.floor((m.loan*11+5)/10)}
function munTotal(m){return BALANCE.debt.slice(m.paid).reduce((a,b)=>a+b,0)+m.arrears+munLoanDue(m)}
function munRewards(m){
 if(m.paid!==6||m.arrears||m.phase==='done')return
 m.phase='done'
 for(const id of Object.keys(munRecipes))grant(id,false)
 m.giftNotice=true
 AudioEngine.play('sfx_mun_debt_free_50')
}
function munEnd(snap){
 const m=db.mun
 if(!m||!snap.served||m.statement)return
 m.shifts++
 const due=m.shifts%5===0
 const principal=due?(BALANCE.debt[m.paid]||0):0
 const extra=due?munLoanDue(m):0
 const collect=Math.min(m.arrears,Math.floor(snap.fish*BALANCE.collect),munCash())
 if(principal||extra||collect)m.statement={visit:true,principal,extra,collect,served:snap.served,fish:snap.fish}
}
function munCash(){return Math.max(0,db.currencies.fish-BALANCE.reserve)}
function munSettle(){
 const m=db.mun,st=m?.statement
 if(!st?.visit)return
 const due=st.principal+st.extra+st.collect,amount=Math.min(due,munCash())
 if(amount&&!pay(amount,'fish','Mun · Giấy nợ'))return
 if(st.principal)m.paid++
 if(st.extra)m.loan=0
 m.arrears+=st.principal+st.extra-amount
 delete m.statement
 munRewards(m)
 save()
 return {amount,short:due-amount}
}
function canUpgrade(){
 if(!db.mun?.arrears)return true
 toast(tr('Trả phần quá hạn cho Mun trước nhé','Clear overdue payments first'))
 return false
}
function munButton(){
 const m=db.mun
 return btn('📜 '+(!m?'Mun':m.arrears?'Mun · '+m.arrears:m.phase==='done'&&!m.loan?'Mun ✓':'Mun '+m.shifts%5+'/5'),'munOpen()','chip munChip')
}
function munClose(){
 if(db.mun?.statement?.visit)return
 clearTimeout(munExitTimer)
 munObserver?.disconnect()
 const visit=$('munDialog')?.classList.contains('munVisit')
 if(db.mun){delete db.mun.statement;delete db.mun.changed}
 $('munDialog')?.close()
 if(visit){
  $('munDialog').classList.remove('munVisit','moving','leaving')
  $('munDialog').removeAttribute('style')
  $('munDialog').replaceChildren()
  render(true)
 }
 if(db.mun?.giftNotice){
  delete db.mun.giftNotice
  show(tr('🐾 Bí kíp nhà Mun','🐾 Mun’s cookbook'),`<div class="rankNote" id="munGift"><b>${tr('🎁 Đã nhận 50 công thức!','🎁 50 recipes unlocked!')}</b><p>${tr('“Sen đã trả đủ nợ rồi! Cất cuốn sổ này nhé. Mở một món, chạm vào nguyên liệu còn khóa rồi ghé chợ tìm mua.”','“All paid up! Pick a recipe and tap a locked ingredient to find it at the market.”')}</p>
   ${tr('Số món đã mở đủ loại nguyên liệu','Recipes with all types unlocked')} · ${Object.keys(munRecipes).filter(k=>unlockedDish(getDish(k))).length}/50</div>`+
   btn(tr('Mở sổ của Mun','Read cookbook'),"closeSheet();recipeTab='mun';go('recipes')",'cta'))
 }
 if(visit&&db.wash&&$('shade').hidden)openWash()
 save();AudioEngine.syncScene()
}
function munPay(){
 const m=db.mun
 if(!m||munPending())return
 const amount=munTotal(m)
 if(!amount||!pay(amount,'fish','Mun · Tất toán'))return
 m.loan=m.arrears=0;m.paid=6
 munRewards(m)
 munClose();render(true);munOpen()
}
function munOpen(confirm=false){
 let box=$('munDialog')
 if(!box){
  box=document.createElement('dialog')
  box.id='munDialog'
  box.setAttribute('aria-labelledby','munTitle')
  box.addEventListener('cancel',e=>{e.preventDefault();munClose()})
  document.body.append(box)
 }
 const m=db.mun,t=tr,st=m?.statement,due=!!st,total=m?munTotal(m):0
 if(st?.visit)return munVisit(box,st)
 const title=due?t('Sổ cuối ca','Shift statement'):t('Đại Ca Mun','Boss Mun')
 const line=(label,n)=>`<div class="munLine"><span>${label}</span><b>${n} ${tr('Cá','Fish')}</b></div>`
 let body=''
 if(!m)body=btn(t('Tham gia 6 kỳ · 2.250 Cá','Join · 6 payments · 2,250 Fish'),'db.mun=munNew();save();munOpen()','cta')
 else{
  if(m.changed)body+=`<p>${t('Lịch mới 5 ca, giữ số kỳ đã trả.','New 5-shift cycle. Paid periods preserved.')}</p>`
  if(st)body+=`<h3>${st.served} ${t('khách','guests')} · +${st.fish} 🐟</h3>`+line(t('Đến hạn','Due'),st.principal+st.extra)+line(t('Đã thu','Collected'),st.paid)
  body+=`<div class="munTrack">${BALANCE.debt.map((v,i)=>`<span class="${i<m.paid?'paid':i===m.paid?'now':''}">${i<m.paid?'✓':v}</span>`).join('')}</div>`
  if(total)body+=line(t('Trong ví','Wallet'),db.currencies.fish)+line(t('Quá hạn','Overdue'),m.arrears)+
    line(t('Vay + lãi 10%','Loan + 10%'),munLoanDue(m))+
    line(t(`Sau ${5-m.shifts%5} ca`,`In ${5-m.shifts%5} shifts`),(BALANCE.debt[m.paid]||0)+munLoanDue(m))+
    `<small>${t('Giữ 70 Cá vốn. Nợ quá hạn trả dần tối đa 35% doanh thu mỗi ca, không thêm lãi.','Keep 70 Fish. Repay arrears from up to 35% of shift sales, interest free.')}</small>`+
    (db.currencies.fish>=total?(confirm?line(t('Còn lại','Remaining'),db.currencies.fish-total)+btn(t('Xác nhận','Confirm'),'munPay()','cta'):btn(t('Tất toán · ','Pay off · ')+total,'munOpen(true)','line')):'')
  if(m.phase==='done')body+=btn(t('🎁 50 công thức nhà Mun','🎁 50 family recipes'),"munClose();recipeTab='mun';go('recipes')",'cta')
 }
 body+=btn(t('Đã hiểu','Got it'),'munClose()','line munAction')
 box.innerHTML=`<div class="munTop"><strong id="munTitle">${title}</strong>${due?'':btn('×','munClose()','round')}</div><div id="munPortrait"></div>${body}`
 paintMun($('munPortrait'),m?.phase==='done'&&!total?'done':due?'collect':'waving',st?.paid)
 if(!box.open)box.showModal()
 AudioEngine?.syncScene?.()
 box.scrollTop=0
}

let munObserver,munExitTimer
function munVisit(box,st){
 if(route!=='home')return go('home')
 const room=document.querySelector('.room')
 const fit=()=>{
  const {x,y,width,height}=room.getBoundingClientRect()
  Object.assign(box.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px'})
 }
 munObserver?.disconnect()
 munObserver=new ResizeObserver(fit)
 munObserver.observe(room)
 fit()
 const motion=db.settings.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 const due=st.principal+st.extra+st.collect,amount=Math.min(due,munCash()),short=due-amount
 const fish=tr(' Cá',' Fish')
 box.className='munVisit'+(motion?' moving':'')
 box.innerHTML=`<div class="munSpeech" id="munTitle"><b>${tr('Đại Ca Mun','Boss Mun')}</b>${st.principal||st.extra?tr('Đến hẹn rồi, sen ơi!','Time to pay up, chef!'):tr('Trả dần chút nhé, sen!','A little off the tab, chef!')}</div>
 <div class="munWalker"><div id="munActor"></div></div>
 <button id="munBill" onclick="munHandOver()">
 <strong>${tr('GIẤY NỢ','IOU')} · ${due}${fish}</strong>
 ${[ [st.principal,tr('Kỳ ','Period ')+(db.mun.paid+1)], [st.extra,tr('Vay + lãi','Loan + interest')],[st.collect,tr('Trả dần','Arrears')] ].filter(([v])=>v).map(([v,k])=>k+' · '+v).join(' / ')}
 <span>${tr('Ví','Wallet')} ${db.currencies.fish} · ${tr('Giữ vốn','Reserve')} ${BALANCE.reserve}</span>
 ${short?`<em>${tr('Ghi nợ thêm ','Carry over ')}${short}${fish}</em>`:''}
 <b>${amount?tr('Trả ','Pay ')+amount+fish:tr('Xin khất','Ask for time')}</b></button>`
 paintMun($('munActor'),'visit')
 if(!box.open)box.showModal()
 AudioEngine.syncScene()
}
function munHandOver(){
 const box=$('munDialog'),bill=$('munBill')
 if(!bill||!box.open)return
 const result=munSettle()
 if(!result)return
 bill.remove()
 document.querySelector('.homeTop .walletHud').outerHTML=wallet()
 const fight=result.short>0,actor=$('munActor'),moving=box.classList.contains('moving')
 actor.replaceWith(actor.cloneNode(false))
 paintMun($('munActor'),fight?'angry':'grin')
 const done=db.mun.phase==='done'&&!munTotal(db.mun)
 $('munTitle').innerHTML=fight?`<b>${tr('Đại Ca Mun','Boss Mun')}</b>${tr('Nhớ đấy! Còn nợ ','Still owe me ')}${db.mun.arrears}${tr(' Cá!',' Fish!')}`:
 `<b>${tr('Hề hề… Giỏi lắm, sen!','Hehe… Good work, chef!')}</b>${done?tr('Sạch nợ rồi!','All paid up!'):db.mun.arrears?tr('Cứ thế mà trả nhé!','Keep it up!'):tr('Đúng hẹn, có uy tín!','Right on time!')}`
 if(fight){
  box.insertAdjacentHTML('beforeend',`<div class="munDust"><div>${Array.from({length:12},(_,i)=>`<i style="--a:${i*30}deg"></i>`).join('')}</div><strong>${tr('OÀNH!','POW!')}</strong><b>${tr('BỐP!','BAM!')}</b></div>`)
 }else box.insertAdjacentHTML('beforeend','<div class="munHearts">♥ ✦ ♥</div>')
 AudioEngine.play(fight?'sfx_forge_fail_smoke':'sfx_cat_chef_meow_happy')
 box.insertAdjacentHTML('beforeend',`<button class="chip munBye" onclick="munClose()">${tr('Tiếp tục','Continue')} ›</button>`)
 box.querySelector('.munBye').focus()
 munExitTimer=setTimeout(()=>{
  if(!moving)return munClose()
  box.classList.add('leaving')
  munExitTimer=setTimeout(munClose,850)
 },3200)
}
function munGrin(svg){
 const glasses=svg.querySelector('#glasses')
 glasses.style.cssText='animation:none;transform:translateY(-67px)'
 glasses.nextElementSibling.setAttribute('d','M120 100Q148 106 168 87M248 87Q266 104 294 99')
 svg.querySelector('#eyes').innerHTML=[146,272].map(x=>`<g transform="translate(${x} 141)" stroke="#281c21" stroke-width="5">
 <path d="M-34 0Q-8 -42 32 0Z" fill="#fffdf7"/><path d="M-7 0Q0 -17 8 0Z"/>
 <path d="M-30 6Q0 12 28 6" fill="none" stroke-width="3"/></g>`).join('')
 svg.querySelector('#mouth').innerHTML=`<path d="M140 169Q208 181 279 167Q267 214 211 216Q157 213 140 169Z" fill="#fffdf2" stroke="#392329" stroke-width="5"/>
 <path d="M151 186Q212 195 271 184L263 195Q208 204 161 196Z" fill="#40262b" stroke="none"/>
 <path d="M170 173L176 205M194 175L196 213M219 175L218 214M244 173L239 210M143 162Q132 171 141 177M276 160Q287 167 280 176" stroke="#40262b" stroke-width="3" fill="none"/>`
}

function paintMun(host,mood,paid=0){
 const root=host.attachShadow({mode:'open'})
 const mode=mood==='collect'?'collect':'waving'
 root.innerHTML=munArt.replace('<svg ',`<svg class="${mode} ${mood}" `).replace('100 Cá',mode==='collect'?paid+' Cá':'').replace('width="400" height="466"','width="100%" height="100%"')
 const svg=root.querySelector('svg')
 if(mood==='grin')munGrin(svg)
 if(mood==='angry')svg.querySelector('#mouth').innerHTML='<path d="M190 184Q209 164 231 184" fill="none" stroke-width="6"/>'
 if(mood==='visit'){
  svg.style.overflow='visible'
  svg.querySelector('#rig-arm-r').style.cssText='animation:none;transform:rotate(107deg)'
 }
 if(mood==='loan'||mood==='done'){
  const mouth=svg.querySelector('#mouth')
  if(mouth)mouth.innerHTML='<path d="M188 164Q211 174 234 163Q214 212 188 164" fill="#702b33" stroke-width="3"/><path d="M201 180Q211 175 222 180Q212 192 201 180" fill="#ff9183" stroke="none"/>'
 }
 if(mood==='collect'){
  svg.insertAdjacentHTML('beforeend','<g transform="translate(318 112)" stroke="#663823" stroke-width="6" fill="#fff3c7"><circle r="40"/><path d="M0 -28V0L17 9"/><path class="tick" d="M-45 -19L-60 -29M44 -19L60 -29"/></g>')
 }
 if(!db.settings.motion||matchMedia('(prefers-reduced-motion: reduce)').matches){
  for(const a of svg.getAnimations({subtree:true})){a.pause();a.currentTime=mode==='collect'?8000:0}
  return
 }
 if(mood==='done')host.animate([{transform:'translateY(0)'},{transform:'translateY(-9px) rotate(4deg)'},{transform:'translateY(0)'}],{duration:440,iterations:3})
 svg.querySelector('.tick')?.animate([{opacity:0},{opacity:1},{opacity:0}],{duration:600,iterations:5})
}
