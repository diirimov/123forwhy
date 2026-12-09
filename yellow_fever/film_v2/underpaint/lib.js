// underpaint/lib.js — building blocks for the painted sets (drawn once, then baked by tools/paintify.py)
// Everything is deterministic (seeded). Objects are drawn with (x, y) = bottom-centre unless noted.

function R(seed) {
    const r = rngFrom(seed * 7919 + 13);
    return { r, f: (a, b) => a + (b - a) * r(), i: (a, b) => Math.floor(a + (b - a + 1) * r()), pick: arr => arr[Math.floor(r() * arr.length) % arr.length], ch: p => r() < p };
}
// jitter a colour: brightness k, hue-ish wobble h
function jit(c, rr, k = 0.08, h = 0.03) {
    const v = hex2rgb(c), m = 1 + (rr.r() * 2 - 1) * k;
    return v.map((x, i) => clamp(Math.round(x * m * (1 + (rr.r() * 2 - 1) * h)), 0, 255));
}
const C2 = (c, a = 1) => col(c, a);
// soft noise mottling over the current clip (multiply darkens / screen lightens)
function mottleArea(ctx, x, y, w, h, a = 0.25, mode = 'multiply', which = 'mottle', scale = 1) {
    ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = a;
    const p = ctx.createPattern(TEX[which], 'repeat'); p.setTransform(new DOMMatrix().scaleSelf(scale, scale).translateSelf(x * 0.37 + y * 0.11, y * 0.29));
    ctx.fillStyle = p; ctx.fillRect(x, y, w, h); ctx.restore();
}
function vgrad(ctx, x, y, w, h, stops, mode = 'source-over', a = 1) { ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = a; ctx.fillStyle = lg(ctx, 0, y, 0, y + h, stops); ctx.fillRect(x, y, w, h); ctx.restore(); }
function hgrad(ctx, x, y, w, h, stops, mode = 'source-over', a = 1) { ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = a; ctx.fillStyle = lg(ctx, x, 0, x + w, 0, stops); ctx.fillRect(x, y, w, h); ctx.restore(); }
function streaks(ctx, x, y, w, h, n, color, a, rr, len = 0.6) {
    // vertical rain/soot streaks running down from (x..x+w, y)
    ctx.save();
    for (let i = 0; i < n; i++) {
        const sx = x + rr.r() * w, sl = h * rr.f(len * 0.3, len), sw = rr.f(2, 10);
        ctx.globalAlpha = a * rr.f(0.3, 1); ctx.fillStyle = lg(ctx, 0, y, 0, y + sl, [[0, col(color, 1)], [1, col(color, 0)]]);
        ctx.beginPath(); ctx.moveTo(sx - sw / 2, y); ctx.lineTo(sx + sw / 2, y); ctx.lineTo(sx + sw * 0.2, y + sl); ctx.lineTo(sx - sw * 0.2, y + sl); ctx.fill();
    }
    ctx.restore();
}

