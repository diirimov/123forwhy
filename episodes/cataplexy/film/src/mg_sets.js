// ============================================================================
// THE DEAD QUEEN'S DANCE — Imerina, 1861-1863: sets and environment.
//   * highland skies (moonlit night, crimson dusk, gold afternoon), ridges, rice terraces
//   * Merina houses: tall, narrow, steep thatched roofs with the crossed gable horns (tandrotrano)
//   * the Rova of Antananarivo: the wooden palace Manjakamiadana (its 1860s wooden form, before the 1870s
//     stone cladding) with its tiered galleries and towering roof, inside a palisade on the ridge
//   * the royal tomb: a small wooden "sacred house" on a stone platform
//   * crowds: hundreds of cheap silhouette dancers, every one on the beat with its own phase and move
// Everything is a pure function of t.
// ============================================================================
'use strict';

const MGP = {   // palette: deep red, warm gold, dark green, purple; moon blue
    red: '#8e1a22', red2: '#5a0e16', gold: '#e2b450', gold2: '#ffd98a', green: '#1e3a2a', green2: '#2e5a3a',
    purple: '#3a1e4a', purple2: '#24122e', moon: '#cfd8ff', ink: '#120b10', earth: '#8a3e24', earth2: '#5a2616',
    thatch: '#4a3420', thatch2: '#2e2014', wood: '#4a2c1a', wood2: '#2a180e', torch: '#ffb050',
};
const SKY = {
    night: [[0, '#0c0a24'], [0.45, '#221642'], [0.78, '#3a1e4e'], [1, '#5a2a4a']],
    dusk: [[0, '#1c1030'], [0.4, '#4a1e3e'], [0.72, '#9a3a2e'], [1, '#e08a3a']],
    gold: [[0, '#3a3050'], [0.45, '#8a5a4a'], [0.8, '#e0a060'], [1, '#f2c47a']],
    blood: [[0, '#14061a'], [0.4, '#3a0e26'], [0.75, '#7a1a22'], [1, '#c0442a']],
    day: [[0, '#5a7a9a'], [0.6, '#a8b8b8'], [1, '#e8d4a8']],
};
function skyMG(ctx, t, tod = 'night', o = {}) {
    ctx.fillStyle = lg(ctx, 0, o.y0 ?? -200, 0, o.y1 ?? 1500, SKY[tod]); ctx.fillRect(-2000, -2000, 5080, 6000);
    if (tod === 'night' || tod === 'blood') {
        const r = rngFrom(o.seed || 5);
        ctx.save();
        for (let i = 0; i < (o.stars ?? 220); i++) {
            const x = r() * 1500 - 200, y = r() * 1100 - 200, s = r() * 1.8 + 0.4, tw = 0.6 + 0.4 * Math.sin(t * (1 + r() * 3) + i);
            ctx.fillStyle = `rgba(230,225,255,${0.5 * tw * (1 - y / 1300)})`; ctx.fillRect(x, y, s, s);
        }
        ctx.restore();
    }
    if (o.moon !== false && (tod === 'night' || tod === 'blood')) {
        const mx = o.moonX ?? 820, my = o.moonY ?? 260, mr = o.moonR ?? 70;
        glow(ctx, mx, my, mr * 7, tod === 'blood' ? '#c05040' : '#8a90d0', 0.35);
        glow(ctx, mx, my, mr * 2.6, tod === 'blood' ? '#ff9a70' : '#dfe4ff', 0.4);
        ctx.fillStyle = tod === 'blood' ? '#f2b08a' : '#eef0ff'; ellipse(ctx, mx, my, mr, mr); ctx.fill();
        ctx.fillStyle = 'rgba(120,110,150,0.25)'; [[-20, -14, 16], [18, 10, 12], [-6, 24, 9], [24, -24, 8]].forEach(([dx, dy, rr]) => { ellipse(ctx, mx + dx * mr / 70, my + dy * mr / 70, rr * mr / 70, rr * mr / 70); ctx.fill(); });
    }
    if (tod === 'dusk' || tod === 'gold') { const sx = o.sunX ?? 300, sy = o.sunY ?? 1150; glow(ctx, sx, sy, 700, '#ffb060', 0.5); glow(ctx, sx, sy, 200, '#fff0c0', 0.6); }
    if (o.clouds !== false) cloudsMG(ctx, t, tod, o);
}
function cloudsMG(ctx, t, tod, o = {}) {
    const c = { night: '#3a2e5e', dusk: '#7a3448', gold: '#c88a6a', blood: '#4a1426', day: '#d8d8d0' }[tod], lit = { night: '#9a98d8', dusk: '#ffa870', gold: '#ffe0a0', blood: '#ff6a50', day: '#ffffff' }[tod];
    const r = rngFrom(o.cseed || 9);
    for (let i = 0; i < (o.nClouds ?? 5); i++) {
        const y = (o.cy0 ?? 160) + r() * (o.cyr ?? 620), w = 500 + r() * 600, x = ((r() * 1700 + t * (5 + r() * 8)) % 2000) - 500;
        ctx.save(); ctx.globalAlpha = 0.5 * (o.ca ?? 1);
        for (let k = 0; k < 7; k++) { const cx = x + k * w / 7, cy = y + Math.sin(k * 1.9 + i) * 18, rr = w / 5 * (0.7 + 0.5 * hash(k + i * 7));
            ctx.drawImage(glowSprite(c, 256, 1.3), cx - rr, cy - rr * 0.42, rr * 2, rr * 0.84); }
        ctx.globalAlpha = 0.28 * (o.ca ?? 1); ctx.globalCompositeOperation = 'lighter';
        for (let k = 1; k < 6; k++) { const cx = x + k * w / 7, cy = y - 18 + Math.sin(k * 1.9 + i) * 18, rr = w / 7; ctx.drawImage(glowSprite(lit, 256, 2.2), cx - rr, cy - rr * 0.25, rr * 2, rr * 0.5); }
        ctx.restore();
    }
}
// ground: red laterite earth with grass, stones and footpaths (y0 = horizon line of the ground plane)
function groundMG(ctx, y0, y1, t, o = {}) {
    const top = o.top || '#4a2a22', bot = o.bot || '#24120e';
    ctx.fillStyle = lg(ctx, 0, y0, 0, y1, [[0, top], [1, bot]]); ctx.fillRect(-1500, y0, 4080, y1 - y0 + 2000);
    const r = rngFrom(o.seed || 11);
    for (let i = 0; i < (o.n ?? 160); i++) {
        const u = Math.pow(r(), 1.6), y = lerp(y0, y1, u), x = -200 + r() * 1480, s = 0.3 + u * 1.4;
        if (r() < 0.55) { ctx.strokeStyle = col(mix(o.grass || '#2e3a1e', '#000', r() * 0.4), 0.8); ctx.lineWidth = 1.5 * s; ctx.beginPath(); for (let k = -2; k <= 2; k++) { ctx.moveTo(x + k * 3 * s, y); ctx.quadraticCurveTo(x + k * 5 * s, y - 10 * s, x + k * 8 * s + Math.sin(t * 1.5 + i) * 2 * s, y - 20 * s); } ctx.stroke(); }
        else { ctx.fillStyle = col(mix(top, '#000', 0.3 + r() * 0.3), 0.7); ellipse(ctx, x, y, 7 * s, 3 * s); ctx.fill(); ctx.fillStyle = col(mix(top, '#ffc090', 0.2), 0.4); ellipse(ctx, x - 2 * s, y - 1.5 * s, 4 * s, 1.5 * s); ctx.fill(); }
    }
    if (o.path) { ctx.fillStyle = col(mix(top, '#e0a070', 0.18), 0.6); ctx.beginPath(); ctx.moveTo(o.path[0] - 30, y0); ctx.lineTo(o.path[0] + 30, y0); ctx.lineTo(o.path[1] + 260, y1 + 200); ctx.lineTo(o.path[1] - 260, y1 + 200); ctx.closePath(); ctx.fill(); }
}
// a highland ridge silhouette
function ridge(ctx, y, amp, seed, c, o = {}) {
    ctx.beginPath(); ctx.moveTo(-1600, 4000); ctx.lineTo(-1600, y);
    for (let x = -1600; x <= 2700; x += 30) ctx.lineTo(x, y - amp * (0.55 * (fbm(x * 0.0016 + seed, seed) + 1) * 0.5 + 0.45 * Math.abs(fbm(x * 0.004 + seed * 3, seed + 1))));
    ctx.lineTo(2700, 4000); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    if (o.rim) { ctx.strokeStyle = o.rim; ctx.lineWidth = o.rimW || 2; ctx.stroke(); }
}
// rice terraces: stacked curved bands with water catching the sky
function terraces(ctx, x0, x1, y0, y1, n, t, o = {}) {
    const sky = o.sky || '#8a6aa0', soil = o.soil || '#2a3a24', edge = o.edge || '#4a6a34';
    for (let i = 0; i < n; i++) {
        const u = i / n, ya = lerp(y0, y1, u), yb = lerp(y0, y1, (i + 1) / n), bow = (o.bow ?? 30) * (1 - u * 0.5);
        ctx.beginPath(); ctx.moveTo(x0, ya); ctx.quadraticCurveTo((x0 + x1) / 2, ya - bow, x1, ya); ctx.lineTo(x1, yb); ctx.quadraticCurveTo((x0 + x1) / 2, yb - bow, x0, yb); ctx.closePath();
        ctx.fillStyle = i % 2 ? soil : col(mix(soil, sky, 0.5)); ctx.fill();
        ctx.strokeStyle = edge; ctx.lineWidth = 2 + u * 4; ctx.beginPath(); ctx.moveTo(x0, yb); ctx.quadraticCurveTo((x0 + x1) / 2, yb - bow, x1, yb); ctx.stroke();
        if (i % 2 === 0) { ctx.strokeStyle = `rgba(255,255,255,${0.08 + 0.05 * Math.sin(t * 0.8 + i)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0 + 40, (ya + yb) / 2); ctx.quadraticCurveTo((x0 + x1) / 2, (ya + yb) / 2 - bow, x1 - 40, (ya + yb) / 2); ctx.stroke(); }
        if (o.shoots) { ctx.strokeStyle = edge; ctx.lineWidth = 1.2; const r = rngFrom(i + 3); for (let k = 0; k < 40; k++) { const x = lerp(x0, x1, r()), y = lerp(ya, yb, 0.3 + r() * 0.6) - bow * (1 - Math.pow((x - (x0 + x1) / 2) / ((x1 - x0) / 2), 2)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 2, y - 8 - u * 10); ctx.stroke(); } }
    }
}

// ---------------------------------------------------------------- Merina house
// base centre (x,y), scale s. o: side (-1/1 shows a side wall), mat 'wood'|'earth', lit (window glow 0..1), t, seed, rich
function merinaHouse(ctx, x, y, s, o = {}) {
    const r = rngFrom((o.seed || 1) * 31 + 7), t = o.t || 0;
    const w = (o.w || 230 + r() * 60), wh = (o.wh || 250 + r() * 70), rh = (o.rh || 330 + r() * 80), side = o.side ?? (r() < 0.5 ? -1 : 1), sd = (o.depth || 150) * side;
    const mat = o.mat || (r() < 0.55 ? 'wood' : 'earth');
    const wallC = mat === 'wood' ? (o.wallC || MGP.wood) : (o.wallC || MGP.earth), wallD = col(mix(wallC, '#000', 0.4));
    const fog = o.fog || null, fogK = o.fogK || 0;
    const F = c => fog ? col(mix(c, fog, fogK)) : c;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
    const lw = 2.4 / Math.max(0.15, s);
    // side wall + side roof plane (3/4 view)
    ctx.beginPath(); ctx.moveTo(side * w / 2, 0); ctx.lineTo(side * w / 2 + sd, -26); ctx.lineTo(side * w / 2 + sd, -wh - 26); ctx.lineTo(side * w / 2, -wh); ctx.closePath();
    ctx.fillStyle = F(wallD); ctx.fill(); ctx.strokeStyle = MGP.ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -wh - rh); ctx.lineTo(sd, -wh - rh - 26); ctx.lineTo(side * (w / 2 + 26) + sd, -wh - 26 + 18); ctx.lineTo(side * (w / 2 + 26), -wh + 18); ctx.closePath();
    ctx.fillStyle = F(MGP.thatch2); ctx.fill(); ctx.stroke();
    if (!fog || fogK < 0.6) { ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2 / s; for (let i = 1; i < 9; i++) { const u = i / 9; ctx.beginPath(); ctx.moveTo(lerp(0, side * (w / 2 + 26), u), lerp(-wh - rh, -wh + 18, u)); ctx.lineTo(lerp(0, side * (w / 2 + 26), u) + sd, lerp(-wh - rh, -wh + 18, u) - 26); ctx.stroke(); } }
    // front wall
    ctx.beginPath(); ctx.rect(-w / 2, -wh, w, wh); ctx.fillStyle = F(wallC); ctx.fill(); ctx.strokeStyle = MGP.ink; ctx.lineWidth = lw; ctx.stroke();
    if (!fog || fogK < 0.6) {
        ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -wh, w, wh); ctx.clip();
        if (mat === 'wood') { ctx.strokeStyle = 'rgba(0,0,0,0.32)'; ctx.lineWidth = 2 / s; for (let i = 1; i < 10; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + i * w / 10, -wh); ctx.lineTo(-w / 2 + i * w / 10, 0); ctx.stroke(); } }
        else { ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 30; i++) { ellipse(ctx, -w / 2 + r() * w, -r() * wh, 6 + r() * 14, 3 + r() * 4); ctx.fill(); } ctx.fillStyle = 'rgba(255,160,100,0.08)'; ctx.fillRect(-w / 2, -wh, w, wh * 0.3); }
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-w / 2, -wh, w, 26);
        ctx.restore();
    }
    // door and upper window (lit)
    const lit = o.lit ?? 0, fl = 0.85 + 0.15 * Math.sin(t * 9 + (o.seed || 1)) + 0.1 * fbm(t * 3, o.seed || 1);
    const win = (wx, wy, ww, wh2, k) => {
        ctx.fillStyle = F('#140a06'); ctx.fillRect(wx, wy, ww, wh2);
        if (lit > 0 && k) { ctx.fillStyle = `rgba(255,${150 + 40 * fl | 0},70,${lit * fl * 0.95})`; ctx.fillRect(wx + 3, wy + 3, ww - 6, wh2 - 6); glow(ctx, wx + ww / 2, wy + wh2 / 2, ww * 2.2, '#ffa040', lit * 0.5 * fl); }
        ctx.strokeStyle = MGP.ink; ctx.lineWidth = lw; ctx.strokeRect(wx, wy, ww, wh2);
        ctx.fillStyle = F(MGP.wood2); ctx.fillRect(wx - 6, wy + wh2, ww + 12, 7);
    };
    win(-32, -120, 64, 120, r() < 0.7);
    win(-w / 2 + 26, -wh + 50, 44, 54, r() < 0.6); win(w / 2 - 70, -wh + 50, 44, 54, r() < 0.5);
    // front gable (thatch) with the crossed horns
    ctx.beginPath(); ctx.moveTo(-w / 2 - 26, -wh + 18); ctx.lineTo(0, -wh - rh); ctx.lineTo(w / 2 + 26, -wh + 18); ctx.closePath();
    ctx.fillStyle = F(MGP.thatch); ctx.fill(); ctx.strokeStyle = MGP.ink; ctx.lineWidth = lw; ctx.stroke();
    if (!fog || fogK < 0.6) {
        ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(20,10,4,0.35)'; ctx.lineWidth = 2 / s;
        for (let i = 0; i < 26; i++) { const yy = -wh + 10 - i * rh / 24; ctx.beginPath(); ctx.moveTo(-w, yy); for (let k = 0; k < 14; k++) ctx.lineTo(-w + k * w / 7, yy + (k % 2) * 6); ctx.stroke(); }
        ctx.fillStyle = 'rgba(255,200,140,0.07)'; ctx.fillRect(-w, -wh - rh, w, rh + 30);
        ctx.restore();
        // small gable window (attic) and the vertical plank under the apex
        ctx.fillStyle = '#140a06'; ctx.fillRect(-14, -wh - rh * 0.45, 28, 40);
        if (lit > 0.5) { ctx.fillStyle = `rgba(255,170,80,${lit * 0.7 * fl})`; ctx.fillRect(-10, -wh - rh * 0.45 + 4, 20, 32); }
    }
    // horns: the two barge boards cross above the apex and continue as long "horns"
    const hl = o.horn ?? 110;
    ctx.strokeStyle = F('#1a0e08'); ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-w / 2 - 30, -wh + 22); ctx.lineTo(hl * 0.42, -wh - rh - hl); ctx.moveTo(w / 2 + 30, -wh + 22); ctx.lineTo(-hl * 0.42, -wh - rh - hl); ctx.stroke();
    if (o.rim) { ctx.strokeStyle = o.rim; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w / 2 - 30, -wh + 18); ctx.lineTo(hl * 0.42, -wh - rh - hl); ctx.stroke(); }
    // veranda posts on rich houses
    if (o.rich) { ctx.fillStyle = F(MGP.wood2); for (let i = 0; i < 5; i++) ctx.fillRect(-w / 2 - 14 + i * (w + 28) / 4 - 5, -wh * 0.52, 10, wh * 0.52); ctx.fillRect(-w / 2 - 24, -wh * 0.55, w + 48, 12); }
    ctx.restore();
    return { top: y - (wh + rh + hl) * s, w: w * s };
}
// a red-earth enclosure wall (tamboho) with a thatched coping
function tamboho(ctx, x0, x1, y, h, o = {}) {
    ctx.fillStyle = o.c || MGP.earth2; ctx.fillRect(x0, y - h, x1 - x0, h);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; const r = rngFrom(o.seed || 3); for (let i = 0; i < (x1 - x0) / 20; i++) { ellipse(ctx, x0 + r() * (x1 - x0), y - r() * h, 10, 3); ctx.fill(); }
    ctx.fillStyle = MGP.thatch2; ctx.beginPath(); ctx.moveTo(x0 - 8, y - h + 4); ctx.lineTo(x0 + 10, y - h - 14); ctx.lineTo(x1 - 10, y - h - 14); ctx.lineTo(x1 + 8, y - h + 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = MGP.ink; ctx.lineWidth = 2; ctx.strokeRect(x0, y - h, x1 - x0, h);
}
// a row/cluster of houses (background village): xs list, seeds; fog for distance
function village(ctx, t, y, xs, s, o = {}) {
    xs.forEach((x, i) => merinaHouse(ctx, x, y + (i % 2) * 12 * s, s * (0.9 + hash(i + (o.seed || 0)) * 0.25), Object.assign({ seed: i + (o.seed || 0) * 13, t, side: x < 540 ? 1 : -1 }, o)));
}

// ---------------------------------------------------------------- the Rova: Manjakamiadana (wooden, 1860s) + palisade
function rova(ctx, x, y, s, t, o = {}) {
    const lit = o.lit ?? 0.8, fog = o.fog, fogK = o.fogK || 0, F = c => fog ? col(mix(c, fog, fogK)) : c, fl = 0.85 + 0.15 * Math.sin(t * 7) + 0.1 * fbm(t * 2, 7);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
    const lw = 2.5 / Math.max(0.1, s);
    // Tranovola (the "silver house", smaller, with verandas) to the left
    const small = (dx, w, h, rh) => {
        ctx.fillStyle = F('#3a2416'); ctx.fillRect(dx - w / 2, -h, w, h); ctx.strokeStyle = MGP.ink; ctx.lineWidth = lw; ctx.strokeRect(dx - w / 2, -h, w, h);
        for (let i = 0; i < 6; i++) { ctx.fillStyle = F('#120806'); ctx.fillRect(dx - w / 2 + 16 + i * (w - 32) / 6, -h + 24, 18, 36); if (lit) { ctx.fillStyle = `rgba(255,170,80,${0.7 * lit * fl})`; ctx.fillRect(dx - w / 2 + 19 + i * (w - 32) / 6, -h + 27, 12, 30); } }
        ctx.beginPath(); ctx.moveTo(dx - w / 2 - 20, -h); ctx.lineTo(dx - w / 4, -h - rh); ctx.lineTo(dx + w / 4, -h - rh); ctx.lineTo(dx + w / 2 + 20, -h); ctx.closePath(); ctx.fillStyle = F('#2a1c12'); ctx.fill(); ctx.stroke();
    };
    small(-560, 340, 170, 160); small(560, 300, 150, 150);
    // main palace body: three tiers of galleries with columns
    const BW = 620, tiers = 3, th = 120;
    for (let k = 0; k < tiers; k++) {
        const yy = -k * th, ww = BW - k * 10;
        ctx.fillStyle = F(k === 0 ? '#3e2616' : '#4a2e1a'); ctx.fillRect(-ww / 2, yy - th, ww, th);
        ctx.strokeStyle = MGP.ink; ctx.lineWidth = lw; ctx.strokeRect(-ww / 2, yy - th, ww, th);
        for (let i = 0; i <= 12; i++) { const cx = -ww / 2 + i * ww / 12; ctx.fillStyle = F('#5a3a22'); ctx.fillRect(cx - 6, yy - th, 12, th); }
        for (let i = 0; i < 12; i++) { const cx = -ww / 2 + i * ww / 12 + ww / 24; ctx.fillStyle = F('#120806'); ctx.fillRect(cx - 14, yy - th + 26, 28, th - 40);
            if (lit && hash(i * 3 + k) < 0.8) { const a = lit * (0.55 + 0.4 * hash(i + k * 5)) * fl; ctx.fillStyle = `rgba(255,${160 + 40 * hash(i) | 0},70,${a})`; ctx.fillRect(cx - 10, yy - th + 30, 20, th - 48); } }
        ctx.fillStyle = F('#2a180e'); ctx.fillRect(-ww / 2 - 14, yy - 10, ww + 28, 12);   // gallery floor / rail
    }
    // the towering roof (steep hipped), with the central pole rising above the ridge
    const top = -tiers * th, RH = 640;
    ctx.beginPath(); ctx.moveTo(-BW / 2 - 40, top + 6); ctx.lineTo(-90, top - RH); ctx.lineTo(90, top - RH); ctx.lineTo(BW / 2 + 40, top + 6); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, top - RH, 0, top, [[0, F('#3a2a1e')], [1, F('#1e140c')]]); ctx.fill(); ctx.strokeStyle = MGP.ink; ctx.lineWidth = lw; ctx.stroke();
    if (!fog || fogK < 0.7) { ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2 / s; for (let i = 0; i < 30; i++) { const yy = top - i * RH / 30; ctx.beginPath(); ctx.moveTo(-BW, yy); ctx.lineTo(BW, yy); ctx.stroke(); } ctx.restore();
        for (let i = 0; i < 3; i++) { ctx.fillStyle = '#120806'; ctx.fillRect(-60 + i * 50, top - RH * 0.42 + i * 0, 20, 34); if (lit) { ctx.fillStyle = `rgba(255,170,80,${0.6 * lit * fl})`; ctx.fillRect(-57 + i * 50, top - RH * 0.42 + 3, 14, 28); } } }
    ctx.fillStyle = F('#1a0e08'); ctx.fillRect(-7, top - RH - 120, 14, 130);
    ctx.fillStyle = F(MGP.gold); ctx.beginPath(); ctx.moveTo(0, top - RH - 190); ctx.lineTo(16, top - RH - 120); ctx.lineTo(-16, top - RH - 120); ctx.closePath(); ctx.fill();   // the gilded eagle finial, simplified
    if (o.rim) { ctx.strokeStyle = o.rim; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-BW / 2 - 40, top + 6); ctx.lineTo(-90, top - RH); ctx.lineTo(90, top - RH); ctx.stroke(); }
    // palisade in front
    if (o.palisade !== false) { for (let i = -24; i <= 24; i++) { const px = i * 36, ph = 120 + hash(i) * 20; ctx.fillStyle = F('#24140a'); ctx.beginPath(); ctx.moveTo(px - 14, 120); ctx.lineTo(px - 14, 120 - ph); ctx.lineTo(px, 120 - ph - 24); ctx.lineTo(px + 14, 120 - ph); ctx.lineTo(px + 14, 120); ctx.closePath(); ctx.fill(); ctx.strokeStyle = MGP.ink; ctx.lineWidth = lw * 0.7; ctx.stroke(); } }
    ctx.restore();
    return { roofTop: y + (top - RH - 190) * s };
}

// ---------------------------------------------------------------- the royal tomb (Ambohimanga style)
function royalTomb(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
    const lw = 2.5 / s;
    // stone platform (dry stone, three steps)
    for (let k = 0; k < 3; k++) {
        const w = 760 - k * 120, h = 90, yy = -k * h;
        ctx.fillStyle = k % 2 ? '#4a4048' : '#3a3240'; ctx.fillRect(-w / 2, yy - h, w, h); ctx.strokeStyle = MGP.ink; ctx.lineWidth = lw; ctx.strokeRect(-w / 2, yy - h, w, h);
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2 / s; const r = rngFrom(k + 4);
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-w / 2, yy - h + 30 * (i + 1)); ctx.lineTo(w / 2, yy - h + 30 * (i + 1)); ctx.stroke(); }
        for (let i = 0; i < 26; i++) { const xx = -w / 2 + r() * w, row = Math.floor(r() * 3); ctx.beginPath(); ctx.moveTo(xx, yy - h + row * 30); ctx.lineTo(xx, yy - h + row * 30 + 30); ctx.stroke(); }
        ctx.fillStyle = 'rgba(160,170,220,0.10)'; ctx.fillRect(-w / 2, yy - h, w, 8);
    }
    // the stone door slab at the foot (closes: o.door 0 open .. 1 shut)
    const d = o.door ?? 1;
    ctx.fillStyle = '#0a0608'; ctx.fillRect(-70, -170, 140, 170);
    if (o.glowIn) glow(ctx, 0, -80, 160, '#c0405a', o.glowIn);
    ctx.fillStyle = '#5a5060'; ctx.fillRect(-70 + (1 - d) * 150, -170, 140, 170); ctx.strokeStyle = MGP.ink; ctx.lineWidth = lw; ctx.strokeRect(-70 + (1 - d) * 150, -170, 140, 170);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.moveTo(-50 + (1 - d) * 150, -150); ctx.lineTo(50 + (1 - d) * 150, -30); ctx.stroke();
    // the small sacred wooden house on top (trano masina)
    merinaHouse(ctx, 0, -270, 0.95, { seed: 77, t, w: 230, wh: 170, rh: 250, mat: 'wood', side: 1, depth: 100, lit: 0, horn: 90 });
    // red silk banners on poles
    [-300, 300].forEach((px, i) => { ctx.fillStyle = '#1a0e08'; ctx.fillRect(px - 4, -560, 8, 290); const wv = Math.sin(t * 3 + i) * 12;
        ctx.fillStyle = MGP.red; ctx.beginPath(); ctx.moveTo(px + 4, -556); ctx.quadraticCurveTo(px + 60, -540 + wv, px + 120, -530 + wv * 1.5); ctx.lineTo(px + 110, -480 + wv); ctx.quadraticCurveTo(px + 60, -500 + wv, px + 4, -500); ctx.closePath(); ctx.fill(); ctx.strokeStyle = MGP.ink; ctx.lineWidth = 2 / s; ctx.stroke(); });
    ctx.restore();
}

// ---------------------------------------------------------------- props of the world
function torchPole(ctx, x, y, h, t, k = 1, seed = 1) {
    ctx.fillStyle = '#1a0e08'; ctx.fillRect(x - 5, y - h, 10, h);
    ctx.fillStyle = '#3a2210'; ctx.fillRect(x - 9, y - h - 10, 18, 18);
    const fl = 0.8 + 0.2 * Math.sin(t * 17 + seed) + 0.25 * kickEnv(t, 0.15);
    flame(ctx, x, y - h - 8, 26 * k, 70 * k * fl, t, 1, seed);
    glow(ctx, x, y - h - 30, 220 * k * fl, '#ff9a40', 0.45);
    embersUp(ctx, x, y - h - 40, 40, 200, t, 1, 8, seed);
}
function zebu(ctx, x, y, s, t, dir = 1, seed = 1, c = '#3a2418') {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); const lw = 2.5 / s; const ch = Math.sin(t * 1.3 + seed) * 4;
    ctx.fillStyle = c; ctx.strokeStyle = MGP.ink; ctx.lineWidth = lw;
    [[-110, 0], [-80, 0], [80, 0], [110, 0]].forEach(([lx], i) => { ctx.fillRect(lx - 9, -110, 18, 110 + (i % 2) * 2); });
    ctx.beginPath(); ctx.ellipse(0, -150, 150, 66, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(110, -214, 36, 34, 0, 0, TAU); ctx.fill(); ctx.stroke();       // the hump
    ctx.beginPath(); ctx.moveTo(150, -180); ctx.quadraticCurveTo(200, -190 + ch, 214, -150 + ch); ctx.lineTo(226, -120 + ch); ctx.quadraticCurveTo(200, -110 + ch, 180, -130); ctx.closePath(); ctx.fill(); ctx.stroke();   // head
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(200, -176 + ch); ctx.quadraticCurveTo(190, -230 + ch, 168, -244 + ch); ctx.moveTo(210, -172 + ch); ctx.quadraticCurveTo(236, -220 + ch, 246, -240 + ch); ctx.stroke();
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(60, -100); ctx.quadraticCurveTo(110, -60, 150, -110); ctx.fill();   // dewlap
    ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-148, -160); ctx.quadraticCurveTo(-170, -110 + Math.sin(t * 2 + seed) * 10, -160, -70); ctx.stroke();
    ctx.restore();
}
function figTree(ctx, x, y, h, t, c = '#1a2a1c', seed = 3, lit = null) {   // the sacred fig (aviavy) of royal villages
    ctx.save(); ctx.fillStyle = '#1a120c'; ctx.strokeStyle = MGP.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 50, y); ctx.bezierCurveTo(x - 20, y - h * 0.3, x - 34, y - h * 0.5, x - 14, y - h * 0.62); ctx.lineTo(x + 16, y - h * 0.62); ctx.bezierCurveTo(x + 34, y - h * 0.45, x + 26, y - h * 0.2, x + 60, y); ctx.closePath(); ctx.fill();
    [-1, 1].forEach(sd => { ctx.strokeStyle = '#1a120c'; ctx.lineWidth = h * 0.025; ctx.beginPath(); ctx.moveTo(x, y - h * 0.5); ctx.quadraticCurveTo(x + sd * h * 0.2, y - h * 0.62, x + sd * h * 0.38, y - h * 0.7); ctx.stroke(); });
    const r = rngFrom(seed), sw = Math.sin(t * 0.9 + seed) * 6 + kickEnv(t, 0.3) * 3;
    for (let i = 0; i < 34; i++) { const a = -Math.PI * (0.05 + r() * 0.9), d = h * (0.12 + r() * 0.3); const cx = x + Math.cos(a) * d * 1.5 + sw * (1 - i / 34), cy = y - h * 0.7 + Math.sin(a) * d * 0.75;
        const rr = h * (0.07 + r() * 0.06); ctx.fillStyle = col(mix(c, '#000', 0.15 + r() * 0.35));
        ctx.beginPath(); for (let k = 0; k < 7; k++) { const aa = k / 7 * TAU, rk = rr * (0.8 + 0.3 * hash(k + i)); k ? ctx.lineTo(cx + Math.cos(aa) * rk, cy + Math.sin(aa) * rk * 0.8) : ctx.moveTo(cx + Math.cos(aa) * rk, cy + Math.sin(aa) * rk * 0.8); } ctx.closePath(); ctx.fill();
        if (lit && r() < 0.6) { ctx.fillStyle = col(lit, 0.22); ellipse(ctx, cx - rr * 0.3, cy - rr * 0.35, rr * 0.5, rr * 0.3); ctx.fill(); } }
    ctx.restore();
}
function bananaMG(ctx, x, y, h, t, c = '#22402a', seed = 2) {
    ctx.save(); ctx.strokeStyle = '#2a3a1e'; ctx.lineWidth = h * 0.06; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 6, y - h * 0.5, x, y - h * 0.7); ctx.stroke();
    const sw = Math.sin(t * 1.1 + seed) * 0.08 + kickEnv(t, 0.25) * 0.04;
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.42 + sw, L = h * (0.45 + (i % 3) * 0.08);
        ctx.save(); ctx.translate(x, y - h * 0.7); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = col(mix(c, '#000', (i % 3) * 0.15));
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * 0.16, -L * 0.5, 0, -L); ctx.quadraticCurveTo(-L * 0.16, -L * 0.5, 0, 0); ctx.fill(); ctx.restore(); }
    ctx.restore();
}
// white market parasols (the Zoma market at Antananarivo)
function parasol(ctx, x, y, s, c = '#ece2cc', seed = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#2a1a10'; ctx.fillRect(-3, -170, 6, 170);
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-130, -150); ctx.quadraticCurveTo(0, -240, 130, -150); for (let i = 6; i >= 0; i--) ctx.quadraticCurveTo(-130 + (i + 0.5) * 260 / 7, -140, -130 + i * 260 / 7, -150); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = MGP.ink; ctx.lineWidth = 2 / s; ctx.stroke(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; for (let i = 1; i < 7; i++) { ctx.beginPath(); ctx.moveTo(0, -205); ctx.lineTo(-130 + i * 260 / 7, -148); ctx.stroke(); }
    ctx.restore();
}
function basketMG(ctx, x, y, s, c = '#b08a4a') {   // sobika basket (woven, with a lid)
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = c; ctx.strokeStyle = MGP.ink; ctx.lineWidth = 2 / s;
    ctx.beginPath(); ctx.moveTo(-40, -50); ctx.lineTo(40, -50); ctx.lineTo(32, 0); ctx.lineTo(-32, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,30,10,0.5)'; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-40 + i * 2, -50 + i * 10); ctx.lineTo(40 - i * 2, -50 + i * 10); ctx.stroke(); }
    ctx.fillStyle = MGP.red; ctx.beginPath(); ctx.ellipse(0, -52, 44, 10, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = MGP.ink; ctx.stroke();
    ctx.restore();
}

// ---------------------------------------------------------------- crowds of silhouette dancers (hundreds, cheap)
// rows: [{y, s, n, x0, x1, light (0..1 torch rim), fog}] ; each dancer: body + lamba + head (+ knots/hat) + arms on the beat
// crowds: real dancers (mg_body figures, no spring pass), row by row from the back; far/fogged rows are silhouettes.
// rows: [{ y, s, n, x0, x1, jit, fogK, sil, light, k, style, styles, lag, emo, mood }]
const CROWD_STY = { dance: ['stamp', 'possessed', 'wings', 'clap', 'sway', 'stamp', 'whirl', 'possessed'], still: ['stand'], fear: ['stand', 'tremble'], trance: ['sway', 'sway', 'wings', 'tremble'],
    frenzy: ['possessed', 'stamp', 'whirl', 'possessed', 'wings', 'stamp'], march: ['march'] };
const _crowdCast = {};
function crowdField(ctx, t, rows, o = {}) {
    const k = o.k ?? 1, seed = o.seed || 1, mood0 = o.mood || 'dance';
    rows.forEach((R0, ri) => { let R = R0;
        const r = rngFrom(seed * 97 + ri * 13);
        const fogc = R.fog || o.fog || '#1a1028', fk = R.fogK ?? 0, mood = R.mood || mood0;
        const list = [];
        for (let i = 0; i < R.n; i++) {
            const x = lerp(R.x0 ?? -100, R.x1 ?? 1180, (i + r() * 0.8) / R.n), s = R.s * (0.85 + r() * 0.3), male = r() < 0.45, sd = seed * 1000 + ri * 100 + i;
            const y = R.y + (r() - 0.5) * (R.jit ?? 30) * s, pick = r(), lagR = r(), flip = r() < 0.5;
            list.push({ x, y, s, male, sd, pick, lagR, flip });
        }
        list.sort((a, b) => a.y - b.y);
        const sty = R.styles || o.styles || CROWD_STY[mood] || CROWD_STY.dance;
        // translucent silhouettes (shadows on a wall): draw the row opaque into a buffer, then lay it down once at that alpha
        const am = /rgba\(([^)]*)\)/.exec(R.sil || ''); let dst = ctx, rowA = 1;
        if (am) { const parts = am[1].split(','); rowA = parseFloat(parts[3]); R = Object.assign({}, R, { sil: `rgb(${parts.slice(0, 3).join(',')})` });
            const buf = pooled('crowdRow', 1080, 1920); dst = buf.getContext('2d'); dst.setTransform(ctx.getTransform()); }
        list.forEach(F => { const ctx = dst;
            const key = F.sd + (F.male ? 'm' : 'f'), ch = _crowdCast[key] || (_crowdCast[key] = mg(F.sd, { male: F.male }));
            const sil = R.sil || (fk > 0.3 ? col(mix(mix('#6a5040', '#3a2a30', F.pick), fogc, Math.min(0.92, fk))) : null);
            const style = R.style || sty[Math.floor(F.pick * sty.length) % sty.length];
            const lag = (F.lagR - 0.5) * 0.08 + (R.lag || 0) * (F.x / 1080);
            const pf = dz(F.sd, { style, k: (R.k ?? k) * (0.8 + F.pick * 0.4), x: F.x, y: F.y, s: F.s, light: R.lt || (F.x < 540 ? LT.torch : LT.torchR), flip: F.flip && style !== 'wings', sil, emo: R.emo || o.emo || (mood === 'still' ? 'calm' : mood === 'fear' ? 'fear' : 'frenzy'), emoK: 0.8, off: (F.pick * 4 | 0) * BEAT * 0 });
            const p = pf(t - lag); p.noSec = true;
            ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, 0.16); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, 0, 0, 110 * p.s, 110 * p.s); ctx.fill(); ctx.restore();
            mgFig(ctx, ch, p);
            if (R.light && sil && rowA === 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, p.x + (F.x < 540 ? -20 : 20) * p.s, p.y - 640 * p.s, 120 * p.s, '#ff9a40', 0.18 * R.light); ctx.restore(); }
        });
        if (dst !== ctx) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = rowA; ctx.drawImage(dst.canvas, 0, 0, 1080, 1920, 0, 0, 1080, 1920); ctx.restore(); }
    });
}
// carried torches above a crowd (bobbing on the beat)
function crowdTorches(ctx, t, n, y, s, o = {}) {
    const r = rngFrom(o.seed || 4);
    for (let i = 0; i < n; i++) {
        const x = lerp(o.x0 ?? -60, o.x1 ?? 1140, (i + r()) / n), yy = y + (r() - 0.5) * (o.jit ?? 60), b = (t - r() * 0.1) / BEAT;
        const bob = Math.pow(Math.max(0, Math.cos((b % 1) * Math.PI)), 3) * 14 * s;
        ctx.fillStyle = '#1a0e08'; ctx.fillRect(x - 3 * s, yy - bob, 6 * s, 120 * s);
        flame(ctx, x, yy - bob, 18 * s, 54 * s * (0.85 + 0.2 * Math.sin(t * 13 + i)), t, 1, i + 3);
        glow(ctx, x, yy - bob - 20 * s, 160 * s, '#ff9a40', 0.35 * (o.a ?? 1));
    }
}

// ---------------------------------------------------------------- the ghost queen (a belief, drawn as smoke and light)
// renders the queen's figure as a luminous silhouette into an offscreen buffer, then smears it upward like smoke
function ghostQueen(ctx, t, x, y, s, o = {}) {
    const a = o.a ?? 1; if (a <= 0.003) return;
    const c = pooled('ghostQ', 1080, 1920), g = c.getContext('2d');
    const up = o.armUp || 0, reach = o.reach || 0;
    const pose = tt => P_({ x: 540, y: 1780, s: 2.1, flip: false, kneel: 0, lean: Math.sin(tt * 0.6) * 0.02, head: Math.sin(tt * 0.45) * 0.05 + (o.head || 0), pitch: o.pitch ?? 0.08, yaw: o.yaw || 0,
        armL: arm(lerp(-150, -270, up) - Math.sin(tt * 0.8) * 16, lerp(150, -300, up) + Math.sin(tt * 0.7) * 24, -1),
        armR: arm(lerp(140, 260, up) + reach * 60 + Math.sin(tt * 0.8) * 16, lerp(140, -280, up) - reach * 160 + Math.sin(tt * 0.7 + 1) * 24, 1),
        handL: { curl: [0.2, 0.05, 0.35, 0.6, 0.8], spread: 0.3, rot: lerp(0.5, -0.3, up) }, handR: { curl: [0.2, 0.05, 0.35, 0.6, 0.8], spread: 0.3, rot: lerp(-0.5, 0.3, up) },
        lidL: o.lid ?? 0.5, lidR: o.lid ?? 0.5, browDown: o.browDown ?? 0.55, browIn: 0.35, lookY: o.lookY ?? 0.25, mouthOpen: o.mouth || 0, smile: 0, mouthWide: -0.2,
        sockets: true, lamba: 'worn', noSec: true, kneeOut: 0.3, footL: [-30, 0], footR: [30, 0], bob: 8,
        light: { x: 0.2, warm: '#d8d0ff', rim: '#ffffff', k: 1.2, cool: '#100820' } });
    const qp = mgSecondary(pose, t); qp.smile = 0;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920); g.restore();
    mgFig(g, MGC.queen, qp);
    // fade the gown into nothing below the waist (she rises out of smoke)
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = lg(g, 0, 700, 0, 1780, [[0, 'rgba(0,0,0,1)'], [0.45, 'rgba(0,0,0,0.55)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(0, 0, 1080, 1920);
    g.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-540, -1780);
    ctx.filter = `grayscale(1) sepia(1) hue-rotate(${o.hue ?? 205}deg) saturate(${o.sat ?? 1.6}) brightness(${o.bright ?? 1.15})`;
    ctx.globalCompositeOperation = 'screen';
    for (let i = 4; i >= 1; i--) { ctx.globalAlpha = a * 0.09 * (5 - i) / 4; ctx.drawImage(c, Math.sin(t * 0.7 + i) * 12 * i, -i * 16 - Math.sin(t * 1.3 + i) * 6); }
    ctx.globalAlpha = a * (o.core ?? 0.8); ctx.drawImage(c, 0, 0);
    ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over'; ctx.restore();
    // eyes: two cold pinpoints in the hollow sockets, flaring on the bells
    const bl = decayFrom('bell', t, 0.6), toW = q => [x + (q[0] - 540) * s, y + (q[1] - 1780) * s];
    (qp._eyes || []).forEach(q => { const e = toW(q); glow(ctx, e[0], e[1], 34 * s, '#eef4ff', a * (0.25 + 0.6 * bl) * (o.eyes ?? 1)); ctx.fillStyle = `rgba(240,246,255,${a * Math.min(1, 0.7 + bl)})`; ellipse(ctx, e[0], e[1], 3.2 * s + 1, 3.2 * s + 1); ctx.fill(); });
    // on the bells the image slips: horizontal slices of her shift sideways for a moment (a wrong, flickering presence)
    const gl = Math.max(bl, o.glitch || 0);
    if (gl > 0.25) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.5 * gl;
        for (let i = 0; i < 7; i++) { const sy = 300 + hash(i * 7.7 + Math.floor(t * 20)) * 1400, sh = 30 + hash(i * 3.1 + Math.floor(t * 20)) * 90, dx = (hash(i * 5.3 + Math.floor(t * 24)) - 0.5) * 120 * gl;
            ctx.drawImage(c, 0, sy, 1080, sh, x - 540 * s + dx * s, y + (sy - 1780) * s, 1080 * s, sh * s); }
        ctx.restore(); }
    // smoke threads from her fingers down to the dancers (how the believers described it: she pulled them into the dance)
    if (o.strings && o.strings.length) { const hs = qp._hands || {}; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
        o.strings.forEach((tg, i) => { const hh = hs[i % 2 ? 1 : -1]; if (!hh) return; const h = toW(hh), sw = Math.sin(t * 2.1 + i * 1.7) * 60, pulse = 0.5 + 0.5 * decayFrom('kick', t, 0.15);
            ctx.strokeStyle = `rgba(200,190,255,${a * (o.strA ?? 0.35) * pulse})`; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(h[0], h[1]); ctx.bezierCurveTo(h[0] + sw, (h[1] + tg[1]) / 2 - 80, tg[0] - sw, (h[1] + tg[1]) / 2 + 60, tg[0], tg[1]); ctx.stroke();
            glow(ctx, tg[0], tg[1], 40, '#c8b8ff', a * 0.3 * pulse); });
        ctx.restore(); }
    glow(ctx, x, y - 1000 * s, 1200 * s, '#6a4ac8', a * 0.16);
    smokeMG(ctx, t, x, y - 300 * s, 700 * s, 700 * s, a * 0.5, 7, '#8a7ac0');
}
// drifting smoke wisps (fires, torches): soft and purple-grey
function smokeMG(ctx, t, x, y, w, h, a = 0.4, seed = 3, c = '#6a5a7a') {
    const r = rngFrom(seed);
    for (let i = 0; i < 9; i++) { const u = ((t * 0.08 + r()) % 1), xx = x + (r() - 0.5) * w + Math.sin(t * 0.5 + i) * 30 * u, yy = y - u * h, rr = 60 + u * 160;
        ctx.save(); ctx.globalAlpha = a * Math.sin(u * Math.PI) * 0.5; ctx.drawImage(glowSprite(c), xx - rr, yy - rr, rr * 2, rr * 2); ctx.restore(); }
}

// ---------------------------------------------------------------- palace interior (Rova, Manjakamiadana style): rosewood pillars, rafters, drapes, lamps
function palaceInterior(ctx, t, o = {}) {
    const fl = 0.85 + 0.15 * Math.sin(t * 9.3) * Math.sin(t * 5.1 + 1);
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#1a0c0a'], [0.55, '#2e1610'], [1, '#120806']]); ctx.fillRect(-400, -400, 1880, 2800);
    // plank wall with carved frieze
    for (let i = -6; i < 24; i++) { const x = i * 62; ctx.fillStyle = i % 2 ? '#2a140c' : '#30180e'; ctx.fillRect(x, 200, 62, 1300); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 200); ctx.lineTo(x, 1500); ctx.stroke(); }
    ctx.fillStyle = '#4a2a14'; ctx.fillRect(-400, 520, 1880, 46); ctx.fillStyle = '#7a5020';
    for (let i = -6; i < 40; i++) { const x = i * 40; ctx.beginPath(); ctx.moveTo(x, 566); ctx.lineTo(x + 20, 520); ctx.lineTo(x + 40, 566); ctx.closePath(); ctx.fill(); }
    // rafters and the great central post
    ctx.fillStyle = '#140806'; for (let i = -2; i < 8; i++) { ctx.save(); ctx.translate(i * 220 - 60, 0); ctx.rotate(0.35); ctx.fillRect(-14, -300, 28, 700); ctx.restore(); }
    ctx.fillStyle = '#100604'; ctx.fillRect(-400, 150, 1880, 60);
    // drapes (red silk), hanging lamps
    [[o.drapeL ?? 40, 1], [o.drapeR ?? 1040, -1]].forEach(([x, sg]) => { ctx.fillStyle = lg(ctx, x - 120, 0, x + 120, 0, [[0, '#3a0610'], [0.5, '#8a1424'], [1, '#3a0610']]);
        ctx.beginPath(); ctx.moveTo(x - 150, 200); ctx.lineTo(x + 150, 200); ctx.quadraticCurveTo(x + sg * 30 + Math.sin(t * 0.9) * 10, 900, x + 110 * sg, 1520); ctx.lineTo(x - 110 * sg, 1520); ctx.quadraticCurveTo(x - sg * 40, 900, x - 150, 200); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 6; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x + k * 50, 210); ctx.quadraticCurveTo(x + k * 40, 900, x + k * 60, 1510); ctx.stroke(); } });
    (o.lamps || [[300, 420], [780, 420]]).forEach(([x, y], i) => { ctx.strokeStyle = '#0a0604'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 150); ctx.lineTo(x, y - 30); ctx.stroke();
        ctx.fillStyle = '#6a4a20'; ellipse(ctx, x, y - 10, 26, 12); ctx.fill(); flame(ctx, x, y - 18, 10, 30, t, 1, i + 5); glow(ctx, x, y, 420, '#ffb060', 0.3 * fl); });
    // pillars (rosewood, carved bands)
    (o.pillars || [140, 940]).forEach(x => { ctx.fillStyle = lg(ctx, x - 40, 0, x + 40, 0, [[0, '#1a0a06'], [0.4, '#5a3018'], [1, '#140806']]); ctx.fillRect(x - 38, 150, 76, 1400);
        ctx.fillStyle = '#8a5a24'; for (let k = 0; k < 5; k++) { ctx.fillRect(x - 42, 300 + k * 260, 84, 14); ctx.fillRect(x - 42, 320 + k * 260, 84, 5); } });
    // floor
    ctx.fillStyle = lg(ctx, 0, 1480, 0, 1920, [[0, '#3a1a0c'], [1, '#160804']]); ctx.fillRect(-400, 1480, 1880, 900);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; for (let i = -10; i < 20; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 40, 1480); ctx.lineTo(540 + i * 160, 2000); ctx.stroke(); }
}
