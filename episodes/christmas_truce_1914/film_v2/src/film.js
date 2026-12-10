// film: shot timeline, captions schedule, frame compositor -- THE CHRISTMAS TRUCE, 1914
'use strict';
const C = require('./core');
const E = require('./env');
const PO = require('./post');
const CP = require('./captions');
const { barT: b, clamp, W, H } = C;
const NAR = require('../data/narration.json');

const SHOTS = ['a_eve', 'b_step', 'c_morning', 'd_match', 'e_farewell']
  .flatMap(f => { try { return require('./shots/' + f); } catch (e) { if (e.code === 'MODULE_NOT_FOUND' && e.message.includes('shots/' + f)) return []; throw e; } })
  .sort((a, c) => a.t0 - c.t0);

// story captions (Inter ExtraBold, lower-middle safe zone): one idea each, never changing on a cut frame
const CAPS = [
  { text: 'Millions of men spent|Christmas far from home.', t0: 3.92, t1: 7.05, hl: ['home.'] },
  { text: 'Then the Germans lit|candles on their trenches.', t0: 7.45, t1: 10.6, hl: ['candles'] },
  { text: "And across no man's land,|they began to sing.", t0: 11.05, t1: 14.3, hl: ['sing.'] },
  { text: 'The British sang back.', t0: 14.7, t1: 17.2, hl: ['sang', 'back.'] },
  { text: 'Then one soldier|stepped out. Unarmed.', t0: 17.45, t1: 21.0, hl: ['Unarmed.'] },
  { text: 'Enemies shook hands.', t0: 22.15, t1: 25.2, hl: ['shook', 'hands.'] },
  { text: 'By morning, hundreds|had joined them.', t0: 25.6, t1: 28.9, hl: ['hundreds'] },
  { text: 'They swapped chocolate,|cigars and buttons.', t0: 29.25, t1: 32.5, hl: ['chocolate,', 'cigars', 'buttons.'] },
  { text: 'They showed each other|photos of home.', t0: 32.9, t1: 36.05, hl: ['photos'] },
  { text: 'Then someone|brought a football.', t0: 36.45, t1: 39.6, hl: ['football.'] },
  { text: "A match in no man's land.", t0: 40.1, t1: 43.3, hl: ['match'] },
  { text: 'For one day,|they were just men.', t0: 45.65, t1: 48.8, hl: ['just', 'men.'] },
  { text: 'But the war was waiting.', t0: 49.3, t1: 52.4, hl: ['war'] },
  { text: 'They said goodbye|as friends.', t0: 52.85, t1: 56.3, hl: ['friends.'] },
  { text: 'And walked back|to their trenches.', t0: 57.4, t1: 60.6, hl: ['back'] },
];
const NARR = { words: NAR.words.map(w => ({ w: w.w, t: w.t })), groups: [[0, 1], [2, 3, 4, 5, 6, 7]], t1: NAR.end + .3, y: 1360, hl: new Set(['1914…', 'war', 'stopped']) };

function drawText(g, t) {
  CP.narration(g, t, NARR);
  // place and night on the drop
  CP.engraved(g, 'FLANDERS, 1914', t, { t0: b(2) + .02, t1: b(4) - .5, y: 250, size: 92, font: 'Cinzel', weight: 700, slam: true, stagger: .016, rise: .16 });
  CP.engraved(g, 'Christmas Eve', t, { t0: b(2) + .4, t1: b(4) - .5, y: 360, size: 66, font: 'Cormorant Garamond', weight: 'italic 700', stagger: .03, col: '#f6e7c8' });
  CP.engraved(g, 'Christmas Day', t, { t0: b(13) + .3, t1: b(14) + .2, y: 300, size: 74, font: 'Cormorant Garamond', weight: 'italic 700', stagger: .03, col: '#fbf1dc' });
  for (const c of CAPS) CP.caption(g, c.text.replace('|', ' '), t, { ...c, lines: c.text.includes('|') ? c.text.split('|') : null, y: 1330, hl: new Set(c.hl) });
  // the end card
  CP.engraved(g, 'For a moment,', t, { t0: b(34) + .05, t1: C.DUR - .35, y: 1080, size: 64, font: 'Cormorant Garamond', weight: 'italic 700', stagger: .025, col: '#fbf1dc' });
  CP.engraved(g, 'humanity was\nstronger than war.', t, { t0: b(34) + .7, t1: C.DUR - .35, y: 1200, size: 84, font: 'Cinzel', weight: 700, stagger: .022, col: '#fbf5ea' });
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
