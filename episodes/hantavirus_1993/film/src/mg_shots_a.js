// ============================================================================
// PART A · 0 – 19.85 s : the hook, the dead queen, the new king, the rumors.
// Bars (0-based) of the approved track: hook 0-1, groove 2-3, drop_1 4-10.
// ============================================================================
'use strict';

// ---------------------------------------------------------------- the night plaza (shared by the hook and the finale)
// The capital's dancing ground below the Rova on its ridge. cam = parallax camera; o.ghost = ghost options
function plazaWorld(ctx, t, c, o = {}) {
    L(ctx, c, 0.25, () => skyMG(ctx, t, o.tod || 'night', { moonX: 870, moonY: 250, moonR: 64, nClouds: 5, cy0: 120 }));
    L(ctx, c, 0.45, () => { ridge(ctx, 1070, 150, 3, '#1e1634'); rova(ctx, 540, 1040, 0.4, t, { fog: '#2a1e48', fogK: 0.4, lit: 0.9 }); });
    L(ctx, c, 0.6, () => { ridge(ctx, 1190, 70, 7, '#160f26'); village(ctx, t, 1240, [-80, 90, 260, 820, 990, 1160], 0.42, { lit: 0.85, fog: '#22183c', fogK: 0.35, seed: 2 }); });
    if (o.ghost !== false) L(ctx, c, 0.8, () => ghostQueen(ctx, t, 540 + (o.gx || 0), o.gy ?? 1260, o.gs ?? 0.62, Object.assign({ a: 0.95 }, o.ghost || {})));
    L(ctx, c, 0.85, () => { merinaHouse(ctx, 80, 1420, 0.62, { t, seed: 31, lit: 0.9, side: 1, rich: true, fog: '#22183c', fogK: 0.15 }); merinaHouse(ctx, 1010, 1430, 0.6, { t, seed: 32, lit: 0.9, side: -1, fog: '#22183c', fogK: 0.15 });
        crowdTorches(ctx, t, 8, 1230, 0.62); groundMG(ctx, 1300, 1920, t, { top: '#2a1a22', bot: '#140a10', n: 0 });
        crowdField(ctx, t, [{ y: 1330, s: 0.3, n: 40, fogK: 0.5, light: 0.35 }, { y: 1400, s: 0.36, n: 34, fogK: 0.38, light: 0.45 }], { fog: '#1a1030', k: o.k ?? 1, styles: o.crowdStyles }); });
    L(ctx, c, 1.0, () => { crowdField(ctx, t, [{ y: 1500, s: 0.46, n: 26, fogK: 0.22, light: 0.55 }, { y: 1640, s: 0.6, n: 18, fogK: 0.1, light: 0.65 }], { fog: '#1a1030', seed: 3, k: o.k ?? 1, styles: o.crowdStyles });
        crowdTorches(ctx, t, 6, 1470, 0.85, { seed: 9 }); });
    L(ctx, c, 1.12, () => {
        crowdField(ctx, t, [{ y: 1830, s: 0.82, n: 9, light: 0.75 }], { seed: 5, k: o.k ?? 1, styles: o.crowdStyles });
        (o.leads || []).forEach(f => person(ctx, f.ch, f.pose, t, { shA: 0.5 }));
    });
}

// ---------------------------------------------------------------- 0.000 – 3.609  HOOK: the dancing night, the queen above, push to her face
shot(0, B(2), (ctx, tl, t) => {
    // continuous move: wide crowd -> tilt up the ghost -> her face on "queen" (3.16 s, the fiddles' answer)
    const u1 = easeInOut(span(t, 0.0, 1.8), 2), u2 = easeInOut(span(t, 1.5, 3.25), 3);
    const z = lerp(1.0, 1.18, u1) * lerp(1, 2.9, u2);
    const faceY = 1260 - 1468 * 0.62;                          // ghost face, world y (depth 0.8 layer)
    const cy = lerp(lerp(0, -60, u1), (faceY - H / 2) / 0.8 + 40, u2);
    const c = { x: Math.sin(t * 0.6) * 6, y: cy, z: z * (1 + decayFrom('frame', t, 0.12) * 0.01), r: 0 };
    const fr = 0.9 + 0.1 * Math.sin(t * 2);
    plazaWorld(ctx, t, c, {
        ghost: { a: lerp(0.6, 1, easeOut(span(t, 0, 1.0))), armUp: 0.15 + 0.3 * u2, lid: lerp(0.35, 0.7, easeOut(span(t, 3.08, 3.2), 2)), eyes: 1 + 2.5 * decayFrom('acc_answer', t, 0.5), pitch: lerp(0.1, -0.05, u2) },
        leads: [
            { ch: MGC.rasoa, pose: D(11, 230, 1990, 1.45, LT.torch, { move: 'wings' }) },
            { ch: mg(21, { male: true }), pose: D(12, 860, 2010, 1.4, LT.torchR, { move: 'stamp' }) },
        ],
    });
    // the frame drum hits (0, 0.9, 1.8, 2.7 s) shake the torchlight
    impactBloom(ctx, t, 0, '#b8a8ff', 0.25, 0.6);
    airMotes(ctx, t, 50, '#ffb060', 0.5, 4, [0, 900, W, 1000]);
}, { post: { grade: GRADES.ghost } });

