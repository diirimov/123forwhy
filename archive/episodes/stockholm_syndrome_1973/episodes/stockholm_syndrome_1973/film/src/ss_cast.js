// ============================================================================
// STOCKHOLM SYNDROME — 1973 · the cast. Built on the COVID-19 V5 lead face (cvFace2: the KURU-style soft silhouette,
// modelled eyes, lids, brows, nose and mouth), the V2 torso and arms (cv_torso2 / cv_body2) and the Tetanus /
// Hantavirus wrappers. Every face here is new: new skins, proportions, eyes, hair and clothes; nothing is reused from
// an earlier lead. Added in this file:
//   * hair 'feather70' (Karin: shoulder-length honey blonde, centre part, 70s curtain bangs, ends flipped out at the
//     shoulders), 'shag70' (the gunman: dark shag over the ears and the collar, a heavy fringe swept to his right),
//     'bob70' (Elin: a chestnut chin-length bob with a full fringe), 'perm70' (Maj: a short auburn perm)
//   * facial hair on V2 faces: a full 70s moustache, thick sideburns to the jaw, stubble (days in the vault)
//   * glasses: 'aviator' (gold frame, brown gradient lenses), 'big70' (large tortoiseshell frames)
//   * a thin gold chain with a small pendant (Karin)
// The 1973 garments ('blouse70' with a big pointed collar, 'leather70' with wide lapels over a dagger-collar shirt,
// 'knit70' turtleneck, 'police70' tunic) live in cv_torso2.js, next to the V2 garments they extend.
// Identity markers (checked on the model sheet, lab/ss.html):
//   Karin (23, the lead, a cashier): honey-blonde hair with curtain bangs and flicked ends, large blue-grey eyes, a
//     dusting of freckles over the nose, the left brow (screen right) a little higher, a cream blouse with a big
//     pointed collar, a thin gold chain; burgundy skirt.
//   the gunman (~30): a dark shag, thick sideburns, a full moustache, heavy brows, gold aviators (the robbery), a
//     brown leather jacket with very wide lapels over a mustard dagger-collar shirt; a submachine gun.
//   Elin (21, the jacket hostage): chestnut bob with a full fringe, brown eyes, a round soft face, a mustard turtleneck.
//   Maj (34): a short auburn perm, big tortoiseshell glasses, an olive cardigan over a cream blouse.
//   Sven (26): sandy hair parted on the side and long over the ears, a beige shirt with a wide burgundy tie, a brown
//     corduroy blazer.
// ============================================================================
'use strict';
Object.assign(TT_SKIN, {
    karin: { base: '#f1c7a6', dark: '#975a40', light: '#fde4cc', lip: '#c4665e', lipL: '#de8e84', gum: '#d89090' },
    gunman: { base: '#d6a27c', dark: '#6a3a26', light: '#efc6a2', lip: '#a66258', lipL: '#bf7e72', gum: '#c07878' },
    elin: { base: '#eec2a0', dark: '#8a523c', light: '#fcdcc2', lip: '#c2665e', lipL: '#da8a80', gum: '#d08886' },
    maj: { base: '#e6b896', dark: '#7e4a34', light: '#f8d6b8', lip: '#b4625a', lipL: '#cc827a', gum: '#c88080' },
    sven: { base: '#ecc2a2', dark: '#87553e', light: '#fbdcc4', lip: '#b8726a', lipL: '#d0908a', gum: '#d08886' },
});
const SS = {
    karin: { name: 'Karin', v2: true, skin: TT_SKIN.karin, hair: 'feather70', hairCol: '#c49a52', hairHi: '#f7e3aa', hairLo: '#6e4620', female: true, w: 0.93, jawW: 0.84, chin: 0.98,
        eyeS: 1.16, noseW: 0.88, lipT: 1.1, age: 0.04, neck: 0.9, iris: '#4f7a96', seed: 301, browW: 0.92, foreheadK: 0.28, freckles: 0.45,
        top: 'blouse70', blouse: '#f2e7d2', skirt: '#6e1f2c', chain: true, foldK: 0.5, browAsym: 0.06, noEars: true },
    gunman: { name: 'gunman', v2: true, skin: TT_SKIN.gunman, hair: 'shag70', hairCol: '#2c1c12', female: false, w: 1.0, jawW: 1.08, chin: 1.1,
        eyeS: 0.92, noseW: 1.1, lipT: 0.86, age: 0.36, neck: 1.08, iris: '#3e2616', seed: 311, browW: 1.3, foreheadK: 0.6, rugged: 0.8, moCol: '#3a2618',
        moustache: 1, sideburns: 1, stubble: 0.3, glasses: 'aviator', top: 'leather70', leather: '#5e3a22', shirtCol: '#b58a3a', foldK: 0.7 },
    elin: { name: 'Elin', v2: true, skin: TT_SKIN.elin, hair: 'pony70', hairCol: '#4e2c1a', female: true, w: 0.98, jawW: 0.86, chin: 0.9,
        eyeS: 1.08, noseW: 0.94, lipT: 1.04, age: 0.0, neck: 0.86, iris: '#5a3418', seed: 321, browW: 1.0, foreheadK: 0.3,
        top: 'knit70', knitCol: '#c8902c', foldK: 0.5 },
    maj: { name: 'Maj', v2: true, skin: TT_SKIN.maj, hair: 'perm70', hairCol: '#6c3c24', female: true, w: 0.95, jawW: 0.9, chin: 1.0,
        eyeS: 0.98, noseW: 1.0, lipT: 0.94, age: 0.3, neck: 0.92, iris: '#4a5a36', seed: 331, browW: 0.95, foreheadK: 0.4,
        glasses: 'big70', top: 'cardigan', knit: '#6c6a32', tee: '#efe4cc', foldK: 0.6 },
    sven: { name: 'Sven', v2: true, skin: TT_SKIN.sven, hair: 'side70', hairCol: '#a27c48', female: false, w: 0.97, jawW: 1.08, chin: 1.08,
        eyeS: 0.93, noseW: 1.06, lipT: 0.82, age: 0.08, neck: 1.04, iris: '#56708a', seed: 341, browW: 1.15, foreheadK: 0.35, glasses: 'wire',
        top: 'blazer', blazer: '#6a4a2c', shirtCol: '#e6d8b8', tie: '#7a2a28', foldK: 0.6, cord: true },
};
// the gunman without his aviators (the vault, the night): the same man
SS.gunmanBare = Object.assign({}, SS.gunman, { glasses: undefined, stubble: 0.55, name: 'gunmanBare' });

