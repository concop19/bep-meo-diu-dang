const FRIDGE_SPECS = {
  'fridge-1':  { body: '#DDECE2', shade: '#BED7C8', h: 342, r: 18, layout: 'double',    decor: 'magnet' },
  'fridge-2':  { body: '#F8D89E', shade: '#DAB370', h: 218, r: 15, layout: 'single',    decor: 'magnet', feet: 'tall' },
  'fridge-3':  { body: '#F2B8AF', shade: '#D39288', h: 342, r: 28, layout: 'single',    decor: 'magnet', handle: 'long' },
  'fridge-4':  { body: '#C0D8DE', shade: '#97B4BC', h: 334, r: 14, layout: 'double',    decor: 'hinges', handle: 'horiz' },
  'fridge-5':  { body: '#C4E0CB', shade: '#9DBFA6', h: 330, r: 14, layout: 'bottomDrw', decor: 'none' },
  'fridge-6':  { body: '#C5D3E0', shade: '#9BAFC2', h: 332, r: 12, layout: 'sideBySide',decor: 'none' },
  'fridge-7':  { body: '#C8E1DD', shade: '#9DBFB9', h: 336, r: 16, layout: 'french',    decor: 'none' },
  'fridge-8':  { body: '#C8D9C9', shade: '#9EB5A0', h: 326, r: 12, layout: 'glass',     decor: 'none' },
  'fridge-9':  { body: '#DABB93', shade: '#B8976D', h: 334, r: 10, layout: 'single',    decor: 'slats' },
  'fridge-10': { body: '#F8DCC2', shade: '#DAB797', h: 330, r: 18, layout: 'single',    decor: 'hinges', handle: 'horiz' },
  'fridge-11': { body: '#DBC6B5', shade: '#B9A08C', h: 208, r: 10, layout: 'single',    decor: 'vent' },
  'fridge-12': { body: '#CDD4AE', shade: '#A7AF85', h: 326, r: 10, layout: 'chamfer',   decor: 'none' },
  'fridge-13': { body: '#B4CAD6', shade: '#8EA8B7', h: 334, r: 14, layout: 'single',    decor: 'ribs' },
  'fridge-14': { body: '#F2C7A4', shade: '#D1A07B', h: 334, r: 22, layout: 'porthole',  decor: 'none' },
  'fridge-15': { body: '#BBD1C6', shade: '#94B0A2', h: 330, r: 14, layout: 'asym',      decor: 'none' },
  'fridge-16': { body: '#E1C9CA', shade: '#BEA2A4', h: 338, r: 14, layout: 'single',    decor: 'dispenser' },
  'fridge-17': { body: '#C6D3DE', shade: '#9DB0C2', h: 342, r: 14, layout: 'triple',    decor: 'none' },
  'fridge-18': { body: '#E7D5C6', shade: '#C5B09F', h: 334, r: 18, layout: 'single',    decor: 'hinges', feet: 'plinth' },
  'fridge-19': { body: '#B1CBC3', shade: '#8BA9A0', h: 296, r: 12, layout: 'slideGlass',decor: 'none' },
  'fridge-20': { body: '#CBA47F', shade: '#A57E5A', h: 312, r: 12, layout: 'single',    decor: 'icebox' }
};

