// ============================================================================
// THE BLACK DEATH · V2 batch 2 (bars 16 – 30, 28.657 – 53.731 s)
//  H1 Night, home: Piero in bed, Agnese wrings a cloth over a bowl, Bianca peers round the door with her doll.
//  H2 Push into the swelling under his jaw -> a dimensional lymph anatomy: nodes swell on the beats.
//  H3 Agnese presses the cloth to his neck; his hand closes over her wrist; push to her face -> FREEZE (34.925).
//  M3 DROP: the bloodstream tunnel, red cells rush past, rods multiply.
//  M4 Out of the vessel to Piero's hand on the blanket; Agnese's hand on his.
//  M5 His fingertips darken (non-graphic); Agnese wraps them in linen.
//  M6 Dimensional lungs breathing; red specks bloom with each breath.
//  S1 Night lane: a man coughs under a lantern, the breath-mist drifts to his neighbour.
//  S2 The lane turns away: mouths covered, a child pulled in, shutters slam on the kicks.
//  P1 The physician holds a urine flask to the window light; Agnese watches, hopeful.
//  P2 The apothecary: pestle on the 16ths; Agnese pours her last coins on the counter.
//  P3 The physician packs bowl and lancet and shakes his head; Agnese's face falls.
//  P4 Night: Bianca asleep against the bed, Agnese at the window, the candle gutters -> FREEZE (53.284).
// ============================================================================
'use strict';
const PIERO_BED = Object.assign({}, BD_PERS.piero, { collar: '#d8d0bc', trim: '#d8d0bc' });
const B2_LT = Object.assign({}, BD2_LT.candle, { x: 0.55 });
// ---------------------------------------------------------------- the patient: pillow, head (rolled), nightshirt, blanket
// x,y = eye-line point of the head; the body lies to the right. Returns screen points: neck (bubo), shoulder, chest.
function b2Rot(x, y, s, roll, dx, dy) { const c = Math.cos(roll), sn = Math.sin(roll); return [x + (dx * c - dy * sn) * s, y + (dx * sn + dy * c) * s]; }
function b2Patient(ctx, x, y, s, ex, Lt, t, o = {}) {
    const roll = ex.roll ?? -1.2, br = Math.sin(TAU * (o.breathHz ?? 0.9) * t);
    // pillow: a lumpy linen bolster, creased, the head sunk into it
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, x - 60 * s, y + 60 * s, 330 * s, 150 * s, -0.1); ctx.fill();
    ctx.fillStyle = lg(ctx, x - 300 * s, y - 160 * s, x + 200 * s, y + 160 * s, [[0, '#f2ead8'], [0.6, '#cfc4ae'], [1, '#8a8070']]);
    ctx.beginPath(); ctx.moveTo(x - 360 * s, y + 40 * s); ctx.bezierCurveTo(x - 380 * s, y - 120 * s, x - 200 * s, y - 190 * s, x - 20 * s, y - 170 * s); ctx.bezierCurveTo(x + 140 * s, y - 150 * s, x + 200 * s, y - 60 * s, x + 170 * s, y + 70 * s);
    ctx.bezierCurveTo(x + 150 * s, y + 170 * s, x - 260 * s, y + 200 * s, x - 360 * s, y + 40 * s); ctx.fill(); ctx.strokeStyle = 'rgba(60,50,40,0.5)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(80,70,56,0.35)'; ctx.lineWidth = 3; for (const [a, b2, c2, d] of [[-300, -60, -180, -20], [-260, 60, -120, 90], [60, -130, 120, -40]]) { ctx.beginPath(); ctx.moveTo(x + a * s, y + b2 * s); ctx.quadraticCurveTo(x + (a + c2) / 2 * s, y + (b2 + d) / 2 * s - 20 * s, x + c2 * s, y + d * s); ctx.stroke(); }
    const P = o.P || PIERO_BED, e = Object.assign({}, ex, { roll, breath: (ex.breath || 0) + 0.25 * br });
    ttFace(ctx, x, y, s, P, e, Lt, t);
    // the swelling (bubo) under the jaw on the near side
    const nk = b2Rot(x, y, s, roll, -78, 222), sw = o.bubo ?? 0;
    if (sw > 0.01) { const r = (34 + 10 * (o.pulse || 0)) * s * sw; ctx.fillStyle = rg(ctx, nk[0] - r * 0.3, nk[1] - r * 0.3, 2, r * 1.3, [[0, 'rgba(200,110,110,0.95)'], [0.6, 'rgba(130,50,70,0.9)'], [1, 'rgba(80,30,50,0)']]); ellipse(ctx, nk[0], nk[1], r * 1.25, r, roll + 0.3); ctx.fill();
        ctx.fillStyle = 'rgba(255,220,210,0.35)'; ellipse(ctx, nk[0] - r * 0.35, nk[1] - r * 0.35, r * 0.35, r * 0.2, roll); ctx.fill(); }
    // the blanket: wool, from the chest down to the right, rising with his breath
    const sh = b2Rot(x, y, s, roll, 0, 420), top = sh[1] - 170 * s - 8 * s * br;
    if (o.blanket !== false) { ctx.fillStyle = lg(ctx, 0, top - 60 * s, 0, top + 420 * s, [[0, o.blanketC || '#7a3a2a'], [0.5, shade(o.blanketC || '#7a3a2a', 0.3)], [1, shade(o.blanketC || '#7a3a2a', 0.7)]]);
        ctx.beginPath(); ctx.moveTo(sh[0] - 90 * s, H + 400); ctx.lineTo(sh[0] - 120 * s, top + 120 * s); ctx.quadraticCurveTo(sh[0] - 80 * s, top - 30 * s, sh[0] + 60 * s, top - 10 * s); ctx.bezierCurveTo(sh[0] + 400 * s, top - 40 * s - 8 * s * br, sh[0] + 800 * s, top + 20 * s, W + 600, top + 40 * s); ctx.lineTo(W + 600, H + 400); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#e8dfcc'; ctx.beginPath(); ctx.moveTo(sh[0] - 122 * s, top + 110 * s); ctx.quadraticCurveTo(sh[0] - 80 * s, top - 34 * s, sh[0] + 60 * s, top - 14 * s); ctx.lineTo(sh[0] + 70 * s, top + 40 * s); ctx.quadraticCurveTo(sh[0] - 50 * s, top + 30 * s, sh[0] - 100 * s, top + 140 * s); ctx.fill();   // the turned-down sheet
        ctx.strokeStyle = 'rgba(20,8,4,0.45)'; ctx.lineWidth = 4 * s; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(sh[0] + (40 + k * 130) * s, top + (10 + k * 4) * s); ctx.quadraticCurveTo(sh[0] + (70 + k * 140) * s, top + 220 * s, sh[0] + (20 + k * 150) * s, top + 520 * s); ctx.stroke(); }
        ctx.fillStyle = 'rgba(230,200,140,0.35)'; ctx.fillRect(sh[0] - 120 * s, top + 220 * s, W, 16 * s); }
    return { neck: nk, sh, top };
}
// a candle on a stool (practical); returns the flame point
function b2Candle(ctx, x, y, s, t, gut = 0) {
    ctx.fillStyle = '#3a2616'; ctx.fillRect(x - 70 * s, y, 140 * s, 22 * s); ctx.fillRect(x - 60 * s, y + 22 * s, 18 * s, 300 * s); ctx.fillRect(x + 42 * s, y + 22 * s, 18 * s, 300 * s);
    ctx.fillStyle = '#5a4a3a'; ellipse(ctx, x, y, 44 * s, 10 * s); ctx.fill();
    const h = (110 - 60 * gut) * s; ctx.fillStyle = lg(ctx, x - 16 * s, 0, x + 16 * s, 0, [[0, '#b8a888'], [0.5, '#f0e6cc'], [1, '#9a8a6a']]); ctx.fillRect(x - 16 * s, y - h, 32 * s, h);
    ctx.fillStyle = 'rgba(240,230,200,0.9)'; ctx.beginPath(); ctx.moveTo(x + 10 * s, y - h); ctx.quadraticCurveTo(x + 22 * s, y - h + 40 * s, x + 14 * s, y - h + 60 * s); ctx.lineTo(x + 8 * s, y - h); ctx.fill();   // a wax drip
    const fy = y - h - 4 * s, f = (gut > 0 ? (1 - 0.6 * gut) * (0.8 + 0.4 * Math.abs(Math.sin(t * 9 + Math.sin(t * 23)))) : 1);
    bdFlame(ctx, x, fy, 0.55 * s * f, t, 3); return [x, fy - 20 * s * f];
}
function b2Room(ctx, t, cam, o = {}) { soft(ctx, 'b2room' + (o.key || ''), o.blur ?? 2.2, c => bd2Interior(c, t, cam, Object.assign({ night: 1, fire: 0.15, floorY: 1250, ovenX: -120, shelfX: 700, winX: 940, winY: 380 }, o))); }
// a rag doll (Bianca's)
function b2Doll(ctx, x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = '#6a4a7a'; ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.lineTo(46, 110); ctx.lineTo(-46, 110); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8d4b4'; ellipse(ctx, 0, -30, 30, 32); ctx.fill(); ctx.fillStyle = '#8a4a20'; ctx.beginPath(); ctx.arc(0, -36, 32, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#2a1a10'; ellipse(ctx, -10, -28, 3, 3); ctx.fill(); ellipse(ctx, 10, -28, 3, 3); ctx.fill(); ctx.strokeStyle = '#8a3a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -18, 7, 0.3, Math.PI - 0.3); ctx.stroke();
    ctx.strokeStyle = '#e8d4b4'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-32, 10); ctx.lineTo(-56, 60); ctx.moveTo(32, 10); ctx.lineTo(56, 60); ctx.stroke(); ctx.restore(); }