// ---------------------------------------------------------------- hair: one mass with the face cut out
// A style is a pair of guides per side (the inner edge and the outer edge, from the part or the crown to the ends),
// with the same number of control points on both. The mass is the region between them, and every strand
// interpolates between them, so the strands follow the volume: over the crown, round the temple, down the fall, out
// at the flip. One path and one fill per head: there are no seams between separate locks.
function ssDense(pts, sub) {   // Catmull-Rom through the control points, sub samples per span
    const d = [], n = pts.length;
    for (let i = 0; i < n - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
        for (let k = 0; k < sub; k++) { const u = k / sub, u2 = u * u, u3 = u2 * u;
            d.push([0, 1].map(c => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * u + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * u2 + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * u3))); } }
    d.push(pts[n - 1].slice()); return d;
}
// the mass's own soft shadow on the face (clipped to the head, so it never darkens the background)
function ssHairShadow(ctx, P, e, fx, path, k = 0.34, dy = 12) {
    const j = clamp(e.jaw || 0), ck = clamp((e.cheek || 0) + clamp(e.smile || 0) * 0.45), far = (e.yaw || 0) > 0 ? -1 : 1, hp = cv2HeadPts(P, e, j, ck, fx, far).pts;
    ctx.save(); smoothPath(ctx, hp, true, 0.9); ctx.clip(); ctx.filter = 'blur(9px)'; ctx.globalAlpha = k; ctx.translate(3, dy); path(); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();
}
// S = { sides: [{ gi, go, sd, jag: [s0, s1, amp, per], jagOut: [...] }], sub, tips: { n, depth }, sheens: [[s, w, v0, v1, k]],
//       strands, clumps, fly, fringe: { edge: [[x,y]...], roots: [[x,y]...] } }  (sides[0] = screen right, sides[1] = screen left)
function ssShell(ctx, P, e, Lt, t, fx, S) {
    const hc = P.hairCol, hi = P.hairHi ? hex2rgb(P.hairHi) : _lt(hc, 0.42), lo = P.hairLo ? hex2rgb(P.hairLo) : _dk(hc, 0.5), lx = Lt.x ?? 0.5, kk = Lt.k ?? 1, sub = S.sub || 6;
    const r = rngFrom((P.seed || 1) * 17 + 7), amb = Lt.amb || '#000000', ak = 0.35 + 0.65 * clamp(Math.abs(lx) / 0.6);
    const sides = S.sides.map(s_ => { const gi = ssDense(s_.gi, sub), go = ssDense(s_.go, sub); return Object.assign({}, s_, { gi, go, M: gi.length, lit: s_.sd * lx > 0 ? 1 : 0.55 }); });
    const L = (sd, m, v) => { const a = sd.gi[m], b = sd.go[m]; return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]; };
    // an edge broken into locks: points pushed away from the mass along the edge's normal, in pointed teeth
    const jagged = (sd, G, other, J, sgn) => G.map((p, m) => { if (!J) return p; const s = m / (sd.M - 1); if (s < J[0] || s > J[1]) return p;
        const env = Math.sin(clamp((s - J[0]) / (J[1] - J[0])) * Math.PI), q = other[m], dx = p[0] - q[0], dy = p[1] - q[1], dl = Math.hypot(dx, dy) || 1;
        const ph = (m + 0.37 * (P.seed || 1) + 1.3 * Math.sin(m * 0.31 + (P.seed || 1))) / (J[3] || 4), hk = hash(Math.floor(ph) * 7.3 + (P.seed || 1) + sgn * 0), tooth = Math.pow(1 - Math.abs(2 * (ph - Math.floor(ph)) - 1), 1.8) * (0.2 + 0.8 * hk * hk);
        const a = J[2] * env * tooth * sgn; return [p[0] + dx / dl * a, p[1] + dy / dl * a]; });
    // the feathered ends: from the outer end to the inner end, every other point pulled back up the fall
    const ends = (sd, A, B) => { const out = [], M = sd.M, d0 = L(sd, M - 1, 0.5), d1 = L(sd, M - 3, 0.5), dx = d0[0] - d1[0], dy = d0[1] - d1[1], dl = Math.hypot(dx, dy) || 1, n = S.tips?.n ?? 7, dep = S.tips?.depth ?? 16;
        for (let k = 1; k < n; k++) { const u = k / n, back = k % 2 ? dep * (0.6 + 0.6 * hash(k * 3.1 + (P.seed || 1) + sd.sd)) : 0; out.push([lerp(A[0], B[0], u) - dx / dl * back, lerp(A[1], B[1], u) - dy / dl * back]); }
        return out; };
    const [R, Lf] = sides, giR = jagged(R, R.gi, R.go, R.jag, 1), goR = jagged(R, R.go, R.gi, R.jagOut, 1), giL = jagged(Lf, Lf.gi, Lf.go, Lf.jag, 1), goL = jagged(Lf, Lf.go, Lf.gi, Lf.jagOut, 1);
    const outline = [].concat(goR, ends(R, goR[R.M - 1], giR[R.M - 1]), giR.slice().reverse(), giL, ends(Lf, goL[Lf.M - 1], giL[Lf.M - 1]).reverse(), goL.slice().reverse());
    const path = () => { ctx.beginPath(); outline.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };
    if (S.shadow !== false) ssHairShadow(ctx, P, e, fx, path, S.shadowK ?? 0.34);
    const yTop = Math.min(...outline.map(p => p[1])), yBot = Math.max(...outline.map(p => p[1]));
    ctx.save(); path();
    ctx.fillStyle = lg(ctx, 0, yTop, 0, yBot, [[0, col(_lt(hc, 0.1))], [0.28, col(hc)], [1, col(_dk(hc, S.endDark ?? 0.3))]]); ctx.fill();
    ctx.clip(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // the shadow side of the mass
    ctx.fillStyle = lg(ctx, -230, 0, 230, 0, lx >= 0 ? [[0, col(amb, 0.42 * ak)], [0.55, col(amb, 0.06 * ak)], [1, col(amb, 0)]] : [[0, col(amb, 0)], [0.45, col(amb, 0.06 * ak)], [1, col(amb, 0.42 * ak)]]); ctx.fillRect(-420, -440, 840, 940);
    // occlusion where the hair turns in toward the face (it thins and shows its shaded underside)
    ctx.save(); ctx.filter = 'blur(13px)';
    for (const sd of sides) { ctx.strokeStyle = col(lo, 0.5 * (S.occK ?? 1)); ctx.lineWidth = 36; ctx.beginPath(); for (let m = Math.floor(sd.M * 0.06); m < sd.M; m++) { const p = L(sd, m, -0.02); m > Math.floor(sd.M * 0.06) ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); }
    ctx.restore();
    const strand = (sd, v, m0, m1, wob, ph) => { ctx.beginPath(); for (let m = m0; m <= m1; m++) { const p = L(sd, m, v + wob * Math.sin(m * 0.45 + ph)); m > m0 ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); };
    // broad sheen bands across the fall (the anisotropic highlight of hair: it runs across the strands)
    ctx.save(); ctx.filter = `blur(${S.sheenBlur ?? 10}px)`;
    for (const sd of sides) for (const [sc, w, v0, v1, k] of S.sheens || []) {
        const m0 = Math.max(0, Math.floor((sc - w) * (sd.M - 1))), m1 = Math.min(sd.M - 1, Math.ceil((sc + w) * (sd.M - 1))), poly = [];
        for (let m = m0; m <= m1; m++) poly.push(L(sd, m, v0)); for (let m = m1; m >= m0; m--) poly.push(L(sd, m, v1));
        ctx.fillStyle = col(hi, 0.34 * k * sd.lit * kk); ctx.beginPath(); poly.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    // broad locks: wide soft bands of lighter and darker hair along the fall (the mass reads as hair, not a shell)
    ctx.save(); ctx.filter = 'blur(6px)';
    for (const sd of sides) for (let c = 0; c < (S.locks ?? 7); c++) { const v = 0.05 + 0.9 * r(), m0 = Math.floor(sd.M * (0.03 + 0.25 * r())), m1 = sd.M - 1 - Math.floor(r() * 4), lt_ = c % 2 === 0;
        ctx.strokeStyle = lt_ ? col(hi, (0.1 + 0.08 * r()) * sd.lit * kk) : col(lo, 0.16 + 0.1 * r()); ctx.lineWidth = 9 + r() * 12; strand(sd, v, m0, m1, 0.006, r() * 6); }
    ctx.restore();
    // locks: darker gaps between clumps of hair, each with a lit edge beside it
    for (const sd of sides) for (let c = 0; c < (S.clumps ?? 10); c++) { const v = 0.06 + 0.9 * r(), m0 = Math.floor(sd.M * (0.04 + 0.34 * r())), m1 = sd.M - 1 - Math.floor(r() * 3), ph = r() * 6;
        ctx.save(); ctx.filter = 'blur(1.4px)'; ctx.strokeStyle = col(lo, 0.34); ctx.lineWidth = 2.8; strand(sd, v, m0, m1, 0.004, ph);
        ctx.strokeStyle = col(hi, 0.18 * sd.lit * kk); ctx.lineWidth = 2.2; strand(sd, v + 0.022, m0 + 2, m1 - 1, 0.004, ph); ctx.restore(); }
    // fine strands: dark ones over the whole fall, mid ones for texture, bright ones only inside the sheen bands
    for (const sd of sides) {
        ctx.save(); ctx.filter = 'blur(0.45px)';
        for (let i = 0; i < (S.strands ?? 170); i++) { const v = r() * 1.06 - 0.03, m0 = Math.floor(r() * r() * sd.M * 0.5), m1 = sd.M - 1 - Math.floor(r() * r() * sd.M * 0.4);
            ctx.strokeStyle = col(mix(hc, lo, 0.55 + 0.4 * r()), 0.12 + 0.18 * r()); ctx.lineWidth = 0.7 + r() * 1.1; strand(sd, v, m0, m1, 0.003 + 0.004 * r(), r() * 6); }
        ctx.restore();
        for (let i = 0; i < (S.strands ?? 170) * 0.5; i++) { const v = r(), m0 = Math.floor(r() * sd.M * 0.6), m1 = Math.min(sd.M - 1, m0 + 8 + Math.floor(r() * sd.M * 0.5));
            ctx.strokeStyle = col(_lt(hc, 0.18), (0.1 + 0.12 * r()) * sd.lit); ctx.lineWidth = 0.7 + r() * 0.9; strand(sd, v, m0, m1, 0.004, r() * 6); }
        for (const [sc, w, v0, v1, k] of S.sheens || []) for (let i = 0; i < 46; i++) { const v = lerp(v0, v1, r()), c = sc + (r() - 0.5) * w * 1.0, hw = w * (0.9 + 0.9 * r());
            const m0 = Math.max(0, Math.round((c - hw) * (sd.M - 1))), m1 = Math.min(sd.M - 1, Math.round((c + hw) * (sd.M - 1))); if (m1 - m0 < 2) continue;
            ctx.strokeStyle = col(hi, (0.18 + 0.3 * r()) * k * sd.lit * kk); ctx.lineWidth = 0.8 + r() * 1.0; strand(sd, v, m0, m1, 0.003, r() * 6); }
    }
    // a fringe over the face window: strands from a root line down to a broken edge (drawn over the mass's flow)
    if (S.fringe) { const F = S.fringe, E = F.edge, Rt = F.roots, n = E.length;
        ctx.save(); ctx.beginPath(); ctx.moveTo(Rt[0][0], Rt[0][1]); Rt.forEach(p => ctx.lineTo(p[0], p[1])); for (let i = n - 1; i >= 0; i--) ctx.lineTo(E[i][0], E[i][1]); ctx.closePath();
        const g = lg(ctx, 0, Rt[Math.floor(Rt.length / 2)][1], 0, E[Math.floor(n / 2)][1], [[0, col(hc, 0)], [0.55, col(hc, 0.9)], [1, col(_dk(hc, 0.1), 1)]]); ctx.fillStyle = g; ctx.fill(); ctx.restore();
        const strandF = (u, w0, c) => { const a = (Rt.length - 1) * u, ia = Math.floor(a), ra = Rt[ia], rb = Rt[Math.min(Rt.length - 1, ia + 1)], A = [lerp(ra[0], rb[0], a - ia), lerp(ra[1], rb[1], a - ia)];
            const b = (n - 1) * u, ib = Math.floor(b), ea = E[ib], eb = E[Math.min(n - 1, ib + 1)], B = [lerp(ea[0], eb[0], b - ib), lerp(ea[1], eb[1], b - ib)];
            ctx.strokeStyle = c; ctx.lineWidth = w0; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.bezierCurveTo(A[0] + (B[0] - A[0]) * 0.2, lerp(A[1], B[1], 0.4), B[0] - (B[0] - A[0]) * 0.1 + (F.curl || 0), lerp(A[1], B[1], 0.75), B[0], B[1]); ctx.stroke(); };
        for (let i = 0; i < 120; i++) { const u = r(); strandF(u, 0.8 + r() * 1.2, col(_dk(hc, 0.36), 0.18 + 0.2 * r())); }
        for (let i = 0; i < 60; i++) { const u = r(); strandF(u, 0.8 + r(), col(hi, (0.12 + 0.2 * r()) * ((u - 0.5) * lx > 0 ? 1 : 0.55) * kk)); }
        ctx.save(); ctx.filter = 'blur(8px)'; ctx.strokeStyle = col(hi, 0.22 * kk); ctx.lineWidth = 18; ctx.beginPath(); E.forEach((p, i) => { const q = [p[0] * 0.96, p[1] - 44]; i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); ctx.restore();
    }
    // the key's glow on the crown
    ctx.fillStyle = rg(ctx, lx * 80, yTop + 70, 6, 210, [[0, col(Lt.key || '#ffe0b0', 0.1 * kk)], [1, col(Lt.key || '#ffe0b0', 0)]]); ctx.fillRect(-420, -440, 840, 940);
    ctx.restore();
    // a soft edge (no ink), the rim light on the key side
    ctx.save(); ctx.filter = 'blur(1.6px)'; ctx.strokeStyle = col(hc, 0.6); ctx.lineWidth = 3; path(); ctx.stroke(); ctx.restore();
    cv2HairRim(ctx, Lt, path);
    // flyaways off the crown
    ctx.lineCap = 'round';
    for (const sd of sides) for (let k = 0; k < (S.fly ?? 5); k++) { const m = Math.floor(sd.M * (0.06 + 0.4 * hash(k * 5.3 + sd.sd + (P.seed || 1)))), p = sd.go[m], q = sd.go[Math.min(sd.M - 1, m + 2)], dx = q[0] - p[0], dy = q[1] - p[1], dl = Math.hypot(dx, dy) || 1, nx = dy / dl * -sd.sd, ny = -dx / dl * -sd.sd;
        const wv = fbm(t * 0.8 + k, k + sd.sd * 3) * 4; ctx.strokeStyle = col(hi, (0.22 + 0.14 * hash(k + 9)) * sd.lit); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[0] + dx * 1.6 + nx * (6 + wv), p[1] + dy * 1.6 + ny * (6 + wv), p[0] + dx * 3 + nx * (2 + wv), p[1] + dy * 3 + ny * (2 + wv)); ctx.stroke(); }
    return path;
}
// a guide point set for one side, moved with the head's turn the way the face's own outline moves (cv2HeadPts): the
// crown barely, the bangs with the forehead, the inner edge with the face's edge, the outer fall a little more on the far side
function ssGuide(pts, sd, inner, e, fx, sw, bob, o = {}) {
    const yaw = clamp(e.yaw || 0, -0.5, 0.5), farK = sd * yaw < 0 ? 1.35 : 0.7;
    return pts.map(([x, y], i) => { let dx;
        if (i === 0 || y < -240) dx = fx(o.crownK ?? -4);
        else if (inner && y < -110) dx = fx(lerp(16, -8, clamp(Math.abs(x) / 136)));
        else if (inner) dx = fx(y > 80 ? 6 : -10) * farK * 1.1;
        else dx = fx(-10) * farK;
        const fall = clamp((y - (o.free ?? 40)) / 260);
        return [x + dx + sw * fall, y + bob * fall * 0.6]; });
}

// ---------------------------------------------------------------- Karin: 'feather70'
// shoulder-length honey blonde, a centre part, curtain bangs that open over the forehead and sweep past the outer
// ends of the brows, a straight fall over the ears to the shoulders, the ends flipped outward (1973)
function ssFeatherBack(ctx, P, e, Lt, t) {
    const fx = k => clamp(e.yaw || 0, -0.5, 0.5) * k * 3.0, sw = fbm(t * 0.5, (P.seed || 1) * 2) * 8 + (e.hairLag || 0) * 26 + (e.hairSwing || 0) * 60;
    ssBackMass(ctx, P, [[-150 + fx(-10), -170], [-176 + fx(-8), -30], [-184 + sw * 0.4, 130], [-192 + sw * 0.8, 250], [-214 + sw, 306], [-150 + sw, 330], [0 + sw, 326],
        [150 + sw, 330], [214 + sw, 306], [192 + sw * 0.8, 250], [184 + sw * 0.4, 130], [176 + fx(-8), -30], [150 + fx(-10), -170], [0, -262]], Lt);
}
function ssFeatherHair(ctx, P, e, Lt, t, fx) {
    const sd0 = P.seed || 1, sw = fbm(t * 0.5, sd0 * 2) * 7 + (e.hairLag || 0) * 24 + (e.hairSwing || 0) * 60, bob = e.hairBounce || 0, px = 4;
    const GO = [[px, -308], [66, -302], [124, -274], [162, -216], [178, -140], [183, -60], [183, 20], [181, 100], [183, 180], [190, 244], [210, 286], [236, 296]];
    const GI = [[px, -204], [30, -186], [62, -157], [90, -122], [112, -84], [127, -42], [131, 20], [129, 90], [131, 160], [144, 230], [168, 278], [200, 304]];
    const side = (sd, a) => { const m = (P_, isIn) => P_.map(([x, y], i) => [i === 0 ? x : sd * x, y + (sd < 0 && isIn && i > 1 && i < 6 ? a : 0)]);
        return { sd, gi: ssGuide(m(GI, true), sd, true, e, fx, sw * (sd > 0 ? 0.9 : 1), bob), go: ssGuide(m(GO, false), sd, false, e, fx, sw * (sd > 0 ? 0.9 : 1), bob), jag: [0.1, 0.45, 5, 2.2] }; };
    ssShell(ctx, P, e, Lt, t, fx, { sides: [side(1, 0), side(-1, 6)], sub: 6, tips: { n: 9, depth: 16 }, strands: 200, clumps: 13, locks: 9, fly: 6,
        sheens: [[0.12, 0.06, 0.25, 1.02, 1.1], [0.34, 0.05, -0.02, 0.62, 0.85], [0.6, 0.07, 0.05, 0.95, 0.55], [0.9, 0.035, 0.1, 1, 0.6]] });
}

// ---------------------------------------------------------------- the gunman: 'shag70'
// a dark shag: a side part on his left, a heavy fringe swept across to his right temple, the sides over the tops of the
// ears and flicking out at the earlobes, the back over the collar (drawn behind the torso)
function ssShagBack(ctx, P, e, Lt, t) {
    const fx = k => clamp(e.yaw || 0, -0.5, 0.5) * k * 3.0, sw = fbm(t * 0.6, (P.seed || 1) * 2) * 5 + (e.hairLag || 0) * 18;
    ssBackMass(ctx, P, [[-150 + fx(-10), -190], [-180 + fx(-8), -60], [-186, 60], [-180 + sw, 150], [-150 + sw, 206], [-96 + sw, 226], [0 + sw, 232], [96 + sw, 226], [150 + sw, 206], [180 + sw, 150], [186, 60], [180 + fx(-8), -60], [150 + fx(-10), -190], [0, -270]], Lt, { dark: 0.22 });
}
function ssShagHair(ctx, P, e, Lt, t, fx) {
    const sd0 = P.seed || 1, sw = fbm(t * 0.6, sd0) * 4 + (e.hairLag || 0) * 16 + (e.hairSwing || 0) * 40, bob = e.hairBounce || 0;
    const GOR = [[46, -334], [104, -322], [154, -282], [184, -210], [194, -130], [194, -50], [190, 16], [196, 58], [212, 84]];
    const GIR = [[46, -214], [84, -206], [114, -188], [132, -158], [138, -116], [138, -66], [139, -10], [148, 38], [172, 74]];
    const GOL = [[46, -334], [-24, -334], [-104, -310], [-160, -252], [-190, -166], [-198, -84], [-196, -6], [-192, 50], [-212, 86]];
    const GIL = [[46, -214], [6, -184], [-38, -158], [-84, -132], [-118, -108], [-136, -80], [-139, -24], [-146, 32], [-172, 72]];
    const R = { sd: 1, gi: ssGuide(GIR, 1, true, e, fx, sw, bob, { free: 0 }), go: ssGuide(GOR, 1, false, e, fx, sw, bob, { free: 0 }), jagOut: [0.3, 1, 8, 2.6] };
    const L_ = { sd: -1, gi: ssGuide(GIL, -1, true, e, fx, sw, bob, { free: 0 }), go: ssGuide(GOL, -1, false, e, fx, sw, bob, { free: 0 }), jag: [0.12, 0.66, 13, 2.4], jagOut: [0.3, 1, 8, 2.6] };
    ssShell(ctx, P, e, Lt, t, fx, { sides: [R, L_], sub: 6, tips: { n: 9, depth: 14 }, strands: 180, clumps: 14, locks: 9, fly: 5, shadowK: 0.42,
        sheens: [[0.13, 0.07, 0.2, 1.02, 1.0], [0.38, 0.06, 0.0, 0.75, 0.6], [0.74, 0.06, 0.1, 0.9, 0.45]] });
}

// ---------------------------------------------------------------- Elin: 'pony70' (dark chestnut, a centre part, combed back over
// the ears into a low ponytail; a few loose wisps at the temples)
function ssElinHair(ctx, P, e, Lt, t, fx) {
    const sd0 = P.seed || 1, sw = fbm(t * 0.55, sd0) * 3 + (e.hairLag || 0) * 10, bob = e.hairBounce || 0, kk = Lt.k ?? 1, lx = Lt.x ?? 0.5;
    const GO = [[0, -290], [64, -284], [118, -258], [152, -208], [166, -140], [168, -74], [164, -20], [158, 16]];
    const GI = [[0, -204], [40, -204], [80, -194], [110, -170], [126, -134], [134, -90], [138, -44], [148, 4]];
    const side = sd => { const m = P_ => P_.map(([x, y], i) => [i === 0 ? x : sd * x, y]);
        return { sd, gi: ssGuide(m(GI), sd, true, e, fx, 0, 0), go: ssGuide(m(GO), sd, false, e, fx, 0, 0), jag: [0.08, 0.5, 4, 2.2] }; };
    ssShell(ctx, P, e, Lt, t, fx, { sides: [side(1), side(-1)], sub: 6, tips: { n: 5, depth: 8 }, strands: 150, clumps: 10, locks: 6, fly: 6, endDark: 0.2,
        sheens: [[0.2, 0.08, 0.15, 1.02, 1.0], [0.5, 0.07, 0.0, 0.8, 0.5]] });
    // loose wisps from the temples past the cheekbones (they move with the head and the breath)
    ctx.lineCap = 'round'; const yaw = clamp(e.yaw || 0, -0.5, 0.5);
    for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) { const x0 = sd * (118 + k * 3) + fx(-6), y0 = -150 + k * 6, wv = fbm(t * 0.7 + k, sd * 4 + k) * 5 + sw * 0.6;
        ctx.strokeStyle = k % 2 ? col(_lt(P.hairCol, 0.3), 0.4 * (sd * lx > 0 ? 1 : 0.6) * kk) : col(_dk(P.hairCol, 0.2), 0.5); ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + sd * 6, y0 + 50, x0 - sd * (4 - wv), y0 + 100, x0 + sd * (2 + k * 2) + wv, y0 + 150 + k * 12); ctx.stroke(); }
}
// the ponytail seen behind the head (behind the torso): a soft tail at the nape, showing past the neck on a turn
function ssPonyBack(ctx, P, e, Lt, t) {
    const yaw = clamp(e.yaw || 0, -0.5, 0.5), fx = k => yaw * k * 3.0, sw = fbm(t * 0.6, (P.seed || 1) * 3) * 8 + (e.hairLag || 0) * 26 + (e.hairSwing || 0) * 50, x0 = fx(-40);
    ssBackMass(ctx, P, [[x0 - 40, 40], [x0 - 52, 130], [x0 - 46 + sw * 0.5, 220], [x0 - 20 + sw, 290], [x0 + 8 + sw, 300], [x0 + 34 + sw * 0.5, 230], [x0 + 46, 130], [x0 + 38, 40], [x0, 20]], Lt, { dark: 0.15 });
}

