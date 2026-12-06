// ============================================================================
// TETANUS — THE DEADLY SMILE · shots 21–32 (opisthotonus, the mind awake, breathing, no cure, the candle; TODAY:
// the vaccine, kept visually separate; back to 1880: the cold forge, the memory, the genuine smile; the final risus).
// The freeze at 38.382–38.824 (shot 20) is done by tt_main.js.
// ============================================================================
'use strict';
const LT_MEM = { x: -0.6, key: '#ffd08a', amb: '#3a2418', rim: '#ffe6b0', rimK: 0.9, k: 1.05 };
const LT_COLD = { x: 0.6, key: '#c8d4e8', amb: '#141820', rim: '#dce6ff', rimK: 0.6, k: 0.85 };
const LT_CLIN = { x: 0.5, key: '#ffffff', amb: '#5a6a78', rim: '#ffffff', rimK: 0.5, k: 1 };
function c_candle(ctx, x, y, s, t, lit, tOut) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#7a5a2a'; ellipse(ctx, 0, 30, 110, 26); ctx.fill(); ctx.fillStyle = lg(ctx, -40, 0, 40, 0, [[0, '#b8a880'], [0.4, '#fff4dc'], [1, '#a89870']]); ctx.fillRect(-40, -300, 80, 330); ctx.fillStyle = '#f4ecd8'; ellipse(ctx, 0, -300, 40, 10); ctx.fill();
    ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -300); ctx.lineTo(0, -326); ctx.stroke();
    if (lit) { flame(ctx, 0, -330, 26, 110, t, 1, 5); glow(ctx, 0, -380, 460, '#ffb060', 0.5); }
    else { const d = t - tOut; ctx.fillStyle = `rgba(255,120,40,${Math.max(0, 1 - d / 0.4)})`; ellipse(ctx, 0, -326, 5, 5); ctx.fill(); ttSmoke(ctx, t, 0, -330, '#9a9aa8', 0.45 * Math.max(0, 1 - d / 1.6), 4, 7, 520, 0.6); }
    ctx.restore(); }
// breath volume (one breath per bar from 45.441; the second inhale locks half-way on the beat 47.647)
const LOCK_T = 47.647;
function c_breath(t) { const tt = Math.min(t, LOCK_T); return 0.5 - 0.5 * Math.cos(TAU * (tt - 45.441) / 1.765); }

// ---------------------------------------------------------------- 21 · OPISTHOTONUS (38.824 – 41.912)
// clear side view on the bed (no blanket): the back arches like a bow on the crash, heels and head on the mattress;
// the doctor leans in and holds his shoulders; Anna recoils with her hands at her mouth
shot(38.824, 41.912, (ctx, lt, t, dur) => {
    const d = lt, hit = Math.exp(-d / 0.2), jolt = pls([39.706, 41.47], t, 0.18), cam = { x: -120 + 15 * lt, y: 520 - 10 * lt, z: 1.3 + 0.06 * lt, r: 0 }, hs = shake(t, 18 * hit + 8 * jolt, 5, 14);
    ctx.save(); ctx.translate(hs.x, hs.y);
    ttRoomW(ctx, t, cam, { candle: 1, op: 0.7 });
    layer(ctx, cam, 0.92, () => {
        // the doctor behind the head end, leaning over; Anna behind the foot end, recoiling
        const hold = smooth(span(lt, 0.5, 1.1)), exD = ttMix(TT_EX.grave, { browIn: 0.9, browUp: 0.4, lookX: -0.3, lookY: 0.5 }, 1); exD.yaw = -0.2;
        fig(ctx, 330, 1640, 0.72, DOC, ttIdlePose(t, { dir: -1, turn: 0.3, ex: exD, handN: [lerp(40, 190, hold), lerp(300, 330, hold)], handF: [lerp(-30, 120, hold), lerp(300, 340, hold)], over: { lean: 0.05 + 0.3 * hold - 0.1 * hit } }), LT_ROOM, t);
        const rec = smooth(span(lt, 0, 0.3)), exA = ttMix(TT_EX.fear, { open: 1.3, wide: 1, lookX: -0.5, lookY: 0.3 }, 1); exA.yaw = -0.3;
        fig(ctx, 880 + 40 * rec, 1640, 0.7, ANNA, ttIdlePose(t, { dir: -1, turn: 0.35, ex: exA, handN: [60, -10], handF: [20, 10], over: { lean: -0.1 * rec } }), LT_ROOM, t);
    });
    layer(ctx, cam, 1.0, () => {
        const bed = ttBedW(ctx, t, 20, 1660, 0.95); ttNightstand(ctx, t, -90, 1700, 0.9, {});
        const k = clamp(0.25 + 0.75 * smooth(clamp(lt / 0.25)) + 0.08 * jolt);
        ttArchBody(ctx, bed, E_, k * 1.45, ttParoxysm(t, TT_EX.spasm), LT_ROOM, t, { spasm: 1 });
    });
    ctx.restore();
}, { post: { grade: 'rgba(60,30,90,0.22)' }, name: 'opisthotonus' });

