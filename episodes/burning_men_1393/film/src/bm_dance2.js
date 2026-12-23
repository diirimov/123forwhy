// ============================================================================
// THE BURNING MEN · choreography, 0:15-1:00. Same pose contract and solver as bm_dance.js (dnScore). Where a body leaves the dance
// (a fall, a leap into water, a crouch) the poses are written key by key with d2Keyed: feet are given in the WORLD, so a planted
// foot cannot slide; legs and arms have a length. t = film time in seconds, i: 0 Perrin, 1 Gaultier, 2 Anselme, 3 Colin, 4 Josse, 5 sixth.
//   D1 d2Vee(i)     D2 d2Feet(k)    D3 d2Pair(k)   D4 d2Wheel(i, t)  D6 d2Spin()
//   W2 d2Servant(k: 0 page in front, 1 far man, 2 page behind the dancers)  W3 d2Laugh()    W5 d2Hold(k)   T1/T2 d2Noble()   T3 d2Knee()
//   F1 d2Notice()   F3 d2Panic(i)   F4 d2Tug(i)    F6 d2Bow()        F9 d2Break()   E1 d2Run()
//   E2 d2Plunge()   E3 d2Surface()  E4/E5 d2Crouch()                 Z1/Z2 d2Memory(i)
// ============================================================================
'use strict';
const D2_DT = [0, 0.030, -0.010, 0.052, 0.012, 0.045];                 // how late each man is
// ---------------------------------------------------------------- helpers
const D2_K = [1, 1.07, 0.99, 0.96, 1.0, 0.98];                          // the size WM() gives each man (F.k): needed where two bodies must really touch
// world point of the belt at the angle a round the waist (0 front, +PI/2 his left, PI back). F: size of the drawn figure beside p.k
function d2Belt(p, a = 0, r = 15.5, F = 1) { const P = fr.ypr(p.pel, ...p.pelR), k = (p.k || 1) * F, q = fr.p(P, [Math.sin(a) * r, 5.5, Math.cos(a) * r * 0.78]), [X, Z] = dnRot(q[0] * k, q[2] * k, p.yaw); return [p.x + X, (p.y || 0) + q[1] * k, p.z + Z]; }
const d2W = (p, q) => { const k = p.k || 1, [X, Z] = dnRot(q[0] * k, q[2] * k, p.yaw); return [p.x + X, (p.y || 0) + q[1] * k, p.z + Z]; };          // figure -> world
const d2F = (p, w) => { const k = p.k || 1, [X, Z] = dnRot(w[0] - p.x, w[2] - p.z, -p.yaw); return [X / k, (w[1] - (p.y || 0)) / k, Z / k]; };       // world -> figure
const d2Ch = p => dnChest(p.pel, p.pelR, p.chest);
// a knee, as the drawing will bend it (figure frame)
function d2KneeAt(p, i) { const P = fr.ypr(p.pel, ...p.pelR), s = i ? 1 : -1, q = p.feet[i], h = fr.p(P, [s * 8.6, -3, 0]), FF = fr.ypr(q.p, q.yaw, q.pitch, 0), kd = q.knee || [s * 0.18 + Math.sin(q.yaw), 0, Math.cos(q.yaw)]; return { h, k: ik3(h, fr.p(FF, [0, 8, 0]), 43, 42.6, v3.add(kd, P.z, 0.7))[0] }; }
// a pose function from written keys. key: [t, {fields}, tension]; a field that is left out keeps its last value
//   x z yaw      where he stands       pel [dx, h, dz]  pelR  c (chest)  n (head)  s (shoulders)
//   fR fL        [X, Y, Z, yaw, pitch] of the sole in the WORLD        ld [r, l] weight on them (1 = planted: the hips give way, not the foot)
//   R L rp lp rw lw rh lh   hands from the middle of the shoulders in the chest's axes, elbows, wrists, hand names (as in dnU)
// o: hold [[hand, fn(t, p) world point, w(t), back]], add(t, V) , post(t, p), k
const D2_FLD = [['x', 1], ['z', 1], ['yaw', 1], ['pel', 3], ['pelR', 3], ['c', 3], ['n', 3], ['s', 2], ['fR', 5], ['fL', 5], ['ld', 2], ['R', 3], ['L', 3], ['rp', 3], ['lp', 3], ['rw', 3], ['lw', 3]], D2_IX = (() => { const o = {}; let i = 0; for (const [k, n] of D2_FLD) { o[k] = i; i += n; } return o; })();
const D2_REST = { x: 0, z: 0, yaw: 0, pel: [0, 92, 0], pelR: [0, 0, 0], c: [0, 0, 0], n: [0, 0, 0], s: [0, 0], fR: [-10, 0, 0, -0.2, 0], fL: [10, 0, 0, 0.2, 0], ld: [1, 1], R: [-25, -48, 9], L: [25, -48, 9], rp: [-0.7, -0.15, -0.8], lp: [0.7, -0.15, -0.8], rw: [0, 0, 0], lw: [0, 0, 0], rh: 'relax', lh: 'relax' };
function d2Keyed(keys, o = {}) { let cur = Object.assign({}, D2_REST, o.base || {}); const K = keys.map(([t, q, ten]) => { cur = Object.assign({}, cur, q); const v = []; for (const [k, n] of D2_FLD) n === 1 ? v.push(cur[k]) : v.push(...cur[k].slice(0, n)); return [t, v, ten || 0, [cur.rh, cur.lh]]; }), I = D2_IX, lag = o.lag ?? 0.03;
    const hand = t => { let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)], u = A === B ? 0 : smooth(clamp((t - A[0]) / Math.max(0.05, B[0] - A[0]) * 1.5 - 0.35)); return [0, 1].map(k => dnHandMix(A[3][k], B[3][k], u)); };
    const run = t => { const V = dnCR(K, t).slice(), Va = dnCR(K, t - lag); for (let i = I.R; i < I.rw + 6; i++) V[i] = Va[i]; if (o.add) o.add(t, V); const g = (k, n) => V.slice(I[k], I[k] + n), x = V[I.x], z = V[I.z], yaw = V[I.yaw], pel = g('pel', 3), pelR = g('pelR', 3), chest = g('c', 3), ld = g('ld', 2).map(q => clamp(q));
        const feet = ['fR', 'fL'].map((k, i) => { const q = g(k, 5), [X, Z] = dnRot(q[0] - x, q[2] - z, -yaw); return { p: [X, q[1], Z], yaw: q[3] - yaw, pitch: q[4], load: ld[i] }; });
        // a leg has a length: a planted foot pulls the hips down, a free one comes along
        for (let pass = 0; pass < 2; pass++) for (const i of [0, 1]) { const P = fr.ypr(pel, ...pelR), h = fr.p(P, [(i ? 1 : -1) * 8.6, -3, 0]), q = feet[i], a = fr.p(fr.ypr(q.p, q.yaw, q.pitch, 0), [0, 8, 0]), d = v3.sub(a, h), l = v3.len(d), m = 85.2; if (l <= m) continue; const e = v3.mul(d, (l - m) / l); pel[0] += e[0] * ld[i]; pel[1] += e[1] * ld[i]; pel[2] += e[2] * ld[i]; q.p = v3.add(q.p, e, -(1 - ld[i])); }
        const Ch = dnChest(pel, pelR, chest), sho = g('s', 2), hp = hand(t - lag), arms = [0, 1].map(i => { const s = i ? 1 : -1, sh = [s * DN.shx, sho[i], 0]; let q = g(i ? 'L' : 'R', 3); const d = v3.sub(q, sh), l = v3.len(d); if (l > DN.arm) q = v3.add(sh, d, DN.arm / l); return { h: fr.p(Ch, q), pole: fr.d(Ch, v3.nrm(g(i ? 'lp' : 'rp', 3))), wr: g(i ? 'lw' : 'rw', 3), pose: hp[i] }; });
        const p = { x, z, y: 0, yaw, pel, pelR, chest, head: g('n', 3), sho, feet, arms, k: o.k ?? 1, air: 0 };
        for (const [i, fn, wf, back] of o.hold || []) { const w = typeof wf === 'function' ? wf(t) : wf ?? 1; if (w > 0) d2Reach(p, i, fn(t, p), w, back); }
        if (o.post) o.post(t, p); return p; };
    const mem = new Map(), pf = t => { let p = mem.get(t); if (!p) { p = run(t); if (mem.size > 40) mem.clear(); mem.set(t, p); } return p; }; return pf; }
// the true world point w, as a figure drawn at the size F has to aim at it; and a point of his own body, as drawn
const d2Aim = (p, w, F) => [p.x + (w[0] - p.x) / F, w[1] / F, p.z + (w[2] - p.z) / F], d2Drawn = (p, q, F) => { const [X, Z] = dnRot(q[0], q[2], p.yaw), k = (p.k || 1) * F; return [p.x + X * k, (p.y || 0) + q[1] * k, p.z + Z * k]; };
// a bigger man takes bigger steps: his path is scaled with him (about X, Z), or his planted feet would creep. F as above
function d2True(pf, F = 1, X = 0, Z = 0) { const f = t => { const p = pf(t), k = (p.k || 1) * F; return k === 1 ? p : Object.assign({}, p, { x: X + (p.x - X) * k, z: Z + (p.z - Z) * k }); }; if (pf.contacts) { const k = (pf.score?.k ?? 1) * F; f.contacts = pf.contacts.map(L => L.map(c => Object.assign({}, c, { x: X + (c.x - X) * k, z: Z + (c.z - Z) * k }))); } return f; }
// bring hand i to a world point (back: cm short of it, for the length of the hand)
function d2Reach(p, i, w, k = 1, back = 0) { const Ch = d2Ch(p), sh = fr.p(Ch, [(i ? 1 : -1) * DN.shx, p.sho[i], 0]); let g = d2F(p, w); if (back) g = v3.add(g, v3.nrm(v3.sub(sh, g)), back); let h = v3.mix(p.arms[i].h, g, k); const d = v3.sub(h, sh), l = v3.len(d); if (l > DN.arm) h = v3.add(sh, d, DN.arm / l); p.arms[i] = Object.assign({}, p.arms[i], { h }); return p; }
// hands in the world laid over a finished pose function: H = [[hand, fn(t) world, w(t), back], ...]
function d2With(pf, H, post) { const f = t => { const p = pf(t), q = Object.assign({}, p, { arms: p.arms.slice() }); for (const [i, fn, wf, back] of H) { const w = wf ? wf(t) : 1; if (w > 0) d2Reach(q, i, fn(t), w, back); } if (post) post(t, q); return q; }; f.contacts = pf.contacts; f.ref = pf.ref; return f; }
const d2B = n => n * BT, d2Win = (t, a, b, e = 0.12) => smooth((t - a) / e) * (1 - smooth((t - b) / e));
// each man's own version of a shared pose (as in the opening), plus his delay
const d2ManU = (i, o) => dnManU(i, dnU(o));

// ============================================================================
// D1  THE WEDGE, 15.0-16.364. Stamp, stamp; the whole wedge swings away and back; one leg high across. Arms from low and wide to overhead
// ============================================================================
const D2_VEE = [[0, 40], [-96, 2], [-49, -84], [50, -84], [97, 2], [-146, -92]];
function d2Vee(i) { return dnMemo('d2vee' + i, () => {
    const m = DN_MEN[i], six = i === 5, dt = D2_DT[i], b = q => d2B(33 + q) + dt, A = m.amp, yT = six ? 1.25 : [1.75, 1.45, 1.9, 1.85, 1.7][i], kH = [64, 40, 58, 70, 54, 22][i], sp = !six && i !== 1;
    const ref = [[b(-3), 0, -10, 0, 1], [b(-1.2), 0, -4, 0, 0.6], [b(0), 0, 0, 0.0, 0.6], [b(0.62), 0, 4, -0.12, 0.3], [b(1.30), 8, 2, yT, 0.55], [b(1.98), 2, 8, 0.05, 0.3], [b(2.4), 0, 10, -0.10, 0.6], [b(3.2), 0, 14, 0, 0.8], [b(4.4), 0, 14, 0, 1]];
    const steps = [
        [b(-1.0), 1, 2, 0, 0, { sw: 0.26, h: 8, dip: 2 }],
        [b(0), 0, -9, 4, -0.10, { sw: 0.34, h: 12, v: [-6, 30 * m.knee, 14], pt: 0.35, lp: 0.0, dip: m.dip + 4 }],                    // stamp
        [b(0.5), 1, 9, 4, 0.10, { sw: 0.21, h: 12, v: [6, 20 * m.knee, 10], pt: 0.35, lp: 0.0, dip: m.dip + 4, piv: 0.5, off: b(1.0) }],   // stamp
        [b(0.93), 0, 10, 14, 0.25, { sw: 0.25, h: 9, lp: 0.30, pt: 0.6, dip: 2, piv: 0.75, off: b(1.42), ball: 0.12 }],                 // across, and round
        [b(1.27), 1, 6, -4, 0.0, { sw: 0.14, h: 6, lp: 0.30, dip: 2.4, piv: -0.9, off: b(1.72) }],
        [b(1.66), 0, 0, 4, 0.0, { sw: 0.11, h: 6, lp: 0.25, dip: 1.6, piv: -0.35, off: b(2.02) }],
        [b(1.98), 1, -3, 2, 0.12, { sw: 0.12, h: 6, lp: 0.10, dip: m.dip + 1.6, ball: sp ? 0.24 : 0, off: b(3.5) }],                   // stands for the kick
        [b(2.98), 0, -6, 8, -0.06, { sw: 0.44, h: 6, v: [22, kH, kH * 0.86], vk: 1.35, pt: 0.75, lp: 0.05, dip: m.dip + 3 }],            // high across, down on the beat
        [b(3.8), 1, 4, 4, 0, { sw: 0.2, h: 8, dip: 2 }]];
    const u = (q, o, ten) => [b(q), d2ManU(i, o), ten || m.tens * 0.5];
    const up = six ? [
        u(-1, { h: -2, R: [-28, -44, 10], L: [28, -44, 10] }), u(0.02, { h: -9, c: [-0.10, 0.08, 0.04], n: [0.06, -0.04, 0], R: [-44, -34, 14], L: [44, -34, 14], rp: [-0.6, -0.2, -0.7], lp: [0.6, -0.2, -0.7] }), u(0.52, { h: -9, c: [0.12, 0.08, -0.04], n: [-0.06, -0.04, 0], R: [-44, -34, 14], L: [44, -34, 14], rp: [-0.6, -0.2, -0.7], lp: [0.6, -0.2, -0.7] }),
        u(1.3, { h: -4, c: [0.2, 0.02, 0], R: [-26, -26, 26], L: [26, -26, 26], rh: 'relax', lh: 'relax' }), u(2.45, { h: -1, c: [0, -0.10, 0.03], n: [0, -0.06, 0], s: [4, 4], R: [-42, 30, 8], L: [42, 30, 8], rp: [-0.6, -0.7, -0.3], lp: [0.6, -0.7, -0.3], rh: 'open', lh: 'open' }), u(3.05, { h: -7, R: [-46, 4, 16], L: [46, 4, 16], rh: 'open', lh: 'open' }), u(4.2, { h: -3, R: [-32, -36, 12], L: [32, -36, 12] })]
        : [
        u(-1, { h: -10, c: [0, 0.18, 0], n: [0, -0.18, 0], R: [-36, -34, 18], L: [36, -34, 18], rp: [-0.8, 0.1, -0.4], lp: [0.8, 0.1, -0.4], rh: 'claw', lh: 'claw' }),
        u(-0.35, { h: -4, d: [5, 0], p: [0, 0, 0.05], c: [0.10, 0.06, -0.05], n: [-0.05, -0.10, 0.04], R: [-48, -12, 14], L: [50, -16, 14], rh: 'claw', lh: 'claw' }),
        u(0.03, { h: -23, d: [-4, 2], p: [0.12, 0.18, -0.04], c: [-0.30, 0.34, -0.10], n: [0.18, -0.40, 0.05], s: [0, 3], R: [-50, -30, 16], L: [54, -10, -6], rp: [-0.6, 0.1, -0.6], lp: [0.4, -0.5, -0.8], rh: 'claw', lh: 'claw' }),
        u(0.54, { h: -24, d: [4, 2], p: [-0.12, 0.18, 0.04], c: [0.32, 0.34, 0.10], n: [-0.18, -0.40, -0.05], s: [3, 0], R: [-54, -10, -6], L: [50, -30, 16], rp: [-0.4, -0.5, -0.8], lp: [0.6, 0.1, -0.6], rh: 'claw', lh: 'claw' }),
        u(0.95, { h: -9, p: [0.10, 0.06, 0.03], c: [0.30, 0.08, 0.10], n: [0.0, -0.10, -0.04], R: [-34, -16, 34], L: [46, -8, 14], rp: [-0.9, -0.2, 0], lp: [0.6, -0.4, -0.6], rh: 'relax', lh: 'open' }),
        u(1.32, { h: -8, c: [0.24, 0.12, 0], n: [-0.6, -0.08, 0.05], R: [-20, -12, 34], L: [40, -4, 24], rp: [-0.9, -0.3, 0], lp: [0.8, -0.4, -0.2], rh: 'claw', lh: 'open' }),
        u(1.72, { h: -13, p: [-0.10, 0.08, 0], c: [-0.34, 0.12, -0.06], n: [0.3, -0.12, 0.04], R: [-50, -16, -6], L: [22, -14, 36], rp: [-0.4, -0.4, -0.8], lp: [0.9, -0.2, 0], rh: 'open', lh: 'claw' }),
        u(2.0, { h: -10, p: [0, 0.05, 0.04], c: [-0.10, 0.02, 0.04], n: [0.05, -0.10, 0], R: [-44, 6, 18], L: [44, 8, 18], rp: [-0.8, -0.5, -0.2], lp: [0.8, -0.5, -0.2], rh: 'open', lh: 'open', s: [2, 2] }),
        u(2.46, { h: 1, d: [5, -5], p: [0.12, -0.22, 0.10], c: [-0.16, -0.06, -0.10], n: [0.06, 0.04, 0.06], s: [8, 8], R: [-36, 44, 4], L: [38, 46, 2], rp: [-0.8, -0.5, -0.2], lp: [0.8, -0.5, -0.2], rh: 'open', lh: 'open' }, 0.3),
        u(2.80, { h: -2, d: [3, -3], p: [0.06, -0.10, 0.04], c: [-0.08, -0.12, -0.04], n: [0, -0.04, 0], s: [7, 7], R: [-40, 42, 4], L: [40, 44, 2], rp: [-0.8, -0.5, -0.2], lp: [0.8, -0.5, -0.2], rh: 'open', lh: 'open' }),
        u(3.04, { h: -20, d: [-3, 2], p: [0, 0.14, -0.05], c: [0.10, 0.22, 0.06], n: [0, -0.26, 0], R: [-54, 2, 12], L: [54, 6, 10], rp: [-0.4, -0.7, -0.6], lp: [0.4, -0.7, -0.6], rh: 'claw', lh: 'claw' }),
        u(4.2, { h: -8, c: [0, 0.08, 0], R: [-38, -28, 18], L: [38, -28, 18], rh: 'claw', lh: 'claw' })];
    const cam = [20, 145, 470], look = [[b(-2), cam, 0.55], [b(0), cam, 0.7], [b(3), cam, 0.8]], [X, Z] = D2_VEE[i];
    const add = (t, U) => { const s = Math.sin(t * 2.7 + i * 2.1); U[9] += 0.04 * s; U[8] += 0.012 * Math.sin(t * 3.3 + i); };
    return dnAt(d2True(dnScore({ ref, steps, up, look, add, w: m.w, H: m.H, heavy: m.heavy, dip: m.dip, lag: m.lag, sway: 0.75, k: m.k, out: 0.32 }), D2_K[i]), X, Z, 0); }); }

