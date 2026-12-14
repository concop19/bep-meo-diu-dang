function getFaceSVG(expr, isBlinking) {
  const isCold = expr === 'cold';
  const cheekColor = isCold ? 'url(#blushCold)' : 'url(#blush)';
  const eye = (cx, cy, r = 9.6) => circle(cx, cy, r, 'url(#eyeIris)') + circle(cx - 3.3, cy - 3.5, r * 0.37, '#FFFFFF') + circle(cx + 3.4, cy + 3.7, r * 0.17, '#FFFFFF', 'opacity="0.85"');
  const noseColor = isCold ? '#8CC4E8' : '#E88A82';
  const cheeks = ellipse(160, 158, 30, 17, 'url(#muzzleShade)') +
                 ellipse(115, 148, 18, 10.5, cheekColor) + ellipse(205, 148, 18, 10.5, cheekColor);
  const nose = path('M 155 141 C 155 138, 165 138, 165 141 C 165 144, 160 147, 160 147 C 160 147, 155 144, 155 141 Z', noseColor) + ellipse(158.3, 140.2, 2.6, 1.1, '#FFFFFF', 'opacity="0.7"');

  if (expr === 'cold') {
    return cheeks +
      strokePath('M 122 127 L 138 133 L 122 139', '#4A2E1B', 3.8) +
      strokePath('M 198 127 L 182 133 L 198 139', '#4A2E1B', 3.8) +
      strokePath('M 145 157 Q 150 152 155 157 Q 160 162 165 157 Q 170 152 175 157', '#4A2E1B', 3.2) +
      nose;
  }
  if (expr === 'joy' || (expr === 'happy' && state.animation === 'wave')) {
    return cheeks +
      strokePath('M 122 135 C 126 125, 138 125, 142 135', '#4A2E1B', 4.2) +
      strokePath('M 178 135 C 182 125, 194 125, 198 135', '#4A2E1B', 4.2) +
      path('M 150 153 C 153 163, 167 163, 170 153 Z', '#E88479') +
      strokePath('M 146 151 C 151 156, 158 154, 160 148 C 162 154, 169 156, 174 151', '#4A2E1B', 3) +
      nose;
  }
  if (expr === 'surprised') {
    return cheeks +
      eye(132, 133, 10.6) + eye(188, 133, 10.6) +
      ellipse(160, 157, 6.5, 7.5, '#E88479') +
      nose;
  }
  if (expr === 'wink') {
    return cheeks +
      eye(132, 133) +
      strokePath('M 178 134 C 183 127, 193 127, 198 134', '#4A2E1B', 4) +
      path('M 150 153 C 153 163, 167 163, 170 153 Z', '#E88479') +
      strokePath('M 146 151 C 151 156, 158 154, 160 148 C 162 154, 169 156, 174 151', '#4A2E1B', 3) +
      nose;
  }
  const eyes = isBlinking
    ? strokePath('M 123 134 C 127 137, 137 137, 141 134 M 179 134 C 183 137, 193 137, 197 134', '#4A2E1B', 3.8)
    : eye(132, 133) + eye(188, 133);
  return cheeks + eyes +
    path('M 150 153 C 153 163, 167 163, 170 153 Z', '#E88479') +
    strokePath('M 146 151 C 151 156, 158 154, 160 148 C 162 154, 169 156, 174 151', '#4A2E1B', 3) +
    nose;
}
