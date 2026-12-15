
const art=(id,w=68)=>ingSvg(id,w)
const label=id=>items[id].name+' · '+grams(id)+' g'
const packSize=id=>items[id]?.pack||500
const packPrice=(id,g)=>items[id]?.price?Math.max(1,Math.round(items[id].price*(g/500))):0
function lot(id){
 const x=items[id],free=fridgeFree(),nxt=nextFridgeTier(),pk=packSize(id)
 const needUp=free<pk
 show(label(id),art(id,105)+`<small style="text-align:center;margin-bottom:6px">Tủ lạnh còn trống: <b>${free.toLocaleString('vi-VN')} g</b> / ${fridgeCap().toLocaleString('vi-VN')} g</small>`+
 [pk,pk*2].map(n=>{
  const over=fridgeUsed()+n>fridgeCap(),cost=packPrice(id,n)
  return btn((over?'🔒 Hết chỗ · ':'＋ ')+n+' g · '+(cost?cost+' Cá':'Vườn nhà miễn phí'),`buy('${id}',${n})`,over?'line':'cta')
 }).join('')+
 (needUp&&nxt?btn(`Nâng cấp ${nxt.name} (${nxt.cap/1000}kg) →`,'openFridgeUpgrade()','cta'):'')+
 (grams(id)>0&&grams(id)<50&&x.price?btn('Cho mèo ăn phần lẻ',`earnXP(5);db.fridgeGrams['${id}']=0;render()`,'line'):''))
}
function buy(id,n){
 if(fridgeUsed()+n>fridgeCap()){toast(`Tủ lạnh đầy (còn trống ${fridgeFree().toLocaleString('vi-VN')} g)! Nâng cấp Tủ lạnh ở Cửa hàng nhé.`);return}
 if(spendCurrency('fish',packPrice(id,n),'Mua nhanh '+items[id].name)){gain(id,n);render(true);toast(label(id))}
}
let marketCart={},marketUnit=1,market3dOpen=false,marketTab='owned',returnToCook=false

