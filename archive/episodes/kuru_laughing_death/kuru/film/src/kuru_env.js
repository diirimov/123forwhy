// ============================================================================
// KURU · environments: Eastern Highlands of New Guinea (Okapa / Fore country) in the 1950s.
// Misty ridges, montane forest (pandanus, casuarina, tree ferns, bananas), kunai grass, sweet-potato gardens,
// round houses with tall conical thatched roofs, cooking fires, smoke.
// Everything is drawn in world units around (W/2, H) with depth layers.
// ============================================================================
'use strict';
const SKY = {
    dusk: [[0, '#0b1216'], [0.35, '#1c2a26'], [0.62, '#4a3a2a'], [0.8, '#a2552a'], [1, '#e08a3c']],
    night: [[0, '#04060a'], [0.5, '#0a1018'], [0.8, '#1a1a1e'], [1, '#2a1a14']],
    day: [[0, '#5d7a80'], [0.5, '#9fb2a8'], [0.85, '#d8d0b0'], [1, '#e8dcc0']],
    dawn: [[0, '#1a2430'], [0.45, '#4a5a64'], [0.75, '#c08a66'], [1, '#f0c890']],
};
function skyFill(ctx, kind = 'dusk', y0 = -400, y1 = 1500) { ctx.fillStyle = vgr(ctx, y0, y1, SKY[kind] || kind); ctx.fillRect(-3000, -3000, 9000, 9000); }
// a sun / moon glow low in the sky
function skyGlow(ctx, x, y, r, c, a) { glow(ctx, x, y, r, c, a, 'screen'); glow(ctx, x, y, r * 0.25, '#fff0c0', a * 0.6, 'screen'); }

// mountain ridge silhouette (y = base line of peaks), amp = peak height
function ridge(ctx, y, amp, seed, colTop, colBot, o = {}) {
    const x0 = o.x0 ?? -1600, x1 = o.x1 ?? 2700, step = o.step ?? 24, f = o.freq ?? 0.0016;
    ctx.beginPath(); ctx.moveTo(x0, y + 2400);
    for (let x = x0; x <= x1; x += step) {
        const n = fbm(x * f, seed) * 0.8 + fbm(x * f * 4.3, seed + 5) * 0.2, sharp = Math.abs(fbm(x * f * 1.7, seed + 9));
        ctx.lineTo(x, y - (n * 0.6 + 0.4) * amp - sharp * amp * 0.35);
    }
    ctx.lineTo(x1, y + 2400); ctx.closePath();
    ctx.fillStyle = vgr(ctx, y - amp * 1.2, y + (o.depth ?? 600), [[0, colTop], [1, colBot]]); ctx.fill();
    if (o.rim) { ctx.save(); ctx.clip(); ctx.translate(o.rimDx ?? -4, 4); ctx.strokeStyle = o.rim; ctx.lineWidth = 6; ctx.stroke(); ctx.restore(); }
    if (o.trees) {   // ragged tree-line texture along the crest
        ctx.fillStyle = o.treeCol || colTop; const r = rngFrom(seed * 31);
        for (let x = x0; x <= x1; x += o.trees) {
            const n = fbm(x * f, seed) * 0.8 + fbm(x * f * 4.3, seed + 5) * 0.2, sharp = Math.abs(fbm(x * f * 1.7, seed + 9));
            const yy = y - (n * 0.6 + 0.4) * amp - sharp * amp * 0.35, h = (6 + r() * 14) * (o.treeK ?? 1);
            ellipse(ctx, x, yy - h * 0.4, h * 0.5, h); ctx.fill();
        }
    }
}
// misty band between ridges (screen-space fog sprites tinted)
function mist(ctx, t, y, h, c = '#a8b8b0', a = 0.4, speed = 18, seed = 3, scale = 1.2) { fogLayer(ctx, t, y, h, c, a, speed, seed, scale); }

