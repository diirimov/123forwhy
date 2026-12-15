// ============================================================================
// COTARD SYNDROME · effects: the drain (warm -> cold perception), light shafts, dust, bokeh, the mirror (frame,
// glass, frost, cracks, shards), the anatomical engraving (ribcage + organs: "her organs were gone"), steam,
// dissolving particles, an out-of-focus helper. Deterministic: seeded rng only.
// ============================================================================
'use strict';
const CS_FLASH = [];   // [t, k, 'r,g,b', decay] flashes drawn by the driver
const CS_COLD = { tint: 'rgba(70,104,132,1)', mul: 'rgba(196,214,232,1)' };
// the drain: desaturate and cool what is on the canvas (k 0..1). o.mask(mctx) limits it (white = drained)
function csDrain(ctx, k, o = {}) {
    if (k <= 0.004) return;
    const c = ctx.canvas, tmp = pooled('drain', W, H), tx = tmp.getContext('2d');
    tx.filter = `saturate(${1 - 0.88 * k}) brightness(${1 - 0.1 * k}) contrast(${1 + 0.06 * k})`; tx.drawImage(c, 0, 0); tx.filter = 'none';
    tx.globalCompositeOperation = 'soft-light'; tx.globalAlpha = 0.55 * k; tx.fillStyle = CS_COLD.tint; tx.fillRect(0, 0, W, H);
    tx.globalCompositeOperation = 'multiply'; tx.globalAlpha = 0.35 * k; tx.fillStyle = CS_COLD.mul; tx.fillRect(0, 0, W, H);
    tx.globalAlpha = 1;
    if (o.mask) { const m = pooled('drainmask', W, H), mx = m.getContext('2d'); o.mask(mx); tx.globalCompositeOperation = 'destination-in'; tx.drawImage(m, 0, 0); }
    tx.globalCompositeOperation = 'source-over';
    ctx.save(); csReset(ctx); ctx.drawImage(tmp, 0, 0); ctx.restore();
}
// warm grade: lift saturation and gold the highlights (recovery)
function csWarm(ctx, k) {
    if (k <= 0.004) return;
    const c = ctx.canvas, tmp = pooled('warm', W, H), tx = tmp.getContext('2d');
    tx.filter = `saturate(${1 + 0.25 * k}) brightness(${1 + 0.04 * k})`; tx.drawImage(c, 0, 0); tx.filter = 'none';
    tx.globalCompositeOperation = 'soft-light'; tx.globalAlpha = 0.45 * k; tx.fillStyle = '#ffb060'; tx.fillRect(0, 0, W, H); tx.globalAlpha = 1; tx.globalCompositeOperation = 'source-over';
    ctx.save(); csReset(ctx); ctx.drawImage(tmp, 0, 0); ctx.restore();
}
// draw fn at a reduced scale into an offscreen, then back with a blur (cheap depth of field)
function csSoft(ctx, key, blur, fn, scale = 0.33) {
    const w = Math.ceil(W * scale), h = Math.ceil(H * scale), c = pooled('soft' + key, w, h), x = c.getContext('2d');
    x.save(); x.scale(scale, scale); fn(x); x.restore();
    ctx.save(); csReset(ctx); ctx.filter = `blur(${blur * scale}px)`; ctx.drawImage(c, 0, 0, w, h, 0, 0, W, H); ctx.restore();
}
// ---------------------------------------------------------------- light
// shafts: [{x0, y0, x1, y1 (direction end), w0, w1, a, col}] additive, soft-edged
function csShafts(ctx, t, list, k = 1) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const s of list) {
        const a = s.a * k * (0.85 + 0.15 * Math.sin(t * 0.9 + (s.ph || 0))); if (a <= 0.003) continue;
        const dx = s.x1 - s.x0, dy = s.y1 - s.y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
        const g = ctx.createLinearGradient(s.x0, s.y0, s.x1, s.y1); g.addColorStop(0, col(s.col, a)); g.addColorStop(0.6, col(s.col, a * 0.5)); g.addColorStop(1, col(s.col, 0));
        ctx.fillStyle = g;
        for (const f of [1, 0.6, 0.3]) { ctx.globalAlpha = f === 1 ? 0.4 : 0.35; ctx.beginPath(); ctx.moveTo(s.x0 + nx * s.w0 * f, s.y0 + ny * s.w0 * f); ctx.lineTo(s.x1 + nx * s.w1 * f, s.y1 + ny * s.w1 * f); ctx.lineTo(s.x1 - nx * s.w1 * f, s.y1 - ny * s.w1 * f); ctx.lineTo(s.x0 - nx * s.w0 * f, s.y0 - ny * s.w0 * f); ctx.closePath(); ctx.fill(); }
    }
    ctx.restore();
}
// dust motes drifting in a region, brighter inside a beam (lit(x,y) -> 0..1)
function csDust(ctx, t, o) {
    const r = rngFrom(o.seed || 5), n = o.n || 60;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
        const bx = o.x + r() * o.w, by = o.y + r() * o.h, sp = 6 + r() * 14, ph = r() * 100, sz = (o.size || 2.4) * (0.5 + r());
        const x = bx + Math.sin(t * 0.4 + ph) * 18 + t * (o.vx || 4), y = ((by - o.y + t * sp * (o.vy ?? -0.6) + o.h * 10) % o.h) + o.y;
        const lit = o.lit ? o.lit(x, y) : 1, tw = 0.6 + 0.4 * Math.sin(t * 2.3 + ph * 3);
        const a = (o.a || 0.5) * lit * tw; if (a < 0.01) continue;
        ctx.fillStyle = col(o.col || '#ffe8c0', a); ellipse(ctx, x, y, sz, sz); ctx.fill();
    }
    ctx.restore();
}
function csBokeh(ctx, t, o) {
    const r = rngFrom(o.seed || 9);
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < (o.n || 20); i++) {
        const x = o.x + r() * o.w + Math.sin(t * 0.3 + i) * 10 + t * (o.vx || 0), y = o.y + r() * o.h + Math.cos(t * 0.25 + i) * 8, rr = (o.r || 40) * (0.5 + r()), c = o.cols[Math.floor(r() * o.cols.length)];
        const a = (o.a || 0.25) * (0.5 + 0.5 * r());
        const xx = ((x - o.x) % (o.w + 200) + o.w + 200) % (o.w + 200) + o.x - 100;
        ctx.fillStyle = rgr(ctx, xx, y, rr * 0.2, rr, [[0, col(c, a)], [0.8, col(c, a * 0.7)], [1, col(c, 0)]]); ellipse(ctx, xx, y, rr, rr); ctx.fill();
    }
    ctx.restore();
}
// ---------------------------------------------------------------- the mirror
function csOval(ctx, cx, cy, rx, ry) { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); }
// an ornate oval frame: a gilded moulding (3 bands), beading, a crest shell on top; o.cold 0..1 tarnishes it
function csMirrorFrame(ctx, cx, cy, rx, ry, o = {}) {
    const k = o.cold || 0, gold = (c) => csHex(mix(c, csGhostCol(c, 1), k));
    const G = [[0, gold('#4a2e0c')], [0.25, gold('#b8862c')], [0.45, gold('#ffe8a8')], [0.6, gold('#d4a040')], [0.8, gold('#7a5216')], [1, gold('#3a2208')]];
    ctx.save(); ctx.lineJoin = 'round';
    const band = (d, w, grad) => { csOval(ctx, cx, cy, rx + d, ry + d); ctx.lineWidth = w; ctx.strokeStyle = grad; ctx.stroke(); };
    const lg_ = (a) => lgr(ctx, cx - rx * Math.cos(a), cy - ry * Math.sin(a) - 60, cx + rx * Math.cos(a), cy + ry * Math.sin(a) + 60, G);
    band(44, 62, '#1c1006'); band(40, 50, lg_(1.0)); band(22, 10, lgr(ctx, cx, cy - ry, cx, cy + ry, G.slice().reverse())); band(62, 12, lg_(0.4)); band(6, 6, '#2a1806');
    // beading round the middle band
    const n = 64;
    for (let i = 0; i < n; i++) { const a = i / n * TAU, x = cx + Math.cos(a) * (rx + 40), y = cy + Math.sin(a) * (ry + 40), lit = 0.5 + 0.5 * Math.cos(a + 2.2);
        ctx.fillStyle = gold(lit > 0.5 ? '#ffe6a0' : '#8a5c1c'); ellipse(ctx, x, y, 7, 7); ctx.fill(); ctx.fillStyle = 'rgba(30,16,4,0.5)'; ellipse(ctx, x + 2, y + 2, 3, 3); ctx.fill(); }
    // the crest: a carved shell + scrolls at the top, a smaller one at the bottom
    for (const [sy, sc, flip] of [[cy - ry - 64, 1, 1], [cy + ry + 64, 0.6, -1]]) {
        ctx.save(); ctx.translate(cx, sy); ctx.scale(sc, sc * flip);
        ctx.beginPath(); ctx.moveTo(-90, 10); for (let i = 0; i <= 8; i++) { const a = Math.PI + i / 8 * Math.PI, rr = i % 2 ? 70 : 84; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.85 + 10); } ctx.lineTo(90, 10); ctx.closePath();
        ctx.fillStyle = lgr(ctx, 0, -80, 0, 20, G); ctx.fill(); ctx.strokeStyle = '#2a1806'; ctx.lineWidth = 4; ctx.stroke();
        ctx.strokeStyle = gold('#5a3a10'); ctx.lineWidth = 3; for (let i = 1; i < 8; i++) { const a = Math.PI + i / 8 * Math.PI; ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(Math.cos(a) * 66, Math.sin(a) * 56 + 10); ctx.stroke(); }
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 112, 12, 22, 0, TAU); ctx.fillStyle = lgr(ctx, sd * 112, -10, sd * 112, 34, G); ctx.fill(); ctx.strokeStyle = '#2a1806'; ctx.lineWidth = 4; ctx.stroke(); ctx.beginPath(); ctx.arc(sd * 112, 12, 10, 0, TAU); ctx.stroke(); }
        ctx.restore();
    }
    ctx.restore();
}
// glass: sheen streaks + an edge darkening (drawn over the reflection, inside the oval)
function csGlass(ctx, cx, cy, rx, ry, o = {}) {
    ctx.save(); csOval(ctx, cx, cy, rx, ry); ctx.clip();
    ctx.fillStyle = rgr(ctx, cx, cy, Math.min(rx, ry) * 0.6, Math.max(rx, ry) * 1.05, [[0, 'rgba(0,0,0,0)'], [1, `rgba(10,8,14,${o.edge ?? 0.45})`]]); ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    ctx.globalCompositeOperation = 'screen';
    const sh = o.sheen ?? 0.16, off = o.off || 0;
    for (const [dx, w, a] of [[-0.35, 0.22, 1], [-0.05, 0.08, 0.7], [0.3, 0.05, 0.5]]) {
        const x = cx + (dx + off) * rx; ctx.fillStyle = lgr(ctx, x - w * rx, 0, x + w * rx, 0, [[0, 'rgba(255,255,255,0)'], [0.5, `rgba(255,248,236,${sh * a})`], [1, 'rgba(255,255,255,0)']]);
        ctx.save(); ctx.translate(x, cy); ctx.rotate(0.35); ctx.fillRect(-w * rx, -ry * 1.6, w * rx * 2, ry * 3.2); ctx.restore();
    }
    ctx.restore();
}
// frost creeping in from the rim (k 0..1)
function csFrost(ctx, cx, cy, rx, ry, k, seed = 3) {
    if (k <= 0.01) return;
    const r = rngFrom(seed);
    ctx.save(); csOval(ctx, cx, cy, rx, ry); ctx.clip();
    const g = rgr(ctx, cx, cy, Math.min(rx, ry) * (1 - 0.7 * k), Math.max(rx, ry) * 1.02, [[0, 'rgba(200,225,240,0)'], [1, `rgba(214,232,244,${0.55 * k})`]]);
    ctx.fillStyle = g; ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    ctx.strokeStyle = `rgba(235,246,255,${0.55 * k})`; ctx.lineCap = 'round';
    for (let i = 0; i < 70; i++) { const a = r() * TAU, len = (30 + r() * 120) * k, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, ia = a + Math.PI + (r() - 0.5) * 0.9;
        ctx.lineWidth = 1 + r() * 1.5; ctx.beginPath(); ctx.moveTo(x, y); let px = x, py = y; for (let j = 0; j < 4; j++) { const qx = px + Math.cos(ia + (r() - 0.5)) * len / 4, qy = py + Math.sin(ia + (r() - 0.5)) * len / 4; ctx.lineTo(qx, qy);
            if (r() < 0.6) { ctx.moveTo(qx, qy); ctx.lineTo(qx + Math.cos(ia + 1) * len / 8, qy + Math.sin(ia + 1) * len / 8); ctx.moveTo(qx, qy); } px = qx; py = qy; } ctx.stroke(); }
    ctx.restore();
}
// cracks from a point: branching polylines; prog 0..1 grows them
function csCrackGeom(seed, x0, y0, R) {
    const r = rngFrom(seed), segs = [];
    const grow = (x, y, a, len, depth, t0) => { let px = x, py = y; const n = 5 + Math.floor(r() * 4);
        for (let i = 0; i < n; i++) { const L = len / n * (0.7 + r() * 0.6); a += (r() - 0.5) * 0.6; const qx = px + Math.cos(a) * L, qy = py + Math.sin(a) * L, tt = t0 + (i + 1) / n * (1 - t0) * (0.8 + depth * 0.1);
            segs.push([px, py, qx, qy, t0 + i / n * (1 - t0), depth]); if (depth < 2 && r() < 0.35) grow(qx, qy, a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.6), len * 0.45, depth + 1, t0 + i / n * (1 - t0)); px = qx; py = qy; } };
    const nb = 7; for (let i = 0; i < nb; i++) grow(x0, y0, i / nb * TAU + r() * 0.5, R * (0.6 + r() * 0.6), 0, 0);
    // a few concentric links
    for (let i = 0; i < 9; i++) { const a = r() * TAU, rr = R * (0.12 + r() * 0.3); segs.push([x0 + Math.cos(a) * rr, y0 + Math.sin(a) * rr, x0 + Math.cos(a + 0.5) * rr, y0 + Math.sin(a + 0.5) * rr, 0.3 + r() * 0.3, 2]); }
    return segs;
}
function csCrack(ctx, segs, prog, o = {}) {
    if (prog <= 0) return;
    ctx.save(); ctx.lineCap = 'round';
    for (const pass of [0, 1]) for (const [x0, y0, x1, y1, t0, d] of segs) {
        if (prog < t0) continue; const u = clamp((prog - t0) / 0.12), x = lerp(x0, x1, u), y = lerp(y0, y1, u);
        ctx.strokeStyle = pass ? `rgba(255,255,255,${(o.a ?? 0.9) * (1 - d * 0.25)})` : `rgba(0,0,0,${0.5 * (1 - d * 0.25)})`; ctx.lineWidth = pass ? (3 - d) * (o.w || 1) : (6 - d * 1.5) * (o.w || 1);
        ctx.beginPath(); ctx.moveTo(x0 + (pass ? 0 : 2), y0 + (pass ? 0 : 2)); ctx.lineTo(x + (pass ? 0 : 2), y + (pass ? 0 : 2)); ctx.stroke();
    }
    ctx.restore();
}
// ---------------------------------------------------------------- the anatomical engraving (front view, origin = sternal notch, units ~ bust units)
function csRibGeom() {
    const ribs = [];
    for (let i = 0; i < 10; i++) { const y = 34 + i * 30, w = 110 + Math.sin(Math.min(1, i / 6) * Math.PI / 2) * 80 - Math.max(0, i - 7) * 14; ribs.push({ y, w, d: 50 + i * 8, st: 24 - i * 1.2, end: i > 7 }); }
    return ribs;
}
// o = { col, a (alpha), glow, organs: { heart, lungL, lungR, liver, stomach } each 0 (gone) .. 1 (there), beat (heart scale pulse), gold }
function csRibcage(ctx, x, y, s, o = {}) {
    const c = o.col || '#cfeeff', a = o.a ?? 1; if (a <= 0.004) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const ln = (w, al) => { ctx.lineWidth = w; ctx.strokeStyle = col(c, a * al); };
    // soft inner glow of the cavity
    ctx.fillStyle = rgr(ctx, 0, 220, 20, 300, [[0, col(c, 0.1 * a * (o.glow ?? 1))], [1, col(c, 0)]]); ellipse(ctx, 0, 220, 300, 320); ctx.fill();
    // organs (dotted outlines with a faint fill; fading = they leave as drifting points)
    const O = Object.assign({ lungL: 1, lungR: 1, heart: 1, liver: 1, stomach: 1 }, o.organs || {});
    const organ = (k, path, seed) => { const v = O[k]; if (v <= 0.01) return;
        ctx.save(); path(); ctx.fillStyle = col(o.gold ? '#ffb070' : c, 0.12 * v * a); ctx.fill(); ctx.setLineDash([6, 7]); ln(2.2, 0.75 * v); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); };
    const lung = sd => () => { ctx.beginPath(); ctx.moveTo(sd * 30, 30); ctx.bezierCurveTo(sd * 120, 20, sd * 200, 120, sd * 196, 300); ctx.bezierCurveTo(sd * 190, 360, sd * 90, 350, sd * 46, 300); ctx.bezierCurveTo(sd * 30, 220, sd * 20, 120, sd * 30, 30); ctx.closePath(); };
    organ('lungL', lung(-1), 1); organ('lungR', lung(1), 2);
    organ('liver', () => { ctx.beginPath(); ctx.moveTo(-200, 330); ctx.bezierCurveTo(-150, 300, 20, 310, 60, 340); ctx.bezierCurveTo(20, 400, -120, 420, -196, 390); ctx.closePath(); }, 3);
    organ('stomach', () => { ctx.beginPath(); ctx.moveTo(50, 330); ctx.bezierCurveTo(130, 290, 200, 330, 180, 400); ctx.bezierCurveTo(160, 450, 80, 430, 60, 390); ctx.closePath(); }, 4);
    { const v = O.heart; if (v > 0.01) { const b = 1 + (o.beat || 0) * 0.08; ctx.save(); ctx.translate(30, 200); ctx.rotate(-0.35); ctx.scale(b, b);
        ctx.beginPath(); ctx.moveTo(0, 70); ctx.bezierCurveTo(-60, 30, -76, -30, -38, -52); ctx.bezierCurveTo(-14, -64, 0, -44, 0, -30); ctx.bezierCurveTo(4, -50, 30, -66, 52, -46); ctx.bezierCurveTo(80, -20, 56, 34, 0, 70); ctx.closePath();
        ctx.fillStyle = col(o.gold ? '#ff8a5a' : c, (o.gold ? 0.55 : 0.14) * v * a); ctx.fill(); ctx.setLineDash(o.gold ? [] : [6, 6]); ln(2.6, 0.85 * v); ctx.stroke(); ctx.setLineDash([]);
        ln(2, 0.5 * v); ctx.beginPath(); ctx.moveTo(-6, -40); ctx.quadraticCurveTo(-4, -86, 20, -96); ctx.moveTo(14, -44); ctx.quadraticCurveTo(26, -80, 46, -84); ctx.stroke(); ctx.restore(); } }
    // spine (behind), clavicles, sternum, ribs: an engraving: a firm outer line, a thin inner line, hatching
    ln(10, 0.12); ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, 470); ctx.stroke();
    for (let i = 0; i < 13; i++) { ln(2, 0.25); ctx.beginPath(); ctx.moveTo(-14, i * 36); ctx.lineTo(14, i * 36 + 4); ctx.stroke(); }
    for (const sd of [-1, 1]) { ln(4.5, 0.6); ctx.beginPath(); ctx.moveTo(sd * 14, 6); ctx.bezierCurveTo(sd * 60, 0, sd * 100, 22, sd * 168, 4); ctx.stroke(); ln(1.4, 0.35); ctx.beginPath(); ctx.moveTo(sd * 20, 13); ctx.bezierCurveTo(sd * 62, 8, sd * 102, 28, sd * 162, 12); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-16, 8); ctx.lineTo(16, 8); ctx.lineTo(13, 250); ctx.lineTo(0, 286); ctx.lineTo(-13, 250); ctx.closePath(); ln(3.5, 0.85); ctx.stroke(); ctx.fillStyle = col(c, 0.12 * a); ctx.fill();
    // the back of the cage first (posterior ribs from the spine, faint), then the front ribs from the sternum
    const RB = csRibGeom();
    for (const r of RB) for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(sd * 12, r.y - 34); ctx.bezierCurveTo(sd * r.w * 0.5, r.y - 50, sd * r.w * 0.95, r.y - 20, sd * r.w, r.y + r.d * 0.35); ln(2.2, 0.28); ctx.stroke(); }
    for (const r of RB) for (const sd of [-1, 1]) {
        if (r.end && r.y > 300) { // floating ribs: short, from the side only
            const p = () => { ctx.beginPath(); ctx.moveTo(sd * r.w * 0.55, r.y + r.d * 0.55); ctx.quadraticCurveTo(sd * r.w * 0.95, r.y + r.d * 0.2, sd * r.w * 0.98, r.y + r.d * 0.45); };
            p(); ln(r.st * 0.32, 0.2); ctx.stroke(); p(); ln(3, 0.85); ctx.stroke(); continue; }
        const p = () => { ctx.beginPath(); ctx.moveTo(sd * 16, r.y); ctx.bezierCurveTo(sd * r.w * 0.45, r.y + r.d * 0.05, sd * r.w * 0.85, r.y - r.d * 0.12, sd * r.w, r.y + r.d * 0.35); };
        p(); ln(r.st * 0.34, 0.22); ctx.stroke(); p(); ln(3.2, 0.92); ctx.stroke();
        ctx.save(); ctx.translate(0, 8); p(); ln(1.1, 0.5); ctx.stroke(); ctx.restore();
        // costal cartilage: the lower ribs sweep up to the sternum (a faint second stroke)
        if (r.y > 200) { ctx.beginPath(); ctx.moveTo(sd * 16, 250); ctx.quadraticCurveTo(sd * r.w * 0.3, r.y + 10, sd * r.w * 0.55, r.y + r.d * 0.1); ln(1.6, 0.35); ctx.stroke(); }
    }
    ctx.restore();
}
// ---------------------------------------------------------------- steam, particles
function csSteam(ctx, x, y, w, t, k, o = {}) {
    if (k <= 0.01) return;
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
    for (let i = 0; i < (o.n || 5); i++) { const ph = i * 1.7, xo = (i / ((o.n || 5) - 1) - 0.5) * w;
        for (let j = 0; j < 3; j++) { const tt = (t * 0.5 + j / 3 + i * 0.13) % 1, h = (o.h || 260) * tt, a = k * (o.a || 0.35) * Math.sin(tt * Math.PI) * (1 - j * 0.2);
            ctx.strokeStyle = `rgba(255,248,236,${a})`; ctx.lineWidth = (o.lw || 14) * (1 + tt * 1.5);
            const bd = (o.bend || 0) * tt; ctx.beginPath(); ctx.moveTo(x + xo, y - h * 0.2); ctx.bezierCurveTo(x + xo + Math.sin(t * 1.3 + ph) * 20 + bd * 0.25, y - h * 0.5, x + xo - Math.sin(t * 1.1 + ph) * 30 + bd * 0.6, y - h * 0.75, x + xo + Math.sin(t + ph + j) * 26 + bd, y - h); ctx.stroke(); } }
    ctx.restore();
}
// particles leaving a region: pts sampled from a path function (returns [x,y] list), lifted with time
function csMotes(ctx, pts, u, o = {}) {
    if (u <= 0) return; const r = rngFrom(o.seed || 7);
    ctx.save(); ctx.globalCompositeOperation = o.mode || 'screen';
    for (const [x0, y0] of pts) { const d = r() * 0.6, v = clamp((u - d) / (1 - d)); if (v <= 0) continue;
        const x = x0 + (r() - 0.5) * 120 * v + (o.vx || 0) * v, y = y0 - (o.lift || 260) * v * (0.5 + r()), a = (o.a || 0.8) * Math.sin(Math.min(1, v * 1.4) * Math.PI) * (0.5 + r() * 0.5), sz = (o.size || 3) * (0.6 + r());
        ctx.fillStyle = col(o.col || '#dff2ff', a); ellipse(ctx, x, y, sz, sz); ctx.fill(); }
    ctx.restore();
}
// V2: shards of a box (x0, y0, x1, y1) split by lines through or across the impact point (radial + concentric breaks)
function csShardsBox(seed, n, imp, box) {
    const r = rngFrom(seed); let polys = [[[box[0], box[1]], [box[2], box[1]], [box[2], box[3]], [box[0], box[3]]]];
    const area = p => { let a = 0; for (let i = 0; i < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length]; a += x0 * y1 - x1 * y0; } return Math.abs(a / 2); };
    const cen = p => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
    let guard = 0;
    while (polys.length < n && guard++ < 400) {
        polys.sort((a, b) => area(b) - area(a)); const p = polys.shift(), c = cen(p);
        const ra = Math.atan2(c[1] - imp[1], c[0] - imp[0]), ang = r() < 0.66 ? ra + (r() - 0.5) * 0.25 : ra + Math.PI / 2 + (r() - 0.5) * 0.5, d = [Math.cos(ang), Math.sin(ang)];
        const o = [lerp(c[0], imp[0], 0.25) + (r() - 0.5) * 40, lerp(c[1], imp[1], 0.25) + (r() - 0.5) * 40], side = q => (q[0] - o[0]) * d[1] - (q[1] - o[1]) * d[0];
        const A = [], B = [];
        for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], sa = side(a), sb = side(b);
            (sa >= 0 ? A : B).push(a);
            if (sa * sb < 0) { const tt = sa / (sa - sb), q = [lerp(a[0], b[0], tt), lerp(a[1], b[1], tt)]; A.push(q); B.push(q); } }
        if (A.length < 3 || B.length < 3) { polys.push(p); continue; }
        polys.push(A, B);
    }
    return polys.map(p => { const c = cen(p); return { p, c, d: Math.hypot(c[0] - imp[0], c[1] - imp[1]), r: r(), r2: r(), r3: r() }; });
}
// draw an image (world-space canvas `img`) through shards, each pushed out from the impact by k (0..1); edges as cracks
function csShardDraw(ctx, img, shards, imp, k, o = {}) {
    for (const S of shards) {
        const dx = S.c[0] - imp[0], dy = S.c[1] - imp[1], L = Math.hypot(dx, dy) || 1, push = (o.push ?? 14) * k * (0.3 + S.r) * clamp(L / 300, 0.3, 1.4);
        const ox = dx / L * push, oy = dy / L * push, rot = (S.r2 - 0.5) * (o.rot ?? 0.03) * k;
        ctx.save(); ctx.translate(S.c[0] + ox, S.c[1] + oy); ctx.rotate(rot); ctx.translate(-S.c[0], -S.c[1]);
        ctx.beginPath(); S.p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
        ctx.save(); ctx.clip(); ctx.drawImage(img, 0, 0);
        if (k > 0) { ctx.fillStyle = S.r3 < 0.3 ? `rgba(180,215,245,${0.14 * k})` : S.r3 > 0.8 ? `rgba(0,0,12,${0.22 * k})` : 'rgba(0,0,0,0)'; ctx.fillRect(S.c[0] - 900, S.c[1] - 900, 1800, 1800); }
        ctx.restore();
        if (k > 0) { ctx.lineJoin = 'round'; ctx.strokeStyle = `rgba(0,0,0,${0.5 * clamp(k * 3)})`; ctx.lineWidth = 4.5; ctx.stroke(); ctx.strokeStyle = `rgba(235,246,255,${(0.45 + 0.4 * S.r3) * clamp(k * 3)})`; ctx.lineWidth = 1.8; ctx.stroke(); }
        ctx.restore();
    }
}
