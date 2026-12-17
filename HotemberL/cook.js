
const art=(id,w=68)=>ingSvg(id,w)
const label=id=>items[id].name+' · '+grams(id)+' g'
const packSize=id=>items[id]?.pack||500
const buyTiers=id=>{
 const pk=packSize(id)
 return pk>=500?[100,250,500]:[50,100,pk]
}
const stepGrams=(id,mode=marketUnit)=>{
 const t=buyTiers(id)
 return mode==='bulk'?t[2]:mode==='mid'?t[1]:t[0]
}
const packPrice=(id,g)=>{
 if(!items[id]?.price||g<=0)return 0
 const pk=packSize(id)
 const mul=g>=pk?1:(g>=pk*0.45?1.05:1.10)
 return Math.max(1,Math.round(items[id].price*(g/500)*mul))
}
const hasMarketPass=()=>Date.now()<(db.marketPassUntil||0)
function grantMarketPass(ms=180000){
 db.marketPassUntil=Date.now()+ms
 save()
}
function lot(id){
 const x=items[id],free=fridgeFree(),nxt=nextFridgeTier(),pk=packSize(id)
 const needUp=free<pk
 if(!hasMarketPass()){
  show(label(id),art(id,105)+`<p class="sub" style="text-align:center">🌉 ${tr('Chợ Mua Sỉ nằm bên kia sông! Hãy vượt qua chặng Đi Chợ 3D để tới Sạp Bác Gấu mua nguyên liệu này nhé.','The Wholesale Market is across the river! Cross the 3D Market Run first to buy this ingredient.')}</p>`+
  btn(tr(`🚶 Vượt Đi Chợ 3D mua ${x.name} →`,`🚶 Run 3D Market for ${x.name} →`),`closeSheet();queueItemForRiver('${id}')`,'cta')+
  (availableGrams(id)===grams(id)&&grams(id)>0&&grams(id)<50&&x.price?btn('Cho mèo ăn phần lẻ',`earnXP(5);db.fridgeGrams['${id}']=0;render()`,'line'):'')+
  btn(tr('Đóng','Close'),'closeSheet()','line'))
  return
 }
 show(label(id),art(id,105)+`<small style="text-align:center;margin-bottom:6px">Tủ lạnh còn trống: <b>${free.toLocaleString('vi-VN')} g</b> / ${fridgeCap().toLocaleString('vi-VN')} g</small>`+
 buyTiers(id).map((n,idx)=>{
  const over=fridgeUsed()+n>fridgeCap(),cost=packPrice(id,n)
  const tag=[tr('Lẻ','Small'),tr('Vừa','Med'),tr('Sỉ - tiết kiệm','Bulk - best')][idx]
  return btn((over?'🔒 Hết chỗ · ':'＋ ')+`${n} g (${tag}) · `+(cost?cost+' Cá':'Vườn nhà miễn phí'),`buy('${id}',${n})`,over?'line':idx===2?'cta':'line')
 }).join('')+
 (needUp&&fridgeUsed()>0?btn(tr('🧹 Dọn bớt tủ (hoàn 40% Cá)','🧹 Clear Fridge (40% back)'),'openFridgeCleaner()','line'):'')+
 (needUp&&nxt?btn(`Nâng cấp ${nxt.name} (${nxt.cap/1000}kg) →`,'openFridgeUpgrade()','cta'):'')+
 (grams(id)>0?btn(x.price?tr('💰 Thanh lý món này (40% Cá)','💰 Sell this item (40% back)'):tr('🧹 Dọn bớt món này','🧹 Clear this item'),`openLiquidateItem('${id}',false)`,'line'):'')+
 (availableGrams(id)===grams(id)&&grams(id)>0&&grams(id)<50&&x.price?btn('Cho mèo ăn phần lẻ',`earnXP(5);delete db.fridgeGrams['${id}'];render()`,'line'):''))
}
function queueItemForRiver(id){
 if(!isIngUnlocked(id))marketTab='unlock'
 else{
  marketTab='owned'
  const step=buyTiers(id)[0]
  marketCart[id]=Math.max(marketCart[id]||0,step)
 }
 returnToCook=(route==='cook'||route==='orders')
 save();openMarket3D()
}
function buy(id,n){
 if(!hasMarketPass()){
  toast(tr('🌉 Hãy vượt qua Game Đi Chợ 3D trước khi mua nguyên liệu!','🌉 Cross the 3D Market Run before buying!'))
  return
 }
 if(fridgeUsed()+n>fridgeCap()){AudioEngine?.play('sfx_not_enough_coin',{volume:0.7});toast(`Tủ lạnh đầy (còn trống ${fridgeFree().toLocaleString('vi-VN')} g)! Nâng cấp Tủ lạnh ở Cửa hàng nhé.`);return}
 if(spendCurrency('fish',packPrice(id,n),'Mua nhanh '+items[id].name)){AudioEngine?.play('sfx_buy_item_checkout',{volume:0.8});gain(id,n);render(true);toast(label(id))}
}
let marketCart={},marketUnit='retail',marketTab='owned',returnToCook=false

