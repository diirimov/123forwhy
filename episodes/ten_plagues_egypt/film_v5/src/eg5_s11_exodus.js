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
        armL: { w: [(-122 + 12 * c * amp) * k, (-338 + 12 * c * amp) * k], hand: 'relax', bend: 1 },
        armR: { w: [(122 + 12 * c * amp) * k, (-338 - 12 * c * amp) * k], hand: 'relax', bend: -1 },
        head: { ex: Object.assign({ yaw: 0.04 - 0.05 * c, pitch: -0.02 + 0.015 * bob }, o.ex || {}) },
    };
    if (o.armL) pose.armL = Object.assign({}, pose.armL, o.armL);
    if (o.armR) pose.armR = Object.assign({}, pose.armR, o.armR);
    if (o.over) Object.assign(pose, o.over);
    return pose;
};
// a figure drawn into its own small canvas (material passes are fill-rate bound: the cost follows the canvas area),
// with a long soft shadow thrown along the ground (up the screen: the sun is behind the camera; down: backlit)
// memo (optional): a key for drawing on twos; the figure is redrawn only when it changes (a pure function of it)
EX.figure = function (ctx, key, X, Y, s, draw, sh = {}, memo) {
    const w = Math.ceil(780 * s + 60), h = Math.ceil(1180 * s + 60), ox = Math.round(X - w / 2), oy = Math.round(Y - h + 50 * s + 30);
    const FM = EX._fm || (EX._fm = {}); let c = memo != null && FM[key] && FM[key].memo === memo ? FM[key].c : null;
    if (!c) { c = pooled('EX_fg_' + key, w, h); const x = c.getContext('2d'); x.translate(-ox, -oy); EX._fo = [ox, oy]; draw(x); x.setTransform(1, 0, 0, 1, 0, 0); FM[key] = { memo, c }; }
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
    ctx.transform(1, 0, -sk, -k, sk * gy, gy + k * gy); ctx.drawImage(sc, 0, 0, w, h, ox, oy, w, h); ctx.restore();
};
// a soft contact shadow under a pair of feet (figure units at scale s)
EX.blobS = () => W4.cache('EX_blob', 128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(42,22,8,1)'); g.addColorStop(0.55, 'rgba(42,22,8,0.55)'); g.addColorStop(1, 'rgba(42,22,8,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
EX.feetShadow = (ctx, x, y, s, a = 0.42, wide = 1) => {
    const B = EX.blobS(), rx = 130 * s * wide, ry = 22 * s; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = a;
    ctx.drawImage(B, x - rx, y + 2 * s - ry, rx * 2, ry * 2); ctx.globalAlpha = a * 0.8; ctx.drawImage(B, x - rx * 0.5, y + s - ry * 0.45, rx, ry * 0.9); ctx.restore(); };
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
// A grid of people (10 personas × 12 phases of the stride) painted once per light with the real rig, then blitted.
// 'front': walking toward the lens, lit from the camera side. 'back': walking away into the sunrise, seen against
// the light (no face: a head and headcloth silhouette, dark, rim-lit along the top edges).
EX.PEOPLE = [
    { seed: 31, f: false, load: 'sack' }, { seed: 42, f: true, load: 'jar' }, { seed: 53, f: false, load: 'staff' }, { seed: 64, f: true, load: 'bundle' },
    { seed: 75, f: false, load: 'none', elder: true }, { seed: 86, f: true, load: 'child' }, { seed: 97, f: false, load: 'bundle' }, { seed: 108, f: true, load: 'jar', elder: true },
    { seed: 119, f: false, load: 'none', child: true }, { seed: 131, f: true, load: 'none', child: true },
    { seed: 142, f: false, load: 'bundle' }, { seed: 153, f: true, load: 'sack' }, { seed: 164, f: false, load: 'staff', elder: true }, { seed: 177, f: true, load: 'none' },
];
EX.NPH = 12; EX.AS = 0.2;
EX.cell = () => [Math.ceil(460 * EX.AS), Math.ceil(1240 * EX.AS)];
EX.atlas = function (key, LT, mode) {
    const s0 = EX.AS, [cw, ch] = EX.cell(), n = EX.PEOPLE.length, NP = EX.NPH, back = mode === 'back';
    return W4.cache('EX_atlas_' + key, cw * NP, ch * n, (x, AW, AH) => {
        EX.PEOPLE.forEach((q, i) => {
            const P = Object.assign(C5.citizen(q.seed, { hebrew: true, female: q.f, elder: !!q.elder, child: !!q.child }), { robeHang: 1 }), k = q.child ? 0.78 : 1;
            for (let j = 0; j < NP; j++) {
                const cx = j * cw + cw / 2, cy = (i + 1) * ch - 16 * s0;
                const o = { k, kz: back ? -0.07 : 0.07, ph: j / NP, swing: 1 };
                if (q.load === 'jar') o.armR = { w: [70, -800], hand: 'grip', bend: -1 };
                if (q.load === 'bundle') o.armL = { w: [-130, -890], hand: 'open', bend: 1, front: true, ha: 0.9 };
                if (q.load === 'staff') o.armR = { w: [160, -540], hand: 'grip', bend: -1 };
                if (q.load === 'sack') o.armL = { w: [-96, -640], hand: 'grip', bend: 1, front: true };
                if (q.load === 'child') { o.armR = { w: [96, -430], hand: 'cup', bend: -1, front: true }; o.armL = { w: [-40, -500], hand: 'cup', bend: 1, front: true }; }
                const pose = EX.fwalk(0, o);
                x.save(); x.beginPath(); x.rect(j * cw, i * ch, cw, ch); x.clip();
                HU.draw(x, cx, cy, s0, P, pose, LT.Lt, 0.3 + i * 0.7, { L: LT.L, noHead: back, props: (c, K, arms, st) => {
                    if (back && st === 'back') EX.headBack(c, K, P, q);
                    if (q.load === 'jar' && st === (back ? 'back' : 'front')) { const A = arms.R; EX.jar(c, A.Wr[0] - 6, A.Wr[1] - 30, 1.5, LT.Lt, 0.25); }
                    if (q.load === 'bundle' && st === (back ? 'back' : 'front')) { const hp = K.head || K.face.eye; EX.bundle(c, hp[0] + 4, hp[1] - 92, 180, 100, ['#b08a62', '#8a6a8a', '#a86a4a'][i % 3], LT.Lt, 0.05); }
                    if (q.load === 'staff' && st === 'back') { const A = arms.R; C5.staff(c, C5.grip(A, K.D.hand), 0.1, 900, { L: LT.L, crook: 0, w: 12 }); }
                    if (q.load === 'sack' && st === 'back') EX.backSack(c, K, '#9a7a52', LT.Lt, -1);
                    if (q.load === 'child' && st === (back ? 'back' : 'front')) EX.babe(c, K, LT);
                } });
                x.restore();
            }
        });
        if (back) {   // against the light: darken, then a warm rim along the upper edges
            x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(58,36,52,0.62)'; x.fillRect(0, 0, AW, AH); x.restore();
            const rc = mkCanvas(AW, AH), rx = rc.getContext('2d');
            rx.drawImage(x.canvas, 0, 0); rx.globalCompositeOperation = 'source-in'; rx.fillStyle = '#ffd49a'; rx.fillRect(0, 0, AW, AH);
            rx.globalCompositeOperation = 'destination-out'; rx.drawImage(x.canvas, 0.8, 1.6);
            x.save(); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.9; x.drawImage(rc, 0, 0); x.restore();
        }
    });
};
// the back of a head: hair or a headcloth falling to the shoulders (atlas 'back' figures have no face)
EX.headBack = function (c, K, P, q) {
    const hp = K.face.eye, cl = P.female ? ['#2e3f6e', '#9a3a2a', '#c8b48a', '#5a4a6a'][q.seed % 4] : ['#d9ccb0', '#a89070', '#e4dccb'][q.seed % 3];
    c.fillStyle = cl; c.beginPath(); c.ellipse(hp[0], hp[1] - 18, 74, 86, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(hp[0] - 74, hp[1] - 20); c.quadraticCurveTo(hp[0] - 96, hp[1] + 90, hp[0] - 104, hp[1] + 150); c.lineTo(hp[0] + 104, hp[1] + 150); c.quadraticCurveTo(hp[0] + 96, hp[1] + 90, hp[0] + 74, hp[1] - 20); c.fill();
    if (!P.female) { c.strokeStyle = '#3a2a20'; c.lineWidth = 9; c.beginPath(); c.ellipse(hp[0], hp[1] - 40, 70, 16, 0, 0, TAU); c.stroke(); }
};
// a small child carried on the hip / in the arms (atlas mothers)
EX.babe = function (c, K, LT) {
    const p = P4.add(K.S.shR, [-10, 120]);
    c.fillStyle = '#d8c8a4'; c.beginPath(); c.ellipse(p[0], p[1] + 30, 70, 110, -0.2, 0, TAU); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.beginPath(); c.ellipse(p[0] + 20, p[1] + 40, 50, 100, -0.2, 0, TAU); c.fill();
    c.fillStyle = '#8a5a3a'; c.beginPath(); c.arc(p[0] - 10, p[1] - 92, 46, 0, TAU); c.fill();
    c.fillStyle = '#1a100c'; c.beginPath(); c.arc(p[0] - 10, p[1] - 104, 46, Math.PI * 1.05, Math.PI * 1.95); c.fill();
    c.strokeStyle = col(EG_INK, 0.5); c.lineWidth = 4; c.beginPath(); c.ellipse(p[0], p[1] + 30, 70, 110, -0.2, 0, TAU); c.stroke();
};
// draw one atlas person: index i, stride phase (cycles), feet at (x, y), scale s (figure units → px)
EX.person = function (ctx, A, i, phase, x, y, s, flip) {
    const s0 = EX.AS, [cw, ch] = EX.cell(), NP = EX.NPH, j = ((Math.floor(EX.frac(phase) * NP) % NP) + NP) % NP, k = s / s0;
    const dx = x - cw / 2 * k, dy = y - (ch - 16 * s0) * k;
    if (flip) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(A, j * cw, i * ch, cw, ch, -cw / 2 * k, dy, cw * k, ch * k); ctx.restore(); }
    else ctx.drawImage(A, j * cw, i * ch, cw, ch, dx, dy, cw * k, ch * k);
};
// the ground shadow of an atlas person: the sprite's silhouette flattened along the ground
EX.personShadow = function (ctx, A, i, phase, x, y, s, k, skew, a) {
    const s0 = EX.AS, [cw, ch] = EX.cell(), NP = EX.NPH, j = ((Math.floor(EX.frac(phase) * NP) % NP) + NP) % NP, z = s / s0;
    ctx.save(); ctx.globalAlpha = a; ctx.transform(1, 0, -skew, -k, skew * y, y + k * y);
    ctx.drawImage(A, j * cw, i * ch, cw, ch, x - cw / 2 * z, y - (ch - 16 * s0) * z, cw * z, ch * z); ctx.restore();
};
EX.silAtlas = (key, A) => W4.cache('EX_sil_' + key, A.width, A.height, (x, w, h) => { x.filter = 'blur(1.5px)'; x.drawImage(A, 0, 0); x.filter = 'none'; x.globalCompositeOperation = 'source-in'; x.fillStyle = 'rgb(84,56,70)'; x.fillRect(0, 0, w, h); });
// flocks: sheep and goats walking with the people (a stepping gait)
EX.beastWalk = function (ph) {
    const s = Math.sin(2 * Math.PI * ph), c = Math.cos(2 * Math.PI * ph), B = BK.stand, P = Object.assign({}, B);
    P.fA = B.fA.map((a, i) => a + (i === 0 ? 0.22 * s : i === 1 ? 0.14 * s - 0.2 * Math.max(0, c) : 0));
    P.fAf = (B.fAf || B.fA).map((a, i) => a + (i === 0 ? -0.22 * s : i === 1 ? -0.14 * s - 0.2 * Math.max(0, -c) : 0));
    P.hA = B.hA.map((a, i) => a + (i === 0 ? -0.2 * s : i === 1 ? -0.12 * s : 0));
    if (B.hAf) P.hAf = B.hAf.map((a, i) => a + (i === 0 ? 0.2 * s : i === 1 ? 0.12 * s : 0));
    return P;
};

// ================================================================ E1 · out of Rameses at dawn (60.896 → 62.687)
// A retreating track in front of the march: Moses walks at us, staff in hand, the people behind him to the city
// gate on the horizon. The sun is up behind the camera (east): faces lit warm, the long shadows run back toward
// Egypt; the western sky is still dusk: blue overhead, the pink band of dawn, the setting moon.
EX.HY1 = 800; EX.HC1 = 600; EX.V1 = 560;
EX.L1 = QT.lit(0.38, '#ffd8a6', '#4a3a5c', '#ffe8c8', { rimK: 0.7, rimA: 0.45 });
EX.bg1 = function () {
    const LT = EX.L1, Lw = LT.Lw, hy = EX.HY1;
    return W4.cache('EX_bg1', W + 120, H, (x) => {
        x.translate(60, 0);
        W4.sky(x, -60, 0, W + 120, hy + 10, [[0, '#1e2860'], [0.3, '#3e4888'], [0.55, '#7a76a6'], [0.74, '#c896a8'], [0.84, '#eab2a2'], [0.93, '#b0a2b6'], [1, '#a29cb6']], { wash: 0.3 });
        // the setting moon, pale, low in the west
        glow(x, 214, 318, 150, '#e8e4f4', 0.18, 'screen');
        x.fillStyle = 'rgba(244,240,232,0.92)'; x.beginPath(); x.arc(214, 318, 24, 0, TAU); x.fill();
        x.fillStyle = 'rgba(170,164,190,0.35)'; for (const [a, b, r] of [[-6, -5, 7], [7, 4, 5], [-3, 9, 4]]) { x.beginPath(); x.arc(214 + a, 318 + b, r, 0, TAU); x.fill(); }
        x.drawImage(W4.cloudField('EX_c1hi', W + 120, 520, 17, { oct: [[520, 60, 0.5], [200, 26, 0.3], [70, 10, 0.2]], env: v => 0.55 + 0.5 * Math.sin(v * Math.PI), th: 0.55, soft: 0.12, sun: [(W + 120) * 0.7, 1400], off: 20, light: '#ffd6c4', base: '#9c86ac', shade: '#4e4878', amb: 0.45, edgeK: 1.5, thickK: 0.9, alpha: 0.8 }), -60, 30);
        x.drawImage(W4.cloudField('EX_c1lo', W + 120, 260, 23, { oct: [[300, 40, 0.5], [120, 20, 0.27], [46, 10, 0.15], [16, 5, 0.08]], env: v => smooth(clamp(v / 0.5)) * (1 - smooth(clamp((v - 0.6) / 0.4))) * 1.05, th: 0.55, soft: 0.08, sun: [(W + 120) * 0.6, 900], off: 14, light: '#ffdcc8', base: '#b892a8', shade: '#6a5a84', amb: 0.5, edgeK: 1.4, thickK: 1.0, alpha: 0.75 }), -60, hy - 330);
        // far escarpment of the western desert, blue-violet in the haze
        x.fillStyle = '#9890ae'; x.beginPath(); x.moveTo(-60, hy + 2);
        for (let X = -60; X <= W + 60; X += 16) x.lineTo(X, hy - 16 - 22 * Math.max(0, Math.sin(X / 150 + 1)) - 9 * noise1(X / 40, 2) - 14 * smooth(clamp((X - 700) / 300)));
        x.lineTo(W + 60, hy + 2); x.closePath(); x.fill();
        // Rameses: the city wall across the horizon, the gate pylon the people stream out of, temple pylons, obelisks,
        // flat roofs and palms, all in the first light from the east (behind the camera)
        x.fillStyle = '#c8a28a'; x.fillRect(-60, hy - 26, W + 120, 30);
        x.fillStyle = 'rgba(255,226,200,0.6)'; x.fillRect(-60, hy - 26, W + 120, 3);
        x.fillStyle = 'rgba(80,60,80,0.35)'; for (let i = 0; i < 80; i++) x.fillRect(-60 + i * 15, hy - 31, 8, 6);
        for (let i = 0; i < 16; i++) W4.house(x, -50 + i * 72 + (i % 3) * 9, hy - 22, 54 + (i % 4) * 8, 22 + (i * 13 % 20), 60 + i, Lw, { side: (i % 2 ? 6 : -6), door: false });
        W4.pylon(x, 190, hy - 8, 0.13, Lw, { c: '#dcbca0' });
        W4.pylon(x, 880, hy - 8, 0.12, Lw, { c: '#d6b49a' });
        for (const [ox, oh] of [[320, 116], [352, 104], [742, 96]]) { x.fillStyle = '#d8ae92'; x.beginPath(); x.moveTo(ox - 6, hy - 10); x.lineTo(ox - 3.5, hy - 10 - oh); x.lineTo(ox, hy - 18 - oh); x.lineTo(ox + 3.5, hy - 10 - oh); x.lineTo(ox + 6, hy - 10); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,234,210,0.7)'; x.fillRect(ox + 0.5, hy - 10 - oh, 2.5, oh); x.fillStyle = '#ffe0a0'; x.beginPath(); x.moveTo(ox - 3.5, hy - 10 - oh); x.lineTo(ox, hy - 18 - oh); x.lineTo(ox + 3.5, hy - 10 - oh); x.closePath(); x.fill(); }
        for (let i = 0; i < 16; i++) { const px = -40 + i * 74 + (i * 29 % 34); if (Math.abs(px - 540) < 90) continue; W4.palm(x, px, hy + 4, 0.1 + (i % 3) * 0.018, 300 + i, 0, { L: Lw.L, noDates: true, frond: '#6a7258', trunk: '#8a7064' }); }
        W4.pylon(x, 540, hy + 2, 0.2, Lw, { c: '#e0c0a4' });
        W4.fade(x, -60, hy - 160, W + 120, 170, '#d8b0b8', 0.3);
        // the plain, first light raking across it; the road the people have trodden, converging on the gate
        W4.ground(x, -60, hy, W + 120, H, '#cfa488', '#a87658', 11, { pebbles: 220, prints: 70 });
        x.fillStyle = lg(x, 0, hy, 0, hy + 90, [[0, 'rgba(206,176,190,0.75)'], [1, 'rgba(206,176,190,0)']]); x.fillRect(-60, hy, W + 120, 90);
        x.fillStyle = 'rgba(236,204,170,0.38)'; x.beginPath(); x.moveTo(500, hy + 2); x.lineTo(580, hy + 2); x.lineTo(W + 60, hy + 300); x.lineTo(W + 60, H); x.lineTo(-60, H); x.lineTo(-60, hy + 300); x.closePath(); x.fill();
    });
};
// ground detail on the retreating track: stones, dry tufts and footprints that recede toward the gate
EX.groundFlow = function (ctx, t, lt, camX, hy, Hc, v, seed, n, z0 = 380, z1 = 9380) {
    const r = rngFrom(seed), FC = EX.FC;
    for (let i = 0; i < n; i++) {
        const z = z0 + r() * (z1 - z0) + v * lt, xw = (r() - 0.5) * 2 * 700 * z / EX.FC, kind = r(), sz0 = 6 + r() * 14, rr = r(), s = FC / z;
        if (s < 0.08) continue;
        const X = 540 + (xw - camX) * s, Y = hy + Hc * s, sz = sz0 * s * 1.6;
        if (X < -60 || X > W + 60 || Y > H + 40) continue;
        if (kind < 0.42) {   // a stone with its shadow (thrown back, away from the camera)
            ctx.fillStyle = col('#6a4a44', 0.32); ctx.beginPath(); ctx.ellipse(X - sz * 0.2, Y - sz * 0.22, sz * 1.05, sz * 0.34, 0.1, 0, TAU); ctx.fill();
            ctx.fillStyle = rr < 0.5 ? '#b88e72' : '#a07a62'; ctx.beginPath(); ctx.moveTo(X - sz, Y); ctx.quadraticCurveTo(X - sz * 0.8, Y - sz * 0.5 * (0.6 + rr), X - sz * 0.1, Y - sz * 0.42 * (0.8 + rr)); ctx.quadraticCurveTo(X + sz * 0.8, Y - sz * 0.4, X + sz, Y); ctx.quadraticCurveTo(X, Y + sz * 0.2, X - sz, Y); ctx.fill();
            ctx.fillStyle = 'rgba(255,226,196,0.35)'; ctx.beginPath(); ctx.moveTo(X - sz * 0.5, Y - sz * 0.22); ctx.quadraticCurveTo(X, Y - sz * 0.5, X + sz * 0.7, Y - sz * 0.12); ctx.quadraticCurveTo(X, Y - sz * 0.28, X - sz * 0.5, Y - sz * 0.22); ctx.fill();
        } else if (kind < 0.62) {   // a dry tuft
            ctx.strokeStyle = col('#8a7448', 0.8); ctx.lineWidth = Math.max(1, s * 2.6);
            for (let q = 0; q < 7; q++) { const a = -Math.PI / 2 + (q - 3) * 0.24 + Math.sin(t * 2.2 + i + q) * 0.05; ctx.beginPath(); ctx.moveTo(X, Y); ctx.quadraticCurveTo(X + Math.cos(a) * sz, Y + Math.sin(a) * sz * 1.3, X + Math.cos(a) * sz * 2 + sz * 0.2, Y + Math.sin(a) * sz * 2.2); ctx.stroke(); }
        } else {   // footprints and hoof prints in the trodden earth
            ctx.fillStyle = col('#7a5444', 0.3); ctx.beginPath(); ctx.ellipse(X, Y, sz * 0.45, sz * 0.16, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(X + sz * 0.9, Y - sz * 0.5, sz * 0.45, sz * 0.15, 0, 0, TAU); ctx.fill();
        }
    }
};
// warm dust kicked up by the march, drifting and catching the low light
EX.marchDust = function (ctx, t, y0, y1, a, seed, c = '#ffd8a8', n = 22) {
    const r = rngFrom(seed); ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < n; i++) { const y = lerp(y0, y1, r()), rr = (80 + r() * 190) * (0.6 + (y - y0) / (y1 - y0 + 1) * 0.8), sp = 10 + r() * 26, x = ((r() * (W + 600) + t * sp * (r() < 0.5 ? -1 : 1)) % (W + 600) + W + 600) % (W + 600) - 300, aa = a * (0.4 + r() * 0.6) * (0.75 + 0.25 * Math.sin(t * 0.9 + i));
        ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.42); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rr); g.addColorStop(0, col(c, aa)); g.addColorStop(1, col(c, 0)); ctx.fillStyle = g; ctx.fillRect(-rr, -rr, rr * 2, rr * 2); ctx.restore(); }
    ctx.restore();
};
// the multitude behind the leads (camera-relative depth, so they keep their place on the retreating track)
EX.crowd1 = (() => {
    const out = [], r = rngFrom(4401), lanes = [[-1.05, 0.38], [-0.62, 0.36], [0.5, 0.31], [0.75, 0.33], [0.95, 0.35]];
    for (let i = 0; i < 520; i++) {
        const s = 0.045 * Math.pow(0.5 / 0.045, Math.pow(r(), 1.25)), xw = (r() - 0.5) * 2 * 640 / s;
        const id = Math.floor(r() * EX.PEOPLE.length), X = 540 + xw * s;
        // keep the space behind the leads clear enough for them to read
        if (s > 0.3 && X > 120 && X < 1000) continue;
        out.push({ s, xw, id, ph: r(), f: 0.95 + r() * 0.1, flip: r() < 0.5 });
    }
    for (let i = 0; i < 34; i++) { const s = 0.06 + Math.pow(r(), 1.3) * 0.26; out.push({ s, xw: (r() - 0.5) * 2 * 620 / s, beast: true, sp: r() < 0.55 ? 'sheep' : 'goat', coat: ['wool', 'woolbrown', 'goatblack', 'goatpied', 'goatred', 'wool'][i % 6], ph: r(), dir: r() < 0.5 ? 1 : -1, seed: 1200 + i }); }
    return out.sort((a, b) => a.s - b.s);
})();
EX.e1camX = lt => -30 + 46 * lt;
EX.e1 = {
    // Moses: walks at us with the staff; draws it back (61.30), thrusts it high on the tabla (61.459) and calls the
    // people on, glances back at them (61.85), turns to the road ahead again on the clap (62.239)
    moses(t) {
        const ant = EX.ramp(t, 61.20, 61.36) * (1 - EX.ramp(t, 61.36, 61.41)), up = EX.ramp(t, 61.36, 61.44), down = EX.ramp(t, 62.24, 62.52);
        const call = EX.ramp(t, 61.40, 61.52) * (1 - EX.ramp(t, 61.95, 62.2)), back = EX.ramp(t, 61.80, 61.98) * (1 - EX.ramp(t, 62.20, 62.34));
        const raise = up * (1 - down);
        const p = EX.fwalk(t, { v: EX.V1, kz: 0.23, swing: 0.7 * (1 - raise), bobA: 7, lean: 0.04 + 0.05 * ant - 0.05 * raise,
            ex: { yaw: lerp(0.06, -0.48, back) + 0.03 * Math.sin(t * 1.7), lookX: lerp(0.05, -0.9, back), lookY: -0.1 * raise, pitch: -0.03 - 0.07 * raise + 0.05 * ant,
                browIn: 0.35 + 0.25 * call, browUp: 0.1 + 0.35 * call, jaw: call * (0.32 + 0.12 * Math.sin(t * 16)), squint: 0.3, press: 0.25 * (1 - call) } });
        const sw = Math.cos(2 * Math.PI * t * EX.F);
        p.armR = { w: [lerp(150, 175, raise) - 30 * ant, lerp(-560 + 20 * sw, -950, raise) + 70 * ant], hand: 'grip', bend: -1, ha: lerp(0.05, -0.12, raise) };
        const bk = Math.sin(Math.max(0, t - 61.52) * 11);
        if (call > 0.01) p.armL = HU.mix(p.armL, { w: [-300 + 40 * bk, -500 - 20 * bk], hand: 'open', bend: 1, ha: -0.5 + 0.3 * bk }, call);
        p.shrug = 0.25 * raise - 0.15 * ant;
        p.twist = (p.twist || 0) - 0.1 * back;
        return p;
    },
    staffAng: t => lerp(0.07 + 0.035 * Math.cos(2 * Math.PI * t * EX.F), -0.04, EX.ramp(t, 61.38, 61.47) * (1 - EX.ramp(t, 62.26, 62.54))) - 0.12 * EX.ramp(t, 61.20, 61.36) * (1 - EX.ramp(t, 61.36, 61.41)),
};
EX.shotE1 = function (ctx, t, lt) {
    const LT = EX.L1, hy = EX.HY1, Hc = EX.HC1, v = EX.V1, camX = EX.e1camX(lt);
    // a slow push in on Moses as the track backs away
    const z = 1 + 0.05 * smooth(clamp(lt / 1.8)); ctx.save(); ctx.translate(520, 900); ctx.scale(z, z); ctx.translate(-520, -900);
    // background (cached): sky, Rameses, the plain; a whisper of parallax as the camera drifts
    ctx.drawImage(EX.bg1(), -60 - camX * 0.04, 0);
    egBirds(ctx, t, -120 + 70 * lt, 250, 7, { vx: 60, s: 1.0, c: '#2a2240', seed: 9 });
    EX.groundFlow(ctx, t, lt, camX, hy, Hc, v, 5, 300, 1100, 9000);
    EX.groundFlow(ctx, t, lt, camX, hy, Hc, v, 6, 90, 380, 1300);
    // the low sun behind the camera: shafts through the dust from the upper right
    godRays(ctx, W + 260, -260, 9, 2600, t, '#ffd8a8', 0.05, 0.36, 1.98, 4);
    // the multitude: far and mid ranks, then the mid group, then Moses
    const A = EX.atlas('front', LT, 'front'), SA = EX.silAtlas('front', A);
    const far = EX.crowd1.filter(q => q.s < 0.3), near = EX.crowd1.filter(q => q.s >= 0.3);
    const drawCrowd = (x, list) => {
        for (const q of list) {
            const X = 540 + (q.xw - camX) * q.s, Y = hy + Hc * q.s; if (X < -90 || X > W + 90) continue;
            if (q.beast) { const s = q.s * 0.9; EX.feetShadow(x, X, Y, s, 0.35, 1.4); BEAST.draw(x, X, Y, s, q.sp, q.coat, EX.beastWalk(t * EX.F * 1.3 + q.ph), t, { seed: q.seed, L: LT.L, dir: q.dir, rim: 'rgba(255,236,210,0.6)', shadow: false }); continue; }
            const ph = t * EX.F * q.f + q.ph;
            EX.personShadow(x, SA, q.id, ph, X, Y, q.s, -0.34, -0.12, 0.34);
            EX.feetShadow(x, X, Y, q.s, 0.32);
            EX.person(x, A, q.id, ph, X, Y, q.s, q.flip);
        }
    };
    EX.dof(ctx, 'e1far', 0.42, 0.9, x => { drawCrowd(x, far); });
    EX.marchDust(ctx, t, hy - 30, hy + 120, 0.16, 3, '#f4c8b8', 16);
    W4.haze(ctx, hy - 60, hy + 150, '#d8b4c0', 0.14);
    EX.dof(ctx, 'e1near', 0.5, 1.5, x => { drawCrowd(x, near); });
    EX.dof(ctx, 'e1mid', 0.3, 0.9, x => EX.e1mid(x, t, lt, camX, LT));
    EX.marchDust(ctx, t, hy + 160, hy + 420, 0.12, 7, '#ffdcb8', 14);
    // Moses, sharp, his long shadow thrown back toward Egypt
    const sM = 0.93, xM = 540 + (-104 - camX) * sM, yM = hy + Hc * sM;
    EX.feetShadow(ctx, xM, yM, sM, 0.5, 1.1);
    EX.figure(ctx, 'moses1', xM, yM, sM, c => QT.humanLive(c, xM, yM, sM, Object.assign({}, C5.moses, { robeHang: 1 }), EX.e1.moses, LT, t, { live: { seed: 7, gazeAmt: 0.35 }, wind: 0.25, props: (cc, K, arms, st) => {
        if (st !== 'back') return; const A_ = arms.R;
        C5.staff(cc, C5.grip(A_, K.D.hand), EX.e1.staffAng(t), 930, { L: LT.L, glow: 0.3 * EX.hit(t, 61.459, 0.35), w: 14 });
    } }), { a: 0.38, k: -0.3, skew: -0.1, blur: 5, c: 'rgb(86,56,74)' });
    // light motes in the air, near the lens
    egDust(ctx, t, 61, 60, 0, 200, W, 1300, '#ffe8c8', 0.4);
    ctx.restore();
};
// the mid group (Aaron, the family) inside the near depth-of-field layer: frame coordinates (X0: where each stands)
EX.e1mid = function (x, t, lt, camX, LT) {
    const hy = EX.HY1, Hc = EX.HC1, v = EX.V1, c0 = EX.e1camX(0);
    const at = (X0, s) => [540 + ((X0 - 540) / s + c0 - camX) * s, hy + Hc * s];
    const fig = (P, s, X0, poseFn, props, live = {}) => { P = Object.assign({}, P, { robeHang: 1 }); const [X, Y] = at(X0, s); EX.feetShadow(x, X, Y, s, 0.4); HU.drawLive(x, X, Y, s, P, poseFn, LT.Lt, t, { L: LT.L, live: Object.assign({ seed: (P.seed || 1) * 0.13 }, live), props }); return [X, Y]; };
    const kz = s => Hc * s / EX.FC;
    // Ezra with a lamb in his arms (far left), grinning down at it
    const sE = 0.55;
    fig(C5.ezra, sE, 112, tt => EX.fwalk(tt, { k: 0.78, v: v * 0.78, kz: kz(sE), ph: 0.5, swing: 0, armL: { w: [-60, -380], hand: 'cup', bend: 1, front: true }, armR: { w: [80, -350], hand: 'cup', bend: -1, front: true }, ex: { yaw: -0.12, smile: 0.5, lookY: 0.5, lookX: 0.2, pitch: 0.16 } }),
        (c, K, arms, st) => { if (st === 'front') EX.lamb(c, 10, -330, 0.34, t, LT.L); });
    // Aaron, left behind Moses with his rod; he turns to wave the people on as Moses calls
    const wave = EX.ramp(t, 61.34, 61.52) * (1 - EX.ramp(t, 62.26, 62.56)), sAa = 0.72;
    fig(C5.aaron, sAa, 262, tt => { const p = EX.fwalk(tt, { v, kz: kz(sAa), ph: 0.5, swing: 0.7, ex: { yaw: lerp(0.05, -0.45, wave), browUp: 0.35 * wave, jaw: 0.28 * wave, lookX: lerp(0, -0.85, wave) } });
        p.armR = { w: [150, -560], hand: 'grip', bend: -1 };
        if (wave > 0.01) p.armL = HU.mix(p.armL, { w: [-240 - 40 * Math.sin(Math.max(0, tt - 61.5) * 11), -820], hand: 'open', bend: 1, ha: -0.3 }, wave);
        return p; },
        (c, K, arms, st) => { if (st === 'back') C5.staff(c, C5.grip(arms.R, K.D.hand), 0.06, 860, { L: LT.L, crook: 0, w: 12 }); });
    // Noa holds her mother's hand and looks back at Egypt; Adah tugs her on (62.239)
    const sN = 0.55, sA = 0.6;
    const [XN, YN] = at(722, sN), [XA, YA] = at(838, sA);
    const meet = [(XN + XA) / 2 - 2, YA - 318 * sA];   // the joined hands, frame coordinates
    const look = EX.ramp(t, 61.10, 61.32) * (1 - EX.ramp(t, 62.26, 62.46)), tug = EX.hit(t, 62.239, 0.22);
    // Eli (right, behind): the sack on his back, its neck gripped over his shoulder
    const sEl = 0.63;
    fig(C5.eli, sEl, 990, tt => EX.fwalk(tt, { v, kz: kz(sEl), ph: 0.5, swing: 0.6, armR: { w: [96, -640], hand: 'grip', bend: -1, front: true }, ex: { yaw: -0.14, lookX: -0.4, browIn: 0.3, smile: 0.1 } }),
        (c, K, arms, st) => { if (st === 'back') EX.backSack(c, K, '#8a6a44', LT.Lt, 1); });
    fig(C5.adah, sA, 838, tt => EX.fwalk(tt, { v, kz: kz(sA), ph: 0.0, swing: 0.4, armR: { w: [128, -890], hand: 'open', bend: -1, front: true, ha: -0.9 }, armL: { w: [(meet[0] - XA) / sA - 30 * tug, (meet[1] - YA) / sA], hand: 'grip', bend: 1 },
        ex: { yaw: lerp(0.06, -0.3, EX.ramp(tt, 61.95, 62.2)), lookX: lerp(0.1, -0.7, EX.ramp(tt, 61.95, 62.2)), smile: 0.12, browIn: 0.25, browUp: 0.15 } }),
        (c, K, arms, st) => { if (st === 'front' && K.head) EX.bundle(c, K.head[0] + 4, K.head[1] - 92, 190, 104, '#b08a62', LT.Lt, 0.04); });
    fig(C5.noa, sN, 722, tt => EX.fwalk(tt, { k: 0.78, v: v * 0.78, kz: kz(sN), ph: 0.25, swing: 0.6, armR: { w: [(meet[0] - XN) / sN, (meet[1] - YN) / sN], hand: 'grip', bend: -1, front: true },
        ex: { yaw: lerp(0.05, -0.55, look), lookX: lerp(0.05, -1, look), browIn: 0.55 * look, browUp: 0.6 * look, pitch: -0.04 + 0.06 * look, frown: 0.25 * look } }), null, { gazeAmt: 0.25 });
};
// a sack carried on the back: only the part above the shoulders shows from the front, with the strap across the chest
EX.backSack = function (c, K, cl, Lt, side = 1) {
    const sh = side > 0 ? K.S.shR : K.S.shL, o = side > 0 ? K.S.shL : K.S.shR, top = Math.min(sh[1], o[1]) - 6;
    c.save(); c.beginPath(); c.rect(-2000, -3000, 4000, 3000 + top); c.clip();
    EX.sack(c, sh[0] - 70 * side, sh[1] - 150, 1.25, cl, Lt, 0.25 * side); c.restore();
    c.strokeStyle = '#6a4a2e'; c.lineWidth = 14; c.beginPath(); c.moveTo(sh[0] - 10 * side, sh[1] + 4); c.quadraticCurveTo((sh[0] + o[0]) / 2, sh[1] + 140, o[0] + 40 * side, o[1] + 240); c.stroke();
    c.strokeStyle = 'rgba(255,230,190,0.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(sh[0] - 10 * side, sh[1] + 0); c.quadraticCurveTo((sh[0] + o[0]) / 2, sh[1] + 134, o[0] + 40 * side, o[1] + 234); c.stroke();
};
F5.shot(EX.T0, EX.T1, EX.shotE1, { grade: 'rgba(90,60,120,0.14)', vig: 0.55, grain: 0.06 });

