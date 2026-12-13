// ============================================================================
// THE BLACK DEATH · shots S17-S32 (28.657 - 59.105 s): the sickroom, the lymph nodes, the cool cloth and the first
// stop, the bloodstream, the hand, the lungs, coughing in the street, the physician, the apothecary, the useless cures,
// the second stop, the bells, the procession, the church.
// Characters never dance in these scenes: the music keeps its groove, the people do not (intended contrast).
// ============================================================================
'use strict';
const BELLS = (BM.events.bell || []).map(e => e.t);
function bdStool(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#4a2e18'; ctx.fillRect(-120, -300, 240, 30); ctx.strokeStyle = '#2a180c'; ctx.lineWidth = 22; for (const lx of [-90, 90]) { ctx.beginPath(); ctx.moveTo(lx, -280); ctx.lineTo(lx * 1.2, 0); ctx.stroke(); } ctx.restore(); }
// a lying head on a pillow (close shots): the face rotated so the crown points left
function bdLyingFace(ctx, x, y, s, P, ex, Lt, t, rot = -1.25) {
    ctx.save(); ctx.translate(x, y);
    // the headboard behind, the pillow (a soft rounded block with creases), the sheet and the quilt over his body
    ctx.fillStyle = lg(ctx, 0, -700 * s, 0, -300 * s, [[0, '#2a180c'], [1, '#4a2e18']]); ctx.fillRect(-900 * s, -900 * s, 1800 * s, 520 * s);
    ctx.fillStyle = lg(ctx, 0, -320 * s, 0, 320 * s, [[0, '#f4efe4'], [0.7, '#d8d2c4'], [1, '#a8a294']]); ctx.beginPath(); ctx.roundRect(-640 * s, -330 * s, 1000 * s, 600 * s, 200 * s); ctx.fill();
    ctx.strokeStyle = 'rgba(90,80,70,0.3)'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-560 * s + k * 200 * s, -300 * s); ctx.quadraticCurveTo(-520 * s + k * 200 * s, 0, -580 * s + k * 210 * s, 260 * s); ctx.stroke(); }
    ctx.save(); ctx.rotate(rot); ttFace(ctx, 0, 0, s, P, ex, Lt, t, { bust: false }); ctx.restore();
    ctx.fillStyle = lg(ctx, 0, 0, 0, 900 * s, [[0, '#ece6da'], [1, '#9a9488']]); ctx.beginPath(); ctx.moveTo(280 * s, -260 * s); ctx.quadraticCurveTo(420 * s, 0, 330 * s, 900 * s); ctx.lineTo(1200 * s, 900 * s); ctx.lineTo(1200 * s, -300 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, 0, 0, 900 * s, [[0, '#7a3a32'], [1, '#3a1a16']]); ctx.beginPath(); ctx.moveTo(480 * s, -300 * s); ctx.quadraticCurveTo(560 * s, 200 * s, 420 * s, 900 * s); ctx.lineTo(1200 * s, 900 * s); ctx.lineTo(1200 * s, -300 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 4; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(560 * s + k * 150 * s, -300 * s); ctx.quadraticCurveTo(600 * s + k * 150 * s, 300 * s, 520 * s + k * 160 * s, 900 * s); ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- S17 · THE SICKROOM (28.657 - 30.448)
// Night, candle: Piero in bed, Agnese on a stool at his side, Bianca at the foot of the bed holding the bedpost.
shot(BAR_T(16), BAR_T(17), (ctx, lt, t, dur) => {
    const cam = { x: -30 - lt * 20, y: 420, z: 1.25 + lt * 0.02, r: 0 };
    ttRoomW(ctx, t, cam, { candle: 1, op: 0.3 });
    layer(ctx, cam, 1.0, () => {
        const bed = ttBedW(ctx, t, 60, 1700, 0.9);
        const ex = ttMix(TT_EX.sick, { lookY: -0.2, lookX: 0.4 }, 1); ex.blink = Math.max(blinkAt(t, 4), 0.35);
        ttArchBody(ctx, bed, PIERO, 0, ex, BD_LT.candle, t, {});
        // Agnese seated at the head end, leaning in; Bianca at the foot
        bdStool(ctx, 760, 1830, 0.8);
        const exA = ttMix(TT_EX.worry, { lookX: -0.6, lookY: 0.3 }, 1); exA.yaw = -0.3;
        ttFigure(ctx, 760, 1830, 0.84, AGNESE, ttIdlePose(t, { dir: -1, turn: 0.4, ex: exA, handN: [200, -20], handF: [140, 60], over: { sit: 1, lean: 0.22 } }), BD_LT.candle, t);
        const exB = ttMix(TT_EX.fear, { lookX: -0.5, lookY: 0.2 }, 0.7); exB.yaw = -0.35;
        bdStander(ctx, t, 920, 1600, 0.6, BIANCA, { dir: -1, ex: exB, handN: [-90, -40], handF: [-60, 0], Lt: BD_LT.candle, seed: 4 });
    });
    soft(ctx, 's17fg', 5, c => ttNightstand(c, t, 120, 2060, 1.5, {}));
}, { post: { grade: 'rgba(40,40,110,0.18)' }, name: 'S17 sickroom' });

// ---------------------------------------------------------------- S18 · THE LYMPH NODES (30.448 - 32.239)
// An anatomical figure: the lymph network draws in; the nodes at the neck, armpit and groin swell on each beat.
shot(BAR_T(17), BAR_T(18), (ctx, lt, t, dur) => {
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#0a1424'], [1, '#04080e']]); ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(120,170,220,0.08)'; ctx.lineWidth = 2; for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    const b = Math.floor(lt / BEAT), focus = ['neck', 'arm', 'groin', null][Math.min(3, b)], pu = pls(KICKS, t, 0.15);
    bdBodyDiagram(ctx, t, 540, 200, 0.82, { draw: clamp(lt / 0.5), swell: clamp((lt - 0.2) / 1.2), pulse: pu, focus });
    // callout labels: thin lines to the active node, in a plate style
    const lab = { neck: ['NECK', 540 + 70 * 0.82, 200 + 330 * 0.82], arm: ['ARMPIT', 540 + 200 * 0.82, 200 + 520 * 0.82], groin: ['GROIN', 540 + 110 * 0.82, 200 + 1010 * 0.82] }[focus];
    if (lab) { ctx.strokeStyle = 'rgba(255,200,170,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lab[1] + 20, lab[2]); ctx.lineTo(880, lab[2] - 60); ctx.lineTo(1000, lab[2] - 60); ctx.stroke(); ctx.font = '800 40px Inter'; ctx.fillStyle = '#ffd8c8'; ctx.textAlign = 'right'; ctx.fillText(lab[0], 1010, lab[2] - 76); }
    ttMedSpecks(ctx, t, 40, '#a0d0ff', 0.25, 3, 3, 14);
}, { post: { grade: 'rgba(20,40,90,0.12)', vig: 0.8 }, name: 'S18 lymph' });

// ---------------------------------------------------------------- S19a · THE COOL CLOTH (32.239 - 33.582)
shot(BAR_T(18), BAR_T(18) + 3 * BEAT, (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.03, r: 0 };
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = '#1a1410'; ctx.fillRect(-300, -300, W + 600, H + 600); glow(ctx, 900, 400, 700, '#ffb060', 0.3); });
    layer(ctx, cam, 1.0, () => {
        const ex = ttMix(TT_EX.sick, { lookX: 0.5, lookY: -0.4 }, 1); ex.blink = Math.max(0.4, blinkAt(t, 6));
        bdLyingFace(ctx, 560, 820, 1.05, PIERO, ex, BD_LT.candle, t);
        // the swollen gland under the jaw: a soft reddened swelling (non-graphic)
        const sw = 0.6 + 0.1 * Math.sin(t * 3); ctx.fillStyle = rg(ctx, 790, 960, 5, 80, [[0, `rgba(200,80,70,${0.45 * sw})`], [1, 'rgba(200,80,70,0)']]); ellipse(ctx, 790, 960, 80, 60); ctx.fill();
        // Agnese's hand presses a folded wet cloth to his neck; drips catch the candle
        const dab = Math.sin(lt * 2.4) * 10, cx = 840 + dab, cy = 990;
        armHand(ctx, cx + 60, cy + 40, 0.9, -0.9, -1, AGNESE.skin, BD_LT.candle, { curl: 0.5, spread: 0, armLen: 520 }, '#3e5a5e', null);
        ctx.fillStyle = lg(ctx, cx - 90, cy - 40, cx + 90, cy + 40, [[0, '#e8e4dc'], [1, '#a8a49c']]); ctx.beginPath(); ctx.roundRect(cx - 90, cy - 50, 170, 80, 20); ctx.fill(); ctx.strokeStyle = 'rgba(80,70,60,0.5)'; ctx.lineWidth = 3; ctx.stroke();
        for (let k = 0; k < 3; k++) { const q = ((lt * 0.9 + k * 0.33) % 1); ctx.fillStyle = `rgba(220,235,255,${0.8 * (1 - q)})`; ellipse(ctx, cx - 60 + k * 50, cy + 40 + q * 120, 5, 8); ctx.fill(); }
    });
}, { post: { grade: 'rgba(60,40,90,0.14)', vig: 1.0 }, name: 'S19a cloth' });

