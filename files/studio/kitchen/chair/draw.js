// --- 3. 20 CHAIRS (in #chairSlot at translate(294, 626)) ---
const CHAIR_SPECS = [
  { seat: '#DFB889', shade: '#B88758', legs: 'stool',   seatShape: 'round' },
  { seat: '#F3D4B8', shade: '#C49F80', legs: 'taper',   seatShape: 'square' },
  { seat: '#D8C2B0', shade: '#A68E7B', legs: 'taper',   seatShape: 'tri' },
  { seat: '#C6CDA7', shade: '#929A74', legs: 'taper',   back: 'spindle', seatShape: 'square' },
  { seat: '#AEC4D0', shade: '#7E96A3', legs: 'taper',   back: 'ladder',  seatShape: 'square' },
  { seat: '#EDC1A0', shade: '#B88B6A', legs: 'taper',   back: 'xback',   seatShape: 'square' },
  { seat: '#C8E0D3', shade: '#8FA89B', legs: 'taper',   seatShape: 'rattan' },
  { seat: '#DFC5C6', shade: '#AD9293', legs: 'taper',   back: 'cushion', seatShape: 'square' },
  { seat: '#C1CEDB', shade: '#8E9CA9', legs: 'sled',    seatShape: 'square' },
  { seat: '#F6E2D1', shade: '#B5A190', legs: 'pedestal',seatShape: 'round' },
  { seat: '#AAC5BD', shade: '#7A968E', legs: 'aframe',  seatShape: 'square' },
  { seat: '#D5A77C', shade: '#9B714D', legs: 'taper',   back: 'fan',     seatShape: 'round' },
  { seat: '#C1D9C2', shade: '#8BA68C', legs: 'foldX',   seatShape: 'square' },
  { seat: '#F5D297', shade: '#BC9962', legs: 'box',     seatShape: 'square' },
  { seat: '#E6B2A9', shade: '#B07D75', legs: 'pedestal',back: 'armrest', seatShape: 'square' },
  { seat: '#BBD2D8', shade: '#88A0A7', legs: 'taper',   back: 'panel',   seatShape: 'square' },
  { seat: '#D0EFDE', shade: '#92B2A1', legs: 'taper',   back: 'fan',     seatShape: 'round' },
  { seat: '#C4D2DF', shade: '#8E9CA9', legs: 'taper',   back: 'leaf',    seatShape: 'round' },
  { seat: '#C5DFDB', shade: '#8FAEA9', legs: 'drum',    seatShape: 'drum' },
  { seat: '#C5D6C6', shade: '#8FA390', legs: 'taper',   back: 'wide',    seatShape: 'bench' }
];