// ------------------------------------------------------------------ bricks (Philadelphia Flemish bond: glazed dark headers)
function brickWall(ctx, x, y, w, h, o = {}) {
    const rr = R(o.seed || 1), bh = o.bh || 11, mortar = o.mortarW ?? 2, sl = bh * 2.3, hl = bh * 1.05;
    const base = o.base || '#9a4a32', head = o.header || shade(base, -0.35), mc = o.mortar || '#b8a48a';
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = C2(mc); ctx.fillRect(x, y, w, h);
    let row = 0;
    for (let yy = y + h; yy > y - bh; yy -= bh + mortar, row++) {
        let xx = x - (row % 2 ? (sl + hl) / 2 + mortar : 0) - rr.f(0, 4);
        let k = 0;
        while (xx < x + w) {
            const isH = (k % 2) === 1, bw = isH ? hl : sl;
            const c = isH ? jit(head, rr, 0.12, 0.05) : jit(base, rr, 0.11, 0.06);
            ctx.fillStyle = C2(c); ctx.fillRect(xx, yy - bh, bw, bh);
            // face variation: slight top light, bottom shade, occasional chips
            ctx.fillStyle = C2(shade(c, 0.12), 0.5); ctx.fillRect(xx, yy - bh, bw, 2);
            ctx.fillStyle = C2(shade(c, -0.25), 0.45); ctx.fillRect(xx, yy - 2, bw, 2);
            if (isH && rr.ch(0.5)) { ctx.fillStyle = C2('#e0d0ff', 0.08); ctx.fillRect(xx + 1, yy - bh + 1, bw - 2, bh * 0.4); } // glaze sheen
            if (rr.ch(0.06)) { ctx.fillStyle = C2(mc, 0.8); ctx.beginPath(); ctx.arc(xx + (rr.ch(0.5) ? 0 : bw), yy - bh * rr.r(), rr.f(1.5, 4), 0, TAU); ctx.fill(); }
            xx += bw + mortar; k++;
        }
    }
    // weathering: large-scale tonal variation, soot from the top, damp at the base, repointing patches
    mottleArea(ctx, x, y, w, h, o.mottle ?? 0.35, 'multiply', 'mottle', 2.2);
    mottleArea(ctx, x, y, w, h, 0.12, 'screen', 'mottle', 0.8);
    if (o.soot !== 0) streaks(ctx, x, y, w, h, Math.round(w / 40 * (o.soot ?? 1)), '#2a1a14', 0.22, rr, 0.5);
    vgrad(ctx, x, y + h * 0.75, w, h * 0.25, [[0, 'rgba(30,40,20,0)'], [1, 'rgba(30,40,20,0.35)']], 'multiply');
    for (let i = 0; i < (o.patches ?? 3); i++) { const px = x + rr.r() * w, py = y + rr.r() * h; ctx.fillStyle = C2(shade(base, rr.f(-0.15, 0.15)), 0.35); ctx.beginPath(); ctx.ellipse(px, py, rr.f(20, 60), rr.f(14, 40), 0, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// clapboard (wooden) siding for poorer / older houses and sheds
function clapboard(ctx, x, y, w, h, o = {}) {
    const rr = R(o.seed || 2), bh = o.bh || 16, base = o.base || '#7a6a58';
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    for (let yy = y; yy < y + h; yy += bh) {
        const c = jit(base, rr, 0.08, 0.03);
        ctx.fillStyle = C2(c); ctx.fillRect(x, yy, w, bh);
        ctx.fillStyle = C2(shade(c, -0.4), 0.8); ctx.fillRect(x, yy + bh - 3, w, 3);
        ctx.fillStyle = C2(shade(c, 0.2), 0.4); ctx.fillRect(x, yy, w, 2);
        for (let k = 0; k < w / 120; k++) { const jx = x + rr.r() * w; ctx.fillStyle = C2(shade(c, -0.3), 0.6); ctx.fillRect(jx, yy, 2, bh); }
    }
    mottleArea(ctx, x, y, w, h, 0.4, 'multiply', 'mottle', 1.6);
    streaks(ctx, x, y, w, h, Math.round(w / 30), '#2a2018', 0.25, rr, 0.7);
    ctx.restore();
}
// ------------------------------------------------------------------ windows
function sashWindow(ctx, x, y, w, h, o = {}) {
    // (x, y) top-left of the opening; 12-over-12 or 9-over-9 sash; stone lintel and sill; paneled shutters
    const rr = R(o.seed || 3), frame = o.frame || '#ece4d2', trimS = o.stone || '#d8d0c0';
    const sh = o.shutter, state = o.state || 'open';
    // shutters (open = beside the window, flat against the wall)
    const shw = w * 0.5;
    const drawShutter = (sx, sy, sw, shh, ang = 0, pivotX = sx) => {
        ctx.save(); ctx.translate(pivotX, sy); ctx.rotate(ang); ctx.translate(-pivotX, -sy);
        const c = jit(sh, rr, 0.06);
        ctx.fillStyle = C2(shade(c, -0.45), 0.6); ctx.fillRect(sx + 4, sy + 5, sw, shh);     // shadow on the wall
        ctx.fillStyle = C2(c); ctx.fillRect(sx, sy, sw, shh);
        const np = o.panels || 3, ph = (shh - 10) / np;
        for (let i = 0; i < np; i++) {
            const py = sy + 5 + i * ph;
            ctx.fillStyle = C2(shade(c, -0.25)); ctx.fillRect(sx + 5, py + 3, sw - 10, ph - 6);
            ctx.fillStyle = C2(shade(c, 0.12)); ctx.fillRect(sx + 7, py + 5, sw - 14, ph - 10);
            ctx.fillStyle = C2(shade(c, 0.25), 0.5); ctx.fillRect(sx + 7, py + 5, sw - 14, 2);
        }
        // peeling paint
        for (let i = 0; i < (o.peel ?? 4); i++) { ctx.fillStyle = C2('#8a7a64', 0.7); ctx.beginPath(); ctx.ellipse(sx + rr.r() * sw, sy + rr.r() * shh, rr.f(2, 7), rr.f(1, 4), rr.r() * 3, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = C2(shade(c, -0.6), 0.8); ctx.lineWidth = 1.5; ctx.strokeRect(sx, sy, sw, shh);
        // iron hinge straps
        ctx.fillStyle = C2('#2a2420', 0.9); ctx.fillRect(sx, sy + shh * 0.18, sw * 0.45, 3); ctx.fillRect(sx, sy + shh * 0.8, sw * 0.45, 3);
        ctx.restore();
    };
    if (sh && state === 'open') { drawShutter(x - shw - 6, y - 2, shw, h + 4); drawShutter(x + w + 6, y - 2, shw, h + 4); }
    // stone lintel (flat jack arch with keystone) and sill
    ctx.fillStyle = C2(shade(trimS, -0.5), 0.5); ctx.fillRect(x - 10, y - 22 + 5, w + 24, 22);
    ctx.fillStyle = C2(trimS); ctx.beginPath(); ctx.moveTo(x - 12, y - 22); ctx.lineTo(x + w + 12, y - 22); ctx.lineTo(x + w + 6, y); ctx.lineTo(x - 6, y); ctx.fill();
    ctx.fillStyle = C2(shade(trimS, 0.15)); ctx.fillRect(x + w / 2 - 9, y - 26, 18, 26);
    ctx.strokeStyle = C2(shade(trimS, -0.35), 0.6); ctx.lineWidth = 1; ctx.strokeRect(x + w / 2 - 9, y - 26, 18, 26);
    mottleArea(ctx, x - 12, y - 26, w + 24, 26, 0.3);
    // reveal (depth of the opening)
    ctx.fillStyle = C2('#2a221c'); ctx.fillRect(x, y, w, h);
    // glass
    const lit = o.lit || 0;
    const gx = x + 5, gy = y + 4, gw = w - 10, gh = h - 8;
    ctx.fillStyle = lg(ctx, 0, gy, 0, gy + gh, [[0, mixc('#3a4656', '#d8a050', lit)], [1, mixc('#141820', '#a06028', lit)]]); ctx.fillRect(gx, gy, gw, gh);
    if (o.curtain) { ctx.fillStyle = C2(mix(o.curtain, '#ffd890', lit * 0.5), 0.85); ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + gw * 0.3, gy + gh * 0.4, gx + gw * 0.12, gy + gh); ctx.lineTo(gx, gy + gh); ctx.fill(); ctx.beginPath(); ctx.moveTo(gx + gw, gy); ctx.quadraticCurveTo(gx + gw * 0.72, gy + gh * 0.4, gx + gw * 0.86, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.fill(); }
    if (o.face) o.face(ctx, gx, gy, gw, gh);   // someone at the window
    // sky reflection: a diagonal sheen across some panes
    ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();
    ctx.globalAlpha = (o.reflect ?? 0.35) * (1 - lit * 0.7); ctx.fillStyle = lg(ctx, gx, gy, gx + gw, gy + gh, [[0, 'rgba(200,215,230,0.9)'], [0.35, 'rgba(160,180,200,0.2)'], [0.5, 'rgba(160,180,200,0)'], [0.62, 'rgba(200,210,220,0.35)'], [1, 'rgba(0,0,0,0)']]);
    ctx.fillRect(gx, gy, gw, gh); ctx.restore();
    // sashes and muntins
    const cols = o.cols || 3, rowsEach = o.rowsEach || 4;
    ctx.fillStyle = C2(frame);
    ctx.fillRect(x, y, w, 5); ctx.fillRect(x, y + h - 6, w, 6); ctx.fillRect(x, y, 5, h); ctx.fillRect(x + w - 5, y, 5, h);
    ctx.fillRect(x, y + h / 2 - 3, w, 7);   // meeting rail
    for (let s = 0; s < 2; s++) {
        const sy = y + s * h / 2, shh = h / 2;
        for (let i = 1; i < cols; i++) ctx.fillRect(x + i * w / cols - 1.2, sy, 2.6, shh);
        for (let i = 1; i < rowsEach; i++) ctx.fillRect(x, sy + i * shh / rowsEach - 1.2, w, 2.6);
    }
    // individual pane tints (old crown glass) and broken panes
    for (let s = 0; s < 2; s++) for (let i = 0; i < cols; i++) for (let j = 0; j < rowsEach; j++) {
        const px = x + i * w / cols + 2, py = y + s * h / 2 + j * h / 2 / rowsEach + 2, pw = w / cols - 4, ph = h / 2 / rowsEach - 4;
        if (rr.ch(0.25)) { ctx.fillStyle = C2(rr.ch(0.5) ? '#ffffff' : '#000000', 0.06); ctx.fillRect(px, py, pw, ph); }
        if (o.broken && rr.ch(o.broken)) { ctx.fillStyle = C2('#0a0a0e'); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + pw * rr.r(), py); ctx.lineTo(px + pw * 0.5, py + ph * rr.f(0.4, 1)); ctx.lineTo(px, py + ph * rr.r()); ctx.fill(); }
    }
    ctx.strokeStyle = C2(shade(frame, -0.45), 0.5); ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    // sill
    ctx.fillStyle = C2(shade(trimS, -0.5), 0.5); ctx.fillRect(x - 6, y + h + 8, w + 16, 8);
    ctx.fillStyle = C2(trimS); ctx.fillRect(x - 10, y + h, w + 20, 9);
    ctx.fillStyle = C2(shade(trimS, 0.2)); ctx.fillRect(x - 10, y + h, w + 20, 2);
    if (o.box) {   // window box with flowers / herbs
        ctx.fillStyle = C2('#5a3a24'); ctx.fillRect(x - 4, y + h - 18, w + 8, 18);
        for (let i = 0; i < 9; i++) { const fx = x + i * w / 8, fy = y + h - 18; ctx.fillStyle = C2(jit('#4a6a30', rr, 0.2)); ctx.beginPath(); ctx.ellipse(fx, fy - 6, 10, 9, 0, 0, TAU); ctx.fill(); if (rr.ch(0.5)) { ctx.fillStyle = C2(rr.pick(['#c84a3a', '#e8c040', '#e8e0f0'])); ctx.beginPath(); ctx.arc(fx + rr.f(-5, 5), fy - 10 + rr.f(-4, 4), 3.4, 0, TAU); ctx.fill(); } }
    }
    if (sh && state === 'closed') { drawShutter(x, y - 2, shw, h + 4); drawShutter(x + shw, y - 2, shw, h + 4); }
    if (sh && state === 'broken') { drawShutter(x - shw - 6, y - 2, shw, h + 4); drawShutter(x + w * 0.55, y + 10, shw, h + 4, 0.35, x + w * 0.55 + shw); }
    if (sh && state === 'half') { drawShutter(x - shw - 6, y - 2, shw, h + 4); drawShutter(x + shw * 0.8, y - 2, shw, h + 4); }
}
// ------------------------------------------------------------------ doors
function door(ctx, x, y, w, h, o = {}) {
    // (x, y) = bottom-left of the opening at the top step; paneled door, fanlight, surround, marble steps
    const rr = R(o.seed || 4), dc = o.color || '#3a2a20', tr = o.trim || '#ece4d2', st = o.step || '#d8d4cc';
    const top = y - h;
    // surround: pilasters + entablature (+ pediment for richer houses)
    ctx.fillStyle = C2(shade(tr, -0.5), 0.5); ctx.fillRect(x - 18, top - (o.fan ? w * 0.5 : 0) - 30, w + 44, h + (o.fan ? w * 0.5 : 0) + 34);
    ctx.fillStyle = C2(tr); ctx.fillRect(x - 22, top - (o.fan ? w * 0.5 : 0) - 34, w + 44, h + (o.fan ? w * 0.5 : 0) + 34);
    ctx.fillStyle = C2(shade(tr, -0.12)); ctx.fillRect(x - 16, top - (o.fan ? w * 0.5 : 0) - 26, 8, h + (o.fan ? w * 0.5 : 0) + 26); ctx.fillRect(x + w + 8, top - (o.fan ? w * 0.5 : 0) - 26, 8, h + (o.fan ? w * 0.5 : 0) + 26);
    if (o.pediment) { const py = top - (o.fan ? w * 0.5 : 0) - 34; ctx.fillStyle = C2(tr); ctx.beginPath(); ctx.moveTo(x - 30, py); ctx.lineTo(x + w / 2, py - 40); ctx.lineTo(x + w + 30, py); ctx.fill(); ctx.strokeStyle = C2(shade(tr, -0.4), 0.6); ctx.lineWidth = 2; ctx.stroke(); }
    // fanlight
    if (o.fan) {
        const cx = x + w / 2, cy = top, r = w / 2;
        ctx.fillStyle = C2('#1a2230'); ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 0); ctx.fill();
        ctx.strokeStyle = C2(tr); ctx.lineWidth = 3; for (let i = 0; i <= 6; i++) { const a = Math.PI + i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.stroke(); }
        ctx.beginPath(); ctx.arc(cx, cy, r * 0.4, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 0); ctx.stroke();
    } else if (o.transom !== false) {
        ctx.fillStyle = C2('#1a2230'); ctx.fillRect(x, top - 26, w, 22); ctx.fillStyle = C2(tr); for (let i = 1; i < 4; i++) ctx.fillRect(x + i * w / 4 - 1, top - 26, 3, 22);
    }
    // the door: open (dark interior + leaf swung), ajar or shut
    const op = o.open || 0;
    ctx.fillStyle = C2(o.inside || '#120c0a'); ctx.fillRect(x, top, w, h);
    if (o.insideLight) { ctx.fillStyle = rg(ctx, x + w / 2, y - h * 0.4, 0, h * 0.7, [[0, col(o.insideLight, 0.8)], [1, col(o.insideLight, 0)]]); ctx.fillRect(x, top, w, h); }
    const lw = w * (1 - op * 0.82);
    const c = dc;
    ctx.fillStyle = C2(c); ctx.fillRect(x, top, lw, h);
    // six raised panels (two small on top, four tall)
    const pr = [[0.08, 0.06, 0.18], [0.3, 0.06, 0.34], [0.69, 0.06, 0.26]];
    for (const [py, pmx, phh] of pr) for (let s = 0; s < 2; s++) {
        const px = x + lw * (s ? 0.54 : 0.1), pw = lw * 0.36, pyy = top + h * py, pph = h * phh;
        ctx.fillStyle = C2(shade(c, -0.3)); ctx.fillRect(px, pyy, pw, pph);
        ctx.fillStyle = C2(shade(c, 0.1)); ctx.fillRect(px + 4, pyy + 4, pw - 8, pph - 8);
        ctx.fillStyle = C2(shade(c, 0.28), 0.5); ctx.fillRect(px + 4, pyy + 4, pw - 8, 2); ctx.fillRect(px + 4, pyy + 4, 2, pph - 8);
    }
    mottleArea(ctx, x, top, lw, h, 0.4);
    streaks(ctx, x, top, lw, h, 6, '#1a120c', 0.2, rr, 0.6);
    // brass knocker + knob, keyhole
    if (op < 0.5) {
        ctx.fillStyle = C2('#b89a50'); ctx.beginPath(); ctx.arc(x + lw / 2, top + h * 0.33, 6, 0, TAU); ctx.fill();
        ctx.strokeStyle = C2('#b89a50'); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + lw / 2, top + h * 0.33 + 12, 9, 0, Math.PI); ctx.stroke();
        ctx.fillStyle = C2('#c8aa60'); ctx.beginPath(); ctx.arc(x + lw * 0.86, top + h * 0.56, 5, 0, TAU); ctx.fill();
    }
    if (o.mark) {   // a chalk cross / "sick" mark painted on the door
        ctx.save(); ctx.strokeStyle = C2(o.mark === 'yellow' ? '#d8b840' : '#e8e4d8', 0.9); ctx.lineWidth = 7; ctx.lineCap = 'round';
        const mx = x + lw * 0.5, my = top + h * 0.48; ctx.beginPath(); ctx.moveTo(mx - 26, my - 30); ctx.lineTo(mx + 24, my + 28); ctx.moveTo(mx + 26, my - 28); ctx.lineTo(mx - 22, my + 30); ctx.stroke(); ctx.restore();
    }
    if (o.crepe) {  // black mourning crepe on the door
        ctx.fillStyle = C2('#0e0c0e'); ctx.beginPath(); ctx.moveTo(x + lw * 0.35, top + 20); ctx.quadraticCurveTo(x + lw * 0.2, top + 90, x + lw * 0.3, top + 150); ctx.lineTo(x + lw * 0.42, top + 40); ctx.lineTo(x + lw * 0.58, top + 40); ctx.lineTo(x + lw * 0.72, top + 160); ctx.quadraticCurveTo(x + lw * 0.8, top + 90, x + lw * 0.65, top + 20); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + lw / 2, top + 30, 22, 14, 0, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = C2(shade(c, -0.6), 0.9); ctx.lineWidth = 2; ctx.strokeRect(x, top, lw, h);
    // marble steps
    const ns = o.steps ?? 3;
    for (let i = 0; i < ns; i++) {
        const sw = w + 40 + i * 26, sx = x + w / 2 - sw / 2, sy = y + i * 16;
        ctx.fillStyle = C2(jit(st, rr, 0.04)); ctx.fillRect(sx, sy, sw, 16);
        ctx.fillStyle = C2(shade(st, 0.2)); ctx.fillRect(sx, sy, sw, 3);
        ctx.fillStyle = C2(shade(st, -0.35)); ctx.fillRect(sx, sy + 13, sw, 3);
        mottleArea(ctx, sx, sy, sw, 16, 0.3);
    }
    // iron boot scraper
    ctx.strokeStyle = C2('#1e1a18'); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + w + 30, y + ns * 16); ctx.lineTo(x + w + 30, y + ns * 16 - 18); ctx.lineTo(x + w + 50, y + ns * 16 - 18); ctx.lineTo(x + w + 50, y + ns * 16); ctx.stroke();
}
// ------------------------------------------------------------------ cornice, roof, dormers, chimneys
function cornice(ctx, x, y, w, o = {}) {
    const tr = o.trim || '#e4dccb', h = o.h || 34;
    ctx.fillStyle = C2(shade(tr, -0.55), 0.6); ctx.fillRect(x - 10, y + h, w + 20, 14);     // shadow under the cornice
    ctx.fillStyle = C2(tr); ctx.fillRect(x - 14, y, w + 28, h);
    ctx.fillStyle = C2(shade(tr, 0.15)); ctx.fillRect(x - 14, y, w + 28, 6);
    ctx.fillStyle = C2(shade(tr, -0.2)); ctx.fillRect(x - 14, y + h - 12, w + 28, 12);
    for (let i = 0; i < w / 14; i++) { ctx.fillStyle = C2(shade(tr, -0.45)); ctx.fillRect(x - 10 + i * 14, y + h - 12, 7, 9); }   // dentils
    mottleArea(ctx, x - 14, y, w + 28, h, 0.35);
}
function roof(ctx, x, y, w, rh, o = {}) {
    // pitched roof seen from the street (front slope) with wooden shingles, dormers and chimneys
    const rr = R(o.seed || 5), base = o.color || '#4a3a34';
    ctx.save(); ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x + w + 10, y); ctx.lineTo(x + w - 6, y - rh); ctx.lineTo(x + 6, y - rh); ctx.closePath(); ctx.clip();
    for (let yy = y; yy > y - rh - 12; yy -= 10) for (let xx = x - 20 + rr.r() * 10; xx < x + w + 20; xx += rr.f(9, 16)) { ctx.fillStyle = C2(jit(base, rr, 0.18, 0.04)); ctx.fillRect(xx, yy - 12, rr.f(8, 15), 12); ctx.fillStyle = C2('#000', 0.25); ctx.fillRect(xx, yy - 2, 16, 2); }
    vgrad(ctx, x - 10, y - rh, w + 20, rh, [[0, 'rgba(255,240,210,0.18)'], [1, 'rgba(0,0,0,0.25)']]);
    mottleArea(ctx, x - 10, y - rh, w + 20, rh, 0.4);
    ctx.restore();
    // dormers
    for (const d of (o.dormers || [])) {
        const dx = x + d * w, dw = o.dw || 70, dh = rh * 0.75, dy = y - 6;
        ctx.fillStyle = C2(shade(base, -0.2)); ctx.beginPath(); ctx.moveTo(dx - dw / 2 - 12, dy - dh); ctx.lineTo(dx, dy - dh - 34); ctx.lineTo(dx + dw / 2 + 12, dy - dh); ctx.fill();
        ctx.fillStyle = C2(o.trim || '#e4dccb'); ctx.fillRect(dx - dw / 2 - 6, dy - dh, dw + 12, dh);
        sashWindow(ctx, dx - dw / 2 + 6, dy - dh + 14, dw - 12, dh - 26, { seed: rr.i(1, 999), cols: 2, rowsEach: 3, lit: o.lit && rr.ch(0.5) ? o.lit : 0, reflect: 0.25 });
    }
    // chimneys
    for (const c of (o.chimneys || [])) {
        const cx = x + c * w, cw = 56, chh = rh + 70;
        brickWall(ctx, cx - cw / 2, y - chh, cw, chh - rh * 0.3, { seed: rr.i(1, 999), base: o.brick || '#8a4430', bh: 9, soot: 2.5, patches: 0 });
        ctx.fillStyle = C2('#e4dccb'); ctx.fillRect(cx - cw / 2 - 5, y - chh, cw + 10, 8);
        ctx.fillStyle = C2('#2a1e18'); ctx.fillRect(cx - cw / 2 + 6, y - chh - 14, 14, 14); ctx.fillRect(cx + 4, y - chh - 18, 14, 18);
        vgrad(ctx, cx - cw / 2, y - chh, cw, 40, [[0, 'rgba(10,6,4,0.55)'], [1, 'rgba(10,6,4,0)']]);
    }
}
// ------------------------------------------------------------------ the rowhouse
function rowhouse(ctx, x, baseY, o = {}) {
    // flat elevation of a Philadelphia rowhouse; o: w, floors, fh (floor height), brick, trim, shutter, doorAt (0..1), shop, seed, wood
    const rr = R(o.seed || 7), w = o.w || 300, fl = o.floors || 3, fh = o.fh || 190, ground = o.gh || fh * 1.08;
    const wallH = ground + fh * (fl - 1) + 40, top = baseY - wallH;
    if (o.wood) clapboard(ctx, x, top, w, wallH, { seed: rr.i(1, 999), base: o.wood });
    else brickWall(ctx, x, top, w, wallH, { seed: rr.i(1, 999), base: o.brick || rr.pick(['#9a4a32', '#8a4030', '#a2563a', '#93503c', '#7e3a2c']), bh: o.bh || 10, soot: o.soot ?? 1 });
    // water table (stone band at the base) and belt course between floors
    ctx.fillStyle = C2(o.stone || '#b8b0a2'); ctx.fillRect(x, baseY - 40, w, 40); mottleArea(ctx, x, baseY - 40, w, 40, 0.45);
    ctx.fillStyle = C2('#000', 0.3); ctx.fillRect(x, baseY - 42, w, 3);
    if (!o.wood) for (let f = 1; f < fl; f++) { const by = baseY - ground - fh * (f - 1) - 6; ctx.fillStyle = C2(shade(o.brick || '#9a4a32', -0.15)); ctx.fillRect(x, by - 8, w, 8); ctx.fillStyle = C2('#000', 0.18); ctx.fillRect(x, by, w, 3); }
    // cellar hatch / grate
    if (!o.shop && rr.ch(0.6)) { ctx.fillStyle = C2('#1a1410'); ctx.fillRect(x + w * 0.65, baseY - 30, 50, 22); ctx.strokeStyle = C2('#3a3028'); ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x + w * 0.65 + i * 12 + 4, baseY - 30); ctx.lineTo(x + w * 0.65 + i * 12 + 4, baseY - 8); ctx.stroke(); } }
    // ground floor: door + window or shopfront
    const dW = o.dw || 74, dH = o.dh || 160, dX = x + w * (o.doorAt ?? 0.22) - dW / 2;
    const winW = o.winW || 86, winH = o.winH || 138;
    const shut = o.shutter || rr.pick(['#2e4a3a', '#3a3a3e', '#5a2a24', '#2a3a4a', '#4a4a38']);
    if (o.shop) {
        // a shop: projecting bow window with small panes, goods inside, signboard above
        const sx = x + w * 0.42, sw = w * 0.5, sy = baseY - ground + 46, sh = ground - 110;
        ctx.fillStyle = C2(shade(o.trim || '#d8d0c0', -0.5), 0.5); ctx.fillRect(sx + 6, sy - 10, sw + 6, sh + 30);
        ctx.fillStyle = C2(o.shopColor || '#2a3a30'); ctx.fillRect(sx - 8, sy - 16, sw + 16, sh + 28);
        ctx.fillStyle = lg(ctx, 0, sy, 0, sy + sh, [[0, mixc('#32302a', '#e0a050', o.lit || 0)], [1, mixc('#16120e', '#a06020', o.lit || 0)]]); ctx.fillRect(sx, sy, sw, sh);
        if (o.goods) o.goods(ctx, sx, sy, sw, sh, rr);
        ctx.fillStyle = C2(shade(o.shopColor || '#2a3a30', 0.3)); for (let i = 1; i < 6; i++) ctx.fillRect(sx + i * sw / 6 - 1, sy, 2.5, sh); for (let j = 1; j < 4; j++) ctx.fillRect(sx, sy + j * sh / 4 - 1, sw, 2.5);
        ctx.save(); ctx.globalAlpha = 0.3 * (1 - (o.lit || 0)); ctx.fillStyle = lg(ctx, sx, sy, sx + sw, sy + sh, [[0, 'rgba(220,230,240,0.8)'], [0.4, 'rgba(0,0,0,0)'], [0.6, 'rgba(220,230,240,0.3)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(sx, sy, sw, sh); ctx.restore();
        // signboard band
        const by = baseY - ground + 4;
        ctx.fillStyle = C2(o.boardColor || '#1e2a22'); ctx.fillRect(x + w * 0.06, by, w * 0.88, 34);
        ctx.strokeStyle = C2('#c8a858'); ctx.lineWidth = 2; ctx.strokeRect(x + w * 0.06 + 4, by + 4, w * 0.88 - 8, 26);
        if (o.shopName) { ctx.fillStyle = C2('#e0c878'); ctx.font = `600 ${18}px Cinzel, serif`; ctx.textAlign = 'center'; ctx.fillText(o.shopName, x + w / 2, by + 24); }
        // shop stoop
        ctx.fillStyle = C2('#cfcac0'); ctx.fillRect(sx - 14, baseY - 12, sw + 28, 12);
    } else {
        const wx = x + w * 0.62 - winW / 2;
        sashWindow(ctx, wx, baseY - ground + 36, winW, winH * 1.02, { seed: rr.i(1, 999), shutter: shut, state: (o.states || [])[0] || 'open', lit: o.lit && rr.ch(0.6) ? o.lit : 0, curtain: rr.ch(0.5) ? rr.pick(['#e8e0d0', '#c8b890', '#9a4a3a']) : null, box: rr.ch(0.3), broken: o.broken });
    }
    door(ctx, dX, baseY - 40, dW, dH, { seed: rr.i(1, 999), color: o.doorColor || rr.pick(['#2a3a2e', '#3a2418', '#1e2430', '#4a2a22', '#2e2a26']), fan: o.fan ?? rr.ch(0.4), pediment: o.pediment, open: o.open || 0, mark: o.mark, crepe: o.crepe, insideLight: o.doorLight, steps: 3 });
    // upper floors: 2-3 windows each
    const nW = o.nWin || (w > 280 ? 3 : 2);
    for (let f = 1; f < fl; f++) {
        const wy = baseY - ground - fh * f + 40, hh = winH * (f === fl - 1 ? 0.86 : 1);
        for (let i = 0; i < nW; i++) {
            const wx = x + w * (i + 0.5) / nW - winW * 0.42;
            const st = (o.states || [])[f * 3 + i] || (o.shutAll ? 'closed' : rr.ch(o.closedP ?? 0.2) ? 'closed' : 'open');
            sashWindow(ctx, wx, wy, winW * 0.84, hh, { seed: rr.i(1, 999), shutter: f === fl - 1 && rr.ch(0.5) ? null : shut, state: st, lit: o.lit && rr.ch(0.5) ? o.lit : 0, curtain: rr.ch(0.6) ? rr.pick(['#e8e0d0', '#d8c8a0', '#8a3a30', '#e8e0d0']) : null, box: rr.ch(0.15), broken: o.broken, face: o.faces && o.faces[f * 3 + i] });
        }
    }
    cornice(ctx, x, top - 4, w, { trim: o.trim });
    if (o.roof !== false) roof(ctx, x, top - 4, w, o.rh || 110, { seed: rr.i(1, 999), dormers: o.dormers ?? (w > 260 ? [0.5] : [0.5]), chimneys: o.chimneys ?? [rr.ch(0.5) ? 0.08 : 0.92], lit: o.lit, brick: o.brick, color: o.roofColor });
    // downpipe (leader) with a lead head
    if (o.pipe !== false) { const px = x + w - 10; ctx.fillStyle = C2('#3a3a3c'); ctx.fillRect(px, top + 30, 7, wallH - 30); ctx.fillStyle = C2('#4a4a4e'); ctx.fillRect(px - 6, top + 26, 19, 16); }
    // party wall line (a thin shadow between houses)
    ctx.fillStyle = C2('#000', 0.35); ctx.fillRect(x, top - 4, 3, wallH + 4);
    return { top, wallH };
}
// ------------------------------------------------------------------ hanging signs
function hangingSign(ctx, x, y, o = {}) {
    // iron bracket from the wall at x going right, a board hanging from it
    const len = o.len || 120, bw = o.w || 100, bh = o.h || 70, bc = o.color || '#2a3a2e';
    ctx.strokeStyle = C2('#1a1614'); ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.moveTo(x, y + 40); ctx.quadraticCurveTo(x + len * 0.3, y + 4, x + len * 0.7, y); ctx.stroke();
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x + len * 0.35, y + 14, 10, 0, TAU); ctx.stroke();
    const bx = x + len - bw / 2 - 10, by = y + 14;
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx + 14, y); ctx.lineTo(bx + 14, by); ctx.moveTo(bx + bw - 14, y); ctx.lineTo(bx + bw - 14, by); ctx.stroke();
    ctx.fillStyle = C2('#000', 0.3); ctx.fillRect(bx + 6, by + 6, bw, bh);
    ctx.fillStyle = C2(bc); ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = C2('#c8a858', 0.9); ctx.lineWidth = 2.5; ctx.strokeRect(bx + 5, by + 5, bw - 10, bh - 10);
    if (o.icon) o.icon(ctx, bx + bw / 2, by + bh / 2, Math.min(bw, bh) * 0.32);
    if (o.text) { ctx.fillStyle = C2('#e8d08a'); ctx.font = `700 ${o.fs || 13}px Cinzel, serif`; ctx.textAlign = 'center'; ctx.fillText(o.text, bx + bw / 2, by + bh - 10); }
    mottleArea(ctx, bx, by, bw, bh, 0.45);
}
const ICONS = {
    barrel(ctx, x, y, s) { ctx.fillStyle = C2('#b08048'); ctx.beginPath(); ctx.ellipse(x, y - 4, s * 0.7, s, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = C2('#2a1a10'); ctx.lineWidth = 2.5; for (const k of [-0.55, 0.55]) { ctx.beginPath(); ctx.moveTo(x - s * 0.66, y - 4 + k * s); ctx.lineTo(x + s * 0.66, y - 4 + k * s); ctx.stroke(); } },
    mortar(ctx, x, y, s) { ctx.fillStyle = C2('#d8c890'); ctx.beginPath(); ctx.moveTo(x - s, y - s * 0.6); ctx.lineTo(x + s, y - s * 0.6); ctx.quadraticCurveTo(x + s * 0.8, y + s * 0.6, x, y + s * 0.6); ctx.quadraticCurveTo(x - s * 0.8, y + s * 0.6, x - s, y - s * 0.6); ctx.fill(); ctx.strokeStyle = C2('#d8c890'); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + s * 0.2, y - s * 0.3); ctx.lineTo(x + s * 0.9, y - s * 1.2); ctx.stroke(); },
    loaf(ctx, x, y, s) { ctx.fillStyle = C2('#c89048'); ctx.beginPath(); ctx.ellipse(x, y - 4, s * 1.1, s * 0.6, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = C2('#6a4020'); ctx.lineWidth = 2; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x + i * s * 0.45 - 5, y - s * 0.4); ctx.lineTo(x + i * s * 0.45 + 5, y + s * 0.2 - 6); ctx.stroke(); } },
    boot(ctx, x, y, s) { ctx.fillStyle = C2('#d8c078'); ctx.beginPath(); ctx.moveTo(x - s * 0.4, y - s); ctx.lineTo(x + s * 0.2, y - s); ctx.lineTo(x + s * 0.2, y + s * 0.2); ctx.lineTo(x + s, y + s * 0.3); ctx.lineTo(x + s, y + s * 0.6); ctx.lineTo(x - s * 0.4, y + s * 0.6); ctx.fill(); },
    ship(ctx, x, y, s) { ctx.fillStyle = C2('#d8c078'); ctx.beginPath(); ctx.moveTo(x - s, y + s * 0.2); ctx.lineTo(x + s, y + s * 0.2); ctx.lineTo(x + s * 0.7, y + s * 0.6); ctx.lineTo(x - s * 0.7, y + s * 0.6); ctx.fill(); ctx.fillRect(x - 1.5, y - s, 3, s * 1.2); ctx.beginPath(); ctx.moveTo(x + 3, y - s); ctx.lineTo(x + s * 0.7, y); ctx.lineTo(x + 3, y); ctx.fill(); },
    key(ctx, x, y, s) { ctx.strokeStyle = C2('#d8c078'); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x - s * 0.5, y, s * 0.35, 0, TAU); ctx.moveTo(x - s * 0.15, y); ctx.lineTo(x + s, y); ctx.lineTo(x + s, y + s * 0.3); ctx.moveTo(x + s * 0.7, y); ctx.lineTo(x + s * 0.7, y + s * 0.25); ctx.stroke(); },
    cup(ctx, x, y, s) { ctx.fillStyle = C2('#d8c078'); ctx.beginPath(); ctx.moveTo(x - s * 0.6, y - s * 0.7); ctx.lineTo(x + s * 0.6, y - s * 0.7); ctx.lineTo(x + s * 0.4, y + s * 0.5); ctx.lineTo(x - s * 0.4, y + s * 0.5); ctx.fill(); ctx.strokeStyle = C2('#d8c078'); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + s * 0.65, y - s * 0.1, s * 0.3, -1.4, 1.4); ctx.stroke(); },
};
// ------------------------------------------------------------------ props
function barrel(ctx, x, y, s = 1, o = {}) {
    const rr = R(o.seed || 9), w = 58 * s, h = 84 * s, c = o.color || '#8a5a32';
    if (o.lying) {
        ctx.save(); ctx.translate(x, y - w * 0.5); ctx.rotate(o.rot || 0);
        ctx.fillStyle = C2('#000', 0.3); ctx.beginPath(); ctx.ellipse(6, w * 0.5, h * 0.55, 6 * s, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = C2(c); ctx.beginPath(); ctx.moveTo(-h / 2, -w * 0.42); ctx.quadraticCurveTo(0, -w * 0.56, h / 2, -w * 0.42); ctx.lineTo(h / 2, w * 0.42); ctx.quadraticCurveTo(0, w * 0.56, -h / 2, w * 0.42); ctx.fill();
        for (let i = -3; i <= 3; i++) { ctx.strokeStyle = C2(shade(c, -0.35), 0.6); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-h / 2, i * w * 0.12); ctx.quadraticCurveTo(0, i * w * 0.15, h / 2, i * w * 0.12); ctx.stroke(); }
        ctx.fillStyle = lg(ctx, 0, -w / 2, 0, w / 2, [[0, 'rgba(255,230,190,0.3)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.45)']]); ctx.fill();
        for (const k of [-0.36, -0.22, 0.22, 0.36]) { ctx.fillStyle = C2('#2a2420'); ctx.fillRect(k * h - 3 * s, -w * 0.52, 6 * s, w * 1.04); }
        ctx.fillStyle = C2(shade(c, 0.1)); ctx.beginPath(); ctx.ellipse(h / 2, 0, 10 * s, w * 0.42, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = C2('#2a2420'); ctx.lineWidth = 3 * s; ctx.stroke();
        ctx.restore(); return;
    }
    ctx.fillStyle = C2('#000', 0.28); ctx.beginPath(); ctx.ellipse(x + 10 * s, y, w * 0.7, 9 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = C2(jit(c, rr, 0.06)); ctx.beginPath(); ctx.moveTo(x - w * 0.42, y - h); ctx.quadraticCurveTo(x - w * 0.56, y - h / 2, x - w * 0.42, y); ctx.lineTo(x + w * 0.42, y); ctx.quadraticCurveTo(x + w * 0.56, y - h / 2, x + w * 0.42, y - h); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    for (let i = -4; i <= 4; i++) { ctx.strokeStyle = C2(shade(c, rr.f(-0.4, -0.15)), 0.6); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + i * w * 0.1, y - h); ctx.quadraticCurveTo(x + i * w * 0.13, y - h / 2, x + i * w * 0.1, y); ctx.stroke(); }
    ctx.fillStyle = lg(ctx, x - w / 2, 0, x + w / 2, 0, [[0, 'rgba(255,230,190,0.28)'], [0.35, 'rgba(255,230,190,0.05)'], [0.7, 'rgba(0,0,0,0.2)'], [1, 'rgba(0,0,0,0.5)']]); ctx.fillRect(x - w, y - h, w * 2, h);
    mottleArea(ctx, x - w, y - h, w * 2, h, 0.4);
    ctx.restore();
    for (const k of [0.1, 0.26, 0.74, 0.9]) { ctx.fillStyle = C2('#2a2622'); const yy = y - h * k; ctx.beginPath(); ctx.ellipse(x, yy, w * (0.45 + 0.08 * Math.sin(Math.PI * k)), 4 * s, 0, 0, Math.PI); ctx.lineTo(x - w * (0.45 + 0.08 * Math.sin(Math.PI * k)), yy - 5 * s); ctx.fill(); }
    ctx.fillStyle = C2(shade(c, -0.1)); ctx.beginPath(); ctx.ellipse(x, y - h, w * 0.42, 8 * s, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = C2('#2a2420'); ctx.lineWidth = 3 * s; ctx.stroke();
    if (o.water) { ctx.fillStyle = C2('#1e2a2a'); ctx.beginPath(); ctx.ellipse(x, y - h + 2, w * 0.36, 6 * s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = C2('#8aa0a0', 0.4); ctx.beginPath(); ctx.ellipse(x - w * 0.1, y - h + 1, w * 0.15, 2 * s, 0, 0, TAU); ctx.fill(); }
    if (o.lid) { ctx.fillStyle = C2(shade(c, 0.05)); ctx.beginPath(); ctx.ellipse(x, y - h - 2, w * 0.44, 8 * s, 0, 0, TAU); ctx.fill(); }
}
function crate(ctx, x, y, w, h, o = {}) {
    const rr = R(o.seed || 10), c = o.color || '#9a7a52';
    ctx.fillStyle = C2('#000', 0.3); ctx.fillRect(x - w / 2 + 8, y - 4, w, 10);
    const d = o.depth ?? w * 0.25;
    ctx.fillStyle = C2(shade(c, 0.1)); ctx.beginPath(); ctx.moveTo(x - w / 2, y - h); ctx.lineTo(x - w / 2 + d, y - h - d * 0.5); ctx.lineTo(x + w / 2 + d, y - h - d * 0.5); ctx.lineTo(x + w / 2, y - h); ctx.fill();
    ctx.fillStyle = C2(shade(c, -0.35)); ctx.beginPath(); ctx.moveTo(x + w / 2, y - h); ctx.lineTo(x + w / 2 + d, y - h - d * 0.5); ctx.lineTo(x + w / 2 + d, y - d * 0.5); ctx.lineTo(x + w / 2, y); ctx.fill();
    for (let i = 0; i < 4; i++) { ctx.fillStyle = C2(jit(c, rr, 0.1)); ctx.fillRect(x - w / 2, y - h + i * h / 4, w, h / 4 - 2); }
    ctx.fillStyle = C2(shade(c, -0.25)); ctx.fillRect(x - w / 2, y - h, 7, h); ctx.fillRect(x + w / 2 - 7, y - h, 7, h);
    ctx.save(); ctx.translate(x, y - h / 2); ctx.rotate(Math.atan2(h, w)); ctx.fillRect(-Math.hypot(w, h) / 2, -3, Math.hypot(w, h), 6); ctx.restore();
    mottleArea(ctx, x - w / 2, y - h - d, w + d, h + d, 0.4);
    if (o.stencil) { ctx.fillStyle = C2('#2a1a10', 0.55); ctx.font = `700 ${Math.round(h * 0.22)}px Cinzel, serif`; ctx.textAlign = 'center'; ctx.fillText(o.stencil, x, y - h * 0.4); }
}
function sack(ctx, x, y, s = 1, o = {}) {
    const c = o.color || '#b8a07a';
    ctx.fillStyle = C2('#000', 0.28); ctx.beginPath(); ctx.ellipse(x + 8 * s, y, 40 * s, 7 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = C2(c); ctx.beginPath(); ctx.moveTo(x - 34 * s, y); ctx.quadraticCurveTo(x - 44 * s, y - 50 * s, x - 18 * s, y - 70 * s); ctx.lineTo(x - 8 * s, y - 84 * s); ctx.lineTo(x + 10 * s, y - 82 * s); ctx.lineTo(x + 18 * s, y - 68 * s); ctx.quadraticCurveTo(x + 44 * s, y - 48 * s, x + 34 * s, y); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = lg(ctx, x - 40 * s, 0, x + 40 * s, 0, [[0, 'rgba(255,240,200,0.25)'], [0.6, 'rgba(0,0,0,0.1)'], [1, 'rgba(0,0,0,0.45)']]); ctx.fillRect(x - 50 * s, y - 90 * s, 100 * s, 90 * s); mottleArea(ctx, x - 50 * s, y - 90 * s, 100 * s, 90 * s, 0.4, 'multiply', 'weave'); ctx.restore();
    ctx.strokeStyle = C2('#5a4a30'); ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(x - 14 * s, y - 70 * s); ctx.lineTo(x + 14 * s, y - 68 * s); ctx.stroke();
    if (o.text) { ctx.fillStyle = C2('#3a2a1a', 0.6); ctx.font = `700 ${Math.round(16 * s)}px Cinzel, serif`; ctx.textAlign = 'center'; ctx.fillText(o.text, x, y - 30 * s); }
}
function basket(ctx, x, y, s = 1, o = {}) {
    // a round woven basket heaped with produce
    const rr = R(o.seed || 11), w = 80 * s, h = 40 * s, c = o.color || '#a8824a';
    ctx.fillStyle = C2('#000', 0.3); ctx.beginPath(); ctx.ellipse(x + 6 * s, y, w * 0.6, 7 * s, 0, 0, TAU); ctx.fill();
    // goods heap
    const goods = o.goods || 'apples', heap = [];
    const gc = { apples: ['#b83a2a', '#c8502a', '#a8402a', '#c86a2a', '#8a9a3a'], cabbage: ['#6a8a4a', '#7a9a5a', '#5a7a3a'], onions: ['#c8904a', '#d8a868', '#b87a3a'], fish: ['#9aa8b0', '#8a98a0', '#b0bcc0'], eggs: ['#f0e8d8', '#e8d8c0', '#d8c0a0'], bread: ['#c08848', '#a87038', '#d0a060'], peaches: ['#e8a060', '#d8804a', '#f0b878'], greens: ['#4a7a3a', '#5a8a3a', '#3a6a2a'], potatoes: ['#a88a5a', '#9a7a4a', '#b89a6a'], corn: ['#e0c050', '#d0b040', '#6a8a3a'] }[goods] || ['#b83a2a'];
    const rad = { apples: 9, cabbage: 17, onions: 9, fish: 0, eggs: 6, bread: 14, peaches: 10, greens: 12, potatoes: 9, corn: 0 }[goods] * s;
    if (goods === 'fish') {
        for (let i = 0; i < 7; i++) { const fx = x + rr.f(-w * 0.35, w * 0.35), fy = y - h - rr.f(0, 12 * s); ctx.save(); ctx.translate(fx, fy); ctx.rotate(rr.f(-0.4, 0.4)); ctx.fillStyle = C2(rr.pick(gc)); ctx.beginPath(); ctx.ellipse(0, 0, 26 * s, 7 * s, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(22 * s, 0); ctx.lineTo(34 * s, -7 * s); ctx.lineTo(34 * s, 7 * s); ctx.fill(); ctx.fillStyle = C2('#ffffff', 0.4); ctx.fillRect(-20 * s, -3 * s, 36 * s, 2 * s); ctx.fillStyle = C2('#101010'); ctx.beginPath(); ctx.arc(-18 * s, -1 * s, 1.6 * s, 0, TAU); ctx.fill(); ctx.restore(); }
    } else if (goods === 'corn') {
        for (let i = 0; i < 8; i++) { const fx = x + rr.f(-w * 0.35, w * 0.35), fy = y - h - rr.f(0, 14 * s); ctx.save(); ctx.translate(fx, fy); ctx.rotate(rr.f(-1, 1)); ctx.fillStyle = C2('#6a8a3a'); ctx.beginPath(); ctx.ellipse(0, 0, 30 * s, 8 * s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = C2('#e0c050'); ctx.beginPath(); ctx.ellipse(-4 * s, 0, 20 * s, 5 * s, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    } else {
        for (let i = 0; i < 26; i++) { const u = rr.f(-1, 1), hx = x + u * w * 0.4, hy = y - h - (1 - u * u) * 22 * s - rr.f(0, 6 * s); heap.push([hx, hy, rr.pick(gc)]); }
        heap.sort((a, b) => a[1] - b[1]);
        for (const [hx, hy, c2] of heap) { ctx.fillStyle = C2(shade(c2, -0.35)); ctx.beginPath(); ctx.arc(hx + 1.5, hy + 1.5, rad, 0, TAU); ctx.fill(); ctx.fillStyle = C2(c2); ctx.beginPath(); ctx.arc(hx, hy, rad, 0, TAU); ctx.fill(); ctx.fillStyle = C2('#fff8e0', 0.35); ctx.beginPath(); ctx.arc(hx - rad * 0.35, hy - rad * 0.35, rad * 0.35, 0, TAU); ctx.fill(); if (goods === 'cabbage' || goods === 'greens') { ctx.strokeStyle = C2(shade(c2, -0.3), 0.6); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(hx, hy, rad * 0.6, 0.5, 2.6); ctx.stroke(); } }
    }
    // basket body: woven bands
    ctx.fillStyle = C2(c); ctx.beginPath(); ctx.moveTo(x - w / 2, y - h); ctx.lineTo(x + w / 2, y - h); ctx.lineTo(x + w * 0.4, y); ctx.lineTo(x - w * 0.4, y); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    for (let i = 0; i < 6; i++) { ctx.fillStyle = C2(shade(c, i % 2 ? -0.2 : 0.08)); ctx.fillRect(x - w / 2, y - h + i * h / 6, w, h / 6 - 1); }
    for (let i = 0; i < 12; i++) { ctx.fillStyle = C2(shade(c, -0.35), 0.6); ctx.fillRect(x - w / 2 + i * w / 11, y - h, 2, h); }
    ctx.fillStyle = lg(ctx, x - w / 2, 0, x + w / 2, 0, [[0, 'rgba(255,240,200,0.2)'], [1, 'rgba(0,0,0,0.45)']]); ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.restore();
    ctx.fillStyle = C2(shade(c, 0.12)); ctx.beginPath(); ctx.ellipse(x, y - h, w / 2, 5 * s, 0, 0, TAU); ctx.fill();
}
function awning(ctx, x0, y0, x1, y1, o = {}) {
    // striped canvas awning hanging from (x0,y0)-(x1,y0) sloping down to y1 with a scalloped valance
    const rr = R(o.seed || 12), a = o.a || '#c8b08a', b = o.b || '#8a3a30', n = o.stripes || 12, sag = o.sag ?? 10, depth = y1 - y0;
    ctx.save();
    ctx.fillStyle = C2('#000', 0.35); ctx.beginPath(); ctx.moveTo(x0, y1 + 10); ctx.lineTo(x1, y1 + 10); ctx.lineTo(x1 - 20, y1 + depth * 1.4); ctx.lineTo(x0 + 20, y1 + depth * 1.4); ctx.fill(); // shadow below
    for (let i = 0; i < n; i++) {
        const u0 = i / n, u1 = (i + 1) / n, xa = lerp(x0, x1, u0), xb = lerp(x0, x1, u1);
        const s0 = Math.sin(Math.PI * u0) * sag, s1 = Math.sin(Math.PI * u1) * sag;
        ctx.fillStyle = C2(jit(i % 2 ? b : a, rr, 0.05));
        ctx.beginPath(); ctx.moveTo(xa, y0); ctx.lineTo(xb, y0); ctx.lineTo(xb, y1 + s1); ctx.lineTo(xa, y1 + s0); ctx.fill();
    }
    ctx.fillStyle = lg(ctx, 0, y0, 0, y1, [[0, 'rgba(0,0,0,0.3)'], [0.6, 'rgba(255,240,210,0.1)'], [1, 'rgba(0,0,0,0.05)']]); ctx.fillRect(x0, y0, x1 - x0, depth + sag);
    // scalloped valance
    const vh = o.valance || 26;
    for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n, xc = lerp(x0, x1, u), sy = y1 + Math.sin(Math.PI * u) * sag, ww = (x1 - x0) / n;
        ctx.fillStyle = C2(shade(i % 2 ? b : a, -0.12)); ctx.beginPath(); ctx.moveTo(xc - ww / 2, sy); ctx.lineTo(xc + ww / 2, sy); ctx.lineTo(xc + ww / 2, sy + vh * 0.55); ctx.quadraticCurveTo(xc, sy + vh * 1.3, xc - ww / 2, sy + vh * 0.55); ctx.fill();
    }
    mottleArea(ctx, x0, y0, x1 - x0, depth + sag + vh, 0.35, 'multiply', 'weave');
    // poles
    if (o.poles !== false) for (const px of [x0 + 8, x1 - 8]) { ctx.fillStyle = C2('#4a3424'); ctx.fillRect(px - 4, y1, 8, o.poleH || 260); }
    ctx.restore();
}
function stall(ctx, x, y, w, o = {}) {
    // trestle table with a cloth and baskets of goods, an awning above
    const rr = R(o.seed || 13), th = o.th || 110, top = y - th;
    if (o.awning !== false) awning(ctx, x - w / 2 - 20, top - 260, x + w / 2 + 20, top - 180, { seed: rr.i(1, 99), a: o.a, b: o.b, poleH: 180 + th, stripes: Math.round(w / 26) });
    ctx.fillStyle = C2('#000', 0.3); ctx.fillRect(x - w / 2 + 10, y - 8, w, 14);
    ctx.fillStyle = C2('#5a4030'); ctx.fillRect(x - w / 2 + 12, top, 10, th); ctx.fillRect(x + w / 2 - 22, top, 10, th);
    ctx.fillStyle = C2(o.cloth || '#d8ccb0'); ctx.beginPath(); ctx.moveTo(x - w / 2, top); ctx.lineTo(x + w / 2, top); ctx.lineTo(x + w / 2 + 6, top + th * 0.55); ctx.lineTo(x - w / 2 - 6, top + th * 0.55); ctx.fill();
    for (let i = 0; i < 6; i++) taperCurve(ctx, [x - w / 2 + (i + 0.5) * w / 6, top + 4], [x - w / 2 + (i + 0.5) * w / 6 + 3, top + th * 0.3], [x - w / 2 + (i + 0.5) * w / 6 - 2, top + th * 0.53], 3, 1, shadowOf(o.cloth || '#d8ccb0', 0.4), 0.5);
    const gs = o.goods || ['apples', 'cabbage', 'onions'];
    for (let i = 0; i < gs.length; i++) basket(ctx, x - w / 2 + (i + 0.5) * w / gs.length, top + 6, o.bs || 0.8, { goods: gs[i], seed: rr.i(1, 999) });
    for (let i = 0; i < (o.under || 2); i++) basket(ctx, x - w / 2 + 40 + i * (w - 80), y, 0.75, { goods: rr.pick(['potatoes', 'onions', 'cabbage', 'corn']), seed: rr.i(1, 999) });
}
function cart(ctx, x, y, s = 1, o = {}) {
    // a two-wheeled handcart / dray seen from the side
    const rr = R(o.seed || 14), c = o.color || '#6a4a32', wr = 62 * s;
    ctx.fillStyle = C2('#000', 0.3); ctx.beginPath(); ctx.ellipse(x + 20 * s, y, 150 * s, 10 * s, 0, 0, TAU); ctx.fill();
    // bed
    ctx.fillStyle = C2(c); ctx.fillRect(x - 130 * s, y - wr - 50 * s, 220 * s, 46 * s);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = C2(jit(c, rr, 0.1)); ctx.fillRect(x - 130 * s, y - wr - 50 * s + i * 11.5 * s, 220 * s, 10 * s); }
    ctx.fillStyle = C2(shade(c, -0.3)); for (let i = 0; i < 5; i++) ctx.fillRect(x - 130 * s + i * 52 * s, y - wr - 60 * s, 7 * s, 60 * s);
    // shafts
    ctx.strokeStyle = C2(shade(c, -0.1)); ctx.lineWidth = 8 * s; ctx.beginPath(); ctx.moveTo(x + 90 * s, y - wr - 20 * s); ctx.lineTo(x + 230 * s, y - wr + (o.down ? 40 : -10) * s); ctx.stroke();
    if (o.load) o.load(ctx, x - 20 * s, y - wr - 50 * s, s, rr);
    // wheel
    ctx.save(); ctx.translate(x - 10 * s, y - wr);
    ctx.strokeStyle = C2('#3a2a1e'); ctx.lineWidth = 10 * s; ctx.beginPath(); ctx.arc(0, 0, wr - 5 * s, 0, TAU); ctx.stroke();
    ctx.strokeStyle = C2('#22201e'); ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.arc(0, 0, wr, 0, TAU); ctx.stroke();
    ctx.strokeStyle = C2('#4a3626'); ctx.lineWidth = 5 * s; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + (o.rot || 0); ctx.beginPath(); ctx.moveTo(Math.cos(a) * 10 * s, Math.sin(a) * 10 * s); ctx.lineTo(Math.cos(a) * (wr - 8 * s), Math.sin(a) * (wr - 8 * s)); ctx.stroke(); }
    ctx.fillStyle = C2('#2a1e16'); ctx.beginPath(); ctx.arc(0, 0, 13 * s, 0, TAU); ctx.fill();
    ctx.restore();
}
function lampPost(ctx, x, y, s = 1, o = {}) {
    ctx.fillStyle = C2('#2a221e'); ctx.fillRect(x - 6 * s, y - 300 * s, 12 * s, 300 * s); ctx.fillRect(x - 10 * s, y - 20 * s, 20 * s, 20 * s);
    ctx.fillRect(x - 22 * s, y - 302 * s, 44 * s, 6 * s);
    // the glass lantern
    const lx = x, ly = y - 330 * s;
    ctx.fillStyle = C2(o.lit ? '#f0c070' : '#4a5058', o.lit ? 1 : 0.85); ctx.beginPath(); ctx.moveTo(lx - 18 * s, ly - 26 * s); ctx.lineTo(lx + 18 * s, ly - 26 * s); ctx.lineTo(lx + 12 * s, ly + 26 * s); ctx.lineTo(lx - 12 * s, ly + 26 * s); ctx.fill();
    ctx.strokeStyle = C2('#1e1a18'); ctx.lineWidth = 3 * s; ctx.stroke(); ctx.beginPath(); ctx.moveTo(lx, ly - 26 * s); ctx.lineTo(lx, ly + 26 * s); ctx.stroke();
    ctx.fillStyle = C2('#1e1a18'); ctx.beginPath(); ctx.moveTo(lx - 24 * s, ly - 26 * s); ctx.lineTo(lx, ly - 44 * s); ctx.lineTo(lx + 24 * s, ly - 26 * s); ctx.fill();
}
function pump(ctx, x, y, s = 1) {
    // a wooden street pump with an iron handle and a trough
    ctx.fillStyle = C2('#000', 0.3); ctx.beginPath(); ctx.ellipse(x + 10 * s, y, 80 * s, 9 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = C2('#5a4a3a'); ctx.fillRect(x - 18 * s, y - 220 * s, 36 * s, 220 * s);
    ctx.fillStyle = lg(ctx, x - 18 * s, 0, x + 18 * s, 0, [[0, 'rgba(255,240,210,0.25)'], [1, 'rgba(0,0,0,0.4)']]); ctx.fillRect(x - 18 * s, y - 220 * s, 36 * s, 220 * s);
    ctx.fillStyle = C2('#4a3a2c'); ctx.beginPath(); ctx.moveTo(x - 24 * s, y - 220 * s); ctx.lineTo(x, y - 250 * s); ctx.lineTo(x + 24 * s, y - 220 * s); ctx.fill();
    ctx.strokeStyle = C2('#2a2624'); ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(x - 10 * s, y - 180 * s); ctx.lineTo(x - 80 * s, y - 210 * s); ctx.stroke();
    ctx.fillStyle = C2('#3a3230'); ctx.fillRect(x + 14 * s, y - 130 * s, 30 * s, 9 * s);
    ctx.fillStyle = C2('#5a4a38'); ctx.fillRect(x - 30 * s, y - 40 * s, 120 * s, 40 * s);
    ctx.fillStyle = C2('#2a3434'); ctx.fillRect(x - 24 * s, y - 40 * s, 108 * s, 8 * s);
}
function sky(ctx, w, h, o = {}) {
    // painted sky: gradient + soft cumulus with lit tops (o.top, o.bot, o.cloud, o.lit, o.sun [x,y], o.clouds n)
    const rr = R(o.seed || 20);
    ctx.fillStyle = lg(ctx, 0, 0, 0, h, [[0, o.top || '#6a8ab0'], [0.6, o.mid || '#a8bcc8'], [1, o.bot || '#e8dcc0']]); ctx.fillRect(0, 0, w, h);
    if (o.sun) { ctx.fillStyle = rg(ctx, o.sun[0], o.sun[1], 0, w * 0.6, [[0, col(o.sunC || '#fff0c8', 0.9)], [0.15, col(o.sunC || '#fff0c8', 0.35)], [1, col(o.sunC || '#fff0c8', 0)]]); ctx.fillRect(0, 0, w, h); }
    const n = o.clouds ?? 7, lc = o.cloud || '#f4ece0', sc = o.cloudSh || '#9aa4b4', ldx = o.lightDx ?? 0.5;
    for (let i = 0; i < n; i++) {
        const cx = rr.f(-0.1, 1.1) * w, cy = rr.f(0.12, 0.8) * h * (o.cloudBand || 1), cw = rr.f(220, 520) * (o.cloudScale || 1) * (0.5 + cy / h), chh = cw * rr.f(0.22, 0.38);
        const puffs = [];
        for (let k = 0; k < 22; k++) { const u = rr.f(-0.5, 0.5), r = cw * rr.f(0.08, 0.2) * (1 - Math.abs(u) * 0.9); puffs.push([cx + u * cw, cy - Math.sqrt(Math.max(0, 1 - 4 * u * u)) * chh * rr.f(0.3, 1) + r * 0.3, r]); }
        const t = mkCanvas(w, h), tc = t.getContext('2d');
        tc.fillStyle = col(sc); for (const [px, py, r] of puffs) { tc.beginPath(); tc.arc(px, py, r, 0, TAU); tc.fill(); }
        // flat base
        tc.globalCompositeOperation = 'destination-out'; tc.fillStyle = lg(tc, 0, cy + chh * 0.05, 0, cy + chh * 0.25, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]); tc.fillRect(0, cy, w, h);
        tc.globalCompositeOperation = 'source-atop';
        for (const [px, py, r] of puffs) { tc.fillStyle = rg(tc, px + r * ldx * 0.5, py - r * 0.5, 0, r * 1.1, [[0, col(lc, 0.95)], [0.6, col(lc, 0.55)], [1, col(lc, 0)]]); tc.beginPath(); tc.arc(px + r * ldx * 0.35, py - r * 0.35, r, 0, TAU); tc.fill(); }
        tc.fillStyle = lg(tc, 0, cy - chh, 0, cy + chh * 0.2, [[0, 'rgba(0,0,0,0)'], [1, col(shade(sc, -0.15), 0.35)]]); tc.fillRect(0, 0, w, h);
        ctx.save(); ctx.globalAlpha = o.cloudA ?? 0.92; ctx.drawImage(t, 0, 0); ctx.restore();
    }
    mottleArea(ctx, 0, 0, w, h, 0.03, 'soft-light', 'mottle', 6);
}
// ------------------------------------------------------------------ perspective warps (strip-based: exact for vertical-plane walls and the ground)
// wall: source image columns map across screen x0..x1 with 1/z interpolation; top/bottom edges are straight lines
function warpWall(ctx, img, q) {
    // q = {x0, x1, top0, bot0, top1, bot1, z0, z1, sx0?, sx1?}
    const sw = img.width, sh = img.height, sx0 = q.sx0 ?? 0, sx1 = q.sx1 ?? sw;
    const dir = q.x1 > q.x0 ? 1 : -1, n = Math.abs(q.x1 - q.x0);
    for (let k = 0; k < n; k++) {
        const X = q.x0 + dir * k, f = k / n, f2 = (k + 1) / n;
        const u = (f / q.z0) / (f / q.z0 + (1 - f) / q.z1), u2 = (f2 / q.z0) / (f2 / q.z0 + (1 - f2) / q.z1);
        // u above is wrong-way; use the projective formula
        const uu = (f / q.z1) / ((1 - f) / q.z0 + f / q.z1), uu2 = (f2 / q.z1) / ((1 - f2) / q.z0 + f2 / q.z1);
        const s0 = lerp(sx0, sx1, uu), s1 = lerp(sx0, sx1, uu2);
        const top = lerp(q.top0, q.top1, f), bot = lerp(q.bot0, q.bot1, f);
        const dx = dir > 0 ? X : X - 1;
        ctx.drawImage(img, Math.min(s0, s1), 0, Math.max(0.5, Math.abs(s1 - s0)), sh, dx, top, 1.6, bot - top);
    }
}
// floor: source rows map from screen yNear (bottom, row = sh) up to yFar (row 0) with 1/z; left/right edges are straight lines
function warpFloor(ctx, img, q) {
    // q = {yNear, yFar, xlN, xrN, xlF, xrF, zN, zF}
    const sw = img.width, sh = img.height, n = Math.round(q.yNear - q.yFar);
    for (let k = 0; k < n; k++) {
        const Y = q.yNear - k, f = k / n, f2 = (k + 1) / n;
        const v = (f / q.zF) / ((1 - f) / q.zN + f / q.zF), v2 = (f2 / q.zF) / ((1 - f2) / q.zN + f2 / q.zF);
        const r0 = sh * (1 - v), r1 = sh * (1 - v2);
        const xl = lerp(q.xlN, q.xlF, f), xr = lerp(q.xrN, q.xrF, f);
        ctx.drawImage(img, 0, Math.min(r0, r1), sw, Math.max(0.5, Math.abs(r0 - r1)), xl, Y - 1, xr - xl, 1.6);
    }
}
// ------------------------------------------------------------------ 3-D camera for the sets (metres; X right, Y up, Z forward)
// cam = {cx, cy, f, eye}; a figure of h=760 rig units is 1.7 m tall -> 447 units per metre
const FIG_PPM = 447;
function P3(cam, X, Y, Z) { return [cam.cx + cam.f * X / Z, cam.cy - cam.f * (Y - cam.eye) / Z]; }
function figScale(cam, Z, heightM = 1.0) { return cam.f / Z / FIG_PPM; }
// a wall plane at x = X (side wall of a street), elevation image starting at world z0, ppm pixels per metre.
// side: -1 left wall (elevation left edge nearest), +1 right wall (elevation left edge farthest)
function wall3(ctx, img, cam, X, z0, ppm, o = {}) {
    const zEnd = z0 + img.width / ppm, hM = img.height / ppm, side = X < 0 ? -1 : 1;
    const xa = P3(cam, X, 0, z0)[0], xb = P3(cam, X, 0, Math.min(zEnd, o.zMax || 1e9))[0];
    const lo = Math.max(Math.floor(Math.min(xa, xb)), -2), hi = Math.min(Math.ceil(Math.max(xa, xb)), ctx.canvas.width + 2);
    const haze = o.haze, zf = o.zf || 60;
    for (let x = lo; x < hi; x++) {
        const Z = cam.f * X / (x + 0.5 - cam.cx), Z2 = cam.f * X / (x + 1.5 - cam.cx);
        if (!(Z > 0)) continue;
        let sc = side < 0 ? (Z - z0) * ppm : (zEnd - Z) * ppm, sc2 = side < 0 ? (Z2 - z0) * ppm : (zEnd - Z2) * ppm;
        if (sc < 0 || sc > img.width) continue;
        const y0 = o.y0 || 0, top = cam.cy - cam.f * (y0 + hM - cam.eye) / Z, bot = cam.cy - cam.f * (y0 - cam.eye) / Z;
        ctx.drawImage(img, Math.min(sc, sc2), 0, Math.max(0.6, Math.abs(sc2 - sc)), img.height, x, top, 1.5, bot - top);
        if (haze) { ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = col(haze, (1 - Math.exp(-Z / zf)) * (o.hazeA ?? 1)); ctx.fillRect(x, top, 1.5, bot - top); ctx.restore(); }
    }
}
// a facing wall (perpendicular to the view) at depth Z, spanning X from x0: just a scaled drawImage
function front3(ctx, img, cam, x0, Z, ppm, o = {}) {
    const p = P3(cam, x0, img.height / ppm, Z), s = cam.f / Z / ppm;
    const t = mkCanvas(img.width * s + 2, img.height * s + 2), tc = t.getContext('2d'); tc.drawImage(img, 0, 0, img.width * s, img.height * s);
    if (o.haze) { tc.globalCompositeOperation = 'source-atop'; tc.fillStyle = col(o.haze, (1 - Math.exp(-Z / (o.zf || 60))) * (o.hazeA ?? 1)); tc.fillRect(0, 0, t.width, t.height); }
    ctx.drawImage(t, p[0], p[1]);
}
// the ground between Xl and Xr from zNear to zFar, a repeating top-down texture at ppmT pixels per metre
function floor3(ctx, tex, cam, Xl, Xr, zNear, zFar, ppmT, o = {}) {
    const y0 = Math.min(ctx.canvas.height, Math.ceil(P3(cam, 0, 0, zNear)[1])), y1 = Math.floor(P3(cam, 0, 0, zFar)[1]);
    for (let y = y0; y > y1; y--) {
        const Z = cam.f * cam.eye / (y - 0.5 - cam.cy), Z2 = cam.f * cam.eye / (y + 0.5 - cam.cy);
        if (!(Z > 0)) continue;
        const xl = cam.cx + cam.f * Xl / Z, xr = cam.cx + cam.f * Xr / Z;
        let r = ((Z + (o.zOff || 0)) * ppmT) % tex.height; const rh = Math.max(0.6, Math.min(tex.height - r, Math.abs(Z - Z2) * ppmT));
        const sx0 = ((Xl + (o.xOff || 0)) * ppmT % tex.width + tex.width) % tex.width, sw = Math.min(tex.width - sx0, (Xr - Xl) * ppmT);
        ctx.drawImage(tex, sx0, tex.height - r - rh, sw, rh, xl, y - 1, xr - xl, 1.6);
        if (o.haze) { ctx.fillStyle = col(o.haze, (1 - Math.exp(-Z / (o.zf || 60))) * (o.hazeA ?? 1)); ctx.fillRect(xl, y - 1, xr - xl, 1.6); }
    }
}
// ------------------------------------------------------------------ ground textures (top-down, tileable vertically)
function cobbles(w, h, o = {}) {
    const cv = mkCanvas(w, h), ctx = cv.getContext('2d'), rr = R(o.seed || 30);
    ctx.fillStyle = C2(o.gap || '#2a2420'); ctx.fillRect(0, 0, w, h);
    const base = o.base || '#7e7468', sz = o.size || 30, pal = o.pal || ['#8a8274', '#7a6e60', '#948a7a', '#6a6258', '#857a6a', '#9a8e7c', '#706a62'];
    for (let y = -sz; y < h + sz; y += sz * 0.86) {
        let x = -rr.f(0, sz);
        while (x < w + sz) {
            const sw = sz * rr.f(0.7, 1.2), shh = sz * rr.f(0.75, 1.0), c = jit(rr.pick(pal), rr, 0.1, 0.04);
            const cx = x + sw / 2, cy = y + rr.f(-3, 3), n = 9, pts = [];
            for (let k = 0; k < n; k++) { const a = k / n * TAU, rad = 0.46 + rr.f(-0.07, 0.05); pts.push([cx + Math.cos(a) * sw * rad, cy + Math.sin(a) * shh * rad * 1.05]); }
            const yy = ((cy % h) + h) % h, dy = yy - cy;   // wrap vertically so the texture tiles
            for (const off of [0, dy !== 0 ? dy : null, cy < sz ? h : null, cy > h - sz ? -h : null]) {
                if (off === null) continue;
                const q = pts.map(p => [p[0], p[1] + off]);
                ctx.fillStyle = C2(shade(c, -0.5)); smoothPath(ctx, q.map(p => [p[0] + 1.5, p[1] + 2.5]), true, 0.5); ctx.fill();
                ctx.fillStyle = C2(c); smoothPath(ctx, q, true, 0.5); ctx.fill();
                ctx.fillStyle = C2(shade(c, 0.28), 0.55); ctx.beginPath(); ctx.ellipse(cx - sw * 0.1, cy + off - shh * 0.14, sw * 0.24, shh * 0.17, -0.2, 0, TAU); ctx.fill();
            }
            x += sw + rr.f(1, 4);
        }
    }
    mottleArea(ctx, 0, 0, w, h, 0.4, 'multiply', 'mottle', 3);
    for (let i = 0; i < (o.dirt ?? 30); i++) { ctx.fillStyle = C2(rr.pick(['#4a3a2a', '#5a4a32', '#3a2e22']), rr.f(0.15, 0.35)); ctx.beginPath(); ctx.ellipse(rr.r() * w, rr.r() * h, rr.f(20, 90), rr.f(10, 40), rr.r() * 3, 0, TAU); ctx.fill(); }
    for (let i = 0; i < (o.straw ?? 60); i++) { const sx = rr.r() * w, sy = rr.r() * h, a = rr.r() * 3; ctx.strokeStyle = C2('#c8a860', 0.55); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a) * 16, sy + Math.sin(a) * 16); ctx.stroke(); }
    for (let i = 0; i < (o.puddles ?? 3); i++) { const px = rr.r() * w, py = rr.f(0.15, 0.85) * h, pw = rr.f(60, 160); ctx.fillStyle = C2(o.puddle || '#6a7a88', 0.75); ctx.beginPath(); ctx.ellipse(px, py, pw, pw * 0.5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = C2('#c8d0d8', 0.3); ctx.beginPath(); ctx.ellipse(px - pw * 0.2, py - pw * 0.1, pw * 0.4, pw * 0.1, 0, 0, TAU); ctx.fill(); }
    return cv;
}
function brickPaving(w, h, o = {}) {
    const cv = mkCanvas(w, h), ctx = cv.getContext('2d'), rr = R(o.seed || 31), bw = o.bw || 44, bh = o.bh || 20;
    ctx.fillStyle = C2('#4a3a30'); ctx.fillRect(0, 0, w, h);
    for (let y = 0, r = 0; y < h; y += bh + 2, r++) for (let x = -(r % 2) * bw / 2; x < w; x += bw + 2) { ctx.fillStyle = C2(jit(o.base || '#8a5040', rr, 0.14, 0.05)); ctx.fillRect(x, y, bw, bh); }
    mottleArea(ctx, 0, 0, w, h, 0.5, 'multiply', 'mottle', 2);
    return cv;
}
function planks(w, h, o = {}) {
    // wharf / floor boards running along the depth (rows = depth)
    const cv = mkCanvas(w, h), ctx = cv.getContext('2d'), rr = R(o.seed || 32), pw = o.pw || 46;
    for (let x = 0; x < w; x += pw) {
        let y = 0;
        while (y < h) { const L = rr.f(200, 500), c = jit(o.base || '#7a6048', rr, 0.12, 0.04); ctx.fillStyle = C2(c); ctx.fillRect(x, y, pw - 3, L - 3); ctx.fillStyle = C2(shade(c, -0.5)); ctx.fillRect(x + pw - 3, y, 3, L); ctx.fillRect(x, y + L - 3, pw, 3); for (let g = 0; g < 4; g++) { ctx.strokeStyle = C2(shade(c, -0.25), 0.5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + rr.f(4, pw - 6), y); ctx.lineTo(x + rr.f(4, pw - 6), y + L); ctx.stroke(); } ctx.fillStyle = C2('#2a2420'); ctx.fillRect(x + 6, y + 6, 3, 3); ctx.fillRect(x + pw - 12, y + 6, 3, 3); y += L; }
    }
    mottleArea(ctx, 0, 0, w, h, 0.5, 'multiply', 'mottle', 2);
    return cv;
}
// elevation helper: a row of houses into its own canvas (for warping)
function houseRow(specs, o = {}) {
    const w = specs.reduce((s, h) => s + (h.w || 300), 0), hgt = o.h || 1300, cv = mkCanvas(w, hgt), ctx = cv.getContext('2d');
    let x = 0; for (const s of specs) { rowhouse(ctx, x, hgt, s); x += s.w || 300; }
    if (o.after) o.after(ctx, w, hgt);
    return cv;
}

// ------------------------------------------------------------------ a waterfront warehouse (elevation)
function warehouse(ctx, x, baseY, o = {}) {
    const rr = R(o.seed || 40), w = o.w || 420, fl = o.floors || 4, fh = o.fh || 170, H = fl * fh + 30, top = baseY - H;
    if (o.wood) clapboard(ctx, x, top, w, H, { seed: rr.i(1, 999), base: o.wood, bh: 18 });
    else brickWall(ctx, x, top, w, H, { seed: rr.i(1, 999), base: o.brick || '#8a4434', bh: 10, soot: 1.5 });
    // loading doors stacked in the middle bay, hoist beam on top
    const dw = 110, dx = x + w / 2 - dw / 2;
    for (let f = 0; f < fl; f++) {
        const dy = baseY - (f + 1) * fh + 20, dh = f === 0 ? fh - 20 : fh - 50, open = rr.ch(0.45);
        ctx.fillStyle = col('#1a120c'); ctx.fillRect(dx, dy, dw, dh);
        const leaf = (lx, lw2) => { const c2 = jit(o.doorC || '#5a4430', rr, 0.08); ctx.fillStyle = col(c2); ctx.fillRect(lx, dy, lw2, dh); for (let k = 1; k < 5; k++) { ctx.fillStyle = col(shade(c2, -0.35), 0.8); ctx.fillRect(lx + k * lw2 / 5, dy, 2, dh); } ctx.fillStyle = col('#2a2420'); ctx.fillRect(lx, dy + dh * 0.2, lw2, 5); ctx.fillRect(lx, dy + dh * 0.75, lw2, 5); ctx.save(); ctx.translate(lx, dy); ctx.fillRect(0, 0, 0, 0); ctx.restore(); mottleArea(ctx, lx, dy, lw2, dh, 0.4); };
        if (open) { leaf(dx - dw * 0.5, dw * 0.45); leaf(dx + dw * 1.05, dw * 0.45); if (o.goods !== false) { for (let k = 0; k < 3; k++) { ctx.fillStyle = col(rr.pick(['#8a6a42', '#b8a07a', '#6a4a2a']), 0.85); ctx.fillRect(dx + 10 + k * 32, dy + dh - 40 - rr.f(0, 20), 28, 40); } } }
        else { leaf(dx, dw / 2 - 1); leaf(dx + dw / 2 + 1, dw / 2 - 1); }
        ctx.fillStyle = col('#c8bca4'); ctx.fillRect(dx - 8, dy - 12, dw + 16, 12);
        // windows either side
        for (const sx of [x + w * 0.16, x + w * 0.84]) sashWindow(ctx, sx - 32, dy + 18, 64, Math.min(96, dh - 40), { seed: rr.i(1, 999), cols: 2, rowsEach: 3, shutter: f % 2 ? '#3a3a30' : null, state: rr.ch(0.4) ? 'closed' : 'open', reflect: 0.2, broken: o.broken });
    }
    // hoist beam + pulley + rope
    ctx.fillStyle = col('#3a2a1e'); ctx.fillRect(x + w / 2 - 12, top - 30, 24, 46);
    ctx.fillStyle = col('#2a1e16'); ctx.beginPath(); ctx.arc(x + w / 2, top + 26, 12, 0, TAU); ctx.fill();
    ctx.strokeStyle = col('#7a6a4a'); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + w / 2 + 8, top + 26); ctx.lineTo(x + w / 2 + 8 + (o.ropeSway || 0), baseY - fh * 1.6); ctx.stroke();
    // a painted merchant's name across the brick
    if (o.name) { ctx.save(); ctx.globalAlpha = 0.75; ctx.fillStyle = col('#e8dcc0'); ctx.font = `700 ${o.fs || 26}px Cinzel, serif`; ctx.textAlign = 'center'; ctx.fillText(o.name, x + w / 2, top + 70); ctx.restore(); mottleArea(ctx, x, top + 40, w, 40, 0.3); }
    cornice(ctx, x, top - 4, w, { trim: '#cfc4ae', h: 24 });
    roof(ctx, x, top - 4, w, 70, { seed: rr.i(1, 999), dormers: [], chimneys: [0.15], brick: o.brick });
    ctx.fillStyle = col('#000', 0.35); ctx.fillRect(x, top - 4, 3, H + 4);
    return { top };
}
