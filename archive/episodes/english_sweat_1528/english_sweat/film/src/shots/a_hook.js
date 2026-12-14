// 0.00 - 3.56  HOOK (V2): an extreme close-up of an eye snaps back to Thomas's terrified reflection in a Tudor steel
// mirror. On every heartbeat 'dub' the flesh burns away a little more and the skull shows through (anticipated on the
// 'lub'); the mirror cracks; sweat swells and jerks down with the heart; on the vibraslap rattle (3.11 s = "death") the
// whole face is a skull, the jaw drops and chatters; then he is flesh again, gasping, and we rush into his eye.
'use strict';
const C = require('../core');
const K = require('../ink');
const E = require('../env');
const PT = require('../portrait');
const ST = require('../sets');
const { barT: b, clamp, lerp, ease, W, H, TAU, noise, hash, EV, HIT } = C;

const RATTLE = 3.111;
const DUBS = [0.889, 1.778, 2.667];
const PULSES = [   // where the flesh burns away (portrait units) and how far
  { t: DUBS[0], x: -150, y: -60, r: 170 },
  { t: DUBS[1], x: 130, y: 120, r: 250 },
  { t: DUBS[2], x: -40, y: -120, r: 330 },
];
const CX = W / 2, CY = 800, PS = 1.05;            // face centre on screen, portrait scale
const EYE = [CX + (-152 - 6) * PS, CY - 50 + (-38) * PS];

function pulseAmt(t, p) {
  const a = t - (p.t - .11);                      // starts on the 'lub', peaks on the 'dub'
  if (a < 0) return 0;
  if (a < .11) return .35 * ease.i(a / .11);
  if (a < .2) return lerp(.35, 1, ease.o3((a - .11) / .09));
  if (a < .42) return 1 - .02 * Math.sin((a - .2) * 30);
  return Math.max(0, 1 - ease.io(clamp((a - .42) / .3)));
}
function revealAt(t) {
  if (t >= RATTLE - HIT && t < RATTLE + .2) return { x: 0, y: 0, r: 900, t };
  if (t >= RATTLE + .2 && t < RATTLE + .3) return { x: 0, y: 0, r: 900 * (1 - ease.i((t - RATTLE - .2) / .1)), t };
  let best = null;
  for (const p of PULSES) { const k = pulseAmt(t, p); if (k > 0 && (!best || k * p.r > best.r)) best = { x: p.x, y: p.y, r: p.r * k, t }; }
  return best;
}

function thomasFace(t, o = {}) {
  const rv = revealAt(t);
  const full = t >= RATTLE - HIT && t < RATTLE + .2;
  // gaze darts on every heartbeat; looks toward the wound while it burns
  const HB = EV.heartbeat.filter(x => x < 3.56);
  let k = 0; for (const d of HB) if (d <= t + HIT) k++;
  const targets = [[-.1, 0], [-.6, .05], [.5, -.05], [-.2, .3], [.6, .1], [0, -.15], [.4, .2], [-.5, -.1]];
  let gz = targets[k % targets.length];
  if (rv && !full) gz = [clamp(rv.x / 250, -.7, .7), clamp(rv.y / 300, -.3, .3)];
  const blink = Math.max(t > .5 && t < .64 ? Math.sin(Math.PI * (t - .5) / .14) : 0, t > 2.02 && t < 2.14 ? Math.sin(Math.PI * (t - 2.02) / .12) : 0);
  const gasp = ease.o(clamp((t - RATTLE - .22) / .12));
  const burn = rv && !full ? clamp(rv.r / 300, 0, 1) : 0;
  // sweat: the main drop swells at the hairline and lurches down on each heartbeat
  const lurch = DUBS.reduce((s, d) => s + (t > d ? ease.o3(clamp((t - d) / .12)) : 0), 0);
  const dy = -335 + 18 * clamp(t / .5) + 95 * lurch + 20 * t;
  const sweat = [{ x: -112 + 8 * Math.sin(lurch * 2), y: dy, r: 16 + 14 * clamp(t / .6), trail: Math.max(0, dy + 330) }];
  if (t > .9) { const u = clamp((t - 1.78) / .9); sweat.push({ x: 175, y: -300 + 260 * u * u, r: 10 + 12 * clamp((t - .9) * 2), trail: 260 * u * u }); }
  for (let i = 0; i < 7; i++) if (t > .3 + i * .35) sweat.push({ x: [-260, 240, -60, 90, -200, 210, 30][i], y: [-180, -200, -280, -260, -60, -40, -330][i], r: 7 + 3 * hash(i), trail: 0 });
  return {
    lid: 1.28 + .1 * burn + .15 * gasp, blink, browIn: 1 + .15 * noise(t * 20), browOut: .3 + .25 * burn + .2 * gasp, gaze: gz, pupil: .78 - .28 * burn,
    open: .12 + .1 * Math.abs(Math.sin(t * 9.5)) + .3 * burn + .4 * gasp, wide: -.2 - .3 * burn, flush: .1, pale: .2 + .3 * burn,
    sweat, wet: .3 + .2 * t, reveal: full ? null : rv, skull: full ? 1 : 0, jaw: full ? .55 + .35 * Math.abs(Math.sin((t - RATTLE) * 48)) : 0, ...o,
  };
}

