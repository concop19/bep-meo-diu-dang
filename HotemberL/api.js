// =========================================================================
// GameApiService (Offline LocalStorage + Cloudflare Workers/D1 Bridge),
// Live Daily News Loader, PWA Service Worker Registration, & Top-Up Store.
// =========================================================================

let liveDailyFeed=null
const TOPUP_PACKS=[
 {id:'starter',bells:15,tickets:2,vnd:29000,usd:'$1.99',tagVi:'Tân thủ · Hot',tagEn:'Starter · Hot',nameVi:'Gói Bếp Ấm Khởi Đầu',nameEn:'Cozy Starter Pack'},
 {id:'bell_50',bells:50,tickets:1,vnd:79000,usd:'$4.99',tagVi:'Phổ biến',tagEn:'Popular',nameVi:'Túi 50 Chuông Vàng',nameEn:'Pouch of 50 Bells'},
 {id:'bell_120',bells:120,tickets:3,vnd:169000,usd:'$9.99',tagVi:'Tiết kiệm +20%',tagEn:'Save +20%',nameVi:'Rương 120 Chuông',nameEn:'Chest of 120 Bells'},
 {id:'bell_300',bells:300,tickets:8,vnd:389000,usd:'$19.99',tagVi:'Siêu hời +35%',tagEn:'Best Value +35%',nameVi:'Kho Báu Hoàng Gia',nameEn:'Royal Bell Vault'}
]

const DEFAULT_API_URL='https://bep-meo-api.mqnyle.workers.dev'
const PAYMENTS_FROZEN=true

const GameApiService={
 baseUrl(){
  const custom=(db?.settings?.apiUrl||'').trim().replace(/\/+$/,'')
  if(custom)return custom
  return location.protocol==='file:'?'':DEFAULT_API_URL
 },
 token(){return db?.player?.token||''},
 async req(path,opts={}){
  const base=this.baseUrl()
  if(!base)return null
  const headers={'Content-Type':'application/json',...(this.token()?{'Authorization':'Bearer '+this.token()}:{}),...(opts.headers||{})}
  const res=await fetch(base+path,{...opts,headers})
  const data=await res.json().catch(()=>null)
  if(!res.ok)throw new Error(data?.error?.message||('HTTP '+res.status))
  return data
 },
 async ensureAuth(){
  if(!this.baseUrl())return null
  if(this.token())return this.token()
  const devId=String(db?.player?.id||('dev_'+Date.now().toString(36))).replace(/[^a-zA-Z0-9_-]/g,'').padEnd(10,'0').slice(0,64)
  const r=await this.req('/api/auth/guest',{method:'POST',body:JSON.stringify({displayName:db?.player?.name||'Chủ quán',deviceId:devId})})
  if(r?.token){db.player.token=r.token;save()}
  return r?.token||null
 },
 async syncSave(){
  if(!this.baseUrl())return {mode:'local'}
  try{
   await this.ensureAuth()
   return await this.req('/api/save',{method:'PUT',body:JSON.stringify({save:db})})
  }catch{return {mode:'offline_fallback'}}
 },
 async trackEvent(event,payload={}){
  if(!this.baseUrl())return
  try{await this.req('/api/analytics/event',{method:'POST',body:JSON.stringify({event,payload,at:Date.now()})})}catch{}
 },
 async fetchDailyFeed(){
  if(location.protocol==='file:')return null
  try{
   const res=await fetch('./daily_feed.json?t='+Math.floor(Date.now()/3600000))
   if(res.ok){liveDailyFeed=await res.json();return liveDailyFeed}
  }catch{}
  return null
 },
 async createPayment(packId,provider){
  if(PAYMENTS_FROZEN)return {frozen:true,provider,packId}
  if(this.baseUrl()){
   try{
    await this.ensureAuth()
    const endpoint=provider==='vietqr'?'/api/payments/vietqr/create':'/api/payments/paypal/create'
    return await this.req(endpoint,{method:'POST',body:JSON.stringify({packId,playerId:db.player.id})})
   }catch(e){
    return {sandbox:true,fallbackReason:e.message,orderId:'SANDBOX_'+Date.now().toString(36).toUpperCase(),provider,packId}
   }
  }
  return {sandbox:true,orderId:'SANDBOX_'+Date.now().toString(36).toUpperCase(),provider,packId}
 },
 init(){
  if(location.protocol!=='file:'&&'serviceWorker' in navigator){
   navigator.serviceWorker.register('./sw.js').catch(()=>{})
  }
  this.fetchDailyFeed()
 }
}

