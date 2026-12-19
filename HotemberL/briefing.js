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
 const opportunity=leads.filter(c=>!owned.has(c.id)&&c.possible.length).sort((a,b)=>Number(unlockCost(b.id)<=db.currencies.fish)-Number(unlockCost(a.id)<=db.currencies.fish)||b.rare.length-a.rare.length||b.possible.length-a.possible.length)[0]
 const rules=menuRules()
 const ready=rules.ready.map(getDish).filter(d=>d&&!academyMeals.has(d.key)&&weatherBonus(d)&&portions(d.key))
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
   <div class="briefSky"><img src="${weatherSkies[w.id]}" alt="">
    <span>${tr('BẢN TIN BẾP MÈO','KITCHEN NEWS')}　•　${tr('CA','SHIFT')} ${ensureShift().number+1}</span>
    <h2>${w.icon} ${w.name} · ${w.temp}</h2>
   </div>
   ${newsRibbon(rules)}
   ${prepMessage(rules)}
   ${db.lastDiscovery&&items[db.lastDiscovery]&&!db.servedTypes?.includes(db.lastDiscovery)?`<button class="newsFind" onclick="ingredientInfo('${db.lastDiscovery}')">${art(db.lastDiscovery,38)}<span>${tr('Vừa mở · Thử nấu với ','Just unlocked · Cook with ')}<b>${esc(items[db.lastDiscovery].name)}</b></span><strong>›</strong></button>`:''}
   <div class="newsLead">${tr(['Nắng lên rồi, khách thèm món thanh mát!','Mây ghé ngang, đổi vị cho khách nhé!','Sương còn đọng, bếp mình lên lửa thôi!','Mưa tí tách, khách muốn ăn gì ấm bụng!','Tuyết rơi rồi, nấu món nóng hổi nào!','Ngoài kia gió lớn, trong bếp thơm lừng!','Chiều nay mình thử món mới nhé!'][WEATHER_LIST.indexOf(w)],'A fresh forecast for your kitchen!')}</div>
   <div class="newsHint">${tr('Dùng 1 trong 6 loại bên dưới để tăng giá bán. Kết hợp nhiều loại được tối đa +25% trong ca này.','Use featured ingredients to earn up to +25% per dish this shift.')}</div>
   ${featured?`<div class="briefFeature">${dishImg(featured.key,56)}<div><b>${esc(featured.name)}</b><small>${priceSummary(featured)} · ${portions(featured.key)} ${tr('phần','servings')}</small></div></div>
    `:
    `<p>${tr('Chưa có món hợp thời tiết đủ hàng. Bạn vẫn bán các món khác với giá thường.','No featured dishes in stock. Other dishes sell at regular prices.')}</p>`}
   ${pick?`<button class="newsFind" onclick="ingredientInfo('${pick.id}')">${art(pick.id,49)}<span><small>${tr('THỬ NGUYÊN LIỆU MỚI','NEW INGREDIENT')} · +${weatherPct(pick.id)}%</small><b>${esc(items[pick.id].name)} · ${unlockCost(pick.id)} 🐟</b>${ingredientGain(pick.id,owned)}</span><strong>›</strong></button>`:''}
   ${rotationNews()}
   <div class="briefCollection">${collectionHint()}</div>
   <h3>${tr('Khách thích gì ca này?','What guests want')}</h3>
   ${leads.map(({id})=>`<button class="briefItem" onclick="ingredientInfo('${id}')">
     ${art(id,36)}<span><b>${esc(items[id].name)}</b><small>${owned.has(id)?grams(id)+' g':tr('Mở','Unlock')+' · '+unlockCost(id)+' 🐟'}</small>
     <small>${ingredientGain(id,owned)}</small></span><strong>+${weatherPct(id)}% ›</strong></button>`).join('')}
   ${btn(tr('Chỉ thiếu một loại','One type away'),'missingIdeas()','line')}
   <div class="newsActions">
    <button class="briefBack" onclick="toggleBrief(false)">${tr('Tự chọn món','Pick dishes')}</button>
    ${featured?btn(tr('Chọn theo thời tiết','Weather menu'),'applyBriefMenu()','cta'):btn(tr('Gợi ý thực đơn','Suggest menu'),'toggleBrief(false);draftMenu=suggestMenu();paintMenu()','line')}
   </div>
  </section>`
}
function toggleBrief(open){
 $('briefBody').hidden=!open
 for(const el of $('menuPlanner').children)if(el.id!=='briefBody')el.inert=open
 $('sheet').scrollTop=0
 if(open)$('briefBody').scrollTop=0
 if(open&&db.settings.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches)$('briefBody').animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:240})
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