// ---------------------------------------------------------------- 22 · ECU, TILTED: THE EYES SEARCH FOR LENA (41.912 – 43.235)
shot(41.912, 43.235, (ctx, lt, t) => {
    const hit = Math.exp(-lt / 0.2), hs = shake(t, 12 * hit + 3, 9, 18);
    // the pillow under him (linen, creased), lit by the candle from below-left, moon from above
    ctx.fillStyle = lg(ctx, 0, 0, W, H, [[0, '#cfc8bc'], [0.5, '#9a9488'], [1, '#3a3848']]); ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(70,64,60,0.35)'; ctx.lineWidth = 6; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(-50, 200 + k * 220); ctx.quadraticCurveTo(500, 120 + k * 230 + Math.sin(k) * 80, 1150, 260 + k * 210); ctx.stroke(); }
    ctx.fillStyle = 'rgba(8,10,24,0.35)'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(560 + hs.x, 900 + hs.y); ctx.rotate(-1.38 - 0.06 * hit);
    const ex = ttParoxysm(t, TT_EX.trapped); ex.tear = 1; ex.stream = 0.9; ex.lookX = 0.45 * Math.sin(t * 1.9); ex.lookY = -0.2; ex.wide = clamp(ex.wide + 0.2);
    ttFace(ctx, 0, -60, 1.9, E_, ex, LT_NIGHT, t, { night: true });
    ctx.restore();
    glow(ctx, 160, 1500, 500, '#ffb060', 0.25);
}, { post: { grade: 'rgba(40,40,110,0.24)' }, name: 'ECU tilted' });

// ---------------------------------------------------------------- 23 · THE NERVE, RUNAWAY (43.235 – 45.441)
shot(43.235, 45.441, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: lerp(-40, 60, u), y: lerp(260, 120, u), z: lerp(1.05, 1.22, u), r: 0.01 * Math.sin(lt * 3) };
    ttNerveM(ctx, t, cam, { u, mode: 'runaway' });
    flash(ctx, 0.25 * pls([43.235], t, 0.08) + 0.15 * chatterK(t) * (0.5 + 0.5 * Math.sin(t * 70)), '255,90,60');
}, { post: { grade: 'rgba(110,30,40,0.14)', grain: 0.06 }, name: 'nerve runaway' });

// ---------------------------------------------------------------- 24 · BREATHING: NORMAL, THEN LOCKED (45.441 – 48.971)
shot(45.441, 48.971, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: 0, y: lerp(60, 160, u), z: lerp(1.0, 1.1, u), r: 0 };
    const lock = smooth(span(t, LOCK_T, LOCK_T + 0.15)), b = c_breath(t), tr = [];
    for (let i = 0; i < 60; i++) { const tt = t - 3 + i * 3 / 59; tr.push(tt < 45.441 ? 0.5 : c_breath(tt) + (tt > LOCK_T ? 0.03 * Math.sin(tt * 47) : 0)); }
    ttChestM(ctx, t, cam, { breath: b, lock, dBreath: t < LOCK_T ? Math.sin(TAU * (t - 45.441) / 1.765) : 0, trace: tr });
    flash(ctx, 0.25 * pls([45.441, LOCK_T], t, 0.08), '255,110,80');
}, { post: { grade: 'rgba(30,40,110,0.16)', grain: 0.06 }, name: 'breathing' });

