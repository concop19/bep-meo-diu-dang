const examples=Object.assign({},...Object.values(book).map(recipe=>recipe[3]).reverse())
let sample='thit_heo'
const masks=new Map()
function sliceMask(id){
 const k=sliceArtKey(id)
 if(!masks.has(k)){
   const canvas=document.createElement('canvas')
   canvas.width=640;canvas.height=288
   const ctx=canvas.getContext('2d')
   ctx.scale(2,2)
   const shape=new DOMParser().parseFromString(sliceArt[k],'image/svg+xml').querySelector('[data-mass]')
   ctx.fill(new Path2D(shape.getAttribute('d')))
   masks.set(k,ctx.getImageData(0,0,640,288).data)
 }
 return masks.get(k)
}
// Keep the left or upper side for cooking, independent of swipe direction.
function sliceGeometry([x,y,u,v]){
 const len=Math.hypot(u-x,v-y)
 const dx=(u-x)/len,dy=(v-y)/len
 const sign=(Math.abs(dy)>=Math.abs(dx)?dy:-dx)>0?1:-1
 const nx=dy*sign,ny=-dx*sign
 function polygon(side){
   return [[-800,0],[800,0],[800,side*800],[-800,side*800]].map(([t,h])=>
     [x+t*dx+h*nx,y+t*dy+h*ny].join(',')).join(' ')
 }
 return {len,dx,dy,nx,ny,polygon}
}
function measureCut(id,line,total){
 const [x,y]=line,{len,dx,dy,nx,ny}=sliceGeometry(line)
 if(len<12)return 0
 const pixels=sliceMask(id)
 let mass=0,portion=0,start=Infinity,end=-Infinity
 for(let j=0,k=3;j<288;j++){
   const b=(j+.5)/2-y
   for(let i=0;i<640;i++,k+=4){
     const w=pixels[k]
     if(!w)continue
     const a=(i+.5)/2-x,d=a*nx+b*ny
     mass+=w
     if(d<0)portion+=w
     if(Math.abs(d)<.4){
       const t=a*dx+b*dy
       start=Math.min(start,t);end=Math.max(end,t)
     }
   }
 }
 // Allow a fingertip to land just inside the edge.
 if(start < -10 || end>len+10 || end-start<6)return 0
 const n=Math.round(total*portion/mass)
 return n>0&&n<total?n:0
}
function sliceIngScore(actual,target){
 if(!target||target<=0)return {score:100,errPct:0,tier:'ok'}
 const errPct=Math.abs(actual-target)/target
 const freeTol=0.08+0.02*(db?.cat?.skills?.[2]||0) // 8%..18% perfect tolerance
 let score
 if(errPct<=freeTol)score=100
 else if(errPct<=0.22)score=Math.round(100-((errPct-freeTol)/(0.22-freeTol))*25)
 else if(errPct<=0.45)score=Math.round(75-((errPct-0.22)/0.23)*40)
 else score=Math.max(0,Math.round(35-((errPct-0.45)/0.45)*35))
 const tier=score>=85?'ok':score>=60?'warn':'bad'
 return {score,errPct:Math.round(errPct*100),tier}
}
function measureCutSmart(id,line,total,target){
 const leftG=measureCut(id,line,total)
 if(!leftG)return null
 const rightG=total-leftG
 if(!target||target<=0){
  return {grams:leftG,side:-1,reserve:rightG,...sliceIngScore(leftG,target)}
 }
 // Automatically pick whichever half (left/upper = -1 or right/lower = +1) is closest to target grams!
 const leftErr=Math.abs(leftG-target),rightErr=Math.abs(rightG-target)
 const side=leftErr<=rightErr?-1:1
 const chosen=side===-1?leftG:rightG
 const reserve=total-chosen
 return {grams:chosen,side,reserve,...sliceIngScore(chosen,target)}
}
function portionLabel(n,total,target,side=-1){
 const sc=sliceIngScore(n,target)
 if(route==='cook')return `<span>${tr('Phần nấu','Cook')} <b>${n} g</b></span><span>${tr('Cất lại','Keep')} <b>${total-n} g</b></span>`
 const col=sc.tier==='ok'?'#3b6e2f':sc.tier==='warn'?'#b5691a':'#b83a24'
 const diff=n-target
 const diffTxt=diff===0?'0%':`${diff>0?'+':''}${Math.round(diff/Math.max(1,target)*100)}%`
 return `<b style="color:${col}">${tr('Phần nấu','Cook')} · ${n} g (${diffTxt}) · ${sc.score}đ</b><span>${tr('Cất lại','Keep')} · ${total-n} g</span>`
}
function sliceBoard(id,i,amount,total,target){
 const k=sliceArtKey(id)
 const body=sliceArt[k].slice(sliceArt[k].indexOf('>')+1).split('</svg>')[0]
 const line=route==='practice'?null:current().prep.lines?.[i]
 const side=route==='practice'?-1:(current().prep.sides?.[i]||-1)
 const g=line&&sliceGeometry(line)
 const cookSide=side,keepSide=-side
 const order=route==='practice'?null:current()
 const rotating=!line&&order?.challenge==='spin'&&db.settings.motion&&quietKitchen(order)&&!order.fixedBoard&&
  i===required(order).findIndex(([id,g])=>items[id]?.prep!=='direct'&&availableGrams(id,order)>g)
 return `<div class="sliceBlock${line?' separated':''}" id="block${i}">
 ${rotating&&level()>=6?btn(tr('Giữ thớt','Steady board'),'current().fixedBoard=true;render(true)','chip'):''}
 <div class="woodBoard" data-item="${id}" data-total="${total}" data-target="${target}"
 onpointerdown="drawCut(event,${i})" onpointermove="drawCut(event,${i})" onpointerup="drawCut(event,${i})"
 onpointercancel="drawCut(event,${i})" onlostpointercapture="drawCut(event,${i})" oncontextmenu="event.preventDefault()">
 <svg class="${rotating?'turnBoard':''}" viewBox="0 0 320 144" aria-label="${items[id].name}">
 <defs><g id="raw${i}">${body}</g>
 <clipPath id="left${i}"><polygon points="${line?g.polygon(cookSide):'0,0 320,0 320,144 0,144'}"/></clipPath>
 <clipPath id="right${i}"><polygon points="${line?g.polygon(keepSide):''}"/></clipPath></defs>
 <g class="portion" style="transform:translate(${line?9*cookSide*g.nx:0}px,${line?9*cookSide*g.ny:0}px)"><use href="#raw${i}" clip-path="url(#left${i})"/></g>
 <g class="reserve" style="transform:translate(${line?9*keepSide*g.nx:0}px,${line?9*keepSide*g.ny:0}px)"><use href="#raw${i}" clip-path="url(#right${i})"/></g>
 <use class="whole" href="#raw${i}"/>
 <g class="marker" stroke-linecap="round"><path stroke="#623b22" stroke-width="5"/><path stroke="#fffceb" stroke-width="2.5" stroke-dasharray="6 4"/></g>
 </svg></div>
 <div class="portionText">${line?portionLabel(amount,total,target,side):route==='cook'?'':`<span class="sliceCue">${seasonArt.knife||''} <span>${tr(`Kéo qua hai mép để cắt <b>${target} g</b>`,`Swipe edge to edge for <b>${target} g</b>`)}</span></span>`}</div></div>`
}
function cutVerdict(grams,target,i){
 const {score,tier}=sliceIngScore(grams,target)
 const tone=score===100?'perfect':tier
 const label=score===100?tr('Hoàn hảo!','Perfect!'):tier==='ok'?tr('Rất tốt!','Great!'):tier==='warn'?tr('Gần đúng!','Almost!'):tr('Lệch rồi!','Off target!')
 const diff=grams-target
 const delta=score===100?tr('Chuẩn lượng','On target'):diff>0?tr(`Dư ${diff} g`,`${diff} g over`):tr(`Thiếu ${-diff} g`,`${-diff} g short`)
 return `<div class="cutResult ${tone}">
  ${mascot('chef',58,{expr:tier==='ok'?'joy':'wow',noShadow:true})}
  <div><b>${label}</b><small>${delta}</small></div>
  <strong>${score}<small>/100</small></strong>
  ${score<100&&route==='cook'?btn(tr('↻ Cắt lại','↻ Retry'),`retryCut(${i})`,'cutRetry'):''}
 </div>`
}
function retryCut(i){
 const p=current()?.prep
 if(!p||!$('block'+i)||!$('cutFeedback'))return
 p.cut[i]=0
 p.lines[i]=null
 p.sides[i]=null
 selectPrep(i)
}
function drawCut(e,i){
 const board=e.currentTarget,block=board.parentElement
 const svg=board.querySelector('svg')
 const point=()=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
 if(e.type==='pointerdown'){
   if(board.stroke||e.button!==0)return
   if(route==='practice')block.querySelector('.cutResult')?.remove()
   svg.style.animationPlayState='paused'
   board.setPointerCapture(e.pointerId)
   board.stroke={id:e.pointerId,from:point()}
   block.classList.add('drawing')
   AudioEngine?.play('sfx_knife_swipe_guide',{volume:0.65,jitter:0.05})
 }
 if(board.stroke?.id!==e.pointerId)return
 const {x,y}=board.stroke.from
 if(e.type==='pointermove'||e.type==='pointerdown'){
   const p=point()
   for(const path of svg.querySelectorAll('.marker path'))path.setAttribute('d',`M${x} ${y}L${p.x} ${p.y}`)
   return
 }
 board.stroke=null
 block.classList.remove('drawing')
 if(e.type!=='pointerup')return
 const p=point(),line=[x,y,p.x,p.y]
 const {item,total,target}=board.dataset
 const cutRes=measureCutSmart(item,line,+total,+target)
 if(!cutRes){AudioEngine?.play('sfx_not_enough_coin',{volume:0.45,rate:1.15});return toast('Kéo từ mép này qua hết mép bên kia nhé!')}
 AudioEngine?.playSlice(item,cutRes.score===100)
 const n=cutRes.grams,cookSide=cutRes.side,keepSide=-cutRes.side
 const g=sliceGeometry(line)
 $('left'+i).firstElementChild.setAttribute('points',g.polygon(cookSide))
 $('right'+i).firstElementChild.setAttribute('points',g.polygon(keepSide))
 for(const [selector,mult] of [['.portion',9*cookSide],['.reserve',9*keepSide]]){
   const piece=svg.querySelector(selector)
   piece.style.transform='translate('+mult*g.nx+'px,'+mult*g.ny+'px)'
   if(db.settings.motion)piece.animate([{transform:'translate(0,0)'},{transform:piece.style.transform}],{duration:330,easing:'ease-out'})
 }
 block.classList.add('separated')
 block.querySelector('.portionText').innerHTML=portionLabel(n,+total,+target,cookSide)
 if(route!=='practice'){
   const prep=current().prep
   ;(prep.lines??=[])[i]=line
   ;(prep.sides??=[])[i]=cookSide
   prep.cut[i]=n
   finishIngredient(current(),i,cutRes)
 }else{
   block.insertAdjacentHTML('beforeend',cutVerdict(n,+target,i))
   const badge=block.lastElementChild
   badge.classList.add('justCut')
   setTimeout(()=>badge.remove(),1550)
 }
}
function practice(){
 return head('Thớt tập cắt','','orders')+
 '<div class="sampleTabs">'+Object.keys(examples).map(k=>btn(items[k].name,`sample='${k}';render()`,sample===k?'chip on':'chip')).join('')+'</div>'+
 panel(row('<b>'+items[sample].name+' · 500 g</b>','Mục tiêu '+examples[sample]+' g')+sliceBoard(sample,0,0,500,examples[sample]))+
 note('Kéo dọc, ngang hoặc chéo. Nhả tay để cắt, kéo lại để thử nhát khác. Tập cắt không trừ nguyên liệu.','market')+next('Về quầy','orders')
}
function putInPot(){
 const o=current()
 const chk=RecipeInventoryEngine.validateDishStock(o.recipe)
 if(!chk.ok)return toast(tr('🚫 Thiếu nguyên liệu trong tủ lạnh!','🚫 Missing ingredients in Fridge!'))
 if(required(o).some(([k],i)=>!o.prep.cut?.[i]))return toast(tr('Hoàn tất sơ chế hết nguyên liệu trước nhé!','Finish prepping all ingredients first!'))
 o.prep.stage=2
 o.prep.dropped=false
 o.prep.waterUsed=0
 render()
}
