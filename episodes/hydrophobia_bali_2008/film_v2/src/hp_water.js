// ============================================================================
// HYDROPHOBIA — water: drops, splashes, ripples, the glass, rain, puddles.
// Water is the film's instrument: every drop the soundtrack plays is a drop on screen (BM.events.water).
// All pure functions of t.
// ============================================================================
'use strict';
const HP_INK = '#140c0c';
const WATER = { hi: 'rgba(235,248,255,0.95)', mid: 'rgba(150,200,230,0.55)', deep: 'rgba(40,80,120,0.5)', rim: 'rgba(255,255,255,0.8)' };

// a falling drop (teardrop, stretched by speed v), light from the upper left
function hpDrop(ctx, x, y, r, v = 0, a = 1, tintCol = '#bfe4ff') {
    if (a <= 0.01 || r < 0.3) return;
    const st = 1 + clamp(v, 0, 3) * 0.7;
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a;
    ctx.beginPath(); ctx.moveTo(0, -r * 1.6 * st); ctx.bezierCurveTo(r * 0.55, -r * 0.9 * st, r, -r * 0.1, r, r * 0.25);
    ctx.arc(0, r * 0.25, r, 0, Math.PI); ctx.bezierCurveTo(-r, -r * 0.1, -r * 0.55, -r * 0.9 * st, 0, -r * 1.6 * st); ctx.closePath();
    ctx.fillStyle = rg(ctx, -r * 0.3, -r * 0.2, r * 0.1, r * 1.4, [[0, col(tintCol, 0.25)], [0.7, col(tintCol, 0.45)], [1, col(mix(tintCol, '#203040', 0.5), 0.8)]]);
    ctx.fill();
    ctx.strokeStyle = col(mix(tintCol, '#ffffff', 0.5), 0.6); ctx.lineWidth = Math.max(0.8, r * 0.12); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ellipse(ctx, -r * 0.35, -r * 0.05, r * 0.22, r * 0.34, -0.3); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(ctx, r * 0.35, r * 0.6, r * 0.14, r * 0.1); ctx.fill();
    ctx.restore();
}
// expanding ripple rings on a surface seen at an angle (squash = ry/rx), started at te
function hpRipple(ctx, x, y, t, te, R = 120, squash = 0.28, n = 3, a = 0.8, color = '220,240,255', dur = 1.3) {
    const u = (t - te) / dur; if (u < 0 || u > 1) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, squash);
    for (let i = 0; i < n; i++) {
        const ui = u - i * 0.12; if (ui <= 0) continue;
        const r = R * easeOut(ui, 2), al = a * Math.pow(1 - u, 1.6) * (1 - i * 0.25);
        ctx.strokeStyle = `rgba(${color},${al})`; ctx.lineWidth = (3.2 - i * 0.7) / Math.max(0.4, squash) * 0.5 + 1;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        ctx.strokeStyle = `rgba(0,10,20,${al * 0.35})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r + 5, 0, TAU); ctx.stroke();
    }
    ctx.restore();
}
// a crown splash at impact time te (droplets fly out and fall back), size s
function hpSplash(ctx, x, y, t, te, s = 1, seed = 1, o = {}) {
    const u = t - te; if (u < 0 || u > (o.dur ?? 0.7)) return;
    const r = rngFrom(seed * 131 + 7), g = 1800 * s, n = o.n ?? 14;
    ctx.save();
    // crown sheet
    const cu = clamp(u / 0.22), cr = 1 - clamp((u - 0.12) / 0.25);
    if (cr > 0) {
        ctx.fillStyle = `rgba(210,236,255,${0.55 * cr})`; ctx.strokeStyle = `rgba(255,255,255,${0.8 * cr})`; ctx.lineWidth = 2 * s;
        const w = 70 * s * easeOut(cu, 2), h = 60 * s * Math.sin(cu * Math.PI * 0.9);
        ctx.beginPath(); ctx.moveTo(x - w, y);
        for (let k = 0; k <= 8; k++) { const xx = x - w + (2 * w) * k / 8, hh = h * (0.6 + 0.4 * Math.sin(k * 1.9 + seed)); ctx.lineTo(xx, y - hh); }
        ctx.lineTo(x + w, y); ctx.quadraticCurveTo(x, y + 8 * s, x - w, y); ctx.fill(); ctx.stroke();
    }
    for (let i = 0; i < n; i++) {
        const ang = -Math.PI / 2 + (r() - 0.5) * (o.spread ?? 2.4), sp = (260 + r() * 420) * s * (o.power ?? 1), rr = (2 + r() * 5) * s;
        const px = x + Math.cos(ang) * sp * u, py = y + Math.sin(ang) * sp * u + 0.5 * g * u * u;
        if (py > y + 4 && u > 0.08) continue;
        hpDrop(ctx, px, py, rr, 0.5, clamp(1.4 - u * 1.8));
    }
    ctx.restore();
}
// a stream of spilled water leaving a lip (x0,y0) with initial velocity, sampled as a ribbon of beads
function hpSpill(ctx, x0, y0, vx, vy, t, t0, t1, s = 1, seed = 3) {
    const r = rngFrom(seed), g = 2200;
    for (let i = 0; i < 70; i++) {
        const born = t0 + (t1 - t0) * (i / 70) + r() * 0.01, age = t - born; if (age < 0 || age > 0.9) continue;
        const jx = (r() - 0.5) * 120, jy = (r() - 0.5) * 80;
        const px = x0 + (vx + jx) * age, py = y0 + (vy + jy) * age + 0.5 * g * age * age;
        hpDrop(ctx, px, py, (3 + r() * 7) * s, 0.8, clamp(1.2 - age * 1.3));
    }
}
// rain streaks over a region; density k; slant; streaks fall at speed v (px/s), deterministic in t
function hpRain(ctx, t, k, region = [0, 0, W, H], o = {}) {
    if (k <= 0.01) return;
    const r = rngFrom(o.seed ?? 17), n = Math.round((o.n ?? 260) * k), v = o.v ?? 2600, sl = o.slant ?? 0.18;
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
        const len = 40 + r() * 70, x0 = region[0] + r() * (region[2] + 400) - 200, ph = r(), a = (0.12 + r() * 0.3) * (o.a ?? 1);
        const y = region[1] + ((t * v * (0.8 + r() * 0.4) / (region[3] + 200) + ph) % 1) * (region[3] + 200) - 100;
        ctx.strokeStyle = `rgba(${o.col || '200,220,255'},${a})`; ctx.lineWidth = 1 + r() * 1.6;
        ctx.beginPath(); ctx.moveTo(x0 + sl * y, y); ctx.lineTo(x0 + sl * (y + len), y + len); ctx.stroke();
    }
    ctx.restore();
}
// a drinking glass (straight tumbler, slightly tapered). cx, bottom y, height h, top width w. level 0..1;
// tilt (radians) tips the water surface; slosh adds a wave; t for shimmer; light side lx
function hpGlass(ctx, cx, by, w, h, o = {}) {
    const lvl = o.level ?? 0.7, wb = w * 0.82, tilt = o.tilt ?? 0, slosh = o.slosh ?? 0, t = o.t ?? 0, lx = o.lx ?? -1, a = o.a ?? 1;
    ctx.save(); ctx.globalAlpha *= a;
    const L_ = cx - w / 2, R_ = cx + w / 2, Lb = cx - wb / 2, Rb = cx + wb / 2, top = by - h;
    const body = () => { ctx.beginPath(); ctx.moveTo(L_, top); ctx.lineTo(Lb, by - 8); ctx.quadraticCurveTo(cx, by + 6, Rb, by - 8); ctx.lineTo(R_, top); };
    // what is behind: tinted by the glass
    body(); ctx.closePath(); ctx.fillStyle = 'rgba(180,210,230,0.10)'; ctx.fill();
    // water
    const wy = by - h * lvl, wl = lerp(Lb, L_, lvl), wr = lerp(Rb, R_, lvl), dy = Math.tan(tilt) * (wr - wl) / 2;
    ctx.save(); body(); ctx.closePath(); ctx.clip();
    ctx.beginPath(); ctx.moveTo(wl - 4, wy + dy);
    for (let k = 1; k <= 12; k++) { const u = k / 12, xx = lerp(wl - 4, wr + 4, u); ctx.lineTo(xx, wy + lerp(dy, -dy, u) + slosh * 10 * Math.sin(u * Math.PI * 2 + t * 9) + Math.sin(u * 22 + t * 31) * (o.tremble ?? 0) * 3); }
    ctx.lineTo(Rb + 10, by + 10); ctx.lineTo(Lb - 10, by + 10); ctx.closePath();
    ctx.fillStyle = lg(ctx, L_, 0, R_, 0, [[0, 'rgba(70,120,150,0.55)'], [0.35, 'rgba(150,200,225,0.35)'], [0.6, 'rgba(110,170,205,0.4)'], [1, 'rgba(40,80,110,0.6)']]); ctx.fill();
    // caustic bands inside the water
    ctx.globalCompositeOperation = 'screen';
    for (let k = 0; k < 4; k++) { const xx = lerp(Lb, Rb, (k + 0.5) / 4) + Math.sin(t * 2 + k) * 6; ctx.fillStyle = 'rgba(200,240,255,0.10)'; ctx.fillRect(xx - 4, wy, 8, h * lvl); }
    ctx.globalCompositeOperation = 'source-over';
    // the surface (meniscus) seen slightly from above
    ctx.fillStyle = 'rgba(220,240,255,0.35)'; ellipse(ctx, cx, wy, (wr - wl) / 2, 7 + Math.abs(dy) * 0.2, -tilt * 0.9); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.5; ellipse(ctx, cx, wy, (wr - wl) / 2, 7, -tilt * 0.9); ctx.stroke();
    ctx.restore();
    // glass walls: thick edges, specular strips
    ctx.lineJoin = 'round';
    body(); ctx.strokeStyle = 'rgba(230,245,255,0.55)'; ctx.lineWidth = 5; ctx.stroke();
    body(); ctx.strokeStyle = 'rgba(20,30,40,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    const sx = lx < 0 ? 0.22 : 0.78; ctx.beginPath(); ctx.moveTo(lerp(L_, R_, sx), top + h * 0.1); ctx.lineTo(lerp(Lb, Rb, sx), by - h * 0.18); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lerp(L_, R_, sx + 0.1 * Math.sign(0.5 - sx)), top + h * 0.15); ctx.lineTo(lerp(Lb, Rb, sx + 0.1 * Math.sign(0.5 - sx)), by - h * 0.3); ctx.stroke();
    // rim
    ctx.strokeStyle = 'rgba(240,250,255,0.75)'; ctx.lineWidth = 3; ellipse(ctx, cx, top, w / 2, 9); ctx.stroke();
    // thick base
    ctx.fillStyle = 'rgba(200,230,245,0.35)'; ellipse(ctx, cx, by - 6, wb / 2 - 2, 8); ctx.fill();
    ctx.restore();
    return { top, wy, wl, wr, L: L_, R: R_ };
}
// a puddle/floor reflection pool, with ripples from a list of drop times
function hpPuddle(ctx, x, y, rx, ry, t, drops = [], o = {}) {
    ctx.save(); ctx.beginPath(); ellipse(ctx, x, y, rx, ry); ctx.clip();
    ctx.fillStyle = rg(ctx, x, y, rx * 0.1, rx, [[0, o.c0 || 'rgba(60,80,110,0.65)'], [1, o.c1 || 'rgba(20,24,36,0.7)']]); ctx.fillRect(x - rx, y - ry, rx * 2, ry * 2);
    if (o.reflect) o.reflect(ctx);
    for (const d of drops) hpRipple(ctx, d.x ?? x, d.y ?? y, t, d.t, d.R ?? rx * 0.6, ry / rx, 3, 0.8);
    ctx.restore();
    ctx.strokeStyle = 'rgba(200,220,240,0.25)'; ctx.lineWidth = 2; ellipse(ctx, x, y, rx, ry); ctx.stroke();
}
// a drop that falls from (x, y0) and lands at y1 exactly at te (gravity), with splash + ripple after
function hpFallingDrop(ctx, x, y0, y1, t, te, s = 1, o = {}) {
    const fall = Math.sqrt(2 * Math.max(1, y1 - y0) / (o.g ?? 3000));
    const tb = te - fall;
    if (t >= tb - 0.25 && t < tb) {          // the drop swells on the lip before it lets go
        const u = (t - tb + 0.25) / 0.25; hpDrop(ctx, x, y0 + 6 * s * u, (5 + 5 * u) * s, 0, 1);
    } else if (t >= tb && t < te) {
        const u = t - tb, y = y0 + 0.5 * (o.g ?? 3000) * u * u; hpDrop(ctx, x, y, 9 * s, (y - y0) / Math.max(1, y1 - y0) * 1.5, 1);
    } else if (t >= te) {
        if (o.splash !== false) hpSplash(ctx, x, y1, t, te, 0.6 * s, Math.floor(te * 100), { n: 10, power: 0.7 });
        if (o.ripple !== false) hpRipple(ctx, x, y1, t, te, 160 * s, o.squash ?? 0.25, 3, 0.85);
    }
}
// all water events of the soundtrack inside [a, b)
function waterEvents(a, b, kinds) { return evsIn('water', a, b, kinds ? (e => kinds.includes(e.k)) : null); }