// ================================================================ E2 · the column to the sunrise (62.687 → 64.478)
// The reverse angle, from a ridge: the people walk away from us into the rising sun, a river of figures winding
// across the plain to the horizon, flocks among them, the pillar of cloud standing on the horizon ahead (13:21).
// Moses stands on a rock above the passing column, staff upright, mantle in the dawn wind; on the tabla (63.250) he
// lifts it higher and the sun catches the crook; on the clap (64.030) he lifts his face to the light.
EX.HY2 = 700;
EX.L2M = QT.lit(-0.6, '#ffd09a', '#5a4458', '#fff0c8', { rimK: 1.25, rimA: 0.95 });
EX.cam2 = lt => { const u = smooth(clamp(lt / 1.79)); return { hy: EX.HY2 - 10 * u, Hc: 1700 + 160 * u, camX: -50 + 100 * u }; };
// the column's centre line on screen: an S across the plain, by depth s (log-interpolated control points)
EX.PATH = [[0.004, 0], [0.01, 6], [0.02, -18], [0.035, 26], [0.06, 110], [0.1, 190], [0.16, 140], [0.24, -40], [0.34, -190], [0.46, -320], [0.62, -430]];
EX.pathX = s => {
    const P = EX.PATH, ls = Math.log(Math.max(P[0][0], Math.min(P[P.length - 1][0], s)));
    for (let i = 0; i < P.length - 1; i++) { const a = Math.log(P[i][0]), b = Math.log(P[i + 1][0]); if (ls <= b) return 410 + lerp(P[i][1], P[i + 1][1], smooth((ls - a) / (b - a))); }
    return 410 + P[P.length - 1][1];
};
EX.crowd2 = (() => {
    const out = [], r = rngFrom(7702), FC = EX.FC;
    for (let i = 0; i < 1100; i++) {
        const s0 = Math.exp(lerp(Math.log(0.0055), Math.log(0.6), Math.pow(r(), 0.85))), z0 = FC / s0, w = (r() - 0.5) * 2, o = w * (0.55 + 0.45 * r()) * 760;
        out.push({ z0, o, id: Math.floor(r() * EX.PEOPLE.length), ph: r(), f: 0.94 + r() * 0.12, flip: r() < 0.5, v: 470 + r() * 80 });
    }
    for (let i = 0; i < 48; i++) { const s0 = Math.exp(lerp(Math.log(0.02), Math.log(0.32), r())); out.push({ z0: FC / s0, o: (r() - 0.5) * 2 * 700, beast: true, sp: r() < 0.2 ? 'ox' : r() < 0.6 ? 'sheep' : 'goat', coat: ['wool', 'woolbrown', 'goatblack', 'goatpied', 'red', 'dun', 'wool'][i % 7], ph: r(), dir: r() < 0.5 ? 1 : -1, seed: 1400 + i, v: 480 }); }
    return out;
})();
// the pillar of cloud: a tall soft column of billows rising from the horizon, lit gold on the sun side
EX.pillar = () => W4.cache('EX_pillar', 460, 820, (x, w, h) => {
    const r = rngFrom(1321), puffs = [];
    for (let i = 0; i < 150; i++) { const u = Math.pow(r(), 0.8), y = h - 30 - u * (h - 110), wid = 70 + 70 * u + 24 * Math.sin(u * 6 + 1), xx = w / 2 + (r() - 0.5) * wid + 22 * Math.sin(u * 6.5 + 0.4), rad = 26 + r() * 30 + 34 * u; puffs.push([xx, y, rad]); }
    puffs.sort((a, b) => a[1] - b[1]);
    // body: overlapping billows, each lit from the low sun on the left
    for (const [px, py, pr] of puffs.slice().reverse()) {
        const g = x.createRadialGradient(px - pr * 0.35, py - pr * 0.25, pr * 0.1, px, py, pr);
        g.addColorStop(0, 'rgba(244,210,184,0.9)'); g.addColorStop(0.5, 'rgba(204,164,176,0.9)'); g.addColorStop(0.85, 'rgba(160,128,164,0.8)'); g.addColorStop(1, 'rgba(150,120,158,0)');
        x.fillStyle = g; x.beginPath(); x.arc(px, py, pr, 0, TAU); x.fill();
    }
    // shade on the side away from the sun, a warm rim on the sun side
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = lg(x, 0, 0, w, 0, [[0, 'rgba(255,220,160,0.25)'], [0.45, 'rgba(0,0,0,0)'], [1, 'rgba(70,50,96,0.45)']]); x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = lg(x, 0, 0, 0, h, [[0, 'rgba(0,0,0,0.0)'], [0.1, 'rgba(0,0,0,0.8)'], [0.75, 'rgba(0,0,0,0.85)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, w, h);
    const tmp = mkCanvas(w, h), tx = tmp.getContext('2d'); tx.filter = 'blur(5px)'; tx.drawImage(x.canvas, 0, 0); x.globalCompositeOperation = 'copy'; x.drawImage(tmp, 0, 0); x.globalCompositeOperation = 'source-over';
});
EX.bg2 = function () {
    return W4.cache('EX_bg2', W + 200, H, (x) => {
        x.translate(100, 0);
        const hy = EX.HY2;
        // the eastern desert: a low violet range on the horizon, the plain glowing toward the sun, darker toward us
        x.fillStyle = '#8a6a7c'; x.beginPath(); x.moveTo(-100, hy + 2);
        for (let X = -100; X <= W + 100; X += 12) x.lineTo(X, hy - 10 - 26 * Math.max(0, Math.sin(X / 210 + 2.2)) - 8 * noise1(X / 34, 5) - 22 * smooth(clamp((X - 780) / 260)));
        x.lineTo(W + 100, hy + 2); x.closePath(); x.fill();
        x.fillStyle = lg(x, 0, hy - 60, 0, hy, [[0, 'rgba(255,214,150,0)'], [1, 'rgba(255,214,150,0.55)']]); x.fillRect(-100, hy - 60, W + 200, 62);
        W4.ground(x, -100, hy, W + 200, H, '#c08a6e', '#4e3640', 21, { pebbles: 260, prints: 0 });
        // the glare of the sun on the sand, a long bright path toward it
        x.save(); x.globalCompositeOperation = 'screen';
        x.filter = 'blur(18px)'; x.fillStyle = lg(x, 0, hy, 0, hy + 520, [[0, 'rgba(255,214,150,0.6)'], [0.3, 'rgba(255,190,130,0.22)'], [1, 'rgba(255,170,120,0)']]);
        x.beginPath(); x.moveTo(360, hy); x.lineTo(460, hy); x.lineTo(900, hy + 700); x.lineTo(-100, hy + 700); x.closePath(); x.fill(); x.filter = 'none';
        x.restore();
        // dune ridges catching the light (long thin rims) and their shadow sides toward us
        const r = rngFrom(23);
        for (let i = 0; i < 26; i++) { const u = Math.pow(r(), 1.6), y = hy + 6 + u * 1100, x0 = r() * W - 200, len = 160 + u * 700, th = 2 + u * 10;
            x.fillStyle = col('#3a2434', 0.18 + 0.12 * u); x.beginPath(); x.moveTo(x0, y); x.quadraticCurveTo(x0 + len / 2, y - th * 1.6, x0 + len, y); x.quadraticCurveTo(x0 + len / 2, y + th * 2.2, x0, y); x.fill();
            x.strokeStyle = col('#ffd29a', 0.35 + 0.2 * (1 - u)); x.lineWidth = Math.max(1, th * 0.25); x.beginPath(); x.moveTo(x0 + len * 0.05, y - th * 0.1); x.quadraticCurveTo(x0 + len / 2, y - th * 1.7, x0 + len * 0.95, y - th * 0.1); x.stroke(); }
    });
};
// the rock Moses stands on: layered sandstone, dark against the light with gold edges, from his feet to the frame
EX.rock2 = () => W4.cache('EX_rock2', 820, 1300, (x, w, h) => {
    // the ledge (y≈100) Moses stands on at x≈330; facets below: sunlit tops (gold), faces in shadow (violet-brown)
    const out = [[170, 128], [220, 104], [300, 96], [400, 98], [470, 112], [520, 150], [600, 190], [640, 260], [700, 300], [760, 420], [800, 600], [820, 1300], [60, 1300], [90, 900], [60, 640], [100, 470], [80, 330], [130, 220]];
    x.fillStyle = '#3e2838'; x.beginPath(); P4.cr(x, out, true, 0.15); x.fill();
    x.save(); x.beginPath(); P4.cr(x, out, true, 0.15); x.clip();
    x.fillStyle = lg(x, 0, 90, 0, 1300, [[0, '#6a4450'], [0.3, '#4a3040'], [1, '#22161e']]); x.fillRect(0, 0, w, h);
    const r = rngFrom(88);
    // facets: angular planes, the upward-facing ones catch the sun
    // broad planes: ledges whose tops catch the light, the faces below them in shadow
    for (let i = 0; i < 9; i++) { const y = 200 + i * 120 + r() * 50, x0 = 40 + r() * 200, x1 = x0 + 300 + r() * 400, d = 16 + r() * 20;
        x.fillStyle = col('#a87060', 0.2 * (1 - i / 10)); x.beginPath(); x.moveTo(x0, y); x.lineTo(x1, y - 8 + r() * 16); x.lineTo(x1 - 20, y + d); x.lineTo(x0 + 14, y + d * 0.8); x.closePath(); x.fill();
        x.fillStyle = col('#180c14', 0.28); x.beginPath(); x.moveTo(x0 + 14, y + d * 0.8); x.lineTo(x1 - 20, y + d); x.lineTo(x1 - 30, y + d + 60 + r() * 40); x.lineTo(x0 + 20, y + d + 50); x.closePath(); x.fill(); }
    // strata and cracks
    for (let i = 0; i < 12; i++) { const y = 180 + i * 90 + r() * 40; x.strokeStyle = col('#1a0e16', 0.4); x.lineWidth = 2 + r() * 3; x.beginPath(); x.moveTo(0, y); for (let X = 0; X <= w; X += 30) x.lineTo(X, y + 14 * noise1(X / 80 + i, 3) + 8 * Math.sin(X / 60 + i)); x.stroke(); }
    for (let i = 0; i < 14; i++) { let X = 100 + r() * 640, Y = 140 + r() * 900; x.strokeStyle = col('#140a10', 0.5); x.lineWidth = 2.5; x.beginPath(); x.moveTo(X, Y); for (let k = 0; k < 5; k++) { X += (r() - 0.5) * 40; Y += 20 + r() * 40; x.lineTo(X, Y); } x.stroke(); }
    P4.texFill(x, null, 'plaster', 0.45, 'overlay', 1.4, 0, 0);
    // the sun from behind-left skims the left edges
    x.fillStyle = lg(x, 0, 0, 260, 0, [[0, 'rgba(255,190,130,0.35)'], [1, 'rgba(255,190,130,0)']]); x.fillRect(0, 0, w, h);
    x.fillStyle = lg(x, 0, 90, 0, 260, [[0, 'rgba(255,200,140,0.3)'], [1, 'rgba(255,200,140,0)']]); x.fillRect(0, 0, w, h);
    x.restore();
    x.strokeStyle = 'rgba(255,214,150,0.95)'; x.lineWidth = 4; x.beginPath(); P4.cr(x, out.slice(0, 8), false, 0.15); x.stroke();
    x.strokeStyle = 'rgba(255,214,150,0.7)'; x.lineWidth = 3; x.beginPath(); P4.cr(x, out.slice(13).concat([out[0]]), false, 0.15); x.stroke();
    x.strokeStyle = col(EG_INK, 0.5); x.lineWidth = 2; x.beginPath(); P4.cr(x, out, true, 0.15); x.stroke();
});
EX.e2 = {
    moses(t) {
        const ant = EX.ramp(t, 63.10, 63.20) * (1 - EX.ramp(t, 63.20, 63.25)), up = EX.ramp(t, 63.18, 63.27), lift = EX.ramp(t, 63.96, 64.12);
        const p = { fd: -1, yaw: -0.3, lean: 0.02 - 0.05 * ant + 0.03 * up, breath: 0.4 + 0.2 * Math.sin(t * 2.4), tilt: 0.02,
            hipY: -432 - 10 * ant, legL: { f: [-70, 0], bend: -1 }, legR: { f: [60, 0], bend: -1 },
            armL: { w: [lerp(-170, -150, up) + 20 * ant, lerp(-900, -1050, up) + 60 * ant], hand: 'grip', bend: 1, ha: -0.05 },
            armR: { w: [128, -336], hand: 'relax', bend: -1 },
            head: { ex: { yaw: lerp(-0.34, -0.22, lift), pitch: lerp(0.1, -0.14, lift) + 0.04 * ant, lookX: lerp(-0.5, -0.3, lift), lookY: lerp(0.45, -0.35, lift), browIn: 0.3 - 0.2 * lift, browUp: 0.15 + 0.25 * up * (1 - lift), smile: 0.18 * lift, squint: 0.35 + 0.15 * lift } },
            shrug: 0.15 * up };
        return p;
    },
};
EX.shotE2 = function (ctx, t, lt) {
    const cam = EX.cam2(lt), hy = cam.hy, Hc = cam.Hc, camX = cam.camX, FC = EX.FC, LT = EX.L2;
    const sunH = 8 + 22 * smooth(clamp(lt / 1.79)), sunX = 400 - camX * 0.04, sunY = hy - sunH;
    // sky (the film's dawn sky, the sun on the horizon), the pillar of cloud ahead, the plain
    egSky(ctx, egCam({ hy, f: 1150, h: 60, px: 0 }), t - 60, { sunX, sunH, cloudSeed: 11 });
    ctx.save(); ctx.globalAlpha = 0.92; ctx.drawImage(EX.pillar(), 612 - camX * 0.02 - 210, hy - 735); ctx.restore();
    glow(ctx, 640, hy - 300, 260, '#ffd8a0', 0.12, 'screen');
    ctx.drawImage(EX.bg2(), -100 - camX * 0.05, (hy - EX.HY2));
    const bloom = EX.hit(t, 64.030, 0.6) * 0.5 + 0.5 * smooth(clamp((t - 63.9) / 0.6));
    glow(ctx, sunX, sunY, 700, '#ffc070', 0.3 + 0.15 * bloom, 'screen');
    // the dust of the march along the column, gold where the sun is behind it
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 40; i++) { const s = Math.exp(lerp(Math.log(0.006), Math.log(0.5), i / 39)), X = EX.pathX(s) + (0 - camX) * s, Y = hy + Hc * s, rr = Math.max(14, 900 * s), a = 0.16 * (1 - i / 50);
        ctx.save(); ctx.translate(X, Y - rr * 0.1); ctx.scale(1, 0.34); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rr); g.addColorStop(0, col('#ffd2a0', a)); g.addColorStop(1, col('#ffd2a0', 0)); ctx.fillStyle = g; ctx.fillRect(-rr, -rr, rr * 2, rr * 2); ctx.restore(); }
    ctx.restore();
    // the people and the flocks, far to near
    const A = EX.atlas('back', LT, 'back'), SA = EX.silAtlas('back', A);
    const list = EX.crowd2.map(q => { const z = q.z0 + q.v * lt, s = FC / z; return { q, s, X: EX.pathX(s) + (q.o - camX) * s, Y: hy + Hc * s }; }).filter(e => e.s > 0.0045 && e.Y < H + 300).sort((a, b) => a.s - b.s);
    const specks = list.filter(e => e.s < 0.013), mid = list.filter(e => e.s >= 0.013 && e.s < 0.3), near = list.filter(e => e.s >= 0.3);
    ctx.fillStyle = 'rgba(70,40,56,0.85)';
    for (const e of specks) { if (e.q.beast) continue; const hgt = 800 * e.s, wd = Math.max(1.2, 220 * e.s), bob = Math.abs(Math.sin((t * e.q.f + e.q.ph) * TAU)) * 0.08 * hgt; ctx.fillRect(e.X - wd / 2, e.Y - hgt - bob, wd, hgt); }
    const drawList = (x, L, shA) => { for (const e of L) { const q = e.q; if (e.X < -200 || e.X > W + 200) continue;
        if (q.beast) { const s = e.s * (q.sp === 'ox' ? 0.8 : 0.9); BEAST.draw(x, e.X, e.Y, s, q.sp, q.coat, EX.beastWalk(t * EX.F * 1.3 + q.ph), t, { seed: q.seed, L: LT.L, dir: q.dir, rim: 'rgba(255,220,170,0.95)', shadow: false }); continue; }
        const ph = t * EX.F * q.f + q.ph;
        EX.personShadow(x, SA, q.id, ph, e.X, e.Y, e.s, 0.5, -0.45, shA);
        EX.person(x, A, q.id, ph, e.X, e.Y, e.s, q.flip); } };
    EX.dof(ctx, 'e2mid', 0.5, 0.5, x => drawList(x, mid, 0.4));
    // backlit flocks get darkened like the people: one pass over the layer would double the people, so the beasts take
    // a warm rim and are left to the haze
    W4.haze(ctx, hy - 30, hy + 260, '#ffcf9a', 0.22);
    EX.dof(ctx, 'e2near', 0.5, 2.0, x => drawList(x, near, 0.45));
    // the rock and Moses on it (sharp): he moves with the near ground as the camera drifts and rises
    const sM = 0.7, xM = 540 + (330 - camX) * sM, yM = hy + (Hc - 1300) * sM;
    ctx.drawImage(EX.rock2(), xM - 330 * 0.9, yM - 100 * 0.9, 820 * 0.9, 1300 * 0.9);
    EX.feetShadow(ctx, xM, yM, sM, 0.5, 1.1);
    EX.figure(ctx, 'moses2', xM, yM, sM, c => QT.humanLive(c, xM, yM, sM, C5.moses, EX.e2.moses, EX.L2M, t, { live: { seed: 9, gazeAmt: 0.25 }, wind: 0.9, props: (cc, K, arms, st) => {
        if (st !== 'back') return; const A_ = arms.L, g = C5.grip(A_, K.D.hand), ang = -0.05 + 0.03 * Math.sin(t * 1.3);
        const S = C5.staff(cc, g, ang, 930, { L: EX.L2M.L, w: 14, crook: -1 });
        EX.e2.top = S.top; const m = cc.getTransform(); EX.e2.topS = [m.a * S.top[0] + m.c * S.top[1] + m.e + EX._fo[0], m.b * S.top[0] + m.d * S.top[1] + m.f + EX._fo[1]];
    } }), { a: 0.3, k: 0.16, skew: 0.45, blur: 4, c: 'rgb(40,24,40)' });
    // the glint on the crook when he lifts the staff (63.250)
    const gl = EX.hit(t, 63.25, 0.22);
    if (gl > 0.02 && EX.e2.top) { const tp = EX.e2.topS; glow(ctx, tp[0], tp[1], 120, '#fff0c8', 0.7 * gl, 'lighter'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = col('#fff4d8', 0.8 * gl); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tp[0] - 60 * gl, tp[1]); ctx.lineTo(tp[0] + 60 * gl, tp[1]); ctx.moveTo(tp[0], tp[1] - 60 * gl); ctx.lineTo(tp[0], tp[1] + 60 * gl); ctx.stroke(); ctx.restore(); }
    godRays(ctx, sunX, sunY, 16, 1900, t, '#ffd8a0', 0.06 + 0.05 * bloom, Math.PI * 1.15, -Math.PI * 1.07, 6);
    egDust(ctx, t, 62, 70, 0, 300, W, 1400, '#ffe2b0', 0.45);
};
F5.shot(EX.T1, EX.T2, EX.shotE2, { grade: 'rgba(70,50,110,0.12)', vig: 0.6, grain: 0.06 });

// ================================================================ E3 · the final hit (64.478 → 65.000)
// Low angle on Moses: on the boom he thrusts the staff at the sun; the sun flares on it. The sky, the sun and the
// camera are frame 0's (the same egSky, the same blur), and Moses' head is where Pharaoh's head will be: the last
// frame cuts head for head into the first.
EX.CAM0 = egCam({ x: 330, z: -120, h: 96, f: 1120, hy: 650, px: 0 });
EX.bg3 = () => W4.cache('EX_bg3', W + 160, 1340, (x) => {   // the far plain under frame 0's horizon: desert, the column into the sun
    x.translate(80, -600);
    const hy = 650;
    x.fillStyle = '#a07a7c'; x.beginPath(); x.moveTo(-80, hy + 2);
    for (let X = -80; X <= W + 80; X += 12) x.lineTo(X, hy - 8 - 20 * Math.max(0, Math.sin(X / 190 + 1.4)) - 6 * noise1(X / 30, 8));
    x.lineTo(W + 80, hy + 2); x.closePath(); x.fill();
    W4.ground(x, -80, hy, W + 160, 1940, '#d0a07a', '#6a4648', 31, { pebbles: 160, prints: 0 });
    x.fillStyle = lg(x, 0, hy, 0, hy + 260, [[0, 'rgba(255,220,160,0.8)'], [1, 'rgba(255,220,160,0)']]); x.fillRect(-80, hy, W + 160, 260);
    // the column: tiny figures under the sun, a dust ribbon
    // (seen through the layer's blur: far figures fade into the haze and a lit dust ribbon, so the column reads as a
    // distant procession, not a dark streak)
    const r = rngFrom(65);
    x.fillStyle = lg(x, 0, hy - 30, 0, hy + 70, [[0, 'rgba(255,214,160,0)'], [0.5, 'rgba(255,214,160,0.34)'], [1, 'rgba(255,214,160,0)']]);
    x.beginPath(); x.ellipse(560, hy + 22, 300, 42, 0.06, 0, Math.PI * 2); x.fill();
    for (let i = 0; i < 120; i++) { const u = r(), X = lerp(360, 760, Math.pow(u, 1.3)) + (r() - 0.5) * 60 * u, Y = hy + 3 + u * u * 90 + r() * 4, hh = 5 + u * 24;
        x.fillStyle = col('#6a4250', 0.22 + 0.33 * u); x.fillRect(X, Y - hh, Math.max(1.5, hh * 0.26), hh);
        x.beginPath(); x.arc(X + hh * 0.13, Y - hh - hh * 0.12, hh * 0.13, 0, Math.PI * 2); x.fill(); }
});
EX.e3 = {
    moses(t) {
        const thrust = EX.ramp(t, 64.40, 64.50), settle = EX.ramp(t, 64.62, 65.0);
        return { fd: -1, yaw: -0.24, lean: -0.04 - 0.03 * thrust, breath: 0.5 + 0.3 * Math.sin(t * 2.2), tilt: 0.03 * thrust, shrug: 0.2 * thrust,
            legL: { f: [-80, 0], bend: -1 }, legR: { f: [70, 0], bend: -1 },
            armL: { w: [lerp(-40, -110, thrust), lerp(-800, -1060, thrust) + 10 * settle], hand: 'grip', bend: 1, ha: -0.1 },
            armR: { w: [170, -360], hand: 'open', bend: -1, ha: 0.3 },
            head: { ex: { yaw: -0.2, pitch: lerp(-0.06, -0.16, thrust), lookX: -0.4, lookY: -0.55, browUp: 0.3 * thrust, browIn: 0.15, smile: 0.12 + 0.12 * settle, squint: 0.4, jaw: 0.08 * thrust } } };
    },
};
EX.shotE3 = function (ctx, t, lt) {
    const tt = t - 65.0, push = smooth(clamp(lt / 0.52)), LT = EX.L2M;
    // frame 0's sky, sun and blur; the desert below it
    egLayer(ctx, 'EX_s3w', lerp(4, 9, push), c2 => {
        egSky(c2, EX.CAM0, tt, Object.assign({}, EGO));
        c2.drawImage(EX.bg3(), -80, 600);
        egBirds(c2, tt, -160, 430, 7, { vx: 95, s: 1.1, c: '#22162a' });
    });
    godRays(ctx, EGO.sunX, 650 - EGO.sunH, 14, 1500, tt, '#ffd8a0', 0.10 + 0.08 * EX.hit(t, 64.4776, 0.3), Math.PI * 0.9, Math.PI * 0.55, 5);
    // the rise he stands on, low in frame, then Moses: low angle, his head where Pharaoh's will be
    // Moses and his rise on twos: a pure function of the quantised time Tq
    const Tq = Math.floor(t * 30 + 1e-6) / 30, s = 1.3, X = 470, Y = 1716 + 8 * smooth(clamp((lt - (t - Tq)) / 0.52));
    ctx.drawImage(EX.rock2(), X - 330 * 1.7, Y - 100 * 1.7, 820 * 1.7, 1300 * 1.7);
    const sunP = [EGO.sunX, 650 - EGO.sunH];
    EX.figure(ctx, 'moses3', X, Y, s, c => QT.humanLive(c, X, Y, s, C5.moses, EX.e3.moses, LT, Tq, { live: { seed: 11, gazeAmt: 0.15 }, wind: 1.0, props: (cc, K, arms, st) => {
        if (st !== 'back') return; const A_ = arms.L, g = C5.grip(A_, K.D.hand);
        // aim the staff at the sun (figure space), the crook just beyond it
        const sf = [(sunP[0] - X) / s, (sunP[1] - Y) / s], ang = Math.atan2(sf[0] - g[0], -(sf[1] - g[1])), d = Math.hypot(sf[0] - g[0], sf[1] - g[1]);
        const aim = EX.ramp(Tq, 64.40, 64.50), a2 = lerp(-0.02, clamp(ang, -0.25, 0.1), aim), L = 930;
        C5.staff(cc, g, a2, L, { L: LT.L, w: 14, crook: -1, glow: 0.4 * aim });
    } }), { a: 0.25, k: 0.12, skew: -0.4, blur: 4, c: 'rgb(40,24,40)' }, Math.round(Tq * 30));
    // the sun flares on the staff with the boom, then a slow bloom that hands over to frame 0's light
    const fl = EX.hit(t, 64.4776, 0.18) * 0.9 + 0.35 + 0.25 * smooth(clamp((t - 64.75) / 0.25));
    glow(ctx, sunP[0], sunP[1], 260, '#fff0c8', 0.35 * fl, 'lighter');
    egFlare(ctx, sunP[0], sunP[1], 0.6 * fl);
    egDust(ctx, tt, 11, 60, 0, 200, W, 1300, '#ffe2a8', 0.4);
};
F5.shot(EX.T2, EX.T3, EX.shotE3, { grade: 'rgba(40,50,110,0.14)', vig: 0.8, grain: 0.07 });
