// ============================================================================
// COVID-19 · V2 shots (loaded after cv_shots_open.js): the user's V1 review asked for better characters and acting.
// Each V2 shot replaces the V1 shot that starts at the same time (cvReshot); timing, music sync, captions, sets and
// the edit are unchanged. Maya and Lily are rebuilt (cvFace2 faces, V2 torsos, cvArm2 arms, cvHand2 hands).
// ============================================================================
'use strict';
CV.maya.v2 = true; CV.lily.v2 = true; CV_MAYA_K.v2 = true;
function cvReshot(a, b, fn, o) { const i = SHOTS.findIndex(s => Math.abs(s.a - a) < 1e-4); if (i >= 0) SHOTS.splice(i, 1); shot(a, b, fn, o); }
// a smooth path through four points (for a hand travelling round a head, not through it)
function cvBez(p0, p1, p2, p3, u) { const v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; }

// ---------------------------------------------------------------- the hug rig (S08a wide, S08b two-shot)
// Maya bends a little toward Lily and looks down at her; Lily, her cheek pressed to her mother's side and her eyes
// closed, has one arm round her mother's waist (the hand goes round behind her) and her bunny squeezed in the other.
// Maya's left hand travels from her side, round and over Lily's head, and settles on her hair: palm down, the fingers
// relaxed and curved to the skull, the wrist bending as it strokes; the hair gives under it and the bunches sway.
//   g: { mx, my, ms, lx, ly, ls, exM, exL, Lt, reach (0 side .. 1 on the head), stroke (0..1 along the hair),
//        press (the hand's weight), grip (0 soft .. 1 holding her protectively), t }
function cvHugRig(ctx, g) {
    const M = CV_MAYA_K, L = CV.lily, Lt = g.Lt, t = g.t;
    const BM_ = cv2Body(g.mx, g.my, g.ms, M, g.exM, { Lt });
    // ---- Maya (her right arm hangs or holds the pan: the caller's g.armL)
    hvFace(ctx, g.mx, g.my, g.ms, M, g.exM, Lt, t, { arms: { L: g.armL ?? {}, R: false }, out: g.outM = {} });
    // ---- her left arm: while the hand rises it is between her and Lily (Lily covers it); over Lily's head, in front
    const A = cvHugArm(g, BM_);
    cvHugArmDraw(ctx, g, A, BM_, 'arm');
    // ---- Lily: her right arm round her mother's hips (the hand round behind her, out of sight), the bunny in her left
    const out = {};
    // her arm: the upper arm down from her shoulder, the elbow at her mother's front, the forearm round her hips to the far
    // side, where her small hand holds on (its fingers go round out of sight)
    const BL = cv2Body(g.lx, g.ly, g.ls, L, g.exL, { Lt }), ks = g.ls / 0.8;
    const eP = BM_.waistL, eQ = BM_.hipL, yW = BL.L[1] + 105 * ks, xEdge = eP[0] + (yW - eP[1]) / (eQ[1] - eP[1]) * (eQ[0] - eP[0]);
    const wA = g.lWaist || [xEdge + 165 * g.ms, yW - 6 * ks], wE = g.lElbow || [BL.L[0] - 165 * ks, BL.L[1] + 160 * ks];
    // a soft contact shadow under her arm on the cardigan, and where her cheek rests
    { const a = BM_.front(-250, 935), b = BM_.front(80, 935); ctx.save(); ctx.filter = `blur(${12 * g.ms}px)`; ctx.strokeStyle = 'rgba(40,16,8,0.3)'; ctx.lineWidth = 70 * g.ms; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(a[0], a[1] + 40 * g.ms); ctx.quadraticCurveTo(wE[0], wE[1] + 60 * g.ms, b[0], b[1] + 30 * g.ms); ctx.stroke(); ctx.restore(); }
    { const c = [g.lx - 150 * g.ls, g.ly + 20 * g.ls]; ctx.save(); ctx.fillStyle = rg(ctx, c[0], c[1], 4, 170 * g.ls, [[0, 'rgba(40,16,8,0.3)'], [1, 'rgba(40,16,8,0)']]); ctx.beginPath(); ctx.ellipse(c[0], c[1], 110 * g.ls, 190 * g.ls, -0.2, 0, TAU); ctx.fill(); ctx.restore(); }
    // her arm goes round her mother: clip it at her mother's far side (the line from her waist to her hip)
    ctx.save(); { const p = BM_.waistL, q = BM_.hipL, dx = q[0] - p[0], dy = q[1] - p[1]; ctx.beginPath(); ctx.moveTo(p[0] - dx * 3 + 4, p[1] - dy * 3); ctx.lineTo(q[0] + dx * 3 + 4, q[1] + dy * 3); ctx.lineTo(W + 400, H + 400); ctx.lineTo(W + 400, -400); ctx.closePath(); ctx.clip(); }
    // the bunny sits in the crook of her other arm: the forearm under it, the hand round its side, fingers on its tummy
    const bx = g.lx - 110 * g.ls, by = g.ly + 390 * g.ls, bunnyW = [bx - 70 * g.ls, by + 118 * g.ls], bunnyE = [BL.R[0] + 14 * ks, BL.R[1] + 215 * ks];
    hvFace(ctx, g.lx, g.ly, g.ls, L, g.exL, Lt, t, { arms: { L: { w: wA, elbow: wE, L1: 400, L2: 380, noHand: true }, R: { w: bunnyW, elbow: bunnyE, noHand: true } }, out });
    if (out.L) { ctx.save(); ctx.setTransform(out.L.M); const a = out.L.handArgs.slice(); a[4] = -1.3 + (g.lGrip || 0) * 0.1; a[8] = Object.assign({}, a[8], { pose: 'relaxed', roll: -0.1 }); cvHand2(...a); ctx.restore(); }
    ctx.restore();
    // the bunny, squeezed between her and her mother, held round its middle by her small hand (fingers over its tummy)
    const sq = 0.45 + 0.1 * (g.squeeze || 0);
    cvBunny(ctx, bx, by, 1.02 * g.ls, -0.38, t, { squeeze: sq, lx: Lt.x, swing: g.bunnySwing || 0 });
    if (out.R) { ctx.save(); ctx.setTransform(out.R.M); const a = out.R.handArgs.slice(); a[4] = 1.05; a[8] = Object.assign({}, a[8], { pose: 'hold', roll: 0.25 }); cvHand2(...a); ctx.restore(); }
    if (A.front) cvHugArmDraw(ctx, g, A, BM_, 'hand');
    return { BM: BM_, arm: A };
}
// Maya's left arm, as a path in screen space keyed on the reach (0 hanging at her side .. 1 on Lily's head). Lily is
// pressed to that side: the hand slides up between them (hidden by Lily), rises clear above her head, the wrist turning
// over, and comes down onto it. Her sleeves are pushed up (she was cooking): the upper arm hangs from the shoulder, the
// elbow bends at the top-left of Lily's head, the bare forearm lies over the top of it, and the hand drapes over the
// crown, the fingers following the curve of her head down the far side, in her hair. The stroke carries it back and forth.
// where her hips are (screen x, relative to the eye line) for a head roll and a torso lean (cv2BodyFrame's rollBack):
// a bend toward her child keeps the hips planted, so the caller moves the face by the difference
function cvLeanX(s, roll, lean) { const rb = -roll * 0.75 + (lean || 0) * 0.12; return -s * (180 * Math.sin(roll) + 750 * Math.sin(roll + rb)); }
function cvCR(P, T, u) {   // Catmull-Rom through points P at parameters T (monotone), evaluated at u
    let i = 0; while (i < T.length - 2 && u > T[i + 1]) i++;
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)], k = clamp((u - T[i]) / (T[i + 1] - T[i]));
    const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (-a + 3 * b - 3 * c + d) * k * k * k);
    return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])];
}
const CV_HUG_RW = 66;   // the wrist's distance outside her skull (her hair is ~30 thick there): the palm rests on the crown, the wrist lifts off
function cvHugArm(g, BM_) {
    const sk = BM_.R, ms = g.ms, ls = g.ls, hc = [g.lx + 14 * ls, g.ly - 70 * ls], R0 = 232 * ls;   // Lily's skull (screen)
    const u = clamp(g.reach), st = g.stroke || 0, pr = g.press || 0;
    // V3: the arm goes BEHIND her head (Lily is nearer the lens): the upper arm comes down from the shoulder past the
    // top-left of her head, the forearm rises behind it, and only the wrist shows above her crown; the hand lies over
    // the crown, the fingers forward and down over her hair. The stroke slides the wrist over the top of her head.
    const phi = lerp(-1.98, -1.72, st);
    const dir = a => [Math.cos(a), Math.sin(a)];
    const on = [hc[0] + dir(phi)[0] * (R0 + CV_HUG_RW * ls), hc[1] + dir(phi)[1] * (R0 + CV_HUG_RW * ls) + 5 * ms * pr];
    const T = [0, 0.4, 0.74, 1];
    // (rising behind her head at 0.74: the fingers just come up over her hair, then the hand turns over onto it)
    const WP = [[sk[0] + 30 * ms, sk[1] + 860 * ms], [hc[0] - 0.25 * R0, hc[1] + 0.2 * R0], [hc[0] + dir(-2.2)[0] * 0.9 * R0, hc[1] + dir(-2.2)[1] * 0.9 * R0], on];
    // the elbow once the hand is on her head: the upper arm hangs from the shoulder (a little forward), the elbow at the
    // top-left of her head, so the arm never folds tighter than a right angle whatever the shoulder does
    // on her head the arm reaches forward to her (foreshortened): the elbow on the line from the shoulder, a little
    // short of the wrist, so the sleeve runs straight down from the shoulder to the crown and the cuff meets the hand
    const elOn = [on[0] + (sk[0] - on[0]) * 0.24, on[1] + (sk[1] - on[1]) * 0.24];
    const EP = [[sk[0] - 6 * ms, sk[1] + 450 * ms], [sk[0] + 30 * ms, sk[1] + 400 * ms], [WP[2][0] + (sk[0] - WP[2][0]) * 0.45, WP[2][1] + (sk[1] - WP[2][1]) * 0.45], elOn];   // the arm straightens as the hand rises
    const wr = cvCR(WP, T, u), el = cvCR(EP, T, u);
    // the hand: hanging (fingers down, thumb edge to us) -> rising behind her (fingers up) -> over her head (fingers
    // forward and down) -> lying on it, the fingers following the curve of her head
    const fingersOn = 0.5 - 0.14 * st;   // the fingers' direction on screen: right and down, over the front of her crown
    const RT = [Math.PI - 0.15, 0.25, 0.95, fingersOn + Math.PI / 2], RL = [1.2, 1.0, -0.2, -1.15 + 0.12 * st];
    const seg = u < T[1] ? 0 : u < T[2] ? 1 : 2, k = smooth(clamp((u - T[seg]) / (T[seg + 1] - T[seg])));
    const rot = lerp(RT[seg], RT[seg + 1], k), roll = lerp(RL[seg], RL[seg + 1], k);
    // relaxed at her side -> the fingers together as it rises past her face (never a spread fan) -> draped over her head
    const hand = g.grip > 0 ? { poseA: 'drape', poseB: 'cup', k: g.grip * 0.35, roll }
        : { poseA: 'relaxed', poseB: 'drape', k: smooth((u - 0.4) / 0.34), roll };
    return { sk, hc, R0, wr, el, rot, hand, phi, u, front: u > 0.86 };
}
function cvHugWristCut(c, A, a, ms) {   // clip away the hand behind its wrist (more as it turns over onto her head)
    const k = smooth((A.u - 0.74) / 0.2); if (k <= 0) return;
    const f = [Math.cos(A.rot - Math.PI / 2), Math.sin(A.rot - Math.PI / 2)], n = [-f[1], f[0]], off = lerp(160, 6, k) * ms, B = [a[1] - f[0] * off, a[2] - f[1] * off];
    c.beginPath(); c.moveTo(B[0] + n[0] * 5000, B[1] + n[1] * 5000); c.lineTo(B[0] + n[0] * 5000 + f[0] * 9000, B[1] + n[1] * 5000 + f[1] * 9000);
    c.lineTo(B[0] - n[0] * 5000 + f[0] * 9000, B[1] - n[1] * 5000 + f[1] * 9000); c.lineTo(B[0] - n[0] * 5000, B[1] - n[1] * 5000); c.closePath(); c.clip();
}
function cvHugArmDraw(ctx, g, A, BM_, part = 'arm') {
    const M = CV_MAYA_K, L = CV.lily, ms = g.ms, hc = A.hc, R0 = A.R0;
    if (part === 'arm') {   // the sleeve (behind Lily); the hand too while it is still behind her
        // the hand (under the cuff). Once it turns over her head the wrist bends hard, so the back of the hand's own
        // wrist stub (made to tuck into a straight sleeve) is cut away behind the wrist: the cuff then closes over the join
        const ho = Object.assign({ pose: 'relaxed', child: false, size: 1 }, A.hand);
        const handFn = (c, q) => { const a = [c, q.wx + q.fwdx * 6 * ms, q.wy + q.fwdy * 6 * ms, ms, A.rot, 1, M.skin, g.Lt, ho]; A.handArgs = a;
            c.save(); cvHugWristCut(c, A, a, ms); const h = cvHand2(...a); c.restore(); return h; };
        const R = cvArm2(ctx, A.sk[0], A.sk[1], A.wr[0], A.wr[1], ms, 1, M, g.Lt, { sleeve: 'knit', col: M.knit, gshade: BM_.gshade, elbow: A.el, handRot: A.rot, hand: A.hand, ease: 6, handFn, overlapEdge: A.u < 0.6 });
        // the shoulder cap goes back over the arm's root, but not over her wrist when the hand comes up past her shoulder
        ctx.save(); if (A.u > 0.6) { ctx.beginPath(); ctx.rect(-6000, -6000, 12000, 12000); ctx.arc(A.wr[0], A.wr[1], 80 * ms, 0, TAU, true); ctx.clip('evenodd'); }
        cv2Caps(ctx, g.mx, g.my, ms, M, g.exM, g.Lt, g.t, {}, [1]); ctx.restore();
        return R; }
    // the hand over her crown: its soft shadow on her hair first (the palm's, under the fingers)
    if (A.u > 0.8) { const k = smooth((A.u - 0.8) / 0.2), c = [A.wr[0] + Math.cos(A.rot - Math.PI / 2) * 95 * ms, A.wr[1] + Math.sin(A.rot - Math.PI / 2) * 95 * ms];
        ctx.save(); ctx.beginPath(); ctx.arc(hc[0], hc[1], R0 + 8 * ms, 0, TAU); ctx.clip(); ctx.filter = `blur(${14 * ms}px)`; ctx.fillStyle = `rgba(30,12,4,${0.32 * k})`;
        ctx.beginPath(); ctx.ellipse(c[0] - 6 * ms, c[1] + 22 * ms, 105 * ms, 52 * ms, A.rot - Math.PI / 2, 0, TAU); ctx.fill(); ctx.restore(); }
    // the hand again, in front of her hair: only the part that lies over her head (inside its outline). The wrist is
    // just outside the outline, where the first pass (behind her) already joins it to the forearm going down behind her head.
    let R; { ctx.save(); ctx.beginPath(); ctx.arc(hc[0], hc[1], R0 + (CV_HUG_RW - 40) * g.ls, 0, TAU); ctx.clip(); cvHugWristCut(ctx, A, A.handArgs, ms); R = { hand: cvHand2(...A.handArgs) }; ctx.restore(); }
    // her hair between and over the fingertips (the fingers sink into it), pushed along by the stroke
    if (A.front && A.u > 0.86 && R && R.hand && R.hand.tips) { const kk = smooth((A.u - 0.86) / 0.14), hcol = L.hairCol || '#4a2a1a', rr = rngFrom(907);
        ctx.save(); ctx.lineCap = 'round';
        for (const tp of R.hand.tips) { for (let q = 0; q < 4; q++) { const a0 = Math.atan2(tp[1] - hc[1], tp[0] - hc[0]) + (rr() - 0.5) * 0.14, rad = Math.hypot(tp[0] - hc[0], tp[1] - hc[1]);
            const p0 = [hc[0] + Math.cos(a0 - 0.12) * (rad + 6), hc[1] + Math.sin(a0 - 0.12) * (rad + 6)], p1 = [hc[0] + Math.cos(a0 + 0.1) * (rad - 4), hc[1] + Math.sin(a0 + 0.1) * (rad - 4)];
            ctx.strokeStyle = col(rr() < 0.5 ? hcol : _lt(hcol, 0.2), 0.55 * kk); ctx.lineWidth = (1.6 + rr() * 1.6) * ms; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(tp[0], tp[1], p1[0], p1[1]); ctx.stroke(); } }
        ctx.restore(); }
    return R;
}

