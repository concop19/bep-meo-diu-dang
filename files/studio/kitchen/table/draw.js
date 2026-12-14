// --- 4. 20 TABLES (in #kitchenTable, tabletop aligned at y = 554..608) ---
const TABLE_SPECS = [
  { top: '#EED1A8', edge: '#DDB583', leg: '#C99B6B', style: 'counter' },
  { top: '#E8B37E', edge: '#C48D5B', leg: '#9B6F46', style: 'aframe' },
  { top: '#FAD0A1', edge: '#D4A87A', leg: '#A6815B', style: 'drawers' },
  { top: '#DC9A74', edge: '#B37856', leg: '#8A5B40', style: 'turned' },
  { top: '#DEC09D', edge: '#B89A78', leg: '#8F7558', style: 'shelf' },
  { top: '#EBB796', edge: '#C28F70', leg: '#7B828A', style: 'uframe' },
  { top: '#E7E4D3', edge: '#C4C0AC', leg: '#8F8B78', style: 'marble' },
  { top: '#E6AA7A', edge: '#BE8456', leg: '#91633F', style: 'tiles' },
  { top: '#E5B796', edge: '#BE9170', leg: '#916C50', style: 'bamboo' },
  { top: '#FFD3AA', edge: '#D6A880', leg: '#A37B58', style: 'towel' },
  { top: '#E8C98F', edge: '#C1A168', leg: '#8F774A', style: 'wheels' },
  { top: '#E4B27D', edge: '#BC8B58', leg: '#8E673E', style: 'cross' },
  { top: '#E8CAB0', edge: '#C0A289', leg: '#917762', style: 'oval' },
  { top: '#DCB58C', edge: '#B48E67', leg: '#876849', style: 'stump' },
  { top: '#FBC790', edge: '#D29E69', leg: '#A1754A', style: 'semi' },
  { top: '#DFAB7F', edge: '#B68359', leg: '#8A603E', style: 'louver' },
  { top: '#D9AE87', edge: '#B28862', leg: '#866446', style: 'hframe' },
  { top: '#E6B78B', edge: '#BE9066', leg: '#8F6A47', style: 'liveEdge' },
  { top: '#E5B890', edge: '#BD916B', leg: '#8E6B4C', style: 'dropleaf' },
  { top: '#CCC6AC', edge: '#A6A087', leg: '#7C7762', style: 'pedestal2' }
];