// ============================================================================
// D2  FEET, 16.364-17.273. A fast crossing step to screen right: before, side, behind, side, stamp. Feet do the talking; the bodies ride quietly on top
// k 0..2 from the left: Colin, Perrin, Gaultier
// ============================================================================
const D2_FEET = [3, 0, 1];
function d2Feet(k) { return dnMemo('d2feet' + k, () => {
    const i = D2_FEET[k], m = DN_MEN[i], dt = [0.026, 0, 0.018][k], b = q => d2B(36 + q) + dt, w = 8.5, G = i === 1 ? 0.7 : i === 3 ? 1.2 : 1, ref = [], steps = [], up = [];
    // one pattern lasts two beats and is repeated the other way round before and after, so it never starts from nothing
    for (const n of [-1, 0, 1]) { const D = n ? -1 : 1, T = q => b(n * 2 + q), a = D > 0 ? 0 : 1, c = 1 - a, X = q => D * q;      // a: the foot that crosses
        ref.push([T(-0.12), X(-46), 0, X(0.16), 0.3], [T(0.5), X(-14), 0, X(0.10), 0], [T(1.0), X(14), 0, X(-0.14), 0], [T(1.36), X(36), 0, X(0.0), 0.2], [T(1.7), X(44), 2, 0, 0.8]);
        steps.push([T(0), a, X(2 * w + 9), 13, X(0.30), { sw: 0.235, h: 8, v: [X(4), 27 * G, 22], pt: 0.75, lp: 0.40, dip: 1.6, off: T(0.66), rise: 0.8 }],       // crosses before
            [T(0.5), c, X(9), -2, X(0.22), { sw: 0.20, h: 7, v: [X(4), 17 * G, 3], pt: 0.5, lp: 0.30, dip: 1.4, off: T(1.14), rise: 0.7 }],                               // side
            [T(1.0), a, X(2 * w + 7), -14, X(-0.10), { sw: 0.15, h: 6, v: [X(-3), 15 * G, -13], pt: 0.9, lp: 0.50, dip: 1.6, off: T(1.42), rise: 0.8, ball: 0.28 }],        // crosses behind
            [T(1.333), c, X(6), 0, X(0.24), { sw: 0.088, h: 5, v: [0, 9 * G, 2], pt: 0.5, lp: 0.26, dip: 1.4, off: T(1.76), rise: 0.5 }],                                 // side
            [T(1.667), a, X(-4), 5, X(-0.05), { sw: 0.108, h: 8, v: [0, 24 * G, 10], pt: 0.15, lp: 0.0, dip: 4.5 + m.dip * 0.6, off: T(1.93), rise: 0.3 }]);               // stamp, flat
        const hip = { R: [-32, -37, 4], L: [32, -37, 4], rp: [-1, 0.1, -0.35], lp: [1, 0.1, -0.35], rh: 'fist', lh: 'fist' };
        for (const [q, o] of [[0, { h: -8, p: [0.22, 0.06, 0.05], c: [-0.30, 0.08, -0.05] }], [0.5, { h: -5, p: [0.05, 0.03, -0.03], c: [-0.06, 0.02, 0.04] }], [1.0, { h: -9, p: [-0.24, 0.06, 0.05], c: [0.30, 0.08, -0.05] }], [1.36, { h: -5, p: [0, 0, 0], c: [0, 0.02, 0] }], [1.70, { h: -13, p: [0.06, 0.12, 0], c: [-0.10, 0.18, 0.04], n: [0, -0.2, 0] }]]) { const U = dnU(Object.assign({}, hip, o)); up.push([T(q), D > 0 ? U : dnMirU(U), 0]); } }
    ref.sort((p, q) => p[0] - q[0]); up.sort((p, q) => p[0] - q[0]);
    return dnAt(d2True(dnScore({ ref, steps, up, w, H: m.H, heavy: m.heavy * 0.8, dip: 1.5, lag: 0.04, sway: 0.55, k: m.k, out: 0.16 }), D2_K[i]), (k - 1) * 55, [-8, 6, -14][k], 0); }); }

// ============================================================================
// D3  ARM OVER SHOULDER, 17.273-18.182. Gaultier (k 0, left) and Josse (k 1) lean on each other and roar; the outer arms go up, the outer legs kick by turns
// ============================================================================
function d2Pair0(k) { return dnMemo('d2pair0' + k, () => {
    const i = k ? 4 : 1, m = DN_MEN[i], S = k ? -1 : 1, b = q => d2B(38 + q) + (k ? 0.012 : 0.026), out = k ? 1 : 0, inn = 1 - out, ref = [[b(-3), 0, 0, 0.16 * S, 1], [b(5), 0, 0, 0.16 * S, 1]], steps = [], up = [];
    for (let n = -3; n < 5; n++) { const mine = ((n % 2) + 2) % 2 === k, q = b(n); // on his beats he kicks, on the other's he stands and sinks
        if (mine) steps.push([q - 0.03, inn, 0, 0, 0, { sw: 0.13, h: 4, lp: 0.05, dip: 3 }], [q + 0.40, out, -4 * S, 3, 0, { sw: 0.36, h: 8, v: [-12 * S, 42, 38], vk: 1.3, pt: 0.7, lp: 0.1, dip: 3 }]);
        const sw = mine ? 1 : -1;                                          // the pair rocks to the side of the one who stands
        up.push([q, dnU({ h: mine ? -8 : -14, d: [S * sw * 5, 0], p: [0, 0.05, 0.03 * sw * S], c: [0.10 * S, 0.10, S * 0.06 * sw], n: [0.16 * S, -0.10, S * 0.13 * sw], s: k ? [7, 2] : [2, 7], R: k ? [-44, 4, -12] : [-44, 12, 18], L: k ? [44, 12, 18] : [44, 4, -12], rp: k ? [-0.4, -0.5, -0.8] : [-0.8, -0.6, 0], lp: k ? [0.8, -0.6, 0] : [0.4, -0.5, -0.8], rh: 'fist', lh: 'fist' }), 0.1],
            [q + BT * 0.5, dnU({ h: mine ? -2 : -7, d: [S * sw * 9, mine ? -4 : 0], p: [0, mine ? -0.16 : 0.02, 0.05 * sw * S], c: [0.05 * S, mine ? -0.14 : -0.02, S * 0.10 * sw], n: [0.05 * S, mine ? -0.26 : -0.12, S * 0.20 * sw], s: k ? [7, 6] : [6, 7], R: k ? [-44, 4, -12] : [-38, 42, 8], L: k ? [38, 42, 8] : [44, 4, -12], rp: k ? [-0.4, -0.5, -0.8] : [-0.8, -0.6, 0], lp: k ? [0.8, -0.6, 0] : [0.4, -0.5, -0.8], rh: k ? 'relax' : 'fist', lh: k ? 'open' : 'relax' }), 0.1]); }
    const add = (t, U) => { const q = t / BT; U[9] += 0.10 * Math.sin(q * Math.PI + k * 1.4); U[11] += 0.05 * Math.sin(q * TAU + k); U[7] += 0.02 * Math.sin(t * 23 + k); };                                        // the laugh shakes them
    return dnAt(dnScore({ ref, steps, up, add, w: 11, H: m.H, heavy: m.heavy, dip: m.dip, lag: 0.05, sway: 0.8, k: m.k, out: 0.3 }), k ? 29 : -29, k ? 6 : -7, 0); }); }
function d2Pair(k) { return dnMemo('d2pair' + k, () => { const me = d2Pair0(k), he = d2Pair0(1 - k); // Gaultier, the bigger, stands half a step back: his arm goes behind Josse's neck to the far shoulder; Josse's hand lies on Gaultier's near shoulder
    return d2With(me, [[k ? 0 : 1, t => { const p = he(t), C = d2Ch(p), M = [1, 4]; return d2Aim(me(t), d2Drawn(p, fr.p(C, k ? [20, 1.5 + (p.sho[1] || 0) * 0.8, 0] : [11, 4.5 + (p.sho[1] || 0) * 0.7, -3]), D2_K[M[1 - k]]), D2_K[M[k]]); }, null, 5]], (t, p) => { const i = k ? 0 : 1; p.arms[i] = Object.assign({}, p.arms[i], { pole: fr.d(d2Ch(p), k ? [-0.5, -0.8, -0.5] : [0.1, 0.2, -1]), pose: DN_HP.hold, wr: [k ? 1.1 : 0.25, 0, 0] }); }); }); }

// ============================================================================
// D4  THE WHEEL, 18.182-20.0, for the view from straight above. World cm round (0, 0), x right, z toward the viewer's foot of the frame.
// ->  { x, z, yaw, lean (+ out), r, a, head:[x,z], handL:[x,z], handR:[x,z], foot:[[x,z,out], [x,z,out]] }   (foot 0 = his right)
// They face the middle; neighbours share one hand point exactly. out: 0 under him .. 1 kicked out behind the ring.
// ============================================================================
function d2WheelRot(t) { const q = t / BT - 40, s = u => u - Math.sin(u * TAU) / TAU * 0.55; return 0.18 + (q < 2 ? 0.50 * s(Math.max(-1, q)) : 1.0 - 0.42 * s(Math.min(3, q - 2) < 0 ? 0 : q - 2)) + (q > 1.7 && q < 2.3 ? 0.03 * Math.sin(Math.PI * (q - 1.7) / 0.6) : 0); }
function d2Wheel(i, t) { const slot = DN_SLOT[i], m = DN_MEN[i], q = t / BT - 40, dir = q < 2 ? 1 : -1, rot = d2WheelRot(t), a = slot * TAU / 6 + rot, R = 97 - 17 * Math.sin(Math.PI * q / 2) ** 2, pol = (g, r) => [Math.sin(g) * r, Math.cos(g) * r], vr = (d2WheelRot(t + 0.02) - d2WheelRot(t - 0.02)) / 0.04;
    const [x, z] = pol(a, R), lean = 0.35 * Math.cos(Math.PI * q) + 0.12 * Math.sin(t * 5 + i), tw = clamp(vr * 0.16, -0.4, 0.4), rh = R * 0.885 + 4 * Math.cos(Math.PI * q), hand = s => pol(a + s * TAU / 12 - 0.05 * vr * 0.3, rh);
    // facing the middle his left is the side of the smaller angle
    const f = [0, 1].map(k => { const ph = q + (k ? 0 : 1) + D2_DT[i] / BT * 0.6, u = ((ph % 2) + 2) % 2, kick = u < 1 ? Math.sin(Math.PI * u) ** 1.3 : 0, sd = k ? -1 : 1, g = a + sd * 0.095 + dir * 0.10 * (u - 1) * (u >= 1 ? 0.6 : 0), out = kick * (0.75 + 0.25 * m.knee); return [...pol(g + sd * 0.05 * out, R + 3 + 36 * out), out]; });
    return { x, z, yaw: a + Math.PI + tw, r: R, a, lean, head: pol(a + 0.02 * vr, R + 10 * lean - 2), handL: hand(-1), handR: hand(1), foot: f }; }

