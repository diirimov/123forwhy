// THE REAL VICE CITY · painter fb: shots 18-21 (THE NET) and 27-29 (THE BOUGHT JURY)
'use strict';
const FB18 = { a: st(20), m: st(20, 8), e: st(20, 13), w: st(21), b: st(22) };
// the hand that carries the thread: where it is on the wall (cm), and how far it presses the pin in (0..1)
const fbStep = (bar, ...q) => q.map(k => st(bar, k));
const fbHand18 = t => { const P = ['boat', 'bank', 'house', 'willy', 'sal'].map(k => fbPinAt(k)), [n0, n3, n4, n6, n8, n10] = fbStep(21, 0, 3, 4, 6, 8, 10), arc = (a, b, u) => { const e = easeInOut(u, 2.2), q = v2(P[a], P[b], e); return [q[0], q[1] + 7 * Math.sin(Math.PI * e)]; }; let p, z = 0;
    if (t < n0 + 0.05) p = P[0]; else if (t < n3) p = arc(0, 1, span(t, n0 + 0.05, n3 - 0.01)); else if (t < n4 + 0.02) p = P[1]; else if (t < n6) p = arc(1, 2, span(t, n4 + 0.02, n6 - 0.01)); else if (t < n6 + 0.06) p = P[2]; else if (t < n8) p = arc(2, 3, span(t, n6 + 0.06, n8 - 0.01)); else if (t < n8 + 0.05) p = P[3]; else p = arc(3, 4, span(t, n8 + 0.05, n10 - 0.01));
    const pr = Math.max(...[n0, n3, n4, n6, n8, n10].map(q => t > q - 0.05 && t < q + 0.11 ? Math.sin(clamp((t - q + 0.05) / 0.16) * Math.PI) : 0)); return { p, press: pr, n: stepAt(t + 0.004, [n0, n3, n6, n8, n10]), P }; };
function fbS18wall(ctx, t) { const u = t - FB18.w, H1 = fbHand18(t), Hs = [-0.08, -0.04, 0, 0.04, 0.08].map(d => fbHand18(t + d - 0.02).p), hx = Hs.reduce((a, q) => a + q[0], 0) / 5, hy = Hs.reduce((a, q) => a + q[1], 0) / 5, fin = smoother(span(t, st(21, 7), st(21, 13))), sc = lerp(17.5, 12.6, fin) * (1 + 0.03 * smooth(span(t, st(21, 12), st(22)))), Z = 430;
    const cx = lerp(hx + 1, 62, fin), cy = lerp(hy - 6, 163, fin), C = { x: cx, y: cy, z: Z, f: sc * Z, hy: lerp(860, 640, fin), r: 0 };
    const R = fbWall(ctx, C), s = R.s, toS = p => [R.X(p[0]), R.Y(p[1])];
    // light: the tubes from above, a desk lamp from the lower right
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rg(ctx, 620, 720, 260, 1350, [[0, '#fff8e4'], [0.45, '#c8c2a4'], [1, '#3c4a4c']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    const n = H1.n, Q = H1.P.slice(0, n).map(toS), end = toS(H1.p), tight = [3, 6, 8, 10].map(k => st(21, k)), done = t >= st(21, 10);
    // her figure, from behind; the hand is where the thread is. When the last pin holds she steps back and lets go
    const K = DSK.agentA.k, off = easeInOut(span(t, st(21, 10.7), st(21, 14.5)), 2.2), F = { id: 'agentA', out: 'fbA', x: 0, z: 46 + 12 * off, yaw: Math.PI - 0.10 - 0.12 * off, lod: 0.45, Lt: LT.office }; F.x = hx - 30 - 26 * off + 1.2 * Math.sin(Math.PI * off);
    const p = PZ({ pel: [0, 93, 0], lean: [0.05 - 0.05 * off, 0.03 - 0.05 * off], hyaw: 0.10 + 0.22 * off, hrol: 0.05 - 0.13 * off + 0.02 * Math.sin(t * 3), hpit: -0.06, shr: [2 + 3 * (1 - off), 0], br: 0.5 + 0.5 * Math.sin(t * 2.4), R: { el: [-0.8, -0.7, 0.2], behind: true }, L: { h: [16, 108, 20], el: [0.9, -0.5, -0.2], pose: 'grip', behind: true }, fr: [-11, 0, -6 * off], fl: [11, 0, 4] });
    fbReach(F, p, 0, C, [end[0], end[1] + 0.2 * s], 10 - 2 * H1.press, { el: [-0.85, -0.6, 0.15], bend: 0.30, pitch: -0.22, roll: 1.12, pose: 'pinch', at: 'pinch' }); if (off > 0) { const A = p.arms[0], h0 = A.h.slice(); A.h = V.mix(V.add(h0, [0, 0, 0], 1), [-27, 92, 10], easeInOut(off, 1.8)); A.h[2] -= 6 * Math.sin(Math.PI * off); fbAng(F, p, 0, C, 0.30 - 0.75 * Math.sin(Math.PI * smooth(off * 1.1))); A.roll = lerp(1.12, 0.9, off); A.pose = gsPoseMix('pinch', 'relax', smooth(off * 1.6)); A.pitch = lerp(-0.22, 0, off); }
    F.pose = p; F.mid = fbBackCloth(1); F.front = (z, I) => fbKnot(z, I.head[0], I.head[1], I.hs, { roll: p.hrol, lx: 0.35, sway: 20 * off * (1 - off) });
    // the pins and the thread so far
    const line_ = Q.concat([end]); if (n > 0) { const vib = tight.map((k, i) => t > k ? 5 * s / 17 * Math.exp(-(t - k) / 0.16) * Math.sin((t - k) * 95) : 0), sag = H1.P.map((_, i) => i === n - 1 && !done ? 0.045 * (1 - H1.press) : 0.004); fbThread(ctx, done ? H1.P.map(toS) : line_, s, { sag, vib }); } Q.forEach((a, i) => { fbLoop(ctx, a[0], a[1], s); fbPin(ctx, a[0], a[1], s, '#d23a30', 1.05); });
    const L = LIGHT.office(t, { x: 800, y: 420, r: 1250, x2: 300, y2: 1300, mul: '#6a6664', c: '#fff4d8', c2: '#ffe2b8' });
    fbPeople(ctx, 'a18', [-20, 0, W + 20, H], c => gcFig(c, C, F, t), L, [-64 * s / 17, 40 * s / 17, 26, 0.50, 1.02]); }
sh(FB18.w, FB18.b, (ctx, t, u) => fbS18wall(ctx, t), { grade: 'office', vig: 0.62 });
