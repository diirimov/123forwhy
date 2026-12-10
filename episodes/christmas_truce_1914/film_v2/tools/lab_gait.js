// gait strips with ground ticks: each frame drawn at its true world x; the planted foot must not slide
const fs = require('fs');
const { createCanvas } = require('@napi-rs/canvas');
const C = require('../src/core'), PS = require('../src/person'), CAST = require('../src/cast'), A = require('../src/act');
require('../src/captions');
const cv = createCanvas(2400, 1500), g = cv.getContext('2d');
g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, 2400, 1500);
['walk', 'jog', 'run'].forEach((gn, j) => {
  const ch = CAST.karl, m = A.mover(ch, [0, 0], [6000, 0], 0, { gait: gn }); const sc = .7, y = 440 + j * 480;
  for (let x = 0; x < 2400; x += 40) { g.fillStyle = '#9a8a70'; g.fillRect(x, y, 2, 10); }
  const n = 10, T = A.GAITS[gn].cycle * 1.5;
  for (let k = 0; k < n; k++) { const tt = k * T / n; const [wx] = m.pos(tt);
    g.globalAlpha = k === 0 || k === n - 1 ? 1 : .55; PS.drawPerson(g, ch, m.pose(tt), { x: 150 + wx * sc, y, s: sc, t: tt, lw: 2.6, shadow: false }); }
  g.globalAlpha = 1; g.fillStyle = '#000'; g.font = '30px sans-serif'; g.fillText(gn + '  v=' + m.speed.toFixed(0), 20, y - 380);
});
fs.writeFileSync(process.argv[2], cv.toBuffer('image/jpeg', 85));
