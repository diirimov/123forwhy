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
// ---------------------------------------------------------------- the meal (V4): one layout for G1 and G4
// A closer three-quarter two-shot. Him left, her right, the table edge at 1110, his bowl in front, between them.
// HIS arms only ever lie on the table on his side (elbows left of the bowl); HER feeding arm comes from her own
// near shoulder and stays above his hands. Every arm is one continuous silhouette (mhArm) from its shoulder.
const MH_MEAL = { him: [300, 560, 1.25], her: [830, 610, 1.15], edge: 1110, bowl: [705, 1222], bs: 0.9, mouth: [388, 800],
    shR: [520, 905], shL: [95, 925], herSh: [655, 975], herShR: [1010, 985], shirt: '#e4dccb', dress: '#4e6a4a', cuff: '#f2ead8' };
function mhMealTable(ctx, t, o = {}) {
    const M = MH_MEAL, e = M.edge;
    ctx.fillStyle = lg(ctx, 0, e, 0, 1920, [[0, '#ece0c4'], [0.06, '#cdbd96'], [1, '#5a4a30']]); ctx.fillRect(-200, e, 1500, 1000);
    ctx.fillStyle = 'rgba(255,250,235,0.5)'; ctx.fillRect(-200, e, 1500, 5);
    ctx.strokeStyle = 'rgba(120,100,70,0.22)'; ctx.lineWidth = 2; for (let k = 1; k < 8; k++) { ctx.beginPath(); ctx.moveTo(-200, e + k * 70 + k * k * 6); ctx.lineTo(1300, e + k * 70 + k * k * 6); ctx.stroke(); }
    // her plate of bread, a water glass, a folded napkin (the lived-in table)
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ellipse(ctx, 990, 1390, 130, 24); ctx.fill(); ctx.fillStyle = '#efe6d2'; ellipse(ctx, 990, 1376, 128, 30); ctx.fill();
    ctx.fillStyle = '#c8904a'; ellipse(ctx, 965, 1358, 56, 22); ctx.fill(); ctx.fillStyle = '#e0b070'; ellipse(ctx, 1025, 1362, 42, 18); ctx.fill();
    ctx.fillStyle = lg(ctx, 40, 0, 150, 0, [[0, 'rgba(200,210,220,0.35)'], [0.35, 'rgba(255,255,255,0.55)'], [1, 'rgba(120,130,140,0.4)']]); ctx.beginPath(); ctx.moveTo(40, 1450); ctx.lineTo(150, 1450); ctx.lineTo(138, 1620); ctx.lineTo(52, 1620); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.stroke();
    ctx.fillStyle = 'rgba(190,210,220,0.28)'; ctx.fillRect(54, 1520, 82, 96);
    ctx.fillStyle = lg(ctx, 0, 1640, 0, 1800, [[0, '#f4ecdc'], [1, '#cfc4ae']]); ctx.beginPath(); ctx.moveTo(640, 1660); ctx.lineTo(920, 1640); ctx.lineTo(950, 1790); ctx.lineTo(620, 1810); ctx.closePath(); ctx.fill();
    mhBowl(ctx, M.bowl[0], M.bowl[1], M.bs, t, o);
}
function mhMealFaces(ctx, t, exH, exD, o = {}) {
    const M = MH_MEAL;
    ttFace(ctx, M.her[0] + (o.daX || 0), M.her[1] + (o.daY || 0), M.her[2], MH_DA, Object.assign({}, TT_EX.tender, { yaw: -0.36, smile: 0, cheek: 0, squint: 0 }, exD), MH_LT_EVE, t + 3.1);
    ttFace(ctx, M.him[0], M.him[1], M.him[2], MH_H4, Object.assign({}, TT_EX.tired, { yaw: 0.3, smile: 0 }, exH), MH_LT_EVE, t);
}
// his hand lying flat on the cloth (palm down, the fingers relaxed and twitching), from a continuous sleeved arm
function mhMealRestArm(ctx, t, sh, el, wr, ang, seed, k = 1, flip = false) {
    const tr = mhTremor(t, 0.7 * k, 0.2, seed), w = [wr[0] + tr.wristY * 2, wr[1] + tr.wristY];
    mhArm(ctx, sh, el, w, { r0: 44, r1: 37, r2: 30, sleeve: MH_MEAL.shirt, cuff: shade(MH_MEAL.shirt, 0.06), Lt: MH_LT_EVE });
    ctx.fillStyle = 'rgba(40,24,10,0.25)'; ellipse(ctx, w[0] + Math.cos(ang) * 80, w[1] + 30, 100, 14); ctx.fill();
    b5Hand(ctx, { x: w[0], y: w[1], ang: ang + tr.wrist, s: 1.15, flip, skin: MH_SKIN.hatterOld, curl: [0.3, 0.28, 0.3, 0.36].map((c, i) => c + tr.fingers[i] * 2.6), tcurl: 0.2, tang: 0.55, spread: 0.06 });
}
// her hand on the spoon: a proper hold, the handle between the thumb and the index finger, the bowl beyond the tips
const MH_SPOONHOLD = { curl: [0.55, 0.85, 1.0, 1.05], tcurl: 0.35, tang: 0.15, spread: 0.02 };
function mhHerSpoonWrist(bowlPos, dir, flip) {   // the wrist position that puts the spoon's bowl at bowlPos, pointing along dir
    const H = Object.assign({ x: 0, y: 0, ang: dir, s: 1.05, flip }, MH_SPOONHOLD), p = mhHandTips(H).pinch;
    return [bowlPos[0] - Math.cos(dir) * 150 - p[0], bowlPos[1] - Math.sin(dir) * 150 - p[1]];
}
function mhHerFeedArm(ctx, W, dir, soup, Lt, o = {}) {
    const M = MH_MEAL, el = mhElbow(M.herSh, W, 250, 240, j => j[1] + 0.4 * j[0]);
    mhArm(ctx, M.herSh, el, W, { r0: 50, r1: 38, r2: 28, sleeve: M.dress, cuff: M.cuff, Lt });
    const H = Object.assign({ x: W[0], y: W[1], ang: dir, s: 1.05, flip: true, skin: MH_SKIN.girl }, MH_SPOONHOLD), p = mhHandTips(H).pinch;
    b5Hand(ctx, Object.assign({}, H, { only: 'body' }));
    if (o.spoon !== false) mhSpoon(ctx, p[0] + Math.cos(dir) * 150, p[1] + Math.sin(dir) * 150, 0.95, dir, soup);
    b5Hand(ctx, Object.assign({}, H, { only: 'thumb' }));
}
// her other hand resting on the cloth at her side
function mhHerRestHand(ctx, t, Lt) {
    const M = MH_MEAL; mhArm(ctx, M.herShR, [1030, 1215], [930, 1300], { r0: 50, r1: 38, r2: 28, sleeve: M.dress, cuff: M.cuff, Lt });
    b5Hand(ctx, { x: 930, y: 1300, ang: Math.PI - 0.15, s: 1.0, flip: false, skin: MH_SKIN.girl, curl: [0.35, 0.4, 0.45, 0.55], tcurl: 0.25, tang: 0.5, spread: 0.03 });
}
// ---------------------------------------------------------------- G1 · the table, years later (47.273 – 49.091)
// He grips the spoon in his fist and tries to lift it; the tremor grows with the effort, the soup drips back; at 48.45
// the spoon slips from his fingers, falls and clatters into the bowl; his hand sinks to the cloth and lies there,
// trembling. He looks down at it, ashamed. She watches, her hand still on the table.
const MH_G1_DROP = 48.45;
const MH_SPOON_REST = Math.PI - 0.45;   // the fallen spoon: bowl in the soup, the handle up over the rim towards her side
// his resting arms: the upper arms hang straight from the shoulders, the elbows on the table just past its far edge,
// the forearms and hands lie on the cloth pointing inwards (well clear of the bowl and of her side of the table)
const MH_RESTR = { el: [545, 1150], w: [520, 1222], ang: 2.55, flip: false }, MH_RESTL = { el: [78, 1150], w: [150, 1218], ang: 0.55, flip: false };
function mhG1Hand(t) {   // his right wrist / hand angle while he holds the spoon (elbow on the table at 430,1190)
    const lift = easeInOut(span(t, 47.85, 48.42), 2), tr = mhTremor(t, 1.0, clamp(0.3 + lift * 1.2), 63);
    return { W: [585 + 10 * lift + tr.wristY * 7, lerp(1175, 1050, lift) + tr.wristY * 5], ang: lerp(-0.15, -0.75, lift) + tr.wrist * 3, sdir: lerp(0.75, 0.55, lift) + tr.wrist * 4, tr, lift };
}
function mhG1Geo(g, open = 0) {
    const H = { x: g.W[0], y: g.W[1], ang: g.ang, s: 1.15, flip: true, skin: MH_SKIN.hatterOld, curl: [1.25, 1.35, 1.4, 1.3].map((c, i) => c - open * (0.7 + 0.1 * i) + g.tr.fingers[i] * 1.6), tcurl: 0.62 - 0.3 * open, tang: -0.1, spread: 0.02 };
    const p = mhHandTips(H).pinch; return { H, p, bw: [p[0] + Math.cos(g.sdir) * 165, p[1] + Math.sin(g.sdir) * 165] };
}
shot(MH_B(27), MH_B(28), (ctx, lt, t) => {
    const M = MH_MEAL, u = clamp(lt / 1.818), rack = easeInOut(span(t, 47.4, 48.1), 2), drop = MH_G1_DROP, dd = t - drop;
    const sink = smooth(span(t, drop + 0.05, drop + 0.4)), shame = smooth(span(t, 48.55, 48.9));
    const cam = { x: 0, y: 0, z: 1.0 + 0.04 * u, r: 0 };
    soft(ctx, 'g1bg', 6, c => ttHomeW(c, t, { x: 100, y: -260, z: 1.3, r: 0 }, { fire: 0.9 }));
    soft(ctx, 'g1hat', Math.round(1 + 6 * rack), c => { c.fillStyle = lg(c, 0, 196, 0, 226, [[0, '#6a4428'], [1, '#2a180c']]); c.fillRect(440, 196, 260, 28);
        c.save(); c.translate(570, 150); c.rotate(-0.08); mhGirlHat(c, 0.55, MH_LT_EVE, t, { bow: 1, tails: true, flutter: 0 }); c.restore(); });
    const people = () => {
        const g = mhG1Hand(Math.min(t, drop)), gl = mhG1Hand(t), held = t < drop;
        mhMealFaces(ctx, t,
            { lookX: lerp(0.75, 0.45, shame), lookY: lerp(0.85 - 0.25 * g.lift, 0.98, shame), yaw: lerp(0.3, 0.12, shame), pitch: 0.15 * shame, browIn: 0.85, browUp: 0.3 + 0.5 * shame, press: 0.55, down: 0.3 + 0.35 * shame, sweat: 0.3, pallor: 0.2, flush: 0.35 * shame, squint: 0.25 * g.lift * (1 - shame), jaw: 0.04 + 0.1 * clamp(dd / 0.15) * (1 - shame), blink: dd > 0 && dd < 0.1 ? 1 : undefined },
            { lookX: lerp(-0.75, -0.6, shame), lookY: 0.55 + 0.1 * g.lift, browIn: 0.45 + 0.35 * clamp(dd / 0.2), browUp: 0.4 + 0.3 * shame, press: 0.25, sad: 0.6 * shame, jaw: 0.08 * clamp(dd / 0.15) * (1 - shame), wide: 0.35 * clamp(dd / 0.1) * (1 - shame), down: 0.2 * shame });
        mhMealTable(ctx, t, { ripple: dd > 0 ? Math.exp(-dd / 0.5) + 0.15 : 0.15 * g.lift, rx: -10 });
        mhHerRestHand(ctx, t, MH_LT_EVE);
        // his far (left) hand lies on the table
        mhMealRestArm(ctx, t, M.shL, MH_RESTL.el, MH_RESTL.w, MH_RESTL.ang, 71, 1, MH_RESTL.flip);
        // his right arm: elbow on the table, the fist round the spoon; after the slip the hand sinks to the cloth
        const restW = MH_RESTR.w, W = [lerp(gl.W[0], restW[0], sink), lerp(gl.W[1], restW[1], sink)], ang = sink > 0.5 ? MH_RESTR.ang + gl.tr.wrist : gl.ang;
        mhArm(ctx, M.shR, [lerp(500, MH_RESTR.el[0], sink), lerp(1150, MH_RESTR.el[1], sink)], W, { r0: 44, r1: 37, r2: 30, sleeve: M.shirt, cuff: shade(M.shirt, 0.06), Lt: MH_LT_EVE });
        const G = mhG1Geo(Object.assign({}, gl, { W, ang }), dd > 0 ? 0.55 * clamp(dd / 0.1) * (1 - sink) : 0);
        if (sink > 0.3) { ctx.fillStyle = `rgba(40,24,10,${0.25 * sink})`; ellipse(ctx, W[0] + Math.cos(MH_RESTR.ang) * 80, W[1] + 30, 100, 14); ctx.fill(); }
        if (sink > 0.5) Object.assign(G.H, { flip: MH_RESTR.flip, curl: [0.3, 0.28, 0.3, 0.36].map((c, i) => c + gl.tr.fingers[i] * 2.6), tcurl: 0.2, tang: 0.55, spread: 0.06 });
        b5Hand(ctx, Object.assign({}, G.H, { only: 'body' }));
        if (held) mhSpoon(ctx, G.bw[0], G.bw[1], 0.95, gl.sdir, 0.85 - 0.45 * gl.lift);
        b5Hand(ctx, Object.assign({}, G.H, { only: 'thumb' }));
        // drips from the spoon bowl back into the soup (each one falls under gravity from where the spoon was)
        for (let k = 0; k < 5; k++) { const tk = 48.0 + k * 0.08 + hash(k + 7) * 0.04; if (t < tk || tk > drop) continue;
            const s0 = mhG1Geo(mhG1Hand(tk)).bw, a = t - tk, y = s0[1] + 30 * a + 1300 * a * a; if (y > M.bowl[1]) continue;
            ctx.fillStyle = 'rgba(200,138,58,0.9)'; ellipse(ctx, s0[0] + 8 * (hash(k) - 0.5), y, 5, 7 + Math.min(9, a * 36)); ctx.fill(); }
        if (!held) {   // the spoon falls from the fingers into the bowl, turning; clink, splash, a little rock
            const g0 = mhG1Geo(mhG1Hand(drop)), B = M.bowl, land = 0.22, q = clamp(dd / land);
            const x = lerp(g0.bw[0], B[0] + 10, q), y = dd < land ? g0.bw[1] + (B[1] - 14 - g0.bw[1]) * (dd / land) ** 2 : B[1] - 14;
            const rest = MH_SPOON_REST, rock = dd > land ? 0.12 * Math.exp(-(dd - land) / 0.18) * Math.sin((dd - land) * 34) : 0;
            mhSpoon(ctx, x, y, 0.95, lerp(mhG1Hand(drop).sdir, rest, smooth(q)) + rock, 0);
            if (dd > land) { const e = dd - land; for (let k = 0; k < 9; k++) { const vx = (hash(k + 30) - 0.5) * 380, vy = -240 - hash(k + 40) * 320, px = B[0] + 10 + vx * e, py = B[1] - 8 + vy * e + 1300 * e * e;
                if (py < B[1] + 8 && e < 0.5) { ctx.fillStyle = `rgba(210,150,70,${0.9 - e})`; ellipse(ctx, px, py, 4.5, 5.5); ctx.fill(); } }
                ctx.strokeStyle = `rgba(255,230,180,${0.6 * Math.exp(-e / 0.2)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(B[0] + 10, B[1] + 2, 36 + 140 * e, 9 + 26 * e, 0, 0, TAU); ctx.stroke(); }
        }
    };
    layer(ctx, cam, 1, () => { if (rack < 0.98) { soft(ctx, 'g1ppl', Math.round(6 - 5 * rack), c => { const o = ctx; ctx = c; c.save(); c.translate(W / 2, H / 2); const z = cam.z; c.scale(z, z); c.translate(-W / 2, -H / 2); people(); c.restore(); ctx = o; }); } else people(); });
    bd2Light(ctx, '#7a5a48', [{ x: 120, y: 700, r: 1300, c: '#ffc888', k: 0.7 }, { x: 570, y: 180, r: 300, c: '#ffe0b0', k: 0.3 * (1 - rack) }]);
}, { post: { grade: 'rgba(140,80,30,0.22)', vig: 0.9 } });
// ---------------------------------------------------------------- G2 · his hand on the cloth (49.091 – 50.0)
// ECU framed like B1's right hand: the old hand lies on the tablecloth beside the bowl, the spoon in the soup where
// it fell. The fingers twitch, each on its own; it lifts a little, gives up, settles. (The match cut follows.)
shot(MH_B(28), MH_B(28) + MH_BAR / 2, (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.05 + 0.03 * clamp(lt / 0.9), r: 0 };
    soft(ctx, 'g2bg', 8, c => ttHomeW(c, t, { x: 300, y: 300, z: 1.6, r: 0 }, { fire: 0.9 }));
    layer(ctx, cam, 1, () => { ctx.save(); ctx.translate(0, -300);
        ctx.fillStyle = lg(ctx, 0, 1180, 0, 2220, [[0, '#e8dcc0'], [0.08, '#c8b890'], [1, '#5a4a30']]); ctx.fillRect(-200, 1180, 1500, 1100);
        mhBowl(ctx, 380, 1420, 1.6, t, { ripple: 0.3, rx: 30 });
        mhSpoon(ctx, 360, 1412, 1.3, 0.5, 0.3);
        const S = MH_SKIN.hatterOld, tr = mhTremor(t, 1.1, 0.5, 61), lift = Math.sin(Math.PI * smooth(span(t, 49.3, 49.75)));
        const w = [760 + tr.wristY * 6, 1560 - 36 * lift + tr.wristY * 4], ang = Math.PI + 0.42 + tr.wrist * 2.5 - 0.1 * lift;
        ctx.fillStyle = 'rgba(40,24,10,0.25)'; ellipse(ctx, w[0] - 150, w[1] + 60 + 30 * lift, 190, 22); ctx.fill();
        mhArm(ctx, [1300, 2100], [1180, 1800], w, { r0: 90, r1: 70, r2: 52, skin: S, sleeve: '#e4dccb', rolled: 0.82, Lt: MH_LT_EVE });
        b5Hand(ctx, { x: w[0], y: w[1], ang, s: 1.55, flip: false, skin: S, curl: [0.3, 0.32, 0.36, 0.42].map((c, i) => c + 0.25 * lift + tr.fingers[i] * 3.2 + 0.12 * Math.max(0, Math.sin(t * (13 + i * 3.1) + i * 2)) ** 3), tcurl: 0.25, tang: 0.5, spread: 0.07 });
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
// ---------------------------------------------------------------- G4 · she feeds him (50.909 – 52.727)
// His hands stay on the table. She takes the spoon from his bowl herself, fills it, and brings it to his mouth,
// steady and slow; he opens his mouth a little, takes it, closes his eyes; then they look at each other.
shot(MH_B(29), MH_B(30), (ctx, lt, t) => {
    const M = MH_MEAL, u = clamp(lt / 1.818);
    const reach = easeInOut(span(t, 50.95, 51.25), 2), dip = Math.sin(Math.PI * smooth(span(t, 51.25, 51.45))), carry = easeInOut(span(t, 51.45, 52.0), 2.2);
    const open = smooth(span(t, 51.78, 51.95)) * (1 - smooth(span(t, 52.12, 52.25))), back = easeInOut(span(t, 52.12, 52.42), 2), look = smooth(span(t, 52.3, 52.55));
    const closed = smooth(span(t, 52.05, 52.15)) * (1 - smooth(span(t, 52.28, 52.38)));
    const cam = { x: -20 * u, y: -10 * u, z: 1.02 + 0.06 * u, r: 0 };
    soft(ctx, 'g4bg', 7, c => ttHomeW(c, t, { x: -100, y: -200, z: 1.4, r: 0 }, { fire: 0.9 }));
    layer(ctx, cam, 1, () => {
        mhMealFaces(ctx, t,
            { lookX: lerp(0.75, 0.45, carry) + 0.4 * look, lookY: lerp(0.9, 0.35, carry) - 0.2 * look, yaw: 0.3 + 0.08 * look, jaw: 0.24 * open, blink: closed, browIn: 0.7 - 0.3 * look, browUp: 0.45 + 0.25 * look, tear: 0.3 + 0.4 * u, press: 0.25 * back * (1 - look), down: 0.25 * (1 - look), sweat: 0.2 },
            { lookX: lerp(-0.4, -0.75, carry), lookY: lerp(0.75, 0.3, carry) - 0.1 * look, browIn: 0.45 - 0.15 * look, browUp: 0.45, tear: 0.7, smile: 0.28 * look, sad: 0.35 * (1 - look), press: 0.1 },
            { daX: -30 * carry * (1 - 0.4 * back), daY: 10 * carry });
        mhMealTable(ctx, t, { ripple: 0.4 * dip, rx: 0 });
        mhHerRestHand(ctx, t, MH_LT_EVE);
        // his hands lie on the table, trembling, apart from her arm
        mhMealRestArm(ctx, t, M.shL, MH_RESTL.el, MH_RESTL.w, MH_RESTL.ang, 71, 1, MH_RESTL.flip);
        mhMealRestArm(ctx, t, M.shR, MH_RESTR.el, MH_RESTR.w, MH_RESTR.ang, 63, 1.1, MH_RESTR.flip);
        // the spoon: lying in the bowl until she lifts it; in the soup for the dip; then carried along an arc to his lips
        const restB = [M.bowl[0] + 10, M.bowl[1] - 14], restDir = MH_SPOON_REST, inSoup = [M.bowl[0] - 10, M.bowl[1] - 4], dipDir = 2.2;
        const lips = [M.mouth[0], M.mouth[1] + 6 - 6 * open], lipsDir = Math.PI + 0.18;
        let B, dir;
        if (t < 51.25) { B = restB; dir = restDir; }
        else if (t < 51.45) { const q = smooth(span(t, 51.25, 51.33)); B = [lerp(restB[0], inSoup[0], q), lerp(restB[1], inSoup[1], q) - 20 * (1 - dip) * smooth(span(t, 51.38, 51.45))]; dir = lerp(restDir, dipDir, q); }
        else { const a = [inSoup[0], inSoup[1] - 20], arc = Math.sin(Math.PI * carry) * 70; B = [lerp(a[0], lips[0], carry) + 20 * arc / 70, lerp(a[1], lips[1], carry) - arc]; dir = lerp(dipDir, lipsDir, smooth(clamp(carry * 1.3))); }
        if (back > 0) { B = [lerp(B[0], B[0] + 90, back), lerp(B[1], B[1] + 60, back)]; }
        // her hand: on the cloth, then it reaches for the spoon's handle; once she holds it, the spoon goes with her hand
        const holdW = mhHerSpoonWrist(B, dir, true), restW = [880, 1170];
        if (t < 51.25) {
            mhSpoon(ctx, restB[0], restB[1], 0.95, restDir, 0);
            if (reach > 0.02) { const W = [lerp(restW[0], holdW[0], reach), lerp(restW[1], holdW[1], reach)], a = lerp(Math.PI - 0.1, dir, reach);
            const el = mhElbow(M.herSh, W, 250, 240, j => j[1] + 0.4 * j[0]); mhArm(ctx, M.herSh, el, W, { r0: 50, r1: 38, r2: 28, sleeve: M.dress, cuff: M.cuff, Lt: MH_LT_EVE });
            b5Hand(ctx, Object.assign({ x: W[0], y: W[1], ang: a, s: 1.05, flip: true, skin: MH_SKIN.girl }, MH_SPOONHOLD, { curl: MH_SPOONHOLD.curl.map(c => c * (0.5 + 0.5 * reach)) })); }
        } else mhHerFeedArm(ctx, holdW, dir, t < 51.33 ? 0 : 0.85 * (1 - smooth(span(t, 51.98, 52.12))), MH_LT_EVE);
    });
    bd2Light(ctx, '#7a5a48', [{ x: 120, y: 700, r: 1300, c: '#ffc888', k: 0.7 }]);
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
        const ease = (a, b) => easeInOut(span(t, a, b), 2), hang = () => null;   // the rig's own relaxed hanging arm (beside the hip, with its own sway)
        // two staggered rows; arms hang naturally unless a worker is doing something; every reaction has its own timing
        const W = [
            // back row
            { x: 250, y: 1500, s: 0.6, seed: 166, sex: 'm', dir: 1, act: () => { const u = ease(56.85, 57.15); return { handN: hang(1, 1), handF: hang(-1, 2), ex: { smile: 0.5 * u, browUp: 0.5 * (1 - u), lookX: lerp(-0.6, 0.3, u), yaw: lerp(-0.3, 0.15, u), jaw: 0.08 * u } }; } },
            { x: 470, y: 1530, s: 0.63, seed: 154, sex: 'f', dir: 1, act: () => { const u = ease(56.5, 56.85); return { handN: hang(1, 3), handF: u > 0.01 ? [lerp(-110, 45, u), lerp(350, 75, u)] : null, ex: { smile: 0.2 * u, browUp: 0.6, browIn: 0.4, blink: smooth(span(t, 56.75, 56.9)), tear: 0.6 * u, yaw: 0.1, lookY: 0.3 } }; } },
            { x: 700, y: 1515, s: 0.62, seed: 157, sex: 'm', dir: -1, act: () => { const on = smooth(span(t, 56.45, 56.55)), c = Math.max(0, Math.sin((t - 56.45) * 13)) ** 2 * on; return { handN: on > 0.01 ? [lerp(130, 70 - 40 * c, on), lerp(350, 95, on)] : null, handF: on > 0.01 ? [lerp(-110, -45 + 35 * c, on), lerp(350, 100, on)] : null, ex: { smile: 0.6 * on, cheek: 0.4, jaw: 0.1 + 0.08 * c, yaw: -0.2, lookX: 0.4 } }; } },
            { x: 960, y: 1545, s: 0.6, seed: 163, sex: 'f', dir: -1, act: () => { const u = ease(56.42, 56.62), d = ease(56.95, 57.25); return { handN: u > 0.01 ? [lerp(130, 30 - 10 * d, u), lerp(350, -20 + 330 * d, u) + 0 * d] : null, handF: u > 0.01 ? [lerp(-110, -10, u), lerp(350, -15, u)] : null, ex: { wide: 0.6 * u * (1 - d), jaw: 0.2 * u, smile: 0.7 * d, cheek: 0.5 * d, browUp: 0.7 * u, yaw: -0.25 } }; } },
            // front row
            { x: 175, y: 1900, s: 0.9, seed: 151, sex: 'm', dir: 1, act: () => { const u = ease(56.42, 56.6), dn = ease(57.0, 57.27); return { handN: u > 0.01 ? [lerp(130, 240, u) - 110 * dn, lerp(350, -400, u) + 750 * dn] : null, handF: null, lean: -0.05 * u, ex: { smile: 0.85, cheek: 0.6, jaw: 0.25, lookY: -0.7 * u, yaw: 0.2 } }; }, toss: 56.6 },
            { x: 890, y: 1890, s: 0.88, seed: 160, sex: 'm', dir: -1, old: true, act: () => { const u = ease(56.55, 57.0); return { handN: [lerp(40, 50, u), lerp(-380, 40, u)], handF: null, pitch: 0.12 * u, ex: { smile: 0.15, browUp: 0.5, browIn: 0.4, lookY: 0.3 + 0.4 * u, tear: 0.45, yaw: -0.25 } }; } },
        ];
        W.forEach((w, i) => { const P = mhTownsperson(w.seed, { adult: true, worker: true, sex: w.sex }), A = w.act(); if (w.old) Object.assign(P, { age: 0.8, hairCol: '#a8a096', skin: TT_SKIN.old });
            const pose = ttIdlePose(t + i * 1.7, { seed: w.seed, dir: w.dir, turn: 0.3, handN: A.handN, handF: A.handF, ex: Object.assign({}, A.ex) });
            if (A.lean) pose.lean = (pose.lean || 0) + A.lean;
            ttFigure(ctx, w.x, w.y, w.s, P, pose, Lt, t + i * 1.7); contactShadow(ctx, w.x, w.y + 2, 150 * w.s, 0.35);
            if (w.toss) { const h = t - w.toss; if (h > 0) { const hx = w.x + 60 * h, hy = w.y - 1450 * w.s - 800 * h + 1400 * h * h; ctx.save(); ctx.translate(hx, hy); ctx.rotate(h * 5); mhHatSide(ctx, 'derby', 0.85 * w.s / 0.74, '#5a4030', -0.5); ctx.restore(); } }
            if (w.old) { const u = smooth(clamp((t - 56.55) / 0.45)); ctx.save(); ctx.translate(w.x + 20 * u, lerp(w.y - 1000 * w.s * 0.93, w.y - 640 * w.s, u)); ctx.rotate(lerp(0, 1.2, u)); mhHatSide(ctx, 'top', 0.75 * w.s / 0.69, '#1a1418', -0.5); ctx.restore(); }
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
