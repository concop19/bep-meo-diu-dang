// --- 5. 20 FRUITS (in #fruitSlot at translate(314, 534)) ---
function buildCartoonFruit(id) {
  const sh = ellipse(33, 46, 36, 7, '#B89870', 'opacity="0.3"') + ellipse(33, 44, 34, 6.5, '#FFFDF8') + ellipse(33, 43.5, 27, 4.6, '#F1E4CE') +
    ellipse(33, 42.5, 22, 3, '#8A6A4A', 'opacity="0.25"');
  const leaf = (x, y) => grp(
    path('M0 0 Q3 -12 16 -10 Q13 2 0 0 Z', '#82A871') +
    strokePath('M2 -1 Q8 -5 13 -8', '#B7D6A7', 1.3),
    `transform="translate(${x} ${y})"`
  );
  const spec = (x, y, r = 2.8) => circle(x, y, r, '#FFFDF8', 'opacity="0.85"');

  const map = {
    'fruit-1':  sh + path('M30 13 C9 2 3 28 16 40 Q24 46 31 41 Q43 46 51 31 Q59 8 42 10 Q35 10 30 13 Z', '#E67763') +
      path('M40 12 C51 16 52 33 38 42 Q47 41 51 31 Q57 14 40 12 Z', '#CC5F4D') +
      strokePath('M16 19 C14 25 15 31 19 34', '#FFF9F0', 3, 'opacity="0.68"') + spec(21, 15, 2.2) +
      strokePath('M30 13 Q29 7 33 2', '#84634F', 2.6) + leaf(32, 9),
    'fruit-2':  sh + path('M31 7 Q24 7 24 15 Q24 22 17 28 Q5 43 31 45 Q55 45 47 30 Q37 19 37 13 Q36 7 31 7 Z', '#ACC476') +
      path('M36 14 Q47 26 47 34 Q45 44 33 45 Q47 43 47 30 Z', '#92AA5F') + spec(24, 28, 3) +
      strokePath('M31 8 Q30 3 34 0', '#84634F', 2.4) + leaf(33, 8),
    'fruit-3':  sh + strokePath('M16 29 Q23 16 36 3 Q36 10 45 25', '#84634F', 2.2) + leaf(35, 5) +
      circle(16, 33, 11.5, '#D46560') + spec(12.5, 29, 2.8) +
      circle(45, 29, 12, '#BC555E') + spec(41, 25, 3),
    'fruit-4':  sh +
      grp(path('M5 21 Q25 47 51 15 Q46 44 18 40 Q8 37 5 21 Z', '#E8B458'), 'transform="translate(0 1)"') +
      grp(path('M5 21 Q25 47 51 15 Q46 44 18 40 Q8 37 5 21 Z', '#F8CD6A'), 'transform="translate(5 -4)"') +
      grp(path('M5 21 Q25 47 51 15 Q46 44 18 40 Q8 37 5 21 Z', '#FCE08B') +
        strokePath('M16 31 Q28 33 42 22', '#FFFDF8', 2.2, 'opacity="0.7"'), 'transform="translate(10 -8)"') +
      rect(57, 2, 5, 7, '#84634F', 2),
    'fruit-5':  sh + [[21,16,'#987BA8'],[34,14,'#AF92BC'],[46,16,'#8A6FA0'],[15,24,'#987BA8'],[29,24,'#AF92BC'],[42,26,'#8A6FA0'],[22,33,'#987BA8'],[35,34,'#AF92BC'],[28,41,'#8A6FA0']]
      .map(([x, y, f]) => circle(x, y, 7.5, f) + spec(x - 2.2, y - 2.2, 1.8)).join('') +
      leaf(28, 10) + strokePath('M30 11 Q31 5 38 3', '#84634F', 2.2),
    'fruit-6':  sh + circle(22, 24, 18, '#F2A456') +
      path('M34 12 C42 20 39 36 24 41 C34 40 41 28 34 12 Z', '#DC8B3E') + spec(15, 17, 3.5) + leaf(21, 9) +
      path('M27 27 H61 Q58 51 32 37 Z', '#ED9550') +
      path('M31 29 H56 Q52 44 34 36 Z', '#FFE0A6') +
      strokePath('M43 29 L37 37 M43 29 L51 35', '#FFFDF8', 1.8),
    'fruit-7':  sh + path('M4 38 L38 4 L61 39 Q34 49 4 38 Z', '#7FA371') +
      path('M8 35 L38 4 L58 36 Q34 44 8 35 Z', '#FAE2B4') +
      path('M11 32 L38 4 L56 33 Q35 40 11 32 Z', '#EC7E76') + spec(36, 12, 2.2) +
      [[25,28],[33,20],[42,26],[48,31]].map(([x, y]) => ellipse(x, y, 1.3, 2.2, '#5A3F2B')).join(''),
    'fruit-8':  sh + path('M30 16 L17 6 L27 8 L29 -2 L35 8 L44 0 L41 12 L49 9 L39 19 Z', '#82A470') +
      ellipse(34, 28, 17, 18.5, '#EBB962') +
      strokePath('M21 20 L39 40 M27 16 L45 35 M43 18 L26 38 M39 16 L20 33', '#CE974E', 2) + spec(26, 20, 3),
    'fruit-9':  sh + ellipse(32, 40, 31, 7, '#EFE7D2') +
      [[5,20],[22,10],[37,23]].map(([x, y]) => grp(
        path('M1 3 Q10 -4 19 3 Q23 10 11 20 Q-1 12 1 3 Z', '#EB7B6D') +
        path('M3 2 L8 -1 L9 -4 L12 0 L19 0 L15 4 L10 2 L6 5 Z', '#81A671') +
        spec(6, 7, 1.6) + circle(13, 8, 1, '#FFF8E6') + circle(10, 13, 1, '#FFF8E6'),
        `transform="translate(${x} ${y})"`
      )).join(''),
    'fruit-10': sh + ellipse(21, 25, 17, 16, '#B28C64') + spec(14, 18, 2.6) +
      ellipse(43, 29, 20.5, 14.5, '#A67E59') + ellipse(43, 28, 17.5, 11.5, '#B2CA78') +
      ellipse(43, 28, 5.5, 4, '#F2ECBA') +
      Array.from({ length: 10 }, (_, i) => circle((43 + Math.cos(i * 0.628) * 9.5).toFixed(1), (28 + Math.sin(i * 0.628) * 6.2).toFixed(1), 1.1, '#5A3F2B')).join(''),
    'fruit-11': sh + path('M32 15 Q9 -1 8 23 Q8 36 31 45 Q55 36 54 20 Q50 2 32 15 Z', '#F0A08A') +
      strokePath('M33 16 Q24 29 31 43', '#CE8172', 2.2) + spec(20, 18, 3.2) + leaf(33, 13),
    'fruit-12': sh + path('M6 28 Q10 1 33 7 Q45 15 31 30 Q25 41 12 40 Q4 40 6 28 Z', '#EEBC58') + spec(17, 15, 3) +
      path('M28 36 L45 14 L63 24 L49 44 Z', '#FAD274') +
      strokePath('M34 29 L52 38 M40 21 L58 31 M48 18 L33 37 M55 20 L41 40', '#D29A4B', 1.6),
    'fruit-13': sh + ellipse(20, 27, 16, 16.5, '#9E80A2') + spec(14, 20, 3) +
      ellipse(44, 29, 16, 15.5, '#846B8E') + spec(38, 22, 2.8) + leaf(34, 11) +
      strokePath('M20 12 Q23 5 28 5 M43 15 L41 7', '#84634F', 2.2),
    'fruit-14': sh + path('M5 35 Q3 12 22 9 L20 3 L31 8 L43 6 L39 11 Q60 13 60 32 Q49 47 27 45 Z', '#E07F99') +
      ellipse(33, 28, 22.5, 13, '#FFF5E6') +
      [[19,23],[27,28],[35,23],[43,28],[23,33],[31,32],[39,33],[46,24]].map(([x, y]) => circle(x, y, 1.2, '#5A3F2B')).join(''),
    'fruit-15': sh + path('M6 30 Q4 10 25 12 L23 4 L30 7 L36 3 L36 12 Q56 16 51 36 Q30 52 6 30 Z', '#D26E65') + spec(16, 20, 3) +
      ellipse(43, 32, 17.5, 11.5, '#F6C9AC') +
      [[34,28],[40,32],[46,35],[52,29],[38,36],[44,28],[49,33]].map(([x, y]) => circle(x, y, 2.4, '#C45664')).join(''),
    'fruit-16': sh + strokePath('M9 8 Q29 8 48 26 M27 11 L18 22', '#84634F', 2.2) +
      [[13,28],[29,22],[45,28],[32,37]].map(([x, y]) => circle(x, y, 9, '#E09184') + spec(x - 2.5, y - 2.5, 2)).join('') +
      ellipse(54, 36, 9, 8, '#FFF4D6') + spec(51, 33, 2.2) + leaf(12, 10),
    'fruit-17': sh + path('M2 30 L22 8 Q37 2 45 14 L25 36 L8 40 Z', '#E5C15E') +
      strokePath('M5 33 L29 11 M16 37 L39 13', '#F5DF93', 3) +
      path('M47 17 L51 27 L62 27 L54 34 L57 45 L47 39 L37 45 L39 34 L31 27 L43 27 Z', '#F8D97E') + spec(47, 30, 2.5),
    'fruit-18': sh + path('M4 35 Q5 24 23 13 Q56 -2 59 15 Q60 34 34 44 Q11 49 4 35 Z', '#AAC076') +
      path('M9 34 Q11 23 32 13 Q55 4 55 17 Q54 34 31 40 Q13 44 9 34 Z', '#F4A36A') +
      ellipse(34, 26, 11.5, 6.8, '#775B42') +
      [[29,24],[34,27],[39,24],[31,28],[37,28]].map(([x, y]) => circle(x, y, 1.5, '#4A3828')).join(''),
    'fruit-19': sh + path('M9 20 L22 11 H44 L55 22 L50 40 L34 46 L14 40 Z', '#ABC08B') +
      ellipse(32, 18, 18, 7, '#EFE2BD') + ellipse(32, 18, 9, 3.2, '#84634F') +
      path('M40 10 L51 2 L63 8 L55 14 Z', '#DDD4A4') + spec(18, 28, 2.5),
    'fruit-20': sh + ellipse(32, 27, 23.5, 17, '#EE955E') +
      path('M46 15 C55 22 52 38 34 43 C47 41 56 30 46 15 Z', '#D67C46') + spec(21, 21, 3.2) +
      path('M18 11 L28 12 L34 5 L36 12 L48 11 L39 17 L30 14 L23 18 Z', '#7B996B') +
      rect(31, 6, 3, 7, '#84634F', 1)
  };
  return grp(map[id] || map['fruit-1'], 'filter="url(#softCartoonShadow)"');
}
