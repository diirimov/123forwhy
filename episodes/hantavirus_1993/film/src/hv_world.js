// ============================================================================
// HANTAVIRUS 1993 · outdoor sets: the Four Corners. Skies, mesas and buttes, a cracked dry lakebed, a red dirt
// road on the Navajo Nation (hogan, HUD house, pickup, power line), the spring fairground at dusk (Ferris wheel,
// booths, string lights, a band stage), juniper and piñon, a night field, the storm.
// All drawing is a pure function of (t, params): static layers are cached once per page (hvCached).
// ============================================================================
'use strict';
const HVINK = '#1c120c';
const hvMix = (a, b, k) => col(mix(a, b, k));
const HV_CACHE = {};
function hvCached(key, w, h, fn) { let c = HV_CACHE[key]; if (!c) { c = mkCanvas(w, h); fn(c.getContext('2d')); HV_CACHE[key] = c; } return c; }
function hvInk(ctx, pathFn, fillStyle, lw = 3, ink = HVINK) { pathFn(); ctx.fillStyle = fillStyle; ctx.fill(); if (lw > 0) { ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); } }

// ---------------------------------------------------------------- skies
const HV_SKY = {
    dawn: { stops: [[0, '#1c1a44'], [0.35, '#5a2e6a'], [0.62, '#d0607a'], [0.82, '#ffa070'], [1, '#ffe2a8']], sun: '#fff0c0', cloudT: '#ffb88a', cloudB: '#6a3a6a' },
    dusk: { stops: [[0, '#141238'], [0.35, '#40245e'], [0.62, '#a8406a'], [0.84, '#ff7a48'], [1, '#ffc070']], sun: '#ffe0a0', cloudT: '#ff9a6a', cloudB: '#3a1e48' },
    day: { stops: [[0, '#2e6ab8'], [0.55, '#6aa0d8'], [0.85, '#b8d4e4'], [1, '#f0e2c4']], sun: '#fffbe8', cloudT: '#ffffff', cloudB: '#a8b8d0' },
    noon: { stops: [[0, '#3a78c0'], [0.6, '#88b4dc'], [1, '#f4e8cc']], sun: '#ffffff', cloudT: '#ffffff', cloudB: '#c0c8d8' },
    night: { stops: [[0, '#04050e'], [0.45, '#0a1028'], [0.8, '#18224a'], [1, '#2a3060']], sun: '#e8ecff', cloudT: '#3a4470', cloudB: '#0c1028' },
    storm: { stops: [[0, '#0e1018'], [0.4, '#22283a'], [0.8, '#4a4e5a'], [1, '#7a7468']], sun: '#c8d0e0', cloudT: '#6a7080', cloudB: '#1a1c26' },
    fever: { stops: [[0, '#2a1a08'], [0.5, '#8a5a18'], [0.85, '#e0a040'], [1, '#ffe08a']], sun: '#fff4c0', cloudT: '#ffd080', cloudB: '#6a3a10' },
};
// sky: fills [-700, x 1780] x [-900, hy]. o: tod, hy (horizon y), sunX, sunY, sunR, clouds, stars, moon
function hvSky(ctx, t, o = {}) {
    const S = HV_SKY[o.tod || 'dawn'], hy = o.hy ?? 1100;
    ctx.fillStyle = lg(ctx, 0, -600, 0, hy, S.stops); ctx.fillRect(-900, -1200, W + 1800, hy + 1260);
    if (o.stars) stars(ctx, t, o.stars, 11, 320, [-400, -900, W + 800, hy + 400]);
    if (o.sunR) {
        const sx = o.sunX ?? 760, sy = o.sunY ?? hy - 60;
        glow(ctx, sx, sy, o.sunR * 9, S.sun, o.tod === 'night' ? 0.25 : 0.55, 'lighter');
        glow(ctx, sx, sy, o.sunR * 3.4, S.sun, 0.55, 'lighter');
        ctx.fillStyle = S.sun; ctx.beginPath(); ctx.arc(sx, sy, o.sunR, 0, TAU); ctx.fill();
        if (o.tod === 'night') { ctx.fillStyle = 'rgba(160,170,210,0.35)'; [[-0.3, -0.2, 0.22], [0.25, 0.3, 0.16], [0.1, -0.4, 0.1]].forEach(([a, b, r]) => { ctx.beginPath(); ctx.arc(sx + a * o.sunR, sy + b * o.sunR, r * o.sunR, 0, TAU); ctx.fill(); }); }
    }
    const n = o.clouds ?? 4, r = rngFrom(o.seed ?? 5);
    for (let i = 0; i < n; i++) {
        const cy = lerp(-300, hy - 260, r()), cx = ((r() * (W + 1400) + t * (8 + r() * 10)) % (W + 1400)) - 700, w = 260 + r() * 420, h = 40 + r() * 50;
        hvCloud(ctx, cx, cy, w, h, S.cloudT, S.cloudB, i * 13 + (o.seed || 0), o.cloudA ?? 0.85);
    }
}
function hvCloud(ctx, x, y, w, h, cT, cB, seed, a = 0.85) {
    const r = rngFrom(seed * 31 + 7), bumps = [];
    const nb = 5 + Math.floor(r() * 4);
    for (let i = 0; i < nb; i++) bumps.push([x - w / 2 + (i + 0.5) / nb * w, y - h * (0.4 + r() * 0.8 * Math.sin((i + 0.5) / nb * Math.PI)), h * (0.6 + r() * 0.6)]);
    ctx.save(); ctx.globalAlpha = a;
    const path = () => { ctx.beginPath(); ctx.moveTo(x - w / 2 - h * 0.3, y); bumps.forEach(([bx, by, br]) => ctx.arc(bx, by + br * 0.3, br, Math.PI, 0)); ctx.lineTo(x + w / 2 + h * 0.3, y); ctx.closePath(); };
    path(); ctx.fillStyle = lg(ctx, 0, y - h * 1.6, 0, y, [[0, cT], [1, cB]]); ctx.fill();
    ctx.globalAlpha = a * 0.5; ctx.fillStyle = cB; ctx.fillRect(x - w / 2 - h * 0.3, y - 4, w + h * 0.6, 6);
    ctx.restore();
}

