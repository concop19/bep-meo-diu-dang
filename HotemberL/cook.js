
const art=(id,w=68)=>ingSvg(id,w)
const label=id=>items[id].name+' · '+grams(id)+' g'
function lot(id){
 const x=items[id],free=fridgeFree(),nxt=nextFridgeTier()
 const needUp=free<500
 show(label(id),art(id,105)+`<small style="text-align:center;margin-bottom:6px">Tủ lạnh còn trống: <b>${free.toLocaleString('vi-VN')} g</b> / ${fridgeCap().toLocaleString('vi-VN')} g</small>`+
 [500,1000].map(n=>{
  const over=fridgeUsed()+n>fridgeCap()
  return btn((over?'🔒 Hết chỗ · ':'＋ ')+n+' g · '+(x.price?x.price*n/500+' Cá':'Vườn nhà miễn phí'),`buy('${id}',${n})`,over?'line':'cta')
 }).join('')+
 (needUp&&nxt?btn(`Nâng cấp ${nxt.name} (${nxt.cap/1000}kg) →`,'openFridgeUpgrade()','cta'):'')+
 (grams(id)>0&&grams(id)<50&&x.price?btn('Cho mèo ăn phần lẻ',`earnXP(5);db.fridgeGrams['${id}']=0;render()`,'line'):''))
}
function buy(id,n){
 if(fridgeUsed()+n>fridgeCap()){toast(`Tủ lạnh đầy (còn trống ${fridgeFree().toLocaleString('vi-VN')} g)! Nâng cấp Tủ lạnh ở Cửa hàng nhé.`);return}
 if(pay(items[id].price*n/500)){gain(id,n);render(true);toast(label(id))}
}
function stock(ids){return '<div class="grid">'+ids.map(k=>btn(art(k)+items[k].name+'<small>'+grams(k)+' g · '+(items[k].price||'Miễn phí')+(items[k].price?' Cá':'')+'</small>',`lot('${k}')`)).join('')+'</div>'}
const categories=[...new Set(Object.values(items).map(x=>x.category))]
let catFilter='',query=''
function listing(){
 return stock(Object.keys(items).filter(k=>(!catFilter||catFilter===items[k].category)&&items[k].name.toLowerCase().includes(query.toLowerCase())))
}
function market(){
 return head('Chợ mua sỉ')+uiSvg('market_stall','marketBanner')+fridgeCapBar()+row(wallet(),link('Mở tủ','fridge','chip'))+`<input placeholder="Tìm trong ${Object.keys(items).length} nguyên liệu" value="${esc(query)}" oninput="query=this.value;$('list').innerHTML=listing()"><select onchange="catFilter=this.value;render()"><option value="">Tất cả · Giá / 500 g</option>${categories.map(n=>'<option '+(n===catFilter?'selected':'')+'>'+n+'</option>').join('')}</select><div id="list">${listing()}</div>`
}
const required=o=>Object.entries(getDish(o.recipe).req)
function cook(){
 const o=current(),d=getDish(o.recipe),g=guest(o.guest)
 const title=head(d.name,'','orders')+note(g.name+' · '+tastes(g),g.id)
 const missing=required(o).filter(([k,n])=>grams(k)<n)
 if(missing.length)return title+panel('Mua thêm nguyên liệu để nấu')+missing.map(([id,n])=>btn(label(id)+' / '+n+' g ＋',`lot('${id}')`,'cta')).join('')+next('Đi chợ','market')+rescue()
 if(!o.prep)o.prep={cut:[],lines:[],taste:[0,0,0,0],stage:1,dropped:false,waterUsed:0}
 const p=o.prep
 if(p.stage===2)return potStage(o,g,d)
 return title+'<h3>1 / 2　Sơ chế nguyên liệu</h3>'+required(o).map(([k,n],i)=>panel(`${row('<b>'+items[k].name+' · '+grams(k)+' g</b>','Mục tiêu '+n+' ± 20 g')}${sliceBoard(k,i,p.cut[i],grams(k),n)}`)).join('')+btn('Đưa vào nồi','putInPot()','cta')+
 (db.recipes[o.recipe].stars>=3?btn('★ Nấu tự động','serve(true)','cta'):'')
}
function season(i,d){const t=current().prep.taste;t[i]=Math.max(0,Math.min(5,+(t[i]+d).toFixed(1)));render(true)}
function serve(auto=false){
 const o=current(),p=o.prep,g=guest(o.guest),a=required(o)
 if(!p||(auto?db.recipes[o.recipe].stars<3:p.stage!==2))return
 if(auto){p.cut=a.map(x=>x[1]);p.taste=g.taste.slice()}
 if(a.some(([k],i)=>grams(k)<p.cut[i]))return render()
 const delta=Math.max(...a.map(([,n],i)=>Math.abs(p.cut[i]-n)))
 const diff=Math.max(...g.taste.map((n,i)=>Math.abs(n-p.taste[i])))
 const grade=delta<=10+2*db.cat.skills[2]&&diff<=perfectTol()?2:delta<=20&&diff<=1?1:0
 a.forEach(([k],i)=>gain(k,-p.cut[i]))
 const h=resolveOrder(queue().indexOf(o),grade)
 go(o.place?'hall':'orders')
 const sh=ensureShift(),shiftDone=sh.active&&sh.served>=sh.maxGuests&&!hallOrders().length
 show(['Chưa đạt','Đạt chuẩn','Hoàn hảo'][grade],`<div class="serveHero">${icon(g.id,96)}${dishImg(o.recipe,76,'serveDish')}</div>`+tasteChart(g.taste,p.taste,perfectTol())+panel(grade?`+${h.fish} Cá　+${10*grade} EXP　+${grade} ♥　+${h.bell} 🔔　+${h.ticket} 🎟${sh.active&&sh.rush?' · ✨ +20% Giờ Đông Khách':''}`:h.left?'Khách đã rời quầy.':'Còn một cơ hội. Hãy chỉnh lượng và vị cho đúng.')+(shiftDone?btn('Xem Tổng kết Ca','endRealShift()','cta'):btn('Về quầy','closeSheet()','cta')))
 if(db.settings.sound&&window.AudioContext){const ctx=new AudioContext(),a=ctx.createOscillator(),v=ctx.createGain();a.frequency.value=grade?660:220;v.gain.value=.06;a.connect(v).connect(ctx.destination);a.start();a.stop(ctx.currentTime+.16);a.onended=()=>ctx.close()}
}

function rescue(){
 return db.currencies.fish<85?btn('Ứng 100 Cá · Trả dần bằng tiền món','advance()','line'):''
}
function advance(){
 if(db.currencies.fish>=85)return
 db.advance=(db.advance||0)+100
 db.currencies.fish+=100;render()
}
