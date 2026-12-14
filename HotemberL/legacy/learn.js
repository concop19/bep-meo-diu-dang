const facts=[
 ['🔑','Vai trò insulin','Insulin giúp glucose từ máu đi vào tế bào để cung cấp năng lượng.'],
 ['🩸','Đường huyết tăng','Khi thiếu insulin hoặc cơ thể sử dụng insulin kém hiệu quả, glucose có thể tích tụ trong máu.'],
 ['🫀','Biến chứng','Đường huyết cao kéo dài có thể ảnh hưởng đến tim, thận và thị lực.']
]
const sources=`<p class="sources">Đọc thêm · <a href="https://www.cdc.gov/diabetes/about/" target="_blank" rel="noopener">CDC</a>　<a href="https://www.diabetes.org.uk/living-with-diabetes/eating/carbohydrates-and-diabetes/glycaemic-index-and-diabetes" target="_blank" rel="noopener">Diabetes UK</a></p>`
const teach=(msg)=>note(msg,'doctor')
let player,sec=0,giTab=0,basket=[],gender=1,height=160,weight=54,work=1
function lesson(){
 return head('Đái tháo đường')+`<h3>Bài học cùng Bác sĩ Mèo</h3><section class="board"><small>Trình chiếu minh họa · 3 phần</small>${mascot('doctor',154)}<div id="slide"></div>${row(btn('▶','playSlides()','round play'),'<input type="range" min="0" max="30" id="seek" oninput="sec=+this.value;paintLesson()"><b id="clock"></b>')}</section>`+panel('<h3>Tóm tắt bài học</h3>'+facts.map(x=>'<p>'+x[0]+'　'+x[1]+'</p>').join('')+sources)+next('Xem hành trình','map')
}
function paintLesson(){
 const f=facts[Math.min(2,Math.floor(sec/10))]
 $('slide').innerHTML='<h3>'+f[0]+' '+f[1]+'</h3>'+f[2]
 $('seek').value=sec;$('clock').textContent=sec+'/30s'
}
function playSlides(){
 const b=document.querySelector('.play')
 if(b.textContent==='Ⅱ'){clearInterval(player);b.textContent='▶';return}
 if(sec===30)sec=0
 b.textContent='Ⅱ';paintLesson();player=setInterval(()=>{sec++;paintLesson();if(sec===30)playSlides()},1000)
}
const tasks=[['🔍','Hiểu bệnh','cause'],['⚖️','Con số mục tiêu','target'],['🥗','Chọn món','gi'],['🍱','Thực đơn & lối sống','finish']]
function map(){
 return head('Hành trình Đường Phèn','','lesson')+teach(db.reward?'Hoàn thành cả 4 chặng! Đã nhận 50 cá.':`Đã xong ${db.done.length}/4 chặng. Hoàn thành để nhận 50 cá!`)+`<div class="path">${tasks.map(([i,t,p],j)=>link(`<span>${i}</span><small>Chặng ${j+1}</small><b>${t}</b><small>${db.done.includes(j)?'✓ Đã xong':'Khám phá →'}</small>`,p,'card')).join('')}</div>`+next('Quay lại bếp','home')+sources
}
function pass(i,p){
 if(!db.done.includes(i))db.done.push(i)
 if(db.done.length===4&&!db.reward){db.fish+=50;db.reward=true;toast('Hoàn thành · +50 cá')}
 go(p)
}
function chapter(i,t){
 return head('Góc kiến thức','','map')+row(`<b>Chặng ${i}/4 · ${t}</b>`,link('Bản đồ','map','chip'))+`<progress value="${i}" max="4"></progress>`
}
function cause(){
 return chapter(1,'Hiểu bệnh')+`<section class="board"><h2>Quá trình ảnh hưởng</h2><div class="grid">${facts.map(([i,t],j)=>btn(`<span>${i}</span>${t}`,'step='+j+';render()',j===step?'selected':'')).join('')}</div></section>`+
 teach('<b>'+facts[step][1]+'</b><p>'+facts[step][2]+'</p>')+sources+btn(step<2?'Tiếp theo　→':'Chặng tiếp　→',step<2?'step++;render()':"pass(0,'target')",'cta')
}
function target(){
 return chapter(2,'Con số mục tiêu')+teach('Kéo thanh trượt để thử các thông số mẫu.')+
 panel(`<div class="two">${['Nam','Nữ'].map((t,i)=>btn(t,'gender='+i+';render(true)',gender===i?'selected':'')).join('')}</div>
 <label>Chiều cao <b id="cm"></b><input type="range" min="120" max="210" value="${height}" oninput="height=+this.value;calc()"></label>
 <label>Cân nặng <b id="kg"></b><input type="range" min="30" max="160" value="${weight}" oninput="weight=+this.value;calc()"></label>
 <h3>Mức hoạt động</h3><div class="two">${['Nghỉ ngơi','Nhẹ','Trung bình','Nặng'].map((t,i)=>btn(t,'work='+i+';render(true)',work===i?'selected':'')).join('')}</div><h3 id="result"></h3><small>Phép tính minh họa theo mẫu giao diện, không dùng để đặt mục tiêu dinh dưỡng cá nhân.</small>`)+btn('Chặng tiếp　→',"pass(1,'gi')",'cta')
}
function calc(){
 $('cm').textContent=height+' cm';$('kg').textContent=weight+' kg'
 $('result').textContent='BMI '+(weight/(height/100)**2).toFixed(1)+'　·　'+weight*[25,30,35,40][work]+' kcal mẫu'
}
function gi(){
 return chapter(3,'Chỉ số GI')+teach('GI mô tả tốc độ thực phẩm chứa carbohydrate làm tăng đường huyết.')+
 `<section class="board"><h3>Hai đường cong minh họa</h3><svg viewBox="0 0 300 150"><path d="M12 10V135H290" fill="none" stroke="#936a47"/><path d="M12 130Q45 -75 105 70T285 128" fill="none" stroke="#c85139" stroke-width="4"/><path d="M12 130Q95 44 165 93T285 128" fill="none" stroke="#50846a" stroke-width="4"/></svg>${row('<b style="color:#ad392e">GI cao ≥ 70</b>','<b style="color:#37725b">GI thấp ≤ 55</b>')}</section>`+panel('GI chỉ là một yếu tố. Khẩu phần và cách chế biến cũng quan trọng.')+sources+next('Tôi đã hiểu','groups')
}
const giNames=['Thấp','Vừa','Cao']
function groups(){
 return chapter(3,'Phân loại GI')+`<section class="board"><div class="grid">${giNames.map((n,i)=>btn(n+'<small>'+['≤ 55','56–69','≥ 70'][i]+'</small>','giTab='+i+';render()',i===giTab?'selected':'')).join('')}</div><div class="two">${[['🍎 Táo','🍐 Lê','🍓 Dâu tây','🫘 Đậu'],['🍍 Dứa','🎃 Bí đỏ','🍈 Dưa lưới','🍚 Gạo basmati'],['🍞 Bánh mì trắng','🍩 Bánh vòng','🥔 Khoai tây nướng','🍬 Kẹo']][giTab].map(x=>panel(x)).join('')}</div></section>`+teach('Bấm từng nhóm để xem khoảng GI. Các điểm số trong trò chơi là dữ liệu minh họa.')+sources+next('Chơi thử thách','quiz')+link('‹ Xem lại biểu đồ','gi','line')
}
const questions=[['Bông cải',15,12],['Khoai lang',44,13],['Bánh mì',100,14],['Gạo lứt',50,15],['Nước ngọt',85,'🥤'],['Mật ong',98,'🍯']]
function quiz(){
 const score=basket.filter(v=>v.right).length*10
 const full=basket.length===5
 return chapter(3,'Đi chợ')+row('<b>Điểm '+score+' / 50</b>','Lượt '+basket.length+' / 5')+
 teach('Chọn một thẻ, rồi cho vào giỏ nếu điểm GI mẫu ≤ 55. Đạt 40 điểm để qua chặng.')+
 `<div class="grid">${questions.map(([n,v,i],j)=>{
 const answer=basket.find(x=>x.i===j)
 return btn((typeof i==='number'?food(i,66):'<span>'+i+'</span>')+n+'<small>'+(answer?(answer.right?'✓ Chính xác':'× Xem lại'):'GI mẫu '+v)+'</small>','buyQuiz('+j+')',answer?'answered':'')
 }).join('')}</div>`+panel('🧺　'+(basket.filter(x=>x.add).map(x=>questions[x.i][0]).join(', ')||'Giỏ trống')+'<progress value="'+score+'" max="50"></progress>')+
 btn(full&&score<40?'Thử lại':'Hoàn thành thử thách',full?(score>=40?"pass(2,'finish')":"basket=[];render()"):"toast('Hãy hoàn thành 5 lượt')",'cta')+btn('Chơi lại','basket=[];render()','line')
}
function buyQuiz(i){
 if(basket.length===5||basket.some(x=>x.i===i))return
 show(questions[i][0],'<p>GI mẫu · '+questions[i][1]+'</p>'+btn('＋ Cho vào giỏ','answerQuiz('+i+',true)','cta')+btn('Để lại trên kệ','answerQuiz('+i+',false)','line'))
}
function answerQuiz(i,add){
 const right=add===(questions[i][1]<=55)
 basket.push({i,add,right});render(true);toast(right?'Đúng rồi! +10 điểm':'Hãy so sánh điểm mẫu với 55 nhé.')
}
function finish(){
 return chapter(4,'Thực đơn & lối sống')+teach('Cùng lên kế hoạch cho một ngày của bạn nhé!')+panel(['Lên thực đơn trong ngày','Chuẩn bị danh sách đi chợ','Dành thời gian nghỉ ngơi'].map(x=>`<label class="check"><input type="checkbox"> ${x}</label>`).join(''))+btn('Hoàn tất chặng',"pass(3,'map')",'cta')+link('Xem bữa hôm nay','today','line')
}
