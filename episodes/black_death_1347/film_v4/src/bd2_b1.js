// ============================================================================
// THE BLACK DEATH · V2 batch 1 (bars 6 – 16, 10.746 – 28.657 s)
//  C1 Caffa 1346, the night quay: a rat runs down a mooring rope toward the lens; porters load grain behind.
//  C2 The hold of the galley: a swinging lantern, sacks, rats; the camera pushes into one rat's fur on the fill.
//  M1 Macro: a forest of hairs in dark field; a flea crawls, crouches and jumps on the kick.
//  M2 Inside the flea's gut: rod bacteria multiply on the beats (Yersinia pestis).
//  F1 Messina, the bakery at dawn: Piero kneads, Bianca copies him on her own lump of dough; he laughs.
//  F2 The doorway: Piero lifts Bianca onto his shoulders; Agnese brushes the flour off his beard.
//  F3 The market street, lively (camera A, matched later by D1).
//  F4 The stall: Piero hands a loaf over, his hand trembles, he wipes sweat; Bianca tugs his sleeve.
//  F5 Fever ECU: heat shimmer, the market swims, his eyes lose focus.
//  F6 Low on the mud: the basket falls, loaves roll at the lens on the roll; Agnese catches him.
// ============================================================================
'use strict';
const B1_CLAPS = (BM.events.clap || []).map(e => e.t ?? e);
const B1_BEATS = (BM.events.beat || BM.beats || []).map(e => e.t ?? e);
// a hit envelope: quick attack, exponential release
function b1Hit(t, t0, atk = 0.04, rel = 0.25) { if (t < t0) return 0; const d = t - t0; return (1 - Math.exp(-d / atk)) * Math.exp(-d / rel); }

// ---------------------------------------------------------------- props
function b1Loaf(ctx, x, y, s, rot = 0, c = '#c8873e') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, 4, 34, 74, 14); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -50, 0, 40, [[0, tint(c, 0.25)], [0.45, c], [1, shade(c, 0.55)]]); ctx.beginPath(); ctx.moveTo(-74, 26); ctx.bezierCurveTo(-84, -40, -30, -58, 0, -58); ctx.bezierCurveTo(34, -58, 86, -40, 74, 26); ctx.quadraticCurveTo(0, 40, -74, 26); ctx.fill();
    ctx.strokeStyle = 'rgba(60,28,8,0.7)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(250,220,170,0.75)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(-26 + k * 30, -40 + Math.abs(k) * 8); ctx.quadraticCurveTo(-10 + k * 30, -24, 4 + k * 30, -6 + Math.abs(k) * 6); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,250,235,0.35)'; ellipse(ctx, -20, -30, 30, 10, -0.3); ctx.fill();
    ctx.restore();
}
function b1Basket(ctx, x, y, s, rot = 0, loaves = 3) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    for (let k = 0; k < loaves; k++) b1Loaf(ctx, -60 + k * 60, -70 - (k % 2) * 16, 0.62, (k - 1) * 0.3, ['#c8873e', '#b87634', '#d0944a'][k % 3]);
    ctx.fillStyle = lg(ctx, -150, 0, 150, 0, [[0, '#4a3018'], [0.45, '#9a7040'], [1, '#3a2410']]); ctx.beginPath(); ctx.moveTo(-160, -60); ctx.lineTo(160, -60); ctx.lineTo(120, 50); ctx.quadraticCurveTo(0, 70, -120, 50); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(40,24,10,0.6)'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-150 + k * 4, -40 + k * 20); ctx.quadraticCurveTo(0, -30 + k * 22, 150 - k * 4, -40 + k * 20); ctx.stroke(); }
    for (let k = 0; k < 13; k++) { const u = k / 12; ctx.beginPath(); ctx.moveTo(lerp(-158, 158, u), -58); ctx.lineTo(lerp(-120, 120, u), 54); ctx.stroke(); }
    ctx.fillStyle = '#6a4a26'; ctx.beginPath(); ctx.roundRect(-166, -72, 332, 22, 10); ctx.fill(); ctx.strokeStyle = 'rgba(30,18,6,0.8)'; ctx.stroke();
    ctx.restore();
}
function b1Dough(ctx, x, y, s, press = 0, seed = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + 0.16 * press), s * (1 - 0.22 * press));
    ctx.fillStyle = 'rgba(40,24,10,0.35)'; ellipse(ctx, 0, 30, 150, 26); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -70, 0, 40, [[0, '#fbf1dc'], [0.6, '#e8d4b0'], [1, '#b8a07a']]); ctx.beginPath(); ctx.moveTo(-140, 24); ctx.bezierCurveTo(-150, -50, -60, -78, 0, -76); ctx.bezierCurveTo(70, -78, 156, -46, 140, 24); ctx.quadraticCurveTo(0, 46, -140, 24); ctx.fill();
    ctx.strokeStyle = 'rgba(140,110,70,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-70, -20 - 10 * press); ctx.quadraticCurveTo(-10, 6, 60, -26 - 10 * press); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ellipse(ctx, -30, -50, 50, 14, -0.2); ctx.fill();
    ctx.restore();
}
// flour dust on a board: a pale scatter
function b1Flour(ctx, x, y, w, h, a = 0.5, seed = 3) { const r = rngFrom(seed); ctx.fillStyle = `rgba(250,244,230,${a * 0.5})`; ellipse(ctx, x, y, w, h); ctx.fill(); for (let k = 0; k < 90; k++) { ctx.fillStyle = `rgba(255,250,240,${a * (0.2 + r() * 0.5)})`; ellipse(ctx, x + (r() - 0.5) * w * 2.2, y + (r() - 0.5) * h * 2.2, 2 + r() * 5, 1 + r() * 2); ctx.fill(); } }

