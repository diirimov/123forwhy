// ============================================================================
// COVID-19 · V4 (the full film) · polish of the approved opening, asked for with the approval:
//   * the hug (S08a/S08b): Maya's wrist no longer bends hard over the top of Lily's head. Her arm goes round behind
//     her daughter's head and her hand cradles its far side, holding Lily's cheek against her; the forearm runs back,
//     away from the lens, so the wrist does not show as an angle. Lily leans into her mother from the hips.
//   * life: blinks, breathing, hair and overlapping motion where the leads were held still (see the shots).
// Loaded after cv_mont2.js: the functions below replace the V3 versions of the same name.
// ============================================================================
'use strict';

// Maya's left arm (reach 0 hanging at her side .. 1 on Lily's head). The V3 path (the hand rises behind Lily's head and
// comes over onto it), with the hand now lying ACROSS the top of her head: the wrist straight in line with the forearm
// (no hard bend), the palm on her crown, the thumb edge toward us, the fingers along the top of her head toward the
// far side, curving gently down it (a soft drape, never a grip). The stroke slides it along her hair and back.
function cvHugArm(g, BM_) {
    const sk = BM_.R, ms = g.ms, ls = g.ls, hc = [g.lx + 14 * ls, g.ly - 70 * ls], R0 = 232 * ls, H = window.__H || {};   // Lily's skull (screen)
    const u = clamp(g.reach), st = g.stroke || 0, pr = g.press || 0;
    const phi = lerp(H.phi0 ?? -2.2, H.phi1 ?? -1.95, st), RW = H.rw ?? 40;
    const dir = a => [Math.cos(a), Math.sin(a)];
    const on = [hc[0] + dir(phi)[0] * (R0 + RW * ls), hc[1] + dir(phi)[1] * (R0 + RW * ls) + 5 * ms * pr];
    const T = [0, 0.4, 0.74, 1];
    // the arrival: up from her side behind Lily's shoulder (hidden), out between them at the left of Lily's head (the hand
    // already turned thumb-edge to us, the fingers together, pointing over her head), then laid down onto her crown
    const up = [hc[0] + dir(-2.45)[0] * (R0 + 95 * ls), hc[1] + dir(-2.45)[1] * (R0 + 95 * ls)];
    const WP = [[sk[0] + 30 * ms, sk[1] + 860 * ms], [hc[0] - 0.45 * R0, hc[1] + 1.05 * R0], up, on];
    // the elbow: forward at her side, level with Lily's crown; the forearm comes across to the wrist (seen foreshortened,
    // the upper arm short on screen as it goes forward), the hand continuing the forearm's line over her head
    const elOn = [H.elX !== undefined ? on[0] - H.elX * ms : on[0] - 220 * ms, on[1] + (H.elY ?? 75) * ms];
    const EP = [[sk[0] - 6 * ms, sk[1] + 450 * ms], [sk[0] + 20 * ms, sk[1] + 430 * ms], [up[0] + (sk[0] - up[0]) * 0.35, up[1] + (sk[1] - up[1]) * 0.35 + 60 * ms], elOn];
    const wr = cvCR(WP, T, u), el = cvCR(EP, T, u);
    const fingersOn = (H.fd ?? 0.12) - (H.fdS ?? 0.06) * st;
    const RT = [Math.PI - 0.15, 0.55, fingersOn - 0.4 + Math.PI / 2, fingersOn + Math.PI / 2], RL = [1.2, -0.4, -1.05, (H.roll ?? -1.25) + 0.1 * st];
    const seg = u < T[1] ? 0 : u < T[2] ? 1 : 2, k = smooth(clamp((u - T[seg]) / (T[seg + 1] - T[seg])));
    const rot = lerp(RT[seg], RT[seg + 1], k), roll = lerp(RL[seg], RL[seg + 1], k);
    const hand = { poseA: 'relaxed', poseB: H.pose ?? 'stroke', k: smooth((u - 0.2) / 0.3), roll, pitch: H.pitch ?? 0 };
    if (g.grip > 0) { hand.poseA = H.pose ?? 'stroke'; hand.poseB = 'drape'; hand.k = g.grip * 0.6; }
    return { sk, hc, R0, wr, el, rot, hand, phi, u, front: u > (H.frontU ?? 0.8) };
}
// Once the hand is over her head (A.front) the whole arm is drawn AFTER Lily: the forearm passes over the top of her head
// from the left, the pushed-up sleeve at the elbow beside it, the hand lying on her crown. Before that it is drawn behind
// her (it rises behind her shoulder). One arm, one layer: no seam at the wrist.
function cvHugArmDraw(ctx, g, A, BM_, part = 'arm') {
    const M = CV_MAYA_K, L = CV.lily, ms = g.ms, hc = A.hc, R0 = A.R0, H = window.__H || {};
    if ((part === 'arm') === !!A.front) return null;
    if (A.front) {   // the palm's soft shadow on her hair, under the hand
        const k = smooth((A.u - 0.8) / 0.2), fd = A.rot - Math.PI / 2, c = [A.wr[0] + Math.cos(fd) * 120 * ms, A.wr[1] + Math.sin(fd) * 120 * ms];
        ctx.save(); ctx.beginPath(); ctx.arc(hc[0], hc[1], R0 + 8 * ms, 0, TAU); ctx.clip(); ctx.filter = `blur(${14 * ms}px)`; ctx.fillStyle = `rgba(30,12,4,${0.3 * k})`;
        ctx.beginPath(); ctx.ellipse(c[0], c[1] + 26 * ms, 130 * ms, 46 * ms, fd, 0, TAU); ctx.fill(); ctx.restore(); }
    const ho = Object.assign({ pose: 'relaxed', child: false, size: 1 }, A.hand); let hand = null;
    const handFn = (c, q) => { const a = [c, q.wx + q.fwdx * 6 * ms, q.wy + q.fwdy * 6 * ms, ms, A.rot, 1, M.skin, g.Lt, ho]; A.handArgs = a; return (hand = cvHand2(...a)); };
    // (the sleeve's rim light is kept low: its fold lines should not catch the TV)
    const LtA = Object.assign({}, g.Lt, { rimK: Math.min(g.Lt.rimK ?? 0.6, 0.45), rim: cvMixH(g.Lt.rim || '#ffe0b0', M.knit, 0.5) });
    cvArm2(ctx, A.sk[0], A.sk[1], A.wr[0], A.wr[1], ms, 1, M, LtA, { sleeve: 'knit', col: M.knit, gshade: BM_.gshade, elbow: A.el, handRot: A.rot, hand: A.hand, ease: 6, handFn, overlapEdge: A.u < 0.6, pushed: H.pushed ?? 0 });
    // the shoulder cloth goes back over the arm's root: not round the hand, and (in front) never over Lily's head
    ctx.save(); { ctx.beginPath(); ctx.rect(-6000, -6000, 12000, 12000); ctx.arc(A.wr[0], A.wr[1], 80 * ms, 0, TAU, true); if (A.front) ctx.arc(hc[0], hc[1] - 10 * ms, R0 + 50 * g.ls, 0, TAU, true); ctx.clip('evenodd'); }
    cv2Caps(ctx, g.mx, g.my, ms, M, g.exM, g.Lt, g.t, {}, [1]); ctx.restore();
    // her hair pushed up a little between the fingertips
    if (A.front && hand && hand.tips) { const kk = smooth((A.u - 0.86) / 0.14), hcol = L.hairCol || '#4a2a1a', rr = rngFrom(907);
        ctx.save(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(hc[0], hc[1], R0 + 10 * g.ls, 0, TAU); ctx.clip();
        for (const tp of hand.tips) for (let q = 0; q < 3; q++) { const a0 = Math.atan2(tp[1] - hc[1], tp[0] - hc[0]) + (rr() - 0.5) * 0.12, rad = Math.hypot(tp[0] - hc[0], tp[1] - hc[1]);
            const p0 = [hc[0] + Math.cos(a0 - 0.1) * (rad + 5), hc[1] + Math.sin(a0 - 0.1) * (rad + 5)], p1 = [hc[0] + Math.cos(a0 + 0.08) * (rad - 4), hc[1] + Math.sin(a0 + 0.08) * (rad - 4)];
            ctx.strokeStyle = col(rr() < 0.5 ? hcol : _lt(hcol, 0.2), 0.5 * kk); ctx.lineWidth = (1.5 + rr() * 1.5) * ms; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(tp[0], tp[1], p1[0], p1[1]); ctx.stroke(); }
        ctx.restore(); }
    return { hand };
}

// ---------------------------------------------------------------- 8b · the hug, close (9.091 – 10.909), V4
// As V3, with: Lily leaning into her mother from the hips (her whole body tilts into Maya's side, her cheek pressed to
// the cardigan); the new hand (across the top of her head, the wrist straight); and the reaction to the TV staggered as a
// chain, each one following through: the TV light comes on (10.36) -> Lily's eyes open a beat later (10.50) -> she lifts
// her head toward it (10.55, the bunches swinging after her head and settling) -> Maya feels her move and glances down at
// her (10.60) -> only then looks up at the TV (10.70), the smile going last; her hand closes a little on Lily's hair.
function cvBackOut(u, k = 1.4) { u = clamp(u); const v = u - 1; return 1 + (k + 1) * v * v * v + k * v * v; }
cvReshot(9.091, 10.909, (ctx, lt, t) => {
    const tv = smooth(span(t, 10.36, 10.5)), fl = tv * (0.75 + 0.25 * Math.sin(t * 37) * Math.sin(t * 11)), push = easeInOut(clamp(lt / 1.818), 2);
    const wake = smooth(span(t, 10.48, 10.56)), turnL = cvBackOut(clamp((t - 10.55) / 0.26), 1.1) * (t > 10.55 ? 1 : 0);
    const glance = smooth(span(t, 10.6, 10.68)) * (1 - smooth(span(t, 10.7, 10.8))), turnM = cvBackOut(clamp((t - 10.7) / 0.2), 0.9) * (t > 10.7 ? 1 : 0), smileOff = smooth(span(t, 10.72, 10.9));
    soft(ctx, 's8bbg2', 9, c => { const C = cvCam({ X: 0.2, Y: 1.25, hy: 860, f: 860 }); cvKitchen(c, t, C, { tv: tv, sun: 1, steam: 1 }); });
    glow(ctx, 760, 380, 760, '#fff0d0', 0.22 * (1 - tv));
    const zm = 1.2 + 0.05 * push; ctx.save(); ctx.translate(620, 400); ctx.scale(zm, zm); ctx.translate(-620, -400);
    const Lt = { x: lerp(-0.35, 0.65, tv * 0.8), key: cvMixH('#ffe6c4', '#b8d0ff', tv * 0.65), amb: '#4a3a30', rim: cvMixH('#ffe0b0', '#7aa8ff', tv), rimK: 1.0 + 0.5 * fl, k: 1 };
    const reach = cvHugReach(t);
    const st0 = 9.36, stP = BM.beat * 2, cyc = t > st0 ? (t - st0) / stP : 0;
    const strokeAmt = (1 - clamp(turnL)) * clamp((t - st0) * 4), stroke = (0.5 - 0.5 * Math.cos(cyc * TAU)) * strokeAmt, sVel = Math.sin(cyc * TAU) * strokeAmt;
    const land = Math.exp(-Math.max(0, t - 9.33) / 0.1) * (t > 9.3 ? 1 : 0), press = 0.4 + 0.6 * land + 0.25 * stroke;
    // Maya: the head turn leads, the smile and the bend follow; her hair swings after her head
    const blinkM = (t > 9.78 && t < 10.02) ? Math.sin((t - 9.78) / 0.24 * Math.PI) : 0;
    const exM = Object.assign({}, CVX.beam, { smile: lerp(lerp(0.85, 1, smooth(span(t, 9.25, 9.6))), 0.12, smileOff), cheek: lerp(0.88, 0.15, smileOff), squint: lerp(0.46, 0.05, turnM), shut: lerp(0.38, 1, clamp(turnM)) - 0.12 * glance, jaw: lerp(0.09, 0.02, smileOff),
        browUp: lerp(0.2, 0.45, turnM) + 0.12 * glance, browIn: 0.35 * smileOff, lookX: lerp(0.5, 0.85, turnM) - 0.15 * glance, lookY: lerp(0.82, -0.05, turnM) + 0.12 * glance, yaw: lerp(0.24, 0.36, turnM), pitch: lerp(0.13, 0.02, turnM) + 0.03 * glance,
        roll: lerp(0.15 + 0.03 * stroke, 0.05, clamp(turnM)), lean: lerp(1, 0.25, clamp(turnM)) + 0.08 * stroke, bodyYaw: 0.2, blink: blinkM, breath: 0.35 + 0.2 * Math.sin(t * 2.2),
        hairLag: 0.6 * cvFollow(tt => (tt > 10.7 ? clamp((tt - 10.7) / 0.2) : 0), t, 2.6, 0.3, 0.9, 18) - 0.25 * cvFollow(tt => (tt > 10.7 ? clamp((tt - 10.7) / 0.2) : 0), t, 2.6, 0.3, 0.9, 18) * 0 + 0.04 * sVel });
    const mx = 380 - (cvLeanX(0.86, exM.roll, exM.lean) - cvLeanX(0.86, 0.1, 0)), my = 380 + 22 * exM.lean, ms = 0.86;
    // Lily: her body tilts into her mother from the hips (her hips stay where they were), her cheek pressed into the
    // cardigan; she breathes slowly; a small nestle on each stroke; the turn to the TV straightens her
    const ls = 0.8, rollL = lerp(-0.24 - 0.03 * sVel, -0.04, clamp(turnL)) - 0.02 * Math.sin(t * 2.6), leanL = lerp(-0.55 - 0.05 * stroke, 0, clamp(turnL));
    const lx = 770 - (cvLeanX(ls, rollL, leanL) - cvLeanX(ls, -0.2, 0)) * 0.7, ly = 1090 - 14 * clamp(turnL) + 10 * (1 - clamp(turnL));
    const bunchLag = cvFollow(tt => (tt > 10.55 ? clamp((tt - 10.55) / 0.26) : 0), t, 3.0, 0.3, 0.9, 16);
    const exL = Object.assign({}, CVX.kidHug, { closed: 1 - wake, squint: 0, open: lerp(0, 1.05, wake), squish: 0.75 * (1 - clamp(turnL)) + 0.06 * stroke, squishSide: -1, yaw: lerp(-0.1, 0.28, turnL), roll: rollL, lean: leanL,
        bodyYaw: -0.3 + 0.08 * clamp(turnL), cheek: lerp(0.78 + 0.08 * stroke, 0, clamp(turnL)), smile: lerp(0.82 + 0.1 * stroke, 0.05, clamp(turnL)), browUp: lerp(0.15, 0.5, clamp(turnL)) + 0.15 * wake * (1 - clamp(turnL)), browIn: 0.3 * clamp(turnL), lookX: 0.75 * clamp(turnL), lookY: -0.05,
        hairSwing: 0.06 * sVel + 0.45 * (bunchLag - clamp(turnL)) + 0.03 * Math.sin(t * 2.6), hairBounce: 4 * land, breath: 0.45 + 0.3 * Math.sin(t * 2.6), blink: 0 });
    cvHugRig(ctx, { mx, my, ms, lx, ly, ls, exM, exL, Lt, t, reach, stroke, press, grip: smooth(span(t, 10.72, 10.88)), squeeze: stroke, bunnySwing: 0.05 * sVel });
    ctx.restore();
    if (tv > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, W, 0, 260, 0, [[0, col('#6a9aff', 0.42 * fl)], [1, col('#6a9aff', 0)]]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { grade: 'rgba(120,80,40,0.12)', vig: 0.9 }, name: 'S08b the hug (V4): her hand on Lily\'s head, Lily leaning in, the staggered turn to the TV' });

// ---------------------------------------------------------------- 8a · the kitchen, wide (7.727 – 9.091), V4
// As V3, with Lily leaning into her mother from the hips once she is in the hug (her eyes close, her body tilts into
// Maya's side, she breathes slowly), and Maya's slow blink as she smiles down at her.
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
        pitch: 0.06 + nod - 0.06 * follow + 0.06 * look, roll: lerp(0, 0.1, look), lean: 0.7 * look, bodyYaw: lerp(0.02, 0.14, look), shoulders: 0.6 * startle, blink: t < 8.0 ? hxBlink(t, 81) : (t > 8.78 && t < 8.98 ? Math.sin((t - 8.78) / 0.2 * Math.PI) : 0), breath: 0.3 + 0.2 * Math.sin(t * 2.6), hairLag: 0.5 * startle * Math.sin((t - hugT) * 18) });
    xm -= cvLeanX(sm, exM.roll, exM.lean) - cvLeanX(sm, 0, 0); ym += 16 * exM.lean;   // the bend pivots at her hips
    const BM_ = cv2Body(xm, ym, sm, CV_MAYA_K, exM, { Lt });
    const outM = {};
    hvFace(ctx, xm, ym, sm, CV_MAYA_K, exM, Lt, t, { arms: { L: { w: [hx, hy], noHand: true }, R: false }, out: outM });
    // ---- Lily: runs in from the right (two steps a beat: the head bobs, the bunches swing), into the hug
    const ru = clamp((t - 7.85) / (hugT - 7.85)); let xl = lerp(1330, 858, 1 - Math.pow(1 - ru, 1.8)); const bob = (1 - hug) * Math.abs(Math.sin((t - 7.85) / (BM.beat / 2) * Math.PI)) * 24;
    const yl = 1175 - bob + 14 * hug, sl = 0.76;
    // her free (left) hand: still at her side, then (once she has looked down at Lily) on its way up, behind Lily
    const g = { mx: xm, my: ym, ms: sm, lx: xl, ly: yl, ls: sl, exM, Lt, t, reach: cvHugReach(t), stroke: 0, press: 0, grip: 0 };
    const A = cvHugArm(g, BM_); cvHugArmDraw(ctx, g, A, BM_);
    if (t > 7.85) {
        const closing = smooth(span(t, hugT + 0.02, hugT + 0.2));
        const exL = t < hugT - 0.03 ? Object.assign({}, CVX.kidJoy, { jaw: 0.08, shut: 0.6, yaw: -0.2, lookX: -0.6, lookY: -0.3, roll: -0.05, bodyYaw: -0.15, hairSwing: 0.6 * Math.sin((t - 7.85) * 14), blink: 0 })
            : Object.assign({}, CVX.kidHug, { closed: closing, squint: 0.4 * (1 - closing), open: 0.1 * (1 - closing), yaw: lerp(-0.22, -0.1, closing), roll: -0.18 * hug - 0.06 * closing, lean: -0.5 * closing, squish: 0.6 * closing, squishSide: -1, bodyYaw: -0.3, cheek: 0.8, smile: 0.85,
                hairSwing: 0.35 * Math.exp(-(t - hugT) * 6) * Math.sin((t - hugT) * 20) + 0.03 * Math.sin(t * 2.6), breath: 0.45 + 0.3 * Math.sin(t * 2.6), blink: 0 });
        if (exL.lean) { xl -= (cvLeanX(sl, exL.roll, exL.lean) - cvLeanX(sl, exL.roll, 0)) * 0.7; }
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
}, { post: { grade: 'rgba(120,80,40,0.14)', vig: 0.85 }, name: 'S08a kitchen (V4): pancake flip, the hug, Lily leaning in' });


