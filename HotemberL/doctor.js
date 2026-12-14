// Học viện Bác Sĩ Mèo — Luồng học 4 chặng bám sát DOC-01..07 + Bài thi Chứng chỉ 30 câu
const sources=`<p class="sources">Tài liệu tham khảo · <a href="https://www.cdc.gov/diabetes/about/" target="_blank" rel="noopener">CDC</a>　<a href="https://www.diabetes.org.uk/living-with-diabetes/eating/carbohydrates-and-diabetes/glycaemic-index-and-diabetes" target="_blank" rel="noopener">Diabetes UK</a></p>`
const teach=(msg)=>note(msg,'doctor')

const questions=[
 ['Insulin giúp glucose đi vào đâu?','Tế bào','Tủ lạnh'],
 ['Glucose là một loại gì?','Đường','Chất béo'],
 ['Cơ quan tiết insulin?','Tuyến tụy','Phổi'],
 ['Thiếu insulin có thể khiến đường huyết thế nào?','Tăng','Luôn giảm'],
 ['Đường huyết cao kéo dài có thể ảnh hưởng thị lực?','Có','Không'],
 ['Cơ quan có thể bị ảnh hưởng?','Thận','Không có'],
 ['Cơ thể có thể sử dụng insulin kém hiệu quả?','Có','Không'],
 ['Đường huyết là lượng glucose trong đâu?','Máu','Không khí'],
 ['Đường huyết cao kéo dài có thể ảnh hưởng tim?','Có','Không'],
 ['Chứng chỉ trò chơi có thay thế bác sĩ?','Không','Có'],
 ['GI mô tả điều gì?','Tốc độ tăng đường huyết','Giá món ăn'],
 ['GI áp dụng cho thực phẩm có gì?','Carbohydrate','Chỉ nước'],
 ['GI thấp có ngưỡng tối đa nào?','55','70'],
 ['GI cao bắt đầu từ đâu?','70','55'],
 ['GI 56 thuộc nhóm nào?','Vừa','Thấp'],
 ['GI 69 thuộc nhóm nào?','Vừa','Cao'],
 ['GI 55 thuộc nhóm nào?','Thấp','Vừa'],
 ['GI 70 thuộc nhóm nào?','Cao','Vừa'],
 ['Cách nấu có thể ảnh hưởng GI?','Có','Không'],
 ['Độ chín có thể ảnh hưởng GI?','Có','Không'],
 ['Chỉ cần dựa vào GI để chọn khẩu phần?','Không','Có'],
 ['Ví dụ GI thấp?','Táo','Bánh mì trắng'],
 ['Ví dụ GI vừa?','Dứa','Lê'],
 ['Ví dụ GI cao?','Bánh mì trắng','Táo'],
 ['GI 42 thuộc nhóm nào?','Thấp','Cao'],
 ['GI 62 thuộc nhóm nào?','Vừa','Cao'],
 ['GI 79 thuộc nhóm nào?','Cao','Thấp'],
 ['Chế biến có thể thay đổi GI?','Có','Không'],
 ['Hai giống cùng loại quả luôn có GI giống hệt?','Không','Có'],
 ['Điểm trong game là chỉ định y tế?','Không','Có']
]

const LESSON_SLIDES=[
 {t:'00:00',title:'Phần 1 · Hiểu cơ chế đường huyết',cap:'“Insulin giống chiếc chìa khóa mở cửa tế bào để đường glucose tạo năng lượng.”'},
 {t:'01:00',title:'Phần 2 · Bí kíp Chỉ số GI (≤ 55)',cap:'“Thực phẩm GI thấp giúp đường huyết lên êm dịu, không gây tăng vọt sau bữa ăn.”'},
 {t:'02:00',title:'Phần 3 · Thực đơn 50–25–25 & Khách VIP',cap:'“Hoàn thành 4 chặng nhận +50 Cá, thi đỗ nhận Bằng Đường Phèn đón Khách VIP Cụ Ông Đường Phèn!”'}
]

const CAUSES=[
 {
  art:'step_insulin',label:'1. Thiếu Insulin',
  h1:'Thiếu Insulin là gì?',
  p1:'Tuyến tụy tiết không đủ insulin hoặc cơ thể dùng insulin kém hiệu quả — thiếu “chìa khóa” mở cửa tế bào.',
  h2:'Tại sao lại thiếu?',
  p2:'Thường liên quan đến thói quen ăn nhiều đường tinh chế, ít vận động kéo dài hoặc yếu tố cơ địa.'
 },
 {
  art:'step_glucose',label:'2. Tăng lượng đường',
  h1:'Tăng lượng đường trong máu',
  p1:'Khi thiếu insulin, đường glucose không đi vào tế bào mà tích tụ lại trong lòng mạch máu.',
  h2:'Hệ quả cần lưu ý',
  p2:'Cơ thể vừa mệt mỏi vì tế bào thiếu năng lượng, vừa làm thành mạch chịu áp lực cao kéo dài.'
 },
 {
  art:'step_complication',label:'3. Gây biến chứng',
  h1:'Các biến chứng nguy hiểm',
  p1:'Đường huyết cao kéo dài âm thầm ảnh hưởng nhiều cơ quan quan trọng nếu không kiểm soát bữa ăn:',
  tags:['🧠 Đột quỵ (Não)','🫘 Suy thận','🫀 Suy tim & Thị lực']
 }
]

const ACT_LEVELS=[
 {id:0,rate:25,art:'act_rest',name:'Nghỉ ngơi',sub:'Ít vận động'},
 {id:1,rate:30,art:'act_light',name:'Nhẹ',sub:'Văn phòng'},
 {id:2,rate:35,art:'act_mid',name:'Trung bình',sub:'Đi bộ · Đạp xe'},
 {id:3,rate:40,art:'act_heavy',name:'Nặng',sub:'Thể thao · Lao động'}
]

