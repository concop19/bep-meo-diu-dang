const bins=[
 ['🥩','Thịt','Thịt heo|Thịt bò|Thịt gà|Sườn'],
 ['🦐','Hải sản','Mực|Tôm|Cua|Cá ngừ|Cá rô phi|Cá cơm'],
 ['🥚','Sữa & trứng','Trứng gà|Trứng vịt|Sữa|Phô mai'],
 ['🥫','Chế biến','Xúc xích|Chả cá|Cá hộp'],
 ['🌾','Ngũ cốc','Gạo|Bún|Yến mạch|Mì'],
 ['🧈','Dầu & bơ','Dầu ăn|Dầu ô liu|Bơ'],
 ['🥬','Rau củ','Rau ngót|Khổ qua|Cà chua|Nấm|Cà rốt|Xà lách|Sả|Hành'],
 ['🍎','Trái cây','Dứa|Chanh|Táo|Xoài|Mơ|Cam|Cóc|Chuối|Dâu tây|Lê|Đào|Mận|Nho|Đu đủ|Dưa hấu|Dừa|Kiwi|Khế|Ổi|Mít|Nhãn|Vải|Bưởi|Quýt|Thanh long|Lựu|Bơ sáp|Măng cụt|Chôm chôm|Na|Hồng|Sầu riêng|Chanh leo'],
 ['🫘','Đậu & hạt','Đậu phụ|Đậu xanh|Hạt điều|Mè'],
 ['🧂','Gia vị','Muối|Tiêu|Đường|Nước mắm|Tỏi'],
 ['🧃','Đồ uống','Nước ép|Trà|Nước dừa|Bia']
].map(([a,b,c])=>[a,b,c.split('|')])
const ingredients=['Mực','Thịt heo','Đậu phụ','Tôm','Cua','Cá ngừ','Cá rô phi','Cá cơm']
const meals=[['Tôm hấp bia',103,15,'Tôm, Bia, Sả',212],['Mực xào nấm rau củ',110,30,'Mực, Nấm, Cà rốt',310],['Salad bò xào',84,15,'Thịt bò, Xà lách, Cà chua',250],['Đậu phụ sốt cà',42,20,'Đậu phụ, Cà chua, Hành',195]]
let draft=[],bin=0,price=0,minutes=0,dish=-1
const norm=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
const produce=['🍍','🍋','🍎','🥭','🍑','🍊','🍏','🍌','🍓','🍐','🍑','🫐','🍇','🍈','🍉','🥥','🥝']
function shelf(j){
 const options=[1,3,'🥚🥛','🥫🫙',15,'🧈🫒',12,'🍎🍊🍇',2,'🧂🍯','🧃🥛']
 const item=options[j]
 return typeof item==='number'?food(item,50):'<span>'+item+'</span>'
}
function fridge(){
 return head('Tủ lạnh của tôi')+`<input type="search" placeholder="Tìm nguyên liệu trong tủ…" oninput="findBins(this.value)"><div class="cabinet"><div class="shelves">${bins.map(([i,t,a],j)=>btn(`${shelf(j)}${t}<small>${a.filter(x=>db.picked.includes(x)).length} / ${a.length} món</small>`,'openBin('+j+')')).join('')}</div></div>`+note('Có gì trong tủ nhà mình? Chạm vào ngăn để chọn nhé!','market')+next('Chọn nguyên liệu · '+db.picked.length,'pick')+link('Gợi ý món ngay','dishes','line')
}
function findBins(q){
 document.querySelectorAll('.shelves button').forEach((el,i)=>el.hidden=!norm(bins[i].slice(1).join()).includes(norm(q)))
}
function openBin(j){
 bin=j;draft=[...db.picked]
 show(bins[j][0]+' '+bins[j][1],`<input id="query" type="search" placeholder="Tìm trong ngăn này…" oninput="options()">${row(btn('Chọn tất cả','bulk(true)','chip'),btn('Bỏ chọn','bulk(false)','chip'))}<div id="options" class="two"></div><button class="cta sticky" id="confirm" onclick="commitBin()"></button>`)
 options()
}
function filtered(){return bins[bin][2].filter(x=>norm(x).includes(norm($('query').value)))}
function options(){
 $('options').innerHTML=filtered().map(x=>btn((draft.includes(x)?'☑ ':'☐ ')+(bin===7?(produce[bins[7][2].indexOf(x)]||'')+' ':'')+x,`toggleDraft('${x}')`,draft.includes(x)?'selected':'')).join('')||'Không tìm thấy'
 $('confirm').textContent='Lưu vào tủ · '+bins[bin][2].filter(x=>draft.includes(x)).length+' mục'
}
function toggleDraft(x){draft=draft.includes(x)?draft.filter(v=>v!==x):[...draft,x];options()}
function bulk(on){let a=filtered();draft=on?[...new Set(draft.concat(a))]:draft.filter(x=>!a.includes(x));options()}
function commitBin(){dish=-1;db.picked=draft;go('fridge');toast('Tủ lạnh đã cập nhật')}
function pick(){
 return head('Chọn nguyên liệu','','fridge')+`<div class="awning"></div>`+note('Hôm nay mình đi chợ nhé! Chọn thêm món bạn đang có.','market')+row('<h3>Chất đạm</h3>',link('＋ Mở tủ lạnh','fridge','chip'))+
 `<div class="grid">${ingredients.map((x,i)=>btn(food(i,87)+x+'<small>'+[44,298,64,73,5,13,14,9][i]+' công thức</small>','toggleFood('+i+')',db.picked.includes(x)?'selected':'')).join('')}</div>`+
 panel('Đã chọn · '+(db.picked.join(', ')||'Chưa có nguyên liệu'))+next('Xem gợi ý món ăn','dishes')
}
function toggleFood(i){dish=-1;const x=ingredients[i];db.picked=db.picked.includes(x)?db.picked.filter(v=>v!==x):[...db.picked,x];render(true)}
function available(){
 let ids=[0,1,2,3].filter(i=>(!price||meals[i][1]<=price)&&(!minutes||meals[i][2]<=minutes))
 const score=i=>meals[i][3].split(', ').filter(x=>db.picked.includes(x)).length
 return ids.sort((a,b)=>score(b)-score(a))
}
function cycle(d){const a=available();dish=a[mod(a.indexOf(dish)+d,a.length)];render(true)}
function dishes(){
 const a=available()
 if(!a.includes(dish))dish=a[0]
 const m=meals[dish]
 return head('Món ngon hôm nay',btn('↻','price=minutes=0;cycle(1)','round'),'pick')+
 panel([['Giá','price',price,[0,50,100,120]],['Phút','minutes',minutes,[0,15,20,30]]].map(([label,k,v,list])=>row(label,list.map(x=>btn(x?'≤ '+x+(k==='price'?'k':''):'Tất cả',k+'='+x+';dish=-1;render()',x===v?'chip on':'chip')).join(''))).join(''))+
 (m?`<div class="restaurant">${mascot('chef',126)}<div class="belt">${btn('‹','cycle(-1)','round')}${food(dish+8,175)}${btn('›','cycle(1)','round')}</div></div>`+
 panel(`<small>Vuốt chọn món · ${a.indexOf(dish)+1} / ${a.length}</small><h2>${m[0]}</h2>${m[3]}<p>◷ ${m[2]} phút　·　${m[4]} kcal　·　~${m[1]}k/phần</p>`)+btn('Thêm vào bữa của '+esc(person().name),'addDish()','cta'):note('Chưa có món phù hợp. Thử chọn giá hoặc thời gian khác nhé!'))+link('Đổi nguyên liệu','pick','line')
}
function addDish(){
 person().meals.push(dish)
 db.history.unshift({i:dish,name:person().name,date:new Date().toLocaleDateString('vi-VN')})
 go('today');toast('Đã thêm '+meals[dish][0])
}
