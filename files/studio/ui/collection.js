const categoryNames = {
  fridge: 'Tủ lạnh', medicine: 'Tủ y tế', outfit: 'Trang phục',
  chair: 'Ghế', table: 'Bàn', fruit: 'Trái cây',
  floor: 'Sàn nhà', wall: 'Tường', frame: 'Viền cửa sổ'
};
const slotIds = { fridge: 'fridgeHotspot', medicine: 'medicineSlot', chair: 'chairSlot', table: 'kitchenTable', fruit: 'fruitSlot' };
const settings = {};
const category = $('collectionCategory');
const storageKey = 'dailymate.kitchen.v2';

function saveKitchen() {
  try { localStorage.setItem(storageKey, JSON.stringify(settings)); } catch {}
}

function paintMix(hex, amount) {
  const channels = [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16));
  return 'rgb(' + channels.map(n => Math.round(n + (amount > 0 ? 255 - n : n) * amount)).join(',') + ')';
}

function paintKitchen(key, color) {
  const fills = (selector, value) => document.querySelectorAll(selector).forEach(el => el.setAttribute('fill', value));
  if (key === 'wall') {
    const stops = $('wallGrad').querySelectorAll('stop');
    [0, 0.36, -0.075].forEach((shade, i) => stops[i].setAttribute('stop-color', paintMix(color, shade)));
    $('softTiles').lastElementChild.setAttribute('fill', paintMix(color, 0.12));
  } else if (key === 'floor') {
    fills('#floorBase', color);
    fills('.floor-joint', paintMix(color, -0.09));
  } else {
    fills('.frame', color);
    fills('.frame-shadow', paintMix(color, -0.12));
    fills('.frame-light', paintMix(color, 0.24));
    $('windowSash').lastElementChild.setAttribute('stroke', paintMix(color, 0.44));
  }
}

function getFurnitureArt(key, item) {
  const art = getFurnitureArtRaw(key, item);
  return art ? '<g filter="url(#softVolume)">' + art + '</g>' : art;
}
function getFurnitureArtRaw(key, item) {
  if (key === 'fridge') return buildCartoonFridge(item.id);
  if (key === 'medicine') return buildCartoonMedicine(item.id);
  if (key === 'chair') return buildCartoonChair(item.id);
  if (key === 'table') return buildCartoonTable(item.id);
  if (key === 'fruit') return buildCartoonFruit(item.id);
  return '';
}

function applyFurniture(key, item) {
  const slot = $(slotIds[key]);
  slot.innerHTML = getFurnitureArt(key, item);
  const door = slot.querySelector('[data-cabinet-door]');
  if (door) door.id = key === 'fridge' ? 'fridgeDoor' : 'medDoor';
}

function chooseItem(key, id) {
  const item = collection[key].find(option => option.id === id);
  if (!item) return;
  if (key === 'outfit') { selectOption('outfit', id); return; }
  if (item.color) paintKitchen(key, item.color);
  else applyFurniture(key, item);
  const changed = settings[key] !== id;
  settings[key] = id;
  saveKitchen();
  renderChoices();
  if (changed && !item.color) playScene('gift');
}

function itemPreview(key, item) {
  if (item.color) return `<span class="paint-chip" style="background:${item.color}"></span>`;
  const boxes = {
    fridge: '-20 284 96 364',
    medicine: '-4 -10 74 112',
    outfit: '102 177 116 97',
    chair: '-10 -44 102 188',
    table: '70 548 337 238',
    fruit: '0 -4 67 54'
  };
  let art = key === 'outfit' ? getOutfitSVG(item.id) : getFurnitureArt(key, item);
  art = art.replace(/ id="[^"]*"/g, '').replace(/ onclick="[^"]*"/g, '').replace(/ filter="[^"]*"/g, '');
  return `<svg aria-hidden="true" viewBox="${boxes[key]}">${art}</svg>`;
}

function renderChoices() {
  const key = category.value;
  if (!key) return;
  const grid = $('collectionChoices');
  const top = grid.scrollTop;
  grid.innerHTML = collection[key].map(item =>
    `<button type="button" data-item="${item.id}" aria-pressed="${settings[key] === item.id}">${itemPreview(key, item)}<span>${item.name}</span></button>`
  ).join('');
  grid.scrollTop = top;
}

function initCollection() {
  let stored = {};
  try { stored = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
  for (const { id, name } of collection.outfit) {
    if (!CATALOG.outfit.some(option => option.id === id)) {
      CATALOG.outfit.push({ id, name, icon: '👕' });
    }
  }
  for (const [key, label] of Object.entries(categoryNames)) {
    category.add(new Option(label, key));
    const item = collection[key].find(option => option.id === stored[key]) || collection[key][0];
    settings[key] = item.id;
    if (key === 'outfit') {
      if (stored.outfit === 'none') settings.outfit = 'none';
      state.outfit = settings.outfit;
    } else if (item.color) {
      paintKitchen(key, item.color);
    } else {
      applyFurniture(key, item);
    }
  }
  category.onchange = () => { renderChoices(); $('collectionChoices').scrollTop = 0; };
  $('collectionChoices').onclick = e => {
    const button = e.target.closest('button[data-item]');
    if (button) chooseItem(category.value, button.dataset.item);
  };
  renderChoices();
}
