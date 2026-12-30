// ============================================================================
// STAGE — shot list, figure drawing, depth-sorted casts, camera, captions and titles.
// ============================================================================
'use strict';
const SHOTS = [];
function shot(a, b, fn, o = {}) { SHOTS.push(Object.assign({ a, b, fn }, o)); }
function fig(ctx, ch, pf, t) { drawChar(ctx, ch, withSecondary(pf, t)); }
function shadowEll(ctx, x, y, w, a = 0.45) { ctx.fillStyle = `rgba(0,0,0,${a})`; ellipse(ctx, x, y, w, w * 0.16); ctx.fill(); }
function fill(ctx, c) { ctx.fillStyle = c; ctx.fillRect(-4000, -4000, 9000, 10000); }
function flash(ctx, a, c = '255,236,200') { if (a > 0.004) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(${c},${clamp(a)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
function vignette(ctx, a = 0.55, col = '0,0,0') { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.22, W / 2, H * 0.5, H * 0.75); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function grade(ctx, color, a, mode = 'multiply') { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = mode; ctx.globalAlpha = a; ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); ctx.restore(); }

// a cast member drawn at world position with its own pose function; sorted by y (depth) by drawCast
// item: { ch, pose: t => pose, y (for sorting), shadow: width }
function drawCast(ctx, t, items) {
    items.slice().sort((a, b) => (a.z ?? a.y) - (b.z ?? b.y)).forEach(it => {
        if (it.draw) { it.draw(ctx, t); return; }
        const p0 = it.pose(t);
        if (it.shadow) shadowEll(ctx, p0.x, it.y, it.shadow * (p0.s || 1), it.shadowA ?? 0.4);
        fig(ctx, it.ch, it.pose, t);
    });
}

// camera: { x, y, z (zoom), r }. world (0,0) at screen centre-bottom area by convention of each set.
function camAt(t, keys) {           // keys: [[t, {x,y,z,r}], ...] eased between keys
    if (t <= keys[0][0]) return Object.assign({ x: 0, y: 0, z: 1, r: 0 }, keys[0][1]);
    for (let i = 0; i < keys.length - 1; i++) {
        const [ta, A] = keys[i], [tb, B] = keys[i + 1];
        if (t <= tb) { const u = (keys[i + 1][2] || easeInOut)((t - ta) / (tb - ta), 2); const o = {}; for (const k of ['x', 'y', 'z', 'r']) o[k] = lerp(A[k] ?? (k === 'z' ? 1 : 0), B[k] ?? (k === 'z' ? 1 : 0), u); return o; }
    }
    return Object.assign({ x: 0, y: 0, z: 1, r: 0 }, keys[keys.length - 1][1]);
}
// layer with parallax: depth 1 = world plane; <1 far (moves less), >1 foreground (moves more)
function layer(ctx, cam, depth, fn) {
    ctx.save();
    ctx.translate(W / 2, H / 2); ctx.rotate(cam.r || 0);
    const z = 1 + (cam.z - 1) * depth;
    ctx.scale(z, z); ctx.translate(-W / 2 - (cam.x || 0) * depth, -H / 2 - (cam.y || 0) * depth);
    fn(); ctx.restore();
}

// ---------------------------------------------------------------- captions: one consistent lower-third position
const CAPS = [];
const CAP_Y = 1390;
function cap(t0, t1, lines, hl = [], o = {}) { CAPS.push(Object.assign({ t0, t1, lines: Array.isArray(lines) ? lines : [lines], hl }, o)); }
function drawCaption(ctx, t, c) {
    if (t < c.t0 - 0.02 || t > c.t1 + 0.12) return;
    const inA = easeOut(span(t, c.t0, c.t0 + 0.09), 2), outA = easeIn(span(t, c.t1, c.t1 + 0.1), 2);   // short fades: more reading time
    const a = inA * (1 - outA); if (a <= 0.003) return;
    const size = c.size || 70, lh = size * 1.2, y0 = (c.y || CAP_Y) - (c.lines.length - 1) * lh / 2;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let size2 = size; ctx.font = `${c.weight || 800} ${size2}px ${c.font || 'Inter'}`; const maxW = Math.max(...c.lines.map(l => ctx.measureText(l).width)); if (maxW > W - 230) { size2 = size * (W - 230) / maxW; ctx.font = `${c.weight || 800} ${size2}px ${c.font || 'Inter'}`; }
    const sc = 1 + 0.035 * (1 - inA);
    ctx.translate(W / 2, y0 + lh * (c.lines.length - 1) / 2); ctx.scale(sc, sc); ctx.translate(-W / 2, -(y0 + lh * (c.lines.length - 1) / 2));
    const bh = lh * c.lines.length + 200, by = y0 - lh / 2 - 100, g = ctx.createLinearGradient(0, by, 0, by + bh); for (let i = 0; i <= 10; i++) { const u = i / 10, k = Math.sin(Math.PI * u) ** 1.6; g.addColorStop(u, `rgba(0,0,0,${0.52 * a * Math.min(1, k * 1.25)})`); }
    ctx.fillStyle = g; ctx.fillRect(0, by, W, bh);
    const big = c.sizes || c.lines.map(() => 1), hs_ = big.map(k => k * lh), top = y0 - lh / 2 - (hs_.reduce((x, y) => x + y, 0) - lh * c.lines.length) / 2;      // sizes: a line may be larger than the others
    c.lines.forEach((ln, li) => {
        ctx.font = `${c.weight || 800} ${size2 * big[li]}px ${c.font || 'Inter'}`;
        const words = ln.split(' '), sp = ctx.measureText(' ').width, ws = words.map(w => ctx.measureText(w).width), tot = ws.reduce((x, y) => x + y, 0) + sp * (words.length - 1);
        const ea = words.map((w, wi) => c.wordTimes ? smooth(span(t, c.wordTimes[li][wi] - 0.11, c.wordTimes[li][wi] + 0.01)) : 1), vis = ws.reduce((v, w, i) => v + (w + (i ? sp : 0)) * ea[i], 0); void tot;   // spoken words: the line stays centred on what has been said
        let x = W / 2 - vis / 2; const y = top + hs_.slice(0, li).reduce((q, v) => q + v, 0) + hs_[li] / 2;
        words.forEach((w, wi) => {
            const cx = x + ws[wi] * ea[wi] / 2, hl = c.allHl || c.hl.includes(w.replace(/[.,…!?:'"]/g, ''));
            const wa = c.wordTimes ? easeOut(span(t, c.wordTimes[li][wi], c.wordTimes[li][wi] + 0.12), 2) : 1;
            ctx.globalAlpha = a * wa;
            ctx.lineJoin = 'round'; ctx.lineWidth = 12 * Math.sqrt(big[li]); ctx.strokeStyle = 'rgba(0,0,0,0.92)'; ctx.strokeText(w, cx, y);
            ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
            ctx.fillStyle = hl ? (c.hlCol || '#f2c063') : '#ffffff'; ctx.fillText(w, cx, y);
            ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
            x += ws[wi] * ea[wi] + sp * (ea[wi + 1] ?? 1);
        });
    });
    ctx.restore();
}
// chapter title: Cinzel, gold, ornament rules
const TITLES = [];
function title(t0, t1, main, sub, o = {}) { TITLES.push(Object.assign({ t0, t1, main, sub }, o)); }
function drawTitle(ctx, t, T) {
    if (t < T.t0 - 0.02 || t > T.t1 + 0.4) return;
    const inA = easeOut(span(t, T.t0, T.t0 + 0.16), 3), outA = easeIn(span(t, T.t1, T.t1 + 0.35), 2), a = inA * (1 - outA);
    if (a <= 0.003) return;
    const y = T.y ?? 300, sc = 1 + 0.18 * (1 - easeOut(span(t, T.t0, T.t0 + 0.35), 3));
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(sc, sc); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const g = ctx.createLinearGradient(0, -170, 0, 170); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, 'rgba(0,0,0,0.45)'); g.addColorStop(0.7, 'rgba(0,0,0,0.45)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(-W / 2, -170, W, 340);
    const size = T.size || 92;
    ctx.font = `700 ${size}px Cinzel`;
    const lines = Array.isArray(T.main) ? T.main : [T.main];
    lines.forEach((ln, i) => {
        const yy = (i - (lines.length - 1) / 2) * size * 1.1;
        ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(ln, 0, yy);
        const gg = ctx.createLinearGradient(0, yy - size / 2, 0, yy + size / 2); gg.addColorStop(0, '#fff2c8'); gg.addColorStop(0.5, T.col || '#f2c063'); gg.addColorStop(1, '#a86a20');
        ctx.fillStyle = gg; ctx.fillText(ln, 0, yy);
    });
    const ry = (lines.length) * size * 0.55 + 18, rw = 300 * easeOut(span(t, T.t0 + 0.08, T.t0 + 0.5), 3);
    ctx.strokeStyle = T.col || '#f2c063'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-rw, ry); ctx.lineTo(rw, ry); ctx.moveTo(-rw, -ry); ctx.lineTo(rw, -ry); ctx.stroke();
    ctx.fillStyle = T.col || '#f2c063'; [[-rw, ry], [rw, ry], [-rw, -ry], [rw, -ry]].forEach(([x, yy]) => { ctx.save(); ctx.translate(x, yy); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12); ctx.restore(); });
    if (T.sub) { ctx.font = '700 40px Inter'; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(T.sub, 0, ry + 52); ctx.fillStyle = '#f3e6cc'; ctx.fillText(T.sub, 0, ry + 52); }
    ctx.restore();
}
