// ============================================================================
// TETANUS — THE DEADLY SMILE · shots 10–19 (supper and lockjaw, Lena, the street, the cup, the doctor, the first
// spasms, the insert montage before the freeze). Helpers from tt_shots_a.js: E_, ANNA, LENA, DOC, LT_*, KICKS, SIGS,
// CLICKS, TINKS, PINGS, since, pls, fig, hookFace, nightECU.
// ============================================================================
'use strict';
const LT_HOME = { x: 0.15, key: '#ffc27a', amb: '#1c1418', rim: '#ffd8a0', rimK: 0.6, k: 1 };
const LT_ROOM = { x: -0.55, key: '#ffc27a', amb: '#141830', rim: '#a9bcff', rimK: 0.85, k: 1 };
// the click roll ("chatter") times; teeth chatter = a fast small jaw oscillation while a roll sounds
const CHAT = [24.375, 33.088, 35.735, 43.787, 50.846, 56.14];
function chatterK(t, len = 0.32) { for (const c of CHAT) if (t >= c - 0.02 && t < c + len) return Math.sin(clamp((t - c) / len) * Math.PI); return 0; }
// the home, softened behind the actors (depth of field)
function homeBG(ctx, t, cam, key, k = 5, o = {}) { soft(ctx, key, k, c => ttHomeW(c, t, cam, Object.assign({ fire: 0.8, dusk: 1 }, o))); }
function roomBG(ctx, t, cam, key, k = 5, o = {}) { soft(ctx, key, k, c => ttRoomW(c, t, cam, Object.assign({ candle: 1, op: 0.4 }, o))); }
// a clothed hand: ttHand, then the sleeve over the forearm (cuff at the wrist) in the hand's own frame
function armHand(ctx, x, y, s, rot, side, S, Lt, o, sleeve, cuff) { ttHand(ctx, x, y, s, rot, side, S, Lt, o); if (!sleeve) return;
    const L = (o.armLen ?? 420) * s; ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = lg(ctx, -60 * s, 0, 60 * s, 0, [[0, ttD(sleeve, 0.5)], [0.55, sleeve], [1, ttD(sleeve, 0.6)]]); tube(ctx, 0, 112 * s, 0, L + 40 * s, 56 * s, 66 * s, 6); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3 * s; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-40 * s, 112 * s + k * L * 0.22); ctx.quadraticCurveTo(0, 130 * s + k * L * 0.22, 44 * s, 104 * s + k * L * 0.22); ctx.stroke(); }
    if (cuff) { ctx.fillStyle = cuff; ctx.beginPath(); ctx.roundRect(-58 * s, 100 * s, 116 * s, 30 * s, 6 * s); ctx.fill(); }
    ctx.restore(); }
const SL_EMIL = '#d6c8ac', SL_NIGHT = '#c9c1b0', SL_ANNA = '#3e4a5e', SL_DOC = '#1c1a1c', SL_LENA = '#8a3a32';
// a piece of bread crust held in a hand (drawn in the hand's frame before ttHand so the fingers wrap over it)
function b_crust(ctx, x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, 0, -50, 0, 40, [[0, '#d8a050'], [0.6, '#a86a2a'], [1, '#5a3412']]); ctx.beginPath(); ctx.moveTo(-70, 10); ctx.quadraticCurveTo(-60, -50, 10, -56); ctx.quadraticCurveTo(70, -50, 76, 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f0dcb0'; ctx.beginPath(); ctx.moveTo(-64, 8); ctx.quadraticCurveTo(0, -20, 70, 6); ctx.lineTo(70, 16); ctx.lineTo(-64, 18); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,30,10,0.6)'; ctx.lineWidth = 3; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(k * 26 - 8, -46); ctx.lineTo(k * 26 + 8, -30); ctx.stroke(); } ctx.restore(); }
// a tin cup (enamelled, chipped rim), origin at the base centre; tilt rotates it
function b_cup(ctx, x, y, s, rot, water = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -50, 0, 50, 0, [[0, '#4a5a68'], [0.35, '#b8c4cc'], [0.6, '#7a8a96'], [1, '#2a343c']]); ctx.beginPath(); ctx.moveTo(-46, -120); ctx.lineTo(46, -120); ctx.lineTo(40, 0); ctx.lineTo(-40, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#141a20'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#6a7a86'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(52, -64, 28, -1.3, 1.3); ctx.stroke();
    ctx.fillStyle = '#d8e0e4'; ellipse(ctx, 0, -120, 46, 10); ctx.fill(); if (water > 0) { ctx.fillStyle = `rgba(90,120,150,${0.8 * water})`; ellipse(ctx, 0, -116, 40, 7); ctx.fill(); }
    ctx.fillStyle = '#1a2026'; for (const [cx, cy] of [[-30, -100], [20, -40], [-10, -20]]) { ellipse(ctx, cx, cy, 6, 4); ctx.fill(); }
    ctx.restore(); }

