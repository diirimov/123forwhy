// ============================================================================
// THE TEN PLAGUES OF EGYPT · V4 people. Replaces the V3 bodies the user called "articulated cardboard puppets"
// (cylindrical torsos, ball shoulders, segmented arms with seams, oversized hands, rigid limbs).
//
// What is different:
//   * one skin: torso, neck and the near leg are a single silhouette painted with the P4 material (form light, core
//     shadow, bounce, rim, ink only on the outside), so joints have no seams;
//   * the torso is a bending spine (pelvis → waist → chest → neck) with anatomical cross-section widths (male:
//     broad shoulders, tapering lats, narrow hips; female: narrower shoulders, waist, wider hips), a 3/4 turn
//     (the far side foreshortens) and breathing;
//   * an arm is one skinned limb from the trapezius over the shoulder to the wrist: the shoulder slopes into the
//     deltoid instead of a ball; biceps, elbow and forearm are in the muscle profile; the elbow bends by IK;
//   * hands are 0.73 of a head long, built from a palm and four tapered three-joint fingers plus a thumb, posed
//     (relax, open, fist, grip, cup, cover, spread, limp) and separated by fine creases, not outlines;
//   * linen is its own material with pleats that run from the belt to the hem and fold where the legs bend;
//   * the heads are the house faces (tt_face.js with the Egyptian hair of eg_cast.js): new Egyptian personas only.
// Figure space: ground y = 0, a head (crown to chin) is 110 units, an adult is about 7.2 heads tall. +x = screen
// right. A pose is a plain object (HU.POSE0 defaults); everything is a pure function of (pose, t).
// ============================================================================
'use strict';
const HU = {};
HU.HEAD = 120;
HU.POSE0 = {
    x: 0, y: null,            // pelvis root offset (y null = from the legs)
    lean: 0.02, bend: 0, twist: 0, yaw: 0, fd: 1,    // lean (rad, + = toward fd), spine curl, 3/4 turn (-0.6..0.6), facing
    hipY: -442, tilt: 0,      // pelvis height above the ground, pelvis tilt (rad)
    breath: 0,                // 0..1 chest rise
    head: { dx: 0, dy: 0, ex: {} },
    armL: { w: [-120, -400], bend: 1, hand: 'relax', ha: 0, front: false },
    armR: { w: [120, -400], bend: -1, hand: 'relax', ha: 0, front: false },
    legL: { f: [-48, 0], bend: 1, foot: 0 }, legR: { f: [48, 0], bend: -1, foot: 0 },
    shrug: 0,
};
HU.pose = p => {
    const o = Object.assign({}, HU.POSE0, p);
    for (const k of ['armL', 'armR', 'legL', 'legR', 'head']) o[k] = Object.assign({}, HU.POSE0[k], p[k] || {});
    return o;
};
// blend two poses (numbers and [x,y] arrays interpolate; strings switch at 0.5)
HU.mix = function (a, b, f) {
    if (f <= 0) return a; if (f >= 1) return b;
    const m = (x, y) => {
        if (typeof x === 'number' && typeof y === 'number') return lerp(x, y, f);
        if (Array.isArray(x) && Array.isArray(y)) return x.map((v, i) => lerp(v, y[i], f));
        if (x && y && typeof x === 'object') { const o = {}; for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) o[k] = k in x && k in y ? m(x[k], y[k]) : (f < 0.5 ? (k in x ? x[k] : y[k]) : (k in y ? y[k] : x[k])); return o; }
        return f < 0.5 ? x : y;
    };
    return m(a, b);
};
// eased sequence through keyed poses: keys [[t, pose], ...]; ease per segment (default smooth)
HU.seq = function (keys, t, ease = smooth) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) if (t < keys[i + 1][0]) return HU.mix(keys[i][1], keys[i + 1][1], ease((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0])));
    return keys[keys.length - 1][1];
};
// ---------------------------------------------------------------- dimensions per build
HU.dims = function (P) {
    const f = !!P.female, ch = !!P.child, b = P.build || 1;
    // torso cross-section half widths keyed by height above the hip joints (ly) — [ly, half width]
    const T = f ? [[-34, 74], [0, 82], [34, 72], [66, 54], [104, 58], [140, 64], [166, 64], [192, 60], [212, 56]]
                : [[-34, 66], [0, 72], [34, 68], [66, 62], [104, 70], [140, 76], [166, 76], [192, 72], [212, 66]];
    const k = ch ? 0.78 : 1;
    return {
        f, ch, b, k,
        T: T.map(([y, w]) => [y * k, w * k * (f ? 1 : b)]),
        neckLy: 238 * k, shLy: 208 * k, shX: (f ? 58 : 66) * k * (f ? 1 : b), trapX: 28 * k,
        upper: 150 * k, fore: 132 * k, hand: 84 * (ch ? 0.82 : 1) * (f ? 0.93 : 1), thigh: 214 * k, shin: 202 * k, hipX: (f ? 44 : 40) * k,
        neckW: (f ? 19 : 24) * (ch ? 0.82 : 1), headK: ch ? 1.0 : 1,
        armW: f ? 0.86 : ch ? 0.8 : 1.08 * b, legW: f ? 0.92 : ch ? 0.8 : 1,
    };
};
// ---------------------------------------------------------------- the skeleton for one pose
HU.skel = function (P, pose, t) {
    const D = HU.dims(P), p = pose, fd = p.fd || 1;
    const yaw = clamp(p.yaw, -0.7, 0.7), farS = yaw >= 0 ? 1 : -1;   // the far side of the torso (screen side)
    const wMul = sd => sd === farS ? 1 - 0.55 * Math.abs(yaw) : 1 - 0.08 * Math.abs(yaw);
    const root = [p.x, (p.hipY === -442 && D.ch ? -442 * 0.78 : p.hipY) + (p.y || 0)];
    // spine: angles from vertical (screen space, + = clockwise = top moves to +x); lean is toward fd
    const lean = p.lean * fd, bend = p.bend * fd, br = p.breath * 3;
    const segs = [[66 * D.k, p.tilt + lean], [76 * D.k, p.tilt + lean + bend * 0.35], [96 * D.k + br, p.tilt + lean + bend * 0.75 + p.twist * 0.1]];
    const sp = [root]; let a = 0;
    for (const [L, ang] of segs) { const q = sp[sp.length - 1]; sp.push([q[0] + Math.sin(ang) * L, q[1] - Math.cos(ang) * L]); }
    const lyAt = [0, segs[0][0], segs[0][0] + segs[1][0], segs[0][0] + segs[1][0] + segs[2][0]];
    // map a torso-local point (lx across, ly up the spine) to figure space
    const at = (lx, ly) => {
        let i = 0; while (i < 2 && ly > lyAt[i + 1]) i++;
        const ang = ly < 0 ? segs[0][1] : segs[i][1], L = segs[i][0], f = (ly - lyAt[i]) / L;
        const base = ly < 0 ? P4.add(sp[0], [Math.sin(ang) * ly, -Math.cos(ang) * ly]) : P4.add(sp[i], [Math.sin(ang) * f * L, -Math.cos(ang) * f * L]);
        const sd = lx >= 0 ? 1 : -1, w = lx * wMul(sd);
        return [base[0] + Math.cos(ang) * w - yaw * 14 * D.k * clamp(ly / 200), base[1] + Math.sin(ang) * w];
    };
    const neckAng = segs[2][1];
    const S = {}, sh = p.shrug * 10;
    for (const sd of [-1, 1]) {
        const k = sd < 0 ? 'L' : 'R';
        S['sh' + k] = at(sd * D.shX, D.shLy + sh);
        S['tr' + k] = at(sd * D.trapX, D.neckLy - 4 + sh * 0.5);
        S['hip' + k] = at(sd * D.hipX, 0);
    }
    const neck0 = at(0, D.neckLy), neckTop = P4.add(neck0, [Math.sin(neckAng) * 40 * D.k, -Math.cos(neckAng) * 40 * D.k]);
    const hk = HU.HEAD / 440 * D.headK;
    const eye = P4.add(neckTop, [Math.sin(neckAng) * 26 * hk / 0.25 + p.head.dx, -30 * hk / 0.25 + p.head.dy]);
    // face landmarks in figure space (approximate, for hands that touch the face)
    const yawF = (p.head.ex && p.head.ex.yaw) || 0;
    const face = { eye, mouth: P4.add(eye, [yawF * 150 * hk, 128 * hk]), chin: P4.add(eye, [yawF * 120 * hk, 196 * hk]), brow: P4.add(eye, [yawF * 120 * hk, -60 * hk]), hk };
    return { D, sp, at, yaw, farS, fd, root, neck0, neckTop, neckAng, S, segs, face };
};
// ---------------------------------------------------------------- hands
// Hand-local frame: wrist at the origin, the hand points along +y; +x is the thumb side for a right hand seen from
// the back. A pose gives finger curls (3 phalanges, radians), spread and thumb. side = +1/-1 mirrors.
HU.HANDS = {
    relax:  { c: [[0.25, 0.35, 0.2], [0.3, 0.4, 0.25], [0.35, 0.45, 0.3], [0.42, 0.5, 0.3]], sp: 0.06, th: [0.5, 0.25], thc: 0.3 },
    open:   { c: [[0.05, 0.08, 0.05], [0.04, 0.06, 0.04], [0.06, 0.08, 0.05], [0.1, 0.1, 0.06]], sp: 0.2, th: [0.9, 0.1], thc: 0.1 },
    spread: { c: [[0, 0.05, 0.05], [0, 0.04, 0.04], [0.02, 0.05, 0.05], [0.05, 0.06, 0.06]], sp: 0.38, th: [1.1, 0], thc: 0 },
    fist:   { c: [[1.5, 1.6, 1.1], [1.55, 1.65, 1.1], [1.55, 1.65, 1.1], [1.5, 1.6, 1.1]], sp: 0, th: [0.15, 0.9], thc: 0.9, fist: 1 },
    grip:   { c: [[1.2, 1.3, 0.9], [1.25, 1.35, 0.9], [1.25, 1.35, 0.9], [1.2, 1.3, 0.9]], sp: 0, th: [0.2, 0.8], thc: 0.7, fist: 0.7 },
    cup:    { c: [[0.5, 0.55, 0.35], [0.5, 0.55, 0.35], [0.55, 0.6, 0.4], [0.6, 0.6, 0.4]], sp: 0.08, th: [0.7, 0.35], thc: 0.35 },
    cover:  { c: [[0.12, 0.2, 0.15], [0.12, 0.2, 0.15], [0.14, 0.22, 0.16], [0.18, 0.24, 0.18]], sp: 0.03, th: [0.55, 0.2], thc: 0.2 },
    limp:   { c: [[0.45, 0.5, 0.3], [0.5, 0.55, 0.35], [0.55, 0.6, 0.38], [0.6, 0.62, 0.4]], sp: 0.04, th: [0.35, 0.3], thc: 0.4 },
    claw:   { c: [[0.6, 0.9, 0.6], [0.6, 0.95, 0.6], [0.65, 0.95, 0.65], [0.7, 0.95, 0.65]], sp: 0.22, th: [0.8, 0.4], thc: 0.5 },
};
// returns { paths: [Path2D...], creases: [[pts]...], nails: [[x,y,ang,w]...] } in the target space
// Proportions of an 80-unit hand: palm (wrist to knuckles) 38, middle finger 40; finger width a quarter of the palm.
HU.handGeo = function (wr, ang, side, pose, len) {
    const H = typeof pose === 'string' ? HU.HANDS[pose] || HU.HANDS.relax : pose;
    const k = len / 80, R = p => { const q = P4.rot([p[0] * side * k, p[1] * k], ang); return [wr[0] + q[0], wr[1] + q[1]]; };
    const paths = [], creases = [], nails = [], knuckles = [];
    const fist = H.fist || 0;
    if (fist >= 0.65) {
        // a fist seen from the back: a rounded block, four knuckles, the folded first phalanges, the thumb along the side
        paths.push(P4.path([[-11, 0], [-15, 14], [-18, 30], [-18, 42], [-13, 51], [-3, 55], [8, 54], [16, 48], [19, 36], [18, 20], [12, 5]].map(R), true, 0.5));
        for (let i = 0; i < 4; i++) { const x = -12 + i * 8.6; knuckles.push(R([x, 39 + Math.abs(i - 1.5) * 1.2])); creases.push([R([x - 4.3, 41]), R([x - 4.3, 47]), R([x - 4, 53])]); }
        const J = [R([10, 8]), R([18, 26]), R([15, 40]), R([7, 47])];
        paths.push(P4.limb(J, P4.prof([[0, 7 * k, 7 * k], [0.4, 7.4 * k, 6.6 * k], [0.75, 5.6 * k, 5.6 * k], [1, 4.8 * k, 4.8 * k]]), { n: 14 }));
        creases.push(J.slice(1)); nails.push([J[3][0], J[3][1], Math.atan2(J[3][1] - J[2][1], J[3][0] - J[2][0]), 4.4 * k]);
        if (fist < 1) { /* grip: a gap for the staff between the fingers and the thumb */ }
        return { paths, creases, nails, knuckles, tips: [R([0, 54])], k, R, fist: true };
    }
    // palm: from the wrist widening to the knuckles (a soft trapezoid, the thumb mound bulging on +x)
    paths.push(P4.path([[-8.5, -2], [-13, 12], [-16.5, 28], [-16, 37], [-6, 40], [5, 40], [15, 37], [17.5, 26], [14, 11], [8, 0]].map(R), true, 0.5));
    // fingers: little (-x) .. index (+x)
    const FL = [[-12, 30, -1.5], [-4, 37, -0.5], [4.4, 40, 0.5], [12.4, 36, 1.5]];
    const tips = [];
    for (let i = 0; i < 4; i++) {
        const [bx, L, sk] = FL[i], c = H.c[i], base = [bx, 37.5];
        let a = Math.PI / 2 + sk * (H.sp || 0) * 0.5;
        const seg = [0.46, 0.3, 0.24], J = [R([bx, 33]), R(base)];
        let q = base, cum = 0;
        for (let j = 0; j < 3; j++) {
            a -= c[j] * 0.42; cum += c[j];
            const fore = 0.6 + 0.4 * Math.cos(Math.min(1.4, cum * 0.6));     // a curling finger also shortens toward us
            q = [q[0] + Math.cos(a) * L * seg[j] * fore, q[1] + Math.sin(a) * L * seg[j] * fore];
            J.push(R(q));
        }
        const w0 = [4.5, 5.0, 5.1, 4.8][i] * k, w1 = w0 * 0.84;
        paths.push(P4.limb(J, P4.prof([[0, w0 * 1.1, w0 * 1.1], [0.3, w0, w0], [0.62, w0 * 0.9, w0 * 0.9], [0.85, w1, w1], [1, w1 * 0.92, w1 * 0.92]]), { n: 14 }));
        creases.push(J.slice(1)); tips.push(J[4]); knuckles.push(J[1]);
        nails.push([J[4][0], J[4][1], Math.atan2(J[4][1] - J[3][1], J[4][0] - J[3][0]), w1]);
    }
    // thumb: from the thenar mound near the wrist, along the palm side, two phalanges; th = [abduction, flexion]
    {
        const [ab, fl] = H.th;
        let a = Math.PI / 2 - 0.3 - ab * 0.45 + fl * 0.6;
        const J = [R([6, 5]), R([15, 17])]; let q = [15, 17];
        for (const [L, c] of [[16, 0], [14, H.thc || 0]]) { a += c * 0.55; q = [q[0] + Math.cos(a) * L, q[1] + Math.sin(a) * L]; J.push(R(q)); }
        paths.push(P4.limb(J, P4.prof([[0, 8 * k, 8 * k], [0.3, 7.6 * k, 6.8 * k], [0.65, 5.8 * k, 5.6 * k], [1, 4.8 * k, 4.8 * k]]), { n: 16 }));
        creases.push(J.slice(1)); nails.push([J[3][0], J[3][1], Math.atan2(J[3][1] - J[2][1], J[3][0] - J[2][0]), 4.5 * k]);
    }
    return { paths, creases, nails, tips, knuckles, k, R };
};
// draw a hand inside an open material (mx = material ctx) and register its details for the atop pass
HU.handInto = function (mx, details, wr, ang, side, pose, len) {
    const g = HU.handGeo(wr, ang, side, pose, len);
    for (const p of g.paths) mx.fill(p);
    details.push(a => {
        a.save(); a.lineCap = 'round';
        if (g.fist) {
            a.strokeStyle = 'rgba(40,16,8,0.42)'; a.lineWidth = 1.1 * g.k;
            for (let i = 0; i < 4; i++) { const J = g.creases[i]; if (i > 0) { a.beginPath(); P4.cr(a, J, false, 0.5); a.stroke(); } }
            a.fillStyle = 'rgba(255,230,200,0.14)'; for (const p of g.knuckles) { a.beginPath(); a.ellipse(p[0], p[1], 3.4 * g.k, 2.4 * g.k, 0, 0, TAU); a.fill(); }
        } else {
            // finger separations: a soft crease along the boundary between neighbouring fingers, joint folds, knuckles
            a.strokeStyle = 'rgba(40,16,8,0.4)'; a.lineWidth = 1.05 * g.k;
            for (let i = 1; i < 4; i++) { const A = g.creases[i - 1], B = g.creases[i]; const pts = A.map((p, j) => P4.v(p, B[Math.min(j, B.length - 1)], 0.5)).slice(0, 3); a.beginPath(); P4.cr(a, pts, false, 0.5); a.stroke(); }
            a.strokeStyle = 'rgba(40,16,8,0.26)'; a.lineWidth = 0.9 * g.k;
            for (let i = 0; i < 4; i++) for (const j of [1, 2]) { const J = g.creases[i], p = J[j], d = P4.nrm(P4.sub(J[j + 1], J[j - 1])), n = P4.perp(d); a.beginPath(); a.moveTo(p[0] - n[0] * 2.8 * g.k, p[1] - n[1] * 2.8 * g.k); a.lineTo(p[0] + n[0] * 2.8 * g.k, p[1] + n[1] * 2.8 * g.k); a.stroke(); }
            a.fillStyle = 'rgba(255,230,200,0.1)'; for (const p of g.knuckles) { a.beginPath(); a.ellipse(p[0], p[1], 3 * g.k, 2.2 * g.k, 0, 0, TAU); a.fill(); }
            // the thumb's web
            const T = g.creases[4]; a.strokeStyle = 'rgba(40,16,8,0.3)'; a.beginPath(); a.moveTo(T[0][0], T[0][1]); a.lineTo(P4.v(T[0], T[1], 0.6)[0], P4.v(T[0], T[1], 0.6)[1]); a.stroke();
        }
        for (const [x, y, an, w] of g.nails) { a.save(); a.translate(x, y); a.rotate(an); a.fillStyle = 'rgba(255,226,200,0.32)'; a.beginPath(); a.ellipse(-w * 0.7, 0, w * 0.85, w * 0.6, 0, 0, TAU); a.fill(); a.restore(); }
        a.restore();
    });
    return g;
};
// ---------------------------------------------------------------- arm / leg geometry
HU.armGeo = function (K, sd, arm, t) {
    const D = K.D, key = sd < 0 ? 'L' : 'R';
    const S0 = K.S['sh' + key], T0 = K.S['tr' + key];
    const w = typeof arm.w === 'function' ? arm.w(K) : arm.w, bend = arm.bend ?? (sd < 0 ? 1 : -1);
    const ik = ttIk2(S0[0], S0[1], w[0], w[1], D.upper * (arm.fsU ?? 1), D.fore * (arm.fsF ?? 1), bend);   // fs: foreshortening (an arm toward the camera)
    const E = [ik[0], ik[1]], Wr = [ik[2], ik[3]];
    const fa = Math.atan2(Wr[1] - E[1], Wr[0] - E[0]);
    return { T0, S0, E, Wr, ang: fa - Math.PI / 2 + (arm.ha || 0), sd };
};
HU.armProf = (D, u, sd) => { const w = u < 0.5 ? lerp(17, 13, u * 2) : lerp(15.5, 9, (u - 0.5) * 2); return w * D.armW; };
HU.armPath = function (A, D, sd) {
    const k = D.armW, out = sd > 0 ? -1 : 1;   // P4 side -1 is +x for a limb travelling downwards
    const keys = [[0, 23, 22], [0.12, 22, 21], [0.25, 19, 20], [0.4, 15.5, 16], [0.53, 12.5, 12.5], [0.62, 15.5, 14], [0.8, 12, 11], [1, 9, 8.6]].map(([u, wo, wi]) => [u, wo * k, wi * k]);
    const pk = P4.prof(keys), prof = (u, side) => side === out ? pk(u, -1) : pk(u, 1);
    return P4.limb([A.S0, A.E, A.Wr], prof, { n: 34, blend: 0.3 });
};
// the deltoid: a rounded muscle mass on the shoulder that follows the upper arm's direction; part of the torso skin
HU.deltoidPath = function (A, D, K) {
    const k = D.armW, dU = P4.nrm(P4.sub(A.E, A.S0)), toN = P4.nrm(P4.sub(K.neck0, A.S0));
    const p0 = P4.add(A.S0, P4.mul(toN, 16 * D.k)), p1 = P4.add(A.S0, P4.mul(dU, 62 * D.k));
    return P4.limb([p0, A.S0, p1], P4.prof([[0, 15 * k, 15 * k], [0.35, 25 * k, 23 * k], [0.7, 22.5 * k, 21.5 * k], [1, 20 * k, 19.5 * k]]), { n: 16, blend: 0.4 });
};
HU.legGeo = function (K, sd, leg) {
    const D = K.D, key = sd < 0 ? 'L' : 'R', Hp = K.S['hip' + key];
    const ank = [leg.f[0] + (K.root[0] - 0) * 0, leg.f[1] - 26 * D.k];
    const ik = ttIk2(Hp[0], Hp[1], ank[0], ank[1], D.thigh, D.shin, leg.bend ?? (sd < 0 ? 1 : -1));
    return { Hp, Kn: [ik[0], ik[1]], An: [ik[2], ik[3]], sd };
};
HU.legPath = function (G, D, fd) {
    const k = D.legW;
    // back side (calf) is opposite to the facing direction; front (shin) faces fd
    const dir = P4.nrm(P4.sub(G.An, G.Kn)), n = P4.perp(dir);       // side -1 = -n side
    const backSide = (n[0] * -fd) > 0 ? 1 : -1;                    // which P4 side points away from fd
    const keysB = [[0, 36, 34], [0.18, 37, 31], [0.42, 25, 22], [0.5, 20, 19], [0.6, 26, 18], [0.72, 22, 15], [0.88, 14, 12], [1, 12, 11]];
    const prof = (u, side) => { const v = P4.prof(keysB.map(([u2, b, f]) => [u2, b * k, f * k])); return side === backSide ? v(u, -1) : v(u, 1); };
    return P4.limb([G.Hp, G.Kn, G.An], prof, { n: 30, blend: 0.32 });
};
// a bare foot: heel behind the ankle, sole on the ground, toes forward (side) or a foreshortened wedge (front)
HU.footPath = function (G, D, fd, yaw, o = {}) {
    const k = D.legW * (D.ch ? 0.8 : 1), A = G.An, side = Math.abs(yaw) < 0.22 && !o.side ? 0.1 : clamp(Math.abs(yaw) * 1.6 + (o.side || 0), 0, 1);
    const gy = Math.max(A[1] + 24 * k, o.gy ?? A[1] + 24 * k);
    const L = lerp(40, 100, side) * k, heel = [A[0] - fd * lerp(4, 22, side) * k, gy - 4 * k];
    if (o.kneel) {   // toes tucked under, the sole up behind
        const toe = [A[0] - fd * 34 * k, A[1] + 22 * k];
        return P4.limb([heel.map((v, i) => i ? A[1] - 4 : A[0] + fd * 6), A, toe], P4.prof([[0, 9 * k, 9 * k], [0.5, 12 * k, 11 * k], [1, 8 * k, 8 * k]]), { n: 14 });
    }
    const toe = [A[0] + fd * L, gy - 7 * k], ball = [A[0] + fd * L * 0.7, gy - 9 * k];
    return P4.path([heel, [A[0] - fd * 10 * k, A[1] - 6 * k], [A[0] + fd * 9 * k, A[1] - 2 * k], [A[0] + fd * L * 0.45, gy - 22 * k + side * 4 * k], ball, [toe[0] + fd * 4 * k, toe[1] - 4 * k], [toe[0] + fd * 6 * k, gy - 1], [A[0] + fd * L * 0.35, gy + 1], [heel[0] - fd * 4 * k, gy], [heel[0] - fd * 9 * k, gy - 8 * k]], true, 0.45);
};
// ---------------------------------------------------------------- the torso outline (front + the shoulder line)
HU.torsoPath = function (K) {
    const D = K.D, at = K.at, pts = [];
    const T = D.T;
    // right side bottom → top, then shoulder → trapezius → neck, mirrored down the left side
    for (const [ly, w] of T) pts.push(at(w, ly));
    pts.push(at(D.shX * 0.98, D.shLy + 8 * D.k)); pts.push(at(D.shX * 0.6, D.neckLy - 6 * D.k)); pts.push(at(D.trapX * 0.85, D.neckLy + 8 * D.k));
    pts.push(at(-D.trapX * 0.85, D.neckLy + 8 * D.k)); pts.push(at(-D.shX * 0.6, D.neckLy - 6 * D.k)); pts.push(at(-D.shX * 0.98, D.shLy + 8 * D.k));
    for (let i = T.length - 1; i >= 0; i--) pts.push(at(-T[i][1], T[i][0]));
    // close under the crotch
    pts.push(at(0, -48 * D.k));
    return P4.path(pts, true, 0.5);
};
// ---------------------------------------------------------------- pleated linen helpers
// strips between a top polyline and a bottom polyline (same direction), alternating light/dark, curved by sag
HU.pleats = function (a, top, bot, n, lightC, darkC, wA = 0.5) {
    const at = (poly, u) => { const f = u * (poly.length - 1), i = Math.min(poly.length - 2, Math.floor(f)); return P4.v(poly[i], poly[i + 1], f - i); };
    a.save(); a.lineCap = 'round';
    for (let i = 1; i < n; i++) {
        const u = i / n, p0 = at(top, u), p1 = at(bot, u), m = P4.v(p0, p1, 0.5);
        a.strokeStyle = i % 2 ? darkC : lightC; a.lineWidth = (i % 2 ? 1.6 : 2.2) * wA * 2;
        a.beginPath(); a.moveTo(p0[0], p0[1]); a.quadraticCurveTo(m[0] + (u - 0.5) * 6, m[1], p1[0], p1[1]); a.stroke();
    }
    a.restore();
};
// ---------------------------------------------------------------- limb shading inside a shared skin
// A limb that lies over another part of the same skin (an arm over the chest, a hanging arm against the flank) has no
// silhouette edge there, so it is given its own form inside the skin: a soft shadow band along the edge that faces
// away from the light, a light band along the lit edge, a fine soft contour where it overlaps, and a soft shadow it
// casts onto the body beside it. rootU: fraction of the limb's length over which all of this fades in from the root.
HU.limbDetail = function (a, path, sk, L, s, rootU = 0.18, k = 1) {
    const Lf = path.left, Rt = path.right, n = Lf.length, mid = Math.floor(n / 2);
    const nL = P4.nrm(P4.sub(Lf[mid], Rt[mid]));
    const litLeft = (nL[0] * L[0] + nL[1] * L[1]) < 0;
    const lit = litLeft ? Lf : Rt, dark = litLeft ? Rt : Lf;
    const i0 = Math.floor(n * rootU * 0.5), i1 = Math.floor(n * rootU);
    const ramp = (pts, w, c, blur, aMax, off = [0, 0]) => {
        a.save(); a.globalAlpha = 1;
        P4.soft(a, Math.max(0.5, blur * s), b => {
            b.lineCap = 'round'; b.lineJoin = 'round'; b.strokeStyle = c; b.lineWidth = w;
            for (let i = i0; i < n - 1; i += 2) {
                const f = i < i1 ? (i - i0) / Math.max(1, i1 - i0) : 1;
                b.globalAlpha = aMax * f; b.beginPath(); b.moveTo(pts[i][0] + off[0], pts[i][1] + off[1]); b.lineTo(pts[Math.min(n - 1, i + 2)][0] + off[0], pts[Math.min(n - 1, i + 2)][1] + off[1]); b.stroke();
            }
        });
        a.restore();
    };
    // shadow cast beside the limb onto the body (outside the limb only)
    a.save(); const clipOut = new Path2D(); clipOut.rect(-5000, -5000, 10000, 10000); clipOut.addPath(path); a.clip(clipOut, 'evenodd');
    ramp(dark, 10 * k, col(sk.dark, 1), 6 * k, 0.35, [L[0] * 7 * k, L[1] * 7 * k]);
    a.restore();
    a.save(); a.clip(path);
    ramp(dark, 22 * k, col(sk.dark, 1), 9 * k, 0.42);     // the shadow side of the limb
    ramp(lit, 9 * k, col(sk.light, 1), 5 * k, 0.32);       // the lit side
    a.restore();
    ramp(dark, 2.2 * k, col(EG_INK, 1), 0.8 * k, 0.5);       // soft contour on the overlap
    ramp(lit, 1.6 * k, col(EG_INK, 1), 0.8 * k, 0.32);
};
// ---------------------------------------------------------------- the whole figure
// P: persona (tt/eg persona + attire fields), pose: HU.pose(...), Lt: tt light, o: { L (light dir), skinLook,
// clothLook, wind, noHead, noLegs, noCloth, face (ttFace options), props(ctx, K, arms) drawn before the front arms }
HU.draw = function (ctx, x, y, s, P, poseIn, Lt, t, o = {}) {
    const pose = HU.pose(poseIn);
    const K = HU.skel(P, pose, t), D = K.D, fd = K.fd;
    const sk = P.skin;
    const L = o.L || [-0.55, 0.83];
    const ds = s * P4.dev(ctx).s;   // device scale of one figure unit
    const skinLook = Object.assign({ L, shadow: col(sk.dark, 0.62), key: col(sk.light, 0.35), form: 0.75, core: 0.85, coreBlur: 16, coreC: col(sk.dark, 0.7), occ: 0.32, occBlur: 4, bounce: 0.28, bounceC: 'rgba(255,170,110,0.5)', hi: 0.42, hiC: col(sk.light, 0.6), hiBlur: 9, rim: Lt.rim ? col(Lt.rim, 0.85) : null, rimW: 3, rimBlur: 3, rimA: (Lt.rimK ?? 0.8), ink: col(EG_INK, 0.82), inkW: 1.5, tex: 'skin', texA: 0.22, texS: 0.8 }, o.skinLook || {});
    const clothLook = Object.assign({}, skinLook, { shadow: 'rgba(70,50,40,0.5)', key: 'rgba(255,250,236,0.35)', coreC: 'rgba(80,60,52,0.55)', bounce: 0.15, bounceC: 'rgba(255,200,150,0.4)', hiC: 'rgba(255,252,240,0.6)', tex: 'linen', texA: 0.3, texS: 0.7, drop: 0.35, dropD: 5, dropBlur: 6 }, o.clothLook || {});
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const box = [-470, -920, 470, 70];
    const yaw = K.yaw, farS = K.farS, side3q = Math.abs(yaw) >= 0.15;
    const arms = { L: HU.armGeo(K, -1, pose.armL, t), R: HU.armGeo(K, 1, pose.armR, t) };
    const legs = { L: HU.legGeo(K, -1, pose.legL), R: HU.legGeo(K, 1, pose.legR) };
    const farLeg = farS < 0 ? 'L' : 'R', nearLeg = farLeg === 'L' ? 'R' : 'L';
    const armOf = k => k === 'L' ? pose.armL : pose.armR;
    // an arm is behind the body when it is on the far side of a 3/4 view (unless it reaches in front) or asked to be
    const behind = k => armOf(k).behind || (side3q && k === (farS < 0 ? 'L' : 'R') && !armOf(k).front && !armOf(k).inside);
    const handLen = D.hand;
    const farLook = { core: 1, coreBlur: 22, form: 0.9, hi: 0.12, rimA: 0.35, key: col(sk.light, 0.12) };
    // 1. arms behind the body: own material, deltoid included, darker
    for (const k of ['L', 'R']) if (behind(k)) {
        const A = arms[k], sd = k === 'L' ? -1 : 1, M = P4.mat(ctx, box, { key: 'ha' + k }), det = [];
        M.x.fillStyle = sk.base; M.x.fill(HU.deltoidPath(A, D, K)); M.x.fill(HU.armPath(A, D, sd));
        HU.handInto(M.x, det, A.Wr, A.ang, -sd * (armOf(k).flip ? -1 : 1), armOf(k).hand || 'relax', handLen);
        M.atop(a => { for (const f of det) f(a); });
        M.end(Object.assign({}, skinLook, farLook));
    }
    // 2. the far leg
    if (!o.noLegs) {
        const G = legs[farLeg], M = P4.mat(ctx, box, { key: 'hl' });
        M.x.fillStyle = sk.base; M.x.fill(HU.legPath(G, D, fd)); M.x.fill(HU.footPath(G, D, side3q ? fd : (farLeg === 'L' ? -1 : 1), yaw, { kneel: armOf && pose['leg' + farLeg].kneel }));
        M.end(Object.assign({}, skinLook, farLook));
    }
    // 3. one skin: torso, deltoids, neck, the near leg, and every arm and hand that is not behind
    const armPaths = {}, det = [];
    const Mb = P4.mat(ctx, box, { key: 'hb' }), mx = Mb.x;
    mx.fillStyle = sk.base;
    mx.fill(HU.torsoPath(K));
    for (const k of ['L', 'R']) if (!behind(k)) mx.fill(HU.deltoidPath(arms[k], D, K));
    mx.fill(P4.limb([K.neck0, K.neckTop], P4.prof([[0, D.neckW * 1.25, D.neckW * 1.25], [0.5, D.neckW, D.neckW], [1, D.neckW * 0.95, D.neckW * 0.95]]), { n: 10 }));
    let nearLegPath = null;
    if (!o.noLegs) { nearLegPath = HU.legPath(legs[nearLeg], D, fd); mx.fill(nearLegPath); mx.fill(HU.footPath(legs[nearLeg], D, side3q ? fd : (nearLeg === 'L' ? -1 : 1), yaw, { kneel: pose['leg' + nearLeg].kneel })); }
    for (const k of ['L', 'R']) if (!behind(k)) {
        const A = arms[k], sd = k === 'L' ? -1 : 1;
        armPaths[k] = HU.armPath(A, D, sd); mx.fill(armPaths[k]);
        armPaths[k].hand = HU.handInto(mx, det, A.Wr, A.ang, -sd * (armOf(k).flip ? -1 : 1), armOf(k).hand || 'relax', handLen);
    }
    Mb.atop(a => {
        // anatomy, soft (blurred) and low contrast: clavicles, the pectoral line, the sternum, ribs, the navel
        const at = K.at, dk = col(sk.dark, 0.3), lt = col(sk.light, 0.32);
        P4.soft(a, 1.6 * ds, a => { a.lineCap = 'round';
        if (!D.f) {
            a.strokeStyle = lt; a.lineWidth = 3; for (const sd of [-1, 1]) { a.beginPath(); P4.cr(a, [at(sd * 8, 226 * D.k), at(sd * 32, 230 * D.k), at(sd * 58, 224 * D.k)], false, 0.5); a.stroke(); }
            if (!D.ch) { a.strokeStyle = dk; a.lineWidth = 3.4; for (const sd of [-1, 1]) { a.beginPath(); P4.cr(a, [at(sd * 6, 172 * D.k), at(sd * 28, 160 * D.k), at(sd * 54, 164 * D.k), at(sd * 68, 182 * D.k)], false, 0.5); a.stroke(); } }
            a.strokeStyle = col(sk.dark, 0.2); a.lineWidth = 2.4; a.beginPath(); P4.cr(a, [at(0, 214 * D.k), at(0, 170 * D.k), at(0, 112 * D.k)], false, 0.5); a.stroke();
            if (!D.ch) for (const sd of [-1, 1]) { a.beginPath(); P4.cr(a, [at(sd * 50, 140 * D.k), at(sd * 55, 112 * D.k), at(sd * 48, 86 * D.k)], false, 0.5); a.stroke(); }
            a.fillStyle = col(sk.dark, 0.4); const nv = at(0, 72 * D.k); a.beginPath(); a.ellipse(nv[0], nv[1], 2.6, 4, 0, 0, TAU); a.fill();
        } else {
            a.strokeStyle = lt; a.lineWidth = 2.6; for (const sd of [-1, 1]) { a.beginPath(); P4.cr(a, [at(sd * 8, 226 * D.k), at(sd * 30, 230 * D.k), at(sd * 52, 224 * D.k)], false, 0.5); a.stroke(); }
        }
        // the neck: sternomastoid shadow; shadow under the jaw
        a.strokeStyle = col(sk.dark, 0.26); a.lineWidth = 3; const n0 = K.neck0, n1 = K.neckTop;
        for (const sd of [-1, 1]) { a.beginPath(); a.moveTo(n0[0] + sd * 8, n0[1] - 4); a.lineTo(n1[0] + sd * D.neckW * 0.6, n1[1]); a.stroke(); }
        });
        { const n1 = K.neckTop; P4.soft(a, 5 * ds, a => { a.fillStyle = col(sk.dark, 0.5); a.beginPath(); a.ellipse(n1[0], n1[1] + 4, D.neckW * 1.2, 12, 0, 0, TAU); a.fill(); }); }
        // the deltoid's front edge and the armpit fold
        P4.soft(a, 1.4 * ds, a => { a.strokeStyle = col(sk.dark, 0.3); a.lineWidth = 2.6;
        for (const k of ['L', 'R']) if (!behind(k)) { const A = arms[k], dU = P4.nrm(P4.sub(A.E, A.S0)), sd = k === 'L' ? -1 : 1, q0 = P4.add(A.S0, [-sd * 16, 6]), q1 = P4.add(A.S0, P4.mul(dU, 58)); a.beginPath(); a.moveTo(q0[0], q0[1]); a.quadraticCurveTo(q1[0] - sd * 18, (q0[1] + q1[1]) / 2, q1[0] - sd * 10, q1[1]); a.stroke(); }
        });
        // the knee of the near leg
        if (nearLegPath) HU.limbDetail(a, nearLegPath, sk, L, ds, 0.45, 1.2);
        // arms over the body: their own form, contour and cast shadow; then the hands' creases
        for (const k of ['L', 'R']) if (armPaths[k]) HU.limbDetail(a, armPaths[k], sk, L, ds, 0.22, 1);
        if (P.armlet || P.bracelet) for (const k of ['L', 'R']) if (armPaths[k]) {
            const A = arms[k];
            if (P.armlet) { const p = P4.v(A.S0, A.E, 0.36), n = P4.perp(P4.nrm(P4.sub(A.E, A.S0))); a.strokeStyle = EG_GOLD; a.lineWidth = 8; a.beginPath(); a.moveTo(p[0] - n[0] * 21, p[1] - n[1] * 21); a.lineTo(p[0] + n[0] * 21, p[1] + n[1] * 21); a.stroke(); a.strokeStyle = EG_LAPIS; a.lineWidth = 2.6; a.stroke(); }
            if (P.bracelet) { const p = P4.v(A.E, A.Wr, 0.92), n = P4.perp(P4.nrm(P4.sub(A.Wr, A.E))); a.strokeStyle = P.bracelet; a.lineWidth = 6; a.beginPath(); a.moveTo(p[0] - n[0] * 12, p[1] - n[1] * 12); a.lineTo(p[0] + n[0] * 12, p[1] + n[1] * 12); a.stroke(); }
        }
        for (const f of det) f(a);
    });
    Mb.end(skinLook);
    // 4. linen: kilt or sheath dress (own material over the body, with a drop shadow)
    if (P.attire !== 'none' && !o.noCloth) HU.cloth(ctx, K, legs, P, pose, clothLook, t, box, ds, o);
    // arms that hang in front of the clothing are composited again over it (same pixels: no seam)
    const reDraw = (keys, stage, look2) => {
        if (!keys.length) return;
        P4.recompositeMask(Mb, Object.assign({}, skinLook, { drop: 0.35, dropD: 6, dropBlur: 7 }, look2 || {}), mx2 => {
            for (const k of keys) {
                const A = arms[k], cut = new Path2D(); cut.rect(-5000, -5000, 10000, 10000); cut.arc(A.S0[0], A.S0[1], D.upper * (stage === 'head' ? 0.62 : 0.42), 0, TAU);
                mx2.save(); mx2.clip(cut, 'evenodd'); mx2.fill(armPaths[k]); mx2.restore(); for (const p of armPaths[k].hand.paths) mx2.fill(p);
            }
        }, mx3 => { for (const k of keys) { mx3.fill(armPaths[k]); for (const p of armPaths[k].hand.paths) mx3.fill(p); } });
    };
    reDraw(['L', 'R'].filter(k => armPaths[k] && armOf(k).overCloth !== false), 'cloth');
    // 5. collar / jewellery on the chest
    if (P.collar) {
        const c = K.at(0, D.neckLy - 4 * D.k), r0 = D.neckW * 1.1, r1 = (D.f ? 60 : 68) * D.k * (1 - 0.25 * Math.abs(yaw));
        ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(K.neckAng * 0.6); ctx.translate(-yaw * 12, 0);
        egCollar(ctx, 0, -2, r0, r0 * 0.55, r1, r1 * 0.62, P.collarRows || 5, Lt.x ?? -0.5, Lt.key || '#ffe0a0', { nd: 22, cols: P.collarCols });
        ctx.restore();
    }
    if (o.props) o.props(ctx, K, arms, 'back');
    // 6. head
    if (!o.noHead) {
        const ex = Object.assign({}, pose.head.ex || {});
        const hk = K.face.hk, hp = K.face.eye;
        ex.roll = (ex.roll || 0) + K.neckAng * 0.6;
        ttFace(ctx, hp[0], hp[1], hk, P, ex, Lt, t, Object.assign({ bust: false }, o.face || {}));
        K.head = hp; K.hk = hk;
    }
    // 7. arms in front of the head / collar: composited again from the same skin
    reDraw(['L', 'R'].filter(k => armPaths[k] && armOf(k).front), 'head');
    if (o.props) o.props(ctx, K, arms, 'front');
    ctx.restore();
    return { K, arms, legs };
};
// linen garments
HU.cloth = function (ctx, K, legs, P, pose, look, t, box, s, o) {   // s: device scale
    const D = K.D, at = K.at, fd = K.fd, lin = P.linen || '#ece2c8';
    const M = P4.mat(ctx, box, { key: 'hc' }), mx = M.x;
    const wind = o.wind || 0;
    const outer = (G, u, sd, extra = 0) => { const p = P4.v(G.Hp, G.Kn, u), d = P4.nrm(P4.sub(G.Kn, G.Hp)), n = P4.perp(d), sg = (n[0] * sd) > 0 ? 1 : -1; return P4.add(p, P4.mul(n, sg * (34 * D.legW * (1 - u * 0.3) + extra))); };
    const L = legs.L, R = legs.R;
    let top, botL, botR, hem, outline;
    if (P.attire === 'sheath' || P.attire === 'gown') {
        // from above the bust (straps) to the ankles; drapes over bent knees
        const tl = at(-D.T[6][1] * 0.98, 170 * D.k), tr = at(D.T[6][1] * 0.98, 170 * D.k);
        const sh = u => [P4.v(L.Kn, L.An, u), P4.v(R.Kn, R.An, u)];
        const lowL = P4.add(L.An, [-10 * fd * 0, 8]), lowR = P4.add(R.An, [0, 8]);
        const kneeOutL = outer(L, 1, -1, -2), kneeOutR = outer(R, 1, 1, -2);
        const hipL = at(-D.T[1][1] - 6, 0), hipR = at(D.T[1][1] + 6, 0);
        const sway = Math.sin(t * 1.3) * 3 + wind * 18;
        const hemL = [Math.min(lowL[0], lowR[0]) - 10 + sway * 0.4, Math.max(lowL[1], lowR[1]) - 2], hemR = [Math.max(lowL[0], lowR[0]) + 10 + sway, Math.max(lowL[1], lowR[1]) - 2];
        outline = [tl, at(-D.T[4][1] - 3, 112 * D.k), at(-D.T[3][1] - 4, 70 * D.k), hipL, kneeOutL, hemL, [(hemL[0] + hemR[0]) / 2, hemL[1] + 4], hemR, kneeOutR, hipR, at(D.T[3][1] + 4, 70 * D.k), at(D.T[4][1] + 3, 112 * D.k), tr, at(D.T[6][1] * 0.6, 182 * D.k), at(0, 172 * D.k), at(-D.T[6][1] * 0.6, 182 * D.k)];
        mx.fillStyle = lin; mx.beginPath(); P4.cr(mx, outline, true, 0.3); mx.fill();
        // straps over the shoulders
        mx.strokeStyle = lin; mx.lineWidth = 11 * D.k; mx.lineCap = 'round';
        for (const sd of [-1, 1]) { const a = at(sd * D.T[6][1] * 0.55, 178 * D.k), b = at(sd * D.trapX * 1.6, D.neckLy - 8 * D.k); mx.beginPath(); mx.moveTo(a[0], a[1]); mx.lineTo(b[0], b[1]); mx.stroke(); }
        M.atop(a => {
            const topL = [at(-D.T[6][1] * 0.8, 160 * D.k), at(0, 150 * D.k), at(D.T[6][1] * 0.8, 160 * D.k)];
            HU.pleats(a, topL, [hemL, [(hemL[0] + hemR[0]) / 2, hemL[1]], hemR], 22, 'rgba(255,252,240,0.45)', 'rgba(120,96,70,0.32)', 0.55);
            // folds where the cloth stretches between the knees and breaks at the hips
            P4.soft(a, 2 * s, a => { a.strokeStyle = 'rgba(90,70,50,0.35)'; a.lineWidth = 4;
            const kl = L.Kn, kr = R.Kn; const bentK = Math.abs(P4.sub(L.Kn, L.Hp)[0]) + Math.abs(P4.sub(R.Kn, R.Hp)[0]); if (bentK > 70) { a.beginPath(); a.moveTo(kl[0], kl[1]); a.quadraticCurveTo((kl[0] + kr[0]) / 2, (kl[1] + kr[1]) / 2 + 30, kr[0], kr[1]); a.stroke(); }
            });
            // a coloured band at the top hem (the woven border) and a sash at the waist
            if (P.border) { a.strokeStyle = P.border; a.lineWidth = 6 * D.k; a.beginPath(); P4.cr(a, [tl, at(-D.T[6][1] * 0.6, 182 * D.k), at(0, 172 * D.k), at(D.T[6][1] * 0.6, 182 * D.k), tr], false, 0.5); a.stroke(); }
            if (P.sash) { a.strokeStyle = P.sash; a.lineWidth = 9 * D.k; a.beginPath(); P4.cr(a, [at(-D.T[3][1] - 6, 72 * D.k), at(0, 66 * D.k), at(D.T[3][1] + 6, 72 * D.k)], false, 0.5); a.stroke(); }
        });
    } else {
        // shendyt kilt: belt at the waist, wrapped over the hips, hem above the knees; a pleated front panel
        const wl = at(-D.T[3][1] - 5, 62 * D.k), wr = at(D.T[3][1] + 5, 62 * D.k);
        const hipL = at(-D.T[1][1] - 8, 0), hipR = at(D.T[1][1] + 8, 0);
        const hu = P.kiltLen || 0.8;
        const hL = outer(L, hu, -1, 16), hR = outer(R, hu, 1, 16);
        const inL = P4.v(L.Hp, L.Kn, hu), inR = P4.v(R.Hp, R.Kn, hu);
        const sway = Math.sin(t * 1.6) * 2.5 + wind * 22;
        const hemMid = [(hL[0] + hR[0]) / 2 + sway, Math.max(hL[1], hR[1], inL[1] + 8, inR[1] + 8) + 6];
        const cL = [hL[0] + sway * 0.4, hL[1] + 2], cR = [hR[0] + sway * 0.4, hR[1] + 2];
        outline = [wl, hipL, P4.v(hipL, cL, 0.5), cL, P4.v(cL, hemMid, 0.5), hemMid, P4.v(hemMid, cR, 0.5), cR, P4.v(hipR, cR, 0.5), hipR, wr, at(0, 58 * D.k)];
        // kneeling / sitting: the thighs swing forward, so the kilt wraps each thigh like a sleeve over a seat of cloth
        const thighA = G => Math.abs(Math.atan2(G.Kn[0] - G.Hp[0], G.Kn[1] - G.Hp[1]));
        const sit = clamp((Math.max(thighA(L), thighA(R)) - 0.45) / 0.3);
        if (sit > 0) {
            const sl = G => P4.limb([G.Hp, P4.v(G.Hp, G.Kn, hu * 1.02)], u => (44 + u * 12) * D.legW, { n: 20, capEnd: false });
            mx.fillStyle = lin; mx.fill(sl(L)); mx.fill(sl(R));
            mx.beginPath(); P4.cr(mx, [wl, at(-D.T[1][1] - 8, 0), at(-D.T[0][1] - 10, -36 * D.k), at(D.T[0][1] + 10, -36 * D.k), at(D.T[1][1] + 8, 0), wr, at(0, 58 * D.k)], true, 0.3); mx.fill();
        }
        if (sit < 1) { mx.save(); mx.globalAlpha = 1 - sit; mx.fillStyle = lin; mx.beginPath(); P4.cr(mx, outline, true, 0.18); mx.fill(); mx.restore(); }
        M.atop(a => {
            if (sit > 0) for (const G of [L, R]) { const h0 = P4.v(G.Hp, G.Kn, hu), d = P4.nrm(P4.sub(G.Kn, G.Hp)), n = P4.perp(d), w = 52 * D.legW; HU.pleats(a, [P4.add(G.Hp, P4.mul(n, -w * 0.8)), G.Hp, P4.add(G.Hp, P4.mul(n, w * 0.8))], [P4.add(h0, P4.mul(n, -w)), h0, P4.add(h0, P4.mul(n, w))], 12, 'rgba(255,252,240,0.45)', 'rgba(110,88,64,0.3)', 0.5 * sit); }
            if (sit < 1) HU.pleats(a, [wl, at(0, 58 * D.k), wr], [cL, hemMid, cR], 26, 'rgba(255,252,240,0.5)', 'rgba(110,88,64,0.34)', 0.55 * (1 - sit));
            // the wrap's overlapping edge: a diagonal from the belt to the hem on the front
            a.strokeStyle = `rgba(90,70,50,${0.5 * (1 - sit)})`; a.lineWidth = 2.2; const e0 = at(fd * 20, 56 * D.k); a.beginPath(); a.moveTo(e0[0], e0[1]); a.quadraticCurveTo(hemMid[0] + fd * 10, (e0[1] + hemMid[1]) / 2, hemMid[0] + fd * 6, hemMid[1]); a.stroke();
            // belt
            a.strokeStyle = P.belt || P4.shade(lin, -0.12); a.lineWidth = 9 * D.k; a.beginPath(); P4.cr(a, [wl, at(0, 58 * D.k), wr], false, 0.5); a.stroke();
            if (P.belt === EG_GOLD) { a.strokeStyle = EG_LAPIS; a.lineWidth = 2.5; a.setLineDash([6, 5]); a.beginPath(); P4.cr(a, [wl, at(0, 58 * D.k), wr], false, 0.5); a.stroke(); a.setLineDash([]); }
            // royal apron: a pleated trapezoid hanging from the belt
            if (P.apron) {
                const c = at(-K.yaw * 30, 56 * D.k), bt = P4.add(c, [sway * 0.6, 150 * D.k]);
                a.fillStyle = P.apron; a.beginPath(); a.moveTo(c[0] - 22, c[1]); a.lineTo(c[0] + 22, c[1]); a.lineTo(bt[0] + 32, bt[1]); a.lineTo(bt[0] - 32, bt[1]); a.closePath(); a.fill();
                a.strokeStyle = EG_LAPIS; a.lineWidth = 3; for (let i = 1; i < 6; i++) { const u = i / 6; a.beginPath(); a.moveTo(lerp(c[0] - 22, bt[0] - 32, u), lerp(c[1], bt[1], u)); a.lineTo(lerp(c[0] + 22, bt[0] + 32, u), lerp(c[1], bt[1], u)); a.stroke(); }
            }
        });
    }
    M.end(Object.assign({}, look));
};