const GI_GROUPS=[
 {
  key:'low',cls:'giLow',tab:'GI Thấp (≤ 55)',sub:'Nên ăn',
  advice:'“Ưu tiên nhóm GI Thấp làm nền cho món Đường Phèn! Rau xanh, khoai lang và gạo lứt giúp đường huyết lên thật êm dịu.”',
  items:[
   {name:'Bông cải xanh',gi:'GI ~15',foodIdx:12,badge:'✓ Nên ăn',desc:'Giàu chất xơ, gần như không tăng đường'},
   {name:'Khoai lang luộc',gi:'GI ~44',foodIdx:13,badge:'✓ Nên ăn',desc:'Tinh bột chậm, no lâu, dịu bụng'},
   {name:'Gạo lứt nguyên cám',gi:'GI ~50',foodIdx:15,badge:'✓ Nên ăn',desc:'Giữ nguyên lớp cám giàu chất xơ'},
   {name:'Táo / Lê nguyên vỏ',gi:'GI ~38',emoji:'🍎',badge:'✓ Nên ăn',desc:'Ăn cả miếng tốt hơn ép nước lọc'}
  ]
 },
 {
  key:'mid',cls:'giMid',tab:'GI Vừa (56–69)',sub:'Vừa phải',
  advice:'“Nhóm GI Vừa vẫn dùng được nhưng nhớ giảm khẩu phần và ăn kèm nhiều rau xanh + đạm cá để làm chậm tốc độ hấp thu nhé!”',
  items:[
   {name:'Dứa (Thơm) tươi',gi:'GI ~59',emoji:'🍍',badge:'⚠ Vừa phải',desc:'Ăn 1–2 miếng nhỏ sau bữa chính'},
   {name:'Cơm gạo tẻ ráo',gi:'GI ~64',foodIdx:15,badge:'⚠ Vừa phải',desc:'Không nấu quá nhừ, ăn sau rau'},
   {name:'Chuối chín vừa',gi:'GI ~58',emoji:'🍌',badge:'⚠ Vừa phải',desc:'Tránh chuối chín rục quá ngọt'},
   {name:'Bún / Phở sợi dai',gi:'GI ~60',foodIdx:10,badge:'⚠ Vừa phải',desc:'Thêm nhiều rau sống & cá/đậu phụ'}
  ]
 },
 {
  key:'high',cls:'giHigh',tab:'GI Cao (≥ 70)',sub:'Hạn chế',
  advice:'“Cẩn thận! Nhóm GI Cao làm đường huyết tăng vọt rất nhanh. Tuyệt đối tránh nêm nhiều đường hay dùng cho khách VIP Cụ Ông Đường Phèn!”',
  items:[
   {name:'Bánh mì trắng',gi:'GI ~75–100',foodIdx:14,badge:'✕ Hạn chế',desc:'Tinh bột tinh chế hấp thu cực nhanh'},
   {name:'Nước ngọt có gas',gi:'GI ~85',emoji:'🥤',badge:'✕ Hạn chế',desc:'Đường lỏng gây tăng đỉnh đường huyết'},
   {name:'Mật ong / Kẹo ngọt',gi:'GI ~85–98',emoji:'🍯',badge:'✕ Hạn chế',desc:'Độ ngọt đậm, dễ vượt ngưỡng an toàn'},
   {name:'Khoai chiên / nghiền',gi:'GI ~87',emoji:'🍟',badge:'✕ Hạn chế',desc:'Vừa GI cao vừa dư dầu béo'}
  ]
 }
]

const cards=[
 ['Bông cải',15,12],
 ['Khoai lang',44,13],
 ['Bánh mì trắng',100,14],
 ['Gạo lứt',50,15],
 ['Nước ngọt',85,'🥤'],
 ['Mật ong',98,'🍯']
]

// Interactive UI state for Doctor Academy
let docView='hub'
let lessonIdx=0,lessonPlaying=false,lessonTimer=null
let calcState={sex:'f',h:1.62,w:56,act:1}
let basket=[],lastQuizMsg='Chạm từng món trên kệ gỗ rồi chọn Cho vào giỏ nếu GI ≤ 55 nhé!'
let examLast=''

function stopLessonTimer(){
 if(lessonTimer){clearInterval(lessonTimer);lessonTimer=null}
 lessonPlaying=false
}
function openDoc(view){
 if(view!=='lesson')stopLessonTimer()
 docView=view
 if(route!=='doctor'){go('doctor');return}
 render()
}
function setLessonSlide(i){
 lessonIdx=Math.max(0,Math.min(LESSON_SLIDES.length-1,i))
 render(true)
}
function toggleLessonPlay(){
 if(lessonPlaying){stopLessonTimer();render(true);return}
 lessonPlaying=true
 lessonTimer=setInterval(()=>{
  if(route!=='doctor'||docView!=='lesson'){stopLessonTimer();return}
  lessonIdx=(lessonIdx+1)%LESSON_SLIDES.length
  render(true)
 },3200)
 render(true)
}
function markStageDone(stageNum){
 const l=ensureLearn()
 if(!l.done.includes(stageNum)){l.done.push(stageNum);save()}
}
function completeStage(stageNum,nextView){
 markStageDone(stageNum)
 toast('✓ Đã hoàn thành Chặng '+stageNum+'/4!')
 openDoc(nextView)
}
function claimLearnReward(){
 const l=ensureLearn()
 ;[1,2,3,4].forEach(n=>{if(!l.done.includes(n))l.done.push(n)})
 if(!l.reward){
  l.reward=true
  db.currencies.fish+=50
  save()
  toast('🎉 Hoàn thành 4 chặng · +50 Cá!')
 }
 openDoc('map')
}
function pickCause(idx){
 const l=ensureLearn()
 l.step1=idx;save();render(true)
}
function setCalc(field,val){
 calcState[field]=field==='sex'?val:Number(val)
 render(true)
}
function pickGiTab(idx){
 const l=ensureLearn()
 l.giTab=idx;save();render(true)
}
function resetQuiz(){
 basket=[]
 lastQuizMsg='Bắt đầu lượt mới! Hãy chọn nguyên liệu có GI ≤ 55 vào giỏ nhé!'
 render(true)
}

