// ============================================================================
// HYDROPHOBIA — the world: Bali at dusk and night. Skies, Mount Agung, palms, temples (meru towers, the split
// gate candi bentar), thatched bale pavilions, brick walls, penjor poles, rice terraces, the sea, outrigger boats.
// The world dances: palms, penjor and lamps respond to kicks, the wind to the bass, fog to the gongs.
// ============================================================================
'use strict';
// ---------------------------------------------------------------- textures (made once)
const HPT = {};
function hpTex(name) {
    if (HPT[name]) return HPT[name];
    let c;
    if (name === 'gedeg') {                       // woven bamboo wall (twill)
        c = mkCanvas(64, 64); const x = c.getContext('2d');
        x.fillStyle = '#8a6a40'; x.fillRect(0, 0, 64, 64);
        for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
            const h = ((i + j) % 4) < 2;
            x.fillStyle = h ? '#b08a56' : '#9a7646'; x.fillRect(i * 8 + (h ? 0 : 1), j * 8 + (h ? 1 : 0), h ? 8 : 6, h ? 6 : 8);
            x.fillStyle = 'rgba(40,24,10,0.35)'; x.fillRect(i * 8, j * 8 + (h ? 7 : 0), 8, 1);
        }
    } else if (name === 'brick') {                // Balinese red brick with paras stone bands
        c = mkCanvas(96, 48); const x = c.getContext('2d');
        x.fillStyle = '#5a2a1c'; x.fillRect(0, 0, 96, 48);
        const r = rngFrom(5);
        for (let row = 0; row < 4; row++) for (let k = -1; k < 4; k++) {
            const bx = k * 32 + (row % 2) * 16, by = row * 12; x.fillStyle = col(mix('#a4523a', '#7a3a26', r()));
            x.fillRect(bx + 1, by + 1, 30, 10);
            x.fillStyle = 'rgba(255,200,160,0.12)'; x.fillRect(bx + 1, by + 1, 30, 2);
        }
    } else if (name === 'thatch') {               // alang-alang grass thatch
        c = mkCanvas(80, 80); const x = c.getContext('2d'); const r = rngFrom(11);
        x.fillStyle = '#5a4422'; x.fillRect(0, 0, 80, 80);
        x.lineCap = 'round';
        for (let i = 0; i < 260; i++) { const px = r() * 80, py = r() * 80; x.strokeStyle = col(mix('#9a7a44', '#3a2a14', r()), 0.8); x.lineWidth = 1 + r(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 4, py + 14 + r() * 10); x.stroke(); }
    } else if (name === 'batik') {                // a brown/indigo batik for sarongs and sheets
        c = mkCanvas(60, 60); const x = c.getContext('2d');
        x.fillStyle = '#4a2c1a'; x.fillRect(0, 0, 60, 60);
        x.strokeStyle = '#c8a060'; x.lineWidth = 2;
        for (const [px, py] of [[15, 15], [45, 45], [45, 15], [15, 45]]) { x.beginPath(); x.arc(px, py, 9, 0, TAU); x.stroke(); x.beginPath(); x.arc(px, py, 3, 0, TAU); x.stroke(); }
        x.strokeStyle = '#2a1a3a'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 30); x.lineTo(30, 0); x.lineTo(60, 30); x.lineTo(30, 60); x.closePath(); x.stroke();
    } else if (name === 'tile') {                 // hospital floor tiles
        c = mkCanvas(64, 64); const x = c.getContext('2d');
        x.fillStyle = '#b8c0b4'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#a8b0a6'; x.fillRect(0, 0, 32, 32); x.fillRect(32, 32, 32, 32);
        x.strokeStyle = 'rgba(60,70,60,0.35)'; x.lineWidth = 2; x.strokeRect(0, 0, 32, 32); x.strokeRect(32, 32, 32, 32);
    }
    return HPT[name] = c;
}
function hpPat(ctx, name, scale = 1, ox = 0, oy = 0) {
    const p = ctx.createPattern(hpTex(name), 'repeat');
    if (p.setTransform) p.setTransform(new DOMMatrix().translate(ox, oy).scale(scale, scale));
    return p;
}
// ---------------------------------------------------------------- music-driven wind (beats push the leaves)
function hpWind(t, k = 1) { return (0.5 * fbm(t * 0.4, 3) + 0.35 * decayFrom('kick', t, 0.22) + 0.3 * decayFrom('crash', t, 0.6) + 0.2 * E('bass', t)) * k; }

