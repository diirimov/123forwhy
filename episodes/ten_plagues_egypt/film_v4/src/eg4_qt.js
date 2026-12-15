// ============================================================================
// THE TEN PLAGUES OF EGYPT · V4 QUALITY TEST (15.667 s). Four representative scenes rebuilt with the V4 art language
// (painted single-skin people, painted animals, art-directed places), cut to a contiguous excerpt of the LOCKED track
// EGYPT_A_PHARAOHS_CURSE.wav (39.403 → 55.070 s of the master; short fades only, nothing re-timed).
//   0.000  FROGS        build (stop-time tabla, tek rolls, a glissando into the drop)
//   3.585  LIVESTOCK    the drop: the ox's knees give way on the hit
//   7.167  HAIL & FIRE  the second impact: the bolt on the boom
//  10.749  FIRSTBORN    the final progression: Pharaoh's grief; his head falls on the last boom (14.331)
// Times below are montage time (master time − 39.403). Restraint: no beat shake, no dancing, nothing graphic.
// ============================================================================
'use strict';
const QT = { T0: 39.4030, DUR: 940 / 60 };
// music events in montage time (from src/beat_map.js, shifted)
QT.ev = name => ((BM.events && BM.events[name]) || []).map(e => (typeof e === 'number' ? e : e.t) - QT.T0).filter(v => v > -0.5 && v < QT.DUR + 0.5);
QT.KICK = []; for (let k = 0; k < 40; k++) QT.KICK.push(0.003 + k * 0.4478);
QT.CLAP = [0.451, 1.346, 2.242, 3.137, 4.033, 4.928, 5.824, 6.719, 7.615, 8.510, 9.406, 10.302, 11.197, 12.093, 12.988, 13.884, 14.779, 15.675];
QT.BOOM = [3.585, 7.167, 14.331];
QT.TABL = [0.003, 0.566, 0.898, 1.346, 1.794, 2.357, 2.690, 3.137, 3.585, 4.705, 5.376, 6.495, 7.167, 8.287, 8.958, 10.078, 10.749, 11.869, 12.540, 13.660, 14.331];
QT.DOUM = [3.585, 4.481, 5.376, 6.272, 7.167, 8.063, 8.958, 9.854, 10.749, 11.645, 12.540, 13.436, 14.331, 15.227];
QT.hit = (list, t, tau = 0.12, lead = 0.012) => { let v = 0; for (const e of list) { const u = t - (e - lead); if (u >= 0 && u < tau * 6) v = Math.max(v, Math.exp(-u / tau)); } return v; };
QT.last = (list, t) => { let r = -1e9; for (const e of list) if (e <= t) r = e; return r; };

// light helpers: one light for faces (Lt) and paint (Lw), consistent (Lt.x is the light's side; L is its travel)
QT.lit = (x, key, amb, rim, o = {}) => {
    const Lt = Object.assign({ x, key, amb, rim, rimK: o.rimK ?? 0.8, k: o.k ?? 1 }, o.Lt || {});
    const L = P4.nrm([-x, 0.8]);
    const Lw = W4.light(L, o.keyA || col(key, 0.3), o.shadowA || col(amb, 0.5), { rim: o.rimA === 0 ? null : col(rim, 0.8), rimA: o.rimA ?? 0.6, ink: o.ink || 'rgba(40,24,16,0.72)' });
    return { Lt, L, Lw };
};
QT.human = (ctx, x, y, s, P, pose, LT, t, o = {}) => HU.draw(ctx, x, y, s, P, pose, LT.Lt, t, Object.assign({ L: LT.L }, o));