function docHead(title,sub,backView){
 return `<header class="docHead">${btn('‹',backView?`openDoc('${backView}')`:"go('home')",'round')}<div class="docHeadMid"><h2>${title}</h2>${sub?`<small>${sub}</small>`:''}</div>${btn('☰','menu()','round')}</header>`
}
function stageProgress(activeStage){
 const l=ensureLearn()
 const pct=Math.round((activeStage/4)*100)
 const dots=[1,2,3,4].map(n=>{
  const ok=l.done.includes(n),cur=n===activeStage
  return `<button class="stDot ${ok?'done':''} ${cur?'cur':''}" onclick="openDoc('${['','s1','s2','s3gi','s4'][n]}')">${ok?'✓':n}</button>`
 }).join('')
 return `<div class="stageBar">
  <div class="stageTrack"><div class="stageFill" style="width:${pct}%"></div><span class="stagePaw" style="left:${pct}%">${ico('paw',18)}</span></div>
  <div class="stageDots">${dots}</div>
 </div>`
}

// Route #doctor dispatcher
let activeExtraId='gout',extraExamLast=''
function openExtraCourse(id,view='course'){activeExtraId=id;extraExamLast='';openDoc(view)}
function doctor(){
 if(docView!=='lesson')stopLessonTimer()
 if(docView==='lesson')return docLesson()
 if(docView==='map')return docMap()
 if(docView==='s1')return docStage1()
 if(docView==='s2')return docStage2()
 if(docView==='s3gi')return docStage3GI()
 if(docView==='s3table')return docStage3Table()
 if(docView==='s3game')return docStage3Game(false)
 if(docView==='s4')return docStage4()
 if(docView==='exam')return docExam()
 if(docView==='courseIntro')return courseIntro()
 if(docView==='practiceStage')return practiceStage()
 if(docView==='courseGame')return courseGame()
 if(docView==='course')return docExtraCourse()
 if(docView==='courseExam')return docExtraExam()
 return docHub()
}

// 0. HUB — Học viện Bác Sĩ Mèo
function docHub(){
 const e=db.exam,l=ensureLearn()
 const hasCert=db.certificates.includes('duong_phen')
 const doneCount=l.done.length
 const certs=[
  ['cert_diabetes','duong_phen','Đái tháo đường · Đường Phèn','Mở VIP Cụ Ông Đường Phèn · 2.5x–3.5x Cá'],
  ...Object.values(EXTRA_COURSES).map(c=>[c.art,c.id,c.title,courseProgress(c)])
 ]
 const certHtml=`<section class="card"><b>${tr('4 Chứng chỉ VIP Bệnh lý','4 Pathology Certificates')} (${db.certificates.length}/4)</b><div class="certGrid">${certs.map(([artKey,id,title,sub])=>{
  const ok=db.certificates.includes(id)
  const act=id==='duong_phen'?"openDoc('lesson')":`openExtraCourse('${id}','courseIntro')`
  return `<button class="certCard ${ok?'earned':'avail'}" onclick="${act}">${uiSvg(artKey,'certSvg')}<b>${title}</b><small>${ok?'✓ Đã đạt bằng':'▶ '+sub}</small></button>`
 }).join('')}</div></section>`

 return head(tr('Học viện Bác Sĩ Mèo','Dr. Cat Academy'))+
 jitTip('doctor','Mẹo Học Viện Bác Sĩ Mèo','Hoàn thành bài học & vượt qua 24/30 câu ở mỗi khóa để nhận +10 Chuông, 2 công thức và khách VIP!','Dr. Cat Tip','Pass 24/30 questions in each pathology course for +10 Bells, two recipes and a VIP guest!')+
 `<section class="woodFrame hubHero">
  <div class="hubTop">
   <div class="hubMascot">${mascot('doctor',96)}</div>
   <div class="hubIntro">
    <span class="pillTag">${hasCert?'✓ Đã cấp chứng chỉ':'Khóa VIP #1'}</span>
    <h3>Chứng chỉ Đường Phèn</h3>
    <p>Học 4 chặng trực quan (+50 Cá) và vượt qua bài thi 30 câu để mở khóa <b>Khách VIP Cụ Ông Đường Phèn</b>!</p>
   </div>
  </div>
  <div class="hubMeters">
   <div class="row"><small>Lộ trình học: <b>${doneCount}/4 chặng</b> ${l.reward?'(Đã nhận +50 Cá)':''}</small><small>Thi: <b>${hasCert?'Đỗ '+e.correct+'/30':e.index+'/30 câu'}</b></small></div>
   ${pawProgress(hasCert?30:Math.max(e.index,doneCount*5),30)}
  </div>
  ${btn(doneCount?'Tiếp tục Học 4 Chặng →':'Vào Bài Giảng Mở Đầu →',`openDoc('${doneCount?'map':'lesson'}')`,'cta')}
  <div class="hubBtns">
   ${btn('🗺 Bản đồ 4 chặng',"openDoc('map')",'line')}
   ${btn(hasCert?'🏅 Xem Bằng':'📝 Thi 30 câu',"openDoc('exam')",'line')}
  </div>
 </section>`+
 `<section class="card hubQuick">
  <div class="row"><div><b>🎮 Mini-game Đi chợ GI thấp</b><small>Chọn nguyên liệu GI ≤ 55 trên kệ gỗ 6 ô</small></div>${btn('Chơi →',"openDoc('s3game')",'chip')}</div>
 </section>`+
 certHtml+sources
}