// Maya's hand, one motion across the cut: still while Lily lands in the hug; she looks down; it lifts from her side
// (8.95, behind Lily, in the wide shot) and comes over onto Lily's head (9.33, in the close shot)
function cvHugReach(t) { return t < 8.95 ? 0 : t < 9.091 ? 0.42 * smooth((t - 8.95) / 0.141) : lerp(0.42, 1, easeOut(clamp((t - 9.091) / 0.24), 2.4)); }

// ---------------------------------------------------------------- 1 · "In 2020" (0 – 0.909): her eyes (V2)
// The same ECU (wet night street, the ambulance's light bar off her right shoulder), now with the V2 face: her hair
// tucked behind her ears so the mask's elastic visibly hooks over them; the red and blue bar mirrored in her wet eyes;
// a quieter, more human dread -- brows drawn together and up in the middle, lower lids tense, eyes glistening -- and
// a slow swallow (the mask pulls in) before her eyes snap to us on the clap (0.455) and widen a little.
const CV_S01W = Object.assign({}, CV.maya, { facemask: 'surgical', top: 'parka', maskCol: '#a8cce4', foreheadK: 0.1, earsFront: true, v2: true });
cvReshot(0, 0.909, (ctx, lt, t) => {
    const st = cvStrobe(t), hd = { x: fbm(t * 1.4, 4) * 9, y: fbm(t * 1.2, 9) * 7 };
    soft(ctx, 's01bg', 9, c => { const C = cvCam({ X: 4.2, Y: 1.7, hy: 760, f: 720 });
        cvStreet(c, t, C, { mood: 'night', light: 0, zNear: 4, wind: 1.4 });
        cvCar(c, C, CV_MOOD.night, { X: 6.5, Z: 10, ax: 'x', dir: -1, kind: 'amb', t, dist: 0, lightsOn: true }); });
    cvBokeh(ctx, [[930, 520, 70, '#ff3a2a', st.r], [1010, 640, 46, '#3a6aff', st.b], [120, 380, 54, '#ffcf8a', 0.7], [260, 250, 36, '#ffd8a0', 0.5], [60, 760, 80, '#ffc070', 0.45], [840, 300, 40, '#ffe0b0', 0.4], [700, 180, 30, '#a8c0ff', 0.5]]);
    cvStrobeWash(ctx, st, 1060, 560, 1300, 0.9);
    const s = 1.74 + 0.07 * lt, x = 530 + hd.x, y = 830 + hd.y;
    const snap = easeOut(clamp((t - 0.43) / 0.1), 3), gulp = Math.sin(clamp((t - 0.16) / 0.2) * Math.PI), blink = (t > 0.05 && t < 0.17) ? Math.sin((t - 0.05) / 0.12 * Math.PI) * 0.85 : 0;
    const ex = Object.assign({}, CVX.maskDread, {
        lookX: lerp(0.62, 0.0, snap), lookY: lerp(-0.1, 0.02, snap), yaw: lerp(0.2, 0.06, snap), roll: lerp(0.035, -0.01, snap), pitch: lerp(0.03, -0.02, snap) - 0.02 * gulp,
        browIn: lerp(0.7, 0.85, snap), browUp: lerp(0.35, 0.6, snap), fearBrow: lerp(0.45, 0.6, snap), wide: lerp(0.08, 0.3, snap), open: lerp(1.0, 1.08, snap), squint: lerp(0.18, 0.04, snap),
        tear: 0.4, blink, breath: 0.5 + 0.4 * Math.sin(t * 13) + 0.5 * gulp,
        reflect: [{ x: 0.42, y: -0.34, col: '#ff4a3a', a: 0.25 + 0.6 * st.r }, { x: 0.78, y: -0.2, col: '#5a8aff', a: 0.25 + 0.6 * st.b }] });
    const key = cvMixH('#a8b8e8', st.r > st.b ? '#ff8a80' : '#8aa8ff', 0.55 * Math.max(st.r, st.b));
    const Lt = { x: 0.62, key, amb: '#0c0e1c', rim: st.r > st.b ? '#ff5040' : '#5a80ff', rimK: 0.7 + 0.8 * Math.max(st.r, st.b), k: 0.82 };
    hvFace(ctx, x, y, s, CV_S01W, ex, Lt, t);
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lg(ctx, x - 200, 0, x + 420, 0, [[0, 'rgba(0,0,0,0)'], [1, st.r > st.b ? col('#ff3020', 0.5 * st.r) : col('#3060ff', 0.5 * st.b)]]); ctx.fillRect(0, 0, W, H); ctx.restore();
    cvRain(ctx, t, 70, st.r > st.b ? '#ffb0a8' : '#b8c8ff', 0.22, 5, 70, 0.22, 2200, 1.4);
    soft(ctx, 's01rain', 3, c => cvRain(c, t, 14, '#e8ecff', 0.5, 9, 160, 0.22, 2600, 3), 0.8);
}, { post: { grade: 'rgba(20,30,90,0.3)', vig: 1.0 }, name: 'S01 masked ECU, strobes (V2)' });