// ---------------------------------------------------------------- 10 · SUPPER: HE CANNOT BITE THE BREAD (21.176 – 22.941)
shot(21.176, 22.941, (ctx, lt, t, dur) => {
    const cam = { x: lt * 10, y: -60, z: 1.22, r: 0 };
    homeBG(ctx, t, cam, 'sup', 4);
    ctx.fillStyle = 'rgba(10,6,10,0.18)'; ctx.fillRect(0, 0, W, H);
    // Anna (right), eating; her spoon taps the bowl on the tinks; she looks up at him at 21.95
    const look = smooth(span(t, 21.9, 22.2)), tink = pls(TINKS, t, 0.08);
    const exA = ttMix(ttMix(TT_EX.neutral, { lookY: 0.5, lookX: -0.1 }, 1), ttMix(TT_EX.fear, { lookX: -0.45, lookY: 0.05 }, 0.55), look); exA.yaw = -0.3; exA.pitch = 0.08 * (1 - look);
    ttFace(ctx, 800, 820 + 10 * (1 - look), 0.92, ANNA, exA, LT_HOME, t);
    // Emil (left, 3/4 toward the right): the crust at his lips, he presses, the jaw will not open
    const u = lt / dur, tryK = smooth(span(u, 0.1, 0.45)) * (1 - 0.5 * smooth(span(u, 0.75, 1)));
    const exE = ttMix(TT_EX.stiff, ttLockjaw(clamp(u * 1.2), t), 0.6); exE.yaw = 0.28; exE.lookX = 0.1; exE.lookY = 0.3 - 0.3 * look; exE.sweat = 0.5;
    ttFace(ctx, 330, 800, 1.0, E_, exE, LT_HOME, t);
    const hx = 470 - 30 * tryK, hy = 1070 - 70 * tryK + Math.sin(t * 31) * 2 * tryK;
    b_crust(ctx, hx - 30, hy - 120, 0.9, -0.5); armHand(ctx, hx, hy, 1.15, -0.55, 1, E_.skin, LT_HOME, { curl: 0.55, spread: 0, armLen: 520 }, SL_EMIL);
    // the table across the bottom: loaf, bowls, jug, candle
    ttTable(ctx, t, 540, 1330, 1250, { candle: 1 });
    // Anna's hand with the spoon on the bowl at the right
    ctx.save(); ctx.translate(880, 1270 - 14 * tink); ctx.rotate(0.4); ctx.strokeStyle = '#b8b0a0'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, -20); ctx.stroke(); ctx.restore();
    armHand(ctx, 900, 1290 - 14 * tink, 0.85, 0.9, -1, ANNA.skin, LT_HOME, { curl: 0.7, spread: 0, armLen: 300 }, SL_ANNA, null);
    glow(ctx, 550, 1180, 260, '#ffb060', 0.12 * tink);
}, { post: { grade: 'rgba(110,60,30,0.16)' }, name: 'supper' });

// ---------------------------------------------------------------- 11 · ECU LOCKJAW (22.941 – 24.706)
// he tries to open his mouth: intention, effort, a few millimetres of quiver, failure, panic; teeth chatter on 24.375
shot(22.941, 24.706, (ctx, lt, t, dur) => {
    const cam = { x: -140, y: -40, z: 1.6, r: 0 };
    homeBG(ctx, t, cam, 'lj', 8);
    ctx.fillStyle = 'rgba(10,6,10,0.3)'; ctx.fillRect(0, 0, W, H);
    glow(ctx, 900, 1300, 360, '#ffb060', 0.3);
    const u = clamp(lt / (dur - 0.15)), ch = chatterK(t);
    const ex = ttLockjaw(u, t); ex.yaw = 0.18; ex.jaw = (ex.jaw || 0) + ch * 0.25 * (0.5 + 0.5 * Math.sin(t * 95)); ex.spasm = 0.1 + 0.3 * ch; ex.tear = 0.2 + 0.3 * u;
    const hs = shake(t, 2 + 5 * ch, 7, 20);
    ctx.save(); ctx.translate(hs.x, hs.y); ttFace(ctx, 520, 860, 2.0 + 0.08 * u, E_, ex, LT_HOME, t); ctx.restore();
    // his own fingers at the jaw hinge, pressing, trying to pry it open
    const pr = smooth(span(u, 0.25, 0.5)) * (1 - smooth(span(u, 0.85, 1)));
    if (pr > 0.01) armHand(ctx, 880 - 40 * pr, 1260 - 120 * pr, 1.5, -0.35, -1, E_.skin, LT_HOME, { curl: 0.3, spread: 0.05, armLen: 600 }, SL_EMIL);
}, { post: { grade: 'rgba(110,50,30,0.18)' }, name: 'lockjaw ECU' });

