// Per-cell wear is persistent. Stroke direction and the temporary glare are local to a gesture.
const scrubStages=['cloth','soapTable','scrub','mop']
const scouring=w=>scrubStages.includes(w.stage)
function scrubTypes(w){
 const types=w.spots.map((_,i)=>[2,3,4+(w.done+w.ti)%2,2][i%4])
 // Vary the dishes; the most stubborn patches occur on every third dish.
 if(w.stage==='soap'||w.stage==='scrub')types[2]=w.done%3===2?4+w.ti%2:2
 return types
}
function scrubActive(w,k){
 const level=w.soil[k]
 return w.stage==='cloth'?level===2:w.stage==='soapTable'?level>2:true
}
function scrubNeed(w,k){
 const n=w.soil[k]
 return w.stage==='scrub'&&washLevel()>=2&&n===3?2:n
}
function scrubRadius(w){
 return w.stage==='scrub'?[26,38,52][Math.min(2,washLevel())]:29
}
function scrubInit(w){
 if(!w.spots)return
 if(!w.soil||w.soil.length!==w.spots.length)w.soil=scrubTypes(w)
 w.gloss??=[]
 if(!w.wearVersion){
  // Old saves contain a list of erased point indices, not pass counts.
  const old=w.marks||[]
  w.marks=[]
  if(scouring(w))wcDots(w).forEach((d,i)=>{
   if(old.includes(i)&&scrubActive(w,d.k))w.marks[i]=1
  })
  w.wearVersion=1
 }
}
function scrubState(w,dots=wcDots(w)){
 const patches=w.spots.map((_,k)=>({active:scrubActive(w,k),need:scrubNeed(w,k),total:0,full:0,sum:0}))
 dots.forEach((d,i)=>{
  const a=patches[d.k],v=Math.min(w.marks[i]||0,a.need)
  a.total++;a.sum+=v
  if(v===a.need)a.full++
 })
 for(const a of patches){
  a.done=a.full>=Math.ceil(a.total*.78)
  a.progress=a.done?1:a.sum/(a.need*a.total)
 }
 return patches
}
function washCovered(w,dots){
 return scrubState(w,dots).every(a=>!a.active||a.done)
}
function scrubLine(w,drag,p){
 // Discard jitter and count one pass per cell, irrespective of pointer event frequency.
 const s=drag.stroke??={anchor:drag.last,visited:new Set(),turn:0}
 const a=s.anchor,dx=p.x-a.x,dy=p.y-a.y,len=Math.hypot(dx,dy)
 if(len<12)return false
 const ux=dx/len,uy=dy/len
 if(s.axis){
  const cross=s.axis.x*uy-s.axis.y*ux,dot=s.axis.x*ux+s.axis.y*uy
  s.turn+=Math.atan2(cross,dot)
  if(dot<-.55||Math.abs(s.turn)>Math.PI*1.67){
   s.visited.clear();s.turn=0;s.path=null
  }
 }
 s.axis={x:ux,y:uy};s.anchor=p
 const dots=drag.dots??=wcDots(w),radius=scrubRadius(w)
 const before=scrubState(w,dots)
 let strength=0
 for(const [i,d] of dots.entries()){
  const patch=before[d.k]
  if(!patch.active||patch.done)continue
  const t=Math.min(len,Math.max(0,(d.x-a.x)*ux+(d.y-a.y)*uy))
  const dist=Math.hypot(a.x+t*ux-d.x,a.y+t*uy-d.y)
  if(dist>radius){
   if(dist>radius+12)s.visited.delete(i)
   continue
  }
  if(!s.visited.has(i)){
   w.marks[i]=Math.min(patch.need,(w.marks[i]||0)+1)
   s.visited.add(i)
  }
  strength=Math.max(strength,w.marks[i]/patch.need)
 }
 const floor=w.stage==='mop',dish=w.stage==='scrub'
 const surface=q=>dish?Math.hypot(q.x-170,q.y-285)<112:floor?q.y>93&&q.y<387:q.y>15&&q.y<287
 if(!surface(a)&&!surface(p)&&!strength)return false
 if(floor){
  for(let i=0;i<=len;i+=12){
   const x=Math.round(a.x+i*ux),y=Math.round(a.y+i*uy)
   if(x>0&&x<340&&y>100&&y<380&&!w.wet.some(([u,v])=>Math.hypot(u-x,v-y)<24))w.wet.push([x,y])
  }
 }
 // Bound save size even for players who keep polishing the same spot.
 if(!s.path||s.path.xy.length>=32){
  s.path={xy:[Math.round(a.x),Math.round(a.y)],power:0}
  w.gloss.push(s.path)
  if(w.gloss.length>12)w.gloss.shift()
 }
 s.path.xy.push(Math.round(p.x),Math.round(p.y))
 s.path.power=Math.max(s.path.power,Math.round(100*strength))
 return true
}
function scrubStain(w,k){
 const [x,y,a,b]=w.spots[k],n=w.soil[k]
 if(n===2)return washSpill(x,y,a,b,k+w.done)
 if(n===3)return `<g transform="translate(${x} ${y}) scale(${a/38} ${b/24})">
 <path d="M-32-4Q-41-17-16-16Q-5-27 11-16Q31-17 29-6Q44 7 22 11Q13 23-3 17Q-27 22-26 9Q-41 6-32-4" fill="#dc8127" stroke="#b85a1c" stroke-width="2" opacity=".83"/>
 <ellipse cx="-5" cy="-1" rx="21" ry="11" fill="#ffcb4b" opacity=".73"/>
 <path d="M-21-6Q-16-11-5-10M7 10l7-3" fill="none" stroke="#fff5af" stroke-width="3" stroke-linecap="round"/>
 <circle cx="31" cy="-13" r="4" fill="#d88222"/><circle cx="-16" cy="4" r="3" fill="#c96912"/></g>`
 return `<g transform="translate(${x} ${y}) scale(${a/38} ${b/24})">
 <path d="M-32-7L-22-16L-12-14L-3-21L13-15L22-17L32-4L27 7L14 11L7 19L-7 15L-24 18L-33 6Z" fill="${n===5?'#482521':'#75422b'}" stroke="#a35528" stroke-width="3"/>
 <path d="M-16-14L-9-2L-19 5M-9-2L3 2L5 13M3 2L13-6L22-5M13-6L11-12" fill="none" stroke="#d08b4e" stroke-width="2"/>
 <circle cx="30" cy="13" r="3" fill="#67311c"/><circle cx="-29" cy="-16" r="2.5" fill="#6d3521"/></g>`
}
function scrubLayer(w){
 const dots=wcDots(w),states=scrubState(w,dots),dish=w.stage==='scrub'||w.stage==='soap',floor=w.stage==='mop'||w.stage==='sweep'
 const clip=dish?'<circle cx="170" cy="285" r="94"/>':floor?'<rect x="3" y="94" width="334" height="288" rx="8"/>':'<rect x="12" y="16" width="316" height="263" rx="32"/>'
 const color=dish?'#c1fbff':floor?'#8bddff':'#ffebae'
 const stains=[],feedback=[]
 states.forEach((a,k)=>{
  const [x,y,,b]=w.spots[k]
  if(w.stage==='soapTable'&&w.soil[k]===2)return
  stains.push(`<g data-stain="${k}">${scrubStain(w,k)}</g>`)
  if(!scouring(w)||!a.active)return
  const dots=wcRepeat(a.need,i=>`<circle cx="${(i-(a.need-1)/2)*9}" r="3.3"/>`)
  feedback.push(`<g data-stars="${k}" display="none">${washProp('star',x,y,.52)+washProp('star',x+14,y-7,.25)}</g>
   <g data-progress="${k}" transform="translate(${x} ${y+b+4})"><rect x="${-(a.need*9+5)/2}" y="-5.5" width="${a.need*9+5}" height="11" rx="5.5" fill="#5d392adb"/>${dots}</g>`)
 })
 return `<defs><clipPath id="wcSurface">${clip}</clipPath><mask id="wcRub" maskUnits="userSpaceOnUse" x="0" y="0" width="340" height="420"><rect width="340" height="420" fill="white"/></mask></defs>
 <g mask="url(#wcRub)">${stains.join('')}</g><g clip-path="url(#wcSurface)"><g id="wcShine" stroke="${color}" stroke-linecap="round" fill="none" stroke-linejoin="round"></g><g id="wcFoam"></g></g>${feedback.join('')}`
}
function washDirt(w){
 return `<g id="wcWear">${scrubLayer(w)}</g>`
}