// ---------------------------------------------------------------- Maj: 'perm70' (a short perm of small tight curls)
function ssPermHair(ctx, P, e, Lt, t, fx) {
    const lx = Lt.x ?? 0.5, hc = P.hairCol, kk = Lt.k ?? 1, yaw = clamp(e.yaw || 0, -0.5, 0.5), sd0 = P.seed || 1;
    // silhouette: rounded, full at the sides, ending at the earlobes; a curly edge over the forehead
    const out = [[-178 + fx(-10), 64], [-192 + fx(-10), 18]];
    for (let i = 0; i <= 40; i++) { const a = lerp(Math.PI * 0.97, Math.PI * 2.03, i / 40), bump = 0.03 * Math.abs(Math.sin(i * 1.9 + sd0)) + 0.012 * hash(i + sd0);
        out.push([Math.cos(a) * 194 * (1 + bump) + fx(Math.sin(a) < -0.7 ? -4 : -10), -96 + Math.sin(a) * 222 * (1 + bump)]); }
    out.push([192 + fx(-10), 18], [178 + fx(-10), 64]);
    const inner = []; for (let i = 0; i <= 20; i++) { const u = i / 20, x = lerp(166, -166, u), bump = (i % 2 ? 0 : 8) + 4 * hash(i * 2.3 + sd0);
        const ax = Math.abs(x), y = ax > 126 ? lerp(-150, 58, (ax - 126) / 40) : -150 - 30 * Math.cos((x / 126) * Math.PI / 2) + bump; inner.push([x + fx(ax > 126 ? -10 : 12), y]); }
    const pts = out.concat(inner).map(([x, y]) => [x + (Math.sign(x) * yaw < 0 ? fx(-8) : 0), y]);
    const path = () => smoothPath(ctx, pts, true, 0.5);
    ssHairShadow(ctx, P, e, fx, path, 0.32);
    ctx.save(); path(); ctx.fillStyle = lg(ctx, 0, -330, 0, 70, [[0, col(_lt(hc, 0.12))], [0.4, col(hc)], [1, col(_dk(hc, 0.35))]]); ctx.fill(); ctx.clip();
    ctx.fillStyle = lg(ctx, -220, 0, 220, 0, lx >= 0 ? [[0, col(Lt.amb, 0.4)], [0.6, col(Lt.amb, 0)]] : [[0.4, col(Lt.amb, 0)], [1, col(Lt.amb, 0.4)]]); ctx.fillRect(-300, -400, 600, 600);
    // curls: small C-strokes and rings, each with a shaded underside and a lit top, packed densely; top-lit
    const r = rngFrom(sd0 * 13);
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 520; i++) { const x = (r() - 0.5) * 420, y = -340 + r() * 420, cr = 5 + r() * 4.5, a0 = r() * TAU;
        const topK = clamp((80 - y) / 380), litK = (x * lx > 0 ? 1 : 0.55) * kk;
        if (pass === 0) { ctx.strokeStyle = col(_dk(hc, 0.5), 0.32); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(x + 1.5, y + 2, cr, a0, a0 + 4.2); ctx.stroke(); }
        else { ctx.strokeStyle = col(_lt(hc, 0.36), (0.1 + 0.22 * topK) * litK); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, cr, -2.6 + r() * 0.6, -0.6 + r() * 0.6); ctx.stroke(); } }
    ctx.save(); ctx.filter = 'blur(10px)'; ctx.strokeStyle = col(_lt(hc, 0.4), 0.22 * kk); ctx.lineWidth = 34; ctx.beginPath(); ctx.arc(lx * 40, -120, 168, -2.5, -0.6); ctx.stroke(); ctx.restore();
    ctx.restore();
    // the outline breaks into curls: small bumps with a lit cap
    for (let i = 2; i < out.length - 2; i += 1) { const p = out[i]; const R_ = 9 + 3 * hash(i + sd0); ctx.fillStyle = col(i % 3 ? hc : _lt(hc, 0.06), 0.95); ellipse(ctx, p[0], p[1], R_, R_ * 0.9); ctx.fill();
        ctx.strokeStyle = col(_lt(hc, 0.32), (p[0] * lx > 0 ? 0.36 : 0.18) * kk); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(p[0], p[1], R_ * 0.6, -2.6, -0.5); ctx.stroke();
        ctx.strokeStyle = col(_dk(hc, 0.5), 0.4); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(p[0], p[1], R_ * 0.7, 0.4, 2.6); ctx.stroke(); }
    ctx.save(); ctx.filter = 'blur(1.4px)'; ctx.strokeStyle = col(hc, 0.5); ctx.lineWidth = 2.4; path(); ctx.stroke(); ctx.restore();
    cv2HairRim(ctx, Lt, path);
}