// ---------------------------------------------------------------- mesas and buttes (flat caprock, vertical cliff, talus slope, strata)
function hvMesa(ctx, x, w, baseY, ht, seed, o = {}) {
    const r = rngFrom(seed * 97 + 3), cap = ht * (0.12 + r() * 0.06), cliff = ht * (0.42 + r() * 0.2), talus = ht - cap - cliff;
    const topW = w * (0.42 + r() * 0.25), cx = x, lx = cx - topW / 2, rx = cx + topW / 2;
    const pts = [];
    pts.push([cx - w / 2, baseY]);
    pts.push([lx - talus * 1.2, baseY - talus * 0.85]); pts.push([lx - 8, baseY - talus - cliff * 0.15]);
    pts.push([lx + 4, baseY - talus - cliff]); pts.push([lx - 6, baseY - talus - cliff - cap * 0.3]); pts.push([lx + 6, baseY - ht]);
    const nTop = 6; for (let i = 1; i < nTop; i++) pts.push([lerp(lx + 6, rx - 6, i / nTop), baseY - ht + (r() - 0.5) * cap * 0.25]);
    pts.push([rx - 6, baseY - ht]); pts.push([rx + 6, baseY - talus - cliff - cap * 0.3]); pts.push([rx - 4, baseY - talus - cliff]);
    pts.push([rx + 8, baseY - talus - cliff * 0.15]); pts.push([rx + talus * 1.2, baseY - talus * 0.85]); pts.push([cx + w / 2, baseY]);
    const body = o.body || '#a8502e', shadow = o.shadow || '#4a1e1e', lit = o.lit || '#e88a52', lx2 = o.lightX ?? 1;
    ctx.save();
    hvInk(ctx, () => pathPts(ctx, pts), body, o.lw ?? 0, o.ink || HVINK);
    ctx.save(); pathPts(ctx, pts); ctx.clip();
    // shadow side and lit side
    ctx.fillStyle = lg(ctx, cx - topW * 0.6 * lx2, 0, cx + topW * 0.6 * lx2, 0, [[0, col(lit, 0.9)], [0.45, col(lit, 0)], [0.6, col(shadow, 0)], [1, col(shadow, 0.8)]]); ctx.fillRect(cx - w, baseY - ht - 20, w * 2, ht + 40);
    // strata bands across the cliff
    for (let i = 0; i < 5; i++) { const yy = baseY - talus - cliff * (0.15 + i * 0.18); ctx.fillStyle = col(i % 2 ? shadow : lit, 0.16); ctx.fillRect(cx - w, yy, w * 2, cliff * 0.06 + r() * 6); }
    // caprock: a darker band
    ctx.fillStyle = col(shadow, 0.35); ctx.fillRect(cx - w, baseY - ht - 10, w * 2, cap + 10);
    // vertical cliff fissures
    ctx.strokeStyle = col(shadow, 0.35); ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) { const xx = lerp(lx, rx, r()); ctx.beginPath(); ctx.moveTo(xx, baseY - talus - cliff + r() * 20); ctx.lineTo(xx + (r() - 0.5) * 10, baseY - talus - r() * 30); ctx.stroke(); }
    // talus streaks
    ctx.strokeStyle = col(shadow, 0.25); ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) { const xx = lerp(cx - w / 2 + talus, cx + w / 2 - talus, r()); ctx.beginPath(); ctx.moveTo(xx, baseY - talus); ctx.lineTo(xx + (xx - cx) * 0.25, baseY); ctx.stroke(); }
    if (o.haze) { ctx.fillStyle = lg(ctx, 0, baseY - ht, 0, baseY, [[0, col(o.haze, o.hazeA0 ?? 0.15)], [1, col(o.haze, o.hazeA1 ?? 0.6)]]); ctx.fillRect(cx - w, baseY - ht - 20, w * 2, ht + 40); }
    ctx.restore();
    if (o.rim) { ctx.strokeStyle = col(o.rim, 0.8); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lx + 6, baseY - ht); ctx.lineTo(rx - 6, baseY - ht); ctx.stroke(); }
    ctx.restore();
}
// a range of mesas across the frame (one depth plane)
function hvMesas(ctx, baseY, seed, o = {}) {
    const r = rngFrom(seed * 13 + 1), n = o.n ?? 4; let x = -500 + r() * 200;
    const pal = o.pal || {};
    while (x < W + 600) {
        const w = (o.w ?? 520) * (0.6 + r() * 0.9), ht = (o.h ?? 220) * (0.6 + r() * 0.7);
        if (r() < (o.butte ?? 0.3)) hvButte(ctx, x + w * 0.5, baseY, ht * 1.3, w * 0.35, seed + x, pal);
        else hvMesa(ctx, x + w / 2, w, baseY, ht, Math.floor(seed * 7 + x), pal);
        x += w * (0.55 + r() * 0.5);
    }
    if (pal.floor) { ctx.fillStyle = pal.floor; ctx.fillRect(-900, baseY - 2, W + 1800, 60); }
}
// a slender butte / spire (Shiprock-like volcanic neck or a sandstone spire)
function hvButte(ctx, x, baseY, ht, w, seed, o = {}) {
    const r = rngFrom(Math.floor(seed) * 17 + 9);
    const pts = [[x - w * 1.3, baseY], [x - w * 0.55, baseY - ht * 0.3], [x - w * 0.32, baseY - ht * 0.75], [x - w * 0.2 + r() * 8, baseY - ht], [x + w * 0.1, baseY - ht * (0.94 + r() * 0.05)], [x + w * 0.24, baseY - ht * 0.98], [x + w * 0.34, baseY - ht * 0.7], [x + w * 0.6, baseY - ht * 0.28], [x + w * 1.3, baseY]];
    const body = o.body || '#a8502e', shadow = o.shadow || '#4a1e1e', lit = o.lit || '#e88a52';
    pathPts(ctx, pts); ctx.fillStyle = body; ctx.fill();
    ctx.save(); pathPts(ctx, pts); ctx.clip();
    ctx.fillStyle = lg(ctx, x - w, 0, x + w, 0, [[0, col(lit, 0.8)], [0.45, col(lit, 0)], [0.6, col(shadow, 0)], [1, col(shadow, 0.8)]]); ctx.fillRect(x - w * 2, baseY - ht - 10, w * 4, ht + 20);
    if (o.haze) { ctx.fillStyle = lg(ctx, 0, baseY - ht, 0, baseY, [[0, col(o.haze, o.hazeA0 ?? 0.15)], [1, col(o.haze, o.hazeA1 ?? 0.6)]]); ctx.fillRect(x - w * 2, baseY - ht - 20, w * 4, ht + 40); }
    ctx.restore();
}

