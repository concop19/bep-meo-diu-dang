// Deterministic control rehearsal for every designed route, with and without prizes.
const assert=require('node:assert/strict')
global.window=global
require('./catalog.js')
const {marketLayout,contact,rafts,cars,deck,randomRoute}=require('./lanes.js')
for(let previous=-1;previous<18;previous++){
 const count=previous<0?18:17
 const picks=Array.from({length:count},(_,i)=>randomRoute(18,previous,()=>(i+.5)/count))
 assert.deepEqual(picks,marketData.routes.map((_,i)=>i).filter(i=>i!==previous))
}
let suite=[]
function plan(route,prizes,delay){
 const rows=route.rows,inputs=[]
 let t=delay,x=0,z=0,maxWait=0
 if(delay)inputs.push(['wait',delay])
 function walk(target){
  const dir=x<target?1:-1
  while(Math.abs(target-x)>.01){
   x+=dir;inputs.push([dir===1?'ArrowRight':'ArrowLeft',.4]);t+=.4
   assert(!contact(rows[z],x,t).reason)
  }
 }
 while(z<route.goal){
  const current=rows[z]
  if(prizes&&current.prize)walk(current.prize.x)
  let end=z+1
  while(rows[end].type!=='.'&&rows[end].type!=='z')end++
  let best=null
  for(const entry of [0,1,-1,2,-2]){
   const cost=Math.abs(entry-x)
   for(let k=0;k<=(route.long&&z<2*route.size?40:60);k++){
    const at=t+cost*.4+k*.1
    let time=at,ok=true,pending=[]
    for(let j=z+1;j<=end;j++){
     const r=rows[j],bridge=q=>q.type==='v'&&deck(q,entry)
     const dur=bridge(r)||bridge(rows[j-1])?.36:.22
     for(let delta of route.long?[-.09,0,.09,.15,.19]:[-.09,0,.09]){
      for(let q=dur;q<=.401;q+=.045){
       const hit=contact(r,entry,time+delta+q)
       if(hit.reason||hit.carrier!=null&&Math.abs(hit.offset)>(r.river.side?.46:1.04)){ok=false;break}
      }
      if(!ok)break
     }
     if(!ok)break
     time+=.4;pending.push(['ArrowUp',.4])
    }
    if(ok){
     const reward=prizes&&rows[end].prize?Math.abs(entry-rows[end].prize.x):0
     const score=time+.26*reward
     if(!best||score<best.score)best={entry,at,time,pending,score,k}
     break
    }
   }
  }
  if(!best)throw Error('No path at '+route.name+' '+z+' after '+t)
  maxWait=Math.max(maxWait,best.k*.1)
  walk(best.entry)
  if(best.k)inputs.push(['wait',best.k*.1])
  inputs.push(...best.pending);z=end;t=best.time
 }
 return {maxWait,long:route.long,delay,index:route.index,prizes,inputs,seconds:t}
}
for(let i=0;i<18;i++){
 const route=marketLayout(marketData,i)
 assert(route.goal>=15&&route.goal<=25)
 assert.equal(route.rows.filter(r=>r.prize).length,6)
 assert.equal(route.rows.filter(r=>r.prize?.ticket).length,1)
 for(let j=0;j<12;j++)for(const prizes of [false,true]){
  const p=plan(route,prizes,j*.25)
  if(!j)suite.push(p)
 }
}
const expected=[64,72,72,64,68,64,76,76,68,80,76,76,76,80,80,76,88,72]
for(const [i,goal] of expected.entries()){
 const route=marketLayout(marketData,i,true),rows=route.rows
 assert.equal(marketLayout(marketData,i).goal*4,goal)
 assert.equal(route.goal,goal)
 assert.equal(rows.length,goal+1)
 assert.deepEqual(route,marketLayout(marketData,i,true))
 assert.equal(rows.filter(r=>r.type==='z').length,1)
 assert.equal(rows.filter(r=>r.prize?.ticket&&r.stage===2).length,1)
 assert.equal(rows.filter(r=>r.prize).length,6)
 assert(new Set(route.weather).size>=2)
 assert.equal(route.weather.length,4)
 for(let j=0;j<4;j++){
  const chunk=rows.slice(1+j*goal/4,1+(j+1)*goal/4)
  assert.equal(chunk.at(-1).type,j===3?'z':'.')
  assert.equal(chunk.filter(r=>r.prize&&!r.prize.ticket).length,j===1?2:1)
  for(const r of chunk)if(r.traffic){
   const {spacing,length,speed,period}=r.traffic
   assert(speed<=2.6)
   if(r.key==='L')assert((spacing-length-.218)/speed-.4>=1.4)
   if(period)for(let k=0;k<=25;k++)for(let x=-2;x<=2;x++)assert(!contact(r,x,k/10).reason)
  }
 }
 for(let j=0;j<12;j++)for(const prizes of [false,true])suite.push(plan(route,prizes,j*.25))
}
if(process.argv.includes('--json'))process.stdout.write(JSON.stringify(suite))
else console.log('Max wait in seconds:',Math.max(...suite.filter(p=>p.long).map(p=>p.maxWait)),'432 quick + 432 four-stage timing checks passed. Longest scripted route in seconds:',Math.max(...suite.map(p=>p.seconds)))