// ---------------------------------------------------------------- Sven: 'side70' (sandy, a side part on his right, long over the ears)
function ssSideHair(ctx, P, e, Lt, t, fx) {
    const sd0 = P.seed || 1, sw = fbm(t * 0.6, sd0) * 4 + (e.hairLag || 0) * 16 + (e.hairSwing || 0) * 40, bob = e.hairBounce || 0;
    const GOL = [[-52, -322], [-104, -306], [-150, -264], [-176, -196], [-182, -124], [-180, -70], [-176, -30], [-182, -6]];
    const GIL = [[-52, -214], [-82, -206], [-112, -188], [-130, -156], [-136, -116], [-140, -80], [-146, -46], [-160, -20]];
    const GOR = [[-52, -322], [22, -332], [100, -312], [156, -264], [182, -188], [188, -116], [184, -56], [190, -20]];
    const GIR = [[-52, -214], [-10, -180], [38, -156], [84, -138], [118, -116], [134, -88], [140, -56], [156, -30]];
    ssShell(ctx, P, e, Lt, t, fx, { sides: [{ sd: 1, gi: ssGuide(GIR, 1, true, e, fx, sw, bob, { free: 0 }), go: ssGuide(GOR, 1, false, e, fx, sw, bob, { free: 0 }), jag: [0.15, 0.6, 7, 3.4], jagOut: [0.6, 1, 7, 3] },
        { sd: -1, gi: ssGuide(GIL, -1, true, e, fx, sw, bob, { free: 0 }), go: ssGuide(GOL, -1, false, e, fx, sw, bob, { free: 0 }), jagOut: [0.6, 1, 7, 3] }],
        sub: 6, tips: { n: 7, depth: 12 }, strands: 150, clumps: 9, fly: 4, sheens: [[0.16, 0.07, 0.25, 1.02, 0.9], [0.42, 0.06, 0.0, 0.7, 0.55], [0.8, 0.06, 0.1, 0.9, 0.35]] });
}

