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
// One map per course. An illustrated lesson, a worked example and a game are distinct views.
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
    <div class="mapTxt"><b>${i+1}. ${title}</b><small>${b.topic[i]}</small><em class="mapTag">${done?'✓ Xem lại':locked?'Chưa mở':i===count-2?'Xem ví dụ · Chơi thử':i===count-1?'Tổng kết':'Khám phá'}</em></div>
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
 const {t,n,count}=studyContext()
 if(n===count-2&&!t.game?.passed)return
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
}
function catExplains(title,body,pos=1){
 return `<div class="causePopover pos${pos}" aria-live="polite"><div class="popHead"><div class="popDoc">${mascot('doctor',68)}</div><div class="popBody"><h4>${title}</h4><p>${body}</p></div></div></div>`
}
function studyCardsRow(cards,arts,tab,flow){
 const {c,n}=studyContext()
 const loop=c.id==='tim_mach'&&n===0
 const artFor=i=>loop?['bp_contract','artery_clear','cardio_loop'][i]:arts[i]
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
 const cards=studyCards[c.id][n].map(s=>s.split('|')),arts=b.art[n]
 const focus=c.id==='gout'&&n===0?['urate','needles','swelling'][i]:c.id==='tim_mach'&&n===0?'loop'+i:''
 const extra=c.id==='gout'&&n===2&&i===0?ingSvg('ca_tuoi',55):''
 return `<section class="woodFrame chalkFrame lessonBoard">
 <div class="chalkBanner">${b.topic[n]}</div>
 ${studyCardsRow(cards,arts,i,b.flow[n])}
 <div class="focusScene">
   <div class="focusPicture ${focus}">${lessonImage(arts[i])}${extra}</div>
   <span class="focusTag">${b.tags[n][i]}</span>
 </div>
 ${boardDetail(c,n,i)}
 ${catExplains(cards[i][0],cards[i][1],i)}
 <p class="chalkHint">Chạm từng hình để xem gần và đọc lời giải thích.</p></section>`
}
function portionText(n){return String(n).replace('.',',')}
function foodScene(key,qty=1){
 const plate=key.startsWith('veg_')
 const scale=Math.min(1.12,.62+.26*Math.sqrt(qty))
 return `<div class="foodScene">${plate?docSvg('portion_plate','plateBase'):''}<div class="foodLayer" style="transform:scale(${scale})">${lessonImage(key)}</div></div>`
}
function demoTotals(d,q){
 const values=d.values.map((value,i)=>value*q[i])
 return `<div class="ledBox"><small>${d.name} · Số liệu minh họa</small>
 ${values.map((v,i)=>`<div class="measureBar"><b>${i?'B':'A'}</b><i><em style="width:${v/Math.max(...values)*100}%"></em></i><strong>${portionText(v)} ${d.unit}</strong></div>`).join('')}
 <span>${values[0]===values[1]?'Hai bên bằng nhau':'Bên '+(values[0]<values[1]?'A':'B')+' thấp hơn '+portionText(Math.abs(values[0]-values[1]))+' '+d.unit}</span></div>`
}
function adjustExample(i,value){
 const {t,b}=studyContext(),d=b.demo
 t.example[i]=Number(value)
 if(activeExtraId==='tim_mach')t.example[1-i]=Number(value)
 document.getElementById('demoBars').innerHTML=demoTotals(d,t.example)
 t.example.forEach((num,j)=>{
  const block=document.getElementById('example'+j)
  block.querySelector('output').textContent=portionText(num)+' '+d.per
  block.querySelector('input').value=num
  block.querySelector('.foodLayer').style.transform='scale('+Math.min(1.12,.62+.26*Math.sqrt(num))+')'
  block.querySelector('small').textContent=calcText(d,j,num)
 })
 save()
}
function calcText(d,i,num){return d.values[i]+' × '+portionText(num)+' = '+portionText(num*d.values[i])+' '+d.unit}
function exampleBoard(){
 const {b,t,n,c}=studyContext(),d=b.demo,q=t.example??=[1,1]
 const cards=studyCards[c.id][n].map(s=>s.split('|'))
 return `<section class="woodFrame chalkFrame">
 <div class="chalkBanner">${b.topic[n]}</div>
 <div class="calcTop">${mascot('doctor',62)}<div class="calcHeadTxt"><b>${d.hint}</b><small>Thử tự do · Không tính điểm</small></div></div>
 <div id="demoBars">${demoTotals(d,q)}</div>
 <div class="samples">${d.labels.map((name,i)=>`<div class="sliderBlock" id="example${i}"><b>${name}</b>${foodScene(d.images[i],q[i])}
 <output class="miniLed">${portionText(q[i])} ${d.per}</output>
 <input aria-label="${name}" type="range" min="${d.step}" max="${d.max}" step="${d.step}" value="${q[i]}" oninput="adjustExample(${i},this.value)">
 <small>${calcText(d,i,q[i])}</small></div>`).join('')}</div>
 <p class="chalkHint">${d.tip}</p></section>
 <section class="spiralCard"><div class="spiralRings"><i></i><i></i><i></i><i></i></div>
 <ul class="spiralList">${cards.map(([label,body])=>`<li><b>${label}.</b> ${body}</li>`).join('')}</ul></section>`
}
function studyMeal(){
 const {b,c,t,n}=studyContext(),i=t.tab
 const cards=studyCards[c.id][n].map(s=>s.split('|'))
 const plate=b.meal
 const extra=t.side===true
 const values=c.id==='gout'?['35 + 55 = 90 mg purin','35 + 27,5 = 62,5 mg purin','Nửa phần đậu','Cả phần đậu']:
 c.id==='huyet_ap'?['180 + 150 = 330 mg natri','180 + 150 + 90 = 420 mg natri','Thêm nước chấm','Bớt nước chấm']:
 ['2 g béo bão hòa · 2 g xơ','3 g béo bão hòa · 5 g xơ','Thêm rau','Bớt rau']
 const picture=plate.map(([art,name],j)=>{
  const dim=(c.id==='gout'?j===1&&extra:j===2&&!extra)
  return `<button aria-pressed="${i===j}" class="mealDish ${i===j?'selectedDish':''}" onclick="studyTab(${j})"><span class="dishDrawing ${dim?'lessFood':''}">${lessonImage(art)}</span><b>${name}</b></button>`
 }).join('')
 return `<section class="woodFrame chalkFrame">
 <div class="chalkBanner">${b.topic[n]}</div>
 <div class="trayMeal">${picture}</div>
 ${catExplains(plate[i][1],plate[i][2],i)}
 <div class="mealMath"><small>Ví dụ cho một người · ${c.id==='gout'?(extra?'Nửa phần đậu':'Cả phần đậu'):c.id==='huyet_ap'?(extra?'Có nước chấm':'Chưa thêm nước chấm'):(extra?'Có thêm rau':'Chưa thêm rau')}</small>
 <b>${values[+extra]}</b>${btn(values[extra?3:2],'toggleMeal()','chip')}</div></section>
 <section class="card mealNotes">${cards.map(([heading,content])=>`<p><b>${heading}</b> · ${content}</p>`).join('')}</section>`
}
function toggleMeal(){const t=studyContext().t;t.side=!t.side;render(true)}
function practiceStage(){
 const {c,t,n,count}=studyContext()
 const demo=n===count-2,last=n===count-1
 const title=last?'Mâm cơm tổng kết':demo?'Ví dụ trực quan':c.titles[n]
 return docHead('Chặng '+(n+1)+'/'+count+' · '+title,c.title,'course')+studyBar()+
 (last?studyMeal():demo?exampleBoard():exploreBoard())+
 (demo?btn('Chơi thử · '+studyContext().b.demo.game,'startStudyGame()','cta'):'')+
 (!demo||t.done.includes(n)?btn(last?(t.reward?'Xem phòng thi':'Nhận 50 Cá · Vào thi'):'Đã hiểu · Sang chặng '+(n+2)+' →','finishStudy()','cta'):'')+
 btn('‹ Về bản đồ',"openDoc('course')",'line')+studyLinks(c)
}
function startStudyGame(){
 const {t,n,count}=studyContext()
 if(n!==count-2)return
 if(!t.game||t.game.passed)t.game={qty:[1,1],moved:false,feedback:'',passed:false}
 openDoc('courseGame')
}
function gameAdjust(i,dir){
 const {t,b}=studyContext(),g=t.game,d=b.demo
 if(!g||g.passed)return
 const next=Math.min(d.max,Math.max(d.step,g.qty[i]+dir*d.step))
 if(g.qty[i]===next)return
 g.qty[i]=next;g.moved=true;g.feedback='';render(true)
}
function chooseSample(i){
 const {b,t}=studyContext(),d=b.demo,g=t.game
 if(!g||g.passed||!g.moved)return
 const total=g.qty.map((n,j)=>n*d.values[j])
 g.passed=total[i]<total[1-i]
 const info='A · '+calcText(d,0,g.qty[0])+'   /   B · '+calcText(d,1,g.qty[1])
 g.feedback=(g.passed?'Đúng rồi! ':total[0]===total[1]?'Hai bên bằng nhau. Đổi số '+d.per+' nhé. ':'Thử lại nhé. Nhân với số '+d.per+' trước khi so. ')+info
 render(true)
}
function courseGame(){
 const {t,b,n,count,c}=studyContext(),g=t.game,d=b.demo
 if(!g||n!==count-2)return docExtraCourse()
 const art=c.id==='gout'?'cart_cat':c.id==='huyet_ap'?'bp_spoon':'cardio_butter'
 return docHead(d.game,c.title+' · Thực hành','practiceStage')+studyBar()+
 `<section class="woodFrame gameShelf">
 <div class="sceneMentor">${mascot('doctor',64)}<div><b>${d.ask}</b><small>Thử đổi số ${d.per} rồi chọn A hoặc B.</small></div>${docSvg(art,'gameTool')}</div>
 <div class="samples">${d.labels.map((label,j)=>`<div class="sampleCard"><b>${label}</b>
 ${foodScene(d.images[j],g.qty[j])}
 <small>${d.values[j]} ${d.unit} / ${d.per}</small>
 <div class="sampleAdjust"><button aria-label="Bớt ${label}" onclick="gameAdjust(${j},-1)" ${g.passed||g.qty[j]<=d.step?'disabled':''}>−</button><strong>${portionText(g.qty[j])}</strong><button aria-label="Thêm ${label}" onclick="gameAdjust(${j},1)" ${g.passed||g.qty[j]>=d.max?'disabled':''}>+</button></div>
 <button class="cta" onclick="chooseSample(${j})" ${!g.moved||g.passed?'disabled':''}>Chọn ${j?'B':'A'}</button></div>`).join('')}</div>
 <div class="shelfBeam"></div>
 <div class="basketScene" aria-label="Lượng đã chọn">${g.qty.map((num,j)=>`<div><b>${j?'B':'A'}</b>${Array.from({length:Math.ceil(num)},(_,k)=>`<span class="basketItem ${k+1>num?'halfServing':''}">${lessonImage(c.id==='huyet_ap'?'bp_spoon':d.images[j])}</span>`).join('')}</div>`).join('')}</div>
 <p class="gameReply ${g.passed?'pass':''}" role="status">${g.feedback||'Số liệu minh họa · Chạm + hoặc − để điều chỉnh.'}</p></section>`+
 (g.passed?btn('Xem mâm cơm →','finishStudy()','cta'):'')+
 btn('‹ Xem lại ví dụ',"openDoc('practiceStage')",'line')
}