// ---------------------------------------------------------------- 3.609 – 5.413  the queen on her throne (alive, 1861)
function throneRoom(ctx, t, c, o = {}) {
    L(ctx, c, 0.6, () => {
        fill(ctx, '#1a0a0c');
        ctx.fillStyle = lg(ctx, 0, 0, 0, 1700, [[0, '#2a0c12'], [1, '#4a1418']]); ctx.fillRect(-400, -400, 1880, 2300);
        for (let i = -3; i <= 3; i++) { const x = 540 + i * 260; ctx.fillStyle = lg(ctx, x - 40, 0, x + 40, 0, [[0, '#1a0c06'], [0.5, '#5a3418'], [1, '#1a0c06']]); ctx.fillRect(x - 36, -300, 72, 2200); ctx.strokeStyle = MGP.ink; ctx.lineWidth = 3; ctx.strokeRect(x - 36, -300, 72, 2200); }
        // red drapes with gold fringe
        [-1, 1].forEach(sd => { ctx.fillStyle = lg(ctx, 540 + sd * 540, 0, 540 + sd * 200, 0, [[0, '#4a0810'], [1, '#9a1824']]); ctx.beginPath(); ctx.moveTo(540 + sd * 700, -200); ctx.lineTo(540 + sd * 230, -200);
            for (let k = 0; k <= 8; k++) ctx.quadraticCurveTo(540 + sd * (230 + k * 12 + 30) + Math.sin(t * 1.3 + k) * 5, k * 220 + 110, 540 + sd * (240 + k * 14), (k + 1) * 220);
            ctx.lineTo(540 + sd * 700, 2000); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 4; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(540 + sd * (300 + k * 60), -200); ctx.lineTo(540 + sd * (320 + k * 64), 2000); ctx.stroke(); } });
        // canopy over the throne
        ctx.fillStyle = '#7a1018'; ctx.beginPath(); ctx.moveTo(230, 260); ctx.lineTo(850, 260); ctx.lineTo(800, 420); for (let k = 0; k <= 10; k++) ctx.quadraticCurveTo(800 - k * 57 - 28, 470, 800 - (k + 1) * 57 + 0, 420); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = MGP.gold; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(230, 262); ctx.lineTo(850, 262); ctx.stroke();
        ctx.fillStyle = MGP.gold; for (let k = 0; k < 11; k++) { ellipse(ctx, 260 + k * 56, 450, 8, 12); ctx.fill(); }
        // throne back (gilded, tall)
        ctx.fillStyle = lg(ctx, 0, 520, 0, 1500, [[0, '#ffe7a0'], [0.3, '#c8902e'], [1, '#6a3a10']]);
        ctx.beginPath(); ctx.moveTo(330, 1500); ctx.lineTo(330, 700); ctx.quadraticCurveTo(540, 470, 750, 700); ctx.lineTo(750, 1500); ctx.closePath(); ctx.fill(); ctx.strokeStyle = MGP.ink; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = '#8e1420'; ctx.beginPath(); ctx.moveTo(380, 1500); ctx.lineTo(380, 730); ctx.quadraticCurveTo(540, 560, 700, 730); ctx.lineTo(700, 1500); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,220,140,0.5)'; ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(540, 860, 40 + k * 14, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
        glow(ctx, 540, 620, 120, '#ffd27a', 0.4);
    });
    L(ctx, c, 0.9, () => {
        // candle stands left and right
        [[150, 1600], [930, 1600], [60, 1750], [1020, 1760]].forEach(([x, y], i) => { ctx.fillStyle = '#3a2410'; ctx.fillRect(x - 6, y - 420, 12, 420); ctx.fillStyle = MGP.gold; ctx.fillRect(x - 40, y - 430, 80, 12);
            for (let k = -1; k <= 1; k++) candle(ctx, x + k * 28, y - 432, 0.9, t + i, { flame: 1 + 0.3 * decayFrom('kick', t, 0.15) }); glow(ctx, x, y - 470, 260, '#ffb060', 0.35 * flick(t, i)); });
        (o.cast || []).forEach(f => person(ctx, f.ch, f.pose, t, { shA: 0.4 }));
    });
    L(ctx, c, 1.0, () => { if (o.front) o.front(); });
}
shot(B(2), B(3), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: -40, z: 1.12 }], [B(1), { x: 0, y: -120, z: 1.32 }]], tl, t, { kick: 0.004 });
    const qp = tt => { const p = P_({ x: 540, y: 1560, s: 1.05, kneel: 0.62, lean: -0.02, head: 0.03 * Math.sin(tt * 0.8), pitch: 0.08, yaw: lerp(0.35, 0.0, easeInOut(span(tt, 4.4, 4.75), 2)),
        armL: arm(-120, 120, -1), armR: arm(120, 120, 1), handL: { ...H_GRIP, rot: 0.3 }, handR: { ...H_GRIP, rot: -0.3 },
        lidL: lerp(0.8, 0.55, span(tt, 4.4, 4.8)), lidR: lerp(0.8, 0.55, span(tt, 4.4, 4.8)), browDown: 0.35 + 0.25 * span(tt, 4.4, 4.8), browIn: 0.15, lookX: lerp(0.6, 0, span(tt, 4.4, 4.75)), smile: 0, light: LT.candle });
        return life(p, tt, pers(101), {}); };
    throneRoom(ctx, t, c, {
        cast: [
            { ch: MGC.officer, pose: I(102, 120, 1900, 1.15, LT.candle, { style: 1, flip: false, over: { yaw: 0.4 } }) },
            { ch: mg(41, { male: false, age: 0.3, over: { cloth: '#4e2e52' } }), pose: I(103, 960, 1910, 1.15, LT.candle, { style: 1, flip: true, over: { yaw: -0.4, pitch: 0.15 } }) },
            { ch: MGC.queen, pose: qp },
        ],
        front: () => {   // throne armrests and the seat front over her lap (she is seated)
            [-1, 1].forEach(sd => { ctx.fillStyle = lg(ctx, 0, 1180, 0, 1600, [[0, '#ffe7a0'], [0.4, '#c8902e'], [1, '#5a300c']]); ctx.beginPath(); ctx.moveTo(540 + sd * 220, 1600); ctx.lineTo(540 + sd * 220, 1250); ctx.quadraticCurveTo(540 + sd * 250, 1200, 540 + sd * 290, 1215); ctx.lineTo(540 + sd * 290, 1600); ctx.closePath(); ctx.fill(); ctx.strokeStyle = MGP.ink; ctx.lineWidth = 3; ctx.stroke();
                ctx.fillStyle = '#fff0c0'; ellipse(ctx, 540 + sd * 272, 1222, 16, 16); ctx.fill(); });
            ctx.fillStyle = lg(ctx, 0, 1560, 0, 1920, [[0, '#2a0a10'], [1, '#12050a']]); ctx.fillRect(-200, 1580, 1480, 400);
            ctx.fillStyle = '#6a0e18'; ctx.fillRect(-200, 1590, 1480, 30); ctx.fillStyle = MGP.gold; for (let k = 0; k < 30; k++) ctx.fillRect(-200 + k * 50, 1598, 26, 6);
        },
    });
    impactBloom(ctx, t, B(2), '#ffcf90', 0.2, 0.4);
}, { post: { grade: GRADES.interior } });