// 1. DOC-01 — Bài giảng mở đầu (Khung lớp học gỗ + Sổ gáy lò xo)
function docLesson(){
 const s=LESSON_SLIDES[lessonIdx]
 const pct=Math.round(((lessonIdx+1)/LESSON_SLIDES.length)*100)
 return docHead('Bài giảng mở đầu','DOC-01 · Chứng chỉ Đường Phèn','hub')+
 `<section class="woodFrame videoFrame">
  <div class="videoStage">
   ${docSvg('classroom','classBg')}
   <div class="classDoc">${mascot('doctor',104)}</div>
   <span class="slideTag">${s.title}</span>
   <div class="captionBar">${s.cap}</div>
  </div>
  <div class="videoCtrl">
   ${btn(lessonPlaying?'⏸':'▶','toggleLessonPlay()','vPlay')}
   <div class="vBar"><div class="vBarFill" style="width:${pct}%"></div></div>
   <small>${s.t} / 03:00</small>
  </div>
  <div class="slideTabs">
   ${LESSON_SLIDES.map((sl,i)=>btn(`Phần ${i+1}`,`setLessonSlide(${i})`,'chip'+(i===lessonIdx?' on':''))).join('')}
  </div>
 </section>`+
 `<section class="spiralCard">
  <div class="spiralRings"><i></i><i></i><i></i><i></i></div>
  <h3>📌 Tóm tắt nội dung chính</h3>
  <ul class="spiralList">
   <li><b>Hiểu đúng về Insulin &amp; Đường huyết:</b> Thiếu insulin làm đường tích tụ trong máu, cần bảo vệ tim, thận và thị lực.</li>
   <li><b>Chỉ số GI là kim chỉ nam:</b> Ưu tiên thực phẩm <b>GI Thấp (≤ 55)</b> để đường huyết tăng êm dịu.</li>
   <li><b>Hành trình 4 chặng +50 Cá:</b> Hoàn thành đủ 4 chặng học và thi đỗ 24/30 câu để mở <b>Khách VIP Cụ Ông Đường Phèn</b>.</li>
  </ul>
 </section>`+
 btn('Xem hành trình 4 chặng →',"openDoc('map')",'cta')+
 btn('Vào thi 30 câu ngay',"openDoc('exam')",'line')
}

// 2. DOC-02 — Bản đồ hành trình 4 chặng (Đường uốn lượn dấu chân mèo)
function docMap(){
 const l=ensureLearn(),e=db.exam
 const done=n=>l.done.includes(n)
 const hasCert=db.certificates.includes('duong_phen')
 const stages=[
  {n:1,view:'s1',art:'map_c1',title:'Chặng 1: Hiểu bệnh',sub:'Cơ chế Insulin & 3 bước gây biến chứng',tag:done(1)?'✓ Đã hiểu':'Bắt đầu',side:'left'},
  {n:2,view:'s2',art:'map_c2',title:'Chặng 2: Con số mục tiêu',sub:'Bảng LED tính khẩu phần mẫu & 4 tiêu chí',tag:done(2)?'✓ Đã tính':'Khám phá',side:'right'},
  {n:3,view:'s3gi',art:'map_c3',title:'Chặng 3: Chọn món GI thấp',sub:'Biểu đồ GI · Bảng phân loại · Mini-game kệ gỗ',tag:done(3)?'✓ Đã biết':'Thực hành',side:'left'},
  {n:4,view:'s4',art:'map_c4',title:'Chặng 4: Thực đơn & Lối sống',sub:'Hộp cơm 50-25-25 & quy đổi tương đương',tag:done(4)?'✓ Đã nắm vững':'Về đích',side:'right'}
 ]
 return docHead('Hành trình 4 chặng','DOC-02 · '+l.done.length+'/4 chặng hoàn thành','lesson')+
 `<div class="rewardBanner ${l.reward?'claimed':''}">
  ${ico('fish',20)} <span>${l.reward?'✓ Đã hoàn thành 4 chặng & nhận thưởng +50 Cá!':'Hoàn thành cả 4 chặng để nhận ngay <b>+50 Cá</b>!'}</span>
 </div>`+
 `<section class="windingMap">
  <svg class="mapRoadSvg" viewBox="0 0 320 470" preserveAspectRatio="none" aria-hidden="true">
   <path d="M90 36 C250 75 260 135 160 175 C60 215 65 280 175 320 C255 350 230 415 160 448" fill="none" stroke="#e4c393" stroke-width="26" stroke-linecap="round"/>
   <path d="M90 36 C250 75 260 135 160 175 C60 215 65 280 175 320 C255 350 230 415 160 448" fill="none" stroke="#c89b63" stroke-width="3" stroke-dasharray="7 9" stroke-linecap="round"/>
  </svg>
  ${stages.map(st=>`<button class="mapNode ${st.side} ${done(st.n)?'done':''}" onclick="openDoc('${st.view}')">
   <span class="mapPin">${done(st.n)?'✓':st.n}</span>
   ${docSvg(st.art,'mapArt')}
   <div class="mapTxt">
    <b>${st.title}</b>
    <small>${st.sub}</small>
    <em class="mapTag">${st.tag}</em>
   </div>
  </button>`).join('')}
  <button class="mapExamGate ${hasCert?'done':''}" onclick="openDoc('exam')">
   ${uiSvg('cert_diabetes','gateCert')}
   <div>
    <b>${hasCert?'🏅 Đã đạt Chứng chỉ Đường Phèn':'🎓 Đài Thi Chứng Chỉ (30 câu)'}</b>
    <small>${hasCert?'Đúng '+e.correct+'/30 · Đã mở VIP Cụ Ông Đường Phèn':'3 chặng × 10 câu · Đúng ≥ 24 câu nhận Bằng & +10 Chuông'}</small>
   </div>
  </button>
 </section>`+
 btn('‹ Xem lại Bài giảng mở đầu',"openDoc('lesson')",'line')
}