function goMarketForMissing(recipeKey){
 const d=getDish(recipeKey)
 if(!d)return
 const cur=current()?.recipe===recipeKey?current():null
 marketTab='owned';returnToCook=true
 Object.entries(d.req).forEach(([id,need])=>{
  const have=availableGrams(id,cur)
  if(have<need){
   if(!isIngUnlocked(id))ensureUnlockedIngredients().push(id)
   const step=buyTiers(id)[0],add=Math.ceil((need-have)/step)*step
   marketCart[id]=Math.max(marketCart[id]||0,add)
  }
 })
 save()
 if(hasMarketPass())go('market')
 else{
  toast(tr('🏃 Chạy đua Đi Chợ 3D qua sông để mua đồ cho kịp khách chờ!','🏃 Race across the 3D Market to buy before the guest leaves!'))
  openMarket3D()
 }
}
function unlockMarketIng(id){
 if(!hasMarketPass()){
  setBearAnim('worry',tr('Cháu cần vượt qua Game Đi Chợ 3D mới mở khóa phôi tại sạp được nha!','Cross the 3D Market Run first to unlock ingredients at the stall!'))
  toast(tr('🌉 Hãy vượt Game Đi Chợ 3D để vào Sạp Bác Gấu!','🌉 Clear the 3D Market Run to enter the stall!'))
  return
 }
 if(isIngUnlocked(id))return
 const rawP=ingredientUnlockPrice(id)
 const mv=bestVoucher('market')
 const finalP=mv?Math.max(1,Math.round(rawP*(1-mv.pct))):rawP
 if(!spendCurrency('fish',finalP,'Mở khóa nguyên liệu '+items[id].name)){
  setBearAnim('worry',tr('Chưa đủ Cá để mở khóa nguyên liệu này rồi!','Not enough Fish to unlock this ingredient!'))
  return
 }
 if(mv)consumeVoucher(mv.id)
 AudioEngine?.play('sfx_buy_item_checkout',{volume:0.8})
 ensureUnlockedIngredients().push(id)
 save()
 setBearAnim('deal',tr(`Đã mở khóa ${items[id].name}! Giờ cháu có thể mua sỉ hoặc Đập Hộp Món Ăn đó!`,`Unlocked ${items[id].name}! Ready to buy or fuse in the Dish Box!`))
 render(true)
 toast(`🔓 ${tr('Đã mở khóa','Unlocked')} ${items[id].name}!`)
}

function cartTotals(){
 const entries=Object.entries(marketCart).filter(([,g])=>g>0)
 const gramsSum=entries.reduce((s,[,g])=>s+g,0)
 const rawCost=entries.reduce((s,[id,g])=>s+packPrice(id,g),0)
 const mVouchers=activeVouchers('market')
 const bridgeV=mVouchers.find(v=>v.code==='BRIDGE10')||null
 const shopV=mVouchers.find(v=>v.code!=='BRIDGE10')||null
 const pct=Math.min(.35,(bridgeV?bridgeV.pct:0)+(shopV?shopV.pct:0))
 const finalCost=rawCost?Math.max(1,Math.round(rawCost*(1-pct))):0
 return {entries,gramsSum,rawCost,finalCost,pct,bridgeV,shopV}
}
function cartAdd(id,delta=marketUnit){
 if(!hasMarketPass()){
  toast(tr('🌉 Vượt qua Game Đi Chợ 3D trước mới chọn mua hàng được nhé!','🌉 Clear the 3D Market Run first to shop!'))
  return
 }
 const next=Math.max(0,(marketCart[id]||0)+delta)
 if(next===0)delete marketCart[id]
 else marketCart[id]=next
 if($('list'))$('list').innerHTML=listing()
 if($('cartBox'))$('cartBox').innerHTML=cartBoxHtml()
 const c=cartTotals()
 if(delta>0){
  if(fridgeUsed()+c.gramsSum>fridgeCap())setBearAnim('worry')
  else setBearAnim('pack',tr(`Thêm ${items[id]?.name||'nguyên liệu'} (${next}g) vào giỏ tươi ngon nhé!`,`Added ${items[id]?.name||'item'} (${next}g) to your basket!`))
 }
}
function cartClear(){
 marketCart={}
 if($('list'))$('list').innerHTML=listing()
 if($('cartBox'))$('cartBox').innerHTML=cartBoxHtml()
 setBearAnim('idle',tr('Đã dọn giỏ gọn gàng, cháu chọn lại thoải mái nha!','Basket cleared — pick anything you like!'))
}
function checkoutCart(){
 if(!hasMarketPass()){
  toast(tr('🌉 Chưa vượt qua Game Đi Chợ 3D — không thể thanh toán!','🌉 Complete the 3D Market Run to checkout!'))
  openMarket3D()
  return
 }
 const c=cartTotals()
 if(!c.entries.length){setBearAnim('wave',tr('Bấm dấu + trên nguyên liệu để bác Gấu gói vào giỏ nhé!','Tap + on any ingredient to pack your basket!'));return toast(tr('Chọn ít nhất 1 nguyên liệu vào giỏ nhé!','Add at least 1 ingredient to cart!'))}
 if(fridgeUsed()+c.gramsSum>fridgeCap()){
  setBearAnim('worry')
  toast(tr(`Tủ lạnh không đủ chỗ (cần ${c.gramsSum.toLocaleString('vi-VN')} g, còn trống ${fridgeFree().toLocaleString('vi-VN')} g)!`,`Fridge full (need ${c.gramsSum}g, free ${fridgeFree()}g)!`))
  return
 }
 if(c.finalCost>0&&!spendCurrency('fish',c.finalCost,'Chợ Mua Sỉ ('+c.entries.length+' món)')){
  setBearAnim('worry',tr('Chưa đủ Cá rồi! Đi Chợ 3D Qua Sông kiếm thêm Cá nhé!','Not enough Fish! Cross the 3D River for bonus Fish!'))
  return
 }
 c.entries.forEach(([id,g])=>gain(id,g))
 if(c.finalCost>0)AudioEngine?.play('sfx_buy_item_checkout',{volume:0.85})
 if(c.bridgeV)consumeVoucher(c.bridgeV.id)
 if(c.shopV)consumeVoucher(c.shopV.id)
 marketCart={}
 save()
 if($('list'))$('list').innerHTML=listing()
 if($('cartBox'))$('cartBox').innerHTML=cartBoxHtml()
 const wEl=$('mktWallet');if(wEl)wEl.innerHTML=wallet()
 const capEl=$('mktCapWrap');if(capEl)capEl.innerHTML=fridgeCapBar()
 setBearAnim('cheer')
 toast(tr(`🛒 Đã nhập +${c.gramsSum.toLocaleString('vi-VN')} g vào Tủ lạnh (-${c.finalCost} Cá)!`,`🛒 Added +${c.gramsSum}g to Fridge (-${c.finalCost} Fish)!`))
 if(returnToCook){
  returnToCook=false
  db.marketPassUntil=0
  save()
  go('cook')
 }
}
function cartBoxHtml(){
 const c=cartTotals(),over=fridgeUsed()+c.gramsSum>fridgeCap(),nxt=nextFridgeTier()
 const vTags=[c.bridgeV?`🌉 -${Math.round(c.bridgeV.pct*100)}% Qua cầu`:'',c.shopV?`🎟 -${Math.round(c.shopV.pct*100)}% Voucher`:''].filter(Boolean)
 return `<section class="card cartPanel mktCheckoutBar ${c.entries.length?'active':''}">
  <div class="row">
   <div class="mktSumLine">
    <span>${tr('Tổng cộng:','Total:')} <b>${c.finalCost} ${tr('Cá','Fish')}</b>${c.pct&&c.rawCost?` <s>${c.rawCost} Cá</s>`:''}</span>
    <small>${c.entries.length?`${c.entries.length} ${tr('món','items')} · ${c.gramsSum.toLocaleString('vi-VN')} g`:tr('Bấm + trên nguyên liệu để chọn mua sỉ','Tap + on items to fill your basket')}</small>
   </div>
   <div class="unitRow">${[['retail',tr('Lẻ 100g','100g')],['mid',tr('Vừa 250g','250g')],['bulk',tr('Sỉ 500g','500g')]].map(([u,lbl])=>btn(lbl,`marketUnit='${u}';if($('list'))$('list').innerHTML=listing();if($('cartBox'))$('cartBox').innerHTML=cartBoxHtml()`,'chip'+(marketUnit===u?' on':''))).join('')}</div>
  </div>
  ${vTags.length?`<div class="mktVoucherPills">${vTags.map(t=>`<span class="mvPill">${t}</span>`).join('')}</div>`:''}
  ${c.entries.length?`<div class="cartItems">${c.entries.map(([id,g])=>`<span class="cPill">${items[id].name} <b>${g}g</b> <i onclick="cartAdd('${id}',-${g})">×</i></span>`).join('')}</div>`:''}
  <div class="mktPayRow">
   ${c.entries.length?btn(tr('Xóa','Clear'),'cartClear()','chip'):''}
   ${over
    ? btn(`🧹 ${tr('Dọn tủ (40%)','Clear (40%)')}`,'openFridgeCleaner()','cta mktPayBtn')+(nxt?btn(`🔒 ${tr('Nâng tủ →','Upgrade →')}`,'openFridgeUpgrade()','chip'):'')
    : btn(`🛒 ${tr('Thanh toán & Cất Tủ lạnh','Checkout & Store in Fridge')}${c.finalCost?` (${c.finalCost} 🐟)`:''}`,'checkoutCart()','cta mktPayBtn')}
  </div>
 </section>`
}

