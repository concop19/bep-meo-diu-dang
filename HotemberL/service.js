// Durations are keyed by the original character, independent of coat and VIP name.
const diningProfiles={
 boy_child_but_chi:[22,2,-4], boy_toddler_bong:[27,2,3], boy_youth_beat:[16,3,7],
 brother:[18,3,-3], father:[25,2,2], girl_child_no:[20,2,8],
 girl_toddler_sua:[30,2,-5], girl_youth_may:[24,2,5], grandma:[38,2,-3],
 grandpa:[36,2,4], kitten:[14,3,3], man_adult_moka:[26,2,-4],
 man_senior_tra:[40,2,3], mother:[21,3,-5], sister:[23,2,8],
 tabby_girl:[15,3,-6], woman_adult_la:[28,2,4], woman_senior_mai:[35,2,-2]
}
const diningSeconds=id=>diningProfiles[id]?.[0]||BALANCE.eating
const pickupCapacity=()=>db.counter.pickupLevel||1
const pickupOrders=()=>pendingOrders().filter(o=>o.pickup)
const pickupLine=()=>pendingOrders().filter(o=>o.takeaway&&!o.pickup).sort((a,b)=>a.arrival-b.arrival)
const readyToCook=o=>!!(o?.place||o?.pickup)
const kitchenOrders=()=>demo?hallOrders():pendingOrders().filter(readyToCook)
const orderLocation=o=>o.pickup?tr('Mang về · Quầy ','To go · Counter ')+o.pickup:
 o.takeaway?tr('Mang về · Ngoài cửa #','To go · Outside #')+(pickupLine().indexOf(o)+1):
 o.place?tr('Bàn ','Table ')+(o.place[0]+1):o.outside?tr('Ngoài cửa','Outside'):tr('Quầy','Counter')

function chooseTakeaway(){return Math.random()<.3}
function fillPickup(){
 const occupied=new Set(pickupOrders().map(o=>o.pickup))
 const line=pickupLine()
 for(let slot=1;slot<=pickupCapacity()&&line.length;slot++){
  if(occupied.has(slot))continue
  const o=line.shift()
  o.pickup=slot
  o.outside=false
 }
}
function pickupOffer(){
 const level=pickupCapacity(),price=BALANCE.pickupPrices[level-1]
 const action=price?btn(tr('Mở thêm 1 chỗ · ','Add one spot · ')+price+tr(' Cá',' Fish'),`buyPickup(${level})`,'cta'):panel(tr('Quầy đã đạt cấp tối đa','Fully upgraded'))
 show(tr('Quầy mang về','Takeaway counter'),panel(tr('Sức chứa hiện tại · ','Current capacity · ')+level+(price?' → '+(level+1):''))+action)
}
function buyPickup(level){
 const price=BALANCE.pickupPrices[level-1]
 if(!price||level!==pickupCapacity()||!canUpgrade()||!pay(price,'fish'))return
 db.counter.pickupLevel=level+1
 fillPickup()
 save()
 render(true)
}
// Keep the guest collecting their bag in the window until the handoff ends.
let handoff=null
function windowGuests(){
 if(demo)return []
 const pickups=pickupOrders()
 if(handoff&&handoff.frame===$('kitchen')){
  const old=pickups.findIndex(o=>o.pickup===handoff.order.pickup)
  if(old>=0)pickups.splice(old,1)
  pickups.push(handoff.order)
 }
 pickups.sort((a,b)=>a.pickup-b.pickup)
 return [...pickups,...counterGuests()].slice(0,4)
}
function counterActor(index){
 const frame=$('kitchen')
 const actor=frame?.contentDocument?.getElementById('waitingGuests')?.children[index]
 const image=actor?.querySelector('foreignObject')
 if(!image)return
 const box=image.getBoundingClientRect()
 const origin=frame.getBoundingClientRect()
 return {x:origin.left+box.left+box.width/2,y:origin.top+box.top,width:box.width}
}
function windowPoint(x,y){
 const frame=$('kitchen')
 const matrix=frame?.contentDocument?.getElementById('waitingGuests')?.getScreenCTM()
 if(!matrix)return
 const box=frame.getBoundingClientRect()
 const point=new DOMPoint(x,y).matrixTransform(matrix)
 return {x:box.left+point.x,y:box.top+point.y}
}
function alignWindowOrders(){
 const layer=document.querySelector('.liveRequests')
 if(!layer)return
 const box=layer.getBoundingClientRect()
 for(const bubble of layer.querySelectorAll('.windowOrder')){
  const p=counterActor(+bubble.dataset.index)
  if(!p)continue
  bubble.style.left=(p.x-box.left)+'px'
  bubble.style.bottom=(box.bottom-p.y+32)+'px'
 }
}
addEventListener('resize',alignWindowOrders)
function pickupSign(){
 const line=pickupLine()
 return btn(tr('Mang về ','To go ')+pickupOrders().length+'/'+pickupCapacity()+(pickupCapacity()<4?' ＋':''),'pickupOffer()','windowSign')+
 (line.length?btn(tr('Ngoài cửa · ','Outside · ')+line.length,'shiftPanel()','windowLine'):'')
}
function cookPickup(arrival){
 const o=pickupOrders().find(o=>o.arrival===arrival)
 if(!o)return
 seatIndex=queue().indexOf(o)
 go('cook')
}