function buildCartoonChair(id) {
  const idx = Math.max(0, (parseInt(id.split('-')[1], 10) || 1) - 1);
  const c = CHAIR_SPECS[idx] || CHAIR_SPECS[0];
  const hi = '#FFFDF8';

  let legs = '';
  if (c.legs === 'stool') {
    legs = path('M 14 22 L 4 136 L 16 136 L 24 24 Z', '#B88758') +
      path('M 68 22 L 78 136 L 66 136 L 58 24 Z', '#A67649') +
      rect(14, 76, 54, 8, '#9E6E42', 3);
  } else if (c.legs === 'pedestal') {
    legs = rect(35, 30, 12, 98, c.shade, 4) + ellipse(41, 129, 28, 6, c.shade);
  } else if (c.legs === 'sled') {
    legs = strokePath('M 10 30 V 118 Q 10 130 22 130 H 60 Q 72 130 72 118 V 30', c.shade, 6.5);
  } else if (c.legs === 'foldX') {
    legs = strokePath('M 10 30 L 72 130 M 72 30 L 10 130', c.shade, 7);
  } else if (c.legs === 'box') {
    legs = rect(8, 28, 66, 102, c.seat, 8) + rect(25, 52, 32, 10, c.shade, 5);
  } else if (c.legs === 'drum') {
    legs = path('M 15 24 Q 24 54 14 82 Q 6 112 20 131 Q 41 138 62 131 Q 76 112 68 82 Q 58 54 67 24 Z', c.seat) +
      strokePath('M 18 90 Q 41 100 64 90', hi, 3.5, 'opacity="0.8"');
  } else {
    legs = strokePath('M 17 30 L 8 130 M 65 30 L 74 130', c.shade, 8) +
      strokePath('M 26 30 L 21 114 M 56 30 L 61 114', c.shade, 5.5, 'opacity="0.72"') +
      strokePath('M 14 88 H 68', c.shade, 5);
    if (c.legs === 'aframe') legs += strokePath('M 12 94 L 41 34 L 70 94', c.seat, 4.5);
  }

  let back = '';
  if (c.back === 'spindle') {
    back = strokePath('M 12 24 V -26 M 70 24 V -26', c.shade, 5) +
      [20, 33, 46, 58].map(x => rect(x, -26, 5, 44, c.seat, 2.5)).join('') +
      rect(8, -32, 66, 9, c.shade, 4.5);
  } else if (c.back === 'ladder') {
    back = strokePath('M 12 24 V -28 M 70 24 V -28', c.shade, 5.5) +
      [-28, -14, 0].map(y => rect(10, y, 62, 8, c.seat, 4)).join('');
  } else if (c.back === 'xback') {
    back = strokePath('M 12 24 V -28 M 70 24 V -28', c.shade, 5.5) +
      strokePath('M 14 -24 L 68 12 M 68 -24 L 14 12', c.seat, 5.5) +
      rect(8, -32, 66, 9, c.shade, 4.5);
  } else if (c.back === 'cushion') {
    back = strokePath('M 12 24 V -24 M 70 24 V -24', c.shade, 5) +
      rect(8, -32, 66, 42, c.shade, 14) + rect(11, -30, 60, 36, c.seat, 12) +
      strokePath('M 18 -24 H 52', hi, 3, 'opacity="0.65"');
  } else if (c.back === 'fan') {
    back = path('M 10 6 Q -2 -26 18 -30 Q 28 -42 41 -36 Q 54 -42 64 -30 Q 84 -26 72 6 Z', c.seat) +
      strokePath('M 41 6 L 20 -24 M 41 6 V -34 M 41 6 L 62 -24', c.shade, 2.2);
  } else if (c.back === 'leaf') {
    back = path('M 14 8 Q 6 -36 68 -34 Q 76 8 14 8 Z', c.seat) + strokePath('M 18 5 L 60 -26', c.shade, 3);
  } else if (c.back === 'armrest') {
    back = strokePath('M 4 30 V 6 Q 4 -4 18 -4 M 78 30 V 6 Q 78 -4 64 -4', c.seat, 7) +
      rect(10, -26, 62, 16, c.seat, 7);
  } else if (c.back === 'panel' || c.back === 'wide') {
    back = strokePath('M 12 24 V -26 M 70 24 V -26', c.shade, 5) + rect(4, -30, 74, 24, c.seat, 8);
  }

  let seat = '';
  if (c.seatShape === 'round' || c.seatShape === 'rattan' || c.seatShape === 'drum') {
    seat = ellipse(41, 22, 40, 13, c.shade) + ellipse(41, 17, 39, 12, c.seat) +
      ellipse(32, 13, 16, 3.5, hi, 'opacity="0.45"');
    if (c.seatShape === 'rattan') {
      seat += strokePath('M 14 17 H 68 M 20 12 L 62 22 M 20 22 L 62 12', c.shade, 1.3, 'opacity="0.65"');
    }
  } else if (c.seatShape === 'tri') {
    seat = path('M 41 8 L 79 26 Q 82 34 74 35 H 8 Q 0 34 3 26 Z', c.seat);
  } else if (c.seatShape === 'bench') {
    seat = rect(-6, 18, 94, 16, c.shade, 6) + rect(-6, 14, 94, 14, c.seat, 6) +
      rect(2, 16, 62, 3, hi, 1.5, 'opacity="0.5"');
  } else {
    seat = rect(1, 18, 80, 18, c.shade, 7) + rect(1, 14, 80, 15, c.seat, 7) +
      rect(8, 16, 54, 3, hi, 1.5, 'opacity="0.5"');
  }

  const dash = 'fill="none" stroke="#FFFDF8" stroke-width="1.3" stroke-dasharray="3 3" stroke-linecap="round" opacity="0.65"';
  let chairDetail = '';
  if (c.seatShape === 'round' || c.seatShape === 'drum') chairDetail = `<ellipse cx="41" cy="17" rx="31" ry="8.5" ${dash}/>`;
  else if (c.seatShape === 'bench') chairDetail = `<rect x="2" y="16.5" width="80" height="9" rx="4" ${dash}/>`;
  else if (c.seatShape === 'square') chairDetail = `<rect x="8" y="18" width="66" height="8" rx="4" ${dash}/>`;
  if (c.seatShape !== 'rattan') chairDetail += ellipse(41, 33, 36, 3, '#3A2A1E', 'opacity="0.08"');
  if (c.legs === 'taper' || c.legs === 'stool') chairDetail += ellipse(8, 131, 5.5, 2.4, '#6B5444') + ellipse(74, 131, 5.5, 2.4, '#6B5444');
  return grp(
    FX.floor(41, 136, 40) + legs + back + seat + chairDetail,
    'filter="url(#softCartoonShadow)"'
  );
}