function buildCartoonFridge(id) {
  const c = FRIDGE_SPECS[id] || FRIDGE_SPECS['fridge-1'];
  const topY = 636 - c.h;
  const innerH = c.h - 22;
  const s1 = topY + Math.round(innerH * 0.30);
  const s2 = topY + Math.round(innerH * 0.60);
  const s3 = topY + Math.round(innerH * 0.86);

  // Luminous cool interior with glossy glass shelves, eggs, milk & fruit
  let interior = rect(-12, topY + 4, 74, c.h - 5, c.shade, Math.min(c.r, 14)) +
    rect(-2, topY + 11, 55, innerH, 'url(#fridgeInnerGlow)', 9) +
    rect(-2, s1, 55, 5, '#FFFFFF', 2.5, 'opacity="0.92"') +
    rect(-2, s2, 55, 5, '#FFFFFF', 2.5, 'opacity="0.92"') +
    (c.h > 250 ? rect(-2, s3, 55, 5, '#FFFFFF', 2.5, 'opacity="0.92"') : '') +
    ellipse(14, s1 - 7, 5.5, 7.5, '#FFF7E4') +
    ellipse(27, s1 - 7, 5.5, 7.5, '#FFF7E4') +
    circle(12.5, s1 - 10, 1.6, '#FFFFFF') +
    rect(8, s2 - 30, 16, 29, '#FDE0A6', 4) +
    rect(8, s2 - 30, 16, 7, '#7EA699', 3) +
    rect(11, s2 - 21, 3, 15, '#FFFFFF', 1.5, 'opacity="0.72"') +
    circle(38, s2 - 11, 10, '#F2994A') +
    circle(35, s2 - 14, 2.6, '#FFF4D2');
  if (c.h > 250) {
    interior += circle(16, s3 - 10, 9.5, '#E87461') +
      circle(13, s3 - 13, 2.5, '#FFD8D0') +
      circle(36, s3 - 9, 8.5, '#9BC07E') +
      circle(33.5, s3 - 12, 2.2, '#E6F5D8');
  }

  // interior: back-wall light, shelf shadows, butter & jar
  interior += ellipse(25, topY + 18, 20, 6, '#FFFBE0', 'opacity="0.75"') +
    rect(-2, topY + 11, 6, innerH, '#FFFFFF', 3, 'opacity="0.4"') +
    rect(-2, s1 + 5, 55, 7, 'url(#shelfShadow)') + rect(-2, s2 + 5, 55, 7, 'url(#shelfShadow)') +
    (c.h > 250 ? rect(-2, s3 + 5, 55, 7, 'url(#shelfShadow)') : '') +
    rect(35, s1 - 9, 15, 9, '#FFE9A6', 2.5) + rect(35, s1 - 9, 15, 3, '#FFFFFF', 1.5, 'opacity="0.65"') +
    rect(44, s2 - 15, 9, 14, '#D9806A', 3) + rect(44, s2 - 17, 9, 3.5, '#FFFDF8', 1.7);
  const handleV = (x, y, h) =>
    rect(x + 2.2, y + 3, 8, h, '#5A4030', 4, 'opacity="0.16"') +
    rect(x, y, 8, h, 'url(#metalV)', 4) +
    rect(x + 1.4, y + 4, 1.8, Math.max(4, h - 8), '#FFFFFF', 0.9, 'opacity="0.9"') +
    FX.screw(x + 4, y + 4.5) + FX.screw(x + 4, y + h - 4.5);
  const handleH = (x, y, w) =>
    rect(x + 1.5, y + 3.5, w, 7, '#5A4030', 3.5, 'opacity="0.16"') +
    rect(x, y, w, 6.5, 'url(#metalH)', 3.2) +
    rect(x + 4, y + 1, w - 8, 1.6, '#FFFFFF', 0.8, 'opacity="0.85"') +
    FX.screw(x + 4, y + 3.3) + FX.screw(x + w - 4, y + 3.3);
  const gloss = (x, y, w, h) =>
    path(`M ${x + 4} ${y + 22} L ${x + w - 10} ${y + 4} L ${x + w - 2} ${y + 20} L ${x + 4} ${y + 44} Z`, 'url(#cartoonGloss)') +
    rect(x + 4, y + 10, 3.5, Math.max(12, h - 20), '#FFFFFF', 1.8, 'opacity="0.48"');

  const decorArt = () => {
    if (c.decor === 'magnet') {
      return grp(
        rect(26, topY + 48, 22, 28, '#FFFDF8', 4) +
        rect(31, topY + 58, 12, 2.5, '#E5D3BC', 1.2) +
        rect(31, topY + 64, 9, 2.5, '#E5D3BC', 1.2),
        `transform="rotate(-6, 36, ${topY + 62})"`
      ) +
      path(`M 42 ${topY + 40} C 42 ${topY + 35}, 48 ${topY + 35}, 49 ${topY + 39} C 50 ${topY + 35}, 56 ${topY + 35}, 56 ${topY + 40} C 56 ${topY + 45}, 49 ${topY + 49}, 49 ${topY + 49} C 49 ${topY + 49}, 42 ${topY + 45}, 42 ${topY + 40} Z`, '#F7949A') +
      (c.h > 250 ? circle(46, topY + 158, 7.5, '#F5B26B') + circle(43.5, topY + 157.5, 1.2, '#4A2E1B') + circle(48.5, topY + 157.5, 1.2, '#4A2E1B') : '');
    }
    if (c.decor === 'hinges') {
      return rect(-12, topY + 46, 14, 9, c.shade, 3) + rect(-12, topY + c.h - 62, 14, 9, c.shade, 3);
    }
    if (c.decor === 'slats') {
      return Array.from({ length: 6 }, (_, i) => rect(-4 + i * 11, topY + 14, 2.4, c.h - 28, c.shade, 1.2, 'opacity="0.65"')).join('');
    }
    if (c.decor === 'ribs') {
      return Array.from({ length: 7 }, (_, i) => rect(-6, topY + 28 + i * 42, 62, 3, c.shade, 1.5, 'opacity="0.65"')).join('');
    }
    if (c.decor === 'dispenser') {
      return rect(14, topY + 96, 32, 52, c.shade, 8) +
        rect(18, topY + 102, 24, 38, '#4F5E68', 6, 'opacity="0.28"') +
        rect(25, topY + 105, 10, 8, '#FFFDF8', 2.5) +
        rect(20, topY + 132, 20, 5, '#FFFDF8', 2, 'opacity="0.72"');
    }
    if (c.decor === 'vent') {
      return rect(4, topY + c.h - 24, 44, 7, c.shade, 3.5);
    }
    if (c.decor === 'icebox') {
      return Array.from({ length: 5 }, (_, i) => rect(-2 + i * 12, topY + 14, 2.5, c.h - 28, c.shade, 1.2, 'opacity="0.7"')).join('') +
        rect(-12, topY + 56, 15, 10, '#7D5C3E', 3) +
        rect(-12, topY + c.h - 68, 15, 10, '#7D5C3E', 3);
    }
    return '';
  };

  const doorPanel = (x, y, w, h, rx, cls, extra = '') =>
    grp(
      rect(x, y, w, h, c.body, rx) +
      path(`M ${x + w - 10} ${y + 2} C ${x + w - 3} ${y + 4}, ${x + w} ${y + 10}, ${x + w} ${y + rx} L ${x + w} ${y + h - rx} C ${x + w} ${y + h - 4}, ${x + w - 4} ${y + h}, ${x + w - 10} ${y + h} L ${x + w - 6} ${y + h - 6} L ${x + w - 6} ${y + 6} Z`, c.shade, 'opacity="0.85"') +
      gloss(x, y, w, h) + FX.panel(x, y, w, h, rx) + extra,
      `class="cab-panel ${cls}"`
    );

  let doors = '';
  if (c.layout === 'double') {
    const topH = Math.round(c.h * 0.35), botH = c.h - topH - 4;
    const h1 = c.handle === 'horiz' ? handleH(10, topY + topH - 18, 32) : handleV(12, topY + 34, 44);
    const h2 = c.handle === 'horiz' ? handleH(10, topY + topH + 22, 32) : handleV(12, topY + topH + 34, 56);
    doors = doorPanel(-14, topY, 78, topH, c.r, 'left', h1 + (c.decor === 'hinges' ? decorArt() : '')) +
            doorPanel(-14, topY + topH + 4, 78, botH, c.r, 'left', h2 + (c.decor === 'magnet' ? decorArt() : ''));
  } else if (c.layout === 'bottomDrw') {
    const topH = Math.round(c.h * 0.66), botH = c.h - topH - 4;
    doors = doorPanel(-14, topY, 78, topH, c.r, 'left', handleV(46, topY + 90, 48)) +
            doorPanel(-14, topY + topH + 4, 78, botH, c.r, 'pull', handleH(12, topY + topH + 20, 32));
  } else if (c.layout === 'sideBySide') {
    doors = doorPanel(-14, topY, 37, c.h, c.r, 'left', handleV(12, topY + 115, 58)) +
            doorPanel(26, topY, 38, c.h, c.r, 'right', handleV(30, topY + 115, 58));
  } else if (c.layout === 'asym') {
    doors = doorPanel(-14, topY, 46, c.h, c.r, 'left', handleV(20, topY + 110, 56)) +
            doorPanel(35, topY, 29, c.h, c.r, 'right', handleV(39, topY + 110, 56));
  } else if (c.layout === 'french') {
    const topH = Math.round(c.h * 0.68), botH = c.h - topH - 4;
    doors = doorPanel(-14, topY, 37, topH, c.r, 'left', handleV(12, topY + 86, 46)) +
            doorPanel(26, topY, 38, topH, c.r, 'right', handleV(30, topY + 86, 46)) +
            doorPanel(-14, topY + topH + 4, 78, botH, c.r, 'pull', handleH(12, topY + topH + 22, 32));
  } else if (c.layout === 'triple') {
    const h1 = Math.round(c.h * 0.28), h2 = Math.round(c.h * 0.28), h3 = c.h - h1 - h2 - 8;
    doors = doorPanel(-14, topY, 78, h1, c.r, 'left', handleV(46, topY + 26, 36)) +
            doorPanel(-14, topY + h1 + 4, 78, h2, c.r, 'left', handleV(46, topY + h1 + 30, 36)) +
            doorPanel(-14, topY + h1 + h2 + 8, 78, h3, c.r, 'left', handleV(46, topY + h1 + h2 + 44, 48));
  } else if (c.layout === 'glass' || c.layout === 'slideGlass') {
    const cls = c.layout === 'slideGlass' ? 'slide' : 'left';
    const winH = Math.round(c.h * 0.66);
    const win = rect(0, topY + 20, 50, winH, '#7EA6A1', 10) +
      rect(5, topY + 25, 40, winH - 10, '#CBE4DB', 7) +
      rect(11, topY + 62, 11, 36, '#E3B978', 3) +
      rect(28, topY + 54, 11, 44, '#8EAD9F', 3) +
      rect(11, topY + 126, 12, 34, '#E5927B', 3) +
      rect(28, topY + 132, 11, 28, '#B5C484', 3) +
      path(`M 8 ${topY + 38} L 42 ${topY + 26} L 42 ${topY + 46} L 8 ${topY + 62} Z`, 'url(#glassShine)');
    doors = doorPanel(-14, topY, 78, c.h, c.r, cls, win + handleV(52, topY + Math.round(c.h * 0.42), 50));
  } else if (c.layout === 'porthole') {
    const port = circle(25, topY + 104, 24, '#FFFDF8') +
      circle(25, topY + 104, 18.5, '#9ED0DB') +
      strokePath(`M 13 ${topY + 96} A 14 14 0 0 1 35 ${topY + 92}`, '#FFFFFF', 3.8, 'opacity="0.85"') +
      circle(33, topY + 114, 2.6, '#FFFFFF', 'opacity="0.68"');
    doors = doorPanel(-14, topY, 78, c.h, c.r, 'left', port + handleV(46, topY + 150, 54));
  } else if (c.layout === 'chamfer') {
    doors = grp(
      path(`M -4 ${topY} L 54 ${topY} L 64 ${topY + 14} L 64 ${636 - 10} L 54 636 L -14 636 L -14 ${topY + 12} Z`, c.body) +
      gloss(-14, topY, 78, c.h) + handleV(46, topY + 126, 56),
      'class="cab-panel left"'
    );
  } else {
    const hArt = c.handle === 'horiz'
      ? handleH(10, topY + Math.round(c.h * 0.45), 34)
      : handleV(46, topY + Math.round(c.h * 0.36), c.handle === 'long' ? 92 : 54);
    doors = doorPanel(-14, topY, 78, c.h, c.r, 'left', decorArt() + hArt);
  }

  const feet = c.feet === 'plinth'
    ? rect(-6, 632, 64, 8, c.shade, 3)
    : rect(0, 632, 12, c.feet === 'tall' ? 10 : 7, c.shade, 3.5) +
      rect(40, 632, 12, c.feet === 'tall' ? 10 : 7, c.shade, 3.5);

  return grp(
    FX.floor(26, 639, 44) +
    feet + interior +
    grp(doors, 'id="fridgeDoor" data-cabinet-door=""'),
    'filter="url(#softCartoonShadow)"'
  );
}
