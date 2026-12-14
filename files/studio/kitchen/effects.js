// Shared finishing layers (shading, metal, wood, contact shadows)
const FX = {
  floor: (cx, cy, rx) => ellipse(cx, cy + 1, rx * 1.05, rx * 0.2, '#B89870', 'opacity="0.28"') +
    ellipse(cx, cy, rx * 0.82, rx * 0.12, '#8F6F4A', 'opacity="0.3"'),
  panel: (x, y, w, h, rx) => {
    const i = Math.max(2, rx * 0.6), iw = Math.max(6, w - i * 2);
    return rect(x, y, w, h, 'url(#panelSheen)', rx) +
      rect(x + i, y + 2.2, iw, 2.6, '#FFFFFF', 1.3, 'opacity="0.55"') +
      rect(x + i, y + h - 5, iw, 3, '#5A4030', 1.5, 'opacity="0.1"') +
      rect(x + 1.6, y + i, 1.8, Math.max(6, h - i * 2), '#FFFFFF', 0.9, 'opacity="0.35"');
  },
  screw: (x, y) => circle(x, y, 1.7, '#8E9AA2') + circle(x - 0.4, y - 0.4, 0.7, '#FFFFFF'),
  knob: (x, y, base) => circle(x + 0.9, y + 1.2, 3.8, '#5A4030', 'opacity="0.18"') + circle(x, y, 3.6, base) +
    circle(x, y, 2.5, 'url(#metalV)') + circle(x - 0.9, y - 1, 0.9, '#FFFFFF')
};