// --------------------------------------------------------------------------- plants
// pandanus: stilt roots, a straight trunk, crown of long drooping strap leaves
function pandanus(ctx, x, y, h, seed, c, t, o = {}) {
    const r = rngFrom(seed), sway = Math.sin(t * 0.8 + seed) * 0.04 + (o.wind || 0);
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = c.trunk || c; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) { ctx.lineWidth = h * 0.012; ctx.beginPath(); ctx.moveTo((i - 2) * h * 0.04, 0); ctx.quadraticCurveTo((i - 2) * h * 0.02, -h * 0.08, 0, -h * 0.16); ctx.stroke(); }
    ctx.lineWidth = h * 0.028; ctx.beginPath(); ctx.moveTo(0, -h * 0.14); ctx.quadraticCurveTo(h * 0.03, -h * 0.5, h * sway * 2, -h); ctx.stroke();
    ctx.translate(h * sway * 2, -h);
    ctx.fillStyle = c.leaf || c;
    for (let i = 0; i < 26; i++) {
        const a = -Math.PI / 2 + (r() - 0.5) * 3.6 + sway * 3, len = h * (0.22 + r() * 0.2), droop = 0.6 + r() * 0.6;
        ctx.save(); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.5, -len * 0.25 * (1 - droop), len, len * 0.35 * droop); ctx.quadraticCurveTo(len * 0.5, -len * 0.25 * (1 - droop) + 7, 0, 6); ctx.fill(); ctx.restore();
    }
    ctx.restore();
}
// casuarina: tall, feathery, wispy layered crown
function casuarina(ctx, x, y, h, seed, c, t, o = {}) {
    const r = rngFrom(seed), sway = Math.sin(t * 0.6 + seed) * 0.03 + (o.wind || 0);
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = c.trunk || c; ctx.lineCap = 'round'; ctx.lineWidth = h * 0.02;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(h * 0.02, -h * 0.5, h * sway * 3, -h); ctx.stroke();
    ctx.fillStyle = c.leaf || c;
    for (let k = 0; k < 7; k++) {
        const yy = -h * (0.35 + k * 0.1), w = h * (0.24 - k * 0.025) * (0.8 + r() * 0.4), xx = h * sway * 3 * (0.35 + k * 0.1);
        for (let j = 0; j < 8; j++) { const px = xx + (r() - 0.5) * w * 1.6, py = yy + (r() - 0.5) * h * 0.05; ellipse(ctx, px, py, w * (0.25 + r() * 0.2), h * 0.03, (r() - 0.5) * 0.5); ctx.fill(); }
    }
    ctx.restore();
}
// tree fern: thin trunk + radiating arching fronds
function treeFern(ctx, x, y, h, seed, c, t, o = {}) {
    const r = rngFrom(seed), sway = Math.sin(t * 0.9 + seed) * 0.05 + (o.wind || 0);
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = c.trunk || c; ctx.lineCap = 'round'; ctx.lineWidth = h * 0.035;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-h * 0.04, -h * 0.5, h * sway, -h); ctx.stroke();
    ctx.translate(h * sway, -h);
    for (let i = 0; i < 11; i++) {
        const a = Math.PI + 0.25 + i / 10 * (Math.PI - 0.5) + sway, len = h * (0.45 + r() * 0.15);
        fernFrond(ctx, 0, 0, a, len, c.leaf || c, r, 0.55 + r() * 0.3);
    }
    ctx.restore();
}
function fernFrond(ctx, x, y, a, len, fillc, r, droop = 0.6) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([u * len, Math.sin(u * Math.PI * 0.8) * -len * 0.12 + u * u * len * droop * 0.6]); }
    ctx.strokeStyle = fillc; ctx.lineWidth = Math.max(1.5, len * 0.012); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    ctx.fillStyle = fillc;
    for (let i = 1; i < 20; i++) { const u = i / 20, p = [u * len, Math.sin(u * Math.PI * 0.8) * -len * 0.12 + u * u * len * droop * 0.6], an = Math.atan2(len * 0.012 + u * len * droop * 0.06 - Math.cos(u * Math.PI * 0.8) * len * 0.03, len * 0.05), lw = len * 0.2 * Math.sin(Math.PI * Math.min(1, u * 1.15)) + 2;
        [-1, 1].forEach(s => { ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(an + s * 1.15); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(lw * 0.5, -lw * 0.16, lw, 0); ctx.quadraticCurveTo(lw * 0.5, lw * 0.16, 0, 0); ctx.fill(); ctx.restore(); }); }
    ctx.restore();
}
// banana plant: big torn paddle leaves
function banana(ctx, x, y, h, seed, c, t, o = {}) {
    const r = rngFrom(seed), sway = Math.sin(t * 1.1 + seed) * 0.06 + (o.wind || 0);
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = c.trunk || c; ctx.lineCap = 'round'; ctx.lineWidth = h * 0.06;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(h * sway * 0.3, -h * 0.55); ctx.stroke();
    ctx.translate(h * sway * 0.3, -h * 0.55);
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.42 + sway * 2 + (r() - 0.5) * 0.2; bananaLeaf(ctx, 0, 0, a, h * (0.5 + r() * 0.2), c.leaf || c, r, c.rib); }
    ctx.restore();
}
function bananaLeaf(ctx, x, y, a, len, fillc, r, rib, tears = 3) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    const w = len * 0.19, droop = len * 0.22;
    const C = u => [u * len, u * u * droop];
    const half = (sd) => { for (let i = 0; i <= 16; i++) { const u = i / 16, c = C(u), ww = Math.sin(Math.PI * Math.min(1, u * 1.05)) * w * (sd > 0 ? 1 : 0.85);
        const torn = (Math.floor(u * 8 + r() * 0.2) % (tears + 1) === 0 && u > 0.2 && u < 0.9) ? 0.55 : 1; ctx.lineTo(c[0] + sd * ww * 0.1, c[1] - sd * ww * torn); } };
    ctx.fillStyle = fillc; ctx.beginPath(); ctx.moveTo(0, 0); half(1); for (let i = 16; i >= 0; i--) { const u = i / 16, c = C(u), ww = Math.sin(Math.PI * Math.min(1, u * 1.05)) * w * 0.85; ctx.lineTo(c[0], c[1] + ww); } ctx.closePath(); ctx.fill();
    // lateral veins and midrib
    ctx.strokeStyle = rib || 'rgba(255,255,255,0.05)'; ctx.lineWidth = Math.max(1, len * 0.004);
    for (let i = 1; i < 14; i++) { const u = i / 14, c = C(u), ww = Math.sin(Math.PI * u) * w; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[0] + ww * 0.5, c[1] - ww * 0.95); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[0] + ww * 0.5, c[1] + ww * 0.8); ctx.stroke(); }
    ctx.lineWidth = Math.max(1.5, len * 0.012); ctx.beginPath(); ctx.moveTo(0, 0); for (let i = 1; i <= 16; i++) { const c = C(i / 16); ctx.lineTo(c[0], c[1]); } ctx.stroke();
    ctx.restore();
}
// kunai grass tuft
function grass(ctx, x, y, h, seed, c, t, n = 14, wind = 0) {
    const r = rngFrom(seed); ctx.save(); ctx.strokeStyle = c; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const a = (r() - 0.5) * 0.9 + Math.sin(t * 2 + seed + i) * 0.06 + wind, l = h * (0.5 + r() * 0.5), bx = x + (r() - 0.5) * h * 0.4;
        ctx.lineWidth = Math.max(1, h * 0.025); ctx.beginPath(); ctx.moveTo(bx, y); ctx.quadraticCurveTo(bx + Math.sin(a) * l * 0.5, y - l * 0.6, bx + Math.sin(a) * l * 1.1, y - l * Math.cos(a)); ctx.stroke(); }
    ctx.restore();
}
// foreground foliage frame: big dark leaves at the screen edges, swaying with the groove (world space at depth > 1)
function fgFoliage(ctx, t, o = {}) {
    const c = o.c || '#07100a', rim = o.rim, side = o.side ?? 0, s = o.s ?? 1, k = kickEnv(t, 0.16);
    const sw = Math.sin(t * 1.3) * 0.05 + k * 0.03;
    const r = rngFrom(o.seed || 5);
    const leaf = (x, y, a, len) => bananaLeaf(ctx, x, y, a + sw, len * s, c, r, rim || 'rgba(120,160,110,0.12)');
    if (side <= 0) { leaf(-80, (o.y ?? 1500), -0.5, 640); leaf(-120, (o.y ?? 1500) + 260, -0.15, 720); fernFrond(ctx, -60, (o.y ?? 1500) - 300, -0.7 + sw, 560 * s, c, r, 0.7); }
    if (side >= 0) { leaf(W + 80, (o.y ?? 1500) + 120, Math.PI + 0.5, 660); leaf(W + 100, (o.y ?? 1500) - 160, Math.PI + 0.2, 560); fernFrond(ctx, W + 60, (o.y ?? 1500) + 380, Math.PI + 0.6 - sw, 600 * s, c, r, 0.6); }
}

