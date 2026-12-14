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
   if(n<count-2){
    for(let i=0;i<3;i++){
     document.querySelectorAll('.causeBox')[i].click()
     check(t.tab===i&&document.querySelector('.focusScene'),'focus')
     fits(c.id+' '+n+' '+i)
    }
    check(!document.querySelector('.sampleAdjust'),'game appears before practice')
    finishStudy()
   }else if(n===count-2){
    adjustExample(0,2);fits('example')
    startStudyGame()
    gameAdjust(0,1);fits('game')
    const d=academyBoards[c.id].demo,correct=t.game.qty[0]*d.values[0]<d.values[1]?0:1
    chooseSample(1-correct);check(!t.game.passed,'wrong accepted')
    finishStudy();check(!t.done.includes(n),'skipped game')
    chooseSample(correct);check(t.game.passed,'game answer')
    finishStudy()
   }else{
    for(let i=0;i<3;i++){studyTab(i);toggleMeal();fits('meal')}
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
  go('hall');toggleRealShift()
  check(queue()[1]?.guest===who&&meals.includes(queue()[1].recipe)&&queue()[1].place,'visit '+id)
 }
 check(!db.welcome.length,'pending')
 check(JSON.stringify(db).length<50000,'save size')
 go('doctor');openDoc('hub')
 return [db.certificates,JSON.stringify(db).length]
})()
