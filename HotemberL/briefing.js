// A recipe is reachable if every required type is unlocked. Stock is checked separately.
function collectionLevel(n=ensureUnlockedIngredients().length){
 return n>=20?5:n>=12?4:n>=6?3:0
}
function targetSlots(d){return Object.keys(d.req).filter(id=>items[id]?.price)}
function canTarget(d){
 return d?.key.startsWith('d_')&&!db.recipes[d.key]&&collectionLevel()>=d.stars&&unlockedDish(d)&&targetSlots(d).length>=2
}
function nextForgeGoal(n){
 const next=[6,12,20].find(v=>v>n)
 return next?tr(`Thêm ${next-n} loại → chọn món tới ${collectionLevel(next)}★`,`${next-n} more types → target up to ${collectionLevel(next)}★`):tr('Đã mở ghép đích danh 5★','5★ targeting unlocked')
}
function collectionHint(){
 const n=ensureUnlockedIngredients().length,level=collectionLevel(n)
 const next=[6,12,20].find(v=>v>n)
 const current=level?tr(`Chọn đích danh món tới ${level}★`,`Target recipes up to ${level}★`):tr('Ghép ngẫu nhiên','Random forge')
 return `<b>${n}/${Object.keys(items).length} · ${current}</b>${next?`<small>${tr(`Thêm ${next-n} loại để chọn món tới ${collectionLevel(next)}★ khi ghép thành công.`,`Collect ${next-n} more types to target up to ${collectionLevel(next)}★ on success.`)}</small>`:''}`
}
function linkedDishes(id,owned){
 const possible=(weatherRecipes.get(id)||[]).filter(r=>r[5].every(([k])=>k===id||owned.has(k)))
 const fresh=possible.filter(r=>!db.recipes['d_'+r[0]])
 return {possible,fresh,rare:fresh.filter(r=>r[2]>=3)}
}
function ingredientGain(id,owned){
 const {possible,rare}=linkedDishes(id,owned)
 if(!possible.length)return tr('Cần thêm nguyên liệu khác','Other types still needed')
 return tr(`Đủ loại cho ${possible.length} món`,`${possible.length} complete sets`)+(rare.length?tr(` · ${rare.length} món mới từ 3★`,` · ${rare.length} new 3★+ recipes`):'')
}
function shiftNews(){
 const owned=new Set(ensureUnlockedIngredients()),w=currentWeather()
 const leads=db.weatherPicks.map(id=>({id,...linkedDishes(id,owned)}))
 const opportunity=leads.filter(c=>!owned.has(c.id)).sort((a,b)=>b.rare.length-a.rare.length||b.possible.length-a.possible.length)[0]
 const ready=Object.keys(db.recipes).map(getDish).filter(d=>d&&!academyMeals.has(d.key)&&weatherBonus(d)&&portions(d.key))
 ready.sort((a,b)=>dishMargin(b)-dishMargin(a))
 const featured=ready[0]
 const title=featured?`+${weatherBonus(featured)}% · ${esc(featured.name)}`:
  tr('Khách đang tìm','Guests want')+' '+leads.slice(0,2).map(c=>esc(items[c.id].name)).join(', ')
 const pick=opportunity?.possible.length?opportunity:null
 const subtitle=pick?tr(`Mở ${esc(items[pick.id].name)} → ${pick.rare.length?pick.rare.length+" món mới từ 3★":pick.possible.length+" món đủ loại"}`,`Unlock ${esc(items[pick.id].name)} → ${pick.possible.length} complete sets`):
  tr('Xem 6 nguyên liệu được chuộng','View 6 featured ingredients')
 return `<button class="briefCover" onclick="toggleBrief(true)">
  <img src="${weatherSkies[w.id]}" alt=""><span><small>${w.icon} ${w.name} · ${w.temp}　${tr('Xem tin ›','Details ›')}</small>
  <b>${title}</b><em>${subtitle}</em><small>${nextForgeGoal(owned.size)}</small></span></button>
  <section id="briefBody" hidden>
   <button class="briefBack" onclick="toggleBrief(false)">‹ ${tr('Trở lại thực đơn','Back to menu')}</button>
   <div class="briefSky"><img src="${weatherSkies[w.id]}" alt=""><h2>${w.icon} ${w.name} · ${w.temp}</h2></div>
   ${featured?`<div class="briefFeature">${dishImg(featured.key,56)}<div><b>${esc(featured.name)}</b><small>${priceSummary(featured)} · ${portions(featured.key)} ${tr('phần','servings')}</small></div></div>
    ${btn(tr('Chọn món hợp thời tiết','Suggest weather menu'),'applyBriefMenu()','cta')}`:
    `<p>${tr('Chưa có món hợp thời tiết đủ hàng. Bạn vẫn bán các món khác với giá thường.','No featured dishes in stock. Other dishes sell at regular prices.')}</p>`}
   <div class="briefCollection">${collectionHint()}</div>
   <h3>${tr('Khách thích gì ca này?','What guests want')}</h3>
   ${leads.map(({id})=>`<button class="briefItem" onclick="ingredientInfo('${id}')">
     ${art(id,36)}<span><b>${esc(items[id].name)}</b><small>${owned.has(id)?grams(id)+' g':tr('Mở','Unlock')+' · '+unlockCost(id)+' 🐟'}</small>
     <small>${ingredientGain(id,owned)}</small></span><strong>+${weatherPct(id)}% ›</strong></button>`).join('')}
   ${btn(tr('Chỉ thiếu một loại','One type away'),'missingIdeas()','line')}
  </section>`
}
function toggleBrief(open){
 $('briefBody').hidden=!open
 for(const el of $('menuPlanner').children)if(el.id!=='briefBody')el.inert=open
 $('sheet').scrollTop=0
 if(open)$('briefBody').scrollTop=0
}
function applyBriefMenu(){
 toggleBrief(false)
 document.querySelector('.menuStrategy').value='weather'
 draftMenu=suggestMenu('weather')
 paintMenu()
}
function targetedRecipes(){
 const collectionLevelCached=collectionLevel()
 const all=dishCatalog.filter(r=>r[2]<=collectionLevelCached&&!db.recipes['d_'+r[0]])
 const dishes=all.map(r=>getDish('d_'+r[0])).filter(d=>unlockedDish(d)&&targetSlots(d).length>=2)
 dishes.sort((a,b)=>weatherBonus(b)-weatherBonus(a)||b.stars-a.stars||dishMargin(b)-dishMargin(a))
 show(tr('Chọn món muốn ghép','Choose a target'),collectionHint()+
  `<p>${tr('Cần 50 g mỗi loại. Nếu ghép thành công, bạn nhận đúng món đã chọn.','Requires 50 g of each ingredient. Success gives the selected dish.')}</p>`+
  (dishes.length?economicsList(dishes):btn(tr('Tìm loại còn thiếu','Find missing types'),'missingIdeas()','line')))
}
