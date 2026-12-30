// ============================================================================
// THE POISONED CANDY · full film · THE OUTBREAK (O1-O5, bt52-bt64, 26.471-31.765 s). Cold grey morning. Prefix ob.
//   O1 a weaver folds over at his loom · O2 a woman lets a cup fall and grips her stomach · O3 an old man comes down hard into a chair
//   O4 two doctors run down a narrow street · O5 a constable finds the sweet seller, then sees the sweets
// Two rigs: the body kit (pc_body.js) for people seen from the front, and obSide (here) for people in three-quarter profile, full length.
// ============================================================================
'use strict';
const OBLT = { x: -0.6, rim: '#c4d6ff', rimK: 1.0, amb: '#1a2040', sh: 1.28, glint: '#e8f0ff' };
const OBLD = [-0.66, -0.75];                                                     // light from the upper left
const obK = (K, f) => mrV(K, f);
const obT = (names, rows) => mrTab(names, rows);
function obCold(ctx, a = 0.30) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = a; ctx.fillStyle = '#7f8590'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); }

// ---------------------------------------------------------------- people
Object.assign(SKD, {
    obwv: { light: '#ecc8ae', base: '#c8977c', dark: '#562a28', blush: '#a04c46' }, obwom: { light: '#f1d3bf', base: '#d3a58d', dark: '#6a3834', blush: '#ae5a54' }, obold: { light: '#e6c3aa', base: '#bd8d72', dark: '#562c26', blush: '#9c4c42' },
    obwife: { light: '#eecab0', base: '#c99a7e', dark: '#60302a', blush: '#a8524a' }, obdr: { light: '#eec6a8', base: '#cb9674', dark: '#5c2e22', blush: '#ac4c3a' }, obpc: { light: '#f0c2a2', base: '#d2926e', dark: '#662f20', blush: '#bc4a36' },
    obbilly: { light: '#d9c4b2', base: '#b59a88', dark: '#4c3834', blush: '#96605a' } });
Object.assign(HRD, { obwom: ['#3a2a1c', '#7a603e', '#bca474'], obwife: ['#4c4642', '#8c847a', '#ccc4b8'] });
JF.obwv = jfP({ age: 27, skin: SKD.obwv, hair: HRJ.brown, iris: ['#141c22', '#45606c', '#8cb0b8'], hw: 138, crown: -224, chin: 216, jaw: 0.90, ex: 60, ew: 33, eh: 0.92, ir: 15.6, by: -47, bw: 12, ny: 86, nw: 1.02, my: 139, mw: 46, neck: 66 }, { cut: 'messy', stub: 0.55, tired: 0.4 });
JF.obold = jfP({ age: 67, skin: SKD.obold, hair: HRJ.grey, iris: ['#1a1c20', '#5a6470', '#a4aeb6'], hw: 152, crown: -212, chin: 206, jaw: 1.04, ex: 58, ew: 30, eh: 0.80, ir: 14.6, by: -44, bw: 13, ny: 92, nw: 1.26, my: 142, mw: 50, lip: ['#a26058', '#704038'], neck: 80 }, { cut: 'bald', stub: 0.6, old: 0.95, mous: 0.9, white: 1 });
JF.obwom = jfP({ hairFn: 'ds', age: 39, skin: SKD.obwom, hair: HRD.obwom, iris: ['#16222a', '#4a6a7c', '#96bccc'], hw: 141, crown: -222, chin: 206, jaw: 0.90, ex: 61, ew: 35, eh: 0.98, ir: 16.4, by: -50, bw: 8, ny: 81, nw: 0.96, my: 134, mw: 47, lip: ['#ac6460', '#7c3c40'], lipT: 1.05, lash: 0.6, freckles: 8, neck: 54, ear: 0.5 }, { cut: 'bun' });
JF.obwom.j.nocap = 1;
JF.obwife = jfP({ hairFn: 'jr', age: 62, skin: SKD.obwife, hair: HRD.obwife, iris: ['#181410', '#5a4a34', '#9c8a66'], hw: 148, crown: -214, chin: 200, jaw: 0.96, ex: 59, ew: 31, eh: 0.82, ir: 14.8, by: -47, bw: 8, ny: 84, nw: 1.12, my: 137, mw: 45, lip: ['#a4625a', '#74403c'], lipT: 0.8, neck: 66, ear: 0.4 }, { cut: 'plain', hat: 'mob', old: 0.8 });
JF.obdr1 = jfP({ age: 52, skin: SKD.obdr, hair: HRJ.salt, hw: 146, crown: -218, chin: 214, jaw: 1.02, ex: 60, ew: 31, eh: 0.82, ir: 14.8, by: -45, bw: 14, ny: 90, nw: 1.14, my: 140, mw: 48, neck: 74 }, { cut: 'short', mous: 1.3, old: 0.4 });
JF.obdr2 = jfP({ age: 34, skin: SKD.obdr, hair: HRJ.black, hw: 134, crown: -228, chin: 216, jaw: 0.86, ex: 58, ew: 33, eh: 0.92, ir: 15.4, by: -48, bw: 11, ny: 88, nw: 0.98, my: 140, mw: 44, neck: 62 }, { cut: 'short', stub: 0.3 });
JF.obpc = jfP({ age: 36, skin: SKD.obpc, hair: HRJ.dark, iris: ['#101c24', '#44667c', '#90b4c4'], hw: 152, crown: -218, chin: 212, jaw: 1.08, ex: 61, ew: 32, eh: 0.86, ir: 15.2, by: -45, bw: 15, ny: 86, nw: 1.16, my: 141, mw: 50, neck: 88 }, { cut: 'short', mous: 1.2, stub: 0.45 });
JF.obbilly = jfP(Object.assign({}, JF.billy, { skin: SKD.obbilly }), {}); JF.obbilly.j = JF.billy.j;

// ---------------------------------------------------------------- soft limbs: a union of circles and quads, inked, one flat shadow, one light
function obUnion(ctx, C, dx = 0, dy = 0, k = 1, g = 0) {
    for (let i = 0; i < C.length; i++) { const r = Math.max(0.5, C[i][2] * k + g), x = C[i][0] + dx * C[i][2], y = C[i][1] + dy * C[i][2]; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
        if (i === C.length - 1) break; const s = Math.max(0.5, C[i + 1][2] * k + g), X = C[i + 1][0] + dx * C[i + 1][2], Y = C[i + 1][1] + dy * C[i + 1][2], l = Math.hypot(X - x, Y - y); if (l < 0.5) continue; const nx = -(Y - y) / l, ny = (X - x) / l;
        let Q = [[x + nx * r, y + ny * r], [X + nx * s, Y + ny * s], [X - nx * s, Y - ny * s], [x - nx * r, y - ny * r]]; let a = 0; for (let j = 0; j < 4; j++) { const p = Q[j], q = Q[(j + 1) % 4]; a += p[0] * q[1] - q[0] * p[1]; } if (a < 0) Q = Q.reverse(); ctx.moveTo(Q[0][0], Q[0][1]); for (let j = 1; j < 4; j++) ctx.lineTo(Q[j][0], Q[j][1]); ctx.closePath(); }
}
function obDense(P, n = 6) { const O = []; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++) { const u = j / n; O.push([lerp(P[i][0], P[i + 1][0], u), lerp(P[i][1], P[i + 1][1], u), lerp(P[i][2], P[i + 1][2], u)]); } O.push(P[P.length - 1]); return O; }
function obLimb(ctx, P, c, o = {}) {
    const C = obDense(P, o.n || 5), L = o.lt || OBLD, k0 = o.root ? Math.round(C.length * 0.14) : 0; ctx.beginPath(); obUnion(ctx, k0 ? C.slice(k0) : C, 0, 0, 1, o.ink ?? 3); ctx.fillStyle = INK; ctx.fill('nonzero');
    if (k0 && o.cap !== false) { const a = Math.atan2(C[C.length - 1][1] - C[0][1], C[C.length - 1][0] - C[0][0]) + Math.PI; ctx.beginPath(); ctx.arc(C[0][0], C[0][1], C[0][2] + (o.ink ?? 3) * 0.5, a - 1.25, a + 1.25); ctx.strokeStyle = INK; ctx.lineWidth = (o.ink ?? 3); ctx.stroke(); }
    ctx.save(); ctx.beginPath(); obUnion(ctx, C); ctx.fillStyle = cm(c[0], c[2], 0.55); ctx.fill('nonzero'); ctx.clip('nonzero');
    ctx.beginPath(); obUnion(ctx, C, L[0] * 0.42, L[1] * 0.42, 0.92); ctx.fillStyle = c[0]; ctx.fill('nonzero'); ctx.beginPath(); obUnion(ctx, C, L[0] * 0.66, L[1] * 0.66, 0.30); ctx.fillStyle = col(c[1], 0.55); ctx.fill('nonzero');
    if (o.folds) o.folds(ctx); ctx.restore();
}
function obIK(A, B, l1, l2, pref) { let dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1; const m = (l1 + l2) * 0.997, mn = Math.abs(l1 - l2) + 2, dd = clamp(d, mn, m), nx = dx / d, ny = dy / d, a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), bx = A[0] + nx * a, by = A[1] + ny * a, s = (-ny * pref[0] + nx * pref[1]) >= 0 ? 1 : -1;
    return { E: [bx - ny * h * s, by + nx * h * s], B: [A[0] + nx * dd, A[1] + ny * dd] }; }

// a laced working boot; (x, y) the ankle, dir the way the toe points, pit: heel up
function obBoot(ctx, x, y, dir, s, c, pit = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s); ctx.rotate(pit);
    ctx.beginPath(); ctx.moveTo(-4.6, -5); ctx.bezierCurveTo(-6.2, 0, -6.6, 4, -6.0, 7.4); ctx.lineTo(15, 7.6); ctx.bezierCurveTo(17.6, 6.6, 17.2, 3.4, 13.6, 2.4); ctx.bezierCurveTo(9, 1.4, 6, -0.6, 4.6, -5); ctx.closePath();
    ctx.fillStyle = lg(ctx, -6, -5, 14, 8, [[0, c[1]], [0.45, c[0]], [1, c[2]]]); ctx.fill(); ctx.lineWidth = 3 / s; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6.0, 6.2); ctx.lineTo(16.4, 6.4); ctx.lineWidth = 1.5; ctx.strokeStyle = c[2]; ctx.stroke(); ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo(1 + i * 1.6, -3 + i * 2.2); ctx.lineTo(4.4 + i * 1.6, -3.6 + i * 2.2); } ctx.lineWidth = 0.7; ctx.strokeStyle = col(c[1], 0.9); ctx.stroke(); ctx.restore();
}
const obPose = q => typeof q === 'string' ? MRP[q] : q;

// ---------------------------------------------------------------- obSide: a whole person in three-quarter profile. S:
//   s px per cm, dir +1 faces right | -1 left, hip [x, y], a0 the lean at the hip (+ forward), bend the curve of the back, len spine cm (50)
//   feet [near, far] {x, y ankle, pit}; skirt {y floor, w} instead of legs; hunch extra back roundness; shUp shoulders lifted (px)
//   armN / armF: fn(sp, shoulder) -> { W: wrist [x, y], a, roll, pitch, pose, pref: elbow side }
//   head { id, face, yaw, roll, pitch, neck }, cloth { shirt, vest, trou, boot, apron, coat, tie }, sleeve 'roll' | 'long', skin
function obSpineF(S) {
    const L = (S.len || 50) * S.s, n = 24, P = []; let x = S.hip[0], y = S.hip[1];
    for (let i = 0; i <= n; i++) { const u = i / n, a = S.a0 + S.bend * Math.pow(u, 1.3); P.push([x, y, a]); x += S.dir * Math.sin(a) * L / n; y -= Math.cos(a) * L / n; }
    return u => { const f = clamp(u, -0.25, 1.15) * n, i = clamp(Math.floor(f), 0, n - 1), k = f - i, q = P[i], r = P[i + 1], a = lerp(q[2], r[2], clamp(k)), p = [lerp(q[0], r[0], k), lerp(q[1], r[1], k)]; return { p, a, T: [S.dir * Math.sin(a), -Math.cos(a)], F: [S.dir * Math.cos(a), Math.sin(a)] }; };
}
// a point on the trunk: u up the spine, d cm toward the front (+) or back (-)
const obOn = (sp, s, u, d) => { const q = sp(u); return [q.p[0] + q.F[0] * d * s, q.p[1] + q.F[1] * d * s]; };
const OBPROF = { man: [[-0.14, 6, 8], [0, 10.5, 12.5], [0.16, 9.6, 10.6], [0.36, 10.2, 10.4], [0.56, 12.2, 11.6], [0.74, 12.8, 13], [0.88, 10.4, 12.2], [1.0, 5.4, 7.4]], wom: [[-0.14, 8, 10], [0, 11, 13], [0.16, 7.8, 8.6], [0.36, 8.4, 8.8], [0.56, 12.8, 10], [0.74, 12.2, 11], [0.88, 8.6, 10.4], [1.0, 4.4, 6.2]] };
const obPf = (P, u, k) => { let i = 0; while (i < P.length - 2 && u > P[i + 1][0]) i++; const t = clamp((u - P[i][0]) / (P[i + 1][0] - P[i][0])); return lerp(P[i][k], P[i + 1][k], t); };
function obTrunkPath(ctx, S, sp, P, u0, u1, df = 0, db = 0) {
    const N = 16, Fr = [], Bk = [], hunch = S.hunch || 0; for (let i = 0; i <= N; i++) { const u = lerp(u0, u1, i / N), h = hunch * Math.exp(-(((u - 0.72) / 0.22) ** 2)), pinch = S.bend * Math.exp(-(((u - 0.34) / 0.16) ** 2)) * 3.2; Fr.push(obOn(sp, S.s, u, obPf(P, u, 1) - pinch + df)); Bk.push(obOn(sp, S.s, u, -(obPf(P, u, 2) + h + db))); }
    smoothPath(ctx, Fr.concat(Bk.reverse()), true, 0.45); return { Fr, Bk: Bk.reverse() };
}
function obTrunk(ctx, S, sp, cl, P) {
    const s = S.s, lit = sp(0.5).F[0] * OBLD[0] + sp(0.5).F[1] * OBLD[1] > 0 ? 1 : -1, side = (u, k) => obOn(sp, s, u, k > 0 ? obPf(P, u, 1) * k : obPf(P, u, 2) * k);
    const paint = (u0, u1, c, df = 0, db = 0, soft = 0.5) => {
        const path = () => obTrunkPath(ctx, S, sp, P, u0, u1, df, db); path(); ctx.fillStyle = c[0]; ctx.fill(); ctx.save(); path(); ctx.clip();
        // flat shadow down the side turned from the light, a light strip down the lit side
        const Sh = [], n = 10; for (let i = 0; i <= n; i++) { const u = lerp(-0.2, 1.1, i / n); Sh.push(side(u, -lit * (0.30 + 0.10 * Math.sin(i * 1.7)))); } for (let i = n; i >= 0; i--) Sh.push(side(lerp(-0.2, 1.1, i / n), -lit * 1.8)); smoothPath(ctx, Sh, true, 0.4); ctx.fillStyle = col(c[2], soft); ctx.fill();
        const Li = []; for (let i = 0; i <= n; i++) Li.push(side(lerp(-0.1, 1.05, i / n), lit * 0.62)); for (let i = n; i >= 0; i--) Li.push(side(lerp(-0.1, 1.05, i / n), lit * 1.4)); smoothPath(ctx, Li, true, 0.4); ctx.fillStyle = col(c[1], 0.38); ctx.fill(); ctx.restore(); path(); ink(ctx, 3.4);
    };
    paint(-0.14, 1.0, cl.coat || cl.shirt);
    if (cl.vest && !cl.coat) { paint(-0.04, 0.82, cl.vest, -0.7, 0.3, 0.62); for (let i = 0; i < 4; i++) { const p = obOn(sp, s, 0.12 + i * 0.15, obPf(P, 0.12 + i * 0.15, 1) - 2.4 - S.bend * 1.2); ctx.fillStyle = '#b89858'; ellipse(ctx, p[0], p[1], 0.85 * s, 0.85 * s); ctx.fill(); ink(ctx, 1.6); }
        line(ctx, [obOn(sp, s, 0.02, 3), obOn(sp, s, 0.22, 2)], 2.4, col(cl.vest[2], 0.9)); line(ctx, [obOn(sp, s, 0.3, obPf(P, 0.3, 1) - 3.6), obOn(sp, s, 0.62, obPf(P, 0.6, 1) - 3.4), obOn(sp, s, 0.82, 4)], 2.4, col(cl.vest[2], 0.85)); }
    if (cl.coat) { line(ctx, [obOn(sp, s, 0.02, obPf(P, 0, 1) - 3), obOn(sp, s, 0.45, obPf(P, 0.45, 1) - 2.4), obOn(sp, s, 0.8, 6), obOn(sp, s, 0.98, 2)], 3, col(cl.coat[2], 0.95)); for (let i = 0; i < 3; i++) { const p = obOn(sp, s, 0.2 + i * 0.17, obPf(P, 0.2 + i * 0.17, 1) - 4.6); ctx.fillStyle = '#20161a'; ellipse(ctx, p[0], p[1], 0.8 * s, 0.8 * s); ctx.fill(); } }
    // the cloth creases where he folds
    const fold = clamp(S.bend * 1.4 + Math.max(0, S.a0) * 0.5); if (fold > 0.2) { ctx.lineCap = 'round'; for (const [u, l, w] of [[0.30, 0.95, 3.6], [0.38, 0.7, 3.0], [0.23, 0.55, 2.6], [0.45, 0.45, 2.2]]) { const a = obOn(sp, s, u, obPf(P, u, 1) - 1.2 - S.bend * 2.6), m = obOn(sp, s, u + 0.04, obPf(P, u, 1) * (1 - 0.55 * l)), b = obOn(sp, s, u + 0.015, obPf(P, u, 1) * (1 - 1.05 * l)); ctx.strokeStyle = col(INK, 0.62 * fold); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(...m, ...b); ctx.stroke(); } }
    return paint;
}
// one arm: a sleeve from the shoulder to a bent elbow; the forearm and hand are the drawn KH hand
function obArmGeo(S, sp, near, spec) {
    const s = S.s, shP = obOn(sp, s, 0.82, near ? 0.6 : 2.6); shP[1] -= (S.shUp || 0) * (near ? 1 : 0.7); if (!near) shP[0] += S.dir * 2.2 * s;
    sp.sh = shP; const A = spec(sp, shP), U = 29.5 * s * (A.fs || 1), L = 26 * s * (A.fs || 1), k = obIK(shP, A.W, U, L, A.pref || [-S.dir * 0.8, 0.6]);
    return Object.assign({}, A, { sh: shP, E: k.E, W: k.B, near, h: near ? S.dir : -S.dir });
}
function obArm(ctx, S, A, t, o = {}) {
    const s = S.s, cl = S.cloth, c = cl.coat || cl.shirt, long = S.sleeve === 'long', [x0, y0] = A.sh, [ex, ey] = A.E, [wx, wy] = A.W, dim = A.near ? c : [cm(c[0], c[2], 0.35), cm(c[1], c[2], 0.35), c[2]];
    const fl = Math.hypot(wx - ex, wy - ey) || 1, uf = [(wx - ex) / fl, (wy - ey) / fl], sk = 19.4 * s / 256, skin = S.skin;
    const G = KH.hand({ x: wx, y: wy, s: sk, a: A.a, roll: A.roll, pitch: A.pitch || 0, h: A.h, K: S.K || 'm', p: KH.live(obPose(A.pose), t, 0.02, A.near ? 0 : 2), arm: { a: Math.atan2(wy - ey, wx - ex), len: (long ? 0.35 : 0.98) * fl / sk, w: S.K === 'f' ? 1.0 : 1.18 } });
    const up = () => obLimb(ctx, [[x0, y0, 5.4 * s], [lerp(x0, ex, 0.35), lerp(y0, ey, 0.35), 5.4 * s], [lerp(x0, ex, 0.75), lerp(y0, ey, 0.75), 4.6 * s], [ex, ey, 4.7 * s]], dim, { root: 1, folds: g => { g.strokeStyle = col(INK, 0.4); g.lineWidth = 2.2; g.beginPath(); for (const [u, k] of [[0.82, 1], [0.9, -1], [0.74, -0.6]]) { const px = lerp(x0, ex, u), py = lerp(y0, ey, u), nx = -(ey - y0), ny = ex - x0, l = Math.hypot(nx, ny) || 1; g.moveTo(px + nx / l * 4.4 * s * k, py + ny / l * 4.4 * s * k); g.quadraticCurveTo(px + (ex - x0) / l * 3 * s, py + (ey - y0) / l * 3 * s, px - nx / l * 1.4 * s * k + (ex - x0) / l * 4 * s, py - ny / l * 1.4 * s * k + (ey - y0) / l * 4 * s); } g.stroke(); } });
    const fore = () => { KH.ks(ctx); const Sk = A.near ? skin : { light: skin.base, base: cm(skin.base, skin.dark, 0.22), dark: skin.dark, blush: skin.blush }; KH.draw(ctx, [{ G, S: Sk, ink: 2.2 }].concat(o.things ? o.things(G) : []), { lt: OBLD }); };
    if (long) { fore(); up(); obLimb(ctx, [[ex, ey, 4.7 * s], [ex + uf[0] * fl * 0.45, ey + uf[1] * fl * 0.45, 4.1 * s], [wx - uf[0] * 3.2 * s, wy - uf[1] * 3.2 * s, 3.5 * s]], dim); const cu = [[wx - uf[0] * 3.6 * s, wy - uf[1] * 3.6 * s, 3.7 * s], [wx - uf[0] * 1.4 * s, wy - uf[1] * 1.4 * s, 3.7 * s]]; if (S.cuff !== false) obLimb(ctx, cu, ['#c8c6c2', '#e8e6e2', '#6c6a74'], { ink: 2.4, n: 3 }); }
    else { up(); fore(); obLimb(ctx, [[ex - uf[0] * 1.2 * s, ey - uf[1] * 1.2 * s, 5.0 * s], [ex + uf[0] * 4.6 * s, ey + uf[1] * 4.6 * s, 4.9 * s]], dim, { ink: 2.6, n: 4, folds: g => { g.strokeStyle = col(c[2], 0.8); g.lineWidth = 2.4; g.beginPath(); const nx = -uf[1], ny = uf[0]; for (const d of [1.2, 3.0]) { g.moveTo(ex + uf[0] * d * s + nx * 6 * s, ey + uf[1] * d * s + ny * 6 * s); g.quadraticCurveTo(ex + uf[0] * (d + 1.4) * s, ey + uf[1] * (d + 1.4) * s, ex + uf[0] * d * s - nx * 6 * s, ey + uf[1] * d * s - ny * 6 * s); } g.stroke(); } }); }
    return G;
}
function obLeg(ctx, S, sp, i) {
    const s = S.s, f = S.feet[i], cl = S.cloth, c = i ? [cm(cl.trou[0], cl.trou[2], 0.45), cm(cl.trou[1], cl.trou[2], 0.45), cl.trou[2]] : cl.trou, H = obOn(sp, s, 0.02, i ? 2.0 : -1.0), k = obIK(H, [f.x, f.y], 43 * s, 41 * s, [S.dir, -0.15]), [ex, ey] = k.E, [ax, ay] = k.B;
    obBoot(ctx, ax, ay, S.dir, s, cl.boot, f.pit || 0);
    obLimb(ctx, [[H[0], H[1], 8.6 * s], [lerp(H[0], ex, 0.5), lerp(H[1], ey, 0.5), 7.0 * s], [ex, ey, 5.4 * s], [lerp(ex, ax, 0.35), lerp(ey, ay, 0.35), 5.0 * s], [lerp(ex, ax, 0.94), lerp(ey, ay, 0.94), 3.9 * s]], c, { folds: g => { g.strokeStyle = col(INK, 0.38); g.lineWidth = 2.4; g.beginPath(); for (const [d, q] of [[-4, 6], [1, -5], [5, 4]]) { g.moveTo(ex - S.dir * 6 * s, ey + d * s); g.quadraticCurveTo(ex, ey + (d + 1.6) * s, ex + S.dir * q * s, ey + (d - 0.4) * s); } g.stroke(); } });
    return k;
}
function obSkirt(ctx, S, sp, c, apron) {
    const s = S.s, K = S.skirt, w = sp(0.16), lag = K.lag || 0, top = [obOn(sp, s, 0.18, 8.4), obOn(sp, s, 0.16, -9.4)], back = [obOn(sp, s, -0.05, -16), [S.hip[0] - S.dir * (K.w * 0.52) * s + lag, K.y]], front = [obOn(sp, s, -0.05, 12), [S.hip[0] + S.dir * (K.w * 0.44) * s + lag * 0.6, K.y - 2 * s]];
    const path = () => { ctx.beginPath(); ctx.moveTo(...top[0]); ctx.quadraticCurveTo(...front[0], ...front[1]); ctx.quadraticCurveTo(S.hip[0] + lag, K.y + 3 * s, ...back[1]); ctx.quadraticCurveTo(...back[0], ...top[1]); ctx.closePath(); };
    path(); ctx.fillStyle = lg(ctx, S.hip[0] - 20 * s, 0, S.hip[0] + 20 * s, 0, [[0, c[1]], [0.4, c[0]], [1, c[2]]]); ctx.fill(); ctx.save(); path(); ctx.clip();
    for (let i = 0; i < 6; i++) { const u = (i + 0.3) / 6, x0 = lerp(top[1][0], top[0][0], u), x1 = lerp(back[1][0], front[1][0], u) + 3 * s * Math.sin(i * 2.3); ctx.strokeStyle = col(c[2], 0.7); ctx.lineWidth = 2.2 * s * (0.6 + 0.4 * (i % 2)); ctx.beginPath(); ctx.moveTo(x0, w.p[1]); ctx.quadraticCurveTo(lerp(x0, x1, 0.4) + 2 * s, lerp(w.p[1], K.y, 0.6), x1, K.y + 3 * s); ctx.stroke(); }
    ctx.restore(); path(); ink(ctx, 3.4);
    if (apron) { const A = () => { ctx.beginPath(); ctx.moveTo(...obOn(sp, s, 0.18, 8.8)); ctx.quadraticCurveTo(...obOn(sp, s, -0.1, 14), S.hip[0] + S.dir * (K.w * 0.42) * s + lag * 0.6, K.y - 14 * s); ctx.lineTo(S.hip[0] + S.dir * 2 * s + lag * 0.8, K.y - 12 * s); ctx.quadraticCurveTo(...obOn(sp, s, -0.1, 0), ...obOn(sp, s, 0.16, -2)); ctx.closePath(); }; A(); ctx.fillStyle = apron[0]; ctx.fill(); ctx.save(); A(); ctx.clip(); ctx.strokeStyle = col(apron[2], 0.6); ctx.lineWidth = 1.4 * s; for (const d of [2, 6, 10]) { ctx.beginPath(); ctx.moveTo(...obOn(sp, s, 0.1, d)); ctx.lineTo(S.hip[0] + S.dir * (d + 3) * s + lag, K.y); ctx.stroke(); } ctx.restore(); A(); ink(ctx, 2.8); }
}
// the head: pivot on the neck; returns where it went (for sweat and hats)
function obHeadGeo(S, sp) {
    const s = S.s, H = S.head, nb = obOn(sp, s, 0.985, 0.6), na = sp(1).a * 0.55 + (H.neck || 0), nt = [nb[0] + S.dir * Math.sin(na) * 5.8 * s, nb[1] - Math.cos(na) * 5.8 * s], hsz = 23.2 * s / 440 * (H.k || 1);
    const face = Object.assign({}, H.face, { yaw: S.dir * (H.yaw ?? 0.60), roll: S.dir * na * 0.45 + (H.roll || 0), pitch: H.pitch || 0 });
    return { x: nt[0] + S.dir * 1.2 * s, y: nt[1] - 170 * hsz + 1.0 * s, hsz, face, nb, nt, na };
}
// a point of the face on screen (for sweat, spectacles, hats); (x, y) in head units
function obHP(h, x, y, z) { const C = gzCam(h.face), q = gzP(C, x, y, z ?? gzZ(x, y)), c = Math.cos(h.face.roll || 0), sn = Math.sin(h.face.roll || 0); return [h.x + (q[0] * c - (q[1] - 170) * sn) * h.hsz, h.y + (170 + q[0] * sn + (q[1] - 170) * c) * h.hsz]; }
// sweat: a bead that gathers at the temple and runs, another on the upper lip
function obSweat(ctx, h, t, a, seed = 1) {
    if (a <= 0.01) return; const k = h.hsz; for (let i = 0; i < 3; i++) { const u = ((t * (0.55 + 0.17 * i) + seed * 0.37 + i * 0.41) % 1), sx = [-104, 96, -58][i], y0 = [-118, -96, -140][i], p = obHP(h, sx * (1 - 0.06 * u), y0 + 130 * u * u), r = (6.2 - i) * k * smooth(u * 5) * (1 - smooth((u - 0.85) / 0.15)); if (r < 0.6) continue;
        ctx.fillStyle = `rgba(150,180,215,${0.30 * a})`; ellipse(ctx, p[0], p[1], r * 0.8, r * 1.15); ctx.fill(); ctx.fillStyle = `rgba(255,255,255,${0.90 * a})`; ellipse(ctx, p[0] - r * 0.25, p[1] - r * 0.3, r * 0.28, r * 0.34); ctx.fill(); line(ctx, [[p[0], p[1] - r * 2.6], [p[0], p[1] - r]], r * 0.45, `rgba(255,255,255,${0.22 * a})`); }
}
function obSide(ctx, t, S) {
    const sp = obSpineF(S), s = S.s, cl = S.cloth, P = S.prof || OBPROF.man, Lt = S.Lt || OBLT, hg = obHeadGeo(S, sp);
    const AF = S.armF && obArmGeo(S, sp, false, S.armF), AN = S.armN && obArmGeo(S, sp, true, S.armN), out = { sp, head: hg, AN, AF };
    if (S.behind) S.behind(ctx, sp, out);
    if (AF && !S.farFront) out.GF = obArm(ctx, S, AF, t);
    if (S.feet) { obLeg(ctx, S, sp, 1); }
    dsHead(ctx, S.head.id, hg.x, hg.y, hg.hsz, hg.face, Lt, t, { only: 'back' });
    if (S.tails) S.tails(ctx, sp, out);
    if (S.feet) obLeg(ctx, S, sp, 0);
    const paint = obTrunk(ctx, S, sp, cl, P); void paint;
    if (S.skirt) obSkirt(ctx, S, sp, cl.coat || cl.shirt, cl.apron);
    if (S.mid) S.mid(ctx, sp, out);
    // neck, then the head over it
    const sk = S.skin; obLimb(ctx, [[hg.nb[0], hg.nb[1] + 1.5 * s, 5.0 * s], [lerp(hg.nb[0], hg.nt[0], 0.6), lerp(hg.nb[1], hg.nt[1], 0.6), 4.3 * s], [hg.nt[0], hg.nt[1] - 1 * s, 4.4 * s]], [cm(sk.base, sk.dark, 0.18), sk.light, sk.dark], { ink: 2.4 });
    if (S.collar) S.collar(ctx, sp, out);
    if (AF && S.farFront) out.GF = obArm(ctx, S, AF, t);
    dsHead(ctx, S.head.id, hg.x, hg.y, hg.hsz, hg.face, Lt, t, { back: false });
    obSweat(ctx, hg, t, S.sweat || 0, S.seed || 1);
    if (S.hat) S.hat(ctx, hg);
    if (AN) out.GN = obArm(ctx, S, AN, t);
    return out;
}
// an open collar: two soft points falling away from a bare throat
function obOpenCollar(ctx, S, sp, c) { const s = S.s; for (const [a, b, d, k] of [[[0.99, -2], [0.88, 3], [0.98, 7.6], 0.0], [[0.99, 3], [0.86, 9.4], [0.95, 10.6], 0.35]]) { ctx.beginPath(); ctx.moveTo(...obOn(sp, s, a[0], a[1])); ctx.lineTo(...obOn(sp, s, b[0], b[1])); ctx.quadraticCurveTo(...obOn(sp, s, 0.9, d[1]), ...obOn(sp, s, d[0], d[1])); ctx.closePath(); ctx.fillStyle = k ? cm(c[0], c[2], k) : c[1]; ctx.fill(); ink(ctx, 2.6); } }
function obKerchief(ctx, S, sp, c, sw = 0) { const s = S.s; obLimb(ctx, [[...obOn(sp, s, 0.99, -4), 2.3 * s], [...obOn(sp, s, 0.945, 2), 2.4 * s], [...obOn(sp, s, 0.93, 5.6), 2.0 * s]], c, { ink: 2.4 });
    const k = obOn(sp, s, 0.93, 6.4); for (const [dx, l] of [[1.5, 12], [-1.5, 9]]) { ctx.beginPath(); ctx.moveTo(k[0] - 1.6 * s, k[1]); ctx.quadraticCurveTo(k[0] + (S.dir * dx - 2) * s, k[1] + l * 0.5 * s, k[0] + S.dir * dx * 2 * s + sw, k[1] + l * s); ctx.quadraticCurveTo(k[0] + S.dir * dx * s + 2 * s, k[1] + l * 0.4 * s, k[0] + 1.6 * s, k[1]); ctx.closePath(); ctx.fillStyle = dx > 0 ? c[0] : cm(c[0], c[2], 0.4); ctx.fill(); ink(ctx, 2.2); } }

