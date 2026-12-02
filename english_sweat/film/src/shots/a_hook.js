// 0.00 - 3.56  HOOK: extreme close-up of Thomas's terrified reflection in a Tudor steel mirror. A drop of sweat crawls
// down his forehead; his eyes dart on every heartbeat; on the vibraslap rattle (3.11 s, the word "death") the
// reflection becomes a skull for a few frames. Whip into the market on the drop.
'use strict';
const C = require('../core');
const K = require('../ink');
const E = require('../env');
const PT = require('../portrait');
const ST = require('../sets');
const { barT: b, clamp, lerp, ease, tween, W, H, TAU, noise, EV, HIT } = C;

const RATTLE = 3.111;              // vibraslap in the band answer = "death"
const HB = EV.heartbeat.filter(t => t < b(2));
const DUBS = HB.filter(t => Math.abs(((t / C.BEAT) % 2)) < .05 || Math.abs(((t / C.BEAT) % 2) - 2) < .05);

// reflection: the face + the room behind him (shared with the loop ending)
function thomasFace(t, o = {}) {
  // gaze darts on each heartbeat 'dub'
  const targets = [[0, 0], [-.55, .05], [.5, -.05], [-.15, .25], [.55, .1], [0, -.1]];
  let k = 0; for (const d of HB) if (d <= t + HIT) k++;
  const sinceHB = t - (HB.filter(d => d <= t + HIT).pop() ?? -9);
  const gz = targets[k % targets.length];
  const skullOn = (t >= RATTLE - HIT && t < RATTLE + .1) ? 1 : (t >= RATTLE + .16 && t < RATTLE + .21) ? .75 : 0;
  const gasp = ease.o(clamp((t - RATTLE + .05) / .12));
  // the sweat drop: forms at the hairline, crawls, then runs
  const u = clamp(t / 3.3), dy = -330 + 380 * (u * u * (1.4 - .4 * u));
  const sweat = [{ x: -110 + 14 * Math.sin(u * 5), y: dy, r: 28 + 4 * u, trail: dy + 330 }];
  if (t > 1.6) { const v = clamp((t - 1.6) / 1.8); sweat.push({ x: 170, y: -300 + 120 * v * v, r: 12 + 12 * clamp((t - 1.6) * 2), trail: 120 * v * v }); }
  if (t > 2.4) sweat.push({ x: -250, y: -150 + 40 * clamp(t - 2.4), r: 10 + 8 * clamp((t - 2.4) * 2), trail: 30 });
  return {
    lid: 1.28 + .12 * C.decay(sinceHB, 6) + .15 * gasp, browIn: 1, browOut: .35 + .2 * gasp, gaze: gz, pupil: .85 - .25 * gasp,
    open: .14 + .06 * Math.sin(t * 7) * .5 + .35 * gasp, flush: .1, pale: .25, sweat, wet: .3, skull: skullOn, ...o,
  };
}

function reflectionRoom(g, cx, cy, t, o = {}) {
  // the room behind him, seen in the mirror: dark panelling, a leaded window's grey glow, his candle
  ST.panelling(g, cx - 700, cy - 1100, cx + 700, cy + 1100, { wood: '#2e1c12', lw: 3 });
  const wg = g.createRadialGradient(cx + 330, cy - 520, 20, cx + 330, cy - 520, 420); wg.addColorStop(0, 'rgba(220,225,210,.5)'); wg.addColorStop(1, 'rgba(220,225,210,0)');
  g.fillStyle = wg; g.fillRect(cx - 700, cy - 1100, 1400, 2200);
}

