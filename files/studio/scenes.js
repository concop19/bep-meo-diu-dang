// =========================================================================
// 13 KITCHEN SCENES & 360-DEGREE TURN PROJECTION
// =========================================================================
const scenes = {
  jump: 'Nhảy cười', paw: 'Khều chân', groom: 'Liếm lông', spin: 'Xoay vòng',
  cheek: 'Kéo má', talk: 'Mèo nói', window: 'Mở cửa sổ', gift: 'Đón đồ mới',
  sky: 'Lá bay & mưa', medicine: 'Tủ y tế', fridge: 'Tủ lạnh', run: 'Chạy ngang', market: 'Đi chợ'
};
const equipped = new Set(['outfit' + state.outfit, 'headwear' + state.headwear, 'prop' + state.prop]);
const conditions = {
  warm: ['34°C • Nắng nóng', 'Nóng quá, mình nấu món gì mát nhé!'],
  cold: ['12°C • Gió lạnh', 'Brr… Một bát súp nóng nhé!'],
  rain: ['22°C • Mưa rào', 'Ôi, tiếng mưa to quá!'],
  storm: ['19°C • Giông bão', 'Á! Sấm kìa!']
};
let travelX = 0, turnScale = 1, pull = 0, dragging = false;
let marketChanged = false, savedClothes;
let windowOpen = false, weather = 'warm';

function restoreMarket() {
  Object.assign(state, savedClothes);
  marketChanged = false;
  renderTabContent();
}

const turnHead = $('rig-head');
const turnMask = turnHead.querySelector('[data-turn="mask"]');
const turnNape = turnHead.querySelector('[data-turn="nape"]');
const rootRig = $('rig-root');
const frontOrder = Array.from(rootRig.children);
let turnOrder = '';
const spinSeconds = 1.05;

function finishTurn() {
  frontOrder.forEach(part => rootRig.append(part));
  turnOrder = '';
  for (const el of [turnMask, turnNape, $('layer-z2'), $('layer-z3'), $('layer-z4')]) {
    el.removeAttribute('transform');
    el.removeAttribute('opacity');
  }
  turnNape.setAttribute('opacity', '0');
  $('turnProfile').setAttribute('display', 'none');
  for (const detail of $('layer-z4').querySelectorAll('.turn-hat-detail')) detail.removeAttribute('opacity');
  $('turnOutfitBack').setAttribute('display', 'none');
  $('turnApronEdge').setAttribute('display', 'none');
  $('layer-z3').removeAttribute('display');
  $('bellyPatch').removeAttribute('opacity');
  $('cheekHit').style.pointerEvents = '';
}