// ---------------------------------------------------------------- the cracked dry lakebed (perspective mud polygons, curled edges)
// world plane projection: screen y = hy + K / z; x = 540 + X * (K / z) / camH
function hvCracked(ctx, hy, o = {}) {
    const key = 'crk' + hy + (o.pal || 'dawn');
    const PAL = { dawn: ['#c8906a', '#b07858', '#d8a27a', '#5a2a24', '#ffd0a0'], night: ['#3a3450', '#30293e', '#463e5a', '#0e0a18', '#7a7ab0'], noon: ['#d8b088', '#c89c74', '#e8c49a', '#6a4030', '#fff0d0'] }[o.pal || 'dawn'];
    const img = hvCached(key, 2400, 1920 - hy + 500, x => {
        const K = 1900 - hy + 420, camH = 1;    // z = 1 at the bottom edge (+420 margin below the frame)
        x.translate(660, -hy);
        x.fillStyle = lg(x, 0, hy, 0, 2420, [[0, PAL[2]], [0.2, PAL[0]], [1, PAL[1]]]); x.fillRect(-700, hy, 2400, 2500);
        const r = rngFrom(77), rows = [];
        // depths: from far (z=26) to near (z=0.85)
        const zs = []; for (let z = 26; z > 0.85; z /= 1.16) zs.push(z);
        zs.push(0.85);
        const cellW = 1.15;      // world units per cell across
        zs.forEach((z, j) => {
            const row = [];
            for (let i = -40; i <= 40; i++) { const jx = (r() - 0.5) * 0.7, jz = (r() - 0.5) * 0.12; row.push([(i + jx) * cellW, z * (1 + jz)]); }
            rows.push(row);
        });
        const P = ([X, Z]) => [540 + X * (K / Z) / 3.2, hy + K / Z];
        for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < rows[j].length - 1; i++) {
            const a = P(rows[j][i]), b = P(rows[j][i + 1]), c = P(rows[j + 1][i + 1]), d = P(rows[j + 1][i]);
            if (Math.max(a[0], b[0], c[0], d[0]) < -700 || Math.min(a[0], b[0], c[0], d[0]) > 1780) continue;
            const depthK = clamp((d[1] - hy) / (1920 - hy));
            // the plate (slightly inset so the cracks show as gaps)
            const cx = (a[0] + b[0] + c[0] + d[0]) / 4, cy = (a[1] + b[1] + c[1] + d[1]) / 4, ins = 0.86 - 0.06 * (1 - depthK);
            const q = [a, b, c, d].map(p => [cx + (p[0] - cx) * ins, cy + (p[1] - cy) * ins]);
            x.fillStyle = col(PAL[3], 0.85); pathPts(x, [a, b, c, d]); x.fill();
            const tone = r(); x.fillStyle = hvMix(PAL[0], PAL[2], tone * 0.8); pathPts(x, q); x.fill();
            // curled lips: lighter top edge, a shadow under the near edge
            x.strokeStyle = col(PAL[4], 0.35 + 0.3 * depthK); x.lineWidth = 1 + 3 * depthK; x.beginPath(); x.moveTo(q[0][0], q[0][1]); x.lineTo(q[1][0], q[1][1]); x.stroke();
            x.strokeStyle = col(PAL[3], 0.5); x.lineWidth = 1 + 4 * depthK; x.beginPath(); x.moveTo(q[3][0], q[3][1]); x.lineTo(q[2][0], q[2][1]); x.stroke();
            // fine secondary cracks inside the bigger near plates
            if (depthK > 0.35 && r() < 0.6) { x.strokeStyle = col(PAL[3], 0.45); x.lineWidth = 1 + depthK * 2; x.beginPath(); const m1 = V.lerp(q[0], q[1], 0.3 + r() * 0.4), m2 = V.lerp(q[3], q[2], 0.3 + r() * 0.4); x.moveTo(m1[0], m1[1]); x.lineTo(lerp(m1[0], m2[0], 0.5) + (r() - 0.5) * 20, lerp(m1[1], m2[1], 0.5)); x.lineTo(m2[0], m2[1]); x.stroke(); }
        }
        // atmospheric haze toward the horizon
        x.fillStyle = lg(x, 0, hy, 0, hy + 320, [[0, col(PAL[4], 0.55)], [1, col(PAL[4], 0)]]); x.fillRect(-700, hy, 2400, 320);
    });
    ctx.drawImage(img, -660, hy);
}

