// ============================================================================
// THE TEN PLAGUES OF EGYPT · V5 · PLAGUES V and VI: LIVESTOCK and BOILS (25.075-32.239)
// Exodus 9:3-7: "a very grievous murrain ... upon the horses, upon the asses, upon the camels, upon the oxen, and upon
// the sheep"; 9:8-11: "Take to you handfuls of ashes of the furnace, and let Moses sprinkle it toward the heaven in the
// sight of Pharaoh ... and it became a boil breaking forth with blains upon man, and upon beast ... And the magicians
// could not stand before Moses because of the boils". Told with restraint: grief and discomfort, nothing graphic.
//
//  LB1 25.075-26.418  WIDE  the farmstead: Nakht's red ox buckles on the EVOLUTION boom; Nakht recoils, the staff
//                           falls on the clap (25.522), he lunges and drops to his knees by the duff (25.970); his wife
//                           Nebet runs out from the granaries, hand to her mouth. The camera pushes in with his fall.
//  LB2 26.418-27.761  CLOSE the yard: Nakht kneels at the ox's head and cradles it, stroking its cheek; their daughter
//                           Tiy clings to the family goat in the byre door, her mother's arm round her; the ox's eye
//                           closes on the clap (27.313); Nakht bows his forehead to it.
//  LB3 27.761-28.657  LOW WIDE the idle plough: the ard lies where it was dropped in a half-ploughed field, the yoke
//                           empty; a neighbour stands with an empty halter, his shoulders sink on the clap (28.209); far
//                           off a scribe walks the field edge counting the fallen herd on his tablet.
//  LB4 28.657-30.448  LOW   the brickyard kiln at dusk (plaque: BOILS): Moses throws the soot toward heaven on the
//                           downbeat, Aaron a beat later (29.105); the black cloud blooms, rolls out on the duff (29.552)
//                           and the camera cranes up after it over the yard toward Pharaoh's terrace.
//  LB5 30.448-31.343  MED   a street under falling ash: a mother rubs her stinging forearm and draws it in; a man hunches
//                           and grimaces at his shoulder; her son hides in her skirt; a tethered goat shudders (30.895).
//  LB6 31.343-32.239  OTS   Pharaoh's hall: past Moses and his staff, the magician Djedi cannot stand: his knee gives
//                           way (31.791), his bandaged arm clutched to his chest; Rensi turns away; the light through the
//                           clerestory goes cold as the storm of plague VII gathers (32.239).
// ============================================================================
'use strict';
const LB = {};
LB.T = { a: 25.0746, c1: 26.4179, c2: 27.7612, c3: 28.6567, c4: 30.4478, c5: 31.3433, b: 32.2388 };
LB.OFF = 25.0746 - 3.585;   // the V4 livestock shots in montage time: master = montage + OFF (boom, clap, duff align)
LB.CLAP = [25.522, 26.418, 27.313, 28.209, 29.105, 30.000, 30.895, 31.791];
LB.hit = (t, te, tau = 0.12, lead = 0.012) => { const u = t - (te - lead); return u >= 0 && u < tau * 6 ? Math.exp(-u / tau) : 0; };
LB.ramp = (t, a, b) => smooth(clamp((t - a) / (b - a)));
// a figure drawn into its own layer so it can throw one long ground shadow (QT.layer / QT.shadow)
LB.toFig = (nx, ny, ns) => p => [(p[0] - nx) / ns, (p[1] - ny) / ns];
LB.toScr = (nx, ny, ns) => p => [nx + p[0] * ns, ny + p[1] * ns];
LB.ease = (t, keys) => {   // a scalar through keyed values [[t, v], ...] (smooth per segment)
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) if (t < keys[i + 1][0]) return lerp(keys[i][1], keys[i + 1][1], smooth((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0])));
    return keys[keys.length - 1][1];
};
// ---------------------------------------------------------------- cost savers
// draw fn at resolution k (people in the middle distance: 1/k² of the paint cost), then scale it up (optionally soft:
// depth of field)
LB.lowres = function (ctx, k, fn, o = {}) {
    const R = o.R || [0, 0, W, H], w = Math.ceil((R[2] - R[0]) * k), h = Math.ceil((R[3] - R[1]) * k), c = pooled('LB_lowres' + (o.slot || 0), w, h), x = c.getContext('2d');
    const m = ctx.getTransform(); x.setTransform(m.a * k, m.b * k, m.c * k, m.d * k, (m.e - R[0]) * k, (m.f - R[1]) * k);
    fn(x);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; if (o.blur) ctx.filter = `blur(${o.blur}px)`;
    if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
    ctx.drawImage(c, 0, 0, w, h, R[0], R[1], R[2] - R[0], R[3] - R[1]); ctx.restore();
    return c;
};
// a layer's ground shadow (QT.shadow's geometry) computed at half resolution: the blur is the cost
LB.shadow = function (ctx, layer, gy, o = {}) {
    const k = 0.5, w = W * k, h = H * k, s = pooled('LB_shA', w, h), sx = s.getContext('2d');
    const sk0 = o.src || 1; sx.drawImage(layer, 0, 0, W * sk0, H * sk0, 0, 0, w, h); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = o.c || 'rgb(70,44,52)'; sx.fillRect(0, 0, w, h);
    const d = pooled('LB_shB', w, h), dx = d.getContext('2d'), kk = o.k ?? 0.22, sk = o.skew ?? 0.9, g = gy * k;
    dx.filter = `blur(${(o.blur ?? 5) * k}px)`; dx.setTransform(1, 0, -sk, -kk, sk * g, g + kk * g); dx.drawImage(s, 0, 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = o.a ?? 0.5; ctx.drawImage(d, 0, 0, w, h, 0, 0, W, H); ctx.restore();
};
// a big figure seen only inside the screen region R = [x0, y0, x1, y1]: drawn offscreen with R's right and bottom edges
// on the material clamp (P4.mat clamps paint boxes to W+400 / H+400), so the parts of its paint boxes beyond R (the
// legs below a close-up, the empty side) are never painted
LB.region = function (ctx, R, fn, k = 1) {
    // k < 1: also drawn at reduced resolution (the cost goes with k^2), R's corner still on the clamp
    const CW = W + 400, CH = H + 400, ox = CW - R[2] * k, oy = CH - R[3] * k, c = pooled('LB_region', CW, CH), x = c.getContext('2d');
    const m = ctx.getTransform(); x.setTransform(m.a * k, m.b * k, m.c * k, m.d * k, m.e * k + ox, m.f * k + oy);
    const r = fn(x);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(c, R[0] * k + ox, R[1] * k + oy, (R[2] - R[0]) * k, (R[3] - R[1]) * k, R[0], R[1], R[2] - R[0], R[3] - R[1]); ctx.restore();
    return r;
};
// a plain-walking pose: feet planted (the stance foot never slides), the root carried between them, a rise at
// mid-stance, the arms swinging against the legs. Step length L (figure units, sign = direction), step time T.
LB.walk = function (tt, t0, T, L, o = {}) {
    const u = Math.max(0, (tt - t0) / T), k = Math.floor(u), f = u - k, sg = Math.sign(L) || 1, w0 = o.w0 ?? 46;
    const stance = k * L, from = (k - 1) * L, to = (k + 1) * L, sw = lerp(from, to, smooth(f)), lift = -26 * Math.sin(Math.PI * f);
    const A = k % 2 === 0, fL = A ? [stance - sg * w0 * 0.2, 0] : [sw - sg * w0 * 0.2, lift], fR = A ? [sw + sg * w0 * 0.2, lift] : [stance + sg * w0 * 0.2, 0];
    const arm = Math.sin(Math.PI * (u + 0.5)) * (o.arm ?? 34);
    return { x: (k - 0.5 + f) * L, hipY: (o.hipY ?? -442) - 7 * Math.sin(Math.PI * f), lean: (o.lean ?? 0.05), legL: { f: fL }, legR: { f: fR }, swing: arm * (A ? 1 : -1) };
};

// ================================================================ LB1 the farmstead, wide
// the ox's lying pose (montage 5.0) gives the targets for Nakht's hands: computed once (a pure function of constants)
LB.oxT1 = function () {
    if (LB._oxT1) return LB._oxT1;
    const ox = 330, oy = 1262, os = 1.3, oo = { seed: 5, sick: 1 };
    const G = BEAST.geom('ox', QT.oxPose1(5.0), 5.0, oo);
    return LB._oxT1 = { neck: BEAST.toScreen(ox, oy, os, 'ox', 1, G.HT([-30, 40])), poll: BEAST.toScreen(ox, oy, os, 'ox', 1, G.HT([0, -6])) };
};
LB.N1 = { x: 840, y: 1250, s: 0.62 };
LB.nakhtPF1 = function (tt) {
    const m = tt - LB.OFF, N = LB.N1, F = LB.toFig(N.x, N.y, N.s), O = LB.oxT1();
    const stand = { fd: -1, yaw: -0.38, x: 150, lean: 0.05, armL: { w: [215, -330], hand: 'relax' }, armR: { w: [55, -560], hand: 'grip', bend: 1, front: true }, legL: { f: [98, 0] }, legR: { f: [192, 0] },
        head: { ex: { yaw: -0.3, browIn: 0.7, browUp: 0.35, lookY: 0.3, frown: 0.35 } } };
    // startle: he rears back onto the right foot (a step back), the free hand flies to his mouth
    const recoil = { fd: -1, yaw: -0.34, x: 176, lean: -0.14, shrug: 0.7, armL: { w: K => P4.add(K.face.mouth, [-6, 62]), hand: 'cover', bend: 1, front: true, fsU: 0.62, fsF: 0.86, ha: -0.1 }, armR: { w: [110, -560], hand: 'grip', bend: 1 }, legL: { f: [98, 0] }, legR: { f: [236, 0] },
        head: { dx: 6, ex: { yaw: -0.3, wide: 0.95, browUp: 1, browIn: 0.85, pitch: -0.1, jaw: 0.25 } } };
    const stepB = Object.assign({}, recoil, { legR: { f: [214, -26] } });
    // the staff goes: both hands open toward the animal, he lunges forward onto the left foot
    const drop = { fd: -1, yaw: -0.4, x: 118, lean: 0.2, bend: 0.1, shrug: 0.3, armL: { w: [-110, -420], hand: 'open', bend: 1 }, armR: { w: [-70, -380], hand: 'open', bend: 1, front: true }, legL: { f: [52, 0] }, legR: { f: [214, 0] },
        head: { ex: { yaw: -0.38, wide: 0.6, jaw: 0.4, browUp: 0.9, browIn: 1, lookY: 0.45 } } };
    const stepF = Object.assign({}, drop, { legL: { f: [80, -30] } });
    const kneel = { fd: -1, yaw: -0.4, hipY: -214, lean: 0.42, bend: 0.3, armL: { w: F(P4.add(O.poll, [10, 6])), hand: 'open', bend: 1 }, armR: { w: F(P4.add(O.neck, [10, 0])), hand: 'open', bend: 1, front: true },
        legL: { f: [130, 0], bend: 1, kneel: true }, legR: { f: [180, 0], bend: 1, kneel: true }, head: { ex: { yaw: -0.4, browIn: 1, browUp: 0.75, jaw: 0.25, tear: 0.6, frown: 0.5, pitch: 0.3, lookY: 0.5 } } };
    return HU.seq([[3.585, stand], [3.64, stepB], [3.72, recoil], [3.98, recoil], [4.07, stepF], [4.16, drop], [4.42, drop], [4.85, kneel]], m);
};
// Nebet: out from between the granaries at a half run, stops dead, hand to her mouth, the other clutching her dress
LB.N1b = { x: 770, y: 1104, s: 0.4 };
LB.nebetPF1 = function (tt) {
    const walk = u => ({ fd: -1, yaw: -0.3, x: 60 - 90 * u, lean: 0.12, armL: { w: [40 - 80 * u, -420], hand: 'relax' }, armR: { w: [-40 - 70 * u, -440], hand: 'relax', bend: 1 },
        legL: { f: [10 - 100 * u, 0] }, legR: { f: [60 - 90 * u, 0] }, head: { ex: { yaw: -0.3, browIn: 0.5, browUp: 0.6, lookX: -0.4 } } });
    const stop = { fd: -1, yaw: -0.36, x: -44, lean: -0.08, shrug: 0.6, armL: { w: [-30, -500], hand: 'fist', bend: 1, front: true }, armR: { w: K => P4.add(K.face.mouth, [-4, 58]), hand: 'cover', bend: -1, front: true, fsU: 0.62, fsF: 0.86 },
        legL: { f: [-92, 0] }, legR: { f: [-20, 0] }, head: { ex: { yaw: -0.34, wide: 0.9, browUp: 1, browIn: 0.9, lookX: -0.5, lookY: 0.3, jaw: 0.2 } } };
    const still = Object.assign({}, stop, { lean: 0.04, head: { ex: { yaw: -0.36, browUp: 0.9, browIn: 1, lookX: -0.45, lookY: 0.4, squint: 0.3, tear: 0.5 } } });
    const strideL = { legL: { f: [-40, -24] } }, strideR = { legR: { f: [10, -22] } };
    return HU.seq([[25.0, walk(0)], [25.12, Object.assign(walk(0.3), strideL)], [25.24, walk(0.55)], [25.36, Object.assign(walk(0.78), strideR)], [25.5, stop], [25.9, stop], [26.3, still]], tt);
};
LB.shot1 = function (ctx, t, lt) {
    const LS = QT.LS, Lw = LS.Lw, m = t - LB.OFF;
    // the camera follows his fall: a push toward the man and the animal as he drops (motivated, eased)
    const push = LB.ramp(t, 25.78, 26.4), z = 1.0 + 0.012 * lt + 0.05 * push, cx = 560 + 40 * push, cy = 1140;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(QT.farmBG(), -60 - lt * 8, 0);
    for (let i = 0; i < 4; i++) W4.vulture(ctx, 360 + i * 150, 420 + (i % 2) * 60, 0.36 + i * 0.04, t + i * 1.7, 3 + i, 'rgba(70,48,52,0.7)');
    QT.farmHerd(ctx, m);
    // Nebet in the middle distance, in front of the granaries (her own ground shadow)
    { const B = LB.N1b; P4.contact(ctx, B.x - 30, B.y + 2, 70, 10, 0.4);
      LB.lowres(ctx, 0.7, lx => QT.humanLive(lx, B.x, B.y, B.s, C4.nebet, LB.nebetPF1, LS, t, { live: { seed: 3.1 } }), { slot: 'n1', R: [600, 620, 960, 1170] }); }
    W4.haze(ctx, 980, 1180, '#e8d0a6', 0.1);
    W4.tufts(ctx, 0, 1150, W, 1300, 26, 4, '#8a7a40', t, 0.4);
    // the group: the ox in front, Nakht behind it, in one layer that throws one long shadow
    const [Lc, lx] = QT.layer('LB1', ctx);
    const oxP = QT.oxPose1(m), ox = 330, oy = 1262, os = 1.3, oo = { seed: 5, sick: 1, L: LS.L, rim: 'rgba(255,232,190,0.9)', lid: 0.35 + 0.3 * clamp((m - 4.5) / 0.6) };
    BEAST.draw(lx, ox, oy, os, 'ox', 'red', oxP, t, oo);
    const N = LB.N1, held = m < 4.033;
    if (!held) {   // the staff tips over away from him and bounces once
        const u = m - 4.033, ang = Math.min(1.42, 0.12 + u * u * 10), bounce = u > 0.37 ? Math.exp(-(u - 0.37) / 0.08) * Math.sin((u - 0.37) * 40) * 0.06 : 0;
        const base = [N.x + 190 * N.s + u * 40, N.y + 4], L = 540 * N.s, tip = [base[0] + Math.sin(ang - bounce) * L, base[1] - Math.cos(ang - bounce) * L];
        W4.staff(lx, tip, base, Lw, N.s, { crook: false });
    }
    QT.humanLive(lx, N.x, N.y, N.s, C4.nakht, LB.nakhtPF1, LS, t, { live: { seed: 1.7 },
        props: (c, K, arms, stage) => {
            if (stage !== 'back' || !held) return;
            const A = arms.R, h = A.Wr, d = [Math.cos(A.ang + Math.PI / 2), Math.sin(A.ang + Math.PI / 2)];
            W4.staff(c, P4.add(h, P4.mul(d, -100)), P4.add(h, P4.mul(d, 470)), Lw, 1, { crook: true });
        } });
    LB.shadow(ctx, Lc, oy, { a: 0.42, k: 0.2, skew: 1.1, blur: 6 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore();
    // dust: the knees hit (on the boom), the hind end drops (on the duff), Nakht's knees
    W4.dust(ctx, ox + 260, oy, 1.1, t, 25.11, 31, '#dcbc8c', { n: 12, life: 1.3 });
    W4.dust(ctx, ox - 130, oy, 1.4, t, 25.970, 32, '#dcbc8c', { n: 18, life: 1.8, spread: 1.6 });
    W4.dust(ctx, ox + 60, oy, 1.2, t, 26.0, 33, '#e2c498', { n: 14, life: 1.6, spread: 1.4 });
    W4.dust(ctx, N.x + 90, N.y, 0.7, t, 26.3, 34, '#e2c498', { n: 8, life: 1.2 });
    // foreground: the trough, a sheep lying, a jar and a basket, tufts
    W4.trough(ctx, -60, 1640, 430, 1.1, Lw, t);
    BEAST.draw(ctx, 600, 1700, 1.05, 'sheep', 'wool', BEAST.lerpPose(BK.lie, BK.rest, 0.8), t + 2.1, { seed: 51, sick: 1, L: LS.L, rim: 'rgba(255,232,190,0.7)', lid: 0.85, dir: -1 });
    W4.jar(ctx, 1000, 1780, 1.6, Lw, { c: '#b0623a', band: 'rgba(60,90,120,0.8)' });
    W4.basket(ctx, 840, 1830, 1.5, Lw, 3, { fill: '#9a8040' });
    W4.tufts(ctx, 0, 1720, W, 1920, 18, 11, '#7a6a34', t, 0.5);
    ctx.restore();
};

// ================================================================ LB2 the yard, close
LB.Y = (function () {
    const ox = -150, oy = 1300, os = 2.05, oxP = Object.assign({}, BK.rest, { ha: 0.02 }), oo = { seed: 5, sick: 1, breathRate: 1.1 };
    return { ox, oy, os, oxP, oo };
})();
LB.yT = function () {
    if (LB._yT) return LB._yT;
    const Y = LB.Y, G = BEAST.geom('ox', Y.oxP, 26.5, Y.oo);
    const poll = BEAST.toScreen(Y.ox, Y.oy, Y.os, 'ox', 1, G.HT([30, -8])), cheek = BEAST.toScreen(Y.ox, Y.oy, Y.os, 'ox', 1, G.HT([84, 84])), jaw = BEAST.toScreen(Y.ox, Y.oy, Y.os, 'ox', 1, G.HT([40, 120]));
    const crest = BEAST.toScreen(Y.ox, Y.oy, Y.os, 'ox', 1, G.HT([-34, 10]));
    return LB._yT = { poll, cheek, jaw, crest, nx: poll[0] + 300, ny: Y.oy - 40, ns: 0.98 };
};
// a hand that holds on to the hide: fingers curled round the neck (between cup and grip), tightening as he bows
LB.CLUTCH = [HU.handBlend('cup', 'grip', 0.45), HU.handBlend('cup', 'grip', 0.8)];
LB.nakhtPF2 = function (tt) {
    const Y = LB.yT(), F = LB.toFig(Y.nx, Y.ny, Y.ns);
    const bow = smooth(clamp((tt - 27.36) / 0.4));
    // his right hand strokes the ox's cheek (slow, uneven); the left holds the crest of its neck behind the horns and
    // tightens its hold as the eye closes; the chest heaves in sobs
    const st = 0.5 - 0.5 * Math.cos(TAU * clamp((tt - 26.42) / 0.95) * 1.0), sob = Math.max(0, Math.sin(TAU * (tt - 26.55) / 0.62)) ** 3 * (1 - bow * 0.5);
    const cheek = P4.add(P4.v(Y.cheek, Y.jaw, 0.25 + 0.5 * st), [6, -6 + 8 * st]);
    return { fd: -1, yaw: -0.42, hipY: -214, lean: 0.4 + bow * 0.26, bend: 0.3 + bow * 0.25, shrug: 0.5 * sob, breath: 0.6 * sob,
        armL: { w: F(P4.add(Y.crest, [26 - 6 * bow, -30 + 8 * bow])), hand: HU.handBlend(LB.CLUTCH[0], LB.CLUTCH[1], bow), bend: 1, ha: 0.55 },
        armR: { w: F(cheek), hand: 'cup', bend: 1, front: true, ha: 0.3 - 0.25 * st },
        legL: { f: [120, 0], bend: 1, kneel: true }, legR: { f: [170, 0], bend: 1, kneel: true },
        head: { dx: -6, ex: { yaw: -0.42, browIn: 1, browUp: 0.75 - 0.2 * bow, squint: 0.45 + bow * 0.45, tear: 1, stream: 0.6 + bow * 0.3, frown: 1, press: 0.25 + 0.35 * sob, jaw: 0.12 * (1 - sob) - bow * 0.05, pitch: 0.3 + bow * 0.38, lookY: 0.5 } } };
};
LB.tiy2 = { x: 360, y: 905, s: 0.46 };
LB.tiyPF2 = tt => ({ fd: -1, yaw: -0.3, lean: 0.24, bend: 0.15, shrug: 0.2 * Math.max(0, Math.sin(TAU * (tt - 26.7) / 0.7)) ** 4,
    armL: { w: [-210, -330], hand: 'relax', bend: 1 }, armR: { w: [-150, -360], hand: 'cover', front: true, bend: 1, ha: 0.4 }, legL: { f: [-40, 0] }, legR: { f: [30, 0] },
    head: { dx: -6, dy: 4, ex: { yaw: -0.36, browIn: 0.95, browUp: 0.65, squint: 0.55 + 0.3 * LB.ramp(tt, 27.3, 27.6), tear: 0.9, stream: 0.4, pitch: 0.28 + 0.06 * LB.ramp(tt, 27.3, 27.7) } } });
// Nebet in the dark doorway behind her daughter: one arm round the girl, her other hand at her own throat
LB.neb2 = { x: 218, y: 893, s: 0.5 };
LB.nebetPF2 = function (tt) {
    const T = LB.tiy2, B = LB.neb2, K = HU.skel(C4.tiy, HU.pose(LB.tiyPF2(tt)), tt), sh = [T.x + K.S.shL[0] * T.s, T.y + K.S.shL[1] * T.s];
    const F = LB.toFig(B.x, B.y, B.s), lean = LB.ramp(tt, 26.5, 27.1);
    return { fd: 1, yaw: 0.32, lean: 0.08 + 0.1 * lean, bend: 0.06, armR: { w: F(P4.add(sh, [6, 10])), hand: 'open', bend: -1, front: true, ha: 0.5 },
        armL: { w: K2 => P4.add(K2.face.chin, [-14, 60]), hand: 'fist', bend: 1, front: true, fsU: 0.7, fsF: 0.86 },
        legL: { f: [-40, 0] }, legR: { f: [34, 0] }, head: { ex: { yaw: 0.36, pitch: 0.2 + 0.1 * lean, browIn: 1, browUp: 0.8, squint: 0.35, tear: 0.6, lookX: 0.45, lookY: 0.55, press: 0.4 } } };
};
// the LB2 ox as cached paintings: world box B, supersampled q (the camera pushes in up to 1.09)
LB.OXB = [-300, 560, 1180, 1760];
LB.oxSprite2 = function (lid) {
    const B = LB.OXB, q = 1.12, Y = LB.Y;
    return W4.cache('LB_ox2_' + lid, Math.ceil((B[2] - B[0]) * q), Math.ceil((B[3] - B[1]) * q), x => {
        x.setTransform(q, 0, 0, q, -B[0] * q, -B[1] * q);
        BEAST.draw(x, Y.ox, Y.oy, Y.os, 'ox', 'red', Y.oxP, 26.9, Object.assign({}, Y.oo, { lid, L: QT.LS.L, rim: 'rgba(255,232,190,0.9)' }));
    });
};
LB.oxDraw2 = function (c, t, lid) {
    const B = LB.OXB, Y = LB.Y, L = [0.5, 0.75, 1], f = clamp((lid - 0.5) / 0.5) * 2, i = Math.min(1, Math.floor(f)), u = f - i;
    const br = 0.006 * Math.sin(TAU * 0.55 * (t - 26.4)) * (1 - LB.ramp(t, 27.35, 27.75)), bx = Y.ox + 240, by = Y.oy;
    c.save(); c.translate(bx, by); c.scale(1, 1 + br); c.translate(-bx, -by);
    const draw = (k, a) => { if (a <= 0.002) return; c.globalAlpha = a; c.drawImage(LB.oxSprite2(L[k]), B[0], B[1], B[2] - B[0], B[3] - B[1]); };
    draw(i, 1); if (u > 0.002) draw(i + 1, u);
    c.restore();
};
LB.shot2 = function (ctx, t, lt) {
    const LS = QT.LS, Lw = LS.Lw, Y = LB.Y, YT = LB.yT();
    // a slow push onto Nakht as he bows (motivated by the eye closing)
    const z = 1.04 + 0.05 * smooth(clamp(lt / 1.34)), cx = 700, cy = 980;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(QT.yardBG(), -40 - lt * 5, 0);
    // the doorway pair (Nebet in the dark of the byre, Tiy hugging the goat at the threshold): drawn at 0.7 (they are
    // across the yard), one layer, one shadow
    const k2 = 0.7, Tc = LB.lowres(ctx, k2, tx => {
        const B = LB.neb2;
        QT.humanLive(tx, B.x, B.y, B.s, C4.nebet, LB.nebetPF2, QT.lit(-0.62, '#c89a6a', '#1e1218', '#ffe6bc', { rimK: 0.95 }), t, { live: { seed: 4.4, gazeAmt: 0.4 } });
        // the doorway's darkness falls over her lower body (she stands inside)
        tx.save(); tx.globalCompositeOperation = 'source-atop'; tx.fillStyle = lg(tx, 90, 0, 330, 0, [[0, 'rgba(18,10,8,0.55)'], [0.7, 'rgba(18,10,8,0.25)'], [1, 'rgba(18,10,8,0)']]); tx.fillRect(90, 560, 220, 320); tx.restore();
        const T = LB.tiy2, gs = T.s * 1.92, gx = T.x - 312 * T.s, gy = T.y, TM = tx.getTransform();
        QT.humanLive(tx, T.x, T.y, T.s, C4.tiy, LB.tiyPF2, LS, t, { live: { seed: 2.2, gazeAmt: 0.3 },
            props: (c, K, arms, st) => { if (st === 'back') { c.save(); c.setTransform(TM); BEAST.draw(c, gx, gy, gs, 'goat', 'goatpied', BEAST.lerpPose(BK.stand, BK.headLow, 0.3), t, { seed: 4, L: LS.L, rim: 'rgba(255,232,196,0.7)' }); c.restore(); } } });
    }, { slot: 'k7' });
    LB.shadow(ctx, Tc, LB.tiy2.y, { a: 0.3, k: 0.16, skew: 0.9, blur: 5, src: k2 });
    // the ox lies close to camera with its head on the ground; Nakht kneels behind its head and cradles it. The ox is a
    // cached painting (three lid states, cross-faded as the eye closes on the clap); its breath is a slow swell of the
    // barrel that stops after the eye has closed
    const [Lc, lx] = QT.layer('LB2', ctx);
    const lid = 0.5 + 0.5 * smooth(clamp((t - 27.30) / 0.3));
    const LM = lx.getTransform();
    QT.humanLive(lx, YT.nx, YT.ny, YT.ns, C4.nakht, LB.nakhtPF2, LS, t, { live: { seed: 1.7, gazeAmt: 0.25, blinkK: 0.6 },
        props: (c, K, arms, st) => { if (st === 'back') { c.save(); c.setTransform(LM); LB.oxDraw2(c, t, lid); c.restore(); } } });
    LB.shadow(ctx, Lc, Y.oy, { a: 0.4, k: 0.14, skew: 0.9, blur: 8 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore();
    // foreground: the yoke he will not use again, fodder, a water jar and bowl, a basket
    W4.yoke(ctx, 560, 1640, 1.35, -0.08, Lw);
    W4.sheaves(ctx, 120, 1900, 1.5, 3, Lw, 7);
    W4.jar(ctx, 1010, 1900, 2.2, Lw, { c: '#a85a32', band: 'rgba(40,70,100,0.75)' });
    P4.paint(ctx, [700, 1700, 960, 1840], [P4.path([[720, 1760], [740, 1800], [830, 1812], [920, 1800], [940, 1760]], true, 0.4)], '#a65c36', W4.look(Lw, { tex: 'plaster', texA: 0.4, core: 0.6, coreBlur: 10 }), a => { a.fillStyle = '#5a6a6a'; a.beginPath(); a.ellipse(830, 1762, 104, 14, 0, 0, TAU); a.fill(); a.fillStyle = 'rgba(255,240,220,0.35)'; a.beginPath(); a.ellipse(800, 1760, 40, 4, 0, 0, TAU); a.fill(); });
    W4.basket(ctx, 90, 1880, 1.7, Lw, 5, { fill: '#9a8040' });
    ctx.restore();
};

// ================================================================ LB3 the empty yoke: a wide of the field, then his face
// A ground plane in true perspective (horizon hy, focal length f, eye height hc in metres). The furrows run across the
// frame and were ploughed row by row from the horizon toward us; the ard stopped half way along its row and still
// stands in the furrow. Nakht has unhitched the yoke and carries it on his shoulder: there is nothing left to pull it.
// His oxen lie along the hoof prints as if asleep. Nebet and Tiy come up behind him out of the low sun.
//  LB3a 27.761-28.209 WIDE   eye level: the man, the plough, the lying herd; the yoke settles on his shoulder
//  LB3b 28.209-28.657 MED CU on the clap: his face, the grief held back; a swallow; Nebet's hand on his arm (28.40),
//                            he shuts his eyes and leans his head a little toward her
LB.LF = QT.lit(-0.72, '#ffcf98', '#3a2632', '#ffe0b0', { rimK: 0.95, rimA: 0.7 });
LB.F3 = { hy: 760, f: 900, hc: 1.5, zp: 3.15, row: 0.42, share: 470, ps: 1.08 };
LB.yZ = Z => LB.F3.hy + LB.F3.f * LB.F3.hc / Z;
LB.SUN3 = [118, 668];
LB.T3 = 28.2090;
LB.fieldBG = function () {
    const Lw = LB.LF.Lw, F = LB.F3, hy = F.hy;
    return W4.cache('LB_field', W + 160, H, (x, w, h) => {
        x.translate(80, 0);
        // late sun low on the left behind a veil of haze
        W4.sky(x, -80, 0, W + 160, hy + 8, [[0, '#7c7e94'], [0.42, '#b89e94'], [0.8, '#e8bf94'], [1, '#f6d8a6']], { wash: 0.35, sun: [LB.SUN3[0], LB.SUN3[1], 50, '#fff0c8', 0.95] });
        x.drawImage(W4.cloudField('LB_fHi', W + 160, 380, 23, { oct: [[480, 60, 0.5], [190, 26, 0.3], [70, 12, 0.2]], env: v => 0.7 + 0.45 * Math.sin(v * Math.PI), th: 0.52, soft: 0.16, sun: [200, 560], off: 30, light: '#fdeed6', base: '#d2bca8', shade: '#9a8c96', amb: 0.55, edgeK: 1.0, thickK: 0.8, alpha: 0.72 }), -80, 80);
        x.drawImage(W4.streaks('LB_fS', W + 160, 260, 7, '#f8e4c0', 0.5), -80, hy - 270);
        // far: a village on a rise, a temple pylon, palms, all in haze
        x.save(); x.fillStyle = 'rgba(188,160,136,1)';
        for (let i = 0; i < 11; i++) { const bx = -60 + i * 104 + (i % 3) * 14, bh = 14 + (i * 29 % 24); x.fillRect(bx, hy - bh, 66 + (i % 3) * 18, bh + 3); }
        x.restore();
        W4.pylon(x, 930, hy + 2, 0.15, Lw, { c: '#c8ae90' });
        for (let i = 0; i < 12; i++) { const px = -50 + i * 100 + (i * 37 % 44); x.save(); x.globalAlpha = 0.62; W4.palm(x, px, hy + 4, 0.18 + (i % 3) * 0.04, 200 + i, 0, { L: Lw, noDates: true, frond: '#7a8a5c', trunk: '#9a8468' }); x.restore(); }
        W4.fade(x, -80, hy - 200, W + 160, 208, '#ecd0a6', 0.5);
        // the field
        W4.ground(x, -80, hy, W + 160, h, '#c6a67e', '#8c6a48', 41, { pebbles: 70, prints: 0 });
        x.fillStyle = lg(x, 0, hy - 3, 0, hy + 36, [[0, 'rgba(246,220,178,0.95)'], [1, 'rgba(246,220,178,0)']]); x.fillRect(-80, hy - 3, W + 160, 39);
        // the ploughed rows, far to near; the near face of each ridge is in shade (the sun is behind), its crest lit
        const rows = []; for (let Z = F.zp; Z < 48; Z += F.row) rows.push(Z);
        for (let k = rows.length - 1; k >= 0; k--) {
            const Z = rows[k], y = LB.yZ(Z), sp = y - LB.yZ(Z + F.row), hR = sp * 0.8, m = clamp((Z - 3) / 30) ** 0.6;
            const xr = k === 0 ? F.share - 10 : W + 80, step = Math.max(4, Math.min(22, sp * 0.45));
            const top = [];
            for (let xx = -80; xx <= xr + 0.1; xx += step) top.push([xx, y - hR + fbm(xx * 0.8 / Math.max(sp, 2) + k * 3.7, k) * hR * 0.28]);
            x.beginPath(); x.moveTo(top[0][0], top[0][1]); for (const p of top) x.lineTo(p[0], p[1]);
            if (k === 0) { x.lineTo(xr + 40, y - hR * 0.2); x.lineTo(xr + 50, y + sp * 0.3); } else x.lineTo(xr, y + sp * 0.3);
            x.lineTo(-80, y + sp * 0.3); x.closePath();
            x.fillStyle = lg(x, 0, y - hR, 0, y + sp * 0.3, [[0, col(mix('#a47c56', '#d6b892', m))], [0.3, col(mix('#6c4c34', '#c6a886', m))], [1, col(mix('#3a281c', '#b89c7a', m))]]);
            x.fill();
            x.strokeStyle = col(mix('#ffdcaa', '#f2dab2', m), 0.85 - 0.45 * m); x.lineWidth = Math.max(0.7, sp * 0.07);
            x.beginPath(); top.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke();
            if (sp > 7) { const r = rngFrom(300 + k);
                for (let xx = -80 + r() * sp; xx < xr; xx += sp * (0.45 + r() * 0.8)) {
                    const rx = sp * (0.1 + r() * 0.14), yy = y - hR * (0.15 + r() * 0.6);
                    x.fillStyle = col(mix('#4a3222', '#b09070', m), 0.75); x.beginPath(); x.ellipse(xx, yy, rx, rx * 0.6, 0, 0, TAU); x.fill();
                    x.fillStyle = col(mix('#f2c88e', '#e8d0a8', m), 0.5); x.beginPath(); x.ellipse(xx - rx * 0.2, yy - rx * 0.3, rx * 0.6, rx * 0.22, 0, 0, TAU); x.fill(); } }
        }
        // the unploughed stubble in front (and beyond the share in its own row), with green shoots of the new crop
        { const r = rngFrom(77), y0 = LB.yZ(F.zp), sp0 = y0 - LB.yZ(F.zp + F.row); x.lineCap = 'round';
          for (let i = 0; i < 1500; i++) { const u = r() ** 1.25, yy = lerp(y0 - sp0 * 0.62, h, u), xx = -80 + r() * (W + 160), g = r() < 0.24, a = r(), b = r();
            if (xx < F.share + 30 && yy < y0 + sp0 * 0.32) continue;
            const s = (yy - hy) / 300;
            x.strokeStyle = g ? 'rgba(104,138,58,0.75)' : 'rgba(204,174,112,0.78)'; x.lineWidth = 0.55 * s + 0.3;
            x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + (a - 0.5) * 5 * s, yy - (4 + b * 7) * s); x.stroke(); } }
        // the plough's furrow ends at the share: hoof prints lead on toward where the oxen fell
        { const y0 = LB.yZ(F.zp) + 4; x.fillStyle = 'rgba(70,46,32,0.4)';
          for (let i = 0; i < 9; i++) { const xx = F.share + 150 + i * 62, s = 7; x.beginPath(); x.ellipse(xx - s * 0.6, y0 + (i % 2) * 8, s * 0.55, s * 0.28, 0.3, 0, TAU); x.fill(); x.beginPath(); x.ellipse(xx + s * 0.6, y0 + (i % 2) * 8, s * 0.55, s * 0.28, -0.3, 0, TAU); x.fill(); } }
        x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = lg(x, 0, 1480, 0, 1920, [[0, 'rgba(120,90,110,0)'], [1, 'rgba(78,56,76,0.75)']]); x.fillRect(-80, 1480, W + 160, 440); x.restore();
    });
};
// the ard of the tomb paintings, side on and facing +x: a pointed sole with a bronze tip sunk in the furrow, two stilts
// raking back to the handles, a beam lashed at the heel running forward to the yoke; origin = the heel on the ground
LB.plough = function (ctx, x, y, s, Lw) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    P4.contact(ctx, 70, 6, 230, 12, 0.55);
    const look = W4.look(Lw, { tex: 'wood', texA: 0.5, texS: 0.7, core: 0.6, coreBlur: 6, hi: 0.5, hiBlur: 3, inkW: 1.2 }), box = [-240, -360, 460, 40];
    P4.paint(ctx, box, [P4.limb([[16, -26], [-70, -170], [-136, -306]], u => 8 - 2.5 * u, { n: 18 }), P4.limb([[-148, -300], [-118, -318]], () => 5.5, { n: 6 })], '#5c4028', Object.assign({}, look, { core: 0.85 }));
    const beam = P4.limb([[-26, -66], [120, -54], [280, -32], [404, -14]], u => 10 - 3 * u, { n: 36 });
    const sole = P4.path([[-34, -6], [-22, -30], [60, -26], [150, -10], [198, 10], [130, 12], [-30, 6]], true, 0.35);
    const stilt = P4.limb([[-8, -22], [-96, -168], [-176, -296]], u => 9 - 3 * u, { n: 18 }), grip = P4.limb([[-192, -290], [-160, -312]], () => 6, { n: 6 }), bar = P4.limb([[-118, -200], [-84, -204]], () => 4.5, { n: 4 });
    P4.paint(ctx, box, [beam, sole, stilt, grip, bar], '#8a6440', look, a => {
        a.fillStyle = '#5a5450'; a.beginPath(); a.moveTo(150, -10); a.lineTo(200, 10); a.lineTo(140, 10); a.closePath(); a.fill();
        a.strokeStyle = 'rgba(214,190,140,0.9)'; a.lineWidth = 3; for (let k = 0; k < 6; k++) { a.beginPath(); a.moveTo(-34 + k * 6, -84); a.lineTo(-24 + k * 6, -44); a.stroke(); }
        a.strokeStyle = 'rgba(70,50,30,0.5)'; a.lineWidth = 1; for (let k = 0; k < 6; k++) { a.beginPath(); a.moveTo(-31 + k * 6, -84); a.lineTo(-21 + k * 6, -44); a.stroke(); }
    });
    // the earth turned up over the tip where it stopped
    ctx.fillStyle = 'rgba(84,58,38,0.95)'; ctx.beginPath(); ctx.ellipse(196, 8, 50, 16, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(240,200,146,0.5)'; ctx.beginPath(); ctx.ellipse(186, -3, 30, 5, -0.1, 0, TAU); ctx.fill();
    ctx.restore();
};
// the pair yoke (W4.yoke's beam and neck bows, without its ground contact) carried on the near shoulder, its longer arm
// behind him: local origin = the underside of the beam at its middle, +x = the way he faces; it rests on the shoulder at
// local x = YK.rest, the near hand holds it down in front (figure units)
LB.YK = { rest: 140, top: 18, ang: 0.08, sc: 1.08 };
LB.yokeAt = (K, lx, ly, fd = 1) => { const Y = LB.YK, sh = fd > 0 ? K.S.shL : K.S.shR, a = Y.ang * fd, c = Math.cos(a), s = Math.sin(a);
    const X = (lx - Y.rest) * fd; return [sh[0] + (c * X - s * ly) * Y.sc, sh[1] + Y.top + (s * X + c * ly) * Y.sc]; };
LB.yoke = function (c, K, Lw, fd = 1) {
    const Y = LB.YK, o = LB.yokeAt(K, 0, 0, fd);
    c.save(); c.translate(o[0], o[1]); c.rotate(Y.ang * fd); c.scale(Y.sc * fd, Y.sc); c.translate(0, 17);
    const beam = P4.limb([[-290, -10], [-150, -26], [0, -32], [150, -26], [290, -10]], u => 15 - 4 * Math.abs(u - 0.5), { n: 40 });
    const bow = cx => P4.limb(Array.from({ length: 13 }, (_, k) => { const a = Math.PI * k / 12; return [cx - Math.cos(a) * 46, -22 + Math.sin(a) * 52]; }), () => 6, { n: 40 });
    P4.paint(c, [-330, -80, 330, 60], [bow(-150), bow(150)], '#7a5836', W4.look(Lw, { tex: 'wood', texA: 0.45, core: 0.55, coreBlur: 4, hi: 0.4, hiBlur: 2, inkW: 1 }));
    P4.paint(c, [-330, -80, 330, 60], [beam], '#8a643c', W4.look(Lw, { tex: 'wood', texA: 0.55, texS: 0.7, core: 0.6, coreBlur: 6, hi: 0.5, hiBlur: 3, inkW: 1.1 }), a => {
        a.strokeStyle = 'rgba(214,190,140,0.9)'; a.lineWidth = 3.5; for (let k = 0; k < 6; k++) { a.beginPath(); a.moveTo(-18 + k * 7, -50); a.lineTo(-24 + k * 7, -12); a.stroke(); }
        a.strokeStyle = 'rgba(70,50,30,0.5)'; a.lineWidth = 1; for (let k = 0; k < 6; k++) { a.beginPath(); a.moveTo(-15 + k * 7, -50); a.lineTo(-21 + k * 7, -12); a.stroke(); }
    });
    c.restore();
};
// the herd where it fell along the hoof prints, lying as if asleep (eyes shut, still): one sprite, made once
LB.OX3 = [[430, 13, 'black', BK.lie, 1, 63], [600, 8.2, 'dun', BK.rest, -1, 62], [1010, 5.6, 'piebald', BK.rest, -1, 61]];
LB.oxen3 = function () {
    const LF = LB.LF;
    return W4.cache('LB_oxen3', W + 160, 520, x => {
        x.translate(80, -700);
        for (const [ox, Z, coat, pose, dir, seed] of LB.OX3) BEAST.draw(x, ox, LB.yZ(Z), 3.4 / Z, 'ox', coat, pose, 27.9, { seed, lid: 1, dir, L: LF.L, rim: 'rgba(255,230,190,0.7)', breathRate: 0.01 });
    });
};
// Nakht, wide: he has lifted the yoke off the plough's pole and turned for home into the low sun; it settles on his
// shoulder (a hitch), then he looks back over his shoulder at the herd
LB.N3 = { x: 790, y: LB.yZ(1.95), s: 0.87 };
LB.nakhtPF3a = function (tt) {
    const u = clamp((tt - 27.76) / 0.2), hitch = Math.sin(Math.PI * u) * (1 - u) * 2.2, back = LB.ramp(tt, 27.96, 28.2);
    return { fd: -1, yaw: -0.34, lean: 0.05, bend: 0.1, shrug: 0.12 + 0.3 * hitch - 0.1 * back, breath: 0.4,
        armR: { w: K => LB.yokeAt(K, LB.YK.rest + 66, 40, -1), hand: 'grip', bend: -1, front: true, pin: true },
        armL: { w: [-44, -352], hand: 'relax', bend: 1, behind: true },
        legL: { f: [-44, 0] }, legR: { f: [40, 0] },
        head: { ex: { yaw: -0.36 + 0.3 * back, pitch: 0.2 - 0.1 * back, lookX: -0.2 + 0.85 * back, lookY: 0.45 - 0.3 * back, browIn: 0.85, browUp: 0.5 + 0.15 * back, press: 0.45, frown: 0.3, squint: 0.2, tear: 0.25 } } };
};
// Nebet and Tiy, coming up behind him out of the sun: a quick walk, the mother's hand on the girl's shoulder
LB.TY3 = { x: 150, y: LB.yZ(5.5), s: 0.31 };
LB.B3 = { x: 76, y: LB.yZ(5.2), s: 0.33 };
LB.tiyPF3 = function (tt) {
    const w = LB.walk(tt, 27.42, 0.3, 80, { w0: 30, arm: 20 });
    return { fd: 1, yaw: 0.22, x: w.x, lean: 0.1, legL: w.legL, legR: w.legR,
        armL: { w: [-6 + w.swing * 0.6, -300], hand: 'fist', bend: 1, front: true }, armR: { w: [40 - w.swing * 0.6, -300], hand: 'relax', bend: -1 },
        head: { ex: { yaw: 0.3, pitch: 0.08, browIn: 0.8, browUp: 0.7, lookX: 0.5, lookY: 0.1, tear: 0.5 } } };
};
LB.nebetPF3 = function (tt) {
    const w = LB.walk(tt, 27.36, 0.33, 100, { arm: 0 }), T = LB.TY3, B = LB.B3;
    const sh = () => { const K = HU.skel(C4.tiy, HU.pose(LB.tiyPF3(tt)), tt); return LB.toFig(B.x, B.y, B.s)([T.x + (K.S.shL[0] + 6) * T.s, T.y + (K.S.shL[1] + 8) * T.s]); };
    return { fd: 1, yaw: 0.26, x: w.x, hipY: w.hipY, lean: 0.1, legL: w.legL, legR: w.legR,
        armR: { w: sh, hand: 'open', bend: 1, front: true, pin: true, ha: 0.5 },
        armL: { w: K => P4.add(K.face.mouth, [2, 60]), hand: 'cover', bend: 1, front: true, fsU: 0.62, fsF: 0.86 },
        head: { ex: { yaw: 0.3, pitch: 0.1, browIn: 0.95, browUp: 0.85, lookX: 0.5, lookY: 0.2, squint: 0.2, tear: 0.5 } } };
};
LB.shot3a = function (ctx, t, lt) {
    const LF = LB.LF, Lw = LF.Lw, F = LB.F3, N = LB.N3;
    // eye level: a slow push toward the man as the yoke settles
    const z = 1 + 0.03 * smooth(clamp(lt / 0.45)), dx = -lt * 16, cx = 720, cy = 900;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(LB.fieldBG(), -80 + dx * 0.3, 0);
    for (let i = 0; i < 3; i++) W4.vulture(ctx, 520 + i * 170 + dx * 0.3, 380 + (i % 2) * 70, 0.3 + i * 0.03, t + i * 1.3, 13 + i, 'rgba(70,48,52,0.72)');
    ctx.drawImage(LB.oxen3(), -80 + dx * 0.5, 700);
    W4.haze(ctx, LB.yZ(14), LB.yZ(6), '#ecd2a8', 0.1);
    // Nebet and Tiy (small: drawn at 0.6 resolution) with their own shadow toward us
    { const k = 0.6, C = LB.lowres(ctx, k, x => {
            QT.humanLive(x, LB.TY3.x, LB.TY3.y, LB.TY3.s, C4.tiy, LB.tiyPF3, LF, t, { live: { seed: 2.6, gazeAmt: 0.3 } });
            QT.humanLive(x, LB.B3.x, LB.B3.y, LB.B3.s, C4.nebet, LB.nebetPF3, LF, t, { live: { seed: 4.1, gazeAmt: 0.3 } }); }, { slot: 'k6' });
      LB.shadow(ctx, C, LB.B3.y + 4, { a: 0.32, k: 0.3, skew: 0.5, blur: 5, src: k }); }
    LB.plough(ctx, F.share + dx * 0.15, LB.yZ(F.zp), F.ps, Lw);
    // the man and the yoke in one layer: one long shadow toward us (the sun is behind him)
    const [Lc, lx] = QT.layer('LB3', ctx);
    P4.contact(lx, N.x, N.y, 70, 9, 0.5);
    QT.humanLive(lx, N.x, N.y, N.s, C4.nakht, LB.nakhtPF3a, LF, t, { live: { seed: 8.3, gazeAmt: 0.25 },
        props: (c, K, arms, st) => { if (st === 'front') LB.yoke(c, K, Lw, -1); } });
    LB.shadow(ctx, Lc, N.y + 6, { a: 0.42, k: 0.34, skew: 0.5, blur: 6 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore();
    P4.light(ctx, LB.SUN3[0] + dx * 0.3, LB.SUN3[1], 520, '#ffd8a0', 0.3, 'screen', 0.8);
    W4.tufts(ctx, -60 + dx * 1.3, 1650, W + 60, 1920, 20, 19, '#7a6a34', t, 0.5);
    // a vulture's shadow slides over the stubble in front of us
    { const vx = 1260 - (t - 27.76) * 820, vy = 1640 + 30 * Math.sin(t * 1.3), fl = Math.sin(t * 5.2) * 0.12;
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(70,46,52,0.3)'; ctx.translate(vx, vy); ctx.scale(1, 0.42);
      for (const sd of [-1, 1]) { ctx.save(); ctx.scale(sd, 1); ctx.rotate(-0.08 + fl); ctx.beginPath(); ctx.moveTo(0, -10); ctx.quadraticCurveTo(110, -60, 230, -16); ctx.lineTo(210, 6); ctx.quadraticCurveTo(120, -6, 0, 24); ctx.fill(); ctx.restore(); }
      ctx.beginPath(); ctx.ellipse(0, 6, 30, 46, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    ctx.restore();
};
// ---------------------------------------------------------------- LB3b: the face
// the field seen past him, long lens: the wide's background and herd enlarged about his eye line and thrown out of focus
LB.field3b = function () {
    return W4.cache('LB_field3b', W, H, x => {
        const tmp = pooled('LB_tmp3b', W, H), tx = tmp.getContext('2d');
        tx.translate(760, 760); tx.scale(1.9, 1.9); tx.translate(-760, -760);
        tx.drawImage(LB.fieldBG(), -80, 0); tx.drawImage(LB.oxen3(), -80, 700);
        x.drawImage(tmp, 0, 0); x.filter = 'blur(7px)'; x.drawImage(tmp, 0, 0); x.filter = 'none';
    });
};
LB.N3b = { x: 640, y: 2140, s: 1.7 };
LB.B3b = { x: 204, y: 2060, s: 1.56 };
LB.TOUCH = 28.40;   // her hand lands on his forearm
LB.nakhtPF3b = function (tt) {
    const sw = Math.sin(Math.PI * clamp((tt - 28.25) / 0.14)), turn = LB.ramp(tt, 28.3, 28.42), shut = LB.ramp(tt, 28.45, 28.56);
    const inh = Math.sin(Math.PI * clamp((tt - 28.21) / 0.2)) * (1 - turn);
    return { fd: -1, yaw: -0.32, lean: 0.04 + 0.03 * shut, bend: 0.1, shrug: 0.1 + 0.25 * inh - 0.18 * shut, breath: 0.5 * inh,
        armR: { w: K => LB.yokeAt(K, LB.YK.rest + 66, 40, -1), hand: 'grip', bend: -1, front: true, pin: true },
        armL: { w: [-44, -352], hand: 'relax', bend: 1, behind: true },
        legL: { f: [-44, 0] }, legR: { f: [40, 0] },
        head: { ex: { yaw: -0.08 - 0.26 * turn - 0.06 * shut, pitch: 0.06 + 0.05 * sw + 0.1 * shut, roll: 0.05 * shut, lookX: 0.6 - 1.15 * turn, lookY: 0.15 + 0.15 * turn,
            browIn: 0.9, browUp: 0.5 + 0.3 * shut, frown: 0.3 - 0.15 * shut, press: 0.5 + 0.25 * sw - 0.15 * shut, jaw: 0.04 * sw, lip: 0.3 * shut,
            squint: 0.2 + 0.25 * shut, blink: shut, tear: 0.5, stream: 0.4 * LB.ramp(tt, 28.5, 28.65) } } };
};
// she has come up to him: her hand reaches for his, on the yoke (a target on his forearm, in her figure space)
LB.nebetPF3b = function (tt) {
    const N = LB.N3b, B = LB.B3b, K = HU.skel(C4.nakht, HU.pose(LB.nakhtPF3b(tt)), tt), wr = LB.yokeAt(K, LB.YK.rest + 66, 40, -1);
    const arm = [N.x + (wr[0] + 4) * N.s, N.y + (wr[1] + 74) * N.s], reach = LB.ramp(tt, 28.24, LB.TOUCH), F = LB.toFig(B.x, B.y, B.s);
    const tg = P4.add(F(arm), [-120 * (1 - reach), 150 * (1 - reach)]);
    return { fd: 1, yaw: 0.26, lean: 0.06 + 0.06 * reach, bend: 0.04, shrug: 0.1,
        armR: { w: () => tg, hand: HU.handBlend('relax', 'cup', reach), bend: 1, front: true, pin: true, ha: 0.2 + 0.4 * reach },
        armL: { w: K2 => P4.add(K2.face.chin, [-10, 70]), hand: 'fist', bend: 1, front: true, fsU: 0.7, fsF: 0.86 }, legL: { f: [-36, 0] }, legR: { f: [36, 0] },
        head: { ex: { yaw: 0.34, pitch: 0.1, browIn: 0.95, browUp: 0.85, lookX: 0.55, lookY: 0.1, squint: 0.25, tear: 0.6, press: 0.3 } } };
};
LB.shot3b = function (ctx, t, lt) {
    const LF = LB.LF, Lw = LF.Lw, N = LB.N3b, B = LB.B3b;
    // a still two-shot; the lens eases a touch closer as she touches him
    const z = 1 + 0.02 * LB.ramp(t, 28.3, 28.6), cx = 560, cy = 900;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(LB.field3b(), 0, 0);
    P4.light(ctx, -60, 700, 760, '#ffd8a0', 0.4, 'screen', 0.8);
    LB.region(ctx, [240, 560, W, H], x => QT.humanLive(x, N.x, N.y, N.s, C4.nakht, LB.nakhtPF3b, LF, t, { noLegs: true, live: { seed: 8.3, gazeAmt: 0.2, blinkK: 0.5 },
        props: (c, K, arms, st) => { if (st === 'front') LB.yoke(c, K, Lw, -1); } }), 0.82);
    // Nebet, nearer the sun and a little soft; her hand over his on the yoke
    LB.lowres(ctx, 0.45, x => QT.humanLive(x, B.x, B.y, B.s, C4.nebet, LB.nebetPF3b, LF, t, { noLegs: true, live: { seed: 4.1, gazeAmt: 0.2 } }), { slot: 'nb3', blur: 0.8, R: [0, 500, 720, 1920] });
    P4.light(ctx, 40, 640, 520, '#ffe0b0', 0.22, 'screen', 0.7);
    ctx.restore();
};

// ================================================================ LB4 the kiln at dusk: soot thrown toward heaven
// Exodus 9:8-10. A royal brickyard below Pharaoh's terrace, seen from low. The beehive kiln glows at the left; Moses
// flings the soot up with both hands on the downbeat (the cloud is already bursting from his hands on the first
// frame), Aaron a beat later (29.105); the cloud rolls out over the sky on the duff (29.552) and the camera tilts up
// after it as it thins into a fine dust that drifts down over the yard.
LB.LK = QT.lit(-0.82, '#ffb070', '#241a2c', '#ffc890', { rimK: 1.0, rimA: 0.78 });
LB.K4 = { hz: 1120, gy: 1190, kx: 104, kw: 400, kh: 380, mouth: [118, 1190], OY: 300 };
LB.TH4 = 28.62;   // the soot leaves Moses' hands
LB.TA4 = 29.12;   // and Aaron's
LB.kilnBG = function () {
    const Lw = LB.LK.Lw, K = LB.K4, OY = K.OY, hz = K.hz;
    return W4.cache('LB_kiln', W + 80, H + OY, (x, w, h) => {
        x.translate(40, OY);
        // dusk: violet overhead, embers at the horizon (the sun has just set behind the terrace)
        W4.sky(x, -40, -OY, W + 80, hz + OY + 6, [[0, '#1e1a32'], [0.3, '#362c4c'], [0.58, '#6e4458'], [0.82, '#c06e48'], [1, '#eca05c']], { wash: 0.3 });
        glow(x, 940, hz - 80, 620, '#ffb070', 0.34, 'screen');
        x.drawImage(W4.cloudField('LB_kC', W + 80, 640, 31, { oct: [[420, 70, 0.5], [170, 30, 0.3], [64, 12, 0.2]], env: v => 0.55 + 0.5 * Math.sin(v * Math.PI), th: 0.5, soft: 0.18, sun: [900, 760], off: 24, light: '#f6a878', base: '#6a4256', shade: '#2e2440', amb: 0.5, edgeK: 1.0, thickK: 0.8, alpha: 0.85 }), -40, -OY + 150);
        x.drawImage(W4.streaks('LB_kS', W + 80, 260, 9, '#f2a070', 0.45), -40, hz - 330);
        // the city beyond, dark against the glow: house blocks, an obelisk, a temple pylon, lamp-lit windows
        x.fillStyle = '#3a2a3e';
        for (let i = 0; i < 12; i++) { const bx = -40 + i * 96 + (i % 3) * 10, bh = 26 + (i * 37 % 40); x.fillRect(bx, hz - bh, 70 + (i % 2) * 24, bh + 4); }
        x.beginPath(); x.moveTo(470, hz); x.lineTo(477, hz - 170); x.lineTo(483, hz - 186); x.lineTo(489, hz - 170); x.lineTo(496, hz); x.fill();
        W4.pylon(x, 330, hz + 2, 0.2, Lw, { c: '#46324a' });
        x.fillStyle = 'rgba(255,170,110,0.4)'; for (let i = 0; i < 9; i++) x.fillRect(-20 + i * 120 + (i % 2) * 30, hz - 22 - (i * 13 % 18), 5, 7);
        // the yard
        W4.ground(x, -40, hz, W + 80, h - OY, '#6a4c46', '#2a2026', 51, { pebbles: 160, prints: 24 });
        x.fillStyle = lg(x, 0, hz - 2, 0, hz + 40, [[0, 'rgba(214,140,96,0.55)'], [1, 'rgba(214,140,96,0)']]); x.fillRect(-40, hz - 2, W + 80, 42);
        // Pharaoh's terrace (right): a plastered platform with a painted cornice, a kiosk of slender columns on top
        const tl = 600, tr = 1120, tt = 1010, tb = hz + 22;
        const look = W4.look(Lw, { tex: 'plaster', texA: 0.5, texS: 0.8, core: 0.5, coreBlur: 30, occ: 0.3, hi: 0.25 });
        P4.paint(x, [tl - 20, tt - 40, tr + 20, tb + 10], [P4.poly([[tl, tb], [tl + 8, tt], [tr, tt], [tr, tb]])], '#866466', look, a => {
            a.fillStyle = 'rgba(40,24,36,0.35)'; for (let i = 0; i < 6; i++) a.fillRect(tl + 40 + i * 86, tt + 44, 36, tb - tt - 54);
            a.fillStyle = '#2e4a7a'; a.fillRect(tl + 8, tt + 6, tr - tl, 8); a.fillStyle = '#a8483a'; a.fillRect(tl + 8, tt + 17, tr - tl, 5); a.fillStyle = '#c89a48'; a.fillRect(tl + 8, tt + 25, tr - tl, 4);
        });
        for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#664c52' : '#765a5c'; x.fillRect(tl - 60 + i * 10, tb - 18 - i * 18, 80 - i * 10, 18); }
        const kl = 740, kr = 1060, kt = 846;
        x.fillStyle = 'rgba(20,12,24,0.6)'; x.fillRect(kl, kt + 14, kr - kl, tt - kt - 14);
        for (const cx of [kl + 12, kl + 108, kr - 108, kr - 12]) P4.paint(x, [cx - 26, kt - 10, cx + 26, tt + 4], [P4.poly([[cx - 8, tt], [cx - 7, kt + 26], [cx - 14, kt + 14], [cx + 14, kt + 14], [cx + 7, kt + 26], [cx + 8, tt]])], '#a48676', look);
        P4.paint(x, [kl - 40, kt - 50, kr + 40, kt + 26], [P4.poly([[kl - 22, kt + 16], [kl - 30, kt - 22], [kr + 30, kt - 22], [kr + 22, kt + 16]])], '#967666', look, a => {
            a.fillStyle = '#2e4a7a'; for (let i = 0; i < 22; i++) a.fillRect(kl - 22 + i * 16, kt - 18, 8, 30);
            a.fillStyle = '#c89a48'; a.fillRect(kl - 26, kt + 9, kr - kl + 52, 7);
        });
        QT.wingedSun(x, (kl + kr) / 2, kt - 2, 130);
        // the beehive kiln: mud brick, soot-blackened above the mouth, a vent on top
        const kx = K.kx, kw = K.kw, kh = K.kh, gy = K.gy, m = K.mouth;
        const dome = P4.path([[kx - kw / 2, gy + 4], [kx - kw / 2 + 6, gy - kh * 0.5], [kx - kw * 0.32, gy - kh * 0.86], [kx - 40, gy - kh], [kx + 40, gy - kh], [kx + kw * 0.32, gy - kh * 0.86], [kx + kw / 2 - 6, gy - kh * 0.5], [kx + kw / 2, gy + 4]], true, 0.3);
        P4.paint(x, [kx - kw / 2 - 30, gy - kh - 40, kx + kw / 2 + 30, gy + 20], [dome], '#8a5a44', W4.look(Lw, { tex: 'brick', texA: 0.6, texS: 0.55, core: 0.6, coreBlur: 40, occ: 0.4, hi: 0.3, hiBlur: 12 }), a => {
            a.fillStyle = rg(a, m[0], m[1] - 130, 0, 240, [[0, 'rgba(20,12,12,0.85)'], [0.6, 'rgba(20,12,12,0.4)'], [1, 'rgba(20,12,12,0)']]); a.fillRect(kx - kw / 2, gy - kh, kw, kh);
            a.strokeStyle = 'rgba(30,18,16,0.5)'; a.lineWidth = 3; for (let i = 0; i < 5; i++) { a.beginPath(); a.moveTo(kx - kw * 0.42 + i * 12, gy - kh * (0.2 + i * 0.12)); a.quadraticCurveTo(kx - 20, gy - kh * (0.32 + i * 0.13), kx + kw * 0.42 - i * 12, gy - kh * (0.2 + i * 0.12)); a.stroke(); }
        });
        x.fillStyle = '#1a0c0a'; x.beginPath(); x.moveTo(m[0] - 70, gy + 2); x.lineTo(m[0] - 66, gy - 74); x.quadraticCurveTo(m[0], gy - 148, m[0] + 66, gy - 74); x.lineTo(m[0] + 70, gy + 2); x.fill();
        x.fillStyle = '#1a1010'; x.beginPath(); x.ellipse(kx, gy - kh + 4, 34, 9, 0, 0, TAU); x.fill();
        // the ash raked out of the mouth: the heap they took the soot from
        x.fillStyle = '#2e2a2a'; x.beginPath(); x.ellipse(m[0] + 150, gy + 26, 120, 30, 0, Math.PI, 0); x.fill();
        x.fillStyle = 'rgba(150,140,140,0.45)'; x.beginPath(); x.ellipse(m[0] + 140, gy + 6, 76, 9, -0.05, 0, TAU); x.fill();
        // drying bricks laid in rows, a stack of fired ones, a water jar
        for (let row = 0; row < 6; row++) {
            const y = hz + 34 + row * 26 + row * row * 3, bw = 24 + row * 5, bh = 8 + row * 2, x0 = 600 - row * 16;
            for (let i = 0; x0 + i * (bw + 8) < W + 40; i++) { const bx = x0 + i * (bw + 8) + (row % 2) * 6;
                x.fillStyle = '#7a5040'; x.fillRect(bx, y - bh, bw, bh); x.fillStyle = 'rgba(240,170,120,0.35)'; x.fillRect(bx, y - bh, bw, 2); x.fillStyle = 'rgba(20,10,16,0.35)'; x.fillRect(bx, y, bw, 2); }
        }
        for (let r = 0; r < 8; r++) for (let i = 0; i < 4; i++) { const bx = 880 + i * 44 + (r % 2) * 12, by = 1420 - r * 17; x.fillStyle = r % 2 ? '#8a5a44' : '#96644a'; x.fillRect(bx, by - 16, 42, 16); x.strokeStyle = 'rgba(30,16,16,0.5)'; x.lineWidth = 1.2; x.strokeRect(bx, by - 16, 42, 16); }
        P4.contact(x, 970, 1422, 110, 12, 0.5);
        W4.jar(x, 496, 1236, 1.1, Lw, { c: '#7a4a32', band: 'rgba(40,70,100,0.7)' });
        // near ground: a brick mould and straw for the mud
        W4.straw(x, 40, 1700, 420, 1780, 60, 9, 'rgba(200,160,100,0.6)');
        x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = lg(x, 0, 1500, 0, H, [[0, 'rgba(60,40,60,0)'], [1, 'rgba(40,24,40,0.8)']]); x.fillRect(-40, 1500, W + 80, H - 1500); x.restore();
    });
};
// the ash of the furnace: a fine powder, not smoke. A tuft sprite is wind-combed noise (streaky octaves) inside a ragged
// envelope, denser and darker at its core, with loose grains scattered through it; six of them, made once
LB.ash = i => W4.cache('LB_ash' + i, 256, 256, (x, w, h) => {
    const r = rngFrom(950 + i * 13), A = W4.aniso(w, h, 960 + i * 7, [[70, 30, 0.45], [28, 12, 0.3], [10, 5, 0.25]]), B = W4.aniso(w, h, 990 + i * 5, [[56, 56, 0.6], [18, 18, 0.4]]);
    const img = x.createImageData(w, h), d = img.data;
    for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
        const k = y * w + xx, dx = (xx - 128) / 124, dy = (y - 128) / 112, rr = Math.sqrt(dx * dx + dy * dy) + 0.55 * (B[k] - 0.5);
        const env = clamp((1 - rr) / 0.3), n = A[k], a = env * clamp((n - 0.34 + 0.16 * (1 - env)) / 0.22) ** 1.1, dens = clamp((n - 0.48) / 0.2) * env;
        const lit = clamp((y - 70) / 170), c = 100 - 50 * dens + 34 * lit * (1 - dens); d[k * 4] = c + 10 * lit; d[k * 4 + 1] = c - 3; d[k * 4 + 2] = c + 5 - 6 * lit; d[k * 4 + 3] = 255 * clamp(a * 1.15);
    }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 340; k++) { const a = r() * TAU, rad = Math.sqrt(r()) * 118, px = 128 + Math.cos(a) * rad, py = 128 + Math.sin(a) * rad * 0.85, sz = 0.8 + r() * 1.5;
        x.fillStyle = r() < 0.65 ? 'rgba(36,30,34,0.6)' : 'rgba(190,178,176,0.5)'; x.fillRect(px, py, sz, sz); }
});
// a handful of ash flung from o along dir (radians from straight up): a jet of fine grains streaking out of the hand,
// then tufts slowed by drag that swell, curl round one another, rise on the kiln's heat and are carried off to the right
// by the evening wind toward the city; on the duff (29.552) the whole cloud rolls outward. k = handful size
LB.ashPlume = function (ctx, t, t0, o, seed, k = 1, dir = 0.3, n = 30) {
    const u0 = t - t0; if (u0 < 0) return;
    const roll = 1 - Math.exp(-Math.max(0, t - 29.552) / 0.5);
    { const r = rngFrom(seed * 7 + 1); ctx.save(); ctx.lineCap = 'round';
      for (let i = 0; i < 110 * k; i++) { const ang = -Math.PI / 2 + dir + (r() - 0.5) * 1.1, v = (900 + r() * 1500) * k, tc = 0.1 + r() * 0.12, d = r() * 0.06, sz = 0.9 + r() * 1.8, dark = r() < 0.6, wx = 60 + r() * 80, u = u0 - d;
        if (u <= 0 || u > 1.6) continue;
        const pos = uu => { const sp = v * tc * (1 - Math.exp(-uu / tc)); return [o[0] + Math.cos(ang) * sp + wx * uu * uu * 0.6, o[1] + Math.sin(ang) * sp + 22 * uu * uu]; };
        const p1 = pos(u), p0 = pos(Math.max(0, u - 0.03)), a = (1 - u / 1.6) * 0.75;
        ctx.strokeStyle = dark ? `rgba(40,34,38,${a})` : `rgba(200,186,180,${a * 0.7})`; ctx.lineWidth = sz; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0] + 0.01, p1[1]); ctx.stroke(); }
      ctx.restore(); }
    for (let i = 0; i < n; i++) {
        const r = rngFrom(seed * 131 + i), d = r() ** 2 * 0.3, u = u0 - d;
        const ang = -Math.PI / 2 + dir + (r() - 0.5) * 1.2, v = (420 + r() * 820) * k * (1 - 0.6 * d / 0.3), tc = 0.22 + r() * 0.16, rk = r(), ak = r(), rot = r() * TAU, spin = (r() - 0.5) * 0.9;
        const wx = 130 + 90 * r(), swA = 0.25 + 0.35 * r(), swW = (1.6 + 1.6 * r()) * (r() < 0.5 ? -1 : 1), swP = r() * TAU;
        if (u <= 0) continue;
        const sp = v * tc * (1 - Math.exp(-u / tc)), R = (30 + rk * 22) * k + (88 + rk * 60) * Math.sqrt(u) * k + 80 * roll * k;
        let px = o[0] + Math.cos(ang) * sp + wx * u, py = o[1] + Math.sin(ang) * sp - 34 * u;
        px += R * swA * Math.sin(swW * u + swP) - R * swA * Math.sin(swP); py += R * swA * 0.6 * (Math.cos(swW * u + swP) - Math.cos(swP));
        px += (px - o[0]) * 0.7 * roll + 110 * roll; py += -60 * roll + (py - o[1]) * 0.2 * roll;
        const a = 0.85 * clamp(u / 0.1) * (1 - 0.6 * clamp((u - 0.8) / 1.2)) * (0.7 + 0.3 * ak), st = 1 + 0.7 * Math.exp(-u / 0.18);
        ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(px, py); ctx.rotate(ang + Math.PI / 2); ctx.scale(1 / st, st); ctx.rotate(-ang - Math.PI / 2 + 0.35 * Math.sin(rot) + u * spin * 0.4);
        ctx.drawImage(LB.ash(i % 6), -R, -R, 2 * R, 2 * R); ctx.restore();
    }
};
// fine dust settling: specks drifting down (deterministic: position is a function of t), faded in from t0
LB.specks = function (ctx, t, t0, n, seed, o = {}) {
    const f = clamp((t - t0) / (o.ramp || 0.6)) * (o.a ?? 1); if (f <= 0) return;
    const r = rngFrom(seed), wind = o.wind ?? 18;
    ctx.save();
    for (let i = 0; i < n; i++) {
        const x0 = r() * (W + 200), vy = (30 + r() * 60) * (o.v || 1), ph = r() * 3000, sz = (0.8 + r() * 2.0) * (o.s || 1), sw = 8 + r() * 20, fr = 0.6 + r() * 1.2, warm = r() < (o.warm ?? 0.2), al = 0.3 + r() * 0.5, flake = r() < (o.flake ?? 0);
        const y = ((ph + t * vy) % (H + 200)) - 100, xx = ((x0 + wind * t) % (W + 200)) - 100 + Math.sin(t * fr + i) * sw;
        ctx.globalAlpha = f * al; ctx.fillStyle = warm ? (o.cw || '#f0a870') : (o.c || '#3e3634');
        if (flake) { ctx.beginPath(); ctx.ellipse(xx, y, sz * 1.8, sz * 0.8, t * fr + i, 0, TAU); ctx.fill(); }
        else ctx.fillRect(xx, y, sz, sz);
    }
    ctx.restore();
};
LB.M4 = { x: 640, y: 1590, s: 0.78 };
LB.mosesPF4 = function (tt) {
    const wind = { fd: 1, yaw: 0.25, lean: 0.24, bend: 0.22, hipY: -418, legL: { f: [-80, 0] }, legR: { f: [90, 0] },
        armL: { w: [-30, -330], hand: 'cup', bend: 1, front: true }, armR: { w: [30, -320], hand: 'cup', bend: -1, front: true },
        head: { ex: { yaw: 0.2, pitch: 0.15, browDown: 0.6, press: 0.6, lookY: 0.2 } } };
    const rel = { fd: 1, yaw: 0.24, lean: -0.14, bend: -0.04, hipY: -446, legL: { f: [-90, 0] }, legR: { f: [94, 0] },
        armL: { w: [-176, -936], hand: 'spread', bend: 1 }, armR: { w: [214, -930], hand: 'spread', bend: -1, front: true },
        head: { ex: { yaw: 0.16, pitch: -0.36, browUp: 0.55, browIn: 0.4, jaw: 0.24, lookY: -0.85, lookX: 0.1 } } };
    const follow = Object.assign({}, rel, { lean: -0.18, armL: { w: [-226, -890], hand: 'spread', bend: 1 }, armR: { w: [262, -880], hand: 'spread', bend: -1, front: true },
        head: { ex: { yaw: 0.16, pitch: -0.42, browUp: 0.75, jaw: 0.14, lookY: -0.9, lookX: 0.2 } } });
    const watch = Object.assign({}, follow, { lean: -0.08, bend: 0, armL: { w: [-262, -430], hand: 'open', bend: 1 }, armR: { w: [326, -440], hand: 'open', bend: -1, front: true },
        head: { ex: { yaw: 0.24, pitch: -0.3, browUp: 0.5, browIn: 0.55, lookY: -0.6, lookX: 0.45 } } });
    const low = Object.assign({}, watch, { lean: 0.0, armL: { w: [-130, -330], hand: 'relax', bend: 1 }, armR: { w: [200, -340], hand: 'open', bend: -1, front: true },
        head: { ex: { yaw: 0.32, pitch: -0.16, browIn: 0.7, browUp: 0.3, lookY: -0.3, lookX: 0.55 } } });
    return HU.seq([[28.45, wind], [LB.TH4, rel], [29.05, follow], [29.8, watch], [30.45, low]], tt);
};
LB.A4 = { x: 352, y: 1400, s: 0.7 };
LB.aaronPF4 = function (tt) {
    const hold = { fd: 1, yaw: 0.3, lean: 0.04, legL: { f: [-60, 0] }, legR: { f: [64, 0] }, armL: { w: [-10, -470], hand: 'cup', bend: 1, front: true }, armR: { w: [60, -460], hand: 'cup', bend: -1, front: true },
        head: { ex: { yaw: 0.28, pitch: -0.24, browUp: 0.75, browIn: 0.3, lookY: -0.7, lookX: 0.5, jaw: 0.1 } } };
    const wind = Object.assign({}, hold, { lean: 0.2, bend: 0.18, hipY: -420, armL: { w: [-40, -330], hand: 'cup', bend: 1, front: true }, armR: { w: [10, -318], hand: 'cup', bend: -1, front: true }, head: { ex: { yaw: 0.2, pitch: 0.1, browDown: 0.6, press: 0.6 } } });
    const rel = { fd: 1, yaw: 0.26, lean: -0.13, hipY: -446, legL: { f: [-72, 0] }, legR: { f: [78, 0] }, armL: { w: [-170, -920], hand: 'spread', bend: 1 }, armR: { w: [200, -910], hand: 'spread', bend: -1, front: true },
        head: { ex: { yaw: 0.2, pitch: -0.36, browUp: 0.6, jaw: 0.2, lookY: -0.8 } } };
    const after = Object.assign({}, rel, { lean: -0.06, armL: { w: [-250, -440], hand: 'open', bend: 1 }, armR: { w: [310, -450], hand: 'open', bend: -1, front: true },
        head: { ex: { yaw: 0.24, pitch: -0.3, browUp: 0.6, browIn: 0.45, lookY: -0.6, lookX: 0.35 } } });
    const low = Object.assign({}, after, { armL: { w: [-130, -330], hand: 'relax', bend: 1 }, armR: { w: [190, -340], hand: 'open', bend: -1, front: true } });
    return HU.seq([[28.6, hold], [28.95, hold], [29.05, wind], [LB.TA4, rel], [29.42, rel], [29.95, after], [30.45, low]], tt);
};
// the soot in cupped hands before the throw (figure space)
LB.handful = (c, A) => { const g = A.Wr; c.save(); c.fillStyle = '#2a2424'; c.beginPath(); c.ellipse(g[0], g[1] - 8, 34, 16, 0, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(160,150,150,0.4)'; c.beginPath(); c.ellipse(g[0] - 4, g[1] - 18, 18, 5, 0, 0, TAU); c.fill(); c.restore(); };
LB.PH4 = { x: 884, y: 1010, s: 0.2 };
LB.pharaohPF4 = tt => {
    const c = LB.ramp(tt, 29.48, 29.72);
    const a = { fd: -1, yaw: -0.22, lean: -0.02, armL: { w: [-20, -470], hand: 'fist', bend: 1, front: true }, armR: { w: [40, -470], hand: 'fist', bend: -1, front: true }, legL: { f: [-40, 0] }, legR: { f: [44, 0] },
        head: { ex: { yaw: -0.25, pitch: -0.12, browDown: 0.7, press: 0.5, lookX: -0.5, lookY: 0.2 } } };
    const b = { fd: -1, yaw: -0.05, lean: -0.16, armL: { w: K => P4.add(K.face.brow, [-16, 20]), hand: 'cover', front: true, bend: 1 }, armR: { w: [70, -430], hand: 'fist', bend: -1 }, legL: { f: [-20, 0] }, legR: { f: [70, 0] },
        head: { ex: { yaw: 0.15, pitch: 0.12, squint: 0.85, browIn: 0.9, frown: 0.5 } } };
    return HU.mix(a, b, c);
};
LB.attP = Object.assign(C5.citizen(624, { female: false }), { hair: 'shaved', attire: 'kilt', linen: '#efe6d2', kiltLen: 0.98, collar: true, collarRows: 2, collarCols: [EG_GOLD, EG_TURQ] });
LB.attPF4 = tt => {
    const c = LB.ramp(tt, 29.5, 29.7);
    return HU.mix({ fd: -1, yaw: -0.2, lean: 0.06, armL: { w: [-30, -440], hand: 'relax', bend: 1 }, armR: { w: [20, -430], hand: 'relax', bend: -1 }, legL: { f: [-36, 0] }, legR: { f: [40, 0] }, head: { ex: { yaw: -0.2, pitch: -0.1, browUp: 0.7, lookX: -0.4, lookY: -0.3 } } },
        { fd: 1, yaw: 0.2, lean: 0.25, bend: 0.2, armL: { w: K => P4.add(K.face.brow, [10, 16]), hand: 'cover', front: true, bend: 1 }, armR: { w: K => P4.add(K.face.mouth, [20, 50]), hand: 'cover', front: true, bend: -1 }, legL: { f: [-50, 0] }, legR: { f: [40, 0] }, head: { ex: { yaw: 0.25, pitch: 0.3, squint: 1, browIn: 0.8 } } }, c);
};
LB.shot4 = function (ctx, t, lt) {
    const LK = LB.LK, K = LB.K4, OY = K.OY, M = LB.M4, A = LB.A4;
    // a small push into the throw, then a tilt up after the cloud (everything moves together: no sliding feet)
    const z = 1 + 0.03 * smooth(clamp(lt / 0.5)) - 0.02 * LB.ramp(t, 29.3, 30.4), ty = 170 * LB.ramp(t, 29.2, 30.45), cx = 560, cy = 900;
    ctx.save(); ctx.translate(cx, cy + ty); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(LB.kilnBG(), -40, -OY);
    // the kiln's fire: a flickering mouth, a glow on the ground and the brickwork, smoke and sparks from the vent
    const fl = 0.82 + 0.12 * noise1(t * 7, 3) + 0.06 * noise1(t * 19, 5), m = K.mouth;
    ctx.save(); ctx.beginPath(); ctx.moveTo(m[0] - 64, K.gy); ctx.lineTo(m[0] - 60, K.gy - 70); ctx.quadraticCurveTo(m[0], K.gy - 140, m[0] + 60, K.gy - 70); ctx.lineTo(m[0] + 64, K.gy); ctx.closePath(); ctx.clip();
    ctx.fillStyle = rg(ctx, m[0], K.gy - 20, 0, 120, [[0, '#fff0b0'], [0.35, '#ffb040'], [0.75, '#c04a1a'], [1, '#3a1008']]); ctx.fillRect(m[0] - 70, K.gy - 150, 140, 150);
    ST4.flame(ctx, m[0] - 22, K.gy - 4, 50, 96 * fl, t, 11, 1); ST4.flame(ctx, m[0] + 26, K.gy - 4, 44, 80 * fl, t + 0.3, 12, 1);
    ctx.restore();
    P4.light(ctx, m[0] + 60, K.gy + 10, 460, '#ff9a50', 0.42 * fl, 'screen', 0.45);
    P4.light(ctx, m[0], K.gy - 70, 280, '#ffb060', 0.25 * fl, 'screen', 1);
    ST4.smoke(ctx, K.kx, K.gy - K.kh, t, 7, { n: 8, rise: 180, drift: 70, r: 40, a: 0.3, rate: 0.5 });
    ST4.embers(ctx, t, { x0: K.kx - 24, x1: K.kx + 24, y: () => K.gy - K.kh + 4, n: 12, rise: 260, wind: 0.2, seed: 5, a: 0.8 });
    // Pharaoh and an attendant under the kiosk, watching; they shield their faces when the cloud rolls over them
    const PH = LB.PH4;
    P4.contact(ctx, PH.x, PH.y, 30, 4, 0.4); P4.contact(ctx, PH.x + 74, PH.y, 26, 4, 0.4);
    LB.lowres(ctx, 0.6, x => { QT.humanLive(x, PH.x + 74, PH.y, 0.19, LB.attP, LB.attPF4, LK, t, { live: { seed: 9.4 } });
        QT.humanLive(x, PH.x, PH.y, PH.s, C4.pharaoh, LB.pharaohPF4, LK, t, { live: { seed: 9.1 } }); }, { slot: 'ph4', R: [760, 740, 1080, 1220] });
    // Aaron (by the kiln) and Moses (front): one layer, one shadow thrown away from the fire
    const [Lc, lx] = QT.layer('LB4', ctx);
    P4.contact(lx, A.x, A.y, 80, 10, 0.5);
    LB.lowres(lx, 0.6, x => QT.humanLive(x, A.x, A.y, A.s, C5.aaron, LB.aaronPF4, LK, t, { live: { seed: 5.7 }, props: (c, K2, arms, st) => { if (st === 'front' && t < LB.TA4 - 0.02) { LB.handful(c, arms.L); LB.handful(c, arms.R); } } }), { slot: 'aa4', R: [100, 620, 660, 1640] });
    P4.contact(lx, M.x, M.y, 100, 11, 0.55);
    LB.region(lx, [260, 420, 1010, M.y + 40], x => QT.humanLive(x, M.x, M.y, M.s, C5.moses, LB.mosesPF4, LK, t, { live: { seed: 3.1 } }));
    LB.shadow(ctx, Lc, M.y, { a: 0.4, k: 0.16, skew: 1.1, blur: 6 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore();
    P4.light(ctx, m[0] + 140, K.gy - 240, 420, '#ff8a40', 0.16 * fl, 'screen', 1.4);
    // the soot from both of Moses' hands, then Aaron's; it merges into one cloud over the yard
    const mo = LB.mosesPF4(LB.TH4), ao = LB.aaronPF4(LB.TA4), S = (B, w) => [B.x + w[0] * B.s, B.y + w[1] * B.s];
    { const L = pooled('LB_ashL', W, H), lx2 = L.getContext('2d'); lx2.setTransform(ctx.getTransform());
      LB.ashPlume(lx2, t, LB.TH4 - 0.01, S(M, mo.armR.w), 41, 1.0, 0.12, 40);
      LB.ashPlume(lx2, t, LB.TH4, S(M, mo.armL.w), 43, 0.85, 0.3, 32);
      LB.ashPlume(lx2, t, LB.TA4, S(A, ao.armR.w), 57, 0.62, 0.2, 14);
      LB.ashPlume(lx2, t, LB.TA4 + 0.01, S(A, ao.armL.w), 59, 0.55, 0.4, 10);
      // lit from below by the kiln: warm on the underside near the fire, cool violet from the dusk sky on the tops
      lx2.globalCompositeOperation = 'source-atop';
      lx2.fillStyle = lg(lx2, 0, 1150, 0, 300, [[0, `rgba(255,150,80,${0.7 * fl})`], [0.35, `rgba(230,120,80,${0.42 * fl})`], [0.75, 'rgba(160,100,110,0.12)'], [1, 'rgba(120,80,90,0)']]); lx2.fillRect(-200, -800, W + 400, H + 800);
      lx2.fillStyle = rg(lx2, m[0] + 60, K.gy - 80, 0, 700, [[0, `rgba(255,170,90,${0.5 * fl})`], [1, 'rgba(255,170,90,0)']]); lx2.fillRect(-200, -800, W + 400, H + 800);
      lx2.fillStyle = lg(lx2, 0, 200, 0, 1100, [[0, 'rgba(120,110,160,0.35)'], [1, 'rgba(120,110,160,0)']]); lx2.fillRect(-200, -800, W + 400, H + 800);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L, 0, 0); ctx.restore(); }
    ctx.restore();
    // screen space: the dust veil spreading over the sky and the fine dust falling over everything
    const veil = LB.ramp(t, 29.4, 30.4);
    if (veil > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, 0, 0, 1100, [[0, `rgba(80,66,80,${0.55 * veil})`], [1, 'rgba(80,66,80,0)']]); ctx.fillRect(0, 0, W, 1100); ctx.restore(); }
    LB.specks(ctx, t, 29.0, 260, 77, { ramp: 1.0, v: 0.7, s: 1.0, warm: 0.3, flake: 0.2, c: '#5a5258', cw: '#f0a878', wind: 40 });
    LB.specks(ctx, t, 29.55, 160, 78, { ramp: 0.8, v: 0.9, s: 1.4, warm: 0.2, flake: 0.4, c: '#8a8088', cw: '#ffc890', wind: 60 });
};

// ================================================================ LB5 a street under the falling dust (30.448-31.343)
// Restraint: nobody shows a sore. A mother rubs a stinging forearm and draws it in, her son hides in her side, a man
// grimaces and kneads his shoulder, a tethered goat shudders on the clap (30.895). Skin a little flushed and damp.
LB.LA = QT.lit(-0.55, '#e4b490', '#2a2230', '#f2caa2', { rimK: 0.8, rimA: 0.55 });
LB.VP5 = [330, 880];
LB.streetBG = function () {
    const Lw = LB.LA.Lw, VP = LB.VP5;
    return W4.cache('LB_street', W + 60, H, (x, w, h) => {
        x.translate(30, 0);
        // an ashen dusk sky (seen over the roofs and down the alley)
        W4.sky(x, -30, 0, W + 60, 900, [[0, '#3e3644'], [0.5, '#7a6266'], [0.85, '#b88c74'], [1, '#caa07c']], { wash: 0.3, sun: [300, 640, 34, '#ffd8b0', 0.45] });
        x.drawImage(W4.streaks('LB_sS', W + 60, 260, 13, '#d8b090', 0.4), -30, 380);
        // the street floor
        W4.ground(x, -30, VP[1], W + 60, h, '#8a6e5c', '#3e2e2c', 63, { pebbles: 160, prints: 30 });
        const look = W4.look(Lw, { tex: 'plaster', texA: 0.55, texS: 0.8, core: 0.45, coreBlur: 30, occ: 0.35, hi: 0.25 });
        // down the alley: a far house closes it, its doorway lamp-lit
        W4.house(x, 236, 912, 196, 290, 71, Lw, { door: true, dx: 300, dw: 56, dh: 110, doorLight: 'rgba(255,170,90,0.55)', win: 1, winLight: 'rgba(255,190,120,0.5)', roof: [[0, 0.3]] });
        glow(x, 328, 860, 120, '#ffb070', 0.25, 'screen');
        // the alley's walls, converging on the vanishing point
        W4.wall(x, -40, 1236, 240, 912, 980, 300, Lw, 81, { c: '#a88a74' });
        P4.paint(x, [400, 200, 600, 1240], [P4.poly([[560, 1220], [560, 230], [432, 612], [432, 914]])], '#8a6e62', look, a => {
            a.fillStyle = lg(a, 432, 0, 560, 0, [[0, 'rgba(20,12,16,0.45)'], [1, 'rgba(20,12,16,0.1)']]); a.fillRect(420, 200, 150, 1040); });
        // the house front at the right: plaster over mud brick, a deep doorway, a small barred window, a painted band
        P4.paint(x, [540, 160, W + 40, 1240], [P4.path([[560, 1222], [562, 236], [760, 232], [W + 40, 228], [W + 40, 1222]], true, 0.05)], '#b49880', look, a => {
            a.fillStyle = '#6e5446'; a.fillRect(560, 1110, W - 520, 112);   // the mud dado
            a.fillStyle = '#8a3a2e'; a.fillRect(560, 300, W - 520, 10); a.fillStyle = '#2e4a6e'; a.fillRect(560, 314, W - 520, 8);
            a.fillStyle = 'rgba(70,46,36,0.35)'; for (let i = 0; i < 14; i++) a.fillRect(600 + (i * 83 % 500), 700 + (i * 137 % 380), 30 + i % 3 * 12, 10);   // bricks where the plaster fell
        });
        // the doorway (deep, dark) with a palm-log lintel and jambs
        x.fillStyle = '#140c0c'; x.fillRect(690, 590, 180, 632);
        x.fillStyle = lg(x, 690, 0, 870, 0, [[0, 'rgba(60,40,36,0.6)'], [0.3, 'rgba(0,0,0,0)']]); x.fillRect(690, 590, 180, 632);
        P4.paint(x, [660, 540, 900, 1230], [P4.poly([[676, 1222], [676, 600], [692, 600], [692, 1222]]), P4.poly([[868, 1222], [868, 600], [884, 600], [884, 1222]]), P4.limb([[664, 586], [896, 582]], () => 16, { n: 8 })], '#6a4a30', W4.look(Lw, { tex: 'wood', texA: 0.5, core: 0.5, coreBlur: 8, hi: 0.35 }));
        x.fillStyle = '#1a1210'; x.fillRect(960, 400, 90, 60); x.fillStyle = '#7a5a3a'; for (let i = 0; i < 4; i++) x.fillRect(966 + i * 22, 400, 7, 60);
        // the tether ring by the door, jars, a basket, a broom of palm ribs leaning on the wall
        // the alley wall: a shuttered niche, plaster fallen from the brick, a hanging basket
        x.fillStyle = '#2a1e1c'; x.beginPath(); x.moveTo(36, 610); x.lineTo(120, 640); x.lineTo(120, 730); x.lineTo(36, 716); x.fill();
        x.fillStyle = '#6a4a30'; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(42 + i * 26, 616 + i * 9); x.lineTo(54 + i * 26, 620 + i * 9); x.lineTo(54 + i * 26, 722 - i * 1); x.lineTo(42 + i * 26, 718); x.fill(); }
        x.fillStyle = 'rgba(80,52,40,0.4)'; for (let i = 0; i < 9; i++) { const bx = 20 + (i * 47 % 180), by = 820 + (i * 71 % 260); x.fillRect(bx, by - (bx * 0.4), 34, 11); }
        W4.jar(x, 620, 1236, 1.4, Lw, { c: '#8a5434', band: 'rgba(40,60,90,0.7)' });
        W4.basket(x, 930, 1232, 1.1, Lw, 9, { fill: '#7a6a3a' });
        // roof line: palm-rib shades and jars against the sky
        for (let i = 0; i < 6; i++) { x.fillStyle = '#3a2a2a'; x.fillRect(600 + i * 90, 206 - (i % 2) * 8, 70, 18); }
        W4.palm(x, 180, 760, 0.6, 271, 0, { L: Lw, noDates: true, frond: '#4a5440', trunk: '#4a3a30' });
        x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = lg(x, 0, 1250, 0, H, [[0, 'rgba(70,50,60,0)'], [1, 'rgba(40,26,40,0.8)']]); x.fillRect(-30, 1250, W + 60, H - 1250); x.restore();
    });
};
LB.mumP = C5.citizen(905, { female: true, over: { hair: 'veil', veilCol: '#5a6a84', kohl: 0.8, attire: 'sheath', linen: '#e2d4b8', collar: true, collarRows: 2, collarCols: [EG_TURQ, EG_CARN], bracelet: null } });
LB.boyP = C5.citizen(912, { child: true, female: false, over: { hair: 'lock', linen: '#ece2cc' } });
LB.manP = C5.citizen(921, { female: false, elder: false, over: { hair: 'crop', linen: '#d8c8a8', stubble: 0.4, belt: '#5a3a22' } });
LB.MU5 = { x: 412, y: 1292, s: 0.8 };
LB.BO5 = { x: 528, y: 1298, s: 0.56 };
LB.MA5 = { x: 790, y: 1226, s: 0.7 };
LB.STING = 30.895;
// the boy's crown in the mother's figure space (her hand goes to it after the sting)
LB.boyHead5 = tt => { const B = LB.BO5, M = LB.MU5, K = HU.skel(LB.boyP, HU.pose(LB.boyPF5(tt)), tt), b = K.face.brow;
    return LB.toFig(M.x, M.y, M.s)([B.x + (b[0] + 18) * B.s, B.y + (b[1] - 34) * B.s]); };
// the mother: she scratches at her held-up forearm (fast, small strokes), wincing in pulses; on the sting (30.895) she
// snatches it to her chest and turns her face away; then her free hand goes to her son's head
LB.mumPF5 = function (tt) {
    const sc = Math.sin(TAU * 5.4 * (tt - 30.45)), wince = Math.max(0, Math.sin(TAU * 1.5 * (tt - 30.5))) ** 6, arm = [70, -500];
    const SC = HU.handBlend('cup', 'claw', 0.35);
    const a = { fd: 1, yaw: 0.3, lean: 0.08, bend: 0.06 + 0.05 * wince, shrug: 0.12 + 0.25 * wince, legL: { f: [-50, 0] }, legR: { f: [46, 0] },
        armL: { w: arm, hand: 'relax', bend: 1, front: true, ha: 0.3 }, armR: { w: [arm[0] - 34 + 5 * sc, arm[1] - 14 + 3 * sc], hand: SC, bend: -1, front: true, ha: 0.5 + 0.18 * sc },
        head: { ex: { yaw: 0.22, pitch: 0.3, lookY: 0.6, lookX: 0.1, browIn: 0.9, browUp: 0.3 + 0.2 * wince, squint: 0.35 + 0.5 * wince, frown: 0.5, press: 0.3 + 0.4 * wince, flush: 0.3, sweat: 0.4 } } };
    const sting = { fd: 1, yaw: 0.2, lean: -0.05, bend: 0.0, shrug: 0.6, legL: { f: [-58, 0] }, legR: { f: [46, 0] },
        armL: { w: [44, -600], hand: 'fist', bend: 1, front: true }, armR: { w: K => P4.add(P4.v(K.S.shL, [44, -600], 0.8), [6, -4]), hand: 'cover', bend: -1, front: true },
        head: { ex: { yaw: -0.05, pitch: 0.08, roll: -0.06, squint: 1, clench: 0.6, browIn: 1, browUp: 0.2, frown: 0.7, flush: 0.4, sweat: 0.5 } } };
    // (her fist stays pressed to her breastbone, elbow in: at the waist it read as a hand on the hip)
    const hold = Object.assign({}, sting, { shrug: 0.2, lean: 0.08, bend: 0.06, armL: { w: K => K.at(-4, 176), hand: 'fist', bend: 1, front: true, ha: 0.2 }, armR: { w: () => LB.boyHead5(tt), hand: 'cup', bend: -1, front: true, pin: true, ha: 0.6 },
        head: { ex: { yaw: 0.42, pitch: 0.34, lookX: 0.6, lookY: 0.7, browIn: 0.9, browUp: 0.7, squint: 0.3, press: 0.4, flush: 0.35, sweat: 0.4 } } });
    return HU.seq([[30.4, a], [LB.STING - 0.05, a], [LB.STING + 0.05, sting], [31.05, sting], [31.26, hold]], tt);
};
// the boy hides in her skirt, scratching at his neck; on the sting he presses in and screws his eyes shut
LB.boyPF5 = function (tt) {
    const M = LB.MU5, B = LB.BO5, F = LB.toFig(B.x, B.y, B.s), th = F([M.x + 44, M.y - 0.3 * 825 * M.s]), sq = LB.hit(tt, LB.STING, 0.18), sc = Math.sin(TAU * 6.1 * (tt - 30.45)), in_ = LB.ramp(tt, LB.STING, LB.STING + 0.12);
    return { fd: -1, yaw: -0.36, lean: 0.14 + 0.1 * in_, bend: 0.1, shrug: 0.3 * sq + 0.15, legL: { f: [-30, 0] }, legR: { f: [40, 0] },
        armL: { w: P4.add(th, [24, 34]), hand: 'grip', bend: 1, front: true, ha: 0.3 },
        armR: { w: K => P4.add(K.face.chin, [22 + 5 * sc * (1 - in_), 44 + 4 * sc]), hand: HU.handBlend('cup', 'claw', 0.3), bend: -1, front: true, pin: true, ha: -0.3 },
        head: { dx: -8, ex: { yaw: -0.36, pitch: 0.1 + 0.1 * in_, roll: 0.06 * sc * (1 - in_), browUp: 0.85, browIn: 0.7, squint: 0.4 + 0.6 * Math.max(sq, in_ * 0.6), lookX: 0.3, lookY: -0.2, frown: 0.3, flush: 0.3 } } };
};
// the neighbour in his doorway, a hand braced on the jamb, scratching the back of his neck; he flinches on the sting
LB.manPF5 = function (tt) {
    const M = LB.MA5, F = LB.toFig(M.x, M.y, M.s), sc = Math.sin(TAU * 4.6 * (tt - 30.45)), w = LB.hit(tt, LB.STING, 0.2), jamb = F([694, 830]);
    const base = { fd: -1, yaw: -0.3, lean: 0.14 + 0.08 * w, bend: 0.14, shrug: 0.25 + 0.5 * w, legL: { f: [-40, 0] }, legR: { f: [52, 0] },
        armR: { w: K => P4.add(K.neck0, [34 + 5 * sc, -6 + 8 * sc]), hand: HU.handBlend('cup', 'claw', 0.4), bend: 1, front: false, pin: true, ha: -0.4 },
        armL: { w: jamb, hand: 'open', bend: -1, front: true, ha: -0.4 },
        head: { ex: { yaw: -0.3 + 0.12 * w, pitch: 0.22 + 0.12 * w, browIn: 1, squint: 0.65 + 0.35 * w, strain: 0.5 + 0.3 * w, frown: 0.6, clench: 0.3 + 0.4 * w, flush: 0.45, sweat: 0.55, lookX: -0.2, lookY: 0.4 } } };
    const roll = Object.assign({}, base, { lean: 0.2, shrug: 0.1, armR: { w: K => P4.add(K.neck0, [40, 10]), hand: 'cup', bend: 1, front: false, pin: true, ha: -0.4 },
        head: { ex: { yaw: -0.36, pitch: 0.32, roll: 0.06, browIn: 0.9, squint: 0.55, frown: 0.5, press: 0.5, flush: 0.45, sweat: 0.55, lookY: 0.5 } } });
    return HU.seq([[30.4, base], [31.05, base], [31.3, roll]], tt);
};
LB.goat5 = function (ctx, t, L) {
    const s0 = LB.STING, toss = LB.ramp(t, s0 - 0.02, s0 + 0.08) * (1 - LB.ramp(t, s0 + 0.12, s0 + 0.42)), sh = LB.hit(t, s0, 0.16);
    const base = BEAST.lerpPose(BK.stand, BK.headLow, 0.45), pose = BEAST.lerpPose(base, BK.alert, toss);
    const lf = BEAST.life(t, 22, { sick: 0.6 }); lf.trem += 5 * sh * Math.sin(t * 70); lf.earF = Math.max(lf.earF, sh);
    const gx = 150 + 4 * sh * Math.sin(t * 64), gy = 1262, gs = 0.86, ring = [62, 1018];
    P4.contact(ctx, gx, gy, 110, 11, 0.45);
    BEAST.draw(ctx, gx, gy, gs, 'goat', 'goatred', pose, t, { seed: 22, dir: 1, life: lf, L, rim: 'rgba(255,220,190,0.6)' });
    // the tether from its neck to a ring in the alley wall
    const G = BEAST.geom('goat', pose, t, { seed: 22, life: lf }), nk = BEAST.toScreen(gx, gy, gs, 'goat', 1, G.HT([-26, 70]));
    ctx.save(); ctx.strokeStyle = '#4a3a30'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(ring[0], ring[1], 11, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#6a5234'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(nk[0], nk[1]); ctx.quadraticCurveTo((nk[0] + ring[0]) / 2, Math.max(nk[1], ring[1]) + 50 - 30 * sh, ring[0], ring[1] + 10); ctx.stroke(); ctx.restore();
};
LB.shot5 = function (ctx, t, lt) {
    const LA = LB.LA;
    const z = 1.02 + 0.03 * smooth(clamp(lt / 0.9)), cx = 520, cy = 980, dx = -lt * 10;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(LB.streetBG(), -30 + dx, 0);
    // dust drifting down the alley, catching the doorway lamp
    LB.specks(ctx, t, 30.0, 70, 31, { ramp: 0.01, v: 0.6, s: 1.2, warm: 0.4, flake: 0.5, c: '#4a4044', cw: '#f0b080', wind: 10 });
    ctx.save(); ctx.translate(dx, 0);
    LB.goat5(ctx, t, LA.L);
    const MA = LB.MA5, MU = LB.MU5, BO = LB.BO5;
    P4.contact(ctx, MA.x, MA.y, 74, 9, 0.5);
    LB.lowres(ctx, 0.7, x => QT.humanLive(x, MA.x, MA.y, MA.s, LB.manP, LB.manPF5, LA, t, { live: { seed: 7.7, gazeAmt: 0.2 } }), { slot: 'ma5', R: [540, 480, 1040, 1280] });
    const [Lc, lx] = QT.layer('LB5', ctx);
    P4.contact(lx, MU.x, MU.y, 84, 10, 0.55); P4.contact(lx, BO.x, BO.y, 56, 8, 0.5);
    QT.humanLive(lx, MU.x, MU.y, MU.s, LB.mumP, LB.mumPF5, LA, t, { live: { seed: 4.9, gazeAmt: 0.25 },
        props: (c, K, arms, st) => { if (st !== 'front') return;   // a soft flush on the stinging forearm (no sores)
            const A = arms.L, m = P4.v(A.E, A.Wr, 0.55); c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = rg(c, m[0], m[1], 0, 60, [[0, 'rgba(220,120,110,0.5)'], [1, 'rgba(220,120,110,0)']]); c.beginPath(); c.arc(m[0], m[1], 60, 0, TAU); c.fill(); c.restore(); } });
    QT.humanLive(lx, BO.x, BO.y, BO.s, LB.boyP, LB.boyPF5, LA, t, { live: { seed: 2.6, gazeAmt: 0.2 } });
    LB.shadow(ctx, Lc, MU.y, { a: 0.35, k: 0.18, skew: 0.8, blur: 6 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore();
    ctx.restore();
    ctx.restore();
    // the dust falling between us and them, a cold veil from above
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, 0, 0, 700, [[0, 'rgba(70,60,76,0.5)'], [1, 'rgba(70,60,76,0)']]); ctx.fillRect(0, 0, W, 700); ctx.restore();
    LB.specks(ctx, t, 30.0, 170, 93, { ramp: 0.01, v: 1.1, s: 1.7, warm: 0.3, flake: 0.7, c: '#6a6268', cw: '#d8ccc4', wind: 22 });
};

// ================================================================ LB6 Pharaoh's hall: the magicians cannot stand (31.343-32.239)
// Exodus 9:11. Over Moses' shoulder (he does not move): Djedi, the chief magician, holds his bandaged forearm; his knee
// gives way on the clap (31.791) and he goes down on one knee. Rensi turns away covering his arm with his stole.
// Pharaoh stands rigid on the dais. A draught bends the lamp flames and the light turns cold: the storm is coming.
LB.LH = QT.lit(0.5, '#ffc890', '#1c1626', '#ffd8a8', { rimK: 0.85, rimA: 0.62 });
LB.LAMPS6 = [[430, 1010, 300], [960, 1050, 340]];
LB.hallBG = function () {
    const Lw = LB.LH.Lw;
    return W4.cache('LB_hall', W, H, x => {
        // the ceiling: deep blue with yellow stars; an architrave
        x.fillStyle = lg(x, 0, 0, 0, 270, [[0, '#0e1430'], [1, '#1c2a58']]); x.fillRect(0, 0, W, 270);
        x.fillStyle = '#d6a648'; { const r = rngFrom(5); for (let i = 0; i < 60; i++) { const sx = r() * W, sy = r() * 230, s = 4 + r() * 3; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? s * 0.4 : s; x.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } x.fill(); } }
        const look = W4.look(Lw, { tex: 'plaster', texA: 0.5, texS: 0.9, core: 0.45, coreBlur: 40, occ: 0.35, hi: 0.2 });
        P4.paint(x, [-20, 250, W + 20, 1010], [P4.poly([[-20, 1000], [-20, 262], [W + 20, 262], [W + 20, 1000]])], '#a88a6e', look, a => {
            a.fillStyle = QT.GC.blue; a.fillRect(-20, 262, W + 40, 16); a.fillStyle = QT.GC.red; a.fillRect(-20, 280, W + 40, 8); a.fillStyle = QT.GC.gold; a.fillRect(-20, 290, W + 40, 6);
            a.fillStyle = '#4a3a3a'; a.fillRect(-20, 930, W + 40, 70); a.fillStyle = QT.GC.red; a.fillRect(-20, 924, W + 40, 6);
        });
        for (let i = 0; i < 9; i++) QT.glyphColumn(x, 60 + i * 120, 330, 900, 400 + i, 0.8);
        // clerestory slits high on the right
        x.fillStyle = '#0a0a14'; x.fillRect(640, 300, 300, 60); x.fillStyle = '#b89a78'; for (let i = 0; i < 9; i++) x.fillRect(646 + i * 34, 300, 12, 60);
        // the dais, the throne, the fans
        for (let k = 0; k < 3; k++) { const w2 = 460 - k * 50, y = 1000 - k * 22; x.fillStyle = k % 2 ? '#6a5a5a' : '#7a6a66'; x.fillRect(520 - w2 / 2, y - 22, w2, 22); x.fillStyle = 'rgba(255,230,200,0.25)'; x.fillRect(520 - w2 / 2, y - 22, w2, 3); }
        P4.paint(x, [430, 700, 610, 940], [P4.poly([[450, 934], [456, 720], [584, 720], [590, 934]])], '#c89a48', W4.look(Lw, { tex: 'wood', texA: 0.3, core: 0.6, coreBlur: 12, hi: 0.5 }), a => {
            a.fillStyle = QT.GC.blue; for (let i = 0; i < 6; i++) a.fillRect(466 + i * 20, 740, 10, 120); a.fillStyle = '#e8dcc4'; a.fillRect(462, 870, 116, 12); });
        for (const [bx, sd] of [[392, -1], [648, 1]]) { x.save(); x.translate(bx, 934); x.scale(0.55, 0.55); QT.flabellum(x, [0, 0], [sd * 30, -380], Lw); x.restore(); }
        // columns: two behind, one huge in the near right foreground
        QT.papyrusColumn(x, 250, 300, 1016, 42, Lw, 11); QT.papyrusColumn(x, 790, 300, 1030, 44, Lw, 12);
        // the floor: dark polished stone, reflections, a red runner to the dais
        x.fillStyle = lg(x, 0, 1000, 0, H, [[0, '#4a3c3c'], [1, '#161218']]); x.fillRect(0, 1000, W, H - 1000);
        x.save(); x.globalAlpha = 0.18; x.fillStyle = '#d8c09a'; x.fillRect(220, 1016, 60, 420); x.fillRect(760, 1030, 64, 420); x.fillStyle = '#e8c070'; x.fillRect(450, 1004, 140, 260); x.restore();
        x.fillStyle = '#6a2622'; x.beginPath(); x.moveTo(470, 1002); x.lineTo(570, 1002); x.lineTo(760, H); x.lineTo(280, H); x.fill();
        x.strokeStyle = 'rgba(214,166,72,0.6)'; x.lineWidth = 4; x.beginPath(); x.moveTo(478, 1004); x.lineTo(300, H); x.moveTo(562, 1004); x.lineTo(740, H); x.stroke();
        for (const [cx, b, hh] of LB.LAMPS6) { QT.lampStand(x, cx, b, hh, Lw); P4.contact(x, cx, b, 50, 6, 0.5); }
        QT.papyrusColumn(x, 1060, -40, 1600, 110, Lw, 13);
        x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(70,56,70,0.6)'; x.fillRect(930, 0, 200, 1600); x.restore();
        x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = lg(x, 0, 1300, 0, H, [[0, 'rgba(60,40,60,0)'], [1, 'rgba(30,20,30,0.8)']]); x.fillRect(0, 1300, W, H - 1300); x.restore();
    });
};
LB.MO6 = { x: 128, y: 1700, s: 1.2 };
// Moses does not move in this shot: he is painted once (eyes open, and once mid-blink) and only breathes
LB.MOB6 = [-260, 360, 760, 1920];
LB.moses6 = function (blink) {
    const B = LB.MOB6, MO = LB.MO6, LH = LB.LH;
    return W4.cache('LB_mo6_' + blink, B[2] - B[0], B[3] - B[1], x => { x.translate(-B[0], -B[1]);
        QT.humanLive(x, MO.x, MO.y, MO.s, C5.moses, tt => { const p = LB.mosesPF6(tt); if (blink) p.head.ex.blink = 1; return p; }, LH, 31.5, { live: { seed: 3.3, gazeAmt: 0, blinkK: 0 },
            props: (c, K, arms, st) => { if (st === 'front') { const g = C5.grip(arms.R, K.D.hand); C5.staff(c, g, 0.03, 1000, { L: LH.L, crook: 1, w: 14 }); } } }); });
};
LB.mosesPF6 = tt => ({ fd: 1, yaw: 0.4, lean: 0.02, legL: { f: [-60, 0] }, legR: { f: [70, 0] },
    armR: { w: [116, -500], hand: 'grip', bend: 1, front: true, ha: 0.1 + 0.05 * LB.hit(tt, 31.791, 0.3) }, armL: { w: [-70, -420], hand: 'relax', bend: 1 },
    head: { ex: { yaw: 0.4, pitch: 0.06, browDown: 0.35, press: 0.45, lookX: 0.55, lookY: 0.2 } } });
LB.DJ6 = { x: 640, y: 1192, s: 0.66 };
LB.FALL6 = 31.791;
LB.STAFF6 = [[-196, 0], [-116, -1070]];   // planted in front of him (figure space)
LB.onStaff = h => P4.v(LB.STAFF6[0], LB.STAFF6[1], h / 1070);
// Djedi leans his weight on his staff (far hand), the bandaged near forearm held against his chest; he tries to
// straighten and face Moses (31.55), his legs tremble; on the clap (31.791) his knees give and he goes down onto both
// knees, the hand sliding down the staff, his head bowed
LB.djediPF6 = function (tt) {
    const sob = Math.max(0, Math.sin(TAU * (tt - 31.8) / 0.4)) ** 2 * LB.ramp(tt, 31.85, 31.95);
    const hands = h => ({ armL: { w: LB.onStaff(h), hand: 'grip', bend: -1, ha: 0.1 }, armR: { w: K => P4.add(K.at(0, 132), [-34, 0]), hand: 'fist', bend: -1, front: true, ha: 0.3 } });
    const lean = Object.assign({ fd: -1, yaw: -0.3, lean: 0.14, bend: 0.1, hipY: -432, legL: { f: [-44, 0] }, legR: { f: [56, 0] },
        head: { ex: { yaw: -0.3, pitch: 0.26, strain: 0.6, squint: 0.7, browIn: 1, browUp: 0.4, press: 0.5, sweat: 0.7, flush: 0.3, lookX: -0.3, lookY: 0.4 } } }, hands(480));
    const up = Object.assign({}, lean, { lean: 0.02, bend: 0, hipY: -446, head: { ex: { yaw: -0.32, pitch: -0.04, strain: 0.9, squint: 0.5, browIn: 1, browUp: 0.55, press: 0.7, sweat: 0.8, flush: 0.35, lookX: -0.6, lookY: -0.05 } } }, hands(540));
    const give = Object.assign({}, up, { hipY: -372, lean: 0.2, bend: 0.12, legL: { f: [-44, 0], bend: 1 }, legR: { f: [56, 0], bend: 1 },
        head: { ex: { yaw: -0.3, pitch: 0.2, squint: 1, clench: 0.6, strain: 0.9, browIn: 1, browUp: 0.3, sweat: 0.9, flush: 0.35, lookY: 0.4 } } }, hands(430));
    const kneel = Object.assign({}, give, { hipY: -236, lean: 0.3, bend: 0.26, shrug: 0.3, legL: { f: [150, 0], bend: 1, kneel: true }, legR: { f: [205, 0], bend: 1, kneel: true },
        head: { ex: { yaw: -0.3, pitch: 0.42, squint: 1, clench: 0.7, strain: 0.9, browIn: 1, browUp: 0.2, sweat: 0.9, flush: 0.35, lookY: 0.5 } } }, hands(330));
    const settle = Object.assign({}, kneel, { lean: 0.34, bend: 0.3 }, hands(306));
    const p = HU.seq([[31.3, lean], [31.5, lean], [31.66, up], [LB.FALL6 - 0.02, up], [LB.FALL6 + 0.05, give], [31.94, kneel], [32.24, settle]], tt);
    const trem = (1 - LB.ramp(tt, LB.FALL6, LB.FALL6 + 0.1)) * LB.ramp(tt, 31.5, 31.66);
    p.x = (p.x || 0) + 3 * trem * Math.sin(TAU * 7.3 * tt); p.hipY = (p.hipY ?? -442) + 4 * trem * Math.sin(TAU * 9.1 * tt);
    p.shrug = (p.shrug || 0) + 0.3 * sob; p.breath = 0.5 * sob;
    return p;
};
// the bandage: linen turns round the forearm (figure space), lit on one edge
LB.bandage = function (c, A) {
    c.save(); c.lineCap = 'round';
    for (let k = 0; k < 5; k++) { const u = 0.2 + k * 0.15, p = P4.v(A.E, A.Wr, u), d = P4.nrm(P4.sub(A.Wr, A.E)), n = P4.perp(d);
        c.strokeStyle = '#e8e0d0'; c.lineWidth = 9; c.beginPath(); c.moveTo(p[0] + n[0] * 22 - d[0] * 6, p[1] + n[1] * 22 - d[1] * 6); c.lineTo(p[0] - n[0] * 22 + d[0] * 6, p[1] - n[1] * 22 + d[1] * 6); c.stroke();
        c.strokeStyle = 'rgba(120,100,80,0.45)'; c.lineWidth = 1.6; c.stroke(); }
    c.restore();
};
LB.RE6 = { x: 884, y: 1168, s: 0.6 };
LB.rensiPF6 = function (tt) {
    const fl = LB.hit(tt, LB.FALL6 + 0.03, 0.22), arm = [30, -476];
    const a = { fd: 1, yaw: 0.3, x: 0, lean: 0.06, legL: { f: [-40, 0] }, legR: { f: [44, 0] },
        armL: { w: arm, hand: 'relax', bend: 1, front: true }, armR: { w: K => P4.add(P4.v(K.S.shL, arm, 0.78), [4, -6]), hand: 'cover', bend: -1, front: true },
        head: { ex: { yaw: -0.2, pitch: 0.1, browIn: 0.9, browUp: 0.5, squint: 0.4, lookX: -0.7, lookY: 0.2, frown: 0.4, sweat: 0.5, flush: 0.3 } } };
    const lift = Object.assign({}, a, { x: 20, legR: { f: [80, -26] } }), step = Object.assign({}, a, { x: 40, legR: { f: [110, 0] } });
    const look = Object.assign({}, step, { shrug: 0.4, head: { ex: { yaw: -0.36, pitch: 0.04, wide: 0.6, browUp: 1, browIn: 0.8, lookX: -0.9, lookY: 0.3, jaw: 0.15, sweat: 0.5, flush: 0.3 } } });
    const p = HU.seq([[31.3, a], [31.42, a], [31.52, lift], [31.62, step], [LB.FALL6, step], [LB.FALL6 + 0.12, look], [32.24, look]], tt);
    p.shrug = (p.shrug || 0) + 0.3 * fl;
    return p;
};
LB.PH6 = { x: 520, y: 934, s: 0.28 };
LB.pharaohPF6 = tt => { const f = LB.ramp(tt, 31.82, 32.0);
    return { fd: 1, yaw: 0.1, lean: 0.08 * f, legL: { f: [-38, 0] }, legR: { f: [40, 0] }, armL: { w: [-10, -470], hand: 'fist', bend: 1, front: true }, armR: { w: [40, -480], hand: 'fist', bend: -1, front: true },
        head: { ex: { yaw: 0.1 + 0.15 * f, pitch: 0.02 + 0.12 * f, browDown: 0.8, press: 0.6, lookX: 0.3 * f, lookY: 0.3 * f } } };
};
LB.shot6 = function (ctx, t, lt) {
    const LH = LB.LH, cold = LB.ramp(t, 31.95, 32.239);
    const z = 1 + 0.03 * smooth(clamp(lt / 0.9)), cx = 640, cy = 900;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(LB.hallBG(), 0, 0);
    // the lamps; a draught bends them as the light turns
    for (const [lx0, b, hh] of LB.LAMPS6) QT.lampFlame(ctx, [lx0 + 6, b - hh - 2], t, lx0, 1 - 0.35 * cold, 0.9 * cold, 1.1);
    // Pharaoh on the dais
    P4.contact(ctx, LB.PH6.x, LB.PH6.y, 34, 5, 0.45);
    LB.lowres(ctx, 0.6, x => QT.humanLive(x, LB.PH6.x, LB.PH6.y, LB.PH6.s, C4.pharaoh, LB.pharaohPF6, LH, t, { live: { seed: 9.6 } }), { slot: 'ph6', R: [420, 620, 620, 970] });
    // the clerestory shaft onto the magicians, warm then cold
    P4.shaft(ctx, [646, 330], [940, 330], [430, 1200], [820, 1220], '#' + mix('#ffd9a0', '#a8c0ff', cold).map(v => v.toString(16).padStart(2, '0')).join(''), 0.2 + 0.08 * cold, 17, t);
    // the magicians
    const RE = LB.RE6, DJ = LB.DJ6;
    P4.contact(ctx, RE.x + 20, RE.y, 62, 8, 0.5);
    LB.lowres(ctx, 0.66, x => QT.humanLive(x, RE.x, RE.y, RE.s, C5.rensi, LB.rensiPF6, LH, t, { live: { seed: 7.1, gazeAmt: 0.2 } }), { slot: 're6', R: [690, 540, 1080, 1230] });
    const [Lc, lx] = QT.layer('LB6', ctx);
    P4.contact(lx, DJ.x, DJ.y, 70, 9, 0.55);
    QT.humanLive(lx, DJ.x, DJ.y, DJ.s, C5.djedi, LB.djediPF6, LH, t, { live: { seed: 6.6, gazeAmt: 0.15 },
        props: (c, K, arms, st) => { if (st === 'back') W4.staff(c, LB.STAFF6[1], LB.STAFF6[0], LH.Lw, 3.2); if (st === 'front') LB.bandage(c, arms.R); } });
    LB.shadow(ctx, Lc, DJ.y, { a: 0.4, k: 0.16, skew: -0.7, blur: 6 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore();
    // Moses in the near left, still, his staff planted (over his shoulder)
    const MO = LB.MO6;
    P4.contact(ctx, MO.x + 10, MO.y, 150, 14, 0.5);
    { const bl = (t > 31.6 && t < 31.7) || (t > 32.06 && t < 32.16), br = 1 + 0.004 * Math.sin(TAU * 0.6 * (t - 31.3));
      ctx.save(); ctx.translate(MO.x, MO.y); ctx.scale(1, br); ctx.translate(-MO.x, -MO.y); ctx.drawImage(LB.moses6(bl ? 1 : 0), LB.MOB6[0], LB.MOB6[1]); ctx.restore(); }
    ctx.restore();
    // the cold of the coming storm
    if (cold > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(110,130,196,${0.55 * cold})`; ctx.fillRect(0, 0, W, H); ctx.restore();
        P4.light(ctx, 790, 330, 700, '#9ab4ff', 0.3 * cold, 'screen', 1.2); }
};

// ================================================================ the shot list
F5.shot(LB.T.a, LB.T.c1, LB.shot1, { grade: 'rgba(90,70,40,0.14)', vig: 0.42, grain: 0.06 });
F5.shot(LB.T.c1, LB.T.c2, LB.shot2, { grade: 'rgba(90,70,40,0.14)', vig: 0.48, grain: 0.06 });
F5.shot(LB.T.c2, LB.T3, LB.shot3a, { grade: 'rgba(100,70,50,0.16)', vig: 0.5, grain: 0.06 });
F5.shot(LB.T3, LB.T.c3, LB.shot3b, { grade: 'rgba(100,70,50,0.16)', vig: 0.56, grain: 0.06 });
F5.shot(LB.T.c3, LB.T.c4, LB.shot4, { grade: 'rgba(70,40,60,0.16)', vig: 0.52, grain: 0.07 });
F5.shot(LB.T.c4, LB.T.c5, LB.shot5, { grade: 'rgba(70,60,70,0.18)', vig: 0.55, grain: 0.07 });
F5.shot(LB.T.c5, LB.T.b, LB.shot6, { grade: 'rgba(50,40,70,0.16)', vig: 0.58, grain: 0.07 });