// ---------------------------------------------------------------- 4 · the ambulance (2.5 – 3.182), rebuilt
// A low camera on the empty night avenue. The ambulance swings out of the far lane and comes at the lens in three-
// quarter view: the light bar strobing red and blue on the 16ths, the headlights flaring as they turn toward us, the
// whole vehicle mirrored in the wet asphalt. The body leans a little into the swerve and rides the road. Same street,
// moon and rain as V1; the shot is cut by the flatline stop at 3.182.
function cvAmbPath(lt) {
    const A_ = [-2.3, 12.6], B_ = [-2.08, 10.4], C_ = [0.15, 6.7], q = (s, i) => (1 - s) * (1 - s) * A_[i] + 2 * (1 - s) * s * B_[i] + s * s * C_[i];
    const dq = (s, i) => 2 * (1 - s) * (B_[i] - A_[i]) + 2 * s * (C_[i] - B_[i]);
    let dist = 0; for (let i = 0; i < 24; i++) { const s0 = lt * i / 24, s1 = lt * (i + 1) / 24; dist += Math.hypot(q(s1, 0) - q(s0, 0), q(s1, 1) - q(s0, 1)); }
    return { X: q(lt, 0), Z: q(lt, 1), yaw: Math.atan2(dq(lt, 0), -dq(lt, 1)), dist };
}
cvReshot(2.5, 3.182, (ctx, lt, t) => {
    const M = CV_MOOD.night, st = cvStrobe(t), pa = cvAmbPath(lt), pb = cvAmbPath(Math.min(1, lt + 0.02));
    const turn = (pb.yaw - pa.yaw) / 0.02;   // the swerve's rate: the body leans out of it
    const C = cvCam({ X: lerp(-0.85, 0.55, easeInOut(lt, 2)), Y: 0.85 + 0.012 * Math.sin(t * 31), hy: 1010, f: 1080 });
    const o = { mood: 'night', light: 0, wind: 1.6, shutters: 1, extra: [], zNear: 2, zebra: 7.6, sky: (c) => cvMoon(c, 650 - lt * 70, 255, 58, t) };
    let lamps = [];
    o.extra.push({ z: pa.Z, f: () => { lamps = cvAmb2(ctx, C, { X: pa.X, Z: pa.Z, yaw: pa.yaw, t, dist: pa.dist, st, roll: clamp(turn * 0.05, -0.04, 0.04), heave: 0.012 * Math.sin(t * 27) + 0.006 * Math.sin(t * 61), pitch: 0.002 * Math.sin(t * 19), wet: 0.34, blur: 0.25 }); } });
    cvStreet(ctx, t, C, o);
    // the light bar on the facades and the street
    for (const L_ of lamps) glow(ctx, L_.x, L_.y, 640, L_.c, 0.12 * L_.k);
    cvStrobeWash(ctx, st, cvP(C, pa.X, 2, pa.Z)[0], 860, 1300, 0.4);
    cvRain(ctx, t, 60, '#c8d4ff', 0.18, 11, 60, 0.15, 2100, 1.3);
}, { post: { grade: 'rgba(20,30,100,0.26)', vig: 1.0 }, name: 'S04 ambulance night (V2)' });

