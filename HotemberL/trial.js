// Temporary service simulation. Never mutate the saved queue or the wallet.
let demo=null,serviceSerial=0
const trialMenu=['shrimp','squid','salad','tofu','crab','fish','pork','soup']
function startService(count=2){
 demo={tables:[3,1,2,1,0,0],seated:[],open:true,capacity:count,index:0,line:trialMenu.map((recipe,i)=>({
   fur:rollGuestFur(),guest:guests[[0,2,5,8,13,11,15,9][i]].id,recipe,accepted:false,reaction:null
 })),happy:0,sad:0}
 animateService()
}
function atCounter(){
 return demo.open?demo.line.slice(0,demo.capacity):[]
}
function demoDiners(){
 return atCounter().map(({guest:id,recipe,fur},seat)=>({id:'demo-'+id,seat,name:guest(id).name,dish:getDish(recipe).name,animation:guestAnimation(id,fur)}))
}
function animateService(){
 const frame=$('kitchen')
 const id=++serviceSerial
 frame.dataset.walking=id
 if(demo)demo.busy=id
 paintService()
 if(frame.dataset.ready)sendGuests()
}
function sendGuests(){
 const frame=$('kitchen')
 frame.contentWindow.postMessage({serviceChange:+frame.dataset.walking,diners:demo?demoDiners():counterDiners(),motion:db.settings.motion},'*')
}
function finishService(id){
 const frame=$('kitchen')
 if(!frame||+frame.dataset.walking!==id)return
 delete frame.dataset.walking
 if(demo)demo.busy=null
 paintService()
}
function refreshService(){
 demo.index=Math.min(demo.index,Math.max(0,atCounter().length-1))
 animateService()
}
function selectDiner(i){
 if(!demo||demo.busy||!atCounter()[i])return
 demo.index=i
 paintService()
}
function removeDemoGuest(){
 if(!demo||demo.busy||!atCounter()[demo.index])return
 demo.line.splice(demo.index,1)
 demo.index=0
 refreshService()
}
function confirmDish(){
 if(demo&&!demo.busy)admit(atCounter()[demo.index])
}
function toggleOpen(){
 if(demo.busy)return
 demo.open=!demo.open
 demo.index=0
 animateService()
}
function orderBubble(o,i,n){
 if(demo.busy)return ''
 const d=getDish(o.recipe)
 const feedback=o.reaction!==null
 const contents=feedback?(o.reaction?'😍 Ngon lắm!':'😞 Chưa hợp vị') : dishImg(o.recipe,46)+'<span>'+d.name+'</span>'
 return btn(contents,'selectDiner('+i+')','orderBubble '+(i===demo.index?'focus ':'')+(i===0?'west':'east'))
}
function cookDemoOrder(target){
 if(!demo)return
 demo=null
 go('home')
 openShiftPrepCheck()
}
function paintService(){
 const host=$('serviceDemo')
 if(!demo){
   const list=$('kitchen').dataset.walking?[]:windowGuests()
   const atWindow=list.some(o=>o.pickup)
   host.innerHTML=pickupSign()+(ensureShift().active?'':btn('Thử đón khách','startService()','openDemo'))+
    `<div class="sceneFit liveRequests">${list.map((o,i)=>{
     const x=[[],[28],[28,68],[26,53,78],[22,42,63,83]][list.length][i]
     const dish=getDish(o.recipe)
     if(atWindow){
      if(o===handoff?.order)return ''
      const label=o.pickup?tr('Mang về','To go'):tr('Ăn tại quán','Dine in')
      return `<button class="requestBubble windowOrder ${list.length<=2?'namedOrder':''}" data-index="${i}" style="left:${x}%" onclick="reviewRequest(${queue().indexOf(o)})" aria-label="${label} · ${esc(guest(o.guest).name)} · ${esc(dish.name)}">${servedDish(o.recipe,31)}${list.length<=2?'<span>'+esc(dish.name)+'</span>':''}<b>${o.pickup?'🛍️':'🍽️'}</b></button>`
     }
     return `<button class="requestBubble" style="left:${x}%" onclick="reviewRequest(${queue().indexOf(o)})" aria-label="${esc(dish.name)}">${dishImg(o.recipe,38)}${list.length<=2?'<span>'+dish.name+'</span>':''}</button>`
    }).join('')}</div>`
   if(atWindow)alignWindowOrders()
   return
 }
 const list=atCounter(),o=list[demo.index],waiting=demo.line.length-list.length
 const switcher=list.map((a,i)=>demo.busy?'':btn(icon(a.guest,40,false,a.fur)+guest(a.guest).name,'selectDiner('+i+')','guestPick '+(i===demo.index?'chosenGuest':''))).join('')
 let actions
 if(demo.busy)actions='<span class="moving">'+(demo.open?'Đang chuyển lượt…':'Đang đóng cửa…')+'</span>'
 else if(!demo.open)actions=btn('Mở cửa','toggleOpen()','on')
 else if(!o)actions=btn('Thử lại','startService(demo.capacity)','on')
 else actions=btn('Nhận món','confirmDish()','on')+btn('Từ chối','removeDemoGuest()','no')
 if(demo.seated.length&&!demo.busy)actions+=btn('Chờ nấu · '+demo.seated.filter(o=>o.reaction===null).length,'kitchenQueue()','yes')+link('Sảnh','hall')
 host.innerHTML=`<div class="demoToolbar">
 ${btn(demo.open?'Đóng cửa':'Mở cửa','toggleOpen()','doorSwitch')}
 <b>${waiting} khách chờ</b>
 ${btn('Thoát thử','demo=null;refreshCounter()')}</div>
 <div class="capacity">Mỗi lượt ${[1,2].map(n=>btn(n+' khách','demo.capacity='+n+';refreshService()',demo.capacity===n?'on':'')).join('')}</div>
 <div class="sceneFit">${list.map((a,i)=>orderBubble(a,i,list.length)).join('')}
 ${!demo.open||!o?'<strong class="shopSign">'+(demo.open?'Đã phục vụ hết':'Đã đóng cửa')+'</strong>':''}</div>
 <section class="servicePanel" aria-live="polite">
 <div class="guestRow">${switcher||('Hài lòng '+demo.happy+' · Không hài lòng '+demo.sad)}
 ${list.length>1&&!demo.busy?btn('›','selectDiner(1-demo.index)','round'):''}</div>
 <div class="serviceActions">${actions}</div></section>`
 if(demo.busy)host.querySelectorAll('button:not(.demoToolbar button:last-child)').forEach(b=>b.disabled=true)
 cleanup();pets(host)
}
