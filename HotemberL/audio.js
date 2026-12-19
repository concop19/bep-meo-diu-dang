// =========================================================================
// Centralized Cozy Audio Engine (BGM + Cooking Ambience + WebAudio/HTML5 SFX)
// =========================================================================

const AudioEngine = (() => {
 const PATHS = {
  // BGM (Loop)
  bgm_kitchen_home: 'assets/audio/bgm/bgm_kitchen_home.mp3',
  bgm_dining_hall: 'assets/audio/bgm/bgm_dining_hall.mp3',
  bgm_cooking_bench: 'assets/audio/bgm/bgm_cooking_bench.mp3',
  bgm_rush_hour: 'assets/audio/bgm/bgm_rush_hour.mp3',
  bgm_market_bear: 'assets/audio/bgm/bgm_market_bear.mp3',
  bgm_gacha_arcade: 'assets/audio/bgm/bgm_gacha_arcade.mp3',
  bgm_doctor_academy: 'assets/audio/bgm/bgm_doctor_academy.mp3',
  bgm_mun_debt: 'assets/audio/bgm/bgm_mun_debt.mp3',
  bgm_intro_storyboard: 'assets/audio/bgm/bgm_intro_storyboard.mp3',

  // Prep / Slicing
  sfx_knife_swipe_guide: 'assets/audio/sfx_prep/sfx_knife_swipe_guide.mp3',
  sfx_slice_fish_seafood: 'assets/audio/sfx_prep/sfx_slice_fish_seafood.mp3',
  sfx_slice_meat_boneless: 'assets/audio/sfx_prep/sfx_slice_meat_boneless.mp3',
  sfx_slice_veg_crunchy: 'assets/audio/sfx_prep/sfx_slice_veg_crunchy.mp3',
  sfx_slice_perfect_ding: 'assets/audio/sfx_prep/sfx_slice_perfect_ding.mp3',
  sfx_prep_egg_crack: 'assets/audio/sfx_prep/sfx_prep_egg_crack.mp3',
  sfx_prep_liquid_pour: 'assets/audio/sfx_prep/sfx_prep_liquid_pour.mp3',

  // Cook Loops & SFX
  amb_cook_pot_boil: 'assets/audio/sfx_cook/amb_cook_pot_boil.mp3',
  amb_cook_pan_sizzle: 'assets/audio/sfx_cook/amb_cook_pan_sizzle.mp3',
  sfx_drop_pot_splash: 'assets/audio/sfx_cook/sfx_drop_pot_splash.mp3',
  sfx_drop_pan_sear: 'assets/audio/sfx_cook/sfx_drop_pan_sear.mp3',
  sfx_act_pot_stir: 'assets/audio/sfx_cook/sfx_act_pot_stir.mp3',
  sfx_act_pan_toss: 'assets/audio/sfx_cook/sfx_act_pan_toss.mp3',
  sfx_jar_pick_bench: 'assets/audio/sfx_cook/sfx_jar_pick_bench.mp3',
  sfx_shake_salt_sugar_tap: 'assets/audio/sfx_cook/sfx_shake_salt_sugar_tap.mp3',
  sfx_pour_lemon_sour: 'assets/audio/sfx_cook/sfx_pour_lemon_sour.mp3',
  sfx_shake_chili_pepper: 'assets/audio/sfx_cook/sfx_shake_chili_pepper.mp3',
  sfx_pour_fish_sauce: 'assets/audio/sfx_cook/sfx_pour_fish_sauce.mp3',
  sfx_ladle_water_dilute: 'assets/audio/sfx_cook/sfx_ladle_water_dilute.mp3',
  sfx_flavor_sweetspot_ding: 'assets/audio/sfx_cook/sfx_flavor_sweetspot_ding.mp3',

  // Diner
  sfx_diner_door_open: 'assets/audio/sfx_diner/sfx_diner_door_open.mp3',
  sfx_counter_invite_bell: 'assets/audio/sfx_diner/sfx_counter_invite_bell.mp3',
  sfx_order_accept_slip: 'assets/audio/sfx_diner/sfx_order_accept_slip.mp3',
  sfx_serve_perfect_win: 'assets/audio/sfx_diner/sfx_serve_perfect_win.mp3',
  sfx_serve_good_ok: 'assets/audio/sfx_diner/sfx_serve_good_ok.mp3',
  sfx_serve_fail_retry: 'assets/audio/sfx_diner/sfx_serve_fail_retry.mp3',

  // Shop / Economy / Bear / Mun
  sfx_buy_item_checkout: 'assets/audio/sfx_shop/sfx_buy_item_checkout.mp3',
  sfx_coin_fish_gain: 'assets/audio/sfx_shop/sfx_coin_fish_gain.mp3',
  sfx_bell_golden_gain: 'assets/audio/sfx_shop/sfx_bell_golden_gain.mp3',
  sfx_not_enough_coin: 'assets/audio/sfx_shop/sfx_not_enough_coin.mp3',
  sfx_bear_shopkeeper_greet: 'assets/audio/sfx_shop/sfx_bear_shopkeeper_greet.mp3',
  sfx_mun_debt_free_50: 'assets/audio/sfx_shop/sfx_mun_debt_free_50.mp3',

  // Gacha & Forge
  sfx_gacha_crank_turn: 'assets/audio/sfx_gacha/sfx_gacha_crank_turn.mp3',
  sfx_gacha_balls_shuffle: 'assets/audio/sfx_gacha/sfx_gacha_balls_shuffle.mp3',
  sfx_gacha_capsule_drop: 'assets/audio/sfx_gacha/sfx_gacha_capsule_drop.mp3',
  sfx_gacha_reveal_3star: 'assets/audio/sfx_gacha/sfx_gacha_reveal_3star.mp3',
  sfx_gacha_reveal_4star: 'assets/audio/sfx_gacha/sfx_gacha_reveal_4star.mp3',
  sfx_gacha_reveal_5star: 'assets/audio/sfx_gacha/sfx_gacha_reveal_5star.mp3',
  sfx_forge_charge_orb: 'assets/audio/sfx_gacha/sfx_forge_charge_orb.mp3',
  sfx_forge_crack_tension: 'assets/audio/sfx_gacha/sfx_forge_crack_tension.mp3',
  sfx_forge_win_common: 'assets/audio/sfx_gacha/sfx_forge_win_common.mp3',
  sfx_forge_win_highstar: 'assets/audio/sfx_gacha/sfx_forge_win_highstar.mp3',
  sfx_forge_fail_smoke: 'assets/audio/sfx_gacha/sfx_forge_fail_smoke.mp3',

  // Voice
  sfx_cat_chef_meow_happy: 'assets/audio/sfx_voice/sfx_cat_chef_meow_happy.mp3',
  sfx_cat_chef_shiver: 'assets/audio/sfx_voice/sfx_cat_chef_shiver.mp3',

  // UI
  sfx_ui_tap_wood: 'assets/audio/sfx_ui/sfx_ui_tap_wood.mp3',
  sfx_ui_nav_tab: 'assets/audio/sfx_ui/sfx_ui_nav_tab.mp3',
  sfx_ui_sheet_open: 'assets/audio/sfx_ui/sfx_ui_sheet_open.mp3'
 }

 const canFetchBuffers = location.protocol !== 'file:'
 const buffers = new Map()
 const inflight = new Map()
 const htmlPools = new Map()
 const lastPlayed = new Map()

 let ctx = null
 let unlocked = false
 let bgmKey = ''
 let bgmEl = null
 let bgmFadeRaf = 0
 let ambKey = ''
 let ambSource = null
 let ambGain = null
 let ambEl = null
 let ambTargetVol = 0.28

 const enabled = () => !!(typeof db === 'object' && db?.settings?.sound !== false)

 function ensureCtx() {
  if (ctx) return ctx
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  try { ctx = new AC() } catch { return null }
  return ctx
 }

 function unlock() {
  unlocked = true
  const c = ensureCtx()
  if (c && c.state === 'suspended') {
   c.resume().catch(() => {})
  }
  syncScene()
 }

 async function loadBuffer(key) {
  if (!canFetchBuffers) return null
  if (buffers.has(key)) return buffers.get(key)
  if (inflight.has(key)) return inflight.get(key)
  const url = PATHS[key]
  const c = ensureCtx()
  if (!url || !c) return null
  const p = fetch(url)
   .then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer() })
   .then(ab => c.decodeAudioData(ab))
   .then(buf => { buffers.set(key, buf); inflight.delete(key); return buf })
   .catch(() => { inflight.delete(key); return null })
  inflight.set(key, p)
  return p
 }

 function playHtmlSfx(key, { volume = 0.78, rate = 1 } = {}) {
  const url = PATHS[key]
  if (!url) return null
  let pool = htmlPools.get(key)
  if (!pool) { pool = []; htmlPools.set(key, pool) }
  let el = pool.find(a => a.paused || a.ended)
  if (!el) {
   if (pool.length >= 3) el = pool[0]
   else {
    el = new Audio(url)
    el.preload = 'auto'
    pool.push(el)
   }
  }
  try {
   el.currentTime = 0
   el.volume = Math.max(0, Math.min(1, volume))
   if ('preservesPitch' in el) el.preservesPitch = false
   el.playbackRate = Math.max(0.65, Math.min(1.5, rate))
   el.play().catch(() => {})
  } catch {}
  return el
 }

 function play(key, opts = {}) {
  if (!enabled() || !PATHS[key]) return
  const { volume = 0.82, rate = 1, jitter = 0, cooldown = 35 } = opts
  const nowMs = performance.now()
  if (cooldown > 0 && nowMs - (lastPlayed.get(key) || 0) < cooldown) return
  lastPlayed.set(key, nowMs)

  const finalRate = jitter ? rate * (1 + (Math.random() * 2 - 1) * jitter) : rate
  const c = canFetchBuffers ? ensureCtx() : null
  const cached = c && buffers.get(key)
  if (c && cached) {
   if (c.state === 'suspended') c.resume().catch(() => {})
   try {
    const src = c.createBufferSource()
    const g = c.createGain()
    src.buffer = cached
    src.playbackRate.value = Math.max(0.65, Math.min(1.5, finalRate))
    g.gain.value = Math.max(0, Math.min(1, volume))
    src.connect(g).connect(c.destination)
    src.start()
    return
   } catch {}
  }
  if (c && !buffers.has(key)) loadBuffer(key)
  playHtmlSfx(key, { volume, rate: finalRate })
 }

 function preload(keys) {
  if (!canFetchBuffers) return
  for (const k of keys) {
   if (PATHS[k] && !buffers.has(k)) loadBuffer(k)
  }
 }

 function fadeAudioEl(el, toVol, ms = 420, onDone) {
  cancelAnimationFrame(bgmFadeRaf)
  if (!el) return
  const from = el.volume
  const t0 = performance.now()
  const step = ts => {
   const u = ms <= 0 ? 1 : Math.min(1, (ts - t0) / ms)
   try { el.volume = Math.max(0, Math.min(1, from + (toVol - from) * u)) } catch {}
   if (u < 1) bgmFadeRaf = requestAnimationFrame(step)
   else if (onDone) onDone()
  }
  bgmFadeRaf = requestAnimationFrame(step)
 }

 function stopBgm() {
  cancelAnimationFrame(bgmFadeRaf)
  if (bgmEl) {
   try { bgmEl.pause() } catch {}
  }
  bgmKey = ''
 }

 function setBgm(key) {
  if (!enabled() || document.hidden || !key || !PATHS[key]) {
   stopBgm()
   return
  }
  if (bgmKey === key && bgmEl && !bgmEl.paused) return
  bgmKey = key
  if (!unlocked) return
  const targetVol = key === 'bgm_cooking_bench' ? 0.24 : 0.30
  if (bgmEl) {
   try { bgmEl.pause() } catch {}
  }
  const el = new Audio(PATHS[key])
  el.loop = true
  el.volume = 0.01
  bgmEl = el
  el.play().then(() => {
   if (bgmEl === el && bgmKey === key) fadeAudioEl(el, targetVol, 650)
  }).catch(() => {})
 }

 function stopAmbience() {
  if (ambSource) {
   try { ambSource.stop() } catch {}
   ambSource = null
  }
  if (ambGain) {
   try { ambGain.disconnect() } catch {}
   ambGain = null
  }
  if (ambEl) {
   try { ambEl.pause() } catch {}
   ambEl = null
  }
  ambKey = ''
 }

 function setAmbience(key, vol = 0.28, rate = 1) {
  if (!enabled() || document.hidden || !key || !PATHS[key]) {
   stopAmbience()
   return
  }
  if (ambKey === key && Math.abs(ambTargetVol - vol) < 0.02 && (ambSource || (ambEl && !ambEl.paused))) return
  stopAmbience()
  ambKey = key
  ambTargetVol = vol
  if (!unlocked) return

  const c = canFetchBuffers ? ensureCtx() : null
  if (c) {
   const startBuf = buf => {
    if (!buf || ambKey !== key || !enabled() || document.hidden) return
    if (c.state === 'suspended') c.resume().catch(() => {})
    const src = c.createBufferSource()
    const g = c.createGain()
    src.buffer = buf
    src.loop = true
    src.playbackRate.value = rate
    g.gain.setValueAtTime(0.001, c.currentTime)
    g.gain.linearRampToValueAtTime(vol, c.currentTime + 0.45)
    src.connect(g).connect(c.destination)
    src.start()
    ambSource = src
    ambGain = g
   }
   const cached = buffers.get(key)
   if (cached) { startBuf(cached); return }
   loadBuffer(key).then(buf => { if (buf) startBuf(buf); else if (ambKey === key) startHtmlAmb(key, vol, rate) })
   return
  }
  startHtmlAmb(key, vol, rate)
 }

 function startHtmlAmb(key, vol, rate) {
  if (ambKey !== key || !enabled() || document.hidden) return
  const el = new Audio(PATHS[key])
  el.loop = true
  el.volume = vol
  if ('preservesPitch' in el) el.preservesPitch = false
  el.playbackRate = rate
  ambEl = el
  el.play().catch(() => {})
 }

 function desiredBgm() {
  if (!enabled() || document.hidden) return ''
  if (typeof introState === 'object' && introState.open) {
   return introState.stage === 'storyboard' ? 'bgm_intro_storyboard' : ''
  }
  if (typeof route !== 'string') return ''
  if (route === 'river') return ''
  if (document.getElementById('munDialog')?.open) return 'bgm_mun_debt'
  if (route === 'cook' || route === 'practice') return 'bgm_cooking_bench'
  if (route === 'market' || route === 'shop') return 'bgm_market_bear'
  if (route === 'draw') return 'bgm_gacha_arcade'
  if (route === 'doctor' || route === 'quiz') return 'bgm_doctor_academy'
  const sh = typeof ensureShift === 'function' ? ensureShift() : null
  if (route === 'hall' || route === 'orders') {
   return sh?.active && sh?.rush ? 'bgm_rush_hour' : 'bgm_dining_hall'
  }
  if (sh?.open) return sh?.rush ? 'bgm_rush_hour' : 'bgm_dining_hall'
  return 'bgm_kitchen_home'
 }

 function desiredAmbience() {
  if (!enabled() || document.hidden) return null
  if (typeof introState === 'object' && introState.open) return null
  if (typeof route !== 'string' || route !== 'cook') return null
  const o = typeof current === 'function' ? current() : null
  if (!o?.prep || o.prep.stage !== 2) return null
  const d = typeof getDish === 'function' ? getDish(o.recipe) : null
  const st = d?.station || 'pot'
  if (st === 'pan') return { key: 'amb_cook_pan_sizzle', vol: 0.28, rate: 1 }
  if (st === 'grill') return { key: 'amb_cook_pan_sizzle', vol: 0.22, rate: 0.86 }
  if (st === 'steamer') return { key: 'amb_cook_pot_boil', vol: 0.14, rate: 1.12 }
  if (st === 'bowl') return null
  return { key: 'amb_cook_pot_boil', vol: 0.28, rate: 1 }
 }

 function syncScene() {
  if (!enabled() || document.hidden || document.getElementById('washGame')) {
   stopBgm()
   stopAmbience()
   return
  }
  const b = desiredBgm()
  if (b) setBgm(b)
  else stopBgm()

  const a = desiredAmbience()
  if (a) setAmbience(a.key, a.vol, a.rate)
  else stopAmbience()
 }

 function classifySliceSfx(slug) {
  const it = typeof items === 'object' ? items[slug] : null
  const cat = it?.category || ''
  const low = (it?.name || slug || '').toLowerCase()
  if (cat === 'Hải sản' || /cá |ca_|mực|bạch tuộc|tôm|cua|ghẹ|nghêu|sò|hàu/.test(low)) {
   const isShell = /tôm|cua|ghẹ/.test(low)
   return { key: 'sfx_slice_fish_seafood', rate: isShell ? 1.12 : 1.0 }
  }
  if (cat === 'Thịt' || /thịt|ba chỉ|sườn|giò|gà|vịt|bò|heo|bacon|xúc xích|chả/.test(low)) {
   const hasBone = /sườn|giò|đuôi|cánh gà|đùi gà/.test(low)
   return { key: 'sfx_slice_meat_boneless', rate: hasBone ? 0.88 : 1.0 }
  }
  const isSoft = /đậu hũ|đậu phụ|cà chua|dứa|cam|chanh|xoài|dưa hấu|dâu|bơ|phô mai|bánh mì/.test(low)
  return { key: 'sfx_slice_veg_crunchy', rate: isSoft ? 0.86 : 1.0 }
 }

 function playSlice(slug, isPerfect = false) {
  const { key, rate } = classifySliceSfx(slug)
  play(key, { volume: 0.88, rate, jitter: 0.05 })
  if (isPerfect) {
   setTimeout(() => play('sfx_slice_perfect_ding', { volume: 0.72, cooldown: 0 }), 95)
  }
 }

 function playDirectPrep(slug) {
  const it = typeof items === 'object' ? items[slug] : null
  const cat = it?.category || ''
  const low = (it?.name || '').toLowerCase()
  if (low.includes('trứng')) {
   play('sfx_prep_egg_crack', { volume: 0.85, jitter: 0.04 })
   return
  }
  if (cat === 'Dầu & Mỡ' || cat === 'Đồ uống' || /nước|sữa|mắm|dấm|giấm|sốt/.test(low)) {
   play('sfx_prep_liquid_pour', { volume: 0.82, jitter: 0.04 })
   return
  }
  if (cat === 'Đã chế biến' || /hộp|lon/.test(low)) {
   play('sfx_jar_pick_bench', { volume: 0.78, rate: 0.92 })
   return
  }
  play('sfx_shake_chili_pepper', { volume: 0.72, rate: 0.9, jitter: 0.05 })
 }

 let lastGuestMeowAt = 0
 function playGuestMeow(count = 1) {
  if (!enabled()) return
  const now = performance.now()
  if (now - lastGuestMeowAt < 650) return
  lastGuestMeowAt = now
  const rates = count >= 2 ? [1.02, 1.18, 1.28] : [1.05, 1.16, 1.10]
  rates.forEach((rate, idx) => {
   setTimeout(() => {
    if (enabled()) play('sfx_cat_chef_meow_happy', { volume: idx === 1 ? 0.86 : 0.78, rate, jitter: 0.04, cooldown: 0 })
   }, idx * 220)
  })
 }

 // Unlock audio & preload core P0 SFX on first user interaction
 const onFirstGesture = () => {
  unlock()
  preload([
   'sfx_ui_tap_wood', 'sfx_ui_nav_tab', 'sfx_ui_sheet_open',
   'sfx_knife_swipe_guide', 'sfx_slice_fish_seafood', 'sfx_slice_meat_boneless', 'sfx_slice_veg_crunchy', 'sfx_slice_perfect_ding',
   'sfx_jar_pick_bench', 'sfx_shake_salt_sugar_tap', 'sfx_pour_lemon_sour', 'sfx_shake_chili_pepper',
   'sfx_pour_fish_sauce', 'sfx_ladle_water_dilute', 'sfx_flavor_sweetspot_ding',
   'sfx_coin_fish_gain', 'sfx_buy_item_checkout', 'sfx_not_enough_coin',
   'sfx_cat_chef_meow_happy'
  ])
 }
 ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, onFirstGesture, { once: true, capture: true }))
 document.addEventListener('visibilitychange', () => syncScene())

 // Global UI button tap audio (skip buttons that trigger specific gameplay SFX or mute/intro controls)
 document.addEventListener('click', e => {
  if (!enabled()) return
  const btnEl = e.target?.closest?.('button')
  if (!btnEl || btnEl.disabled) return
  if (btnEl.closest('#introLayer') || btnEl.id === 'bearRig') return
  if (btnEl.closest('#bottom')) {
   play('sfx_ui_nav_tab', { volume: 0.52, cooldown: 40 })
   return
  }
  if (btnEl.classList.contains('spiceJar') || btnEl.classList.contains('sideFishSauce') || btnEl.id === 'activePourer') return
  if (btnEl.classList.contains('acceptTicket') || btnEl.id === 'btnStationAct') return
  play('sfx_ui_tap_wood', { volume: 0.45, jitter: 0.05, cooldown: 35 })
 }, true)

 return {
  washContext:ensureCtx,
  play,
  syncScene,
  unlock,
  stopBgm,
  stopAmbience,
  playSlice,
  playDirectPrep,
  playGuestMeow,
  preload
 }
})()