// ---------------------------------------------------------------- 7 · the café (6.818 – 7.727): two friends, the clink
// Two friends at the counter, turned to each other. He is mid-story (talking, his free hand loose), she listens and
// grins; she lifts her cup first (6.93, a small dip before it rises), he follows a beat later (7.0) and their cups meet
// on the kick at 7.273 -- each hand wrapped round its own cup, the fingers curled across the sleeve. The cups knock back
// and settle; she laughs (head back, shoulders bouncing on the beat), he grins at her. Nothing moves in unison: their
// timing, glances and laughs are offset.
const CV_FR_A2 = Object.assign({}, CV_FR_A, { v2: true }), CV_FR_B2 = Object.assign({}, CV_FR_B, { v2: true, hairSX: 1.13, hairSY: 1.0, hairDY: 22 });
cvReshot(6.818, 7.727, (ctx, lt, t) => {
    const C = cvCam({ X: 0.1 - lt * 0.15, Y: 1.45, hy: 760, f: 1000 }), LtC = { x: -0.45, key: '#ffe2bc', amb: '#4a3428', rim: '#ffd8a0', rimK: 0.75, k: 1 };
    soft(ctx, 's7bg', 7, c => { cvCafe(c, t, C, {});
        cvStand(c, C, CV_CAFE_P[4], 0.4, 5.2, hbPose({ turn: 0.4, dir: -1, ex: Object.assign({}, CVX.smile, { lookX: 0.3, lookY: -0.2 }) }), LtC, t, 0.25);
        cvStand(c, C, CV_CAFE_P[3], -0.6, 5.6, hbPose({ turn: 0.3, dir: 1, ex: CVX.smile }), LtC, t, 0.25);
        cvHighTable(c, C, 1.9, 4.1, t, 2);
        cvStand(c, C, CV_CAFE_P[2], 1.45, 4.15, hbPose({ turn: 0.45, dir: 1, ex: hx('laughing'), aN: { to: [250, -620], curl: 0.75 } }), LtC, t, 0.3);
        cvStand(c, C, CV_CAFE_P[1], 2.35, 4.2, hbPose({ turn: 0.45, dir: -1, ex: CVX.beam, aN: { to: [230, -640], curl: 0.75 } }), LtC, t, 0.3);
        cvStand(c, C, CV_CAFE_P[0], -1.7, 4.4, hbPose({ turn: 0.5, dir: 1, ex: CVX.smile, aN: { to: [200, -600], curl: 0.7 } }), LtC, t, 0.3); });
    glow(ctx, 160, 420, 700, '#fff0d0', 0.25);
    const push = easeInOut(clamp(lt / 0.909), 2), zm = 1.12 + 0.035 * push; ctx.save(); ctx.translate(540, 880); ctx.scale(zm, zm); ctx.translate(-540, -880);
    // ---- timing: she lifts first, he follows; the clink on the kick; the knock and the laugh
    const clinkT = 7.273, dipA = Math.sin(clamp((t - 6.9) / 0.1) * Math.PI) * (t < 7.0 ? 1 : 0), upA = easeInOut(clamp((t - 6.95) / (7.235 - 6.95)), 2.2), upB = easeInOut(clamp((t - 7.0) / (clinkT - 7.0)), 1.8);
    const knock = t >= clinkT ? Math.exp(-(t - clinkT) / 0.07) * Math.sin((t - clinkT) / 0.07 * 1.6) : 0, after = t >= clinkT ? 1 - Math.exp(-(t - clinkT) / 0.12) : 0;
    const laughA = smooth(span(t, clinkT + 0.03, clinkT + 0.2)), bobA = Math.abs(Math.sin((t - clinkT - 0.03) / (BM.beat * 0.5) * Math.PI)) * laughA * (1 - 0.4 * smooth(span(t, 7.55, 7.727)));
    const grinB = smooth(span(t, clinkT + 0.08, clinkT + 0.3)), nodB = Math.sin(clamp((t - clinkT - 0.1) / 0.32) * Math.PI) * grinB;
    const talkB = t < 7.02 ? Math.abs(Math.sin((t - 6.818) * 17)) * (1 - smooth(span(t, 6.97, 7.02))) : 0;
    const xa = 276, ya = 812 + 5 * bobA, sa = 0.86, xb = 812, yb = 826 + 3 * nodB, sb = 0.9;
    // ---- the cups: held at the chest, then each raised across the body by the near arm to meet between them (hers
    // arrives first and waits a moment for his)
    const cupS = 1.45, settle = Math.exp(-Math.max(0, t - 7.235) / 0.06) * (t > 7.235 ? 1 : 0);
    const ca = [lerp(318, 484, upA) - 10 * knock - 3 * settle, lerp(1262, 1006, upA) + 12 * dipA - 5 * settle + 4 * bobA + 6 * after];
    const cb = [lerp(772, 594, upB) + 12 * knock, lerp(1282, 1014, upB) + 3 * nodB + 4 * after];
    const rotA = lerp(0.14, -0.05, upA) - 0.1 * knock, rotB = lerp(-0.16, 0.07, upB) + 0.12 * knock;
    // the elbows stay low by the waist; the forearm crosses the chest
    const elA = [lerp(120, 206, upA), lerp(1590, 1470, upA) + 8 * bobA], elB = [lerp(990, 924, upB), lerp(1610, 1490, upB)];
    // ---- faces: offset glances (at each other, to the cups as they rise, back to each other), the laugh
    const glA = smooth(span(t, 7.02, 7.12)) * (1 - smooth(span(t, 7.24, 7.32))), glB = smooth(span(t, 7.1, 7.18)) * (1 - smooth(span(t, 7.27, 7.36)));
    const exA = Object.assign({}, CVX.smile, { smile: lerp(0.9, 1, laughA), cheek: lerp(0.66, 0.92, laughA), squint: lerp(0.3, 0.55, laughA), shut: lerp(0.55, 0.2, laughA), jaw: 0.05 + 0.15 * laughA + 0.06 * bobA, flush: 0.1 + 0.08 * laughA,
        browUp: 0.2 + 0.15 * laughA, yaw: 0.3 - 0.05 * laughA, bodyYaw: 0.28, lookX: lerp(0.62, 0.35, glA), lookY: lerp(0.05, 0.5, glA), pitch: -0.07 * laughA - 0.03 * bobA + 0.03 * glA, roll: 0.05 * laughA + 0.02 * Math.sin(t * 3),
        closed: 0.6 * laughA * (0.6 + 0.4 * bobA), blink: t < 6.95 ? hxBlink(t, 74) : 0, breath: 0.3 + 0.4 * bobA, shoulders: 0.25 * bobA + 0.1 * upA, hairLag: 0.3 * bobA });
    const exB = Object.assign({}, CVX.beam, { smile: lerp(0.7, 1, grinB), cheek: lerp(0.55, 0.85, grinB), squint: lerp(0.25, 0.45, grinB), shut: t < 7.02 ? 0.1 : lerp(0.45, 0.12, grinB), jaw: 0.16 * talkB + 0.12 * grinB + 0.03 * nodB, talk: talkB,
        browUp: 0.3 + 0.25 * talkB * Math.sin(t * 9) ** 2 + 0.15 * grinB, yaw: -0.28 + 0.04 * nodB, bodyYaw: -0.25, lookX: lerp(-0.6, -0.4, glB), lookY: lerp(0.02, 0.5, glB), pitch: 0.06 * nodB + 0.02 * glB, roll: -0.04 * grinB,
        blink: t < 7.0 ? hxBlink(t, 75) : 0, breath: 0.3 + 0.2 * nodB, shoulders: 0.12 * upB });
    // ---- the cup arms end where cv2CupHold puts the wrist; the hand and cup are drawn under the cuff
    const gA = cv2CupHold(null, ca[0], ca[1], cupS, rotA, -1, CV_FR_A2, LtC, { elbow: elA, geom: true }), gB = cv2CupHold(null, cb[0], cb[1], cupS, rotB, 1, CV_FR_B2, LtC, { elbow: elB, geom: true });
    const holdA = c => { c.save(); c.setTransform(CV2_BASE); cv2CupHold(c, ca[0], ca[1], cupS, rotA, -1, CV_FR_A2, LtC, { elbow: elA, squeeze: 0.3 * upA }); c.restore(); };
    const holdB = c => { c.save(); c.setTransform(CV2_BASE); cv2CupHold(c, cb[0], cb[1], cupS, rotB, 1, CV_FR_B2, LtC, { elbow: elB, squeeze: 0.3 * upB }); c.restore(); };
    hvFace(ctx, xa, ya, sa, CV_FR_A2, exA, LtC, t, { arms: { L: { w: gA.wrist, elbow: elA, handFn: holdA, shadow: true, shadowK: 1.7, gshade: null, topLit: true }, R: { behind: true, swing: 0.05 } } });
    hvFace(ctx, xb, yb, sb, CV_FR_B2, exB, LtC, t, { arms: { L: { behind: true, swing: -0.06 }, R: { w: gB.wrist, elbow: elB, handFn: holdB, shadow: true, shadowK: 1.7, gshade: null, topLit: true } } });
    // the cups and hands again over everything but the cuffs (they are nearer the lens than the arms and the bodies)
    cv2CupHold(ctx, ca[0], ca[1], cupS, rotA, -1, CV_FR_A2, LtC, { elbow: elA, squeeze: 0.3 * upA, over: true });
    cv2CupHold(ctx, cb[0], cb[1], cupS, rotB, 1, CV_FR_B2, LtC, { elbow: elB, squeeze: 0.3 * upB, over: true });
    if (t >= clinkT && t < clinkT + 0.3) { const d = t - clinkT, r = rngFrom(17), mx = (ca[0] + cb[0]) / 2, my = Math.min(ca[1], cb[1]) - 110;
        glow(ctx, mx, my, 120, '#fff6e0', 0.5 * (1 - d / 0.3)); for (let k = 0; k < 8; k++) { const a = -Math.PI * (0.15 + 0.7 * r()), v = 220 + r() * 200; ctx.fillStyle = `rgba(150,100,60,${0.7 * (1 - d / 0.3)})`; ellipse(ctx, mx + Math.cos(a) * v * d, my + Math.sin(a) * v * d + 700 * d * d, 4, 4); ctx.fill(); } }
    ctx.restore();
    ttMotes(ctx, t, 0, 300, W, 900, 40, '#ffe8c0', 0.3, 7);
}, { post: { grade: 'rgba(120,80,40,0.16)', vig: 0.85 }, name: 'S07 cafe V2: two friends, the clink' });

