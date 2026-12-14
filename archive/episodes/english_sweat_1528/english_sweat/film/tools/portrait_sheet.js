// model sheet for the close-up portraits: node tools/portrait_sheet.js out.jpg
const { createCanvas } = require('@napi-rs/canvas');
const PT = require('../src/portrait');
const K = require('../src/ink');
const cells = [
  ['thomas', {}], ['thomas', { lid: 1.35, browIn: 1, browOut: .2, open: .35, gaze: [.2, 0], sweat: [{ x: -120, y: -260, r: 26, trail: 120 }] }],
  ['thomas', { lid: 1, browIn: .8, chatter: .12, teeth: 1, pale: 1, open: .15 }],
  ['thomas', { lid: .45, browIn: .3, flush: 1, wet: 1, open: .2, sweat: [{ x: 200, y: -200, r: 22, trail: 60 }, { x: -230, y: 60, r: 18, trail: 200 }] }],
  ['thomas', { lid: .15, flush: .4, pale: .5, wet: .6 }], ['thomas', { skull: 1 }],
  ['anne', {}], ['anne', { browIn: 1, lid: 1.15, open: .3, tear: .4 }], ['anne', { wide: .6, gaze: [-.4, 0] }],
  ['modern', {}], ['modern', { lid: 1.35, browIn: 1, open: .3, sweat: [{ x: -120, y: -260, r: 26, trail: 120 }] }], ['thomas', { yaw: .25, gaze: [.6, 0], wide: .5 }],
];
const cw = 360, ch = 480, cols = 6;
const cv = createCanvas(cw * cols, ch * Math.ceil(cells.length / cols)), g = cv.getContext('2d');
g.fillStyle = '#d9c9a8'; g.fillRect(0, 0, cv.width, cv.height);
cells.forEach(([id, ex], i) => { const x = (i % cols) * cw + cw / 2, y = Math.floor(i / cols) * ch + ch * .45; PT.portrait(g, id, x, y, .3, ex); });
require('fs').writeFileSync(process.argv[2], cv.toBuffer('image/jpeg', 90));
