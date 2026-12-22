// ============================================================================
// JAKE LEG · V2 · the street as an unexplained emergency (4.69 - 10.31 s). Nobody shares a movement:
//   Walter   goes on alone, one hand on his thigh            (his slaps stay on the music)
//   Amos     hangs on the shoulder of a passer-by who has caught him round the back; they manage half steps
//   Silas    leans on the shop wall and slides his hand along it, one foot dead, the other half
//   Eli      catches his toe, pitches forward, throws his arms out, saves himself with a short step, stands bent and stares
//   Joe      sits on the kerb and rubs a calf he cannot feel
//   Hank     holds the lamp post and tries his weight on a leg that folds
//   a woman stops, takes a step towards them, a hand to her mouth; others walk by at their own pace, one looks back
// ============================================================================
'use strict';
const J_BT = t => t * BM.beat, JFW = h => [Math.sin(h), 0, -Math.cos(h)], JLF = h => [Math.cos(h), 0, Math.sin(h)];
const jPulse = (t, a, b, c, d) => smooth(clamp((t - a) / (b - a))) * (1 - smooth(clamp((t - c) / (d - c))));
const EXW = { worry: { browIn: 0.95, browUp: 0.7, frown: 0.5, wide: 0.25, open: 1.08, jaw: 0.08 }, pain: { browIn: 1, browDown: 0.5, squint: 0.55, press: 0.8, frown: 0.8, strain: 0.6, sweat: 0.5 }, shock: { browUp: 1, browIn: 0.7, wide: 0.5, open: 1.15, jaw: 0.22 }, weary: { browIn: 0.8, browUp: 0.35, lids: 0.3, lookY: 0.5, frown: 0.5, press: 0.3 } };
// draw list helper: any jlActor pose with its real feet on the ground
const jAct = (A, o = {}) => { const P0 = A.pelvis || jlPose(A, 0).P0; return { z: (o.z ?? P0[2]), draw: (ctx, t) => { if (jC(P0)[2] < 0.6) return; jlGround(ctx, A, t, o); if (o.pre) o.pre(ctx, t); jlActor(ctx, A, o.Lt || JLt, t); if (o.post) o.post(ctx, t); } }; };
// ---- 1 the pair: the helper carries part of his weight. p: where they are at t0
const PAIR = { con: [4.55, 5.36, 6.02, 6.9, 7.62, 8.4, 9.12, 9.98, 10.7], L: 0.27 };
function jPair(t, x, z, h, t0 = 5.6) {
    const ga = { con: jlContacts(PAIR.con, 'R', 0.82), L: PAIR.L, seed: 11, sw: 0.62, lift: 0.34, amp: 0.7, sev: { L: 1, R: 0.85 } }, gh = { con: jlContacts(PAIR.con.map(v => v + 0.1), 'R', 0.82), L: PAIR.L, seed: 19, sw: 0.44, lift: 0.16, amp: 0.5, sev: { L: 0, R: 0 }, jit: 0.03 };
    const s0 = jlGait(t0, ga).s, F = JFW(h), L = JLF(h), Ga = jlGait(t, ga), Gh = jlGait(t, gh), ox = x - F[0] * s0, oz = z - F[2] * s0, sag = 0.05 + 0.05 * Ga.load;
    const H = { x: ox + L[0] * 0.47 + F[0] * 0.03, z: oz + L[2] * 0.47 + F[2] * 0.03, h: h + 0.06, H: 1.8, P: JLP.watch, G: Gh, side: -0.1 - 0.05 * Ga.load, lean: 0.05, head: { yaw: -0.55 + 0.12 * Math.sin(t * 1.3), pitch: 0.16, roll: -0.06 }, ex: gsMixEx({}, { browIn: 0.9, browUp: 0.5, frown: 0.4, press: 0.35 }, 1) };
    const A = { x: ox, z: oz, h: h - 0.04, H: 1.76, P: JLP.amos, G: Ga, side: 0.17 + 0.04 * Ga.load, lean: 0.1, drop: sag, head: { yaw: 0.12, pitch: 0.42 + 0.08 * Ga.load, roll: 0.12 }, ex: Object.assign({}, EXW.pain, { lookY: 0.8 }) };
    const KA = jlPose(A, t), KH = jlPose(H, t), nk = gsV.add(gsV.add(KH.N, JLF(H.h), 0.11), [0, 1, 0], -0.02);
    A.armL = { w: gsV.add(gsV.add(nk, F, -0.13), [0, 1, 0], 0.03), pole: [-0.9, 0.1, 0.5], pose: 'relax', over: false };
    A.armR = { t: [0.1 + 0.04 * Ga.lag(0.1), -0.5, -0.24], pose: 'rest', over: true };
    H.armL = { w: gsV.add(gsV.add(gsV.add(KH.N, JLF(H.h), 0.15), F, 0.2), [0, 1, 0], -0.27), pole: [-0.4, -0.9, 0.7], pose: 'grip', over: true };
    H.armR = { w: gsV.add(gsV.add(gsV.add(KA.P0, L, 0.05), F, -0.13), [0, 1, 0], 0.24), pole: [-0.9, -0.2, -0.4], pose: 'grip', over: false };
    // his hand comes over the far shoulder, the helper's hand holds it there
    const hand = ctx => { const T = jC(gsV.add(gsV.add(gsV.add(KH.N, JLF(H.h), 0.135), F, 0.115), [0, 1, 0], -0.1)), q = jS(T), a = Math.PI / 2 - 0.25; gsHand3(ctx, q[0], q[1] - 0.06 * q[2], 0.19 * q[2], { ang: a, pitch: 0, roll: 0.1, side: 1, pose: gsPoseMix('relax', 'grip', 0.5), skin: JLP.amos.skin, lx: JLt.x }); jlTube(ctx, [[q[0] - 0.03 * q[2], q[1] - 0.125 * q[2], 0.043 * q[2]], [q[0] - 0.004 * q[2], q[1] - 0.075 * q[2], 0.041 * q[2]]], ttHexOf(JLP.amos.colors.jacket), JLt.x, { lw: Math.max(1, q[2] * 0.004), caps: [1, 0] }); };
    return [jAct(A, { z: KH.P0[2] + 0.03 }), jAct(H, { post: hand })]; }