// ---------------------------------------------------------------- S19b · AGNESE (33.582 - 35.821; the stop 34.925)
// The mother's face, close; Bianca's worried face behind her shoulder. The music stops: FREEZE on Agnese.
shot(BAR_T(18) + 3 * BEAT, BAR_T(20), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.05, r: 0 };
    layer(ctx, cam, 0.5, () => soft(ctx, 's19b', 6, c => { ttRoomW(c, t, { x: 300, y: 100, z: 1.3, r: 0 }, { candle: 1, op: 0.3 }); }));
    layer(ctx, cam, 0.85, () => { const exB = ttMix(TT_EX.fear, { lookX: 0.3, lookY: 0.15 }, 0.8); exB.yaw = 0.25; exB.blink = blinkAt(t, 2); ttFace(ctx, 820, 760, 0.62, BIANCA, exB, BD_LT.candle, t); });
    layer(ctx, cam, 1.0, () => { const ex = ttMix(TT_EX.worry, TT_EX.grief, clamp(lt / 1.4)); ex.lookX = -0.5; ex.lookY = 0.35; ex.yaw = -0.22; ex.tear = clamp(lt / 1.2) * 0.6; ex.blink = blinkAt(t, 5);
        ttFace(ctx, 430, 960, 1.15, AGNESE, ex, BD_LT.candle, t); });
}, { post: { grade: 'rgba(60,40,90,0.16)', vig: 1.0 }, name: 'S19b agnese' });

