

const guestRangeFor=(t=dinerTier())=>BALANCE.guestRange?.[t]||[BALANCE.guests[t],BALANCE.guests[t]]
const guestRangeText=(t=dinerTier())=>{const [a,b]=guestRangeFor(t);return a===b?String(a):`${a}–${b}`}
const shiftTier=()=>ensureShift().tier??dinerTier()
const menuLimit=()=>BALANCE.slots[shiftTier()]
const pendingOrders=()=>queue().filter(Boolean)
const lockedStock=(id,except)=>pendingOrders().reduce((n,o)=>n+(o===except?0:Math.max(0,(getDish(o.recipe)?.req[id]||0)-(o.delivery?.[id]||0)-(o.short?.[id]||0))),0)
const availableGrams=(id,except)=>Math.max(0,grams(id)-lockedStock(id,except))+(except?.delivery?.[id]||0)
const portions=(k,o)=>!o&&db.shift?.supply?.recipe===k?1:Math.min(...Object.entries(getDish(k).req).map(([id,g])=>Math.floor(availableGrams(id,o)/g)))

function favoriteOf(g){
 if(g.course)return academyVIP[g.course][3][0]
 const owned=Object.keys(db.recipes).filter(k=>!academyMeals.has(k)&&getDish(k)).sort()
 return db.favorites?.[g.id]||owned[guests.indexOf(g)%owned.length]
}
function suggestMenu(mode='auto'){
 const vip=db.welcome?.[0]&&guest(db.welcome[0])
 const interest=new Set(guests.filter(g=>db.unlockedCustomers.includes(g.id)).map(favoriteOf))
 function score(k){
  const d=getDish(k),n=portions(k),profit=dishMargin(d)
  if(mode==='newTypes')return targetSlots(d).filter(id=>!db.servedTypes.includes(id)).length*10000+profit
  if(mode==='profit')return profit
  if(mode==='weather')return weatherBonus(d)*10000+profit
  if(mode==='stars')return dishStars(d)*10000+profit
  if(mode==='stock')return Math.min(99,n)*100+Object.keys(d.req).filter(oldStock).length
  return (tasteCycle(k).weight-100)*.4+Math.min(5,n)*8+(portions(k)?weatherBonus(getDish(k))/2:0)+Number(interest.has(k))*2+
  (vip&&academyVIP[vip.course][3].includes(k)&&portions(k)?100:0)+
  Number(Object.keys(getDish(k).req).some(id=>oldStock(id)))
 }
 const rules=menuRules()
 const ranked=Object.keys(db.recipes).filter(k=>allowedMenuDish(k,rules)).map(k=>[k,score(k),!!portions(k)]).sort((a,b)=>b[2]-a[2]||b[1]-a[1])
 const picks=ranked.slice(0,menuLimit()).map(([k])=>k)
 for(const [k] of ranked){
  if(menuReadyCount(picks,rules)>=rules.need)break
  if(!rules.eligible.has(k)||!portions(k)||picks.includes(k))continue
  const replace=picks.findLastIndex(id=>!rules.eligible.has(id)||!portions(id))
  if(replace>=0)picks[replace]=k
 }
 return picks
}
function oldStock(id){
 return grams(id)>0&&['Thịt','Hải sản','Rau củ','Trái cây','Sữa & Trứng'].includes(items[id]?.category)&&
  (db.completedShifts||0)-(db.stockSince?.[id]||0)>=3
}
let draftMenu=[],menuQuery='',menuStars=0,menuPageSize=36
function openShiftPrepCheck(preferred){
 if(demo)return
 if(db.wash)return openWash()
 if(!db.starterSpun)return openStarterBox()
 if(ensureShift().active)return shiftPanel()
 menuQuery=''
 menuStars=0
 menuPageSize=36
 db.rankFloor=dinerTier()
 draftMenu=preferred&&allowedMenuDish(preferred,menuRules())?[preferred]:[]
 show(tr('Thực đơn ca mới','Plan this shift'),`<div id="menuPlanner">
  <div class="menuBar"><b>${tr('Tin ca','Shift')} ${ensureShift().number+1}</b><span>${menuRules().need<BALANCE.minMenu[shiftTier()]?guestRangeFor().map(reliefCap).join("–"):guestRangeText()} ${tr('khách','guests')}</span><b id="menuCount" aria-live="polite"></b></div>
  ${shiftNews()}
  <section class="menuLeather">
   <div class="menuBinding"><i></i><i></i><i></i></div>
   <div class="menuFoil">
    <div id="menuPicks"></div>
    <select class="menuStrategy" aria-label="${tr('Cách gợi ý','Suggestion mode')}" onchange="draftMenu=suggestMenu(this.value);paintMenu()">
     ${[['auto','Gợi ý cân bằng','Balanced'],['newTypes','Ưu tiên loại chưa bán','Unserved ingredients'],['profit','Lợi nhuận cao nhất','Highest profit'],['weather','Hợp thời tiết','Weather'],['stock','Tận dụng tồn kho','Use stock'],['stars','Ưu tiên nhiều sao','Most stars']].map(([v,vi,en])=>`<option value="${v}">${tr(vi,en)}</option>`).join('')}
    </select>
    <div class="menuTools">
     ${btn(tr('✦ Gợi ý','✦ Suggest'),'draftMenu=suggestMenu(document.querySelector(`.menuStrategy`).value);paintMenu()','menuSuggest')}
     ${db.menu?.length?btn(tr('Ca trước','Last menu'),'repeatMenu()'):''}
     ${btn(tr('Bỏ hết','Clear'),'draftMenu=[];paintMenu()','menuClear')}
    </div>
   </div>
  </section>
  <section class="menuShelf">
   <div class="shelfTitle"><b>${tr('Món đã thu thập','My dishes')} <span id="menuMatches"></span></b>
    <input type="search" aria-label="${tr('Tìm món','Search dishes')}" placeholder="${tr('Tìm món…','Search…')}" oninput="menuQuery=fold(this.value);filterMenu(menuStars)"></div>
   <div id="menuRatings" role="group" aria-label="${tr('Lọc theo sao','Filter by stars')}">
    ${[0,1,2,3,4,5].map(st=>`<button onclick="filterMenu(${st})">${st?st+'<span>★</span>':tr('Tất cả','All')}</button>`).join('')}
   </div>
   <div id="menuRows"></div>
  </section>
  <div id="menuFooter"></div>
 </div>`)
 paintMenu()
 if(db.newsSeen!==(db.completedShifts||0)||db.seenRank!==db.rankFloor){
  toggleBrief(true)
  db.newsSeen=db.completedShifts||0
  db.seenRank=db.rankFloor
  save()
 }
}
function repeatMenu(){
 const rules=menuRules()
 draftMenu=db.menu.filter(k=>allowedMenuDish(k,rules)).slice(0,menuLimit())
 paintMenu()
 if(draftMenu.length<db.menu.length)toast(tr('Đã bỏ món đang nghỉ hoặc chưa mở.','Resting or locked dishes skipped.'))
}
function filterMenu(stars){
 menuStars=stars
 menuPageSize=36
 $('menuRows').scrollTop=0
 paintMenu()
}
function toggleMenuDish(key,source){
 if(!db.recipes[key]||!getDish(key))return
 const add=!draftMenu.includes(key)
 const origin=add&&source?.querySelector('.plateThumb')?.getBoundingClientRect()
 if(add&&!unlockedDish(getDish(key)))return inspectDish(key)
 if(add&&!allowedMenuDish(key,menuRules()))return toast(cycleLabel(key)+' · '+tr('Chọn món khác nhé!','Pick another dish!'))
 if(!add)draftMenu=draftMenu.filter(k=>k!==key)
 else if(draftMenu.length>=menuLimit())return toast(tr('Thực đơn đã đầy. Chạm món phía trên để gỡ.','Menu full. Tap a dish above to remove it.'))
 else draftMenu.push(key)
 paintMenu()
 if(!add)return
 const slot=$('menuPicks').children[draftMenu.length-1]
 const list=$('menuPicks')
 list.scrollTop=Math.max(0,slot.offsetTop+slot.offsetHeight-list.clientHeight)
 if(!origin||!db.settings.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const plate=slot.querySelector('.plateThumb')
 const dest=plate.getBoundingClientRect(),frame=$('menuPlanner').getBoundingClientRect()
 const flying=plate.cloneNode(true)
 flying.classList.add('flyingDish')
 flying.style.left=dest.left-frame.left+'px'
 flying.style.top=dest.top-frame.top+'px'
 $('menuPlanner').append(flying)
 const x=origin.left-dest.left+(origin.width-dest.width)/2,y=origin.top-dest.top+(origin.height-dest.height)/2
 const flight=flying.animate([{transform:`translate(${x}px,${y}px) scale(1.4)`},{transform:`translate(${x*.52}px,${y*.32}px) scale(1.65) rotate(-12deg)`},{transform:'none'}],{duration:390,easing:'ease-out'})
 flight.onfinish=()=>flying.remove()
 slot.animate([{scale:.9,opacity:.6},{scale:1.03},{scale:1,opacity:1}],{duration:300,delay:230})
}
function paintMenu(){
 const rules=menuRules(),limit=menuLimit(),list=$('menuPicks')
 const plate=k=>`<span class="plateThumb">${dishImg(k,54,'miniDish')}</span>`
 $('menuCount').textContent=draftMenu.length+' / '+limit
 list.innerHTML=Array.from({length:limit},(_,i)=>{
  const k=draftMenu[i]
  if(!k)return `<div class="menuSpace"><i>+</i>${tr('Món','Dish')} ${i+1}</div>`
  const d=getDish(k)
  return `<button class="menuSlot" title="${esc(d.name)}" aria-label="${tr('Gỡ','Remove')} ${esc(d.name)}" onclick="toggleMenuDish('${k}')">
   ${plate(k)}<span><b>${esc(d.name)}</b><small>${db.recipes[k].stars}★${weatherTag(weatherBonus(d))} · ${portions(k)} ${tr('phần','servings')}</small></span><i>×</i></button>`
 }).join('')
 Array.from($('menuRatings').children).forEach((tab,i)=>tab.setAttribute('aria-pressed',i===menuStars))
 const favorites=guests.filter(g=>db.unlockedCustomers.includes(g.id)).map(g=>[favoriteOf(g),g.name])
 const keys=Object.keys(db.recipes).filter(k=>(!menuStars||db.recipes[k].stars===menuStars)&&getDish(k)&&fold(getDish(k).name).includes(menuQuery))
 const rows=keys.map(k=>({k,n:portions(k),d:getDish(k)})).sort((a,b)=>b.n-a.n)
 $('menuMatches').textContent=rows.length
 const scroller=$('menuRows'),scroll=scroller.scrollTop
 scroller.innerHTML=rows.slice(0,menuPageSize).map(({k,n,d})=>{
  const who=favorites.find(f=>f[0]===k)?.[1],on=draftMenu.includes(k)
  const resting=rules.spare!==k&&tasteCycle(k).wait
  return `<button class="menuPick ${on?'chosen':''} ${resting?'resting':''}" aria-pressed="${on}" onclick="toggleMenuDish('${k}',this)" title="${esc(d.name)}">
   <span class="shelfStar">${db.recipes[k].stars}★</span>${plate(k)}<i>${resting?'💤':on?'✓':'+'}</i>
   <b>${esc(d.name)}</b><small class="${n?'':'noStock'}">${n} ${tr('phần','servings')} · +${dishMargin(d)} ${tr('Cá','Fish')}</small>
   <small>${signatureDish(d)?'👑 ':''}${unlockedDish(d)?weatherTag(weatherBonus(d)):tr('🔒 Mở nguyên liệu','🔒 Ingredients')} ${who?'♥ '+esc(who):''}</small><small class="cycleLabel">${rules.spare===k?tr('Cứu trợ','Relief'):cycleLabel(k)}</small></button>`
 }).join('')||`<p>${tr('Chưa có món phù hợp. Thử chọn Tất cả hoặc đổi từ khóa.','No matches. Try All or a different search.')}</p>`
 if(rows.length>menuPageSize)scroller.insertAdjacentHTML('beforeend',btn(tr('Xem thêm','Show more'),'menuPageSize+=36;paintMenu()','line'))
 scroller.scrollTop=scroll
 const count=menuReadyCount(draftMenu,rules)
 const ready=count>0&&count>=rules.need
 const note=rules.need<rules.target?`<button class="reliefHint" onclick="toggleBrief(true)">${tr('Cứu trợ · 60% khách · Không tính hạng','Relief · 60% traffic · No rank')} · ${count}/${rules.need||1} ›</button>`:`<small>${tr('Món thường đủ hàng','Stocked regulars')} ${count}/${rules.need||rules.target} · 🌿 ${varietyTypes(draftMenu)}/${BALANCE.variety[shiftTier()]} ${tr('loại','types')}</small>`
 const lacks=draftMenu.some(k=>!portions(k))
 const market=lacks?btn(tr('Mua bù','Restock'),'goMarketForShiftMissing()','chip'):btn(tr('Đi chợ','Market'),"go('market')",'chip')
 $('menuFooter').innerHTML=note+(ready?
  `<div>${lacks?market:''}${btn(rules.need<rules.target?tr('Mở ca cứu trợ','Start relief'):tr('Mở cửa đón khách','Open diner'),'startMenuShift()','cta startMenu')}</div>`:
  `<div><b>${draftMenu.length?tr('Chọn thêm món đủ hàng','Add stocked dishes'):tr('Chạm vào món để thêm vào thực đơn.','Tap a dish to add it to the menu.')}</b>${btn(tr('Gợi ý','Suggest'),'draftMenu=suggestMenu();paintMenu()','chip')}${market}</div>`+rescue())
}
function startMenuShift(supply=null){
 if(db.wash)return openWash()
 if(ensureShift().active||!db.starterSpun||!draftMenu.length||draftMenu.length>menuLimit()||
 new Set(draftMenu).size!==draftMenu.length||draftMenu.some(k=>!db.recipes[k]||!unlockedDish(getDish(k)))||(!supply&&!draftMenu.some(k=>!academyMeals.has(k)&&portions(k))))return
 const rules=menuRules()
 if(!supply){
  if(draftMenu.some(k=>!allowedMenuDish(k,rules))||menuReadyCount(draftMenu,rules)<rules.need)
   return toast(tr('Cần đổi món hoặc thêm món thường đủ hàng.','Swap resting dishes or add stocked regular dishes.'))
 }
 const relief=!!supply||rules.need<rules.target
 db.menu=draftMenu.slice()
 db.favorites??={}
 for(const g of guests)if(db.unlockedCustomers.includes(g.id))db.favorites[g.id]??=favoriteOf(g)
 db.counter.queue=[null,null]
 seatIndex=0;focusedDiner=null
 db.rankFloor=dinerTier()
 db.shift=plannedShift(ensureShift().number+1,Math.random,relief)
 db.shift.clean=!!db.cleanNext
 db.cleanNext=false
 if(supply)db.shift.supply=supply
 AudioEngine.play('sfx_diner_door_open')
 closeSheet();advanceShift(0);paintShiftHud()
 if(route==='home')refreshCounter()
 else go('home')
}
function plannedShift(number,random=Math.random,relief=false){
 const tier=dinerTier(),duration=BALANCE.seconds[tier]
 const [minG,maxG]=guestRangeFor(tier)
 const usual=minG+Math.floor(random()*(maxG-minG+1))
 const maxGuests=relief?reliefCap(usual):usual
 const partySize=(db.completedShifts||0)>=2&&random()<BALANCE.partyChance?Math.min(BALANCE.party[tier],Math.max(0,maxGuests-1)):0
 const partyAt=partySize?Math.round(duration*(.34+.26*random())):null
 const count=maxGuests-partySize
 const regular=[0]
 let rem=count-1
 const waves=[]
 while(rem>0){
  let size=1
  if(rem>=3&&tier>=2&&random()<.14)size=3
  else if(rem>=2&&random()<.55)size=2
  waves.push(size);rem-=size
 }
 const perGuest=[18.5,17.5,16.5,15.5,14.5][tier]||16
 let t=0,prevSize=1
 const maxT=Math.max(20,duration-20)
 waves.forEach((size,idx)=>{
  const baseGap=idx===0?(10+random()*4):(prevSize*perGuest*(.85+random()*.30))
  t=Math.min(maxT,Math.round(t+baseGap))
  if(partyAt&&Math.abs(t-partyAt)<14)t=Math.min(maxT,partyAt+14)
  for(let k=0;k<size;k++)regular.push(t)
  prevSize=size
 })
 regular.sort((a,b)=>a-b)
 return {...makeShift(number),bowls:0,open:true,active:true,relief,tier,duration,maxGuests,elapsed:0,regular,partyAt,partySize,partySent:0,partyServed:0,
  rings:0,bellMax:BALANCE.bells[tier],bellReady:0,luckyAt:Math.round(duration*(.15+.65*random())),eating:[],
  help:!!db.settings.assist&&(db.completedShifts||0)>=2,shown:0}
}
function ordersFor(g){
 const menu=ensureShift().menu||db.menu||Object.keys(db.recipes)
 return menu.filter(k=>db.recipes[k]&&(g.course?academyVIP[g.course][3].includes(k):!academyMeals.has(k)))
}
function chooseDish(g,force=false){
 const menu=ordersFor(g)
 const ready=menu.filter(k=>portions(k))
 const list=ready.length?ready:force?menu:[]
 if(!list.length)return null
 const favorite=favoriteOf(g)
 if(g.course&&list.includes(favorite))return favorite
 const weights=list.map(k=>demandWeight(k,g)*(k===favorite?2:1))
 let roll=Math.random()*weights.reduce((a,b)=>a+b,0)
 return list.find((k,i)=>(roll-=weights[i])<0)||list[0]
}
function assignOrder(i,g,group=false){
 const offer=!g.vip&&ensureShift().supply
 const recipe=offer?.recipe||chooseDish(g,!g.vip||group)
 if(!recipe)return false
 const takeaway=chooseTakeaway()
 const sh=ensureShift(),pMax=takeaway?orderPatienceMax():group?45:26
 const short={}
 for(const [id,n] of Object.entries(getDish(recipe).req)){
  const deficit=n-availableGrams(id)
  if(deficit>0)short[id]=deficit
 }
 queue()[i]={guest:g.id,fur:rollGuestFur(),recipe,strikes:0,arrival:++sh.shown,patienceMax:pMax,patienceLeft:pMax,group,takeaway,outside:group||takeaway,short}
 if(takeaway)fillPickup()
 if(offer){
  queue()[i].delivery=short
  queue()[i].short={}
  queue()[i].supply=Math.round(Object.entries(short).reduce((s,[k,n])=>s+items[k].price*n/500,0))
  delete sh.supply
 }
 return true
}
function queueGuest(group=false){
 const sh=ensureShift()
 const list=guests.filter(g=>db.unlockedCustomers.includes(g.id))
 const vip=!group&&!sh.welcomed&&db.welcome?.[0]&&guest(db.welcome[0])
 const welcome=vip&&chooseDish(vip)&&freePlace({guest:vip.id})
 const normal=list.filter(g=>!g.vip)
 const special=list.filter(g=>g.vip&&!visitPending(g)&&chooseDish(g)&&freePlace({guest:g.id}))
 const foodies=special.filter(g=>!g.course)
 const roll=group?1:Math.random()/(sh.clean?1.05:1)
 const pool=roll<GuestTrafficEngine.getTrafficProfile().vipChance&&special.length?special:
  foodies.length&&roll<foodVipChance(db.menu)?foodies:normal
 const unique=pool.filter(g=>!pendingOrders().some(o=>o.guest===g.id))
 const g=welcome?vip:pickWeightedGuest(unique.length?unique:pool)
 if(!g)return false
 let slot=g.vip&&!queue()[1]?1:queue().findIndex((o,i)=>!o&&i!==1)
 if(slot<0)slot=queue().length
 if(!assignOrder(slot,g,group))return false
 if(welcome){db.welcome.shift();sh.welcomed=true}
 return queue()[slot]
}
// Temporary cook-screen prompts refer to the actual order, never a reusable queue slot.
const cookArrivals=[]
let cookPeek=null
function offerCookGuests(arrived){
 if(route!=='cook'||!$('shade').hidden||!document.querySelector('.cook .woodBoard,.cook .cookBench'))return false
 for(const o of arrived)if(!cookArrivals.includes(o)&&cookPeek?.order!==o)cookArrivals.push(o)
 syncCookPeek()
 return true
}
function waitingAtDoor(o){
 return o&&!o.takeaway&&!o.place&&o.patienceLeft>0&&queue().includes(o)
}
function clearCookPeek(){
 if(!cookPeek)return
 clearTimeout(cookPeek.timer)
 cookPeek.node.remove()
 cookPeek=null
 cleanup()
}
function syncCookPeek(){
 if(!cookPeek&&!cookArrivals.length)return
 const host=route==='cook'&&$('shade').hidden&&ensureShift().active&&document.querySelector('.cookTicket .ticketDish')
 if(!host){
  cookArrivals.length=0
  clearCookPeek()
  return
 }
 if(cookPeek){
  if(cookPeek.done||waitingAtDoor(cookPeek.order)){
   if(cookPeek.node.parentNode!==host)host.append(cookPeek.node)
   return
  }
  clearCookPeek()
 }
 while(cookArrivals.length&&!waitingAtDoor(cookArrivals[0]))cookArrivals.shift()
 if(!cookArrivals.length)return
 const order=cookArrivals.shift(),g=guest(order.guest)
 const node=document.createElement('div')
 const peek=cookPeek={order,node}
 const left=order.group?tr('Ẩn','Hide'):tr('Từ chối','Decline')
 const right=tr('Nhận','Seat')
 node.className='cookPeek'
 node.tabIndex=0
 node.setAttribute('role','group')
 node.setAttribute('aria-label',g.name+' · '+getDish(order.recipe).name+' · ← '+left+' · '+right+' →')
 node.innerHTML=`<span class="peekFace">${icon(g.id,80,false,order.fur)}</span>
  <span class="peekInfo"><strong>${order.group?'⚑ ':''}${esc(g.name)}</strong>
  <span class="peekWays"><button type="button" data-choice="left">← ${left}</button><button type="button" data-choice="right">${right} →</button></span></span>`
 host.append(node)
 pets(node)
 function dismiss(){
  if(cookPeek!==peek)return
  clearCookPeek()
  syncCookPeek()
 }
 peek.timer=setTimeout(dismiss,4000)
 function decide(accept){
  if(cookPeek!==peek||peek.done)return
  if(route!=='cook'||!$('shade').hidden||!waitingAtDoor(order)||!ensureShift().active)return dismiss()
  peek.done=true
  clearTimeout(peek.timer)
  let result
  if(accept){
   const sh=ensureShift()
   if(sh.served+hallOrders().length<sh.maxGuests&&freePlace(order))admit(order)
   result=order.place?tr('Đã nhận · Bàn ','Seated · Table ')+(order.place[0]+1):tr('Hết chỗ · Vẫn chờ','Full · Still waiting')
  }else if(order.group){
   result=tr('Đoàn vẫn chờ','Party waiting')
  }else{
   const loss=declineOrder(queue().indexOf(order))?.repLoss
   result=tr('Từ chối','Declined')+' · '+loss+tr(' uy tín',' rep')
   paintShiftHud()
  }
  node.className='cookPeek resolved'
  node.querySelector('.peekInfo').textContent=result
  peek.timer=setTimeout(dismiss,850)
 }
 let drag
 node.onclick=e=>{
  const button=e.target.closest('button[data-choice]')
  // Keyboard and assistive activation. Pointer gestures finish on release below.
  if(button&&e.detail===0)decide(button.dataset.choice==='right')
 }
 node.onpointerdown=e=>{
  if(peek.done||drag||e.button!==0)return
  e.target.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,button:e.target.closest('button[data-choice]')}
 }
 node.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x
  if(Math.hypot(dx,e.clientY-drag.y)>10)drag.moved=true
  node.dataset.side=Math.abs(dx)<14?'':dx>0?'right':'left'
 }
 node.onpointerup=node.onpointercancel=node.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  const {button,moved}=drag
  drag=null
  delete node.dataset.side
  if(e.type!=='pointerup')return
  if(Math.abs(dx)>=34&&Math.abs(dx)>Math.abs(dy)*1.4)decide(dx>0)
  else if(button&&!moved&&Math.hypot(dx,dy)<=10&&button.contains(document.elementFromPoint(e.clientX,e.clientY)))decide(button.dataset.choice==='right')
 }
 node.onkeydown=e=>{
  if(!e.repeat&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault()
   decide(e.key==='ArrowRight')
  }
 }
}
function notifyGuestArrival(arrived,isParty=false){
 if(!arrived?.length)return
 AudioEngine?.playGuestMeow?.(isParty?ensureShift().partySize:arrived.length)
 if(arrived.every(o=>o.takeaway)){
  toast(tr('🛍️ Mang về · ','🛍️ To go · ')+arrived.map(o=>guest(o.guest).name).join(', '))
  return
 }
 if(offerCookGuests(arrived))return
 if(isParty){
  const n=ensureShift().partySize||arrived.length
  toast(tr(`🐱 Meo meo meo! Đoàn ${n} khách mới vừa vào quán!`,`🐱 Meow meow meow! A party of ${n} new guests just arrived!`))
  return
 }
 if(arrived.length>=2){
  const names=arrived.map(o=>guest(o.guest).name).join(', ')
  toast(tr(`🐱 Meo meo meo! ${arrived.length} khách mới vừa vào: ${names}`,`🐱 Meow meow meow! ${arrived.length} new guests arrived: ${names}`))
  return
 }
 const o=arrived[0],g=guest(o.guest),d=getDish(o.recipe)
 toast(tr(`🐱 Meo meo meo! Khách mới ${g.name} vừa vào${d?' gọi '+d.name:''}!`,`🐱 Meow meow meow! New guest ${g.name} arrived${d?' for '+d.name:''}!`))
}
function canInvite(){
 const sh=ensureShift()
 return sh.open&&sh.regular?.length>0&&counterGuests().length<3&&db.menu.some(k=>!academyMeals.has(k)&&getDish(k))
}
function bellLucky(sh){
 return !sh.luckyUsed&&sh.elapsed>=sh.luckyAt&&sh.elapsed<sh.luckyAt+3
}
function ringBell(){
 if(demo)return
 const sh=ensureShift()
 if(!sh.active)return openShiftPrepCheck()
 if(!canInvite()||sh.elapsed<sh.bellReady||sh.rings>=sh.bellMax)return toast(tr('Chưa thể mời khách','Cannot invite yet'))
 const o=queueGuest()
 if(!o)return
 sh.regular.shift()
 if(bellLucky(sh))sh.luckyUsed=true
 else sh.rings++
 sh.bellReady=sh.elapsed+6
 playBellSfx();refreshShiftView()
 setTimeout(()=>AudioEngine?.playGuestMeow?.(1),180)
 if(offerCookGuests([o]))return
 const g=guest(o.guest),d=getDish(o.recipe)
 toast(tr(`🐱 Meo meo meo! Khách mới ${g.name} vừa vào${d?' gọi '+d.name:''}!`,`🐱 Meow meow meow! New guest ${g.name} arrived${d?' for '+d.name:''}!`))
}
function toggleRealShift(){
 if(demo)return
 const sh=ensureShift()
 if(!sh.active)return openShiftPrepCheck()
 if(!sh.open)return shiftPanel()
 sh.open=false;sh.regular=[]
 sh.partySize=sh.partySent
 if(shiftFinished())return endRealShift()
 refreshShiftView()
}
function shiftFinished(){
 const sh=ensureShift()
 return sh.active&&!sh.open&&!handoff&&!activeFlight?.isConnected&&!sh.eating?.length&&!pendingOrders().length&&!(sh.partySent<sh.partySize)
}
// Hold every existing order at closing, including guests outside.
const pastClosingTime=(sh=ensureShift())=>sh.active&&sh.elapsed>=sh.duration
const finishingOrder=o=>!!o&&ensureShift().active&&(!ensureShift().open||pastClosingTime())
function advanceShift(seconds){
 const sh=ensureShift()
 if(!sh.active||!sh.regular)return
 const wasOver=pastClosingTime(sh)
 sh.elapsed+=seconds
 const occupied=sh.eating.length
 sh.eating=sh.eating.filter(x=>x.until>sh.elapsed)
 let changed=occupied!==sh.eating.length
 if(pastClosingTime(sh)){
  if(!wasOver||sh.open||sh.partySent<sh.partySize){
   sh.open=false
   sh.regular=[]
   sh.partySize=sh.partySent
   changed=true
  }
  if(changed)save()
  return changed
 }
 if(sh.partySize&&!sh.warned&&sh.elapsed>=sh.partyAt-5){
  sh.warned=true;AudioEngine.play('sfx_cat_chef_meow_happy',{rate:1.15,volume:.75});changed=true
  toast(tr('Đoàn sắp tới!','Party incoming!'))
 }
 const firstPartyWave=sh.partySent===0,partyArrived=[]
 while(sh.partySent<sh.partySize&&sh.elapsed>=sh.partyAt+1.25*sh.partySent){
  const po=queueGuest(true)
  if(!po)break
  partyArrived.push(po)
  sh.partySent++;changed=true
 }
 if(partyArrived.length){
  if(firstPartyWave)notifyGuestArrival(partyArrived,true)
  else offerCookGuests(partyArrived)
 }
 if(sh.open&&!pendingOrders().length){
  if(sh.regular.length&&sh.regular[0]>sh.elapsed+3){
   const pull=sh.regular[0]-(sh.elapsed+3)
   sh.regular=sh.regular.map(t=>Math.max(sh.elapsed+3,t-pull))
   changed=true
  }else if(!sh.regular.length&&sh.partySent<sh.partySize&&sh.partyAt>sh.elapsed+7){
   sh.partyAt=sh.elapsed+7;changed=true
  }
 }
 const arrived=[]
 while(sh.open&&sh.regular.length&&sh.regular[0]<=sh.elapsed&&canInvite()){
  const ro=queueGuest()
  if(!ro)break
  sh.regular.shift();arrived.push(ro);changed=true
 }
 if(arrived.length)notifyGuestArrival(arrived,false)

 if(sh.open&&!sh.regular.length&&sh.partySent===sh.partySize){
  sh.open=false
  changed=true
 }
 if(changed)save()
 return changed
}
function recordShiftService(o,grade){
 const sh=ensureShift()
 if(!sh.active||!sh.regular)return
 sh.bowls??=Math.max(0,sh.served-(grade?1:0))
 if(grade&&!o.takeaway){
  sh.bowls++
  const table=o.place?.[0]??0
  sh.usedTables??={}
  sh.usedTables[table]=(sh.usedTables[table]||0)+1
 }
 if(o.place&&grade){
  const duration=diningSeconds(o.guest)
  sh.eating.push({place:o.place,guest:o.guest,fur:o.fur,recipe:o.recipe,arrival:o.arrival,
   grade,duration,started:sh.elapsed,until:sh.elapsed+duration})
 }
 if(o.group&&grade&&++sh.partyServed===sh.partySize&&sh.elapsed-sh.partyAt<=Math.max(90,23*sh.partySize)+(sh.help?20:0)){
  sh.bonus=BALANCE.partyBonus
  earnCurrency('fish',sh.bonus,tr('Phục vụ trọn đoàn','Party bonus'))
  sh.fish+=sh.bonus
 }
}

