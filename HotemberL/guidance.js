// Guide the player back to the action that ran out of space. Never discard stock automatically.
function spaceCard(amount,context='prep'){
 const gap=amount-fridgeFree()
 if(gap<=0)return ''
 if(amount>fridgeCap())return `<section class="spaceCard"><b>${tr('Giỏ lớn hơn cả tủ','Basket exceeds capacity')}</b><p>${tr(`Bớt ít nhất ${amount-fridgeCap()} g trong giỏ hoặc nâng tủ.`,`Remove at least ${amount-fridgeCap()} g or upgrade the fridge.`)}</p>${nextFridgeTier()?btn(tr('Nâng tủ','Upgrade'),'openFridgeUpgrade()','line'):''}</section>`
 return `<section class="spaceCard" role="status">
  ${ico('skill_fridge',42)}<div><strong>${tr(`Cần dọn thêm ${gap} g`,`Make room for ${gap} g`)}</strong>
  <small>${tr(`Cần ${amount} g · Tủ còn ${fridgeFree()} g`,`Need ${amount} g · ${fridgeFree()} g free`)}</small></div>
  <p>${tr('Ưu tiên hàng ngoài thực đơn. Bán lại được 40% giá nhập chuẩn, làm tròn xuống. Hàng giữ cho đơn được bảo vệ.','Start with off-menu stock. Recover 40% of standard cost, rounded down. Reserved portions stay safe.')}</p>
  ${btn(tr('Dọn tủ','Make room'),`openFridgeCleaner(${amount},'${context}')`,'cta')}
  ${nextFridgeTier()?btn(tr('Nâng tủ','Upgrade'),'openFridgeUpgrade()','line'):''}
 </section>`
}
function showSpace(amount,context){
 show(tr('🧊 Tủ lạnh chật rồi!','🧊 Fridge is full!'),spaceCard(amount,context)+
 (context==='cart'?btn(tr('Sửa giỏ hàng','Edit basket'),'openMarketReceipt()','line'):''))
}
function prepGap(){
 const q=quickQuote()
 return Object.values(q.missing).reduce((sum,g)=>sum+g,0)
}
function resumeStock(context){
 if(context==='cart')return openMarketReceipt()
 if(context==='quick')return showQuick()
 if(context==='prep'){openShiftPrepCheck();toggleBrief(true);return}
 closeSheet()
}
function prepMessage(rules){
 if(rules.need>=rules.target)return ''
 const amount=rules.need===0?prepGap():0
 return `<div class="reliefCard"><b>${tr('🐾 Chưa đủ món cho ca chuẩn','🐾 More dishes needed')}</b>
 <div>${reliefText()}</div><small>${tr(`Thêm ${rules.target-rules.need} món thường đủ hàng để mở ca chuẩn.`,`Stock ${rules.target-rules.need} more regular dishes for normal service.`)}</small>
 ${btn(tr('Chuẩn bị đủ món','Plan full menu'),'planRestock()','line')}</div>`+spaceCard(amount)
}
// Pick complete dishes first, then minimize extra pack weight. Prefer a new type at similar cost.
function regularPlan(){
 const rules=menuRules(),keys=[],target={},seen=new Set(db.servedTypes)
 const options=[...rules.eligible].filter(k=>!tasteCycle(k).wait).map(k=>getDish(k))
 const packs=(id,g)=>Math.max(0,Math.ceil((g-availableGrams(id))/buyTiers(id)[0])*buyTiers(id)[0])
 while(keys.length<rules.target&&options.length){
  let best=0,low=Infinity
  options.forEach((d,i)=>{
   const weight=Object.entries(d.req).reduce((s,[id,g])=>s+Math.max(0,packs(id,g)-packs(id,target[id]||0)),0)
   const fresh=targetSlots(d).filter(id=>!seen.has(id)).length
   const score=weight-(weight?0:1000)-fresh*80-weatherBonus(d)
   if(score<low){low=score;best=i}
  })
  const [d]=options.splice(best,1)
  keys.push(d.key)
  for(const [id,g] of Object.entries(d.req)){target[id]=Math.max(target[id]||0,g);seen.add(id)}
 }
 return {keys,target}
}
function planRestock(){
 const rules=menuRules(),options=regularPlan().keys
 if(options.length<rules.target)return show(tr('Món đang nghỉ','Dishes resting'),
  panel(tr('Chưa đủ món thường để mở ca chuẩn. Hãy tìm món mới hoặc mở ca cứu trợ cho món cũ nghỉ.','Find more recipes or use relief service while dishes recover.'))+
  btn(tr('Tìm món mới','Discover recipes'),'missingIdeas()','cta')+btn(tr('Về thực đơn','Back to menu'),'openShiftPrepCheck()','line'))
 draftMenu=options
 toggleBrief(false);paintMenu()
 const short=shiftPrepReport().shortIngs
 const order=Object.fromEntries(Object.entries(short).map(([id,g])=>[id,Math.ceil(g/buyTiers(id)[0])*buyTiers(id)[0]]))
 const amount=Object.entries({...marketCart,...order}).reduce((s,[id,g])=>s+Math.max(g,marketCart[id]||0),0)
 show(tr('🧺 Chuẩn bị ca chuẩn','🧺 Stock for regular service'),
  `<div class="rankNote"><b>${tr('Nhập bù theo gói tại chợ','Restock by pack')}</b>${Object.entries(order).map(([id,g])=>`<div>${esc(items[id].name)} · ${g} g</div>`).join('')}
  <small>${tr('Các món có thể dùng chung hàng. Kiểm tra lại khi khách gọi món.','Dishes can share stock. Check portions when orders arrive.')}</small></div>`+
  (spaceCard(amount)||btn(tr('Thêm vào giỏ và đi chợ','Add to basket and shop'),'goMarketForShiftMissing()','cta'))+
  btn(tr('Về thực đơn','Back to menu'),'openShiftPrepCheck()','line'))
}