// ---------------------------------------------------------------- 8a · the kitchen, wide (7.727 – 9.091)
// Maya at the stove, humming, shaking the pan on the beats; the flip on the kick (8.182), the pancake turning over in
// the air as Lily runs in from the right (bunny in the crook of her arm, the bunches bouncing on every step); the catch
// on the clap (8.636) is the hug: Lily presses into her mother's side, an arm round her, her eyes closing. Maya startles
// (the shoulders lift), looks down at her (8.7) and her face opens into a smile; her free hand starts up from her side.
cvReshot(7.727, 9.091, (ctx, lt, t) => {
    const hugT = CV_FLIP.land, hug = easeOut(clamp((t - hugT + 0.03) / 0.12), 2), startle = Math.exp(-Math.max(0, t - hugT) / 0.12) * (t >= hugT - 0.02 ? 1 : 0), look = smooth(span(t, 8.7, 8.92)), drift = lt / 1.364, push = 1 + 0.045 * easeInOut(drift, 2);
    soft(ctx, 's8abg', 5, c => { const C = cvCam({ X: -0.4 + drift * 0.06, Y: 1.5, hy: 820, f: 1100 }); cvKitchen(c, t, C, { tv: 0, sun: 1, steam: 1 }); });
    glow(ctx, 780, 520, 760, '#fff0d0', 0.24);
    ctx.save(); ctx.translate(560, 900); ctx.scale(push, push); ctx.translate(-560, -900);
    const Lt = LT_KIT2;
    // ---- the flip: anticipation dip, the toss on the kick, the flight (one half turn), the catch on the clap
    const u = clamp((t - CV_FLIP.up) / (CV_FLIP.land - CV_FLIP.up)), flying = t >= CV_FLIP.up && t < CV_FLIP.land;
    const dip = smooth(span(t, 8.02, 8.16)) * (1 - smooth(span(t, 8.16, 8.2))), toss = Math.exp(-Math.max(0, t - CV_FLIP.up) / 0.07) * (t >= CV_FLIP.up - 0.04 ? smooth(span(t, CV_FLIP.up - 0.04, CV_FLIP.up)) : 0), catchK = t >= hugT ? Math.exp(-(t - hugT) / 0.09) : 0;
    const jig = t < 8.0 ? Math.sin((t - 7.727) / BM.beat * Math.PI * 2) * 12 : 0;
    const hx = 300 + jig, hy = 1500 + 26 * dip - 70 * toss + 24 * catchK + 8 * startle, ang = 0.34 - 0.08 * dip + 0.2 * toss - 0.05 * catchK;
    // ---- Maya: eyes on the pan, humming (a small nod on the beats); she follows the pancake up and down; startles; looks to Lily and beams
    let xm = 470, ym = 600; const sm = 0.86, fy = u < 1 && flying ? 4 * CV_FLIP.H * u * (1 - u) : 0;
    const nod = Math.sin((t - 7.727) / BM.beat * Math.PI * 2) * 0.03 * (1 - look), follow = flying ? clamp(fy / CV_FLIP.H) : 0;
    const exM = Object.assign({}, CVX.busy, { smile: lerp(0.5, 1, look) + 0.2 * follow * (1 - look), cheek: lerp(0.35, 0.88, look), squint: 0.46 * look, shut: lerp(0.8 - 0.4 * follow, 0.38, look), jaw: lerp(0.04 + 0.1 * follow, 0.09, look),
        browUp: 0.15 + 0.25 * follow + 0.6 * startle, wide: 0.45 * startle, yaw: lerp(-0.1, 0.2, look), lookX: lerp(0.05, 0.75, look), lookY: lerp(0.62 - 0.85 * follow, 0.7, look),
        pitch: 0.06 + nod - 0.06 * follow + 0.06 * look, roll: lerp(0, 0.1, look), lean: 0.7 * look, bodyYaw: lerp(0.02, 0.14, look), shoulders: 0.6 * startle, blink: t < 8.0 ? hxBlink(t, 81) : 0, breath: 0.3 + 0.2 * Math.sin(t * 2.6), hairLag: 0.5 * startle * Math.sin((t - hugT) * 18) });
    xm -= cvLeanX(sm, exM.roll, exM.lean) - cvLeanX(sm, 0, 0); ym += 16 * exM.lean;   // the bend pivots at her hips
    const BM_ = cv2Body(xm, ym, sm, CV_MAYA_K, exM, { Lt });
    const outM = {};
    hvFace(ctx, xm, ym, sm, CV_MAYA_K, exM, Lt, t, { arms: { L: { w: [hx, hy], noHand: true }, R: false }, out: outM });
    // ---- Lily: runs in from the right (two steps a beat: the head bobs, the bunches swing), into the hug
    const ru = clamp((t - 7.85) / (hugT - 7.85)), xl = lerp(1330, 858, 1 - Math.pow(1 - ru, 1.8)), bob = (1 - hug) * Math.abs(Math.sin((t - 7.85) / (BM.beat / 2) * Math.PI)) * 24;
    const yl = 1175 - bob + 14 * hug, sl = 0.76;
    // her free (left) hand: still at her side, then (once she has looked down at Lily) on its way up, behind Lily
    const g = { mx: xm, my: ym, ms: sm, lx: xl, ly: yl, ls: sl, exM, Lt, t, reach: cvHugReach(t), stroke: 0, press: 0, grip: 0 };
    const A = cvHugArm(g, BM_); cvHugArmDraw(ctx, g, A, BM_);
    if (t > 7.85) {
        const closing = smooth(span(t, hugT + 0.02, hugT + 0.2));
        const exL = t < hugT - 0.03 ? Object.assign({}, CVX.kidJoy, { jaw: 0.08, shut: 0.6, yaw: -0.2, lookX: -0.6, lookY: -0.3, roll: -0.05, bodyYaw: -0.15, hairSwing: 0.6 * Math.sin((t - 7.85) * 14), blink: 0 })
            : Object.assign({}, CVX.kidHug, { closed: closing, squint: 0.4 * (1 - closing), open: 0.1 * (1 - closing), yaw: lerp(-0.22, -0.1, closing), roll: -0.18 * hug, squish: 0.6 * closing, squishSide: -1, bodyYaw: -0.3, cheek: 0.8, smile: 0.85,
                hairSwing: 0.35 * Math.exp(-(t - hugT) * 6) * Math.sin((t - hugT) * 20), blink: 0 });
        const BL = cv2Body(xl, yl, sl, CV.lily, exL, { Lt }), ks = sl / 0.8, ph = (t - 7.85) / (BM.beat) * Math.PI;
        // her near arm swings as she runs, then goes round her mother (the hand on her mother's side)
        const runW = [BL.L[0] - 60 * ks + 90 * ks * Math.sin(ph), BL.L[1] + 330 * ks - 40 * ks * Math.abs(Math.cos(ph))], runE = [BL.L[0] - 30 * ks + 40 * ks * Math.sin(ph), BL.L[1] + 170 * ks];
        const hugW = BM_.front(90, 905), hugE = [BL.L[0] - 150 * ks, BL.L[1] + 150 * ks];
        const wL = [lerp(runW[0], hugW[0], hug), lerp(runW[1], hugW[1], hug)], eL = [lerp(runE[0], hugE[0], hug), lerp(runE[1], hugE[1], hug)];
        const bx = xl - 110 * sl, by = yl + 390 * sl, out = {};
        hvFace(ctx, xl, yl, sl, CV.lily, exL, Lt, t, { arms: { L: { w: wL, elbow: eL, noHand: true }, R: { w: [bx - 70 * sl, by + 118 * sl], elbow: [BL.R[0] + 14 * ks, BL.R[1] + 215 * ks], noHand: true } }, out });
        if (out.L) { ctx.save(); ctx.setTransform(out.L.M); const a = out.L.handArgs.slice(); if (hug > 0.5) a[4] = -1.3; a[8] = Object.assign({}, a[8], { pose: hug > 0.5 ? 'relaxed' : 'relaxed', roll: hug > 0.5 ? -0.1 : 1.0 }); cvHand2(...a); ctx.restore(); }
        cvBunny(ctx, bx, by, 1.02 * sl, -0.38 + 0.12 * (1 - hug) * Math.sin(ph * 2), t, { squeeze: 0.45 * hug, lx: Lt.x, swing: (1 - hug) * 0.25 * Math.sin(ph * 2) });
        if (out.R) { ctx.save(); ctx.setTransform(out.R.M); const a = out.R.handArgs.slice(); a[4] = 1.05; a[8] = Object.assign({}, a[8], { pose: 'hold', roll: 0.25 }); cvHand2(...a); ctx.restore(); }
    }
    // ---- the cooker, the pan and the pancake, her pan hand
    cvHob(ctx, 1770, t, 560);
    ttSmoke(ctx, t, 560, 1560, '#ffffff', 0.16, 9, 6, 260, 0.6);
    const [px, py] = cvPan(ctx, hx, hy, ang, 1, t);
    if (!flying) { const done = t >= CV_FLIP.land, sq = done ? Math.exp(-(t - hugT) / 0.08) : 0; cvPancake(ctx, px + (done ? 0 : jig * 0.6), py - 4 - 10 * sq, 1, done ? Math.PI : 0, t, { squash: sq, tilt: ang * 0.12 }); }
    if (outM.L) { ctx.save(); ctx.setTransform(outM.L.M); const a = outM.L.handArgs.slice(); a[8] = Object.assign({}, a[8], { pose: 'fist', roll: 0.55 }); cvHand2(...a); ctx.restore(); }
    if (flying) cvPancake(ctx, lerp(px, px + 10, u), py - 4 - fy, 1, Math.PI * easeInOut(u, 1.6), t, { tilt: 0.25 * Math.sin(u * Math.PI) });
    if (t >= hugT && t < hugT + 0.35) { const d = t - hugT, r = rngFrom(31); for (let k = 0; k < 9; k++) { const a = -Math.PI * (0.1 + 0.8 * r()), v = 260 + r() * 260; ctx.fillStyle = `rgba(255,240,210,${0.6 * (1 - d / 0.35)})`; ellipse(ctx, px + Math.cos(a) * v * d, py - 10 + Math.sin(a) * v * d + 900 * d * d, 4, 4); ctx.fill(); } }
    ctx.restore();
    ttMotes(ctx, t, 0, 200, W, 900, 30, '#ffe8c0', 0.3, 8);
}, { post: { grade: 'rgba(120,80,40,0.14)', vig: 0.85 }, name: 'S08a kitchen: pancake flip and the hug' });

