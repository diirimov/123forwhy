// ============================================================================
// THE DANCING CATS · the cat rig, drawn in the house language (Kuru / Tetanus / Hantavirus): one continuous inked
// silhouette per body part, form shade from the key, a rim light, soft fur texture, no stick limbs.
//
// Anatomy (what makes it read as a cat and not a toy):
//   * digitigrade legs. Front: scapula -> shoulder -> elbow (points BACK) -> wrist -> pastern -> paw on its toes.
//     Hind: hip -> knee (points FORWARD) -> hock (the heel, high off the ground, points back) -> long metatarsus -> paw.
//     Two-bone IK for each, feet planted on ground targets, so weight sits on the paws.
//   * a flexible spine (arch / sag), the belly hanging between, loose skin at the flank, a deep chest.
//   * the head turned 3/4 to camera: round skull, cheek ruff, whisker pads, a small nose, ears that swivel and flatten,
//     eyes with slit pupils that open to full black discs in fear, a third eyelid, whiskers that move with the mood.
//   * Japanese breeds of the coast: 'mike' (the calico bobtail: white with orange and black patches, a pom tail),
//     'tora' (a red tabby with a long tail), 'kuro' (black, gold eyes), 'saba' (grey mackerel tabby).
//
// Neurological signs of methylmercury poisoning observed in the Minamata cats (1953-56), each a channel of the pose:
//   tremor (fine, fast, the whole body), ataxia (wide base, legs placed wrongly, a paw knuckled over onto its back),
//   head tilt and bob, circling ("the dance": turning on the spot), sudden falls, convulsions with the legs paddling,
//   salivation (drool), wide fixed pupils, and the yowl.
// ============================================================================
'use strict';
const CATS = {
    mike: { name: 'mike', base: '#f3ece0', belly: '#fbf7ee', patches: [['#d27a34', 0], ['#26201e', 1]], eye: '#b8a030', eye2: '#7a8a2a', nose: '#e49a96', pads: '#d8868a', inner: '#e8a8a6', bob: true, seed: 3, stripes: 0 },
    tora: { name: 'tora', base: '#d48a44', belly: '#f0c88e', patches: [], eye: '#b6b032', eye2: '#6a8a2a', nose: '#c86a5a', pads: '#3a2420', inner: '#e0a090', bob: false, seed: 7, stripes: 1, stripeCol: '#8a4416' },
    kuro: { name: 'kuro', base: '#2a2426', belly: '#3a3234', patches: [], eye: '#e0b030', eye2: '#c08a1a', nose: '#3a3030', pads: '#2a2224', inner: '#6a4a4a', bob: false, seed: 11, stripes: 0 },
    saba: { name: 'saba', base: '#8a8a86', belly: '#d8d4cc', patches: [], eye: '#9ab840', eye2: '#5a7a2a', nose: '#c87a76', pads: '#4a3a3a', inner: '#d8a0a0', bob: false, seed: 13, stripes: 1, stripeCol: '#2e2e30' },
};
const CAT_L = { upF: 66, foreF: 84, upH: 82, shinH: 92, metH: 58, wristH: 24 };
const CAT_INK = '#1c120e', CAT_INK_S = 'rgba(28,18,14,0.42)';
// ---------------------------------------------------------------- fur texture tiles (made once per colour)
function catFurTile(c) {
    return ttTex('catfur' + c, 64, 128, (x, w, h) => {
        x.fillStyle = c; x.fillRect(0, 0, w, h); const r = rngFrom(31); x.lineCap = 'round';
        for (let i = 0; i < 520; i++) { const px = r() * w, py = r() * h, L_ = 5 + r() * 9, b = (r() - 0.5) * 3, light = r() < 0.45;
            const lum = hex2rgb(c).reduce((a, b) => a + b, 0) / 765; x.strokeStyle = light ? tintA(c, 0.18 + r() * 0.15, 0.3) : shadeA(c, (0.1 + r() * 0.15) * (lum > 0.75 ? 0.6 : 1), 0.28); x.lineWidth = 0.7 + r() * 1.1;
            for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { x.beginPath(); x.moveTo(px + ox, py + oy); x.quadraticCurveTo(px + ox + b, py + oy + L_ * 0.5, px + ox + b * 0.3, py + oy + L_); x.stroke(); } }
    });
}
// fur strokes over a region (call inside a clip): rows of short strokes along angle a, sized by s
function catFur(ctx, c, x, y, w, h, a, s, alpha = 0.7) {
    const k = clamp(1 / Math.max(0.3, s), 0.45, 1.6); ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(a); ctx.scale(k, k); ctx.fillStyle = ctx.createPattern(catFurTile(c), 'repeat');
    const R = Math.max(w, h) / k * 1.5; ctx.fillRect(-R, -R, R * 2, R * 2); ctx.restore();
}
// a closed outline built from a chain of joints with widths (both sides offset along the normals), smoothed
function catChainPath(ctx, pts, ws, capEnd = true) {
    const L = [], R = [];
    for (let i = 0; i < pts.length; i++) {
        const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, w = ws[i];
        L.push([p[0] + nx * w, p[1] + ny * w]); R.push([p[0] - nx * w, p[1] - ny * w]);
    }
    const all = L.concat(R.reverse());
    smoothPath(ctx, all, true, 0.55);
}
function catIK(ax, ay, bx, by, l1, l2, bend) { const r = ttIk2(ax, ay, bx, by, l1, l2, bend); return [r[0], r[1], r[2], r[3]]; }
// tremor: fine fast shaking (pure function of t), k 0..1
function catTrem(t, k, seed = 1) { if (k <= 0) return [0, 0]; return [k * (Math.sin(t * 61 + seed) * 2.2 + Math.sin(t * 87 + seed * 3) * 1.4), k * (Math.sin(t * 53 + seed * 2) * 1.8 + Math.sin(t * 97 + seed) * 1.1)]; }
// ---------------------------------------------------------------- the pose
const CAT_POSE0 = { sx: 108, sy: -238, hx: -116, hy: -232, arch: 0, sag: 0, neck: -0.35, headX: 0, headY: 0, headS: 1, head: {},
    feet: { FN: [132, 0], FF: [104, 0], HN: [-136, 0], HF: [-160, 0] }, lift: { FN: 0, FF: 0, HN: 0, HF: 0 }, knuckle: { FN: 0, FF: 0, HN: 0, HF: 0 },
    claw: 0, tail: { a: -2.4, curl: 0.4, wag: 0, up: 0 }, trem: 0, roll: 0, breath: 0, fluff: 0 };