// ---------------------------------------------------------------- desert ground with sage, rocks, a road
function hvDesert(ctx, hy, o = {}) {
    const P = o.night ? ['#2a2440', '#14101e', '#3a3a58'] : o.pal || ['#c87a4a', '#8a4a2a', '#e0a070'];
    ctx.fillStyle = lg(ctx, 0, hy, 0, 2000, [[0, P[2]], [0.25, P[0]], [1, P[1]]]); ctx.fillRect(-900, hy, W + 1800, 2400 - hy);
    const r = rngFrom(o.seed ?? 4);
    // ground streaks
    ctx.strokeStyle = col(P[1], 0.25); ctx.lineWidth = 2;
    for (let i = 0; i < 70; i++) { const y = hy + Math.pow(r(), 1.8) * (2000 - hy), x = -600 + r() * (W + 1200), l = 20 + (y - hy) * 0.3 * r(); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y + (r() - 0.5) * 3); ctx.stroke(); }
    if (o.road) hvRoad(ctx, hy, o.road, o.night);
    // sagebrush and rocks, sorted by depth
    const items = []; for (let i = 0; i < (o.n ?? 60); i++) { const d = Math.pow(r(), 1.6); items.push([hy + 8 + d * (1950 - hy), -500 + r() * (W + 1000), r()]); }
    items.sort((a, b) => a[0] - b[0]).forEach(([y, x, k]) => {
        const s = 0.25 + (y - hy) / (1920 - hy) * 1.6;
        if (o.road && Math.abs(x - hvRoadX(y, hy, o.road)) < hvRoadW(y, hy, o.road) * 0.6 + 40 * s) return;
        if (k < 0.75) hvSage(ctx, x, y, s * (0.6 + k * 0.6), Math.floor(k * 1000), o.night); else hvRock(ctx, x, y, s, Math.floor(k * 1000), o.night);
    });
}
const hvRoadX = (y, hy, rd) => 540 + (rd.x || 0) + (y - hy) * (rd.slant ?? 0.6);
const hvRoadW = (y, hy, rd) => 20 + (y - hy) * (rd.spread ?? 1.4);
function hvRoad(ctx, hy, rd, night) {
    const pts = [], pts2 = []; for (let y = hy; y <= 2100; y += 30) { pts.push([hvRoadX(y, hy, rd) - hvRoadW(y, hy, rd) / 2, y]); pts2.unshift([hvRoadX(y, hy, rd) + hvRoadW(y, hy, rd) / 2, y]); }
    pathPts(ctx, pts.concat(pts2)); ctx.fillStyle = rd.paved ? (night ? '#1a1a22' : '#3a3836') : (night ? '#3a2a30' : '#b8643a'); ctx.fill();
    if (rd.paved) {   // centre line dashes (they rush on the beat in the driving shot: rd.phase)
        const ph = rd.phase || 0;
        for (let k = 0; k < 40; k++) { const u = ((k + ph) % 40) / 40, y0 = hy + Math.pow(u, 2.2) * (2100 - hy), y1 = hy + Math.pow(u + 0.012, 2.2) * (2100 - hy);
            const w0 = hvRoadW(y0, hy, rd) * 0.02, w1 = hvRoadW(y1, hy, rd) * 0.02;
            ctx.fillStyle = '#e8c040'; pathPts(ctx, [[hvRoadX(y0, hy, rd) - w0, y0], [hvRoadX(y0, hy, rd) + w0, y0], [hvRoadX(y1, hy, rd) + w1, y1], [hvRoadX(y1, hy, rd) - w1, y1]]); ctx.fill(); }
    } else {
        ctx.strokeStyle = 'rgba(80,30,20,0.35)'; ctx.lineWidth = 4;
        [-0.25, 0.25].forEach(f => { ctx.beginPath(); for (let y = hy; y <= 2100; y += 30) { const x = hvRoadX(y, hy, rd) + f * hvRoadW(y, hy, rd); y === hy ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); });
    }
}
function hvSage(ctx, x, y, s, seed, night) {
    const r = rngFrom(seed + 5), c0 = night ? '#2a3440' : '#7a8a6a', c1 = night ? '#161c26' : '#4a5a44', hi = night ? '#4a5a70' : '#b8c4a0';
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, 0, 2, 46, 8); ctx.fill();
    const blobs = []; for (let i = 0; i < 7; i++) blobs.push([(r() - 0.5) * 60, -14 - r() * 30, 14 + r() * 12]);
    ctx.fillStyle = c1; blobs.forEach(([bx, by, br]) => { ctx.beginPath(); ctx.arc(bx, by + 4, br, 0, TAU); ctx.fill(); });
    ctx.fillStyle = c0; blobs.forEach(([bx, by, br]) => { ctx.beginPath(); ctx.arc(bx, by, br * 0.85, 0, TAU); ctx.fill(); });
    ctx.fillStyle = col(hi, 0.55); blobs.forEach(([bx, by, br]) => { ctx.beginPath(); ctx.arc(bx - br * 0.3, by - br * 0.35, br * 0.35, 0, TAU); ctx.fill(); });
    ctx.restore();
}
function hvRock(ctx, x, y, s, seed, night) {
    const r = rngFrom(seed + 9); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const pts = []; for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; pts.push([Math.cos(a) * (24 + r() * 14), Math.min(0, Math.sin(a) * (16 + r() * 16))]); }
    hvInk(ctx, () => pathPts(ctx, pts), night ? '#3a3448' : '#9a5a3a', 2);
    ctx.fillStyle = night ? 'rgba(120,130,180,0.3)' : 'rgba(255,200,150,0.35)'; ctx.beginPath(); ctx.moveTo(pts[1][0], pts[1][1]); ctx.lineTo(pts[3][0], pts[3][1]); ctx.lineTo(0, -4); ctx.closePath(); ctx.fill();
    ctx.restore();
}
// a juniper / piñon tree (twisted trunk, dark rounded clumps); o.nuts = cones with piñon nuts; o.wind
function hvPinon(ctx, x, y, s, seed, t = 0, o = {}) {
    const r = rngFrom(seed * 3 + 1), night = o.night;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ellipse(ctx, 0, 4, 130, 18); ctx.fill();
    const sway = Math.sin(t * 1.3 + seed) * 4 * (o.wind ?? 1);
    // trunk
    hvInk(ctx, () => { ctx.beginPath(); ctx.moveTo(-34, 0); ctx.bezierCurveTo(-40, -50, 4, -70, -14, -120 + sway * 0.2); ctx.lineTo(16, -120); ctx.bezierCurveTo(30, -70, 0, -50, 36, 0); ctx.closePath(); }, night ? '#2a2026' : '#5a3a26', 2.5);
    const clumps = []; for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 3.0, d = 30 + r() * 90; clumps.push([Math.cos(a) * d * 1.35 + sway * (1 + d / 100), -140 + Math.sin(a) * d * 0.75, 44 + r() * 30]); }
    clumps.sort((a, b) => a[1] - b[1]);
    const c0 = night ? '#1a2630' : '#3a5a3a', c1 = night ? '#0e141c' : '#22382a', hi = night ? '#3a4a5a' : '#6a8a5a';
    clumps.forEach(([cx, cy, cr]) => { ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(cx, cy + 6, cr, 0, TAU); ctx.fill(); });
    clumps.forEach(([cx, cy, cr]) => { ctx.fillStyle = c0; ctx.beginPath(); ctx.arc(cx, cy, cr * 0.9, 0, TAU); ctx.fill(); ctx.fillStyle = col(hi, 0.6); ctx.beginPath(); ctx.arc(cx - cr * 0.3, cy - cr * 0.35, cr * 0.4, 0, TAU); ctx.fill(); });
    ctx.strokeStyle = col(HVINK, 0.6); ctx.lineWidth = 2; clumps.forEach(([cx, cy, cr]) => { ctx.beginPath(); ctx.arc(cx, cy, cr * 0.9, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke(); });
    if (o.nuts) clumps.forEach(([cx, cy, cr], i) => { const n = Math.floor(o.nuts * 3); for (let k = 0; k < n; k++) { const a = hash(i * 9 + k) * TAU; ctx.fillStyle = '#7a4a26'; ellipse(ctx, cx + Math.cos(a) * cr * 0.6, cy + Math.sin(a) * cr * 0.5, 7, 9); ctx.fill(); ctx.fillStyle = '#d8a060'; ellipse(ctx, cx + Math.cos(a) * cr * 0.6 - 2, cy + Math.sin(a) * cr * 0.5 - 2, 2.5, 3); ctx.fill(); } });
    ctx.restore();
}