// ============================================================================
// D6  THE DOUBLE SPIN, Perrin. Winds up before the cut, turns twice on the ball of his left foot, stops on the HEY (21.364) facing us, claps at 21.515 and 21.667
// ============================================================================
function d2Spin() { return dnMemo('d2spin', () => {
    const b = q => d2B(46 + q), T0 = b(-1.0), HEY = b(1), ref = [[b(-3), 0, 0, 0, 1], [b(-1.7), 0, 0, -0.10, 0.4], [T0, 0, 0, -0.62, 0.7], [b(-0.62), 0, 0, 0.7, 0], [b(-0.2), 0, 1, 4.2, 0], [b(0.25), 0, 2, 8.6, 0], [b(0.66), 0, 4, 11.8, 0], [b(0.93), 0, 6, TAU * 2 - 0.02, 0.5], [b(1.15), 0, 7, TAU * 2 + 0.04, 0.8], [b(5), 0, 8, TAU * 2, 1]];
    const steps = [[b(-2), 0, 0, 0, 0, { sw: 0.24, h: 8 }], [b(-1.5), 1, 2, 4, 0, { sw: 0.24, h: 8, dip: 2 }],
        [b(-1.05), 0, -10, -8, -0.3, { sw: 0.2, h: 8, lp: 0.2, dip: 4, off: b(-0.55), rise: 0.95 }],                                                                              // the push
        [b(-0.76), 1, -9.5, 3, 0.1, { sw: 0.15, h: 7, lp: 0.35, ball: 0.52, piv: TAU * 2 - 0.9, off: b(0.99), rise: 0.6, dip: 1 }],                                              // the axis
        [b(1.0), 0, -7, 6, -0.12, { sw: 0.70, h: 5, v: [-2, 33, 13], vk: 0.5, pt: 0.95, lp: 0.0, dip: 6 }],                                                                          // free foot at the knee; down on the shout
        [b(1.09), 1, 7, 2, 0.12, { sw: 0.045, h: 2, lp: 0.0, dip: 3 }],
        [b(1.62), 0, -6, 6, 0, { sw: 0.2, h: 9, v: [0, 12, 6], lp: 0.1, dip: 3 }], [b(2.0), 1, 5, 6, 0, { sw: 0.2, h: 9, v: [0, 12, 6], lp: 0.1, dip: 3 }], [b(2.6), 0, -5, 6, 0, { sw: 0.2, h: 9 }]];
    const up = [[b(-2), dnU({ h: -6, R: [-34, -30, 18], L: [34, -30, 18] })],
        [b(-1.0), dnU({ p: [-0.16, 0.08, 0.04], h: -19, c: [-0.62, 0.14, 0.08], n: [0.66, -0.08, 0], R: [-46, -14, -22], L: [6, -12, 40], rp: [-0.3, -0.3, -0.9], lp: [0.9, 0, 0], rh: 'open', lh: 'open', s: [2, 2] })],
        [b(-0.55), dnU({ p: [0.10, 0, 0], h: -2, c: [0.26, -0.02, 0], n: [0.4, -0.04, 0], R: [-42, 2, 28], L: [52, 4, -4], rp: [-0.8, -0.4, 0], lp: [0.4, -0.6, -0.7], rh: 'open', lh: 'open', s: [3, 3] })],
        [b(0.0), dnU({ p: [0.05, -0.02, 0.03], h: 5, c: [0.08, -0.06, 0.05], n: [0.1, -0.04, 0], R: [-50, 12, 8], L: [52, 16, 2], rp: [-0.5, -0.8, -0.2], lp: [0.5, -0.8, -0.2], rh: 'open', lh: 'open', s: [4, 4] })],
        [b(0.55), dnU({ p: [0.03, -0.02, 0], h: 5, c: [0.05, -0.08, -0.04], n: [0, -0.06, 0], R: [-40, 34, 12], L: [42, 36, 8], rp: [-0.8, -0.5, 0], lp: [0.8, -0.5, 0], rh: 'open', lh: 'open', s: [7, 7] })],
        [b(1.03), dnU({ p: [0, 0.10, -0.03], h: -18, c: [0.05, 0.02, 0.05], n: [0, -0.16, -0.05], R: [-53, 10, 12], L: [54, 12, 8], rp: [-0.4, -0.8, -0.4], lp: [0.4, -0.8, -0.4], rh: 'open', lh: 'open', s: [3, 3] }), 0.3],
        [b(1.333), dnU({ p: [0.04, 0.08, 0.05], h: -11, d: [4, 0], c: [-0.06, 0.06, 0.08], n: [0.05, -0.16, 0.12], R: [-4, -8, 32], L: [4, -8, 32], rh: 'flat', lh: 'flat' })],
        [b(1.667), dnU({ p: [-0.04, 0.02, -0.05], h: -7, d: [-4, 0], c: [0.06, -0.10, -0.08], n: [-0.05, -0.30, -0.13], R: [-4, -6, 32], L: [4, -6, 32], rh: 'flat', lh: 'flat' })],
        [b(2.1), dnU({ p: [0, -0.02, 0.03], h: -8, d: [2, 0], c: [0, -0.10, 0.05], n: [0, -0.18, 0.06], R: [-44, -6, 18], L: [44, -6, 18], rh: 'open', lh: 'open' })], [b(4), dnU({ h: -5, R: [-30, -36, 14], L: [30, -36, 14] })]];
    const cl = dnClapTo([sl(12, 10), sl(12, 11)], { y: -18, z: 32, a: 13, w: t => d2Win(t, sl(12, 9.15), sl(12, 11.5), 0.11) }), cam = [0, 152, 400];
    const add = (t, U) => { cl(t, U); const e = d2Win(t, 21.42, 22.2, 0.15); U[7] += 0.03 * e * Math.sin(t * 33); U[12] += 1.2 * e * Math.sin(t * 33 + 1); U[13] += 1.2 * e * Math.sin(t * 33 + 1.4); };
    return dnScore({ ref, steps, up, add, look: [[b(-2), cam, 0.8], [b(-1), cam, 0.95], [b(0.9), cam, 0.95], [b(1.3), cam, 0.7]], w: 9, H: 92.5, heavy: 0.11, lag: 0.03, sway: 0.8, out: 0.24, counter: 0.4 }); }); }

// ============================================================================
// W3  PERRIN LAUGHS, 25.455-26.364: hopping side step to screen left and back, hands on his hips, head thrown back, then arms open
// ============================================================================
function d2Laugh() { return dnMemo('d2laugh', () => {
    const b = q => d2B(56 + q), ref = [[b(-3), 20, 0, 0.1, 0.6], [b(-1.1), 18, 0, 0.12, 0.6], [b(0.0), 10, 0, 0.10, 0], [b(1.0), -20, 2, -0.10, 0.4], [b(1.5), -22, 3, -0.02, 0.6], [b(2.1), -14, 4, 0.10, 0.3], [b(3.2), 14, 4, 0.08, 0.6], [b(4.5), 14, 4, 0, 1]];
    const hop = (q, f, dx, o = {}) => dnSkip(b(q), f, dx, 3, Object.assign({ knee: 24, fwd: 14, hx: f ? -5 : -5 }, o));
    const steps = [...hop(-2, 0, 0), ...hop(-1, 1, 0), ...hop(0, 0, -7, { knee: 26 }), [b(0.92), 1, -2, -3, 0, { sw: 0.13, h: 5, v: [0, 6, 0], lp: 0.2, dip: 3, off: b(1.32) }], [b(1.30), 0, -8, 2, 0, { sw: 0.13, h: 8, v: [-4, 10, 4], lp: 0.05, dip: 4, off: b(2.4) }], [b(1.95), 1, 8, 3, 0.1, { sw: 0.24, h: 10, v: [5, 22, 12], lp: 0.1, dip: 3 }], [b(2.9), 0, -2, 3, 0, { sw: 0.26, h: 10, v: [-4, 18, 10], dip: 3 }], [b(3.6), 1, 0, 3, 0, { sw: 0.24, h: 9 }]];
    const hip = { R: [-32, -37, 3], L: [32, -37, 3], rp: [-1, 0.1, -0.35], lp: [1, 0.1, -0.35], rh: 'fist', lh: 'fist' };
    const up = [[b(-2), dnU({ h: -6, ...hip })], [b(-0.6), dnU({ h: -4, c: [0.10, -0.02, 0.05], n: [-0.05, -0.06, 0.08], ...hip })],
        [b(0.1), dnU({ h: -9, p: [0.05, 0.05, -0.05], c: [0.14, 0.06, 0.10], n: [-0.06, -0.06, -0.10], ...hip })],
        [b(0.55), dnU({ h: 0, p: [0.02, 0, 0.05], c: [-0.12, -0.04, -0.08], n: [0.08, -0.08, 0.12], ...hip, s: [3, 3] })],
        [b(1.05), dnU({ h: -8, p: [0, -0.06, 0], c: [0, -0.16, 0.03], n: [0.04, -0.20, 0.03], ...hip, s: [2, 2] })],
        [b(1.42), dnU({ h: -9, d: [-3, -4], p: [0, -0.12, 0.03], c: [-0.03, -0.28, 0.04], n: [0.06, -0.48, 0.10], R: [-34, -34, 6], L: [34, -34, 6], rp: [-1, 0.1, -0.35], lp: [1, 0.1, -0.35], rh: 'relax', lh: 'relax', s: [5, 5] })],       // thrown back
        [b(1.85), dnU({ h: -7, d: [4, 0], p: [0.05, 0.02, -0.03], c: [0.06, -0.06, 0.07], n: [0, -0.14, -0.10], R: [-52, -8, 14], L: [52, -2, 16], rp: [-0.3, -0.7, -0.5], lp: [0.3, -0.7, -0.5], rh: 'open', lh: 'open', s: [3, 3] })],
        [b(2.4), dnU({ h: -5, c: [0.10, -0.08, -0.05], n: [0, -0.10, 0.08], R: [-52, 4, 12], L: [52, 6, 14], rh: 'open', lh: 'open' })], [b(3.6), dnU({ h: -6, R: [-40, -20, 18], L: [40, -20, 18], rh: 'open', lh: 'open' })]];
    const add = (t, U) => { const e = 0.35 + 0.65 * d2Win(t, b(0.9), b(2.0), 0.2); U[7] += 0.032 * e * Math.sin(t * 30); U[10] += 0.03 * e * Math.sin(t * 30 + 0.8); U[12] += 1.3 * e * Math.sin(t * 30 + 1); U[13] += 1.3 * e * Math.sin(t * 30 + 1.5); };
    const cam = [-30, 150, 380]; return dnScore({ ref, steps, up, add, look: [[b(-2), cam, 0.6], [b(0.4), cam, 0.7], [b(1.0), 0], [b(1.6), 0], [b(2.1), cam, 0.8]], w: 9.5, H: 92.5, heavy: 0.1, lag: 0.05, sway: 0.65, out: 0.28, fly: 1.5 }); }); }

// ============================================================================
// T3  CLAP UNDER THE KNEE, 31.818-32.727: hop on one foot, the other knee comes up, the hands meet under the thigh at 32.045 (his right) and 32.500 (his left)
// ============================================================================
function d2Knee() { return dnMemo('d2knee', () => {
    const b = q => d2B(70 + q), ref = [[b(-4), -6, 0, 0, 0.6], [b(5), 6, 4, 0, 0.6]], steps = [], up = [], Cl = [];
    for (let n = -3; n < 5; n++) { const f = ((n % 2) + 2) % 2, D = f ? -1 : 1, q = b(n), st = f ? 0 : 1, fr2 = 1 - st; // even beats: he lands on his left, the right knee comes up
        steps.push([q, st, 0, 2, 0, { sw: 0.13, h: 6, lp: 0.30, dip: 3, off: q + BT * 0.30, rise: 0.85 }], [q + BT * 0.64, st, 0, 1, 0, { sw: 0.12, h: 3, lp: 0.35, dip: 2.4, off: q + BT * (1 + 0.36) }]);
        steps.push([q + BT * 1.0, fr2, 0, 2, 0, { sw: BT * 0.98 - 0.02, h: 6, v: [-19 * D, 58, 33], vk: 0.62, pt: 0.75, lp: 0.30, dip: 3, off: q + BT * 1.30, rise: 0.85 }]);
        const tc = q + BT * 0.5; Cl.push([tc, fr2]);
        const m = q => D > 0 ? q : dnMirU(q);
        // on the beat the arms fly up and open (one higher than the other), they come down wide, and only then close under the thigh
        up.push([q - 0.012, m(dnU({ h: -8, d: [3 * D, -2], p: [-0.10, -0.02, 0.05], c: [-0.12, -0.16, 0.10], n: [0.10, -0.12, -0.10], s: [8, 9], R: [-46, 28, 8], L: [30, 48, 4], rp: [-0.6, -0.8, -0.2], lp: [0.8, -0.5, -0.2], rh: 'open', lh: 'open' })), 0.2],
            [tc - 0.105, m(dnU({ h: -2, d: [3 * D, -4], p: [0.06, 0.12, -0.02], c: [0.02, 0.14, -0.05], n: [0, -0.26, 0.06], s: [3, 3], R: [-52, -4, 18], L: [53, 2, 16], rp: [-0.5, -0.6, -0.6], lp: [0.5, -0.6, -0.6], rh: 'open', lh: 'open' })), 0],
            [tc, m(dnU({ h: -3, d: [5 * D, -4], p: [0.12, 0.14, -0.08], c: [-0.04, 0.36, -0.22], n: [-0.05, -0.40, 0.14], R: [-10, -42, 34], L: [6, -42, 34], rp: [-1, 0, 0.2], lp: [1, 0, 0.2], rh: 'flat', lh: 'flat' })), 0],
            [tc + 0.095, m(dnU({ h: -4, d: [2 * D, -2], p: [0.02, 0.10, 0], c: [0, 0.16, 0], n: [0, -0.22, 0], s: [2, 2], R: [-50, -14, 20], L: [50, -10, 22], rp: [-0.5, -0.5, -0.7], lp: [0.5, -0.5, -0.7], rh: 'open', lh: 'open' })), 0]); }
    steps.sort((a, b) => a[0] - b[0]); const S = []; for (const s of steps) { const p = S.filter(q => q[1] === s[1]).pop(); if (p && s[0] - p[0] < 0.10) continue; S.push(s); }
    const base = dnScore({ ref, steps: S, up, w: 9, H: 92.5, heavy: 0.1, lag: 0.03, sway: 0.75, out: 0.24, fly: 1.4, post: (t, p) => { p.feet.forEach((f, i) => { const u = smooth((f.p[1] - 8) / 30), s = i ? 1 : -1; if (u > 0) f.knee = [s * (0.18 + 0.75 * u) + Math.sin(f.yaw) * (1 - u), 0.35 * u, Math.cos(f.yaw)]; }); }, look: [[b(-3), [10, 150, 400], 0.45], [b(4), [10, 150, 400], 0.45]] }), near = t => { let c = Cl[0]; for (const q of Cl) if (Math.abs(q[0] - t) < Math.abs(c[0] - t)) c = q; return c; };
    const hand = i => t => { const [tc, f] = near(t), p = base(t), K = d2KneeAt(p, f), m = v3.mix(K.h, K.k, 0.86), d = Math.abs(t - tc), s = i ? 1 : -1, gap = 3.2 + 40 * smooth(d / 0.11); return d2W(p, v3.add(m, [s * gap, -13 + 6 * smooth(d / 0.11), 1])); }, w = t => 1 - smooth((Math.abs(t - near(t)[0]) - 0.022) / 0.085);
    return d2With(base, [[0, hand(0), w, 0], [1, hand(1), w, 0]], (t, p) => { const k = w(t); if (k > 0.5) p.arms = p.arms.map((a, i) => Object.assign({}, a, { pose: DN_HP.flat || DN_HP.open, wr: [-0.4, 0, 0] })); }); }); }

// ============================================================================
// SERVANTS WITH TORCHES. The torch stands in the hand: D2_TORCH.up cm from the fist to the middle of the flame
// ============================================================================
const D2_TORCH = { up: 40, down: 34 };
/* W2, 23.636-25.455. k 0: the page crosses before us to screen right, pole upright on the side away from the dancers, the other hand a screen between flame
   and straw, looking back at them. k 1: a man further back goes the other way with his torch high and far out. */
function d2Servant(k) { return k === 2 ? d2Page() : dnMemo('d2serv' + k, () => {
    const b = q => d2B(52 + q), dt = BT * 2 / 3, n = 13, t0 = b(-2) + dt * 0.5, step = k ? 40 : 35, yaw = k ? -1.32 : 1.22, v = step / dt, x0 = k ? 175 : -60, z0 = k ? -70 : 158, dx = Math.sin(yaw), dz = Math.cos(yaw), at = t => [x0 + dx * v * (t - b(0)), z0 + dz * v * (t - b(0))];
    const ref = [], up = [], look = []; for (let i = -1; i <= n + 1; i++) { const t = t0 + i * dt, [x, z] = at(t); ref.push([t, x, z, yaw + 0.03 * Math.sin(i * 1.3), 0]); const s = i % 2 ? 1 : -1;
        up.push([t + 0.03, k ? dnU({ h: -4, c: [0.10 + 0.04 * s, -0.02, 0.05], n: [0.2, 0.02, 0], s: [8, 0], R: [-24, 40, 26], L: [27, -40, 14 - 8 * s], rp: [-0.9, -0.4, 0], lp: [0.7, -0.1, -0.7], rh: 'grip', lh: 'relax' })
            : dnU({ h: -7, d: [0, -2], p: [0, 0.03, 0], c: [-0.22 + 0.03 * s, 0.10, -0.04], n: [0.8, 0.06, 0.04], s: [2, 4], R: [-15, -9 + 0.8 * s, 36], L: [5, 13 + 0.8 * s, 37], rp: [-0.9, -0.5, 0], lp: [0.9, -0.5, 0.1], rh: 'grip', lh: 'cup' in DN_HP ? 'cup' : 'hold' }), 0.2]); }
    const steps = dnWalk(t0, n, dt, k, { step, sw: 0.72, h: 5, lp: -0.18, dip: 1.0 });
    const T = k ? [60, 120, -420] : [-20, 125, -60]; look.push([b(-3), T, k ? 0.5 : 0.9], [b(1.0), T, k ? 0.5 : 0.95], [b(1.6), t => { const [x, z] = at(t); return [x + dx * 200, 110, z + dz * 200]; }, 0.7], [b(2.3), T, k ? 0.6 : 0.95], [b(6), T, k ? 0.6 : 0.95]);
    return dnScore({ ref, steps, up, look, add: dnLife(31 + k, 0.35), w: 8, H: 91.5, lag: 0.02, sway: 0.5, out: 0.14, drag: 0.2 }); }); }
/* W2 seen from the dancers' side: the page hurries along BEHIND them (z -40) to screen right, x -95 .. 85, chest and face open to us. The torch is in his
   LEFT hand, the upstage one, beside and behind his shoulder; the right hand is a screen between the flame and the straw. A shoulder comes too close
   (24.46): he stops dead, half a step back (24.55-24.72), then hurries on. */
