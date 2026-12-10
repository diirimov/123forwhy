// lab: gesture line-up and gait strips (planted-feet check)
const fs = require('fs');
const { createCanvas } = require('@napi-rs/canvas');
const C = require('../src/core'), R = require('../src/rig'), PS = require('../src/person'), CAST = require('../src/cast'), A = require('../src/act');
require('../src/captions');
const out = process.argv[2], t = +(process.argv[3] || 1.3);
const cv = createCanvas(2400, 2000), g = cv.getContext('2d');
g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, 2400, 2000);
const names = Object.keys(A.GEST);
names.forEach((n, i) => {
  const ch = CAST.trooper(i % 2 ? 'germ' : 'brit', i + 3), x = 110 + (i % 9) * 260, y = 820 + Math.floor(i / 9) * 700;
  const f = A.extra(ch, n, { seed: i + 1, yaw: .35 });
  PS.drawPerson(g, ch, f(t), { x, y, s: 1.35, t, lw: 3.6, lagA: f(t - .07), lagB: f(t - .16) });
  g.fillStyle = '#000'; g.font = '28px sans-serif'; g.fillText(n, x - 50, y + 40);
});
// gait strips: 8 phases each for walk / run; feet should not slide relative to the ground marks
['walk', 'run', 'jog'].forEach((gn, j) => {
  const ch = CAST.tom, m = A.mover(ch, [0, 0], [3000, 0], 0, { gait: gn });
  for (let k = 0; k < 8; k++) { const tt = k * A.GAITS[gn].cycle / 8; const [wx] = m.pos(tt); const x = 120 + wx * .45 + k * 0, y = 1560 + j * 150;
    PS.drawPerson(g, ch, m.pose(tt), { x: 100 + k * 290, y: 1620 + j * 0, s: .0001 + .55, t: tt, lw: 2.6 }); }
});
fs.writeFileSync(out, cv.toBuffer('image/jpeg', 85));
