// PTSD · THE ACCIDENT MEMORY — a rainy night road and a car interior.
//   ptCarPOV(ctx, t, o)      driver's point of view through the windshield  (= ptCarRoad + ptCarGlass + ptCarCabin)
//   ptCarFront(ctx, t, o, drawDriver)   reverse angle: from the bonnet through the glass at the driver
//   ptCarPedal(ctx, t, o)    footwell insert: the shoe slamming the brake
//   ptCarShatter(ctx, t, o)  the impact as interrupted perception: a field of tempered glass
//   ptCarLights(o)           lights for bd2Light
// Every frame is a pure function of (t, o). World units = screen px at zoom 1; everything is drawn with ~150 px overscan
// under whatever transform the caller has set (no setTransform to identity except inside ptCarSoft, which honours it).
'use strict';

const PT_CAR = {
    vpx: 540, vpy: 760, f: 900, camH: 1.6,            // road perspective: px = vpx + X*f/z, py = vpy + (camH - Y)*f/z  (metres)
    xC: -1.4, xR: 2.0, xL: -4.8,                        // centre line, right edge line, left edge line (metres from the driver's eye)
    glass: [40, 240, 1050, 1200],
    wheel: { cx: 540, cy: 1760, rx: 500, ry: 470, rim: 62 },
    wipers: [{ px: 150, py: 1232, r0: 150, r1: 610 }, { px: 640, py: 1232, r0: 150, r1: 590 }], wa0: 0.05, wa1: 1.72,
    cache: {},
};
// a canvas that is drawn once and kept (pooled() clears on every call, so it cannot hold static art)
function ptCarCached(key, w, h, fn) { let c = PT_CAR.cache[key]; if (!c) { c = PT_CAR.cache[key] = mkCanvas(w, h); fn(c.getContext('2d'), w, h); } return c; }
// blur by low resolution under the caller's transform: fn draws in world space into a 1/d buffer, which is scaled back up
function ptCarSoft(ctx, key, d, fn, alpha = 1, comp = 'source-over') {
    const cw = ctx.canvas.width, ch = ctx.canvas.height, w = Math.ceil(cw / d), h = Math.ceil(ch / d), c = pooled('ptcar_' + key, w, h), x = c.getContext('2d'), m = ctx.getTransform();
    x.setTransform(m.a / d, m.b / d, m.c / d, m.d / d, m.e / d, m.f / d); fn(x);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = comp; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(c, 0, 0, w, h, 0, 0, w * d, h * d); ctx.restore();
}
function ptCarPj(X, Y, z, vx) { const s = PT_CAR.f / z; return [vx + X * s, PT_CAR.vpy + (PT_CAR.camH - Y) * s, s]; }
function ptCarNum(v, t, d) { return typeof v === 'function' ? v(t) : (v ?? d); }
// stretched glow (an elliptical soft light)
function ptCarGlowE(ctx, x, y, rx, ry, c, a, mode = 'lighter') { if (a <= 0.003) return; ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = clamp(a); ctx.drawImage(glowSprite(c), x - rx, y - ry, rx * 2, ry * 2); ctx.restore(); }
// a headlight / lamp star: core, halo, anamorphic streak and spikes
function ptCarStar(ctx, x, y, r, c, a, o = {}) {
    if (a <= 0.003) return;
    glow(ctx, x, y, r * 5.5, c, 0.32 * a); glow(ctx, x, y, r * 2.4, c, 0.75 * a); glow(ctx, x, y, r * 1.1, '#ffffff', a);
    ptCarGlowE(ctx, x, y, r * (o.streak ?? 9), r * 0.2, c, 0.75 * a); ptCarGlowE(ctx, x, y, r * (o.streak ?? 9) * 0.45, r * 0.34, '#ffffff', 0.7 * a);
    ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter';
    const n = o.spikes ?? 6; for (let i = 0; i < n; i++) { const an = (o.rot ?? 0.32) + i / n * Math.PI, L = r * (i % 2 ? 3.2 : 4.6) * (o.len ?? 1);
        ctx.save(); ctx.rotate(an); ctx.globalAlpha = clamp(0.5 * a); ctx.drawImage(glowSprite(c), -L, -r * 0.09, L * 2, r * 0.18); ctx.restore(); }
    ctx.restore();
}
// the oncoming car: where its headlights are on screen for o.head (0..1) and o.headX (px, 100 px = 1 m of lateral drift)
function ptCarHeadGeo(o = {}) {
    const k = clamp(o.head ?? 0), vx = PT_CAR.vpx + (o.vpx || 0);
    if (k <= 0.001) return { k: 0, x: vx, y: PT_CAR.vpy, s: 0, sep: 0, r: 0, z: 999 };
    const z = Math.exp(k < 0.6 ? lerp(5.6, 2.0, k / 0.6) : lerp(2.0, 0.83, (k - 0.6) / 0.4)), s = PT_CAR.f / z, X = -2.2 + (o.headX || 0) / 100;
    const near = smooth(span(k, 0.8, 1));
    return { k, z, s, x: lerp(vx + X * s, vx + 30, near * 0.75), y: lerp(PT_CAR.vpy + (PT_CAR.camH - 0.72) * s, PT_CAR.vpy - 40, near * 0.8), yg: PT_CAR.vpy + PT_CAR.camH * s, sep: 1.46 * s * lerp(1, 0.82, near), r: Math.max(2.2, 0.13 * s) };
}