// ---------------------------------------------------------------- 25 · LENA AT THE DOOR; ANNA HOLDS HER BACK (48.971 – 50.846)
const LENA_N = Object.assign({}, LENA, { colors: { dress: '#e4dccb', apron: '#e4dccb', stockings: '#e4dccb', boots: '#d8b8a0' } });
shot(48.971, 50.846, (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 330 - lt * 20, z: 1.55 + lt * 0.05, r: 0 }, hit = Math.exp(-lt / 0.15);
    roomBG(ctx, t, { x: -300, y: 0, z: 1.4 }, 'doorbg', 6, { candle: 0.6 });
    ctx.fillStyle = 'rgba(6,8,20,0.45)'; ctx.fillRect(0, 0, W, H);
    layer(ctx, cam, 1.0, () => {
        // the doorway: a dark passage, the frame of heavy timber, the threshold
        ctx.fillStyle = lg(ctx, 0, 400, 0, 1820, [[0, '#06060a'], [1, '#1a1410']]); ctx.fillRect(250, 420, 580, 1400);
        ttBeam(ctx, 200, 380, 60, 1460, '#3a2414', 0.4, 2, true); ttBeam(ctx, 820, 380, 60, 1460, '#3a2414', 0.4, 3, true); ttBeam(ctx, 180, 340, 720, 70, '#3a2414', 0.5, 4);
        ctx.fillStyle = '#2a1a10'; ctx.fillRect(200, 1800, 680, 40);
        // Anna comes out of the dark behind her and pulls her back into her arms (on the hit)
        const pull = smooth(span(lt, 0.0, 0.5));
        const exA = ttMix(TT_EX.grief, { lookY: 0.6, lookX: 0.1 }, 1); exA.yaw = 0.1;
        fig(ctx, 600 + 30 * pull, 1800, 1.0, ANNA, ttIdlePose(t, { dir: -1, turn: 0.15, ex: exA, handN: [lerp(40, 120, pull), lerp(300, 290, pull)], handF: [lerp(-30, 30, pull), lerp(300, 300, pull)], over: { lean: 0.12 * pull } }), Object.assign({}, LT_CANDLE, { x: 0.3 }), t, 0);
        // Lena in her nightdress with the candle, looking toward the bed (camera left); she flinches on the hit
        const exL = ttMix(TT_EX.fear, { lookX: -0.45, wide: 1, tear: 0.6 }, 1); exL.yaw = -0.25 + 0.3 * pull; exL.lookX = lerp(-0.45, 0.2, pull);
        const L = fig(ctx, 520 + 60 * pull, 1800, 1.0, LENA_N, ttIdlePose(t, { dir: -1, turn: 0.3, ex: exL, handN: [50, 190], handF: [10, 200], over: { lean: -0.06 * pull - 0.05 * hit } }), Object.assign({}, LT_CANDLE, { x: 0.2 }), t, 0);
        const hp = L && L.hand ? [(L.hand[0] + L.handF[0]) / 2, (L.hand[1] + L.handF[1]) / 2] : [560, 1300];
        c_candle(ctx, hp[0], hp[1] - 10, 0.28, t, 1, 0);
        glow(ctx, hp[0], hp[1] - 150, 300, '#ffc27a', 0.14);
    });
}, { post: { grade: 'rgba(40,40,110,0.2)' }, name: 'doorway' });