function drawTurn(t) {
  const phase = Math.min(1, t / spinSeconds);
  const angle = Math.PI * 2 * (phase - 0.42 * Math.sin(2 * Math.PI * phase) / (2 * Math.PI));
  const side = Math.sin(angle), front = Math.cos(angle);
  const profile = Math.abs(side);
  const project = (offset, width, pivot = 160) =>
    `translate(${pivot + offset} 0) scale(${width} 1) translate(${-pivot} 0)`;
  function place(id, offset, width, pivot) {
    const el = $(id);
    el.setAttribute('transform', project(offset, width, pivot) + ' ' + el.getAttribute('transform'));
  }
  place('rig-head', 0, 1 - 0.16 * profile, 160);
  place('rig-body', 0, 1 - 0.19 * profile, 160);
  for (const [suffix, sign] of [['l', -1], ['r', 1]]) {
    place('rig-ear-' + suffix, sign * 43 * (front - 1) - side * 13, front + 0.24 * side * sign, 160 + sign * 43);
    place('rig-arm-' + suffix, sign * 40 * (front - 1) + side * 13, 1 - 0.14 * profile, 160 + sign * 40);
    place('rig-leg-' + suffix, sign * 23 * (front - 1) + side * 4, 1 - 0.12 * profile, 160 + sign * 23);
  }
  place('rig-tail', 34 * (front - 1) - side * 26, front - side * 0.65, 194);
  const faceWidth = Math.max(0.26, front);
  const visibility = Math.max(0, Math.min(1, (front + 0.27) / 0.48));
  for (const el of [turnMask, $('layer-z2')]) {
    el.setAttribute('transform', project(side * 58, faceWidth));
    el.setAttribute('opacity', visibility);
  }
  const sideView = Math.max(0, 1 - Math.abs(front) / 0.57);
  const profileFace = $('turnProfile');
  profileFace.setAttribute('display', state.layers.z2 && sideView > 0 ? 'inline' : 'none');
  profileFace.setAttribute('transform', project(0, side >= 0 ? 1 : -1));
  profileFace.setAttribute('opacity', sideView);
  $('layer-z2').setAttribute('opacity', visibility * (1 - sideView));
  turnNape.setAttribute('opacity', Math.max(0, -front));
  for (const detail of $('layer-z4').querySelectorAll('.turn-hat-detail')) detail.setAttribute('opacity', visibility);
  turnNape.setAttribute('transform', project(-side * 48, 0.55 + 0.45 * Math.abs(front)));
  $('layer-z4').setAttribute('transform', project(side * 9, 1 - 0.22 * profile));
  $('layer-z4').setAttribute('opacity', state.headwear === 'glasses' ? visibility : 1);
  if (state.headwear === 'glasses') $('layer-z4').setAttribute('transform', project(side * 58, faceWidth));

  const apron = collection.outfit.find(item => item.id === state.outfit)?.edge;
  const outfit = $('layer-z3'), edge = $('turnApronEdge'), ties = $('turnOutfitBack');
  if (apron) {
    const width = Math.max(0, front);
    const offset = Math.sign(side) * 45 * (1 - width);
    outfit.setAttribute('transform', project(offset, width));
    outfit.setAttribute('display', front > 0.035 ? 'inline' : 'none');
    const edgeOpacity = Math.max(0, 1 - Math.abs(front) / 0.38);
    edge.setAttribute('display', state.layers.z3 && edgeOpacity > 0 ? 'inline' : 'none');
    edge.setAttribute('opacity', Math.min(1, edgeOpacity * 1.6));
    edge.setAttribute('transform', project(0, side >= 0 ? 1 : -1));
    edge.setAttribute('stroke', apron);
  } else {
    outfit.removeAttribute('transform');
    outfit.removeAttribute('display');
    edge.setAttribute('display', 'none');
    const pocket = $('turnFrontDetails');
    if (pocket) {
      pocket.setAttribute('transform', project(side * 29, Math.max(0, front)));
      pocket.setAttribute('display', front > 0.015 ? 'inline' : 'none');
    }
  }
  $('bellyPatch').setAttribute('opacity', Math.min(1, Math.max(0, front + 0.18)));
  ties.setAttribute('display', apron && state.layers.z3 && front < -0.015 ? 'inline' : 'none');
  ties.setAttribute('transform', project(-side * 29, Math.max(0, -front)));
  $('cheekHit').style.pointerEvents = 'none';

  const near = side >= 0 ? 'l' : 'r';
  const tailInFront = front < -0.12;
  const order = near + tailInFront;
  if (turnOrder !== order) {
    const tail = $('rig-tail'), body = $('rig-body'), far = near === 'l' ? 'r' : 'l';
    const limbs = [$('rig-leg-' + far), $('rig-leg-' + near), $('rig-arm-' + far), body, $('rig-arm-' + near)];
    if (tailInFront) limbs.push(tail); else limbs.unshift(tail);
    rootRig.append(...limbs, turnHead);
    turnOrder = order;
  }
}

function sceneFace() {
  const a = state.animation;
  if ((a === 'window' && weather === 'cold') || a === 'cold') return 'cold';
  if (a === 'window' && ['storm', 'rain'].includes(weather)) return 'surprised';
  if (['gift', 'jump', 'groom'].includes(a)) return 'joy';
  if (a === 'cheek' || a === 'paw') return 'wink';
  return state.faceMode;
}

function applyScenePose(a, t, p) {
  const beat = Math.sin(t * 9), hop = Math.max(0, Math.sin(t * 5));
  switch (a) {
    case 'jump': case 'gift':
      p.rootY = -hop * (a === 'jump' ? 58 : 28);
      p.bodySy = 1 + 0.09 * Math.sin(t * 5); p.bodySx = 2 - p.bodySy;
      p.armRRot = -25 - hop * 83; p.armLRot = 15 + hop * 62;
      p.headRot = a === 'gift' ? beat * 9 : hop * -6; p.shadowRx -= hop * 13; break;
    case 'paw':
      p.armRRot = -58 - 34 * beat; p.headRot = 7; p.rootRot = 4 + beat * 3; break;
    case 'groom':
      p.armRRot = -146 + beat * 8; p.headRot = 15 + beat * 9; p.headY = 9 + beat * 5;
      p.tailRot = Math.sin(t * 3) * 13; break;
    case 'spin':
      p.rootY = -hop * 6; p.armRRot = -15; p.armLRot = 12; p.tailRot = beat * 8; break;
    case 'cheek':
      p.headRot = pull * 0.36; p.armRRot = -20 - Math.abs(pull); break;
    case 'talk':
      p.headY = beat * 2; p.headRot = Math.sin(t * 2) * 5; p.armRRot = -45 + beat * 8; break;
    case 'window':
      if (weather === 'cold') Object.assign(p, computeTargetPose('cold', t));
      else if (weather === 'warm') { p.armRRot = -106 + beat * 22; p.earDroop = 9; p.headY = 4; }
      else if (weather === 'rain') { p.rootY = 9; p.earDroop = 17; p.headRot = beat * 4; p.armRRot = -36; }
      else { p.rootY = -hop * 30; p.rootX = beat * 4; p.armRRot = -92; p.armLRot = 74; p.earDroop = 15; }
      break;
    case 'run': case 'market':
      const stride = Math.sin(t * 16);
      p.rootY = -Math.abs(stride) * 14; p.rootRot = 8; p.headRot = -6;
      p.armRRot = stride * 54; p.armLRot = -p.armRRot;
      p.legRRot = -stride * 48; p.legLRot = -p.legRRot;
      p.tailRot = -20 + stride * 11; p.shadowRx -= Math.abs(stride) * 6; break;
  }
}