// ---------------------------------------------------------------- 12 · LENA SMILES AT HIM; HER SMILE FADES (24.706 – 26.471)
shot(24.706, 26.471, (ctx, lt, t, dur) => {
    const cam = { x: 200 - lt * 14, y: -40, z: 1.5, r: 0 };
    homeBG(ctx, t, cam, 'lena', 7);
    ctx.fillStyle = 'rgba(10,6,10,0.2)'; ctx.fillRect(0, 0, W, H);
    const fade = smooth(span(lt, 0.55, 1.55));
    const ex = ttMix(ttMix(TT_EX.laugh, TT_EX.content, 0.3), ttMix(TT_EX.fear, { smile: 0.15, lookY: 0.1 }, 0.7), fade);
    ex.lookX = -0.2; ex.lookY = 0.12; ex.yaw = -0.2; ex.pitch = -0.06 * (1 - fade) + 0.06 * fade; ex.blink = t > 25.6 && t < 25.68 ? 1 : 0;
    ttFace(ctx, 560, 860 + 8 * fade, 1.55, LENA, ex, LT_HOME, t);
    // foreground: the table edge, the loaf, her father's bread (soft), the candle bokeh
    soft(ctx, 'lenafg', 9, c => { ttTable(c, t, 300, 1640, 1100, { candle: 1 }); });
}, { post: { grade: 'rgba(110,60,30,0.14)' }, name: 'Lena fades' });

// ---------------------------------------------------------------- 13 · OTS FROM BEHIND LENA (26.471 – 28.235)
// his strained grin, frightened eyes; Anna's hand reaches in on the fill (27.794), then she stands
function b_lenaBack(ctx, x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const hc = LENA.hairCol;
    ctx.fillStyle = lg(ctx, -200, 0, 200, 0, [[0, '#4a1a16'], [0.5, '#8a3a32'], [1, '#3a1410']]); ctx.beginPath(); ctx.moveTo(-260, 900); ctx.quadraticCurveTo(-240, 300, -110, 250); ctx.lineTo(110, 250); ctx.quadraticCurveTo(240, 300, 260, 900); ctx.closePath(); ctx.fill();
    ctx.fillStyle = ttD(LENA.skin.base, 0.35); ctx.fillRect(-44, 160, 88, 110);
    ctx.fillStyle = lg(ctx, -160, -160, 160, 160, [[0, ttLt(hc, 0.25)], [0.5, hc], [1, ttD(hc, 0.5)]]); ellipse(ctx, 0, 0, 150, 175); ctx.fill();
    ctx.strokeStyle = ttD(hc, 0.35); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -175); ctx.lineTo(0, 170); ctx.stroke(); for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(0, -170); ctx.quadraticCurveTo(k * 30, -40, k * 34, 150); ctx.stroke(); }
    for (const sd of [-1, 1]) { for (let k = 0; k < 7; k++) { ctx.fillStyle = k % 2 ? ttD(hc, 0.2) : hc; ellipse(ctx, sd * (70 + k * 6) + Math.sin(t * 2 + sd) * k, 150 + k * 46, 30 - k * 1.5, 30); ctx.fill(); } ctx.fillStyle = '#8a3a32'; ctx.fillRect(sd * 112 - 14, 470, 28, 18); }
    ctx.restore(); }
shot(26.471, 28.235, (ctx, lt, t, dur) => {
    const cam = { x: -80, y: -60, z: 1.35, r: 0 };
    homeBG(ctx, t, cam, 'ots', 6);
    ctx.fillStyle = 'rgba(10,6,10,0.2)'; ctx.fillRect(0, 0, W, H);
    const reach = smooth(span(t, 27.72, 27.95)), stand = smooth(span(t, 27.95, 28.235));
    // Anna rises at the right edge (her body enters as she stands)
    if (stand > 0) { ctx.save(); ctx.translate(0, 300 * (1 - stand)); const exA = ttMix(TT_EX.fear, { lookX: -0.5 }, 1); exA.yaw = -0.4; ttFace(ctx, 980, 560, 1.0, ANNA, exA, LT_HOME, t); ctx.restore(); }
    const ex = ttRisusOnset(0.45 + 0.3 * clamp(lt / dur), t); ex.lookX = 0.25; ex.lookY = 0.15; ex.yaw = 0.12; ex.tear = 0.35; ex.wide = clamp((ex.wide || 0) + 0.3);
    ex.spasm = 0.15 + 0.4 * pls([27.794], t, 0.2);
    ttFace(ctx, 470, 820, 1.15, E_, ex, LT_HOME, t);
    ttTable(ctx, t, 520, 1350, 1250, { candle: 1 });
    // Anna's hand on his forearm on the fill
    if (reach > 0) armHand(ctx, lerp(1200, 720, easeOut(reach, 2)), lerp(1300, 1220, reach), 1.0, -1.35, -1, ANNA.skin, LT_HOME, { curl: 0.35, spread: 0.05, armLen: 700 }, SL_ANNA, null);
    // Lena's back and braids in the foreground (out of focus)
    soft(ctx, 'otsfg', 8, c => b_lenaBack(c, 150, 1250, 1.45, t));
}, { post: { grade: 'rgba(110,60,30,0.14)' }, name: 'OTS Lena' });

