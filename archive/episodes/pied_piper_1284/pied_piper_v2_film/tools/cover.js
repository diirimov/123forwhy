// cover art / thumbnails: the opening shot (heads turned to camera) + the title
//   node tools/cover.js   -> PREVIEW_VERTICAL_1080x1920.jpg, COVER_SQUARE_3000.jpg
'use strict';
const fs = require('fs'), path = require('path');
const { createCanvas } = require('@napi-rs/canvas');
const C = require('../src/core'), E = require('../src/env'), PO = require('../src/post'), K = require('../src/ink');
require('../src/captions');                        // registers the studio fonts
const F = require('../src/film');
const S = F.SHOTS.find(s => s.id === '01_procession_hook');
const T = 1.5;                                      // heads have snapped to camera, Piper's eyes glowing

function frame(cv, g, k = 1, vig = .78) {     // k = supersampling factor (the scene is resolution independent)
  E.LIGHTS.length = 0;
  g.save(); g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#120a06'; g.fillRect(0, 0, C.W, C.H);
  S.draw(g, T, T - S.t0, S); g.restore();
  g.save(); g.setTransform(k, 0, 0, k, 0, 0); PO.grade(g, 'night'); PO.lights(g); PO.finish(g, T, { vig }); g.restore();
}
function title(g, cx, y, w, o = {}) {
  g.save(); g.textAlign = o.align || 'center'; g.textBaseline = 'alphabetic';
  const big = o.size || 150;
  // dark glow behind the text for legibility
  const gr = g.createRadialGradient(cx, y - big * .3, 10, cx, y - big * .3, w * .62);
  gr.addColorStop(0, 'rgba(8,6,16,.62)'); gr.addColorStop(1, 'rgba(8,6,16,0)'); g.fillStyle = gr; g.fillRect(0, 0, g.canvas.width, g.canvas.height);
  g.font = `${Math.round(big * .42)}px "Cinzel Decorative"`; g.lineJoin = 'round';
  g.lineWidth = big * .07; g.strokeStyle = '#1a0f0a'; g.strokeText('THE', cx, y - big * 1.05); g.fillStyle = '#f3e6c8'; g.fillText('THE', cx, y - big * 1.05);
  g.font = `${big}px "Luckiest Guy"`;
  g.lineWidth = big * .14; g.strokeStyle = '#1a0f0a'; g.strokeText('PIED PIPER', cx, y);
  g.fillStyle = '#e8b13a'; g.fillText('PIED PIPER', cx, y);
  g.font = `${Math.round(big * .34)}px "Cinzel Decorative"`;
  g.lineWidth = big * .06; g.strokeText('OF HAMELIN · 1284', cx, y + big * .62); g.fillStyle = '#f3e6c8'; g.fillText('OF HAMELIN · 1284', cx, y + big * .62);
  g.restore();
}
const cv = createCanvas(C.W, C.H), g = cv.getContext('2d');
frame(cv, g);
const out = path.join(C.ROOT, 'preview'); fs.mkdirSync(out, { recursive: true });
// vertical preview (video thumbnail)
const v = createCanvas(C.W, C.H), vg = v.getContext('2d'); vg.drawImage(cv, 0, 0);
title(vg, C.W / 2, 330, C.W, { size: 150 });
fs.writeFileSync(path.join(out, 'PREVIEW_VERTICAL_1080x1920.jpg'), v.toBuffer('image/jpeg', 93));
// square cover (track artwork): the same scene rendered at 2x, cropped around the Piper and the staring children
const K2 = 2, big = createCanvas(C.W * K2, C.H * K2), bg = big.getContext('2d');
frame(big, bg, K2, .55);
const crop = 2160, y0 = 130 * K2;
const sq = createCanvas(3000, 3000), sg = sq.getContext('2d');
sg.imageSmoothingQuality = 'high';
sg.drawImage(big, 0, y0, crop, crop, 0, 0, 3000, 3000);
// square vignette
const vg2 = sg.createRadialGradient(1500, 1600, 900, 1500, 1500, 2300); vg2.addColorStop(0, 'rgba(10,8,18,0)'); vg2.addColorStop(1, 'rgba(10,8,18,.55)'); sg.fillStyle = vg2; sg.fillRect(0, 0, 3000, 3000);
title(sg, 820, 760, 1700, { size: 300 });
fs.writeFileSync(path.join(out, 'COVER_SQUARE_3000.jpg'), sq.toBuffer('image/jpeg', 93));
console.log('ok');