// ---- 2 the old man at the wall (facade x = +8.6). z: where; he slides along towards the viewer
function jWallMan(t, z, per = 1.45) { const g = { con: jlContacts([4.2, 5.7, 7.05, 8.6, 9.95, 11.4], 'L', per), L: 0.2, seed: 31, sw: 0.9, lift: 0.2, amp: 0.5, sev: { L: 1, R: 0.45 }, width: 0.1 }, G = jlGait(t, g), s0 = jlGait(5.6, g).s, h = 0.16, x = 8.1 - Math.sin(h) * s0; const zz = z + Math.cos(h) * s0, k = Math.floor((t - 0.9) / per), u = clamp((((t - 0.9) / per) - k) * 2.6), al = (k - 4 + smooth(u)) * 0.24;
    const A = { x, z: zz, h, H: 1.7, P: Object.assign({}, JLP.silas), G, side: 0.14, lean: 0.12, head: { pitch: 0.34 + 0.1 * G.load, yaw: -0.18, roll: 0.1 }, ex: Object.assign({}, EXW.pain, { lookY: 0.7 }) };
    A.x = x; const P0 = jlPose(A, t).P0; A.armL = { w: [8.55, 1.42 + 0.05 * Math.sin(Math.PI * u), P0[2] - 0.32], pole: [-0.5, -0.8, 0.3], pose: gsPoseMix('flat', 'open', 0.4), dorsal: [0, 0, -1], over: true }; A.armR = { t: [0.17, -0.42, -0.17], pose: 'rest', over: true }; return jAct(A); }
