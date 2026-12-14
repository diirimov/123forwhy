// ============================================================================
// KURU V2 film · inside the body. A medical-illustration look in the dark: a translucent head with the brain,
// the cerebellum (where kuru does its worst damage), Purkinje neurons with their great fan-shaped dendritic trees,
// the prion protein PrP: healthy = compact, mostly helical ribbon; misfolded = flat, stacked beta-sheet arrows that
// template the next molecule (a chain reaction), fibrils, star-shaped kuru plaques, and the spongiform holes.
// Nothing here may look like a germ: no cell walls, no tails that swim, no virus capsids.
// ============================================================================
'use strict';
// ---------------------------------------------------------------- tissue background
const MPAL = { deep: '#05040c', mid: '#1a0f2a', tissue: '#3a1a40', glia: '#6a3a70', teal: '#5ad8d0', tealD: '#0c4a5a', red: '#ff3a24', redD: '#5a0806', amber: '#ffb050' };
function tissueBg(ctx, t, o = {}) {
    const k = o.k ?? 1, red = clamp(o.red || 0), cam = o.cam || { x: 0, y: 0, z: 1, r: 0 };
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = rg(ctx, W * 0.5, H * 0.45, 40, H * 0.85, [[0, col(mix(MPAL.mid, '#2a0810', red))], [0.6, col(mix('#0c0818', '#120306', red))], [1, MPAL.deep]]); ctx.fillRect(0, 0, W, H);
    ctx.restore();
    // three depths of out-of-focus cells / nuclei (glia, neuropil), drifting
    [[0.25, 6, 26, 0.18], [0.55, 3, 40, 0.24], [0.9, 1, 22, 0.3]].forEach(([d, blur, n, a], li) => {
        soft(ctx, 'tis' + li, blur, x => {
            layer(x, cam, d, () => {
                const r = rngFrom(71 + li * 13);
                for (let i = 0; i < n; i++) {
                    const px = -300 + r() * 1700 + Math.sin(t * 0.2 + i) * 30, py = -300 + r() * 2500 + Math.cos(t * 0.17 + i) * 30, s = (30 + r() * 90) * (0.6 + d);
                    const c = mix(r() < 0.5 ? MPAL.glia : MPAL.tissue, '#5a1418', red * 0.7);
                    x.fillStyle = rg(x, px, py, 2, s, [[0, col(c, a * k)], [0.7, col(c, a * 0.5 * k)], [1, col(c, 0)]]); ellipse(x, px, py, s, s * (0.7 + r() * 0.4), r() * 3); x.fill();
                    if (r() < 0.6) { x.fillStyle = col(mix('#9a6ab0', '#c04030', red), a * 0.8 * k); ellipse(x, px + s * 0.1, py, s * 0.28, s * 0.22, r() * 3); x.fill(); }
                }
                // fibres of the neuropil
                x.strokeStyle = col(mix('#6a4a90', '#8a2a20', red), 0.16 * k); x.lineWidth = 3 * (0.5 + d);
                for (let i = 0; i < 26; i++) { const x0 = -300 + r() * 1700, y0 = -300 + r() * 2500, a_ = r() * TAU, L_ = 200 + r() * 500; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(x0 + Math.cos(a_ + 0.6) * L_ * 0.5, y0 + Math.sin(a_ + 0.6) * L_ * 0.5, x0 + Math.cos(a_) * L_, y0 + Math.sin(a_) * L_); x.stroke(); }
            });
        });
    });
    // floating particles (free proteins, ions) in the light
    const r = rngFrom(5); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (o.motes ?? 80); i++) { const px = ((r() * W + t * (8 + r() * 14) * (r() < 0.5 ? 1 : -1)) % W + W) % W, py = ((r() * H - t * (6 + r() * 10)) % H + H) % H, s = 1 + r() * 2.5, a = 0.25 + 0.4 * r();
        ctx.fillStyle = col(r() < red ? MPAL.red : MPAL.teal, a * k); ellipse(ctx, px, py, s, s); ctx.fill(); }
    ctx.restore();
}
// ---------------------------------------------------------------- Purkinje neuron (cached dendritic tree)
const _PK = {};
function purkinjeTree(seed) {
    if (_PK[seed]) return _PK[seed];
    const r = rngFrom(seed * 97 + 3), segs = [];
    // primary dendrite rises from the soma and branches into a flat fan (espalier)
    const grow = (x, y, a, len, w, depth, d0) => {
        if (depth > 7 || len < 10) return;
        const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len;
        segs.push([x, y, x1, y1, w, d0]);
        const nb = depth < 2 ? 2 : (r() < 0.75 ? 2 : 3);
        for (let i = 0; i < nb; i++) { const da = (i - (nb - 1) / 2) * (0.5 + r() * 0.35) + (r() - 0.5) * 0.25; const na = a + da; const clampA = Math.max(-Math.PI + 0.25, Math.min(-0.25, na)); grow(x1, y1, clampA * 0.85 + a * 0.15, len * (0.72 + r() * 0.12), w * 0.72, depth + 1, d0 + len); }
    };
    grow(0, -40, -Math.PI / 2, 120, 16, 0, 0);
    // spines: tiny dots along the thin branches
    const spines = []; segs.forEach(([x0, y0, x1, y1, w]) => { if (w > 5) return; for (let k = 0; k < 4; k++) { const u = r(); spines.push([lerp(x0, x1, u) + (r() - 0.5) * 8, lerp(y0, y1, u) + (r() - 0.5) * 8]); } });
    // render sprites: lit tree and dead tree
    const mk = (cA, cB, glowC) => { const c = mkCanvas(1000, 1000), x = c.getContext('2d'); x.translate(500, 860); x.lineCap = 'round';
        x.globalCompositeOperation = 'lighter'; segs.forEach(([x0, y0, x1, y1, w]) => { x.strokeStyle = col(glowC, 0.08); x.lineWidth = w * 4 + 6; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); });
        x.globalCompositeOperation = 'source-over';
        segs.forEach(([x0, y0, x1, y1, w]) => { x.strokeStyle = cB; x.lineWidth = w + 2; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); });
        segs.forEach(([x0, y0, x1, y1, w]) => { x.strokeStyle = cA; x.lineWidth = Math.max(1.2, w * 0.55); x.beginPath(); x.moveTo(x0 - w * 0.15, y0); x.lineTo(x1 - w * 0.15, y1); x.stroke(); });
        x.fillStyle = cA; spines.forEach(([sx, sy]) => { ellipse(x, sx, sy, 2.2, 2.2); x.fill(); });
        return c; };
    return _PK[seed] = { segs, live: mk('#c8f0ff', '#2a6a9a', '#6ab8ff'), dead: mk('#7a2a22', '#2a0806', '#ff3a1a') };
}
// x,y = soma; s scale; o.decay 0..1 (branches lost, colour to dead), o.fire pulse 0..1 (a burst of activity)
function purkinje(ctx, x, y, s, t, o = {}) {
    const P = purkinjeTree(o.seed ?? 1), dec = clamp(o.decay || 0), fire = o.fire || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    // tree: live sprite fades out, dead fades in; decay also eats the top of the tree (retraction)
    ctx.save();
    ctx.globalAlpha = (1 - dec * 0.85) * (0.85 + 0.15 * fire); ctx.drawImage(P.live, -500, -860);
    if (dec > 0) { ctx.globalAlpha = dec; ctx.drawImage(P.dead, -500, -860); }
    ctx.restore();
    // firing: bright pulses run from the soma up the branches
    if (fire > 0.02 && dec < 0.9) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const n = P.segs.length;
        for (let i = 0; i < n; i += 3) { const [x0, y0, x1, y1, w, d0] = P.segs[i], front = (1 - fire) * 900; const u = clamp((front - d0) / 60); if (u <= 0 || u >= 1) continue;
            glow(ctx, lerp(x0, x1, u), lerp(y0, y1, u), 18 + w * 2, '#bfe8ff', 0.6 * fire * (1 - dec)); }
        ctx.restore(); }
    // soma: pear-shaped, nucleus, axon going down
    const sg = rg(ctx, -14, -10, 2, 60, dec > 0.5 ? [[0, '#a03a2a'], [0.6, '#4a0e0a'], [1, '#140303']] : [[0, '#f0fbff'], [0.45, '#6ab0e0'], [1, '#12305a']]);
    ctx.strokeStyle = dec > 0.5 ? '#4a100a' : '#2a6a9a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(10, 150, -20, 260, 8, 420); ctx.stroke();
    ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(0, -70); ctx.bezierCurveTo(40, -40, 52, 20, 0, 38); ctx.bezierCurveTo(-52, 20, -40, -40, 0, -70); ctx.fill();
    ctx.fillStyle = dec > 0.5 ? '#200404' : 'rgba(20,40,80,0.6)'; ellipse(ctx, 0, 0, 16, 14); ctx.fill();
    glow(ctx, 0, -10, 140, dec > 0.5 ? '#ff3a1a' : '#6ab8ff', (0.25 + 0.5 * fire) * (dec > 0.5 ? 0.6 : 1));
    ctx.restore();
}
// ---------------------------------------------------------------- the prion protein
// backbone in two states with the same number of points: a = folded (helices), b = misfolded (pleated sheet)
const PRP_N = 72;
const PRP_A = (() => { const P = [];
    for (let i = 0; i <= PRP_N; i++) { const u = i / PRP_N; let x, y, z = 0;
        if (u < 0.22) { const v = u / 0.22; x = -230 + v * 120 + Math.sin(v * 9) * 18; y = -150 + v * 80 + Math.cos(v * 7) * 22; }        // flexible tail (unstructured)
        else if (u < 0.36) { const v = (u - 0.22) / 0.14; x = -110 + v * 140; const ph = v * TAU * 2.2; y = -60 + Math.sin(ph) * 20; z = Math.cos(ph); }   // helix 1 (short)
        else if (u < 0.44) { const v = (u - 0.36) / 0.08; x = 30 + Math.sin(v * Math.PI) * 50; y = -60 + v * 60; }                    // loop
        else if (u < 0.66) { const v = (u - 0.44) / 0.22; x = 60 - v * 190; const ph = v * TAU * 3.4; y = 10 + v * 30 + Math.sin(ph) * 22; z = Math.cos(ph); }   // helix 2
        else if (u < 0.72) { const v = (u - 0.66) / 0.06; x = -130 - Math.sin(v * Math.PI) * 40; y = 40 + v * 50; }                  // loop
        else { const v = (u - 0.72) / 0.28; x = -120 + v * 230; const ph = v * TAU * 4.2; y = 100 + v * 10 + Math.sin(ph) * 22; z = Math.cos(ph); }   // helix 3 (long)
        P.push([x, y, z]); }
    return P; })();
