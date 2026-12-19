(()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const shift=(n=1,fish=100)=>{munEnd({served:n,fish});save()}
 db=newGame();db.starterSpun=true;db.introSeen=true;db.settings.motion=false;go('home')
 const startingTypes=JSON.stringify(db.unlockedIngredients)
 db.currencies.fish=2400
 shift(0);check(!db.mun.shifts,'empty')
 for(let i=0;i<6;i++){
  for(let j=0;j<5;j++)shift()
  const amount=2400-BALANCE.debt.slice(0,i+1).reduce((a,b)=>a+b,0)
  check(munPending()&&db.currencies.fish===amount+BALANCE.debt[i],'no auto payment '+i)
  munOpen();munClose();check(munPending()&&$('munDialog').open,'cannot dismiss')
  $('munBill').click();munHandOver()
  check(!munPending()&&db.currencies.fish===amount&&$('munActor').shadowRoot.querySelector('.grin'),'installment '+i)
  shift();check(db.currencies.fish===amount,'double charge')
  check($('munDialog').scrollWidth<=$('munDialog').clientWidth+1,'dialog width')
  munClose()
 }
 check(JSON.stringify(db.unlockedIngredients)===startingTypes&&$('munGift'),'Mun only grants recipes')
 closeSheet()
 check(db.mun.phase==='done'&&db.currencies.fish===150,'complete')
 check(Object.keys(munRecipes).length===50&&Object.keys(munRecipes).every(k=>db.recipes[k]&&getDish(k).base>0),'bonus')
 db.mun.loan=48
 for(let j=0;j<5;j++)shift()
 munOpen();$('munBill').click()
 check(db.currencies.fish===97&&db.mun.loan===0,'post payoff credit')
 munClose()
 recipeTab='mun';go('recipes');check(document.querySelectorAll('.recRow').length===50,'book')
 db.mun={paid:2,shifts:17,phase:'active'};migrateMun()
 check(db.mun.shifts===13&&db.mun.paid===2,'migration')
 db=newGame();db.mun.shifts=4;db.currencies.fish=100;db.mun.loan=100
 shift();munOpen();$('munBill').click();check(document.querySelector('.munDust')&&db.mun.arrears===330&&db.currencies.fish===70,'protect cash')
 munClose();db.currencies.fish=170;shift()
 check(db.currencies.fish===170,'no automatic arrears');munOpen();$('munBill').click()
 check(db.mun.arrears===295&&db.currencies.fish===135&&!canUpgrade(),'35%')
 munClose();db.mun=munNew();db.mun.shifts=4;db.currencies.fish=0
 shift();munOpen();$('munBill').click()
 check(db.currencies.fish===0&&db.mun.arrears===250&&document.querySelector('.munDust'),'empty wallet')
 munClose();db=newGame();db.introSeen=true;db.starterSpun=true;db.mun.shifts=4;db.currencies.fish=140
 shift();go('home');check(munPending()&&!db.mun.arrears&&db.currencies.fish===140,'statement')
 return 'OK'
})()