// ---------------------------------------------------------------- 14 · THE STREET: ANNA RUNS FOR THE DOCTOR (28.235 – 30.000)
// dusk; tracking with her; villagers turn as she passes; a cart; the lamp is lit; her steps land on the kicks
const B_VILL = [
    { P: Object.assign({}, TT_PERS.old, { seed: 71 }), x: 980, s: 0.86, dir: -1, turn: 0.5, Lt: 1 },
    { P: Object.assign({}, TT_PERS.anna, { name: 'neighbour', hair: 'bun', hairCol: '#2a1e16', age: 0.55, seed: 81, colors: { dress: '#4a3a2a', apron: '#c8bca4', shawl: '#2e3a4a' } }), x: 1420, s: 0.84, dir: -1, turn: 0.45 },
    { P: Object.assign({}, TT_PERS.smith, { name: 'carter', seed: 91, hairCol: '#5a3a20', stubble: 0.9, soot: 0, colors: { shirt: '#8a8468', apron: '#3a2a1a', scarf: '#2a4a5a', trousers: '#3a3430' } }), x: 1820, s: 0.9, dir: -1, turn: 0.4 },
];
shot(28.235, 30.0, (ctx, lt, t, dur) => {
    const ax = 300 + ttWalkDist(lt, { cad: 1.7, step: 290 }), cam = { x: ax - 520, y: 40, z: 1.0, r: 0 };
    ttStreetW(ctx, t, cam, { time: 'dusk', lamp: 1 });
    layer(ctx, cam, 1.0, () => {
        // villagers: each one turns toward her as she passes (look and body), then follows her with the eyes
        for (const v of B_VILL) { const pass = smooth(span(ax, v.x - 420, v.x - 120)); const ex = ttMix(TT_EX.neutral, TT_EX.fear, 0.4 * pass); ex.lookX = lerp(0.3, -0.5, pass);
            fig(ctx, v.x, 1740, v.s, v.P, ttIdlePose(t + v.x, { dir: v.dir, turn: lerp(0.15, 0.55, pass), ex, handN: [40, 300 - 60 * pass], handF: [-30, 300], seed: v.x }), LT_DUSK, t); }
        const pose = ttWalkPose(lt, { cad: 1.7, step: 290, ex: ttMix(TT_EX.fear, { open: 1.2, lookX: 0.4 }, 1), turn: 0.45, armK: 1.5, lean: 0.12 });
        fig(ctx, ax, 1760, 0.95, ANNA, pose, LT_DUSK, t);
    });
    // a foreground post sliding past (parallax), the lamp-lighter's ladder
    layer(ctx, cam, 1.6, () => { for (const px of [700, 1700]) ttBeam(ctx, px, -400, 70, 2600, '#2a1a10', 0.4, px, true); });
}, { post: { grade: 'rgba(120,60,80,0.14)' }, name: 'street run' });

// ---------------------------------------------------------------- 15 · THE TREMBLING HAND AND THE CUP (30.000 – 31.323)
shot(30.0, 31.323, (ctx, lt, t, dur) => {
    const cam = { x: 100, y: -120, z: 1.7, r: 0 };
    roomBG(ctx, t, cam, 'cupbg', 7);
    ctx.fillStyle = 'rgba(6,8,20,0.3)'; ctx.fillRect(0, 0, W, H);
    // the lower half of his face at the top of the frame: the clenched grin the cup cannot pass
    const g = smooth(span(t, 31.084, 31.3)), ex = ttParoxysm(t, TT_EX.trapped); ex.yaw = 0.1; ex.wide = clamp(ex.wide + 0.4 * g);
    ttFace(ctx, 520, 260, 2.5, E_, ex, LT_ROOM, t, { night: true });
    // the hand rises with the cup, the tremor grows; at the gasp the fingers lock
    const u = clamp(lt / dur), tr = 3 + 14 * u + 10 * g, rise = easeInOut(clamp(u * 1.15), 2);
    const hx = 560 + Math.sin(t * 37) * tr + Math.sin(t * 61) * tr * 0.5, hy = lerp(1650, 1060, rise) + Math.sin(t * 43) * tr;
    b_cup(ctx, hx + 20, hy - 70, 1.25, -0.08 + 0.12 * g + Math.sin(t * 29) * 0.02 * (1 + u));
    // water slops over the rim (droplets) as the tremor grows
    if (u > 0.4) { const r = rngFrom(Math.floor(t * 20)); ctx.fillStyle = 'rgba(170,200,230,0.7)'; for (let k = 0; k < 4; k++) { ellipse(ctx, hx - 40 + r() * 120, hy - 230 + r() * 60 + (t * 600 % 80), 4, 6); ctx.fill(); } }
    armHand(ctx, hx, hy, 1.6, 0.05, 1, E_.skin, LT_ROOM, { curl: 0.62 + 0.2 * g, spread: 0, armLen: 700 }, SL_NIGHT);
}, { post: { grade: 'rgba(30,40,110,0.2)' }, name: 'cup lift' });