// ---- 3 the stumble. t1: the toe catches
function jStumble(t, x, z, h, t1) { const c = [t1 - 2.3, t1 - 1.55, t1 - 0.78, t1 - 0.02, t1 + 0.36, t1 + 0.78, t1 + 1.9, t1 + 2.85], g = { con: jlContacts(c, 'L', 0.76), L: 0.37, seed: 23, sw: 0.56, lift: 0.42, sev: { L: 1, R: 0.8 } }, G = jlGait(t, g), F = JFW(h), s0 = jlGait(t1, g).s, u = t - t1;
    const pitch = jPulse(u, -0.02, 0.26, 0.42, 0.95), arms = jPulse(u, 0.04, 0.24, 0.5, 0.95), rest = smooth(clamp((u - 0.7) / 0.45)) * (1 - smooth(clamp((u - 1.7) / 0.5)));
    const A = { x: x - F[0] * s0, z: z - F[2] * s0, h, H: 1.72, P: JLP.eli, G, lean: 0.05 + 0.62 * pitch + 0.34 * rest, bend: 0.25 * pitch + 0.15 * rest, drop: 0.13 * pitch + 0.07 * rest, fwd: 0.12 * pitch, side: -0.12 * pitch, twist: 0.25 * pitch, head: { pitch: lerp(0.3, -0.25, pitch) + 0.1 * rest, yaw: 0.1 }, ex: gsMixEx(gsMixEx({ browIn: 0.7, press: 0.4, lookY: 0.7 }, EXW.shock, pitch), EXW.worry, rest) };
    const a = jlArms(G, t, 23, 1, { st: { swing: 0.5, wide: 0.4 } }), th = q => { const K = jlPose(A, t).leg[q]; return gsV.add(gsV.mix(K.hip, K.kn, 0.82), F, 0.07); };
    for (const [n, q, m] of [['armL', 'L', 1], ['armR', 'R', -1]]) { const b = a[n].t, th0 = th(q), K = jlPose(A, t), rel = gsV.sub(th0, K.N), Bt = JFW(K.tw), Lt_ = JLF(K.tw), tt = [gsV.dot(rel, Bt), rel[1], gsV.dot(rel, Lt_)], fl = [m > 0 ? 0.42 : 0.3, m > 0 ? -0.22 : -0.02, m * (m > 0 ? 0.22 : 0.44)]; A[n] = { t: gsV.mix(gsV.mix(b, fl, arms), tt, rest), pole: [-0.7, -0.4, m * 0.6], pose: gsPoseMix(gsPoseMix('rest', 'open', arms), 'grip', rest), over: m < 0 }; }
    return jAct(A); }
// ---- 4 on the kerb, facing the road. m = +1: the right-hand pavement
function jKerbMan(t, z, P = JLP.joe) { const h = -Math.PI / 2 + 0.55, F = JFW(h), L = JLF(h), px = JKERB + 0.16, rub = Math.sin(t * 3.1) * 0.045, pel = [px, 0.29, z], sh = [px + F[0] * 0.42 + L[0] * 0.1, 0.3 + rub, z + F[2] * 0.42 + L[2] * 0.1];
    const K = { x: px, z, h, H: 1.75, P, pelvis: pel, feet: { L: { an: [px + F[0] * 0.5 + L[0] * 0.14, 0.088, z + F[2] * 0.5 + L[2] * 0.14], h: h + 0.15, q: 0, down: true }, R: { an: [px + F[0] * 0.78 - L[0] * 0.12, 0.075, z + F[2] * 0.78 - L[2] * 0.12], h: h - 0.3, q: 0.12, down: true } }, kneeP: { L: [F[0] * 0.3, 1, F[2] * 0.3], R: [F[0] * 0.2, 1, F[2] * 0.2] }, lean: 0.42, bend: 0.22, head: { pitch: 0.3 + 0.15 * Math.sin(t * 0.9), yaw: 0.35 * jPulse(t, 6.2, 6.6, 7.4, 7.9), roll: 0.05 }, ex: Object.assign({}, EXW.worry, { lookY: 0.6 }) };
    K.armL = { w: [px + F[0] * 0.5 + L[0] * 0.2, 0.4 + rub, z + F[2] * 0.5 + L[2] * 0.2], pole: [-0.5, -0.4, 0.9], pose: 'grip', over: true }; K.armR = { w: [px + F[0] * 0.58 + L[0] * 0.04, 0.34 + rub, z + F[2] * 0.58 + L[2] * 0.04], pole: [-0.5, -0.5, -0.8], pose: 'grip', over: true }; return jAct(K, { z: z - 0.2 }); }
