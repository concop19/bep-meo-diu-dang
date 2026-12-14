// Read the same catalog and artwork that the embedded Studio actually renders.
const catalog=JSON.parse(kitchen.match(/const collection = (.*);/)[1])
const accessories=JSON.parse(kitchen.match(/const CATALOG = (.*);/)[1])
catalog.headwear=accessories.headwear.filter(x=>x.id!=='none')
catalog.prop=accessories.prop.filter(x=>x.id!=='none').concat({id:'basket',name:'Giỏ đi chợ'})
catalog.outfit.push({id:'royal',name:'Yếm Hoàng Gia'})
catalog.pot=[{id:'orange',name:'Nồi gang cam'},{id:'steel',name:'Nồi inox'},{id:'blue',name:'Nồi xanh biển'}]
const departments=[
 ['Trang phục',{outfit:'Quần áo',headwear:'Mũ & kính',prop:'Đạo cụ'}],
 ['Đồ bếp',{fridge:'Tủ lạnh',medicine:'Tủ y tế',pot:'Nồi',fruit:'Trái cây'}],
 ['Nội thất',{table:'Bàn',chair:'Ghế',floor:'Sàn',wall:'Tường',frame:'Cửa sổ'}]
]
const originalPrices={strawberry_apron:300,fish_apron:200,bunny_hat:450,chef_hat:100,royal:25,orange:600,steel:200,blue:300,'fridge-3':300,'fridge-9':400,'fridge-10':900,'fridge-1':15,'fridge-6':30,'chair-1':200,'chair-2':150,'table-1':400,'table-2':400}
const basePrices={outfit:300,headwear:300,prop:150,medicine:600,fridge:600,chair:200,table:400,fruit:100,floor:150,wall:150,frame:150}
const goods=departments.flatMap(([,keys],tab)=>Object.keys(keys).flatMap(k=>catalog[k].map(({name,id},i)=>
 [tab,name,k,id,originalPrices[id]??basePrices[k]+i%4*50,['royal','fridge-1','fridge-6'].includes(id)?'bell':'fish'])))
