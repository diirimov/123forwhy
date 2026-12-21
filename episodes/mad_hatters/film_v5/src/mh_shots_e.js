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
// The paper is tossed onto the workbench under the lamp: it falls flat (its shadow closes in as it drops), lands on
// the drop (54.545) with a puff of felt dust and a little slide; then the camera reads it, as a person would: from
// the masthead down to the headline, pushing in on MERCURY. Paper fibre, a fold, a curled corner, the lamp's falloff.
function mhPaperTex(ctx, w, h, seed) {   // grain, fibres and foxing over a paper rectangle centred at the origin
    const r = rngFrom(seed); ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip();
    ttGrime(ctx, -w / 2, -h / 2, w, h, 0.18, seed, 0.6);
    ctx.lineWidth = 1; for (let k = 0; k < 160; k++) { const x = (r() - 0.5) * w, y = (r() - 0.5) * h, a = r() * TAU, L = 6 + r() * 16; ctx.strokeStyle = `rgba(${r() < 0.5 ? '90,70,40' : '255,250,235'},${0.06 + r() * 0.08})`; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); ctx.stroke(); }
    // the centre fold: a soft valley (dark on the lamp's far side, a highlight on the near)
    ctx.fillStyle = lg(ctx, -30, 0, 30, 0, [[0, 'rgba(0,0,0,0)'], [0.45, 'rgba(60,40,20,0.18)'], [0.55, 'rgba(255,250,235,0.25)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-30, -h / 2, 60, h);
    ctx.fillStyle = lg(ctx, 0, -40, 0, 40, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(60,40,20,0.12)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-w / 2, -40, w, 80);
    ctx.restore();
}
shot(MH_B(30) + MH_BAR / 2, MH_B(32), (ctx, lt, t) => {
    const land = 54.545, d = t - land, fall = clamp((t - 53.85) / (land - 53.85)), hgt = d < 0 ? 1 - easeIn(fall, 2.2) : 0, imp = d > 0 ? Math.exp(-d / 0.1) : 0;
    const read = easeInOut(clamp((t - 54.75) / 1.55), 2);
    const cam = { x: lerp(0, 20, read), y: lerp(-40, 120, read) + 6 * imp, z: lerp(0.94, 1.16, read) + 0.012 * imp, r: 0 };
    // the bench under the lamp: worn planks, a hat block, shears, a felt pelt, a cold teacup
    layer(ctx, cam, 1, () => {
        ctx.fillStyle = lg(ctx, 0, -300, 0, 2300, [[0, '#4a3020'], [0.5, '#6a4428'], [1, '#2a1a0e']]); ctx.fillRect(-400, -400, 1900, 2800);
        ctx.strokeStyle = 'rgba(30,18,10,0.6)'; ctx.lineWidth = 3; for (let k = -2; k < 14; k++) { ctx.beginPath(); ctx.moveTo(-400, k * 190 + 40); ctx.lineTo(1500, k * 190 + 10); ctx.stroke(); }
        ttGrime(ctx, -400, -400, 1900, 2800, 0.55, 21);
        ctx.save(); ctx.translate(-40, 260); mhHatBlock(ctx, 0, 0, 1.3, t); ctx.restore();
        ctx.save(); ctx.translate(980, 1500); ctx.rotate(-0.6); mhShears(ctx, 0, 0, 1.2, 0.1); ctx.restore();
        ctx.fillStyle = '#7a6048'; ctx.beginPath(); ctx.ellipse(1040, 380, 200, 120, 0.4, 0, TAU); ctx.fill(); ttGrime(ctx, 840, 260, 400, 240, 0.5, 33);
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(ctx, 70, 1720, 120, 40); ctx.fill(); ctx.fillStyle = '#e8e0d0'; ellipse(ctx, 60, 1700, 110, 38); ctx.fill(); ctx.fillStyle = '#5a3a1a'; ellipse(ctx, 60, 1694, 70, 22); ctx.fill();
        // the paper: its shadow is wide and soft while it is in the air, tight once it lies flat
        const sc = 1.0 + 0.22 * hgt, rot = lerp(-0.04, -0.32, hgt) + 0.03 * Math.sin(t * 9) * hgt - (d > 0 ? 0.03 * (1 - Math.exp(-d / 0.15)) : 0), slide = d > 0 ? 26 * (1 - Math.exp(-d / 0.12)) : 0;
        const px = 540 + 40 * hgt + slide, py = 900 - 80 * hgt;
        ctx.save(); ctx.globalAlpha = lerp(0.55, 0.22, hgt); ctx.filter = `blur(${Math.round(4 + 30 * hgt)}px)`; ctx.fillStyle = '#000';
        ctx.translate(px + 18 + 160 * hgt, py + 24 + 120 * hgt); ctx.rotate(rot); ctx.fillRect(-380 * sc, -500 * sc, 760 * sc, 1000 * sc); ctx.restore();
        ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.scale(sc, sc * (1 - 0.05 * hgt * Math.sin(t * 14)));   // a slight flutter in the air
        mhNewspaper(ctx, 0, 0, 1, 0, t); mhPaperTex(ctx, 760, 1000, 77);
        // the lower-right corner curls up off the bench; the lamp falls off across the sheet
        ctx.fillStyle = lg(ctx, 300, 420, 380, 500, [[0, '#d8c8a2'], [1, '#f4ead0']]); ctx.beginPath(); ctx.moveTo(380, 380); ctx.quadraticCurveTo(330, 430, 290, 500); ctx.lineTo(380, 500); ctx.closePath(); ctx.fillStyle = '#3a2414'; ctx.fill();
        ctx.fillStyle = lg(ctx, 380, 380, 290, 500, [[0, '#cbb88e'], [1, '#f2e6c8']]); ctx.beginPath(); ctx.moveTo(380, 380); ctx.quadraticCurveTo(340, 470, 290, 500); ctx.quadraticCurveTo(330, 440, 380, 380); ctx.fill();
        ctx.fillStyle = rg(ctx, -260, -400, 50, 1100, [[0, 'rgba(255,240,200,0.18)'], [0.6, 'rgba(0,0,0,0)'], [1, 'rgba(30,15,5,0.35)']]); ctx.fillRect(-380, -500, 760, 1000);
        ctx.restore();
        if (d > 0) { for (let k = 0; k < 26; k++) { const a = (k / 26) * TAU + hash(k) * 0.3, v = 180 + hash(k + 5) * 260, e = d, r = 1 - Math.exp(-e / 0.35);   // felt dust blown out from under the sheet
            const x = px + Math.cos(a) * (420 + v * r), y = py + Math.sin(a) * (540 + v * r) - 40 * e; ctx.fillStyle = `rgba(230,210,180,${0.35 * Math.exp(-e / 0.7)})`; ellipse(ctx, x, y, 5 + 10 * r, 5 + 10 * r); ctx.fill(); }
            ttMotes(ctx, t, 100, 300, 900, 1300, 50, '#e8d8b8', 0.7 * Math.exp(-d / 0.9), 17); }
    });
    bd2Light(ctx, '#6a5040', [{ x: 260, y: 360, r: 1400, c: '#fff0d0', k: 0.75 }, { x: 900, y: 1500, r: 700, c: '#ffc888', k: 0.2 }]);
}, { post: { grade: 'rgba(130,100,60,0.22)', vig: 0.95 } });
// ---------------------------------------------------------------- H2 · the news on the factory floor (56.364 – 57.273)
// Not a chorus line: each worker takes the news their own way, on their own time. One throws his cap up, one claps,
// one presses her hand to her chest and closes her eyes, an old man takes his hat off and holds it, a young woman
// hugs her friend. Out of focus behind them the machines keep running.
shot(MH_B(32), MH_B(32) + MH_BAR / 2, (ctx, lt, t) => {
    const cam = { x: 14 * lt, y: -20 * lt, z: 1.0 + 0.04 * lt, r: 0 }, Lt = { x: -0.5, key: '#ffe0b0', amb: '#3a2a24', rim: '#fff0d0', rimK: 0.8, k: 1 };
    soft(ctx, 'h2bg', 5, c => mhFactory(c, t, { x: 0, y: 200, z: 1.2, r: 0 }, {}));
    layer(ctx, cam, 1, () => {
        const ease = (a, b) => easeInOut(span(t, a, b), 2);
        const W = [
            { x: 130, y: 1700, s: 0.74, seed: 151, sex: 'm', dir: 1, act: () => { const u = ease(56.42, 56.6), dn = ease(57.0, 57.25); return { handN: [70, lerp(230, -430, u) + 300 * dn], handF: [-80, lerp(230, -60, u) + 120 * dn], ex: { smile: 0.8, cheek: 0.6, jaw: 0.22, lookY: -0.6 * u, yaw: 0.2 } }; }, toss: 56.6 },
            { x: 340, y: 1630, s: 0.68, seed: 154, sex: 'f', dir: 1, act: () => { const u = ease(56.5, 56.9); return { handN: [40, lerp(230, 60, u)], handF: [10, lerp(230, 70, u)], ex: { smile: 0.25 * u, browUp: 0.6, blink: smooth(span(t, 56.75, 56.85)), tear: 0.6 * u, sad: 0.2, yaw: 0.1, lookY: 0.3 } }; } },
            { x: 560, y: 1720, s: 0.76, seed: 157, sex: 'm', dir: -1, act: () => { const c = Math.max(0, Math.sin((t - 56.45) * 15)) ** 2, on = t > 56.45 ? 1 : 0; return { handN: [lerp(40, 70, c * on), 70], handF: [lerp(-40, -70, c * on), 72], ex: { smile: 0.6 * on, cheek: 0.4, jaw: 0.1 + 0.1 * c, yaw: -0.2, lookX: 0.4 } }; } },
            { x: 790, y: 1640, s: 0.69, seed: 160, sex: 'm', dir: -1, old: true, act: () => { const u = ease(56.55, 57.0); return { handN: [lerp(30, 20, u), lerp(230, 10, u)], handF: [-20, 230], ex: { smile: 0.15, browUp: 0.5, browIn: 0.3, lookY: 0.2 + 0.4 * u, tear: 0.4, yaw: -0.25 } }; } },
            { x: 980, y: 1730, s: 0.74, seed: 163, sex: 'f', dir: -1, act: () => { const u = ease(56.4, 56.75); return { handN: [lerp(30, -140, u), lerp(230, 40, u)], handF: [lerp(-30, -170, u), lerp(230, -10, u)], lean: -0.08 * u, ex: { smile: 0.7 * u, cheek: 0.5, jaw: 0.15 * u, squint: 0.3 * u, yaw: -0.3 } }; } },
        ];
        W.forEach((w, i) => { const P = mhTownsperson(w.seed, { adult: true, worker: true, sex: w.sex }), A = w.act(); if (w.old) Object.assign(P, { age: 0.8, hairCol: '#a8a096', skin: TT_SKIN.old });
            const pose = ttIdlePose(t + i * 1.7, { seed: w.seed, dir: w.dir, turn: 0.3, handN: A.handN, handF: A.handF, ex: Object.assign({}, A.ex) });
            if (A.lean) pose.lean = (pose.lean || 0) + A.lean;
            ttFigure(ctx, w.x, w.y, w.s, P, pose, Lt, t + i * 1.7); contactShadow(ctx, w.x, w.y + 2, 110, 0.35);
            if (w.toss) { const h = t - w.toss; if (h > 0) { const hx = w.x + 40 * h, hy = w.y - 600 * w.s * 1.5 - 1100 * h + 1400 * h * h; ctx.save(); ctx.translate(hx, hy); ctx.rotate(h * 7); mhHatSide(ctx, 'derby', 1.0, '#5a4030', -0.5); ctx.restore(); } }
            if (w.old) { const u = clamp((t - 56.55) / 0.45); ctx.save(); ctx.translate(lerp(w.x + 10, w.x + 20, u), lerp(w.y - 1000 * w.s * 0.93, w.y - 600 * w.s, smooth(u))); ctx.rotate(lerp(0, 1.2, smooth(u))); mhHatSide(ctx, 'top', 0.75, '#1a1418', -0.5); ctx.restore(); }
        });
        ttMotes(ctx, t, 0, 300, 1080, 1200, 70, '#fff0d0', 0.5, 41);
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
        ctx.save(); ctx.translate(520, 1210); ctx.rotate(-0.04); mhGirlHat(ctx, 1.5, MH_LT_NIGHT, t, { bow: 1, tails: true, flutter: 0.15 + 0.1 * Math.sin(t * 0.9), felt: '#a88860', red: '#a81c26' }); ctx.restore();   // a draught from the window stirs the ribbon tails
        ctx.fillStyle = 'rgba(190,180,160,0.1)'; ellipse(ctx, 520, 1160, 260, 70); ctx.fill();
        const secs = Math.floor(t / BM.beat); mhPocketWatch(ctx, 850, 1420, 0.85, secs, {});
        ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(850, 1320); ctx.bezierCurveTo(800, 1260, 700, 1380, 640, 1340); ctx.stroke();
    });
    bd2Light(ctx, '#2a3050', [{ x: 300, y: 1150, r: 1000, c: '#ffb060', k: 0.95 * (1 - 0.6 * dark) }, { x: 760, y: 500, r: 700, c: '#a9bcff', k: 0.35 }]);
    if (dark > 0) { ctx.save(); ctx.fillStyle = `rgba(6,8,20,${0.55 * dark})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    ttMotes(ctx, t, 150, 700, 800, 700, 40, '#ffd8a0', 0.55 * (1 - dark), 57);   // dust turning in the lamp light
    if (d > 0) flash(ctx, 0.14 * Math.exp(-d / 0.08), '255,200,150');
}, { post: { grade: 'rgba(40,40,80,0.2)', vig: 1.0 } });
