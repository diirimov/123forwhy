// ============================================================================
// BUGS — the hero mosquito (Aedes aegypti: black, white lyre on the thorax, banded legs), swarms,
// larvae, and the macro shots' human eye and skin.
// ============================================================================
'use strict';
// local units: body ~ 220 long, head at +x. o: {ang, beat (wing beat on/off 0..1), fed 0..1, legs 'fly'|'land', probe 0..1, glowEye}
function mosquito(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.ang || 0); ctx.scale(s * (o.flip ? -1 : 1), s);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const beat = o.beat ?? 1, fed = o.fed || 0, land = o.legs === 'land', ink = o.ink || '#0a0806', lw = o.lw || 1.6;
    const wingPh = t * 2 * Math.PI * 38;                     // wing beat (aliased on purpose: reads as a blur)
    const legK = land ? 1 : 0;
    // legs (behind body): three pairs, long, jointed, banded white
    const legs = [[34, 8, land ? [[60, 40], [96, 112]] : [[52, 30], [92, 86]]], [10, 12, land ? [[4, 56], [-6, 124]] : [[10, 46], [24, 108]]], [-14, 10, land ? [[-60, 44], [-104, 118]] : [[-48, 26], [-120, 0]]]];
    const legSw = t => Math.sin(t * 3) * 4 * (1 - legK);
    for (const side of [0, 1]) for (const [lx, ly, pts] of legs) {
        const off = side ? 10 : -6, sw = legSw(t + lx);
        ctx.strokeStyle = ink; ctx.lineWidth = (side ? 3.4 : 2.8) * lw / 1.6;
        const kx = lx + pts[0][0] + off, ky = ly + pts[0][1] + sw, fx = lx + pts[1][0] + off * 1.5, fy = ly + pts[1][1] + sw * 2;
        ctx.globalAlpha = side ? 1 : 0.7;
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
        ctx.strokeStyle = '#f0ece0'; ctx.lineWidth = (side ? 3.6 : 3) * lw / 1.6;           // white bands
        for (let k = 1; k < 5; k++) { const u = k / 5; const bx = lerp(kx, fx, u), by = lerp(ky, fy, u), dx = (fx - kx) * 0.025, dy = (fy - ky) * 0.025; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + dx, by + dy); ctx.stroke(); }
        ctx.globalAlpha = 1;
    }
    // abdomen: segmented, white basal bands; fills red when fed
    ctx.save(); ctx.translate(-30, 2); ctx.rotate(0.12 - fed * 0.05);
    const aw = 22 + fed * 16, al = 120 + fed * 14;
    const AP = new Path2D(); AP.moveTo(0, -aw * 0.6); AP.bezierCurveTo(-al * 0.35, -aw * 1.05, -al * 0.8, -aw * 0.75, -al, -2); AP.bezierCurveTo(-al * 0.8, aw * 0.7, -al * 0.35, aw * 1.05, 0, aw * 0.6); AP.closePath();
    ctx.fillStyle = fed > 0.02 ? lg(ctx, 0, -aw, 0, aw, [[0, col(mix('#141010', '#6a0a0a', fed))], [0.45, col(mix('#201818', '#c81818', fed))], [1, col(mix('#0c0a0a', '#5a0606', fed))]]) : '#141010';
    ctx.fill(AP);
    ctx.save(); ctx.clip(AP);
    for (let i = 0; i < 7; i++) { const sx = -i * al / 7 - 6; ctx.fillStyle = col('#e8e4d8', 0.85 - fed * 0.45); ctx.fillRect(sx - 3.5, -aw, 4, aw * 2); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(sx - al / 7 + 2, -aw, 2, aw * 2); }
    if (fed > 0.05) { ctx.fillStyle = col('#ff8080', 0.35 * fed); ellipse(ctx, -al * 0.45, -aw * 0.35, al * 0.3, aw * 0.2); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ellipse(ctx, -al * 0.45, -aw * 0.55, al * 0.4, aw * 0.14); ctx.fill();
    ctx.restore(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke(AP);
    // fine hairs at the tip
    ctx.lineWidth = 0.8; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-al + 4, -2 + i - 3); ctx.lineTo(-al - 10, -6 + i * 2.4 - 3); ctx.stroke(); }
    ctx.restore();
    // thorax: humped, black with the silver lyre
    const TP = new Path2D(); TP.moveTo(-34, 6); TP.bezierCurveTo(-36, -30, -6, -44, 22, -30); TP.bezierCurveTo(38, -20, 40, 4, 30, 16); TP.bezierCurveTo(10, 24, -24, 22, -34, 6); TP.closePath();
    ctx.fillStyle = rg(ctx, 0, -20, 2, 50, [[0, '#3a3430'], [1, '#0c0a08']]); ctx.fill(TP);
    ctx.save(); ctx.clip(TP); ctx.strokeStyle = '#f4f0e6'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-20, -6); ctx.bezierCurveTo(-26, -26, -4, -36, 14, -30); ctx.moveTo(-8, 8); ctx.bezierCurveTo(-14, -12, 4, -24, 22, -18); ctx.stroke();      // the lyre
    ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(-4, -26); ctx.moveTo(4, -2); ctx.lineTo(4, -24); ctx.stroke();
    ctx.fillStyle = '#f4f0e6'; ellipse(ctx, 24, 6, 6, 4); ctx.fill(); ellipse(ctx, -24, 12, 5, 3); ctx.fill();
    ctx.restore(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke(TP);
    // head, compound eye, palps, antennae, proboscis
    ctx.save(); ctx.translate(38, 4);
    ctx.fillStyle = '#141010'; ellipse(ctx, 6, 0, 14, 13); ctx.fill(); ctx.stroke();
    ctx.fillStyle = rg(ctx, 8, -3, 1, 13, [[0, o.eyeCol || '#4a3a2a'], [0.7, '#1a1008'], [1, '#060404']]); ellipse(ctx, 7, -1, 11.5, 11); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,160,0.18)'; ctx.lineWidth = 0.6; for (let i = -10; i <= 10; i += 3.2) { ctx.beginPath(); ctx.moveTo(i + 7, -12); ctx.lineTo(i + 7, 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-4, i); ctx.lineTo(18, i); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,240,210,0.75)'; ellipse(ctx, 10, -5, 3, 2); ctx.fill();
    if (o.glowEye) glow(ctx, 8, -1, 30, '#e8d040', o.glowEye);
    ctx.strokeStyle = ink;
    // antennae with whorls of hairs
    for (const [a, l] of [[-0.9, 54], [-0.6, 50]]) { const ex = 14 + Math.cos(a) * l, ey = -8 + Math.sin(a) * l; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(14, -8); ctx.lineTo(ex, ey); ctx.stroke(); ctx.lineWidth = 0.6; for (let k = 1; k < 7; k++) { const px = lerp(14, ex, k / 7), py = lerp(-8, ey, k / 7); ctx.beginPath(); ctx.moveTo(px - 4, py - 3); ctx.lineTo(px + 4, py + 3); ctx.stroke(); } }
    // palps (white tipped) + proboscis
    const pr = o.probe || 0, pAng = (o.pAng ?? 0.35);
    ctx.save(); ctx.rotate(pAng);
    ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(16, 4); ctx.lineTo(40, 6); ctx.stroke(); ctx.strokeStyle = '#f0ece0'; ctx.beginPath(); ctx.moveTo(36, 6); ctx.lineTo(41, 6); ctx.stroke(); ctx.strokeStyle = ink;
    ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(16, 8); ctx.lineTo(70, 10); ctx.lineTo(124, 13); ctx.stroke(); ctx.strokeStyle = 'rgba(255,240,220,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(20, 6.5); ctx.lineTo(118, 11); ctx.stroke(); ctx.strokeStyle = ink;
    ctx.restore(); ctx.restore();
    // wings: two long veined membranes; beating = several translucent ghosts + motion blur fan
    const wing = (ang, a) => {
        ctx.save(); ctx.translate(4, -30); ctx.rotate(ang); ctx.globalAlpha *= a;
        const WP = new Path2D(); WP.moveTo(0, 0); WP.bezierCurveTo(-30, -16, -120, -22, -170, -8); WP.bezierCurveTo(-176, -2, -170, 6, -150, 6); WP.bezierCurveTo(-110, 8, -40, 8, 0, 0); WP.closePath();
        ctx.fillStyle = 'rgba(220,230,235,0.22)'; ctx.fill(WP); ctx.strokeStyle = 'rgba(40,36,30,0.75)'; ctx.lineWidth = 1.1; ctx.stroke(WP);
        ctx.strokeStyle = 'rgba(40,36,30,0.5)'; ctx.lineWidth = 0.8; ctx.beginPath(); for (let k = 0; k < 5; k++) { ctx.moveTo(-4, -1 + k * 0.4); ctx.quadraticCurveTo(-80, -14 + k * 4, -160 + k * 4, -8 + k * 3.4); } ctx.stroke();
        ctx.fillStyle = 'rgba(60,50,40,0.35)'; for (let k = 0; k < 18; k++) { ctx.fillRect(-20 - k * 8.4, 5 - k * 0.1, 3, 2); }
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(-30, -6); ctx.lineTo(-120, -14); ctx.lineTo(-100, -4); ctx.closePath(); ctx.fill();
        ctx.restore();
    };
    if (beat > 0.05) {
        // blur fan
        ctx.save(); ctx.translate(4, -30); ctx.globalAlpha = 0.5 * beat; ctx.fillStyle = rg(ctx, 0, 0, 20, 170, [[0, 'rgba(230,235,230,0)'], [0.6, 'rgba(230,235,230,0.12)'], [1, 'rgba(230,235,230,0.03)']]);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 168, Math.PI + 0.55, Math.PI + 1.95); ctx.closePath(); ctx.fill(); ctx.restore();
        for (let k = 0; k < 3; k++) { const ph = wingPh + k * 2.1; wing(0.62 + Math.sin(ph) * 0.62, (0.55 - k * 0.12) * beat); }
    }
    if (beat < 0.95) { wing(0.06, 1 - beat); wing(-0.1, (1 - beat) * 0.85); }
    ctx.restore();
}
// a small mosquito for swarms (cheap): dot body, blurred wing pair, legs as 3 strokes
function gnat(ctx, x, y, s, t, seed, a = 1, colr = '#120c08') {
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; const fl = Math.sin(t * 90 + seed * 7);
    ctx.fillStyle = 'rgba(120,120,110,0.4)'; ellipse(ctx, -2 * s, -4 * s, 7 * s, (2 + Math.abs(fl) * 2.5) * s, -0.4); ctx.fill(); ellipse(ctx, 2 * s, -4 * s, 7 * s, (2 + Math.abs(fl) * 2.5) * s, 0.4); ctx.fill();
    ctx.strokeStyle = colr; ctx.lineWidth = Math.max(0.6, 0.9 * s); ctx.beginPath(); for (let k = -1; k <= 1; k++) { ctx.moveTo(k * 2 * s, 0); ctx.lineTo(k * 7 * s, 8 * s); } ctx.moveTo(4 * s, -1 * s); ctx.lineTo(10 * s, 2 * s); ctx.stroke();
    ctx.fillStyle = colr; ellipse(ctx, -2 * s, 0, 6 * s, 2 * s, 0.2); ctx.fill(); ellipse(ctx, 4 * s, -1 * s, 2.4 * s, 2.4 * s); ctx.fill();
    ctx.restore();
}
// swarm: n gnats orbiting a moving centre. o: {spread [rx, ry], size, buzz (0..1 jitter), drift fn}
function swarm(ctx, t, cx, cy, n, o = {}) {
    const r = rngFrom(o.seed || 1), [rx, ry] = o.spread || [160, 120], sz = o.size || 1, buzz = 1 + envAt('mosquito', t) * 1.5;
    for (let i = 0; i < n; i++) {
        const f1 = 0.4 + r() * 1.2, f2 = 0.5 + r() * 1.3, p1 = r() * TAU, p2 = r() * TAU, d = Math.sqrt(r());
        const x = cx + Math.sin(t * f1 * buzz + p1) * rx * d + fbm(t * 2 + i, 3) * 20, y = cy + Math.cos(t * f2 * buzz + p2) * ry * d + fbm(t * 2.3 + i, 5) * 16;
        const s2 = sz * (0.6 + r() * 0.8) * (o.depthK ? lerp(0.6, 1.4, (y - cy + ry) / (2 * ry)) : 1);
        gnat(ctx, x, y, s2, t, i, o.a ?? 1, o.col);
    }
}
// mosquito larvae (wrigglers) hanging from the water surface
function wrigglers(ctx, t, x0, y0, w, n, o = {}) {
    const r = rngFrom(o.seed || 2); ctx.strokeStyle = o.col || 'rgba(30,26,16,0.85)'; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
        const x = x0 + r() * w, d = 20 + r() * (o.depth || 90), ph = r() * TAU, s = (0.7 + r() * 0.6) * (o.s || 1);
        const wr = Math.sin(t * 9 + ph), dive = Math.max(0, Math.sin(t * 0.8 + ph * 2)) * 40 * s;
        ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(x, y0 + 2); ctx.quadraticCurveTo(x + wr * 10 * s, y0 + d * 0.5 * s + dive, x - wr * 4 * s, y0 + d * s + dive); ctx.stroke();
        ctx.fillStyle = o.col || 'rgba(30,26,16,0.85)'; ellipse(ctx, x - wr * 4 * s, y0 + d * s + dive + 3 * s, 4.5 * s, 3.5 * s); ctx.fill();
    }
}
// ---------------------------------------------------------------- macro: a human eye (sick k yellows the white, veins spread)
function bigEye(ctx, cx, cy, s, t, o = {}) {
    const k = o.sick || 0, open = o.open ?? 1, skin = o.skin || '#d8a882', sk = skinOf({ skin }, k * 0.8);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    // skin field with pores + sweat
    ctx.fillStyle = rg(ctx, 0, 0, 20, 700, [[0, col(shade(sk, 0.08))], [0.6, col(sk)], [1, col(shade(sk, -0.45))]]); ctx.fillRect(-800, -1000, 1600, 2000);
    const r = rngFrom(5); ctx.fillStyle = col(shade(sk, -0.25), 0.35); for (let i = 0; i < 500; i++) { ellipse(ctx, (r() - .5) * 1400, (r() - .5) * 1800, 1 + r() * 2, 1 + r() * 2); ctx.fill(); }
    // brow
    ctx.save(); ctx.strokeStyle = col(o.brow || '#4a2c18', 0.9); ctx.lineCap = 'round';
    for (let i = 0; i < 160; i++) { const u = i / 160, bx = lerp(-330, 320, u), by = -300 - Math.sin(u * Math.PI) * 60 + (o.browUp || 0) * (1 - u) * -60; ctx.lineWidth = 3 + r() * 3; ctx.beginPath(); ctx.moveTo(bx, by + r() * 30); ctx.lineTo(bx + 26, by - 12 + r() * 20); ctx.stroke(); }
    ctx.restore();
    // socket shadow, lids
    ctx.fillStyle = rg(ctx, 0, 10, 60, 420, [[0, col(mix('#5a3a2a', '#4a4a1a', k), 0.45 + 0.3 * k)], [1, col('#5a3a2a', 0)]]); ellipse(ctx, 0, 0, 430, 300); ctx.fill();
    const ew = 300, eh = 150 * open;
    const EP = new Path2D(); EP.moveTo(-ew, 10); EP.bezierCurveTo(-ew * 0.5, -eh * 1.25, ew * 0.45, -eh * 1.3, ew, -6); EP.bezierCurveTo(ew * 0.45, eh * 0.95, -ew * 0.5, eh * 0.95, -ew, 10); EP.closePath();
    if (open > 0.02) {
        ctx.save(); ctx.clip(EP);
        ctx.fillStyle = rg(ctx, 0, 0, 30, ew * 1.1, [[0, col(mix('#f6f0e4', '#f0d020', k))], [0.7, col(mix('#e6dccb', '#d8b018', k))], [1, col(mix('#a89a88', '#8a7a10', k))]]); ctx.fillRect(-ew, -eh * 1.5, ew * 2, eh * 3);
        // veins grow with the sickness
        ctx.strokeStyle = col('#b8281c', 0.25 + 0.5 * k); const rv = rngFrom(9);
        for (let i = 0; i < 12 + 26 * k; i++) { const side = rv() < 0.5 ? -1 : 1; let vx = side * ew * (0.95 - rv() * 0.1), vy = (rv() - 0.5) * eh; ctx.lineWidth = 3 - rv() * 2; ctx.beginPath(); ctx.moveTo(vx, vy); for (let j = 0; j < 5; j++) { vx -= side * (20 + rv() * 30); vy += (rv() - 0.5) * 30; ctx.lineTo(vx, vy); if (Math.abs(vx) < 120) break; } ctx.stroke(); }
        // iris
        const ix = (o.look || 0) * 60, ir = 118, pr = (o.pupil ?? 0.38) * ir;
        ctx.fillStyle = rg(ctx, ix, 0, pr, ir, [[0, col(o.iris || '#5a7a6a')], [0.6, col(shade(o.iris || '#5a7a6a', -0.25))], [1, '#1a1a14']]); ellipse(ctx, ix, 0, ir, ir); ctx.fill();
        ctx.strokeStyle = col(shade(o.iris || '#5a7a6a', 0.35), 0.5); ctx.lineWidth = 2; for (let i = 0; i < 90; i++) { const a = i / 90 * TAU + rv() * 0.05; ctx.beginPath(); ctx.moveTo(ix + Math.cos(a) * pr * 1.1, Math.sin(a) * pr * 1.1); ctx.lineTo(ix + Math.cos(a) * ir * (0.75 + rv() * 0.2), Math.sin(a) * ir * (0.75 + rv() * 0.2)); ctx.stroke(); }
        ctx.fillStyle = '#050403'; ellipse(ctx, ix, 0, pr, pr); ctx.fill();
        // reflection: a window + the mosquito silhouette (o.reflect)
        ctx.fillStyle = 'rgba(255,248,225,0.85)'; rr(ctx, ix + 26, -58, 34, 44, 6); ctx.fill(); ellipse(ctx, ix - 40, 40, 10, 8); ctx.fill();
        if (o.reflect) { ctx.save(); ctx.globalAlpha = 0.85; mosquito(ctx, ix - 4, -4, 0.22, t, { ang: 0.2, beat: 1, ink: '#000' }); ctx.restore(); }
        // lid shadow on the eyeball
        ctx.fillStyle = vgr(ctx, -eh * 1.3, -eh * 0.4, [[0, 'rgba(40,20,10,0.6)'], [1, 'rgba(40,20,10,0)']]); ctx.fillRect(-ew, -eh * 1.4, ew * 2, eh);
        // wet line along the lower lid
        ctx.restore();
    }
    // upper lid crease + lashes
    ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 9; ctx.stroke(EP);
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-ew * 0.9, -eh * 0.6 - 40); ctx.bezierCurveTo(-ew * 0.4, -eh * 1.5 - 50, ew * 0.4, -eh * 1.5 - 50, ew * 0.95, -eh * 0.5 - 40); ctx.globalAlpha = 0.45; ctx.stroke(); ctx.globalAlpha = 1;
    ctx.lineCap = 'round';
    for (let i = 0; i <= 30; i++) { const u = i / 30, a = -ew + u * ew * 2, b = lerp(10, -6, u) - Math.sin(u * Math.PI) * eh * 0.98; const l = 40 + Math.sin(u * Math.PI) * 50; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(a + (u - 0.5) * 30, b - l * 0.7, a + (u - 0.5) * 70, b - l); ctx.stroke(); }
    for (let i = 0; i <= 20; i++) { const u = i / 20, a = -ew * 0.85 + u * ew * 1.7, b = Math.sin(u * Math.PI) * eh * 0.95; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(a + (u - 0.5) * 20, b + 26); ctx.stroke(); }
    // sweat drops
    if (o.sweat) for (let i = 0; i < 5; i++) { const ph = hash(i * 4.1), u = (t * 0.25 + ph) % 1, x = (hash(i * 9.3) - 0.5) * 900, y = -620 + u * 900; ctx.fillStyle = 'rgba(240,250,250,0.35)'; ellipse(ctx, x, y, 16, 22); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ellipse(ctx, x - 5, y - 7, 5, 6); ctx.fill(); }
    ctx.restore();
}
// macro skin (the bite): pores, fine hairs, sweat, warm light. o.welt = swelling at (wx, wy)
function skinMacro(ctx, t, o = {}) {
    const sk = skinOf({ skin: o.skin || '#d8a882' }, o.sick || 0);
    ctx.fillStyle = rg(ctx, W * 0.45, H * 0.4, 50, H * 0.9, [[0, col(shade(sk, 0.12))], [0.5, col(sk)], [1, col(shade(sk, -0.5))]]); ctx.fillRect(0, 0, W, H);
    const r = rngFrom(12);
    for (let i = 0; i < 900; i++) { const x = r() * W, y = r() * H; ctx.fillStyle = col(shade(sk, -0.2), 0.25 + r() * 0.3); ellipse(ctx, x, y, 2 + r() * 3, 1.5 + r() * 2.5); ctx.fill(); }
    ctx.strokeStyle = col(shade(sk, -0.35), 0.5); ctx.lineWidth = 1.2; for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * H; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 40, y - 10, x + 70 + r() * 40, y + 10); ctx.stroke(); }
    ctx.strokeStyle = col('#3a2414', 0.55); ctx.lineWidth = 2.2; for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H, l = 40 + r() * 50, a = -0.6 + r() * 0.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 - 6, x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke(); }
    if (o.welt) { const [wx, wy, k] = o.welt; ctx.fillStyle = rg(ctx, wx, wy, 2, 140 * k, [[0, col('#d85a4a', 0.55 * k)], [1, col('#d85a4a', 0)]]); ellipse(ctx, wx, wy, 140 * k, 120 * k); ctx.fill(); }
    for (let i = 0; i < 12; i++) { const x = r() * W, y = r() * H, s = 8 + r() * 16; ctx.fillStyle = 'rgba(240,245,240,0.28)'; ellipse(ctx, x, y, s, s * 1.1); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ellipse(ctx, x - s * 0.3, y - s * 0.35, s * 0.25, s * 0.3); ctx.fill(); }
}