// ---------------------------------------------------------------- a detailed rat (close-ups): side view, faces +x
// fur as layered strokes, a cool rim along the back, pink ears/feet/tail, wet eye with a catchlight, whiskers.
function b1Rat(ctx, x, y, s, t, o = {}) {
    const run = o.run ?? 1, ph = t * (o.speed || 13) + (o.seed || 0), d = o.dir || 1, sn = o.sniff ? Math.sin(t * 24) * 3 * (o.sniff === true ? 1 : o.sniff) : 0;
    const rim = o.rim || 'rgba(255,190,120,0.8)', hd = o.head || 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s * d, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const bob = -Math.abs(Math.sin(ph)) * 7 * run, arch = 0.5 + 0.5 * Math.sin(ph * 2) * run;
    // tail: long, scaly, tapering
    ctx.strokeStyle = '#9a7068'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-80, -30 + bob); ctx.bezierCurveTo(-150, -10 + Math.sin(ph) * 14, -210, -50 + Math.cos(ph * 0.7) * 18, -290, -24 + Math.sin(ph * 0.5) * 10); ctx.stroke();
    ctx.strokeStyle = '#c8968c'; ctx.lineWidth = 3; ctx.stroke();
    // far legs
    const leg = (lx, ph2, near, hind) => { const a = Math.sin(ph2) * 0.9 * run, lift = Math.max(0, Math.cos(ph2)) * 14 * run, kx = lx + (hind ? -16 : 8) + Math.sin(a) * 14, fx = lx + Math.sin(a) * 30;
        ctx.strokeStyle = near ? '#5a443c' : '#3a2c26'; ctx.lineWidth = hind ? 20 : 13; ctx.beginPath(); ctx.moveTo(lx, -40 + bob); ctx.lineTo(kx, -14 - lift * 0.5); ctx.lineTo(fx, -2 - lift); ctx.stroke();
        ctx.fillStyle = near ? '#d0a094' : '#9a7468'; ellipse(ctx, fx + 9, -1 - lift, 13, 5, 0.1); ctx.fill(); ctx.strokeStyle = 'rgba(80,40,30,0.6)'; ctx.lineWidth = 1.5; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(fx + 12 + k * 3, -1 - lift); ctx.lineTo(fx + 20 + k * 4, 2 - lift); ctx.stroke(); } };
    leg(-56, ph + 1.6, false, true); leg(40, ph + 3.1, false, false);
    // body: a long pear, back arched, belly lighter
    const body = new Path2D(); body.moveTo(-96, -34 + bob); body.bezierCurveTo(-104, -84 - 10 * arch + bob, -30, -98 - 8 * arch + bob, 30, -82 + bob); body.bezierCurveTo(60, -74 + bob, 78, -62 + bob, 92 + sn * 0.3 + hd * 6, -54 + bob - hd * 10);
    body.lineTo(70, -24 + bob); body.bezierCurveTo(20, -14 + bob, -60, -10 + bob, -96, -34 + bob); body.closePath();
    ctx.fillStyle = lg(ctx, 0, -100 + bob, 0, -10 + bob, [[0, o.col || '#5a4a40'], [0.6, '#3a2e28'], [1, '#6a564a']]); ctx.fill(body);
    // fur strokes
    ctx.save(); ctx.clip(body); const r = rngFrom(o.seed || 3);
    for (let k = 0; k < 160; k++) { const fx = -100 + r() * 190, fy = -96 + r() * 86 + bob, L = 10 + r() * 14; ctx.strokeStyle = r() < 0.5 ? 'rgba(20,14,10,0.45)' : 'rgba(150,130,110,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx - L, fy + L * 0.25); ctx.stroke(); }
    ctx.fillStyle = 'rgba(200,180,160,0.25)'; ellipse(ctx, -10, -18 + bob, 80, 14); ctx.fill();
    ctx.restore();
    // rim light along the back
    ctx.strokeStyle = rim; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-98, -44 + bob); ctx.bezierCurveTo(-100, -86 - 10 * arch + bob, -30, -100 - 8 * arch + bob, 30, -84 + bob); ctx.bezierCurveTo(56, -78 + bob, 76, -66 + bob, 90, -58 + bob); ctx.stroke();
    // fur fringe along the back
    ctx.strokeStyle = '#4a3a32'; ctx.lineWidth = 2; for (let k = 0; k < 26; k++) { const u = k / 25, bx = lerp(-96, 60, u), by = -36 - 58 * Math.sin(u * Math.PI * 0.95 + 0.15) - 8 * arch + bob; ctx.beginPath(); ctx.moveTo(bx, by + 4); ctx.lineTo(bx - 8, by - 4); ctx.stroke(); }
    // head: pointed muzzle, pink nose, ear, eye, whiskers
    ctx.save(); ctx.translate(70, -52 + bob); ctx.rotate(-0.08 - hd * 0.3 + sn * 0.01);
    ctx.fillStyle = lg(ctx, 0, -30, 0, 26, [[0, o.col || '#5a4a40'], [1, '#2e241e']]); ctx.beginPath(); ctx.moveTo(-10, -30); ctx.bezierCurveTo(30, -34, 60 + sn, -18, 78 + sn, 0); ctx.quadraticCurveTo(50, 18, 0, 22); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = rim; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, -31); ctx.bezierCurveTo(30, -34, 58 + sn, -18, 74 + sn, -4); ctx.stroke();
    ctx.fillStyle = '#d89a94'; ellipse(ctx, 78 + sn, 0, 8, 6); ctx.fill();
    ctx.fillStyle = '#b07a72'; ellipse(ctx, 6, -36, 18, 21, -0.4); ctx.fill(); ctx.fillStyle = '#7a4a44'; ellipse(ctx, 7, -35, 10, 13, -0.4); ctx.fill(); ctx.strokeStyle = rim; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(6, -36, 18, 21, -0.4, -2.6, -0.6); ctx.stroke();
    ctx.fillStyle = '#060404'; ellipse(ctx, 34, -12, 7.5, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,236,210,0.95)'; ellipse(ctx, 36.5, -14.5, 2.4, 2.4); ctx.fill();
    ctx.strokeStyle = 'rgba(230,220,210,0.7)'; ctx.lineWidth = 1.2; for (const a of [-0.25, -0.08, 0.08, 0.22]) { ctx.beginPath(); ctx.moveTo(70 + sn, 2); ctx.quadraticCurveTo(95 + sn, -4 + a * 30, 124 + sn, -8 + a * 70); ctx.stroke(); }
    ctx.restore();
    leg(-48, ph, true, true); leg(48, ph + 1.5, true, false);
    ctx.restore();
}
// a grain sack lying on its side: bulging oblong, the tied neck at one end, coarse weave, a lit top
function b1SackL(ctx, x, y, s, rot = 0, c = '#8a7656', seed = 1, lx = -0.5) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); const r = rngFrom(seed);
    const p = new Path2D(); p.moveTo(-150, 30); p.bezierCurveTo(-176, -40, -150, -96, -60, -100); p.bezierCurveTo(20, -108, 140, -100, 164, -60); p.quadraticCurveTo(176, -34, 160, -4); p.bezierCurveTo(130, 30, 40, 40, -40, 40); p.quadraticCurveTo(-110, 42, -150, 30); p.closePath();
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ellipse(ctx, 10, 36, 170, 16); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -110, 0, 44, [[0, tint(c, 0.25)], [0.4, c], [1, shade(c, 0.6)]]); ctx.fill(p); ctx.strokeStyle = 'rgba(30,20,10,0.8)'; ctx.lineWidth = 3; ctx.stroke(p);
    ctx.save(); ctx.clip(p); ctx.strokeStyle = 'rgba(40,28,14,0.18)'; ctx.lineWidth = 2; for (let k = -10; k < 20; k++) { ctx.beginPath(); ctx.moveTo(-180 + k * 16, -120); ctx.lineTo(-200 + k * 16, 60); ctx.stroke(); }
    for (let k = 0; k < 5; k++) { ctx.strokeStyle = 'rgba(30,20,10,0.35)'; ctx.lineWidth = 3; const x0 = -120 + r() * 220; ctx.beginPath(); ctx.moveTo(x0, -96); ctx.quadraticCurveTo(x0 + 20, -40, x0 - 6, 36); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,240,210,0.18)'; ellipse(ctx, -30, -80, 120, 18, -0.05); ctx.fill(); ctx.restore();
    ctx.fillStyle = shade(c, 0.25); for (let k = 0; k < 6; k++) { const a = -0.7 + k * 0.28; ctx.beginPath(); ctx.moveTo(158, -32); ctx.lineTo(158 + Math.cos(a) * 46, -32 + Math.sin(a) * 40); ctx.lineTo(158 + Math.cos(a + 0.14) * 30, -32 + Math.sin(a + 0.14) * 26); ctx.fill(); }
    ctx.strokeStyle = '#4a3420'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(166, -56); ctx.quadraticCurveTo(176, -32, 164, -8); ctx.stroke();
    ctx.restore();
}
// ---------------------------------------------------------------- C1 · CAFFA 1346, the night quay (10.746 – 12.537)
// Low on the mooring rope that runs from the galley's bow down to an iron bollard at the lens. A rat comes down the
// rope toward us in bursts (it freezes on beats 2 and 4, sniffs, runs on), sharp and torchlit; behind, porters carry
// grain sacks up the gangplank, soft; beyond the harbour the walls of Caffa and the siege fires on the hills.
function b1CaffaFar(c, t) {
    const hz = 1000;
    c.fillStyle = lg(c, 0, hz - 1300, 0, hz, [[0, '#070812'], [0.55, '#16162c'], [0.85, '#4a2426'], [1, '#7a3a24']]); c.fillRect(-1200, hz - 2400, W + 2400, 2440);
    for (let k = 0; k < 7; k++) ttSmoke(c, t, -300 + k * 260, hz - 170, '#6a3028', 0.24, 70 + k, 6, 620, 2.4);
    bd2Range(c, -700, hz - 30, W + 1400, 380, 61, { top: '#24161c', base: '#120c12', rim: 'rgba(255,130,70,0.45)' });
    const r = rngFrom(66); for (let k = 0; k < 40; k++) { const x = -500 + r() * (W + 1000), y = hz - 50 - r() * 170, f = bd2Flick(t, k * 1.7, 1.2), s = 0.6 + r() * 0.9; glow(c, x, y, 70 * s, '#ff6a20', 0.55 * f); c.fillStyle = col('#ffc070', 0.95 * f); ellipse(c, x, y, 3 * s, 4 * s); c.fill(); }
    // Caffa: curtain wall and square towers, dark against the fire-lit haze, a few lit loopholes
    const rr = rngFrom(67); c.fillStyle = '#100c14';
    c.fillRect(-700, hz - 120, W + 1400, 150); for (let x = -700; x < W + 700; x += 46) c.fillRect(x, hz - 146, 26, 28);
    for (let k = 0; k < 9; k++) { const x = -300 + k * 210 + rr() * 60, h = 230 + rr() * 170; c.fillStyle = '#120e16'; c.fillRect(x - 46, hz - h, 92, h + 30); for (let q = 0; q < 3; q++) c.fillRect(x - 52 + q * 38, hz - h - 26, 26, 28);
        c.fillStyle = 'rgba(255,140,80,0.25)'; c.fillRect(x - 46, hz - h, 3, h);   // fire rim on one edge
        if (rr() < 0.7) { const f = bd2Flick(t, k * 5, 0.8); c.fillStyle = col('#ffa050', 0.85 * f); c.fillRect(x - 5, hz - h + 70, 10, 18); glow(c, x, hz - h + 78, 50, '#ff8a3a', 0.4 * f); } }
    bd2NightSea(c, t, hz + 30, 2600, { moonX: 300 });
    for (let k = 0; k < 6; k++) { const x = -200 + k * 290, f = bd2Flick(t, k * 9, 1); c.save(); c.globalCompositeOperation = 'lighter'; for (let q = 0; q < 12; q++) { const y = hz + 50 + q * q * 5, w = 14 + q * 6 + Math.sin(t * 3 + q + k) * 6; c.fillStyle = col('#ff8a40', 0.18 * f * (1 - q / 12)); c.fillRect(x - w / 2 + Math.sin(t * 2.1 + q * 1.3) * 8, y, w, 4); } c.restore(); }
}
shot(BAR_T(6), BAR_T(7), (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: 30 - 70 * u, y: 10 - 30 * u, z: 1.02 + 0.06 * u, r: -0.012 };
    soft(ctx, 'c1far', 3, c => layer(c, cam, 0.25, () => b1CaffaFar(c, t)));
    // the galley (right) and the quay with the porters, second plane (soft)
    soft(ctx, 'c1gal', 1.6, c => layer(c, cam, 0.6, () => {
        c.fillStyle = lg(c, 0, 700, 0, 1300, [[0, '#3a2414'], [1, '#160c06']]); c.beginPath(); c.moveTo(620, 1240); c.quadraticCurveTo(900, 1270, 1500, 1210); c.lineTo(1500, 760); c.quadraticCurveTo(1000, 700, 660, 740); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(0,0,0,0.6)'; c.lineWidth = 5; for (let k = 0; k < 7; k++) { c.beginPath(); c.moveTo(650, 790 + k * 64); c.quadraticCurveTo(1000, 770 + k * 66, 1500, 800 + k * 60); c.stroke(); }
        c.strokeStyle = 'rgba(255,150,80,0.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(660, 742); c.quadraticCurveTo(1000, 702, 1500, 762); c.stroke();
        for (let k = 0; k < 9; k++) { const x = 720 + k * 90; c.strokeStyle = '#3a2614'; c.lineWidth = 10; c.beginPath(); c.moveTo(x, 780); c.lineTo(x - 40, 520 - (k % 2) * 30); c.stroke(); }
        c.fillStyle = '#4a3020'; c.beginPath(); c.moveTo(700, 860); c.lineTo(770, 860); c.lineTo(600, 1270); c.lineTo(510, 1270); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(10,6,2,0.8)'; c.lineWidth = 3; for (let k = 1; k < 9; k++) { const q = k / 9; c.beginPath(); c.moveTo(lerp(700, 510, q), lerp(860, 1270, q)); c.lineTo(lerp(770, 600, q), lerp(860, 1270, q)); c.stroke(); }
        c.fillStyle = lg(c, 0, 1250, 0, 1800, [[0, '#3a3230'], [1, '#161210']]); c.fillRect(-800, 1250, W + 1600, 700);
        ttFillTile(c, ttStoneTile('#4a4240'), -800, 1250, W + 1600, 700, 1.0); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(-800, 1250, W + 1600, 700);
        // porters: one on the plank, two walking along the quay with sacks on their shoulders, one bending to lift
        const lineP = [[0, 690, 980, 0.34, 'plank'], [1, 360, 1300, 0.46, 'walk'], [2, 90, 1330, 0.5, 'walk'], [3, 520, 1320, 0.48, 'lift']];
        for (const [k, x0, y0, s, kind] of lineP) { const P = Object.assign({}, bdTownsperson(610 + k * 3, { sex: 'm', adult: true, head: 'none' }), { medieval: true });
            const tt = t + k * 0.37;
            let pose, xx = x0, yy = y0;
            if (kind === 'walk') { pose = ttWalkPose(tt, { dir: 1, seed: k, cad: 0.85, armK: 0.35, handN: [110, 150], handF: [90, 160], over: { lean: 0.12 } }); xx = x0 + ((ttWalkDist(tt, { cad: 0.85 }) * s * 0.55) % 300); }
            else if (kind === 'plank') { pose = ttWalkPose(tt, { dir: 1, seed: k, cad: 0.7, armK: 0.3, handN: [110, 150], handF: [90, 160], over: { lean: 0.22 } }); const q = (tt * 0.25) % 1; xx = lerp(560, 740, q); yy = lerp(1230, 900, q); }
            else { const lf = 0.5 + 0.5 * Math.sin(tt * 2.2); pose = ttIdlePose(tt, { dir: -1, seed: k, handN: [120, lerp(230, 60, lf)], handF: [90, lerp(240, 80, lf)], over: { lean: lerp(0.65, 0.2, lf), bend: lerp(0.4, 0, lf) } }); }
            const g = ttFigure(c, xx, yy, s, P, pose, BD2_LT.torch, t);
            if (kind !== 'lift') b1SackL(c, g.hand[0] - 10 * s, g.hand[1] + 40 * s, s * 0.85, -0.12, ['#8a7656', '#7a6a4a', '#9a8460'][k % 3], k + 2);
            else b1SackL(c, g.hand[0] - 60 * s, g.hand[1] + 30 * s, s * 0.9, 0.1, '#8a7656', 9); }
        for (let k = 0; k < 6; k++) b1SackL(c, 820 + (k % 3) * 150, 1340 + Math.floor(k / 3) * 60 - Math.floor(k / 3) * 0, 0.6, (k % 2 - 0.5) * 0.1, ['#8a7656', '#7a6a4a', '#9a8460'][k % 3], 20 + k);
        for (const [x, y] of [[240, 1290], [900, 1270]]) { c.strokeStyle = '#1e140c'; c.lineWidth = 9; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 320); c.stroke(); bdFlame(c, x, y - 320, 1.1, t, x); }
    }));
    const tS1 = bd2Scr(cam, 0.6, 240, 970), tS2 = bd2Scr(cam, 0.6, 900, 950);
    // the rope: from the bow (upper right, mid distance) down to the bollard in the lower left foreground
    const A = [1080, 700], B = [150, 1470];
    const sag = (q) => [lerp(A[0], B[0], q), lerp(A[1], B[1], q) + Math.sin(q * Math.PI) * 70 + Math.sin(t * 1.4) * 5 * Math.sin(q * Math.PI)];
    const b = BM.beat, t0 = BAR_T(6);
    const runQ = (tt) => { let q = 0; const segs = [[0, b * 0.95], [b * 1.3, b * 2.7], [b * 3.05, b * 4.0]]; const lens = [0.3, 0.36, 0.34];
        for (let i = 0; i < 3; i++) { const [a, z] = segs[i]; q += lens[i] * easeInOut(clamp((tt - a) / (z - a)), 1.6); } return q; };
    const q = 0.08 + 0.74 * runQ(t - t0), ratP = sag(q), ratS = bd2Scr(cam, 1, ratP[0], ratP[1]);
    layer(ctx, cam, 1, () => {
        // bollard, wet stones under it, a coil of the rope's tail
        ctx.fillStyle = lg(ctx, 0, 1640, 0, 2000, [[0, '#2e2622'], [1, '#0e0a08']]); ctx.beginPath(); ctx.moveTo(-200, 2100); ctx.lineTo(-200, 1500); ctx.quadraticCurveTo(500, 1440, 1300, 1560); ctx.lineTo(1300, 2100); ctx.closePath(); ctx.fill();
        ttFillTile(ctx, ttStoneTile('#3a3432'), -200, 1520, 1500, 600, 1.4); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-200, 1500, 1500, 620);
        for (const [px, py, pw] of [[620, 1700, 260], [930, 1820, 200], [300, 1880, 240]]) { ctx.fillStyle = 'rgba(10,6,4,0.6)'; ellipse(ctx, px, py, pw, pw * 0.1); ctx.fill(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,130,60,0.18)'; for (let k = 0; k < 6; k++) { ctx.fillRect(px - pw * 0.6 + Math.sin(t * 2 + k) * 10, py - pw * 0.06 + k * 5, pw * 1.2 * (1 - k / 8), 2); } ctx.restore(); }
        ctx.fillStyle = lg(ctx, 40, 0, 260, 0, [[0, '#0e0c0c'], [0.35, '#4a4440'], [0.5, '#5a5450'], [1, '#0c0a0a']]); ctx.beginPath(); ctx.roundRect(40, 1470, 220, 320, 34); ctx.fill(); ctx.fillStyle = '#2a2624'; ctx.beginPath(); ctx.ellipse(150, 1470, 128, 38, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,170,110,0.4)'; ctx.lineWidth = 3; ctx.stroke();
        // the rope: thick twisted strands that grow toward the lens, lit along the top edge
        const N = 50; ctx.lineCap = 'round';
        const strand = (w0, w1, c, dy) => { for (let i = 0; i < N; i++) { const q0 = i / N, q1 = (i + 1) / N, p0 = sag(q0), p1 = sag(q1); ctx.strokeStyle = c; ctx.lineWidth = lerp(w0, w1, q0); ctx.beginPath(); ctx.moveTo(p0[0], p0[1] + dy * lerp(w0, w1, q0)); ctx.lineTo(p1[0], p1[1] + dy * lerp(w0, w1, q1)); ctx.stroke(); } };
        strand(16, 56, '#1e140a', 0); strand(12, 46, '#6a4e2e', 0); strand(4, 12, 'rgba(255,190,120,0.55)', -0.3);
        ctx.strokeStyle = 'rgba(20,12,6,0.55)'; for (let i = 0; i < 90; i++) { const qq = i / 90, p = sag(qq), p2 = sag(qq + 0.01), w = lerp(16, 56, qq) * 0.5; const n = [-(p2[1] - p[1]), p2[0] - p[0]], L = Math.hypot(n[0], n[1]) || 1; ctx.lineWidth = lerp(1.5, 4, qq); ctx.beginPath(); ctx.moveTo(p[0] + n[0] / L * w, p[1] + n[1] / L * w); ctx.lineTo(p2[0] - n[0] / L * w, p2[1] - n[1] / L * w); ctx.stroke(); }
        // the rat
        const p2 = sag(q + 0.01), ang = Math.atan2(p2[1] - ratP[1], p2[0] - ratP[0]), moving = runQ(t - t0 + 0.02) - runQ(t - t0) > 1e-4, s = lerp(0.42, 1.55, Math.pow(q / 0.82, 1.6));
        const w = lerp(16, 56, q) * 0.5;
        // V3: a second rat follows half a beat behind (they leave the ship in a line), stopping when the first stops
        { const qB = 0.08 + 0.74 * runQ(t - t0 - b * 0.55) - 0.035, pB = sag(Math.max(0.02, qB)), pB2 = sag(Math.max(0.02, qB) + 0.01), angB = Math.atan2(pB2[1] - pB[1], pB2[0] - pB[0]), movB = runQ(t - t0 - b * 0.55 + 0.02) - runQ(t - t0 - b * 0.55) > 1e-4, sB = lerp(0.42, 1.55, Math.pow(Math.max(0.02, qB) / 0.82, 1.6)) * 0.85, wB = lerp(16, 56, Math.max(0.02, qB)) * 0.5;
          b1Rat(ctx, pB[0], pB[1] - wB * 0.7, sB, t + 0.13, { run: movB ? 1 : 0.05, speed: 18, dir: -1, sniff: !movB, rot: angB - Math.PI, seed: 5, head: movB ? 0 : 0.4, col: '#4a3e36' }); }
        b1Rat(ctx, ratP[0], ratP[1] - w * 0.7, s, t, { run: moving ? 1 : 0.05, speed: 17, dir: -1, sniff: !moving, rot: ang - Math.PI, seed: 2, head: moving ? 0 : 0.6 });
    });
    bd2Light(ctx, '#3e3a58', [
        { x: tS1[0], y: tS1[1], r: 800, c: '#ff8a3a', k: 1.15 * bd2Flick(t, 2), bloom: 120 },
        { x: tS2[0], y: tS2[1], r: 760, c: '#ff8a3a', k: 1.05 * bd2Flick(t, 7), bloom: 110 },
        { x: ratS[0] + 120, y: ratS[1] - 160, r: 520, c: '#ffb070', k: 0.8 * bd2Flick(t, 4) },
        { x: 300, y: 1550, r: 700, c: '#ff9a50', k: 0.5 },
        { x: 540, y: 700, r: 1200, c: '#7a4a5a', k: 0.45 }]);
    bd2Fog(ctx, t, 1120, 500, 'rgb(140,90,80)', 0.12, 16, 5, 1.5);
    bd2Specks(ctx, t, 50, '#ffb070', 0.4, 41, -70, 2.6);
}, { post: { grade: 'rgba(60,30,30,0.24)', vig: 1.0 }, name: 'C1 Caffa quay, rat on the rope' });

