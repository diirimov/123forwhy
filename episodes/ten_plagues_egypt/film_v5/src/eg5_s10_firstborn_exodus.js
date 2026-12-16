// ============================================================================
// THE TEN PLAGUES OF EGYPT · V5 · PLAGUE X THE FIRSTBORN (53.731-60.896)
// "And it came to pass, that at midnight the LORD smote all the firstborn in the land of Egypt, from the firstborn of
// Pharaoh that sat on his throne ... and there was a great cry in Egypt" (Exodus 12:29-30). The Hebrews had struck the
// lamb's blood on the lintel and the two side posts with a bunch of hyssop (12:7, 12:22) and stayed inside till
// morning. Told with restraint: no figure of death, nothing graphic; light dies, and grief carries the scene.
//
//   X1a 53.731-54.627  boom: Eli strikes the lintel with the hyssop (low 3/4, his face in the doorway's lamplight);
//                      clap 54.179: the stroke down the side post
//   X1b 54.627-55.522  the doorway from the lane: Eli inside looks out into the night and pulls the door shut; it
//                      slams on the clap 55.075; the marked door alone in the moonlight, a sliver of warm light under it
//   X2  55.522-57.313  an Egyptian town at midnight: a cold wind, and the lamps die window by window on the eighths,
//                      far to near; the last is the lamp of a mother at her window (57.090)
//   X3  57.313-58.657  boom: the royal bedchamber (wide): the prince as if asleep under linen; Pharaoh kneels holding
//                      his son's hand; the queen cradles the boy's head; clap 57.761 Pharaoh's shoulders heave; doum
//                      58.209 the door lamp dies and the queen lays her hand over her husband's hands
//   X4  58.657-60.896  close: tabla 59.105 his eyes close; sobs on 59.552 and 60.000; a held breath; clap 60.448 he
//                      collapses over the joined hands and the queen's hand goes to his back; one last shudder
// Art and code of the bedchamber come from the V4 quality test (eg4_qt4.js, QT.royalScene), re-timed to the master
// clock and re-acted with the LIVE layer (eg5_live.js).
// ============================================================================
'use strict';
const XE = {};
XE.T = { a: 53.7313, b1: 54.6269, x2: 55.5224, x3: 57.3134, x4: 58.6567, b: 60.8955 };
XE.post = { grade: 'rgba(30,40,90,0.16)', vig: 0.62, grain: 0.065 };