function d2Page() { return dnMemo('d2page', () => { const Y = 1.12, ref = [[21.6, -309, -44, Y, 0], [23.636, -95, -40, Y, 0], [24.27, -29, -40, Y, 0], [24.47, -17, -41, Y - 0.10, 0.7], [24.70, -30, -47, Y - 0.26, 0.5], [24.86, -23, -45, Y - 0.05, 0.1], [25.455, 80, -40, Y + 0.10, 0], [26.4, 250, -36, Y + 0.12, 0]], RF = t => dnCR(ref.map(k => [k[0], [k[1], k[2], k[3]], k[4]]), t), steps = [], up = [], w = 7.5;
    const put = (t, f, lead, sw, o) => { const r = RF(t), [lx, lz] = dnRot(lead, (f ? -1 : 1) * 5.5, -r[2]); steps.push([t, f, lx - (f ? w : -w), lz, 0.22, Object.assign({ sw, h: 5, lp: -0.12, dip: 1.2 }, o)]); };
    [21.99, 22.32, 22.65, 22.98, 23.31, 23.64, 23.97, 24.27].forEach((t, j) => put(t, j % 2, 15, 0.235)); put(24.50, 0, 8, 0.17, { lp: 0.16, dip: 2.6 }); put(24.70, 1, -15, 0.15, { lp: 0.3, dip: 2 }); [24.91, 25.09, 25.27, 25.45, 25.63, 25.81, 26.0].forEach((t, j) => put(t, j % 2, 18, 0.145, { lp: 0.05, dip: 1.6 }));
    const A = (t, o, k) => up.push([t, dnU(Object.assign({ h: -2, p: [0, 0.02, 0.02], c: [-0.34, 0.0, 0.08], n: [-0.3, 0.08, 0.02], s: [3, 6], R: [15, -3, 37], L: [44, -20, 0], rp: [-0.4, -1, 0.1], lp: [0.7, -0.7, -0.4], rh: 'open', lh: 'grip' }, o)), k ?? 0.2]);
    [22.0, 22.65, 23.31, 23.97].forEach((t, j) => { A(t, { c: [-0.30, 0.02, 0.07], h: -3 }); A(t + 0.33, { c: [-0.40, -0.02, 0.11], R: [15, -1.5, 37], h: -1 }); });
    A(24.40, { c: [-0.36, -0.02, 0.10] }); A(24.55, { h: -8, d: [5, -7], p: [0, -0.10, 0.08], c: [-0.40, -0.16, 0.24], n: [-0.3, 0.16, -0.12], s: [4, 10], R: [22, -7, 34], L: [48, -12, -10] }, 0.4);                   // away from it, torch and all
    A(24.72, { h: -7, d: [4, -6], p: [0, -0.08, 0.06], c: [-0.44, -0.12, 0.20], n: [-0.3, 0.14, -0.10], s: [4, 9], R: [21, -6, 35], L: [47, -13, -9] }, 0.4); A(24.95, { h: -4, p: [0, 0.10, 0.02], c: [-0.30, 0.10, 0.10], s: [4, 8], L: [48, -16, 10] }); A(25.27, { h: -3, L: [48, -18, 15], p: [0, 0.10, 0], c: [-0.36, 0.08, 0.08] }); A(25.63, { h: -3, L: [48, -18, 15], p: [0, 0.10, 0], c: [-0.30, 0.08, 0.08] }); A(26.2, { h: -3, p: [0, 0.10, 0] });
    const at = (dx, y, z) => t => { const r = RF(t); return [r[0] + dx, y, r[1] + z]; }, strawA = t => [10 + 78 * Math.sin(t * 3.4 + 2.2), 128, 60], near1 = at(-14, 128, 80), flame = t => { const r = RF(t); return [r[0] + 34, 176, r[1] - 6]; };
    return dnScore({ ref, steps, up, add: (t, U) => { const e = d2Win(t, 24.44, 24.95, 0.08); U[6] += 0.012 * e * Math.sin(t * 41); U[9] += 0.03 * e * Math.sin(t * 37); U[12] += 0.5 * Math.sin(t * 5); }, look: [[22, strawA, 0.85], [23.85, strawA, 0.85], [24.0, flame, 0.55], [24.14, flame, 0.55], [24.34, near1, 1], [24.86, near1, 1], [25.1, at(60, 130, 60), 0.8], [26, at(60, 130, 60), 0.8]], w, H: 94.5, lag: 0.02, sway: 0.5, out: 0.14, drag: 0.15 }); }); }
/* W5, 27.273-29.091. k 0..3 from the left, backs to us, torches held out to the edges of the picture; k 2 looks over his shoulder at us (28.0-28.4) */
function d2Hold(k) { return dnMemo('d2hold' + k, () => {
    const b = q => d2B(60 + q), P = [[-150, 236, Math.PI - 0.16], [-76, 190, Math.PI - 0.05], [78, 196, Math.PI + 0.08], [152, 240, Math.PI + 0.2]][k], left = k < 2, s = left ? 1 : -1, up = [], steps = [], look = [[b(-3), [0, 110, -420], 0.7], [b(1.2), [0, 110, -420], 0.7]];
    const A = (h, o) => { const arm = left ? { L: [57, 4 + h, 8], lp: [0.4, -0.9, -0.1], R: [-26, -46, 8], rh: 'relax', lh: 'grip' } : { R: [-57, 4 + h, 8], rp: [-0.4, -0.9, -0.1], L: [26, -46, 8], lh: 'relax', rh: 'grip' }; return dnU(Object.assign({ h: -1, c: [0.05 * s, 0, -0.06 * s], s: left ? [0, 6] : [6, 0] }, arm, o || {})); };
    for (let q = -3; q < 7; q += 1.5) { const w = (Math.round((q + 3) / 1.5) % 2 ? 1 : -1); up.push([b(q) + 0.09 * k, A(2 * w + (k % 2 ? 5 : 0), { d: [4.5 * w, 0], p: [0, 0, 0.045 * w], c: [0.05 * s + 0.05 * w, 0.02, -0.07 * w - 0.05 * s] }), 0.4]); }
    if (k === 2) { const o = { d: [-3, 0], p: [0.18, 0, -0.04], c: [0.46, 0.02, 0.06], n: [1.28, 0.02, 0], R: [-49, 5, -20], rp: [-0.3, -0.9, -0.3] }; up.splice(up.findIndex(q => q[0] > b(1.4)), 1, [b(1.62), A(3, o), 0.5], [b(2.45), A(2, o), 0.5]); look.length = 0; look.push([b(-3), [0, 110, -420], 0.7], [b(1.0), [0, 110, -420], 0.7], [b(1.55), 0], [b(2.5), 0], [b(3.2), [0, 110, -420], 0.7]); } else if (k === 1) look.push([b(2.2), [-190, 130, 100], 0.8], [b(3.2), [0, 110, -420], 0.7]);
    if (k === 0) steps.push([b(1.5), 0, -5, 0, 0, { sw: 0.26, h: 5 }]); if (k === 3) steps.push([b(2.4), 1, 5, -3, 0, { sw: 0.26, h: 5 }]);
    return dnScore({ ref: [[b(-4), P[0], P[1], P[2]], [b(9), P[0], P[1], P[2]]], steps, up, look, add: dnLife(41 + k, 0.8), w: 10.5, H: 92.5, lag: 0.05, sway: 0.3, out: 0.2, drag: 0.2 }); }); }

// ============================================================================
// T1/T2  THE KING'S BROTHER, 29.0-31.9: from the doors straight towards us, one step on every beat (beats 64 .. 70, his right foot on the even ones), torch high
// ============================================================================
function d2Noble() { return dnMemo('d2noble', () => { const step = 66, t0 = d2B(60), n = 14, dt = BT, v = step / dt, z = t => -1440 + v * (t - d2B(64)), ref = [], up = [];
    for (let i = -1; i <= n + 1; i++) { const t = t0 + i * dt, s = i % 2 ? 1 : -1; ref.push([t, 4 * Math.sin(i * 0.7), z(t), 0.02 * s, 0]); up.push([t + 0.02, dnU({ h: 0, p: [-0.06 * s, 0, 0.02 * s], c: [0.12, -0.06, 0.03], n: [0.0, -0.03, 0], s: [9, 0], R: [-25, 40 + 1.2 * s, 25], L: [27, -44, 8 + 13 * s], rp: [-0.9, -0.4, 0.1], lp: [0.7, -0.1, -0.7], rh: 'grip', lh: 'relax' }), 0]); }
    return d2True(dnScore({ ref, steps: dnWalk(t0, n, dt, 0, { step, sw: 0.62, h: 6, lp: -0.32, dip: 1.6 }), up, add: dnLife(77, 0.25), w: 6.5, H: 92.5, k: 1.04, lag: 0.03, sway: 0.42, out: 0.16, drag: 0.3 }), 1, 0, -1440); }); }

// ============================================================================
// F1  HE NOTICES, 36.364-38.636, Perrin on his spot. One beat of dance; the step fails; he looks at his left shoulder (screen right);
// the right hand comes up and shrinks back from the heat (37.55, touch 37.62); arms fly wide (37.95); he staggers back (38.1-38.6)
// ============================================================================
const D2_NOTICE = { doubt: 36.95, look: 37.10, touch: 37.62, wide: 37.98 };
function d2Notice() { return dnMemo('d2notice', () => {
    const b = q => d2B(80 + q), ref = [[b(-3), 0, 0, 0, 0.6], [b(1), 0, 2, 0.04, 0.8], [b(3), 0, 0, 0.10, 0.6], [b(3.6), -4, -4, -0.05, 0.2], [b(4.4), -10, -16, -0.12, 0.2], [b(5.2), -8, -30, 0.0, 0.4], [b(7), -8, -34, 0, 1]];
    const steps = [...dnSkip(b(-2), 0, -4, 2, { knee: 22 }), ...dnSkip(b(-1), 1, 4, 2, { knee: 22 }), ...dnSkip(b(0), 0, -6, 2, { knee: 26, b: { off: b(1.02) } }),
        [b(1.06), 1, 9, 6, 0.1, { sw: 0.34, h: 7, v: [2, 12, 8], lp: 0.12, dip: 1.4 }],                                          // the step that no longer knows where it is going
        [b(1.72), 0, -3, 6, 0, { sw: 0.24, h: 4, lp: 0.08, dip: 0.8 }],
        [b(3.28), 1, 6, -15, 0.15, { sw: 0.20, h: 6, lp: 0.20, dip: 2 }], [b(3.78), 0, -12, -10, -0.15, { sw: 0.18, h: 7, lp: 0.25, dip: 3 }], [b(4.24), 1, 13, -8, 0.2, { sw: 0.18, h: 7, lp: 0.25, dip: 3 }], [b(4.76), 0, -10, -6, 0, { sw: 0.19, h: 6, lp: 0.2, dip: 2 }], [b(5.5), 1, 8, 0, 0, { sw: 0.2, h: 5 }]];
    const up = [
        [b(-1.5), dnU({ h: -2, c: [0.1, -0.06, 0.05], R: [-50, 14, 14], L: [50, 14, 14], rh: 'open', lh: 'open' })], [b(-0.5), dnU({ h: -2, c: [-0.1, -0.06, -0.05], n: [0, -0.10, 0.05], R: [-48, 22, 12], L: [48, 22, 12], rh: 'open', lh: 'open' })],
        [b(0.05), dnU({ h: -10, p: [0.05, 0.04, 0.03], c: [-0.12, 0.02, 0.06], n: [0.05, -0.12, -0.05], R: [-50, 10, 16], L: [50, 20, 12], rh: 'open', lh: 'open' })],
        [b(0.55), dnU({ h: -2, p: [-0.05, 0, -0.03], c: [0.12, -0.06, -0.07], n: [0, -0.12, 0.08], R: [-46, 26, 12], L: [48, 14, 14], rh: 'open', lh: 'open', s: [3, 2] })],
        [b(1.05), dnU({ h: -5, p: [0, 0, 0], c: [0, 0, 0.02], n: [0.05, -0.02, 0.02], R: [-46, 2, 18], L: [47, -2, 18], rh: 'relax', lh: 'relax' })],                                                          // still smiling, the arms forget to fall
        [b(1.45), dnU({ h: -4, d: [0, -4], p: [0, -0.02, 0], c: [-0.03, 0.02, 0.0], n: [0.36, 0.06, 0.05], R: [-42, -10, 20], L: [46, -14, 14], rh: 'relax', lh: 'relax' }), 0.3],
        [b(2.0), dnU({ h: -5, d: [-2, -6], p: [-0.03, -0.02, 0], c: [-0.08, 0.04, -0.05], n: [0.78, 0.34, 0.10], s: [0, 5], R: [-38, -22, 22], L: [44, -26, 8], rh: 'relax', lh: 'relax' }), 0.3],                     // he looks at his own shoulder
        [b(2.52), dnU({ h: -5, d: [-3, -6], c: [-0.02, 0.05, -0.07], n: [0.80, 0.30, 0.12], s: [3, 4], R: [2, -5, 27], L: [44, -28, 6], rp: [-0.9, -0.5, 0.1], lp: [0.6, 0, -0.7], rh: 'relax', lh: 'relax' })],
        [b(2.77), dnU({ h: -5, d: [-3, -7], c: [0.02, 0.05, -0.08], n: [0.80, 0.32, 0.12], s: [4, 4], R: [10, -3, 24], L: [46, -26, 2], rp: [-0.9, -0.5, 0.1], lp: [0.6, 0, -0.7], rh: 'open', lh: 'relax' })],            // the fingers almost there
        [b(3.0), dnU({ h: -9, d: [-7, -8], p: [-0.05, -0.05, -0.05], c: [-0.22, -0.04, -0.12], n: [0.66, 0.14, -0.05], s: [6, 6], R: [-24, 8, 26], L: [50, -12, -10], rp: [-0.9, -0.3, -0.2], lp: [0.5, -0.4, -0.7], rh: 'claw', lh: 'open' })],   // shrinks back
        [b(3.55), dnU({ h: -14, d: [-6, -10], p: [0, -0.10, -0.03], c: [-0.10, -0.22, -0.06], n: [0.18, -0.02, 0.0], s: [8, 8], R: [-52, 14, 10], L: [53, 16, 2], rp: [-0.5, -0.8, -0.3], lp: [0.5, -0.8, -0.3], rh: 'claw', lh: 'claw' })],
        [b(4.0), dnU({ h: -12, d: [0, -8], p: [0.12, -0.02, 0.05], c: [0.26, -0.06, 0.10], n: [-0.10, 0.08, -0.08], s: [6, 8], R: [-46, 8, 24], L: [54, 6, -8], rp: [-0.8, -0.6, 0], lp: [0.4, -0.7, -0.6], rh: 'claw', lh: 'claw' })],
        [b(4.5), dnU({ h: -15, d: [2, -8], p: [-0.10, -0.06, -0.05], c: [-0.28, -0.10, -0.10], n: [0.16, -0.04, 0.10], s: [8, 6], R: [-54, 10, -4], L: [47, 14, 22], rp: [-0.4, -0.7, -0.6], lp: [0.8, -0.6, 0], rh: 'claw', lh: 'claw' })],
        [b(5.1), dnU({ h: -13, d: [0, -4], p: [0.05, 0.04, 0.03], c: [0.12, 0.06, 0.05], n: [0, -0.04, -0.05], s: [6, 6], R: [-50, 4, 18], L: [51, 2, 14], rh: 'claw', lh: 'claw' })], [b(7), dnU({ h: -12, R: [-46, -8, 20], L: [46, -8, 20], rh: 'claw', lh: 'claw' })]];
    const add = (t, U) => { const e = smooth((t - D2_NOTICE.touch) / 0.25), l = 1 - smooth((t - 36.9) / 0.3); U[7] += 0.03 * l * Math.sin(t * 30); U[9] += 0.05 * e * Math.sin(t * 29); U[11] += 0.05 * e * Math.sin(t * 34 + 1); U[14] += 2.0 * e * Math.sin(t * 31); U[18] += 2.2 * e * Math.sin(t * 28 + 2); U[6] += 0.025 * e * Math.sin(t * 26); };
    return dnScore({ ref, steps, up, add, look: [[b(-2), [0, 150, 330], 0.7], [b(1.2), [0, 150, 330], 0.7], [b(1.5), 0], [b(3.1), 0], [b(3.6), [0, 146, 330], 0.75], [b(6), [0, 146, 330], 0.75]], w: 9.5, H: 92.5, heavy: 0.11, lag: 0.03, sway: 0.7, out: 0.26, fly: 1.4 }); }); }