// ---------------------------------------------------------------- 8b · the hug, close (9.091 – 10.909)
// A two-shot, close: Maya bent toward Lily, smiling down at her; Lily's cheek on her mother's side, eyes closed, the
// bunny squeezed between them. Maya's hand (already on its way from the wide shot) comes over and settles on Lily's
// hair (9.33), then strokes it twice on the half-notes; Lily nestles into each stroke. On the clap-roll stop (10.455)
// the TV comes on off to the right: blue light over them; Lily's eyes open and she lifts her head toward it, the smile
// gone; a beat later Maya looks up too, and her hand stays on Lily's head, holding her.
cvReshot(9.091, 10.909, (ctx, lt, t) => {
    const tv = smooth(span(t, 10.36, 10.5)), fl = tv * (0.75 + 0.25 * Math.sin(t * 37) * Math.sin(t * 11)), push = easeInOut(clamp(lt / 1.818), 2);
    const turnL = smooth(span(t, 10.47, 10.76)), turnM = smooth(span(t, 10.56, 10.86)), wake = smooth(span(t, 10.4, 10.5));
    soft(ctx, 's8bbg2', 9, c => { const C = cvCam({ X: 0.2, Y: 1.25, hy: 860, f: 860 }); cvKitchen(c, t, C, { tv: tv, sun: 1, steam: 1 }); });
    glow(ctx, 760, 380, 760, '#fff0d0', 0.22 * (1 - tv));
    const zm = 1.2 + 0.05 * push; ctx.save(); ctx.translate(620, 400); ctx.scale(zm, zm); ctx.translate(-620, -400);
    const Lt = { x: lerp(-0.35, 0.65, tv * 0.8), key: cvMixH('#ffe6c4', '#b8d0ff', tv * 0.65), amb: '#4a3a30', rim: cvMixH('#ffe0b0', '#7aa8ff', tv), rimK: 1.0 + 0.5 * fl, k: 1 };
    // the hand: arrives (9.091 -> 9.33), then two slow strokes on the half notes, then rests and holds on
    const reach = cvHugReach(t);
    const st0 = 9.36, stP = BM.beat * 2, sph = clamp((t - st0) / stP), cyc = t > st0 ? (t - st0) / stP : 0;
    const strokeAmt = (1 - turnL) * clamp((t - st0) * 4), stroke = (0.5 - 0.5 * Math.cos(cyc * TAU)) * strokeAmt;
    const sVel = Math.sin(cyc * TAU) * strokeAmt;                                   // the stroke's speed: drives the hair and her nestle
    const land = Math.exp(-Math.max(0, t - 9.33) / 0.1) * (t > 9.3 ? 1 : 0);        // the little press as it lands
    const press = 0.4 + 0.6 * land + 0.25 * stroke;
    // Maya: bent toward her, a warm smile (it opens as the hand lands), a slow tender blink; later looks up at the TV
    const blinkM = (t > 9.78 && t < 10.02) ? Math.sin((t - 9.78) / 0.24 * Math.PI) : 0;
    const exM = Object.assign({}, CVX.beam, { smile: lerp(lerp(0.85, 1, smooth(span(t, 9.25, 9.6))), 0.12, turnM), cheek: lerp(0.88, 0.15, turnM), squint: lerp(0.46, 0.05, turnM), shut: lerp(0.38, 1, turnM), jaw: lerp(0.09, 0.02, turnM),
        browUp: lerp(0.2, 0.45, turnM), browIn: 0.35 * turnM, lookX: lerp(0.5, 0.85, turnM), lookY: lerp(0.82, -0.05, turnM), yaw: lerp(0.24, 0.36, turnM), pitch: lerp(0.13, 0.02, turnM),
        roll: lerp(0.15 + 0.03 * stroke, 0.05, turnM), lean: lerp(1, 0.25, turnM) + 0.08 * stroke, bodyYaw: 0.2, blink: blinkM, breath: 0.35 + 0.2 * Math.sin(t * 2.2) });
    const mx = 380 - (cvLeanX(0.86, exM.roll, exM.lean) - cvLeanX(0.86, 0.1, 0)), my = 380 + 22 * exM.lean, ms = 0.86;
    // Lily: eyes closed, cheek pressed; she nestles into each stroke; then wakes to the TV and lifts her head toward it
    const lx = 770, ly = 1090 - 14 * turnL, ls = 0.8;
    const exL = Object.assign({}, CVX.kidHug, { closed: 1 - wake, squint: 0, open: lerp(0, 1.05, wake), squish: 0.7 * (1 - turnL) + 0.06 * stroke, squishSide: -1, yaw: lerp(-0.1, 0.28, turnL), roll: lerp(-0.2 - 0.03 * sVel, -0.04, turnL),
        bodyYaw: -0.3, cheek: lerp(0.78 + 0.08 * stroke, 0, turnL), smile: lerp(0.82 + 0.1 * stroke, 0.05, turnL), browUp: lerp(0.15, 0.5, turnL), browIn: 0.3 * turnL, lookX: 0.75 * turnL, lookY: -0.05,
        hairSwing: 0.06 * sVel + cvFollow(tt => (tt > 10.47 ? smooth(clamp((tt - 10.47) / 0.29)) : 0) * 0.5, t, 3.2, 0.32, 0.8, 16) * 0.35, hairBounce: 4 * land, breath: 0.4 + 0.25 * Math.sin(t * 2.6), blink: 0 });
    cvHugRig(ctx, { mx, my, ms, lx, ly, ls, exM, exL, Lt, t, reach, stroke, press, grip: turnL, squeeze: stroke, bunnySwing: 0.05 * sVel });
    ctx.restore();
    if (tv > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, W, 0, 260, 0, [[0, col('#6a9aff', 0.42 * fl)], [1, col('#6a9aff', 0)]]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { grade: 'rgba(120,80,40,0.12)', vig: 0.9 }, name: 'S08b the hug: the hand on her hair' });