// ================================================================ shared helpers
// a layer drawn on twos (a pure function of the quantised key, so any render order gives the same frame), at
// resolution rs of the screen; fn(x) draws it in screen space
XE.onTwos = function (slot, key, rs, fn) {
    const M = XE.memo2 || (XE.memo2 = {}), m = M[slot];
    if (m && m.key === key) return m;
    const w = Math.round(W * rs), h = Math.round(H * rs), c = pooled('XEo' + slot, w, h), x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, w, h);
    x.setTransform(rs, 0, 0, rs, 0, 0);
    const r = fn(x);
    return (M[slot] = { key, c, w, h, r });
};
XE.lay = (ctx, m, tf) => { ctx.save(); if (tf) ctx.setTransform(tf); else ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(m.c, 0, 0, m.w, m.h, 0, 0, W, H); ctx.restore(); };
XE.q30 = T => Math.floor(T * 30 + 1e-6) / 30;
// the lamb's blood, struck with hyssop: a dark red, dry-brushed stain along a path (no drips, no gore)
XE.stain = function (ctx, pts, u, w, seed, wet = true) {
    if (u <= 0 || pts.length < 2) return;
    const r = rngFrom(seed), n = pts.length - 1, m = Math.min(n, u * n), k = Math.floor(m), f = m - k, path = pts.slice(0, k + 1);
    if (k < n) path.push(P4.v(pts[k], pts[k + 1], f));
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalCompositeOperation = 'multiply';
    // the body of the stain, then dry-brush streaks (the hyssop's twigs) along it
    ctx.strokeStyle = 'rgba(120,22,20,0.8)'; ctx.lineWidth = w * 0.86; ctx.beginPath(); path.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    for (let j = 0; j < 7; j++) { const off = (j - 3) / 3 * w * 0.62, a = 0.25 + 0.3 * r(); ctx.strokeStyle = `rgba(84,10,12,${a})`; ctx.lineWidth = 1.2 + r() * 2.4; ctx.beginPath();
        path.forEach((p, i) => { const q = path[Math.min(i + 1, path.length - 1)], b = path[Math.max(i - 1, 0)], d = P4.nrm(P4.sub(q, b)), nn = P4.perp(d.some(isNaN) ? [1, 0] : d);
            const o = off + Math.sin(i * 1.7 + j) * 1.2; i ? ctx.lineTo(p[0] + nn[0] * o, p[1] + nn[1] * o) : ctx.moveTo(p[0] + nn[0] * o, p[1] + nn[1] * o); }); ctx.stroke(); }
    ctx.restore();
    // the wet sheen on the fresh end
    if (!wet) return;
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = 'rgba(255,150,120,0.16)'; ctx.lineWidth = w * 0.25; ctx.lineCap = 'round'; ctx.beginPath();
    path.slice(-4).forEach((p, i) => i ? ctx.lineTo(p[0] - 2, p[1] - w * 0.2) : ctx.moveTo(p[0] - 2, p[1] - w * 0.2)); ctx.stroke(); ctx.restore();
};
// a bunch of hyssop: short leafy sprigs tied at the grip g, fanning toward the tip direction ang (radians, 0 = +x)
XE.hyssop = function (ctx, g, ang, len, wet, seed) {
    const r = rngFrom(seed); ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const a = ang + (r() - 0.5) * 0.5, L = len * (0.75 + 0.3 * r()), e = [g[0] + Math.cos(a) * L, g[1] + Math.sin(a) * L];
        ctx.strokeStyle = '#4a5236'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(g[0], g[1]); ctx.quadraticCurveTo((g[0] + e[0]) / 2 + (r() - 0.5) * 8, (g[1] + e[1]) / 2 + (r() - 0.5) * 8, e[0], e[1]); ctx.stroke();
        for (let j = 0; j < 5; j++) { const u = 0.4 + j * 0.13, p = P4.v(g, e, u), la = a + (j % 2 ? 0.9 : -0.9), ll = 7 + 4 * r();
            ctx.fillStyle = u > 0.7 && wet ? '#5a1816' : (j % 2 ? '#7a8660' : '#66724e'); ctx.beginPath(); ctx.ellipse(p[0] + Math.cos(la) * ll * 0.5, p[1] + Math.sin(la) * ll * 0.5, ll * 0.55, 2.6, la, 0, TAU); ctx.fill(); } }
    ctx.fillStyle = '#b89a62'; ctx.strokeStyle = 'rgba(40,24,12,0.8)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(g[0], g[1], 9, 6, ang, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
};
// a shallow clay basin (the blood in it reads only as a dark red rim)
XE.basin = function (ctx, x, y, s, Lw) {
    P4.paint(ctx, [x - 80 * s, y - 40 * s, x + 80 * s, y + 40 * s], [P4.path([[x - 62 * s, y - 8 * s], [x - 50 * s, y + 18 * s], [x, y + 28 * s], [x + 50 * s, y + 18 * s], [x + 62 * s, y - 8 * s]], true, 0.4)], '#9a5a36',
        W4.look(Lw, { tex: 'plaster', texA: 0.3, core: 0.6, coreBlur: 8, hi: 0.4, inkW: 1.3 }), a => { a.fillStyle = 'rgba(60,20,12,0.4)'; a.fillRect(x - 70 * s, y + 8 * s, 140 * s, 30 * s); });
    ctx.save(); ctx.fillStyle = '#4a0e0c'; ctx.beginPath(); ctx.ellipse(x, y - 8 * s, 56 * s, 10 * s, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#c07a50'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.ellipse(x, y - 8 * s, 62 * s, 12 * s, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,170,140,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x - 10 * s, y - 11 * s, 30 * s, 4 * s, 0, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke(); ctx.restore();
};

// ================================================================ X1a: Eli marks the door (53.731-54.627)
// low 3/4 from the lane: the doorway's warm light on his face, the moon behind him; boom 53.731 the hyssop strikes
// the lintel and drags along it; clap 54.179 it strikes the side post and drags down
XE.LD = QT.GL;                         // warm key from the doorway (right), cool moon rim (left)
XE.DOOR = { l0: 600, l1: 650, r0: 960, r1: 1010, top: 414, lb: 474, sill: 1712 };
XE.X1A = { x: 506, y: 1760, s: 1.3 };
// the brush path: [time, contact point]; the stain grows along the lintel, then down the post
XE.BR = { lintel: [[662, 446], [700, 444], [742, 442], [784, 440]], post: [[624, 494], [624, 560], [625, 636], [626, 710]] };
XE.brush = function (T) {
    const B = XE.BR, uL = easeOut(clamp((T - 53.731) / 0.22), 1.6), uP = easeOut(clamp((T - 54.179) / 0.28), 1.6);
    const along = (pts, u) => { const m = u * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(m)); return P4.v(pts[k], pts[k + 1], m - k); };
    let p, lift = 0;
    if (T < 53.955) p = along(B.lintel, uL);
    else if (T < 54.179) { const u = smooth(clamp((T - 53.955) / 0.2)); p = P4.v(B.lintel[3], B.post[0], u); lift = Math.sin(Math.PI * u); }
    else if (T < 54.46) p = along(B.post, uP);
    else { const u = smooth(clamp((T - 54.46) / 0.3)); p = P4.add(B.post[3], [-30 * u, 60 * u]); lift = u; }
    return { p, lift, uL, uP };
};
XE.eliA = function (T) {
    const S = XE.X1A, F = q => [(q[0] - S.x) / S.s, (q[1] - S.y) / S.s], br = XE.brush(T), hit = QT.hit([53.731, 54.179], T, 0.16, 0.01);
    // the grip sits below-left of the contact (the sprigs reach the wood); the hand pulls away from the wall on a lift
    const g = P4.add(br.p, [-40 - 26 * br.lift, 44 + 10 * br.lift]);
    const look = br.p;
    return { fd: 1, yaw: 0.42, lean: -0.08 + 0.04 * hit, bend: 0.04, shrug: 0.1 + 0.3 * hit, breath: 0.4,
        legL: { f: [-70, 0] }, legR: { f: [60, 0] },
        // the hyssop in his far hand (raised behind his head, so his face stays clear); the basin in the near hand
        armL: { w: () => F(g), pin: true, hand: 'grip', bend: XE.X1A.bend ?? -1, ha: -0.4 },
        armR: { w: [64, -470], hand: 'cup', bend: 1, front: true, ha: 0.7, noIdle: true },
        head: { ex: { yaw: 0.5, pitch: -0.32 + 0.1 * br.uP, lookX: 0.7, lookY: -0.5 + 0.6 * br.uP, browIn: 0.7, browUp: 0.6, squint: 0.2, press: 0.5 + 0.3 * hit, jaw: 0.04, fixGaze: true } },
        _g: g, _br: br };
};
XE.cam1a = { xf: x => { x.translate(540, 1050); x.scale(1.45, 1.45); x.translate(-600, -800); } };
XE.x1aBG = function () {
    const D = XE.DOOR, Lw = XE.LD.Lw;
    return W4.cache('XE_x1aBG', W, H, x => { XE.cam1a.xf(x);
        // the night sky: deep blue, the moon low over the lane
        W4.sky(x, 0, 0, W, 900, [[0, '#070a1c'], [0.55, '#141c3c'], [1, '#2a3258']], { wash: 0.2 });
        x.drawImage(W4.streaks('XE_sk', W, 300, 31, '#8090c0', 0.25), 0, 360);
        glow(x, 330, 330, 200, '#b8c8ff', 0.3, 'screen'); x.fillStyle = '#e8eeff'; x.beginPath(); x.arc(330, 330, 24, 0, TAU); x.fill();
        x.fillStyle = 'rgba(160,176,220,0.35)'; x.beginPath(); x.arc(322, 324, 7, 0, TAU); x.arc(338, 338, 5, 0, TAU); x.fill();
        // the lane receding to the left: house fronts, every door marked
        W4.ground(x, -20, 1180, W + 40, H, '#4a4a5a', '#1a1a26', 91, { pebbles: 120, prints: 20 });
        const lane = [[-40, 1200, 220, 560, 0.42], [170, 1280, 250, 700, 0.56], [350, 1380, 260, 860, 0.72]];
        for (const [hx, hy, hw, hh, k] of lane) {
            const dx = hx + hw * 0.42, dw = 54 * k / 0.5, dh = 130 * k / 0.5;
            W4.house(x, hx, hy, hw, hh, 300 + hx, Lw, { side: 30 * k, door: true, dx, dw, dh, win: 1, parapet: 14 });
            x.fillStyle = 'rgba(96,14,14,0.85)'; x.fillRect(dx - 3, hy - dh - 10 * k, dw + 6, 9 * k); x.fillRect(dx - 3, hy - dh, 7 * k, dh * 0.5); x.fillRect(dx + dw - 4 * k, hy - dh, 7 * k, dh * 0.5);
        }
        x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(40,50,110,0.5)'; x.fillRect(0, 0, 560, H); x.restore();
        W4.palm(x, 90, 1200, 0.7, 301, 0, { L: Lw, noDates: true, frond: '#2a3430', trunk: '#2a2428' });
        // the house front: moonlit plaster over mud brick; the doorway is cut through it
        const look = W4.look(Lw, { tex: 'plaster', texA: 0.55, texS: 0.8, core: 0.4, coreBlur: 30, occ: 0.3, hi: 0.2 });
        const wall = new Path2D(); wall.moveTo(540, 1740); wall.lineTo(542, 230); wall.lineTo(W + 10, 222); wall.lineTo(W + 10, 1740); wall.closePath();
        P4.paint(x, [520, 200, W + 20, 1760], [wall], '#9a9aa6', look, a => {
            a.fillStyle = '#5a4e52'; a.fillRect(540, 1600, W, 140);
            a.fillStyle = 'rgba(70,46,36,0.3)'; for (let i = 0; i < 10; i++) a.fillRect(560 + (i * 97 % 480), 900 + (i * 151 % 600), 30 + i % 3 * 14, 10);
        });
        // the parapet and roof edge against the sky; palm-log beam ends
        x.fillStyle = '#2a2a38'; x.fillRect(536, 204, W, 30); for (let i = 0; i < 6; i++) { x.fillStyle = '#3a3030'; x.beginPath(); x.arc(580 + i * 92, 262, 10, 0, TAU); x.fill(); }
        // the doorway: the warm room beyond (back wall, a lamp niche, a mat, a jar), the threshold
        x.save(); x.beginPath(); x.rect(D.l1, D.lb, D.r0 - D.l1, D.sill - D.lb); x.clip();
        x.fillStyle = lg(x, 0, D.lb, 0, D.sill, [[0, '#5a3220'], [0.5, '#8a5430'], [1, '#4a2a1a']]); x.fillRect(D.l1, D.lb, D.r0 - D.l1, D.sill - D.lb);
        x.fillStyle = 'rgba(30,14,10,0.6)'; x.fillRect(D.l1 + 180, 760, 70, 100);
        x.fillStyle = '#6a3a22'; x.fillRect(D.l1, 1520, D.r0 - D.l1, 200); x.fillStyle = '#a07040'; x.fillRect(D.l1 + 20, 1560, 220, 26);
        W4.jar(x, D.l1 + 60, 1540, 1.2, Lw, { c: '#8a5434' });
        x.fillStyle = lg(x, D.l1, 0, D.l1 + 60, 0, [[0, 'rgba(20,10,8,0.7)'], [1, 'rgba(20,10,8,0)']]); x.fillRect(D.l1, D.lb, 60, D.sill - D.lb);
        x.restore();
        // jambs and lintel: palm logs, rough-hewn
        P4.paint(x, [D.l0 - 20, D.top - 20, D.r1 + 20, D.sill + 10], [P4.poly([[D.l0, D.sill], [D.l0 + 2, D.lb], [D.l1, D.lb], [D.l1 - 2, D.sill]]), P4.poly([[D.r0 + 2, D.sill], [D.r0, D.lb], [D.r1, D.lb], [D.r1 + 2, D.sill]]),
            P4.limb([[D.l0 - 16, (D.top + D.lb) / 2 + 2], [D.r1 + 16, (D.top + D.lb) / 2 - 2]], () => (D.lb - D.top) / 2, { n: 8 })], '#7a5634',
            W4.look(Lw, { tex: 'wood', texA: 0.55, core: 0.6, coreBlur: 10, hi: 0.35, inkW: 1.6 }), a => {
                a.strokeStyle = 'rgba(50,30,16,0.5)'; a.lineWidth = 2; for (let i = 0; i < 9; i++) { const yy = D.top + 8 + i * 5.5; a.beginPath(); a.moveTo(D.l0 - 10, yy); a.bezierCurveTo(700, yy + 3, 850, yy - 3, D.r1 + 10, yy + 1); a.stroke(); }
                for (const xx of [D.l0 + 14, D.l0 + 34, D.r0 + 14, D.r0 + 34]) { a.beginPath(); a.moveTo(xx, D.lb); a.lineTo(xx + 3, D.sill); a.stroke(); }
            });
        x.fillStyle = '#6a6070'; x.fillRect(D.l0 - 20, D.sill - 6, D.r1 - D.l0 + 40, 30);
        // the left post was struck first (earlier, off screen)? no: the marks come live; only the neighbours' are painted
    });
};
// the family inside, soft in the warm room (painted once, defocused)
XE.x1aFam = function () {
    return W4.cache('XE_x1aFam', W, H, x => {
        const c = pooled('XEfamS', W, H), cx = c.getContext('2d'); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, W, H); XE.cam1a.xf(cx);
        const LT = QT.lit(0.2, '#ffb070', '#3a1a14', '#ffd8a0', { rimK: 0.6, rimA: 0.4 });
        QT.human(cx, 860, 1650, 0.86, C5.adah, { fd: -1, yaw: -0.3, lean: 0.06, armL: { w: [-120, -470], hand: 'relax', bend: 1, front: true }, armR: { w: [-30, -560], hand: 'cup', bend: 1, front: true },
            legL: { f: [-40, 0] }, legR: { f: [40, 0] }, head: { ex: { yaw: -0.35, pitch: 0.05, browIn: 0.8, browUp: 0.7, lookX: -0.6 } } }, LT, 58);
        QT.human(cx, 760, 1660, 0.6, C5.noa, { fd: -1, yaw: -0.2, armL: { w: [40, -380], hand: 'cup', bend: 1, front: true }, armR: { w: [60, -400], hand: 'relax', bend: -1 },
            legL: { f: [-26, 0] }, legR: { f: [30, 0] }, head: { ex: { yaw: -0.3, pitch: 0.1, browIn: 0.8, browUp: 0.8, lookX: -0.7 } } }, LT, 58);
        x.filter = 'blur(5px)'; x.drawImage(c, 0, 0); x.filter = 'none';
        // backlit by the room's lamp: warm, dark, a glowing edge
        x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(70,30,14,0.62)'; x.fillRect(0, 0, W, H);
    });
};
XE.shotX1a = function (ctx, T, lt) {
    const D = XE.DOOR, z = 1 + 0.035 * smooth(clamp(lt / 0.9)), S = XE.X1A, cam = XE.cam1a;
    ctx.save(); ctx.translate(560, 760); ctx.scale(z, z); ctx.translate(-560, -760); const pre = ctx.getTransform();
    ctx.drawImage(XE.x1aBG(), 0, 0);
    // the family inside, clipped to the doorway; the room's lamp (off screen, right) breathes
    const fl = 0.9 + 0.1 * noise1(T * 8 + 2);
    ctx.save(); cam.xf(ctx); ctx.beginPath(); ctx.rect(D.l1, D.lb, D.r0 - D.l1, D.sill - D.lb); ctx.clip();
    ctx.save(); ctx.setTransform(pre); ctx.drawImage(XE.x1aFam(), 0, 0); ctx.restore();
    P4.light(ctx, 900, 980, 520, '#ffa050', 0.55 * fl, 'screen', 1.2);
    // the lamp in its niche on the back wall
    ctx.fillStyle = 'rgba(24,10,6,0.75)'; ctx.fillRect(838, 812, 64, 70); QT.lampFlame(ctx, [872, 872], T, 13, 0.9, 0.3 * Math.sin(T * 3), 1.1); P4.light(ctx, 872, 850, 220, '#ffc070', 0.35 * fl, 'screen');
    ctx.restore();
    // the stain, struck live
    const Tq = XE.q30(T), br = XE.brush(Tq);
    ctx.save(); cam.xf(ctx);
    XE.stain(ctx, XE.BR.lintel, br.uL, 26, 11);
    XE.stain(ctx, XE.BR.post, br.uP, 24, 12);
    ctx.restore();
    // Eli (on twos), the hyssop in his near hand
    const m = XE.onTwos('eliA', Math.round(Tq * 30), 1, x => {
        cam.xf(x);
        const lv = LIVE.pose(XE.eliA, Tq, { seed: 7.1, P: C5.eli, still: 0.2 });
        const b = XE.brush(Tq).p, bf = [(b[0] - S.x) / S.s, (b[1] - S.y) / S.s];
        // the hyssop in the far hand, laid behind his head
        const props = (c, K, arms, st) => { if (st !== 'back') return; const g = C5.grip(arms.L, K.D.hand), ang = Math.atan2(bf[1] - g[1], bf[0] - g[0]);
            XE.hyssop(c, g, ang, Math.min(84, Math.hypot(bf[0] - g[0], bf[1] - g[1]) + 3), true, 5); };
        const R = HU.draw(x, S.x, S.y, S.s, C5.eli, lv.pose, XE.LD.Lt, Tq, { L: XE.LD.L, wind: lv.cloth + 0.3, props });
        const An = R.arms.R, gn = C5.grip(An, R.K.D.hand); XE.basin(x, S.x + S.s * gn[0] + 6, S.y + S.s * gn[1] - 10, 0.9, XE.LD.Lw);
        return R;
    });
    XE.lay(ctx, m, pre);
    // the doorway's warmth on him, the moon's chill behind
    ctx.save(); cam.xf(ctx); P4.light(ctx, 820, 900, 560, '#ff9a50', 0.26 * fl, 'screen', 1.1);
    // wind: dust along the lane
    { const r = rngFrom(41); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 40; i++) { const sp = 140 + r() * 160, y0 = 1250 + r() * 400, ph = r() * 9;
        const xx = ((r() * 1300 + (T - 53.7) * sp + ph * 60) % 1300) - 100, yy = y0 - 30 * Math.sin(T * 2 + ph); ctx.fillStyle = `rgba(190,190,220,${0.12 + 0.2 * r()})`; ctx.fillRect(xx, yy, 6 + r() * 14, 1.6); } }
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, 'rgba(70,90,180,0.45)'], [0.55, 'rgba(255,170,90,0)'], [1, 'rgba(255,170,90,0.4)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.restore();
};

