
const art=(id,w=68)=>ingSvg(id,w)
const label=id=>items[id].name+' · '+grams(id)+' g'
function lot(id){
 const x=items[id],free=fridgeFree(),nxt=nextFridgeTier()
 const needUp=free<500
 show(label(id),art(id,105)+`<small style="text-align:center;margin-bottom:6px">Tủ lạnh còn trống: <b>${free.toLocaleString('vi-VN')} g</b> / ${fridgeCap().toLocaleString('vi-VN')} g</small>`+
 [500,1000].map(n=>{
  const over=fridgeUsed()+n>fridgeCap()
  return btn((over?'🔒 Hết chỗ · ':'＋ ')+n+' g · '+(x.price?x.price*n/500+' Cá':'Vườn nhà miễn phí'),`buy('${id}',${n})`,over?'line':'cta')
 }).join('')+
 (needUp&&nxt?btn(`Nâng cấp ${nxt.name} (${nxt.cap/1000}kg) →`,'openFridgeUpgrade()','cta'):'')+
 (grams(id)>0&&grams(id)<50&&x.price?btn('Cho mèo ăn phần lẻ',`earnXP(5);db.fridgeGrams['${id}']=0;render()`,'line'):''))
}
function buy(id,n){
 if(fridgeUsed()+n>fridgeCap()){toast(`Tủ lạnh đầy (còn trống ${fridgeFree().toLocaleString('vi-VN')} g)! Nâng cấp Tủ lạnh ở Cửa hàng nhé.`);return}
 if(pay(items[id].price*n/500)){gain(id,n);render(true);toast(label(id))}
}
let marketCart={},marketUnit=500,market3dOpen=false