// ---------------------------------------------------------------- 16 · THE CUP HITS THE FLOOR (31.323 – 33.088)
// on the sig hit: the cup strikes the boards, water sprays, two bounces on 16ths, it rolls; his bare foot behind
// (hanging from the bed) jerks rigid, toes pointed
const CUP_T = 31.3235;
shot(31.323, 33.088, (ctx, lt, t, dur) => {
    const cam = { x: 80, y: 820, z: 1.7, r: 0 }, d = t - CUP_T, hit = d >= 0 ? Math.exp(-d / 0.1) : 0;
    roomBG(ctx, t, cam, 'floorbg', 7);
    ctx.fillStyle = 'rgba(6,8,20,0.35)'; ctx.fillRect(0, 0, W, H);
    const fy = 1220, sh = shake(t, 18 * hit, 4);
    ctx.save(); ctx.translate(sh.x, sh.y);
    // the boards: worn planks receding, a rag rug edge, the candle light pooling
    ctx.fillStyle = lg(ctx, 0, fy - 80, 0, H, [[0, '#2a1c12'], [0.4, '#3a281a'], [1, '#120c08']]); ctx.fillRect(0, fy - 80, W, H);
    ctx.strokeStyle = 'rgba(10,6,4,0.7)'; ctx.lineWidth = 3; for (let k = -6; k < 12; k++) { ctx.beginPath(); ctx.moveTo(540 + k * 40, fy - 80); ctx.lineTo(540 + k * 220, H); ctx.stroke(); }
    for (let k = 0; k < 5; k++) { const yy = fy - 60 + k * k * 40; ctx.strokeStyle = 'rgba(10,6,4,0.45)'; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); }
    ttPool(ctx, 300, fy + 200, 520, 160, '#ffb060', 0.22);
    // the bed seen from the floor: a turned wooden leg, the side rail, the patchwork quilt hanging over it, the
    // sheet hem; the dark gap under the bed. His shin comes out from under the quilt.
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(-40, fy - 520, 620, 430);
    ttBeam(ctx, 470, fy - 560, 60, 470, '#3a2210', 0.6, 4, true); ctx.fillStyle = '#2a180c'; for (const yy of [fy - 300, fy - 160]) { ellipse(ctx, 500, yy, 40, 14); ctx.fill(); }
    contactShadow(ctx, 500, fy - 86, 70, 0.6);
    ttBeam(ctx, -60, fy - 640, 640, 90, '#4a2c16', 0.6, 7);
    const qc = ['#7a2a22', '#3a5a3a', '#b8a070', '#2a3a5a', '#8a5a2a', '#5a2a3a'];
    for (let k = 0; k < 6; k++) { const x0 = -60 + k * 100; ctx.fillStyle = lg(ctx, 0, fy - 1000, 0, fy - 560, [[0, ttLt(qc[k], 0.15)], [1, ttD(qc[k], 0.45)]]); ctx.beginPath(); ctx.moveTo(x0, fy - 1000); ctx.lineTo(x0 + 100, fy - 1000); ctx.lineTo(x0 + 100, fy - 600 + (k % 2) * 16); ctx.quadraticCurveTo(x0 + 50, fy - 570 + Math.sin(t * 1.3 + k) * 4, x0, fy - 600 + ((k + 1) % 2) * 16); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(240,230,200,0.35)'; ctx.setLineDash([8, 7]); ctx.lineWidth = 2; ctx.strokeRect(x0 + 6, fy - 990, 88, 360); ctx.setLineDash([]); }
    ctx.fillStyle = 'rgba(169,188,255,0.12)'; ctx.fillRect(-60, fy - 1000, 600, 30);
    const jerk = d >= 0 ? clamp(1 - Math.exp(-d / 0.05)) * (0.8 + 0.2 * Math.exp(-d / 0.6)) : 0, S = E_.skin;
    ctx.save(); ctx.translate(330, fy - 640); ctx.rotate(-0.1 - 0.35 * jerk + Math.sin(t * 40) * 0.01 * jerk);
    ctx.fillStyle = ttLimbG(ctx, 0, 0, 0, 380, 44, S.base, 0.1, -0.5); tube(ctx, 0, 0, 0, 380, 48, 36, 4); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.translate(0, 380); ctx.rotate(-0.5 * jerk + 0.15);
    ctx.fillStyle = lg(ctx, -40, 0, 140, 0, [[0, S.dark], [0.4, S.base], [1, S.light]]); ctx.beginPath(); ctx.moveTo(-34, -20); ctx.quadraticCurveTo(-46, 40, -20, 60); ctx.quadraticCurveTo(80, 70, 150, 60 - 40 * jerk); ctx.quadraticCurveTo(170, 40 - 40 * jerk, 140, 20 - 30 * jerk); ctx.quadraticCurveTo(60, 10, 30, -24); ctx.closePath(); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(120 + k * 8, 30 + k * 8 - 36 * jerk); ctx.lineTo(150 + k * 4, 34 + k * 8 - 40 * jerk); ctx.stroke(); }
    ctx.restore();
    // the cup: falls in from above (before the hit), strikes, bounces on the 16ths, rolls and stops
    const s16 = 60 / 136 / 4, bounces = [[0, 120], [2 * s16, 60], [3 * s16, 20]];
    let cy = fy + 230, cx = 660, rot = 0;
    if (d < 0) { const q = clamp(1 + d / 0.25); cy = lerp(-200, fy + 230, q * q); rot = -0.6 + 0.6 * q; cx = 600 + 40 * q; }
    else { cx = 640 + Math.min(d, 1.2) * 180 - Math.max(0, d - 1.2) * 0; rot = 1.57 * smooth(clamp(d / 0.25)) + d * 2.2 * (1 - smooth(clamp((d - 0.9) / 0.5)));
        for (const [b0, h] of bounces) { const T = (bounces[bounces.indexOf([b0, h]) + 1] || [b0 + s16 * 2])[0] - b0; if (d >= b0 && d < b0 + 2 * s16) { const q = (d - b0) / (2 * s16); cy -= Math.sin(q * Math.PI) * h; } } }
    contactShadow(ctx, cx, fy + 240, 120, 0.5);
    b_cup(ctx, cx, cy, 1.5, rot, d < 0 ? 1 : 0);
    // the splash: a crown of drops on the hit, a spreading puddle
    if (d >= 0) { ctx.fillStyle = `rgba(140,170,200,${0.45 * clamp(1 - d / 1.6) + 0.15})`; ellipse(ctx, 640 + 40 * d, fy + 180, 60 + 160 * clamp(d / 0.8), 14 + 30 * clamp(d / 0.8)); ctx.fill();
        const r = rngFrom(9); for (let k = 0; k < 34; k++) { const a = -Math.PI * (0.1 + 0.8 * r()), sp = 300 + r() * 700, dx = Math.cos(a) * sp * d, dy = Math.sin(a) * sp * d + 1800 * d * d; if (dy > 40 || d > 0.7) continue; ctx.fillStyle = `rgba(190,220,250,${0.8 * (1 - d / 0.7)})`; ellipse(ctx, 640 + dx, fy + 150 + dy, 4 + r() * 5, 6 + r() * 6, a); ctx.fill(); } }
    ctx.restore();
    flash(ctx, 0.22 * hit, '220,235,255');
}, { post: { grade: 'rgba(30,40,110,0.2)' }, name: 'cup drop' });