// a finished pose as fields of a key: a written pose can take over from a danced one
function d2Key(p) { const C = d2Ch(p), P = [], q = {}; p.feet.forEach((f, i) => { const w = d2W(Object.assign({}, p, { k: 1, y: 0 }), f.p); P.push([w[0], w[1], w[2], f.yaw + p.yaw, f.pitch]); }); const T = v => [v3.dot(v, C.x), v3.dot(v, C.y), v3.dot(v, C.z)]; Object.assign(q, { x: p.x, z: p.z, yaw: p.yaw, pel: p.pel.slice(), pelR: p.pelR.slice(), c: p.chest.slice(), n: p.head.slice(), s: p.sho.slice(), fR: P[0], fL: P[1], ld: p.feet.map(f => clamp(f.load ?? 1)), R: fr.inv(C, p.arms[0].h), L: fr.inv(C, p.arms[1].h), rp: T(p.arms[0].pole), lp: T(p.arms[1].pole), rw: p.arms[0].wr.slice(), lw: p.arms[1].wr.slice(), rh: p.arms[0].pose.n || 'relax', lh: p.arms[1].pose.n || 'relax' }); return q; }

// ============================================================================
// F3  PANIC, 39.545-40.909. Nobody keeps time any more: every step falls where it falls. In world places (chain order 2-1-0-3-4),
// the two who go low stand in front. Perrin tears at the ring on his belt; Gaultier beats at his chest and turns on the spot;
// Anselme sinks to his knees, arms over his head; Colin runs on the spot against the chain; Josse, bent low, hauls the others to the right
// ============================================================================
const D2_PANIC = [[-12, -10, 0.05], [-84, -80, 0.2], [-80, 38, 0.80], [88, -84, -0.35], [26, 50, 0.92]];
function d2Panic(i) { return dnMemo('d2panic' + i, () => {
    const [X, Z, Y] = D2_PANIC[i], N = 39.545, up = [], steps = [], r = rngFrom(i * 97 + 11), shake = (a, k = 1) => (t, U) => { U[9] += 0.07 * k * Math.sin(t * 27 + a); U[11] += 0.06 * k * Math.sin(t * 33 + a * 2); U[6] += 0.03 * k * Math.sin(t * 24 + a); U[8] += 0.025 * k * Math.sin(t * 21 + a * 3); };
    if (i === 0) {   // hauls at the ring: five wrenches, each with the whole back
        const H = [39.30, 39.72, 39.97, 40.24, 40.60, 40.80, 41.16], S = [[39.12, 0, -4, 4], [39.36, 1, 6, -4], [39.60, 0, -5, 8], [39.84, 1, 8, 2], [40.02, 0, -9, -8], [40.34, 1, 5, 8], [40.49, 0, -3, 6], [40.70, 1, 9, -9], [41.0, 0, -8, 0], [41.3, 1, 6, 4]];
        for (const [t, f, x, z] of S) steps.push([t, f, x, z, 0, { sw: 0.15, h: 7, v: [f ? 3 : -3, 8, 3], lp: 0.12, dip: 2.5 }]);
        H.forEach((t, j) => { const s = j % 2 ? 1 : -1; up.push([t - 0.10, dnU({ h: -17, d: [0, -7], p: [0.10 * s, 0.22, 0], c: [0.06 * s, 0.62, 0.05 * s], n: [0, 0.30, 0], R: [-10, -46, 24], L: [10, -46, 24], rp: [-1, 0.1, -0.2], lp: [1, 0.1, -0.2], rh: 'grip', lh: 'grip', s: [2, 2] })], [t + 0.05, dnU({ h: -11, d: [4 * s, 5], p: [0.16 * s, -0.10, 0.05 * s], c: [0.14 * s, 0.04, -0.12 * s], n: [-0.1 * s, j > 2 ? -0.42 : -0.16, 0.16 * s], R: [-12, -40, 28], L: [12, -40, 28], rp: [-1, 0.25, -0.2], lp: [1, 0.25, -0.2], rh: 'grip', lh: 'grip', s: [7, 7] })]); });
        const base = dnScore({ ref: [[N - 1, X, Z, Y], [39.9, X - 3, Z + 4, Y - 0.08], [40.35, X + 6, Z + 2, Y + 0.2], [40.8, X - 4, Z - 5, Y - 0.15], [41.6, X, Z - 2, Y]], steps, up, add: shake(1), w: 12, H: 92.5, heavy: 0.1, lag: 0.02, sway: 0.7, out: 0.3 });
        const pull = t => { let m = 0; for (const h of H) m = Math.max(m, dnEnv(t, h + 0.05, 0.11, 0.09)); return m; };
        return d2With(base, [0, 1].map(k => [k, t => { const p = base(t), a = k ? 0.20 : -0.20, w = d2Belt(p, a, 19 + 9 * pull(t)); return [w[0], w[1] - 1 + 5 * pull(t), w[2]]; }, null, 6]));
    }
    if (i === 1) {   // beats out the straw on his chest, staggering round
        const T = [39.05, 39.27, 39.44, 39.66, 39.80, 40.01, 40.15, 40.37, 40.58, 40.71, 40.93, 41.12, 41.3]; T.forEach((t, j) => steps.push([t, j % 2, j % 2 ? 6 : -6, 4 + 6 * (r() - 0.5), 0, { sw: 0.13, h: 8, v: [0, 6, 0], lp: 0.05, dip: 4.5 }]));
        const B = [39.20, 39.36, 39.55, 39.68, 39.85, 39.96, 40.14, 40.30, 40.41, 40.60, 40.72, 40.90, 41.05, 41.2]; B.forEach((t, j) => { const R0 = j % 2 === 0, a = [R0 ? 2 : 34, R0 ? -16 : 8, R0 ? 17 : 22], b = [R0 ? -34 : -2, R0 ? 8 : -16, R0 ? 22 : 17]; up.push([t, dnU({ h: -14 - 3 * r(), d: [(R0 ? 3 : -3), 0], p: [0, 0.10, 0], c: [(R0 ? 0.26 : -0.26), 0.30 - 0.36 * smooth((t - 39.9) / 0.5) * (j % 3 ? 0.4 : 1), (R0 ? 0.10 : -0.10)], n: [(R0 ? 0.12 : -0.12), 0.24 - 0.5 * (j % 4 === 3 ? 1 : 0), 0], R: R0 ? a.map((q, n) => n ? q : -2) : [-36, 12, 22], L: R0 ? [36, 12, 22] : [2, -16, 17], rp: [-1, -0.1, 0], lp: [1, -0.1, 0], rh: 'open', lh: 'open', s: [4, 4] })]); });
        return d2True(dnScore({ ref: [[38.6, X, Z, Y], [39.5, X, Z, Y - 0.1], [39.9, X + 6, Z + 5, Y - 1.5], [40.3, X - 3, Z + 3, Y - 3.5], [40.75, X + 4, Z - 4, Y - 5.7], [41.4, X, Z, Y - 6.8]], steps, up, add: shake(2, 0.8), w: 14, H: 91.5, heavy: 0.15, lag: 0.02, sway: 0.75, k: 1.06, out: 0.3 }), D2_K[i], X, Z);
    }
    if (i === 3) {   // runs, and stays where he is: the chain holds him by the belt, everything else goes forward
        const T = [38.95, 39.14, 39.31, 39.50, 39.665, 39.83, 40.03, 40.19, 40.35, 40.55, 40.70, 40.87, 41.05, 41.22, 41.4]; T.forEach((t, j) => steps.push([t, j % 2, 0, -5 + 5 * r(), 0, { sw: 0.21, h: 9, v: [0, 24, 14], vk: 1.1, pt: 0.7, lp: 0.34, dip: 2.6, rise: 0.95 }]));
        T.forEach((t, j) => { const s = j % 2 ? 1 : -1, e = 1 - 0.5 * r(); up.push([t + 0.03, dnU({ h: -9, d: [2 * s, -4], p: [0.10 * s, 0.16, 0.04 * s], c: [-0.18 * s, 0.34, -0.05 * s], n: [0.06 * s, -0.42, 0.10 * s], R: [-46, 4 + 18 * (s > 0 ? e : -0.4), 24], L: [46, 4 + 18 * (s < 0 ? e : -0.4), 24], rp: [-0.7, -0.7, 0], lp: [0.7, -0.7, 0], rh: 'open', lh: 'open', s: [6, 6] })]); });
        const tug = [39.75, 40.28, 40.79], add = (t, U) => { shake(3)(t, U); for (const q of tug) { const e = dnEnv(t, q, 0.05, 0.13); U[5] -= 8 * e; U[7] += 0.22 * e; U[10] += 0.16 * e; U[16] += 6 * e; U[19] += 6 * e; } };
        return d2True(dnScore({ ref: [[38.6, X, Z, Y], [39.74, X - 2, Z + 8, Y], [39.9, X + 2, Z - 2, Y + 0.1], [40.27, X - 1, Z + 7, Y - 0.1], [40.42, X + 3, Z - 3, Y], [40.78, X, Z + 6, Y - 0.12], [40.95, X + 3, Z - 4, Y], [41.6, X, Z, Y]], steps, up, add, w: 8.5, H: 92, heavy: 0.12, lag: 0.03, sway: 0.5, k: 0.96, out: 0.12, fly: 1.4 }), D2_K[i], X, Z);
    }
    if (i === 4) {   // low as a dray horse, one long hard step after another, hands clawing for a hold
        const x = t => 46 * clamp((t - 39.35) / 1.75) ** 1.15, T = [39.10, 39.42, 39.70, 40.02, 40.27, 40.60, 40.86, 41.16, 41.4]; T.forEach((t, j) => steps.push([t, j % 2, j % 2 ? 3 : -3, 16, 0, { sw: 0.19, h: 7, v: [0, 9, 4], lp: 0.20, dip: 4, rise: 0.95 }]));
        T.forEach((t, j) => { const s = j % 2 ? 1 : -1; up.push([t, dnU({ h: -33, d: [2 * s, 4], p: [-0.14 * s, 0.50, 0.04 * s], c: [0.22 * s, 0.62, 0.05], n: [-0.42, -0.62, -0.10], R: s > 0 ? [-20, -20, 44] : [-34, -40, 4], L: s > 0 ? [32, -40, 0] : [18, -24, 44], rp: [-0.9, -0.2, -0.4], lp: [0.9, -0.2, -0.4], rh: 'claw', lh: 'claw', s: [5, 5] })], [t + 0.13, dnU({ h: -29, d: [0, 8], p: [0, 0.54, 0], c: [0.02 * s, 0.54, -0.04 * s], n: [-0.36, -0.54, -0.06], R: s > 0 ? [-26, -30, 34] : [-28, -30, 26], L: s > 0 ? [28, -32, 22] : [24, -32, 34], rp: [-0.9, -0.2, -0.4], lp: [0.9, -0.2, -0.4], rh: 'claw', lh: 'claw', s: [6, 6] })]); });
        const dx = Math.sin(Y), dz = Math.cos(Y) * 0.4, ref = []; for (let t = 38.8; t < 41.8; t += 0.15) ref.push([t, X + dx * x(t), Z + dz * x(t), Y + 0.08 * Math.sin(t * 5)]);
        return dnScore({ ref, steps, up, add: shake(4, 0.7), w: 11, H: 92.5, heavy: 0.1, lag: 0.03, sway: 0.6, out: 0.2 });
    }
    // Anselme: the knees go; he folds up and covers his head
    const F = (x, y, z, a, q) => { const [dx, dz] = dnRot(x, z, Y); return [X + dx, y, Z + dz, Y + a, q]; }, stR = F(-11, 0, -2, -0.2, 0), stL = F(11, 0, 4, 0.2, 0), bkR = F(-13, 7, -40, -0.12, 0.6), bkL = F(12, 7, -38, 0.12, 0.6), cover = { rh: 'hold', lh: 'hold', rw: [0.8, 0, 0], lw: [0.8, 0, 0], rp: [-0.9, 0.1, 0.8], lp: [0.9, 0.1, 0.8] };
    return d2Keyed([
        [38.9, { x: X, z: Z, yaw: Y, pel: [0, 87, 0], c: [0.1, 0.05, 0], n: [0.2, 0, 0], fR: stR, fL: stL, R: [-46, 0, 18], L: [46, 4, 16], rh: 'claw', lh: 'claw', rp: [-0.6, -0.7, -0.3], lp: [0.6, -0.7, -0.3], s: [5, 5] }],
        [39.42, { pel: [3, 84, -2], c: [-0.16, -0.16, 0.10], n: [-0.10, -0.32, 0.12], R: [-44, 14, 16], L: [47, 10, 12] }],
        [39.62, { pel: [-2, 78, 0], pelR: [0, 0.05, 0], c: [0.12, 0.20, -0.06], n: [0, 0.10, -0.05], R: [-28, 22, 18], L: [28, 22, 18], ...cover }],
        [39.80, { pel: [-3, 62, 6], pelR: [0, 0.10, -0.05], c: [0.05, 0.34, -0.05], n: [0, 0.30, 0], R: [-14, 32, 8], L: [16, 32, 8], fR: F(-12, 4, -16, -0.15, 0.35), ld: [0, 1] }],
        [39.94, { pel: [-2, 51, 1], pelR: [0, 0.06, -0.04], c: [0, 0.30, 0.03], n: [0, 0.32, 0.05], fR: bkR, fL: F(11, 0, 4, 0.2, 0.1) }],                                             // the right knee is down
        [40.12, { pel: [2, 50, -2], pelR: [0, 0.12, 0.04], c: [0, 0.40, 0], n: [0, 0.30, 0], fL: bkL, ld: [0, 0], R: [-9, 30, 0], L: [11, 32, 2] }],                                         // and the left
        [40.36, { pel: [0, 40, -14], pelR: [0, 0.26, 0], c: [0.04, 0.58, 0.04], n: [0, 0.36, 0.04], R: [-8, 30, -1], L: [10, 32, 1], s: [8, 8] }],
        [40.62, { pel: [0, 36, -18], pelR: [0, 0.32, 0], c: [-0.05, 0.68, -0.05], n: [0.05, 0.40, -0.05] }],
        [40.9, { pel: [0, 37, -17], c: [0.04, 0.60, 0.06], n: [-0.04, 0.34, 0.05] }], [41.5, { pel: [0, 36, -18], c: [0, 0.68, 0], n: [0, 0.4, 0] }]],
        { k: 1.03, add: (t, V) => { const I = D2_IX, e = smooth((t - 39.9) / 0.3); V[I.c + 2] += 0.02 * Math.sin(t * 25); V[I.c + 1] += 0.02 * e * Math.sin(t * 17); V[I.n] += 0.05 * Math.sin(t * 29); V[I.s] += 0.8 * e * Math.sin(t * 17 + 1); V[I.s + 1] += 0.8 * e * Math.sin(t * 17 + 1.4); } }); }); }