// 3. DOC-03A/B/C — Chặng 1/4: Hiểu bệnh (Bảng phấn gỗ 3 ô + Popover chỉ từng ô)
function docStage1(){
 const l=ensureLearn()
 const cur=l.step1||0
 const c=CAUSES[cur]
 return docHead('Chặng 1/4 • Hiểu bệnh','DOC-03 · Góc kiến thức Đường Phèn','map')+
 stageProgress(1)+
 `<section class="woodFrame chalkFrame">
  <div class="chalkBanner">Quá trình ảnh hưởng &amp; gây bệnh</div>
  <div class="causeFlow">
   ${CAUSES.map((item,idx)=>`${idx?'<span class="causeArr" aria-hidden="true">➜</span>':''}
    <button class="causeBox ${idx===cur?'active':''}" onclick="pickCause(${idx})">
     ${docSvg(item.art,'causeArt')}
     <b>${item.label}</b>
    </button>`).join('')}
  </div>
  <div class="causePopover pos${cur}">
   <div class="popHead">
    <div class="popDoc">${mascot('doctor',72)}</div>
    <div class="popBody">
     <h4>${c.h1}</h4>
     <p>${c.p1}</p>
     ${c.h2?`<h4>${c.h2}</h4><p>${c.p2}</p>`:''}
     ${c.tags?`<div class="compTags">${c.tags.map(t=>`<span>${t}</span>`).join('')}</div>`:''}
    </div>
   </div>
  </div>
  <p class="chalkHint">👆 Chạm từng ô (1 → 2 → 3) để Bác Sĩ Mèo chỉ và giải thích chi tiết!</p>
 </section>`+
 btn('Hoàn thành Chặng 1 · Sang Chặng 2 →',"completeStage(1,'s2')",'cta')+
 btn('‹ Về Bản đồ 4 chặng',"openDoc('map')",'line')
}

// 4. DOC-04 — Chặng 2/4: Con số mục tiêu (Bảng gỗ LED + 4 mức vận động + 4 tiêu chí)
function docStage2(){
 const {sex,h,w,act}=calcState
 const factor=sex==='m'?22:21
 const ideal=Math.round(h*h*factor*10)/10
 const rate=ACT_LEVELS[act].rate
 const kcal=Math.round(ideal*rate)
 const diff=+(w-ideal).toFixed(1)
 const diffText=Math.abs(diff)<=3?'Cân bằng tốt với mốc mẫu':diff>3?`Cao hơn mốc mẫu +${diff} kg → ưu tiên rau & GI thấp`:`Nhẹ hơn mốc mẫu ${diff} kg → đủ đạm & tinh bột chậm`
 return docHead('Chặng 2/4 • Con số mục tiêu','DOC-04 · Thực hành tính khẩu phần mẫu','map')+
 stageProgress(2)+
 `<section class="woodFrame calcBoard">
  <div class="calcTop">
   <div class="calcCat">${mascot('doctor',66)}</div>
   <div class="calcHeadTxt">
    <b>Bảng tính khẩu phần mẫu cho thực khách</b>
    <div class="sexToggle">
     ${btn('Nam (×22)',"setCalc('sex','m')",'chip'+(sex==='m'?' on':''))}
     ${btn('Nữ (×21)',"setCalc('sex','f')",'chip'+(sex==='f'?' on':''))}
    </div>
   </div>
  </div>
  <div class="ledBox">
   <small>Năng lượng mục tiêu mẫu</small>
   <strong>${kcal.toLocaleString('vi-VN')} kcal / ngày ✨</strong>
   <span>Cân nặng chuẩn mẫu: ${ideal} kg · Mức chọn: ${rate} kcal/kg</span>
  </div>
  <div class="sliderBlock">
   <div class="row"><b>📏 Chiều cao mẫu</b><span class="miniLed">${h.toFixed(2)} m</span></div>
   <input type="range" min="1.45" max="1.90" step="0.01" value="${h}" oninput="setCalc('h',this.value)">
  </div>
  <div class="sliderBlock">
   <div class="row"><b>⚖️ Cân nặng mẫu</b><span class="miniLed">${w} kg</span></div>
   <input type="range" min="40" max="95" step="1" value="${w}" oninput="setCalc('w',this.value)">
   <small class="calcNote">💡 ${diffText}</small>
  </div>
 </section>`+
 `<section class="card">
  <b>Chọn mức độ lao động của thực khách</b>
  <div class="actGrid">
   ${ACT_LEVELS.map(a=>`<button class="actCard ${a.id===act?'on':''}" onclick="setCalc('act',${a.id})">
    ${a.id===act?'<i class="actBadge">Đang chọn</i>':''}
    ${docSvg(a.art,'actArt')}
    <b>${a.name}</b>
    <small>${a.rate} kcal/kg</small>
   </button>`).join('')}
  </div>
 </section>`+
 `<section class="card">
  <b>4 Tiêu chí dinh dưỡng bổ sung</b>
  <div class="critGrid">
   <div class="critPill cGreen"><span>🥦 Chất xơ</span><b>20 – 25 g/ngày</b><small>Làm chậm tăng đường</small></div>
   <div class="critPill cAmber"><span>🧂 Natri (Muối)</span><b>&lt; 2.400 mg</b><small>Nêm nhạt, dịu mạch</small></div>
   <div class="critPill cBlue"><span>💧 Nước lọc</span><b>1.5 – 2.5 lít</b><small>Tránh nước ngọt</small></div>
   <div class="critPill cLilac"><span>🍽 Chia bữa</span><b>4 – 6 bữa/ngày</b><small>Ổn định đường huyết</small></div>
  </div>
  <small class="gameDisclaimer">* Công thức minh họa trực quan trong game để giúp Đầu Bếp Mèo ước lượng khẩu phần cho thực khách VIP.</small>
 </section>`+
 btn('Hoàn thành Chặng 2 · Sang Chặng 3 →',"completeStage(2,'s3gi')",'cta')+
 btn('‹ Về Bản đồ 4 chặng',"openDoc('map')",'line')
}