const initialLook=Object.fromEntries(['medicine','fruit','floor','wall','frame'].map(k=>[k,catalog[k][0].id]))
initialLook.prop='spoon'
const owns=id=>db.owned.includes(id)||Object.values(initialLook).includes(id)
let shopTab=0,trial=0,thumbs=[]
const room='<iframe title="Gian bếp tương tác" id="kitchen"></iframe>'
function shop(){
 return head(tr('Cửa hàng bếp','Kitchen Shop'),`<b class="money">🐟 ${db.currencies.fish}　🔔 ${db.currencies.bell}</b>`)+
 jitTip('shop','Mẹo Cửa Hàng Bếp','Mua thêm đồ bếp & nội thất tăng Độ Ấm Cúng (+% Tip vĩnh viễn) và nâng cấp Tủ lạnh lên tới 25kg!','Shop Tip','Owned decor permanently boosts Warmth (+% Tips) and upgrades Fridge capacity up to 25kg!')+
 `<section class="preview">${room}<small id="trying"></small></section><div id="departments"></div><div id="stockGrid" class="grid"></div><div id="checkout"></div>`
}
function chooseGroup(tab,key=Object.keys(departments[tab][1])[0],focusId=''){
 shopTab=tab
 trial=focusId?Math.max(0,goods.findIndex(g=>g[2]===key&&g[3]===focusId)):goods.findIndex(g=>g[2]===key)
 paintShop()
 sendLook()
}
function openFridgeUpgrade(){
 const nxt=nextFridgeTier()
 closeSheet()
 go('shop')
 chooseGroup(1,'fridge',nxt?nxt.id:'fridge-6')
}
function paintShop(){
 const k=goods[trial][2]
 $('departments').innerHTML='<div class="tabs">'+departments.map(([name],i)=>btn(name,'chooseGroup('+i+')',i===shopTab?'on':'')).join('')+'</div><div class="subcats">'+
 Object.entries(departments[shopTab][1]).map(([key,label])=>btn(label+' '+catalog[key].length,`chooseGroup(${shopTab},'${key}')`,key===k?'on':'')).join('')+'</div>'
 $('stockGrid').innerHTML=goods.map(([,n,key,id,c,u],i)=>{
  if(key!==k)return ''
  const ft=key==='fridge'?FRIDGE_TIERS.find(t=>t.id===id):null
  const title=ft?`Cấp ${ft.tier} · ${ft.cap/1000}kg`:n
  return btn(`<div class="thumb" id="thumb${i}">${thumbs[i]||''}</div>${title}<small>${db.look[key]===id?'Đang dùng':owns(id)?'✓ Đã có':c+(u==='bell'?' 🔔':' 🐟')}</small>`,'tryItem('+i+')',i===trial?'selected':'')
 }).join('')
 $('stockGrid').scrollTop=0
 paintTrial()
}
function paintTrial(){
 const [,title,k,id,cost,coin]=goods[trial]
 const ft=k==='fridge'?FRIDGE_TIERS.find(t=>t.id===id):null
 const sv=!owns(id)&&coin==='fish'?bestVoucher('shop'):null
 const finalCost=sv?Math.max(1,Math.round(cost*(1-sv.pct))):cost
 $('trying').textContent='Đang thử · '+(ft?`${ft.name} (${ft.perk})`:title)
 document.querySelector('.preview').dataset.kind=k
 $('checkout').innerHTML=(sv?`<div class="vNotice">🎟 Tự áp ${esc(sv.label)} (-${Math.round(sv.pct*100)}%: ${cost} → ${finalCost} 🐟)</div>`:'')+
  btn(owns(id)?(db.look[k]===id?'Đang trang bị · Về bếp':'Trang bị ngay'):'Mua & trang bị · '+finalCost+(coin==='bell'?' 🔔':' 🐟')+(sv?' 🎟':''),'equip()','cta')
}
function tryItem(i){
 $('thumb'+trial).parentElement.classList.remove('selected')
 trial=i
 $('thumb'+trial).parentElement.classList.add('selected')
 paintTrial()
 sendLook()
}
function sendLook(){
 const [,,k,id]=goods[trial]
 const diners=route==='home'&&demo?demoDiners():route==='home'?queue().flatMap((o,seat)=>o&&!o.place?[{seat,name:guest(o.guest).name,dish:getDish(o.recipe).name,animation:cats[o.guest]}]:[]):[]
 $('kitchen').contentWindow.postMessage({diners,look:{...initialLook,...db.look,...(route==='shop'?{[k]:id}:{}),motion:db.settings.motion,weather:db.weather||'sunny'},items:route==='shop'&&!thumbs.length?goods.map(g=>g.slice(2,4)):null},'*')
}
function equip(){
 const [,,k,id,cost,coin='fish']=goods[trial]
 if(!owns(id)){
  const sv=coin==='fish'?bestVoucher('shop'):null
  const finalCost=sv?Math.max(1,Math.round(cost*(1-sv.pct))):cost
  if(db.currencies[coin]<finalCost)return toast('Chưa đủ tiền trong ví')
  db.currencies[coin]-=finalCost;db.owned.push(id)
  if(sv)consumeVoucher(sv.id)
 }
 db.look[k]=id;go('home');toast('Đã trang bị')
}
addEventListener('message',e=>{
 if(!$('kitchen')||e.source!==$('kitchen').contentWindow)return
 if(e.data.ready)$('kitchen').dataset.ready='1'
 if(route==='home'&&demo){
   if(e.data.serviceDone)finishService(e.data.serviceDone)
   if(Number.isInteger(e.data.seat))selectDiner(e.data.seat)
   if(e.data.ready)sendLook()
   return
 }
 if(route==='home'&&Number.isInteger(e.data.seat)&&queue()[e.data.seat]){
   seatIndex=e.data.seat;go('orders');return
 }
 if(e.data.route&&route==='home')go(e.data.route)
 if(e.data.ready)sendLook()
 if(e.data.thumbs){
 thumbs=e.data.thumbs
 thumbs.forEach((s,i)=>{if($('thumb'+i))$('thumb'+i).innerHTML=s})
 }
})
