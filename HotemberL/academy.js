// Progress belongs to a course. Only small identifiers and choices enter the save.
function trackCourse(c){
 const courses=ensureLearn().courses??={}
 return courses[c.id]??={done:[],stage:0,tab:0,step:0,picks:[],qty:[1,1],note:''}
}
function courseProgress(c){
 const t=trackCourse(c)
 return t.done.length+'/'+c.titles.length+' chặng · '+ensureCourseExam(c.id).index+'/30 câu'
}
function studyLinks(c){
 return '<p class="sources">Đọc thêm · '+c.refs.map(([label,url])=>`<a href="${url}" target="_blank" rel="noopener">${label}</a>`).join(' · ')+'</p>'
}
function trackCourse(c){
 const courses=ensureLearn().courses??={}
 const t=courses[c.id]??={done:[],stage:0,tab:0}
 t.tabs??={}
 t.slides??=0
 return t
}
function studyContext(){
 const c=EXTRA_COURSES[activeExtraId],t=trackCourse(c),b=academyBoards[c.id]
 return {c,t,b,n:t.stage,count:c.titles.length,v:academyVIP[c.id]}
}
function courseProgress(c){
 return trackCourse(c).done.length+'/'+c.titles.length+' chặng · '+ensureCourseExam(c.id).index+'/30 câu'
}
function studyLinks(c){
 return '<details class="sources"><summary>Nguồn tham khảo</summary>'+c.refs.map(([label,url])=>`<a href="${url}" target="_blank" rel="noopener">${label}</a>`).join(' · ')+'</details>'
}
function courseIntro(){
 const {c,t,b,count,v}=studyContext(),i=t.slides
 const art=[b.art[0][0],b.art[1][1],b.meal[0][0]][i]
 return docHead('Bài giảng mở đầu',c.title+' · '+v[1],'hub')+
 `<section class="woodFrame videoFrame">
  <div class="videoStage lessonClass">
   ${docSvg('classroom','classBg')}
   <div class="classDoc">${mascot('doctor',104)}</div>
   <div class="boardPrint">${lessonImage(art)}</div>
   <span class="slideTag">Phần ${i+1} · ${b.intro[i]}</span>
   <div class="captionBar">${b.summary[i]}</div>
  </div>
  <div class="slideTabs">${b.intro.map((_,j)=>btn('Phần '+(j+1),'introSelect('+j+')','chip'+(i===j?' on':''))).join('')}</div>
 </section>
 <section class="spiralCard">
  <div class="spiralRings"><i></i><i></i><i></i><i></i></div>
  <div class="guestQuestion">${icon(v[0],64)}<div><b>${v[1]}</b><p>${c.intro}</p></div></div>
  <ul class="spiralList">${b.summary.map(x=>'<li>'+x+'</li>').join('')}</ul>
 </section>`+
 btn((t.done.length?'Tiếp tục':'Xem')+' hành trình '+count+' chặng →',"openDoc('course')",'cta')+
 '<p class="sources">Kiến thức tham khảo trong game, không thay thế tư vấn y tế.</p>'+studyLinks(c)
}
function introSelect(i){studyContext().t.slides=i;render(true)}
function docExtraCourse(){
 const {c,t,b,count}=studyContext(),has=db.certificates.includes(c.id)
 const road='M80 0 '+Array.from({length:count},(_,i)=>'Q'+(i%2?300:20)+' '+(i*100+50)+' 160 '+(i*100+100)).join(' ')
 return docHead('Hành trình '+count+' chặng',c.title+' · '+courseProgress(c),'courseIntro')+
 `<div class="rewardBanner ${t.reward?'claimed':''}">${ico('fish',20)}<span>${t.reward?'✓ Đã nhận 50 Cá':'Hoàn thành '+count+' chặng để nhận 50 Cá'}</span></div>
 <section class="windingMap">
  <svg class="mapRoadSvg" viewBox="0 0 320 ${count*100}" preserveAspectRatio="none" aria-hidden="true">
   <path d="${road}" fill="none" stroke="#e4c393" stroke-width="26"/>
   <path d="${road}" fill="none" stroke="#c89b63" stroke-width="3" stroke-dasharray="7 9"/>
  </svg>
  ${c.titles.map((title,i)=>{
   const done=t.done.includes(i),locked=i>t.done.length
   const art=i===count-1?'map_c4':i===count-2?'map_c3':b.art[i][0]
   return `<button class="mapNode ${i%2?'right':'left'} ${done?'done':''}" onclick="studyOpen(${i})">
    <span class="mapPin">${done?'✓':i+1}</span>
    <span class="mapArt lessonPin">${lessonImage(art)}</span>
    <div class="mapTxt"><b>${i+1}. ${title}</b><small>${b.topic[i]}</small><em class="mapTag">${done?'✓ Xem lại':locked?'Chưa mở':b.rounds&&i===count-2?'Học và đi chợ':i===count-1?'Tổng kết':'Khám phá'}</em></div>
   </button>`
  }).join('')}
  <button class="mapExamGate ${has?'done':''}" onclick="studyExam()">${uiSvg(c.art,'gateCert')}<div><b>${has?'Xem bằng '+c.title:'Thi chứng chỉ · 30 câu'}</b><small>${t.reward?'Đạt 24/30 · 10 Chuông và 2 công thức':'Hoàn thành các chặng để mở phòng thi'}</small></div></button>
 </section>`+btn('‹ Xem lại bài giảng mở đầu',"openDoc('courseIntro')",'line')+btn('Về Học viện',"openDoc('hub')",'line')
}
function studyExam(){
 if(!studyContext().t.reward)return toast('Học xong các chặng trước nhé!')
 openDoc('courseExam')
}
function studyOpen(n){
 const {c,t}=studyContext()
 if(n>t.done.length||!c.titles[n])return toast('Hoàn thành chặng trước nhé!')
 t.stage=n;t.tab=t.tabs[n]??0
 openDoc('practiceStage')
}
function finishStudy(){
 const {t,n,count,b}=studyContext()
 if(b.rounds&&n===count-2&&!t.game?.passed)return
 if(n===t.done.length)t.done.push(n)
 if(t.done.length===count&&!t.reward){
  t.reward=true;db.currencies.fish+=50;toast('Hoàn thành khóa · +50 Cá')
 }
 if(n+1<count)studyOpen(n+1)
 else studyExam()
}
function studyBar(){
 const {n,t,count}=studyContext(),pct=(n+1)*100/count
 return `<div class="stageBar"><div class="stageTrack"><div class="stageFill" style="width:${pct}%"></div><span class="stagePaw" style="left:${pct}%">${ico('paw',18)}</span></div>
 <div class="stageDots">${Array.from({length:count},(_,j)=>btn(t.done.includes(j)?'✓':j+1,'studyOpen('+j+')','stDot '+(t.done.includes(j)?'done ':'')+(j===n?'cur':''))).join('')}</div></div>`
}
function lessonImage(key){
 if(key==='moreBeef'||key==='moreGreens'){
  const parts=['thit_bo',key==='moreBeef'?'thit_bo':'rau_cai','rau_cai']
  return '<span class="marketPlate">'+parts.map(id=>ingSvg(id,60)).join('')+'</span>'
 }
 if(['thit_bo','rau_cai','trung_ga','dau_phu'].includes(key))return '<span class="marketArt">'+ingSvg(key,140)+'</span>'
 if(key==='flare')return docSvg('gout_foot','')+docSvg('gout_flare','layerFlare')
 if(key==='meter')return '<span class="miniMeter">128<br>78</span>'
 if(key==='swap')return '<span class="oilPair">'+docSvg('cardio_butter')+'→'+docSvg('cardio_olive')+'</span>'
 if(key==='systole')return `<svg viewBox="0 0 120 110" aria-hidden="true">
  <path d="M47 55V10M73 55V10" stroke="#9d4e36" stroke-width="15" stroke-linecap="round"/>
  <path d="M47 55V10M73 55V10" stroke="#f19a84" stroke-width="10" stroke-linecap="round"/>
  <path d="M60 42C30 13 -4 51 31 80L60 103 89 80C124 51 90 13 60 42Z" fill="#ed7965" stroke="#9f4230" stroke-width="3"/>
  <path d="M60 48V91M40 50Q30 61 50 76M80 50Q90 61 70 76" stroke="#ffdac6" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M47 39V10M41 18L47 9 53 18M73 39V10M67 18L73 9 79 18" stroke="#693c2d" stroke-width="4" fill="none" stroke-linecap="round"/>
 </svg>`
 if(['salt','fish_sauce','water','pot'].includes(key))return '<span class="docSvg">'+seasonImg(key)+'</span>'
 return docSvg(key)
}
function studyTab(i){
 const {t,n}=studyContext()
 t.tab=i;t.tabs[n]=i;render(true)
 const view=$('view'),note=view.querySelector('.teacherNote')
 if(!note)return
 const bottom=note.getBoundingClientRect().bottom-view.getBoundingClientRect().bottom+10
 if(bottom>0)view.scrollTop+=Math.ceil(bottom)
}
function catExplains(title,body,pos=1){
 return `<div class="causePopover teacherNote pos${pos}" aria-live="polite">
 <div class="teacherTitle">${mascot('doctor',52)}<h4>${title}</h4></div>
 ${[body].flat().map(p=>`<p>${p}</p>`).join('')}</div>`
}
function explainCard([label,question,reason,example],i){
 return catExplains(question,[reason,example],i)
}
function studyCardsRow(cards,arts,tab,flow){
 const {c,n}=studyContext()
 const loop=c.id==='tim_mach'&&n===0
 const artFor=i=>loop?['bp_contract','artery_clear','cardio_loop'][i]:arts[i]==='veg_butter'?'cardio_butter':arts[i]
 return `<div class="causeFlow ${flow?'':'separatePics'}">${cards.map(([label],i)=>`
  ${flow&&i?'<span class="causeArr">➜</span>':''}
  <button class="causeBox ${tab===i?'active':''}" aria-pressed="${tab===i}" onclick="studyTab(${i})">
   <span class="lessonPic ${arts[i]==='gout_inflammation'?'inflamedIcon':''}">${lessonImage(artFor(i))}</span><b>${label}</b>
  </button>`).join('')}</div>`
}
function boardDetail(c,n,i){
 const key=c.id
 if(key==='tim_mach'&&n===2)return '<div class="demoLabel"><b>'+['LDL → mô','HDL → gan','Mỡ máu · Cần xét nghiệm'][i]+'</b></div>'
 if(key==='huyet_ap'&&n===0)return `<div class="reading"><b class="${i!==1?'lit':''}">128</b> / <b class="${i!==0?'lit':''}">78</b><small> mmHg</small></div>`
 if(key==='huyet_ap'&&n===2)return `<div class="demoLabel"><small>Nhãn ví dụ · ${['1 g muối','1 thìa','1 gói gồm gói nêm'][i]}</small><b>Natri · ${[400,90,500][i]} mg</b></div>`
 if(key==='tim_mach'&&n===3)return `<div class="demoLabel"><small>Ví dụ · cùng 10 g</small><b>${['Bơ · 5 g bão hòa','Dầu · 1,4 g bão hòa','Đổi một phần bơ lấy dầu'][i]}</b></div>`
 return ''
}
function exploreBoard(){
 const {c,b,n,t}=studyContext(),i=t.tab
 const cards=studyCards[c.id][n],arts=b.art[n]
 const focus=arts[i]==='veg_butter'?'butterFocus':c.id==='gout'&&n===0?['urate','needles','swelling'][i]:c.id==='tim_mach'&&n===0?'loop'+i:''
 const extra=c.id==='gout'&&n===2&&i===0?ingSvg('ca_tuoi',55):''
 return `<section class="woodFrame chalkFrame lessonBoard">
 <div class="chalkBanner">${b.topic[n]}</div>
 ${studyCardsRow(cards,arts,i,b.flow[n])}
 <div class="focusScene">
   <div class="focusPicture ${focus}">${lessonImage(arts[i])}${extra}</div>
   <span class="focusTag">${b.tags[n][i]}</span>
 </div>
 ${boardDetail(c,n,i)}
 ${explainCard(cards[i],i)}
 <p class="chalkHint">Chạm từng hình để xem gần và đọc lời giải thích.</p></section>`
}
function studyMeal(){
 const {b,c,t,n}=studyContext(),i=t.tab
 const cards=studyCards[c.id][n]
 const plate=b.meal.slice()
 const egg=['Trứng gà','Đổi đậu lấy trứng thì bữa ăn thay đổi thế nào?','Trứng cung cấp đạm và chứa ít purin. Những hôm không có đậu phụ, ông vẫn có thể luộc một quả trứng ăn cùng rau hầm.','Ông có thể thay đổi giữa hai món tùy khẩu vị. Điểm chung là bữa ăn vẫn có cả rau lẫn một nguồn đạm.']
 const extra=t.side===true
 if(c.id==='gout'&&extra)plate[1]=['trung_ga',egg[0]]
 const swap=c.id==='gout'?btn(extra?'Đổi trứng lấy đậu':'Đổi đậu lấy trứng','toggleMeal()','chip'):''
 const picture=plate.map(([art,name],j)=>{
  return `<button aria-pressed="${i===j}" class="mealDish ${i===j?'selectedDish':''}" onclick="studyTab(${j})"><span class="dishDrawing">${lessonImage(art)}</span><b>${name}</b></button>`
 }).join('')
 return `<section class="woodFrame chalkFrame">
 <div class="chalkBanner">${b.topic[n]}</div>
 <div class="trayMeal">${picture}</div>
 ${explainCard(c.id==='gout'&&extra&&i===1?egg:cards[i],i)}
 ${swap}</section>
 <section class="card mealNotes">${b.notes.map(([heading,content])=>`<p><b>${heading}</b><br>${content}</p>`).join('')}</section>`
}
function toggleMeal(){const t=studyContext().t;t.side=!t.side;studyTab(1)}
function practiceStage(){
 const {c,t,n,count}=studyContext()
 const demo=studyContext().b.rounds&&n===count-2,last=n===count-1
 const title=last?'Mâm cơm tổng kết':c.titles[n]
 return docHead('Chặng '+(n+1)+'/'+count+' · '+title,c.title,'course')+studyBar()+
 (last?studyMeal():exploreBoard())+
 (demo?btn('Chơi thử · '+studyContext().b.demo.game,'startStudyGame()','cta'):'')+
 (!demo||t.done.includes(n)?btn(last?(t.reward?'Xem phòng thi':'Nhận 50 Cá · Vào thi'):'Đã hiểu · Sang chặng '+(n+2)+' →','finishStudy()','cta'):'')+
 btn('‹ Về bản đồ',"openDoc('course')",'line')+studyLinks(c)
}
function startStudyGame(){
 const {t,n,count}=studyContext()
 if(n!==count-2||!studyContext().b.rounds)return
 if(!Number.isInteger(t.game?.round)||t.game.passed)t.game={round:0,passed:false}
 openDoc('courseGame')
}
function marketPick(i){
 const {t,b}=studyContext(),g=t.game
 if(g.solved||!b.rounds[g.round].choices[i])return
 g.pick=i
 g.solved=i===b.rounds[g.round].answer
 g.passed=g.solved&&g.round===b.rounds.length-1
 render(true)
}
function marketNext(){
 const g=studyContext().t.game
 if(g.solved&&!g.passed){g.round++;g.solved=false;delete g.pick;render(true)}
}
function goutMarket({t,b,v}){
 const g=t.game,r=b.rounds[g.round]
 return docHead(b.demo.game,'Gút · Thực hành','practiceStage')+studyBar()+
 `<section class="woodFrame chalkFrame">
 <div class="chalkBanner">Đi chợ · Lượt ${g.round+1}/${b.rounds.length}</div>
 <div class="guestQuestion">${icon(v[0],62)}<div><b>${v[1]}</b><p>${r.ask}</p></div></div>
 <div class="samples">${r.choices.map(([art,name],i)=>`<button class="marketPick ${g.pick===i?(g.solved?'right':'retry'):''}" onclick="marketPick(${i})" ${g.solved?'disabled':''}>${lessonImage(art)}<b>${name.replace(' · ','<br>')}</b></button>`).join('')}</div>
 ${g.pick==null?'<p class="chalkHint">Chạm vào lựa chọn của bạn.</p>':catExplains(g.solved?'Đúng rồi!':'Thử lại nhé',g.solved?r.why:r.retry)}
 </section>`+
 (g.passed?btn('Xem mâm cơm →','finishStudy()','cta'):g.solved?btn('Tiếp tục đi chợ →','marketNext()','cta'):'')+
 btn('‹ Xem lại bài giảng',"openDoc('practiceStage')",'line')
}
function courseGame(){
 const ctx=studyContext()
 if(ctx.n!==ctx.count-2||!ctx.b.rounds||!Number.isInteger(ctx.t.game?.round))return practiceStage()
 return goutMarket(ctx)
}