function openMarket3D(){
 go('river')
}
function riverRun(){
 return `${marketRaceHudHtml(true)}<iframe id="market3dFrame" title="${tr('Đi chợ qua sông','River run')}" src="./market3d.html?motion=${db.settings.motion?1:0}"  onload="this.contentWindow.focus()"></iframe>
  <button class="riverBack" aria-label="${tr('Quay lại','Back')}" onclick="closeMarket3D()">‹</button>`
}
function closeMarket3D(){
 if(route!=='river')return
 if(returnToCook&&current()){go('cook');return}
 if(history.state?.from&&history.state.from!=='market')history.back()
 else go('home')
}
function handleMarketBridge(data){
 if(!data||data.type!=='market_arrived')return
 grantMarketPass(180000)
 const fishGain=Math.max(0,Number(data.collectedFish||data.fish||0))
 const disc=Math.max(0,Math.min(.25,Number(data.marketDiscount||data.discount||0)))
 if(fishGain>0)earnCurrency('fish',fishGain,'Nhặt Cá Chợ 3D')
 if(disc>0){
  // Replace older bridge voucher if present
  db.vouchers=ensureVouchers().filter(v=>v.code!=='BRIDGE10')
  addVoucher({code:'BRIDGE10',label:tr(`Mã Qua Cầu 3D · Giảm ${Math.round(disc*100)}% Chợ Sỉ`,`3D Bridge Pass · ${Math.round(disc*100)}% off Market`),target:'market',pct:disc})
 }
 save()
 history.replaceState({},'','#market')
 go('market')
 setBearAnim('deal',tr(`Hoan hô! +${fishGain} Cá & Mã giảm -${Math.round(disc*100)}% Qua cầu áp ngay!`,`Yay! +${fishGain} Fish & -${Math.round(disc*100)}% Bridge Pass active!`))
 toast(tr(`🎉 Từ Chợ 3D về: +${fishGain} Cá${disc?` & Mã giảm -${Math.round(disc*100)}% Qua cầu`:''}!`,`🎉 Back from 3D Market: +${fishGain} Fish${disc?` & -${Math.round(disc*100)}% Bridge Pass`:''}!`))
}
addEventListener('message',e=>{
 if(route!=='river'||e.source!==$('market3dFrame')?.contentWindow)return
 if(e.data?.type==='river_step')AudioEngine.play('sfx_jar_pick_bench',{rate:.72,volume:.22,cooldown:125})
 if(e.data?.type==='river_exit')closeMarket3D()
 if(e.data?.type==='market_arrived')handleMarketBridge(e.data)
})

