(()=>{
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 db=newGame()
 db.starterSpun=db.introSeen=true
 db.settings.motion=false
 go('home')
 const ids=Object.keys(db.recipes),k=ids[0],d=getDish(k)
 db.recipes[k].stars=1
 openShiftPrepCheck()
 check(!$('briefBody').hidden&&$('menuFooter').inert,'auto forecast')
 toggleBrief(false)
 openShiftPrepCheck()
 check($('briefBody').hidden,'no repeat')
 draftMenu=[k]
 startMenuShift()
 check(!db.shift.active,'one dish blocked')
 const base=servicePrice(d),weight=demandWeight(k,guests[0])
 for(let i=0;i<4;i++){
  const sh={fish:0,tier:0}
  recordMenuSale(sh,k);recordMenuSale(sh,k)
  settleRotation(sh)
  check(tasteCycle(k).run===i+1,'once per shift')
  if(i===3)check(servicePrice(d)<base&&demandWeight(k,guests[0])<weight,'loses appeal')
 }
 check(tasteCycle(k).wait===2&&!suggestMenu().includes(k),'mandatory rest')
 draftMenu=[k,...suggestMenu().slice(0,3)]
 startMenuShift()
 check(!db.shift.active,'rest bypass')
 db.menu=draftMenu.slice()
 repeatMenu()
 check(!draftMenu.includes(k),'repeat filters rest')
 save();db=JSON.parse(localStorage.getItem(key));migrateDiner()
 check(tasteCycle(k).wait===2,'save rest')
 settleRotation({});check(tasteCycle(k).wait===1,'one more')
 settleRotation({});check(!tasteCycle(k).run&&servicePrice(d)===base,'reset')
 const sh={fish:0,tier:0},before=db.currencies.fish
 for(const id of [...ids,...ids])recordMenuSale(sh,id)
 check(sh.varietyPrize===5&&db.currencies.fish-before===5&&sh.fish===5,'one prize')
 db.recipes[k].stars=5;db.signature=k
 settleRotation({soldKeys:[k]})
 check(!tasteCycle(k).run,'signature')
 db.signature=null
 db.rotation=Object.fromEntries(ids.map(id=>[id,[8,0]]))
 draftMenu=suggestMenu()
 check(menuRules().spare&&draftMenu.length===1,'relief')
 startMenuShift()
 check(db.shift.active&&db.shift.relief&&db.shift.maxGuests<=5,'all resting can open')
 db.shift=makeShift();db.counter.queue=[]
 db.served=350
 check(dinerTier()===0,'served alone')
 const all=Object.keys(items).filter(id=>items[id].price)
 db.unlockedIngredients=all
 check(dinerTier()===0,'ingredients alone')
 db.rotation={}
 for(let i=1;i<=4;i++){
  for(const row of dishCatalog){
   if(rankStats()[1]>=BALANCE.recipeGoals[i])break
   db.recipes['d_'+row[0]]=makeRecipe(row[2])
  }
  db.servedTypes=all.slice(0,BALANCE.servedTypeGoals[i]-1)
  check(dinerTier()===i-1,'must serve types '+i)
  db.servedTypes.push(all[BALANCE.servedTypeGoals[i]-1])
  check(dinerTier()===i,'rank '+i)
 }
 db.fridgeGrams=Object.fromEntries(all.map(id=>[id,5000]))
 openShiftPrepCheck()
 toggleBrief(false)
 draftMenu=suggestMenu();paintMenu()
 check(draftMenu.length===14&&menuReadyCount(draftMenu,menuRules())>=12&&!!document.querySelector('.startMenu'),'large menu')
 check($('sheet').scrollWidth<=$('sheet').clientWidth+1,'large overflow')
 db=newGame();db.starterSpun=db.introSeen=true
 const [first,second]=Object.keys(db.recipes)
 db.recipes[first].stars=1
 db.recipes[second].stars=1
 db.rotation={[first]:[4,0],[second]:[3,0]}
 db.completedShifts=6;db.shift=makeShift(6)
 openShiftPrepCheck()
 $('toast').hidden=true
 check(!$('briefBody').hidden&&$('briefBody').scrollWidth<=$('briefBody').clientWidth+1,'notice overflow')
 return 'OK'
})()