// ---------------------------------------------------------------- 5.413 – 6.316  the funeral procession at dusk
shot(B(3), HB(3, 1), (ctx, tl, t) => {
    const c = cam([[0, { x: -60, y: 0, z: 1.05 }], [0.9, { x: 30, y: -10, z: 1.1 }]], tl, t, {});
    L(ctx, c, 0.3, () => skyMG(ctx, t, 'dusk', { sunX: 880, sunY: 1150, nClouds: 4 }));
    L(ctx, c, 0.5, () => { ridge(ctx, 1150, 260, 4, '#3a1630'); ridge(ctx, 1260, 140, 8, '#24102a'); village(ctx, t, 1250, [120, 300, 860], 0.3, { lit: 0.4, fog: '#3a1630', fogK: 0.5 }); });
    L(ctx, c, 0.8, () => { groundMG(ctx, 1260, 1920, t, { top: '#4a2026', bot: '#1a080c', grass: '#2a2a1a' }); figTree(ctx, 960, 1330, 520, t, '#1a1420', 4, '#ff9a60'); });
    L(ctx, c, 1.0, () => {
        const X0 = tt => -40 + (tt - B(3)) * 180;
        // mourners behind, lamba drawn over the head
        const mour = [mg(51, { male: false, over: { hat: 'veil', palla: '#ece2cc' } }), mg(52, { male: true, over: { hat: 'veil', palla: '#e2d8c2' } }), mg(53, { male: false, over: { hat: 'veil', palla: '#ece2cc' } })];
        mour.forEach((ch, i) => person(ctx, ch, Wk(60 + i, tt => X0(tt) - 120 - i * 150 + 40, 1480, 0.62, LT.dusk, { over: { pitch: 0.25, browIn: 0.6, lidL: 0.5, lidR: 0.5, armL: arm(-30, 60, -1), armR: arm(30, 66, 1), handL: H_REL, handR: H_REL } }), t, { shA: 0.35 }));
        // four bearers carry the bier on their shoulders; the body under the red silk lamba
        const bx = tt => X0(tt) + 330;
        const x = bx(t), y = 1620 - 0.8 * 800 + Math.sin(t / BEAT * Math.PI * 2) * 4;
        ctx.fillStyle = '#2a180c'; ctx.fillRect(x - 380, y - 10, 760, 16);
        ctx.fillStyle = lg(ctx, 0, y - 120, 0, y, [[0, '#c01e2a'], [1, '#6a0a12']]); ctx.beginPath(); ctx.moveTo(x - 300, y - 8); ctx.quadraticCurveTo(x - 280, y - 110, x - 120, y - 120); ctx.quadraticCurveTo(x + 60, y - 140, x + 230, y - 100); ctx.quadraticCurveTo(x + 300, y - 70, x + 310, y - 8);
        for (let k = 0; k <= 12; k++) ctx.lineTo(x + 310 - k * 51, y + 20 + (k % 2) * 10 + Math.sin(t * 4 + k) * 3); ctx.closePath(); ctx.fill(); ctx.strokeStyle = MGP.ink; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.strokeStyle = MGP.gold; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 300, y + 14); ctx.lineTo(x + 310, y + 14); ctx.stroke();
        const bearers = [mg(55, { male: true }), mg(56, { male: true }), mg(57, { male: true }), mg(58, { male: true })];
        bearers.forEach((ch, i) => person(ctx, ch, Wk(70 + i, tt => bx(tt) + (i - 1.5) * 170, 1620 + (i % 2) * 30, 0.8, LT.dusk, { over: { armR: arm(40, -210, 1), handR: H_GRIP, pitch: 0.12, browIn: 0.5 } }), t, { shA: 0.4 }));
        torchPole(ctx, x + 520, 1900, 520, t, 1.1, 5);
    });
}, { post: { grade: GRADES.blood } });

