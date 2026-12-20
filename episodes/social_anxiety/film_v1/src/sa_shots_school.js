// ============================================================================
// WHAT SOCIAL ANXIETY FEELS LIKE · the school corridor, shots 10-12 (12.174-15.0 in the preview).
//  10 12.174-13.478  tracking ahead of Noah as he walks down the corridor toward the lens, right hand on the strap;
//                    the steps land on the kicks; students in layers behind him live their own lives
//  11 13.478-13.913  the gated stutter: his POV down the corridor, telephoto: Zoe and Lily burst out laughing; Lily's
//                    eyes flick to him
//  12 13.913-15.000  his face 3/4, tracking: his eyes go to them and drop; the strap squeezed on the clap (14.348);
//                    the corridor behind him narrows a little and the grade starts to cool
// ============================================================================
'use strict';
const SA_NX = 0.2;
const saNoahZ = t => 4.6 - 1.22 * (t - 12.174);
const SA_WALK_T0 = 12.174;   // a left-foot contact on the bar-8 downbeat; every kick after it is a footfall
// the people behind him (seen when the camera looks +z): world stations, what each is doing
function saCorBackPeople(t) {
    const K = SA_COR_CAST, L = [];
    const add = (P, X, Z, hd, life, arms, o = {}) => L.push(Object.assign({ P, X, Z, hd, life, arms }, o));
    add(K.b1, -0.98, 7.3, 2.2, { talk: 1 }, SA_ARMS.gesture(t, 1), { pack: true });
    add(K.g3, -0.38, 7.75, -2.15, { listen: 1 }, SA_ARMS.books());
    add(K.g5, -0.86, 9.0, -1.9, {}, (hp, s) => ({ L: { w: [hp[0] - 330 * s, hp[1] + 120 * s], elbow: [hp[0] - 300 * s, hp[1] + 560 * s], hand: { pose: 'open', roll: 0.4 }, handRot: -2.6 }, R: { swing: 0 } }), { lookX: -0.4 });
    add(K.b6, 1.12, 8.7, -2.3, { phone: 1 }, SA_ARMS.phone(), { phone: '#3a6ac8' });
    add(K.g7, -0.95, 10.4, 2.0, { talk: 1 }, SA_ARMS.crossed());
    add(K.b8, -0.35, 10.95, -2.0, { listen: 1 }, SA_ARMS.pockets());
    add(K.teach, -0.98, 19.7, 2.1, { talk: 1 }, SA_ARMS.books());
    add(K.b12, -0.42, 20.2, -2.1, { listen: 1 }, SA_ARMS.pockets(), { pack: true });
    add(K.g9, 0.55, 22.6, Math.PI - 0.2, { talk: 1 }, SA_ARMS.hang());
    add(K.b4, 1.0, 22.3, Math.PI + 0.5, { listen: 1 }, SA_ARMS.pockets());
    // two walkers coming toward the lens (planted feet, steps on the kicks)
    add(K.b10, -0.4, 16.4 - 1.1 * (t - 12.174), Math.PI, {}, SA_ARMS.strap(1), { walk: { dir: -1, v: 1.1, t0: SA_WALK_T0 + BM.beat * 0.5, z0: 16.4 }, pack: true });
    add(K.g11, 0.8, 19.6 - 1.0 * (t - 12.174), Math.PI + 0.1, {}, SA_ARMS.phone(), { walk: { dir: -1, v: 1.0, t0: SA_WALK_T0, z0: 19.6 }, phone: '#e85a8a', life2: { phone: 1 } });
    return L;
}
// the people ahead of him (seen in his POV, looking -z): the two girls and the near end of the corridor
function saCorFrontPeople(t) {
    const K = SA_COR_CAST, L = [];
    const add = (P, X, Z, hd, life, arms, o = {}) => L.push(Object.assign({ P, X, Z, hd, life, arms }, o));
    add(K.b2, -0.85, -5.9, 0.6, { phone: 1 }, SA_ARMS.phone(), { phone: '#2a2a32' });
    add(K.b4, 1.18, -1.6, -0.9, { listen: 1 }, SA_ARMS.pockets(), { pack: true });
    add(K.g9, 1.05, -4.4, -0.8, { talk: 1 }, SA_ARMS.books());
    add(K.b12, 0.55, -4.9 + 0.9 * (t - 12.174), 0.1, {}, SA_ARMS.strap(-1), { walk: { dir: 1, v: 0.9, t0: SA_WALK_T0, z0: -4.9 }, pack: true });
    return L;
}
// draw one person of a station list (standing or walking)
function saCorPerson(ctx, C, p, t, Lt) {
    const life = Object.assign(saLife(p.P.seed, t, p.life), p.lookX !== undefined ? { lookX: p.lookX } : {}, p.life2 ? saLife(p.P.seed, t, p.life2) : {});
    const o = { armsFn: p.arms, pack: p.pack };
    if (p.walk) {
        const W = saWalkLegs(t, p.walk.t0), b = W.bob;
        o.fo = { legs: W.legs, weight: W.weight, hipX: 0 };
        life.breath = 0.3 * b;
        // the stance foot: planted where it landed (the last kick), half a stride ahead of the body then
        const k = Math.floor((t - p.walk.t0) / BM.beat), tc = p.walk.t0 + k * BM.beat, zc = p.walk.z0 + p.walk.dir * p.walk.v * (tc - 12.174) + p.walk.dir * 0.32;
        const fb = saP(C, p.X, 0, p.Z), fc = saP(C, p.X, 0, zc); o.anchor = [fb[0], fc[1]];
        o.eyeY = (p.P.female ? 1.53 : 1.6) + 0.02 * b;
    }
    if (p.phone) o.after = (hp, s) => saPhoneAt(ctx, hp[0], hp[1] + 690 * s, s, 0, p.phone);
    return saFigAt(ctx, C, p.X, p.Z, p.hd, p.P, life, Lt, t, o);
}
function saCorPeople(ctx, C, list, t, Lt) {
    const L = list.map(p => ({ p, d: saToCam(C, p.X, 1, p.Z)[2] })).filter(q => q.d > 0.4).sort((a, b) => b.d - a.d);
    for (const q of L) saCorPerson(ctx, C, q.p, t, Lt);
}
// Noah walking (whole figure; the camera decides how much of him we see); sd the hand on the strap; o.grip 0..1
function saNoahWalk(ctx, C, t, ex, Lt, o = {}) {
    const W = saWalkLegs(t, SA_WALK_T0, { amp: 0.95 }), b = W.bob, Z = saNoahZ(t);
    const e = Object.assign({ breath: 0.3 * b, roll: 0.012 * Math.sin((t - SA_WALK_T0) / BM.beat * Math.PI), bodyYaw: 0.04 * Math.sin((t - SA_WALK_T0) / BM.beat * Math.PI) }, ex);
    const grip = o.grip ?? 0.7, sw = 0.05 * Math.sin((t - SA_WALK_T0) / BM.beat * Math.PI);
    const armsFn = (hp, s, ee) => { const G = saStrapGeo(hp[0], hp[1], s, SA_NOAH, ee, { kind: 'teenFull' }, -1), sk = cv2Socket(hp[0], hp[1], s, SA_NOAH, ee, { kind: 'teenFull' }, -1);
        const w = [G.mid[0] - 8 * s, G.mid[1] + 130 * s - 25 * s * (o.sq || 0)];
        return { L: { w, elbow: [sk[0] - 120 * s, sk[1] + 470 * s], hand: { pose: 'fist', k: grip, roll: 0.85 }, handRot: -0.2 }, R: { swing: sw } }; };
    return saFigAt(ctx, C, SA_NX, Z, Math.PI, SA_NOAH, e, Lt, t, { eyeY: 1.6 + 0.022 * (b - 0.5), fo: { legs: W.legs, weight: W.weight }, armsFn, pack: true, straps: { pull: { L: 0.3 + 0.3 * (o.sq || 0), R: 0 } } });
}
// ---------------------------------------------------------------- shot 10: the walk
shot(12.1739, 13.4783, (ctx, lt, t) => {
    const Lt = LT_SA_COR, Z = saNoahZ(t);
    const C = saCam({ pos: [SA_NX - 0.05 + 0.03 * Math.sin(lt * 1.3), 1.44, Z - 1.18], yaw: 0.035, pitch: -0.03, f: 1120, cy: 930 });
    saBlurLayer(ctx, 'cor10', 2.2, x => { saCorridor(x, C, t, { openB: { i: 7, k: 1, a: 1 } }); saCorPeople(x, C, saCorBackPeople(t), t, Lt); });
    const look = saGaze(t, [[12.17, 0.05, 0.35], [12.62, -0.25, 0.2], [12.95, 0.15, 0.4], [13.3, 0.0, 0.3]]);
    const ex = Object.assign({}, SA_EX.anxious, { lookX: look[0], lookY: look[1], pitch: 0.1, browIn: 0.55, press: 0.4, blink: saBlink(t, [12.5, 13.2]) });
    saNoahWalk(ctx, C, t, ex, Lt, { grip: 0.75 });
}, { post: { grade: SA_GRADE.school, vig: 0.8, grain: 0.06 } });
// ---------------------------------------------------------------- shot 11: the laugh (his POV)
shot(13.4783, 13.913, (ctx, lt, t) => {
    const Lt = LT_SA_COR_B, Z = saNoahZ(t), W = saWalkLegs(t, SA_WALK_T0);
    const cp = [SA_NX, 1.58 + 0.015 * W.bob, saNoahZ(13.478) - 0.25 * lt], aim = Math.atan2(-0.66 - cp[0], -0.7 - cp[2]);
    const C = saCam({ pos: cp, yaw: aim + 0.004 * Math.sin(lt * 9), pitch: -0.02, f: 4300 + 300 * lt, cy: 760 });
    saBlurLayer(ctx, 'cor11', 4.5, x => { saCorridor(x, C, t, { openA: { i: 2, k: 0, a: 0 } }); saCorPeople(x, C, saCorFrontPeople(t), t, Lt); });
    // the burst: on the stutter's first 32nd; shoulders and heads bounce on the 16ths, decaying into giggles
    const u = clamp((t - 13.49) / 0.42), burst = easeOut(clamp((t - 13.478) / 0.06), 2), K = SA_COR_CAST;
    const bnc = ph => Math.abs(Math.sin((t - 13.478) * Math.PI / BM.s16 + ph)) * (1 - 0.4 * u);
    const zoe = Object.assign(saLife(K.zoe.seed, t, {}), { smile: 0.9 * burst, cheek: 0.8 * burst, squint: 0.55 * burst, jaw: (0.42 + 0.3 * bnc(0)) * burst, talk: 0.2, shut: 0, browUp: 0.3 * burst, browIn: 0.1, roll: -0.12 * burst, pitch: -0.14 * burst + 0.05 * bnc(0), shoulders: 0.3 * bnc(0) * burst, lookX: 0.25, lookY: 0.1, blink: 0 });
    const lily = Object.assign(saLife(K.lily.seed, t, {}), { smile: 0.85 * burst, cheek: 0.7 * burst, squint: 0.35 * burst, jaw: (0.36 + 0.26 * bnc(1.2)) * burst, talk: 0.2, shut: 0, browUp: 0.25 * burst, roll: 0.08 * burst, pitch: -0.06 * burst + 0.04 * bnc(1.2), shoulders: 0.25 * bnc(1.2) * burst,
        lookX: t > 13.74 ? -0.55 : 0.3, lookY: t > 13.74 ? 0.0 : 0.15, yaw: -0.22 * easeOut(clamp((t - 13.74) / 0.08), 2), blink: saBlink(t, [13.62]) });
    // Zoe's hand flies to her mouth (fingers together); Lily keeps her phone at her chest
    const hand = easeOut(clamp((t - 13.52) / 0.12), 2);
    const zoeArms = (hp, s) => ({ R: { w: [lerp(hp[0] + 260 * s, hp[0] + 150 * s, hand), lerp(hp[1] + 900 * s, hp[1] + 600 * s, hand)], elbow: [lerp(hp[0] + 300 * s, hp[0] + 330 * s, hand), lerp(hp[1] + 820 * s, hp[1] + 860 * s, hand)], hand: { poseA: 'relaxed', poseB: 'flat', k: hand, roll: lerp(0.5, 1.1, hand) }, handRot: lerp(Math.PI, -1.15, hand) },
        L: { w: [hp[0] - 120 * s, hp[1] + 1000 * s], elbow: [hp[0] - 290 * s, hp[1] + 760 * s], noHand: true } });
    saFigAt(ctx, C, -0.9, -0.6, 0.95, K.zoe, zoe, Lt, t, { armsFn: zoeArms });
    saFigAt(ctx, C, -0.44, -0.8, -0.9, K.lily, lily, Lt, t, { armsFn: SA_ARMS.phone(), after: (hp, s) => saPhoneAt(ctx, hp[0], hp[1] + 690 * s, s * 1.05, 0.04, '#c8e6b0') });
}, { post: { grade: SA_GRADE.school, vig: 1.05, grain: 0.06 } });
// ---------------------------------------------------------------- shot 12: his face; the corridor closes in
shot(13.913, 15.0, (ctx, lt, t) => {
    const Lt = LT_SA_COR, Z = saNoahZ(t), k = easeInOut(clamp(lt / 1.087), 2);
    const f = lerp(1500, 1950, k), d = 0.86 * f / 1500;
    const C = saCam({ pos: [SA_NX - 0.36 * d / 0.86, 1.56, Z - 0.78 * d / 0.86], yaw: 0.42, pitch: -0.02, f, cy: 880 });
    C.nw = { z0: Z + 1.2, len: 9, n: 0.22 * k, xc: 0, yc: 1.4 };
    saBlurLayer(ctx, 'cor12', 3.4, x => { saCorridor(x, C, t, { openB: { i: 7, k: 1, a: 1 } }); saCorPeople(x, C, saCorBackPeople(t), t, Lt); });
    const look = saGaze(t, [[13.91, -0.15, 0.25], [14.05, -0.75, 0.05], [14.348, -0.35, 0.55], [14.62, -0.1, 0.65]]);
    const sq = clamp((t - 14.348) / 0.08) * (1 - 0.25 * clamp((t - 14.7) / 0.3)), sw = saSwallow(t, 14.5);
    const ex = Object.assign({}, SA_EX.anxious, { lookX: look[0], lookY: look[1], yaw: -0.08 * clamp((t - 14.05) / 0.2) * (1 - clamp((t - 14.4) / 0.3)), pitch: 0.06 + 0.12 * clamp((t - 14.4) / 0.3) + sw.pitch, browIn: 0.6 + 0.2 * sq, browUp: 0.5, fearBrow: 0.35, press: 0.45 + sw.press, neck: sw.neck, shoulders: 0.4 + 0.2 * sq, blink: saBlink(t, [14.25, 14.86]) });
    saNoahWalk(ctx, C, t, ex, Lt, { grip: 0.7 + 0.3 * sq, sq });
}, { post: lt => ({ grade: saGradeMix(0.15 + 0.5 * clamp(lt / 1.087)), vig: 0.95 + 0.3 * clamp(lt / 1.087), grain: 0.065 }) });