const obPh = t => { const b = (t - PCD) / JB; return { n: Math.floor(b), u: b - Math.floor(b) }; };
function obShadow(ctx, x, y, rx, ry, a) { if (a <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(rx, ry); ctx.fillStyle = rg(ctx, 0, 0, 0.1, 1, [[0, `rgba(12,10,20,${a})`], [0.6, `rgba(12,10,20,${a * 0.6})`], [1, 'rgba(12,10,20,0)']]); ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore(); }
function obMotes(ctx, t, n, x, y, w, h, a, seed = 1) { const r = rngFrom(seed * 131); for (let i = 0; i < n; i++) { const X = x + ((r() * w + t * (8 + 26 * r())) % w), Y = y + ((r() * h + t * (6 + 14 * r()) + 14 * Math.sin(t * (0.6 + r()) + i)) % h), k = 1 + 2.6 * r(); ctx.fillStyle = `rgba(226,236,255,${a * (0.3 + 0.7 * r())})`; ellipse(ctx, X, Y, k, k); ctx.fill(); } }

// ================================================================ O1 · the weaving shed (bt52-55)
let OBSHED = null, OBNEAR1 = null;
function obWindow(x, X, Y, w, h, arch) {
    const g = lg(x, 0, Y, 0, Y + h, [[0, '#e6eef6'], [0.6, '#b4c4d6'], [1, '#8496ac']]); x.beginPath(); if (arch) { x.moveTo(X, Y + h); x.lineTo(X, Y + w / 2); x.arc(X + w / 2, Y + w / 2, w / 2, Math.PI, TAU); x.lineTo(X + w, Y + h); x.closePath(); } else x.rect(X, Y, w, h);
    x.fillStyle = g; x.fill(); x.save(); x.clip(); x.fillStyle = 'rgba(60,70,92,0.35)'; for (let i = 0; i < 4; i++) { x.fillRect(X + hash(i + X) * w, Y + h * 0.5 + 30 * hash(i), 18, h); } x.strokeStyle = '#1c1a22'; x.lineWidth = 7; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(X + w * i / 4, Y); x.lineTo(X + w * i / 4, Y + h); x.stroke(); } for (let yy = Y + 70; yy < Y + h; yy += 78) { x.beginPath(); x.moveTo(X, yy); x.lineTo(X + w, yy); x.stroke(); } x.restore(); x.lineWidth = 12; x.strokeStyle = '#2a2026'; x.stroke();
}
// a loom seen from its end, small and far: the frame only (the moving parts are drawn live)
function obFarLoom(x, X, Y, k, c) { x.save(); x.translate(X, Y); x.scale(k, k); x.strokeStyle = c[0]; x.lineCap = 'round'; x.lineWidth = 26; x.beginPath(); x.moveTo(-190, 0); x.lineTo(-150, -230); x.lineTo(150, -230); x.lineTo(196, 0); x.moveTo(-150, -230); x.lineTo(-150, -360); x.moveTo(110, -230); x.lineTo(110, -360); x.stroke(); x.fillStyle = c[0]; x.fillRect(-180, -374, 340, 26); x.fillStyle = c[1]; x.fillRect(-176, -250, 356, 34); x.beginPath(); x.arc(-140, -150, 64, 0, TAU); x.fill(); x.lineWidth = 5; x.strokeStyle = c[1]; for (let i = -130; i <= 90; i += 20) { x.beginPath(); x.moveTo(i, -348); x.lineTo(i + 6, -250); x.stroke(); } x.restore(); }
const OBFAR = [[640, 1150, 0.55, ['#32323e', '#565662']], [930, 1190, 0.62, ['#2c2c38', '#50505c']], [480, 1010, 0.34, ['#4a4c5c', '#6a6c7c']], [770, 1020, 0.36, ['#484a5a', '#686a7a']], [1000, 1015, 0.33, ['#4e5062', '#6e7082']], [250, 1000, 0.31, ['#505264', '#707284']]];
function obShedPaint() {
    const c = mkCanvas(1080, 1920), x = c.getContext('2d');
    x.fillStyle = lg(x, 0, 0, 0, 1300, [[0, '#2a2a36'], [0.35, '#6a6e7c'], [1, '#3c3a44']]); x.fillRect(0, 0, 1080, 1920);
    mtBrick(x, 0, 330, 1080, 760, 1.5, { seed: 8, kind: 'soot' }); x.fillStyle = 'rgba(150,160,180,0.36)'; x.fillRect(0, 330, 1080, 760);
    for (let i = 0; i < 4; i++) obWindow(x, 36 + i * 278, 430, 176, 470, true);
    // the saw-tooth roof with its north lights
    for (let i = -1; i < 4; i++) { const X = i * 340 + 60; poly(x, [[X, 300], [X + 110, 20], [X + 130, 20], [X + 340, 300]]); x.fillStyle = '#15141c'; x.fill(); poly(x, [[X + 14, 284], [X + 112, 40], [X + 112, 284]]); x.fillStyle = lg(x, 0, 40, 0, 290, [[0, '#eef4fa'], [1, '#97aac2']]); x.fill(); ink(x, 6); x.strokeStyle = '#1c1a22'; x.lineWidth = 5; for (let k = 1; k < 4; k++) { x.beginPath(); x.moveTo(X + 14 + k * 28, 284 - k * 66); x.lineTo(X + 112, 284 - k * 66); x.stroke(); } }
    for (const [X, w] of [[-10, 0], [560, 0]]) void X;
    x.fillStyle = '#17161e'; x.fillRect(0, 292, 1080, 46); for (let i = 0; i < 28; i++) { x.fillStyle = '#33323e'; ellipse(x, 20 + i * 40, 315, 5, 5); x.fill(); }
    // floor: greasy boards
    x.fillStyle = lg(x, 0, 1080, 0, 1920, [[0, '#4a3e3c'], [1, '#191316']]); x.fillRect(0, 1080, 1080, 840); x.strokeStyle = 'rgba(12,8,10,0.6)'; x.lineWidth = 3; for (let i = -12; i <= 12; i++) { x.beginPath(); x.moveTo(540 + i * 46, 1080); x.lineTo(540 + i * 190, 1920); x.stroke(); }
    const r = rngFrom(91); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(226,220,206,${0.10 + 0.2 * r()})`; x.save(); x.translate(r() * 1080, 1100 + r() * 700); x.rotate(r() * 3); x.fillRect(0, 0, 3 + r() * 14, 1.6); x.restore(); }
    // light from the roof falls in slanting bands
    x.save(); x.globalCompositeOperation = 'screen'; for (const [X, w, a] of [[80, 150, 0.17], [420, 110, 0.13], [760, 170, 0.11]]) { poly(x, [[X, 280], [X + w, 280], [X + w + 340, 1560], [X + 250, 1560]]); x.fillStyle = lg(x, X, 280, X + 300, 1500, [[0, `rgba(190,210,240,${a})`], [1, 'rgba(190,210,240,0)']]); x.fill(); } x.restore();
    for (const L of OBFAR) obFarLoom(x, ...L);
    // iron columns
    for (const [X, w] of [[868, 46], [330, 24]]) { x.fillStyle = lg(x, X, 0, X + w, 0, [[0, '#8a8e9a'], [0.3, '#4a4c58'], [1, '#14141c']]); x.fillRect(X, 320, w, 960); x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(X, 320, w, 960); for (const y of [340, 372, 1250]) { x.fillRect(X - 9, y, w + 18, 18); x.strokeRect(X - 9, y, w + 18, 18); } }
    x.fillStyle = 'rgba(60,66,90,0.22)'; x.fillRect(0, 330, 1080, 800);
    return c;
}
function obBeltsAndShaft(ctx, t) {
    ctx.save(); line(ctx, [[-20, 362], [1100, 352]], 20, '#15141a'); line(ctx, [[-20, 357], [1100, 347]], 6, '#7e8290');
    for (const [X, r, v, x2, y2] of [[96, 62, 1, 96, 1500], [520, 40, 1.4, 500, 940], [780, 46, 1.2, 790, 940], [1010, 36, 1.3, 1030, 960]]) {
        const a = t * 7 * v; for (const d of [-1, 1]) { const x0 = X + d * r * 0.92, x1 = x2 + d * r * 0.8; line(ctx, [[x0, 356], [x1 + 4 * Math.sin(t * 9 + X + d), y2]], 13, '#241610'); line(ctx, [[x0, 356], [x1 + 4 * Math.sin(t * 9 + X + d), y2]], 7, '#6e4a30'); ctx.setLineDash([4, 40]); ctx.lineDashOffset = d * t * 620; line(ctx, [[x0, 356], [x1, y2]], 5, 'rgba(230,200,160,0.5)'); ctx.setLineDash([]); }
        ctx.beginPath(); ctx.arc(X, 356, r, 0, TAU); ctx.strokeStyle = INK; ctx.lineWidth = 17; ctx.stroke(); ctx.strokeStyle = '#585a68'; ctx.lineWidth = 11; ctx.stroke(); for (let i = 0; i < 6; i++) line(ctx, [[X, 356], [X + Math.cos(a + i * TAU / 6) * r, 356 + Math.sin(a + i * TAU / 6) * r]], 7, '#3c3e4a'); ctx.fillStyle = '#8c90a0'; ellipse(ctx, X, 356, 11, 11); ctx.fill(); ink(ctx, 3);
    }
    ctx.restore();
}
function obFarMoving(ctx, t) {
    const ph = obPh(t); OBFAR.forEach(([X, Y, k, c], i) => { const up = ((ph.n + i) % 2 ? 1 : -1), e = smooth(ph.u * 3), h = lerp(-up, up, e) * 26, bat = Math.pow(Math.max(0, Math.cos(TAU * ph.u)), 4) * 50; ctx.save(); ctx.translate(X, Y); ctx.scale(k, k); ctx.fillStyle = c[1]; ctx.fillRect(-120, -340 + h, 200, 14); ctx.fillRect(-120, -300 - h, 200, 14); ctx.strokeStyle = c[0]; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(20, -20); ctx.lineTo(20 + bat, -268); ctx.stroke(); ctx.restore(); });
}
// the weaver's own loom, seen from its end. His side of it is to the right.
function obLoom(ctx, t, part) {
    const ph = obPh(t), up = ph.n % 2 ? 1 : -1, open = lerp(-up, up, smooth(ph.u * 2.6)), bat = Math.pow(Math.max(0, Math.cos(TAU * ph.u)), 5), jolt = 3 * Math.exp(-ph.u * 9);
    const wood = ['#6a4830', '#a47a50', '#281810'], iron = ['#343644', '#6c7084', '#101018'];
    const bar = (a, b, r, c) => obLimb(ctx, [[a[0], a[1], r], [b[0], b[1], r]], c, { n: 8 });
    ctx.save(); ctx.translate(0, jolt);
    if (part === 'back') {
        bar([96, 1010], [96, 1990], 24, iron); bar([60, 1012], [420, 1004], 17, iron);
        // the warp beam and its yarn
        ctx.fillStyle = INK; ellipse(ctx, 74, 1262, 118, 118); ctx.fill(); ctx.fillStyle = rg(ctx, 40, 1226, 10, 150, [[0, '#ece4d0'], [0.6, '#b4aa94'], [1, '#5a5448']]); ellipse(ctx, 74, 1262, 112, 112); ctx.fill(); ctx.strokeStyle = 'rgba(70,60,48,0.5)'; ctx.lineWidth = 2; for (let r = 30; r < 110; r += 9) { ctx.beginPath(); ctx.arc(74, 1262, r, t * 0.4 + r, t * 0.4 + r + 5); ctx.stroke(); } ctx.fillStyle = iron[0]; ellipse(ctx, 74, 1262, 22, 22); ctx.fill(); ink(ctx, 3);
        // the batten swings from below and beats the weft up on every kick
        const rx = 286 + bat * 62; bar([250, 1640], [rx, 1150], 15, iron); ctx.fillStyle = INK; ctx.fillRect(rx - 17, 1066, 34, 168); ctx.fillStyle = lg(ctx, rx - 14, 0, rx + 14, 0, [[0, wood[1]], [1, wood[2]]]); ctx.fillRect(rx - 13, 1070, 26, 160); ctx.strokeStyle = 'rgba(200,205,220,0.75)'; ctx.lineWidth = 2; for (let y = 1104; y < 1200; y += 8) { ctx.beginPath(); ctx.moveTo(rx - 11, y); ctx.lineTo(rx + 11, y); ctx.stroke(); }
        // two healds, one up while the other goes down
        for (const [hx, sg] of [[170, 1], [224, -1]]) { const dy = open * sg * 56; ctx.strokeStyle = 'rgba(30,26,34,0.85)'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(hx - 12 + i * 5, 1048 + dy); ctx.lineTo(hx - 12 + i * 5, 1312 + dy); ctx.stroke(); } for (const y of [1048, 1312]) bar([hx - 22, y + dy], [hx + 22, y + dy], 9, wood); line(ctx, [[hx, 1004], [hx, 1040 + dy]], 4, '#20161a'); }
        // the warp: two sheets of pale thread that cross and recross
        for (let i = 0; i < 7; i++) { const d = i * 3.4 - 10; for (const [sg, a] of [[1, 0.85], [-1, 0.6]]) { const y1 = 1196 + open * sg * 62 + d, y2 = 1196 - open * sg * 62 + d; ctx.strokeStyle = `rgba(232,228,214,${a * (0.5 + 0.5 * ((i % 3) / 2))})`; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(150, 1160 + d * 2); ctx.lineTo(sg > 0 ? 170 : 224, sg > 0 ? y1 : y2); ctx.lineTo(rx + 6, 1188 + d * 0.5); ctx.stroke(); } }
        // the shuttle flies through the open shed, toward us
        if (ph.u > 0.30 && ph.u < 0.72) { const q = (ph.u - 0.30) / 0.42, sx = lerp(236, 268, q), sy = lerp(1150, 1206, q), k = lerp(0.55, 1.25, q); ctx.save(); ctx.translate(sx, sy); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(-34, 0); ctx.quadraticCurveTo(-6, -15, 34, 0); ctx.quadraticCurveTo(-6, 13, -34, 0); ctx.closePath(); ctx.fillStyle = '#9a6a3a'; ctx.fill(); ink(ctx, 3); line(ctx, [[-12, -2], [12, -2]], 5, '#e4dcc6'); ctx.restore(); }
        // the cloth he has woven, running over the breast beam
        const cloth = () => { ctx.beginPath(); ctx.moveTo(rx + 8, 1184); ctx.lineTo(424, 1166); ctx.quadraticCurveTo(478, 1176, 470, 1222); ctx.lineTo(452, 1420); ctx.lineTo(432, 1420); ctx.lineTo(444, 1232); ctx.quadraticCurveTo(440, 1198, 418, 1190); ctx.lineTo(rx + 8, 1196); ctx.closePath(); }; cloth(); ctx.fillStyle = lg(ctx, 300, 0, 470, 0, [[0, '#cfc8b4'], [0.7, '#e8e2d0'], [1, '#8c8674']]); ctx.fill(); ink(ctx, 2.6);
    } else {
        // the near side frame: cast iron, the breast beam, the drive pulley
        bar([392, 1232], [416, 1990], 26, iron); bar([250, 1640], [-24, 1990], 20, iron); bar([60, 1486], [404, 1450], 17, iron);
        const bx = 428, by = 1208; ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(360, 1186, 122, 48, 22); ctx.fill(); ctx.fillStyle = lg(ctx, 0, 1188, 0, 1232, [[0, wood[1]], [0.45, wood[0]], [1, wood[2]]]); ctx.beginPath(); ctx.roundRect(364, 1190, 114, 40, 18); ctx.fill(); line(ctx, [[378, 1198], [462, 1198]], 4, 'rgba(255,222,180,0.5)'); ellipse(ctx, bx + 36, by + 2, 13, 17); ctx.fillStyle = wood[2]; ctx.fill(); ink(ctx, 2.4);
        const a = t * 9; ctx.beginPath(); ctx.arc(96, 1500, 74, 0, TAU); ctx.strokeStyle = INK; ctx.lineWidth = 22; ctx.stroke(); ctx.strokeStyle = iron[0]; ctx.lineWidth = 15; ctx.stroke(); for (let i = 0; i < 5; i++) line(ctx, [[96, 1500], [96 + Math.cos(a + i * TAU / 5) * 72, 1500 + Math.sin(a + i * TAU / 5) * 72]], 10, iron[1]); ctx.fillStyle = iron[1]; ellipse(ctx, 96, 1500, 16, 16); ctx.fill(); ink(ctx, 3);
        ctx.fillStyle = INK; ellipse(ctx, 404, 1450, 30, 30); ctx.fill(); ctx.fillStyle = iron[1]; ellipse(ctx, 404, 1450, 22, 22); ctx.fill(); for (let i = 0; i < 12; i++) line(ctx, [[404 + Math.cos(t * 2 + i * TAU / 12) * 20, 1450 + Math.sin(t * 2 + i * TAU / 12) * 20], [404 + Math.cos(t * 2 + i * TAU / 12) * 34, 1450 + Math.sin(t * 2 + i * TAU / 12) * 34]], 7, iron[0]);
    }
    ctx.restore();
}
let OBQ1 = null;
function obQ1() {
    if (OBQ1) return OBQ1;
    const b = obT(['a0', 'bend', 'drop', 'back', 'shUp', 'nod', 'yaw', 'neck'], [
        [-4, 0.12, 0.12, 0, 0, 0, 0.10, 0.60, 0.04], [6, 0.17, 0.17, 6, -4, 0, 0.14, 0.60, 0.08], [11, 0.12, 0.10, 0, 0, 0, 0.08, 0.60, 0.04], [16, 0.03, 0.02, -8, 4, 8, -0.02, 0.62, -0.05], [22, 0.06, 0.08, -4, 4, 12, 0.02, 0.62, -0.02], [27, 0.14, 0.20, 4, 8, 16, 0.14, 0.58, 0.08],
        [36, 0.30, 0.52, 28, 24, 30, 0.30, 0.52, 0.18], [44, 0.42, 0.76, 52, 40, 40, 0.40, 0.46, 0.24], [53, 0.46, 0.84, 62, 46, 42, 0.44, 0.45, 0.28], [62, 0.36, 0.62, 40, 34, 26, 0.20, 0.55, 0.10], [68, 0.32, 0.56, 34, 30, 22, 0.12, 0.60, 0.04], [74, 0.36, 0.64, 42, 34, 30, 0.26, 0.54, 0.16], [80, 0.40, 0.72, 48, 38, 34, 0.32, 0.50, 0.20]]);
    const eyes = obT(['lx', 'ly'], [[0, -0.45, 0.35], [9, -0.55, 0.25], [13, -0.35, 0.05], [18, -0.10, 0.05], [24, -0.05, 0.10], [28, -0.30, 0.65], [44, -0.2, 0.6], [60, -0.35, 0.35], [68, -0.40, -0.05], [75, -0.30, 0.10], [80, -0.2, 0.3]]);
    const face = mrFaces([
        [0, { press: 0.2, lidU: 0.95, browPinch: 0.2, browIn: -0.05 }], [11, { press: 0.2, lidU: 0.95, browPinch: 0.2 }], [17, { open: 0.14, press: 0, lidU: 1.20, browIn: 0.55, browPinch: 0.35, pupil: 0.75 }], [23, { open: 0.05, press: 0.3, lidU: 1.10, browIn: 0.6, browPinch: 0.55, pupil: 0.7 }],
        [33, { press: 0.75, lidU: 0.85, lidL: 0.35, browIn: 0.3, browPinch: 0.85, nose: 0.35, sad: 0.25, sweat: 0.4 }], [45, { open: 0.20, upper: 0.6, nose: 0.85, lidU: 0.30, lidL: 0.75, browIn: 0.2, browPinch: 1.1, sad: 0.4, wide: 0.3, sweat: 0.65 }], [55, { open: 0.16, upper: 0.4, nose: 0.6, lidU: 0.45, lidL: 0.6, browPinch: 1.0, browIn: 0.35, sad: 0.4, sweat: 0.75 }],
        [66, { press: 0.9, lidU: 1.02, lidL: 0.25, browIn: 0.55, browPinch: 0.65, sad: 0.2, sweat: 0.85 }], [72, { press: 0.8, lidU: 0.75, lidL: 0.4, browPinch: 0.85, nose: 0.3, sweat: 0.9 }], [80, { open: 0.10, lidU: 0.65, lidL: 0.45, browPinch: 0.9, browIn: 0.5, sad: 0.35, sweat: 0.95 }]]);
    return OBQ1 = { b, eyes, face };
}
function obShotO1(ctx, t) {
    const f = (t - bt(52)) * 60, Q = obQ1(), v = mrAll(Q.b, f), e = mrAll(Q.eyes, f), face = mrAll(Q.face, f), ph = obPh(t), s = 9.0;
    if (!OBSHED) OBSHED = obShedPaint();
    const push = smooth(span(f, 0, 80)), z = 1.015 + 0.035 * push;
    ctx.save(); ctx.translate(520, 900); ctx.scale(z, z); ctx.translate(-520, -900);
    ctx.drawImage(OBSHED, 0, 0); obBeltsAndShaft(ctx, t); obFarMoving(ctx, t);
    // another hand down the shed goes on working, then looks up from her loom
    { const look = smooth(span(f, 48, 62)); ctx.save(); ctx.globalAlpha = 0.93; obSide(ctx, t, { s: 2.6, dir: -1, hip: [960, 1000 + 4 * Math.sin(t * 7)], a0: 0.22 - 0.2 * look, bend: 0.15 - 0.1 * look, len: 48, prof: OBPROF.wom, K: 'f', sleeve: 'long', skin: SKD.obwom, cuff: false, skirt: { y: 1185, w: 40 }, cloth: { shirt: ['#4a4a5e', '#74748a', '#1c1c28'], apron: ['#a9a498', '#c8c4b8', '#5c584e'] },
        armN: (sp) => ({ W: [890 + 16 * Math.sin(t * 9) * (1 - look), 955 + 40 * look], a: 3.0, roll: 0.3, pose: 'soft' }), armF: () => ({ W: [884, 975 - 10 * Math.sin(t * 9) * (1 - look)], a: 3.1, roll: 0.2, pose: 'soft' }),
        head: { id: 'obwom', face: { browIn: 0.6 * look, lidU: 0.95 + 0.25 * look, open: 0.12 * look, lookX: -0.6 * look }, yaw: 0.6 - 0.25 * look, neck: 0.1 - 0.15 * look } }); ctx.restore(); }
    ctx.save(); ctx.translate(0, -50);        // the loom and the man sit high: his hands stay clear of the captions
    obLoom(ctx, t, 'back');
    const breath = f < 16 ? 2.4 : f < 30 ? 0.4 : 4.2, br = Math.sin(t * breath * 2.6), trem = smooth(span(f, 28, 44));
    const hip = [704 + v.back, 1336 + v.drop + 2 * br], work = 1 - smooth(span(f, 13, 26)), jit = k => trem * (2.4 * Math.sin(t * 41 + k) + 1.4 * Math.sin(t * 67 + k * 2));
    const S = { s, dir: -1, hip, a0: v.a0, bend: v.bend, len: 51, shUp: v.shUp + 2 * br, hunch: 2.6 * smooth(span(f, 30, 50)), sleeve: 'roll', skin: SKD.obwv, sweat: face.sweat, seed: 3,
        cloth: { shirt: ['#b9b4a8', '#e4e0d4', '#5e5c66'], vest: ['#4c3c34', '#7a6250', '#1e1614'], trou: ['#3a3a44', '#5c5c6a', '#141418'], boot: ['#2c201c', '#62483a', '#0e0908'] },
        feet: [{ x: 664, y: 2040 }, { x: 772, y: 2028 }],
        // the near hand: tending the cloth, then flat on his belly, then the fingers dig in
        armN: (sp) => { const k = smoother(span(f, 14, 26)), dig = smooth(span(f, 30, 46)); const W0 = [404 + 30 * Math.cos(TAU * ph.u) * (ph.n % 2 ? 1 : 0.6), 1052 + 16 * Math.sin(TAU * ph.u)], B = obOn(sp, s, 0.34, 2.0); const W = [lerp(W0[0], B[0], k) + jit(1) * 0.6, lerp(W0[1], B[1], k) - 18 * Math.sin(Math.PI * k) + jit(2) * 0.6]; // the elbow always goes back and down, and the hand carries on from the forearm: no folded wrist, no elbow flip
            const fs = lerp(1, 0.70, k), dx = W[0] - sp.sh[0], dy = W[1] - sp.sh[1], l = Math.hypot(dx, dy) || 1, pref = [dy / l, -dx / l], E = obIK(sp.sh, W, 29.5 * s * fs, 26 * s * fs, pref).E, af = Math.atan2(W[1] - E[1], W[0] - E[0]);
            return { W, a: mrAng(mrAng(3.02, af - 0.50, 0.8), af - 0.34, k), roll: lerp(0.35, 0.10, k), pitch: lerp(0.15, 0.25, k), pose: KH.mix(KH.mix(MRP.soft, MRP.open, k * 0.6), MRP.grip2, dig), pref, fs }; },
        // the far hand stays on the breast beam and takes his weight
        armF: (sp) => ({ W: [482 + jit(5) * 0.4, 1168 + jit(6) * 0.4], a: 2.72, roll: 0.15, pitch: 0.2, pose: KH.mix(MRP.hold, MRP.grip, smooth(span(f, 16, 30))), pref: [0.8, 0.55] }),
        head: { id: 'obwv', face: Object.assign({}, face, { lookX: e.lx, lookY: e.ly, blink: mrBlinkAt(f, [8, 62]), breath: br }), yaw: v.yaw, pitch: v.nod, neck: v.neck, roll: 0.02 * Math.sin(t * 3) + jit(3) * 0.002 },
        mid: (c, sp) => obKerchief(c, S, sp, ['#7a3a34', '#a86256', '#341412'], 6 * Math.sin(t * 5)) };
    obLoom(ctx, t, 'front');
    obSide(ctx, t, S);
    ctx.restore();
    obMotes(ctx, t, 90, 0, 300, 1080, 1100, 0.34, 3); ctx.restore();
    // near the lens: the next loom, dark and soft
    if (!OBNEAR1) { const c = mkCanvas(560, 900), x = c.getContext('2d'), y = mkCanvas(560, 900), g = y.getContext('2d'); g.fillStyle = '#121018'; g.beginPath(); g.roundRect(220, 320, 400, 90, 40); g.fill(); g.fillRect(400, 380, 90, 520); g.fillRect(230, 380, 46, 520); g.beginPath(); g.arc(470, 560, 150, 0, TAU); g.fill(); g.fillStyle = '#26222c'; g.beginPath(); g.arc(470, 560, 90, 0, TAU); g.fill(); g.strokeStyle = 'rgba(160,180,215,0.35)'; g.lineWidth = 9; g.beginPath(); g.moveTo(232, 326); g.lineTo(560, 326); g.stroke(); x.filter = 'blur(9px)'; x.drawImage(y, 0, 0); OBNEAR1 = c; }
    ctx.drawImage(OBNEAR1, 640, 1120 + 5 * Math.exp(-ph.u * 8));
    obCold(ctx, 0.28);
}

// ================================================================ O2 · the cup (bt55-57)
let OBDRESS = null;
const OBLEDGE = 1322;
function obPlate(x, X, Y, r, seed) {
    x.fillStyle = 'rgba(10,8,14,0.4)'; ellipse(x, X + 8, Y + 8, r, r); x.fill(); x.fillStyle = rg(x, X - r * 0.4, Y - r * 0.4, r * 0.1, r * 1.3, [[0, '#f4f4ee'], [0.7, '#cfd4d6'], [1, '#8a909c']]); ellipse(x, X, Y, r, r); x.fill(); ink(x, 3);
    x.strokeStyle = '#33528a'; x.lineWidth = r * 0.11; x.beginPath(); x.arc(X, Y, r * 0.84, 0, TAU); x.stroke(); x.lineWidth = r * 0.03; x.beginPath(); x.arc(X, Y, r * 0.60, 0, TAU); x.stroke();
    const q = rngFrom(seed); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; x.fillStyle = '#3c5c94'; ellipse(x, X + Math.cos(a) * r * 0.72, Y + Math.sin(a) * r * 0.72, r * 0.035, r * 0.06, a); x.fill(); }
    x.save(); x.beginPath(); x.arc(X, Y, r * 0.52, 0, TAU); x.clip(); x.strokeStyle = '#2c4a80'; x.lineWidth = r * 0.05; x.beginPath(); x.moveTo(X - r * 0.5, Y + r * 0.24); x.quadraticCurveTo(X, Y + r * 0.1, X + r * 0.5, Y + r * 0.3); x.stroke(); poly(x, [[X - r * 0.1, Y - r * 0.02], [X + r * 0.12, Y - r * 0.2], [X + r * 0.34, Y - r * 0.02]]); x.fillStyle = '#33528a'; x.fill(); x.fillRect(X - r * 0.04, Y - r * 0.02, r * 0.3, r * 0.18);
    for (let i = 0; i < 16; i++) { x.fillStyle = 'rgba(46,76,128,0.8)'; ellipse(x, X - r * 0.26 + q() * r * 0.2 - r * 0.1, Y - r * 0.18 + q() * r * 0.26 - r * 0.1, r * 0.06, r * 0.03, q() * 3); x.fill(); } x.restore();
}
function obDresserPaint() {
    const c = mkCanvas(1080, 1920), x = c.getContext('2d');
    x.fillStyle = lg(x, 0, 0, 1080, 0, [[0, '#3c3e4a'], [0.6, '#6c707c'], [1, '#9aa2ae']]); x.fillRect(0, 0, 1080, 1920);
    const r = rngFrom(17); for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '30,30,44' : '190,198,210'},${0.05 + 0.08 * r()})`; ellipse(x, r() * 1080, r() * 1500, 2 + r() * 22, 1 + r() * 8, r() * 3); x.fill(); }
    // the window on the right: a cold morning, chimneys in the fog
    x.save(); x.beginPath(); x.rect(840, 150, 300, 640); x.clip(); x.fillStyle = lg(x, 0, 150, 0, 790, [[0, '#f0f4f8'], [1, '#aab8c8']]); x.fillRect(840, 150, 300, 640); x.fillStyle = 'rgba(80,92,116,0.6)'; for (const [X, w, h] of [[880, 34, 330], [960, 24, 240], [1040, 40, 400]]) x.fillRect(X, 790 - h, w, h); x.fillRect(840, 640, 300, 150); x.restore(); x.strokeStyle = '#2a2024'; x.lineWidth = 22; x.strokeRect(840, 150, 300, 640); x.lineWidth = 10; for (const l of [[[960, 150], [960, 790]], [[840, 460], [1100, 460]]]) { x.beginPath(); x.moveTo(...l[0]); x.lineTo(...l[1]); x.stroke(); }
    x.fillStyle = '#4a2e1c'; x.fillRect(826, 790, 260, 30);
    // the dresser: a plate rack of dark wood
    pcPlank(x, 0, 120, 560, 1190, ['#3a2416', '#64442a', '#180c08'], 4, true); x.fillStyle = 'rgba(10,8,16,0.35)'; x.fillRect(24, 140, 512, 1150);
    for (const [y, k] of [[470, 0], [770, 1]]) { for (let i = 0; i < 3; i++) obPlate(x, 110 + i * 170, y - 98 - (k ? 6 : 0), k ? 82 : 96, 3 + i + k * 5); pcPlank(x, 0, y, 560, 34, ['#5a3a22', '#8c6440', '#241208'], 11 + k); x.fillStyle = 'rgba(8,6,12,0.45)'; x.fillRect(0, y + 34, 560, 22); }
    // cups on their hooks, a jug, a brown teapot
    for (let i = 0; i < 4; i++) { const X = 76 + i * 128, Y = 852; line(x, [[X, 806], [X, 828], [X + 12, 838]], 5, '#141016'); x.save(); x.translate(X, Y); x.rotate(0.06 * Math.sin(i * 3)); x.fillStyle = '#d8dcde'; x.beginPath(); x.moveTo(-34, -14); x.lineTo(34, -14); x.bezierCurveTo(32, 30, 18, 46, 0, 46); x.bezierCurveTo(-18, 46, -32, 30, -34, -14); x.fill(); ink(x, 3); x.fillStyle = '#3c5c94'; x.fillRect(-32, -6, 64, 9); for (let k = 0; k < 5; k++) { ellipse(x, -20 + k * 10, 18, 4, 7, 0.5); x.fill(); } x.restore(); }
    x.fillStyle = lg(x, 192, 0, 312, 0, [[0, '#8a5a3a'], [0.4, '#5a321e'], [1, '#22100a']]); ellipse(x, 252, 1010, 66, 52); x.fill(); ink(x, 3); x.fillStyle = '#4a2a18'; ellipse(x, 252, 962, 30, 10); x.fill(); ink(x, 2.6); line(x, [[312, 1000], [348, 966], [358, 958]], 14, '#4a2614'); x.strokeStyle = '#2a140c'; x.lineWidth = 11; x.beginPath(); x.arc(184, 1008, 30, 1.4, 4.9); x.stroke();
    pcPlank(x, 0, 1064, 560, 26, ['#5a3a22', '#8c6440', '#241208'], 19);
    x.fillStyle = 'rgba(30,34,60,0.20)'; x.fillRect(0, 0, 1080, 1920); return c;
}
// the dresser's ledge in front of her: the cup lands here
function obLedge(ctx) {
    ctx.beginPath(); ctx.moveTo(-10, OBLEDGE - 62); ctx.lineTo(516, OBLEDGE - 56); ctx.lineTo(534, OBLEDGE + 34); ctx.lineTo(-10, OBLEDGE + 44); ctx.closePath(); ctx.fillStyle = lg(ctx, 0, OBLEDGE - 62, 0, OBLEDGE + 40, [[0, '#5a3c26'], [1, '#a67a50']]); ctx.fill(); ink(ctx, 3.6);
    ctx.save(); ctx.clip(); const r = rngFrom(41); for (let i = 0; i < 60; i++) { const X = r() * 480, Y = OBLEDGE - 60 + r() * 100; line(ctx, [[X, Y], [X + 30 + r() * 90, Y + (r() - 0.5) * 3]], 1 + r() * 1.6, r() < 0.6 ? 'rgba(40,20,10,0.45)' : 'rgba(255,220,180,0.22)'); } ctx.restore();
    pcPlank(ctx, -10, OBLEDGE + 40, 540, 62, ['#4a2e1a', '#76502e', '#1e0e06'], 23); pcPlank(ctx, -10, OBLEDGE + 102, 516, 700, ['#2c1c12', '#4a3020', '#100804'], 25, true); ctx.fillStyle = '#b89048'; ellipse(ctx, 220, OBLEDGE + 190, 20, 20); ctx.fill(); ink(ctx, 3);
}
// a bone china cup with a blue band; (x, y) its middle; tea shows when the rim is toward us
function obCup(ctx, x, y, k, a, tea = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(k, k);
    ctx.strokeStyle = INK; ctx.lineWidth = 19; ctx.beginPath(); ctx.arc(62, -2, 27, -1.5, 1.75); ctx.stroke(); ctx.strokeStyle = '#d4d8da'; ctx.lineWidth = 12; ctx.stroke();
    const body = () => { ctx.beginPath(); ctx.moveTo(-70, -44); ctx.bezierCurveTo(-68, 18, -44, 52, -26, 56); ctx.lineTo(26, 56); ctx.bezierCurveTo(44, 52, 68, 18, 70, -44); ctx.closePath(); };
    body(); ctx.fillStyle = lg(ctx, -70, 0, 70, 0, [[0, '#8c94a4'], [0.35, '#dde1e2'], [0.7, '#f6f6f0'], [1, '#aab2be']]); ctx.fill(); ctx.save(); body(); ctx.clip(); ctx.fillStyle = '#33528a'; ctx.fillRect(-74, -34, 148, 13); ctx.fillRect(-74, 36, 148, 5); for (let i = -3; i <= 3; i++) { ellipse(ctx, i * 21, 2, 7, 13, i * 0.3); ctx.fill(); ellipse(ctx, i * 21 + 10, 14, 4, 4); ctx.fill(); } ctx.restore(); body(); ink(ctx, 3.4);
    ctx.beginPath(); ctx.ellipse(0, -44, 70, 17, 0, 0, TAU); ctx.fillStyle = '#e8eae6'; ctx.fill(); ink(ctx, 3);
    const hole = () => { ctx.beginPath(); ctx.ellipse(0, -43, 61, 12.5, 0, 0, TAU); }; hole(); ctx.fillStyle = '#b4bac4'; ctx.fill();
    // what is left in it lies level with the floor, not with the cup: it runs to the lowest point of the rim
    if (tea > 0) { const sn = Math.sin(a), cs = Math.cos(a), tilt = -a, left = 0.14 + 0.50 * smooth(span(tilt, 0.25, 1.1)) + 0.40 * smooth(span(tilt, 1.2, 2.3)), R = Math.hypot(61 * sn, 12.5 * cs), sy = -43 * cs - R + 2 * R * left, P = (u, v) => [sn * v + cs * u, cs * v - sn * u];
        ctx.save(); hole(); ctx.clip(); ctx.beginPath(); ctx.moveTo(...P(-260, sy)); ctx.lineTo(...P(260, sy)); ctx.lineTo(...P(260, sy + 260)); ctx.lineTo(...P(-260, sy + 260)); ctx.closePath(); ctx.fillStyle = '#7a4a24'; ctx.fill(); ctx.beginPath(); ctx.moveTo(...P(-200, sy + 2)); ctx.lineTo(...P(200, sy + 2)); ctx.strokeStyle = 'rgba(255,226,180,0.75)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
    hole(); ink(ctx, 2);
    ctx.fillStyle = 'rgba(46,28,16,0.0)'; ctx.fillRect(-1, -1, 2, 2); line(ctx, [[-56, -26], [-46, 24]], 7, 'rgba(255,255,255,0.55)'); ctx.restore();
}
// tea leaving the cup: each bit of it left the lip a moment ago, where the lip was then, and has fallen on its own since
function obPour(ctx, cupAt, f) {
    const fallAt = ff => clamp((ff - OBSLIP) / (OBHIT - OBSLIP)), cup = ff => { const q = fallAt(ff); return { x: lerp(cupAt[0], cupAt[0] + 44, q), y: lerp(cupAt[1], OBLEDGE - 56, q * q), a: -0.42 - 2.3 * q, q }; };
    // a jet from the lip as it is now: out the way the mouth faces, bending down; it lengthens as long as the cup goes on tipping
    let f0 = OBSLIP; while (f0 < OBHIT && cup(f0).a > -0.78) f0 += 0.5; if (f < f0) return;
    const c = cup(f), sn = Math.sin(c.a), cs = Math.cos(c.a), k = 1.12, lip = [c.x + k * (cs * -64 - sn * -43), c.y + k * (sn * -64 + cs * -43)], out = [sn, -cs], Tm = Math.min(0.2, 0.035 + (f - f0) / 60 * 1.7);
    const pts = []; for (let i = 0; i <= 15; i++) { const T = Tm * i / 15, p = [lip[0] + out[0] * 330 * T + (i ? 1.4 * Math.sin(i * 1.3 - f * 1.1) : 0), lip[1] + out[1] * 260 * T + 90 * T + 2600 * T * T]; if (p[1] > OBLEDGE + 6) { pts.push([p[0], OBLEDGE + 6]); break; } pts.push(p); }
    if (pts.length < 2) return; const n = pts.length, main = Math.max(2, Math.ceil(n * 0.66)), wid = i => 16 - 11 * (i / main) + 1.1 * Math.sin(i * 2.1 - f * 0.9), side = [[], []];
    for (let i = 0; i < main; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = Math.max(2.4, wid(i)); side[0].push([pts[i][0] + nx * w, pts[i][1] + ny * w]); side[1].push([pts[i][0] - nx * w, pts[i][1] - ny * w]); }
    smoothPath(ctx, side[0].concat(side[1].reverse()), true, 0.3); ctx.fillStyle = '#8a5428'; ctx.fill(); ink(ctx, 2, '#2a140a', 0.85); line(ctx, pts.slice(0, main), 3, 'rgba(255,220,170,0.7)');
    for (let i = main; i < n; i++) { const a = pts[i - 1], b = pts[i], an = Math.atan2(b[1] - a[1], b[0] - a[0]), r = 8 - 4 * ((i - main) / Math.max(1, n - main)) + 2 * hash(i); ctx.fillStyle = '#8a5428'; ellipse(ctx, b[0] + 5 * Math.sin(i * 5), b[1], r * 1.35, r * 0.8, an); ctx.fill(); ink(ctx, 1.6, '#2a140a', 0.8); ctx.fillStyle = 'rgba(255,226,184,0.75)'; ellipse(ctx, b[0] + 5 * Math.sin(i * 5) - r * 0.25, b[1] - r * 0.25, r * 0.28, r * 0.22); ctx.fill(); }
}
// the break: pieces fly, bounce once or twice and lie; the tea runs to the edge and drips
function obSmash(ctx, x0, y0, u, t) {
    if (u < 0) return; const g = 4800, r = rngFrom(77);
    ctx.save(); ctx.translate(x0, y0); ctx.scale(1.55, 1.3); ctx.translate(-x0, -y0);
    // where the china struck: a contact shadow under it all, then the puddle
    const pr = 1 - Math.exp(-u * 6); ctx.fillStyle = rg(ctx, x0 + 14, y0 + 12, 8, 150, [[0, 'rgba(10,4,4,0.55)'], [1, 'rgba(10,4,4,0)']]); ctx.save(); ctx.translate(x0 + 14, y0 + 12); ctx.scale(1, 0.26); ctx.translate(-x0 - 14, -y0 - 12); ellipse(ctx, x0 + 14, y0 + 12, 150, 150); ctx.fill(); ctx.restore(); ctx.fillStyle = 'rgba(96,56,26,0.86)'; ctx.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU, k = 0.7 + 0.55 * hash(i * 3.1), X = x0 + 18 + Math.cos(a) * 112 * pr * k, Y = y0 + 8 + Math.sin(a) * 28 * pr * k; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(40,18,8,0.7)'; ctx.lineWidth = 2.4; ctx.stroke(); ctx.fillStyle = 'rgba(236,214,180,0.35)'; ellipse(ctx, x0 - 20, y0 + 2, 54 * pr, 8 * pr); ctx.fill();
    for (let i = 0; i < 3; i++) { const q = u - 0.16 - i * 0.07; if (q <= 0) continue; const X = x0 - 46 + i * 58, len = Math.min(64, 200 * q); line(ctx, [[X, y0 + 38], [X + 2, y0 + 40 + len]], 6, 'rgba(96,56,26,0.85)'); const d = ((q * 2.3 + i * 0.3) % 0.5); ctx.fillStyle = 'rgba(110,66,30,0.9)'; ellipse(ctx, X + 2, y0 + 44 + len + 0.5 * g * 0.35 * d * d, 5, 8); ctx.fill(); }
    // droplets
    for (let i = 0; i < 26; i++) { const vx = (r() - 0.5) * 900, vy = -(300 + r() * 1100), T = -2 * vy / g, q = Math.min(u, T), X = x0 + vx * q, Y = y0 + vy * q + 0.5 * g * q * q; if (u > T + 0.05 * r()) { ctx.fillStyle = 'rgba(96,56,26,0.75)'; ellipse(ctx, x0 + vx * T, y0 + (r() - 0.5) * 30, 4 + 6 * r(), 2); ctx.fill(); } else { ctx.fillStyle = 'rgba(130,82,40,0.95)'; ellipse(ctx, X, Y, 3 + 4 * r(), 4 + 5 * r(), vx * 0.001); ctx.fill(); } }
    // china
    const SH = [[[-40, -18], [6, -30], [22, 6], [-18, 20]], [[-26, -12], [30, -8], [8, 26]], [[-18, -24], [20, -14], [26, 18], [-10, 14]], [[-30, 0], [10, -20], [18, 14]], [[-12, -10], [16, -12], [6, 14]], [[-8, -6], [10, -4], [0, 10]], [[-22, -8], [14, -18], [24, 8], [-6, 18]]];
    SH.forEach((P, i) => { const vx = [-560, -250, 120, 420, 700, -80, 270][i], vy = -[420, 760, 560, 680, 380, 940, 260][i], T1 = -2 * vy / g, T2 = T1 * 0.32; let X = x0, Y = y0, a = i * 1.3; if (u < T1) { X = x0 + vx * u; Y = y0 + vy * u + 0.5 * g * u * u; a += u * vx * 0.022; } else { const q = Math.min(u - T1, T2); X = x0 + vx * T1 + vx * 0.3 * q; Y = y0 + vy * 0.32 * q + 0.5 * g * q * q; a += T1 * vx * 0.022 + q * vx * 0.006; }
        const lie = u > T1 + T2 ? 0.55 : 1, rest = [-4, 10, -16, 18, 2, -24, 22][i]; if (u > T1 + T2) Y = y0 + rest;
        ctx.fillStyle = 'rgba(12,6,8,0.45)'; ellipse(ctx, X + 6, y0 + rest + 10, 26, 6); ctx.fill(); ctx.save(); ctx.translate(X, Y); ctx.scale(1, lie); ctx.rotate(a); poly(ctx, P); ctx.fillStyle = i % 3 === 1 ? '#c2c8d0' : '#eceee8'; ctx.fill(); ink(ctx, 2.8); ctx.save(); poly(ctx, P); ctx.clip(); ctx.fillStyle = '#33528a'; ctx.fillRect(-44, -8 + 3 * i, 88, 9); ellipse(ctx, 4, 8, 6, 9); ctx.fill(); ctx.restore(); ctx.restore(); });
    ctx.restore();
}
const OBWOM = { head: 'obwom', hs: 0.96, w: 0.86, r: 0.86, torso: 'bodice', sleeve: 'long', K: 'f', skin: SKD.obwom, col: { dress: ['#4a3e52', '#76647e', '#1c1622'], collar: ['#d8d4cc', '#f4f2ea', '#8a8690'] } };
const OB2 = { x: 790, y: 1520, k: 1.22 };
const ob2 = (x, y) => [(x - OB2.x) / OB2.k, (y - OB2.y) / OB2.k];
const OBCUP0 = [172, 1112], OBSLIP = 12, OBHIT = (bt(56) - bt(55)) * 60;
let OBQ2 = null;
function obQ2() {
    if (OBQ2) return OBQ2;
    const body = obT(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[-4, 0, 0, 0, -0.10, 0, 0], [6, 2, 0, 0.004, -0.12, 0, 0], [13, -4, -6, -0.010, -0.14, 10, 14], [22, 6, 12, 0.014, -0.06, 14, 8], [30, 8, 22, 0.022, -0.04, 18, 10], [38, 2, 30, 0.012, -0.04, 22, 16], [44, -8, 58, -0.012, -0.06, 26, 30], [53, -16, 66, -0.030, -0.08, 26, 36], [58, -16, 66, -0.030, -0.08, 26, 36]]);
    const head = obT(['x', 'y', 's'], [[-4, 0, 0, 1], [8, -2, 0, 1], [14, -6, -10, 1], [24, 0, 4, 1], [38, 2, 12, 1.0], [45, 2, 52, 1.03], [53, -8, 60, 1.035], [58, -8, 60, 1.035]]);
    const look = obT(['yaw', 'pitch', 'roll'], [[-4, -0.30, 0.10, 0.02], [6, -0.28, 0.10, 0.02], [13, -0.10, -0.06, -0.04], [24, -0.02, 0.02, -0.07], [36, 0.0, 0.06, -0.08], [45, 0.06, 0.30, 0.12], [53, 0.06, 0.32, 0.13], [58, 0.06, 0.32, 0.13]]);
    const eyes = obT(['lx', 'ly'], [[0, -0.55, 0.40], [7, -0.50, 0.38], [11, -0.10, 0.05], [16, 0.10, -0.04], [26, 0.14, 0.10], [28.5, -0.08, 0.14], [32, 0.14, 0.12], [40, 0.10, 0.30], [53, 0.05, 0.45]]);
    const face = mrFaces([[-4, { smile: 0.10, lidU: 1.0, browOut: 0.1 }], [6, { smile: 0.08, lidU: 1.0 }], [11, { open: 0.10, lidU: 1.20, browIn: 0.45, browPinch: 0.3, pupil: 0.8 }], [20, { open: 0.20, lidU: 1.22, browIn: 0.85, browPinch: 0.55, sad: 0.35, pupil: 0.62, sweat: 0.25 }],
        [27, { open: 0.10, lidU: 1.25, browIn: 1.0, browPinch: 0.6, sad: 0.4, pupil: 0.55, sweat: 0.35 }], [36, { press: 0.45, lidU: 1.05, lidL: 0.2, browIn: 0.9, browPinch: 0.75, sad: 0.5, pupil: 0.6, sweat: 0.45 }], [43, { press: 0.9, nose: 0.55, lidU: 0.30, lidL: 0.7, browIn: 0.6, browPinch: 1.1, sad: 0.5, sweat: 0.6 }], [53, { press: 0.55, open: 0.08, upper: 0.3, lidU: 0.45, lidL: 0.55, browIn: 0.8, browPinch: 0.9, sad: 0.65, sweat: 0.65 }], [58, { press: 0.55, lidU: 0.45, lidL: 0.55, browIn: 0.8, browPinch: 0.9, sad: 0.65, sweat: 0.65 }]]);
    // her right hand (picture left) has the cup by its handle; when it goes, the fingers stay as they were, then begin to shake
    const h0 = ob2(OBCUP0[0] + 90, OBCUP0[1] - 4), held = seHand([[-4, h0[0], h0[1], 150, 3.92, -1.25, 0.2, 'hold'], [8, h0[0], h0[1], 150, 3.92, -1.25, 0.2, 'hold'], [13, h0[0] - 2, h0[1] + 8, 150, 4.04, -1.25, 0.2, 'reach'], [20, h0[0] + 2, h0[1] + 4, 150, 3.96, -1.15, 0.2, 'soft'], [34, h0[0] + 14, h0[1] + 20, 150, 3.90, -0.9, 0.2, 'soft'], [58, h0[0] + 14, h0[1] + 20, 150, 3.90, -0.9, 0.2, 'soft']], 1, { what: 'pinch', live: 0.03, pole: [-0.5, 1, -0.3] });
    const e0 = ob2(480, 1090), e1 = ob2(538, 1150), edge = seHand([[-4, e0[0], e0[1], 80, 3.95, -0.9, 0.15, 'open'], [34, e0[0], e0[1], 80, 3.95, -0.9, 0.15, 'open'], [43, e1[0] - 8, e1[1] - 14, 70, 4.02, -0.9, 0.15, 'open'], [48, e1[0], e1[1], 60, 4.05, -0.9, 0.2, 'hold'], [53, e1[0] + 2, e1[1] + 6, 60, 4.08, -0.95, 0.24, 'grip'], [58, e1[0] + 2, e1[1] + 7, 60, 4.08, -0.95, 0.24, 'grip']], 1, { what: 'wrist', live: 0.012, pole: [-1, 0.5, 0.2] });
    const R = (f, t) => { const A = held(f, t), B = edge(f, t), u = smoother(span(f, 31, 45)), H = Object.assign({}, A, { x: lerp(A.x, B.x, u), y: lerp(A.y, B.y, u) - 36 * Math.sin(Math.PI * u), z: lerp(A.z, B.z, u), a: mrAng(A.a, B.a, u), roll: lerp(A.roll, B.roll, u), pitch: lerp(A.pitch, B.pitch, u), p: KH.mix(A.p, B.p, u) });
        const sh = smooth(span(f, 15, 19)) * (1 - smooth(span(f, 36, 45))); H.x += sh * (6.5 * Math.sin(t * 47) + 3 * Math.sin(t * 73)); H.y += sh * (5 * Math.sin(t * 55 + 1) + 2.5 * Math.sin(t * 89)); H.a += sh * 0.07 * Math.sin(t * 61); H.p = KH.mix(H.p, MRP.open, sh * 0.4 * (0.5 + 0.5 * Math.sin(t * 39))); return H; };
    // her left hand (picture right) goes to her stomach and takes a fistful of the cloth
    const s0 = ob2(990, 1228), s1 = ob2(858, 1236), s2 = ob2(804, 1262), L = seHand([[-4, s0[0], s0[1], 40, 1.9, 0.6, 0.2, 'rest'], [6, s0[0], s0[1], 40, 1.9, 0.6, 0.2, 'rest'], [13, s1[0], s1[1], 190, 3.05, 0.35, 0.2, 'open'], [20, s2[0], s2[1], 175, 3.28, 0.20, 0.1, 'open'], [28, s2[0] - 2, s2[1] + 2, 170, 3.32, 0.35, 0.18, 'soft'], [36, s2[0] - 6, s2[1], 170, 3.40, 0.55, 0.28, 'grip'], [44, s2[0] - 14, s2[1] - 8, 165, 3.52, 0.75, 0.36, 'obfist'], [58, s2[0] - 18, s2[1] - 10, 165, 3.58, 0.80, 0.38, 'obfist']], -1, { what: 'palm', live: 0.008, pole: [0.45, 1, -0.45] });
    return OBQ2 = { body, head, look, eyes, face, blinks: [30], R, L, seed: 5, breath: 2.0, sacc: 0.02 };
}
// an arm that hangs straight leaves the round top of its sleeve above the kit's shoulder: carry the bodice over it, from the collar down the outside
function obCap(ctx, A, F, C) {
    const s = A.side, c = C.col.dress || C.col.coat, rs = 72 * (C.r || 1), d = [A.E[0] - A.S[0], A.E[1] - A.S[1]], L = Math.hypot(...d) || 1, a = [d[0] / L, d[1] / L], o = [s * a[1], -s * a[0]], S = A.S, P = (u, v) => [S[0] + a[0] * u + o[0] * v, S[1] + a[1] * u + o[1] * v];
    const T0 = F(s * 100, -596), C1 = [lerp(T0[0], S[0], 0.72), S[1] - rs - 44], C2 = [S[0] + o[0] * (rs + 36), S[1] - 40], E = P(80, rs * 1.03), top = () => { ctx.moveTo(...T0); ctx.bezierCurveTo(...C1, ...C2, ...E); };
    // the cloth fades out toward her breast and down the sleeve, so it has no edge of its own
    // on a small canvas of its own, round the joint
    const M = ctx.getTransform(), Z = Math.hypot(M.a, M.b), W = Math.ceil(470 * Z), x0 = Math.floor(M.a * S[0] + M.c * S[1] + M.e - W / 2), y0 = Math.floor(M.b * S[0] + M.d * S[1] + M.f - W / 2), off = pooled('obcap', 640, 640), g = off.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, -x0, -y0); g.transform(M.a, M.b, M.c, M.d, M.e, M.f);
    g.beginPath(); g.moveTo(...T0); g.bezierCurveTo(...C1, ...C2, ...E); g.lineTo(...P(170, rs * 0.92)); g.lineTo(...P(170, -rs)); g.lineTo(...F(s * 80, -520)); g.closePath(); g.fillStyle = cm(c[0], c[1], 0.22); g.fill();
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = lg(g, ...P(-40, 0), ...P(170, 0), [[0, '#000'], [0.45, '#000'], [1, 'rgba(0,0,0,0)']]); g.fillRect(-3000, -3000, 6000, 6000);
    g.fillStyle = lg(g, ...P(0, 0), ...P(0, -rs * 1.5), [[0, '#000'], [0.3, '#000'], [1, 'rgba(0,0,0,0)']]); g.fillRect(-3000, -3000, 6000, 6000); g.restore();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(off, x0, y0); ctx.restore();
    ctx.beginPath(); top(); ctx.lineCap = 'round'; ink(ctx, 3.3);
}
function obShotO2(ctx, t) {
    const f = (t - bt(55)) * 60, Q = obQ2(); if (!OBDRESS) OBDRESS = obDresserPaint();
    const push = smooth(span(f, 0, 53)), z = 1.0 + 0.05 * push;
    ctx.save(); ctx.translate(560, 800); ctx.scale(z, z); ctx.translate(-560, -800);
    ctx.drawImage(OBDRESS, 0, 0);
    // her breath stops at the first pain, then comes short and fast
    const St = bkState(Q, t, f, OBWOM), hold = f > 9 && f < 30, pant = smooth(span(f, 32, 38)); St.Lt = { x: 0.6, rim: '#dce8ff', rimK: 1.1, amb: '#1a2040', sh: 1.3, glint: '#f0f6ff' };
    if (!hold) { St.B.shL += 7 * pant * Math.sin(t * 17); St.B.shR += 7 * pant * Math.sin(t * 17 + 0.4); }
    ctx.save(); ctx.translate(OB2.x, OB2.y); ctx.scale(OB2.k, OB2.k);
    // her full skirt under the pointed bodice
    { const c = OBWOM.col.dress, sw = St.B.x, P = () => { ctx.beginPath(); ctx.moveTo(-150 + sw, -196); ctx.bezierCurveTo(-240 + sw, -100, -330, 120, -370, 420); ctx.lineTo(370, 420); ctx.bezierCurveTo(330, 120, 240 + sw, -100, 150 + sw, -196); ctx.closePath(); }; P(); ctx.fillStyle = lg(ctx, -340, 0, 340, 0, [[0, c[2]], [0.45, cm(c[0], c[2], 0.3)], [0.75, c[0]], [1, c[1]]]); ctx.fill(); ctx.save(); P(); ctx.clip(); ctx.lineCap = 'round'; for (let i = -4; i <= 4; i++) { ctx.strokeStyle = col(c[2], 0.75); ctx.lineWidth = 15 + 7 * (i & 1); ctx.beginPath(); ctx.moveTo(i * 30 + sw, -180); ctx.quadraticCurveTo(i * 60, 80, i * 84 + 10, 420); ctx.stroke(); ctx.strokeStyle = col(c[1], 0.4); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(i * 30 + sw + 16, -180); ctx.quadraticCurveTo(i * 60 + 22, 80, i * 84 + 38, 420); ctx.stroke(); } ctx.restore(); P(); ink(ctx, 3.6); }
    bkMan(ctx, t, St);
    const [Ra, La] = St.arms; for (const A of St.arms) if (A) obCap(ctx, A, St.F, OBWOM); ctx.restore();
    obLedge(ctx);
    const inHand = f < OBSLIP, fall = (f - OBSLIP) / (OBHIT - OBSLIP);
    obSmash(ctx, OBCUP0[0] + 44 + 4, OBLEDGE - 6, (f - OBHIT) / 60, t);
    if (f > 38) obShadow(ctx, 438, 1096, 90, 15, 0.75 * smooth(span(f, 41, 47)));      // her hand on the dresser shelf
    ctx.save(); ctx.translate(OB2.x, OB2.y); ctx.scale(OB2.k, OB2.k);
    // the cloth she has hold of: it is drawn up into her fist, fold by fold
    const shut = smooth(span(f, 22, 46));
    { const G = La.G, p = G.palm(96, 0, 0), t1 = G.tip(1), t2 = G.tip(2), cx = (p[0] * 2 + t1[0] + t2[0]) / 4, cy = (p[1] * 2 + t1[1] + t2[1]) / 4; ctx.save(); ctx.translate(cx, cy);
        ctx.fillStyle = rg(ctx, 6, 16, 10, 118, [[0, `rgba(12,6,20,${0.66 * shut})`], [1, 'rgba(12,6,20,0)']]); ctx.fillRect(-130, -110, 260, 250);
        [[-0.12, 126, 13, 16], [0.38, 100, 10, -12], [1.05, 130, 13, 14], [1.62, 116, 11, -10], [2.3, 100, 11, 12], [2.95, 90, 9, -14], [-0.82, 82, 8, -9]].forEach(([an, len, w, bow], i) => { const l = 30 + (len - 30) * shut * (0.92 + 0.08 * Math.sin(t * 17 + i)), c = Math.cos(an), sn = Math.sin(an), nx = -sn, ny = c, p = (d, o) => [c * d + nx * o, sn * d + ny * o];
            // soft creases: deep where the fingers have the cloth, dying away into the bodice; a lit ridge beside each
            ctx.lineCap = 'round'; const fade = (rgb, al) => lg(ctx, ...p(30, 0), ...p(34 + l, bow * 0.3), [[0, `rgba(${rgb},${al * shut})`], [0.55, `rgba(${rgb},${al * 0.6 * shut})`], [1, `rgba(${rgb},0)`]]);
            for (const [lw, al, off] of [[w * 1.5, 0.34, 0], [w * 0.7, 0.55, 0]]) { ctx.strokeStyle = fade('16,8,26', al); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(...p(30, off)); ctx.quadraticCurveTo(...p(34 + l * 0.52, bow * 0.8), ...p(34 + l, bow * 0.3)); ctx.stroke(); }
            ctx.strokeStyle = fade('186,170,214', 0.55); ctx.lineWidth = w * 0.5; ctx.beginPath(); ctx.moveTo(...p(36, w * 0.9)); ctx.quadraticCurveTo(...p(34 + l * 0.5, bow * 0.8 + w), ...p(30 + l * 0.86, bow * 0.45 + w * 0.3)); ctx.stroke(); });
        ctx.restore(); }
    bkFore(ctx, La, t, [], OBWOM);
    // knuckles white with the grip
    const knuckles = (G, w) => { if (w <= 0) return; for (let i = 0; i < 4; i++) for (const [j, k] of [[0, 1], [1, 0.8]]) { const m = G.jt(i, j), rr = 15 * G.s / 0.86; ctx.fillStyle = rg(ctx, m[0], m[1], 0.5, rr, [[0, `rgba(255,246,236,${0.66 * w * k})`], [0.5, `rgba(248,232,220,${0.34 * w * k})`], [1, 'rgba(248,232,220,0)']]); ctx.fillRect(m[0] - rr, m[1] - rr, rr * 2, rr * 2); } };
    knuckles(La.G, smooth(span(f, 32, 45)) * (0.82 + 0.18 * Math.sin(t * 23)));
    const a = Ra.G.tip(0), b = Ra.G.tip(4), grip = [(a[0] + b[0]) / 2 * OB2.k + OB2.x, (a[1] + b[1]) / 2 * OB2.k + OB2.y];
    const cupAt = [grip[0] - 76, grip[1] + 2];
    bkFore(ctx, Ra, t, inHand ? [{ z: (a[2] + b[2]) / 2 - 4, draw: g => { g.save(); g.scale(1 / OB2.k, 1 / OB2.k); g.translate(-OB2.x, -OB2.y); obCup(g, cupAt[0], cupAt[1], 1.12, -0.42 * smooth(span(f, 6, OBSLIP))); g.restore(); } }] : [], OBWOM);
    knuckles(Ra.G, 0.8 * smooth(span(f, 46, 52)));
    ctx.restore();
    if (!inHand && f < OBHIT) { const q = clamp(fall), x = lerp(cupAt[0], cupAt[0] + 44, q), y = lerp(cupAt[1], OBLEDGE - 56, q * q), rot = -0.42 - 2.3 * q; // tea leaves the cup behind
        obPour(ctx, cupAt, f);
        obShadow(ctx, x + 10, OBLEDGE + 4, 80 * (0.5 + 0.5 * q), 14, 0.5 * q); obCup(ctx, x, y, 1.12, rot, 1 - q); }
    obMotes(ctx, t, 30, 560, 200, 520, 800, 0.22, 7); ctx.restore();
    obCold(ctx, 0.26);
}

