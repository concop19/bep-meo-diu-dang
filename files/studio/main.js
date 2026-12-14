function initScenes() {
  initCollection();
  Object.entries(scenes).forEach(([id, label], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.scene = id;
    b.innerHTML = `<small>${String(i + 1).padStart(2, '0')}</small>${label}`;
    b.onclick = () => {
      if (innerWidth < 820 && $('phoneFrame').getBoundingClientRect().top < -80) $('phoneFrame').scrollIntoView({ block: 'start' });
      playScene(id);
    };
    $('sceneGrid').append(b);
  });
  $('weatherChoice').onchange = e => { weather = e.target.value; playScene('window'); };

  const cheek = $('cheekHit');
  let startX;
  cheek.onpointerdown = e => {
    e.stopPropagation();
    playScene('cheek');
    dragging = true;
    startX = e.clientX;
    cheek.setPointerCapture(e.pointerId);
  };
  cheek.onpointermove = e => { if (dragging) pull = Math.max(-26, Math.min(26, (e.clientX - startX) * 0.8)); };
  cheek.onlostpointercapture = () => { dragging = false; if (state.animation === 'cheek') setAnimation('idle'); };

  $('catPlacement').onclick = e => { if (e.target !== cheek) playScene('jump'); };
  $('phoneFrame').addEventListener('click', e => {
    if (e.target.closest('#potHotspot')) playScene('talk');
  });
}

window.onload = function () {
  initScenes();
  renderAnimButtons();
  switchTab('outfit');
  renderModularLayers();
  requestAnimationFrame(animationLoop);
};
