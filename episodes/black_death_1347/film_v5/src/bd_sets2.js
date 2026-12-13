// ============================================================================
// THE BLACK DEATH · environments, part 2 (world space 1080 x 1920; stateless, pure functions of t).
//   Central Asia: bdPeaks, bdMudHouse, bdYurt, bdPoplar, bdCamel, bdCentralAsia
//   The map: bdMap (Natural Earth outlines from geo_europe.js; trade route, cities, the darkening of 1347-1351)
//   Town: bdStall, bdMarket (lively | empty), bdBellTower, bdChurchIn, bdRagusa
//   Modern: bdLab
// ============================================================================
'use strict';
// ---------------------------------------------------------------- CENTRAL ASIA
function bdPeaks(ctx, t, y, o = {}) {   // far snow ranges in two layers, haze between
    const r = rngFrom(o.seed || 21), hz = o.haze || '#c8c8d8';
    for (const [layerK, amp, base, c] of [[0, 520, 0, o.far || '#8a94b0'], [1, 360, 120, o.near || '#6a6a84']]) {
        const pts = []; let x = -700; while (x < W + 700) { pts.push([x, y + base - amp * (0.35 + 0.65 * r())]); x += 90 + r() * 140; pts.push([x, y + base - amp * (0.05 + 0.25 * r())]); x += 70 + r() * 120; }
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-700, y + base + 400); pts.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(W + 700, y + base + 400); ctx.closePath(); ctx.fill();
        // snow caps: the upper third of each peak, with a lit and a shadow face
        for (let i = 0; i < pts.length - 2; i += 2) { const [px, py] = pts[i], [lx, ly] = pts[i + 1], [qx, qy] = i > 0 ? pts[i - 1] : [px - 120, py + 200], cap = 0.38;
            if (y + base - py < amp * 0.45) continue;
            const ax = lerp(px, qx, cap), ay = lerp(py, qy, cap), bx = lerp(px, lx, cap), by = lerp(py, ly, cap);
            ctx.fillStyle = layerK ? '#e8ecf4' : '#dfe4f0'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(px, py); ctx.lineTo(bx, by); for (let k = 1; k < 5; k++) ctx.lineTo(lerp(bx, ax, k / 5), lerp(by, ay, k / 5) + (k % 2 ? 18 : -6)); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(90,100,140,0.35)'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.lineTo(lerp(px, bx, 0.5) - 10, lerp(py, by, 0.9)); ctx.closePath(); ctx.fill(); }
        ctx.fillStyle = col(hz, 0.35); ctx.fillRect(-700, y + base - 60, W + 1400, 460);
    }
}
function bdMudHouse(ctx, x, y, w, h, o = {}) {   // flat-roofed mud-brick house: protruding beams, a dark door, a small window
    const r = rngFrom(o.seed || 3), c = o.c || ['#b08a62', '#a07a52', '#c09a70', '#9a7652'][Math.floor(r() * 4)], L = x - w / 2, T = y - h;
    ctx.fillStyle = lg(ctx, L, 0, L + w, 0, [[0, ttHex(mix(c, '#ffe8c0', 0.15))], [1, ttHex(mix(c, '#2a1a10', 0.3))]]); ctx.fillRect(L, T, w, h);
    ctx.fillStyle = ttD(c, 0.2); ctx.fillRect(L - 6, T - 14, w + 12, 16);                          // roof parapet
    ctx.fillStyle = '#3a2414'; for (let k = 0; k < 5; k++) ctx.fillRect(L + 10 + k * (w - 20) / 4 - 4, T + 4, 8, 16 + (k % 2) * 4);   // beam ends
    ctx.fillStyle = 'rgba(60,40,20,0.18)'; for (let k = 0; k < 14; k++) ctx.fillRect(L + r() * w, T + 20 + r() * (h - 30), 18 + r() * 20, 3);   // brick courses
    const dx = L + w * (0.25 + r() * 0.4); ctx.fillStyle = '#1e140c'; ctx.beginPath(); ctx.moveTo(dx - 20, y); ctx.lineTo(dx - 20, y - 70); ctx.quadraticCurveTo(dx, y - 92, dx + 20, y - 70); ctx.lineTo(dx + 20, y); ctx.fill();
    if (o.lit) { ctx.fillStyle = '#f0a850'; ctx.fillRect(L + w * 0.75 - 9, T + h * 0.35, 18, 16); glow(ctx, L + w * 0.75, T + h * 0.35 + 8, 40, '#ffb060', 0.4); } else { ctx.fillStyle = '#2a1a10'; ctx.fillRect(L + w * 0.75 - 9, T + h * 0.35, 18, 16); }
    ctx.strokeStyle = 'rgba(30,18,8,0.6)'; ctx.lineWidth = 2; ctx.strokeRect(L, T, w, h);
}
function bdYurt(ctx, x, y, R, t, o = {}) {   // a felt tent: lattice wall, dome, a red patterned band, a door; smoke from the crown
    const c = o.c || '#e8e0cc';
    ctx.fillStyle = lg(ctx, x - R, 0, x + R, 0, [[0, '#fff8e8'], [0.6, c], [1, ttHex(mix(c, '#3a3040', 0.4))]]);
    ctx.beginPath(); ctx.moveTo(x - R, y); ctx.lineTo(x - R, y - R * 0.55); ctx.quadraticCurveTo(x - R * 0.9, y - R * 1.15, x, y - R * 1.2); ctx.quadraticCurveTo(x + R * 0.9, y - R * 1.15, x + R, y - R * 0.55); ctx.lineTo(x + R, y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3a2a1e'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = o.band || '#9a2a22'; ctx.fillRect(x - R, y - R * 0.6, R * 2, R * 0.1); ctx.fillStyle = '#e8c070'; for (let k = 0; k < 8; k++) ctx.fillRect(x - R + 6 + k * R * 0.25, y - R * 0.58, R * 0.08, R * 0.05);
    ctx.strokeStyle = 'rgba(80,60,40,0.4)'; ctx.lineWidth = 1.5; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(x + k * R * 0.28, y - R * 0.62); ctx.quadraticCurveTo(x + k * R * 0.2, y - R * 1.0, x, y - R * 1.18); ctx.stroke(); }
    ctx.fillStyle = '#8a3a24'; ctx.fillRect(x - R * 0.18, y - R * 0.48, R * 0.36, R * 0.48); ctx.strokeStyle = '#e8c070'; ctx.strokeRect(x - R * 0.18, y - R * 0.48, R * 0.36, R * 0.48);
    if (o.smoke !== false) ttSmoke(ctx, t, x, y - R * 1.2, '#c8c0b8', 0.22, o.seed || 1, 7, 260, 0.7);
}
function bdPoplar(ctx, x, y, h, t, seed = 1) {   // a tall narrow poplar, its crown leaning in the wind
    const sw = Math.sin(t * 1.3 + seed) * 0.035 + fbm(t * 0.7, seed) * 0.03;
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#4a3420'; ctx.fillRect(-4, -h * 0.2, 8, h * 0.2);
    ctx.rotate(sw); const g = lg(ctx, -h * 0.1, 0, h * 0.1, 0, [[0, '#4a6a34'], [0.6, '#6a8a42'], [1, '#2a3e20']]); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, -h); ctx.quadraticCurveTo(h * 0.13, -h * 0.6, h * 0.08, -h * 0.15); ctx.lineTo(-h * 0.08, -h * 0.15); ctx.quadraticCurveTo(-h * 0.13, -h * 0.6, 0, -h); ctx.fill();
    ctx.strokeStyle = 'rgba(20,30,10,0.35)'; ctx.lineWidth = 2; for (let k = 0; k < 7; k++) { const yy = -h * (0.2 + k * 0.11); ctx.beginPath(); ctx.moveTo(-h * 0.07, yy); ctx.quadraticCurveTo(0, yy - 8, h * 0.07, yy); ctx.stroke(); }
    ctx.restore();
}
// a Bactrian camel in side view (faces +x when dir 1): four legs on a walk cycle (planted hooves, lifted knees), two
// humps under bales, a swinging neck bell. ph: the walk phase in cycles (the caller locks it to the beat).
function bdCamel(ctx, x, y, s, ph, t, o = {}) {
    const d = o.dir || 1, c = o.c || '#a8805a', cd = ttHex(mix(c, '#2a1a10', 0.45)), bob = Math.sin(ph * TAU * 2) * 6;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * d, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const leg = (hx, hy, q, near) => { q = ((q % 1) + 1) % 1; const sw = q < 0.6 ? lerp(50, -50, q / 0.6) : lerp(-50, 50, (q - 0.6) / 0.4), lift = q < 0.6 ? 0 : Math.sin((q - 0.6) / 0.4 * Math.PI) * 40;
        const fx = hx + sw, fy = -lift, kx = (hx + fx) / 2 + 14 + lift * 0.3, ky = (hy + fy) / 2 - lift * 0.2;
        ctx.strokeStyle = near ? c : cd; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(kx, ky); ctx.stroke(); ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
        ctx.fillStyle = '#3a2a1a'; ellipse(ctx, fx + 6, fy - 4, 18, 8); ctx.fill(); };
    leg(-120, -230 + bob, ph + 0.5, false); leg(110, -230 + bob, o.pace ? ph + 0.5 : ph, false);
    // body, humps, bales
    ctx.fillStyle = lg(ctx, 0, -360, 0, -180, [[0, ttHex(mix(c, '#fff0d0', 0.2))], [1, cd]]);
    ctx.beginPath(); ctx.moveTo(-200, -260 + bob); ctx.quadraticCurveTo(-210, -340 + bob, -150, -350 + bob); ctx.quadraticCurveTo(-110, -450 + bob, -60, -360 + bob); ctx.quadraticCurveTo(0, -350 + bob, 40, -365 + bob);
    ctx.quadraticCurveTo(90, -460 + bob, 130, -360 + bob); ctx.quadraticCurveTo(180, -340 + bob, 190, -290 + bob); ctx.quadraticCurveTo(190, -200 + bob, 120, -200 + bob); ctx.lineTo(-150, -200 + bob); ctx.quadraticCurveTo(-210, -205 + bob, -200, -260 + bob); ctx.fill();
    ctx.strokeStyle = BD_INK; ctx.lineWidth = 3; ctx.stroke();
    if (o.load !== false) { const bc = o.bale || ['#8a3a2a', '#c8a050', '#3a5a6a']; for (let k = 0; k < 2; k++) { const bx = -90 + k * 160; ctx.fillStyle = bc[k % bc.length]; ctx.beginPath(); ctx.roundRect(bx - 70, -420 + bob, 120, 110, 18); ctx.fill(); ctx.strokeStyle = BD_INK; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = '#e8d8a8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx - 70, -370 + bob); ctx.lineTo(bx + 50, -370 + bob); ctx.moveTo(bx - 10, -420 + bob); ctx.lineTo(bx - 10, -310 + bob); ctx.stroke(); }
        ctx.fillStyle = bc[2 % bc.length]; ctx.fillRect(-170, -330 + bob, 340, 26); ctx.fillStyle = '#e8c070'; for (let k = 0; k < 9; k++) ctx.fillRect(-160 + k * 38, -322 + bob, 14, 10); }
    // the neck, the head (nod with the stride), the bell
    const nod = Math.sin(ph * TAU * 2 + 1) * 0.06;
    ctx.save(); ctx.translate(170, -290 + bob); ctx.rotate(nod);
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-10, -30); ctx.quadraticCurveTo(80, -20, 90, -130); ctx.quadraticCurveTo(95, -190, 130, -200); ctx.lineTo(150, -170); ctx.quadraticCurveTo(130, -150, 128, -110); ctx.quadraticCurveTo(120, 20, 10, 40); ctx.closePath(); ctx.fill(); ctx.strokeStyle = BD_INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = ttHex(mix(c, '#5a3a20', 0.3)); ctx.beginPath(); ctx.moveTo(95, -150); ctx.quadraticCurveTo(70, -90, 60, -40); ctx.lineTo(80, -40); ctx.quadraticCurveTo(95, -100, 110, -140); ctx.fill();   // shaggy neck hair
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(118, -196); ctx.quadraticCurveTo(112, -222, 126, -230); ctx.lineTo(124, -246); ctx.lineTo(138, -232); ctx.quadraticCurveTo(160, -232, 178, -218); ctx.quadraticCurveTo(204, -206, 210, -192); ctx.quadraticCurveTo(212, -180, 200, -178); ctx.quadraticCurveTo(196, -170, 184, -172); ctx.quadraticCurveTo(160, -176, 140, -170); ctx.quadraticCurveTo(122, -176, 118, -196); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = BD_INK; ellipse(ctx, 160, -210, 5, 4); ctx.fill(); ctx.beginPath(); ctx.moveTo(122, -222); ctx.lineTo(116, -238); ctx.lineTo(130, -226); ctx.fill();
    ctx.strokeStyle = BD_INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(196, -192); ctx.lineTo(206, -190); ctx.stroke();
    const bs = Math.sin(ph * TAU * 2) * 0.4; ctx.save(); ctx.translate(70, -40); ctx.rotate(bs); ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 30); ctx.stroke(); ctx.fillStyle = '#c8962e'; ctx.beginPath(); ctx.moveTo(-10, 30); ctx.lineTo(10, 30); ctx.lineTo(14, 52); ctx.lineTo(-14, 52); ctx.fill(); ctx.restore();
    ctx.restore();
    ctx.fillStyle = cd; ctx.beginPath(); ctx.moveTo(-195, -270 + bob); ctx.quadraticCurveTo(-230, -230 + bob, -222, -180 + bob); ctx.lineTo(-212, -182 + bob); ctx.quadraticCurveTo(-214, -230 + bob, -190, -250 + bob); ctx.fill();   // tail
    leg(-150, -220 + bob, ph, true); leg(80, -220 + bob, o.pace ? ph : ph + 0.5, true);   // o.pace: the camel's real lateral gait (both near legs together)
    ctx.restore();
}
// the valley: snow peaks, foothills, a mud-brick settlement with felt tents and poplars, the caravan road
function bdCentralAsia(ctx, t, cam, o = {}) {
    const hz = o.horizon ?? 1050;
    layer(ctx, cam, 0.1, () => bdSky(ctx, t, { kind: o.sky || 'gold', sun: o.sun || [860, 300], y1: hz, cy0: 0, cy1: 500, cloudA: 0.3, cloud: '#fff0dc', seed: 8 }));
    layer(ctx, cam, 0.22, () => bdPeaks(ctx, t, hz - 120, { haze: '#e8c8a8' }));
    layer(ctx, cam, 0.4, () => {   // foothills, brown and ochre, a few far tents
        for (const [y0, c, a] of [[hz - 60, '#9a7a5a', 70], [hz + 20, '#8a6a46', 50]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-600, y0 + 400); for (let x = -600; x <= W + 600; x += 30) ctx.lineTo(x, y0 - a * (0.5 + 0.5 * Math.sin(x * 0.006 + y0)) - 20 * Math.sin(x * 0.02)); ctx.lineTo(W + 600, y0 + 400); ctx.fill(); }
        for (let k = 0; k < 5; k++) bdYurt(ctx, -100 + k * 300 + (k % 2) * 60, hz + 10 + (k % 2) * 16, 26, t, { smoke: k % 2 === 0, seed: k + 30 });
        fogLayer(ctx, t, hz - 80, 200, 'rgb(240,200,160)', 0.22, 6, 3);
    });
    layer(ctx, cam, 0.65, () => {   // the settlement on a terrace
        ctx.fillStyle = lg(ctx, 0, hz + 60, 0, hz + 360, [[0, '#a07a50'], [1, '#6a4a2e']]); ctx.fillRect(-700, hz + 60, W + 1400, 700);
        const r = rngFrom(51);
        for (let k = 0; k < 9; k++) { const hx = -380 + k * 210 + r() * 50; bdMudHouse(ctx, hx, hz + 190 + (k % 3) * 18, 130 + r() * 70, 80 + r() * 60, { seed: 60 + k, lit: k % 3 === 1 }); }
        for (let k = 0; k < 10; k++) bdPoplar(ctx, -300 + k * 170 + r() * 60, hz + 200 + r() * 40, 200 + r() * 90, t, k);
        bdYurt(ctx, 780, hz + 250, 70, t, { seed: 41 }); bdYurt(ctx, 120, hz + 270, 60, t, { seed: 42, band: '#2a4a6a' });
    });
    layer(ctx, cam, 1.0, () => {   // the road: packed earth, stones, dry grass
        ctx.fillStyle = lg(ctx, 0, hz + 300, 0, 1920, [[0, '#8a6a46'], [1, '#3a2814']]); ctx.fillRect(-700, hz + 300, W + 1400, 1200);
        ctx.fillStyle = lg(ctx, 0, hz + 380, 0, 1920, [[0, '#b89a70'], [1, '#6a4e30']]); ctx.beginPath(); ctx.moveTo(-700, hz + 520); ctx.quadraticCurveTo(540, hz + 380, W + 700, hz + 460); ctx.lineTo(W + 700, hz + 700); ctx.quadraticCurveTo(540, hz + 620, -700, hz + 780); ctx.fill();
        const r = rngFrom(77); ctx.strokeStyle = '#a89058'; ctx.lineWidth = 2.5; for (let k = 0; k < 220; k++) { const gx = r() * (W + 600) - 300, gy = hz + 340 + Math.pow(r(), 0.8) * 900, gh = 10 + (gy - hz) * 0.05, sw = Math.sin(t * 2 + gx * 0.02) * 4; if (gy > hz + 500 && gy < hz + 760) continue; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + sw, gy - gh / 2, gx + sw * 2, gy - gh); ctx.stroke(); }
        for (let k = 0; k < 40; k++) { const sx = r() * (W + 400) - 200, sy = hz + 360 + r() * 1000, sz = 4 + (sy - hz) * 0.02; ctx.fillStyle = 'rgba(90,70,50,0.6)'; ellipse(ctx, sx, sy, sz, sz * 0.5); ctx.fill(); }
    });
}
// ---------------------------------------------------------------- THE MAP (parchment portolan; GEO from geo_europe.js)
// GEO map space: lon = -14 + x / 16.12, lat = 64.0 - y / 23.64 (equirectangular, lat0 47).
const bdLL = (lon, lat) => [(lon + 14) * 16.12, (64.0 - lat) * 23.64];
const BD_PLACES = { Caffa: [35.38, 45.03], Constantinople: [28.98, 41.01], Messina: [15.55, 38.19], Genoa: [8.93, 44.41], Venice: [12.33, 45.44], Marseille: [5.37, 43.3],
    Paris: [2.35, 48.86], London: [-0.12, 51.5], Ragusa: [18.09, 42.65], Sarai: [47.5, 47.8], Tana: [39.3, 47.1] };
