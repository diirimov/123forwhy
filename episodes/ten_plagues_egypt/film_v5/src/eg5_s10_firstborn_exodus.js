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
//   X2a 55.522-56.418  an Egyptian street at midnight, a cold wind: the lit windows die one by one on the eighths
//                      (55.746 →), far to near; the camera drifts toward the last lit window, where a mother stands with
//                      a small oil lamp, looking out into the silent street
//   X2b 56.418-57.313  close on her at the window: she senses something; the gust (clap 56.866) lifts her veil and lays
//                      the flame flat, her free hand comes up round it; she turns back to the room where her child sleeps
//                      (57.090), drawing the light in to her breast. The child is never seen.
//   X3  57.313-58.209  boom: the royal bedchamber, wide: the prince as if asleep under linen; Pharaoh kneels holding his
//                      son's hand in both of his; the queen, bowed over from the head of the bed, has her arm round the
//                      boy's shoulders; servants in the doorway; clap 57.761 Pharaoh's shoulders heave
//   X3h 58.209-59.105  insert, the hands: the boy's still hand in his father's; clap 58.657 the fingers close round it,
//                      the other hand comes down over them; a tear falls on the back of his hand
//   X4  59.105-60.000  close two-shot, the queen and her son: she presses her cheek to his head, her hand on his hair;
//                      a sob goes through her on 59.552
//   X4p 60.000-60.896  close-up, Pharaoh: his face breaks; clap 60.448 he folds down over the joined hands and the
//                      camera goes down with him; one last shudder (60.672); the room dims toward the Exodus dawn
// Art and code of the bedchamber come from the V4 quality test (eg4_qt4.js, QT.royalScene), re-timed to the master
// clock and re-acted with the LIVE layer (eg5_live.js).
// ============================================================================
'use strict';
const XE = {};
XE.T = { a: 53.7313, b1: 54.6269, x2: 55.5224, x2b: 56.4179, x3: 57.3134, x3h: 58.2090, x4: 59.1045, x4p: 60.0000, b: 60.8955 };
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

// ================================================================ X2: the lamps go out; a mother at her window (55.522-57.313)
// X2a 55.522-56.418  WIDE: an Egyptian street at midnight, house fronts in three rows; a cold wind; on the eighths the
//                    lamps die window by window, far to near, a cold shadow passing down the street with them (no figure:
//                    only the dark). The camera drifts with it toward the last lit window, where a mother stands with a lamp.
// X2b 56.418-57.313  MEDIUM CLOSE, from the street: the mother at her window, a small clay lamp cupped in both hands,
//                    looking out into the silent street, her eyes searching. Clap 56.866: a gust comes through the window;
//                    her veil lifts, the flame bends flat and shrinks to a bead; she flinches and shields it with her
//                    hand. The flame steadies, weakly. 57.090: she turns back toward the dark doorway of the inner room
//                    where her child sleeps (we never see the child), drawing the lamp in to her chest.
XE.LM = QT.lit(-0.55, '#ffb46a', '#141a34', '#9eb2ff', { rimK: 0.9, rimA: 0.6 });   // her lamp (in front of her, low left); the moon rims her from the street
// windows: [x, y, w, h, out time (null: dark all along)] (room space of the X2 set); far to near, on the eighths
XE.WIN = [
    [268, 690, 22, 28, 55.746], [338, 712, 20, 26, null], [404, 676, 22, 28, 55.746], [470, 700, 20, 26, 55.858], [530, 668, 22, 28, 55.858],
    [282, 862, 36, 44, 55.970], [372, 880, 34, 42, null], [452, 846, 38, 46, 56.082], [508, 900, 30, 38, 55.970],
    [244, 1070, 58, 70, 56.194], [250, 1250, 64, 78, 56.306] ];
