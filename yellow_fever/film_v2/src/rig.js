// ============================================================================
// YELLOW FEVER V2 · body rig.
// Units: character space, origin on the ground between the feet, y down (negative = up). An adult is ~760 tall.
// Limbs are drawn as continuous organic outlines through their joints (no hinge seams), costumes in layers with
// fold strokes; every part is cel-painted from the shot's light, then the whole figure is textured and rim-lit.
// ============================================================================
'use strict';
const rot2 = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]];
const mul2 = (a, k) => [a[0] * k, a[1] * k];
const len2 = a => Math.hypot(a[0], a[1]);
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// 2-bone IK: returns the middle joint. bend = +1/-1 picks the side the joint bows to.
function ik2(A, T, l1, l2, bend) {
    let d = sub2(T, A), dist = len2(d);
    const maxd = (l1 + l2) * 0.999, mind = Math.abs(l1 - l2) + 1;
    if (dist > maxd) { d = mul2(d, maxd / dist); dist = maxd; }
    if (dist < mind) { d = mul2(d, mind / Math.max(dist, 1e-3)); dist = mind; }
    const a = Math.acos(clamp((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1));
    const base = Math.atan2(d[1], d[0]);
    const ang = base + a * bend;
    return [A[0] + Math.cos(ang) * l1, A[1] + Math.sin(ang) * l1];
}
// ---------------------------------------------------------------- pose defaults
function P(o = {}) {
    return Object.assign({
        x: 0, y: 0, s: 1, b: 0, lean: 0, hipX: 0, bob: 0, breath: 0, shrug: 0, twist: 0, sway: 0, wind: 0, vel: 0,
        head: {}, armL: {}, armR: {}, legL: {}, legR: {}, kneel: 0, sit: 0, flip: false, prop: null, hideLegs: false,
    }, o);
}
// proportions
function dims(C) {
    const h = C.h, ch = !!C.child, bw = C.build || 1, f = !!C.female;
    const headS = ch ? h / 4.6 : h / 6.35;
    return {
        h, headS, leg: h * (ch ? 0.44 : 0.47), thigh: h * (ch ? 0.225 : 0.245), shin: h * (ch ? 0.215 : 0.232), torso: h * (ch ? 0.26 : 0.285), neck: headS * 0.24,
        shW: h * (f ? 0.2 : 0.225) * (ch ? 0.92 : 1) * lerp(1, bw, 0.6), hipW: h * (f ? 0.17 : 0.15) * lerp(1, bw, 0.5), waist: h * (f ? 0.115 : 0.13) * bw,
        up: h * (ch ? 0.165 : 0.178), lo: h * (ch ? 0.15 : 0.158), hand: h * (ch ? 0.1 : 0.098), foot: h * 0.13, arm: h * (f ? 0.036 : 0.043) * lerp(1, bw, 0.7), legW: h * (f ? 0.05 : 0.056) * lerp(1, bw, 0.6),
    };
}
// ---------------------------------------------------------------- skeleton
function skeleton(C, p) {
    const D = dims(C), b = clamp(p.b, -1, 1), fw = 0.56 + 0.44 * Math.cos(b * Math.PI / 2);
    const kn = p.kneel, st = p.sit;
    const hipY = -D.leg * (1 - kn * 0.38 - st * 0.42) + p.bob;
    const hip = [p.hipX + p.sway * 8, hipY];
    const lean = p.lean;
    const br = p.breath;
    const chest = add2(hip, rot2([0, -D.torso * (1 + br * 0.012)], lean));
    const neck = add2(chest, rot2([0, -D.neck * 0.4], lean));
    const hd = p.head || {};
    const headTilt = lean * 0.5 + (hd.roll || 0) * 0.3 + (hd.nod || 0);
    const headC = add2(neck, rot2([b * D.headS * 0.08, -D.neck * 0.7 - D.headS * 0.52], lean * 0.6 + (hd.lean || 0)));
    const sh = (s) => add2(chest, rot2([s * D.shW * 0.4 * fw + b * D.shW * 0.06, D.headS * 0.2 - p.shrug * D.headS * 0.18 - br * 2], lean + (p.twist || 0) * s * 0.0));
    const hp_ = (s) => add2(hip, rot2([s * D.hipW / 2 * fw, 0], lean * 0.3));
    const J = { D, b, fw, hip, chest, neck, headC, lean, shL: sh(-1), shR: sh(1), hipL: hp_(-1), hipR: hp_(1) };
    // legs
    for (const [k, s] of [['L', -1], ['R', 1]]) {
        const lg = p['leg' + k] || {};
        let foot;
        if (lg.foot) foot = lg.foot.slice();
        else foot = [s * D.hipW * 0.42 * fw + b * 6 + p.hipX * 0.2, 0];
        if (lg.lift) foot[1] -= lg.lift;
        if (kn > 0 && !lg.foot) { // kneeling: one knee down (s>0), other foot planted forward
            foot = s > 0 ? [s * D.hipW * 0.3 + b * 40, 0] : [s * D.hipW * 0.5 + b * 70, 0];
        }
        const A = J['hip' + k];
        let knee;
        if (kn > 0.5 && s > 0 && !lg.foot) { knee = [A[0] + b * 30, -D.shin * 0.12]; foot = [knee[0] - (b >= 0 ? 1 : -1) * D.shin * 0.9 * Math.abs(b || 0.4) - 10, -10]; }
        else if (st > 0.5 && !lg.foot) { knee = [A[0] + s * 8 + (b || 0.0001) * D.thigh * 0.9, A[1] + 10]; foot = [knee[0] + s * 4, 0]; }
        else knee = ik2(A, foot, D.thigh, D.shin, (b >= 0 ? -1 : 1) * (lg.bend ?? 1) * (Math.abs(b) < 0.2 ? s * -0.0001 - 1e-4 : 1));
        // keep straight-ish legs from snapping: when nearly straight bias knee forward in the facing direction
        J['knee' + k] = knee; J['foot' + k] = foot;
    }
    // arms
    for (const [k, s] of [['L', -1], ['R', 1]]) {
        const ar = p['arm' + k] || {}, A = J['sh' + k];
        let hand;
        if (ar.hand) hand = add2(A, ar.hand);
        else if (ar.abs) hand = ar.abs.slice();
        else {
            const sw = ar.swing || 0, out = ar.out || 0;
            hand = add2(A, rot2([s * (D.hipW * 0.22 + 6 + out * 60), D.up + D.lo - 7], -sw * 0.6 * (b >= 0 ? 1 : -1) + s * out * 0.2 + lean * 0.8));
        }
        const bend = ar.bend ?? (s < 0 ? 1 : -1) * (ar.inward ? -1 : 1);
        const elbow = ik2(A, hand, D.up, D.lo, bend);
        J['el' + k] = elbow; J['hand' + k] = hand;
    }
    return J;
}

// ---------------------------------------------------------------- drawing helpers
function partFill(ctx, pts, color, L, size, o = {}) {
    const path = pathOf(pts, true, o.tension ?? 0.5);
    celFill(ctx, path, color, L, size, o);
    if (o.ink !== false) ink(ctx, path, o.inkW || 2, o.inkC || shadowOf(color, 0.75, '#1a0a10'), o.inkA ?? 0.8, L);
    return path;
}
function folds(ctx, lines, color, a = 0.5, w = 2.4) { for (const ln of lines) taperCurve(ctx, ln[0], ln[1], ln[2], w * (ln[3] ?? 1), 0.3, color, a, w * 1.1 * (ln[3] ?? 1)); }
// a limb as a continuous organic shape through joints; widths at joints, bulge between
function limb(ctx, joints, widths, color, L, o = {}) {
    const c = crSample(joints, 8);
    const n = widths.length;
    const wfn = (u) => { const f = u * (n - 1), i = Math.min(n - 2, Math.floor(f)), k = f - i; let w = lerp(widths[i], widths[i + 1], smooth(k)); if (o.bulge) w *= 1 + o.bulge * Math.sin(Math.PI * clamp(u * 2)) * (u < 0.5 ? 1 : 0); return w; };
    const pts = limbOutline(c, wfn, o.capS ?? true, o.capE ?? true);
    return partFill(ctx, pts, color, L, Math.max(...widths) * 2, o);
}
// ---------------------------------------------------------------- hands
const HANDPOSES = {
    relax: { curl: [0.35, 0.4, 0.45, 0.5], spread: 0.08, thumb: 0.3 },
    fist: { curl: [1.4, 1.4, 1.4, 1.4], spread: 0, thumb: 1.1 },
    open: { curl: [0.05, 0.05, 0.08, 0.1], spread: 0.28, thumb: -0.2 },
    point: { curl: [0, 1.4, 1.4, 1.4], spread: 0.05, thumb: 0.9 },
    grip: { curl: [1.0, 1.05, 1.1, 1.15], spread: 0.02, thumb: 0.7 },
    flat: { curl: [0.05, 0.05, 0.05, 0.05], spread: 0.02, thumb: 0.2 },
    claw: { curl: [0.8, 0.85, 0.9, 0.95], spread: 0.22, thumb: 0.5 },
    cup: { curl: [0.5, 0.55, 0.6, 0.65], spread: 0.03, thumb: 0.55 },
};
// wrist position W, direction angle a (radians, from wrist toward fingers), size = hand length, side s (-1/+1 mirror),
// view: 'back' | 'palm' | 'side'
function hand(ctx, W, a, size, pose, s, skinC, L, o = {}) {
    const hp_ = typeof pose === 'string' ? HANDPOSES[pose] : pose; const k = size / 100;
    const base = hex2rgb(skinC), sh = mix(mix(base, '#a04050', 0.3), '#1a0a14', 0.22), inkC = mix(sh, '#2a0c0c', 0.55);
    const tr = o.tremble ? Math.sin((o.t || 0) * 53) * 0.08 * o.tremble : 0;
    ctx.save(); ctx.translate(W[0], W[1]); ctx.rotate(a + tr); ctx.scale(k, k * s * (o.view === 'side' ? 0.6 : 1));
    const Lh = { dx: Math.cos(-a) * L.dx - Math.sin(-a) * L.dy, dy: (Math.sin(-a) * L.dx + Math.cos(-a) * L.dy) * s, key: L.key, shadow: L.shadow, depth: L.depth };
    // palm (in hand space: x along the hand, y across; fingers from x≈42)
    const palm = [[-4, -20], [14, -24], [40, -22], [46, -10], [46, 8], [42, 20], [20, 22], [2, 16], [-6, 4]];
    const fingers = [[-15, 1.0], [-5, 1.1], [5, 1.04], [14, 0.86]];   // y offset, length factor
    const drawFinger = (i) => {
        const [fy, fl] = fingers[i], c = hp_.curl[i] * (o.curlK ?? 1), sp = (i - 1.5) * hp_.spread;
        let p = [44, fy * (1 + hp_.spread)], ang = sp, pts = [p];
        const segs = [22 * fl, 15 * fl, 12 * fl];
        for (let j = 0; j < 3; j++) { ang += c * (j === 0 ? 0.8 : 1.0); p = add2(p, [Math.cos(ang) * segs[j], Math.sin(ang) * segs[j] * 0.25 + Math.sin(ang) * 0 ]); pts.push(p); }
        // curl folds toward the palm in screen space: project curl as shortening + slight drop
        const proj = pts.map(([x, y], j) => j === 0 ? [x, y] : [x, y + (Math.sin(Math.min(Math.PI / 2, c * j * 0.8)) * 6)]);
        const w = (i === 3 ? 9 : 10.5);
        const outline = limbOutline(crSample(proj, 4), u => w * (1 - u * 0.25), true, true);
        partFill(ctx, outline, mix(base, sh, 0.06 * i), Lh, 14, { shadow: sh, inkW: 1.8, inkC, depth: 0.25, hi: 0.1 });
        if (o.detail !== false && size > 40) { const tip = proj[proj.length - 1]; ctx.fillStyle = col(lightOf(base, 0.3), 0.6); ctx.beginPath(); ctx.ellipse(tip[0] - 4, tip[1], 4, 3, 0, 0, TAU); ctx.fill(); }
    };
    const order = (o.view === 'palm') ? [0, 1, 2, 3] : [3, 2, 1, 0];
    if (o.view !== 'palm') for (const i of order) if (hp_.curl[i] > 0.9) drawFinger(i);
    partFill(ctx, palm, base, Lh, 40, { shadow: sh, inkW: 2, inkC, depth: 0.15, hi: 0.15 });
    if (size > 50) { ctx.strokeStyle = col(sh, 0.45); ctx.lineWidth = 1.4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(18, fingers[i][0] * 0.8); ctx.lineTo(36, fingers[i][0]); ctx.stroke(); } }
    for (const i of order) if (o.view === 'palm' || hp_.curl[i] <= 0.9) drawFinger(i);
    // thumb
    const ta = -0.9 + hp_.thumb * 0.9;
    const t0 = [10, -16], t1 = add2(t0, [Math.cos(ta) * 20, Math.sin(ta) * 20]), t2 = add2(t1, [Math.cos(ta + 0.4 * hp_.thumb) * 17, Math.sin(ta + 0.4 * hp_.thumb) * 17]);
    const th = limbOutline(crSample([t0, t1, t2], 4), u => 13 * (1 - u * 0.3), true, true);
    partFill(ctx, th, base, Lh, 16, { shadow: sh, inkW: 1.9, inkC, depth: 0.22, hi: 0.15 });
    ctx.restore();
}