// ---------------------------------------------------------------- 6.316 – 7.218  the tomb is sealed (the stone slides on the tabor roll)
shot(HB(3, 1), B(4), (ctx, tl, t) => {
    const roll = evsIn('tabor', HB(3, 1) - 0.01, B(4)).map(e => e.t), n = roll.length;
    const k = n ? countEv('tabor', HB(3, 1) - 0.02, t) / n : span(t, HB(3, 1), B(4) - 0.05);
    const door = 0.45 + 0.55 * easeOut(clamp(k), 2);
    const c = cam([[0, { x: 0, y: -40, z: 1.0 }], [0.9, { x: 0, y: -120, z: 1.22 }]], tl, t, {});
    L(ctx, c, 0.3, () => skyMG(ctx, t, 'blood', { moonX: 760, moonY: 340, moonR: 84, nClouds: 4 }));
    L(ctx, c, 0.6, () => { ridge(ctx, 1260, 170, 9, '#1e0a16'); figTree(ctx, 90, 1460, 640, t, '#160a12', 3, '#ff7050'); figTree(ctx, 1000, 1480, 600, t, '#160a12', 6, '#ff7050'); });
    L(ctx, c, 0.85, () => { groundMG(ctx, 1450, 1920, t, { top: '#2a1016', bot: '#12060a', grass: '#2a1a14' }); royalTomb(ctx, 540, 1520, 0.78, t, { door, glowIn: 0.5 * (1 - door) }); });
    L(ctx, c, 1.05, () => {
        // mourners kneel before the tomb
        [[160, 1840, 51, 1], [880, 1850, 53, 0]].forEach(([x, y, sd, fl], i) => { const ch = mg(sd, { male: false, over: { hat: 'veil', palla: '#ece2cc' } });
            person(ctx, ch, tt => { const p = P_({ x, y, s: 0.9, kneel: 1, flip: !!fl, lean: 0.18 + 0.05 * Math.sin(tt * 3 + i), pitch: 0.4, yaw: fl ? -0.3 : 0.3, browIn: 0.8, lidL: 0.3, lidR: 0.3, light: LT.blood }); p.pray = true; return p; }, t, { shA: 0.4 }); });
        torchPole(ctx, 330, 1830, 300, t, 0.9, 2); torchPole(ctx, 760, 1840, 300, t, 0.9, 4);
    });
    if (door > 0.98) { const u = span(t, B(4) - 0.12, B(4)); smokeMG(ctx, t, 540, 1500, 300, 260, 0.4 * u, 3, '#8a6a6a'); }
}, { post: { grade: GRADES.blood } });