// 5. DOC-05 — Chặng 3/4A: Chỉ số GI là gì?
function docStage3GI(){
 return docHead('Chặng 3/4 • Chỉ số GI là gì?','DOC-05 · Bước 1/3 · Hiểu đường cong GI','map')+
 stageProgress(3)+
 `<section class="woodFrame giFrame">
  <div class="giBubbleRow">
   <div class="giCat">${mascot('doctor',82)}</div>
   <div class="giBubble"><b>Chỉ số GI (Glycemic Index)</b> cho biết tốc độ làm tăng đường huyết của thực phẩm chứa tinh bột/đường sau khi ăn!</div>
  </div>
  <div class="giChartWrap">${uiSvg('gi_chart','giSvg')}</div>
 </section>`+
 `<section class="card goldKeyCard">
  <h3>🔑 Chìa khóa vàng cho thực đơn Đường Phèn</h3>
  <div class="giRules">
   <div class="giRule low"><b>🟢 GI Thấp (≤ 55)</b><small>Hấp thu từ từ, đường huyết êm dịu — <b>Ưu tiên chọn nấu!</b></small></div>
   <div class="giRule mid"><b>🟡 GI Vừa (56 – 69)</b><small>Dùng lượng vừa phải, ăn kèm nhiều rau xanh &amp; đạm cá.</small></div>
   <div class="giRule high"><b>🔴 GI Cao (≥ 70)</b><small>Đường huyết tăng vọt rất nhanh — <b>Hạn chế tối đa!</b></small></div>
  </div>
  <p class="giTip">💡 <i>Lưu ý:</i> Cách nấu (hầm quá nhừ, ép lấy nước) và độ chín của trái cây cũng có thể làm chỉ số GI tăng lên.</p>
 </section>`+
 btn('Tôi đã hiểu · Xem Bảng phân loại GI →',"openDoc('s3table')",'cta')+
 btn('‹ Về Bản đồ 4 chặng',"openDoc('map')",'line')
}

// 6. DOC-06 — Chặng 3/4B: Bảng phân loại thực phẩm theo GI (3 Tab + Lời khuyên)
function docStage3Table(){
 const l=ensureLearn()
 const tabIdx=l.giTab||0
 const grp=GI_GROUPS[tabIdx]
 return docHead('Chặng 3/4 • Bảng phân loại GI','DOC-06 · Bước 2/3 · Nhận diện thực phẩm','s3gi')+
 stageProgress(3)+
 `<section class="woodFrame giTableFrame">
  <div class="giTabs">
   ${GI_GROUPS.map((g,i)=>btn(`<b>${g.tab}</b><small>${g.sub}</small>`,`pickGiTab(${i})`,'giTab '+g.cls+(i===tabIdx?' on':''))).join('')}
  </div>
  <div class="giFoodGrid ${grp.cls}">
   ${grp.items.map(it=>`<div class="giFoodCard">
    <div class="giFoodPic">${typeof it.foodIdx==='number'?food(it.foodIdx,54):`<span class="giEmoji">${it.emoji}</span>`}</div>
    <b>${it.name}</b>
    <span class="giVal">${it.gi}</span>
    <small>${it.desc}</small>
    <em class="giMark">${it.badge}</em>
   </div>`).join('')}
  </div>
 </section>`+
 `<section class="card docAdvice">
  <div class="advAvatar">${mascot('doctor',68)}</div>
  <div><b>Lời khuyên của Bác Sĩ Mèo</b><p>${grp.advice}</p></div>
 </section>`+
 btn('🎮 Chơi Mini-game Đi chợ GI thấp →',"openDoc('s3game')",'cta')+
 btn('‹ Quay lại Biểu đồ GI',"openDoc('s3gi')",'line')
}

// 7. DOC-07 — Chặng 3/4C & Route #quiz: Mini-game Đi chợ chọn thực phẩm GI thấp
function docStage3Game(standalone){
 const score=basket.filter(v=>v.right).length*10
 const full=basket.length===5
 const pass=full&&score>=40
 const pct=Math.min(100,Math.round(score/50*100))
 const topBar=standalone?head('Đi chợ ôn tập GI','','doctor'):docHead('Chặng 3/4 • Đi chợ GI thấp!','DOC-07 · Chọn thực phẩm GI ≤ 55 vào giỏ','s3table')
 return topBar+
 (standalone?'':stageProgress(3))+
 `<div class="quizStats">
  <span class="qPill">⭐ Điểm: <b>${score} / 50</b></span>
  <span class="qPill">🧺 Lượt: <b>${basket.length} / 5</b></span>
 </div>`+
 `<section class="marketShelfWrap">
  <div class="shelfTopScene">
   <div class="shelfDoc">${mascot('doctor',72)}${docSvg('cart_cat','cartArt')}</div>
   <div class="shelfToast">${lastQuizMsg}</div>
  </div>
  <div class="shelfWood">
   ${cards.map(([n,v,ic],j)=>{
    const ans=basket.find(x=>x.i===j)
    const stateCls=ans?(ans.right?'right':'wrong'):''
    return `<button class="shelfSlot ${stateCls}" onclick="buyQuiz(${j})">
     <div class="slotPic">${typeof ic==='number'?food(ic,54):`<span class="slotEmoji">${ic}</span>`}</div>
     <b>${n}</b>
     <small class="slotGi">${ans?(ans.right?'✓ Chính xác':'✕ GI '+v):'GI mẫu '+v}</small>
     <span class="slotBtn">${ans?(ans.add?'Đã vào giỏ':'Đã để lại'):'+ Chọn 🛒'}</span>
    </button>`
   }).join('')}
  </div>
 </section>`+
 `<section class="card basketMeter">
  <div class="row"><b>🧺 Giỏ hàng GI thấp</b><small>Đạt 40đ để qua chặng</small></div>
  <div class="basketTrack">
   <div class="basketFill" style="width:${pct}%"></div>
   <i class="basketGoal" style="left:80%" title="Mốc qua chặng 40đ">🚩</i>
   <span class="basketKnob" style="left:${pct}%">🛒</span>
  </div>
  <small class="basketList">Trong giỏ: ${basket.filter(x=>x.add).map(x=>cards[x.i][0]).join(', ')||'Chưa chọn món nào'}</small>
 </section>`+
 (pass
  ? btn(standalone?'✓ Hoàn thành · Về Học viện':'🎉 Qua Chặng 3 · Sang Chặng 4 →',standalone?"markStageDone(3);go('doctor')":"completeStage(3,'s4')",'cta')
  : btn(full?'🔄 Chưa đủ 40đ · Chơi lại nhé':'Hoàn thành thử thách (5 lượt)',full?'resetQuiz()':"toast('Hãy chọn đủ 5 lượt trên kệ gỗ nhé!')",'cta'))+
 btn('Chơi lại từ đầu','resetQuiz()','line')
}

function quiz(){return docStage3Game(true)}