// ---- 5 the big man at the lamp post / pole: he puts weight on the leg, it folds, he pulls himself up
function jPostMan(t, px, pz, h = 0.5, P = JLP.hank) { const per = 2.6, u = ((t + 0.7) % per) / per, dip = jPulse(u, 0.1, 0.3, 0.42, 0.85), F = JFW(h), L = JLF(h), x = px - L[0] * 0.33 - F[0] * 0.02, z = pz - L[2] * 0.33 - F[2] * 0.02, lift = jPulse(u, 0.86, 0.95, 0.98, 1.0) + jPulse(u, 0.0, 0.01, 0.02, 0.1);
    const A = { x, z, h, H: 1.84, P, pelvis: [x + L[0] * 0.05 * dip, 0.15 + 0.955 - 0.13 * dip, z + L[2] * 0.05 * dip], feet: { L: { an: [x + L[0] * 0.13, 0.245, z + L[2] * 0.13], h: h + 0.15, q: 0, down: true }, R: { an: [x - L[0] * 0.17 + F[0] * 0.2, 0.245 + 0.12 * lift, z - L[2] * 0.17 + F[2] * 0.2], h: h - 0.12, q: 0.75 * lift, down: lift < 0.02 } }, lean: 0.1 + 0.16 * dip, side: 0.12 - 0.1 * dip, head: { pitch: 0.36 - 0.2 * dip, yaw: 0.1, roll: 0.08 }, ex: gsMixEx(EXW.weary, EXW.pain, dip) };
    A.armL = { w: [px - 0.03, 1.5 - 0.05 * dip, pz - 0.05], pole: [-0.3, -0.9, 0.5], pose: 'grip', over: true }; A.armR = { t: [0.2 + 0.1 * dip, -0.46 + 0.12 * dip, -0.25 - 0.13 * dip], pose: gsPoseMix('rest', 'open', dip), over: true }; return jAct(A); }
