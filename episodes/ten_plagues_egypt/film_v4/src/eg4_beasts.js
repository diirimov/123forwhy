// ============================================================================
// THE TEN PLAGUES OF EGYPT · V4 animals: Egyptian long-horned cattle, sheep and goats, painted with the same
// material system as the people (eg4_paint.js), so a cow and its farmer belong to one film.
//
// Anatomy (side view, facing +x, ground y = 0; ox at s = 1: withers 300 high, ~410 from the point of the shoulder to
// the buttock, chest floor 150 above the ground: legs are half the height, as in real cattle):
//   body     one smooth barrel through withers, back, loin, hooks, tail head, pins, buttock, thigh, flank fold, belly,
//            girth, brisket and the point of the shoulder; it flattens where it rests on the ground;
//   neck     a deep muscular neck (160 at the base, 100 at the throat) with a crest and a hanging dewlap;
//   head     a heavy bovine skull: poll between the horns, broad forehead, brow over the eye, long straight nasal
//            bridge, broad wet muzzle, a deep round cheek (masseter) and jaw; ears set horizontally under the horns;
//   horns    the lyre horns of the tomb paintings (up, out, tips turning in), ridged at the base, cream to dark tips;
//   legs     shoulder → elbow → knee (carpus) → fetlock → pastern → cloven hoof with dewclaws; hip → stifle → hock
//            (pointing back, with the Achilles line) → fetlock → hoof. Muscle above, bone and tendon below. Each leg is
//            one skinned outline inside the body's single silhouette: no hinges, no seams.
//   coat     piebald (black on cream, the classic), red with a white underline, dun with dark shoulders, black with a
//            blaze; crisp irregular patches, white socks, a short-hair texture, and the bony landmarks a lean animal
//            shows (scapula, ribs when sick, hooks, pins, flank fold).
// Poses blend between keys: stand → headLow (sick) → kneel (front knees fold first) → lie (sternal, legs tucked) →
// rest (lying with the head laid along the ground). Life: breathing, ear flicks, tail swish, blinks, tremor, head sway.
// Sheep (Egyptian long-legged sheep, horizontal twisted horns on the rams, wool) and goats (scimitar horns, beard, long
// ears, shaggy coat) reuse the skeleton with their own proportions, heads and coats.
// ============================================================================
'use strict';
const BEAST = {};
BEAST.SPEC = {
    ox:    { k: 1, fl: [74, 86, 52, 20], hl: [72, 100, 66, 20], legW: 1, horn: 'lyre', bx: 1, hk: 1 },
    sheep: { k: 0.5, fl: [70, 96, 66, 20], hl: [70, 108, 78, 20], legW: 0.7, horn: 'spiral', bx: 0.86, hk: 1.15 },
    goat:  { k: 0.54, fl: [70, 94, 64, 20], hl: [70, 106, 76, 20], legW: 0.72, horn: 'scimitar', bx: 0.8, hk: 1.12 },
};
BEAST.COATS = {
    piebald: { base: '#ebe3d2', patch: '#2a221f', patch2: '#352a25', sock: '#f3ede0', muzzle: '#3c302c', hoof: '#2a201c', horn: ['#efe3c6', '#b49a70', '#3e3022'], shadow: 'rgba(58,50,82,0.6)', key: 'rgba(255,236,200,0.22)', pattern: 'pied' },
    red:     { base: '#9c4f2c', patch: '#f0e6d4', patch2: '#7c3c22', sock: '#efe4d2', muzzle: '#4a302a', hoof: '#2a1c16', horn: ['#efe0c0', '#b0946a', '#3a2c20'], shadow: 'rgba(56,22,30,0.6)', key: 'rgba(255,214,166,0.24)', pattern: 'underline' },
    dun:     { base: '#c39462', patch: '#7c5030', patch2: '#a87a4c', sock: '#e8dcc6', muzzle: '#3e2e26', hoof: '#2a1e16', horn: ['#f0e4c8', '#bca074', '#4a3a28'], shadow: 'rgba(66,38,40,0.58)', key: 'rgba(255,228,184,0.24)', pattern: 'dun' },
    black:   { base: '#2f2725', patch: '#e8e0d0', patch2: '#1c1614', sock: '#ebe2d2', muzzle: '#2a201e', hoof: '#18120e', horn: ['#ece0c4', '#a88c64', '#2a2018'], shadow: 'rgba(10,8,18,0.5)', key: 'rgba(255,222,186,0.3)', pattern: 'underline', blaze: true },
    wool:    { base: '#e8dfcc', patch: '#d2c4aa', patch2: '#bba98e', sock: '#3e322c', muzzle: '#2e2420', hoof: '#221a16', horn: ['#efe0c2', '#c0a074', '#5a4630'], shadow: 'rgba(76,64,82,0.52)', key: 'rgba(255,240,214,0.28)', face: '#4e3c32', pattern: 'wool' },
    woolbrown: { base: '#9c7656', patch: '#7c5c42', patch2: '#b28c68', sock: '#2c221c', muzzle: '#2a1e18', hoof: '#1e1612', horn: ['#efe0c2', '#bc9c70', '#4a3a28'], shadow: 'rgba(44,26,28,0.56)', key: 'rgba(255,226,190,0.26)', face: '#3c2c22', pattern: 'wool' },
    goatblack: { base: '#2c2422', patch: '#d8ccb6', patch2: '#4a3a32', sock: '#2c2422', muzzle: '#1a1412', hoof: '#120e0c', horn: ['#d8c8a8', '#8a7454', '#2a2018'], shadow: 'rgba(8,6,14,0.5)', key: 'rgba(255,222,186,0.32)', pattern: 'shag' },
    goatpied:  { base: '#e4d8c2', patch: '#6c4c34', patch2: '#3c2c24', sock: '#e8dcc6', muzzle: '#3e3028', hoof: '#1e1612', horn: ['#e0d0b0', '#9a8060', '#3a2c20'], shadow: 'rgba(58,44,62,0.55)', key: 'rgba(255,236,200,0.24)', pattern: 'pied' },
    goatred:   { base: '#8a5a36', patch: '#e6d8c0', patch2: '#5e3a24', sock: '#d8c8ae', muzzle: '#2e2018', hoof: '#1a120e', horn: ['#e0d0b0', '#9a8060', '#3a2c20'], shadow: 'rgba(44,22,26,0.56)', key: 'rgba(255,220,180,0.28)', pattern: 'shag' },
};
// ---------------------------------------------------------------- pose keys
// fd / rd: how far the shoulder / hip drop from standing; poll: the poll relative to the withers; ha: head angle
// (0 = muzzle forward, PI/2 = straight down); fA / hA: absolute segment angles of the front / hind legs
// [upper, middle, cannon, pastern] (0 = +x, PI/2 = down); ear: 0 alert .. 1 hanging
const BK = {
    stand:   { fd: 0, rd: 0, poll: [158, -58], ha: 0.72, ear: 0.15, fA: [1.82, 1.455, 1.49, 1.06], hA: [1.11, 2.19, 1.48, 1.06] },
    alert:   { fd: 0, rd: 0, poll: [158, -80], ha: 0.62, ear: -0.1, fA: [1.82, 1.455, 1.49, 1.06], hA: [1.11, 2.19, 1.48, 1.06] },
    graze:   { fd: 4, rd: 0, poll: [150, 160], ha: 1.5, ear: 0.2, fA: [1.86, 1.42, 1.49, 1.06], hA: [1.11, 2.19, 1.48, 1.06] },
    headLow: { fd: 8, rd: 0, poll: [146, 116], ha: 1.32, ear: 0.75, fA: [1.84, 1.5, 1.52, 1.1], hA: [1.14, 2.14, 1.5, 1.08] },
    kneel:   { fd: 79, rd: 2, poll: [150, 70], ha: 1.05, ear: 0.7, fA: [2.3, 1.35, 3.05, 2.6], hA: [1.13, 2.17, 1.49, 1.06] },
    lie:     { fd: 135, rd: 120, poll: [150, -18], ha: 0.86, ear: 0.6, fA: [1.98, 0.16, 3.1, 3.55], hA: [0.86, 2.7, 0.04, 0.32] },
    rest:    { fd: 140, rd: 124, poll: [206, 64], ha: 0.22, ear: 0.95, fA: [1.96, 0.18, 0.05, 0.3], hA: [0.86, 2.7, 0.04, 0.32], fAf: [1.98, 0.16, 3.1, 3.55] },
};
// far legs: their own angles where a pose gives them (a resting ox stretches the near foreleg, tucks the far one)
for (const k of Object.keys(BK)) { if (!BK[k].fAf) BK[k].fAf = BK[k].fA.slice(); }
BK.lie.fAf = [1.98, 0.16, 3.1, 3.55];
BEAST.lerpPose = function (a, b, u) {
    const o = {};
    for (const k of Object.keys(a)) { const va = a[k], vb = b[k]; o[k] = Array.isArray(va) ? va.map((v, i) => lerp(v, vb[i], u)) : lerp(va, vb, u); }
    return o;
};
// a position along a sequence of keys: u in [0, n-1]; each step eased
BEAST.seq = function (names, u) {
    const i = clamp(Math.floor(u), 0, names.length - 2), f = clamp(u - i);
    return BEAST.lerpPose(BK[names[i]], BK[names[i + 1]], smooth(f));
};
BEAST.fk = function (top, angs, lens) {
    const J = [top]; let p = top;
    for (let i = 0; i < lens.length; i++) { p = [p[0] + Math.cos(angs[i]) * lens[i], p[1] + Math.sin(angs[i]) * lens[i]]; J.push(p); }
    return J;
};
// ---------------------------------------------------------------- body landmarks
BEAST.body = function (sp, pose, lf) {
    const br = lf.breath || 0, fd = pose.fd, rd = pose.rd, ang = Math.atan2(fd - rd, 330), mid = [0, (fd + rd) / 2];
    const bx = (BEAST.SPEC[sp] || {}).bx || 1;
    const T = p => { const q = P4.rot([p[0] * bx, p[1]], ang), y = q[1] + mid[1]; return [q[0] + mid[0], y > -14 ? -14 + 18 * Math.tanh((y + 14) / 18) : y]; };
    const B = { T, ang };
    const bel = (fd + rd) / 2 > 60 ? 10 : 0;        // lying: the belly spreads a little
    B.withers = T([104, -303]); B.back = T([22, -288 - br * 1.5]); B.loin = T([-78, -292]); B.hook = T([-132, -304]); B.rump = T([-168, -298]);
    B.tailhead = T([-196, -293]); B.pin = T([-212, -268]); B.buttock = T([-222, -236]); B.thighBack = T([-218, -198]); B.gaskinBack = T([-205, -158]);
    B.stifleFront = T([-108, -158]); B.flank = T([-118, -178]); B.belly1 = T([-60, -138 - br * 2 + bel]); B.belly = T([10, -126 - br * 3 + bel]); B.girth = T([98, -138 - br]);
    B.elbowPt = T([132, -150]); B.brisket = T([178, -168]); B.chest = T([198, -212]); B.shoulderPt = T([194, -238]);
    B.shoulderJ = T([160, -232]); B.hipJ = T([-150, -235]); B.mid = mid; B.bx = bx;
    return B;
};
BEAST.HEAD = {
    ox: { top: [[-6, -14], [10, -18], [34, -12], [60, -1], [96, 12], [132, 26], [150, 38]], muzzle: [[159, 52], [158, 70], [148, 84]],
          bottom: [[126, 88], [110, 94], [88, 92], [62, 88], [40, 80], [22, 66], [8, 48], [-6, 26]],
          eye: [44, 16], ear: [4, 10], horn: [8, -14], nostril: [149, 52], mouth: [[154, 80], [124, 86]], cheek: [46, 58], er: 10.5 },
    sheep: { top: [[-6, -12], [12, -16], [34, -12], [60, -2], [88, 12], [110, 28], [122, 42]], muzzle: [[128, 56], [124, 70], [114, 78]],
          bottom: [[96, 80], [78, 80], [58, 76], [40, 70], [22, 60], [8, 44], [-6, 24]],
          eye: [40, 12], ear: [4, 8], horn: [6, -10], nostril: [122, 52], mouth: [[124, 72], [100, 76]], cheek: [40, 50], er: 9 },
    goat: { top: [[-6, -12], [12, -16], [34, -10], [58, 0], [84, 14], [104, 28], [116, 40]], muzzle: [[122, 52], [119, 66], [108, 72]],
          bottom: [[92, 74], [74, 74], [56, 70], [38, 64], [22, 56], [8, 42], [-6, 24]],
          eye: [38, 10], ear: [4, 8], horn: [8, -12], nostril: [116, 48], mouth: [[118, 66], [94, 70]], cheek: [38, 46], er: 9, beard: [[78, 72], [92, 130], [62, 76]] },
};
// ---------------------------------------------------------------- life
BEAST.life = function (t, seed, o = {}) {
    const sick = o.sick ?? 0;
    const br = Math.sin(t * (o.breathRate || (2.0 + sick * 1.4)) + seed) * (1 + sick * 0.9);
    const bt = (t + hash(seed) * 4) % (3.1 + hash(seed + 1) * 2.4);
    const blink = bt < 0.18 ? Math.sin(bt / 0.18 * Math.PI) : 0;
    const earF = Math.max(0, Math.sin(t * 1.3 + seed * 3)) ** 18;
    const tail = Math.sin(t * (1.5 + sick * 0.4) + seed * 2) * (0.5 - sick * 0.35) + 0.3 * Math.sin(t * 4.1 + seed) * Math.max(0, Math.sin(t * 0.7 + seed)) ** 6;
    const sway = Math.sin(t * 0.8 + seed) * (1 + sick * 1.5);
    const trem = sick * (Math.sin(t * 37 + seed) * 0.6 + Math.sin(t * 53 + seed * 2) * 0.4);
    return { breath: br, blink, earF, tail, sway, trem, sick };
};
// ---------------------------------------------------------------- leg profiles (half widths: side -1 = front, +1 = back)
BEAST.PF = P4.prof([[0, 42, 36], [0.2, 36, 32], [0.32, 31, 28], [0.42, 25, 19], [0.6, 16, 13], [0.68, 15.5, 14], [0.74, 11.5, 10.5], [0.88, 10.5, 10.5], [0.92, 12.5, 14.5], [1, 10.5, 10]]);
BEAST.PH = P4.prof([[0, 52, 48], [0.14, 46, 46], [0.28, 36, 42], [0.4, 28, 33], [0.52, 20, 22], [0.62, 14.5, 15], [0.67, 12.5, 17], [0.72, 10.5, 10.5], [0.9, 10.5, 10.5], [0.93, 12.5, 14.5], [1, 10.5, 10]]);
// ---------------------------------------------------------------- draw one animal
// sp 'ox' | 'sheep' | 'goat'; coat: key of BEAST.COATS; pose from BK or BEAST.seq; o: { seed, sick, dir (1 faces right,
// -1 left), look overrides, lid (0 open .. 1 closed), eyeDull, shadow, L (key light dir), rim (rim colour) }
BEAST.draw = function (ctx, x, y, s, sp, coatName, pose, t, o = {}) {
    const S = BEAST.SPEC[sp], C = BEAST.COATS[coatName] || BEAST.COATS.piebald, seed = o.seed || 1;
    const lf = o.life || BEAST.life(t, seed, o), dir = o.dir || 1;
    const P = Object.assign({}, pose); P.poll = [P.poll[0] + lf.sway * 2.5, P.poll[1] + lf.sway * 2 + lf.trem * 1.5];
    P.ha += lf.sway * 0.01;
    const B = BEAST.body(sp, P, lf), lw = S.legW;
    const LK = o.L || [-0.6, 0.8];
    const look = Object.assign({ L: LK, shadow: C.shadow, key: C.key, rim: o.rim || 'rgba(255,234,196,0.85)', rimW: 4, rimBlur: 4, form: 0.75, core: 0.8, coreBlur: 30, hi: 0.32, occ: 0.32, inkW: 1.4, ink: 'rgba(40,24,18,0.68)', tex: 'hide', texA: 0.09, texS: 1.4, bounce: 0.3 }, o.look || {});
    ctx.save(); ctx.translate(x, y); ctx.scale(s * S.k * dir, s * S.k);
    const lying = (P.fd + P.rd) / 2 > 60;
    if (o.shadow !== false) P4.contact(ctx, -6, 4, lying ? 270 : 250, lying ? 46 : 30, o.shadowA ?? 0.42);
    // legs (FK from the shoulder / hip joints, which ride the body)
    const lens = sp === 'ox' ? S.fl : S.fl, hls = S.hl;
    const legs = {
        nF: BEAST.fk(B.shoulderJ, P.fA.map(a => a + lf.trem * 0.008), lens),
        nH: BEAST.fk(B.hipJ, P.hA, hls),
        fF: BEAST.fk(P4.add(B.shoulderJ, [-16, -2]), (P.fAf || P.fA).map((a, i) => a + [0.06, -0.08, -0.02, 0][i] * (lying ? -1.5 : 1)), lens),
        fH: BEAST.fk(P4.add(B.hipJ, [18, -2]), P.hA.map((a, i) => a + [-0.04, 0.07, 0.02, 0][i] * (lying ? -1 : 1)), hls),
    };
    if (sp !== 'ox') for (const k of Object.keys(legs)) legs[k][0] = P4.add(legs[k][0], [0, 0]);
    const profF = (u, sd) => BEAST.PF(u, sd) * (u > 0.4 ? lw : lerp(1, lw, u / 0.4)), profH = (u, sd) => BEAST.PH(u, sd) * (u > 0.4 ? lw : lerp(1, lw, u / 0.4));
    const legPath = (J, prof) => P4.limb(J, prof, { n: 90, blend: 0.22 });
    // --- far legs (behind the body, cooler and darker)
    if (o.drawFar !== false) {
        const M = P4.mat(ctx, [-340, -350, 340, 110], { key: 'bf' });
        M.x.fillStyle = P4.shade(C.base, -0.3); M.x.fill(legPath(legs.fF, profF)); M.x.fill(legPath(legs.fH, profH));
        M.atop(a => BEAST.socks(a, sp, coatName, C, legs.fF, legs.fH, -0.3));
        M.end(Object.assign({}, look, { form: 0.5, core: 0.95, rimA: 0.45, hi: 0.12, tex: null }));
        BEAST.hoof(ctx, legs.fF, C, true, lw); BEAST.hoof(ctx, legs.fH, C, true, lw);
    }
    // --- tail (behind the near thigh)
    const tb = B.tailhead, sw = lf.tail, hang = lying ? 0.55 : 1;
    const tailJ = [P4.add(tb, [6, 4]), P4.add(tb, [-22 - sw * 6, 46 * hang]), P4.add(tb, [-26 - sw * 22, 118 * hang]), P4.add(tb, [-20 - sw * 42, 186 * hang]), P4.add(tb, [-18 - sw * 54, 228 * hang])];
    if (lying) { tailJ[3] = [tailJ[3][0], Math.min(tailJ[3][1], -4)]; tailJ[4] = [tailJ[4][0] + 30, Math.min(tailJ[4][1], -2)]; }
    BEAST.tail(ctx, sp, tailJ, C, look, lf);
    // --- the main material: barrel + neck + head + near legs as one silhouette
    const H = BEAST.HEAD[sp], poll = P4.add(B.withers, P.poll), ha = P.ha;
    const hk = S.hk || 1, HT = p => { const q = P4.rot([p[0] * hk, p[1] * hk], ha); return [q[0] + poll[0], q[1] + poll[1]]; };
    HT.m = [Math.cos(ha) * hk, Math.sin(ha) * hk, -Math.sin(ha) * hk, Math.cos(ha) * hk, poll[0], poll[1]];
    const head = P4.path([...H.top, ...H.muzzle, ...H.bottom].map(HT), true, 0.5);
    const throat = HT([4, 46]), jawAng = HT(sp === 'ox' ? [30, 76] : [24, 62]);
    const crest = P4.add(P4.v(B.withers, poll, 0.5), P4.mul(P4.perp(P4.nrm(P4.sub(poll, B.withers))), sp === 'ox' ? 20 : 12));
    const nk = sp === 'ox' ? 1 : 0.85;
    const throatMid = P4.add(P4.v(B.chest, throat, 0.5), P4.mul(P4.perp(P4.nrm(P4.sub(throat, B.chest))), -10 * nk));
    const body = new Path2D();
    P4.cr(body, [B.withers, B.back, B.loin, B.hook, B.rump, B.tailhead, B.pin, B.buttock, B.thighBack, B.gaskinBack, B.stifleFront, B.flank, B.belly1, B.belly, B.girth, B.elbowPt, B.brisket, B.chest, throatMid, throat, HT([-6, 26]), HT([-6, -14]), crest], true, 0.5);
    const dewlap = sp === 'ox' ? P4.path([HT([30, 84]), P4.add(P4.v(jawAng, B.brisket, 0.3), [0, 24]), P4.add(P4.v(jawAng, B.brisket, 0.65), [4, 34]), P4.add(B.brisket, [-4, 10]), B.chest, P4.v(throat, B.chest, 0.4)], true, 0.5) : null;
    const M = P4.mat(ctx, [-350, -480, 460, 110], { key: 'bb' }), mx = M.x;
    mx.fillStyle = C.base; mx.fill(body); mx.fill(head); if (dewlap) mx.fill(dewlap);
    mx.fill(legPath(legs.nF, profF)); mx.fill(legPath(legs.nH, profH));
    if (C.pattern === 'wool') BEAST.woolEdge(mx, B, seed, sp);
    if (C.pattern === 'shag') BEAST.shagEdge(mx, B, seed);
    M.atop(a => {
        BEAST.patches(a, sp, coatName, C, B, HT, seed);
        a.save(); const cl = new Path2D(); cl.rect(-3000, -3000, 6000, 6000); cl.addPath(body); a.clip(cl, 'evenodd');   // socks never paint the barrel
        BEAST.socks(a, sp, coatName, C, legs.nF, legs.nH, 0); a.restore();
        BEAST.anatomy(a, sp, B, P, C, legs, lf, HT, H);
        // muzzle (wet, darker), face colour for sheep
        if (C.face) { a.fillStyle = C.face; a.globalAlpha = 0.92; a.fill(head); a.globalAlpha = 1; }
        a.fillStyle = C.muzzle; a.globalAlpha = sp === 'ox' ? 0.8 : 0.6; a.beginPath(); P4.cr(a, [HT([126, 26]), HT([152, 36]), HT([162, 56]), HT([157, 78]), HT([140, 88]), HT([126, 74]), HT([120, 48])].map((p, i) => sp === 'ox' ? p : HT([[100, 26], [122, 36], [128, 54], [122, 70], [106, 78], [98, 64], [96, 44]][i])), true, 0.5); a.fill(); a.globalAlpha = 1;
        if (C.blaze) BEAST.drawMaskHead(a, HT.m, BEAST.mask('blazeHead', seed, C.patch, BEAST.HEADBOX, 0.5), 0.95);
    });
    M.end(look);
    // lying: the folded near legs lie OVER the barrel (forearm and knee in front of the chest, gaskin and hock over the
    // thigh, cannon along the ground): their own layer with a drop shadow, melting into the body at the elbow / stifle
    const lyF = clamp((P.fd - 92) / 30), lyH = clamp((P.rd - 46) / 40);
    const over = (J, prof, lens, amt, kn, from) => {
        if (amt <= 0.01) return;
        const tot = lens.reduce((a, b) => a + b), u0 = lens.slice(0, from).reduce((a, b) => a + b, 0) / tot;
        const sub = (u, sd) => prof(u0 + u * (1 - u0), sd), LP = P4.limb(J.slice(from), sub, { n: 96, blend: 0.22 });
        const ML = P4.mat(ctx, [-350, -360, 460, 110], { key: kn });
        ML.x.fillStyle = C.base; ML.x.fill(LP);
        ML.atop(a => {
            BEAST.patches(a, sp, coatName, C, B, HT, seed); BEAST.socks(a, sp, coatName, C, J, J, 0);
            a.save(); a.filter = 'blur(4px)'; a.strokeStyle = 'rgba(255,244,222,0.22)'; a.lineWidth = 7; a.beginPath(); a.moveTo(...P4.v(J[1], J[2], 0.2)); a.lineTo(...P4.v(J[1], J[2], 0.85)); a.stroke(); a.restore();
            a.save(); a.filter = 'blur(3px)'; a.fillStyle = 'rgba(255,244,222,0.25)'; a.beginPath(); a.arc(J[2][0] - 2, J[2][1] - 4, 9, 0, TAU); a.fill(); a.restore();
            // the fold where the lower leg tucks back under (or forward of) the upper one
            const d1 = P4.nrm(P4.sub(J[2], J[1])), d2 = P4.nrm(P4.sub(J[3], J[2]));
            if (d1[0] * d2[0] + d1[1] * d2[1] < -0.3) { a.save(); a.filter = 'blur(1.5px)'; a.strokeStyle = 'rgba(40,20,16,0.55)'; a.lineWidth = 3; a.lineCap = 'round'; a.beginPath(); const p0 = P4.v(J[2], J[3], 0.12), p1 = P4.v(J[2], J[3], 0.85); a.moveTo(p0[0], p0[1] - 8); a.quadraticCurveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 - 12, p1[0], p1[1] - 6); a.stroke(); a.restore(); }
        });
        ML.end(Object.assign({}, look, { form: 0.55, core: 0.75, coreBlur: 12, hi: 0.25, drop: 0.5, dropD: 6, dropBlur: 6, fade: from === 1 ? [J[1], 34, 84] : null, alpha: amt }));
    };
    const kneeFold = (J) => { const d1 = P4.nrm(P4.sub(J[2], J[1])), d2 = P4.nrm(P4.sub(J[3], J[2])); return d1[0] * d2[0] + d1[1] * d2[1] < 0; };
    over(legs.nF, profF, S.fl, lyF, 'blf', kneeFold(legs.nF) ? 2 : 1);
    over(legs.nH, profH, S.hl, lyH, 'blh', 2);
    BEAST.hoof(ctx, legs.nF, C, false, lw); BEAST.hoof(ctx, legs.nH, C, false, lw);
    BEAST.face(ctx, sp, HT, H, ha, C, P, lf, o, look);
    ctx.restore();
    return { B, HT, poll, legs };
};
// geometry only (no drawing): the body landmarks and the head transform an animal will have, for actors who touch it
BEAST.geom = function (sp, pose, t, o = {}) {
    const S = BEAST.SPEC[sp], seed = o.seed || 1, lf = o.life || BEAST.life(t, seed, o);
    const P = Object.assign({}, pose); P.poll = [P.poll[0] + lf.sway * 2.5, P.poll[1] + lf.sway * 2 + lf.trem * 1.5]; P.ha += lf.sway * 0.01;
    const B = BEAST.body(sp, P, lf), poll = P4.add(B.withers, P.poll), hk = S.hk || 1, ha = P.ha;
    const HT = p => { const q = P4.rot([p[0] * hk, p[1] * hk], ha); return [q[0] + poll[0], q[1] + poll[1]]; };
    return { B, HT, poll, H: BEAST.HEAD[sp] };
};
// an animal-local point to the screen, for an animal drawn at (x, y) with scale s facing dir
BEAST.toScreen = (x, y, s, sp, dir, p) => [x + p[0] * s * BEAST.SPEC[sp].k * (dir || 1), y + p[1] * s * BEAST.SPEC[sp].k];
BEAST.socks = function (a, sp, coatName, C, J1, J2, dk) {
    if (sp === 'ox' && !(coatName === 'piebald' || coatName === 'black' || coatName === 'red')) return;
    if (sp === 'goat' && coatName !== 'goatpied') return;
    a.save(); a.fillStyle = dk ? P4.shade(C.sock, dk) : C.sock; a.globalAlpha = 0.95;
    const cut = (J, from) => P4.limb(J.slice(from), () => 22, { n: 16 });
    a.fill(cut(J1, sp === 'sheep' ? 2 : 3)); a.fill(cut(J2, sp === 'sheep' ? 2 : 3));
    a.restore();
};
BEAST.hoof = function (ctx, J, C, dark, lw = 1) {
    const a = J[J.length - 2], b = J[J.length - 1], d = P4.nrm(P4.sub(b, a)), n = P4.perp(d), w = lw;
    const tip = P4.add(b, P4.mul(d, 20 * w)), heel = P4.add(b, P4.mul(n, 12 * w));
    // hoof: a wedge from the coronet to the toe on the ground
    const pts = [P4.add(b, P4.mul(n, -11 * w)), P4.add(tip, P4.mul(n, -12 * w)), P4.add(tip, P4.mul(n, 12 * w)), P4.add(heel, P4.mul(d, 10 * w))];
    ctx.save();
    const g = ctx.createLinearGradient(b[0], b[1], tip[0], tip[1]);
    const hc = dark ? P4.shade(C.hoof, -0.25) : C.hoof; g.addColorStop(0, P4.shade(hc, 0.25)); g.addColorStop(1, hc);
    ctx.fillStyle = g; ctx.beginPath(); P4.cr(ctx, pts, true, 0.25); ctx.fill();
    ctx.strokeStyle = 'rgba(30,18,12,0.7)'; ctx.lineWidth = 1.4; ctx.stroke();
    // the cleft and a sheen
    ctx.strokeStyle = 'rgba(10,6,4,0.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(...P4.add(P4.v(b, tip, 0.25), P4.mul(n, 1))); ctx.lineTo(...P4.add(tip, P4.mul(n, 1))); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,220,0.22)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(...P4.add(P4.v(b, tip, 0.2), P4.mul(n, -6 * w))); ctx.lineTo(...P4.add(P4.v(b, tip, 0.8), P4.mul(n, -8 * w))); ctx.stroke();
    // dewclaw
    const dc = P4.add(J[J.length - 2], P4.add(P4.mul(n, 14 * w), P4.mul(d, 6)));
    ctx.fillStyle = hc; ctx.beginPath(); ctx.ellipse(dc[0], dc[1], 5 * w, 3.5 * w, Math.atan2(d[1], d[0]), 0, TAU); ctx.fill();
    ctx.restore();
};
BEAST.woolEdge = function (x, B, seed, sp) {
    const r = rngFrom(seed * 7 + 1);
    const ring = [B.withers, B.back, B.loin, B.hook, B.rump, B.tailhead, B.pin, B.buttock, B.thighBack, B.gaskinBack, B.stifleFront, B.flank, B.belly1, B.belly, B.girth, B.elbowPt, B.brisket, B.chest];
    for (let i = 0; i < ring.length - 1; i++) {
        const a = ring[i], b = ring[i + 1];
        for (let k = 0; k < 3; k++) { const p = P4.v(a, b, (k + 0.3 + r() * 0.4) / 3); x.beginPath(); x.arc(p[0], p[1], 20 + r() * 14, 0, TAU); x.fill(); }
    }
};
BEAST.shagEdge = function (x, B, seed) {
    const r = rngFrom(seed * 7 + 3);
    const pts = [B.buttock, B.thighBack, B.gaskinBack, B.flank, B.belly1, B.belly, B.girth, B.elbowPt, B.brisket];
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 6; k++) {
        const p = P4.v(pts[i], pts[i + 1], (k + r()) / 6), L = 14 + r() * 26, lean = (r() - 0.65) * 16;
        x.beginPath(); x.moveTo(p[0] - 9, p[1] - 14); x.quadraticCurveTo(p[0] - 3 + lean * 0.4, p[1] + L * 0.55, p[0] + lean, p[1] + L); x.quadraticCurveTo(p[0] + 3 + lean * 0.5, p[1] + L * 0.45, p[0] + 9, p[1] - 14); x.fill();
    }
    // a mane of longer hair along the spine
    const sp = [B.withers, B.back, B.loin, B.hook];
    for (let i = 0; i < sp.length - 1; i++) for (let k = 0; k < 3; k++) { const p = P4.v(sp[i], sp[i + 1], (k + r()) / 3); x.beginPath(); x.ellipse(p[0], p[1] - 4, 24, 10, 0, 0, TAU); x.fill(); }
};
BEAST.blob = function (r, cx, cy, R, ax, ay, n = 12) {      // an irregular patch outline (seeded)
    const pts = [];
    for (let k = 0; k < n; k++) { const th = k / n * TAU, rr = R * (0.72 + r() * 0.5) * (k % 4 === 0 ? 0.8 : 1); pts.push([cx + Math.cos(th) * rr * ax, cy + Math.sin(th) * rr * ay]); }
    return pts;
};
// ---------------------------------------------------------------- organic coat patterns
// A coat pattern is an alpha mask grown from smooth noise (like real piebald cattle: irregular, with ragged roan
// edges and a few flecks), cached per animal and drawn in the body's own frame, so it travels and bends with it.
// kind: 'pied' (patches anywhere), 'under' (white belly, legs and brisket), 'blazeHead' (white face stripe).
BEAST.MASK = {};
BEAST.mask = function (kind, seed, colour, box, cov = 0.5) {
    const key = kind + '|' + seed + '|' + colour + '|' + cov; if (BEAST.MASK[key]) return BEAST.MASK[key];
    const [x0, y0, x1, y1] = box, u = 1, w = Math.ceil((x1 - x0) / u), h = Math.ceil((y1 - y0) / u);
    const n = P4.fbmTex(w, h, seed * 7 + kind.length, [90, 40, 14, 5], [0.58, 0.28, 0.1, 0.04]);
    { let m = 0, v2 = 0; for (let i = 0; i < n.length; i++) m += n[i]; m /= n.length; for (let i = 0; i < n.length; i++) v2 += (n[i] - m) ** 2; const sd = Math.sqrt(v2 / n.length) || 1;
      for (let i = 0; i < n.length; i++) n[i] = 0.56 + (n[i] - m) / sd * 0.1; }
    const f = P4.fbmTex(w, h, seed * 3 + 91, [6, 3], [0.6, 0.4]);
    const c = mkCanvas(w, h), x = c.getContext('2d'), id = x.createImageData(w, h), D = id.data, [r, g, b] = hex2rgb(colour);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const lx = x0 + i * u, ly = y0 + j * u, k = j * w + i;
        let v = n[k];
        if (kind === 'pied') v += (cov - 0.5) * 0.25 - clamp((ly + 120) / 100) * 0.1;
        else if (kind === 'under') v += clamp((ly + 168) / 46, -1.5, 1) * 0.24 + (cov - 0.5) * 0.2 + clamp((lx - 120) / 60) * clamp((ly + 210) / 60) * 0.15;
        else if (kind === 'blazeHead') { const d = Math.abs(ly - (-6 + (lx - 10) * 0.22)); v += 0.3 - d / 15 * 0.3 - clamp((lx - 128) / 26) * 0.3 - clamp((10 - lx) / 20) * 0.3; }
        const th = 0.56, edge = smooth(clamp((v - th) / 0.03 + 0.5)) * smooth(clamp(Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly) / 36));
        // roan flecks along the border, and a few loose spots
        const fleck = (v > th - 0.035 && v < th && f[k] > 0.74 && Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly) > 36) ? 0.85 : 0;
        const a = Math.max(edge, fleck);
        D[k * 4] = r; D[k * 4 + 1] = g; D[k * 4 + 2] = b; D[k * 4 + 3] = Math.round(a * 255);
    }
    x.putImageData(id, 0, 0);
    return BEAST.MASK[key] = c;
};
BEAST.BODYBOX = [-262, -352, 430, 40];
BEAST.HEADBOX = [-30, -40, 180, 110];
BEAST.drawMaskBody = function (a, B, m, alpha = 1) {
    const bb = BEAST.BODYBOX; a.save(); a.globalAlpha = alpha; a.translate(B.mid[0], B.mid[1]); a.rotate(B.ang); a.scale(B.bx, 1);
    a.imageSmoothingEnabled = true; const tm = a.getTransform(); a.filter = `blur(${(0.7 * Math.hypot(tm.a, tm.b)).toFixed(2)}px)`; a.drawImage(m, bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]); a.restore();
};
BEAST.drawMaskHead = function (a, HTm, m, alpha = 1) {
    const hb = BEAST.HEADBOX; a.save(); a.globalAlpha = alpha; a.transform(...HTm); a.imageSmoothingEnabled = true; const tm = a.getTransform(); a.filter = `blur(${(0.6 * Math.hypot(tm.a, tm.b)).toFixed(2)}px)`;
    a.drawImage(m, hb[0], hb[1], hb[2] - hb[0], hb[3] - hb[1]); a.restore();
};
BEAST.patches = function (a, sp, coatName, C, B, HT, seed) {
    const r = rngFrom(seed * 13 + 5), T = B.T;
    a.save(); a.filter = 'blur(0.8px)';
    if (C.pattern === 'pied' && sp === 'ox') {
        a.filter = 'none';
        BEAST.drawMaskBody(a, B, BEAST.mask('pied', seed, C.patch, BEAST.BODYBOX, C.cov ?? 0.42));
        BEAST.drawMaskHead(a, HT.m, BEAST.mask('pied', seed + 17, C.patch, BEAST.HEADBOX, 0.46));
    } else if (C.pattern === 'underline' && sp === 'ox') {
        a.filter = 'none';
        BEAST.drawMaskBody(a, B, BEAST.mask('under', seed, C.patch, BEAST.BODYBOX, C.cov ?? 0.5));
    } else if (C.pattern === 'pied') {
        const spots = [[-150, -250, 52, 1.3, 0.9], [-40, -235, 64, 1.25, 0.95], [70, -262, 44, 1.1, 0.8], [-90, -170, 34, 1.4, 0.6], [150, -225, 30, 0.9, 1.1]];
        spots.forEach((q, i) => { if (r() < 0.2 && i > 1) return; const pts = BEAST.blob(r, q[0] + (r() - 0.5) * 40, q[1] + (r() - 0.5) * 20, q[2] * (0.8 + r() * 0.4), q[3], q[4]).map(T); a.fillStyle = i % 2 ? C.patch2 : C.patch; a.beginPath(); P4.cr(a, pts, true, 0.55); a.fill(); });
        // neck and face
        const np = BEAST.blob(r, -8, 30, 34, 1.2, 1.1).map(HT); a.fillStyle = C.patch; a.beginPath(); P4.cr(a, np, true, 0.55); a.fill();
        const ep = BEAST.blob(r, 46, 16, 20, 1.3, 1).map(HT); a.beginPath(); P4.cr(a, ep, true, 0.55); a.fill();
    } else if (C.pattern === 'underline') {
        a.fillStyle = C.patch; a.globalAlpha = 0.9;
        a.beginPath(); P4.cr(a, [T([-120, -176]), T([-40, -150]), T([60, -146]), T([150, -164]), T([176, -150]), T([90, -110]), T([-30, -100]), T([-110, -130])], true, 0.5); a.fill();
    } else if (C.pattern === 'dun') {
        a.fillStyle = C.patch; a.globalAlpha = 0.5;
        a.beginPath(); P4.cr(a, [T([70, -306]), T([196, -246]), T([200, -170]), T([120, -150]), T([96, -230])], true, 0.5); a.fill();
        a.beginPath(); P4.cr(a, [T([-120, -306]), T([-222, -262]), T([-214, -170]), T([-150, -160]), T([-120, -236])], true, 0.5); a.fill();
        a.globalAlpha = 0.35; a.beginPath(); P4.cr(a, [T([100, -310]), T([-170, -300]), T([-170, -284]), T([100, -292])], true, 0.5); a.fill();   // dorsal stripe
    } else if (C.pattern === 'wool') {
        a.filter = 'none';
        // locks: crescent strokes in two tones, lit from above, following the barrel
        for (let i = 0; i < 170; i++) {
            const p = T([-215 + r() * 420, -305 + r() * 190]), R = 8 + r() * 7, th = r() * TAU;
            a.strokeStyle = r() < 0.5 ? 'rgba(120,100,80,0.28)' : 'rgba(150,130,110,0.22)'; a.lineWidth = 3; a.beginPath(); a.arc(p[0], p[1], R, th, th + 2.4); a.stroke();
            a.strokeStyle = 'rgba(255,250,236,0.3)'; a.lineWidth = 2; a.beginPath(); a.arc(p[0] - 1, p[1] - 2, R * 0.7, th + 3.4, th + 5.2); a.stroke();
        }
    } else if (C.pattern === 'shag') {
        a.filter = 'none';
        for (let i = 0; i < 120; i++) { const p = T([-210 + r() * 400, -300 + r() * 170]), L = 18 + r() * 16; a.strokeStyle = r() < 0.5 ? 'rgba(255,240,220,0.12)' : 'rgba(0,0,0,0.18)'; a.lineWidth = 2; a.beginPath(); a.moveTo(p[0], p[1]); a.quadraticCurveTo(p[0] - 4, p[1] + L * 0.5, p[0] - 2, p[1] + L); a.stroke(); }
        if (coatName === 'goatred') { a.fillStyle = C.patch; a.globalAlpha = 0.85; a.beginPath(); P4.cr(a, BEAST.blob(r, 40, -150, 40, 1.6, 0.6).map(T), true, 0.55); a.fill(); }
    }
    a.restore();
};
BEAST.anatomy = function (a, sp, B, P, C, legs, lf, HT, H) {
    const light = C.pattern === 'pied' || C.base === '#ebe3d2', T = B.T, dk = light ? 'rgba(70,60,96,0.12)' : 'rgba(44,26,34,0.2)', lt = 'rgba(255,246,226,0.2)';
    const stroke = (pts, c, w, blur = 2) => { a.save(); a.filter = `blur(${blur}px)`; a.strokeStyle = c; a.lineWidth = w; a.lineCap = 'round'; a.beginPath(); P4.cr(a, pts, false, 0.5); a.stroke(); a.restore(); };
    const spot = (p, rx, ry, c, blur = 5) => { a.save(); a.filter = `blur(${blur}px)`; a.fillStyle = c; a.beginPath(); a.ellipse(p[0], p[1], rx, ry, B.ang, 0, TAU); a.fill(); a.restore(); };
    if (sp === 'sheep' && C.pattern === 'wool') { spot(T([0, -290]), 160, 26, 'rgba(255,250,236,0.18)', 10); }
    else {
        // shoulder: the scapula spine with the triceps mass behind and below it
        stroke([T([96, -292]), T([122, -256]), T([156, -222])], dk, 8, 5);
        stroke([T([104, -290]), T([130, -254]), T([164, -222])], lt, 5, 3);
        spot(T([120, -186]), 30, 20, dk, 8);
        // ribs (show when lean / sick), following the barrel's curve
        const rk = clamp(lf.sick - 0.3) * (light ? 0.07 : 0.12);
        if (rk > 0) for (let i = 0; i < 5; i++) { const xx = 52 - i * 26; stroke([T([xx, -246]), T([xx - 7, -214]), T([xx - 2, -186])], `rgba(44,26,34,${rk})`, 8, 6); stroke([T([xx + 9, -244]), T([xx + 2, -214]), T([xx + 7, -188])], `rgba(255,246,226,${rk * 0.9})`, 5, 4); }
        // hooks and pins (highlight above, shadow below)
        spot(T([-140, -292]), 22, 10, lt, 4); spot(T([-138, -266]), 28, 12, dk, 7);
        spot(T([-204, -258]), 11, 9, lt, 3);
        // thigh groove and the flank fold down to the stifle
        stroke([T([-154, -284]), T([-178, -236]), T([-184, -196])], dk, 9, 6);
        stroke([T([-118, -236]), T([-112, -200]), T([-106, -170])], dk, 7, 5);
        stroke([T([-100, -240]), T([-106, -204])], lt, 5, 3);
        // lying: the thigh is a round mass outlined by the flank fold
        const lyk = clamp((P.rd - 50) / 60);
        if (lyk > 0) { spot(T([-160, -210]), 58, 44, `rgba(255,246,226,${0.14 * lyk})`, 14); stroke([T([-92, -150]), T([-104, -200]), T([-128, -240])], light ? `rgba(70,60,96,${0.2 * lyk})` : `rgba(44,26,34,${0.3 * lyk})`, 10, 6); }
        // belly shadow and the girth crease behind the elbow
        stroke([T([126, -156]), T([118, -196])], dk, 7, 5);
    }
    // the cheek (masseter) and the brow on the head
    a.save(); a.filter = 'blur(6px)'; a.fillStyle = lt; const ch = HT(H.cheek); a.beginPath(); a.ellipse(ch[0] - 6, ch[1] - 8, 22, 16, 0, 0, TAU); a.fill();
    a.fillStyle = dk; a.beginPath(); a.ellipse(ch[0] + 4, ch[1] + 14, 26, 12, 0, 0, TAU); a.fill(); a.restore();
    stroke([HT([30, 2]), HT([46, 2]), HT([60, 8])], lt, 4, 2);
    // knee, hock and fetlock bumps, the tendon down the back of each cannon
    const bump = (p, r) => { a.save(); a.filter = 'blur(3px)'; a.fillStyle = lt; a.beginPath(); a.arc(p[0] - 2, p[1] - 3, r, 0, TAU); a.fill(); a.restore(); };
    bump(legs.nF[2], 9); bump(legs.nH[2], 10); bump(legs.nF[3], 7);
    stroke([P4.v(legs.nF[2], legs.nF[3], 0.15), P4.v(legs.nF[2], legs.nF[3], 0.85)], dk, 3, 1.5);
    stroke([P4.v(legs.nH[2], legs.nH[3], 0.15), P4.v(legs.nH[2], legs.nH[3], 0.85)], dk, 3, 1.5);
};
BEAST.tail = function (ctx, sp, J, C, look, lf) {
    const M = P4.mat(ctx, [-440, -340, -40, 60], { key: 'bt' });
    if (sp === 'ox') {
        M.x.fillStyle = C.base; M.x.fill(P4.limb(J.slice(0, 4), P4.prof([[0, 12, 12], [0.2, 6, 6], [1, 4.2, 4.2]]), { n: 34 }));
        // the switch: long hair from the end of the tail bone, tapering to a soft point, swinging a beat behind the tail
        const a = J[3], b = J[4], d = P4.nrm(P4.sub(b, a)), n = P4.perp(d), L = 64, sw = lf.tail * 10;
        const tip = P4.add(a, P4.add(P4.mul(d, L), P4.mul(n, sw)));
        M.x.fillStyle = C.pattern === 'pied' ? '#2a2220' : P4.shade(C.base, -0.5);
        M.x.beginPath(); P4.cr(M.x, [P4.add(a, P4.mul(n, -6)), P4.add(P4.v(a, tip, 0.35), P4.mul(n, -12)), P4.add(P4.v(a, tip, 0.75), P4.mul(n, -7)), tip, P4.add(P4.v(a, tip, 0.7), P4.mul(n, 8)), P4.add(P4.v(a, tip, 0.3), P4.mul(n, 11)), P4.add(a, P4.mul(n, 5))], true, 0.5); M.x.fill();
        M.atop(x2 => { x2.strokeStyle = 'rgba(255,240,220,0.18)'; x2.lineWidth = 1.2; for (let k = 0; k < 6; k++) { const o2 = (k - 2.5) * 3; x2.beginPath(); x2.moveTo(...P4.add(P4.v(a, tip, 0.15), P4.mul(n, o2))); x2.quadraticCurveTo(...P4.add(P4.v(a, tip, 0.5), P4.mul(n, o2 * 1.4)), ...P4.add(P4.v(a, tip, 0.9), P4.mul(n, o2 * 0.5))); x2.stroke(); } });
    } else if (sp === 'sheep') {
        M.x.fillStyle = C.base; M.x.fill(P4.limb(J.slice(0, 3), P4.prof([[0, 22, 22], [1, 15, 15]]), { n: 14 }));
    } else { M.x.fillStyle = C.base; const t0 = J[0]; M.x.beginPath(); M.x.ellipse(t0[0] - 10, t0[1] - 18, 9, 22, -0.7 + lf.tail * 0.4, 0, TAU); M.x.fill(); }
    M.end(Object.assign({}, look, { tex: null, core: 0.7, hi: 0.2 }));
};
BEAST.face = function (ctx, sp, HT, H, ha, C, P, lf, o, look) {
    const droop = clamp(P.ear + (lf.sick || 0) * 0.35, -0.3, 1.2), flick = lf.earF;
    const ear = (far) => {
        const hk = BEAST.SPEC[sp].hk || 1;
        const base = HT(sp === 'ox' ? [12, 14] : H.ear), L = (sp === 'goat' ? 74 : sp === 'sheep' ? 44 : 56) * hk, wd = (sp === 'goat' ? 15 : sp === 'sheep' ? 12 : 16) * hk;
        // cattle and sheep: horizontal and backward (alert) to hanging (ill); goats: long ears that hang
        const a0 = sp === 'goat' ? Math.PI * 0.56 + droop * 0.2 - flick * 0.3 + (far ? -0.2 : 0)
                                  : Math.PI * 0.97 + droop * 0.55 - flick * 0.4 + (far ? -0.22 : 0) + (ha - 0.75) * 0.25;
        const tip = P4.add(base, [Math.cos(a0) * L, Math.sin(a0) * L]), d = P4.nrm(P4.sub(tip, base)), n = P4.perp(d);
        const up = n[1] < 0 ? n : P4.mul(n, -1);              // the side of the ear facing up
        const pts = [P4.add(base, P4.mul(up, wd * 0.45)), P4.add(P4.v(base, tip, 0.4), P4.mul(up, wd * 1.0)), P4.add(P4.v(base, tip, 0.82), P4.mul(up, wd * 0.55)), tip,
                     P4.add(P4.v(base, tip, 0.7), P4.mul(up, -wd * 0.75)), P4.add(P4.v(base, tip, 0.3), P4.mul(up, -wd * 0.85)), P4.add(base, P4.mul(up, -wd * 0.4))];
        const M = P4.mat(ctx, [base[0] - 120, base[1] - 120, base[0] + 120, base[1] + 120], { key: 'be' });
        M.x.fillStyle = far ? P4.shade(C.face || C.base, -0.34) : (C.face || C.base); M.x.beginPath(); P4.cr(M.x, pts, true, 0.5); M.x.fill();
        if (!far) M.atop(a => {
            // the opening: a darker cupped hollow with a pinkish skin and pale hair at its rim
            a.fillStyle = 'rgba(120,70,64,0.55)'; a.beginPath(); P4.cr(a, [P4.add(P4.v(base, tip, 0.12), P4.mul(up, wd * 0.1)), P4.add(P4.v(base, tip, 0.45), P4.mul(up, wd * 0.55)), P4.v(base, tip, 0.86), P4.add(P4.v(base, tip, 0.45), P4.mul(up, -wd * 0.35))], true, 0.5); a.fill();
            a.save(); a.filter = 'blur(1.2px)'; a.strokeStyle = 'rgba(255,240,220,0.28)'; a.lineWidth = 3; a.beginPath(); P4.cr(a, [P4.add(P4.v(base, tip, 0.2), P4.mul(up, -wd * 0.38)), P4.add(P4.v(base, tip, 0.55), P4.mul(up, -wd * 0.5)), P4.add(P4.v(base, tip, 0.85), P4.mul(up, -wd * 0.25))], false, 0.5); a.stroke(); a.restore();
        });
        M.end(Object.assign({}, look, { tex: null, core: 0.55, coreBlur: 8, hi: 0.25, inkW: 1.2 }));
    };
    ear(true);
    BEAST.horns(ctx, sp, HT, ha, C, look, true, o);
    ear(false);
    BEAST.horns(ctx, sp, HT, ha, C, look, false, o);
    // the eye: dark, large, brown iris, a lid that droops when ill, lashes, a wet glint (dull when dying)
    const e = HT(H.eye), lid = clamp(Math.max(o.lid ?? (0.12 + (lf.sick || 0) * 0.42), lf.blink)), er = H.er;
    ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(ha * 0.5 - 0.2);
    ctx.save(); ctx.filter = 'blur(4px)'; ctx.fillStyle = 'rgba(30,16,14,0.3)'; ctx.beginPath(); ctx.ellipse(0, 1, er * 2, er * 1.55, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#1a0f0c'; ctx.beginPath(); ctx.ellipse(0, 0, er * 1.25, er, 0, 0, TAU); ctx.fill();
    const ig = ctx.createRadialGradient(1, 2, 0, 1, 1, er); ig.addColorStop(0, '#6a3e22'); ig.addColorStop(1, '#2e180e');
    ctx.fillStyle = ig; ctx.beginPath(); ctx.ellipse(1, 0.5, er * 0.98, er * 0.82, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#0e0806'; ctx.beginPath(); ctx.ellipse(1, 0.5, er * 0.6, er * 0.3, 0, 0, TAU); ctx.fill();
    if (!o.eyeDull) { ctx.fillStyle = 'rgba(255,250,240,0.92)'; ctx.beginPath(); ctx.ellipse(-er * 0.38, -er * 0.36, er * 0.26, er * 0.17, -0.4, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,250,240,0.4)'; ctx.beginPath(); ctx.arc(er * 0.45, er * 0.35, er * 0.1, 0, TAU); ctx.fill(); }
    const lidC = C.face || o.lidC || C.base;
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, er * 1.28, er * 1.04, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = P4.shade(lidC, -0.12); ctx.fillRect(-er * 1.5, -er * 1.4, er * 3, er * 0.35 + lid * er * 2.1);
    ctx.restore();
    ctx.strokeStyle = 'rgba(22,12,10,0.88)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    const ly = -er * 1.05 + lid * er * 2.0;
    ctx.beginPath(); ctx.moveTo(-er * 1.25, -er * 0.05 + lid * er * 0.7); ctx.quadraticCurveTo(0, ly - er * 0.1, er * 1.28, lid * er * 0.7); ctx.stroke();
    ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(22,12,10,0.6)'; for (let k = 0; k < 4; k++) { const u = 0.35 + k / 3 * 0.6, xx = lerp(-er * 0.8, er * 1.15, u), yy = ly * (1 - Math.abs(u - 0.45) * 0.6); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 3 + u * 3, yy - 3 - (1 - lid) * 1.2); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,232,206,0.22)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, er * 0.2, er * 1.3, er * 1.02, 0, 0.35, Math.PI - 0.35); ctx.stroke();
    if (o.tear) { ctx.fillStyle = 'rgba(40,24,20,0.25)'; ctx.beginPath(); ctx.ellipse(er * 0.2, er * 2.2, er * 0.35, er * 1.4, 0.1, 0, TAU); ctx.fill(); }
    ctx.restore();
    // nostril with a wet highlight; the mouth line
    const n = HT(H.nostril);
    ctx.save(); ctx.translate(n[0], n[1]); ctx.rotate(ha - 0.2);
    ctx.fillStyle = 'rgba(14,8,8,0.85)'; ctx.beginPath(); ctx.ellipse(0, 0, sp === 'ox' ? 7 : 5, sp === 'ox' ? 3.8 : 3, 0.7, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(14,8,8,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-7, -4); ctx.quadraticCurveTo(-13, 5, -6, 12); ctx.stroke();
    ctx.fillStyle = 'rgba(255,250,240,0.38)'; ctx.beginPath(); ctx.ellipse(3, -8, 7, 2.6, 0.5, 0, TAU); ctx.fill();
    ctx.restore();
    const m0 = HT(H.mouth[0]), m1 = HT(H.mouth[1]);
    ctx.strokeStyle = 'rgba(20,10,8,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.quadraticCurveTo((m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2 + 5, m1[0], m1[1]); ctx.stroke();
    if (sp === 'goat') {
        const b = H.beard, p0 = HT(b[0]), p1 = HT(b[1]), p2 = HT(b[2]);
        const M = P4.mat(ctx, [Math.min(p0[0], p1[0], p2[0]) - 30, Math.min(p0[1], p1[1], p2[1]) - 30, Math.max(p0[0], p1[0], p2[0]) + 30, Math.max(p0[1], p1[1], p2[1]) + 30], { key: 'bg' });
        M.x.fillStyle = P4.shade(C.base, -0.3); M.x.beginPath(); M.x.moveTo(p0[0], p0[1]); M.x.quadraticCurveTo(p0[0] + 6, (p0[1] + p1[1]) / 2, p1[0], p1[1]); M.x.quadraticCurveTo((p1[0] + p2[0]) / 2 - 4, (p1[1] + p2[1]) / 2, p2[0], p2[1]); M.x.fill();
        M.end(Object.assign({}, look, { tex: null, core: 0.5, coreBlur: 6, inkW: 1 }));
    }
};
BEAST.horns = function (ctx, sp, HT, ha, C, look, far, o) {
    if (sp === 'sheep' && !o.ram) return;
    const hk = BEAST.SPEC[sp].hk || 1, hb = BEAST.HEAD[sp].horn, base = HT(far ? [hb[0] - 4, hb[1] + 2] : hb), tilt = (ha - 0.72) * 0.4;
    let pts;
    if (sp === 'ox') {
        // lyre: rising and spreading, the tips turning in; the far horn is set a little behind and narrower
        pts = far ? [[0, 0], [-16, -22], [-30, -54], [-34, -88], [-24, -116], [-6, -128]] : [[0, 0], [20, -18], [40, -44], [52, -80], [48, -112], [34, -130]];
    } else if (sp === 'goat') {
        pts = [[0, 0], [-10, -36], [-34, -68], [-68, -86], [-98, -86]].map(p => far ? [p[0] + 10, p[1] + 6] : p);
    } else {
        pts = [[0, 0], [-24, -14], [-54, -10], [-82, 2], [-108, -6], [-130, 4]].map(p => far ? [p[0] + 8, p[1] - 6] : p);
    }
    const w0 = (sp === 'ox' ? 11 : 8) * hk;
    pts = pts.map(p => { const q = P4.rot([p[0] * hk, p[1] * hk], tilt); return [q[0] + base[0], q[1] + base[1]]; });
    const prof = P4.prof([[0, w0, w0], [0.4, w0 * 0.78, w0 * 0.78], [0.85, w0 * 0.4, w0 * 0.4], [1, 2.5, 2.5]]);
    const path = P4.limb(pts, prof, { n: 40, capK1: 0.9 });
    const bb = [Math.min(...pts.map(p => p[0])) - 30, Math.min(...pts.map(p => p[1])) - 30, Math.max(...pts.map(p => p[0])) + 30, Math.max(...pts.map(p => p[1])) + 30];
    const M = P4.mat(ctx, bb, { key: 'bh' });
    const g = M.x.createLinearGradient(pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1]);
    g.addColorStop(0, C.horn[1]); g.addColorStop(0.18, C.horn[0]); g.addColorStop(0.72, C.horn[0]); g.addColorStop(1, C.horn[2]);
    M.x.fillStyle = g; M.x.fill(path);
    M.atop(a => {
        a.strokeStyle = 'rgba(70,50,30,0.32)'; a.lineWidth = 2;
        const n = sp === 'ox' ? 6 : sp === 'goat' ? 10 : 12;
        for (let k = 1; k < n; k++) { const u = k / (n + (sp === 'ox' ? 6 : 2)), i = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1))), f = u * (pts.length - 1) - i, p = P4.v(pts[i], pts[i + 1], f), d = P4.nrm(P4.sub(pts[i + 1], pts[i])), nn = P4.perp(d), w = prof(u, 1) + 2;
            a.beginPath(); a.moveTo(p[0] - nn[0] * w, p[1] - nn[1] * w); a.quadraticCurveTo(p[0] + d[0] * 4, p[1] + d[1] * 4, p[0] + nn[0] * w, p[1] + nn[1] * w); a.stroke(); }
    });
    M.end(Object.assign({}, look, { tex: null, core: far ? 0.95 : 0.6, coreBlur: 8, hi: 0.5, hiBlur: 5, inkW: 1.2, form: far ? 0.9 : 0.5 }));
};