// ================================================================================================ the road
function ptCarSky(vx) {
    return ptCarCached('sky', 1500, 1000, (x, w, h) => {
        x.fillStyle = lg(x, 0, 0, 0, h, [[0, '#03060f'], [0.45, '#07101f'], [0.78, '#0e2036'], [0.93, '#17344c'], [1, '#1d4258']]); x.fillRect(0, 0, w, h);
        // low rain clouds: stacked soft masses, the undersides picking up the town's sodium glow near the horizon
        const r = rngFrom(4107);
        for (let i = 0; i < 150; i++) { const cy = 60 + Math.pow(r(), 0.8) * 820, cx = r() * w, rw = 160 + r() * 360, rh = rw * (0.14 + r() * 0.12), u = cy / h;
            ptCarGlowE(x, cx, cy, rw, rh, r() < 0.5 ? '#04070f' : '#0a1424', 0.75, 'source-over');
            ptCarGlowE(x, cx + 20, cy + rh * 0.55, rw * 0.8, rh * 0.5, u > 0.7 ? '#3a4a5a' : '#1c3048', 0.20 + 0.25 * u, 'lighter'); }
        ptCarGlowE(x, 520, 1010, 620, 170, '#c8763a', 0.22); ptCarGlowE(x, 1130, 1000, 420, 110, '#c8763a', 0.14); ptCarGlowE(x, 760, 990, 900, 260, '#2c6c8c', 0.3);
        // slanting rain veils under the clouds
        x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const cx = r() * w, cy = 420 + r() * 400, hh = 180 + r() * 260; x.fillStyle = lg(x, 0, cy, 0, cy + hh, [[0, 'rgba(90,130,170,0)'], [0.5, `rgba(90,130,170,${0.03 + r() * 0.04})`], [1, 'rgba(90,130,170,0)']]);
            x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 90 + r() * 120, cy); x.lineTo(cx + 20 + r() * 60, cy + hh); x.lineTo(cx - 70, cy + hh); x.fill(); }
    });
}
// one roadside tree as a billboard: (x, y) = the foot on screen, s = px per metre
function ptCarTree(ctx, x, y, s, id, side, z, lightK) {
    const r = rngFrom(id * 7919 + 13), hgt = (6 + r() * 4.5) * s, wd = hgt * (0.34 + r() * 0.16), fogk = clamp(z / 210), base = col(mix('#04070c', '#122134', fogk)), poplar = r() < 0.3;
    ctx.fillStyle = base; ctx.beginPath(); ctx.moveTo(x - 0.16 * s, y + 0.3 * s); ctx.lineTo(x - 0.11 * s, y - hgt * 0.5); ctx.lineTo(x + 0.11 * s, y - hgt * 0.5); ctx.lineTo(x + 0.16 * s, y + 0.3 * s); ctx.fill();
    const blobs = []; const nb = poplar ? 7 : 9;
    for (let i = 0; i < nb; i++) { const u = i / (nb - 1), by = y - hgt * (poplar ? 0.22 + 0.74 * u : 0.42 + 0.5 * Math.sin(u * Math.PI) * (0.6 + r() * 0.5)), bx = x + (poplar ? (r() - 0.5) * wd * 0.3 : (u - 0.5) * wd * 1.7 + (r() - 0.5) * wd * 0.3), br = wd * (poplar ? 0.36 * (1 - u * 0.6) + 0.08 : 0.42 + r() * 0.25); blobs.push([bx, by, br]); }
    ctx.beginPath(); for (const [bx, by, br] of blobs) { ctx.moveTo(bx + br, by); ctx.ellipse(bx, by, br, br * (poplar ? 1.5 : 0.92), 0, 0, TAU); } ctx.fill();
    // our headlights catch the road side of the near trees: a graded wash inside the canopy and leaf-cluster edges
    const lk = lightK * clamp(1.15 - z / 60); if (lk > 0.03) { ctx.save(); ctx.clip(); const gx = x - side * wd * 1.2;
        ctx.fillStyle = lg(ctx, gx, 0, x + side * wd * 0.9, 0, [[0, `rgba(52,92,104,${0.62 * lk})`], [0.5, `rgba(30,62,76,${0.3 * lk})`], [1, 'rgba(20,40,56,0)']]); ctx.fillRect(x - wd * 3, y - hgt * 1.3, wd * 6, hgt * 1.4);
        ctx.fillStyle = lg(ctx, 0, y - hgt, 0, y - hgt * 0.3, [[0, 'rgba(2,5,9,0.5)'], [1, 'rgba(2,5,9,0)']]); ctx.fillRect(x - wd * 3, y - hgt * 1.3, wd * 6, hgt * 1.4);
        ctx.lineCap = 'round'; ctx.lineWidth = clamp(0.06 * s, 1, 3.5); ctx.globalAlpha = clamp(1.6 - s / 70);
        for (const [bx, by, br] of blobs) for (let q = 0; q < 3; q++) { const rr = br * (0.92 - q * 0.27), a0 = side < 0 ? -0.5 : Math.PI - 0.9; ctx.strokeStyle = q ? `rgba(3,7,12,${0.5 * lk})` : `rgba(96,150,160,${0.5 * lk})`; ctx.beginPath(); ctx.ellipse(bx + (q ? -side * br * 0.1 : 0), by + q * br * 0.08, rr, rr * 0.9, 0, a0, a0 + 1.4); ctx.stroke(); }
        ctx.restore(); ctx.fillStyle = `rgba(70,110,122,${0.7 * lk})`; ctx.fillRect(x - side * 0.1 * s - 0.03 * s, y - hgt * 0.42, 0.06 * s, hgt * 0.42 + 0.2 * s); }
}
// o: speed (number or fn(t)), dist (metres travelled; overrides speed), vpx, head, headX, beams (0..1 our own headlights), rain (0..1)
function ptCarRoad(ctx, t, o = {}) {
    const C = PT_CAR, vx = C.vpx + (o.vpx || 0), vy = C.vpy, sp = ptCarNum(o.speed, t, 1), d = o.dist ?? t * 26 * sp, beams = o.beams ?? 1, rainK = o.rain ?? 1, hg = ptCarHeadGeo(o);
    const pj = (X, Y, z) => ptCarPj(X, Y, z, vx), yB = 1400, zB = C.camH * C.f / (yB - vy);
    ctx.save();
    // ---- sky, hills, the distant town
    ctx.drawImage(ptCarSky(), -210 + (vx - 540) * 0.25, -230);
    ctx.fillStyle = '#0a1727'; ctx.beginPath(); ctx.moveTo(-200, vy + 4); for (let x = -200; x <= 1280; x += 20) ctx.lineTo(x, vy - 8 - 46 * fbm((x - (vx - 540) * 0.5) * 0.006, 3) - 20 * fbm(x * 0.021, 5)); ctx.lineTo(1280, vy + 4); ctx.fill();
    ctx.fillStyle = '#060e19'; ctx.beginPath(); ctx.moveTo(-200, vy + 4); for (let x = -200; x <= 1280; x += 14) ctx.lineTo(x, vy - 3 - 24 * fbm((x - (vx - 540) * 0.8) * 0.011, 9) - 7 * fbm(x * 0.06, 11)); ctx.lineTo(1280, vy + 4); ctx.fill();
    { const r = rngFrom(771); for (let i = 0; i < 64; i++) { const cl = r() < 0.6 ? 0 : 1, x = (cl ? 800 + r() * 420 : 120 + r() * 330) + (vx - 540) * 0.8, y = vy - 6 - r() * 30 * (0.3 + r()), warm = r() < 0.72, tw = 0.75 + 0.25 * Math.sin(t * (1.5 + r() * 3) + i), a = (0.35 + r() * 0.6) * tw, c = warm ? '#ffb060' : '#bfe4ff';
        glow(ctx, x, y, 5 + r() * 7, c, a); ctx.fillStyle = col(warm ? '#ffd9a0' : '#e6f6ff', a); ctx.fillRect(x - 1, y - 1, 2, 2); } }
    // ---- the ground: verges, wet asphalt
    ctx.fillStyle = lg(ctx, 0, vy, 0, yB, [[0, '#0b1a28'], [0.12, '#07111c'], [1, '#03070d']]); ctx.fillRect(-200, vy, 1480, yB - vy + 60);
    const roadPoly = () => { ctx.beginPath(); const a = pj(C.xL - 0.5, 0, zB), b = pj(C.xR + 0.55, 0, zB); ctx.moveTo(vx - 2, vy); ctx.lineTo(vx + 2, vy); ctx.lineTo(b[0], b[1]); ctx.lineTo(a[0], a[1]); ctx.closePath(); };
    roadPoly(); ctx.fillStyle = lg(ctx, 0, vy, 0, yB, [[0, '#1a3348'], [0.05, '#102233'], [0.22, '#0a1522'], [1, '#060c15']]); ctx.fill();
    ctx.save(); roadPoly(); ctx.clip();
    // sky sheen on the wet surface far away, then the pool of our own headlights
    ptCarGlowE(ctx, vx, vy + 6, 520, 46, '#3f7896', 0.55);
    if (beams > 0) { ptCarGlowE(ctx, vx + 40, vy + 215, 640, 230, '#7fb0d4', 0.42 * beams); ptCarGlowE(ctx, vx - 60, vy + 150, 300, 120, '#b8dcf4', 0.26 * beams); ptCarGlowE(ctx, vx + 170, vy + 170, 330, 130, '#b8dcf4', 0.30 * beams); }
    // asphalt grain and rain-water streaks streaming toward the camera
    { const P = 2.2, i0 = Math.floor(d / P); for (let n = 0; n < 150; n++) { const id = i0 + n, z = id * P - d + hash(id * 3.1) * P; if (z < zB * 0.9 || z > 150) continue; const X = C.xL + hash(id * 1.7 + 4) * (C.xR - C.xL), p = pj(X, 0, z), len = (0.15 + hash(id * 9.3) * 0.5) * p[2], lit = clamp(1.25 - z / 62) * beams * clamp(z / 9);
        ctx.fillStyle = hash(id * 5.3) < 0.5 ? `rgba(160,205,235,${0.05 + 0.2 * lit})` : `rgba(0,3,8,${0.15 + 0.3 * lit})`; ctx.fillRect(p[0] - len / 2, p[1], len, Math.max(1, 0.035 * p[2])); } }
    // tyre tracks: two darker, glossier bands in our lane and two in the other
    for (const X of [-0.75, 0.85, -3.7, -2.2]) { const a = pj(X - 0.28, 0, zB), b = pj(X + 0.28, 0, zB); ctx.fillStyle = lg(ctx, 0, vy, 0, yB, [[0, 'rgba(0,4,10,0)'], [0.15, 'rgba(0,4,10,0.14)'], [1, 'rgba(0,4,10,0.2)']]); ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(b[0], b[1]); ctx.lineTo(a[0], a[1]); ctx.fill();
        const c = pj(X + 0.2, 0, zB), e = pj(X + 0.27, 0, zB); ctx.fillStyle = lg(ctx, 0, vy, 0, yB, [[0, 'rgba(150,200,230,0)'], [0.2, `rgba(150,200,230,${0.07 * beams})`], [1, 'rgba(150,200,230,0.03)']]); ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(e[0], e[1]); ctx.lineTo(c[0], c[1]); ctx.fill(); }
    // puddles: mirrors of the sky with a lit rim
    { const P = 17, i0 = Math.floor(d / P); for (let n = 7; n >= 0; n--) { const id = i0 + n, z = id * P - d + hash(id * 2.9) * 9; if (z < zB * 0.8) continue; const X = hash(id * 7.7) < 0.5 ? C.xR - 0.5 - hash(id) * 0.6 : C.xL + 0.4 + hash(id * 3.3) * 3.6, p = pj(X, 0, z), rw = (0.3 + hash(id * 1.3) * 0.45) * p[2], rh = Math.max(1.2, rw * C.camH / z * 0.9), lit = clamp(1.2 - z / 55) * beams;
        ctx.fillStyle = `rgba(2,5,10,0.55)`; ellipse(ctx, p[0], p[1], rw, rh); ctx.fill(); ctx.fillStyle = lg(ctx, 0, p[1] - rh, 0, p[1] + rh, [[0, `rgba(120,180,220,${0.30 + 0.25 * lit})`], [0.5, 'rgba(40,80,120,0.12)'], [1, 'rgba(10,20,40,0)']]); ellipse(ctx, p[0], p[1], rw * 0.96, rh * 0.9); ctx.fill();
        ctx.strokeStyle = `rgba(200,235,255,${0.2 + 0.55 * lit})`; ctx.lineWidth = clamp(rh * 0.08, 1, 3); ctx.beginPath(); ctx.ellipse(p[0], p[1], rw, rh, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        // rain rings
        for (let q = 0; q < 3; q++) { const ph = (t * 1.7 + hash(id + q * 5.1)) % 1, rx = p[0] + (hash(id * 3 + q + Math.floor(t * 1.7 + hash(id + q * 5.1))) - 0.5) * rw * 1.3; ctx.strokeStyle = `rgba(200,235,255,${0.5 * (1 - ph) * (0.3 + lit)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(rx, p[1], rw * 0.22 * ph + 1, rh * 0.22 * ph + 0.5, 0, 0, TAU); ctx.stroke(); } } }
    ctx.restore();
    // lane paint: solid edge lines, centre dashes streaming
    const paint = lg(ctx, 0, vy, 0, yB, [[0, 'rgba(150,185,210,0.25)'], [0.05, `rgba(190,220,240,${0.45 + 0.35 * beams})`], [0.5, `rgba(226,240,250,${0.55 + 0.4 * beams})`], [1, 'rgba(160,190,215,0.55)']]);
    for (const X of [C.xL, C.xR]) { const a = pj(X - 0.07, 0, zB), b = pj(X + 0.07, 0, zB); ctx.fillStyle = paint; ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(b[0], b[1]); ctx.lineTo(a[0], a[1]); ctx.fill(); }
    { const P = 12, i0 = Math.floor(d / P); for (let n = 26; n >= 0; n--) { const id = i0 + n, z1 = id * P - d, z0 = z1 + 4; if (z0 < zB * 0.85) continue; const zz = Math.max(z1, zB * 0.85), a = pj(C.xC - 0.075, 0, zz), b = pj(C.xC + 0.075, 0, zz), c = pj(C.xC + 0.075, 0, z0), e = pj(C.xC - 0.075, 0, z0);
        ctx.fillStyle = `rgba(226,240,250,${clamp(0.28 + (0.7 * beams) * clamp(1.3 - zz / 85))})`; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1] - 0.6); ctx.lineTo(e[0], e[1] - 0.6); ctx.fill(); } }
    // ---- roadside: hedges as continuous masses, then posts / rail / lamps / trees from far to near
    for (const side of [-1, 1]) { const Xh = side < 0 ? C.xL - 1.7 : C.xR + 2.3, P = 3, i0 = Math.floor(d / P), top = [], bot = [];
        for (let n = 80; n >= -1; n--) { const id = i0 + n, z = Math.max(zB * 0.5, id * P - d), hh = 1.5 + 1.5 * hash(id * 1.9 + side) + 0.8 * hash(id * 0.37 + side * 3), a = pj(Xh + side * 0.5 * hash(id * 4.1), hh, z), b = pj(Xh, 0, z); top.push(a); bot.push(b); }
        ctx.fillStyle = lg(ctx, 0, vy - 20, 0, yB, [[0, '#0c1a2a'], [0.15, '#060d16'], [1, '#020409']]); ctx.beginPath(); ctx.moveTo(vx + side * 30, vy + 2); top.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(side < 0 ? -260 : 1340, yB + 300); for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]); ctx.closePath(); ctx.fill();
        // the lit face of the near hedge: leaf highlights along its foot
        ctx.fillStyle = lg(ctx, 0, vy, 0, yB, [[0, 'rgba(60,100,110,0)'], [0.3, `rgba(60,100,110,${0.22 * beams})`], [1, 'rgba(60,100,110,0)']]); ctx.beginPath(); ctx.moveTo(vx + side * 30, vy + 2);
        top.forEach((p, i) => ctx.lineTo(lerp(p[0], bot[i][0], 0.55), lerp(p[1], bot[i][1], 0.55))); for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]); ctx.fill();
        // wet grass verge between paint and hedge
        const g0 = pj(side < 0 ? C.xL - 0.5 : C.xR + 0.55, 0, zB), g1 = pj(Xh, 0, zB); ctx.fillStyle = lg(ctx, 0, vy, 0, yB, [[0, '#0d1c26'], [0.3, col(mix('#0a161c', '#1c3136', 0.6 * beams))], [1, '#060d10']]); ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(g0[0], g0[1]); ctx.lineTo(g1[0], g1[1]); ctx.fill(); }
    const objs = [];
    { const P = 8.5, i0 = Math.floor(d / P); for (let n = 0; n < 34; n++) for (const side of [-1, 1]) { const id = (i0 + n) * 2 + (side > 0 ? 1 : 0), z = (i0 + n) * P - d + hash(id * 1.31) * 5; if (z > 9 && hash(id * 0.77) > 0.16) objs.push({ k: 'tree', z, id, side, X: side < 0 ? C.xL - 4.4 - hash(id * 2.1) * 5 : C.xR + 5.2 + hash(id * 2.1) * 5 }); } }
    { const P = 25, i0 = Math.floor(d / P); for (let n = 0; n < 9; n++) for (const side of [-1, 1]) { const z = (i0 + n) * P - d + 6; if (z > zB * 0.7) objs.push({ k: 'post', z, side, X: side < 0 ? C.xL - 0.85 : C.xR + 0.8 }); } }
    { const P = 64, i0 = Math.floor(d / P); for (let n = 0; n < 5; n++) { const z = (i0 + n) * P - d + 20; if (z > 4) objs.push({ k: 'lamp', z, id: i0 + n, X: C.xL - 1.6 }); } }
    objs.push({ k: 'rail', z: 1e6 });
    objs.sort((a, b) => b.z - a.z);
    const lamps = [];
    for (const ob of objs) {
        if (ob.k === 'rail') {   // guard rail on our side, with posts streaming
            const X = C.xR + 1.25, a0 = pj(X, 0.78, zB * 0.6), a1 = pj(X, 0.46, zB * 0.6), far0 = pj(X, 0.78, 190), far1 = pj(X, 0.46, 190);
            { const P = 4, i0 = Math.floor(d / P); for (let n = 32; n >= 0; n--) { const z = (i0 + n) * P - d; if (z < zB * 0.6) continue; const p0 = pj(X + 0.06, 0.5, z), p1 = pj(X + 0.06, 0, z), w = Math.max(1, 0.11 * p0[2]); ctx.fillStyle = col(mix('#2c4252', '#0c1824', clamp(z / 90))); ctx.fillRect(p0[0] - w / 2, p0[1], w, p1[1] - p0[1]); } }
            ctx.fillStyle = lg(ctx, far0[0], 0, a0[0], 0, [[0, '#132536'], [0.25, col(mix('#27405a', '#7fa6bf', 0.7 * beams))], [0.7, col(mix('#27405a', '#a9cadd', 0.6 * beams))], [1, '#31506a']]); ctx.beginPath(); ctx.moveTo(far0[0], far0[1]); ctx.lineTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); ctx.lineTo(far1[0], far1[1]); ctx.fill();
            const m0 = pj(X, 0.64, zB * 0.6), m1 = pj(X, 0.60, zB * 0.6), fm = pj(X, 0.62, 190); ctx.fillStyle = 'rgba(4,10,18,0.55)'; ctx.beginPath(); ctx.moveTo(fm[0], fm[1]); ctx.lineTo(m0[0], m0[1]); ctx.lineTo(m1[0], m1[1]); ctx.fill();
            ctx.strokeStyle = `rgba(215,238,250,${0.35 + 0.4 * beams})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(far0[0], far0[1]); ctx.lineTo(a0[0], a0[1]); ctx.stroke(); continue; }
        const p = pj(ob.X, 0, ob.z), s = p[2];
        if (ob.k === 'tree') ptCarTree(ctx, p[0], p[1], s, ob.id, ob.side, ob.z, beams);
        else if (ob.k === 'post') { const w = Math.max(1.5, 0.13 * s), hh = 1.05 * s, lit = clamp(1.3 - ob.z / 95) * beams;
            ctx.fillStyle = col(mix('#1b2a38', '#dbe9f2', 0.25 + 0.6 * lit)); ctx.beginPath(); ctx.moveTo(p[0] - w / 2, p[1]); ctx.lineTo(p[0] - w / 2, p[1] - hh); ctx.lineTo(p[0] + w / 2, p[1] - hh + w * 0.5 * ob.side); ctx.lineTo(p[0] + w / 2, p[1]); ctx.fill();
            ctx.fillStyle = '#05080d'; ctx.fillRect(p[0] - w / 2, p[1] - hh * 0.86, w, hh * 0.2);
            const rc = ob.side > 0 ? '#ffb24a' : '#eaf6ff'; ctx.fillStyle = rc; ctx.fillRect(p[0] - w * 0.28, p[1] - hh * 0.83, w * 0.56, hh * 0.14); glow(ctx, p[0], p[1] - hh * 0.76, Math.max(5, w * 2.6), rc, 0.75 * lit + 0.1); }
        else if (ob.k === 'lamp') { const top = pj(ob.X, 8.2, ob.z), head = pj(ob.X + 2.3, 8.5, ob.z), w = Math.max(1.5, 0.16 * s);
            ctx.strokeStyle = col(mix('#0a121c', '#1a2c3e', clamp(ob.z / 160))); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(top[0], top[1]); ctx.quadraticCurveTo(top[0] + 0.2 * s, top[1] - 0.5 * s, head[0], head[1]); ctx.stroke();
            ctx.fillStyle = '#0a121c'; ctx.beginPath(); ctx.ellipse(head[0], head[1], 0.55 * s, 0.14 * s, 0.1, 0, TAU); ctx.fill();
            lamps.push({ x: head[0], y: head[1] + 0.12 * s, s, z: ob.z, gx: head[0], gy: p[1], id: ob.id }); }
    }
    // sodium lamps: halo in the rain, the pool on the road and its long wet reflection
    for (const L of lamps) { const fl = 0.92 + 0.08 * Math.sin(t * 9 + L.id * 2.3), a = clamp(0.45 + 22 / L.z) * fl, r = Math.max(5, 0.5 * L.s);
        ptCarGlowE(ctx, L.gx + 0.4 * L.s, L.gy, 6.5 * L.s, 0.9 * L.s + 2, '#ff9a3c', 0.3 * a);
        const yr = L.gy + (L.gy - L.y) * 0.55; ptCarGlowE(ctx, L.gx + 0.9 * L.s, lerp(L.gy, yr, 0.6), Math.max(3, 0.5 * L.s), (yr - L.gy) * 0.75 + 4, '#ffa64a', 0.55 * a); ptCarGlowE(ctx, L.gx + 0.9 * L.s, lerp(L.gy, yr, 0.45), Math.max(1.5, 0.16 * L.s), (yr - L.gy) * 0.5 + 3, '#ffe2b0', 0.6 * a);
        glow(ctx, L.x, L.y, r * 9, '#ff8a2c', 0.20 * a); glow(ctx, L.x, L.y, r * 3.4, '#ffa64a', 0.6 * a); glow(ctx, L.x, L.y, r * 1.2, '#fff0cc', a);
        ptCarGlowE(ctx, L.x, L.y, r * 5, r * 0.22, '#ffb868', 0.5 * a);
        // the cone of lit rain under the lamp
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ctx, 0, L.y, 0, L.gy, [[0, `rgba(255,160,70,${0.16 * a})`], [1, 'rgba(255,160,70,0)']]); ctx.beginPath(); ctx.moveTo(L.x - r * 0.4, L.y); ctx.lineTo(L.x + r * 0.4, L.y); ctx.lineTo(L.x + 2.6 * L.s, L.gy); ctx.lineTo(L.x - 2.6 * L.s, L.gy); ctx.globalAlpha = clamp(L.z / 30); ctx.fill(); ctx.restore(); }
    // ---- horizon mist (depth) and the spray our lights throw
    ctx.fillStyle = lg(ctx, 0, vy - 150, 0, vy + 120, [[0, 'rgba(40,84,112,0)'], [0.55, 'rgba(40,84,112,0.40)'], [0.68, 'rgba(34,70,96,0.30)'], [1, 'rgba(34,70,96,0)']]); ctx.fillRect(-200, vy - 150, 1480, 270);
    if (beams > 0) for (const sx of [-1, 1]) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const x0 = vx + sx * 330 + 60; ctx.fillStyle = lg(ctx, x0, yB, vx + sx * 40, vy + 30, [[0, `rgba(150,200,235,${0.15 * beams})`], [0.6, `rgba(150,200,235,${0.06 * beams})`], [1, 'rgba(150,200,235,0)']]);
        ctx.beginPath(); ctx.moveTo(x0 - 240, yB); ctx.lineTo(x0 + 240, yB); ctx.lineTo(vx + sx * 150 + 70, vy + 16); ctx.lineTo(vx + sx * 150 - 110, vy + 16); ctx.fill(); ctx.restore(); }
    // ---- the oncoming car
    if (hg.k > 0) ptCarOncoming(ctx, t, o, hg, vx);
    // ---- rain: streaks flying at the glass through our beams, and a general slant further off
    if (rainK > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        for (let i = 0; i < 170; i++) { const sd = i * 12.9898, cyc = t * (1.5 + hash(sd) * 1.3) * (0.55 + 0.45 * sp) + hash(sd + 1), u = cyc % 1, gen = Math.floor(cyc), X = (hash(sd + gen * 3.7) - 0.5) * 11, Y = 0.1 + hash(sd + gen * 9.1) * 4.6, z = 46 * Math.pow(1 - u, 1.7) + 4.5;
            const a = pj(X, Y + 0.02 * z, z), b = pj(X - 0.012 * z, Y + 0.02 * z + 0.3 + 0.02 * z, z + 0.45 + z * 0.07), cone = clamp(1.25 - Math.abs(X - 0.3) / 3.6) * clamp(z / 5) * clamp(1.5 - z / 34);
            let al = (0.06 + 0.42 * cone * beams) * rainK; if (hg.k > 0) al += hg.k * 0.7 * clamp(1 - Math.hypot(a[0] - hg.x, a[1] - hg.y) / (260 + 900 * hg.k));
            if (al < 0.02) continue; ctx.strokeStyle = `rgba(200,230,250,${clamp(al)})`; ctx.lineWidth = clamp(0.022 * a[2], 0.8, 2.6); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        for (let i = 0; i < 110; i++) { const sd = i * 78.233, cyc = t * (1.6 + hash(sd) * 0.8) + hash(sd + 2), u = cyc % 1, gen = Math.floor(cyc), x = -180 + hash(sd + gen * 1.3) * 1440, y0 = vy - 620 + u * 900, L = 34 + hash(sd + 5) * 50;
            ctx.strokeStyle = `rgba(150,190,220,${0.10 * rainK})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x - L * 0.2, y0 + L); ctx.stroke(); }
        ctx.restore(); }
    ctx.restore();
    return { vp: { x: vx, y: vy }, head: hg };
}
function ptCarOncoming(ctx, t, o, hg, vx) {
    const { k, s, x, y, sep, r } = hg, xl = x - sep / 2, xr = x + sep / 2, near = smooth(span(k, 0.8, 1)), inten = lerp(0.75, 1, k) * (0.96 + 0.04 * Math.sin(t * 31));
    // the body between the lights: only a dark hint, the glare hides the rest
    if (k > 0.22 && near < 1) { const bw = 1.95 * s, bh = 1.45 * s, by = hg.yg, a = clamp((k - 0.22) * 4) * (1 - near);
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#03060b'; ctx.beginPath(); ctx.moveTo(x - bw / 2, by - 0.25 * s); ctx.lineTo(x - bw / 2, by - 0.95 * s); ctx.quadraticCurveTo(x - bw * 0.46, by - 1.05 * s, x - bw * 0.38, by - 1.08 * s); ctx.lineTo(x - bw * 0.3, by - bh); ctx.quadraticCurveTo(x, by - bh - 0.08 * s, x + bw * 0.3, by - bh); ctx.lineTo(x + bw * 0.38, by - 1.08 * s); ctx.quadraticCurveTo(x + bw * 0.46, by - 1.05 * s, x + bw / 2, by - 0.95 * s); ctx.lineTo(x + bw / 2, by - 0.25 * s); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#0c1c2c'; ctx.beginPath(); ctx.moveTo(x - bw * 0.34, by - 1.1 * s); ctx.lineTo(x - bw * 0.27, by - bh * 0.97); ctx.lineTo(x + bw * 0.27, by - bh * 0.97); ctx.lineTo(x + bw * 0.34, by - 1.1 * s); ctx.fill();
        ctx.fillStyle = '#010204'; ctx.fillRect(x - bw * 0.47, by - 0.3 * s, 0.26 * s, 0.3 * s); ctx.fillRect(x + bw * 0.47 - 0.26 * s, by - 0.3 * s, 0.26 * s, 0.3 * s);
        ctx.strokeStyle = 'rgba(150,200,235,0.35)'; ctx.lineWidth = Math.max(1, 0.02 * s); ctx.beginPath(); ctx.moveTo(x - bw * 0.3, by - bh); ctx.quadraticCurveTo(x, by - bh - 0.08 * s, x + bw * 0.3, by - bh); ctx.stroke(); ctx.restore(); }
    // wet road: the long broken reflections under each lamp, and the wash of light on the asphalt in front of the car
    const yr = hg.yg + (hg.yg - y), Lr = (yr - hg.yg) * (2.6 + 2 * k) + 30 + 120 * k;
    ptCarGlowE(ctx, x, hg.yg + Lr * 0.18, sep * 1.5 + 30 * k, Lr * 0.34 + 6, '#8fc4ea', 0.34 * inten * clamp(k * 2.2));
    for (const lx of [xl, xr]) { ptCarGlowE(ctx, lx, hg.yg + Lr * 0.42, r * 2.4 + 2, Lr * 0.6, '#bfe2ff', 0.62 * inten); ptCarGlowE(ctx, lx, hg.yg + Lr * 0.3, r * 0.9 + 1, Lr * 0.42, '#ffffff', 0.7 * inten);
        for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7, yy = hg.yg + Lr * (0.1 + 0.9 * u), wob = (noise1(t * 6 + i * 3.1 + lx * 0.01, 5) - 0.5) * r * 2.2; ptCarGlowE(ctx, lx + wob, yy, r * (2.2 - u) + 2, Lr * 0.03 + 1.5, '#e6f4ff', 0.36 * inten * (1 - u * 0.7)); } }
    // halo in the rain: a wide veil, rings, then the lamps themselves
    glow(ctx, x, y, sep * 2.4 + 130 * k, '#5aa0d0', 0.36 * k * inten); glow(ctx, x, y, sep * 1.25 + 60 * k, '#bfe2ff', 0.34 * k * inten);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const lx of [xl, xr]) for (const [rr, a] of [[r * 4.2, 0.05]]) { ctx.strokeStyle = `rgba(170,215,255,${a * inten * clamp(k * 2)})`; ctx.lineWidth = Math.max(1, r * 0.5); ctx.beginPath(); ctx.arc(lx, y, rr, 0, TAU); ctx.stroke(); } ctx.restore();
    for (const lx of [xl, xr]) ptCarStar(ctx, lx, y, r * (1 + 1.5 * k), '#bfe2ff', inten, { streak: 7 + 9 * k, rot: 0.3 + (lx < x ? 0 : 0.07), len: 1 + k });
    if (k > 0.3) for (const lx of [xl, xr]) { glow(ctx, lx + 0.2 * s * (lx < x ? 1 : -1), y + 0.28 * s, r * 0.9, '#ffd9a0', 0.5 * inten); }
    // white-out
    if (k > 0.68) { const w = smooth(span(k, 0.68, 1)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, x, y, 0, 900 + 700 * w, [[0, `rgba(235,246,255,${0.95 * w})`], [0.35, `rgba(200,228,250,${0.8 * w * w})`], [1, `rgba(160,205,240,${0.75 * near})`]]); ctx.fillRect(-300, -300, 1700, 2500); ctx.restore(); }
}
PT_LAB.road = (ctx, t, a) => ptCarRoad(ctx, t, a);

// ================================================================================================ the glass
function ptCarGlassPath(ctx) {   // the windshield opening as the driver sees it
    ctx.beginPath(); ctx.moveTo(132, 262); ctx.quadraticCurveTo(560, 222, 1006, 250); ctx.lineTo(1070, 1240); ctx.lineTo(18, 1240); ctx.closePath();
}
function ptCarDropSpr(kind) {
    return ptCarCached('drop' + kind, 64, 64, x => {
        if (kind === 0) {   // a bead on the glass at night: dark lens, a lit crescent at the bottom (the inverted sky), a pinpoint
            x.fillStyle = rg(x, 32, 30, 4, 28, [[0, 'rgba(8,16,30,0.35)'], [0.7, 'rgba(3,8,16,0.6)'], [1, 'rgba(0,2,6,0.85)']]); x.beginPath(); x.arc(32, 32, 27, 0, TAU); x.fill();
            x.save(); x.beginPath(); x.arc(32, 32, 26, 0, TAU); x.clip(); x.fillStyle = rg(x, 32, 62, 0, 34, [[0, 'rgba(190,230,255,0.95)'], [0.5, 'rgba(110,170,215,0.5)'], [1, 'rgba(60,110,160,0)']]); x.fillRect(0, 0, 64, 64); x.restore();
            x.fillStyle = 'rgba(235,248,255,0.9)'; x.beginPath(); x.ellipse(23, 21, 5, 3.4, -0.6, 0, TAU); x.fill();
        } else {            // the same bead with a light shining through it
            x.fillStyle = rg(x, 32, 34, 0, 30, [[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(215,238,255,0.8)'], [0.8, 'rgba(120,180,235,0.25)'], [1, 'rgba(120,180,235,0)']]); x.beginPath(); x.arc(32, 32, 30, 0, TAU); x.fill();
        }
    });
}
// time since the wiper cleared the point (x, y): Infinity outside the swept area
function ptCarWiped(x, y, W) {
    let best = Infinity;
    for (const w of W.list) { const dx = x - w.px, dy = w.py - y, r = Math.hypot(dx, dy); if (r < w.r0 || r > w.r1) continue; const an = Math.atan2(dy, dx) * W.sgn + (W.sgn < 0 ? Math.PI : 0), f = (an - W.a0) / (W.a1 - W.a0); if (f < -0.02 || f > 1.02) continue;
        let sw; if (W.last) sw = W.last(f); else if (W.dir >= 0) sw = f <= W.wipe ? (W.wipe - f) * W.T : (W.wipe + f) * W.T + W.pause; else sw = f >= W.wipe ? (f - W.wipe) * W.T : (2 - W.wipe - f) * W.T + W.pause;
        best = Math.min(best, sw); }
    return best;
}
function ptCarWiperCfg(o, list, sgn = 1) { return { list, sgn, a0: PT_CAR.wa0, a1: PT_CAR.wa1, wipe: clamp(o.wipe ?? 0), dir: o.wipeDir ?? 1, last: o.wipeLast, T: o.wipeT ?? 0.45, pause: o.wipePause ?? 0.5 }; }
// beads and runs on a pane. cfg: seed, n, box [x0,y0,x1,y1], W (wiper cfg or null), light {x,y,k,r}, size
function ptCarDrops(ctx, t, cfg) {
    const [x0, y0, x1, y1] = cfg.box, n = cfg.n, spr = ptCarDropSpr(0), hot = ptCarDropSpr(1), Lt = cfg.light, sz = cfg.size ?? 1, rate = cfg.rate ?? 1;
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const sd = cfg.seed + i * 7.137, T = (3.2 + hash(sd) * 5.5) / rate, cyc = t / T + hash(sd + 1), gen = Math.floor(cyc), a = (cyc - gen) * T, g = sd + gen * 13.7;
        const bx = x0 + hash(g + 2) * (x1 - x0), by = y0 + hash(g + 3) * (y1 - y0), big = hash(g + 4), base = (big < 0.62 ? 2.5 + big * 5 : big < 0.93 ? 6 + (big - 0.62) * 22 : 13 + (big - 0.93) * 110) * sz, runner = big > 0.74 && hash(g + 5) < 0.75;
        const sw = cfg.W ? ptCarWiped(bx, by, cfg.W) : Infinity, e = Math.min(a, sw - hash(g + 6) * 0.9); if (e <= 0) continue;
        let r = base * clamp(0.3 + 0.7 * e / (0.35 * T)), x = bx, y = by, al = clamp(e / 0.12) * clamp((T - a) / 0.35);
        const tr = e - T * (0.38 + 0.2 * hash(g + 7));
        if (runner && tr > 0) { const run = (70 + 240 * hash(g + 8)) * Math.pow(tr, 1.7) * sz, wob = u => (noise1(by * 0.02 + u * 0.012, g % 97) - 0.5) * 26 * clamp(u / 60); y = by + run; x = bx + wob(run);
            // the run: a wet trail that thins upward, with small beads left behind
            const g2 = ctx.createLinearGradient(0, by, 0, y); g2.addColorStop(0, 'rgba(150,200,235,0)'); g2.addColorStop(1, `rgba(170,215,245,${0.22 * al})`); ctx.strokeStyle = g2; ctx.lineWidth = r * 0.7; ctx.beginPath(); ctx.moveTo(bx, by);
            for (let q = 1; q <= 8; q++) { const u = run * q / 8; ctx.lineTo(bx + wob(u), by + u); } ctx.stroke();
            ctx.strokeStyle = `rgba(2,6,12,${0.3 * al})`; ctx.lineWidth = Math.max(0.8, r * 0.16); ctx.beginPath(); for (let q = 2; q <= 8; q++) { const u = run * q / 8; ctx[q === 2 ? 'moveTo' : 'lineTo'](bx + wob(u) - r * 0.36, by + u); } ctx.stroke();
            for (let q = 1; q < 5; q++) { const u = run * (q / 5 + 0.07 * hash(g + q)); if (u < run - r * 2) { const rr = r * (0.2 + 0.2 * hash(g + q * 3)); ctx.globalAlpha = al * 0.8; ctx.drawImage(spr, bx + wob(u) - rr, by + u - rr, rr * 2, rr * 2); } }
            r *= 1.08; }
        if (y > y1 + 30) continue;
        const ry = r * (runner && tr > 0 ? 1.28 : 1 + 0.12 * hash(g + 9));
        ctx.globalAlpha = al; ctx.drawImage(spr, x - r, y - ry, r * 2, ry * 2);
        if (Lt && Lt.k > 0.01) { const dd = Math.hypot(x - Lt.x, y - Lt.y), lk = Lt.k * clamp(1.15 - dd / (Lt.r || 900)); if (lk > 0.02) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp(lk * al * (0.6 + 0.4 * hash(g + 10)));
            const ox = (x - Lt.x) / (dd + 1) * r * 0.3, oy = (y - Lt.y) / (dd + 1) * r * 0.3; ctx.drawImage(hot, x - ox - r * 0.85, y - oy - ry * 0.85, r * 1.7, ry * 1.7); if (r > 7) glow(ctx, x - ox, y - oy, r * 2.6, Lt.c || '#bfe2ff', 0.5 * lk * al); ctx.globalCompositeOperation = 'source-over'; } }
    }
    ctx.restore();
}
function ptCarWiperPose(W, w, wipe) { const an = lerp(W.a0, W.a1, wipe), c = Math.cos(an) * W.sgn, s = -Math.sin(an); return { an, c, s, p: r => [w.px + c * r, w.py + s * r] }; }
// the blades seen from inside: dark rubber and arm outside the glass, a bead of pushed water on the leading edge
function ptCarWipers(ctx, t, W, o = {}) {
    ctx.save(); ctx.lineCap = 'round';
    // the smear: faint arcs of film the rubber leaves on the swept area
    for (const w of W.list) { ctx.save(); ctx.translate(w.px, w.py); ctx.scale(W.sgn, 1);
        for (let i = 0; i < 9; i++) { const r = lerp(w.r0, w.r1, (i + 0.5 * hash(i + w.px)) / 9); ctx.strokeStyle = `rgba(150,200,235,${0.02 + 0.035 * hash(i * 3.3 + w.px)})`; ctx.lineWidth = 2 + 12 * hash(i * 1.7); ctx.beginPath(); ctx.arc(0, 0, r, -W.a1, -W.a0); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(170,215,245,0.10)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, w.r1 + 3, -W.a1, -W.a0); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, w.r0 - 3, -W.a1, -W.a0); ctx.stroke();
        // the wet sheet just behind the blade
        const an = lerp(W.a0, W.a1, W.wipe), tail = W.dir >= 0 ? -1 : 1; for (let q = 0; q < 6; q++) { const a0 = an + tail * q * 0.035, a1 = an + tail * (q + 1) * 0.035; if (Math.min(a0, a1) < W.a0 - 0.02 || Math.max(a0, a1) > W.a1 + 0.02) continue; ctx.fillStyle = `rgba(160,210,245,${0.10 * (1 - q / 6)})`; ctx.beginPath(); ctx.arc(0, 0, w.r1, -a0, -a1, tail > 0); ctx.arc(0, 0, w.r0, -a1, -a0, tail < 0); ctx.fill(); }
        ctx.restore(); }
    for (const w of W.list) { const P = ptCarWiperPose(W, w, W.wipe), lead = (W.dir >= 0 ? 1 : -1), nx = lead * W.sgn * P.s, ny = lead * W.sgn * P.c;
        const a = P.p(w.r0), b = P.p(w.r1), m = P.p(lerp(w.r0, w.r1, 0.5)), root = P.p(0), bow = 10;
        // arm: from the pivot to the middle of the blade, slightly offset (a real arm is cranked)
        ctx.strokeStyle = '#020407'; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(root[0], root[1]); ctx.lineTo(m[0] - nx * 14, m[1] + ny * 14); ctx.stroke();
        ctx.strokeStyle = 'rgba(120,170,205,0.38)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(root[0] - P.s * 5, root[1] + P.c * 5 * W.sgn); ctx.lineTo(m[0] - nx * 14 - P.s * 5, m[1] + ny * 14 + P.c * 5 * W.sgn); ctx.stroke();
        // blade: a long bowed strip with the yoke
        ctx.strokeStyle = '#010305'; ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0] - nx * bow, m[1] + ny * bow, b[0], b[1]); ctx.stroke();
        ctx.lineWidth = 10; for (const u of [0.3, 0.7]) { const q = P.p(lerp(w.r0, w.r1, u)); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(m[0] - nx * 14, m[1] + ny * 14); ctx.stroke(); }
        ctx.strokeStyle = `rgba(190,228,250,${0.55 + 0.4 * (o.lit || 0)})`; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(a[0] + nx * 9, a[1] - ny * 9); ctx.quadraticCurveTo(m[0] + nx * (9 - bow), m[1] - ny * (9 - bow), b[0] + nx * 9, b[1] - ny * 9); ctx.stroke();
        for (let q = 0; q < 12; q++) { const u = hash(q * 5.1 + w.px + Math.floor(t * 9) * 0.37), pp = P.p(lerp(w.r0, w.r1, u)), dd = 12 + 16 * hash(q + t * 0.001); ctx.fillStyle = 'rgba(200,232,250,0.55)'; ellipse(ctx, pp[0] + nx * dd, pp[1] - ny * dd, 2.2 + 3 * hash(q * 2.2), 2.2 + 3 * hash(q * 2.2)); ctx.fill(); }
        ctx.fillStyle = '#020407'; ellipse(ctx, root[0], root[1], 20, 20); ctx.fill(); }
    ctx.restore();
}
// ---- fractures: shards of the pane (radial + concentric splits, as csShardsBox) revealed outward from the impact
function ptCarCrackGeo(key, box, imp) {
    const K = 'crk' + key + imp.join('_'); if (PT_CAR.cache[K]) return PT_CAR.cache[K];
    const sh = csShardsBox(9127, 120, imp, box), R = Math.max(...sh.map(S => S.d)) || 1, r = rngFrom(551), hair = [];
    for (let i = 0; i < 26; i++) { let a = i / 26 * TAU + r() * 0.2, x = imp[0], y = imp[1]; const pts = [[x, y]], L = 420 + r() * 900; for (let q = 0; q < 9; q++) { a += (r() - 0.5) * 0.22; x += Math.cos(a) * L / 9; y += Math.sin(a) * L / 9; pts.push([x, y]); } hair.push(pts); }
    const rings = []; for (let i = 0; i < 9; i++) { const rr = 46 + i * 50 + r() * 26, pts = []; const a0 = r() * TAU, sp = TAU * (0.35 + r() * 0.65); for (let q = 0; q <= 22; q++) { const a = a0 + sp * q / 22, jr = rr * (1 + (r() - 0.5) * 0.09); pts.push([imp[0] + Math.cos(a) * jr, imp[1] + Math.sin(a) * jr * 0.92]); } rings.push({ rr, pts }); }
    return PT_CAR.cache[K] = { sh, R, hair, rings };
}
function ptCarCraze() {   // tempered-glass crazing: a tight net of small cells
    return ptCarCached('craze', 700, 700, (x, w, h) => { const r = rngFrom(88), G = 22, n = Math.ceil(w / G) + 1, P = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) P.push([i * G + (r() - 0.5) * G * 0.8, j * G + (r() - 0.5) * G * 0.8]);
        x.lineWidth = 1.3; x.lineCap = 'round'; for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = P[j * n + i], b = P[j * n + i + 1], c = P[(j + 1) * n + i], e = P[(j + 1) * n + i + 1]; x.strokeStyle = `rgba(225,242,255,${0.35 + r() * 0.5})`;
            x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.moveTo(a[0], a[1]); x.lineTo(c[0], c[1]); if (r() < 0.45) { if (r() < 0.5) { x.moveTo(a[0], a[1]); x.lineTo(e[0], e[1]); } else { x.moveTo(b[0], b[1]); x.lineTo(c[0], c[1]); } } x.stroke();
            if (r() < 0.14) { x.fillStyle = `rgba(215,238,255,${0.08 + r() * 0.2})`; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(e[0], e[1]); x.lineTo(c[0], c[1]); x.fill(); } } });
}
// k 0..1; box = pane; imp = [x, y]; refracts what is already on ctx (o.refract !== false), then draws the cracks
function ptCarCrack(ctx, k, box, imp, o = {}) {
    if (k <= 0.002) return; imp = [Math.round(imp[0] / 10) * 10, Math.round(imp[1] / 10) * 10];   // snapped: the geometry is cached per impact point
    const G = ptCarCrackGeo(o.key || 'p', box, imp), reach = lerp(0.04, 1.25, Math.pow(k, 0.8)) * G.R, lit = o.lit ?? 0.4;
    ctx.save();
    if (o.refract !== false) { const cw = ctx.canvas.width, ch = ctx.canvas.height, buf = pooled('ptcar_refr', cw, ch); buf.getContext('2d').drawImage(ctx.canvas, 0, 0);
        for (const S of G.sh) { if (S.d > reach) continue; const u = clamp((reach - S.d) / 160), dx = (S.r - 0.5) * 34 * u * (0.4 + k), dy = (S.r2 - 0.5) * 34 * u * (0.4 + k);
            ctx.save(); ctx.beginPath(); S.p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.clip(); const m = ctx.getTransform(), sc = Math.hypot(m.a, m.b);
            ctx.setTransform(1, 0, 0, 1, dx * sc, dy * sc); ctx.drawImage(buf, 0, 0); ctx.setTransform(m);
            ctx.fillStyle = S.r3 < 0.34 ? `rgba(190,225,250,${(0.06 + 0.2 * lit) * u})` : S.r3 > 0.7 ? `rgba(8,30,56,${(0.3 + 0.25 * (o.back || 0)) * u})` : `rgba(70,130,180,${(0.05 + 0.22 * (o.back || 0)) * u})`; ctx.fillRect(S.c[0] - 900, S.c[1] - 900, 1800, 1800); ctx.restore(); } }
    // crazing, densest at the impact, spreading with k
    { const cr = ptCarCraze(), rr = reach * lerp(0.42, 1.0, k); ctx.save(); const cv = pooled('ptcar_crz', 1400, 1400), x = cv.getContext('2d'), ox = imp[0] - 700, oy = imp[1] - 700;
        for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) x.drawImage(cr, i * 700, j * 700);
        x.globalCompositeOperation = 'destination-in'; x.fillStyle = rg(x, 700, 700, 0, Math.min(700, rr), [[0, 'rgba(0,0,0,1)'], [0.45, `rgba(0,0,0,${0.55 + 0.4 * k})`], [0.85, `rgba(0,0,0,${0.5 * k * k + 0.08})`], [1, `rgba(0,0,0,${0.5 * smooth(span(k, 0.8, 1))})`]]); x.fillRect(0, 0, 1400, 1400);
        ctx.globalAlpha = clamp(0.5 + 0.5 * lit + 0.3 * k); ctx.drawImage(cv, 0, 0, 1400, 1400, ox, oy, 1400, 1400);
        if (k > 0.8) { const w2 = smooth(span(k, 0.8, 1)); ctx.globalAlpha = 0.6 * w2; for (let j = -1; j < 3; j++) for (let i = -1; i < 3; i++) if (i < 0 || i > 1 || j < 0 || j > 1) ctx.drawImage(cr, ox + i * 700, oy + j * 700); }
        ctx.restore(); glow(ctx, imp[0], imp[1], 60 + rr * 0.5, '#dff0ff', 0.25 + 0.3 * lit); glow(ctx, imp[0], imp[1], 30 + 60 * k, '#ffffff', 0.7); }
    // shard edges, hairline rays and ring cracks: dark offset line under a white one
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const pathAll = pass => { ctx.beginPath();
        for (const S of G.sh) { if (S.d > reach) continue; S.p.forEach((q, i) => i ? ctx.lineTo(q[0] + pass, q[1] + pass) : ctx.moveTo(q[0] + pass, q[1] + pass)); ctx.closePath(); }
        for (const pts of G.hair) for (let q = 1; q < pts.length; q++) { const dd = Math.hypot(pts[q][0] - imp[0], pts[q][1] - imp[1]); if (dd > reach * 1.15) break; ctx.moveTo(pts[q - 1][0] + pass, pts[q - 1][1] + pass); ctx.lineTo(pts[q][0] + pass, pts[q][1] + pass); }
        for (const R of G.rings) { if (R.rr > reach * 0.8) continue; R.pts.forEach((q, i) => i ? ctx.lineTo(q[0] + pass, q[1] + pass) : ctx.moveTo(q[0] + pass, q[1] + pass)); } };
    pathAll(2.5); ctx.strokeStyle = `rgba(6,22,40,${0.6 + 0.3 * (o.back || 0)})`; ctx.lineWidth = 5 + 3 * (o.back || 0); ctx.stroke();
    pathAll(0); ctx.strokeStyle = `rgba(160,205,235,${0.35 + 0.3 * lit})`; ctx.lineWidth = 4.5; ctx.stroke(); ctx.strokeStyle = `rgba(245,251,255,${0.8 + 0.2 * lit})`; ctx.lineWidth = 1.7; ctx.stroke();
    ctx.restore();
}
// o: wipe 0..1, wipeDir (+1 up-sweep, -1 return), wipeLast(f)->s (f = sweep fraction 0..1 of the point), wipeT, wipePause, drops (count scale), crack, impact {x,y}, head, headX, vpx
function ptCarGlass(ctx, t, o = {}) {
    const C = PT_CAR, hg = ptCarHeadGeo(o), W = ptCarWiperCfg(o, C.wipers), crack = clamp(o.crack ?? 0), imp = o.impact || { x: 600, y: 700 };
    ctx.save(); ptCarGlassPath(ctx); ctx.clip();
    // the pane itself: a cool sheen toward the top, a faint film, the dash reflected at the bottom
    ctx.fillStyle = lg(ctx, 0, 240, 0, 1240, [[0, 'rgba(120,170,210,0.16)'], [0.18, 'rgba(90,140,180,0.04)'], [0.7, 'rgba(60,160,190,0)'], [1, 'rgba(60,190,210,0.10)']]); ctx.fillRect(-200, 200, 1500, 1100);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + 0.5 * (o.dashGlow ?? 1);
    ptCarGlowE(ctx, 560, 1175, 330, 46, '#2fb7c9', 0.16); ptCarGlowE(ctx, 440, 1150, 92, 30, '#3fd0dd', 0.10); ptCarGlowE(ctx, 680, 1150, 92, 30, '#3fd0dd', 0.10); ptCarGlowE(ctx, 965, 1160, 70, 22, '#ffb060', 0.07);
    if (o.hazard) ptCarGlowE(ctx, 960, 1168, 60, 20, '#ff3020', 0.3 * o.hazard); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ctx, 200, 300, 520, 1180, [[0, 'rgba(140,190,225,0)'], [0.42, 'rgba(140,190,225,0)'], [0.5, 'rgba(140,190,225,0.055)'], [0.56, 'rgba(140,190,225,0.012)'], [0.63, 'rgba(140,190,225,0.045)'], [0.7, 'rgba(140,190,225,0)'], [1, 'rgba(140,190,225,0)']]); ctx.fillRect(-200, 200, 1500, 1100); ctx.restore();
    if (crack > 0) ptCarCrack(ctx, crack, [-160, 180, 1240, 1260], [imp.x, imp.y], { lit: clamp(0.35 + hg.k * 0.7), refract: o.refract, back: smooth(span(hg.k, 0.6, 1)) });
    const Lt = hg.k > 0 ? { x: hg.x, y: hg.y, k: clamp(hg.k * 1.6), r: 380 + 1500 * hg.k, c: '#bfe2ff' } : null;
    ptCarWipers(ctx, t, W, { lit: hg.k });
    ptCarDrops(ctx, t, { seed: 31, n: Math.round(360 * (o.drops ?? 1)), box: [10, 230, 1080, 1215], W, light: Lt, rate: o.dropRate ?? 1 });
    // each bead also picks up the headlights as a tiny star when the car is close
    if (hg.k > 0.35) { const w = smooth(span(hg.k, 0.35, 0.9)); glow(ctx, hg.x, hg.y, 300 + 900 * w, '#cfe8ff', 0.22 * w); }
    ctx.restore();
    return { glass: C.glass.slice(), pivots: C.wipers.map(w => ({ x: w.px, y: w.py, r0: w.r0, r1: w.r1 })), sweep: [C.wa0, C.wa1] };
}

// ================================================================================================ the cabin
function ptCarGauge(ctx, x, y, r, v, o = {}) {
    const a0 = Math.PI * 0.75, sw = Math.PI * 1.5, n = o.n ?? 8, glowK = o.glow ?? 1;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = rg(ctx, 0, 0, r * 0.2, r * 1.16, [[0, '#0a1016'], [0.8, '#05080c'], [0.9, '#1b2a36'], [1, '#04070a']]); ellipse(ctx, 0, 0, r * 1.16, r * 1.16); ctx.fill();
    ctx.strokeStyle = '#020305'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = col('#35d6e6', 0.55 * glowK); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0, 0, r * 1.03, a0 - 0.1, a0 + sw + 0.1); ctx.stroke();
    ctx.fillStyle = rg(ctx, 0, r * 0.2, 0, r, [[0, '#0b151d'], [1, '#04080c']]); ellipse(ctx, 0, 0, r * 0.97, r * 0.97); ctx.fill();
    // red zone, ticks, numerals
    ctx.strokeStyle = col('#ff4a30', 0.85 * glowK); ctx.lineWidth = r * 0.05; ctx.beginPath(); ctx.arc(0, 0, r * 0.9, a0 + sw * (o.red ?? 0.82), a0 + sw); ctx.stroke();
    ctx.lineCap = 'butt'; for (let i = 0; i <= n * 5; i++) { const a = a0 + sw * i / (n * 5), major = i % 5 === 0, c = Math.cos(a), s = Math.sin(a); ctx.strokeStyle = col(major ? '#e8fbff' : '#62c4d2', (major ? 0.95 : 0.6) * (0.4 + 0.6 * glowK)); ctx.lineWidth = major ? r * 0.028 : r * 0.012;
        ctx.beginPath(); ctx.moveTo(c * r * 0.94, s * r * 0.94); ctx.lineTo(c * r * (major ? 0.8 : 0.87), s * r * (major ? 0.8 : 0.87)); ctx.stroke(); }
    ctx.fillStyle = col('#d8f6fb', 0.4 + 0.5 * glowK); ctx.font = `600 ${Math.round(r * 0.15)}px Inter, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i <= n; i++) { const a = a0 + sw * i / n; ctx.fillText(String(Math.round(i * (o.step ?? 20))), Math.cos(a) * r * 0.64, Math.sin(a) * r * 0.64); }
    ctx.fillStyle = col('#6fd3df', 0.7 * glowK); ctx.font = `500 ${Math.round(r * 0.1)}px Inter, sans-serif`; ctx.fillText(o.unit || 'km/h', 0, r * 0.42);
    // needle
    const an = a0 + sw * clamp(v); ctx.rotate(an); glow(ctx, r * 0.45, 0, r * 0.5, '#ff7a2a', 0.35 * glowK);
    ctx.fillStyle = '#ff9a3c'; ctx.beginPath(); ctx.moveTo(-r * 0.16, -r * 0.03); ctx.lineTo(r * 0.86, -r * 0.008); ctx.lineTo(r * 0.86, r * 0.008); ctx.lineTo(-r * 0.16, r * 0.03); ctx.fill(); ctx.fillStyle = '#ffe0a8'; ctx.fillRect(r * 0.15, -r * 0.006, r * 0.7, r * 0.012);
    ctx.rotate(-an); ctx.fillStyle = rg(ctx, -r * 0.03, -r * 0.03, 0, r * 0.13, [[0, '#2a3a46'], [1, '#05080b']]); ellipse(ctx, 0, 0, r * 0.12, r * 0.12); ctx.fill(); ctx.strokeStyle = '#010203'; ctx.lineWidth = 2; ctx.stroke();
    // glass over the dial
    ctx.fillStyle = lg(ctx, -r, -r, r * 0.4, r * 0.3, [[0, 'rgba(160,220,240,0.10)'], [0.5, 'rgba(160,220,240,0.02)'], [1, 'rgba(160,220,240,0)']]); ellipse(ctx, 0, 0, r * 0.97, r * 0.97); ctx.fill();
    ctx.restore();
}
function ptCarVent(ctx, x, y, w, h, glowC) {
    ctx.fillStyle = '#030508'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 14); ctx.fill(); ctx.strokeStyle = 'rgba(70,110,135,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    for (let i = 0; i < 5; i++) { const yy = y - h / 2 + (i + 0.7) * h / 5.4; ctx.fillStyle = lg(ctx, 0, yy - 5, 0, yy + 5, [[0, '#22323e'], [1, '#080c11']]); ctx.beginPath(); ctx.roundRect(x - w / 2 + 9, yy - 5, w - 18, 9, 3); ctx.fill(); }
    ctx.fillStyle = '#1a2630'; ctx.beginPath(); ctx.roundRect(x - 7, y - h / 2 + 6, 14, h - 12, 4); ctx.fill(); ctx.fillStyle = col(glowC || '#35d6e6', 0.7); ctx.fillRect(x - 1.5, y - 8, 3, 16);
}
// the steering wheel, drawn in a flattened circle space so that it rotates as a wheel
function ptCarWheel(ctx, G, o = {}) {
    const { cx, cy, rx, ry, rim, rot } = G, R = rx, Ri = rx - rim, key = o.key ?? 0.5, cold = o.cold || '#7fc4e4';
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx);
    // shadow on the dash behind
    ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(8, 26, R + 6, 0, TAU); ctx.arc(8, 26, Ri - 6, 0, TAU, true); ctx.fill('evenodd'); ctx.restore();
    ctx.rotate(rot);
    // spokes (behind the rim's inner edge), then hub
    const spoke = (a, w0, w1) => { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(60, -w0); ctx.bezierCurveTo(R * 0.45, -w0 * 0.8, R * 0.7, -w1, Ri + 14, -w1 * 1.1); ctx.lineTo(Ri + 14, w1 * 1.1); ctx.bezierCurveTo(R * 0.7, w1, R * 0.45, w0 * 0.8, 60, w0); ctx.closePath();
        ctx.fillStyle = lg(ctx, 0, -w0, 0, w0, [[0, '#26343f'], [0.25, '#121a22'], [1, '#05080c']]); ctx.fill(); ctx.strokeStyle = '#020305'; ctx.lineWidth = 3.5; ctx.stroke();
        ctx.strokeStyle = col(cold, 0.3 * key + 0.1); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(90, -w0 + 5); ctx.bezierCurveTo(R * 0.45, -w0 * 0.8 + 5, R * 0.7, -w1 + 5, Ri, -w1 * 1.1 + 5); ctx.stroke();
        // switch block
        ctx.fillStyle = '#0a0f14'; ctx.beginPath(); ctx.roundRect(R * 0.42, -w1 * 0.62, R * 0.2, w1 * 1.24, 8); ctx.fill(); ctx.strokeStyle = 'rgba(90,130,150,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
        for (let i = 0; i < 3; i++) { ctx.fillStyle = col('#35d6e6', 0.5); ctx.fillRect(R * 0.45 + i * R * 0.055, -3, R * 0.03, 6); }
        ctx.restore(); };
    spoke(0.09, 78, 46); spoke(Math.PI - 0.09, 78, 46); spoke(Math.PI / 2, 66, 50);
    ctx.fillStyle = rg(ctx, -30, -50, 10, 215, [[0, '#1d2933'], [0.6, '#0e151b'], [1, '#05080b']]); ctx.beginPath(); ctx.moveTo(-190, -70); ctx.bezierCurveTo(-150, -150, 150, -150, 190, -70); ctx.bezierCurveTo(215, 20, 150, 150, 0, 172); ctx.bezierCurveTo(-150, 150, -215, 20, -190, -70); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#020305'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = col(cold, 0.22 + 0.3 * key); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-178, -74); ctx.bezierCurveTo(-140, -140, 140, -140, 178, -74); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-150, -40); ctx.bezierCurveTo(-90, -96, 90, -96, 150, -40); ctx.bezierCurveTo(150, 60, 80, 120, 0, 128); ctx.bezierCurveTo(-80, 120, -150, 60, -150, -40); ctx.stroke();
    ctx.strokeStyle = 'rgba(150,190,210,0.6)'; ctx.lineWidth = 4; ellipse(ctx, 0, 6, 40, 40); ctx.stroke(); ctx.fillStyle = 'rgba(150,190,210,0.55)'; ctx.beginPath(); ctx.moveTo(-24, 22); ctx.lineTo(0, -22); ctx.lineTo(24, 22); ctx.lineTo(12, 22); ctx.lineTo(0, 0); ctx.lineTo(-12, 22); ctx.fill();
    // rim: leather tube. Shading is applied in an un-rotated frame so the light stays put while the wheel turns
    ctx.rotate(-rot);
    const ring = (r0, r1) => { ctx.beginPath(); ctx.arc(0, 0, r1, 0, TAU); ctx.arc(0, 0, r0, 0, TAU, true); };
    ring(Ri, R); ctx.fillStyle = rg(ctx, 0, 0, Ri, R, [[0, '#04060a'], [0.3, '#151e27'], [0.55, '#1f2c38'], [0.8, '#0e151c'], [1, '#030508']]); ctx.fill('evenodd');
    ctx.save(); ring(Ri, R); ctx.clip('evenodd'); ctx.fillStyle = lg(ctx, 0, -R, 0, R * 0.2, [[0, col(cold, 0.30 + 0.5 * key)], [0.25, col(cold, 0.08 + 0.12 * key)], [1, col(cold, 0)]]); ctx.fillRect(-R, -R, R * 2, R * 1.4);
    ctx.fillStyle = lg(ctx, 0, -R * 0.2, 0, R, [[0, 'rgba(47,200,215,0)'], [1, 'rgba(47,200,215,0.10)']]); ctx.fillRect(-R, -R * 0.2, R * 2, R * 1.3); ctx.restore();
    ctx.strokeStyle = '#010203'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, Ri, 0, TAU); ctx.stroke();
    // specular on the crown of the tube
    ctx.lineCap = 'round'; ctx.strokeStyle = col('#cfeaf8', 0.25 + 0.5 * key); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, R - rim * 0.3, -Math.PI * 0.72, -Math.PI * 0.28); ctx.stroke();
    ctx.strokeStyle = col('#cfeaf8', 0.12 + 0.2 * key); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, R - rim * 0.3, -Math.PI * 0.93, -Math.PI * 0.76); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, R - rim * 0.3, -Math.PI * 0.24, -Math.PI * 0.07); ctx.stroke();
    // stitching and seams turn with the wheel
    ctx.rotate(rot); ctx.setLineDash([9, 8]); ctx.strokeStyle = 'rgba(170,190,200,0.5)'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(0, 0, Ri + 11, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    for (const a of [-Math.PI / 2, 0.42, Math.PI - 0.42, -0.42, Math.PI + 0.42]) { ctx.save(); ctx.rotate(a); ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(Ri + 2, 0); ctx.lineTo(R - 2, 0); ctx.stroke(); ctx.strokeStyle = 'rgba(140,170,185,0.3)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(Ri + 2, 4); ctx.lineTo(R - 2, 4); ctx.stroke(); ctx.restore(); }
    ctx.save(); ctx.rotate(-Math.PI / 2); ctx.fillStyle = 'rgba(210,60,40,0.9)'; ctx.fillRect(Ri + 4, -7, rim - 8, 14); ctx.restore();   // 12 o'clock marker
    ctx.restore();
}
function ptCarCabinStatic() {
    return ptCarCached('cabin', 1380, 2220, (x) => {
        x.translate(150, 150);
        const ink = '#020305';
        // ---- shell: headliner, pillars, everything around the windshield opening
        x.beginPath(); x.rect(-150, -150, 1380, 1420); x.moveTo(132, 262); x.quadraticCurveTo(560, 222, 1006, 250); x.lineTo(1070, 1240); x.lineTo(18, 1240); x.closePath();
        x.fillStyle = lg(x, 0, -150, 0, 1250, [[0, '#0c1118'], [0.2, '#10171f'], [0.5, '#0a0f15'], [1, '#06090d']]); x.fill('evenodd');
        // headliner cloth: soft ribs and the edge trim
        x.save(); x.beginPath(); x.rect(-150, -150, 1380, 420); x.clip(); for (let i = 0; i < 9; i++) { x.strokeStyle = `rgba(60,84,104,${0.10 + 0.02 * i})`; x.lineWidth = 2; x.beginPath(); x.moveTo(-150, -110 + i * 42); x.quadraticCurveTo(540, -150 + i * 46, 1230, -120 + i * 42); x.stroke(); } x.restore();
        x.strokeStyle = ink; x.lineWidth = 10; x.beginPath(); x.moveTo(18, 1240); x.lineTo(132, 262); x.quadraticCurveTo(560, 222, 1006, 250); x.lineTo(1070, 1240); x.stroke();
        x.strokeStyle = 'rgba(126,180,214,0.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(12, 1240); x.lineTo(126, 258); x.quadraticCurveTo(560, 216, 1011, 245); x.lineTo(1076, 1240); x.stroke();
        // left A-pillar: a rounded trim with a lit inner face, grab handle and tweeter; right pillar thin
        x.fillStyle = lg(x, -60, 0, 130, 0, [[0, '#05080c'], [0.6, '#121b24'], [0.92, '#2a3f50'], [1, '#0a1016']]); x.beginPath(); x.moveTo(-150, 300); x.lineTo(60, 255); x.lineTo(126, 258); x.lineTo(12, 1240); x.lineTo(-150, 1240); x.fill();
        x.strokeStyle = 'rgba(0,0,0,0.6)'; x.lineWidth = 3; x.beginPath(); x.moveTo(70, 262); x.lineTo(-52, 1240); x.stroke(); x.strokeStyle = 'rgba(110,160,190,0.22)'; x.lineWidth = 2; x.beginPath(); x.moveTo(76, 262); x.lineTo(-46, 1240); x.stroke();
        x.fillStyle = '#04070a'; ellipse(x, 14, 1050, 26, 40, 0.12); x.fill(); x.strokeStyle = 'rgba(100,150,180,0.4)'; x.lineWidth = 2; x.stroke(); for (let i = 0; i < 5; i++) { x.strokeStyle = 'rgba(100,150,180,0.25)'; x.beginPath(); x.moveTo(-4, 1026 + i * 12); x.lineTo(32, 1026 + i * 12); x.stroke(); }
        x.fillStyle = lg(x, 1010, 0, 1230, 0, [[0, '#0a1016'], [0.1, '#22333f'], [0.3, '#101820'], [1, '#05080c']]); x.beginPath(); x.moveTo(1011, 245); x.lineTo(1230, 250); x.lineTo(1230, 1240); x.lineTo(1076, 1240); x.fill();
        // side glass sliver at the far left: wet, dark, a little sodium
        x.fillStyle = lg(x, -150, 500, -150, 1100, [[0, '#0a1a2a'], [1, '#050b12']]); x.beginPath(); x.moveTo(-150, 380); x.lineTo(-10, 330); x.lineTo(-100, 1140); x.lineTo(-150, 1150); x.fill(); x.strokeStyle = ink; x.lineWidth = 6; x.beginPath(); x.moveTo(-10, 330); x.lineTo(-100, 1140); x.stroke();
        // sun visors folded against the roof
        for (const [vx0, vx1, vy] of [[150, 560, 150], [640, 1040, 142]]) { x.fillStyle = lg(x, 0, vy - 30, 0, vy + 100, [[0, '#0a0f15'], [0.75, '#18232d'], [1, '#22323f']]); x.beginPath(); x.moveTo(vx0 + 14, vy - 6); x.lineTo(vx1 - 14, vy - 12); x.quadraticCurveTo(vx1, vy - 10, vx1 + 4, vy + 6); x.lineTo(vx1 + 18, vy + 84); x.quadraticCurveTo(vx1 + 18, vy + 100, vx1 + 2, vy + 101); x.lineTo(vx0 - 4, vy + 108); x.quadraticCurveTo(vx0 - 18, vy + 106, vx0 - 16, vy + 92); x.lineTo(vx0, vy + 6); x.quadraticCurveTo(vx0 + 2, vy - 6, vx0 + 14, vy - 6); x.closePath(); x.fill(); x.strokeStyle = ink; x.lineWidth = 4; x.stroke();
            x.strokeStyle = 'rgba(126,180,214,0.4)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(vx0 - 6, vy + 101); x.lineTo(vx1 + 6, vy + 94); x.stroke(); x.setLineDash([7, 7]); x.strokeStyle = 'rgba(150,180,200,0.22)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(vx0 + 4, vy + 88); x.lineTo(vx1 + 6, vy + 82); x.stroke(); x.setLineDash([]);
            x.fillStyle = '#05080b'; x.beginPath(); x.roundRect(vx0 + 30, vy - 16, 46, 22, 6); x.fill(); x.beginPath(); x.roundRect(vx1 - 80, vy - 20, 46, 22, 6); x.fill(); }
        // dome light / mirror mount
        x.fillStyle = '#05080b'; x.beginPath(); x.roundRect(566, 140, 150, 76, 16); x.fill(); x.strokeStyle = 'rgba(100,150,180,0.35)'; x.lineWidth = 2; x.stroke(); x.fillStyle = 'rgba(120,170,200,0.12)'; x.beginPath(); x.roundRect(584, 156, 50, 40, 8); x.fill(); x.beginPath(); x.roundRect(648, 156, 50, 40, 8); x.fill();
        // ---- the dash: top pad (seen at a grazing angle under the glass), brow, front face
        x.fillStyle = lg(x, 0, 1150, 0, 1262, [[0, '#0a1622'], [0.5, '#101e2b'], [1, '#1c3040']]); x.beginPath(); x.moveTo(-150, 1215); x.quadraticCurveTo(540, 1168, 1230, 1210); x.lineTo(1230, 1290); x.lineTo(-150, 1290); x.fill();
        x.strokeStyle = 'rgba(126,190,220,0.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(-150, 1215); x.quadraticCurveTo(540, 1168, 1230, 1210); x.stroke();
        // defroster grille slots along the base of the glass
        for (let i = 0; i < 26; i++) { const u = i / 25, xx = 80 + u * 920, yy = 1207 - 26 * Math.sin(u * Math.PI) + 16; x.fillStyle = 'rgba(0,2,5,0.7)'; x.beginPath(); x.roundRect(xx - 13, yy, 26, 5, 2); x.fill(); }
        x.fillStyle = lg(x, 0, 1250, 0, 2070, [[0, '#16222d'], [0.06, '#0d151c'], [0.5, '#080d12'], [1, '#040608']]); x.beginPath(); x.moveTo(-150, 1268); x.bezierCurveTo(60, 1252, 170, 1262, 236, 1246); x.bezierCurveTo(330, 1150, 750, 1150, 846, 1246); x.bezierCurveTo(930, 1262, 1080, 1250, 1230, 1262); x.lineTo(1230, 2070); x.lineTo(-150, 2070); x.closePath(); x.fill(); x.strokeStyle = ink; x.lineWidth = 6; x.stroke();
        x.strokeStyle = 'rgba(140,200,230,0.5)'; x.lineWidth = 3; x.beginPath(); x.moveTo(-150, 1274); x.bezierCurveTo(60, 1258, 170, 1268, 238, 1252); x.bezierCurveTo(332, 1157, 748, 1157, 844, 1252); x.bezierCurveTo(930, 1268, 1080, 1256, 1230, 1268); x.stroke();
        // stitched seam on the pad
        x.setLineDash([10, 9]); x.strokeStyle = 'rgba(150,180,200,0.28)'; x.lineWidth = 2; x.beginPath(); x.moveTo(-150, 1296); x.bezierCurveTo(60, 1282, 180, 1290, 226, 1280); x.moveTo(858, 1280); x.bezierCurveTo(930, 1290, 1080, 1280, 1230, 1290); x.stroke(); x.setLineDash([]);
        // binnacle cavity
        x.fillStyle = lg(x, 0, 1230, 0, 1660, [[0, '#010203'], [0.3, '#04080b'], [1, '#070d12']]); x.beginPath(); x.moveTo(246, 1330); x.bezierCurveTo(330, 1206, 750, 1206, 836, 1330); x.lineTo(826, 1650); x.lineTo(256, 1650); x.closePath(); x.fill(); x.strokeStyle = ink; x.lineWidth = 5; x.stroke();
        x.strokeStyle = 'rgba(60,200,220,0.25)'; x.lineWidth = 2; x.beginPath(); x.moveTo(254, 1332); x.bezierCurveTo(336, 1216, 746, 1216, 828, 1332); x.stroke();
        // left: vent, light switch, door meeting line. right: centre stack
        ptCarVent(x, 110, 1372, 190, 96); 
        x.fillStyle = rg(x, 96, 1520, 4, 46, [[0, '#2a3a46'], [0.7, '#0c1218'], [1, '#030507']]); ellipse(x, 100, 1524, 44, 44); x.fill(); x.strokeStyle = ink; x.lineWidth = 3; x.stroke(); x.strokeStyle = 'rgba(80,210,225,0.7)'; x.lineWidth = 3; x.beginPath(); x.moveTo(100, 1486); x.lineTo(100, 1502); x.stroke();
        for (let i = 0; i < 5; i++) { const a = -2.3 + i * 0.36; x.fillStyle = 'rgba(80,210,225,0.55)'; ellipse(x, 100 + Math.cos(a) * 60, 1524 + Math.sin(a) * 60, 3, 3); x.fill(); }
        ptCarVent(x, 990, 1352, 220, 92, '#ffb060');
        x.strokeStyle = 'rgba(0,0,0,0.7)'; x.lineWidth = 4; x.beginPath(); x.moveTo(876, 1290); x.lineTo(866, 2070); x.stroke(); x.strokeStyle = 'rgba(100,150,180,0.18)'; x.lineWidth = 2; x.beginPath(); x.moveTo(881, 1290); x.lineTo(871, 2070); x.stroke();
        // infotainment screen (dim night mode): a map line, a few tiles
        x.fillStyle = '#020406'; x.beginPath(); x.roundRect(900, 1500, 360, 250, 14); x.fill(); x.strokeStyle = 'rgba(90,130,150,0.45)'; x.lineWidth = 2; x.stroke();
        x.fillStyle = lg(x, 900, 1500, 1200, 1750, [[0, '#07202a'], [1, '#04121a']]); x.beginPath(); x.roundRect(912, 1512, 340, 226, 8); x.fill();
        x.strokeStyle = 'rgba(60,200,220,0.45)'; x.lineWidth = 5; x.beginPath(); x.moveTo(930, 1720); x.bezierCurveTo(990, 1640, 1010, 1640, 1050, 1580); x.lineTo(1130, 1530); x.stroke(); x.strokeStyle = 'rgba(60,200,220,0.2)'; x.lineWidth = 2; for (const [a, b, c, e] of [[920, 1600, 1250, 1640], [960, 1512, 1010, 1738], [1090, 1512, 1160, 1738], [920, 1680, 1250, 1570]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, e); x.stroke(); }
        x.fillStyle = '#ffb060'; x.beginPath(); x.moveTo(1050, 1566); x.lineTo(1062, 1592); x.lineTo(1050, 1585); x.lineTo(1038, 1592); x.fill();
        for (let i = 0; i < 4; i++) { x.fillStyle = '#0b1319'; x.beginPath(); x.roundRect(906 + i * 84, 1772, 70, 40, 8); x.fill(); x.strokeStyle = 'rgba(90,130,150,0.4)'; x.lineWidth = 1.5; x.stroke(); x.fillStyle = 'rgba(80,210,225,0.5)'; x.fillRect(930 + i * 84, 1790, 22, 3); }
        x.fillStyle = rg(x, 990, 1880, 4, 50, [[0, '#2a3a46'], [0.7, '#0c1218'], [1, '#030507']]); ellipse(x, 990, 1884, 46, 46); x.fill(); x.strokeStyle = ink; x.lineWidth = 3; x.stroke();
        // steering column shroud
        x.fillStyle = lg(x, 0, 1600, 0, 2070, [[0, '#0b1218'], [1, '#030507']]); x.beginPath(); x.moveTo(380, 1640); x.lineTo(700, 1640); x.lineTo(760, 2070); x.lineTo(320, 2070); x.fill();
        // stalks
        for (const sgn of [-1, 1]) { x.save(); x.translate(540 + sgn * 250, 1700); x.rotate(sgn * 0.2); x.fillStyle = lg(x, 0, -16, 0, 16, [[0, '#26353f'], [1, '#080c10']]); x.beginPath(); x.roundRect(sgn > 0 ? 0 : -260, -15, 260, 30, 14); x.fill(); x.strokeStyle = ink; x.lineWidth = 3; x.stroke(); x.fillStyle = 'rgba(150,200,220,0.5)'; x.fillRect(sgn > 0 ? 200 : -220, -4, 20, 3); x.restore(); }
    });
}
// o: wheelRot, speedo 0..1, rpm 0..1, hazard 0..1, dashGlow 0..1, head/headX (rim light on the cabin), afterWheel(ctx, geo), mirror (0..1 light in the mirror)
function ptCarCabin(ctx, t, o = {}) {
    const C = PT_CAR, hg = ptCarHeadGeo(o), dg = o.dashGlow ?? 1, hz = clamp(o.hazard ?? 0), sp = clamp(o.speedo ?? 0.45);
    const geo = { wheel: Object.assign({}, C.wheel, { rot: o.wheelRot || 0 }), vp: { x: C.vpx + (o.vpx || 0), y: C.vpy }, glass: C.glass.slice(), pivots: C.wipers.map(w => ({ x: w.px, y: w.py, r0: w.r0, r1: w.r1 })), hazardBtn: { x: 975, y: 1452 }, mirror: { x: 742, y: 338, w: 330, h: 104 }, head: hg };
    ctx.save();
    ctx.drawImage(ptCarCabinStatic(), -150, -150);
    // ---- rear-view mirror: housing, and in it the wet rear window with a couple of lights far behind
    ctx.save(); ctx.translate(742, 338); ctx.rotate(-0.035);
    ctx.fillStyle = '#04070a'; ctx.beginPath(); ctx.moveTo(-40, -112); ctx.lineTo(-10, -112); ctx.lineTo(6, -50); ctx.lineTo(-34, -50); ctx.fill();
    ctx.fillStyle = '#05080b'; ctx.beginPath(); ctx.roundRect(-176, -60, 352, 120, 30); ctx.fill(); ctx.strokeStyle = '#010203'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = 'rgba(126,180,214,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(-173, -57, 346, 114, 28); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.roundRect(-162, -47, 324, 94, 20); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, -47, 0, 47, [[0, '#070c12'], [0.3, '#0e2233'], [0.75, '#0a1826'], [1, '#04070b']]); ctx.fillRect(-170, -50, 340, 100);
    ctx.fillStyle = '#04070a'; ctx.beginPath(); ctx.roundRect(-150, 12, 96, 60, 16); ctx.fill(); ctx.beginPath(); ctx.roundRect(54, 12, 96, 60, 16); ctx.fill(); ctx.fillRect(-170, 30, 340, 30);
    for (let i = 0; i < 5; i++) { const ph = (t * 0.22 * ptCarNum(o.speed, t, 1) + hash(i * 3.3)) % 1, x = (hash(i * 7.1) - 0.5) * 200 * (1 - ph * 0.7), y = -8 - 14 * ph, a = (1 - ph) * 0.8 * clamp(ph * 8); glow(ctx, x, y, 16 - 10 * ph, i % 2 ? '#ffa64a' : '#ff5a40', a); }
    for (let i = 0; i < 14; i++) { ctx.fillStyle = 'rgba(160,210,240,0.25)'; ellipse(ctx, -150 + hash(i * 1.9) * 300, -40 + hash(i * 4.3) * 48, 1.5 + hash(i) * 2, 2 + hash(i) * 3); ctx.fill(); }
    if (o.mirror) { ctx.fillStyle = `rgba(190,225,250,${0.5 * o.mirror})`; ctx.fillRect(-170, -50, 340, 100); }
    ctx.fillStyle = lg(ctx, -160, -47, 60, 47, [[0, 'rgba(180,220,245,0.16)'], [0.4, 'rgba(180,220,245,0.02)'], [1, 'rgba(180,220,245,0)']]); ctx.fillRect(-170, -50, 340, 100);
    ctx.restore(); ctx.restore();
    // ---- instruments
    ctx.save(); ctx.beginPath(); ctx.moveTo(246, 1330); ctx.bezierCurveTo(330, 1206, 750, 1206, 836, 1330); ctx.lineTo(826, 1650); ctx.lineTo(256, 1650); ctx.closePath(); ctx.clip();
    glow(ctx, 540, 1480, 420, '#1c8ea0', 0.20 * dg);
    ptCarGauge(ctx, 392, 1476, 118, sp, { n: 6, step: 40, unit: 'km/h', red: 1, glow: dg });
    ptCarGauge(ctx, 688, 1476, 118, clamp(o.rpm ?? 0.22 + 0.33 * sp + 0.01 * Math.sin(t * 5)), { n: 8, step: 1, unit: '×1000', red: 0.8, glow: dg });
    // centre display: gear, temperature bar, range, and the tell-tales
    ctx.fillStyle = '#03090d'; ctx.beginPath(); ctx.roundRect(496, 1408, 88, 150, 10); ctx.fill(); ctx.strokeStyle = col('#35d6e6', 0.35 * dg); ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = col('#bff6ff', 0.9 * dg); ctx.font = '700 44px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('D', 540, 1446);
    ctx.font = '500 17px Inter, sans-serif'; ctx.fillStyle = col('#6fd3df', 0.85 * dg); ctx.fillText('4°C', 540, 1494); ctx.fillText('21:47', 540, 1520);
    for (let i = 0; i < 8; i++) { ctx.fillStyle = col(i < 5 ? '#35d6e6' : '#16404a', 0.8 * dg); ctx.fillRect(506 + i * 9, 1536, 6, 10); }
    ctx.fillStyle = col('#ffb24a', 0.8 * dg); ctx.beginPath(); ctx.moveTo(470, 1612); ctx.lineTo(480, 1596); ctx.lineTo(490, 1612); ctx.fill(); ctx.fillStyle = col('#3fe08a', 0.8 * dg); ctx.beginPath(); ctx.roundRect(586, 1598, 20, 13, 3); ctx.fill();
    // the turn arrows flash with the hazards
    for (const sgn of [-1, 1]) { const ax = 540 + sgn * 150, ay = 1352; ctx.fillStyle = hz > 0.05 ? col('#4dff8a', 0.25 + 0.75 * hz) : 'rgba(30,70,50,0.55)'; ctx.beginPath(); ctx.moveTo(ax + sgn * 20, ay); ctx.lineTo(ax, ay - 15); ctx.lineTo(ax, ay - 6); ctx.lineTo(ax - sgn * 18, ay - 6); ctx.lineTo(ax - sgn * 18, ay + 6); ctx.lineTo(ax, ay + 6); ctx.lineTo(ax, ay + 15); ctx.fill(); if (hz > 0.05) glow(ctx, ax, ay, 46, '#4dff8a', 0.5 * hz); }
    ctx.restore();
    // ---- hazard switch: the red triangle, alive when o.hazard
    { const hx = geo.hazardBtn.x, hy = geo.hazardBtn.y; ctx.fillStyle = '#05080b'; ctx.beginPath(); ctx.roundRect(hx - 62, hy - 44, 124, 88, 16); ctx.fill(); ctx.strokeStyle = 'rgba(100,150,180,0.5)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = col(mix('#3a0d0a', '#ff3a26', 0.25 + 0.75 * hz)); ctx.beginPath(); ctx.roundRect(hx - 52, hy - 35, 104, 70, 11); ctx.fill();
        ctx.strokeStyle = col(mix('#ff8a70', '#fff2ea', hz), 0.55 + 0.45 * hz); ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(hx, hy - 22); ctx.lineTo(hx + 26, hy + 20); ctx.lineTo(hx - 26, hy + 20); ctx.closePath(); ctx.stroke(); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(hx, hy - 6); ctx.lineTo(hx + 11, hy + 12); ctx.lineTo(hx - 11, hy + 12); ctx.closePath(); ctx.stroke();
        if (hz > 0.01) { glow(ctx, hx, hy, 150, '#ff2a1a', 0.55 * hz); glow(ctx, hx, hy, 420, '#ff2a1a', 0.16 * hz); } }
    // ambient glows painted on the dash (instrument spill, footwell)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ptCarGlowE(ctx, 540, 1640, 560, 230, '#16889a', 0.14 * dg); ptCarGlowE(ctx, 1080, 1625, 230, 200, '#17a0b0', 0.16 * dg); ptCarGlowE(ctx, 100, 1524, 120, 120, '#17a0b0', 0.10 * dg); ctx.restore();
    // ---- wheel
    ptCarWheel(ctx, geo.wheel, { key: clamp(0.45 + hg.k * 0.9) });
    if (o.afterWheel) { ctx.save(); o.afterWheel(ctx, geo); ctx.restore(); }
    // ---- light from outside falling into the cabin: the oncoming car rakes the dash top, pillars and wheel
    if (hg.k > 0.05) { const k = hg.k; ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.save(); ctx.beginPath(); ctx.moveTo(-150, 1215); ctx.quadraticCurveTo(540, 1168, 1230, 1210); ctx.lineTo(1230, 1400); ctx.lineTo(-150, 1400); ctx.clip(); ctx.fillStyle = lg(ctx, 0, 1170, 0, 1380, [[0, `rgba(170,215,250,${0.55 * k})`], [0.4, `rgba(170,215,250,${0.3 * k})`], [1, 'rgba(170,215,250,0)']]); ctx.fillRect(-150, 1160, 1380, 240); ctx.restore();
        ctx.fillStyle = rg(ctx, hg.x, hg.y, 0, 700 + 1300 * k, [[0, `rgba(190,225,250,${0.3 * k * k})`], [0.5, `rgba(150,200,240,${0.13 * k * k})`], [1, 'rgba(150,200,240,0)']]); ctx.fillRect(-150, -150, 1380, 2220);
        const w = smooth(span(k, 0.8, 1)); if (w > 0) { ctx.fillStyle = `rgba(215,236,252,${0.22 * w})`; ctx.fillRect(-150, -150, 1380, 2220); } ctx.restore(); }
    // hazard pulse washing the cabin red
    if (hz > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, 975, 1452, 0, 1300, [[0, `rgba(255,40,24,${0.20 * hz})`], [1, 'rgba(255,40,24,0)']]); ctx.fillRect(-150, -150, 1380, 2220); ctx.restore(); }
    // depth: the bottom of the cabin falls into shadow
    ctx.fillStyle = lg(ctx, 0, 1500, 0, 2070, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.5)']]); ctx.fillRect(-150, 1500, 1380, 570);
    ctx.restore();
    return geo;
}
function ptCarPOV(ctx, t, o = {}) {
    ptCarRoad(ctx, t, o); const g = ptCarGlass(ctx, t, o), geo = ptCarCabin(ctx, t, o); geo.sweep = g.sweep; return geo;
}
PT_LAB.pov = (ctx, t, a) => ptCarPOV(ctx, t, Object.assign({ wipe: 0.5 + 0.5 * Math.sin(t * 3.6), wipeDir: Math.cos(t * 3.6) >= 0 ? 1 : -1 }, a));

