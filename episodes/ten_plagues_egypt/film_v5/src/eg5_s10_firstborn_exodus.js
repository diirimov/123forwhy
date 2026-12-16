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

// ================================================================ the royal bedchamber (X3, X4)
// one continuous action in master time across the cut 58.657
XE.R = { sobs: [57.761, 59.552, 60.0, 60.672], closeE: 59.105, pre: 60.17, drop: 60.448, lampOut: 58.209, reach: 58.209, toBack: 60.25 };
XE.phLife = function (T) {
    const R = XE.R, sob = QT.hit(R.sobs, T, 0.22, 0.02), drop = easeOut(clamp((T - R.drop) / 0.34), 2.2);
    const pre = smooth(clamp((T - R.pre) / 0.26)) * (1 - drop), closeE = smooth(clamp((T - R.closeE) / 0.2));
    return { sob, drop, pre, closeE };
};
XE.PHX = 500;
XE.PHP = { hipY: -150, lean: 0.3, bend: 0.4 };          // Pharaoh kneels close to his son (V4: 548), so his arms bend over the bed instead of reaching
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
        armL: { w: () => F(P4.add(J, A.farOff)), pin: true, hand: 'cup', bend: A.farBend, front: true, ha: 0.32, noIdle: true },
        armR: { w: () => F(P4.add(J, A.nearOff)), pin: true, hand: L.drop > 0.3 ? 'grip' : 'cup', bend: A.nearBend, front: true, ha: -0.22, noIdle: true },
        head: { dx: 4, dy: 4 * sb, ex: { yaw: 0.34 - 0.06 * d, pitch, roll: 0.03 * sb, browIn: 1, browUp: 0.85 + 0.15 * pr - 0.3 * d,
            squint: Math.min(1, lerp(0.32, 0.92, Math.max(L.closeE, d)) + 0.12 * sb) * (1 - 0.35 * pr), blink: L.drop > 0.5 ? 1 : 0,
            tear: 1, stream: 0.5 + 0.3 * L.closeE + 0.2 * d, frown: 0.7, jaw: (0.12 + 0.2 * sb) * (1 - pr) + 0.42 * pr - 0.08 * d, press: 0.25 * d,
            lookX: 0.45, lookY: 0.65 - 0.4 * pr, cheek: 0.2 + 0.2 * pr, fixGaze: L.closeE > 0.5 } } };
};
// the queen kneels at the head of the bed, close to him. X3: her near hand on her son's head, her far hand at her
// mouth; on the doum (58.209) she lays the far hand on her husband's shoulder and leans to him; as he gives way
// (60.25) it slides down across his back and she bows her head toward his
XE.QX = 902; XE.QY = 1244; XE.QS = 0.86;
XE.Q = { headHand: [852, 1004] };
XE.qPoseFn = function (T, phK) {
    const L = XE.phLife(T), X = XE.QX, Y = XE.QY, S = XE.QS, F = p => [(p[0] - X) / S, (p[1] - Y) / S];
    const reach = easeInOut(clamp((T - XE.R.reach + 0.06) / 0.5), 2.2), back = easeInOut(clamp((T - XE.R.toBack) / 0.55), 2);
    const sway = QT.hit([58.209], T, 0.35, 0.02), sh = 0.5 + 0.5 * Math.sin(T * 7.1);
    const stroke = Math.sin(T * 2.4) * 5;
    // the far hand: mouth → his near shoulder → down across his back (from his skeleton when known)
    const shT = phK ? phK.toRoom(P4.v(phK.K.S.shR, phK.arms.R.E, 0.5)) : [700, 840];
    const backT = phK ? phK.toRoom(P4.add(phK.K.neck0, [-40, 26])) : [660, 900];
    // the hand travels on a little arc (it lifts before it lands) instead of a straight line
    const farW = K => { const m = P4.add(K.face.mouth, [4, 14]), tgt = F(P4.add(P4.v(shT, backT, back), [6, -6])), u = reach;
        const p = P4.v(m, tgt, u); return [p[0], p[1] - 46 * Math.sin(Math.PI * u)]; };
    return { fd: -1, yaw: -0.34, hipY: -204, x: -14 * reach - 10 * back, lean: 0.3 + 0.08 * sway + 0.14 * reach + 0.1 * back, bend: 0.22 + 0.08 * reach + 0.06 * back,
        breath: 0.35 + 0.3 * sh, shrug: 0.25 * sh + 0.3 * sway - 0.1 * reach,
        armL: { w: farW, pin: true, hand: HU.handBlend('cover', 'open', reach), bend: reach > 0.5 ? -1 : 1, front: true, fsU: lerp(0.62, 1, reach), fsF: lerp(0.86, 1, reach), ha: lerp(0.1, 0.5, reach), noIdle: true },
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
    // Pharaoh, into his own layer (his forearms and hands are laid again over his son, from the same pixels)
    const B = XE.phBase(L), [Pc, px] = QT.layer('XEp', ctx); px.setTransform(pre); cam.xf(px);
    const lv = LIVE.pose(XE.phPoseFn, T, { seed: 3.1, P: C4.pharaoh, still: 0.35, gaze: false, blinkK: 0 });
    const PR = HU.draw(px, B.x, B.y, B.s, C4.pharaoh, lv.pose, QT.GL.Lt, T, { L: QT.GL.L, wind: lv.cloth });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Pc, 0, 0); ctx.restore();
    const phK = { K: PR.K, arms: PR.arms, toRoom: q => [B.x + B.s * q[0], B.y + B.s * q[1]] };
    // the queen
    ctx.save(); ctx.setTransform(pre); cam.xf(ctx);
    HU.drawLive(ctx, XE.QX, XE.QY, XE.QS, C4.takhat, t => XE.qPoseFn(t, phK), QT.GL.Lt, T, { L: QT.GL.L, live: { seed: 5.3, still: 0.3, gaze: false } });
    // the deep shadow under the bed, then the bed, the headrest, the pad (cached), the prince (cached)
    { const Bd = QT.BED; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.filter = `blur(${8 * P4.dev(ctx).s}px)`; ctx.fillStyle = 'rgba(6,6,16,0.96)';
      ctx.beginPath(); ctx.moveTo(Bd.x0 - 6, Bd.rail - 4); ctx.lineTo(Bd.x1 + 10, Bd.rail - 4); ctx.lineTo(Bd.x1 + 40, Bd.floorN + 10); ctx.lineTo(Bd.x0 - 40, Bd.floorN + 10); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.restore();
    draw(XE.cached('bed', cam, x => { QT.royalBed(x); QT.headrest(x, 818, QT.BED.near - 4, QT.GM.Lw, 0.95); QT.pad(x, QT.GM.Lw); QT.drawBoy(x, 58, XE.JB); }));
    // Pharaoh's forearms and hands over his son (and, once he has given way, his head on them): from his layer,
    // through a mask of his own arm outlines and hands
    { const mc = pooled('XEm', W, H), mx = mc.getContext('2d'); mx.setTransform(1, 0, 0, 1, 0, 0); mx.globalCompositeOperation = 'source-over'; mx.clearRect(0, 0, W, H);
      mx.setTransform(pre); cam.xf(mx); mx.translate(B.x, B.y); mx.scale(B.s, B.s); mx.fillStyle = '#000'; mx.strokeStyle = '#000'; mx.lineCap = 'round'; mx.lineJoin = 'round';
      const D = PR.K.D;
      for (const k of ['L', 'R']) { const A = PR.arms[k], sd = k === 'L' ? -1 : 1, arm = lv.pose['arm' + k];
          mx.save(); mx.clip(XE.halfPlane(A.E, A.S0, 0.45)); mx.fill(HU.armPath(A, D, sd)); mx.restore();
          // the hand's own outline (grown by a stroke for its ink line), never a disc that would lift the kilt with it
          mx.lineWidth = 7; for (const hp of HU.handGeo(A.Wr, A.ang, -sd * (arm.flip ? -1 : 1), arm.hand || 'relax', D.hand).paths) { mx.fill(hp); mx.stroke(hp); } }
      if (L.drop > 0.02) { const K = PR.K, hc = P4.v(K.face.brow, K.face.chin, 0.4); mx.beginPath(); mx.arc(hc[0], hc[1] - 10, 128, 0, TAU); mx.fill(); mx.lineWidth = 150; mx.beginPath(); mx.moveTo(hc[0], hc[1]); mx.lineTo(K.neck0[0], K.neck0[1]); mx.stroke(); }
      mx.setTransform(1, 0, 0, 1, 0, 0); mx.globalCompositeOperation = 'source-in'; mx.drawImage(Pc, 0, 0); mx.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(mc, 0, 0); ctx.restore(); }
    ctx.save(); ctx.setTransform(pre); cam.xf(ctx);
    if (L.drop > 0.02) { const K = PR.K, ex = Object.assign({}, lv.pose.head.ex); ex.roll = (ex.roll || 0) + K.neckAng * 0.6;
      ctx.save(); ctx.translate(B.x, B.y); ctx.scale(B.s, B.s); ttFace(ctx, K.face.eye[0], K.face.eye[1], K.face.hk, C4.pharaoh, ex, QT.GL.Lt, T, { bust: false }); ctx.restore(); }
    // flames (live), the gutter of the right lamp as he gives way, warm key from the right and cool from the left
    QT.lampFlame(ctx, [R.lampR[0] + 6, R.lampR[1] - R.lampR[2] - 2], T, 5, 0.65 + 0.35 * lampR, T >= XE.R.drop ? -1.4 * Math.exp(-(T - XE.R.drop) / 0.4) : 0, 1.15);
    if (lampL > 0) QT.lampFlame(ctx, [R.lampL[0] + 6, R.lampL[1] - R.lampL[2] - 2], T, 9, lampL, 0, 1.0);
    if (gut > 0.01) P4.light(ctx, R.lampR[0], R.lampR[1] - R.lampR[2], 900, '#2a3060', 0.55 * gut, 'multiply');
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, 'rgba(60,80,160,0.35)'], [0.6, 'rgba(255,170,90,0.0)'], [1, `rgba(255,170,90,${0.35 * lampR})`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
    return { L, PR };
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
XE.camC = { key: 'C', xf: x => { x.translate(540, 900); x.scale(1.86, 1.86); x.translate(-718, -952); } };
XE.shotX4 = function (ctx, T, lt) {
    const z = 1 + 0.035 * smooth(clamp(lt / 2.2)), fd = easeInOut(clamp((T - XE.R.drop + 0.1) / 0.6), 2);
    ctx.save(); ctx.translate(540 - 18 * fd, 900 + 22 * fd); ctx.scale(z, z); ctx.translate(-540, -900);
    XE.camC.pre = ctx.getTransform();
    XE.royal(ctx, T, XE.camC);
    ctx.restore();
    // the very end of the firstborn: the room sinks a little toward the dawn of the Exodus cut
    const k = smooth(clamp((T - 60.7) / 0.196)); if (k > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(4,4,14,${0.25 * k})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
};

F5.shot(XE.T.x3, XE.T.x4, XE.shotX3, XE.post);
F5.shot(XE.T.x4, XE.T.b, XE.shotX4, Object.assign({}, XE.post, { vig: 0.66 }));