// ---------------------------------------------------------------- H1 · HOME, NIGHT (28.657 – 30.448)
// The bed lies across the lower frame; one candle on a stool is the key. Piero shivers under the blanket, eyes half
// shut; Agnese, at the head of the bed, wrings a cloth over a bowl (water drips on the kicks); beyond, in the doorway,
// Bianca leans out round the frame clutching her doll, and on beat 3 ducks back as her mother looks up.
shot(BAR_T(16), BAR_T(17), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(16), b = BM.beat;
    const cam = { x: -30 + 40 * u, y: 0, z: 1.02 + 0.05 * u, r: 0 };
    b2Room(ctx, t, cam, { key: 'h1', winView: (c, x, y, w, h) => { glow(c, x + w * 0.7, y + h * 0.3, 60, '#d8e0ff', 0.6); } });
    // the doorway at the back left with Bianca peering round it
    const duck = smooth(span(t, t0 + 2 * b, t0 + 2.4 * b)), peek = smooth(span(t, t0 + 0.2, t0 + 0.8)) * (1 - duck);
    soft(ctx, 'h1door', 1.4, c => layer(c, cam, 0.75, () => {
        c.translate(330, 0); c.fillStyle = '#0a0a12'; c.fillRect(150, 420, 300, 820); c.fillStyle = 'rgba(70,80,120,0.3)'; c.fillRect(150, 420, 300, 820);
        const bx = lerp(230, 330, peek), eb = ttMix(TT_EX.worry || TT_EX.fear, TT_EX.fear, 0.3); eb.yaw = 0.35; eb.lookX = 0.6; eb.lookY = 0.35; eb.roll = 0.12;
        c.save(); c.beginPath(); c.rect(150, 300, 300, 1000); c.clip(); ttFace(c, bx, 780, 0.36, BIANCA, eb, Object.assign({}, B2_LT, { x: 0.8 }), t); b2Doll(c, bx + 70, 960, 0.8, 0.2); c.restore();
        c.fillStyle = lg(c, 400, 0, 470, 0, [[0, '#1e130a'], [0.5, '#5a3e24'], [1, '#1a1008']]); c.fillRect(420, 380, 70, 880); c.fillRect(110, 380, 60, 880); c.fillRect(110, 370, 380, 60);
    }));
    const look = smooth(span(t, t0 + 1.8 * b, t0 + 2.2 * b)) * (1 - smooth(span(t, t0 + 3.2 * b, t0 + 3.6 * b)));
    layer(ctx, cam, 1, () => {
        // the bed frame
        ctx.fillStyle = lg(ctx, 0, 1150, 0, 1400, [[0, '#4a2e18'], [1, '#1e120a']]); ctx.fillRect(300, 1150, 900, 60); ctx.fillStyle = '#3a2414'; ctx.fillRect(280, 980, 50, 560);
        const shiv = ttJit(t, 0.35, 7);
        const ex = Object.assign({}, b1FeverEx(1, t, 7)); ex.roll = -1.18; ex.yaw = 0.12; ex.openL = 0.4; ex.openR = 0.5; ex.lookX = 0.2; ex.jaw = 0.14 + 0.06 * Math.sin(TAU * 1.9 * t); ex.clench = 0.3; ex.shoulders = 0.2;
        b2Patient(ctx, 600 + shiv.x, 1030 + shiv.y, 0.66, ex, B2_LT, t, { bubo: 0.5, breathHz: 1.9 });
        // Agnese at the head of the bed (left), wringing the cloth
        const ax = 190, ay = 760, as = 0.5, tw = Math.sin(TAU * t / (2 * b)) * 0.5 + 0.5;
        const ea = ttMix(TT_EX.worry || TT_EX.unease, TT_EX.grave, 0.3); ea.yaw = 0.38; ea.lookX = lerp(0.55, 0.1, look); ea.lookY = lerp(0.6, -0.15, look); ea.pitch = 0.12 - 0.14 * look;
        ttFace(ctx, ax, ay, as, AGNESE, ea, B2_LT, t);
        bdBowl(ctx, 250, 1220, 0.8);
        const hy = 1080 + 10 * tw;
        ctx.fillStyle = '#e8e0d0'; ctx.save(); ctx.translate(255, hy + 20); ctx.rotate(0.2 * Math.sin(TAU * t / (2 * b))); ctx.beginPath(); ctx.roundRect(-30, -40, 60, 110, 16); ctx.fill(); ctx.strokeStyle = 'rgba(120,110,90,0.6)'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-30, -30 + k * 26); ctx.quadraticCurveTo(0, -18 + k * 26, 30, -34 + k * 26); ctx.stroke(); } ctx.restore();
        for (const sd of [-1, 1]) b1Arm2(ctx, ax + sd * 130 + 30, ay + 300 * as, 255 + sd * 18, hy + (sd > 0 ? -18 : 52), as, sd, AGNESE, B2_LT, { bend: sd > 0 ? -1 : 1, curl: 0.85, spread: 0, l1: 280, l2: 260 });
        // drips on the kicks
        const d = since(KICKS, t); if (d < 0.35) { const yy = hy + 90 + d * d * 2400; ctx.fillStyle = 'rgba(220,230,255,0.85)'; ellipse(ctx, 256, Math.min(yy, 1215), 4, 7); ctx.fill(); if (yy > 1210) { ctx.strokeStyle = 'rgba(220,230,255,0.5)'; ctx.lineWidth = 2; ellipse(ctx, 256, 1218, 14 + 60 * (d - 0.15), 4 + 8 * (d - 0.15)); ctx.stroke(); } }
        const cf = b2Candle(ctx, 960, 1240, 0.9, t); TORCH_O3[0] = cf[0]; TORCH_O3[1] = cf[1];
    });
    const cf = bd2Scr(cam, 1, TORCH_O3[0], TORCH_O3[1]);
    bd2Light(ctx, '#262a40', [
        { x: cf[0], y: cf[1], r: 1100, c: '#ffbe78', k: 1.25 * bd2Flick(t, 3), bloom: 120 },
        { x: bd2Scr(cam, 0.7, 940, 500)[0], y: 500, r: 700, c: '#6a7ab8', k: 0.45 }]);
    bd2Specks(ctx, t, 30, '#ffd8a8', 0.25, 13, 10, 2.2);
}, { post: { grade: 'rgba(30,40,80,0.26)', vig: 1.1 }, name: 'H1 night: Piero in bed, Agnese, Bianca at the door' });

// ---------------------------------------------------------------- H2 · THE SWELLING -> LYMPH ANATOMY (30.448 – 32.239)
// A slow push down his jaw to the swelling; it throbs on beats 1–2; on beat 3 the skin dissolves into a dark, glassy,
// dimensional neck and shoulder: the lymph vessels glow, the nodes swell in turn on the beats, the infected node at
// the jaw glows red; out-of-focus particles drift in front.
function b2LymphNet(ctx, t, cx, cy, s, sw, pk) {
    // a glass silhouette of the head (profile, facing left), neck and shoulder
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    const body = new Path2D(); body.moveTo(-60, -700); body.bezierCurveTo(-260, -700, -330, -520, -310, -380); body.lineTo(-360, -300); body.lineTo(-330, -260); body.quadraticCurveTo(-340, -200, -300, -160); body.quadraticCurveTo(-310, -100, -240, -70);
    body.quadraticCurveTo(-160, -60, -150, 0); body.lineTo(-170, 160); body.bezierCurveTo(-400, 200, -600, 300, -640, 700); body.lineTo(700, 700); body.bezierCurveTo(660, 300, 400, 220, 200, 160); body.lineTo(140, -100); body.bezierCurveTo(240, -300, 220, -700, -60, -700); body.closePath();
    ctx.fillStyle = rg(ctx, -80, -200, 50, 900, [[0, 'rgba(60,90,150,0.35)'], [0.6, 'rgba(20,30,70,0.3)'], [1, 'rgba(10,14,40,0.2)']]); ctx.fill(body);
    ctx.strokeStyle = 'rgba(150,190,255,0.55)'; ctx.lineWidth = 4; ctx.stroke(body); ctx.strokeStyle = 'rgba(120,160,255,0.18)'; ctx.lineWidth = 18; ctx.stroke(body);
    // skull and jaw hint, collarbone
    ctx.strokeStyle = 'rgba(200,220,255,0.18)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-250, -150); ctx.quadraticCurveTo(-120, -40, 60, -120); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-420, 260); ctx.quadraticCurveTo(0, 200, 440, 280); ctx.stroke();
    // vessels: chains down the neck to the collarbone, flowing particles
    const chains = [[[-200, -110], [-150, 20], [-130, 140], [-170, 250], [-300, 330]], [[-60, -90], [-30, 40], [0, 160], [60, 260], [220, 320]], [[60, -150], [90, -20], [110, 120], [180, 230], [400, 300]]];
    ctx.lineCap = 'round';
    chains.forEach((ch, ci) => { ctx.strokeStyle = 'rgba(140,255,200,0.25)'; ctx.lineWidth = 16; smoothPath(ctx, ch, false, 0.6); ctx.stroke(); ctx.strokeStyle = 'rgba(170,255,210,0.75)'; ctx.lineWidth = 4; smoothPath(ctx, ch, false, 0.6); ctx.stroke();
        for (let k = 0; k < 10; k++) { const q = ((t * 0.35 + k / 10 + ci * 0.13) % 1) * (ch.length - 1), i = Math.floor(q), f = q - i, p0 = ch[i], p1 = ch[Math.min(i + 1, ch.length - 1)]; glow(ctx, lerp(p0[0], p1[0], f), lerp(p0[1], p1[1], f), 22, '#b0ffd8', 0.5); } });
    // nodes: spheres along the chains, swelling in turn on the beats; the infected one at the jaw glows red
    const nodes = [[-200, -110, 0], [-150, 20, 1], [-130, 140, 2], [-60, -90, 1], [0, 160, 3], [90, -20, 2], [180, 230, 3], [-170, 250, 0]];
    nodes.forEach(([x, y, ph], i) => { const p = pk[ph] || 0, r = (18 + 10 * sw + 10 * p) * (i === 0 ? 1 + 1.6 * sw : 1);
        const inf = i === 0 ? sw : 0.25 * sw * (i % 3 === 0 ? 1 : 0);
        ctx.fillStyle = rg(ctx, x - r * 0.35, y - r * 0.35, 1, r * 1.1, [[0, inf > 0.3 ? '#ffd0c0' : '#e0fff0'], [0.5, inf > 0.3 ? '#e04a3a' : '#5ad8a0'], [1, inf > 0.3 ? 'rgba(120,20,20,0.9)' : 'rgba(20,90,70,0.9)']]); ellipse(ctx, x, y, r, r * 0.85); ctx.fill();
        glow(ctx, x, y, r * 4, inf > 0.3 ? '#ff4a30' : '#6affc0', 0.3 + 0.4 * p); });
    ctx.restore();
}
shot(BAR_T(17), BAR_T(18), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(17), b = BM.beat;
    const dis = smooth(span(t, t0 + 1.8 * b, t0 + 2.5 * b));
    const pkb = [0, 1, 2, 3].map(i => b1Hit(t, t0 + i * b, 0.03, 0.3));
    if (dis < 0.999) {
        const cam = { x: lerp(0, 120, easeInOut(u, 2)), y: lerp(0, 160, easeInOut(u, 2)), z: lerp(1.0, 1.9, easeInOut(u, 2)), r: -0.05 * u };
        ctx.fillStyle = '#16121a'; ctx.fillRect(0, 0, W, H);
        layer(ctx, cam, 1, () => {
            const ex = b1FeverEx(1, t, 7); ex.roll = -1.15; ex.yaw = 0.15; ex.openL = 0.35; ex.openR = 0.45; ex.jaw = 0.16; ex.squint = 0.4;
            b2Patient(ctx, 420, 760, 1.05, ex, B2_LT, t, { bubo: 0.85, pulse: Math.max(pkb[0], pkb[1]), breathHz: 1.9 });
        });
        bd2Light(ctx, '#2a2a40', [{ x: 900, y: 400, r: 1200, c: '#ffbe78', k: 1.15 * bd2Flick(t, 3) }, { x: 200, y: 1500, r: 800, c: '#5a6aa8', k: 0.35 }], { bloom: false });
        // a warm throb over the swelling on the beats
        const nk = bd2Scr(cam, 1, ...b2Rot(420, 760, 1.05, -1.15, -78, 222)); glow(ctx, nk[0], nk[1], 220, '#ff5a3a', 0.25 * Math.max(pkb[0], pkb[1]));
    }
    if (dis > 0.001) {
        ctx.save(); ctx.globalAlpha = dis; ctx.fillStyle = rg(ctx, 540, 900, 60, 1300, [[0, '#0e1a34'], [1, '#02040c']]); ctx.fillRect(0, 0, W, H);
        const zz = 1 + 0.12 * clamp((t - t0 - 2 * b) / (2 * b));
        // (V5: the blurred second copy of the diagram behind it read as a doubled image; removed)
        b2LymphNet(ctx, t, 600, 920, 1.25 * zz, smooth(span(t, t0 + 2 * b, t0 + 4 * b)), pkb);
        soft(ctx, 'h2fg', 7, c => { const r = rngFrom(4); for (let k = 0; k < 9; k++) glow(c, r() * W, r() * H + Math.sin(t + k) * 30, 60 + r() * 80, k % 3 ? '#6affc0' : '#ff6a4a', 0.35); });
        ttMedSpecks(ctx, t, 60, '#b0ffd8', 0.3, 11, 3, 10);
        ctx.restore();
    }
}, { post: { grade: 'rgba(20,30,60,0.2)', vig: 1.15 }, name: 'H2 the swelling -> lymph anatomy' });

