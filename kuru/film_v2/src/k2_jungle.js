// ============================================================================
// KURU V2 film · the highland forest (Eastern Highlands, Papua New Guinea, ~1,600–2,000 m).
// Montane rainforest and grassland valleys: layered ranges in haze, cloud forest crowns hung with moss,
// tree ferns, pandanus, casuarina windbreaks, wild bananas, red cordyline, bamboo, kunai grass, vines.
// The forest breathes: crowns sway with the wind and the flute, mist drifts, light shafts move through the canopy,
// insects and spores hang in the light. All functions are deterministic in t.
// ============================================================================
'use strict';
const TOD = {
    dawn: { sky: [[0, '#1e2a3a'], [0.45, '#5a6a78'], [0.72, '#d09a78'], [0.9, '#f2c89a'], [1, '#f8dcb0']], haze: '#c8b8a8', sun: '#ffd8a0', far: '#8a96a0', near: '#1a2a20', fog: '#e8dccc' },
    morning: { sky: [[0, '#4a7088'], [0.5, '#8fb0b8'], [0.85, '#d8e0d0'], [1, '#eee8d4']], haze: '#c8d4cc', sun: '#fff0c8', far: '#8ea6a8', near: '#1a3020', fog: '#eef2ea' },
    day: { sky: [[0, '#3a6a8a'], [0.5, '#7ea8bc'], [0.9, '#cfe0dc'], [1, '#e8eee4']], haze: '#bcd0cc', sun: '#fffbe8', far: '#7c98a0', near: '#18301c', fog: '#eef4ee' },
    dusk: { sky: [[0, '#141c2c'], [0.4, '#3a3446'], [0.7, '#a0584a'], [0.88, '#e88a4a'], [1, '#f6b870']], haze: '#b07a68', sun: '#ffb060', far: '#6a5a6a', near: '#121812', fog: '#d8a088' },
    night: { sky: [[0, '#03050a'], [0.5, '#0a1220'], [0.85, '#16202e'], [1, '#202a36']], haze: '#283444', sun: '#c8d8ff', far: '#1e2a38', near: '#05080a', fog: '#3a4a5a' },
    storm: { sky: [[0, '#2a3238'], [0.5, '#4a5658'], [1, '#7a8682']], haze: '#6a7a78', sun: '#d0d8d0', far: '#4a5a5a', near: '#141e18', fog: '#9aa8a4' },
};
function skyPaint(ctx, tod, o = {}) {
    const T = TOD[tod] || TOD.day, y0 = o.y0 ?? -300, y1 = o.y1 ?? 1300;
    ctx.fillStyle = vgr(ctx, y0, y1, T.sky); ctx.fillRect(-3000, -3000, 9000, 9000);
    if (o.sun !== false && tod !== 'night') { glow(ctx, o.sunX ?? 760, o.sunY ?? 700, o.sunR ?? 1000, T.sun, o.sunA ?? 0.5, 'screen'); glow(ctx, o.sunX ?? 760, o.sunY ?? 700, (o.sunR ?? 1000) * 0.18, '#ffffff', (o.sunA ?? 0.5) * 0.8, 'screen'); }
    if (tod === 'night') { const r = rngFrom(5); for (let i = 0; i < 260; i++) { const x = -400 + r() * 1900, y = -600 + r() * 1500, a = r() * 0.8 * (0.6 + 0.4 * Math.sin((o.t || 0) * (1 + r() * 3) + i)); ctx.fillStyle = `rgba(230,236,255,${a})`; ctx.fillRect(x, y, 1.6 + r() * 1.6, 1.6 + r() * 1.6); } if (o.moon) { glow(ctx, o.moon[0], o.moon[1], 300, '#9ab0e0', 0.35, 'screen'); ctx.fillStyle = '#e8eef8'; ellipse(ctx, o.moon[0], o.moon[1], 30, 30); ctx.fill(); } }
    if (o.clouds !== false) cloudBank(ctx, o.t || 0, o.cloudY ?? 260, T, tod);
}
function cloudBank(ctx, t, y, T, tod) {
    const sp = fogSprite(), key = 'cb' + tod, tc = pooled(key, sp.width, sp.height), tx = tc.getContext('2d');
    tx.drawImage(sp, 0, 0); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = tod === 'night' ? '#4a5868' : tod === 'dusk' ? '#f0a878' : '#ffffff'; tx.fillRect(0, 0, sp.width, sp.height);
    const r = rngFrom(31); ctx.save(); ctx.globalAlpha = tod === 'night' ? 0.25 : 0.55;
    for (let i = 0; i < 14; i++) { const w = 600 + r() * 1100, h = 80 + r() * 140, x = ((r() * 2800 + t * (6 + r() * 10)) % 3200) - 1000, yy = y + r() * 320; ctx.drawImage(tc, x, yy - h / 2, w, h); }
    ctx.restore();
}
// a mountain range layer: silhouette, forest texture along the crest and down the slopes, lit flank
function range(ctx, y, amp, seed, c, o = {}) {
    const x0 = o.x0 ?? -1400, x1 = o.x1 ?? 2500, step = o.step ?? 18, f = o.freq ?? 0.0018;
    const hgt = x => { const n = fbm(x * f, seed) * 0.75 + fbm(x * f * 3.7, seed + 5) * 0.25, ridgeK = 1 - Math.abs(noise1(x * f * 0.7, seed + 9)); return y - (n * 0.55 + 0.45) * amp - ridgeK * amp * 0.45; };
    ctx.beginPath(); ctx.moveTo(x0, y + 3000); for (let x = x0; x <= x1; x += step) ctx.lineTo(x, hgt(x)); ctx.lineTo(x1, y + 3000); ctx.closePath();
    ctx.fillStyle = vgr(ctx, y - amp * 1.3, y + (o.depth ?? 500), [[0, c.top], [1, c.bot]]); ctx.fill();
    if (o.tex !== false) {
        ctx.save(); ctx.clip();
        const r = rngFrom(seed * 7 + 1), n = o.trees ?? 260, sz = o.treeSize ?? 14;
        for (let i = 0; i < n; i++) {
            const x = x0 + r() * (x1 - x0), yy = hgt(x) + Math.pow(r(), 1.8) * (o.depth ?? 500) * 0.9, s = sz * (0.6 + r() * 0.8) * (1 + (yy - y) / 900);
            ctx.fillStyle = r() < 0.55 ? c.dark || 'rgba(0,0,0,0.12)' : c.lite || 'rgba(255,255,255,0.06)';
            ellipse(ctx, x, yy, s, s * 0.8); ctx.fill();
        }
        // the lit flanks (light from the sun side)
        if (c.rim) { ctx.strokeStyle = c.rim; ctx.lineWidth = o.rimW ?? 4; ctx.beginPath(); for (let x = x0; x <= x1; x += step) { const yy = hgt(x); x === x0 ? ctx.moveTo(x, yy + 3) : ctx.lineTo(x, yy + 3); } ctx.stroke(); }
        ctx.restore();
    }
    // crest trees (small crowns sticking up)
    if (o.crest) { const r = rngFrom(seed * 3 + 2); ctx.fillStyle = c.top; for (let x = x0; x <= x1; x += o.crest) { const yy = hgt(x), h = (5 + r() * 12) * (o.crestK ?? 1); ellipse(ctx, x + r() * 6, yy - h * 0.3, h * 0.6, h); ctx.fill(); } }
    return hgt;
}
// atmospheric colour for a layer at depth d (0 near .. 1 far)
function atmo(tod, d, darkK = 0) { const T = TOD[tod] || TOD.day; return col(mix(mix(T.near, T.far, d), '#000000', darkK)); }
// the full backdrop: sky + 5 ranges + mist; cam parallax; returns nothing
function highlands(ctx, t, cam, o = {}) {
    const tod = o.tod || 'morning', T = TOD[tod], yo = o.yOff || 0, night = tod === 'night';
    L(ctx, cam, 0.03, () => skyPaint(ctx, tod, { t, sunX: o.sunX, sunY: (o.sunY ?? 640) + yo, sunA: o.sunA, y0: -500 + yo, y1: 1100 + yo, cloudY: 200 + yo, moon: o.moon }));
    const D = [[0.92, 0.07, 560, 300, 11, 0.0011], [0.75, 0.13, 700, 320, 23, 0.0015], [0.55, 0.22, 860, 300, 37, 0.002], [0.36, 0.34, 1010, 260, 53, 0.0026], [0.18, 0.5, 1160, 220, 71, 0.003]];
    D.forEach(([d, depth, y, amp, seed, f], i) => {
        L(ctx, cam, depth, () => {
            const top = mix(mix(T.near, T.far, d), T.haze, d * 0.35), bot = mix(top, T.near, 0.3);
            range(ctx, y + yo, amp, seed, { top: col(top), bot: col(bot), dark: `rgba(0,0,0,${0.06 + (1 - d) * 0.12})`, lite: `rgba(255,250,230,${0.03 + (1 - d) * 0.04})`, rim: night ? null : col(T.sun, 0.12 * (1 - d) + 0.05) }, { freq: f, trees: 120 + i * 90, treeSize: 6 + i * 4, crest: 10 + i * 2, crestK: 0.5 + i * 0.35, depth: 700 });
            fogLayer(ctx, t, y + yo + 40, 220 + i * 20, T.fog, (night ? 0.12 : 0.28) * (o.mist ?? 1) * (1 - i * 0.08), 8 + i * 5, 3 + i, 1.5 - i * 0.08);
        });
    });
}
// ---------------------------------------------------------------- vegetation
// leaf-texture crown sprites, made once per (variant, palette); drawn scaled. Light from the upper left or right.
const _CROWN = {};
function crownSprite(v, c, lx) {
    const key = v + '|' + c.dark + c.mid + c.lite + (lx > 0 ? 'R' : 'L');
    if (_CROWN[key]) return _CROWN[key];
    const Wc = 520, Hc = 400, cv = mkCanvas(Wc, Hc), x = cv.getContext('2d'), r = rngFrom(v * 101 + 7);
    const lumps = []; for (let i = 0; i < 9; i++) { const a = r() * TAU, rr = Math.sqrt(r()) * 0.7; lumps.push([Wc / 2 + Math.cos(a) * rr * Wc * 0.33, Hc * 0.52 + Math.sin(a) * rr * Hc * 0.28, (0.16 + r() * 0.12) * Wc]); }
    const inside = (px, py) => { let m = 0; for (const [bx, by, br] of lumps) m = Math.max(m, 1 - Math.hypot(px - bx, (py - by) * 1.2) / br); return m; };
    const D = hex2rgb(c.dark.startsWith('#') ? c.dark : '#203020'), M = c.mid, Lc = c.lite;
    // under-shadow body
    lumps.forEach(([bx, by, br]) => { x.fillStyle = c.dark; ellipse(x, bx, by + br * 0.08, br * 1.02, br * 0.84); x.fill(); });
    const sx = lx > 0 ? 1 : -1;
    for (let i = 0; i < 2600; i++) {
        const px = r() * Wc, py = r() * Hc, m = inside(px, py); if (m <= 0) continue;
        // light: up and toward the sun side, darker inside and below
        let lgt = clamp(0.5 + (Hc * 0.45 - py) / Hc * 1.4 + sx * (px - Wc / 2) / Wc * 0.8 + (m - 0.3) * 0.4 + (r() - 0.5) * 0.5);
        x.fillStyle = lgt > 0.72 ? Lc : lgt > 0.38 ? M : c.dark;
        x.globalAlpha = 0.85;
        const ls = 5 + r() * 9; x.save(); x.translate(px, py); x.rotate(r() * TAU); x.beginPath(); x.ellipse(0, 0, ls, ls * 0.42, 0, 0, TAU); x.fill(); x.restore();
    }
    x.globalAlpha = 1;
    return _CROWN[key] = cv;
}
function crown(ctx, x, y, w, h, seed, c, lx = 0.5, sway = 0) {
    const sp = crownSprite(seed % 6, c, lx);
    ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, sway * 0.15, 1, 0, 0); ctx.drawImage(sp, -w / 2, -h * 0.62, w, h * 1.1); ctx.restore();
}
function crownOld(ctx, x, y, w, h, seed, c, lx = 0.5, sway = 0) {
    const r = rngFrom(seed), n = 9 + Math.floor(w / 40);
    const blobs = []; for (let i = 0; i < n; i++) { const a = r() * TAU, rr = Math.sqrt(r()); blobs.push([x + Math.cos(a) * rr * w * 0.42 + sway * (y - (y + Math.sin(a) * rr * h * 0.4)) * 0.1, y + Math.sin(a) * rr * h * 0.38, (0.22 + r() * 0.2) * w]); }
    blobs.sort((a, b) => a[1] - b[1]);
    // dark base
    ctx.fillStyle = c.dark; blobs.forEach(([bx, by, br]) => { ellipse(ctx, bx, by + br * 0.1, br, br * 0.78); ctx.fill(); });
    // mid with leaf-edge scallops
    blobs.forEach(([bx, by, br], i) => {
        ctx.fillStyle = c.mid; ellipse(ctx, bx - lx * br * 0.08, by - br * 0.08, br * 0.86, br * 0.66); ctx.fill();
        ctx.fillStyle = c.lite; ellipse(ctx, bx + lx * br * 0.3, by - br * 0.3, br * 0.5, br * 0.36); ctx.fill();
        const rr = rngFrom(seed * 13 + i); ctx.fillStyle = c.mid;
        for (let k = 0; k < 7; k++) { const a = -Math.PI + rr() * Math.PI, lx2 = bx + Math.cos(a) * br * 0.85, ly = by + Math.sin(a) * br * 0.66; ellipse(ctx, lx2, ly, br * 0.16, br * 0.08, a); ctx.fill(); }
    });
}
// a big rainforest tree: buttressed trunk, moss, a few limbs, crowns, epiphytes, hanging vines
function bigTree(ctx, x, y, h, seed, c, t, o = {}) {
    const r = rngFrom(seed), lx = o.lx ?? 0.5, sw = Math.sin(t * 0.5 + seed) * 0.012 + (o.wind || 0) * 0.02, tw = h * 0.055;
    ctx.save(); ctx.translate(x, y);
    // buttress roots
    ctx.fillStyle = c.trunk; for (const s_ of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s_ * tw * 0.4, -h * 0.14); ctx.quadraticCurveTo(s_ * tw * 0.9, -h * 0.03, s_ * tw * 2.4, 4); ctx.lineTo(s_ * tw * 0.2, 4); ctx.closePath(); ctx.fill(); }
    // trunk
    const top = [h * sw * 3, -h * 0.72];
    ctx.beginPath(); ctx.moveTo(-tw * 0.6, 0); ctx.quadraticCurveTo(-tw * 0.5, -h * 0.4, top[0] - tw * 0.32, top[1]); ctx.lineTo(top[0] + tw * 0.32, top[1]); ctx.quadraticCurveTo(tw * 0.5, -h * 0.4, tw * 0.6, 0); ctx.closePath();
    ctx.fillStyle = lg(ctx, -tw, 0, tw, 0, [[0, shade(c.trunk, 0.4)], [0.5 + lx * 0.3, tint(c.trunk, 0.12)], [1, shade(c.trunk, 0.45)]]); ctx.fill();
    // bark texture + moss
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; for (let i = 0; i < 18; i++) { const xx = (r() - 0.5) * tw; ctx.beginPath(); ctx.moveTo(xx, 0); ctx.quadraticCurveTo(xx + (r() - 0.5) * 10, -h * 0.35, xx * 0.5 + top[0], top[1]); ctx.stroke(); }
    ctx.fillStyle = c.moss || 'rgba(90,120,50,0.5)'; for (let i = 0; i < 26; i++) { ellipse(ctx, (r() - 0.6) * tw * 1.2, -r() * h * 0.7, 6 + r() * 16, 4 + r() * 10); ctx.fill(); }
    ctx.restore();
    // limbs
    const limbs = []; for (let i = 0; i < 3; i++) { const yy = top[1] + h * (0.02 + i * 0.07), a = (i % 2 ? 1 : -1) * (0.6 + r() * 0.5), L_ = h * (0.16 + r() * 0.1); limbs.push([top[0] * (1 - i * 0.2), yy, top[0] + Math.sin(a) * L_, yy - Math.cos(a) * L_ * 0.6]); }
    ctx.strokeStyle = c.trunk; ctx.lineCap = 'round'; limbs.forEach(([ax, ay, bx, by]) => { ctx.lineWidth = tw * 0.35; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + bx) / 2, ay - 30, bx, by); ctx.stroke(); });
    // epiphytes (bird's-nest ferns) in forks
    limbs.forEach(([ax, ay], i) => { if (i === 1) return; ctx.fillStyle = c.epi || '#4a6a2a'; for (let k = 0; k < 8; k++) { ctx.save(); ctx.translate(ax, ay); ctx.rotate(-Math.PI / 2 + (k - 3.5) * 0.35 + sw * 4); ctx.beginPath(); ctx.ellipse(0, -h * 0.03, h * 0.008, h * 0.03, 0, 0, TAU); ctx.fill(); ctx.restore(); } });
    // crowns
    limbs.forEach(([, , bx, by], i) => crown(ctx, bx, by, h * (0.3 + r() * 0.12), h * 0.2, seed * 10 + i, c, lx, sw * 10));
    crown(ctx, top[0], top[1] - h * 0.1, h * 0.42, h * 0.26, seed * 10 + 7, c, lx, sw * 10);
    // hanging vines / moss strands
    if (o.vines !== false) { ctx.strokeStyle = c.vine || 'rgba(60,80,40,0.8)'; ctx.lineWidth = 2.5; limbs.forEach(([ax, ay, bx, by], i) => { for (let k = 0; k < 4; k++) { const u = 0.3 + k * 0.18, vx = lerp(ax, bx, u), vy = lerp(ay, by, u), L_ = h * (0.12 + r() * 0.25), s2 = Math.sin(t * 0.9 + k + i) * 10 + (o.wind || 0) * 30; ctx.beginPath(); ctx.moveTo(vx, vy); ctx.quadraticCurveTo(vx + s2 * 0.5, vy + L_ * 0.5, vx + s2, vy + L_); ctx.stroke(); } }); }
    ctx.restore();
}
// tree fern: slender dark trunk, a crown of arching fronds (very characteristic of the highlands)
function treeFern(ctx, x, y, h, seed, c, t, o = {}) {
    const r = rngFrom(seed), sw = Math.sin(t * 0.7 + seed) * 0.03 + (o.wind || 0) * 0.05;
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = c.trunk; ctx.lineCap = 'round'; ctx.lineWidth = h * 0.045; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(h * 0.03, -h * 0.5, h * sw * 2, -h); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; for (let i = 0; i < 16; i++) { const yy = -i * h / 16; ctx.beginPath(); ctx.moveTo(-h * 0.02, yy); ctx.lineTo(h * 0.02, yy - 6); ctx.stroke(); }
    ctx.translate(h * sw * 2, -h);
    for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (i - 6.5) * 0.36 + sw * 2 + (r() - 0.5) * 0.15, len = h * (0.42 + r() * 0.2); frond(ctx, 0, 0, a, len, i % 3 === 0 ? c.lite : c.leaf, r, 0.55 + r() * 0.35); }
    ctx.restore();
}
function frond(ctx, x, y, a, len, fillc, r, droop = 0.6) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = fillc; ctx.strokeStyle = fillc; ctx.lineWidth = 2.5;
    const pt = u => [u * len, u * u * len * droop * 0.9];
    ctx.beginPath(); for (let k = 0; k <= 12; k++) { const p = pt(k / 12); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
    for (let k = 1; k < 22; k++) { const u = k / 22, p = pt(u), w = len * 0.13 * Math.sin(Math.PI * Math.min(1, u * 1.15)), ang = Math.atan2(2 * u * len * droop * 0.9, len);
        for (const s_ of [-1, 1]) { ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang + s_ * 1.15); ctx.beginPath(); ctx.ellipse(w * 0.5, 0, w * 0.55, Math.max(1.5, w * 0.15), 0, 0, TAU); ctx.fill(); ctx.restore(); } }
    ctx.restore();
}
// pandanus: stilt roots, trunk, tufts of long strap leaves
function pandanus2(ctx, x, y, h, seed, c, t, o = {}) {
    const r = rngFrom(seed), sw = Math.sin(t * 0.8 + seed) * 0.03 + (o.wind || 0) * 0.05;
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = c.trunk; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { ctx.lineWidth = h * 0.012; ctx.beginPath(); ctx.moveTo((i - 2.5) * h * 0.035, 0); ctx.quadraticCurveTo((i - 2.5) * h * 0.02, -h * 0.07, 0, -h * 0.16); ctx.stroke(); }
    ctx.lineWidth = h * 0.03; ctx.beginPath(); ctx.moveTo(0, -h * 0.14); ctx.quadraticCurveTo(h * 0.04, -h * 0.55, h * sw * 2, -h); ctx.stroke();
    const tufts = o.tufts || [[h * sw * 2, -h, 1]];
    tufts.forEach(([tx, ty, k]) => { for (let i = 0; i < 24; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 3.4 + sw * 3, len = h * (0.2 + r() * 0.16) * k, droop = 0.5 + r() * 0.7;
        ctx.save(); ctx.translate(tx, ty); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = r() < 0.3 ? c.lite : c.leaf; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -len * 0.25 * (1 - droop), len, len * 0.38 * droop); ctx.quadraticCurveTo(len * 0.5, -len * 0.25 * (1 - droop) + 8, 0, 7); ctx.fill(); ctx.restore(); } });
    ctx.restore();
}
// casuarina: tall, feathery, wind-combed (planted around highland villages)
function casuarina2(ctx, x, y, h, seed, c, t, o = {}) {
    const r = rngFrom(seed), sw = Math.sin(t * 0.6 + seed) * 0.02 + (o.wind || 0) * 0.04;
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = c.trunk; ctx.lineCap = 'round'; ctx.lineWidth = h * 0.018;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(h * 0.02, -h * 0.5, h * sw * 3, -h); ctx.stroke();
    for (let i = 0; i < 9; i++) { const yy = -h * (0.32 + i * 0.075), w = h * (0.2 - i * 0.012) * (0.8 + r() * 0.4);
        ctx.fillStyle = i % 2 ? c.leaf : c.lite; ctx.globalAlpha = 0.9;
        for (let k = 0; k < 16; k++) { const xx = h * sw * 3 * (i / 9) + (r() - 0.5) * w * 1.6, yy2 = yy + (r() - 0.5) * h * 0.05; ctx.beginPath(); ctx.ellipse(xx, yy2, w * 0.25, h * 0.03, sw * 4 + (r() - 0.5) * 0.4, 0, TAU); ctx.fill(); }
    }
    ctx.globalAlpha = 1; ctx.restore();
}
// wild banana with torn leaves
function banana2(ctx, x, y, h, seed, c, t, o = {}) {
    const r = rngFrom(seed), sw = Math.sin(t * 0.9 + seed) * 0.05 + (o.wind || 0) * 0.08;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = lg(ctx, -h * 0.04, 0, h * 0.04, 0, [[0, shade(c.stem || c.leaf, 0.4)], [1, c.stem || c.leaf]]); ctx.beginPath(); ctx.moveTo(-h * 0.04, 0); ctx.lineTo(-h * 0.025, -h * 0.5); ctx.lineTo(h * 0.025, -h * 0.5); ctx.lineTo(h * 0.04, 0); ctx.closePath(); ctx.fill();
    ctx.translate(0, -h * 0.48);
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.42 + sw * (1 + i * 0.1) + (r() - 0.5) * 0.2; bananaLeaf2(ctx, 0, 0, a, h * (0.5 + r() * 0.2), i % 2 ? c.leaf : c.lite, r, c.rib || 'rgba(230,240,190,0.4)', 3 + Math.floor(r() * 4), t, i); }
    ctx.restore();
}
function bananaLeaf2(ctx, x, y, a, len, fillc, r, rib, tears, t = 0, i = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    const droop = 0.25 + 0.15 * Math.sin(i * 2.1), w = len * 0.17;
    const cy = u => u * u * len * droop;
    ctx.fillStyle = fillc; ctx.beginPath(); ctx.moveTo(0, 0);
    for (let k = 0; k <= 16; k++) { const u = k / 16; ctx.lineTo(u * len, cy(u) - w * Math.sin(Math.PI * Math.min(1, u * 1.08))); }
    for (let k = 16; k >= 0; k--) { const u = k / 16; ctx.lineTo(u * len, cy(u) + w * 0.9 * Math.sin(Math.PI * Math.min(1, u * 1.08))); }
    ctx.closePath(); ctx.fill();
    // tears: gaps cut toward the midrib
    ctx.strokeStyle = 'rgba(0,0,0,0.32)'; ctx.lineWidth = Math.max(1.5, len * 0.006); for (let k = 0; k < tears; k++) { const u = 0.25 + r() * 0.65, s_ = r() < 0.5 ? -1 : 1; ctx.beginPath(); ctx.moveTo(u * len + 3, cy(u) + s_ * w * 0.18); ctx.lineTo(u * len + 10, cy(u) + s_ * w * 0.95); ctx.stroke(); }
    ctx.strokeStyle = rib; ctx.lineWidth = Math.max(1.5, len * 0.012); ctx.beginPath(); for (let k = 0; k <= 12; k++) { const u = k / 12; k ? ctx.lineTo(u * len, cy(u)) : ctx.moveTo(0, 0); } ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1.2; for (let k = 1; k < 14; k++) { const u = k / 14; ctx.beginPath(); ctx.moveTo(u * len, cy(u)); ctx.lineTo(u * len + w * 0.3, cy(u) - w * 0.9); ctx.stroke(); }
    ctx.restore();
}
// red / green cordyline (tanket): planted around houses and gardens, bright in the light
function cordyline(ctx, x, y, h, seed, c, t, o = {}) {
    const r = rngFrom(seed), sw = Math.sin(t * 1.1 + seed) * 0.04 + (o.wind || 0) * 0.06;
    ctx.save(); ctx.translate(x, y);
    const stems = o.stems || 3;
    for (let s_ = 0; s_ < stems; s_++) { const sx = (s_ - (stems - 1) / 2) * h * 0.08, sh = h * (0.7 + r() * 0.3);
        ctx.strokeStyle = '#4a3828'; ctx.lineWidth = h * 0.015; ctx.beginPath(); ctx.moveTo(sx, 0); ctx.quadraticCurveTo(sx + h * 0.02, -sh * 0.5, sx + sw * sh, -sh); ctx.stroke();
        for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (i - 5.5) * 0.3 + sw * 2, len = h * (0.22 + r() * 0.1); ctx.save(); ctx.translate(sx + sw * sh, -sh); ctx.rotate(a + Math.PI / 2);
            ctx.fillStyle = r() < 0.5 ? (c.red || '#8a1a2a') : (c.red2 || '#b02a3a'); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -len * 0.14, len, len * 0.12); ctx.quadraticCurveTo(len * 0.5, len * 0.12, 0, 0); ctx.fill();
            ctx.strokeStyle = 'rgba(255,180,180,0.25)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * 0.9, len * 0.08); ctx.stroke(); ctx.restore(); } }
    ctx.restore();
}
function bamboo(ctx, x, y, h, seed, c, t, o = {}) {
    const r = rngFrom(seed), n = o.n || 7;
    ctx.save(); ctx.translate(x, y);
    for (let i = 0; i < n; i++) { const bx = (i - n / 2) * h * 0.03, lean = (i - n / 2) * 0.05 + Math.sin(t * 0.6 + i + seed) * 0.02 + (o.wind || 0) * 0.04, hh = h * (0.75 + r() * 0.3);
        const tx = bx + Math.sin(lean) * hh, ty = -Math.cos(lean) * hh;
        ctx.strokeStyle = i % 2 ? c.leaf : c.lite; ctx.lineWidth = h * 0.012; ctx.beginPath(); ctx.moveTo(bx, 0); ctx.quadraticCurveTo(bx + (tx - bx) * 0.4, ty * 0.5, tx, ty); ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; for (let k = 1; k < 9; k++) { const u = k / 9, px = lerp(bx, tx, u), py = ty * u; ctx.beginPath(); ctx.moveTo(px - 6, py); ctx.lineTo(px + 6, py); ctx.stroke(); }
        ctx.fillStyle = c.leaf; for (let k = 0; k < 10; k++) { const u = 0.45 + r() * 0.55; ctx.save(); ctx.translate(lerp(bx, tx, u), ty * u); ctx.rotate(lean + (r() < 0.5 ? -1 : 1) * (0.8 + r() * 0.6)); ctx.beginPath(); ctx.ellipse(h * 0.04, 0, h * 0.045, h * 0.008, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
    ctx.restore();
}
// kunai grass tuft (tall, blade-like)
function kunai(ctx, x, y, h, seed, c, t, n = 16, wind = 0) {
    const r = rngFrom(seed); ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const a = (r() - 0.5) * 0.9 + Math.sin(t * 1.4 + i * 0.7 + seed) * 0.07 + wind, hh = h * (0.5 + r() * 0.6); ctx.strokeStyle = r() < 0.5 ? c.leaf : c.lite; ctx.lineWidth = 2 + r() * 2.5;
        ctx.beginPath(); ctx.moveTo((r() - 0.5) * 14, 0); ctx.quadraticCurveTo(Math.sin(a) * hh * 0.4, -hh * 0.6, Math.sin(a) * hh * 1.1, -hh * Math.cos(a)); ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- foreground framing (huge leaves at the screen edges)
// taro / elephant-ear leaf: heart shape, veins, a glossy highlight
function taroLeaf(ctx, x, y, s, a, c, t, seed = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.sin(t * 0.8 + seed) * 0.03); ctx.scale(s, s);
    const path = () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-120, -40, -170, -260, -40, -420); ctx.quadraticCurveTo(0, -470, 40, -420); ctx.bezierCurveTo(170, -260, 120, -40, 0, 0); ctx.closePath(); };
    path(); ctx.fillStyle = lg(ctx, -150, 0, 150, 0, [[0, c.dark], [0.55, c.mid], [1, c.dark]]); ctx.fill();
    ctx.save(); path(); ctx.clip();
    ctx.strokeStyle = c.vein || 'rgba(220,240,180,0.25)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, -440); ctx.stroke();
    ctx.lineWidth = 2.5; for (let k = 1; k < 8; k++) { const yy = -k * 55; for (const s_ of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, yy); ctx.quadraticCurveTo(s_ * 60, yy - 20, s_ * 150, yy - 70 + k * 4); ctx.stroke(); } }
    ctx.fillStyle = rg(ctx, 40, -260, 4, 160, [[0, col(c.lite || '#d8f0b0', 0.25)], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-200, -480, 400, 500);
    ctx.restore(); ctx.restore();
}
// screen-space framing: dark, out-of-focus leaves and vines at the frame edges (drawn soft)
function fgFrame(ctx, t, o = {}) {
    const c = o.c || { dark: '#06100a', mid: '#0e2014', lite: '#2a4a24', vein: 'rgba(150,200,120,0.12)' }, k = o.blur ?? 3, w = o.wind ?? 0;
    soft(ctx, 'fg' + (o.key || ''), k, (x) => {
        x.save();
        (o.left ?? true) && (taroLeaf(x, -60 + (o.dx || 0), H + 60, 1.7 * (o.s || 1), 0.35, c, t, 1), bananaLeaf2(x, -40, (o.ly ?? 300), 0.25 + w * 0.2 + Math.sin(t * 0.7) * 0.04, 640 * (o.s || 1), c.mid, rngFrom(3), 'rgba(150,200,120,0.15)', 4, t, 1));
        (o.right ?? true) && (taroLeaf(x, W + 70 - (o.dx || 0), H + 20, 1.5 * (o.s || 1), -0.5, c, t, 2), frond(x, W + 20, (o.ry ?? 120), Math.PI - 0.5 + Math.sin(t * 0.6) * 0.05, 520 * (o.s || 1), c.mid, rngFrom(5), 0.7));
        if (o.vines) vines(x, t, o.vineX || [120, 300, 860, 990], -40, o.vineL || [420, 760, 560, 380], c.mid, w);
        x.restore();
    }, o.alpha ?? 1);
}
// hanging vines with small leaves; sway (flute phrases make them swing a little more)
function vines(ctx, t, xs, y0, lens, c, wind = 0) {
    xs.forEach((vx, i) => { const L_ = lens[i % lens.length], r = rngFrom(i * 17 + 3), sw = Math.sin(t * 0.8 + i * 1.7) * 18 + wind * 40;
        ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(vx, y0); ctx.quadraticCurveTo(vx + sw * 0.4, y0 + L_ * 0.5, vx + sw, y0 + L_); ctx.stroke();
        ctx.fillStyle = c; for (let k = 0; k < 14; k++) { const u = k / 14, px = vx + sw * u * u, py = y0 + L_ * u; ctx.save(); ctx.translate(px, py); ctx.rotate((k % 2 ? 1 : -1) * 0.9 + sw * 0.01); ctx.beginPath(); ctx.ellipse(12, 0, 13, 5, 0, 0, TAU); ctx.fill(); ctx.restore(); } });
}
// ---------------------------------------------------------------- light & air
// light shafts through the canopy (screen space); breathe slowly, brighten with the flute
function shafts(ctx, t, o = {}) {
    const n = o.n ?? 6, x0 = o.x ?? 700, y0 = o.y ?? -100, ang = o.ang ?? 0.35, len = o.len ?? 2400, a = o.a ?? 0.12, c = o.c || '#fff0c8', r = rngFrom(o.seed ?? 4);
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < n; i++) { const off = (i - n / 2) * (o.gap ?? 160) + r() * 80, w = (o.w ?? 60) * (0.5 + r()), aa = a * (0.5 + 0.5 * Math.sin(t * (0.3 + r() * 0.4) + i * 2)) * (o.k ?? 1);
        const sx = x0 + off, ex = sx + Math.sin(ang) * len, ey = y0 + Math.cos(ang) * len;
        const g = ctx.createLinearGradient(sx, y0, ex, ey); g.addColorStop(0, col(c, aa)); g.addColorStop(0.6, col(c, aa * 0.5)); g.addColorStop(1, col(c, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx - w * 0.3, y0); ctx.lineTo(sx + w * 0.3, y0); ctx.lineTo(ex + w, ey); ctx.lineTo(ex - w, ey); ctx.closePath(); ctx.fill(); }
    ctx.restore();
}
// dust / pollen / spores drifting in the light
function spores(ctx, t, o = {}) {
    const n = o.n ?? 70, r = rngFrom(o.seed ?? 11), reg = o.region || [0, 0, W, H], c = o.c || '255,240,200', a = o.a ?? 0.6;
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < n; i++) { const sp = 6 + r() * 16, px = reg[0] + ((r() * reg[2] + Math.sin(t * 0.4 + i) * 30 + t * sp * 0.6) % reg[2]), py = reg[1] + (((r() * reg[3] - t * sp) % reg[3]) + reg[3]) % reg[3];
        const s = 1 + r() * 2.6, k = a * (0.3 + 0.7 * r()) * (0.5 + 0.5 * Math.sin(t * 2 + i)); glow(ctx, px, py, s * 5, '#fff0c8', k * 0.4, 'screen'); ctx.fillStyle = `rgba(${c},${k})`; ellipse(ctx, px, py, s, s); ctx.fill(); }
    ctx.restore();
}
// fireflies: blink in slow clusters
function fireflies(ctx, t, o = {}) {
    const n = o.n ?? 40, r = rngFrom(o.seed ?? 21), reg = o.region || [0, 600, W, 1200];
    for (let i = 0; i < n; i++) { const px = reg[0] + r() * reg[2] + Math.sin(t * 0.5 + i * 2) * 40, py = reg[1] + r() * reg[3] + Math.cos(t * 0.4 + i) * 30, ph = (t * (0.4 + r() * 0.3) + r()) % 1, k = ph < 0.2 ? Math.sin(ph / 0.2 * Math.PI) : 0;
        if (k <= 0.01) continue; glow(ctx, px, py, 26, '#c8ff70', k * (o.a ?? 0.8), 'screen'); ctx.fillStyle = `rgba(240,255,200,${k})`; ellipse(ctx, px, py, 2.4, 2.4); ctx.fill(); }
}
// gnats dancing in a light shaft
function gnats(ctx, t, x, y, o = {}) {
    const n = o.n ?? 26, r = rngFrom(o.seed ?? 7); ctx.fillStyle = o.c || 'rgba(255,240,210,0.7)';
    for (let i = 0; i < n; i++) { const ph = r() * TAU, sp = 2 + r() * 4, px = x + Math.sin(t * sp + ph) * (30 + r() * 60) + Math.sin(t * 0.7 + i) * 20, py = y + Math.cos(t * sp * 1.3 + ph) * (20 + r() * 40); ellipse(ctx, px, py, 1.6, 1.6); ctx.fill(); }
}
// birdwing butterfly (black / green-gold), flapping along a path
function butterfly(ctx, x, y, s, t, seed = 1, c = ['#0a0a0a', '#3ab870', '#e8c040']) {
    const f = Math.abs(Math.sin(t * 9 + seed)), w = 0.25 + 0.75 * f;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 2 + seed) * 0.2);
    for (const sd of [-1, 1]) { ctx.save(); ctx.scale(sd * w, 1);
        ctx.fillStyle = c[0]; ctx.beginPath(); ctx.moveTo(0, -4); ctx.bezierCurveTo(30, -40, 70, -34, 66, -6); ctx.bezierCurveTo(60, 8, 20, 6, 0, 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(0, 2); ctx.bezierCurveTo(30, 6, 44, 30, 30, 40); ctx.bezierCurveTo(14, 40, 4, 20, 0, 6); ctx.fill();
        ctx.fillStyle = c[1]; ctx.beginPath(); ctx.moveTo(8, -6); ctx.bezierCurveTo(28, -30, 56, -28, 56, -10); ctx.bezierCurveTo(40, -2, 20, -2, 8, -6); ctx.fill();
        ctx.fillStyle = c[2]; ellipse(ctx, 26, 20, 7, 8); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = '#1a1208'; ellipse(ctx, 0, 6, 3.5, 18); ctx.fill();
    ctx.restore();
}
// a bird of paradise in flight (long tail plumes) — distant, a silhouette with a flash of colour
function birdOfParadise(ctx, x, y, s, t, c = '#1a1410', plume = '#e8a040') {
    const f = Math.sin(t * 7), ws = 0.4 + 0.6 * Math.abs(f);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = plume; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (let k = 0; k < 7; k++) { ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.moveTo(-10, 4); ctx.bezierCurveTo(-60, 10 + k * 3, -110, 30 + k * 6 + f * 8, -170 - k * 6, 20 + k * 10 + f * 12); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.fillStyle = c; ellipse(ctx, 0, 0, 26, 12); ctx.fill(); ellipse(ctx, 24, -6, 10, 9); ctx.fill();
    ctx.beginPath(); ctx.moveTo(32, -6); ctx.lineTo(46, -2); ctx.lineTo(32, -1); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-6, -4); ctx.quadraticCurveTo(-10, -60 * ws * Math.sign(f || 1), 30, -70 * ws * Math.sign(f || 1)); ctx.quadraticCurveTo(14, -20, 12, -2); ctx.fill();
    ctx.restore();
}
function rain(ctx, t, a = 0.5, o = {}) {
    if (a <= 0.01) return; const r = rngFrom(o.seed ?? 3), n = o.n ?? 220;
    ctx.save(); ctx.strokeStyle = `rgba(210,225,235,${0.35 * a})`; ctx.lineWidth = 1.6;
    for (let i = 0; i < n; i++) { const sp = 1800 + r() * 900, x = (r() * (W + 300) + t * 120) % (W + 300) - 150, y = ((r() * H + t * sp) % (H + 200)) - 100, l = 30 + r() * 40; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - l * 0.12, y + l); ctx.stroke(); }
    ctx.restore();
}
// a palette for the forest at a given depth and time of day
function fpal(tod, d = 0, o = {}) {
    const T = TOD[tod] || TOD.day, base = mix(mix('#1e3a1e', T.far, d * 0.85), T.haze, d * 0.3), dk = o.dark ?? 0;
    const night = tod === 'night';
    return { dark: col(mix(base, '#000', 0.45 + dk)), mid: col(mix(base, '#000', 0.15 + dk)), lite: col(mix(mix(base, night ? '#6a88a8' : '#b8d070', 0.35 - d * 0.2), '#000', dk)), trunk: col(mix(mix('#3a2a1c', T.far, d * 0.8), '#000', dk)),
        leaf: col(mix(base, '#000', 0.1 + dk)), moss: `rgba(${night ? '40,60,60' : '110,140,60'},${0.45 * (1 - d)})`, epi: col(mix(mix('#4a6a2a', T.far, d), '#000', dk)), vine: col(mix(base, '#000', 0.3 + dk)), stem: col(mix(base, '#000', 0.2 + dk)), red: col(mix(mix('#8a1a2a', T.far, d * 0.7), '#000', dk)), red2: col(mix(mix('#c03040', T.far, d * 0.7), '#000', dk)) };
}
