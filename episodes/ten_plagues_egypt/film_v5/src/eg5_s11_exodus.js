// ============================================================================
// THE TEN PLAGUES OF EGYPT · V5 · THE EXODUS (60.896-65.000)
// Exodus 12:31-41 ("Rise up, and get you forth from among my people… And the children of Israel journeyed from Rameses
// to Succoth, about six hundred thousand on foot… and flocks, and herds… the people took their dough before it was
// leavened, their kneadingtroughs being bound up in their clothes upon their shoulders"), 13:21 (the pillar of cloud).
//   E1 60.896  LAST CALL downbeat. Dawn outside Rameses: Moses strides out at the head of the people, staff in hand;
//              on the 61.459 tabla he lifts the staff high and turns to call them on; Aaron, the family (Adah with the
//              kneading trough on her head, Noa looking back at Egypt, Ezra with a lamb, Eli with the sack) follow.
//              Everybody steps on the beat (one step per beat, heel strikes on the kicks): the only unison of the film.
//   E2 62.687  the epic wide: the column winds across the desert to the sunrise and the pillar of cloud; Moses stands
//              on a rise above the passing people, staff raised; the camera cranes up to reveal the length of it.
//   E3 64.478  the final boom: low angle, Moses thrusts the staff at the sun, the sun flares on the crook; the frame
//              settles into the dawn of frame 0 (the sun at the same place, the head where Pharaoh's head will be).
// Restraint: walking, not dancing; the only flash is the driver's on 64.478.
// ============================================================================
'use strict';
const EX = {};
EX.T0 = 60.8955; EX.T1 = 62.6866; EX.T2 = 64.4776; EX.T3 = 65.0;
EX.BEAT = 60 / 134; EX.F = 1 / (2 * EX.BEAT);     // one stride cycle per two beats: a step on every beat
EX.frac = v => v - Math.floor(v);
EX.hit = (t, te, tau = 0.12, lead = 0.012) => { const u = t - (te - lead); return u >= 0 ? Math.exp(-u / tau) : 0; };
EX.ramp = (t, a, b) => smooth(clamp((t - a) / (b - a)));
// lights: E1 the low sun ahead-right (faces lit warm), E2/E3 the sunrise ahead of the people (backlit, strong rims)
EX.L1 = QT.lit(0.62, '#ffd6a0', '#3a2c4a', '#fff0d0', { rimK: 0.85, rimA: 0.55 });
EX.L2 = QT.lit(-0.72, '#ffc48a', '#2c2240', '#fff2cc', { rimK: 1.3, rimA: 0.95 });