// ---------------------------------------------------------------- S20 · THE BLOODSTREAM (35.821 - 37.612)  DROP
shot(BAR_T(20), BAR_T(21), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1.15 - lt * 0.06, r: Math.sin(t * 0.9) * 0.02 };
    layer(ctx, cam, 1.0, () => bdVessel(ctx, t, { flow: 1.2, rods: Math.min(26, 3 + Math.floor(lt / BEAT) * 6) }));
}, { post: { grade: 'rgba(120,10,20,0.12)', vig: 0.95 }, name: 'S20 vessel' });

// ---------------------------------------------------------------- S21 · INTO THE HAND (37.612 - 39.403)
// An anatomical plate: the vessels branch into the fingers.
function bdPlate(ctx) { ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#141a2a'], [1, '#080a12']]); ctx.fillRect(0, 0, W, H); ctx.strokeStyle = 'rgba(200,180,150,0.07)'; ctx.lineWidth = 2; for (let x = 0; x < W; x += 54) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y < H; y += 54) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } }
shot(BAR_T(21), BAR_T(22), (ctx, lt, t, dur) => {
    bdPlate(ctx);
    bdHandDiagram(ctx, t, 560, 980 - lt * 20, 1.35 + lt * 0.04, { vessels: easeInOut(clamp(lt / 1.4), 2), dark: 0 });
    ttMedSpecks(ctx, t, 26, '#ffd0c0', 0.2, 6, 3, 14);
}, { post: { grade: 'rgba(40,30,60,0.1)', vig: 0.8 }, name: 'S21 hand vessels' });

// ---------------------------------------------------------------- S22 · THE FINGERTIPS DARKEN (39.403 - 41.194)
shot(BAR_T(22), BAR_T(23), (ctx, lt, t, dur) => {
    bdPlate(ctx);
    const steps = Math.min(4, Math.floor(lt / BEAT) + 1), dk = clamp((steps - 1 + clamp((lt % BEAT) / 0.2)) / 4);
    bdHandDiagram(ctx, t, 560, 900, 1.5, { vessels: 1, dark: dk });
}, { post: { grade: 'rgba(40,30,60,0.12)', vig: 0.85 }, name: 'S22 fingertips' });

// ---------------------------------------------------------------- S23 · THE LUNGS (41.194 - 42.985)
shot(BAR_T(23), BAR_T(24), (ctx, lt, t, dur) => {
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#0c0e1a'], [1, '#04050a']]); ctx.fillRect(0, 0, W, H);
    // the chest outline for orientation, faint
    ctx.strokeStyle = 'rgba(230,200,180,0.2)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(460, 120); ctx.lineTo(460, 260); ctx.quadraticCurveTo(140, 300, 100, 520); ctx.lineTo(160, 1500); ctx.moveTo(620, 120); ctx.lineTo(620, 260); ctx.quadraticCurveTo(940, 300, 980, 520); ctx.lineTo(920, 1500); ctx.stroke();
    for (let k = 0; k < 6; k++) { ctx.strokeStyle = 'rgba(230,210,190,0.12)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(540, 760 + k * 95, 380 - k * 6, 120, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
    bdLungs(ctx, t, 540, 860, 1.25, { spread: easeInOut(clamp(lt / 1.6), 2) });
    ttMedSpecks(ctx, t, 30, '#ffb0b0', 0.25, 8, 3, 18);
}, { post: { grade: 'rgba(80,20,30,0.12)', vig: 0.9 }, name: 'S23 lungs' });

// ---------------------------------------------------------------- S24 · THE COUGH (42.985 - 44.776)
// In the lane, profile two-shot: a man coughs into his sleeve; a soft cloud drifts toward his neighbour, who turns.
const BD_COUGHER = bdTownsperson(701, { sex: 'm', adult: true }), BD_NEIGH = bdTownsperson(706, { sex: 'f', adult: true });
shot(BAR_T(24), BAR_T(25), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 260, z: 1.45, r: 0 }, tc = BAR_T(24) + 1 * BEAT, u = (t - tc) / 0.9, cough = t > tc ? Math.exp(-(t - tc) / 0.25) : 0;
    ttStreetW(ctx, t, cam, { time: 'dusk' });
    layer(ctx, cam, 1.0, () => {
        const exC = ttMix(TT_EX.sick, { squint: 0.8 * cough, open: 0.6 + 0.6 * cough, lookX: 0.5 }, 1); exC.yaw = 0.4;
        ttFigure(ctx, 330, 1620, 0.8, BD_COUGHER, ttIdlePose(t, { dir: 1, turn: 0.15, ex: exC, handN: t > tc - 0.15 && t < tc + 0.6 ? [80, -150] : [60, 120], handF: [0, 150], over: { lean: 0.12 * cough, hy: 20 * cough } }), BD_LT.dusk, t);
        const turn = easeInOut(clamp((t - tc - 0.35) / 0.4), 2), exN = ttMix(TT_EX.content, ttMix(TT_EX.unease, { lookX: -0.6 }, 1), turn); exN.yaw = -0.3 + 0.6 * turn;
        ttFigure(ctx, 760, 1640, 0.8, BD_NEIGH, ttIdlePose(t, { dir: turn > 0.5 ? 1 : -1, turn: 0.2, ex: exN, handN: turn > 0.4 ? [70, -140] : [-40, 140], handF: [20, 150] }), BD_LT.dusk, t);
        bdDroplets(ctx, t, 420, 1620 - 0.8 * 880, u, 1, { n: 80 });
    });
}, { post: { grade: 'rgba(170,100,60,0.1)' }, name: 'S24 cough' });