function drawHookFrame(g, t, o = {}) {
  const cx = W / 2, cy = 800;
  // the chamber around the mirror
  ST.panelling(g, -40, -40, W + 40, H + 40, { wood: '#3e2616', lw: 4 });
  const push = 1 + .07 * ease.io(clamp(t / 3.4)) + .03 * C.decay(t - RATTLE, 7) * (t > RATTLE ? 1 : 0);
  const sh = 6 * C.decay(t - 0, 9) + 4 * C.decay(t - RATTLE, 10) * (t > RATTLE ? 1 : 0);
  const jx = noise(t * 23) * (1.6 + sh), jy = noise(t * 19 + 5) * (1.6 + sh);
  g.save(); g.translate(cx + jx, cy + jy); g.scale(push, push); g.translate(-cx, -cy);
  ST.tudorMirror(g, { cx, cy, rx: 468, ry: 700, t }, (g2) => {
    reflectionRoom(g2, cx, cy, t);
    const breathe = Math.sin(t * TAU * .9) * 4;
    PT.portrait(g2, o.id || 'thomas', cx + 6, cy - 50 + breathe, 1.05, o.face ? o.face(t) : thomasFace(t));
    // candlelight falling across the face from the left, pulsing a little with the heart
    const fl = .75 + .12 * noise(t * 9) + .1 * C.kickPulse(t);
    const lg = g2.createRadialGradient(cx - 420, cy + 120, 40, cx - 420, cy + 120, 900);
    lg.addColorStop(0, `rgba(255,190,110,${.3 * fl})`); lg.addColorStop(1, 'rgba(255,190,110,0)');
    g2.save(); g2.globalCompositeOperation = 'soft-light'; g2.fillStyle = lg; g2.fillRect(0, 0, W, H); g2.restore();
  });
  g.restore();
  // the candle itself, in front of the mirror (bottom left)
  const fx = 120, fy = 1560;
  K.shape(g, [[fx - 34, fy], [fx + 34, fy], [fx + 34, fy + 300], [fx - 34, fy + 300]], { fill: '#efe6d2', lw: 5, smooth: false, inner: g2 => PT.soft(g2, fx + 20, fy + 100, 30, 200, '#b9a98a', .5) });
  K.shape(g, [[fx - 70, fy + 300], [fx + 70, fy + 300], [fx + 60, fy + 340], [fx - 60, fy + 340]], { fill: '#8a6a3a', lw: 5, smooth: false });
  const fl = Math.sin(t * 13) * 5 + noise(t * 7) * 6;
  K.shape(g, [[fx + fl * .3, fy - 92 + fl], [fx + 17, fy - 40], [fx + 10, fy - 8], [fx - 10, fy - 8], [fx - 17, fy - 40]], { fill: '#f8c85a', lw: 3, tension: .55 });
  K.shape(g, [[fx + fl * .2, fy - 62 + fl * .6], [fx + 8, fy - 32], [fx, fy - 12], [fx - 8, fy - 32]], { fill: '#fff3cf', lw: 0, tension: .55 });
  E.addLight(g, fx, fy - 40, 520, '#f3a64a', .55 + .1 * noise(t * 8));
  E.addLight(g, cx - 60, cy - 80, 640, '#ffd9a8', .32 + .05 * noise(t * 6));   // key light on the face
}

const shot01 = {
  id: 'hook_mirror', t0: 0,
  draw(g, t) { drawHookFrame(g, t); },
  grade: () => ({ mood: 'candle' }),
  finish: (t) => ({ vig: .72, grain: .08 }),
  // whip at the end of the bar: streak + flash into the drop
  over(g, t) {
    const u = clamp((t - (b(2) - .12)) / .12);
    if (u > 0) { g.save(); g.globalAlpha = u * .85; g.fillStyle = '#fff4e1'; g.fillRect(0, 0, W, H); g.restore(); }
    // skull flash: brief cold desaturation + ink halo
    if (t >= RATTLE - HIT && t < RATTLE + .1) { g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#888'; g.globalAlpha = .7; g.fillRect(0, 0, W, H); g.restore(); }
  },
  flash: (t) => .55 * C.decay(t - 0, 14),
};

module.exports = [shot01];
module.exports.drawHookFrame = drawHookFrame;
module.exports.thomasFace = thomasFace;