// ---------------------------------------------------------------- 26 · THE DOCTOR AT THE WINDOW; THE CANDLE IS SNUFFED (50.846 – 52.941)
shot(50.846, 52.941, (ctx, lt, t, dur) => {
    const out = t >= 52.5, d = t - 52.5;
    ctx.fillStyle = '#0a0c18'; ctx.fillRect(0, 0, W, H);
    // the window: night sky, the moon, the mullions, a thin curtain; moonlight falls across the wall
    ctx.fillStyle = lg(ctx, 0, 160, 0, 1150, [[0, '#0a1430'], [1, '#2a3a68']]); ctx.fillRect(560, 160, 460, 990);
    ttClouds(ctx, t, 560, 1020, 200, 700, '#3a4a78', 0.4, 5, 5); glow(ctx, 850, 380, 220, '#c8d8ff', 0.5); ctx.fillStyle = '#eef2ff'; ellipse(ctx, 850, 380, 52, 52); ctx.fill();
    ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 26; ctx.strokeRect(560, 160, 460, 990); ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(790, 160); ctx.lineTo(790, 1150); ctx.moveTo(560, 650); ctx.lineTo(1020, 650); ctx.stroke();
    ctx.fillStyle = 'rgba(90,40,50,0.8)'; ctx.beginPath(); ctx.moveTo(1000, 120); ctx.quadraticCurveTo(940, 600, 990, 1200); ctx.lineTo(1080, 1200); ctx.lineTo(1080, 120); ctx.closePath(); ctx.fill();
    ttShaft(ctx, [[560, 160], [1020, 160], [600, 1920], [-200, 1920]], '#a9bcff', 0.1);
    ctx.fillStyle = '#2a1e18'; ctx.fillRect(520, 1140, 540, 60);
    // the doctor: he turns from the window, takes off his pince-nez, lowers his head
    const off = smooth(span(lt, 0.45, 0.85)), low = smooth(span(lt, 0.9, 1.6)), D2 = off > 0.5 ? Object.assign({}, DOC, { glasses: null }) : DOC;
    const Lt = out ? LT_MOON : { x: -0.3, key: '#ffc27a', amb: '#141830', rim: '#a9bcff', rimK: 0.9, k: 0.9 };
    const ex = ttMix(TT_EX.grave, { browIn: 0.8, browUp: 0.35, lookY: 0.2 + 0.4 * low, squint: 0.3 * off }, 1); ex.yaw = 0.3 - 0.15 * low; ex.pitch = 0.14 * low; ex.blink = low > 0.9 ? 1 : 0;
    ttFace(ctx, 420, 880, 1.15, D2, ex, Lt, t);
    const hx = lerp(560, 470, off) + 80 * low, hy = lerp(1500, 820, smooth(span(lt, 0.2, 0.6))) + 500 * low;
    armHand(ctx, hx, hy, 1.0, -0.2, 1, DOC.skin, Lt, { curl: 0.55, spread: 0, armLen: 600 }, SL_DOC, '#ece6da');
    if (off > 0.5) { ctx.strokeStyle = '#c8b070'; ctx.lineWidth = 3; for (const o_ of [-22, 22]) { ellipse(ctx, hx + o_, hy - 70, 18, 14); ctx.stroke(); } }
    // the bedside candle in the foreground: snuffed on 52.5, a curl of smoke; the warm light dies
    soft(ctx, 'snuff', 3, c => c_candle(c, 160, 1820, 1.2, t, !out, 52.5));
    if (out) { ctx.fillStyle = `rgba(4,6,16,${0.35 * smooth(clamp(d / 0.12))})`; ctx.fillRect(0, 0, W, H); }
    else glow(ctx, 160, 1400, 700, '#ffb060', 0.18);
}, { post: { grade: 'rgba(30,40,120,0.24)' }, name: 'window snuff' });

