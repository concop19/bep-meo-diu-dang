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
 if(!db.unlockedCustomers.includes(who))db.unlockedCustomers.push(who)
 ;(db.welcome??=[]).push(who)
 meals.forEach(grant)
 db.currencies.bell+=10
 save()
 toast('+10 Chuông · 2 công thức · '+name)
}
const book={
 fish:['Cá hấp gừng',6,65,{ca_tuoi:200},1,0,'15592682'],
 soup:['Canh rau củ thanh mát',12,48,{rau_cu:150},1,0,'10904151'],
 pork:['Thịt kho gia đình',1,78,{thit_heo:200},1,0,'12020752'],
 tofu:['Đậu phụ sốt cà',11,65,{dau_phu:150,ca_chua:80},1,200,'16524084'],
 salad:['Salad bò xào',10,80,{thit_bo:150,rau_cai:100},1,400,'16660182'],
 shrimp:['Tôm hấp sả',8,95,{tom:200},3,0,'16192534'],
 squid:['Mực xào rau củ',9,115,{muc:150,rau_cu:100},4,0,'25406513'],
 crab:['Cua hấp hoàng gia',4,160,{cua:250},5,0,'16987193'],
 gardenTofu:['Đậu phụ hấp rau xanh',11,86,{dau_phu:120,rau_cai:100},2,0],
 pumpkinPot:['Rau củ hầm thanh',12,88,{rau_cu:180},2,0],
 silkTofu:['Đậu mềm nấu rau củ',11,92,{dau_phu:100,rau_cu:100},2,0],
 herbFish:['Cá hấp thảo mộc ít muối',6,96,{ca_tuoi:150},2,0],
 greenSoup:['Canh cải cà chua ít muối',12,86,{rau_cai:100,ca_chua:80},2,0],
 steamFish:['Cá hấp rau củ',6,98,{ca_tuoi:120,rau_cu:80},2,0],
 tomatoTofu:['Đậu phụ om cà chua tươi',11,92,{dau_phu:120,ca_chua:80},2,0],
 ginger:['Cá gừng Đường Phèn',6,94,{ca_tuoi:150},2,0,'17023931']
}
const dishMap=new Map(dishCatalog.map(r=>[r[0],r]))
const REGION_LABELS={Q:'Toàn quốc',B:'Miền Bắc',T:'Miền Trung',N:'Miền Nam',TB:'Tây Bắc',TN:'Tây Nguyên'}
function getDish(key){
 if(book[key]){
  const b=book[key],raw=b[6]?dishMap.get(b[6]):null
  return {
   key,name:b[0],sprite:b[1],base:b[2],req:b[3],stars:b[4],price:b[5]||0,dishId:b[6]||'',
   taste:raw?raw[4]:[2,1,1,0],glSafe:raw?raw[6]:(key==='ginger'||key==='soup'?.95:.7),
   naSafe:raw?raw[7]:.7,coolScore:raw?raw[8]:.5,kcal:raw?raw[9]:320,
   fam:raw?raw[10]:'D',region:raw?raw[11]:'Q',cookMin:raw?raw[12]:20
  }
 }
 const rawId=String(key||'').replace(/^d_/,'')
 const r=dishMap.get(rawId)
 if(!r)return null
 const req=Object.fromEntries(r[5].map(([sl,g])=>[sl,g]))
 const firstCat=items[r[5][0]?.[0]]?.category||''
 const sprite=firstCat==='Hải sản'?6:firstCat==='Thịt'?1:firstCat==='Rau củ'?12:11
 const unlockPrice={1:120,2:220,3:360,4:580,5:900}[r[2]]||250
 return {
  key:'d_'+r[0],name:r[1],sprite,base:r[3],req,stars:r[2],price:unlockPrice,dishId:r[0],
  taste:r[4],glSafe:r[6],naSafe:r[7],coolScore:r[8],kcal:r[9],
  fam:r[10],region:r[11],cookMin:r[12]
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
 {tier:1,id:'fridge-3',name:'Tủ Lạnh Kem Cơ Bản',cap:3000,price:0,coin:'fish',perk:'Khởi đầu · 3 kg'},
 {tier:2,id:'fridge-9',name:'Tủ Lạnh Gỗ Sồi',cap:6000,price:400,coin:'fish',perk:'Sức chứa 6 kg'},
 {tier:3,id:'fridge-10',name:'Tủ Lạnh Trắng Cổ Điển',cap:10000,price:900,coin:'fish',perk:'Sức chứa 10 kg'},
 {tier:4,id:'fridge-1',name:'Tủ Lạnh Xanh Bơ',cap:16000,price:15,coin:'bell',perk:'16 kg · +5% Cá món dùng tủ'},
 {tier:5,id:'fridge-6',name:'Tủ Lạnh Hai Cánh Hoàng Gia',cap:25000,price:30,coin:'bell',perk:'25 kg · Tăng Độ Ấm Cúng'}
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
function newGame(){
 return {version:1,player:{id:crypto.randomUUID(),name:'Chủ quán',created:Date.now()},
 currencies:{fish:300,bell:5,ticket:1,spice:0},fridgeGrams:{ca_tuoi:500,rau_cu:500},
 cat:{xp:0,skills:[0,0,0,0]},recipes:{fish:makeRecipe(),soup:makeRecipe(),pork:makeRecipe()},
 unlockedCustomers:guests.slice(0,3).map(g=>g.id),customersBond:{},certificates:[],
 counter:{queue:[{guest:guests[0].id,recipe:'fish',strikes:0},null],pity:0,lure:false,extra:false,blessing:0},
 shift:makeShift(0),
 owned:['fish_apron','chef_hat','steel','fridge-3','chair-1','table-1'],
 look:{outfit:'fish_apron',headwear:'chef_hat',fridge:'fridge-3',chair:'chair-1',table:'table-1',pot:'steel'},
 dailyStreak:{date:'',count:0,quiz:false,buff:0},tipsSince:Date.now(),draws:0,
 exam:{index:0,correct:0},courseExams:{},learn:makeLearn(),ftue:makeFtue(),vouchers:[],voucherClaimed:{},weather:'sunny',history:[],served:0,settings:{motion:true,large:false,sound:true,lang:'vi'}}
}
let db,storageOK=true
try{
 const old=JSON.parse(localStorage.getItem(key))
 db=old?.version===1?old:newGame()
}catch{db=newGame()}
function save(){
 try{localStorage.setItem(key,JSON.stringify(db));storageOK=true}
 catch{storageOK=false;toast('Không lưu được. Vui lòng kiểm tra bộ nhớ trình duyệt.')}
}
const level=()=>[50,125,225,350,500,700,950,1250,1600,2000,2450,2950,3450,3950,5000].filter(n=>db.cat.xp>=n).length+1
const bond=id=>Math.min(5,1+Math.floor((db.customersBond[id]||0)/4))
const warmth=()=>Math.max(0,db.owned.length-6)*10
const pickOne=arr=>arr[Math.floor(Math.random()*arr.length)]
const queue=()=>db.counter.queue
const grams=id=>db.fridgeGrams[id]||0
const gain=(id,n)=>db.fridgeGrams[id]=grams(id)+n
const fridgeTier=()=>{let best=FRIDGE_TIERS[0];for(const t of FRIDGE_TIERS)if(db.owned.includes(t.id))best=t;return best}
const fridgeCap=()=>fridgeTier().cap
const fridgeUsed=()=>Object.values(db.fridgeGrams).reduce((s,n)=>s+(n>0?n:0),0)
const fridgeFree=()=>Math.max(0,fridgeCap()-fridgeUsed())
const nextFridgeTier=()=>FRIDGE_TIERS.find(t=>t.tier>fridgeTier().tier)||null
const ensureShift=()=>db.shift??=makeShift(0)
const ensureLearn=()=>db.learn??=makeLearn()
const ensureFtue=()=>db.ftue??=makeFtue()
const ensureVouchers=()=>{db.vouchers??=[];db.voucherClaimed??={};return db.vouchers}
const currentWeather=()=>WEATHER_LIST.find(w=>w.id===(db.weather||'sunny'))||WEATHER_LIST[0]
const grant=id=>{const d=getDish(id);if(d)db.recipes[d.key]??=makeRecipe(d.stars)}
function pay(n,coin='fish'){
 if(db.currencies[coin]<n){toast('Chưa đủ '+({fish:'Cá',bell:'Chuông',ticket:'Vé',spice:'Gia vị'})[coin]);return false}
 db.currencies[coin]-=n;return true
}
function assignOrder(i,g){
 const choices=Object.keys(db.recipes).filter(k=>!academyMeals.has(k)&&getDish(k))
 const ready=choices.filter(k=>Object.entries(getDish(k).req).every(([id,n])=>grams(id)>=n))
 const pool=ready.length?ready:choices
 const wId=db.weather||'sunny'
 const weatherPref=pool.filter(k=>{const d=getDish(k);return wId==='sunny'?d.coolScore>=.55:(wId==='rainy'||wId==='snowy'||wId==='stormy')?d.coolScore<=.45:false})
 const meals=g.course?academyVIP[g.course][3]:[]
 const stocked=meals.filter(k=>Object.entries(getDish(k).req).every(([id,n])=>grams(id)>=n))
 const recipe=g.course?pickOne(stocked.length?stocked:meals):pickOne(weatherPref.length&&Math.random()<.55?weatherPref:pool)
 queue()[i]={guest:g.id,recipe,strikes:0}
 }
function refill(forceVIP=false){
 const c=db.counter,q=c.queue
 const seats=2+Number(level()>=6)+Number(c.extra||level()>=16)
 while(q.length<seats)q.push(null)
 const pool=guests.filter(g=>!visitPending(g)&&db.unlockedCustomers.includes(g.id))
 const eligible=vip=>pool.filter(g=>g.vip===vip&&!q.some(o=>o?.guest===g.id))
 for(let i=0;i<seats;i++){
 if(i===1||q[i])continue
 const g=pickOne(eligible(false))
 if(g){assignOrder(i,g);c.pity++}
 }
 if(!q[1]&&eligible(true).length&&(forceVIP||Math.random()<(c.lure?.35:.12)+c.pity*.06)){
 assignOrder(1,pickOne(eligible(true)));c.pity=0
 }
}
function earnXP(n){
 const before=level()
 db.cat.xp+=n
 if(level()>before){
 refill()
 if(level()>=16&&!db.owned.includes('royal'))db.owned.push('royal')
 }
}
function resolveOrder(i,grade){
 const o=queue()[i],g=guest(o.guest),id=o.recipe,d=getDish(id),perfect=grade===2
 const c=db.counter, r=db.recipes[id],s=db.cat.skills
 let fish=0,bell=0,ticket=0
 if(grade){
 const prior=bond(g.id),sh=ensureShift()
 const fridgePerk=db.owned.includes('fridge-1')?1.05:1
 const rushBonus=(sh.active&&sh.rush?.2:0)
 const base=d.base*fridgePerk*(1+[0,.1,.25,.3,.4,.5][r.stars]+(level()>=6?.1:0)+(g.price?.15:0)+s[1]*.03+(id==='soup'&&s[0]?(.15+(s[0]-1)*.0375):0))
 const bonus=(perfect?.5*(g.vip?3:1)*(1+warmth()/1000+s[3]*.04+(Date.now()<db.dailyStreak.buff&&d.req.ca_tuoi?.3:0)):0)+rushBonus
 fish=Math.round(base*(1+bonus)*(c.blessing?1.2:1))
 if(c.blessing)c.blessing--
 if(perfect&&g.vip)c.blessing=3
 if(perfect&&Math.random()<(g.vip?.5:.05))bell++
 if(perfect&&Math.random()<.15)ticket++
 const repayment=Math.min(db.advance||0,Math.floor(fish/4))
 db.advance=(db.advance||0)-repayment
 fish-=repayment
 db.currencies.fish+=fish;db.currencies.bell+=bell;db.currencies.ticket+=ticket
 db.customersBond[g.id]=(db.customersBond[g.id]||0)+grade
 if(prior<3&&bond(g.id)>=3)grant(['tofu','salad','shrimp'][guests.indexOf(g)%3])
 if(prior<5&&bond(g.id)===5)gain('ca_tuoi',500)
 db.served++;r.shards+=grade
 if(sh.active){
  sh.served++;sh.fish+=fish;sh.bell+=bell;sh.xp+=grade*10;if(perfect)sh.perfect++
  sh.reviews.unshift({guest:g.name,dish:d.name,grade})
  if(!sh.rush&&sh.served>=Math.ceil(sh.maxGuests/2))sh.rush=true
 }
 }else o.strikes++
 const entry={guest:g.id,recipe:id,grade,fish,bell,ticket,at:Date.now(),left:!grade&&o.strikes>=2}
 db.history.unshift(entry);db.history.length=Math.min(80,db.history.length)
 if(grade||entry.left){queue()[i]=null;refill()}
 else delete o.prep
 if(grade)earnXP(grade*10)
 save()
 return entry
}
