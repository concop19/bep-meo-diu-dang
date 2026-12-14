// =========================================================================
// UI RENDERING & INTERACTIONS
// =========================================================================
function renderModularLayers() {
  const z2 = $('layer-z2'), z3 = $('layer-z3'), z4 = $('layer-z4'), z5 = $('layer-z5');
  if (z3) z3.innerHTML = getOutfitSVG(state.outfit);
  const fitted = z3 && z3.querySelector('[data-fit]');
  if (z3) { if (fitted) z3.setAttribute('clip-path', 'url(#bodyClip)'); else z3.removeAttribute('clip-path'); }
  const sc = z3 && z3.querySelector('[data-sleeve]');
  const sleeves = sc ? sleeveSVG(sc.getAttribute('data-sleeve')) : '';
  const slL = $('layer-sleeve-l'), slR = $('layer-sleeve-r');
  if (slL) { slL.innerHTML = sleeves; slL.classList.toggle('layer-off', !state.layers.z3); }
  if (slR) { slR.innerHTML = sleeves ? `<g transform="translate(320 0) scale(-1 1)">${sleeves}</g>` : ''; slR.classList.toggle('layer-off', !state.layers.z3); }
  if (z4) z4.innerHTML = getHeadwearSVG(state.headwear);
  if (z5) z5.innerHTML = getPropSVG(state.prop);

  lastFaceKey = '';
  const activeExpr = sceneFace();
  if (z2) z2.innerHTML = getFaceSVG(activeExpr, false);

  $('layer-z0').classList.toggle('layer-off', !state.layers.z0);
  document.querySelectorAll('.layer-z1-group').forEach(el => el.classList.toggle('layer-off', !state.layers.z1));
  z2.classList.toggle('layer-off', !state.layers.z2);
  z3.classList.toggle('layer-off', !state.layers.z3);
  z4.classList.toggle('layer-off', !state.layers.z4);
  z5.classList.toggle('layer-off', !state.layers.z5);

  const mini = $('miniAvatarContainer');
  const headBaseEl = document.querySelector('#rig-head .layer-z1-group');
  if (mini && headBaseEl) {
    mini.innerHTML = `<svg viewBox="76 30 168 164">${headBaseEl.innerHTML.replace(/ id="[^"]+"/g, '')}${getFaceSVG(activeExpr, false)}${getHeadwearSVG(state.headwear)}</svg>`;
  }
}

function renderAnimButtons() {
  document.querySelectorAll('.anim-btn').forEach(btn => {
    btn.classList.toggle('active-btn', btn.dataset.anim === state.animation);
  });
}

function switchTab(tab) {
  state.activeTab = tab;
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active-tab', btn.dataset.tab === tab);
  });
  renderTabContent();
}

function renderTabContent() {
  const container = $('tabContent');
  const items = CATALOG[state.activeTab] || [];
  const currentVal = state.activeTab === 'face' ? state.faceMode : state[state.activeTab];
  container.innerHTML = items.map(item => `
    <button type="button" onclick="selectOption('${state.activeTab}', '${item.id}')" class="opt-card btn-press ${item.id === currentVal ? 'selected' : ''}">
      <span class="opt-icon">${item.icon}</span>
      <span class="opt-name">${item.name}</span>
    </button>
  `).join('');
}

function setAnimation(anim) {
  if (state.animation === 'spin') finishTurn();
  animTime = 0;
  travelX = 0;
  turnScale = 1;
  pull = 0;
  $('speech').textContent = '';
  $('cheekSkin').removeAttribute('transform');
  if (state.animation === 'market' && marketChanged) restoreMarket();
  state.animation = anim;
  document.querySelectorAll('#sceneGrid button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.scene === anim)));
  renderAnimButtons();
  renderModularLayers();
}

function selectOption(tab, id) {
  if (state.animation === 'market') setAnimation('idle');
  const isNew = tab !== 'face' && id !== 'none' && !equipped.has(tab + id);
  equipped.add(tab + id);
  if (tab === 'face') state.faceMode = id;
  else state[tab] = id;
  if (tab === 'outfit') {
    settings.outfit = id;
    saveKitchen();
    if (category.value === 'outfit') renderChoices();
  }
  if (isNew) playScene('gift');
  state.clickBounce = 0.7;
  renderModularLayers();
  renderTabContent();
}

function togglePatrol(checked) { state.patrolEnabled = checked; }
function toggleBones(checked) { $('kitchenSceneSVG').classList.toggle('show-bones', checked); }
function toggleLayer(key, checked) { state.layers[key] = checked; renderModularLayers(); }
function setCatScale(val) {
  state.catScale = parseFloat(val);
  $('scaleLabel').textContent = `${state.catScale.toFixed(2)}x`;
}

function onPotClick() {
  const pot = $('potHotspot');
  pot.classList.add('steam-boost');
  setTimeout(() => pot.classList.remove('steam-boost'), 1600);
  spawnBurst(70, 62, ['✨', '🍲', '♨️', '🌿']);
}

function spawnBurst(leftPct, topPct, symbols) {
  const layer = $('burstLayer');
  for (let i = 0; i < 8; i++) {
    const el = document.createElement('span');
    el.className = 'burst-particle';
    el.textContent = symbols[i % symbols.length];
    el.style.left = `${leftPct}%`;
    el.style.top = `${topPct}%`;
    const angle = (Math.PI * 2 * i) / 8;
    const dist = 34 + Math.random() * 26;
    el.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
    el.style.setProperty('--ty', `${Math.sin(angle) * dist - 16}px`);
    layer.appendChild(el);
    setTimeout(() => el.remove(), 760);
  }
}