// a back mass of hair behind the head and neck, filled with the long-hair tile, darker toward the neck
function ssBackMass(ctx, P, pts, Lt, o = {}) {
    const hc = P.hairCol;
    ctx.save(); smoothPath(ctx, pts, true, o.tension ?? 0.65); ctx.clip();
    ctx.fillStyle = shade(hc, o.dark ?? 0.28); ctx.fillRect(-400, -400, 800, 1000);
    ctx.globalAlpha = 0.75; ctx.fillStyle = ctx.createPattern(hvLongTile(hc), 'repeat'); ctx.fillRect(-400, -400, 800, 1000); ctx.globalAlpha = 1;
    ctx.fillStyle = rg(ctx, 0, 150, 40, 250, [[0, 'rgba(0,0,0,0.5)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-400, -400, 800, 1000);
    ctx.restore();
}

// ---------------------------------------------------------------- facial hair on V2 faces
// sideburns: thick, from the hairline in front of the ear down to the jaw angle (drawn before the hair)
function ssSideburns(ctx, P, e, Lt, fx) {
    const hc = P.hairCol, yaw = clamp(e.yaw || 0, -0.5, 0.5), far = yaw > 0 ? -1 : 1, k = P.sideburns, lx = Lt.x ?? 0.5;
    for (const sd of [-1, 1]) { if (sd === far && Math.abs(yaw) > 0.34) continue;
        const w_ = sd === far ? 0.7 : 1, x0 = sd * 140 * P.w + fx(-10) * (sd === far ? 1.4 : 0.6), r = rngFrom((P.seed || 1) + sd * 5);
        // from under the hair at the temple down in front of the ear to the jaw angle: wide at the top, tapering to a soft point
        const sh = [[x0 + sd * 2, -90], [x0 - sd * 26 * w_, -84], [x0 - sd * 30 * w_, 0], [x0 - sd * 26 * w_, 80], [x0 - sd * 16 * w_, 124], [x0 - sd * 4 * w_, 132], [x0 + sd * 2, 90], [x0 + sd * 4, 0]];
        ctx.save(); ctx.globalAlpha = k;
        ctx.save(); ctx.filter = 'blur(3px)'; smoothPath(ctx, sh, true, 0.6); ctx.fillStyle = lg(ctx, 0, -90, 0, 134, [[0, col(hc, 0.85)], [0.7, col(hc, 0.7)], [1, col(hc, 0.1)]]); ctx.fill(); ctx.restore();
        smoothPath(ctx, sh, true, 0.6); ctx.clip(); ctx.lineCap = 'round';
        for (let q = 0; q < 70; q++) { const yy = -90 + r() * 220, xx = x0 - sd * r() * 30 * w_; ctx.strokeStyle = r() < 0.3 ? col(_lt(hc, 0.3), sd * lx > 0 ? 0.22 : 0.1) : col(_dk(hc, 0.3), 0.4); ctx.lineWidth = 1 + r() * 0.8;
            ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - sd * 2, yy + 10 + r() * 8); ctx.stroke(); }
        ctx.restore(); }
}
// stubble: a speckle over the jaw, chin and upper lip (under the mouth and moustache)
function ssStubble(ctx, P, e, fx, chinY = 186) {
    const k = P.stubble; if (!k) return; const j = clamp(e.jaw || 0);
    ctx.save(); ctx.beginPath(); ctx.moveTo(-136 * P.w + fx(10), 40); ctx.quadraticCurveTo(-134 * P.w, 150, -60 + fx(20), chinY + 40 * j); ctx.quadraticCurveTo(fx(20), chinY + 16 + 40 * j, 60 + fx(20), chinY + 40 * j); ctx.quadraticCurveTo(134 * P.w, 150, 136 * P.w + fx(10), 40);
    ctx.quadraticCurveTo(80 + fx(40), 74, 60 + fx(46), 92); ctx.lineTo(-60 + fx(46), 92); ctx.quadraticCurveTo(-80 + fx(40), 74, -136 * P.w + fx(10), 40); ctx.closePath(); ctx.clip();
    ctx.filter = 'blur(6px)'; ctx.fillStyle = col('#3e3a40', 0.16 * k); ctx.fillRect(-300, 0, 600, 400); ctx.filter = 'none';
    ctx.globalAlpha = 0.45 * k; ctx.fillStyle = ctx.createPattern(ttStubble(), 'repeat'); ctx.fillRect(-300, 0, 600, 400);
    ctx.restore();
}
// a full 70s moustache: thick over the upper lip with a soft notch under the nose, the ends drooping just past the
// mouth corners; a soft edge and hairs combed down and out, a few over the lip (drawn after the mouth)
function ssMoustache(ctx, P, e, fx, j, sm) {
    const mc = P.moCol ? hex2rgb(P.moCol) : mix(P.hairCol, '#5a3a22', 0.25), my = 124 + 6 * j, mx = fx(46), w = 60 + 8 * sm, bot = my - 5 - 9 * sm, r = rngFrom((P.seed || 1) * 3);
    const sh = [[mx, 101], [mx + 14, 95], [mx + 38, 95], [mx + w - 4, 104], [mx + w + 8, 120], [mx + w + 10, bot + 18], [mx + w + 2, bot + 20], [mx + w - 8, bot + 6], [mx + 30, bot - 1], [mx, bot + 1],
                [mx - 30, bot - 1], [mx - w + 8, bot + 6], [mx - w - 2, bot + 20], [mx - w - 10, bot + 18], [mx - w - 8, 120], [mx - w + 4, 104], [mx - 38, 95], [mx - 14, 95]];
    const path = () => smoothPath(ctx, sh, true, 0.5);
    ctx.save(); ctx.globalAlpha = P.moustache;
    ctx.save(); ctx.filter = 'blur(2.4px)'; path(); ctx.fillStyle = col(mc, 0.55); ctx.fill(); ctx.restore();   // the soft outer edge
    ctx.save(); ctx.filter = 'blur(0.8px)'; ctx.translate(0, 1); ctx.scale(0.97, 0.96); ctx.translate(0, 4); path(); ctx.fillStyle = lg(ctx, 0, 92, 0, bot + 20, [[0, col(mc, 0.8)], [0.45, col(mc)], [1, col(_dk(mc, 0.25))]]); ctx.fill(); ctx.restore();
    ctx.save(); path(); ctx.clip(); ctx.lineCap = 'round';
    ctx.fillStyle = rg(ctx, mx, 104, 4, 70, [[0, col(_lt(mc, 0.25), 0.22)], [1, col(_lt(mc, 0.25), 0)]]); ctx.fillRect(mx - 100, 80, 200, 80);   // the top of the lip's curve catches light
    for (let q = 0; q < 150; q++) { const u = r() * 2 - 1, x = mx + u * (w + 4), y = lerp(96, bot + 8, r()), a = Math.PI / 2 + u * 0.85; ctx.strokeStyle = r() < 0.28 ? col(_lt(mc, 0.3), 0.3) : col(_dk(mc, 0.4), 0.42); ctx.lineWidth = 0.9 + r() * 0.9;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (9 + r() * 7), y + Math.sin(a) * (9 + r() * 7)); ctx.stroke(); }
    ctx.restore();
    // hairs breaking the lower edge over the lip
    ctx.lineCap = 'round'; for (let q = 0; q < 40; q++) { const u = r() * 2 - 1, x = mx + u * (w - 4), y = bot - 4 + Math.abs(u) * 8 + r() * 4, a = Math.PI / 2 + u * 0.7; ctx.strokeStyle = col(_dk(mc, 0.2), 0.35); ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (5 + r() * 5), y + Math.sin(a) * (5 + r() * 5)); ctx.stroke(); }
    ctx.restore();
}
// a lived-in face (the gunman): soft nasolabial folds and a faint crease under the eyes (under the mouth and eyes)
function ssRugged(ctx, P, e, fx, j, sm) {
    const k = P.rugged; ctx.save(); ctx.filter = 'blur(2.6px)'; ctx.lineCap = 'round';
    for (const sd of [-1, 1]) { ctx.strokeStyle = col(P.skin.dark, (0.16 + 0.1 * sm) * k); ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(sd * 42 + fx(50), 72); ctx.quadraticCurveTo(sd * (70 + 10 * sm) + fx(46), 100, sd * (72 + 12 * sm) + fx(44), 146 + 10 * j); ctx.stroke(); }
    ctx.restore();
}
// glasses (after the face, in hvFaceFront's frame)
function ssGlasses(ctx, P, e, Lt, fx) {
    if (P.glasses === 'aviator') {
        const fr = '#b8954a', frD = '#6a4a1e';
        for (const sd of [-1, 1]) { const cx = sd * 66 * P.w + fx(38), cy = 10;
            const lens = () => { ctx.beginPath(); ctx.moveTo(cx - sd * 50, -30); ctx.bezierCurveTo(cx - sd * 10, -40, cx + sd * 50, -38, cx + sd * 56, -18); ctx.bezierCurveTo(cx + sd * 62, 10, cx + sd * 50, 52, cx + sd * 10, 56); ctx.bezierCurveTo(cx - sd * 30, 58, cx - sd * 50, 30, cx - sd * 52, 0); ctx.closePath(); };
            lens(); ctx.fillStyle = lg(ctx, 0, -40, 0, 60, [[0, 'rgba(60,34,16,0.86)'], [0.55, 'rgba(110,70,34,0.62)'], [1, 'rgba(180,130,80,0.3)']]); ctx.fill();
            ctx.save(); lens(); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = col(Lt.key || '#ffe0b0', 0.35); ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(cx - 40, 50); ctx.lineTo(cx + 30, -40); ctx.stroke(); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - 14, 56); ctx.lineTo(cx + 50, -26); ctx.stroke(); ctx.restore();
            lens(); ctx.strokeStyle = frD; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = fr; ctx.lineWidth = 2.6; ctx.stroke();
            ctx.strokeStyle = fr; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + sd * 56, -18); ctx.lineTo(sd * 150 * P.w - fx(10), -14); ctx.stroke(); }
        // the double bridge
        ctx.strokeStyle = fr; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-16 + fx(38), -30); ctx.lineTo(16 + fx(38), -30); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-14 + fx(38), -10); ctx.quadraticCurveTo(fx(38), -20, 14 + fx(38), -10); ctx.stroke();
    } else if (P.glasses === 'big70') {
        const fr = '#5a3418';
        for (const sd of [-1, 1]) { const cx = sd * 64 * P.w + fx(38), cy = 4;
            ctx.beginPath(); ctx.roundRect(cx - 54, cy - 46, 108, 96, 30); ctx.fillStyle = 'rgba(220,235,255,0.07)'; ctx.fill();
            ctx.lineWidth = 8; ctx.strokeStyle = lg(ctx, cx - 54, 0, cx + 54, 0, [[0, '#3a200e'], [0.4, '#8a5428'], [0.7, '#4a2812'], [1, '#7a4a22']]); ctx.stroke();
            ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 34, cy - 30); ctx.lineTo(cx - 12, cy - 38); ctx.stroke();
            ctx.strokeStyle = fr; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx + sd * 54, cy - 28); ctx.lineTo(sd * 150 * P.w - fx(10), -10); ctx.stroke(); }
        ctx.strokeStyle = fr; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-12 + fx(38), -14); ctx.quadraticCurveTo(fx(40), -24, 12 + fx(38), -14); ctx.stroke();
    }
}
// Karin's thin gold chain with a small oval pendant, lying on the skin of the open collar (in the torso frame)
function ssChain(ctx, P, e, Lt, nb, nk, fp) {
    const a = fp(-nk - 6, nb - 34), c = fp(nk + 6, nb - 34), ctl = [fp(0, nb)[0], nb + 150], low = [0.25 * a[0] + 0.5 * ctl[0] + 0.25 * c[0], 0.25 * a[1] + 0.5 * ctl[1] + 0.25 * c[1]];
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(70,40,10,0.3)'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(a[0], a[1] + 3); ctx.quadraticCurveTo(ctl[0], ctl[1] + 3, c[0], c[1] + 3); ctx.stroke();
    ctx.strokeStyle = '#d8b25a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(ctl[0], ctl[1], c[0], c[1]); ctx.stroke();
    const pq = [low[0], low[1] + 15]; ctx.fillStyle = 'rgba(60,30,10,0.25)'; ellipse(ctx, pq[0] + 3, pq[1] + 4, 9, 12); ctx.fill();
    ctx.fillStyle = lg(ctx, pq[0] - 9, pq[1] - 12, pq[0] + 9, pq[1] + 12, [[0, '#fff0b8'], [0.5, '#d8a840'], [1, '#7a5418']]); ellipse(ctx, pq[0], pq[1], 9, 12); ctx.fill();
    ctx.strokeStyle = '#6a4610'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,240,0.9)'; ellipse(ctx, pq[0] - 3, pq[1] - 4, 2.4, 3); ctx.fill();
    ctx.restore();
}
// ---------------------------------------------------------------- hook the new looks into the face
const SS_HAIR = { feather70: ssFeatherHair, shag70: ssShagHair, pony70: ssElinHair, perm70: ssPermHair, side70: ssSideHair };
{ const _hb = ttHairBack; ttHairBack = function (ctx, P, e, Lt, t, fx) {
    if (P.v2 && SS_HAIR[P.hair]) return;   // the long backs are drawn with the bust (behind the torso), the short ones have none
    return _hb(ctx, P, e, Lt, t, fx); }; }
{ const _h = ttHair; ttHair = function (ctx, P, e, Lt, t, fx) {
    if (P.v2 && P.stubble) ssStubble(ctx, P, e, fx);
    if (P.v2 && P.sideburns) ssSideburns(ctx, P, e, Lt, fx);
    if (P.v2 && SS_HAIR[P.hair]) return SS_HAIR[P.hair](ctx, P, e, Lt, t, fx);
    return _h(ctx, P, e, Lt, t, fx); }; }
{ const _m = cv2Mouth; cv2Mouth = function (ctx, P, e, fx, Lt, t, j, sm) { if (P.rugged) ssRugged(ctx, P, e, fx, j, sm); _m(ctx, P, e, fx, Lt, t, j, sm); if (P.moustache) ssMoustache(ctx, P, e, fx, j, sm); }; }
{ const _b = cv2Brow; cv2Brow = function (ctx, P, e, sd, fx, w) {
    if (P.rugged) { ctx.save(); ctx.filter = 'blur(2px)'; ctx.strokeStyle = col(P.skin.dark, 0.2 * P.rugged); ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sd * 34 + fx(40), 38); ctx.quadraticCurveTo(sd * 66 + fx(38), 48, sd * 98 + fx(36), 34); ctx.stroke(); ctx.restore(); }
    if (!P.browAsym) return _b(ctx, P, e, sd, fx, w); ctx.save(); ctx.translate(0, sd > 0 ? -P.browAsym * 60 : 0); _b(ctx, P, e, sd, fx, w); ctx.restore(); }; }
{ const _ff = hvFaceFront; hvFaceFront = function (ctx, x, y, s, P, ex, Lt, t) { _ff(ctx, x, y, s, P, ex, Lt, t);
    if (!P.glasses || P.glasses === 'wire' || ex && ex.noGlasses) return;
    const e = Object.assign({}, TT_EX0, ex), yaw = clamp(e.yaw, -0.5, 0.5), fx = k => yaw * k * 3.0, pf = e.pitch * 30;
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.roll || 0); ctx.scale(s, s); ctx.translate(0, -e.pitch * 6 + (e.bob || 0) * 14 + pf * 0.8); ssGlasses(ctx, P, e, Lt, fx); ctx.restore(); }; }
// the bust: the backs of the long styles go behind the torso
{ const _bu = ttBust; ttBust = function (ctx, P, e, Lt, t, o = {}) {
    if (P.v2 && !o.noBackHair) { if (P.hair === 'feather70') ssFeatherBack(ctx, P, e, Lt, t); else if (P.hair === 'shag70') ssShagBack(ctx, P, e, Lt, t); else if (P.hair === 'pony70') ssPonyBack(ctx, P, e, Lt, t); }
    return _bu(ctx, P, e, Lt, t, o); }; }