// ---------------------------------------------------------------- C2 · THE HOLD (12.537 – 14.328)
// Low among the grain sacks between the galley's ribs. The lantern swings from a beam with the roll and its light
// slides over the heap; one rat runs across the top, another gnaws at a split sack in the foreground (spilled grain),
// a third lifts its head to the light. On the fill the camera pushes into the gnawing rat's flank until the fur fills
// the frame and the macro hairs take over (hands over to M1).
shot(BAR_T(7), BAR_T(8), (ctx, lt, t, dur) => {
    const u = lt / dur, push = easeIn(clamp((u - 0.5) / 0.5), 2.2), roll = 0.03 * Math.sin(t * 1.1);
    const rat = [600, 1060];
    const cam = { x: lerp(-20, rat[0] - W / 2 - 20, push), y: lerp(-40, rat[1] - 60 - H / 2, push), z: lerp(1.0, 9, push), r: roll };
    const sw = bd2Swing(t, 0.4, BAR_T(1), 0.4), piv = [520, 160];
    const lan = [piv[0] + Math.sin(sw) * 520, piv[1] + Math.cos(sw) * 520], lanS = bd2Scr(cam, 1, lan[0], lan[1]);
    soft(ctx, 'c2back', 2, c => layer(c, cam, 0.75, () => {
        ttFillTile(c, bd2WoodTile('#4a3220', 9), -900, -900, W + 1800, H + 1800, 1.2); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(-900, -900, W + 1800, H + 1800);
        for (let k = 0; k < 7; k++) { const x = -360 + k * 300; c.fillStyle = lg(c, x - 46, 0, x + 46, 0, [[0, '#1a1008'], [0.5, '#6a4628'], [1, '#140c06']]); c.beginPath(); c.moveTo(x - 40, -900); c.quadraticCurveTo(x - 140 + k * 36, 800, x - 30, 2400); c.lineTo(x + 46, 2400); c.quadraticCurveTo(x - 64 + k * 36, 800, x + 40, -900); c.fill(); }
        for (let k = 0; k < 2; k++) { c.fillStyle = lg(c, 0, -100 + k * 200, 0, 0 + k * 200, [[0, '#5a3a1e'], [1, '#160c06']]); c.fillRect(-900, -120 + k * 210, W + 1800, 80); }
        // the far heap of sacks
        const r = rngFrom(83); for (let row = 0; row < 3; row++) for (let k = 0; k < 6; k++) b1SackL(c, -200 + k * 270 + (row % 2) * 130 + r() * 30, 980 - row * 110, 0.8 - row * 0.1, (r() - 0.5) * 0.2, ['#8a7656', '#7a6a4a', '#9a8460', '#6a5a40'][Math.floor(r() * 4)], 50 + row * 10 + k);
        b1Rat(c, lerp(-200, 1250, clamp((t - BAR_T(7)) / 1.3)), 760 - 6 * Math.abs(Math.sin(t * 9)), 0.7, t, { run: 1, speed: 17, dir: 1, seed: 4 });
    }));
    layer(ctx, cam, 1, () => {
        // the near sacks: a split one in the middle, grain spilling down
        const r = rngFrom(84);
        b1SackL(ctx, 140, 1260, 1.5, 0.08, '#6a5a40', 61); b1SackL(ctx, 930, 1280, 1.45, -0.1, '#7a6648', 62); b1SackL(ctx, 420, 1560, 1.9, 0.05, '#5a4a34', 64); b1SackL(ctx, 1000, 1640, 1.8, -0.08, '#6a5a40', 65);
        b1SackL(ctx, 560, 1180, 1.6, -0.04, '#8a7656', 63);
        ctx.fillStyle = '#1a1208'; ellipse(ctx, 690, 1118, 60, 22, -0.1); ctx.fill();   // the gnawed hole
        ctx.fillStyle = 'rgba(225,186,112,0.9)'; for (let k = 0; k < 160; k++) { const gx = 640 + r() * 200 + (r() - 0.5) * k * 1.2, gy = 1120 + Math.pow(r(), 0.7) * 300; ellipse(ctx, gx, gy, 5, 3, r() * 3); ctx.fill(); }
        b1Rat(ctx, rat[0], rat[1], 1.35, t, { run: 0.06, sniff: 0.8, dir: 1, seed: 6, head: 0.5 + 0.3 * Math.sin(t * 7) });
        // V3: the gnawing rat's bites flick grains off the split on every 16th of the hats
        { const r2 = rngFrom(Math.floor(t * 8.9)); for (let k = 0; k < 6; k++) { const age = (t * 8.9) % 1, gx = 690 + (r2() - 0.3) * 60 + age * (r2() - 0.5) * 120, gy = 1110 - age * 60 * r2() + age * age * 160; ctx.fillStyle = 'rgba(235,196,120,0.95)'; ellipse(ctx, gx, gy, 5, 3, r2() * 3); ctx.fill(); } }
        // a third rat scurries across the front sacks on beats 1-3, pausing once to sniff
        { const q3 = clamp((t - BAR_T(7) - 0.1) / 1.25), qq = q3 < 0.45 ? easeOut(q3 / 0.45, 1.4) * 0.45 : q3 < 0.6 ? 0.45 : 0.45 + easeIn((q3 - 0.6) / 0.4, 1.4) * 0.55, mv = q3 < 0.45 || q3 > 0.6;
          if (q3 > 0 && q3 < 1) b1Rat(ctx, lerp(1300, -250, qq), 1235 - 14 * Math.sin(qq * 7), 1.1, t, { run: mv ? 1 : 0.05, speed: 19, dir: -1, seed: 11, sniff: !mv, head: mv ? 0 : 0.5, col: '#4e4038' }); }
        const lookUp = smooth(span(t, BAR_T(7) + BM.beat * 1, BAR_T(7) + BM.beat * 1.4));
        b1Rat(ctx, 200, 1120, 1.0, t, { run: 0.04, sniff: !lookUp, dir: 1, seed: 8, head: -0.8 * lookUp });
    });
    layer(ctx, cam, 1, () => bd2HangLantern(ctx, piv[0], piv[1], 520, sw, 1.15, t, 1));
    bd2Light(ctx, '#34304a', [
        { x: lanS[0], y: lanS[1], r: 1150 * Math.sqrt(bd2Zoom(cam, 1)), c: '#ffb468', k: 1.35 * bd2Flick(t, 3), bloom: 150 },
        { x: bd2Scr(cam, 1, 600, 1030)[0], y: bd2Scr(cam, 1, 600, 1030)[1], r: 600 * bd2Zoom(cam, 1), c: '#ffa860', k: 0.5 * bd2Flick(t, 3) },
        { x: 960, y: 400, r: 700, c: '#3a4a7a', k: 0.3 }]);
    ttMotes(ctx, t, 0, 0, W, H, 60, '#ffd8a0', 0.35, 12);
    // the fur takes over as the camera reaches the flank
    // V3: the push continues straight into the macro world: the real M1 scene (same hairs, same flea, same time)
    // grows from 0.6x to 1x as it fades in, so the cut to M1 lands on an identical frame
    if (push > 0.45) { const k = smooth((push - 0.45) / 0.55), c2 = pooled('m1xf', W, H), x2 = c2.getContext('2d'); b1M1Scene(x2, t, lerp(0.6, 1, k), false);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k; ctx.drawImage(c2, 0, 0); ctx.restore(); }
}, { post: { grade: 'rgba(50,30,20,0.28)', vig: 1.1 }, name: 'C2 the hold, push into the fur' });

// ---------------------------------------------------------------- M1 · MACRO: the flea in the fur (14.328 – 16.119)
// Dark-field macro: hairs like a forest, three depth planes (soft far, sharp mid, very soft near), a cold rim light.
// The flea climbs a hair, crouches on beat 3 and jumps on the kick of beat 4, out of frame toward the lens.
function b1Hair(ctx, x0, y0, len, bend, w, c, rimC, t, sd) {
    const sway = Math.sin(t * 0.9 + sd) * 14, cx = x0 + bend * 0.4 + sway * 0.5, cy = y0 - len * 0.55, ex = x0 + bend + sway, ey = y0 - len;
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
    if (rimC) { ctx.strokeStyle = rimC; ctx.lineWidth = Math.max(1.5, w * 0.22); ctx.beginPath(); ctx.moveTo(x0 + w * 0.35, y0); ctx.quadraticCurveTo(cx + w * 0.35, cy, ex + w * 0.2, ey); ctx.stroke(); }
}
function b1FurPlane(ctx, t, seed, n, wMin, wMax, c, rimC, lenK = 1) {
    const r = rngFrom(seed); ctx.lineCap = 'round';
    for (let k = 0; k < n; k++) { const x0 = -300 + r() * (W + 600), y0 = H + 200, len = (1100 + r() * 1300) * lenK, bend = (r() - 0.35) * 700, w = lerp(wMin, wMax, r()); b1Hair(ctx, x0, y0, len, bend, w, c, rimC, t, k + seed); }
}
// V3: the macro scenes are functions so the shot before can render them INSIDE its own push (a continuous camera
// move from the hold into the fur, and from the flea's leap into its gut) instead of hard cuts.
function b1M1Scene(ctx, t, zx = 1, iris = true) {
    const dur = BAR_T(9) - BAR_T(8), u = (t - BAR_T(8)) / dur, cam = { x: -30 + 50 * u, y: 40 - 60 * u, z: (1.0 + 0.06 * u) * zx, r: 0.02 * Math.sin(t * 0.6) };
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#120a0a'], [0.6, '#1e120c'], [1, '#0a0606']]); ctx.fillRect(0, 0, W, H);
    glow(ctx, 760, 520, 900, '#4a3a5a', 0.4); glow(ctx, 300, 1300, 700, '#5a2a1a', 0.3);
    soft(ctx, 'm1far', 6, c => layer(c, cam, 0.5, () => b1FurPlane(c, t, 11, 60, 30, 60, '#3a2a20', 'rgba(150,140,190,0.35)', 1.1)));
    soft(ctx, 'm1mid2', 2.5, c => layer(c, cam, 0.8, () => b1FurPlane(c, t, 12, 40, 22, 36, '#5a4232', 'rgba(190,180,230,0.45)')));
    // the flea's hair (sharp): it climbs, crouches, jumps
    const t0 = BAR_T(8), b = BM.beat, kJump = t0 + 3 * b;
    const climb = easeInOut(clamp((t - t0) / (2 * b)), 1.5), crouch = smooth(span(t, t0 + 2.2 * b, t0 + 2.9 * b)), air = clamp((t - kJump) / 0.5);
    layer(ctx, cam, 1, () => {
        b1FurPlane(ctx, t, 13, 26, 16, 26, '#6a4c36', 'rgba(220,210,255,0.6)');
        const hx = 480, hy = H + 100, len = 1500, bend = 260;
        b1Hair(ctx, hx, hy, len, bend, 30, '#7a5a40', 'rgba(230,220,255,0.75)', t, 99);
        // position along that hair
        const q = lerp(0.35, 0.62, climb), sway = Math.sin(t * 0.9 + 99) * 14, cx = hx + bend * 0.4 + sway * 0.5, cy = hy - len * 0.55, ex = hx + bend + sway, ey = hy - len;
        const bz = (a, b2, c2, s) => (1 - s) * (1 - s) * a + 2 * (1 - s) * s * b2 + s * s * c2;
        let fx = bz(hx, cx, ex, q), fy = bz(hy, cy, ey, q);
        const tx = bz(hx, cx, ex, q + 0.01) - fx, ty = bz(hy, cy, ey, q + 0.01) - fy, ang = Math.atan2(ty, tx) + Math.PI / 2;
        let s = 0.95, rot = ang * 0.9, jmp = crouch * 0.3;
        if (air > 0) { jmp = lerp(0.3, 1, clamp(air * 3)); fx += -260 * easeOut(air, 2); fy += -700 * easeOut(air, 2) + 900 * air * air; s = lerp(0.95, 2.6, easeIn(air, 2)); rot = ang - 0.9 * air; }
        ctx.save(); ctx.translate(fx, fy); ctx.rotate(rot - Math.PI / 2 + Math.PI / 2); bdFlea(ctx, 0, 0, s * 0.9, t, { jump: jmp, gut: 0.35, dir: -1 }); ctx.restore();
        { const m = ctx.getTransform(); B1_FLEA_SCR = [m.a * fx + m.c * fy + m.e, m.b * fx + m.d * fy + m.f]; }
        // a cold rim around the flea
        glow(ctx, fx + 60 * s, fy - 80 * s, 180 * s, '#8a9aff', 0.18);
    });
    // near hairs: very soft, dark, crossing the frame
    soft(ctx, 'm1near', 8, c => layer(c, cam, 1.4, () => { const r = rngFrom(14); c.lineCap = 'round'; for (let k = 0; k < 5; k++) { c.strokeStyle = 'rgba(20,12,8,0.95)'; c.lineWidth = 70 + r() * 50; c.beginPath(); const x0 = k < 3 ? -60 + k * 140 : W - 80 + (k - 3) * 120; c.moveTo(x0, H + 200); c.quadraticCurveTo(x0 + 200 * (r() - 0.5), 900, x0 + 300 * (r() - 0.5), -200); c.stroke(); } }));
    // the jump: a soft impact flash on the kick, dust off the hair
    const jf = b1Hit(t, kJump, 0.02, 0.18); if (jf > 0.01) glow(ctx, 600, 900, 520, '#ffd0a0', 0.25 * jf);
    ttMedSpecks(ctx, t, 60, '#d8c8ff', 0.25, 5, 3, 14);
    // the leap carries us INTO the flea: an iris opens from its translucent abdomen onto the gut (M2), on the last
    // half-beat before the downbeat, so the downbeat lands already inside
    const ir = easeIn(clamp((t - (kJump + 0.16)) / (BAR_T(9) - kJump - 0.16)), 2.2);
    if (iris && ir > 0) { const c2 = pooled('m2iris', W, H), x2 = c2.getContext('2d'); b1M2Scene(x2, t, lerp(0.55, 1, ir));
        const R = lerp(30, 1500, ir); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.arc(B1_FLEA_SCR[0], B1_FLEA_SCR[1], R, 0, TAU); ctx.clip(); ctx.drawImage(c2, 0, 0); ctx.restore();
        // a soft, glowing membrane edge instead of a hard cut-out
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'blur(10px)'; ctx.strokeStyle = 'rgba(255,120,90,0.55)'; ctx.lineWidth = 26 + 40 * ir; ctx.beginPath(); ctx.arc(B1_FLEA_SCR[0], B1_FLEA_SCR[1], R, 0, TAU); ctx.stroke(); ctx.restore();
        glow(ctx, B1_FLEA_SCR[0], B1_FLEA_SCR[1], R * 1.15, '#ff6a50', 0.35 * (1 - ir)); }
}
let B1_FLEA_SCR = [540, 900];
shot(BAR_T(8), BAR_T(9), (ctx, lt, t, dur) => b1M1Scene(ctx, t), { post: { grade: 'rgba(40,30,50,0.22)', vig: 1.15 }, name: 'M1 macro flea in the fur' });