// ---------------------------------------------------------------- H3 · THE CLOTH (32.239 – 34.925, 1.5 bars)
// Close two-shot by candlelight. Agnese leans over him and presses the cool cloth to his neck; his eyes open to her;
// his hand comes up and closes round her wrist (beat 3); Bianca at the foot of the bed holds her doll. The camera
// pushes to Agnese's face and the film freezes on it at 34.925.
shot(BAR_T(18), BM.freezes[0].t1, (ctx, lt, t, dur) => {
    const t0 = BAR_T(18), b = BM.beat, tb = (t - t0) / b;
    if (tb >= 3) return b2H3Close(ctx, t, t0, b, tb);
    const u = (t - t0) / (3 * b);
    const push = 0.25 * easeInOut(clamp(u), 2);
    const cam = { x: lerp(0, 230, push), y: lerp(0, -150, push), z: lerp(1.03, 1.55, push), r: 0.01 * Math.sin(t * 0.7) };
    b2Room(ctx, t, { x: cam.x * 0.3, y: cam.y * 0.3, z: 1 + (cam.z - 1) * 0.3, r: 0 }, { key: 'h3', blur: 4 });
    const press = smooth(span(t, t0 + 0.2, t0 + 0.9)), hold = smooth(span(t, t0 + 2 * b, t0 + 2.6 * b)), open = smooth(span(t, t0 + 1.3 * b, t0 + 1.8 * b));
    layer(ctx, cam, 1, () => {
        // Bianca at the foot of the bed (right, behind), soft
        soft(ctx, 'h3bi', 2.2, c => layer(c, cam, 1, () => { const eb = ttMix(TT_EX.worry || TT_EX.fear, TT_EX.grief, 0.3); eb.yaw = -0.3; eb.lookX = -0.6; eb.lookY = 0.3; eb.tear = 0.4; ttFace(c, 150, 760, 0.4, BIANCA, Object.assign(eb, { yaw: 0.3, lookX: 0.5 }), Object.assign({}, B2_LT, { x: 0.6 }), t); b2Doll(c, 250, 950, 0.8, 0.2); }));
        // Piero, lying (lower left)
        const ex = b1FeverEx(1, t, 7); ex.roll = -1.12; ex.yaw = 0.22; ex.openL = lerp(0.3, 0.7, open); ex.openR = lerp(0.4, 0.8, open); ex.lookX = lerp(0.1, 0.45, open); ex.lookY = lerp(0.2, -0.55, open); ex.jaw = 0.1; ex.tear = 0.3 * hold;
        // Agnese leaning over from the right
        const ax = 800, ay = 640 + 26 * press, as = 0.5;
        const ea = ttMix(TT_EX.worry || TT_EX.unease, TT_EX.grief, 0.35 * hold); ea.yaw = -0.3; ea.lookX = -0.55; ea.lookY = 0.6; ea.pitch = 0.16 + 0.05 * press; ea.roll = -0.06; ea.tear = 0.2 + 0.4 * hold;
        // V3: she searches his face (eye darts between his eyes and the swelling), hesitates (lips pressed, brows knit),
        // then realizes (eyes widen, a small caught breath) just before the cut to her close-up
        const srch = [[0, -0.55, 0.6], [0.7, -0.42, 0.5], [1.15, -0.62, 0.66], [1.6, -0.5, 0.8], [2.0, -0.55, 0.58]]; let sx = srch[0][1], sy = srch[0][2];
        for (const [k, lx, ly] of srch) { const q = smooth(span(tb, k, k + 0.12)); sx = lerp(sx, lx, q); sy = lerp(sy, ly, q); }
        const hes = smooth(span(tb, 1.8, 2.2)), real = smooth(span(tb, 2.45, 2.75)); ea.lookX = sx; ea.lookY = sy; ea.press = 0.5 * hes * (1 - real); ea.browIn = (ea.browIn || 0) + 0.5 * hes; ea.wide = 0.5 * real; ea.browUp = (ea.browUp || 0) + 0.4 * real; ea.breath = 0.6 * real; ea.jaw = 0.06 * real;
        ttFace(ctx, ax, ay, as, AGNESE, ea, Object.assign({}, B2_LT, { x: -0.3 }), t);
        const pt = b2Patient(ctx, 340, 1060, 0.72, ex, B2_LT, t, { bubo: 0.9, breathHz: 1.6 });
        // the cloth on his neck under her hand
        const cx = lerp(560, pt.neck[0] + 10, press), cy = lerp(1300, pt.neck[1] - 10, press);
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.4); ctx.fillStyle = lg(ctx, 0, -40, 0, 40, [[0, '#f4ede0'], [1, '#b8b0a0']]); ctx.beginPath(); ctx.roundRect(-70, -36, 140, 72, 14); ctx.fill(); ctx.strokeStyle = 'rgba(100,90,70,0.5)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
        b1Arm2(ctx, ax - 118, ay + 300 * as + 12, cx + 10, cy - 20, as, -1, AGNESE, Object.assign({}, B2_LT, { x: -0.3 }), { bend: -1, curl: 0.45, spread: 0.02, l1: 300, l2: 290, cap: 1 });
        // his hand rises and closes round her wrist
        if (hold > 0.01) { const wr = [lerp(cx + 120, cx + 70, hold), lerp(cy + 260, cy - 60, hold)]; b1Arm2(ctx, pt.sh[0] + 40, pt.sh[1] + 40, wr[0], wr[1], 0.72, 1, PIERO_BED, B2_LT, { bend: -1, curl: lerp(0.3, 0.9, hold), spread: 0, l1: 320, l2: 300, sleeve: '#d8d0bc' }); }
        const cfl = b2Candle(ctx, 1000, 1180, 0.8, t); TORCH_O3[0] = cfl[0]; TORCH_O3[1] = cfl[1];
    });
    const cf = bd2Scr(cam, 1, TORCH_O3[0], TORCH_O3[1]);
    bd2Light(ctx, '#2a2a42', [{ x: cf[0], y: cf[1], r: 1100 * bd2Zoom(cam, 1) ** 0.5, c: '#ffbe78', k: 1.25 * bd2Flick(t, 3), bloom: 100 }, { x: bd2Scr(cam, 1, 800, 640)[0] + 100, y: bd2Scr(cam, 1, 800, 640)[1], r: 700 * bd2Zoom(cam, 1), c: '#ffc890', k: 0.55 * bd2Flick(t, 3) }, { x: 200, y: 400, r: 800, c: '#5a6aa8', k: 0.35 }]);
    bd2Specks(ctx, t, 26, '#ffd8a8', 0.25, 15, 10, 2.2);
}, { post: { grade: 'rgba(30,40,80,0.24)', vig: 1.1 }, name: 'H3 the cloth, his hand on her wrist, push -> freeze' });