// --------------------------------------------------------------------------- the round house (Fore)
// x,y = centre of the base on the ground; s = scale (1 => wall 230 wide). o: { lit (door fire 0..1), smoke, t, roofCol, wallCol, dark }
function hut(ctx, x, y, s, o = {}) {
    const t = o.t || 0, lit = o.lit ?? 0.6, seed = o.seed || 1, r = rngFrom(seed);
    const wallW = 230, wallH = 110, roofH = 270 * (o.tall || 1), eave = 40;
    const roofC = o.roofCol || '#6a5434', wallC = o.wallCol || '#4a3622', dk = o.dark ?? 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ellipse(ctx, 0, 0, wallW * 0.75, 22); ctx.fill();
    // wall: woven pitpit cane
    const wall = () => { ctx.beginPath(); ctx.moveTo(-wallW / 2, 0); ctx.lineTo(-wallW / 2, -wallH); ctx.quadraticCurveTo(0, -wallH - 18, wallW / 2, -wallH); ctx.lineTo(wallW / 2, 0); ctx.quadraticCurveTo(0, 16, -wallW / 2, 0); ctx.closePath(); };
    const wg = ctx.createLinearGradient(-wallW / 2, 0, wallW / 2, 0); wg.addColorStop(0, col(mix(wallC, '#000', 0.55 + dk * 0.3))); wg.addColorStop(0.45, wallC); wg.addColorStop(1, col(mix(wallC, '#000', 0.5 + dk * 0.3)));
    wall(); ctx.fillStyle = wg; ctx.fill();
    ctx.save(); wall(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3;
    for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(i * 10, 10); ctx.lineTo(i * 10, -wallH - 20); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(220,180,120,0.12)'; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-wallW / 2, -k * 20 - 8); ctx.quadraticCurveTo(0, -k * 20 - 4, wallW / 2, -k * 20 - 8); ctx.stroke(); }
    ctx.restore();
    // door: dark opening, firelight inside
    const dw = 46, dh = 78;
    ctx.fillStyle = '#0a0503'; ctx.beginPath(); ctx.moveTo(-dw / 2, 2); ctx.lineTo(-dw / 2, -dh + 10); ctx.quadraticCurveTo(0, -dh - 4, dw / 2, -dh + 10); ctx.lineTo(dw / 2, 2); ctx.closePath(); ctx.fill();
    if (lit > 0) { const f = flick(t, seed) * lit; glow(ctx, 0, -dh * 0.35, 70, '#ff7a2a', 0.6 * f); glow(ctx, 0, -14, 30, '#ffc060', 0.7 * f); lightPool(ctx, 0, 26, 120, '#ff8a3a', 0.35 * f); }
    // roof: tall cone of kunai thatch, ragged eave, top knot
    const roof = () => { ctx.beginPath(); ctx.moveTo(-wallW / 2 - eave, -wallH + 26);
        for (let i = 0; i <= 16; i++) { const u = i / 16; ctx.lineTo(lerp(-wallW / 2 - eave, wallW / 2 + eave, u), -wallH + 26 + Math.sin(u * Math.PI) * 18 + (i % 2) * 9); }
        ctx.quadraticCurveTo(wallW * 0.3, -wallH - roofH * 0.55, 6, -wallH - roofH); ctx.lineTo(-6, -wallH - roofH); ctx.quadraticCurveTo(-wallW * 0.3, -wallH - roofH * 0.55, -wallW / 2 - eave, -wallH + 26); ctx.closePath(); };
    const rg = ctx.createLinearGradient(-wallW, 0, wallW, 0); rg.addColorStop(0, col(mix(roofC, '#000', 0.6 + dk * 0.3))); rg.addColorStop(0.42, roofC); rg.addColorStop(0.7, col(mix(roofC, '#000', 0.3 + dk * 0.3))); rg.addColorStop(1, col(mix(roofC, '#000', 0.7 + dk * 0.2)));
    roof(); ctx.fillStyle = rg; ctx.fill();
    ctx.save(); roof(); ctx.clip();
    ctx.lineCap = 'round';
    for (let i = 0; i < 90; i++) { const u = r(), bx = lerp(-wallW / 2 - eave, wallW / 2 + eave, u), by = -wallH + 30 + r() * 10, tx = lerp(-8, 8, u), ty = -wallH - roofH;
        const v = 0.25 + r() * 0.75; ctx.strokeStyle = r() < 0.5 ? `rgba(0,0,0,${0.25 * v})` : `rgba(240,200,130,${0.12 * v})`; ctx.lineWidth = 1.5 + r() * 2;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(lerp(bx, tx, 0.4 + r() * 0.5), lerp(by, ty, 0.4 + r() * 0.5)); ctx.stroke(); }
    // binding rings
    ctx.strokeStyle = 'rgba(30,20,10,0.6)'; ctx.lineWidth = 4; [0.35, 0.62].forEach(u => { const yy = lerp(-wallH + 20, -wallH - roofH, u), ww = lerp(wallW / 2 + eave, 8, u) * 1.02; ctx.beginPath(); ctx.moveTo(-ww, yy + 8); ctx.quadraticCurveTo(0, yy + 22, ww, yy + 8); ctx.stroke(); });
    ctx.restore();
    // top knot
    ctx.fillStyle = col(mix(roofC, '#000', 0.4)); ctx.beginPath(); ctx.moveTo(-10, -wallH - roofH + 10); ctx.lineTo(0, -wallH - roofH - 40); ctx.lineTo(10, -wallH - roofH + 10); ctx.closePath(); ctx.fill();
    if (o.rim) { ctx.save(); roof(); ctx.clip(); ctx.translate(o.rimDx ?? 6, 2); roof(); ctx.lineWidth = 8; ctx.strokeStyle = o.rim; ctx.stroke(); ctx.restore(); }
    ctx.restore();
    if (o.smoke) smoke(ctx, x, y - (wallH + roofH * 0.8) * s, 120 * s, 700 * s, t, o.smoke, o.smokeCol || '#5a5a58', seed + 3);
}
// sweet potato garden mounds + a woven fence
function gardens(ctx, y, x0, x1, seed, c, t) {
    const r = rngFrom(seed);
    for (let x = x0; x < x1; x += 70 + r() * 40) { const w = 50 + r() * 30; ctx.fillStyle = c.mound || '#3a2a1c'; ellipse(ctx, x, y + r() * 30, w, 20); ctx.fill();
        ctx.fillStyle = c.leaf || '#3e5a2c'; for (let k = 0; k < 5; k++) { ellipse(ctx, x + (r() - 0.5) * w * 1.4, y - 10 + r() * 16, 10 + r() * 6, 6 + r() * 4, r() * 3); ctx.fill(); } }
}
function fence(ctx, x0, x1, y, h, c = '#2e2216', t = 0) {
    ctx.save(); ctx.strokeStyle = c; ctx.lineCap = 'round';
    for (let x = x0; x <= x1; x += 18) { ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(x) * 4, y - h - Math.sin(x * 0.7) * 10); ctx.stroke(); }
    ctx.lineWidth = 5; [0.35, 0.7].forEach(u => { ctx.beginPath(); ctx.moveTo(x0, y - h * u); ctx.lineTo(x1, y - h * u + 6); ctx.stroke(); });
    ctx.restore();
}
// earth ground with a path, texture, stones
function ground(ctx, y, c0 = '#3a2618', c1 = '#120a06', o = {}) {
    ctx.fillStyle = vgr(ctx, y, y + (o.depth ?? 900), [[0, c0], [1, c1]]); ctx.fillRect(-3000, y, 9000, 4000);
    const r = rngFrom(o.seed || 3);
    for (let i = 0; i < (o.n ?? 140); i++) { const px = -400 + r() * 1900, py = y + Math.pow(r(), 1.6) * (o.depth ?? 900), s = 2 + (py - y) / 60 * r();
        ctx.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.25)' : 'rgba(200,150,100,0.08)'; ellipse(ctx, px, py, s * 2.2, s * 0.8); ctx.fill(); }
}

