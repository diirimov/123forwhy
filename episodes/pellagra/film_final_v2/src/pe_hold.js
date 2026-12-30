// ============================================================================
// PELLAGRA · things in a drawn hand. The thing is sorted in between palm, fingers and thumb, so it is held and not laid on top. Loaded after pe_neck.js
//   PHP          finger poses: apple (palm up, fingers behind it, thumb in front), spoon, pen, cup
//   phApple(G, r)      the entry for peHand(..., { obj: [...] }): r radius in own units of the hand (32 = an apple of 8 cm)
//   phRod(G, o, draw)  something long between thumb and index finger: draw(c, m, u, s): m the point under the thumb, u direction, s px per own unit.  o.sa its angle
//   phSpoon(c, A, B, w, o)   a tin spoon from the end of the handle A to the neck B, w thickness; o.full mush in it, o.n = -1..1 how far the bowl is turned
//   phGrip(G, o)  V2: the spoon as a part of the hand. PHP.grip is solved so that the handle runs through the web of the thumb and is pinched between the pads of thumb and index finger
//                with the middle finger under it; GRIP_W, GRIP_D are the line of the handle in the hand's own units, so finger and spoon can never come apart
//   phPut(cam, F, i, o, S)   gfReach and everything peHand needs in one: returns { G, draw(ctx) }
// ============================================================================
'use strict';
const PHP = {
    grip: { f: [[0.106, 0.63, 1.426, 0.024], [-0.118, 0.968, 1.18, 0.561], [-0.068, 1.128, 1.26, 0.611], [-0.008, 1.208, 1.22, 0.611]], th: [0.394, 0.716, -0.039, 0.187, -0.021] },
    apple: { f: [[-0.14, 0.42, 0.60, 0.42], [-0.04, 0.48, 0.60, 0.42], [0.06, 0.52, 0.60, 0.42], [0.16, 0.58, 0.58, 0.40]], th: [1.02, 0.62, 1.0, 0.26, 0.46] },
    spoon: { f: [[-0.02, 0.85, 1.0, 0.4], [0.02, 1.05, 1.2, 0.5], [0.05, 1.2, 1.2, 0.55], [0.10, 1.25, 1.1, 0.5]], th: [0.55, 0.75, 0.60, 0.10, 0.45] },
    drop: { f: [[-0.10, 0.42, 0.42, 0.25], [-0.02, 0.52, 0.48, 0.28], [0.05, 0.60, 0.52, 0.30], [0.14, 0.66, 0.52, 0.30]], th: [0.80, 0.50, 0.80, 0.10, 0.20] },
    pen: { f: [[-0.02, 0.78, 0.70, 0.22], [0.0, 0.98, 0.90, 0.35], [0.04, 1.15, 1.15, 0.5], [0.09, 1.2, 1.1, 0.5]], th: [0.46, 0.80, 0.45, 0.35, 0.30] },
    tap: { f: [[-0.05, 0.35, 0.40, 0.2], [0.0, 0.42, 0.46, 0.24], [0.05, 0.50, 0.52, 0.28], [0.11, 0.56, 0.52, 0.3]], th: [0.56, 0.55, 0.75, 0.25, 0.25] },
    round: { f: [[-0.06, 0.55, 0.75, 0.40], [0.0, 0.60, 0.80, 0.42], [0.05, 0.66, 0.80, 0.42], [0.11, 0.72, 0.74, 0.40]], th: [0.75, 0.62, 0.80, 0.25, 0.30] } };