// ---------------------------------------------------------------- skies
const SKY = {
    dusk: [[0, '#1a1236'], [0.35, '#4a2050'], [0.62, '#b0485a'], [0.8, '#f08a4a'], [1, '#ffc070']],
    dusk2: [[0, '#120c2a'], [0.45, '#3a1a48'], [0.75, '#8a3050'], [1, '#d86a48']],
    night: [[0, '#04060f'], [0.5, '#0b1430'], [1, '#1c2a50']],
    day: [[0, '#5a86b0'], [0.6, '#a8c4cc'], [1, '#f0e0c0']],
    dawn: [[0, '#2a3460'], [0.5, '#7a7a9a'], [0.8, '#e0a090'], [1, '#ffd8a8']],
    storm: [[0, '#06080c'], [0.5, '#141c24'], [1, '#26303a']],
};
function hpSky(ctx, t, tod, o = {}) {
    const y0 = o.y0 ?? -200, y1 = o.y1 ?? 1300;
    ctx.fillStyle = vgr(ctx, y0, y1, SKY[tod] || SKY.dusk); ctx.fillRect(-600, y0 - 600, W + 1200, y1 - y0 + 1400);
    if (tod === 'night' || tod === 'storm' || tod === 'dusk2') stars(ctx, t, tod === 'dusk2' ? 0.4 : tod === 'storm' ? 0.1 : 0.9, 7, 220, [-300, y0, W + 600, (y1 - y0) * 0.7]);
    if (o.sun) {                                   // low sun with glow
        const [sx, sy, sr] = o.sun; glow(ctx, sx, sy, sr * 9, '#ff9a50', 0.5); glow(ctx, sx, sy, sr * 3.2, '#ffd890', 0.7);
        ctx.fillStyle = rg(ctx, sx, sy, 0, sr, [[0, '#fff6d8'], [0.8, '#ffd27a'], [1, '#ffb050']]); ellipse(ctx, sx, sy, sr, sr); ctx.fill();
    }
    if (o.moon) {
        const [mx, my, mr] = o.moon; glow(ctx, mx, my, mr * 7, '#9ab0ff', 0.4);
        ctx.fillStyle = rg(ctx, mx - mr * 0.3, my - mr * 0.3, 0, mr, [[0, '#fbfaf0'], [1, '#c8cce0']]); ellipse(ctx, mx, my, mr, mr); ctx.fill();
        ctx.fillStyle = 'rgba(120,130,160,0.25)'; [[0.3, -0.2, 0.22], [-0.25, 0.25, 0.15], [0.1, 0.4, 0.12]].forEach(([a, b, c]) => { ellipse(ctx, mx + a * mr, my + b * mr, c * mr, c * mr); ctx.fill(); });
    }
    // clouds: soft banks drifting, lit from below (dusk) or rim-lit by the moon
    const r = rngFrom(o.seed ?? 4), nc = o.clouds ?? 7;
    for (let i = 0; i < nc; i++) {
        const cy = y0 + 80 + r() * (y1 - y0) * 0.55, cw = 260 + r() * 420, ch = 40 + r() * 60, sp = 6 + r() * 10;
        const cx = ((r() * 1800 + t * sp) % 2000) - 460;
        const lit = tod === 'dusk' || tod === 'dusk2' ? col(mix('#ff9060', '#5a2a50', (cy - y0) / (y1 - y0) < 0.4 ? 0.7 : 0.1)) : tod === 'day' ? '#f4f0ea' : tod === 'dawn' ? '#f0b8a0' : '#2a3456';
        const dark = tod === 'day' ? '#b8c4cc' : tod === 'night' ? '#0c1228' : tod === 'storm' ? '#0c1016' : '#2a1838';
        hpCloud(ctx, cx, cy, cw, ch, dark, lit, r() * 100, o.cloudA ?? 0.9);
    }
}
function hpCloud(ctx, x, y, w, h, dark, lit, seed = 1, a = 0.9) {
    // a long tropical cloud bank: soft stacked streaks, the underside catching the light
    const r = rngFrom(Math.floor(seed * 10) + 3);
    ctx.save(); ctx.globalAlpha *= a;
    for (let k = 0; k < 6; k++) {
        const px = x + (r() - 0.5) * w * 0.6, py = y + (r() - 0.5) * h * 0.5, rx = w * (0.35 + r() * 0.3), ry = h * (0.22 + r() * 0.2);
        ctx.fillStyle = rg(ctx, px, py, 0, rx, [[0, col(dark, 0.55)], [0.6, col(dark, 0.35)], [1, col(dark, 0)]], px, py);
        ctx.save(); ctx.translate(px, py); ctx.scale(1, ry / rx); ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.restore(); ctx.fill();
        ctx.fillStyle = lg(ctx, 0, py, 0, py + ry, [[0, col(lit, 0)], [1, col(lit, 0.45)]]);
        ctx.save(); ctx.translate(px, py + ry * 0.4); ctx.scale(1, ry * 0.45 / (rx * 0.8)); ctx.beginPath(); ctx.arc(0, 0, rx * 0.8, 0, Math.PI); ctx.restore(); ctx.fill();
    }
    ctx.restore();
}
// ---------------------------------------------------------------- Mount Agung (the sacred volcano) as a silhouette
function hpAgung(ctx, x, y, s, c, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = o.grad ? vgr(ctx, -700, 0, o.grad) : c;
    ctx.beginPath(); ctx.moveTo(-1100, 0); ctx.bezierCurveTo(-700, -120, -260, -520, -70, -700); ctx.lineTo(-40, -712); ctx.lineTo(-10, -700); ctx.lineTo(30, -716); ctx.lineTo(70, -698);
    ctx.bezierCurveTo(260, -520, 640, -160, 1100, 0); ctx.closePath(); ctx.fill();
    if (o.rim) { ctx.strokeStyle = o.rim; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-70, -700); ctx.bezierCurveTo(-260, -520, -700, -120, -1100, 0); ctx.stroke(); }
    // ridges
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 6; [[-40, -690, -300, -200], [20, -700, 200, -260], [60, -690, 420, -120]].forEach(([a, b, c2, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c2) / 2 + 30, (b + d) / 2, c2, d); ctx.stroke(); });
    ctx.restore();
}
// distant hills / tree line
function hpTreeLine(ctx, x0, x1, y, h, c, seed = 1) {
    const r = rngFrom(seed); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x0, y + 400);
    for (let x = x0; x <= x1; x += 26) { const hh = h * (0.5 + r() * 0.6); ctx.quadraticCurveTo(x + 13, y - hh - 10, x + 26, y - h * 0.4 * r()); }
    ctx.lineTo(x1, y + 400); ctx.closePath(); ctx.fill();
}
// ---------------------------------------------------------------- coconut palm
function hpPalm(ctx, x, y, s, t, seed = 1, o = {}) {
    const r = rngFrom(seed * 17 + 1), c = o.c || '#0e0a14', lean = (o.lean ?? (r() - 0.5) * 0.5), hgt = (o.h ?? (520 + r() * 260));
    const w = hpWind(t + r(), o.wind ?? 1) * 1.0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const tx = lean * hgt * 0.6 + w * 18, ty = -hgt;
    // trunk
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.quadraticCurveTo(lean * hgt * 0.15 - 14, -hgt * 0.5, tx - 7, ty); ctx.lineTo(tx + 7, ty); ctx.quadraticCurveTo(lean * hgt * 0.15 + 14, -hgt * 0.5, 16, 0); ctx.closePath(); ctx.fill();
    if (o.rim) { ctx.strokeStyle = o.rim; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(14, 0); ctx.quadraticCurveTo(lean * hgt * 0.15 + 12, -hgt * 0.5, tx + 6, ty); ctx.stroke(); }
    if (o.rings) { ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; for (let k = 1; k < 18; k++) { const u = k / 18, px = lerp(0, tx, u * u * 0.5 + u * 0.5), py = -hgt * u; ctx.beginPath(); ctx.moveTo(px - 12, py); ctx.lineTo(px + 12, py + 3); ctx.stroke(); } }
    // fronds
    const nf = 10;
    for (let i = 0; i < nf; i++) {
        const a0 = -Math.PI / 2 + (i / (nf - 1) - 0.5) * 3.6 + (r() - 0.5) * 0.25, len = 230 + r() * 90;
        const sway = (w * 0.22 + 0.06 * Math.sin(t * 1.3 + i)) * (Math.cos(a0) > 0 ? 1 : 0.6);
        const ang = a0 + sway, droop = 0.9 + r() * 0.4;
        const ex = tx + Math.cos(ang) * len, ey = ty + Math.sin(ang) * len * 0.55 + len * 0.45 * droop * (Math.abs(Math.cos(ang)) * 0.7 + 0.2);
        const mx = tx + Math.cos(ang) * len * 0.5, my = ty + Math.sin(ang) * len * 0.55 - 30;
        ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
        // leaflets
        ctx.fillStyle = c;
        for (let k = 2; k < 15; k++) {
            const u = k / 15, px = (1 - u) * (1 - u) * tx + 2 * (1 - u) * u * mx + u * u * ex, py = (1 - u) * (1 - u) * ty + 2 * (1 - u) * u * my + u * u * ey;
            const dx = 2 * (1 - u) * (mx - tx) + 2 * u * (ex - mx), dy = 2 * (1 - u) * (my - ty) + 2 * u * (ey - my), dl = Math.hypot(dx, dy) || 1;
            const nx = -dy / dl, ny = dx / dl, ll = 70 * Math.sin(u * Math.PI) + 14;
            for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(px - dx / dl * 6, py - dy / dl * 6); ctx.lineTo(px + sd * nx * ll * 0.6 + dx / dl * ll * 0.5, py + Math.abs(sd * ny * ll) * 0.5 + ll * 0.55 + dy / dl * ll * 0.3); ctx.lineTo(px + dx / dl * 8, py + dy / dl * 8); ctx.closePath(); ctx.fill(); }
        }
    }
    // coconuts
    ctx.fillStyle = c; for (let k = 0; k < 4; k++) { ellipse(ctx, tx - 14 + k * 9, ty + 14 + (k % 2) * 8, 11, 12); ctx.fill(); }
    ctx.restore();
}
// banana plant (foreground framing)
function hpBanana(ctx, x, y, s, t, seed = 2, c = '#0a0c08', o = {}) {
    const r = rngFrom(seed), w = hpWind(t, 1);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = c;
    ctx.fillRect(-14, -380, 28, 380);
    for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (i - 3) * 0.45 + (r() - 0.5) * 0.2 + w * 0.12 * Math.sin(i), len = 300 + r() * 120;
        ctx.save(); ctx.translate(0, -360 - r() * 40); ctx.rotate(a + Math.PI / 2);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-80, -len * 0.5, -10, -len); ctx.quadraticCurveTo(40, -len * 0.5, 0, 0); ctx.fill();
        if (o.rim) { ctx.strokeStyle = o.rim; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-80, -len * 0.5, -10, -len); ctx.stroke(); }
        // torn leaf edges
        ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2; for (let k = 2; k < 9; k++) { const u = k / 10; ctx.beginPath(); ctx.moveTo(-6, -len * u); ctx.lineTo(-50 * Math.sin(u * Math.PI), -len * u + 16); ctx.stroke(); }
        ctx.restore();
    }
    ctx.restore();
}
// ---------------------------------------------------------------- temples
// meru: a tiered pagoda (odd number of thatched roofs) on a stone base
function hpMeru(ctx, x, y, s, tiers = 7, o = {}) {
    const c = o.c || '#140c16', rim = o.rim, th = o.thatch;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // base plinth
    ctx.fillStyle = o.base || c; ctx.fillRect(-90, -70, 180, 70); ctx.fillRect(-110, -18, 220, 18); ctx.fillRect(-100, -86, 200, 16);
    // shrine box
    ctx.fillStyle = o.box || c; ctx.fillRect(-60, -160, 120, 76);
    if (o.lit) { ctx.fillStyle = col('#ffb060', 0.8 * o.lit); ctx.fillRect(-20, -150, 40, 56); glow(ctx, 0, -120, 120, '#ff9a40', 0.5 * o.lit); }
    let yy = -160, ww = 170, hh = 70;
    for (let i = 0; i < tiers; i++) {
        const k = i / tiers;
        ctx.fillStyle = th ? hpPat(ctx, 'thatch', 0.8) : c;
        ctx.beginPath(); ctx.moveTo(-ww / 2, yy); ctx.quadraticCurveTo(-ww * 0.3, yy - hh * 0.55, -ww * 0.18, yy - hh); ctx.lineTo(ww * 0.18, yy - hh); ctx.quadraticCurveTo(ww * 0.3, yy - hh * 0.55, ww / 2, yy); ctx.closePath(); ctx.fill();
        if (th) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fill(); }
        if (rim) { ctx.strokeStyle = rim; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ww / 2, yy); ctx.quadraticCurveTo(ww * 0.3, yy - hh * 0.55, ww * 0.18, yy - hh); ctx.stroke(); }
        // post between roofs
        ctx.fillStyle = c; ctx.fillRect(-ww * 0.13, yy - hh - 18, ww * 0.26, 18);
        yy -= hh + 14; ww *= 0.86; hh *= 0.9;
    }
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-14, yy); ctx.lineTo(0, yy - 60); ctx.lineTo(14, yy); ctx.closePath(); ctx.fill();
    ctx.restore();
}
// candi bentar: the split temple gate (two mirrored stepped towers, the inner faces cut sheer)
function hpCandiBentar(ctx, x, y, s, o = {}) {
    const c = o.c || '#1a0e10', gap = o.gap ?? 110, hgt = o.h ?? 620;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (const sd of [-1, 1]) {
        ctx.save(); ctx.scale(sd, 1);
        const pts = [[gap / 2, 0], [gap / 2, -hgt]];
        // stepped outer profile with ornament bumps
        const steps = 9;
        for (let k = 0; k <= steps; k++) {
            const u = k / steps, yy = -hgt + u * hgt, xx = gap / 2 + 40 + u * u * 190 + (k % 2) * 16;
            pts.push([xx, yy - 10], [xx + 10, yy - 2], [xx, yy + 8]);
        }
        pts.push([gap / 2 + 260, 0]);
        ctx.fillStyle = o.brick ? hpPat(ctx, 'brick', 1) : c; pathPts(ctx, pts); ctx.fill();
        if (o.brick) { ctx.fillStyle = 'rgba(30,10,8,0.35)'; ctx.fill(); }
        // carved stone bands (paras) and the crown ornaments
        ctx.fillStyle = o.stone || c;
        for (let k = 1; k < 6; k++) { const yy = -hgt * k / 6; ctx.fillRect(gap / 2, yy - 8, 60 + (1 - k / 6) * 180, 12); }
        ctx.beginPath(); ctx.moveTo(gap / 2, -hgt); ctx.lineTo(gap / 2 + 20, -hgt - 60); ctx.lineTo(gap / 2 + 40, -hgt); ctx.closePath(); ctx.fill();
        if (o.rim) { ctx.strokeStyle = o.rim; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gap / 2, 0); ctx.lineTo(gap / 2, -hgt); ctx.stroke(); }
        ctx.restore();
    }
    // steps leading up through the gate
    ctx.fillStyle = o.c2 || c; for (let k = 0; k < 4; k++) ctx.fillRect(-gap / 2 - 20 - k * 16, -k * 14, gap + 40 + k * 32, 14);
    ctx.restore();
}
// a bale (open pavilion) with a steep thatched roof on posts and a raised plinth
function hpBale(ctx, x, y, s, o = {}) {
    const c = o.c || '#120c10', w = o.w ?? 300, lit = o.lit ?? 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // plinth
    ctx.fillStyle = o.plinth || c; ctx.fillRect(-w / 2 - 10, -50, w + 20, 50);
    // interior glow
    if (lit > 0) { ctx.fillStyle = col('#ffb060', 0.55 * lit); ctx.fillRect(-w / 2 + 10, -230, w - 20, 180); glow(ctx, 0, -130, 260, '#ff9a40', 0.55 * lit); }
    // posts
    ctx.fillStyle = o.post || c; [-w / 2, -w / 6, w / 6, w / 2].forEach(px => ctx.fillRect(px - 9, -250, 18, 200));
    // roof
    ctx.fillStyle = o.thatch ? hpPat(ctx, 'thatch', 1) : c;
    ctx.beginPath(); ctx.moveTo(-w / 2 - 70, -220); ctx.lineTo(-w * 0.22, -400); ctx.lineTo(w * 0.22, -400); ctx.lineTo(w / 2 + 70, -220); ctx.quadraticCurveTo(0, -238, -w / 2 - 70, -220); ctx.closePath(); ctx.fill();
    if (o.thatch) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fill(); }
    ctx.fillStyle = c; ctx.fillRect(-w * 0.24, -412, w * 0.48, 14);
    if (o.rim) { ctx.strokeStyle = o.rim; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * 0.22, -400); ctx.lineTo(w / 2 + 70, -220); ctx.stroke(); }
    // fringe of the thatch
    ctx.strokeStyle = c; ctx.lineWidth = 3; for (let k = 0; k < 30; k++) { const px = -w / 2 - 66 + k * (w + 132) / 29; ctx.beginPath(); ctx.moveTo(px, -224); ctx.lineTo(px + 2, -210); ctx.stroke(); }
    ctx.restore();
}
// a compound wall of brick with stone caps; small shrines on top
function hpWall(ctx, x0, x1, y, h, o = {}) {
    ctx.save();
    ctx.fillStyle = o.c || hpPat(ctx, 'brick', o.scale ?? 1, x0, y); ctx.fillRect(x0, y - h, x1 - x0, h);
    if (o.shade) { ctx.fillStyle = o.shade; ctx.fillRect(x0, y - h, x1 - x0, h); }
    ctx.fillStyle = o.cap || '#2a2220'; ctx.fillRect(x0 - 6, y - h - 12, x1 - x0 + 12, 16);
    const step = o.step ?? 160; for (let px = x0 + step / 2; px < x1; px += step) { ctx.fillRect(px - 16, y - h - 40, 32, 30); ctx.beginPath(); ctx.moveTo(px - 22, y - h - 40); ctx.lineTo(px, y - h - 70); ctx.lineTo(px + 22, y - h - 40); ctx.fill(); }
    if (o.moss) { ctx.fillStyle = 'rgba(40,60,30,0.35)'; ctx.fillRect(x0, y - 22, x1 - x0, 22); }
    ctx.restore();
}
// penjor: a tall bamboo pole arching over the road, ornaments hanging from the tip (sways with the beat)
function hpPenjor(ctx, x, y, s, t, seed = 1, o = {}) {
    const c = o.c || '#1c140a', w = hpWind(t + seed, 1), dir = o.dir ?? 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    const tipX = 260 + w * 30, tipY = -860 + w * 20;
    ctx.strokeStyle = c; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -480); ctx.quadraticCurveTo(10, -900, tipX, tipY); ctx.stroke();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-18, -480); ctx.quadraticCurveTo(-20, -880, tipX - 10, tipY - 10); ctx.stroke();
    // hanging ornaments along the arc (decorated palm-leaf rosettes)
    for (let k = 0; k < 9; k++) {
        const u = k / 8, px = lerp(0, tipX, u * u), py = lerp(-560, tipY, Math.sqrt(u)) + 10, sw = Math.sin(t * 2.2 + k) * 4 + w * 8;
        ctx.strokeStyle = o.orn || '#d8b060'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + sw, py + 40 + k * 3); ctx.stroke();
        ctx.fillStyle = o.orn || '#d8b060'; ellipse(ctx, px + sw, py + 46 + k * 3, 8, 10); ctx.fill();
    }
    // the sampian at the tip
    const sw2 = Math.sin(t * 1.7) * 8 + w * 22;
    ctx.fillStyle = o.orn || '#d8b060'; ctx.beginPath(); ctx.moveTo(tipX, tipY); ctx.quadraticCurveTo(tipX + sw2 - 30, tipY + 80, tipX + sw2, tipY + 140); ctx.quadraticCurveTo(tipX + sw2 + 30, tipY + 80, tipX, tipY); ctx.fill();
    ctx.restore();
}
// rice terraces: curved bands of water reflecting the sky, rice tufts in rows
function hpTerraces(ctx, t, y0, y1, o = {}) {
    const r = rngFrom(o.seed ?? 3), n = o.n ?? 9;
    for (let i = 0; i < n; i++) {
        const u0 = i / n, u1 = (i + 1) / n, ya = lerp(y0, y1, u0 * u0), yb = lerp(y0, y1, u1 * u1), amp = 30 + 40 * u0, ph = r() * 3;
        const band = () => { ctx.beginPath(); ctx.moveTo(-300, ya); for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, ya + Math.sin(x / 260 + ph) * amp); for (let x = W + 300; x >= -300; x -= 40) ctx.lineTo(x, yb + Math.sin(x / 260 + ph + 0.3) * amp * 1.1); ctx.closePath(); };
        band(); ctx.fillStyle = lg(ctx, 0, ya, 0, yb, [[0, o.water0 || '#3a4a6a'], [1, o.water1 || '#5a6a86']]); ctx.fill();
        // terrace lip (mud bank)
        ctx.strokeStyle = o.bank || '#1a140e'; ctx.lineWidth = 6 + 10 * u0; ctx.beginPath(); for (let x = -300; x <= W + 300; x += 40) { const yy = yb + Math.sin(x / 260 + ph + 0.3) * amp * 1.1; x === -300 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke();
        // rice tufts
        if (o.rice !== false) { ctx.strokeStyle = o.riceCol || '#4a6a2a'; ctx.lineWidth = 1.5 + 2 * u1; const sp = 22 + 30 * u0, w2 = hpWind(t, 1);
            for (let x = -280; x <= W + 280; x += sp) for (let rr = 0; rr < 2; rr++) { const yy = lerp(ya, yb, 0.3 + rr * 0.35) + Math.sin(x / 260 + ph) * amp, hh = 10 + 24 * u1; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x - 4 + w2 * 6, yy - hh); ctx.moveTo(x, yy); ctx.lineTo(x + 5 + w2 * 6, yy - hh * 0.8); ctx.stroke(); } }
    }
}
// the sea at dusk: bands, a sun path, waves pulsing with the bass
function hpSea(ctx, t, y, o = {}) {
    ctx.fillStyle = vgr(ctx, y, H + 400, o.grad || [[0, '#c86a50'], [0.08, '#6a2a48'], [0.5, '#2a1430'], [1, '#0c0814']]); ctx.fillRect(-400, y, W + 800, H + 600 - y);
    if (o.sunX != null) {
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        for (let k = 0; k < 40; k++) { const yy = y + 6 + k * k * 0.9, ww = 40 + k * 7 + Math.sin(t * 3 + k) * 20; ctx.fillStyle = `rgba(255,190,110,${0.5 * (1 - k / 40)})`; ctx.fillRect(o.sunX - ww / 2 + Math.sin(t * 2 + k * 1.3) * 10, yy, ww, 3 + k * 0.15); }
        ctx.restore();
    }
    const b = E('bass', t) * 0.5 + decayFrom('kick', t, 0.15) * 0.4;
    ctx.strokeStyle = o.wave || 'rgba(255,190,150,0.25)'; ctx.lineWidth = 2;
    for (let k = 0; k < 16; k++) { const yy = y + 12 + k * k * 4, ph = t * (0.6 + k * 0.05) + k; ctx.beginPath(); for (let x = -200; x <= W + 200; x += 30) { const v = yy + Math.sin(x / (60 + k * 8) + ph) * (2 + k * 0.6) * (1 + b); x === -200 ? ctx.moveTo(x, v) : ctx.lineTo(x, v); } ctx.stroke(); }
}
// jukung: Balinese outrigger canoe (upturned "swordfish" bow, painted eye, bowed bamboo outrigger arms, crab-claw sail)
function hpJukung(ctx, x, y, s, t, o = {}) {
    const c = o.c || '#120a10', bob = Math.sin(t * 1.25) * 5 * Math.max(0.3, s * 1.4), roll = Math.sin(t * 1.25 - 0.9) * 0.018;   // V5: a slow sea swell (pitch lags the heave); the per-kick jolt read as shaking
    ctx.save(); ctx.translate(x, y + bob); ctx.rotate(roll); ctx.scale(s * (o.dir ?? 1), s);
    // sail
    if (o.sail !== false) {
        ctx.fillStyle = o.sailC || c; ctx.beginPath(); ctx.moveTo(-40, -40); ctx.lineTo(-10, -520); ctx.quadraticCurveTo(150, -360, 260, -90); ctx.closePath(); ctx.fill();
        if (o.sailLit) { ctx.fillStyle = o.sailLit; ctx.fill(); }
        ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-40, -30); ctx.lineTo(-12, -540); ctx.stroke();
    }
    // outrigger arms and floats
    ctx.strokeStyle = c; ctx.lineWidth = 7;
    // V4: the outrigger: two bowed bamboo arms from the gunwale out to a float (was a pair of "m" loops)
    for (const ax of [-120, 130]) { ctx.beginPath(); ctx.moveTo(ax, -40); ctx.quadraticCurveTo(ax + 6, -96, ax + 12, -14); ctx.stroke(); }
    ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-250, -8); ctx.quadraticCurveTo(0, -18, 250, -14); ctx.stroke();
    ctx.lineWidth = 3; for (const fx2 of [-250, 250]) { ctx.beginPath(); ctx.moveTo(fx2, -10); ctx.quadraticCurveTo(fx2 + (fx2 < 0 ? -30 : 30), -18, fx2 + (fx2 < 0 ? -40 : 40), -30); ctx.stroke(); }
    // hull
    ctx.fillStyle = o.hull || c; ctx.beginPath(); ctx.moveTo(-300, -50); ctx.quadraticCurveTo(-330, -90, -360, -150); ctx.quadraticCurveTo(-300, -60, -200, -38); ctx.lineTo(220, -38); ctx.quadraticCurveTo(320, -60, 380, -130); ctx.quadraticCurveTo(350, -60, 300, -10); ctx.quadraticCurveTo(0, 20, -300, -10); ctx.closePath(); ctx.fill();
    if (o.stripe) { ctx.strokeStyle = 'rgba(220,180,90,0.7)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-290, -30); ctx.quadraticCurveTo(0, -6, 300, -32); ctx.stroke(); ctx.strokeStyle = 'rgba(40,110,140,0.6)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-280, -18); ctx.quadraticCurveTo(0, 4, 290, -20); ctx.stroke(); }
    if (o.eye) { ctx.fillStyle = '#e8e0d0'; ellipse(ctx, 300, -50, 14, 9); ctx.fill(); ctx.fillStyle = '#100808'; ellipse(ctx, 302, -50, 6, 6); ctx.fill(); }
    if (o.rim) { ctx.strokeStyle = o.rim; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-200, -38); ctx.lineTo(220, -38); ctx.quadraticCurveTo(320, -60, 380, -130); ctx.stroke(); }
    ctx.restore();
}
// incense/offering smoke curling up (canang sari)
function hpSmoke(ctx, x, y, t, a = 0.4, seed = 1, h = 300) {
    ctx.save(); ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
        ctx.strokeStyle = `rgba(220,210,200,${a * (0.5 - k * 0.12)})`; ctx.lineWidth = 3 + k * 4; ctx.beginPath();
        for (let i = 0; i <= 20; i++) { const u = i / 20, px = x + Math.sin(u * 6 + t * 1.5 + seed + k) * 14 * u + fbm(t * 0.5 + u * 2, seed + k) * 30 * u, py = y - u * h; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.stroke();
    }
    ctx.restore();
}
// canang sari: the small palm-leaf offering tray with flowers
function hpCanang(ctx, x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#8a9a3a'; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.lineTo(32, -18); ctx.lineTo(-32, -18); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a5a1a'; ctx.lineWidth = 1.5; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * 10, 0); ctx.lineTo(k * 9, -18); ctx.stroke(); }
    [['#f2f0e8', -16, -24], ['#e83a3a', 0, -26], ['#f2c020', 16, -24], ['#4a6ae0', 6, -32], ['#f2f0e8', -6, -32]].forEach(([c, px, py]) => { ctx.fillStyle = c; for (let k = 0; k < 5; k++) { const a = k * TAU / 5; ellipse(ctx, px + Math.cos(a) * 5, py + Math.sin(a) * 4, 4, 3); ctx.fill(); } });
    ctx.restore();
}
// a kerosene lamp (lampu teplok) with a living flame; returns the light strength for the scene
function hpLamp(ctx, x, y, s, t, o = {}) {
    const fl = 0.86 + 0.08 * Math.sin(t * 19) + 0.06 * fbm(t * 8, 4) + 0.1 * decayFrom('kempli', t, 0.08) * (o.beat ?? 1);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    glow(ctx, 0, -60, 520 * fl, '#ff9a40', 0.35 * (o.k ?? 1));
    ctx.fillStyle = '#2a2018'; ctx.fillRect(-26, -10, 52, 10); ctx.fillStyle = '#3a3a30'; ctx.beginPath(); ctx.moveTo(-24, -10); ctx.quadraticCurveTo(-30, -36, -14, -42); ctx.lineTo(14, -42); ctx.quadraticCurveTo(30, -36, 24, -10); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,210,0.25)'; ctx.beginPath(); ctx.moveTo(-14, -42); ctx.quadraticCurveTo(-22, -80, -10, -110); ctx.lineTo(10, -110); ctx.quadraticCurveTo(22, -80, 14, -42); ctx.fill();
    ctx.restore();
    flame(ctx, x, y - 48 * s, 16 * s, 46 * s * fl, t, 1, 3);
    return fl;
}
