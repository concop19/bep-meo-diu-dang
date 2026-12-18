(()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const original=db
 const pools={}
 for(const w of WEATHER_LIST){
  db=newGame()
  db.weather=w.id
  pools[w.id]=[...weatherRecipes.keys()].filter(id=>weatherFit(items[id],w)>=.58).length
  for(let i=0;i<25;i++){
   Object.assign(db,rollWeather(db,true))
   check(db.weather===w.id&&new Set(db.weatherPicks).size===6,'six ingredients')
   for(const id of db.weatherPicks){
    const item=items[id]
    check((parseFloat(w.temp)-25)*(item.cooling_score-item.warming_score)>=0,'wrong thermal direction')
    check(weatherRecipes.has(id)&&weatherPct(id)>0,'unusable ingredient')
   }
   check(rollWeather(db).weather!==w.id,'same sky')
  }
  const d=getDish('d_'+weatherRecipes.get(db.weatherPicks[0])[0][0])
  grant(d.key)
  check(servicePrice(d)>d.base&&weatherBonus(d)<=25,'price')
  db.counter.queue[0]={guest:guests[0].id,recipe:d.key,strikes:0}
  const before=db.currencies.fish
  const entry=resolveOrder(0,2)
  check(entry.baseFish===servicePrice(d)&&db.currencies.fish-before===entry.baseFish+entry.tipFish,'payout')
 }
 db=original
 delete db.weatherPicks
 migrateDiner()
 check(db.weatherPicks.length===6,'migration')
 const beforeEmpty=JSON.stringify([db.weather,db.weatherPicks])
 db.shift=plannedShift(1,()=>.99)
 db.shift.open=false
 db.shift.regular=[]
 endRealShift()
 check(!db.shift.active&&beforeEmpty===JSON.stringify([db.weather,db.weatherPicks]),'empty shift')
 closeSheet()
 go('home')
 return pools
})()