// ---------------------------------------------------------------- shoes & legs
function shoe(ctx, F, b, D, color, L, s, inkW) {
    const len = D.foot * (0.45 + 0.55 * Math.abs(b)), dir = b >= 0 ? 1 : -1, hgt = D.foot * 0.36;
    const toe = [F[0] + dir * len * 0.75, F[1]], heel = [F[0] - dir * len * 0.3, F[1]];
    const w = D.foot * 0.42 * (1 - Math.abs(b) * 0.3);
    const pts = Math.abs(b) < 0.3
        ? [[F[0] - w, F[1]], [F[0] - w * 1.05, F[1] - hgt * 0.7], [F[0], F[1] - hgt * 1.1], [F[0] + w * 1.05, F[1] - hgt * 0.7], [F[0] + w, F[1]], [F[0], F[1] + 4]]
        : [[heel[0], F[1]], [heel[0] - dir * 4, F[1] - hgt * 0.9], [F[0], F[1] - hgt * 1.15], [toe[0] - dir * len * 0.2, F[1] - hgt * 0.55], [toe[0], F[1] - hgt * 0.15], [toe[0] - dir * 4, F[1] + 3]];
    partFill(ctx, pts, color, L, D.foot * 0.6, { inkW, hi: 0.35 });
    // buckle
    const bk = Math.abs(b) < 0.3 ? [F[0], F[1] - hgt * 0.85] : [F[0] + dir * len * 0.12, F[1] - hgt * 0.9];
    ctx.fillStyle = col('#b8a670', 0.9); ctx.fillRect(bk[0] - 7, bk[1] - 4, 14, 8); ctx.fillStyle = col(color); ctx.fillRect(bk[0] - 3.5, bk[1] - 1.5, 7, 3);
}
function drawLeg(ctx, C, J, k, L, cos, inkW, t, p) {
    const D = J.D, A = J['hip' + k], K = J['knee' + k], F = J['foot' + k], s = k === 'L' ? -1 : 1;
    const ankle = [F[0], F[1] - D.foot * 0.3];
    const lw = D.legW;
    if (!C.female || C.child) {
        // stocking leg
        limb(ctx, [A, K, ankle], [lw * 1.9, lw * 1.15, lw * 1.05, lw * 0.8], cos.stock || '#d8d0c0', L, { inkW, bulge: 0.0 });
        // calf bulge on the back of the shin
        // breeches: hip → just below the knee, fuller
        const kb = lerp2(K, ankle, 0.14);
        limb(ctx, [A, lerp2(A, K, 0.55), kb], [lw * 1.95, lw * 1.7, lw * 1.3], cos.breeches || '#5a4a3a', L, { inkW, capE: false });
        // knee band + buttons
        const kd = sub2(ankle, K), kn = mul2([-kd[1], kd[0]], 1 / (len2(kd) || 1));
        taper(ctx, [add2(kb, mul2(kn, lw * 0.68)), add2(kb, mul2(kn, -lw * 0.68))], 6, 6, shade(cos.breeches || '#5a4a3a', -0.2), 1);
        if (cos.long) limb(ctx, [A, K, ankle], [lw * 2.4, lw * 1.8, lw * 1.6], cos.breeches, L, { inkW });   // sailor's trousers
        // fold at the knee
        folds(ctx, [[lerp2(A, K, 0.75), K, lerp2(K, kb, 0.6), 0.8]], shadowOf(cos.breeches || '#5a4a3a', 0.4), 0.5, 3);
    } else {
        // women: stocking ankle only (under the hem)
        limb(ctx, [lerp2(K, ankle, 0.4), ankle], [lw * 1.0, lw * 0.85], '#e8e0d4', L, { inkW });
    }
    shoe(ctx, F, J.b, D, cos.shoes || '#2a1e18', L, s, inkW);
}
// ---------------------------------------------------------------- arms
function drawArm(ctx, C, J, k, L, cos, inkW, t, p) {
    const D = J.D, s = k === 'L' ? -1 : 1, A = J['sh' + k], E_ = J['el' + k], Hd = J['hand' + k], ar = p['arm' + k] || {};
    const skin = C.skin.base, aw = D.arm;
    const kind = cos.kind;
    const wristDir = Math.atan2(Hd[1] - E_[1], Hd[0] - E_[0]);
    const wrist = Hd;
    const sk = (C._sick || 0) > 0 ? mix(skin, C.skin.jaundice || mix(skin, '#d2b448', 0.6), C._sick * 0.7) : hex2rgb(skin);
    if (kind === 'worker' && cos.sleeves === 'rolled' && !cos.coat) {
        // bare forearm, rolled shirt sleeve above the elbow
        limb(ctx, [lerp2(A, E_, 0.1), E_, wrist], [aw * 1.6, aw * 1.25, aw * 0.95], sk, L, { inkW, inkC: mix(shadowOf(skin, 0.7), '#2a0c0c', 0.4) });
        limb(ctx, [lerp2(A, E_, -0.02), lerp2(A, E_, 0.4), lerp2(A, E_, 0.84)], [aw * 1.9, aw * 1.75, aw * 1.7], cos.shirt, L, { inkW, tension: 0.5 });
        const rc = lerp2(A, E_, 0.85), d = sub2(E_, A), n = mul2([-d[1], d[0]], 1 / (len2(d) || 1));
        taper(ctx, [add2(rc, mul2(n, aw * 0.92)), add2(rc, mul2(n, -aw * 0.92))], 11, 11, shadowOf(cos.shirt, 0.15), 1);
        taper(ctx, [add2(rc, mul2(n, aw * 0.92)), add2(rc, mul2(n, -aw * 0.92))].map(q => [q[0], q[1] - 3]), 4, 4, lightOf(cos.shirt, 0.4), 0.8);
        folds(ctx, [[lerp2(A, E_, 0.3), lerp2(A, E_, 0.5), lerp2(A, E_, 0.7), 0.7]], shadowOf(cos.shirt, 0.4), 0.5, 3);
    } else {
        let sl, cuffC, ww;
        if (C.female) { sl = cos.gown; cuffC = cos.fichu || '#f2ede4'; ww = [aw * 1.85, aw * 1.6, aw * 1.45]; }
        else if (cos.coat) { sl = cos.coat; cuffC = shade(cos.coat, 0.08); ww = [aw * 1.95, aw * 1.7, aw * 1.65]; }
        else { sl = cos.shirt; cuffC = cos.shirt; ww = [aw * 1.95, aw * 1.75, aw * 1.5]; }
        const endAt = C.female && !C.child ? 0.55 : 1;          // women's sleeves end below the elbow with a ruffle
        if (C.female && !C.child) {
            const fe = lerp2(E_, wrist, 0.3);
            limb(ctx, [lerp2(E_, wrist, 0.2), wrist], [aw * 1.2, aw * 0.95], sk, L, { inkW, inkC: mix(shadowOf(skin, 0.7), '#2a0c0c', 0.4) });
            limb(ctx, [lerp2(A, E_, -0.05), E_, fe], [ww[0], ww[1], ww[1] * 0.95], sl, L, { inkW });
            // ruffle
            const d = sub2(wrist, E_), n = mul2([-d[1], d[0]], 1 / (len2(d) || 1)), c0 = fe;
            const dl = len2(d) || 1, du = mul2(d, 1 / dl); const rf = []; for (let i = 0; i <= 8; i++) { const u = i / 8 - 0.5; rf.push(add2(add2(c0, mul2(n, u * ww[1] * 1.25)), mul2(du, 14 + (i % 2) * 6))); }
            const rf2 = rf.map(q => sub2(q, mul2(du, 16)));
            partFill(ctx, [...rf, ...rf2.reverse()], cuffC, L, 20, { inkW: inkW * 0.8, tension: 0.6 });
        } else {
            limb(ctx, [wrist, lerp2(E_, wrist, 0.6)], [aw * 0.95, aw * 1.05], sk, L, { inkW, inkC: mix(shadowOf(skin, 0.7), '#2a0c0c', 0.4) });
            const ce = lerp2(E_, wrist, 0.86);
            limb(ctx, [lerp2(A, E_, -0.06), E_, ce], ww, sl, L, { inkW, bulge: cos.coat ? 0 : 0.1 });
            // cuff
            const d = sub2(wrist, E_), n = mul2([-d[1], d[0]], 1 / (len2(d) || 1));
            const cw = cos.coat ? ww[2] * 0.62 : ww[2] * 0.5;
            const cuff = [add2(ce, mul2(n, cw)), add2(add2(ce, mul2(n, cw)), mul2(d, -0.22)), add2(add2(ce, mul2(n, -cw)), mul2(d, -0.22)), add2(ce, mul2(n, -cw))];
            partFill(ctx, cuff, cuffC, L, 20, { inkW, tension: 0.2, hi: 0.3 });
            if (cos.coat) { for (let i = 0; i < 2; i++) { const bp = add2(lerp2(cuff[1], cuff[0], 0.5), mul2(n, (i - 0.5) * cw * 0.7)); ctx.fillStyle = col(cos.buttons || '#a89050'); ctx.beginPath(); ctx.arc(bp[0], bp[1], 3.5, 0, TAU); ctx.fill(); } }
            // shirt ruffle at the wrist for gentlemen
            if (cos.kind === 'gentleman') { const rr = add2(ce, mul2(d, 0.02)); ctx.fillStyle = col(cos.shirt); ctx.beginPath(); ctx.ellipse(rr[0], rr[1], cw * 0.9, cw * 0.5, Math.atan2(d[1], d[0]) + Math.PI / 2, 0, TAU); ctx.fill(); }
        }
        // elbow folds
        const bendAmt = Math.abs(Math.atan2(...sub2(wrist, E_).reverse()) - Math.atan2(...sub2(E_, A).reverse()));
        folds(ctx, [[lerp2(A, E_, 0.72), E_, lerp2(E_, wrist, 0.25), 0.8], [lerp2(A, E_, 0.5), lerp2(A, E_, 0.62), lerp2(A, E_, 0.78), 0.5]], shadowOf(sl, 0.45), 0.55, 3);
    }
    // the hand
    const hs = D.hand;
    const hanging = !ar.hand && !ar.abs;
    const view = ar.view || (hanging ? 'side' : (J.b * s > 0.2 ? 'palm' : 'back'));
    if (!ar.noHand) hand(ctx, wrist, wristDir + (ar.wrist || 0), hs, ar.pose || 'relax', ar.mirror ?? (s < 0 ? -1 : 1) * (J.b < -0.3 ? -1 : 1), sk, L, { view, t, tremble: ar.tremble });
    if (ar.prop) ar.prop(ctx, wrist, wristDir, hs);
}
// ---------------------------------------------------------------- torso & costume
// body frame: at(base, x, y) with x to the body's right on screen, y UP (positive = higher), both rotated by the lean
function bodyFrame(J) { const up = rot2([0, -1], J.lean), rt = rot2([1, 0], J.lean); return (base, x, y) => add2(base, add2(mul2(rt, x), mul2(up, y))); }
// landmark heights relative to the hip joint (y up): torso length T
function torsoLM(J) {
    const D = J.D, T = len2(sub2(J.chest, J.hip)), at = bodyFrame(J), fw = J.fw, b = J.b, off = b * D.shW * 0.05;
    return {
        T, at, fw, b, off,
        neckY: T, shY: T - D.headS * 0.2, pitY: T - D.headS * 0.62, bustY: T - D.headS * 0.75, waistY: T * 0.36, hipY: -D.headS * 0.05,
        shX: D.shW * 0.5 * fw, pitX: D.shW * 0.44 * fw, waistX: D.waist * 0.5 * fw, hipX: D.hipW * 0.62 * fw, neckX: D.headS * 0.2,
    };
}
function torsoShape(J, o = {}) {
    const M = torsoLM(J), { at, off } = M, hip = J.hip, k = o.k ?? 1, kh = o.kh ?? 1, low = o.low ?? 0;
    return [
        at(hip, -M.neckX * 1.1 + off, M.neckY - 2), at(hip, -M.shX * 0.78 * k + off, M.shY + 6), at(hip, -M.shX * k + off, M.shY - 10), at(hip, -M.pitX * k + off * 0.5, M.pitY),
        at(hip, -M.waistX * k, M.waistY), at(hip, -M.hipX * kh, M.hipY - low), at(hip, 0, M.hipY - low - 4), at(hip, M.hipX * kh, M.hipY - low), at(hip, M.waistX * k, M.waistY),
        at(hip, M.pitX * k + off * 0.5, M.pitY), at(hip, M.shX * k + off, M.shY - 10), at(hip, M.shX * 0.78 * k + off, M.shY + 6), at(hip, M.neckX * 1.1 + off, M.neckY - 2),
    ];
}
function drawSkirt(ctx, C, J, L, color, inkW, t, p, o = {}) {
    // petticoat / gown skirt from the waist to the hem; hem waves with sway, wind and walking; vertical folds
    const D = J.D, M = torsoLM(J), waist = M.at(J.hip, 0, M.waistY - 4);
    const hemY = o.hemY ?? -D.foot * 0.25, fw = J.fw;
    const wTop = D.waist * 1.25 * fw, wHem = (o.wide ?? 2.0) * D.hipW * fw + Math.abs(J.footL[0] - J.footR[0]) * 0.45;
    const sw = (p.vel || 0) * -0.05 + (p.wind || 0) * Math.sin(t * 2.6) * 8 + Math.sin(t * 1.7 + (C.seed || 0)) * 2;
    const n = 12, hem = [], cx = (J.footL[0] + J.footR[0]) * 0.3 + J.hip[0] * 0.4;
    const kneeBulge = (p.kneel || 0) * 30;
    for (let i = 0; i <= n; i++) {
        const u = i / n - 0.5, x = cx + u * wHem + sw * (0.6 + Math.abs(u));
        const wave = Math.sin(i * 1.3 + t * 2.4 * (p.vel ? 1.6 : 0.4) + (C.seed || 0)) * (2.5 + Math.min(Math.abs(p.vel || 0) * 0.006, 4));
        hem.push([x, hemY + wave + (i % 2) * 2 - kneeBulge * (1 - Math.abs(u) * 2)]);
    }
    const hipL = M.at(J.hip, -M.hipX * 1.15, M.hipY - 10), hipR = M.at(J.hip, M.hipX * 1.15, M.hipY - 10);
    const pts = [[waist[0] - wTop / 2, waist[1]], hipL, ...hem, hipR, [waist[0] + wTop / 2, waist[1]]];
    partFill(ctx, pts, color, L, wHem, { inkW, tension: 0.4, hi: 0.18, after: c => {
        if (o.stripe) { c.strokeStyle = col(o.stripe, 0.7); c.lineWidth = 7; for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9 - 0.5, h0 = hem[Math.round((u + 0.5) * n)]; c.beginPath(); c.moveTo(waist[0] + u * wTop, waist[1]); c.quadraticCurveTo(lerp(waist[0] + u * wTop * 1.6, h0[0], 0.4), (waist[1] + hemY) / 2, h0[0], h0[1]); c.stroke(); } }
        for (let i = 1; i < n; i += 2) {
            const h0 = hem[i], u = i / n - 0.5, top = [waist[0] + u * wTop * 1.1, waist[1] + 14];
            taperCurve(c, top, [lerp(top[0], h0[0], 0.6) + sw * 0.3, lerp(top[1], h0[1], 0.55)], [h0[0], h0[1] - 2], 2, 10, shadowOf(color, 0.5), 0.42, 7);
            const hl = hem[i + 1] || hem[i];
            taperCurve(c, [top[0] + 8, top[1] + 30], [lerp(top[0], hl[0], 0.6), lerp(top[1], hl[1], 0.5)], [hl[0], hl[1] - 8], 1.2, 6, lightOf(color, 0.3, L.key), 0.32, 4);
        }
    } });
}
function chestV(ctx, J, sk, L, inkW, depth) {
    // skin at the neckline (a soft V), drawn under collars and kerchiefs
    const M = torsoLM(J), at = M.at;
    const pts = [at(J.hip, -M.neckX * 1.5 + M.off, M.neckY), at(J.hip, M.off, M.neckY - depth), at(J.hip, M.neckX * 1.5 + M.off, M.neckY), at(J.hip, M.off, M.neckY + 12)];
    partFill(ctx, pts, sk, L, 40, { ink: false, hi: 0 });
}
function drawTorso(ctx, C, J, L, cos, inkW, t, p) {
    const D = J.D, M = torsoLM(J), at = M.at, hip = J.hip, fw = J.fw, b = J.b, off = M.off;
    const kind = cos.kind, skin = C.skin.base;
    const sk = (C._sick || 0) > 0 ? mix(skin, C.skin.jaundice || mix(skin, '#d2b448', 0.6), C._sick * 0.7) : hex2rgb(skin);
    const skInk = mix(shadowOf(skin, 0.7), '#2a0c0c', 0.4);
    // neck: from inside the collar to under the jaw
    const nw = D.headS * 0.19;
    limb(ctx, [at(hip, off, M.neckY - 16), add2(J.headC, [J.b * 4, D.headS * 0.2])], [nw * 2.2, nw * 1.85], sk, L, { inkW, capE: false, capS: false, inkC: skInk });
    // jaw shadow on the neck
    ctx.save(); pathOf(limbOutline(crSample([at(hip, off, M.neckY - 16), add2(J.headC, [J.b * 4, D.headS * 0.2])], 4), () => nw * 2.1), true)(ctx); ctx.clip();
    ctx.fillStyle = col(shadowOf(skin, 0.45), 0.75); ctx.beginPath(); ctx.ellipse(J.headC[0] + J.b * 10, J.headC[1] + D.headS * 0.36, nw * 1.6, nw * 0.9, 0, 0, TAU); ctx.fill(); ctx.restore();
    if (C.female) {
        chestV(ctx, J, sk, L, inkW, D.headS * 0.5);
        const bod = torsoShape(J, { k: 0.96, kh: 0.95, low: 0 });
        // the bodice front opening (covered by the fichu at the top)
        partFill(ctx, bod.slice(1, -1), cos.gown, L, D.shW, { inkW, hi: 0.2, tension: 0.45, after: c => {
            folds(c, [[at(hip, -M.waistX * 0.6, M.bustY - 10), at(hip, -M.waistX * 0.45, (M.bustY + M.waistY) / 2), at(hip, -M.waistX * 0.5, M.waistY + 6), 0.7],
                       [at(hip, M.waistX * 0.6, M.bustY - 10), at(hip, M.waistX * 0.5, (M.bustY + M.waistY) / 2), at(hip, M.waistX * 0.55, M.waistY + 6), 0.7]], shadowOf(cos.gown, 0.45), 0.4, 4);
            // centre-front closing
            taperCurve(c, at(hip, off, M.neckY - D.headS * 0.5), at(hip, off * 0.6, (M.neckY + M.waistY) / 2), at(hip, 0, M.waistY - 6), 2.2, 1.6, shadowOf(cos.gown, 0.55), 0.6);
        } });
        // fichu: two wings over the shoulders crossing to a point tucked in at the bust
        const fc = cos.fichu || '#f4efe6', vy = M.bustY - D.headS * 0.05;
        for (const s of [-1, 1]) {
            const w = [at(hip, s * M.neckX * 1.25 + off, M.neckY + 4), at(hip, s * M.shX * 0.82 + off, M.shY + 2), at(hip, s * M.pitX * 0.92 + off * 0.5, M.pitY + 14), at(hip, -s * M.neckX * 0.4 + off * 0.5, vy), at(hip, s * M.neckX * 0.35 + off, M.neckY - D.headS * 0.35)];
            partFill(ctx, s < 0 ? w : w.slice().reverse(), s < 0 ? fc : shade(fc, -0.04), L, D.shW * 0.4, { inkW, tension: 0.45, hi: 0.25, after: c => {
                taperCurve(c, w[1], lerp2(w[1], w[3], 0.5), w[3], 2.4, 0.6, shadowOf(fc, 0.35), 0.5);
            } });
        }
        if (cos.apron) {
            const w0 = at(hip, 0, M.waistY - 4), wa = D.waist * 1.15 * fw, hemY = C.child ? -D.foot * 1.1 : -D.foot * 0.8;
            const sw = (p.vel || 0) * -0.03 + (p.wind || 0) * Math.sin(t * 2.6 + 1) * 6;
            const top = C.child ? at(hip, off, M.bustY + 10) : w0;
            const ap = C.child ? [[top[0] - wa * 0.42, top[1]], [top[0] + wa * 0.42, top[1]], [w0[0] + wa * 0.55, w0[1]], [w0[0] + wa * 0.78 + sw, hemY], [w0[0] - wa * 0.78 + sw, hemY + 3], [w0[0] - wa * 0.55, w0[1]]]
                : [[w0[0] - wa * 0.55, w0[1]], [w0[0] + wa * 0.55, w0[1]], [w0[0] + wa * 0.72 + sw, hemY], [w0[0] - wa * 0.72 + sw, hemY + 4]];
            partFill(ctx, ap, cos.apron, L, wa, { inkW, tension: 0.15, hi: 0.2, after: c => { folds(c, [[[w0[0] - wa * 0.2, w0[1] + 10], [w0[0] - wa * 0.24 + sw * 0.5, (w0[1] + hemY) / 2], [w0[0] - wa * 0.3 + sw, hemY - 4], 0.8], [[w0[0] + wa * 0.25, w0[1] + 10], [w0[0] + wa * 0.28 + sw * 0.5, (w0[1] + hemY) / 2], [w0[0] + wa * 0.34 + sw, hemY - 4], 0.8]], shadowOf(cos.apron, 0.4), 0.45, 4); } });
            taper(ctx, [[w0[0] - wa * 0.6, w0[1]], [w0[0] + wa * 0.6, w0[1]]], 8, 8, shadowOf(cos.apron, 0.12), 1);
        }
        return;
    }
    // ---- men
    chestV(ctx, J, sk, L, inkW, D.headS * 0.25);
    const shirt = torsoShape(J, { k: 1.0, kh: 1.02 });
    partFill(ctx, shirt, cos.shirt, L, D.shW, { inkW, hi: 0.15, tension: 0.45, after: c => { folds(c, [[at(hip, -M.pitX * 0.6, M.pitY), at(hip, -M.waistX * 0.4, M.waistY + 20), at(hip, -M.waistX * 0.2, M.hipY + 10), 0.8], [at(hip, M.pitX * 0.6, M.pitY), at(hip, M.waistX * 0.45, M.waistY + 20), at(hip, M.waistX * 0.25, M.hipY + 10), 0.8]], shadowOf(cos.shirt, 0.35), 0.45, 4); } });
    // waistcoat: open V-neck, buttoned, curved hem with points, pocket flaps
    const vc = cos.vest || '#5e6a46', vy = M.neckY - D.headS * 0.55;
    const vp = [at(hip, -M.neckX * 1.0 + off, M.neckY - 6), at(hip, -M.shX * 0.72 + off, M.shY + 2), at(hip, -M.pitX * 0.95 + off * 0.5, M.pitY - 6),
        at(hip, -M.waistX * 1.02, M.waistY), at(hip, -M.hipX * 0.98, M.hipY + 6), at(hip, -M.hipX * 0.35 + off * 0.3, M.hipY - D.headS * 0.35), at(hip, off * 0.3, M.hipY - D.headS * 0.12), at(hip, M.hipX * 0.35 + off * 0.3, M.hipY - D.headS * 0.35), at(hip, M.hipX * 0.98, M.hipY + 6),
        at(hip, M.waistX * 1.02, M.waistY), at(hip, M.pitX * 0.95 + off * 0.5, M.pitY - 6), at(hip, M.shX * 0.72 + off, M.shY + 2), at(hip, M.neckX * 1.0 + off, M.neckY - 6), at(hip, off, vy)];
    partFill(ctx, vp, vc, L, D.shW, { inkW, tension: 0.3, hi: 0.2, after: c => {
        for (let i = 0; i < 6; i++) { const bp = at(hip, off * (1 - i * 0.12), vy - 10 - i * (vy - M.hipY) / 7); c.fillStyle = col(cos.vestB || '#c8b070'); c.beginPath(); c.arc(bp[0], bp[1], 3.4, 0, TAU); c.fill(); c.fillStyle = col('#ffffff', 0.5); c.beginPath(); c.arc(bp[0] - 1, bp[1] - 1, 1.2, 0, TAU); c.fill(); }
        folds(c, [[at(hip, -M.pitX * 0.7, M.pitY - 20), at(hip, -M.waistX * 0.55, M.waistY), at(hip, -M.hipX * 0.5, M.hipY + 30), 0.8], [at(hip, M.pitX * 0.7, M.pitY - 20), at(hip, M.waistX * 0.6, M.waistY), at(hip, M.hipX * 0.5, M.hipY + 30), 0.8]], shadowOf(vc, 0.5), 0.45, 4);
        for (const s2 of [-1, 1]) { const pf = at(hip, s2 * M.hipX * 0.55, M.hipY + D.headS * 0.42); c.strokeStyle = col(shadowOf(vc, 0.55), 0.75); c.lineWidth = 2.6; c.beginPath(); c.moveTo(pf[0] - 15, pf[1]); c.quadraticCurveTo(pf[0], pf[1] + 6, pf[0] + 15, pf[1]); c.stroke(); }
    } });
    // neckerchief / stock
    const nk = cos.neck || '#e8e0d0', kk = at(hip, off, M.neckY - D.headS * 0.12);
    partFill(ctx, [at(hip, -M.neckX * 1.05 + off, M.neckY + 2), at(hip, off, M.neckY + 8), at(hip, M.neckX * 1.05 + off, M.neckY + 2), at(hip, M.neckX * 0.8 + off, M.neckY - 16), kk, at(hip, -M.neckX * 0.8 + off, M.neckY - 16)], nk, L, D.headS * 0.4, { inkW, tension: 0.5, hi: 0.3 });
    if (kind === 'worker' || kind === 'sailor' || kind === 'tradesman' || kind === 'boy') {
        const e1 = add2(kk, [b * 8 - 12 + Math.sin(t * 2) * 2, D.headS * 0.42]), e2 = add2(kk, [b * 8 + 10 + Math.sin(t * 2 + 1) * 2, D.headS * 0.38]);
        partFill(ctx, [kk, add2(kk, [-6, 10]), add2(e1, [-6, 0]), add2(e1, [8, 4]), add2(kk, [4, 8])], nk, L, 20, { inkW, tension: 0.3 });
        partFill(ctx, [kk, add2(kk, [2, 8]), add2(e2, [-4, 2]), add2(e2, [9, -2]), add2(kk, [8, 2])], shade(nk, -0.08), L, 20, { inkW, tension: 0.3 });
        ctx.fillStyle = col(shade(nk, -0.15)); ctx.beginPath(); ctx.ellipse(kk[0], kk[1], 9, 7, 0, 0, TAU); ctx.fill();
    } else {
        const j0 = kk, j1 = at(hip, off, M.neckY - D.headS * 0.75);
        partFill(ctx, [j0, [j0[0] + 13, j0[1] + 8], [j1[0] + 10, j1[1]], j1, [j1[0] - 10, j1[1]], [j0[0] - 13, j0[1] + 8]], cos.shirt, L, 30, { inkW, tension: 0.6, hi: 0.3, after: c => { for (let i = 1; i < 4; i++) { const q = lerp2(j0, j1, i / 4); taperCurve(c, [q[0] - 9, q[1]], [q[0], q[1] + 5], [q[0] + 9, q[1]], 1.2, 1.2, shadowOf(cos.shirt, 0.3), 0.6); } } });
    }
    // work apron (bib with neck strap)
    if (cos.apron && kind === 'worker') {
        const wa = D.waist * 1.02 * fw, top = at(hip, off * 0.6, M.bustY - 12), knee = Math.min(J.kneeL[1], J.kneeR[1]) + D.headS * 0.05;
        const sw = (p.vel || 0) * -0.02;
        const ap = [[top[0] - wa * 0.36, top[1]], [top[0] + wa * 0.36, top[1]], at(hip, wa * 0.52, M.waistY - 6), at(hip, wa * 0.6, M.hipY), [hip[0] + wa * 0.62 + sw, knee], [hip[0] - wa * 0.62 + sw, knee + 3], at(hip, -wa * 0.6, M.hipY), at(hip, -wa * 0.52, M.waistY - 6)];
        partFill(ctx, ap, cos.apron, L, wa, { inkW, tension: 0.15, hi: 0.25, after: c => { folds(c, [[at(hip, -wa * 0.25, M.waistY - 20), at(hip, -wa * 0.3, M.hipY - 20), [hip[0] - wa * 0.36, knee - 6], 0.8], [at(hip, wa * 0.25, M.waistY - 20), at(hip, wa * 0.28, M.hipY - 30), [hip[0] + wa * 0.3, knee - 6], 0.6]], shadowOf(cos.apron, 0.45), 0.45, 4); soft(c, top[0], top[1] + 60, wa * 0.3, 40, '#ffffff', 0.06, 'screen'); } });
        for (const s2 of [-1, 1]) taper(ctx, [[top[0] + s2 * wa * 0.34, top[1]], at(hip, s2 * M.neckX * 1.1 + off, M.neckY - 4)], 6, 6, shadowOf(cos.apron, 0.2), 1);
        taper(ctx, [at(hip, -M.waistX * 1.02, M.waistY - 8), at(hip, M.waistX * 1.02, M.waistY - 8)], 5, 5, shadowOf(cos.apron, 0.3), 0.9);
    }
}
function drawCoatBack(ctx, C, J, L, cos, inkW, t, p) {
    if (!cos.coat || C.female) return;
    const D = J.D, M = torsoLM(J), at = M.at, fw = J.fw;
    const sw = (p.vel || 0) * -0.06 + (p.wind || 0) * Math.sin(t * 2.3) * 10 + Math.sin(t * 1.5 + (C.seed || 0)) * 2;
    const len = cos.short ? D.headS * 0.55 : D.thigh * 1.02, w = D.hipW * 1.5 * fw;
    const pts = [at(J.hip, -w * 0.5, M.waistY), at(J.hip, w * 0.5, M.waistY), [J.hip[0] + w * 0.68 + sw, J.hip[1] + len], [J.hip[0] + sw * 1.2, J.hip[1] + len + 8], [J.hip[0] - w * 0.68 + sw, J.hip[1] + len]];
    partFill(ctx, pts, shade(cos.coat, -0.2), L, w, { inkW, tension: 0.3, hi: 0 });
}
function drawCoatFront(ctx, C, J, L, cos, inkW, t, p) {
    if (!cos.coat || C.female) return;
    const D = J.D, M = torsoLM(J), at = M.at, hip = J.hip, fw = J.fw, b = J.b, cc = cos.coat, off = M.off;
    const sw = (p.vel || 0) * -0.05 + (p.wind || 0) * Math.sin(t * 2.3 + 0.5) * 8 + Math.sin(t * 1.5 + (C.seed || 0)) * 2;
    const len = cos.short ? D.headS * 0.5 : D.thigh * 0.98;
    for (const s of [-1, 1]) {
        const near = s * b <= 0.05;
        const pts = [
            at(hip, s * M.neckX * 1.05 + off, M.neckY + 2),               // collar at the neck
            at(hip, s * M.shX * 1.02 + off, M.shY - 6),                   // shoulder
            at(hip, s * M.pitX * 1.05 + off * 0.5, M.pitY - 10),
            at(hip, s * M.waistX * 1.08, M.waistY),
            at(hip, s * M.hipX * 1.08, M.hipY + 4),
            [hip[0] + s * M.hipX * 1.2 + sw, hip[1] + len],                 // hem outer
            [hip[0] + s * M.hipX * 0.5 + sw * 0.8, hip[1] + len * 0.96],   // hem inner
            at(hip, s * M.waistX * 0.62 + off * 0.3, M.hipY + 6),          // front edge, cut away
            at(hip, s * M.neckX * 0.9 + off * 0.6, M.bustY),               // lapel
            at(hip, s * M.neckX * 1.25 + off, M.neckY - 14),
        ];
        partFill(ctx, s < 0 ? pts : pts.slice().reverse(), near ? cc : shade(cc, -0.07), L, D.shW * 0.55, { inkW, tension: 0.3, hi: 0.2, after: c => {
            folds(c, [[at(hip, s * M.pitX * 0.85, M.pitY - 30), at(hip, s * M.waistX * 0.9, M.waistY + 10), at(hip, s * M.hipX * 0.9, M.hipY + 10), 0.9], [pts[4], lerp2(pts[4], pts[5], 0.5), lerp2(pts[5], pts[6], 0.3), 0.8]], shadowOf(cc, 0.5), 0.5, 4);
            const pk = at(hip, s * M.hipX * 0.85, M.hipY - D.headS * 0.05); c.strokeStyle = col(shadowOf(cc, 0.6), 0.8); c.lineWidth = 3; c.beginPath(); c.moveTo(pk[0] - 20, pk[1]); c.quadraticCurveTo(pk[0], pk[1] + 9, pk[0] + 20, pk[1]); c.stroke();
        } });
        taper(ctx, [pts[9], pts[8], pts[7]], 3.5, 2.5, lightOf(cc, 0.28, L.key), 0.45);
        for (let i = 0; i < 5; i++) { const q = add2(lerp2(pts[8], pts[7], i / 5), [s * 9, 0]); ctx.fillStyle = col(cos.buttons || '#a89050'); ctx.beginPath(); ctx.arc(q[0], q[1], 4, 0, TAU); ctx.fill(); ctx.fillStyle = col('#fff8e0', 0.5); ctx.beginPath(); ctx.arc(q[0] - 1.2, q[1] - 1.2, 1.3, 0, TAU); ctx.fill(); }
    }
}
// ---------------------------------------------------------------- the full figure
// returns the offscreen sprite and its anchor; draws into ctx at p.x, p.y with scale p.s
function figure(ctx, C, p, L, t, o = {}) {
    p = P(p);
    const J = skeleton(C, p), D = J.D, cos = C.cos || {};
    const sc = p.s;
    const padX = D.h * 0.62, top = -D.h * 1.18, bot = D.h * 0.12;
    const w = Math.ceil(padX * 2 * sc), h = Math.ceil((bot - top) * sc);
    if (w < 2 || h < 2) return;
    const cv = pooled('fig', w, h), c = cv.getContext('2d');
    c.save(); c.translate(padX * sc, -top * sc); c.scale(sc * (p.flip ? -1 : 1), sc);
    const inkW = Math.max(1.2, 2.2 / Math.pow(sc, 0.4)) / sc * 1.0;
    C._sick = p.sick || (p.head && p.head.ex && p.head.ex.sick) || 0;
    C._sway = p.sway + (p.vel || 0) * -0.004; C._wind = p.wind;
    const Lc = p.flip ? Object.assign({}, L, { dx: -L.dx }) : L;
    const near = J.b > 0.05 ? 'L' : J.b < -0.05 ? 'R' : null;   // screen-left limbs are near when facing right
    const far = near === 'L' ? 'R' : near === 'R' ? 'L' : null;
    const armFront = k => (p['arm' + k] || {}).front;
    const order = [];
    // far arm behind the body
    if (far && !armFront(far)) order.push(() => drawArm(c, C, J, far, Lc, cos, inkW, t, p));
    if (!far) for (const k of ['L', 'R']) if ((p['arm' + k] || {}).behind) order.push(() => drawArm(c, C, J, k, Lc, cos, inkW, t, p));
    order.push(() => drawCoatBack(c, C, J, Lc, cos, inkW, t, p));
    // legs
    if (!p.hideLegs) {
        const legs = far ? [far, near] : ['L', 'R'];
        for (const k of legs) order.push(() => drawLeg(c, C, J, k, Lc, cos, inkW, t, p));
    }
    if (C.female) order.push(() => { drawSkirt(c, C, J, Lc, cos.petti || cos.gown, inkW, t, p, { stripe: cos.stripe, len: C.child ? -J.hip[1] * 0.78 + J.D.torso * 0.33 : null, wide: C.child ? 1.8 : 2.1 }); });
    if (C.female && cos.kind === 'girl') order.push(() => { /* the girl's dress skirt = gown colour, pinafore drawn by torso apron */ });
    order.push(() => drawTorso(c, C, J, Lc, cos, inkW, t, p));
    order.push(() => drawCoatFront(c, C, J, Lc, cos, inkW, t, p));
    // near/hanging arms
    if (near && !armFront(near)) order.push(() => drawArm(c, C, J, near, Lc, cos, inkW, t, p));
    if (!near) for (const k of ['L', 'R']) if (!armFront(k) && !(p['arm' + k] || {}).behind) order.push(() => drawArm(c, C, J, k, Lc, cos, inkW, t, p));
    // head
    order.push(() => {
        const hd = p.head || {}, ex = Object.assign({}, hd.ex || {});
        ex.yaw = (ex.yaw || 0) + (hd.yaw ?? J.b * 0.55); ex.pitch = (ex.pitch || 0) + (hd.pitch || 0); ex.roll = (ex.roll || 0) + (hd.roll || 0) + J.lean * 0.4;
        if (hd.blink !== false) ex.blink = Math.max(ex.blink || 0, blinkAt(t, C.seed || 1, hd.blinkRate || 1));
        head(c, J.headC[0], J.headC[1], D.headS * 1.0, C, ex, Lc, { t, detail: o.detail ?? clamp((D.headS * sc - 50) / 260, 0, 1) });
    });
    for (const k of ['L', 'R']) if (armFront(k)) order.push(() => drawArm(c, C, J, k, Lc, cos, inkW, t, p));
    if (p.propFront) order.push(() => p.propFront(c, J));
    for (const f of order) f();
    c.restore();
    // finishing passes on the sprite
    texturize(cv, o.tex ?? L.tex ?? 0.3, p.x * 0.3, p.y * 0.3);
    if (L.rimA > 0) rimLight(cv, Lc, L.rim, L.rimA, (L.rimW || 3) * Math.max(1, sc * 1.6));
    if (o.tint) tintSprite(cv, o.tint[0], o.tint[1]);
    if (o.fog) tintSprite(cv, o.fog[0], o.fog[1]);
    const ox = p.x - padX * sc, oy = p.y + top * sc;
    if (o.shadow !== false && !o.noShadow) {
        contact(ctx, p.x + J.hip[0] * sc * 0.3, p.y, D.hipW * 1.3 * sc, D.foot * 0.35 * sc, o.contactA ?? 0.4);
        if (o.cast) castShadow(ctx, cv, ox, oy, p.x, p.y, o.cast);
    }
    ctx.save(); if (o.alpha != null) ctx.globalAlpha = o.alpha; if (o.blur) ctx.filter = `blur(${o.blur}px)`;
    ctx.drawImage(cv, ox, oy); ctx.restore();
    return { J, ox, oy, sc, cv };
}
// ---------------------------------------------------------------- motion
// a walk cycle with one footfall per beat (feet land on the kicks); dir = +1 walking screen-right, -1 left
function walk(C, t, o = {}) {
    const D = dims(C), dir = o.dir ?? 1, stride = (o.stride ?? 0.36) * D.h, per = o.per ?? BEAT * 2;
    const ph = (((t - (o.t0 ?? 0)) / per) % 1 + 1) % 1;
    const foot = (off) => {
        const u = (ph + off) % 1;
        if (u < 0.5) { const k = u / 0.5; return { x: dir * stride * (0.5 - k) * 0.5, lift: 0 }; }
        const k = (u - 0.5) / 0.5; return { x: dir * stride * (-0.5 + k) * 0.5, lift: Math.sin(Math.PI * k) * D.h * 0.05 * (o.lift ?? 1) };
    };
    const fl = foot(0), fr = foot(0.5);
    const bob = -Math.abs(Math.cos(ph * TAU)) * D.h * 0.012 + D.h * 0.006;
    const sw = Math.sin(ph * TAU);
    const b = o.b ?? dir * 0.75;
    return {
        b, bob, lean: dir * 0.04 * (o.urgency ?? 1), hipX: 0, sway: 0,
        legL: { foot: [fl.x - D.hipW * 0.1, 0], lift: fl.lift }, legR: { foot: [fr.x + D.hipW * 0.1, 0], lift: fr.lift },
        armL: { swing: -sw * (o.arm ?? 0.5) * dir }, armR: { swing: sw * (o.arm ?? 0.5) * dir },
        breath: 0.5 + 0.5 * Math.sin(t * 3), vel: dir * stride / per * 2,
    };
}
// idle: breathing, weight shift, micro sway — never perfectly still
function idle(C, t, o = {}) {
    const s = C.seed || 1, rate = o.rate ?? 1;
    return { breath: 0.5 + 0.5 * Math.sin(t * 2.2 * rate + s), sway: Math.sin(t * 0.6 + s) * 0.4 * (o.sway ?? 1), hipX: Math.sin(t * 0.45 + s * 2) * 3, shrug: (0.5 + 0.5 * Math.sin(t * 2.2 * rate + s)) * 0.06 * rate };
}
function mergeP(...os) { const r = {}; for (const o of os) for (const k in o) { if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) && typeof o[k] !== 'function') r[k] = Object.assign({}, r[k] || {}, o[k]); else r[k] = o[k]; } return r; }
