// =========================================================================
// 60FPS HIERARCHICAL SKELETAL ENGINE
// =========================================================================
const pose = {
  rootX: 0, rootY: 0, rootRot: 0,
  bodySx: 1, bodySy: 1,
  headRot: 0, headY: 0,
  earDroop: 0,
  armLRot: 0, armRRot: 0,
  legLRot: 0, legRRot: 0,
  tailRot: 0,
  shadowRx: 38,
  flipX: 1
};

let animTime = 0;
let lastTs = 0;
let blinkTimer = 0;
let lastFaceKey = '';
const lerp = (a, b, t) => a + (b - a) * t;

function computeTargetPose(anim, t) {
  const target = {
    rootX: 0, rootY: 0, rootRot: 0,
    bodySx: 1, bodySy: 1,
    headRot: 0, headY: 0,
    earDroop: 0,
    armLRot: 0, armRRot: 0,
    legLRot: 0, legRRot: 0,
    tailRot: 0,
    shadowRx: 38
  };

  if (anim === 'idle') {
    const b = Math.sin(t * 2.2);
    target.bodySy = 1 + b * 0.022;
    target.bodySx = 1 - b * 0.014;
    target.headY = -b * 2.2;
    target.headRot = Math.sin(t * 1.1) * 2.5;
    target.armLRot = Math.sin(t * 2.2) * 5;
    target.armRRot = -Math.sin(t * 2.2) * 4;
    target.tailRot = Math.sin(t * 2.6) * 9;
    target.shadowRx = 38 - b * 1.2;
  } else if (anim === 'walk') {
    const w = t * 6.8;
    const swing = Math.sin(w);
    const bob = Math.abs(Math.sin(w));
    target.rootY = -bob * 10;
    target.rootRot = Math.cos(w) * 3.5;
    target.headRot = -Math.cos(w) * 4;
    target.legLRot = swing * 26;
    target.legRRot = -swing * 26;
    target.armLRot = -swing * 28;
    target.armRRot = swing * 28;
    target.tailRot = Math.sin(w + 0.5) * 14 - 4;
    target.shadowRx = 36 - bob * 5;
  } else if (anim === 'crawl') {
    const c = t * 4.4;
    const step = Math.sin(c);
    target.rootY = 26 + Math.sin(c * 2) * 2.5;
    target.rootRot = 36 + Math.cos(c) * 2.5;
    target.headRot = -30 + Math.sin(c) * 4;
    target.headY = -4;
    target.armLRot = -30 + step * 26;
    target.armRRot = -30 - step * 26;
    target.legLRot = -18 - step * 24;
    target.legRRot = -18 + step * 24;
    target.tailRot = -22 + Math.sin(c * 1.5) * 8;
    target.shadowRx = 46;
  } else if (anim === 'cold') {
    const s1 = Math.sin(t * 48);
    const s2 = Math.cos(t * 56);
    target.rootX = s1 * 2.4;
    target.rootY = 4 + Math.abs(s2) * 1.2;
    target.bodySx = 0.96;
    target.bodySy = 0.97;
    target.headY = 5 + s2 * 1.4;
    target.headRot = s1 * 3.2;
    target.earDroop = 14;
    target.armLRot = -34 + s1 * 3;
    target.armRRot = 34 - s1 * 3;
    target.tailRot = 18 + s1 * 4;
    target.shadowRx = 34;
  } else if (anim === 'wave') {
    const hop = Math.abs(Math.sin(t * 5.2));
    target.rootY = -hop * 14;
    target.rootRot = Math.sin(t * 5.2) * 3;
    target.headRot = -6 + Math.sin(t * 5.2) * 4;
    target.armRRot = -126 + Math.sin(t * 14) * 24;
    target.armLRot = 16 + hop * 10;
    target.legLRot = hop * 10;
    target.legRRot = -hop * 10;
    target.tailRot = Math.sin(t * 10) * 16;
    target.shadowRx = 36 - hop * 8;
  }

  applyScenePose(anim, t, target);
  if (state.clickBounce > 0.01) {
    target.rootY -= Math.sin(state.clickBounce * Math.PI) * 18;
  }
  return target;
}

