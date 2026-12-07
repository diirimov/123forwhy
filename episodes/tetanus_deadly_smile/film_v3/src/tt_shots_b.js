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
    b_crust(ctx, hx - 30, hy - 120, 0.9, -0.5); armIK(ctx, ttShoulder(330, 800, 1.0, E_, 1), hx, hy, 1.15, 1, E_.skin, LT_HOME, { curl: 0.55, spread: 0 }, SL_EMIL, null, -1, 280, 360);
    // the table across the bottom: loaf, bowls, jug, candle
    ttTable(ctx, t, 540, 1330, 1250, { candle: 1 });
    // Anna's hand with the spoon on the bowl at the right
    ctx.save(); ctx.translate(880, 1270 - 14 * tink); ctx.rotate(0.4); ctx.strokeStyle = '#b8b0a0'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, -20); ctx.stroke(); ctx.restore();
    armHand(ctx, 900, 1290 - 14 * tink, 0.85, -2.47, -1, ANNA.skin, LT_HOME, { curl: 0.7, spread: 0, armLen: 330 }, SL_ANNA, null);   // V3: the forearm rests on the tabletop, back to her shoulder (was pointing down through the table)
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
    const ex = ttMix(TT_EX.sweet, ttMix(TT_EX.fear, { smile: 0.15, lookY: 0.1, open: 1.05 }, 0.6), fade);   // V3: a sweet child's smile, not a laugh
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

// ---------------------------------------------------------------- 15 · THE CUP (30.000 – 31.323), V2: two motivated shots
// 15a (30.000 – 30.662) medium: Emil propped against the pillow; Anna sits on the bed edge and steadies the cup towards
// him; his trembling hand closes round it. 15b (30.662 – 31.323) ECU of the hand: the tremor grows, water slops; on
// the 31.084 gasp the hand cramps (the fingers clamp, the wrist snaps), the cup is squeezed out and drops; Anna's
// hand grabs too late.
const CUP_GASP = 31.084;
function b_cupHold(ctx, hx, hy, s, t, o = {}) {   // the trembling hand around the cup (cup first so the fingers wrap over it)
    const tr = o.tr ?? 4, cr = o.cramp ?? 0, slip = o.slip ?? 0;
    const jx = Math.sin(t * 37) * tr + Math.sin(t * 61) * tr * 0.5, jy = Math.sin(t * 43) * tr * 0.7;
    const x = hx + jx, y = hy + jy, rot = (o.rot ?? 0.06) + 0.55 * cr;
    const cup = () => { const cx = x + 30 * s + slip * 90 * s, cy = y - 30 * s + slip * 330 * s;
        b_cup(ctx, cx, cy, 0.95 * s, -0.08 + 0.14 * cr + 1.1 * slip + Math.sin(t * 29) * 0.03 * (tr / 6), 1 - 0.6 * slip); };
    if (slip <= 0) cup();
    armHand(ctx, x, y, s, rot, 1, E_.skin, LT_ROOM, { curl: lerp(0.6, 0.97, cr), spread: 0.02 * (1 - cr), armLen: o.armLen ?? 520, wiggle: [Math.sin(t * 31) * 0.2, Math.sin(t * 27 + 1) * 0.2, Math.sin(t * 35 + 2) * 0.2, 0.2] }, SL_NIGHT);
    if (slip > 0 && slip < 1) cup();
    return { x, y };
}
function b_bedHead(ctx, t, cx, y, s) {   // the bed head and pillow behind a sitting bust (so he is visibly IN the bed)
    ctx.save(); ctx.translate(cx, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, 0, -520, 0, 120, [[0, '#4a2c16'], [1, '#22140a']]); ctx.beginPath(); ctx.roundRect(-460, -560, 920, 640, [60, 60, 0, 0]); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 6; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * 120, -500); ctx.lineTo(k * 120, 60); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,190,120,0.12)'; ctx.fillRect(-460, -560, 920, 26);
    ctx.fillStyle = lg(ctx, -300, 0, 300, 0, [[0, '#9a9488'], [0.5, '#e4ddd0'], [1, '#8a8478']]); ctx.beginPath(); ctx.moveTo(-340, -140); ctx.quadraticCurveTo(0, -260, 340, -150); ctx.quadraticCurveTo(380, 40, 320, 140); ctx.lineTo(-330, 140); ctx.quadraticCurveTo(-390, 0, -340, -140); ctx.fill();
    ctx.strokeStyle = 'rgba(80,70,60,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-200, -120); ctx.quadraticCurveTo(-120, -60, -150, 40); ctx.moveTo(220, -130); ctx.quadraticCurveTo(160, -40, 200, 60); ctx.stroke();
    ctx.restore(); }
