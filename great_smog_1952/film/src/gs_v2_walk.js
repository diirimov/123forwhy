// ============================================================================
// V2 · everyone who walks in the background. V1's gsWalker cycled a pose on the spot; this one is the V2 body, whose steps
// are driven by the ground it covers, so a planted foot stays planted. Callers that move a figure themselves pass
// { h: heading, s: metres covered }; the others (the street's own people) are walked from here.
// ============================================================================
'use strict';
const gsShotStart = t => { let a = 0; for (const s of SHOTS) if (s.a <= t + 1e-6 && s.a > a) a = s.a; return a; };
gsWalker = function (ctx, t, P, X, Z, o = {}) { const sd = P.seed || 1, r = rngFrom(sd * 7 + 3), sm = !!(P.mask || (o.pose && o.pose.lean > 0.05)), slow = o.slow ?? 0.82, v = (0.95 + 0.4 * r()) * (P.female ? 0.92 : 1) * slow, L = clamp(0.24 + 0.3 * v, 0.2, 0.68); let h = o.h, s = o.s, x = X, z = Z;
    if (h == null) { const cross = (o.turn ?? 0.35) < 0.18, tw = (o.turn ?? 0.35) > 0.5; h = cross ? (o.dir < 0 ? -1 : 1) * 1.38 : tw ? (X < 0 ? 0.05 : -0.05) : Math.PI; s = v * (t - gsShotStart(t)) - (cross ? 0.5 : 0); x += Math.sin(h) * s; z -= Math.cos(h) * s; }
    if (z - GSV.camZ < 0.6) return; const ph = 3 * r(), e = (o.pose && o.pose.ex) || {}, S = (s || 0) + ph, A = Object.assign({ X: x, Z: z, H: (P.female ? 1.6 : 1.7) + 0.1 * r(), h, P, walk: { s: S, L: o.L || L, lift: 0.05, heel: 0.85 }, armK: 0.18 + 0.1 * r(), lean: 0.06 + 0.03 * r(), brate: 2 + r(), head: { yaw: 0.16 * Math.sin(t * (0.7 + 0.6 * r()) + sd), pitch: 0.08 }, ex: e }, o.act || {});
    if (P.bag) { A.armL = Object.assign({ swing: 0, out: 0.07, pose: 'fist' }, A.armL); }
    gsFogged(ctx, z, c => { contactShadow(c, gsX(x, z), gsY(0, z), 0.46 * gsS(z), 0.35); gsActor(c, A, o.Lt || GS_LT_STREET, t); if (o.after) o.after(c, gsS(z) * 1.74 / 990); }, { slot: 5 }); };
// V1 shots whose people move under their own steam: tell the walker how far they have come
function gsRewrite(a, reps, tag) { const S = SHOTS.find(q => Math.abs(q.a - a) < 1e-3); let s = S.fn.toString(); for (const [x, y] of reps) { if (!s.includes(x)) console.error('gs_v2 rewrite', tag, x.slice(0, 60)); s = s.split(x).join(y); } S.fn = (0, eval)('(' + s + ')'); return S; }
gsRewrite(GS_T(1, 4), [['{ ph, dir, turn: 0.75, pose:', '{ ph, dir, h: 0, s: lt * 0.5, L: 0.3, pose:'], ['21 + lt * 0.5', '21 - lt * 0.5']], 'S3');
gsRewrite(GS_T(29, 3), [['24 - lt * 1.1, { dir: 1, cad: 0.9 }', '24 - lt * 1.1, { h: 0.05, s: lt * 1.1, L: 0.58 }'], ['25.2 - lt * 1.1, { dir: 1, cad: 0.95 }', '25.2 - lt * 1.1, { h: 0.05, s: lt * 1.1, L: 0.54 }'], ['1.4 + lt * 1.1, 21, { dir: 1, cad: 0.95 }', '1.4 + lt * 1.1, 21, { h: 1.5, s: lt * 1.1, L: 0.58 }'], ['5.5, 27 + lt, { dir: -1, cad: 0.9 }', '5.5, 27 - lt, { h: -0.03, s: lt, L: 0.52 }'], ['33 - lt, { dir: -1, cad: 0.9 }', '33 - lt, { h: -0.03, s: lt, L: 0.55 }']], 'W2');
gsRewrite(GS_T(30, 4), [["3.6 - lt * 0.4, 11, { dir: -1, cad: 0.75, pose:", "3.6 - lt * 0.6, 11, { h: -1.35, s: lt * 0.6, L: 0.42, act: { lean: 0.07, head: { pitch: 0.22 }, armK: 0.1 }, pose:"], ["1.6 + lt * 0.3, 8.4, { dir: 1, cad: 0.75, pose:", "1.6 + lt * 0.6, 8.4, { h: 1.35, s: lt * 0.6, L: 0.42, act: { lean: 0.07, head: { pitch: 0.22 }, armK: 0.1 }, pose:"]], 'E1');