function reflectionRoom(g, cx, cy, t) {
  ST.panelling(g, cx - 700, cy - 1100, cx + 700, cy + 1100, { wood: '#2e1c12', lw: 3 });
  const wg = g.createRadialGradient(cx + 330, cy - 520, 20, cx + 330, cy - 520, 420); wg.addColorStop(0, 'rgba(220,225,210,.5)'); wg.addColorStop(1, 'rgba(220,225,210,0)');
  g.fillStyle = wg; g.fillRect(cx - 700, cy - 1100, 1400, 2200);
}
// cracks spreading across the glass, one per heartbeat pulse
function cracks(g, t) {
  const origins = [[CX - 260, CY - 520], [CX + 300, CY + 260], [CX - 80, CY - 640]];
  PULSES.forEach((p, i) => {
    const u = ease.o3(clamp((t - p.t + .02) / .18)); if (u <= 0) return;
    const [ox, oy] = origins[i];
    for (let k = 0; k < 6; k++) {
      let x = ox, y = oy; const a0 = hash(i * 9 + k) * TAU; const L = (120 + 220 * hash(i * 3 + k * 7)) * u;
      g.beginPath(); g.moveTo(x, y);
      for (let s = 1; s <= 6; s++) { const a = a0 + (hash(i + k + s * 1.3) - .5) * .9; x += Math.cos(a) * L / 6; y += Math.sin(a) * L / 6; g.lineTo(x, y); }
      g.strokeStyle = 'rgba(255,250,235,.55)'; g.lineWidth = 2.2; g.stroke(); g.strokeStyle = 'rgba(20,10,5,.5)'; g.lineWidth = 1; g.stroke();
    }
    K.ellipse(g, ox, oy, 6, 6, { fill: 'rgba(255,250,235,.7)', lw: 0 });
  });
}