// ---------------------------------------------------------------- S25 · TURNING AWAY (44.776 - 46.567)
// The lane recoils: people cover their mouths with cloth and step back; a mother pulls her child away.
shot(BAR_T(25), BAR_T(26), (ctx, lt, t, dur) => {
    const cam = { x: -30 + lt * 30, y: 120, z: 1.18, r: 0 };
    ttStreetW(ctx, t, cam, { time: 'dusk' });
    layer(ctx, cam, 0.95, () => { for (let k = 0; k < 5; k++) { const q = easeOut(clamp((lt - k * 0.12) / 0.5), 2), P = bdTownsperson(720 + k, { adult: true }), ex = ttMix(TT_EX.fear, { lookX: (k % 2 ? 1 : -1) * 0.5 }, 1);
        bdStander(ctx, t, 140 + k * 200 + (k % 2 ? 50 : -50) * q, 1380 + (k % 2) * 20, 0.46, P, { dir: k % 2 ? 1 : -1, ex, handN: [60, -140], handF: [40, 120], seed: k }); } });
    layer(ctx, cam, 1.0, () => {
        const q = easeOut(clamp((lt - 2 * BEAT) / 0.5), 2), mx = 640 + 160 * q;
        const exM = ttMix(TT_EX.dread, { lookX: -0.6 }, 1); exM.yaw = -0.3;
        ttFigure(ctx, mx, 1720, 0.86, bdTownsperson(731, { sex: 'f', adult: true }), ttIdlePose(t, { dir: -1, turn: 0.3, ex: exM, handN: [-200, 60], handF: [60, -140], over: { lean: -0.12 * q } }), BD_LT.dusk, t);
        const kid = Object.assign({}, bdTownsperson(733), { child: true, hair: 'braids', outfit: 'child', colors: { dress: '#5a6a4a', apron: '#e0d6c2', stockings: '#5a4a44', boots: '#22160e' } });
        ttFigure(ctx, mx - 230 + 60 * q, 1720, 0.6, kid, ttIdlePose(t, { dir: 1, turn: 0.3, ex: ttMix(TT_EX.unease, { lookX: 0.5 }, 1), handN: [120, -100], over: { lean: -0.15 * q } }), BD_LT.dusk, t);
        // a cloth over the mouth: the women hold kerchiefs
        ctx.fillStyle = '#e8e0cc'; ctx.beginPath(); ctx.ellipse(mx - 6, 1720 - 0.86 * 905, 38, 30, 0, 0, TAU); ctx.fill();
    });
}, { post: { grade: 'rgba(160,90,60,0.12)' }, name: 'S25 turn away' });