// ---------------------------------------------------------------- M2 · Yersinia pestis multiplying (16.119 – 17.910)
// Inside the flea's gut: a warm translucent space, out-of-focus cells drift near the lens, the rods in the focal plane
// divide on every beat (6 -> 12 -> 24 -> 48 -> 96); a red glow builds as the mass blocks the gut.
function b1M2Scene(ctx, t, zx = 1) {
    const dur = BAR_T(10) - BAR_T(9), lt = t - BAR_T(9), u = clamp(lt / dur), cam = { x: 0, y: 0, z: (1.0 + 0.18 * easeInOut(u, 2)) * zx, r: 0.04 * u };
    ctx.fillStyle = rg(ctx, 540, 900, 50, 1300, [[0, '#4a1a1a'], [0.5, '#24080c'], [1, '#0a0204']]); ctx.fillRect(0, 0, W, H);
    // the gut wall: folds lit from inside
    soft(ctx, 'm2wall', 4, c => layer(c, cam, 0.5, () => { for (let k = 0; k < 9; k++) { const y = -200 + k * 290; c.strokeStyle = `rgba(150,50,50,${0.22 + 0.08 * (k % 2)})`; c.lineWidth = 90; c.beginPath(); c.moveTo(-300, y); c.bezierCurveTo(200, y - 120 + 40 * Math.sin(t + k), 800, y + 140, 1400, y - 40); c.stroke(); c.strokeStyle = 'rgba(255,140,120,0.12)'; c.lineWidth = 14; c.stroke(); } }));
    // far cells (soft)
    soft(ctx, 'm2far', 5, c => layer(c, cam, 0.7, () => { const R = rngFrom(23); for (let k = 0; k < 40; k++) bdPestis(c, R() * W, R() * H, 0.8 + R() * 0.5, R() * TAU, t, { a: 0.5 }); }));
    // focal plane: the dividing field
    const t0 = BAR_T(9), beats = [0, 1, 2, 3].map(i => i * BM.beat + 0.02);
    const glowK = 0.4 + 0.6 * u;
    layer(ctx, cam, 1, () => { bdPestisField(ctx, t, t - t0, beats, { n0: 6, seed: 9, cx: 540, cy: 860, rad: 300, s: 1.35, glow: glowK }); });
    // a light pulse on each division
    const pk = pls(beats.map(b => b + t0), t, 0.18); if (pk > 0.01) glow(ctx, 540, 860, 700, '#ff6a50', 0.3 * pk);
    // near rods, very soft, sliding past the lens
    soft(ctx, 'm2near', 9, c => { const R = rngFrom(31); for (let k = 0; k < 4; k++) bdPestis(c, (R() * W + t * 60 * (k % 2 ? 1 : -1) + 2000) % (W + 400) - 200, R() * H, 4 + R() * 2, R() * TAU, t, { a: 0.75 }); });
    ttMedSpecks(ctx, t, 50, '#ffb0a0', 0.25, 7, 3, 12);
}
shot(BAR_T(9), BAR_T(10), (ctx, lt, t, dur) => b1M2Scene(ctx, t), { post: { grade: 'rgba(70,20,20,0.18)', vig: 1.1 }, name: 'M2 Yersinia pestis multiplying' });
BD2_COVER = Math.max(BD2_COVER, BAR_T(10));

