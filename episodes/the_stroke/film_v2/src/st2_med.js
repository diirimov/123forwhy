// ============================================================================
// THE STROKE V2 · immersive medical shots (full screen, told through motion): one large vessel crossing the frame
// with flowing red cells, platelets and plasma specks; brain cells in the tissue around it.
//   kind 'clot':  a clot lodges, cells pile up behind it, the lumen beyond goes grey, the cells beyond go dark.
//   kind 'bleed': a weak spot in the wall bulges with each heartbeat and gives way; blood escapes into the tissue as
//                 a soft cloud that pushes on the cells around it (stylised, no gore).
// Pure functions of t (seeded geometry). Uses stRBC, stClotBlob, stNeuron from st_med.js.
// ============================================================================
'use strict';
// the vessel's centre line: a gentle S from lower left to upper right (param s in 0..1), in world px
function st2VPt(s) { const x = lerp(-260, W + 260, s), y = lerp(1560, 520, s) + Math.sin(s * Math.PI * 1.6 + 0.4) * 150; return [x, y]; }
function st2VDir(s) { const a = st2VPt(Math.max(0, s - 0.005)), b = st2VPt(Math.min(1, s + 0.005)); return Math.atan2(b[1] - a[1], b[0] - a[0]); }
function st2VPath(ctx, s0 = 0, s1 = 1) { ctx.beginPath(); for (let k = 0; k <= 80; k++) { const p = st2VPt(lerp(s0, s1, k / 80)); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } }
// tissue cells around the vessel (seeded, kept clear of the lumen)
const ST2_TCELLS = (() => { const r = rngFrom(5151), out = [];
    for (let k = 0; k < 140 && out.length < 26; k++) { const x = r() * W, y = 80 + r() * (H - 160);
        let dmin = 1e9; for (let j = 0; j <= 60; j++) { const p = st2VPt(j / 60); dmin = Math.min(dmin, Math.hypot(p[0] - x, p[1] - y)); }
        if (dmin < 320 || out.some(n => Math.hypot(n.x - x, n.y - y) < 230)) continue;
        // which side of the vessel / how far along it (to know what a clot starves and what a bleed presses on)
        let best = 0, bd = 1e9; for (let j = 0; j <= 100; j++) { const p = st2VPt(j / 100), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = j / 100; } }
        out.push({ x, y, r: 24 + r() * 12, rot: r() * TAU, d: Array.from({ length: 5 + Math.floor(r() * 3) }, () => ({ a: r() * TAU, L: 90 + r() * 110, b: r() })), seed: 300 + k, s: best, dist: bd, rank: r() }); }
    return out; })();