// ================================================================ O3 · the chair (bt57-59)
let OBROOM = null, OBNEAR3 = null;
const OBFL = 1496;
function obRoomPaint() {
    const c = mkCanvas(1080, 1920), x = c.getContext('2d'), HZ = 1010, VX = 470;
    x.fillStyle = lg(x, 0, 0, 1080, 0, [[0, '#a8b0bc'], [0.35, '#6e727e'], [1, '#34343e']]); x.fillRect(0, 0, 1080, 1920);
    const r = rngFrom(29); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r() < 0.55 ? '24,22,34' : '200,204,212'},${0.04 + 0.08 * r()})`; ellipse(x, r() * 1080, r() * 1300, 2 + r() * 26, 1 + r() * 10, r() * 3); x.fill(); }
    // ceiling and its beams, seen from low down
    poly(x, [[0, 0], [1080, 0], [1000, 190], [70, 190]]); x.fillStyle = '#1a151a'; x.fill(); for (let i = -3; i <= 4; i++) { const X = VX + i * 190; poly(x, [[VX + (X - VX) * 1.9, -30], [VX + (X - VX) * 1.9 + 100, -30], [X + 56, 196], [X, 196]]); x.fillStyle = lg(x, X, 0, X + 60, 0, [[0, '#5a3c28'], [1, '#20120c']]); x.fill(); ink(x, 3); } pcPlank(x, 0, 186, 1080, 40, ['#3c281a', '#66482e', '#180c06'], 33);
    // the window, low morning behind fog
    x.save(); x.beginPath(); x.rect(48, 290, 260, 440); x.clip(); x.fillStyle = lg(x, 0, 290, 0, 730, [[0, '#f2f6fa'], [1, '#aebdcc']]); x.fillRect(48, 290, 260, 440); x.fillStyle = 'rgba(86,96,120,0.55)'; x.fillRect(48, 610, 260, 120); for (const [X, w, h] of [[80, 26, 250], [200, 40, 180]]) x.fillRect(X, 730 - h, w, h); x.restore(); x.strokeStyle = '#2c2226'; x.lineWidth = 22; x.strokeRect(48, 290, 260, 440); x.lineWidth = 9; for (const l of [[[178, 290], [178, 730]], [[48, 440], [308, 440]], [[48, 590], [308, 590]]]) { x.beginPath(); x.moveTo(...l[0]); x.lineTo(...l[1]); x.stroke(); }
    x.fillStyle = '#5c4434'; x.fillRect(30, 728, 296, 34); ink(x, 3); x.fillStyle = '#7a3a34'; poly(x, [[300, 270], [352, 270], [344, 760], [316, 700], [304, 520]]); x.fill(); ink(x, 3);
    // the range, with a kettle and a cold grate
    x.fillStyle = '#4c4448'; x.fillRect(380, 640, 330, 400); ink(x, 4); x.strokeRect(380, 640, 330, 400); mtBrick(x, 390, 650, 310, 120, 1.3, { seed: 4, kind: 'soot' }); x.fillStyle = '#121016'; x.fillRect(420, 790, 250, 220); x.strokeStyle = INK; x.lineWidth = 4; x.strokeRect(420, 790, 250, 220); x.strokeStyle = '#4a4c58'; x.lineWidth = 8; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(450 + i * 32, 880); x.lineTo(450 + i * 32, 980); x.stroke(); } x.beginPath(); x.moveTo(434, 880); x.lineTo(656, 880); x.stroke(); x.fillStyle = '#5a5660'; ellipse(x, 545, 996, 100, 16); x.fill();
    x.fillStyle = lg(x, 440, 0, 540, 0, [[0, '#8a8e9a'], [0.4, '#3c3e4a'], [1, '#14141c']]); ellipse(x, 486, 848, 48, 40); x.fill(); ink(x, 3); line(x, [[528, 840], [560, 812]], 12, '#2a2c36'); x.strokeStyle = '#1c1c24'; x.lineWidth = 7; x.beginPath(); x.arc(486, 822, 34, Math.PI, TAU); x.stroke();
    pcPlank(x, 354, 604, 384, 40, ['#4a3022', '#7c5638', '#1c100a'], 37); for (const [X, h, w, cc] of [[396, 90, 24, '#c8c2b0'], [470, 58, 56, '#9aa6b8'], [580, 74, 40, '#c4bcae'], [660, 100, 18, '#8a7240']]) { x.fillStyle = cc; x.beginPath(); x.roundRect(X, 604 - h, w, h, 10); x.fill(); ink(x, 3); } x.fillStyle = '#d8d0c0'; x.beginPath(); x.arc(560, 440, 54, 0, TAU); x.fill(); ink(x, 8, '#3a2418'); line(x, [[560, 440], [560, 406]], 5, INK); line(x, [[560, 440], [586, 448]], 5, INK);
    // a shelf and washing on a line
    pcPlank(x, 770, 430, 260, 26, ['#4a3022', '#7c5638', '#1c100a'], 39); for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#8c9ab0' : '#bcb6a8'; x.beginPath(); x.roundRect(788 + i * 60, 370 - (i % 2) * 14, 44, 60 + (i % 2) * 14, 9); x.fill(); ink(x, 3); }
    line(x, [[700, 260], [1080, 282]], 4, '#2a1c14'); for (const [X, w, h] of [[760, 90, 130], [880, 70, 96], [976, 100, 150]]) { x.fillStyle = '#c6c4c0'; poly(x, [[X, 264], [X + w, 270], [X + w - 8, 266 + h], [X + 10, 262 + h]]); x.fill(); ink(x, 2.6); line(x, [[X + w * 0.4, 272], [X + w * 0.34, 258 + h]], 5, 'rgba(90,90,110,0.45)'); }
    // the floor: broad boards running away from us
    x.fillStyle = lg(x, 0, 1040, 0, 1920, [[0, '#3e2e2a'], [1, '#6e5444']]); x.fillRect(0, 1040, 1080, 880); for (let i = -9; i <= 9; i++) { x.strokeStyle = 'rgba(16,8,8,0.7)'; x.lineWidth = 4; x.beginPath(); x.moveTo(VX + i * 56, 1040); x.lineTo(VX + i * 56 * 6.6, 1920); x.stroke(); }
    for (let i = 0; i < 260; i++) { const X = r() * 1080, Y = 1050 + r() * 860; x.strokeStyle = r() < 0.6 ? 'rgba(24,12,10,0.4)' : 'rgba(226,200,180,0.16)'; x.lineWidth = 1 + 2 * r(); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (X - VX) * 0.05, Y + 14 + 40 * r()); x.stroke(); }
    x.fillStyle = 'rgba(12,8,16,0.5)'; x.fillRect(0, 1040, 1080, 14);
    x.fillStyle = '#4a2a30'; poly(x, [[180, 1350], [900, 1340], [1040, 1600], [60, 1630]]); x.fill(); x.strokeStyle = 'rgba(200,150,120,0.4)'; x.lineWidth = 10; poly(x, [[226, 1376], [860, 1368], [968, 1570], [136, 1596]]); x.stroke();
    x.save(); x.globalCompositeOperation = 'screen'; poly(x, [[60, 300], [300, 300], [940, 1500], [380, 1560]]); x.fillStyle = lg(x, 100, 350, 700, 1450, [[0, 'rgba(190,210,240,0.20)'], [1, 'rgba(190,210,240,0)']]); x.fill(); x.restore();
    return c;
}
// a spindle-back chair seen from its side, facing left. (ox, oy): where the back legs stand
function obChair(ctx, ang, dx, part) {
    const wood = ['#5c3a22', '#98704a', '#22120a'], far = ['#3e2718', '#6a4c34', '#180c06'], px = 862 + dx, py = OBFL - 12;
    ctx.save(); ctx.translate(px, py); ctx.rotate(ang); ctx.translate(-px, -py); ctx.translate(dx, 0);
    const bar = (a, b, r0, r1, c) => obLimb(ctx, [[a[0], a[1], r0], [b[0], b[1], r1]], c, { n: 8 });
    if (part === 'back') {
        bar([700, 1166], [668, OBFL - 26], 15, 11, far); bar([856, 1160], [900, OBFL - 30], 15, 11, far); bar([680, 1370], [888, 1362], 7, 7, far);
        bar([884, 1150], [948, 730], 15, 12, far);
        for (let i = 0; i < 4; i++) bar([880 - i * 20, 1140], [938 - i * 24, 760 + i * 3], 7, 6, wood);
        obLimb(ctx, [[960, 748, 20], [906, 730, 27], [852, 742, 20]], wood, { n: 8 });
        bar([866, 1150], [926, 734], 17, 13, wood);
        // the seat
        const seat = () => { ctx.beginPath(); ctx.moveTo(628, 1134); ctx.quadraticCurveTo(760, 1112, 892, 1122); ctx.lineTo(904, 1152); ctx.quadraticCurveTo(768, 1178, 622, 1166); ctx.closePath(); }; seat(); ctx.fillStyle = lg(ctx, 0, 1112, 0, 1176, [[0, wood[1]], [0.5, wood[0]], [1, wood[2]]]); ctx.fill(); ink(ctx, 3.6);
    } else { bar([668, 1160], [634, OBFL], 18, 13, wood); bar([870, 1160], [862, OBFL - 8], 18, 13, wood); bar([648, 1390], [866, 1382], 8, 8, wood); }
    ctx.restore();
}
let OBQ3 = null;
function obQ3() {
    if (OBQ3) return OBQ3;
    const H = OBHIT3;
    const b = obT(['hx', 'hy', 'a0', 'bend', 'nod', 'neck', 'shUp', 'yaw'], [
        [-4, 566, 808, 0.12, 0.20, 0.14, 0.06, 6, 0.55], [6, 578, 818, 0.20, 0.24, 0.06, 0.04, 14, 0.50], [11, 588, 830, 0.30, 0.26, 0.04, 0.02, 20, 0.42], [16, 628, 884, 0.40, 0.34, 0.08, 0.06, 24, 0.50], [21, 676, 996, 0.20, 0.30, -0.06, -0.04, 34, 0.55], [H, 714, 1096, -0.16, 0.14, 0.04, 0.10, 46, 0.55],
        [H + 3, 724, 1080, -0.30, 0.02, -0.26, -0.18, 34, 0.55], [H + 7, 732, 1104, -0.38, 0.06, -0.36, -0.30, 18, 0.55], [H + 13, 736, 1100, -0.20, 0.26, 0.06, 0.02, 30, 0.58], [H + 19, 738, 1104, -0.17, 0.34, 0.28, 0.14, 34, 0.56], [53, 740, 1104, -0.20, 0.32, 0.22, 0.10, 28, 0.55], [58, 740, 1104, -0.20, 0.32, 0.22, 0.10, 28, 0.55]]);
    const face = mrFaces([[-4, { open: 0.18, lidU: 0.85, browIn: 0.7, browPinch: 0.5, sad: 0.4, sweat: 0.7 }], [9, { open: 0.24, lidU: 0.7, browIn: 0.8, browPinch: 0.6, sad: 0.4, sweat: 0.75 }], [17, { open: 0.36, upper: 0.2, lidU: 1.25, browIn: 1.0, browPinch: 0.3, pupil: 0.6, sweat: 0.8 }], [H - 1, { open: 0.30, lidU: 1.2, browIn: 1.0, browPinch: 0.4, pupil: 0.6, sweat: 0.8 }],
        [H + 2, { press: 1.0, lidU: 0.05, lidL: 0.9, nose: 0.9, browPinch: 1.1, browIn: 0.3, sweat: 0.85 }], [H + 9, { open: 0.45, sad: 0.5, lidU: 0.25, lidL: 0.5, browPinch: 0.8, browIn: 0.6, sweat: 0.9 }], [H + 17, { open: 0.20, upper: 0.3, lidU: 0.5, lidL: 0.5, browPinch: 0.9, browIn: 0.7, sad: 0.6, sweat: 0.95 }], [53, { open: 0.30, lidU: 0.55, lidL: 0.35, browIn: 0.8, browPinch: 0.7, sad: 0.6, sweat: 1 }], [58, { open: 0.30, lidU: 0.55, lidL: 0.35, browIn: 0.8, browPinch: 0.7, sad: 0.6, sweat: 1 }]]);
    const eyes = obT(['lx', 'ly'], [[0, 0.20, 0.45], [6, 0.65, 0.35], [11, 0.60, 0.5], [16, -0.10, -0.10], [H, -0.2, -0.2], [H + 12, -0.35, -0.25], [H + 20, -0.45, 0.2], [53, -0.5, -0.05]]);
    return OBQ3 = { b, face, eyes };
}
const OBHIT3 = (bt(58) - bt(57)) * 60;
function obShotO3(ctx, t) {
    const f = (t - bt(57)) * 60, Q = obQ3(), v = mrAll(Q.b, f), e = mrAll(Q.eyes, f), face = mrAll(Q.face, f), s = 7.7, H = OBHIT3, q = f - H;
    if (!OBROOM) OBROOM = obRoomPaint();
    const push = smooth(span(f, 0, 53)), z = 1.01 + 0.03 * push;
    ctx.save(); ctx.translate(560, 1000); ctx.scale(z, z); ctx.translate(-560, -1000);
    ctx.drawImage(OBROOM, 0, 0);
    // the chair takes him: it skids, rears on its back legs, drops again
    const rock = q > 0 ? (q < 14 ? 0.17 * Math.sin(Math.PI * clamp(q / 14) ** 0.8) : 0.035 * Math.sin((q - 14) * 0.6) * Math.exp(-(q - 14) / 6)) : 0, skid = q > 0 ? 38 * (1 - Math.exp(-q / 4)) : 0, nudge = -6 * Math.sin(Math.PI * span(f, 9, 16));
    const cx = skid + nudge, cp = (x, y) => { const px = 862 + cx, py = OBFL - 12, c = Math.cos(rock), sn = Math.sin(rock), X = x + cx - px, Y = y - py; return [px + X * c - Y * sn, py + X * sn + Y * c]; };
    obShadow(ctx, 790 + cx, OBFL - 8, 200, 34, 0.7); obShadow(ctx, v.hx - 90, OBFL + 4, 130, 26, 0.55);
    if (q > 0 && q < 18) { ctx.strokeStyle = `rgba(232,220,206,${0.55 * (1 - q / 18)})`; ctx.lineWidth = 3; for (const X of [640, 862]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(X - 6, OBFL - 4 + i * 6); ctx.lineTo(X + skid + 6, OBFL - 6 + i * 6); ctx.stroke(); } }
    obChair(ctx, rock, cx, 'back');
    const br = Math.sin(t * (f < H ? 11 : 15)), late = q > 0 ? 1 : 0, sag = smooth(span(f, H, H + 20));
    const hip = [v.hx + (f > H ? (cp(720, 1100)[0] - 720) : 0), v.hy + (f > H ? (cp(720, 1100)[1] - 1100) : 0)];
    const lift = Math.sin(Math.PI * clamp((f - H + 4) / 16)), lift2 = Math.sin(Math.PI * clamp((f - H + 1) / 17));
    const S = { s, dir: -1, hip, a0: v.a0 + rock * 0.9, bend: v.bend, len: 50, shUp: v.shUp + 3 * br, sleeve: 'roll', skin: SKD.obold, sweat: face.sweat, seed: 9, hunch: 2, farFront: false,
        cloth: { shirt: ['#cfcabd', '#efebdf', '#66646c'], vest: ['#33424a', '#566a74', '#121a20'], trou: ['#4a4038', '#70604e', '#1c1612'], boot: ['#2a1e18', '#5c4232', '#0e0806'] },
        feet: [{ x: lerp(552, 500, smooth(span(f, H - 4, H + 14))), y: OBFL - 56 - 74 * lift, pit: -0.45 * lift }, { x: lerp(624, 606, sag), y: OBFL - 66 - 26 * lift2, pit: 0.2 * lift2 }],
        // the near hand is at his open collar; on the blow it flies out, then finds the edge of the seat
        armN: (sp) => { const c0 = obOn(sp, s, 0.86, 13), out = [545, 930], seat = cp(664, 1112); const k1 = smoother(span(f, 15, H - 2)), k2 = smoother(span(f, H + 5, H + 17)); let W = v2(v2(c0, out, k1), seat, k2); W = [W[0] + 4 * Math.sin(t * 37), W[1] + 4 * Math.sin(t * 31)];
            return { W, a: mrAng(mrAng(-2.2, 3.5, k1), 2.2, k2), roll: lerp(lerp(0.4, 2.4, k1), 0.2, k2), pitch: 0.2, pose: KH.mix(KH.mix(MRP.grip, MRP.open, k1), MRP.grip2, k2), pref: [0.5, 1] }; },
        // the far hand gropes behind him for the chair back, finds it too high, slides off
        armF: (sp) => { const rail = cp(890, 752), miss = [rail[0] - 16, rail[1] + 96], hang = obOn(sp, s, -0.02, -6); const k0 = smoother(span(f, -3, 9)), k1 = smoother(span(f, 10, 19)), k2 = smoother(span(f, 20, H + 3)); const from = obOn(sp, s, 0.25, -16); let W = v2(from, [rail[0] - 40, rail[1] - 30], k0); W = v2(W, miss, k1); W = v2(W, [cp(852, 1030)[0], cp(852, 1030)[1]], k2);
            return { W, a: mrAng(mrAng(0.3, 0.9, k1), 1.8, k2), roll: lerp(0.5, 0.2, k2), pose: KH.mix(MRP.reach, MRP.grip2, k2), pref: [0.6, 0.8] }; },
        head: { id: 'obold', face: Object.assign({}, face, { lookX: e.lx, lookY: e.ly, blink: mrBlinkAt(f, [44]), breath: br }), yaw: v.yaw, pitch: v.nod, neck: v.neck, roll: 0.16 * sag + 0.012 * Math.sin(t * 13) },
        collar: (c, sp) => obOpenCollar(c, S, sp, ['#cfcabd', '#f2eee2', '#66646c']),
        mid: (c, sp) => { for (const [u0, u1, d] of [[0.78, 0.02, -2.4], [0.8, 0.1, 6.4]]) { const a = obOn(sp, s, u0, d), m = obOn(sp, s, 0.42, d + 2.4), b = obOn(sp, s, u1, d + 1); line(c, [a, m, b], 2.1 * s, '#241410'); line(c, [a, m, b], 1.3 * s, '#7a4a30'); c.fillStyle = '#c0a868'; ellipse(c, b[0], b[1], 1.0 * s, 1.0 * s); c.fill(); ink(c, 2); } } };
    obSide(ctx, t, S);
    obChair(ctx, rock, cx, 'front');
    // dust jumps from the boards
    if (q > 0 && q < 22) { const r = rngFrom(5); for (let i = 0; i < 40; i++) { const a = -Math.PI * r(), d = (30 + 150 * r()) * (1 - Math.exp(-q / 6)), X = (r() < 0.5 ? 640 : 850) + cx + Math.cos(a) * d, Y = OBFL - 6 + Math.sin(a) * d * 0.4 + 0.12 * q * q * r(); ctx.fillStyle = `rgba(206,190,170,${0.5 * (1 - q / 22)})`; ellipse(ctx, X, Y, 2 + 4 * r(), 2 + 3 * r()); ctx.fill(); } }
    // his wife: sees it late, comes, and her hands reach him when he is already down
    { const go = smoother(span(f, H - 14, H + 14)), arrive = smoother(span(f, H + 4, H + 20)), stepA = span(f, H - 14, H + 12);
        const ws = 7.3, hx = lerp(30, 340, go), hy = 846 + 10 * Math.abs(Math.sin(stepA * Math.PI * 3)) * (1 - span(f, H + 8, H + 14)) + 40 * arrive;
        const W = { s: ws, dir: 1, hip: [hx, hy], a0: lerp(0.02, 0.26, smooth(span(f, H - 6, H + 16))), bend: lerp(0.05, 0.34, smooth(span(f, H - 2, H + 18))), len: 48, prof: OBPROF.wom, K: 'f', sleeve: 'long', skin: SKD.obwife, shUp: 14 * arrive, seed: 11, skirt: { y: OBFL - 16, w: 46, lag: -26 * Math.sin(Math.PI * clamp(stepA)) },
            cloth: { shirt: ['#3c4a5e', '#62748c', '#141a26'], apron: ['#b9b5aa', '#d8d4c8', '#66625a'] },
            armN: (sp) => { const a = smoother(span(f, H - 4, H + 17)), from = obOn(sp, ws, 0.14, 9.5); const sh = [636, 872]; return { W: v2(from, sh, a), a: mrAng(1.1, -0.15, a), roll: lerp(0.2, 0.15, a), pose: KH.mix(KH.mix(MRP.grip2, MRP.open, smooth(span(f, H - 4, H + 6))), MRP.hold, smooth(span(f, H + 14, H + 22))), pref: [-0.3, 1] }; },
            armF: (sp) => { const a = smoother(span(f, H + 1, H + 22)), from = obOn(sp, ws, 0.18, 8.5); return { W: v2(from, [650, 770], a), a: mrAng(0.9, 0.25, a), roll: 0.6, pose: KH.mix(MRP.grip2, MRP.soft, a), pref: [-0.4, 1] }; },
            head: { id: 'obwife', face: (al => ({ browIn: 0.95 * al, browPinch: 0.55 * al, sad: 0.5 * al, lidU: 0.85 + 0.35 * al, open: (0.22 + 0.10 * Math.sin(t * 9)) * al, pupil: 1 - 0.3 * al, lookX: 0.45 * al - 0.15, lookY: 0.55 - 0.35 * al, blink: mrBlinkAt(f, [13, 44]) }))(smooth(span(f, 13, 23))), yaw: 0.56, neck: 0.16 - 0.16 * smooth(span(f, 13, 23)) + 0.06 * arrive, pitch: 0.34 - 0.24 * smooth(span(f, 13, 23)) } };
        obShadow(ctx, hx + 20, OBFL - 12, 170, 26, 0.5); obSide(ctx, t, W); }
    obMotes(ctx, t, 40, 0, 250, 700, 1000, 0.22, 11); ctx.restore();
    // near the lens: the corner of the table, a cup still on it, trembling from the blow
    if (!OBNEAR3) { const c = mkCanvas(440, 660), x = c.getContext('2d'), y = mkCanvas(440, 660), g = y.getContext('2d'); g.fillStyle = '#1c1216'; g.beginPath(); g.moveTo(70, 150); g.lineTo(440, 110); g.lineTo(440, 200); g.lineTo(90, 230); g.closePath(); g.fill(); g.fillRect(130, 220, 56, 420); g.fillStyle = '#2c2026'; g.fillRect(80, 196, 360, 26); g.fillStyle = '#9aa2b0'; g.beginPath(); g.moveTo(190, 78); g.lineTo(262, 78); g.lineTo(250, 144); g.lineTo(204, 144); g.closePath(); g.fill(); g.strokeStyle = 'rgba(190,206,240,0.5)'; g.lineWidth = 7; g.beginPath(); g.moveTo(74, 150); g.lineTo(440, 112); g.stroke(); x.filter = 'blur(6px)'; x.drawImage(y, 0, 0); OBNEAR3 = c; }
    ctx.drawImage(OBNEAR3, 660, 1290 + (q > 0 ? 7 * Math.sin(q * 1.9) * Math.exp(-q / 5) : 0));
    obCold(ctx, 0.26);
}

// ================================================================ O4 · the doctors in the street (bt59-61): a narrow court seen from a low upper window
const OBCAM = { f: 1900, cy: 260, hy: 250 }, OBWALL = 105, OBHT = 640;
const obPr = (X, Y, Z) => { const k = OBCAM.f / Math.max(60, Z); return [540 + X * k, OBCAM.hy + (OBCAM.cy - Y) * k, k]; };
let OBSTREET = null, OBNEAR4 = null;
function obStreetPaint() {
    const c = mkCanvas(1080, 1920), x = c.getContext('2d'), P = obPr, W = OBWALL, HT = OBHT;
    const vis = pts => { let a = 1e9, b = -1e9, d = 1e9, e = -1e9; for (const p of pts) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); d = Math.min(d, p[1]); e = Math.max(e, p[1]); } return b > -20 && a < 1100 && e > -20 && d < 1940; };
    const quad = (q, fill, lw = 0, st) => { const p = q.map(v => P(...v)); if (!vis(p)) return; poly(x, p); x.fillStyle = fill; x.fill(); if (lw) ink(x, lw, st); };
    const seg = (a, b, w, st) => { const p = [P(...a), P(...b)]; if (vis(p)) line(x, p, w, st); };
    x.fillStyle = lg(x, 0, 0, 0, 460, [[0, '#8e9cb2'], [0.6, '#d6dde5'], [1, '#a8b0be']]); x.fillRect(0, 0, 1080, 1920);
    // the mill that closes the street, small, its chimney smoking
    { const gy = P(0, 0, 3400)[1]; x.fillStyle = '#687490'; x.fillRect(456, gy - 150, 170, 154); for (let i = 0; i < 5; i++) { poly(x, [[456 + i * 34, gy - 148], [456 + i * 34 + 8, gy - 176], [456 + i * 34 + 34, gy - 148]]); x.fill(); } x.fillRect(576, gy - 318, 18, 172); x.fillRect(572, gy - 322, 26, 10);
        x.fillStyle = 'rgba(214,222,236,0.7)'; for (let r = 0; r < 4; r++) for (let i = 0; i < 10; i++) x.fillRect(466 + i * 16, gy - 134 + r * 30, 6, 14); x.fillStyle = 'rgba(178,188,206,0.45)'; x.fillRect(440, gy - 340, 200, 344); }
    // the setts, wet, far to near
    quad([[-W, 0, 3400], [W, 0, 3400], [W, 0, 140], [-W, 0, 140]], '#363642');
    const r = rngFrom(61); for (let Z = 3200; Z > 150; Z -= Math.max(11, Z * 0.034)) { const d = Math.max(11, Z * 0.034), off = r() * 22; for (let X = -W + off - 22; X < W; ) { const w = 15 + r() * 9, tone = r(), a = Math.max(-W, X + 1.2), b = Math.min(W, X + w - 1.2); X += w; if (b - a < 4) continue;
                quad([[a + 1, 0, Z], [b - 1, 0, Z], [b, 0, Z - d * 0.82], [a, 0, Z - d * 0.82]], tone < 0.3 ? '#54566a' : tone < 0.62 ? '#62647a' : tone < 0.9 ? '#484a5a' : '#767b92', Z < 700 ? 1.6 : 0, 'rgba(10,10,18,0.55)');
                if (Z < 1500 && tone > 0.58) seg([a + 3, 0, Z - d * 0.18], [b - 4, 0, Z - d * 0.3], Math.max(1, 0.45 * OBCAM.f / Z), 'rgba(208,220,244,0.26)'); } }
    // the gutter down the middle, running with water
    quad([[-12, 0, 3400], [12, 0, 3400], [12, 0, 150], [-12, 0, 150]], 'rgba(10,12,24,0.66)');
    for (const s of [-1, 1]) seg([s * 12.5, 0, 3000], [s * 12.5, 0, 160], 3, 'rgba(150,164,196,0.35)');
    for (let i = 0; i < 110; i++) { const Z = 175 + Math.pow(r(), 1.5) * 1500, X = -9 + r() * 18, l = Z * (0.02 + 0.06 * r()); seg([X, 0, Z], [X + (r() - 0.5) * 1.5, 0, Z + l], Math.max(1.2, (0.5 + 1.3 * r()) * OBCAM.f / Z), `rgba(196,212,244,${0.12 + 0.3 * r()})`); }
    for (const [X, Z, R, sd] of [[-56, 560, 22, 3], [50, 392, 16, 5], [-68, 318, 15, 8], [66, 760, 24, 11], [-28, 980, 26, 13]]) { const q = rngFrom(sd), pts = []; for (let i = 0; i < 14; i++) { const an = i / 14 * TAU, k = 0.9 + 0.22 * q(); pts.push(P(X + Math.cos(an) * R * k, 0, Z + Math.sin(an) * R * k * 1.5)); } smoothPath(x, pts, true, 0.4); const g0 = P(X, 0, Z + R * 1.6)[1], g1 = P(X, 0, Z - R * 1.6)[1]; x.fillStyle = lg(x, 0, g0, 0, g1, [[0, 'rgba(150,170,210,0.26)'], [0.45, 'rgba(24,30,54,0.30)'], [1, 'rgba(12,14,30,0.40)']]); x.fill(); x.strokeStyle = 'rgba(214,226,252,0.22)'; x.lineWidth = 1.6; x.stroke(); seg([X - R * 0.5, 0, Z + R * 0.3], [X + R * 0.3, 0, Z + R * 0.45], 2.2, 'rgba(226,236,255,0.4)'); }
    // the houses, far to near: soot-black brick, doors with steps, sash windows, downpipes
    const house = (sd, Z0, seed) => { const X = sd * W, Z1 = Z0 + 300, k0 = OBCAM.f / Math.max(200, Z0), q = rngFrom(seed), base = ['#443a40', '#54424230', '#3c3a46', '#4e3c3a', '#46424a'][Math.floor(q() * 5)].slice(0, 7);
        const wall = [[X, 0, Z1], [X, HT, Z1], [X, HT, Z0], [X, 0, Z0]]; quad(wall, base);
        for (let i = 0; i < 90; i++) { const Y = Math.floor(q() * HT / 13) * 13, Z = Z0 + q() * 270; quad([[X, Y + 1, Z], [X, Y + 12, Z], [X, Y + 12, Z + 28], [X, Y + 1, Z + 28]], ['rgba(150,110,96,0.34)', 'rgba(12,8,14,0.4)', 'rgba(176,160,160,0.18)', 'rgba(70,44,40,0.5)'][i % 4]); }
        for (let Y = 13, n = 0; Y < HT; Y += 13, n++) { seg([X, Y, Z0], [X, Y, Z1], Math.max(1, 0.55 * k0), 'rgba(14,10,18,0.5)'); if (Z0 < 1400) for (let Z = Z0 + (n % 2) * 15 + 4; Z < Z1; Z += 30) seg([X, Y - 13, Z], [X, Y, Z], Math.max(1, 0.4 * k0), 'rgba(14,10,18,0.45)'); }
        { const a = P(X, 330, Z0), b = P(X, 0, Z0); poly(x, wall.map(v => P(...v))); x.fillStyle = lg(x, 0, a[1], 0, b[1], [[0, 'rgba(6,6,16,0)'], [1, 'rgba(6,6,16,0.5)']]); x.fill(); }
        const stone = sd < 0 ? '#8a8278' : '#aaa296', stoneD = sd < 0 ? '#5a5450' : '#746c64', box = (z0, z1, y0, y1, out, top, face, side) => { const o = X - sd * out; quad([[X, y0, z0], [o, y0, z0], [o, y1, z0], [X, y1, z0]], side, 1.8); quad([[o, y0, z0], [o, y1, z0], [o, y1, z1], [o, y0, z1]], face, 1.8); quad([[X, y1, z0], [o, y1, z0], [o, y1, z1], [X, y1, z1]], top, 1.8); };
        const win = (z0, z1, y0, y1, lit) => { quad([[X, y0 - 6, z0 - 8], [X, y1 + 16, z0 - 8], [X, y1 + 16, z1 + 8], [X, y0 - 6, z1 + 8]], stoneD, 2); quad([[X, y0, z0], [X, y1, z0], [X, y1, z1], [X, y0, z1]], '#b9b5aa', 2.2); quad([[X, y0 + 5, z0 + 6], [X, y1 - 5, z0 + 6], [X, y1 - 5, z1 - 6], [X, y0 + 5, z1 - 6]], lit ? '#c89a58' : '#141a2a', 1.6);
            if (!lit) quad([[X, (y0 + y1) / 2, z0 + 8], [X, y1 - 8, z0 + 8], [X, y1 - 8, z0 + 42], [X, (y0 + y1) / 2, z0 + 62]], 'rgba(170,190,226,0.34)');
            { const ym = (y0 + y1) / 2; quad([[X, ym - 2.6, z0 + 6], [X, ym + 2.6, z0 + 6], [X, ym + 2.6, z1 - 6], [X, ym - 2.6, z1 - 6]], '#a8a49a'); for (const u of [0.34, 0.66]) { const zz = lerp(z0, z1, u); quad([[X, y0 + 5, zz - 2], [X, y1 - 5, zz - 2], [X, y1 - 5, zz + 2], [X, y0 + 5, zz + 2]], '#a8a49a'); } } box(z0 - 8, z1 + 8, y0 - 14, y0 - 4, 10, stone, stoneD, stone); };
        // the door, its surround and its whitened step
        const dz = Z0 + 48, open = (sd < 0 && seed === 12) || (sd > 0 && seed === 23);
        quad([[X, 0, dz - 16], [X, 238, dz - 16], [X, 238, dz + 110], [X, 0, dz + 110]], stone, 2.4); quad([[X, 16, dz], [X, 214, dz], [X, 214, dz + 94], [X, 16, dz + 94]], open ? '#100c12' : ['#283a34', '#4a2826', '#252c46', '#3a2c20'][Math.floor(q() * 4)], 2.4);
        if (!open) for (const [y0, y1] of [[34, 100], [116, 196]]) for (const [a, b] of [[10, 42], [52, 84]]) quad([[X, y0, dz + a], [X, y1, dz + a], [X, y1, dz + b], [X, y0, dz + b]], 'rgba(8,6,12,0.34)', 1.6);
        else quad([[X, 16, dz + 6], [X, 208, dz + 6], [X, 208, dz + 60], [X, 16, dz + 60]], 'rgba(224,164,86,0.5)');
        { const kn = P(X - sd * 2, 108, dz + 14); ellipse(x, kn[0], kn[1], 3.4 * kn[2], 3.4 * kn[2]); x.fillStyle = '#b89a54'; x.fill(); ink(x, 1.6); }
        quad([[X, 219, dz], [X, 234, dz], [X, 234, dz + 94], [X, 219, dz + 94]], q() < 0.4 ? '#c89a58' : '#18202e', 1.8);
        box(dz - 6, dz + 100, 0, 15, 17, '#8e8a84', '#5c5852', '#6c6860');
        win(Z0 + 182, Z0 + 278, 98, 212, seed % 7 === 3); win(Z0 + 50, Z0 + 128, 322, 448, seed % 5 === 1); win(Z0 + 178, Z0 + 272, 322, 448, false); win(Z0 + 100, Z0 + 180, 512, 610, false);
        seg([X - sd * 6, 0, Z0 + 8], [X - sd * 6, HT, Z0 + 8], Math.max(2.4, 11 * k0), '#16161e'); seg([X - sd * 9, 0, Z0 + 8], [X - sd * 9, HT, Z0 + 8], Math.max(1, 2.6 * k0), 'rgba(150,164,196,0.45)');
        for (const Y of [46, 190, 330]) quad([[X, Y - 4, Z0 + 2], [X - sd * 11, Y - 4, Z0 + 2], [X - sd * 11, Y + 4, Z0 + 2], [X, Y + 4, Z0 + 2]], '#20202a', 1.4); };
    const fog = (Z, a) => { const gy = P(0, 0, Z)[1]; x.fillStyle = lg(x, 0, gy - 620, 0, gy + 46, [[0, `rgba(198,206,220,${a})`], [0.86, `rgba(198,206,220,${a * 0.75})`], [1, 'rgba(198,206,220,0)']]); x.fillRect(0, 0, 1080, gy + 46); };
    for (let i = 9; i >= 0; i--) { for (const sd of [-1, 1]) house(sd, 190 + i * 300 + (sd > 0 ? 150 : 0), i * 10 + (sd > 0 ? 3 : 2)); if (i === 6) fog(2100, 0.55); if (i === 4) fog(1500, 0.36); if (i === 2) fog(940, 0.22); }
    // a sheet and a shirt on a line across the street
    { const Z = 1250, a = P(-W, 420, Z), b = P(W, 432, Z); line(x, [a, [540, (a[1] + b[1]) / 2 + 22], b], 2.6, '#22202a'); for (const [X0, X1, h, cc] of [[-78, -36, 100, '#c8ccd2'], [-26, -6, 62, '#8a98b4'], [18, 70, 84, '#bcb6a8']]) { const p = P(X0, 414, Z), q2 = P(X1, 414, Z); poly(x, [p, q2, [q2[0] - 3, q2[1] + h * q2[2]], [(p[0] + q2[0]) / 2, p[1] + (h + 10) * p[2]], [p[0] + 3, p[1] + h * p[2] - 4]]); x.fillStyle = cc; x.fill(); ink(x, 2); line(x, [[(p[0] + q2[0]) / 2 - 4, p[1] + 8], [(p[0] + q2[0]) / 2, p[1] + h * p[2]]], 2, 'rgba(40,40,60,0.35)'); } }
    // the gas lamp on its bracket, still burning in the fog
    { const Z = 660, a = P(-W, 286, Z), b = P(-64, 286, Z), k = a[2]; line(x, [a, b], 5.5 * k, '#14141c'); line(x, [P(-W, 250, Z), P(-78, 284, Z)], 3 * k, '#14141c'); const cx = b[0], cy = b[1] + 4 * k;
        poly(x, [[cx - 17 * k, cy], [cx + 17 * k, cy], [cx + 11 * k, cy + 36 * k], [cx - 11 * k, cy + 36 * k]]); x.fillStyle = lg(x, 0, cy, 0, cy + 36 * k, [[0, '#ffe6b0'], [1, '#e89a3c']]); x.fill(); ink(x, 2.6 * k, '#14141c'); for (const u of [-0.33, 0.33]) line(x, [[cx + u * 34 * k, cy], [cx + u * 22 * k, cy + 36 * k]], 1.6 * k, '#14141c');
        poly(x, [[cx - 21 * k, cy + 1], [cx, cy - 14 * k], [cx + 21 * k, cy + 1]]); x.fillStyle = '#1a1a24'; x.fill(); ink(x, 3); ellipse(x, cx, cy - 14 * k, 3.4 * k, 3.4 * k); x.fill(); x.fillRect(cx - 12 * k, cy + 36 * k, 24 * k, 4 * k); }
    return c;
}
// what stands closest to the lens: the jamb and step of our own doorway, a downpipe on the other side
function obStreetNear() {
    const c = mkCanvas(1080, 1920), x = c.getContext('2d'), r = rngFrom(83);
    poly(x, [[-10, 0], [58, 0], [86, 1920], [-10, 1920]]); x.fillStyle = lg(x, 0, 0, 90, 0, [[0, '#14121a'], [1, '#2a2832']]); x.fill(); ink(x, 5);
    for (let Y = 60; Y < 1920; Y += 92) { const w = 58 + Y * 0.0146; line(x, [[0, Y], [w, Y + 12]], 6, '#0a0810'); line(x, [[0, Y + 7], [w, Y + 19]], 2.4, 'rgba(120,128,160,0.35)'); }
    for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '140,146,176'},0.2)`; ellipse(x, r() * 70, r() * 1920, 1 + 5 * r(), 1 + 3 * r()); x.fill(); }
    line(x, [[58, 0], [86, 1920]], 4, 'rgba(150,164,206,0.45)');
    obLimb(x, [[1062, -40, 26], [1056, 700, 29], [1048, 1960, 34]], ['#1c1c26', '#4a4c5c', '#08080e'], { n: 14, ink: 4 }); for (const y of [380, 1110, 1700]) obLimb(x, [[1018, y, 10], [1092, y + 5, 10]], ['#24242e', '#545668', '#0a0a10']);
    return c;
}
// a laced boot seen from in front: the ankle, then the vamp foreshortened toward its toe cap; sole up when the foot kicks back
function obBootF(ctx, a, t, k, c, sole) {
    let dx = t[0] - a[0], dy = t[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; if (l < 7 * k) { t = [a[0] + dx * 7 * k, a[1] + dy * 7 * k]; } const nx = -dy, ny = dx, P = (o, u, v) => [o[0] + nx * u * k + dx * v * k, o[1] + ny * u * k + dy * v * k];
    const path = () => { ctx.beginPath(); ctx.moveTo(...P(a, -4.4, -3)); ctx.bezierCurveTo(...P(a, -5.4, 2), ...P(t, -6.4, -4), ...P(t, -6.0, 1)); ctx.bezierCurveTo(...P(t, -5.0, 7.4), ...P(t, 5.0, 7.4), ...P(t, 6.0, 1)); ctx.bezierCurveTo(...P(t, 6.4, -4), ...P(a, 5.4, 2), ...P(a, 4.4, -3)); ctx.closePath(); };
    path(); ctx.fillStyle = sole ? '#33261c' : lg(ctx, ...P(a, -5, 0), ...P(a, 5, 0), [[0, c[1]], [0.45, c[0]], [1, c[2]]]); ctx.fill(); ink(ctx, 2.6);
    if (sole) { ctx.beginPath(); ctx.moveTo(...P(t, -4.4, -2)); ctx.quadraticCurveTo(...P(t, 0, -5.4), ...P(t, 4.4, -2)); ink(ctx, 2, '#8a7058', 0.8); for (let i = -2; i <= 2; i++) { const q = P(t, i * 1.8, 3.4 - Math.abs(i) * 0.5); ctx.fillStyle = '#9a8a70'; ellipse(ctx, q[0], q[1], 0.6 * k, 0.6 * k); ctx.fill(); } return; }
    ctx.beginPath(); ctx.moveTo(...P(t, -5.4, -1.4)); ctx.quadraticCurveTo(...P(t, 0, -4.6), ...P(t, 5.4, -1.4)); ink(ctx, 2, c[2], 0.9);
    ctx.beginPath(); ctx.moveTo(...P(t, -3.6, 1.8)); ctx.quadraticCurveTo(...P(t, -1.6, 4.6), ...P(t, 1.4, 4.4)); ink(ctx, 2.4, '#b8c0d8', 0.55);
    ctx.beginPath(); ctx.moveTo(...P(t, -5.8, 2.6)); ctx.bezierCurveTo(...P(t, -4, 8.2), ...P(t, 4, 8.2), ...P(t, 5.8, 2.6)); ink(ctx, 3.4, '#0a0604', 0.95);
    for (const v of [-1.5, 0.8]) { ctx.beginPath(); ctx.moveTo(...P(a, -1.8, v)); ctx.lineTo(...P(a, 1.8, v + 1.4)); ink(ctx, 1.6, '#8a7a68', 0.9); }
}
// spectacles of 1858: a thread of steel round two small ovals, a saddle bridge, straight arms to the ears
function obSpecs(ctx, h) {
    const k = h.hsz, P = (x, y, z) => obHP(h, x, y, z), cs = Math.cos(h.face.yaw || 0), ring = sg => { const c = P(sg * 58, 2, 100); return { c, rx: 30 * k * cs, ry: 22 * k }; }, L = ring(-1), R = ring(1), w = Math.max(1.3, 6 * k), roll = h.face.roll || 0;
    for (const [G, sg] of [[L, -1], [R, 1]]) { ctx.fillStyle = 'rgba(210,228,255,0.10)'; ellipse(ctx, G.c[0], G.c[1], G.rx, G.ry, roll); ctx.fill(); ctx.strokeStyle = 'rgba(40,40,52,0.9)'; ctx.lineWidth = w + 1; ctx.stroke(); ctx.strokeStyle = '#b8c0ce'; ctx.lineWidth = w * 0.6; ctx.stroke(); line(ctx, [[G.c[0] - G.rx * 0.5, G.c[1] - G.ry * 0.25], [G.c[0] - G.rx * 0.1, G.c[1] - G.ry * 0.6]], 1.2, 'rgba(255,255,255,0.8)'); line(ctx, [[G.c[0] + sg * G.rx, G.c[1]], P(sg * 128, -2, 20)], w * 0.7, '#8a92a2'); }
    ctx.beginPath(); ctx.moveTo(L.c[0] + L.rx, L.c[1] - 2 * k); ctx.quadraticCurveTo(...P(0, -14, 112), R.c[0] - R.rx, R.c[1] - 2 * k); ctx.strokeStyle = '#8a92a2'; ctx.lineWidth = w * 0.8; ctx.stroke();
}
// a boy's cloth cap: a soft crown pulled to one side, a short peak
function obBoyCap(ctx, h) {
    const k = h.hsz, P = (x, y, z) => obHP(h, x, y, z), c = P(8, -186, 10), roll = h.face.roll || 0;
    ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(roll - 0.08); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(-152, 34); ctx.bezierCurveTo(-190, -40, -96, -104, 14, -102); ctx.bezierCurveTo(138, -100, 184, -34, 154, 36); ctx.quadraticCurveTo(0, 4, -152, 34); ctx.closePath(); ctx.fillStyle = lg(ctx, -170, 0, 170, 0, [[0, '#8a7a62'], [0.5, '#66583f'], [1, '#2e2618']]); ctx.fill(); ink(ctx, 9);
    for (const x of [-64, 26, 100]) { ctx.beginPath(); ctx.moveTo(x * 0.3, -94); ctx.quadraticCurveTo(x, -50, x * 1.2, 16); ink(ctx, 5, '#1c160c', 0.55); } ctx.fillStyle = '#4a3e2a'; ellipse(ctx, 10, -100, 18, 8); ctx.fill(); ink(ctx, 5); ctx.restore();
    const q = P(0, -146, 92); ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(roll - 0.05 + (h.face.yaw || 0) * 0.08); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(-118, -18); ctx.quadraticCurveTo(0, -44, 122, -16); ctx.quadraticCurveTo(74, 34, 2, 36); ctx.quadraticCurveTo(-72, 34, -118, -18); ctx.closePath(); ctx.fillStyle = '#41362a'; ctx.fill(); ink(ctx, 9); ctx.restore();
}
// one running person, built in three dimensions and drawn flat. R: path { x0, z0, x1, z1 }, h height cm, phase offset, look
function obRunner(ctx, t, u, R) {
    const hgt = R.h / 175, dx = R.x1 - R.x0, dz = R.z1 - R.z0, len = Math.hypot(dx, dz), hx = dx / len, hz = dz / len, rx = -hz, rz = hx;      // r: the runner's left
    const at = d => [R.x0 + hx * d, R.z0 + hz * d], D = len * u + (R.off || 0), L = 214 * hgt, beta = 0.36, ph = D / L, bob = -4.5 * hgt * Math.cos(2 * TAU * (ph - beta * 0.5)), base = D - (R.off || 0);
    const P0_ = at(base), pel = [P0_[0], 84 * hgt + bob, P0_[1]], lean = R.lean ?? 0.22, up = [hx * Math.sin(lean), Math.cos(lean), hz * Math.sin(lean)];
    const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], H3 = [hx, 0, hz], R3 = [rx, 0, rz], twist = 0.09 * Math.sin(TAU * ph);
    const chest = add(pel, up, 34 * hgt), neck = add(pel, up, 54 * hgt), headC = add(add(neck, up, 13 * hgt), H3, 4 * hgt);
    const feet = [0, 1].map(k => { const c = ph + k * 0.5, i = Math.floor(c), q = c - i, d = (i - k * 0.5) * L + beta * L / 2 - (R.off || 0); let along = d, lift = 0, v = -1; if (q >= beta) { v = (q - beta) / (1 - beta); along = d + L * smoother(clamp((v - 0.04) / 0.94)); lift = hgt * 34 * Math.sin(Math.PI * Math.pow(v, 0.66)); } const p = at(along), sg = k ? -1 : 1; return { p: [p[0] + rx * 8 * sg * hgt, 8 * hgt + lift, p[1] + rz * 8 * sg * hgt], v, q }; });
    const ik3d = (A, B, l1, l2, pole) => { let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(...d) || 1; const m = (l1 + l2) * 0.998; if (l > m) { d = d.map(q => q * m / l); l = m; } const n = d.map(q => q / l), a = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), k = pole[0] * n[0] + pole[1] * n[1] + pole[2] * n[2], p = [pole[0] - k * n[0], pole[1] - k * n[1], pole[2] - k * n[2]], pl = Math.hypot(...p) || 1; return { E: [A[0] + n[0] * a + p[0] / pl * h, A[1] + n[1] * a + p[1] / pl * h, A[2] + n[2] * a + p[2] / pl * h], B: [A[0] + d[0], A[1] + d[1], A[2] + d[2]] }; };
    const legs = [0, 1].map(k => { const sg = k ? -1 : 1, hip = add(pel, R3, 9 * sg * hgt); const q = ik3d(hip, feet[k].p, 43 * hgt, 41 * hgt, H3); return { hip, knee: q.E, ankle: q.B, v: feet[k].v }; });
    const arms = [0, 1].map(k => { const sg = k ? -1 : 1, sh = add(add(neck, R3, 19 * sg * hgt), up, -6 * hgt), swing = -sg * Math.sin(TAU * (ph + 0.12)); let hand = add(add(sh, H3, (8 + 26 * swing) * hgt), [0, 1, 0], -(38 - 16 * Math.abs(swing)) * hgt); hand = add(hand, R3, 3 * sg * hgt); if (R.arm && R.arm[k]) hand = R.arm[k](sh, swing); const q = ik3d(sh, hand, 29 * hgt, 27 * hgt, [-hx + rx * sg * 0.5, -0.45, -hz + rz * sg * 0.5]); return { sh, el: q.E, wr: q.B }; });
    const J = p => obPr(p[0], p[1], p[2]), near = J(add(neck, R3, 20))[2] > J(add(neck, R3, -20))[2] ? 0 : 1, far = 1 - near, c = R.c, s = J(pel)[2];
    const gp = J([pel[0], 0, pel[2]]); obShadow(ctx, gp[0] + 8 * s, gp[1], 44 * s * hgt, 12 * s * hgt, 0.55);
    // wet stones: a smeared reflection under a planted foot, and the splash as it lands
    for (const k of [0, 1]) if (feet[k].v < 0) { const g0 = J([feet[k].p[0], 0, feet[k].p[2]]), a0 = feet[k].q / beta; ctx.fillStyle = lg(ctx, 0, g0[1], 0, g0[1] + 34 * s, [[0, 'rgba(8,10,20,0.45)'], [1, 'rgba(8,10,20,0)']]); ctx.fillRect(g0[0] - 7 * s * hgt, g0[1], 14 * s * hgt, 34 * s);
        if (a0 < 0.55) { const rr = rngFrom(11 + k); for (let i = 0; i < 12; i++) { const an = -Math.PI * (0.06 + 0.88 * rr()), d = (6 + 22 * rr()) * s * a0 * 1.8, X = g0[0] + Math.cos(an) * d * 1.5, Y = g0[1] + Math.sin(an) * d * 0.9 + 26 * s * a0 * a0; ctx.fillStyle = `rgba(206,220,248,${0.8 * (1 - a0 / 0.55)})`; ellipse(ctx, X, Y, 0.8 * s, 1.1 * s); ctx.fill(); } } }
    for (const k of [0, 1]) if (feet[k].v < 0) { const q = J([feet[k].p[0], 0, feet[k].p[2]]); obShadow(ctx, q[0], q[1] + 2, 16 * s * hgt, 5 * s * hgt, 0.7); }
    const dim = (cl) => [cm(cl[0], cl[2], 0.4), cm(cl[1], cl[2], 0.4), cl[2]];
    const leg = (k, cl) => { const g = legs[k], a = J(g.hip), b = J(g.knee), e = J(g.ankle), toe = J(add(add(g.ankle, H3, 11.5 * hgt), [0, 1, 0], g.v < 0 ? -5.5 * hgt : -10 * hgt * Math.sin(Math.PI * g.v))); obBootF(ctx, e, toe, e[2] * hgt, c.boot, g.v >= 0 && g.v < 0.55);
        obLimb(ctx, [[a[0], a[1], 8.2 * a[2] * hgt], [b[0], b[1], 5.6 * b[2] * hgt], [lerp(b[0], e[0], 0.35), lerp(b[1], e[1], 0.35), 5.0 * b[2] * hgt], [e[0], e[1] - 3 * s, 3.6 * e[2] * hgt]], cl, { ink: 2.6 });
        const rr = 5.2 * b[2] * hgt, ux = e[0] - a[0], uy = e[1] - a[1], l = Math.hypot(ux, uy) || 1, px = -uy / l, py = ux / l; for (const [d, w] of [[-rr * 0.9, 0.9], [rr * 0.5, 0.7]]) line(ctx, [[b[0] - px * rr * w + ux / l * d, b[1] - py * rr * w + uy / l * d], [b[0] + ux / l * (d + rr * 0.45), b[1] + uy / l * (d + rr * 0.45)], [b[0] + px * rr * 0.4 * w + ux / l * d, b[1] + py * rr * 0.4 * w + uy / l * d]], 2.4, col(cl[2], 0.85)); line(ctx, [[lerp(a[0], b[0], 0.2), lerp(a[1], b[1], 0.2)], [b[0], b[1]], [lerp(b[0], e[0], 0.8), lerp(b[1], e[1], 0.8)]], 1.8, col(cl[1], 0.7)); };
    const arm = (k, cl, sk) => { const g = arms[k], a = J(g.sh), b = J(g.el), w = J(g.wr); obLimb(ctx, [[a[0], a[1], 6.6 * a[2] * hgt], [b[0], b[1], 4.6 * b[2] * hgt], [lerp(b[0], w[0], 0.86), lerp(b[1], w[1], 0.86), 3.5 * w[2] * hgt]], cl, { ink: 2.6, root: 1, cap: false });
        { const rr = 4.4 * b[2] * hgt, ux = w[0] - b[0], uy = w[1] - b[1], l = Math.hypot(ux, uy) || 1, nx = -uy / l, ny = ux / l; for (const d of [-0.5, 0.35]) line(ctx, [[b[0] + ux / l * rr * d + nx * rr * 0.9, b[1] + uy / l * rr * d + ny * rr * 0.9], [b[0] + ux / l * rr * (d + 0.5), b[1] + uy / l * rr * (d + 0.5)], [b[0] + ux / l * rr * (d + 0.2) - nx * rr * 0.3, b[1] + uy / l * rr * (d + 0.2) - ny * rr * 0.3]], 2.2, col(cl[2], 0.85));
          const e = [lerp(b[0], w[0], 0.87), lerp(b[1], w[1], 0.87)], rc = 3.2 * w[2] * hgt, band = (d0, d1, f, lw) => { poly(ctx, [[e[0] + nx * rc + ux / l * d0, e[1] + ny * rc + uy / l * d0], [e[0] + nx * rc + ux / l * d1, e[1] + ny * rc + uy / l * d1], [e[0] - nx * rc + ux / l * d1, e[1] - ny * rc + uy / l * d1], [e[0] - nx * rc + ux / l * d0, e[1] - ny * rc + uy / l * d0]]); ctx.fillStyle = f; ctx.fill(); ink(ctx, lw); }; band(-0.6 * w[2], 1.4 * w[2], '#cfcdc4', 1.5); band(-3.6 * w[2], -0.6 * w[2], cl[0], 2); }
        const fa = Math.atan2(w[1] - b[1], w[0] - b[0]), kh = 19 * w[2] * hgt / 256; KH.ks(ctx); const G = KH.hand({ x: w[0] - Math.cos(fa) * 1.4 * s, y: w[1] - Math.sin(fa) * 1.4 * s, s: kh, a: fa + (R.wrist ? R.wrist[k] || 0 : 0), roll: k ? -0.3 : 0.3, h: k ? 1 : -1, K: R.h < 150 ? 'k' : 'm', p: R.pose && R.pose[k] ? MRP[R.pose[k]] : MRP.grip }); if (c.jacket) { const rr = 4.2 * b[2] * hgt; poly(ctx, [[b[0] - rr * 0.7, b[1] - rr * 0.5], [b[0] + rr * 0.6, b[1] - rr * 0.75], [b[0] + rr * 0.75, b[1] + rr * 0.6], [b[0] - rr * 0.55, b[1] + rr * 0.7]]); ctx.fillStyle = '#4a3a2a'; ctx.fill(); ink(ctx, 1.6); } if (R.bag === k) gripBag(G); KH.draw(ctx, [{ G, S: sk, ink: 2 }], { lt: OBLD }); return { w, G }; };
    const gripBag = G => { const m = [G.jt(1, 0), G.jt(2, 0), G.jt(1, 1), G.jt(2, 1)], w = [(m[0][0] + m[1][0]) * 0.34 + (m[2][0] + m[3][0]) * 0.16, (m[0][1] + m[1][1]) * 0.34 + (m[2][1] + m[3][1]) * 0.16], sw = 0.36 * Math.sin(TAU * ph - 1.7) + 0.08 * Math.sin(TAU * ph * 2 - 2.4); ctx.save(); ctx.translate(w[0], w[1]); ctx.rotate(sw); ctx.scale(s * hgt * 0.96, s * hgt * 0.96); ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-6, 6.5); ctx.bezierCurveTo(-5, -5, 5, -5, 6, 6.5); ctx.stroke(); ctx.translate(0, 0.5); ctx.beginPath(); ctx.moveTo(-17, 6); ctx.quadraticCurveTo(0, 1, 17, 6); ctx.lineTo(21, 28); ctx.quadraticCurveTo(0, 33, -21, 28); ctx.closePath(); ctx.fillStyle = lg(ctx, -20, 0, 20, 30, [[0, '#6a4a34'], [0.5, '#3a2416'], [1, '#160c08']]); ctx.fill(); ctx.lineWidth = 3 / (s * hgt); ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#c8a860'; ctx.fillRect(-4, 5, 8, 5); line(ctx, [[-16, 12], [16, 12]], 1.2, 'rgba(255,220,180,0.4)'); ctx.restore(); };
    // far side first
    const coatFar = dim(c.coat), o = {}; o.far = arm(far, coatFar, R.skin); leg(far, dim(c.trou));
    // the coat tail streams out behind
    const flare = 1 + 0.32 * Math.sin(TAU * ph * 2 - 2.3), sway = 9 * hgt * Math.sin(TAU * ph - 2.0), wp = add(pel, up, 6 * hgt), T = [add(wp, R3, 15 * hgt), add(add(add(pel, H3, -36 * flare * hgt), R3, 27 * hgt + sway * 0.6), [0, 1, 0], -(22 - 16 * flare) * hgt), add(add(add(pel, H3, -46 * flare * hgt), R3, 4 * hgt + sway), [0, 1, 0], -(34 - 18 * flare) * hgt), add(add(add(pel, H3, -54 * flare * hgt), R3, -20 * hgt + sway), [0, 1, 0], -(14 - 16 * flare) * hgt), add(wp, R3, -15 * hgt)].map(J);
    if (c.tails !== false) { smoothPath(ctx, T, true, 0.3); ctx.fillStyle = cm(c.coat[0], c.coat[2], 0.45); ctx.fill(); ink(ctx, 3); for (const i of [1, 3]) line(ctx, [[lerp(T[0][0], T[4][0], 0.5), lerp(T[0][1], T[4][1], 0.5)], T[i]], 2.4, col(c.coat[2], 0.8)); }
    leg(near, c.trou);
    // body of the coat
    const body = [add(add(neck, R3, 8 * hgt), up, 2), add(add(neck, R3, 21 * hgt), up, -7 * hgt), add(add(chest, R3, 17 * hgt), H3, 3 * hgt), add(add(pel, up, 14 * hgt), R3, 13 * hgt), add(add(pel, R3, 15 * hgt), up, (c.jacket ? 3 : -12) * hgt), add(add(pel, H3, 5 * hgt), up, (c.jacket ? 0 : -16) * hgt), add(add(pel, R3, -15 * hgt), up, (c.jacket ? 3 : -12) * hgt), add(add(pel, up, 14 * hgt), R3, -13 * hgt), add(add(chest, R3, -17 * hgt), H3, 3 * hgt), add(add(neck, R3, -21 * hgt), up, -7 * hgt), add(add(neck, R3, -8 * hgt), up, 2)].map(J);
    smoothPath(ctx, body, true, 0.3); ctx.fillStyle = lg(ctx, J(add(neck, R3, 22))[0], 0, J(add(neck, R3, -22))[0], 0, [[0, c.coat[0]], [1, c.coat[0]]]); ctx.fill(); ctx.save(); smoothPath(ctx, body, true, 0.3); ctx.clip();
    const shade = J(add(chest, H3, 0)); ctx.fillStyle = col(c.coat[2], 0.6); ellipse(ctx, shade[0] + 17 * s * hgt, shade[1] + 8 * s, 14 * s * hgt, 42 * s * hgt, 0.3); ctx.fill(); ctx.fillStyle = col(c.coat[1], 0.4); ellipse(ctx, shade[0] - 17 * s * hgt, shade[1] - 10 * s, 8 * s * hgt, 30 * s * hgt, 0.3); ctx.fill(); ctx.restore(); smoothPath(ctx, body, true, 0.3); ink(ctx, 3.4);
    // shirt front, cravat, buttons
    const fr = H3, q = (up_, side, out) => J(add(add(add(pel, up, up_ * hgt), R3, side * hgt), fr, out * hgt));
    // the lamp behind them catches one edge; the coat is open over a waistcoat
    ctx.save(); smoothPath(ctx, body, true, 0.3); ctx.clip(); { const lx = Math.min(...body.map(p => p[0])), w = 13 * s * hgt; ctx.fillStyle = lg(ctx, lx, 0, lx + w, 0, [[0, 'rgba(255,196,130,0.40)'], [1, 'rgba(255,196,130,0)']]); ctx.fillRect(lx - 4, 0, w + 8, 1920); for (const sg of [1, -1]) line(ctx, [q(34, sg * 14, 5), q(24, sg * 10, 8), q(16, sg * 9, 9)], 2.6, col(c.coat[2], 0.9)); } ctx.restore();
    if (c.jacket) {      // a working boy: an outgrown jacket done up with what buttons it has, a patch, a frayed edge
        line(ctx, [q(52, 4, 9), q(30, 1, 13), q(3, 0, 10)], 2.6, col(c.coat[2], 1)); for (const h of [28, 15]) { const b = q(h, 2.4, 12.6); ctx.fillStyle = '#2a2018'; ellipse(ctx, b[0], b[1], 1.3 * s * hgt, 1.3 * s * hgt); ctx.fill(); }
        poly(ctx, [q(16, -12, 8), q(17, -4, 12), q(7, -4.5, 11.5), q(6, -12.5, 7)]); ctx.fillStyle = '#4a3a28'; ctx.fill(); ink(ctx, 1.6);
        for (let i = -6; i <= 6; i += 2) line(ctx, [q(2, i * 2.2, 10), q(-2.5 - (i % 4 ? 0 : 1.5), i * 2.2 + 1, 10)], 1.8, col(c.coat[2], 0.9));
    } else {
    poly(ctx, [q(38, 7, 12), q(22, 7.5, 12), q(5, 5.5, 11), q(1, 0, 12.6), q(5, -5.5, 11), q(22, -7.5, 12), q(38, -7, 12), q(34, 0, 13.6)]); ctx.fillStyle = c.vest || cm(c.coat[0], '#8a6a4a', 0.35); ctx.fill(); ink(ctx, 2);
    poly(ctx, [q(52, 5, 8), q(34, 0, 13), q(52, -5, 8)]); ctx.fillStyle = '#d8d6d0'; ctx.fill(); ink(ctx, 2.2);
    line(ctx, [q(34, 0, 13.4), q(12, 0, 12), q(-10, 0, 10)], 2.4, col(c.coat[2], 1)); for (const h of [28, 19, 10]) { const b = q(h, 2.6, 13); ctx.fillStyle = '#c8b48a'; ellipse(ctx, b[0], b[1], 1.2 * s * hgt, 1.2 * s * hgt); ctx.fill(); ink(ctx, 1.4); }
    for (const sg of [1, -1]) { poly(ctx, [q(53, sg * 6, 9.5), q(47, sg * 11, 10), q(43.5, sg * 7.5, 11.5), q(41.5, sg * 10.5, 11), q(20, sg * 3.6, 14), q(40, sg * 3.4, 13)]); ctx.fillStyle = cm(c.coat[0], c.coat[1], 0.55); ctx.fill(); ink(ctx, 2.2); line(ctx, [q(2, sg * 5.5, 11), q(1, sg * 13, 8)], 3.6, col(c.coat[2], 0.95)); }
    if (c.tails !== false) line(ctx, [q(17, 0, 14), q(12, 3, 13.6), q(14.5, 7, 12.6)], 1.1 * s * hgt, '#d0ac64');
    }
    // neck and head
    const nb = J(add(neck, up, -2)), hd = J(headC), hsz = 23 * hd[2] * hgt / 440 * (R.hk || 1.06), yaw = clamp(Math.atan2(hx, -hz), -0.7, 0.7) + (R.look || 0), roll = -hx * 0.10 + 0.05 * Math.sin(TAU * ph * 2) + (R.roll || 0);
    obLimb(ctx, [[nb[0], nb[1], 5 * s * hgt], [hd[0], hd[1] + 7 * s * hgt, 4.6 * s * hgt]], [cm(R.skin.base, R.skin.dark, 0.2), R.skin.light, R.skin.dark], { ink: 2.2 });
    const face = Object.assign({ yaw, pitch: R.pitch ?? 0.16, roll, breath: Math.sin(t * 16) }, R.face), hg = { x: hd[0], y: hd[1] - 2 * s * hgt, hsz, face };
    dsHead(ctx, R.head, hg.x, hg.y, hsz, face, OBLT, t);
    if (R.specs) obSpecs(ctx, hg);
    if (c.jacket) { poly(ctx, [q(56, -8, 8), q(55, 8, 8), q(45, 4, 12), q(36, 1, 13.5), q(46, -5, 11)]); ctx.fillStyle = '#8a3428'; ctx.fill(); ink(ctx, 2); const kn = q(52, 1.5, 12.5); ellipse(ctx, kn[0], kn[1], 2.6 * s * hgt, 2.1 * s * hgt); ctx.fillStyle = '#a8483a'; ctx.fill(); ink(ctx, 1.8); line(ctx, [q(50, 1, 13), q(41, 4.5, 13)], 2.2 * s * hgt, '#7a2c22'); }
    else {      // a high collar with its points up, and a black cravat wound twice round it
        for (const sg of [1, -1]) { poly(ctx, [q(60, sg * 6.6, 6.5), q(53.5, sg * 8, 8.5), q(52, sg * 1.2, 11.5)]); ctx.fillStyle = '#e8e6de'; ctx.fill(); ink(ctx, 1.8); }
        poly(ctx, [q(55, -7.6, 8), q(53.6, 0, 11.6), q(55, 7.6, 8), q(49, 7.2, 9), q(47.4, 0, 12), q(49, -7.2, 9)]); ctx.fillStyle = '#1c1a24'; ctx.fill(); ink(ctx, 2); line(ctx, [q(52.4, -6.6, 9), q(50.6, 0, 12), q(52.4, 6.6, 9)], 1.6, 'rgba(150,150,180,0.55)');
        for (const sg of [1, -1]) { poly(ctx, [q(48.6, sg * 0.6, 12.4), q(49.6, sg * 4.6, 12), q(44.4, sg * 3.6, 12.6)]); ctx.fillStyle = '#242230'; ctx.fill(); ink(ctx, 1.6); } const kn = q(48.8, 0, 12.8); ellipse(ctx, kn[0], kn[1], 1.9 * s * hgt, 1.7 * s * hgt); ctx.fillStyle = '#2c2a38'; ctx.fill(); ink(ctx, 1.6); }
    if (R.hat) R.hat(ctx, hg, Math.sin(TAU * ph * 2 - 0.8));
    o.near = arm(near, c.coat, R.skin);
    return { o, J, arms, near };
}
// a tall silk hat (or the constable's stovepipe): it sits on the head and lags a little behind it
function obTopHat(ctx, h, lag = 0, o = {}) {
    const k = h.hsz, c = o.c || ['#1c1a20', '#56525e', '#08070a'], tall = o.tall || 230, sn = obHP(h, 0, -168, 40);
    ctx.save(); ctx.translate(sn[0], sn[1] + lag * 7 * k); ctx.rotate((h.face.roll || 0) + lag * 0.03 - (h.face.yaw || 0) * 0.06); ctx.scale(k, k);
    ctx.beginPath(); ctx.ellipse(0, 0, 214, 40, 0, 0, TAU); ctx.fillStyle = c[0]; ctx.fill(); ink(ctx, 9);
    ctx.beginPath(); ctx.moveTo(-142, -6); ctx.bezierCurveTo(-136, -90, -128, -170, -140, -tall); ctx.quadraticCurveTo(0, -tall - 46, 140, -tall); ctx.bezierCurveTo(128, -170, 136, -90, 142, -6); ctx.quadraticCurveTo(0, 30, -142, -6); ctx.closePath(); ctx.fillStyle = lg(ctx, -140, 0, 140, 0, [[0, c[0]], [0.22, c[1]], [0.34, c[0]], [0.8, c[2]], [1, c[0]]]); ctx.fill(); ink(ctx, 9);
    ctx.beginPath(); ctx.ellipse(0, -tall - 2, 140, 24, 0, 0, TAU); ctx.fillStyle = c[0]; ctx.fill(); ink(ctx, 6);
    ctx.beginPath(); ctx.moveTo(-140, -40); ctx.quadraticCurveTo(0, -8, 140, -40); ctx.lineTo(141, -8); ctx.quadraticCurveTo(0, 26, -141, -8); ctx.closePath(); ctx.fillStyle = o.band || '#33222a'; ctx.fill(); ink(ctx, 4);
    ctx.restore();
}
function obShotO4(ctx, t) {
    const f = (t - bt(59)) * 60, u = f / 60 / (bt(61) - bt(59));
    if (!OBSTREET) { OBSTREET = obStreetPaint(); OBNEAR4 = obStreetNear(); }
    const push = smooth(span(f, 0, 53)), z = 1.0 + 0.04 * push;
    ctx.save(); ctx.translate(540, 700); ctx.scale(z, z); ctx.translate(-540, -700);
    ctx.drawImage(OBSTREET, 0, 0);
    // the mill's smoke, and the lamp that nobody has turned down
    for (let i = 0; i < 6; i++) { const a = (t * 0.35 + i / 6) % 1; vapour(ctx, 586 + a * 110 + 8 * Math.sin(a * 6), 72 - a * 56, 40 + a * 110, 30 + a * 70, a, i + 2, 0.2 + 0.7 * a, 0.5 * (1 - a)); }
    { const fl = 1 + 0.06 * Math.sin(t * 23) + 0.04 * Math.sin(t * 37); glow(ctx, 356, 228, 190 * fl, '#ffb860', 0.30); }
    // fog lying between the house fronts, on the move
    for (let i = 0; i < 9; i++) { const a = (t * 0.07 + i * 0.113) % 1, sd = i % 2 ? 1 : -1, Y = 300 + 46 * (i % 4) + 20 * Math.sin(t * 0.7 + i); vapour(ctx, 540 + sd * (50 + 130 * hash(i * 3)) - sd * a * 90, Y, 110 + 60 * hash(i), 42 + 24 * a, a, i + 9, 0.3 + 0.5 * a, 0.34 * Math.sin(Math.PI * a)); }
    // the people who call from their doors
    const caller = (X, Z, dir, o) => { const g = obPr(X, 0, Z), s = g[2], call = 0.5 + 0.5 * Math.sin(t * 9 + o.ph), wave = Math.sin(t * 11 + o.ph * 2);
        obShadow(ctx, g[0], g[1], 30 * s, 8 * s, 0.6);
        const S = { s, dir, hip: [g[0], g[1] - 90 * s], a0: 0.10 + 0.06 * call, bend: 0.12, len: 48, prof: o.w ? OBPROF.wom : OBPROF.man, K: o.w ? 'f' : 'm', sleeve: 'long', skin: o.skin, cuff: false, cloth: o.cl, seed: 2,
            armN: (sp) => ({ W: [g[0] + dir * (32 + 10 * wave) * s, g[1] - (158 + 16 * wave) * s], a: -Math.PI / 2 + dir * (0.3 + 0.35 * wave), roll: 2.8, pose: 'open', pref: [-dir * 0.3, 1] }), armF: (sp) => ({ W: [g[0] + dir * 24 * s, g[1] - 92 * s], a: dir > 0 ? 1.2 : 1.9, roll: 0.3, pose: 'soft' }),
            head: { id: o.id, k: 1.12, face: { open: 0.18 + 0.4 * call, browIn: 0.9, browPinch: 0.3, lidU: 1.15, lookX: dir * 0.4 }, yaw: 0.45, neck: -0.04 } };
        if (o.w) S.skirt = { y: g[1], w: 46 }; else { S.feet = [{ x: g[0] + dir * 8 * s, y: g[1] - 8 * s }, { x: g[0] - dir * 10 * s, y: g[1] - 9 * s }]; }
        obSide(ctx, t, S); };
    caller(84, 1150, -1, { id: 'obold', ph: 2.1, skin: SKD.obold, cl: { shirt: ['#cac6bc', '#e8e4da', '#64626a'], vest: ['#44382c', '#6c5a46', '#1a120c'], trou: ['#3a3a44', '#5c5c6a', '#141418'], boot: ['#241a16', '#503a2e', '#0c0806'] } });
    caller(-88, 650, 1, { w: 1, id: 'obwife', ph: 0, skin: SKD.obwife, cl: { shirt: ['#6e4a50', '#98707a', '#2c1c22'], apron: ['#c9c5ba', '#e4e0d6', '#706c64'] } });
    // second doctor, behind; then the first with the boy hauling him on
    obRunner(ctx, t, u, { x0: -18, z0: 700, x1: -40, z1: 505, h: 171, off: 70, head: 'obdr2', specs: 1, skin: SKD.obdr, c: { coat: ['#3a3436', '#625a5e', '#141012'], vest: '#4a3a34', trou: ['#4a4a52', '#6c6c76', '#18181c'], boot: ['#1c1412', '#4a362c', '#080504'] }, bag: 1,
        face: { open: 0.22, press: 0.1, browPinch: 0.55, browIn: 0.3, lidU: 1.02, lookX: -0.25, lookY: 0.25 }, hat: (c, h, l) => obTopHat(c, h, l, { tall: 250 }) });
    const D = { x0: 52, z0: 474, x1: 2, z1: 346, h: 176 }, dx = D.x1 - D.x0, dz = D.z1 - D.z0, ln = Math.hypot(dx, dz), hxx = dx / ln, hzz = dz / ln;
    const bx = D.x0 + dx * u - 42, bz = D.z0 + dz * u - 20;
    // where the boy's hand has him: the doctor's right cuff, between the two of them
    const held = [(bx + D.x0 + dx * u) / 2 - 2, 97, (bz + D.z0 + dz * u) / 2 - 4];
    obRunner(ctx, t, u, Object.assign({}, D, { head: 'obdr1', skin: SKD.obdr, c: { coat: ['#2a2836', '#57546a', '#0c0b12'], vest: '#5a4632', trou: ['#53505a', '#787582', '#1e1c22'], boot: ['#1c1412', '#4a362c', '#080504'] }, bag: 0, arm: [null, (sh) => held], pose: [null, 'soft'],
        face: { open: 0.14, press: 0.25, browPinch: 0.75, browIn: 0.15, lidU: 0.98, lidL: 0.2, lookX: -0.45, lookY: 0.3 }, hat: (c, h, l) => obTopHat(c, h, l, { tall: 258 }) }));
    obRunner(ctx, t, u, { x0: bx - dx * u, z0: bz - dz * u, x1: bx + dx * (1 - u), z1: bz + dz * (1 - u), h: 128, off: 31, lean: 0.30, head: 'boy', skin: SKD.olive, hk: 1.34, c: { coat: ['#7a5c3a', '#a4825c', '#32230f'], vest: '#4a3626', trou: ['#4c5058', '#70747e', '#1c1e24'], boot: ['#2a1c14', '#5a4030', '#0e0806'], tails: false, jacket: true }, hat: (c2, h) => obBoyCap(c2, h), arm: [(sh) => { const d = [held[0] - sh[0], held[1] - sh[1], held[2] - sh[2]], l = Math.hypot(d[0], d[1], d[2]) || 1; return [held[0] - d[0] / l * 7.5, held[1] - d[1] / l * 7.5 + 1, held[2] - d[2] / l * 7.5]; }, null], wrist: [0, 0],
        look: 0.75, roll: -0.08, pitch: -0.05, face: { open: 0.35, browIn: 0.95, browPinch: 0.3, lidU: 1.2, lookX: 0.6, lookY: -0.2, sad: 0.3 }, pose: ['grip', 'soft'] });
    obMotes(ctx, t, 26, 0, 200, 1080, 1100, 0.2, 13); ctx.restore();
    ctx.drawImage(OBNEAR4, -10 * push, 0);
    obCold(ctx, 0.22);
}