// ============================================================================ THE FAMILY (bars 10 – 16)
// a two-segment arm for busts: shoulder -> elbow (IK) -> wrist, a rolled sleeve (bare forearm) or a full sleeve,
// and the hand oriented along the forearm. o: l1/l2 (segment lengths, unscaled), bend (+1/-1 elbow side), rolled,
// sleeve colour, curl/spread/back for the hand, hs (hand scale factor)
function b1Arm2(ctx, sx, sy, hx, hy, s, side, P, Lt, o = {}) {
    // V3 arm: ONE continuous cloth silhouette shoulder -> elbow -> cuff (no seam at the elbow), the elbow's outer side
    // rounded and its inner side creased, the sleeve tapering to a cuff that overlaps a short bare wrist, and the hand
    // flexed at the wrist (o.wrist) instead of locked to the forearm. A soft contact shadow falls on the body under it.
    let l1 = (o.l1 ?? 300) * s, l2 = (o.l2 ?? 290) * s; const lx = (Lt.x ?? 0.5), S = P.skin, sl = o.sleeve || b1Sleeve(P), hs = o.hs ?? 1;
    const dH = Math.hypot(hx - sx, hy - sy), wristBack = 58 * s * hs;
    const fs = clamp(dH / ((l1 + l2) * 0.86), 0.5, 1); l1 *= fs; l2 *= fs;
    // a real arm is almost never locked straight: keep at least a soft bend at the elbow
    const reach = l1 + l2 + wristBack * 0.6, need = dH * 1.12; if (reach < need) { const g = Math.min(1.25, need / reach); l1 *= g; l2 *= g; }
    let [ex, ey, wx, wy] = ttIk2(sx, sy, hx, hy, l1, l2 + wristBack * 0.6, o.bend ?? 1);
    const fdx = ex - wx, fdy = ey - wy, fL = Math.hypot(fdx, fdy) || 1, ux = fdx / fL, uy = fdy / fL;
    const hX = wx, hY = wy; wx = hX + ux * wristBack; wy = hY + uy * wristBack;
    const k = o.dark ?? 0.08, rolled = !!o.rolled;
    const nrm = (ax, ay, bx, by) => { const L = Math.hypot(bx - ax, by - ay) || 1; return [-(by - ay) / L, (bx - ax) / L]; };
    const n1 = nrm(sx, sy, ex, ey), n2 = nrm(ex, ey, wx, wy); let ne = [n1[0] + n2[0], n1[1] + n2[1]]; const nl = Math.hypot(ne[0], ne[1]) || 1; ne = [ne[0] / nl, ne[1] / nl];
    const turn = (ex - sx) * (wy - ey) - (ey - sy) * (wx - ex), outer = turn > 0 ? -1 : 1;   // which side of the elbow is convex
    const wS = 52 * s, wE = 40 * s, wW = (rolled ? 0 : 33) * s;
    // contact shadow of the arm on the body
    ctx.save(); ctx.globalAlpha = 0.22; ctx.strokeStyle = '#0a0608'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 70 * s; ctx.filter = 'none';
    ctx.beginPath(); ctx.moveTo(sx + 14 * s, sy + 18 * s); ctx.lineTo(ex + 14 * s, ey + 18 * s); ctx.lineTo(lerp(ex, wx, 0.9) + 14 * s, lerp(ey, wy, 0.9) + 18 * s); ctx.stroke(); ctx.restore();
    const sleevePath = (eW, endX, endY, endW) => {
        const eo = eW * (1 + 0.16), ei = eW * 0.86;   // convex side a little fuller, inner side pinched
        const A = (n, w) => [n[0] * w, n[1] * w];
        const pS1 = [sx + n1[0] * wS, sy + n1[1] * wS], pS2 = [sx - n1[0] * wS, sy - n1[1] * wS];
        const pE1 = [ex + ne[0] * (outer > 0 ? eo : ei), ey + ne[1] * (outer > 0 ? eo : ei)], pE2 = [ex - ne[0] * (outer < 0 ? eo : ei), ey - ne[1] * (outer < 0 ? eo : ei)];
        const pW1 = [endX + n2[0] * endW, endY + n2[1] * endW], pW2 = [endX - n2[0] * endW, endY - n2[1] * endW];
        ctx.beginPath(); ctx.moveTo(pS1[0], pS1[1]);
        ctx.quadraticCurveTo(lerp(sx, ex, 0.45) + n1[0] * wS * 1.04, lerp(sy, ey, 0.45) + n1[1] * wS * 1.04, pE1[0], pE1[1]);
        ctx.quadraticCurveTo(lerp(ex, endX, 0.4) + n2[0] * lerp(eW, endW, 0.3) * 1.05, lerp(ey, endY, 0.4) + n2[1] * lerp(eW, endW, 0.3) * 1.05, pW1[0], pW1[1]);
        ctx.lineTo(pW2[0], pW2[1]);
        ctx.quadraticCurveTo(lerp(ex, endX, 0.4) - n2[0] * lerp(eW, endW, 0.3) * 1.05, lerp(ey, endY, 0.4) - n2[1] * lerp(eW, endW, 0.3) * 1.05, pE2[0], pE2[1]);
        ctx.quadraticCurveTo(lerp(sx, ex, 0.45) - n1[0] * wS * 1.04, lerp(sy, ey, 0.45) - n1[1] * wS * 1.04, pS2[0], pS2[1]);
        { const L = Math.hypot(ex - sx, ey - sy) || 1, bx = (sx - ex) / L, by = (sy - ey) / L; ctx.quadraticCurveTo(sx + bx * wS * 0.75 - n1[0] * wS * 0.6, sy + by * wS * 0.75 - n1[1] * wS * 0.6, sx + bx * wS * 0.7, sy + by * wS * 0.7); ctx.quadraticCurveTo(sx + bx * wS * 0.75 + n1[0] * wS * 0.6, sy + by * wS * 0.75 + n1[1] * wS * 0.6, pS1[0], pS1[1]); } ctx.closePath();
        return { pE1, pE2 };
    };
    // the bare forearm under a rolled sleeve (drawn first: the sleeve and its rolled cuff overlap its top)
    if (rolled) { ctx.fillStyle = ttLimbG(ctx, ex, ey, wx, wy, 32 * s, S.base, 0.04, lx); tube(ctx, ex, ey, hX + ux * 20 * s, hY + uy * 20 * s, 32 * s, 23 * s, 6 * s, -1); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 2.2; ctx.stroke();
        ctx.strokeStyle = col(S.dark, 0.16); ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(lerp(ex, wx, 0.2), lerp(ey, wy, 0.2)); ctx.quadraticCurveTo(lerp(ex, wx, 0.5) + n2[0] * 8 * s, lerp(ey, wy, 0.5) + n2[1] * 8 * s, lerp(ex, wx, 0.85), lerp(ey, wy, 0.85)); ctx.stroke();
        if (o.flour) { ctx.fillStyle = 'rgba(255,250,236,0.35)'; ellipse(ctx, lerp(ex, wx, 0.6), lerp(ey, wy, 0.6), 22 * s, 12 * s, Math.atan2(wy - ey, wx - ex)); ctx.fill(); } }
    else { // the bare wrist between cuff and palm
        ctx.fillStyle = ttLimbG(ctx, wx, wy, hX, hY, 24 * s, S.base, 0.06, lx); tube(ctx, wx + ux * 10 * s, wy + uy * 10 * s, hX + ux * 14 * s, hY + uy * 14 * s, 25 * s, 27 * s, 0, 1); ctx.fill(); }
    // the sleeve: one path, shaded across, fold lines in the elbow crease, a darker band at the cuff
    ctx.fillStyle = ttLimbG(ctx, sx, sy, ex, ey, 48 * s, sl, k, lx);
    const pts = rolled ? sleevePath(wE * 0.95, lerp(ex, wx, 0.05), lerp(ey, wy, 0.05), wE * 0.92) : sleevePath(wE, wx, wy, wW);
    ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.save(); ctx.clip();
    // forearm-side shading (the forearm turns away from the key a little more than the upper arm)
    { const g = ctx.createLinearGradient(sx, sy, wx, wy); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0.2)'); ctx.fillStyle = g; ctx.fillRect(Math.min(sx, wx) - 200 * s, Math.min(sy, wy) - 200 * s, Math.abs(wx - sx) + 400 * s, Math.abs(wy - sy) + 400 * s); }
    // creases radiating from the inner elbow, and a long fold down the upper arm
    const inn = [ex - ne[0] * outer * wE * 0.8, ey - ne[1] * outer * wE * 0.8];
    ctx.strokeStyle = col(shade(sl, 0.6), 0.45); ctx.lineWidth = 2.6 * s + 0.6; ctx.lineCap = 'round';
    for (const [a, L] of [[-0.5, 34], [0.1, 40], [0.6, 30]]) { const dx = (sx - ex) * 0.5 + (wx - ex) * 0.5, dy = (sy - ey) * 0.5 + (wy - ey) * 0.5, d = Math.hypot(dx, dy) || 1, ca = Math.cos(a), sa = Math.sin(a), vx = (dx * ca - dy * sa) / d, vy = (dx * sa + dy * ca) / d;
        ctx.beginPath(); ctx.moveTo(inn[0], inn[1]); ctx.quadraticCurveTo(inn[0] + vx * L * s * 0.6 + ne[0] * outer * 8 * s, inn[1] + vy * L * s * 0.6 + ne[1] * outer * 8 * s, inn[0] + vx * L * s * 1.2 + ne[0] * outer * 18 * s, inn[1] + vy * L * s * 1.2 + ne[1] * outer * 18 * s); ctx.stroke(); }
    ctx.strokeStyle = col(shade(sl, 0.5), 0.25); ctx.lineWidth = 2.2 * s + 0.5; ctx.beginPath(); ctx.moveTo(sx + n1[0] * wS * 0.3, sy + n1[1] * wS * 0.3); ctx.quadraticCurveTo(lerp(sx, ex, 0.5) + n1[0] * wS * 0.45, lerp(sy, ey, 0.5) + n1[1] * wS * 0.45, ex + n1[0] * wE * 0.4, ey + n1[1] * wE * 0.4); ctx.stroke();
    // rim light along the lit edge
    ctx.strokeStyle = col(Lt.rim || '#ffe0c0', 0.35 * (Lt.rimK ?? 0.6)); ctx.lineWidth = 5 * s; const rs = lx > 0 ? 1 : -1; ctx.beginPath(); ctx.moveTo(sx + n1[0] * rs * wS * 0.92, sy + n1[1] * rs * wS * 0.92); ctx.lineTo(ex + ne[0] * rs * wE * 0.98, ey + ne[1] * rs * wE * 0.98); ctx.lineTo(wx + n2[0] * rs * Math.max(wW, wE * 0.8) * 0.95, wy + n2[1] * rs * Math.max(wW, wE * 0.8) * 0.95); ctx.stroke();
    ctx.restore();
    // FINAL: optional shoulder cap (o.cap = the inward direction, +1 / -1), painted AFTER the sleeve: a soft deltoid in
    // the sleeve colour over the arm root and the body's shoulder line, hiding the root seam so bust and arm are one body
    if (o.cap) { const aU = Math.atan2(ey - sy, ex - sx), cx_ = sx + o.cap * 18 * s, cy_ = sy - 6 * s;
        ctx.save(); ctx.fillStyle = ttLimbG(ctx, sx, sy, ex, ey, 48 * s, sl, k, lx); ctx.beginPath(); ctx.ellipse(cx_, cy_, 50 * s, 44 * s, aU, 0, TAU); ctx.fill();
        ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(cx_, cy_, 50 * s, 44 * s, aU, o.cap > 0 ? Math.PI * 0.55 : -Math.PI * 0.45, o.cap > 0 ? Math.PI * 1.05 : Math.PI * 0.05); ctx.stroke(); ctx.restore(); }
    if (!rolled) { // the cuff band
        ctx.save(); ctx.translate(wx, wy); ctx.rotate(Math.atan2(wy - ey, wx - ex)); ctx.fillStyle = shade(sl, 0.22); ctx.beginPath(); ctx.roundRect(-14 * s, -wW * 1.02, 18 * s, wW * 2.04, 6 * s); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
    else { ctx.save(); ctx.translate(lerp(ex, wx, 0.05), lerp(ey, wy, 0.05)); ctx.rotate(Math.atan2(wy - ey, wx - ex)); ctx.fillStyle = shade(sl, 0.12); ctx.beginPath(); ctx.ellipse(0, 0, 16 * s, wE * 1.0, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
    const flex = (o.wrist ?? 0.12) * side;
    ttHand(ctx, hX, hY, s * hs, Math.atan2(-ux, uy) + flex, side, S, Lt, { curl: o.curl ?? 0.35, spread: o.spread ?? 0.06, back: o.back ?? true, arm: false, wiggle: o.wiggle });
    return { el: [ex, ey], hand: [hX, hY], wrist: [wx, wy] };
}
function b1Sleeve(P) { return P === PIERO ? '#b88a3a' : P === AGNESE ? '#3e5a5e' : P === BIANCA ? '#9a3428' : (P.collar || '#6a5a4a'); }
// warm flour-dust shaft from a window: a soft trapezoid with drifting motes inside it
function b1Shaft(ctx, t, x0, y0, x1, y1, w0, w1, c, a, seed = 5) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen';
    const g = lg(ctx, x0, y0, x1, y1, [[0, col(c, a)], [0.7, col(c, a * 0.45)], [1, col(c, 0)]]); ctx.fillStyle = g;
    const nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny);
    ctx.beginPath(); ctx.moveTo(x0 + nx / L * w0, y0 + ny / L * w0); ctx.lineTo(x1 + nx / L * w1, y1 + ny / L * w1); ctx.lineTo(x1 - nx / L * w1, y1 - ny / L * w1); ctx.lineTo(x0 - nx / L * w0, y0 - ny / L * w0); ctx.closePath(); ctx.fill();
    ctx.clip(); const r = rngFrom(seed); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 140; k++) { const u = r(), v = r() - 0.5, px = lerp(x0, x1, u) + nx / L * lerp(w0, w1, u) * 2 * v + Math.sin(t * 0.7 + k) * 18, py = lerp(y0, y1, u) + ny / L * lerp(w0, w1, u) * 2 * v + ((t * (8 + r() * 14) + r() * 300) % 300) - 150; ctx.fillStyle = col('#fff4e0', 0.35 + 0.5 * r()); ellipse(ctx, px, py, 1.4 + r() * 2.2, 1.4 + r() * 2.2); ctx.fill(); }
    ctx.restore();
}
// a puff of flour at a point (age in seconds)
function b1Puff(ctx, x, y, age, k = 1, seed = 1) { if (age < 0 || age > 0.9) return; const r = rngFrom(seed), u = age / 0.9; ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 26; i++) { const a = -Math.PI * r(), sp = 60 + r() * 140; ctx.fillStyle = `rgba(255,248,235,${0.45 * k * (1 - u) * (0.4 + r() * 0.6)})`; ellipse(ctx, x + Math.cos(a) * sp * easeOut(u, 2), y + Math.sin(a) * sp * 0.6 * easeOut(u, 2) - 30 * u, 3 + 9 * u + r() * 4, 3 + 9 * u + r() * 4); ctx.fill(); } ctx.restore(); }
// the work table in the foreground: a thick floured board seen from slightly above
function b1Table(ctx, y, t, o = {}) {
    ctx.fillStyle = lg(ctx, 0, y - 110, 0, y + 500, [[0, '#9a7a52'], [0.18, '#7a5a3a'], [0.24, '#3a2616'], [1, '#140c06']]); ctx.fillRect(-600, y - 110, W + 1200, 900);
    ctx.save(); ctx.beginPath(); ctx.rect(-600, y - 110, W + 1200, 140); ctx.clip(); ttFillTile(ctx, bd2WoodTile('#9a7a52', 21), -600, y - 120, W + 1200, 160, 0.9); ctx.fillStyle = 'rgba(255,240,210,0.15)'; ctx.fillRect(-600, y - 110, W + 1200, 140); ctx.restore();
    ctx.strokeStyle = 'rgba(30,18,8,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-600, y + 30); ctx.lineTo(W + 600, y + 30); ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, y + 30, 0, y + 90, [[0, 'rgba(0,0,0,0.5)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-600, y + 30, W + 1200, 60);
    b1Flour(ctx, o.fx ?? 560, y - 50, 360, 34, 0.6, 8);
}
// the small plaited loaf Bianca makes (it returns at the cart)
function b1Plait(ctx, x, y, s, rot = 0, raw = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const c0 = raw ? '#f2e2c4' : '#d0904a', c1 = raw ? '#c8b08a' : '#8a5022';
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(ctx, 0, 30, 90, 14); ctx.fill();
    for (let k = 0; k < 5; k++) { const xx = -64 + k * 32, sz = 30 - Math.abs(k - 2) * 4; ctx.fillStyle = lg(ctx, 0, -sz, 0, sz, [[0, tint(c0, 0.2)], [0.5, c0], [1, c1]]); ctx.beginPath(); ctx.ellipse(xx, (k % 2 ? 6 : -4), sz * 0.85, sz, (k % 2 ? 0.5 : -0.5), 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(70,36,10,0.55)'; ctx.lineWidth = 2.5; ctx.stroke(); }
    if (!raw) { ctx.fillStyle = 'rgba(255,240,200,0.35)'; for (let k = 0; k < 5; k++) ellipse(ctx, -70 + k * 32, -12, 9, 4, -0.4), ctx.fill(); }
    ctx.restore();
}

// a baker's linen apron over a bust (bib with a neck strap), floury; drawn after ttFace in the head's space
function b1Apron(ctx, x, y, s, e, lx = 0.5) {
    const top = 300 - (e.shoulders || 0) * 34 - (e.breath || 0) * 16;
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.roll || 0); ctx.scale(s, s); ctx.translate(0, -(e.pitch || 0) * 6);
    ctx.strokeStyle = '#cfc2a4'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-70, top + 10); ctx.quadraticCurveTo(-120, top + 120, -150, top + 250); ctx.moveTo(70, top + 10); ctx.quadraticCurveTo(120, top + 120, 150, top + 250); ctx.stroke();
    ctx.fillStyle = lg(ctx, -200, 0, 200, 0, [[0, '#9a8e76'], [0.5 + lx * 0.25, '#e8dcc0'], [1, '#8a7e66']]); ctx.beginPath(); ctx.moveTo(-170, top + 240); ctx.lineTo(170, top + 240); ctx.lineTo(240, 1500); ctx.lineTo(-240, 1500); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,50,30,0.45)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(90,80,60,0.25)'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-120 + k * 80, top + 260); ctx.quadraticCurveTo(-130 + k * 86, top + 600, -150 + k * 100, 1500); ctx.stroke(); }
    const r = rngFrom(5); for (let k = 0; k < 14; k++) { ctx.fillStyle = `rgba(255,252,240,${0.25 + r() * 0.3})`; ellipse(ctx, (r() - 0.5) * 300, top + 300 + r() * 500, 10 + r() * 30, 6 + r() * 14, r() * 3); ctx.fill(); }
    ctx.restore();
}
// the work table seen from above at chest height: floured planks receding to the back edge at y0
function b1TableTop(ctx, y0, t, o = {}) {
    ctx.fillStyle = lg(ctx, 0, y0, 0, H + 200, [[0, '#a8875c'], [0.5, '#7a5a3a'], [1, '#3a2616']]); ctx.fillRect(-600, y0, W + 1200, H - y0 + 400);
    ctx.save(); ctx.beginPath(); ctx.rect(-600, y0, W + 1200, H - y0 + 400); ctx.clip(); ttFillTile(ctx, bd2WoodTile('#a8875c', 21), -600, y0, W + 1200, H - y0 + 400, 1.1);
    ctx.fillStyle = lg(ctx, 0, y0, 0, H, [[0, 'rgba(255,236,200,0.18)'], [1, 'rgba(20,10,4,0.55)']]); ctx.fillRect(-600, y0, W + 1200, H);
    ctx.strokeStyle = 'rgba(30,18,8,0.55)'; ctx.lineWidth = 3; for (let k = -6; k < 12; k++) { ctx.beginPath(); ctx.moveTo(540 + k * 120, y0); ctx.lineTo(540 + k * 330, H + 200); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = '#4a321e'; ctx.fillRect(-600, y0 - 14, W + 1200, 16); ctx.fillStyle = 'rgba(255,230,190,0.4)'; ctx.fillRect(-600, y0 + 2, W + 1200, 3);
    b1Flour(ctx, o.fx ?? 600, y0 + 220, 420, 90, 0.6, 8); b1Flour(ctx, 260, y0 + 260, 200, 50, 0.45, 9);
}
// ---------------------------------------------------------------- F1 · THE BAKERY AT DAWN (17.910 – 19.701)
// Low at the table, three-quarter view. Dawn comes through the shutters in a shaft full of flour dust (it rhymes with
// the glowing bacteria just before); the oven glows at the left. Piero kneads, arms straight, the heels of his hands
// driving into the dough on every kick; Bianca, on a stool, copies him on her own small lump a fraction late, tongue
// between her teeth. On beat 3 she looks up and blows a puff of flour at him; he laughs.
shot(BAR_T(10), BAR_T(11), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(10), b = BM.beat;
    const cam = { x: 30 - 50 * u, y: -20, z: 1.05 + 0.04 * u, r: 0.004 };
    soft(ctx, 'f1room', 2.2, c => bd2Interior(c, t, cam, { night: 0, fire: 1, floorY: 1300, ovenX: 110, shelfX: 760, winX: 960, winY: 420 }));
    const kneadP = (tt, lag) => { const d = since(KICKS, tt - lag); return d < 0 ? 0 : Math.exp(-d / 0.16) * (1 - Math.exp(-d / 0.03)); };
    const pP = kneadP(t, 0), pB = kneadP(t, 0.12);
    // V3 acting, beat by beat: he glances at her while kneading (beat 1); she peeks up, catches his eye, a sly smile (1.3-1.7);
    // she blows the flour (beat 3) - he flinches, then laughs; he lifts a floured finger and boops her nose (3.25),
    // she scrunches up and giggles; a white dot stays on her nose (it is still there in the doorway, F2)
    const tb = (t - t0) / b, laugh = smooth(span(t, t0 + 2.15 * b, t0 + 2.5 * b)), blow = b1Hit(t, t0 + 2 * b, 0.05, 0.3), flinch = b1Hit(t, t0 + 2.05 * b, 0.04, 0.16);
    const glance = smooth(span(tb, 0.45, 0.8)) * (1 - smooth(span(tb, 1.15, 1.45))) + smooth(span(tb, 1.5, 1.75)), boopGo = span(tb, 2.65, 3.25), boop = easeInOut(boopGo, 2.2) * (1 - 0.35 * smooth(span(tb, 3.55, 4))), boopHit = b1Hit(t, t0 + 3.25 * b, 0.03, 0.22), dotOn = tb > 3.25;
    const tableY = 1040, LtP = Object.assign({}, BD2_LT.dawn, { x: 0.7 });
    layer(ctx, cam, 1, () => {
        const px = 650, py = 610 + 22 * pP * (1 - boop) - 10 * flinch, s = 0.68, dX = 640, dY = 1170;
        const bx = 250 - 10 * boopHit, by = 830 + 10 * pB - 6 * boopHit, bs = 0.52, up = smooth(span(tb, 1.2, 1.55)), bdX = 260, bdY = 1200;
        const ex = ttMix(TT_EX.work, TT_EX.laugh, laugh); ex.lookY = lerp(lerp(0.7, 0.35, glance), 0.25, laugh); ex.lookX = lerp(lerp(-0.05, -0.7, glance), -0.6, laugh); ex.yaw = lerp(-0.2, -0.36, Math.max(glance, laugh)); ex.pitch = lerp(0.16, 0.08, glance) - 0.1 * flinch + 0.05 * pP * (1 - laugh); ex.roll = -0.03 + 0.04 * laugh * Math.sin((t - t0) * 9) - 0.04 * boop;
        ex.squint = Math.max(ex.squint || 0, 0.12 + 0.3 * glance * up + 0.4 * laugh + 0.7 * flinch); ex.smile = Math.max(ex.smile || 0, 0.45 * glance * up); ex.jaw = (ex.jaw || 0) + 0.12 * laugh * Math.abs(Math.sin((t - t0) * 11)); ex.shoulders = 0.2 * laugh * Math.abs(Math.sin((t - t0) * 11)) + 0.25 * pP * (1 - boop) + 0.3 * flinch;
        if (flinch > 0.3) ex.blink = flinch;
        const gig = smooth(span(tb, 2.25, 2.6)) * (1 - 0.6 * boopHit) + boopHit;
        const eb = ttMix(TT_EX.work, TT_EX.giggle, clamp(gig)); eb.lookY = lerp(0.65, -0.15, up); eb.lookX = lerp(0.1, 0.6, up);
        eb.yaw = 0.26; eb.jaw = Math.max(eb.jaw || 0, 0.16 * blow); eb.press = (tb < 1.25) ? 0.5 : 0; eb.smile = Math.max(eb.smile || 0, 0.5 * up * (1 - blow)); eb.pitch = 0.12 - 0.16 * up - 0.1 * boopHit; eb.browUp = (eb.browUp || 0) + 0.3 * blow;
        if (boopHit > 0.15) { eb.squint = 0.9; eb.blink = Math.min(1, boopHit * 1.6); }
        ttFace(ctx, px, py, s, PIERO, ex, LtP, t); b1Apron(ctx, px, py, s, ex, 0.6);
        ttFace(ctx, bx, by, bs, BIANCA, eb, LtP, t);
        const nose = [bx + 10, by + 84 * bs];
        if (dotOn) { ctx.fillStyle = 'rgba(255,252,244,0.95)'; ellipse(ctx, nose[0], nose[1], 9, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,252,244,0.5)'; ellipse(ctx, nose[0] + 5, nose[1] - 4, 6, 4); ctx.fill(); }
        b1TableTop(ctx, tableY, t, { fx: 600 });
        // the dough and Piero's arms (shoulder -> elbow out -> the heels of the hands on the dough); the left one leaves for the boop
        b1Dough(ctx, dX, dY, 1.35, pP * (1 - boop * 0.6), 3);
        for (const sd of [-1, 1]) { let hx = dX + sd * (92 - 16 * pP), hy = dY - 66 + 28 * pP, curl = 0.3, wr;
            if (sd < 0 && boop > 0) { const lift = Math.sin(boopGo * Math.PI) * 120; hx = lerp(hx, nose[0] + 88, boop); hy = lerp(hy, nose[1] + 22, boop) - lift; curl = lerp(0.3, 0.62, boop); wr = lerp(0, -0.5, boop); }
            b1Arm2(ctx, px + sd * 210 - 25, py + 300 * s + 30, hx, hy, s, sd, PIERO, LtP, { rolled: true, flour: true, bend: sd > 0 ? -1 : (boop > 0.3 ? -1 : 1), curl, spread: 0.04, l1: 300, l2: 280, wrist: wr, wiggle: sd < 0 ? [-0.55 * boop, 0, 0, 0] : undefined }); }
        b1Puff(ctx, dX, dY - 40, since(KICKS, t), 0.6, Math.floor(t * 2));
        if (boopHit > 0.02) b1Puff(ctx, nose[0], nose[1], t - (t0 + 3.25 * b), 0.25, 5);
        // Bianca's lump: she is plaiting it, a beat behind him; elbows low and out, forearms resting on the table edge
        b1Plait(ctx, bdX, bdY, 0.8, -0.05, 1);
        for (const sd of [-1, 1]) b1Arm2(ctx, bx + sd * 108 + 10, by + 300 * bs + 6, bdX + sd * (78 - 10 * pB), bdY - 22 + 12 * pB, bs, sd, BIANCA, LtP, { bend: sd > 0 ? -1 : 1, curl: 0.25, spread: 0.1, l1: 215, l2: 205 });
        if (blow > 0.01) { const age = t - (t0 + 2 * b); const r = rngFrom(77); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 46; i++) { const sp = 160 + r() * 300, a = -0.45 + (r() - 0.5) * 0.5; ctx.fillStyle = `rgba(255,250,240,${0.55 * Math.exp(-age / 0.7) * (0.4 + r() * 0.6)})`; ellipse(ctx, 320 + Math.cos(a) * sp * easeOut(age / 0.8, 2), 960 + Math.sin(a) * sp * easeOut(age / 0.8, 2), 4 + 10 * age, 4 + 10 * age); ctx.fill(); } ctx.restore(); }
        // the rest of the table: loaves cooling, a wooden scraper, a bowl of water, scattered flour
        b1Loaf(ctx, 940, 1150, 0.95, 0.05); b1Loaf(ctx, 1010, 1300, 1.05, -0.1, '#b87634'); b1Loaf(ctx, 880, 1420, 1.1, 0.2, '#d0944a');
        bdBowl(ctx, 160, 1460, 0.9);
        ctx.save(); ctx.translate(450, 1480); ctx.rotate(-0.4); ctx.fillStyle = '#7a5430'; ctx.beginPath(); ctx.roundRect(-90, -24, 180, 48, 10); ctx.fill(); ctx.fillStyle = '#5a3a20'; ctx.fillRect(-20, -70, 40, 50); ctx.restore();
    });
    bd2Light(ctx, '#4a3c46', [
        { x: 980, y: 520, r: 1200, c: '#ffd8a8', k: 1.15, bloom: 160 },
        { x: 640, y: 1150, r: 900, c: '#ffd8a8', k: 0.7 },
        { x: 110, y: 1180, r: 760, c: '#ff8a3a', k: 0.95 * bd2Flick(t, 2), bloom: 80 }]);
    b1Shaft(ctx, t, 990, 420, 600, 1250, 90, 340, '#ffe0b0', 0.2, 9);
    ttMotes(ctx, t, 100, 600, 900, 700, 40, '#fff0d8', 0.35, 4);
}, { post: { grade: 'rgba(80,50,20,0.16)', vig: 1.0 }, name: 'F1 bakery dawn: Piero and Bianca knead' });

