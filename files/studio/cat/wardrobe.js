const shade = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, Math.round(a < 0 ? v * (1 + a) : v + (255 - v) * a)));
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(f).map(v => v.toString(16).padStart(2, '0')).join('');
};
const SLEEVE_D = 'M114 184C99 195 89 214 94.5 233L126 222C125 210 124 198 126 188Z';
function sleeveSVG(c) {
  const dk = shade(c, -0.22), lt = shade(c, 0.3);
  return grp(
    path(SLEEVE_D, c, `stroke="${c}" stroke-width="1.2" stroke-linejoin="round"`) +
    path('M96 205C95 212 95 220 96 228L110 224C104 218 101 212 100 205Z', dk, 'opacity="0.18"') +
    strokePath('M125.5 190Q127 205 125 220', dk, 1.8, 'opacity="0.3"') +
    strokePath('M112 187C102 194 96 203 94 212', lt, 2, 'opacity="0.4"') +
    path('M95 226L125 218.6L124.6 214L94 221.4Z', shade(c, -0.14), `stroke="${shade(c, -0.14)}" stroke-width="1.2" stroke-linejoin="round"`),
    'clip-path="url(#sleeveClip)"'
  );
}

function getOutfitSVG(id) { return wardrobe.outfits[id] ?? ''; }
function getHeadwearSVG(id) { return wardrobe.headwear[id] ?? ''; }
function getPropSVG(id) { return wardrobe.props[id] ?? ''; }