function marketStageHtml(){
 const catHtml=mascot('market',106,{outfit:db.look.outfit,headwear:db.look.headwear,prop:'basket',expr:'joy',noShadow:true})
 const fgHtml=marketArt.market_counter_fg?`<img class="mktCounterFg" src="${marketArt.market_counter_fg}" alt="" draggable="false">`:''
 return `<section class="marketStage" aria-label="${tr('Gian hàng Chợ Mua Sỉ của Bác Gấu','Bear Shopkeeper Wholesale Stall')}">
  <div class="mktLantern l" aria-hidden="true"></div>
  <div class="mktLantern r" aria-hidden="true"></div>
  <div class="bearSpeech" id="bearSpeech">${esc(bearLine||tr('Chào Chủ Quán! Hôm nay cá tươi ngon lắm!','Welcome Chef! Fresh catch is in today!'))}</div>
  <button type="button" class="bearActor" id="bearRig" onclick="tapBear()" aria-label="${tr('Chạm chào Bác Gấu','Tap Bear Shopkeeper')}">${marketArt.bear||''}</button>
  ${fgHtml}
  <div class="marketCat" id="marketCat" onclick="setBearAnim('wave')">${catHtml}</div>
  <span class="mktTapCue">${tr('Chạm bác Gấu ✨','Tap Bear ✨')}</span>
 </section>`
}