// ---------------------------------------------------------------- S26 · THE PHYSICIAN (46.567 - 48.358)
// A physician in a scholar's red robe holds a urine flask to the window light (the practice of the day; no masks).
function bdStudy(ctx, t, cam, o = {}) {
    layer(ctx, cam, 0.6, () => {
        ctx.fillStyle = '#2a2220'; ctx.fillRect(-600, -600, W + 1200, H + 1200); ttFillTile(ctx, ttStoneTile('#6a5e52'), -600, -600, W + 1200, 2200, 0.8); ctx.fillStyle = 'rgba(20,14,12,0.4)'; ctx.fillRect(-600, -600, W + 1200, H + 1200);
        // a tall arched window with diamond panes; daylight beyond, a shaft into the room
        const wx = o.wx ?? 760, wy = 300, ww = 300, wh = 600; ctx.fillStyle = lg(ctx, 0, wy, 0, wy + wh, [[0, '#dfe8f0'], [1, '#f8f0d8']]); ctx.beginPath(); ctx.moveTo(wx - ww / 2, wy + wh); ctx.lineTo(wx - ww / 2, wy + 80); ctx.arc(wx, wy + 80, ww / 2, Math.PI, 0); ctx.lineTo(wx + ww / 2, wy + wh); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(70,60,50,0.6)'; ctx.lineWidth = 3; for (let k = -10; k < 10; k++) { ctx.beginPath(); ctx.moveTo(wx + k * 50, wy - 100); ctx.lineTo(wx + k * 50 + 700, wy + 600); ctx.moveTo(wx + k * 50, wy - 100); ctx.lineTo(wx + k * 50 - 700, wy + 600); ctx.stroke(); } ctx.restore();
        ctx.strokeStyle = '#2a1e18'; ctx.lineWidth = 16; ctx.stroke();
        ttShaft(ctx, [[wx - ww / 2, wy + 60], [wx + ww / 2, wy + 60], [wx - 100, 1800], [wx - 800, 1800]], '#fff4dc', 0.14);
        // shelves of books and jars on the left wall
        for (const sy of [520, 800, 1080]) { ctx.fillStyle = '#3a2414'; ctx.fillRect(-100, sy, 520, 18); const r = rngFrom(sy); for (let k = 0; k < 11; k++) { const bw = 26 + r() * 18, bh = 90 + r() * 70; ctx.fillStyle = ['#6a2a22', '#3a4a5a', '#5a4a2a', '#2a3a2a', '#7a5a3a'][Math.floor(r() * 5)]; ctx.fillRect(-80 + k * 46, sy - bh, bw, bh); ctx.fillStyle = 'rgba(232,200,120,0.6)'; ctx.fillRect(-80 + k * 46, sy - bh * 0.8, bw, 4); } }
    });
}
shot(BAR_T(26), BAR_T(27), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.03, r: 0 };
    bdStudy(ctx, t, cam, {});
    layer(ctx, cam, 1.0, () => {
        const lift = easeOut(clamp(lt / 0.5), 2), ex = ttMix(TT_EX.grave, { lookX: 0.55, lookY: -0.5 * lift, browIn: 0.5 }, 1); ex.yaw = 0.3; ex.blink = blinkAt(t, 8);
        ttFace(ctx, 380, 1020, 1.0, BD_PERS.doc, ex, Object.assign({}, BD_LT.day, { x: 0.7 }), t);
        const fx = 720, fy = 820 - 120 * lift + Math.sin(t * 1.6) * 6;
        bdFlask(ctx, fx, fy, 1.4, t); glow(ctx, fx, fy - 40, 200, '#ffe8a0', 0.3);
        armHand(ctx, fx - 10, fy + 90, 0.85, 0.6, -1, BD_PERS.doc.skin, BD_LT.day, { curl: 0.6, spread: 0, armLen: 520 }, '#5a1c22', '#3a1418');
    });
    ttMotes(ctx, t, 300, 300, 600, 1300, 60, '#fff0d0', 0.5, 9);
}, { post: { grade: 'rgba(120,100,70,0.1)', vig: 0.9 }, name: 'S26 physician' });