// --------------------------------------------------------------------------- composite sets
// the Highlands vista: sky, 4 ridges with mist, forest line. cam: parallax camera. o.tod: dusk | night | day | dawn
function vista(ctx, t, cam, o = {}) {
    const tod = o.tod || 'dusk', N = tod === 'night', D = tod === 'day', yo = o.yOff || 0;
    layer(ctx, cam, 0.05, () => { skyFill(ctx, tod, -700 + yo, 900 + yo); if (!N) skyGlow(ctx, o.sunX ?? 760, (o.sunY ?? 640) + yo, 800, D ? '#ffe8b0' : '#ff9a4a', D ? 0.3 : 0.6); else stars(ctx, t, 0.5, 7, 160, [-200, -500, 1500, 1100]);
        if (!N) { ctx.save(); ctx.globalAlpha = D ? 0.25 : 0.35; clouds2(ctx, t, 220 + yo, D ? '#f0f0e8' : '#e0a070'); ctx.restore(); } });
    const R = o.ridges || (N ? [['#1a2028', '#10141a'], ['#141a20', '#0c1014'], ['#0e1416', '#080b0c'], ['#090c0c', '#040606']]
        : D ? [['#8a9a94', '#7a8a84'], ['#62766a', '#526458'], ['#445a4a', '#344638'], ['#2a3e2e', '#1a2a1e']]
            : [['#5a4e48', '#3e3836'], ['#3a3a34', '#2a2c28'], ['#26302a', '#18201a'], ['#142016', '#0a120c']]);
    const mc = N ? '#3a4450' : D ? '#eef2ec' : '#d8b898';
    layer(ctx, cam, 0.12, () => { ridge(ctx, 560 + yo, 360, 11, R[0][0], R[0][1], { step: 30, freq: 0.0012, depth: 900 }); mist(ctx, t, 600 + yo, 260, mc, N ? 0.18 : 0.32, 10, 2, 1.6); });
    layer(ctx, cam, 0.22, () => { ridge(ctx, 760 + yo, 330, 23, R[1][0], R[1][1], { trees: 14, treeK: 0.7, freq: 0.0016, depth: 900 }); mist(ctx, t, 800 + yo, 240, mc, N ? 0.16 : 0.28, 16, 5, 1.4); });
    layer(ctx, cam, 0.36, () => { ridge(ctx, 960 + yo, 300, 37, R[2][0], R[2][1], { trees: 10, treeK: 1.2, freq: 0.002, depth: 900 }); mist(ctx, t, 1000 + yo, 200, mc, N ? 0.14 : 0.24, 22, 8, 1.2); });
    layer(ctx, cam, 0.55, () => { ridge(ctx, 1180 + yo, 240, 53, R[3][0], R[3][1], { trees: 8, treeK: 1.8, freq: 0.0024, depth: 900 });
        const lc = { leaf: R[3][0], trunk: R[3][0] };
        for (let i = 0; i < 10; i++) { const x = -360 + i * 210 + hash(i * 3) * 80; (i % 3 === 0 ? casuarina : i % 3 === 1 ? pandanus : treeFern)(ctx, x, 1230 + yo + hash(i) * 50, 260 + hash(i * 5) * 220, 100 + i, lc, t); }
        mist(ctx, t, 1240 + yo, 160, mc, N ? 0.12 : 0.2, 30, 11, 1.1); });
}
// soft painted cloud streaks
function clouds2(ctx, t, y, c) {   // soft painted streaks (tinted fog sprites, stretched)
    const sp = fogSprite(), tc = pooled('cloudtint' + c, sp.width, sp.height), tx = tc.getContext('2d');
    tx.drawImage(sp, 0, 0); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = c; tx.fillRect(0, 0, sp.width, sp.height);
    const r = rngFrom(77);
    for (let i = 0; i < 11; i++) { const w = 700 + r() * 900, h = 90 + r() * 120, x = ((r() * 2600 + t * (10 + r() * 14)) % 3000) - 900, yy = y + r() * 300;
        ctx.drawImage(tc, x, yy - h / 2, w, h); }
}
// the village clearing: ground plane, gardens, fences, huts with smoke, cooking fires; o.huts: [[x, y, s, lit]]
function village(ctx, t, cam, o = {}) {
    const tod = o.tod || 'dusk', N = tod === 'night', D = tod === 'day';
    layer(ctx, cam, 0.7, () => {
        ground(ctx, 1330, N ? '#1a120c' : D ? '#5a4a34' : '#3a2a1c', N ? '#050302' : '#140c06', { depth: 900, seed: 4 });
        gardens(ctx, 1360, -500, 1600, 8, { mound: N ? '#1a120c' : '#2e2016', leaf: N ? '#141e14' : D ? '#5a7a3a' : '#2e4a24' }, t);
        fence(ctx, -600, 300, 1400, 60, N ? '#0e0a06' : '#2a1e12', t);
        (o.farHuts || [[-180, 1395, 0.55], [140, 1385, 0.5], [880, 1392, 0.6], [1220, 1380, 0.5]]).forEach(([x, y, s], i) => hut(ctx, x, y, s, { t, lit: N ? 0.9 : 0.5, seed: 30 + i, smoke: N ? 0.4 : 0.55, dark: N ? 0.6 : 0.2, rim: N ? 'rgba(255,140,60,0.35)' : null, smokeCol: N ? '#262422' : '#6a6660' }));
    });
    layer(ctx, cam, 0.9, () => {
        (o.huts || [[300, 1560, 1.0, 0.8], [880, 1600, 1.15, 0.7]]).forEach(([x, y, s, lit], i) => hut(ctx, x, y, s, { t, lit, seed: 60 + i, smoke: 0.5, dark: N ? 0.5 : 0, rim: N ? 'rgba(255,140,60,0.4)' : 'rgba(255,190,120,0.25)', smokeCol: N ? '#262422' : '#6a6660' }));
        (o.grassAt || [-200, 60, 640, 1180]).forEach((x, i) => grass(ctx, x, 1650 + (i % 2) * 40, 120, 70 + i, N ? '#0e140c' : '#4a5a2a', t, 18));
    });
}
// cooking fire with stones, smoke, embers (world)
function campfire(ctx, x, y, s, t, k = 1, seed = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    lightPool(ctx, 0, 10, 520, '#ff7a2a', 0.5 * k * flick(t, seed));
    ctx.fillStyle = '#1a120c'; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; ellipse(ctx, Math.cos(a) * 70, Math.sin(a) * 16 + 4, 22, 13); ctx.fill(); }
    ctx.strokeStyle = '#2a1a0e'; ctx.lineWidth = 14; ctx.lineCap = 'round'; [[-60, 10, 40, -20], [50, 12, -40, -24], [-10, 16, 10, -34]].forEach(([a, b, c2, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c2, d); ctx.stroke(); });
    ctx.restore();
    const f = flick(t, seed) * k;
    fire(ctx, x, y - 10 * s, 90 * s, 260 * s * f, t, k, seed);
    flame(ctx, x, y - 6 * s, 80 * s, 190 * s * f, t, k, seed);
    embers(ctx, x, y - 60 * s, 140 * s, 700 * s, t, k, 40, seed + 2);
}