// ================================================================ X1b: the door shuts (54.627-55.522)
// frontal, from the lane: all three marks on the frame; Eli just inside looks out at the night, then pulls the door to;
// it swings shut and slams on the clap 55.075; then the marked door alone in the moonlight, a sliver of warm light
// under it, the wind's dust over the step
XE.D2 = { l0: 352, l1: 404, r0: 676, r1: 728, top: 548, lb: 610, sill: 1630, hinge: 404 };
XE.SLAM = 55.075;
XE.doorAng = function (T) {    // open angle (radians, 0 = shut); swings in from 54.84, accelerating; a small rebound
    if (T < 54.84) return 1.32 + 0.03 * Math.sin(T * 5);
    if (T < XE.SLAM) { const u = (T - 54.84) / (XE.SLAM - 54.84); return 1.32 * (1 - u * u * (1.6 - 0.6 * u)); }
    const v = T - XE.SLAM; return 0.07 * Math.exp(-v / 0.06) * Math.abs(Math.sin(v * 40)) ;
};
XE.cam1b = { xf: x => { x.translate(540, 1060); x.scale(1.34, 1.34); x.translate(-540, -1050); } };
XE.x1bBG = function () {
    const D = XE.D2, Lw = QT.GM.Lw;
    return W4.cache('XE_x1bBG', W, H, x => { XE.cam1b.xf(x);
        W4.sky(x, 0, 0, W, 420, [[0, '#060918'], [1, '#18203e']], { wash: 0.2 });
        glow(x, 900, 250, 200, '#b8c8ff', 0.25, 'screen');
        const look = W4.look(Lw, { tex: 'plaster', texA: 0.55, texS: 0.8, core: 0.4, coreBlur: 30, occ: 0.3, hi: 0.2 });
        P4.paint(x, [-20, 330, W + 20, 1700], [P4.poly([[-10, 1690], [-10, 372], [W + 10, 366], [W + 10, 1690]])], '#62647c', look, a => {
            a.fillStyle = '#4e4652'; a.fillRect(-10, 1540, W + 20, 150);
            a.fillStyle = 'rgba(70,46,36,0.28)'; for (let i = 0; i < 12; i++) a.fillRect(20 + (i * 211 % 1000), 700 + (i * 157 % 760), 34 + i % 3 * 14, 11);
            a.fillStyle = 'rgba(30,30,60,0.2)'; for (let i = 0; i < 6; i++) { const sx = 60 + i * 180; a.fillRect(sx, 380, 14, 120 + (i % 3) * 40); }
        });
        x.fillStyle = '#262634'; x.fillRect(-10, 340, W + 20, 34); for (let i = 0; i < 8; i++) { x.fillStyle = '#3a3036'; x.beginPath(); x.arc(40 + i * 140, 400, 11, 0, TAU); x.fill(); }
        W4.roofItem(x, 150, 340, 'jar', Lw, 3); W4.roofItem(x, 930, 340, 'malqaf', Lw, 5);
        // a shuttered window right of the door, a bench and jars at the wall, a broom of palm ribs
        x.fillStyle = '#1a1420'; x.fillRect(820, 760, 150, 130); x.fillStyle = '#5a4434'; for (let i = 0; i < 5; i++) x.fillRect(826 + i * 29, 760, 14, 130);
        P4.paint(x, [780, 1440, 1060, 1560], [P4.poly([[790, 1470], [1050, 1470], [1050, 1500], [790, 1500]]), P4.poly([[800, 1500], [820, 1500], [820, 1550], [800, 1550]]), P4.poly([[1020, 1500], [1040, 1500], [1040, 1550], [1020, 1550]])], '#6a4e36', W4.look(Lw, { tex: 'wood', core: 0.5, hi: 0.3 }));
        W4.jar(x, 860, 1468, 1.2, Lw, { c: '#8a5434' }); W4.jar(x, 960, 1470, 0.9, Lw, { c: '#7a4a30' });
        x.save(); x.strokeStyle = '#7a6a44'; x.lineWidth = 3; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(170 + i * 2, 1120); x.lineTo(130 + i * 7, 1560); x.stroke(); } x.restore();
        // the street in the moonlight
        W4.ground(x, -20, 1640, W + 40, H, '#4a4a5a', '#16161e', 97, { pebbles: 160, prints: 26 });
        // the frame: palm-log jambs and lintel, then the three marks
        P4.paint(x, [D.l0 - 30, D.top - 20, D.r1 + 30, D.sill + 10], [P4.poly([[D.l0, D.sill], [D.l0 + 2, D.lb], [D.l1, D.lb], [D.l1 - 2, D.sill]]), P4.poly([[D.r0 + 2, D.sill], [D.r0, D.lb], [D.r1, D.lb], [D.r1 + 2, D.sill]]),
            P4.limb([[D.l0 - 22, (D.top + D.lb) / 2 + 2], [D.r1 + 22, (D.top + D.lb) / 2 - 2]], () => (D.lb - D.top) / 2, { n: 8 })], '#7a5634',
            W4.look(Lw, { tex: 'wood', texA: 0.55, core: 0.6, coreBlur: 10, hi: 0.35, inkW: 1.6 }), a => {
                a.strokeStyle = 'rgba(50,30,16,0.5)'; a.lineWidth = 2; for (let i = 0; i < 9; i++) { const yy = D.top + 8 + i * 5.5; a.beginPath(); a.moveTo(D.l0 - 16, yy); a.bezierCurveTo(500, yy + 3, 600, yy - 3, D.r1 + 16, yy + 1); a.stroke(); }
            });
        x.fillStyle = '#5e5664'; x.fillRect(D.l0 - 26, D.sill - 4, D.r1 - D.l0 + 52, 26);
        XE.stain(x, [[412, 582], [450, 581], [490, 580], [530, 579], [570, 580], [610, 580], [650, 581]], 1, 26, 21, false);
        XE.stain(x, [[378, 640], [378, 700], [378, 760], [379, 820], [379, 880], [380, 940]], 1, 24, 22, false);
        XE.stain(x, [[702, 636], [702, 690], [702, 750], [703, 800], [703, 860], [704, 920]], 1, 24, 23, false);
        // the basin left on the step
        XE.basin(x, 300, 1690, 1.0, Lw);
    });
};
// the room beyond the door: lamp-lit, Adah with Ezra, Noa at her side (painted once, a little soft)
XE.x1bRoom = function () {
    const D = XE.D2;
    return W4.cache('XE_x1bRoom', W, H, x => { XE.cam1b.xf(x);
        x.fillStyle = lg(x, 0, D.lb, 0, D.sill, [[0, '#4a2818'], [0.55, '#8a5430'], [1, '#3a2014']]); x.fillRect(D.l1, D.lb, D.r0 - D.l1, D.sill - D.lb);
        x.fillStyle = '#5a3420'; x.fillRect(D.l1, 1430, D.r0 - D.l1, 200); x.fillStyle = '#9a6a3a'; x.fillRect(D.l1 + 40, 1470, 200, 22);
        const c = pooled('XEfamB', W, H), cx = c.getContext('2d'); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, W, H); XE.cam1b.xf(cx);
        const LT = QT.lit(-0.3, '#ffb070', '#3a1a14', '#ffd8a0', { rimK: 0.7, rimA: 0.5 });
        QT.human(cx, 618, 1560, 0.78, C5.adah, { fd: -1, yaw: -0.15, lean: 0.04, armL: { w: [-70, -520], hand: 'cup', bend: 1, front: true }, armR: { w: [-10, -600], hand: 'cup', bend: 1, front: true },
            legL: { f: [-36, 0] }, legR: { f: [36, 0] }, head: { ex: { yaw: -0.2, pitch: 0.06, browIn: 0.9, browUp: 0.8, lookX: -0.4, press: 0.3 } } }, LT, 58);
        QT.human(cx, 560, 1572, 0.52, C5.ezra, { fd: -1, yaw: -0.1, armL: { w: [-30, -420], hand: 'relax', bend: 1, front: true }, armR: { w: [40, -420], hand: 'relax', bend: -1 },
            legL: { f: [-22, 0] }, legR: { f: [24, 0] }, head: { ex: { yaw: -0.2, pitch: 0.12, browIn: 0.6, browUp: 0.8, lookX: -0.5 } } }, LT, 58);
        QT.human(cx, 650, 1584, 0.5, C5.noa, { fd: -1, yaw: -0.3, armL: { w: [-20, -380], hand: 'cup', bend: 1, front: true }, armR: { w: [30, -400], hand: 'relax', bend: -1 },
            legL: { f: [-22, 0] }, legR: { f: [24, 0] }, head: { ex: { yaw: -0.35, pitch: 0.1, browIn: 0.9, browUp: 0.9, lookX: -0.7 } } }, LT, 58);
        x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.filter = 'blur(2px)'; x.drawImage(c, 0, 0); x.filter = 'none';
        x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(90,40,16,0.3)'; x.fillRect(0, 0, W, H); x.restore();
        x.fillStyle = lg(x, D.l1, 0, D.l1 + 70, 0, [[0, 'rgba(20,10,8,0.7)'], [1, 'rgba(20,10,8,0)']]); x.fillRect(D.l1, D.lb, 70, D.sill - D.lb);
    });
};
// the door's outer face: acacia planks, two battens, a wooden bolt (painted once, flat; laid in perspective)
XE.doorTex = function () {
    const D = XE.D2, w = D.r0 - D.l1 + 6, h = D.sill - D.lb;
    return W4.cache('XE_doorTex', w, h, x => {
        P4.paint(x, [0, 0, w, h], [P4.poly([[0, 0], [w, 0], [w, h], [0, h]])], '#7a5a3c', W4.look(QT.GM.Lw, { tex: 'wood', texA: 0.6, core: 0.3, hi: 0.2, inkW: 1.4 }), a => {
            a.strokeStyle = 'rgba(30,18,10,0.7)'; a.lineWidth = 2.5; for (let i = 1; i < 6; i++) { a.beginPath(); a.moveTo(i * w / 6, 0); a.lineTo(i * w / 6 + 2, h); a.stroke(); }
            for (const yy of [h * 0.18, h * 0.78]) { a.fillStyle = '#6a4a30'; a.fillRect(0, yy, w, 34); a.fillStyle = 'rgba(30,18,10,0.6)'; a.fillRect(0, yy + 30, w, 4); a.fillStyle = 'rgba(255,230,190,0.18)'; a.fillRect(0, yy, w, 3);
                for (let i = 0; i < 6; i++) { a.fillStyle = '#2a1a10'; a.beginPath(); a.arc(i * w / 6 + w / 12, yy + 17, 3.2, 0, TAU); a.fill(); } }
            a.fillStyle = '#5a3e26'; a.fillRect(w - 70, h * 0.48, 60, 22); a.fillStyle = '#3a2818'; a.fillRect(w - 24, h * 0.46, 12, 32);
        });
    });
};
XE.eliB = function (T) {
    const S = XE.X1B, F = q => [(q[0] - S.x) / S.s, (q[1] - S.y) / S.s], th = XE.doorAng(T), D = XE.D2, edge = D.hinge + (D.r0 - D.l1) * Math.cos(th);
    const pull = smooth(clamp((T - 54.75) / 0.15)), look = 1 - smooth(clamp((T - 54.8) / 0.2));
    // his near hand on the door's edge (the fingertips round it); he turns from the night to the room as it shuts
    return { fd: -1, yaw: lerp(0.15, -0.35, pull), lean: 0.02 + 0.06 * pull, bend: 0.06, shrug: 0.2 * pull, breath: 0.5,
        legL: { f: [-50, 0] }, legR: { f: [44, 0] },
        armR: { w: () => F([edge + 10, 1120]), pin: true, hand: 'grip', bend: 1, front: true, ha: 1.2 },
        armL: { w: [-30, -470], hand: 'relax', bend: 1, front: true, ha: 0.1 },
        head: { ex: { yaw: lerp(0.3, -0.25, pull), pitch: -0.1 + 0.15 * pull, lookX: lerp(0.6, -0.2, pull), lookY: -0.3 + 0.3 * pull, browIn: 0.6 + 0.3 * look, browUp: 0.7, squint: 0.15, press: 0.4 } } };
};
XE.X1B = { x: 560, y: 1600, s: 0.92 };
XE.shotX1b = function (ctx, T, lt) {
    const D = XE.D2, Tq = XE.q30(T), th = XE.doorAng(Tq), slam = T >= XE.SLAM ? Math.exp(-(T - XE.SLAM) / 0.08) : 0;
    const z = 1 + 0.03 * smooth(clamp(lt / 0.9)), jy = 3 * slam * Math.sin((T - XE.SLAM) * 90);
    ctx.save(); ctx.translate(540, 1000 + jy); ctx.scale(z, z); ctx.translate(-540, -1000); const pre = ctx.getTransform();
    ctx.drawImage(XE.x1bBG(), 0, 0);
    const cam = XE.cam1b; ctx.save(); cam.xf(ctx); const preC = ctx.getTransform(); ctx.restore();
    const fl = 0.9 + 0.1 * noise1(T * 8 + 5), open = th > 0.02;
    // the room and the people in it, while the door is open
    if (th > 0.004) {
        ctx.save(); ctx.setTransform(preC); ctx.beginPath(); ctx.rect(D.l1, D.lb, D.r0 - D.l1, D.sill - D.lb); ctx.clip();
        ctx.save(); ctx.setTransform(pre); ctx.drawImage(XE.x1bRoom(), 0, 0); ctx.restore();
        P4.light(ctx, 600, 1000, 420, '#ffa050', 0.45 * fl, 'screen', 1.2);
        const m = XE.onTwos('eliB', Math.round(Tq * 30), 1, x => { cam.xf(x);
            const lv = LIVE.pose(XE.eliB, Tq, { seed: 7.7, P: C5.eli, still: 0.2 });
            return HU.draw(x, XE.X1B.x, XE.X1B.y, XE.X1B.s, C5.eli, lv.pose, QT.lit(-0.6, '#c8d4ff', '#2a1810', '#ffb070', { rimK: 0.9, rimA: 0.7 }).Lt, Tq, { L: [0.55, 0.83], wind: lv.cloth });
        });
        XE.lay(ctx, m, pre);
        // the room's light spills out over the frame and the step while the door is open
        ctx.save(); ctx.setTransform(preC); P4.light(ctx, 560, 1300, 520, '#ff9a50', 0.32 * Math.min(1, th * 2) * fl, 'screen', 1.4); ctx.restore();
        // the door: hinged at the left post, swinging in; seen nearly edge-on while open; darker as it turns from the moon
        const w = D.r0 - D.l1, cw = Math.cos(th), sh = 0.07 * Math.sin(th) * (D.sill - D.lb), tex = XE.doorTex();
        ctx.save(); ctx.setTransform(preC); ctx.transform(cw, -sh / w * 0.0, 0, 1, D.hinge, D.lb);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w + 6, sh); ctx.lineTo(w + 6, D.sill - D.lb - sh * 0.4); ctx.lineTo(0, D.sill - D.lb); ctx.closePath(); ctx.clip();
        ctx.drawImage(tex, 0, 0); ctx.fillStyle = `rgba(10,8,20,${0.55 * Math.sin(th)})`; ctx.fillRect(0, 0, w + 6, D.sill - D.lb);
        ctx.restore();
        // its free edge: the plank's thickness catching the lamplight
        const ex = D.hinge + (w + 6) * cw; ctx.fillStyle = `rgba(150,96,50,${0.9 * Math.min(1, th * 4)})`; ctx.fillRect(ex - 2, D.lb + sh, 10 * Math.sin(th) + 2, D.sill - D.lb - sh * 1.4);
        ctx.restore();
    } else {
        ctx.save(); ctx.setTransform(preC); ctx.translate(D.hinge, D.lb); ctx.drawImage(XE.doorTex(), 0, 0); ctx.restore();
    }
    // shut: the lamplight in the gap under it and between the planks; the wind's dust over the step
    ctx.save(); ctx.setTransform(preC);
    if (!open) { const k = smooth(clamp((T - XE.SLAM) / 0.12));
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,170,80,${0.85 * k * fl})`; ctx.fillRect(D.l1 + 4, D.sill - 6, D.r0 - D.l1 - 8, 5);
        glow(ctx, (D.l1 + D.r0) / 2, D.sill, 160, '#ff9a40', 0.3 * k * fl);
        for (let i = 1; i < 6; i++) { const xx = D.l1 + i * (D.r0 - D.l1 + 6) / 6 + 1; ctx.fillStyle = `rgba(255,160,70,${(0.25 + 0.2 * (i % 2)) * k * fl})`; ctx.fillRect(xx, D.lb + 40 + i * 30, 2, 260 + i * 40); }
        ctx.restore(); }
    // the slam: dust shaken from the lintel and puffed from the threshold
    if (T >= XE.SLAM) { const v = T - XE.SLAM, r = rngFrom(61); ctx.save();
        for (let i = 0; i < 46; i++) { const top = i < 26, x0 = top ? lerp(D.l0, D.r1, r()) : lerp(D.l1, D.r0, r()), y0 = top ? D.lb + 4 : D.sill - 4;
            const vx = (r() - 0.5) * (top ? 40 : 220), vy = top ? 30 + r() * 60 : -40 - r() * 60, g = top ? 900 : 120, a = Math.max(0, 1 - v / (0.35 + r() * 0.3));
            const px = x0 + vx * v + 60 * v * v, py = y0 + vy * v + 0.5 * g * v * v; ctx.fillStyle = `rgba(200,196,210,${0.5 * a})`; ctx.beginPath(); ctx.arc(px, py, top ? 1.6 + r() * 1.6 : 3 + r() * 6 + v * 20, 0, TAU); ctx.fill(); }
        ctx.restore(); }
    { const r = rngFrom(43); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 36; i++) { const sp = 160 + r() * 200, y0 = 1560 + r() * 300, ph = r() * 9;
        const xx = ((r() * 1300 + (T - 54.6) * sp + ph * 60) % 1300) - 100; ctx.fillStyle = `rgba(190,190,220,${0.12 + 0.22 * r()})`; ctx.fillRect(xx, y0 - 20 * Math.sin(T * 2 + ph), 8 + r() * 16, 1.8); } ctx.restore(); }
    ctx.restore();
    // moonlight from the upper left, the room's warmth at the door
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lg(ctx, 0, 0, W, H, [[0, 'rgba(90,110,200,0.45)'], [1, 'rgba(20,24,60,0.3)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.restore();
};

// ================================================================ X2: the lamps go out (55.522-57.313)
// an Egyptian street at midnight, house fronts in three rows; a cold wind; on the eighths the lamps die window by
// window, far to near, and a shadow passes down the street with them (no figure: only the dark). The last lamp is a
// mother's, on her sill in the near window: on 57.090 it bends and dies, and she turns to the room where her son sleeps
XE.LM = QT.lit(0.5, '#ffb46a', '#141a34', '#9eb2ff', { rimK: 0.9, rimA: 0.6 });   // her lamp (below right), the moon behind
// windows: [x, y, w, h, out time (null: dark all along)] (room space of the X2 set)
XE.WIN = [
    [268, 690, 22, 28, 55.746], [338, 712, 20, 26, null], [404, 676, 22, 28, 55.746], [470, 700, 20, 26, 55.970], [530, 668, 22, 28, 55.970],
    [282, 862, 36, 44, 56.194], [372, 880, 34, 42, null], [452, 846, 38, 46, 56.418], [508, 900, 30, 38, 56.194],
    [244, 1070, 58, 70, 56.642], [250, 1250, 64, 78, 56.866] ];
XE.MW = { x0: 640, y0: 610, x1: 980, y1: 930, lamp: [912, 918], out: 57.090 };   // the mother's window
XE.WALL = { x0: 560, top: 400, base: 1790 };
XE.cam2 = { xf: x => { x.translate(540, 980); x.scale(1.4, 1.4); x.translate(-620, -800); } };
XE.lampK = function (T, out) {      // 1 lit .. 0 dark: two quick gutters, then it dies
    if (out == null) return 0;
    const u = T - out; if (u < -0.12) return 1;
    if (u < 0) return 1 - 0.45 * Math.max(0, Math.sin((u + 0.12) / 0.12 * Math.PI * 2));
    return Math.max(0, 1 - u / 0.09) * (0.6 + 0.4 * Math.cos(u * 70));
};
XE.x2BG = function () {
    const Lw = QT.GM.Lw;
    return W4.cache('XE_x2BG', W, H, x => { XE.cam2.xf(x);
        W4.sky(x, 150, 60, 500, 700, [[0, '#04060f'], [0.5, '#0e1430'], [1, '#26305a']], { wash: 0.2 });
        x.fillStyle = '#04060f'; x.fillRect(150, -200, 500, 260);
        { const r = rngFrom(5); for (let i = 0; i < 50; i++) { x.fillStyle = `rgba(220,228,255,${0.3 + 0.5 * r()})`; x.fillRect(150 + r() * 420, 60 + r() * 420, 1.4, 1.4); } }
        glow(x, 430, 470, 200, '#b8c8ff', 0.32, 'screen'); x.fillStyle = '#eef2ff'; x.beginPath(); x.arc(430, 470, 20, 0, TAU); x.fill();
        x.fillStyle = 'rgba(160,176,220,0.35)'; x.beginPath(); x.arc(425, 465, 5, 0, TAU); x.arc(438, 477, 4, 0, TAU); x.fill();
        x.drawImage(W4.streaks('XE_x2s', 560, 160, 37, '#8a9ad0', 0.3), 120, 380);
        W4.palm(x, 300, 640, 0.42, 401, 0, { L: Lw, noDates: true, frond: '#1e2a2c', trunk: '#1e1c22' });
        W4.palm(x, 500, 650, 0.48, 405, 0, { L: Lw, noDates: true, frond: '#1e2a2c', trunk: '#1e1c22' });
        W4.ground(x, 100, 720, 600, 1700, '#3a3a4c', '#14141e', 103, { pebbles: 160, prints: 30 });
        // the far row, the middle row: a wall of house fronts stepping up the street
        const far = [[180, 748, 120, 150], [290, 744, 110, 120], [380, 756, 120, 170], [490, 740, 100, 130], [540, 752, 80, 160]];
        far.forEach(([hx, hy, hw, hh], i) => W4.house(x, hx, hy, hw, hh, 500 + i, Lw, { side: 0, door: i % 2 === 0, dw: 22, dh: 46, win: 0, parapet: 8, bare: 0, beams: false, roof: i === 1 ? [['jar', 0.3]] : null }));
        x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(40,50,110,0.55)'; x.fillRect(150, 560, 420, 200); x.restore();
        const mid = [[160, 960, 180, 250], [330, 972, 150, 210], [470, 950, 110, 260]];
        mid.forEach(([hx, hy, hw, hh], i) => W4.house(x, hx, hy, hw, hh, 520 + i, Lw, { side: i === 1 ? 16 : 0, door: true, dw: 34, dh: 70, win: 0, parapet: 12, bare: 0, awning: i === 0 ? { c: '#5a4a6a', h: 110, d: 18, w: 90, x: hx + 70 } : null }));
        x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(40,50,110,0.35)'; x.fillRect(150, 600, 420, 380); x.restore();
        // the near-left corner of a house: two windows low on it
        W4.house(x, 120, 1480, 230, 820, 541, Lw, { side: 0, door: false, win: 0, parapet: 18, bare: 0 });
        // the mother's house: the near right, its big window cut through it
        const look = W4.look(Lw, { tex: 'plaster', texA: 0.55, texS: 0.9, core: 0.4, coreBlur: 30, occ: 0.3, hi: 0.2 }), M = XE.MW, Wa = XE.WALL;
        const wall = new Path2D(); wall.moveTo(Wa.x0, Wa.base); wall.lineTo(Wa.x0 + 2, Wa.top); wall.lineTo(1100, Wa.top - 10); wall.lineTo(1100, Wa.base); wall.closePath();
        wall.moveTo(M.x0, M.y0); wall.lineTo(M.x0, M.y1); wall.lineTo(M.x1, M.y1); wall.lineTo(M.x1, M.y0); wall.closePath();
        P4.paint(x, [Wa.x0 - 20, Wa.top - 40, 1110, Wa.base + 10], [wall], '#5e6078', look, a => {
            a.fillStyle = '#3e3844'; a.fillRect(Wa.x0, Wa.base - 160, 600, 160);
            a.fillStyle = 'rgba(70,46,36,0.3)'; for (let i = 0; i < 8; i++) a.fillRect(600 + (i * 97 % 400), 1000 + (i * 151 % 400), 30 + i % 3 * 14, 10);
            a.fillStyle = '#7a3a2e'; a.fillRect(Wa.x0, Wa.top + 40, 600, 9); a.fillStyle = '#2e4a6e'; a.fillRect(Wa.x0, Wa.top + 52, 600, 7);
        });
        x.fillStyle = '#1e1c26'; x.fillRect(Wa.x0 - 4, Wa.top - 30, 600, 32);
        x.fillStyle = '#100c12'; x.fillRect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0);
        P4.paint(x, [M.x0 - 30, M.y1 - 10, M.x1 + 30, M.y1 + 40], [P4.poly([[M.x0 - 22, M.y1], [M.x1 + 22, M.y1], [M.x1 + 26, M.y1 + 26], [M.x0 - 26, M.y1 + 26]])], '#7a6e74', W4.look(Lw, { tex: 'plaster', core: 0.5, hi: 0.4 }));
        // night: everything a step darker; the street's near floor sinks into shadow
        x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(120,130,190,0.75)'; x.fillRect(0, 0, W, H);
        x.fillStyle = lg(x, 0, 1300, 0, H, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(30,30,60,1)']]); x.fillRect(0, 1300, W, H - 1300); x.restore();
    });
};
XE.mumP = C5.citizen(1013, { female: true, child: false, elder: false, over: { hair: 'veil', veilCol: '#4a5470', kohl: 0.8, attire: 'sheath', linen: '#d8ccb4', collar: true, collarRows: 2, collarCols: [EG_TURQ, EG_CARN], bracelet: null } });
XE.MUM = { x: 782, y: 1520, s: 0.96 };
XE.mumPose = function (T) {
    const S = XE.MUM, F = q => [(q[0] - S.x) / S.s, (q[1] - S.y) / S.s], out = XE.MW.out, turn = smooth(clamp((T - out - 0.02) / 0.22)), gust = QT.hit([out - 0.06], T, 0.2, 0.02);
    const look = smooth(clamp((T - 55.6) / 0.5)) * (1 - turn);
    // she leans on the sill watching the street; the lamps die toward her; hers bends in the gust and goes out, and she
    // turns to the room, her hand going to her chest
    return { fd: -1, yaw: lerp(-0.2, 0.25, turn), lean: 0.12 - 0.06 * turn, bend: 0.08, shrug: 0.25 * gust + 0.2 * turn, breath: 0.4 + 0.4 * look,
        legL: { f: [-40, 0] }, legR: { f: [40, 0] },
        armR: { w: () => F([M0(), XE.MW.y1 - 8]), pin: true, hand: 'relax', bend: -1, front: true, ha: 1.4, noIdle: true },
        armL: { w: () => F(P4.v([700, XE.MW.y1 - 10], [770, 790], turn)), pin: turn < 0.01, hand: turn > 0.5 ? 'cup' : 'relax', bend: 1, front: true, ha: lerp(1.2, 0.3, turn), noIdle: true },
        head: { dx: -4 * turn, ex: { yaw: lerp(-0.45, 0.5, turn), pitch: 0.08 - 0.08 * turn, lookX: lerp(-0.8, 0.7, turn), lookY: 0.1, browIn: 0.6 + 0.3 * look, browUp: 0.5 + 0.4 * gust + 0.3 * turn, squint: 0.1, press: 0.3 * look, jaw: 0.08 * turn } } };
    function M0() { return 880; }
};
XE.shotX2 = function (ctx, T, lt) {
    const z = 1 + 0.07 * smooth(clamp(lt / 1.79)), dx = 18 * smooth(clamp(lt / 1.79));
    ctx.save(); ctx.translate(760 + dx, 900); ctx.scale(z, z); ctx.translate(-760, -900); const pre = ctx.getTransform();
    ctx.drawImage(XE.x2BG(), 0, 0);
    ctx.save(); XE.cam2.xf(ctx); const preC = ctx.getTransform();
    // the windows: lamp-lit until their lamp dies; a curl of smoke from each as it goes
    for (const [wx, wy, ww, wh, out] of XE.WIN) { const k = XE.lampK(T, out);
        ctx.fillStyle = '#0a0a14'; ctx.fillRect(wx, wy, ww, wh);
        if (k > 0.01) { ctx.fillStyle = lg(ctx, 0, wy, 0, wy + wh, [[0, `rgba(255,190,110,${k})`], [1, `rgba(190,90,30,${k})`]]); ctx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
            DK.hole(ctx, [wx + ww / 2, wy + wh / 2], ww * 2.6, 0.5 * k, [255, 170, 90]); P4.light(ctx, wx + ww / 2, wy + wh + ww, ww * 2.2, '#ff9a50', 0.18 * k, 'screen', 0.5); }
        if (out != null && T > out) { const u = T - out; ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(170,170,200,${0.3 * Math.exp(-u / 0.6)})`; ctx.lineWidth = 2 + ww * 0.05; ctx.beginPath();
            for (let i = 0; i <= 12; i++) { const v = i / 12; ctx.lineTo(wx + ww / 2 + Math.sin(v * 6 - T * 3) * 4 * (1 + v * 3) + v * 20 * (1 + u), wy - v * Math.min(90, 20 + u * 120) * (ww / 30)); } ctx.stroke(); ctx.restore(); } }
    // the passing dark: a cold band that runs down the street with the dying lamps
    { const c = lerp(700, 2100, clamp((T - 55.62) / 1.6)), a = 0.28 * Math.sin(Math.PI * clamp((T - 55.6) / 1.7));
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, c - 260, 0, c + 260, [[0, 'rgba(255,255,255,0)'], [0.5, `rgba(30,34,80,${a})`], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(0, c - 260, W, 520); ctx.restore(); }
    // the mother at her window (on twos), lit by her lamp until it dies
    const M = XE.MW, Tq = XE.q30(T), k = XE.lampK(T, M.out), kq = XE.lampK(Tq, M.out);
    ctx.save(); ctx.beginPath(); ctx.rect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, M.y0, 0, M.y1, [[0, '#120c10'], [1, `rgba(${Math.round(30 + 90 * k)},${Math.round(16 + 40 * k)},10,1)`]]); ctx.fillRect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0);
    const m = XE.onTwos('mum', Math.round(Tq * 30), 1, x => { XE.cam2.xf(x); const lv = LIVE.pose(XE.mumPose, Tq, { seed: 9.3, P: XE.mumP, still: 0.3 });
        return HU.draw(x, XE.MUM.x, XE.MUM.y, XE.MUM.s, XE.mumP, lv.pose, XE.LM.Lt, Tq, { L: XE.LM.L, wind: lv.cloth + 0.6, noLegs: true }); });
    XE.lay(ctx, m, pre);
    // her lamp's warmth on her, then the moon's cold once it is out
    P4.light(ctx, M.lamp[0], M.lamp[1] - 30, 300, '#ff9a50', 0.5 * k, 'screen', 1.2);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(70,80,140,${0.55 * (1 - k)})`; ctx.fillRect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0);
    ctx.restore();
    // the curtain at the window's edge, billowing in the wind
    { const g = 0.5 + 0.5 * Math.sin(T * 5.3) + QT.hit([M.out - 0.06, 56.866], T, 0.3, 0.02), cx0 = M.x0 + 4; ctx.save();
      const p = new Path2D(); p.moveTo(cx0, M.y0); p.lineTo(cx0 + 60, M.y0); p.bezierCurveTo(cx0 + 70 + 40 * g, M.y0 + 120, cx0 + 40 + 60 * g, M.y0 + 220, cx0 + 30 + 70 * g, M.y1 - 10); p.lineTo(cx0, M.y1 - 6); p.closePath();
      ctx.fillStyle = `rgba(${Math.round(110 + 80 * k)},${Math.round(100 + 40 * k)},${Math.round(120 - 20 * k)},0.92)`; ctx.fill(p); ctx.strokeStyle = 'rgba(30,20,30,0.7)'; ctx.lineWidth = 1.6; ctx.stroke(p);
      ctx.strokeStyle = 'rgba(40,30,50,0.35)'; ctx.lineWidth = 3; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(cx0 + i * 15, M.y0); ctx.quadraticCurveTo(cx0 + i * 15 + 30 * g, M.y0 + 160, cx0 + i * 12 + 50 * g, M.y1 - 12); ctx.stroke(); }
      ctx.restore(); }
    // the clay lamp on the sill; its flame leans in the gust and dies
    DK.clayLamp(ctx, M.lamp[0], M.lamp[1] + 4, 0.8, QT.GM.Lw, -1);
    if (k > 0.01) QT.lampFlame(ctx, [M.lamp[0] - 2, M.lamp[1] - 14], T, 17, k, -0.4 - 1.4 * QT.hit([M.out - 0.08], T, 0.25, 0.04), 1.0);
    if (T > M.out) { const u = T - M.out; ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(190,190,210,${0.4 * Math.exp(-u / 0.5)})`; ctx.lineWidth = 3; ctx.beginPath();
        for (let i = 0; i <= 16; i++) { const v = i / 16; ctx.lineTo(M.lamp[0] - 2 + Math.sin(v * 7 - T * 4) * (3 + v * 12) - v * 30, M.lamp[1] - 16 - v * Math.min(120, 20 + u * 260)); } ctx.stroke(); ctx.restore(); }
    ctx.restore();
    // wind: dust streaming down the street, gusting with the lamps
    { const r = rngFrom(47), gust = QT.hit([55.746, 55.97, 56.194, 56.418, 56.642, 56.866, 57.09], T, 0.25, 0.02); ctx.save(); ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 70; i++) { const sp = 260 + r() * 300, y0 = 900 + r() * 900, ph = r() * 9; const xx = ((r() * 1400 + (T - 55.5) * sp * (1 + 0.6 * gust) + ph * 50) % 1400) - 200; if (xx > 560 && y0 < 1250) continue;
          ctx.fillStyle = `rgba(190,196,230,${(0.08 + 0.18 * r()) * (0.7 + 0.6 * gust)})`; ctx.fillRect(xx, y0 - 30 * Math.sin(T * 2 + ph), 10 + r() * 24 * (1 + gust), 1.8); }
      ctx.restore(); }
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, 'rgba(60,80,170,0.5)'], [1, `rgba(255,170,90,${0.25 * k})`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
};

