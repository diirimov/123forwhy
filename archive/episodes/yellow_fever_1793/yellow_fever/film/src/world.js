// ============================================================================
// WORLD — Philadelphia, late summer 1793: hazy sky, skyline (Christ Church spire, State House tower),
// brick Georgian row houses with shutters, signs and lanterns, cobbled streets, perspective street walls.
// ============================================================================
'use strict';
const BRICKS = ['#8a4430', '#7a3a2a', '#94503a', '#6e3626', '#9a5a40'];
// ---------------------------------------------------------------- sky
function sky(ctx, t, o = {}) {
    const y = o.yel ?? YEL(t), top = o.top || mix('#6a7a6a', '#7a7a3a', y), mid = o.mid || mix('#d8b070', '#c8c050', y), hor = o.hor || mix('#f4d898', '#e8e070', y);
    ctx.fillStyle = vgr(ctx, o.y0 ?? -200, o.y1 ?? 1100, [[0, col(top)], [0.55, col(mid)], [1, col(hor)]]); ctx.fillRect(-2000, -2000, W + 4000, (o.y1 ?? 1100) + 2000);
    if (o.sun !== false) { const sx = o.sx ?? 760, sy = o.sy ?? 520; glow(ctx, sx, sy, 700, '#ffe0a0', 0.55, 'screen'); glow(ctx, sx, sy, 180, '#fff4d0', 0.9, 'screen'); ctx.fillStyle = col(mix('#fff8e0', '#fff0a0', y), 0.95); ellipse(ctx, sx, sy, 52, 52); ctx.fill(); }
    // haze bands + clouds
    const r = rngFrom(o.seed || 4);
    for (let i = 0; i < 9; i++) {
        const cy = 120 + r() * 700, cw = 500 + r() * 700, cx = ((r() * 2400 + t * (6 + r() * 10)) % 2800) - 900;
        ctx.save(); ctx.globalAlpha = 0.16 + r() * 0.14; ctx.fillStyle = col(mix('#fff0c8', '#e8e0a0', y)); ctx.beginPath();
        ctx.ellipse(cx, cy, cw / 2, 24 + r() * 30, 0, 0, TAU); ctx.ellipse(cx + cw * 0.2, cy - 18, cw / 3, 20 + r() * 20, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
}
function birds(ctx, t, n, region, seed = 1, sz = 1, colr = '#2a2014') {
    const r = rngFrom(seed); ctx.strokeStyle = colr; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
        const sp = 40 + r() * 70, x = region[0] + ((r() * region[2] + t * sp) % (region[2] + 200)) - 100, y = region[1] + r() * region[3] + Math.sin(t * 0.7 + i) * 20;
        const fl = Math.sin(t * (9 + r() * 4) + i * 2), s = (0.6 + r() * 0.8) * sz;
        ctx.lineWidth = 2.6 * s; ctx.beginPath(); ctx.moveTo(x - 12 * s, y - fl * 7 * s); ctx.quadraticCurveTo(x - 5 * s, y - 4 * s - fl * 2 * s, x, y); ctx.quadraticCurveTo(x + 5 * s, y - 4 * s - fl * 2 * s, x + 12 * s, y - fl * 7 * s); ctx.stroke();
    }
}
// ---------------------------------------------------------------- skyline (silhouette band with spire and tower)
function skyline(ctx, x0, yB, s, t, o = {}) {
    const c = o.col || '#5a4a3a', r = rngFrom(o.seed || 9), w = o.w || 2600;
    ctx.save(); ctx.translate(x0, yB); ctx.scale(s, s); ctx.fillStyle = c;
    ctx.beginPath(); ctx.moveTo(0, 0); let x = 0;
    while (x < w) { const bw = 50 + r() * 90, bh = 70 + r() * 90; ctx.lineTo(x, -bh); if (r() < 0.5) { ctx.lineTo(x + bw * 0.5, -bh - 30); } ctx.lineTo(x + bw, -bh); x += bw; }
    ctx.lineTo(w, 0); ctx.closePath(); ctx.fill();
    // chimneys
    const r2 = rngFrom((o.seed || 9) + 1); for (let i = 0; i < 26; i++) { const cx = r2() * w; ctx.fillRect(cx, -150 - r2() * 40, 10, 50); }
    // Christ Church steeple
    const cx = o.church ?? w * 0.42; ctx.fillRect(cx - 34, -330, 68, 330); ctx.fillRect(cx - 26, -420, 52, 92); ctx.fillRect(cx - 18, -490, 36, 72);
    poly(ctx, [[cx - 14, -490], [cx, -700], [cx + 14, -490]]); ctx.fill(); ctx.fillRect(cx - 1.5, -730, 3, 40);
    // State House tower
    const sx = o.state ?? w * 0.72; ctx.fillRect(sx - 110, -200, 220, 200); ctx.fillRect(sx - 34, -330, 68, 140); ctx.fillRect(sx - 24, -400, 48, 72); ellipse(ctx, sx, -402, 24, 30); ctx.fill(); ctx.fillRect(sx - 2, -460, 4, 40);
    ctx.restore();
    if (o.smoke) for (let i = 0; i < o.smoke; i++) smokeColumn(ctx, x0 + (hash(i * 3 + (o.seed || 9)) * w) * s, yB - 150 * s, t, { seed: i + 3, s: s * 1.4, a: 0.25, col: o.smokeCol || '#3a3228' });
}
// ---------------------------------------------------------------- smoke: column of puffs rising and drifting
function puff(ctx, x, y, r, a, c) { if (a <= 0.003) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, col(c, 0.9)], [0.55, col(c, 0.5)], [1, col(c, 0)]]); ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }
function smokeColumn(ctx, x, y, t, o = {}) {
    const n = o.n || 14, s = o.s || 1, sd = o.seed || 1, rise = o.rise || 60, wind = o.wind ?? 30;
    for (let i = 0; i < n; i++) {
        const u = ((t * (o.speed || 0.12) + i / n + hash(sd * 7 + i) * 0.03) % 1), age = u;
        const px = x + (wind * age * age * 6 + fbm(age * 3 + i, sd) * 26 * (1 + age * 3)) * s, py = y - age * rise * 10 * s;
        puff(ctx, px, py, (18 + age * 90) * s, (o.a ?? 0.4) * Math.sin(Math.min(1, age * 3) * Math.PI / 2) * (1 - age), o.col || '#4a4036');
    }
}
// ---------------------------------------------------------------- brick texture (cached pattern)
function brickTex(base, key) {
    return cached('brick' + base + key, 256, 128, (x, w, h) => {
        x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rngFrom(key.length * 13 + 5);
        for (let row = 0; row < 8; row++) for (let i = -1; i < 9; i++) {
            const bx = i * 32 + (row % 2) * 16, by = row * 16; const k = (r() - 0.5) * 0.25;
            x.fillStyle = col(shade(base, k)); x.fillRect(bx + 1, by + 1, 30, 14);
        }
        x.fillStyle = 'rgba(40,20,10,0.35)'; for (let row = 0; row <= 8; row++) x.fillRect(0, row * 16, w, 1.4);
        for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(20,10,0,${r() * 0.12})`; ellipse(x, r() * w, r() * h, 4 + r() * 10, 2 + r() * 6); x.fill(); }
    });
}
// ---------------------------------------------------------------- a Georgian row house (vector, live elements)
// o: seed, floors, bays, brick colour, shut (0..1 shutters closing), lit (window candle glow), sign: {kind, swing}, door ('open'|'shut'|'x'), lamp
function house(ctx, x, yG, w, h, t, o = {}) {
    const r = rngFrom(o.seed || 1), floors = o.floors || 3, bays = o.bays || 3;
    const base = o.brick || BRICKS[Math.floor(r() * BRICKS.length)], wood = o.wood;
    ctx.save(); ctx.translate(x, yG);
    // wall
    if (wood) { ctx.fillStyle = wood; ctx.fillRect(0, -h, w, h); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; for (let yy = -h + 14; yy < 0; yy += 16) { ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(w, yy); ctx.stroke(); } }
    else { const pat = ctx.createPattern(brickTex(base, 'b' + (o.seed || 1) % 3), 'repeat'); ctx.fillStyle = pat; ctx.save(); ctx.scale(o.bs || 0.7, o.bs || 0.7); ctx.fillRect(0, -h / (o.bs || 0.7), w / (o.bs || 0.7), h / (o.bs || 0.7)); ctx.restore(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(0, -h, w, h);
    // roof + dormer + chimney
    ctx.fillStyle = o.roof || '#3a2a22'; poly(ctx, [[-10, -h], [w + 10, -h], [w - 30, -h - 90], [30, -h - 90]]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8e0cc'; ctx.fillRect(-12, -h - 4, w + 24, 14); ctx.strokeRect(-12, -h - 4, w + 24, 14);       // cornice
    ctx.fillStyle = base; ctx.fillRect(w * 0.72, -h - 150, 34, 80); ctx.strokeRect(w * 0.72, -h - 150, 34, 80); ctx.fillStyle = '#2a1a12'; ctx.fillRect(w * 0.72 - 4, -h - 156, 42, 10);
    if (o.chimSmoke) smokeColumn(ctx, w * 0.72 + 17, -h - 160, t, { seed: o.seed || 1, s: 0.8, a: 0.3, wind: 20 });
    const dw = w * 0.3; ctx.fillStyle = '#3a2a22'; poly(ctx, [[w / 2 - dw / 2, -h - 30], [w / 2 + dw / 2, -h - 30], [w / 2, -h - 92]]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = col(mix('#2a2018', '#ffc060', (o.lit || 0) * 0.6)); ctx.fillRect(w / 2 - 16, -h - 64, 32, 30); ctx.strokeRect(w / 2 - 16, -h - 64, 32, 30);
    // windows
    const fh = (h - 30) / floors, ww = Math.min(70, w / bays * 0.5), wh = fh * 0.58;
    for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) {
        if (f === floors - 1 && b === (o.doorBay ?? 0)) continue;
        const cx = w * (b + 0.5) / bays, cy = -h + 30 + fh * (f + 0.5);
        const lit = (o.lit || 0) * (hash((o.seed || 1) * 31 + f * 7 + b) > 0.35 ? 1 : 0.15) * (0.85 + 0.15 * Math.sin(t * 9 + b + f * 3));
        sashWindow(ctx, cx, cy, ww, wh, t, { lit, shut: clamp((o.shut || 0) * 1.3 - hash(f * 3 + b + (o.seed || 1)) * 0.3), seed: f * 9 + b + (o.seed || 1), face: o.faces && o.faces[f * bays + b] });
    }
    // door with fanlight + steps
    const db = o.doorBay ?? 0, dx = w * (db + 0.5) / bays, dW = 64, dH = fh * 0.86;
    ctx.fillStyle = '#e8e0cc'; ctx.fillRect(dx - dW / 2 - 10, -dH - 40, dW + 20, dH + 40); ctx.strokeRect(dx - dW / 2 - 10, -dH - 40, dW + 20, dH + 40);
    ctx.fillStyle = col(mix('#2a2a20', '#ffd080', (o.lit || 0) * 0.5)); ctx.beginPath(); ctx.arc(dx, -dH, dW / 2, Math.PI, 0); ctx.fill(); ctx.stroke();
    const dc = o.doorCol || ['#2a3a2a', '#4a2a1a', '#1a2430', '#3a2a1a'][Math.floor(r() * 4)];
    const open = o.doorOpen ?? 0;
    ctx.fillStyle = '#100a06'; ctx.fillRect(dx - dW / 2, -dH, dW, dH);
    if (open > 0.02 && (o.lit || 0) > 0) { glow(ctx, dx, -dH / 2, 90, '#ffb060', 0.5 * open * (o.lit || 0)); }
    ctx.fillStyle = dc; ctx.fillRect(dx - dW / 2, -dH, dW * (1 - open * 0.85), dH); ctx.strokeRect(dx - dW / 2, -dH, dW * (1 - open * 0.85), dH);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.strokeRect(dx - dW / 2 + 8, -dH + 10, dW * (1 - open * 0.85) - 16, dH * 0.4); ctx.strokeRect(dx - dW / 2 + 8, -dH * 0.5, dW * (1 - open * 0.85) - 16, dH * 0.4); ctx.strokeStyle = INK;
    if (o.mark) { ctx.strokeStyle = '#e8d8a0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(dx - 20, -dH * 0.75); ctx.lineTo(dx + 20, -dH * 0.35); ctx.moveTo(dx + 20, -dH * 0.75); ctx.lineTo(dx - 20, -dH * 0.35); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 3; }
    if (o.crepe) { ctx.fillStyle = '#100808'; ctx.beginPath(); ctx.moveTo(dx - 16, -dH - 6); ctx.quadraticCurveTo(dx, -dH + 10 + Math.sin(t * 3) * 2, dx + 16, -dH - 6); ctx.lineTo(dx + 10, -dH + 60 + Math.sin(t * 2.5) * 4); ctx.lineTo(dx, -dH + 30); ctx.lineTo(dx - 10, -dH + 60 + Math.sin(t * 2.7) * 4); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#b8ac98'; for (let i = 0; i < 2; i++) { ctx.fillRect(dx - dW / 2 - 16 + i * 6, 0 - 14 * (i + 1) + 14, dW + 32 - i * 12, 14); ctx.strokeRect(dx - dW / 2 - 16 + i * 6, -14 * (i + 1) + 14, dW + 32 - i * 12, 14); }
    // hanging shop sign on a bracket (swings)
    if (o.sign) signBoard(ctx, o.sign.x ?? w - 10, -h + fh + 30, t, o.sign);
    if (o.lamp) lantern(ctx, dx + dW / 2 + 26, -dH - 10, t, o.lamp, o.seed || 1);
    ctx.restore();
}
function sashWindow(ctx, cx, cy, ww, wh, t, o = {}) {
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillStyle = '#e4dccb'; ctx.fillRect(cx - ww / 2 - 6, cy - wh / 2 - 8, ww + 12, wh + 16);            // trim
    ctx.fillStyle = '#d8ccb4'; ctx.fillRect(cx - ww / 2 - 10, cy - wh / 2 - 16, ww + 20, 10); ctx.strokeRect(cx - ww / 2 - 10, cy - wh / 2 - 16, ww + 20, 10);
    const lit = o.lit || 0;
    ctx.fillStyle = lit > 0.05 ? vgr(ctx, cy - wh / 2, cy + wh / 2, [[0, col(mix('#2a2a22', '#ffc870', lit))], [1, col(mix('#1a1610', '#e08a3a', lit))]]) : vgr(ctx, cy - wh / 2, cy + wh / 2, [[0, '#4a5048'], [1, '#1a1a16']]);
    ctx.fillRect(cx - ww / 2, cy - wh / 2, ww, wh);
    if (o.face) o.face(ctx, cx, cy, ww, wh, t);
    if (lit < 0.05) { ctx.fillStyle = 'rgba(255,240,200,0.18)'; poly(ctx, [[cx - ww / 2, cy - wh / 2 + wh * 0.2], [cx - ww / 2 + ww * 0.5, cy - wh / 2], [cx - ww / 2 + ww * 0.75, cy - wh / 2], [cx - ww / 2, cy - wh / 2 + wh * 0.6]]); ctx.fill(); }
    ctx.strokeStyle = '#e8e0cc'; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let i = 1; i < 3; i++) { ctx.moveTo(cx - ww / 2 + ww * i / 3, cy - wh / 2); ctx.lineTo(cx - ww / 2 + ww * i / 3, cy + wh / 2); }
    for (let i = 1; i < 4; i++) { ctx.moveTo(cx - ww / 2, cy - wh / 2 + wh * i / 4); ctx.lineTo(cx + ww / 2, cy - wh / 2 + wh * i / 4); }
    ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(cx - ww / 2, cy - wh / 2, ww, wh);
    if (lit > 0.05) glow(ctx, cx, cy, ww * 1.3, '#ffa040', 0.35 * lit);
    // shutters: hinge outward when open, swing across when shut
    const sh = clamp(o.shut || 0), sc = o.shCol || '#2a3a2a';
    for (const s of [-1, 1]) {
        const k = Math.cos(sh * Math.PI / 2), sw = ww / 2;
        const xa = cx + s * ww / 2, xb = cx + s * ww / 2 + s * sw * k * 1.0 - s * (1 - k) * ww / 2 * 2 * sh;
        const xl = Math.min(xa, xa + s * sw * k), xr = Math.max(xa, xa + s * sw * k);
        let L = sh < 0.5 ? xl : Math.min(cx, xa), R = sh < 0.5 ? xr : Math.max(cx, xa);
        if (sh >= 0.5) { const cov = (sh - 0.5) * 2; if (s < 0) { L = xa; R = lerp(xa + 2, cx, cov); } else { R = xa; L = lerp(xa - 2, cx, cov); } }
        if (R - L < 2) continue;
        ctx.fillStyle = sc; ctx.fillRect(L, cy - wh / 2, R - L, wh); ctx.strokeRect(L, cy - wh / 2, R - L, wh);
        ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.5; for (let yy = cy - wh / 2 + 8; yy < cy + wh / 2; yy += 9) { ctx.beginPath(); ctx.moveTo(L + 3, yy); ctx.lineTo(R - 3, yy); ctx.stroke(); } ctx.strokeStyle = INK; ctx.lineWidth = 3;
    }
    ctx.restore();
}
function signBoard(ctx, x, y, t, o) {
    const sw = (o.swing ?? 0.12) * Math.sin(t * (o.f || 2.2) + (o.ph || 0)) + (o.gust || 0) * kick(t, 0.2) * 0.1;
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(110, 0); ctx.moveTo(-10, 0); ctx.lineTo(30, -30); ctx.stroke();
    ctx.translate(80, 0); ctx.rotate(sw); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-26, 16); ctx.moveTo(26, 0); ctx.lineTo(26, 16); ctx.stroke();
    ctx.fillStyle = o.col || '#5a3a1a'; rr(ctx, -46, 16, 92, 64, 6); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#d8b060'; ctx.strokeStyle = '#d8b060'; ctx.lineWidth = 3;
    const k = o.kind || 'mug';
    if (k === 'mug') { ctx.fillRect(-14, 30, 24, 34); ctx.beginPath(); ctx.arc(14, 46, 9, -1.4, 1.4); ctx.stroke(); }
    else if (k === 'boot') { ctx.beginPath(); ctx.moveTo(-14, 28); ctx.lineTo(4, 28); ctx.lineTo(4, 54); ctx.lineTo(24, 58); ctx.lineTo(24, 68); ctx.lineTo(-14, 68); ctx.closePath(); ctx.fill(); }
    else if (k === 'key') { ctx.beginPath(); ctx.arc(-16, 48, 10, 0, TAU); ctx.stroke(); ctx.fillRect(-6, 46, 34, 5); ctx.fillRect(20, 46, 5, 12); }
    else if (k === 'apoth') { ctx.beginPath(); ctx.moveTo(-6, 28); ctx.lineTo(6, 28); ctx.lineTo(6, 38); ctx.lineTo(18, 64); ctx.lineTo(-18, 64); ctx.lineTo(-6, 38); ctx.closePath(); ctx.fill(); }
    else if (k === 'fish') { ellipse(ctx, -4, 48, 22, 9); ctx.fill(); poly(ctx, [[16, 48], [28, 38], [28, 58]]); ctx.fill(); }
    else { ctx.font = '700 20px Cinzel'; ctx.textAlign = 'center'; ctx.fillText(o.text || 'INN', 0, 56); }
    ctx.restore();
}
function lantern(ctx, x, y, t, k = 1, seed = 1) {
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-26, -40); ctx.lineTo(0, -40); ctx.lineTo(0, -26); ctx.stroke();
    ctx.fillStyle = '#1a1410'; poly(ctx, [[-14, -26], [14, -26], [8, -36], [-8, -36]]); ctx.fill(); ctx.stroke();
    const fl = k * (0.85 + 0.15 * fbm(t * 7, seed));
    ctx.fillStyle = col(mix('#3a3020', '#ffd890', fl)); ctx.fillRect(-12, -26, 24, 34); ctx.strokeRect(-12, -26, 24, 34);
    ctx.fillStyle = '#1a1410'; ctx.fillRect(-14, 8, 28, 6); ctx.restore();
    if (k > 0.02) { glow(ctx, x, y - 8, 120, '#ff9a40', 0.55 * fl); glow(ctx, x, y - 8, 30, '#fff0c0', 0.8 * fl); }
}
function houseRow(ctx, x0, n, yG, t, o = {}) {
    let x = x0; const r = rngFrom(o.seed || 5); const out = [];
    for (let i = 0; i < n; i++) {
        const w = (o.w || 300) * (0.85 + r() * 0.35), h = (o.h || 640) * (0.88 + r() * 0.25), sd = (o.seed || 5) * 10 + i;
        const signK = ['mug', 'boot', 'key', 'apoth', 'fish', 'INN'][Math.floor(r() * 6)];
        house(ctx, x, yG, w, h, t, Object.assign({ seed: sd, floors: h > (o.h || 640) * 1.05 ? 4 : 3, bays: 3, doorBay: Math.floor(r() * 3), wood: r() < (o.woodP ?? 0.25) ? ['#6a4a2a', '#5a4430', '#7a5a3a'][Math.floor(r() * 3)] : null,
            sign: r() < (o.signP ?? 0.5) ? { kind: signK, swing: 0.1 + r() * 0.1, ph: r() * 6, f: 1.8 + r() } : null, lamp: r() < (o.lampP ?? 0.4) ? (o.lampK ?? 1) : 0, chimSmoke: r() < (o.smokeP ?? 0.3) }, typeof o.each === 'function' ? o.each(i, sd) : o.each || {}));
        out.push([x, w]); x += w + (o.gap ?? 0);
    }
    return out;
}
// ---------------------------------------------------------------- facade texture (cached) for perspective walls
function facadeTex(key, n, o = {}) {
    return cached('fac' + key, Math.round(n * 330), 900, (x, w, h) => {
        houseRow(x, 0, n, h, 0, Object.assign({ seed: key.length * 7 + (o.seed || 1), h: 700, w: 330, signP: 0.35 }, o));
    });
}
// draw an image onto a vertical wall in perspective, sliced into strips. near edge (xa, ya top, yb bottom) -> far edge (xc, yc, yd)
function perspWall(ctx, img, xa, ya, yb, xc, yc, yd, o = {}) {
    const n = o.n || 80, za = 1, zc = o.zr || ((yb - ya) / (yd - yc));     // depth ratio from apparent heights
    const u0 = o.u0 || 0, u1 = o.u1 || 1;
    for (let i = 0; i < n; i++) {
        const s0 = i / n, s1 = (i + 1) / n;
        // perspective-correct interpolation of texture u along screen
        const uz = s => (s / zc) / ((1 - s) / za + s / zc);
        const xs0 = lerp(xa, xc, s0), xs1 = lerp(xa, xc, s1), t0 = lerp(ya, yc, s0), b0 = lerp(yb, yd, s0), t1 = lerp(ya, yc, s1), b1 = lerp(yb, yd, s1);
        const tu0 = lerp(u0, u1, uz(s0)), tu1 = lerp(u0, u1, uz(s1));
        const sx = tu0 * img.width, sw = Math.max(1, (tu1 - tu0) * img.width);
        ctx.drawImage(img, sx, 0, sw, img.height, Math.min(xs0, xs1) - 0.5, Math.min(t0, t1), Math.abs(xs1 - xs0) + 1, Math.max(b0, b1) - Math.min(t0, t1));
    }
    if (o.shade) { ctx.save(); ctx.fillStyle = lg(ctx, xa, 0, xc, 0, [[0, col(o.shade, o.nearA ?? 0)], [1, col(o.shade, o.farA ?? 0.6)]]); poly(ctx, [[xa, ya], [xc, yc], [xc, yd], [xa, yb]]); ctx.fill(); ctx.restore(); }
}
// ---------------------------------------------------------------- ground
function cobbles(ctx, x0, y0, x1, y1, o = {}) {
    const base = o.col || '#6a5a44';
    ctx.fillStyle = vgr(ctx, y0, y1, [[0, col(shade(base, -0.25))], [1, col(base)]]); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    const r = rngFrom(o.seed || 3), rows = o.rows || 28;
    for (let j = 0; j < rows; j++) {
        const v = j / rows, y = lerp(y0, y1, Math.pow(v, o.pow || 1.8)), hgt = (lerp(y0, y1, Math.pow((j + 1) / rows, o.pow || 1.8)) - y);
        const cw = 20 + hgt * 2.6; let x = x0 - r() * cw;
        while (x < x1) { const w = cw * (0.7 + r() * 0.5); ctx.fillStyle = col(shade(base, (r() - 0.55) * 0.35)); ellipse(ctx, x + w / 2, y + hgt / 2, w / 2 - 1.5, hgt / 2 - 1); ctx.fill(); if (hgt > 6) { ctx.fillStyle = 'rgba(255,240,200,0.08)'; ellipse(ctx, x + w / 2, y + hgt * 0.35, w / 3, hgt / 5); ctx.fill(); } x += w; }
    }
}
// puddle of stagnant water (reflects the sky; ripples when touched)
function puddle(ctx, x, y, rx, ry, t, o = {}) {
    ctx.save(); ellipse(ctx, x, y, rx, ry); ctx.clip();
    ctx.fillStyle = vgr(ctx, y - ry, y + ry, [[0, col(o.sky || '#c8b870')], [1, col(o.deep || '#3a3a20')]]); ctx.fillRect(x - rx, y - ry, rx * 2, ry * 2);
    ctx.fillStyle = 'rgba(70,80,30,0.35)'; for (let i = 0; i < 6; i++) { ellipse(ctx, x + (hash(i + 1) - 0.5) * rx * 1.6, y + (hash(i + 5) - 0.5) * ry, rx * 0.25, ry * 0.2); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,240,190,0.4)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) { const k = ((t * 0.5 + i / 3) % 1); ellipse(ctx, x + (hash(i * 3) - 0.5) * rx, y + (hash(i * 7) - 0.5) * ry * 0.6, rx * 0.3 * k, ry * 0.3 * k); ctx.globalAlpha = 1 - k; ctx.stroke(); }
    ctx.restore();
}
