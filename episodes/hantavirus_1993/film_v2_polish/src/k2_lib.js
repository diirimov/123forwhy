// small shared helpers (fire flicker, light pools, vertical gradients)
'use strict';
function flick(t, seed = 1) { return 0.84 + 0.08 * Math.sin(t * 23 + seed) + 0.08 * fbm(t * 7, seed) + 0.06 * evPulse('kick', t, 0.12); }
function lightPool(ctx, x, y, r, c, a) { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.32); glow(ctx, 0, 0, r, c, a, 'lighter'); ctx.restore(); }
function vgr(ctx, y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
const kickEnv = (t, tau = 0.09) => decayFrom('kick', t, tau);
const hitEnv = (t, tau = 0.26) => Math.max(decayFrom('crash', t, tau), decayFrom('impact', t, tau));
