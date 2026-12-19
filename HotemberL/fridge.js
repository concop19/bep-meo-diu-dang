// The refrigerator maps 1:1 to the 11 real ingredient categories (414 items).
const bins=[
 ['Thịt',['Thịt'],[1,'🍗']],
 ['Hải sản',['Hải sản'],[6,3]],
 ['Sữa & trứng',['Sữa & Trứng'],['🥚','🥛','🧀']],
 ['Đồ chế biến',['Đã chế biến'],['🥫','🥓','🫙']],
 ['Ngũ cốc & bột',['Ngũ cốc & Tinh bột'],[15,'🌾']],
 ['Dầu & chất béo',['Dầu & Mỡ'],['🧈','🫒']],
 ['Rau củ',['Rau củ'],[12,'🥕','🥬']],
 ['Trái cây',['Trái cây'],['🍎','🍊','🍇']],
 ['Đậu & hạt',['Đậu & Hạt'],[2,'🥜']],
 ['Gia vị',['Gia vị'],['🧂','🌶️']],
 ['Đồ uống',['Đồ uống'],['🧃','🥛']]
].map(([title,groups,picture])=>({title,groups,picture,ids:[]}))
for(const [id,item] of Object.entries(items)){
 const bin=bins.find(b=>b.groups.includes(item.category))||bins[6]
 bin.ids.push(id)
}
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').trim()
const weigh=n=>n.toLocaleString('vi-VN')+' g'
const binWeight=b=>b.ids.reduce((sum,id)=>sum+grams(id),0)
const fruitIcons={tao:'🍎',le:'🍐',dua:'🍍',dua_2:'🥥',dua_hau:'🍉',cam:'🍊',xoai:'🥭',chuoi:'🍌',nho:'🍇',dau_tay:'🍓',chanh:'🍋',anh_dao:'🍒',dao:'🍑',kiwi:'🥝',viet_quat:'🫐',bo_sap:'🥑'}