let BD_LANDPATH = null;
function bdLandPath() { if (BD_LANDPATH) return BD_LANDPATH; const p = new Path2D(); for (const poly of GEO.land) { p.moveTo(poly[0], poly[1]); for (let i = 2; i < poly.length; i += 2) p.lineTo(poly[i], poly[i + 1]); p.closePath(); } return BD_LANDPATH = p; }
// o: cx, cy (map units at the screen centre), sc (px per map unit), route 0..1 (ink-draw progress), dark 0..1 (the spread
// from Messina, 1347 -> 1351), labels, ships
function bdMap(ctx, t, o = {}) {
    const sc = o.sc ?? 1.9, cx = o.cx ?? 560, cy = o.cy ?? 420, M = (x, y) => [W / 2 + (x - cx) * sc, H * 0.42 + (y - cy) * sc];
    // parchment
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#d8c49a'], [0.5, '#e6d4ac'], [1, '#c8b084']]); ctx.fillRect(-200, -200, W + 400, H + 400);
    ttGrime(ctx, -200, -200, W + 400, H + 400, 0.5, 31, 1.6);
    ctx.save(); ctx.translate(W / 2 - cx * sc, H * 0.42 - cy * sc); ctx.scale(sc, sc);
    const land = bdLandPath();
    // sea tint + rhumb lines (portolan)
    ctx.fillStyle = 'rgba(110,140,130,0.22)'; ctx.fillRect(-400, -400, 1800, 1500);
    ctx.strokeStyle = 'rgba(120,60,40,0.18)'; ctx.lineWidth = 1 / sc * 1.4; const [rx, ry] = bdLL(18, 40); for (let k = 0; k < 32; k++) { const a = k / 32 * TAU; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + Math.cos(a) * 1400, ry + Math.sin(a) * 1400); ctx.stroke(); }
    // land: warm parchment, an ink coastline with an offset shadow line
    ctx.fillStyle = '#e8d6ae'; ctx.fill(land); ctx.save(); ctx.clip(land); ttGrime(ctx, -100, -100, 1200, 1000, 0.35, 33, 0.6 / sc * 2); ctx.restore();
    ctx.strokeStyle = 'rgba(60,40,24,0.35)'; ctx.lineWidth = 5 / sc; ctx.stroke(land); ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 1.6 / sc; ctx.stroke(land);
    // rivers (faint)
    ctx.strokeStyle = 'rgba(70,100,120,0.45)'; ctx.lineWidth = 1.2 / sc; for (const [, pts] of GEO.rivers) { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.stroke(); }
    // the darkening: from Messina outward, ragged edge, a red ember front
    if (o.dark > 0) { const [mx, my] = bdLL(15.55, 38.19), R = o.dark * 900;
        ctx.save(); ctx.clip(land); const g = ctx.createRadialGradient(mx, my, 0, mx, my, Math.max(1, R)); g.addColorStop(0, 'rgba(20,8,8,0.88)'); g.addColorStop(0.82, 'rgba(30,10,10,0.82)'); g.addColorStop(0.93, 'rgba(160,30,20,0.55)'); g.addColorStop(1, 'rgba(160,30,20,0)');
        ctx.fillStyle = g; ctx.fillRect(mx - R, my - R, R * 2, R * 2); ctx.restore(); }
    // the route: Central Asia (off the east edge) -> Sarai -> Tana -> Caffa -> Constantinople -> Messina -> Genoa / Marseille
    if (o.route > 0) { const pts = [[60, 46], [47.5, 47.8], [39.3, 47.1], [35.38, 45.03], [31, 43], [28.98, 41.01], [26, 39.5], [24, 36.5], [20, 35.6], [15.55, 38.19], [12, 40.5], [9.4, 43.6], [8.93, 44.41]].map(p => bdLL(p[0], p[1]));
        let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
        const upto = o.route * L; ctx.strokeStyle = '#8a1a14'; ctx.lineWidth = 3.4 / sc; ctx.setLineDash([9 / sc, 6 / sc]); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); let acc = 0, head = pts[0];
        for (let i = 1; i < pts.length; i++) { if (acc + seg[i - 1] <= upto) { ctx.lineTo(pts[i][0], pts[i][1]); head = pts[i]; acc += seg[i - 1]; } else { const u = (upto - acc) / seg[i - 1]; head = [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]; ctx.lineTo(head[0], head[1]); break; } }
        ctx.stroke(); ctx.setLineDash([]); glow(ctx, head[0], head[1], 22 / sc * 2, '#ff4a2a', 0.6); ctx.fillStyle = '#8a1a14'; ellipse(ctx, head[0], head[1], 5 / sc, 5 / sc); ctx.fill(); }
    ctx.restore();
    // cities and labels in screen space (constant size)
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const n of (o.labels || [])) { const [lx, ly] = bdLL(...BD_PLACES[n]), [sx, sy] = M(lx, ly), hi = (o.hot || []).includes(n);
        ctx.fillStyle = hi ? '#8a1a14' : '#3a2414'; ellipse(ctx, sx, sy, hi ? 9 : 6, hi ? 9 : 6); ctx.fill(); ctx.strokeStyle = '#f0e2c0'; ctx.lineWidth = 2; ctx.stroke();
        // V3: per-label offsets (o.lab[name] = [dx, dy, align]) so neighbours never overlap, and an ink switch for
        // contrast once the map has gone dark (ivory letters with a dark outline)
        const lo = (o.lab && o.lab[n]) || [0, n === 'Messina' ? 34 : -32, 'center'], inv = (o.dark || 0) > 0.45;
        ctx.textAlign = lo[2] || 'center'; ctx.font = `700 ${hi ? 50 : 40}px Cinzel`; ctx.lineWidth = inv ? 8 : 6; ctx.strokeStyle = inv ? 'rgba(16,8,6,0.92)' : 'rgba(232,214,174,0.9)'; ctx.strokeText(n.toUpperCase(), sx + lo[0], sy + lo[1]);
        ctx.fillStyle = hi ? (inv ? '#ff6a50' : '#8a1a14') : (inv ? '#f2e6c8' : '#3a2414'); ctx.fillText(n.toUpperCase(), sx + lo[0], sy + lo[1]); ctx.textAlign = 'center'; }
    if (o.east) { ctx.font = '700 34px Cinzel'; ctx.fillStyle = '#3a2414'; ctx.textAlign = 'right'; ctx.font = '700 44px Cinzel'; ctx.fillText('CENTRAL ASIA →', W - 30, M(...bdLL(52, 46))[1] + 170); }
    ctx.restore();
    // compass rose (bottom left), sepia vignette
    { const x = 170, y = 1560, R = 110, sp = Math.sin(t * 0.4) * 0.02; ctx.save(); ctx.translate(x, y); ctx.rotate(sp); for (let k = 0; k < 8; k++) { ctx.rotate(TAU / 8); ctx.fillStyle = k % 2 ? '#8a1a14' : '#3a2414'; ctx.beginPath(); ctx.moveTo(0, -R * (k % 2 ? 0.6 : 1)); ctx.lineTo(12, 0); ctx.lineTo(-12, 0); ctx.closePath(); ctx.fill(); }
        ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, R * 0.45, 0, TAU); ctx.stroke(); ctx.restore(); }
    vignette(ctx, 0.55, '60,30,10');
}
// ---------------------------------------------------------------- THE MARKET (Tetanus street + stalls, crowd, livestock)
function bdStall(ctx, x, y, w, t, o = {}) {   // a trestle stall with a striped awning, goods on the board
    const r = rngFrom(o.seed || 1), a1 = o.awn || ['#8a2a22', '#2a4a6a', '#6a5a2a', '#3a5a3a'][Math.floor(r() * 4)], h = 300, L = x - w / 2, flap = Math.sin(t * 2.2 + x * 0.01) * 6;
    ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(L + 10, y); ctx.lineTo(L + 10, y - h); ctx.moveTo(L + w - 10, y); ctx.lineTo(L + w - 10, y - h); ctx.stroke();
    if (!o.empty || o.shut) {
        ctx.fillStyle = '#5a3a20'; ctx.fillRect(L, y - 120, w, 22); ctx.fillStyle = '#3a2414'; ctx.fillRect(L + 20, y - 98, 10, 98); ctx.fillRect(L + w - 30, y - 98, 10, 98);
        // awning: stripes, a scalloped edge that moves in the wind
        const aw = o.shut ? 0.3 : 1; ctx.save(); ctx.beginPath(); ctx.moveTo(L - 20, y - h - 10); ctx.lineTo(L + w + 20, y - h - 10); ctx.lineTo(L + w + 30, y - h + 70 * aw + flap); for (let k = 0; k <= 8; k++) ctx.quadraticCurveTo(L + w + 30 - (k + 0.5) * (w + 60) / 9, y - h + 90 * aw + flap, L + w + 30 - (k + 1) * (w + 60) / 9, y - h + 70 * aw + flap); ctx.closePath(); ctx.clip();
        for (let k = 0; k < 10; k++) { ctx.fillStyle = k % 2 ? a1 : '#e8dcc0'; ctx.fillRect(L - 30 + k * (w + 60) / 9, y - h - 20, (w + 60) / 9, 140); } ctx.fillStyle = lg(ctx, 0, y - h, 0, y - h + 90, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.3)']]); ctx.fillRect(L - 40, y - h - 20, w + 80, 140); ctx.restore();
    }
    if (o.empty) { if (o.shut) { ctx.fillStyle = '#4a3420'; ctx.fillRect(L + 6, y - 250, w - 12, 150); ctx.strokeStyle = '#2a1a0e'; ctx.lineWidth = 3; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(L + 6 + k * (w - 12) / 5, y - 250); ctx.lineTo(L + 6 + k * (w - 12) / 5, y - 100); ctx.stroke(); } } return; }
    // goods
    const g = o.goods || ['bread', 'veg', 'cloth', 'pots'][Math.floor(r() * 4)];
    for (let k = 0; k < 7; k++) { const gx = L + 30 + k * (w - 60) / 6, gy = y - 124;
        if (g === 'bread') { ctx.fillStyle = '#c88a3a'; ellipse(ctx, gx, gy - 14, 26, 16); ctx.fill(); ctx.fillStyle = '#e8b060'; ellipse(ctx, gx - 6, gy - 20, 14, 6); ctx.fill(); ctx.strokeStyle = '#7a4a1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx - 10, gy - 22); ctx.lineTo(gx + 8, gy - 10); ctx.stroke(); }
        else if (g === 'veg') { ctx.fillStyle = ['#c84a22', '#d8a030', '#5a8a3a', '#8a2a4a'][k % 4]; ellipse(ctx, gx, gy - 14, 20, 16); ctx.fill(); ctx.fillStyle = '#4a7a2a'; ctx.fillRect(gx - 2, gy - 34, 4, 10); }
        else if (g === 'cloth') { ctx.fillStyle = ['#6a2a4a', '#2a4a6a', '#a87a3a', '#4a6a3a'][k % 4]; ctx.fillRect(gx - 26, gy - 30, 52, 30); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(gx - 26, gy - 30, 52, 6); }
        else { ctx.fillStyle = ['#8a4a2a', '#a8683a', '#6a3a1e'][k % 3]; ctx.beginPath(); ctx.moveTo(gx - 18, gy); ctx.quadraticCurveTo(gx - 28, gy - 30, gx - 10, gy - 44); ctx.lineTo(gx + 10, gy - 44); ctx.quadraticCurveTo(gx + 28, gy - 30, gx + 18, gy); ctx.fill(); } }
}
function bdChicken(ctx, x, y, s, t, seed = 1) { const pk = Math.max(0, Math.sin(t * 5 + seed * 2)) ** 6; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = ['#e8e0d0', '#a8683a', '#4a3020'][seed % 3]; ellipse(ctx, 0, -30, 34, 24); ctx.fill(); ctx.beginPath(); ctx.moveTo(-30, -36); ctx.lineTo(-52, -60); ctx.lineTo(-40, -28); ctx.fill();
    ctx.save(); ctx.translate(26, -46); ctx.rotate(pk * 0.9); ellipse(ctx, 6, -8, 14, 14); ctx.fill(); ctx.fillStyle = '#c82a1a'; ellipse(ctx, 6, -24, 6, 5); ctx.fill(); ctx.fillStyle = '#e8a030'; ctx.beginPath(); ctx.moveTo(18, -8); ctx.lineTo(30, -4); ctx.lineTo(18, -1); ctx.fill(); ctx.fillStyle = '#111'; ellipse(ctx, 10, -10, 2.5, 2.5); ctx.fill(); ctx.restore();
    ctx.strokeStyle = '#c8902a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(-8, 0); ctx.moveTo(6, -8); ctx.lineTo(8, 0); ctx.stroke(); ctx.restore(); }
// the square: o.empty (shuttered, straw blowing), o.crowd (a callback to draw the people between the stall rows)
function bdMarket(ctx, t, cam, o = {}) {
    ttStreetW(ctx, t, cam, { time: o.time || 'dusk', lamp: o.empty ? 0 : 1 });
    layer(ctx, cam, 0.9, () => { const r = rngFrom(91);
        for (const [x, y, w, sd] of [[-180, 1290, 300, 1], [150, 1270, 240, 2], [930, 1270, 260, 3], [1250, 1290, 300, 4]]) bdStall(ctx, x, y, w, t, { seed: sd + (o.seedK || 0), empty: o.empty, shut: o.empty, goods: sd === 3 ? 'bread' : undefined }); });
    if (o.crowd) o.crowd(ctx);
    layer(ctx, cam, 1.0, () => {
        if (!o.empty) for (let k = 0; k < 4; k++) bdChicken(ctx, 380 + k * 90 + Math.sin(t * 0.7 + k) * 30, 1500 + (k % 2) * 40, 0.8, t, k);
        else { const r = rngFrom(17); ctx.strokeStyle = 'rgba(200,170,90,0.7)'; ctx.lineWidth = 3; for (let k = 0; k < 40; k++) { const sx = ((r() * 1600 + t * (120 + r() * 160)) % 1600) - 260, sy = 1350 + r() * 500 + Math.sin(t * 3 + k) * 10, a = t * 4 + k; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a) * 18, sy + Math.sin(a) * 6); ctx.stroke(); } }
    });
}
// ---------------------------------------------------------------- THE BELL TOWER (inside the belfry, roofs beyond)
function bdBell(ctx, x, y, s, ang) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    ctx.fillStyle = '#3a2414'; ctx.fillRect(-90, -30, 180, 40);                     // the headstock
    ctx.fillStyle = lg(ctx, -110, 0, 110, 0, [[0, '#4a3418'], [0.35, '#c8963e'], [0.55, '#f0c870'], [1, '#5a3a18']]);
    ctx.beginPath(); ctx.moveTo(-50, 10); ctx.quadraticCurveTo(-62, 80, -72, 150); ctx.quadraticCurveTo(-110, 190, -118, 220); ctx.lineTo(118, 220); ctx.quadraticCurveTo(110, 190, 72, 150); ctx.quadraticCurveTo(62, 80, 50, 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2a1a08'; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = 'rgba(255,230,160,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-90, 190); ctx.lineTo(90, 190); ctx.stroke();
    ctx.fillStyle = '#2a1a08'; ctx.save(); ctx.rotate(-ang * 0.6); ctx.fillRect(-6, 30, 12, 170); ellipse(ctx, 0, 205, 16, 16); ctx.fill(); ctx.restore();   // the clapper lags
    ctx.restore(); }