// ---------------------------------------------------------------- walking toward the lens with planted feet
// The rig is drawn front / three-quarter, so the people march toward the camera, which backs away at their pace
// (a retreating track): the walkers keep their size and place, the ground flows away under them. A foot that is
// forward (fz > 0, toward the camera) sits lower on the screen by fz·kz figure units, kz = Hc/z = Hc·s/FC (the
// perspective of the ground at that depth); in stance it travels back at the walking speed v, exactly like the
// ground (planted); in swing it lifts and reaches forward. Left heel strike at frac(u) = 0, right at 0.5.
EX.FC = 2000;                                          // the depth (figure units) of the plane where s = 1
EX.fwalk = function (t, o = {}) {
    const k = o.k ?? 1, f = o.f ?? EX.F, v = o.v ?? 560 * k, u = t * f + (o.ph || 0), kz = o.kz ?? 0.24;
    const S = v * 0.6 / f, lift = (o.lift ?? 30) * k;
    const foot = off => { const p = EX.frac(u + off); if (p < 0.6) return [S / 2 - S * p / 0.6, 0]; const q = (p - 0.6) / 0.4; return [-S / 2 + S * smooth(q), lift * Math.sin(Math.PI * q)]; };
    const fL = foot(0), fR = foot(0.5), pl = EX.frac(u), bob = 0.5 * (1 - Math.cos(4 * Math.PI * (pl - 0.06)));
    const c = Math.cos(2 * Math.PI * u);     // +1: left foot forward (right arm forward)
    const sh = Math.sin(2 * Math.PI * (u - 0.1));     // weight over the stance foot
    const amp = o.swing ?? 1;
    const pose = {
        fd: o.fd ?? 1, yaw: o.yaw ?? 0.05, lean: o.lean ?? 0.03, twist: 0.06 * c * amp, tilt: 0.018 * sh, breath: 0.3, x: -7 * k * sh,
        hipY: (-442 + 16) * k - (o.bobA ?? 8) * k * bob,
        legL: { f: [-34 * k, fL[0] * kz - fL[1]], bend: 1 }, legR: { f: [34 * k, fR[0] * kz - fR[1]], bend: -1 },
        armL: { w: [(-112 + 16 * c * amp) * k, (-398 + 14 * c * amp) * k], hand: 'relax', bend: 1 },
        armR: { w: [(112 + 16 * c * amp) * k, (-398 - 14 * c * amp) * k], hand: 'relax', bend: -1 },
        head: { ex: Object.assign({ yaw: 0.04 - 0.05 * c, pitch: -0.02 + 0.015 * bob }, o.ex || {}) },
    };
    if (o.armL) pose.armL = Object.assign({}, pose.armL, o.armL);
    if (o.armR) pose.armR = Object.assign({}, pose.armR, o.armR);
    if (o.over) Object.assign(pose, o.over);
    return pose;
};
// a figure drawn into its own small canvas (material passes are fill-rate bound: the cost follows the canvas area),
// with a long soft shadow thrown along the ground (up the screen: the sun is behind the camera; down: backlit)
EX.figure = function (ctx, key, X, Y, s, draw, sh = {}) {
    const w = Math.ceil(780 * s + 60), h = Math.ceil(1180 * s + 60), ox = Math.round(X - w / 2), oy = Math.round(Y - h + 50 * s + 30);
    const c = pooled('EX_fg_' + key, w, h), x = c.getContext('2d'); x.translate(-ox, -oy); draw(x); x.setTransform(1, 0, 0, 1, 0, 0);
    if (sh.a) EX.castShadow(ctx, c, ox, oy, w, h, Y, sh);
    ctx.drawImage(c, 0, 0, w, h, ox, oy, w, h);
};
// y' = gy + (gy - y)·k, x' = x + (gy - y)·skew (k < 0: the shadow runs up the screen, away from the camera)
EX.castShadow = function (ctx, c, ox, oy, w, h, gy, o) {
    const sc = pooled('EX_sh', w, h), sx = sc.getContext('2d');
    sx.filter = `blur(${(o.blur ?? 4).toFixed(1)}px)`; sx.drawImage(c, 0, 0); sx.filter = 'none';
    sx.globalCompositeOperation = 'source-in'; sx.fillStyle = o.c || 'rgb(70,44,60)'; sx.fillRect(0, 0, w, h); sx.globalCompositeOperation = 'source-over';
    const k = o.k ?? -0.3, sk = o.skew ?? 0;
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = o.a;
    ctx.setTransform(1, 0, -sk, -k, sk * gy, gy + k * gy); ctx.drawImage(sc, 0, 0, w, h, ox, oy, w, h); ctx.restore();
};
// a soft contact shadow under a pair of feet (figure units at scale s)
EX.feetShadow = (ctx, x, y, s, a = 0.42, wide = 1) => { P4.contact(ctx, x, y + 2 * s, 130 * s * wide, 22 * s, a); P4.contact(ctx, x, y + 1 * s, 64 * s * wide, 10 * s, a * 0.8); };
// a reduced-resolution layer composited back with a blur: depth of field for everything not in focus (and it keeps
// the painted people affordable)
EX.dof = function (ctx, key, k, blur, fn) {
    const w = Math.ceil(W * k), h = Math.ceil(H * k), c = pooled('EX_dof_' + key, w, h), x = c.getContext('2d');
    x.setTransform(k, 0, 0, k, 0, 0); fn(x);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; if (blur > 0.2) ctx.filter = `blur(${blur.toFixed(2)}px)`;
    ctx.drawImage(c, 0, 0, w, h, 0, 0, W, H); ctx.restore();
};
// ---------------------------------------------------------------- props carried on the march
// a bundle tied in cloth (the kneading trough bound up in a mantle), a sack, a water jar, a lamb in the arms
EX.bundle = function (ctx, x, y, w, h, c, Lt, ang = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    const lx = Lt.x ?? 0.5;
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-w * 0.5, 0); ctx.bezierCurveTo(-w * 0.56, -h * 0.9, w * 0.56, -h * 0.9, w * 0.5, 0); ctx.bezierCurveTo(w * 0.3, h * 0.22, -w * 0.3, h * 0.22, -w * 0.5, 0); ctx.fill();
    ctx.fillStyle = lg(ctx, -w * 0.5, 0, w * 0.5, 0, [[0, col('#000000', lx > 0 ? 0.32 : 0.02)], [0.5, 'rgba(0,0,0,0)'], [1, col('#000000', lx > 0 ? 0.02 : 0.32)]]); ctx.fill();
    ctx.strokeStyle = 'rgba(40,24,16,0.4)'; ctx.lineWidth = Math.max(1, w * 0.025);
    for (const u of [-0.25, 0.05, 0.3]) { ctx.beginPath(); ctx.moveTo(w * u, -h * 0.62); ctx.quadraticCurveTo(w * (u + 0.06), -h * 0.3, w * (u + 0.1), h * 0.05); ctx.stroke(); }
    // the knot on top, the edge of the kneading trough showing under the cloth
    ctx.fillStyle = shade(c, 0.25); ctx.beginPath(); ctx.ellipse(w * 0.06, -h * 0.68, w * 0.12, h * 0.14, 0.4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8a6440'; ctx.fillRect(-w * 0.46, -h * 0.06, w * 0.92, h * 0.1);
    ctx.strokeStyle = col(Lt.rim || '#fff0d0', 0.5); ctx.lineWidth = Math.max(1, w * 0.03); ctx.beginPath(); ctx.moveTo(lx > 0 ? w * 0.48 : -w * 0.48, -h * 0.05); ctx.bezierCurveTo(lx > 0 ? w * 0.54 : -w * 0.54, -h * 0.7, lx > 0 ? w * 0.2 : -w * 0.2, -h * 0.82, 0, -h * 0.82); ctx.stroke();
    ctx.strokeStyle = col(EG_INK, 0.55); ctx.lineWidth = Math.max(1, w * 0.02); ctx.beginPath(); ctx.moveTo(-w * 0.5, 0); ctx.bezierCurveTo(-w * 0.56, -h * 0.9, w * 0.56, -h * 0.9, w * 0.5, 0); ctx.bezierCurveTo(w * 0.3, h * 0.22, -w * 0.3, h * 0.22, -w * 0.5, 0); ctx.stroke();
    ctx.restore();
};
EX.jar = function (ctx, x, y, s, Lt, ang = 0) {   // a water jar carried on the shoulder (mouth up, tilted)
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    const lx = Lt.x ?? 0.5;
    ctx.fillStyle = '#b8643a'; ctx.beginPath(); ctx.moveTo(-14, -70); ctx.lineTo(14, -70); ctx.quadraticCurveTo(16, -58, 34, -44); ctx.bezierCurveTo(60, -20, 54, 34, 0, 46); ctx.bezierCurveTo(-54, 34, -60, -20, -34, -44); ctx.quadraticCurveTo(-16, -58, -14, -70); ctx.fill();
    ctx.fillStyle = lg(ctx, -50, 0, 50, 0, [[0, col('#000000', lx > 0 ? 0.35 : 0.05)], [0.55, 'rgba(0,0,0,0)'], [1, col('#000000', lx > 0 ? 0.05 : 0.35)]]); ctx.fill();
    ctx.strokeStyle = 'rgba(250,230,200,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40, -10); ctx.quadraticCurveTo(0, -2, 40, -10); ctx.stroke();
    ctx.strokeStyle = col(EG_INK, 0.55); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-14, -70); ctx.lineTo(14, -70); ctx.quadraticCurveTo(16, -58, 34, -44); ctx.bezierCurveTo(60, -20, 54, 34, 0, 46); ctx.bezierCurveTo(-54, 34, -60, -20, -34, -44); ctx.quadraticCurveTo(-16, -58, -14, -70); ctx.stroke();
    ctx.restore();
};
EX.sack = function (ctx, x, y, s, c, Lt, ang = 0) {   // a sack slung behind the shoulder
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    const lx = Lt.x ?? 0.5, P = [[0, -10], [40, -6], [70, 40], [74, 120], [40, 170], [-20, 168], [-50, 120], [-44, 40], [-20, 0]];
    ctx.fillStyle = c; ctx.beginPath(); P4.cr(ctx, P, true, 0.5); ctx.fill();
    ctx.fillStyle = lg(ctx, -60, 0, 80, 0, [[0, col('#000000', lx > 0 ? 0.35 : 0.05)], [0.6, 'rgba(0,0,0,0)'], [1, col('#000000', lx > 0 ? 0.0 : 0.3)]]); ctx.beginPath(); P4.cr(ctx, P, true, 0.5); ctx.fill();
    ctx.strokeStyle = 'rgba(40,24,16,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, 20); ctx.quadraticCurveTo(10, 90, 0, 150); ctx.stroke(); ctx.beginPath(); ctx.moveTo(30, 30); ctx.quadraticCurveTo(46, 90, 34, 140); ctx.stroke();
    ctx.strokeStyle = col(EG_INK, 0.55); ctx.lineWidth = 2.4; ctx.beginPath(); P4.cr(ctx, P, true, 0.5); ctx.stroke();
    ctx.restore();
};
// a lamb carried in the arms (lying pose, legs tucked), the boy's hands under it
EX.lamb = (ctx, x, y, s, t, L) => BEAST.draw(ctx, x, y, s, 'sheep', 'wool', BEAST.lerpPose(BK.lie, BK.alert, 0.15), t, { seed: 77, L, shadow: false, dir: 1 });