// ---------------------------------------------------------------- F2 · THE DOORWAY (19.701 – 21.492)
// In the open door of the shop, the street glowing behind them. A close two-shot: Agnese reaches up and brushes the
// flour out of Piero's beard (beats 1 and 2), he laughs and catches her hand; on beat 3 Bianca pops up between them
// holding up her little plaited loaf, fresh from the oven; on beat 4 both parents look down at her and smile.
shot(BAR_T(11), BAR_T(12), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(11), b = BM.beat;
    const cam = { x: -10 + 30 * u, y: 0, z: 1.03 + 0.04 * u, r: 0 };
    soft(ctx, 'f2street', 3, c => { const cs = { x: 60, y: -40, z: 1.0, r: 0 }; bd2Street(c, t, cs, { time: 'day', hz: 1100 });
        layer(c, cs, 0.8, () => { for (let k = 0; k < 5; k++) { const P = bdTownsperson(700 + k), tt = t + k * 1.3, dir = k % 2 ? 1 : -1; ttFigure(c, ((200 + k * 260 + dir * ttWalkDist(tt, { cad: 0.8 }) * 0.3) % 1400 + 1400) % 1400 - 160, 1440, 0.55, P, ttWalkPose(tt, { dir, seed: k, cad: 0.8 }), BD2_LT.dawn, t); } });
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(255,214,160,0.3)'; c.fillRect(0, 0, W, H); c.restore(); });
    // the door frame and the dark shop wall
    layer(ctx, cam, 0.9, () => {
        const wall = lg(ctx, 0, 0, 0, H, [[0, '#4a3828'], [1, '#22160e']]); ctx.fillStyle = wall; ctx.fillRect(-600, -400, 760, H + 800); ctx.fillRect(1000, -400, 800, H + 800); ctx.fillRect(140, -400, 880, 460);
        for (const [x0, x1] of [[100, 170], [990, 1060]]) { ctx.fillStyle = lg(ctx, x0, 0, x1, 0, [[0, '#1e130a'], [0.5, '#5a3e24'], [1, '#1a1008']]); ctx.fillRect(x0, 0, x1 - x0, 1900); }
        ctx.fillStyle = lg(ctx, 0, -40, 0, 70, [[0, '#5a3e24'], [1, '#1a1008']]); ctx.fillRect(80, -20, 1000, 90);
        // a bunch of herbs hanging inside the lintel
        for (let k = 0; k < 3; k++) { ctx.save(); ctx.translate(230 + k * 60, 70); ctx.rotate(Math.sin(t * 1.3 + k) * 0.06); ctx.fillStyle = '#4a5a32'; for (let q = 0; q < 7; q++) { ctx.beginPath(); ctx.ellipse((q - 3) * 6, 90 + Math.abs(q - 3) * 5, 7, 46, (q - 3) * 0.1, 0, TAU); ctx.fill(); } ctx.restore(); }
    });
    const brush = Math.max(b1Hit(t, t0, 0.05, 0.22), b1Hit(t, t0 + b, 0.05, 0.22)), catchH = smooth(span(t, t0 + 1.4 * b, t0 + 1.8 * b));
    const pop = easeOut(clamp((t - t0 - 2 * b + 0.05) / 0.35), 2.6), look = smooth(span(t, t0 + 2.6 * b, t0 + 3.1 * b));
    const laugh = smooth(span(t, t0 + 0.15, t0 + 0.5));
    const LtD = Object.assign({}, BD2_LT.dawn, { x: 0.1, rimK: 1.0, k: 0.9 });
    layer(ctx, cam, 1, () => {
        // Piero (right, three-quarter left)
        const px = 700, py = 760, s = 0.72;
        const ex = ttMix(ttMix(TT_EX.content, TT_EX.laugh, laugh * (1 - 0.5 * look)), TT_EX.sweet, look * 0.6); ex.yaw = -0.3; ex.lookX = lerp(-0.6, -0.3, look); ex.lookY = lerp(-0.1, 0.65, look); ex.pitch = -0.06 + 0.16 * look; ex.roll = 0.04 * Math.sin((t - t0) * 2) + 0.04 * look;
        ex.jaw = (ex.jaw || 0) + 0.1 * laugh * (1 - look) * Math.abs(Math.sin((t - t0) * 9)); ex.squint = Math.max(ex.squint || 0, 0.2 + 0.3 * brush);
        ttFace(ctx, px, py, s, PIERO, ex, LtD, t); b1Apron(ctx, px, py, s, ex, 0.2);
        { const left = 1 - smooth(span(t, t0, t0 + 1.6 * b)); const r = rngFrom(31); for (let k = 0; k < 34; k++) { ctx.fillStyle = `rgba(255,250,236,${0.75 * left})`; ellipse(ctx, px - 90 + r() * 140, py + 130 + r() * 90, 3 + r() * 3, 2 + r() * 2); ctx.fill(); } b1Puff(ctx, px - 60, py + 170, t - t0, 0.6, 3); b1Puff(ctx, px - 50, py + 180, t - t0 - b, 0.5, 4); }
        // Agnese (left, three-quarter right), close to him
        const ax = 330, ay = 820, as = 0.7;
        const ea = ttMix(ttMix(TT_EX.sweet, TT_EX.giggle, laugh * 0.5 * (1 - look)), TT_EX.content, look * 0.5); ea.yaw = 0.32; ea.lookX = lerp(0.65, 0.35, look); ea.lookY = lerp(-0.25, 0.6, look); ea.pitch = -0.04 + 0.12 * look; ea.squint = 0.12 + 0.15 * brush;
        ttFace(ctx, ax, ay, as, AGNESE, ea, Object.assign({}, LtD, { x: 0.5 }), t);
        // her hand brushing his beard; his hand comes up and holds hers after beat 2
        const hb = [px - 70 - 30 * brush, py + 190 + 8 * brush], down = smooth(span(t, t0 + 2.2 * b, t0 + 2.7 * b));
        const ah = [lerp(hb[0], 520, down), lerp(hb[1], 1380, down)];
        b1Arm2(ctx, ax + 190, ay + 300 * as + 30, ah[0], ah[1], as, 1, AGNESE, Object.assign({}, LtD, { x: 0.5 }), { bend: 1, curl: lerp(0.35, 0.6, catchH), spread: 0.06, l1: 300, l2: 280 });
        // Bianca pops up between them, holding her plaited loaf up high (both hands)
        if (pop > 0.01) { const bx = 520, by = lerp(1500, 1080, pop), bs = 0.5;
            const eb = ttMix(TT_EX.hope, TT_EX.giggle, smooth(span(t, t0 + 2.3 * b, t0 + 2.8 * b))); eb.yaw = 0.05; eb.lookX = lerp(0.3, 0.45, look); eb.lookY = -0.55; eb.pitch = -0.12; eb.browUp = (eb.browUp || 0) + 0.35;
            ttFace(ctx, bx, by, bs, BIANCA, eb, Object.assign({}, LtD, { x: 0.2 }), t);
            const ly = by - 210 + 10 * Math.sin((t - t0) * 6);
            b1Plait(ctx, bx + 10, ly, 1.15, 0.08, 0);
            for (const sd of [-1, 1]) b1Arm2(ctx, bx + sd * 120, by + 300 * bs, bx + 10 + sd * 95, ly + 34, bs, sd, BIANCA, LtD, { bend: sd > 0 ? 1 : -1, curl: 0.45, spread: 0.08, l1: 250, l2: 230, back: false });
            // the loaf's warmth: a little steam
            ttSmoke(ctx, t, bx + 10, ly - 30, '#fff4e0', 0.18, 5, 4, 90, 0.4); }
    });
    bd2Light(ctx, '#3e3442', [
        { x: 560, y: 380, r: 1000, c: '#ffe8c8', k: 0.95 },
        { x: 140, y: 900, r: 900, c: '#ffb878', k: 0.6 },
        { x: 560, y: 1400, r: 800, c: '#ffc890', k: 0.45 }], { bloom: false });
    // backlight: the doorway glow wraps the silhouettes
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 560, 560, 40, 900, [[0, 'rgba(255,220,170,0.22)'], [1, 'rgba(255,220,170,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    ttMotes(ctx, t, 150, 80, 850, 1500, 50, '#fff0d8', 0.35, 6);
}, { post: { grade: 'rgba(80,50,30,0.12)', vig: 0.95 }, name: 'F2 doorway: Agnese brushes the flour, Bianca shows her loaf' });

// ---------------------------------------------------------------- the market street, camera A (F3 now, D1 later)
// one function draws the street lively (dev 0) or devastated (dev 1) from the same set-up, so the two shots match
const B1_CAMA = (lt, dur) => ({ x: -30 + 50 * (lt / dur), y: 0, z: 1.02 + 0.04 * (lt / dur), r: 0 });
function b1MarketA(ctx, t, cam, dev, people) {
    const tm = dev > 0.5 ? 'ash' : 'day';
    const info = bd2Street(ctx, t, cam, { time: tm, devast: dev, hz: 980, churchX: 520 });
    if (people) {
        const rows = [[0.55, 0.36, 1235, 9], [0.72, 0.48, 1330, 7]];
        rows.forEach(([d, s, y, n], ri) => soft(ctx, 'mkA' + ri, 1.6 - ri * 0.4, c => layer(c, cam, d, () => {
            for (let k = 0; k < n; k++) { const sd = 800 + ri * 40 + k, r = rngFrom(sd), dir = r() < 0.5 ? 1 : -1, cad = 0.75 + r() * 0.3, x0 = r() * 1600 - 300, tt = t + r() * 5;
                const x = ((x0 + dir * ttWalkDist(tt, { cad }) * s * 0.5) % 1700 + 1700) % 1700 - 300, P = bdTownsperson(sd);
                ttFigure(c, x, y + r() * 30, s, P, ttWalkPose(tt, { dir, seed: k, cad }), BD2_LT.dawn, t); }
            if (ri === 1) { bdChicken(c, 300, 1350, 0.9, t, 1); bdChicken(c, 360, 1365, 0.8, t, 2); }
        })));
    }
    return info;
}
function b1Stalls(ctx, t, cam, dev) {
    layer(ctx, cam, 0.8, () => { bdStall(ctx, 170, 1300, 330, t, { seed: 3, empty: dev > 0.5, shut: dev > 0.5 }); });
}

// ---------------------------------------------------------------- F3 · THE MARKET STREET, lively (21.492 – 23.284)
// Camera A at waist height down the street toward the church: gables close the view, awnings, two rows of people
// walking both ways, chickens, a cart crossing the far end on beat 3. Piero's bread stall in the right mid-ground:
// he hands a loaf to a woman (beat 2), Bianca passes him the next one from the basket.
shot(BAR_T(12), BAR_T(13), (ctx, lt, t, dur) => {
    const cam = B1_CAMA(lt, dur), t0 = BAR_T(12), b = BM.beat;
    b1MarketA(ctx, t, cam, 0, true);
    b1Stalls(ctx, t, cam, 0);
    soft(ctx, 'f3cart', 1.6, c => layer(c, cam, 0.5, () => { const q = clamp((t - t0 - 1.5 * b) / (3 * b)); const x = lerp(-200, 1300, q); c.fillStyle = '#4a3020'; c.fillRect(x - 120, 1130, 240, 60); for (const wx of [x - 80, x + 80]) { c.strokeStyle = '#2a1a0e'; c.lineWidth = 10; c.beginPath(); c.arc(wx, 1200, 44, 0, TAU); c.stroke(); } ttFigure(c, x + 170, 1220, 0.34, bdTownsperson(890, { sex: 'm', adult: true }), ttWalkPose(t, { dir: 1, seed: 3, cad: 0.8 }), BD2_LT.dawn, t); }));
    // Piero's stall: full figures behind the board, the awning over them
    layer(ctx, cam, 0.9, () => {
        const sx = 790, sy = 1560, pass = smooth(span(t, t0 + 0.8 * b, t0 + 1.4 * b)), give = smooth(span(t, t0 + 2.4 * b, t0 + 3.0 * b));
        ctx.fillStyle = lg(ctx, sx - 420, 0, sx + 420, 0, [[0, '#7a2620'], [0.5, '#9a3a30'], [1, '#6a1e18']]); ctx.beginPath(); ctx.moveTo(sx - 420, sy - 900); ctx.lineTo(sx + 480, sy - 930); ctx.lineTo(sx + 480, sy - 830); for (let k = 8; k >= 0; k--) ctx.lineTo(sx - 420 + k * 112, sy - 820 + (k % 2) * 24 + 4 * Math.sin(t * 2.2 + k)); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,240,210,0.55)'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(sx - 380 + k * 224, sy - 904 - k * 7); ctx.lineTo(sx - 300 + k * 224, sy - 906 - k * 7); ctx.lineTo(sx - 300 + k * 224, sy - 812 + 6 * Math.sin(t * 2.2 + k * 2)); ctx.lineTo(sx - 380 + k * 224, sy - 812 + 6 * Math.sin(t * 2.2 + k * 2 + 1)); ctx.fill(); }
        ctx.strokeStyle = '#2a1a0e'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(sx - 400, sy - 900); ctx.lineTo(sx - 400, sy); ctx.moveTo(sx + 460, sy - 925); ctx.lineTo(sx + 460, sy); ctx.stroke();
        // Piero hands a loaf across to the woman; Bianca reaches the next loaf up to him
        const Pp = ttFigure(ctx, sx + 120, sy + 60, 0.74, PIERO, ttIdlePose(t, { dir: -1, turn: 0.4, seed: 2, ex: ttMix(TT_EX.content, TT_EX.laugh, 0.5 * pass * (1 - give)), handN: [lerp(150, 330, pass), lerp(330, 120, pass)], handF: [lerp(100, 160, give), lerp(300, 150, give)] }), BD2_LT.dawn, t);
        ttFigure(ctx, sx + 330, sy + 40, 0.74, BIANCA, ttIdlePose(t, { dir: -1, turn: 0.45, seed: 5, ex: TT_EX.hope, handN: [lerp(80, 170, give), lerp(280, 60, give)], handF: [60, 300] }), BD2_LT.dawn, t);
        b1Loaf(ctx, Pp.hand[0], Pp.hand[1] - 10, 0.5, 0.2);
        // the customer: a woman with a basket on her arm, three-quarter back to us
        const Pc = bdTownsperson(905, { sex: 'f', adult: true });
        ttFigure(ctx, sx - 330, sy + 150, 0.72, Pc, ttIdlePose(t, { dir: 1, turn: -0.2, seed: 7, ex: TT_EX.content, handN: [lerp(150, 260, pass), lerp(260, 140, pass)], handF: [40, 280] }), BD2_LT.dawn, t);
        // the board of loaves (in front of their legs)
        ctx.fillStyle = lg(ctx, 0, sy - 300, 0, sy + 200, [[0, '#7a5a38'], [0.12, '#4a321e'], [1, '#22140a']]); ctx.fillRect(sx - 230, sy - 300, 690, 520);
        ctx.fillStyle = '#9a7a52'; ctx.fillRect(sx - 240, sy - 320, 710, 30);
        for (let k = 0; k < 6; k++) b1Loaf(ctx, sx - 180 + k * 110, sy - 330 - (k % 2) * 8, 0.55, (k - 2.5) * 0.06, ['#c8873e', '#b87634', '#d0944a'][k % 3]);
        b1Basket(ctx, sx + 380, sy - 300, 0.55, 0.0, 3);
    });
    bd2StreetNear(ctx, t, cam, { hz: 980, houses: [[-330, 301, 560]], depth: 1.05 });
    // soft foreground: a hanging string of garlic at the top left, out of focus
    soft(ctx, 'f3fg', 6, c => { c.fillStyle = '#e8dcc4'; for (let k = 0; k < 7; k++) { ellipse(c, 120 + (k % 2) * 30, 80 + k * 70 + 6 * Math.sin(t + k), 40, 46); c.fill(); } c.strokeStyle = '#3a2a1a'; c.lineWidth = 8; c.beginPath(); c.moveTo(130, -20); c.lineTo(130, 560); c.stroke(); });
    bd2Light(ctx, '#7a7080', [
        { x: 640, y: 560, r: 1400, c: '#fff0d8', k: 0.95 },
        { x: 820, y: 1150, r: 900, c: '#ffe0b8', k: 0.55 }], { bloom: false });
    bd2Haze(ctx, 900, 1300, '#e8d0b0', 0.12);
    ttMotes(ctx, t, 0, 300, W, 1200, 30, '#fff0d8', 0.25, 8);
}, { post: { grade: 'rgba(90,70,40,0.10)', vig: 0.85 }, name: 'F3 market street lively (camera A)' });
BD2_COVER = Math.max(BD2_COVER, BAR_T(13));

// ---------------------------------------------------------------- shimmer: draw fn into a layer, then lay it down in
// horizontal strips displaced by a travelling sine (heat haze / fever), optionally blurred
function b1Shimmer(ctx, key, t, amp, blur, fn) {
    const L = pooled('shim' + key, W, H), lx = L.getContext('2d'); lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, W, H); fn(lx);
    const M = pooled('shim2' + key, W, H), mx = M.getContext('2d'); mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, W, H);
    const sh = 16; for (let y = 0; y < H; y += sh) { const dx = amp * (Math.sin(y * 0.021 + t * 5.3) + 0.5 * Math.sin(y * 0.047 - t * 7.1)); mx.drawImage(L, 0, y, W, sh + 2, dx, y, W, sh + 2); }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (blur > 0) ctx.filter = `blur(${blur}px)`; ctx.drawImage(M, -20, 0, W + 40, H); ctx.restore();
}
function b1FeverEx(k, t, seed = 1) {   // fever builds with k (0..1): sweat, pallor, heavy lids, unfocused eyes
    const ex = ttMix(TT_EX.content, TT_EX.fever, clamp(k * 1.4)); const k2 = clamp(k * 1.6 - 0.6);
    ex.pallor = 0.1 + 0.4 * k; ex.flush = 0.2 + 0.35 * k; ex.sweat = clamp(0.2 + k); ex.squint = (ex.squint || 0) + 0.2 * k2;
    ex.openL = 1 - 0.35 * k2; ex.openR = 1 - 0.2 * k2; ex.browAsym = 0.3 * k2; ex.asym = 0.2 * k2;
    ex.lookX = 0.25 * Math.sin(t * 0.9 + seed) * k2; ex.lookY = 0.15 + 0.15 * k2;
    return ex;
}