// o.swing(t) -> angle of the big bell; o.rope: the sexton's hands y
function bdBellTower(ctx, t, cam, o = {}) {
    layer(ctx, cam, 0.25, () => { bdSky(ctx, t, { kind: o.sky || 'storm', y1: 1500, cy0: 200, cy1: 900, cloudA: 0.5, cloud: '#6a5a6a', seed: 12 });
        ctx.save(); ctx.translate(0, 280); for (let k = 0; k < 7; k++) ttJettyHouse(ctx, -200 + k * 230, 1500, 180, 200 + (k % 3) * 70, { seed: 120 + k, lit: 0.3, fog: 0.35, fogC: '#5a5068' }); ctx.restore();
        for (let k = 0; k < 9; k++) { const bx = ((t * 70 + k * 160) % 1500) - 200, by = 500 + Math.sin(k * 2 + t) * 60 + k * 20, f = Math.sin(t * 9 + k) * 10; ctx.strokeStyle = '#1a1418'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx - 20, by - f); ctx.quadraticCurveTo(bx - 8, by, bx, by + 2); ctx.quadraticCurveTo(bx + 8, by, bx + 20, by - f); ctx.stroke(); }   // crows
    });
    layer(ctx, cam, 1.0, () => {   // the belfry: stone arch openings, timber frame
        ctx.save(); ctx.beginPath(); ctx.rect(-600, -600, W + 1200, H + 1200); for (const ax of [120, 960]) { ctx.moveTo(ax + 330, 1500); ctx.lineTo(ax + 330, 650); ctx.arc(ax, 650, 330, 0, Math.PI, true); ctx.lineTo(ax - 330, 1500); ctx.closePath(); }
        ctx.fillStyle = '#5a5048'; ctx.fill('evenodd'); ctx.clip('evenodd'); ttFillTile(ctx, ttStoneTile('#6a5e52'), -600, -600, W + 1200, H + 1200, 0.9); ctx.fillStyle = 'rgba(10,8,14,0.45)'; ctx.fillRect(-600, -600, W + 1200, H + 1200); ctx.restore();
        ttBeam(ctx, -600, 300, W + 1200, 70, '#2a1a0e', 0.3, 5); ttBeam(ctx, 300, 300, 60, 1300, '#2a1a0e', 0.3, 6, true); ttBeam(ctx, 720, 300, 60, 1300, '#2a1a0e', 0.3, 7, true);
        ctx.fillStyle = '#2a1a10'; ctx.fillRect(-600, 1500, W + 1200, 600); ttFillTile(ctx, ttPlankTile('#3a2414'), -600, 1500, W + 1200, 600, 0.7);
    });
}
// ---------------------------------------------------------------- THE CHURCH INTERIOR (gothic nave, stained glass, candles)
function bdChurchIn(ctx, t, cam, o = {}) {
    const fl = 0.85 + 0.15 * fbm(t * 3.3, 4);
    layer(ctx, cam, 0.6, () => {
        ctx.fillStyle = '#1a1620'; ctx.fillRect(-600, -600, W + 1200, H + 1200); ttFillTile(ctx, ttStoneTile('#4a4450'), -600, -600, W + 1200, 2000, 0.8); ctx.fillStyle = 'rgba(8,6,16,0.55)'; ctx.fillRect(-600, -600, W + 1200, 2000);
        // the apse window: a tall lancet with coloured panes, light shafts falling into the nave
        const wx = 540, wy = 160, ww = 230, wh = 640;
        ctx.save(); ctx.beginPath(); ctx.moveTo(wx - ww / 2, wy + wh); ctx.lineTo(wx - ww / 2, wy + 120); ctx.quadraticCurveTo(wx - ww / 2, wy - 20, wx, wy - 80); ctx.quadraticCurveTo(wx + ww / 2, wy - 20, wx + ww / 2, wy + 120); ctx.lineTo(wx + ww / 2, wy + wh); ctx.closePath(); ctx.clip();
        const r = rngFrom(19); for (let i = 0; i < 7; i++) for (let j = 0; j < 16; j++) { ctx.fillStyle = ['#2a4aa8', '#a82a2a', '#d8a030', '#3a8a5a', '#6a3a9a', '#2a6aa8'][Math.floor(r() * 6)]; ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t * 0.8 + i + j); ctx.fillRect(wx - ww / 2 + i * ww / 7, wy - 90 + j * 46, ww / 7, 46); }
        ctx.globalAlpha = 1; ctx.strokeStyle = '#120c10'; ctx.lineWidth = 5; for (let i = 0; i <= 7; i++) { ctx.beginPath(); ctx.moveTo(wx - ww / 2 + i * ww / 7, wy - 100); ctx.lineTo(wx - ww / 2 + i * ww / 7, wy + wh); ctx.stroke(); } for (let j = 0; j < 16; j++) { ctx.beginPath(); ctx.moveTo(wx - ww / 2, wy - 90 + j * 46); ctx.lineTo(wx + ww / 2, wy - 90 + j * 46); ctx.stroke(); }
        ctx.restore(); glow(ctx, wx, wy + 250, 420, '#8aa0ff', 0.25);
        ttShaft(ctx, [[wx - 100, wy + 100], [wx + 100, wy + 100], [wx + 420, 1700], [wx - 300, 1700]], '#9ab0ff', 0.1);
        // the altar with a cross and two candles
        ctx.fillStyle = '#3a3038'; ctx.fillRect(380, 1000, 320, 140); ctx.fillStyle = '#e8e0d0'; ctx.fillRect(370, 990, 340, 26); ctx.fillStyle = '#9a2a2a'; ctx.fillRect(500, 1016, 80, 124);
        ctx.fillStyle = '#c8963e'; ctx.fillRect(532, 860, 16, 130); ctx.fillRect(500, 892, 80, 14);
        for (const cx of [410, 670]) { ctx.fillStyle = '#efe6d0'; ctx.fillRect(cx - 7, 930, 14, 60); bdFlame(ctx, cx, 928, 1, t, cx); }
    });
    layer(ctx, cam, 0.85, () => {   // the arcade: piers and pointed arches both sides
        for (const side of [-1, 1]) for (let k = 0; k < 3; k++) { const px = 540 + side * (330 + k * 230), pw = 90 + k * 50, top = 80 - k * 140;
            ctx.fillStyle = lg(ctx, px - pw / 2, 0, px + pw / 2, 0, [[0, '#2a2430'], [0.5 - side * 0.2, '#6a5e64'], [1, '#1e1a24']]); ctx.fillRect(px - pw / 2, top, pw, 1900);
            ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3; for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.moveTo(px - pw / 2 + j * pw / 4, top); ctx.lineTo(px - pw / 2 + j * pw / 4, 1900); ctx.stroke(); } }
        // candle racks (votives) at the left pier, flickering
        for (let k = 0; k < 14; k++) { const cx = 120 + (k % 7) * 34, cy = 1180 + Math.floor(k / 7) * 40; ctx.fillStyle = '#e8dcc0'; ctx.fillRect(cx - 5, cy - 22, 10, 22); bdFlame(ctx, cx, cy - 22, 0.6, t, k * 3); }
        ctx.fillStyle = '#2a1a10'; ctx.fillRect(100, 1185, 250, 10); ctx.fillRect(100, 1225, 250, 10);
        glow(ctx, 220, 1160, 260, '#ffb060', 0.35 * fl);
    });
    layer(ctx, cam, 1.0, () => { ctx.fillStyle = lg(ctx, 0, 1300, 0, 1920, [[0, '#3a3236'], [1, '#141016']]); ctx.fillRect(-600, 1300, W + 1200, 800); ttFillTile(ctx, ttStoneTile('#3a3438'), -600, 1300, W + 1200, 800, 0.6); ctx.fillStyle = 'rgba(10,8,14,0.5)'; ctx.fillRect(-600, 1300, W + 1200, 800);
        ttPool(ctx, 540, 1500, 400, 120, '#9ab0ff', 0.12); ttPool(ctx, 220, 1360, 300, 90, '#ffb060', 0.25 * fl); });
}
function bdFlame(ctx, x, y, s, t, seed = 1) { const f = 0.85 + 0.15 * Math.sin(t * 17 + seed) + 0.1 * fbm(t * 6, seed), lean = Math.sin(t * 2.3 + seed) * 3;
    glow(ctx, x, y - 10 * s, 44 * s, '#ffb050', 0.45 * f); ctx.fillStyle = '#ffd890'; ctx.beginPath(); ctx.moveTo(x - 5 * s, y); ctx.quadraticCurveTo(x - 6 * s, y - 12 * s * f, x + lean * s, y - 24 * s * f); ctx.quadraticCurveTo(x + 6 * s, y - 12 * s * f, x + 5 * s, y); ctx.fill(); ctx.fillStyle = '#fff6e0'; ellipse(ctx, x, y - 6 * s, 2.5 * s, 5 * s); ctx.fill(); }
