(()=>{
 const check=(ok,why)=>{if(!ok)throw Error(why)}
 const fresh=()=>{
  db=newGame();db.introSeen=true;db.ftue.done=true;db.settings.motion=false
  db.counter.queue=[null,null];demo=null;munClose();go('home')
 }
 const shift=(served=1)=>{
  db.shift={...makeShift(db.shift.number+1),active:true,served,fish:served*90}
  endRealShift()
 }
 const fits=()=>check($('munDialog').scrollWidth<=$('munDialog').clientWidth+1,'dialog width')
 fresh()
 check(db.mun.phase==='active','new')
 shift(0);check(!db.mun.shifts,'empty')
 db.mun=null;shift();munOpen();fits();check(!db.mun,'legacy opt out')
 munJoin();check(db.mun.shifts===0,'opt in')
 munClose()
 const prices=[3350,2800,2250,1700,1150,600]
 db.currencies.fish=3600
 for(let i=0;i<6;i++){
  check(munTotal(db.mun)===prices[i],'payoff')
  for(let j=0;j<7;j++)munEnd({served:1})
  check(db.mun.phase==='due','due')
  munPay();munPay()
  check(db.currencies.fish===3000-i*600,'double charge')
 }
 check(db.mun.phase==='done','clear')
 check(Object.keys(db.recipes).length===53,'reward')
 const names=new Set()
 for(const k of Object.keys(munRecipes)){
  const d=getDish(k)
  check(db.recipes[k]&&d.base>0&&Object.keys(d.req).every(id=>items[id]),k)
  names.add(d.name)
 }
 check(names.size===50,'unique')
 recipeTab='mun';munClose();go('recipes')
 check(document.querySelectorAll('.recRow').length===50,'book')
 check(JSON.stringify(db).length<50000,'save')
 const dish=Object.keys(munRecipes)[0]
 db.fridgeGrams={...getDish(dish).req}
 cookCatalogDish(dish);go('cook')
 check(current().prep&&RecipeInventoryEngine.validateDishStock(dish).ok,'secret dish')
 document.querySelector('button[onclick="serve(true)"]').click()
 check(db.history[0].recipe===dish&&db.history[0].grade===2,'serve secret')
 fresh();db.currencies.fish=3350
 document.querySelector('.homeControls .munChip').click()
 $('munDialog').querySelector('.munAction').click()
 $('munDialog').querySelector('.munAction').click()
 check(db.mun.phase==='done'&&db.currencies.fish===0,'button payoff')
 fresh();db.mun.shifts=6;shift()
 check(munPending()&&$('munDialog').open,'must settle');fits()
 munGrace();check(db.mun.phase==='grace'&&munTotal(db.mun)===3350,'grace')
 shift(0);check(db.mun.shifts===7,'empty grace')
 db.currencies.fish=550;db.fridgeGrams={};db.owned.push('hall_plant_2');db.look.hall_plant='hall_plant_2'
 shift();fits()
 check(munQuote().refund===150,'change')
 munCollect();check(db.currencies.fish===150&&db.look.hall_plant==='hall_plant_1'&&!db.owned.includes('hall_plant_2'),'remove')
 check(db.mun.shifts===8&&db.mun.paid===1,'schedule')
 for(let i=0;i<6;i++)munEnd({served:1})
 check(db.mun.phase==='due','14')
 db.currencies.bell=37;db.currencies.fish=0;db.owned.push('hall_lamp_3')
 munGrace();shift();check(munQuote().refund===0&&!munQuote().short,'rate')
 munCollect();check(db.currencies.bell===37&&db.mun.paid===2,'bell')
 db.currencies.fish=597;db.fridgeGrams={ca_rot:500};db.mun.shifts=20;shift();munGrace();shift()
 munCollect();check(grams('ca_rot')===300,'grams')
 db.mun.shifts=27;shift();munGrace();shift();fits()
 check(munQuote().short>0,'insolvent')
 munCollect();check(db.currencies.bell===37&&db.currencies.fish===300&&!db.mun.shifts&&!db.mun.paid,'restart')
 fresh();db.advance=100;db.mun.shifts=6;shift();munGrace();db.currencies.fish=3350
 munPay(true);check(db.advance===100&&db.mun.phase==='done'&&db.currencies.fish===0,'advance independent')
 fresh();db.mun={shifts:41,paid:5,phase:'active'};shift();munGrace();db.currencies.fish=600;shift()
 check(db.mun.shifts===43&&munTotal(db.mun)===600,'last grace')
 munPay();check(db.mun.phase==='done','last payoff')
 fresh();db.mun.shifts=6;shift();save()
 return 'OK'
})()