// ---------------------------------------------------------------- 17 · THE DOCTOR EXAMINES THE JAW (33.088 – 34.853)
shot(33.088, 34.853, (ctx, lt, t, dur) => {
    const cam = { x: 60 + lt * 8, y: -100, z: 1.25, r: 0 };
    roomBG(ctx, t, cam, 'docbg', 5);
    ctx.fillStyle = 'rgba(6,8,20,0.2)'; ctx.fillRect(0, 0, W, H);
    // Anna in the back, soft, hands at her mouth
    soft(ctx, 'docanna', 5, c => { const exA = ttMix(TT_EX.fear, { lookX: 0.2 }, 1); exA.yaw = 0.2; ttFace(c, 560, 640, 0.55, ANNA, exA, LT_ROOM, t); armHand(c, 560, 830, 0.55, 0.1, 1, ANNA.skin, LT_ROOM, { curl: 0.4, spread: 0, armLen: 300 }, SL_ANNA, null); });
    ctx.fillStyle = 'rgba(6,8,20,0.25)'; ctx.fillRect(0, 0, W, H);
    // Emil sitting up against the pillow (left); the teeth chatter on the roll; his eyes on the doctor
    const ch = chatterK(t, 0.36), press = smooth(span(lt, 0.35, 0.8));
    const ex = ttParoxysm(t, TT_EX.trapped); ex.yaw = 0.3; ex.lookX = 0.45; ex.jaw = (ex.jaw || 0) + ch * 0.2 * (0.5 + 0.5 * Math.sin(t * 95)); ex.pitch = -0.05 * press;
    ttFace(ctx, 330, 860, 1.12, E_, ex, LT_ROOM, t, { night: true });
    // the doctor (right), leaning in, grave; two fingers press the chin; nothing moves
    const exD = ttMix(TT_EX.grave, { browIn: 0.7, lookX: -0.45, lookY: 0.15 }, 0.8); exD.yaw = -0.35; exD.pitch = 0.08;
    ttFace(ctx, 820, 760, 1.05, DOC, exD, LT_ROOM, t);
    armHand(ctx, lerp(720, 470, easeOut(press, 2)), lerp(1300, 1060, press) + Math.sin(t * 60) * 1.5 * press, 1.0, lerp(-0.9, -1.25, press), -1, DOC.skin, LT_ROOM, { curl: 0.15, spread: 0.02, armLen: 600, wiggle: [0, 0, 0.6, 0.7] }, SL_DOC, '#ece6da');
    // pince-nez glint on the pings
    glow(ctx, 760, 700, 40, '#ffffff', 0.5 * pls(PINGS, t, 0.1));
}, { post: { grade: 'rgba(30,40,110,0.18)' }, name: 'doctor exam' });