const PRP_B = (() => { const P = [];
    // the tail stays floppy; the rest becomes four antiparallel strands, pleated (zig-zag in depth)
    for (let i = 0; i <= PRP_N; i++) { const u = i / PRP_N; let x, y, z = 0;
        if (u < 0.22) { const v = u / 0.22; x = -230 + v * 110 + Math.sin(v * 9) * 18; y = -170 + v * 60 + Math.cos(v * 7) * 20; }
        else { const v = (u - 0.22) / 0.78, s = Math.min(3, Math.floor(v * 4)), w = v * 4 - s, dir = s % 2 ? -1 : 1;
            const turn = w > 0.86; x = -100 + s * 62 + (turn ? (w - 0.86) / 0.14 * 62 * 0.5 : 0); y = dir > 0 ? lerp(-130, 150, Math.min(1, w / 0.86)) : lerp(150, -130, Math.min(1, w / 0.86));
            if (turn) y = dir > 0 ? 150 + Math.sin((w - 0.86) / 0.14 * Math.PI) * 26 : -130 - Math.sin((w - 0.86) / 0.14 * Math.PI) * 26;
            z = ((Math.floor(w * 12) % 2) ? 1 : -1) * 0.6; }
        P.push([x, y, z]); }
    return P; })();
// m: 0 healthy .. 1 misfolded; glowK: brightness; o.fresh (0..1) a flash just after converting
function prp(ctx, x, y, s, rot, m, t, seed = 1, o = {}) {
    m = clamp(m); const mm = smoother(m);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot + Math.sin(t * 0.7 + seed) * 0.08 * (1 - mm)); ctx.scale(s, s);
    const wob = (1 - mm) * 1;
    const pts = PRP_A.map((a, i) => { const b = PRP_B[i]; return [lerp(a[0], b[0], mm) + Math.sin(t * 2 + i * 0.3 + seed) * 3 * wob, lerp(a[1], b[1], mm) + Math.cos(t * 1.7 + i * 0.25 + seed) * 3 * wob, lerp(a[2], b[2], mm)]; });
    const cA = mm < 0.5 ? mix(MPAL.teal, '#d070ff', mm * 2) : mix('#d070ff', MPAL.red, mm * 2 - 1), cHi = mix('#e8fffa', '#ffd8a0', mm), cLo = mix(MPAL.tealD, MPAL.redD, mm);
    glow(ctx, 0, 0, 300, mm > 0.5 ? '#ff2a10' : '#30c0c0', (0.22 + 0.5 * (o.fresh || 0)) * (o.glowK ?? 1), 'lighter');
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // ribbon in two depth halves (back, then front); each half: dark edge pass, then the lit body pass (one continuous ribbon, no beads)
    for (const front of [false, true]) {
        const ids = []; for (let i = 0; i < PRP_N; i++) { const z = (pts[i][2] + pts[i + 1][2]) / 2; if ((z >= 0) === front) ids.push(i); }
        for (const pass of [0, 1]) for (const i of ids) {
            const a = pts[i], b = pts[i + 1], u = i / PRP_N, tail = u < 0.22, z = (a[2] + b[2]) / 2, f = 0.5 + 0.5 * z;
            const wd = tail ? 5 : lerp(10 + 18 * f, 24, mm * 0.6);
            ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
            if (!pass) { ctx.strokeStyle = col(cLo); ctx.lineWidth = wd + 6; } else { ctx.strokeStyle = col(mix(cA, cHi, 0.1 + 0.5 * f)); ctx.lineWidth = wd; }
            ctx.stroke();
        }
    }
    // arrowheads on the strands once misfolded (the hallmark of a beta sheet)
    if (mm > 0.55) { ctx.fillStyle = col(cA, (mm - 0.55) / 0.45); for (let s_ = 0; s_ < 4; s_++) { const iEnd = Math.round(PRP_N * (0.22 + 0.78 * (s_ + 0.84) / 4)), e = pts[iEnd], d = pts[iEnd - 2], a_ = Math.atan2(e[1] - d[1], e[0] - d[0]);
        ctx.beginPath(); ctx.moveTo(e[0] + Math.cos(a_) * 30, e[1] + Math.sin(a_) * 30); ctx.lineTo(e[0] + Math.cos(a_ + 2.3) * 26, e[1] + Math.sin(a_ + 2.3) * 26); ctx.lineTo(e[0] + Math.cos(a_ - 2.3) * 26, e[1] + Math.sin(a_ - 2.3) * 26); ctx.closePath(); ctx.fill(); } }
    ctx.restore();
}
// an amyloid fibril: misfolded units stacked along an axis (each a short pleated bar), slowly twisting
function fibril(ctx, x0, y0, x1, y1, t, o = {}) {
    const L_ = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), n = Math.max(2, Math.floor(L_ / (o.pitch ?? 16))), w = o.w ?? 26, grow = o.grow ?? 1;
    ctx.save(); ctx.translate(x0, y0); ctx.rotate(a); ctx.lineCap = 'round';
    glow(ctx, L_ / 2 * grow, 0, L_ * 0.6 + 40, '#ff3a1a', 0.18 * (o.glowK ?? 1), 'lighter');
    for (let i = 0; i < n * grow; i++) { const xx = i * L_ / n, tw = Math.cos(i * 0.35 + t * (o.spin ?? 0.6)), hw = w * (0.35 + 0.65 * Math.abs(tw));
        ctx.strokeStyle = col(mix(MPAL.redD, '#ff7a40', 0.5 + 0.5 * tw)); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(xx, -hw); ctx.lineTo(xx + 4, hw); ctx.stroke(); }
    ctx.restore();
}
// kuru plaque: a dense core with fibrils radiating like a star, a dark halo of damaged tissue; k = growth 0..1
function plaque(ctx, x, y, s, t, k = 1, seed = 1) {
    if (k <= 0.01) return; const r = rngFrom(seed * 7 + 1), n = 26;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = rg(ctx, 0, 0, 10, 260 * k, [[0, 'rgba(0,0,0,0.6)'], [1, 'rgba(0,0,0,0)']]); ellipse(ctx, 0, 0, 260 * k, 260 * k); ctx.fill();
    for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * 0.2, L_ = (110 + r() * 90) * easeOut(k, 2); fibril(ctx, Math.cos(a) * 20, Math.sin(a) * 20, Math.cos(a) * L_, Math.sin(a) * L_, t + i, { w: 14, pitch: 12, glowK: 0.4, spin: 0.3 }); }
    ctx.fillStyle = rg(ctx, -10, -10, 4, 70, [[0, '#ffd0a0'], [0.4, '#ff4a20'], [1, '#3a0404']]); ellipse(ctx, 0, 0, 60 * easeOut(k, 2), 56 * easeOut(k, 2)); ctx.fill();
    glow(ctx, 0, 0, 300 * k, '#ff3a10', 0.45 * k, 'lighter');
    ctx.restore();
}
// spongiform vacuole: a clear round hole torn in the tissue; k = 0..1 opening, pop = flash on opening
function vacuole(ctx, x, y, r0, k, t, seed = 1, pop = 0) {
    if (k <= 0.01) return; const r = rngFrom(seed), rr = r0 * easeOut(k, 3);
    ctx.save(); ctx.translate(x, y);
    // torn fibre edge
    ctx.strokeStyle = 'rgba(120,40,70,0.55)'; ctx.lineWidth = 2; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + r() * 0.2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * rr * 0.95, Math.sin(a) * rr * 0.95); ctx.lineTo(Math.cos(a + 0.1) * rr * (1.15 + r() * 0.2), Math.sin(a + 0.1) * rr * (1.15 + r() * 0.2)); ctx.stroke(); }
    const sh = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; sh.push([Math.cos(a) * rr * (0.92 + r() * 0.14), Math.sin(a) * rr * (0.92 + r() * 0.14)]); }
    smoothPath(ctx, sh, true); ctx.fillStyle = rg(ctx, -rr * 0.2, -rr * 0.2, 2, rr, [[0, '#000000'], [0.8, '#050106'], [1, '#2a0a1a']]); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = `rgba(255,110,140,${0.5 * k})`; ctx.stroke();
    if (pop > 0) glow(ctx, 0, 0, rr * 2.6, '#ff5a7a', 0.6 * pop, 'lighter');
    ctx.restore();
}
// ---------------------------------------------------------------- the head and brain (x-ray profile)
// profile facing left; brain coordinates as in brainView (cerebellum at about (230,150)). jaw 0..1 opens the mouth
function headProfile(ctx, jaw = 0) {
    ctx.beginPath();
    ctx.moveTo(380, 240);
    ctx.bezierCurveTo(470, 60, 450, -260, 230, -380);       // back of the skull
    ctx.bezierCurveTo(60, -460, -260, -430, -380, -240);    // crown and forehead
    ctx.bezierCurveTo(-430, -150, -420, -40, -440, 10);     // brow
    ctx.bezierCurveTo(-470, 60, -520, 120, -500, 160);      // nose
    ctx.bezierCurveTo(-480, 190, -440, 190, -440, 210);
    ctx.bezierCurveTo(-455, 240, -450, 262, -430, 270);     // upper lip
    ctx.lineTo(-430 + 10 * jaw, 285 + 50 * jaw);                // mouth
    ctx.bezierCurveTo(-445 + 12 * jaw, 300 + 70 * jaw, -430 + 14 * jaw, 330 + 80 * jaw, -400 + 16 * jaw, 360 + 85 * jaw);   // chin
    ctx.bezierCurveTo(-330 + 10 * jaw, 400 + 60 * jaw, -200, 420, -120, 470);   // jaw line to neck
    ctx.lineTo(-60, 900); ctx.lineTo(360, 900);
    ctx.bezierCurveTo(330, 600, 330, 400, 380, 240);
    ctx.closePath();
}
// o.xray 0..1 (skin turns translucent, skull and brain appear), o.jaw, o.decay, o.focus 0..1 glow on the cerebellum
function xrayHead(ctx, x, y, s, t, o = {}) {
    const X = clamp(o.xray ?? 1), jaw = o.jaw || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // skin: dark warm silhouette rim-lit, fading to translucent blue
    headProfile(ctx, jaw); ctx.fillStyle = lg(ctx, -500, 0, 450, 0, [[0, col(mix('#3a2418', '#0e2238', X))], [0.5, col(mix('#2a1810', '#0a1426', X), 1 - X * 0.3)], [1, col(mix('#1a0e08', '#060c18', X))]]); ctx.fill();
    ctx.save(); headProfile(ctx, jaw); ctx.clip();
    // short curly hair over the crown (fades as the x-ray takes over)
    { const r = rngFrom(4); ctx.fillStyle = col('#0c0806', 0.95 * (1 - X * 0.7)); for (let i = 0; i < 520; i++) { const a = Math.PI * (0.95 + r() * 1.3), rr = 400 + r() * 90; const px = -10 + Math.cos(a) * rr * 1.02, py = -90 + Math.sin(a) * rr * 0.86; if (py > -40 && px < -200) continue; ellipse(ctx, px, py, 10 + r() * 8, 9 + r() * 6); ctx.fill(); } }
    // skull (bone): thin glowing contour inside the skin
    ctx.globalAlpha = X; ctx.strokeStyle = 'rgba(200,230,255,0.45)'; ctx.lineWidth = 18; ctx.beginPath(); ctx.ellipse(-10, -90, 380, 300, 0.05, Math.PI * 0.85, Math.PI * 2.25); ctx.stroke();
    ctx.strokeStyle = 'rgba(200,230,255,0.18)'; ctx.lineWidth = 40; ctx.stroke();
    ctx.fillStyle = 'rgba(200,230,255,0.12)'; ellipse(ctx, -300, 40, 70, 46); ctx.fill();   // orbit
    ctx.strokeStyle = 'rgba(200,230,255,0.3)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-350, 280 + 60 * jaw); ctx.quadraticCurveTo(-200, 360 + 40 * jaw, 80, 250); ctx.stroke();   // mandible
    ctx.globalAlpha = 1;
    // the brain
    ctx.save(); ctx.globalAlpha = X; ctx.translate(-20, -70); ctx.scale(0.96, 0.96);
    brainView(ctx, 0, 0, 1, t, { decay: o.decay || 0, glow: 0.8, red: o.red ?? 0 });
    if (o.focus) { glow(ctx, 230, 150, 260, '#ff4a2a', 0.6 * o.focus, 'lighter'); ctx.strokeStyle = `rgba(255,150,110,${0.8 * o.focus})`; ctx.lineWidth = 6; ctx.setLineDash([16, 12]); ctx.lineDashOffset = -t * 60; ctx.beginPath(); ctx.ellipse(230, 150, 140, 96, -0.25, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
    ctx.restore();
    // rim light along the face profile
    ctx.save(); ctx.globalCompositeOperation = 'screen'; headProfile(ctx, jaw); ctx.lineWidth = 10; ctx.strokeStyle = col(mix('#ffb070', '#8ad0ff', X), 0.55); ctx.stroke(); ctx.lineWidth = 34; ctx.strokeStyle = col(mix('#ffb070', '#8ad0ff', X), 0.1); ctx.stroke(); ctx.restore();
    ctx.restore();
}