// ================================================================ O5 · the constable finds him (bt61-64)
let OBKIT = null;
const OBTABLE = 1196;
function obKitchenPaint() {
    const c = mkCanvas(1080, 1920), x = c.getContext('2d');
    x.fillStyle = lg(x, 0, 0, 1080, 0, [[0, '#565a68'], [0.5, '#4c4a54'], [1, '#2a262e']]); x.fillRect(0, 0, 1080, 1920);
    const r = rngFrom(51); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r() < 0.55 ? '18,16,28' : '170,176,190'},${0.05 + 0.08 * r()})`; ellipse(x, r() * 1080, r() * 1500, 2 + r() * 24, 1 + r() * 10, r() * 3); x.fill(); }
    pcPlank(x, 0, 96, 1080, 44, ['#2e1e14', '#54382a', '#120a06'], 53);
    // the open door and the yard beyond it
    x.save(); x.beginPath(); x.rect(92, 236, 420, 1100); x.clip(); x.fillStyle = lg(x, 0, 236, 0, 900, [[0, '#e8eef4'], [1, '#9eacc0']]); x.fillRect(92, 236, 420, 1100); mtBrick(x, 92, 640, 420, 700, 1.15, { seed: 12, kind: 'soot' }); x.fillStyle = 'rgba(170,184,208,0.55)'; x.fillRect(92, 236, 420, 1100); x.fillStyle = 'rgba(80,90,116,0.55)'; x.fillRect(360, 330, 40, 320); x.fillRect(150, 470, 90, 180); x.restore();
    for (const [X, w] of [[60, 34], [510, 34]]) pcPlank(x, X, 210, w, 1130, ['#4a3222', '#76563a', '#1a0e08'], 55 + X, true); pcPlank(x, 52, 196, 500, 46, ['#4a3222', '#76563a', '#1a0e08'], 57);
    // the door itself, swung inward
    poly(x, [[60, 240], [-60, 180], [-60, 1430], [60, 1330]]); x.fillStyle = '#3a2a22'; x.fill(); ink(x, 4); for (const X of [-20, 24]) line(x, [[X, 220], [X, 1390]], 3, 'rgba(14,8,6,0.8)');
    // the chimney breast and the cold range
    x.fillStyle = '#4a424a'; x.fillRect(640, 300, 440, 1100); ink(x, 4); x.strokeRect(640, 300, 440, 1100); mtBrick(x, 660, 720, 400, 160, 1.4, { seed: 6, kind: 'soot' }); x.fillStyle = '#100d14'; x.fillRect(690, 900, 340, 400); x.strokeStyle = INK; x.lineWidth = 6; x.strokeRect(690, 900, 340, 400); x.strokeStyle = '#3c3e4c'; x.lineWidth = 11; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(730 + i * 44, 1070); x.lineTo(730 + i * 44, 1220); x.stroke(); } x.beginPath(); x.moveTo(710, 1070); x.lineTo(1012, 1070); x.stroke(); x.fillStyle = '#8a8a92'; ellipse(x, 860, 1256, 140, 22); x.fill();
    pcPlank(x, 610, 640, 480, 46, ['#38241a', '#60422c', '#160c08'], 59); for (const [X, h, w, cc] of [[650, 130, 30, '#b9b2a0'], [720, 70, 70, '#7e8aa4'], [830, 96, 54, '#b4aa98'], [936, 150, 24, '#7a6434'], [990, 84, 60, '#8e9ab0']]) { x.fillStyle = cc; x.beginPath(); x.roundRect(X, 640 - h, w, h, 12); x.fill(); ink(x, 3); line(x, [[X + 8, 640 - h + 10], [X + 8, 628]], 4, 'rgba(255,255,255,0.35)'); }
    // shelf with jars of sweets he never sold
    pcPlank(x, 556, 420, 300, 26, ['#38241a', '#60422c', '#160c08'], 63); pcJar(x, 610, 422, 72, 134, { seed: 4, kind: 1, fill: 0.5 }); pcJar(x, 696, 422, 84, 150, { seed: 9, kind: 2, fill: 0.7 }); pcJar(x, 790, 422, 66, 118, { seed: 2, kind: 3, fill: 0.4 });
    // flags
    x.fillStyle = lg(x, 0, 1330, 0, 1920, [[0, '#33303a'], [1, '#5a5660']]); x.fillRect(0, 1330, 1080, 590); x.strokeStyle = 'rgba(10,8,14,0.7)'; x.lineWidth = 4; for (let i = -7; i <= 7; i++) { x.beginPath(); x.moveTo(470 + i * 80, 1330); x.lineTo(470 + i * 270, 1920); x.stroke(); } for (const y of [1400, 1520, 1700]) { x.beginPath(); x.moveTo(0, y); x.lineTo(1080, y); x.stroke(); }
    for (const [a, b] of [[[622, 1490], [596, 1842]], [[990, 1490], [1016, 1842]], [[690, 1470], [682, 1760]], [[926, 1470], [936, 1760]]]) { obShadow(x, b[0], b[1] + 4, 44, 12, 0.6); obLimb(x, [[a[0], a[1], 20], [b[0], b[1], 14]], ['#38231a', '#5e3f2c', '#140a05'], { n: 6 }); }
    line(x, [[610, 1680], [1004, 1680]], 15, '#1a0e08'); line(x, [[610, 1677], [1004, 1677]], 7, '#4a3020');
    obSpiltJug(x);
    x.save(); x.globalCompositeOperation = 'screen'; poly(x, [[92, 260], [512, 260], [1080, 1420], [300, 1560]]); x.fillStyle = lg(x, 250, 300, 800, 1400, [[0, 'rgba(190,210,244,0.22)'], [1, 'rgba(190,210,244,0)']]); x.fill(); x.restore();
    return c;
}
function obChairBack(ctx) { const wood = ['#3a241a', '#64442e', '#160b06']; for (const [a, b] of [[[598, 1500], [636, 862]], [[1014, 1500], [978, 846]]]) obLimb(ctx, [[a[0], a[1], 24], [b[0], b[1], 19]], wood, { n: 8 }); for (const X of [716, 806, 896]) obLimb(ctx, [[X, 1300, 11], [X - 2, 872, 9]], wood, { n: 8 }); obLimb(ctx, [[626, 868, 26], [710, 836, 34], [806, 828, 36], [900, 834, 34], [990, 856, 26]], wood, { n: 6 }); }
let OBTBL = null;
function obTablePaint() {
    const cv = mkCanvas(1080, 1920), ctx = cv.getContext('2d');
    poly(ctx, [[-20, OBTABLE - 30], [590, OBTABLE - 14], [668, OBTABLE + 190], [-20, OBTABLE + 214]]); ctx.fillStyle = lg(ctx, 0, OBTABLE - 30, 0, OBTABLE + 200, [[0, '#3c281e'], [1, '#7c5840']]); ctx.fill(); ink(ctx, 4);
    ctx.save(); ctx.clip(); const r = rngFrom(8); for (let i = 0; i < 70; i++) { const X = r() * 660, Y = OBTABLE - 30 + r() * 230; line(ctx, [[X, Y], [X + 40 + r() * 90, Y + (r() - 0.5) * 5]], 1 + r() * 2, r() < 0.6 ? 'rgba(30,16,10,0.45)' : 'rgba(255,224,196,0.2)'); } ctx.restore();
    pcPlank(ctx, -20, OBTABLE + 196, 690, 48, ['#4a2e1e', '#7a5438', '#1c0e08'], 65); pcPlank(ctx, 36, OBTABLE + 244, 62, 600, ['#3a2418', '#62442c', '#140a04'], 66, true); pcPlank(ctx, 560, OBTABLE + 240, 56, 600, ['#2c1a10', '#4c3220', '#100804'], 67, true);
    // two shallow trays lined with brown paper; the sweets in rows, every one the same black and cream swirl
    const tray = (x0, y0, w, h, cols, rows, rr, seed, sk) => { obShadow(ctx, x0 + w / 2 + 16, y0 + h + 16, w * 0.62, 20, 0.6); const top = [[x0 + 12, y0], [x0 + w - 12, y0 + 4], [x0 + w + sk, y0 + h], [x0 + sk - 12, y0 + h]]; poly(ctx, top); ctx.fillStyle = '#2a190e'; ctx.fill(); ink(ctx, 3.6);
        poly(ctx, [[x0 + 24, y0 + 8], [x0 + w - 24, y0 + 11], [x0 + w + sk - 14, y0 + h - 7], [x0 + sk + 2, y0 + h - 7]]); ctx.fillStyle = lg(ctx, 0, y0, 0, y0 + h, [[0, '#6e5436'], [1, '#98764c']]); ctx.fill(); ink(ctx, 2);
        const q = rngFrom(seed); for (let row = 0; row < rows; row++) for (let i = 0; i < cols; i++) { const u = (i + 0.5) / cols, v = (row + 0.5) / rows, x = x0 + 14 + (w - 28) * u + sk * v + (q() - 0.5) * 5, y = y0 + 6 + (h - 20) * v + (q() - 0.5) * 4; ctx.fillStyle = 'rgba(10,4,2,0.62)'; ellipse(ctx, x + 5, y + rr * 0.42, rr * 1.02, rr * 0.82); ctx.fill(); pcCandySprite(ctx, x, y, rr, (i * 5 + row * 3 + seed) % 12, PCBATCH, q() * 6); }
        poly(ctx, [[x0 + sk - 12, y0 + h], [x0 + w + sk, y0 + h], [x0 + w + sk - 4, y0 + h + 22], [x0 + sk - 8, y0 + h + 22]]); ctx.fillStyle = lg(ctx, 0, y0 + h, 0, y0 + h + 22, [[0, '#9a6e44'], [1, '#341c0c']]); ctx.fill(); ink(ctx, 3); };
    tray(28, OBTABLE - 34, 292, 108, 5, 2, 27, 3, 10); tray(236, OBTABLE + 84, 336, 120, 5, 2, 32, 9, 24);
    pcBag(ctx, 108, OBTABLE + 178, 0.62, { open: 0.7, fill: 0.9, a: -0.2, seed: 6 });
    return cv;
}
function obTableSweets(ctx, t, glint) {
    if (!OBTBL) OBTBL = obTablePaint(); ctx.drawImage(OBTBL, 0, 0);
    // the lantern finds the sugar: a small hard spark on one sweet after another
    if (glint > 0) for (let i = 0; i < 7; i++) { const x = [86, 205, 262, 330, 395, 462, 528][i], y = OBTABLE + [-18, 30, -12, 104, 160, 110, 162][i], a = glint * Math.pow(Math.max(0, Math.sin(t * 5.2 + i * 2.4)), 6); if (a < 0.02) continue; ctx.fillStyle = `rgba(255,246,214,${a})`; const q = 11 * a + 3; ctx.beginPath(); ctx.moveTo(x, y - q); ctx.quadraticCurveTo(x + 1, y - 1, x + q, y); ctx.quadraticCurveTo(x + 1, y + 1, x, y + q); ctx.quadraticCurveTo(x - 1, y + 1, x - q, y); ctx.quadraticCurveTo(x - 1, y - 1, x, y - q); ctx.fill(); }
}
// on the flags: the jug he knocked over reaching for water, and what ran out of it
function obSpiltJug(x) {
    const q = rngFrom(29), pud = [[196, 1806], [250, 1772], [330, 1786], [420, 1766], [500, 1800], [556, 1838], [498, 1866], [420, 1850], [352, 1888], [262, 1868], [206, 1846]];
    smoothPath(x, pud, true, 0.4); x.fillStyle = lg(x, 200, 1770, 520, 1880, [[0, 'rgba(150,170,206,0.55)'], [0.5, 'rgba(34,40,62,0.7)'], [1, 'rgba(120,140,180,0.45)']]); x.fill(); x.strokeStyle = 'rgba(214,226,250,0.55)'; x.lineWidth = 2.6; x.stroke();
    for (const [a, b, c, d] of [[250, 1800, 330, 1812], [372, 1852, 452, 1838], [430, 1788, 472, 1800]]) line(x, [[a, b], [(a + c) / 2, (b + d) / 2 - 5], [c, d]], 3, 'rgba(236,244,255,0.6)');
    for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(176,196,232,0.65)'; ellipse(x, 430 + q() * 190, 1760 + q() * 130, 3 + 6 * q(), 2 + 3 * q()); x.fill(); }
    obShadow(x, 172, 1832, 130, 30, 0.7);
    x.save(); x.translate(170, 1780); x.rotate(1.82);
    x.strokeStyle = INK; x.lineWidth = 26; x.beginPath(); x.arc(-44, -18, 42, 2.2, 5.4); x.stroke(); x.strokeStyle = '#8a6a48'; x.lineWidth = 17; x.stroke();
    const body = () => { x.beginPath(); x.moveTo(-30, -92); x.lineTo(30, -92); x.quadraticCurveTo(24, -62, 30, -52); x.bezierCurveTo(78, -20, 74, 58, 44, 88); x.lineTo(-44, 88); x.bezierCurveTo(-74, 58, -78, -20, -30, -52); x.quadraticCurveTo(-24, -62, -30, -92); x.closePath(); };
    body(); x.fillStyle = lg(x, -70, 0, 70, 0, [[0, '#d2b88e'], [0.45, '#a88a62'], [1, '#4a3420']]); x.fill(); x.save(); body(); x.clip(); x.fillStyle = 'rgba(80,44,20,0.85)'; x.fillRect(-90, -100, 180, 72); line(x, [[-34, -10], [-38, 48]], 8, 'rgba(255,244,214,0.5)'); x.restore(); body(); ink(x, 4);
    ellipse(x, 0, -92, 30, 11); x.fillStyle = '#1a100a'; x.fill(); ink(x, 3.4); x.restore();
}
const OBPC = { head: 'obpc', torso: 'coat', sleeve: 'long', K: 'm', skin: SKD.obpc, w: 0.98, col: { coat: ['#232e50', '#47588a', '#0b1022'], vest: ['#232e50', '#47588a', '#0b1022'], tie: ['#14141c', '#32323e', '#060608'], cuff: ['#232e50', '#47588a', '#0b1022'] } };
const OBSICK = { head: 'obbilly', torso: 'vest', sleeve: 'roll', tie: false, K: 'm', skin: SKD.obbilly, col: { shirt: ['#c6c3bc', '#e4e1da', '#64626e'], vest: ['#2f4634', '#567256', '#121e16'], apron: ['#8c887c', '#b0ac9e', '#4a463c'] } };
const OB5P = { x: 318, y: 1190, k: 0.86 }, OB5S = { x: 768, y: 1508, k: 1.0 };
const ob5p = (x, y) => [(x - OB5P.x) / OB5P.k, (y - OB5P.y) / OB5P.k], ob5s = (x, y) => [(x - OB5S.x) / OB5S.k, (y - OB5S.y) / OB5S.k];
let OBQ5 = null;
// a fist shut on a handful of cloth
MRP.obfist = { f: [[-0.03, 1.10, 1.40, 0.80], [0, 1.18, 1.48, 0.82], [0.03, 1.26, 1.48, 0.82], [0.07, 1.34, 1.42, 0.78]], th: [0.42, 0.76, 0.52, 0.45, 0.50] };
// fingers hooked through the lantern's ring, the thumb shut on them
MRP.obhook = { f: [[-0.04, 0.95, 1.20, 0.65], [0, 1.05, 1.30, 0.70], [0.04, 1.15, 1.32, 0.70], [0.09, 1.22, 1.28, 0.68]], th: [0.36, 0.78, 0.45, 0.42, 0.50] };
function obQ5() {
    if (OBQ5) return OBQ5;
    // the constable: lantern up, then down toward the table; eyes to the sweets and back
    // the look has to read from across a room: to the man (26 frames), down to the trays with chest, head and lantern, held, and snapped back on the clap
    const P = {
        body: obT(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[-4, -14, -4, -0.016, 0.16, 0, 8], [8, 6, 0, 0.012, 0.22, 0, 8], [22, 12, 4, 0.020, 0.26, 0, 4], [30, 12, 4, 0.020, 0.24, 0, 2], [42, -18, 30, -0.028, -0.16, 0, -4], [53, -20, 32, -0.030, -0.18, 0, -4], [61, 12, 0, 0.026, 0.26, 4, 2], [80, 14, -2, 0.028, 0.28, 6, 2], [86, 14, -2, 0.028, 0.28, 6, 2]]),
        head: obT(['x', 'y', 's'], [[-4, 0, 0, 1], [20, 10, 6, 1.0], [30, 12, 2, 1], [40, -30, 42, 1.02], [53, -32, 48, 1.02], [56, -28, 42, 1.02], [62, 16, -6, 1.03], [80, 18, -4, 1.035], [86, 18, -4, 1.035]]),
        look: obT(['yaw', 'pitch', 'roll'], [[-4, 0.40, 0.06, 0.0], [14, 0.48, 0.14, 0.03], [29, 0.46, 0.14, 0.03], [34, 0.04, 0.34, 0.0], [39, -0.40, 0.52, -0.06], [53, -0.42, 0.57, -0.07], [56, -0.30, 0.46, -0.05], [62, 0.54, 0.16, 0.06], [70, 0.50, 0.18, 0.08], [86, 0.50, 0.18, 0.08]]),
        eyes: obT(['lx', 'ly'], [[0, 0.62, 0.25], [14, 0.66, 0.35], [26, 0.62, 0.35], [29.5, -0.70, 0.75], [37, -0.75, 0.80], [43, -0.45, 0.85], [48, -0.75, 0.80], [53, -0.68, 0.75], [56.5, 0.76, 0.28], [70, 0.70, 0.34], [86, 0.70, 0.34]]),
        face: mrFaces([[-4, { lidU: 1.05, browOut: 0.2, press: 0.2 }], [10, { lidU: 1.0, browIn: 0.35, browOut: 0.15, open: 0.06 }], [24, { lidU: 1.0, browIn: 0.65, browPinch: 0.25, press: 0.25, sad: 0.15 }], [30, { lidU: 1.1, browIn: 0.4, press: 0.2 }], [37, { lidU: 1.32, browIn: 0.35, browOut: 0.6, open: 0.10 }], [47, { lidU: 1.12, lidL: 0.3, browPinch: 0.75, browIn: 0.1, press: 0.55 }], [53, { lidU: 1.08, lidL: 0.3, browPinch: 0.85, browIn: 0.0, press: 0.6 }],
            [60, { lidU: 1.25, browIn: 0.0, browPinch: 1.0, press: 0.75, pupil: 0.75 }], [68, { lidU: 1.05, lidL: 0.35, browIn: -0.25, browPinch: 1.0, press: 0.95, nose: 0.25, pupil: 0.75 }], [86, { lidU: 1.05, lidL: 0.35, browIn: -0.25, browPinch: 1.0, press: 0.95, nose: 0.2, pupil: 0.75 }]]),
        blinks: [21, 54.5], seed: 3 };
    const q = (x, y, z, a, roll, pitch, pose, f) => { const p = ob5p(x, y); return [f, p[0], p[1], z, a, roll, pitch, pose]; };
    P.L = seHand([q(474, 708, 200, 3.06, -1.3, 0.2, 'obhook', -4), q(474, 712, 200, 3.06, -1.3, 0.2, 'obhook', 12), q(462, 744, 200, 3.04, -1.3, 0.2, 'obhook', 26), q(456, 752, 200, 3.04, -1.3, 0.2, 'obhook', 33), q(268, 966, 260, 3.0, -1.2, 0.3, 'obhook', 46), q(256, 978, 260, 2.95, -1.2, 0.3, 'obhook', 53), q(366, 912, 250, 3.05, -1.2, 0.3, 'obhook', 64), q(378, 910, 250, 3.05, -1.2, 0.3, 'obhook', 86)], -1, { what: 'pinch', live: 0.006, pole: [0.55, 1, -0.2] });
    // his other hand hangs by the coat, and closes when he understands
    const hang = seHand([[-4, -236, 26, 20, 1.64, -0.35, 0.05, 'rest'], [34, -236, 26, 20, 1.64, -0.35, 0.05, 'rest'], [46, -244, 30, 30, 1.70, -0.3, 0.08, 'soft'], [57, -242, 28, 25, 1.67, -0.3, 0.08, 'soft'], [66, -232, 12, 25, 1.58, -0.45, 0.05, 'grip'], [86, -231, 10, 25, 1.57, -0.45, 0.05, 'grip']], 1, { what: 'wrist', live: 0.016, pole: [-0.12, 0.1, -1] });
    P.R = (f, t) => Object.assign(hang(f, t), { fix: true });    // the elbow goes back, not out
    // the seller: sick, then trying to be polite, then understanding
    const S = {
        body: obT(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[-4, 34, 46, 0.074, -0.10, 6, 2], [14, 34, 48, 0.074, -0.10, 2, 0], [20, 26, 42, 0.050, -0.18, 6, 4], [28, -8, 10, -0.020, -0.30, 20, 12], [33, -10, 8, -0.026, -0.32, 16, 10], [39, 16, 42, 0.050, -0.24, 30, 24], [47, -2, 22, 0.0, -0.28, 14, 10], [57, -6, 18, -0.010, -0.28, 12, 8], [66, 2, 22, 0.008, -0.24, 16, 12], [72, -4, 14, -0.008, -0.28, 26, 20], [86, -4, 14, -0.008, -0.28, 26, 20]]),
        head: obT(['x', 'y', 's'], [[-4, 30, 18, 1], [14, 30, 20, 1], [22, 10, 14, 1], [28, -12, -4, 1], [31, -16, 12, 1], [35, -14, -2, 1], [39, 6, 32, 1.01], [47, -8, 4, 1], [58, -12, 6, 1], [64, -14, 22, 1.01], [72, -10, -4, 1.02], [86, -10, -4, 1.02]]),
        look: obT(['yaw', 'pitch', 'roll'], [[-4, 0.10, -0.14, 0.20], [13, 0.10, -0.12, 0.20], [20, -0.14, -0.04, 0.12], [27, -0.36, -0.06, 0.02], [31, -0.34, 0.14, 0.03], [35, -0.36, -0.04, 0.02], [39, -0.14, 0.24, 0.12], [47, -0.34, -0.02, 0.04], [59, -0.36, 0.0, 0.04], [65, -0.40, 0.26, -0.02], [69, -0.40, 0.24, -0.02], [74, -0.34, -0.06, -0.05], [86, -0.34, -0.06, -0.05]]),
        eyes: obT(['lx', 'ly'], [[0, 0.0, 0.4], [14, 0.0, 0.3], [17, -0.6, -0.05], [28, -0.6, -0.12], [39, -0.3, 0.45], [44, -0.6, -0.1], [55, -0.62, -0.05], [61, -0.55, 0.65], [69, -0.58, 0.68], [72.5, -0.62, -0.12], [86, -0.62, -0.12]]),
        face: mrFaces([[-4, { open: 0.22, lidU: 0.10, lidL: 0.4, browIn: 0.6, browPinch: 0.5, sad: 0.5, sweat: 0.26 }], [13, { open: 0.14, lidU: 0.12, lidL: 0.4, browIn: 0.55, browPinch: 0.6, sad: 0.4, sweat: 0.26 }], [19, { open: 0.10, lidU: 0.95, browIn: 0.7, browOut: 0.3, sweat: 0.26 }], [27, { smile: 0.42, open: 0.16, lidU: 0.92, lidL: 0.3, browIn: 0.75, browOut: 0.5, sweat: 0.26 }], [33, { smile: 0.36, open: 0.05, lidU: 0.85, lidL: 0.3, browIn: 0.7, browOut: 0.4, sweat: 0.26 }],
            [39, { press: 0.9, nose: 0.5, lidU: 0.2, lidL: 0.7, browIn: 0.5, browPinch: 1.1, sad: 0.4, sweat: 0.29 }], [47, { smile: 0.24, open: 0.12, lidU: 0.8, lidL: 0.3, browIn: 0.8, browOut: 0.3, browPinch: 0.4, sweat: 0.29 }], [58, { smile: 0.08, open: 0.06, lidU: 0.95, browIn: 0.7, browPinch: 0.3, sweat: 0.29 }], [65, { open: 0.05, lidU: 1.05, browIn: 0.5, browPinch: 0.55, sweat: 0.29 }], [73, { open: 0.26, lidU: 1.28, browIn: 1.1, browPinch: 0.45, sad: 0.5, pupil: 0.55, sweat: 0.32 }], [86, { open: 0.24, lidU: 1.28, browIn: 1.1, browPinch: 0.45, sad: 0.55, pupil: 0.55, sweat: 0.32 }]]),
        blinks: [16], seed: 9, breath: 4.6, sacc: 0.02 };
    const b0 = ob5s(830, 1288), r0 = ob5s(972, 1128), r1 = ob5s(918, 1086);
    S.R = seHand([[-4, b0[0], b0[1], 190, 0.20, 0.1, 0.25, 'soft'], [36, b0[0], b0[1], 190, 0.20, 0.1, 0.25, 'soft'], [39, b0[0] - 6, b0[1] - 8, 190, 0.16, 0.05, 0.2, 'grip'], [47, b0[0], b0[1], 190, 0.20, 0.1, 0.25, 'soft'], [66, b0[0], b0[1], 190, 0.20, 0.1, 0.25, 'soft'], [73, b0[0] + 4, b0[1] - 6, 190, 0.18, 0.05, 0.2, 'grip'], [86, b0[0] + 4, b0[1] - 6, 190, 0.18, 0.05, 0.2, 'grip']], 1, { what: 'palm', live: 0.02, pole: [-0.8, 1, -0.3] });
    S.L = seHand([[-4, r0[0], r0[1], 60, 4.15, 0.4, 0.2, 'soft'], [18, r0[0], r0[1], 60, 4.15, 0.4, 0.2, 'soft'], [27, r1[0], r1[1], 170, -2.3, 2.6, 0.35, 'soft'], [33, r1[0] + 6, r1[1] + 6, 170, -2.35, 2.5, 0.35, 'soft'], [40, r0[0] - 8, r0[1] + 6, 80, 4.25, 0.5, 0.2, 'grip'], [86, r0[0], r0[1], 60, 4.25, 0.4, 0.2, 'soft']], -1, { what: 'wrist', live: 0.02, pole: [0.3, 1, -0.4] });
    return OBQ5 = { P, S };
}
// a figure of the body kit drawn with light sleeves (the kit's soft cloth costs half a second a person)
function obManLite(ctx, t, St) {
    const { B, F, head, face, arms, C } = St; bkCols(C, () => { ctx.save(); dsHead(ctx, C.head, head.x, head.y, head.hs, face, St.Lt || MRLT, t, { only: 'back' }); bkNeck(ctx, St); suCoat(ctx, B, F); const c = C.col.coat;
        if (St.over) St.over(ctx);          // the buttoned coat and belt first: the sleeves lie over them
        for (const A of arms) if (A) { const [sx, sy] = A.S, [ex, ey] = A.E, [wx, wy] = A.W, l = Math.hypot(wx - ex, wy - ey) || 1; A.L = { end: [lerp(ex, wx, 0.9), lerp(ey, wy, 0.9)], uf: [(wx - ex) / l, (wy - ey) / l] }; A.q = 0.9; obLimb(ctx, [[sx - (ex - sx) * 0.10, sy + 36, 50], [lerp(sx, ex, 0.3), lerp(sy, ey, 0.3), 60], [lerp(sx, ex, 0.75), lerp(sy, ey, 0.75), 53], [ex, ey, 51], [lerp(ex, wx, 0.5), lerp(ey, wy, 0.5), 45], [lerp(ex, wx, 0.86), lerp(ey, wy, 0.86), 37]], c, { root: 1, cap: false, ink: 3.4, folds: g => { g.strokeStyle = col(c[2], 0.85); g.lineWidth = 5; g.lineCap = 'round'; const ux = (ex - sx) / (Math.hypot(ex - sx, ey - sy) || 1), uy = (ey - sy) / (Math.hypot(ex - sx, ey - sy) || 1), vx = (wx - ex) / l, vy = (wy - ey) / l, bx = vx - ux, by = vy - uy, bl = Math.hypot(bx, by) || 1, ix = ex + bx / bl * 34, iy = ey + by / bl * 34;
            for (const [d, len] of [[-14, 46], [12, 34]]) { g.beginPath(); g.moveTo(ix + ux * d, iy + uy * d); g.quadraticCurveTo(ex + d * ux * 1.4, ey + d * uy * 1.4, ex - bx / bl * len * 0.5 + d * ux * 2, ey - by / bl * len * 0.5 + d * uy * 2); g.stroke(); } } }); }
        for (const A of arms) if (A) obCap(ctx, A, St.F, C);
        dsHead(ctx, C.head, head.x, head.y, head.hs, face, St.Lt || MRLT, t, { back: false }); ctx.restore(); });
}
// the constable's coat is buttoned to the throat under a high collar, with a belt
function obPCCoat(ctx, St) {
    const { B, F } = St, c = OBPC.col.coat; const O = [F(-58, -596), F(-74, -450), F(-72, -300), F(-64, 24), F(70, 24), F(78, -300), F(82, -450), F(58, -596), F(0, -606)];
    const path = () => smoothPath(ctx, O, true, 0.2); path(); ctx.fillStyle = lg(ctx, B.x - 80, 0, B.x + 90, 0, [[0, c[2]], [0.45, c[0]], [1, c[1]]]); ctx.fill(); ink(ctx, 3.2);
    for (let i = 0; i < 7; i++) { const p = F(2 + 1.5 * Math.sin(i), -548 + i * 66); ctx.fillStyle = 'rgba(0,0,0,0.55)'; ellipse(ctx, p[0] - 2, p[1] + 3, 11, 11); ctx.fill(); ctx.fillStyle = rg(ctx, p[0] + 4, p[1] - 4, 1, 12, [[0, '#f4f6fa'], [0.6, '#a8aebc'], [1, '#4a4e5c']]); ellipse(ctx, p[0], p[1], 10, 10); ctx.fill(); ink(ctx, 2); }
    ctx.beginPath(); ctx.moveTo(...F(-76, -612)); ctx.quadraticCurveTo(...F(0, -576), ...F(76, -612)); ctx.lineTo(...F(70, -560)); ctx.quadraticCurveTo(...F(0, -532), ...F(-70, -560)); ctx.closePath(); ctx.fillStyle = c[0]; ctx.fill(); ink(ctx, 3); ctx.fillStyle = '#c8ccd8'; for (const s of [-1, 1]) { const p = F(s * 38, -566); ctx.font = '700 24px "Cormorant Garamond"'; ctx.textAlign = 'center'; ctx.fillText('41', p[0], p[1]); }
    ctx.beginPath(); ctx.moveTo(...F(-214, -212)); ctx.quadraticCurveTo(...F(0, -188), ...F(214, -212)); ctx.lineTo(...F(218, -164)); ctx.quadraticCurveTo(...F(0, -140), ...F(-218, -164)); ctx.closePath(); ctx.fillStyle = '#1a1418'; ctx.fill(); ink(ctx, 3); const bk = F(3, -176); ctx.fillStyle = '#a8aebc'; ctx.fillRect(bk[0] - 26, bk[1] - 22, 52, 40); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(bk[0] - 26, bk[1] - 22, 52, 40);
}
// the seller's shirt is torn open at the throat, his waistcoat unbuttoned
// his hair stuck to his wet forehead, and drops that gather and run; in the head's own units
function obFever(ctx, St, t) {
    const { head, face } = St, k = head.hs, pv = 170 * k, c = Math.cos(face.roll || 0), sn = Math.sin(face.roll || 0), yaw = face.yaw || 0;
    const H = (x, y) => { const xx = x * Math.cos(yaw) + 92 * Math.sin(yaw) * Math.max(0, 1 - (x / 150) ** 2), X = xx * k / 0.66, Y = y * k / 0.66 - pv; return [head.x + X * c - Y * sn, head.y + pv + X * sn + Y * c]; };
    ctx.save(); ctx.lineCap = 'round';
    for (const [x0, y0, x1, y1, x2, y2, w] of [[-54, -120, -30, -94, -46, -64, 7], [-36, -124, -12, -100, -20, -76, 4.5], [-10, -124, 14, -104, 6, -82, 5.5], [-72, -112, -64, -86, -76, -62, 4.5]]) { ctx.strokeStyle = 'rgba(58,32,16,0.95)'; ctx.lineWidth = w * k; ctx.beginPath(); ctx.moveTo(...H(x0, y0)); ctx.quadraticCurveTo(...H(x1, y1), ...H(x2, y2)); ctx.stroke(); ctx.strokeStyle = 'rgba(176,128,86,0.7)'; ctx.lineWidth = 1.6 * k; ctx.beginPath(); ctx.moveTo(...H(x0 + 3, y0 + 4)); ctx.quadraticCurveTo(...H(x1 + 3, y1), ...H(x2 + 2, y2 - 6)); ctx.stroke(); }
    [[-72, -100, 0.00, 140], [58, -108, 0.37, 150], [-54, -58, 0.62, 96], [30, -96, 0.81, 40], [-78, -30, 0.22, 100]].forEach(([x, y, ph, len], i) => { const u = (t * 0.62 + ph) % 1, d = len * Math.pow(u, 1.7), a = Math.min(1, u * 6) * (1 - smooth(span(u, 0.86, 1))), p = H(x + 3 * Math.sin(u * 9 + i), y + d), q = H(x, y + d * 0.72);
        ctx.strokeStyle = `rgba(232,240,252,${0.28 * a})`; ctx.lineWidth = 2.4 * k; ctx.beginPath(); ctx.moveTo(...q); ctx.lineTo(...p); ctx.stroke();
        ctx.fillStyle = `rgba(226,236,252,${0.92 * a})`; ellipse(ctx, p[0], p[1], 5.2 * k, 7.4 * k); ctx.fill(); ctx.strokeStyle = `rgba(52,44,66,${0.65 * a})`; ctx.lineWidth = 1.6 * k; ctx.stroke(); ctx.fillStyle = `rgba(255,255,255,${a})`; ellipse(ctx, p[0] - 1.8 * k, p[1] - 2.4 * k, 1.8 * k, 2.2 * k); ctx.fill(); });
    ctx.restore();
}
function obSickOver(ctx, St) {
    const { B, F } = St, S = SKD.obbilly, c = OBSICK.col.shirt;
    ctx.beginPath(); ctx.moveTo(...F(-66, -606)); ctx.quadraticCurveTo(...F(-28, -520), ...F(4, -446)); ctx.quadraticCurveTo(...F(30, -524), ...F(66, -606)); ctx.quadraticCurveTo(...F(0, -580), ...F(-66, -606)); ctx.closePath(); ctx.fillStyle = lg(ctx, 0, F(0, -600)[1], 0, F(0, -450)[1], [[0, cm(S.base, S.dark, 0.5)], [1, S.base]]); ctx.fill(); ink(ctx, 2.6);
    line(ctx, [F(-30, -548), F(-6, -516), F(2, -470)], 2.4, col(S.dark, 0.4)); line(ctx, [F(30, -546), F(10, -516)], 2.4, col(S.dark, 0.4));
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(...F(s * 62, -612)); ctx.quadraticCurveTo(...F(s * 116, -590), ...F(s * (s > 0 ? 122 : 108), s > 0 ? -528 : -546)); ctx.lineTo(...F(s * 66, -534)); ctx.lineTo(...F(s * 4, -446)); ctx.quadraticCurveTo(...F(s * 34, -524), ...F(s * 62, -612)); ctx.closePath(); ctx.fillStyle = s > 0 ? c[1] : cm(c[0], c[2], 0.2); ctx.fill(); ink(ctx, 2.8); }
}
// his lantern arm, placed by hand: the elbow out beside his ribs and in view, the hand carrying on the line of the forearm
function obLanternArm(St, f) {
    const A = St.arms[1]; if (!A) return;
    const K = obT(['ex', 'ey', 'wx', 'wy'], [[-4, 564, 862, 462, 808], [12, 564, 864, 462, 812], [26, 562, 892, 458, 838], [33, 560, 898, 458, 846], [46, 522, 1026, 340, 968], [53, 516, 1032, 330, 980], [64, 562, 950, 424, 924], [86, 564, 946, 430, 918]]), v = mrAll(K, f), E = ob5p(v.ex, v.ey), W = ob5p(v.wx, v.wy);
    const fa = Math.atan2(W[1] - E[1], W[0] - E[0]), len = Math.hypot(W[0] - E[0], W[1] - E[1]), a = fa - 0.16, H = Object.assign({}, A.H, { x: W[0], y: W[1], a });
    A.E = [E[0], E[1], A.E[2]]; A.W = [W[0], W[1], A.W[2]]; A.H = H; A.len = len; A.u = [Math.cos(fa), Math.sin(fa)]; A.G = KH.hand({ x: W[0], y: W[1], s: A.s, a, roll: H.roll, pitch: H.pitch || 0, h: H.h, K: 'm', p: H.p, arm: { a: fa, len: Math.max(24, len / A.s * 0.30), w: SEARM } });
}
function obShotO5(ctx, t) {
    const f = (t - bt(61)) * 60, Q = obQ5(); if (!OBKIT) OBKIT = obKitchenPaint();
    const push = smooth(span(f, 0, 80)), z = 1.0 + 0.045 * push;
    ctx.save(); ctx.translate(560, 820); ctx.scale(z, z); ctx.translate(-560, -820);
    ctx.drawImage(OBKIT, 0, 0);
    // the constable in the doorway
    const Sp = bkState(Q.P, t, f, OBPC); Sp.Lt = { x: 0.55, rim: '#e4ecff', rimK: 1.3, amb: '#141a34', sh: 1.45, glint: '#f0f6ff' }; Sp.over = c => obPCCoat(c, Sp);
    obLanternArm(Sp, f);
    ctx.save(); ctx.translate(OB5P.x, OB5P.y); ctx.scale(OB5P.k, OB5P.k);
    // legs, boots and the coat tails below him
    for (const s of [-1, 1]) { obLimb(ctx, [[s * 88 + 4, 0, 84], [s * 92, 210, 62], [s * 88, 300, 52], [s * 92, 400, 44]], ['#22263a', '#40486a', '#0a0c16'], { n: 8, folds: g => { g.strokeStyle = col(INK, 0.4); g.lineWidth = 3; g.beginPath(); g.moveTo(s * 40, 236); g.quadraticCurveTo(s * 90, 262, s * 132, 232); g.stroke(); } });
        ctx.beginPath(); ctx.moveTo(s * 60, 392); ctx.quadraticCurveTo(s * 96, 384, s * 126, 396); ctx.bezierCurveTo(s * 134, 430, s * 150, 452, s * 148, 470); ctx.quadraticCurveTo(s * 100, 486, s * 54, 468); ctx.closePath(); ctx.fillStyle = '#16100e'; ctx.fill(); ink(ctx, 3.6); line(ctx, [[s * 70, 456], [s * 118, 466], [s * 138, 458]], 3, 'rgba(160,170,200,0.5)'); }
    poly(ctx, [[-222, -20], [222, -20], [256, 236], [36, 214], [10, 30], [-24, 214], [-256, 236]]); ctx.fillStyle = '#1c2442'; ctx.fill(); ink(ctx, 4);
    obManLite(ctx, t, Sp);
    // the stovepipe hat
    const hh = { x: Sp.head.x, y: Sp.head.y, hsz: Sp.head.hs, face: Sp.face };
    obTopHat(ctx, hh, 0.3 * (mrV(Q.P.head.y, f - 5) - mrV(Q.P.head.y, f)) * 0.1, { tall: 290, c: ['#1a1c24', '#4c5064', '#07080c'], band: '#10121a' });
    const Lp = Sp.arms[1], Rp = Sp.arms[0]; bkFore(ctx, Rp, t, [], OBPC);
    const a = Lp.G.tip(0), b = Lp.G.tip(4), hook = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], sw = 0.05 * Math.sin(t * 5) + clamp((hook[0] - (mrV(Q.P.body.x, f - 4) ? hook[0] : hook[0])) * 0.001, -0.1, 0.1) + 0.10 * Math.sin(Math.PI * span(f, 33, 58)) * Math.sin((f - 33) * 0.3);
    bkFore(ctx, Lp, t, [{ z: (a[2] + b[2]) / 2 - 5, draw: g => pcLantern(g, hook[0], hook[1] + 40, 1.06, t, { swing: sw, k: 1 }) }], OBPC);
    ctx.restore();
    const lant = [hook[0] * OB5P.k + OB5P.x, (hook[1] + 140) * OB5P.k + OB5P.y];
    obChairBack(ctx);
    // the sweet seller, in shirt sleeves, one arm across himself
    const Ss = bkState(Q.S, t, f, OBSICK); Ss.Lt = { x: -0.6, rim: '#cfe0ff', rimK: 1.2, amb: '#1c2038', sh: 1.25, glint: '#e8f0ff' }; Ss.over = c => obSickOver(c, Ss);
    const pant = 1 - smooth(span(f, 66, 74)), gasp = Math.sin(t * 21); Ss.B.shL += pant * (12 + 10 * gasp); Ss.B.shR += pant * (12 + 10 * Math.sin(t * 21 + 0.25)); Ss.head.y -= pant * (3 + 3.5 * gasp);
    Ss.face.lidU = lerp(Ss.face.lidU, Math.min(Ss.face.lidU, 0.46 + 0.05 * gasp), pant); Ss.face.open = Math.max(Ss.face.open || 0, pant * (0.12 + 0.09 * Math.max(0, gasp)));
    ctx.save(); ctx.translate(OB5S.x, OB5S.y); ctx.scale(OB5S.k, OB5S.k); // he sits: thighs coming toward us, knees apart, shins down to the flags
    for (const s of [-1, 1]) { obLimb(ctx, [[s * 120, 0, 104], [s * 170, 96, 90], [s * 196, 160, 70]], ['#453228', '#6e5644', '#18100a'], { n: 8, folds: g => { g.strokeStyle = col(INK, 0.42); g.lineWidth = 4; g.beginPath(); g.moveTo(s * 70, 70); g.quadraticCurveTo(s * 140, 40, s * 230, 96); g.moveTo(s * 90, 100); g.quadraticCurveTo(s * 140, 80, s * 180, 110); g.stroke(); } }); obLimb(ctx, [[s * 196, 172, 62], [s * 200, 250, 46], [s * 194, 306, 34]], ['#3a2a22', '#60493a', '#140c08'], { n: 8 });
        // one boot laced, the other loosened and gaping
        obShadow(ctx, s * 214, 368, 92, 18, 0.7); ctx.beginPath(); ctx.moveTo(s * 160, 286); ctx.quadraticCurveTo(s * 194, 274, s * 230, 288); ctx.bezierCurveTo(s * 228, 318, s * 244, 326, s * 268, 338); ctx.quadraticCurveTo(s * 290, 352, s * 280, 366); ctx.quadraticCurveTo(s * 214, 378, s * 156, 364); ctx.quadraticCurveTo(s * 152, 330, s * 160, 286); ctx.closePath(); ctx.fillStyle = lg(ctx, 0, 280, 0, 372, [[0, '#4a342a'], [1, '#140c08']]); ctx.fill(); ink(ctx, 3.6); line(ctx, [[s * 176, 352], [s * 230, 360], [s * 272, 354]], 3.4, 'rgba(200,206,230,0.45)');
        if (s < 0) for (let i = 0; i < 3; i++) line(ctx, [[s * 186, 296 + i * 11], [s * 214, 303 + i * 11]], 3.2, '#b8a888'); else { poly(ctx, [[176, 286], [196, 318], [222, 288]]); ctx.fillStyle = '#c8c2b4'; ctx.fill(); ink(ctx, 2.6); line(ctx, [[180, 296], [150, 330], [158, 360]], 3.2, '#b8a888'); line(ctx, [[218, 296], [250, 316], [246, 340]], 3.2, '#b8a888'); } }
    bkMan(ctx, t, Ss);
    const tr = 1.6; for (const A of Ss.arms) if (A) { ctx.save(); ctx.translate(tr * Math.sin(t * 43 + A.side), tr * Math.sin(t * 37)); bkFore(ctx, A, t, [], OBSICK); ctx.restore(); }
    obSweat(ctx, { x: Ss.head.x, y: Ss.head.y, hsz: Ss.head.hs, face: Ss.face }, t, 0.85, 4);
    obFever(ctx, Ss, t);
    ctx.restore();
    const lit = smooth(span(f, 36, 50));
    obTableSweets(ctx, t, lit);
    obCold(ctx, 0.26);
    // the one warm thing in the room: his lantern, carried down over the sweets
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rg(ctx, lant[0], lant[1], 20, 640, [[0, 'rgba(255,190,100,0.95)'], [0.5, 'rgba(255,170,80,0.35)'], [1, 'rgba(255,170,80,0)']]); ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
    glow(ctx, lant[0], lant[1], 170, '#ffb860', 0.26);
    if (lit > 0) glow(ctx, 290, OBTABLE + 70, 330, '#ffc070', 0.20 * lit);
    obMotes(ctx, t, 30, 100, 250, 500, 900, 0.24, 17); ctx.restore();
}

function outbreakInit() {
    const G = { grade: ['rgba(108,140,196,0.30)', 'rgba(80,90,124,0.18)', 'rgba(8,12,36,0.44)'], vig: 0.66 };
    sh(bt(52), bt(55), (ctx, t) => obShotO1(ctx, t), G);
    sh(bt(55), bt(57), (ctx, t) => obShotO2(ctx, t), G);
    sh(bt(57), bt(59), (ctx, t) => obShotO3(ctx, t), G);
    sh(bt(59), bt(61), (ctx, t) => obShotO4(ctx, t), G);
    sh(bt(61), bt(64), (ctx, t) => obShotO5(ctx, t), G);
}