// ---------------------------------------------------------------- 18 · THE MAJOR SPASM (34.853 – 36.176)
shot(34.853, 36.176, (ctx, lt, t, dur) => {
    const d = t - 34.853, hit = d >= 0 ? Math.exp(-d / 0.18) : 0, cam = { x: -20 + 16 * lt, y: 430, z: 1.05, r: 0 }, hs = shake(t, 16 * hit, 6, 14);
    ctx.save(); ctx.translate(hs.x, hs.y);
    ttRoomW(ctx, t, cam, { candle: 1, op: 0.5 });
    // Anna and Lena behind the bed (by the door): Lena flinches on the hit and hides behind Anna's skirt
    layer(ctx, cam, 0.92, () => {
        const hide = smooth(span(d, 0.05, 0.4));
        const exL = ttMix(TT_EX.fear, { lookX: -0.4, wide: 1 }, 1); exL.yaw = -0.3;
        fig(ctx, 1000 - 60 * hide, 1540, 0.74, LENA, ttIdlePose(t, { dir: -1, turn: 0.45, ex: exL, handN: [-30 + 40 * hide, 160], handF: [-60, 160], over: { lean: -0.05 - 0.08 * hide } }), LT_ROOM, t);
        const exA = ttMix(TT_EX.fear, { lookX: -0.5, open: 1.25 }, 1); exA.yaw = -0.35;
        fig(ctx, 840, 1520, 0.8, ANNA, ttIdlePose(t, { dir: -1, turn: 0.4, ex: exA, handN: [70 - 40 * hit, 40 - 80 * hit], handF: [-40, 280], over: { lean: -0.06 * hit } }), LT_ROOM, t);
    });
    layer(ctx, cam, 1.0, () => {
        const bed = ttBedW(ctx, t, 20, 1660, 0.95); ttNightstand(ctx, t, -90, 1700, 0.9, {});
        const k = 0.18 + 0.5 * hit + 0.1 * Math.exp(-d / 0.6);
        ttArchBody(ctx, bed, E_, k, ttParoxysm(t, TT_EX.trapped), LT_ROOM, t, { spasm: 1 });
    });
    ctx.restore();
    flash(ctx, 0.2 * hit, '255,230,210');
}, { post: { grade: 'rgba(40,40,110,0.2)' }, name: 'major spasm' });

// ---------------------------------------------------------------- 19 · INSERT MONTAGE, ONE PER BEAT (36.176 – 38.382)
// accelerating into the snare build: Lena's eyes, Anna's knotted hands, the doctor's pocket watch, Emil's fist,
// the candle flame bending, his eyes
const MONT = [36.176, 36.617, 37.059, 37.5, 37.941, 38.162];
function b_watch(ctx, x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = '#a88a40'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -230); ctx.quadraticCurveTo(-120, -500, -300, -560); ctx.stroke();
    ctx.fillStyle = lg(ctx, -200, -200, 200, 200, [[0, '#f2d890'], [0.5, '#a88a40'], [1, '#4a3a14']]); ellipse(ctx, 0, 0, 220, 220); ctx.fill(); ctx.fillStyle = '#5a4a1a'; ctx.fillRect(-26, -260, 52, 40);
    ctx.fillStyle = '#f4ecd8'; ellipse(ctx, 0, 0, 186, 186); ctx.fill(); ctx.fillStyle = '#1a1410'; ctx.font = '600 34px Cinzel'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ['XII', 'III', 'VI', 'IX'].forEach((n, i) => { const a = i * Math.PI / 2 - Math.PI / 2; ctx.fillText(n, Math.cos(a) * 140, Math.sin(a) * 140); });
    for (let k = 0; k < 60; k++) { const a = k / 60 * TAU; ctx.fillRect(Math.cos(a) * 170 - 1.5, Math.sin(a) * 170 - 1.5, k % 5 ? 3 : 6, k % 5 ? 3 : 6); }
    const sec = Math.floor((t - 36) * 2.267) / 60 * TAU;   // the second hand ticks on the beats
    ctx.strokeStyle = '#1a1410'; ctx.lineCap = 'round'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-1.1) * 90, Math.sin(-1.1) * 90); ctx.stroke(); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(0.5) * 130, Math.sin(0.5) * 130); ctx.stroke();
    ctx.strokeStyle = '#9a2a22'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(sec - Math.PI / 2) * 160, Math.sin(sec - Math.PI / 2) * 160); ctx.stroke(); ctx.fillStyle = '#1a1410'; ellipse(ctx, 0, 0, 10, 10); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ellipse(ctx, -60, -70, 90, 50, -0.6); ctx.fill(); ctx.restore(); }
function b_candle(ctx, x, y, s, t, bend) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -40, 0, 40, 0, [[0, '#b8a880'], [0.4, '#fff4dc'], [1, '#a89870']]); ctx.fillRect(-40, -420, 80, 900); ctx.fillStyle = '#f4ecd8'; ellipse(ctx, 0, -420, 40, 10); ctx.fill();
    ctx.fillStyle = 'rgba(255,250,230,0.8)'; ctx.beginPath(); ctx.moveTo(30, -420); ctx.quadraticCurveTo(44, -360, 34, -300); ctx.lineTo(28, -300); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -420); ctx.lineTo(bend * 6, -450); ctx.stroke();
    ctx.save(); ctx.translate(0, -450); ctx.rotate(bend * 0.6); flame(ctx, 0, 0, 30, 130, t, 1, 3); ctx.restore(); glow(ctx, bend * 40, -520, 420, '#ffb060', 0.5); ctx.restore(); }
