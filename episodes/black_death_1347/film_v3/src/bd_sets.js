// ============================================================================
// THE BLACK DEATH · environments (world space 1080 x 1920; each set takes (ctx, t, cam, o) and draws its own
// parallax layers with layer(ctx, cam, depth, fn)). All stateless: every element is a pure function of t.
//   bdSky, bdSea, bdStoneHouse, bdWaterfront, bdCog (the merchant ship), bdHarbour (Messina 1347 / Caffa / Ragusa),
//   bdRat, bdGull, bdMountains + bdCamel (Central Asia), bdMap (the trade route), bdStall + bdMarket (the square,
//   lively or empty), bdBellTower, bdChurchIn, bdRagusa, bdLab (modern).
// ============================================================================
'use strict';
const BD_LT = {
    dusk:  { x: 0.55, key: '#ffc890', amb: '#2a2440', rim: '#ffb070', rimK: 0.8, k: 1 },
    day:   { x: 0.45, key: '#fff0dc', amb: '#4a4a58', rim: '#ffe8c0', rimK: 0.6, k: 1 },
    candle:{ x: -0.55, key: '#ffc27a', amb: '#141830', rim: '#a9bcff', rimK: 0.85, k: 1 },
    hold:  { x: 0.6, key: '#ffb060', amb: '#100c10', rim: '#ffd8a0', rimK: 0.7, k: 1 },
    moon:  { x: -0.4, key: '#a9bcff', amb: '#0b1230', rim: '#c8d4ff', rimK: 0.9, k: 1 },
    gold:  { x: 0.6, key: '#ffd8a0', amb: '#3a3040', rim: '#ffe0b0', rimK: 0.8, k: 1 },
    lab:   { x: 0.3, key: '#f4f8ff', amb: '#5a6a78', rim: '#e0f0ff', rimK: 0.5, k: 1 },
};
// ---------------------------------------------------------------- sky
function bdSky(ctx, t, o = {}) {
    const k = o.kind || 'dusk';
    const st = { dusk: [[0, '#2a2a5a'], [0.35, '#6a4a7a'], [0.62, '#d07a5a'], [0.8, '#f0b070'], [1, '#f8d090']],
        dawn: [[0, '#3a4a7a'], [0.4, '#8a8aa8'], [0.7, '#e8b898'], [1, '#fce0b0']],
        night: [[0, '#05081a'], [0.5, '#101a3a'], [1, '#2a3050']],
        day: [[0, '#5a88c0'], [0.5, '#9ac0e0'], [1, '#e8eef0']],
        gold: [[0, '#4a6a9a'], [0.45, '#c8a888'], [0.75, '#f0c088'], [1, '#ffe0a8']],
        storm: [[0, '#1a1a2a'], [0.5, '#3a3448'], [1, '#6a5a5a']] }[k];
    ctx.fillStyle = lg(ctx, 0, o.y0 ?? -400, 0, o.y1 ?? 1100, st); ctx.fillRect(-800, -1200, W + 1600, (o.y1 ?? 1100) + 1300);
    if (o.sun) { glow(ctx, o.sun[0], o.sun[1], 520, k === 'night' ? '#a9bcff' : '#ffd8a0', 0.55); ctx.fillStyle = k === 'night' ? '#f4f0e0' : '#fff4d8'; ellipse(ctx, o.sun[0], o.sun[1], 46, 46); ctx.fill(); }
    if (k === 'night' || o.stars) { const r = rngFrom(5); for (let i = 0; i < 120; i++) { const x = -200 + r() * (W + 400), y = -300 + r() * 900, tw = 0.5 + 0.5 * Math.sin(t * (1 + r() * 2) + i); ctx.fillStyle = `rgba(255,250,235,${(0.25 + 0.5 * r()) * tw})`; ctx.fillRect(x, y, 2.4, 2.4); } }
    ttClouds(ctx, t, -300, W + 300, o.cy0 ?? 60, o.cy1 ?? 520, o.cloud || (k === 'day' ? '#ffffff' : k === 'night' ? '#3a4466' : '#f0b898'), o.cloudA ?? 0.32, o.seed || 3, o.nClouds || 9);
}
// ---------------------------------------------------------------- the sea (animated swell, lit streak, foam)
function bdSea(ctx, t, y0, y1, o = {}) {
    const c0 = o.c0 || '#2a3a5a', c1 = o.c1 || '#0a1220', hl = o.hl || '#ffc890';
    ctx.fillStyle = lg(ctx, 0, y0, 0, y1, [[0, c0], [1, c1]]); ctx.fillRect(-800, y0, W + 1600, y1 - y0 + 40);
    // reflection streak of the sun / moon
    if (o.streakX != null) { ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 46; i++) { const u = i / 46, y = y0 + 6 + u * u * (y1 - y0), w = 30 + u * 260, x = o.streakX + Math.sin(t * 2.2 + i * 1.7) * (12 + u * 40);
        ctx.fillStyle = col(hl, (0.5 - u * 0.35) * (0.6 + 0.4 * Math.sin(t * 3 + i))); ctx.fillRect(x - w / 2, y, w, 3 + u * 7); } ctx.restore(); }
    // swell lines: bands that move and get bigger toward the camera
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 60; i++) { const u = i / 60, y = y0 + 8 + u * u * (y1 - y0), amp = 2 + u * 18, len = 60 + u * 280, r = rngFrom(i * 7 + 3), sp = 8 + u * 40;
        for (let j = 0; j < 6; j++) { const x = ((r() * (W + 600) + t * sp * (r() < 0.5 ? 1 : -0.6)) % (W + 600)) - 300, yy = y + Math.sin(t * 1.6 + j + i) * amp * 0.4;
            ctx.strokeStyle = `rgba(${o.foam || '200,220,240'},${0.06 + u * 0.16})`; ctx.lineWidth = 1 + u * 3.5; ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + len / 2, yy - amp, x + len, yy); ctx.stroke();
            ctx.strokeStyle = `rgba(0,0,10,${0.08 + u * 0.12})`; ctx.beginPath(); ctx.moveTo(x + 10, yy + amp * 0.6); ctx.quadraticCurveTo(x + len / 2, yy + amp * 0.2, x + len - 10, yy + amp * 0.6); ctx.stroke(); } }
    ctx.restore();
}
// ---------------------------------------------------------------- Mediterranean stone house (Messina, Ragusa): ashlar, tiles, arches
function bdStoneHouse(ctx, x, y, w, h, o = {}) {
    const r = rngFrom(o.seed || 1), st = o.stone || ['#c8b494', '#d4c0a0', '#bca888', '#cfb898', '#b8a080'][Math.floor(r() * 5)], lit = o.lit ?? 0.4;
    const L = x - w / 2, R = x + w / 2, T = y - h;
    ctx.fillStyle = st; ctx.fillRect(L, T, w, h);
    ctx.fillStyle = lg(ctx, L, 0, R, 0, [[0, 'rgba(255,230,190,0.12)'], [1, 'rgba(0,0,0,0.3)']]); ctx.fillRect(L, T, w, h);
    // ashlar courses
    ctx.strokeStyle = 'rgba(60,40,24,0.25)'; ctx.lineWidth = 1.5; const ch = Math.max(14, w * 0.05);
    for (let yy = T + ch, k = 0; yy < y; yy += ch, k++) { ctx.beginPath(); ctx.moveTo(L, yy); ctx.lineTo(R, yy); ctx.stroke(); for (let xx = L + (k % 2) * ch; xx < R; xx += ch * 2.2) { ctx.beginPath(); ctx.moveTo(xx, yy - ch); ctx.lineTo(xx, yy); ctx.stroke(); } }
    // stains
    for (let k = 0; k < 5; k++) { ctx.fillStyle = rg(ctx, L + r() * w, T + r() * h, 2, w * 0.3, [[0, 'rgba(60,40,30,0.18)'], [1, 'rgba(60,40,30,0)']]); ctx.fillRect(L, T, w, h); }
    // ground floor: arches (warehouses / shops); upper floors: windows with shutters, a balcony
    const na = Math.max(1, Math.round(w / 140)), aw = w / na;
    for (let k = 0; k < na; k++) { const cx = L + aw * (k + 0.5), ah = Math.min(h * 0.38, aw * 1.1), awd = aw * 0.68, on = r() < lit;
        ctx.fillStyle = '#2a1c14'; ctx.beginPath(); ctx.moveTo(cx - awd / 2, y); ctx.lineTo(cx - awd / 2, y - ah + awd / 2); ctx.arc(cx, y - ah + awd / 2, awd / 2, Math.PI, 0); ctx.lineTo(cx + awd / 2, y); ctx.closePath(); ctx.fill();
        if (on) { ctx.fillStyle = 'rgba(255,170,80,0.5)'; ctx.fill(); glow(ctx, cx, y - ah * 0.4, awd * 1.4, '#ffb060', 0.3); }
        ctx.strokeStyle = shade(st, 0.35); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, y - ah + awd / 2, awd / 2 + 3, Math.PI, 0); ctx.stroke(); }
    const floors = Math.max(1, Math.round((h * 0.6) / 120)), nw = Math.max(1, Math.round(w / 110));
    for (let f = 0; f < floors; f++) for (let k = 0; k < nw; k++) { if (r() < 0.2) continue; const cx = L + w * (k + 0.5) / nw, cy = T + h * 0.12 + f * (h * 0.5 / floors) + 40, ww = Math.min(44, w / nw * 0.4), wh = ww * 1.6, on = r() < lit;
        ctx.fillStyle = '#1a120e'; ctx.fillRect(cx - ww / 2 - 4, cy - wh / 2 - 4, ww + 8, wh + 8);
        ctx.fillStyle = on ? lg(ctx, 0, cy - wh / 2, 0, cy + wh / 2, [[0, '#ffd890'], [1, '#e8902a']]) : '#2a2a3a'; ctx.beginPath(); ctx.roundRect(cx - ww / 2, cy - wh / 2, ww, wh, [ww / 2, ww / 2, 0, 0]); ctx.fill();
        if (on) glow(ctx, cx, cy, ww * 2.4, '#ffb060', 0.25);
        ctx.fillStyle = o.shutter || ['#5a6a4a', '#4a5a6a', '#6a4a3a'][k % 3]; if (r() < 0.6) { ctx.fillRect(cx - ww / 2 - ww * 0.55, cy - wh / 2, ww * 0.5, wh); ctx.fillRect(cx + ww / 2 + 2, cy - wh / 2, ww * 0.5, wh); }
        ctx.fillStyle = shade(st, 0.2); ctx.fillRect(cx - ww / 2 - 8, cy + wh / 2 + 4, ww + 16, 6); }
    // tiled roof (low pitch, terracotta, eaves shadow)
    const rh = o.flat ? 10 : w * 0.16, rc = o.roof || ['#a85a3a', '#9a4e34', '#b4643e', '#8a4a30'][Math.floor(r() * 4)];
    ctx.fillStyle = rc; ctx.beginPath(); ctx.moveTo(L - 12, T + 4); ctx.lineTo(x, T - rh); ctx.lineTo(R + 12, T + 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(rc, 0.45); ctx.lineWidth = 2; for (let k = 1; k < 6; k++) { const u = k / 6; ctx.beginPath(); ctx.moveTo(lerp(L - 12, x, u), lerp(T + 4, T - rh, u)); ctx.lineTo(lerp(R + 12, x, u), lerp(T + 4, T - rh, u)); ctx.stroke(); }
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(L, T, w, 10);
    if (o.tower) { const tw = w * 0.34, th = h * 0.9; ctx.fillStyle = shade(st, 0.06); ctx.fillRect(x - tw / 2, T - th, tw, th); ctx.fillStyle = '#1a120e'; for (const k of [0.2, 0.5]) { ctx.beginPath(); ctx.roundRect(x - tw * 0.18, T - th + th * k, tw * 0.36, th * 0.16, [tw * 0.18, tw * 0.18, 0, 0]); ctx.fill(); }
        ctx.fillStyle = rc; ctx.beginPath(); ctx.moveTo(x - tw / 2 - 10, T - th); ctx.lineTo(x, T - th - tw * 0.9); ctx.lineTo(x + tw / 2 + 10, T - th); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#2a1c14'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, T - th - tw * 0.9); ctx.lineTo(x, T - th - tw * 1.3); ctx.moveTo(x - 14, T - th - tw * 1.15); ctx.lineTo(x + 14, T - th - tw * 1.15); ctx.stroke(); }
}
// the waterfront: a staggered row of stone houses, a church tower, a crane, all standing on a quay wall
function bdWaterfront(ctx, t, y, o = {}) {
    const r = rngFrom(o.seed || 7), lit = o.lit ?? 0.45;
    // back row (taller, hazier)
    for (let i = 0; i < 9; i++) { const w = 150 + r() * 120, h = 260 + r() * 240, x = -260 + i * 190 + r() * 40; bdStoneHouse(ctx, x, y - 70, w, h, { seed: 40 + i, lit: lit * 0.6, tower: i === (o.towerAt ?? 5) }); }
    ctx.fillStyle = `rgba(${o.haze || '200,150,140'},0.32)`; ctx.fillRect(-600, y - 900, W + 1200, 900);
    for (let i = 0; i < 8; i++) { const w = 170 + r() * 110, h = 200 + r() * 180, x = -200 + i * 210 + r() * 50; bdStoneHouse(ctx, x, y, w, h, { seed: 70 + i, lit }); }
    // the quay wall
    ctx.fillStyle = lg(ctx, 0, y, 0, y + 60, [[0, '#6a5a48'], [1, '#2a2018']]); ctx.fillRect(-600, y, W + 1200, 60);
    ctx.strokeStyle = 'rgba(20,14,10,0.5)'; ctx.lineWidth = 2; for (let x = -600; x < W + 600; x += 46) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 60); ctx.stroke(); }
}
// ---------------------------------------------------------------- the rat (side view, running or sniffing)
function bdRat(ctx, x, y, s, t, o = {}) {
    const run = o.run ?? 1, ph = t * (o.speed || 13) + (o.seed || 0), d = o.dir || 1, sn = o.sniff ? Math.sin(t * 22) * 4 : 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * d, s); ctx.rotate(o.rot || 0);
    const by = -26 - Math.abs(Math.sin(ph)) * 8 * run, c = o.col || '#4a3e36', cd = '#2a221e';
    // tail
    ctx.strokeStyle = '#a07a70'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-54, by + 6); ctx.bezierCurveTo(-100, by + 10 + Math.sin(ph) * 10, -130, by - 20 + Math.cos(ph * 0.7) * 16, -170, by - 4); ctx.stroke();
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-150, by - 10); ctx.lineTo(-170, by - 4); ctx.stroke();
    // legs (far, then body, then near)
    const leg = (lx, ph2, near) => { const a = Math.sin(ph2) * 0.8 * run; ctx.strokeStyle = near ? '#8a6a60' : '#6a5048'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(lx, by + 10); ctx.lineTo(lx + Math.sin(a) * 18, -4 + Math.max(0, Math.cos(ph2)) * -6 * run); ctx.stroke(); };
    leg(-30, ph + 1.6, false); leg(26, ph + 3.1, false);
    ctx.fillStyle = lg(ctx, 0, by - 30, 0, by + 24, [[0, c], [1, cd]]); ctx.beginPath(); ctx.ellipse(-8, by, 54, 26 + Math.sin(ph * 2) * 2, -0.05, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(30, by - 18); ctx.quadraticCurveTo(64 + sn, by - 16, 82 + sn, by + 2); ctx.quadraticCurveTo(60, by + 16, 28, by + 18); ctx.closePath(); ctx.fill();
    // fur ticks
    ctx.strokeStyle = 'rgba(140,120,100,0.4)'; ctx.lineWidth = 1.5; const rr = rngFrom(4); for (let k = 0; k < 26; k++) { const fx = -56 + rr() * 100, fy = by - 22 + rr() * 30; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx - 7, fy + 3); ctx.stroke(); }
    ctx.fillStyle = '#c89a90'; ellipse(ctx, 82 + sn, by + 2, 5, 4); ctx.fill();
    ctx.fillStyle = '#b08a80'; ellipse(ctx, 40, by - 22, 11, 13, -0.3); ctx.fill(); ctx.fillStyle = '#6a4a44'; ellipse(ctx, 40, by - 21, 6, 8, -0.3); ctx.fill();
    ctx.fillStyle = '#0a0606'; ellipse(ctx, 58 + sn * 0.5, by - 8, 5, 5); ctx.fill(); ctx.fillStyle = 'rgba(255,240,220,0.8)'; ellipse(ctx, 59.5 + sn * 0.5, by - 9.5, 1.6, 1.6); ctx.fill();
    ctx.strokeStyle = 'rgba(220,210,200,0.6)'; ctx.lineWidth = 1; for (const a of [-0.2, 0, 0.2]) { ctx.beginPath(); ctx.moveTo(78 + sn, by); ctx.lineTo(104 + sn, by - 6 + a * 40); ctx.stroke(); }
    leg(-24, ph, true); leg(34, ph + 1.5, true);
    ctx.restore();
}
function bdGull(ctx, x, y, s, t, seed = 1) { const f = Math.sin(t * 7 + seed * 3); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = '#f2efe8'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-40, -10 * f); ctx.quadraticCurveTo(-18, -18 - 10 * f, 0, 0); ctx.quadraticCurveTo(18, -18 - 10 * f, 40, -10 * f); ctx.stroke(); ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40, -10 * f); ctx.lineTo(-30, -14 - 8 * f); ctx.moveTo(40, -10 * f); ctx.lineTo(30, -14 - 8 * f); ctx.stroke(); ctx.restore(); }
// ---------------------------------------------------------------- the cog: a 14th-century merchant ship, side 3/4 view
// origin at the waterline centre; s scale; o.sail 0 furled .. 1 set; o.roll sway; o.lantern; o.crew (fn drawing sailors on deck: (ctx, deckY))
function bdCog(ctx, x, y, s, t, o = {}) {
    const roll = (o.roll ?? 1) * (Math.sin(t * 1.1) * 0.025 + Math.sin(t * 0.63 + 1) * 0.015), bob = Math.sin(t * 1.3) * 6 * (o.roll ?? 1);
    ctx.save(); ctx.translate(x, y + bob); ctx.rotate(roll); ctx.scale(s * (o.dir || 1), s);
    const hull = o.hull || '#5a3a22', dark = '#2a1a10', L = 520, H_ = 170, deck = -H_;
    // reflection (drawn first, under)
    ctx.save(); ctx.scale(1, -0.5); ctx.globalAlpha = 0.25; ctx.fillStyle = '#1a1008'; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(L, 0); ctx.lineTo(L * 0.8, H_ * 1.4); ctx.lineTo(-L * 0.8, H_ * 1.4); ctx.closePath(); ctx.fill(); ctx.restore();
    // mast + yard + sail (behind the hull top)
    const mx = -20, mTop = deck - 820;
    ctx.fillStyle = lg(ctx, mx - 16, 0, mx + 16, 0, [[0, '#3a2414'], [0.5, '#7a5432'], [1, '#2a1a10']]); ctx.fillRect(mx - 14, mTop, 28, -mTop + deck + 20);
    ctx.fillStyle = '#3a2414'; ctx.beginPath(); ctx.roundRect(mx - 40, mTop + 20, 80, 50, 8); ctx.fill();   // the top
    const sail = o.sail ?? 0.4, yardY = mTop + 120, sw = 330, wind = Math.sin(t * 1.7) * 10;
    if (sail > 0.05) {
        const sh = 520 * sail; ctx.fillStyle = lg(ctx, -sw, 0, sw, 0, [[0, '#b8a888'], [0.5, '#e8dcc0'], [1, '#a89878']]);
        ctx.beginPath(); ctx.moveTo(mx - sw, yardY); ctx.lineTo(mx + sw, yardY); ctx.quadraticCurveTo(mx + sw + 40 + wind, yardY + sh * 0.5, mx + sw - 10, yardY + sh); ctx.quadraticCurveTo(mx, yardY + sh + 40 + wind, mx - sw + 10, yardY + sh); ctx.quadraticCurveTo(mx - sw - 30 + wind, yardY + sh * 0.5, mx - sw, yardY); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(60,40,20,0.5)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = 'rgba(90,60,30,0.28)'; ctx.lineWidth = 2; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(mx + k * sw / 3.5, yardY); ctx.quadraticCurveTo(mx + k * sw / 3.2 + wind, yardY + sh * 0.5, mx + k * sw / 3.5, yardY + sh); ctx.stroke(); }
        if (o.cross !== false) { ctx.fillStyle = 'rgba(150,30,30,0.75)'; ctx.fillRect(mx - 20, yardY + sh * 0.2, 40, sh * 0.6); ctx.fillRect(mx - sw * 0.45, yardY + sh * 0.42, sw * 0.9, 40); }
    } else { ctx.fillStyle = '#d8ccb0'; ctx.beginPath(); ctx.ellipse(mx, yardY + 18, sw, 22, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(60,40,20,0.6)'; ctx.lineWidth = 2; for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(mx + k * 48, yardY + 2); ctx.lineTo(mx + k * 48 + 6, yardY + 34); ctx.stroke(); } }
    ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(mx - sw - 20, yardY); ctx.lineTo(mx + sw + 20, yardY); ctx.stroke();
    // rigging: shrouds, stays, braces (they sway a little)
    ctx.strokeStyle = 'rgba(40,28,18,0.85)'; ctx.lineWidth = 3;
    for (const k of [-1, 1]) for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.moveTo(mx + k * 8, mTop + 60); ctx.lineTo(mx + k * (120 + j * 30), deck + 4); ctx.stroke(); }
    for (let j = 0; j < 9; j++) { const yy = lerp(mTop + 100, deck, j / 9); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx + 8 + (yy - mTop) * 0.06, yy); ctx.lineTo(mx + 8 + (yy - mTop) * 0.2, yy); ctx.stroke(); }
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx, mTop + 40); ctx.quadraticCurveTo(L * 0.6, deck - 300, L * 1.05, deck - 70 + wind * 0.2); ctx.moveTo(mx, mTop + 40); ctx.quadraticCurveTo(-L * 0.6, deck - 300, -L * 0.98, deck - 90); ctx.stroke();
    // pennant
    ctx.fillStyle = '#a82a22'; ctx.beginPath(); ctx.moveTo(mx, mTop - 10); ctx.quadraticCurveTo(mx + 60, mTop - 20 + Math.sin(t * 6) * 8, mx + 130, mTop - 4 + Math.sin(t * 6 + 1) * 12); ctx.lineTo(mx, mTop + 16); ctx.closePath(); ctx.fill();
    // castles (fore and aft)
    const castle = (cx, w, h) => { ctx.fillStyle = lg(ctx, 0, deck - h, 0, deck, [[0, '#7a5432'], [1, '#3a2414']]); ctx.fillRect(cx - w / 2, deck - h, w, h); ctx.strokeStyle = dark; ctx.lineWidth = 3; ctx.strokeRect(cx - w / 2, deck - h, w, h);
        ctx.fillStyle = '#2a1a10'; for (let k = 0; k < Math.floor(w / 34); k++) ctx.fillRect(cx - w / 2 + 8 + k * 34, deck - h - 16, 18, 16); ctx.fillRect(cx - w / 2, deck - h - 4, w, 6);
        ctx.strokeStyle = 'rgba(20,10,4,0.5)'; ctx.lineWidth = 2; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(cx - w / 2, deck - h + k * h / 4); ctx.lineTo(cx + w / 2, deck - h + k * h / 4); ctx.stroke(); } };
    if (o.crew) o.crew(ctx, deck);
    castle(-L * 0.72, 220, 110); castle(L * 0.74, 200, 90);
    // the hull: clinker planks, curved sheer, sternpost and stem
    const hullPath = () => { ctx.beginPath(); ctx.moveTo(-L - 30, deck - 40); ctx.quadraticCurveTo(-L * 0.6, deck + 10, 0, deck + 20); ctx.quadraticCurveTo(L * 0.6, deck + 10, L + 50, deck - 60); ctx.quadraticCurveTo(L * 0.95, 0, L * 0.7, 30); ctx.lineTo(-L * 0.72, 30); ctx.quadraticCurveTo(-L * 0.95, 0, -L - 30, deck - 40); ctx.closePath(); };
    hullPath(); ctx.fillStyle = lg(ctx, 0, deck, 0, 30, [[0, shade(hull, 0.0)], [0.5, hull], [1, shade(hull, 0.6)]]); ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); hullPath(); ctx.clip();
    for (let k = 0; k < 7; k++) { const u = k / 7; ctx.strokeStyle = 'rgba(20,10,4,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-L - 40, deck - 30 + u * 190); ctx.quadraticCurveTo(0, deck + 30 + u * 180, L + 60, deck - 50 + u * 190); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,210,150,0.12)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-L - 40, deck - 26 + u * 190); ctx.quadraticCurveTo(0, deck + 34 + u * 180, L + 60, deck - 46 + u * 190); ctx.stroke(); }
    ctx.fillStyle = 'rgba(30,50,40,0.35)'; ctx.fillRect(-L - 60, -10, L * 2 + 120, 60);   // weed line
    const rr = rngFrom(9); for (let k = 0; k < 30; k++) { ctx.fillStyle = `rgba(20,10,4,${0.1 + rr() * 0.2})`; ellipse(ctx, -L + rr() * L * 2, deck + rr() * 180, 6 + rr() * 30, 3 + rr() * 6); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(L + 50, deck - 60); ctx.quadraticCurveTo(L + 80, deck - 120, L + 70, deck - 170); ctx.stroke();   // stem
    ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-L - 30, deck - 40); ctx.lineTo(-L - 40, 20); ctx.stroke();   // sternpost + rudder
    ctx.fillStyle = '#3a2414'; ctx.beginPath(); ctx.moveTo(-L - 40, -40); ctx.lineTo(-L - 90, -30); ctx.lineTo(-L - 84, 40); ctx.lineTo(-L - 36, 30); ctx.closePath(); ctx.fill();
    // mooring / anchor rope (rats can run on it): from the bow down to o.ropeTo (world coords converted by caller)
    if (o.lantern !== false) { const lx = -L * 0.72 - 60, ly = deck - 170; ctx.strokeStyle = '#1a1008'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lx, ly - 60); ctx.lineTo(lx, ly - 20); ctx.stroke(); ttLantern(ctx, lx, ly, 0.9, t, o.lanternOn ?? 1); if ((o.lanternOn ?? 1) > 0) glow(ctx, lx, ly - 10, 260, '#ffb060', 0.45 * (o.lanternOn ?? 1) * (0.85 + 0.15 * Math.sin(t * 9))); }
    // water line foam
    ctx.strokeStyle = 'rgba(230,240,250,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const xx = lerp(-L * 0.9, L * 0.85, k / 40); ctx.lineTo(xx, 26 + Math.sin(t * 4 + k) * 4); } ctx.stroke();
    ctx.restore();
}
// ---------------------------------------------------------------- the harbour (dusk), cog arriving; parallax layers
function bdHarbour(ctx, t, cam, o = {}) {
    const hz = o.horizon ?? 900;
    layer(ctx, cam, 0.15, () => bdSky(ctx, t, { kind: o.sky || 'dusk', sun: o.sun || [820, 560], y1: hz + 40, cy1: hz - 300 }));
    layer(ctx, cam, 0.3, () => { // far hills / the coast
        ctx.fillStyle = '#5a4a6a'; ctx.beginPath(); ctx.moveTo(-600, hz); for (let x = -600; x <= W + 600; x += 40) ctx.lineTo(x, hz - 120 - 80 * Math.sin(x * 0.004 + 1) - 40 * Math.sin(x * 0.011)); ctx.lineTo(W + 600, hz); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(240,170,140,0.25)'; ctx.fillRect(-600, hz - 260, W + 1200, 260);
        for (let i = 0; i < 6; i++) { const gx = 80 + i * 170 + Math.sin(i) * 40; bdGull(ctx, gx + Math.sin(t * 0.4 + i) * 60 + t * 12, 320 + i * 40 + Math.sin(t + i) * 14, 0.5 + 0.1 * (i % 3), t, i); }
    });
    layer(ctx, cam, 0.5, () => { bdSea(ctx, t, hz, 2400, { streakX: (o.sun || [820])[0], c0: '#6a5a7a', c1: '#141a2a', hl: '#ffc890' }); });
    if (o.town !== false) layer(ctx, cam, 0.55, () => { ctx.save(); ctx.translate(o.townX ?? 0, 0); bdWaterfront(ctx, t, hz + 40, { lit: 0.55, towerAt: o.towerAt ?? 4 }); ctx.restore(); });
    if (o.ship) o.ship(ctx);   // the caller draws the ship (it needs the camera layer of its choice)
}