const phApple = (G, r = 33, rot = 0.3, q = [92, 0, -46]) => { const c = G.at(q); return { z: c[2], top: true, draw: x => peApple(x, c[0], c[1], r * G.s, rot) }; };
const phRod = (G, o, draw) => { const A = G.tip(4), J = G.jt(0, o.j ?? 1), m = [lerp(A[0], J[0], 0.5) + (o.dx || 0) * G.s, lerp(A[1], J[1], 0.5) + (o.dy || 0) * G.s], z = lerp(A[2], J[2], 0.5) + (o.dz || 0) * G.s; return { z, top: true, m, draw: x => draw(x, m, [Math.cos(o.sa), Math.sin(o.sa)], G.s) }; };
function phSpoon(c, A, B, w, o = {}) { const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l], n = [-u[1], u[0]], M = v2(A, B, 0.5), bow = [M[0] + n[0] * 5 * w, M[1] + n[1] * 5 * w], P = [A, bow, B]; c.save(); c.lineCap = 'round';
    line(c, P, 15 * w, PEI); line(c, P, 9.5 * w, '#a39a88'); line(c, P.map(q => [q[0] - n[0] * 2.4 * w, q[1] - n[1] * 2.4 * w]), 3.2 * w, '#fff2cc'); { c.save(); c.translate(A[0], A[1]); c.rotate(Math.atan2(dy, dx)); ellipse(c, 10 * w, 0, 22 * w, 11.5 * w); c.fillStyle = '#b3aa96'; c.fill(); ink(c, 3 * w); ellipse(c, 8 * w, -2 * w, 13 * w, 5 * w); c.fillStyle = 'rgba(255,244,212,0.6)'; c.fill(); c.restore(); }
    c.translate(B[0] + u[0] * 40 * w, B[1] + u[1] * 40 * w); c.rotate(Math.atan2(dy, dx)); const k = o.n ?? 0.62, N = () => smoothPath(c, [[-46, 0], [-26, -26 * k], [10, -31 * k], [44, -17 * k], [52, 0], [44, 17 * k], [10, 31 * k], [-26, 26 * k]].map(q => [q[0] * w, q[1] * w]), true, 0.5); N(); c.fillStyle = lg(c, 0, -30 * w * k, 0, 30 * w * k, [[0, '#6e675c'], [0.45, '#aaa18e'], [1, '#f0e6c8']]); c.fill(); ink(c, 3.6 * w, PEI); smoothPath(c, [[-34, 0], [-18, -18 * k], [10, -22 * k], [38, -11 * k], [43, 0], [38, 11 * k], [10, 22 * k], [-18, 18 * k]].map(q => [q[0] * w, q[1] * w]), true, 0.5); c.fillStyle = o.full ? '#e8bf55' : 'rgba(60,48,44,0.45)'; c.fill();
    if (o.full) { const f = o.full; smoothPath(c, [[-36, 2], [-24, -20 * f], [-4, -30 * f], [16, -27 * f], [34, -14 * f], [44, 2], [24, 12], [-14, 12]].map(q => [q[0] * w, q[1] * w]), true, 0.5); c.fillStyle = lg(c, 0, -30 * w * f, 0, 12 * w, [[0, '#ffe08c'], [0.55, '#e4b445'], [1, '#a87424']]); c.fill(); ink(c, 2.6 * w, '#6e4414'); for (let i = 0; i < 9; i++) { ellipse(c, (-24 + 7 * i) * w, (-6 - 13 * f * Math.sin((i + 1) / 10 * 3.1) * hash(i)) * w, 2.3 * w, 1.6 * w); c.fillStyle = i % 2 ? 'rgba(120,70,16,0.5)' : 'rgba(255,240,180,0.7)'; c.fill(); } } c.restore(); }
const GRIP_W = [84, -46, 6], GRIP_D = [0.343, 0.167, -0.924], gripAt = k => GRIP_W.map((v, i) => v + GRIP_D[i] * k), GRIP_B = gripAt(212);
const phGrip = (G, o = {}) => { const A = G.at(gripAt(-42)), B = G.at(gripAt(180)); return { z: G.at(gripAt(99))[2], top: true, bowl: G.at(GRIP_B), draw: x => phSpoon(x, A, B, 0.80 * G.s, o) }; };
// the ring finger and the little finger tremble by themselves; thumb, index and middle finger stay on the handle
const gripFing = (t, amp, sd = 3) => { const p = hdLike(PHP.grip), n = k => 0.6 * Math.sin(t * (41 + 3 * k) + k * 1.7 + sd) + 0.4 * Math.sin(t * (5.3 + 0.7 * k) + sd * 2 + k); [2, 3].forEach(i => { const v = amp * (i === 3 ? 0.10 : 0.06) * n(i); p.f[i][1] += v; p.f[i][2] += 0.6 * v; }); return p; };
const hdLike = P => ({ f: P.f.map(r => r.slice()), th: P.th.slice() });
function phPut(cam, F, i, o, S) { const G = gfReach(cam, F, i, Object.assign({ K: 'm', dz: 0, tw: 1, stub: 90, arm: Object.assign({ behind: false, top: true }, o.arm0) }, o)); return { G, draw: (ctx, q = {}) => peHand(ctx, G, S || JF[F.id].skin, Object.assign({ les: 0, key: i, ink: 2.8, lt: [-0.62, -0.7], fade: [4, 72] }, q)) }; }