// ================================================================================================ reverse angle
function ptCarFrontGlassPath(ctx) { ctx.beginPath(); ctx.moveTo(104, 276); ctx.quadraticCurveTo(540, 226, 976, 276); ctx.lineTo(1150, 1812); ctx.lineTo(-70, 1812); ctx.closePath(); }
// a defocused point of light
function ptCarBokeh(ctx, x, y, r, c, a) { if (a <= 0.004) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col(c, 0.8 * a); ellipse(ctx, x, y, r, r); ctx.fill(); ctx.strokeStyle = col('#ffe6c0', 0.5 * a); ctx.lineWidth = Math.max(1, r * 0.12); ctx.stroke(); ctx.restore(); glow(ctx, x, y, r * 3.2, c, 0.6 * a); }
// o: speed, wipe/wipeDir/wipeLast, head 0..1 (oncoming light from the front), headSide (-1 left .. 1 right, default -0.7), wheelRot, drops, lamps (0..1 passing street lamps), hazard, afterWheel(ctx, geo)
function ptCarFront(ctx, t, o = {}, drawDriver) {
    const sp = ptCarNum(o.speed, t, 1), hk = clamp(o.head ?? 0), hs = o.headSide ?? -0.7, lampsK = o.lamps ?? 1, dg = o.dashGlow ?? 1, hz = clamp(o.hazard ?? 0);
    const G = { cx: 540, cy: 1905, rx: 470, ry: 440, rim: 54, rot: o.wheelRot || 0 }, W = ptCarWiperCfg(o, [{ px: 935, py: 1812, r0: 170, r1: 700 }, { px: 430, py: 1812, r0: 170, r1: 680 }], -1);
    // passing street lamps: phase u 0..1 for each of three, used for the bokeh behind, the bands on the glass and the light on the face
    const lampU = i => ((t * 0.42 * sp + i / 3) % 1 + 1) % 1; let lampNow = 0; for (let i = 0; i < 3; i++) { const u = lampU(i); lampNow = Math.max(lampNow, Math.pow(Math.sin(Math.PI * clamp((u - 0.25) / 0.5)), 2)); } lampNow *= lampsK;
    ctx.save();
    ctx.save(); ptCarFrontGlassPath(ctx); ctx.clip();
    // ---- the cabin behind the driver
    ctx.fillStyle = lg(ctx, 0, 240, 0, 1820, [[0, '#070b11'], [0.4, '#05080d'], [1, '#030509']]); ctx.fillRect(-150, 200, 1380, 1700);
    // headliner ribs toward the rear window
    for (let i = 0; i < 6; i++) { ctx.strokeStyle = `rgba(70,100,125,${0.07 + 0.02 * i})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(100 + i * 18, 290 + i * 22); ctx.quadraticCurveTo(540, 262 + i * 24, 980 - i * 18, 290 + i * 22); ctx.stroke(); }
    // rear window: the wet night falling away behind the car
    const rw = () => { ctx.beginPath(); ctx.moveTo(250, 432); ctx.quadraticCurveTo(540, 414, 830, 432); ctx.quadraticCurveTo(856, 434, 864, 456); ctx.lineTo(912, 640); ctx.quadraticCurveTo(540, 664, 168, 640); ctx.lineTo(216, 456); ctx.quadraticCurveTo(224, 434, 250, 432); ctx.closePath(); };
    ctx.save(); rw(); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, 420, 0, 660, [[0, '#071120'], [0.5, '#0e2538'], [0.62, '#14354a'], [0.66, '#0a1826'], [1, '#050b14']]); ctx.fillRect(150, 410, 780, 260);
    ctx.fillStyle = '#060e18'; ctx.beginPath(); ctx.moveTo(150, 575); for (let x = 150; x <= 930; x += 20) ctx.lineTo(x, 566 - 30 * fbm(x * 0.012 - t * 0.05 * sp, 4) - 26 * Math.abs(x - 540) / 390); ctx.lineTo(930, 600); ctx.lineTo(150, 600); ctx.fill();
    ctx.fillStyle = 'rgba(180,215,235,0.35)'; ctx.beginPath(); ctx.moveTo(538, 578); ctx.lineTo(542, 578); ctx.lineTo(600, 670); ctx.lineTo(560, 670); ctx.fill();
    for (let i = 0; i < 9; i++) { const u = ((t * 0.5 * sp + i / 9 + 0.07 * hash(i)) % 1 + 1) % 1, side = i % 2 ? 1 : -1, near = Math.pow(1 - u, 1.8), x = 540 + side * (30 + 330 * near), y = 560 - 110 * near, r = 4 + 19 * near, a = clamp(u * 12) * (0.3 + 0.5 * near) * lampsK;
        ptCarBokeh(ctx, x, y, r, '#ffa64a', a); ptCarGlowE(ctx, 540 + side * (20 + 200 * near), 600 + 50 * near, 6 + 16 * near, 30 + 40 * near, '#ffa64a', 0.4 * a); }
    for (let i = 0; i < 3; i++) { const u = ((t * 0.16 * sp + i / 3 + 0.2) % 1 + 1) % 1, x = 540 - 36 - 120 * u, y = 584 + 10 * u, r = 5 + 9 * (1 - u); ptCarBokeh(ctx, x, y, r, '#ff4030', 0.8 * (1 - u) * clamp(u * 10)); ptCarBokeh(ctx, x + 22 + 8 * (1 - u), y, r, '#ff4030', 0.8 * (1 - u) * clamp(u * 10)); }
    ctx.strokeStyle = 'rgba(190,120,60,0.10)'; ctx.lineWidth = 1.5; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(180, 448 + i * 16); ctx.quadraticCurveTo(540, 438 + i * 17, 900, 448 + i * 16); ctx.stroke(); }
    ptCarDrops(ctx, t + 40, { seed: 977, n: 90, box: [170, 420, 910, 660], W: null, size: 0.55, light: { x: 540, y: 520, k: 0.25 + 0.4 * lampNow, r: 500, c: '#ffb868' } });
    ctx.restore(); ctx.strokeStyle = '#010203'; ctx.lineWidth = 7; rw(); ctx.stroke(); ctx.strokeStyle = 'rgba(110,160,190,0.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(172, 646); ctx.quadraticCurveTo(540, 670, 908, 646); ctx.stroke();
    // side windows and B-pillars
    for (const sgn of [-1, 1]) { const X = x => 540 + sgn * x; ctx.fillStyle = lg(ctx, 0, 430, 0, 800, [[0, '#0a1a2a'], [1, '#06101a']]); ctx.beginPath(); ctx.moveTo(X(420), 440); ctx.lineTo(X(700), 400); ctx.lineTo(X(700), 830); ctx.lineTo(X(452), 800); ctx.fill();
        const u = ((t * 0.5 * sp + (sgn > 0 ? 0.3 : 0)) % 1 + 1) % 1; ctx.save(); ctx.beginPath(); ctx.moveTo(X(420), 440); ctx.lineTo(X(700), 400); ctx.lineTo(X(700), 830); ctx.lineTo(X(452), 800); ctx.clip(); ptCarGlowE(ctx, X(700 - 330 * u), 560, 90, 170, '#ffa64a', 0.5 * Math.sin(Math.PI * u) * lampsK); ptCarDrops(ctx, t + 11 * sgn, { seed: 400 + sgn, n: 26, box: [Math.min(X(420), X(700)), 420, Math.max(X(420), X(700)), 820], size: 0.8 }); ctx.restore();
        ctx.fillStyle = lg(ctx, X(380), 0, X(470), 0, [[0, '#0c131b'], [0.5, '#17232e'], [1, '#070b10']]); ctx.beginPath(); ctx.moveTo(X(388), 330); ctx.lineTo(X(432), 320); ctx.lineTo(X(470), 1300); ctx.lineTo(X(404), 1300); ctx.fill(); ctx.strokeStyle = '#010203'; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = '#04070a'; ctx.beginPath(); ctx.roundRect(X(425) - 13, 690, 26, 70, 8); ctx.fill(); ctx.strokeStyle = 'rgba(110,160,190,0.35)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    // rear bench: backrest top and two headrests
    ctx.fillStyle = lg(ctx, 0, 640, 0, 1000, [[0, '#101922'], [0.2, '#0a1017'], [1, '#05080c']]); ctx.beginPath(); ctx.moveTo(130, 690); ctx.quadraticCurveTo(540, 650, 950, 690); ctx.lineTo(960, 1400); ctx.lineTo(120, 1400); ctx.fill(); ctx.strokeStyle = 'rgba(110,160,190,0.22)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(130, 690); ctx.quadraticCurveTo(540, 650, 950, 690); ctx.stroke();
    for (const hx of [262, 818]) { ctx.fillStyle = lg(ctx, 0, 590, 0, 700, [[0, '#18242f'], [1, '#090e14']]); ctx.beginPath(); ctx.roundRect(hx - 70, 596, 140, 96, 30); ctx.fill(); ctx.strokeStyle = '#010203'; ctx.lineWidth = 3.5; ctx.stroke(); ctx.strokeStyle = `rgba(255,170,90,${0.12 + 0.3 * lampNow})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(hx - 50, 602); ctx.quadraticCurveTo(hx, 594, hx + 50, 602); ctx.stroke(); }
    // the driver's seat: posts, headrest, shoulders of the backrest
    ctx.fillStyle = '#1b262f'; ctx.fillRect(470, 790, 14, 150); ctx.fillRect(596, 790, 14, 150);
    ctx.fillStyle = lg(ctx, 0, 560, 0, 860, [[0, '#1b2833'], [0.5, '#111a22'], [1, '#080c11']]); ctx.beginPath(); ctx.moveTo(400, 610); ctx.quadraticCurveTo(404, 556, 470, 550); ctx.lineTo(610, 550); ctx.quadraticCurveTo(676, 556, 680, 610); ctx.lineTo(668, 800); ctx.quadraticCurveTo(662, 850, 610, 852); ctx.lineTo(470, 852); ctx.quadraticCurveTo(418, 850, 412, 800); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#010203'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = `rgba(255,170,90,${0.10 + 0.4 * lampNow})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(420, 590); ctx.quadraticCurveTo(424, 566, 470, 560); ctx.lineTo(610, 560); ctx.quadraticCurveTo(656, 566, 660, 590); ctx.stroke();
    ctx.setLineDash([8, 7]); ctx.strokeStyle = 'rgba(150,180,200,0.22)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(432, 640); ctx.lineTo(440, 800); ctx.moveTo(648, 640); ctx.lineTo(640, 800); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = lg(ctx, 0, 900, 0, 1820, [[0, '#16212b'], [0.25, '#0d141b'], [1, '#05080c']]); ctx.beginPath(); ctx.moveTo(190, 1820); ctx.bezierCurveTo(176, 1300, 196, 1010, 300, 950); ctx.bezierCurveTo(400, 910, 680, 910, 780, 950); ctx.bezierCurveTo(884, 1010, 904, 1300, 890, 1820); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#010203'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = 'rgba(110,160,190,0.28)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(206, 1500); ctx.bezierCurveTo(196, 1200, 220, 1020, 306, 962); ctx.bezierCurveTo(400, 922, 680, 922, 774, 962); ctx.stroke();
    for (const sgn of [-1, 1]) { ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(540 + sgn * 250, 980); ctx.bezierCurveTo(540 + sgn * 300, 1200, 540 + sgn * 290, 1500, 540 + sgn * 270, 1820); ctx.stroke(); }
    // seat belt guide from the B-pillar (screen right = the driver's door side)
    ctx.strokeStyle = '#1d2a35'; ctx.lineWidth = 34; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(968, 720); ctx.lineTo(820, 1010); ctx.stroke(); ctx.strokeStyle = 'rgba(120,170,200,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(953, 714); ctx.lineTo(806, 1002); ctx.stroke();
    // cabin light: cyan from the dash below, sodium sweeping through as lamps pass, the headlights from ahead
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ctx, 0, 1000, 0, 1820, [[0, 'rgba(40,180,200,0)'], [1, `rgba(40,180,200,${0.16 * dg})`]]); ctx.fillRect(-150, 1000, 1380, 820);
    ptCarGlowE(ctx, 540, 760, 620, 520, '#ff9a48', 0.12 * lampNow); if (hk > 0) ptCarGlowE(ctx, 540 + hs * 300, 900, 900, 900, '#a8d4f8', 0.35 * hk); ctx.restore();
    if (drawDriver) { ctx.save(); drawDriver(ctx, { lamp: lampNow, head: hk }); ctx.restore(); }
    // ---- steering wheel (its back, towards us), hands hook, then the dash top between the wheel and the glass
    ptCarWheel(ctx, G, { key: clamp(0.3 + hk * 0.8 + 0.2 * lampNow) });
    const geo = { wheel: Object.assign({}, G), glass: [60, 250, 1020, 1800], faceLight: { x: hs, k: hk, lamp: lampNow }, pivots: W.list.map(w => ({ x: w.px, y: w.py, r0: w.r0, r1: w.r1 })) };
    if (o.afterWheel) { ctx.save(); o.afterWheel(ctx, geo); ctx.restore(); }
    ctx.fillStyle = lg(ctx, 0, 1640, 0, 1830, [[0, '#18242e'], [0.2, '#0c1219'], [1, '#05080c']]); ctx.beginPath(); ctx.moveTo(-150, 1736); ctx.bezierCurveTo(100, 1716, 210, 1730, 270, 1706); ctx.bezierCurveTo(370, 1632, 710, 1632, 810, 1706); ctx.bezierCurveTo(870, 1730, 980, 1716, 1230, 1736); ctx.lineTo(1230, 1840); ctx.lineTo(-150, 1840); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#010203'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = col('#3fd0dd', 0.35 * dg + 0.1); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-150, 1742); ctx.bezierCurveTo(100, 1722, 210, 1736, 272, 1712); ctx.bezierCurveTo(372, 1639, 708, 1639, 808, 1712); ctx.bezierCurveTo(870, 1736, 980, 1722, 1230, 1742); ctx.stroke();
    glow(ctx, 540, 1700, 330, '#25b8c8', 0.22 * dg); if (hz > 0) glow(ctx, 250, 1720, 300, '#ff2a1a', 0.4 * hz);
    for (let i = 0; i < 22; i++) { ctx.fillStyle = 'rgba(0,2,5,0.7)'; ctx.beginPath(); ctx.roundRect(60 + i * 44, 1778, 28, 6, 3); ctx.fill(); }
    // ---- the glass in front of everything: sheen, the sliding reflections of street lamps, drops, the blades
    ctx.fillStyle = lg(ctx, 0, 250, 0, 1100, [[0, 'rgba(110,165,205,0.30)'], [0.3, 'rgba(90,140,180,0.10)'], [1, 'rgba(90,140,180,0)']]); ctx.fillRect(-150, 230, 1380, 900);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // clouds reflected in the upper glass (static, soft)
    for (let i = 0; i < 6; i++) ptCarGlowE(ctx, 120 + hash(i * 3.1) * 840, 300 + hash(i * 7.7) * 240, 260 + hash(i) * 200, 50 + hash(i * 2) * 40, '#4f7896', 0.16);
    for (let i = 0; i < 3; i++) { const u = lampU(i), y = lerp(1830, 180, Math.pow(u, 1.25)), a = Math.sin(Math.PI * u) * lampsK; ctx.save(); ctx.translate(540 + (i - 1) * 60, y); ctx.rotate(-0.1 + 0.05 * i); for (const bx of [-420, -140, 140, 420]) ptCarGlowE(ctx, bx, bx * 0.02, 520, 120 + 130 * (1 - u), '#ff9a48', 0.13 * a); ptCarGlowE(ctx, 80, -10, 900, 40 + 30 * (1 - u), '#ffc890', 0.07 * a); ctx.restore(); }
    if (hk > 0) { ctx.fillStyle = lg(ctx, 540 + hs * 760, 600, 540 - hs * 500, 1100, [[0, `rgba(215,236,255,${0.75 * hk})`], [0.3, `rgba(150,200,240,${0.35 * hk})`], [1, 'rgba(150,200,240,0)']]); ctx.fillRect(-150, 200, 1380, 1700);
        ptCarStar(ctx, 540 + hs * 620, 1240 - 300 * hk, 30 + 60 * hk, '#bfe2ff', hk * 0.8, { streak: 12, len: 1.4 }); const w = smooth(span(hk, 0.8, 1)); if (w > 0) { ctx.fillStyle = `rgba(230,244,255,${0.75 * w})`; ctx.fillRect(-150, 200, 1380, 1700); } }
    ctx.restore();
    if ((o.crack ?? 0) > 0) { const imp = o.impact || { x: 480, y: 760 }; ptCarCrack(ctx, clamp(o.crack), [-200, 180, 1280, 1880], [imp.x, imp.y], { key: 'f', lit: clamp(0.4 + hk), refract: o.refract, back: hk * 0.5 }); }
    ptCarDrops(ctx, t + 17, { seed: 613, n: Math.round(330 * (o.drops ?? 1)), box: [-40, 250, 1120, 1800], W, size: 1.15, light: { x: 540 + hs * 620 * (hk > 0.02 ? 1 : 0), y: hk > 0.02 ? 1000 : 1700 - 1400 * lampU(0), k: clamp(hk * 1.5 + 0.35 * lampNow + 0.12), r: 1300, c: hk > 0.1 ? '#bfe2ff' : '#ffc890' } });
    ptCarWipers(ctx, t, W, { lit: Math.max(hk, 0.3 * lampNow) });
    ctx.restore();
    // ---- the body around the glass: roof, A-pillars, cowl and bonnet, all wet
    ctx.beginPath(); ctx.rect(-150, -150, 1380, 2220); ctx.moveTo(104, 276); ctx.quadraticCurveTo(540, 226, 976, 276); ctx.lineTo(1150, 1812); ctx.lineTo(-70, 1812); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, -150, 0, 2070, [[0, '#0b1520'], [0.1, '#122434'], [0.14, '#0a141e'], [0.84, '#070d14'], [0.88, '#11202e'], [1, '#060b11']]); ctx.fill('evenodd');
    ctx.strokeStyle = '#010203'; ctx.lineWidth = 12; ptCarFrontGlassPath(ctx); ctx.stroke(); ctx.strokeStyle = 'rgba(40,60,76,0.9)'; ctx.lineWidth = 4; ctx.stroke();
    // roof: a long highlight and beads of water; pillars: a rim on the lamp side
    ctx.save(); ctx.beginPath(); ctx.rect(-150, -150, 1380, 420); ctx.clip(); ptCarGlowE(ctx, 540, 150, 700, 40, '#6ea6c8', 0.35 + 0.3 * lampNow); ptCarGlowE(ctx, 420, 196, 420, 12, '#d8eefa', 0.3 + 0.4 * lampNow); ctx.strokeStyle = 'rgba(150,200,230,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(60, 262); ctx.quadraticCurveTo(540, 204, 1020, 262); ctx.stroke(); ctx.restore();
    ptCarDrops(ctx, t + 70, { seed: 1203, n: 60, box: [-140, -100, 1220, 240], size: 0.9, light: { x: 540, y: 120, k: 0.3 + 0.5 * lampNow, r: 900, c: '#ffd0a0' } });
    for (const sgn of [-1, 1]) { ctx.strokeStyle = sgn < 0 ? `rgba(150,200,230,${0.35 + 0.4 * hk})` : `rgba(255,180,110,${0.12 + 0.45 * lampNow})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(540 + sgn * 460, 280); ctx.lineTo(540 + sgn * 640, 1812); ctx.stroke(); }
    // cowl and bonnet
    ctx.fillStyle = '#020407'; ctx.beginPath(); ctx.moveTo(-150, 1806); ctx.lineTo(1230, 1806); ctx.lineTo(1230, 1856); ctx.quadraticCurveTo(540, 1836, -150, 1856); ctx.fill();
    for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(40,60,76,0.8)'; ctx.fillRect(-140 + i * 35, 1822, 20, 5); }
    ctx.fillStyle = lg(ctx, 0, 1850, 0, 2070, [[0, '#1a3246'], [0.25, '#0c1a28'], [1, '#050a10']]); ctx.beginPath(); ctx.moveTo(-150, 1856); ctx.quadraticCurveTo(540, 1836, 1230, 1856); ctx.lineTo(1230, 2070); ctx.lineTo(-150, 2070); ctx.fill();
    ctx.strokeStyle = 'rgba(170,215,240,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-150, 1858); ctx.quadraticCurveTo(540, 1838, 1230, 1858); ctx.stroke();
    for (let i = 0; i < 3; i++) { const u = lampU(i); ptCarGlowE(ctx, 540 + (i - 1) * 90, lerp(2080, 1850, u), 420, 22, '#ffb060', 0.5 * Math.sin(Math.PI * u) * lampsK); }
    ptCarDrops(ctx, t + 90, { seed: 1500, n: 40, box: [-140, 1866, 1220, 2060], size: 1.2, light: { x: 540, y: 1900, k: 0.3 + 0.5 * lampNow, r: 900, c: '#ffd0a0' } });
    for (const w of W.list) { ctx.fillStyle = '#020407'; ellipse(ctx, w.px, w.py + 4, 30, 22); ctx.fill(); ctx.strokeStyle = 'rgba(120,170,200,0.4)'; ctx.lineWidth = 2; ctx.stroke(); }
    // falling rain in front of the car
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; for (let i = 0; i < 90; i++) { const sd = i * 31.7, cyc = t * (1.8 + hash(sd)) + hash(sd + 1), u = cyc % 1, gen = Math.floor(cyc), x = -150 + hash(sd + gen * 2.3) * 1380, y = -200 + u * 2400, L = 60 + hash(sd + 3) * 90; ctx.strokeStyle = `rgba(190,225,250,${0.10 + 0.25 * hk + 0.08 * lampNow})`; ctx.lineWidth = 1.4 + hash(sd + 4) * 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - L * 0.12, y + L); ctx.stroke(); } ctx.restore();
    ctx.restore();
    return geo;
}
PT_LAB.front = (ctx, t, a) => ptCarFront(ctx, t, Object.assign({ wipe: 0.5 + 0.5 * Math.sin(t * 3.6), wipeDir: Math.cos(t * 3.6) >= 0 ? 1 : -1 }, a), c => {
    if (typeof ttFace === 'function' && typeof DAVID !== 'undefined') { c.fillStyle = '#1c2a38'; c.beginPath(); c.moveTo(150, 1900); c.bezierCurveTo(170, 1300, 330, 1190, 540, 1180); c.bezierCurveTo(750, 1190, 910, 1300, 930, 1900); c.fill();
        ttFace(c, 540, 800, 1.25, DAVID, TT_EX.neutral, { x: -0.4, key: '#9fc4e8', amb: '#0a1020', rim: '#bfe0ff', rimK: 0.9, k: 0.8 }, t); } });

// ================================================================================================ the footwell
// a sneaker in profile, toe to the right. Local units: heel-back at (0,0), sole length 640; flex bends the forefoot at the ball (x = 430)
function ptCarShoe(ctx, flex, squash, Lt) {
    const B = (x, y) => { y *= (1 - 0.06 * squash); if (x <= 430) return [x, y]; const dx = x - 430, dy = y + 4, c = Math.cos(-flex), s = Math.sin(-flex); return [430 + dx * c - dy * s, -4 + dx * s + dy * c]; };
    const path = pts => { smoothPath(ctx, pts.map(p => B(p[0], p[1])), true, 0.5); };
    const line = (pts, close = false) => { smoothPath(ctx, pts.map(p => B(p[0], p[1])), close, 0.5); };
    // upper
    path([[-4, -30], [-12, -110], [2, -176], [20, -214], [52, -206], [96, -196], [150, -212], [206, -262], [236, -258], [300, -214], [372, -168], [452, -128], [540, -96], [606, -64], [634, -34], [600, -20], [300, -22]]);
    ctx.fillStyle = lg(ctx, 0, -260, 0, -20, [[0, '#3b4a5c'], [0.45, '#2a3646'], [1, '#161e29']]); ctx.fill(); ctx.strokeStyle = '#04070b'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.save(); ctx.clip();
    // panels: heel counter, eyestay, toe cap, side stripe
    ctx.fillStyle = '#1b2430'; path([[-14, -110], [2, -176], [20, -214], [60, -204], [84, -150], [96, -60], [80, -22], [-6, -24]]); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#222d3b'; path([[520, -104], [606, -64], [640, -30], [600, -16], [500, -20], [488, -60]]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e2835'; path([[196, -262], [240, -262], [306, -216], [378, -170], [456, -130], [440, -98], [360, -128], [280, -168], [200, -216]]); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(160,190,210,0.5)'; ctx.lineWidth = 9; line([[120, -150], [200, -80], [300, -44]]); ctx.stroke(); ctx.lineWidth = 9; line([[150, -168], [240, -100], [350, -52]]); ctx.stroke();
    // stitching
    ctx.setLineDash([7, 6]); ctx.strokeStyle = 'rgba(170,195,215,0.4)'; ctx.lineWidth = 2; line([[92, -190], [100, -120], [104, -40]]); ctx.stroke(); line([[500, -100], [478, -60], [492, -26]]); ctx.stroke(); line([[196, -206], [280, -158], [360, -118], [440, -88]]); ctx.stroke(); ctx.setLineDash([]);
    // light: key from the upper left (dash), rim along the top line
    ctx.fillStyle = lg(ctx, 100, -300, 300, 0, [[0, col(Lt.key, 0.4 * Lt.k)], [0.6, col(Lt.key, 0)]]); ctx.fillRect(-40, -300, 720, 320);
    if (Lt.red > 0) { ctx.fillStyle = lg(ctx, 660, -40, 300, -160, [[0, `rgba(255,50,30,${0.6 * Lt.red})`], [1, 'rgba(255,50,30,0)']]); ctx.fillRect(-40, -300, 720, 320); }
    ctx.restore();
    // laces
    for (let i = 0; i < 5; i++) { const u = i / 4, a = B(228 + u * 190, -246 + u * 112), b = B(214 + u * 196, -204 + u * 104); ctx.strokeStyle = '#04070b'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.strokeStyle = '#c9d6e0'; ctx.lineWidth = 7; ctx.stroke(); }
    ctx.strokeStyle = '#c9d6e0'; ctx.lineWidth = 6; ctx.beginPath(); const k0 = B(222, -250); ctx.moveTo(k0[0], k0[1]); ctx.bezierCurveTo(k0[0] - 50, k0[1] - 46, k0[0] - 90, k0[1] + 10, k0[0] - 30, k0[1] + 22); ctx.moveTo(k0[0], k0[1]); ctx.bezierCurveTo(k0[0] + 30, k0[1] - 60, k0[0] + 84, k0[1] - 30, k0[0] + 30, k0[1] + 4); ctx.stroke();
    // sole: midsole, outsole, tread
    path([[-10, -34], [-14, -6], [0, 2], [200, 4], [430, 2], [600, -2], [644, -14], [646, -36], [600, -22], [430, -20], [200, -24], [60, -30]]);
    ctx.fillStyle = lg(ctx, 0, -36, 0, 6, [[0, '#c8d4dc'], [0.55, '#8fa0ae'], [1, '#4c5a68']]); ctx.fill(); ctx.strokeStyle = '#04070b'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = 'rgba(20,30,42,0.6)'; ctx.lineWidth = 2.5; line([[-10, -12], [200, -8], [430, -9], [600, -12], [644, -24]]); ctx.stroke();
    for (let i = 0; i < 26; i++) { const a = B(8 + i * 24, 3), b = B(14 + i * 24, -6); ctx.strokeStyle = 'rgba(10,16,24,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    if (Lt.red > 0) { ctx.strokeStyle = `rgba(255,70,40,${0.8 * Lt.red})`; ctx.lineWidth = 5; line([[440, 4], [600, 0], [646, -14], [646, -36]]); ctx.stroke(); }
    ctx.strokeStyle = col(Lt.key, 0.55 * Lt.k); ctx.lineWidth = 4; line([[20, -212], [52, -204], [96, -194]]); ctx.stroke(); line([[240, -256], [300, -212], [372, -166], [452, -126], [540, -94]]); ctx.stroke();
    return B;
}
function ptCarPedalPad(ctx, w, h, red, key) {   // a pad seen edge-on in the shoe's frame: face up (toward the sole), steel back, rubber ridges
    ctx.fillStyle = lg(ctx, 0, 0, 0, h, [[0, '#2c3944'], [0.35, '#141b22'], [1, '#06090c']]); ctx.beginPath(); ctx.roundRect(-w / 2, 0, w, h, 9); ctx.fill(); ctx.strokeStyle = '#020305'; ctx.lineWidth = 5; ctx.stroke();
    for (let i = 0; i < 9; i++) { const x = -w / 2 + 12 + i * (w - 24) / 8; ctx.fillStyle = '#05080b'; ctx.fillRect(x - 3, -5, 6, h * 0.5); ctx.fillStyle = col(key, 0.35); ctx.fillRect(x - 3, -5, 6, 2.5); }
    ctx.fillStyle = '#7f909c'; ctx.fillRect(-w / 2 + 6, h - 9, w - 12, 5);
    if (red > 0) { ctx.strokeStyle = `rgba(255,60,36,${0.85 * red})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(w / 2 - 6, 4); ctx.lineTo(w / 2 - 2, h - 6); ctx.lineTo(-w / 2 + 20, h - 2); ctx.stroke(); }
}
// o.press 0..1 (0 = over the accelerator, 0.35 = sole meets the brake, 1 = floored); o.red (override the red glow), o.dashGlow
function ptCarPedal(ctx, t, o = {}) {
    const press = clamp(o.press ?? 0), mv = smooth(span(press, 0, 0.35)), pk = smooth(span(press, 0.35, 1)), red = clamp(o.red ?? Math.pow(span(press, 0.25, 1), 1.3)), dg = o.dashGlow ?? 1, key = '#57d8e6';
    const D2R = Math.PI / 180, piv = { x: 770, y: 318 }, Larm = 862, phi = lerp(-0.196, -0.07, pk), pad = { x: piv.x + Larm * Math.sin(phi), y: piv.y + Larm * Math.cos(phi) };
    // the shoe: heel and angle. On the accelerator the foot sits to the right, toe flatter; then it lifts across and lands on the brake
    const heelB = { x: 292 + 45 * pk, y: 1562 }, thB = Math.atan2(pad.y - heelB.y, pad.x - heelB.x) + 0.035, heelA = { x: 352, y: 1548 }, thA = -34 * D2R;
    const heel = { x: lerp(heelA.x, heelB.x, mv), y: lerp(heelA.y, heelB.y, mv) - 46 * Math.sin(Math.PI * mv) * (press < 0.35 ? 1 : 0) }, th = lerp(thA, thB, mv) - 0.10 * Math.sin(Math.PI * mv) * (press < 0.35 ? 1 : 0), flex = 0.03, tremble = pk > 0.9 ? Math.sin(t * 46) * 1.6 : 0;
    ctx.save();
    // ---- the far wall of the footwell (centre tunnel), under-dash panel, toe board, floor
    ctx.fillStyle = lg(ctx, 0, 0, 0, 1920, [[0, '#04070b'], [0.25, '#0a121a'], [0.7, '#080e15'], [1, '#03060a']]); ctx.fillRect(-150, -150, 1380, 2220);
    ctx.fillStyle = lg(ctx, 0, 380, 0, 1500, [[0, '#122230'], [0.5, '#0b151f'], [1, '#060b11']]); ctx.beginPath(); ctx.moveTo(-150, 420); ctx.lineTo(900, 380); ctx.lineTo(1230, 420); ctx.lineTo(1230, 1500); ctx.lineTo(-150, 1520); ctx.fill();
    { const r = rngFrom(61); for (let i = 0; i < 260; i++) { ctx.fillStyle = `rgba(${r() < 0.5 ? '120,170,200' : '0,0,0'},${0.04 + r() * 0.06})`; ctx.fillRect(-150 + r() * 1380, 420 + r() * 1080, 3 + r() * 7, 1.5); } }
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-150, 900); ctx.bezierCurveTo(200, 880, 420, 940, 560, 1120); ctx.stroke(); ctx.strokeStyle = 'rgba(110,160,190,0.14)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-150, 906); ctx.bezierCurveTo(200, 886, 420, 946, 556, 1126); ctx.stroke();
    // seat rail and bolt far back
    ctx.fillStyle = '#0d151d'; ctx.beginPath(); ctx.roundRect(-150, 1404, 330, 34, 8); ctx.fill(); ctx.strokeStyle = 'rgba(110,160,190,0.25)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#26343f'; ellipse(ctx, 130, 1421, 9, 9); ctx.fill();
    // toe board rising to the right, carpeted
    ctx.fillStyle = lg(ctx, 700, 1500, 1230, 700, [[0, '#0b141d'], [0.6, '#070d14'], [1, '#030609']]); ctx.beginPath(); ctx.moveTo(640, 1510); ctx.bezierCurveTo(840, 1480, 980, 1250, 1050, 900); ctx.bezierCurveTo(1090, 700, 1110, 500, 1120, 380); ctx.lineTo(1230, 380); ctx.lineTo(1230, 1560); ctx.lineTo(640, 1560); ctx.fill();
    ctx.strokeStyle = 'rgba(110,160,190,0.22)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(640, 1510); ctx.bezierCurveTo(840, 1480, 980, 1250, 1050, 900); ctx.bezierCurveTo(1090, 700, 1110, 500, 1120, 380); ctx.stroke();
    for (let i = 0; i < 4; i++) { ctx.fillStyle = '#18242e'; ellipse(ctx, 1005 + i * 22, 1180 - i * 210, 7, 7); ctx.fill(); }
    // under-dash: lower panel, wiring, the pedal box, the cyan footwell lamp
    ctx.fillStyle = lg(ctx, 0, -150, 0, 400, [[0, '#020406'], [0.8, '#0b131b'], [1, '#162430']]); ctx.beginPath(); ctx.moveTo(-150, -150); ctx.lineTo(1230, -150); ctx.lineTo(1230, 330); ctx.bezierCurveTo(900, 420, 400, 330, -150, 430); ctx.fill(); ctx.strokeStyle = '#010203'; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = col(key, 0.4 * dg); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-150, 424); ctx.bezierCurveTo(400, 324, 900, 414, 1230, 324); ctx.stroke();
    ctx.strokeStyle = '#05090d'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(960, 300); ctx.bezierCurveTo(940, 470, 1040, 470, 1090, 330); ctx.stroke(); ctx.strokeStyle = '#16212a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(1000, 300); ctx.bezierCurveTo(1000, 430, 1060, 420, 1130, 330); ctx.stroke();
    ctx.fillStyle = '#0c141b'; ctx.beginPath(); ctx.roundRect(690, 250, 200, 130, 14); ctx.fill(); ctx.strokeStyle = '#010203'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = 'rgba(110,160,190,0.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(698, 258, 184, 114, 10); ctx.stroke();
    ctx.fillStyle = '#cfeff5'; ctx.beginPath(); ctx.roundRect(300, 352, 170, 16, 8); ctx.fill(); glow(ctx, 385, 362, 120, key, 0.9 * dg); glow(ctx, 385, 420, 560, key, 0.22 * dg);
    ptCarSoft(ctx, 'pedc', 10, x => { x.fillStyle = lg(x, 0, 360, 0, 1500, [[0, col(key, 0.24 * dg)], [1, col(key, 0)]]); x.beginPath(); x.moveTo(300, 366); x.lineTo(470, 366); x.lineTo(880, 1500); x.lineTo(-80, 1500); x.fill(); }, 1, 'lighter');
    // ---- the mat: ribbed rubber in perspective, bound edge
    ctx.fillStyle = lg(ctx, 0, 1480, 0, 2070, [[0, '#0c141c'], [0.3, '#0e1922'], [1, '#04070b']]); ctx.beginPath(); ctx.moveTo(-150, 1520); ctx.lineTo(640, 1510); ctx.lineTo(1230, 1560); ctx.lineTo(1230, 2070); ctx.lineTo(-150, 2070); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, 1530, 0, 2070, [[0, '#101b25'], [0.4, '#0b131b'], [1, '#05080c']]); ctx.beginPath(); ctx.moveTo(-90, 1550); ctx.lineTo(720, 1540); ctx.quadraticCurveTo(770, 1540, 800, 1570); ctx.lineTo(1230, 2020); ctx.lineTo(1230, 2070); ctx.lineTo(-150, 2070); ctx.lineTo(-150, 1570); ctx.quadraticCurveTo(-130, 1552, -90, 1550); ctx.fill(); ctx.strokeStyle = '#010203'; ctx.lineWidth = 5; ctx.stroke();
    ctx.save(); ctx.clip(); for (let i = 0; i < 16; i++) { const y = 1568 + i * i * 2.1 + i * 8; ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 5 + i * 0.6; ctx.beginPath(); ctx.moveTo(-150, y + 6); ctx.lineTo(1230, y - 4); ctx.stroke(); ctx.strokeStyle = col(key, (0.16 - i * 0.008) * dg); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-150, y + 1); ctx.lineTo(1230, y - 9); ctx.stroke(); }
    ptCarGlowE(ctx, 330, 1600, 420, 80, key, 0.12 * dg); ctx.restore();
    ctx.setLineDash([12, 9]); ctx.strokeStyle = 'rgba(160,190,210,0.35)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-90, 1562); ctx.lineTo(716, 1552); ctx.quadraticCurveTo(762, 1552, 790, 1580); ctx.lineTo(1230, 2040); ctx.stroke(); ctx.setLineDash([]);
    // ---- accelerator (far, behind the brake): slim pendant pedal
    { const rel = 1 - mv, ax = 788 + 22 * rel, ay = 1238 + 12 * rel; ctx.strokeStyle = '#020305'; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(920, 330); ctx.bezierCurveTo(930, 700, 900, 1000, ax + 40, ay - 10); ctx.stroke(); ctx.strokeStyle = '#17222b'; ctx.lineWidth = 20; ctx.stroke(); ctx.strokeStyle = 'rgba(110,160,190,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(912, 340); ctx.bezierCurveTo(922, 700, 892, 1000, ax + 32, ay - 14); ctx.stroke();
        ctx.save(); ctx.translate(ax, ay); ctx.rotate(-40 * D2R + 0.105 * rel); ptCarPedalPad(ctx, 250, 26, red * 0.5, key); ctx.restore(); }
    // ---- brake: pivot box, the arm (a bent steel bar), the wide pad
    const drawBrake = () => { ctx.strokeStyle = '#010203'; ctx.lineWidth = 46; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(piv.x, piv.y); ctx.bezierCurveTo(piv.x + 30, piv.y + 300, pad.x + 110, pad.y - 330, pad.x + 30, pad.y + 6); ctx.stroke();
        ctx.strokeStyle = '#1d2a34'; ctx.lineWidth = 34; ctx.stroke(); ctx.strokeStyle = 'rgba(130,180,210,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(piv.x - 11, piv.y + 10); ctx.bezierCurveTo(piv.x + 19, piv.y + 300, pad.x + 99, pad.y - 330, pad.x + 19, pad.y); ctx.stroke();
        if (red > 0) { ctx.strokeStyle = `rgba(255,60,36,${0.5 * red})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(piv.x + 13, piv.y + 10); ctx.bezierCurveTo(piv.x + 43, piv.y + 300, pad.x + 123, pad.y - 330, pad.x + 44, pad.y + 4); ctx.stroke(); }
        ctx.fillStyle = '#26343f'; ellipse(ctx, piv.x, piv.y, 26, 26); ctx.fill(); ctx.strokeStyle = '#010203'; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#7f909c'; ellipse(ctx, piv.x, piv.y, 9, 9); ctx.fill();
        // return spring
        ctx.strokeStyle = 'rgba(120,150,170,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); const sx0 = piv.x - 60, sy0 = piv.y + 40, sx1 = lerp(piv.x, pad.x, 0.2) + 6, sy1 = lerp(piv.y, pad.y, 0.2); for (let i = 0; i <= 28; i++) { const u = i / 28, x = lerp(sx0, sx1, u), y = lerp(sy0, sy1, u) + (i % 2 ? 9 : -9) * (i > 1 && i < 27 ? 1 : 0); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
        ctx.save(); ctx.translate(pad.x + tremble, pad.y); ctx.rotate(thB + (press < 0.35 ? 0.05 : 0)); ptCarPedalPad(ctx, 230, 40, red, key); ctx.restore(); };
    if (mv >= 0.5) drawBrake();
    // red: the brake light we cannot see, felt here as a glow that builds behind the pedal
    if (red > 0) { glow(ctx, pad.x + 130, pad.y + 60, 520, '#ff2a1a', 0.42 * red); glow(ctx, pad.x + 60, pad.y + 20, 240, '#ff5a3a', 0.4 * red); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, 1150, 1300, 0, 1200, [[0, `rgba(255,36,20,${0.30 * red})`], [1, 'rgba(255,36,20,0)']]); ctx.fillRect(-150, -150, 1380, 2220); ctx.restore(); }
    // ---- shadow under the shoe, the leg, the shoe
    const c = Math.cos(th), s = Math.sin(th), toW = (x, y) => [heel.x + tremble + x * c - y * s, heel.y + x * s + y * c], lift = clamp((1562 - heel.y) / 46);
    ctx.save(); ctx.globalAlpha = 0.75 - 0.3 * lift; ctx.fillStyle = rg(ctx, 0, 0, 0, 1, [[0, 'rgba(0,0,0,0.9)'], [1, 'rgba(0,0,0,0)']]); ctx.translate(heel.x + 90, 1574); ctx.scale(210 + 40 * lift, 30 + 16 * lift); ctx.fillRect(-1, -1, 2, 2); ctx.restore();
    const ank = toW(112, -206), knee = { x: ank[0] - 520 - 60 * pk, y: ank[1] - 800 + 60 * pk }, la = Math.atan2(knee.y - ank[1], knee.x - ank[0]), nx = -Math.sin(la), ny = Math.cos(la);
    // sock at the ankle
    const sockPts = [toW(18, -208), toW(40, -300), toW(196, -330), toW(204, -256), toW(150, -208), toW(96, -192)]; smoothPath(ctx, sockPts, true, 0.4); ctx.fillStyle = lg(ctx, ank[0] - 100, 0, ank[0] + 110, 0, [[0, '#55626e'], [0.5, '#3c4853'], [1, '#1d252d']]); ctx.fill(); ctx.strokeStyle = '#04070b'; ctx.lineWidth = 5; ctx.stroke();
    for (let i = 0; i < 9; i++) { const a = toW(34 + i * 18, -214 - (i < 5 ? 0 : (i - 4) * 10)), b = toW(46 + i * 18, -300 - i * 3); ctx.strokeStyle = 'rgba(10,16,22,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    // trouser leg: a tapered tube from above the ankle to the knee (off frame), hem with a break, creases
    { const h0 = [ank[0] + Math.cos(la) * 66, ank[1] + Math.sin(la) * 66], w0 = 112, w1 = 190, A = [h0[0] + nx * w0, h0[1] + ny * w0], Bq = [h0[0] - nx * w0, h0[1] - ny * w0], Cq = [knee.x - nx * w1, knee.y - ny * w1], Dq = [knee.x + nx * w1, knee.y + ny * w1];
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.quadraticCurveTo(h0[0] - Math.cos(la) * 26, h0[1] - Math.sin(la) * 26, Bq[0], Bq[1]); ctx.bezierCurveTo(lerp(Bq[0], Cq[0], 0.4) - nx * 26, lerp(Bq[1], Cq[1], 0.4) - ny * 26, lerp(Bq[0], Cq[0], 0.7), lerp(Bq[1], Cq[1], 0.7), Cq[0], Cq[1]); ctx.lineTo(Dq[0], Dq[1]); ctx.bezierCurveTo(lerp(A[0], Dq[0], 0.7), lerp(A[1], Dq[1], 0.7), lerp(A[0], Dq[0], 0.35) + nx * 18, lerp(A[1], Dq[1], 0.35) + ny * 18, A[0], A[1]); ctx.closePath();
        ctx.fillStyle = lg(ctx, Bq[0], Bq[1], A[0], A[1], [[0, '#35465a'], [0.3, '#27364a'], [0.75, '#182434'], [1, '#0c131d']]); ctx.fill(); ctx.strokeStyle = '#04070b'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
        ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(4,8,14,0.5)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        for (const [u0, o0, u1, o1] of [[0.04, -0.7, 0.2, 0.5], [0.1, 0.8, 0.3, -0.2], [0.22, -0.9, 0.42, 0.1], [0.5, 0.9, 0.75, 0.0]]) { const P0 = [lerp(h0[0], knee.x, u0) + nx * o0 * w0, lerp(h0[1], knee.y, u0) + ny * o0 * w0], P1 = [lerp(h0[0], knee.x, u1) + nx * o1 * w0, lerp(h0[1], knee.y, u1) + ny * o1 * w0]; ctx.beginPath(); ctx.moveTo(P0[0], P0[1]); ctx.quadraticCurveTo((P0[0] + P1[0]) / 2 + 14, (P0[1] + P1[1]) / 2 + 18, P1[0], P1[1]); ctx.stroke(); }
        ctx.strokeStyle = col(key, 0.45 * dg); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(Bq[0] + nx * 8, Bq[1] + ny * 8); ctx.bezierCurveTo(lerp(Bq[0], Cq[0], 0.4) - nx * 18, lerp(Bq[1], Cq[1], 0.4) - ny * 18, lerp(Bq[0], Cq[0], 0.7) + nx * 8, lerp(Bq[1], Cq[1], 0.7) + ny * 8, Cq[0] + nx * 8, Cq[1] + ny * 8); ctx.stroke();
        if (red > 0) { ctx.strokeStyle = `rgba(255,60,36,${0.3 * red})`; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(A[0] - nx * 8, A[1] - ny * 8); ctx.lineTo(lerp(A[0], Dq[0], 0.5) - nx * 4, lerp(A[1], Dq[1], 0.5) - ny * 4); ctx.stroke(); }
        ctx.restore();
        ctx.setLineDash([8, 7]); ctx.strokeStyle = 'rgba(170,195,215,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(A[0] + Math.cos(la) * 22 - nx * 6, A[1] + Math.sin(la) * 22 - ny * 6); ctx.lineTo(Bq[0] + Math.cos(la) * 22 + nx * 6, Bq[1] + Math.sin(la) * 22 + ny * 6); ctx.stroke(); ctx.setLineDash([]); }
    ctx.save(); ctx.translate(heel.x + tremble, heel.y); ctx.rotate(th); ptCarShoe(ctx, flex, pk, { key, k: dg, red }); ctx.restore();
    if (mv < 0.5) drawBrake();
    // ---- depth: the seat edge out of focus in the near corner, a dark top
    ptCarSoft(ctx, 'ped', 6, x => { x.fillStyle = '#020407'; x.beginPath(); x.moveTo(-150, 1700); x.bezierCurveTo(60, 1690, 230, 1800, 300, 2070); x.lineTo(-150, 2070); x.fill(); x.strokeStyle = col(key, 0.35 * dg); x.lineWidth = 8; x.beginPath(); x.moveTo(-150, 1700); x.bezierCurveTo(60, 1690, 230, 1800, 300, 2070); x.stroke(); });
    ctx.fillStyle = lg(ctx, 0, -150, 0, 260, [[0, 'rgba(0,0,0,0.7)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-150, -150, 1380, 410);
    ctx.restore();
    return { pad, heel, angle: th, pivot: piv };
}
PT_LAB.pedal = (ctx, t, a) => ptCarPedal(ctx, t, Object.assign({ press: 0.5 + 0.5 * Math.sin(t * 2) }, a));

// ================================================================================================ the impact
function ptCarFrag(ctx, x, y, sz, rot, S, glint, a) {   // one cube of tempered glass: a top face, a side that gives it thickness, a lit edge
    const n = S.n, c = Math.cos(rot), s = Math.sin(rot), tx = S.tx * sz, ty = S.ty * sz, P = [];
    for (let i = 0; i < n; i++) { const px = S.v[i * 2] * sz, py = S.v[i * 2 + 1] * sz * S.sq; P.push(x + px * c - py * s, y + px * s + py * c); }
    ctx.globalAlpha = a; ctx.fillStyle = S.side; ctx.beginPath(); for (let i = 0; i < n; i++) i ? ctx.lineTo(P[i * 2] + tx, P[i * 2 + 1] + ty) : ctx.moveTo(P[0] + tx, P[1] + ty); ctx.closePath(); ctx.fill();
    ctx.fillStyle = glint > 0.75 ? '#f2fbff' : S.face; ctx.beginPath(); for (let i = 0; i < n; i++) i ? ctx.lineTo(P[i * 2], P[i * 2 + 1]) : ctx.moveTo(P[0], P[1]); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = a * (0.5 + 0.5 * glint); ctx.strokeStyle = '#eafaff'; ctx.lineWidth = Math.max(0.8, sz * 0.07); ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(P[2], P[3]); ctx.lineTo(P[4], P[5]); ctx.stroke();
    if (sz > 12) { ctx.globalAlpha = a * 0.5; ctx.strokeStyle = 'rgba(4,20,34,0.9)'; ctx.lineWidth = Math.max(0.8, sz * 0.05); ctx.beginPath(); ctx.moveTo(P[4], P[5]); for (let i = 3; i < n; i++) ctx.lineTo(P[i * 2], P[i * 2 + 1]); ctx.lineTo(P[0], P[1]); ctx.stroke();
        ctx.globalAlpha = a * 0.45; ctx.fillStyle = '#e4f8ff'; ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(P[2], P[3]); ctx.lineTo(x + (P[2] - x) * 0.3, y + (P[3] - y) * 0.3); ctx.lineTo(x + (P[0] - x) * 0.45, y + (P[1] - y) * 0.45); ctx.fill(); }
}
function ptCarFragSet() {
    if (PT_CAR.frags) return PT_CAR.frags; const r = rngFrom(20261), L = [];
    for (let i = 0; i < 980; i++) { const n = 4 + Math.floor(r() * 3), v = []; for (let q = 0; q < n; q++) { const a = q / n * TAU + (r() - 0.5) * 0.5, rr = 0.7 + r() * 0.5; v.push(Math.cos(a) * rr, Math.sin(a) * rr); }
        const kind = r(), band = i < 560 ? 0 : i < 950 ? 1 : 2, tone = r();
        L.push({ n, v, sq: 0.55 + r() * 0.45, tx: (r() - 0.5) * 0.5, ty: 0.25 + r() * 0.3, ang: r() * TAU, spd: 0.25 + Math.pow(r(), 0.7) * 1.0, r0: r() * TAU, w: (r() - 0.5) * 7, ph: r() * TAU, band, sz: band === 0 ? 6 + r() * 10 : band === 1 ? 13 + Math.pow(r(), 1.6) * 30 : 60 + r() * 90, dep: band === 0 ? 0.5 + r() * 0.3 : band === 1 ? 0.9 + r() * 0.5 : 1.9 + r() * 0.8,
            face: kind < 0.06 ? col(mix('#ffb060', '#ffe2b0', tone), 0.6) : kind < 0.2 ? col(mix('#dff6ff', '#ffffff', tone), 0.7) : col(mix('#2f9cc4', '#a8ecf8', tone), 0.3 + 0.3 * tone), side: kind < 0.06 ? 'rgba(120,60,20,0.8)' : col(mix('#082538', '#1c5a78', tone), 0.85), jx: r() - 0.5, jy: r() - 0.5 }); }
    return PT_CAR.frags = L;
}
// o.k 0..1; o.cx, o.cy (the point of impact, default 560, 800); o.amber 0..1 (street-lamp tint on some glass); o.dark (override the end darkening)
function ptCarShatter(ctx, t, o = {}) {
    const k = clamp(o.k ?? 0), cx = o.cx ?? 560, cy = o.cy ?? 800, tau = easeOut(k, 2.8), slow = t * 0.22 + tau * 2.2, L = ptCarFragSet(), dark = o.dark ?? 0.62 * smooth(span(k, 0.72, 1));
    ctx.save();
    // ---- the night behind: deep blue-black, the two lamps still burning, their flare lines
    ctx.fillStyle = rg(ctx, cx, cy, 0, 1500, [[0, '#0d2942'], [0.35, '#071528'], [1, '#02050c']]); ctx.fillRect(-150, -150, 1380, 2220);
    const sepK = lerp(1.25, 1, tau), hy = cy - 30 + 20 * tau, lk = lerp(1, 0.55, smooth(span(k, 0.5, 1)));
    for (const sx of [-1, 1]) { const hx = cx + sx * 215 * sepK - 20; glow(ctx, hx, hy, 720, '#2f7fb4', 0.42 * lk); glow(ctx, hx, hy, 380, '#8cc8f0', 0.5 * lk); ptCarStar(ctx, hx, hy, 46 * lerp(1.6, 1, tau), '#cfe8ff', lk, { streak: 15, len: 1.5, rot: 0.3 + sx * 0.04 }); }
    ptCarGlowE(ctx, cx - 20, hy + 520, 620, 520, '#2a6f9c', 0.22 * lk);
    // rain hanging in the air (far layer)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 150; i++) { const sd = i * 17.31, dep = 0.4 + hash(sd) * 1.6, x = -150 + hash(sd + 1) * 1380 + (hash(sd + 2) - 0.5) * 40 * tau * dep, y = ((-150 + hash(sd + 3) * 2220 + (t * 26 + tau * 120) * dep + 150) % 2220 + 2220) % 2220 - 150, len = (9 + 16 * hash(sd + 4)) * dep * lerp(2.2, 1, tau), d = Math.hypot(x - cx, y - hy), al = clamp(0.16 + 0.6 * clamp(1 - d / 900)) * (0.5 + 0.5 * hash(sd + 5));
        ctx.strokeStyle = `rgba(190,228,255,${al * 0.7})`; ctx.lineWidth = 1.4 * dep; ctx.beginPath(); ctx.moveTo(x, y - len); ctx.lineTo(x, y); ctx.stroke(); ctx.fillStyle = `rgba(235,248,255,${al})`; ellipse(ctx, x, y, 1.6 * dep, 2.3 * dep); ctx.fill(); }
    ctx.restore();
    // ---- glass: far dust, mid cubes, then the big soft ones near the lens
    const place = S => { const R = (110 + 760 * S.spd) * tau * S.dep, x = cx + Math.cos(S.ang) * R * 0.8 + S.jx * 160 + Math.sin(slow * 0.7 + S.ph) * 7 * S.dep, y = cy + Math.sin(S.ang) * R * 1.35 + S.jy * 220 + 70 * tau * tau * S.dep + Math.cos(slow * 0.6 + S.ph) * 6 * S.dep, rot = S.r0 + S.w * slow * 0.5; return [x, y, rot, Math.pow(Math.max(0, Math.cos(rot * 1.3 + S.ph)), 8)]; };
    const appear = clamp(k / 0.06);
    for (let i = 0; i < 260; i++) { const sd = i * 5.377, a = hash(sd) * TAU, R = (40 + 900 * hash(sd + 1)) * tau, x = cx + Math.cos(a) * R + (hash(sd + 2) - 0.5) * 240, y = cy + Math.sin(a) * R * 1.3 + (hash(sd + 3) - 0.5) * 300 + 50 * tau * tau, tw = Math.pow(Math.max(0, Math.sin(slow * (2 + hash(sd + 4) * 3) + sd)), 6); if (tw > 0.05) { ctx.fillStyle = `rgba(225,246,255,${0.9 * tw * appear})`; ctx.fillRect(x - 1.5, y - 1.5, 3, 3); if (tw > 0.7) glow(ctx, x, y, 14, '#cfeeff', (tw - 0.7) * 2 * appear); } }
    for (const S of L) { if (S.band === 2) continue; const [x, y, rot, gl] = place(S); if (x < -200 || x > 1280 || y < -200 || y > 2120) continue; const d = Math.hypot(x - cx, y - hy), lit = clamp(1.15 - d / 1100);
        ptCarFrag(ctx, x, y, S.sz * S.dep, rot, S, gl, appear * (S.band ? 0.95 : 0.6) * (0.35 + 0.65 * lit)); if (gl > 0.6 && S.band === 1) { ctx.globalAlpha = 1; glow(ctx, x, y, S.sz * 3.2, '#dff4ff', (gl - 0.6) * 2 * lit * appear); } }
    ctx.globalAlpha = 1;
    ptCarSoft(ctx, 'sh', 5, x => { for (const S of L) { if (S.band !== 2) continue; const [px, py, rot, gl] = place(S); ptCarFrag(x, px, py, S.sz, rot, S, gl * 0.6, 0.5 * appear); } x.globalAlpha = 1; });
    // foreground drops, large and soft, stretched by the stopped fall
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const sd = i * 91.7, x = -100 + hash(sd) * 1280 + (hash(sd + 1) - 0.5) * 90 * tau, y = ((hash(sd + 2) * 2220 + (t * 60 + tau * 260)) % 2220) - 150, r = 10 + 22 * hash(sd + 3); ptCarGlowE(ctx, x, y - r * 1.2, r * 0.7, r * 2.6, '#7fc4ee', 0.22); ptCarGlowE(ctx, x, y, r, r * 1.2, '#cfeaff', 0.3); } ctx.restore();
    // ---- the bloom this all comes out of: a white field that collapses onto the lamps, with streaks flung outward
    if (k < 0.5) { const w = 1 - smooth(span(k, 0, 0.34)); ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round'; for (let i = 0; i < 46; i++) { const a = hash(i * 3.7) * TAU, r0 = (80 + 500 * hash(i * 1.3)) * (0.3 + tau * 1.6), r1 = r0 + (200 + 500 * hash(i * 5.1)) * w; ctx.strokeStyle = `rgba(220,240,255,${0.5 * w * (1 - w * 0.3)})`; ctx.lineWidth = 1.5 + 3 * hash(i * 2.9); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke(); }
        ctx.fillStyle = rg(ctx, cx, hy, 0, 300 + 2200 * w, [[0, `rgba(255,255,255,${clamp(w * 1.6)})`], [0.5, `rgba(225,242,255,${clamp(w * 1.25)})`], [1, `rgba(190,225,250,${clamp(w * w * 1.1)})`]]); ctx.fillRect(-150, -150, 1380, 2220); ctx.restore(); }
    if (dark > 0) { ctx.fillStyle = `rgba(1,3,8,${dark})`; ctx.fillRect(-150, -150, 1380, 2220); }
    ctx.restore();
}
PT_LAB.shatter = (ctx, t, a) => ptCarShatter(ctx, t, Object.assign({ k: clamp(t / 3) }, a));

// lights for bd2Light (screen px at camera rest): the cluster's cyan, the hazard red, the oncoming headlights
function ptCarLights(o = {}) {
    const hg = ptCarHeadGeo(o), dg = o.dashGlow ?? 1, L = [{ x: 540, y: 1480, r: 900, c: '#2fc8d8', k: 0.55 * dg }, { x: 540, y: 760, r: 1100, c: '#6f9cc0', k: 0.5 }];
    if (o.hazard) L.push({ x: 975, y: 1452, r: 800, c: '#ff3020', k: 0.8 * o.hazard, bloom: 160 });
    if (hg.k > 0) L.push({ x: hg.x, y: hg.y, r: 500 + 1800 * hg.k, c: '#d6ebff', k: clamp(0.4 + hg.k), bloom: 100 + 300 * hg.k });
    return L;
}