function quickQuote(){
 const missing={}
 for(const o of pendingOrders())for(const [id,g] of Object.entries(o.short||{}))missing[id]=(missing[id]||0)+g
 if(!Object.keys(missing).length){
  const k=db.menu?.filter(k=>!academyMeals.has(k)).sort((a,b)=>servicePrice(getDish(a))-servicePrice(getDish(b)))[0]
  if(k&&!db.menu.some(k=>!academyMeals.has(k)&&portions(k)))for(const [id,g] of Object.entries(getDish(k).req)){
   const shortage=g-availableGrams(id)
   if(shortage>0)missing[id]=shortage
  }
 }
 const raw=Object.entries(missing).reduce((sum,[k,n])=>sum+items[k].price*n/500,0)
 const cost=Math.round(raw*BALANCE.express)
 return {missing,base:Math.round(raw),cost,loan:Math.max(0,cost-db.currencies.fish)}
}
function buyQuick(price,borrow){
 const {missing,cost,loan}=quickQuote()
 if(!Object.keys(missing).length)return closeSheet()
 if(price!==cost||borrow!==loan)return showQuick()
 const orders=pendingOrders().filter(o=>Object.keys(o.short||{}).length)
 if(loan&&!orders.some(o=>o.group))return
 if(!orders.length&&Object.values(missing).reduce((s,g)=>s+g,0)>fridgeFree())return showSpace(Object.values(missing).reduce((s,g)=>s+g,0),'quick')
 if(!pay(cost-loan,'fish',tr('Cậu Bảnh giao gấp','Bảnh express')))return
 if(loan){db.mun??=munNew();db.mun.loan=(db.mun.loan||0)+loan}
 if(orders.length)for(const o of orders){
  o.delivery=o.delivery||{}
  for(const [id,g] of Object.entries(o.short||{}))o.delivery[id]=(o.delivery[id]||0)+g
  o.short={}
 }
 else for(const [id,g] of Object.entries(missing))gain(id,g)
 if(ensureShift().active)ensureShift().express=(ensureShift().express||0)+1
 AudioEngine.play('sfx_buy_item_checkout')
 if(loan){
  AudioEngine.play('sfx_cat_chef_meow_happy',{volume:.6})
  toast(tr('Bảnh đã giao · Mun ứng ','Delivered · Mun covered ')+loan+' 🐟')
 }else toast(tr('Cậu Bảnh đã giao hàng · −','Bảnh delivered · −')+cost+' 🐟')
 save();render(true)
}
function goMarketForPendingMissing(){
 const {missing}=quickQuote()
 if(!Object.keys(missing).length)return go('market')
 marketTab='owned'
 Object.entries(missing).forEach(([id,diff])=>{
  if(!isIngUnlocked(id)){marketTab='unlock';return}
  const step=buyTiers(id)[0],add=Math.ceil(diff/step)*step
  marketCart[id]=Math.max(marketCart[id]||0,add)
 })
 closeSheet();save()
 if(hasMarketPass())go('market')
 else openMarket3D()
}
function shiftPanel(){
 const sh=ensureShift()
 if(!sh.active)return openShiftPrepCheck()
 if(shiftFinished())return endRealShift()
 const cards=pendingOrders().sort((a,b)=>a.patienceLeft-b.patienceLeft).map(o=>{
  const i=queue().indexOf(o),miss=Object.keys(o.short||{}).length
  return `<div class="kitchenTicket">${dishImg(o.recipe,38)}<div><b>${guest(o.guest).name} · ${finishingOrder(o)?tr('Chờ món','Waiting for food'):`<span data-wait="${i}">${Math.ceil(o.patienceLeft)}</span>s`}</b><small>${orderLocation(o)} · ${getDish(o.recipe).name}${miss?' · ⚠️ '+tr('Thiếu đồ','Short'):''}</small></div>`+
  (readyToCook(o)?btn(miss?tr('Mua đồ','Restock'):tr('Nấu','Cook'),`seatIndex=${i};go('cook')`,'chip'):o.takeaway?'':btn(tr('Xếp bàn','Seat'),`admit(queue()[${i}])`,'chip'))+'</div>'
 }).join('')
 const hasMissing=Object.keys(quickQuote().missing).length>0
 show(tr(`Ca ${sh.number} · ${sh.served}/${sh.maxGuests} khách`,`Shift ${sh.number} · ${sh.served}/${sh.maxGuests} guests`),`${sh.relief?`<div class="reliefCard">${reliefText()}</div>`:''}<div id="shiftCards">${cards}</div>`+
 (hasMissing?btn(hasMarketPass()?tr('🛒 Vào Sạp Chợ mua đồ thiếu','🛒 Buy missing at Market'):tr('🚶 Đi Chợ 3D mua đồ thiếu','🚶 Run 3D Market for missing'),'goMarketForPendingMissing()','cta')+btn(callBanhLabel(),'showQuick()','line'):'')+
 (sh.open?btn(tr('Ngừng đón khách','Stop arrivals'),'toggleRealShift()','line'):'')+link(tr('Xem sảnh','View hall'),'hall','line'))
}
function refreshShiftView(){
 save()
 if(route==='home'&&$('kitchen'))refreshCounter()
 else if(['hall','orders'].includes(route))render(true)
 else closeSheet()
 paintShiftHud()
}
function paintShiftHud(){
 const sh=ensureShift(),el=$('shiftHud')
 el.hidden=!!demo||!sh.active||!sh.regular
 if(el.hidden)return
 const warn=sh.warned&&sh.partySent<sh.partySize
 const left=Math.max(0,Math.ceil(sh.duration-sh.elapsed))
 const pending=pendingOrders(),wait=pending.filter(o=>!readyToCook(o))
 const urgent=pending.reduce((n,o)=>finishingOrder(o)?n:Math.min(n,Math.ceil(o.patienceLeft)),Infinity)
 const lacking=pending.some(o=>Object.keys(o.short||{}).length)||(sh.open&&!db.menu.some(k=>!academyMeals.has(k)&&portions(k)))
 const meals=sh.eating||[]
 const remaining=meals.length?Math.ceil(Math.max(...meals.map(m=>m.until))-sh.elapsed):0
 const closedLabel=tr('Đã đóng cửa','Closed')+' · '+pending.length+tr(' đơn',' orders')+(remaining?' · '+meals.length+' 🍽 '+remaining+'s':'')
 const label=shiftFinished()?tr('Tổng kết','Summary'):!sh.open?closedLabel:warn?`⚡ ${sh.partySize} ${tr('khách','guests')}`:
 `${Math.floor(left/60)}:${String(left%60).padStart(2,'0')} · ${sh.served}/${sh.maxGuests} ${wait.length?'🐾 '+wait.length:''} ${route!=='cook'&&urgent<Infinity?'⏳'+urgent:''}`
 el.classList.toggle('warning',warn||urgent<=8)
 el.children[0].textContent=label
 el.children[1].hidden=!lacking||shiftFinished()
 el.children[1].title=callBanhLabel()
 const bell=el.children[2]
 bell.hidden=!sh.open
 bell.disabled=!canInvite()||sh.rings>=sh.bellMax||sh.elapsed<sh.bellReady
 bell.classList.toggle('lucky',bellLucky(sh)&&!bell.disabled)
 bell.textContent=`🔔 ${sh.bellMax-sh.rings}/${sh.bellMax}`
}
function migrateDiner(){
 migrateMun()
 // Existing diners retain the rank earned before menu milestones were introduced.
 db.rankFloor??=Math.max(0,BALANCE.thresholds.filter(n=>db.served>=n).length-1)
 ensureUnlockedIngredients()
 migrateMenuProgress()
 if(!WEATHER_LIST.some(w=>w.id===db.weather)||!Array.isArray(db.weatherPicks)||
    new Set(db.weatherPicks).size!==6||db.weatherPicks.length!==6||
    db.weatherPicks.some(id=>!weatherRecipes.has(id)||weatherFit(items[id],currentWeather())<.58)){
  Object.assign(db,rollWeather(db,true))
 }
 if(!Number.isInteger(db.starterIndex))db.starterSpun=true
 db.completedShifts??=db.mun?.shifts||0
 db.counter.tables??=[1,1,0,0,0,0]
 if(db.counter.tables[1]===0&&guests.some(g=>g.vip&&db.unlockedCustomers.includes(g.id)))db.counter.tables[1]=1
 db.stockSince??={}
 db.menu??=suggestMenu()
 db.counter.pickupLevel??=1
 const old=ensureShift()
 old.eating??=[]
 old.eating.forEach((meal,i)=>{meal.arrival??=-(i+1)})
 if(old.active&&!old.regular){
  const sh=plannedShift(old.number)
  Object.assign(sh,{served:old.served,bowls:old.bowls??old.served,fish:old.fish,bell:old.bell,perfect:old.perfect,xp:old.xp,reviews:old.reviews,shown:pendingOrders().length,open:old.open,partySize:0})
  sh.regular=old.open?sh.regular.slice(sh.shown+sh.served):[]
  db.shift=sh
 }
}

