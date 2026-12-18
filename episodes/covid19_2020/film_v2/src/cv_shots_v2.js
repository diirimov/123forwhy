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
    if (!A.front) cvHugArmDraw(ctx, g, A, BM_);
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
    if (A.front) cvHugArmDraw(ctx, g, A, BM_);
    return { BM: BM_, arm: A };
}
// Maya's left arm, as a path in screen space keyed on the reach (0 hanging at her side .. 1 on Lily's head). Lily is
// pressed to that side: the hand slides up between them (hidden by Lily), rises clear above her head, the wrist turning
// over, and comes down onto it. Her sleeves are pushed up (she was cooking): the upper arm hangs from the shoulder, the
// elbow bends at the top-left of Lily's head, the bare forearm lies over the top of it, and the hand drapes over the
// crown, the fingers following the curve of her head down the far side, in her hair. The stroke carries it back and forth.
function cvCR(P, T, u) {   // Catmull-Rom through points P at parameters T (monotone), evaluated at u
    let i = 0; while (i < T.length - 2 && u > T[i + 1]) i++;
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)], k = clamp((u - T[i]) / (T[i + 1] - T[i]));
    const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (-a + 3 * b - 3 * c + d) * k * k * k);
    return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])];
}
function cvHugArm(g, BM_) {
    const sk = BM_.R, ms = g.ms, ls = g.ls, hc = [g.lx + 14 * ls, g.ly - 70 * ls], R0 = 232 * ls;   // Lily's skull (screen)
    const u = clamp(g.reach), st = g.stroke || 0, pr = g.press || 0;
    const phi = lerp(-1.78, -1.46, st);                   // the wrist on top of her head; the stroke carries the hand over the crown
    const dir = a => [Math.cos(a), Math.sin(a)];
    const on = [hc[0] + dir(phi)[0] * (R0 + 10 * ls), hc[1] + dir(phi)[1] * (R0 + 10 * ls) + 6 * ms * pr];
    const T = [0, 0.4, 0.74, 1];
    const WP = [[sk[0] + 30 * ms, sk[1] + 860 * ms], [sk[0] + 60 * ms, sk[1] + 470 * ms], [hc[0] - 0.08 * R0, hc[1] - R0 - 120 * ls], on];
    // the elbow once the hand is on her head: the upper arm hangs from the shoulder (a little forward), the elbow at the
    // top-left of her head, so the arm never folds tighter than a right angle whatever the shoulder does
    const thU = lerp(1.42, 1.3, st), elOn = [sk[0] + Math.cos(thU) * 272 * ms, sk[1] + Math.sin(thU) * 272 * ms];
    const EP = [[sk[0] - 6 * ms, sk[1] + 450 * ms], [sk[0] + 30 * ms, sk[1] + 400 * ms], [sk[0] + 56 * ms, sk[1] + 190 * ms], elOn];
    const wr = cvCR(WP, T, u), el = cvCR(EP, T, u);
    // the hand: hanging (fingers down, thumb edge to us) -> rising behind her (fingers up) -> over her head (fingers
    // forward and down) -> lying on it, the fingers following the curve of her head
    const fingersOn = phi + Math.PI / 2 + 0.3 + 0.1 * st;
    const RT = [Math.PI - 0.15, 0.25, Math.PI / 2 + 0.35, fingersOn + Math.PI / 2], RL = [1.2, 1.0, -0.6, -1.15 + 0.12 * st];
    const seg = u < T[1] ? 0 : u < T[2] ? 1 : 2, k = smooth(clamp((u - T[seg]) / (T[seg + 1] - T[seg])));
    const rot = lerp(RT[seg], RT[seg + 1], k), roll = lerp(RL[seg], RL[seg + 1], k);
    const pose = u < 0.8 ? 'relaxed' : 'drape';
    const hand = g.grip > 0 ? { poseA: pose, poseB: 'cup', k: g.grip * 0.35, roll } : { pose, roll };
    return { sk, hc, R0, wr, el, rot, hand, phi, u, front: u > 0.72 };
}
function cvHugArmDraw(ctx, g, A, BM_) {
    const M = CV_MAYA_K, L = CV.lily, ms = g.ms, hc = A.hc, R0 = A.R0;
    // the hand's and the forearm's soft shadows on her hair as they settle
    if (A.front && A.u > 0.8) { const k = smooth((A.u - 0.8) / 0.2), c = [hc[0] + Math.cos(A.phi + 0.45) * (R0 - 30 * ms), hc[1] + Math.sin(A.phi + 0.45) * (R0 - 30 * ms)];
        ctx.save(); ctx.beginPath(); ctx.arc(hc[0], hc[1], R0 + 8 * ms, 0, TAU); ctx.clip(); ctx.filter = `blur(${14 * ms}px)`; ctx.fillStyle = `rgba(30,12,4,${0.34 * k})`;
        ctx.beginPath(); ctx.ellipse(c[0], c[1] + 16 * ms, 95 * ms, 44 * ms, A.phi + Math.PI / 2 + 0.3, 0, TAU); ctx.fill();
        ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(30,12,4,${0.26 * k})`; ctx.lineWidth = 56 * ms; ctx.beginPath(); ctx.moveTo(A.el[0], A.el[1] + 34 * ms); ctx.lineTo(A.wr[0], A.wr[1] + 34 * ms); ctx.stroke(); ctx.restore(); }
    const R = cvArm2(ctx, A.sk[0], A.sk[1], A.wr[0], A.wr[1], ms, 1, M, g.Lt, { sleeve: 'knit', col: M.knit, gshade: BM_.gshade, elbow: A.el, handRot: A.rot, hand: A.hand, ease: 6 });
    window.__dbgArm = { sk: A.sk, el: A.el, wr: A.wr, Lp: R.Lp.map(p => p.map(Math.round)), Rp: R.Rp.map(p => p.map(Math.round)) };
    cv2Caps(ctx, g.mx, g.my, ms, M, g.exM, g.Lt, g.t, {}, [1]);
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
    const xm = 470, ym = 600, sm = 0.86, fy = u < 1 && flying ? 4 * CV_FLIP.H * u * (1 - u) : 0;
    const nod = Math.sin((t - 7.727) / BM.beat * Math.PI * 2) * 0.03 * (1 - look), follow = flying ? clamp(fy / CV_FLIP.H) : 0;
    const exM = Object.assign({}, CVX.busy, { smile: lerp(0.5, 1, look) + 0.2 * follow * (1 - look), cheek: lerp(0.35, 0.88, look), squint: 0.46 * look, shut: lerp(0.8 - 0.4 * follow, 0.38, look), jaw: lerp(0.04 + 0.1 * follow, 0.09, look),
        browUp: 0.15 + 0.25 * follow + 0.6 * startle, wide: 0.45 * startle, yaw: lerp(-0.1, 0.2, look), lookX: lerp(0.05, 0.75, look), lookY: lerp(0.62 - 0.85 * follow, 0.7, look),
        pitch: 0.06 + nod - 0.06 * follow + 0.06 * look, roll: lerp(0, 0.06, look), bodyYaw: lerp(0.02, 0.14, look), shoulders: 0.6 * startle, blink: t < 8.0 ? hxBlink(t, 81) : 0, breath: 0.3 + 0.2 * Math.sin(t * 2.6), hairLag: 0.5 * startle * Math.sin((t - hugT) * 18) });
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
    const mx = 380, my = 380, ms = 0.86;
    const exM = Object.assign({}, CVX.beam, { smile: lerp(lerp(0.85, 1, smooth(span(t, 9.25, 9.6))), 0.12, turnM), cheek: lerp(0.88, 0.15, turnM), squint: lerp(0.46, 0.05, turnM), shut: lerp(0.38, 1, turnM), jaw: lerp(0.09, 0.02, turnM),
        browUp: lerp(0.2, 0.45, turnM), browIn: 0.35 * turnM, lookX: lerp(0.5, 0.85, turnM), lookY: lerp(0.82, -0.05, turnM), yaw: lerp(0.24, 0.36, turnM), pitch: lerp(0.13, 0.02, turnM),
        roll: lerp(0.1 + 0.03 * stroke, 0.04, turnM), bodyYaw: 0.2, blink: blinkM, breath: 0.35 + 0.2 * Math.sin(t * 2.2) });
    // Lily: eyes closed, cheek pressed; she nestles into each stroke; then wakes to the TV and lifts her head toward it
    const lx = 770, ly = 1090 - 14 * turnL, ls = 0.8;
    const exL = Object.assign({}, CVX.kidHug, { closed: 1 - wake, squint: 0, open: lerp(0, 1.05, wake), squish: 0.7 * (1 - turnL) + 0.06 * stroke, squishSide: -1, yaw: lerp(-0.1, 0.28, turnL), roll: lerp(-0.2 - 0.03 * sVel, -0.04, turnL),
        bodyYaw: -0.3, cheek: lerp(0.78 + 0.08 * stroke, 0, turnL), smile: lerp(0.82 + 0.1 * stroke, 0.05, turnL), browUp: lerp(0.15, 0.5, turnL), browIn: 0.3 * turnL, lookX: 0.75 * turnL, lookY: -0.05,
        hairSwing: 0.06 * sVel + cvFollow(tt => (tt > 10.47 ? smooth(clamp((tt - 10.47) / 0.29)) : 0) * 0.5, t, 3.2, 0.32, 0.8, 16) * 0.35, hairBounce: 4 * land, breath: 0.4 + 0.25 * Math.sin(t * 2.6), blink: 0 });
    cvHugRig(ctx, { mx, my, ms, lx, ly, ls, exM, exL, Lt, t, reach, stroke, press, grip: turnL, squeeze: stroke, bunnySwing: 0.05 * sVel });
    ctx.restore();
    if (tv > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, W, 0, 260, 0, [[0, col('#6a9aff', 0.42 * fl)], [1, col('#6a9aff', 0)]]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { grade: 'rgba(120,80,40,0.12)', vig: 0.9 }, name: 'S08b the hug: the hand on her hair' });
