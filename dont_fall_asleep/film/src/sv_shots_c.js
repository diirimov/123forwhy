// ============================================================================
// THE SLEEPING VILLAGE · 37.71 – 46.29 s: the abandoned uranium mine (Krasnogorsk), a few kilometres from Kalachi.
//   37.714 unison · 40.286 snare roll · 40.714 fill · 41.143 RETURN impact (crash) · 44.357 – 44.571 STOP (the beat
//   holds its breath) · kobyz 41.143 42.857 44.143 44.571 · accents 41.464 42.0 42.643 43.179 43.714 44.893 45.429 46.071
// ============================================================================
'use strict';
const LT_MINE = { x: -0.6, key: '#ffd8a8', amb: '#2a2630', rim: '#ffc890', rimK: 1, k: 0.85 };
// crows: a flock that lifts off on an event and wheels away; (x0,y0) the roost
function svCrows(ctx, t, te, x0, y0, n = 14, s = 1, seed = 4) {
    const d = t - te, r = rngFrom(seed);
    for (let k = 0; k < n; k++) { const vx = (r() - 0.3) * 500 * s, vy = -(200 + r() * 300) * s, ph = r() * 6;
        let x = x0 + (r() - 0.5) * 200 * s, y = y0 + (r() - 0.5) * 40 * s, flap = 0;
        if (d > 0) { const q = d + r() * 0.1; x += vx * q + Math.sin(q * 2 + ph) * 60 * s; y += vy * q + 60 * q * q * s; flap = Math.sin(t * 22 + ph); }
        ctx.save(); ctx.translate(x, y); ctx.scale(s * (vx < 0 ? -1 : 1), s); ctx.fillStyle = '#121014';
        ctx.beginPath(); ctx.ellipse(0, 0, 18, 7, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(14, -3); ctx.lineTo(26, 0); ctx.lineTo(14, 3); ctx.fill();
        if (d > 0) { ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-14, -30 * flap, -34, -40 * flap); ctx.lineTo(4, 0); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(0, -26 * flap, 10, -34 * flap); ctx.lineTo(6, 0); ctx.fill(); } else { ctx.fillRect(-4, 4, 3, 10); }
        ctx.restore(); }
}
// god rays from a low sun behind something (backlight): radial fan, screen
function svRays(ctx, t, x, y, len, a = 0.18, c = '#ffd8a0', n = 9, seed = 3) {
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const r = rngFrom(seed);
    for (let k = 0; k < n; k++) { const ang = Math.PI * (0.35 + 0.5 * k / n) + fbm(t * 0.3 + k, seed) * 0.05, w = 0.03 + r() * 0.05;
        ctx.fillStyle = lg(ctx, x, y, x + Math.cos(ang) * len, y + Math.sin(ang) * len, [[0, col(c, a * (0.6 + 0.4 * r()))], [1, col(c, 0)]]);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang - w) * len, y + Math.sin(ang - w) * len); ctx.lineTo(x + Math.cos(ang + w) * len, y + Math.sin(ang + w) * len); ctx.closePath(); ctx.fill(); }
    glow(ctx, x, y, 220, 'rgba(255,220,170,1)', 0.5); ctx.restore();
}
// a lattice headframe seen from any angle: base (bx,by), top (tx,ty), width at base w0 / top w1; returns the top point
function svHeadframe(ctx, bx, by, tx, ty, w0, w1, c = '#3a2216', lw = 1) {
    const L1 = [bx - w0, by], L2 = [bx + w0, by], T1 = [tx - w1, ty], T2 = [tx + w1, ty], P = (A, B, q) => [lerp(A[0], B[0], q), lerp(A[1], B[1], q)];
    ctx.strokeStyle = c; ctx.lineCap = 'square'; const beam = (a, b, w) => { ctx.lineWidth = w * lw; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); };
    beam(L1, T1, 12); beam(L2, T2, 12); for (let k = 0; k < 8; k++) { const a = k / 8, b = (k + 1) / 8; beam(P(L1, T1, a), P(L2, T2, b), 4); beam(P(L2, T2, a), P(L1, T1, b), 4); beam(P(L1, T1, b), P(L2, T2, b), 5); }
    return [tx, ty];
}
// ---------------------------------------------------------------- T1 · 37.714 – 39.429: the mine from above (a high
// oblique crane down). The terraced pit with poisoned green water at its bottom, the rusted headframe's long shadow
// across the yard, the roofless buildings, rails and an ore cart; crows wheel below the camera with their shadows on the
// ground; layer by layer the distance dissolves into dust (atmospheric perspective) to Kalachi on the horizon.
// 37.714 the unison: the crows turn as one · 38.143 / 39.0 claps: dust devils lift · 38.571 accent: a gust
shot(37.7143, 39.4286, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: 40 - 60 * u, y: -120 + 160 * easeInOut(u, 2), z: 1.04 + 0.1 * easeInOut(u, 2), r: 0.02 }, haze = '#cdb89a', HY = 430;
    const fade = (c, k) => col(mix(c, haze, k));
    L(ctx, cam, 0.1, () => { ctx.fillStyle = lg(ctx, 0, -300, 0, HY + 40, [[0, '#7a7c86'], [0.7, '#d8c4a4'], [1, '#e8d0a8']]); ctx.fillRect(-400, -400, W + 800, HY + 460); glow(ctx, 1000, HY - 60, 500, 'rgba(255,214,160,1)', 0.45); });
    // the far steppe, Kalachi a thin band of roofs, smoke leaning toward it - almost lost in the haze
    L(ctx, cam, 0.25, () => { ctx.fillStyle = fade('#8a7a5a', 0.75); ctx.fillRect(-400, HY, W + 800, 300);
        for (let k = 0; k < 30; k++) { const x = 120 + k * 20 + hash(k) * 10; ctx.fillStyle = fade('#4a4648', 0.68); ctx.fillRect(x, HY + 8 - hash(k + 1) * 8, 14, 10); }
        ctx.fillStyle = fade('#6a6252', 0.6); for (const [cx, w, h] of [[-100, 500, 70], [880, 600, 90], [1300, 300, 50]]) { ctx.beginPath(); ctx.moveTo(cx - w / 2, HY + 60); ctx.quadraticCurveTo(cx, HY + 60 - h * 1.8, cx + w / 2, HY + 60); ctx.fill(); } });
    // middle ground: two spoil heaps (terrikons), hazed
    L(ctx, cam, 0.5, () => { for (const [cx, cy, w, h, k] of [[160, 720, 520, 260, 0.45], [1020, 760, 640, 300, 0.4]]) { ctx.fillStyle = lg(ctx, cx - w / 2, 0, cx + w / 2, 0, [[0, fade('#4a4238', k)], [0.55, fade('#857868', k)], [1, fade('#3a342c', k)]]); ctx.beginPath(); ctx.moveTo(cx - w / 2, cy); ctx.quadraticCurveTo(cx - w * 0.1, cy - h * 1.9, cx + w / 2, cy); ctx.fill(); }
        ctx.fillStyle = fade('#6a5a44', 0.42); ctx.fillRect(-400, 700, W + 800, 200); });
    // the pit: terraces stepping down in rings of ochre, rust and grey; a haul road; toxic water at the bottom
    L(ctx, cam, 0.75, () => { const cx = 520, cy = 1020, rx = 640, ry = 250;
        ctx.fillStyle = fade('#7a6a50', 0.25); ctx.fillRect(-400, 860, W + 800, 500);
        for (let k = 0; k < 7; k++) { const f = 1 - k * 0.12, c = ['#9a8462', '#7a5a3a', '#8a7a66', '#6a4a30', '#7a7064', '#5a4632', '#4a3e30'][k];
            ctx.fillStyle = fade(c, 0.22 - k * 0.02); ellipse(ctx, cx, cy + k * 18, rx * f, ry * f); ctx.fill(); ctx.strokeStyle = 'rgba(30,20,12,0.35)'; ctx.lineWidth = 3; ellipse(ctx, cx, cy + k * 18 + 4, rx * f, ry * f); ctx.stroke();
            ctx.strokeStyle = 'rgba(255,230,190,0.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy + k * 18 - 2, rx * f, ry * f, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
        const g = 0.6 + 0.4 * Math.sin(t * 1.3); ctx.fillStyle = rg(ctx, cx, cy + 130, 10, 170, [[0, `rgba(150,190,90,${0.9})`], [1, 'rgba(70,100,50,0.9)']]); ellipse(ctx, cx, cy + 130, 160, 55); ctx.fill(); ctx.fillStyle = `rgba(220,255,170,${0.25 * g})`; ellipse(ctx, cx - 40, cy + 120, 60, 10); ctx.fill();
        ctx.strokeStyle = fade('#a8987a', 0.2); ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(cx, cy + 50, rx * 0.72, ry * 0.62, 0, Math.PI * 0.2, Math.PI * 1.1); ctx.stroke(); });
    // near: the yard. The roofless winding house, rails curving to it with an ore cart, the headframe and its long shadow
    L(ctx, cam, 1, () => { ctx.fillStyle = lg(ctx, 0, 1250, 0, 2200, [[0, '#6e5e46'], [1, '#3a3022']]); ctx.beginPath(); ctx.moveTo(-400, 1300); ctx.quadraticCurveTo(540, 1220, W + 400, 1290); ctx.lineTo(W + 400, 2300); ctx.lineTo(-400, 2300); ctx.fill(); svNoise(ctx, -300, 1250, W + 600, 1000, 500, '#1a140e', 0.35, 61, 4);
        // the headframe's shadow first (sun low and right): a long lattice streak across the yard toward the left
        ctx.save(); ctx.globalAlpha = 0.4; ctx.filter = 'blur(2px)'; ctx.translate(860, 1660); ctx.transform(1, 0, 0.71, -0.3, 0, 0); svHeadframe(ctx, 0, 0, 40, -680, 110, 46, 'rgba(10,8,6,1)', 2.2); ctx.restore();
        // rails: two pairs curving in, sleepers; the ore cart, rusted, tipped a little
        for (const off of [0, 90]) { ctx.strokeStyle = '#2a2218'; ctx.lineWidth = 7; for (const g of [-26, 26]) { ctx.beginPath(); ctx.moveTo(-200 + off, 2100 + g); ctx.quadraticCurveTo(260 + off, 1500 + g * 0.6, 620 + off * 0.3, 1400 + g * 0.3); ctx.stroke(); } }
        ctx.save(); ctx.translate(260, 1640); ctx.rotate(-0.38); ctx.fillStyle = '#5a3420'; ctx.beginPath(); ctx.moveTo(-90, -70); ctx.lineTo(90, -70); ctx.lineTo(70, 20); ctx.lineTo(-70, 20); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#8a4a22'; ctx.fillRect(-90, -76, 180, 12); ctx.fillStyle = '#2a1a10'; ellipse(ctx, -46, 26, 18, 18); ctx.fill(); ellipse(ctx, 46, 26, 18, 18); ctx.fill(); ctx.restore();
        // the winding house from above: walls, the roof caved in (rafters showing), weeds in it
        ctx.fillStyle = '#7a7468'; ctx.beginPath(); ctx.moveTo(-60, 1360); ctx.lineTo(420, 1330); ctx.lineTo(460, 1470); ctx.lineTo(-40, 1510); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#2a2620'; ctx.beginPath(); ctx.moveTo(-40, 1510); ctx.lineTo(460, 1470); ctx.lineTo(460, 1580); ctx.lineTo(-40, 1630); ctx.closePath(); ctx.fill(); for (let k = 0; k < 6; k++) { ctx.fillStyle = '#0e0e10'; ctx.fillRect(-10 + k * 78, 1525 - k * 3.5, 40, 60); }
        ctx.fillStyle = '#1a1612'; ctx.beginPath(); ctx.moveTo(140, 1360); ctx.lineTo(380, 1345); ctx.lineTo(400, 1440); ctx.lineTo(170, 1460); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#5a4a3a'; ctx.lineWidth = 5; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(150 + k * 44, 1362 - k * 3); ctx.lineTo(170 + k * 42, 1456 - k * 3); ctx.stroke(); }
        // the headframe, rising toward the camera (we look down on it), rim-lit by the low sun on its right edges
        const top = svHeadframe(ctx, 860, 1660, 900, 980, 110, 46, '#4a2a18', 1.6);
        ctx.strokeStyle = '#3a2214'; ctx.lineWidth = 16; ellipse(ctx, top[0], top[1] - 40, 90, 70); ctx.stroke(); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = 'rgba(255,180,110,0.35)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(970, 1660); ctx.lineTo(946, 980); ctx.stroke(); ctx.restore(); });
    // crows below the camera: they wheel as one, turning on the unison (37.714) and the gust (38.571); shadows on the ground
    L(ctx, cam, 1.05, () => { const r = rngFrom(19), turn = 0.6 * svStep(t, 38.5714, 0.2, 0.1);
        for (let k = 0; k < 9; k++) { const a = t * 0.9 + k * 0.7 + turn, R = 160 + r() * 90, x = 620 + Math.cos(a) * R * 1.4, y = 1120 + Math.sin(a) * R * 0.5, fl = Math.sin(t * 16 + k);
            ctx.fillStyle = 'rgba(10,8,6,0.25)'; ellipse(ctx, x - 260, y + 420, 16, 5); ctx.fill();
            ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = '#100e10'; ellipse(ctx, 0, 0, 7, 16); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(-20, -6 * fl, -36, 4 - 10 * fl); ctx.lineTo(0, 6); ctx.quadraticCurveTo(20, -6 * fl, 36, 4 - 10 * fl); ctx.closePath(); ctx.fill(); ctx.restore(); } });
    // dust devils lift on the claps; a gust sweeps a veil of dust over everything on the accent
    for (const [te, x] of [[38.1429, 300], [39.0, 820]]) { const d = t - te; if (d < 0 || d > 1.2) continue; ctx.save(); ctx.filter = 'blur(10px)'; for (let k = 0; k < 8; k++) { const h = d * 500 * (k / 8); ctx.fillStyle = `rgba(210,190,150,${0.3 * (1 - d / 1.2)})`; ellipse(ctx, x + Math.sin(t * 8 + k) * (20 + k * 8), 1450 - h, 30 + k * 6, 12 + k * 3); ctx.fill(); } ctx.restore(); }
    const gust = svHit(t, 38.5714, 0.5); svWindHaze(ctx, t, 900, 700, 0.2 + 0.25 * gust, '#d8c4a4'); svDust(ctx, t, 140, [0, 0, W, H], '#e8d8c0', 0.35 + 0.3 * gust, 33, 900);
    svRays(ctx, t, 1180, 360, 1800, 0.14, '#ffd0a0', 9, 23); svPool(ctx, 540, 1000, 1200, 0.3, '20,14,10');
}, { post: { grade: 'rgba(120,90,60,0.2)' }, name: 'T1 the mine from above' });
// ---------------------------------------------------------------- T2 · 39.429 – 41.143: ground level, backlit by a low sun.
// Sergei, small at the fence with a dosimeter, walks the wire; the sign swings; crows on the headframe lift on 41.143
shot(39.4286, 41.1429, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: 120 - 160 * u, y: -60 + 40 * u, z: 1.0 + 0.1 * easeInOut(u, 2), r: 0 };
    svMine(ctx, t, cam, { wind: 110 });
    L(ctx, cam, 0.6, () => { svRays(ctx, t, 980 - 40, 1100 - 960, 1600, 0.16, '#ffd0a0', 11, 5); svCrows(ctx, t, 41.1429, 980, 1100 - 1000 + 60, 10, 0.7, 8); });
    L(ctx, cam, 1, () => { // Sergei at the fence, the dosimeter raised; he stops on the roll (40.286) and looks up
        const stop = smooth(span(t, 40.2, 40.5)), wx = 260 + 180 * Math.min(u, 0.75), pose = Object.assign(ttWalkPose(t * (1 - stop), { cad: 0.8, step: 160, handN: [120, 120 - 60 * stop], handF: [-70, 330] }), { dir: 1, turn: 0.1, lean: 0.05, ex: { lookY: -0.4 * stop } });
        const J = svFig(ctx, wx, 1660, 0.36, SERGEI, pose, LT_MINE, t, 0.8); if (J && J.hand) { const [x, y] = J.hand; ctx.fillStyle = '#1a1c1a'; ctx.fillRect(x - 10, y - 26, 22, 34); ctx.fillStyle = svPls(SV_ACC, t, 0.08) > 0.3 ? '#ff5a3a' : '#7ae07a'; ellipse(ctx, x + 1, y - 18, 3, 3); ctx.fill(); } });
    // the low sun behind the tower throws long shadows toward us: the fence posts, Sergei
    L(ctx, cam, 1, () => { ctx.fillStyle = 'rgba(14,10,6,0.35)'; for (let k = -2; k < 8; k++) { const px = k * 260 + 40, fy = 1620; ctx.beginPath(); ctx.moveTo(px - 14, fy); ctx.lineTo(px + 14, fy); ctx.lineTo(px - 220 + 30, fy + 560); ctx.lineTo(px - 220 - 30, fy + 560); ctx.closePath(); ctx.fill(); } });
    // a tumbleweed bounds across on the beats (snare roll 40.286 sends it off, the fill 40.714 bounces it high)
    { const d = t - 40.2857; if (d > 0) { const x = 1250 - 700 * d, b = Math.abs(Math.sin(d * Math.PI * 2.33)) * (120 + 140 * svHit(t, 40.7143, 0.3)), y = 1800 - b, r = rngFrom(5);
        ctx.save(); ctx.translate(x, y); ctx.rotate(-d * 7); ctx.strokeStyle = '#8a7650'; ctx.lineWidth = 3; for (let k = 0; k < 40; k++) { const a = r() * TAU, a2 = a + 1 + r() * 2, rr = 40 + r() * 30; ctx.beginPath(); ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); ctx.quadraticCurveTo(0, 0, Math.cos(a2) * rr, Math.sin(a2) * rr); ctx.stroke(); } ctx.restore();
        ctx.fillStyle = 'rgba(10,8,6,0.3)'; ellipse(ctx, x - 60, 1860, 60, 12); ctx.fill(); } }
    // foreground: a rusted ore cart on its rails, out of focus, lower left
    soft(ctx, 'tCart', 9, c => { c.save(); c.translate(120, 1980); c.fillStyle = '#4a2a18'; c.beginPath(); c.moveTo(-260, -260); c.lineTo(260, -260); c.lineTo(200, 40); c.lineTo(-200, 40); c.closePath(); c.fill(); c.fillStyle = '#7a3a1a'; c.fillRect(-270, -276, 540, 26); c.fillStyle = 'rgba(160,90,40,0.4)'; c.fillRect(-180, -220, 200, 120); c.fillStyle = '#1a120c'; ellipse(c, -130, 60, 60, 60); c.fill(); ellipse(c, 130, 60, 60, 60); c.fill(); c.restore(); });
    svPool(ctx, 540, 900, 1200, 0.35, '20,14,10');
}, { post: { grade: 'rgba(110,80,50,0.22)' }, name: 'T2 the mine, ground level, backlit' });
// ---------------------------------------------------------------- U · 41.143 – 42.857: RETURN. Low angle up the rusted
// headframe: the sheave wheel creaks round in the wind, jerking on each accent; the crows burst off it on the impact
shot(41.1429, 42.8571, (ctx, lt, t, dur) => {
    const hit = svHit(t, 41.1429, 0.12), sh = shake(t, 10 * hit, 3, 20), cam = { x: sh.x, y: sh.y + 40 - 80 * lt / dur, z: 1.0 + 0.06 * lt, r: -0.04 + 0.02 * lt };
    L(ctx, cam, 0.2, () => svSky(ctx, t, -500, -500, 2200, 2600, { top: '#3a3a4e', hor: '#e8a870', warm: '#ffb070', sunX: 0.2, cloud: '#6a5a62', shadow: '#2a2432', seed: 71, n: 18, wind: 140 }));
    L(ctx, cam, 0.5, () => svRays(ctx, t, 160, 1500, 2000, 0.2, '#ffc890', 12, 9));
    L(ctx, cam, 1, () => {
        // the tower in steep perspective: legs converge upward; lattice; rivets
        ctx.strokeStyle = '#2a1810'; ctx.lineCap = 'square'; const beam = (a, b, w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); };
        const L1 = [-120, 2100], L2 = [1300, 2100], T1 = [380, 420], T2 = [760, 420];
        beam(L1, T1, 70); beam(L2, T2, 70); for (let k = 0; k < 9; k++) { const a = k / 9, b = (k + 1) / 9, P = (A, B, q) => [lerp(A[0], B[0], q), lerp(A[1], B[1], q)]; beam(P(L1, T1, a), P(L2, T2, b), 18 - k); beam(P(L2, T2, a), P(L1, T1, b), 18 - k); beam(P(L1, T1, a), P(L2, T2, a), 26 - k * 2); }
        ctx.fillStyle = '#2a1810'; ctx.fillRect(330, 380, 480, 70);
        // the sheave wheel: turns in fits (a jerk on each accent), cables, rust
        const acc = [41.1429, 41.4643, 42.0, 42.6429], rot = acc.reduce((m, a) => m + 0.4 * svStep(t, a, 0.12, 0.25), 0) + 0.1 * t;
        ctx.save(); ctx.translate(570, 260); ctx.rotate(rot); ctx.strokeStyle = '#1e120c'; ctx.lineWidth = 30; ellipse(ctx, 0, 0, 230, 230); ctx.stroke(); ctx.lineWidth = 12; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 222, Math.sin(a) * 222); ctx.stroke(); }
          ctx.fillStyle = '#2a1810'; ellipse(ctx, 0, 0, 40, 40); ctx.fill(); ctx.restore();
        ctx.strokeStyle = 'rgba(30,20,14,0.9)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(340, 260); ctx.quadraticCurveTo(200 + Math.sin(t * 3) * 20, 1000, 120, 2000); ctx.stroke();
        // rim light along the iron (the sun is low left)
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = 'rgba(255,170,100,0.35)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(L1[0] + 30, L1[1]); ctx.lineTo(T1[0] + 10, T1[1]); ctx.stroke(); ctx.beginPath(); ctx.arc(570, 260, 245, Math.PI * 0.6, Math.PI * 1.3); ctx.stroke(); ctx.restore();
        // a loose sheet of iron banging against the frame on the accents
        { const bang = svPls(acc, t, 0.1); ctx.save(); ctx.translate(860, 760); ctx.rotate(0.3 - 0.35 * bang + Math.sin(t * 5) * 0.05); ctx.fillStyle = '#4a2a1a'; ctx.fillRect(0, -10, 260, 140); ctx.fillStyle = 'rgba(160,80,40,0.4)'; ctx.fillRect(20, 10, 120, 60); ctx.restore(); }
    });
    L(ctx, cam, 1.1, () => svCrows(ctx, t, 41.1429, 560, 470, 18, 1.4, 12));
    svDust(ctx, t, 60, [0, 0, W, H], '#e8d8c0', 0.35, 41, 1100);
}, { post: { grade: 'rgba(110,70,50,0.24)' }, name: 'U headframe, the wheel creaks' });
// ---------------------------------------------------------------- V · 42.857 – 44.571: inside the winding house. Light
// stabs through the broken roof; the dosimeter needle swings; on 44.357 the music stops - everything stops with it
// (the dust hangs in the beams, the needle freezes); on 44.571 it all moves again
function svStopTime(t) { const a = 44.3571, b = 44.5714; return t < a ? t : t < b ? a : t - (b - a); }   // frozen clock for the stop
shot(42.8571, 44.5714, (ctx, lt, t0, dur) => {
    const t = svStopTime(t0), cam = { x: 40 - 80 * lt / dur, y: 0, z: 1.08 + 0.05 * lt, r: 0 }, stopped = t0 >= 44.3571;
    ctx.fillStyle = '#0c0a0a'; ctx.fillRect(0, 0, W, H);
    L(ctx, cam, 0.85, () => {
        // concrete walls, a peeling green dado, a dead control panel with round dials, a 1990 wall calendar
        ctx.fillStyle = lg(ctx, 0, 0, 0, 1900, [[0, '#2a2824'], [0.5, '#3a3630'], [1, '#14120e']]); ctx.fillRect(-300, -100, 1700, 2100);
        ctx.fillStyle = '#2a3a2e'; ctx.fillRect(-300, 1000, 1700, 900); svStains(ctx, -300, 0, 1700, 1900, 30, '#0e0c0a', 81);
        ctx.fillStyle = '#3a4038'; ctx.fillRect(80, 700, 860, 560); ctx.fillStyle = '#22261e'; ctx.fillRect(100, 720, 820, 520);
        for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const dx = 200 + i * 200, dy = 840 + j * 240; ctx.fillStyle = '#c8c4b0'; ellipse(ctx, dx, dy, 70, 70); ctx.fill(); ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 1.5; for (let k = 0; k < 9; k++) { const a = Math.PI * (1.1 + 0.8 * k / 8); ctx.beginPath(); ctx.moveTo(dx + Math.cos(a) * 52, dy + Math.sin(a) * 52); ctx.lineTo(dx + Math.cos(a) * 62, dy + Math.sin(a) * 62); ctx.stroke(); }
            ctx.strokeStyle = '#a82a1a'; ctx.lineWidth = 4; const na = Math.PI * (1.15 + 0.1 * hash(i * 3 + j)); ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx + Math.cos(na) * 50, dy + Math.sin(na) * 50); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ellipse(ctx, dx - 20, dy - 24, 30, 14, -0.4); ctx.fill(); }
        ctx.fillStyle = '#d8d0b8'; ctx.fillRect(1000, 300, 220, 300); ctx.fillStyle = '#a82a1a'; ctx.fillRect(1000, 300, 220, 60); ctx.fillStyle = '#f4ecd8'; ctx.font = '800 44px Inter'; ctx.fillText('1990', 1060, 346);
        ctx.fillStyle = '#3a3a3a'; for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) ctx.fillRect(1014 + i * 29, 380 + j * 40, 20, 26);
    });
    // the beams through the broken roof; the dust hangs during the stop
    svShaft(ctx, t, [[300, -100], [460, -100], [900, 1900], [500, 1900]], '#ffe8c8', 0.3, 60, 21);
    svShaft(ctx, t, [[700, -100], [780, -100], [1150, 1500], [950, 1500]], '#ffe8c8', 0.22, 30, 22);
    // a flapping sheet of torn roofing tar paper in the gap (it freezes too)
    { ctx.save(); ctx.translate(420, 0); ctx.rotate(0.2 + Math.sin(t * 7) * 0.2); ctx.fillStyle = '#14120e'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(60, 120 + Math.sin(t * 9) * 30, 20, 240); ctx.lineTo(-40, 200); ctx.closePath(); ctx.fill(); ctx.restore(); }
    // foreground: Sergei's gloved hand and the dosimeter; the needle swings on the accents and freezes on the stop
    const acc = [43.1786, 43.7143, 44.1429], kick = acc.reduce((m, a) => m + svHit(t, a, 0.18) * Math.sin((t - a) * 30) * 0.18, 0);
    soft(ctx, 'vH', 2, c => { svArmIK(c, [1200, 1900], [700, 1430], 1.4, -1, SERGEI.skin, LT_MINE, { curl: 0.85, sleeve: '#4a5a3a', side: 1, wrist: -0.6 }); });
    ctx.save(); ctx.translate(640, 1320); ctx.rotate(-0.12); ctx.fillStyle = lg(ctx, -180, 0, 180, 0, [[0, '#1a1c1a'], [0.5, '#3a3e3a'], [1, '#101210']]); ctx.beginPath(); ctx.roundRect(-190, -260, 380, 400, 30); ctx.fill();
      ctx.fillStyle = '#e8e4d0'; ctx.beginPath(); ctx.roundRect(-150, -220, 300, 190, 10); ctx.fill(); ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 2; for (let k = 0; k <= 10; k++) { const a = Math.PI * (1.15 + 0.7 * k / 10); ctx.beginPath(); ctx.moveTo(Math.cos(a) * 120, -50 + Math.sin(a) * 120); ctx.lineTo(Math.cos(a) * (k % 5 ? 108 : 98), -50 + Math.sin(a) * (k % 5 ? 108 : 98)); ctx.stroke(); }
      ctx.fillStyle = '#c83a2a'; ctx.beginPath(); ctx.arc(0, -50, 122, Math.PI * 1.72, Math.PI * 1.85); ctx.arc(0, -50, 104, Math.PI * 1.85, Math.PI * 1.72, true); ctx.fill();
      const na = Math.PI * (1.45 + 0.08 * Math.sin(t * 3) + kick); ctx.strokeStyle = '#111'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(Math.cos(na) * 112, -50 + Math.sin(na) * 112); ctx.stroke(); ctx.fillStyle = '#111'; ellipse(ctx, 0, -50, 9, 9); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.moveTo(-150, -220); ctx.lineTo(-40, -220); ctx.lineTo(-150, -90); ctx.fill(); ctx.restore();
    svPool(ctx, 600, 900, 1000, 0.45, '6,4,4');
    if (stopped && t0 < 44.5714) { ctx.fillStyle = 'rgba(20,24,30,0.18)'; ctx.fillRect(0, 0, W, H); }   // a breath held: slightly colder
}, { post: { grade: 'rgba(100,80,60,0.22)' }, name: 'V winding house, the stop' });
// ---------------------------------------------------------------- W · 44.571 – 46.286: from the spoil heaps, the wind lifts
// dust and carries it toward Kalachi (the rooftops a few km off, chimney smoke bending the same way); streams on accents
shot(44.5714, 46.2857, (ctx, lt, t, dur) => {
    const cam = { x: -60 + 120 * lt / dur, y: -20, z: 1.0 + 0.05 * lt, r: 0 }, acc = [44.5714, 44.8929, 45.4286, 46.0714];
    L(ctx, cam, 0.15, () => svSky(ctx, t, -500, -300, 2200, 1400, { top: '#4a4c5a', hor: '#e0b088', warm: '#ffb878', sunX: 0.85, cloud: '#8a7a78', shadow: '#3a3440', seed: 77, n: 16, wind: 120 }));
    L(ctx, cam, 0.35, () => { svSteppe(ctx, t, -700, 1000, 2600, 400, { seed: 9, g1: '#7a6a4c' });
        // Kalachi on the horizon: a band of small roofs, chimney smoke leaning right (downwind)
        for (let k = 0; k < 26; k++) { const x = 300 + k * 36 + hash(k) * 20, h = 18 + hash(k + 3) * 14; ctx.fillStyle = '#5a5654'; ctx.fillRect(x, 1000 - h, 30, h); ctx.fillStyle = '#3a3638'; ctx.beginPath(); ctx.moveTo(x - 4, 1000 - h); ctx.lineTo(x + 15, 1000 - h - 14); ctx.lineTo(x + 34, 1000 - h); ctx.fill(); }
        for (const x of [380, 620, 900]) ttSmoke(ctx, t, x, 975, '#b8b0a8', 0.3, x, 6, 120, 0.4);
        ctx.fillStyle = '#4a4a4c'; ctx.fillRect(1100, 900, 30, 100); ctx.fillRect(1134, 930, 26, 70); });
    L(ctx, cam, 0.7, () => { // the spoil heap (terrikon) close: grey-brown rubble, the dust ripping off its crest
        ctx.fillStyle = lg(ctx, 0, 1100, 0, 2100, [[0, '#5a4c38'], [1, '#1e1812']]); ctx.fillRect(-900, 1100, 3000, 1100);
        ctx.fillStyle = lg(ctx, -400, 0, 900, 0, [[0, '#3a342c'], [0.45, '#7a7064'], [0.7, '#5a5248'], [1, '#2a2620']]); ctx.beginPath(); ctx.moveTo(-800, 1950); ctx.quadraticCurveTo(-200, 1000, 300, 1060); ctx.quadraticCurveTo(500, 1100, 900, 1950); ctx.fill();
        const r = rngFrom(31); for (let k = 0; k < 300; k++) { const x = -600 + r() * 1400, y = 1100 + r() * 800; ctx.fillStyle = col(mix('#2a2622', '#8a8278', r())); ellipse(ctx, x, y, 3 + r() * 10, 2 + r() * 6, r()); ctx.fill(); } });
    // rusted rails run from our feet toward Kalachi; an ore cart sits on them; a warning sign half sunk in the ground
    L(ctx, cam, 0.9, () => { const vx = 760, vy = 1010; ctx.strokeStyle = '#2a1e14'; for (const g of [-1, 1]) { ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(vx + g * 6, vy); ctx.lineTo(560 + g * 300, 2200); ctx.stroke(); }
        for (let k = 0; k < 18; k++) { const q = Math.pow(k / 18, 2), y = lerp(vy + 8, 2150, q), hw = lerp(10, 380, q); ctx.fillStyle = '#3a2c1e'; ctx.fillRect(lerp(vx, 560, q) - hw, y, hw * 2, lerp(2, 26, q)); }
        ctx.save(); ctx.translate(700, 1290); ctx.scale(0.55, 0.55); ctx.fillStyle = '#4a2a18'; ctx.beginPath(); ctx.moveTo(-160, -170); ctx.lineTo(160, -170); ctx.lineTo(120, 20); ctx.lineTo(-120, 20); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#1a120c'; ellipse(ctx, -80, 30, 36, 36); ctx.fill(); ellipse(ctx, 80, 30, 36, 36); ctx.fill(); ctx.restore();
        ctx.save(); ctx.translate(1010, 1820); ctx.rotate(0.35 + 0.04 * svPls(acc, t, 0.2)); ctx.fillStyle = '#b8a030'; ctx.fillRect(-120, -100, 240, 200); ctx.fillStyle = '#1a1612'; ellipse(ctx, 0, 0, 14, 14); ctx.fill(); for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * TAU / 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 76, a - 0.5, a + 0.5); ctx.closePath(); ctx.fill(); } ctx.fillStyle = 'rgba(90,40,10,0.5)'; ctx.fillRect(-120, 30, 240, 70); ctx.restore();
        ctx.fillStyle = '#3a2e20'; ctx.beginPath(); ctx.moveTo(840, 1900); ctx.quadraticCurveTo(1010, 1860, 1200, 1910); ctx.lineTo(1200, 2000); ctx.lineTo(840, 2000); ctx.fill(); });
    // the dust: sheets streaming from the crest toward the village, a gust on each accent
    const g = acc.reduce((m, a) => m + svHit(t, a, 0.35), 0);
    ctx.save(); ctx.filter = 'blur(18px)'; for (let k = 0; k < 18; k++) { const ph = ((t * (0.5 + 0.2 * g) + k / 18) % 1), x = lerp(260, 1400, ph) + cam.x * -0.7, y = lerp(1060, 900, ph) + Math.sin(k * 3 + t) * 40;
        ctx.fillStyle = `rgba(210,186,150,${(0.35 + 0.25 * g) * Math.sin(ph * Math.PI)})`; ellipse(ctx, x, y, 200 + 260 * ph, 50 + 60 * ph, -0.12); ctx.fill(); } ctx.restore();
    svDust(ctx, t, 90, [0, 700, W, 1300], '#e8d8c0', 0.4 + 0.2 * g, 51, 900);
    svRays(ctx, t, 1150, 820, 1400, 0.1, '#ffc890', 8, 13); svPool(ctx, 540, 1000, 1200, 0.3, '20,14,10');
}, { post: { grade: 'rgba(110,80,60,0.22)' }, name: 'W the wind carries the dust to Kalachi' });