// ---------------------------------------------------------------- RAGUSA (Dubrovnik) 1377: the walled city on the sea
function bdCityWall(ctx, x0, x1, y, h, o = {}) {   // a curtain wall with merlons, towers every o.step
    const st = o.stone || '#c8b08a'; ctx.fillStyle = lg(ctx, 0, y - h, 0, y, [[0, ttHex(mix(st, '#fff0d0', 0.15))], [1, ttHex(mix(st, '#3a2a20', 0.35))]]); ctx.fillRect(x0, y - h, x1 - x0, h);
    ttFillTile(ctx, ttStoneTile(st), x0, y - h, x1 - x0, h, 0.35); ctx.fillStyle = 'rgba(255,220,170,0.12)'; ctx.fillRect(x0, y - h, x1 - x0, h);
    ctx.fillStyle = ttHex(mix(st, '#3a2a20', 0.15)); for (let x = x0; x < x1; x += 30) ctx.fillRect(x, y - h - 18, 18, 18);
    for (let x = x0 + (o.step || 260) / 2; x < x1; x += o.step || 260) { const tw = 70, th = h + 80; ctx.fillStyle = lg(ctx, x - tw / 2, 0, x + tw / 2, 0, [[0, ttHex(mix(st, '#3a2a20', 0.3))], [0.6, st], [1, ttHex(mix(st, '#3a2a20', 0.4))]]); ctx.fillRect(x - tw / 2, y - th, tw, th);
        ctx.fillStyle = ttHex(mix(st, '#3a2a20', 0.15)); for (let k = 0; k < 4; k++) ctx.fillRect(x - tw / 2 - 6 + k * 22, y - th - 20, 14, 20); ctx.fillStyle = '#2a1e18'; ctx.fillRect(x - 5, y - th + 40, 10, 26); }
}
function bdRagusa(ctx, t, cam, o = {}) {
    const hz = o.horizon ?? 980;
    layer(ctx, cam, 0.1, () => bdSky(ctx, t, { kind: 'gold', sun: o.sun || [240, 640], y1: hz + 40, cy0: 60, cy1: 600, cloudA: 0.35, cloud: '#ffe0c0', seed: 15 }));
    layer(ctx, cam, 0.25, () => { ctx.fillStyle = '#7a7088'; ctx.beginPath(); ctx.moveTo(-600, hz); for (let x = -600; x <= W + 600; x += 30) ctx.lineTo(x, hz - 300 - 120 * Math.sin(x * 0.003 + 2) - 30 * Math.sin(x * 0.017)); ctx.lineTo(W + 600, hz); ctx.fill(); ctx.fillStyle = 'rgba(255,200,150,0.3)'; ctx.fillRect(-600, hz - 450, W + 1400, 450); });   // Mount Srd
    layer(ctx, cam, 0.45, () => bdSea(ctx, t, hz, 2400, { streakX: (o.sun || [240])[0], c0: '#7a8aa0', c1: '#1a2a40', hl: '#ffd8a0', foam: '230,235,245' }));
    layer(ctx, cam, 0.55, () => {   // the city: houses climbing behind the walls, the bell tower, the sea wall and the harbour mole
        ctx.save(); ctx.translate(o.cityX ?? 0, 0); const r = rngFrom(61);
        for (let row = 0; row < 3; row++) for (let k = 0; k < 9; k++) bdStoneHouse(ctx, 120 + k * 110 + (row % 2) * 50, hz - 40 - row * 70, 100 + r() * 30, 120 + r() * 70, { seed: 200 + row * 10 + k, lit: 0.3, tower: row === 2 && k === 4 });
        bdCityWall(ctx, 40, 1100, hz + 40, 170, { step: 250 });
        ctx.fillStyle = '#6a5a4a'; ctx.fillRect(40, hz + 40, 1060, 14);
        // the round Minčeta-style tower at the left corner
        const tx = 70, ty = hz + 40; ctx.fillStyle = lg(ctx, tx - 90, 0, tx + 90, 0, [[0, '#8a7458'], [0.55, '#d8c098'], [1, '#6a5640']]); ctx.fillRect(tx - 90, ty - 330, 180, 330); ctx.fillStyle = '#a89070'; for (let k = 0; k < 7; k++) ctx.fillRect(tx - 96 + k * 28, ty - 352, 16, 22);
        ctx.restore();
    });
    layer(ctx, cam, 0.7, () => { ctx.fillStyle = 'rgba(255,210,170,0.1)'; ctx.fillRect(-600, hz + 50, W + 1200, 40); });
}
// ---------------------------------------------------------------- THE MODERN LAB
function bdMicroscope(ctx, x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
    const body = '#e8ecf0', dark = '#2a3038';
    ctx.fillStyle = dark; ctx.beginPath(); ctx.roundRect(-150, -40, 300, 40, 12); ctx.fill();                                   // base
    ctx.fillStyle = lg(ctx, -40, 0, 40, 0, [[0, '#9aa4b0'], [0.5, body], [1, '#7a8490']]); ctx.beginPath(); ctx.moveTo(60, -40); ctx.quadraticCurveTo(120, -200, 70, -380); ctx.lineTo(10, -380); ctx.quadraticCurveTo(60, -200, 0, -40); ctx.closePath(); ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = 3; ctx.stroke();   // arm
    ctx.fillStyle = dark; ctx.fillRect(-110, -170, 170, 20);                                                                       // stage
    ctx.fillStyle = 'rgba(200,230,255,0.7)'; ctx.fillRect(-80, -178, 90, 8);                                                       // slide
    glow(ctx, -35, -150, 60, '#bfe0ff', 0.6 + 0.2 * Math.sin(t * 3));                                                              // stage light
    ctx.save(); ctx.translate(-20, -360); ctx.rotate(-0.45); ctx.fillStyle = lg(ctx, -24, 0, 24, 0, [[0, '#7a8490'], [0.5, body], [1, '#6a7480']]); ctx.fillRect(-24, -40, 48, 220); ctx.fillStyle = dark; ctx.fillRect(-18, -80, 36, 44); ctx.fillRect(-30, 180, 60, 30); ctx.restore();   // tube, eyepiece, nosepiece
    ctx.fillStyle = dark; ellipse(ctx, 60, -110, 26, 26); ctx.fill(); ctx.fillStyle = '#9aa4b0'; ellipse(ctx, 60, -110, 12, 12); ctx.fill();   // focus knob
    ctx.restore(); }
