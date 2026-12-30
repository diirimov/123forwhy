// ============================================================================
// THE POISONED CANDY · the sweet itself: a domed black-and-cream swirl peppermint (and the bad batch: dull, greenish, speckled).
//   pcCandy(ctx, x, y, r, { rot, tx, ty, bad, a, lit, glint })
//       rot: spin of the swirl; tx / ty: -1..1 the sweet turned about its vertical / horizontal axis (shows the sugar edge, foreshortens)
//       bad: 0..1 discoloration of the poisoned batch; lit: light direction x (-1 left .. 1 right)
//   pcCandySprite(ctx, x, y, r, i, bad)   cheap cached sprite for piles, jars and falling sweets (i = any integer picks a variant and angle)
//   pcSwirl(ctx, r, rot, cols)            the flat swirl alone (for the transition)
// ============================================================================
'use strict';
const PCK = { good: ['#f3e7cc', '#1c1216'], bad: ['#b7bc72', '#4a3f1e'] };
function pcCandyCols(bad) { return bad <= 0 ? PCK.good : [cm(PCK.good[0], PCK.bad[0], bad), cm(PCK.good[1], PCK.bad[1], bad)]; }
// the swirl: n arms that wind from the centre to the rim
function pcSwirlPath(ctx, r, rot, i, n, width = 0.5, turns = 0.62) {
    const N = r > 500 ? 110 : 26, a0 = rot + i * TAU / n, P = [], Q = [];
    for (let k = 0; k <= N; k++) { const u = k / N, rr = r * 1.02 * u, th = a0 + turns * TAU * Math.pow(u, 0.82), half = (TAU / n) * width * 0.5;
        P.push([Math.cos(th - half) * rr, Math.sin(th - half) * rr]); Q.push([Math.cos(th + half) * rr, Math.sin(th + half) * rr]); }
    ctx.beginPath(); ctx.moveTo(0, 0); for (const p of P) ctx.lineTo(p[0], p[1]);
    ctx.arc(0, 0, r * 1.02, a0 + turns * TAU - (TAU / n) * width * 0.5, a0 + turns * TAU + (TAU / n) * width * 0.5);
    for (let k = N; k >= 0; k--) ctx.lineTo(Q[k][0], Q[k][1]); ctx.closePath();
}
function pcSwirl(ctx, r, rot, cols, n = 6) {
    ctx.fillStyle = cols[0]; ellipse(ctx, 0, 0, r, r); ctx.fill();
    ctx.save(); ellipse(ctx, 0, 0, r, r); ctx.clip();
    ctx.fillStyle = cols[1]; for (let i = 0; i < n; i++) { pcSwirlPath(ctx, r, rot, i, n, 0.46); ctx.fill(); }
    // a thin caramel line beside every dark arm: pulled sugar is never two flat colours
    ctx.fillStyle = col('#b07a3a', 0.55); for (let i = 0; i < n; i++) { pcSwirlPath(ctx, r, rot + TAU / n * 0.30, i, n, 0.07); ctx.fill(); }
    ctx.restore();
}
function pcCandy(ctx, x, y, r, o = {}) {
    const tx = clamp(o.tx || 0, -1, 1), ty = clamp(o.ty || 0, -1, 1), bad = o.bad || 0, lit = o.lit ?? -0.6, [c0, c1] = pcCandyCols(bad);
    const sx = Math.cos(tx * 1.25), sy = Math.cos(ty * 1.25), th = r * 0.34, ex = Math.sin(tx * 1.25) * th, ey = Math.sin(ty * 1.25) * th;
    ctx.save(); ctx.translate(x, y); if (o.a != null) ctx.globalAlpha *= o.a;
    // the sugar edge (thickness): the same disc pushed back, striped
    for (let k = 7; k >= 1; k--) { const u = k / 7; ctx.save(); ctx.translate(-ex * u, -ey * u); ctx.scale(sx * (1 - 0.03 * u), sy * (1 - 0.03 * u)); ctx.fillStyle = cm(c0, c1, 0.30 + 0.34 * u); ellipse(ctx, 0, 0, r, r); ctx.fill(); if (k === 7) { ctx.strokeStyle = col(PC.ink, 0.9); ctx.lineWidth = Math.max(1.5, r * 0.035) / Math.max(0.4, sx); ctx.stroke(); } ctx.restore(); }
    ctx.scale(sx, sy);
    pcSwirl(ctx, r, o.rot || 0, [c0, c1]);
    // dome shading: light from upper left, turning to the shade side
    ctx.save(); ellipse(ctx, 0, 0, r, r); ctx.clip();
    ctx.fillStyle = rg(ctx, lit * r * 0.45, -r * 0.45, r * 0.1, r * 1.55, [[0, 'rgba(255,240,205,0.22)'], [0.42, 'rgba(255,230,190,0)'], [0.72, 'rgba(40,12,30,0.28)'], [1, 'rgba(20,6,24,0.66)']]); ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.fillStyle = lg(ctx, -lit * r, r, lit * r * 0.2, 0, [[0, 'rgba(255,170,90,0.28)'], [0.4, 'rgba(255,170,90,0)']]); ctx.fillRect(-r, -r, r * 2, r * 2);
    if (bad > 0) { const rr = rngFrom(17); ctx.fillStyle = col('#3c4a1c', 0.72 * bad); for (let i = 0; i < 40; i++) { const a = rr() * TAU, d = Math.sqrt(rr()) * r * 0.92; ellipse(ctx, Math.cos(a + (o.rot || 0)) * d, Math.sin(a + (o.rot || 0)) * d, r * (0.018 + rr() * 0.065), r * (0.014 + rr() * 0.045), rr() * 3); ctx.fill(); }
        for (const [da, dd, rad, c] of [[0.9, 0.45, 0.55, '#6e7a1e'], [3.6, 0.52, 0.42, '#8a6a12'], [5.2, 0.35, 0.30, '#2e3a14']]) { const b = (o.rot || 0) + da; ctx.fillStyle = rg(ctx, Math.cos(b) * r * dd, Math.sin(b) * r * dd, 1, r * rad, [[0, col(c, 0.82 * bad)], [0.6, col(c, 0.45 * bad)], [1, col(c, 0)]]); ctx.fillRect(-r, -r, r * 2, r * 2); } }
    // sugar crystals that catch the light
    const rs = rngFrom(31); ctx.fillStyle = 'rgba(255,250,230,0.55)'; for (let i = 0; i < 40; i++) { const a = rs() * TAU, d = Math.sqrt(rs()) * r * 0.93; ellipse(ctx, Math.cos(a) * d, Math.sin(a) * d, r * 0.008 * (0.5 + rs()), r * 0.008); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = col(PC.ink, 0.92); ctx.lineWidth = Math.max(1.6, r * 0.038); ellipse(ctx, 0, 0, r, r); ctx.stroke();
    // the glossy highlight: a broken crescent and a hot spot
    const g = o.glint ?? 1; if (g > 0) { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(255,252,240,${0.85 * g * (1 - bad * 0.55)})`; ctx.lineWidth = r * 0.085; ctx.beginPath(); ctx.arc(0, 0, r * 0.72, Math.PI * 1.08 - lit * 0.1, Math.PI * 1.42 - lit * 0.1); ctx.stroke(); ctx.lineWidth = r * 0.05; ctx.beginPath(); ctx.arc(0, 0, r * 0.72, Math.PI * 1.50, Math.PI * 1.56); ctx.stroke(); ctx.fillStyle = `rgba(255,255,248,${0.9 * g * (1 - bad * 0.5)})`; ellipse(ctx, lit * r * 0.42, -r * 0.46, r * 0.07, r * 0.05, -0.6); ctx.fill(); ctx.restore(); }
    ctx.restore();
}
const PCSPR = {};
function pcSpriteFor(v, bad) {
    const k = v + ':' + bad; if (PCSPR[k]) return PCSPR[k];
    const S = 128, c = mkCanvas(S, S), x = c.getContext('2d'), r = rngFrom(v * 7 + 3);
    pcCandy(x, S / 2, S / 2, S * 0.40, { rot: r() * TAU, tx: (r() - 0.5) * 1.1, ty: (r() - 0.5) * 1.1, bad: bad / 4, lit: -0.6 });
    return PCSPR[k] = c;
}
function pcCandySprite(ctx, x, y, r, i = 0, bad = 0, rot = 0) {
    const c = pcSpriteFor(((i % 12) + 12) % 12, Math.round(clamp(bad) * 4)), s = r / (128 * 0.40);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(c, -64 * s, -64 * s, 128 * s, 128 * s); ctx.restore();
}