// ---------------------------------------------------------------- 14 · the airport (13.636 – 14.091), V4
// The traveller restaged with sounder proportions: a slightly larger head on a shorter neck, broader shoulders, both
// feet under him (the weight on his right leg, the left knee easy), the free arm hanging relaxed along his thigh instead
// of bent out at the elbow, and his right hand closing on the case's handle bar. He looks up at the board as it flips.
const CV_TRAVELLER4 = Object.assign({}, CV_TRAVELLER, { headS: 1.22, neck: 0.84 });
cvReshot(13.636, 14.091, (ctx, lt, t) => {
    const H = window.__T || {};
    cvAirport(ctx, lt, { flipT: [0.0, 0.11, 0.23, 0.34, 0.06, 0.17], noTraveller: true });
    const s = H.s ?? 0.29, x = 560, y = 1830, Lt = { x: -0.35, key: '#e8eef4', amb: '#2a3036', rim: '#c8e0ff', rimK: 1, k: 1 };
    const flip = smooth(span(lt, 0.02, 0.2)), grip = smooth(span(lt, 0.3, 0.4)), sag = smooth(span(lt, 0.22, 0.45));
    const ex = Object.assign({}, hx('worry'), { yaw: -0.3, pitch: -0.2 - 0.05 * flip + 0.06 * sag, roll: 0.04, lookY: -0.55, lookX: -0.25, browIn: 0.35 + 0.35 * flip, browUp: 0.2 + 0.2 * flip, blink: hxBlink(t, 512), breath: 0.4 + 0.3 * Math.sin(t * 3), shoulders: -0.3 * sag });
    const fo = { bodyYaw: -0.3, weight: 1, ex, hem: CV2_BODY.manFull.hip[1] + 60,
        legs: { L: { th: H.lth ?? 0.1, kn: H.lkn ?? 0.22, ab: 0.03, fa: 0.06, fd: -0.6 }, R: { th: -0.02, kn: 0.02, ab: -0.02, fa: 0, fd: -0.35 } } };
    const Sf = cvFig2Solve(CV_TRAVELLER4, fo), fy = y - Sf.low * s, sock = cvFig2Socket(x, y, s, CV_TRAVELLER4, fo, 1), sockL = cvFig2Socket(x, y, s, CV_TRAVELLER4, fo, -1);
    const gx = sock[0] + (H.gx ?? 50) * s, gy = fy + 1560 * s, cs = 0.27, cx = gx - 224 * cs, cy = y - 30, ext = (cy - 61 * cs * 0.5 - 640 * cs - 18 * cs) - (gy + 9 * cs);
    const C2 = cvCase2(ctx, cx, cy, cs, t, { ext });
    fo.arms = { L: { w: [sockL[0] - (H.lw ?? 0) * s, sockL[1] + (H.lh ?? 1060) * s], elbow: [sockL[0] - 70 * s, sockL[1] + 540 * s], hand: { poseA: 'relaxed', poseB: 'clasp', k: 0.85, roll: 1.5 } },
        R: { w: [C2.grip[0] + (H.rx ?? 6), C2.grip[1] - (H.ry ?? 110) * s], hand: { pose: 'clasp', roll: 1.25 + 0.15 * grip, pitch: 0.25 }, bend: -1 } };
    cvFig2(ctx, x, y, s, CV_TRAVELLER4, fo, Lt, t);
}, { post: { grade: 'rgba(40,60,110,0.22)', vig: 0.95 }, name: 'S14 airport (V4): the traveller restaged' });