function bdLab(ctx, t, cam, o = {}) {
    layer(ctx, cam, 0.6, () => {
        ctx.fillStyle = lg(ctx, 0, -300, 0, 1400, [[0, '#dfe8ee'], [1, '#b8c4cc']]); ctx.fillRect(-600, -600, W + 1200, 2100);
        // a wide window: a morning city, soft
        ctx.fillStyle = lg(ctx, 0, 180, 0, 900, [[0, '#9ac4e8'], [1, '#e8f0f4']]); ctx.fillRect(560, 180, 640, 700); const r = rngFrom(71);
        for (let k = 0; k < 9; k++) { const bw = 60 + r() * 80, bh = 120 + r() * 380, bx = 580 + k * 75; ctx.fillStyle = `rgba(${150 + r() * 30 | 0},${170 + r() * 30 | 0},${190 + r() * 20 | 0},0.8)`; ctx.fillRect(bx, 880 - bh, bw, bh); ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (let j = 0; j < bh / 30; j++) ctx.fillRect(bx + 8, 880 - bh + 10 + j * 30, bw - 16, 6); }
        ttClouds(ctx, t, 560, 1200, 200, 420, '#ffffff', 0.5, 4, 5);
        ctx.strokeStyle = '#8a96a0'; ctx.lineWidth = 14; ctx.strokeRect(560, 180, 640, 700); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(880, 180); ctx.lineTo(880, 880); ctx.stroke();
        // shelves with reagent bottles, a biohazard-free sharps bin, a poster of a cell
        for (const sy of [380, 640]) { ctx.fillStyle = '#9aa6ae'; ctx.fillRect(-120, sy, 620, 16); for (let k = 0; k < 9; k++) { const bx = -80 + k * 62, bh = 50 + (k % 3) * 22; ctx.fillStyle = ['#c8e0f0', '#8a5a2a', '#e8f0f8', '#3a6a9a', '#d8e8d0'][k % 5]; ctx.fillRect(bx, sy - bh, 36, bh); ctx.fillStyle = '#fff'; ctx.fillRect(bx + 4, sy - bh * 0.6, 28, 14); ctx.fillStyle = '#2a3038'; ctx.fillRect(bx + 8, sy - bh - 10, 20, 10); } }
        // ceiling lights
        for (const lx of [200, 760]) { ctx.fillStyle = '#f8fcff'; ctx.fillRect(lx - 140, -40, 280, 24); glow(ctx, lx, 0, 320, '#ffffff', 0.4); }
        glow(ctx, 880, 520, 600, '#fff8e8', 0.3);
    });
    layer(ctx, cam, 1.0, () => {   // the bench: white top, grey cabinets, pipettes, flasks with coloured media
        ctx.fillStyle = lg(ctx, 0, 1240, 0, 1290, [[0, '#ffffff'], [1, '#c8d0d6']]); ctx.fillRect(-600, 1240, W + 1200, 50);
        ctx.fillStyle = '#7a8690'; ctx.fillRect(-600, 1290, W + 1200, 700); ctx.strokeStyle = '#5a646c'; ctx.lineWidth = 4; for (let k = 0; k < 8; k++) { ctx.strokeRect(-560 + k * 300, 1320, 280, 600); ctx.fillStyle = '#c8d0d6'; ctx.fillRect(-440 + k * 300, 1350, 40, 10); }
        for (const [fx, c] of [[60, '#e8c040'], [150, '#d86a8a'], [960, '#8ac8e8']]) { ctx.fillStyle = 'rgba(220,235,245,0.6)'; ctx.beginPath(); ctx.moveTo(fx - 14, 1110); ctx.lineTo(fx + 14, 1110); ctx.lineTo(fx + 14, 1150); ctx.lineTo(fx + 50, 1240); ctx.lineTo(fx - 50, 1240); ctx.lineTo(fx - 14, 1150); ctx.closePath(); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(fx - 34, 1200); ctx.lineTo(fx + 34, 1200); ctx.lineTo(fx + 50, 1240); ctx.lineTo(fx - 50, 1240); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#8a96a0'; ctx.lineWidth = 2; ctx.stroke(); }
        if (o.scope !== false) bdMicroscope(ctx, o.scopeX ?? 700, 1245, o.scopeS ?? 1.1, t);
    });
}
