// ============================================================================
// THE GREAT SMOG OF LONDON · V2: shared changes. The V1 page (film.html) and every V1 source stay as they were; film_v2.html
// loads this after them. gsReshoot replaces the V1 shots that start inside [a, b) and keeps the cut points on the beat.
// ============================================================================
'use strict';
function gsReshoot(a, b, fn, o = {}) { for (let i = SHOTS.length - 1; i >= 0; i--) if (!SHOTS[i].v2 && SHOTS[i].a >= a - 1e-4 && SHOTS[i].a < b - 1e-4) SHOTS.splice(i, 1); shot(a, b, fn, Object.assign({ v2: 1 }, o)); }
// a woman's upper lip: the house lip gradient ends in a dark edge which, under a shaded nose at a small scale, reads as a moustache.
// Lighter, thinner upper lip, a softer parting line, next to no philtrum shadow, small soft nostrils.
{ const a = "ctx.fillStyle = lg(ctx, 0, upO, 0, upI, [[0, S.lip], [1, shade(S.lip, 0.25)]]);", b = "ctx.strokeStyle = col(shade(S.lip, 0.72)); ctx.lineWidth = 2.2 + 1.5 * e.press;", c = "const upI = 119"; let s = ttMouth.toString();
  if (!s.includes(a) || !s.includes(b)) console.error('gs_v2: mouth patch');
  s = s.replace(a, "ctx.fillStyle = P.female && !P.child ? lg(ctx, 0, upO, 0, upI, [[0, ttHex(mix(S.lipL, S.base, 0.42))], [1, ttHex(mix(S.lipL, S.lip, 0.45))]]) : lg(ctx, 0, upO, 0, upI, [[0, S.lip], [1, shade(S.lip, 0.25)]]);").replace(b, "ctx.strokeStyle = P.female && !P.child ? col(shade(S.lip, 0.45), 0.85) : col(shade(S.lip, 0.72)); ctx.lineWidth = (P.female ? 1.9 : 2.2) + 1.5 * e.press;").replace('upI = 119 - 7 * sm', 'upI = 119 + (P.female && !P.child ? 1.2 - 3 * sm : -7 * sm)').replace('loI = 125 + 62 * j + 3 * sm', 'loI = (P.female && !P.child ? 122 - 2 * sm : 125 + 3 * sm) + 62 * j').replace('lt = P.lipT', 'lt = P.lipT * (P.female && !P.child ? 0.8 : 1)');
  ttMouth = (0, eval)('(' + s.replace(/^function ttMouth/, 'function') + ')');
  let n = ttNose.toString(); n = n.replace("P.female ? 0.14 : 0.3", "P.female ? 0.03 : 0.3").replace("P.gsSoftNose ? col(P.skin.dark, 0.5) : '#1a0c08'", "P.female ? col(P.skin.dark, 0.42) : P.gsSoftNose ? col(P.skin.dark, 0.5) : '#1a0c08'"); ttNose = (0, eval)('(' + n + ')'); }