// Keep the mask, foam and reflection nodes for the lifetime of this surface.
function mountScrub(w,root){
 const dots=wcDots(w),mask=root.querySelector('#wcRub'),foam=root.querySelector('#wcFoam'),shine=root.querySelector('#wcShine')
 const patches=w.spots.map((_,k)=>({
  stain:root.querySelector('[data-stain="'+k+'"]'),
  stars:root.querySelector('[data-stars="'+k+'"]'),
  bar:root.querySelector('[data-progress="'+k+'"]')
 }))
 const cells=[],shades=new Map(),lines=new Map()
 function updateCell(i,n,need){
  const old=cells[i]
  if((old?.n||0)===n)return
  const {x,y}=dots[i]
  if(!n){old.hole.remove();old.bubble?.remove();cells[i]=null;return}
  const gray=Math.round(255*(1-n/need))
  // Darker holes must be painted last where neighbouring cells overlap.
  if(!shades.has(gray)){
   const group=document.createElementNS(root.namespaceURI,'g')
   group.setAttribute('fill',`rgb(${gray},${gray},${gray})`)
   const next=[...shades.keys()].filter(v=>v<gray).sort((a,b)=>b-a)[0]
   mask.insertBefore(group,shades.get(next)||null)
   shades.set(gray,group)
  }
  const cell=cells[i]??={hole:document.createElementNS(root.namespaceURI,'circle')}
  if(!old){
   cell.hole.setAttribute('cx',x);cell.hole.setAttribute('cy',y);cell.hole.setAttribute('r',11)
   if((w.stage==='scrub'||w.stage==='soapTable')&&i%4===1){
    cell.bubble=document.createElementNS(root.namespaceURI,'g')
    cell.bubble.innerHTML=washFoam(0,0,i)
    cell.bubble.setAttribute('opacity','.86')
    foam.append(cell.bubble)
   }
  }
  cell.n=n
  shades.get(gray).append(cell.hole)
  cell.bubble?.setAttribute('transform',`translate(${x} ${y-6}) scale(${.32+.24*n/need})`)
 }
 const edge=w.stage==='scrub'||w.stage==='mop'?'#87cedb':'#e4a545'
 function updateShine(){
  const paths=w.gloss||[]
  for(const [path,g] of lines)if(!paths.includes(path)){g.remove();lines.delete(path)}
  paths.forEach((path,i)=>{
   const {xy,power}=path,recent=i===paths.length-1
   let g=lines.get(path)
   if(!g){
    g=document.createElementNS(root.namespaceURI,'g')
    g.innerHTML=`<polyline stroke-width="${scrubRadius(w)*1.65}"/><polyline stroke="white" transform="translate(0 -6)"/><polyline stroke="white" stroke-width="2" transform="translate(0 6)"/>
     <polyline pathLength="100" class="wcGlint" stroke="white" stroke-width="8" stroke-dasharray="19 110" opacity=".65"/>
     <g><path d="M0-12Q1-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12" fill="#fff" stroke="${edge}" stroke-width=".9"/></g>`
    lines.set(path,g);shine.append(g)
   }
   if(g.recent===recent&&g.count===xy.length)return
   g.recent=recent;g.count=xy.length
   const [base,top,bottom,glint,star]=g.children
   const points=xy.join(' '),strength=.38+.5*power/100
   for(const line of [base,top,bottom,glint])line.setAttribute('points',points)
   g.setAttribute('opacity',recent?1:.34)
   base.setAttribute('opacity',strength*.58);top.setAttribute('opacity',strength)
   top.setAttribute('stroke-width',3+power*.035);bottom.setAttribute('opacity',strength*.82)
   glint.style.display=star.style.display=recent?'':'none'
   const mid=2*Math.floor(xy.length/4)
   star.setAttribute('transform',`translate(${(xy[mid]+xy[mid-2])/2} ${(xy[mid+1]+xy[mid-1])/2-9}) scale(${.56+power/190})`)
  })
 }
 function update(){
  const states=scrubState(w,dots)
  states.forEach((a,k)=>{
   const patch=patches[k]
   if(!patch.bar||patch.sum===a.sum)return
   patch.sum=a.sum
   patch.stain.style.display=patch.bar.style.display=a.done?'none':''
   patch.stars.setAttribute('display',a.done?'inline':'none')
   for(let i=0;i<a.need;i++)patch.bar.children[i+1].setAttribute('fill',a.progress*a.need>=i+1?'#69e5bc':a.progress*a.need>i?'#ffc85b':'#ffefd8')
  })
  dots.forEach(({k},i)=>{
   const a=states[k]
   updateCell(i,a.active&&!a.done?w.marks[i]||0:0,a.need)
  })
  updateShine()
 }
 update()
 return update
}