// ================================================================ the royal bedchamber (X3, X4)
// one continuous action in master time across the cut 58.657
XE.R = { sobs: [57.761, 59.552, 60.0, 60.672], closeE: 59.105, pre: 60.17, drop: 60.448, lampOut: 58.209, reach: 58.209, toBack: 60.25 };
XE.phLife = function (T) {
    const R = XE.R, sob = QT.hit(R.sobs, T, 0.22, 0.02), drop = easeOut(clamp((T - R.drop) / 0.34), 2.2);
    const pre = smooth(clamp((T - R.pre) / 0.26)) * (1 - drop), closeE = smooth(clamp((T - R.closeE) / 0.2));
    return { sob, drop, pre, closeE };
};
XE.PHX = 520;
XE.PHP = { hipY: -184, lean: 0.3, bend: 0.36, fsU: 0.66, fsF: 0.84 };          // Pharaoh kneels close to his son (V4: 548), so his arms bend over the bed instead of reaching
XE.phBase = L => ({ x: XE.PHX - 12 * L.drop, y: QT.PH.y, s: QT.PH.s });
// the joined hands (room space): his two hands around his son's hand on the boy's chest
XE.J = L => P4.add([668, 1052], [2 * L.drop, 3 * L.sob - 4 * L.drop]);
XE.JB = [668, 1052];   // the boy's hand (static: the prince does not move)
XE.ARM = { nearOff: [14, -16], farOff: [-14, 10], nearBend: 1, farBend: -1 };
XE.phPoseFn = function (T) {
    const L = XE.phLife(T), d = L.drop, pr = L.pre, sb = L.sob * (1 - 0.5 * L.drop);
    // he bends over his son; at the collapse his forehead goes down onto their joined hands
    const lean = XE.PHP.lean + 0.05 * sb - 0.07 * pr + 0.12 * d, pitch = 0.38 + 0.08 * sb - 0.3 * pr + 0.42 * d;
    const B = XE.phBase(L), F = p => [(p[0] - B.x) / B.s, (p[1] - B.y) / B.s], J = XE.J(L), A = XE.ARM;
    // shoulders: the sob lifts and rounds them a little (no hunch past the jaw); they drop as he gives way
    return { fd: 1, yaw: 0.34 - 0.04 * d, hipY: XE.PHP.hipY - 6 * pr + 16 * d, lean, bend: XE.PHP.bend + 0.16 * d, breath: 0.3 + 0.6 * sb + 0.5 * pr,
        shrug: 0.3 * sb + 0.22 * pr - 0.3 * d, twist: 0.04 * sb,
        legL: { f: [-150, 0], bend: -1, kneel: true }, legR: { f: [-110, 0], bend: -1, kneel: true },
        armL: { w: () => F(P4.add(J, A.farOff)), pin: true, hand: 'cup', bend: A.farBend, front: true, ha: 0.32, noIdle: true, fsU: XE.PHP.fsU, fsF: XE.PHP.fsF },
        armR: { w: () => F(P4.add(J, A.nearOff)), pin: true, hand: 'grip', bend: A.nearBend, front: true, ha: -0.22, noIdle: true, fsU: XE.PHP.fsU, fsF: XE.PHP.fsF },
        head: { dx: 4, dy: 4 * sb, ex: { yaw: 0.34 - 0.06 * d, pitch, roll: 0.03 * sb, browIn: 1, browUp: 0.85 + 0.15 * pr - 0.3 * d,
            squint: Math.min(1, lerp(0.32, 0.92, Math.max(L.closeE, d)) + 0.12 * sb) * (1 - 0.35 * pr), blink: L.drop > 0.5 ? 1 : 0,
            tear: 1, stream: 0.5 + 0.3 * L.closeE + 0.2 * d, frown: 0.7, jaw: (0.12 + 0.2 * sb) * (1 - pr) + 0.42 * pr - 0.08 * d, press: 0.25 * d,
            lookX: 0.45, lookY: 0.65 - 0.4 * pr, cheek: 0.2 + 0.2 * pr, fixGaze: L.closeE > 0.5 } } };
};
// the queen kneels at the head of the bed, close to him. X3: her near hand on her son's head, her far hand at her
// mouth; on the doum (58.209) she lays the far hand on her husband's shoulder and leans to him; as he gives way
// (60.25) it slides down across his back and she bows her head toward his
XE.QX = 902; XE.QY = 1244; XE.QS = 0.86;
XE.Q = { headHand: [852, 1004], farBend: -1, fsU: 0.72, fsF: 0.86, ha: -0.4 };
XE.qPoseFn = function (T, phK) {
    const L = XE.phLife(T), X = XE.QX, Y = XE.QY, S = XE.QS, F = p => [(p[0] - X) / S, (p[1] - Y) / S];
    const reach = easeInOut(clamp((T - XE.R.reach + 0.06) / 0.5), 2.2), back = easeInOut(clamp((T - XE.R.toBack) / 0.55), 2);
    const sway = QT.hit([58.209], T, 0.35, 0.02), sh = 0.5 + 0.5 * Math.sin(T * 7.1);
    const stroke = Math.sin(T * 2.4) * 5;
    // the far hand: mouth → his near shoulder → down across his back (from his skeleton when known)
    const shT = phK ? phK.toRoom(P4.add(P4.v(phK.K.S.shR, phK.arms.R.E, 0.3), [6, -8])) : [700, 840];
    const backT = phK ? phK.toRoom(P4.add(phK.K.neck0, [-40, 26])) : [660, 900];
    // the hand travels on a little arc (it lifts before it lands) instead of a straight line
    const farW = K => { const m = P4.add(K.face.mouth, [4, 14]), tgt = F(P4.add(P4.v(shT, backT, back), [6, -6])), u = reach;
        const p = P4.v(m, tgt, u); return [p[0], p[1] - 46 * Math.sin(Math.PI * u)]; };
    return { fd: -1, yaw: -0.34, hipY: -204, x: -14 * reach - 10 * back, lean: 0.3 + 0.08 * sway + 0.14 * reach + 0.1 * back, bend: 0.22 + 0.08 * reach + 0.06 * back,
        breath: 0.35 + 0.3 * sh, shrug: 0.25 * sh + 0.3 * sway - 0.1 * reach,
        armL: { w: farW, pin: true, hand: HU.handBlend('cover', 'open', reach), bend: reach > 0.5 ? XE.Q.farBend : 1, front: true, fsU: lerp(0.62, XE.Q.fsU, reach), fsF: lerp(0.86, XE.Q.fsF, reach), ha: lerp(0.1, XE.Q.ha, reach), noIdle: true },
        armR: { w: () => F(P4.add(XE.Q.headHand, [stroke * 0.6, stroke * 0.25])), pin: true, hand: 'cup', bend: 1, front: true, ha: 0.55, noIdle: true },
        legL: { f: [150, 0], bend: 1, kneel: true }, legR: { f: [110, 0], bend: 1, kneel: true },
        head: { dx: -2, dy: 5 * sway, ex: { yaw: -0.36 + 0.06 * back, pitch: 0.3 + 0.06 * sway + 0.1 * back, roll: -0.08 * reach - 0.1 * back, browIn: 1, browUp: 0.85, squint: 0.55 + 0.2 * back, tear: 1, stream: 0.55,
            frown: 0.55, lookX: -0.5 - 0.3 * reach, lookY: 0.55, fixGaze: true } } };
};
// static figures: the prince and the servants, painted once under each camera
XE.cached = (key, cam, fn) => W4.cache('XE_' + key + cam.key, W, H, x => { cam.xf(x); fn(x); });
// ---------------------------------------------------------------- the scene under one camera
// cam: { key, xf (base framing), pre (the push transform, screen), live } ; T master time
XE.royal = function (ctx, T, cam) {
    const R = QT.RM, L = XE.phLife(T);
    const lampL = 1 - smooth(clamp((T - XE.R.lampOut) / 0.12)), gut = T >= XE.R.drop ? Math.exp(-(T - XE.R.drop) / 0.6) : 0, lampR = 1 - 0.6 * gut;
    const pre = cam.pre, draw = c => { ctx.save(); ctx.setTransform(pre); ctx.drawImage(c, 0, 0); ctx.restore(); };
    draw(XE.cached('room', cam, x => QT.royalRoom(x)));
    ctx.save(); ctx.setTransform(pre); cam.xf(ctx);
    // live light: the door lamp while it burns; the moon shaft and its motes; the right lamp's flicker
    const fl = 0.9 + 0.1 * noise1(T * 7 + 3);
    if (lampL > 0.01) P4.light(ctx, R.lampL[0], R.lampL[1] - R.lampL[2], 520, '#ff9a50', 0.34 * lampL * (0.9 + 0.1 * noise1(T * 8 + 9)), 'screen', 1.1);
    P4.light(ctx, R.lampR[0], R.lampR[1] - R.lampR[2], 640, '#ff9a50', 1.2 * (fl - 0.9) * lampR, 'screen');
    P4.shaft(ctx, [R.win[0], R.win[3]], [R.win[2], R.win[3]], [330, 1170], [860, 1150], '#a8bcff', 0.16, 3, T);
    P4.light(ctx, 470, 1560, 520, '#8ea4f0', 0.3, 'screen', 0.42);
    P4.light(ctx, R.lampR[0], 1520, 300, '#ff9a50', 0.22 * lampR * fl, 'screen', 1.9);
    if (lampL > 0.01) P4.light(ctx, R.lampL[0], 1430, 200, '#ff9a50', 0.18 * lampL, 'screen', 1.8);
    { const r = rngFrom(77); ctx.save(); ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 46; i++) { const u = r(), v = r(), sp = 8 + r() * 14, ph = r() * 50; const yy = lerp(R.win[3], 1150, v) - ((T * sp + ph) % 60) + 30, edge = lerp(lerp(R.win[0], R.win[2], u), lerp(330, 860, u), v);
          ctx.fillStyle = `rgba(200,214,255,${0.25 + 0.35 * r()})`; ctx.beginPath(); ctx.arc(edge + Math.sin(T * 0.7 + ph) * 8, yy, 1.2 + r() * 1.6, 0, TAU); ctx.fill(); }
      ctx.restore(); }
    if (T > XE.R.lampOut) { const u = T - XE.R.lampOut, p = [R.lampL[0] + 6, R.lampL[1] - R.lampL[2] - 4]; ctx.save(); ctx.lineCap = 'round';
        for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(190,190,210,${0.24 * Math.exp(-u / 2.4) * (1 - k * 0.25)})`; ctx.lineWidth = 3 + k * 2.5; ctx.beginPath();
            for (let i = 0; i <= 24; i++) { const v = i / 24, h = v * Math.min(260, 40 + u * 160); ctx.lineTo(p[0] + Math.sin(v * 7 - T * 2.2 + k) * (6 + v * 26) + v * 30, p[1] - h); } ctx.stroke(); }
        ctx.restore(); }
    ctx.restore();
    // the servants in the doorway (wide only): painted once, they breathe as a whole
    if (cam.servants) draw(XE.cached('serv', cam, x => QT.drawServants(x, 11.3)));
    // Pharaoh and the queen (both kneel behind the bed): layers of their own, on twos (XE.figs)
    const F = XE.figs(Math.floor(T * 30 + 1e-6) / 30, cam), lay = c => { ctx.save(); ctx.setTransform(pre); ctx.drawImage(c, 0, 0, F.w, F.h, 0, 0, W, H); ctx.restore(); };
    lay(F.Pc); lay(F.Qc);
    // the deep shadow under the bed, then the bed, the headrest, the pad and the prince (cached)
    ctx.save(); ctx.setTransform(pre); cam.xf(ctx);
    { const Bd = QT.BED; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.filter = `blur(${8 * P4.dev(ctx).s}px)`; ctx.fillStyle = 'rgba(6,6,16,0.96)';
      ctx.beginPath(); ctx.moveTo(Bd.x0 - 6, Bd.rail - 4); ctx.lineTo(Bd.x1 + 10, Bd.rail - 4); ctx.lineTo(Bd.x1 + 40, Bd.floorN + 10); ctx.lineTo(Bd.x0 - 40, Bd.floorN + 10); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.restore();
    draw(XE.cached('bed', cam, x => { QT.royalBed(x); QT.headrest(x, 818, QT.BED.near - 4, QT.GM.Lw, 0.95); QT.pad(x, QT.GM.Lw); QT.drawBoy(x, 58, XE.JB); }));
    // their arms and hands again, over the prince: his (and his bowed head once he has given way), then hers
    lay(F.Po); lay(F.Qo);
    const PR = F.PR;
    ctx.save(); ctx.setTransform(pre); cam.xf(ctx);
    // flames (live), the gutter of the right lamp as he gives way, warm key from the right and cool from the left
    QT.lampFlame(ctx, [R.lampR[0] + 6, R.lampR[1] - R.lampR[2] - 2], T, 5, 0.65 + 0.35 * lampR, T >= XE.R.drop ? -1.4 * Math.exp(-(T - XE.R.drop) / 0.4) : 0, 1.15);
    if (lampL > 0) QT.lampFlame(ctx, [R.lampL[0] + 6, R.lampL[1] - R.lampL[2] - 2], T, 9, lampL, 0, 1.0);
    if (gut > 0.01) P4.light(ctx, R.lampR[0], R.lampR[1] - R.lampR[2], 900, '#2a3060', 0.55 * gut, 'multiply');
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, 'rgba(60,80,160,0.35)'], [0.6, 'rgba(255,170,90,0.0)'], [1, `rgba(255,170,90,${0.35 * lampR})`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
    return { L, PR };
};
// a figure's arms and hands, cut from its own layer (src) through a mask of their outlines into dst; setT(x) sets the
// layer's framing; extra(mx, K) adds more of the figure to the mask (in figure space)
XE.overArms = function (dst, src, R, pose, base, setT, extra) {
    const mx = dst.getContext('2d'); mx.setTransform(1, 0, 0, 1, 0, 0); mx.globalCompositeOperation = 'source-over'; mx.clearRect(0, 0, dst.width, dst.height);
    setT(mx); mx.translate(base[0], base[1]); mx.scale(base[2], base[2]); mx.fillStyle = '#000'; mx.strokeStyle = '#000'; mx.lineCap = 'round'; mx.lineJoin = 'round';
    const D = R.K.D;
    for (const k of ['L', 'R']) { const A = R.arms[k], sd = k === 'L' ? -1 : 1, arm = pose['arm' + k];
        mx.lineWidth = 5; const ap = HU.armPath(A, D, sd); mx.fill(ap); mx.stroke(ap);
        // the hand's own outline (grown by a stroke for its ink line), never a disc that would lift the kilt with it
        mx.lineWidth = 7; for (const hp of HU.handGeo(A.Wr, A.ang, -sd * (arm.flip ? -1 : 1), arm.hand || 'relax', D.hand).paths) { mx.fill(hp); mx.stroke(hp); } }
    if (extra) extra(mx, R.K);
    mx.setTransform(1, 0, 0, 1, 0, 0); mx.globalCompositeOperation = 'source-in'; mx.drawImage(src, 0, 0); mx.globalCompositeOperation = 'source-over';
};
// the two figures under one framing, drawn on twos (the quantised time Tq: a pure function of it, so any render order
// gives the same frame), in the base framing at resolution cam.rs; the push is applied when they are laid
XE.figs = function (Tq, cam) {
    const key = cam.key + Math.round(Tq * 30), M = XE.memo || (XE.memo = {});
    if (M.key === key) return M;
    const rs = cam.rs || 1, w = Math.round(W * rs), h = Math.round(H * rs), setT = x => { x.setTransform(rs, 0, 0, rs, 0, 0); cam.xf(x); };
    const fresh = k => { const c = pooled('XEf' + k, w, h), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, w, h); setT(x); return [c, x]; };
    const L = XE.phLife(Tq), B = XE.phBase(L);
    const [Pc, px] = fresh('p');
    const lv = LIVE.pose(XE.phPoseFn, Tq, { seed: 3.1, P: C4.pharaoh, still: 0.35, gaze: false, blinkK: 0 });
    const PR = HU.draw(px, B.x, B.y, B.s, C4.pharaoh, lv.pose, QT.GL.Lt, Tq, { L: QT.GL.L, wind: lv.cloth });
    const phK = { K: PR.K, arms: PR.arms, toRoom: q => [B.x + B.s * q[0], B.y + B.s * q[1]] };
    const [Qc, qx] = fresh('q');
    const lq = LIVE.pose(t => XE.qPoseFn(t, phK), Tq, { seed: 5.3, P: C4.takhat, still: 0.3, gaze: false });
    const QR = HU.draw(qx, XE.QX, XE.QY, XE.QS, C4.takhat, lq.pose, QT.GL.Lt, Tq, { L: QT.GL.L, wind: lq.cloth });
    const Po = pooled('XEfpo', w, h), Qo = pooled('XEfqo', w, h);
    XE.overArms(Po, Pc, PR, lv.pose, [B.x, B.y, B.s], setT, L.drop > 0.02 ? (mx, K) => { const hc = P4.v(K.face.brow, K.face.chin, 0.4);
        mx.beginPath(); mx.arc(hc[0], hc[1] - 10, 128, 0, TAU); mx.fill(); mx.lineWidth = 150; mx.beginPath(); mx.moveTo(hc[0], hc[1]); mx.lineTo(K.neck0[0], K.neck0[1]); mx.stroke(); } : null);
    // once he has given way, his face is painted again over the fallen lappets
    if (L.drop > 0.02) { const K = PR.K, ex = Object.assign({}, lv.pose.head.ex), ox = Po.getContext('2d'); ex.roll = (ex.roll || 0) + K.neckAng * 0.6;
        ox.save(); setT(ox); ox.translate(B.x, B.y); ox.scale(B.s, B.s); ttFace(ox, K.face.eye[0], K.face.eye[1], K.face.hk, C4.pharaoh, ex, QT.GL.Lt, Tq, { bust: false }); ox.restore(); }
    XE.overArms(Qo, Qc, QR, lq.pose, [XE.QX, XE.QY, XE.QS], setT, null);
    return Object.assign(M, { key, w, h, Pc, Qc, Po, Qo, PR, QR, L });
};
// the half plane beyond the point u along E→S (keeps the forearm and the lower part of the upper arm)
XE.halfPlane = function (E, S, u) {
    const p = P4.v(E, S, u), d = P4.nrm(P4.sub(S, E)), n = P4.perp(d), big = 4000, path = new Path2D();
    const a = P4.add(p, P4.mul(n, big)), b = P4.add(p, P4.mul(n, -big)), c = P4.add(b, P4.mul(d, -big)), e = P4.add(a, P4.mul(d, -big));
    path.moveTo(a[0], a[1]); path.lineTo(b[0], b[1]); path.lineTo(c[0], c[1]); path.lineTo(e[0], e[1]); path.closePath(); return path;
};
// ---------------------------------------------------------------- X3: the bedchamber, wide, on the boom
XE.camW = { key: 'W', servants: true, xf: x => { x.translate(540, 960); x.scale(1.14, 1.14); x.translate(-528, -968); } };
XE.shotX3 = function (ctx, T, lt) {
    const z = 1 + 0.05 * smooth(clamp(lt / 1.5)), dx = -14 * smooth(clamp(lt / 1.5));
    ctx.save(); ctx.translate(540 + dx, 900); ctx.scale(z, z); ctx.translate(-540, -900);
    XE.camW.pre = ctx.getTransform();
    XE.royal(ctx, T, XE.camW);
    ctx.restore();
    // the moonlit cut on the boom: a cool breath of light
    if (lt < 0.4) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(150,170,255,${0.16 * Math.exp(-lt / 0.1)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
};
// ---------------------------------------------------------------- X4: close on the three faces
XE.camC = { key: 'C', rs: 0.8, xf: x => { x.translate(540, 960); x.scale(1.96, 1.96); x.translate(-714, -960); } };
XE.shotX4 = function (ctx, T, lt) {
    const z = 1 + 0.035 * smooth(clamp(lt / 2.2)), fd = easeInOut(clamp((T - XE.R.drop + 0.1) / 0.6), 2);
    ctx.save(); ctx.translate(540 - 18 * fd, 900 + 22 * fd); ctx.scale(z, z); ctx.translate(-540, -900);
    XE.camC.pre = ctx.getTransform();
    XE.royal(ctx, T, XE.camC);
    ctx.restore();
    // the crook and the flail, dropped, in the defocused foreground (painted once; a little more parallax than the room)
    { const sharp = W4.cache('XE_regS', W, H, x => { x.translate(486, 1812); x.scale(1.15, 1.15); x.translate(-390, -1760); QT.regalia(x, QT.GM.Lw); });
      const soft = W4.cache('XE_regB', W, H, x => { x.filter = 'blur(5px)'; x.drawImage(sharp, 0, 0); x.filter = 'none';
          x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(14,16,40,0.45)'; x.fillRect(0, 0, W, H); });
      const zf = 1 + 0.07 * smooth(clamp(lt / 2.2)); ctx.save(); ctx.translate(540 - 30 * fd, 1920); ctx.scale(zf, zf); ctx.translate(-540, -1920); ctx.drawImage(soft, 0, 0); ctx.restore(); }
    // the very end of the firstborn: the room sinks a little toward the dawn of the Exodus cut
    const k = smooth(clamp((T - 60.7) / 0.196)); if (k > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(4,4,14,${0.25 * k})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
};

F5.shot(XE.T.a, XE.T.b1, XE.shotX1a, Object.assign({}, XE.post, { grade: 'rgba(30,40,100,0.12)' }));
F5.shot(XE.T.b1, XE.T.x2, XE.shotX1b, Object.assign({}, XE.post, { grade: 'rgba(30,40,100,0.12)' }));
F5.shot(XE.T.x2, XE.T.x3, XE.shotX2, Object.assign({}, XE.post, { grade: 'rgba(30,40,110,0.16)' }));
F5.shot(XE.T.x3, XE.T.x4, XE.shotX3, XE.post);
F5.shot(XE.T.x4, XE.T.b, XE.shotX4, Object.assign({}, XE.post, { vig: 0.66 }));