// ---------------------------------------------------------------- F4 · THE FIRST SIGN (23.284 – 25.075)
// At the stall, medium close. Piero holds a loaf out to a customer (her shoulder and veil soft in the right foreground);
// his hand starts to tremble, a chill runs through him on beat 2 (the shoulders jerk), on beat 3 he drags his forearm
// across his sweating brow. Bianca, below left, looks up at him and tugs his sleeve on beat 4.
shot(BAR_T(13), BAR_T(14), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(13), b = BM.beat;
    const cam = { x: -10 + 20 * u, y: 0, z: 1.03 + 0.06 * easeInOut(u, 2), r: 0.004 * Math.sin(t) };
    soft(ctx, 'f4back', 4, c => { b1MarketA(c, t, { x: 140, y: 160, z: 1.15, r: 0 }, 0, true); });
    const fev = lerp(0.25, 0.7, u), chill = b1Hit(t, t0 + b, 0.03, 0.35) + 0.6 * b1Hit(t, t0 + 1.5 * b, 0.03, 0.25);
    const wipe = smooth(span(t, t0 + 1.9 * b, t0 + 2.3 * b)) * (1 - smooth(span(t, t0 + 3.0 * b, t0 + 3.4 * b))), wipeX = smooth(span(t, t0 + 2.3 * b, t0 + 2.9 * b));
    const tug = Math.max(b1Hit(t, t0 + 3 * b, 0.04, 0.2), 0.7 * b1Hit(t, t0 + 3.5 * b, 0.04, 0.2)), look = smooth(span(t, t0 + 2.6 * b, t0 + 3.0 * b));
    const Lt = Object.assign({}, BD2_LT.dawn, { x: -0.6, k: 0.95 });
    layer(ctx, cam, 1, () => {
        const jit = ttJit(t, 0.4 * chill + 0.06 * fev, 3), px = 560 + jit.x, py = 640 + jit.y + 10 * chill, s = 0.74;
        const ex = b1FeverEx(fev, t, 2); ex.yaw = lerp(0.24, 0.05, wipe) - 0.25 * look; ex.lookX = lerp(0.5, 0.1, wipe) - 0.7 * look; ex.lookY = lerp(0.05, -0.2, wipe) + 0.5 * look; ex.pitch = -0.04 + 0.1 * look - 0.06 * wipe;
        ex.shoulders = 0.6 * chill; ex.clench = 0.5 * chill; ex.squint = (ex.squint || 0) + 0.5 * chill + 0.35 * wipe; ex.browIn = (ex.browIn || 0) + 0.3 * chill; ex.blink = wipe > 0.5 ? 0.6 : 0;
        ttFace(ctx, px, py, s, PIERO, ex, Lt, t); b1Apron(ctx, px, py, s, ex, -0.4);
        // right hand: holds the loaf out to the customer, trembling more and more
        const tr = tremor(t, 0.6 + 2.2 * fev + 2 * chill, 5), hx = 860 + tr.x * 2.2, hy = 1060 + tr.y * 2.2 + 30 * wipe;
        b1Loaf(ctx, hx + 20, hy - 70, 0.9, 0.15 + tr.r * 2);
        b1Arm2(ctx, px + 200, py + 300 * s + 30, hx, hy, s, 1, PIERO, Lt, { rolled: true, flour: true, bend: -1, curl: 0.62, spread: 0.02, l1: 300, l2: 280, back: false });
        // left forearm wipes the brow
        if (wipe > 0.01) { const fx = lerp(px - 260, px + lerp(-90, 110, wipeX), wipe), fy = lerp(py + 700, py - 170, wipe);
            b1Arm2(ctx, px - 205, py + 300 * s + 30, fx, fy, s, -1, PIERO, Lt, { rolled: true, flour: true, bend: -1, curl: 0.7, spread: 0, l1: 350, l2: 330, back: true }); }
        // Bianca, lower left, looks up and tugs his sleeve
        const bx = 200, by = 1010, bs = 0.5;
        const eb = ttMix(TT_EX.hope, TT_EX.worry || TT_EX.unease, look); eb.yaw = 0.3; eb.lookX = 0.6; eb.lookY = -0.6; eb.pitch = -0.14; eb.browUp = (eb.browUp || 0) + 0.2 * look;
        ttFace(ctx, bx, by + 6 * tug, bs, BIANCA, eb, Lt, t);
        b1Arm2(ctx, bx + 120, by + 300 * bs, lerp(390, 420, look) - 16 * tug, lerp(1300, 1110, look) + 22 * tug, bs, 1, BIANCA, Lt, { bend: 1, curl: lerp(0.3, 0.8, look), spread: 0.04, l1: 250, l2: 230 });
    });
    // the customer: shoulder and veil, soft, right foreground (over-the-shoulder), her hand reaching for the loaf
    soft(ctx, 'f4cust', 5, c => { c.fillStyle = '#20262e'; c.beginPath(); c.moveTo(1180, 2000); c.lineTo(820, 2000); c.quadraticCurveTo(840, 1500, 980, 1380); c.quadraticCurveTo(1060, 1330, 1180, 1340); c.fill(); c.fillStyle = '#6a6052'; c.beginPath(); c.moveTo(1240, 1360); c.quadraticCurveTo(1000, 1320, 980, 1100); c.quadraticCurveTo(990, 900, 1160, 840); c.lineTo(1240, 840); c.fill(); c.strokeStyle = 'rgba(255,220,170,0.6)'; c.lineWidth = 8; c.beginPath(); c.moveTo(1160, 842); c.quadraticCurveTo(992, 900, 982, 1100); c.stroke(); });
    bd2Light(ctx, '#5a4e5a', [
        { x: 140, y: 500, r: 1100, c: '#ffe0b8', k: 0.95 },
        { x: 800, y: 1000, r: 700, c: '#ffd8a8', k: 0.45 }], { bloom: false });
    // a sick sweat sheen and the first warm-yellow fever cast creeping in at the frame edges
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rg(ctx, W / 2, H * 0.4, H * 0.25, H * 0.75, [[0, 'rgba(255,220,120,0)'], [1, `rgba(255,200,80,${0.35 * u})`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: 'rgba(90,70,30,0.14)', vig: 1.0 }, name: 'F4 first sign: trembling hand, Bianca tugs' });

// ---------------------------------------------------------------- F5 · FEVER (25.075 – 26.866)
// Extreme close-up. The market behind him wavers in a heat haze and slides out of focus; his eyes lose focus and
// drift, the lids grow heavy; sweat runs; on beats 3–4 his vision doubles (a ghost of his face slides apart) and
// the frame tips as he starts to go.
shot(BAR_T(14), BAR_T(15), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(14), b = BM.beat;
    const tip = easeIn(clamp((t - t0 - 2.6 * b) / (1.4 * b)), 2);
    const cam = { x: 0, y: -20 * tip, z: 1.0 + 0.08 * u, r: 0.012 * Math.sin(t * 0.9) - 0.09 * tip };
    b1Shimmer(ctx, 'f5', t, 6 + 14 * u, 5 + 4 * u, c => { c.save(); b1MarketA(c, t, { x: 0, y: 250, z: 1.35, r: 0 }, 0, true); c.restore(); });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(255,190,70,${0.45 + 0.3 * u})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    const fev = 0.75 + 0.25 * u, Lt = Object.assign({}, BD2_LT.dawn, { x: -0.55, key: '#ffd090', k: 0.95 });
    const face = (c, dx, a) => layer(c, cam, 1, () => {
        const ex = b1FeverEx(fev, t, 4); ex.yaw = 0.14 + 0.06 * Math.sin(t * 0.7); ex.pitch = 0.04 + 0.08 * tip; ex.roll = -0.05 - 0.08 * tip;
        ex.lookX = 0.35 * Math.sin(t * 1.3) * (0.5 + u); ex.lookY = 0.1 + 0.1 * Math.sin(t * 0.8);
        ex.openL = lerp(0.8, 0.45, u); ex.openR = lerp(0.9, 0.6, u); ex.blink = (t > t0 + 1.4 * b && t < t0 + 1.75 * b) ? Math.sin((t - t0 - 1.4 * b) / (0.35 * b) * Math.PI) : 0;
        ex.jaw = 0.12 + 0.05 * Math.sin(TAU * 1.8 * t); ex.breath = 0.3 + 0.3 * Math.sin(TAU * 1.8 * t); ex.stream = 0.2;
        c.save(); c.globalAlpha = a; ttFace(c, 540 + dx, 880, 1.45, PIERO, ex, Lt, t); c.restore();
    });
    const dbl = smooth(span(t, t0 + 2.2 * b, t0 + 3.4 * b));
    if (dbl > 0.01) face(ctx, -40 * dbl, 0.35 * dbl);
    face(ctx, 0, 1);
    if (dbl > 0.01) face(ctx, 50 * dbl, 0.3 * dbl);
    // sweat beads running down the temple, caught by the light
    { const r = rngFrom(9); for (let k = 0; k < 6; k++) { const sx = 260 + r() * 560, y0 = 520 + r() * 200, sp = 50 + r() * 70, yy = y0 + ((t * sp + r() * 300) % 360); const sc = bd2Scr(cam, 1, sx, yy); glow(ctx, sc[0], sc[1], 14, '#fff0d0', 0.5); ctx.fillStyle = 'rgba(255,248,230,0.8)'; ellipse(ctx, sc[0], sc[1], 4, 6); ctx.fill(); } }
    bd2Light(ctx, '#6a5a50', [{ x: 160, y: 600, r: 1300, c: '#ffd8a0', k: 0.9 }, { x: 900, y: 1300, r: 800, c: '#ff9a50', k: 0.4 }], { bloom: false });
    // vision closing in
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = rg(ctx, W / 2, H * 0.45, H * lerp(0.45, 0.22, tip), H * 0.8, [[0, 'rgba(20,8,0,0)'], [1, `rgba(20,8,0,${0.55 + 0.4 * tip})`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: 'rgba(120,80,20,0.16)', vig: 1.2 }, name: 'F5 fever ECU' });

// ---------------------------------------------------------------- F6 · THE FALL (26.866 – 28.657)
// Low on the mud of the market street. The basket hits the ground on beat 1 and the loaves roll toward the lens on
// the snare roll, one per 16th; behind them (soft at first) Piero sinks to his knees; Agnese runs in from the left
// and catches him under the arms on beat 3 as the focus racks to them; passers-by step back.
const B1_F6_Y0 = 1130;   // the basket's height at the moment it slips (measured from the pose at beat 0.55)
// V3: a round loaf rolling on its rim (seen face-on): the scored cross turns with the distance travelled
function b1RollLoaf(ctx, x, y, R, ang, c, shadowY, h) {
    ctx.fillStyle = `rgba(20,12,6,${0.38 * clamp(1 - h / (R * 4))})`; ellipse(ctx, x, shadowY, R * (1 - 0.3 * clamp(h / (R * 4))), R * 0.22); ctx.fill();
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = rg(ctx, -R * 0.3, -R * 0.35, R * 0.1, R * 1.1, [[0, tint(c, 0.3)], [0.55, c], [1, shade(c, 0.5)]]); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(60,28,8,0.7)'; ctx.lineWidth = Math.max(2, R * 0.05); ctx.stroke();
    ctx.strokeStyle = 'rgba(250,222,170,0.85)'; ctx.lineWidth = R * 0.1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-R * 0.55, 0); ctx.lineTo(R * 0.55, 0); ctx.moveTo(0, -R * 0.55); ctx.lineTo(0, R * 0.55); ctx.stroke();
    ctx.fillStyle = 'rgba(255,250,236,0.5)'; ellipse(ctx, -R * 0.35, -R * 0.4, R * 0.18, R * 0.1, -0.5); ctx.fill();   // a dusting of flour
    ctx.restore();
}
// a loaf's flight after it leaves the basket: hops that lose 55 % of their height each bounce, then a rolling run that
// slows exponentially; returns ground distance d, height h
function b1Hop(tau, v0, vd, T) {
    const g = 3200; let h = 0, tt = tau, v = v0; while (v > 40) { const hop = 2 * v / g; if (tt < hop) { h = v * tt - g * tt * tt / 2; break; } tt -= hop; v *= 0.45; }
    return { d: vd * T * (1 - Math.exp(-tau / T)), h: Math.max(0, h) };
}
shot(BAR_T(15), BAR_T(16), (ctx, lt, t, dur) => {
    // V3 FALL, beat by beat: (0-0.55) Piero sways holding the basket, fingers tremble and open; (0.55) it slips; (1.0, the
    // kick) it hits the mud, tips, and the loaves bounce and roll toward the lens; (0.5) Agnese, at the stall, turns her
    // head; (0.8) she runs; his knees buckle (1.0-2.0); she catches him under the arms (2.1-2.5) and they sink together.
    const u = lt / dur, t0 = BAR_T(15), b = BM.beat, tb = (t - t0) / b;
    const cam = { x: 0, y: 40, z: 1.0 + 0.05 * u, r: -0.015 }, yG = 1650;
    soft(ctx, 'f6far', 3, c => { const cs = { x: 0, y: -260, z: 1.0, r: 0 }; bd2Street(c, t, cs, { time: 'day', hz: 1060 });
        layer(c, cs, 0.8, () => { for (let k = 0; k < 5; k++) { const P = bdTownsperson(940 + k), side = k < 2 ? -1 : 1, back = smooth(span(t, t0 + b * (1.05 + k * 0.17), t0 + b * (1.9 + k * 0.2)));
            ttFigure(c, 140 + k * 200 + side * 70 * back, 1480 + (k % 2) * 30, 0.62, P, ttIdlePose(t + k, { dir: side > 0 ? -1 : 1, seed: k, ex: ttMix(TT_EX.neutral, TT_EX.fear, back), handN: [120, lerp(300, 40, back * (k % 2))], handF: [60, 300], over: { lean: -0.12 * back } }), BD2_LT.dawn, t); } }); });
    layer(ctx, cam, 1, () => {   // the street floor they stand on (reaches the set behind)
        ctx.fillStyle = lg(ctx, 0, 1480, 0, 2100, [[0, '#7a6448'], [0.3, '#5a4630'], [1, '#2a1e12']]); ctx.fillRect(-600, 1500, W + 1200, 700);
        const r = rngFrom(5); for (let k = 0; k < 140; k++) { ctx.fillStyle = `rgba(${r() < 0.5 ? '30,20,12' : '150,128,100'},${0.16 + r() * 0.15})`; ellipse(ctx, -100 + r() * (W + 200), 1520 + Math.pow(r(), 0.8) * 420, 6 + r() * 16, 3 + r() * 6); ctx.fill(); }
        ctx.strokeStyle = 'rgba(200,170,90,0.4)'; ctx.lineWidth = 3; for (let k = 0; k < 40; k++) { const sx = r() * W, sy = 1560 + r() * 340, a = r() * 3; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a) * 30, sy + Math.sin(a) * 10); ctx.stroke(); } });
    const grip = smooth(span(tb, 0.2, 0.55)), slip = tb >= 0.55, fallQ = clamp((tb - 0.55) / 0.45), landed = tb >= 1.0, land = b1Hit(t, t0 + b, 0.02, 0.15);
    // FINAL: a real loss of balance. The knees go in two drops (a buckle on the kick, a second give before she arrives),
    // the torso pitches forward, the head lags its body and lolls (damped), then she catches him chest to chest at 2.05 b,
    // takes his weight (his lean is pulled back, his head falls against her shoulder) and they sink together.
    const kn = 0.62 * easeIn(clamp((tb - 1.0) / 0.45), 1.6) + 0.26 * easeInOut(clamp((tb - 1.65) / 0.45), 2) + 0.12 * smooth(span(tb, 2.5, 3.4));
    const dip = b1Hit(t, t0 + 0.95 * b, 0.05, 0.2), sag = smooth(span(tb, 2.3, 3.4));
    const react = smooth(span(tb, 0.45, 0.7)), run = clamp((tb - 0.8) / 1.25), ax = lerp(170, 430, easeInOut(run, 1.7)), caught = smooth(span(tb, 2.0, 2.4));
    let basket = null;
    bd2Dof(ctx, 'f6fig', 1, 1, 0, c => layer(c, cam, 1, () => {
        const sway = Math.sin(t * 3.3) * 0.05 * (1 - kn) + 0.06 * grip;
        // balance: the body lurches forward after the slip, rocks back once, then pitches as the knees go
        const lurch = 0.16 * b1Hit(t, t0 + 0.6 * b, 0.08, 0.35) - 0.08 * b1Hit(t, t0 + 0.85 * b, 0.06, 0.3);
        const pitchF = 0.42 * smooth(span(tb, 1.0, 1.9)), held = caught * 0.3;
        const leanP = 0.05 + sway + lurch + pitchF - held + 0.06 * sag + 0.08 * dip;
        // the head lags the torso: a damped loll after each drop, then it rests against her (tilted toward her)
        const loll = 0.22 * Math.exp(-Math.max(0, tb - 1.0) * 1.6) * Math.sin(Math.max(0, tb - 1.0) * 6.5) + 0.12 * b1Hit(t, t0 + 1.65 * b, 0.05, 0.4) * Math.sin((tb - 1.65) * 9);
        const exP = ttMix(b1FeverEx(1, t, 5), TT_EX.pain, 0.3 + 0.4 * kn); exP.pitch = (exP.pitch || 0) + 0.22 * pitchF / 0.42 * (1 - 0.6 * caught) + 0.06 * sag; exP.lookY = 0.4 + 0.4 * grip - 0.3 * caught; exP.blink = slip && tb < 1.3 ? 0.6 : caught > 0.5 ? 0.75 : undefined;
        const hold = slip ? 0 : 1, tremN = Math.sin(t * 37) * 6 * grip;
        const Ppose = ttIdlePose(t, { dir: -1, turn: 0.2, seed: 3, ex: exP,
            handN: [lerp(lerp(70, 130, 1 - hold), 60, kn) + tremN - 60 * caught, lerp(lerp(230, 260, grip), 360, kn) - 80 * caught], handF: [lerp(lerp(40, 100, 1 - hold), 100, kn), lerp(lerp(235, 300, 1 - hold), 380, kn)],
            over: { kneel: kn, kneelBoth: true, lean: leanP, tremor: 0.5, weight: lerp(0, 0.9, smooth(span(tb, 0.55, 0.9))) * (1 - kn), hx: -24 * smooth(span(tb, 0.6, 1.0)),
                tilt: loll - 0.28 * caught, headY: 10 * pitchF / 0.42 + 8 * caught } });
        const exA = ttMix(TT_EX.neutral, TT_EX.fear, react); exA.lookX = lerp(-0.2, 0.7, react); exA.browUp = (exA.browUp || 0) + 0.4 * react;
        // where his head will be: a dry run of his figure on a scratch canvas (same pose, same t: deterministic)
        const gd = ttFigure(pooled('f6dry', 8, 8).getContext('2d'), 720, yG - 10, 1.0, PIERO, Ppose, BD2_LT.dawn, t);
        // she catches him chest to chest: her far hand under his arm to his chest (hidden behind him), her near arm drawn
        // over his back AFTER him (b1Arm2 from her own shoulder), so the embrace reads and nothing floats
        let Apose, nearArm = null;
        if (run <= 0) Apose = ttIdlePose(t, { dir: 1, turn: lerp(-0.4, 0.3, react), seed: 4, ex: exA, handN: [110, 250], handF: [60, 280], over: { lean: -0.06 * react } });
        else if (tb < 1.85) Apose = ttWalkPose(t, { dir: 1, seed: 4, cad: 1.9, step: 300, ex: exA, armK: 1.3, over: { lean: 0.24 } });
        else { const knA = 0.5 * sag, leanA = 0.1 + 0.16 * caught, hipY = -TT_BODY.hipH * (1 - knA * 0.47), spL = TT_BODY.shH - TT_BODY.hipH, shX = Math.sin(leanA) * spL, shY = hipY - Math.cos(leanA) * spL;
            const toL = (wx, wy) => [wx - ax - shX, wy - (yG + 10) - shY], reachA = smooth(span(tb, 1.85, 2.15));
            const tF = toL(gd.head[0] + 40, gd.head[1] + 190);
            const exC = ttMix(TT_EX.fear, TT_EX.grief || TT_EX.fear, 0.4 + 0.3 * sag); exC.lookX = 0.5; exC.lookY = 0.45; exC.browIn = 0.5;
            Apose = ttIdlePose(t, { dir: 1, turn: 0.3, seed: 4, ex: exC, handN: [lerp(150, tF[0] - 20, reachA), lerp(140, tF[1] + 20, reachA)], handF: [lerp(120, tF[0], reachA), lerp(160, tF[1], reachA)],
                over: { kneel: knA, kneelBoth: true, lean: leanA, tilt: 0.12 * caught } });
            nearArm = { sx: ax + shX + 48, sy: yG + 10 + shY + 40, hx: lerp(ax + 190, gd.head[0] + 100, reachA), hy: lerp(yG - 430, gd.head[1] + 175, reachA) }; }
        ttFigure(c, ax, yG + 10, 1.0, AGNESE, Apose, BD2_LT.dawn, t);
        const g = ttFigure(c, 720, yG - 10, 1.0, PIERO, Ppose, BD2_LT.dawn, t);
        if (nearArm) b1Arm2(c, nearArm.sx, nearArm.sy, nearArm.hx, nearArm.hy, 0.6, 1, AGNESE, BD2_LT.dawn, { bend: 1, curl: 0.55, spread: 0.04, wrist: 0.6, l1: 280, l2: 255, hs: 0.72 });
        // the basket: held between his hands, tilting as the grip fails, then falling free (gravity), landing on the kick
        const hcx = (g.hand[0] + g.handF[0]) / 2, hcy = (g.hand[1] + g.handF[1]) / 2;
        if (!slip) basket = [hcx, hcy + 40, 0.62, -0.05 + 0.35 * grip + 0.04 * Math.sin(t * 37) * grip, 3];
        else { const y0 = B1_F6_Y0; basket = [lerp(hcx, 600, fallQ), landed ? yG + 8 - 14 * land : lerp(y0, yG + 8, fallQ * fallQ), 0.62, landed ? lerp(0.4, 1.35, smooth(span(tb, 1.0, 1.25))) : lerp(0.4, 0.9, fallQ), landed ? 0 : 3]; }
        if (!landed) b1Basket(c, basket[0], basket[1], basket[2], basket[3], basket[4]);
    }));
    // after the landing: the tipped basket, a puff of dust, four loaves that hop and roll toward the lens
    layer(ctx, cam, 1, () => {
        if (landed) { b1Basket(ctx, 600, yG + 8 - 14 * land, 0.62, lerp(0.4, 1.35, smooth(span(tb, 1.0, 1.25))), 0); b1Puff(ctx, 600, yG + 20, t - t0 - b, 1.0, 3); }
        const L = [[-0.9, 0.55, 520, 0.05, '#c8873e'], [-0.3, 1.0, 700, 0.12, '#b87634'], [0.35, 0.85, 600, 0.2, '#d0944a'], [0.9, 0.4, 420, 0.28, '#c07a38']];
        for (let i = 0; i < 4; i++) { const [dx, dz, v0, del, cc] = L[i], tau = t - (t0 + b + del); if (tau <= 0) continue;
            const hp = b1Hop(tau, v0, 1.5, 0.6), d = hp.d, z = clamp(dz * d * 1.1), x = 600 + dx * d * 420, sc = 1 + z * 1.5, gy = yG + 20 + z * 240, R = 44 * sc;
            b1RollLoaf(ctx, x, gy - R - hp.h * sc, R, (dx >= 0 ? 1 : -1) * d * 420 * Math.hypot(dx, dz) / (44 * (1 + 0.75 * z)) + i, cc, gy, hp.h * sc); }
    });
    bd2Light(ctx, '#7a6e78', [{ x: 600, y: 700, r: 1400, c: '#fff0d8', k: 0.85 }, { x: 500, y: 1700, r: 800, c: '#ffd8a8', k: 0.4 }], { bloom: false });
    bd2Haze(ctx, 1100, 1500, '#e8d0b0', 0.1);
}, { post: { grade: 'rgba(90,70,40,0.12)', vig: 1.0 }, name: 'F6 the fall: loaves roll, Agnese catches him' });
BD2_COVER = Math.max(BD2_COVER, BAR_T(16));
