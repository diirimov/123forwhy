// film: shot timeline, captions schedule, frame compositor
'use strict';
const C = require('./core');
const E = require('./env');
const PO = require('./post');
const CP = require('./captions');
const { barT: b, clamp, W, H } = C;
const NAR = require('../data/narration.json');

const SHOTS = [
  'a_hook', 'b_market', 'c_symptoms', 'd_body', 'e_doctors', 'f_sleep', 'g_panic', 'h_end',
].flatMap(f => { try { return require('./shots/' + f); } catch (e) { if (e.code === 'MODULE_NOT_FOUND' && e.message.includes(f)) return []; throw e; } })
  .sort((a, c) => a.t0 - c.t0);

// story captions (Inter ExtraBold, lower-middle safe zone)
const CAPS = [
  { text: 'It began with violent chills and pain.', t0: b(7) + .12, t1: b(8, 8) - .12, hl: ['chills'] },
  { text: 'Then came the heat.', t0: b(8, 8) + .1, t1: b(9, 15), hl: ['heat'] },
  { text: 'And the uncontrollable sweating.', t0: b(10) + .12, t1: b(11, 12), hl: ['sweating'] },
  { text: 'Their hearts raced.', t0: b(12) + .14, t1: b(13, 12), hl: ['hearts'] },
  { text: 'Their bodies grew weaker.', t0: b(14) + .14, t1: b(15, 14), hl: ['weaker'] },
  { text: 'Even the doctors had no answers.', t0: b(16) + .12, t1: b(18) - .2, hl: ['no', 'answers'] },
  { text: 'Doctors feared letting patients fall asleep.', t0: b(20) + .12, t1: b(22) - .25, hl: ['asleep'] },
  { text: 'Healthy at sunrise.', t0: b(23) + .14, t1: b(24, 14), hl: ['sunrise'] },
  { text: 'Dead before sunset.', t0: b(25) + .12, t1: b(26, 8) - .05, hl: ['Dead'] },
  { text: 'Not even royalty was safe.', t0: b(29) + .12, t1: b(30) - .32, hl: ['royalty'] },
  { text: 'Then, mysteriously, it vanished.', t0: b(32) + .12, t1: b(33, 5), hl: ['vanished'] },
  { text: 'Its exact cause remains unknown.', t0: b(33, 6), t1: b(34, 8) - .1, hl: ['unknown'] },
];
const NARR = { words: NAR.words.map(w => ({ w: w.w, t: w.t })), groups: [[0, 1], [2, 3, 4, 5, 6], [7, 8, 9, 10]], t1: NAR.end + .25, y: 1420, hl: new Set(['1528', 'death']) };

function drawText(g, t) {
  CP.narration(g, t, NARR);
  // title on the drop
  CP.engraved(g, 'THE ENGLISH\nSWEAT', t, { t0: b(2) + .01, t1: b(3) - .45, y: 430, size: 118, slam: true, stagger: .012, rise: .16 });
  CP.engraved(g, 'London, 1528', t, { t0: b(3) + .12, t1: b(4) - .15, y: 380, size: 76, font: 'Cinzel', weight: 700, stagger: .03 });
  for (const c of CAPS) CP.caption(g, c.text, t, { ...c, hl: new Set(c.hl) });
  // the final question gets its own treatment
  CP.engraved(g, 'What if it\ncame back?', t, { t0: b(34, 10), t1: C.DUR - .4, y: 1210, size: 96, font: 'Cinzel', weight: 700, stagger: .025, col: '#fbf5ea' });
}

function shotAt(t) { let s = SHOTS[0]; for (const x of SHOTS) if (x.t0 <= t + 1e-6) s = x; return s; }

function renderFrame(g, t) {
  const S = shotAt(t);
  E.LIGHTS.length = 0;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#120a06'; g.fillRect(0, 0, W, H);
  const lt = t - S.t0;
  S.draw(g, t, lt, S);
  g.restore();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = typeof S.grade === 'function' ? S.grade(t, lt) : { mood: S.mood || 'day' };
  PO.grade(g, gr.mood, gr.amt ?? 1, gr.mood2, gr.mix || 0);
  PO.lights(g, gr.lights ?? 1);
  if (S.over) S.over(g, t, lt);
  const fin = S.finish ? S.finish(t, lt) : {};
  PO.finish(g, t, fin);
  drawText(g, t);
  if (S.flash) { const a = S.flash(t, lt); if (a > 0) { g.fillStyle = `rgba(255,244,225,${a})`; g.fillRect(0, 0, W, H); } }
  g.restore();
  return S;
}
module.exports = { SHOTS, CAPS, renderFrame, shotAt };