// ---------------------------------------------------------------- the crowd atlas: walking strangers, pre-painted
// A grid of people (8 personas × 12 phases of the stride) painted once per light with the real rig, then blitted.
// Used only small or behind depth of field; the leads are painted live.
EX.PEOPLE = [
    { seed: 31, f: false, load: 'sack' }, { seed: 42, f: true, load: 'jar' }, { seed: 53, f: false, load: 'staff' }, { seed: 64, f: true, load: 'bundle' },
    { seed: 75, f: false, load: 'none', elder: true }, { seed: 86, f: true, load: 'none' }, { seed: 97, f: false, load: 'bundle' }, { seed: 108, f: true, load: 'jar', elder: true },
];
EX.NPH = 12;
EX.atlas = function (key, LT, fd, yaw) {
    const s0 = 0.2, cw = Math.ceil(560 * s0), ch = Math.ceil(1060 * s0), n = EX.PEOPLE.length, NP = EX.NPH;
    return W4.cache('EX_atlas_' + key, cw * NP, ch * n, (x) => {
        EX.PEOPLE.forEach((q, i) => {
            const P = C5.citizen(q.seed, { hebrew: true, female: q.f, elder: !!q.elder, child: false });
            for (let j = 0; j < NP; j++) {
                const ph = j / NP, cx = j * cw + cw / 2, cy = (i + 1) * ch - 14 * s0;
                const o = { fd, yaw, ph, k: 1, swing: 54 };
                if (q.load === 'jar') o.armR = { w: [70, -760], hand: 'grip', bend: -1 };
                if (q.load === 'bundle') o.armL = { w: [-40, -890], hand: 'open', bend: 1, front: true };
                if (q.load === 'staff') o.armR = { w: [150 * fd, -560], hand: 'grip', bend: -1 };
                if (q.load === 'sack') o.armL = { w: [-60, -690], hand: 'grip', bend: 1 };
                const pose = EX.walk(ph / EX.F, Object.assign(o, { ph: 0 }));
                x.save(); x.beginPath(); x.rect(j * cw, i * ch, cw, ch); x.clip();
                HU.draw(x, cx, cy, s0, P, pose, LT.Lt, 0.3 + i, { L: LT.L, props: (c, K, arms, st) => {
                    if (q.load === 'jar' && st === 'front') { const A = arms.R; EX.jar(c, A.Wr[0] - 10, A.Wr[1] + 20, 1.5, LT.Lt, 0.5); }
                    if (q.load === 'bundle' && st === 'front' && K.head) EX.bundle(c, K.head[0] + 4, K.head[1] - 78, 150, 110, '#a8784a', LT.Lt, 0.05);
                    if (q.load === 'staff' && st === 'back') { const A = arms.R; C5.staff(c, C5.grip(A, K.D.hand), 0.12 * fd, 900, { L: LT.L, crook: 0, w: 11 }); }
                    if (q.load === 'sack' && st === 'back') { EX.sack(c, K.S.shL[0] - 30, K.S.shL[1] - 30, 1.05, '#9a7a52', LT.Lt, -0.2); }
                } });
                x.restore();
            }
        });
    });
};
// draw one atlas person: index i, stride phase (cycles), feet at (x, y), scale s (figure units → px)
EX.person = function (ctx, A, i, phase, x, y, s, o = {}) {
    const s0 = 0.2, cw = Math.ceil(560 * s0), ch = Math.ceil(1060 * s0), NP = EX.NPH, j = Math.floor(EX.frac(phase) * NP) % NP, k = s / s0;
    if (o.shadow !== false) EX.feetShadow(ctx, x, y, s, o.shA ?? 0.38);
    ctx.drawImage(A, j * cw, (i % EX.PEOPLE.length) * ch, cw, ch, x - cw / 2 * k, y - (ch - 14 * s0) * k, cw * k, ch * k);
};
// flocks: sheep and goats walking with the people (a stepping gait, painted live: they are small)
EX.beastWalk = function (ph) {
    const s = Math.sin(2 * Math.PI * ph), c = Math.cos(2 * Math.PI * ph), B = BK.stand;
    const P = Object.assign({}, B);
    P.fA = B.fA.map((a, i) => a + (i === 0 ? 0.2 * s : i === 1 ? 0.16 * s - 0.25 * Math.max(0, c) : i === 2 ? 0.1 * s - 0.3 * Math.max(0, c) : 0.12 * s));
    P.fAf = B.fA.map((a, i) => a + (i === 0 ? -0.2 * s : i === 1 ? -0.16 * s - 0.25 * Math.max(0, -c) : i === 2 ? -0.1 * s - 0.3 * Math.max(0, -c) : -0.12 * s));
    P.hA = B.hA.map((a, i) => a + (i === 0 ? -0.18 * s : i === 1 ? -0.12 * s : i === 2 ? -0.1 * s - 0.2 * Math.max(0, -c) : 0));
    P.poll = [B.poll[0], B.poll[1] + 6 * Math.abs(s)];
    return P;
};