shot(36.176, 38.382, (ctx, lt, t) => {
    let i = 0; for (let k = 0; k < MONT.length; k++) if (t >= MONT[k] - 1e-6) i = k;
    const li = t - MONT[i], push = 1 + 0.06 * li / 0.44;
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(push, push); ctx.translate(-W / 2, -H / 2);
    if (i === 0) {   // Lena's eyes (ECU), wide, tear-bright, the candle in her irises
        roomBG(ctx, t, { x: 300, y: -100, z: 2 }, 'm0', 9); ctx.fillStyle = 'rgba(6,8,20,0.3)'; ctx.fillRect(0, 0, W, H);
        const ex = ttMix(TT_EX.fear, { tear: 0.9, wide: 1, lookX: -0.3 }, 1); ex.yaw = -0.1; ttFace(ctx, 540, 1100, 4.2, LENA, ex, LT_ROOM, t);
    } else if (i === 1) {   // Anna's hands knotted together at her apron
        ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#2a3450'], [1, '#141a2a']]); ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, '#1c2436'], [0.5, '#3e4a5e'], [1, '#1c2436']]); ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(216,204,178,0.85)'; ctx.fillRect(160, 0, 760, H);
        ctx.strokeStyle = 'rgba(120,110,90,0.5)'; ctx.lineWidth = 4; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(200 + k * 90, 0); ctx.quadraticCurveTo(220 + k * 90, 900, 190 + k * 92, H); ctx.stroke(); }
        const wr = Math.sin(t * 13) * 10;
        armHand(ctx, 430 + wr, 1080, 2.0, 0.9, 1, ANNA.skin, LT_ROOM, { curl: 0.75, spread: 0, armLen: 500 }, SL_ANNA, null); armHand(ctx, 650 - wr, 1000, 2.0, -0.8, -1, ANNA.skin, LT_ROOM, { curl: 0.85, spread: 0, armLen: 500, back: false }, SL_ANNA, null);
    } else if (i === 2) {   // the doctor's pocket watch: the second hand ticks
        ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#1c1a1c'], [1, '#0a080a']]); ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#3a3430'; ctx.fillRect(0, 1300, W, 620);
        armHand(ctx, 600, 1420, 1.8, -0.2, -1, DOC.skin, LT_ROOM, { curl: 0.55, spread: 0, armLen: 600, back: false }, SL_DOC, '#ece6da'); b_watch(ctx, 540, 980, 1.35, t);
    } else if (i === 3) {   // Emil's fist on the sheet: rigid, trembling, the veins up
        ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#d8d0c0'], [1, '#6a6458']]); ctx.fillRect(0, 0, W, H); ctx.strokeStyle = 'rgba(90,84,70,0.5)'; ctx.lineWidth = 5; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(k * 140 - 100, H); ctx.quadraticCurveTo(k * 130, 900, k * 150 + 200, 0); ctx.stroke(); }
        ctx.fillStyle = 'rgba(6,8,20,0.35)'; ctx.fillRect(0, 0, W, H); const tr = 4 * Math.sin(t * 57);
        armHand(ctx, 540 + tr, 900, 2.6, 0.15, 1, E_.skin, LT_ROOM, { curl: 1, spread: 0, armLen: 800 }, null);
        ctx.strokeStyle = col(E_.skin.dark, 0.5); ctx.lineWidth = 6; for (const o_ of [-30, 20]) { ctx.beginPath(); ctx.moveTo(540 + o_ + tr, 1150); ctx.quadraticCurveTo(560 + o_ + tr, 1400, 530 + o_ * 1.5 + tr, 1800); ctx.stroke(); }
    } else if (i === 4) {   // the candle flame bends (a draught: the door opened)
        ctx.fillStyle = '#05060c'; ctx.fillRect(0, 0, W, H); roomBG(ctx, t, { x: -200, y: 0, z: 2.4 }, 'm4', 12); ctx.fillStyle = 'rgba(6,8,20,0.55)'; ctx.fillRect(0, 0, W, H);
        b_candle(ctx, 540, 1300, 1.6, t, smooth(clamp(li / 0.2)) * 0.8);
    } else {   // his eyes, ECU: wide, wet, the brows knotted; the snare build shakes the frame
        roomBG(ctx, t, { x: 0, y: -100, z: 2 }, 'm5', 9); ctx.fillStyle = 'rgba(6,8,20,0.35)'; ctx.fillRect(0, 0, W, H);
        const ex = ttParoxysm(t, TT_EX.trapped); ex.wide = 1; ex.tear = 0.9; ex.lookX = 0.1; const hs = shake(t, 10, 8, 22);
        ctx.save(); ctx.translate(hs.x, hs.y); ttFace(ctx, 540, 1150, 4.6, E_, ex, LT_ROOM, t, { night: true }); ctx.restore();
    }
    ctx.restore();
    flash(ctx, 0.25 * Math.exp(-li / 0.04), '255,240,220');
}, { post: { grade: 'rgba(40,30,90,0.2)' }, name: 'insert montage' });
