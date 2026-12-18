/* One unit = one cell. Positive x is screen right, z advances to the market. */
// Independent of the generated catalog. One weather code per stage.
const goals=[16,18,18,16,17,16,19,19,17,20,19,19,19,20,20,19,22,18]
const climate=['scrw','swcr','fswr','wscw','cfsw','scra','arcw','swcr','wrsw',
 'swcf','scwr','acrw','swar','arwc','swwr','wcra','cfsf','carc']
const boosts=[1.16,1.26,1.37,1.47]
const stageCount=boosts.length
const cap=2.6
function randomRoute(count,previous,random=Math.random){
 if(!Number.isInteger(previous)||previous<0||previous>=count)return Math.floor(random()*count)
 const pick=Math.floor(random()*(count-1))
 return pick>=previous?pick+1:pick
}
function stages(data,index,seq){
 const size=goals[index],result=[]
 const lengths=Object.fromEntries(data.mods.map(([key,,pattern])=>[key,pattern.length]))
 // Retain the original opening, then remix local landmarks with new hazards.
 const themes=['BCDEG','CFIGK','EJHMO','NCFQD','BGQFN','KILCN']
 const theme=themes[data.zones.findIndex(z=>z[0]===data.routes[index][0])]
 for(let stage=0;stage<stageCount;stage++){
  let space=size-(stage===stageCount-1?1:0)
  const keys=[]
  function add(k){
   if(lengths[k]<=space){keys.push(k);space-=lengths[k]}
  }
  if(!stage)for(const k of seq)add(k)
  else{
   const feature=['','C','J',index%2?'F':'K'][stage]
   add(feature)
   add(theme[(index+stage)%theme.length])
   const pool=seq.replace(/[AT]/g,'')+theme+['','BI','DE','NIL'][stage]
   for(let n=0;n<pool.length&&space>=3;n++){
    const k=pool[(n+stage*3+index)%pool.length]
    if(k!==keys.at(-1))add(k)
   }
   if(space>=3)add('C')
  }
  result.push(keys.join('')+'_'.repeat(space))
 }
 return result.join('')
}
function marketLayout(data,index,long=false){
 const [zone,name,seq,light,tip,detail]=data.routes[index]
 const size=goals[index],weather=climate[index]
 const sequence=long?stages(data,index,seq):seq
 const region=data.zones.find(r=>r[0]===zone)
 const zoneIndex=data.zones.indexOf(region)
 const rows=[{type:'a',z:0,blocks:[],group:-1}]
 for(const [g,key] of [...sequence].entries()){
  const [,title,pat,hint]=key==='_'?['_','Bờ nghỉ','.','']:data.mods.find(m=>m[0]===key)
  for(const [j,type] of [...pat].entries()){
   const z=rows.length
   const blocks=type==='t'?(key==='G'?(j===1?[-1,1]:[-2,0]):[0]):type==='k'?[-2,2]:[]
   const prize=long?null:j===pat.length-1?data.prizes[index][g]:g===2&&j===0?data.prizes[index][5]:null
   const stage=long?Math.floor((z-1)/size):0
   const row={stage,type,z,key,group:g,blocks,hint,title,prize:prize===null?null:{x:prize-2,ticket:j===0,taken:false}}
   if('><qsv'.includes(type)){
    const id=type==='q'?48:[43,44,45,46,47,48][zoneIndex]
    const length=[2.25,1.35,2.35,2.65,2.8,2.5,1.8,2][id-42]
    row.traffic={id,length,speed:type==='q'?1.65:[1.3,1.62,1.66,1.33,1.65,1.74][zoneIndex],direction:type==='<'?-1:1,
     phase:key==='L'?1.1:(z%4)*.67,spacing:type==='q'?8.7:7.45}
    if(long){
     const lane=row.traffic
     lane.speed=Math.min(cap,lane.speed*boosts[stage])
     // Leave space for the full trailer and a clear gap.
     lane.spacing=Math.max(lane.spacing,(type==='q'?length*2+.29:length)+.22+lane.speed*(key==='L'?1.85:1.55))
     if(type==='s'){
      lane.spacing=8.6
      lane.speed=Math.min(cap,7.45/5*boosts[stage])
      lane.period=3+lane.spacing/lane.speed
     }
    }
   }
   if('brluv'.includes(type)){
    const side=key==='O'||type==='u'||type==='v'
    if(side||type==='b')row.deck=side?-1.5:-.5
    if('rlu'.includes(type))row.river={side,direction:type==='l'?-1:1,speed:.85+(z%3)*.095,phase:z*.38}
    if(long&&row.river)row.river.speed*=1.05
   }
   rows.push(row)
  }
 }
 rows.push({type:'z',z:rows.length,blocks:[],group:sequence.length,stage:long?stageCount-1:0})
 if(long){
  for(let stage=0;stage<stageCount;stage++){
   const rest=rows.filter(r=>r.stage===stage&&r.type==='.')
   const fish=rest[Math.floor(rest.length*.65)]
   fish.prize={x:((index+stage*3)%5)-2,ticket:false,taken:false}
   // Keep all five fish pickups on safe banks in the shorter journey.
   if(stage===1)rest[0].prize={x:index%3-1,ticket:false,taken:false}
   if(stage===2)rest[1].prize={x:index%2?-2:2,ticket:true,taken:false}
  }
 }
 return {size,long,weather,zone,zoneIndex,region,name,seq,light,tip,detail,rows,index,goal:rows.length-1}
}
const wrap=(x,m)=>((x%m)+m)%m
function cars(row,t){
 const {phase,direction,speed,spacing,length}=row.traffic
 let s=t*speed+phase
 if(row.type==='s'){
  const t0=wrap(t,row.traffic.period||8)
  s=t0<3?0:(t0-3)*(row.traffic.period?speed:spacing/5)
 }
 const x=wrap(s,spacing)-spacing/2
 const values=[x,x-spacing,x+spacing]
 if(row.type==='q')values.push(...values.map(v=>v-length-.29))
 return values.map(v=>v*direction)
}
function rafts(row,t){
 const {speed,phase,direction,side}=row.river
 if(side){
  const q=wrap(t*speed+phase,3)
  return [1+direction*(.75-Math.abs(q-1.5))]
 }
 const x=wrap(t*speed+phase,5.1)-2.55
 return [x,x-5.1,x+5.1].map(v=>v*direction)
}
function deck(row,x){return row.deck!==undefined&&Math.abs(x-row.deck)<=.93}
function contact(row,x,t){
 if(Math.abs(x)>2.42)return {reason:'edge'}
 if(row.blocks.some(a=>Math.abs(x-a)<.63))return {reason:'block'}
 if(deck(row,x))return {}
 if(row.traffic&&cars(row,t).some(a=>Math.abs(x-a)<row.traffic.length/2+.109))return {reason:'car'}
 if(row.river){
  const logs=rafts(row,t),k=logs.findIndex(a=>Math.abs(a-x)<(row.river.side?.69:1.39))
  if(k>=0)return {carrier:k,offset:x-logs[k]}
 }
 if('brlu'.includes(row.type))return {reason:'water'}
 return {}
}
if(typeof module!=='undefined')module.exports={marketLayout,cars,rafts,contact,deck,randomRoute}