// ================================================================ E1 · out of Rameses at dawn (60.896 → 62.687)
EX.HY1 = 742; EX.HC1 = 540;
EX.bg1 = function () {
    const LT = EX.L1, Lw = LT.Lw;
    return W4.cache('EX_bg1', W + 240, 1100, (x, w) => {
        x.translate(120, 0);
        const hy = EX.HY1;
        // dawn: violet overhead, rose and gold to the east (right), the sun just below the frame's right edge
        W4.sky(x, -120, 0, W + 240, hy + 20, [[0, '#2a2f62'], [0.3, '#56508a'], [0.58, '#b07a96'], [0.8, '#f0aa78'], [1, '#ffd89a']], { wash: 0.3, sun: [W + 140, hy - 120, 70, '#fff0c8', 1] });
        x.drawImage(W4.cloudField('EX_c1hi', W + 240, 420, 17, { oct: [[480, 70, 0.5], [190, 30, 0.3], [70, 12, 0.2]], env: v => 0.7 + 0.4 * Math.sin(v * Math.PI), th: 0.52, soft: 0.14, sun: [W + 260, 520], off: 24, light: '#ffd8b0', base: '#9a7aa0', shade: '#5a4a7a', amb: 0.5, edgeK: 1.3, thickK: 0.9, alpha: 0.85 }), -120, 40);
        x.drawImage(W4.cloudField('EX_c1lo', W + 240, 300, 23, { oct: [[300, 60, 0.5], [120, 30, 0.27], [46, 14, 0.15], [16, 6, 0.08]], env: v => smooth(clamp(v / 0.4)) * (1 - smooth(clamp((v - 0.6) / 0.4))) * 1.1, th: 0.52, soft: 0.08, sun: [W + 260, 260], off: 16, light: '#ffe0b0', base: '#c08a8a', shade: '#7a5a78', amb: 0.5, edgeK: 1.4, thickK: 1.0, alpha: 0.8 }), -120, 360);
        x.drawImage(W4.streaks('EX_s1', W + 240, 220, 9, '#ffe2b8', 0.4), -120, hy - 260);
        // the far desert cliffs east and west, violet in the haze
        const r = rngFrom(5); x.fillStyle = '#9a7a8a'; x.beginPath(); x.moveTo(-120, hy + 2);
        for (let X = -120; X <= W + 120; X += 20) x.lineTo(X, hy - 22 - 18 * Math.max(0, Math.sin(X / 170 + 2)) - 10 * noise1(X / 50, 2) - (X > 700 ? 16 : 0));
        x.lineTo(W + 120, hy + 2); x.closePath(); x.fill();
        W4.fade(x, -120, hy - 80, W + 240, 90, '#f0c0a0', 0.35);
        // Rameses on the left: the city wall with its gate pylon, temple pylons and an obelisk pair behind, houses, palms
        x.save(); x.globalAlpha = 0.95;
        W4.pylon(x, 130, hy + 30, 0.2, Lw, { c: '#d8b894' });
        W4.pylon(x, 420, hy + 22, 0.13, Lw, { c: '#d4b490' });
        for (const [ox, oh] of [[300, 120], [330, 110]]) { x.fillStyle = '#d8b08a'; x.beginPath(); x.moveTo(ox - 7, hy + 20); x.lineTo(ox - 4, hy + 20 - oh); x.lineTo(ox, hy + 10 - oh - 8); x.lineTo(ox + 4, hy + 20 - oh); x.lineTo(ox + 7, hy + 20); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,230,190,0.7)'; x.fillRect(ox + 1, hy + 20 - oh, 3, oh); x.fillStyle = '#ffd88a'; x.beginPath(); x.moveTo(ox - 4, hy + 20 - oh); x.lineTo(ox, hy + 10 - oh - 8); x.lineTo(ox + 4, hy + 20 - oh); x.closePath(); x.fill(); }
        for (let i = 0; i < 9; i++) W4.house(x, -110 + i * 66 + (i % 3) * 8, hy + 40 + (i % 2) * 6, 58, 34 + (i * 13 % 22), 60 + i, Lw, { side: 8, door: i % 2 === 0 });
        x.restore();
        // the city wall across, with the gate the people stream out of
        x.fillStyle = '#c8a27c'; x.fillRect(-120, hy + 34, 640, 40); x.fillStyle = 'rgba(255,226,180,0.55)'; x.fillRect(-120, hy + 34, 640, 4);
        x.fillStyle = 'rgba(60,40,50,0.35)'; for (let i = 0; i < 40; i++) x.fillRect(-120 + i * 16, hy + 28, 9, 7);
        x.fillStyle = '#3a2a2a'; x.fillRect(118, hy + 44, 26, 30);
        for (let i = 0; i < 12; i++) { const px = -100 + i * 58 + (i * 23 % 30); x.save(); x.globalAlpha = 0.8; W4.palm(x, px, hy + 74, 0.12 + (i % 3) * 0.02, 300 + i, 0, { L: Lw, noDates: true, frond: '#6a7a54', trunk: '#8a7460' }); x.restore(); }
        W4.fade(x, -120, hy - 200, 760, 290, '#e8b8a0', 0.36);
        // the plain: trodden earth, the road out of the gate
        W4.ground(x, -120, hy + 72, W + 240, 1100, '#d8b08a', '#b08460', 11, { pebbles: 60, prints: 0 });
        x.fillStyle = lg(x, 0, hy + 60, 0, hy + 160, [[0, 'rgba(255,224,176,0.85)'], [1, 'rgba(255,224,176,0)']]); x.fillRect(-120, hy + 60, W + 240, 100);
        x.fillStyle = 'rgba(240,210,170,0.45)'; x.beginPath(); x.moveTo(110, hy + 74); x.lineTo(160, hy + 74); x.bezierCurveTo(600, hy + 130, 1100, hy + 200, W + 120, hy + 260); x.lineTo(W + 120, 1100); x.lineTo(-120, 1100); x.lineTo(-120, hy + 200); x.bezierCurveTo(-40, hy + 140, 60, hy + 100, 110, hy + 74); x.fill();
    });
};
// ground detail that scrolls with the camera at its own depth: stones, dry tufts, hoof and foot prints
EX.groundBits = function (ctx, cam, t, seed, n, s0, s1) {
    const r = rngFrom(seed);
    for (let i = 0; i < n; i++) {
        const s = lerp(s0, s1, Math.pow(r(), 0.8)), span = 2400 / s, xw = r() * span, kind = r(), sz = (4 + r() * 10) * s * 2.2;
        let X = cam.X(xw, s); X = ((X + 200) % (span * s) + span * s) % (span * s) - 200; const Y = cam.Y(s) + (r() - 0.5) * 30 * s;
        if (X < -60 || X > W + 60) continue;
        if (kind < 0.5) { ctx.fillStyle = col('#7a5a40', 0.5); ctx.beginPath(); ctx.ellipse(X + sz * 0.2, Y + sz * 0.15, sz * 1.1, sz * 0.4, 0, 0, TAU); ctx.fill(); ctx.fillStyle = r() < 0.5 ? '#c09a72' : '#a8845e'; ctx.beginPath(); ctx.ellipse(X, Y, sz, sz * 0.55, 0, Math.PI, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,230,190,0.6)'; ctx.beginPath(); ctx.ellipse(X + sz * 0.3, Y - sz * 0.25, sz * 0.4, sz * 0.15, 0, 0, TAU); ctx.fill(); }
        else if (kind < 0.75) { ctx.strokeStyle = col('#8a7a44', 0.75); ctx.lineWidth = Math.max(1, s * 2.4); for (let q = 0; q < 6; q++) { const a = -Math.PI / 2 + (q - 2.5) * 0.25 + Math.sin(t * 2 + i + q) * 0.05; ctx.beginPath(); ctx.moveTo(X, Y); ctx.quadraticCurveTo(X + Math.cos(a) * sz * 1.2, Y + Math.sin(a) * sz * 1.4, X + Math.cos(a) * sz * 2.2 + sz * 0.3, Y + Math.sin(a) * sz * 2.4); ctx.stroke(); } }
        else { ctx.fillStyle = col('#8a6448', 0.35); ctx.beginPath(); ctx.ellipse(X, Y, sz * 0.9, sz * 0.28, 0, 0, TAU); ctx.fill(); }
    }
};
// dust raised by the march: low soft clouds that drift back from the walkers, lit by the low sun
EX.marchDust = function (ctx, t, y0, y1, a, seed, c = '#ffd8a8', dir = -1) {
    const r = rngFrom(seed); ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 26; i++) { const y = lerp(y0, y1, r()), rr = (90 + r() * 200) * (0.6 + (y - y0) / (y1 - y0 + 1) * 0.8), sp = 30 + r() * 60, x = ((r() * (W + 600) + dir * t * sp) % (W + 600) + W + 600) % (W + 600) - 300;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, col(c, a * (0.4 + r() * 0.6))); g.addColorStop(1, col(c, 0)); ctx.fillStyle = g; ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.45); ctx.translate(-x, -y); ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2); ctx.restore(); }
    ctx.restore();
};
// the people's timing in E1 (master time t)
EX.e1 = {
    v: 500, camV: 430,
    moses(t) {
        const raise = EX.ramp(t, 61.30, 61.459), hold = EX.ramp(t, 61.459, 61.62), turn = EX.ramp(t, 61.38, 61.60) * (1 - EX.ramp(t, 62.12, 62.42));
        const dip = EX.ramp(t, 61.22, 61.40) * (1 - raise);
        const call = EX.ramp(t, 61.42, 61.56) * (1 - EX.ramp(t, 62.0, 62.3));
        const p = EX.walk(t, { v: EX.e1.v, yaw: 0.32, lean: 0.06 + 0.05 * dip - 0.04 * raise, swing: 40, bobA: 7, ex: { yaw: lerp(0.42, -0.5, turn), browIn: 0.35 + 0.2 * call, browUp: 0.15 + 0.25 * call, jaw: 0.42 * call * (0.7 + 0.3 * Math.sin(t * 18)), lookX: lerp(0.15, -0.6, turn), pitch: lerp(-0.04, -0.12, raise), squint: 0.25 } });
        // the staff (far hand): walking height → dip → thrust up on the tabla; the near hand beckons as he calls
        p.armR = { w: [lerp(170, 140, raise) + 30 * dip, lerp(-560, -1000, raise) + 60 * dip], hand: 'grip', bend: -1, ha: lerp(0.1, -0.15, raise) };
        if (call > 0.01) p.armL = HU.mix(p.armL, { w: [-240, -700 - 60 * Math.sin(Math.max(0, t - 61.5) * 12)], hand: 'open', bend: 1, front: true }, call);
        p.shrug = 0.3 * raise - 0.2 * dip;
        p.twist = (p.twist || 0) - 0.18 * turn;
        return p;
    },
    staffAng: t => lerp(0.1, -0.12, EX.ramp(t, 61.30, 61.459)) + 0.04 * Math.sin(t * EX.F * TAU),
};
EX.shotE1 = function (ctx, t, lt) {
    const LT = EX.L1, camX = EX.e1.camV * lt, cam = EX.cam(EX.HY1, EX.HC1, camX);
    // background (sky, city, plain) on a slow parallax; the sun's rays from the right edge
    const bg = EX.bg1();
    ctx.drawImage(bg, -120 - camX * 0.06, 0);
    ctx.fillStyle = '#b08460'; ctx.fillRect(0, 1099, W, H - 1099);
    { const g = ctx.createLinearGradient(0, 1099, 0, H); g.addColorStop(0, '#b08460'); g.addColorStop(1, '#7a5640'); ctx.fillStyle = g; ctx.fillRect(0, 1099, W, H - 1099); }
    godRays(ctx, W + 120, EX.HY1 - 140, 12, 1500, t, '#ffd8a0', 0.08, Math.PI * 0.5, Math.PI * 0.62, 3);
    EX.groundBits(ctx, cam, t, 5, 140, 0.1, 1.3);
    // far crowd streaming out of the gate (atlas people, small): ranks at depths 0.1–0.3
    const A = EX.atlas('L1', LT, 1, 0.3), v = EX.e1.v;
    const crowd = [];
    for (let i = 0; i < 46; i++) { const r = rngFrom(900 + i), s = lerp(0.09, 0.34, Math.pow(r(), 1.3)), xw = -2400 + r() * 2200 + (s - 0.1) * 2600; crowd.push({ s, xw, i, ph: r(), id: Math.floor(r() * 8) }); }
    crowd.sort((a, b) => a.s - b.s);
    EX.marchDust(ctx, t, EX.HY1 + 40, EX.HY1 + 220, 0.22, 3, '#ffd8b0', -1);
    for (const q of crowd) { const X = cam.X(q.xw + v * lt, q.s), Y = cam.Y(q.s); if (X < -80 || X > W + 80) continue; EX.person(ctx, A, q.id, t * EX.F + q.ph, X, Y, q.s); }
    // flocks among them
    for (let i = 0; i < 7; i++) { const r = rngFrom(950 + i), s = lerp(0.14, 0.3, r()), xw = -1500 + r() * 1700, X = cam.X(xw + v * lt, s), Y = cam.Y(s) + 6; if (X < -80 || X > W + 80) continue;
        BEAST.draw(ctx, X, Y, s * 0.95, r() < 0.5 ? 'sheep' : 'goat', ['wool', 'goatblack', 'goatpied', 'woolbrown'][i % 4], EX.beastWalk(t * EX.F * 1.4 + r()), t, { seed: 960 + i, L: LT.L, rim: 'rgba(255,236,200,0.7)' }); }
    W4.haze(ctx, EX.HY1 - 40, EX.HY1 + 260, '#ffd8b8', 0.22);
    EX.marchDust(ctx, t, EX.HY1 + 160, EX.HY1 + 420, 0.18, 7, '#ffdcb4', -1);
    // the family and Aaron, behind depth of field
    EX.dof(ctx, 'e1mid', 0.36, 1.2, x => EX.e1mid(x, t, lt, cam, LT));
    // Moses, sharp, with his long shadow thrown to the left
    const sM = 0.92, xM = cam.X(EX.e1.v * lt + 640, sM) - 0 * sM, yM = cam.Y(sM);
    const [lay, lx] = QT.layer('EX_m1', ctx);
    EX.feetShadow(ctx, xM, yM, sM, 0.45, 1.2);
    QT.humanLive(lx, xM, yM, sM, C5.moses, EX.e1.moses, LT, t, { live: { seed: 7, gazeAmt: 0.4 }, props: (c, K, arms, st) => {
        if (st !== 'back') return; const A = arms.R, g = C5.grip(A, K.D.hand), a = EX.e1.staffAng(t);
        C5.staff(c, g, a, 900, { L: LT.L, glow: 0.25 * EX.hit(t, 61.459, 0.4) });
    } });
    QT.shadow(ctx, lay, yM, { k: 0.1, skew: -1.5, a: 0.42, blur: 6, c: 'rgb(80,52,60)' });
    ctx.drawImage(lay, 0, 0);
    // foreground: a few out-of-focus walkers passing close to the lens at the frame edge, dust in the light
    EX.marchDust(ctx, t, 1350, 1800, 0.12, 11, '#ffe0b8', -1);
    egDust(ctx, t, 61, 70, 0, 300, W, 1200, '#ffe8c0', 0.45);
};
// the mid group: Aaron, the family (painted live, then softened by the depth-of-field layer)
EX.e1mid = function (x, t, lt, cam, LT) {
    const v = EX.e1.v, o = { L: LT.L };
    const fig = (P, s, xw, poseFn, props, live = {}) => { const X = cam.X(xw + v * lt, s), Y = cam.Y(s); EX.feetShadow(x, X, Y, s, 0.4); HU.drawLive(x, X, Y, s, P, poseFn, LT.Lt, t, Object.assign({}, o, { live: Object.assign({ seed: (P.seed || 1) * 0.13 }, live), props })); return [X, Y]; };
    // Ezra with a lamb in his arms, a little ahead of his family
    const sF = 0.6;
    fig(C5.ezra, sF * 0.98, 210, tt => EX.walk(tt, { k: 0.78, v: v, ph: 0.5, yaw: 0.35, swing: 0, armL: { w: [40, -330], hand: 'cup', bend: 1, front: true }, armR: { w: [120, -320], hand: 'cup', bend: -1 }, ex: { yaw: 0.25, smile: 0.25, lookY: 0.3, pitch: 0.12 } }),
        (c, K, arms, st) => { if (st === 'back') EX.lamb(c, 70, -380, 0.42, t, LT.L); });
    // Adah: the kneading trough bound in cloth on her head, steadied with one hand; the other leads Noa
    const look = EX.ramp(t, 61.20, 61.40) * (1 - EX.ramp(t, 62.24, 62.50)), tug = EX.hit(t, 62.239, 0.25);
    const xA = -40, xN = -200;
    fig(C5.noa, sF * 0.97, xN, tt => EX.walk(tt, { k: 0.78, v: v, ph: 0.25, yaw: lerp(0.3, -0.2, look), swing: 30, armR: { w: [150, -360], hand: 'grip', bend: -1 }, ex: { yaw: lerp(0.3, -0.75, look), lookX: lerp(0.1, -0.7, look), browIn: 0.5 * look, browUp: 0.6 * look, pitch: -0.05, frown: 0.3 * look } }),
        null, { gazeAmt: 0.3 });
    fig(C5.adah, sF, xA, tt => EX.walk(tt, { v: v, ph: 0.0, yaw: 0.28, swing: 20, armR: { w: [40, -930], hand: 'open', bend: -1 }, armL: { w: [-170 - 20 * tug, -400 + 10 * tug], hand: 'grip', bend: 1 }, ex: { yaw: lerp(0.35, -0.25, EX.ramp(tt, 61.9, 62.2)), lookX: lerp(0.2, -0.5, EX.ramp(tt, 61.9, 62.2)), smile: 0.15, browIn: 0.2 } }),
        (c, K, arms, st) => { if (st === 'front' && K.head) EX.bundle(c, K.head[0] + 6, K.head[1] - 74, 200, 130, '#9a3a2a', LT.Lt, 0.04); });
    // Eli: the sack over his shoulder, a goat on a rope
    fig(C5.eli, sF * 1.02, -430, tt => EX.walk(tt, { v: v, ph: 0.5, yaw: 0.3, swing: 30, armL: { w: [-70, -700], hand: 'grip', bend: 1 }, ex: { yaw: 0.3, lookX: 0.2, browIn: 0.3 } }),
        (c, K, arms, st) => { if (st === 'back') EX.sack(c, K.S.shL[0] - 40, K.S.shL[1] - 26, 1.2, '#8a6a44', LT.Lt, -0.25); });
    // Aaron, nearer, behind Moses: he turns to wave the people on as Moses calls
    const wave = EX.ramp(t, 61.32, 61.50) * (1 - EX.ramp(t, 62.25, 62.55));
    fig(C5.aaron, 0.8, 300, tt => { const p = EX.walk(tt, { v: v, ph: 0.5, yaw: lerp(0.3, -0.1, wave), swing: 36, ex: { yaw: lerp(0.38, -0.55, wave), browUp: 0.3 * wave, jaw: 0.3 * wave, lookX: lerp(0.2, -0.6, wave) } });
        p.armR = { w: [130, -560], hand: 'grip', bend: -1 };
        if (wave > 0.01) p.armL = HU.mix(p.armL, { w: [-260 - 40 * Math.sin(Math.max(0, tt - 61.5) * 10), -880], hand: 'open', bend: 1 }, wave);
        return p; },
        (c, K, arms, st) => { if (st === 'back') { const A = arms.R; C5.staff(c, C5.grip(A, K.D.hand), 0.08, 880, { L: LT.L, crook: 0, w: 12 }); } });
};
F5.shot(EX.T0, EX.T1, EX.shotE1, { grade: 'rgba(80,60,110,0.16)', vig: 0.5, grain: 0.06 });