// ============================================================================
// F4  THE CHAIN PULLS THEM DOWN, 40.909-42.273, from the side. Gaultier (1) runs to screen left, Josse (4) to screen right, Perrin (0) stands between.
// Belts 1 - 0 - 4 are joined by chains of D2_TUG.L. d2TugChain(t) -> [[A, B], [B', C]]: the world points where the chains are fixed (the rings ride
// to the small of the runners' backs, to Perrin's sides). Nowhere is a chain longer than L; both are straight at D2_TUG.taut (beat 91).
// The belt stops there. Chest, head and legs do not: they fold round it, the feet leave the floor, and the two men come down at 41.80-41.84.
// ============================================================================
const D2_TUG = { L: 150, taut: 41.364, down: { 1: 41.80, 4: 41.84 }, knee: 41.86 };
const D2T_S0 = D2_TUG.L + 28.2, D2T_YW = 1.30;                                                   // pelvis of a runner at the taut moment, cm from Perrin
function d2TugS(i) { return dnMemo('d2tugs' + i, () => { let S = D2T_S0; for (let n = 0; n < 5; n++) { const T = D2_TUG.taut; S += D2_TUG.L - v3.dist(d2Belt(d2TugRun(i, S)(T), Math.PI, 15.5, D2_K[i]), d2Belt(d2Tug0()(T), (i === 1 ? -1 : 1) * Math.PI / 2)); } return S; }); }          // where he is when the chain is straight
function d2TugRun(i, S0 = d2TugS(i)) { return dnMemo('d2tugrun' + i + '_' + S0.toFixed(4), () => { const G = i === 1, D = G ? -1 : 1, yw = D * D2T_YW, hy = -0.42 * D, T = D2_TUG.taut, go = 40.87, a = 2 * 84 / (T - go) ** 2, s = t => S0 - 84 + (t < go ? 0 : t < T ? 0.5 * a * (t - go) ** 2 : 84 + a * (T - go) * (t - T)), ref = [], up = [], lead = G ? 1 : 0, tr = 1 - lead, dt = G ? 0.012 : 0;
    for (let t = 39.8; t < 42.2; t += 0.045) ref.push([t, D * s(t), G ? -4 : 6, yw, 0]);
    const steps = [[40.40, lead, 0, 14, 0, { sw: 0.2, h: 5 }], [40.62, tr, 0, -22, 0, { sw: 0.2, h: 5, off: 40.93 }],
        [41.045 + dt, tr, 0, 28, 0, { sw: 0.115, h: 9, v: [0, 10, 4], lp: 0.25, pt: 0.6, dip: 3, rise: 1.0, off: 41.215 + dt }], [41.20 + dt, lead, 0, 30, 0, { sw: 0.18, h: 10, v: [0, 20, 4], lp: 0.25, pt: 0.8, dip: 3, rise: 1.0, off: T + 0.01 }], [41.352 + dt, tr, 0, 33, 0, { sw: 0.125, h: 10, v: [0, 18, 4], lp: 0.2, pt: 0.8, dip: 2, rise: 1.0, off: T + 0.05 }], [41.52, lead, 0, 36, 0, { sw: 0.14, h: 10, v: [0, 20, 6], lp: 0.2, pt: 0.6 }], [41.9, tr, 0, 30, 0, { sw: 0.2 }]];
    const arm = (q, k) => ({ R: q > 0 ? [-15, -12, 36 * k] : [-30, -30, -26 * k], L: q > 0 ? [30, -30, -26 * k] : [15, -12, 36 * k], rp: [-0.5, -0.6, -0.8], lp: [0.5, -0.6, -0.8] }), sg = lead ? 1 : -1;     // the hand goes forward with the opposite foot
    const u = (t, o) => up.push([t, dnU(o), 0]);
    u(40.35, { h: -14, p: [0, 0.10, 0], c: [0.2 * D, 0.24, 0], n: [-0.7 * D, -0.10, 0], R: [-34, -16, 24], L: [34, -16, 24], rh: 'claw', lh: 'claw' });
    u(40.84, { h: -21, p: [0, 0.26, 0], c: [0, 0.42, 0], n: [hy, -0.45, 0], ...arm(sg, 0.8), rh: 'fist', lh: 'fist' });
    u(41.045 + dt, { h: -12, p: [0.10 * sg, 0.34, 0], c: [-0.2 * sg, 0.36, 0], n: [hy + 0.2 * sg, -0.50, 0], ...arm(-sg * (lead === 1 ? 1 : 1), 1), rh: 'fist', lh: 'fist', s: [3, 3] });
    u(41.20 + dt, { h: -7, p: [-0.10 * sg, 0.28, 0], c: [0.2 * sg, 0.28, 0], n: [hy - 0.2 * sg, -0.42, 0], ...arm(-sg, 1), rh: 'fist', lh: 'fist', s: [3, 3] });
    u(41.352 + dt, { h: -4, p: [0.10 * sg, 0.24, 0], c: [-0.2 * sg, 0.22, 0], n: [hy + 0.2 * sg, -0.38, 0], ...arm(sg, 1), rh: 'fist', lh: 'open', s: [4, 4] });
    u(41.55, { h: -3, p: [0, 0.22, 0], c: [0, 0.2, 0], n: [hy, -0.35, 0], ...arm(-sg, 1), rh: 'open', lh: 'open', s: [4, 4] });
    return d2True(dnScore({ ref, steps, up, w: 7, H: G ? 91 : 92.5, heavy: 0.1, lag: 0.01, sway: 0.35, out: 0.10, counter: 0.6, k: 1, stance: null }), D2_K[i], D * S0, G ? -4 : 6); }); }
function d2Tug0() { return dnMemo('d2tug0', () => { const T = D2_TUG.taut, R0 = [-14, 0, -2, -0.35, 0], L0 = [14, 0, 4, 0.35, 0], R1 = [-46, 0, 2, -0.6, 0], L1 = [40, 0, 16, 0.9, 0], Rk = [-40, 7, -22, 0.75, 0.6];
    return d2Keyed([
        [40.2, { pel: [0, 86, 0], c: [-0.2, 0.05, 0], n: [-0.6, 0, 0], fR: R0, fL: L0, R: [-42, -14, 20], L: [40, -18, 22], rh: 'open', lh: 'claw', rp: [-0.6, -0.5, -0.5], lp: [0.6, -0.5, -0.5], s: [4, 4] }],
        [40.86, { pel: [-3, 85, 0], pelR: [-0.1, 0, 0], c: [-0.35, 0.02, -0.06], n: [-0.7, 0.02, -0.05], R: [-52, 2, 14], L: [30, -20, 30], rh: 'open' }],                 // after Gaultier: stop!
        [41.08, { pel: [3, 84, 0], pelR: [0.1, 0, 0], c: [0.28, -0.02, 0.06], n: [0.75, -0.02, 0.05], R: [-44, -8, 20], L: [52, 6, 14], lh: 'open' }],                        // and Josse too
        [41.27, { pel: [0, 81, -2], pelR: [0, 0.04, 0], c: [0.02, 0.0, 0], n: [0.2, -0.14, 0], R: [-50, 4, 12], L: [50, 4, 12], s: [8, 8], rh: 'open', lh: 'open' }, 0.4],
        [T, { pel: [0, 81, -2], n: [0, -0.16, 0] }, 0.6],
        [T + 0.075, { x: -25, pel: [0, 80, 0], pelR: [0.05, 0.03, -0.26], c: [0.1, 0.02, 0.50], n: [0.2, 0.05, 0.42], fR: [-34, 9, 0, -0.5, 0.2], fL: [10, 3.4, 5, 0.35, 0.28], ld: [0, 0.3], R: [-22, -2, 40], L: [53, 14, 0], rh: 'claw', lh: 'claw' }, 0.2],   // the heavy one wins: hips to the left, the rest hangs behind
        [T + 0.135, { x: -28, pel: [0, 76, 0], pelR: [0, 0.05, -0.12], c: [0, 0.14, 0.12], n: [0, 0.22, 0.05], fR: R1, fL: [8, 2.4, 5, 0.35, 0.2], ld: [1, 0.3], R: [-46, -14, 20], L: [48, -2, 20] }, 0.2],
        [T + 0.255, { x: 13, pel: [0, 76, 2], pelR: [-0.05, 0.05, 0.28], c: [-0.1, 0.06, -0.54], n: [-0.2, 0.05, -0.42], fR: [-43, 4.6, 3, -0.5, 0.38], fL: [30, 9, 10, 0.4, 0.15], ld: [0.3, 0], R: [-52, 16, 2], L: [20, 0, 40] }, 0.2],                                      // then the other way
        [T + 0.33, { x: 15, pel: [0, 70, 2], pelR: [0, 0.12, 0.10], c: [0, 0.32, -0.12], n: [0, 0.16, -0.05], yaw: 0.35, fR: [-40, 8, -8, 0.1, 0.5], fL: L1, ld: [0, 1], R: [-44, -6, 26], L: [42, -14, 26] }, 0.2],
        [T + 0.50, { x: 7, yaw: 0.80, pel: [0, 52, 0], pelR: [0, 0.24, -0.04], c: [-0.05, 0.58, 0.05], n: [-0.25, 0.10, 0.04], fR: Rk, fL: L1, ld: [0, 1], R: [-34, -30, 30], L: [30, -30, 34], rp: [-0.9, 0, -0.4], lp: [0.9, 0, -0.4] }, 0.3],                                              // knee on the floor, chains drag at both hips
        [T + 0.62, { x: 6, yaw: 0.86, pel: [0, 48, 2], pelR: [0, 0.36, -0.06], c: [-0.05, 0.70, 0.02], n: [-0.4, -0.10, 0], R: [-16, -46, 24], L: [22, -30, 34], rh: 'open', lh: 'grip', s: [6, 4] }, 0.3],
        [T + 0.86, { x: 6, pel: [0, 48.5, 0], pelR: [0, 0.30, -0.04], c: [-0.10, 0.52, 0.0], n: [-0.55, -0.34, -0.04], R: [-18, -48, 20], L: [22, -30, 34] }, 0.4],
        [T + 1.5, { pel: [0, 49, 0], c: [-0.06, 0.55, 0.02], n: [-0.45, -0.36, 0.04] }]],
        { lag: 0.012, add: (t, V) => { const I = D2_IX, k = 1 + 0.4 * dnEnv(t, T + 0.08, 0.05, 0.3); V[I.n] += 0.05 * k * Math.sin(t * 27); V[I.n + 2] += 0.03 * Math.sin(t * 31); V[I.c] += 0.02 * k * Math.sin(t * 23); } }); }); }
function d2Tug(i) { if (i === 0) return d2Tug0(); return dnMemo('d2tug' + i, () => { const G = i === 1, D = G ? -1 : 1, yw = D * D2T_YW, T = D2_TUG.taut, L = D2_TUG.L, run = d2TugRun(i), S0 = d2TugS(i), z0 = G ? -4 : 6, W3 = (x, y, f, a, q) => { const [X, Z] = dnRot(x, f, yw); return [D * S0 + X, y, z0 + Z, yw + a, q]; }, at = f => ({ x: D * (S0 + f), z: z0 }), kA = d2Key(run(T - 0.045)), kB = d2Key(run(T));
    const Kf = G ? [   // Gaultier: folds in two, flies, comes down flat on his back
        [T + 0.055, { ...at(24), pel: [0, 91, 0], pelR: [0, 0.06, 0], c: [0.05, 0.86, 0], n: [0.25, 0.50, 0], fR: W3(-8, 20, 30, 0, 0.45), fL: W3(8, 30, 40, 0, 0.35), ld: [0, 0], R: [-20, -4, 48], L: [20, 0, 48], rp: [-0.8, -0.4, 0], lp: [0.8, -0.4, 0], rh: 'open', lh: 'open', s: [6, 6] }],
        [T + 0.135, { ...at(26), pel: [0, 86, 0], pelR: [0, -0.46, 0], c: [0.05, 0.76, 0], n: [0.35, 0.30, 0], fR: W3(-9, 58, 58, 0, 0.35), fL: W3(9, 70, 62, 0, 0.25), R: [-22, 14, 46], L: [24, 18, 44] }],
        [T + 0.245, { ...at(-6), pel: [0, 67, 0], pelR: [0, -0.98, 0], c: [0, 0.44, 0.05], n: [0.5, 0.26, 0], fR: W3(-13, 74, 46, -0.1, 0.45), fL: W3(11, 92, 46, 0.1, 0.35), R: [-34, 34, 20], L: [38, 34, 12], rp: [-0.7, -0.4, 0.4], lp: [0.7, -0.4, 0.4] }],
        [T + 0.36, { ...at(-18), pel: [0, 33, 0], pelR: [0, -1.24, 0], c: [0, 0.22, 0.04], n: [0.6, 0.30, 0], fR: W3(-16, 56, 30, -0.15, 0.5), fL: W3(13, 78, 28, 0.1, 0.45), R: [-46, 26, 6], L: [48, 26, 2] }],
        [T + 0.435, { ...at(-31), pel: [0, 14.5, 0], pelR: [0, -1.44, 0], c: [0, 0.06, 0], n: [0.7, 0.26, 0], fR: W3(-17, 40, 24, -0.15, 0.55), fL: W3(14, 64, 20, 0.1, 0.5), R: [-52, 6, 2], L: [52, 8, 2] }, 0.3],                                                     // the back hits
        [T + 0.50, { ...at(-34), pel: [0, 17.5, 0], pelR: [0, -1.40, 0], c: [0, -0.10, 0], n: [0.85, -0.16, 0.05], fR: W3(-18, 26, 28, -0.15, 0.5), fL: W3(15, 50, 18, 0.1, 0.5), R: [-52, 0, -8], L: [53, 2, -8] }, 0.2],
        [T + 0.60, { ...at(-35), pel: [0, 13.5, 0], pelR: [0, -1.45, 0], c: [0, 0.02, 0], n: [1.0, 0.0, 0.02], fR: W3(-19, 3, 40, -0.2, 0.1), fL: W3(17, 32, 10, 0.1, 0.5), R: [-50, -8, -6], L: [50, -4, -4] }, 0.2],
        [T + 0.70, { fL: W3(18, 0, 5, 0.12, 0), fR: W3(-20, 1, 42, -0.2, 0) }, 0.4],
        [T + 0.95, { ...at(-35), pelR: [0.10, -1.40, 0.05], c: [0.16, 0.26, 0.06], n: [1.1, 0.10, 0], fR: W3(-20, 0, 42, -0.2, 0), fL: W3(18, 0, 5, 0.12, 0), R: [-44, -20, 4], L: [38, 8, 28], lh: 'claw' }, 0.4],
        [T + 1.6, { c: [0.10, 0.18, 0], n: [1.05, 0.05, 0], R: [-46, -16, 0], L: [34, 14, 30] }]]
        : [   // Josse: the chain catches him askew, spins him round toward us; he comes down on his right hip and arm
        [T + 0.055, { ...at(1), yaw: yw - 0.18, pel: [0, 90, 0], pelR: [-0.1, 0.02, -0.06], c: [0.05, 0.72, 0.05], n: [-0.3, 0.45, 0], fR: W3(-8, 32, 38, 0, 0.35), fL: W3(9, 22, 26, 0, 0.45), ld: [0, 0], R: [-22, 2, 47], L: [26, -6, 45], rp: [-0.8, -0.4, 0], lp: [0.8, -0.4, 0], rh: 'open', lh: 'open', s: [6, 6] }],
        [T + 0.135, { ...at(-14), yaw: yw - 0.55, pel: [0, 86, 0], pelR: [-0.1, -0.40, -0.20], c: [0.15, 0.62, -0.05], n: [-0.1, 0.28, 0.1], fR: W3(-12, 52, 56, -0.1, 0.35), fL: W3(4, 74, 50, 0, 0.30), R: [-40, 20, 30], L: [26, 26, 40] }],
        [T + 0.245, { ...at(-32), yaw: yw - 0.95, pel: [0, 68, 0], pelR: [0, -0.70, -0.60], c: [0.22, 0.34, -0.10], n: [0.2, 0.20, 0.24], fR: W3(-20, 48, 42, -0.3, 0.45), fL: W3(-4, 88, 40, -0.2, 0.4), R: [-52, 4, 12], L: [40, 36, 14], rp: [-0.4, -0.2, -0.9] }],
        [T + 0.36, { ...at(-44), yaw: yw - 1.10, pel: [0, 36, 0], pelR: [0, -0.80, -0.84], c: [0.12, 0.24, 0.10], n: [0.1, 0.16, 0.34], fR: W3(-26, 26, 32, -0.4, 0.5), fL: W3(-8, 74, 34, -0.2, 0.45), R: [-52, -8, 14], L: [46, 28, 10] }],
        [T + 0.445, { ...at(-49), yaw: yw - 1.12, pel: [0, 16.5, 0], pelR: [0, -0.82, -0.96], c: [0.08, 0.20, 0.42], n: [0.1, 0.12, 0.30], fR: W3(-30, 9, 34, -0.45, 0.4), fL: W3(-12, 52, 36, -0.25, 0.5), R: [-46, -26, 10], L: [48, 18, 14] }, 0.3],                                       // hip, then the forearm
        [T + 0.52, { ...at(-50), pel: [0, 18.5, 0], pelR: [0, -0.80, -0.96], c: [0.05, 0.26, 0.40], n: [0.05, 0.30, 0.02], fR: W3(-31, 3, 36, -0.5, 0.2), fL: W3(-14, 36, 34, -0.3, 0.5), R: [-44, -26, 14], L: [44, 6, 22] }, 0.2],
        [T + 0.64, { ...at(-50), pel: [0, 16, 0], pelR: [0, -0.80, -0.96], c: [0.05, 0.22, 0.44], n: [0.05, 0.12, 0.10], fR: W3(-31, 0.5, 37, -0.5, 0), fL: W3(-15, 5, 18, -0.4, 0.3), R: [-44, -26, 14], L: [36, -14, 30] }, 0.3],
        [T + 0.74, { fR: W3(-31, 0, 37, -0.5, 0), fL: W3(-15, 0, 16, -0.4, 0) }, 0.4],
        [T + 0.95, { ...at(-50), pel: [0, 17, 0], pelR: [0, -0.70, -0.90], c: [0.1, 0.30, 0.56], n: [0.2, -0.10, 0.20], R: [-42, -28, 16], L: [20, -18, 38], lh: 'claw' }, 0.4],
        [T + 1.6, { c: [0.05, 0.36, 0.50], n: [0.0, 0.0, 0.14], L: [24, -22, 36] }]];
    const fall = d2Keyed([[T - 0.045, kA], [T, kB, 0], ...Kf], { lag: 0, k: 1, add: (t, V) => { const e = dnEnv(t, T + 0.44, 0.02, 0.2), q = smooth((t - T - 0.6) / 0.2), I = D2_IX; V[I.n + 1] += 0.05 * e * Math.sin(t * 60); V[I.n] += 0.05 * q * Math.sin(t * 22 + i); V[I.c + 1] += 0.03 * q * Math.sin(t * 14 + i); } });
    const raw = t => t < T ? run(t) : fall(t), mem = new Map();
    // iron does not stretch: the man is pulled back by exactly what is missing
    return t => { let p = mem.get(t); if (p) return p; const q = raw(t); p = q; if (t > T - 0.1) { const P0 = d2Tug0()(t), B = d2Belt(P0, G ? -Math.PI / 2 : Math.PI / 2); for (let n = 0; n < 4; n++) { const A = d2Belt(p, d2TugRing(i, t), 15.5, D2_K[i]), e = v3.dist(A, B); if (e <= L) break; const h = Math.hypot(A[0] - B[0], A[2] - B[2]), hy = A[1] - B[1], w = Math.sqrt(Math.max(1, L * L - hy * hy)) - 0.02, m = (h - w) / h; p = Object.assign({}, p, { x: p.x - (A[0] - B[0]) * m, z: p.z - (A[2] - B[2]) * m }); } } if (mem.size > 60) mem.clear(); mem.set(t, p); return p; }; }); }