// ---------------------------------------------------------------- 7.218 – 9.023  DROP 1: Radama II is crowned (1862)
shot(B(4), B(5), (ctx, tl, t) => {
    const pull = easeOut(span(tl, 0, 1.2), 3);
    const c = cam([[0, { x: 0, y: 150, z: 2.4 }], [1.2, { x: 0, y: -60, z: 1.25 }, (u) => easeOut(u, 3)], [B(1), { x: 10, y: -40, z: 1.3 }]], tl, t, { punch: 0.02 });
    L(ctx, c, 0.3, () => { skyMG(ctx, t, 'gold', { sunX: 240, sunY: 800, nClouds: 5 }); });
    L(ctx, c, 0.5, () => { ridge(ctx, 1200, 200, 2, '#6a3a4a'); rova(ctx, 760, 1180, 0.36, t, { lit: 0, fog: '#a06a6a', fogK: 0.35 }); });
    L(ctx, c, 0.75, () => {
        groundMG(ctx, 1200, 1920, t, { top: '#7a4a32', bot: '#3a1e14', grass: '#4a4a24' });
        crowdField(ctx, t, [{ y: 1300, s: 0.34, n: 34, fogK: 0.3 }, { y: 1400, s: 0.42, n: 28, fogK: 0.18 }], { fog: '#a06a6a', seed: 21, k: 0.55 + 0.45 * pull });
        // the Merina royal flags (white and red) wave over the crowd on the beat
        for (let i = 0; i < 7; i++) { const x = 60 + i * 160, y = 1180 + (i % 2) * 40, wv = Math.sin(t * 4 + i) * 10 + kickEnv(t, 0.2) * 8;
            ctx.fillStyle = '#2a180c'; ctx.fillRect(x - 3, y, 6, 260);
            ctx.fillStyle = '#f2ece0'; ctx.beginPath(); ctx.moveTo(x + 3, y); ctx.quadraticCurveTo(x + 50, y + wv, x + 100, y + wv * 1.4); ctx.lineTo(x + 100, y + 30 + wv * 1.4); ctx.quadraticCurveTo(x + 50, y + 30 + wv, x + 3, y + 30); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#b0182a'; ctx.beginPath(); ctx.moveTo(x + 3, y + 30); ctx.quadraticCurveTo(x + 50, y + 30 + wv, x + 100, y + 30 + wv * 1.4); ctx.lineTo(x + 100, y + 60 + wv * 1.4); ctx.quadraticCurveTo(x + 50, y + 60 + wv, x + 3, y + 60); ctx.closePath(); ctx.fill(); }
    });
    L(ctx, c, 1.0, () => {
        crowdField(ctx, t, [{ y: 1640, s: 0.62, n: 14 }], { seed: 22, k: 0.6 + 0.4 * pull });
        const kp = tt => { const P0 = pers(120); const raise = accent('clap', tt, { antic: 0.12, decay: 0.3, dip: 0.2 });
            const up = clamp(easeOut(span(tt, B(4) + 0.85, B(4) + 1.1), 2));
            const p = P_({ x: 540, y: 1930, s: 1.15, lean: -0.02, head: 0, pitch: -0.08, yaw: 0.05, armL: arm(-110, 150, -1), armR: arm(lerp(110, 150, up), lerp(150, -260, up) - Math.max(0, raise) * 20 * up, 1), handL: H_REL, handR: up > 0.5 ? H_OPEN : H_REL,
                lidL: 0.85, lidR: 0.85, smile: 0.35 + 0.3 * up, browOut: 0.3, light: LT.gold }); p.hat = 'crown'; return life(p, tt, P0, {}); };
        person(ctx, MGC.king, kp, t, { shA: 0.45 });
        // two officers flank him
        person(ctx, MGC.officer, I(121, 120, 1990, 1.1, LT.gold, { style: 0, over: { yaw: 0.35, armR: arm(40, -230, 1), handR: H_GRIP } }), t);
        person(ctx, MGC.minister, I(122, 980, 2000, 1.1, LT.gold, { style: 3, flip: true, over: { yaw: -0.35 } }), t);
    });
    // gold burst at the moment of the crowning (the drop)
    const g = Math.exp(-Math.max(0, t - B(4)) / 0.5);
    glow(ctx, 540, 960 - 380 * (1 - pull) * 0, 900, '#ffd27a', 0.55 * g);
    godRays(ctx, 540, 600, 14, 900, t, '#ffe2a0', 0.18 * g + 0.05, TAU, t * 0.1, 3);
    airMotes(ctx, t, 70, '#ffe0a0', 0.7, 8, [0, 0, W, H], -0.5);
}, { post: { grade: GRADES.gold } });

// ---------------------------------------------------------------- 9.023 – 10.827  foreign visitors at the palace gate
shot(B(5), B(6), (ctx, tl, t) => {
    const c = cam([[0, { x: 60, y: -40, z: 1.08 }], [B(1), { x: -30, y: -60, z: 1.16 }]], tl, t, {});
    L(ctx, c, 0.3, () => skyMG(ctx, t, 'gold', { sunX: 900, sunY: 900, nClouds: 4, cseed: 4 }));
    L(ctx, c, 0.55, () => { ridge(ctx, 1150, 120, 5, '#7a4a52'); rova(ctx, 540, 1150, 0.55, t, { lit: 0.2, fog: '#b07a6a', fogK: 0.25, palisade: false }); });
    L(ctx, c, 0.8, () => {
        groundMG(ctx, 1260, 1920, t, { top: '#8a5236', bot: '#4a2416', grass: '#5a5a2a', path: [540, 540] });
        // the palisade and its gate posts (the gate stands open)
        for (let i = -16; i <= 16; i++) { if (Math.abs(i) < 3) continue; const px = 540 + i * 44, ph = 230 + hash(i) * 30; ctx.fillStyle = '#3a2414'; ctx.beginPath(); ctx.moveTo(px - 18, 1330); ctx.lineTo(px - 18, 1330 - ph); ctx.lineTo(px, 1330 - ph - 30); ctx.lineTo(px + 18, 1330 - ph); ctx.lineTo(px + 18, 1330); ctx.closePath(); ctx.fill(); ctx.strokeStyle = MGP.ink; ctx.lineWidth = 2.5; ctx.stroke(); }
        [-1, 1].forEach(sd => { ctx.fillStyle = '#2a180c'; ctx.fillRect(540 + sd * 130 - 22, 1330 - 380, 44, 380); ctx.fillStyle = MGP.gold; ctx.fillRect(540 + sd * 130 - 28, 1330 - 400, 56, 22); });
        ctx.fillStyle = '#2a180c'; ctx.fillRect(400, 1330 - 400, 280, 26);
        crowdField(ctx, t, [{ y: 1380, s: 0.3, n: 10, x0: 300, x1: 780, fogK: 0.25 }], { seed: 31, k: 0.3, mood: 'still' });
    });
    L(ctx, c, 1.0, () => {
        // the visitors walk in, their steps on the kicks; the missionary bows on the half bar, the trader lifts his hat on the clap
        const bow = easeInOut(span(t, HB(5, 1) - 0.15, HB(5, 1) + 0.25), 2) * (1 - easeInOut(span(t, HB(5, 1) + 0.6, HB(5, 1) + 0.9), 2));
        const stopAt = HB(5, 1) - 0.2;
        const xm = tt => 780 + 160 * (1 - easeOut(span(tt, B(5), stopAt), 1.4)), xt = tt => 960 + 170 * (1 - easeOut(span(tt, B(5), stopAt), 1.4));
        person(ctx, MGC.trader, tt => { const p = Wk(131, xt, 1760, 0.95, LT.gold, { dir: -1 })(tt); p.flip = true; p.yaw = -0.35;
            const lift = accent('clap', tt, { antic: 0.12, decay: 0.3, dip: 0.1 }); if (tt > stopAt) { Object.assign(p, { footL: [-34, 0], footR: [34, 0], bob: 0 }); }
            if (tt > HB(5, 1)) { p.armR = arm(70, -170 - Math.max(0, lift) * 30, 1); p.handR = H_GRIP; p.hat = 'none'; p.prop = { after: (cx, B2) => { cx.save(); const h = V.add(B2.shR, [40, -150]); cx.translate(h[0], h[1]); cx.fillStyle = '#3a2e26'; cx.strokeStyle = MGP.ink; cx.lineWidth = 2; cx.beginPath(); cx.ellipse(0, 0, 70, 14, 0.3, 0, TAU); cx.fill(); cx.stroke(); cx.fillRect(-40, -110, 80, 104); cx.strokeRect(-40, -110, 80, 104); cx.restore(); } }; }
            p.smile = 0.5; return p; }, t);
        person(ctx, MGC.missionary, tt => { const p = Wk(132, xm, 1820, 1.0, LT.gold, { dir: -1 })(tt); p.flip = true; p.yaw = -0.3;
            if (tt > stopAt) Object.assign(p, { footL: [-30, 0], footR: [30, 0], bob: 0 });
            p.lean = (p.lean || 0) + 0.25 * bow; p.pitch = (p.pitch || 0) + 0.3 * bow; p.armL = arm(-60, 60, -1); p.armR = arm(40, 40, 1); p.handL = { ...H_GRIP, prop: 'book' }; p.smile = 0.3; return p; }, t);
        // the king, seen from behind at the left, opens his hand to them
        person(ctx, MGC.king, tt => { const op = easeOut(span(tt, HB(5, 1), HB(5, 1) + 0.3), 2);
            const p = P_({ x: 210, y: 1990, s: 1.3, yaw: 0.55, head: 0.05, pitch: 0, armL: arm(-110, 160, -1), armR: arm(lerp(110, 230, op), lerp(160, 10, op), 1), handL: H_REL, handR: op > 0.4 ? H_OPEN : H_REL, smile: 0.5, light: LT.gold });
            return life(p, tt, pers(133), { lookAt: 0.8 }); }, t, { shA: 0.4 });
    });
}, { post: { grade: GRADES.gold } });

// ---------------------------------------------------------------- 10.827 – 12.632  the elders are troubled
shot(B(6), B(7), (ctx, tl, t) => {
    const c = cam([[0, { x: -20, y: -80, z: 1.25 }], [B(1), { x: 20, y: -120, z: 1.45 }]], tl, t, { kick: 0.003 });
    L(ctx, c, 0.3, () => skyMG(ctx, t, 'dusk', { sunX: 980, sunY: 1100, nClouds: 3, cseed: 7 }));
    L(ctx, c, 0.55, () => { ridge(ctx, 1180, 160, 6, '#3a1830'); rova(ctx, 860, 1150, 0.3, t, { lit: 0.9, fog: '#4a2034', fogK: 0.3 });
        // the new European-style house going up beside the palace (scaffold) — the changing kingdom
        ctx.fillStyle = '#6a3a2a'; ctx.fillRect(220, 1000, 180, 150); ctx.strokeStyle = '#2a1408'; ctx.lineWidth = 4; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(200 + i * 50, 1150); ctx.lineTo(200 + i * 50, 940); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(190, 990); ctx.lineTo(420, 990); ctx.moveTo(190, 1060); ctx.lineTo(420, 1060); ctx.stroke(); });
    L(ctx, c, 0.8, () => { groundMG(ctx, 1250, 1920, t, { top: '#4a2420', bot: '#1e0c0c' }); tamboho(ctx, -100, 1180, 1330, 110); });
    L(ctx, c, 1.0, () => {
        const shake = tt => accent('clap', tt, { antic: 0.08, decay: 0.2, dip: 0.3 });
        person(ctx, MGC.elder2, tt => { const p = P_({ x: 330, y: 1960, s: 1.35, yaw: 0.45, pitch: 0.12, head: Math.sin(tt * 9) * 0.06 * Math.max(0, shake(tt)), browIn: 0.7, browDown: 0.5, lidL: 0.6, lidR: 0.6, lookX: 0.8,
            armL: arm(-40, 40, -1), armR: arm(40, 46, 1), handL: H_REL, handR: H_REL, light: LT.dusk }); return life(p, tt, pers(141), { lookAt: 0.8 }); }, t);
        person(ctx, MGC.elder, tt => { const sh = shake(tt); const p = P_({ x: 760, y: 1990, s: 1.45, flip: true, yaw: -0.4, pitch: 0.05, head: -0.1 * Math.max(0, sh) + Math.sin(tt * 7) * 0.05 * Math.max(0, sh), browIn: 0.8, browDown: 0.6, lidL: 0.55, lidR: 0.55, lookX: -0.7, mouthOpen: 0.1 + 0.15 * Math.max(0, sh),
            armL: arm(-80, 120, -1), armR: arm(110, -60, 1), handL: H_REL, handR: { ...H_GRIP, prop: 'staff' }, light: LT.dusk }); return life(p, tt, pers(142), { lookAt: -0.8 }); }, t);
    });
    airMotes(ctx, t, 30, '#ffb080', 0.35, 12, [0, 0, W, H], 0.3);
}, { post: { grade: GRADES.blood } });

// ---------------------------------------------------------------- the night village (rumors)
function nightVillage(ctx, t, c, o = {}) {
    L(ctx, c, 0.25, () => skyMG(ctx, t, 'night', { moonX: o.moonX ?? 200, moonY: 300, moonR: 58, nClouds: 5, cseed: 3 }));
    L(ctx, c, 0.5, () => { ridge(ctx, 1150, 180, 11, '#1a1430'); terraces(ctx, -200, 1280, 1150, 1260, 4, t, { sky: '#4a3a7a', soil: '#141a20', edge: '#2a3040' }); });
    L(ctx, c, 0.7, () => { village(ctx, t, 1320, [40, 250, 470, 700, 930, 1130], 0.52, { lit: 0.9, fog: '#1c1632', fogK: 0.25, seed: 5 }); figTree(ctx, 560, 1330, 400, t, '#121a1a', 8, '#8a90d0'); });
    L(ctx, c, 0.85, () => { groundMG(ctx, 1330, 1920, t, { top: '#24161e', bot: '#0e080c', grass: '#1e2a20' }); if (o.mid) o.mid(); });
    L(ctx, c, 1.0, () => { if (o.front) o.front(); });
}
// 12.632 – 14.436  whispers by the torch
shot(B(7), B(8), (ctx, tl, t) => {
    const c = cam([[0, { x: 20, y: -260, z: 1.55 }], [B(1), { x: -20, y: -290, z: 1.7 }]], tl, t, { kick: 0.003 });
    const dart = tt => { const k = countEv('clap', B(7), tt); return [0.8, -0.6, 0.9, -0.3, 0.7][k % 5]; };
    nightVillage(ctx, t, c, { front: () => {
        torchPole(ctx, 860, 1880, 600, t, 1.2, 7);
        person(ctx, mg(81, { male: false, age: 0.6, over: { cloth: '#3a4a6e' } }), tt => { const p = P_({ x: 770, y: 1990, s: 1.25, flip: true, yaw: -0.4, lean: -0.08, pitch: 0.05, browIn: 0.5, lidL: 0.75, lidR: 0.75, lookX: -0.9, mouthOpen: 0.05,
            armL: arm(-40, 50, -1), armR: arm(40, 50, 1), handL: H_REL, handR: H_REL, light: LT.torchR }); return life(p, tt, pers(181), {}); }, t);
        person(ctx, mg(82, { male: false, age: 0.15, over: { cloth: '#7a2a22' } }), tt => { const p = P_({ x: 290, y: 1940, s: 1.3, yaw: 0.45, lean: 0.12, pitch: 0.1, browIn: 0.7, browOut: 0.2, lidL: 1.1, lidR: 1.1, lookX: dart(tt),
            mouthOpen: 0.12 * Math.abs(Math.sin(tt * 11)), armL: arm(30, -40, -1), armR: arm(120, -150, 1), handL: H_REL, handR: { ...H_CUP, rot: 0.3 }, light: LT.torchR }); return life(p, tt, pers(182), {}); }, t);
        person(ctx, mg(83, { male: false, age: 0.35, over: { cloth: '#2e4a3a' } }), tt => { const p = P_({ x: 560, y: 2020, s: 1.45, flip: true, yaw: -0.5, lean: -0.1, pitch: 0.14, browIn: 0.6, lidL: 1.15, lidR: 1.15, lookX: -dart(tt) * 0.6,
            armL: arm(-30, 30, -1), armR: arm(30, 36, 1), handL: H_REL, handR: H_REL, light: LT.torch }); return life(p, tt, pers(183), {}); }, t);
    } });
    airMotes(ctx, t, 40, '#ffa040', 0.6, 3, [600, 900, 480, 1000]);
}, { post: { grade: GRADES.night } });
// 14.436 – 16.241  the smoke of the fire takes her shape over the roofs (their belief)
shot(B(8), B(9), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: 60, z: 1.0 }], [B(1), { x: 0, y: -170, z: 1.08 }]], tl, t, {});
    const form = easeInOut(span(t, B(8) + 0.2, B(9) - 0.3), 2);
    nightVillage(ctx, t, c, { moonX: 880, mid: () => {
        ghostQueen(ctx, t, 560, 1340, 0.6, { a: form * 0.85, armUp: 0.35, lid: 0.25, eyes: form, core: 0.55 });
        smokeMG(ctx, t, 560, 1400, 200, 900, 0.7, 4, '#8a7aa0');
        firePit(ctx, 560, 1520, 1.4, t, 1.2, 3); glow(ctx, 560, 1480, 420, '#ff8a30', 0.5 * flick(t, 2));
        crowdField(ctx, t, [{ y: 1560, s: 0.4, n: 18, x0: 120, x1: 1000, light: 0.7, lx: 0 }], { seed: 41, mood: 'still' });
    }, front: () => {
        // villagers in the foreground point up at the sky
        [[170, 1960, 91, 0], [930, 1980, 92, 1]].forEach(([x, y, sd, fl]) => person(ctx, mg(sd), tt => { const p = P_({ x, y, s: 1.0, flip: !!fl, yaw: fl ? -0.6 : 0.6, pitch: -0.35, browIn: 0.7, browOut: 0.6, lidL: 1.3, lidR: 1.3, lookY: -1, mouthOpen: 0.3,
            armL: arm(-60, 90, -1), armR: arm(150, -330, 1), handL: H_REL, handR: H_POINT, light: LT.torch }); return life(p, tt, pers(sd), {}); }, t));
    } });
}, { post: { grade: GRADES.ghost } });
// 16.241 – 17.594  faces looking up, lit by the torch below and the cold light above
shot(B(9), 17.594, (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: 200, z: 1.7 }], [1.35, { x: 0, y: 220, z: 1.85 }]], tl, t, { kick: 0.004 });
    const turn = tt => { const k = countEv('clap', B(9) - 0.01, tt); return k; };
    L(ctx, c, 0.4, () => { fill(ctx, '#0c0818'); glow(ctx, 540, 200, 900, '#6a4ac8', 0.5); smokeMG(ctx, t, 540, 600, 900, 800, 0.6, 9, '#7a6ab0'); });
    L(ctx, c, 1.0, () => {
        const Lg = { x: 0.2, warm: '#ffa050', rim: '#b8a8ff', k: 1.1, cool: '#0c0620' };
        [[260, 1990, 201, 0.4, 0], [560, 2080, 202, 0.0, 1], [840, 2010, 203, -0.4, 2]].forEach(([x, y, sd, yw, i]) => {
            const ch = mg(sd, { male: i === 1, age: i === 2 ? 0.75 : 0.2 });
            person(ctx, ch, tt => { const k = turn(tt), tk = easeOut(span(tt, lastEv('clap', tt), lastEv('clap', tt) + 0.15), 2);
                const look = i === 1 ? 0 : (k + i) % 2 ? yw : -yw * 0.4;
                const p = P_({ x, y, s: 1.35, yaw: look, pitch: -0.35 + 0.04 * Math.sin(tt * 2 + i), browIn: 0.8, browOut: 0.7, lidL: 1.35, lidR: 1.35, lookY: -1, lookX: look * 0.5, mouthOpen: 0.2 + 0.1 * i,
                    armL: arm(-40, 40, -1), armR: arm(40, 46, 1), handL: H_REL, handR: H_REL, light: Lg }); return p; }, t, { shadow: false });
        });
    });
}, { post: { grade: GRADES.ghost } });
// 17.594 – 17.820 the toms: a torch flares;  17.820 – 18.045 a hand slams the shutters
shot(17.594, 17.820, (ctx, tl, t) => {
    fill(ctx, '#0a0608'); const k = 1 + 0.8 * decayFrom('tom', t, 0.1);
    ctx.save(); ctx.translate(540, 1400); ctx.scale(3.2, 3.2); ctx.fillStyle = '#1a0e08'; ctx.fillRect(-8, 0, 16, 200); flame(ctx, 0, 0, 40 * k, 140 * k, t * 1.5, 1, 4); ctx.restore();
    glow(ctx, 540, 1100, 900, '#ff8a30', 0.6 * k); embersUp(ctx, 540, 1000, 300, 900, t, 1.5, 30, 3);
}, { post: { grade: GRADES.torch } });
shot(17.820, B(10), (ctx, tl, t) => {
    const u = easeIn(span(tl, 0, 0.1), 2);
    fill(ctx, '#140c10'); ctx.fillStyle = '#ffb050'; ctx.fillRect(240, 500, 600, 800); glow(ctx, 540, 900, 600, '#ffb050', 0.6 * (1 - u));
    // two wooden shutters swing shut (one per tom hit)
    [-1, 1].forEach(sd => { const a = (sd < 0 ? u : easeIn(span(tl, 0.05, 0.16), 2)); const w = 300 * a;
        ctx.fillStyle = '#3a2214'; ctx.fillRect(sd < 0 ? 240 : 840 - w, 500, w, 800); ctx.strokeStyle = MGP.ink; ctx.lineWidth = 4; ctx.strokeRect(sd < 0 ? 240 : 840 - w, 500, w, 800); });
    ctx.fillStyle = '#2a180c'; ctx.fillRect(200, 470, 680, 30); ctx.fillRect(200, 1300, 680, 30); ctx.fillRect(200, 470, 40, 860); ctx.fillRect(840, 470, 40, 860);
    hand(ctx, 840 - 300 * easeIn(span(tl, 0.05, 0.16), 2), 900, 1.4, -Math.PI / 2 - 0.2, -1, { base: '#8a5a3a', dark: '#3a2014', light: '#b8845a' }, LT.torch, { curl: 0.2, spread: 0.1, armLen: 500 });
}, { post: { grade: GRADES.torch } });
// 18.045 – 19.850 the turnaround bell: her eyes open
shot(B(10), B(11), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: -170, z: 2.3 }], [B(1), { x: 0, y: -190, z: 2.6 }]], tl, t, { kick: 0 });
    L(ctx, c, 0.3, () => { fill(ctx, '#080412'); glow(ctx, 540, 900, 1100, '#3a2a7a', 0.6); smokeMG(ctx, t, 540, 1300, 1000, 1200, 0.8, 12, '#6a5aa0'); });
    const open = easeOut(span(t, B(10), B(10) + 0.25), 2);
    L(ctx, c, 1.0, () => ghostQueen(ctx, t, 540, 2310, 1.0, { a: 1, lid: lerp(0.0, 0.62, open), eyes: 0.4 + 1.6 * open, yaw: lerp(0.4, 0, easeInOut(span(t, HB(10, 1) - 0.1, HB(10, 1) + 0.3), 2)), pitch: 0.0, core: 0.9, armUp: 0.0, browDown: 0.5 }));
    airMotes(ctx, t, 40, '#c8b8ff', 0.5, 6);
}, { post: { grade: GRADES.ghost } });
