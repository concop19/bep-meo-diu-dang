// Displayed prices and payouts share the same rounding, before tips and retries.
function dishStars(d){return db.recipes[d.key]?.stars||d.stars}
function signatureDish(d){return db.signature===d.key&&dishStars(d)===5}
function servicePrice(d){
 const base=d.base+BALANCE.starBonus[dishStars(d)-1]
 return Math.round(base*(100+weatherBonus(d)+(signatureDish(d)?15:0))*tasteCycle(d.key).price/10000)
}
function dishMargin(d){return servicePrice(d)-d.cogs}
function priceSummary(d){
 return `${dishStars(d)}★ · ${servicePrice(d)} 🐟 · ${tr('Lãi dự kiến','Est. profit')} +${dishMargin(d)}${weatherTag(weatherBonus(d))}${signatureDish(d)?' 👑 +15%':''}`
}
function chooseSignature(key){
 if(ensureShift().active||db.recipes[key]?.stars!==5||academyMeals.has(key))return
 db.signature=db.signature===key?null:key
 save();render(true);inspectDish(key)
}
function dishPerks(d){
 const stars=dishStars(d)
 const perks=[tr('Thưởng sao','Star bonus')+' +'+BALANCE.starBonus[stars-1]+' 🐟']
 if(stars>=3)perks.push(tr('Nấu tự động','Auto cook'))
 if(stars>=4&&!academyMeals.has(d.key))perks.push(tr('Hút VIP ẩm thực','Attracts foodies'))
 if(stars<5&&db.recipes[d.key])perks.push(tr('Sao tiếp theo','Next star')+' +'+(BALANCE.starBonus[stars]-BALANCE.starBonus[stars-1])+' 🐟')
 const signature=stars===5&&db.recipes[d.key]&&!academyMeals.has(d.key)
 return panel(`<b>${priceSummary(d)}</b><br><small>${perks.join(' · ')}</small>`+
  (signature&&!ensureShift().active?btn(signatureDish(d)?tr('Bỏ Món Tủ','Remove signature'):tr('👑 Chọn Món Tủ · +15%','👑 Set signature · +15%'),`chooseSignature('${d.key}')`,'line'):''))
}
function unlockedDish(d){
 return Object.keys(d.req).every(k=>!items[k]?.price||db.unlockedIngredients?.includes(k)||grams(k)>0)
}
function foodVipChance(menu){
 const rare=menu.some(k=>!academyMeals.has(k)&&db.recipes[k]?.stars>=4&&portions(k))
 return GuestTrafficEngine.getTrafficProfile().vipChance+(rare ? .12 : 0)
}
function demandWeight(k,g){
 const d=getDish(k)
 return (tasteCycle(k).weight/100)*(1+weatherBonus(d)*.03)*(signatureDish(d)?1.6:1)*(g.vip&&!g.course&&dishStars(d)>=4?2:1)
}
function collectionDiscount(n=db.unlockedIngredients?.length||0){
 return [50,100,200,300,Object.keys(items).length].filter(t=>n>=t).length*2
}
function claimCollection(){
 const n=ensureUnlockedIngredients().length
 const due=(n>=25?4:n>=10?1:0)-(db.collectionTickets||0)
 if(due>0){
  db.collectionTickets=(db.collectionTickets||0)+due
  earnCurrency('ticket',due,tr('Sưu tập nguyên liệu','Ingredient collection'))
 }
 if(n===Object.keys(items).length&&!db.owned.includes('harvest'))db.owned.push('harvest')
 save();render(true)
}
function collectionRewards(n){
 const due=(n>=25?4:n>=10?1:0)>(db.collectionTickets||0)||n===Object.keys(items).length&&!db.owned.includes('harvest')
 return `<details class="ecoDetails" ${due?'open':''}><summary>${tr('Mốc sưu tập','Milestones')} · −${collectionDiscount(n)}% ${tr('giá nhập','restock')}</summary>
 <p>10 / 25 · +1 / +3 ${tr('vé quay','tickets')}<br>50 / 100 / 200 / 300 / ${Object.keys(items).length} · −2 / 4 / 6 / 8 / 10%<br>${Object.keys(items).length} · ${tr('Yếm Mùa Vàng','Harvest apron')}</p>
 ${due?btn(tr('Nhận thưởng','Claim'),'claimCollection()','cta'):''}</details>`
}
function economicsList(dishes){
 return `<div class="ecoList">${dishes.map(d=>`<button onclick="inspectDish('${d.key}')"><b>${esc(d.name)}</b><small>${priceSummary(d)}</small></button>`).join('')}</div>`
}
function ingredientStats(id){
 const rows=weatherRecipes.get(id)||[]
 return `${rows.length} ${tr('món','dishes')} · ${rows.filter(r=>r[2]>=3).length} ≥3★`
}
function oneMissing(){
 const owned=new Set(ensureUnlockedIngredients()),result=[]
 for(const r of dishCatalog){
  const missing=r[5].filter(([k])=>!owned.has(k)&&items[k].price)
  if(missing.length===1)result.push({id:missing[0][0],d:getDish('d_'+r[0])})
 }
 return result.sort((a,b)=>dishMargin(b.d)-dishMargin(a.d))
}
function missingIdeas(){
 const list=oneMissing()
 show(tr('Chỉ thiếu một loại','One ingredient away'),list.length?
  `<div class="ecoList">${list.map(({id,d})=>`<button onclick="ingredientInfo('${id}')"><b>＋ ${esc(items[id].name)} → ${esc(d.name)}</b><small>${priceSummary(d)}</small></button>`).join('')}</div>`:
  tr('Chưa có tổ hợp thiếu đúng một loại.','No such combinations yet.'))
}
function ingredientInfo(id){
 const owned=isIngUnlocked(id),available=new Set(ensureUnlockedIngredients())
 const dishes=(weatherRecipes.get(id)||[]).map(r=>getDish('d_'+r[0]))
 const near=d=>Object.keys(d.req).every(k=>k===id||available.has(k))
 const extra=dishCatalog.filter(r=>r[17]?.includes(id)&&!r[5].some(([k])=>k===id))
 dishes.sort((a,b)=>Number(near(b))-Number(near(a))||Number(!!db.recipes[a.key])-Number(!!db.recipes[b.key])||dishMargin(b)-dishMargin(a))
 show(items[id].name,(owned?usageGuide(id):'')+`<p>${owned?'':ingredientGain(id,available)}${weatherTag(weatherPct(id))}</p><div class="briefCollection">${collectionHint()}</div>`+
 btn(owned?tr('Mua thêm','Restock'):tr('Mở tại chợ','Unlock at market')+' · '+unlockCost(id)+' 🐟',`lot('${id}')`,'cta')+
 (owned&&items[id].price?btn(tr('Dùng để đập hộp','Use in forge'),`closeSheet();forgeTarget=null;forgeSlots=['${id}'];drawTab='forge';go('draw')`,'line'):'')+
 economicsList(dishes)+(extra.length?`<details class="ecoDetails"><summary>${tr('Phụ liệu để ghép','Additional forge matches')} · ${extra.length}</summary>${economicsList(extra.map(r=>getDish('d_'+r[0])))}</details>`:''))
}
function prepareForge(key){
 const d=getDish(key)
 if(!d||!unlockedDish(d)||forgeRun||gachaSpin)return
 forgeTarget=canTarget(d)?key:null
 forgeSlots=targetSlots(d).slice(0,forgeTarget?4:3)
 drawTab='forge';go('draw')
}
function forgeShortcut(d){
 if(db.recipes[d.key]||!d.key.startsWith('d_')||!unlockedDish(d))return ''
 if(canTarget(d))return btn(tr('Ghép đích danh món này','Target this dish'),`prepareForge('${d.key}')`,'cta')
 const slots=targetSlots(d).slice(0,3)
 if(slots.length<2||!forgePool(slots).some(c=>c.key===d.key))return ''
 return btn(tr('Xem tổ hợp đập hộp','Preview forge'),`prepareForge('${d.key}')`,'line')
}
function forgePool(slots,target=null){
 if(target){
  const d=getDish(target)
  if(!canTarget(d)||targetSlots(d).join()!==slots.join())return []
  return [{key:target,name:d.name,stars:d.stars}]
 }
 const all=forgeCandidates(slots)
 const fresh=all.filter(c=>!db.recipes[c.key])
 const pool=fresh.length?fresh:all
 const exact=pool.filter(c=>{
  const req=getDish(c.key).req
  return Object.keys(req).length===slots.length&&slots.every(k=>k in req)
 })
 return exact.length?exact:pool
}
function forgePreview(pool){
 if(!pool.length)return ''
 const dishes=pool.map(c=>getDish(c.key)).sort((a,b)=>dishMargin(b)-dishMargin(a))
 return `<details class="ecoDetails" open><summary>${tr('Kết quả có thể nhận','Possible results')} · ${pool.length}</summary>${economicsList(dishes)}</details>`
}
