// Shared scene helpers: layers, blinking, talking, character wrappers, transitions.
'use strict';
const C = require('./core');
const CH = require('./char');
const FX = require('./fx');
const { W, H, clamp, lerp, ease, mulberry, rgba, glowDot } = C;

// reusable offscreen layers
const LAYERS = {};
function layer(name) { if (!LAYERS[name]) LAYERS[name] = FX.canvas(); const [c, x] = LAYERS[name]; c.width = W; c.height = H; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.beginPath(); x.clearRect(0, 0, W, H); return LAYERS[name]; }
function composite(ctx, cnv, filter = 'none', alpha = 1, op = 'source-over') { ctx.save(); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = op; ctx.filter = filter; ctx.drawImage(cnv, 0, 0); ctx.restore(); }

// natural blinking: returns 0..1 blink amount. Blinks at deterministic pseudo-random times (~every 2.6-4.2s)
function blink(t, seed = 1, extra = []) {
  const r = mulberry(seed * 977); let bt = r() * 2; const times = [];
  while (bt < 62) { times.push(bt); bt += 2.6 + r() * 1.6; }
  let v = 0;
  for (const b of times.concat(extra)) { const d = t - b; if (d > -0.06 && d < 0.1) v = Math.max(v, 1 - Math.abs(d - 0.02) / 0.08); }
  return clamp(v);
}
// mouth flap for dialogue between t0..t1 (syllable rate)
function talk(t, t0, t1, amt = 0.5) {
  if (t < t0 || t > t1) return 0;
  const u = (t - t0) * 9; return amt * clamp(Math.abs(Math.sin(u * 1.1)) * 0.8 + 0.2 * Math.abs(Math.sin(u * 2.7))) * win(t, t0, t1, 0.05, 0.08);
}
const win = C.win;
function laugh(t, amt = 1) { return { open: (0.35 + 0.25 * Math.abs(Math.sin(t * 16))) * amt, smile: 0.95 * amt, squint: 0.6 * amt, teeth: 1 }; }

// time remap integral (for slow motion)
function integ(fn, t, t0 = 0, dt = 1 / 240) { let s = 0; for (let x = t0; x < t; x += dt) s += fn(Math.min(x + dt / 2, t)) * Math.min(dt, t - x); return s; }

function shake(t, amp) { return [C.noise1(t * 11) * amp, C.noise1(t * 13 + 7) * amp]; }

// beat bump (eased pulse after events)
const bump = (list, t, d = 0.16) => C.pulse(list, t, d);

// white flash overlay
function flash(ctx, a, col = '#fff6ee') { if (a <= 0.001) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba(col, clamp(a)); ctx.fillRect(0, 0, W, H); ctx.restore(); }
function fade(ctx, a, col = '#0d0820') { if (a <= 0.001) return; ctx.save(); ctx.fillStyle = rgba(col, clamp(a)); ctx.fillRect(0, 0, W, H); ctx.restore(); }

// rising hearts particles (from a point)
function heartsUp(ctx, x, y, t, seed, n, col = '#ff7eb3', spread = 140, a = 1) {
  const r = mulberry(seed);
  for (let i = 0; i < n; i++) {
    const ph = (t * (0.35 + r() * 0.3) + r()) % 1;
    const hx = x + (r() - 0.5) * spread + Math.sin(t * 2 + i) * 20, hy = y - ph * 420;
    const s = 10 + r() * 14, al = a * Math.sin(ph * Math.PI);
    ctx.save(); ctx.globalAlpha = al; glowDot(ctx, hx, hy, s * 2.5, col, 0.5);
    CH.heartShape(ctx, hx, hy, s); ctx.fillStyle = r() < 0.5 ? col : '#ffd0e4'; ctx.fill(); ctx.restore();
  }
}

// draw a character with light defaults
function leo(ctx, o) { return CH.drawCharacter(ctx, CH.LEO, Object.assign({ light: { side: -1, col: '#ffd7a8', rim: 0.7 } }, o)); }
function mia(ctx, o) { return CH.drawCharacter(ctx, CH.MIA, Object.assign({ light: { side: 1, col: '#ffd7a8', rim: 0.7 } }, o)); }

// whip-pan transition helper: draws motion streak overlay
function whip(ctx, k, dir = 1) {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(k);
  const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(255,150,200,0)'); g.addColorStop(0.5, 'rgba(255,220,235,0.9)'); g.addColorStop(1, 'rgba(255,150,200,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}

module.exports = { layer, composite, blink, talk, laugh, integ, shake, bump, flash, fade, heartsUp, leo, mia, whip };