function servedDish(recipe,size){
 if(!recipe)return '<b>🍲</b>'
 const dish=getDish(recipe)
 if(!dish?.dishId)return food(dish?.sprite||6,size)
 // Keep the local sprite visible while the dish photo loads, including offline.
 return `<div class="servedDish" style="--size:${size}px">${food(dish.sprite,size)}${dishImg(recipe,size)}</div>`
}
function diningSeat(meal,j,position,back){
 const [duration,bites,tilt]=diningProfiles[meal.guest]||[BALANCE.eating,2,3]
 const style=`${position};--bite:${duration/8}s;--tilt:${tilt}deg`
 const label=esc(guest(meal.guest).name)
 return `<div data-meal="${meal.arrival}" class="hallGuest eatingCat seat${j} ${back?'near':''} bites${bites}" style="${style}" aria-label="${label}">
 ${icon(meal.guest,72,back,meal.fur)}<b class="mealClock"></b></div>
 <div class="mealPlate plate${j}" data-plate="${meal.arrival}">${servedDish(meal.recipe,30)}</div>`
}
function paintMeals(){
 if(route!=='hall'||demo)return
 const sh=ensureShift()
 for(const meal of sh.eating||[]){
  const cat=document.querySelector(`[data-meal="${meal.arrival}"]`)
  if(!cat)continue
  const left=Math.ceil(meal.until-sh.elapsed)
  cat.querySelector('.mealClock').textContent=left<=1?(meal.grade===2?'♥':'☺'):left+'s'
  cat.classList.toggle('satisfied',left<=1)
  const fraction=left/(meal.duration||BALANCE.eating)
  const plate=document.querySelector(`[data-plate="${meal.arrival}"]`)
  const portion=left<=1 ? 0 : fraction<=1/3 ? .47 : fraction<=2/3 ? .74 : 1
  plate.style.setProperty('--portion',portion)
 }
}
// Only touch the cloned animation of a seated diner. Lottie passes cl through to SVG groups.
function diningPose(src){
 const shapes=src.layers[0].shapes
 const head=shapes.find(x=>/^head/i.test(x.nm))
 if(!head)return
 head.cl='biteHead'
 for(const part of shapes){
  if(!part.nm||part===head)continue
  if(/book|reading|camera|needle|fabric|pinwheel|bubble|money glint|water drop|plant pot|watering|makeup|compact|tea stream|tea steam/i.test(part.nm))part.hd=true
  else if(/coffee hand|teapot hand|stroke beard/.test(part.nm))part.cl='sipPaw'
  else if(/clap|peace-sign|excited arm|adjust tie|tai chi|hug teddy/i.test(part.nm))part.cl='restPaw'
 }
 const mouth=head.it.find(g=>g.it?.some(p=>p.nm?.toLowerCase()==='smile'))
 if(mouth)mouth.cl='biteMouth'
}
function mountBite(node){
 const mouth=node.querySelector('.biteMouth')
 if(!mouth)return
 const box=mouth.getBBox()
 const lip=document.createElementNS('http://www.w3.org/2000/svg','ellipse')
 lip.setAttribute('cx',box.x+box.width/2)
 lip.setAttribute('cy',box.y+box.height)
 lip.setAttribute('rx',17)
 lip.setAttribute('ry',16)
 lip.setAttribute('fill','#773c31')
 mouth.append(lip)
}

