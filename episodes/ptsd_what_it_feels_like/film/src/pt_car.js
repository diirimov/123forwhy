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
    const z = Math.exp(k < 0.6 ? lerp(5.6, 2.0, k / 0.6) : lerp(2.0, 0.83, (k - 0.6) / 0.4)), s = PT_CAR.f / z, X = -3.0 + (o.headX || 0) / 100;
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
    // our headlights catch the road side of the near trees
    const lk = lightK * clamp(1.15 - z / 60) * 0.5; if (lk > 0.02) { ctx.save(); ctx.globalAlpha = lk; ctx.fillStyle = '#16303c'; ctx.beginPath();
        for (const [bx, by, br] of blobs) { const ox = -side * br * 0.16, rr = br * 0.8; ctx.moveTo(bx + ox + rr, by + br * 0.14); ctx.ellipse(bx + ox, by + br * 0.14, rr, rr * 0.86, 0, 0, TAU); } ctx.fill();
        ctx.fillStyle = '#3a5560'; ctx.fillRect(x - side * 0.02 * s - 0.05 * s, y - hgt * 0.42, 0.1 * s, hgt * 0.42 + 0.2 * s);
        ctx.fillStyle = '#1f404a'; ctx.beginPath(); for (const [bx, by, br] of blobs) { const ox = -side * br * 0.3, rr = br * 0.5; ctx.moveTo(bx + ox + rr, by + br * 0.34); ctx.ellipse(bx + ox, by + br * 0.34, rr, rr * 0.62, 0, 0, TAU); } ctx.fill(); ctx.restore(); }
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
    { const P = 2.2, i0 = Math.floor(d / P); for (let n = 0; n < 150; n++) { const id = i0 + n, z = id * P - d + hash(id * 3.1) * P; if (z < zB * 0.9 || z > 150) continue; const X = C.xL + hash(id * 1.7 + 4) * (C.xR - C.xL), p = pj(X, 0, z), len = (0.25 + hash(id * 9.3) * 0.9) * p[2], lit = clamp(1.25 - z / 62) * beams;
        ctx.fillStyle = hash(id * 5.3) < 0.5 ? `rgba(160,205,235,${0.05 + 0.2 * lit})` : `rgba(0,3,8,${0.3 + 0.25 * lit})`; ctx.fillRect(p[0] - len / 2, p[1], len, Math.max(1, 0.035 * p[2])); } }
    // tyre tracks: two darker, glossier bands in our lane and two in the other
    for (const X of [-0.75, 0.85, -3.7, -2.2]) { const a = pj(X - 0.28, 0, zB), b = pj(X + 0.28, 0, zB); ctx.fillStyle = lg(ctx, 0, vy, 0, yB, [[0, 'rgba(0,4,10,0)'], [0.15, 'rgba(0,4,10,0.14)'], [1, 'rgba(0,4,10,0.2)']]); ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(b[0], b[1]); ctx.lineTo(a[0], a[1]); ctx.fill();
        const c = pj(X + 0.2, 0, zB), e = pj(X + 0.27, 0, zB); ctx.fillStyle = lg(ctx, 0, vy, 0, yB, [[0, 'rgba(150,200,230,0)'], [0.2, `rgba(150,200,230,${0.07 * beams})`], [1, 'rgba(150,200,230,0.03)']]); ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(e[0], e[1]); ctx.lineTo(c[0], c[1]); ctx.fill(); }
    // puddles: mirrors of the sky with a lit rim
    { const P = 17, i0 = Math.floor(d / P); for (let n = 7; n >= 0; n--) { const id = i0 + n, z = id * P - d + hash(id * 2.9) * 9; if (z < zB * 0.8) continue; const X = hash(id * 7.7) < 0.5 ? C.xR - 0.5 - hash(id) * 0.6 : C.xL + 0.4 + hash(id * 3.3) * 3.6, p = pj(X, 0, z), rw = (0.45 + hash(id * 1.3) * 0.6) * p[2], rh = Math.max(1.2, rw * C.camH / z * 0.9), lit = clamp(1.2 - z / 55) * beams;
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
    { const P = 8.5, i0 = Math.floor(d / P); for (let n = 0; n < 34; n++) for (const side of [-1, 1]) { const id = (i0 + n) * 2 + (side > 0 ? 1 : 0), z = (i0 + n) * P - d + hash(id * 1.31) * 5; if (z > 6 && hash(id * 0.77) > 0.16) objs.push({ k: 'tree', z, id, side, X: side < 0 ? C.xL - 3.4 - hash(id * 2.1) * 5 : C.xR + 3.8 + hash(id * 2.1) * 5 }); } }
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
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const lx of [xl, xr]) for (const [rr, a] of [[r * 3.4, 0.2], [r * 5.6, 0.1]]) { ctx.strokeStyle = `rgba(170,215,255,${a * inten * clamp(k * 2)})`; ctx.lineWidth = Math.max(1, r * 0.5); ctx.beginPath(); ctx.arc(lx, y, rr, 0, TAU); ctx.stroke(); } ctx.restore();
    for (const lx of [xl, xr]) ptCarStar(ctx, lx, y, r * (1 + 0.6 * k), '#bfe2ff', inten, { streak: 7 + 9 * k, rot: 0.3 + (lx < x ? 0 : 0.07), len: 1 + k });
    if (k > 0.3) for (const lx of [xl, xr]) { glow(ctx, lx + 0.2 * s * (lx < x ? 1 : -1), y + 0.28 * s, r * 0.9, '#ffd9a0', 0.5 * inten); }
    // white-out
    if (k > 0.55) { const w = smooth(span(k, 0.55, 1)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, x, y, 0, 900 + 700 * w, [[0, `rgba(235,246,255,${0.95 * w})`], [0.35, `rgba(200,228,250,${0.8 * w * w})`], [1, `rgba(160,205,240,${0.75 * near})`]]); ctx.fillRect(-300, -300, 1700, 2500); ctx.restore(); }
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
            const g2 = ctx.createLinearGradient(0, by, 0, y); g2.addColorStop(0, 'rgba(150,200,235,0)'); g2.addColorStop(1, `rgba(170,215,245,${0.34 * al})`); ctx.strokeStyle = g2; ctx.lineWidth = r * 0.7; ctx.beginPath(); ctx.moveTo(bx, by);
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
    for (const w of W.list) { const P = ptCarWiperPose(W, w, W.wipe), lead = (W.dir >= 0 ? 1 : -1), nx = -P.s * lead * W.sgn, ny = P.c * lead * W.sgn * -1;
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
    if (k <= 0.002) return; const G = ptCarCrackGeo(o.key || 'p', box, imp), reach = lerp(0.04, 1.25, Math.pow(k, 0.8)) * G.R, lit = o.lit ?? 0.4;
    ctx.save();
    if (o.refract !== false) { const cw = ctx.canvas.width, ch = ctx.canvas.height, buf = pooled('ptcar_refr', cw, ch); buf.getContext('2d').drawImage(ctx.canvas, 0, 0);
        for (const S of G.sh) { if (S.d > reach) continue; const u = clamp((reach - S.d) / 160), dx = (S.r - 0.5) * 34 * u * (0.4 + k), dy = (S.r2 - 0.5) * 34 * u * (0.4 + k);
            ctx.save(); ctx.beginPath(); S.p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.clip(); const m = ctx.getTransform(), sc = Math.hypot(m.a, m.b);
            ctx.setTransform(1, 0, 0, 1, dx * sc, dy * sc); ctx.drawImage(buf, 0, 0); ctx.setTransform(m);
            ctx.fillStyle = S.r3 < 0.34 ? `rgba(190,225,250,${(0.06 + 0.2 * lit) * u})` : S.r3 > 0.75 ? `rgba(0,4,12,${0.3 * u})` : `rgba(120,170,210,${0.05 * u})`; ctx.fillRect(S.c[0] - 900, S.c[1] - 900, 1800, 1800); ctx.restore(); } }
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
    pathAll(2.5); ctx.strokeStyle = 'rgba(0,3,8,0.6)'; ctx.lineWidth = 5; ctx.stroke();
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
    if (crack > 0) ptCarCrack(ctx, crack, [-160, 180, 1240, 1260], [imp.x, imp.y], { lit: clamp(0.35 + hg.k * 0.7), refract: o.refract });
    const Lt = hg.k > 0 ? { x: hg.x, y: hg.y, k: clamp(hg.k * 1.6), r: 380 + 1500 * hg.k, c: '#bfe2ff' } : null;
    ptCarWipers(ctx, t, W, { lit: hg.k });
    ptCarDrops(ctx, t, { seed: 31, n: Math.round(360 * (o.drops ?? 1)), box: [10, 230, 1080, 1215], W, light: Lt, rate: o.dropRate ?? 1 });
    // each bead also picks up the headlights as a tiny star when the car is close
    if (hg.k > 0.35) { const w = smooth(span(hg.k, 0.35, 0.9)); glow(ctx, hg.x, hg.y, 300 + 900 * w, '#cfe8ff', 0.22 * w); }
    ctx.restore();
    return { glass: C.glass.slice(), pivots: C.wipers.map(w => ({ x: w.px, y: w.py, r0: w.r0, r1: w.r1 })), sweep: [C.wa0, C.wa1] };
}