function cartTotals(){
 const entries=Object.entries(marketCart).filter(([,g])=>g>0)
 const gramsSum=entries.reduce((s,[,g])=>s+g,0)
 const rawCost=entries.reduce((s,[id,g])=>s+(items[id]?.price||0)*(g/500),0)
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
 if(c.finalCost>0&&!pay(c.finalCost,'fish')){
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
   <div class="unitRow">${[500,1000].map(u=>btn(u===500?'500g':'1kg',`marketUnit=${u};if($('list'))$('list').innerHTML=listing();if($('cartBox'))$('cartBox').innerHTML=cartBoxHtml()`,'chip'+(marketUnit===u?' on':''))).join('')}</div>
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
 show(tr('🚶 Đi Chợ 3D Qua Sông','🚶 3D River Market Run'),
  `<div class="m3dWrap">
   <p class="m3dSub">${tr('Vượt 18 hàng tới Cổng Chợ để nhặt thêm Cá 🐟 và nhận Mã giảm giá -10% Qua cầu!','Cross 18 rows to the Market Gate to earn bonus Fish & a -10% Bridge Discount!')}</p>
   <iframe id="market3dFrame" class="m3dFrame" title="Đi chợ 3D" src="../M%C3%A8o%20%C4%91%E1%BA%A7u%20b%E1%BA%BFp%20qua%20%C4%91%C6%B0%E1%BB%9Dng.html"></iframe>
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
 if(fishGain>0)db.currencies.fish+=fishGain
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

function stock(ids){return '<div class="mktGrid">'+ids.map(k=>{
 const inCart=marketCart[k]||0
 const qty=Math.round(inCart/marketUnit)
 const unitPrice=items[k].price?Math.round(items[k].price*(marketUnit/500)):0
 return `<article class="mktTile ${inCart?'inCart':''}">
  <span class="mktUnitBadge">${marketUnit===500?'500g':'1kg'}</span>
  <button type="button" class="mktTileBody" onclick="lot('${k}')">
   ${art(k,60)}
   <b>${items[k].name}</b>
   <small class="mktStock">${tr('Trong tủ:','Stock:')} ${grams(k)} g</small>
  </button>
  <div class="mktTileFoot">
   <span class="mktPrice">${unitPrice?`${ico('fish',13)} ${unitPrice} Cá`:tr('Miễn phí','Free')}</span>
   <div class="mktStep">
    <button type="button" class="stepBtn" onclick="cartAdd('${k}',-${marketUnit})" ${inCart?'':'disabled'} aria-label="Giảm">−</button>
    <span class="stepNum">${qty}</span>
    <button type="button" class="stepBtn plus" onclick="cartAdd('${k}',${marketUnit})" aria-label="Thêm">+</button>
   </div>
  </div>
 </article>`
}).join('')+'</div>'}
const categories=[...new Set(Object.values(items).map(x=>x.category))]
let catFilter='',query=''
function listing(){
 return stock(Object.keys(items).filter(k=>(!catFilter||catFilter===items[k].category)&&items[k].name.toLowerCase().includes(query.toLowerCase())))
}
function market(){
 return head(tr('Chợ Nguyên Liệu','Wholesale Market'),link(tr('Mở tủ','Fridge'),'fridge','chip'))+
 jitTip('market','Mẹo Gian Hàng Bác Gấu','Chạm vào Bác Gấu để trò chuyện, bấm + trên từng nguyên liệu để gom Giỏ, hoặc đi Chợ 3D Qua Sông lấy Mã -10%!','Bear Stall Tip','Tap Bear to chat, press + on items to pack your cart, or cross the 3D River for a -10% pass!')+
 marketStageHtml()+
 row(`<span id="mktWallet">${wallet()}</span>`,btn(tr('🚶 Đi Chợ 3D (+Cá & -10%)','🚶 3D River (+Fish & -10%)'),'openMarket3D()','chip m3dMiniBtn'))+
 `<div id="mktCapWrap">${fridgeCapBar()}</div>`+
 `<div id="cartBox">${cartBoxHtml()}</div>`+
 `<div class="mktFilterRow"><input placeholder="${tr('Tìm trong ','Search ')}${Object.keys(items).length}${tr(' nguyên liệu…',' items…')}" value="${esc(query)}" oninput="query=this.value;$('list').innerHTML=listing()"><select onchange="catFilter=this.value;render()"><option value="">${tr('Tất cả danh mục','All categories')}</option>${categories.map(n=>'<option '+(n===catFilter?'selected':'')+'>'+n+'</option>').join('')}</select></div>`+
 `<div id="list">${listing()}</div>`
}
const required=o=>Object.entries(getDish(o.recipe).req)
function cook(){
 const o=current(),d=getDish(o.recipe),g=guest(o.guest)
 const title=head(d.name,'','orders')+note(g.name+' · '+tastes(g),g.id)
 const missing=required(o).filter(([k,n])=>grams(k)<n)
 if(missing.length)return title+panel('Mua thêm nguyên liệu để nấu')+missing.map(([id,n])=>btn(label(id)+' / '+n+' g ＋',`lot('${id}')`,'cta')).join('')+next('Đi chợ','market')+rescue()
 if(!o.prep)o.prep={cut:[],lines:[],taste:[0,0,0,0],stage:1,dropped:false,waterUsed:0}
 const p=o.prep
 if(p.stage===2)return potStage(o,g,d)
 return title+ftueBanner('cook')+'<h3>1 / 2　'+tr('Sơ chế nguyên liệu','Prep & Slice')+'</h3>'+required(o).map(([k,n],i)=>panel(`${row('<b>'+items[k].name+' · '+grams(k)+' g</b>','Mục tiêu '+n+' ± 20 g')}${sliceBoard(k,i,p.cut[i],grams(k),n)}`)).join('')+btn('Đưa vào nồi','putInPot()','cta')+
 (db.recipes[o.recipe].stars>=3?btn('★ Nấu tự động','serve(true)','cta'):'')
}
function season(i,d){const t=current().prep.taste;t[i]=Math.max(0,Math.min(5,+(t[i]+d).toFixed(1)));render(true)}
function serve(auto=false){
 const o=current(),p=o.prep,g=guest(o.guest),a=required(o)
 if(!p||(auto?db.recipes[o.recipe].stars<3:p.stage!==2))return
 if(auto){p.cut=a.map(x=>x[1]);p.taste=g.taste.slice()}
 if(a.some(([k],i)=>grams(k)<p.cut[i]))return render()
 const delta=Math.max(...a.map(([,n],i)=>Math.abs(p.cut[i]-n)))
 const diff=Math.max(...g.taste.map((n,i)=>Math.abs(n-p.taste[i])))
 const grade=delta<=10+2*db.cat.skills[2]&&diff<=perfectTol()?2:delta<=20&&diff<=1?1:0
 a.forEach(([k],i)=>gain(k,-p.cut[i]))
 const h=resolveOrder(queue().indexOf(o),grade)
 go(o.place?'hall':'orders')
 const sh=ensureShift(),shiftDone=sh.active&&sh.served>=sh.maxGuests&&!hallOrders().length
 show(['Chưa đạt','Đạt chuẩn','Hoàn hảo'][grade],`<div class="serveHero">${icon(g.id,96)}${dishImg(o.recipe,76,'serveDish')}</div>`+tasteChart(g.taste,p.taste,perfectTol())+panel(grade?`+${h.fish} Cá　+${10*grade} EXP　+${grade} ♥　+${h.bell} 🔔　+${h.ticket} 🎟${sh.active&&sh.rush?' · ✨ +20% Giờ Đông Khách':''}`:h.left?'Khách đã rời quầy.':'Còn một cơ hội. Hãy chỉnh lượng và vị cho đúng.')+(shiftDone?btn('Xem Tổng kết Ca','endRealShift()','cta'):btn('Về quầy','closeSheet()','cta')))
 if(db.settings.sound&&window.AudioContext){const ctx=new AudioContext(),a=ctx.createOscillator(),v=ctx.createGain();a.frequency.value=grade?660:220;v.gain.value=.06;a.connect(v).connect(ctx.destination);a.start();a.stop(ctx.currentTime+.16);a.onended=()=>ctx.close()}
}

function rescue(){
 return db.currencies.fish<85?btn('Ứng 100 Cá · Trả dần bằng tiền món','advance()','line'):''
}
function advance(){
 if(db.currencies.fish>=85)return
 db.advance=(db.advance||0)+100
 db.currencies.fish+=100;render()
}