let lastReceipt=null
let activeFlight=null
function receiptDetails(){
 if(lastReceipt)show(lastReceipt.title,lastReceipt.html)
}
function serveScene(o,h,title,html){
 lastReceipt={title,html}
 go(o.pickup?'home':'hall')
 const view=$('view')
 const receipt=document.createElement('button')
 receipt.className='mealReceipt'
 receipt.textContent=guest(o.guest).name+' · '+h.score+tr('đ',' pts')+' · +'+h.fish+tr(' Cá',' Fish')+' ›'
 receipt.onclick=receiptDetails
 view.append(receipt)
 setTimeout(()=>receipt.remove(),5000)
 if(o.pickup){
  if(db.settings.motion&&$('kitchen')){
   handoff={order:o,frame:$('kitchen')}
   paintService()
  }
  return
 }
 const destination=view.querySelector(`[data-plate="${o.arrival}"]`)
 if(!destination)return receiptDetails()
 destination.scrollIntoView({block:'center',behavior:'instant'})
 if(!db.settings.motion)return
 const start=view.querySelector('.passWindow').getBoundingClientRect()
 const originY=Math.max(view.getBoundingClientRect().top+45,start.top+start.height/2)
 const box=destination.getBoundingClientRect()
 destination.style.visibility='hidden'
 flyMeal(o,start.left+start.width/2,originY,box.left+box.width/2,box.top+box.height/2,()=>{
  destination.style.visibility=''
 })
}
function handBagAtWindow(){
 if(!handoff||handoff.frame!==$('kitchen'))return
 const {order,frame}=handoff
 const guests=windowGuests()
 const target=counterActor(guests.indexOf(order))
 const start=windowPoint(175,555)
 if(!start||!target){handoff=null;refreshCounter();return}
 flyMeal(order,start.x,start.y,target.x,target.y+target.width*.56,()=>{
   if(frame!==$('kitchen'))return
   handoff=null
   animateService()
  })
}
function flyMeal(o,x,y,toX,toY,done){
 const flight=document.createElement('div')
 flight.className='mealFlight'
 flight.innerHTML='<div class="puff"></div>'+servedDish(o.recipe,74)+(o.pickup?'<b>🛍️</b>':'')
 $('view').append(flight)
 activeFlight=flight
 const dx=toX-x,dy=toY-y
 flight.style.left=x+'px'
 flight.style.top=y+'px'
 const transform='translate(-50%,-50%)'
 const anim=flight.animate([
  {transform:transform+' scale(.1)'},
  {transform:transform+' scale(1.15)',offset:.2},
  {transform:transform+` translate(${dx*.55}px,${dy*.4-24}px) scale(.86)`,offset:.54},
  {transform:transform+` translate(${dx}px,${dy}px) scale(.43)`,offset:.88},
  {transform:transform+` translate(${dx}px,${dy}px) scale(.35)`,opacity:0}
 ],{duration:970,easing:'ease-in-out'})
 anim.onfinish=anim.oncancel=()=>{
  flight.remove()
  if(activeFlight!==flight)return
  activeFlight=null
  done()
  paintShiftHud()
 }
}