// ---- the healthy. path: [t, x, z] keys (they walk between them; the heading and the steps come from the path); look(t): 0..1 towards tg
function jPasser(t, o) { const Kx = o.path.map(k => [k[0], k[1]]), Kz = o.path.map(k => [k[0], k[2]]), at = v => [jKey(Kx, v), jKey(Kz, v)], a = at(t), lead = at(t + 0.2), prev = at(t - 0.2); let s = 0; { const n = 24, t0 = o.path[0][0]; let q = at(t0); for (let i = 1; i <= n; i++) { const r = at(lerp(t0, t, i / n)); s += Math.hypot(r[0] - q[0], r[1] - q[1]); q = r; } }
    const vx = lead[0] - prev[0], vz = lead[1] - prev[1], sp = Math.hypot(vx, vz) / 0.4, h = sp > 0.12 ? Math.atan2(vx, -vz) : o.h ?? 0, y = o.y ?? (Math.abs(a[0]) > JKERB ? 0.15 : 0), w = [a[0], y, a[1]], k = o.look ? o.look(t) : 0, tg = o.tg || [0, 0, 0]; let dh = Math.atan2(tg[0] - w[0], -(tg[2] - w[2])) - h; while (dh > Math.PI) dh -= TAU; while (dh < -Math.PI) dh += TAU; const c = jC(w), P = o.P || (o.P = gsLondoner(o.s, { sex: o.sex })), hand = o.hand ? o.hand(t) : 0;
    return { z: w[2], draw: (ctx, tt) => { if (c[2] < 1.2) return; const g = jP(w); ctx.save(); ctx.filter = 'blur(3px)'; ctx.fillStyle = 'rgba(30,14,22,0.42)'; ellipse(ctx, g[0] + 0.1 * g[2], g[1], 0.3 * g[2], 0.05 * g[2]); ctx.fill(); ctx.restore(); ctx.save(); ctx.translate(0, -w[1] * g[2]);
        gsActor(ctx, { X: c[0], Z: c[2], H: o.H || (o.sex === 'f' ? 1.63 : 1.77), h: h + clamp(dh, -1.2, 1.2) * k * 0.45 + JC.yaw, P, walk: { s: s + o.s, L: o.L || (o.sex === 'f' ? 0.58 : 0.7) }, lean: (o.lean || 0) + 0.12 * hand, head: { yaw: clamp(dh, -1.1, 1.1) * 0.6 * k, pitch: 0.1 * k + (o.pitch || 0) }, armL: o.armL ? o.armL(t) : {}, armR: hand > 0.02 ? { t: [lerp(0.05, 0.15, hand), lerp(-0.5, 0.05, hand), lerp(-0.2, 0.0, hand)], pose: 'flat', over: true } : {}, ex: gsMixEx({}, EXW.worry, k) }, JLt, tt); ctx.restore(); } }; }

const JQ5 = x => x * x * x * (x * (6 * x - 15) + 10);
// ---------------------------------------------------------------- C · the second man .. then the street opens (the stop, 5.625)
const CW = jPlace('walter', 5.625, 4.8, 3.0, -0.08);
shot(10 * BT, 16 * BT, (ctx, u, t) => { JAIR.vis = 95; JAIR.tower = false; const k = jE(5.35, 6.35, t, JQ5), k2 = jE(6.0, 7.5, t, x => x), th = jThump(t, CW, 1) * (1 - 0.6 * k), w = jPos(CW, t);
    jlAim({ p: [lerp(w[0] - 0.42, 4.9 + 0.15 * k2, k), 0, lerp(w[2] + 0.6, 4.0, k)], d: lerp(3.7, 6.4, k) - 0.45 * k2, f: lerp(1620, 1900, k), yaw: lerp(0.02, 0.36, k), eye: lerp(1.25, 1.75, k), sx: 540, sy: lerp(1400, 1330, k) + th * 8 });
    const A = jWalker('walter', t, {}, { walter: CW }); { const q = jE(4.95, 5.25, t); A.head.yaw = -0.6 * q; A.head.pitch = lerp(A.head.pitch, 0.08, q); A.ex = gsMixEx(A.ex, Object.assign({}, EXW.worry, { lookX: -0.5 }), q); }
    const tg = [5.0, 0, 3.4], items = [jItem(A), ...jPair(t, 3.35, 4.9, 0.2), jWallMan(t, 7.7), jStumble(t, 4.85, 7.7, 0.1, 6.0), jKerbMan(t, 11.6),
        jPasser(t, { s: 21, sex: 'f', path: [[3.5, 7.3, 11.6], [5.4, 6.7, 8.7], [6.3, 6.15, 7.0], [7.0, 5.85, 6.4], [7.8, 5.8, 6.2]], h: -0.4, look: v => jE(5.4, 5.8, v), hand: v => jE(6.1, 6.5, v), tg }),
        jPasser(t, { s: 12, sex: 'm', path: [[4, 7.0, 7.6], [8, 7.6, 13.4]], look: v => jPulse(v, 5.7, 6.1, 6.9, 7.3) * 0.9, tg: [3.5, 0, 4.7] }), jPasser(t, { s: 33, sex: 'm', path: [[4, -2.6, 9.6], [8, 1.7, 13.6]] }), jPasser(t, { s: 52, sex: 'm', path: [[4, 7.4, 19], [8, 7.0, 13.6]] }), jPasser(t, { s: 41, sex: 'f', path: [[4, 6.6, 13], [8, 7.2, 17.5]] }), jPasser(t, { s: 63, sex: 'm', path: [[4, -6.3, 14], [8, -6.5, 19.5]] }), jPasser(t, { s: 5, sex: 'f', path: [[4, -0.4, 17], [6, 0.4, 14.6], [8, 0.7, 14]], h: 0.2, look: v => jE(5.8, 6.4, v), tg })];
    jStreet(ctx, t, { cars: jCars(t).filter(c => !(c.x === 4.15 && c.z < 12)), items, bricks: 8, noPole: true }); jSlapDust(ctx, t, CW, 0.8); jShafts(ctx, t, 0.09); jAir(ctx, t, 1); }, { post: JPOST });
