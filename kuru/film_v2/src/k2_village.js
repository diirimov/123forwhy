// ============================================================================
// KURU V2 film · a Fore hamlet in the 1950s.
// Round houses with low walls of upright woven cane and tall cones of kunai-grass thatch (smoke seeps
// out through the thatch: there is no chimney); the larger men's house; sweet-potato mounds and fenced
// gardens on the slopes; sugarcane, bananas, cordyline at the house corners; pigs; net bags hung by doors;
// earth ovens of hot stones under banana leaves. Later decades: rectangular houses, woven walls, iron roofs.
// ============================================================================
'use strict';
function roundHouse(ctx, x, y, s, o = {}) {
    const t = o.t || 0, r = rngFrom(o.seed || 1), lx = o.lx ?? 0.5, dk = o.dark ?? 0, big = o.big ? 1.35 : 1;
    const wallW = 250 * big, wallH = 110 * big, roofH = 215 * big * (o.tall || 1), eave = 46 * big;
    const roofC = o.roofCol || '#7a6438', wallC = o.wallCol || '#5a4226';
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    contactShadow(ctx, 0, 6, wallW * 0.95, 0.55);
    // wall: upright cane, bound with horizontal withes
    const wall = () => { ctx.beginPath(); ctx.moveTo(-wallW / 2, 0); ctx.lineTo(-wallW / 2, -wallH); ctx.quadraticCurveTo(0, -wallH - 16, wallW / 2, -wallH); ctx.lineTo(wallW / 2, 0); ctx.quadraticCurveTo(0, 18, -wallW / 2, 0); ctx.closePath(); };
    wall(); ctx.fillStyle = lg(ctx, -wallW / 2, 0, wallW / 2, 0, [[0, shade(wallC, 0.55 + dk * 0.3)], [0.5 + lx * 0.3, shade(wallC, dk * 0.4)], [1, shade(wallC, 0.6 + dk * 0.3)]]); ctx.fill();
    ctx.save(); wall(); ctx.clip();
    for (let i = -16; i <= 16; i++) { const xx = i * 8 + r() * 2; ctx.strokeStyle = `rgba(0,0,0,${0.25 + r() * 0.2})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xx, 14); ctx.lineTo(xx, -wallH - 20); ctx.stroke(); ctx.strokeStyle = `rgba(230,200,150,${0.06 + r() * 0.06})`; ctx.beginPath(); ctx.moveTo(xx + 3, 14); ctx.lineTo(xx + 3, -wallH - 20); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(30,18,8,0.6)'; ctx.lineWidth = 4; [0.3, 0.65].forEach(u => { ctx.beginPath(); ctx.moveTo(-wallW / 2, -wallH * u); ctx.quadraticCurveTo(0, -wallH * u + 12, wallW / 2, -wallH * u); ctx.stroke(); });
    ctx.restore();
    // doorway: low opening with a plank door half open, firelight inside
    const dw = 46 * big, dh = 72 * big, dx = o.doorX ?? 0;
    ctx.fillStyle = '#0a0503'; ctx.beginPath(); ctx.moveTo(dx - dw / 2, 4); ctx.lineTo(dx - dw / 2, -dh + 8); ctx.quadraticCurveTo(dx, -dh - 4, dx + dw / 2, -dh + 8); ctx.lineTo(dx + dw / 2, 4); ctx.closePath(); ctx.fill();
    const lit = o.lit ?? 0.5; if (lit > 0) { const f = flick(t, o.seed || 1) * lit; glow(ctx, dx, -dh * 0.4, 70 * big, '#ff7a2a', 0.55 * f); glow(ctx, dx, -10, 26 * big, '#ffc060', 0.6 * f); }
    ctx.fillStyle = shade('#5a3e22', dk * 0.5); ctx.fillRect(dx + dw / 2 - 6, -dh + 6, 16, dh - 2);
    // roof: tall cone of thatch in overlapping tiers; ragged eave
    const tiers = 4;
    for (let k = 0; k < tiers; k++) {
        const u0 = k / tiers, u1 = (k + 1) / tiers, yb = lerp(-wallH + 30, -wallH - roofH, u0), yt = lerp(-wallH + 30, -wallH - roofH, u1), wb = (wallW / 2 + eave) * Math.pow(1 - u0, 0.78) + 8 * u0, wt = (wallW / 2 + eave) * Math.pow(1 - u1, 0.78) + 8 * u1;
        const tier = () => { ctx.beginPath(); ctx.moveTo(-wb, yb); for (let i = 0; i <= 18; i++) { const v = i / 18; ctx.lineTo(lerp(-wb, wb, v), yb + Math.sin(v * Math.PI) * 18 * (1 - u0) + (i % 2) * 8 + r() * 4); } ctx.lineTo(wt, yt); ctx.lineTo(-wt, yt); ctx.closePath(); };
        tier(); ctx.fillStyle = lg(ctx, -wb, 0, wb, 0, [[0, shade(roofC, 0.6 + dk * 0.3)], [0.38 + lx * 0.3, shade(roofC, dk * 0.4 - 0.05 * k)], [0.75, shade(roofC, 0.3 + dk * 0.3)], [1, shade(roofC, 0.7 + dk * 0.2)]]); ctx.fill();
        ctx.save(); tier(); ctx.clip(); ctx.lineCap = 'round';
        for (let i = 0; i < 70; i++) { const v = r(), bx = lerp(-wb, wb, v), by = yb + 10, tx = lerp(-wt, wt, v); const a = 0.25 + r() * 0.75;
            ctx.strokeStyle = r() < 0.5 ? `rgba(0,0,0,${0.22 * a})` : `rgba(250,220,150,${0.14 * a * (1 - dk)})`; ctx.lineWidth = 1.5 + r() * 2; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(lerp(bx, tx, 0.5 + r() * 0.5), lerp(by, yt, 0.5 + r() * 0.5)); ctx.stroke(); }
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-wb, yt - 2, wb * 2, 14);
        ctx.restore();
    }
    // top knot / finial
    ctx.fillStyle = shade(roofC, 0.45 + dk * 0.3); ctx.beginPath(); ctx.moveTo(-12, -wallH - roofH + 12); ctx.quadraticCurveTo(-4, -wallH - roofH - 30, 0, -wallH - roofH - 48); ctx.quadraticCurveTo(4, -wallH - roofH - 30, 12, -wallH - roofH + 12); ctx.closePath(); ctx.fill();
    if (o.rim) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = o.rim; ctx.lineWidth = 6; ctx.beginPath(); const sd = lx > 0 ? 1 : -1; ctx.moveTo(sd * (wallW / 2 + eave), -wallH + 30); ctx.lineTo(sd * 10, -wallH - roofH); ctx.stroke(); ctx.restore(); }
    // net bag hung by the door, cordyline at the corner
    if (o.bag) bilum(ctx, dx - dw / 2 - 40, -wallH + 10, 0.32, t, 1);
    ctx.restore();
    // smoke seeping out through the whole thatch
    if (o.smoke) thatchSmoke(ctx, x, y - (wallH + roofH * 0.55) * s, wallW * 0.5 * s, roofH * s, t, o.smoke, o.smokeCol || '#8a8680', o.seed || 1);
}
function thatchSmoke(ctx, x, y, w, h, t, a, c, seed) {
    const sp = fogSprite(), tc = pooled('smk' + c, sp.width, sp.height), tx = tc.getContext('2d');
    tx.drawImage(sp, 0, 0); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = c; tx.fillRect(0, 0, sp.width, sp.height);
    const r = rngFrom(seed * 9 + 3);
    ctx.save();
    for (let i = 0; i < 14; i++) { const life = 5 + r() * 3, u = ((t + r() * life) % life) / life, px = x + (r() - 0.5) * w * 1.4 + Math.sin(t * 0.4 + i) * 20 + u * 120, py = y + h * 0.3 - u * h * 2.2, s = (0.3 + u * 1.6) * w;
        ctx.globalAlpha = a * 0.35 * Math.sin(u * Math.PI) * (0.6 + r() * 0.4); ctx.drawImage(tc, px - s, py - s * 0.6, s * 2, s * 1.2); }
    ctx.restore();
}
// a later-decades house: rectangular, woven bamboo walls, corrugated iron roof
function tinHouse(ctx, x, y, s, o = {}) {
    const t = o.t || 0, lx = o.lx ?? 0.5, w = 330, h = 150, rh = 90, dk = o.dark ?? 0, rust = o.rust ?? 0.3;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    contactShadow(ctx, 0, 6, w * 0.7, 0.5);
    ctx.fillStyle = shade('#4a3422', dk); for (const px of [-w / 2 + 10, w / 2 - 10]) ctx.fillRect(px - 6, -40, 12, 42);
    ctx.fillStyle = lg(ctx, -w / 2, 0, w / 2, 0, [[0, shade('#8a7048', 0.4 + dk)], [0.6, shade('#a08458', dk)], [1, shade('#8a7048', 0.5 + dk)]]); ctx.fillRect(-w / 2, -h - 40, w, h);
    ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h - 40, w, h); ctx.clip(); ctx.strokeStyle = 'rgba(40,25,10,0.35)'; ctx.lineWidth = 2;
    for (let k = -30; k < 30; k++) { ctx.beginPath(); ctx.moveTo(k * 14, -40); ctx.lineTo(k * 14 + 60, -h - 40); ctx.stroke(); ctx.beginPath(); ctx.moveTo(k * 14, -h - 40); ctx.lineTo(k * 14 + 60, -40); ctx.stroke(); } ctx.restore();
    ctx.fillStyle = '#0c0806'; ctx.fillRect(-30, -120, 60, 80); ctx.fillStyle = '#0c0806'; ctx.fillRect(70, -150, 50, 40);
    ctx.fillStyle = lg(ctx, -w / 2, -h - 40 - rh, w / 2, -h - 40, [[0, shade('#9aa0a0', 0.3 + dk)], [0.5, shade('#c0c4c0', dk)], [1, shade('#8a8a86', 0.4 + dk)]]);
    ctx.beginPath(); ctx.moveTo(-w / 2 - 30, -h - 30); ctx.lineTo(0, -h - 40 - rh); ctx.lineTo(w / 2 + 30, -h - 30); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 3; for (let k = -24; k <= 24; k++) { ctx.beginPath(); ctx.moveTo(k * 8, -h - 40 - rh); ctx.lineTo(k * 14, -h - 20); ctx.stroke(); }
    ctx.fillStyle = `rgba(140,70,30,${rust})`; for (let k = 0; k < 8; k++) { ellipse(ctx, -120 + k * 34, -h - 40 - (k % 3) * 18, 26, 10); ctx.fill(); } ctx.restore();
    ctx.restore();
    if (o.smoke) thatchSmoke(ctx, x + 60 * s, y - (h + 60) * s, 40 * s, 200 * s, t, o.smoke * 0.6, '#8a8680', 5);
}
// sweet-potato mounds with heart-shaped leaves
function kaukau(ctx, x0, x1, y, seed, c, t, o = {}) {
    const r = rngFrom(seed), sc = o.s || 1;
    for (let x = x0; x < x1; x += (80 + r() * 50) * sc) {
        const w = (60 + r() * 30) * sc, yy = y + r() * 20 * sc;
        ctx.fillStyle = lg(ctx, 0, yy - 26 * sc, 0, yy + 20 * sc, [[0, c.soilL || '#6a4a30'], [1, c.soil || '#3a2618']]); ellipse(ctx, x, yy, w, 26 * sc); ctx.fill();
        for (let k = 0; k < 9; k++) { const lx = x + (r() - 0.5) * w * 1.6, ly = yy - 18 * sc + r() * 22 * sc, ls = (11 + r() * 8) * sc, a = r() * TAU + Math.sin(t + k) * 0.05;
            ctx.save(); ctx.translate(lx, ly); ctx.rotate(a); ctx.fillStyle = r() < 0.4 ? c.lite : c.leaf; ctx.beginPath(); ctx.moveTo(0, ls * 0.3); ctx.bezierCurveTo(-ls, -ls * 0.2, -ls * 0.4, -ls, 0, -ls * 0.5); ctx.bezierCurveTo(ls * 0.4, -ls, ls, -ls * 0.2, 0, ls * 0.3); ctx.fill(); ctx.restore(); }
    }
}
// a garden fence of split stakes, lashed
function stakeFence(ctx, x0, x1, y, h, c = '#3a2a18', t = 0, o = {}) {
    const r = rngFrom(o.seed || 4); ctx.save(); ctx.lineCap = 'round';
    for (let x = x0; x <= x1; x += 13 + r() * 6) { const hh = h * (0.85 + r() * 0.3); ctx.strokeStyle = r() < 0.5 ? c : shade(c, 0.3); ctx.lineWidth = 5 + r() * 3; ctx.beginPath(); ctx.moveTo(x, y + r() * 4); ctx.lineTo(x + (r() - 0.5) * 6, y - hh); ctx.stroke(); }
    ctx.strokeStyle = shade(c, 0.4); ctx.lineWidth = 4; [0.3, 0.68].forEach(u => { ctx.beginPath(); ctx.moveTo(x0, y - h * u); ctx.quadraticCurveTo((x0 + x1) / 2, y - h * u + 6, x1, y - h * u + 2); ctx.stroke(); });
    ctx.restore();
}
function sugarcane(ctx, x, y, h, seed, c, t) {
    const r = rngFrom(seed); ctx.save(); ctx.translate(x, y);
    for (let i = 0; i < 6; i++) { const bx = (i - 3) * 10, lean = (i - 3) * 0.06 + Math.sin(t * 0.8 + i) * 0.02, hh = h * (0.8 + r() * 0.3); const tx = bx + Math.sin(lean) * hh, ty = -hh;
        ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.strokeStyle = c.leaf; ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { const u = 0.5 + k * 0.09, px = lerp(bx, tx, u), py = ty * u, s_ = k % 2 ? 1 : -1; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + s_ * 50, py - 20, px + s_ * 90, py + 30); ctx.stroke(); } }
    ctx.restore();
}
// earth oven: a mound of banana leaves over hot stones, steam rising
function earthOven(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    contactShadow(ctx, 0, 6, 200, 0.5);
    ctx.fillStyle = '#2a1a10'; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI; ellipse(ctx, Math.cos(a) * 180, 6 - Math.sin(a) * 8, 30, 16); ctx.fill(); }
    const lv = ['#3a5a22', '#4a6a2a', '#2e4a1c', '#5a7a32'];
    for (let i = 0; i < 9; i++) { ctx.save(); ctx.rotate((i - 4) * 0.22); ctx.fillStyle = lv[i % 4]; ctx.beginPath(); ctx.ellipse(0, -50, 70, 150, 0, Math.PI, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(220,240,180,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -190); ctx.stroke(); ctx.restore(); }
    ctx.restore();
    // steam
    const sp = fogSprite(), r = rngFrom(5); ctx.save();
    for (let i = 0; i < 10; i++) { const life = 3 + r() * 2, u = ((t + r() * life) % life) / life, px = x + (r() - 0.5) * 140 * s + Math.sin(t + i) * 15, py = y - 150 * s - u * 520 * s, sz = (60 + u * 180) * s;
        ctx.globalAlpha = (o.a ?? 0.35) * Math.sin(u * Math.PI); ctx.drawImage(sp, px - sz, py - sz * 0.7, sz * 2, sz * 1.4); }
    ctx.restore();
}
function firePit(ctx, x, y, s, t, k = 1, seed = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    lightPool(ctx, 0, 6, 520, '#ff7a2a', 0.45 * k * flick(t, seed));
    ctx.fillStyle = '#1a120c'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ellipse(ctx, Math.cos(a) * 60, Math.sin(a) * 14 + 4, 20, 12); ctx.fill(); }
    ctx.strokeStyle = '#2a1a0e'; ctx.lineWidth = 12; ctx.lineCap = 'round'; [[-50, 10, 34, -18], [44, 12, -34, -22], [-8, 14, 8, -30]].forEach(([a, b, c2, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c2, d); ctx.stroke(); });
    ctx.restore();
    flame(ctx, x, y - 8 * s, 70 * s, 170 * s * flick(t, seed), t, k, seed);
    embersUp(ctx, x, y - 50 * s, 110 * s, 600 * s, t, k, 26, seed + 2);
}
function embersUp(ctx, x, y, w, h, t, k, n, seed) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = rngFrom(seed);
    for (let i = 0; i < n; i++) { const life = 1.5 + r() * 2, u = ((t + r() * life) % life) / life, px = x + (r() - 0.5) * w + Math.sin(t * 2 + i) * 20 * u, py = y - u * h, a = Math.sin(u * Math.PI) * k * (0.5 + 0.5 * Math.sin(t * 20 + i));
        ctx.fillStyle = `rgba(255,${150 + r() * 80},60,${a})`; ellipse(ctx, px, py, 2.2, 2.2); ctx.fill(); }
    ctx.restore();
}
// a small black highland pig, rooting
function pig(ctx, x, y, s, t, dir = 1, seed = 1) {
    const root = Math.max(0, Math.sin(t * 3 + seed)) * 0.15, step = Math.sin(t * 6 + seed);
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    contactShadow(ctx, 0, 4, 110, 0.5);
    ctx.fillStyle = '#1a1412';
    for (const [lx, ph] of [[-50, 0], [-30, 1], [40, 1], [58, 0]]) { ctx.fillRect(lx - 7, -40 + (ph ? step : -step) * 3, 14, 42); }
    ellipse(ctx, 0, -62, 92, 46); ctx.fill();
    ctx.save(); ctx.translate(80, -70); ctx.rotate(0.3 + root); ellipse(ctx, 20, 6, 40, 30); ctx.fill(); ctx.fillStyle = '#3a2a26'; ellipse(ctx, 56, 12, 12, 14); ctx.fill(); ctx.fillStyle = '#1a1412'; ctx.beginPath(); ctx.moveTo(4, -20); ctx.lineTo(18, -44); ctx.lineTo(26, -18); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(120,100,90,0.35)'; ctx.lineWidth = 2; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.moveTo(-70 + k * 10, -100 + Math.abs(k - 7) * 2); ctx.lineTo(-74 + k * 10, -88 + Math.abs(k - 7) * 2); ctx.stroke(); }
    ctx.restore();
}
// a dirt path receding into the distance
function path2(ctx, pts, w0, w1, c = '#6a4a30', c2 = '#4a3220') {
    ctx.beginPath(); const n = pts.length;
    for (let i = 0; i < n; i++) { const w = lerp(w0, w1, i / (n - 1)); i ? ctx.lineTo(pts[i][0] - w, pts[i][1]) : ctx.moveTo(pts[i][0] - w, pts[i][1]); }
    for (let i = n - 1; i >= 0; i--) { const w = lerp(w0, w1, i / (n - 1)); ctx.lineTo(pts[i][0] + w, pts[i][1]); }
    ctx.closePath(); ctx.fillStyle = vgr(ctx, pts[n - 1][1], pts[0][1], [[0, c2], [1, c]]); ctx.fill();
}
// ground plane: packed earth with grass patches, worn mottling, stones; o.grass (0..1) how green it is
function groundPlane(ctx, y, c0, c1, o = {}) {
    const D = o.depth ?? 900;
    ctx.fillStyle = vgr(ctx, y, y + D, [[0, c0], [1, c1]]); ctx.fillRect(-3000, y, 9000, 4000);
    const r = rngFrom(o.seed || 3), g = o.grass ?? 0.6, gc = o.grassC || ['#4a5a28', '#5e6e30', '#3a4a20', '#6e7a38'];
    // large soft patches (grass / bare / damp)
    for (let i = 0; i < 70; i++) { const u = Math.pow(r(), 1.3), py = y + u * D, px = -800 + r() * 2700, w = (60 + r() * 220) * (0.3 + u * 1.6), hh = w * (0.12 + u * 0.12);
        const k = r(); ctx.fillStyle = k < g ? col(gc[i % gc.length], 0.35 + r() * 0.3) : k < g + 0.2 ? 'rgba(0,0,0,0.12)' : 'rgba(200,160,110,0.08)'; ellipse(ctx, px, py, w, hh); ctx.fill(); }
    // short grass strokes on the green patches, larger toward camera
    ctx.lineCap = 'round';
    for (let i = 0; i < (o.blades ?? 900) * g; i++) { const u = Math.pow(r(), 1.1), py = y + u * D, px = -400 + r() * 1900, l = 3 + u * 26 * (0.6 + r() * 0.8);
        ctx.strokeStyle = col(gc[i % gc.length], 0.5 + r() * 0.4); ctx.lineWidth = 1 + u * 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (r() - 0.5) * l * 0.6, py - l); ctx.stroke(); }
    for (let i = 0; i < (o.n ?? 160); i++) { const px = -600 + r() * 2300, py = y + Math.pow(r(), 1.5) * D, s = 1.5 + (py - y) / 70 * r();
        ctx.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.22)' : 'rgba(220,180,120,0.08)'; ellipse(ctx, px, py, s * 2.4, s * 0.8); ctx.fill(); }
}
// ground detail: grass tufts, small plants, leaf litter and stones, denser and larger toward the camera
function groundDetail(ctx, x0, x1, y0, y1, seed, pal, t, o = {}) {
    const r = rngFrom(seed), n = o.n ?? 120;
    const items = []; for (let i = 0; i < n; i++) { const u = Math.pow(r(), 0.8), y = lerp(y0, y1, u), x = lerp(x0, x1, r()); if (o.avoid && o.avoid(x, y)) continue; items.push([x, y, u, r()]); }
    items.sort((a, b) => a[1] - b[1]);
    for (const [x, y, u, k] of items) {
        const s = lerp(0.25, 1, u) * (o.s ?? 1);
        if (k < 0.45) kunai(ctx, x, y, 90 * s, seed + Math.floor(x), pal, t, 9, 0);
        else if (k < 0.6) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, x, y + 3, 16 * s, 5 * s); ctx.fill(); ctx.fillStyle = col(mix('#6a5a48', '#000', 0.3 * (1 - u))); ellipse(ctx, x, y, 14 * s, 8 * s); ctx.fill(); }
        else if (k < 0.8) { for (let j = 0; j < 4; j++) { ctx.fillStyle = j % 2 ? '#5a3a1e' : '#7a5a2a'; ctx.save(); ctx.translate(x + j * 9 * s, y); ctx.rotate(j * 1.3 + k * 6); ctx.beginPath(); ctx.ellipse(0, 0, 12 * s, 4 * s, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
        else { ctx.save(); ctx.translate(x, y); ctx.fillStyle = pal.leaf; for (let j = 0; j < 5; j++) { ctx.rotate(1.2); ctx.beginPath(); ctx.ellipse(0, -14 * s, 6 * s, 16 * s, 0, 0, TAU); ctx.fill(); } ctx.restore(); }
    }
}
// atmosphere: haze band at the horizon, warm wash from the sun side, cool shadows at the bottom
function airWash(ctx, o = {}) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (o.haze) { ctx.fillStyle = vgr(ctx, (o.hazeY ?? 1000) - 400, (o.hazeY ?? 1000) + 300, [[0, col(o.haze, 0)], [0.6, col(o.haze, o.hazeA ?? 0.25)], [1, col(o.haze, 0)]]); ctx.fillRect(0, 0, W, H); }
    if (o.warm) { ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rg(ctx, o.wx ?? 900, o.wy ?? 300, 50, 1400, [[0, col(o.warm, o.warmA ?? 0.5)], [1, col(o.warm, 0)]]); ctx.fillRect(0, 0, W, H); }
    if (o.cool) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = vgr(ctx, H * 0.55, H, [[0, col(o.cool, 0)], [1, col(o.cool, o.coolA ?? 0.4)]]); ctx.fillRect(0, 0, W, H); }
    ctx.restore();
}
