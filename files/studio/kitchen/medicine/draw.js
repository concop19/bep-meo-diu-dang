// --- 2. 20 MEDICINE CABINETS (True 1:1 scale: 0..66 x 0..94, placed at x=316) ---
const MED_SPECS = {
  'medicine-1':  { body: '#F5EDE0', shade: '#D9CBB6', h: 94, r: 12, layout: 'right',  style: 'classic' },
  'medicine-2':  { body: '#C2D0DC', shade: '#99ACB9', h: 90, r: 8,  layout: 'right',  style: 'glass' },
  'medicine-3':  { body: '#C6DFDB', shade: '#9BBDB8', h: 96, r: 22, layout: 'right',  style: 'arch' },
  'medicine-4':  { body: '#C6D7C7', shade: '#9DB39F', h: 86, r: 10, layout: 'double', style: 'classic' },
  'medicine-5':  { body: '#D4B68C', shade: '#B29268', h: 76, r: 10, layout: 'flap',   style: 'classic' },
  'medicine-6':  { body: '#F5D8BC', shade: '#D4B394', h: 74, r: 10, layout: 'slide',  style: 'classic' },
  'medicine-7':  { body: '#D9C4B3', shade: '#B69E8B', h: 88, r: 12, layout: 'right',  style: 'mirror' },
  'medicine-8':  { body: '#C8CFA9', shade: '#A3AA82', h: 88, r: 8,  layout: 'right',  style: 'mesh' },
  'medicine-9':  { body: '#AFC5D1', shade: '#89A1B0', h: 92, r: 8,  layout: 'right',  style: 'slats' },
  'medicine-10': { body: '#ECC3A2', shade: '#CA9E7C', h: 86, r: 14, layout: 'right',  style: 'label' },
  'medicine-11': { body: '#B8CEC3', shade: '#92AC9F', h: 66, r: 8,  layout: 'triple', style: 'classic' },
  'medicine-12': { body: '#DEC5C6', shade: '#BA9EA0', h: 90, r: 8,  layout: 'right',  style: 'roof' },
  'medicine-13': { body: '#C2CFD9', shade: '#9AAAB8', h: 94, r: 10, layout: 'drawer', style: 'classic' },
  'medicine-14': { body: '#E3D1C2', shade: '#C0AB9A', h: 90, r: 14, layout: 'right',  style: 'mirror' },
  'medicine-15': { body: '#ACC7BF', shade: '#87A69D', h: 84, r: 10, layout: 'half',   style: 'classic' },
  'medicine-16': { body: '#C89F79', shade: '#A37B56', h: 94, r: 10, layout: 'right',  style: 'rack' },
  'medicine-17': { body: '#C2D9C3', shade: '#9BB79D', h: 96, r: 10, layout: 'stack',  style: 'classic' },
  'medicine-18': { body: '#F5D399', shade: '#D4AF72', h: 92, r: 10, layout: 'right',  style: 'chamfer' },
  'medicine-19': { body: '#E6B4AB', shade: '#C59087', h: 86, r: 8,  layout: 'roll',   style: 'ribs' },
  'medicine-20': { body: '#BCD3D9', shade: '#94B0B8', h: 72, r: 10, layout: 'right',  style: 'suitcase' }
};