// ---------------------------------------------------------------- buildings of the Navajo Nation, 1993
// a hogan: eight-sided log walls, cribbed earth-covered dome roof, the door to the east (toward the viewer here)
function hvHogan(ctx, x, y, s, t = 0, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const night = o.night, log = night ? '#3a2a2a' : '#8a5a38', logD = night ? '#1e1418' : '#5a3622', roof = night ? '#3a2e34' : '#a86a44';
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(ctx, 0, 6, 300, 30); ctx.fill();
    // walls: three visible faces of the octagon
    const faces = [[-270, -110, -40], [-110, 110, 0], [110, 270, 40]];
    faces.forEach(([a, b, sk], i) => {
        const yT = -200, path = () => { ctx.beginPath(); ctx.moveTo(a, -sk * 0.3); ctx.lineTo(b, -sk * 0.3 * (i === 1 ? 1 : -1) + (i === 0 ? 12 : i === 2 ? -12 : 0)); ctx.lineTo(b, yT); ctx.lineTo(a, yT); ctx.closePath(); };
        hvInk(ctx, path, i === 1 ? log : i === 0 ? hvMix(log, '#ffffff', 0.1) : logD, 3);
        ctx.save(); path(); ctx.clip(); ctx.strokeStyle = col(logD, 0.7); ctx.lineWidth = 3; for (let yy = -16; yy > yT; yy -= 22) { ctx.beginPath(); ctx.moveTo(a, yy); ctx.lineTo(b, yy); ctx.stroke(); } ctx.restore();
        // log ends at the corners
        ctx.fillStyle = hvMix(log, '#f0c090', 0.3); for (let yy = -10; yy > yT; yy -= 22) { ellipse(ctx, b, yy, 8, 10); ctx.fill(); }
    });
    // cribbed dome roof of earth
    hvInk(ctx, () => { ctx.beginPath(); ctx.moveTo(-290, -196); ctx.bezierCurveTo(-250, -330, 250, -330, 290, -196); ctx.closePath(); }, roof, 3);
    ctx.fillStyle = lg(ctx, -290, 0, 290, 0, [[0, 'rgba(255,210,160,0.25)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.3)']]); ctx.beginPath(); ctx.moveTo(-290, -196); ctx.bezierCurveTo(-250, -330, 250, -330, 290, -196); ctx.closePath(); ctx.fill();
    // stovepipe and smoke
    hvInk(ctx, () => { ctx.beginPath(); ctx.rect(40, -330, 22, 60); }, '#3a3a3e', 2);
    for (let i = 0; i < 6; i++) { const u = ((t * 0.25 + i / 6) % 1); ctx.fillStyle = `rgba(220,210,200,${0.3 * (1 - u)})`; ellipse(ctx, 52 + u * 60 + Math.sin(u * 6 + t) * 10, -340 - u * 200, 18 + u * 30, 14 + u * 22); ctx.fill(); }
    // the east door (a blanket door if o.blanket) and a window glow
    hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-42, -160, 84, 160); }, o.blanket ? '#8a2a24' : '#4a3020', 3);
    if (o.blanket) { ctx.fillStyle = '#e8d8b0'; for (let k = 0; k < 4; k++) ctx.fillRect(-42, -150 + k * 40, 84, 6); ctx.fillStyle = '#1e2a3a'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(0, -140 + k * 40); ctx.lineTo(12, -128 + k * 40); ctx.lineTo(0, -116 + k * 40); ctx.lineTo(-12, -128 + k * 40); ctx.closePath(); ctx.fill(); } }
    if (o.lit) { ctx.fillStyle = '#ffc070'; ctx.fillRect(160, -150, 40, 34); glow(ctx, 180, -133, 80, '#ffb060', 0.5 * o.lit); }
    ctx.restore();
}
// a 1970s HUD house: low gable, aluminium windows, a porch with a swamp cooler on the roof
function hvHouse(ctx, x, y, s, t = 0, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
    const wall = o.wall || '#d8c8a8', roof = o.roof || '#5a4a48', night = o.night, wl = night ? hvMix(wall, '#1a1a3a', 0.65) : wall;
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ellipse(ctx, 0, 6, 360, 26); ctx.fill();
    hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-330, -230, 660, 230); }, wl, 3);
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; for (let xx = -330; xx < 330; xx += 22) ctx.fillRect(xx, -230, 2, 230);
    hvInk(ctx, () => { ctx.beginPath(); ctx.moveTo(-360, -226); ctx.lineTo(0, -350); ctx.lineTo(360, -226); ctx.closePath(); }, night ? '#22202a' : roof, 3);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-360 + k * 18, -226 - k * 6); ctx.lineTo(360 - k * 18, -226 - k * 6); ctx.stroke(); }
    // swamp cooler
    hvInk(ctx, () => { ctx.beginPath(); ctx.rect(140, -330, 80, 60); }, night ? '#3a3a44' : '#a8a8a0', 2.5);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(146, -322 + k * 11); ctx.lineTo(214, -322 + k * 11); ctx.stroke(); }
    // windows
    [[-250, -170], [130, -170]].forEach(([wx, wy]) => {
        hvInk(ctx, () => { ctx.beginPath(); ctx.rect(wx, wy, 120, 90); }, o.lit ? '#ffcf80' : (night ? '#141a30' : '#7aa0c0'), 3);
        ctx.strokeStyle = '#c8ccd0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(wx + 60, wy); ctx.lineTo(wx + 60, wy + 90); ctx.stroke();
        if (o.lit) glow(ctx, wx + 60, wy + 45, 130, '#ffb060', 0.45 * o.lit); else { ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.moveTo(wx + 8, wy + 80); ctx.lineTo(wx + 40, wy + 8); ctx.lineTo(wx + 54, wy + 8); ctx.lineTo(wx + 22, wy + 80); ctx.closePath(); ctx.fill(); }
    });
    hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-50, -190, 80, 190); }, night ? '#2a1e1a' : '#7a4a2a', 3);
    ctx.fillStyle = '#d8b070'; ctx.beginPath(); ctx.arc(18, -95, 5, 0, TAU); ctx.fill();
    // porch step + a plastic chair
    hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-80, -10, 140, 14); }, '#a8a098', 2);
    ctx.restore();
}
// a 1980s pickup truck (side view; o.color; o.lights at night; o.dust)
function hvPickup(ctx, x, y, s, t = 0, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
    const c = o.color || '#9a2a22', cD = hvMix(c, '#000', 0.4);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, 0, 4, 300, 22); ctx.fill();
    // bed + cab + hood
    hvInk(ctx, () => { ctx.beginPath(); ctx.moveTo(-280, -40); ctx.lineTo(-280, -120); ctx.lineTo(-40, -120); ctx.lineTo(-30, -200); ctx.lineTo(80, -200); ctx.lineTo(120, -130); ctx.lineTo(270, -120); ctx.lineTo(285, -60); ctx.lineTo(280, -40); ctx.closePath(); }, c, 3.5);
    ctx.fillStyle = lg(ctx, 0, -200, 0, -40, [[0, 'rgba(255,240,220,0.3)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.35)']]); ctx.fill();
    ctx.strokeStyle = cD; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-280, -84); ctx.lineTo(280, -84); ctx.stroke();
    // windows
    hvInk(ctx, () => { ctx.beginPath(); ctx.moveTo(-20, -126); ctx.lineTo(-12, -188); ctx.lineTo(74, -188); ctx.lineTo(108, -130); ctx.closePath(); }, o.night ? '#0e1020' : '#8ab0c8', 3);
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.moveTo(10, -130); ctx.lineTo(24, -184); ctx.lineTo(40, -184); ctx.lineTo(26, -130); ctx.closePath(); ctx.fill();
    // chrome bumper, wheels
    ctx.fillStyle = '#c8ccd0'; ctx.fillRect(270, -66, 24, 22); ctx.fillRect(-292, -66, 20, 22);
    [-180, 180].forEach(wx => { ctx.save(); ctx.translate(wx, -36); hvInk(ctx, () => { ctx.beginPath(); ctx.arc(0, 0, 44, 0, TAU); }, '#14141a', 3); ctx.fillStyle = '#9a9ca0'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.fill(); ctx.rotate((o.spin || 0)); ctx.fillStyle = '#5a5c60'; for (let k = 0; k < 5; k++) { ctx.rotate(TAU / 5); ctx.fillRect(4, -3, 12, 6); } ctx.restore(); });
    if (o.lights) { glow(ctx, 290, -90, 180, '#fff2c0', 0.8); ctx.fillStyle = '#fffbe0'; ctx.fillRect(276, -100, 14, 20); }
    if (o.tail) { glow(ctx, -284, -90, 60, '#ff3020', 0.6); }
    ctx.restore();
}
// power line poles marching to the horizon (wires sag)
function hvPowerLine(ctx, hy, x0, x1, n, night) {
    let prev = null;
    for (let i = 0; i < n; i++) {
        const u = i / (n - 1), y = hy + Math.pow(u, 2.4) * 1200, x = lerp(x0, x1, Math.pow(u, 2.4)), h = 30 + Math.pow(u, 2.4) * 900;
        ctx.strokeStyle = night ? '#141018' : '#3a2418'; ctx.lineWidth = 2 + u * 14; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke();
        ctx.lineWidth = 1.5 + u * 8; ctx.beginPath(); ctx.moveTo(x - h * 0.12, y - h * 0.94); ctx.lineTo(x + h * 0.12, y - h * 0.94); ctx.stroke();
        if (prev) { ctx.strokeStyle = night ? 'rgba(20,16,24,0.8)' : 'rgba(40,24,20,0.7)'; ctx.lineWidth = 1 + u * 2; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(prev[0] + sd * prev[2] * 0.11, prev[1] - prev[2] * 0.94); ctx.quadraticCurveTo((prev[0] + x) / 2, (prev[1] - prev[2] * 0.94 + y - h * 0.94) / 2 + 20 + u * 60, x + sd * h * 0.11, y - h * 0.94); ctx.stroke(); }); }
        prev = [x, y, h];
    }
}