// ---------------------------------------------------------------- 27 · TODAY (52.941 – 55.588)
// a separate, modern world: cold clean light, a clinic tray with the vaccine; the "TODAY" stamp
shot(52.941, 55.588, (ctx, lt, t, dur) => {
    const cam = { x: lt * 10, y: 430 - lt * 20, z: 1.15 + lt * 0.04, r: 0 };
    ttClinic(ctx, t, cam);
    layer(ctx, cam, 1.0, () => { for (const p of PINGS) if (t >= p && t < p + 0.5) glow(ctx, 420, 1270, 160, '#ffffff', 0.7 * Math.exp(-(t - p) / 0.12)); });
    // TODAY: a stamp that lands on the crash, then sits; a hairline rule
    const q = easeOut(clamp(lt / 0.18), 3), y = 300;
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(1.6 - 0.6 * q, 1.6 - 0.6 * q); ctx.globalAlpha = q; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.beginPath(); ctx.roundRect(-250, -86, 500, 172, 24); ctx.fill(); ctx.strokeStyle = '#2a8a8a'; ctx.lineWidth = 6; ctx.stroke();
    ctx.font = '800 118px Inter'; ctx.fillStyle = '#1e6e70'; ctx.fillText('TODAY', 0, 8); ctx.restore();
}, { post: { grade: 'rgba(120,170,190,0.08)', grain: 0.04, vig: 0.4 }, name: 'TODAY' });