// where round the waist the ring sits: at the small of the back while he runs; it stays on the side of the chain when he is spun
function d2TugRing(i, t) { return i === 1 ? Math.PI : i === 4 ? Math.PI + 0.9 * smooth((t - D2_TUG.taut - 0.05) / 0.3) : 0; }
function d2TugChain(t) { const p1 = d2Tug(1)(t), p0 = d2Tug(0)(t), p4 = d2Tug(4)(t); return [[d2Belt(p1, d2TugRing(1, t), 15.5, D2_K[1]), d2Belt(p0, -Math.PI / 2)], [d2Belt(p0, Math.PI / 2), d2Belt(p4, d2TugRing(4, t), 15.5, D2_K[4])]]; }

// ============================================================================
// F6  THE MUSIC DIES, 43.0-43.75: the vielle player. The bow stops in the middle of a stroke (43.16), the arm sinks, the fingers open (43.42), he backs away.
// D2_BOW.at(t) = the world point of the hand; after D2_BOW.slip the bow is on its own (p.prop.bow is frozen, p.prop.gone = seconds since it slipped)
// ============================================================================
const D2_BOW = { stop: 43.16, slip: 43.42, hand: null, at: (t, seed = 0) => { const p = d2Bow(seed)(t); return d2W(p, p.arms[0].h); } };
function d2Bow(seed = 0) { return dnMemo('d2bow' + seed, () => { const base = dnMusicianFn('vielle', seed), T = D2_BOW.stop, warp = t => t < T ? t : T + 0.045 * (1 - Math.exp(-(t - T) / 0.045)), k0 = d2Key(base(T + 0.045)), fR = k0.fR, fL = k0.fL, bk = (f, d, l) => [f[0] + l, 0, f[2] - d, f[3], 0];
    const kd = d2Keyed([[T - 0.3, k0], [T + 0.05, k0],
        [T + 0.17, { c: [k0.c[0] * 0.5, 0.0, 0.02], n: [0.15, -0.06, 0.05], s: [4, 5], R: [k0.R[0] - 2, k0.R[1] - 5, k0.R[2]] }],                                                  // his eyes leave the strings
        [T + 0.27, { c: [0.02, -0.05, 0], n: [0.05, -0.10, 0.02], R: [-27, -26, 26], rp: [-0.8, -0.3, -0.4], rh: 'pinch' }],
        [T + 0.34, { pel: [k0.pel[0], k0.pel[1] - 2, k0.pel[2] - 4], c: [-0.05, -0.10, -0.03], n: [0.0, -0.12, -0.04], R: [-31, -32, 22], rh: 'open', fR, fL, ld: [1, 1] }],
        [T + 0.44, { pel: [3, 88, -8], R: [-34, -30, 22], L: [31, -14, 32], fR: [fR[0] - 1, 5, fR[2] - 12, fR[3], 0.3], ld: [0, 1], s: [6, 6] }],
        [T + 0.52, { pel: [-1, 86, -20], c: [-0.08, -0.12, -0.04], fR: bk(fR, 26, -3), R: [-38, -18, 24] }],
        [T + 0.62, { pel: [-5, 86, -27], ld: [1, 0], fL: [fL[0], 6, fL[2] - 14, fL[3], 0.35], R: [-40, -10, 26] }], [T + 0.74, { pel: [-2, 85, -33], fL: bk(fL, 30, 2), ld: [1, 1], c: [0.05, -0.08, 0.02], n: [-0.05, -0.10, 0.04] }], [T + 1.3, { pel: [0, 86, -36], R: [-40, -14, 26] }]], { k: base(T).k, lag: 0.02 });
    return t => { const p = dnBlend(base(warp(t)), kd(t), smooth((t - T) / 0.10)), q = Object.assign({}, p), b = base(warp(t)).prop; q.prop = Object.assign({}, b, t > D2_BOW.slip ? { gone: t - D2_BOW.slip } : {}); if (t > T) q.arms = p.arms.map((a, i) => Object.assign({}, a, { pose: i ? Object.assign({ n: 'hold' }, DN_HP.hold) : dnHandMix('pinch', 'open', smooth((t - D2_BOW.slip + 0.07) / 0.12)) })); return q; }; }); }

// ============================================================================
// F9  THE PIN GIVES, 45.0-45.909, Perrin, chest up, on his spot at (0, 0). Both fists on the chain at the breast; three hauls (45.05, 45.27, 45.50); it breaks at 45.682
// D2_BREAK.grip(t) = [right fist, left fist] in the world; the broken end flies from the left fist
// ============================================================================
const D2_BREAK = { hauls: [45.05, 45.27, 45.50], t: 45.682, grip: t => { const p = d2Break()(t); return [d2W(p, p.arms[0].h), d2W(p, p.arms[1].h)]; } };
function d2Break() { return dnMemo('d2break', () => { const B = D2_BREAK.t, R = [-17, 0, 6, -0.45, 0], L = [17, 0, -10, 0.4, 0], up = [], H = [44.62, ...D2_BREAK.hauls], g = { rh: 'grip', lh: 'grip', rp: [-1, 0.15, -0.3], lp: [1, 0.15, -0.3] };
    const K = [[44.2, { pel: [0, 80, -4], pelR: [0, 0.1, 0], c: [0.1, 0.24, 0], n: [0, 0.05, 0], fR: R, fL: L, R: [-8, -15, 30], L: [9, -21, 33], ...g, s: [3, 3] }]];
    H.forEach((t, j) => { const s = j % 2 ? 1 : -1, w = 0.7 + 0.15 * j; K.push([t - 0.07, { pel: [2 * s, 82, 2], pelR: [0.06 * s, 0.14, 0], c: [0.10 * s, 0.30, 0.04 * s], n: [0.05 * s, -0.05, 0.05 * s], R: [-7, -17, 32], L: [8, -23, 35], s: [3, 3] }], [t + 0.055, { pel: [-3 * s, 75 - 2 * j, -9 - 2 * j], pelR: [-0.10 * s, -0.05 * w, 0.03 * s], c: [-0.22 * s * w, -0.06 * w, -0.08 * s], n: [-0.10 * s, -0.12 * j, -0.12 * s], R: [-14 - 2 * j, -9, 21], L: [13 + 2 * j, -13, 25], s: [8, 8] }, 0.3]); });
    K.push([B - 0.035, { pel: [-1, 69, -16], pelR: [0.05, -0.12, 0], c: [0.12, -0.10, 0.04], n: [0, -0.20, 0.10], R: [-19, -7, 19], L: [18, -9, 24], s: [10, 10] }, 0.5],                              // everything he has
        [B + 0.05, { pel: [-3, 72, -30], pelR: [-0.10, -0.22, 0.05], c: [-0.26, -0.30, 0.10], n: [0.2, 0.05, 0.05], R: [-42, 4, 8], L: [40, 14, 6], rp: [-0.8, -0.5, -0.3], lp: [0.8, -0.5, -0.3], s: [6, 6], fL: [19, 7, -26, 0.4, 0.3], ld: [1, 0] }, 0.1],                       // and nothing holds him any more
        [B + 0.11, { fL: [20, 2.5, -46, 0.4, 0.2], pel: [0, 74, -36], ld: [1, 1], c: [-0.15, -0.14, 0.04], n: [0.1, 0.0, 0], R: [-46, 0, 14], L: [44, 8, 14] }, 0.2],
        [B + 0.20, { pel: [2, 76, -28], pelR: [0, 0.10, 0], c: [0.05, 0.22, 0], n: [0, -0.10, 0], R: [-34, -20, 26], L: [34, -12, 26], rh: 'fist', fL: [20, 0, -46, 0.4, 0] }], [B + 0.30, { pel: [0, 80, -10], pelR: [0, 0.24, 0], c: [-0.2, 0.34, 0], n: [0.1, -0.30, 0], R: [-28, -30, -10], L: [16, -12, 34], fL: [20, 6, -46, 0.4, 0.5] }], [B + 0.9, { pel: [0, 82, -4] }]);
    return d2Keyed(K, { lag: 0.01, add: (t, V) => { const I = D2_IX, e = 0.35 + 0.65 * Math.max(...H.map(h => d2Win(t, h - 0.02, h + 0.11, 0.05)), d2Win(t, B - 0.16, B, 0.08)); if (t < B) { V[I.c + 2] += 0.02 * e * Math.sin(t * 47); V[I.n] += 0.03 * e * Math.sin(t * 53); for (const q of ['R', 'L']) { V[I[q]] += 0.7 * e * Math.sin(t * 61); V[I[q] + 1] += 0.6 * e * Math.sin(t * 67); } } } }); }); }

// ============================================================================
// E1  HE RUNS, 45.909-46.818, Perrin, towards us from z -520 to -40, x swerving; one foot on every half beat; both feet off the floor between the steps
// ============================================================================
function d2Run() { return dnMemo('d2run', () => { const h = BT / 2, t0 = d2B(101), v = 480 / (4 * h), z = t => -520 + v * (t - t0), x = t => 12 * Math.sin((t - t0) * 5.2) - 4, ref = [], steps = [], up = []; for (let n = -6; n <= 10; n++) { const t = t0 + n * h, f = ((n % 2) + 2) % 2, s = f ? 1 : -1; for (const q of [0, 0.5]) { const tt = t + q * h; ref.push([tt, x(tt), z(tt), 0.10 * Math.cos((tt - t0) * 5.2), 0]); }
        steps.push([t, f, -3 * s, 33, 0, { sw: 0.315, h: 13, v: [3 * s, 42, 9], vk: 0.9, pt: 1.0, lp: 0.12, dip: 5, off: t + 0.138, rise: 1.0 }]);
        const fw = [9, 4, 35], bw = [43, -17, -21], mk = (S, a) => S ? a : [-a[0], a[1], a[2]]; up.push([t + 0.035, dnU({ h: -4, d: [3.5 * s, 0], p: [0.14 * s, 0.16, 0.06 * s], c: [-0.44 * s, 0.24, -0.10 * s], n: [0.26 * s, -0.28, 0.07 * s], R: mk(0, f ? fw : bw), L: mk(1, f ? bw : fw), rp: f ? [-0.9, -0.5, -0.2] : [-0.8, 0.2, -0.6], lp: f ? [0.8, 0.2, -0.6] : [0.9, -0.5, -0.2], rh: 'open', lh: 'open', s: [7, 7] })]); }
    return dnScore({ ref, steps, up, add: (t, U) => { U[9] += 0.07 * Math.sin(t * 13); U[11] += 0.05 * Math.sin(t * 17); U[10] += 0.05 * Math.sin(t * 27); }, w: 7, H: 91, heavy: 0.09, lag: 0.0, sway: 0.4, out: 0.08, counter: 0.55, fly: 4.2, drag: 0.3 }); }); }

// ============================================================================
// E2  THE PLUNGE, 46.818-48.182, side view, to screen right. The tub: D2_TUB. Two running steps, off the right foot at 46.93, tucked over the rim, hips
// strike the water at 47.273 (x about 204), he sits down through it and is gone by 47.47
// ============================================================================
const D2_TUB = { x0: 150, x1: 290, rim: 78, water: 66, r: 70, floor: 10, off: 46.93, hit: 47.273, under: 47.47 };
const D2P_Y = 1.32;                                                      // a little open to the viewer
function d2PlungeRun() { return dnMemo('d2plr', () => { const v = 415, T = D2_TUB.off, x = t => 84 + v * (t - T), ref = [], steps = [], up = []; for (let t = 45.6; t < 47.6; t += 0.08) ref.push([t, x(t), 0, D2P_Y, 0]); const h = 0.215; for (let n = -5; n <= 1; n++) { const t = T - 0.135 + n * h, f = ((n % 2) + 2) % 2, s = f ? 1 : -1; steps.push([t, f, 0, 30, 0, { sw: 0.29, h: 12, v: [0, 34, 5], pt: 0.9, lp: 0.15, dip: n === 0 ? 6 : 3.6, off: t + 0.135, rise: 1.0 }]); up.push([t + 0.03, dnU({ h: n === 0 ? -10 : -4, p: [0.10 * s, 0.18, 0], c: [-0.30 * s, 0.24, 0], n: [-0.42 + 0.18 * s, -0.28, 0], R: f ? [-14, -4, 35] : [-38, -24, -24], L: f ? [38, -24, -24] : [14, -4, 35], rp: [-0.7, -0.4, -0.6], lp: [0.7, -0.4, -0.6], rh: 'open', lh: 'open', s: [5, 5] })]); }
    return dnScore({ ref, steps, up, w: 6, H: 91, heavy: 0.09, lag: 0, sway: 0.3, out: 0.06, counter: 0.6, fly: 2.6, drag: 0.3 }); }); }