// steady hand-held camera: two slow, unrelated sways
const gsHandheld = (t, k = 1, sd = 0) => [(Math.sin(t * 1.7 + sd) + 0.5 * Math.sin(t * 2.9 + sd * 2)) * 0.012 * k, (Math.sin(t * 1.3 + 1 + sd) + 0.4 * Math.sin(t * 3.3 + sd)) * 0.009 * k];
const GS_FEAR = { wide: 0.45, open: 1.1, browIn: 0.95, browUp: 0.95, smile: -0.35, jaw: 0.1, pallor: 0.25, lipTrem: 0.4 };
const gsMixEx = (a, b, k) => { const o = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = q === 'open' ? 1 : 0; const u = a[q] ?? d, v = b[q] ?? d; o[q] = typeof u === 'number' && typeof v === 'number' ? lerp(u, v, k) : v; } return o; };
// neighbouring facades drew their strips on different sub-pixel grids; now and then a hairline of sky showed between two houses
gsFacade = (0, eval)('(' + gsFacade.toString().replace('let sx = lo;', 'let sx = Math.floor(lo / 2) * 2;').replace(/^function gsFacade/, 'function') + ')');
// a flat cap (the V1 cast had the flag but no drawing)
{ const tr = gsTrilbyOnHead; gsTrilbyOnHead = function (ctx, P, e, Lt, t, fx) { if (!P.cap52) return tr(ctx, P, e, Lt, t, fx); const c = P.hatCol || '#5a5046', lx = Lt.x ?? 0.5; ctx.save(); ctx.translate(fx(-6), -150); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(ctx, 0, 26, 150, 26); ctx.fill();
    ctx.fillStyle = lg(ctx, -180, 0, 180, 0, [[0, shade(c, 0.5)], [0.5 + lx * 0.3, tint(c, 0.1)], [1, shade(c, 0.55)]]); ctx.strokeStyle = TT_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-158, 4); ctx.bezierCurveTo(-206, -60, -150, -126, -20, -128); ctx.bezierCurveTo(130, -130, 206, -66, 160, 4); ctx.quadraticCurveTo(0, -30, -158, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = gsCol(shade(c, 0.6), 0.55); ctx.lineWidth = 3; for (const q of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(q * 40, -124); ctx.quadraticCurveTo(q * 150, -90, q * 190, -16); ctx.stroke(); }
    ctx.fillStyle = shade(c, 0.32); ctx.beginPath(); ctx.moveTo(-132, -4); ctx.quadraticCurveTo(0, -38, 132, -4); ctx.quadraticCurveTo(110, 34, 0, 40); ctx.quadraticCurveTo(-110, 34, -132, -4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }; }
// the hand torch, held: drawn in the actor's prop slot. S: pixels per metre
function gsHeldTorch(c, x, y, a, S, tang, out) { c.save(); c.translate(x + Math.cos(a) * 0.065 * S, y + Math.sin(a) * 0.065 * S); c.rotate(tang); gsTorch(c, 0.0017 * S); const m = c.getTransform(); out.T = [m.a * 0.0017 / 0.0017 * 82 * 0.0017 * S + m.e, m.b * 82 * 0.0017 * S + m.f, tang]; c.restore(); }
// the women's set hair ended in a row of dark curls level with the mouth: a "moustache" from a distance. The set now stops
// at the ear lobe in one soft roll each side, away from the lips.
gsHairSetBack = (0, eval)('(' + gsHairSetBack.toString().replace("[-198, 120], [-166, 162 + sw * 0.3], [-110, 168], [-60, 150], [60, 150], [110, 168], [166, 162 + sw * 0.3], [198, 120]", "[-206, 62], [-184, 98 + sw * 0.3], [-140, 92], [-90, 60], [90, 60], [140, 92], [184, 98 + sw * 0.3], [206, 62]")
    .replace("for (let k = 0; k < 3; k++) { const cx = sd * (178 - k * 34) + fx(-10), cy = 140 + (k === 1 ? 10 : 2) + sw * 0.2, rr = 26 - k * 3;", "for (let k = 0; k < 2; k++) { const cx = sd * (190 - k * 26) + fx(-10), cy = 66 + k * 14 + sw * 0.2, rr = 30 - k * 4;").replace(/^function gsHairSetBack/, 'function') + ')');
if (!gsHairSetBack.toString().includes('184, 98')) console.error('gs_v2: hair patch');
// The child could only smile: her rig clamps smile at 0, has no frown and ignores browIn, so every "worried" pose came out content.
// She gets a sad mouth (corners down, the lower lip pushed up and trembling), brows that knit upwards, eyes that widen and brim.
{ const f = (n, reps) => { let s = n.toString(); for (const [a, b] of reps) { if (!s.includes(a)) console.error('gs_v2 child', a); s = s.replace(a, b); } return (0, eval)('(' + s.replace(/^function \w+/, 'function') + ')'); };
  mhKidMouth = f(mhKidMouth, [['cu = 12 * sm - 8 * e.sad', 'cu = 12 * sm - 15 * e.sad'], ["ctx.quadraticCurveTo(mx, my + 8 + cu * 0.4, mx + w, my - cu); ctx.stroke();", "ctx.quadraticCurveTo(mx + e.sad * 2.2 * Math.sin(t * 17), my + 8 + cu * (e.sad > 0.2 ? 1.5 : 0.4), mx + w, my - cu); ctx.stroke(); if (e.sad > 0.3) { ctx.strokeStyle = 'rgba(120,56,44,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx - 15, my + 29); ctx.quadraticCurveTo(mx, my + 21, mx + 15, my + 29); ctx.stroke(); }"], ['ctx.quadraticCurveTo(mx, my - cu * 0.2 + 2, mx + w, my - cu)', 'ctx.quadraticCurveTo(mx, my - cu * 0.2 + 2 - 10 * e.sad, mx + w, my - cu)']]);
  mhKidBrow = f(mhKidBrow, [['cy + 8 - 10 * e.sad)', 'cy + 8 - 26 * e.sad)'], ['cy + 6 + 4 * e.sad)', 'cy + 6 + 12 * e.sad)']]);
  mhKidEye = f(mhKidEye, [['up = 34 * op + 2, lo = 26 * op', 'up = 34 * op * (1 + 0.16 * (e.wide || 0)) + 2, lo = 26 * op * (1 + 0.1 * (e.wide || 0))']]);
  const h0 = mhKidHead; mhKidHead = function (ctx, x, y, s, ex, Lt, t, o) { const e = Object.assign({}, ex), sad = Math.max(e.sad || 0, clamp(-(e.smile ?? 0)), (e.smile ?? 0) > 0 ? 0 : 0.8 * clamp(e.browIn || 0)); e.sad = clamp(sad); if (e.smile < 0) e.smile = 0; if (sad > 0.3) { e.cheek = Math.min(e.cheek ?? 0, 0.1); } return h0(ctx, x, y, s, e, Lt, t, o); }; }