// ---------------------------------------------------------------- 28 · THE INJECTION, THE PLASTER, THE NOD (55.588 – 58.235)
const MOM = Object.assign({}, ANNA, { name: 'mother', hair: 'bun', hairCol: '#2a1a12', seed: 101, age: 0.2, shirt: '#6a8aa8', collar: '#6a8aa8' });
const GIRL = Object.assign({}, LENA, { name: 'girl', hairCol: '#4a2a16', seed: 111, freckles: 0.15, shirt: '#e8a040', collar: '#e8a040' });
const GLOVE = { base: '#7ab0d8', dark: '#3a6a90', light: '#c8e4f8', lip: '#7ab0d8', lipL: '#7ab0d8', gum: '#7ab0d8' };
shot(55.588, 58.235, (ctx, lt, t, dur) => {
    soft(ctx, 'clin28', 6, c => ttClinic(c, t, { x: 120, y: -420, z: 1.3, r: 0 }));
    ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(0, 0, W, H);
    const inj = smooth(span(lt, 0.15, 0.4)) * (1 - smooth(span(lt, 0.75, 0.95))), plas = smooth(span(lt, 1.0, 1.25)), nod = smooth(span(lt, 1.6, 2.6));
    const nodP = Math.sin(clamp((lt - 1.6) / 1.0) * Math.PI * 2) * 0.1 * (nod > 0 && nod < 1 ? 1 : 0);
    // the mother behind, a hand on her daughter's shoulder; both nod at the end
    const exM = ttMix(TT_EX.grave, TT_EX.hope, 0.4 + 0.6 * nod); exM.yaw = -0.25; exM.lookX = -0.3; exM.lookY = 0.3; exM.pitch = nodP;
    ttFace(ctx, 800, 640, 0.95, MOM, exM, LT_CLIN, t);
    const exG = ttMix(ttMix(TT_EX.neutral, { browIn: 0.6, squint: 0.5, press: 0.6, lookX: -0.4, lookY: 0.4 }, inj), TT_EX.hope, plas); exG.yaw = 0.15; exG.pitch = nodP * 0.8;
    ttFace(ctx, 520, 760, 1.1, GIRL, exG, LT_CLIN, t);
    // her bare upper arm below the short sleeve; the nurse (off screen left): a quick injection, then a plaster
    ctx.fillStyle = ttLimbG(ctx, 300, 1110, 280, 1650, 60, GIRL.skin.base, 0.15, 0.5); tube(ctx, 300, 1110, 280, 1650, 70, 58, 4); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#e8a040'; tube(ctx, 318, 1090, 300, 1160, 96, 90, 3); ctx.fill(); ctx.stroke();
    if (plas > 0) { ctx.save(); ctx.translate(292, 1230); ctx.rotate(1.55); ctx.globalAlpha = plas; ctx.fillStyle = '#e8c8a0'; ctx.beginPath(); ctx.roundRect(-46, -20, 92, 40, 20); ctx.fill(); ctx.fillStyle = '#f4e0c4'; ctx.fillRect(-16, -14, 32, 28); ctx.strokeStyle = 'rgba(120,90,60,0.5)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
    if (inj > 0.01) { const sx = lerp(60, 258, inj), sy = 1240;   // the syringe body; its tip meets the arm at the edge (no needle shown)
        ctx.save(); ctx.translate(sx, sy); ctx.fillStyle = 'rgba(240,250,255,0.9)'; ctx.fillRect(-230, -18, 210, 36); ctx.strokeStyle = 'rgba(120,140,160,0.9)'; ctx.lineWidth = 3; ctx.strokeRect(-230, -18, 210, 36); ctx.fillStyle = '#2a8a8a'; ctx.fillRect(-244, -26, 14, 52); ctx.fillRect(-300 + 40 * inj, -7, 56, 14); ctx.fillStyle = '#c8d0d8'; ctx.fillRect(-20, -5, 20, 10); ctx.restore();
        ttHand(ctx, sx - 110, sy + 40, 0.8, 1.45, 1, GLOVE, LT_CLIN, { curl: 0.65, spread: 0, armLen: 500 }); }
    if (plas > 0 && plas < 1 || (lt > 1.0 && lt < 1.6)) ttHand(ctx, lerp(0, 200, smooth(span(lt, 0.9, 1.2))) - 200 * smooth(span(lt, 1.35, 1.6)), 1240, 0.8, 1.5, 1, GLOVE, LT_CLIN, { curl: 0.1, spread: 0, armLen: 500 });
}, { post: { grade: 'rgba(120,170,190,0.08)', grain: 0.04, vig: 0.45 }, name: 'injection' });

// ---------------------------------------------------------------- 29 · 1880 AGAIN: THE COLD, EMPTY FORGE (58.235 – 59.559)
function c_hammerLying(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.08); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, 0, -14, 0, 14, [[0, '#8a6a44'], [1, '#3a2614']]); ctx.beginPath(); ctx.roundRect(-10, -12, 330, 24, 10); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, -60, 0, 30, [[0, '#6a6c70'], [1, '#26282c']]); ctx.beginPath(); ctx.roundRect(-60, -64, 92, 84, 8); ctx.fill(); ctx.stroke(); ctx.restore(); }
shot(58.235, 59.559, (ctx, lt, t, dur) => {
    const cam = { x: 150 + lt * 20, y: 260, z: 1.25, r: 0 };
    ttForgeW(ctx, t, cam, { v: 'cold', anvil: false, fire: 0 });
    layer(ctx, cam, 1.0, () => {
        const as = 1.6, ax = 430, ay = 1730; contactShadow(ctx, ax + 30 * as, ay + 4, 220 * as, 0.7); ttAnvil(ctx, ax, ay, as, t, 0);
        c_hammerLying(ctx, ax + 30 * as - 120, ay - 274 * as - 12, 1.0);
        ctx.fillStyle = 'rgba(200,210,230,0.15)'; ellipse(ctx, ax + 60, ay - 274 * as - 20, 120, 6); ctx.fill();   // dust on the face
        // Lena walks in slowly from the right and stops, looking at the hammer
        const w = clamp(lt / 1.1), lx = lerp(1250, 960, easeOut(w, 1.5));
        const exL = ttMix(TT_EX.grief, { lookX: -0.5, lookY: 0.4 }, 1); exL.yaw = -0.3;
        const pose = w < 1 ? ttWalkPose(t * 0.8, { dir: -1, cad: 0.8, step: 150, ex: exL, turn: 0.4, armK: 0.5 }) : ttIdlePose(t, { dir: -1, turn: 0.4, ex: exL, handN: [30, 240], handF: [-20, 250] });
        fig(ctx, lx, 1740, 0.95, LENA, pose, LT_COLD, t);
    });
    ttForgeAir(ctx, t, cam, { v: 'cold' });
}, { post: { grade: 'rgba(60,80,120,0.3)' }, name: 'cold forge' });

