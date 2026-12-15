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
function portionLabel(n,total,target){
 return `<b style="color:${Math.abs(n-target)<=20?'#447140':'#ae4e2b'}">Phần nấu · ${n} g</b><span>Cất lại · ${total-n} g</span>`
}
function sliceBoard(id,i,amount,total,target){
 const k=sliceArtKey(id)
 const body=sliceArt[k].slice(sliceArt[k].indexOf('>')+1).split('</svg>')[0]
 const line=route==='practice'?null:current().prep.lines?.[i]
 const g=line&&sliceGeometry(line)
 return `<div class="sliceBlock${line?' separated':''}" id="block${i}">
 <div class="woodBoard" data-item="${id}" data-total="${total}" data-target="${target}"
 onpointerdown="drawCut(event,${i})" onpointermove="drawCut(event,${i})" onpointerup="drawCut(event,${i})"
 onpointercancel="drawCut(event,${i})" onlostpointercapture="drawCut(event,${i})" oncontextmenu="event.preventDefault()">
 <svg viewBox="0 0 320 144" aria-label="${items[id].name}">
 <defs><g id="raw${i}">${body}</g>
 <clipPath id="left${i}"><polygon points="${line?g.polygon(-1):'0,0 320,0 320,144 0,144'}"/></clipPath>
 <clipPath id="right${i}"><polygon points="${line?g.polygon(1):''}"/></clipPath></defs>
 <g class="portion" style="transform:translate(${line?-9*g.nx:0}px,${line?-9*g.ny:0}px)"><use href="#raw${i}" clip-path="url(#left${i})"/></g>
 <g class="reserve" style="transform:translate(${line?9*g.nx:0}px,${line?9*g.ny:0}px)"><use href="#raw${i}" clip-path="url(#right${i})"/></g>
 <use class="whole" href="#raw${i}"/>
 <g class="marker" stroke-linecap="round"><path stroke="#623b22" stroke-width="5"/><path stroke="#fffceb" stroke-width="2.5" stroke-dasharray="6 4"/></g>
 </svg></div>
 <div class="portionText">${line?portionLabel(amount,total,target):`<span class="sliceCue">${seasonArt.knife||''} Kéo qua nguyên liệu rồi nhả tay để cắt.</span>`}</div></div>`
}
function drawCut(e,i){
 const board=e.currentTarget,block=board.parentElement
 const svg=board.querySelector('svg')
 const point=()=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
 if(e.type==='pointerdown'){
   if(board.stroke||e.button!==0)return
   board.setPointerCapture(e.pointerId)
   board.stroke={id:e.pointerId,from:point()}
   block.classList.add('drawing')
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
 const n=measureCut(item,line,+total)
 if(!n)return toast('Kéo từ mép này qua hết mép bên kia nhé!')
 const g=sliceGeometry(line)
 $('left'+i).firstElementChild.setAttribute('points',g.polygon(-1))
 $('right'+i).firstElementChild.setAttribute('points',g.polygon(1))
 for(const [selector,offset] of [['.portion',-9],['.reserve',9]]){
   const piece=svg.querySelector(selector)
   piece.style.transform='translate('+offset*g.nx+'px,'+offset*g.ny+'px)'
   piece.animate([{transform:'translate(0,0)'},{transform:piece.style.transform}],{duration:330,easing:'ease-out'})
 }
 block.classList.add('separated')
 block.querySelector('.portionText').innerHTML=portionLabel(n,+total,+target)
 if(route!=='practice'){
   const prep=current().prep
   ;(prep.lines??=[])[i]=line
   prep.cut[i]=n
   save()
   if(typeof updatePotBtnState==='function')updatePotBtnState()
   const reqs=required(current())
   if(reqs.every((_,idx)=>prep.cut[idx]>0))toast(tr('✂ Đã cắt xong! Bấm "Cho vào nồi nấu →" để nêm gia vị nhé!','✂ Slicing done! Tap "Put Into Pot →" to season!'))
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
 if(required(o).some((_,i)=>!o.prep.lines?.[i]))return toast('Cắt hết nguyên liệu trên thớt trước nhé!')
 o.prep.stage=2
 o.prep.dropped=false
 o.prep.waterUsed=0
 render()
}