function stock(ids){
 if(!ids.length)return `<section class="card"><p>${marketTab==='owned'?tr('Không có nguyên liệu đã mở phù hợp bộ lọc.','No unlocked ingredients match.'):tr('Bạn đã mở khóa toàn bộ nguyên liệu trong mục này!','All ingredients in this filter are unlocked!')}</p></section>`
 if(marketTab==='unlock'){
  return '<div class="mktGrid">'+ids.slice(0,60).map(k=>{
   const p=ingredientUnlockPrice(k)
   return `<article class="mktTile lockedIng">
    <div class="mktTileBody">
     ${art(k,58)}
     <b>${items[k].name}</b>
     <small class="mktStock">${items[k].category}${items[k].gi>0?' · GI '+items[k].gi:''}</small>
    </div>
    <div class="mktTileFoot">
     <span class="mktPrice">${ico('fish',13)} ${p} ${tr('Cá','Fish')}</span>
     ${btn(tr('🔓 Mở khóa','🔓 Unlock'),`unlockMarketIng('${k}')`,'chip')}
    </div>
   </article>`
  }).join('')+'</div>'
 }
 const needed=new Set(),menuUsed=new Set()
 for(const rk of Object.keys(db.recipes||{})){
  const d=getDish(rk);if(!d)continue
  Object.entries(d.req).forEach(([sl,need])=>{menuUsed.add(sl);if(grams(sl)<need)needed.add(sl)})
 }
 const sorted=ids.slice().sort((a,b)=>(needed.has(b)-needed.has(a))||(menuUsed.has(b)-menuUsed.has(a)))
 return '<div class="mktGrid">'+sorted.map(k=>{
 const inCart=marketCart[k]||0
 const stepG=stepGrams(k)
 const unitPrice=packPrice(k,stepG)
 const needTag=needed.has(k)?`<span class="mktNeedBadge">${tr('Thiếu cho món!','Needed!')}</span>`:menuUsed.has(k)?`<span class="mktMenuBadge">${tr('Thực đơn','Menu')}</span>`:''
 return `<article class="mktTile ${inCart?'inCart':''} ${needed.has(k)?'isNeeded':''}">
  <span class="mktUnitBadge">+${stepG}g${marketUnit==='bulk'?' ★':''}</span>
  ${needTag}
  <button type="button" class="mktTileBody" onclick="lot('${k}')">
   ${art(k,60)}
   <b>${items[k].name}</b>
   <small class="mktStock">${tr('Trong tủ:','Stock:')} ${grams(k)} g</small>
  </button>
  <div class="mktTileFoot">
   <span class="mktPrice">${unitPrice?`${ico('fish',13)} ${unitPrice} Cá`:tr('Miễn phí','Free')}</span>
   <div class="mktStep">
    <button type="button" class="stepBtn" onclick="cartAdd('${k}',-${stepG})" ${inCart?'':'disabled'} aria-label="Giảm">−</button>
    <span class="stepNum">${inCart?`${inCart}g`:'0'}</span>
    <button type="button" class="stepBtn plus" onclick="cartAdd('${k}',${stepG})" aria-label="Thêm">+</button>
   </div>
  </div>
 </article>`
}).join('')+'</div>'}
const categories=[...new Set(Object.values(items).map(x=>x.category))]
let catFilter='',query=''
function listing(){
 const unlockedSet=new Set(ensureUnlockedIngredients())
 return stock(Object.keys(items).filter(k=>{
  const matchTab=marketTab==='owned'?unlockedSet.has(k):!unlockedSet.has(k)
  return matchTab&&(!catFilter||catFilter===items[k].category)&&items[k].name.toLowerCase().includes(query.toLowerCase())
 }))
}
function market(){
 const unlockedN=ensureUnlockedIngredients().length,totalN=Object.keys(items).length,unlockedGate=hasMarketPass()
 const passLeft=unlockedGate?Math.max(1,Math.ceil((db.marketPassUntil-Date.now())/1000)):0
 const gateBanner=unlockedGate
  ? `<section class="card marketPassOk"><div class="row"><b>✅ ${tr('Đã tới Sạp Chợ Bác Gấu!','Arrived at Bear’s Market Stall!')}</b><small>⏱ ${Math.floor(passLeft/60)}:${String(passLeft%60).padStart(2,'0')}</small></div><small>${tr('Chọn nhanh nguyên liệu vào giỏ rồi thanh toán về bếp nhé!','Pick your ingredients and rush back to the kitchen!')}</small></section>`
  : `<section class="card marketGateCard">
     <b>🌉 ${tr('Cổng Chợ Sỉ đang khóa — Cần vượt Game Đi Chợ 3D!','Market Stall Locked — Clear 3D River Run First!')}</b>
     <small>${tr('Sạp Bác Gấu nằm bên kia sông. Bạn chỉ được mua nguyên liệu & mở phôi sau khi điều khiển Mèo vượt qua 18 chặng đường Đi Chợ 3D!','Bear’s stall is across the river. Guide Chef Cat across all 18 lanes in the 3D Market Run to unlock shopping!')}</small>
     ${btn(tr('🚶 Bắt đầu Đi Chợ 3D Qua Sông →','🚶 Start 3D Market Run →'),'openMarket3D()','cta')}
    </section>`
 return head(tr('Chợ Nguyên Liệu','Wholesale Market'),link(tr('Mở tủ','Fridge'),'fridge','chip'))+
 (db.menu?.length&&quickQuote().cost?panel(btn(tr('Mua ngay phần thiếu','Express refill')+' · '+quickQuote().cost+' 🐟','showQuick()','cta')):'')+
 (level()>=10&&unlockedGate?btn(tr('Bột nấm','Mushroom powder')+' × '+(db.powder||0)+' · 8 🐟','buyMushroom()','chip'):'')+
 marketRaceHudHtml(false)+
 gateBanner+
 jitTip('market','Mẹo Gian Hàng Bác Gấu','Vượt 18 chặng Đi Chợ 3D để mở cửa Sạp Bác Gấu (+Cá & giảm -10%). Khi có khách ngồi chờ trong quán, đồng hồ chờ vẫn chạy đua trong lúc bạn đi chợ!','Bear Stall Tip','Clear the 18-lane 3D Market Run to unlock shopping (+Fish & -10% off). Guest patience keeps ticking while you run for groceries!')+
 marketStageHtml()+
 row(`<span id="mktWallet">${wallet()}</span>`,btn(tr('🚶 Đi Chợ 3D (+Cá & -10%)','🚶 3D River (+Fish & -10%)'),'openMarket3D()','chip m3dMiniBtn'))+
 `<div class="tabs mktTabs">${btn(tr(`Sạp đã mở (${unlockedN})`,`Unlocked (${unlockedN})`),"marketTab='owned';render(true)",marketTab==='owned'?'on':'')}${btn(tr(`🔓 Mở khóa phôi (${totalN-unlockedN})`,`🔓 Unlock (${totalN-unlockedN})`),"marketTab='unlock';render(true)",marketTab==='unlock'?'on':'')}</div>`+
 `<div id="mktCapWrap">${fridgeCapBar()}</div>`+
 (marketTab==='owned'?`<div id="cartBox">${cartBoxHtml()}</div>`:'')+
 `<div class="mktFilterRow"><input placeholder="${tr('Tìm nguyên liệu…','Search ingredients…')}" value="${esc(query)}" oninput="query=this.value;$('list').innerHTML=listing()"><select onchange="catFilter=this.value;render()"><option value="">${tr('Tất cả danh mục','All categories')}</option>${categories.map(n=>'<option '+(n===catFilter?'selected':'')+'>'+n+'</option>').join('')}</select></div>`+
 `<div id="list" class="${unlockedGate?'':'mktLockedList'}">${listing()}</div>`
}
const required=o=>Object.entries(getDish(o.recipe).req)
function stationOf(d){return d?.stationMeta||STATION_META[d?.station||'pot']||STATION_META.pot}
function cookStepper(o,stage){
 const d=getDish(o.recipe),sm=stationOf(d)
 const tbl=o.place?`${tr('Bàn','Tbl')} ${o.place[0]+1}`:tr('Quầy','Counter')
 const hasSlice=required(o).some(([k])=>items[k]?.prep!=='direct')
 const hasDirect=required(o).some(([k])=>items[k]?.prep==='direct')
 const s1Txt=hasSlice&&hasDirect?tr('1. Cắt & Đong','1. Slice & Prep'):hasDirect?tr('1. Đong & Chuẩn bị','1. Measure & Prep'):tr('1. Sơ chế thớt','1. Slice Prep')
 const steps=[
  {done:true,txt:`✓ ${tr('Nhận đơn','Order')} (${tbl})`},
  {done:stage>1,cur:stage===1,txt:`${hasDirect&&!hasSlice?'🥣':'🔪'} ${s1Txt}`},
  {done:false,cur:stage===2,txt:`${sm.icon} ${tr(sm.stepVi,sm.stepEn)}`}
 ]
 return `<div class="cookStepper" aria-label="Tiến trình nấu">${steps.map(s=>`<span class="${s.cur?'cur':s.done?'done':''}">${s.txt}</span>`).join('<i>›</i>')}</div>`
}
function openCookStepsModal(key){
 const d=getDish(key)
 if(!d)return
 const sm=stationOf(d)
 const stepsHtml=(d.steps&&d.steps.length)
  ? `<ol class="cookStepList">${d.steps.map((s,i)=>`<li class="cookStepRow"><b>${i+1}.</b> <span>${esc(s[1]||'')}</span></li>`).join('')}</ol>`
  : `<p class="sub">${tr('Sơ chế nguyên liệu chính, đưa vào ','Prep main ingredients, cook with ')+tr(sm.nameVi,sm.nameEn)+tr(' và nêm nếm khớp khẩu vị khách.',' and season to guest preference.')}</p>`
 const ingsHtml=(d.allIngs||[]).map(sl=>`<span class="chipTag ${d.req[sl]?'mainIng':''}">${items[sl]?.icon||'🥗'} ${items[sl]?.name||sl}${d.req[sl]?` (${d.req[sl]}g)`:''}</span>`).join('')
 show(`${sm.icon} ${d.name}`,
  `<div class="stationModalMeta"><span class="stationBadge st-${sm.id}">${sm.icon} ${tr(sm.nameVi,sm.nameEn)}</span><small>⏱ ~${d.cookMin||20} ${tr('phút','min')}</small></div>
   <div class="ingTagWrap">${ingsHtml}</div>
   <h4>📖 ${tr('Các bước nấu thực tế','Real Cooking Steps')}</h4>${stepsHtml}
   ${btn(tr('Quay lại nấu','Back to Cook'),'closeSheet()','cta')}`)
}
function cookRecipeStrip(d){
 const sm=stationOf(d)
 const extraIngs=(d.allIngs||[]).filter(sl=>!d.req[sl]&&items[sl]).slice(0,5)
 const firstStep=d.steps?.[0]?.[1]||''
 return `<section class="card cookRecipeStrip st-${sm.id}">
  <div class="row">
   <span class="stationBadge st-${sm.id}">${sm.icon} ${tr(sm.nameVi,sm.nameEn)}</span>
   <small>⏱ ${d.cookMin||20}p</small>
   ${btn(`📖 ${d.steps?.length?`${d.steps.length} ${tr('bước','steps')}`:tr('Công thức','Recipe')}`,`openCookStepsModal('${d.key}')`,'chip')}
  </div>
  ${firstStep?`<small class="recipeStepPreview">👩‍🍳 ${esc(firstStep)}</small>`:''}
  ${extraIngs.length?`<div class="ingTagWrap"><small class="ingTagCap">${tr('Phụ liệu kèm:','Companion:')}</small>${extraIngs.map(sl=>`<span class="chipTag">${items[sl].icon||''} ${items[sl].name}</span>`).join('')}</div>`:''}
 </section>`
}
function updatePotBtnState(){
 const btnEl=$('toPotBtn')
 if(!btnEl||route!=='cook')return
 const o=current(),d=getDish(o.recipe),sm=stationOf(d),reqs=required(o),cut=o?.prep?.cut||[]
 const done=reqs.filter((_,i)=>cut[i]>0).length,allReady=done===reqs.length
 btnEl.classList.toggle('readyPulse',allReady)
 btnEl.classList.toggle('notReady',!allReady)
 btnEl.textContent=allReady
  ? tr(sm.toBtnVi,sm.toBtnEn)
  : tr(`✂ Hoàn tất sơ chế (${done}/${reqs.length}) để chuyển sang ${sm.nameVi.toLowerCase()}`,`✂ Finish prep (${done}/${reqs.length}) for ${sm.nameEn}`)
}
function directPrepMeta(id){
 const it=items[id]||{},cat=it.category||'',low=(it.name||'').toLowerCase()
 if(low.includes('trứng'))return {ic:'🥚',vi:'Đập & lấy',en:'Crack & prep',subVi:'Nguyên liệu tươi — không cần cắt thớt',subEn:'Fresh egg — crack directly, no slicing'}
 if(cat==='Dầu & Mỡ'||cat==='Đồ uống'||low.includes('nước')||low.includes('sữa')||low.includes('mắm')||low.includes('dấm')||low.includes('giấm')||low.includes('sốt'))return {ic:'🫗',vi:'Rót đúng',en:'Pour',subVi:'Chất lỏng / xốt — rót trực tiếp chuẩn lượng',subEn:'Liquid / sauce — pour directly'}
 if(cat==='Đã chế biến'||low.includes('hộp')||low.includes('lon'))return {ic:'🥫',vi:'Khui & lấy',en:'Open & measure',subVi:'Đồ đóng hộp/chế biến — lấy đúng lượng',subEn:'Canned / prepared — open & measure'}
 if(cat==='Ngũ cốc & Tinh bột'||cat==='Đậu & Hạt')return {ic:'🌾',vi:'Đong phần',en:'Portion',subVi:'Hạt / mì / ngũ cốc — đong chuẩn gram',subEn:'Grains / noodles — portion directly'}
 return {ic:'🥄',vi:'Múc đủ',en:'Scoop',subVi:'Gia vị / đồ đong — không cần cắt thớt',subEn:'Spice / pantry — scoop directly'}
}
function directPrepBoard(id,i,amount,target){
 const done=amount>0,m=directPrepMeta(id),d=getDish(current().recipe),sm=stationOf(d)
 return `<div class="directPrepCard ${done?'done':''}" id="directPrep${i}">
  <div class="dpHero">${art(id,64)}<div><b>${items[id].name}</b><small>${tr(m.subVi,m.subEn)}</small></div></div>
  ${btn(done?`✓ ${tr(`Đã chuẩn bị ${amount} g`,`Prepped ${amount} g`)}`:`${m.ic} ${tr(`${m.vi} ${target} g cho ${sm.nameVi.split('/')[0].trim().toLowerCase()}`,`${m.en} ${target} g`)}`,`doDirectPrep(${i},${target})`,done?'chip on':'cta')}
 </div>`
}
function doDirectPrep(i,target){
 const o=current()
 if(!o?.prep)return
 const reqs=required(o)
 if(reqs[i]?.[1]!==target)return
 AudioEngine?.playDirectPrep(reqs[i]?.[0])
 o.prep.cut[i]=target
 save()
 render(true)
 const d=getDish(o.recipe),sm=stationOf(d)
 if(reqs.every((_,idx)=>o.prep.cut[idx]>0))toast(tr(`${sm.icon} Đã chuẩn bị xong! Bấm chuyển sang ${sm.nameVi.split('/')[0].trim()}!`,`${sm.icon} Prepped! Tap to continue!`))
}
function cook(){
 const o=current()
 if(!o){
  return head(tr('Cắt & nấu','Slice & Cook'),'','home')+
   panel(tr('Hiện chưa có món nào chờ nấu. Về Gian bếp hoặc bấm Mời khách để nhận đơn mới nhé!','No order waiting to cook yet. Return to Kitchen or invite a guest!'))+
   btn(tr('Về Gian bếp','Back to Kitchen'),"go('home')",'cta')
 }
 if(!o.place&&ensureShift().active)return orders()
 const d=getDish(o.recipe),g=guest(o.guest),sm=stationOf(d)
 const title=head(d.name,'','orders')+cookStepper(o,o.prep?.stage||1)+note(g.name+' · '+tastes(g),g.id)
 const chk=RecipeInventoryEngine.validateDishStock(o.recipe)
 if(!chk.ok){
  const rows=chk.items.map(it=>`<div class="stockRow ${it.ok?'ok':'miss'}">
   <div class="stockRowInfo">${art(it.slug,38)}<div><b>${it.name}</b><small>${tr('Cần','Need')} ${it.need} g · ${tr('Trong tủ','In fridge')} ${it.have} g</small></div></div>
   ${it.ok?`<span class="stockBadgeOk">✓ ${tr('Đủ','OK')}</span>`:btn(it.unlocked?`${tr('Thiếu','Short')} ${it.deficit}g ＋`:tr('🔓 Mở khóa','🔓 Unlock'),it.unlocked?`lot('${it.slug}')`:`marketTab='unlock';query='';catFilter='';go('market')`,'chip')}
  </div>`).join('')
  const missGrams=chk.items.reduce((s,it)=>s+(it.deficit||0),0)
  const tightFridge=missGrams>fridgeFree()&&fridgeUsed()>0
  return title+cookRecipeStrip(d)+(o.group?btn(tr('Giao ngay · Vay Mun nếu thiếu','Instant delivery · Mun credit'),'showQuick()','cta'):'')+`<section class="card stockCheckCard">
   <b>🚫 ${tr('Thiếu nguyên liệu — Không thể cắt & phục vụ món này!','Missing ingredients — Cannot prep or serve!')}</b>
   <small>${tr('Tủ lạnh phải có đủ 100% các nguyên liệu cấu thành món ăn trước khi sơ chế.','Your Fridge must hold 100% of this dish’s required ingredients before prepping.')}</small>
   <div class="stockCheckList">${rows}</div>
   ${tightFridge?`<div class="capWarn"><span>${tr(`Tủ chỉ còn trống <b>${fridgeFree().toLocaleString('vi-VN')} g</b> (cần thêm ${missGrams.toLocaleString('vi-VN')} g).`,`Only <b>${fridgeFree()} g</b> free (need ${missGrams} g).`)}</span>${btn(tr('🧹 Dọn tủ (40%)','🧹 Clear (40%)'),'openFridgeCleaner()','chip sellBtn')}</div>`:''}
  </section>`+btn(hasMarketPass()?tr('🛒 Vào Sạp Chợ mua nguyên liệu thiếu →','🛒 Buy Missing at Market Stall →'):tr('🚶 Vượt Đi Chợ 3D để mua đồ thiếu →','🚶 Run 3D Market to Buy Missing →'),`goMarketForMissing('${o.recipe}')`,'cta')+(!o.group?btn(tr('⚡ Giao ngay tại bếp · 140% giá chợ','⚡ Express delivery · 140% market price'),'showQuick()','line'):'')+rescue()
 }
 if(ensureShift().active)o.startedAt??=ensureShift().elapsed
 if(o.challenge==null){
  o.challenge='none'
  if(db.completedShifts>=2&&quietKitchen(o)&&Math.random()<.25){
   if(level()>=16&&Math.random()<.5)o.challenge='swap'
   else if(db.settings.motion)o.challenge='spin'
  }
 }
 if(!o.prep)o.prep={cut:[],lines:[],taste:[0,0,0,0],stage:1,dropped:false,waterUsed:0,acted:false}
 const p=o.prep
 if(p.stage===2)return potStage(o,g,d)
 const reqs=required(o),done=reqs.filter((_,i)=>p.cut[i]>0).length,allReady=done===reqs.length
 return title+cookRecipeStrip(d)+ftueBanner('cook')+'<h3>1 / 2　'+tr(`Sơ chế đủ ${reqs.length} nguyên liệu của món`,`Step 1/2 · Prep All ${reqs.length} Ingredients`)+'</h3>'+reqs.map(([k,n],i)=>{
  const isDirect=ensureShift().help||items[k]?.prep==='direct'||availableGrams(k,o)===n
  return panel(`${row('<b>'+items[k].name+' · '+availableGrams(k,o)+' g</b>',tr('Mục tiêu ','Target ')+n+(isDirect?' g':' ± 20 g'))}${isDirect?directPrepBoard(k,i,p.cut[i],n):sliceBoard(k,i,p.cut[i],availableGrams(k,o),n)}`)
 }).join('')+
 `<button id="toPotBtn" class="cta ${allReady?'readyPulse':'notReady'}" onclick="putInPot()">${allReady?tr(sm.toBtnVi,sm.toBtnEn):tr(`✂ Hoàn tất sơ chế (${done}/${reqs.length}) để chuyển sang ${sm.nameVi.split('/')[0].trim().toLowerCase()}`,`✂ Finish prep (${done}/${reqs.length}) first`)}</button>`+
 (db.recipes[o.recipe].stars>=3?btn(tr('★ Nấu tự động','★ Auto Cook'),'serve(true)','cta'):'')
}
function season(i,d){const t=current().prep.taste;t[i]=Math.max(0,Math.min(5,+(t[i]+d).toFixed(1)));render(true)}
function serve(auto=false){
 const o=current(),p=o.prep,g=guest(o.guest),d=getDish(o.recipe),sm=stationOf(d),a=required(o)
 if(!p||(auto?db.recipes[o.recipe].stars<3:p.stage!==2))return
 const chk=RecipeInventoryEngine.validateDishStock(o.recipe)
 if(!chk.ok){toast(tr('🚫 Thiếu nguyên liệu trong tủ lạnh! Không thể phục vụ.','🚫 Missing ingredients in Fridge! Cannot serve.'));return render()}
 if(auto){p.cut=a.map(x=>x[1]);p.taste=g.taste.slice()}
 if(a.some(([k],i)=>!p.cut[i]||availableGrams(k,o)<p.cut[i])){toast(tr('🚫 Không đủ gram trong tủ lạnh!','🚫 Not enough grams in Fridge!'));return render()}
 const ev=RecipeInventoryEngine.evaluateDishScore(o,g,d)
 const grade=ev.grade,tol=ev.tol
 if(grade||o.strikes)a.forEach(([k],i)=>gain(k,-Math.max(0,a[i][1]-(o.delivery?.[k]||0))))
 const h=resolveOrder(queue().indexOf(o),grade,ev)
 if(o.place)focusedDiner=hallOrders()[0]||null
 go(o.place?'home':'orders')
 const sh=ensureShift(),shiftDone=shiftFinished()
 const over=g.taste.slice(0,flavorCount(o)).map((n,i)=>p.taste[i]-n>tol?FLAVOR_LABELS[i].toLowerCase():null).filter(Boolean)
 const dLine=guestDialogue(g,'serve_'+grade,{dish:d,over,left:h.left})
 const scoreTone=ev.totalScore>=85?'ok':ev.totalScore>=60?'warn':'bad'
 const ingBreakdown=`<div class="scoreIngList">${ev.ingDetails.map(x=>`<span class="scoreIngPill ${x.tier}">${x.name}: ${x.actual}/${x.need}g · <b>${x.score}đ</b></span>`).join('')}</div>`
 const scoreCard=`<section class="card scoreReportCard ${scoreTone}">
  <div class="row">
   <strong class="scoreTotalBadge">${ev.totalScore} / 100 ${tr('điểm','pts')}</strong>
   <span class="returnRatePill">🔄 ${tr('Tỷ lệ quay lại','Return rate')}: <b>${ev.returnPct}%</b></span>
  </div>
  <div class="row"><small>🔪 ${tr('Sơ chế','Prep')}: <b>${ev.prepScore}đ</b> · 🧂 ${tr('Nêm vị','Season')}: <b>${ev.seasonScore}đ</b></small><small>💰 ${tr('Hệ số tiền','Payout')}: <b>${Math.round((grade?(o.strikes?.8:1):0)*100)}%</b></small></div>
  ${ingBreakdown}
 </section>`
 const payBreakdown=grade
  ? `<b>+${h.baseFish||h.fish} ${tr('Cá','Fish')}</b>${h.tipFish?` + <b class="tipTag">+${h.tipFish} ${tr('Cá Tip ✨','Tip ✨')}</b>`:''}　+${10*grade} EXP　+${grade} ♥${h.bell?`　+${h.bell} 🔔`:''}${h.ticket?`　+${h.ticket} 🎟`:''}`
  : (h.left?tr('Khách đã rời quầy.','Guest left the counter.'):tr('Còn một cơ hội. Hãy cắt chuẩn gram & nêm đúng vị hơn nhé!','One more try — slice closer to target & season accurately!'))
 show(['Chưa đạt','Đạt chuẩn','Hoàn hảo'][grade]+` · ${ev.totalScore}đ`,
  `<div class="serveHero">${icon(g.id,96)}${dishImg(o.recipe,76,'serveDish')}</div>
   <div class="serveMetaRow"><span class="stationBadge st-${sm.id}">${sm.icon} ${tr(sm.nameVi,sm.nameEn)}</span>${p.acted?`<small>✨ ${tr('Kỹ thuật chuẩn (+5đ)','Pro technique (+5pts)')}</small>`:''}</div>
   ${scoreCard}
   <div class="serveSpeech">“${esc(dLine)}”</div>`+tasteChart(g.taste.slice(0,flavorCount(o)),p.taste,tol)+panel(payBreakdown+(sh.active&&sh.rush?' · ✨ +20% Giờ Đông Khách':''))+(shiftDone?btn('Xem Tổng kết Ca','endRealShift()','cta'):btn('Về quầy','closeSheet()','cta')))
 AudioEngine?.play(grade===2?'sfx_serve_perfect_win':grade===1?'sfx_serve_good_ok':'sfx_serve_fail_retry',{volume:0.88})
}

