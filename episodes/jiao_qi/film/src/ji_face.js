// ============================================================================
// JIAO QI · the eye of the house rig (gz_face.js, gzEye) with one more number: P.epi 0..1, the lid of an East Asian face. Loaded after gz_face.js, it takes the place of gzEye for everybody; with epi = 0 it is the old eye.
// ============================================================================
'use strict';
function gzEye(ctx, P, C, e, s, Lt, t) {
    { const L = s < 0, q = e; e = Object.assign({}, q, { lidU: q.lidU + (L ? q.lidUL : q.lidUR), lidL: clamp(q.lidL + (L ? q.lidLL : q.lidLR) + q.lidTr * 0.10 * Math.sin(t * 61 + s), 0, 1.1), blink: clamp(q.blink + (L ? q.blinkL : q.blinkR)) }); }
    const ep = P.epi || 0, S = P.skin, cx = s * P.ex, ew = P.ew, bl = clamp(e.blink), far = s * C.sa > 0 ? Math.abs(C.sa) : 0;
    const lk = e.lookY * 5, kk = ew / 43, hu = kk * (26 * P.eh * e.lidU - Math.max(0, lk) * 0.9), hl = kk * (15.5 * P.eh * (1 - 0.82 * e.lidL) + 1.5), cheekUp = 5 * e.cheek;
    const yb = u => (s * u > 0 ? -(2.5 + 2.6 * ep) * Math.abs(u) : (5 + 1.5 * ep) * Math.abs(u)) - cheekUp * 0.4;       // the outer corner sits a little higher
    const lowY = u => yb(u) + hl * (1 - Math.abs(u) ** 2.3) - (e.lidL * 3) * (1 - u * u);
    const upO = u => yb(u) - hu * (1 - Math.abs(u + s * 0.1) ** 2.3 / (1.1 ** 2.3)) - (e.browIn > 0 ? s * -u * 2.6 * e.browIn : 0);
    const upY = u => lerp(upO(u), lowY(u) - 1.2, bl);
    const N = 12, up = [], lo = [], cr = [], q = (u, y, dz = 0) => gzP(C, cx + u * ew, y, gzZ(cx + u * ew, y) * 0.96 + dz);
    for (let i = 0; i <= N; i++) { const u = -1 + 2 * i / N; up.push(q(u, upY(u), 4)); lo.push(q(u, lowY(u), 2)); }
    const eye = () => gzPath(ctx, up.concat(lo.slice(1, -1).reverse()), true, 0.5);
    // socket: a soft warm hollow above and to the nose side
    { const c = gzP(C, cx - s * 12, -24), c2 = gzP(C, cx, 24); ctx.fillStyle = rg(ctx, c[0], c[1], 4, 62, [[0, col(S.dark, 0.3 - 0.14 * ep)], [0.55, col(S.dark, 0.13 - 0.05 * ep)], [1, col(S.dark, 0)]]); ctx.fillRect(c[0] - 70, c[1] - 70, 140, 140);
      ctx.fillStyle = rg(ctx, c2[0], c2[1], 4, 46, [[0, col('#a8484a', 0.17 + 0.3 * e.wet)], [1, col('#a8484a', 0)]]); ctx.fillRect(c2[0] - 60, c2[1] - 50, 120, 100); }
    if (bl < 0.93) {
        eye(); ctx.fillStyle = '#f1e9de'; ctx.fill(); ctx.save(); eye(); ctx.clip();
        const mid = q(0, 0), k = Math.max(0.55, 1 - far * 0.5);
        ctx.fillStyle = lg(ctx, mid[0] - ew, 0, mid[0] + ew, 0, [[0, 'rgba(120,70,60,0.42)'], [0.28, 'rgba(120,70,60,0)'], [0.72, 'rgba(120,70,60,0)'], [1, 'rgba(120,70,60,0.42)']]); ctx.fillRect(mid[0] - 70, mid[1] - 60, 140, 120);
        if (e.wet > 0.05) { const r = rngFrom(11 + s); ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const sd = r() < 0.5 ? -1 : 1, a = q(sd * 0.98, (r() - 0.5) * 16), b = q(sd * (0.55 + r() * 0.12), (r() - 0.5) * 18), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (r() - 0.5) * 8]; ctx.strokeStyle = `rgba(190,60,56,${0.42 * e.wet})`; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.stroke(); } }
        const [ix, iy] = gzP(C, cx + e.lookX * 15.5 * kk, -4 * kk + e.lookY * 10 * kk, gzZ(cx, 0)), R = P.ir;
        ctx.save(); ctx.translate(ix, iy); ctx.scale(k * (1 - 0.1 * Math.abs(e.lookX)), 1);
        ctx.fillStyle = rg(ctx, 0, R * 0.32, R * 0.12, R, [[0, cm(P.iris[2], P.iris[1], 0.25)], [0.5, P.iris[1]], [0.8, P.iris[0]], [1, '#0c0605']]); ellipse(ctx, 0, 0, R, R); ctx.fill();
        { const r = rngFrom(5); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + r() * 0.1, r0 = R * (0.46 + r() * 0.08), r1 = R * (0.72 + r() * 0.2); ctx.strokeStyle = col(r() < 0.5 ? P.iris[2] : P.iris[0], 0.42); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); } }
        ctx.fillStyle = '#0c0504'; ellipse(ctx, 0, 0, R * 0.42 * e.pupil, R * 0.42 * e.pupil); ctx.fill(); ctx.restore();
        // the lid's shadow on the ball
        ctx.save(); ctx.lineWidth = 15; ctx.strokeStyle = 'rgba(40,14,12,0.55)'; ctx.filter = 'blur(4px)'; gzPath(ctx, up); ctx.stroke(); ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,0.97)'; ellipse(ctx, ix + (Lt.x ?? 0.5) * R * 0.40, iy - R * 0.42, R * 0.25 * k, R * 0.23); ctx.fill();
        ctx.fillStyle = col(Lt.glint || '#ffe2b0', 0.6); ellipse(ctx, ix - (Lt.x ?? 0.5) * R * 0.38, iy + R * 0.42, R * 0.15, R * 0.11); ctx.fill();
        // the tear line: a wet meniscus that thickens before it falls
        const tr = s < 0 ? e.tearL : e.tearR; if (tr > 0.02 || e.wet > 0.05) { const h = 2 + 3.6 * tr, W2 = lo.map(([x, y], i) => [x, y - h * (0.35 + 0.65 * Math.sin(Math.PI * clamp(i / N)))]); gzPath(ctx, lo.concat(W2.reverse()), true, 0.5); ctx.fillStyle = lg(ctx, 0, lo[6][1] - h, 0, lo[6][1], [[0, 'rgba(255,255,255,0.75)'], [0.35, 'rgba(210,228,240,0.28)'], [1, 'rgba(255,255,255,0.6)']]); ctx.globalAlpha = 0.5 + 0.5 * tr; ctx.fill(); ctx.globalAlpha = 1; }
        if (ep < 0.5) { const c = q(-s * 0.93, 3); ctx.fillStyle = 'rgba(222,130,120,0.9)'; ellipse(ctx, c[0], c[1], 6, 5); ctx.fill(); }
        ctx.restore();
    }
    // the lid itself: a plane of darker skin between the crease and the lashes, and the bag beneath
    { const F = [], fo = (10 * kk + 3) * (1 - 0.45 * ep); for (let i = 0; i <= N; i++) { const u = -1 + 2 * i / N; F.push(q(u * 1.04, lerp(upO(u), upY(u), 0.5) - fo * (0.35 + 0.65 * (1 - u * u)))); } gzPath(ctx, F.concat(up.slice().reverse()), true, 0.5); ctx.fillStyle = col(cm(S.dark, '#7a2f2a', 0.35), 0.5); ctx.fill(); const c2 = q(0, lowY(0) + 13); ctx.save(); ctx.filter = 'blur(4px)'; ctx.fillStyle = col(cm(S.dark, '#5a2030', 0.4), 0.3 + 0.12 * e.wet); ellipse(ctx, c2[0], c2[1], ew * 0.8, 6.5); ctx.fill(); ctx.restore(); }
    // lids: crease, lower rim, the lash line with weight
    ctx.lineCap = 'round'; const fold = (9 * kk + 3) * (1 - 0.42 * ep) + 5 * (1 - clamp(e.lidU, 0, 1.3)) + 6 * bl; ctx.fillStyle = col(cm(S.dark, '#1a0806', 0.35), 0.85);
    { const F = []; for (let i = 1; i < N; i++) { const u = -1 + 2 * i / N; F.push(q(u * 1.02, lerp(upO(u), upY(u), 0.55) - fold * (0.5 + 0.5 * (1 - u * u)))); } gzRib(ctx, F, 0.8, 3.2 - 0.9 * ep, 0.8); }
    { const F = []; for (let i = 2; i <= N - 1; i++) { const u = -1 + 2 * i / N; F.push(q(u, lowY(u) + 9 + 5 * e.cheek + 2 * (1 - u * u))); } ctx.fillStyle = col(S.dark, 0.2 + 0.25 * e.lidL + 0.1 * e.wet); gzRib(ctx, F, 0.6, 2.6, 0.6); }
    ctx.strokeStyle = cm(S.dark, '#1a0806', 0.45); ctx.lineWidth = 2; gzPath(ctx, lo); ctx.stroke();
    ctx.fillStyle = cm(P.hair[0], '#000000', 0.35); const U = s > 0 ? up : up.slice().reverse(); gzRib(ctx, U.concat([[U[N][0] + s * (P.lash > 0.3 ? 7 : 4.5), U[N][1] - (P.lash > 0.3 ? 4 : 1)]]), 2.4, P.lash > 0.3 ? 5.8 : 5.2, 2);
    { const tr = s < 0 ? e.tearL : e.tearR; if (tr > 0.12) { const b = q(s * 0.34, lowY(s * 0.34) + 1.5, 5), r = 2.5 + 6.2 * tr; ctx.save(); ctx.translate(b[0], b[1]); ctx.fillStyle = 'rgba(120,50,44,0.30)'; ellipse(ctx, 1, r * 0.55, r * 1.5, r * 0.75); ctx.fill(); ctx.beginPath(); ctx.moveTo(-r * 1.9, -1); ctx.bezierCurveTo(-r, 0, -r * 1.05, r * 1.05, 0, r * 1.1); ctx.bezierCurveTo(r * 1.05, r * 1.05, r, 0, r * 1.9, -1); ctx.quadraticCurveTo(0, -r * 0.55, -r * 1.9, -1); ctx.closePath(); ctx.fillStyle = lg(ctx, 0, -r * 0.4, 0, r * 1.1, [[0, 'rgba(255,255,255,0.35)'], [0.5, 'rgba(226,240,250,0.55)'], [1, 'rgba(255,255,255,0.95)']]); ctx.fill(); ctx.strokeStyle = 'rgba(130,70,60,0.4)'; ctx.lineWidth = 0.9; ctx.stroke(); ctx.fillStyle = '#fff'; ellipse(ctx, (Lt.x ?? 0.5) * r * 0.7, r * 0.18, r * 0.27, r * 0.22); ctx.fill(); ctx.restore(); } }
    if (P.lash > 0.3) { ctx.strokeStyle = cm(P.hair[0], '#000000', 0.35); for (let i = 0; i < 7; i++) { const u = 0.28 + i * 0.115, p = q(s * u, upY(s * u), 4), l = (4 + 6 * u) * P.lash; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[0] + s * l * 0.45, p[1] - l * 0.3 * (1 - 1.6 * bl), p[0] + s * l * 0.85, p[1] - l * 0.85 * (1 - 1.9 * bl)); ctx.stroke(); } }
    // the inner fold: the upper lid runs on over the corner and down beside the nose
    if (ep) { const A = [q(-s * 0.70, upY(-s * 0.70) - 1, 5), q(-s * 0.98, lerp(upO(-s * 0.98), lowY(-s * 0.98), 0.45), 5), q(-s * 1.09, lowY(-s * 0.98) + 6, 4), q(-s * 1.05, lowY(-s * 0.98) + 14, 3)]; ctx.fillStyle = col(cm(S.dark, '#1a0806', 0.35), 0.80 * ep); gzRib(ctx, A, 2.0, 2.8, 0.5); const c = q(-s * 0.99, lowY(-s * 0.9) + 1, 5); ctx.save(); ctx.filter = 'blur(2px)'; ctx.fillStyle = col(cm(S.base, S.light, 0.35), 0.55 * ep); ellipse(ctx, c[0] - s * 5, c[1] + 1, 6, 8); ctx.fill(); ctx.restore(); }
}