function updateVFX(anim, t) {
  const dust = $('vfx-walk-dust');
  const coldCat = $('vfx-cold-cat');
  const snowScreen = $('screenSnowflakes');
  const coldVignette = $('coldVignette');
  const wave = $('vfx-wave');

  if (dust) dust.setAttribute('opacity', '0');
  if (coldCat) coldCat.setAttribute('opacity', '0');
  if (snowScreen) snowScreen.setAttribute('opacity', '0');
  if (coldVignette) coldVignette.style.opacity = '0';
  if (wave) wave.setAttribute('opacity', '0');

  if (anim === 'walk' && dust) {
    dust.setAttribute('opacity', '0.85');
    const d = (t * 6.8) % (Math.PI * 2);
    $('dust1').setAttribute('r', (Math.max(0, Math.sin(d)) * 6.5).toFixed(1));
    $('dust2').setAttribute('r', (Math.max(0, Math.sin(d + Math.PI)) * 6.5).toFixed(1));
  } else if (anim === 'cold') {
    if (coldCat) coldCat.setAttribute('opacity', '1');
    if (snowScreen) snowScreen.setAttribute('opacity', '0.92');
    if (coldVignette) coldVignette.style.opacity = '1';
    const puff = $('coldBreathPuff');
    if (puff) {
      const breath = (t * 0.75) % 1;
      if (breath < 0.55) {
        const p = breath / 0.55;
        puff.setAttribute('opacity', (Math.sin(p * Math.PI) * 0.9).toFixed(2));
        puff.setAttribute('transform', `translate(${(p * 26).toFixed(1)}, ${(-p * 12).toFixed(1)}) scale(${(0.75 + p * 0.4).toFixed(2)})`);
      } else {
        puff.setAttribute('opacity', '0');
      }
    }
    const flakes = document.querySelectorAll('.snow');
    const startX = [55, 145, 255, 330, 90, 290, 195];
    const startY = [90, 40, 70, 140, 240, 290, 180];
    flakes.forEach((f, i) => {
      f.setAttribute('cy', ((startY[i] + t * (45 + i * 7)) % 780).toFixed(1));
      f.setAttribute('cx', (startX[i] + Math.sin(t * 2 + i) * 14).toFixed(1));
    });
  } else if (anim === 'wave' && wave) {
    wave.setAttribute('opacity', '1');
    $('waveSparkle1').setAttribute('transform', `translate(0, ${(Math.sin(t * 4) * 6).toFixed(1)})`);
    $('waveSparkle2').setAttribute('transform', `translate(0, ${(Math.cos(t * 3.5) * 6).toFixed(1)})`);
  }
}

function animationLoop(ts) {
  if (!lastTs) lastTs = ts;
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;

  animTime += dt;
  blinkTimer += dt;
  if (state.clickBounce > 0) {
    state.clickBounce = Math.max(0, state.clickBounce - dt * 2.8);
  }

  if (state.patrolEnabled && (state.animation === 'walk' || state.animation === 'crawl')) {
    const moveSpeed = state.animation === 'walk' ? 32 : 18;
    state.posX += state.dir * moveSpeed * dt;
    if (state.posX >= 200) { state.posX = 200; state.dir = -1; }
    else if (state.posX <= 140) { state.posX = 140; state.dir = 1; }
  } else {
    state.posX = lerp(state.posX, 170, Math.min(1, dt * 4));
    state.dir = 1;
  }

  updateScene(animTime);
  const isBlinking = state.animation === 'idle' && (blinkTimer % 3.8) > 3.66;
  const activeExpr = sceneFace();
  const faceKey = `${activeExpr}_${state.animation === 'wave'}_${isBlinking}`;
  if (faceKey !== lastFaceKey) {
    lastFaceKey = faceKey;
    const z2 = $('layer-z2');
    if (z2) z2.innerHTML = getFaceSVG(activeExpr, isBlinking);
  }

  const target = computeTargetPose(state.animation, animTime);
  const smooth = Math.min(1, dt * 12);
  for (const k in target) pose[k] = lerp(pose[k], target[k], smooth);
  pose.flipX = lerp(pose.flipX, state.dir, Math.min(1, dt * 10));

  const s = 0.58 * state.catScale;
  $('catPlacement').setAttribute('transform', `translate(${(state.posX + travelX).toFixed(1)}, ${state.baseY})`);
  $('catScaleGroup').setAttribute('transform', `scale(${(s * pose.flipX * turnScale).toFixed(3)}, ${s.toFixed(3)}) translate(-160, -276)`);

  const setT = (id, val) => { const el = $(id); if (el) el.setAttribute('transform', val); };
  setT('rig-root', `translate(${pose.rootX.toFixed(2)}, ${pose.rootY.toFixed(2)}) rotate(${pose.rootRot.toFixed(2)}, 160, 224)`);
  setT('rig-body', `translate(160, 224) scale(${pose.bodySx.toFixed(3)}, ${pose.bodySy.toFixed(3)}) translate(-160, -224)`);
  setT('rig-head', `translate(0, ${pose.headY.toFixed(2)}) rotate(${pose.headRot.toFixed(2)}, 160, 178)`);
  setT('rig-ear-l', `rotate(${(-pose.earDroop).toFixed(2)}, 118, 80)`);
  setT('rig-ear-r', `rotate(${(pose.earDroop).toFixed(2)}, 202, 80)`);
  setT('rig-arm-l', `rotate(${pose.armLRot.toFixed(2)}, 120, 194)`);
  setT('rig-arm-r', `rotate(${pose.armRRot.toFixed(2)}, 200, 194)`);
  setT('rig-leg-l', `rotate(${pose.legLRot.toFixed(2)}, 138, 248)`);
  setT('rig-leg-r', `rotate(${pose.legRRot.toFixed(2)}, 182, 248)`);
  setT('rig-tail', `rotate(${pose.tailRot.toFixed(2)}, 194, 236)`);

  if (state.animation === 'spin') drawTurn(animTime);

  $('shadowEllipse').setAttribute('rx', (pose.shadowRx * state.catScale).toFixed(1));
  $('shadowInner').setAttribute('rx', (pose.shadowRx * 0.68 * state.catScale).toFixed(1));

  updateVFX(state.animation === 'window' && weather === 'cold' ? 'cold' : state.animation, animTime);
  requestAnimationFrame(animationLoop);
}