function b_quilt(ctx, t, y0, sway = 0) {   // the patchwork quilt across the foreground (his lap)
    const qc = ['#7a2a22', '#3a5a3a', '#b8a070', '#2a3a5a', '#8a5a2a', '#5a2a3a', '#7a2a22'];
    for (let k = 0; k < 7; k++) { const x0 = -40 + k * 170, yy = y0 + Math.sin(k * 1.7) * 18 + sway * Math.sin(t * 2 + k);
        ctx.fillStyle = lg(ctx, 0, yy, 0, H, [[0, ttLt(qc[k], 0.12)], [1, ttD(qc[k], 0.55)]]); ctx.beginPath(); ctx.moveTo(x0, yy + 10); ctx.quadraticCurveTo(x0 + 85, yy - 14, x0 + 172, yy + 6); ctx.lineTo(x0 + 172, H); ctx.lineTo(x0, H); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(240,230,200,0.3)'; ctx.setLineDash([9, 8]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + 8, yy + 24); ctx.lineTo(x0 + 8, H); ctx.stroke(); ctx.setLineDash([]); }
    ctx.fillStyle = 'rgba(169,188,255,0.1)'; ctx.fillRect(0, y0 - 10, W, 24); }
shot(30.0, 30.662, (ctx, lt, t, dur) => {
    const cam = { x: 40 + lt * 20, y: -140, z: 1.3, r: 0 };
    roomBG(ctx, t, cam, 'cupAbg', 6);
    ctx.fillStyle = 'rgba(6,8,20,0.25)'; ctx.fillRect(0, 0, W, H);
    b_bedHead(ctx, t, 400, 1000, 1.0);
    // Emil sits up against the pillow; his eyes are on the cup; the grin is locked
    const u = clamp(lt / dur), ex = ttParoxysm(t, TT_EX.trapped); ex.yaw = 0.18; ex.lookX = 0.25; ex.lookY = 0.45; ex.pitch = 0.05;
    ttFace(ctx, 400, 700, 1.05, E_, ex, LT_ROOM, t, { night: true });
    // Anna on the bed edge (right), 3/4 towards him, steadying the cup; her face watches his
    const exA = ttMix(TT_EX.unease, { browIn: 0.7, browUp: 0.5, lookX: -0.5, lookY: 0.15 }, 1); exA.yaw = -0.38; exA.press = 0.4;
    ttFace(ctx, 860, 640, 0.95, ANNA, exA, LT_ROOM, t);
    const h = b_cupHold(ctx, lerp(560, 545, u), lerp(1190, 1110, easeInOut(u, 2)), 0.95, t, { tr: 3 + 5 * u, rot: 0.5, armLen: 260 });
    b_quilt(ctx, t, 1290);
    // her hand lets go of the cup (just under it), staying close: she trusts him to hold it
    armHand(ctx, h.x + 120 + 40 * smooth(u), h.y + 150 + 30 * smooth(u), 0.8, -0.55, -1, ANNA.skin, LT_ROOM, { curl: 0.35, spread: 0.05, armLen: 420 }, SL_ANNA, '#d8d0c0');
    // the candle in the near foreground (out of focus), its light on both faces
    soft(ctx, 'cupAfg', 6, c => { b_candle(c, 70, 1640, 1.15, t); });
}, { post: { grade: 'rgba(30,40,110,0.2)' }, name: 'cup: the hand closes round it' });
shot(30.662, 31.323, (ctx, lt, t, dur) => {
    const cam = { x: 90, y: -60, z: 1.5, r: 0 };
    roomBG(ctx, t, cam, 'cupBbg', 9);
    ctx.fillStyle = 'rgba(6,8,20,0.32)'; ctx.fillRect(0, 0, W, H);
    // his face, soft, at the top: the eyes on his own hand (he sees it happen and cannot stop it)
    const g = t - CUP_GASP, cr = g < 0 ? 0 : smooth(clamp(g / 0.06)), ex = ttParoxysm(t, TT_EX.trapped);
    ex.lookY = 0.6; ex.lookX = 0.1; ex.wide = clamp(ex.wide + 0.5 * cr); ex.yaw = 0.1;
    soft(ctx, 'cupBface', 7, c => ttFace(c, 380, 380, 1.9, E_, ex, LT_ROOM, t, { night: true }));
    b_quilt(ctx, t, 1600);
    const u = clamp(lt / dur), slip = g < 0.04 ? 0 : clamp((g - 0.04) / 0.2) ** 2;
    const h = b_cupHold(ctx, 600 + 40 * cr, 1000 - 60 * u + 50 * cr, 2.0, t, { tr: 5 + 16 * u + 6 * cr * (1 - slip), cramp: cr, slip, rot: 0.55, armLen: 380 });
    // water slops over the rim as the tremor grows, and pours as the cup goes
    { const r = rngFrom(Math.floor(t * 30)); ctx.fillStyle = 'rgba(170,200,235,0.7)'; const n = Math.floor(2 + 6 * u + 10 * slip);
      for (let k = 0; k < n; k++) { ellipse(ctx, h.x + 40 + r() * 140 + slip * 80, h.y - 210 + r() * 120 + ((t * 900 + k * 70) % 260), 5 + r() * 4, 8 + r() * 6); ctx.fill(); } }
    // Anna's hand darts in from the right, too late
    const reach = smooth(span(t, CUP_GASP + 0.08, 31.3));
    if (reach > 0) armHand(ctx, lerp(1240, 860, easeOut(reach, 3)), lerp(1500, 1300, reach), 1.4, -0.9, -1, ANNA.skin, LT_ROOM, { curl: 0.2, spread: 0.3 * reach, armLen: 600 }, SL_ANNA, '#d8d0c0');
    flash(ctx, 0.12 * (g >= 0 ? Math.exp(-g / 0.06) : 0), '220,235,255');
}, { post: { grade: 'rgba(30,40,110,0.2)' }, name: 'cup: the grip fails' });

// ---------------------------------------------------------------- 16 · THE CUP HITS THE FLOOR (31.323 – 33.088)
// on the sig hit: the cup strikes the boards, water sprays, two bounces on 16ths, it rolls; his bare foot behind
// (hanging from the bed) jerks rigid, toes pointed
const CUP_T = 31.3235;
shot(31.323, 31.912, (ctx, lt, t, dur) => {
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
    // behind the cup, out of focus: the bed, Emil and Anna. On the impact his whole body jolts (head back, shoulders up)
    // and Anna starts; the reaction is in the same frame as the sound.
    const jolt = d >= 0 ? clamp(1 - Math.exp(-d / 0.04)) * (0.6 + 0.4 * Math.exp(-d / 0.5)) : 0;
    soft(ctx, 'floorfam', 6, c => {
        c.fillStyle = '#120c0a'; c.fillRect(0, 0, W, fy - 80);
        const ga = ttMix(TT_EX.fear, { lookX: -0.4, lookY: 0.4, wide: 0.6 + 0.4 * jolt }, 1); ga.yaw = -0.35;
        ttFace(c, 900 + 20 * jolt, 330 - 16 * jolt, 0.7, ANNA, ga, LT_ROOM, t);
        b_bedHead(c, t, 380, 760, 0.72);
        const ex = ttMix(TT_EX.trapped, TT_EX.spasm, jolt); ex.pitch = -0.12 * jolt; ex.neck = jolt; ex.shoulders = 0.6 * jolt; ex.lookY = 0.5 * (1 - jolt); ex.wide = 0.6;
        ttFace(c, 380 + Math.sin(t * 50) * 4 * jolt, 540 - 22 * jolt, 0.78, E_, ex, LT_ROOM, t, { night: true });
        // the bed side: rail and quilt hanging down to the boards
        ttBeam(c, -60, 900, 900, 70, '#4a2c16', 0.6, 7);
        const qc = ['#7a2a22', '#3a5a3a', '#b8a070', '#2a3a5a', '#8a5a2a', '#5a2a3a', '#7a2a22', '#3a5a3a', '#b8a070'];
        for (let k = 0; k < 9; k++) { const x0 = -60 + k * 105; c.fillStyle = lg(c, 0, 760, 0, fy - 80, [[0, ttLt(qc[k], 0.1)], [1, ttD(qc[k], 0.6)]]); c.beginPath(); c.moveTo(x0, 780); c.lineTo(x0 + 106, 780); c.lineTo(x0 + 106, fy - 120 + (k % 2) * 14); c.lineTo(x0, fy - 110 + ((k + 1) % 2) * 14); c.closePath(); c.fill(); }
        ttBeam(c, 920, 700, 60, fy - 700, '#3a2210', 0.6, 4, true);
    });
    ctx.fillStyle = 'rgba(6,8,20,0.3)'; ctx.fillRect(0, 0, W, fy - 80);
    // the cup: falls in from above (before the hit), strikes, bounces on the 16ths, rolls and stops
    const s16 = 60 / 136 / 4, bounces = [[0, 120], [2 * s16, 60], [3 * s16, 20]];
    let cy = fy + 470, cx = 660, rot = 0;
    if (d < 0) { const q = clamp(1 + d / 0.25); cy = lerp(-200, fy + 470, q * q); rot = -0.6 + 0.6 * q; cx = 600 + 40 * q; }
    else { cx = 640 + Math.min(d, 1.2) * 180 - Math.max(0, d - 1.2) * 0; rot = 1.57 * smooth(clamp(d / 0.25)) + d * 2.2 * (1 - smooth(clamp((d - 0.9) / 0.5)));
        for (const [b0, h] of bounces) { const T = (bounces[bounces.indexOf([b0, h]) + 1] || [b0 + s16 * 2])[0] - b0; if (d >= b0 && d < b0 + 2 * s16) { const q = (d - b0) / (2 * s16); cy -= Math.sin(q * Math.PI) * h; } } }
    contactShadow(ctx, cx, fy + 482, 170, 0.5);
    b_cup(ctx, cx, cy, 2.1, rot, d < 0 ? 1 : 0);
    // the splash: a crown of drops on the hit, a spreading puddle
    if (d >= 0) { ctx.fillStyle = `rgba(140,170,200,${0.45 * clamp(1 - d / 1.6) + 0.15})`; ellipse(ctx, 640 + 40 * d, fy + 430, 60 + 160 * clamp(d / 0.8), 14 + 30 * clamp(d / 0.8)); ctx.fill();
        const r = rngFrom(9); for (let k = 0; k < 34; k++) { const a = -Math.PI * (0.1 + 0.8 * r()), sp = 300 + r() * 700, dx = Math.cos(a) * sp * d, dy = Math.sin(a) * sp * d + 1800 * d * d; if (dy > 40 || d > 0.7) continue; ctx.fillStyle = `rgba(190,220,250,${0.8 * (1 - d / 0.7)})`; ellipse(ctx, 640 + dx, fy + 400 + dy, 4 + r() * 5, 6 + r() * 6, a); ctx.fill(); } }
    ctx.restore();
    flash(ctx, 0.22 * hit, '220,235,255');
}, { post: { grade: 'rgba(30,40,110,0.2)' }, name: 'cup drop' });

// ---------------------------------------------------------------- 16b · THE SOUND SETS OFF THE SPASM (31.912 – 33.088)
// Medium on the bed: the clatter has gone through him. The head is driven back into the pillow, the neck cords stand,
// the shoulders lift, both fists clamp on the quilt; it ebbs, then a second smaller wave on the next SIG-free kicks.
// Anna has sprung up from the bed edge and recoils, a hand over her mouth, the other still reaching for him.
shot(31.912, 33.088, (ctx, lt, t, dur) => {
    const d = t - CUP_T, w1 = Math.exp(-(d - 0.6) / 0.5), k2 = KICKS.filter(x => x > 32.3 && x < 33.0)[0] || 32.47, w2 = t >= k2 ? 0.45 * Math.exp(-(t - k2) / 0.3) : 0;
    const sp = clamp(0.55 * w1 + w2 + 0.25), hs = shake(t, 4 + 10 * sp, 5, 18);
    const cam = { x: 30 - lt * 16, y: -120, z: 1.32 + lt * 0.05, r: 0 };
    roomBG(ctx, t, cam, 'cupDbg', 6);
    ctx.fillStyle = 'rgba(6,8,20,0.28)'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(hs.x, hs.y);
    b_bedHead(ctx, t, 400, 1040, 0.9);
    ctx.restore();
    // Anna (right, behind him): up on her feet, recoiling; a hand over her mouth, fingers together
    const exA = ttMix(TT_EX.fear, { lookX: -0.55, lookY: 0.25, wide: 1 }, 1); exA.yaw = -0.4; exA.pitch = -0.04;
    const back = smooth(clamp(lt / 0.35)), ax = 830 + 30 * back, ay = 520 - 30 * back, as = 0.82;
    ttFace(ctx, ax, ay, as, ANNA, exA, LT_ROOM, t);
    armHand(ctx, ax - 20, ay + 150 * as + 30, 0.7, -0.15, -1, ANNA.skin, LT_ROOM, { curl: 0.2, spread: 0, armLen: 460 }, SL_ANNA, '#d8d0c0');
    ctx.save(); ctx.translate(hs.x, hs.y);
    const ex = ttMix(TT_EX.trapped, TT_EX.spasm, sp); ex.pitch = -0.12 * sp; ex.neck = clamp((ex.neck || 0) + 0.9 * sp); ex.veins = 0.6 * sp; ex.shoulders = 0.6 * sp;
    ex.wide = clamp((ex.wide || 0) + 0.5); ex.lookX = 0.35; ex.lookY = -0.1; ex.tear = 0.6; ex.spasm = Math.max(ex.spasm || 0, 0.4 + 0.6 * sp); ex.strain = clamp((ex.strain || 0) + sp);
    ttFace(ctx, 420, 760 - 30 * sp, 1.2, E_, ex, LT_ROOM, t, { night: true });
    b_quilt(ctx, t, 1470);
    // (V2 review: the fists on the quilt read as dangling hands; the spasm is carried by the head, neck and shoulders)
    ctx.restore();
    // the clatter as a ring of air (one faint pulse from the floor at the left, gone in 0.4 s)
    { const q = clamp(lt / 0.4); if (q < 1) { ctx.strokeStyle = `rgba(220,230,255,${0.18 * (1 - q)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(120, 1900, 300 + 900 * q, 0, TAU); ctx.stroke(); } }
}, { post: { grade: 'rgba(30,40,110,0.2)' }, name: 'the sound triggers a spasm' });

// ---------------------------------------------------------------- 17 · THE DOCTOR EXAMINES THE JAW (33.088 – 34.853)
shot(33.088, 34.853, (ctx, lt, t, dur) => {
    const cam = { x: 60 + lt * 8, y: -100, z: 1.25, r: 0 };
    roomBG(ctx, t, cam, 'docbg', 5);
    ctx.fillStyle = 'rgba(6,8,20,0.2)'; ctx.fillRect(0, 0, W, H);
    // Anna in the back, soft, hands at her mouth
    soft(ctx, 'docanna', 5, c => { const exA = ttMix(TT_EX.fear, { lookX: 0.2 }, 1); exA.yaw = 0.2; ttFace(c, 560, 640, 0.55, ANNA, exA, LT_ROOM, t); armIK(c, ttShoulder(560, 640, 0.55, ANNA, 1), 575, 800, 0.55, 1, ANNA.skin, LT_ROOM, { curl: 0.4, spread: 0 }, SL_ANNA, null, 1); });
    ctx.fillStyle = 'rgba(6,8,20,0.25)'; ctx.fillRect(0, 0, W, H);
    // Emil sitting up against the pillow (left); the teeth chatter on the roll; his eyes on the doctor
    const ch = chatterK(t, 0.36), press = smooth(span(lt, 0.35, 0.8));
    const ex = ttParoxysm(t, TT_EX.trapped); ex.yaw = 0.3; ex.lookX = 0.45; ex.jaw = (ex.jaw || 0) + ch * 0.2 * (0.5 + 0.5 * Math.sin(t * 95)); ex.pitch = -0.05 * press;
    ttFace(ctx, 330, 860, 1.12, E_, ex, LT_ROOM, t, { night: true });
    // the doctor (right), leaning in, grave; two fingers press the chin; nothing moves
    const exD = ttMix(TT_EX.grave, { browIn: 0.7, lookX: -0.45, lookY: 0.15 }, 0.8); exD.yaw = -0.35; exD.pitch = 0.08;
    ttFace(ctx, 880, 760, 1.05, DOC, exD, LT_ROOM, t);
    // V3: his arm comes from his own shoulder (bent at the elbow, the hand rising to the chin), not out of the air
    armIK(ctx, ttShoulder(880, 760, 1.05, DOC, -1), lerp(640, 470, easeOut(press, 2)), lerp(1380, 1060, press) + Math.sin(t * 60) * 1.5 * press, 0.95, -1, DOC.skin, LT_ROOM, { curl: 0.15, spread: 0.02, wiggle: [0, 0, 0.6, 0.7] }, SL_DOC, '#ece6da', -1, 300, 360);
    // pince-nez glint on the pings
    glow(ctx, 760, 700, 40, '#ffffff', 0.5 * pls(PINGS, t, 0.1));
}, { post: { grade: 'rgba(30,40,110,0.18)' }, name: 'doctor exam' });

// ---------------------------------------------------------------- 18 · THE MAJOR SPASM (34.853 – 36.176)
shot(34.853, 36.176, (ctx, lt, t, dur) => {
    const d = t - 34.853, hit = d >= 0 ? Math.exp(-d / 0.18) : 0, cam = { x: -10 + 16 * lt, y: 250, z: 1.12 + 0.03 * lt, r: 0 }, hs = shake(t, 16 * hit, 6, 14);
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
        // V2: the anatomical rig; the spasm runs neck -> shoulders -> spine -> limbs within 0.3 s and ebbs (a half arch)
        const e = Math.exp(-Math.max(0, d - 0.25) / 0.7), A = { neck: clamp(0.3 + 0.7 * smooth(clamp(d / 0.06))) * (0.4 + 0.6 * e), shoulder: smooth(clamp((d - 0.03) / 0.1)) * (0.3 + 0.7 * e), spine: 0.55 * smooth(clamp((d - 0.06) / 0.16)) * (0.25 + 0.75 * e), limbs: smooth(clamp((d - 0.1) / 0.2)) * (0.3 + 0.7 * e) };
        ttArchBody2(ctx, bed.headX - 40 * bed.s, bed.y + 4 * bed.s, bed.s * 0.92, E_, A, ttParoxysm(t, TT_EX.trapped), LT_ROOM, t, { spasm: 0.5 + 0.5 * hit });
    });
    ctx.restore();
    // the foreground: the nightstand and the low candle, out of focus (the light source of the room, motivated)
    soft(ctx, 'majfg', 6, c => { ttNightstand(c, t, 140, 2080, 1.7, {}); });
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
