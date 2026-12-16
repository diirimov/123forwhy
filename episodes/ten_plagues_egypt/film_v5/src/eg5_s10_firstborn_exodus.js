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
XE.stain = function (ctx, pts, u, w, seed) {
    if (u <= 0 || pts.length < 2) return;
    const r = rngFrom(seed), n = pts.length - 1, m = Math.min(n, u * n), k = Math.floor(m), f = m - k, path = pts.slice(0, k + 1);
    if (k < n) path.push(P4.v(pts[k], pts[k + 1], f));
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalCompositeOperation = 'multiply';
    // the body of the stain, then dry-brush streaks (the hyssop's twigs) along it
    ctx.strokeStyle = 'rgba(120,22,20,0.82)'; ctx.lineWidth = w; ctx.beginPath(); path.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    for (let j = 0; j < 7; j++) { const off = (j - 3) / 3 * w * 0.62, a = 0.25 + 0.3 * r(); ctx.strokeStyle = `rgba(84,10,12,${a})`; ctx.lineWidth = 1.2 + r() * 2.4; ctx.beginPath();
        path.forEach((p, i) => { const q = path[Math.min(i + 1, path.length - 1)], b = path[Math.max(i - 1, 0)], d = P4.nrm(P4.sub(q, b)), nn = P4.perp(d.some(isNaN) ? [1, 0] : d);
            const o = off + Math.sin(i * 1.7 + j) * 1.2; i ? ctx.lineTo(p[0] + nn[0] * o, p[1] + nn[1] * o) : ctx.moveTo(p[0] + nn[0] * o, p[1] + nn[1] * o); }); ctx.stroke(); }
    ctx.restore();
    // the wet sheen on the fresh end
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
XE.DOOR = { l0: 600, l1: 650, r0: 960, r1: 1010, top: 330, lb: 392, sill: 1712 };
XE.X1A = { x: 522, y: 1760, s: 1.3 };
// the brush path: [time, contact point]; the stain grows along the lintel, then down the post
XE.BR = { lintel: [[662, 362], [700, 360], [742, 358], [784, 356]], post: [[624, 414], [624, 480], [625, 556], [626, 630]] };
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
        armR: { w: [70, -560], hand: 'cup', bend: -1, front: true, ha: 0.9, noIdle: true },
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
        W4.palm(x, 90, 1200, 0.7, 301, 0, { L: Lw.L, noDates: true, frond: '#2a3430', trunk: '#2a2428' });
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
    P4.light(ctx, 900, 980, 520, '#ffa050', 0.55 * fl, 'screen', 1.2); ctx.restore();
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
        const R = HU.draw(x, S.x, S.y, S.s, C5.eli, lv.pose, XE.LD.Lt, Tq, { L: XE.LD.L, wind: lv.cloth + 0.3 });
        const A = R.arms.R, g = C5.grip(A, R.K.D.hand), gs = [S.x + S.s * g[0], S.y + S.s * g[1]], b = XE.brush(Tq).p, ang = Math.atan2(b[1] - gs[1], b[0] - gs[0]);
        XE.hyssop(x, gs, ang, Math.min(110, Math.hypot(b[0] - gs[0], b[1] - gs[1]) + 4), true, 5);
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
F5.shot(XE.T.x3, XE.T.x4, XE.shotX3, XE.post);
F5.shot(XE.T.x4, XE.T.b, XE.shotX4, Object.assign({}, XE.post, { vig: 0.66 }));