function buyQuiz(i){
 if(basket.length===5||basket.some(x=>x.i===i))return
 const [name,gi]=cards[i]
 show(name,`<p>Chỉ số GI mẫu: <b>${gi}</b> · Ngưỡng GI thấp là <b>≤ 55</b>.</p>`+
  btn('＋ Cho vào giỏ 🛒','answerQuiz('+i+',true)','cta')+
  btn('Để lại trên kệ','answerQuiz('+i+',false)','line'))
}
function answerQuiz(i,add){
 if(basket.length===5||basket.some(x=>x.i===i))return
 const [name,gi]=cards[i]
 const right=add===(gi<=55)
 basket.push({i,add,right})
 lastQuizMsg=right
  ? `🎉 Chuẩn luôn! ${name} (GI ${gi}) → ${add?'Cho vào giỏ':'Để lại kệ'} là chính xác! (+10đ)`
  : `💡 Xem lại nhé: ${name} có GI ${gi} (${gi<=55?'Thấp ≤ 55 nên chọn':'Cao > 55 nên tránh'})!`
 render(true)
 toast(right?'Đúng rồi! +10 điểm':'Hãy so sánh GI mẫu với 55 nhé.')
}

// 8. Chặng 4/4 — Thực đơn & Lối sống (Hộp cơm 50-25-25 + Quy đổi + Gợi ý món GI thấp thật + Nhận +50 Cá)
function docStage4(){
 const l=ensureLearn()
 const realLowGi=dishCatalog.filter(r=>r[6]>=.92&&r[9]>=140&&r[9]<=460).slice(0,4)
 const lowGiHtml=realLowGi.length?`<section class="card">
  <b>🍽 Gợi ý món Đường Phèn từ kho ${dishCatalog.length.toLocaleString('vi-VN')} món thật</b>
  <div class="docDishGrid">${realLowGi.map(r=>`<button class="docDishCard" onclick="inspectDish('d_${r[0]}')">
   ${dishImg('d_'+r[0],50)}
   <div><b>${r[1]}</b><small>🟢 GI thấp · ${r[9]} kcal</small></div>
  </button>`).join('')}</div>
 </section>`:''
 return docHead('Chặng 4/4 • Thực đơn & Lối sống','Tổng kết bí kíp cho Đầu Bếp Mèo','map')+
 stageProgress(4)+
 `<section class="woodFrame bentoFrame">
  <div class="bentoTop">
   ${docSvg('map_c4','bentoArt')}
   <div>
    <h3>Quy tắc Hộp Cơm 50–25–25</h3>
    <small>Chia khẩu phần đơn giản cho mọi thực khách Đường Phèn</small>
   </div>
  </div>
  <div class="ratioList">
   <div class="ratioItem r50"><b>🥬 50% Rau xanh</b><span>Ăn rau trước giúp lót dạ &amp; làm chậm tăng đường</span></div>
   <div class="ratioItem r25a"><b>🐟 25% Đạm lành mạnh</b><span>Cá hấp gừng, đậu phụ, thịt nạc ít mỡ</span></div>
   <div class="ratioItem r25b"><b>🍠 25% Tinh bột GI thấp</b><span>Gạo lứt, khoai lang, yến mạch nguyên hạt</span></div>
  </div>
 </section>`+
 `<section class="card exchangeCard">
  <b>⚖️ Bảng quy đổi tương đương linh hoạt</b>
  <div class="exRow"><span>🍚 1 chén gạo lứt (70g)</span><b>=</b><span>🍠 1 củ khoai lang vừa</span></div>
  <div class="exRow"><span>🐟 100g cá hấp tươi</span><b>=</b><span>🧈 150g đậu phụ non</span></div>
  <div class="exRow"><span>🍎 1 quả táo vừa</span><b>=</b><span>🍐 1 quả lê nguyên vỏ</span></div>
 </section>`+lowGiHtml+
 `<section class="card">
  <b>🌿 3 Thói quen vàng bảo vệ đường huyết</b>
  <ul class="habitList">
   <li>🥗 <b>Thứ tự ăn thông minh:</b> Ăn rau → đạm cá/đậu → tinh bột sau cùng.</li>
   <li>⏰ <b>Chia bữa đều đặn:</b> 4–6 bữa nhỏ đúng giờ, không bỏ bữa rồi ăn bù.</li>
   <li>🚶 <b>Vận động dịu nhẹ:</b> Đi bộ 15–30 phút sau ăn giúp tiêu hao đường tự nhiên.</li>
  </ul>
 </section>`+
 (l.reward
  ? btn('✓ Đã nhận +50 Cá · Vào Thi 30 Câu →',"openDoc('exam')",'cta')
  : btn('🎁 Hoàn thành 4 chặng · Nhận +50 Cá!','claimLearnReward()','cta'))+
 btn('‹ Về Bản đồ 4 chặng',"openDoc('map')",'line')
}

// 9. Bài Thi Chứng Chỉ 30 Câu (3 chặng × 10 câu)
function docExam(){
 const e=db.exam
 const hasCert=db.certificates.includes('duong_phen')
 if(hasCert){
  return docHead('Bằng Chứng Chỉ Đường Phèn','Đã cấp dấu sáp đỏ trong game','hub')+
  `<section class="woodFrame awardFrame">
   <div class="awardTop">${uiSvg('cert_diabetes','awardCert')}${mascot('doctor',96)}</div>
   <h3>🎉 Chúc mừng Chủ Quán!</h3>
   <p>Bạn đã vượt qua kỳ thi với <b>${e.correct}/30 câu đúng</b> và chính thức sở hữu <b>Chứng chỉ Đường Phèn</b>.</p>
   <div class="awardPerks">
    <span>${ico('bell',16)} +10 Chuông</span>
    <span>🐟 Cá gừng Đường Phèn · Đậu phụ hấp rau xanh</span>
    <span>🩺 Mở khóa VIP Cụ Ông Đường Phèn</span>
   </div>
  </section>`+
  btn('Gặp VIP Cụ Ông Đường Phèn ở Sổ Thực Khách →',"go('customers')",'cta')+
  btn('‹ Về Học viện Bác Sĩ Mèo',"openDoc('hub')",'line')
 }
 const i=e.index,q=questions[i]
 if(!q)return docHub()
 const stage=1+Math.floor(i/10)
 const stageNames=['','Chặng 1/3 · Hiểu bệnh','Chặng 2/3 · Chỉ số GI','Chặng 3/3 · Ứng dụng thực đơn']
 const order=(i*7+1)%2?[1,2]:[2,1]
 return docHead('Thi Chứng Chỉ Đường Phèn',stageNames[stage]+' · Câu '+(i+1)+'/30','map')+
 `<section class="card examMeter">
  <div class="row"><b>${stageNames[stage]}</b><span>Đúng: <b>${e.correct}</b>/${i} · Mốc đỗ 24/30</span></div>
  ${pawProgress(i,30)}
 </section>`+
 (examLast?`<div class="examFeedback">${examLast}</div>`:'')+
 `<section class="woodFrame examCard">
  <div class="examHead">${mascot('doctor',88)}<div class="examQ"><span>Câu ${i+1} / 30</span><h3>${q[0]}</h3></div></div>
  <div class="examOpts">
   ${order.map(j=>btn(q[j],`answer(${i},${j})`,'cta examOpt')).join('')}
  </div>
 </section>`+
 btn('‹ Quay lại ôn tập Bản đồ 4 chặng',"openDoc('map')",'line')
}

