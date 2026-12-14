// Temporary service simulation. Never mutate the saved queue or the wallet.
let demo=null,serviceSerial=0
const trialMenu=['shrimp','squid','salad','tofu','crab','fish','pork','soup']
function startService(count=2){
 demo={tables:[3,1,2,1,0,0],seated:[],open:true,capacity:count,index:0,line:trialMenu.map((recipe,i)=>({
   guest:guests[[0,2,5,8,13,11,15,9][i]].id,recipe,accepted:false,reaction:null
 })),happy:0,sad:0}
 animateService([0,1,2,3],[0,1])
}
function atCounter(){
 return demo.open?demo.line.slice(0,demo.capacity):[]
}
function demoDiners(){
 return atCounter().map(({guest:id,recipe},seat)=>({seat,side:demoSide(seat),name:guest(id).name,dish:getDish(recipe).name,animation:cats[id]}))
}
function demoSide(i){return demo.capacity===2&&i===0&&!demo.lastRight?'left':'right'}
function animateService(leaving,hidden){
 const motion=db.settings.motion
 if(!motion){refreshService();return}
 if(!$('kitchen').dataset.ready){paintService();return}
 demo.busy=++serviceSerial
 demo.hidden=hidden
 paintService()
 $('kitchen').contentWindow.postMessage({serviceChange:demo.busy,leaving,diners:demoDiners(),motion},'*')
}
function finishService(id){
 if(!demo||!demo.busy||demo.busy!==id)return
 demo.busy=null
 demo.hidden=[]
 paintService()
}
function refreshService(){
 if(!demo)return render()
 demo.index=Math.min(demo.index,Math.max(0,atCounter().length-1))
 paintService()
 $('kitchen').contentWindow.postMessage({refreshGuests:true,diners:demoDiners(),motion:db.settings.motion},'*')
}
function selectDiner(i){
 if(!demo||demo.busy||!atCounter()[i])return
 demo.index=i
 paintService()
}
function confirmDish(){
 if(demo&&!demo.busy)admit(atCounter()[demo.index])
}
function toggleOpen(){
 if(demo.busy)return
 demo.open=!demo.open
 demo.index=0
 animateService([0,1],[0,1])
}
function orderBubble(o,i,n){
 if(demo.busy&&demo.hidden.includes(i))return ''
 const d=getDish(o.recipe)
 const feedback=o.reaction!==null
 const contents=feedback?(o.reaction?'😍 Ngon lắm!':'😞 Chưa hợp vị') : dishImg(o.recipe,46)+'<span>'+d.name+'</span>'
 return btn(contents,'selectDiner('+i+')','orderBubble '+(i===demo.index?'focus ':'')+(demoSide(i)==='left'?'west':'east'))
}
function paintService(){
 const host=$('serviceDemo')
 if(!demo){
   host.innerHTML=btn('Thử đón khách','startService()','openDemo')
   return
 }
 const list=atCounter(),o=list[demo.index],waiting=demo.line.length-list.length
 const switcher=list.map((a,i)=>demo.busy&&demo.hidden.includes(i)?'':btn(icon(a.guest,40)+guest(a.guest).name,'selectDiner('+i+')','guestPick '+(i===demo.index?'chosenGuest':''))).join('')
 let actions
 if(demo.busy)actions='<span class="moving">'+(demo.open?'Đang chuyển lượt…':'Đang đóng cửa…')+'</span>'
 else if(!demo.open)actions=btn('Mở cửa','toggleOpen()','on')+btn('Kết thúc thử','demo=null;render()')
 else if(!o)actions=demo.seated.length?link('Xem bàn ăn','hall','on'):btn('Thử lại','startService(demo.capacity)','on')+btn('Kết thúc thử','demo=null;render()')
 else actions=btn('OK · Nhận món','confirmDish()','on')
 if(demo.seated.length&&(!demo.open||o)&&!demo.busy)actions+=link('Sảnh · '+demo.seated.length,'hall')
 host.innerHTML=`<div class="demoToolbar">
 ${btn(demo.open?'Đóng cửa':'Mở cửa','toggleOpen()','doorSwitch')}
 <b>${waiting} khách chờ</b>
 ${btn('Thoát thử','demo=null;render()')}</div>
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