// ---------------------------------------------------------------- 30 · THE MEMORY: LAUGHING AT THE ANVIL (59.559 – 61.765)
shot(59.559, 61.765, (ctx, lt, t, dur) => {
    const cam = { x: 130 + lt * 10, y: 120, z: 1.95 - lt * 0.04, r: 0 };
    ttForgeW(ctx, t, cam, { v: 'memory', anvil: false, fire: 1 });
    layer(ctx, cam, 1.0, () => {
        const laugh = smooth(span(lt, 0.1, 0.4)), bob = Math.abs(Math.sin((t - 59.559) * Math.PI / 0.441)) * laugh;
        const exE = ttMix(TT_EX.content, TT_EX.laugh, laugh); exE.bob = bob * 0.6; exE.lookX = 0.3; exE.lookY = 0.15;
        fig(ctx, 470, 1720, 0.98, E_, Object.assign(ttIdlePose(t, { turn: 0.45, ex: exE, handN: [220, 120], handF: [40, 300] }), { kneel: 1, tilt: 0.06 * bob }), LT_MEM, t);
        const exL = ttMix(TT_EX.content, TT_EX.laugh, laugh); exL.bob = bob; exL.lookX = -0.35; exL.lookY = -0.2;
        fig(ctx, 840, 1730, 0.98, LENA, ttIdlePose(t, { dir: -1, turn: 0.45, ex: exL, handN: [60, 120], handF: [-20, 200] }), LT_MEM, t);
    });
    ttForgeAir(ctx, t, cam, { v: 'memory' });
    // the memory glows at the edges (a golden bloom)
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W / 2, H * 0.45, 300, 1100, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(255,190,110,0.35)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: 'rgba(150,90,30,0.2)' }, name: 'memory' });

// ---------------------------------------------------------------- 31 · ECU: HIS GENUINE SMILE (61.765 – 63.529)
shot(61.765, 63.529, (ctx, lt, t, dur) => {
    const cam = { x: 60, y: -40, z: 1.8, r: 0 };
    soft(ctx, 'smilebg', 8, c => ttForgeW(c, t, cam, { v: 'memory', anvil: false, fire: 1 }));
    ctx.fillStyle = 'rgba(40,20,8,0.2)'; ctx.fillRect(0, 0, W, H);
    const ex = ttMix(TT_EX.content, TT_EX.laugh, 0.55 + 0.25 * Math.sin(lt * 2)); ex.lookX = -0.15; ex.lookY = 0.05; ex.yaw = -0.15; ex.blink = lt > 1.0 && lt < 1.08 ? 1 : 0;
    ttFace(ctx, 540, 800 - 10 * lt, 2.0 + 0.05 * lt, E_, ex, LT_MEM, t);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W / 2, H * 0.4, 300, 1100, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(255,190,110,0.3)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    ttMotes(ctx, t, 0, 0, W, H, 40, '#ffe8c0', 0.5, 7);
}, { post: { grade: 'rgba(150,90,30,0.18)' }, name: 'genuine smile' });

// ---------------------------------------------------------------- 32 · SMASH CUT: THE NIGHT RISUS, FROZEN (63.529 – 65.294)
// the final hit: the shot-1 framing, the risus at its worst, and then nothing moves (the face is evaluated at one
// fixed time); the frame drains of colour and settles into the darkness the film opens from (the loop seam)
shot(63.529, 65.294, (ctx, lt, t, dur) => {
    const T0 = 3.1, z = 1 + 0.05 * easeOut(clamp(lt / dur), 2);
    ctx.save(); ctx.translate(W / 2, H * 0.42); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.42);
    nightECU(ctx, T0, T0, hookFace(T0), { key: 'fin' });
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${0.7 * smooth(clamp(lt / 0.6))})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.fillStyle = `rgba(0,0,0,${0.55 * smooth(span(t, 64.6, 65.294))})`; ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(30,40,110,0.24)' }, name: 'final risus' });
