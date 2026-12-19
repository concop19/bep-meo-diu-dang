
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
 return Math.max(1,Math.round(items[id].price*(g/500)*mul*(1-collectionDiscount()/100)))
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
 if(!isIngUnlocked(id))return show(x.name,`<p>${ingredientStats(id)}</p>`+btn(tr("Mở khóa","Unlock")+" · "+unlockCost(id)+" 🐟",`unlockMarketIng('${id}')`,"cta"))
 show(label(id),btn(ingredientStats(id),`ingredientInfo('${id}')`,'chip')+art(id,105)+`<small style="text-align:center;margin-bottom:6px">Tủ lạnh còn trống: <b>${free.toLocaleString('vi-VN')} g</b> / ${fridgeCap().toLocaleString('vi-VN')} g</small>`+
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
 query=items[id].name;catFilter=''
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
 if(!isIngUnlocked(id))return lot(id)
 if(!hasMarketPass()){
  toast(tr('🌉 Hãy vượt qua Game Đi Chợ 3D trước khi mua nguyên liệu!','🌉 Cross the 3D Market Run before buying!'))
  return
 }
 if(fridgeUsed()+n>fridgeCap()){AudioEngine?.play('sfx_not_enough_coin',{volume:0.7});return showSpace(n,'buy')}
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
   if(!isIngUnlocked(id)){marketTab='unlock';return}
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
function unlockCost(id,voucher=bestVoucher('market')){
 const p=ingredientUnlockPrice(id)
 return voucher&&p?Math.max(1,Math.round(p*(1-voucher.pct))):p
}
function unlockMarketIng(id){
 if(!hasMarketPass()){
  setBearAnim('worry',tr('Cháu cần vượt qua Game Đi Chợ 3D mới mở khóa phôi tại sạp được nha!','Cross the 3D Market Run first to unlock ingredients at the stall!'))
  toast(tr('🌉 Hãy vượt Game Đi Chợ 3D để vào Sạp Bác Gấu!','🌉 Clear the 3D Market Run to enter the stall!'))
  return
 }
 if(isIngUnlocked(id))return
 const mv=bestVoucher('market')
 const finalP=unlockCost(id,mv)
 if(!spendCurrency('fish',finalP,'Mở khóa nguyên liệu '+items[id].name)){
  setBearAnim('worry',tr('Chưa đủ Cá để mở khóa nguyên liệu này rồi!','Not enough Fish to unlock this ingredient!'))
  return
 }
 if(mv&&finalP)consumeVoucher(mv.id)
 AudioEngine?.play('sfx_buy_item_checkout',{volume:0.8})
 ensureUnlockedIngredients().push(id)
 db.lastDiscovery=id
 save()
 setBearAnim('deal',tr(`Đã mở khóa ${items[id].name}! Giờ cháu có thể mua sỉ hoặc Đập Hộp Món Ăn đó!`,`Unlocked ${items[id].name}! Ready to buy or fuse in the Dish Box!`))
 render(true)
 ingredientInfo(id)
 $('sheet').querySelector('.row')?.insertAdjacentHTML('afterend',`<div class="saleNews"><b>${tr('✨ Đã mở','✨ New ingredient')} · ${esc(items[id].name)}</b><div>${nextRankText(dinerTier())}</div></div>`)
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
 refreshMarketCart()
 const c=cartTotals()
 if(delta>0){
  if(fridgeUsed()+c.gramsSum>fridgeCap())setBearAnim('worry',tr('Tủ đầy rồi, cháu dọn bớt nhé!','Make room in the fridge first!'))
  else setBearAnim('pack',tr(`Bác gói ${next} g ${items[id].name.toLowerCase()} nhé!`,`Packing ${next} g of ${items[id].name}!`))
 }
}
function cartClear(){
 marketCart={}
 if($('list'))$('list').innerHTML=listing()
 refreshMarketCart()
 setBearAnim('idle',tr('Đã dọn giỏ gọn gàng, cháu chọn lại thoải mái nha!','Basket cleared — pick anything you like!'))
}
function checkoutCart(){
 if(!hasMarketPass()){
  toast(tr('🌉 Chưa vượt qua Game Đi Chợ 3D — không thể thanh toán!','🌉 Complete the 3D Market Run to checkout!'))
  openMarket3D()
  return
 }
 const c=cartTotals()
 if(c.entries.some(([id])=>!isIngUnlocked(id)))return toast(tr("Hãy mở khóa trước","Unlock first"))
 if(!c.entries.length){setBearAnim('wave',tr('Bấm dấu + trên nguyên liệu để bác Gấu gói vào giỏ nhé!','Tap + on any ingredient to pack your basket!'));return toast(tr('Chọn ít nhất 1 nguyên liệu vào giỏ nhé!','Add at least 1 ingredient to cart!'))}
 if(fridgeUsed()+c.gramsSum>fridgeCap()){
  setBearAnim('worry',tr('Tủ chật rồi, mình dọn chỗ nhé!','Let’s make space in the fridge!'))
  showSpace(c.gramsSum,'cart')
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
 refreshMarketCart()
 const wEl=$('mktWallet');if(wEl)wEl.innerHTML=wallet()
 if($('stallDiscount'))$('stallDiscount').hidden=true
 if($('quickStock'))$('quickStock').innerHTML=marketRefillButton()
 if($('marketReceipt'))closeSheet()
 setBearAnim('cheer')
 toast(tr(`🛒 Đã nhập +${c.gramsSum.toLocaleString('vi-VN')} g vào Tủ lạnh (-${c.finalCost} Cá)!`,`🛒 Added +${c.gramsSum}g to Fridge (-${c.finalCost} Fish)!`))
 if(!returnToCook&&!ensureShift().active&&route==='market'&&db.lastDiscovery&&c.entries.some(([id])=>id===db.lastDiscovery)&&!db.servedTypes.includes(db.lastDiscovery)){
  ingredientInfo(db.lastDiscovery)
 }
 if(returnToCook){
  returnToCook=false
  db.marketPassUntil=0
  save()
  go('cook')
 }
}
function refreshMarketCart(){
 if($('cartBox'))$('cartBox').innerHTML=cartBoxHtml()
 if($('marketReceipt'))$('marketReceipt').innerHTML=marketReceiptHtml()
}
function marketReceiptHtml(){
 const c=cartTotals()
 return fridgeCapBar()+c.entries.map(([id,g])=>`<div class="receiptRow">${art(id,42)}<div><b>${esc(items[id].name)}</b><small>${g} g · ${packPrice(id,g)} ${tr('Cá','Fish')}</small></div>
  ${btn('×',`cartAdd('${id}',-${g})`,'round')}</div>`).join('')+
 (c.entries.length?btn(tr('Xóa giỏ','Clear basket'),'cartClear()','line'):'')+cartBoxHtml(true)
}
function openMarketReceipt(){
 show(tr('Giỏ đi chợ','My basket'),`<div id="marketReceipt">${marketReceiptHtml()}</div>`)
}
function cartBoxHtml(receipt=false){
 const c=cartTotals(),over=fridgeUsed()+c.gramsSum>fridgeCap(),pass=hasMarketPass()
 const total=`${c.finalCost} ${tr('Cá','Fish')}`
 const summary=`<button class="basketInfo" onclick="openMarketReceipt()">${ico('skill_fridge',25)}<span>
  <b>${tr('Giỏ','Basket')} · ${c.gramsSum} g ›</b><small>${tr('Tủ trống','Free')} ${fridgeFree()} g</small></span></button>`
 const action=!pass?btn(tr('Qua sông đi chợ','Cross the river'),'openMarket3D()','cta mktPayBtn'):
  over?btn(tr('Dọn tủ','Make space')+' · '+(c.gramsSum-fridgeFree())+' g',`showSpace(${c.gramsSum},'cart')`,'cta mktPayBtn'):
  `<button class="cta mktPayBtn" onclick="checkoutCart()" ${c.entries.length?'':'disabled'}>${tr('Thanh toán','Checkout')} · ${total}</button>`
 return `${receipt&&c.pct?`<p>${tr('Giảm','Discount')} ${Math.round(c.pct*100)}% · <s>${c.rawCost}</s> → ${total}</p>`:''}
 <div class="marketPay">${receipt?'':summary}${action}</div>`
}
function marketTime(){
 const left=Math.max(0,Math.ceil((db.marketPassUntil-Date.now())/1000))
 return left?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):tr('Đi chợ 3D','3D market')
}

function openMarket3D(){
 go('river')
}
function riverRun(){
 const previous=Number.isInteger(db.lastRiverRoute)?db.lastRiverRoute:-1
 return `${marketRaceHudHtml(true)}<iframe id="market3dFrame" title="${tr('Đi chợ qua sông','River run')}" src="./assets/market3d/play.html?diner=1&previous=${previous}&sound=${db.settings.sound?1:0}&large=${db.settings.large?1:0}&motion=${db.settings.motion?1:0}" onload="this.contentWindow.focus()"></iframe>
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
 setBearAnim('wave',tr(`Chào cháu! +${fishGain} Cá${disc?', giảm '+Math.round(disc*100)+'%':''} nhé!`,`Welcome! +${fishGain} Fish${disc?', '+Math.round(disc*100)+'% off':''}!`))
}
addEventListener('message',e=>{
 if(route!=='river'||e.source!==$('market3dFrame')?.contentWindow)return
 if(e.data?.type==='river_route'&&Number.isInteger(e.data.index)){
  db.lastRiverRoute=e.data.index
  save()
 }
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
  <button class="stallPass" onclick="openMarket3D()" aria-label="${tr('Đi chợ 3D','3D market run')}">◷ <span id="marketClock">${marketTime()}</span></button>
 </section>`
}

function stock(ids){
 if(!ids.length)return `<section class="card"><p>${marketTab==='owned'?tr('Không có nguyên liệu đã mở phù hợp bộ lọc.','No unlocked ingredients match.'):tr('Bạn đã mở khóa toàn bộ nguyên liệu trong mục này!','All ingredients in this filter are unlocked!')}</p></section>`
 if(marketTab==='unlock'){
  const owned=new Set(ensureUnlockedIngredients())
  return '<div class="briefCollection">'+collectionHint()+'</div><div class="mktGrid">'+ids.slice(0,marketShown).map(k=>{
   const p=unlockCost(k)
   return `<article class="mktTile lockedIng">
    <button class="mktTileBody" onclick="ingredientInfo('${k}')">
     ${art(k,58)}
     <b>${items[k].name}${weatherTag(weatherPct(k))}</b>
     <small class="mktStock">${ingredientStats(k)}</small>
     <small class="mktGain">${ingredientGain(k,owned)}</small>
    </button>
    <div class="mktTileFoot">
     <span class="mktPrice">${ico('fish',13)} ${p} ${tr('Cá','Fish')}</span>
     ${btn(tr('🔓 Mở khóa','🔓 Unlock'),`unlockMarketIng('${k}')`,'chip')}
    </div>
   </article>`
  }).join('')+'</div>'+(ids.length>marketShown?btn(tr('Xem thêm','More'),'marketShown+=36;refreshGoods()','line'):'')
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
 const needTag=needed.has(k)?`<span class="mktNeedBadge">${tr('Thiếu','Low')}</span>`:menuUsed.has(k)?`<span class="mktMenuBadge">${tr('Có món','Recipe')}</span>`:''
 return `<article class="mktTile ${inCart?'inCart':''} ${needed.has(k)?'isNeeded':''}">
  <span class="mktUnitBadge">+${stepG}g${marketUnit==='bulk'?' ★':''}</span>
  ${needTag}
  <button type="button" class="mktTileBody" onclick="lot('${k}')">
   ${art(k,60)}
   <b>${items[k].name}${weatherTag(weatherPct(k))}</b>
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
 const order=new Map()
 if(marketTab==='unlock')for(const id of weatherRecipes.keys()){
  if(unlockedSet.has(id))continue
  const {rare,possible}=linkedDishes(id,unlockedSet)
  order.set(id,rare.length*10+possible.length)
 }
 return stock(Object.keys(items).filter(k=>{
  const matchTab=marketTab==='owned'?unlockedSet.has(k):!unlockedSet.has(k)
  return matchTab&&(!catFilter||catFilter===items[k].category)&&items[k].name.toLowerCase().includes(query.toLowerCase())
 }).sort((a,b)=>weatherPct(b)-weatherPct(a)||(order.get(b)||0)-(order.get(a)||0)))
}
let marketShown=36
function refreshGoods(reset=false){
 if(reset){marketShown=36;$('list').scrollTop=0}
 $('list').innerHTML=listing()
}
function setMarketUnit(u){
 marketUnit=u
 for(const el of document.querySelectorAll('.stallUnits button'))el.setAttribute('aria-pressed',el.dataset.unit===u)
 refreshGoods()
}
function marketRefillButton(){
 const cost=db.menu?.length&&quickQuote().cost
 return cost?btn('☎ Bảnh · '+cost+' 🐟','showQuick()','quickStock'):''
}
function market(){
 const count=ensureUnlockedIngredients().length,pass=hasMarketPass(),c=cartTotals()
 return `<section class="bearShop">
  <header class="stallHead">${link('‹','home','round')}<h2>${tr('Sạp Bác Gấu','Bear’s Market')}</h2>${link(tr('Tủ lạnh','Fridge'),'fridge','chip')}</header>
  ${marketStageHtml()}
  <div class="stallStrip"><span id="mktWallet">${wallet()}</span>
   ${c.pct?`<b id="stallDiscount">−${Math.round(c.pct*100)}%</b>`:''}
   <span id="quickStock">${marketRefillButton()}</span>
  </div>
  ${marketRaceHudHtml(false)}
  <div class="stallStock">
   <div class="stallTabs">${btn(tr(`Quầy hàng · ${count}`,`My items · ${count}`),"marketTab='owned';render()",marketTab==='owned'?'stallActive':'')}
    ${btn(tr(`Mở khóa · ${Object.keys(items).length-count}`,`Unlock · ${Object.keys(items).length-count}`),"marketTab='unlock';render()",marketTab==='unlock'?'stallActive':'')}</div>
   <div class="mktFilterRow"><input type="search" placeholder="${tr('Tìm nguyên liệu…','Find ingredients…')}" value="${esc(query)}" oninput="query=this.value;refreshGoods(true)"><select aria-label="${tr('Nhóm hàng','Category')}" onchange="catFilter=this.value;refreshGoods(true)"><option value="">${tr('Tất cả nhóm','All categories')}</option>${categories.map(n=>'<option '+(n===catFilter?'stallActive':'')+'>'+n+'</option>').join('')}</select></div>
   ${marketTab==='owned'?`<div class="stallUnits">${[['retail',tr('Lẻ','Small')],['mid',tr('Vừa','Medium')],['bulk',tr('Mua sỉ','Bulk')]].map(([u,l])=>`<button data-unit="${u}" aria-pressed="${marketUnit===u}" onclick="setMarketUnit('${u}')">${l}</button>`).join('')}</div>`:''}
   <div id="list">${listing()}</div>
   <div class="stallExtras">
    ${btn(tr("Thiếu 1 loại","One away"),"missingIdeas()","chip")}
    ${level()>=10&&pass?btn(tr('Bột nấm','Mushroom powder')+' × '+(db.powder||0)+' · 8 🐟','buyMushroom()','chip'):''}
    ${btn(tr('Đi chợ 3D','3D river run'),'openMarket3D()','chip')}
    ${btn(tr('Sức chứa tủ','Storage'),'openMarketReceipt()','chip')}
   </div>
  </div>
  <div id="cartBox">${cartBoxHtml()}</div>
 </section>`
}
const required=o=>Object.entries(getDish(o.recipe).req)
function stationOf(d){return d?.stationMeta||STATION_META[d?.station||'pot']||STATION_META.pot}
function cookingTicket(o,g,d){
 const table=orderLocation(o)
 return `<header class="cookTicket">
  <button class="backKitchen" onclick="go('home')" aria-label="${tr('Về gian bếp','Back to kitchen')}">‹ <span>${tr('Bếp','Home')}</span></button>
  <div class="ticketDish"><b>${esc(d.name)}</b><small>${esc(g.name)} · ${table}</small></div>
  ${ensureShift().active?`<div id="dishWait" role="timer"><small>${tr('Còn chờ','Time left')}</small><strong></strong></div>`:''}
 </header>`
}
function paintDishWait(o){
 const timer=$('dishWait')
 if(!timer||!o)return
 if(finishingOrder(o)){
  timer.className=''
  timer.querySelector('small').textContent=tr('Cuối ca','Closing')
  timer.querySelector('strong').textContent='∞'
  timer.style.setProperty('--wait','100%')
  return
 }
 const pi=patienceInfo(o)
 timer.className=pi.tone
 timer.querySelector('strong').textContent=Math.floor(pi.left/60)+':'+String(pi.left%60).padStart(2,'0')
 timer.style.setProperty('--wait',pi.ratio*100+'%')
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
function selectPrep(i){
 const o=current()
 if(route!=='cook'||!o?.prep||o.prep.stage!==1||!required(o)[i])return
 o.prep.focus=i
 render()
}
function finishIngredient(o,i,result){
 const p=o.prep,reqs=required(o)
 p.focus=i
 save()
 const workspace=$('prepWorkspace')
 if(!workspace)return
 const tab=workspace.querySelectorAll('.prepTab')[i]
 tab.classList.add('prepared')
 tab.classList.toggle('offTarget',!!result&&result.tier!=='ok')
 tab.querySelector('small').textContent=prepTabLabel(p.cut[i],reqs[i][1])
 const done=reqs.filter((_,j)=>p.cut[j]>0).length
 $('toPotBtn').hidden=done!==reqs.length
 $('prepProgress').textContent=done+' / '+reqs.length
 if(result){
  const display=$('cutFeedback')
  display.innerHTML=cutVerdict(result.grams,reqs[i][1],i)
  display.firstElementChild.classList.add('justCut')
 }
}
function prepTabLabel(amount,target){
 if(!amount)return target+' g'
 return (sliceIngScore(amount,target).tier==='ok'?'✓ ':'! ')+amount+' g'
}
function directPrepMeta(id){
 const it=items[id]||{},cat=it.category||'',low=(it.name||'').toLowerCase()
 if(low.includes('trứng'))return {ic:'🥚',vi:'Đập & lấy',en:'Crack & prep',subVi:'Nguyên liệu tươi — không cần cắt thớt',subEn:'Fresh egg — crack directly, no slicing'}
 if(cat==='Dầu & Mỡ'||cat==='Đồ uống'||low.includes('nước')||low.includes('sữa')||low.includes('mắm')||low.includes('dấm')||low.includes('giấm')||low.includes('sốt'))return {ic:'🫗',vi:'Rót đúng',en:'Pour',subVi:'Chất lỏng / xốt — rót trực tiếp chuẩn lượng',subEn:'Liquid / sauce — pour directly'}
 if(cat==='Đã chế biến'||low.includes('hộp')||low.includes('lon'))return {ic:'🥫',vi:'Khui & lấy',en:'Open & measure',subVi:'Đồ đóng hộp/chế biến — lấy đúng lượng',subEn:'Canned / prepared — open & measure'}
 if(cat==='Ngũ cốc & Tinh bột'||cat==='Đậu & Hạt')return {ic:'🌾',vi:'Đong phần',en:'Portion',subVi:'Hạt / mì / ngũ cốc — đong chuẩn gram',subEn:'Grains / noodles — portion directly'}
 return {ic:'🥄',vi:'Múc đủ',en:'Scoop',subVi:'Gia vị / đồ đong — không cần cắt thớt',subEn:'Spice / pantry — scoop directly'}
}
function wholePortion(id,i,amount,target){
 const ready=amount===target
 return `<div class="wholePortion" id="directPrep${i}">
  <button type="button" aria-label="${esc(items[id].name)} · ${target} g" onclick="doDirectPrep(${i},${target})" ${ready?'disabled':''}>
   ${art(id,280)}
   <span class="portionHint" role="status">${portionHint(ready,target)}</span>
  </button>
 </div>`
}
function portionHint(ready,target){
 return ready?'✓ '+tr(`Đã lấy ${target} g`,`Prepared ${target} g`):tr(`Chạm để lấy ${target} g`,`Tap to take ${target} g`)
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
 finishIngredient(o,i)
 const button=$('directPrep'+i)?.querySelector('button')
 if(!button)return
 const hint=button.querySelector('.portionHint')
 if(hint){
  hint.textContent=portionHint(true,target)
  button.disabled=true
 }else button.textContent='✓ '+target+' g'
}
function cook(){
 const o=current()
 if(!o){
  return head(tr('Cắt & nấu','Slice & Cook'),'','home')+
   panel(tr('Hiện chưa có món nào chờ nấu. Về Gian bếp hoặc bấm Mời khách để nhận đơn mới nhé!','No order waiting to cook yet. Return to Kitchen or invite a guest!'))+
   btn(tr('Về Gian bếp','Back to Kitchen'),"go('home')",'cta')
 }
 if(!readyToCook(o)&&ensureShift().active)return orders()
 const d=getDish(o.recipe),g=guest(o.guest),sm=stationOf(d)
 const title=cookingTicket(o,g,d)
 const chk=RecipeInventoryEngine.validateDishStock(o.recipe)
 if(!chk.ok){
  const rows=chk.items.map(it=>`<div class="stockRow ${it.ok?'ok':'miss'}">
   <div class="stockRowInfo">${art(it.slug,38)}<div><b>${it.name}</b><small>${tr('Cần','Need')} ${it.need} g · ${tr('Trong tủ','In fridge')} ${it.have} g</small></div></div>
   ${it.ok?`<span class="stockBadgeOk">✓ ${tr('Đủ','OK')}</span>`:btn(it.unlocked?`${tr('Thiếu','Short')} ${it.deficit}g ＋`:tr('🔓 Mở khóa','🔓 Unlock'),it.unlocked?`lot('${it.slug}')`:`marketTab='unlock';query='';catFilter='';go('market')`,'chip')}
  </div>`).join('')
  const missGrams=chk.items.reduce((s,it)=>s+(it.deficit||0),0)
  const tightFridge=missGrams>fridgeFree()&&fridgeUsed()>0
  return title+cookRecipeStrip(d)+(o.group?btn(callBanhLabel(),'showQuick()','cta'):'')+`<section class="card stockCheckCard">
   <b>🚫 ${tr('Thiếu nguyên liệu — Không thể cắt & phục vụ món này!','Missing ingredients — Cannot prep or serve!')}</b>
   <small>${tr('Tủ lạnh phải có đủ 100% các nguyên liệu cấu thành món ăn trước khi sơ chế.','Your Fridge must hold 100% of this dish’s required ingredients before prepping.')}</small>
   <div class="stockCheckList">${rows}</div>
   ${tightFridge?`<div class="capWarn"><span>${tr(`Tủ chỉ còn trống <b>${fridgeFree().toLocaleString('vi-VN')} g</b> (cần thêm ${missGrams.toLocaleString('vi-VN')} g).`,`Only <b>${fridgeFree()} g</b> free (need ${missGrams} g).`)}</span>${btn(tr('🧹 Dọn tủ (40%)','🧹 Clear (40%)'),'openFridgeCleaner()','chip sellBtn')}</div>`:''}
  </section>`+btn(hasMarketPass()?tr('🛒 Vào Sạp Chợ mua nguyên liệu thiếu →','🛒 Buy Missing at Market Stall →'):tr('🚶 Vượt Đi Chợ 3D để mua đồ thiếu →','🚶 Run 3D Market to Buy Missing →'),`goMarketForMissing('${o.recipe}')`,'cta')+(!o.group?btn(callBanhLabel(),'showQuick()','line'):'')+rescue()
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
 const first=reqs.findIndex((_,j)=>!p.cut[j])
 const i=reqs[p.focus]?p.focus:Math.max(first,0)
 const [k,n]=reqs[i],total=availableGrams(k,o)
 const direct=ensureShift().help||items[k]?.prep==='direct'||total===n
 const tabs=reqs.map(([id,target],j)=>`<button class="prepTab ${p.cut[j]?'prepared'+(sliceIngScore(p.cut[j],target).tier==='ok'?'':' offTarget'):''}" aria-pressed="${j===i}" onclick="selectPrep(${j})" aria-label="${esc(items[id].name)} · ${target} g">
  ${art(id,36)}<small>${prepTabLabel(p.cut[j],target)}</small></button>`).join('')
 return `<section class="prepRoom">${title}
  <div id="prepWorkspace">
   <div class="prepTop"><b>${tr('Sơ chế','Prep')} <span id="prepProgress">${done} / ${reqs.length}</span></b>
    ${btn(sm.icon+' '+tr('Công thức','Recipe')+' ›',`openCookStepsModal('${o.recipe}')`,'chip')}</div>
   <div class="prepNav">
    ${reqs.length>1?`<button class="prepArrow" id="prepPrev" aria-label="${tr('Nguyên liệu trước','Previous ingredient')}" onclick="selectPrep(${i-1})" ${i===0?'disabled':''}>←</button>`:''}
    <div class="prepTabs">${tabs}</div>
    ${reqs.length>1?`<button class="prepArrow" id="prepNext" aria-label="${tr('Nguyên liệu tiếp theo','Next ingredient')}" onclick="selectPrep(${i+1})" ${i===reqs.length-1?'disabled':''}>→</button>`:''}
   </div>
   ${direct?'':`<div id="cutFeedback" role="status">${p.cut[i]?cutVerdict(p.cut[i],n,i):`<div class="cutHint">${seasonArt.knife||''} ${tr('Kéo dao từ mép này sang mép kia','Swipe from edge to edge')}</div>`}</div>`}
   <div class="prepTask" aria-live="polite"><div><b>${esc(items[k].name)}</b><small>${tr('Có sẵn','Available')} · ${total} g</small></div>
    <div><small>${tr('Cần lấy','Target')}</small><strong>${n} g</strong></div></div>
   <div class="prepSurface">${total===n?wholePortion(k,i,p.cut[i],n):direct?directPrepBoard(k,i,p.cut[i],n):sliceBoard(k,i,p.cut[i],total,n)}</div>
   <div class="prepActions">
    <button id="toPotBtn" class="cta readyPulse" ${allReady?'':'hidden'} onclick="putInPot()">${tr(sm.toBtnVi,sm.toBtnEn)}</button>
    ${db.recipes[o.recipe].stars>=3?btn(tr('★ Nấu tự động','★ Auto Cook'),'serve(true)','chip'):''}
    ${reqs.length>1&&!allReady?`<small class="prepHelp">${tr('Chạm mũi tên hoặc chọn nguyên liệu.','Tap an arrow or choose an ingredient.')}</small>`:''}
   </div>
  </div></section>`
}
function season(i,d){const t=current().prep.taste;t[i]=Math.max(0,Math.min(5,+(t[i]+d).toFixed(1)));render(true)}
function serve(auto=false){
 const o=current()
 if(!o||route!=='cook'||(ensureShift().active&&!readyToCook(o)))return
 const p=o.prep,g=guest(o.guest),d=getDish(o.recipe),sm=stationOf(d),a=required(o)
 if(!p||(auto?db.recipes[o.recipe].stars<3:p.stage!==2))return
 const chk=RecipeInventoryEngine.validateDishStock(o.recipe)
 if(!chk.ok){toast(tr('🚫 Thiếu nguyên liệu trong tủ lạnh! Không thể phục vụ.','🚫 Missing ingredients in Fridge! Cannot serve.'));return render()}
 if(auto){p.cut=a.map(x=>x[1]);p.taste=g.taste.slice()}
 if(a.some(([k],i)=>!p.cut[i]||availableGrams(k,o)<p.cut[i])){toast(tr('🚫 Không đủ gram trong tủ lạnh!','🚫 Not enough grams in Fridge!'));return render()}
 const ev=RecipeInventoryEngine.evaluateDishScore(o,g,d)
 const grade=ev.grade,tol=ev.tol
 if(grade||o.strikes)a.forEach(([k],i)=>gain(k,-Math.max(0,a[i][1]-(o.delivery?.[k]||0))))
 const hadVariety=ensureShift().varietyPrize
 const beforeTypes=db.servedTypes.length
 const h=resolveOrder(queue().indexOf(o),grade,ev)
 if(o.place)focusedDiner=hallOrders()[0]||null
 const delivered=grade&&ensureShift().active&&readyToCook(o)
 if(!delivered)go(o.place?'home':'orders')
 const sh=ensureShift(),shiftDone=shiftFinished()
 const over=g.taste.map((n,i)=>p.taste[i]-n>tol?FLAVOR_LABELS[i].toLowerCase():null).filter(Boolean)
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
 const report=delivered?(title,html)=>serveScene(o,h,title,html):show
 report(['Chưa đạt','Đạt chuẩn','Hoàn hảo'][grade]+` · ${ev.totalScore}đ`,
  `<div class="serveHero">${icon(g.id,96,false,o.fur)}${dishImg(o.recipe,76,'serveDish')}</div>
   <div class="serveMetaRow"><span class="stationBadge st-${sm.id}">${sm.icon} ${tr(sm.nameVi,sm.nameEn)}</span>${p.acted?`<small>✨ ${tr('Kỹ thuật chuẩn (+5đ)','Pro technique (+5pts)')}</small>`:''}</div>
   ${grade&&(weatherBonus(d)||(!hadVariety&&sh.varietyPrize))?`<div class="saleNews">${weatherTag(weatherBonus(d))} ${weatherBonus(d)?tr('giá theo thời tiết','weather price'):''} ${!hadVariety&&sh.varietyPrize?tr('🌿 Đủ vị!','🌿 Variety!')+' +'+sh.varietyPrize+' 🐟':''}</div>`:''}
   ${db.servedTypes.length>beforeTypes?`<div class="saleNews">🌱 ${tr('Lần đầu bán','First sale')} · ${db.servedTypes.slice(beforeTypes).map(id=>esc(items[id].name)).join(', ')}</div>`:''}
   ${scoreCard}
   <div class="serveSpeech">“${esc(dLine)}”</div>`+tasteChart(g.taste,p.taste,tol)+panel(payBreakdown+(sh.active&&sh.rush?' · ✨ +20% Giờ Đông Khách':''))+(shiftDone?btn('Xem Tổng kết Ca','endRealShift()','cta'):btn('Về quầy','closeSheet()','cta')))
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
 const menu=(sh.active?db.menu:Object.keys(db.recipes)).filter(k=>!academyMeals.has(k)&&getDish(k)&&unlockedDish(getDish(k)))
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
 if(db.wash)return openWash()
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