function examPage(){openDoc('exam')}

function answer(i,j){
 const e=db.exam
 if(i!==e.index||db.certificates.includes('duong_phen'))return
 const q=questions[i]
 if(j===1){e.correct++;examLast='✓ Chính xác! '+q[1]}
 else{examLast='💡 Đáp án đúng là: '+q[1]}
 e.index++;save()
 if(e.index<30){
  if(route==='doctor'&&docView==='exam')render(true)
  return
 }
 examLast=''
 if(e.correct>=24){
  awardCourse('duong_phen')
 }else{
  toast(e.correct+'/30 · Cần ≥ 24 câu, hãy thử lại nhé!')
  e.index=e.correct=0
 }
 render()
}

// =========================================================================
function ensureCourseExam(id){
 db.courseExams??={}
 db.courseExams[id]??={index:0,correct:0}
 return db.courseExams[id]
}

function docExtraExam(){
 const c=EXTRA_COURSES[activeExtraId]
 const has=db.certificates.includes(c.id),ex=ensureCourseExam(c.id)
 if(!has&&!trackCourse(c).reward)return docExtraCourse()
 if(has){
  const all4=db.certificates.length>=4
  return docHead('Bằng '+c.title,'Đã cấp dấu sáp đỏ trong game','hub')+
  `<section class="woodFrame awardFrame">
   <div class="awardTop">${uiSvg(c.art,'awardCert')}${mascot('doctor',96)}</div>
   <h3>🎉 ${all4?'Đại Sư Dinh Dưỡng (4/4)!':'Chúc mừng Chủ Quán!'}</h3>
   <p>Bạn đã vượt qua kỳ thi với <b>${ex.correct||24}/30 câu đúng</b> và chính thức sở hữu chứng chỉ <b>${c.title}</b>.</p>
   <div class="awardPerks">
    <span>${ico('bell',16)} +10 Chuông</span>
    <span>⭐ ${academyVIP[c.id][1]}</span>
    <div class="lessonPrizes">${academyVIP[c.id][3].map((k,i)=>`<div>${docSvg(academyBoards[c.id].meal[i][0],'prizeFood')}<small>${getDish(k).name}</small></div>`).join('')}</div>
    <span>🏅 ${db.certificates.length}/4 Chứng chỉ</span>
   </div>
  </section>`+
  (ex.last?'<p class="examFeedback">'+ex.last+'</p>':'')+
  btn('Gặp '+academyVIP[c.id][1],"go('customers')",'line')+
  btn('‹ Về Học viện Bác Sĩ Mèo',"openDoc('hub')",'cta')
 }
 const i=ex.index,q=c.qs[i]
 if(!q)return docExtraCourse()
 const stage=1+Math.floor(i/10)
 const order=ex.flip?[1,2]:[2,1]
 return docHead('Thi '+c.title,`Chặng ${stage}/3 · Câu ${i+1}/30`,'course')+
 `<section class="card examMeter">
  <div class="row"><b>Chặng ${stage}/3 · ${c.title}</b><span>Đúng: <b>${ex.correct}</b>/${i} · Mốc đỗ 24/30</span></div>
  ${pawProgress(i,30)}
 </section>`+
 (extraExamLast?`<div class="examFeedback">${extraExamLast}</div>`:'')+
 `<section class="woodFrame examCard">
  <div class="examHead">${mascot('doctor',88)}<div class="examQ"><span>Câu ${i+1} / 30</span><h3>${q[0]}</h3></div></div>
  <div class="examOpts">
   ${order.map(j=>btn(q[j],`answerExtra('${c.id}',${i},${j})`,'cta examOpt')).join('')}
  </div>
 </section>`+
 btn('‹ Quay lại ôn kiến thức',"openExtraCourse('"+c.id+"','course')",'line')
}

function answerExtra(id,i,j){
 const c=EXTRA_COURSES[id],ex=ensureCourseExam(id)
 if(!c||!trackCourse(c).reward||i!==ex.index||db.certificates.includes(id))return
 const q=c.qs[i]
 ex.flip=Math.random()<.5
 if(j===1){ex.correct++;extraExamLast='✓ Chính xác! '+q[1]}
 else{extraExamLast='💡 Đáp án đúng là: '+q[1]}
 extraExamLast+=' · '+q[3]
 if(i===29)ex.last=extraExamLast
 ex.index++;save()
 if(ex.index<30){
  if(route==='doctor'&&docView==='courseExam')render(true)
  return
 }
 extraExamLast=''
 if(ex.correct>=24){
  awardCourse(id)
 }else{
  extraExamLast='Kết quả '+ex.correct+'/30 · Cần 24 câu đúng để đỗ. Câu cuối · '+ex.last
  toast(ex.correct+'/30 · Cần ≥ 24 câu, hãy thử lại nhé!')
  ex.index=ex.correct=0
 }
 render()
}
