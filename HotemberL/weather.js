// Only ingredients consumed by the playable recipe count (not optional garnish).
const weatherRecipes=new Map()
for(const row of dishCatalog){
 for(const [id] of row[5]){
  if(!items[id]?.price)continue
  if(!weatherRecipes.has(id))weatherRecipes.set(id,[])
  weatherRecipes.get(id).push(row)
 }
}

// 25°C is neutral. Temperature sets the desired cooling minus warming score.
function weatherFit(item,w){
 const target=Math.max(-1,Math.min(1,(parseFloat(w.temp)-25)/7))
 const delta=item.cooling_score-item.warming_score
 if(target*delta<0)return 0
 const support=target>0?item.hydration_score:item.thermogenic_score
 const weight=.2*Math.abs(target)
 return (1-weight)*(1-Math.abs(delta-target)/2)+weight*support
}
function rollWeather(state,keepSky=false,random=Math.random){
 const skies=WEATHER_LIST.filter(w=>w.id!==state.weather)
 const w=(keepSky&&WEATHER_LIST.find(w=>w.id===state.weather))||skies[Math.floor(random()*skies.length)]
 const owned=new Set(state.unlockedIngredients||[])
 const stocked=new Set(Object.keys(state.fridgeGrams).filter(id=>state.fridgeGrams[id]>0))
 const usable=new Set()
 const candidates=[]
 for(const [id,rows] of weatherRecipes){
  const fit=weatherFit(items[id],w)
  if(fit<.58)continue
  if(rows.some(r=>state.recipes['d_'+r[0]]))usable.add(id)
  const near=rows.some(r=>r[5].every(([k])=>k===id||owned.has(k)))
  const rare=rows.some(r=>r[2]>=3&&r[5].every(([k])=>k===id||owned.has(k)))
  // Weighted sampling without replacement, favour stronger matches.
  candidates.push({id,near,rare,rank:-Math.log(1-random())/fit**6})
 }
 candidates.sort((a,b)=>a.rank-b.rank)
 const picks=[]
 function take(n,match){
  for(const c of candidates)if(!picks.includes(c.id)&&match(c)){
   picks.push(c.id)
   if(!--n)break
  }
 }
 take(2,c=>stocked.has(c.id)&&usable.has(c.id))
 take(2,c=>owned.has(c.id)&&!stocked.has(c.id)&&usable.has(c.id))
 take(1,c=>!owned.has(c.id)&&c.rare)
 take(1,c=>!owned.has(c.id)&&c.near)
 if(picks.length<6)take(6-picks.length,c=>c.near)
 if(picks.length<6)take(6-picks.length,()=>true)
 return {weather:w.id,weatherPicks:picks}
}
function weatherPct(id){
 if(!db.weatherPicks?.includes(id))return 0
 return 5*Math.round(6*weatherFit(items[id],currentWeather()))
}
function weatherBonus(d){
 const bonuses=Object.keys(d.req).map(weatherPct).filter(Boolean)
 return bonuses.length?Math.min(50,Math.max(...bonuses)+10*(bonuses.length-1)):0
}
function weatherTag(pct){
 return pct?' '+currentWeather().icon+' +'+pct+'%':''
}