function updateScene(t) {
  const a = state.animation;
  if (a === 'cheek') {
    if (!dragging) pull = Math.sin(Math.min(1, t / 1.4) * Math.PI) * 21;
    $('cheekSkin').setAttribute('transform', `translate(195 148) scale(${1 + pull / 36} 1) translate(-195 -148)`);
  }
  if (a === 'run') travelX = -235 + t * 165;
  if (a === 'market') {
    if (t < 1.3) travelX = t * 200;
    else {
      if (!marketChanged) {
        savedClothes = { outfit: state.outfit, headwear: state.headwear, prop: state.prop };
        Object.assign(state, { outfit: 'gardener', headwear: 'none', prop: 'basket' });
        marketChanged = true; renderModularLayers(); renderTabContent();
      }
      travelX = 260 - (t - 1.3) * 150;
      turnScale = -1;
    }
  }
  const tongue = $('groomTongue');
  tongue.style.display = a === 'groom' && state.layers.z2 ? '' : 'none';
  if (a === 'groom') tongue.setAttribute('transform', `translate(164 154) rotate(-20) scale(1 ${(0.58 + 0.42 * Math.sin(t * 9)).toFixed(2)})`);
  if (a === 'talk') $('speech').textContent = 'Hôm nay mình nấu canh bí nhé!'.slice(0, Math.floor(t * 19));
  const duration = { jump: 2.6, paw: 2.1, groom: 3, spin: spinSeconds, cheek: 1.6, talk: 4.2, gift: 2.6, run: 3.16, market: 4.8 };
  if (duration[a] && t > duration[a] && !dragging) setAnimation('idle');
}

function drawWeather() {
  const wet = ['rain', 'storm'].includes(weather);
  $('sunbeam').style.opacity = wet ? '0' : '1';
  let art = rect(80, 108, 230, 338, wet ? '#445778' : '#FFD581', 0, `opacity="${wet ? 0.43 : 0.10}"`);
  for (let i = 0; i < (wet ? 50 : 11); i++) {
    const x = 86 + (i * 47) % 223, y = 108 + (i * 71) % 338;
    const inner = wet
      ? strokePath('m0 0 -5 14', '#E4F4FF', 1.8)
      : path('M-6 0 Q0 -7 8 0 Q0 6 -6 0', i % 2 ? '#8DA663' : '#CCA452');
    art += grp(grp(inner, `class="${wet ? 'rain' : 'leaf'}" style="animation-delay:-${(i * 0.31).toFixed(2)}s"`), `transform="translate(${x} ${y})"`);
  }
  if (weather === 'storm') art += path('m245 150 -24 49 17 -5 -10 35 32 -61 -18 6Z', '#FFF2BA', 'class="flash"');
  $('weatherArt').innerHTML = art;
  $('weatherLabel').textContent = conditions[weather][0];
  $('weatherIcon').textContent = { warm: '☀️', cold: '🍃', rain: '🌧️', storm: '⛈️' }[weather];
}

function toggleWindow() {
  if (windowOpen) {
    windowOpen = false;
    $('windowSash').classList.remove('opened');
    setAnimation('idle');
  } else {
    playScene('window');
  }
}

function playScene(a) {
  setAnimation(a);
  if (a === 'medicine' || a === 'fridge') {
    const door = $(a === 'medicine' ? 'medDoor' : 'fridgeDoor');
    if (door) door.classList.toggle('opened');
  }
  if (a === 'window') {
    windowOpen = true;
    $('windowSash').classList.add('opened');
    drawWeather();
    $('speech').textContent = conditions[weather][1];
  }
  if (a === 'sky') {
    weather = weather === 'warm' ? 'rain' : weather === 'rain' ? 'storm' : 'warm';
    $('weatherChoice').value = weather;
    drawWeather();
  }
  if (a === 'gift') {
    $('speech').textContent = 'Đồ mới về bếp rồi!';
    spawnBurst(48, 60, ['✨', '💛', '🍓', '🌟']);
  }
  if (a === 'market') {
    $('speech').textContent = 'Đợi mình thay đồ đi chợ nhé!';
  }
}
