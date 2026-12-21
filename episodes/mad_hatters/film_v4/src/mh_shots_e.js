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
// ---------------------------------------------------------------- the meal: shared layout for G1 and G4
// Him left (face 300,800), her right (face 820,820), the table edge at 1430, the bowl in front of him. His arm is one
// IK limb from his shoulder (elbow on the table), in his shirt sleeve, a fist round the spoon (an old man's power grip).
const MH_MEAL = { off: 262, sh: [470, 1185], bowl: [690, 1462], mouth: [334, 966], her: [700, 1200], shirt: '#e4dccb', dress: '#4e6a4a', cuff: '#f2ead8' };
// his hand state at lift u (0: in the bowl, 1: at his mouth); tremor added by the caller
// the wrist is placed so that the spoon's bowl sits in the soup (u = 0) and at his lips (u = 1)
const MH_MEAL_POSE = [{ ang: 0.12, sdir: 1.66 }, { ang: -1.42, sdir: Math.PI + 0.32 }];
function mhMealWrist(k) { const P = MH_MEAL_POSE[k], M = MH_MEAL, tr0 = { wrist: 0, wristY: 0, fingers: [0, 0, 0, 0, 0] };
    const g = mhMealGeo({ W: [0, 0], ang: P.ang, sdir: P.sdir, tr: tr0 }), tgt = k ? M.mouth : [M.bowl[0] - 20, M.bowl[1] - 4];
    return [tgt[0] - g.bw[0], tgt[1] - g.bw[1]]; }
