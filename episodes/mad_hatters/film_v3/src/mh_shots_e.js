// ============================================================================
// THE MAD HATTERS · years later, and the end (47.273 – 60.0 s)
//  G1 47.273 – 49.091 FALSE RELIEF (major). Evening, the family table, years later. The old hatter (grey, stage 4)
//                     lifts his spoon; it shakes and the soup falls back. His grown daughter watches. On the shelf
//                     behind them, sharp while they are soft, the little hat with the red ribbon (rack focus to them).
//  G2 49.091 – 50.000 ECU: the spoon in his trembling fist over the bowl, the soup spilling, framed exactly like the
//                     young hands that tied the ribbon.
//  G3 50.000 – 50.909 MATCH CUT: the same framing, years before: the young steady hands tie the red bow (B1 itself).
//  G4 50.909 – 52.727 Back: her hand closes over his, steadies the spoon and brings it to his mouth; he eats; his
//                     eyes close; she smiles through tears.
//  G5 52.727 – 53.636 Wide, through the shelf: the red-ribbon hat sharp in the foreground; the two of them at the
//                     lamplit table behind it.
//  H1 53.636 – 56.364 The 1941 newspaper spins in and slams down on the drop (54.545); the camera reads it.
//  H2 56.364 – 57.273 The final run: workers in a hat factory cheer and toss their hats in the air.
//  H3 57.273 – 60.000 The dark workshop: the old hat with the red ribbon and the pocket watch ticking beside it.
//                     MAD AS A HATTER slams on the final hit (58.18); the light dies to the opening's night (loop).
// ============================================================================
'use strict';
const MH_LT_EVE = { x: -0.55, key: '#ffc888', amb: '#2a1a14', rim: '#ffd8a0', rimK: 0.85, k: 1 };
// the spoon hand, framed like B1's right hand (so the match cut lines up)
function mhB1RightHand() {
    const hs = 1.55, aR = Math.PI + 0.75, tip = [880, 1010], o = MH_ROT(aR, 150 * hs, -35 * hs); return { x: tip[0] - o[0], y: tip[1] - o[1], ang: aR, s: hs };
}
function mhSpoonHand(ctx, t, k, o = {}) {
    const S = MH_SKIN.hatterOld, R = mhB1RightHand(), tr = mhTremor(t, k, 1, 61);
    const x = R.x + tr.wristY * 6 + (o.dx || 0), y = R.y + tr.wristY * 4 + (o.dy || 0), ang = R.ang + tr.wrist * 3 + (o.da || 0);
    MH_ARM(ctx, x, y, ang, 360, S);
    const H = { x, y, ang, s: R.s, flip: true, skin: S, curl: [1.25, 1.35, 1.4, 1.3].map((c, i) => c + tr.fingers[i] * 1.2), tcurl: 0.6, tang: -0.15, spread: 0 };
    const p = mhHandTips(H).pinch, bowl = [p[0] - 300 + (o.bx || 0), p[1] + 120 + (o.by || 0)], d = Math.atan2(p[1] - bowl[1], p[0] - bowl[0]);
    b5Hand(ctx, Object.assign({}, H, { only: 'body' }));
    mhSpoon(ctx, bowl[0], bowl[1], 1.2, d + Math.PI + Math.PI, o.soup ?? 0.6);
    b5Hand(ctx, Object.assign({}, H, { only: 'thumb' }));
    return { H, bowl, tr };
}
// ---------------------------------------------------------------- G1 · the table, years later (47.273 – 49.091)
shot(MH_B(27), MH_B(28), (ctx, lt, t) => {
    const u = clamp(lt / 1.818), rack = easeInOut(span(t, 47.5, 48.3), 2), lift = easeInOut(span(t, 47.9, 48.5), 2), spill = clamp((t - 48.45) / 0.5), tr = mhTremor(t, 1, lift, 63);
    const cam = { x: 0, y: 0, z: 1.02 + 0.05 * u, r: 0 };
    soft(ctx, 'g1bg', 6, c => ttHomeW(c, t, { x: 100, y: -60, z: 1.3, r: 0 }, { fire: 0.9 }));
    // the shelf with the little hat: sharp first, then soft as focus moves to them
    soft(ctx, 'g1hat', Math.round(1 + 6 * rack), c => { c.save(); c.translate(-cam.x, 0); c.fillStyle = lg(c, 0, 470, 0, 510, [[0, '#6a4428'], [1, '#2a180c']]); c.fillRect(380, 300, 420, 36);
        c.translate(590, 230); c.rotate(-0.08); mhGirlHat(c, 1.05, MH_LT_EVE, t, { bow: 1, tails: true, flutter: 0 }); c.restore(); });
    const people = () => { ctx.save(); ctx.translate(0, -230);
        // the grown daughter, right, watching him with a worried tenderness
        ttFace(ctx, 820, 930, 1.0, MH_DA, Object.assign({}, TT_EX.tender, { yaw: -0.35, lookX: -0.7, lookY: 0.35 + 0.2 * lift, browIn: 0.5 + 0.3 * spill, browUp: 0.4, smile: 0.25 - 0.2 * spill, press: 0.2 }), MH_LT_EVE, t);
        // him, left, old and grey, eyes on the spoon
        ttFace(ctx, 300, 880, 1.1, MH_H4, Object.assign({}, TT_EX.strainH, { yaw: 0.3, lookX: 0.5, lookY: 0.7 - 0.3 * lift, browIn: 0.9, browUp: 0.4 + 0.4 * spill, press: 0.5, sweat: 0.3, pallor: 0.2, jaw: 0.05 + 0.05 * spill }), MH_LT_EVE, t);
        // the table
        ctx.fillStyle = lg(ctx, 0, 1430, 0, 1920, [[0, '#e8dcc0'], [0.1, '#c8b890'], [1, '#6a5a40']]); ctx.fillRect(-200, 1430, 1500, 600);
        mhBowl(ctx, 560, 1560, 1.0, t, { ripple: spill, rx: 0 });
        // his trembling hand and the spoon: up from the bowl, shaking, the soup falling back
        const hx = 470 + tr.wristY * 6, hy = lerp(1600, 1380, lift) + tr.wristY * 4, ang = -0.9 + tr.wrist * 3, S = MH_SKIN.hatterOld;
        // his arm from his shoulder: the elbow rests on the table, the forearm rises in the shirt sleeve to the cuff
        const elx = 200 + 10 * lift, ely = 1540 - 30 * lift, fa = Math.atan2(hy - ely, hx - elx);
        b5Sleeve(ctx, 90, 1220, elx, ely, 92, 80, '#e4dccb', '#efe8da', 1);
        b5Sleeve(ctx, elx, ely, hx - Math.cos(fa) * 60, hy - Math.sin(fa) * 60, 74, 56, '#e4dccb', '#f4eee2', 1);
        const H = { x: hx, y: hy, ang, s: 1.2, flip: false, skin: S, curl: [1.25, 1.35, 1.4, 1.3].map((c, i) => c + tr.fingers[i]), tcurl: 0.6, tang: -0.15, spread: 0 }, p = mhHandTips(H).pinch;
        b5Hand(ctx, Object.assign({}, H, { only: 'body' })); const bw = [p[0] + 150, p[1] - 90]; mhSpoon(ctx, bw[0], bw[1], 0.95, Math.atan2(p[1] - bw[1], p[0] - bw[0]) + Math.PI, 0.8 * (1 - spill)); b5Hand(ctx, Object.assign({}, H, { only: 'thumb' }));
        for (let k = 0; k < 6; k++) { const q = spill * 1.6 - k * 0.12; if (q > 0 && q < 1) { ctx.fillStyle = 'rgba(200,138,58,0.9)'; ellipse(ctx, bw[0] + (k - 3) * 6, lerp(bw[1] + 10, 1560, q * q), 6, 9); ctx.fill(); } }
        // her hand reaches a little towards him on the table
        b5Hand(ctx, { x: 1060, y: 1500, ang: Math.PI + 0.2, s: 1.0, flip: true, skin: MH_SKIN.girl, curl: [0.4, 0.4, 0.35, 0.3], tcurl: 0.2, tang: 0.5, spread: 0.05 });
        ctx.restore(); };
    layer(ctx, cam, 1, () => { if (rack < 0.98) { soft(ctx, 'g1ppl', Math.round(6 - 5 * rack), c => { const o = ctx; ctx = c; c.save(); c.translate(W / 2, H / 2); const z = cam.z; c.scale(z, z); c.translate(-W / 2, -H / 2); people(); c.restore(); ctx = o; }); } else people(); });
    bd2Light(ctx, '#7a5a48', [{ x: 120, y: 900, r: 1300, c: '#ffc888', k: 0.7 }, { x: 600, y: 420, r: 500, c: '#ffe0b0', k: 0.3 * (1 - rack) }]);
}, { post: { grade: 'rgba(140,80,30,0.22)', vig: 0.9 } });
// ---------------------------------------------------------------- G2 · the trembling spoon (49.091 – 50.0)
shot(MH_B(28), MH_B(28) + MH_BAR / 2, (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.05, r: 0 };
    soft(ctx, 'g2bg', 8, c => ttHomeW(c, t, { x: 300, y: 300, z: 1.6, r: 0 }, { fire: 0.9 }));
    layer(ctx, cam, 1, () => {
        ctx.fillStyle = lg(ctx, 0, 1180, 0, 1920, [[0, '#e8dcc0'], [0.08, '#c8b890'], [1, '#5a4a30']]); ctx.fillRect(-200, 1180, 1500, 800);
        mhBowl(ctx, 380, 1420, 1.6, t, { ripple: 1, rx: 30 });
        const r = mhSpoonHand(ctx, t, 1.0, { soup: 0.5 + 0.2 * Math.sin(t * 9) });
        for (let k = 0; k < 4; k++) { const q = ((t * 1.8 + k * 0.25) % 1); ctx.fillStyle = `rgba(200,138,58,${0.9 * (1 - q)})`; ellipse(ctx, r.bowl[0] + (k - 1.5) * 10, lerp(r.bowl[1] + 20, 1420, q * q), 7, 10); ctx.fill(); }
    });
    bd2Light(ctx, '#7a5a48', [{ x: 100, y: 800, r: 1300, c: '#ffc888', k: 0.7 }]);
}, { post: { grade: 'rgba(140,80,30,0.22)', vig: 0.95 } });
// ---------------------------------------------------------------- G3 · MATCH CUT: the young steady hands (50.0 – 50.909)
shot(MH_B(28) + MH_BAR / 2, MH_B(29), (ctx, lt, t) => {
    const B1 = SHOTS.find(s => Math.abs(s.a - MH_T(4, 3)) < 1e-6), tt = MH_T(4, 3) + lt;
    B1.fn(ctx, lt, tt, B1.b - B1.a);
    // a warm memory sheen
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,200,120,0.35)'; ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: 'rgba(150,100,40,0.26)', vig: 0.8 } });
// ---------------------------------------------------------------- G4 · she helps him eat (50.909 – 52.727)
shot(MH_B(29), MH_B(30), (ctx, lt, t) => {
    const u = clamp(lt / 1.818), take = easeInOut(span(t, 51.0, 51.35), 2), up = easeInOut(span(t, 51.25, 51.95), 2), eat = smooth(span(t, 51.85, 52.05)) * (1 - smooth(span(t, 52.3, 52.55)));
    const cam = { x: 0, y: 0, z: 1.0 + 0.06 * u, r: 0 };
    soft(ctx, 'g4bg', 7, c => ttHomeW(c, t, { x: -100, y: 0, z: 1.4, r: 0 }, { fire: 0.9 }));
    layer(ctx, cam, 1, () => {
        const steady = 1 - 0.75 * take, tr = mhTremor(t, steady, 1, 65);
        ttFace(ctx, 820, 820, 1.05, MH_DA, Object.assign({}, TT_EX.tender, { yaw: -0.38, lookX: -0.75, lookY: 0.3 - 0.3 * up, smile: 0.35 + 0.35 * eat, tear: 0.7, browIn: 0.45, browUp: 0.45, press: 0.1 }), MH_LT_EVE, t);
        const hm = [330, 960];
        ttFace(ctx, 300, 800, 1.12, MH_H4, Object.assign({}, TT_EX.tired, { yaw: 0.32, lookX: lerp(0.5, 0.2, up) + 0.5 * smooth(span(t, 52.3, 52.6)), lookY: lerp(0.7, 0.4, up), jaw: 0.2 * smooth(span(t, 51.6, 51.85)) * (1 - eat), squint: 0.6 * eat, browIn: 0.7, browUp: 0.5, tear: 0.5 * u, press: 0.3 * eat }), MH_LT_EVE, t);
        ctx.fillStyle = lg(ctx, 0, 1430, 0, 1920, [[0, '#e8dcc0'], [0.1, '#c8b890'], [1, '#6a5a40']]); ctx.fillRect(-200, 1430, 1500, 600);
        mhBowl(ctx, 560, 1580, 1.0, t, {});
        // his fist with the spoon rises from the bowl to his mouth, her hand wrapped round it
        const S = MH_SKIN.hatterOld, hx = lerp(560, 520, up) + tr.wristY * 6, hy = lerp(1560, 1180, up) + tr.wristY * 4, ang = lerp(-0.6, -1.3, up) + tr.wrist * 3;
        // his arm from his shoulder: the elbow rests on the table, the forearm rises in the shirt sleeve to the cuff
        const elx = 200 + 10 * up, ely = 1540 - 30 * up, fa = Math.atan2(hy - ely, hx - elx);
        b5Sleeve(ctx, 90, 1220, elx, ely, 92, 80, '#e4dccb', '#efe8da', 1);
        b5Sleeve(ctx, elx, ely, hx - Math.cos(fa) * 60, hy - Math.sin(fa) * 60, 74, 56, '#e4dccb', '#f4eee2', 1);
        const H = { x: hx, y: hy, ang, s: 1.2, flip: true, skin: S, curl: [1.25, 1.35, 1.4, 1.3].map((c, i) => c + tr.fingers[i]), tcurl: 0.6, tang: -0.15, spread: 0 }, p = mhHandTips(H).pinch;
        b5Hand(ctx, Object.assign({}, H, { only: 'body' }));
        const bw = [lerp(p[0] - 140, hm[0] + 40, up), lerp(p[1] - 120, hm[1] + 20, up)]; mhSpoon(ctx, bw[0], bw[1], 0.95, Math.atan2(p[1] - bw[1], p[0] - bw[0]) + Math.PI, 0.8 * (1 - eat));
        b5Hand(ctx, Object.assign({}, H, { only: 'thumb' }));
        // her hand: from the right, it closes over his and holds it steady
        const sx = lerp(780, hx + 70, take), sy = lerp(1480, hy + 40, take), gex = 900, gey = 1560 - 20 * take, ga = Math.atan2(sy - gey, sx - gex);
        b5Sleeve(ctx, 980, 1180, gex, gey, 80, 70, '#4e6a4a', '#55724f', 1);
        b5Sleeve(ctx, gex, gey, sx - Math.cos(ga) * 50, sy - Math.sin(ga) * 50, 62, 46, '#4e6a4a', '#f2ead8', 1);
        b5Hand(ctx, { x: sx, y: sy, ang: ga, s: 1.05, flip: true, skin: MH_SKIN.girl, curl: [0.75, 0.8, 0.85, 0.8], tcurl: 0.35, tang: 0.4, spread: 0.02 });
    });
    bd2Light(ctx, '#7a5a48', [{ x: 120, y: 900, r: 1300, c: '#ffc888', k: 0.7 }]);
}, { post: { grade: 'rgba(140,80,30,0.22)', vig: 0.9 } });
// ---------------------------------------------------------------- G5 · the hat in the foreground (52.727 – 53.636)
shot(MH_B(30), MH_B(30) + MH_BAR / 2, (ctx, lt, t) => {
    const cam = { x: -30 * lt, y: 0, z: 1.0, r: 0 };
    soft(ctx, 'g5bg', 5, c => { ttHomeW(c, t, { x: 0, y: 100, z: 1.1, r: 0 }, { fire: 0.9 });
        ttFace(c, 380, 1080, 0.6, MH_H4, Object.assign({}, TT_EX.tired, { yaw: 0.3, lookX: 0.6, smile: 0.2, tear: 0.4 }), MH_LT_EVE, t);
        ttFace(c, 640, 1070, 0.56, MH_DA, Object.assign({}, TT_EX.tender, { yaw: -0.3, lookX: -0.6, smile: 0.5 }), MH_LT_EVE, t);
        c.fillStyle = lg(c, 0, 1330, 0, 1500, [[0, '#e8dcc0'], [1, '#8a7a5a']]); c.fillRect(160, 1330, 760, 170); c.fillStyle = '#3a2818'; c.fillRect(160, 1500, 760, 500); });
    layer(ctx, cam, 1.3, () => {
        ctx.fillStyle = lg(ctx, 0, 1580, 0, 1680, [[0, '#7a5030'], [1, '#2a180c']]); ctx.fillRect(-300, 1800, 1000, 90); ctx.fillStyle = '#1a0e06'; ctx.fillRect(-300, 1890, 1000, 400);
        ctx.save(); ctx.translate(300, 1690); ctx.rotate(-0.06); mhGirlHat(ctx, 1.4, MH_LT_EVE, t, { bow: 1, tails: true, flutter: 0 }); ctx.restore();
        ctx.fillStyle = 'rgba(200,190,170,0.12)'; ellipse(ctx, 300, 1650, 230, 60); ctx.fill();   // a film of dust
    });
    bd2Light(ctx, '#6a4a3a', [{ x: 500, y: 1100, r: 900, c: '#ffc888', k: 0.7 }, { x: 300, y: 1650, r: 500, c: '#ffe0b0', k: 0.35 }]);
}, { post: { grade: 'rgba(140,80,30,0.24)', vig: 1.0 } });
// ---------------------------------------------------------------- H1 · 1941 (53.636 – 56.364)
shot(MH_B(30) + MH_BAR / 2, MH_B(32), (ctx, lt, t) => {
    const land = 54.545, q = clamp((t - 53.636) / (land - 53.636)), d = t - land, imp = d > 0 ? Math.exp(-d / 0.12) : 0;
    const sk = shake(t, 22 * imp, 13), cam = { x: sk.x, y: sk.y + (d > 0 ? -60 * easeInOut(clamp(d / 1.8), 2) : 0), z: 1.0 + (d > 0 ? 0.1 * easeInOut(clamp(d / 1.8), 2) : 0), r: 0 };
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = lg(ctx, 0, -300, 0, 2300, [[0, '#6a4a30'], [1, '#2a1a0e']]); ctx.fillRect(-400, -400, 1900, 2800); ttGrime(ctx, -400, -400, 1900, 2800, 0.5, 21); });
    layer(ctx, cam, 1, () => {
        const sc = d < 0 ? lerp(0.15, 1.08, easeIn(q, 2)) : 1, rot = d < 0 ? lerp(TAU * 2.25, -0.04, easeOut(q, 1.6)) : -0.04;
        if (d > 0) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(140, 380, 820, 1100); }
        mhNewspaper(ctx, 540, 900, sc, rot, t);
        if (d > 0) ttMotes(ctx, t, 100, 300, 900, 1300, 50, '#e8d8b8', 0.8 * Math.exp(-d / 0.6), 17);
    });
    if (d > 0) flash(ctx, 0.55 * Math.exp(-d / 0.07), '255,240,210');
    bd2Light(ctx, '#9a8070', [{ x: 300, y: 500, r: 1500, c: '#fff0d0', k: 0.6 }]);
}, { post: { grade: 'rgba(130,100,60,0.22)', vig: 0.9 } });
// ---------------------------------------------------------------- H2 · the hats go up (56.364 – 57.273)
shot(MH_B(32), MH_B(32) + MH_BAR / 2, (ctx, lt, t) => {
    const cam = { x: 0, y: -30 * lt, z: 1.0 + 0.04 * lt, r: 0 }, Lt = { x: -0.5, key: '#ffe0b0', amb: '#3a2a24', rim: '#fff0d0', rimK: 0.8, k: 1 };
    soft(ctx, 'h2bg', 5, c => mhFactory(c, t, { x: 0, y: 200, z: 1.2, r: 0 }, {}));
    const toss = 56.45, beats = mhPulse('kick', t, 56.3, 57.3, 0.15);
    layer(ctx, cam, 1, () => {
        const xs = [80, 300, 540, 780, 1000];
        xs.forEach((x, i) => { const P = mhTownsperson(150 + i * 3, { adult: true, worker: true, sex: i === 2 ? 'f' : (i === 4 ? 'f' : 'm') }), up = easeOut(span(t, toss + i * 0.04, toss + 0.2 + i * 0.04), 2);
            const pose = ttIdlePose(t + i, { seed: 150 + i, dir: i < 2 ? 1 : -1, turn: 0.3, handN: [80 + 40 * up, lerp(220, -420, up)], handF: [-60 - 40 * up, lerp(220, -380, up)], ex: Object.assign({}, TT_EX.laugh, { yaw: (i - 2) * -0.15, jaw: 0.25 + 0.1 * beats, lookY: -0.6 * up }) });
            pose.hy = (pose.hy || 0) - 30 * beats * up; ttFigure(ctx, x, 1540 - (i % 2) * 50, 0.62, P, pose, Lt, t + i); contactShadow(ctx, x, 1542 - (i % 2) * 50, 110, 0.35);
            // the hat thrown up, spinning
            const h = t - toss - i * 0.04; if (h > 0.05) { const hx = x + (i - 2) * 30 * h, hy = 1540 - (i % 2) * 50 - 600 * 0.62 * 1.4 - 900 * h + 700 * h * h; ctx.save(); ctx.translate(hx, hy); ctx.rotate(h * 6 * (i % 2 ? 1 : -1)); mhHatSide(ctx, ['bowler', 'top', 'derby', 'bowler', 'felt'][i], 1.0, ['#3a3038', '#1a1418', '#5a4030', '#2a2a30', '#6a5040'][i], -0.5); ctx.restore(); } });
    });
    bd2Light(ctx, '#9a8070', [{ x: 300, y: 300, r: 1600, c: '#fff0d0', k: 0.6 }]);
}, { post: { grade: 'rgba(120,90,50,0.2)', vig: 0.85 } });
// ---------------------------------------------------------------- H3 · the hat, the watch, the title (57.273 – 60.0)
shot(MH_B(32) + MH_BAR / 2, 60.5, (ctx, lt, t) => {
    const fin = 58.182, d = t - fin, imp = d > 0 ? Math.exp(-d / 0.15) : 0, dark = smooth(span(t, 59.35, 60.0));
    const cam = { x: 0, y: 30 * clamp(lt / 2.7), z: 1.0 + 0.08 * easeInOut(clamp(lt / 2.7), 2) + 0.02 * imp, r: 0 };
    mhNightShop(ctx, t, { x: 0, y: 0, z: 1.15, r: 0 }, {});
    ctx.save(); ctx.fillStyle = 'rgba(10,12,30,0.35)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    layer(ctx, cam, 1, () => {
        ctx.fillStyle = lg(ctx, 0, 1280, 0, 1920, [[0, '#6a4428'], [0.06, '#3a2414'], [1, '#120a06']]); ctx.fillRect(-200, 1280, 1500, 700); ttGrime(ctx, -200, 1280, 1500, 600, 0.4, 25);
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, 520, 1330, 300, 40); ctx.fill();
        ctx.save(); ctx.translate(520, 1210); ctx.rotate(-0.04); mhGirlHat(ctx, 1.5, MH_LT_NIGHT, t, { bow: 1, tails: true, flutter: 0, felt: '#a88860', red: '#a81c26' }); ctx.restore();
        ctx.fillStyle = 'rgba(190,180,160,0.1)'; ellipse(ctx, 520, 1160, 260, 70); ctx.fill();
        const secs = Math.floor(t / BM.beat); mhPocketWatch(ctx, 850, 1420, 0.85, secs, {});
        ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(850, 1320); ctx.bezierCurveTo(800, 1260, 700, 1380, 640, 1340); ctx.stroke();
    });
    bd2Light(ctx, '#2a3050', [{ x: 300, y: 1150, r: 1000, c: '#ffb060', k: 0.95 * (1 - 0.6 * dark) }, { x: 760, y: 500, r: 700, c: '#a9bcff', k: 0.35 }]);
    if (dark > 0) { ctx.save(); ctx.fillStyle = `rgba(6,8,20,${0.55 * dark})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (d > 0) flash(ctx, 0.5 * Math.exp(-d / 0.08), '255,230,200');
}, { post: { grade: 'rgba(40,40,80,0.2)', vig: 1.0 } });
