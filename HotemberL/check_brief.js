(()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 document.querySelector('.briefBack').click()
 check($('briefBody').hidden,'back')
 for(const w of WEATHER_LIST){
  db.weather=w.id;Object.assign(db,rollWeather(db,true))
  openShiftPrepCheck()
  document.querySelector('.briefCover').click()
  check($('briefBody').textContent.includes(w.name)&&db.weatherPicks.every(id=>$('briefBody').textContent.includes(items[id].name)),'weather details')
  if(document.querySelector('#briefBody .cta')){
   document.querySelector('#briefBody .cta').click()
   check(draftMenu.some(k=>weatherBonus(getDish(k))&&portions(k)),'weather menu')
  }
 }
 const awards=[]
 for(const [n,stars] of [[6,3],[12,4],[20,5]]){
  const row=dishCatalog.find(r=>r[2]===stars&&r[5].length===(stars===3?2:4)&&!db.recipes['d_'+r[0]])
  const d=getDish('d_'+row[0]),ids=targetSlots(d)
  const all=[...new Set([...ids,...Object.keys(items)])]
  db.fridgeGrams={}
  db.unlockedIngredients=all.slice(0,n-1)
  check(!canTarget(d),'early target')
  db.unlockedIngredients=all.slice(0,n)
  check(canTarget(d),'unlocked target')
  db.fridgeGrams=Object.fromEntries(ids.map(id=>[id,100]))
  db.currencies.fish=500;db.forgePity=3
  targetedRecipes()
  check($('sheet').textContent.includes(d.name),'target visible')
  inspectDish(d.key)
  document.querySelector('#sheet button[onclick^="prepareForge"]').click()
  check(forgeTarget===d.key&&forgeSlots.length===ids.length&&forgePool(forgeSlots,forgeTarget).length===1,'target selection')
  check($('view').scrollWidth<=$('view').clientWidth+1,'forge width')
  doForgeDish();closeSheet()
  check(db.recipes[d.key]?.stars===stars&&ids.every(id=>grams(id)===50)&&db.currencies.fish===450&&!forgeTarget,'forge transaction')
  awards.push(d.key)
 }
 go('draw');targetedRecipes()
 return awards
})()