function mhMealHand(u, tr, extra = {}) {
    const A = mhMealWrist(0), B = mhMealWrist(1), arc = Math.sin(Math.PI * u) * 40;   // the hand swings out a little on the way up
    const W = [lerp(A[0], B[0], u) + arc + tr.wristY * 6 + (extra.dx || 0), lerp(A[1], B[1], u) + tr.wristY * 4 + (extra.dy || 0)];
    const ang = lerp(MH_MEAL_POSE[0].ang, MH_MEAL_POSE[1].ang, u) + tr.wrist * 3 + (extra.da || 0), sdir = lerp(MH_MEAL_POSE[0].sdir, MH_MEAL_POSE[1].sdir, u) + tr.wrist * 4 + (extra.sa || 0);
    return { W, ang, sdir };
}
function mhMealGeo(st) {
    const H = { x: st.W[0], y: st.W[1], ang: st.ang, s: 1.18, flip: true, skin: MH_SKIN.hatterOld, curl: [1.25, 1.35, 1.4, 1.3].map((c, i) => c - (st.open || 0) * (0.55 + 0.1 * i) + st.tr.fingers[i] * 1.6), tcurl: 0.62 - 0.3 * (st.open || 0), tang: -0.1, spread: 0.02 };
    const p = mhHandTips(H).pinch, bw = [p[0] + Math.cos(st.sdir) * 168, p[1] + Math.sin(st.sdir) * 168];
    return { H, p, bw, rot: st.sdir };   // mhSpoon's handle runs to -x from the bowl, so rot = the bowl's direction
}
function mhMealArm(ctx, st, Lt, spoon) {
    const g = mhMealGeo(st), M = MH_MEAL, j1 = ttIk2(M.sh[0], M.sh[1], st.W[0], st.W[1], 250, 232, 1), j2 = ttIk2(M.sh[0], M.sh[1], st.W[0], st.W[1], 250, 232, -1);
    const el = mhLimb(ctx, M.sh, st.W, 250, 232, j1[1] + 0.6 * j1[0] > j2[1] + 0.6 * j2[0] ? 1 : -1, 50, 44, 36, M.shirt, Lt);   // the elbow down and out to the side, on the table
    const ca = Math.atan2(st.W[1] - el[1], st.W[0] - el[0]);
    // shirt-sleeve creases gathered at the elbow, the cuff button
    ctx.strokeStyle = col(shade(M.shirt, 0.45), 0.5); ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const f = 0.12 + k * 0.1, px = lerp(el[0], st.W[0], f), py = lerp(el[1], st.W[1], f), n = ca + Math.PI / 2, L = 26 - k * 3;
        ctx.beginPath(); ctx.moveTo(px - Math.cos(n) * L, py - Math.sin(n) * L); ctx.quadraticCurveTo(px + Math.cos(ca) * 10, py + Math.sin(ca) * 10, px + Math.cos(n) * L * 0.7, py + Math.sin(n) * L * 0.7); ctx.stroke(); }
    ctx.fillStyle = shade(M.shirt, 0.15); ellipse(ctx, st.W[0] - Math.cos(ca) * 14, st.W[1] - Math.sin(ca) * 14, 18, 40, ca); ctx.fill();   // the cuff
    b5Hand(ctx, Object.assign({}, g.H, { only: 'body' }));
    if (spoon) mhSpoon(ctx, g.bw[0], g.bw[1], 0.95, g.rot, spoon.soup);
    b5Hand(ctx, Object.assign({}, g.H, { only: 'thumb' }));
    return { g, el };
}
function mhMealTable(ctx, t, o = {}) {
    ctx.fillStyle = lg(ctx, 0, 1430, 0, 2300, [[0, '#e8dcc0'], [0.08, '#c8b890'], [1, '#5a4a30']]); ctx.fillRect(-200, 1430, 1500, 900);
    ctx.strokeStyle = 'rgba(120,100,70,0.25)'; ctx.lineWidth = 2; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(-200, 1470 + k * 62 + k * k * 4); ctx.lineTo(1300, 1470 + k * 62 + k * k * 4); ctx.stroke(); }   // the cloth's weave folds
    // a candle stick and a plate of bread on her side: the lived-in table
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, 960, 1520, 120, 22); ctx.fill(); ctx.fillStyle = '#efe6d2'; ellipse(ctx, 960, 1508, 118, 26); ctx.fill();
    ctx.fillStyle = '#c8904a'; ellipse(ctx, 935, 1490, 52, 22); ctx.fill(); ctx.fillStyle = '#e0b070'; ellipse(ctx, 995, 1494, 40, 18); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, 200, 1590, 150, 26); ctx.fill(); ctx.fillStyle = lg(ctx, 70, 0, 330, 0, [[0, '#a89880'], [0.4, '#efe8d8'], [1, '#8a8270']]); ellipse(ctx, 200, 1576, 150, 34); ctx.fill();   // his side plate, a crust
    ctx.fillStyle = '#b8803e'; ellipse(ctx, 180, 1564, 60, 20); ctx.fill(); ctx.fillStyle = 'rgba(255,240,210,0.3)'; ellipse(ctx, 165, 1556, 30, 6); ctx.fill();
    // the near edge of the table: a lace runner, a water glass catching the lamp, a folded napkin
    ctx.fillStyle = 'rgba(250,244,230,0.55)'; ctx.fillRect(-200, 1880, 1500, 120); ctx.strokeStyle = 'rgba(160,140,110,0.5)'; ctx.lineWidth = 2;
    for (let k = 0; k < 30; k++) { ctx.beginPath(); ctx.arc(-200 + k * 52, 1880, 26, 0, Math.PI); ctx.stroke(); }
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ellipse(ctx, 830, 1800, 80, 16); ctx.fill();
    ctx.fillStyle = lg(ctx, 770, 0, 890, 0, [[0, 'rgba(200,210,220,0.35)'], [0.3, 'rgba(255,255,255,0.55)'], [0.6, 'rgba(180,190,200,0.25)'], [1, 'rgba(120,130,140,0.4)']]);
    ctx.beginPath(); ctx.moveTo(770, 1620); ctx.lineTo(890, 1620); ctx.lineTo(875, 1800); ctx.lineTo(785, 1800); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.stroke();
    ctx.fillStyle = 'rgba(190,210,220,0.3)'; ctx.fillRect(782, 1690, 96, 105); ctx.fillStyle = 'rgba(255,230,190,0.8)'; ctx.fillRect(790, 1630, 8, 150);
    ctx.fillStyle = lg(ctx, 0, 1720, 0, 1860, [[0, '#f4ecdc'], [1, '#cfc4ae']]); ctx.beginPath(); ctx.moveTo(60, 1730); ctx.lineTo(330, 1712); ctx.lineTo(352, 1850); ctx.lineTo(40, 1862); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,100,80,0.4)'; ctx.beginPath(); ctx.moveTo(52, 1790); ctx.lineTo(342, 1778); ctx.stroke();
    mhBowl(ctx, MH_MEAL.bowl[0], MH_MEAL.bowl[1], 1.0, t, o);
}
// his old face, her grown face (the shared look of the scene)
function mhMealFaces(ctx, t, exH, exD, o = {}) {
    ttFace(ctx, 820 + (o.daX || 0), 820 + (o.daY || 0), 1.05, MH_DA, Object.assign({}, TT_EX.tender, { yaw: -0.38, smile: 0, cheek: 0, squint: 0, blink: 0 }, exD), MH_LT_EVE, t + 3.1);
    ttFace(ctx, 300, 800, 1.12, MH_H4, Object.assign({}, TT_EX.tired, { yaw: 0.32, smile: 0 }, exH), MH_LT_EVE, t);
}
// her arm: an IK limb from her shoulder to the wrist W, the hand at ang
function mhMealHerArm(ctx, W, ang, curl, Lt, o = {}) {
    const M = MH_MEAL, el = mhLimb(ctx, M.her, W, 230, 215, 'low', 44, 38, 30, M.dress, Lt);
    const ca = Math.atan2(W[1] - el[1], W[0] - el[0]); ctx.fillStyle = M.cuff; ellipse(ctx, W[0] - Math.cos(ca) * 12, W[1] - Math.sin(ca) * 12, 14, 34, ca); ctx.fill();
    b5Hand(ctx, { x: W[0], y: W[1], ang, s: 1.0, flip: o.flip ?? false, skin: MH_SKIN.girl, curl, tcurl: o.tcurl ?? 0.3, tang: o.tang ?? 0.4, spread: 0.03 });
}
// ---------------------------------------------------------------- G1 · the table, years later (47.273 – 49.091)
// He grips the spoon; the lift starts, the tremor grows with the effort (intention tremor), the soup slops over the
// rim; at 48.56 the spoon slips out of his fist, falls with gravity and clatters into the bowl (splash). He looks
// down, ashamed, his fingers still shaking; she reaches her hand across the table.
const MH_G1_DROP = 48.56;
shot(MH_B(27), MH_B(28), (ctx, lt, t) => {
    const u = clamp(lt / 1.818), rack = easeInOut(span(t, 47.5, 48.3), 2), lift = easeInOut(span(t, 47.75, 48.5), 2) * 0.62, drop = MH_G1_DROP, dd = t - drop;
    const shame = smooth(span(t, 48.62, 48.95)), reach = easeInOut(span(t, 48.7, 49.09), 2);
    const cam = { x: 0, y: 0, z: 0.97 + 0.04 * u, r: 0 };
    soft(ctx, 'g1bg', 6, c => ttHomeW(c, t, { x: 100, y: -60, z: 1.3, r: 0 }, { fire: 0.9 }));
    soft(ctx, 'g1hat', Math.round(1 + 6 * rack), c => { c.save(); c.translate(-cam.x, 0); c.fillStyle = lg(c, 0, 175, 0, 211, [[0, '#6a4428'], [1, '#2a180c']]); c.fillRect(400, 175, 380, 36);
        c.translate(590, 120); c.rotate(-0.08); mhGirlHat(c, 0.85, MH_LT_EVE, t, { bow: 1, tails: true, flutter: 0 }); c.restore(); });
    const people = () => { ctx.save(); ctx.translate(0, -MH_MEAL.off);
        const tr = mhTremor(t, 1.0, clamp(0.3 + lift * 1.3), 63), held = t < drop;
        const st = Object.assign(mhMealHand(lift, tr, { dy: dd > 0 ? 60 * smooth(clamp(dd / 0.35)) : 0, da: dd > 0 ? 0.25 * smooth(clamp(dd / 0.3)) : 0 }), { tr, open: dd > 0 ? 0.75 * smooth(clamp(dd / 0.12)) : 0 });
        mhMealFaces(ctx, t,
            { lookX: lerp(0.5, 0.35, shame), lookY: lerp(0.75 - 0.25 * lift / 0.62, 0.95, shame), yaw: lerp(0.32, 0.12, shame), browIn: 0.85 - 0.25 * shame, browUp: 0.35 + 0.45 * shame, press: 0.55, frown: 0.35 * (1 - shame), sweat: 0.3, pallor: 0.2, flush: 0.35 * shame, squint: 0.25 * lift, jaw: 0.04 + 0.08 * clamp(dd / 0.2) * (1 - shame), blink: dd > 0 && dd < 0.12 ? 1 : 0 },
            { lookX: lerp(-0.7, -0.55, shame), lookY: 0.4 + 0.25 * lift + 0.15 * shame, browIn: 0.45 + 0.4 * clamp(dd / 0.2), browUp: 0.4 + 0.3 * shame, press: 0.25, sad: 0.6 * shame, jaw: 0.1 * clamp(dd / 0.15) * (1 - shame), wide: 0.4 * clamp(dd / 0.12) * (1 - shame) },
            { daX: -24 * reach, daY: 10 * reach });
        mhMealTable(ctx, t, { ripple: dd > 0 ? Math.exp(-dd / 0.5) + 0.2 : 0.2 * lift, rx: -20 });
        // her hand comes across the table cloth towards his, palm down, fingers soft
        mhMealHerArm(ctx, [lerp(930, 770, reach), lerp(1440, 1455, reach)], Math.PI - 0.05, [0.35, 0.38, 0.42, 0.5], MH_LT_EVE, { flip: true, tcurl: 0.25, tang: 0.5 });
        const A = mhMealArm(ctx, st, MH_LT_EVE, held ? { soup: 0.85 - 0.5 * lift } : null);
        // the soup slops over the rim while he lifts: drops fall from the spoon bowl under gravity (time-sampled)
        for (let k = 0; k < 5; k++) { const tk = 48.08 + k * 0.09 + hash(k + 7) * 0.05; if (t < tk || tk > drop) continue;
            const s0 = mhMealGeo(Object.assign(mhMealHand(easeInOut(span(tk, 47.75, 48.5), 2) * 0.62, mhTremor(tk, 1.0, 1, 63)), { tr: mhTremor(tk, 1.0, 1, 63) })).bw, a = t - tk;
            const y = s0[1] + 30 * a + 0.5 * 2600 * a * a; if (y > MH_MEAL.bowl[1]) continue; ctx.fillStyle = 'rgba(200,138,58,0.9)'; ellipse(ctx, s0[0] + 8 * (hash(k) - 0.5), y, 6, 8 + Math.min(10, a * 40)); ctx.fill(); }
        if (!held) {   // the spoon falls: from its pose at the slip into the bowl, turning; a clink, a splash, a little rock
            const g0 = mhMealGeo(Object.assign(mhMealHand(lift, mhTremor(drop, 1, 1, 63)), { tr: mhTremor(drop, 1, 1, 63) })), B = MH_MEAL.bowl, land = 0.24;
            const q = clamp(dd / land), x = lerp(g0.bw[0], B[0] - 30, q), y = dd < land ? g0.bw[1] + 0.5 * ((B[1] - 18 - g0.bw[1]) * 2 / (land * land)) * dd * dd : B[1] - 18;
            const rest = Math.PI + 0.5, rock = dd > land ? 0.12 * Math.exp(-(dd - land) / 0.18) * Math.sin((dd - land) * 34) : 0;
            mhSpoon(ctx, x, y, 0.95, lerp(g0.rot, rest, smooth(q)) + rock, 0);
            if (dd > land) { const e = dd - land; for (let k = 0; k < 9; k++) { const vx = (hash(k + 30) - 0.5) * 420, vy = -260 - hash(k + 40) * 360, px = B[0] - 30 + vx * e, py = B[1] - 10 + vy * e + 0.5 * 2600 * e * e;
                if (py < B[1] + 10 && e < 0.5) { ctx.fillStyle = `rgba(210,150,70,${0.9 - e})`; ellipse(ctx, px, py, 5, 6); ctx.fill(); } }
                ctx.strokeStyle = `rgba(255,230,180,${0.6 * Math.exp(-e / 0.2)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(B[0] - 30, B[1] + 2, 40 + 160 * e, 10 + 30 * e, 0, 0, TAU); ctx.stroke(); }
        }
        ctx.restore(); };
    layer(ctx, cam, 1, () => { if (rack < 0.98) { soft(ctx, 'g1ppl', Math.round(6 - 5 * rack), c => { const o = ctx; ctx = c; c.save(); c.translate(W / 2, H / 2); const z = cam.z; c.scale(z, z); c.translate(-W / 2, -H / 2); people(); c.restore(); ctx = o; }); } else people(); });
    bd2Light(ctx, '#7a5a48', [{ x: 120, y: 900, r: 1300, c: '#ffc888', k: 0.7 }, { x: 600, y: 420, r: 500, c: '#ffe0b0', k: 0.3 * (1 - rack) }]);
}, { post: { grade: 'rgba(140,80,30,0.22)', vig: 0.9 } });
// ---------------------------------------------------------------- G2 · the hand tries again (49.091 – 50.0)
// ECU framed like B1's right hand: the trembling fingers try to close round the spoon lying in the bowl; each finger
// twitches on its own; the handle lifts, slips and drops back (49.62), the fingers clench on nothing.
shot(MH_B(28), MH_B(28) + MH_BAR / 2, (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.05 + 0.03 * clamp(lt / 0.9), r: 0 };
    soft(ctx, 'g2bg', 8, c => ttHomeW(c, t, { x: 300, y: 300, z: 1.6, r: 0 }, { fire: 0.9 }));
    layer(ctx, cam, 1, () => { ctx.save(); ctx.translate(0, -300);
        ctx.fillStyle = lg(ctx, 0, 1180, 0, 2220, [[0, '#e8dcc0'], [0.08, '#c8b890'], [1, '#5a4a30']]); ctx.fillRect(-200, 1180, 1500, 1100);
        mhBowl(ctx, 380, 1420, 1.6, t, { ripple: 0.6, rx: 30 });
        const S = MH_SKIN.hatterOld, R = mhB1RightHand(), tr = mhTremor(t, 1.2, 1, 61), slip = 49.62, ds = t - slip;
        const grasp = smooth(span(t, 49.2, 49.5)), clench = smooth(span(t, 49.7, 49.85));
        const x = R.x - 40 + tr.wristY * 7, y = R.y + 330 - 40 * grasp + tr.wristY * 5, ang = R.ang + tr.wrist * 3.5;
        // the spoon lies in the bowl, its handle on the rim; lifted a little by the closing fingers, then it slips back
        const lift = t < slip ? 30 * grasp : 30 * Math.max(0, 1 - ds / 0.1) - (ds > 0.1 ? 6 * Math.exp(-(ds - 0.1) / 0.12) * Math.sin((ds - 0.1) * 40) : 0);
        mhSpoon(ctx, 330, 1415 - lift * 0.3, 1.3, Math.PI - 0.45 + lift * 0.004, 0.3);
        if (ds > 0) for (let k = 0; k < 6; k++) { const e = ds - 0.08; if (e < 0 || e > 0.45) continue; ctx.fillStyle = `rgba(210,150,70,${0.9 - 2 * e})`; ellipse(ctx, 330 + (hash(k + 3) - 0.5) * 500 * e, 1400 - (240 + hash(k + 9) * 200) * e + 1300 * e * e, 6, 7); ctx.fill(); }
        MH_ARM(ctx, x, y, ang, 140, S);
        b5Hand(ctx, { x, y, ang, s: R.s, flip: true, skin: S, curl: [0.5, 0.55, 0.6, 0.7].map((c, i) => c + 0.5 * grasp * (1 - (ds > 0 && ds < 0.12 ? 0.6 : 0)) + 0.55 * clench + tr.fingers[i] * 3.2 + 0.18 * Math.max(0, Math.sin(t * (17 + i * 3.7) + i * 2))), tcurl: 0.35 + 0.3 * grasp, tang: 0.1, spread: 0.06 * (1 - clench) });
        ctx.restore(); });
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
// He takes the spoon again; it shakes. Her hand comes under his fist and closes round it; the tremor quietens;
// together they lift it to his mouth, he eats, his eyes close; then he looks at her, and she at him.
shot(MH_B(29), MH_B(30), (ctx, lt, t) => {
    const u = clamp(lt / 1.818), take = easeInOut(span(t, 51.0, 51.4), 2), up = easeInOut(span(t, 51.35, 52.0), 2), eat = smooth(span(t, 51.95, 52.12)) * (1 - smooth(span(t, 52.3, 52.5)));
    const look = smooth(span(t, 52.3, 52.6)), closed = smooth(span(t, 52.0, 52.12)) * (1 - smooth(span(t, 52.3, 52.42)));
    const cam = { x: 10 * u, y: -20 * up, z: 0.97 + 0.06 * u, r: 0 };
    soft(ctx, 'g4bg', 7, c => ttHomeW(c, t, { x: -100, y: 0, z: 1.4, r: 0 }, { fire: 0.9 }));
    layer(ctx, cam, 1, () => { ctx.save(); ctx.translate(0, -MH_MEAL.off);
        const tr = mhTremor(t, 1 - 0.78 * take, 1, 65), st = Object.assign(mhMealHand(up, tr), { tr });
        mhMealFaces(ctx, t,
            { lookX: lerp(0.5, 0.2, up) + 0.55 * look, lookY: lerp(0.75, 0.35, up) - 0.25 * look, yaw: 0.32 + 0.12 * look, jaw: 0.22 * smooth(span(t, 51.78, 51.95)) * (1 - eat * 0.6), blink: closed, browIn: 0.7 - 0.3 * look, browUp: 0.45 + 0.2 * look, tear: 0.35 + 0.4 * u, press: 0.3 * eat, frown: 0, sweat: 0.2 },
            { lookX: lerp(-0.75, -0.6, look), lookY: lerp(0.45, 0.25, up), browIn: 0.5 - 0.2 * look, browUp: 0.45, tear: 0.7, smile: 0.32 * look, sad: 0.4 * (1 - look), press: 0.1 },
            { daX: -40 * take, daY: 14 * take });
        mhMealTable(ctx, t, {});
        // her arm reaches; her hand closes under his fist from his little-finger side and holds it
        const g = mhMealGeo(st), fc = [g.H.x + Math.cos(g.H.ang) * 95, g.H.y + Math.sin(g.H.ang) * 95], tw = [fc[0] + 120, fc[1] + 60], hx = lerp(860, tw[0], take), hy = lerp(1420, tw[1], take), ha = lerp(Math.PI - 0.05, Math.PI - 0.38, take);
        const herBehind = () => mhMealHerArm(ctx, [hx, hy], ha, [0.45, 0.5, 0.55, 0.6].map(c => c - 0.15 * take), MH_LT_EVE, { flip: true, tcurl: 0.3, tang: 0.5 });
        mhMealArm(ctx, st, MH_LT_EVE, { soup: 0.8 * (1 - smooth(span(t, 51.98, 52.15))) });
        herBehind();
        ctx.restore(); });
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