// V3 · H3 CLOSE (beat 3 of bar 18 -> end of the stop at 35.821): the emotional close-up. Her face in 3/4 looking
// down at him (off frame), tears welling, one spills during the stop; the lower lip trembles; her breathing is held
// and released in small hitches. Below, her two hands hold his limp hand, the thumb stroking his knuckles, fingers
// trembling. Bianca, soft in the doorway behind, holds her doll and watches. During the musical stop the world is
// still (no camera move, candle steady) and only these small human movements continue.
function b2H3Close(ctx, t, t0, b, tb) {
    const fz = BM.freezes[0], inStop = t >= fz.t0, q = clamp((t - (t0 + 3 * b)) / (fz.t1 - t0 - 3 * b));
    const tc = inStop ? fz.t0 + (t - fz.t0) * 0.0 : t;   // the camera time freezes in the stop
    const cam = { x: lerp(0, 20, easeOut(clamp((tc - t0 - 3 * b) / (fz.t0 - t0 - 3 * b)), 2)), y: 0, z: 1.0 + 0.05 * easeOut(clamp((tc - t0 - 3 * b) / (fz.t0 - t0 - 3 * b)), 2), r: 0 };
    const LtA = Object.assign({}, B2_LT, { x: -0.6 });
    b2Room(ctx, tc, { x: -80, y: -60, z: 1.12, r: 0 }, { key: 'h3c', blur: 5 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(8,8,20,0.35)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    // Bianca in the doorway, soft (depth 0.7)
    soft(ctx, 'h3cbi', 3, c => layer(c, cam, 0.7, () => {
        c.fillStyle = '#0a0a14'; c.fillRect(60, 360, 300, 900); c.fillStyle = lg(c, 330, 0, 400, 0, [[0, '#1e130a'], [0.5, '#5a3e24'], [1, '#1a1008']]); c.fillRect(330, 330, 70, 950); c.fillRect(30, 330, 50, 950);
        const eb = ttMix(TT_EX.worry || TT_EX.fear, TT_EX.grief, 0.5); eb.yaw = 0.35; eb.lookX = 0.5; eb.lookY = 0.35; eb.tear = 0.6; eb.roll = 0.08; eb.blink = (t > 34.4 && t < 34.52) ? Math.sin((t - 34.4) / 0.12 * Math.PI) : undefined;
        ttFace(c, 230, 720, 0.4, BIANCA, eb, Object.assign({}, B2_LT, { x: 0.7 }), t); b2Doll(c, 300, 910, 0.8, 0.25); c.fillStyle = 'rgba(6,6,16,0.35)'; c.fillRect(0, 300, 420, 1100); }));
    layer(ctx, cam, 1, () => {
        // her face: large, 3/4 to the left, eyes down at him
        const hitch = Math.max(0, Math.sin(TAU * 0.55 * t)) ** 3, tr = Math.sin(t * 29) * 0.5 + Math.sin(t * 17.3) * 0.5;
        const ea = ttMix(TT_EX.worry || TT_EX.unease, TT_EX.grief, 0.55 + 0.3 * q); ea.still = 0;
        ea.yaw = -0.34; ea.pitch = 0.1; ea.roll = -0.04; ea.lookX = -0.5 + 0.03 * Math.sin(t * 2.3); ea.lookY = 0.5; ea.tear = 0.55 + 0.4 * q; ea.stream = 0.65 * smooth(span(t, fz.t0 + 0.15, fz.t1));
        ea.browIn = 1; ea.browUp = 0.65 + 0.1 * hitch; ea.press = 0.35 - 0.2 * hitch; ea.frown = 0.55; ea.jaw = 0.035 + 0.02 * tr * (0.6 + 0.4 * q); ea.breath = 0.35 * hitch; ea.shoulders = 0.12 * hitch;
        ea.blink = (t > 33.95 && t < 34.09) ? Math.sin((t - 33.95) / 0.14 * Math.PI) : 0;
        ttFace(ctx, 610, 690, 0.95, AGNESE, ea, LtA, t);
        // the bed's edge crosses in front of her; his hand lies on the blanket and she holds it in both of hers,
        // her thumb stroking his knuckles, her fingers trembling
        ctx.fillStyle = lg(ctx, 0, 1300, 0, 1920, [[0, '#7a3424'], [0.25, '#5a2418'], [1, '#1e0a08']]); ctx.beginPath(); ctx.moveTo(-100, 1330); ctx.quadraticCurveTo(540, 1290, 1180, 1350); ctx.lineTo(1180, 2000); ctx.lineTo(-100, 2000); ctx.closePath(); ctx.fill();
        ctx.fillStyle = lg(ctx, 0, 1300, 0, 1500, [[0, '#e8e0d0'], [1, '#a89c88']]); ctx.beginPath(); ctx.moveTo(-100, 1335); ctx.quadraticCurveTo(540, 1296, 1180, 1356); ctx.lineTo(1180, 1400); ctx.quadraticCurveTo(540, 1350, -100, 1392); ctx.closePath(); ctx.fill();   // the turned-down sheet
        ctx.strokeStyle = 'rgba(30,8,4,0.5)'; ctx.lineWidth = 5; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(80 + k * 190, 1420); ctx.quadraticCurveTo(60 + k * 200, 1650, 120 + k * 180, 1920); ctx.stroke(); }
        const tw = (k) => [Math.sin(t * 31 + k) * 2.2 + Math.sin(t * 13 + k * 2) * 1.6, Math.cos(t * 27 + k) * 1.8];
        const j1 = tw(0), j2 = tw(3), stroke = Math.sin(TAU * 0.7 * t) * 0.5 + 0.5;
        b1Arm2(ctx, -320, 1560, 470, 1400, 1.1, 1, PIERO_BED, B2_LT, { bend: -1, curl: 0.38, spread: 0.02, l1: 330, l2: 330, sleeve: '#d8d0bc', wrist: 0.1 });
        b1Arm2(ctx, 452, 990, 455 + j1[0], 1440 + j1[1], 1.05, -1, AGNESE, LtA, { bend: 1, curl: 0.55, spread: 0.02, l1: 205, l2: 200, cap: 1, wrist: 0.3, wiggle: [0.1 * Math.sin(t * 23), 0, 0.08 * Math.sin(t * 19), 0] });
        b1Arm2(ctx, 776, 990, 600 + j2[0] + 10 * stroke, 1385 + j2[1], 1.05, 1, AGNESE, LtA, { bend: -1, curl: 0.45 + 0.1 * stroke, spread: 0.03, l1: 215, l2: 205, cap: -1, wrist: -0.35, wiggle: [0.12 * Math.sin(t * 21), 0.06 * Math.sin(t * 25), 0, 0.1 * Math.sin(t * 18)] });
    });
    const cfs = [120, 1500];   // the candle (off frame, lower left)
    bd2Light(ctx, '#2a2a42', [{ x: cfs[0], y: cfs[1], r: 1300, c: '#ffbe78', k: 1.1 * (inStop ? 1 : bd2Flick(t, 3)), bloom: 60 }, { x: 420, y: 820, r: 700, c: '#ffc890', k: 0.8 * (inStop ? 1 : bd2Flick(t, 3)) }, { x: 560, y: 1420, r: 420, c: '#ffc890', k: 0.5 }, { x: 980, y: 300, r: 900, c: '#5a6aa8', k: 0.35 }]);
    if (!inStop) bd2Specks(ctx, t, 20, '#ffd8a8', 0.22, 15, 10, 2.2);
}

// ---------------------------------------------------------------- M3 · DROP: THE BLOODSTREAM (35.821 – 37.612)
// Inside a vessel: a red tunnel lit from within; red cells (biconcave discs, tumbling) rush toward and past the lens;
// rods among them divide on the beats; the walls pulse with the kick. The drop hit is the flash out of the freeze.
function b2Cell(ctx, x, y, r, rot, tilt, a) { if (r < 1) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, Math.max(0.25, Math.abs(Math.cos(tilt)))); ctx.globalAlpha = a;
    ctx.fillStyle = rg(ctx, -r * 0.3, -r * 0.3, r * 0.1, r * 1.1, [[0, '#ff8a7a'], [0.45, '#c8202a'], [1, '#5a0810']]); ellipse(ctx, 0, 0, r, r); ctx.fill();
    ctx.fillStyle = 'rgba(90,0,10,0.45)'; ellipse(ctx, 0, 0, r * 0.45, r * 0.45); ctx.fill(); ctx.strokeStyle = 'rgba(255,170,160,0.5)'; ctx.lineWidth = Math.max(1, r * 0.06); ellipse(ctx, 0, 0, r * 0.92, r * 0.92); ctx.stroke(); ctx.restore(); }
shot(BAR_T(20), BAR_T(21), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(20), kk = pls(KICKS, t, 0.18);
    const cx = 540 + 60 * Math.sin(t * 0.7), cy = 900 + 40 * Math.cos(t * 0.5);
    ctx.fillStyle = rg(ctx, cx, cy, 20, 1300, [[0, '#ff9a6a'], [0.15, '#b0202a'], [0.5, '#4a0610'], [1, '#120204']]); ctx.fillRect(0, 0, W, H);
    // tunnel rings (the vessel wall) rushing past
    for (let k = 0; k < 10; k++) { const z = 1 - (((t - t0) * 1.4 + k / 10) % 1), r = 120 / Math.max(0.05, z) ** 1.2; ctx.strokeStyle = `rgba(255,120,110,${0.12 * (1 - z) + 0.1 * kk})`; ctx.lineWidth = 6 + 40 * (1 - z); ellipse(ctx, cx, cy, r * 1.1, r); ctx.stroke(); }
    // cells and rods, near ones blurred (two passes: far sharp, near soft)
    const R = rngFrom(51), items = [];
    for (let i = 0; i < 90; i++) { const a = R() * TAU, rr = 0.25 + R() * 0.9, ph = R(), sp = 0.6 + R() * 0.5, kind = R() < 0.18 ? 1 : 0, rot0 = R() * TAU, tl = R() * TAU;
        const z = 1 - (((t - t0) * sp * 1.1 + ph) % 1), f = 1 / Math.max(0.04, z), x = cx + Math.cos(a) * rr * 260 * f, y = cy + Math.sin(a) * rr * 260 * f; items.push({ x, y, z, f, kind, rot: rot0 + t * 1.5, tl: tl + t * 2, i }); }
    items.sort((p, q) => q.z - p.z);
    const draw = (c, near) => { for (const it of items) { if ((it.z < 0.22) !== near) continue; const a = clamp((1 - it.z) * 2.5) * clamp(it.z * 8); const sz = 26 * it.f;
        if (it.kind) bdPestis(c, it.x, it.y, 0.5 * it.f, it.rot, t, { a, split: clamp(((t - t0) * 2 + it.i * 0.1) % 1 * 1.6 - 0.3), glow: 0.6 }); else b2Cell(c, it.x, it.y, sz, it.rot, it.tl, a); } };
    draw(ctx, false); soft(ctx, 'm3near', 5, c => draw(c, true));
    glow(ctx, cx, cy, 500, '#ffb080', 0.25 + 0.25 * kk);
    ttMedSpecks(ctx, t, 50, '#ffc0a0', 0.3, 21, 3, 30);
}, { post: { grade: 'rgba(80,10,10,0.14)', vig: 1.2 }, name: 'M3 drop: bloodstream tunnel' });