// --------------------------------------------------------------------------- hut interior (round house at night)
// screen-filling: curved woven wall, centre post, hanging bilums and tools, fire glow from the hearth (fx, fy in screen space)
function hutInterior(ctx, t, cam, o = {}) {
    const fx = o.fireX ?? 200, fy = o.fireY ?? 1500, f = flick(t, 3) * (o.fire ?? 1), N = o.dim ?? 0;
    layer(ctx, cam, 0.3, () => {
        ctx.fillStyle = '#0a0604'; ctx.fillRect(-800, -800, 2700, 3600);
        // curved woven wall: vertical canes + horizontal bindings, lit from the hearth
        const r = rngFrom(41);
        for (let i = -10; i < 40; i++) { const x = -400 + i * 52, bend = Math.sin((x - 540) / 900) * 120;
            const d = Math.abs(x - fx) / 900, lit = clamp(1 - d) * f * (1 - N);
            ctx.strokeStyle = col(mix('#120a06', '#6a4226', lit * 0.9)); ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(x, -400); ctx.quadraticCurveTo(x + bend, 700, x, 1900); ctx.stroke();
            ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 4; ctx.stroke(); }
        ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 10; for (let k = 0; k < 10; k++) { const y = -200 + k * 220; ctx.beginPath(); ctx.moveTo(-500, y); ctx.quadraticCurveTo(540, y - 80, 1600, y); ctx.stroke(); }
        // roof rafters converging up
        ctx.strokeStyle = '#080402'; ctx.lineWidth = 26; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-400 + i * 240, -300); ctx.lineTo(540, -1200); ctx.stroke(); }
    });
    layer(ctx, cam, 0.5, () => {
        // hanging bilums and a bundle of arrows on the wall
        const items = o.items || [[120, 520, '#a8542a'], [860, 440, '#c8a050'], [1010, 760, '#6a3a5a']];
        items.forEach(([x, y, c], i) => { const sw = Math.sin(t * 0.9 + i) * 0.04; ctx.save(); ctx.translate(x, y - 120); ctx.rotate(sw);
            ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-30, 120); ctx.moveTo(0, 0); ctx.lineTo(30, 120); ctx.stroke();
            ctx.fillStyle = col(mix(c, '#000', 0.35 + N * 0.4)); ellipse(ctx, 0, 190, 70, 90); ctx.fill();
            ctx.save(); ellipse(ctx, 0, 190, 70, 90); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2; for (let k = -8; k <= 8; k++) { ctx.beginPath(); ctx.moveTo(k * 12 - 80, 90); ctx.lineTo(k * 12 + 80, 290); ctx.moveTo(k * 12 + 80, 90); ctx.lineTo(k * 12 - 80, 290); ctx.stroke(); }
            ctx.strokeStyle = 'rgba(255,200,120,0.25)'; ctx.lineWidth = 6; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-80, 150 + k * 34); ctx.lineTo(80, 150 + k * 34); ctx.stroke(); } ctx.restore();
            ctx.restore(); });
        // centre post
        if (o.post !== false) { const px = o.postX ?? 820; const pg = ctx.createLinearGradient(px - 40, 0, px + 40, 0); pg.addColorStop(0, '#3a2414'); pg.addColorStop(1, '#0a0604'); ctx.fillStyle = pg; ctx.fillRect(px - 36, -800, 72, 3000); }
    });
    // floor
    layer(ctx, cam, 0.8, () => { ctx.fillStyle = vgr(ctx, 1500, 2300, [[0, '#2a1a10'], [1, '#0a0604']]); ctx.fillRect(-800, 1500, 2700, 1500); lightPool(ctx, fx, fy + 40, 900, '#ff8a3a', 0.5 * f * (1 - N)); });
    // hearth glow + smoke haze
    glow(ctx, fx, fy, 900, '#ff7a2a', 0.42 * f * (1 - N * 0.6), 'lighter');
    glow(ctx, fx, fy, 260, '#ffc060', 0.35 * f * (1 - N * 0.6), 'lighter');
    fogLayer(ctx, t, 500, 600, '#5a4a40', 0.22, 12, 4, 1.3);
}
// pleasant out-of-focus fire bokeh discs (screen space)
function bokeh(ctx, t, n = 14, a = 0.35, seed = 2, c = '#ff9a40') {
    const r = rngFrom(seed);
    for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H, rr = 30 + r() * 90, k = a * (0.4 + 0.6 * Math.sin(t * (0.5 + r()) + i) ** 2);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col(c, k * 0.35); ellipse(ctx, x + Math.sin(t * 0.3 + i) * 20, y, rr, rr); ctx.fill(); ctx.strokeStyle = col(c, k * 0.5); ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
}
