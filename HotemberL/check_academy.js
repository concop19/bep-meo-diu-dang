(()=>{
 const check=(condition,msg)=>{if(!condition)throw Error(msg)}
 function fits(label){
  const v=$('view')
  for(const frame of v.querySelectorAll('.lessonPic,.foodLayer,.dishDrawing,.lessonPin')){
   const box=frame.getBoundingClientRect()
   for(const img of frame.querySelectorAll('img')){
    const r=img.getBoundingClientRect()
    check(r.width>0&&r.height>0&&r.width<=box.width+2&&r.height<=box.height+2,label+' image exceeds frame '+frame.className)
   }
  }
  check(v.scrollWidth<=v.clientWidth+1,label+' width '+v.scrollWidth+'/'+v.clientWidth)
 }
 db=newGame();db.ftue.done=true
 go('doctor');openDoc('hub');fits('hub')
 const money=db.currencies.fish,bell=db.currencies.bell
 for(const c of Object.values(EXTRA_COURSES)){
  check(c.qs.length===30&&new Set(c.qs.map(x=>x[0])).size===30,'questions')
  openExtraCourse(c.id,'courseIntro')
  for(let i=0;i<3;i++){introSelect(i);fits('intro')}
  openDoc('course')
  fits(c.id)
  const t=trackCourse(c)
  for(let n=0;n<c.titles.length;n++){
   studyOpen(n)
   const count=c.titles.length
   fits('opened '+c.id+' '+n)
   check(!document.querySelector('.sampleCard'),'game on lesson')
   if(n<count-2||(n===count-2&&c.id!=='gout')){
    check(!document.querySelector('[onclick="startStudyGame()"],.sliderBlock'),'unexpected comparison')
    for(let i=0;i<3;i++){
     document.querySelectorAll('.causeBox')[i].click()
     check(t.tab===i&&document.querySelector('.focusScene'),'focus')
     check(document.querySelector('.teacherTitle h4').textContent.endsWith('?')&&document.querySelectorAll('.teacherNote p').length===2,'illustration explanation')
     fits(c.id+' '+n+' '+i)
    }
    check(!document.querySelector('.sampleAdjust'),'game appears before practice')
    finishStudy()
   }else if(n===count-2){
     for(let j=0;j<3;j++){studyTab(j);fits('market lesson')}
     startStudyGame()
     for(const correct of [1,0,1]){
      document.querySelectorAll('.marketPick')[1-correct].click()
      finishStudy();check(!t.done.includes(n)&&!t.game.solved,'wrong grocery choice')
      document.querySelectorAll('.marketPick')[correct].click()
      check(t.game.solved,'market choice');fits('market game')
      marketNext()
     }
     check(t.game.passed,'market completion')
    finishStudy()
   }else{
    for(let i=0;i<3;i++){
     studyTab(i)
     check(document.querySelectorAll('.teacherNote p').length===2,'meal explanation')
     if(c.id==='gout'&&i===1){toggleMeal();check(document.querySelector('.teacherTitle').textContent.includes('trứng'),'egg explanation')}
     fits('meal')
     const dishes=[...document.querySelectorAll('.dishDrawing')]
     check(dishes.length===3&&dishes.every(el=>el.offsetWidth>0&&Math.abs(el.offsetHeight-el.offsetWidth)<=1),'square meal pictures')
     const labels=dishes.map(el=>el.nextElementSibling.offsetTop)
     check(Math.max(...labels)-Math.min(...labels)<=1,'aligned meal labels')
    }
    finishStudy()
   }
   check(t.done.includes(n),c.id+' '+n+' '+t.note)
   fits('result')
  }
  check(t.reward,'missing reward')
  openDoc('courseExam')
  for(let i=0;i<30;i++)answerExtra(c.id,i,i<23?1:2)
  check(!db.certificates.includes(c.id)&&ensureCourseExam(c.id).index===0,'fail at 23')
  for(let i=0;i<30;i++){
   fits('exam '+c.id+i)
   answerExtra(c.id,i,i<24?1:2)
  }
  check(db.certificates.includes(c.id),'pass at 24')
  fits('award')
  awardCourse(c.id)
 }
 claimLearnReward();claimLearnReward();openDoc('exam')
 for(let i=0;i<30;i++)answer(i,1)
 check(db.currencies.fish===money+200&&db.currencies.bell===bell+40,'duplicate rewards')
 check(db.certificates.length===4&&db.welcome.length===4,'queue')
 for(const id of db.certificates){
  const [who,name,title,meals]=academyVIP[id]
  check(meals.every(k=>db.recipes[k]),'meals '+id)
  db.counter.queue=[null,null];db.shift=makeShift()
  db.starterSpun=true
  grant('fish');db.fridgeGrams={...getDish(meals[0]).req,ca_tuoi:500}
  go('hall');toggleRealShift();draftMenu=['fish',meals[0]];startMenuShift()
  check(queue()[1]?.guest===who&&meals.includes(queue()[1].recipe)&&!queue()[1].place,'visit '+id+JSON.stringify([queue(),db.welcome,db.menu,db.counter.tables,db.fridgeGrams]))
  const vip=queue()[1]
  if(vip.takeaway){
   check(vip.pickup===1&&kitchenOrders().includes(vip),'VIP takeaway '+id)
  }else{
   admit(vip)
   check(route==='home'&&vip.place,'VIP seated '+id)
  }
 }
 check(!db.welcome.length,'pending')
 check(JSON.stringify(db).length<50000,'save size')
 go('doctor');openDoc('hub')
 return [db.certificates,JSON.stringify(db).length]
})()