// ================================================================ LIVESTOCK (3.585 → 7.167)
// A farmstead at the edge of a village under a hazy, sickly afternoon sun. Vultures turn high in the haze.
// L1 (3.585 → 5.376) wide-medium: Nakht's red-and-white ox, already trembling, buckles on the drop: knees to the
// ground (dust), the hind end sinks on the next kick, the big dust on 4.481. Nakht recoils, his staff falls (4.03),
// he drops to his knees beside it (4.48 → 4.93) and reaches for its neck. Behind: sick cattle lying, sheep huddled,
// a goat with its head down, the byre, the granaries, palms, the enclosure wall, the village.
// L2 (5.376 → 7.167) closer: Nakht kneels at the ox's head and cradles it; his daughter Tiy clings to their goat in
// the doorway behind; the ox's eye closes on the clap at 6.719; Nakht bows his forehead to it.
QT.LS = QT.lit(-0.62, '#ffd8a4', '#3a2430', '#ffe6bc', { rimK: 0.75, rimA: 0.55 });
QT.farmBG = function () {
    const LS = QT.LS, Lw = LS.Lw;
    return W4.cache('farmBG', W + 120, H, (x, w, h) => {
        x.translate(60, 0);
        // sky: hazy amber, the sun low on the left behind haze
        W4.sky(x, -60, 0, W + 120, 900, [[0, '#9aa0a8'], [0.35, '#c8b8a0'], [0.72, '#e8cfa2'], [1, '#f0d8aa']], { wash: 0.35, sun: [210, 420, 46, '#fff0c8', 0.9] });
        // a high veil of altostratus and a lower broken deck catching the low sun on its left edges
        x.drawImage(W4.cloudField('farmHi', W + 120, 360, 3, { oct: [[520, 60, 0.5], [200, 26, 0.3], [70, 12, 0.2]], env: v => 0.75 + 0.45 * Math.sin(v * Math.PI), th: 0.5, soft: 0.16, sun: [270, 470], off: 30, light: '#fdf0da', base: '#d6c2b0', shade: '#a2939c', amb: 0.55, edgeK: 1.0, thickK: 0.8, alpha: 0.7 }), -60, 40);
        x.drawImage(W4.cloudField('farmLo', W + 120, 380, 11, { oct: [[300, 90, 0.5], [120, 44, 0.27], [46, 20, 0.15], [16, 8, 0.08]], env: v => smooth(clamp(v / 0.35)) * (1 - smooth(clamp((v - 0.6) / 0.4))) * 1.18, th: 0.5, soft: 0.07, sun: [270, 120], off: 18, light: '#fae0b4', base: '#d8c0a4', shade: '#a49088', amb: 0.52, edgeK: 1.0, thickK: 1.2 }), -60, 350);
        x.drawImage(W4.streaks('farmS', W + 120, 300, 5, '#f8e8c8', 0.45), -60, 560);
        // the far bank: a temple pylon and village roofs in haze, a line of palms
        const far = 'rgba(206,182,150,1)';
        x.save(); x.fillStyle = far;
        x.beginPath(); x.moveTo(700, 830); x.lineTo(712, 700); x.lineTo(800, 700); x.lineTo(806, 830); x.closePath(); x.fill();
        x.beginPath(); x.moveTo(826, 830); x.lineTo(832, 700); x.lineTo(920, 700); x.lineTo(932, 830); x.closePath(); x.fill();
        x.fillRect(800, 742, 32, 88); x.fillRect(756, 640, 4, 64); x.fillRect(870, 640, 4, 64);
        x.fillStyle = 'rgba(176,60,40,0.5)'; x.fillRect(760, 642, 16, 8); x.fillRect(874, 642, 16, 8);
        x.fillStyle = far; for (let i = 0; i < 9; i++) { const bx = -40 + i * 90 + (i % 2) * 20, bh = 30 + (i * 37 % 40); x.fillRect(bx, 830 - bh, 70 + (i % 3) * 14, bh); }
        x.restore();
        for (let i = 0; i < 10; i++) { const px = -30 + i * 120 + (i * 53 % 50); x.save(); x.globalAlpha = 0.75; W4.palm(x, px, 840, 0.34 + (i % 3) * 0.04, 100 + i, 0, { L: Lw, noDates: true, frond: '#7a8a5c', trunk: '#9a8468' }); x.restore(); }
        W4.fade(x, -60, 560, W + 120, 300, '#e6cca0', 0.42);
        // ground plane
        W4.ground(x, -60, 830, W + 120, h, '#c9ab80', '#a2805a', 7, { pebbles: 120, prints: 30 });
        x.fillStyle = lg(x, 0, 826, 0, 900, [[0, 'rgba(240,216,170,0.85)'], [1, 'rgba(240,216,170,0)']]); x.fillRect(-60, 826, W + 120, 74);
        // the village behind the farm: houses with rooftop life
        W4.house(x, -50, 900, 230, 170, 3, Lw, { side: 30, roof: [['jar', 0.2], ['malqaf', 0.6], ['rug', 0.85]], awning: { x: 20, w: 120, h: 112, c: '#e2d4b4', stripe: 'rgba(160,60,40,0.5)' }, door: true, mat: true });
        W4.house(x, 600, 905, 200, 190, 9, Lw, { side: -26, frieze: true, roof: [['sheaf', 0.25], ['jar', 0.5], ['basket', 0.78]], door: true });
        W4.house(x, 800, 900, 240, 150, 14, Lw, { side: 34, roof: [['jar', 0.15], ['jar', 0.3], ['rug', 0.7]], awning: { x: 830, w: 110, h: 100, c: '#d8c8a8' }, door: true, mat: true });
        W4.palm(x, 560, 912, 0.62, 41, 0, { L: Lw });
        W4.palm(x, 1010, 908, 0.56, 47, 0, { L: Lw });
        // the farm: byre on the left, granaries on the right, the enclosure wall in front
        W4.byre(x, 60, 1000, 330, 150, Lw, 5, { posts: 4 });
        W4.granaries(x, 640, 1004, 0.78, 3, Lw, 12);
        W4.wall(x, -60, 1030, 1140, 1036, 62, 64, Lw, 8, {});
        W4.fade(x, -60, 820, W + 120, 230, '#e8d0a8', 0.12);
        // the near ground: straw, hoof-churned earth, the long soft shadow of a palm off screen right
        W4.straw(x, -60, 1150, W + 60, 1920, 420, 3, 'rgba(226,196,130,0.85)');
        x.save(); x.globalCompositeOperation = 'multiply';
        x.fillStyle = lg(x, 0, 1540, 0, 1920, [[0, 'rgba(120,90,110,0)'], [0.35, 'rgba(120,90,110,0.45)'], [1, 'rgba(90,64,84,0.75)']]); x.fillRect(-60, 1540, W + 120, 380);
        x.restore();
    });
};
// background animals: lying / sick, each with its own life
QT.farmHerd = function (ctx, t, o = {}) {
    const L = QT.LS.L, rim = 'rgba(255,230,190,0.6)';
    BEAST.draw(ctx, 870, 1068, 0.52, 'ox', 'piebald', BK.rest, t, { seed: 21, sick: 1, L, rim, lid: 0.7 });
    BEAST.draw(ctx, 615, 1058, 0.46, 'ox', 'dun', BEAST.lerpPose(BK.headLow, BK.stand, 0.2), t, { seed: 23, sick: 0.9, L, rim, dir: -1 });
    BEAST.draw(ctx, 160, 1080, 0.72, 'sheep', 'wool', BK.lie, t, { seed: 25, sick: 1, L, rim });
    BEAST.draw(ctx, 250, 1092, 0.7, 'sheep', 'woolbrown', BK.lie, t + 0.7, { seed: 26, sick: 1, L, rim, dir: -1 });
    BEAST.draw(ctx, 82, 1098, 0.66, 'sheep', 'wool', BEAST.lerpPose(BK.lie, BK.rest, 0.6), t + 1.3, { seed: 27, sick: 1, L, rim, lid: 0.8 });
    BEAST.draw(ctx, 1010, 1086, 0.78, 'goat', 'goatred', BK.headLow, t, { seed: 29, sick: 1, L, rim, dir: -1 });
};
QT.oxPose1 = function (t) {
    // kneel by the drop hit, hind sinks 4.03 → 4.48, settles
    if (t < 3.585) return BEAST.seq(['headLow', 'kneel'], 0.72 * clamp((t - 3.5) / 0.085));
    if (t < 3.64) return BEAST.seq(['headLow', 'kneel'], 0.72 + 0.28 * easeOut(clamp((t - 3.585) / 0.055), 2));
    if (t < 4.033) return BK.kneel;
    if (t < 4.481) return BEAST.seq(['kneel', 'lie'], easeIn(clamp((t - 4.033) / 0.448), 1.6));
    return BEAST.lerpPose(BK.lie, BK.rest, smooth(clamp((t - 4.9) / 1.2)) * 0.35);
};
// layers: draw a group into its own full-frame canvas (with the camera), then lay a long cast shadow and the group
QT.layer = function (key, ctx) { const c = pooled('qtl' + key, W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, W, H); x.setTransform(ctx.getTransform()); return [c, x]; };
// shadow of a layer on the ground at screen line gy: flattened (k) and thrown sideways (skew) away from the sun
QT.shadow = function (ctx, layer, gy, o = {}) {
    const s = pooled('qtsh', W, H), sx = s.getContext('2d'); sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-over'; sx.clearRect(0, 0, W, H);
    sx.drawImage(layer, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = o.c || 'rgb(70,44,52)'; sx.fillRect(0, 0, W, H); sx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = o.a ?? 0.5; ctx.filter = `blur(${o.blur ?? 5}px)`;
    // y' = gy + (gy - y) * k ; x' = x + (gy - y) * skew
    const k = o.k ?? 0.22, sk = o.skew ?? 0.9;
    ctx.setTransform(1, 0, -sk, -k, sk * gy, gy + k * gy);
    if (o.clipBelow !== false) { /* the transform keeps it on the ground side */ }
    ctx.drawImage(s, 0, 0); ctx.restore();
};
QT.shotL1 = function (ctx, t, lt) {
    const LS = QT.LS, Lw = LS.Lw;
    const z = 1 + 0.035 * smooth(clamp(lt / 1.8)), cx = 560, cy = 1120;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(QT.farmBG(), -60 - lt * 6, 0);
    for (let i = 0; i < 4; i++) W4.vulture(ctx, 360 + i * 150, 420 + (i % 2) * 60, 0.36 + i * 0.04, t + i * 1.7, 3 + i, 'rgba(70,48,52,0.7)');
    QT.farmHerd(ctx, t);
    W4.haze(ctx, 980, 1180, '#e8d0a6', 0.1);
    W4.tufts(ctx, 0, 1150, W, 1300, 26, 4, '#8a7a40', t, 0.4);
    // the group (Nakht behind, the ox in front) in one layer: it throws one long shadow toward the lower right
    const [Lc, lx] = QT.layer('L1', ctx);
    const oxP = QT.oxPose1(t), ox = 330, oy = 1262, os = 1.3, oo = { seed: 5, sick: 1, L: LS.L, rim: 'rgba(255,232,190,0.9)', lid: 0.35 + 0.3 * clamp((t - 4.5) / 0.6) };
    BEAST.draw(lx, ox, oy, os, 'ox', 'red', oxP, t, oo);
    const G = BEAST.geom('ox', oxP, t, oo), neck = BEAST.toScreen(ox, oy, os, 'ox', 1, G.HT([-30, 40])), poll = BEAST.toScreen(ox, oy, os, 'ox', 1, G.HT([0, -6]));
    const nx = 930 - 90 * smooth(clamp((t - 4.15) / 0.6)), ny = 1250, ns = 0.62, F = p => [(p[0] - nx) / ns, (p[1] - ny) / ns];
    const stand = { fd: -1, yaw: -0.38, lean: 0.05, armL: { w: [-60, -320], hand: 'relax' }, armR: { w: [-90, -560], hand: 'grip', bend: 1, front: true }, legL: { f: [-50, 0] }, legR: { f: [44, 0] }, head: { ex: { yaw: -0.3, browIn: 0.7, browUp: 0.35, lookY: 0.3, frown: 0.35 } } };
    const recoil = { fd: -1, yaw: -0.36, lean: -0.12, armL: { w: K => P4.add(K.face.mouth, [-6, 62]), hand: 'cover', bend: 1, front: true, fsU: 0.62, fsF: 0.86, ha: -0.1 }, armR: { w: [-50, -560], hand: 'grip', bend: 1 }, legL: { f: [-46, 0] }, legR: { f: [84, 0] }, head: { ex: { yaw: -0.33, wide: 0.9, browUp: 1, browIn: 0.85, pitch: -0.08 } } };
    const drop = { fd: -1, yaw: -0.4, lean: 0.16, armL: { w: [-250, -420], hand: 'open', bend: 1 }, armR: { w: [-200, -380], hand: 'open', bend: 1, front: true }, legL: { f: [-90, 0] }, legR: { f: [50, 0] }, head: { ex: { yaw: -0.38, wide: 0.6, jaw: 0.4, browUp: 0.9, browIn: 1, lookY: 0.4 } } };
    const kneel = { fd: -1, yaw: -0.4, hipY: -214, lean: 0.42, bend: 0.3, armL: { w: F(P4.add(poll, [10, 6])), hand: 'open', bend: 1 }, armR: { w: F(P4.add(neck, [10, 0])), hand: 'open', bend: 1, front: true }, legL: { f: [130, 0], bend: 1, kneel: true }, legR: { f: [180, 0], bend: 1, kneel: true }, head: { ex: { yaw: -0.4, browIn: 1, browUp: 0.75, jaw: 0.25, tear: 0.6, frown: 0.5, pitch: 0.3, lookY: 0.5 } } };
    const pose = HU.seq([[3.585, stand], [3.70, recoil], [3.98, recoil], [4.12, drop], [4.45, drop], [4.85, kneel]], t);
    const held = t < 4.033;
    if (!held) {   // the staff tips over away from him and bounces once
        const u = t - 4.033, ang = Math.min(1.42, 0.12 + u * u * 10), bounce = u > 0.37 ? Math.exp(-(u - 0.37) / 0.08) * Math.sin((u - 0.37) * 40) * 0.06 : 0;
        const base = [nx + 20 * ns + u * 40, ny + 4], L = 540 * ns, tip = [base[0] + Math.sin(ang - bounce) * L, base[1] - Math.cos(ang - bounce) * L];
        W4.staff(lx, tip, base, Lw, ns, { crook: false });
    }
    QT.human(lx, nx, ny, ns, C4.nakht, pose, LS, t, {
        props: (c, K, arms, stage) => {
            if (stage !== 'back' || !held) return;
            const A = arms.R, h = A.Wr, d = [Math.cos(A.ang + Math.PI / 2), Math.sin(A.ang + Math.PI / 2)];
            W4.staff(c, P4.add(h, P4.mul(d, -100)), P4.add(h, P4.mul(d, 470)), Lw, 1, { crook: true });
        } });
    QT.shadow(ctx, Lc, oy, { a: 0.42, k: 0.2, skew: 1.1, blur: 6 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore();
    // dust on the knee hit and on the hind-end drop
    W4.dust(ctx, ox + 260, oy, 1.1, t, 3.62, 31, '#dcbc8c', { n: 12, life: 1.3 });
    W4.dust(ctx, ox - 130, oy, 1.4, t, 4.481, 32, '#dcbc8c', { n: 18, life: 1.8, spread: 1.6 });
    W4.dust(ctx, ox + 60, oy, 1.2, t, 4.511, 33, '#e2c498', { n: 14, life: 1.6, spread: 1.4 });
    // foreground
    W4.trough(ctx, -60, 1640, 430, 1.1, Lw, t);
    BEAST.draw(ctx, 600, 1700, 1.05, 'sheep', 'wool', BEAST.lerpPose(BK.lie, BK.rest, 0.8), t + 2.1, { seed: 51, sick: 1, L: LS.L, rim: 'rgba(255,232,190,0.7)', lid: 0.85, dir: -1 });
    W4.jar(ctx, 1000, 1780, 1.6, Lw, { c: '#b0623a', band: 'rgba(60,90,120,0.8)' });
    W4.basket(ctx, 840, 1830, 1.5, Lw, 3, { fill: '#9a8040' });
    W4.tufts(ctx, 0, 1720, W, 1920, 18, 11, '#7a6a34', t, 0.5);
    ctx.restore();
};
// L2: an intimate courtyard against the byre wall
QT.yardBG = function () {
    const Lw = QT.LS.Lw;
    return W4.cache('yardBG', W + 80, H, (x, w, h) => {
        x.translate(40, 0);
        W4.sky(x, -40, 0, W + 80, 420, [[0, '#a8a0a8'], [0.6, '#dcc4a4'], [1, '#f0d6a8']], { wash: 0.3 });
        x.drawImage(W4.streaks('yardS', W + 80, 260, 9, '#f8e8c8', 0.5), -40, 120);
        W4.palm(x, 860, 560, 0.85, 61, 0, { L: Lw });
        W4.palm(x, 120, 520, 0.7, 67, 0, { L: Lw });
        // the house / byre wall closing the yard: a doorway, a window, pegs with a coil of rope and a hoe
        W4.house(x, -60, 860, 1220, 560, 31, Lw, { side: 0, door: false, win: 0, beams: true, roof: [['jar', 0.08], ['sheaf', 0.2], ['malqaf', 0.62], ['basket', 0.78], ['jar', 0.92]], bare: 0 });
        // the shadow of a palm crown (off camera, behind us) falls across the wall
        { const sc = pooled('yardPS', W + 80, 900), sx = sc.getContext('2d'); sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, W + 80, 900); sx.translate(40, 0);
          W4.palm(sx, 900, 1400, 1.5, 73, 0, { L: Lw, noDates: true }); W4.palm(sx, 160, 1300, 1.1, 79, 0, { L: Lw, noDates: true });
          sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = 'rgb(110,80,96)'; sx.fillRect(0, 0, W + 80, 900); sx.globalCompositeOperation = 'source-over';
          x.save(); x.beginPath(); x.rect(-40, 300, W + 80, 562); x.clip(); x.globalCompositeOperation = 'multiply'; x.globalAlpha = 0.42; x.filter = 'blur(3px)'; x.drawImage(sc, -40, -80); x.restore(); }
        // doorway (dark byre inside) on the left, a high window on the right
        x.save(); x.fillStyle = 'rgba(24,12,10,0.95)'; x.fillRect(90, 560, 220, 300);
        x.fillStyle = lg(x, 90, 0, 310, 0, [[0, 'rgba(90,60,40,0.35)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.3)']]); x.fillRect(90, 560, 220, 300);
        x.fillStyle = 'rgba(170,140,90,0.55)'; x.beginPath(); x.moveTo(100, 860); x.quadraticCurveTo(160, 780, 230, 860); x.fill();
        x.restore();
        P4.paint(x, [60, 520, 340, 880], [P4.poly([[78, 862], [78, 548], [322, 548], [322, 862], [310, 862], [310, 562], [90, 562], [90, 862]]), P4.poly([[64, 548], [66, 526], [334, 526], [336, 548]])], '#7a5434', W4.look(Lw, { tex: 'wood', texA: 0.45, texS: 0.5, core: 0.5, coreBlur: 6 }));
        x.save(); x.fillStyle = 'rgba(30,18,14,0.92)'; x.fillRect(700, 470, 120, 70); x.fillStyle = '#6a4a2e'; for (let k = 1; k < 6; k++) x.fillRect(700 + k * 20 - 2, 470, 4, 70); x.fillRect(694, 464, 132, 6); x.fillRect(694, 540, 132, 7); x.restore();
        // jars along the wall foot, a manger
        W4.jar(x, 380, 874, 0.9, Lw, { c: '#b46a3e' }); W4.jar(x, 430, 878, 0.75, Lw, { c: '#c08454' });
        W4.trough(x, 820, 900, 300, 0.75, Lw, 0, { c: '#9a8a74' });
        // the yard floor
        W4.ground(x, -40, 860, W + 80, h, '#c4a27a', '#94724e', 17, { pebbles: 200, prints: 60 });
        x.fillStyle = lg(x, 0, 860, 0, 920, [[0, 'rgba(60,36,30,0.45)'], [1, 'rgba(60,36,30,0)']]); x.fillRect(-40, 860, W + 80, 60);
        W4.straw(x, -40, 880, W + 40, 1920, 520, 13, 'rgba(226,196,130,0.85)');
        x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = lg(x, 0, 1560, 0, 1920, [[0, 'rgba(120,90,110,0)'], [1, 'rgba(90,64,84,0.6)']]); x.fillRect(-40, 1560, W + 80, 360); x.restore();
    });
};
QT.shotL2 = function (ctx, t, lt) {
    const LS = QT.LS, Lw = LS.Lw;
    const z = 1.0 + 0.03 * smooth(clamp(lt / 1.8)), cx = 640, cy = 1000;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(QT.yardBG(), -40 - lt * 4, 0);
    // Tiy in the byre doorway hugs the family goat (the goat is drawn inside her figure: her head and arm lie over it)
    const [Tc, tx] = QT.layer('L2t', ctx);
    const tX = 360, tY = 905, tS = 0.46, gs = tS * 1.92, gx = tX - 312 * tS, gy = tY;
    const tiy = { fd: -1, yaw: -0.3, lean: 0.24, bend: 0.15, armL: { w: [-210, -330], hand: 'relax', bend: 1 }, armR: { w: [-150, -360], hand: 'cover', front: true, bend: 1, ha: 0.4 }, legL: { f: [-40, 0] }, legR: { f: [30, 0] }, head: { dx: -6, dy: 4, ex: { yaw: -0.36, browIn: 0.95, browUp: 0.65, squint: 0.55, tear: 0.9, stream: 0.4, pitch: 0.28 + 0.04 * Math.sin(t * 2.2) } } };
    const TM = tx.getTransform();
    QT.human(tx, tX, tY, tS, C4.tiy, tiy, LS, t, { props: (c, K, arms, st) => { if (st === 'back') { c.save(); c.setTransform(TM); BEAST.draw(c, gx, gy, gs, 'goat', 'goatpied', BK.stand, t, { seed: 4, L: LS.L, rim: 'rgba(255,232,196,0.7)' }); c.restore(); } } });
    QT.shadow(ctx, Tc, tY, { a: 0.3, k: 0.16, skew: 0.9, blur: 5 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Tc, 0, 0); ctx.restore();
    // the ox lies close to camera with its head on the ground; Nakht kneels behind its head and cradles it
    const [Lc, lx] = QT.layer('L2', ctx);
    const ox = -150, oy = 1300, os = 2.05, oxP = Object.assign({}, BK.rest, { ha: 0.02 }), oo = { seed: 5, sick: 1, L: LS.L, rim: 'rgba(255,232,190,0.9)', breathRate: 1.1 };
    const lid = 0.5 + 0.5 * smooth(clamp((t - 6.70) / 0.32));
    const G = BEAST.geom('ox', oxP, t, oo), poll = BEAST.toScreen(ox, oy, os, 'ox', 1, G.HT([30, -8])), cheek = BEAST.toScreen(ox, oy, os, 'ox', 1, G.HT([84, 84]));
    const nx = poll[0] + 300, ny = oy - 40, ns = 0.98;
    const F = p => [(p[0] - nx) / ns, (p[1] - ny) / ns];
    const bow = smooth(clamp((t - 6.78) / 0.45));
    const cradle = { fd: -1, yaw: -0.42, hipY: -214, lean: 0.4 + bow * 0.25, bend: 0.3 + bow * 0.25, armL: { w: F(P4.add(poll, [-4, 6])), hand: 'open', bend: 1, ha: -0.4 }, armR: { w: F(P4.add(cheek, [6, -6])), hand: 'cup', bend: 1, front: true, ha: 0.3 }, legL: { f: [120, 0], bend: 1, kneel: true }, legR: { f: [170, 0], bend: 1, kneel: true },
        head: { dx: -6, ex: { yaw: -0.42, browIn: 1, browUp: 0.75, squint: 0.45 + bow * 0.45, tear: 1, stream: 0.6 + bow * 0.3, frown: 1, press: 0.25, jaw: 0.1 - bow * 0.05, pitch: 0.3 + bow * 0.35 } } };
    const LM = lx.getTransform();
    QT.human(lx, nx, ny, ns, C4.nakht, cradle, LS, t, { props: (c, K, arms, st) => { if (st === 'back') { c.save(); c.setTransform(LM); BEAST.draw(c, ox, oy, os, 'ox', 'red', oxP, t, Object.assign({ lid }, oo)); c.restore(); } } });
    QT.shadow(ctx, Lc, oy, { a: 0.4, k: 0.14, skew: 0.9, blur: 8 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore();
    // foreground: the fallen staff across the yard, a water bowl, a basket
    W4.yoke(ctx, 560, 1640, 1.35, -0.08, Lw);
    W4.sheaves(ctx, 120, 1900, 1.5, 3, Lw, 7);
    W4.jar(ctx, 1010, 1900, 2.2, Lw, { c: '#a85a32', band: 'rgba(40,70,100,0.75)' });
    P4.paint(ctx, [700, 1700, 960, 1840], [P4.path([[720, 1760], [740, 1800], [830, 1812], [920, 1800], [940, 1760]], true, 0.4)], '#a65c36', W4.look(Lw, { tex: 'plaster', texA: 0.4, core: 0.6, coreBlur: 10 }), a => { a.fillStyle = '#5a6a6a'; a.beginPath(); a.ellipse(830, 1762, 104, 14, 0, 0, TAU); a.fill(); a.fillStyle = 'rgba(255,240,220,0.35)'; a.beginPath(); a.ellipse(800, 1760, 40, 4, 0, 0, TAU); a.fill(); });
    W4.basket(ctx, 90, 1880, 1.7, Lw, 5, { fill: '#9a8040' });
    ctx.restore();
};

// ================================================================ shot list
QT.SHOTS = [
    { a: 3.585, b: 5.376, fn: QT.shotL1, post: { grade: 'rgba(90,70,40,0.14)', vig: 0.42, grain: 0.06 } },
    { a: 5.376, b: 7.167, fn: QT.shotL2, post: { grade: 'rgba(90,70,40,0.14)', vig: 0.45, grain: 0.06 } },
];
// ================================================================ captions and plaques (the V3 systems, montage times)
QT.PLAQ = [[0.0, 'II', 'FROGS', ['#e6f2a0', '#8ec24a', '#3e6a1c']], [3.585, 'V', 'LIVESTOCK', ['#fff6e0', '#e0d0b0', '#8a7a5a']], [7.167, 'VII', 'HAIL', ['#ffffff', '#b8d8ff', '#4a6aa8']], [10.749, 'X', 'FIRSTBORN', ['#ffffff', '#d8e4ff', '#7a8ab8'], 12.56]];
QT.captions = function () {
    cap(0.20, 3.40, ['Then frogs covered the land.'], ['frogs']);
    cap(3.75, 6.95, ['Then the livestock fell sick.'], ['livestock']);
    cap(7.33, 10.55, ['Hail and fire fell from the sky.'], ['Hail', 'fire']);
    cap(10.95, 14.25, ['Every house in Egypt mourned.'], ['mourned']);
};
QT.plaque = function (ctx, t) {
    for (let i = 0; i < QT.PLAQ.length; i++) {
        const q = QT.PLAQ[i], t0 = q[0], t1 = q[4] ?? (i + 1 < QT.PLAQ.length ? QT.PLAQ[i + 1][0] : QT.DUR);
        if (t < t0 - 0.02 || t > t1 + 0.06) continue;
        const first = i === 0, last = i + 1 === QT.PLAQ.length;
        let a, sc, sy = 1;
        if (first) { a = easeOut(span(t, t0, t0 + 0.2), 2); sc = 1 + 0.2 * (1 - backOut(clamp((t - t0) / 0.24), 1.5)); }
        else { const o = clamp((t - t0 - 0.03) / 0.16); a = easeOut(clamp(o * 3), 2); sy = backOut(o, 1.8); sc = 1 + 0.06 * (1 - o); }
        const out = last ? span(t, t1 - 0.3, t1) : span(t, t1 - 0.07, t1 + 0.03);
        sy *= 1 - easeIn(out, 2); a *= 1 - easeIn(clamp((out - 0.6) / 0.4), 2);
        if (a > 0.003 && sy > 0.02) drawPlagueCartouche(ctx, [t0, q[1], q[2], q[3]], a, sc, Math.exp(-Math.max(0, t - t0 - 0.12) / 0.14) * (t >= t0 + 0.12 ? 1 : 0), sy);
    }
};
// ================================================================ the page contract
let QOUT, QCTX, QSC, QSX;
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    QOUT = document.getElementById('c'); QCTX = QOUT.getContext('2d'); QSC = mkCanvas(W, H); QSX = QSC.getContext('2d');
    initPost(); QT.captions(); CAPS.sort((a, b) => a.t0 - b.t0); for (const c of CAPS) c.noBand = true;
})();
QT.find = t => { let s = QT.SHOTS[0]; for (const sh of QT.SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; };
window.renderFrame = function (t) {
    const sh = QT.find(t);
    const c = QSX; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    c.save(); sh.fn(c, t, t - sh.a, sh.b - sh.a); c.restore();
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
    post(c, t, Object.assign({ grade: 'rgba(40,50,90,0.12)', grain: 0.06, vig: 0.5 }, sh.post || {}));
    const o = QCTX; o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; o.filter = 'none';
    o.drawImage(QSC, 0, 0);
    for (const b of QT.BOOM) if (t >= b && t < b + 0.4) { const grief = b > 14; flash(o, (grief ? 0.14 : 0.32) * Math.exp(-(t - b) / (grief ? 0.1 : 0.06)), grief ? '190,205,255' : '255,236,206'); }
    QT.plaque(o, t);
    drawCapBand(o, t);
    for (const cc of CAPS) drawCaption(o, t, cc);
    // in from black over 4 frames; out to black over the last 0.5 s
    const d = Math.max(1 - span(t, 0, 0.07), span(t, QT.DUR - 0.5, QT.DUR - 0.02));
    if (d > 0.002) { o.fillStyle = `rgba(0,0,0,${d})`; o.fillRect(0, 0, W, H); }
};
