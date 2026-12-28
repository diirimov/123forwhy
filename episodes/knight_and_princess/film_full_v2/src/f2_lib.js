// ============================================================================
// Full film V2 · staging helpers: how bodies stand on the painted sets, joined hands, light of the places, the clock of the new cut
// ============================================================================
'use strict';
const F2 = { match: KB(11), off: KB(11, 1.5), run: KB(12, 1), stum: KB(14), aid: KB(15), tap: KB(17, 2), lift: KB(18, 1.5), oak: KB(19, 2), pinky: KB(20, 2), yard: KB(23, 1), laugh: KB(25, 1), shy: KB(26, 1), rain: KB(27), dry: KB(28, 1), eyes: KB(30, 1), near: KB(32), hall: KB(34), king: KB(35), her: KB(36), fall: KB(37), step: KB(38), bow: KB(39), night: KB(40), cheek: KB(41, 1), hug: KB(43), wed: KB(45, 1), tap2: KB(47), flash: KB(47, 1), hand: KB(48, 1), eye: KB(50) };
const TAPK = [KB(18), KB(18, 0.5)], TAPF = [KB(47), KB(47, 0.5)], TAPM = [KB(47, 1.5), KB(47, 2)];
// a view that lies exactly on a painted set seen by cam (fcam). gy: ground line of the actors, hz: horizon of the set, S: px per cm at cam.z 1, cx, cz: the point the camera looks at (cm), x0: where world x = 0 lies in the set
const on = (cam, o) => { const z = fcamZ(cam, 1), cx = o.cx ?? 0, cz = o.cz ?? 0; return { C: [cx, 0, cz], yaw: o.yaw || 0, pitch: o.pitch || 0, D: o.D ?? 620, S: o.S, X: (o.x0 ?? 540) + o.S * cx, Y: o.gy ?? 1610, e: ((o.gy ?? 1610) - (o.hz ?? 1130)) / o.S, A: [z, 0, 0, z, 540 - z * (540 + (cam.x || 0)), 960 - z * (960 + (cam.y || 0))], shC: o.shC || [cx, 60, cz], shR: o.shR ?? 130 }; };
const onD = (cam, d, o) => { const v = on(cam, o), z = fcamZ(cam, d); v.A = [z, 0, 0, z, 540 - z * (540 + (cam.x || 0) * d), 960 - z * (960 + (cam.y || 0) * d)]; return v; };
const LI = { noon: { L: [-0.50, 0.60, 0.62], amb: [1.03, 1.0, 0.94], rim: ['#ffe4a8', 0.85], rimD: [-1, 0.35], rim2: ['#cfe2ff', 0.22], rimD2: [1, 0.2], aoC: [0.52, 0.36, 0.34] },
    oak: { L: [-0.45, 0.66, 0.60], amb: [0.98, 0.97, 0.90], rim: ['#ffe9b8', 0.75], rimD: [-1, 0.45], rim2: ['#bfd6b0', 0.25], rimD2: [1, 0.3], aoC: [0.46, 0.38, 0.34] },
    morn: { L: [-0.40, 0.66, 0.64], amb: [1.03, 1.0, 0.95], rim: ['#fff0cc', 0.6], rimD: [-1, 0.4], rim2: ['#d8e4ff', 0.25], rimD2: [1, 0.3], aoC: [0.5, 0.38, 0.38] },
    rain: { L: [-0.72, 0.40, 0.56], amb: [1.02, 0.90, 0.80], rim: ['#ffc680', 1.0], rimD: [-1, 0.15], rim2: ['#9aa0d0', 0.25], rimD2: [1, 0.3], aoC: [0.44, 0.28, 0.32] },
    hall: { L: [0.52, 0.66, 0.54], amb: [0.80, 0.87, 1.02], rim: ['#dfe9ff', 0.75], rimD: [1, 0.45], rim2: ['#ffcf96', 0.20], rimD2: [-1, 0.0], aoC: [0.32, 0.32, 0.46] },
    night: { L: [-0.52, 0.62, 0.58], amb: [0.62, 0.73, 1.02], rim: ['#cfe0ff', 0.85], rimD: [-1, 0.55], rim2: ['#ffc48a', 0.28], rimD2: [1, -0.1], aoC: [0.26, 0.28, 0.46] },
    wed: { L: [-0.42, 0.62, 0.66], amb: [0.97, 0.93, 0.98], rim: ['#ffe0a0', 0.85], rimD: [-1, 0.4], rim2: ['#c8c8ff', 0.35], rimD2: [1, 0.4], aoC: [0.40, 0.30, 0.42] } };
const li2 = (n, o) => Object.assign({}, LI[n], o || {});
// where a hand lies in another: A holds (from side dA), B is held. H: the point between the palms
// a fist round a handle: h where, sh where the shoulder is, d the handle from the little finger to the thumb
const gripArm = (G0, k, h, sh, d, o = {}) => { const f = V3.n(V3.s(h, sh)), x = V3.n(V3.a(f, d, -V3.d(f, d))), pn = k === 'R' ? V3.x(x, d) : V3.x(d, x); return holdArm(G0, k, h, V3.n(V3.a(x, d, o.t ?? 0.12)), pn, Object.assign({ x: 8.2, y: 0, z: -2.0 }, o)); };
const FIST = { cu: [0.62, 0.84, 0.86, 0.88, 0.90], sp: 0 };
const eul = (a, b, k) => lerp(a, b, k);
// a point on the skin of a face in the units of the drawing, pushed out by d cm
const skinP = (G, fig, x, y, d = 0) => { const U = fig.head.U, f = fig.head.f, p = U(x, y, 240); let z = p[2]; for (let i = 0; i < 90; i++) { const e = f(p[0], p[1], z); if (e < 0.04) break; z -= Math.max(0.05, e * 0.7); } return G.at(5, [p[0], p[1], z + d]); };
// the wrist that brings a point of the palm (x along the fingers, y to the thumb, z out of the back; cm of a hand 1.0) to the place at, when fingers look along d and the palm along n
const wristFor = (G0, k, at, d, n, x = 7, y = 0, z = -1.5) => { const A = G0.A[k], s = G0.Z.hand, fx = V3.n(d), pn = V3.n(V3.a(n, fx, -V3.d(n, fx))), q = Q4.frame(A.X, V3.m(A.N, -1), fx, pn); const l = V3.a(V3.a(V3.m(A.X, x * s), A.Y, y * s), A.N, z * s); return V3.s(at, Q4.r(q, l)); };
const holdArm = (G0, k, at, d, n, o = {}) => Object.assign({ at: wristFor(G0, k, at, d, n, o.x, o.y, o.z), w: 1, hd: [d, n], hw: 1 }, o.pole ? { pole: o.pole } : {});
// mixes two arms (free -> placed)
// from one shape of the hand to another; k 0..1
const hMix = (a, b, k) => { const A = handPose(a || {}), B = handPose(b); return { f: A.map((r, i) => r.map((x, j) => lerp(x, B[i][j] ?? 0, clamp(k)))) }; };
const armMix = (a, b, k) => { if (k <= 0) return a; const o = Object.assign({ sw: 0.04, ab: 0.10, tw: 0.15, el: 0.18 }, a, b, { w: (b.w ?? 1) * k, hw: (b.hw ?? 1) * k }); return o; };
const ease = (t, a, d) => smoother(clamp((t - a) / d));
const soft01 = (t, a, b) => smooth(clamp((t - a) / (b - a)));
const bell = (t, a, w) => Math.exp(-(((t - a) / w) ** 2));
