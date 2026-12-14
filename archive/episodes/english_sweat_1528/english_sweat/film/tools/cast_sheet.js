// full-body model sheet: node tools/cast_sheet.js out.jpg
const { createCanvas } = require('@napi-rs/canvas');
const R = require('../src/rig'); const PS = require('../src/person'); const CAST = require('../src/cast');
const list = [['thomas', 0], ['thomas', .7], ['anne', 0], ['anne', -.6], ['docOld', .3], ['docYoung', -.3], ['henry', 0], ['appleWife', .2], ['piper', 0], ['fiddler', 0],
  ...Array.from({ length: 10 }, (_, i) => ['tf' + i, (i % 3 - 1) * .4])];
const cw = 300, chh = 640, cols = 10;
const cv = createCanvas(cw * cols, chh * Math.ceil(list.length / cols)), g = cv.getContext('2d');
g.fillStyle = '#e6d6b4'; g.fillRect(0, 0, cv.width, cv.height);
list.forEach(([n, yaw], i) => {
  const ch = n.startsWith('tf') ? CAST.townsfolk(+n.slice(2)) : CAST[n];
  const P = R.merge(R.idle(1.3 + i, { B: ch.B, seed: i }), { yaw, face: i === 1 ? { eyes: 'wide', mouth: 'o', brow: 'worry' } : i === 3 ? { eyes: 'half', mouth: 'frown', brow: 'worry' } : {} });
  PS.drawPerson(g, ch, P, { x: (i % cols) * cw + cw / 2, y: Math.floor(i / cols) * chh + chh - 40, s: 1.0, lw: 3.6, t: 1 });
});
require('fs').writeFileSync(process.argv[2], cv.toBuffer('image/jpeg', 90));