function d2Plunge() { return dnMemo('d2plunge', () => { const run = d2PlungeRun(), T = D2_TUB.off, Hh = D2_TUB.hit, yw = D2P_Y, k0 = run(T), y0 = k0.pel[1], TT = Hh - T, yH = 80, v0 = (yH - y0 + 490.5 * TT * TT) / TT, X = t => 84 + 355 * (t - T), Y = t => { const u = (t - T) / TT; return y0 + v0 * (t - T) - 490.5 * (t - T) ** 2 + 44 * u * (1 - u); }, F = (x, y, z, a, q) => [x, y, z, yw + a, q], k = u => T + TT * u;
    // his left foot is on the far side (z < 0). dx: from the pelvis
    const at = (u, dx1, y1, dx2, y2, o) => { const t = k(u), x = X(t); return [t, Object.assign({ x, z: 0, yaw: yw, pel: [0, Y(t), 0], fR: F(x + dx1, y1, 9, 0, o.q ?? 0.3), fL: F(x + dx2, y2, -7, 0, o.q2 ?? 0.3), ld: [0, 0] }, o.u)]; };
    const keys = [[T - 0.04, d2Key(run(T - 0.04))], [T, d2Key(run(T))],
        at(0.20, -52, 32, 36, 78, { q: 0.62, q2: 0.1, u: { pelR: [0, 0.08, 0], c: [0.05, 0.16, 0], n: [-0.48, -0.24, 0], R: [-46, 4, -10], L: [32, 28, 34], rp: [-0.5, -0.6, -0.6], lp: [0.8, -0.5, 0], rh: 'open', lh: 'open', s: [7, 7] } }),              // the left knee goes over first
        at(0.42, -36, 70, 46, 96, { q: 0.62, q2: 0.1, u: { pelR: [0, -0.02, 0], c: [0, 0.34, 0], n: [-0.50, -0.14, 0], R: [-44, 20, -24], L: [38, 38, 20] } }),
        at(0.55, -13, 79, 44, 98, { q: 0.62, q2: 0.15, u: { pelR: [0, -0.10, 0], c: [0, 0.48, 0], n: [-0.52, -0.08, 0], R: [-42, 26, -24] } }),
        at(0.66, 13, 88, 42, 98, { q: 0.5, q2: 0.2, u: { pelR: [0, -0.18, 0], c: [0, 0.60, 0], n: [-0.55, 0.0, 0], R: [-42, 30, -20], L: [42, 42, 6] } }),                                                                        // both feet are past the rim: a ball
        at(0.84, 32, 94, 42, 92, { q: 0.4, q2: 0.3, u: { pelR: [0, -0.34, 0], c: [0, 0.62, 0], n: [-0.55, 0.05, 0], R: [-42, 34, -12], L: [40, 44, 4] } }),
        at(1.0, 38, 82, 44, 78, { q: 0.4, q2: 0.3, u: { pelR: [0, -0.46, 0], c: [0, 0.56, 0], n: [-0.55, 0.05, 0], R: [-42, 38, -4], L: [38, 45, 4] } }),
        [Hh + 0.07, { x: 220, pel: [0, 54, 0], pelR: [0, -0.62, 0], c: [0, 0.42, 0], n: [-0.5, -0.10, 0], fR: F(258, 66, 9, 0, 0.3), fL: F(262, 60, -9, 0, 0.3), R: [-34, 45, 6], L: [36, 46, 4], s: [10, 10] }],
        [Hh + 0.157, { x: 232, pel: [0, 26, 0], pelR: [0, -0.88, 0], c: [0, 0.06, 0], n: [-0.4, -0.05, 0], fR: F(268, 46, 10, 0, 0.3), fL: F(270, 38, -10, 0, 0.3), R: [-34, 34, 16], L: [36, 38, 14] }],
        [Hh + 0.30, { x: 238, pel: [0, 17, 0], pelR: [0, -0.98, 0], c: [0, 0.02, 0], n: [-0.3, 0.05, 0], fR: F(273, 34, 11, 0, 0.2), fL: F(273, 28, -11, 0, 0.2), R: [-38, 10, 26], L: [40, 14, 24] }],
        [Hh + 0.75, { x: 238, pel: [0, 18, 0], pelR: [0, -0.96, 0], c: [0, 0.08, 0], n: [-0.2, 0.10, 0], R: [-36, -4, 30], L: [38, 0, 28] }], [48.7, { x: 237, pel: [0, 19, 0], pelR: [0, -0.92, 0] }]];
    const wr = d2Keyed(keys, { lag: 0 }); return t => { if (t < T) return run(t); const p = wr(t), e = smooth((t - T) / 0.05); p.feet.forEach((f, i) => { const s = i ? 1 : -1, h = fr.p(fr.ypr(p.pel, ...p.pelR), [s * 8.6, -3, 0]), a = fr.p(fr.ypr(f.p, f.yaw, f.pitch, 0), [0, 8, 0]), d = v3.nrm(v3.sub(a, h)); f.knee = v3.mix([s * 0.18, 0, 1], [s * 0.5, d[2] * 4, -d[1] * 4], e); }); if (t < Hh) { p.pel[1] = Y(t); p.air = 30; } return p; }; }); }

// ============================================================================
// E3  HE COMES UP, 48.182-49.091, facing us. Origin = the middle of the tub on the floor (rim D2_TUB.rim, water D2_TUB.water, radius D2_TUB.r).
// Breaks the surface at 48.20, highest at 48.36, hands on the rim from 48.42, then he can only breathe
// ============================================================================
function d2Surface() { return dnMemo('d2surface', () => { const gr = i => [(i ? 1 : -1) * 34, D2_TUB.rim + 3.5, 61], kn = { fR: [-13, 7, -34, -0.1, 0.6], fL: [13, 7, -34, 0.1, 0.6], ld: [0, 0] };
    const base = d2Keyed([[47.7, { x: 0, z: 8, yaw: 0.04, pel: [0, 26, -16], pelR: [0, 0.75, 0], c: [0, 0.70, 0], n: [0, 0.2, 0], ...kn, R: [-20, 0, 30], L: [20, 0, 30] }], [48.165, { pel: [0, 9, -16], pelR: [0, 0.85, 0], c: [0, 0.62, 0], n: [0, 0, 0], R: [-24, 12, 34], L: [24, 16, 34] }],
        [48.27, { pel: [0, 38, 2], pelR: [0, -0.08, 0], c: [0.05, -0.16, 0.04], n: [0, -0.46, 0.08], R: [-40, 30, 12], L: [42, 34, 8], rp: [-0.7, -0.5, 0.2], lp: [0.7, -0.5, 0.2], rh: 'open', lh: 'open', s: [8, 8] }],
        [48.36, { pel: [0, 50, 3], c: [0.06, -0.22, 0.05], n: [0.05, -0.50, 0.10], R: [-48, 12, 22], L: [48, 18, 20], s: [6, 6] }, 0.4],                                                                                                            // the first gulp of air
        [48.50, { pel: [0, 43, 7], pelR: [0, 0.12, 0], c: [-0.03, 0.14, -0.04], n: [0, -0.08, -0.06], R: [-34, -26, 34], L: [34, -26, 34], rp: [-0.72, -0.72, -0.1], lp: [0.72, -0.72, -0.1], rh: 'hold', lh: 'hold', rw: [0.8, 0, 0], lw: [0.8, 0, 0], s: [8, 8] }, 0.2],
        [48.66, { pel: [0, 41, 9], pelR: [0, 0.18, 0], c: [-0.02, 0.30, -0.03], n: [0.04, 0.16, -0.05], s: [5, 5] }, 0.2], [48.90, { pel: [0, 43.5, 8], pelR: [0, 0.12, 0], c: [0.03, 0.18, 0.02], n: [0, -0.24, 0.04], s: [8, 8] }, 0.2], [49.09, { pel: [0, 42, 8], c: [0.02, 0.26, 0.02], n: [0, -0.18, 0.02], s: [6, 6] }], [49.6, { pel: [0, 43, 8], c: [0, 0.22, 0], n: [0, -0.2, 0] }]],
        { lag: 0.01, add: (t, V) => { const I = D2_IX, e = smooth((t - 48.4) / 0.15), b = Math.sin((t - 48.40) * TAU * 2.1); V[I.c + 1] -= 0.055 * e * b; V[I.s] += 2.4 * e * b; V[I.s + 1] += 2.4 * e * b; V[I.pel + 1] += 1.2 * e * b; V[I.n + 1] -= 0.05 * e * b; V[I.c + 2] += 0.012 * e * Math.sin(t * 41); },
          hold: [0, 1].map(i => [i, () => gr(i), t => smooth((t - 48.34 - 0.03 * i) / 0.10), 5]) }); return base; }); }

// ============================================================================
// E4/E5  THE CURLED FIGURE, 49.0-52.8, the sixth man at the origin, three-quarters to us: squats, knees to his chest, arms round his head; from 50.75 the left
// hand comes down and holds the cloth before his chest (it grips at 50.98); he breathes fast. D2_CROUCH.grip(t) = the fist in the world
// ============================================================================
const D2_CROUCH = { grip: 50.98, at: t => { const p = d2Crouch()(t); return d2W(p, p.arms[1].h); } };
function d2Crouch() { return dnMemo('d2crouch', () => { const wrapR = { R: [-9, 29, 0], rp: [-0.9, 0.0, 0.8], rh: 'hold', rw: [0.9, 0, 0] }, wrapL = { L: [10, 31, 2], lp: [0.9, 0.0, 0.8], lh: 'hold', lw: [0.9, 0, 0] };
    return d2Keyed([[48.4, { yaw: 0.22, pel: [0, 33, -10], pelR: [0, 0.30, 0], c: [0.04, 0.62, 0.02], n: [0, 0.26, 0], fR: [-15, 2.6, 6, -0.2, 0.2], fL: [15, 2.6, 12, 0.42, 0.2], ld: [1, 1], ...wrapR, ...wrapL, s: [9, 9] }],
        [49.35, { pel: [1, 32, -10], c: [0.0, 0.66, -0.02], n: [0.05, 0.28, 0.03] }], [49.75, { pel: [-1, 31, -10], c: [0.05, 0.72, 0.05], n: [-0.05, 0.32, 0], s: [11, 11] }, 0.3], [50.3, { pel: [0, 32, -10], c: [0.02, 0.66, 0], n: [0, 0.26, 0.02], s: [9, 9] }],
        [50.72, { pel: [0, 32, -11], c: [0.02, 0.60, 0], n: [0, 0.08, 0], ...wrapL }], [50.90, { c: [0, 0.54, 0], n: [0, -0.10, -0.02], L: [22, 6, 38], lp: [0.95, -0.4, 0.1], lh: 'open', lw: [0, 0, 0], R: [-30, 14, 26], rw: [0.3, 0, 0], rp: [-1, -0.3, 0.1], rh: 'relax' }],
        [D2_CROUCH.grip, { pel: [0, 33, -12], c: [-0.02, 0.50, 0], n: [0, -0.22, -0.03], L: [10, 4, 34], lh: 'fist', s: [6, 7], R: [-26, -14, 30] }, 0.3], [51.10, { L: [8, 1, 29], R: [-17, -30, 28], s: [5, 7] }, 0.3],                                                                                    // takes hold and pulls it close
        [51.6, { c: [0.02, 0.52, 0.02], n: [0.16, -0.24, 0.04], L: [8, 1, 29] }, 0.3], [52.2, { c: [-0.02, 0.50, -0.02], n: [-0.10, -0.26, -0.04], L: [8, 1.5, 29] }, 0.3], [52.9, { n: [0, -0.28, 0] }], [53.4, {}]],
        { k: 1.05, lag: 0.02, add: (t, V) => { const I = D2_IX, b = Math.sin(t * TAU * 1.75), e = 1 - 0.35 * smooth((t - 51.6) / 1); V[I.c + 1] -= 0.035 * e * b; V[I.s] += 1.5 * e * b; V[I.s + 1] += 1.2 * e * b; V[I.pel + 1] += 0.5 * e * b; V[I.n + 1] += 0.02 * e * b; V[I.c + 2] += 0.007 * Math.sin(t * 43); V[I.n + 2] += 0.008 * Math.sin(t * 39); } }); }); }

// ============================================================================
// Z1/Z2  THE MEMORY, 55.2-60.2: the six in a line facing us, 88 cm apart, hand in hand. From the left: Josse, Perrin, Gaultier, Colin, the sixth, Anselme.
// A light hopped line dance: hop with the free leg swung across, hop with it swung out, three running steps, both heels together; back the other way.
// D2_MEM.fall = who goes at which falling note; his neighbours' hands then open slowly and sink
// ============================================================================
const D2_MEM = { gap: 88, slot: { 4: 0, 0: 1, 1: 2, 3: 3, 5: 4, 2: 5 }, fall: { 2: 56.515, 4: 56.970, 3: 57.424, 1: 57.879 } };
function d2MemX(i) { return (D2_MEM.slot[i] - 2.5) * D2_MEM.gap; }
function d2MemHand(n, t) { const T = t - 0.018 * n, q = T / BT, p = 0.5 + 0.5 * Math.cos(TAU * (q - 0.75) / 4), hop = Math.abs(Math.sin(Math.PI * q)); return [(n - 2) * D2_MEM.gap + d2MemRef(T)[0], 97 + 60 * smooth(p) + 4 * hop, 17 - 5 * p]; }          // hand point n between slots n and n + 1: up for the hops, down for the run
const d2MemRef = t => dnMemo('d2memref', () => { const K = []; for (let n = 26; n < 36; n++) { const D = n % 2 ? 1 : -1, b = q => d2B(n * 4 + q); K.push([b(0), [-D * 15, 0], 0.6], [b(1.75), [-D * 13, 0], 0.4], [b(3.1), [D * 15, 0], 0.5]); } return u => dnCR(K, u); })(t);
function d2Memory(i) { return dnMemo('d2mem' + i, () => { const m = DN_MEN[i], sl0 = D2_MEM.slot[i], dl = D2_DT[i] * 0.45, ref = [], steps = [], up = [], kn = [1, 0.8, 1.05, 1.15, 0.9, 0.72][i], lo = [0, -3, 1, 0, 0, 0][i];
    for (let n = 26; n < 36; n++) { const D = n % 2 ? 1 : -1, f = D > 0 ? 0 : 1, g = 1 - f, b = q => d2B(n * 4 + q) + dl, X = d2MemRef;     // f: the foot he hops on first (the trailing one)
        for (const q of [0, 1, 2, 3]) { const r = X(b(q)); ref.push([b(q), r[0], 0, D * [0.10, -0.12, 0.16, 0][q]]); }
        // hop and swing the free leg out to the side, hop and swing the other, three running steps, together. (Seen as shadows: everything happens sideways)
        steps.push([b(0), f, -3 * D, 2, 0, { sw: 0.24, h: 8, lp: 0.32, dip: 2.6, off: b(0.27), rise: 0.95 }], [b(0.64), f, -1 * D, 2, 0, { sw: 0.13, h: 3, lp: 0.32, dip: 2.4, off: b(1.24) }],
            [b(1), g, 1 * D, 2, 0, { sw: 0.46, h: 6, v: [39 * D * kn, 24 * kn, 8], vk: 0.95, pt: 0.8, lp: 0.30, dip: 2.6, off: b(1.27), rise: 0.95 }], [b(1.64), g, 3 * D, 2, 0, { sw: 0.13, h: 3, lp: 0.32, dip: 2.4, off: b(2.20) }],
            [b(2), f, 15 * D, 9, 0, { sw: 0.46, h: 6, v: [-40 * D * kn, 24 * kn, 6], vk: 0.95, pt: 0.8, lp: 0.30, dip: 2.2, off: b(2.62) }],
            [b(2.5), g, 7 * D, -4, 0, { sw: 0.135, h: 8, v: [3 * D, 6, -6], lp: 0.28, dip: 1.8, off: b(3.06) }], [b(3), f, 2 * D, 3, 0, { sw: 0.17, h: 9, v: [0, 9, 4], lp: 0.22, dip: 2.6 }], [b(3.34), g, 0, 0, 0, { sw: 0.125, h: 8, v: [2 * D, 9, 0], lp: 0.20, dip: 3, off: b(3.70) }]);
        const u = (q, o) => { const U = dnU(o); U[3] += lo; up.push([b(q), D > 0 ? U : dnMirU(U), 0]); };
        u(0.05, { h: -7, p: [0, 0.03, 0.02], c: [0, 0.04, -0.03], n: [0.10, -0.04, -0.06] }); u(0.5, { h: 0, d: [-3, 0], p: [0.04, -0.04, 0.12], c: [-0.04, -0.06, -0.20], n: [0.06, -0.10, 0.14] }); u(1.05, { h: -7, p: [0, 0.03, -0.02], c: [0, 0.04, 0.03], n: [-0.06, -0.04, 0.06] }); u(1.5, { h: 0, d: [3, 0], p: [-0.04, -0.04, -0.12], c: [0.04, -0.06, 0.20], n: [-0.06, -0.10, -0.14] }); u(2.15, { h: -8, d: [3, 0], p: [0.14, 0.07, 0.04], c: [-0.12, 0.10, 0.07], n: [0.28, -0.06, 0] }); u(2.75, { h: -5, p: [0.10, 0.04, 0.02], c: [-0.08, 0.05, 0.04], n: [0.2, -0.04, 0] }); u(3.38, { h: -11, p: [0, 0.07, 0], c: [0, 0.10, 0], n: [0, -0.06, 0.05] }); }
    const arms = { R: [-34, -26, 24], L: [34, -26, 24], rp: [-0.7, -0.6, -0.3], lp: [0.7, -0.6, -0.3] }; for (const k of up) { const v = dnU(arms); for (let j = 14; j < 26; j++) k[1][j] = v[j]; k[1].hp = ['hold', 'hold']; }
    steps.sort((a, b) => a[0] - b[0]); const base = dnAt(d2True(dnScore({ ref, steps, up, w: 8.5, H: 92.5, heavy: 0.095, dip: 2, lag: 0.03, sway: 0.6, out: 0.24, k: 1, fly: 1.7, drag: 0.2, add: (t, U) => { U[9] += 0.08 * Math.sin(t * 1.7 + i * 2.4); U[8] += 0.012 * Math.sin(t * 2.9 + i); } }), D2_K[i]), d2MemX(i), 0, 0);
    const side = h => h ? sl0 : sl0 - 1, nb = h => { const s = sl0 + (h ? 1 : -1); for (const j in D2_MEM.slot) if (D2_MEM.slot[j] === s) return +j; return -1; }, held = h => t => { const j = nb(h); if (j < 0) return 0; const T = D2_MEM.fall[j]; return T === undefined ? 1 : 1 - smooth((t - T - 0.25) / 1.1); };
    return d2With(base, [0, 1].map(h => [h, t => d2Aim(base(t), d2MemHand(side(h), t), D2_K[i]), held(h)]), (t, p) => { p.arms = p.arms.map((a, h) => { const w = held(h)(t); return w > 0.98 ? a : Object.assign({}, a, { pose: dnHandMix('grace', 'hold', w) }); }); }); }); }