// ---------------------------------------------------------------- S27 · THE APOTHECARY (48.358 - 50.149)
// Herbs hang from the beams, jars line the shelves; the pestle grinds on the beat; a vinegar sponge in a dish.
shot(BAR_T(27), BAR_T(28), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1.02 + lt * 0.02, r: 0 };
    layer(ctx, cam, 0.6, () => {
        ctx.fillStyle = '#24180e'; ctx.fillRect(-600, -600, W + 1200, H + 1200); ttFillTile(ctx, ttPlankTile('#4a3018', true), -600, -400, W + 1200, 1800, 0.8); ctx.fillStyle = 'rgba(16,10,6,0.45)'; ctx.fillRect(-600, -600, W + 1200, H + 1200);
        for (const sy of [380, 640, 900]) { ctx.fillStyle = '#3a2414'; ctx.fillRect(-100, sy, W + 200, 20); const r = rngFrom(sy + 3); for (let k = 0; k < 14; k++) { const jx = -40 + k * 82, jh = 70 + r() * 50, c = ['#7a5a3a', '#4a6a5a', '#8a3a2a', '#c8b890', '#3a4a6a'][Math.floor(r() * 5)];
            ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(jx - 28, sy - jh, 56, jh, 10); ctx.fill(); ctx.fillStyle = '#e8dcc0'; ctx.fillRect(jx - 20, sy - jh * 0.65, 40, 22); ctx.fillStyle = '#2a1a10'; ctx.fillRect(jx - 22, sy - jh - 12, 44, 14); ctx.fillStyle = 'rgba(255,230,180,0.25)'; ctx.fillRect(jx - 22, sy - jh + 8, 8, jh - 16); } }
        glow(ctx, 900, 300, 600, '#ffc070', 0.3);
    });
    layer(ctx, cam, 0.85, () => { ttBeam(ctx, -600, 60, W + 1200, 60, '#2a1a0e', 0.4, 3); for (let k = 0; k < 7; k++) bdHerbs(ctx, 40 + k * 160, 110, 0.9 + (k % 2) * 0.2, t, k + 1); });
    layer(ctx, cam, 1.0, () => {
        ctx.fillStyle = lg(ctx, 0, 1240, 0, 1300, [[0, '#8a6a42'], [1, '#4a3018']]); ctx.fillRect(-600, 1240, W + 1200, 60); ctx.fillStyle = '#2a1a0e'; ctx.fillRect(-600, 1300, W + 1200, 700);
        const kb = (lt / BEAT) % 1; bdMortar(ctx, 560, 1240, 1.6, t, kb);
        // the hand on the pestle (grinding with the beat)
        const a = -0.5 + Math.sin(kb * TAU) * 0.25, hx = 560 + Math.sin(a) * 1.6 * 150, hy = 1240 - 80 * 1.6 - Math.cos(a) * 1.6 * 150;
        armHand(ctx, hx, hy, 0.75, 0.9, 1, BD_SKIN.pale, BD_LT.candle, { curl: 0.85, spread: 0, armLen: 480 }, '#4a3a2a', null);
        // a dish with a vinegar sponge, a bundle of rue
        ctx.fillStyle = '#8a7a6a'; ellipse(ctx, 220, 1250, 110, 24); ctx.fill(); ctx.fillStyle = '#c8a860'; ellipse(ctx, 220, 1236, 60, 30); ctx.fill(); ctx.fillStyle = 'rgba(120,90,40,0.6)'; for (let k = 0; k < 14; k++) { ellipse(ctx, 180 + (k % 5) * 18, 1222 + Math.floor(k / 5) * 12, 4, 4); ctx.fill(); }
        bdHerbs(ctx, 880, 1180, 0.8, t, 9);
        ttMotes(ctx, t, 400, 900, 400, 350, 30, '#d8e8b0', 0.4, 12);   // powder in the light
    });
}, { post: { grade: 'rgba(130,90,40,0.12)', vig: 0.95 }, name: 'S27 apothecary' });

// ---------------------------------------------------------------- S28 · NO CURE (50.149 - 51.940)
// Tension (no bass): a bowl and a lancet on the table by the candle (bloodletting, told by its objects); behind, the
// physician slowly shakes his head.
shot(BAR_T(28), BAR_T(29), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1.0, r: 0 };
    layer(ctx, cam, 0.5, () => soft(ctx, 's28', 5, c => { ttRoomW(c, t, { x: -200, y: -100, z: 1.2, r: 0 }, { candle: 1, op: 0.5 }); }));
    layer(ctx, cam, 0.8, () => { const sh = Math.sin(lt * 4.2) * 0.25 * clamp(lt / 0.4), ex = ttMix(TT_EX.grave, { lookY: 0.3, lookX: 0.2 }, 1); ex.yaw = sh; ex.blink = blinkAt(t, 3);
        ttFace(ctx, 640, 700, 0.75, BD_PERS.doc, ex, BD_LT.candle, t); });
    layer(ctx, cam, 1.0, () => {
        ctx.fillStyle = lg(ctx, 0, 1220, 0, 1920, [[0, '#6a4426'], [1, '#2a180c']]); ctx.fillRect(-300, 1220, W + 600, 800); ttFillTile(ctx, ttPlankTile('#5a3a20'), -300, 1220, W + 600, 800, 0.8); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-300, 1220, W + 600, 800);
        bdBowl(ctx, 420, 1460, 1.5); bdLancet(ctx, 720, 1500, 1.2, -0.3);
        ctx.fillStyle = '#efe6d0'; ctx.fillRect(880, 1240, 30, 150); bdFlame(ctx, 895, 1240, 2.2, t, 4);
        ttPool(ctx, 600, 1420, 500, 150, '#ffb060', 0.3);
    });
}, { post: { grade: 'rgba(60,40,80,0.16)', vig: 1.0 }, name: 'S28 no cure' });

