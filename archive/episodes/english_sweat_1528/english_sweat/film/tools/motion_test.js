// motion strips for the V2 rig: node tools/motion_test.js out.jpg
const { createCanvas } = require('@napi-rs/canvas');
const R = require('../src/rig'); const PS = require('../src/person'); const CAST = require('../src/cast'); const ST = require('../src/stage'); const C = require('../src/core');
const rows = [
  ['side walk', CAST.thomas, t => R.merge(ST.walker(CAST.thomas.B, { stride: 80 })(t), { yaw: Math.PI / 2 })],
  ['3/4 walk', CAST.anne, t => R.merge(ST.walker(CAST.anne.B, { stride: 70 })(t), { yaw: .6 })],
  ['head turn', CAST.thomas, t => R.merge(R.idle(t), { yaw: 0, head: { yaw: (t / 0.89) * 3.3 - .2 } })],
  ['tremble+buckle', CAST.thomas, t => R.merge(R.idle(t), { yaw: .3, tremble: 1, breath: 2.5, buckle: Math.min(1, t), arms: { l: { hand: [-26, 128, 46] }, r: { hand: [30, 122, 50] } }, hands: { l: 'grip', r: 'grip' }, face: { eyes: 'wide', mouth: 'grin', chatter: .1, brow: 'worry' } })],
];
const N = 8, cw = 260, chh = 560;
const cv = createCanvas(cw * N, chh * rows.length), g = cv.getContext('2d');
g.fillStyle = '#e6d6b4'; g.fillRect(0, 0, cv.width, cv.height);
rows.forEach(([name, ch, f], r) => { for (let i = 0; i < N; i++) { const t = i * (2 * C.BEAT) / N; PS.drawPerson(g, ch, f(t), { x: i * cw + cw / 2, y: r * chh + chh - 30, s: .95, lw: 3.6, t, lagA: f(t - .07), lagB: f(t - .16) }); } g.fillStyle = '#000'; g.font = '22px sans-serif'; g.fillText(name, 8, r * chh + 24); });
require('fs').writeFileSync(process.argv[2], cv.toBuffer('image/jpeg', 88));