function topup(){
 const en=isEn()
 const provider=en?'paypal':'vietqr'
 const provName=en?'PayPal / Card (International)':'VietQR (Chuyển khoản 3 giây · PayOS/SePay)'
 const statusLine=PAYMENTS_FROZEN
  ?tr('🧊 Đang tạm đóng băng nạp tiền (Chờ kiểm tra luồng game)','🧊 Top-Up Frozen (Pending Game Flow QA)')
  :(GameApiService.baseUrl()?tr('🟢 Đã kết nối Server','🟢 Server Connected'):tr('🧪 Chế độ Sandbox (Chưa gắn URL Server)','🧪 Sandbox Preview (No Server URL)'))
 return head(tr('Cửa Hàng Chuông','Bell Top-Up Store'),wallet())+
 `<section class="card topupHero">
  <div class="row"><b>🔔 ${tr('Nạp Chuông & Gói Ưu Đãi','Bells & Special Packs')}</b><small>${en?'USD · Global':'VNĐ · Việt Nam'}</small></div>
  <small>${tr('Cổng thanh toán: ','Payment gateway: ')}<b>${provName}</b> · ${statusLine}</small>
 </section>
 ${PAYMENTS_FROZEN?`<section class="card"><b>🧊 ${tr('Tính năng nạp tiền đang tạm đóng băng','Top-Up Purchases Temporarily Frozen')}</b><small>${tr('Chức năng mua gói Chuông đang tạm khóa để kiểm tra toàn bộ luồng gameplay trước khi mở thanh toán thật. Bạn vẫn nhận Chuông miễn phí qua nhiệm vụ, Học Viện Bác Sĩ Mèo và chơi hằng ngày.','Bell packs are temporarily paused while core gameplay flows are verified. You can still earn free Bells from quests, Doctor Cat Academy, and daily play.')}</small></section>`:''}
 <div class="topupGrid">${TOPUP_PACKS.map(pk=>`<article class="card topupCard">
  <span class="topupTag">${tr(pk.tagVi,pk.tagEn)}</span>
  <div class="row"><div><b>${tr(pk.nameVi,pk.nameEn)}</b><small>${ico('bell',14)} +${pk.bells} ${tr('Chuông','Bells')}${pk.tickets?` · ${ico('ticket',14)} +${pk.tickets} ${tr('Vé','Tickets')}`:''}</small></div>
  ${PAYMENTS_FROZEN
   ?btn(tr('🧊 Tạm khóa','🧊 Paused'),`openCheckoutPack('${pk.id}','${provider}')`,'line topupBuyBtn')
   :btn(en?pk.usd:pk.vnd.toLocaleString('vi-VN')+'đ',`openCheckoutPack('${pk.id}','${provider}')`,'cta topupBuyBtn')}</div>
 </article>`).join('')}</div>`+
 panel(`<small>💡 ${tr('Mọi giao dịch tiền thật ở bản Production được xác thực qua Webhook Server Cloudflare Workers + D1 trước khi cộng Chuông.','Production real-money transactions are verified via Cloudflare Workers + D1 webhooks before crediting Bells.')}</small>`)
}