// Only main ingredients in successful normal service contribute to rank.
function usageGuide(id){
 const owned=new Set(db.unlockedIngredients)
 const choices=[...new Set([...Object.keys(db.recipes).filter(k=>getDish(k)?.req[id]),...(weatherRecipes.get(id)||[]).map(r=>'d_'+r[0])])]
  .map(getDish).filter(d=>d&&!academyMeals.has(d.key))
 const missing=d=>targetSlots(d).filter(k=>!owned.has(k))
 const score=d=>missing(d).length*10000+(db.recipes[d.key]?tasteCycle(d.key).wait?500:0:1000)+(portions(d.key)?0:100)-weatherBonus(d)-Math.min(60,dishMargin(d))
 choices.sort((a,b)=>score(a)-score(b))
 const d=choices[0]
 if(!d)return panel(tr('Loại này chưa có món chính để tính hạng. Xem phụ liệu ghép bên dưới.','No rank-eligible main recipe yet. Check the forge list below.'))
 const recipe=!!db.recipes[d.key],locked=missing(d),rest=recipe&&tasteCycle(d.key).wait
 const deficits=Object.entries(d.req).map(([k,g])=>[k,Math.max(0,g-availableGrams(k))]).filter(([,g])=>g)
 const hint=locked.length?tr('Cần mở thêm ','Also unlock ')+locked.map(k=>esc(items[k].name)).join(', '):
  !recipe?tr('Chưa có công thức. Xem cách mua hoặc ghép trước khi nhập hàng.','Get the recipe before stocking up.'):
  rest?cycleLabel(d.key):deficits.length?tr('Cần nhập thêm ','Still need ')+deficits.map(([k,g])=>esc(items[k].name)+' '+g+' g').join(' · '):
  tr('Đã đủ cho một phần!','Ready for one serving!')
 const ready=recipe&&!locked.length&&!rest&&!deficits.length&&!ensureShift().active&&db.starterSpun
 return `<section class="usageGuide">
 <b>${tr('🍽 Thử món này nhé!','🍽 Try this dish!')}</b>
 <div class="briefFeature">${dishImg(d.key,54)}<div><strong>${esc(d.name)}</strong><small>${esc(items[id].name)} · ${d.req[id]} g ${tr('mỗi phần','per serving')}</small></div></div>
 <p>${hint}</p>
 ${ready?btn(tr('Thêm vào ca mới','Plan next shift'),`cookCatalogDish('${d.key}')`,'cta'):
 recipe&&!locked.length&&deficits.length&&!rest?btn(tr('Xem giỏ nhập bù','Review restock basket'),`guideBasket('${d.key}')`,'cta'):
 btn(tr('Xem công thức','See recipe'),`inspectDish('${d.key}')`,'cta')}
 <small>${db.servedTypes?.includes(id)?tr('✓ Đã tính hạng','✓ Counted for rank'):tr('Bán thành công trong ca chuẩn để tính hạng.','Serve in a regular shift to count toward rank.')}</small>
 </section>`
}
function guideBasket(k){
 const d=getDish(k)
 for(const [id,g] of Object.entries(d.req)){
  const step=buyTiers(id)[0],need=Math.ceil((g-availableGrams(id))/step)*step
  if(need>0)marketCart[id]=Math.max(marketCart[id]||0,need)
 }
 if(!hasMarketPass()){closeSheet();openMarket3D();return}
 if(route!=='market')go('market')
 refreshMarketCart()
 openMarketReceipt()
}

function showUnserved(){
 const ids=ensureUnlockedIngredients().filter(id=>items[id].price&&!db.servedTypes.includes(id))
 const menu=menuRules(),ready=new Set(menu.ready.flatMap(k=>targetSlots(getDish(k))))
 ids.sort((a,b)=>Number(ready.has(b))-Number(ready.has(a)))
 show(tr('🌱 Nguyên liệu chưa bán','🌱 Unserved ingredients'),
  `<div class="rankNote">${nextRankText(shiftTier())}<p>${tr('Chạm một loại để xem món và số gram cần mua. Mỗi loại chỉ tính một lần khi bán thành công trong ca chuẩn.','Tap an ingredient for recipes and quantities. Each counts once on a successful regular shift sale.')}</p></div>`+
  (ids.length?ids.map(id=>`<button class="briefItem" onclick="ingredientInfo('${id}')">${art(id,40)}<span><b>${esc(items[id].name)}</b><small>${grams(id)} g · ${ready.has(id)?tr('Có món đủ hàng','Ready to cook'):tr('Xem cách dùng','See how')}</small></span><strong>›</strong></button>`).join(''):
  btn(tr('Tìm nguyên liệu mới','Discover ingredients'),'missingIdeas()','cta'))+
  btn(tr('Về thực đơn','Return to menu'),'openShiftPrepCheck()','line'))
}