// ---------------------------------------------------------------- S29 · THE VIGIL (51.940 - 53.731; stop 53.284)
// Agnese at the bedside, hands clasped in prayer, the candle low. FREEZE at the stop.
shot(BAR_T(29), BAR_T(30), (ctx, lt, t, dur) => {
    const cam = { x: -150, y: 360, z: 1.45 + lt * 0.04, r: 0 };
    ttRoomW(ctx, t, cam, { candle: 0.8, op: 0.6 });
    layer(ctx, cam, 1.0, () => {
        const bed = ttBedW(ctx, t, 60, 1700, 0.9), ex = ttMix(TT_EX.sick, { lookY: -0.3 }, 1); ex.blink = 0.75;
        ttArchBody(ctx, bed, PIERO, 0, ex, BD_LT.candle, t, {});
        const exA = ttMix(TT_EX.pray, {}, 1); exA.yaw = -0.3; exA.blink = blinkAt(t, 7) * 0.5;
        ttFigure(ctx, 640, 1830, 0.84, AGNESE, ttIdlePose(t, { dir: -1, turn: 0.35, ex: exA, handN: [110, 110], handF: [90, 120], over: { kneel: 1, lean: 0.05 } }), BD_LT.candle, t);
    });
}, { post: { grade: 'rgba(40,40,110,0.2)' }, name: 'S29 vigil' });