// ---------------------------------------------------------------- D · the title over the same emergency, seen from the road
const DW = jPlace('walter', 7.5, 1.05, 2.05, 0.2);
shot(16 * BT, 22 * BT, (ctx, u, t, dur) => { JAIR.vis = 95; JAIR.tower = true; const k = u / dur, kk = easeOut(clamp(k), 2), pw = jPos(DW, t);
    jlAim({ p: [0.5 + 0.22 * k, 0, pw[2] * 0.6 + 0.9], d: lerp(5.3, 4.9, kk), f: 1900, yaw: lerp(0.27, 0.19, k), eye: lerp(0.8, 1.3, kk), sx: 540, sy: 1640 });
    const A = jWalker('walter', t, {}, { walter: DW }), tg = [0, 0, 3.5]; A.head.yaw -= 0.35 * jPulse(t, 8.1, 8.4, 9.1, 9.5);
    const items = [jItem(A), ...jPair(t, -0.35, 4.6, 0.12, 7.5), jStumble(t, 1.5, 7.4, 0.05, 8.62), jPostMan(t, 5.65, 8.5, 0.1), jWallMan(t, 13.5),
        jPasser(t, { s: 21, sex: 'f', path: [[6.5, -2.7, 9.6], [8.0, -1.6, 7.4], [8.9, -1.25, 6.6], [9.6, -1.15, 6.4], [11, -1.1, 6.3]], h: 0.8, look: v => jE(7.6, 8.2, v), hand: v => jPulse(v, 8.0, 8.4, 9.4, 9.8), tg: [-0.7, 0, 4.2] }),
        jPasser(t, { s: 33, sex: 'm', path: [[6.5, 0.0, 14.5], [8.3, 0.3, 11.3], [9.2, 0.7, 9.4], [11, 1.0, 8.6]], look: v => jE(8.4, 8.8, v), tg: [2.7, 0, 8.4] }), jPasser(t, { s: 12, sex: 'm', path: [[6.5, -6.6, 7], [11, -6.3, 13]] }), jPasser(t, { s: 41, sex: 'f', path: [[6.5, 6.9, 10], [11, 7.0, 15.4]] }), jPasser(t, { s: 52, sex: 'm', path: [[6.5, -6.4, 17], [11, -6.7, 11]] }), jPasser(t, { s: 77, sex: 'f', path: [[6.5, -1.6, 19], [11, -2.4, 14.5]], look: () => 0.6, tg }) ];
    jStreet(ctx, t, { cars: jCars(t), items, bricks: 6 }); jSlapDust(ctx, t, DW, 0.8); jShafts(ctx, t, 0.09); jAir(ctx, t, 1); }, { post: JPOST });
