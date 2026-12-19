// Read the same catalog and artwork that the embedded Studio actually renders.
const catalog=JSON.parse(kitchen.match(/const collection = (.*);/)[1])
const accessories=JSON.parse(kitchen.match(/const CATALOG = (.*);/)[1])
catalog.headwear=accessories.headwear.filter(x=>x.id!=='none')
catalog.prop=accessories.prop.filter(x=>x.id!=='none').concat({id:'basket',name:'Giỏ đi chợ'})
catalog.outfit.push({id:'royal',name:'Yếm Hoàng Gia'},{id:'harvest',name:'Yếm Mùa Vàng'})
catalog.pot=[{id:'orange',name:'Nồi gang cam'},{id:'steel',name:'Nồi inox'},{id:'blue',name:'Nồi xanh biển'}]
const HALL_DECOR_CATALOG=[
 {k:'hall_lamp',id:'hall_lamp_1',name:'Đèn lồng giấy ấm',en:'Warm Paper Lantern',cost:150,coin:'fish'},
 {k:'hall_lamp',id:'hall_lamp_2',name:'Đèn dây cổ tích',en:'Cozy Fairy Lights',cost:350,coin:'fish'},
 {k:'hall_lamp',id:'hall_lamp_3',name:'Đèn chùm Hoàng gia',en:'Royal Chandelier',cost:12,coin:'bell'},
 {k:'hall_plant',id:'hall_plant_1',name:'Chậu trầu bà nhỏ',en:'Potted Pothos',cost:150,coin:'fish'},
 {k:'hall_plant',id:'hall_plant_2',name:'Cây ô-liu xanh mát',en:'Olive Tree',cost:400,coin:'fish'},
 {k:'hall_plant',id:'hall_plant_3',name:'Cây anh đào nở hoa',en:'Sakura Bonsai',cost:10,coin:'bell'},
 {k:'hall_rug',id:'hall_rug_1',name:'Thảm cói đón khách',en:'Woven Welcome Mat',cost:150,coin:'fish'},
 {k:'hall_rug',id:'hall_rug_2',name:'Thảm dệt hoa văn ấm',en:'Patterned Cozy Rug',cost:300,coin:'fish'},
 {k:'hall_rug',id:'hall_rug_3',name:'Thảm nhung Hoàng gia',en:'Royal Velvet Rug',cost:15,coin:'bell'}
]
const departments=[
 ['Trang phục',{outfit:'Quần áo',headwear:'Mũ & kính',prop:'Đạo cụ'}],
 ['Đồ bếp',{fridge:'Tủ lạnh',medicine:'Tủ y tế',pot:'Nồi',fruit:'Trái cây'}],
 ['Nội thất',{table:'Bàn',chair:'Ghế',floor:'Sàn',wall:'Tường',frame:'Cửa sổ'}],
 ['Trang trí sảnh',{}]
]
const originalPrices={strawberry_apron:300,fish_apron:200,bunny_hat:450,chef_hat:100,royal:25,orange:600,steel:200,blue:300,'fridge-3':300,'fridge-9':400,'fridge-10':900,'fridge-1':15,'fridge-6':30,'chair-1':200,'chair-2':150,'table-1':400,'table-2':400}
const basePrices={outfit:300,headwear:300,prop:150,medicine:600,fridge:600,chair:200,table:400,fruit:100,floor:150,wall:150,frame:150}
const goods=departments.flatMap(([,keys],tab)=>Object.keys(keys).flatMap(k=>catalog[k].map(({name,id},i)=>
 [tab,name,k,id,FRIDGE_TIERS.find(t=>t.id===id)?.price??originalPrices[id]??basePrices[k]+i%4*50,id==='royal'?'bell':'fish'])))
