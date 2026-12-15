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
 return ingSvg(id,40)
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
 jitTip('fridge','Mẹo Tủ Lạnh 5 Cấp','Tủ lạnh chỉ lưu trữ những nguyên liệu bạn đang có (gram). Muốn mua thêm hoặc mở khóa nguyên liệu mới hãy vào Chợ Mua Sỉ hoặc Sách Bộ Sưu Tập!','Fridge Tip','Your Fridge only shows ingredients currently in stock (grams). Visit Wholesale Market or the Ingredient Book to unlock & buy more!')+
 fridgeCapBar()+
 `<div class="fridgeQuery"><input type="search" id="fridgeSearch" aria-label="Tìm ngăn hoặc nguyên liệu" placeholder="${tr('Tìm đồ đang có trong tủ…','Search stocked ingredients…')}" oninput="filterBins()"></div>
 <div class="icebox">${bins.map(shelfButton).join('')}<div id="binHint" aria-live="polite"></div></div>
 <div class="fridgeTools">${link(tr('Chợ mua sỉ','Market'),'market','chip')}${btn(tr('🧺 Sách Nguyên Liệu','🧺 Ingredient Book'),"recipeTab='ingredients';go('recipes')",'chip')}${btn(tr('🚶 Đi Chợ 3D','🚶 3D Run'),'openMarket3D()','chip')}</div>`+rescue()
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
 const item=items[id]
 const scrap=grams(id)>0&&grams(id)<50&&item.price
 const giTag=item.gi>0?` · GI ${item.gi}`:''
 return `<div class="ingredient stockedRow"><div class="ingMain">${itemIcon(id)}<div><b>${item.name}</b><small>${weigh(grams(id))}${giTag}</small></div></div>
 ${scrap?btn('Cho mèo ăn (+5 EXP)',`feedScrap('${id}')`,'chip'):''}</div>`
 }).join(''):`<section class="card emptyBinCard"><p>${tr('Ngăn này chưa có nguyên liệu nào trong tủ lạnh.','No ingredients stocked in this tray yet.')}</p><small>${tr('Hãy ghé Chợ Mua Sỉ hoặc Quay Nguyên Liệu để nhập thêm hàng tươi ngon nhé!','Visit Wholesale Market or Ingredient Gacha to stock up!')}</small></section>`
}
function feedScrap(id){
 if(grams(id)>0&&grams(id)<50&&items[id].price){earnXP(5);db.fridgeGrams[id]=0;render(true);toast('+5 EXP')}
}
function toggleItem(el){
 if(el.checked)drawer.selected.add(el.value)
 else drawer.selected.delete(el.value)
 quoteBin()
}
function selectVisible(checked=true){visibleItems().forEach(k=>checked?drawer.selected.add(k):drawer.selected.delete(k));listBin()}
function binPrice(){return [...drawer.selected].reduce((sum,k)=>sum+items[k].price*drawer.size/500,0)}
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
 if(fridgeUsed()+addG>fridgeCap())return toast(`Tủ lạnh không đủ chỗ (còn trống ${weigh(fridgeFree())})! Hãy nâng cấp Tủ lạnh.`)
 if(cost>db.currencies.fish)return toast('Còn thiếu '+(cost-db.currencies.fish)+' Cá. Hãy giảm số lượng.')
 if(!pay(cost))return
 for(const id of drawer.selected)gain(id,drawer.size)
 const total=drawer.size*drawer.selected.size
 drawer.selected.clear()
 render(true);toast('Đã thêm '+weigh(total)+' vào tủ')
}