function catPose(o = {}) { const p = JSON.parse(JSON.stringify(CAT_POSE0)); for (const k in o) { if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) && p[k] && typeof p[k] === 'object') Object.assign(p[k], o[k]); else p[k] = o[k]; } return p; }
// ---------------------------------------------------------------- legs
// returns the joint chain of a front or hind leg (cat-local coordinates, y up negative)
function catLegChain(p, which, t) {
    const near = which[1] === 'N', front = which[0] === 'F', [fx0, fy0] = p.feet[which], lift = p.lift[which] || 0;
    const tr = catTrem(t, p.trem * 0.6, which.charCodeAt(0) + which.charCodeAt(1));
    const px = fx0 + tr[0] * 0.6, py = fy0 - lift;
    const kn = clamp(p.knuckle[which] || 0), off = near ? 0 : -16;
    if (front) {   // shoulder joint low on the chest; elbow tucked back against the ribs; a near-vertical forearm
        const top = [p.sx + 6 + off, p.sy + 76 - (near ? 0 : 4)];
        const wr = [px - 4 + 14 * kn, py - CAT_L.wristH * (1 - 0.6 * kn)];
        const [ex, ey] = catIK(top[0], top[1], wr[0], wr[1], CAT_L.upF, CAT_L.foreF, 1);
        return { front, near, top, joint: [ex, ey], wr, paw: [px, py], kn, lift };
    } else {   // hip high in the rump; the stifle forward at the belly line; the hock well off the ground, pointing back
        const top = [p.hx - 4 + off * 0.8, p.hy + 62 - (near ? 0 : 4)];
        const hock = [px - 24 + 8 * kn, py - CAT_L.metH * (1 - 0.15 * kn)];
        const [kx, ky] = catIK(top[0], top[1], hock[0], hock[1], CAT_L.upH, CAT_L.shinH, -1);
        return { front, near, top, joint: [kx, ky], wr: hock, paw: [px, py], kn, lift };
    }
}
function catPaw(ctx, C, x, y, a, s, lx, Lt, o = {}) {
    // a paw in profile: the toes (three visible), the carpal / metacarpal pad underneath; claws slide out with o.claw
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); const kn = o.kn || 0, base = o.col || C.base;
    if (kn > 0.02) ctx.rotate(kn * 1.1);
    const path = () => smoothPath(ctx, [[-24, -14], [-8, -19], [6, -20], [12, -16], [18, -19], [25, -14], [30, -10], [34, -4], [33, 3], [26, 7], [4, 8], [-18, 6], [-28, -2]], true, 0.55);
    path(); ctx.fillStyle = lg(ctx, 0, -22, 0, 8, [[0, tint(base, 0.15)], [0.6, base], [1, shade(base, 0.35)]]); ctx.fill();
    ctx.save(); path(); ctx.clip(); catFur(ctx, base, 0, 0, 60, 40, -1.4, s, 0.45); if (o.dim) { ctx.fillStyle = 'rgba(10,10,20,' + o.dim + ')'; ctx.fillRect(-40, -30, 80, 50); } ctx.fillStyle = lg(ctx, -30 * Math.sign(lx || 1), 0, 30 * Math.sign(lx || 1), 0, [[0, 'rgba(0,0,0,0.25)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-40, -30, 80, 50); ctx.restore();
    ctx.strokeStyle = CAT_INK_S; ctx.lineWidth = 2.08 / Math.max(0.6, s * 0.6); path(); ctx.stroke();
    // toe separations
    ctx.strokeStyle = col(CAT_INK, 0.7); ctx.lineWidth = 1.8 / Math.max(0.6, s * 0.6); for (const tx of [10, 22]) { ctx.beginPath(); ctx.moveTo(tx, 6); ctx.quadraticCurveTo(tx + 2, -4, tx - 2, -12); ctx.stroke(); }
    // pads (visible when the paw lifts or knuckles)
    if (o.showPads) { ctx.fillStyle = C.pads; for (const [px, py, r] of [[24, 7, 5], [12, 8, 5], [-12, 8, 7]]) { ellipse(ctx, px, py, r, 3.4); ctx.fill(); } }
    // claws: thin hooks from the toe tips, sliding out
    const cl = clamp(o.claw || 0); if (cl > 0.05) { ctx.fillStyle = '#f2ece2'; ctx.strokeStyle = col(CAT_INK, 0.6); ctx.lineWidth = 1;
        for (const [tx, ty] of [[32, -4], [26, 2], [18, 6]]) { ctx.beginPath(); ctx.moveTo(tx - 3, ty - 2); ctx.quadraticCurveTo(tx + 10 * cl, ty - 2, tx + 12 * cl, ty + 8 * cl); ctx.quadraticCurveTo(tx + 4 * cl, ty + 2, tx - 3, ty + 3); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
    ctx.restore();
}
function catDrawLeg(ctx, C, L, p, Lt, t, s) {
    const lx = Lt.x ?? 0.5, dim = L.near ? 0 : 0.3, base = L.front ? (C.legCol || C.base) : (C.legColH || C.legCol || C.base);
    const amb = Lt.amb || '#101018', key = Lt.key || '#fff';
    const T = L.top, J = L.joint, Wr = L.wr, Pw = L.paw;
    const shapeFill = (path, a, mark, inkBelow) => { path(); ctx.fillStyle = shade(base, dim); ctx.fill(); ctx.save(); path(); ctx.clip(); catFur(ctx, base, T[0], T[1], 600, 600, a, s, 0.55);
        if (mark) mark(); if (dim) { ctx.fillStyle = col(amb, dim); ctx.fillRect(-3000, -3000, 6000, 6000); }
        ctx.fillStyle = lg(ctx, 0, T[1] - 40, 0, Pw[1], [[0, col(key, 0.12)], [0.5, 'rgba(0,0,0,0)'], [1, col(amb, 0.35)]]); ctx.fillRect(-3000, -3000, 6000, 6000); ctx.restore();
        if (inkBelow === undefined) { ctx.strokeStyle = CAT_INK_S; ctx.lineWidth = 2.08; path(); ctx.stroke(); }
        else { ctx.save(); ctx.fillStyle = lg(ctx, 0, inkBelow - 40, 0, inkBelow + 30, [[0, 'rgba(0,0,0,0)'], [1, '#000']]); ctx.beginPath(); ctx.rect(-3000, inkBelow - 40, 6000, 6000); ctx.clip();
            ctx.strokeStyle = CAT_INK_S; ctx.lineWidth = 2.08; path(); ctx.stroke(); ctx.restore(); }
        if (inkBelow !== undefined) { ctx.save(); path(); ctx.clip(); ctx.filter = 'blur(9px)'; ctx.fillStyle = col(base, 0.9); ctx.beginPath(); ctx.ellipse(T[0], T[1] - 30, 46, 44, 0, 0, TAU); ctx.fill(); ctx.restore(); } };
    const a1 = Math.atan2(J[1] - T[1], J[0] - T[0]), a2 = Math.atan2(Wr[1] - J[1], Wr[0] - J[0]);
    const bands = (A, B, n, w, lw) => () => { if (!C.stripes) return; ctx.strokeStyle = col(C.stripeCol, 0.5); ctx.lineWidth = lw; for (let k = 1; k < n; k++) { const u = k / n, q = [lerp(A[0], B[0], u), lerp(A[1], B[1], u)]; ctx.beginPath(); ctx.moveTo(q[0] - w, q[1] - 4); ctx.quadraticCurveTo(q[0], q[1] + 6, q[0] + w, q[1] - 4); ctx.stroke(); } };
    if (L.front) {
        // forearm + pastern: a straight column, a little wider at the elbow and the wrist
        const lower = () => catChainPath(ctx, [[T[0] + 4, T[1] - 30], [lerp(T[0], J[0], 0.5), lerp(T[1], J[1], 0.5)], J, [lerp(J[0], Wr[0], 0.5), lerp(J[1], Wr[1], 0.5)], Wr, [Pw[0] + 6, Pw[1] - 10]], [34, 29, 22, 16, 14, 13]);
        shapeFill(lower, a2 - Math.PI / 2, bands(J, Wr, 4, 30, 8), L.near ? T[1] + 55 : undefined);
        // the upper arm (mostly inside the chest): a soft mass from the shoulder to the elbow
        // the elbow's point of fur behind the forearm
        if (L.near) { ctx.fillStyle = shade(base, 0.05); ctx.strokeStyle = CAT_INK_S; ctx.lineWidth = 1.76; ctx.beginPath(); ctx.moveTo(J[0] - 6, J[1] - 16); ctx.quadraticCurveTo(J[0] - 30, J[1] - 4, J[0] - 22, J[1] + 12); ctx.quadraticCurveTo(J[0] - 10, J[1] + 6, J[0] - 4, J[1] + 14); ctx.fill(); ctx.stroke(); }
    } else {
        // the thigh: a heavy drumstick from the hip to the stifle, part of the body's silhouette
        const thigh = () => { ctx.save(); ctx.translate(lerp(T[0], J[0], 0.42), lerp(T[1], J[1], 0.42)); ctx.rotate(a1); ctx.beginPath(); ctx.ellipse(0, 0, Math.hypot(J[0] - T[0], J[1] - T[1]) / 2 + 30, 42, 0, 0, TAU); ctx.restore(); };
        const shapeFill2 = (path, a, mark) => { path(); ctx.fillStyle = shade(base, dim); ctx.fill(); ctx.save(); path(); ctx.clip(); catFur(ctx, base, T[0], T[1], 600, 600, a, s, 0.55); if (mark) mark();
            ctx.fillStyle = lg(ctx, 0, T[1] - 40, 0, J[1] + 40, [[0, 'rgba(0,0,0,0)'], [1, col(amb, 0.3)]]); ctx.fillRect(-3000, -3000, 6000, 6000); ctx.restore();
            // no outline: the thigh is part of the body; only a soft occlusion shadow along its lower curve and a fine edge at the very bottom
            ctx.save(); path(); ctx.clip(); ctx.beginPath(); ctx.rect(-3000, lerp(T[1], J[1], 0.45), 6000, 6000); ctx.clip(); ctx.filter = 'blur(9px)'; ctx.strokeStyle = col(amb, 0.32); ctx.lineWidth = 16; ctx.translate(0, 6); path(); ctx.stroke(); ctx.restore();
            if (mark && C.name === 'mike') { ctx.save(); smoothPath(ctx, catBodyPts(p), true, 0.75); ctx.clip(); ctx.filter = 'blur(10px)'; ctx.fillStyle = col(C.patches[0][0], 0.9); ellipse(ctx, T[0] - 20, T[1] - 26, 80, 46, 0.3); ctx.fill(); ctx.restore(); }
            ctx.save(); ctx.beginPath(); ctx.rect(-3000, J[1] - 10, 6000, 6000); ctx.clip(); ctx.strokeStyle = col(CAT_INK, 0.3); ctx.lineWidth = 1.6; path(); ctx.stroke(); ctx.restore(); };
        const lower = () => catChainPath(ctx, [J, [lerp(J[0], Wr[0], 0.5), lerp(J[1], Wr[1], 0.5)], Wr, [lerp(Wr[0], Pw[0], 0.5), lerp(Wr[1], Pw[1], 0.5)], [Pw[0] + 4, Pw[1] - 10]], [27, 17, 12, 12, 12]);
        shapeFill(lower, a2 - Math.PI / 2, bands(J, Wr, 3, 22, 7));
        if (L.near) shapeFill2(thigh, a1 - Math.PI / 2, () => {
            if (C.name === 'mike') { ctx.fillStyle = col(C.patches[0][0], 0.95); ctx.filter = 'blur(6px)'; ellipse(ctx, T[0] - 30, T[1] - 12, 68, 54, 0.4); ctx.fill(); ctx.filter = 'none'; }
            if (C.stripes) { ctx.strokeStyle = col(C.stripeCol, 0.55); ctx.lineWidth = 10; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(T[0] - 60 + k * 26, T[1] - 30); ctx.quadraticCurveTo(T[0] - 40 + k * 30, T[1] + 20, T[0] - 50 + k * 34, T[1] + 60); ctx.stroke(); } }
            ctx.fillStyle = rg(ctx, T[0] + 10, T[1] - 20, 10, 90, [[0, col(key, 0.08)], [1, col(key, 0)]]); ctx.fillRect(-3000, -3000, 6000, 6000); });
    }
    const ang = Math.atan2(Pw[1] - Wr[1], Pw[0] - Wr[0]);
    catPaw(ctx, C, Pw[0] + 6, Pw[1] - 9, (L.lift > 4 ? (ang - Math.PI / 2) * 0.4 : 0), s, lx, Lt, { kn: L.kn, claw: p.claw, showPads: L.lift > 6 || L.kn > 0.3, col: base, dim });
}
// ---------------------------------------------------------------- tail
function catTail(ctx, C, p, Lt, t, s) {
    const lx = Lt.x ?? 0.5, x0 = p.hx - 52, y0 = p.hy + 22, tr = catTrem(t, p.trem, 5);
    if (C.bob) {   // the Japanese bobtail: a short kinked pom of fur
        const a = p.tail.a + 0.3 * p.tail.up, x = x0 - 18 + Math.cos(a) * 26 + tr[0], y = y0 + Math.sin(a) * 26 + tr[1];
        ctx.save(); ctx.translate(x, y); ctx.rotate(p.tail.wag * 0.3);
        const r = rngFrom(C.seed + 2), pts = []; for (let k = 0; k < 26; k++) { const aa = k / 26 * TAU, rr = 27 + (k % 3 === 0 ? 7 : 0) + r() * 6; pts.push([Math.cos(aa) * rr, Math.sin(aa) * rr * 0.86]); }
        const c = C.patches[0] ? C.patches[0][0] : C.base; ctx.save(); ctx.filter = 'blur(1.2px)'; smoothPath(ctx, pts, true, 0.7); ctx.fillStyle = rg(ctx, -8, -12, 4, 46, [[0, tint(c, 0.15)], [1, shade(c, 0.3)]]); ctx.fill(); ctx.restore();
        ctx.save(); smoothPath(ctx, pts, true, 0.7); ctx.clip(); catFur(ctx, c, 0, 0, 90, 90, 0.8, s, 0.6); ctx.restore();
        ctx.lineCap = 'round'; for (let k = 0; k < 22; k++) { const aa = r() * TAU, r0 = 20, r1 = 28 + r() * 5; ctx.strokeStyle = r() < 0.5 ? tintA(c, 0.3, 0.8) : shadeA(c, 0.3, 0.7); ctx.lineWidth = 1.4 + r() * 1.2; ctx.beginPath(); ctx.moveTo(Math.cos(aa) * r0, Math.sin(aa) * r0 * 0.86); ctx.quadraticCurveTo(Math.cos(aa + 0.25) * (r0 + r1) / 2, Math.sin(aa + 0.25) * (r0 + r1) / 2 * 0.86, Math.cos(aa + 0.4) * r1, Math.sin(aa + 0.4) * r1 * 0.86); ctx.stroke(); }
        ctx.restore(); return;
    }
    const n = 12, len = 300, pts = [], ws = [];
    let a = p.tail.a, x = x0, y = y0;
    for (let k = 0; k <= n; k++) { pts.push([x + tr[0] * k / n, y + tr[1] * k / n]); ws.push(lerp(17, 10, k / n) + (k === n ? -2 : 0) + p.fluff * 6);
        const u = k / n; a += (p.tail.curl * 0.22 + p.tail.wag * 0.12 * Math.sin(t * 3 + u * 3)) * (0.4 + u); x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; }
    catChainPath(ctx, pts, ws); ctx.fillStyle = lg(ctx, x0, y0 - 30, x0, y0 + 30, [[0, tint(C.base, 0.1)], [1, shade(C.base, 0.3)]]); ctx.fill();
    ctx.save(); catChainPath(ctx, pts, ws); ctx.clip(); catFur(ctx, C.base, x0, y0, 400, 400, p.tail.a - Math.PI / 2, s, 0.6);
    if (C.stripes) { ctx.strokeStyle = col(C.stripeCol, 0.6); ctx.lineWidth = 12; for (let k = 2; k < n; k += 2) { const q = pts[k]; ctx.beginPath(); ctx.arc(q[0], q[1], 16, 0, TAU); ctx.stroke(); } }
    ctx.restore(); ctx.strokeStyle = CAT_INK_S; ctx.lineWidth = 2.08; catChainPath(ctx, pts, ws); ctx.stroke();
}
// ---------------------------------------------------------------- body
function catBodyPts(p) {
    const S = [p.sx, p.sy], Hh = [p.hx, p.hy], mx = (S[0] + Hh[0]) / 2, my = (S[1] + Hh[1]) / 2, ar = p.arch * 60, sg = p.sag * 40 + p.breath * 6;
    return [[S[0] + 72, S[1] + 62], [S[0] + 58, S[1] + 16], [S[0] + 26, S[1] - 6], [S[0] - 20, S[1] - 2], [mx + 30, my + 2 - ar], [mx - 40, my - ar], [Hh[0] + 30, Hh[1] - 4], [Hh[0] - 30, Hh[1] + 2],
        [Hh[0] - 64, Hh[1] + 36], [Hh[0] - 66, Hh[1] + 84], [Hh[0] - 40, Hh[1] + 112], [Hh[0] + 10, Hh[1] + 118], [mx - 30, my + 116 + sg], [mx + 40, my + 114 + sg], [S[0] - 10, S[1] + 122], [S[0] + 40, S[1] + 112]];
}
function catBody(ctx, C, p, Lt, t, s) {
    const lx = Lt.x ?? 0.5, pts = catBodyPts(p), path = () => smoothPath(ctx, pts, true, 0.75);
    path(); ctx.fillStyle = C.base; ctx.fill();
    ctx.save(); path(); ctx.clip();
    catFur(ctx, C.base, 0, p.sy, 700, 400, -Math.PI / 2 + 0.25, s, 0.45);
    // belly lighter
    ctx.fillStyle = col(C.belly, 0.7); ctx.filter = 'blur(10px)'; ellipse(ctx, (p.sx + p.hx) / 2 + 20, (p.sy + p.hy) / 2 + 112, 170, 30); ctx.fill(); ellipse(ctx, p.sx + 56, p.sy + 70, 40, 60); ctx.fill(); ctx.filter = 'none';
    // markings
    if (C.name === 'mike') {
        ctx.filter = 'blur(2.5px)';
        ctx.fillStyle = C.patches[0][0]; smoothPath(ctx, [[p.hx - 70, p.hy + 10], [p.hx - 30, p.hy - 20], [p.hx + 80, p.hy - 16], [p.hx + 140, p.hy + 20], [p.hx + 80, p.hy + 60], [p.hx - 20, p.hy + 66]], true, 0.8); ctx.fill();
        ctx.fillStyle = C.patches[1][0]; smoothPath(ctx, [[p.sx - 100, p.sy - 10], [p.sx - 20, p.sy - 30], [p.sx + 40, p.sy], [p.sx + 10, p.sy + 40], [p.sx - 70, p.sy + 46]], true, 0.8); ctx.fill();
        ctx.fillStyle = col(C.patches[1][0], 0.9); ellipse(ctx, p.hx + 150, p.hy + 6, 36, 20, 0.2); ctx.fill();
        ctx.filter = 'none';
    }
    if (C.stripes) { ctx.strokeStyle = col(C.stripeCol, 0.55); ctx.lineCap = 'round'; const r = rngFrom(C.seed);
        for (let k = 0; k < 9; k++) { const u = k / 8, x = lerp(p.sx - 10, p.hx + 10, u), y = lerp(p.sy, p.hy, u) - 6 - p.arch * 60 * Math.sin(u * Math.PI); ctx.lineWidth = 10 + r() * 6;
            ctx.beginPath(); ctx.moveTo(x + 6, y - 6); ctx.quadraticCurveTo(x - 14, y + 40, x + 4 + r() * 10, y + 90); ctx.stroke(); } }
    // form: the key light on the back, the shadow side under the belly, rim on the spine
    ctx.fillStyle = lg(ctx, 0, p.sy - 20, 0, p.sy + 130, [[0, col(Lt.key || '#fff', 0.22 * (Lt.k ?? 1))], [0.45, 'rgba(0,0,0,0)'], [1, col(Lt.amb || '#101018', 0.55)]]); ctx.fillRect(-1000, -1000, 2000, 2000);
    ctx.fillStyle = lg(ctx, p.hx - 80, 0, p.sx + 80, 0, [[0, `rgba(0,0,0,${lx > 0 ? 0.22 : 0})`], [1, `rgba(0,0,0,${lx > 0 ? 0 : 0.22})`]]); ctx.fillRect(-1000, -1000, 2000, 2000);
    // the ribs and flank show under the fur when the cat is thin and heaving
    if (p.thin) { ctx.strokeStyle = col(Lt.amb || '#101018', 0.25 * p.thin); ctx.lineWidth = 4; for (let k = 0; k < 4; k++) { const x = p.sx - 30 - k * 26; ctx.beginPath(); ctx.moveTo(x, p.sy + 30); ctx.quadraticCurveTo(x - 20, p.sy + 70, x - 10, p.sy + 104); ctx.stroke(); } }
    ctx.restore();
    // ink, with tufts at the chest and belly
    ctx.strokeStyle = CAT_INK_S; ctx.lineWidth = 2.40; path(); ctx.stroke();
    ctx.save(); path(); ctx.clip(); ctx.filter = 'blur(3px)'; ctx.strokeStyle = col(Lt.rim || '#fff', 0.35 * (Lt.rimK ?? 0.7)); ctx.lineWidth = 8; ctx.translate(0, 3); path(); ctx.stroke(); ctx.restore();
    const tuft = (x, y, a, n, L_, c) => { ctx.lineCap = 'round'; for (let k = 0; k < n * 4; k++) { const u = (k / (n * 4) - 0.5) * n, bx = x + Math.cos(a + Math.PI / 2) * u * 12, by = y + Math.sin(a + Math.PI / 2) * u * 12, l = L_ * (0.5 + 0.6 * hash(k * 3.1 + x)), b = a + (hash(k + y) - 0.5) * 0.5;
        ctx.strokeStyle = c; ctx.lineWidth = 1.6 + hash(k) * 1.6; ctx.beginPath(); ctx.moveTo(bx - Math.cos(b) * 6, by - Math.sin(b) * 6); ctx.quadraticCurveTo(bx + Math.cos(b) * l * 0.5 + 2, by + Math.sin(b) * l * 0.5, bx + Math.cos(b) * l, by + Math.sin(b) * l); ctx.stroke(); } };
    tuft(p.sx + 66, p.sy + 70, 0.6, 3, 16 + p.fluff * 14, C.belly);
    // (belly / back tufts removed: they read as combs at close range)
    // (belly / back tufts removed: they read as combs at close range)
}
// ---------------------------------------------------------------- the head (3/4 to camera; reference size: eyes on y=0, skull half-width 150)
// ex: { yaw -0.6..0.6, pitch, roll, pupil 0..1 (slit -> full disc), open 0..1.2, lookX, lookY, nyst (nystagmus amount),
//       ears 0..1 (flatten back), earL/earR (swivel), mouth 0..1 (the jaw drops: hiss / yowl), tongue, drool 0..1,
//       whisk (-1 back .. 1 forward), squint, blink, third (third eyelid showing), wet (tear film shine) }
const CAT_EX0 = { yaw: 0.25, pitch: 0, roll: 0, pupil: 0.4, open: 1, lookX: 0, lookY: 0, nyst: 0, ears: 0, earL: 0, earR: 0, mouth: 0, tongue: 0, drool: 0, whisk: 0, squint: 0, blink: 0, third: 0, wet: 0.5, trem: 0 };
function catHead(ctx, x, y, s, C, ex, Lt, t) {
    const e = Object.assign({}, CAT_EX0, ex), yaw = clamp(e.yaw, -0.6, 0.6), fx = k => yaw * k * 2.6, lx = Lt.x ?? 0.5, far = yaw > 0 ? -1 : 1;
    const tr = catTrem(t, e.trem, 9);
    ctx.save(); ctx.translate(x + tr[0] * s * 1.2, y + tr[1] * s * 1.2); ctx.rotate(e.roll); ctx.scale(s, s); ctx.translate(0, e.pitch * 30);
    const fur = C.base, j = clamp(e.mouth);
    // ---- ears (behind the skull)
    for (const sd of [-1, 1]) {
        const flat = clamp(e.ears + (sd < 0 ? e.earL : e.earR)), isFar = sd === far, k = isFar ? 1 - Math.abs(yaw) * 0.7 : 1;
        const bx0 = sd * 52 + fx(sd === far ? 10 : -8), bx1 = sd * 150 * k + fx(-10), tipx = sd * (120 + 70 * flat) * k + fx(-12), tipy = -238 + 150 * flat;
        const pts = [[bx0, -128 + 10 * flat], [tipx, tipy], [bx1, -50 + 10 * flat]];
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.quadraticCurveTo(lerp(bx0, tipx, 0.5) - sd * 10, lerp(-128, tipy, 0.5) - 10, tipx, tipy); ctx.quadraticCurveTo(lerp(tipx, bx1, 0.5) + sd * 18, lerp(tipy, -50, 0.5), bx1, -50 + 10 * flat); ctx.closePath();
        const ec = C.name === 'mike' ? (sd < 0 ? C.patches[1][0] : C.patches[0][0]) : fur;
        ctx.fillStyle = lg(ctx, 0, tipy, 0, -50, [[0, shade(ec, 0.25)], [1, ec]]); ctx.fill(); ctx.strokeStyle = CAT_INK_S; ctx.lineWidth = 2.56; ctx.stroke();
        // the inner ear: pink skin, a fringe of pale fur
        const ix = lerp(bx0, bx1, 0.5), iy = -90 + 10 * flat;
        ctx.beginPath(); ctx.moveTo(lerp(bx0, ix, 0.35), lerp(-120, iy, 0.3)); ctx.quadraticCurveTo(lerp(ix, tipx, 0.5), lerp(iy, tipy, 0.6), lerp(ix, tipx, 0.82), lerp(iy, tipy, 0.82)); ctx.quadraticCurveTo(lerp(ix, bx1, 0.6), lerp(iy, -50, 0.4), lerp(bx1, ix, 0.3), -62 + 10 * flat); ctx.closePath();
        ctx.fillStyle = lg(ctx, 0, tipy, 0, -60, [[0, shade(C.inner, 0.35)], [1, C.inner]]); ctx.fill();
        ctx.strokeStyle = col('#f8f2ea', 0.85); ctx.lineWidth = 2; const r = rngFrom(sd + 40); for (let q = 0; q < 8; q++) { const u = 0.2 + r() * 0.6, ax = lerp(ix, tipx, u), ay = lerp(iy, tipy, u); ctx.beginPath(); ctx.moveTo(ax - sd * 10, ay + 20); ctx.quadraticCurveTo(ax, ay, ax + sd * 8, ay - 16); ctx.stroke(); }
    }
    // ---- skull + cheek ruff: one silhouette (fur tufts on the cheeks)
    const cheek = 172, ruff = [];
    const ctr = [[0, -150], [74, -142], [128, -104], [150, -40], [cheek, 34], [150, 58], [cheek - 6, 84], [116, 120], [70, 150 + 30 * j], [0, 166 + 44 * j], [-70, 150 + 30 * j], [-116, 120], [-cheek + 6, 84], [-150, 58], [-cheek, 34], [-150, -40], [-128, -104], [-74, -142]];
    for (const [px, py] of ctr) { const back = px * fx(1) < 0 && Math.abs(px) > 90, k = back ? 1 - Math.abs(yaw) * 0.45 : 1; ruff.push([px * k + fx(py < -100 ? -6 : (Math.abs(px) < 90 ? 8 : -4)), py]); }
    const sk = () => smoothPath(ctx, ruff, true, 0.7);
    sk(); ctx.fillStyle = rg(ctx, lx * 70 + fx(20), -60, 20, 260, [[0, tint(fur, 0.12)], [0.55, fur], [1, shade(fur, 0.3)]]); ctx.fill();
    ctx.save(); sk(); ctx.clip();
    catFur(ctx, fur, 0, 0, 400, 400, -Math.PI / 2, s * 0.9, 0.55);
    if (C.name === 'mike') {   // calico mask: black over the left eye and ear, orange over the right brow; the muzzle white
        ctx.filter = 'blur(3px)'; ctx.fillStyle = C.patches[1][0]; smoothPath(ctx, [[-180 + fx(-6), -150], [-20 + fx(6), -160], [-10 + fx(10), -80], [-50 + fx(14), -10], [-120 + fx(4), 10], [-190, -40]], true, 0.8); ctx.fill();
        ctx.fillStyle = C.patches[0][0]; smoothPath(ctx, [[30 + fx(6), -160], [180 + fx(-6), -140], [190, -30], [120 + fx(6), -24], [60 + fx(12), -60], [24 + fx(10), -100]], true, 0.8); ctx.fill(); ctx.filter = 'none';
    }
    if (C.stripes) {   // the forehead "M" and cheek lines of a tabby
        ctx.strokeStyle = col(C.stripeCol, 0.7); ctx.lineWidth = 9; ctx.lineCap = 'round';
        for (const dx of [-36, -12, 12, 36]) { ctx.beginPath(); ctx.moveTo(dx * 1.2 + fx(14), -150); ctx.quadraticCurveTo(dx * 0.9 + fx(16), -110, dx * 0.6 + fx(18), -70); ctx.stroke(); }
        for (const sd of [-1, 1]) for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(sd * 100 + fx(10), 6 + k * 30); ctx.quadraticCurveTo(sd * 140 + fx(4), 10 + k * 34, sd * 170, 30 + k * 40); ctx.stroke(); }
    }
    // muzzle white (mike) / light (others)
    ctx.fillStyle = col(C.belly, C.name === 'kuro' ? 0.2 : 0.9); ctx.filter = 'blur(6px)'; ellipse(ctx, fx(30), 92 + 20 * j, 96, 64); ctx.fill(); ctx.filter = 'none';
    // the form: light from the key side, shadow under the brow ridge and on the far cheek
    ctx.fillStyle = lg(ctx, Math.sign(lx || 1) * 170, 0, -Math.sign(lx || 1) * 190, 0, [[0, 'rgba(0,0,0,0)'], [0.55, 'rgba(0,0,0,0)'], [1, col(Lt.amb || '#101018', 0.5)]]); ctx.fillRect(-300, -300, 600, 600);
    for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, sd * 66 + fx(30), -10, 6, 70, [[0, shadeA(fur, 0.6, 0.45)], [1, col(fur, 0)]]); ctx.fillRect(-300, -300, 600, 600); }
    ctx.restore();
    ctx.strokeStyle = CAT_INK_S; ctx.lineWidth = 2.72; sk(); ctx.stroke();
    ctx.save(); sk(); ctx.clip(); ctx.strokeStyle = col(Lt.rim || '#fff', 0.5 * (Lt.rimK ?? 0.7)); ctx.lineWidth = 8; ctx.translate(-6 * Math.sign(lx || 1), 4); sk(); ctx.stroke(); ctx.restore();
    // cheek tufts breaking the outline
    for (const sd of [-1, 1]) { const isFar = sd === far; if (isFar && Math.abs(yaw) > 0.4) continue; const k = isFar ? 1 - Math.abs(yaw) * 0.45 : 1;
        for (let q = 0; q < 3; q++) { const bx = sd * (cheek - 16 - q * 6) * k + fx(-4), by = 36 + q * 22; ctx.fillStyle = q % 2 ? shade(fur, 0.04) : fur; ctx.beginPath(); ctx.moveTo(bx - sd * 22, by - 12); ctx.quadraticCurveTo(bx + sd * 10, by - 6, bx + sd * 20, by + 8); ctx.quadraticCurveTo(bx + sd * 2, by + 6, bx - sd * 20, by + 14); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col(CAT_INK, 0.8); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(bx - sd * 2, by - 8); ctx.quadraticCurveTo(bx + sd * 10, by - 6, bx + sd * 20, by + 8); ctx.quadraticCurveTo(bx + sd * 6, by + 6, bx - sd * 4, by + 10); ctx.stroke(); } }
    // ---- eyes
    const nyst = e.nyst * (((t * 3.2) % 1) < 0.8 ? ((t * 3.2) % 1) / 0.8 : 1 - (((t * 3.2) % 1) - 0.8) / 0.2) * 2 - e.nyst;   // slow drift, fast snap back
    for (const sd of [-1, 1]) {
        const isFar = sd === far, w = isFar ? 1 - Math.abs(yaw) * 0.55 : 1 + Math.abs(yaw) * 0.08;
        const cx = sd * 68 + fx(34), cy = -10, op = clamp(e.open * (1 - e.blink) * (1 - 0.45 * e.squint), 0, 1.25);
        const ew = 44 * w, eh = 34 * op;
        const eyeP = () => { ctx.beginPath(); ctx.moveTo(cx - sd * ew * 0.95, cy + 4); ctx.bezierCurveTo(cx - sd * ew * 0.5, cy - eh * 1.25, cx + sd * ew * 0.55, cy - eh * 1.2, cx + sd * ew, cy - 8); ctx.bezierCurveTo(cx + sd * ew * 0.6, cy + eh * 0.95 + 4, cx - sd * ew * 0.5, cy + eh * 1.0 + 4, cx - sd * ew * 0.95, cy + 4); ctx.closePath(); };
        // socket shadow
        ctx.fillStyle = rg(ctx, cx, cy, 10, 70, [[0, shadeA(fur, 0.5, 0.35)], [1, col(fur, 0)]]); ellipse(ctx, cx, cy, 70 * w, 56); ctx.fill();
        if (op > 0.04) {
            ctx.save(); eyeP(); ctx.clip();
            // iris: the whole visible eye (cats show little white), a radial gradient, fibres
            const ix = cx + (e.lookX + nyst) * 16 * w, iy = cy + e.lookY * 12;
            ctx.fillStyle = rg(ctx, ix - 10, iy - 12, 4, 58, [[0, tint(C.eye, 0.35)], [0.55, C.eye], [1, C.eye2]]); ctx.fillRect(cx - 80, cy - 80, 160, 160);
            ctx.strokeStyle = shadeA(C.eye2, 0.3, 0.35); ctx.lineWidth = 1.4; for (let q = 0; q < 28; q++) { const a = q / 28 * TAU; ctx.beginPath(); ctx.moveTo(ix + Math.cos(a) * 14, iy + Math.sin(a) * 14); ctx.lineTo(ix + Math.cos(a) * 46, iy + Math.sin(a) * 46); ctx.stroke(); }
            // pupil: a vertical slit that widens to a full black disc (fear / poisoning)
            const pw = lerp(5, 30, e.pupil) * w, ph = lerp(32, 31, e.pupil);
            ctx.fillStyle = '#060404'; ctx.beginPath(); ctx.ellipse(ix, iy, pw, ph, 0, 0, TAU); ctx.fill();
            // third eyelid creeping in from the inner corner (illness)
            if (e.third > 0.02) { ctx.fillStyle = col('#d8c8c0', 0.85); ctx.beginPath(); ctx.moveTo(cx - sd * ew, cy - 20); ctx.quadraticCurveTo(cx - sd * ew * (1 - e.third * 0.9), cy, cx - sd * ew, cy + 24); ctx.closePath(); ctx.fill(); }
            // upper lid shadow on the eyeball, the wet catchlights
            ctx.fillStyle = lg(ctx, 0, cy - eh, 0, cy, [[0, 'rgba(0,0,0,0.5)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(cx - 80, cy - 80, 160, 80);
            ctx.fillStyle = `rgba(255,255,255,${0.85})`; ellipse(ctx, ix - 12 * w + lx * 6, iy - 14, 9 * w, 8); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(ctx, ix + 10 * w, iy + 12, 4 * w, 3.5); ctx.fill();
            if (e.wet > 0.3) { ctx.fillStyle = `rgba(255,255,255,${0.25 * e.wet})`; ellipse(ctx, cx, cy + eh * 0.7, ew * 0.7, 3); ctx.fill(); }
            ctx.restore();
        }
        // the lids: a thick ink line (cats have dark eye rims), the lower lid
        ctx.strokeStyle = CAT_INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx - sd * ew * 0.95, cy + 4); ctx.bezierCurveTo(cx - sd * ew * 0.5, cy - eh * 1.25, cx + sd * ew * 0.55, cy - eh * 1.2, cx + sd * ew, cy - 8); ctx.stroke();
        ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(cx - sd * ew * 0.95, cy + 4); ctx.bezierCurveTo(cx - sd * ew * 0.5, cy + eh * 1.0 + 4, cx + sd * ew * 0.6, cy + eh * 0.95 + 4, cx + sd * ew, cy - 8); ctx.stroke();
        // the tear-duct line running down from the inner corner
        ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx - sd * ew * 0.92, cy + 6); ctx.quadraticCurveTo(cx - sd * ew * 1.05, cy + 22, cx - sd * ew * 1.1, cy + 34); ctx.stroke();
        // brow whiskers
        ctx.strokeStyle = col('#f6f0e6', 0.8); ctx.lineWidth = 1.8; for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(cx - sd * 6 + k * sd * 14, cy - eh - 18); ctx.quadraticCurveTo(cx + sd * (20 + k * 10), cy - eh - 60, cx + sd * (40 + k * 18), cy - eh - 70 - k * 6); ctx.stroke(); }
    }
    // ---- nose, mouth, whisker pads
    const nx = fx(44), ny = 62;
    for (const sd of [-1, 1]) { const isFar = sd === far, k = isFar ? 1 - Math.abs(yaw) * 0.5 : 1; ctx.fillStyle = C.name === 'kuro' ? shade(C.base, 0.1) : tint(C.belly, 0.05); ellipse(ctx, nx + sd * 40 * k, ny + 44 + 10 * j, 44 * k, 30); ctx.fill(); ctx.strokeStyle = col(CAT_INK, 0.35); ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = col(CAT_INK, 0.55); for (let q = 0; q < 9; q++) { ellipse(ctx, nx + sd * (18 + (q % 3) * 12) * k, ny + 34 + Math.floor(q / 3) * 9 + 10 * j, 2, 2); ctx.fill(); } }
    // the open mouth: lower jaw drops, the pink inside, small teeth (canines), the tongue
    if (j > 0.03) { ctx.save(); ctx.fillStyle = '#3a1418'; ctx.beginPath(); ctx.moveTo(nx - 52, ny + 72); ctx.quadraticCurveTo(nx, ny + 70 + 10 * j, nx + 52, ny + 72); ctx.quadraticCurveTo(nx + 40, ny + 72 + 70 * j, nx, ny + 80 + 84 * j); ctx.quadraticCurveTo(nx - 40, ny + 72 + 70 * j, nx - 52, ny + 72); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#d0707a'; ellipse(ctx, nx, ny + 76 + 62 * j, 30, 16 * j + 4); ctx.fill();
        ctx.fillStyle = '#f6f0e4'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(nx + sd * 40, ny + 72); ctx.lineTo(nx + sd * 32, ny + 72); ctx.lineTo(nx + sd * 36, ny + 90); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(nx + sd * 30, ny + 80 + 76 * j); ctx.lineTo(nx + sd * 24, ny + 80 + 76 * j); ctx.lineTo(nx + sd * 27, ny + 66 + 70 * j); ctx.closePath(); ctx.fill(); }
        ctx.strokeStyle = CAT_INK; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
    // nose leather: a soft inverted triangle, the bridge highlight
    ctx.fillStyle = lg(ctx, nx, ny - 14, nx, ny + 16, [[0, tint(C.nose, 0.2)], [1, shade(C.nose, 0.25)]]); ctx.beginPath(); ctx.moveTo(nx - 22, ny - 10); ctx.quadraticCurveTo(nx, ny - 18, nx + 22, ny - 10); ctx.quadraticCurveTo(nx + 14, ny + 8, nx, ny + 16); ctx.quadraticCurveTo(nx - 14, ny + 8, nx - 22, ny - 10); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col(CAT_INK, 0.8); ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(ctx, nx - 6, ny - 8, 6, 3); ctx.fill();
    ctx.strokeStyle = CAT_INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(nx, ny + 16); ctx.lineTo(nx, ny + 40 + 6 * j); ctx.stroke();
    if (j <= 0.03) { ctx.beginPath(); ctx.moveTo(nx - 36, ny + 50); ctx.quadraticCurveTo(nx - 16, ny + 60, nx, ny + 40); ctx.quadraticCurveTo(nx + 16, ny + 60, nx + 36, ny + 50); ctx.stroke(); }
    // drool: a glistening thread from the mouth corner, swinging and stretching
    if (e.drool > 0.02) { const d = e.drool, sw = Math.sin(t * 2.3) * 8 + tr[0] * 2, L_ = 40 + 120 * d + 20 * Math.sin(t * 1.3);
        ctx.strokeStyle = 'rgba(230,240,245,0.75)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(nx + 30, ny + 66 + 40 * j); ctx.quadraticCurveTo(nx + 36 + sw * 0.5, ny + 66 + L_ * 0.5, nx + 30 + sw, ny + 66 + L_); ctx.stroke();
        ctx.fillStyle = 'rgba(235,245,250,0.8)'; ellipse(ctx, nx + 30 + sw, ny + 70 + L_, 7, 9); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ellipse(ctx, nx + 28 + sw, ny + 66 + L_, 2.5, 3); ctx.fill(); }
    // whiskers: from the pads, fanned; they sweep forward in fear / alert, back when ill
    ctx.lineCap = 'round';
    for (const sd of [-1, 1]) { const isFar = sd === far, k = isFar ? 1 - Math.abs(yaw) * 0.5 : 1;
        for (let q = 0; q < 5; q++) { const by = ny + 30 + q * 9 + 10 * j, bx = nx + sd * (36 + (q % 2) * 8) * k, a = sd > 0 ? (-0.32 + q * 0.16 - e.whisk * 0.35 * sd * sd) : (Math.PI + 0.32 - q * 0.16 + e.whisk * 0.35), L_ = (190 - q * 14) * k;
            const qv = Math.sin(t * 9 + q + sd) * e.trem * 0.04, a2 = a + qv;
            ctx.strokeStyle = col('#fbf8f2', 0.9); ctx.lineWidth = 2.6 - q * 0.25; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + Math.cos(a2) * L_ * 0.55, by + Math.sin(a2) * L_ * 0.55 - 10, bx + Math.cos(a2 + 0.12 * sd) * L_, by + Math.sin(a2 + 0.12 * sd) * L_ + 18); ctx.stroke();
            ctx.strokeStyle = col(CAT_INK, 0.25); ctx.lineWidth = 1; ctx.stroke(); } }
    ctx.restore();
}
// ---------------------------------------------------------------- the whole cat (side view, head turned 3/4 to camera)
// x, y: ground point under the body centre; s scale; dir 1 faces right. o.flip: horizontal squash for turning (circling)
function catFig(ctx, x, y, s, C, p, Lt, t, o = {}) {
    // life: breathing (fast and shallow when ill), a slow sway of the spine, the head never quite still, blinks, ear flicks
    if (o.life !== false) { const sd = C.seed || 1, br = Math.sin(t * TAU * (1.1 + 0.6 * clamp(p.trem))) * (1 + p.trem);
        p = Object.assign({}, p, { sy: p.sy + br * 2.2, hy: p.hy + br * 1.2, breath: (p.breath || 0) + br * 0.6, neck: p.neck + fbm(t * 0.9, sd + 3) * 0.08,
            headX: (p.headX || 0) + fbm(t * 0.7, sd + 9) * 6, headY: (p.headY || 0) + fbm(t * 0.8, sd + 11) * 4 + br,
            tail: Object.assign({}, p.tail, { wag: (p.tail.wag || 0) + 0.25 * Math.sin(t * 1.3 + sd) }) });
        const hd = Object.assign({}, p.head), ph = ((t + hash(sd) * 4) % 3.7) / 3.7, flick = Math.max(0, Math.sin(t * 0.9 + sd) - 0.93) * 12;
        if (hd.blink === undefined) hd.blink = ph > 0.96 ? Math.sin((ph - 0.96) / 0.04 * Math.PI) : 0;
        hd.earR = (hd.earR || 0) + flick * 0.35; hd.roll = (hd.roll || 0) + fbm(t * 0.6, sd + 21) * 0.05; p.head = hd; }
    const dir = o.dir ?? 1, sq = o.sq ?? 1, tr = catTrem(t, p.trem, C.seed);
    const Lt2 = dir < 0 ? Object.assign({}, Lt, { x: -(Lt.x ?? 0.5) }) : Lt;
    ctx.save(); ctx.translate(x + tr[0] * s * 0.6, y); ctx.scale(s * dir * sq, s); ctx.rotate(p.roll || 0); ctx.translate(0, tr[1] * 0.5);
    // contact shadow on the ground
    if (o.shadow !== false) { ctx.save(); ctx.scale(1, 0.18); ctx.fillStyle = rg(ctx, 0, 0, 10, 300, [[0, 'rgba(0,0,0,0.45)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-320, -320, 640, 640); ctx.restore(); }
    const legs = ['FF', 'HF', 'HN', 'FN'].reduce((m, k) => (m[k] = catLegChain(p, k, t), m), {});
    if (!C.bob) catTail(ctx, C, p, Lt2, t, s);
    catDrawLeg(ctx, C, legs.HF, p, Lt2, t, s); catDrawLeg(ctx, C, legs.FF, p, Lt2, t, s);
    if (C.bob) catTail(ctx, C, p, Lt2, t, s);
    catBody(ctx, C, p, Lt2, t, s);
    catDrawLeg(ctx, C, legs.HN, p, Lt2, t, s); catDrawLeg(ctx, C, legs.FN, p, Lt2, t, s);
    // neck + head. The head is drawn un-mirrored (it always turns toward camera), at its neck point
    // the neck: a thick column from the shoulders to under the skull (the head's cheek ruff covers its top)
    const hx = p.sx + 54 + Math.cos(p.neck) * 64 + p.headX, hy = p.sy + 10 + Math.sin(p.neck) * 64 + p.headY;
    const nk = () => smoothPath(ctx, [[p.sx - 16, p.sy + 4], [hx - 46, hy - 30], [hx + 20, hy - 10], [hx + 40, hy + 40], [p.sx + 70, p.sy + 70], [p.sx + 20, p.sy + 40]], true, 0.6);
    nk(); ctx.fillStyle = C.base; ctx.fill(); ctx.save(); nk(); ctx.clip(); catFur(ctx, C.base, hx, hy, 300, 300, p.neck, s, 0.5); if (C.name === 'mike') { ctx.fillStyle = C.belly; ctx.filter = 'blur(6px)'; ellipse(ctx, hx + 20, hy + 40, 50, 60); ctx.fill(); ctx.filter = 'none'; }
    ctx.fillStyle = lg(ctx, 0, hy - 40, 0, p.sy + 80, [[0, 'rgba(0,0,0,0)'], [1, col(Lt2.amb || '#101018', 0.4)]]); ctx.fillRect(-1000, -1000, 2000, 2000); ctx.restore();
    ctx.strokeStyle = CAT_INK_S; ctx.lineWidth = 2.40; ctx.beginPath(); ctx.moveTo(p.sx - 16, p.sy + 4); ctx.quadraticCurveTo((p.sx + hx) / 2 - 20, (p.sy + hy) / 2 - 24, hx - 46, hy - 30); ctx.stroke();
    ctx.restore();
    // head in screen space
    const hs = 0.5 * s * (p.headS || 1), hX = x + tr[0] * s * 0.6 + hx * s * dir * sq, hY = y + hy * s + tr[1] * s * 0.5;
    const he = Object.assign({ yaw: 0.28 * dir * Math.sign(sq) }, p.head); he.trem = Math.max(he.trem || 0, p.trem);
    catHead(ctx, hX, hY, hs, C, he, Lt, t);
    return { head: [hX, hY], hs };
}
// ---------------------------------------------------------------- symptom drivers: pure functions of t returning poses
// a frightened, trembling stand: crouched low, wide base, the claws out gripping, ears half back
function catTrembleStand(t, k = 1, o = {}) { // (offsets relative to the default stand)
    const sway = Math.sin(t * 2.1) * 8 * k + fbm(t * 1.3, 4) * 10 * k;
    return catPose({ sx: 108 + sway, sy: -220 + 12 * k, hx: -116 + sway * 0.6, hy: -210 + 16 * k, arch: 0.25 * k, trem: 0.9 * k, claw: 0.6 * k, fluff: 0.3 * k,
        feet: { FN: [150 + 10 * k, 0], FF: [100, 0], HN: [-118, 0], HF: [-170 - 10 * k, 0] }, neck: -0.2, head: Object.assign({ pupil: 0.7, ears: 0.35, whisk: 0.4, open: 1.1 }, o.head || {}) });
}
// ataxic stumbling: each step the paw lands in the wrong place, one paw knuckles over, the body lurches sideways
// (in this side view the lurch reads as a lurch toward / away from camera: small scale change and roll), head bobbing
function catAtaxia(t, k = 1, o = {}) {
    const ph = t * 2.4, st = Math.floor(ph), u = ph - st, r = hash(st * 7.3 + 1);
    const lurch = Math.sin(t * 1.7) * 0.12 * k + fbm(t * 1.1, 17) * 0.12 * k, bob = Math.sin(t * 5.2) * 0.1 * k + fbm(t * 2.3, 5) * 0.06 * k;
    const p = catPose({ sx: 108, sy: -232 + 14 * Math.abs(Math.sin(t * 2.4)) * k, hx: -116, hy: -224, arch: 0.12, roll: lurch * 0.5, trem: 0.7 * k, claw: 0.3,
        neck: -0.3 + bob, head: Object.assign({ pupil: 0.85, roll: lurch * 1.6 + 0.2 * k, ears: 0.2, nyst: 0.6 * k, drool: 0.4 * k, whisk: -0.3 }, o.head || {}) });
    const legs = ['FN', 'HF', 'FF', 'HN'], mv = legs[st % 4];
    // each foot's misplacement blends from one step to the next (smooth), only the stepping foot travels
    for (const L_ of legs) { const base = p.feet[L_][0], c0 = L_.charCodeAt(0) + L_.charCodeAt(1), a = hash(st * 3 + c0) - 0.5, b = hash((st + 1) * 3 + c0) - 0.5;
        p.feet[L_][0] = base + lerp(a, b, L_ === mv ? smoother(u) : smooth(clamp(u * 3 - 2))) * 60 * k; }
    p.lift[mv] = Math.sin(u * Math.PI) * 46 * k;
    const kl = legs[(st + 1) % 4], kv = (r > 0.55 ? 1 : 0); p.knuckle[kl] = 0.9 * k * kv * Math.sin(clamp(u * 1.4) * Math.PI);   // a paw rolled onto its back, and corrected
    return p;
}
// the "dance": the cat turns on the spot, again and again (circling), stumbling, falls onto its side and paddles
function catSpin(t, rate = 1.2, k = 1) {
    const ph = t * rate, turn = Math.cos(ph * Math.PI), dir = turn >= 0 ? 1 : -1, sq = 0.5 + 0.5 * Math.pow(Math.abs(turn), 0.6);
    const p = catPose({ sx: 108, sy: -228, hx: -116, hy: -218, arch: 0.35 * k, trem: 0.8 * k, neck: -0.1 + Math.sin(t * 6) * 0.15, claw: 0.4,
        feet: { FN: [150, 0], FF: [96, 0], HN: [-110, 0], HF: [-176, 0] }, lift: { FN: Math.max(0, Math.sin(t * 9)) * 40 * k, HF: Math.max(0, Math.sin(t * 9 + 2)) * 34 * k },
        head: { pupil: 1, ears: 0.6, mouth: 0.25 + 0.2 * Math.sin(t * 4), nyst: 0.8, drool: 0.6, whisk: -0.5, roll: 0.25 * Math.sin(t * 3) }, tail: { a: -2.2, curl: 0.8, wag: 1 } });
    return { p, dir, sq };
}
// convulsion: lying on its side, back arched (opisthotonos), legs paddling, jaw working
function catSeize(t, k = 1) {
    const pad = Math.sin(t * 14), pad2 = Math.sin(t * 14 + 1.6);
    return catPose({ sx: 120, sy: -170, hx: -130, hy: -170, arch: -0.5 * k, trem: 1.2 * k, neck: -1.0 - 0.3 * k + Math.sin(t * 7) * 0.1, roll: 0, claw: 1,
        feet: { FN: [250 + 40 * pad, -40 + 20 * pad2], FF: [220 + 40 * pad2, -10 + 20 * pad], HN: [-250 + 40 * pad2, -30 + 20 * pad], HF: [-220 + 40 * pad, -10 + 20 * pad2] },
        head: { pupil: 1, ears: 1, mouth: 0.5 + 0.4 * Math.abs(Math.sin(t * 9)), drool: 1, open: 1.2, whisk: -0.8, nyst: 1 }, tail: { a: -2.8, curl: -0.4, wag: 1 }, fluff: 0.6 });
}
