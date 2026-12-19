const key='hotember.diner.academy.v2'
const academyVIP={
 duong_phen:['man_senior_tra','Cụ Ông Đường Phèn','Đường Phèn',['ginger','gardenTofu']],
 gout:['grandpa','Ông Cụ An Khang','Gút',['pumpkinPot','silkTofu']],
 huyet_ap:['woman_senior_mai','Cụ Bà Hoa Mai','Tăng huyết áp',['herbFish','greenSoup']],
 tim_mach:['grandma','Bà Cụ Dịu Dàng','Tim mạch',['steamFish','tomatoTofu']]
}
const academyMeals=new Set(Object.values(academyVIP).flatMap(v=>v[3]))
const visitPending=g=>db.welcome?.includes(g.id)
function awardCourse(id){
 if(db.certificates.includes(id))return
 const [who,name,,meals]=academyVIP[id]
 db.certificates.push(id)
 if(!hallTables()[1])db.counter.tables[1]=1
 if(!db.unlockedCustomers.includes(who))db.unlockedCustomers.push(who)
 ;(db.welcome??=[]).push(who)
 meals.forEach(id=>grant(id))
 earnCurrency('bell',10,'Chứng chỉ Bác Sĩ Mèo: '+name)
 save()
 toast('+10 Chuông · 2 công thức · '+name)
}
const book={
 fish:['Cá hấp gừng',6,65,{ca_tuoi:200},1,0,'15592682'],
 soup:['Canh rau củ thanh mát',12,48,{rau_cu:150,ca_rot:100},1,0,'10904151'],
 pork:['Thịt kho gia đình',1,78,{thit_heo:200,hanh_tim:80},1,0,'12020752'],
 tofu:['Đậu phụ sốt cà',11,65,{dau_phu:150,ca_chua:80},1,200,'16524084'],
 salad:['Salad bò xào',10,80,{thit_bo:150,rau_cai:100},1,400,'16660182'],
 shrimp:['Tôm hấp sả',8,95,{tom:180,ca_rot:80},3,0,'16192534'],
 squid:['Mực xào rau củ',9,115,{muc:150,rau_cu:100,hanh_tay:80},4,0,'25406513'],
 crab:['Cua hấp hoàng gia',4,160,{cua:220,hanh_tay:80},5,0,'16987193'],
 gardenTofu:['Đậu phụ hấp rau xanh',11,86,{dau_phu:120,rau_cai:100},2,0],
 pumpkinPot:['Rau củ hầm thanh',12,88,{rau_cu:140,ca_rot:100},2,0],
 silkTofu:['Đậu mềm nấu rau củ',11,92,{dau_phu:100,rau_cu:100},2,0],
 herbFish:['Cá hấp thảo mộc ít muối',6,96,{ca_tuoi:150,hanh_tay:80},2,0],
 greenSoup:['Canh cải cà chua ít muối',12,86,{rau_cai:100,ca_chua:80},2,0],
 steamFish:['Cá hấp rau củ',6,98,{ca_tuoi:120,rau_cu:80},2,0],
 tomatoTofu:['Đậu phụ om cà chua tươi',11,92,{dau_phu:120,ca_chua:80},2,0],
 ginger:['Cá gừng Đường Phèn',6,94,{ca_tuoi:150,ca_rot:80},2,0,'17023931']
}
const dishMap=new Map(dishCatalog.map(r=>[r[0],r]))
const REGION_LABELS={Q:'Toàn quốc',B:'Miền Bắc',T:'Miền Trung',N:'Miền Nam',TB:'Tây Bắc',TN:'Tây Nguyên'}
const STATION_CODE_MAP={P:'pot',F:'pan',S:'steamer',G:'grill',B:'bowl'}
const STATION_META={
 pot:{id:'pot',icon:'🍲',nameVi:'Nồi đất / Canh hầm',nameEn:'Clay Pot / Simmer',stepVi:'2. Nồi & Nêm',stepEn:'2. Pot & Season',toBtnVi:'🍲 Đã sơ chế xong! Cho vào nồi nấu →',toBtnEn:'🍲 Prepped! Put Into Pot →',verbVi:'Đang nấu',verbEn:'Simmering',actVi:'🥄 Khuấy nồi',actEn:'🥄 Stir Pot',actDoneVi:'✓ Đã khuấy đều (+chuẩn vị)',actDoneEn:'✓ Stirred (+precision)',waterVi:'Nước',waterEn:'Water',serveVi:'Nấu & phục vụ',serveEn:'Cook & Serve'},
 pan:{id:'pan',icon:'🍳',nameVi:'Chảo gang xào / Chiên',nameEn:'Cast-Iron Pan / Fry',stepVi:'2. Chảo & Nêm',stepEn:'2. Pan & Season',toBtnVi:'🍳 Đã sơ chế xong! Cho lên chảo xào →',toBtnEn:'🍳 Prepped! Drop Into Pan →',verbVi:'Đang xào/chiên',verbEn:'Sizzling',actVi:'🍳 Đảo chảo',actEn:'🍳 Toss Pan',actDoneVi:'✓ Đã đảo chảo (+chuẩn vị)',actDoneEn:'✓ Tossed (+precision)',waterVi:'Dịu dầu',waterEn:'De-glaze',serveVi:'Xào xong & phục vụ',serveEn:'Plate & Serve'},
 steamer:{id:'steamer',icon:'🧺',nameVi:'Xửng tre hấp',nameEn:'Bamboo Steamer',stepVi:'2. Hấp & Nêm',stepEn:'2. Steam & Season',toBtnVi:'🧺 Đã sơ chế xong! Xếp vào xửng hấp →',toBtnEn:'🧺 Prepped! Place in Steamer →',verbVi:'Đang hấp cách thủy',verbEn:'Steaming',actVi:'💨 Hấp hơi',actEn:'💨 Steam Burst',actDoneVi:'✓ Đã ủ hơi chín tới (+chuẩn vị)',actDoneEn:'✓ Steamed (+precision)',waterVi:'Nước hấp',waterEn:'Broth',serveVi:'Hấp xong & phục vụ',serveEn:'Steam & Serve'},
 grill:{id:'grill',icon:'🔥',nameVi:'Vỉ nướng than hồng',nameEn:'Charcoal Grill',stepVi:'2. Nướng & Nêm',stepEn:'2. Grill & Season',toBtnVi:'🔥 Đã sơ chế xong! Đặt lên vỉ nướng →',toBtnEn:'🔥 Prepped! Put on Grill →',verbVi:'Đang nướng than',verbEn:'Grilling',actVi:'🔥 Lật mặt',actEn:'🔥 Flip Grill',actDoneVi:'✓ Đã lật xém đều (+chuẩn vị)',actDoneEn:'✓ Flipped (+precision)',waterVi:'Quét dịu',waterEn:'Brush',serveVi:'Nướng xong & phục vụ',serveEn:'Grill & Serve'},
 bowl:{id:'bowl',icon:'🥗',nameVi:'Tô trộn tươi (Không lửa)',nameEn:'Mixing Bowl (No Fire)',stepVi:'2. Trộn & Nêm',stepEn:'2. Toss & Season',toBtnVi:'🥗 Đã sơ chế xong! Cho vào tô trộn →',toBtnEn:'🥗 Prepped! Toss in Bowl →',verbVi:'Đang trộn tươi',verbEn:'Tossing',actVi:'🥄 Trộn đều',actEn:'🥄 Toss Well',actDoneVi:'✓ Đã trộn thấm sốt (+chuẩn vị)',actDoneEn:'✓ Tossed (+precision)',waterVi:'Dịu sốt',waterEn:'Thin Sauce',serveVi:'Trộn xong & phục vụ',serveEn:'Toss & Serve'}
}
const BOOK_STATIONS={fish:'steamer',soup:'pot',pork:'pot',tofu:'pan',salad:'bowl',shrimp:'steamer',squid:'pan',crab:'steamer',gardenTofu:'steamer',pumpkinPot:'pot',silkTofu:'pot',herbFish:'steamer',greenSoup:'pot',steamFish:'steamer',tomatoTofu:'pan',ginger:'steamer'}
function calcCostPlus(req){
 const cogs=Object.entries(req).reduce((sum,[id,g])=>sum+items[id].price*g/500,0)
 return {cogs:Math.round(cogs),base:Math.round(cogs*BALANCE.markup+BALANCE.labor),markupPct:BALANCE.markup*100}
}
function getDish(key){
 if(book[key]||munRecipes[key]){
  const b=book[key]||munRecipes[key],raw=b[6]?dishMap.get(b[6]):null
  const cp=calcCostPlus(b[3],b[4])
  const station=b[7]||BOOK_STATIONS[key]||(raw&&STATION_CODE_MAP[raw[19]])||'pot'
  return {
   key,name:b[0],sprite:b[1],base:cp.base,cogs:cp.cogs,markupPct:cp.markupPct,req:b[3],stars:b[4],price:b[5]||0,dishId:b[6]||'',
   station,stationMeta:STATION_META[station]||STATION_META.pot,
   taste:b[8]||(raw?raw[4]:[2,1,1,0]),glSafe:raw?raw[6]:(key==='ginger'||key==='soup'?.95:.7),
   naSafe:raw?raw[7]:.7,coolScore:raw?raw[8]:.5,kcal:raw?raw[9]:320,
   fam:raw?raw[10]:'D',region:raw?raw[11]:'Q',cookMin:raw?raw[12]:20,
   allIngs:raw&&raw[17]?raw[17]:Object.keys(b[3]),
   steps:(b[6]&&typeof dishSteps!=='undefined'&&dishSteps[b[6]])||[]
  }
 }
 const rawId=String(key||'').replace(/^d_/,'')
 const r=dishMap.get(rawId)
 if(!r)return null
 const req=Object.fromEntries(r[5].map(([sl,g])=>[sl,g]))
 const firstCat=items[r[5][0]?.[0]]?.category||''
 const sprite=firstCat==='Hải sản'?6:firstCat==='Thịt'?1:firstCat==='Rau củ'?12:11
 const unlockPrice={1:120,2:220,3:360,4:580,5:900}[r[2]]||250
 const mul=BALANCE.markup
 const station=STATION_CODE_MAP[r[19]]||'pot'
 return {
  key:'d_'+r[0],name:r[1],sprite,base:r[3],cogs:r[18]||Math.max(1,Math.round(r[3]/mul)),markupPct:Math.round(mul*100),req,stars:r[2],price:unlockPrice,dishId:r[0],
  station,stationMeta:STATION_META[station]||STATION_META.pot,
  taste:r[4],glSafe:r[6],naSafe:r[7],coolScore:r[8],kcal:r[9],
  fam:r[10],region:r[11],cookMin:r[12],
  allIngs:r[17]||r[5].map(x=>x[0]),
  steps:(typeof dishSteps!=='undefined'&&dishSteps[r[0]])||[]
 }
}
const guests=Object.keys(cats).map((cat,i)=>({
 id:cat,name:['Bút Chì','Bông','Beat','Mít','Mướp','Nơ','Sữa','Mây','Bà Trà','Cụ Kính','Bánh Bao','Moka','Ông Trà','Tam Thể','Mơ','Vằn','Lá','Mai'][i],
 taste:[[3,1,2,0],[1,3,0,1],[2,0,3,1],[2,1,0,3]][i%4],
 vip:i>=14,price:i<3?0:i*40
}))
for(const [course,[id,name]] of Object.entries(academyVIP)){
 const g=guests.find(x=>x.id===id)
 Object.assign(g,{name,course,vip:true})
}
const guest=id=>guests.find(x=>x.id===id)
const costs=[10,20,40,80]
const FRIDGE_TIERS=[
 {tier:1,id:'fridge-3',name:'Tủ Lạnh Kem Cơ Bản',cap:3500,price:0,coin:'fish',perk:'Khởi đầu · 3,5 kg (~1,2 Ca)'},
 {tier:2,id:'fridge-9',name:'Tủ Lạnh Gỗ Sồi',cap:7000,price:BALANCE.fridgePrices[1],coin:'fish',perk:'Sức chứa 7 kg (~1,6 Ca)'},
 {tier:3,id:'fridge-10',name:'Tủ Lạnh Trắng Cổ Điển',cap:12000,price:BALANCE.fridgePrices[2],coin:'fish',perk:'Sức chứa 12 kg (~2,1 Ca)'},
 {tier:4,id:'fridge-1',name:'Tủ Lạnh Xanh Bơ',cap:18000,price:BALANCE.fridgePrices[3],coin:'fish',perk:'18 kg · Kho rộng'},
 {tier:5,id:'fridge-6',name:'Tủ Lạnh Hai Cánh Hoàng Gia',cap:28000,price:BALANCE.fridgePrices[4],coin:'fish',perk:'28 kg · Tăng Độ Ấm Cúng'}
]
const makeRecipe=(stars=1)=>({stars,shards:0})
const makeShift=(n=0)=>({open:false,active:false,number:n,served:0,maxGuests:8,fish:0,bell:0,xp:0,perfect:0,rush:false,rushAnnounced:false,reviews:[]})
const makeLearn=()=>({done:[],reward:false,step1:0,giTab:0,courses:{}})
const makeFtue=()=>({step:0,done:false,dismissed:false,jit:[],events:[]})
const WEATHER_LIST=[
 {id:'sunny',icon:'☀️',short:'Nắng',name:'Nắng đẹp',temp:'31°C',tip:'Trời nắng trong, hợp món canh rau củ thanh mát!'},
 {id:'cloudy',icon:'⛅',short:'Mây',name:'Mây dịu',temp:'26°C',tip:'Trời mát mẻ dịu nhẹ, khách ghé quán rất đông.'},
 {id:'foggy',icon:'🌫️',short:'Sương',name:'Sương sớm',temp:'21°C',tip:'Sương mờ giăng núi, mùi gừng hấp lan thơm cả bếp.'},
 {id:'rainy',icon:'🌧️',short:'Mưa',name:'Mưa rào',temp:'22°C',tip:'Mưa rơi tí tách ngoài ô cửa, quá hợp làm nồi cá kho ấm.'},
 {id:'snowy',icon:'❄️',short:'Tuyết',name:'Tuyết rơi',temp:'8°C',tip:'Brr… Tuyết trắng phủ đồi thông, nấu súp nóng thôi!'},
 {id:'stormy',icon:'⛈️',short:'Bão',name:'Giông bão',temp:'19°C',tip:'Sấm chớp ngoài trời, trong Bếp Mèo vẫn ấm áp nhé!'},
 {id:'watercolor',icon:'🎨',short:'Màu nước',name:'Chiều mơ màng',temp:'25°C',tip:'Bầu trời màu nước dịu êm như tranh truyện cổ tích.'}
]
const baseOwned=['fish_apron','chef_hat','steel','fridge-3','chair-1','table-1','hall_lamp_1','hall_plant_1','hall_rug_1']
const baseLook={outfit:'fish_apron',headwear:'chef_hat',fridge:'fridge-3',chair:'chair-1',table:'table-1',pot:'steel',hall_lamp:'hall_lamp_1',hall_plant:'hall_plant_1',hall_rug:'hall_rug_1'}
function starterContents(index){
 const recipes={},fridgeGrams={}
 for(const i of starterKits[index]){
  const r=dishCatalog[i]
  recipes['d_'+r[0]]=makeRecipe(r[2])
  for(const [id,g] of r[5])fridgeGrams[id]=(fridgeGrams[id]||0)+g
 }
 return {recipes,fridgeGrams,unlockedIngredients:Object.keys(fridgeGrams)}
}
function newGame(){
 const starterIndex=Math.floor(Math.random()*starterKits.length)
 const kit=starterContents(starterIndex)

 return {version:1,rankFloor:0,servedTypes:[],reliefServed:0,mun:munNew(),player:{id:crypto.randomUUID(),name:'Chủ quán',created:Date.now()},
 currencies:{fish:BALANCE.startFish,bell:5,ticket:1,spice:0},cat:{xp:0,skills:[0,0,0,0]},
 ...kit,separateUnlocks:true,starterIndex,starterSpun:false,unlockedCustomers:guests.slice(0,3).map(g=>g.id),
 customersBond:{},customerReturn:{},certificates:[],
 counter:{pickupLevel:1,tables:[2,0,2,0,0,0],queue:[null,null],pity:0,lure:false,extra:false,blessing:0},
 shift:makeShift(0),
 owned:[...baseOwned],
 look:{...baseLook},
 dailyStreak:{date:'',count:0,quiz:false,buff:0},tipsSince:Date.now(),draws:0,forgePity:0,ledger:[],
 reputation:100,arrivalDebuffUntil:0,marketPassUntil:0,
 exam:{index:0,correct:0},courseExams:{},learn:makeLearn(),ftue:makeFtue(),introSeen:false,vouchers:[],voucherClaimed:{},...rollWeather(kit),history:[],served:0,settings:{motion:true,large:false,sound:true,lang:'vi',apiUrl:''}}
}
let db,storageOK=true
try{
 const old=JSON.parse(localStorage.getItem(key))
 db=old?.version===1?old:newGame()
 if(!Number.isInteger(db.starterIndex))db.starterSpun=true
 if(old?.version===1&&typeof db.introSeen!=='boolean'){
  db.introSeen=!!(db.served>0||db.ftue?.done||db.ftue?.dismissed)
 }
}catch{db=newGame()}
function save(){
 try{localStorage.setItem(key,JSON.stringify(db));storageOK=true}
 catch{storageOK=false;toast('Không lưu được. Vui lòng kiểm tra bộ nhớ trình duyệt.')}
}
const level=()=>[50,125,225,350,500,700,950,1250,1600,2000,2450,2950,3450,3950,5000].filter(n=>db.cat.xp>=n).length+1
const bond=id=>Math.min(5,1+Math.floor((db.customersBond[id]||0)/4))
const warmth=()=>Math.max(0,db.owned.length-9)*10
const shopBeauty=()=>{
 const tblBonus=(db.counter?.tables||[1,1,0,0,0,0]).reduce((s,t)=>s+Math.max(0,t-1)*15,0)
 return warmth()+tblBonus
}
const beautyTier=()=>{
 const b=shopBeauty()
 const tipChance=Math.min(.85,.10+b/320)
 const tipBonus=Math.min(.60,.10+b/380)
 const label=b>=200?['Hoàng gia','Royal']:b>=120?['Sang trọng','Elegant']:b>=60?['Xinh xắn','Charming']:b>=20?['Ấm cúng','Cozy']:['Mộc mạc','Rustic']
 const name=(typeof tr==='function')?tr(label[0],label[1]):label[0]
 return {score:b,name,tipChance,tipBonus}
}
const pickOne=arr=>arr[Math.floor(Math.random()*arr.length)]
const queue=()=>db.counter.queue
const grams=id=>db.fridgeGrams[id]||0
function reconcileShorts(){
 if(!db.shift?.active)return
 for(const order of pendingOrders().sort((a,b)=>a.arrival-b.arrival)){
  for(const id of Object.keys(order.short||{})){
   const fill=Math.min(order.short[id]||0,availableGrams(id))
   if(fill&&!(order.short[id]-=fill))delete order.short[id]
  }
 }
}
function gain(id,n){
 if(n>0&&!grams(id))(db.stockSince??={})[id]=db.completedShifts||0
 db.fridgeGrams[id]=grams(id)+n
 if(n>0&&db.shift?.active)reconcileShorts()
 return grams(id)
}
const fridgeTier=()=>{let best=FRIDGE_TIERS[0];for(const t of FRIDGE_TIERS)if(db.owned.includes(t.id))best=t;return best}
const fridgeCap=()=>fridgeTier().cap
const fridgeUsed=()=>Object.values(db.fridgeGrams).reduce((s,n)=>s+(n>0?n:0),0)
const fridgeFree=()=>Math.max(0,fridgeCap()-fridgeUsed())
const nextFridgeTier=()=>FRIDGE_TIERS.find(t=>t.tier>fridgeTier().tier)||null
const LIQUIDATE_RATE=0.4
function ingredientRefundFish(id,g){
 const p=items[id]?.price||0
 if(!p||g<=0)return 0
 return Math.floor(p*(g/500)*LIQUIDATE_RATE)
}
function liquidateIngredient(id,g){
 const have=grams(id)
 const take=Math.min(availableGrams(id),Math.max(0,Math.floor(Number(g)||0)))
 if(take<=0)return null
 const refund=ingredientRefundFish(id,take)
 const left=Math.max(0,have-take)
 if(left===0)delete db.fridgeGrams[id]
 else db.fridgeGrams[id]=left
 if(refund>0)earnCurrency('fish',refund,'Thanh lý '+(items[id]?.name||id)+` (${take}g)`)
 save()
 return {id,grams:take,refund,left}
}
const ensureShift=()=>db.shift??=makeShift(0)
const ensureLearn=()=>db.learn??=makeLearn()
const ensureFtue=()=>db.ftue??=makeFtue()
const ensureVouchers=()=>{db.vouchers??=[];db.voucherClaimed??={};return db.vouchers}
const ensureLedger=()=>{db.ledger??=[];return db.ledger}
const ensureReputation=()=>{if(typeof db.reputation!=='number')db.reputation=100;return db.reputation}
function adjustReputation(delta,reason=''){
 ensureReputation()
 db.reputation=Math.max(0,Math.min(100,db.reputation+delta))
 if(delta<=-6){
  db.arrivalDebuffUntil=Math.max(db.arrivalDebuffUntil||0,Date.now()+180000)
 }
 if(delta>0&&db.reputation>=85&&(db.arrivalDebuffUntil||0)>Date.now()){
  db.arrivalDebuffUntil=Math.max(Date.now(),db.arrivalDebuffUntil-30000)
 }
}
function arrivalRate(){
 const rep=ensureReputation()
 const debuffLeft=Math.max(0,(db.arrivalDebuffUntil||0)-Date.now())
 const inDebuff=debuffLeft>0
 let mul=rep>=90?1.2:rep>=75?1.0:rep>=50?0.8:0.6
 if(inDebuff)mul=Math.min(mul,0.6)
 const pct=Math.round(mul*100)
 const mins=Math.ceil(debuffLeft/60000)
 const label=inDebuff
  ? (typeof tr==='function'?tr(`📉 ${pct}% Thưa khách (${mins}p)`,`📉 ${pct}% Slow (${mins}m)`):`📉 ${pct}%`)
  : pct>=115
  ? (typeof tr==='function'?tr(`🔥 ${pct}% Đông khách`,`🔥 ${pct}% Busy`):`🔥 ${pct}%`)
  : (typeof tr==='function'?tr(`✅ ${pct}% Ổn định`,`✅ ${pct}% Steady`):`✅ ${pct}%`)
 return {mul,pct,rep,inDebuff,debuffLeft,label}
}
function orderPatienceMax(){
 return BALANCE.patience[shiftTier()]+(ensureShift().help?15:0)
}
function ensureUnlockedIngredients(){
 if(!Array.isArray(db.unlockedIngredients)){
  db.unlockedIngredients=['ca_tuoi','rau_cu','thit_heo','rau_cai','trung_ga','nuoc_loc','ca_chua','dau_phu']
 }
 const set=new Set(db.unlockedIngredients.filter(k=>Object.hasOwn(items,k)))
 if(!db.separateUnlocks)for(const k of Object.keys(db.recipes||{})){
  if(munRecipes[k])continue
  const d=getDish(k)
  if(d)Object.keys(d.req).forEach(sl=>set.add(sl))
 }
 for(const [sl,g] of Object.entries(db.fridgeGrams||{})){if(g>0)set.add(sl)}
 db.separateUnlocks=true
 db.unlockedIngredients=[...set]
 return db.unlockedIngredients
}
const isIngUnlocked=id=>ensureUnlockedIngredients().includes(id)
const ingredientUnlockPrice=id=>{
 const p=items[id]?.price??40
 return p===0?0:Math.max(40,Math.min(180,Math.round(p*1.25/5)*5))
}
const currentWeather=()=>WEATHER_LIST.find(w=>w.id===(db.weather||'sunny'))||WEATHER_LIST[0]
const grant=(id,withIngredients=true)=>{
 const d=getDish(id)
 if(!d)return
 db.recipes[d.key]??=makeRecipe(d.stars)
 if(!withIngredients)return
 const set=new Set(ensureUnlockedIngredients())
 Object.keys(d.req).forEach(sl=>set.add(sl))
 db.unlockedIngredients=[...set]
}
function recordLedger(coin,delta,reason=''){
 if(!delta)return
 const list=ensureLedger()
 list.unshift({coin,delta,reason:reason||'',at:Date.now()})
 if(list.length>40)list.length=40
}
function earnCurrency(coin,amount,reason=''){
 if(!amount||amount<=0)return 0
 db.currencies[coin]=(db.currencies[coin]||0)+amount
 recordLedger(coin,amount,reason)
 if(typeof AudioEngine==='object'){
  if(coin==='bell')AudioEngine.play('sfx_bell_golden_gain',{volume:0.85,cooldown:120})
  else if(coin==='fish'&&!String(reason).startsWith('Phục vụ ')&&!String(reason).startsWith('Tip '))AudioEngine.play('sfx_coin_fish_gain',{volume:0.75,cooldown:120})
 }
 return amount
}
function spendCurrency(coin,amount,reason=''){
 if(amount<=0)return true
 if((db.currencies[coin]||0)<amount){
  AudioEngine?.play?.('sfx_not_enough_coin',{volume:0.75})
  toast('Chưa đủ '+({fish:'Cá',bell:'Chuông',ticket:'Vé',spice:'Gia vị'})[coin])
  return false
 }
 db.currencies[coin]-=amount
 recordLedger(coin,-amount,reason)
 return true
}
function pay(n,coin='fish',reason='Chi tiêu'){
 return spendCurrency(coin,n,reason)
}
function canCookDish(k){
 const d=getDish(k)
 return !!d&&Object.entries(d.req||{}).every(([sl,n])=>grams(sl)>=n)
}
function declineOrder(slotIdx,reason='decline'){
 const o=queue()[slotIdx]
 if(!o)return null
 const g=guest(o.guest),d=getDish(o.recipe),wasSeated=!!o.place
 if(o.group&&reason==='decline')return null
 const repLoss=wasSeated?-8:o.outside?-2:-3
 adjustReputation(repLoss,reason)
 const entry={guest:g.id,fur:o.fur,recipe:o.recipe,grade:0,fish:0,baseFish:0,tipFish:0,bell:0,ticket:0,at:Date.now(),left:true,reason}
 db.history.unshift(entry);db.history.length=Math.min(80,db.history.length)
 const sh=ensureShift()
 if(sh.active){
  sh.reviews.unshift({guest:g.name,dish:d?d.name:o.recipe,grade:0})
 }
 queue()[slotIdx]=null
 if(o.pickup)fillPickup()
 reconcileShorts()
 save()
 return {repLoss,wasSeated,guest:g,dish:d}
}
function pickWeightedGuest(list){
 if(!list.length)return null
 const retMap=db.customerReturn||{}
 const weights=list.map(g=>Math.max(20,retMap[g.id]??70))
 let r=Math.random()*weights.reduce((a,b)=>a+b,0)
 for(let i=0;i<list.length;i++){r-=weights[i];if(r<=0)return list[i]}
 return list[list.length-1]
}
function earnXP(n){
 const before=level()
 db.cat.xp+=n
 if(level()>before){
 if(level()>=16&&!db.owned.includes('royal'))db.owned.push('royal')
 }
}
function resolveOrder(i,grade,ev=null){
 const o=queue()[i],g=guest(o.guest),id=o.recipe,d=getDish(id),perfect=grade===2
 const c=db.counter, r=db.recipes[id],s=db.cat.skills
 const score=ev?.totalScore??(grade===2?95:grade===1?75:40)
 const payScale=ev?.payScale??(grade===2?1:grade===1?0.8:0)
 const returnPct=ev?.returnPct??(grade===2?92:grade===1?70:25)
 db.customerReturn??={}
 db.customerReturn[g.id]=returnPct
 let fish=0,baseFish=0,tipFish=0,bell=0,ticket=0
 if(grade){
 const prior=bond(g.id),sh=ensureShift(),bt=beautyTier()
 const favorite=favoriteOf(g)===id
 const base=servicePrice(d)*(o.strikes?.8:1)
 baseFish=Math.round(base)
 const getsTip=!o.strikes&&(perfect||Math.random()<Math.min(.45,(favorite?.12:0)+s[3]*.02+bt.tipChance*.08))
 tipFish=getsTip?Math.round(base*.15*(sh.clean?1.05:1)):0
 fish=baseFish+tipFish
 if(c.blessing)c.blessing--
 if(perfect&&g.vip)c.blessing=3
 if(perfect&&Math.random()<(g.vip?.5:.05))bell++
 if(perfect&&Math.random()<.15)ticket++
 const supplyPaid=Math.min(fish,o.supply||0)
 fish-=supplyPaid
 const repayment=Math.min(db.advance||0,Math.floor(fish/4))
 db.advance=(db.advance||0)-repayment
 fish-=repayment
 const netBase=Math.max(0,baseFish-repayment-supplyPaid)
 earnCurrency('fish',netBase,'Phục vụ '+d.name+` (${score}đ)`)
 if(tipFish>0)earnCurrency('fish',tipFish,'Tip ✨ ('+bt.name+')')
 if(bell>0)earnCurrency('bell',bell,'Thưởng từ '+g.name)
 if(ticket>0)earnCurrency('ticket',ticket,'Thưởng Hoàn hảo')
 db.customersBond[g.id]=(db.customersBond[g.id]||0)+(score>=90?2:grade)+(favorite?1:0)
 if(prior<3&&bond(g.id)>=3)grant(['tofu','salad','shrimp'][guests.indexOf(g)%3])
 if(prior<5&&bond(g.id)===5)gain('ca_tuoi',Math.min(fridgeFree(),500))
 db.served++;r.shards+=grade
 adjustReputation(perfect?1:.5,'Phục vụ '+d.name+` (${score}đ)`)
 if(sh.active){
  recordMenuSale(sh,id)
  sh.served++;sh.fish+=fish;sh.bell+=bell;sh.xp+=grade*10;if(perfect)sh.perfect++
  sh.reviews.unshift({guest:g.name,dish:d.name,grade,score,returnPct})
 }
 }else{
  o.strikes++
  if(o.strikes>=2)adjustReputation(-8,'Khách rời quầy '+d.name)
 }
 logDishResult(o,grade)
 const entry={guest:g.id,fur:o.fur,recipe:id,grade,score,returnPct,fish,baseFish,tipFish,bell,ticket,at:Date.now(),left:!grade&&o.strikes>=2}
 db.history.unshift(entry);db.history.length=Math.min(80,db.history.length)
 if(grade||entry.left){
  queue()[i]=null
  recordShiftService(o,grade)
  if(o.pickup)fillPickup()
 }
 else delete o.prep
 if(grade)earnXP(grade*10)
 save()
 return entry
}