// Modular tray slots [left%, top%, width%, height%] positioned onto the 3:4 empty fridge shell.
const trays=[
 [17.5,19.0,23.5,16.8],[41.0,19.0,23.5,16.8],
 [17.5,35.2,23.5,16.8],[41.0,35.2,23.5,16.8],
 [17.5,51.2,23.5,17.2],[41.0,51.2,23.5,17.2],
 [17.5,68.8,23.5,20.8],[41.2,68.0,23.2,11.2],
 [41.2,79.2,23.2,10.8],[67.5,34.5,26.8,16.5],
 [67.5,54.5,26.8,19.5]
]
const fruitArt={dua:[104,691],chanh:[393,691],tao:[105,783],xoai:[393,782],mo:[105,870],cam:[393,870],coc:[105,957],chuoi:[393,956],dau_tay:[104,1046]}
bins[7].ids=Object.keys(fruitArt).concat(bins[7].ids.filter(id=>!fruitArt[id]))
function itemIcon(id){
 return ingSvg(id,60)
}
let drawer
function shelfButton(b,i){
 const [l,t,w,h]=trays[i]
 const total=binWeight(b)
 const ownedCount=b.ids.filter(id=>grams(id)>0).length
 return `<button class="bin bin${i} ${total?'stocked':''}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%" onclick="openBin(${i})" aria-haspopup="dialog">
 <img class="binArt" src="${fridgeBins['bin_'+i]}" alt="" draggable="false">
 <span class="binLabel"><b>${b.title}</b><small>${ownedCount?ownedCount+' loại · '+weigh(total):tr('Đang trống','Empty')}</small></span></button>`
}
function fridge(){
 return head(tr('Tủ lạnh của tôi','My Fridge'))+
 fridgeCapBar()+
 `<div class="fridgeQuery"><input type="search" id="fridgeSearch" aria-label="Tìm ngăn hoặc nguyên liệu" placeholder="${tr('Tìm đồ đang có trong tủ…','Search stocked ingredients…')}" oninput="filterBins()"></div>
 <div class="fridgeFrame"><div class="icebox">${bins.map(shelfButton).join('')}<div id="binHint" aria-live="polite"></div></div></div>
 <div class="fridgeTools">${link(tr('Chợ mua sỉ','Market'),'market','chip')}${fridgeUsed()>0?btn(tr('🧹 Thanh lý (40%)','🧹 Sell 40%'),'openFridgeCleaner()','chip sellBtn'):''}${btn(tr('🧺 Sách Nguyên Liệu','🧺 Ingredient Book'),"recipeTab='ingredients';go('recipes')",'chip')}${btn(tr('🚶 Đi Chợ 3D','🚶 3D Run'),'openMarket3D()','chip')}</div>`+
 jitTip('fridge','Mẹo Tủ Lạnh 5 Cấp','Tủ lạnh chỉ lưu trữ những nguyên liệu bạn đang có (gram). Nếu tủ đầy, bạn có thể thanh lý bớt nguyên liệu lấy lại 40% Cá hoặc nâng cấp Tủ lạnh!','Fridge Tip','Your Fridge only shows stocked ingredients (grams). If space runs out, sell surplus ingredients back for 40% Fish or upgrade your Fridge!')+
 rescue()
}
function filterBins(){
 const q=fold($('fridgeSearch').value)
 let count=0
 bins.forEach((b,i)=>{
   const ownedIds=b.ids.filter(id=>grams(id)>0)
   const hit=!q||(fold(b.title).includes(q)||ownedIds.some(id=>fold(items[id].name).includes(q)))
   const el=document.querySelector('.bin'+i)
   el.classList.toggle('match',!!q&&hit&&ownedIds.length>0)
   el.classList.toggle('dim',!hit)
   if(q&&hit)count++
 })
 $('binHint').textContent=q?(count?'Tìm thấy '+count+' ngăn có nguyên liệu phù hợp':'Không có nguyên liệu này trong tủ lạnh'):''
}
function openBin(index){
 AudioEngine.play('sfx_diner_door_open',{rate:1.35,volume:.38})
 const bin=bins[index],q=$('fridgeSearch').value
 drawer={bin}
 show(bin.title,`<div class="binPanel" role="dialog" aria-label="${bin.title}">
 <div class="guide"><div>${index===7?'Trái cây đang có trong tủ nè! 🍓':bin.title+' đang có sẵn trong tủ!'}</div><i></i></div>
 <div class="grab"></div>
 <div class="drawerTitle"><div class="drawerIcon"><img class="drawerBinImg" src="${fridgeBins['bin_'+index]}" alt="" draggable="false"></div>
 <div><h2>${bin.title}</h2><small id="binTotal"></small></div></div>
 <div class="fridgeQuery"><input type="search" id="itemSearch" aria-label="Tìm trong ngăn" placeholder="Tìm trong ${bin.title.toLowerCase()} đang có…" oninput="listBin()"></div>
 <div id="binList"></div>
 <div class="binActions">${btn(tr('🛒 Chợ Mua Sỉ →','🛒 Wholesale Market →'),"closeSheet();go('market')",'cta')}${btn(tr('🚶 Đi Chợ 3D','🚶 3D Run'),"closeSheet();openMarket3D()",'chip')}</div>
 ${btn('Đóng ngăn','closeSheet()','line')}</div>`)
 $('itemSearch').value=fold(bin.title).includes(fold(q))?'':q
 listBin()
 if(db.settings.motion){
  const src=document.querySelector('.bin'+index).getBoundingClientRect()
  const panel=document.querySelector('.binPanel'),dst=panel.getBoundingClientRect()
  const dx=src.left+src.width/2-dst.left-dst.width/2
  const dy=src.top+src.height/2-dst.top-dst.height/2
  panel.animate([
   {transform:`translate(${dx}px,${dy}px) scale(.24)`,opacity:0},
   {transform:'scale(1.035)',opacity:1,offset:.76},
   {transform:'scale(1)',opacity:1}
  ],{duration:390,easing:'cubic-bezier(.18,.74,.3,1)'})
 }
}
function visibleItems(){
 const q=fold($('itemSearch').value)
 return drawer.bin.ids.filter(id=>grams(id)>0&&fold(items[id].name).includes(q))
}
function listBin(){
 const ids=visibleItems(),b=drawer.bin
 const ownedAll=b.ids.filter(id=>grams(id)>0).length
 $('binTotal').textContent=ownedAll?`${ownedAll} loại đang có · ${weigh(binWeight(b))}`:tr('Ngăn đang trống','Empty tray')
 $('binList').innerHTML=ids.length?ids.map(id=>{
 const item=items[id],have=grams(id)
 const scrap=have>0&&have<50&&item.price
 const giTag=item.gi>0?` · GI ${item.gi}`:''
 const allRef=ingredientRefundFish(id,have)
 const refTag=item.price?` · 40%: +${allRef} 🐟`:''
 return `<div class="ingredient stockedRow" onclick="tapStock(this)"><div class="ingMain">${itemIcon(id)}<div class="ingMeta"><b>${item.name}</b><small>${oldStock(id)?tr("Ưu tiên dùng · ","Use first · "):""}${weigh(have)}${giTag}${refTag}</small></div></div>
 <div class="stockedBtns">${scrap?btn(tr('Cho mèo (+5 EXP)','Feed (+5 XP)'),`feedScrap('${id}')`,'chip'):''}${btn(item.price?tr('💰 Bán 40%','💰 Sell 40%'):tr('🧹 Bỏ bớt','🧹 Clear'),`openLiquidateItem('${id}',false)`,'chip sellBtn')}</div></div>`
 }).join(''):`<section class="card emptyBinCard"><p>${tr('Ngăn này chưa có nguyên liệu nào trong tủ lạnh.','No ingredients stocked in this tray yet.')}</p><small>${tr('Hãy ghé Chợ Mua Sỉ hoặc Quay Nguyên Liệu để nhập thêm hàng tươi ngon nhé!','Visit Wholesale Market or Ingredient Gacha to stock up!')}</small></section>`
}
function feedScrap(id){
 if(availableGrams(id)===grams(id)&&grams(id)>0&&grams(id)<50&&items[id].price){earnXP(5);delete db.fridgeGrams[id];render(true);toast('+5 EXP')}
}
function openLiquidateItem(id,returnToManager=false){
 const item=items[id],have=availableGrams(id)
 if(!item||have<=0)return toast(tr("Đã giữ cho đơn đang chờ","Reserved for orders"))
 const isFree=!item.price
 const partials=[100,250,500].filter(n=>n<have)
 const allRef=ingredientRefundFish(id,have)
 const binIdx=drawer?.bin?bins.indexOf(drawer.bin):-1
 const backCmd=returnToManager?'openFridgeCleaner(cleaning.amount,cleaning.context)':(route==='fridge'&&binIdx>=0?`openBin(${binIdx})`:'closeSheet()')
 const backLbl=returnToManager?tr('← Danh sách dọn tủ','← Back to Fridge List'):(route==='fridge'&&binIdx>=0?tr('← Quay lại ngăn tủ','← Back to Tray'):tr('Đóng','Close'))
 show(isFree?tr('🧹 Dọn bớt nguyên liệu','🧹 Clear Ingredient'):tr('💰 Thanh lý nguyên liệu (40%)','💰 Sell Ingredient (40%)'),
  `<div class="liqHead">${itemIcon(id)}<div><b>${item.name}</b><small>${tr('Đang có:','In stock:')} <b>${weigh(have)}</b> · ${tr('Tủ:','Fridge:')} ${weigh(fridgeUsed())} / ${weigh(fridgeCap())}</small></div></div>`+
  `<p class="sub liqNote">${isFree
   ? tr('Nguyên liệu vườn nhà miễn phí — dọn bỏ để giải phóng ngay không gian Tủ lạnh (0 Cá).','Free garden item — discard to immediately free Fridge space (0 Fish).')
   : tr('Bán lại nguyên liệu lấy <b>40% giá gốc (Cá)</b> để giải phóng chỗ chứa trong Tủ lạnh.','Sell back stocked grams for <b>40% of wholesale price (Fish)</b> to free Fridge space.')}</p>`+
  `<div class="liqOpts">`+
  partials.map(n=>{
   const ref=ingredientRefundFish(id,n)
   return btn(isFree?`🧹 ${tr('Bỏ','Clear')} ${weigh(n)}`:`💰 ${tr('Bán','Sell')} ${weigh(n)} → +${ref} ${tr('Cá','Fish')}`,`doLiquidate('${id}',${n},${returnToManager})`,'line')
  }).join('')+
  btn(isFree?`🧹 ${tr('Bỏ hết','Clear all')} ${weigh(have)}`:`💰 ${tr('Bán hết','Sell all')} ${weigh(have)} → +${allRef} ${tr('Cá','Fish')}`,`doLiquidate('${id}',${have},${returnToManager})`,'cta')+
  `</div>`+
  btn(backLbl,backCmd,'line'))
}
function doLiquidate(id,amount,returnToManager=false){
 const binIdx=drawer?.bin?bins.indexOf(drawer.bin):-1
 const name=items[id]?.name||id
 const res=liquidateIngredient(id,amount)
 if(!res)return
 render(true)
 const cartG=route==='market'&&typeof cartTotals==='function'?cartTotals().gramsSum:0
 const enoughNow=cartG>0&&fridgeUsed()+cartG<=fridgeCap()
 if(res.refund>0){
  toast(enoughNow
   ? tr(`💰 +${res.refund} Cá · Đủ chỗ cho giỏ hàng rồi!`,`💰 +${res.refund} Fish · Space ready for checkout!`)
   : tr(`💰 Đã bán ${weigh(res.grams)} ${name} (+${res.refund} Cá)`,`💰 Sold ${weigh(res.grams)} ${name} (+${res.refund} Fish)`))
 }else{
  toast(enoughNow
   ? tr(`🧹 Đã dọn ${weigh(res.grams)} ${name} · Đủ chỗ cho giỏ rồi!`,`🧹 Cleared ${weigh(res.grams)} ${name} · Ready to checkout!`)
   : tr(`🧹 Đã dọn ${weigh(res.grams)} ${name} khỏi tủ lạnh`,`🧹 Cleared ${weigh(res.grams)} ${name} from Fridge`))
 }
 if(returnToManager&&cleaning.amount&&fridgeFree()>=cleaning.amount){
  const context=cleaning.context
  return show(tr('✨ Đủ chỗ rồi!','✨ Room ready!'),panel(tr(`Tủ còn trống ${fridgeFree()} g. Kiểm tra lại trước khi nhập hàng nhé!`,`${fridgeFree()} g free. Review your order before buying.`))+
    btn(context==='cart'?tr('Xem lại giỏ','Review basket'):tr('Tiếp tục','Continue'),`resumeStock('${context}')`,'cta'))
 }
 if(enoughNow)return openMarketReceipt()
 if(returnToManager&&fridgeUsed()>0)openFridgeCleaner(cleaning.amount,cleaning.context)
 else if(!returnToManager&&route==='fridge'&&binIdx>=0&&binWeight(bins[binIdx])>0)openBin(binIdx)
}
let cleaning={amount:0,context:''}
function openFridgeCleaner(amount=0,context=''){
 cleaning={amount,context}
 const stocked=Object.keys(items).filter(id=>grams(id)>0)
 if(!stocked.length){toast(tr('Tủ lạnh đang trống!','Fridge is already empty!'));return}
 const activeNeed=new Set(),menuUse=new Set()
 for(const o of queue()){
  if(!o)continue
  const d=getDish(o.recipe)
  if(d)Object.keys(d.req||{}).forEach(sl=>activeNeed.add(sl))
 }
 for(const rk of (ensureShift().active?db.menu:draftMenu.length?draftMenu:db.menu)||[]){
  const d=getDish(rk)
  if(d)Object.keys(d.req||{}).forEach(sl=>menuUse.add(sl))
 }
 stocked.sort((a,b)=>(activeNeed.has(a)-activeNeed.has(b))||(menuUse.has(a)-menuUse.has(b))||(grams(b)-grams(a)))
 const cartG=amount||(route==='market'?cartTotals().gramsSum:0)
 const needClear=cartG>0?Math.max(0,fridgeUsed()+cartG-fridgeCap()):0
 const capBanner=`<div class="liqSummary"><b>${tr('Sức chứa tủ:','Fridge space:')} ${weigh(fridgeUsed())} / ${weigh(fridgeCap())}</b><small>${tr('Còn trống:','Free:')} ${weigh(fridgeFree())}${needClear>0?` · <span class="liqWarn">${tr('Cần giải phóng thêm','Need to free')} ${weigh(needClear)}</span>`:''}</small></div>`
 const rows=stocked.map(id=>{
  const item=items[id],have=availableGrams(id),ref=ingredientRefundFish(id,have)
  const tag=activeNeed.has(id)?`<span class="liqTag warn">${tr('Đơn đang chờ','Active order')}</span>`:menuUse.has(id)?`<span class="liqTag">${tr('Thực đơn','Menu')}</span>`:''
  return `<div class="liqRow"><div class="ingMain">${itemIcon(id)}<div class="ingMeta"><b>${item.name} ${tag}</b><small>${weigh(have)}${item.price?` · 40%: +${ref} 🐟`:' · '+tr('Miễn phí','Free')}</small></div></div>${have?btn(item.price?tr('Bán 40%','Sell 40%'):tr('Bỏ bớt','Clear'),`openLiquidateItem('${id}',true)`,'chip sellBtn'):tr('Đã giữ','Reserved')}</div>`
 }).join('')
 show(tr('🧹 Dọn Tủ & Thanh Lý (40%)','🧹 Clear & Sell Fridge (40%)'),
  capBanner+
  `<p class="sub liqNote">${tr('Chọn nguyên liệu thừa để bán lại nhận <b>40% Cá</b> và mở rộng chỗ trống ngay. Các món không thuộc đơn đang chờ được xếp lên đầu.','Pick surplus ingredients to sell back for <b>40% Fish</b> and free space right away. Non-urgent items are listed first.')}</p>`+
  `<div class="liqList">${rows}</div>`+
  btn(tr('Xong','Done'),'closeSheet()','line'))
}
function toggleItem(el){
 if(el.checked)drawer.selected.add(el.value)
 else drawer.selected.delete(el.value)
 quoteBin()
}
function selectVisible(checked=true){visibleItems().forEach(k=>checked?drawer.selected.add(k):drawer.selected.delete(k));listBin()}
function binPrice(){return [...drawer.selected].reduce((sum,k)=>sum+packPrice(k,drawer.size),0)}
function quoteBin(){
 const shown=visibleItems(),count=shown.filter(k=>drawer.selected.has(k)).length
 $('selectShown').checked=count>0&&count===shown.length
 $('selectShown').indeterminate=count>0&&count<shown.length
 document.querySelectorAll('.weight').forEach((b,i)=>b.classList.toggle('on',drawer.size===500*(i+1)))
 const n=drawer.selected.size,cost=binPrice(),addG=n*drawer.size,over=fridgeUsed()+addG>fridgeCap(),nxt=nextFridgeTier()
 $('binBuy').disabled=!n
 $('binBuy').textContent=!n?'Chọn nguyên liệu để thêm vào tủ':over?`Vượt sức chứa tủ (+${weigh(addG)})`:`Thêm ${n} loại vào tủ · ${cost} Cá`
 const noteEl=$('binCapNote')
 if(noteEl)noteEl.innerHTML=over?`<div class="capWarn"><span>Tủ chỉ còn trống <b>${weigh(fridgeFree())}</b> (đang chọn ${weigh(addG)}).</span>${nxt?btn(`Nâng tủ ${nxt.cap/1000}kg →`,'openFridgeUpgrade()','chip'):''}</div>`:''
}
function buyBin(){
 const cost=binPrice(),addG=drawer.selected.size*drawer.size
 if(!drawer.selected.size)return
 if(fridgeUsed()+addG>fridgeCap())return showSpace(addG,'bin')
 if(cost>db.currencies.fish)return toast('Còn thiếu '+(cost-db.currencies.fish)+' Cá. Hãy giảm số lượng.')
 if(!pay(cost))return
 for(const id of drawer.selected)gain(id,drawer.size)
 const total=drawer.size*drawer.selected.size
 drawer.selected.clear()
 render(true);toast('Đã thêm '+weigh(total)+' vào tủ')
}

function tapStock(row){
 AudioEngine.play('sfx_jar_pick_bench',{rate:1.15,volume:.42})
 if(db.settings.motion)row.querySelector('.ingMain')?.animate([{transform:'scale(1)'},{transform:'scale(.96)'},{transform:'scale(1)'}],{duration:180})
}
