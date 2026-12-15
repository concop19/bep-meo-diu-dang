// =========================================================================
// Character Dialogue System (Bilingual VI / EN)
// Covers: Regular Guests, Culinary VIPs, 4 Medical VIPs, Bond Lv 1-5,
// Over-seasoning Feedback, and Dynamic Chef Cat Bubbles on Home & Hall.
// =========================================================================

const MEDICAL_ORDER_LINES={
 duong_phen:[
  ['Bác giữ đường huyết ổn định nên chọn {dish} thanh nhẹ nhé.','Keeping blood sugar steady today — {dish} sounds lovely.'],
  ['Cho bác phần {dish} ít ngọt thôi nha đầu bếp mèo!','One {dish}, light on sweetness please, Chef Cat!']
 ],
 gout:[
  ['Bác kiêng đạm cao, nhờ quán làm giùm {dish} dịu nhẹ nhé.','Watching purines today — please prepare a gentle {dish}.'],
  ['Hôm nay khớp êm rồi, thèm {dish} thanh mát của quán quá!','Joints feel good today — craving your light {dish}!']
 ],
 huyet_ap:[
  ['Bác ăn nhạt giữ huyết áp, cho bác {dish} ít muối nha.','Keeping sodium low for blood pressure — light-salt {dish} please.'],
  ['Mùi thảo mộc thơm quá, làm cho bác phần {dish} nhé!','Those herbs smell soothing — one {dish} for me!']
 ],
 tim_mach:[
  ['Bà thích món tốt cho tim mạch, cho bà {dish} ấm bụng nha.','Heart-healthy and cozy — one {dish} please, dear.'],
  ['Hôm nay trời dịu, bà gọi {dish} ít dầu mỡ nhé cháu.','Such a gentle day — a light {dish} for grandma please.']
 ]
}

function guestDialogue(g,ctx='order',extra={}){
 if(!g)return ''
 const dName=extra.dish?extra.dish.name:tr('món này','this dish')
 const b=bond(g.id)
 const pick=(arr)=>{
  const item=arr[(g.name.length+b+(extra.seed||0))%arr.length]
  return tr(item[0],item[1]).replaceAll('{dish}',dName)
 }

 if(ctx==='order'){
  if(g.course&&MEDICAL_ORDER_LINES[g.course])return pick(MEDICAL_ORDER_LINES[g.course])
  if(g.vip){
   return pick([
    ['Nghe danh bếp mèo đã lâu, cho ta thưởng thức {dish} nhé!','Heard great things about your diner — {dish}, please!'],
    ['Hôm nay ta muốn thử tay nghề đầu bếp qua món {dish}.','Let us taste your culinary craft with {dish} today.']
   ])
  }
  if(b>=4){
   return pick([
    ['Khách quen ghé đây! Cho mình {dish} như mọi khi nha~','Your regular is back! The usual {dish}, please~'],
    ['Nhớ vị {dish} của quán quá, làm giúp mình một phần nhé!','Missed your {dish} so much — one serving, please!']
   ])
  }
  return pick([
   ['Cho mình một phần {dish} nóng hổi nhé!','One piping hot {dish}, please!'],
   ['Hôm nay mình thèm {dish} quá, nhờ bếp mèo nha!','Really craving {dish} today, Chef Cat!'],
   ['Quán thơm phức luôn! Cho mình gọi {dish} nhé.','Smells amazing in here! I will have {dish}.']
  ])
 }

 if(ctx==='strike1'){
  return pick([
   ['Hương vị hơi lệch nhẹ một chút, bếp chỉnh lại giúp mình nhé!','A tiny bit off my taste — could you adjust it once more?'],
   ['Mình vẫn kiên nhẫn chờ nè, nêm lại xíu là chuẩn ngay!','Still happy to wait — just one quick tweak!']
  ])
 }

 if(ctx==='serve_2'){
  if(g.vip){
   return pick([
    ['Tuyệt tác! {dish} đạt chuẩn hoàn hảo, xứng đáng tiền tip hậu hĩnh!','A masterpiece! {dish} is perfection — well worth a generous tip!'],
    ['Hương vị tinh tế quá! Quán mèo thật sự có tài!','Exquisite balance! This cat kitchen is truly gifted!']
   ])
  }
  return pick([
   ['Ngon xuất sắc luôn! {dish} đậm đà vừa miệng lắm!','Purr-fect! {dish} hits every flavor note!'],
   ['Chuẩn không cần chỉnh! Chắc chắn mình sẽ quay lại!','Spot-on delicious! Definitely coming back!']
  ])
 }

 if(ctx==='serve_1'){
  return pick([
   ['{dish} khá vừa miệng rồi, cảm ơn đầu bếp mèo nhé!','{dish} is quite tasty — thank you, Chef Cat!'],
   ['Ấm bụng lắm! Lần sau nêm thêm chút nữa là 10 điểm luôn.','Cozy and nice! Just a hair closer next time for 5 stars.']
  ])
 }

 if(ctx==='serve_0'){
  const over=extra.over||[]
  if(over.length){
   const joined=over.join(', ')
   return tr(`Ui, hơi quá ${joined} rồi bếp ơi! Chỉnh nhẹ tay lại nhé!`,`Whoa, a bit too ${joined}! Go lighter next try!`)
  }
  if(extra.left){
   return pick([
    ['Tiếc quá, hôm nay vị chưa hợp rồi… Hẹn quán dịp khác nhé!','Sorry, not quite my taste today… See you another time!'],
    ['Mình xin phép đi trước nha, chúc bếp đông khách!','I will head out for now — wish the kitchen good luck!']
   ])
  }
  return pick([
   ['Lượng cắt hoặc gia vị hơi lệch rồi, thử lại lần nữa nha!','Portion or seasoning was a bit off — give it another go!'],
   ['Chưa đúng vị mình thích lắm, bếp kiểm tra lại chút nhé!','Not quite there yet — check the balance and try again!']
  ])
 }

 return ''
}