// ---------------------------------------------------------------- the fairground at dusk (spring 1993)
function hvFerris(ctx, x, y, R, t, o = {}) {
    const rot = t * 0.18 + (o.rot || 0), nC = 12;
    ctx.save(); ctx.translate(x, y);
    // A-frame legs
    ctx.strokeStyle = '#2a1e2e'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-R * 0.55, R * 1.18); ctx.lineTo(0, 0); ctx.lineTo(R * 0.55, R * 1.18); ctx.stroke();
    ctx.strokeStyle = '#4a3a50'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, R * 0.92, 0, TAU); ctx.stroke();
    for (let i = 0; i < nC; i++) { const a = rot + i / nC * TAU; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.stroke(); }
    // bulbs chase around the rim on the hats (o.chase)
    const ch = Math.floor((o.chase || 0)) % 4;
    for (let i = 0; i < 48; i++) { const a = rot + i / 48 * TAU, on = (i % 4) === ch ? 1 : 0.35; const c = i % 3 === 0 ? '#ffd070' : i % 3 === 1 ? '#ff7a9a' : '#8ad0ff';
        ctx.fillStyle = col(c, 0.5 + 0.5 * on); ctx.beginPath(); ctx.arc(Math.cos(a) * R, Math.sin(a) * R, 4.5, 0, TAU); ctx.fill(); if (on > 0.9) glow(ctx, Math.cos(a) * R, Math.sin(a) * R, 26, c, 0.6); }
    // gondolas hang plumb
    for (let i = 0; i < nC; i++) { const a = rot + i / nC * TAU, gx = Math.cos(a) * R, gy = Math.sin(a) * R; const c = ['#c8382a', '#2a6ab0', '#e8b030'][i % 3];
        ctx.strokeStyle = '#2a1e2e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + 14); ctx.stroke();
        hvInk(ctx, () => { ctx.beginPath(); ctx.moveTo(gx - 20, gy + 14); ctx.lineTo(gx + 20, gy + 14); ctx.lineTo(gx + 16, gy + 38); ctx.lineTo(gx - 16, gy + 38); ctx.closePath(); }, c, 2); }
    ctx.fillStyle = '#ffd070'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fill(); glow(ctx, 0, 0, 60, '#ffd070', 0.5);
    ctx.restore();
}
// a row of booths with striped awnings and painted signs
function hvBooths(ctx, y, t, o = {}) {
    const signs = o.signs || ['FRY BREAD', 'MUTTON STEW', 'SNO-CONES', 'RODEO', 'CORN DOGS', 'LEMONADE', 'RING TOSS'];
    const r = rngFrom(o.seed ?? 3); let x = -500;
    signs.forEach((sg, i) => {
        const w = 300 + r() * 80, h = 240, c = ['#c8382a', '#2a5a9a', '#2a7a5a', '#b8701e', '#7a2a6a'][i % 5];
        // booth body
        hvInk(ctx, () => { ctx.beginPath(); ctx.rect(x, y - h, w, h); }, '#3a2a28', 3);
        // warm interior light
        ctx.fillStyle = lg(ctx, 0, y - h + 60, 0, y, [[0, '#ffcf80'], [1, '#a8602a']]); ctx.fillRect(x + 14, y - h + 70, w - 28, h - 120);
        glow(ctx, x + w / 2, y - h + 120, w * 0.8, '#ffb060', 0.35);
        // counter
        hvInk(ctx, () => { ctx.beginPath(); ctx.rect(x - 6, y - 56, w + 12, 18); }, '#6a4a30', 2.5);
        ctx.fillStyle = '#4a3020'; ctx.fillRect(x + 6, y - 38, w - 12, 38);
        // striped awning with scalloped edge
        for (let k = 0; k < 8; k++) { ctx.fillStyle = k % 2 ? '#f4ebe0' : c; ctx.beginPath(); ctx.moveTo(x - 20 + k * (w + 40) / 8, y - h - 40); ctx.lineTo(x - 20 + (k + 1) * (w + 40) / 8, y - h - 40); ctx.lineTo(x - 20 + (k + 1) * (w + 40) / 8, y - h + 30); ctx.arc(x - 20 + (k + 0.5) * (w + 40) / 8, y - h + 30, (w + 40) / 16, 0, Math.PI); ctx.closePath(); ctx.fill(); }
        ctx.strokeStyle = HVINK; ctx.lineWidth = 2.5; ctx.strokeRect(x - 20, y - h - 40, w + 40, 70);
        // sign board
        hvInk(ctx, () => { ctx.beginPath(); ctx.rect(x + 20, y - h - 100, w - 40, 56); }, '#f4e8cc', 3);
        ctx.fillStyle = c; ctx.font = '900 30px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(sg, x + w / 2, y - h - 71);
        // bulbs on the sign
        for (let k = 0; k < 7; k++) { const on = (Math.floor(t / (BEAT / 2)) + k + i) % 3 !== 0; ctx.fillStyle = on ? '#ffe090' : '#7a6040'; ctx.beginPath(); ctx.arc(x + 26 + k * (w - 52) / 6, y - h - 106, 4, 0, TAU); ctx.fill(); }
        x += w + 26 + r() * 40;
    });
}
// string lights across the frame: catenaries between poles; the bulbs pulse with the hats (o.pulse 0..1)
function hvStringLights(ctx, y, t, o = {}) {
    const spans = o.spans || [[-300, y, 380, y - 40], [380, y - 40, 1000, y + 10], [1000, y + 10, 1500, y - 30]];
    spans.forEach(([x0, y0, x1, y1], j) => {
        const sag = o.sag ?? 90, pts = []; for (let k = 0; k <= 24; k++) { const u = k / 24; pts.push([lerp(x0, x1, u), lerp(y0, y1, u) + Math.sin(u * Math.PI) * sag + Math.sin(t * 1.4 + j) * 3 * Math.sin(u * Math.PI)]); }
        ctx.strokeStyle = 'rgba(20,14,16,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
        pts.forEach((p, k) => { if (k % 2) return; const c = ['#ffd890', '#ffb070', '#fff0c0'][(k / 2 + j) % 3], a = 0.75 + 0.25 * (o.pulse || 0) * ((k / 2 + j) % 2);
            ctx.fillStyle = c; ctx.beginPath(); ctx.arc(p[0], p[1] + 8, 6, 0, TAU); ctx.fill(); glow(ctx, p[0], p[1] + 8, 36, c, 0.45 * a); });
    });
}
// the band stage (a flatbed trailer with a plywood shell, a hand-painted banner)
function hvStage(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-380, -60, 760, 60); }, '#4a3a30', 3);
    hvInk(ctx, () => { ctx.beginPath(); ctx.moveTo(-400, -60); ctx.lineTo(-360, -520); ctx.lineTo(360, -520); ctx.lineTo(400, -60); ctx.closePath(); }, '#2a2030', 3);
    ctx.fillStyle = lg(ctx, 0, -520, 0, -60, [[0, 'rgba(255,200,120,0.5)'], [1, 'rgba(120,40,60,0.2)']]); ctx.fillRect(-360, -520, 720, 460);
    hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-300, -600, 600, 80); }, '#f0e0c0', 3);
    ctx.fillStyle = '#8a1e24'; ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.banner || 'SPRING DANCE ’93', 0, -560);
    // spotlights swing on the beat
    for (let k = -1; k <= 1; k += 2) { const a = Math.sin(t * 2.2 + k) * 0.3 + k * 0.25; ctx.save(); ctx.translate(k * 330, -510); ctx.rotate(a); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ctx, 0, 0, 0, 520, [[0, 'rgba(255,220,160,0.35)'], [1, 'rgba(255,220,160,0)']]); ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-120, 520); ctx.lineTo(120, 520); ctx.lineTo(10, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.restore();
}
// hay bales
function hvBale(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-90, -60, 180, 60); }, '#d8b060', 2.5); ctx.strokeStyle = 'rgba(120,80,20,0.6)'; ctx.lineWidth = 2; for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(-86 + k * 15, -58); ctx.lineTo(-80 + k * 15, -2); ctx.stroke(); } ctx.strokeStyle = '#7a4a1a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40, -60); ctx.lineTo(-40, 0); ctx.moveTo(40, -60); ctx.lineTo(40, 0); ctx.stroke(); ctx.restore(); }