// ---------------------------------------------------------------- M4 · OUT OF THE VESSEL TO HIS HAND (37.612 – 39.403)
// We pull back out through the skin: a dark vein under translucent skin becomes the back of Piero's hand lying on the
// blanket, veins faintly dark; on beat 3 Agnese's hand slides over his and holds it.
shot(BAR_T(21), BAR_T(22), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(21), b = BM.beat, out = easeOut(clamp(u / 0.55), 2.4);
    const cam = { x: lerp(-60, 0, out), y: lerp(-120, 0, out), z: lerp(4.0, 1.0, out), r: lerp(0.2, 0.02, out) };
    soft(ctx, 'm4bl', 2.4, c => layer(c, cam, 0.9, () => { c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#5a2a1e'], [1, '#2a120a']]); c.fillRect(-1000, -1000, W + 2000, H + 2000); c.strokeStyle = 'rgba(20,8,4,0.5)'; c.lineWidth = 10; for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(-200 + k * 170, -200); c.quadraticCurveTo(-100 + k * 180, 900, -250 + k * 190, 2200); c.stroke(); } c.fillStyle = 'rgba(230,200,140,0.35)'; c.fillRect(-1000, 1500, W + 2000, 22); }));
    const join = smooth(span(t, t0 + 2 * b, t0 + 2.7 * b));
    layer(ctx, cam, 1, () => {
        // his hand, back up, fingers toward the lower left; faint dark veins on the back of the hand
        ttHand(ctx, 520, 900, 2.0, 2.5, 1, PIERO_BED.skin, B2_LT, { curl: 0.3, spread: 0.12, back: true, armLen: 600 });
        ctx.save(); ctx.translate(520, 900); ctx.rotate(2.5); ctx.strokeStyle = 'rgba(60,30,70,0.45)'; ctx.lineWidth = 6; for (const dx of [-40, 0, 40]) { ctx.beginPath(); ctx.moveTo(dx, 60); ctx.bezierCurveTo(dx * 1.2, 160, dx * 0.6 + 10, 260, dx * 0.4, 420); ctx.stroke(); } ctx.restore();
        ctx.fillStyle = '#d8d0bc'; ctx.save(); ctx.translate(520, 900); ctx.rotate(2.5); ctx.beginPath(); ctx.roundRect(-110, 380, 220, 800, 30); ctx.fill(); ctx.restore();   // nightshirt sleeve
        // Agnese's hand slides in from the upper right and covers his
        if (join > 0.01) b1Arm2(ctx, 1500, -300, lerp(1000, 640, join), lerp(420, 800, join), 1.85, -1, AGNESE, B2_LT, { bend: 1, curl: lerp(0.2, 0.42, join), spread: 0.05, l1: 330, l2: 320, wrist: 0.15 });
    });
    // the vessel glow fading out as we leave the skin
    if (out < 1) { ctx.save(); ctx.globalAlpha = 1 - out; ctx.fillStyle = rg(ctx, 540, 900, 50, 1100, [[0, '#ff6a4a'], [1, '#3a0408']]); ctx.globalCompositeOperation = 'multiply'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    bd2Light(ctx, '#3a3248', [{ x: 960, y: 300, r: 1300, c: '#ffbe78', k: 1.15 * bd2Flick(t, 3), bloom: 0 }, { x: 100, y: 1600, r: 900, c: '#5a6aa8', k: 0.3 }], { bloom: false });
}, { post: { grade: 'rgba(40,30,60,0.2)', vig: 1.1 }, name: 'M4 out of the vessel to his hand' });

// ---------------------------------------------------------------- M5 · THE FINGERTIPS (39.403 – 41.194)
// Insert, restrained: his fingertips shade toward a dull grey (tissue dying, shown as colour, never as wounds);
// Agnese winds a strip of linen round them on beats 2–4, her fingers careful; candlelight from the right.
// V3 (the CRITICAL fix): the discolouration is painted INSIDE the hand's own silhouette (offscreen, source-atop),
// so it follows every finger's contour; the linen goes round the closed fingers turn by turn, each turn a curved band
// with rounded shading whose far side passes behind the fingers; Agnese's hands have real sleeved arms; no rectangles.
function b2Fingers(ctx, hx, hy, hs, rot, dark) {
    const c = pooled('m5hand', W, H), x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    ttHand(x, hx, hy, hs, rot, 1, PIERO_BED.skin, B2_LT, { curl: 0.16, spread: 0.0, back: true, armLen: 640 });
    x.globalCompositeOperation = 'source-atop'; x.translate(hx, hy); x.rotate(rot); x.scale(hs, hs);
    const g = x.createLinearGradient(0, -84, 0, -140); g.addColorStop(0, 'rgba(70,58,74,0)'); g.addColorStop(0.35, `rgba(66,54,72,${0.5 * dark})`); g.addColorStop(1, `rgba(44,38,54,${0.9 * dark})`);
    x.fillStyle = g; x.fillRect(-120, -200, 240, 120);
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, 0, 0); ctx.restore();
}
function b2Wrap(ctx, hx, hy, hs, rot, wrap) {   // turns of linen round the fingers, from the knuckles toward the tips
    const n = 4, done = wrap * n; ctx.save(); ctx.translate(hx, hy); ctx.rotate(rot); ctx.scale(hs, hs);
    for (let k = 0; k < n; k++) { const a = clamp(done - k); if (a <= 0) continue;
        const yc = -62 - k * 13, hw = 50 - k * 1.5, sag = 7, th = 9;   // band centre, half width over the fingers, wrap curvature, thickness
        const x1 = lerp(-hw, hw, a);   // the strip's leading end travels across the front of the fingers
        const top = (xx) => yc - th - sag * (1 - (xx / hw) ** 2) + (xx / hw) * 3, bot = (xx) => yc + th - sag * (1 - (xx / hw) ** 2) + (xx / hw) * 3;
        ctx.beginPath(); for (let xx = -hw; xx <= x1 + 0.01; xx += 4) ctx.lineTo(xx, top(Math.min(xx, x1))); for (let xx = x1; xx >= -hw - 0.01; xx -= 4) ctx.lineTo(xx, bot(Math.max(xx, -hw))); ctx.closePath();
        const g = ctx.createLinearGradient(-hw, 0, hw, 0); g.addColorStop(0, '#9a9080'); g.addColorStop(0.3, '#efe8da'); g.addColorStop(0.6, '#f8f2e6'); g.addColorStop(1, '#a89e8c'); ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = 'rgba(110,98,80,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.strokeStyle = 'rgba(120,108,90,0.35)'; ctx.lineWidth = 0.8; for (let f = -1; f <= 1; f++) { ctx.beginPath(); ctx.moveTo(-hw * 0.6, yc + f * 3 - sag * 0.6); ctx.quadraticCurveTo(0, yc + f * 3 - sag, Math.min(x1, hw * 0.6), yc + f * 3 - sag * 0.6); ctx.stroke(); }   // weave
        // the overlap shadow the next turn casts on this one
        if (done - k > 1) { ctx.fillStyle = 'rgba(80,70,56,0.25)'; ctx.beginPath(); for (let xx = -hw; xx <= hw; xx += 4) ctx.lineTo(xx, top(xx)); for (let xx = hw; xx >= -hw; xx -= 4) ctx.lineTo(xx, top(xx) + 3); ctx.closePath(); ctx.fill(); }
    }
    ctx.restore();
    // returns the leading end of the current turn in screen space (where the strip comes from her roll)
    const k = Math.min(n - 1, Math.floor(done)), a = clamp(done - k), hw = 50 - k * 1.5, xx = lerp(-hw, hw, a), yy = -62 - k * 13 - 4;
    return [hx + (Math.cos(rot) * xx - Math.sin(rot) * yy) * hs, hy + (Math.sin(rot) * xx + Math.cos(rot) * yy) * hs];
}
shot(BAR_T(22), BAR_T(23), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(22), b = BM.beat;
    const cam = { x: 0, y: 0, z: 1.0 + 0.05 * u, r: 0.0 };
    soft(ctx, 'm5bl', 5, c => { c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#4a2418'], [1, '#1e0c06']]); c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(20,8,4,0.5)'; c.lineWidth = 16; for (let k = 0; k < 7; k++) { c.beginPath(); c.moveTo(-100 + k * 200, -100); c.quadraticCurveTo(k * 210, 900, -100 + k * 200, 2100); c.stroke(); } });
    const dark = smooth(span(t, t0, t0 + 1.0 * b)), wrap = clamp((t - t0 - 1.45 * b) / (2.45 * b));
    layer(ctx, cam, 1, () => {
        const hx = 430, hy = 860, hs = 2.5, rot = 2.25;
        // nightshirt cuff over his wrist, then the hand with the contour-following discolouration
        b2Fingers(ctx, hx, hy, hs, rot, dark);
        ctx.save(); ctx.translate(hx, hy); ctx.rotate(rot); ctx.fillStyle = lg(ctx, -120, 0, 120, 0, [[0, '#8a8470'], [0.5, '#d8d0bc'], [1, '#7a7464']]); ctx.beginPath(); ctx.moveTo(-120, 300); ctx.quadraticCurveTo(0, 280, 120, 300); ctx.lineTo(140, 1200); ctx.lineTo(-140, 1200); ctx.closePath(); ctx.fill(); ctx.restore();
        let end = null; if (wrap > 0) end = b2Wrap(ctx, hx, hy, hs, rot, wrap);
        // her left hand steadies his wrist; her right hand carries the roll, circling the fingers with each turn
        const LtA = Object.assign({}, B2_LT, { x: 0.7 });
        b1Arm2(ctx, 1300, -200, 380, 650, 1.7, -1, AGNESE, LtA, { bend: 1, curl: 0.42, spread: 0.04, l1: 360, l2: 340, wrist: 0.25 });
        if (wrap > 0 && wrap < 1) { const ph = (wrap * 4) % 1, rx = end[0] + 200 + 40 * Math.cos(ph * TAU), ry = end[1] - 60 + 50 * Math.sin(ph * TAU);
            ctx.strokeStyle = '#ece4d4'; ctx.lineWidth = 16; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(end[0], end[1]); ctx.lineTo(rx - 10, ry); ctx.stroke();   // the strip from the roll to the fingers
            ctx.save(); ctx.translate(rx, ry); ctx.rotate(-0.5); ctx.fillStyle = '#e8e0d0'; ctx.beginPath(); ctx.roundRect(-30, -38, 60, 76, 12); ctx.fill(); ctx.fillStyle = '#c8c0b0'; ellipse(ctx, 0, -38, 30, 9); ctx.fill(); ctx.strokeStyle = 'rgba(120,110,90,0.6)'; ctx.lineWidth = 2; ellipse(ctx, 0, -38, 12, 4); ctx.stroke(); ctx.restore();
            b1Arm2(ctx, 1500, 1300, rx + 50, ry + 30, 1.7, -1, AGNESE, LtA, { bend: -1, curl: 0.62, spread: 0.02, l1: 330, l2: 320, wrist: -0.1 }); }
        else b1Arm2(ctx, 1500, 1300, wrap >= 1 ? 860 : 950, wrap >= 1 ? 980 : 1150, 1.7, -1, AGNESE, LtA, { bend: -1, curl: 0.35, spread: 0.04, l1: 330, l2: 320 });
    });
    bd2Light(ctx, '#3a3248', [{ x: 1000, y: 500, r: 1200, c: '#ffbe78', k: 1.2 * bd2Flick(t, 3), bloom: 0 }, { x: 80, y: 1500, r: 800, c: '#5a6aa8', k: 0.3 }], { bloom: false });
}, { post: { grade: 'rgba(40,30,60,0.22)', vig: 1.15 }, name: 'M5 fingertips darken, linen wrap' });

// ---------------------------------------------------------------- M6 · THE LUNGS (41.194 – 42.985)
// A dimensional chest in the dark: ribs as glassy arcs, the lungs inflating with each laboured breath (twice per bar);
// with every breath red specks bloom deeper in the tissue; out-of-focus droplets drift up toward the lens.
shot(BAR_T(23), BAR_T(24), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(23), b = BM.beat;
    const cam = { x: 0, y: 0, z: 1.0 + 0.1 * u, r: 0.03 * Math.sin(t * 0.5) };
    ctx.fillStyle = rg(ctx, 540, 900, 60, 1300, [[0, '#1a1024'], [1, '#04020a']]); ctx.fillRect(0, 0, W, H);
    const breath = 0.5 - 0.5 * Math.cos(TAU * (t - t0) / (2 * b)), sp = 0.2 + 0.8 * u;
    soft(ctx, 'm6back', 4, c => layer(c, cam, 0.8, () => { c.strokeStyle = 'rgba(160,140,200,0.18)'; c.lineWidth = 30; for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(540, 760 + k * 120, 470 - k * 10, 160, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); } }));
    layer(ctx, cam, 1, () => {
        ctx.save(); ctx.translate(540, 980); ctx.scale(1 + 0.06 * breath, 1 + 0.04 * breath); ctx.translate(-540, -980);
        bdLungs(ctx, t, 540, 980, 1.25, { spread: sp });
        ctx.restore();
        // red specks blooming with each breath
        const R = rngFrom(8); ctx.save(); ctx.globalCompositeOperation = 'source-over';
        for (let k = 0; k < 70; k++) { const sd = R() < 0.5 ? -1 : 1, x = 540 + sd * (90 + R() * 290) * (1 + 0.06 * breath), y = 700 + R() * 650, born = R(); if (born > sp) continue; const pul = 0.6 + 0.4 * breath; ctx.fillStyle = `rgba(150,10,24,${0.55 * pul})`; ellipse(ctx, x, y, 6 + 10 * R() * pul, 5 + 8 * R() * pul); ctx.fill(); glow(ctx, x, y, 30, '#ff3a2a', 0.12 * pul); }
        ctx.restore();
        // ribs in front (glassy)
        ctx.strokeStyle = 'rgba(220,210,255,0.22)'; ctx.lineWidth = 16; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(540, 700 + k * 120, 470 + 30 * breath, 170, 0, Math.PI * 0.05, Math.PI * 0.95, false); ctx.stroke(); }
    });
    soft(ctx, 'm6fg', 7, c => { const r = rngFrom(12); for (let k = 0; k < 12; k++) { const y = (H + 200 - ((t * (60 + r() * 60) + r() * H) % (H + 400))); glow(c, r() * W, y, 40 + r() * 50, '#ff8a7a', 0.3); } });
    glow(ctx, 540, 1000, 700, '#8a2a3a', 0.15 + 0.15 * breath);
    ttMedSpecks(ctx, t, 40, '#ffc0c0', 0.25, 19, 3, 12);
}, { post: { grade: 'rgba(50,20,40,0.18)', vig: 1.2 }, name: 'M6 lungs breathing, red specks' });
BD2_COVER = Math.max(BD2_COVER, BAR_T(24));

// ---------------------------------------------------------------- the night lane (S1, S2): a narrow street at night,
// gables leaning in, a lantern on an iron bracket, wet cobbles. Same set-up for both shots, different framing.
function b2Lane(ctx, t, cam, o = {}) {
    bd2Street(ctx, t, cam, { time: 'night', hz: o.hz ?? 1000, churchX: 600 });
    bd2StreetNear(ctx, t, cam, { hz: o.hz ?? 1000, time: 'night', houses: o.houses || [[-200, 311, 560], [1260, 312, 560]], depth: 0.95 });
}
function b2Shutter(ctx, x, y, w, h, close, side = 1, c = '#4a3424') {   // a shutter hinged at x (side: +1 opens to the right)
    const k = Math.cos(close * Math.PI / 2); ctx.save(); ctx.translate(x, y); ctx.scale(side * Math.max(0.06, 1 - close) * 0 + side, 1);
    const ww = w * (close >= 1 ? 1 : lerp(0.15, 1, close)); ctx.fillStyle = lg(ctx, 0, 0, ww, 0, [[0, shade(c, 0.4)], [1, c]]); ctx.fillRect(0, 0, ww * (side > 0 ? 1 : 1), h);
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 3; for (let k2 = 1; k2 < 4; k2++) { ctx.beginPath(); ctx.moveTo(ww * k2 / 4, 0); ctx.lineTo(ww * k2 / 4, h); ctx.stroke(); } ctx.restore(); }