// o: kind, tc (clot lodges / wall gives way), cs (where on the vessel), wv (lumen width)
function st2VesselScene(ctx, t, o) {
    const kind = o.kind, tc = o.tc, cs = o.cs ?? 0.55, wv = o.wv ?? 330, hb = heartP(t, 0.14);
    const after = clamp((t - tc) / 0.3), starve = kind === 'clot' ? clamp((t - tc) / 2.2) : 0, bleed = kind === 'bleed' ? clamp((t - tc) / 2.6) : 0;
    const [bx, by] = st2VPt(cs), ba = st2VDir(cs), nx = Math.sin(ba), ny = -Math.cos(ba);   // (nx, ny): the wall normal on the upper side
    // ------------------------------------------------ the blood cloud (bleed), behind the tissue cells' bright parts
    if (kind === 'bleed' && t > tc) {
        const r2 = rngFrom(12);
        for (let k = 0; k < 26; k++) { const a = Math.atan2(ny, nx) + (r2() - 0.5) * 2.2, d = (60 + r2() * 520) * easeOut(bleed, 1.6), rr = (80 + r2() * 160) * (0.35 + 0.65 * easeOut(bleed, 2));
            const px = bx + nx * wv * 0.5 + Math.cos(a) * d + Math.sin(t * 0.9 + k) * 8, py = by + ny * wv * 0.5 + Math.sin(a) * d + Math.cos(t * 0.8 + k) * 8;
            ctx.fillStyle = rg(ctx, px, py, 2, rr, [[0, `rgba(210,30,44,${0.75 * Math.min(1, bleed * 3)})`], [0.55, `rgba(160,14,30,${0.45 * Math.min(1, bleed * 3)})`], [1, 'rgba(110,6,18,0)']]); ellipse(ctx, px, py, rr, rr * 0.85); ctx.fill(); }
        // pressure rings travelling outward from the pool
        for (let k = 0; k < 3; k++) { const ph = (t * 0.7 + k / 3) % 1; ctx.strokeStyle = `rgba(255,150,130,${0.35 * (1 - ph) * bleed})`; ctx.lineWidth = 4; ellipse(ctx, bx + nx * (wv * 0.5 + 220 * bleed), by + ny * (wv * 0.5 + 220 * bleed), (160 + 380 * ph) * (0.4 + bleed), (120 + 300 * ph) * (0.4 + bleed)); ctx.stroke(); }
    }
    // ------------------------------------------------ tissue cells (healthy glow; starved: grey; pressed: pushed + dim)
    for (const n of ST2_TCELLS) {
        let dead = 0, dx = 0, dy = 0;
        if (kind === 'clot' && n.s > cs + 0.04) dead = easeInOut(clamp((t - tc - 0.4 - n.rank * 1.6) / 0.6), 2);
        if (kind === 'bleed') { const vx = n.x - (bx + nx * wv * 0.6), vy = n.y - (by + ny * wv * 0.6), d = Math.hypot(vx, vy), near = clamp(1 - d / 760) * (vx * nx + vy * ny > -100 ? 1 : 0.3);
            const push = near * easeOut(bleed, 2) * 90; dx = vx / (d || 1) * push; dy = vy / (d || 1) * push; dead = near * easeInOut(clamp((t - tc - 0.6 - n.rank) / 0.8), 2) * 0.85; }
        let g = 0.5 + 0.25 * Math.sin(t * 2 + n.seed);
        if (dead > 0 && dead < 1) { const fl = hash(n.seed * 3 + Math.floor(t / (BM.beat * 0.5))) < 0.5 ? 1 : 0; g = g * (1 - 0.7 * fl * dead) + 0.3 * fl * (1 - dead); }
        stNeuron(ctx, Object.assign({}, n, { x: n.x + dx, y: n.y + dy }), t, g * (1 - dead * 0.7), dead);
    }
    // ------------------------------------------------ the vessel: outer glow, wall, lumen shading (a tube), highlight
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const W0 = wv * (1 + 0.035 * hb);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,60,60,0.10)'; ctx.lineWidth = W0 * 1.9; st2VPath(ctx); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = '#3a0a14'; ctx.lineWidth = W0 + 70; st2VPath(ctx); ctx.stroke();
    ctx.strokeStyle = '#b8344a'; ctx.lineWidth = W0 + 56; st2VPath(ctx); ctx.stroke();
    ctx.strokeStyle = '#d65a6a'; ctx.lineWidth = W0 + 30; st2VPath(ctx); ctx.stroke();
    // lumen: dark at the walls, lighter in the middle (a cylinder)
    const lum = (c0, c1, c2) => { for (const [k, c] of [[1, c0], [0.8, c1], [0.5, c2]]) { ctx.strokeStyle = c; ctx.lineWidth = W0 * k; st2VPath(ctx); ctx.stroke(); } };
    lum('#7a1424', '#a8202e', '#c8323c');
    if (kind === 'clot' && starve > 0) {   // beyond the clot: no flow, the lumen drains to a cold grey-blue
        ctx.save(); ctx.globalAlpha = starve * 0.9; ctx.beginPath(); const p = st2VPt(cs); ctx.translate(p[0], p[1]); ctx.rotate(ba); ctx.rect(0, -2000, 4000, 4000); ctx.rotate(-ba); ctx.translate(-p[0], -p[1]); ctx.clip();
        lum('#2a3248', '#3a4560', '#4a5874'); ctx.restore(); }
    // wall texture: faint rings (the vessel's muscle layer)
    ctx.save(); st2VPath(ctx); ctx.lineWidth = W0 + 56; ctx.strokeStyle = 'rgba(0,0,0,0)'; ctx.restore();
    for (let k = 0; k < 46; k++) { const s = k / 46, p = st2VPt(s), a = st2VDir(s); ctx.strokeStyle = 'rgba(80,10,24,0.22)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(p[0], p[1], 10, W0 * 0.5 + 24, a, -Math.PI / 2, Math.PI / 2); ctx.stroke(); }
    // ------------------------------------------------ the flow: red cells (3 depth bands), platelets, specks
    const flowS = s => { // position -> effective param; cells upstream of a clot slow and pile up; beyond it they stop
        return s; };
    const N = 64;
    for (let band = 0; band < 3; band++) for (let k = 0; k < N / 3; k++) {
        const id = band * 100 + k, sp = 0.085 + 0.03 * hash(id * 1.7), ofs = hash(id * 3.1);
        let s = (t * sp + ofs) % 1;
        if (kind === 'clot' && t > tc - 0.1) {
            const s0 = ((tc - 0.1) * sp + ofs) % 1;            // where the cell was when the clot lodged
            if (s0 < cs) { const queue = cs - 0.012 - (hash(id * 5.3) * 0.11) * (1 - 0.4 * band);   // cells upstream pack against the clot
                const free = s0 + (t - tc + 0.1) * sp; s = Math.min(free, queue); if (free > queue) s = queue + Math.sin(t * 6 + id) * 0.002; }
            else s = s0 + (t - tc + 0.1) * sp * Math.exp(-(t - tc) * 1.6) * 0.6;   // beyond: they coast and stop
        }
        if (kind === 'bleed' && t > tc && hash(id * 7.7) < 0.45) {   // some cells leave through the tear
            const s0 = ((tc) * sp + ofs) % 1; if (s0 < cs && (s0 + (t - tc) * sp) > cs) { const out = clamp(((s0 + (t - tc) * sp) - cs) / 0.25), d = out * (260 + 300 * hash(id * 2.2)), sa = Math.atan2(ny, nx) + (hash(id * 9.1) - 0.5) * 1.4;
                stRBC(ctx, bx + nx * wv * 0.4 + Math.cos(sa) * d, by + ny * wv * 0.4 + Math.sin(sa) * d, 26 - 6 * band, id + t * 2, 0.9 * (1 - 0.6 * out)); continue; } }
        if (s < 0 || s > 1) continue;
        const p = st2VPt(s), a = st2VDir(s), lat = (hash(id * 4.4) - 0.5) * W0 * (0.7 - 0.12 * band), r = (30 - 7 * band) * (0.85 + 0.3 * hash(id));
        const grey = kind === 'clot' && s > cs ? starve : 0;
        stRBC(ctx, p[0] + Math.sin(a) * -lat, p[1] + Math.cos(a) * lat, r, a + Math.sin(t * 2.6 + id) * 0.9 + id, band === 2 ? 0.6 : 0.95, grey > 0 ? mix('#d8262e', '#6a5a7a', grey) : '#d8262e');
    }
    // platelets + plasma specks drifting with the flow
    for (let k = 0; k < 40; k++) { const sp = 0.11 + 0.04 * hash(k * 2.3); let s = (t * sp + hash(k * 8.8)) % 1; if (kind === 'clot' && s > cs && t > tc) continue;
        const p = st2VPt(s), a = st2VDir(s), lat = (hash(k * 5.5) - 0.5) * W0 * 0.8; ctx.fillStyle = 'rgba(255,220,180,0.55)'; ellipse(ctx, p[0] + Math.sin(a) * -lat, p[1] + Math.cos(a) * lat, 7, 4, a); ctx.fill(); }
    // the inner highlight on the near wall
    ctx.save(); ctx.translate(-nx * W0 * 0.28, -ny * W0 * 0.28); ctx.strokeStyle = 'rgba(255,200,200,0.16)'; ctx.lineWidth = W0 * 0.1; st2VPath(ctx); ctx.stroke(); ctx.restore();
    // ------------------------------------------------ the clot / the weak spot
    if (kind === 'clot') {
        const inU = easeOut(clamp((t - (tc - 1.2)) / 1.2), 3), s = lerp(cs - 0.22, cs, inU), [x, y] = st2VPt(s), a = st2VDir(s);
        if (t > tc - 1.2) { stClotBlob(ctx, x, y, W0 * 0.46 * (1 + 0.06 * hit(t, tc, 0.03, 0.2)), t, a); if (after > 0) glow(ctx, x, y, W0 * 1.4, '#ff3a3a', 0.25 * after * (0.6 + 0.4 * hb)); }
    } else {
        // the bulge: a thin-walled pouch on the upper wall that swells with each beat until it gives way at tc
        const pre = clamp((t - (tc - 3.2)) / 3.2), sw = pre * (0.75 + 0.25 * hb) * (t < tc ? 1 : 0), R = W0 * (0.26 + 0.24 * sw);
        const cx = bx + nx * (W0 * 0.5 + R * 0.55), cy = by + ny * (W0 * 0.5 + R * 0.55);
        if (t < tc) { // the pouch grows out of the wall: a wall-coloured neck first, then the thin dome
            ctx.fillStyle = '#b8344a'; ellipse(ctx, bx + nx * W0 * 0.5, by + ny * W0 * 0.5, R * 1.2, 40 + R * 0.35, ba); ctx.fill();
            ctx.fillStyle = '#3a0a14'; ellipse(ctx, cx, cy, R + 8, R * 0.9 + 8, ba); ctx.fill(); ctx.fillStyle = rg(ctx, cx - R * 0.2, cy - R * 0.2, 2, R * 1.2, [[0, '#ff8a8a'], [0.6, '#d8404c'], [1, '#8a1a2a']]); ellipse(ctx, cx, cy, R, R * 0.9, ba); ctx.fill();
            // the wall thins: lighter, veined
            ctx.strokeStyle = `rgba(255,210,210,${0.35 * sw})`; ctx.lineWidth = 2.5; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(cx, cy, R * (0.4 + 0.15 * k), ba - 2.2, ba - 0.6); ctx.stroke(); }
            if (sw > 0.6) glow(ctx, cx, cy, R * 2.2, '#ff5a5a', 0.3 * (sw - 0.6) * 2.5 * (0.5 + 0.5 * hb)); }
        else { // the torn pouch, collapsed; the jet of blood (strong at first, then a seep)
            const jet = Math.exp(-(t - tc) / 0.5);
            ctx.fillStyle = '#5a0e1a'; ellipse(ctx, cx, cy, W0 * 0.3, W0 * 0.18, ba); ctx.fill();
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, cx + nx * 80, cy + ny * 80, 400 * (0.5 + jet), '#ff2a2a', 0.45 * jet + 0.1); ctx.restore();
            for (let k = 0; k < 18; k++) { const u = ((t - tc) * 1.6 + k / 18) % 1, sa = Math.atan2(ny, nx) + (hash(k * 3.3) - 0.5) * (0.6 + u), d = u * (300 + 200 * hash(k)) * (0.3 + 0.7 * jet + 0.2);
                ctx.fillStyle = `rgba(220,30,44,${0.8 * (1 - u)})`; ellipse(ctx, cx + Math.cos(sa) * d, cy + Math.sin(sa) * d, 18 + 30 * u, 12 + 22 * u, sa); ctx.fill(); }
        }
    }
    return { bx, by, nx, ny };
}
// a big readable label at the top of a medical shot (Inter 800, white with a coloured keyword + a 1-line explanation)
function st2MedLabel(ctx, t, t0, title, sub, c) {
    const a = smooth(span(t, t0, t0 + 0.25)), pop = 1 + 0.06 * (1 - easeOut(span(t, t0, t0 + 0.3), 3));
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 250); ctx.scale(pop, pop); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.fillStyle = lg(ctx, 0, -110, 0, 130, [[0, 'rgba(0,0,0,0.55)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-W / 2, -160, W, 300);
    ctx.font = '800 76px Inter'; ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(title, 0, -20); ctx.fillStyle = c; ctx.fillText(title, 0, -20);
    ctx.font = '700 44px Inter'; ctx.lineWidth = 10; ctx.strokeText(sub, 0, 56); ctx.fillStyle = '#ffffff'; ctx.fillText(sub, 0, 56);
    ctx.restore();
}
// the clock that keeps running while help is on the way (top of the medical shots): 7:42 -> minutes pass
function st2Clock(ctx, t, a = 1) {
    if (a <= 0) return; const mins = 42 + Math.floor(clamp((t - 11.25) / 18.75) * 9), sec = ((t - 11.25) * 19) % 60;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(W - 150, 120);
    ctx.fillStyle = 'rgba(6,8,16,0.72)'; ctx.beginPath(); ctx.roundRect(-112, -48, 224, 96, 22); ctx.fill(); ctx.strokeStyle = 'rgba(255,90,80,0.7)'; ctx.lineWidth = 3; ctx.stroke();
    const blink = (Math.floor(t * 2) % 2) === 0; ctx.fillStyle = blink ? '#ff4a3a' : 'rgba(255,74,58,0.25)'; ellipse(ctx, -82, 0, 11, 11); ctx.fill(); if (blink) glow(ctx, -82, 0, 40, '#ff4a3a', 0.5);
    ctx.font = '800 54px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff'; ctx.fillText(`7:${String(mins).padStart(2, '0')}`, 14, 3);
    ctx.restore();
    void sec;
}
// ---------------------------------------------------------------- a clean, readable cartoon brain (left side view):
// smooth lobes with soft, broad folds (wavy offset contours of the outline), not thin scratches. o: zone, glow, rim, tint
function st2Brain(ctx, x, y, s, t, o = {}) {
    const base = o.tint || '#e0a8b4', hb = heartP(t, 0.14);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (o.glow) glow(ctx, 0, -40, 520, o.glowC || '#5aa8ff', 0.22 * o.glow * (1 + 0.3 * hb));
    // cerebellum + stem
    ctx.fillStyle = lg(ctx, 80, 100, 160, 100, [[0, shade(base, 0.3)], [0.5, base], [1, shade(base, 0.35)]]); ctx.beginPath(); ctx.moveTo(70, 120); ctx.quadraticCurveTo(110, 220, 96, 300); ctx.lineTo(150, 300); ctx.quadraticCurveTo(150, 200, 150, 120); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shadeA(base, 0.6, 0.9); ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = rg(ctx, 190, 130, 10, 140, [[0, tint(base, 0.15)], [1, shade(base, 0.3)]]); ellipse(ctx, 200, 150, 118, 76, 0.25); ctx.fill(); ctx.strokeStyle = shadeA(base, 0.6, 0.9); ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.ellipse(200, 150, 118, 76, 0.25, 0, TAU); ctx.clip(); ctx.strokeStyle = shadeA(base, 0.4, 0.45); ctx.lineWidth = 5; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(200, 110 + k * 20, 150, 34, 0.25, 0.2, Math.PI - 0.2); ctx.stroke(); } ctx.restore();
    // cerebrum
    ctx.fillStyle = rg(ctx, -80, -140, 20, 400, [[0, tint(base, 0.35)], [0.55, base], [1, shade(base, 0.3)]]); stBrainPath(ctx); ctx.fill();
    ctx.save(); stBrainPath(ctx); ctx.clip();
    // folds: wavy contours inside the outline; each one a soft shadow groove with a light ridge above it
    const C = ST_BRAIN_OUT, cx = 0, cy = -50;
    for (let k = 1; k <= 5; k++) { const f = 1 - k * 0.16, pts = [];
        for (let i = 0; i < 72; i++) { const u = i / 72, j = u * C.length, a0 = C[Math.floor(j) % C.length], a1 = C[(Math.floor(j) + 1) % C.length], fr = j - Math.floor(j);
            const px = lerp(a0[0], a1[0], fr), py = lerp(a0[1], a1[1], fr), ang = Math.atan2(py - cy, px - cx), w = 1 + 0.07 * Math.sin(u * TAU * (9 + k) + k * 1.7) + 0.04 * Math.sin(u * TAU * 23 + k);
            pts.push([cx + (px - cx) * f * w, cy + (py - cy) * f * w]); void ang; }
        ctx.strokeStyle = shadeA(base, 0.35, 0.5); ctx.lineWidth = 9; smoothPath(ctx, pts, true, 0.5); ctx.stroke();
        ctx.save(); ctx.translate(-3, -6); ctx.strokeStyle = tintA(base, 0.45, 0.45); ctx.lineWidth = 6; smoothPath(ctx, pts, true, 0.5); ctx.stroke(); ctx.restore(); }
    // the two big landmarks: the lateral fissure and the central sulcus (broad and soft)
    ctx.strokeStyle = shadeA(base, 0.5, 0.75); ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-200, 60); ctx.bezierCurveTo(-120, 30, -10, 40, 60, -10); ctx.quadraticCurveTo(110, -40, 150, -20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(40, -262); ctx.bezierCurveTo(10, -200, 50, -140, 10, -90); ctx.quadraticCurveTo(-10, -60, -20, -30); ctx.stroke();
    if (o.zone) { const z = o.zone; ctx.fillStyle = rg(ctx, z.x, z.y, 2, z.r, [[0, col(z.c || '#5a6a8a', 0.8 * z.k)], [1, col(z.c || '#5a6a8a', 0)]]); ellipse(ctx, z.x, z.y, z.r, z.r * 0.8); ctx.fill(); }
    ctx.fillStyle = lg(ctx, 0, -260, 0, 160, [[0, 'rgba(255,255,255,0.2)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.22)']]); ctx.fillRect(-340, -300, 680, 480);
    ctx.restore();
    ctx.strokeStyle = shadeA(base, 0.7); ctx.lineWidth = 6; stBrainPath(ctx); ctx.stroke();
    if (o.rim) { ctx.strokeStyle = col(o.rim, 0.5 + 0.3 * hb); ctx.lineWidth = 7; stBrainPath(ctx); ctx.stroke(); }
    ctx.restore();
}