function goMarketForMissing(recipeKey){
 const d=getDish(recipeKey)
 if(!d)return
 marketTab='owned';returnToCook=true
 Object.entries(d.req).forEach(([id,need])=>{
  if(grams(id)<need){
   if(!isIngUnlocked(id))ensureUnlockedIngredients().push(id)
   const pk=packSize(id),add=Math.ceil((need-grams(id))/pk)*pk
   marketCart[id]=Math.max(marketCart[id]||0,add)
  }
 })
 save();go('market')
}
function unlockMarketIng(id){
 if(isIngUnlocked(id))return
 const rawP=ingredientUnlockPrice(id)
 const mv=bestVoucher('market')
 const finalP=mv?Math.max(1,Math.round(rawP*(1-mv.pct))):rawP
 if(!spendCurrency('fish',finalP,'Mở khóa nguyên liệu '+items[id].name)){
  setBearAnim('worry',tr('Chưa đủ Cá để mở khóa nguyên liệu này rồi!','Not enough Fish to unlock this ingredient!'))
  return
 }
 if(mv)consumeVoucher(mv.id)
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
 if(returnToCook){returnToCook=false;go('cook')}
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
   <div class="unitRow">${[1,2].map(u=>btn(u===1?tr('1 lô chuẩn','1× Pack'):tr('2 lô lớn','2× Pack'),`marketUnit=${u};if($('list'))$('list').innerHTML=listing();if($('cartBox'))$('cartBox').innerHTML=cartBoxHtml()`,'chip'+(marketUnit===u?' on':''))).join('')}</div>
  </div>
  ${vTags.length?`<div class="mktVoucherPills">${vTags.map(t=>`<span class="mvPill">${t}</span>`).join('')}</div>`:''}
  ${c.entries.length?`<div class="cartItems">${c.entries.map(([id,g])=>`<span class="cPill">${items[id].name} <b>${g}g</b> <i onclick="cartAdd('${id}',-${g})">×</i></span>`).join('')}</div>`:''}
  <div class="mktPayRow">
   ${c.entries.length?btn(tr('Xóa','Clear'),'cartClear()','chip'):''}
   ${over&&nxt
    ? btn(`🔒 ${tr('Tủ đầy · Nâng cấp tủ →','Fridge Full · Upgrade →')}`,'openFridgeUpgrade()','cta mktPayBtn')
    : btn(`🛒 ${tr('Thanh toán & Cất Tủ lạnh','Checkout & Store in Fridge')}${c.finalCost?` (${c.finalCost} 🐟)`:''}`,'checkoutCart()','cta mktPayBtn')}
  </div>
 </section>`
}

function openMarket3D(){
 market3dOpen=true
 const m3dSrc=location.protocol==='file:'?'../M%C3%A8o%20%C4%91%E1%BA%A7u%20b%E1%BA%BFp%20qua%20%C4%91%C6%B0%E1%BB%9Dng.html':'./market3d.html'
 show(tr('🚶 Đi Chợ 3D Qua Sông','🚶 3D River Market Run'),
  `<div class="m3dWrap">
   <p class="m3dSub">${tr('Vượt 18 hàng tới Cổng Chợ để nhặt thêm Cá 🐟 và nhận Mã giảm giá -10% Qua cầu!','Cross 18 rows to the Market Gate to earn bonus Fish & a -10% Bridge Discount!')}</p>
   <iframe id="market3dFrame" class="m3dFrame" title="Đi chợ 3D" src="${m3dSrc}"></iframe>
   <div class="m3dFoot">
    ${btn(tr('Về Chợ Sỉ (Không giảm giá)','Back to Market'),'closeMarket3D()','line')}
   </div>
  </div>`)
}
function closeMarket3D(){market3dOpen=false;closeSheet()}
function handleMarketBridge(data){
 if(!data||data.type!=='market_arrived')return
 const fishGain=Math.max(0,Number(data.collectedFish||data.fish||0))
 const disc=Math.max(0,Math.min(.25,Number(data.marketDiscount||data.discount||0)))
 if(fishGain>0)earnCurrency('fish',fishGain,'Nhặt Cá Chợ 3D')
 if(disc>0){
  // Replace older bridge voucher if present
  db.vouchers=ensureVouchers().filter(v=>v.code!=='BRIDGE10')
  addVoucher({code:'BRIDGE10',label:tr(`Mã Qua Cầu 3D · Giảm ${Math.round(disc*100)}% Chợ Sỉ`,`3D Bridge Pass · ${Math.round(disc*100)}% off Market`),target:'market',pct:disc})
 }
 save()
 closeMarket3D()
 go('market')
 setBearAnim('deal',tr(`Hoan hô! +${fishGain} Cá & Mã giảm -${Math.round(disc*100)}% Qua cầu áp ngay!`,`Yay! +${fishGain} Fish & -${Math.round(disc*100)}% Bridge Pass active!`))
 toast(tr(`🎉 Từ Chợ 3D về: +${fishGain} Cá${disc?` & Mã giảm -${Math.round(disc*100)}% Qua cầu`:''}!`,`🎉 Back from 3D Market: +${fishGain} Fish${disc?` & -${Math.round(disc*100)}% Bridge Pass`:''}!`))
}
addEventListener('message',e=>{if(e.data?.type==='market_arrived')handleMarketBridge(e.data)})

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
 const stepG=packSize(k)*marketUnit
 const qty=Math.round(inCart/stepG)
 const unitPrice=packPrice(k,stepG)
 const needTag=needed.has(k)?`<span class="mktNeedBadge">${tr('Thiếu cho món!','Needed!')}</span>`:menuUsed.has(k)?`<span class="mktMenuBadge">${tr('Thực đơn','Menu')}</span>`:''
 return `<article class="mktTile ${inCart?'inCart':''} ${needed.has(k)?'isNeeded':''}">
  <span class="mktUnitBadge">${stepG>=1000?(stepG/1000)+'kg':stepG+'g'}</span>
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
    <span class="stepNum">${qty}</span>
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
 const unlockedN=ensureUnlockedIngredients().length,totalN=Object.keys(items).length
 return head(tr('Chợ Nguyên Liệu','Wholesale Market'),link(tr('Mở tủ','Fridge'),'fridge','chip'))+
 jitTip('market','Mẹo Gian Hàng Bác Gấu','Tab "Sạp Đã Mở" hiện nguyên liệu cho thực đơn đang có. Sang tab "Mở Khóa Phôi" để mở nguyên liệu mới rồi đem đi Đập Hộp Món Ăn!','Bear Stall Tip','Unlocked tab prioritizes items for your menu. Unlock new ingredients to forge dishes in the Dish Box!')+
 marketStageHtml()+
 row(`<span id="mktWallet">${wallet()}</span>`,btn(tr('🚶 Đi Chợ 3D (+Cá & -10%)','🚶 3D River (+Fish & -10%)'),'openMarket3D()','chip m3dMiniBtn'))+
 `<div class="tabs mktTabs">${btn(tr(`Sạp đã mở (${unlockedN})`,`Unlocked (${unlockedN})`),"marketTab='owned';render(true)",marketTab==='owned'?'on':'')}${btn(tr(`🔓 Mở khóa phôi (${totalN-unlockedN})`,`🔓 Unlock (${totalN-unlockedN})`),"marketTab='unlock';render(true)",marketTab==='unlock'?'on':'')}</div>`+
 `<div id="mktCapWrap">${fridgeCapBar()}</div>`+
 (marketTab==='owned'?`<div id="cartBox">${cartBoxHtml()}</div>`:'')+
 `<div class="mktFilterRow"><input placeholder="${tr('Tìm nguyên liệu…','Search ingredients…')}" value="${esc(query)}" oninput="query=this.value;$('list').innerHTML=listing()"><select onchange="catFilter=this.value;render()"><option value="">${tr('Tất cả danh mục','All categories')}</option>${categories.map(n=>'<option '+(n===catFilter?'selected':'')+'>'+n+'</option>').join('')}</select></div>`+
 `<div id="list">${listing()}</div>`
}
const required=o=>Object.entries(getDish(o.recipe).req)
function cookStepper(o,stage){
 const tbl=o.place?`${tr('Bàn','Tbl')} ${o.place[0]+1}`:tr('Quầy','Counter')
 const steps=[
  {done:true,txt:`✓ ${tr('Nhận đơn','Order')} (${tbl})`},
  {done:stage>1,cur:stage===1,txt:`🔪 ${tr('1. Cắt thớt','1. Slice')}`},
  {done:false,cur:stage===2,txt:`🍲 ${tr('2. Nồi & Bưng','2. Pot & Serve')}`}
 ]
 return `<div class="cookStepper" aria-label="Tiến trình nấu">${steps.map(s=>`<span class="${s.cur?'cur':s.done?'done':''}">${s.txt}</span>`).join('<i>›</i>')}</div>`
}
function updatePotBtnState(){
 const btnEl=$('toPotBtn')
 if(!btnEl||route!=='cook')return
 const o=current(),reqs=required(o),cut=o?.prep?.cut||[]
 const done=reqs.filter((_,i)=>cut[i]>0).length,allReady=done===reqs.length
 btnEl.classList.toggle('readyPulse',allReady)
 btnEl.classList.toggle('notReady',!allReady)
 btnEl.textContent=allReady
  ? tr('🍲 Đã cắt xong! Cho vào nồi nấu →','🍲 Sliced! Put Into Pot →')
  : tr(`✂ Kéo dao cắt đủ nguyên liệu (${done}/${reqs.length}) để vào nồi`,`✂ Slice all ingredients (${done}/${reqs.length}) first`)
}
function directPrepBoard(id,i,amount,target){
 const done=amount>0
 return `<div class="directPrepCard ${done?'done':''}" id="directPrep${i}">
  <div class="dpHero">${art(id,64)}<div><b>${items[id].name}</b><small>${tr('Đồ đong/rót/khui lon — không cần cắt thớt','Measure/Pour/Open — no slicing needed')}</small></div></div>
  ${btn(done?`✓ ${tr(`Đã đong đủ ${amount} g`,`Measured ${amount} g`)}`:`🥣 ${tr(`Đong đủ ${target} g vào nồi`,`Measure ${target} g into Pot`)}`,`doDirectPrep(${i},${target})`,done?'chip on':'cta')}
 </div>`
}
function doDirectPrep(i,target){
 const o=current()
 if(!o?.prep)return
 o.prep.cut[i]=target
 save()
 render(true)
 const reqs=required(o)
 if(reqs.every((_,idx)=>o.prep.cut[idx]>0))toast(tr('🥣 Đã chuẩn bị xong! Bấm "Cho vào nồi nấu →" để nêm gia vị!','🥣 Prepped! Tap "Put Into Pot →" to season!'))
}
function cook(){
 const o=current(),d=getDish(o.recipe),g=guest(o.guest)
 const title=head(d.name,'','orders')+cookStepper(o,o.prep?.stage||1)+note(g.name+' · '+tastes(g),g.id)
 const missing=required(o).filter(([k,n])=>grams(k)<n)
 if(missing.length)return title+panel(tr('Thiếu nguyên liệu trong tủ lạnh! Hãy ghé Chợ Mua Sỉ hoặc Đi Chợ 3D để bổ sung.','Missing ingredients in your Fridge! Visit Market or 3D River Run.'))+btn(tr('🛒 Đi Chợ mua đủ đồ thiếu →','🛒 Buy Missing in Market →'),`goMarketForMissing('${o.recipe}')`,'cta')+missing.map(([id,n])=>btn(label(id)+' / '+n+' g ＋',`lot('${id}')`,'line')).join('')+rescue()
 if(!o.prep)o.prep={cut:[],lines:[],taste:[0,0,0,0],stage:1,dropped:false,waterUsed:0}
 const p=o.prep
 if(p.stage===2)return potStage(o,g,d)
 const reqs=required(o),done=reqs.filter((_,i)=>p.cut[i]>0).length,allReady=done===reqs.length
 return title+ftueBanner('cook')+'<h3>1 / 2　'+tr('Sơ chế nguyên liệu','Step 1/2 · Prep Ingredients')+'</h3>'+reqs.map(([k,n],i)=>{
  const isDirect=items[k]?.prep==='direct'
  return panel(`${row('<b>'+items[k].name+' · '+grams(k)+' g</b>',tr('Mục tiêu ','Target ')+n+(isDirect?' g':' ± 20 g'))}${isDirect?directPrepBoard(k,i,p.cut[i],n):sliceBoard(k,i,p.cut[i],grams(k),n)}`)
 }).join('')+
 `<button id="toPotBtn" class="cta ${allReady?'readyPulse':'notReady'}" onclick="putInPot()">${allReady?tr('🍲 Đã sơ chế xong! Cho vào nồi nấu →','🍲 Prepped! Put Into Pot →'):tr(`✂ Hoàn tất sơ chế (${done}/${reqs.length}) để cho vào nồi`,`✂ Finish prep (${done}/${reqs.length}) first`)}</button>`+
 (db.recipes[o.recipe].stars>=3?btn(tr('★ Nấu tự động','★ Auto Cook'),'serve(true)','cta'):'')
}
function season(i,d){const t=current().prep.taste;t[i]=Math.max(0,Math.min(5,+(t[i]+d).toFixed(1)));render(true)}
function serve(auto=false){
 const o=current(),p=o.prep,g=guest(o.guest),d=getDish(o.recipe),a=required(o)
 if(!p||(auto?db.recipes[o.recipe].stars<3:p.stage!==2))return
 if(auto){p.cut=a.map(x=>x[1]);p.taste=g.taste.slice()}
 if(a.some(([k],i)=>grams(k)<p.cut[i]))return render()
 const delta=Math.max(...a.map(([,n],i)=>Math.abs(p.cut[i]-n)))
 const diff=Math.max(...g.taste.map((n,i)=>Math.abs(n-p.taste[i])))
 const grade=delta<=10+2*db.cat.skills[2]&&diff<=perfectTol()?2:delta<=20&&diff<=1?1:0
 a.forEach(([k],i)=>gain(k,-p.cut[i]))
 const h=resolveOrder(queue().indexOf(o),grade)
 if(o.place)focusedDiner=hallOrders()[0]||null
 go(o.place?'home':'orders')
 const sh=ensureShift(),shiftDone=sh.active&&sh.served>=sh.maxGuests&&!hallOrders().length
 const tol=perfectTol()
 const over=g.taste.map((n,i)=>p.taste[i]-n>tol?FLAVOR_LABELS[i].toLowerCase():null).filter(Boolean)
 const dLine=guestDialogue(g,'serve_'+grade,{dish:d,over,left:h.left})
 const payBreakdown=grade
  ? `<b>+${h.baseFish||h.fish} ${tr('Cá','Fish')}</b>${h.tipFish?` + <b class="tipTag">+${h.tipFish} ${tr('Cá Tip ✨','Tip ✨')}</b>`:''}　+${10*grade} EXP　+${grade} ♥${h.bell?`　+${h.bell} 🔔`:''}${h.ticket?`　+${h.ticket} 🎟`:''}`
  : (h.left?tr('Khách đã rời quầy.','Guest left the counter.'):tr('Còn một cơ hội. Hãy chỉnh lượng và vị cho đúng.','One more try — adjust portion and seasoning.'))
 show(['Chưa đạt','Đạt chuẩn','Hoàn hảo'][grade],`<div class="serveHero">${icon(g.id,96)}${dishImg(o.recipe,76,'serveDish')}</div><div class="serveSpeech">“${esc(dLine)}”</div>`+tasteChart(g.taste,p.taste,tol)+panel(payBreakdown+(sh.active&&sh.rush?' · ✨ +20% Giờ Đông Khách':''))+(shiftDone?btn('Xem Tổng kết Ca','endRealShift()','cta'):btn('Về quầy','closeSheet()','cta')))
 if(db.settings.sound&&window.AudioContext){const ctx=new AudioContext(),a=ctx.createOscillator(),v=ctx.createGain();a.frequency.value=grade?660:220;v.gain.value=.06;a.connect(v).connect(ctx.destination);a.start();a.stop(ctx.currentTime+.16);a.onended=()=>ctx.close()}
}

function rescue(){
 return db.currencies.fish<85&&(db.advance||0)<200?btn('Ứng 100 Cá · Trả dần bằng tiền món','advance()','line'):''
}
function advance(){
 if(db.currencies.fish>=85||(db.advance||0)>=200)return
 db.advance=(db.advance||0)+100
 earnCurrency('fish',100,'Ứng trước chống kẹt');render()
}