function buildCartoonTable(id) {
  const idx = Math.max(0, (parseInt(id.split('-')[1], 10) || 1) - 1);
  const c = TABLE_SPECS[idx] || TABLE_SPECS[0];
  const hi = '#FFFDF8';

  if (c.style === 'counter') {
    return rect(82, 608, 318, 175, '#C99B6B') +
      [138, 196, 254, 312].map(x => rect(x, 608, 3, 175, '#BC8D5D')).join('') +
      rect(82, 608, 318, 12, '#B38456') +
      path('M 74 592 L 96 554 L 398 554 L 398 592 Z', '#EED1A8') +
      rect(74, 592, 324, 16, '#DDB583', 6) +
      rect(100, 557, 286, 3.5, hi, 1.8, 'opacity="0.45"') +
      rect(108, 566, 84, 3, '#E3C196', 1.5) +
      rect(242, 578, 96, 3, '#E3C196', 1.5) +
      path('M 74 592 L 96 554 L 398 554 L 398 592 Z', 'url(#woodGrain)', 'opacity="0.5"') +
      rect(74, 592, 324, 3, '#FFFFFF', 1.5, 'opacity="0.3"') + rect(82, 608, 318, 14, 'url(#shelfShadow)') +
      [168, 280].map(x => FX.knob(x, 640, '#B38456')).join('');
  }

  let base = strokePath('M 32 44 L 20 218 M 286 44 L 302 218', c.leg, 12);
  if (c.style === 'aframe') {
    base = strokePath('M 48 44 L 10 218 M 46 52 L 84 218 M 272 44 L 238 218 M 276 52 L 312 218', c.leg, 11);
  } else if (c.style === 'uframe') {
    base = strokePath('M 22 46 V 214 H 66 V 46 M 266 46 V 214 H 308 V 46', c.leg, 11);
  } else if (c.style === 'cross') {
    base = strokePath('M 22 46 L 114 216 M 114 46 L 22 216 M 216 46 L 306 216 M 306 46 L 216 216', c.leg, 11);
  } else if (c.style === 'shelf' || c.style === 'hframe') {
    base += rect(20, 160, 280, 10, c.edge, 4);
  } else if (c.style === 'wheels') {
    base += circle(20, 214, 9, '#6F7478') + circle(20, 214, 3.5, hi) +
            circle(302, 214, 9, '#6F7478') + circle(302, 214, 3.5, hi);
  } else if (c.style === 'oval') {
    base = rect(142, 46, 32, 164, c.leg, 8) + rect(82, 202, 152, 14, c.leg, 6);
  } else if (c.style === 'stump') {
    base = path('M 114 44 Q 140 106 102 214 Q 158 202 214 214 Q 178 128 210 44 Z', c.leg) +
      strokePath('M 146 66 Q 160 120 138 186', c.edge, 4);
  } else if (c.style === 'pedestal2') {
    base = rect(64, 46, 16, 160, c.leg, 5) + rect(246, 46, 16, 160, c.leg, 5) +
      rect(38, 202, 68, 14, c.leg, 6) + rect(220, 202, 68, 14, c.leg, 6);
  } else if (c.style === 'turned') {
    base += ellipse(30, 84, 10, 12, c.edge) + ellipse(290, 84, 10, 12, c.edge) +
      ellipse(23, 176, 9, 11, c.edge) + ellipse(298, 176, 9, 11, c.edge);
  } else if (c.style === 'bamboo') {
    base = [26, 38, 276, 288].map(x => strokePath(`M ${x} 48 V 214`, c.edge, 7) +
      [82, 136, 188].map(y => rect(x - 4.5, y, 9, 3.5, c.leg, 1.5)).join('')).join('');
  }

  let apron = '';
  if (c.style === 'drawers' || c.style === 'towel' || c.style === 'tiles') {
    apron = rect(12, 50, 306, 58, c.edge, 6) +
      rect(20, 56, 140, 44, c.top, 5) + rect(72, 74, 36, 5, c.leg, 2.5) +
      rect(170, 56, 140, 44, c.top, 5) + rect(222, 74, 36, 5, c.leg, 2.5);
    if (c.style === 'towel') apron += rect(266, 76, 20, 32, '#CBE0C8', 4) + strokePath('M 268 82 H 284', hi, 2);
  } else if (c.style === 'louver') {
    apron = rect(16, 52, 296, 148, c.edge, 6) +
      Array.from({ length: 7 }, (_, i) => rect(26, 66 + i * 18, 124, 6, c.leg, 2.5) + rect(174, 66 + i * 18, 124, 6, c.leg, 2.5)).join('');
  }

  let topArt = path('M 0 38 L 22 0 H 326 V 40 Z', c.top) +
    rect(0, 38, 326, 15, c.edge, 6) +
    rect(26, 4, 286, 3.5, hi, 1.8, 'opacity="0.45"');
  if (c.style === 'oval' || c.style === 'stump' || c.style === 'semi') {
    topArt = ellipse(162, 28, 164, 25, c.edge) + ellipse(162, 22, 164, 23, c.top) +
      ellipse(130, 14, 70, 5, hi, 'opacity="0.32"');
  } else if (c.style === 'marble') {
    topArt += strokePath('M 24 22 Q 66 28 96 14 T 174 20 T 274 14', hi, 2.2, 'opacity="0.75"');
  } else if (c.style === 'tiles') {
    topArt += Array.from({ length: 10 }, (_, i) => strokePath(`M ${36 + i * 28} 2 L ${20 + i * 28} 36`, hi, 1.6, 'opacity="0.65"')).join('') +
      strokePath('M 14 16 H 320 M 6 29 H 322', hi, 1.6, 'opacity="0.65"');
  } else if (c.style === 'dropleaf') {
    topArt += strokePath('M 62 2 L 48 38 M 252 2 L 244 38', c.leg, 2, 'opacity="0.6"');
  }

  const round = c.style === 'oval' || c.style === 'stump' || c.style === 'semi';
  if (c.style !== 'marble' && c.style !== 'tiles') {
    topArt += round ? ellipse(162, 22, 164, 23, 'url(#woodGrain)', 'opacity="0.55"')
                    : path('M 0 38 L 22 0 H 326 V 40 Z', 'url(#woodGrain)', 'opacity="0.55"');
  }
  topArt += round ? ellipse(162, 36, 150, 5, '#3A2A1E', 'opacity="0.08"')
                  : rect(0, 38, 326, 3, '#FFFFFF', 1.5, 'opacity="0.3"') + rect(4, 49, 318, 4, '#3A2A1E', 2, 'opacity="0.1"');
  if (!round) topArt += rect(14, 53, 298, 9, 'url(#shelfShadow)');
  return grp(FX.floor(163, 219, 150) + base + apron + topArt, 'transform="translate(74, 554)"');
}
