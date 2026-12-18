// Keep each call's SVG rig and keyframes isolated, just like Đại Ca Mun.
function paintBanh(host){
 const root=host.attachShadow({mode:'open'})
 root.innerHTML=banhArt.replace('width="400" height="466"','width="100%" height="100%"')
 if(!db.settings.motion||matchMedia('(prefers-reduced-motion: reduce)').matches){
  const style=document.createElement('style')
  style.textContent='*{animation:none!important}'
  root.append(style)
 }
}
function banhLine(){
 const fee=Math.round((BALANCE.express-1)*100)
 const lines=[
  tr('A lô, Bảnh nghe! Bếp thiếu gì, tớ giao đúng từng gram.','Bảnh here! I’ll send exactly the grams you need.'),
  tr('Túi nhỏ hay đơn lớn, Bảnh tính đúng một chuyến thôi!','A pinch or a party order, it all goes in one trip!'),
  tr(`Giá gốc cộng ${fee}% công giao. Tớ gói hàng nhé?`,`Market price plus ${fee}% delivery. Shall I pack it?`)
 ]
 const bubble=$('banhLine')
 const n=(Number(bubble.dataset.index||0)+1)%lines.length
 bubble.dataset.index=n
 bubble.textContent=lines[n]
 AudioEngine.play('sfx_cat_chef_meow_happy',{rate:1.22,volume:.55})
}
function callBanhLabel(){
 return tr('☎ Gọi Cậu Bảnh · Giao ngay','☎ Call Bảnh · Express')+' '+Math.round(BALANCE.express*100)+'%'
}
function deliveryKey(q){
 return JSON.stringify([q.missing,q.cost,q.loan,db.mun?.loan||0,pendingOrders().filter(o=>Object.keys(o.short||{}).length).map(o=>[o.arrival,o.group,o.recipe])])
}
function showQuick(updated=false){
 const q=quickQuote(),{missing,cost,loan,base}=q
 const entries=Object.entries(missing)
 if(!entries.length)return shiftPanel()
 $('toast').hidden=true
 const orders=pendingOrders().filter(o=>Object.keys(o.short||{}).length)
 const credit=loan&&orders.some(o=>o.group)
 const fish=tr('Cá','Fish'),fee=Math.round((BALANCE.express-1)*100)
 const price=n=>`${n} ${fish}`
 const greeting=updated?tr('Đơn vừa đổi, xem lại giá giúp Bảnh nhé!','The order changed. Check the new quote!'):
  orders.length?tr(`Có ngay! Tớ giao đủ cho ${orders.length} đơn đang thiếu nhé?`,`I can cover all ${orders.length} short orders. Deal?`):
  tr('Bếp hết đồ rồi à? Tớ giao đủ một phần vào tủ nhé!','Running low? I’ll restock one portion for you!')
 const action=loan&&!credit?rescue()||btn(tr('Để tớ đi chợ','I’ll go to market'),'goMarketForPendingMissing()','line'):
  btn((credit?tr('Vay Mun và chốt','Borrow & order'):tr('Chốt đơn','Place order'))+' · '+price(cost),'','cta quickBuy')
 show(tr('Cậu Bảnh','Bảnh'),`<section class="banhCall">
  <div class="banhScene">
   <button id="banhRig" aria-label="${tr('Trò chuyện với Bảnh','Chat with Bảnh')}" onclick="banhLine()"><span id="banhPortrait" style="display:block;height:100%"></span></button>
   <div><small>● ${tr('ĐANG NGHE MÁY','ON THE LINE')}</small><h2>${tr('Cậu Bảnh','Bảnh')}</h2>
   <p id="banhLine" aria-live="polite">${greeting}</p></div>
  </div>
  <div class="banhBill">
   <div class="banhSum"><b>${tr('Phiếu giao gấp','Express order')}</b><small>${tr('Ví','Wallet')} · ${price(db.currencies.fish)}</small></div>
   <div class="banhGoods">${entries.map(([id,n])=>`<div>${art(id,34)}<b>${esc(items[id].name)}</b><span>${n} g</span></div>`).join('')}</div>
   <div class="banhSum"><span>${tr('Giá gốc','Base price')}</span><b>${price(base)}</b></div>
   <div class="banhSum"><span>${tr('Giao ngay','Delivery')} (+${fee}%)</span><b>+${price(cost-base)}</b></div>
   <div class="banhSum banhTotal"><b>${tr('Tổng','Total')} · ${100+fee}%</b><b>${price(cost)}</b></div>
   ${credit?`<div class="banhLoan"><div id="munHelp"></div><div><b>${tr('Mun ứng','Mun lends')} ${price(loan)}</b><small>${tr('Tổng nợ kỳ tới, gồm lãi 10%','Due next, incl. 10% interest')} · ${price(Math.round(((db.mun?.loan||0)+loan)*1.1))}</small></div></div>`:
      loan?`<small>${tr('Còn thiếu','Short by')} ${price(loan)}. ${tr('Mun chỉ ứng tiền giao cho khách đoàn.','Mun covers party orders only.')}</small>`:''}
  </div>
  <footer>${action}${btn(tr('Gác máy','Hang up'),'closeSheet()','line')}</footer>
 </section>`)
 paintBanh($('banhPortrait'))
 if($('munHelp'))paintMun($('munHelp'),'loan')
 const confirm=document.querySelector('.banhCall .quickBuy'),snapshot=deliveryKey(q)
 if(confirm)confirm.onclick=()=>{
  if(!confirm.isConnected||confirm.disabled)return
  confirm.disabled=true
  try{
   const live=quickQuote()
   if(!Object.keys(live.missing).length){closeSheet();return toast(tr('Bếp đã đủ hàng!','Already stocked!'))}
   if(deliveryKey(live)!==snapshot)return showQuick(true)
   buyQuick(cost,loan)
  }finally{confirm.disabled=false}
 }
}
