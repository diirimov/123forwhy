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
      QT.humanLive(ctx, B.x, B.y, B.s, C4.nebet, LB.nebetPF1, LS, t, { live: { seed: 3.1 } }); }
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
    QT.shadow(ctx, Lc, oy, { a: 0.42, k: 0.2, skew: 1.1, blur: 6 });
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
    return LB._yT = { poll, cheek, jaw, nx: poll[0] + 300, ny: Y.oy - 40, ns: 0.98 };
};
LB.nakhtPF2 = function (tt) {
    const Y = LB.yT(), F = LB.toFig(Y.nx, Y.ny, Y.ns);
    const bow = smooth(clamp((tt - 27.36) / 0.4));
    // his right hand strokes the ox's cheek (slow, uneven), the left rests on the poll; the chest heaves in sobs
    const st = 0.5 - 0.5 * Math.cos(TAU * clamp((tt - 26.42) / 0.95) * 1.0), sob = Math.max(0, Math.sin(TAU * (tt - 26.55) / 0.62)) ** 3 * (1 - bow * 0.5);
    const cheek = P4.add(P4.v(Y.cheek, Y.jaw, 0.25 + 0.5 * st), [6, -6 + 8 * st]);
    return { fd: -1, yaw: -0.42, hipY: -214, lean: 0.4 + bow * 0.26, bend: 0.3 + bow * 0.25, shrug: 0.5 * sob, breath: 0.6 * sob,
        armL: { w: F(P4.add(Y.poll, [-4 + 6 * bow, 6])), hand: 'open', bend: 1, ha: -0.4 },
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
LB.shot2 = function (ctx, t, lt) {
    const LS = QT.LS, Lw = LS.Lw, Y = LB.Y, YT = LB.yT();
    // a slow push onto Nakht as he bows (motivated by the eye closing)
    const z = 1.04 + 0.05 * smooth(clamp(lt / 1.34)), cx = 700, cy = 980;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(QT.yardBG(), -40 - lt * 5, 0);
    // the doorway pair (Nebet in the dark of the byre, Tiy hugging the goat at the threshold): one layer, one shadow
    const [Tc, tx] = QT.layer('LB2t', ctx);
    { const B = LB.neb2; const dark = { key: '#d8a878' };
      QT.humanLive(tx, B.x, B.y, B.s, C4.nebet, LB.nebetPF2, QT.lit(-0.62, '#c89a6a', '#1e1218', '#ffe6bc', { rimK: 0.95 }), t, { live: { seed: 4.4, gazeAmt: 0.4 } });
      void dark; }
    // the doorway's darkness falls over her lower body (she stands inside)
    tx.save(); tx.globalCompositeOperation = 'source-atop'; tx.fillStyle = lg(tx, 90, 0, 330, 0, [[0, 'rgba(18,10,8,0.55)'], [0.7, 'rgba(18,10,8,0.25)'], [1, 'rgba(18,10,8,0)']]); tx.fillRect(90, 560, 220, 320); tx.restore();
    const T = LB.tiy2, gs = T.s * 1.92, gx = T.x - 312 * T.s, gy = T.y, TM = tx.getTransform();
    QT.humanLive(tx, T.x, T.y, T.s, C4.tiy, LB.tiyPF2, LS, t, { live: { seed: 2.2, gazeAmt: 0.3 },
        props: (c, K, arms, st) => { if (st === 'back') { c.save(); c.setTransform(TM); BEAST.draw(c, gx, gy, gs, 'goat', 'goatpied', BEAST.lerpPose(BK.stand, BK.headLow, 0.3), t, { seed: 4, L: LS.L, rim: 'rgba(255,232,196,0.7)' }); c.restore(); } } });
    QT.shadow(ctx, Tc, T.y, { a: 0.3, k: 0.16, skew: 0.9, blur: 5 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Tc, 0, 0); ctx.restore();
    // the ox lies close to camera with its head on the ground; Nakht kneels behind its head and cradles it
    const [Lc, lx] = QT.layer('LB2', ctx);
    const lid = 0.5 + 0.5 * smooth(clamp((t - 27.30) / 0.3));
    const breath = 1.1 - 0.7 * LB.ramp(t, 27.3, 27.7);
    const LM = lx.getTransform();
    QT.humanLive(lx, YT.nx, YT.ny, YT.ns, C4.nakht, LB.nakhtPF2, LS, t, { live: { seed: 1.7, gazeAmt: 0.25, blinkK: 0.6 },
        props: (c, K, arms, st) => { if (st === 'back') { c.save(); c.setTransform(LM); BEAST.draw(c, Y.ox, Y.oy, Y.os, 'ox', 'red', Y.oxP, t, Object.assign({}, Y.oo, { lid, L: LS.L, rim: 'rgba(255,232,190,0.9)', breathRate: breath })); c.restore(); } } });
    QT.shadow(ctx, Lc, Y.oy, { a: 0.4, k: 0.14, skew: 0.9, blur: 8 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore();
    // foreground: the yoke he will not use again, fodder, a water jar and bowl, a basket
    W4.yoke(ctx, 560, 1640, 1.35, -0.08, Lw);
    W4.sheaves(ctx, 120, 1900, 1.5, 3, Lw, 7);
    W4.jar(ctx, 1010, 1900, 2.2, Lw, { c: '#a85a32', band: 'rgba(40,70,100,0.75)' });
    P4.paint(ctx, [700, 1700, 960, 1840], [P4.path([[720, 1760], [740, 1800], [830, 1812], [920, 1800], [940, 1760]], true, 0.4)], '#a65c36', W4.look(Lw, { tex: 'plaster', texA: 0.4, core: 0.6, coreBlur: 10 }), a => { a.fillStyle = '#5a6a6a'; a.beginPath(); a.ellipse(830, 1762, 104, 14, 0, 0, TAU); a.fill(); a.fillStyle = 'rgba(255,240,220,0.35)'; a.beginPath(); a.ellipse(800, 1760, 40, 4, 0, 0, TAU); a.fill(); });
    W4.basket(ctx, 90, 1880, 1.7, Lw, 5, { fill: '#9a8040' });
    ctx.restore();
};

// ================================================================ LB3 the idle plough, low wide
LB.LF = QT.lit(-0.7, '#ffcf98', '#3a2632', '#ffe0b0', { rimK: 0.85, rimA: 0.6 });
LB.VP = [700, 905];   // the field's vanishing point (on the horizon)
LB.fieldBG = function () {
    const Lw = LB.LF.Lw, VP = LB.VP;
    return W4.cache('LB_field', W + 160, H, (x, w, h) => {
        x.translate(80, 0);
        // late sun, low on the left, behind a veil of haze; vultures will circle in it
        W4.sky(x, -80, 0, W + 160, 940, [[0, '#8e909e'], [0.35, '#c2aa98'], [0.7, '#e6c49a'], [1, '#f2d4a4']], { wash: 0.35, sun: [150, 640, 52, '#fff0c8', 0.95] });
        x.drawImage(W4.cloudField('LB_fHi', W + 160, 380, 23, { oct: [[480, 60, 0.5], [190, 26, 0.3], [70, 12, 0.2]], env: v => 0.7 + 0.45 * Math.sin(v * Math.PI), th: 0.52, soft: 0.16, sun: [230, 560], off: 30, light: '#fdeed6', base: '#d2bca8', shade: '#9a8c96', amb: 0.55, edgeK: 1.0, thickK: 0.8, alpha: 0.75 }), -80, 120);
        x.drawImage(W4.streaks('LB_fS', W + 160, 300, 7, '#f8e4c0', 0.5), -80, 560);
        // far: a village on a rise, a temple pylon, a line of palms (all in haze)
        const far = 'rgba(196,170,140,1)';
        x.save(); x.fillStyle = far;
        for (let i = 0; i < 11; i++) { const bx = -60 + i * 104 + (i % 3) * 14, bh = 22 + (i * 29 % 34); x.fillRect(bx, VP[1] - bh, 66 + (i % 3) * 18, bh + 4); }
        x.restore();
        W4.pylon(x, 880, VP[1] + 2, 0.2, Lw, { c: '#cdb492' });
        for (let i = 0; i < 12; i++) { const px = -50 + i * 100 + (i * 37 % 44); x.save(); x.globalAlpha = 0.7; W4.palm(x, px, VP[1] + 6, 0.26 + (i % 3) * 0.05, 200 + i, 0, { L: Lw, noDates: true, frond: '#7a8a5c', trunk: '#9a8468' }); x.restore(); }
        W4.fade(x, -80, 600, W + 160, 330, '#e8cca2', 0.45);
        // the field: earth from the horizon to the camera
        W4.ground(x, -80, VP[1], W + 160, h, '#b89a74', '#7a5a3c', 41, { pebbles: 160, prints: 10 });
        x.fillStyle = lg(x, 0, VP[1] - 4, 0, VP[1] + 60, [[0, 'rgba(240,214,170,0.9)'], [1, 'rgba(240,214,170,0)']]); x.fillRect(-80, VP[1] - 4, W + 160, 64);
        // furrows: ridges and troughs that run to the vanishing point; ploughed on the left, they stop mid-field (the
        // work abandoned); the right half is unploughed stubble with green shoots
        const stopU = 0.56;   // how far toward the camera the ploughing reached (0 = horizon)
        for (let i = -26; i <= 10; i++) {
            const xb = VP[0] + i * 95, yb = h + 40;
            const yEnd = lerp(VP[1], yb, stopU + 0.44 * clamp((i + 26) / 30) ** 3), xEnd = lerp(VP[0], xb, (yEnd - VP[1]) / (yb - VP[1]));
            const g = x.createLinearGradient(0, VP[1], 0, yEnd);
            g.addColorStop(0, 'rgba(70,44,28,0.05)'); g.addColorStop(1, 'rgba(70,44,28,0.5)');
            x.strokeStyle = g; x.lineWidth = 2 + 18 * ((yEnd - VP[1]) / (yb - VP[1])); x.beginPath(); x.moveTo(VP[0] + i * 3, VP[1] + 2); x.lineTo(xEnd, yEnd); x.stroke();
            const g2 = x.createLinearGradient(0, VP[1], 0, yEnd); g2.addColorStop(0, 'rgba(255,226,180,0.02)'); g2.addColorStop(1, 'rgba(255,226,180,0.3)');
            x.strokeStyle = g2; x.lineWidth = 1 + 7 * ((yEnd - VP[1]) / (yb - VP[1])); x.beginPath(); x.moveTo(VP[0] + i * 3 + 6, VP[1] + 2); x.lineTo(xEnd + 30, yEnd); x.stroke();
            // the clod where each furrow ends
            x.fillStyle = 'rgba(80,54,34,0.55)'; const rr = 4 + 16 * ((yEnd - VP[1]) / (yb - VP[1])); x.beginPath(); x.ellipse(xEnd + rr * 0.4, yEnd + rr * 0.2, rr * 1.4, rr * 0.55, 0, 0, TAU); x.fill();
        }
        // unploughed stubble on the right with sparse green shoots
        { const r = rngFrom(77); x.lineCap = 'round';
          for (let i = 0; i < 900; i++) { const v = r() ** 1.6, yy = lerp(VP[1] + 4, h, v), xx = lerp(VP[0] - 40, W + 80, r()) + (r() - 0.5) * 40, s = 0.4 + v * 3;
            if ((xx - VP[0]) < (yy - VP[1]) * 0.15) continue;
            x.strokeStyle = r() < 0.25 ? 'rgba(110,140,60,0.7)' : 'rgba(190,160,100,0.7)'; x.lineWidth = 0.8 * s; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + (r() - 0.5) * 4 * s, yy - (4 + r() * 6) * s); x.stroke(); } }
        // a long irrigation ditch along the field edge (left), catching the sky
        x.save(); x.strokeStyle = 'rgba(150,170,190,0.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(VP[0] - 30, VP[1] + 3); x.lineTo(-80, 1300); x.stroke(); x.strokeStyle = 'rgba(60,40,30,0.35)'; x.lineWidth = 8; x.beginPath(); x.moveTo(VP[0] - 34, VP[1] + 5); x.lineTo(-90, 1312); x.stroke(); x.restore();
        x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = lg(x, 0, 1500, 0, 1920, [[0, 'rgba(120,90,110,0)'], [1, 'rgba(80,56,76,0.7)']]); x.fillRect(-80, 1500, W + 160, 420); x.restore();
    });
};
// the ard plough of the tomb paintings: two handles (stilts) joined at the share, a long beam forward to the yoke
LB.plough = function (ctx, x, y, s, Lw) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    P4.contact(ctx, 60, 6, 420, 22, 0.5);
    const look = W4.look(Lw, { tex: 'wood', texA: 0.5, texS: 0.7, core: 0.6, coreBlur: 6, hi: 0.5, hiBlur: 3, inkW: 1.2 });
    const beam = P4.limb([[-60, -6], [140, -16], [360, -8], [560, 4]], u => 11 - 3 * u, { n: 40 });
    const share = P4.path([[-130, -10], [-40, -40], [-6, -22], [-20, 4], [-128, 2]], true, 0.4);
    const stilt1 = P4.limb([[-70, -24], [-150, -180], [-200, -290]], u => 9 - 3 * u, { n: 20 }), stilt2 = P4.limb([[-40, -26], [-90, -190], [-108, -300]], u => 9 - 3 * u, { n: 20 });
    const grip = P4.limb([[-206, -290], [-100, -306]], () => 6, { n: 8 });
    P4.paint(ctx, [-260, -360, 600, 40], [stilt1, grip], '#6c4c2e', Object.assign({}, look, { core: 0.8 }));
    P4.paint(ctx, [-260, -360, 600, 40], [beam, share, stilt2], '#8a6440', look, a => {
        a.fillStyle = '#4a4440'; a.beginPath(); a.moveTo(-130, -8); a.lineTo(-96, -24); a.lineTo(-92, 0); a.closePath(); a.fill();   // the bronze tip
        a.strokeStyle = 'rgba(214,190,140,0.9)'; a.lineWidth = 3; for (let k = 0; k < 5; k++) { a.beginPath(); a.moveTo(-60 + k * 6, -48); a.lineTo(-66 + k * 6, -10); a.stroke(); }   // lashing
        a.strokeStyle = 'rgba(70,50,30,0.5)'; a.lineWidth = 1; for (let k = 0; k < 5; k++) { a.beginPath(); a.moveTo(-57 + k * 6, -48); a.lineTo(-63 + k * 6, -10); a.stroke(); }
    });
    // earth piled on the share where it stopped
    ctx.fillStyle = 'rgba(90,62,40,0.9)'; ctx.beginPath(); ctx.ellipse(-150, 0, 50, 14, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(200,160,110,0.45)'; ctx.beginPath(); ctx.ellipse(-160, -6, 30, 5, 0, 0, TAU); ctx.fill();
    ctx.restore();
};
LB.ipy3 = { x: 760, y: 1300, s: 0.66 };
LB.ipyPF3 = function (tt) {
    const sink = smooth(clamp((tt - 28.16) / 0.32));
    // he holds the empty halter; on the clap his shoulders sink, the rope hand drops, his head goes down
    return { fd: -1, yaw: -0.22, lean: 0.04 + 0.12 * sink, bend: 0.05 + 0.18 * sink, shrug: 0.3 - 0.8 * sink, breath: 0.6 * (1 - sink),
        armR: { w: [-90, -470 + 60 * sink], hand: 'grip', bend: 1, front: true, ha: 0.2 }, armL: { w: [-40 + 20 * sink, -380 + 30 * sink], hand: 'relax', bend: 1 },
        legL: { f: [-50, 0] }, legR: { f: [46, 0] },
        head: { ex: { yaw: -0.3 + 0.1 * sink, pitch: 0.05 + 0.32 * sink, browIn: 0.8, browUp: 0.55 - 0.2 * sink, lookY: 0.2 + 0.4 * sink, squint: 0.25 + 0.3 * sink, frown: 0.5, press: 0.3 } } };
};
LB.scribeP = Object.assign(C5.citizen(611, { female: false, elder: true }), { hair: 'shaved', attire: 'kilt', linen: '#f4eee0', kiltLen: 0.98, belt: '#d8c8a8', collar: false, kohl: 0.8 });
LB.scribePF3 = tt => {
    const ph = (tt - 27.76) / 0.9;   // a slow walk along the field edge, writing as he goes
    const step = Math.sin(TAU * ph * 1.1);
    return { fd: 1, yaw: 0.28, x: 0, lean: 0.12, bend: 0.12, armL: { w: [60, -560], hand: 'grip', bend: -1, front: true, ha: -0.8 }, armR: { w: [70 + 10 * Math.sin(tt * 9), -600 + 6 * Math.sin(tt * 13)], hand: 'grip', bend: -1, front: true, ha: 0.6 },
        legL: { f: [-30 + 28 * step, -12 * Math.max(0, step)] }, legR: { f: [30 - 28 * step, -12 * Math.max(0, -step)] }, head: { ex: { yaw: 0.3, pitch: 0.35, lookY: 0.6, browIn: 0.4 } } };
};
LB.shot3 = function (ctx, t, lt) {
    const LF = LB.LF, Lw = LF.Lw;
    // a lateral track right-to-left past the plough (foreground parallax), low and steady
    const tr = lt * 46;
    ctx.save();
    ctx.drawImage(LB.fieldBG(), -80 + tr * 0.35, 0);
    for (let i = 0; i < 5; i++) W4.vulture(ctx, 300 + i * 130 + tr * 0.2, 470 + (i % 2) * 50, 0.3 + i * 0.03, t + i * 1.3, 13 + i, 'rgba(70,48,52,0.7)');
    // far: the fallen herd at the field's end and the scribe counting them
    ctx.save(); ctx.translate(tr * 0.5, 0);
    const far = { L: LF.L, rim: 'rgba(255,230,190,0.6)', sick: 1 };
    BEAST.draw(ctx, 330, 948, 0.2, 'ox', 'piebald', BK.rest, t, Object.assign({ seed: 61, lid: 1 }, far));
    BEAST.draw(ctx, 470, 952, 0.19, 'ox', 'dun', BK.lie, t, Object.assign({ seed: 62, lid: 0.8, dir: -1 }, far));
    BEAST.draw(ctx, 590, 946, 0.18, 'ox', 'black', BK.rest, t, Object.assign({ seed: 63, lid: 1 }, far));
    P4.contact(ctx, 250, 960, 34, 6, 0.35);
    HU.drawLive(ctx, 250, 960, 0.24, LB.scribeP, LB.scribePF3, LF.Lt, t, { L: LF.L, live: { seed: 6.1 },
        props: (c, K, arms, st) => { if (st !== 'front') return; const A = arms.L; c.save(); c.translate(A.Wr[0], A.Wr[1]); c.rotate(A.ang + 1.2); c.fillStyle = '#d8c49a'; c.fillRect(-60, -22, 110, 44); c.strokeStyle = 'rgba(60,40,24,0.7)'; c.lineWidth = 3; c.strokeRect(-60, -22, 110, 44);
            c.fillStyle = 'rgba(40,30,24,0.8)'; for (let k = 0; k < 7; k++) c.fillRect(-50 + k * 9, -14, 3, 22 * clamp((t - 27.9 - k * 0.1) / 0.1)); c.restore(); } });
    ctx.restore();
    W4.haze(ctx, 880, 1080, '#ecd2a8', 0.16);
    // midground: the neighbour with the empty halter, a long shadow toward the camera-right
    const I = LB.ipy3;
    const [Lc, lx] = QT.layer('LB3', ctx);
    lx.translate(tr * 0.8, 0);
    QT.humanLive(lx, I.x, I.y, I.s, C4.ipy, LB.ipyPF3, LF, t, { live: { seed: 8.3 },
        props: (c, K, arms, st) => { if (st !== 'front') return;   // the slack halter rope from his fist down to the ground
            const h = arms.R.Wr, sw = Math.sin(t * 2.1) * 6; c.save(); c.strokeStyle = '#8a6a44'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(h[0], h[1] + 10); c.bezierCurveTo(h[0] - 30 + sw, h[1] + 160, h[0] - 120, -10, h[0] - 260, -6); c.stroke();
            c.strokeStyle = 'rgba(255,230,180,0.5)'; c.lineWidth = 1.6; c.stroke(); c.beginPath(); c.ellipse(h[0] - 290, -8, 34, 10, 0, 0, TAU); c.strokeStyle = '#7a5a38'; c.lineWidth = 6; c.stroke(); c.restore(); } });
    QT.shadow(ctx, Lc, I.y, { a: 0.4, k: 0.3, skew: -1.3, blur: 5 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore();
    // foreground: the plough where it was dropped and the yoke lying at the end of the beam
    ctx.save(); ctx.translate(tr * 1.35, 0);
    LB.plough(ctx, 250, 1560, 1.35, Lw);
    W4.yoke(ctx, 930, 1610, 1.05, 0.1, Lw);
    W4.tufts(ctx, -100, 1650, W + 100, 1920, 22, 19, '#7a6a34', t, 0.6);
    ctx.restore();
    ctx.restore();
};

// ================================================================ the shot list (boils: LB4-LB6 below)
F5.shot(LB.T.a, LB.T.c1, LB.shot1, { grade: 'rgba(90,70,40,0.14)', vig: 0.42, grain: 0.06 });
F5.shot(LB.T.c1, LB.T.c2, LB.shot2, { grade: 'rgba(90,70,40,0.14)', vig: 0.48, grain: 0.06 });
F5.shot(LB.T.c2, LB.T.c3, LB.shot3, { grade: 'rgba(100,70,50,0.16)', vig: 0.5, grain: 0.06 });
