// model sheet: full bodies (front, 3/4, back, walking) + close-up portraits of the leads and a crowd line-up
const fs = require('fs'), path = require('path');
const { createCanvas } = require('@napi-rs/canvas');
const C = require('../src/core'), R = require('../src/rig'), PS = require('../src/person'), PT = require('../src/portrait'), CAST = require('../src/cast');
require('../src/captions');
const out = process.argv[2] || 'cast.jpg';
const cv = createCanvas(2160, 2600), g = cv.getContext('2d');
g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, 2160, 2600);
const leads = [CAST.tom, CAST.karl, CAST.sarge, CAST.hans];
let x = 160;
for (const ch of leads) {
  for (const [yaw, lab] of [[0, 'front'], [.6, '3/4'], [Math.PI, 'back']]) {
    const P = R.merge(R.idle(1.3, { B: ch.B, seed: 2 }), { yaw, face: { mouth: 'smile' }, hands: { l: 'relaxed', r: 'relaxed' } });
    PS.drawPerson(g, ch, P, { x, y: 1050, s: 1.9, t: 1.3, lw: 4.4 });
    x += 175;
  }
  x += 0;
}
// portraits
const ex = [{ }, { open: .25, wide: .6, teeth: 1 }, { browIn: 1, lid: .85 }, { open: .4, wide: -.2, browIn: .5, browOut: .6, lid: 1.2 }];
let i = 0;
for (const ch of [CAST.tom, CAST.karl]) {
  for (let k = 0; k < 4; k++) { PT.portrait(g, ch.D, 160 + k * 300 + i * 1200 - (i ? 0 : 0), 1420 + (i ? 0 : 0), .24, { ...ex[k], yaw: k === 3 ? .25 : 0 }); }
  i++;
}
// crowd line-up
for (let k = 0; k < 14; k++) {
  const side = k % 2 ? 'germ' : 'brit', ch = CAST.trooper(side, k);
  const P = R.merge(R.idle(2 + k, { B: ch.B, seed: k }), { yaw: (k % 3 - 1) * .4, face: { mouth: k % 3 ? 'smile' : 'closed' } });
  PS.drawPerson(g, ch, P, { x: 90 + k * 150, y: 2560, s: 1.55, t: 2 + k, lw: 4 });
}
fs.writeFileSync(out, cv.toBuffer('image/jpeg', 88));
