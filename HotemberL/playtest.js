
// Monday 00:00 in Vietnam. Keep each dish's best result even after the 80-review log rolls over.
function reviewWeek(time=Date.now()){
 const day=86400000,local=new Date(time+7*3600000)
 return new Date(local.getTime()-((local.getUTCDay()+6)%7)*day).toISOString().slice(0,10)
}
function weeklyDishes(){
 const week=reviewWeek()
 if(db.weekly?.week!==week){
  db.weekly={week,best:{}}
  for(const h of db.history||[])if(h.grade&&h.at&&reviewWeek(h.at)===week)
   db.weekly.best[h.recipe]=Math.max(db.weekly.best[h.recipe]||0,h.grade)
 }
 return db.weekly
}
function weeklyPanel(){
 const {week,best}=weeklyDishes(),grades=Object.values(best)
 return panel(`<b>${tr('Tuần từ','Week of')} ${week} · ${tr('Trên máy này','On this device')}</b>
 <small>${grades.length} ${tr('món khác nhau đạt chuẩn','distinct dishes served')} · ${grades.filter(n=>n===2).length} ${tr('hoàn hảo','perfect')}</small>`+
 btn(tr('Xem món đã tính','View counted dishes'),'viewWeeklyDishes()','chip'))
}
function viewWeeklyDishes(){
 const keys=Object.entries(weeklyDishes().best).sort((a,b)=>b[1]-a[1])
 show(tr('Món trong tuần','Dishes this week'),panel(tr('Mỗi món tính một lần, giữ kết quả cao nhất. Tuần mới bắt đầu lúc 0 giờ thứ Hai, giờ Việt Nam.','Best result per dish. Resets Monday at midnight in Vietnam.'))+
 keys.map(([k,n])=>row(esc(getDish(k)?.name||k),n===2?'★★':'★')).join(''))
}
function reviewSession(){
 const test=db.playtest
 return test?.shifts.length<5?test:null
}
function logDishResult(o,grade){
 if(grade){
  const {best}=weeklyDishes()
  best[o.recipe]=Math.max(best[o.recipe]||0,grade)
 }
 const sh=ensureShift()
 if(!sh.active||!reviewSession())return
 ;(sh.attempts??=[]).push([o.recipe,grade,Math.max(0,sh.elapsed-(o.startedAt??sh.elapsed)),Number(o.group)])
}
function logTestShift(sh){
 const test=reviewSession()
 if(!test||!sh.served)return
 test.shifts.push({served:sh.served,seconds:sh.elapsed,party:sh.partySize,bonus:sh.bonus||0,
  assist:!!sh.help,missed:sh.shown-sh.served,express:sh.express||0,attempts:sh.attempts||[]})
}
function openTestInfo(){
 if(db.playtest){
  const count=db.playtest.shifts.length
  return show(tr('Chơi thử','Playtest'),panel(`${count}/5 ${tr('ca có phục vụ','completed shifts')}`)+
   btn(tr('Tải kết quả JSON','Download JSON'),'downloadTest()','cta')+
   btn(tr('Dừng và xóa số liệu thử','Stop and erase test data'),'eraseTest()','line'))
 }
 show(tr('Chơi thử 5 ca','Five-shift playtest'),
  panel(tr('Tùy chọn. Chỉ lưu trên máy này. Ghi thời gian nấu, mã món, kết quả, đoàn, mua bù và trợ giúp trong 5 ca có phục vụ. Không ghi tên, không tự gửi. Có thể dừng và xóa trong Cài đặt.','Optional, stored on this device. Records dish IDs, cooking times, results, parties, restocks and assistance for five shifts with sales. No names or automatic upload. Stop and erase in Settings.'))+
 (ensureShift().active?panel(tr('Bắt đầu giữa hai ca.','Start between shifts.')):btn(tr('Đồng ý tham gia','Join playtest'),'beginTest()','cta')))
}
function beginTest(){
 if(db.playtest||ensureShift().active)return
 db.playtest={version:'S1',id:crypto.randomUUID(),shifts:[]}
 save();closeSheet();go('home')
}
function eraseTest(){
 if(!confirm(tr('Xóa số liệu chơi thử trên máy này?','Erase local playtest data?')))return
 delete db.playtest;delete ensureShift().attempts;save();render(true)
}
function downloadTest(){
 if(!db.playtest)return
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(db.playtest)],{type:'application/json'}))
 a.download='bep-meo-'+db.playtest.id+'.json'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}

