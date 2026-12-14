function stage(meal=false){
 const p=person(), n=db.people.length
 return `<section class="stage"><div class="curtain"></div><div class="rug"></div><div class="stars">✦　✧　　 ✦</div><small>‹　Vuốt để đổi thành viên　›</small>
 <div class="cast">${[-1,0,1].map(d=>{
 const id=mod(db.who+d,n),m=db.people[id]
 return btn(icon(m.cat,d?106:160)+`<strong>${esc(m.name)}</strong><small>${meal?(m.meals.length?m.meals.length+' món':'Chưa có món'):d?'':m.age+' tuổi · Sửa hồ sơ'}</small>`,d?'member('+id+')':"go('detail')",d?'wing':'star')
 }).join('')}</div>
 ${btn('‹','moveMember(-1)','round prev')}${btn('›','moveMember(1)','round after')}
 </section>`
}
function member(i){db.who=i;render(true)}
function moveMember(d){member(mod(db.who+d,db.people.length))}
function family(){
 const p=person()
 return head('Hồ sơ gia đình',btn('＋ Thêm','addMember()','chip'))+stage()+
 `<div class="stats">${[['Cân nặng',p.weight+' kg'],['Chiều cao',p.height+' cm'],['BMI',(p.weight/(p.height/100)**2).toFixed(1)]].map(([s,v])=>`<div><small>${s}</small>${v}</div>`).join('')}</div>`+
 panel(`<h3>Thông tin hiện tại · ${esc(p.name)}</h3><p>🩺　Bệnh nền · ${esc(p.condition)}</p><p>🌾　Dị ứng · ${esc(p.avoid)}</p><p>🍚　${esc(p.diet)}</p>`+
 ['Ngọt thịt','Chua thanh'].map((s,i)=>row(s,`<meter max="100" value="${i?100-p.taste:p.taste}"></meter><b>${i?100-p.taste:p.taste}%</b>`)).join(''))+
 next('Chỉnh sửa hồ sơ & chỉ số','detail')+link('Bài học cùng Bác sĩ Mèo','lesson','line')
}
const fields=[['⚖️','Chỉ số cơ thể',['name','age','weight','height']],['🌏','Vùng miền & chế độ',['diet']],['🩺','Bệnh nền',['condition']],['🌾','Dị ứng & kiêng',['avoid']],['🥕','Khẩu vị',['taste']]]
const labels={name:'Tên',age:'Tuổi',weight:'Cân nặng (kg)',height:'Chiều cao (cm)',diet:'Vùng miền và chế độ ăn',condition:'Bệnh nền',avoid:'Dị ứng và kiêng',taste:'Vị ngọt thịt (%)'}
function detail(){
 return head('Chi tiết · '+esc(person().name),'','family')+`<div class="profile"><div><div class="plinth">${icon(person().cat,158)}</div>${btn('Đổi ngoại hình','looks()','chip')}</div><div>${fields.map(([i,t],j)=>btn(i+'　'+t+'　›','edit('+j+')','card')).join('')}</div></div>`+next('Bữa hôm nay','today')
}
function looks(){show('Đổi ngoại hình','<div class="grid">'+Object.keys(cats).map(k=>btn(icon(k,96),`person().cat='${k}';render()`,k===person().cat?'selected':'')).join('')+'</div>')}
function addMember(){edit(-1)}
function edit(j){
 let p=j<0?{name:'',age:25,weight:55,height:165}:person()
 show(j<0?'Thêm thành viên':fields[j][1],`<form id="edit">${fields[Math.max(j,0)][2].map(k=>`<label>${labels[k]}<input name="${k}" required ${typeof p[k]==='number'?`type="number" step="any" min="${k==='taste'?0:1}" max="${k==='taste'?100:500}"`:'maxlength="50"'} value="${esc(p[k])}"></label>`).join('')}<button class="cta">Lưu hồ sơ</button></form>`)
 $('edit').onsubmit=e=>{
 e.preventDefault()
 for(let [k,v] of new FormData(e.target))p[k]=typeof p[k]==='number'?+v:v.trim()
 if(!p.name)return toast('Hãy nhập tên')
 if(j<0){db.people.push({...defaults.people[2],...p,cat:'sister',meals:[]});db.who=db.people.length-1}
 render();toast('Đã lưu hồ sơ')
 }
}
function today(){
 const p=person(),cost=p.meals.reduce((a,i)=>a+meals[i][1],0)
 return head('Bữa hôm nay',btn('＋',"go('dishes')",'round'))+row(new Date().toLocaleDateString('vi-VN',{weekday:'long',day:'numeric',month:'numeric'}),`<b>${cost}k · ${p.meals.length} món</b>`)+stage(true)+
 (p.meals.map((i,j)=>panel(`<div class="meal">${food(8+i,66)}<div><b>${meals[i][0]}</b><small>${meals[i][2]} phút　·　~${meals[i][1]}k/phần</small></div>${btn('×',`person().meals.splice(${j},1);render(true)`,'round')}</div>`)).join('')||note('Chưa có món cho '+esc(p.name)+'. Cùng chọn món nhé!'))+
 (p.meals.length?btn('Tổng hợp nguyên liệu · '+p.meals.length+' món','summary()','cta'):'')+next('Chọn thêm món','dishes')
}
function summary(){show('Danh sách đi chợ',[...new Set(person().meals.flatMap(i=>meals[i][3].split(', ')))].map(x=>`<label class="check"><input type="checkbox"> ${x}</label>`).join('')+next('Mở tủ lạnh','fridge'))}