function chefDialogue(ctx='home'){
 const sh=ensureShift(),w=currentWeather(),bt=beautyTier()
 const q=queue().filter(Boolean)
 const missingOrder=q.find(o=>Object.entries(getDish(o.recipe).req).some(([k,n])=>grams(k)<n))
 const gh=typeof activeGoldenSlot==='function'?activeGoldenSlot():null
 const ghUnclaimed=gh&&(db.voucherClaimed?.[gh.id]!==dayNo())

 if(sh.active&&sh.served>=sh.maxGuests&&!hallOrders().length){
  return tr(`Ca #${sh.number} đã phục vụ đủ ${sh.served} khách! Bấm Tổng kết Ca để nhận báo cáo doanh thu nha!`,`Shift #${sh.number} complete (${sh.served} guests)! Open Shift Summary to review your earnings!`)
 }
 if(sh.active&&sh.rush){
  return tr('✨ Đang giờ ăn đông khách! Toàn bộ món phục vụ được +20% Tip Cá đó!','✨ Rush Hour is live! Every served dish earns +20% bonus Fish Tips!')
 }
 if(missingOrder){
  const d=getDish(missingOrder.recipe)
  return tr(`Tủ lạnh đang thiếu nguyên liệu cho món ${d.name} rồi! Ghé Chợ Mua Sỉ hoặc Đi Chợ 3D nhé!`,`Fridge is short on ingredients for ${d.name}! Head to the Wholesale Market or 3D River!`)
 }
 if(ghUnclaimed){
  return tr(`🎟 Đang mở Khung Giờ Vàng (${gh.nameVi})! Vào Bản tin để săn mã ${gh.descVi} nha!`,`🎟 Golden Hour (${gh.nameEn}) is live! Visit Daily News to claim ${gh.descEn}!`)
 }
 if(tips()>=3){
  return tr(`Hũ Tip đã tích được +${tips()*6} Cá rồi kìa, chạm để thu hoạch thôi!`,`The Tip Jar has +${tips()*6} Fish waiting — tap to collect!`)
 }
 if(ctx==='hall'){
  return tr(`Sảnh hạng ${bt.name} (${bt.score} điểm) · ${Math.round(bt.tipChance*100)}% cơ hội khách bo thêm Tip!`,`Hall tier ${bt.name} (${bt.score} pts) · ${Math.round(bt.tipChance*100)}% extra Tip chance!`)
 }
 return tr(w.tip,`${w.icon} ${w.name} (${w.temp}) — Ready to cook cozy dishes!`)
}