// One dish on supplier credit. The pack stays on its ticket, never in sellable stock.
function supplyOffer(){
 const sh=ensureShift()
 if(!db.starterSpun||pendingOrders().some(o=>o.supply||(o.group&&Object.keys(o.short||{}).length)))return
 const shortOrder=pendingOrders().filter(o=>!o.group&&Object.keys(o.short||{}).length).sort((a,b)=>a.arrival-b.arrival)[0]
 if(shortOrder){
  const delivery={...shortOrder.short}
  const cost=Math.round(Object.entries(delivery).reduce((s,[id,g])=>s+items[id].price*g/500,0))
  if(cost>db.currencies.fish)return {recipe:shortOrder.recipe,delivery,cost,orderSlot:queue().indexOf(shortOrder)}
  return
 }
 if(sh.active&&(!sh.open||!sh.regular.length||counterGuests().length>=3||sh.supply))return
 const menu=(sh.active?db.menu:Object.keys(db.recipes)).filter(k=>!academyMeals.has(k)&&getDish(k))
 if(menu.some(k=>portions(k)>0))return
 const cheapest=menu.map(recipe=>{
  const delivery={}
  let raw=0
  for(const [id,g] of Object.entries(getDish(recipe).req)){
   const deficit=g-availableGrams(id)
   if(deficit>0){delivery[id]=deficit;raw+=items[id].price*deficit/500}
  }
  return {recipe,delivery,cost:Math.round(raw)}
 }).sort((a,b)=>a.cost-b.cost)[0]
 if(cheapest&&cheapest.cost>db.currencies.fish)return cheapest
}
function rescue(){
 const offer=supplyOffer()
 if(!offer)return ''
 return btn(tr('Ứng nguyên liệu · ','Supplier advance · ')+getDish(offer.recipe).name+
  tr(' · Trừ khi bán ',' · Deduct on sale ')+offer.cost+' 🐟'+(ensureShift().active?'':tr(' · Mở ca',' · Open diner')),
  'acceptSupply('+offer.cost+')','line')
}
function acceptSupply(cost){
 const offer=supplyOffer()
 if(!offer||cost!==offer.cost)return
 if(Number.isInteger(offer.orderSlot)&&queue()[offer.orderSlot]){
  const o=queue()[offer.orderSlot]
  o.delivery={...(o.delivery||{}),...offer.delivery}
  o.short={}
  o.supply=offer.cost
  closeSheet();save();render(true);return
 }
 if(!ensureShift().active){
  draftMenu=[offer.recipe]
  return startMenuShift(offer)
 }
 ensureShift().supply=offer
 closeSheet();save();refreshShiftView()
}