// ---------------------------------------------------------------- S1 · THE COUGH (42.985 – 44.776)
// Under the lantern a man stops and coughs into the crook of his elbow (beats 1 and 3); the breath leaves him as a
// pale mist that drifts in the lamplight toward his neighbour, a woman with a water jar, who has not yet noticed.
shot(BAR_T(24), BAR_T(25), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(24), b = BM.beat;
    const cam = { x: 20 - 40 * u, y: 0, z: 1.06 + 0.05 * u, r: 0 };
    soft(ctx, 's1lane', 2, c => b2Lane(c, t, cam));
    // V3: each cough is a fit of three spasms (strong, weaker, weakest) preceded by a sharp inhale (shoulders up, chest
    // back); the spasms fold the torso, drop the shoulders and pitch the head down; the neighbour notices late
    const fit = (tc) => b1Hit(t, tc, 0.03, 0.16) + 0.7 * b1Hit(t, tc + 0.15, 0.03, 0.14) + 0.45 * b1Hit(t, tc + 0.29, 0.03, 0.2);
    const inh = (tc) => smooth(span(t, tc - 0.2, tc - 0.04)) * (1 - smooth(span(t, tc - 0.04, tc + 0.02)));
    const tcs = [t0 + 0.05, t0 + 2 * b + 0.05], ck = clamp(Math.max(fit(tcs[0]), fit(tcs[1]))), ckS = clamp(Math.max(b1Hit(t, tcs[0], 0.05, 0.55), b1Hit(t, tcs[1], 0.05, 0.55))), pre = Math.max(inh(tcs[0]), inh(tcs[1]));
    const notice = smooth(span(t, t0 + 2.35 * b, t0 + 2.75 * b)), recoilW = smooth(span(t, t0 + 2.7 * b, t0 + 3.4 * b));
    const lanP = [520, 560], sw = bd2Swing(t, 0.12, BAR_T(1), 0.3);
    layer(ctx, cam, 1, () => {
        ctx.strokeStyle = '#140c08'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(300, 420); ctx.lineTo(520, 420); ctx.lineTo(520, 450); ctx.stroke();
        bd2HangLantern(ctx, lanP[0], 450, 110, sw, 1.0, t, 1);
        // the coughing man (left), the woman with the jar (right)
        const Pm = Object.assign({}, bdTownsperson(1201, { sex: 'm', adult: true }), { medieval: true }), Pw = Object.assign({}, bdTownsperson(1206, { sex: 'f', adult: true }), { medieval: true });
        const exm = ttMix(TT_EX.sick || TT_EX.pain, TT_EX.pain, 0.7 * ckS); exm.squint = 0.4 + 0.6 * ck; exm.pitch = 0.24 * ck - 0.1 * pre; exm.jaw = 0.25 * ck + 0.12 * pre; exm.shoulders = 0.5 * pre - 0.2 * ck; exm.breath = 0.8 * pre; exm.clench = 0.3 * ckS;
        const arm = Math.max(ckS, pre * 0.6);   // the elbow comes up to the mouth with the inhale and stays through the fit
        const gm = ttFigure(ctx, 370, 1560, 1.05, Pm, ttIdlePose(t, { dir: 1, turn: 0.55, seed: 3, ex: exm, handN: [lerp(160, 20, arm), lerp(160, -150, arm)], handF: [lerp(60, 120, ckS), lerp(300, 200, ckS)], over: { lean: 0.06 - 0.05 * pre + 0.3 * ck, bend: 0.22 * ck, hy: 14 * ck, tremor: 0.2 } }), BD2_LT.lantern, t);
        // she hears it on the second fit: head first, then eyes, then she pulls the jar in and leans away
        const exw = ttMix(TT_EX.content, TT_EX.unease, notice); exw.lookX = lerp(0.2, -0.65, smooth(span(t, t0 + 2.45 * b, t0 + 2.6 * b))); exw.browUp = 0.4 * notice; exw.press = 0.4 * recoilW;
        ttFigure(ctx, 820 + 30 * recoilW, 1580, 1.05, Pw, ttIdlePose(t, { dir: -1, turn: lerp(0.2, 0.55, notice), seed: 5, ex: exw, handN: [lerp(110, 60, recoilW), lerp(80, 40, recoilW)], handF: [lerp(90, 40, recoilW), lerp(260, 120, recoilW)], over: { lean: -0.14 * recoilW } }), BD2_LT.lantern, t);
        // the breath mist from his elbow, drifting right in the lamplight
        for (const [tc, sd] of [[t0 + 0.05, 3], [t0 + 2 * b + 0.05, 4]]) { const age = t - tc; if (age > 0) bdDroplets(ctx, t, gm.head[0] + 60, gm.head[1] + 40, clamp(age / 1.3) * 1.6, 0.4, { seed: sd, n: 70 }); }
    });
    const ls = bd2Scr(cam, 1, lanP[0] + Math.sin(sw) * 110, 560);
    bd2Light(ctx, '#1c2238', [{ x: ls[0], y: ls[1], r: 1000, c: '#ffbe78', k: 1.3 * bd2Flick(t, 5), bloom: 130 }, { x: 900, y: 300, r: 900, c: '#4a5a98', k: 0.4 }]);
    bd2Fog(ctx, t, 1300, 500, 'rgb(90,100,130)', 0.1, 14, 3, 1.4);
    bd2Specks(ctx, t, 30, '#ffd8a8', 0.25, 27, 10, 2.2);
}, { post: { grade: 'rgba(20,30,70,0.28)', vig: 1.1 }, name: 'S1 night lane: the cough' });

// ---------------------------------------------------------------- S2 · THE LANE TURNS AWAY (44.776 – 46.567)
// Wider, from higher up the lane: the coughing man alone in the lamplight; the neighbours pull their cloaks over their
// mouths and back away; a mother drags her child into a doorway; shutters slam one after another on the kicks.
shot(BAR_T(25), BAR_T(26), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(25), b = BM.beat;
    const cam = { x: -20 + 20 * u, y: -40, z: 1.0 + 0.04 * u, r: 0 };
    soft(ctx, 's2lane', 1.6, c => b2Lane(c, t, cam, { houses: [[-260, 313, 520], [1300, 314, 520]] }));
    const kicksIn = KICKS.filter(k => k >= t0 - 0.01 && k < t0 + 4 * b);
    layer(ctx, cam, 1, () => {
        // shutters on the near gables (each slams on a kick)
        const wins = [[130, 600, -1], [330, 760, -1], [950, 620, 1], [760, 780, 1], [130, 900, -1], [950, 920, 1]];
        wins.forEach(([x, y, sd], i) => { const kt = kicksIn[i % Math.max(1, kicksIn.length)] ?? t0, cl = easeIn(clamp((t - kt + 0.08) / 0.08), 2); const lit = 1 - cl;
            ctx.fillStyle = col('#ffb060', 0.9 * lit * bd2Flick(t, i)); ctx.fillRect(x - 60, y, 120, 150); if (lit > 0.05) glow(ctx, x, y + 70, 160, '#ff9a40', 0.35 * lit);
            ctx.fillStyle = '#3a2818'; const ww = 60 * cl + 6; ctx.fillRect(x - 66, y - 6, ww, 162); ctx.fillRect(x + 66 - ww, y - 6, ww, 162);
            if (Math.abs(t - kt) < 0.12) { ctx.strokeStyle = 'rgba(255,220,180,0.3)'; ctx.lineWidth = 3; ctx.strokeRect(x - 70, y - 10, 140, 170); } });
        // figures
        const P = k => Object.assign({}, bdTownsperson(1200 + k), { medieval: true });
        // V3: everyone reacts in their own way and time: the woman steps back at once, hand over her mouth; the man on the
        // left hesitates, then turns his shoulder and lifts his sleeve across his face; an old man at the back freezes,
        // then crosses himself; the cougher himself still heaves (a third fit on beat 3)
        const cf = b1Hit(t, t0 + 2 * b, 0.04, 0.35) + 0.6 * b1Hit(t, t0 + 2 * b + 0.16, 0.03, 0.2);
        const bW = easeOut(clamp((t - t0 - 0.05) / 0.5), 2), bM = easeInOut(clamp((t - t0 - 0.55) / 0.7), 2), hes = smooth(span(t, t0 + 0.1, t0 + 0.4)) * (1 - bM), oldX = smooth(span(t, t0 + 1.2 * b, t0 + 1.6 * b)), cross = clamp((t - t0 - 2.2 * b) / (1.6 * b));
        ttFigure(ctx, 540, 1400, 0.72, Object.assign({}, bdTownsperson(1201, { sex: 'm', adult: true }), { medieval: true }), ttIdlePose(t, { dir: 1, turn: 0.1, seed: 3, ex: Object.assign(ttMix(TT_EX.sick || TT_EX.pain, TT_EX.pain, cf), { squint: 0.5 + 0.4 * cf }), handN: [-30, -40], handF: [60 + 60 * cf, 300 - 80 * cf], over: { lean: 0.2 + 0.2 * cf, bend: 0.15 * cf, hy: 10 * cf, tremor: 0.3 } }), BD2_LT.lantern, t);
        ttFigure(ctx, lerp(760, 910, bW), 1440, 0.74, Object.assign({}, bdTownsperson(1206, { sex: 'f', adult: true }), { medieval: true }), ttIdlePose(t, { dir: 1, turn: -0.2, seed: 5, ex: Object.assign(ttMix(TT_EX.unease, TT_EX.fear, bW), { lookX: -0.6 }), handN: [lerp(110, 25, bW), lerp(80, -55, bW)], handF: [90, 260], over: { lean: -0.12 * bW } }), BD2_LT.lantern, t);
        const exM = Object.assign(ttMix(TT_EX.unease, TT_EX.fear, bM), { lookX: lerp(0.6, 0.2, bM), browIn: 0.5 * hes });
        ttFigure(ctx, lerp(300, 170, bM), 1460, 0.76, P(11), ttIdlePose(t, { dir: -1, turn: lerp(-0.2, -0.6, bM), seed: 6, ex: exM, handN: [lerp(150, -40, bM), lerp(200, -70, bM)], handF: [lerp(80, 120, bM), lerp(280, 200, bM)], over: { lean: lerp(0.04, -0.1, bM) } }), BD2_LT.lantern, t);
        // the old man at the back (smaller, depth): freezes, then the sign of the cross (forehead, chest, left, right)
        { const pts = [[60, 210], [60, -40], [60, 120], [10, 80], [120, 80]], kq = cross * 4, i = Math.min(3, Math.floor(kq)), f = smooth(kq - i), hp = cross > 0 ? [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)] : pts[0];
          const Po = Object.assign({}, bdTownsperson(1231, { sex: 'm', adult: true }), { medieval: true, age: 0.85 });
          ttFigure(ctx, 400, 1300, 0.55, Po, ttIdlePose(t, { dir: 1, turn: 0.2, seed: 9, ex: Object.assign(ttMix(TT_EX.neutral, TT_EX.fear, oldX), { lookX: 0.3 }), handN: hp, handF: [70, 290], over: { lean: 0.08, tremor: 0.2 } }), BD2_LT.lantern, t); }
        // the mother pulls her child into a doorway (right)
        const pull = smooth(span(t, t0 + 1.5 * b, t0 + 2.6 * b));
        ttFigure(ctx, lerp(1000, 1080, pull), 1500, 0.8, P(14), ttIdlePose(t, { dir: -1, turn: 0.3, seed: 7, ex: TT_EX.fear, handN: [lerp(200, 120, pull), 120], handF: [80, 260] }), BD2_LT.lantern, t);
        ttFigure(ctx, lerp(820, 990, pull), 1510, 0.8, Object.assign({}, bdTownsperson(1215, { sex: 'm' }), { child: true, outfit: 'child', medieval: true }), ttIdlePose(t, { dir: 1, turn: 0.2, seed: 8, ex: TT_EX.unease, handN: [180, 100], handF: [60, 260], over: { lean: 0.2 * pull } }), BD2_LT.lantern, t);
        bd2HangLantern(ctx, 540, 420, 100, bd2Swing(t, 0.12, BAR_T(1), 0.3), 0.9, t, 1);
    });
    bd2Light(ctx, '#1c2238', [{ x: bd2Scr(cam, 1, 540, 520)[0], y: bd2Scr(cam, 1, 540, 520)[1], r: 900, c: '#ffbe78', k: 1.25 * bd2Flick(t, 5), bloom: 120 }, { x: 900, y: 300, r: 900, c: '#4a5a98', k: 0.4 }]);
    bd2Fog(ctx, t, 1250, 500, 'rgb(90,100,130)', 0.12, 14, 4, 1.4);
}, { post: { grade: 'rgba(20,30,70,0.28)', vig: 1.1 }, name: 'S2 the lane turns away, shutters slam' });