async function openCheckoutPack(packId,provider){
 if(PAYMENTS_FROZEN){
  toast(tr('🧊 Tính năng nạp Chuông đang tạm đóng băng để kiểm tra luồng game!','🧊 Bell Top-Up is temporarily frozen while testing game flows!'))
  return
 }
 const pk=TOPUP_PACKS.find(x=>x.id===packId)
 if(!pk)return
 const priceStr=isEn()?pk.usd:pk.vnd.toLocaleString('vi-VN')+'đ'
 let res
 try{res=await GameApiService.createPayment(packId,provider)}
 catch(e){toast(tr('Không kết nối được cổng thanh toán!','Payment gateway unreachable!'));return}
 if(res?.checkoutUrl){
  window.open(res.checkoutUrl,'_blank','noopener')
  toast(tr('Đã mở trang thanh toán — Chuông sẽ tự cộng sau khi xác nhận!','Payment page opened — Bells will credit upon confirmation!'))
  return
 }
 if(res?.qrImageUrl&&!res.sandbox){
  show(tr('Quét mã VietQR · ','Scan VietQR · ')+tr(pk.nameVi,pk.nameEn),
   `<section class="card qrBox">
    <b>🏦 VietQR (${(res.provider||'vietqr').toUpperCase()})</b>
    <img src="${res.qrImageUrl}" alt="VietQR" style="width:210px;max-width:100%;border-radius:12px;margin:8px auto;display:block"/>
    <p>${tr('Số tiền:','Amount:')} <b>${priceStr}</b><br>${tr('Nội dung CK:','Memo:')} <code>${res.transferContent||res.orderCode}</code><br>${tr('Nhận ngay:','Receive:')} <b>+${pk.bells} 🔔${pk.tickets?` · +${pk.tickets} 🎟`:''}</b></p>
    <small>${tr('Hệ thống sẽ tự cộng Chuông sau 3–10 giây khi ngân hàng xác nhận Webhook.','Bells credit automatically within 3–10s after bank webhook confirmation.')}</small>
   </section>
   ${btn(tr('Đóng','Close'),'closeSheet()','line')}`)
  return
 }
 show(tr('Thanh toán · ','Checkout · ')+tr(pk.nameVi,pk.nameEn),
  `<section class="card qrBox">
   <b>${provider==='vietqr'?'🏦 VietQR (PayOS / SePay Sandbox)':'💳 PayPal Smart Checkout (Sandbox)'}</b>
   <div class="qrFake" aria-hidden="true"><span>QR</span><small>${res.orderId}</small></div>
   <p>${tr('Số tiền:','Amount:')} <b>${priceStr}</b><br>${tr('Nhận ngay:','Receive:')} <b>+${pk.bells} 🔔${pk.tickets?` · +${pk.tickets} 🎟`:''}</b></p>
   ${res?.fallbackReason?`<small>ℹ️ ${res.fallbackReason}</small>`:''}
  </section>
  ${btn(tr('✅ Giả lập thanh toán thành công (Sandbox)','✅ Simulate Payment Success (Sandbox)'),`completeSandboxTopup('${pk.id}')`,'cta')}
  ${btn(tr('Hủy','Cancel'),'closeSheet()','line')}`)
}

function completeSandboxTopup(packId){
 if(PAYMENTS_FROZEN){
  toast(tr('🧊 Tính năng nạp Chuông đang tạm đóng băng!','🧊 Bell Top-Up is currently frozen!'))
  return
 }
 const pk=TOPUP_PACKS.find(x=>x.id===packId)
 if(!pk)return
 earnCurrency('bell',pk.bells,tr('Nạp ','Top-up ')+tr(pk.nameVi,pk.nameEn))
 if(pk.tickets)earnCurrency('ticket',pk.tickets,tr('Quà gói nạp','Top-up Bonus'))
 save();closeSheet();render(true)
 toast(`🎉 +${pk.bells} 🔔${pk.tickets?` · +${pk.tickets} 🎟`:''}!`)
}
