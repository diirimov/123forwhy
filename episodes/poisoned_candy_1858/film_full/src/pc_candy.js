// ============================================================================
// THE POISONED CANDY · the sweet itself. V2: ONE batch for the whole film (the girl's, the crate's, the scoop's, the bag's): a black-and-cream
// pulled-sugar swirl, a little dull: a faint grey-tan bloom and a few specks, never another colour.
//   pcCandy(ctx, x, y, r, { rot, tx, ty, bad, a, lit, glint, refl, cold })
//       rot: spin of the swirl; tx / ty: -1..1 the sweet turned about its vertical / horizontal axis (shows the sugar edge, foreshortens)
//       bad: strength of the dull bloom (default PCBATCH); lit: light direction x (-1 left .. 1 right)
//       refl: phase of the lantern's reflection as it travels over the dome; cold: 0..1 the light turns blue
//       Above r = 150 the pulled-sugar threads, frost and bubbles fade in: the macro view is the same sweet, nearer.
//   pcCandySprite(ctx, x, y, r, i, bad, rot)   cheap cached sprite for piles, jars and falling sweets
//   pcSwirl(ctx, r, rot, cols)                 the flat swirl alone (for the transition)
//   PCCM: diameter of a sweet in cm. pcCandyR(handS, adult): its radius in px for a KH hand of scale s, so that it is the same size in every shot
// ============================================================================
'use strict';
const PCBATCH = 0.55, PCCM = 4.1;
const pcCandyR = (s, adult = true) => 256 * s * (PCCM / 2) / (adult ? 18.5 : 13.5);
const PCK = { good: ['#f3e6ca', '#1f1314'], bad: ['#ded0ae', '#2b1f1a'] };
function pcCandyCols(bad) { return bad <= 0 ? PCK.good : [cm(PCK.good[0], PCK.bad[0], bad), cm(PCK.good[1], PCK.bad[1], bad)]; }
const pcArmAt = (u, a0, turns = 0.62) => a0 + turns * TAU * Math.pow(u, 0.82);
// the swirl: n arms that wind from the centre to the rim. wob: the hand-pulled unevenness of the edge
function pcSwirlPath(ctx, r, rot, i, n, width = 0.5, turns = 0.62, wob = 0) {
    const N = r > 500 ? 110 : r > 150 ? 60 : 26, a0 = rot + i * TAU / n, P = [], Q = [];
    for (let k = 0; k <= N; k++) { const u = k / N, rr = r * 1.02 * u, th = pcArmAt(u, a0, turns), w1 = wob ? wob * fbm(u * 7 + i * 3.1, 41 + i) : 0, w2 = wob ? wob * fbm(u * 6.3 + i * 5.7, 57 + i) : 0, half = (TAU / n) * width * 0.5;
        P.push([Math.cos(th - half * (1 + w1)) * rr, Math.sin(th - half * (1 + w1)) * rr]); Q.push([Math.cos(th + half * (1 + w2)) * rr, Math.sin(th + half * (1 + w2)) * rr]); }
    ctx.beginPath(); ctx.moveTo(0, 0); for (const p of P) ctx.lineTo(p[0], p[1]);
    ctx.arc(0, 0, r * 1.02, a0 + turns * TAU - (TAU / n) * width * 0.5, a0 + turns * TAU + (TAU / n) * width * 0.5);
    for (let k = N; k >= 0; k--) ctx.lineTo(Q[k][0], Q[k][1]); ctx.closePath();
}
function pcSwirl(ctx, r, rot, cols, n = 6, wob = 0) {
    ctx.fillStyle = cols[0]; ellipse(ctx, 0, 0, r, r); ctx.fill();
    ctx.save(); ellipse(ctx, 0, 0, r, r); ctx.clip();
    // pulled sugar: a caramel seam beside every dark arm, and the dark arm itself thin enough at its edge to glow brown
    ctx.fillStyle = col('#a8743a', 0.55); for (let i = 0; i < n; i++) { pcSwirlPath(ctx, r, rot + TAU / n * 0.30, i, n, 0.07, 0.62, wob); ctx.fill(); }
    ctx.fillStyle = cm(cols[1], '#7a3c1e', 0.45); for (let i = 0; i < n; i++) { pcSwirlPath(ctx, r, rot, i, n, 0.50, 0.62, wob); ctx.fill(); }
    ctx.fillStyle = cols[1]; for (let i = 0; i < n; i++) { pcSwirlPath(ctx, r, rot, i, n, 0.455, 0.62, wob); ctx.fill(); }
    ctx.restore();
}
// threads, frost, bubbles: what only a close look shows
function pcCandyMacro(ctx, r, rot, cols, k, o) {
    const n = 6, rs = rngFrom(77); ctx.save(); ctx.globalAlpha *= k; ellipse(ctx, 0, 0, r, r); ctx.clip(); ctx.lineCap = 'round';
    // the grain of the pulled sugar runs along every arm
    for (let i = 0; i < n; i++) for (let j = 0; j < 17; j++) { const off = (j / 17 - 0.5) * TAU / n * 1.0 + (rs() - 0.5) * 0.03, dark = Math.abs((j / 17 - 0.5) * 2) < 0.455, u0 = 0.10 + rs() * 0.5, u1 = Math.min(1, u0 + 0.18 + rs() * 0.45), lightLine = rs() < 0.5;
        ctx.strokeStyle = dark ? (lightLine ? 'rgba(150,96,72,0.20)' : 'rgba(0,0,0,0.34)') : (lightLine ? 'rgba(255,252,238,0.55)' : 'rgba(150,108,62,0.26)'); ctx.lineWidth = r * (0.0022 + 0.0052 * rs());
        ctx.beginPath(); for (let q = 0; q <= 14; q++) { const u = lerp(u0, u1, q / 14), th = pcArmAt(u, rot + i * TAU / n) + off + 0.006 * Math.sin(u * 40 + j); q ? ctx.lineTo(Math.cos(th) * u * r, Math.sin(th) * u * r) : ctx.moveTo(Math.cos(th) * u * r, Math.sin(th) * u * r); } ctx.stroke(); }
    // tiny bubbles caught in the glass of it
    for (let i = 0; i < 46; i++) { const a = rs() * TAU + rot, d = Math.sqrt(rs()) * r * 0.93, s = r * (0.005 + 0.011 * rs() ** 2), x = Math.cos(a) * d, y = Math.sin(a) * d; ctx.strokeStyle = 'rgba(60,30,18,0.35)'; ctx.lineWidth = r * 0.0026; ellipse(ctx, x, y, s, s); ctx.stroke(); ctx.fillStyle = 'rgba(255,250,232,0.55)'; ellipse(ctx, x - s * 0.35, y - s * 0.35, s * 0.35, s * 0.3); ctx.fill(); }
    // frost: loose sugar crystals, each a little facet with a lit and a shaded side; some of them flash as the light travels
    const ph = o.refl || 0, tint = o.cold || 0;
    for (let i = 0; i < 520; i++) { const a = rs() * TAU, dd = Math.pow(rs(), 0.42), d = dd * r * 0.985, x = Math.cos(a + rot) * d, y = Math.sin(a + rot) * d, s = r * (0.0045 + 0.0105 * rs() ** 2), t0 = rs() * TAU + rot, fl = i % 4 ? 0 : Math.max(0, Math.sin(ph * 5.2 + i * 2.39)) ** 18 * clamp(1.5 - Math.hypot(x / r + 0.35, y / r + 0.35) * 1.3);
        ctx.save(); ctx.translate(x, y); ctx.rotate(t0); ctx.fillStyle = 'rgba(40,18,12,0.30)'; ctx.fillRect(-s * 0.7, -s * 0.5, s * 1.7, s * 1.5);
        ctx.fillStyle = `rgba(${Math.round(lerp(255, 214, tint))},${Math.round(lerp(248, 228, tint))},${Math.round(lerp(228, 255, tint))},${0.55 + 0.45 * fl})`; ctx.beginPath(); ctx.moveTo(-s, -s * 0.5); ctx.lineTo(s * 0.4, -s * 0.9); ctx.lineTo(s, s * 0.3); ctx.lineTo(-s * 0.3, s * 0.8); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(178,140,96,0.45)'; ctx.beginPath(); ctx.moveTo(s, s * 0.3); ctx.lineTo(-s * 0.3, s * 0.8); ctx.lineTo(s * 0.1, -s * 0.1); ctx.closePath(); ctx.fill();
        if (fl > 0.25) { ctx.rotate(-t0); ctx.fillStyle = `rgba(255,250,232,${0.9 * fl})`; const q = s * 2.7 * fl; ctx.beginPath(); ctx.moveTo(0, -q); ctx.quadraticCurveTo(q * 0.08, -q * 0.08, q, 0); ctx.quadraticCurveTo(q * 0.08, q * 0.08, 0, q); ctx.quadraticCurveTo(-q * 0.08, q * 0.08, -q, 0); ctx.quadraticCurveTo(-q * 0.08, -q * 0.08, 0, -q); ctx.fill(); }
        ctx.restore(); }
    ctx.restore();
}
function pcCandy(ctx, x, y, r, o = {}) {
    const tx = clamp(o.tx || 0, -1, 1), ty = clamp(o.ty || 0, -1, 1), bad = o.bad ?? PCBATCH, lit = o.lit ?? -0.6, cold = o.cold || 0, rot = o.rot || 0, [c0, c1] = pcCandyCols(bad);
    const sx = Math.cos(tx * 1.25), sy = Math.cos(ty * 1.25), th = r * 0.34, ex = Math.sin(tx * 1.25) * th, ey = Math.sin(ty * 1.25) * th, macro = smooth((r - 130) / 190);
    ctx.save(); ctx.translate(x, y); if (o.a != null) ctx.globalAlpha *= o.a;
    // the sugar edge (thickness): the same disc pushed back, striped
    for (let k = 7; k >= 1; k--) { const u = k / 7; ctx.save(); ctx.translate(-ex * u, -ey * u); ctx.scale(sx * (1 - 0.03 * u), sy * (1 - 0.03 * u)); ctx.fillStyle = cm(c0, c1, 0.30 + 0.34 * u); ellipse(ctx, 0, 0, r, r); ctx.fill(); if (k === 7) { ctx.strokeStyle = col(PC.ink, 0.9); ctx.lineWidth = Math.max(1.5, Math.min(r * 0.035, 7)) / Math.max(0.4, sx); ctx.stroke(); } ctx.restore(); }
    ctx.scale(sx, sy);
    pcSwirl(ctx, r, rot, [c0, c1], 6, r > 60 ? 0.10 : 0);
    ctx.save(); ellipse(ctx, 0, 0, r, r); ctx.clip();
    // the bloom of the batch: a breath of grey-tan in the cream, darker specks
    if (bad > 0) { const rr = rngFrom(17); for (const [da, dd, rad, c, al] of [[0.9, 0.52, 0.46, '#8d8266', 0.50], [3.5, 0.60, 0.36, '#8a7250', 0.46], [5.1, 0.30, 0.26, '#6f6a5a', 0.40]]) { const b = rot + da, bx = Math.cos(b) * r * dd, by = Math.sin(b) * r * dd; ctx.fillStyle = rg(ctx, bx, by, 1, r * rad, [[0, col(c, al * bad)], [0.55, col(c, al * 0.6 * bad)], [1, col(c, 0)]]); ctx.fillRect(-r, -r, r * 2, r * 2); }
        ctx.fillStyle = col('#5a4a34', 0.55 * bad); for (let i = 0; i < 26; i++) { const a = rr() * TAU, d = Math.sqrt(rr()) * r * 0.92; ellipse(ctx, Math.cos(a + rot) * d, Math.sin(a + rot) * d, r * (0.007 + rr() * 0.016), r * (0.006 + rr() * 0.012), rr() * 3); ctx.fill(); } }
    if (macro > 0.01) pcCandyMacro(ctx, r, rot, [c0, c1], macro, o);
    // dome: one drawn shadow shape on the far side, its soft half-tone, and the light that comes back from below
    const L = Math.sign(lit) || -1;
    ctx.fillStyle = rg(ctx, lit * r * 0.45, -r * 0.45, r * 0.1, r * 1.55, [[0, 'rgba(255,240,205,0.16)'], [0.42, 'rgba(255,230,190,0)'], [0.72, 'rgba(40,12,30,0.26)'], [1, 'rgba(20,6,24,0.62)']]); ctx.fillRect(-r, -r, r * 2, r * 2);
    { ctx.save(); if (r > 40) ctx.filter = `blur(${Math.min(14, r * 0.035 * Math.hypot(ctx.getTransform().a, ctx.getTransform().b)).toFixed(1)}px)`; if (L > 0) ctx.scale(-1, 1); ctx.fillStyle = `rgba(${Math.round(lerp(38, 12, cold))},${Math.round(lerp(10, 16, cold))},${Math.round(lerp(24, 52, cold))},0.30)`;
      ctx.beginPath(); ctx.arc(0, 0, r * 1.08, -0.62, 2.35); ctx.bezierCurveTo(-r * 0.10, r * 0.80, r * 0.30, r * 0.52, r * 0.50, r * 0.10); ctx.bezierCurveTo(r * 0.64, -r * 0.20, r * 0.76, -r * 0.42, r * 1.08 * Math.cos(-0.62), r * 1.08 * Math.sin(-0.62)); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = lg(ctx, -lit * r, r, lit * r * 0.2, 0, [[0, col(cm('#ffaa5a', '#7aa0ff', cold), 0.30)], [0.4, col(cm('#ffaa5a', '#7aa0ff', cold), 0)]]); ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();
    ctx.strokeStyle = col(PC.ink, 0.92); ctx.lineWidth = Math.max(1.6, Math.min(r * 0.038, 9)); ellipse(ctx, 0, 0, r, r); ctx.stroke();
    // the gloss: a crescent along the rim, and the lantern itself, small and bent, sliding over the dome
    const g = (o.glint ?? 1) * (1 - bad * 0.18); if (g > 0) { ctx.save(); ellipse(ctx, 0, 0, r * 0.985, r * 0.985); ctx.clip(); ctx.lineCap = 'round'; const wc = cm('#fffaf0', '#cfe0ff', cold), ph = o.refl ?? 0, sl = 0.16 * Math.sin(ph * 1.7);
        ctx.strokeStyle = col(wc, 0.62 * g); ctx.lineWidth = r * 0.055; ctx.beginPath(); ctx.arc(0, 0, r * 0.80, Math.PI * (1.06 + sl) - lit * 0.1, Math.PI * (1.36 + sl) - lit * 0.1); ctx.stroke(); ctx.lineWidth = r * 0.032; ctx.beginPath(); ctx.arc(0, 0, r * 0.80, Math.PI * (1.43 + sl), Math.PI * (1.48 + sl)); ctx.stroke();
        const cx = lit * r * (0.40 + 0.0 * sl) + r * 0.34 * Math.sin(ph), cy = -r * (0.44 - 0.05 * Math.cos(ph * 1.3)), w = r * 0.125, h = r * 0.17; ctx.translate(cx, cy); ctx.rotate(-0.5 + 0.5 * Math.sin(ph)); ctx.fillStyle = col(cm('#fff4d6', '#d6e4ff', cold), 0.92 * g);
        if (r < 60) { ellipse(ctx, 0, 0, r * 0.08, r * 0.055); ctx.fill(); }
        else { // four panes of the lantern, narrower below, bowed by the dome, the flame brightest in the middle
            const pt = (u, v) => { const k = lerp(1, 0.70, (v + 1) / 2); return [u * w * k + 0.10 * w * (1 - v * v) * 0.4, v * h + 0.16 * h * u * u]; }, pane = (a, b, c2, d) => { ctx.beginPath(); ctx.moveTo(...pt(a, b)); ctx.quadraticCurveTo(...pt((a + c2) / 2, b - 0.06), ...pt(c2, b)); ctx.lineTo(...pt(c2, d)); ctx.quadraticCurveTo(...pt((a + c2) / 2, d + 0.06), ...pt(a, d)); ctx.closePath(); ctx.fill(); };
            ctx.fillStyle = rg(ctx, 0, h * 0.15, 1, h * 1.25, [[0, col(cm('#fffdf2', '#eef4ff', cold), 0.96 * g)], [0.5, col(cm('#ffeebc', '#cfe0ff', cold), 0.86 * g)], [1, col(cm('#ffc877', '#9fbcf4', cold), 0.62 * g)]]);
            pane(-1, -1, -0.07, 1); pane(0.07, -1, 1, 1); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, 0, 0, 1, r * 0.46, [[0, col(cm('#ffb860', '#8ab0ff', cold), 0.30 * g)], [1, col(cm('#ffb860', '#8ab0ff', cold), 0)]]); ctx.fillRect(-r * 0.5, -r * 0.5, r, r); }
        ctx.restore(); }
    ctx.restore();
}
const PCSPR = {};
function pcSpriteFor(v, bad) {
    const k = v + ':' + bad; if (PCSPR[k]) return PCSPR[k];
    const S = 160, c = mkCanvas(S, S), x = c.getContext('2d'), r = rngFrom(v * 7 + 3);
    pcCandy(x, S / 2, S / 2, S * 0.40, { rot: r() * TAU, tx: (r() - 0.5) * 1.1, ty: (r() - 0.5) * 1.1, bad: bad / 4, lit: -0.6 });
    return PCSPR[k] = c;
}
function pcCandySprite(ctx, x, y, r, i = 0, bad = PCBATCH, rot = 0) {
    const c = pcSpriteFor(((i % 12) + 12) % 12, Math.round(clamp(bad) * 4)), s = r / (160 * 0.40);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(c, -80 * s, -80 * s, 160 * s, 160 * s); ctx.restore();
}