XE.MW = { x0: 640, y0: 610, x1: 980, y1: 930 };   // the mother's window
XE.WALL = { x0: 560, top: 400, base: 1790 };
XE.GUST = 56.866; XE.TURN = 57.09;
XE.cam2 = { key: 'a', xf: x => { x.translate(540, 980); x.scale(1.4, 1.4); x.translate(-620, -800); } };
XE.cam2b = { key: 'b', fM: 1, xf: x => { x.translate(540, 960); x.scale(2.6, 2.6); x.translate(-800, -828); } };
XE.lampK = function (T, out) {      // 1 lit .. 0 dark: two quick gutters, then it dies
    if (out == null) return 0;
    const u = T - out; if (u < -0.12) return 1;
    if (u < 0) return 1 - 0.45 * Math.max(0, Math.sin((u + 0.12) / 0.12 * Math.PI * 2));
    return Math.max(0, 1 - u / 0.09) * (0.6 + 0.4 * Math.cos(u * 70));
};
// her lamp's life: the gust flattens it to a bead; it gutters, and comes back weak
XE.mumFlame = function (T) {
    const u = T - XE.GUST + 0.03;
    if (u < 0) return { k: 1, lean: 0.25 + 0.15 * Math.sin(T * 3.1) };
    const bend = Math.exp(-u / 0.22) * (1 - Math.exp(-u / 0.03));
    const k = 1 - 0.78 * Math.min(1, u / 0.06) * Math.exp(-Math.max(0, u - 0.08) / 0.3) - 0.3 * smooth(clamp(u / 0.2)) + 0.05 * Math.sin(u * 47) * Math.exp(-u / 0.25);
    return { k: Math.max(0.16, k), lean: 0.25 + 2.6 * bend };
};
XE.x2BG = function (cam) {
    const Lw = QT.GM.Lw;
    return W4.cache('XE_x2BG' + cam.key, W, H, x => { cam.xf(x);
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
        // the mother's house: the near right, its window cut through it; a painted frieze; a recessed frame and a deep sill
        const look = W4.look(Lw, { tex: 'plaster', texA: 0.55, texS: 0.9, core: 0.4, coreBlur: 30, occ: 0.3, hi: 0.2 }), M = XE.MW, Wa = XE.WALL;
        const wall = new Path2D(); wall.moveTo(Wa.x0, Wa.base); wall.lineTo(Wa.x0 + 2, Wa.top); wall.lineTo(1100, Wa.top - 10); wall.lineTo(1100, Wa.base); wall.closePath();
        wall.moveTo(M.x0 - 14, M.y0 - 14); wall.lineTo(M.x0 - 14, M.y1); wall.lineTo(M.x1 + 14, M.y1); wall.lineTo(M.x1 + 14, M.y0 - 14); wall.closePath();
        P4.paint(x, [Wa.x0 - 20, Wa.top - 40, 1110, Wa.base + 10], [wall], '#5e6078', look, a => {
            a.fillStyle = '#3e3844'; a.fillRect(Wa.x0, Wa.base - 160, 600, 160);
            a.fillStyle = 'rgba(70,46,36,0.3)'; for (let i = 0; i < 8; i++) a.fillRect(600 + (i * 97 % 400), 1000 + (i * 151 % 400), 30 + i % 3 * 14, 10);
            a.fillStyle = 'rgba(40,30,40,0.22)'; for (let i = 0; i < 14; i++) a.fillRect(570 + (i * 131 % 480), 960 + (i * 89 % 700), 2 + i % 3, 40 + (i * 37 % 60));   // weathering streaks
            a.fillStyle = '#7a3a2e'; a.fillRect(Wa.x0, Wa.top + 40, 600, 9); a.fillStyle = '#2e4a6e'; a.fillRect(Wa.x0, Wa.top + 52, 600, 7);
            a.fillStyle = 'rgba(200,170,120,0.18)'; for (let i = 0; i < 10; i++) a.fillRect(Wa.x0 + 20 + i * 52, Wa.top + 44, 22, 3);
        });
        x.fillStyle = '#1e1c26'; x.fillRect(Wa.x0 - 4, Wa.top - 30, 600, 32);
        // the window's reveal (the thickness of the wall), in shadow on the left and top, catching the moon on the right
        x.fillStyle = '#2a2632'; x.beginPath(); x.moveTo(M.x0 - 14, M.y0 - 14); x.lineTo(M.x1 + 14, M.y0 - 14); x.lineTo(M.x1, M.y0); x.lineTo(M.x0, M.y0); x.closePath(); x.fill();
        x.beginPath(); x.moveTo(M.x0 - 14, M.y0 - 14); x.lineTo(M.x0, M.y0); x.lineTo(M.x0, M.y1); x.lineTo(M.x0 - 14, M.y1); x.closePath(); x.fill();
        x.fillStyle = '#4a4a60'; x.beginPath(); x.moveTo(M.x1 + 14, M.y0 - 14); x.lineTo(M.x1, M.y0); x.lineTo(M.x1, M.y1); x.lineTo(M.x1 + 14, M.y1); x.closePath(); x.fill();
        // a wooden lintel over the window (palm log) and the deep plastered sill
        P4.paint(x, [M.x0 - 50, M.y0 - 60, M.x1 + 50, M.y0 - 10], [P4.limb([[M.x0 - 40, M.y0 - 34], [M.x1 + 40, M.y0 - 36]], () => 13, { n: 8 })], '#5a4430', W4.look(Lw, { tex: 'wood', texA: 0.5, core: 0.6, hi: 0.3, inkW: 1.4 }));
        P4.paint(x, [M.x0 - 40, M.y1 - 12, M.x1 + 40, M.y1 + 44], [P4.poly([[M.x0 - 24, M.y1], [M.x1 + 24, M.y1], [M.x1 + 30, M.y1 + 24], [M.x0 - 30, M.y1 + 24]])], '#7a6e74', W4.look(Lw, { tex: 'plaster', core: 0.5, hi: 0.4, inkW: 1.3 }), a => {
            a.fillStyle = 'rgba(20,16,30,0.35)'; a.fillRect(M.x0 - 30, M.y1 + 16, M.x1 - M.x0 + 60, 10); });
        // a water jar and a pot of herbs on the ledge under the window, outside
        W4.jar(x, M.x1 - 30, M.y1 + 2, 0.55, Lw, { c: '#6a4a3a' });
        // night: everything a step darker; the street's near floor sinks into shadow
        x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(120,130,190,0.75)'; x.fillRect(0, 0, W, H);
        x.fillStyle = lg(x, 0, 1300, 0, H, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(30,30,60,1)']]); x.fillRect(0, 1300, W, H - 1300); x.restore();
    });
};
// the room behind her (seen through the window): a lamp-lit back wall, a niche with a jar, and at the right the dark
// doorway of the inner room where her child sleeps, a linen curtain half drawn across it (painted once per camera)
XE.x2Room = function (cam) {
    const M = XE.MW, Lw = XE.LM.Lw;
    return W4.cache('XE_x2Room' + cam.key, W, H, x => { cam.xf(x);
        x.fillStyle = lg(x, 0, M.y0, 0, M.y1, [[0, '#2a1810'], [0.6, '#5a3420'], [1, '#3a2014']]); x.fillRect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0);
        P4.paint(x, [M.x0, M.y0, M.x1, M.y1], [P4.poly([[M.x0, M.y0], [M.x1, M.y0], [M.x1, M.y1], [M.x0, M.y1]])], '#7a5038', W4.look(Lw, { tex: 'plaster', texA: 0.5, texS: 0.8, core: 0.3, coreBlur: 30, occ: 0.4, hi: 0.1, inkW: 0 }));
        // the beams of the ceiling
        x.fillStyle = '#24140c'; x.fillRect(M.x0, M.y0, M.x1 - M.x0, 26); for (let i = 0; i < 6; i++) { x.fillStyle = '#3a2416'; x.fillRect(M.x0 + 12 + i * 58, M.y0 + 22, 30, 12); }
        // a wall niche with a little jar, a hanging basket
        x.fillStyle = '#2a160c'; x.fillRect(M.x0 + 40, M.y0 + 110, 46, 60); W4.jar(x, M.x0 + 63, M.y0 + 168, 0.32, Lw, { c: '#8a5434' });
        // the inner doorway (dark), a curtain half drawn across it, a sliver of moonlight from a high slit beyond
        const dx0 = M.x1 - 112, dx1 = M.x1 - 30, dy0 = M.y0 + 70;
        x.fillStyle = '#7a5038'; x.fillRect(dx0 - 10, dy0 - 10, dx1 - dx0 + 20, 10);
        x.fillStyle = '#06060c'; x.fillRect(dx0, dy0, dx1 - dx0, M.y1 - dy0);
        x.fillStyle = 'rgba(120,140,220,0.14)'; x.beginPath(); x.moveTo(dx0 + 40, dy0); x.lineTo(dx0 + 56, dy0); x.lineTo(dx0 + 78, M.y1); x.lineTo(dx0 + 50, M.y1); x.closePath(); x.fill();
        const cur = new Path2D(); cur.moveTo(dx0, dy0); cur.lineTo(dx0 + 44, dy0); cur.bezierCurveTo(dx0 + 40, dy0 + 90, dx0 + 22, dy0 + 160, dx0 + 30, M.y1); cur.lineTo(dx0, M.y1); cur.closePath();
        P4.paint(x, [dx0 - 4, dy0 - 4, dx0 + 60, M.y1 + 4], [cur], '#b8a88c', W4.look(Lw, { tex: 'linen', texA: 0.5, core: 0.6, coreBlur: 8, hi: 0.2, inkW: 1 }), a => {
            a.strokeStyle = 'rgba(60,40,30,0.35)'; a.lineWidth = 2.5; for (let i = 1; i < 4; i++) { a.beginPath(); a.moveTo(dx0 + i * 10, dy0); a.quadraticCurveTo(dx0 + i * 9, dy0 + 120, dx0 + i * 7 + 4, M.y1); a.stroke(); } });
        // a reed mat rolled against the wall, a stool
        x.fillStyle = '#6a5030'; x.fillRect(M.x0 + 20, M.y1 - 70, 18, 70); x.fillStyle = 'rgba(30,18,10,0.4)'; for (let i = 0; i < 6; i++) x.fillRect(M.x0 + 20, M.y1 - 66 + i * 11, 18, 2);
        // the room is dim: a deep warm shadow, stronger away from the window
        x.fillStyle = lg(x, M.x0, 0, M.x1, 0, [[0, 'rgba(20,10,6,0.25)'], [0.5, 'rgba(20,10,6,0.1)'], [1, 'rgba(10,6,6,0.55)']]); x.fillRect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0);
    });
};
XE.mumP = C5.citizen(1013, { female: true, child: false, elder: false, over: { hair: 'veil', veilCol: '#4a5470', kohl: 0.8, attire: 'sheath', linen: '#d8ccb4', collar: true, collarRows: 2, collarCols: [EG_TURQ, EG_CARN], bracelet: null } });
XE.MUM = { x: 792, y: 1450, s: 0.96 };
// the near hand carries the lamp at her breast; the far hand rests at her collar, comes up to shield the flame in the
// gust, and stays there as she turns to the room (protecting the light)
XE.MA = { nearW: [-60, -604], nearBend: -1, nearHa: -0.55, fsU: 0.72, fsF: 0.9, shieldOff: [-40, -34], restOff: [-16, 20], restHa: 0, shieldHa: 0 };
XE.mumNear = T => { const tu = smooth(clamp((T - XE.TURN) / 0.3)), out = smooth(clamp((T - 55.7) / 0.6)), g = QT.hit([XE.GUST], T, 0.3, 0.04);
    return { w: P4.add(XE.MA.nearW, [-10 * out * (1 - tu) + 30 * tu + 6 * g, -8 * out * (1 - tu) + 16 * tu]), pin: true, hand: 'cup', bend: XE.MA.nearBend, front: true, ha: XE.MA.nearHa, fsU: XE.MA.fsU, fsF: XE.MA.fsF, noIdle: true }; };