// ---------------------------------------------------------------- S30 · THE BELLS (53.731 - 55.522)
// In the belfry: the bells swing on the bell hits; the sexton hauls the rope.
shot(BAR_T(30), BAR_T(31), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.02, r: 0 };
    const sw = tt => { let a = 0; for (const b of BELLS) if (tt >= b - 0.25) { const d = tt - b + 0.25; a += Math.sin(d * 3.4) * Math.exp(-d * 0.8) * 0.5; } return a; };
    const a = sw(t);
    bdBellTower(ctx, t, cam, {});
    layer(ctx, cam, 1.0, () => {
        bdBell(ctx, 540, 360, 1.7, a); bdBell(ctx, 230, 520, 0.9, -sw(t - 0.2) * 0.8); bdBell(ctx, 860, 540, 0.8, sw(t - 0.35) * 0.9);
        // the rope from the big bell's wheel down to the sexton
        const ry = 1500 - 80 * Math.max(0, Math.sin(a * 3));
        ctx.strokeStyle = '#a88a5a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(540 + Math.sin(a) * 120, 330); ctx.lineTo(560, ry - 300); ctx.stroke();
        const P = bdTownsperson(801, { sex: 'm', adult: true }), ex = ttMix(TT_EX.work, { lookY: -0.6 }, 1);
        ttFigure(ctx, 600, 1760, 0.8, P, ttIdlePose(t, { dir: -1, turn: 0.2, ex, handN: [-50, -780 + (1500 - ry) * 1.2], handF: [-40, -640 + (1500 - ry) * 1.2], over: { lean: 0.05 } }), BD_LT.moon, t);
    });
    for (const b of BELLS) if (t >= b && t < b + 0.6) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = `rgba(255,220,170,${0.35 * (1 - (t - b) / 0.6)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(540, 700, 200 + (t - b) * 900, 0, TAU); ctx.stroke(); ctx.restore(); }
}, { post: { grade: 'rgba(50,40,90,0.16)' }, name: 'S30 bells' });

// ---------------------------------------------------------------- S31 · THE PROCESSION (55.522 - 57.313)
// Candles, a processional cross and banners move down the lane on the beat; townspeople kneel as it passes.
shot(BAR_T(31), BAR_T(32), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 80, z: 1.12, r: 0 }, cad = 1 / (2 * BEAT);
    ttStreetW(ctx, t, cam, { time: 'night' });
    layer(ctx, cam, 0.97, () => {   // the procession walking toward the camera-left, slowly (half time), candles held
        for (let k = 0; k < 6; k++) { const s = 0.48 + k * 0.03, P = bdTownsperson(820 + k, { adult: true }), x0 = 1100 + k * 150, d = ttWalkDist(t - BAR_T(31), { cad: cad / 2, step: 150 }) * s, x = x0 - d - 200 * lt;
            const ex = ttMix(TT_EX.pray, { lookY: 0.4 }, 0.6);
            ttFigure(ctx, x, 1380 + k * 18, s, P, ttWalkPose(t, { dir: -1, cad: cad / 2, step: 150, ph0: k * 0.37, ex, handN: [90, 110], handF: [70, 120], turn: 0.3 }), BD_LT.candle, t);
            { const fy = 1380 + k * 18 - s * 760; ctx.fillStyle = '#efe6d0'; ctx.fillRect(x - 90 * s - 4, fy, 8, 70 * s); bdFlame(ctx, x - 90 * s, fy, 1.5, t, k); }
            if (k === 0) { ctx.strokeStyle = '#c8963e'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x - 30, 1380 - s * 700); ctx.lineTo(x - 30, 1380 - s * 1500); ctx.moveTo(x - 70, 1380 - s * 1380); ctx.lineTo(x + 10, 1380 - s * 1380); ctx.stroke(); glow(ctx, x - 30, 1380 - s * 1400, 80, '#ffd080', 0.4); }
            if (k === 2) { const fl = Math.sin(t * 3) * 10; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, 1400 - s * 700); ctx.lineTo(x, 1400 - s * 1500); ctx.stroke(); ctx.fillStyle = '#8a1a22'; ctx.beginPath(); ctx.moveTo(x, 1400 - s * 1480); ctx.lineTo(x + 120, 1400 - s * 1470 + fl); ctx.lineTo(x + 110, 1400 - s * 1200 + fl); ctx.lineTo(x + 55, 1400 - s * 1240); ctx.lineTo(x, 1400 - s * 1200); ctx.fill(); ctx.fillStyle = '#e8c070'; ctx.fillRect(x + 45, 1400 - s * 1420, 14, 70); ctx.fillRect(x + 28, 1400 - s * 1395, 48, 14); } }
    });
    layer(ctx, cam, 1.0, () => {   // kneeling townspeople in the foreground row
        for (let k = 0; k < 3; k++) { const P = bdTownsperson(840 + k, { adult: true }), q = easeOut(clamp((lt - k * 0.3) / 0.5), 2), ex = ttMix(TT_EX.pray, {}, 1); ex.yaw = 0.2;
            ttFigure(ctx, 160 + k * 360, 1780, 0.78, P, ttIdlePose(t, { dir: 1, turn: 0.3, ex, handN: [100, 110], handF: [80, 120], over: { kneel: q, lean: 0.05 } }), BD_LT.candle, t); }
    });
    ttMotes(ctx, t, 0, 600, W, 900, 40, '#ffc880', 0.5, 13);
}, { post: { grade: 'rgba(40,40,110,0.18)' }, name: 'S31 procession' });

// ---------------------------------------------------------------- S32 · THE CHURCH (57.313 - 59.105)
// Inside the nave by candlelight: frightened faces in rows turned toward the altar; the stained glass glows.
shot(BAR_T(32), BAR_T(33), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.03, r: 0 };
    bdChurchIn(ctx, t, cam, {});
    layer(ctx, cam, 0.92, () => { for (let k = 0; k < 6; k++) { const P = bdTownsperson(860 + k, { adult: true }), ex = ttMix(k % 2 ? TT_EX.pray : TT_EX.dread, { lookY: -0.4 }, 0.9); ex.yaw = (k - 2.5) * 0.06; ex.blink = blinkAt(t, k);
        ttFace(ctx, 90 + k * 180, 1250 + (k % 2) * 40, 0.42, P, ex, BD_LT.candle, t); } });
    layer(ctx, cam, 1.0, () => { for (let k = 0; k < 4; k++) { const P = bdTownsperson(870 + k, { adult: true }), ex = ttMix(TT_EX.dread, { lookY: -0.5, lookX: (k - 1.5) * -0.15 }, 1); ex.yaw = (1.5 - k) * 0.12; ex.blink = blinkAt(t, k + 7); ex.tear = k === 1 ? 0.5 : 0;
        ttFace(ctx, 140 + k * 270, 1560 + (k % 2) * 30, 0.62, P, ex, Object.assign({}, BD_LT.candle, { x: 0.2 }), t); } });
}, { post: { grade: 'rgba(40,40,110,0.16)', vig: 1.0 }, name: 'S32 church' });