function buildCartoonMedicine(id) {
  const c = MED_SPECS[id] || MED_SPECS['medicine-1'];
  const topY = 94 - c.h;
  const shelfY = topY + Math.round(c.h * 0.56);
  const cross = (cx, cy, s = 1) =>
    rect(cx - 4 * s, cy - 12 * s, 8 * s, 24 * s, '#E57368', 3 * s) +
    rect(cx - 12 * s, cy - 4 * s, 24 * s, 8 * s, '#E57368', 3 * s) +
    circle(cx - 2 * s, cy - 7 * s, 1.4 * s, '#FFFDF8', 'opacity="0.7"');

  const interior = rect(0, topY, 66, c.h, '#FFFDF8', c.r) +
    rect(5, topY + 6, 56, c.h - 12, 'url(#medInnerGlow)', 7) +
    rect(7, shelfY, 52, 4, '#FFFDF8', 2) +
    rect(12, shelfY - 22, 14, 21, '#E7A085', 4) +
    rect(14, shelfY - 25, 10, 4, '#FFFDF8', 2) +
    rect(14.5, shelfY - 18, 2.5, 11, '#FFFDF8', 1.2, 'opacity="0.6"') +
    rect(36, shelfY - 28, 13, 27, '#96B5A1', 4) +
    rect(37, shelfY - 31, 11, 4, '#FAF6E9', 2) +
    rect(38.5, shelfY - 24, 2.5, 15, '#FFFDF8', 1.2, 'opacity="0.6"') +
    rect(14, topY + c.h - 24, 24, 14, '#F6DFB7', 3) +
    rect(14, topY + c.h - 24, 24, 4, '#FFFFFF', 2, 'opacity="0.5"') +
    circle(46, topY + c.h - 18, 3.2, '#E57368') + circle(53, topY + c.h - 16, 3.2, '#FFD166') +
    circle(45, topY + c.h - 19.2, 1, '#FFFFFF', 'opacity="0.8"') +
    rect(7, shelfY + 4, 52, 6, 'url(#shelfShadow)') + rect(7, topY + 6, 4, c.h - 12, '#3A2A1E', 2, 'opacity="0.07"') +
    rect(16, shelfY - 14, 6, 7, '#FFFDF8', 1.5) + rect(39, shelfY - 17, 7, 6, '#FFFDF8', 1.5, 'opacity="0.85"');

  let extraTop = '';
  if (c.style === 'suitcase') extraTop = strokePath(`M 22 ${topY + 2} V ${topY - 7} Q 33 ${topY - 14} 44 ${topY - 7} V ${topY + 2}`, '#8C6A52', 3.5);
  else if (c.style === 'roof') extraTop = path(`M -3 ${topY + 8} L 33 ${topY - 10} L 69 ${topY + 8} Z`, c.shade);

  const panelFace = (x, y, w, h, cls, innerExtra = '') =>
    grp(
      rect(x, y, w, h, c.body, Math.min(c.r - 2, 10)) +
      path(`M ${x + 2} ${y + 12} L ${x + w - 8} ${y + 2} L ${x + w} ${y + 12} L ${x + 2} ${y + 28} Z`, 'url(#cartoonGloss)') + FX.panel(x, y, w, h, Math.min(c.r - 2, 10)) +
      innerExtra,
      `class="cab-panel ${cls}"`
    );

  const midY = topY + Math.round(c.h * 0.5);
  let styleExtra = cross(33, midY, 0.95);
  if (c.style === 'glass') {
    styleExtra = rect(11, topY + 13, 44, c.h - 28, '#9BC3BE', 6, 'opacity="0.55"') +
      path(`M 13 ${topY + 26} L 46 ${topY + 15} L 52 ${topY + 24} L 13 ${topY + 38} Z`, 'url(#glassShine)') +
      cross(33, topY + Math.round(c.h * 0.48), 0.85);
  } else if (c.style === 'mirror') {
    const my = topY + Math.round(c.h * 0.46);
    styleExtra = circle(33, my, 17, '#FFFDF8') + circle(33, my, 13.5, '#A9D2DB') +
      strokePath(`M 24 ${my - 6} A 10 10 0 0 1 39 ${my - 8}`, '#FFFFFF', 2.5) +
      cross(33, my, 0.65);
  } else if (c.style === 'mesh') {
    styleExtra = rect(12, topY + 14, 42, c.h - 28, '#B5D1C5', 5, 'opacity="0.65"') +
      strokePath(`M 14 ${topY + 24} L 52 ${topY + 36} M 14 ${topY + 38} L 52 ${topY + 50} M 14 ${topY + 52} L 52 ${topY + 64}`, '#FFFDF8', 1.3) +
      cross(33, midY, 0.8);
  } else if (c.style === 'slats') {
    styleExtra = Array.from({ length: 5 }, (_, i) => rect(14 + i * 9, topY + 12, 2, c.h - 24, c.shade, 1, 'opacity="0.65"')).join('') + cross(33, midY, 0.85);
  } else if (c.style === 'ribs') {
    styleExtra = Array.from({ length: 5 }, (_, i) => rect(11, topY + 18 + i * 12, 44, 2, c.shade, 1, 'opacity="0.65"')).join('') + cross(33, midY, 0.85);
  } else if (c.style === 'label') {
    styleExtra = rect(21, topY + 14, 24, 7, '#FFFDF8', 2.5) + cross(33, topY + Math.round(c.h * 0.54), 0.85);
  } else if (c.style === 'rack') {
    styleExtra = rect(12, topY + c.h - 28, 42, 7, c.shade, 2.5) +
      rect(17, topY + c.h - 38, 9, 12, '#E39A82', 2.5) + cross(33, topY + Math.round(c.h * 0.36), 0.8);
  }

  const knob = (x, y) => FX.knob(x, y, c.shade);

  let doors = '';
  if (c.layout === 'double') {
    doors = panelFace(6, topY + 6, 26, c.h - 12, 'left', cross(19, topY + Math.round(c.h * 0.48), 0.55) + knob(27, topY + Math.round(c.h * 0.72))) +
            panelFace(34, topY + 6, 26, c.h - 12, 'right', cross(47, topY + Math.round(c.h * 0.48), 0.55) + knob(39, topY + Math.round(c.h * 0.72)));
  } else if (c.layout === 'triple') {
    doors = panelFace(6, topY + 6, 17, c.h - 12, 'left', cross(14.5, midY, 0.42)) +
            panelFace(24.5, topY + 6, 17, c.h - 12, 'right', cross(33, midY, 0.42)) +
            panelFace(43, topY + 6, 17, c.h - 12, 'right', cross(51.5, midY, 0.42));
  } else if (c.layout === 'drawer') {
    const topH = Math.round((c.h - 15) * 0.65);
    doors = panelFace(6, topY + 6, 54, topH, 'right', cross(33, topY + 6 + Math.round(topH * 0.5), 0.85) + knob(13, topY + 6 + Math.round(topH * 0.5))) +
            panelFace(6, topY + 9 + topH, 54, c.h - 15 - topH, 'pull', rect(23, topY + c.h - 18, 20, 3.5, '#FFFDF8', 1.7));
  } else if (c.layout === 'stack') {
    const topH = Math.round((c.h - 15) * 0.38);
    doors = panelFace(6, topY + 6, 54, topH, 'right', knob(13, topY + 6 + Math.round(topH * 0.5))) +
            panelFace(6, topY + 9 + topH, 54, c.h - 15 - topH, 'right', cross(33, topY + 9 + topH + Math.round((c.h - 15 - topH) * 0.5), 0.85) + knob(13, topY + 9 + topH + Math.round((c.h - 15 - topH) * 0.5)));
  } else if (c.layout === 'half') {
    doors = panelFace(6, topY + 6, 28, c.h - 12, 'left', cross(20, midY, 0.6) + knob(28, midY));
  } else {
    doors = panelFace(6, topY + 6, 54, c.h - 12, c.layout, styleExtra + knob(13, midY));
  }

  return grp(rect(3, topY + 5, 66, c.h, '#8A6A4A', c.r, 'opacity="0.13"') + extraTop + interior + grp(doors, 'id="medDoor" data-cabinet-door=""'), 'filter="url(#softCartoonShadow)"');
}