const initialLook=Object.fromEntries(['medicine','fruit','floor','wall','frame'].map(k=>[k,catalog[k][0].id]))
initialLook.prop='spoon'
const owns=id=>db.owned.includes(id)||Object.values(initialLook).includes(id)
let shopTab=0,trial=0,thumbs=[]
const room='<iframe title="Gian bếp tương tác" id="kitchen"></iframe>'
// Shared 120 × 96 illustrations for the shop and dining room.
function decorArt(id){
 const repeat=(list,draw)=>list.map(draw).join('')
 const mirror=shape=>shape+'<g transform="translate(120 0) scale(-1 1)">'+shape+'</g>'
 const star=(x,y,s=1)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0-8Q1-1 7 0Q1 1 0 8Q-1 1-7 0Q-1-1 0-8" fill="#fff9bd" stroke="#ed9d39" stroke-width="1.4"/>`
 const paw='<g fill="#803e31" stroke="none"><path d="M-9 3Q0-12 9 3Q13 12 0 9Q-13 12-9 3"/><ellipse cx="-10" cy="-4" rx="3" ry="4"/><ellipse cy="-9" rx="3" ry="4"/><ellipse cx="10" cy="-4" rx="3" ry="4"/></g>'
 function draw(){
  switch(id){
   case 'hall_lamp_1':return `<path d="M60 1V90M55 91l3-13h4l3 13Z" fill="#da6043"/>
    <rect x="48" y="13" width="24" height="62" rx="4" fill="#ad4932"/>
    <rect x="30" y="19" width="60" height="50" rx="23" fill="#f69547"/>
    <ellipse cx="60" cy="43" rx="23" ry="24" fill="#ffda79" stroke="none"/>
    <path d="M39 26Q60 22 81 26M32 35Q60 31 88 35M32 53Q60 57 88 53M39 62Q60 66 81 62" stroke="#c46a32" stroke-width="1.5"/>
    <circle cx="60" cy="44" r="15" fill="#fff1bd" stroke="#db7e3b"/><g transform="translate(60 45) scale(.83)">${paw}</g>
    <circle cx="60" cy="78" r="4" fill="#ffbd49"/>${star(19,34)}${star(96,60,.8)}`
   case 'hall_lamp_2':return `<path d="M4 14Q60 70 116 14M4 14Q42 75 116 39"/>
    ${repeat([[14,23],[35,36],[60,42],[85,36],[106,23],[26,38],[48,49],[72,51],[98,46]],([x,y],i)=>`<g transform="translate(${x} ${y})"><path d="M0 0v${i%2?17:8}"/><g transform="translate(0 ${i%2?22:13})"><circle r="12" stroke="none" fill="#ffcc4c" opacity=".28"/>${i%2?star(0,0,1.25):'<circle r="6" fill="#ffce62"/><circle cx="-1" cy="-2" r="2" fill="white" stroke="none"/>'}</g></g>`)}`
   case 'hall_lamp_3':return `<path d="M60 1v65" stroke-width="5"/><path d="M60 13l9 14-9 14-9-14Z" fill="#ffcf54"/>
    ${mirror(`<path d="M60 48Q34 80 18 47M60 56Q44 83 37 56" stroke-width="7"/><path d="M60 48Q34 80 18 47M60 56Q44 83 37 56" stroke="#ec9c35" stroke-width="3"/>
    ${repeat([18,37],(x,i)=>`<g transform="translate(${x} ${i*9})"><path d="M0 17Q-15 34 0 35Q12 34 0 17" fill="#ffe27a" stroke="#d97429"/><path d="M-5 35h10v9h5q-10 15-20 0h5Z" fill="#ffce59"/><path d="M0 53l4 7-4 6-4-6Z" fill="#9addd9"/></g>`)}`)}
    <path d="M44 51h32L67 65H53Z" fill="#ffcb50"/><path d="M60 65l7 14-7 10-7-10Z" fill="#a8e5df"/>${star(39,12,.7)}${star(88,16)}`
  }
  if(id.startsWith('hall_plant')){
   const vine=id.endsWith('1'),pink=id.endsWith('3')
   const crown=vine?[[60,29,0],[38,39,-55],[80,38,55],[46,51,-26],[73,57,28],[35,61,-12],[58,48,8]]:
    [[55,17,-20],[73,20,23],[39,29,-45],[87,34,40],[61,34,5],[31,45,-58],[77,46,36],[48,43,-25]]
   return `<ellipse cx="60" cy="86" rx="32" ry="5" stroke="none" fill="#93562f" opacity=".19"/>
    <path d="M55 64Q64 43 43 29L60 42L72 20L66 41L85 32Q62 49 65 65Z" fill="#a16a41"/>
    <path d="M38 61H82L76 83Q60 91 44 83Z" fill="${vine?'#df8452':pink?'#839dbc':'#e8bb77'}"/>
    <path d="M44 73l8 5 8-5 8 5 8-5" stroke="#fff0ca"/>
    <rect x="35" y="57" width="50" height="10" rx="4" fill="${pink?'#bbdbdc':'#ffda96'}"/>
    ${repeat(crown,([x,y,a],i)=>`<g transform="translate(${x} ${y}) rotate(${a})" fill="${pink?(i%2?'#ffb0b5':'#ffd4cf'):(i%2?'#649c68':'#a1c864')}">
     ${pink?'<path d="M0-9C9-21 18-5 11 0C22 9 8 18 3 11C-3 22-16 13-11 5C-24 1-14-14-7-9Q-6-14 0-9Z" stroke="#984b49"/><circle r="4" fill="#ffdf7c" stroke="#d36a65"/>':
     vine?'<path d="M0-9C12-24 24-3 0 16C-24-3-12-24 0-9Z"/><path d="M0-6V9L6-2" stroke="#e0ef9f"/>':
     '<path d="M0 11Q-21 7-14-10Q-2-7 0 3Q2-14 15-13Q18 4 0 11Z"/><path d="M-8-3L0 7L9-6" stroke="#d6e894"/><circle cy="8" r="3.6" fill="#63516a"/>'}
    </g>`)}`
  }
  const straw=id.endsWith('1'),royal=id.endsWith('3')
  const trim=royal?'#ffce68':'#ffedba'
  return `<g transform="translate(60 50)">
   <ellipse cy="24" rx="49" ry="10" stroke="none" fill="#93562f" opacity=".19"/>
   ${straw?`<ellipse rx="53" ry="30" fill="#e5a75d"/>${repeat([48,42,36,30],r=>`<ellipse rx="${r}" ry="${r*.55}" stroke="#ffe3a1" stroke-dasharray="3 3" stroke-width="4"/>`)}<ellipse rx="24" ry="14" fill="#ffdc95" stroke="#b97839"/>${paw}`:
   `<path d="M-54-26H54L58 26H-58Z" stroke="${trim}" stroke-width="8" stroke-dasharray="3 3"/>
   <path d="M-46-29H46L54 29H-54Z" fill="${royal?'#982b47':'#c95a32'}"/>
   <path d="M-40-23H40L47 23H-47Z" fill="${royal?'#c43e53':'#ef974c'}" stroke="${trim}"/>
   <g stroke="${trim}" fill="${royal?'#972442':'#387776'}">
    ${repeat([-32,32],x=>`<path transform="translate(${x})" d="M0-15L9 0 0 15-9 0Z"/>${star(x,0,.6)}`)}
    ${royal?'<path d="M-19-2Q-21-18-7-13L0-19L7-13Q21-18 19-2Q21 14 7 13L0 19L-7 13Q-21 18-19-2Z"/><path d="M-10-6L-5 0L0-9L5 0L10-6L7 7H-7Z" fill="#ffde87"/>':
    '<path d="M0-18L24 0 0 18-24 0Z"/><path d="M0-9L12 0 0 9-12 0Z" fill="#ffcc69"/>'}
   </g>`}
  </g>`
 }
 return `<g fill="none" stroke="#603923" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${draw()}</g>`
}
const decorTab=departments.length-1
let decorFilter='',decorChoice=''
function paintDecor(){
 const items=HALL_DECOR_CATALOG.filter(it=>!decorFilter||it.k===decorFilter)
 const selected=items.find(it=>it.id===decorChoice)
 $('stockGrid').innerHTML=items.map(it=>{
  const active=db.look[it.k]===it.id
  const status=active?tr('Đang dùng','Equipped'):owns(it.id)?tr('Đã có','Owned'):it.cost+(it.coin==='bell'?' 🔔':' 🐟')
  return btn(`<svg viewBox="0 0 120 96" aria-hidden="true">${decorArt(it.id)}</svg><b>${tr(it.name,it.en)}</b><small class="${active?'worn':''}">${status}</small>`,`decorChoice='${it.id}';paintDecor()`,selected===it?'selected':'')
 }).join('')
 const look=selected?{...db.look,[selected.k]:selected.id}:db.look
 $('decorPreview').innerHTML=decorFilter?`<svg viewBox="0 0 320 155" role="img" aria-label="Xem thử bộ trang trí">
  <path fill="#edb877" d="M0 107H320V155H0Z"/>
  <path stroke="#c88855" stroke-width="4" d="M0 107H320"/>
  <path stroke="#c88855" opacity=".55" d="M0 125H320M0 143H320M80 107L45 155M240 107L275 155"/>
  <rect x="102" y="-12" width="116" height="103" rx="12" fill="#ffefc8" stroke="#bc8050" stroke-width="5"/>
  <path fill="#ffda91" d="M110 0H151L110 63ZM208 82H160L208 14Z"/>
  <g transform="translate(100 0)">${decorArt(look.hall_lamp||'hall_lamp_1')}</g>
  <g transform="translate(4 46) scale(.83)">${decorArt(look.hall_plant||'hall_plant_1')}</g>
  <g transform="translate(316 46) scale(-.83 .83)">${decorArt(look.hall_plant||'hall_plant_1')}</g>
  <g transform="translate(85 87) scale(1.25 .8)">${decorArt(look.hall_rug||'hall_rug_1')}</g>
 </svg>`:''
 if(!selected||db.look[selected.k]===selected.id){
  $('checkout').innerHTML=btn(tr('Về sảnh quán','Back to Dining Hall'),"go('hall')",'cta')
  return
 }
 const {price,voucher}=decorPrice(selected)
 const action=owns(selected.id)?tr('Trang bị','Equip'):tr('Mua & trang bị · ','Buy & Equip · ')+price+(selected.coin==='bell'?' 🔔':' 🐟')
 $('checkout').innerHTML=`<small>${tr(selected.name,selected.en)}${voucher?tr(' · Giảm ',' · -')+Math.round(voucher.pct*100)+'%':''}</small>`+btn(action,`buyHallDecor('${selected.id}')`,'cta')
}
function decorPrice(it){
 const voucher=!owns(it.id)&&it.coin==='fish'?bestVoucher('shop'):null
 return {voucher,price:voucher?Math.max(1,Math.round(it.cost*(1-voucher.pct))):it.cost}
}
function buyHallDecor(id){
 const it=HALL_DECOR_CATALOG.find(x=>x.id===id)
 if(!it)return
 if(!owns(it.id)){
  const {price:finalCost,voucher:sv}=decorPrice(it)
  if(!spendCurrency(it.coin,finalCost,'Trang trí Sảnh: '+it.name))return
  AudioEngine?.play('sfx_buy_item_checkout',{volume:0.82})
  db.owned.push(it.id)
  ;(db.decorPaid??={})[it.id]=finalCost
  if(sv)consumeVoucher(sv.id)
 }
 const scroll=$('stockGrid')?.scrollTop||0
 db.look[it.k]=it.id;save();render(true)
 if($('stockGrid'))$('stockGrid').scrollTop=scroll
 toast('✨ '+tr('Đã trang trí Sảnh: ','Hall decor equipped: ')+tr(it.name,it.en))
}
function shop(){
 const bt=beautyTier()
 return head(tr('Cửa hàng bếp','Kitchen Shop'),wallet())+
 btn(tr('Dụng cụ vệ sinh','Cleaning tools'),'washShop()','line')+
 `<div class="beautyBanner"><span>✨ ${tr('Độ đẹp quán:','Shop Beauty:')} <b>${bt.name} (${bt.score})</b></span><small>+${Math.round(bt.tipChance*100)}% ${tr('cơ hội Tip','Tip chance')} · +${Math.round(bt.tipBonus*100)}% ${tr('giá trị Tip','Tip bonus')}</small></div>`+
 jitTip('shop','Mẹo Cửa Hàng Bếp','Mua đồ trang trí & nội thất Sảnh tăng Độ Đẹp Quán — giúp khách dễ bo thêm tiền Tip (+% cơ hội & giá trị Tip) và nâng cấp Tủ lạnh lên tới 25kg!','Shop Tip','Owned decor boosts Shop Beauty — increasing both Customer Tip Chance & Tip Bonus, plus Fridge upgrades up to 25kg!')+
 `<div id="departments"></div><section class="preview">${room}<small id="trying"></small></section><div id="stockGrid" class="grid"></div><div id="decorPreview"></div><div id="checkout"></div>`
}
function openHallDecor(){
 shopTab=decorTab
 decorFilter=decorChoice=''
 go('shop')
}
function chooseGroup(tab,key=Object.keys(departments[tab][1])[0],focusId=''){
 shopTab=tab
 if(tab===decorTab){
  decorFilter=key||''
  decorChoice=''
  paintShop()
  return
 }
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
 const decor=shopTab===decorTab
 $('view').classList.toggle('decorMode',decor)
 const groups=decor?{'':'Tất cả',hall_lamp:'Đèn',hall_plant:'Cây',hall_rug:'Thảm'}:departments[shopTab][1]
 const k=decor?decorFilter:goods[trial][2]
 $('departments').innerHTML='<div class="tabs">'+departments.map(([name],i)=>btn(name,'chooseGroup('+i+')',i===shopTab?'on':'')).join('')+'</div><div class="subcats">'+
 Object.entries(groups).map(([key,label])=>btn(decor?label:label+' '+catalog[key].length,`chooseGroup(${shopTab},'${key}')`,key===k?'on':'')).join('')+'</div>'
 if(decor){
  paintDecor()
  $('stockGrid').scrollTop=0
  return
 }
 $('stockGrid').innerHTML=goods.map(([,n,key,id,c,u],i)=>{
  if(key!==k)return ''
  const ft=key==='fridge'?FRIDGE_TIERS.find(t=>t.id===id):null
  const title=ft?`Cấp ${ft.tier} · ${ft.cap/1000}kg`:n
  return btn(`<div class="thumb" id="thumb${i}">${thumbs[i]||''}</div>${title}<small>${db.look[key]===id?'Đang dùng':owns(id)?'✓ Đã có':id==='harvest'?'🔒 414 nguyên liệu':c+(u==='bell'?' 🔔':' 🐟')}</small>`,'tryItem('+i+')',i===trial?'selected':'')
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
 if(id==='harvest'&&!owns(id)){
  $('checkout').innerHTML=btn(tr('Xem bộ sưu tập','View collection'),"recipeTab='ingredients';go('recipes')",'cta')
  return
 }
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
 const diners=route!=='home'||$('kitchen').dataset.walking?[]:demo?demoDiners():counterDiners()
 const safeLook={...initialLook,...db.look,...(route==='shop'&&!k.startsWith('hall_')?{[k]:id}:{}),motion:db.settings.motion,weather:db.weather||'sunny'}
 $('kitchen').contentWindow.postMessage({diners,home:route==='home',english:isEn(),look:safeLook,items:route==='shop'&&!thumbs.length?goods.map(g=>g.slice(2,4)):null},'*')
}
function equip(){
 const [,,k,id,cost,coin='fish']=goods[trial]
 if(!owns(id)){
  if(id==='harvest')return
  if(k==='fridge'&&(!canUpgrade()||nextFridgeTier()?.id!==id))return toast(tr('Cần nâng tủ theo thứ tự và trả khoản quá hạn','Upgrade in order and clear arrears'))
  const sv=coin==='fish'?bestVoucher('shop'):null
  const finalCost=sv?Math.max(1,Math.round(cost*(1-sv.pct))):cost
  if(!spendCurrency(coin,finalCost,'Mua '+goods[trial][1]))return
  AudioEngine?.play('sfx_buy_item_checkout',{volume:0.82})
  db.owned.push(id)
  ;(db.decorPaid??={})[id]=finalCost
  if(sv)consumeVoucher(sv.id)
 }
 db.look[k]=id;go(k.startsWith('hall_')||k==='table'||k==='chair'?'hall':'home');toast('Đã trang bị & tăng Độ Đẹp Quán!')
}
addEventListener('message',e=>{
 if(!$('kitchen')||e.source!==$('kitchen').contentWindow)return
 if(route==='home'&&e.data.weatherInfo)return openWeatherPicker()
 if(e.data.sfx){AudioEngine?.play(e.data.sfx,{volume:0.78,jitter:0.04});return}
 if(e.data.ready){
  $('kitchen').dataset.ready='1'
  sendLook()
  if($('kitchen').dataset.walking)sendGuests()
  return
 }
 if(route==='home'&&e.data.counterReady){alignWindowOrders();handBagAtWindow();return}
 if(route==='home'&&e.data.serviceDone){finishService(e.data.serviceDone);return}
 if(route==='home'&&demo){
  if(Number.isInteger(e.data.seat))selectDiner(e.data.seat)
  return
 }
 if(route==='home'&&Number.isInteger(e.data.seat)&&queue()[e.data.seat]){
   reviewRequest(e.data.seat);return
 }
 if(e.data.route&&route==='home')go(e.data.route)
 if(e.data.thumbs){
 thumbs=e.data.thumbs
 thumbs.forEach((s,i)=>{if($('thumb'+i))$('thumb'+i).innerHTML=s})
 }
})