// the whole fairground world in layers. o.crowd: list of dancer rows [{y, s, n, seed, style}], o.leads: [{ch, pose}]
function hvFairWorld(ctx, t, c, o = {}) {
    const hy = o.hy ?? 1060, chase = t / (BEAT / 2);
    L(ctx, c, 0.2, () => hvSky(ctx, t, { tod: 'dusk', hy, sunR: 46, sunX: 300, sunY: hy - 40, clouds: 5, seed: 8 }));
    L(ctx, c, 0.32, () => hvMesas(ctx, hy, 21, { pal: { body: '#5a2a48', shadow: '#2a1230', lit: '#c85a5a', haze: '#ff8a60', hazeA0: 0.1, hazeA1: 0.45 }, h: 200, w: 560 }));
    L(ctx, c, 0.5, () => { hvFerris(ctx, 820, hy - 330, 250, t, { chase }); ctx.fillStyle = '#2a1828'; ctx.fillRect(-900, hy - 4, W + 1800, 60); });
    L(ctx, c, 0.62, () => { hvBooths(ctx, hy + 120, t, { seed: 4 }); });
    L(ctx, c, 0.72, () => {
        ctx.fillStyle = lg(ctx, 0, hy + 110, 0, 2100, [[0, '#7a4a3a'], [0.3, '#5a3428'], [1, '#2a1816']]); ctx.fillRect(-900, hy + 110, W + 1800, 2000);
        hvStage(ctx, 200, hy + 230, 0.55, t);
        if (o.band !== false) [['gtr', 130], ['fid', 205], ['bass', 270]].forEach(([k, bx], i) => hvPerson(ctx, HV_BAND[k], dz(400 + i, { style: 'line', thumbs: true, x: bx, y: hy + 196, s: 0.2, light: LT.dusk, k: 0.4, emo: 'calm' }), t, { shadow: false }));
        hvStringLights(ctx, hy + 40, t, { pulse: decayFrom('ohat', t, 0.2), spans: [[-400, hy - 20, 300, hy + 20], [300, hy + 20, 900, hy - 30], [900, hy - 30, 1500, hy + 10]], sag: 70 });
    });
    (o.crowd || []).forEach((row, ri) => L(ctx, c, row.depth ?? (0.8 + ri * 0.1), () => {
        const n = row.n, items = [];
        for (let i = 0; i < n; i++) { const x = -260 + (i + 0.5) / n * (W + 520) + (hash(i * 7 + ri) - 0.5) * 60 + (ri % 2) * 50; items.push(i);
            hvPerson(ctx, hvTown(row.seed + i), dz(row.seed + i, { style: row.style || 'line', thumbs: (i + ri) % 3 === 0, x, y: row.y + (hash(i + ri * 3) - 0.5) * 16, s: row.s, light: LT.dusk, k: row.k ?? 0.8, emo: row.emo || 'calm', look: row.look }), t, {}); }
        if (row.fog) { ctx.fillStyle = col('#3a1e3a', row.fog); ctx.fillRect(-900, row.y - row.s * 1000, W + 1800, row.s * 1100); }
    }));
    if (o.leads) L(ctx, c, 1.0, () => o.leads.forEach(f => hvPerson(ctx, f.ch, f.pose, t, f.o || {})));
    L(ctx, c, 1.25, () => hvStringLights(ctx, -60, t, { pulse: decayFrom('ohat', t, 0.2), spans: [[-500, -120, 500, -60], [500, -60, 1600, -140]], sag: 130 }));
}