// ---------------------------------------------------------------- P1 · THE PHYSICIAN (46.567 – 48.358)
// Grey daylight from the window. The physician, in his red robe, holds a glass urine flask up to the light and turns
// it slowly, squinting (this was the method of the day); Agnese, beside the bed, watches his face, hoping.
const DOC = Object.assign({}, BD_PERS.doc, { collar: '#5a1c22' });
shot(BAR_T(26), BAR_T(27), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(26), b = BM.beat;
    const cam = { x: -10 + 30 * u, y: 0, z: 1.04 + 0.05 * u, r: 0 };
    b2Room(ctx, t, { x: cam.x * 0.5, y: 0, z: 1, r: 0 }, { key: 'p1', night: 0, fire: 0.1, winX: 300, winY: 360, blur: 3, winView: (c, x, y, w, h) => { c.fillStyle = 'rgba(220,226,235,0.9)'; c.fillRect(x, y, w, h); } });
    const turn = Math.sin((t - t0) * 1.6) * 0.25;
    const Ltw = Object.assign({}, BD2_LT.ash, { x: -0.7, key: '#d8dce4', k: 0.75 });
    layer(ctx, cam, 1, () => {
        // the physician: bust, three-quarter left, the flask raised to the window
        const dx = 640, dy = 640, ds = 0.66;
        const ed = ttMix(TT_EX.grave, { squint: 0.55, browDown: 0.4, press: 0.4 }, 0.8); ed.yaw = -0.3; ed.lookX = -0.5; ed.lookY = -0.55; ed.pitch = -0.12;
        ttFace(ctx, dx, dy, ds, DOC, ed, Ltw, t);
        const fx = 380 + 10 * Math.sin((t - t0) * 1.3), fy = 590;   // V5: at eye level beside his face, elbow bent
        bdFlask(ctx, fx, fy, 1.05, t); glow(ctx, fx, fy + 30, 160, '#ffe080', 0.25);
        b1Arm2(ctx, dx - 170, dy + 300 * ds + 20, fx + 4, fy - 150, ds, -1, DOC, Ltw, { bend: 1, curl: 0.8, spread: 0, l1: 330, l2: 320, twist: turn * 0.3, cap: 1 });   // V5: he holds it by the neck
        // Agnese, lower right, watching his face
        const ax = 830, ay = 1000, as = 0.52;
        const ea = ttMix(TT_EX.hope, TT_EX.worry || TT_EX.unease, 0.4); ea.yaw = -0.3; ea.lookX = -0.55; ea.lookY = -0.45; ea.pitch = -0.1; ea.blink = (t > t0 + 2.4 * b && t < t0 + 2.6 * b) ? 1 : 0;
        ttFace(ctx, ax, ay, as, AGNESE, ea, Ltw, t);
        for (const sd of [-1, 1]) b1Arm2(ctx, ax + sd * 130, ay + 300 * as, ax + sd * 30, ay + 420, as, sd, AGNESE, Ltw, { bend: sd > 0 ? 1 : -1, curl: 0.6, spread: 0, l1: 260, l2: 240 });
    });
    bd2Light(ctx, '#3a3a48', [{ x: 300, y: 480, r: 1000, c: '#dce4f0', k: 0.85, bloom: 80 }, { x: 900, y: 1400, r: 700, c: '#8a8aa0', k: 0.3 }]);
    b1Shaft(ctx, t, 320, 380, 760, 1400, 100, 320, '#e8eef8', 0.07, 13);
}, { post: { grade: 'rgba(40,50,70,0.2)', vig: 1.05 }, name: 'P1 physician holds the flask to the light' });

// ---------------------------------------------------------------- P2 · THE APOTHECARY (48.358 – 50.149)
// A dark shop of shelves and jars, herbs hanging from the beams. The apothecary grinds in a mortar on the 16ths;
// in the foreground Agnese's hand empties a small purse on the counter: the last coins fall and spin (beat 3).
shot(BAR_T(27), BAR_T(28), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(27), b = BM.beat;
    const cam = { x: 0, y: 0, z: 1.03 + 0.05 * u, r: 0 };
    soft(ctx, 'p2back', 2.4, c => layer(c, cam, 0.7, () => {
        c.fillStyle = '#24180e'; c.fillRect(-400, -400, W + 800, H + 800);
        for (let row = 0; row < 5; row++) { const y = 260 + row * 190; c.fillStyle = '#3a2614'; c.fillRect(-200, y, W + 400, 20);
            const r = rngFrom(60 + row); for (let k = 0; k < 11; k++) { const x = -120 + k * 112 + r() * 20, h = 70 + r() * 70, w = 40 + r() * 40, cc = ['#5a6a5a', '#8a6a3a', '#3a4a6a', '#7a3a2a', '#c8b890'][Math.floor(r() * 5)];
                c.fillStyle = lg(c, x - w / 2, 0, x + w / 2, 0, [[0, shade(cc, 0.5)], [0.4, cc], [1, shade(cc, 0.6)]]); c.beginPath(); c.roundRect(x - w / 2, y - h, w, h, 10); c.fill(); c.fillStyle = shade(cc, 0.3); c.fillRect(x - w / 4, y - h - 14, w / 2, 16); c.fillStyle = 'rgba(255,240,210,0.25)'; c.fillRect(x - w / 2 + 6, y - h + 8, 6, h - 16); } }
        for (let k = 0; k < 7; k++) bdHerbs(c, 80 + k * 150, 80, 1.0, t, k + 3);
    }));
    const g16 = pls((BM.events.ost || BM.events.dulc || KICKS).map(e => e.t ?? e), t, 0.08);
    const spill = clamp((t - t0 - 1.7 * b) / (1.2 * b));
    layer(ctx, cam, 1, () => {
        // the apothecary (old man) behind the counter, grinding
        const Pa = Object.assign({}, bdTownsperson(1301, { sex: 'm', adult: true }), { medieval: true, age: 0.85, hairCol: '#b0a89c', stubble: 0.6 });
        const ea = ttMix(TT_EX.grave, TT_EX.work, 0.6); ea.yaw = 0.2; ea.lookY = 0.6; ea.lookX = 0.2 + 0.4 * smooth(span(t, t0 + 2.5 * b, t0 + 3 * b)); ea.pitch = 0.15;
        ttFace(ctx, 560, 700, 0.6, Pa, ea, B2_LT, t);
        // counter
        ctx.fillStyle = lg(ctx, 0, 1050, 0, 1400, [[0, '#7a5a38'], [0.1, '#4a321e'], [1, '#1a1008']]); ctx.fillRect(-200, 1050, W + 400, 900); ctx.fillStyle = '#8a6a46'; ctx.fillRect(-200, 1040, W + 400, 26);
        // mortar and pestle: the pestle grinds round and strikes on the 16ths
        const mx = 520, my = 1060, ph = TAU * (t - t0) * 1.2;
        bdMortar(ctx, mx, my, 1.0, t, g16, { noPestle: true });   // V5: one pestle only (the shot draws its own)
        const px = mx + Math.cos(ph) * 30, py = my - 120 + 30 * g16;
        ctx.save(); ctx.translate(px, py); ctx.rotate(0.3 + Math.cos(ph) * 0.15); ctx.fillStyle = lg(ctx, -16, 0, 16, 0, [[0, '#6a5a4a'], [0.5, '#c8b8a0'], [1, '#5a4a3a']]); ctx.beginPath(); ctx.roundRect(-16, -170, 32, 210, 16); ctx.fill(); ctx.restore();
        for (const sd of [-1, 1]) b1Arm2(ctx, 560 + sd * 170, 700 + 300 * 0.6, sd < 0 ? px - 10 : mx + 120, sd < 0 ? py - 120 : my - 40, 0.6, sd, Pa, B2_LT, { bend: sd > 0 ? -1 : 1, curl: 0.75, spread: 0, l1: 300, l2: 280, sleeve: '#4a4a3a' });
        bdHerbs(ctx, 820, 1000, 0.8, t, 9); bdBowl(ctx, 230, 1070, 0.7);
        // Agnese's hand and purse (foreground right), the coins
        const hx = 900, hy = 1180;
        ctx.fillStyle = '#5a3a24'; ctx.save(); ctx.translate(hx - 40, hy - 10); ctx.rotate(-0.6 - 0.6 * spill); ctx.beginPath(); ctx.moveTo(-50, -40); ctx.quadraticCurveTo(0, -80, 50, -40); ctx.lineTo(60, 60); ctx.quadraticCurveTo(0, 90, -60, 60); ctx.closePath(); ctx.fill(); ctx.restore();
        ttHand(ctx, hx, hy, 1.4, -0.9 - 0.4 * spill, -1, AGNESE.skin, B2_LT, { curl: 0.7, spread: 0.02, back: true, armLen: 600 });
        ctx.fillStyle = '#3e5a5e'; ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.9 - 0.4 * spill); ctx.beginPath(); ctx.roundRect(-70, 150, 140, 700, 20); ctx.fill(); ctx.restore();
        for (let i = 0; i < 4; i++) { const ti = t0 + 1.9 * b + i * 0.09, q = clamp((t - ti) / 0.45); if (t < ti) continue; const x = lerp(hx - 90, 760 - i * 70, q), y = lerp(hy - 20, 1080 + (i % 2) * 14, easeIn(q, 2)) - 30 * Math.abs(Math.sin(q * 9)) * (1 - q), spin = Math.abs(Math.cos((t - ti) * 18 * (1 - q * 0.6)));
            ctx.fillStyle = lg(ctx, x - 20, 0, x + 20, 0, [[0, '#8a6a20'], [0.5, '#f0d070'], [1, '#7a5a18']]); ellipse(ctx, x, y, 22 * Math.max(0.15, spin), 22 * (q >= 1 ? 0.35 : 1)); ctx.fill(); ctx.strokeStyle = 'rgba(60,40,10,0.7)'; ctx.lineWidth = 2; ctx.stroke(); }
        glow(ctx, 700, 1080, 160, '#ffd070', 0.12 * spill);
    });
    bd2Light(ctx, '#2a2434', [{ x: 300, y: 600, r: 1000, c: '#ffbe78', k: 1.15 * bd2Flick(t, 9), bloom: 100 }, { x: 700, y: 1100, r: 700, c: '#ffc890', k: 0.55 }]);
    ttMotes(ctx, t, 300, 600, 600, 600, 30, '#ffe0b0', 0.3, 15);
}, { post: { grade: 'rgba(50,35,25,0.22)', vig: 1.1 }, name: 'P2 apothecary, the last coins' });