function drawHookFrame(g, t, o = {}) {
  // camera: from the extreme close-up of the eye to the face, then a slow drift; a micro push on each heartbeat;
  // at the end a rush into the eye
  const pull = ease.o3(clamp(t / .55));
  const drift = .06 * ease.io(clamp((t - .55) / 2.8));
  const hb = DUBS.reduce((s, d) => s + .014 * C.decay(t - d - HIT, 9) * (t > d ? 1 : 0), 0);
  const rush = ease.i3(clamp((t - 3.38) / .176));
  const z = lerp(3.3, 1, pull) + drift + hb + rush * 2.4;
  const fx = lerp(EYE[0], CX, pull * (1 - rush)), fy = lerp(EYE[1], CY - 60, pull * (1 - rush));
  const rot = .025 * Math.sin(t * 1.3) + .03 * (1 - pull);
  g.save();
  ST.panelling(g, -40, -40, W + 40, H + 40, { wood: '#3e2616', lw: 4 });
  g.translate(W / 2, 860); g.rotate(rot); g.scale(z, z); g.translate(-fx, -fy + 60);
  ST.tudorMirror(g, { cx: CX, cy: CY, rx: 468, ry: 700, t }, (g2) => {
    reflectionRoom(g2, CX, CY, t);
    const breathe = Math.sin(t * TAU * 1.4) * 5;
    const tr = noise(t * 31) * 2.5;
    PT.portrait(g2, o.id || 'thomas', CX + 6 + tr, CY - 50 + breathe, PS, o.face ? o.face(t) : thomasFace(t));
    const fl = .75 + .14 * noise(t * 9) + .08 * Math.sin(t * 23);
    const lg = g2.createRadialGradient(CX - 420 + 40 * noise(t * 3), CY + 120, 40, CX - 420, CY + 120, 900);
    lg.addColorStop(0, `rgba(255,190,110,${.32 * fl})`); lg.addColorStop(1, 'rgba(255,190,110,0)');
    g2.save(); g2.globalCompositeOperation = 'soft-light'; g2.fillStyle = lg; g2.fillRect(0, 0, W, H); g2.restore();
    const rv = o.face ? null : revealAt(t);
    if (rv && rv.r > 10) E.addLight(g2, CX + rv.x * PS, CY - 50 + rv.y * PS, Math.min(900, rv.r * 2.4), '#9fc0ff', .35);
    if (!o.face) cracks(g2, t);
  });
  g.restore();
  // the candle (in front of the mirror), flame leaning on each heartbeat
  const cx0 = 120, cy0 = 1560;
  K.shape(g, [[cx0 - 34, cy0], [cx0 + 34, cy0], [cx0 + 34, cy0 + 300], [cx0 - 34, cy0 + 300]], { fill: '#efe6d2', lw: 5, smooth: false, inner: g2 => PT.soft(g2, cx0 + 20, cy0 + 100, 30, 200, '#b9a98a', .5) });
  K.shape(g, [[cx0 - 70, cy0 + 300], [cx0 + 70, cy0 + 300], [cx0 + 60, cy0 + 340], [cx0 - 60, cy0 + 340]], { fill: '#8a6a3a', lw: 5, smooth: false });
  const lean = DUBS.reduce((s, d) => s + 18 * C.springHit(t - d, 3, 4), 0) + 6 * noise(t * 7);
  K.shape(g, [[cx0 + lean, cy0 - 95 + Math.sin(t * 13) * 5], [cx0 + 18, cy0 - 40], [cx0 + 10, cy0 - 8], [cx0 - 10, cy0 - 8], [cx0 - 18, cy0 - 40]], { fill: '#f8c85a', lw: 3, tension: .55 });
  K.shape(g, [[cx0 + lean * .6, cy0 - 64], [cx0 + 8, cy0 - 32], [cx0, cy0 - 12], [cx0 - 8, cy0 - 32]], { fill: '#fff3cf', lw: 0, tension: .55 });
  E.addLight(g, cx0, cy0 - 40, 560, '#f3a64a', .6 + .12 * noise(t * 8) + .3 * C.decay(t, 8));
  E.addLight(g, CX - 60, CY - 80, 640, '#ffd9a8', .3 + .05 * noise(t * 6));
}

const shot01 = {
  id: 'hook_mirror', t0: 0,
  draw(g, t) { drawHookFrame(g, t); },
  grade: () => ({ mood: 'candle' }),
  finish: (t) => ({ vig: .72 + .1 * clamp((t - 3.38) / .17), grain: .08 }),
  over(g, t) {
    if (t >= RATTLE - HIT && t < RATTLE + .2) { g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#888'; g.globalAlpha = .6; g.fillRect(0, 0, W, H); g.restore(); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#a8b8e0'; g.globalAlpha = .55; g.fillRect(0, 0, W, H); g.restore(); }
    const u = clamp((t - (b(2) - .06)) / .06);
    if (u > 0) { g.save(); g.globalAlpha = u * .9; g.fillStyle = '#fff4e1'; g.fillRect(0, 0, W, H); g.restore(); }
  },
  flash: (t) => .22 * C.decay(t - 0, 22),
};

module.exports = [shot01];
module.exports.drawHookFrame = drawHookFrame;
module.exports.thomasFace = thomasFace;
module.exports.EYE = EYE;