XE.mumPose = function (T) {
    const g = QT.hit([XE.GUST], T, 0.3, 0.04), gs = smooth(clamp((T - XE.GUST + 0.04) / 0.1));
    const tu = smooth(clamp((T - XE.TURN) / 0.3)), out = smooth(clamp((T - 55.7) / 0.6)) * (1 - tu);
    // the far hand cradles the lamp from below; it comes up beside the flame in the gust, then back under the lamp as
    // she turns to the room and draws the light in to her breast
    const shield = gs * (1 - smooth(clamp((T - XE.TURN - 0.05) / 0.28))), near = XE.mumNear(T);
    const farW = K => { const A = HU.armGeo(K, 1, near, T), gp = C5.grip(A, K.D.hand); return P4.v(P4.add(gp, XE.MA.restOff), P4.add(gp, XE.MA.shieldOff), shield); };
    return { fd: -1, yaw: lerp(-0.26, 0.04, tu), lean: 0.06 + 0.05 * out - 0.06 * g - 0.03 * tu, bend: 0.06 + 0.05 * tu, tilt: -0.02 * tu,
        shrug: 0.05 + 0.45 * g + 0.25 * tu, breath: 0.3 + 0.3 * out + 0.5 * g, twist: 0.08 * tu,
        legL: { f: [-40, 0] }, legR: { f: [40, 0] },
        armR: near,
        armL: { w: farW, pin: true, hand: HU.handBlend('cup', 'cover', shield), bend: -1, front: false, ha: lerp(XE.MA.restHa, XE.MA.shieldHa, shield), fsU: lerp(0.8, 0.6, shield), fsF: 0.85, noIdle: true },
        head: { dx: 5 * g - 3 * tu, dy: -2 * g, ex: { yaw: lerp(-0.42, 0.52, tu), pitch: 0.04 - 0.08 * g + 0.06 * tu, roll: 0.04 * tu, lookX: lerp(-0.75, 0.8, tu), lookY: 0.05 - 0.35 * g * (1 - tu),
            browIn: 0.45 + 0.3 * g + 0.4 * tu, browUp: 0.4 + 0.5 * g + 0.25 * tu, wide: 0.55 * g, squint: 0.1 * (1 - g), press: 0.25 * out + 0.35 * tu, jaw: 0.04 + 0.14 * g, breath: 0.4 * g } } };
};
// her veil's loose side (head space, behind the hanging cloth): in the gust it flicks out past the veil's edge, into the
// room, and falls back; at rest it is hidden behind the veil
XE.veilTail = function (x, K, T) {
    const g = QT.hit([XE.GUST], T, 0.45, 0.03); if (g < 0.03) return;
    const hw = 146 * XE.mumP.w, e = K.face.eye, hk = K.face.hk, sw = 0.5 + 0.5 * Math.sin(T * 11), base = C5.hoodCol(XE.mumP);
    const r0 = [hw * 1.3, 180], r1 = [hw * 1.55, 560], tip = [hw * (1.85 + 0.75 * g) + 14 * sw * g, 560 - 230 * g];
    const c0 = [hw * (1.75 + 0.45 * g), 250 - 30 * g], c1 = [hw * (1.8 + 0.3 * g), 600 - 40 * g];
    x.save(); x.translate(e[0], e[1]); x.scale(hk, hk);
    const p = new Path2D(); p.moveTo(r0[0], r0[1]); p.quadraticCurveTo(c0[0], c0[1], tip[0], tip[1]); p.quadraticCurveTo(c1[0], c1[1], r1[0], r1[1]); p.closePath();
    x.fillStyle = shade(base, -0.04); x.fill(p); x.strokeStyle = col(EG_INK, 0.55); x.lineWidth = 2.4; x.stroke(p);
    x.strokeStyle = col(shade(base, 0.3), 0.45); x.lineWidth = 6; x.beginPath(); x.moveTo(r0[0] + 10, r0[1] + 30); x.quadraticCurveTo(c0[0] - 10, c0[1] + 30, tip[0] - 16, tip[1] + 8); x.stroke();
    x.restore();
};
// the mother, her lamp and her light, inside the window (under camera cam)
XE.mother = function (ctx, T, cam, pre, rs) {
    const M = XE.MW, Tq = XE.q30(T), fl = XE.mumFlame(T), k = fl.k, S = XE.MUM;
    ctx.save(); ctx.setTransform(pre); cam.xf(ctx); ctx.beginPath(); ctx.rect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0); ctx.clip();
    ctx.save(); ctx.setTransform(pre); ctx.drawImage(XE.x2Room(cam), 0, 0); ctx.restore();
    // she (on twos), the lamp in her hand; the lamp's place comes back with the layer
    const m = XE.onTwos('mum' + cam.key, Math.round(Tq * 30), rs || 1, x => { cam.xf(x);
        const lv = LIVE.pose(XE.mumPose, Tq, { seed: 9.3, P: XE.mumP, still: 0.15, gazeRate: 1.3, gazeAmt: 1.3 });
        const K = HU.skel(XE.mumP, HU.pose(lv.pose), Tq);
        x.save(); x.translate(S.x, S.y); x.scale(S.s, S.s); XE.veilTail(x, K, Tq); x.restore();
        let lamp = null;
        const props = (c, K2, arms, st) => { if (st !== 'front') return; const gp = C5.grip(arms.R, K2.D.hand); lamp = [S.x + S.s * gp[0], S.y + S.s * (gp[1] - 14)];
            c.save(); c.scale(1 / S.s, 1 / S.s); c.translate(-S.x, -S.y); DK.clayLamp(c, lamp[0] - 22, lamp[1] + 8, 0.5, XE.LM.Lw, 1); c.restore(); };
        const R = HU.draw(x, S.x, S.y, S.s, XE.mumP, lv.pose, XE.LM.Lt, Tq, { L: XE.LM.L, wind: lv.cloth + 0.4, noLegs: true, noHead: !!cam.fM, props });
        return { wick: lamp ? [lamp[0] + 4, lamp[1] - 4] : [740, 870], R, pose: lv.pose }; });
    const wick = m.r.wick;
    // her lamp lights the room behind her (it breathes with the flame)
        P4.light(ctx, wick[0] + 40, wick[1] - 30, 300, '#ff9a50', 0.3 * k, 'screen', 1.1);
    // the curtain at the window's right side, billowing into the room in the gust
    { const g = 0.5 + 0.5 * Math.sin(T * 5.3), gu = QT.hit([XE.GUST], T, 0.4, 0.02), cx0 = M.x1 - 4, w0 = 34 + 6 * g + 40 * gu;
      const p = new Path2D(); p.moveTo(cx0, M.y0 + 24); p.lineTo(cx0 - w0, M.y0 + 24); p.bezierCurveTo(cx0 - w0 + 8 + 30 * gu, M.y0 + 120, cx0 - w0 + 20 + 50 * gu, M.y0 + 220, cx0 - 20 - 10 * g + 30 * gu, M.y1 - 8); p.lineTo(cx0, M.y1 - 4); p.closePath();
      ctx.fillStyle = `rgba(${Math.round(100 + 90 * k)},${Math.round(92 + 50 * k)},${Math.round(110 - 20 * k)},0.94)`; ctx.fill(p); ctx.strokeStyle = 'rgba(30,20,30,0.7)'; ctx.lineWidth = 1.6; ctx.stroke(p);
      ctx.strokeStyle = 'rgba(40,30,50,0.35)'; ctx.lineWidth = 3; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(cx0 - i * 9, M.y0 + 24); ctx.quadraticCurveTo(cx0 - i * 9 - 10 + 30 * gu, M.y0 + 160, cx0 - i * 6 - 6 + 20 * gu, M.y1 - 10); ctx.stroke(); } }
    XE.lay(ctx, m, pre);
    // in the close shot her face is painted at full resolution over the softer body (same pose: a pure function of Tq)
    if (cam.fM) XE.lay(ctx, XE.onTwos('mumf' + cam.key, Math.round(Tq * 30), cam.fM, x => { cam.xf(x);
        const lv = LIVE.pose(XE.mumPose, Tq, { seed: 9.3, P: XE.mumP, still: 0.15, gazeRate: 1.3, gazeAmt: 1.3 }), hp = HU.pose(lv.pose), K = HU.skel(XE.mumP, hp, Tq);
        const ex = Object.assign({}, (hp.head || {}).ex || {}); ex.roll = (ex.roll || 0) + K.neckAng * 0.6;
        x.translate(S.x, S.y); x.scale(S.s, S.s); ttFace(x, K.face.eye[0], K.face.eye[1], K.face.hk, XE.mumP, ex, XE.LM.Lt, Tq, { bust: false }); return {}; }), pre);
    // ... and her arms and hands come back over the veil's hanging sides (cut from the body layer)
    if (cam.fM) { const r0 = rs || 1; XE.lay(ctx, XE.onTwos('mumo' + cam.key, Math.round(Tq * 30), r0, x => { const sT = y => { y.setTransform(r0, 0, 0, r0, 0, 0); cam.xf(y); };
        XE.overArms(x.canvas, m.c, m.r.R, m.r.pose, [S.x, S.y, S.s], sT, null, { L: 'hand' }); return {}; }), pre); }
    // the flame (bent by the gust), the warm light on her face and hands
    QT.lampFlame(ctx, wick, T, 17, k, fl.lean, 0.7);
    P4.light(ctx, wick[0] - 10, wick[1] - 60, 230, '#ffb060', 0.4 * k, 'screen', 1.2);
    // her lamp's smoke as the gust tears at it
    { const u = T - XE.GUST; if (u > 0) { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(190,190,210,${0.32 * Math.exp(-u / 0.5)})`; ctx.lineWidth = 2.4; ctx.beginPath();
        for (let i = 0; i <= 14; i++) { const v = i / 14; ctx.lineTo(wick[0] + v * (40 + 70 * Math.min(1, u * 3)) + Math.sin(v * 7 - T * 5) * (2 + v * 8), wick[1] - 8 - v * Math.min(70, 16 + u * 140)); } ctx.stroke(); ctx.restore(); } }
    // as the flame weakens the night comes in: cool, darker
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(80,90,150,${0.5 * (1 - k)})`; ctx.fillRect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0);
    ctx.restore();
    return k;
};
XE.street = function (ctx, T) {   // the lit windows dying, their smoke; the passing dark (X2 set space)
    for (const [wx, wy, ww, wh, out] of XE.WIN) { const k = XE.lampK(T, out);
        ctx.fillStyle = '#0a0a14'; ctx.fillRect(wx, wy, ww, wh);
        if (k > 0.01) { ctx.fillStyle = lg(ctx, 0, wy, 0, wy + wh, [[0, `rgba(255,190,110,${k})`], [1, `rgba(190,90,30,${k})`]]); ctx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
            DK.hole(ctx, [wx + ww / 2, wy + wh / 2], ww * 2.6, 0.5 * k, [255, 170, 90]); P4.light(ctx, wx + ww / 2, wy + wh + ww, ww * 2.2, '#ff9a50', 0.18 * k, 'screen', 0.5); }
        if (out != null && T > out) { const u = T - out; ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(170,170,200,${0.3 * Math.exp(-u / 0.6)})`; ctx.lineWidth = 2 + ww * 0.05; ctx.beginPath();
            for (let i = 0; i <= 12; i++) { const v = i / 12; ctx.lineTo(wx + ww / 2 + Math.sin(v * 6 - T * 3) * 4 * (1 + v * 3) + v * 20 * (1 + u), wy - v * Math.min(90, 20 + u * 120) * (ww / 30)); } ctx.stroke(); ctx.restore(); } }
    { const c = lerp(700, 2100, clamp((T - 55.62) / 0.8)), a = 0.3 * Math.sin(Math.PI * clamp((T - 55.6) / 0.9));
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, c - 260, 0, c + 260, [[0, 'rgba(255,255,255,0)'], [0.5, `rgba(30,34,80,${a})`], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(0, c - 260, W, 520); ctx.restore(); }
};
XE.wind = function (ctx, T, y0, y1, n, seed) {   // dust streaming down the street in the gusts (screen space)
    const r = rngFrom(seed), gust = QT.hit([55.746, 55.97, 56.194, 56.418, XE.GUST], T, 0.25, 0.02); ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < n; i++) { const sp = 260 + r() * 300, yy = y0 + r() * (y1 - y0), ph = r() * 9; const xx = ((r() * 1400 + (T - 55.5) * sp * (1 + 0.8 * gust) + ph * 50) % 1400) - 200;
        ctx.fillStyle = `rgba(190,196,230,${(0.08 + 0.18 * r()) * (0.7 + 0.6 * gust)})`; ctx.fillRect(xx, yy - 30 * Math.sin(T * 2 + ph), 10 + r() * 24 * (1 + gust), 1.8); }
    ctx.restore();
};
XE.shotX2a = function (ctx, T, lt) {
    // the camera drifts right and in with the dying lamps, toward the last lit window
    const u = easeInOut(clamp(lt / 0.9), 2), z = 1 + 0.05 * u, dx = -40 * u;
    ctx.save(); ctx.translate(760 + dx, 900); ctx.scale(z, z); ctx.translate(-760, -900); const pre = ctx.getTransform();
    ctx.drawImage(XE.x2BG(XE.cam2), 0, 0);
    ctx.save(); XE.cam2.xf(ctx); XE.street(ctx, T); ctx.restore();
    const k = XE.mother(ctx, T, XE.cam2, pre, 0.75);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); XE.wind(ctx, T, 980, 1800, 60, 47); ctx.restore();
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, 'rgba(60,80,170,0.5)'], [1, `rgba(255,170,90,${0.25 * k})`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
};
XE.shotX2b = function (ctx, T, lt) {
    // close: held, a small settle; the gust jolts nothing but the light and the cloth
    const z = 1 + 0.012 * smooth(clamp(lt / 0.9));
    ctx.save(); ctx.translate(500, 800); ctx.scale(z, z); ctx.translate(-500, -800); const pre = ctx.getTransform();
    ctx.drawImage(XE.x2BG(XE.cam2b), 0, 0);
    const k = XE.mother(ctx, T, XE.cam2b, pre, 0.7);
    // the moon on the wall outside; the wind's dust past the window
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); XE.wind(ctx, T, 1150, 1900, 40, 53); ctx.restore();
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, 'rgba(60,80,170,0.5)'], [0.6, `rgba(255,170,90,${0.3 * k})`], [1, 'rgba(60,80,170,0.3)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
};

// ================================================================ the royal bedchamber (X3, X3h, X4, X4p)
// One continuous action in master time across four set-ups (the same light, the same room, the same three people):
//   X3  57.313 boom  WIDE: Pharaoh kneels at the bedside holding his son's hand in both of his; the queen, bowed over
//                    from the head of the bed, has her arm round the boy's shoulders and her face against his head;
//                    servants in the doorway. Clap 57.761: Pharaoh's shoulders heave.
//   X3h 58.209 doum  INSERT, the hands: the boy's still hand in his father's. Clap 58.657: Pharaoh's fingers close round
//                    it and tighten; his other hand comes down over both. A tear falls on the back of his hand.
//   X4  59.105 tabl  CLOSE two-shot, the queen and her son: she presses her cheek to his head, her arm tight round his
//                    shoulders, her hand on his hair. Clap 59.552: a sob goes through her; her eyes squeeze shut.
//   X4p 60.000 doum  CLOSE-UP, Pharaoh: his face breaks (brows, a silent cry). Clap 60.448: he folds down over their
//                    joined hands, and the camera goes down with him; one last shudder (60.672); the room dims to the dawn.
// The prince looks asleep; nothing graphic.
XE.R = { sob1: 57.761, grip: 58.657, tear: 58.86, cheek: 59.105, qsob: 59.552, brk: 60.0, drop: 60.448, last: 60.672, lampOut: 57.95 };
XE.phLife = function (T) {
    const R = XE.R, sob = QT.hit([R.sob1, R.grip, R.last], T, 0.22, 0.02), drop = easeOut(clamp((T - R.drop) / 0.34), 2.2);
    const pre = smooth(clamp((T - R.brk + 0.03) / 0.26)) * (1 - drop), grip = smooth(clamp((T - R.grip + 0.1) / 0.2)), closeE = smooth(clamp((T - R.drop + 0.06) / 0.16));
    return { sob, drop, pre, grip, closeE };
};
XE.PHX = 520;
XE.PHP = { hipY: -184, lean: 0.3, bend: 0.36 };   // Pharaoh kneels close to his son, his arms bent over the bed
XE.phBase = L => ({ x: XE.PHX - 12 * L.drop, y: QT.PH.y, s: QT.PH.s });
// the joined hands (room space): the boy's hand on his chest, his father's round it
XE.J = L => P4.add([672, 1084], [2 * L.drop, 2 * L.sob - 3 * L.drop]);
XE.JB = [668, 1052];   // the boy's hand (static: the prince does not move)
XE.phPoseFn = function (T) {
    const L = XE.phLife(T), d = L.drop, pr = L.pre, sb = L.sob * (1 - 0.5 * d);
    const lean = XE.PHP.lean + 0.05 * sb - 0.08 * pr + 0.14 * d, pitch = 0.36 + 0.08 * sb - 0.3 * pr + 0.46 * d;
    const B = XE.phBase(L), F = p => [(p[0] - B.x) / B.s, (p[1] - B.y) / B.s], J = XE.J(L);
    // shoulders: slumped with grief; each sob lifts and rounds them; they drop as he gives way
    return { fd: 1, yaw: 0.34 - 0.04 * d, hipY: XE.PHP.hipY - 6 * pr + 16 * d, lean, bend: XE.PHP.bend + 0.16 * d, breath: 0.3 + 0.6 * sb + 0.5 * pr,
        shrug: -0.12 + 0.36 * sb + 0.24 * pr - 0.3 * d, twist: 0.04 * sb,
        legL: { f: [-150, 0], bend: -1, kneel: true }, legR: { f: [-110, 0], bend: -1, kneel: true },
        // the near hand under and round his son's hand (it closes on the clap); the far hand laid over both from above
        armL: { w: () => F(P4.add(J, XE.PA.nearOff)), pin: true, hand: HU.handBlend('cup', 'grip', 0.3 + 0.55 * L.grip), bend: XE.PA.nearBend, front: true, ha: XE.PA.nearHa, fsU: XE.PA.nearFs[0], fsF: XE.PA.nearFs[1], noIdle: true },
        armR: { w: () => F(P4.add(J, P4.v(XE.PA.farOff0, XE.PA.farOff, L.grip))), pin: true, hand: 'cover', bend: XE.PA.farBend, front: true, ha: XE.PA.farHa, fsU: XE.PA.farFs[0], fsF: XE.PA.farFs[1], noIdle: true },
        head: { dx: 4, dy: 4 * sb, ex: { yaw: 0.34 - 0.06 * d, pitch, roll: 0.03 * sb, browIn: 1, browUp: 0.7 + 0.3 * pr - 0.3 * d,
            squint: Math.min(1, lerp(0.35, 0.95, Math.max(L.closeE, d)) + 0.12 * sb) * (1 - 0.45 * pr), blink: L.drop > 0.5 ? 1 : 0,
            tear: 1, stream: 0.5 + 0.3 * pr + 0.2 * d, frown: 0.7, jaw: (0.1 + 0.18 * sb) * (1 - pr) + 0.48 * pr - 0.08 * d, press: 0.3 * (1 - pr) * (1 - d) + 0.25 * d,
            lookX: 0.45, lookY: 0.7 - 0.25 * pr, cheek: 0.2 + 0.35 * pr, fixGaze: true } } };
};
XE.PA = { nearOff: [-72, 2], nearBend: 1, nearHa: -0.75, nearFs: [0.85, 0.95], farOff0: [-14, -122], farOff: [-36, -48], farBend: -1, farHa: 0.2, farFs: [0.32, 0.62] };
// the queen kneels at the head of the bed, bowed over her son: her face against his head, her far arm round his
// shoulders (hand on his upper arm), her near hand on his hair. She presses closer on 59.105; a sob on 59.552
XE.QX = 990; XE.QY = 1244; XE.QS = 0.86;
XE.QA = { farW: [726, 998], farBend: -1, farHa: -2.3, farFs: [0.8, 0.9], nearW: [904, 1036], nearBend: -1, nearHa: -0.4, nearFs: [0.8, 0.9], lean: 0.55, bend: 0.25, hipY: -110 };
XE.qPoseFn = function (T) {
    const X = XE.QX, Y = XE.QY, S = XE.QS, F = p => [(p[0] - X) / S, (p[1] - Y) / S], A = XE.QA;
    const press = easeInOut(clamp((T - XE.R.cheek + 0.12) / 0.5), 2), qs = QT.hit([XE.R.qsob, XE.R.sob1 + 0.08], T, 0.28, 0.02), br = 0.5 + 0.5 * Math.sin(T * 4.4);
    const stroke = Math.sin(T * 2.2) * 4 * (1 - press);
    return { fd: -1, yaw: -0.3, hipY: A.hipY, x: -6 * press, lean: A.lean + 0.06 * press + 0.03 * qs, bend: A.bend + 0.06 * press, breath: 0.3 + 0.25 * br + 0.5 * qs,
        shrug: 0.12 + 0.35 * qs + 0.1 * press, twist: -0.04 * qs,
        armL: { w: () => F(P4.add(A.farW, [-6 * press, 4 * press])), pin: true, hand: HU.handBlend('relax', 'grip', 0.25 + 0.35 * press), bend: A.farBend, front: false, ha: A.farHa, fsU: A.farFs[0], fsF: A.farFs[1], noIdle: true },
        armR: { w: () => F(P4.add(A.nearW, [stroke, stroke * 0.3])), pin: true, hand: 'cup', bend: A.nearBend, front: true, ha: A.nearHa, fsU: A.nearFs[0], fsF: A.nearFs[1], noIdle: true },
        legL: { f: [150, 0], bend: 1, kneel: true }, legR: { f: [110, 0], bend: 1, kneel: true },
        head: { dx: -4 - 4 * press, dy: 4 + 6 * press, ex: { yaw: -0.16, pitch: 0.2 + 0.1 * press + 0.04 * qs, roll: -0.1 - 0.12 * press, browIn: 1, browUp: 0.8 - 0.2 * press,
            squint: 0.6 + 0.3 * press + 0.1 * qs, blink: press > 0.6 ? 0.85 : 0, tear: 1, stream: 0.6, frown: 0.55, press: 0.3 + 0.2 * qs, jaw: 0.05 + 0.12 * qs,
            lookX: -0.4, lookY: 0.65, fixGaze: true } } };
};
// static figures: the prince and the servants, painted once under each camera
XE.cached = (key, cam, fn) => W4.cache('XE_' + key + cam.key, W, H, x => { cam.xf(x); fn(x); });
// ---------------------------------------------------------------- the scene under one camera
// cam: { key, xf (base framing), pre (the push transform, screen), rs, servants } ; T master time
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
    // the servants in the doorway (wide only): painted once
    if (cam.servants) draw(XE.cached('serv', cam, x => QT.drawServants(x, 11.3)));
    // Pharaoh and the queen (both kneel behind the bed): layers of their own, on twos (XE.figs)
    const F = XE.figs(Math.floor(T * 30 + 1e-6) / 30, cam), lay = (c, D) => { ctx.save(); ctx.setTransform(pre); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, 0, 0, D.w, D.h, 0, 0, W, H); ctx.restore(); };
    lay(F.Pc, F.DP); lay(F.Qc, F.DQ); if (F.Qf) lay(F.Qf, F.DQf);
    // the deep shadow under the bed, then the bed, the headrest, the pad and the prince (cached)
    ctx.save(); ctx.setTransform(pre); cam.xf(ctx);
    { const Bd = QT.BED; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.filter = `blur(${8 * P4.dev(ctx).s}px)`; ctx.fillStyle = 'rgba(6,6,16,0.96)';
      ctx.beginPath(); ctx.moveTo(Bd.x0 - 6, Bd.rail - 4); ctx.lineTo(Bd.x1 + 10, Bd.rail - 4); ctx.lineTo(Bd.x1 + 40, Bd.floorN + 10); ctx.lineTo(Bd.x0 - 40, Bd.floorN + 10); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.restore();
    draw(XE.cached('bed', cam, x => { QT.royalBed(x); QT.headrest(x, 818, QT.BED.near - 4, QT.GM.Lw, 0.95); QT.pad(x, QT.GM.Lw); QT.drawBoy(x, 58, XE.JB); }));
    // their arms and hands again, over the prince: his (and his bowed head once he has given way), then hers
    lay(F.Po, F.DP); if (F.Pf) lay(F.Pf, F.DPf); lay(F.Qo, F.DQ);
    ctx.save(); ctx.setTransform(pre); cam.xf(ctx);
    // contact shadows where their hands lie on him (soft, multiply)
    for (const p of F.contacts) P4.contact(ctx, p[0], p[1] + 6, 40, 16, 0.32, '#1a1020');
    // a tear falls from Pharaoh's face onto the back of his hand (the insert)
    if (cam.tear) { const u = (T - XE.R.tear) / 0.2; if (u > 0 && u < 1.6) { const hp = F.tearAt; if (hp) { const y0 = hp[1] - 200, yy = lerp(y0, hp[1], Math.min(1, u * u));
        ctx.save(); ctx.globalCompositeOperation = 'screen'; if (u < 1) { ctx.fillStyle = 'rgba(220,230,255,0.85)'; ctx.beginPath(); ctx.ellipse(hp[0], yy, 2.6, 4.2, 0, 0, TAU); ctx.fill(); }
          else { const v = u - 1; ctx.fillStyle = `rgba(230,236,255,${0.7 * (1 - v / 0.6)})`; ctx.beginPath(); ctx.ellipse(hp[0], hp[1], 3 + 8 * v, 1.6 + 2 * v, 0, 0, TAU); ctx.fill(); }
          ctx.restore(); } } }
    // flames (live), the gutter of the right lamp as he gives way, warm key from the right and cool from the left
    QT.lampFlame(ctx, [R.lampR[0] + 6, R.lampR[1] - R.lampR[2] - 2], T, 5, 0.65 + 0.35 * lampR, T >= XE.R.drop ? -1.4 * Math.exp(-(T - XE.R.drop) / 0.4) : 0, 1.15);
    if (lampL > 0) QT.lampFlame(ctx, [R.lampL[0] + 6, R.lampL[1] - R.lampL[2] - 2], T, 9, lampL, 0, 1.0);
    if (gut > 0.01) P4.light(ctx, R.lampR[0], R.lampR[1] - R.lampR[2], 900, '#2a3060', 0.55 * gut, 'multiply');
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, 'rgba(60,80,160,0.35)'], [0.6, 'rgba(255,170,90,0.0)'], [1, `rgba(255,170,90,${0.35 * lampR})`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
    return { L, F };
};
// a figure's arms and hands, cut from its own layer (src) through a mask of their outlines into dst; setT(x) sets the
// layer's framing; extra(mx, K) adds more of the figure to the mask (in figure space)
XE.overArms = function (dst, src, R, pose, base, setT, extra, parts) {
    const mx = dst.getContext('2d'); mx.setTransform(1, 0, 0, 1, 0, 0); mx.globalCompositeOperation = 'source-over'; mx.clearRect(0, 0, dst.width, dst.height);
    setT(mx); mx.translate(base[0], base[1]); mx.scale(base[2], base[2]); mx.fillStyle = '#000'; mx.strokeStyle = '#000'; mx.lineCap = 'round'; mx.lineJoin = 'round';
    const D = R.K.D;
    for (const k of ['L', 'R']) { const A = R.arms[k], sd = k === 'L' ? -1 : 1, arm = pose['arm' + k];
        if (!parts || parts[k] !== 'hand') { mx.lineWidth = 5; const ap = HU.armPath(A, D, sd); mx.fill(ap); mx.stroke(ap); }
        mx.lineWidth = 7; for (const hp of HU.handGeo(A.Wr, A.ang, -sd * (arm.flip ? -1 : 1), arm.hand || 'relax', D.hand).paths) { mx.fill(hp); mx.stroke(hp); } }
    if (extra) extra(mx, R.K);
    mx.setTransform(1, 0, 0, 1, 0, 0); mx.globalCompositeOperation = 'source-in'; mx.drawImage(src, 0, 0); mx.globalCompositeOperation = 'source-over';
};
// the two figures under one framing, drawn on twos (the quantised time Tq: a pure function of it, so any render order
// gives the same frame), in the base framing; each figure at its own resolution (cam.rsP / cam.rsQ): the one the shot
// is about at (nearly) full resolution, the other one, half out of frame, softer (a shallow focus, and half the cost).
// Both kneel behind the bed: Pharaoh's legs are never seen (noLegs); the queen's only in the wide
XE.figs = function (Tq, cam) {
    const key = cam.key + Math.round(Tq * 30), M = XE.memo || (XE.memo = {});
    if (M.key === key) return M;
    const mk = rs => ({ rs, w: Math.round(W * rs), h: Math.round(H * rs), setT: x => { x.setTransform(rs, 0, 0, rs, 0, 0); cam.xf(x); } });
    const DP = mk(cam.rsP || cam.rs || 1), DQ = mk(cam.rsQ || cam.rs || 1);
    const fresh = (k, D) => { const c = pooled('XEf' + k, D.w, D.h), x = c.getContext('2d'); D.setT(x); return [c, x]; };
    const L = XE.phLife(Tq), B = XE.phBase(L);
    const [Pc, px] = fresh('p', DP);
    const lv = LIVE.pose(XE.phPoseFn, Tq, { seed: 3.1, P: C4.pharaoh, still: 0.35, gaze: false, blinkK: 0 });
    const PR = HU.draw(px, B.x, B.y, B.s, C4.pharaoh, lv.pose, QT.GL.Lt, Tq, { L: QT.GL.L, wind: lv.cloth, noLegs: true, noHead: !!cam.fP });
    const [Qc, qx] = fresh('q', DQ);
    const lq = LIVE.pose(XE.qPoseFn, Tq, { seed: 5.3, P: C4.takhat, still: 0.3, gaze: false });
    const QR = HU.draw(qx, XE.QX, XE.QY, XE.QS, C4.takhat, lq.pose, QT.GL.Lt, Tq, { L: QT.GL.L, wind: lq.cloth, noLegs: cam.key !== 'W', noHead: !!cam.fQ });
    // the face of the figure the shot is about, painted at its own (higher) resolution over a softer body
    const faceL = (k, D, R, pose, P, base) => { const [c, x] = fresh(k, D), K = R.K, ex = Object.assign({}, (HU.pose(pose).head || {}).ex || {}); ex.roll = (ex.roll || 0) + K.neckAng * 0.6;
        x.translate(base[0], base[1]); x.scale(base[2], base[2]); ttFace(x, K.face.eye[0], K.face.eye[1], K.face.hk, P, ex, QT.GL.Lt, Tq, { bust: false }); return c; };
    const DPf = cam.fP ? mk(cam.fP) : null, DQf = cam.fQ ? mk(cam.fQ) : null;
    const Pf = DPf ? faceL('pf', DPf, PR, lv.pose, C4.pharaoh, [B.x, B.y, B.s]) : null, Qf = DQf ? faceL('qf', DQf, QR, lq.pose, C4.takhat, [XE.QX, XE.QY, XE.QS]) : null;
    const Po = pooled('XEfpo', DP.w, DP.h), Qo = pooled('XEfqo', DQ.w, DQ.h);
    XE.overArms(Po, Pc, PR, lv.pose, [B.x, B.y, B.s], DP.setT, L.drop > 0.02 && !Pf ? (mx, K) => { const hc = P4.v(K.face.brow, K.face.chin, 0.4);
        mx.beginPath(); mx.arc(hc[0], hc[1] - 10, 128, 0, TAU); mx.fill(); mx.lineWidth = 150; mx.beginPath(); mx.moveTo(hc[0], hc[1]); mx.lineTo(K.neck0[0], K.neck0[1]); mx.stroke(); } : null);
    // once he has given way, his face is painted again over the fallen lappets
    if (L.drop > 0.02 && !Pf) { const K = PR.K, ex = Object.assign({}, lv.pose.head.ex), ox = Po.getContext('2d'); ex.roll = (ex.roll || 0) + K.neckAng * 0.6;
        ox.save(); DP.setT(ox); ox.translate(B.x, B.y); ox.scale(B.s, B.s); ttFace(ox, K.face.eye[0], K.face.eye[1], K.face.hk, C4.pharaoh, ex, QT.GL.Lt, Tq, { bust: false }); ox.restore(); }
    XE.overArms(Qo, Qc, QR, lq.pose, [XE.QX, XE.QY, XE.QS], DQ.setT, null, { L: 'hand' });
    const toP = q => [B.x + B.s * q[0], B.y + B.s * q[1]], toQ = q => [XE.QX + XE.QS * q[0], XE.QY + XE.QS * q[1]];
    const contacts = [toP(PR.arms.L.Wr), toP(PR.arms.R.Wr), toQ(QR.arms.L.Wr), toQ(QR.arms.R.Wr)];
    const tearAt = toP(P4.add(PR.arms.R.Wr, [Math.sin(PR.arms.R.ang) * -30, Math.cos(PR.arms.R.ang) * 30]));
    return Object.assign(M, { key, DP, DQ, DPf, DQf, Pc, Qc, Po, Qo, Pf, Qf, PR, QR, L, contacts, tearAt, toP, toQ });
};
// ---------------------------------------------------------------- X3: the bedchamber, wide, on the boom
XE.camW = { key: 'W', servants: true, xf: x => { x.translate(540, 960); x.scale(1.14, 1.14); x.translate(-528, -968); } };
XE.shotX3 = function (ctx, T, lt) {
    // held wide; a small drift right toward the bed as the shoulders heave
    const u = easeInOut(clamp(lt / 0.9), 2), z = 1 + 0.025 * u, dx = -10 * u;
    ctx.save(); ctx.translate(540 + dx, 900); ctx.scale(z, z); ctx.translate(-540, -900);
    XE.camW.pre = ctx.getTransform();
    XE.royal(ctx, T, XE.camW);
    ctx.restore();
    // the moonlit cut on the boom: a cool breath of light
    if (lt < 0.4) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(150,170,255,${0.16 * Math.exp(-lt / 0.1)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
};
// ---------------------------------------------------------------- X3h: the hands (insert)
XE.camH = { key: 'H', rsP: 0.78, rsQ: 0.5, tear: true, xf: x => { x.translate(540, 840); x.scale(4.7, 4.7); x.translate(-655, -1082); } };
XE.shotX3h = function (ctx, T, lt) {
    // the grip closes on the clap: the camera eases in with it (a few pixels), and settles
    const g = QT.hit([XE.R.grip], T, 0.3, 0.06), u = easeInOut(clamp(lt / 0.9), 2), z = 1 + 0.03 * u;
    ctx.save(); ctx.translate(540, 900 + 3 * g); ctx.scale(z, z); ctx.translate(-540, -900);
    XE.camH.pre = ctx.getTransform();
    XE.royal(ctx, T, XE.camH);
    ctx.restore();
};
// ---------------------------------------------------------------- X4: the queen and her son, close
XE.camQ = { key: 'Q', rsQ: 0.7, fQ: 1, rsP: 0.5, xf: x => { x.translate(540, 780); x.scale(3.4, 3.4); x.translate(-800, -945); } };
XE.shotX4 = function (ctx, T, lt) {
    // a slow drift down-left with her as she presses closer (motivated by her movement), held after
    const u = easeInOut(clamp(lt / 0.6), 2), z = 1 + 0.02 * u;
    ctx.save(); ctx.translate(540 + 10 * u, 820 - 12 * u); ctx.scale(z, z); ctx.translate(-540, -820);
    XE.camQ.pre = ctx.getTransform();
    XE.royal(ctx, T, XE.camQ);
    ctx.restore();
};
// ---------------------------------------------------------------- X4p: Pharaoh, close; he folds down over the hands
XE.camP = { key: 'P', rsP: 0.7, fP: 1, rsQ: 0.55, xf: x => { x.translate(540, 760); x.scale(2.6, 2.6); x.translate(-640, -840); } };
XE.shotX4p = function (ctx, T, lt) {
    // held on his face while it breaks; on the clap the camera tilts down with him, onto the joined hands
    const d = easeInOut(clamp((T - XE.R.drop + 0.04) / 0.5), 2), z = 1 + 0.015 * smooth(clamp(lt / 0.5));
    ctx.save(); ctx.translate(540 - 40 * d, 760 - 300 * d); ctx.scale(z, z); ctx.translate(-540, -760);
    XE.camP.pre = ctx.getTransform();
    XE.royal(ctx, T, XE.camP);
    ctx.restore();
    // the very end of the firstborn: the room sinks a little toward the dawn of the Exodus cut
    const k = smooth(clamp((T - 60.7) / 0.196)); if (k > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(4,4,14,${0.3 * k})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
};

F5.shot(XE.T.a, XE.T.b1, XE.shotX1a, Object.assign({}, XE.post, { grade: 'rgba(30,40,100,0.12)' }));
F5.shot(XE.T.b1, XE.T.x2, XE.shotX1b, Object.assign({}, XE.post, { grade: 'rgba(30,40,100,0.12)' }));
F5.shot(XE.T.x2, XE.T.x2b, XE.shotX2a, Object.assign({}, XE.post, { grade: 'rgba(30,40,110,0.16)' }));
F5.shot(XE.T.x2b, XE.T.x3, XE.shotX2b, Object.assign({}, XE.post, { grade: 'rgba(30,40,110,0.14)', vig: 0.66 }));
F5.shot(XE.T.x3, XE.T.x3h, XE.shotX3, XE.post);
F5.shot(XE.T.x3h, XE.T.x4, XE.shotX3h, Object.assign({}, XE.post, { vig: 0.7 }));
F5.shot(XE.T.x4, XE.T.x4p, XE.shotX4, Object.assign({}, XE.post, { vig: 0.66 }));
F5.shot(XE.T.x4p, XE.T.b, XE.shotX4p, Object.assign({}, XE.post, { vig: 0.68 }));