// ---------------------------------------------------------------- P3 · THE VERDICT (50.149 – 51.940)
// At the door: the physician closes his bag over the bowl and lancet, meets Agnese's eyes and shakes his head (beat 2
// and beat 3), then turns away; her face falls, the hope draining out of it.
shot(BAR_T(28), BAR_T(29), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(28), b = BM.beat;
    const cam = { x: 0, y: 0, z: 1.03 + 0.06 * u, r: 0 };
    b2Room(ctx, t, { x: 60, y: 0, z: 1, r: 0 }, { key: 'p3', night: 0, fire: 0.1, winX: 980, winY: 380, blur: 3.5 });
    // V3: he looks up from the bag to her (0-0.8), draws breath as if to speak, hesitates, and does not (0.9-1.5); his
    // gaze drops; then a SLOW shake of the head, eyes still down (1.6-3.3), shoulders sinking; she reads it before he
    // finishes: her brows lift at the hesitation, her eyes widen at the first turn of his head, then fall, and her
    // hand comes to her mouth, fingers together; tears.
    const tb = (t - t0) / b, up = smooth(span(tb, 0.2, 0.8)), hes = smooth(span(tb, 0.9, 1.15)) * (1 - smooth(span(tb, 1.4, 1.6))), down = smooth(span(tb, 1.3, 1.7));
    const shake = Math.sin(clamp((tb - 1.6) / 1.7) * Math.PI * 2) * smooth(span(tb, 1.6, 1.9)) * (1 - smooth(span(tb, 3.0, 3.3)));
    const read = smooth(span(tb, 1.05, 1.35)), widen = smooth(span(tb, 1.6, 1.8)) * (1 - smooth(span(tb, 2.1, 2.5))), fall = smooth(span(tb, 2.0, 3.2)), mouthH = smooth(span(tb, 2.3, 2.9)), away = smooth(span(tb, 3.3, 3.95));
    const Ltw = Object.assign({}, BD2_LT.ash, { x: 0.6, key: '#d4d8e2', k: 0.75 });
    layer(ctx, cam, 1, () => {
        // physician (left), bag on his arm
        const dx = 330 - 60 * away, dy = 700, ds = 0.62;
        const ed = ttMix(TT_EX.grave, TT_EX.grief, 0.2 + 0.25 * down); ed.yaw = lerp(0.3, -0.2, away) + 0.14 * shake; ed.lookX = lerp(lerp(0.1, 0.5, up), -0.4, away) + 0.05 * shake; ed.lookY = lerp(lerp(0.5, 0.05, up), 0.55, down); ed.pitch = lerp(lerp(0.14, 0.02, up), 0.13, down);
        ed.jaw = 0.07 * hes; ed.breath = 0.5 * hes - 0.3 * down; ed.shoulders = 0.2 * hes - 0.15 * down; ed.browIn = (ed.browIn || 0) + 0.4 * down; ed.browUp = (ed.browUp || 0) + 0.25 * down; ed.blink = (tb > 2.6 && tb < 2.85) ? Math.sin((tb - 2.6) / 0.25 * Math.PI) : undefined;
        ttFace(ctx, dx, dy, ds, DOC, ed, Ltw, t);
        ctx.fillStyle = lg(ctx, dx - 40, 0, dx + 240, 0, [[0, '#2a1a10'], [0.5, '#5a3a22'], [1, '#2a1a10']]); ctx.beginPath(); ctx.roundRect(dx + 20, dy + 560, 260, 180, 24); ctx.fill(); ctx.strokeStyle = '#140a04'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(dx + 150, dy + 560, 70, Math.PI, 0); ctx.stroke();
        const close = smooth(span(t, t0, t0 + 0.8 * b)); if (close < 1) { bdBowl(ctx, dx + 150, dy + 560 - 20 * (1 - close), 0.45); bdLancet(ctx, dx + 120, dy + 550, 0.7, -0.2); }
        b1Arm2(ctx, dx + 170, dy + 300 * ds + 20, dx + 160, dy + 540, ds, 1, DOC, Ltw, { bend: -1, curl: 0.8, spread: 0, l1: 300, l2: 280 });
        // Agnese (right), her face falling
        const ax = 760, ay = 680, as = 0.66;
        const ea = ttMix(TT_EX.hope, TT_EX.grief, fall); ea.yaw = -0.3; ea.lookX = lerp(-0.55, -0.2, fall); ea.lookY = lerp(-0.1, 0.45, fall); ea.pitch = 0.12 * fall; ea.tear = 0.6 * fall; ea.stream = 0.5 * clamp(fall * 1.5 - 0.5);
        ea.browUp = (ea.browUp || 0) + 0.45 * read + 0.3 * widen; ea.wide = 0.6 * widen; ea.jaw = 0.06 * read * (1 - fall) + 0.04 * widen; ea.breath = 0.5 * widen;
        ttFace(ctx, ax, ay, as, AGNESE, ea, Ltw, t);
        // her right hand (screen left) leaves the other and rises to her mouth, fingers together
        b1Arm2(ctx, ax - 150, ay + 300 * as, lerp(ax - 20, ax - 30, mouthH), lerp(ay + 600 - 60 * fall, ay + 120, mouthH), as, -1, AGNESE, Ltw, { bend: 1, curl: lerp(0.75, 0.25, mouthH), spread: 0, l1: 280, l2: 260, wrist: lerp(0, -0.35, mouthH) });
        b1Arm2(ctx, ax + 150, ay + 300 * as, ax + 20, ay + 600 - 60 * fall, as, 1, AGNESE, Ltw, { bend: -1, curl: 0.75, spread: 0, l1: 280, l2: 260 });
    });
    bd2Light(ctx, '#3a3a4a', [{ x: 980, y: 480, r: 1000, c: '#dce4f0', k: 0.85, bloom: 80 }, { x: 420, y: 640, r: 520, c: '#e8e0d4', k: 0.55 }, { x: 200, y: 1300, r: 800, c: '#8a8aa0', k: 0.3 }]);
}, { post: { grade: 'rgba(40,50,70,0.22)', vig: 1.1 }, name: 'P3 the physician shakes his head' });

// ---------------------------------------------------------------- P4 · THE VIGIL (51.940 – 53.284)
// Night again. Bianca has fallen asleep sitting on the floor, her head on the blanket, the doll in her arms; Agnese
// stands at the window, a dark shape against the moon, her hand on the frame. The candle gutters and almost dies -
// the film freezes on it (53.284).
shot(BAR_T(29), BM.freezes[1].t0, (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(29);
    const cam = { x: 30 - 60 * u, y: 0, z: 1.04 + 0.08 * easeInOut(u, 2), r: 0 };
    b2Room(ctx, t, cam, { key: 'p4', winX: 760, winY: 360, blur: 2, winView: (c, x, y, w, h) => { glow(c, x + w * 0.5, y + h * 0.35, 120, '#c8d4ff', 0.8); c.fillStyle = '#e8eaf4'; ellipse(c, x + w * 0.5, y + h * 0.35, 24, 24); c.fill(); } });
    const gut = smooth(span(t, t0 + 0.4, t0 + 1.3));
    layer(ctx, cam, 1, () => {
        // Agnese at the window, back to us, a silhouette rimmed by moonlight
        bd2Silhouette(ctx, 'p4ag', '#0c0e18', 'rgba(170,190,255,0.85)', -3, { glow: 'rgba(120,150,230,0.5)' }, c => { ttFigure(c, 740, 1260, 0.82, AGNESE, ttIdlePose(t, { dir: 1, turn: -0.85, seed: 9, ex: TT_EX.grief, handN: [95, 20], handF: [60, 300], over: { lean: 0.06 } }), BD2_LT.moon, t); });
        // the bed (left), Piero a dark shape under the blanket, Bianca asleep against it
        ctx.fillStyle = '#2a1a0e'; ctx.fillRect(-100, 1180, 640, 60);
        const ex = Object.assign({}, b1FeverEx(1, t, 3)); ex.roll = -1.2; ex.openL = 0; ex.openR = 0.1; ex.blink = 1;
        b2Patient(ctx, 230, 1020, 0.5, ex, B2_LT, t, { bubo: 0.6, breathHz: 1.2 });
        // V3: Bianca asleep sitting against the bed: her body leans on it, her head rests on her arm on the blanket and
        // her hand lies on her father's blanket near his; the doll is tucked under her other arm; slow sleeping breath
        const br = Math.sin(TAU * 0.28 * t);
        const eb = Object.assign({}, TT_EX.neutral, { blink: 1, still: true, roll: 0.42, pitch: 0.12, jaw: 0.05, yaw: 0.25, breath: 0.25 * br, shoulders: 0.06 * br });
        b1Arm2(ctx, 290, 1335, 370, 1065, 0.46, -1, BIANCA, B2_LT, { bend: 1, curl: 0.35, spread: 0.06, l1: 260, l2: 250, wrist: 0.3 });   // the arm up on the blanket
        ttFace(ctx, 440, 1170 + 3 * br, 0.46, BIANCA, eb, B2_LT, t);
        b2Doll(ctx, 520, 1430, 0.9, 0.5);
        b1Arm2(ctx, 560, 1385, 515, 1455, 0.46, 1, BIANCA, B2_LT, { bend: -1, curl: 0.7, spread: 0.02, l1: 240, l2: 230 });
        const cf = b2Candle(ctx, 620, 1330, 0.8, t, gut); TORCH_O3[0] = cf[0]; TORCH_O3[1] = cf[1];
        ttSmoke(ctx, t, cf[0], cf[1] - 20, '#a09a90', 0.25 * gut, 5, 5, 160, 0.4);
    });
    const cf = bd2Scr(cam, 1, TORCH_O3[0], TORCH_O3[1]);
    bd2Light(ctx, '#1a1e34', [{ x: cf[0], y: cf[1], r: 900 * (1 - 0.45 * gut), c: '#ffbe78', k: (1.2 - 0.6 * gut) * bd2Flick(t, 7, 1 + 3 * gut), bloom: 90 }, { x: bd2Scr(cam, 0.7, 760, 460)[0], y: 460, r: 900, c: '#7a8ad8', k: 0.6 }]);
}, { post: { grade: 'rgba(20,30,80,0.3)', vig: 1.15 }, name: 'P4 vigil, the candle gutters -> freeze' });
BD2_COVER = Math.max(BD2_COVER, BAR_T(30));
