// ============================================================================
// STOCKHOLM SYNDROME — 1973 · full film V3, section E (15.0 – 21.8182 s, bars 9–12): CAPTIVITY
// Thursday 23 August 1973, the afternoon: the gunman phones his demands through to the police from the counter (money,
// a car, weapons, and that they bring his friend from prison); the police bring the friend; the four hostages are
// herded out of the bright public hall into the vault; inside, the fear plain on every face; the stop: four lives in
// his hands.
//   E1  15.000 – 16.364  the hall, long lens from the customer side: the gunman (left) has the four against the
//                        counter front with the SMG, hands going up on the kicks (Sven 15.45, Elin 15.9), Maj clutching
//                        her collar, Karin shaking; the panic's debris on the floor (post, rope, papers, a handbag)
//   E2  16.364 – 17.727  low-angle MCU: the demands into the telephone on the brass 3+3+2: the gun jerks and he barks
//                        on every stab, the aviators flaring
//   E3  17.727 – 19.546  the hall toward the doors: two constables in navy and peaked caps stop outside; the partner
//                        walks in on the kicks, the camera backing before him; he looks the place over, finds the
//                        hostages (19.1), a nod (19.3)
//   E5  19.546 – 20.909  inside the vault: the gunman (foreground left) holds the four against the wall, the round door
//                        open on the warm hall with the partner out there; on 20.0 the gun jerks; from 20.454 the
//                        partner swings the door to, the warm light dying to a slit (the door lands 20.86, rebounds)
//   E6  20.909 – 21.364  Karin close, three-quarters: fist pressed to her lips, the other hand flat on her chest, both
//                        trembling, short breath; eyes on the door, then back to him (21.2)
//   E7  21.364 – 21.818  STOP (the heartbeat alone): one held frame (everything at 21.3636): the gunman in the
//                        foreground with the gun on the four, the shut door behind; drained of colour, a small push and
//                        the edges darkening on each heartbeat (21.364, 21.528)
// Captions (ss_main.js): 15.0–15.62 tail, 16.55–19.95, 20.2–23.0; every cut is at least 0.18 s from a caption edge.
// ============================================================================
'use strict';
ssSection(15.0, 21.8182, 'E');
const SE_T = { a: 15.0, b: 16.3636, c: 17.7273, d: 18.6364, e: 19.5455, f: 20.9091, g: 21.3636, h: 21.8182 };
const SE_BR = [16.3636, 16.7144, 17.0456, 17.2727, 17.6235, 17.9544, 20.0];   // the brass stabs (the demands)

// ---------------------------------------------------------------- helpers
// the head centre of a full cvFig2 figure placed with sDFigAt (cvFig2 draws the face at its feet minus S.low)
function sEHead(Q, P, fo) { const S = cvFig2Solve(P, fo); return [Q.F.x, Q.F.y - S.low * Q.s]; }
// a knee-length skirt over a full figure's thighs (cvFig2 draws trousers; the legs are then sheer stockings):
// from the hips, flaring a little, its hem below the knees; lit from Lt.x, two soft folds, an inked edge
function sESkirt(ctx, Q, P, fo, Lt, c0, o = {}) {
    // a straight 70s skirt to just below the knee, continuing the torso's own skirt top (blouse70 paints waist to hip
    // in P.skirt) at the full width of the hips, so the blouse is tucked into one garment: hips, side seams, two soft
    // folds, a turned hem; o.avoid: [[elbow, wrist, r]] capsules (screen px) kept clear for an arm hanging over it
    const S = cvFig2Solve(P, fo), s = Q.s, M = p => [Q.F.x + p[0] * s, Q.F.y - S.low * s + p[1] * s], L = S.legs[-1], R = S.legs[1], lx = Lt.x ?? 0.5;
    const c = Math.cos(clamp(fo.bodyYaw ?? 0, -0.6, 0.6) * 0.9), hc = (L.H[0] + R.H[0]) / 2, kc = (L.K[0] + R.K[0]) / 2, yH = (L.H[1] + R.H[1]) / 2, yK = (L.K[1] + R.K[1]) / 2 + (o.drop ?? 70);
    // tucked (blouse70: the skirt rises to the waistband over the torso's own skirt top) or under a cardigan's hem
    const tuck = P.top === 'blouse70', yT = yH - (o.top ?? (tuck ? 318 : 45)), wT = (tuck ? 206 : 240) * c, wHp = 252 * c, yHp = yH - 80;
    const wK = Math.max(222 * c, (R.K[0] - L.K[0]) / 2 + 78);
    const tL = M([hc - wT, yT]), tR = M([hc + wT, yT]), bL = M([hc - wHp - 8, yHp]), bR = M([hc + wHp + 8, yHp]), kL = M([kc - wK, yK]), kR = M([kc + wK, yK - 6]), mid = M([kc, yK + 18]);
    const outline = () => { ctx.beginPath(); ctx.moveTo(tL[0], tL[1]); ctx.quadraticCurveTo((tL[0] + tR[0]) / 2, tL[1] + 6 * s, tR[0], tR[1]); ctx.quadraticCurveTo(bR[0] + 4 * s, (tR[1] + bR[1]) / 2, bR[0], bR[1]); ctx.quadraticCurveTo(bR[0] + 2 * s, (bR[1] + kR[1]) / 2, kR[0], kR[1]); ctx.quadraticCurveTo(mid[0], mid[1], kL[0], kL[1]); ctx.quadraticCurveTo(bL[0] - 2 * s, (bL[1] + kL[1]) / 2, bL[0], bL[1]); ctx.quadraticCurveTo(bL[0] - 4 * s, (tL[1] + bL[1]) / 2, tL[0], tL[1]); ctx.closePath(); };
    ctx.save();
    if (o.avoid && o.avoid.length) { ctx.beginPath(); ctx.rect(-4000, -4000, 9000, 9000); for (const [A, B, r] of o.avoid) { const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * r, ny = dx / l * r; ctx.moveTo(A[0] + nx, A[1] + ny); ctx.lineTo(B[0] + nx, B[1] + ny); ctx.arc(B[0], B[1], r, Math.atan2(ny, nx), Math.atan2(ny, nx) - Math.PI, true); ctx.lineTo(A[0] - nx, A[1] - ny); ctx.arc(A[0], A[1], r, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) - Math.PI, true); ctx.closePath(); } ctx.clip('evenodd'); }
    // a soft shadow the hem throws on the legs
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.filter = `blur(${Math.max(1, 9 * s).toFixed(1)}px)`; ctx.fillStyle = 'rgba(70,50,50,0.55)'; ctx.beginPath(); ctx.ellipse(mid[0], mid[1] + 14 * s, Math.abs(kR[0] - kL[0]) * 0.46, 26 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
    outline();
    const lit = lx < 0, dk = '#06080e', ky = Lt.key || '#fff';
    ctx.fillStyle = lg(ctx, kL[0], 0, kR[0], 0, [[0, col(mix(c0, lit ? ky : dk, lit ? 0.14 : 0.42))], [0.22, col(mix(c0, lit ? ky : dk, lit ? 0.06 : 0.12))], [0.55, col(c0)], [0.85, col(mix(c0, lit ? dk : ky, lit ? 0.14 : 0.05))], [1, col(mix(c0, lit ? dk : ky, lit ? 0.45 : 0.14))]]); ctx.fill();
    ctx.save(); ctx.clip();
    // under the seat and toward the hem a little darker (the cloth turns under the knees)
    ctx.fillStyle = lg(ctx, 0, tL[1], 0, mid[1], [[0, 'rgba(0,0,0,0.12)'], [0.25, 'rgba(0,0,0,0)'], [0.85, 'rgba(0,0,0,0.06)'], [1, 'rgba(0,0,0,0.2)']]); ctx.fillRect(kL[0] - 200 * s, tL[1] - 10, Math.abs(kR[0] - kL[0]) + 400 * s, mid[1] - tL[1] + 40);
    if (tuck) { ctx.fillStyle = col(_dk(c0, 0.3)); ctx.beginPath(); ctx.moveTo(tL[0], tL[1]); ctx.quadraticCurveTo((tL[0] + tR[0]) / 2, tL[1] + 6 * s, tR[0], tR[1]); const e1 = M([hc + wT + 2, yT + 34]), e0 = M([hc - wT - 2, yT + 34]); ctx.lineTo(e1[0], e1[1]); ctx.quadraticCurveTo((e0[0] + e1[0]) / 2, e1[1] + 6 * s, e0[0], e0[1]); ctx.closePath(); ctx.fill();
        const bk = M([hc + wT * 0.55, yT + 17]); ctx.fillStyle = '#c8a050'; ctx.fillRect(bk[0] - 7 * s, bk[1] - 8 * s, 14 * s, 16 * s); }
    // the side seams, near the silhouette, following it
    ctx.lineWidth = Math.max(1, 3.2 * s); ctx.strokeStyle = col(_dk(c0, 0.5), 0.55);
    for (const sd of [-1, 1]) { const a = M([hc + sd * (wT - 20), yT + 36]), b = M([hc + sd * (wHp - 6), yHp]), e = M([kc + sd * (wK - 20), yK - 4]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], e[0], e[1]); ctx.stroke(); }
    // two soft folds from the hips, and the front darts
    ctx.lineWidth = Math.max(1, 5 * s); ctx.strokeStyle = col(_dk(c0, 0.35), 0.35);
    for (const u of [-0.32, 0.3]) { const a = M([hc + u * wHp, yHp]), b = M([kc + u * wK * 1.15, yK - 10]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + 6 * s, (a[1] + b[1]) / 2, b[0], b[1]); ctx.stroke(); }
    ctx.lineWidth = Math.max(1, 2.5 * s); ctx.strokeStyle = col(_dk(c0, 0.45), 0.4);
    for (const u of [-0.45, 0.45]) { const a = M([hc + u * wT, yT + 34]), b = M([hc + u * wT * 0.97, yT + 130]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    // the turned hem: a band just above the edge, a light catch on its fold
    ctx.lineWidth = Math.max(1, 2.5 * s); ctx.strokeStyle = col(_dk(c0, 0.4), 0.5); { const a = M([kc - wK + 6, yK - 26]), b = M([kc + wK - 6, yK - 32]), m = M([kc, yK - 8]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(30,14,10,0.75)'; ctx.lineWidth = Math.max(1, 3.5 * s); ctx.lineJoin = 'round'; outline(); ctx.stroke();
    ctx.restore();
}
// the skirted figure needs its torso's skirt top in the same cloth
const sESkirtP = (P, c0) => P.skirt === c0 ? P : Object.assign({}, P, { skirt: c0 });
// the SMG gripped in the screen-left hand (the gunman's right): a fist round the pistol grip, the gun under it
function sEGripArm(P, Lt, w, elbow, rot, gsc, o = {}) {
    return { w, elbow, hand: { pose: 'fist', roll: 1.25 }, handFn: (c, q) => { const BB = o.base || CV2_BASE, M = c.getTransform(), p_ = BB.inverse().transformPoint(M.transformPoint(new DOMPoint(q.wx + q.fwdx * 40, q.wy + q.fwdy * 40))), Gp = [p_.x, p_.y]; c.setTransform(BB); sDSmg(c, Gp[0], Gp[1], gsc, rot, Lt, { box: true, magK: o.magK ?? 0.8 }); c.setTransform(M);
        return cvHand2(c, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2 + 0.25, -1, P.skin, Lt, { pose: 'fist', roll: 1.25, size: 1.08 }); } };
}
// a telephone handset held at the ear by the screen-right hand: earpiece e, mouthpiece m, the cord down to the set
function sEPhoneArm(P, Lt, e, m, w, elbow, set, s, t, o = {}) {
    return { w, elbow, hand: { pose: 'hold', roll: 1.2 }, handFn: (c, q) => { const M = c.getTransform(); if (o.cap) { o.cap.M = M; o.cap.q = q; } c.setTransform(o.base || CV2_BASE); sBHandset(c, e, m, set, s, t, o.col || '#2a2624'); c.setTransform(M);
        return cvHand2(c, q.wx, q.wy, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, 1, P.skin, Lt, { pose: 'hold', roll: 1.2, size: o.size ?? 0.95 }); } };
}
// a brass stab envelope: 0 before, a fast rise (anticipation is in the caller), a decay
function sEStab(t, dec = 0.16) { let v = 0; for (const b of SE_BR) { const d = t - b; if (d >= -0.03 && d < 0.6) v = Math.max(v, d < 0.025 ? clamp((d + 0.03) / 0.055) : Math.exp(-(d - 0.025) / dec)); } return v; }
// the four, as they are on the first afternoon
const sEP = name => ssV3Cast(name, 15.5);
// a hostage standing, full length, hands up (o.up 0..1 from hanging to raised, elbows out, palms to him), shaking;
// o.mouth: the screen-right hand over the mouth instead (fingers together); o.collar: it clutches the collar
function sEStandUp(ctx, C, X, Z, P, ex, Lt, t, o = {}) {
    if (o.skirt) P = sESkirtP(P, o.skirt);
    const fo = { bodyYaw: o.yaw ?? -0.35, weight: o.weight ?? 0.2, hem: sDHem(P), trousers: o.skirt ? cvHex(mix(P.skin.base || '#e0b090', '#4a2c20', 0.3)) : o.trousers, legs: o.legs || { L: { th: 0.04, kn: 0.08, ab: 0.06, fd: 0.45 }, R: { th: 0.08, kn: 0.12, ab: 0.03, fa: 0.05, fd: 0.6 } },
        ex: Object.assign({ blink: hxBlink(t, (P.seed || 3) + 11, 2.7) }, ex) };
    const Q = sDFigAt(C, X, Z, P, fo), s = Q.s, sh = (o.shake ?? 1) * 7 * s, sd0 = (P.seed || 3);
    const tr = sd => [sh * Math.sin(t * 41 + sd * 1.7 + sd0), sh * 0.7 * Math.cos(t * 37 + sd + sd0)];
    const up = sd => { const S = sd < 0 ? Q.sL : Q.sR, k = clamp(typeof o.up === 'function' ? o.up(sd) : (o.up ?? 1)), q = tr(sd);
        return { w: [S[0] + sd * lerp(90, 330, k) * s + q[0] * k, S[1] + lerp(560, -250, k) * s + q[1] * k], elbow: [S[0] + sd * lerp(70, 400, k) * s, S[1] + lerp(300, 240, k) * s], hand: { pose: k > 0.4 ? 'open' : 'relaxed', roll: k > 0.4 ? 0.05 : 0.6, size: 0.9 } }; };
    const S = Q.sR, hd = sEHead(Q, P, fo);
    fo.arms = { L: up(-1), R: o.mouth ? { w: [hd[0] + 10 * s + tr(1)[0] * 0.4, hd[1] + 210 * s], elbow: [S[0] + 120 * s, S[1] + 330 * s], hand: { pose: 'flat', roll: 1.45, size: 0.86 } }
                : o.collar ? { w: [hd[0] + 50 * s, hd[1] + 420 * s], elbow: [S[0] + 200 * s, S[1] + 380 * s], hand: { pose: 'fist', roll: 1.1, size: 0.88 } } : up(1) };
    const hang = sd => { const A = fo.arms[sd]; return A && A.w[1] > Q.sL[1] + 500 * s ? [[A.elbow, A.w, 60 * s], [A.w, [A.w[0] + (A.w[0] - A.elbow[0]) * 0.5, A.w[1] + (A.w[1] - A.elbow[1]) * 0.5], 55 * s]] : []; };
    sDDraw(ctx, Q, P, fo, Lt, t, { shA: 0.4, after: o.skirt ? c => sESkirt(c, Q, P, fo, Lt, o.skirt, { avoid: [...hang('L'), ...hang('R')] }) : null });
    return Q;
}

// ---------------------------------------------------------------- E1 · he gathers them (15.0 – 16.364)
// A long lens at hip height across the hall to the counter: the four herded against the counter front, hands up,
// shaking; the gunman (aviators) mid-left, the SMG levelled at them. 15.0 the gun jabs at them (Karin flinches, a hand
// to her mouth); 15.454 Sven's hands go up high; 15.909 the muzzle swings to Elin, the last, and her hands come up.
function sEGunStand(ctx, C, X, Z, P, Lt, t, o = {}) {
    const fo = { bodyYaw: o.yaw ?? 0.35, weight: 0.4, hem: CV2_BODY.manFull.hip[1] + 160,
        legs: o.legs || { L: { th: -0.02, kn: 0.04, ab: 0.09, fd: -0.35 }, R: { th: 0.12, kn: 0.16, ab: 0.04, fa: 0.06, fd: 0.45 } }, ex: o.ex };
    const Q = sDFigAt(C, X, Z, P, fo), s = Q.s, gsc = s * 18.9, aim = o.aim ?? 0.5, rot = (o.rot ?? -0.12);
    const gw = [Q.sL[0] + lerp(150, 230, aim) * s + (o.dx || 0) * s, Q.sL[1] + lerp(560, 400, aim) * s + (o.dy || 0) * s];
    const el = [Q.sL[0] - 40 * s, Q.sL[1] + 420 * s], fl = Math.hypot(gw[0] - el[0], gw[1] - el[1]) || 1, Gp = [gw[0] + (gw[0] - el[0]) / fl * 46 * s, gw[1] + (gw[1] - el[1]) / fl * 46 * s];
    const dir = [Math.cos(rot), Math.sin(rot)], nrm = [-dir[1], dir[0]], sup = [Gp[0] + dir[0] * 10 * gsc + nrm[0] * 7.5 * gsc, Gp[1] + dir[1] * 10 * gsc + nrm[1] * 7.5 * gsc];
    fo.arms = { L: sEGripArm(P, Lt, gw, el, rot, gsc),
                R: { w: sup, elbow: [Q.sR[0] + 30 * s, Q.sR[1] + 460 * s], hand: { pose: 'hold', roll: 1.7, size: 1.05 } } };
    sDDraw(ctx, Q, P, fo, Lt, t, { shA: 0.42 });
    return { Q, mz: [gw[0] + dir[0] * 52 * gsc, gw[1] + dir[1] * 52 * gsc] };
}
// what the panic left on the floor (D3's hall): the knocked-down queue post and its rope, the dropped newspaper
// sheets, a handbag on its side with a lipstick and coins spilled
function sEDebris(ctx, t, C, Lt) {
    const tp = sDPost(ctx, C, -0.75, 12.6, 1.48, -2.1), np = sDPost(ctx, C, -1.5, 14.2, 0.02, 0);
    sDRope(ctx, C, tp, np, 30);
    const fl = (X, Z, psi, w, h, kind, seed) => sDSheet(ctx, C, { X, Y: 0.004, Z, psi, phi: Math.PI / 2, landed: true }, w, h, Lt, { kind, seed });
    fl(0.2, 7.1, 0.5, 0.6, 0.4, 'news', 3); fl(0.75, 7.5, -0.4, 0.36, 0.4, 'news', 4); fl(1.3, 6.9, 0.9, 0.15, 0.1, 'slip', 7); fl(0.6, 10.9, -0.2, 0.15, 0.1, 'slip', 8);
    { const X0 = 1.55, Z0 = 11.2, p = ssHP(C, X0, 0.08, Z0), sc = C.f / (Z0 - C.Z0); ssBagDraw(ctx, p[0], p[1], 1.5, 0.22 * sc, 0.16 * sc, { col: '#3a4a2a' }, Lt, sc / 400);
      const r = rngFrom(57); for (let k = 0; k < 7; k++) { const a = -0.3 - r() * 2.6, v = 0.06 + r() * 0.25, q = ssHP(C, X0 + 0.1 + Math.cos(a) * v * (k === 0 ? 2 : 1), 0, Z0 + Math.sin(a) * v * 0.5);
          ctx.fillStyle = k === 0 ? '#a01a24' : k === 1 ? '#d8c8a0' : '#c8a860'; ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(k === 0 ? 0.7 : 0); if (k === 0) ctx.fillRect(-0.035 * sc, -0.008 * sc, 0.07 * sc, 0.016 * sc); else { ctx.beginPath(); ctx.ellipse(0, 0, 0.013 * sc * (k === 1 ? 2.4 : 1), 0.006 * sc * (k === 1 ? 2 : 1), 0, 0, TAU); ctx.fill(); } ctx.restore(); } }
}
shot2(SE_T.a, SE_T.b, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 151), push = easeInOut(clamp(lt / 1.364), 2), Lt = SS_LT_DAY;
    const C = { f: 1700, cx: 540 + hh.x, hy: 990 + hh.y, X: 0.9 + 0.03 * push, Y: 1.0, Z0: 5.0 + 0.2 * push };
    ssHall(ctx, t, C, { doorOpen: 0, sun: 0.85 });
    ssCounter(ctx, t, C, {});
    sEDebris(ctx, t, C, Lt);
    const jab = ssGasp(t, 15.0, 0.05, 0.3), jk = ssGasp(t, 15.454, 0.05, 0.35), sw = smooth(span(t, 15.86, 15.98)), B = sd => ssFearBreath(t, sd, 2.1, 0.5);
    const LtH = { x: -0.55, key: '#fff0dc', amb: '#6a5040', rim: '#ffe2b0', rimK: 0.7, k: 0.97 };
    // ---- the four (far to near), herded against the counter
    { const b = B(47);
      sEStandUp(ctx, C, 1.0, 10.7, sEP('sven'), { yaw: -0.4, lookX: -0.7, lookY: 0.05, fearBrow: 0.7, browUp: 0.7 + 0.3 * jk, wide: 0.5 + 0.4 * jk, jaw: 0.08 + 0.15 * jk, breath: 0.4 + 0.5 * b.br, shoulders: 0.5 + 0.3 * jk }, LtH, t, { up: 0.62 + 0.38 * smooth(span(t, 15.44, 15.56)), yaw: -0.3 }); }
    { const b = B(61), d = ssDart(t, 61, 0.1, 2.6), u = smooth(span(t, 15.9, 16.08));
      sEStandUp(ctx, C, 0.55, 9.15, sEP('elin'), { yaw: -0.3, lookX: -0.85 + d.x, lookY: 0.02 + d.y, fearBrow: 0.8, browUp: 0.5 + 0.4 * u, wide: 0.4 + 0.4 * u, jaw: 0.08 + 0.1 * u, breath: 0.4 + 0.5 * b.br, shoulders: 0.4 + 0.3 * u }, LtH, t, { up: 0.15 + 0.85 * u, yaw: -0.15, trousers: '#5a3a22' }); }
    { const b = B(53), dr = smooth(span(t, 15.95, 16.1));
      sEStandUp(ctx, C, 1.85, 9.1, sEP('maj'), { yaw: -0.45, lookX: lerp(-0.75, -0.3, dr), lookY: lerp(0.0, 0.4, dr), pitch: 0.12 * dr, fearBrow: 0.9, browIn: 0.6, browUp: 0.5, wide: 0.5 * (1 - dr), press: 0.3, lipQ: 0.5, breath: 0.4 + 0.5 * b.br, shoulders: 0.6 }, LtH, t, { collar: true, up: 0.85, yaw: -0.38, skirt: '#4a3a2a' }); }
    { const F = sAKarinFear(t, { seed: 37, rate: 2.3, sh: 0.5, lipQ: 0.6 }), m = smooth(span(t, 15.0, 15.1));
      sEStandUp(ctx, C, 1.35, 8.2, sEP('karin'), sAMerge(F.e, { yaw: -0.55, lookX: -0.85 + F.dart[0], lookY: 0.04 + F.dart[1], wide: 0.6 + 0.3 * jab, browUp: 0.6 + 0.3 * jab, shoulders: F.e.shoulders + 0.3 * jab, pitch: 0.05 * jab }), LtH, t, { up: 0.62 + 0.25 * m, yaw: -0.4, shake: 1.6, skirt: '#6e1f2c' }); }
    // ---- the gunman: the gun on them, jabbing; the muzzle swinging from Karin to Elin on 15.909
    const P = ssV3Cast('gunman', t), bark = 0.3 * ssGasp(t, 15.0, 0.04, 0.3) + 0.26 * ssGasp(t, 15.909, 0.04, 0.3);
    sEGunStand(ctx, C, 0.12, 9.25, P, Lt, t, { yaw: 0.42, aim: 0.55 + 0.15 * jab, rot: -0.05 + 0.08 * jab - 0.12 * sw + 0.03 * Math.sin(t * 2.3), dx: 40 * jab, dy: -30 * jab,
        ex: { yaw: lerp(0.45, 0.7, sw), lookX: lerp(0.55, 0.95, sw), lookY: 0.05, browDown: 0.8, browIn: 0.4, jaw: bark, teethOnly: 0.35, neck: 0.4 * bark, blink: hxBlink(t, 311, 3.1) * (1 - jab) } });
    ssHallFinish(ctx, t, C, { sun: 0.6 });
}, { post: { grade: 'rgba(150,110,60,0.12)', vig: 0.9 }, name: 'E1 he gathers the four against the counter' });

// ---------------------------------------------------------------- E2 · the demands (16.364 – 17.727)
// Low-angle MCU: the gunman on the bank's telephone, the handset jammed to his ear, the cord running off to the
// counter; the SMG up in his other fist. The demands come on the brass 3+3+2: on every stab (16.364, 16.714, 17.046 |
// 17.273, 17.623) the gun punches up and his jaw snaps open; between them he listens, chewing, the lenses flashing the
// windows. Behind him (soft) the hall, the doors to the square.
shot2(SE_T.b, SE_T.c, (ctx, lt, t) => {
    const hh = ssHand(t, 4, 163), z = easeInOut(clamp(lt / 1.364), 2), st = sEStab(t, 0.15), pre = (() => { let v = 0; for (const b of SE_BR) { const d = b - t; if (d > 0 && d < 0.09) v = Math.max(v, Math.sin((1 - d / 0.09) * Math.PI / 2)); } return v; })();
    const CB = { f: 900, cx: 540 + hh.x * 0.5, hy: 1080 + hh.y * 0.5, X: 0.0, Y: 1.35, Z0: 7.0 };
    cvBlurLayer(ctx, 'sE2bg', 9, c => { ssHall(c, t, CB, { doorOpen: 0, sun: 0.9 }); ssCounter(c, t, CB, {}); ssHallFinish(c, t, CB, { sun: 0.7 }); });
    const P = ssV3Cast('gunman', t), Lt = { x: -0.55, key: '#fff0dc', amb: '#5a4034', rim: '#ffe2b0', rimK: 1.1, k: 1 };
    const s = lerp(0.8, 0.84, z), A = { x: 470 + hh.x - 18 * st, y: 650 + hh.y - 10 * st + 8 * pre };
    const ex = { yaw: -0.24 + 0.04 * Math.sin(t * 1.7) + 0.06 * st, pitch: -0.12 - 0.06 * st, roll: -0.03 * st, lookX: -0.3 + 0.15 * st, lookY: 0.12, browDown: 0.75 + 0.25 * st, browIn: 0.5, press: 0.25 * (1 - st),
        jaw: 0.08 + 0.42 * st + 0.06 * Math.max(0, Math.sin(t * 17)) * (1 - st), teethOnly: 0.45, flare: 0.5 * st, neck: 0.5 * st, breath: 0.4, blink: hxBlink(t, 313, 3.4) * (1 - st) };
    const e = [A.x + 218 * s, A.y + 2 * s], m = [A.x + 140 * s, A.y + 255 * s];
    const gsc = s * 18.9, rot = -0.42 - 0.22 * st + 0.04 * pre, gw = [A.x - 300 * s + 20 * s * st, A.y + 930 * s - 110 * s * st + 25 * s * pre];
    const cap = {}, set = [W + 200, H + 120];
    sALit(ctx, 'sE2g', c => { const base = c.getTransform();
            const arms = { L: sEGripArm(P, Lt, gw, [A.x - 470 * s, A.y + 1050 * s], rot, gsc, { magK: 0.9, base }),
                           R: sEPhoneArm(P, Lt, e, m, [A.x + 285 * s, A.y + 165 * s], [A.x + 460 * s, A.y + 670 * s], set, s, t, { base, cap, size: 0.86 }) };
            hvFace(c, A.x, A.y, s, P, ex, Lt, t, { arms });
            // the handset and the hand over the hair (the shag hangs over the ear the arm goes under)
            if (cap.M) { c.save(); c.setTransform(base); sBHandset(c, e, m, set, s, t, '#2a2624'); c.setTransform(cap.M); cvHand2(c, cap.q.wx, cap.q.wy, 1, Math.atan2(cap.q.fwdy, cap.q.fwdx) + Math.PI / 2, 1, P.skin, Lt, { pose: 'hold', roll: 1.2, size: 0.86 }); c.restore(); } },
        { rims: [{ dx: 6, dy: 0, c: '#ffe2b0', a: 0.4, blur: 2 }, { dx: -4, dy: -2, c: '#fff4dc', a: 0.25, blur: 2 }] });
    // the window flashing across the aviators on each stab
    { const eyes = cvEyes(A.x, A.y, s, P, ex); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (const q of eyes) { ctx.fillStyle = `rgba(255,244,220,${0.25 + 0.5 * st})`; ctx.beginPath(); ctx.ellipse(q[0] - 18 * s, q[1] - 14 * s, 26 * s, 9 * s, -0.5, 0, TAU); ctx.fill(); } ctx.restore(); }
    ssLightPass(ctx, '#d0b098', [{ x: 160, y: 380, r: 900, c: '#fff2dc', a: 0.35 }, { x: 900, y: 1500, r: 700, c: '#c08050', a: 0.18 }]);
}, { post: { grade: 'rgba(160,110,60,0.13)', vig: 0.95 }, name: 'E2 the demands on the brass stabs' });

// ---------------------------------------------------------------- E3 · the friend from prison (17.727 – 18.636)
// Down the hall to the street doors, low and long: a constable in navy (tunic, peaked cap) stops on the step outside;
// the leaves stand open and the partner (long sandy hair, denim jacket, stubble) walks in out of the sun, his steps on
// the kicks, looking the place over; on 18.182 his eyes find the gunman (toward the lens, right).
// a Swedish constable, 1973: a navy tunic, a white shirt and dark tie, a peaked cap with a badge
const SE_COP = Object.assign(ssPerson70(7391, { female: false, over: { top: 'blazer', blazer: '#1c2840', legs: '#161c2c', shirtCol: '#ecebe4', tie: '#12141c', hair: 'crop', hairCol: '#6a5438', moustache: 0, glasses: undefined, sideburns: 0 } }), { shoeCol: '#0e0c0c' });
const SE_COP2 = Object.assign(ssPerson70(7393, { female: false, over: { top: 'blazer', blazer: '#1c2840', legs: '#161c2c', shirtCol: '#ecebe4', tie: '#12141c', hair: 'side70', hairCol: '#3a2a1a', glasses: undefined } }), { shoeCol: '#0e0c0c' });
function sECap(ctx, hd, s, yaw, Lt) {
    const x = hd[0] + yaw * 60 * s, y = hd[1] - 118 * s, w = 250 * s;
    ctx.save(); ctx.fillStyle = lg(ctx, x - w / 2, 0, x + w / 2, 0, [[0, '#2a3654'], [0.5, '#1c2640'], [1, '#0e1422']]);
    ctx.beginPath(); ctx.ellipse(x, y - 48 * s, w * 0.56, 58 * s, 0, 0, TAU); ctx.fill();                       // the crown
    ctx.fillStyle = '#121828'; ctx.fillRect(x - w * 0.46, y - 46 * s, w * 0.92, 52 * s);                         // the band
    ctx.fillStyle = '#d8b050'; ctx.beginPath(); ctx.ellipse(x + yaw * 40 * s, y - 22 * s, 20 * s, 24 * s, 0, 0, TAU); ctx.fill();   // the badge
    ctx.fillStyle = lg(ctx, 0, y, 0, y + 36 * s, [[0, '#2a2a2e'], [1, '#050506']]); ctx.beginPath(); ctx.ellipse(x + yaw * 30 * s, y + 6 * s, w * 0.5, 30 * s, 0, 0, Math.PI); ctx.fill();   // the visor
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = Math.max(1, 4 * s); ctx.beginPath(); ctx.ellipse(x + yaw * 30 * s, y + 8 * s, w * 0.42, 18 * s, 0, 0.3, Math.PI - 0.3); ctx.stroke();
    ctx.restore();
}
function sECop(ctx, C, X, Z, P, Lt, t, o = {}) {
    const fo = { bodyYaw: o.yaw ?? -0.1, weight: 0.1, hem: CV2_BODY.manFull.hip[1] + 120, legs: { L: { th: 0.0, kn: 0.02, ab: 0.06, fd: -0.4 }, R: { th: 0.02, kn: 0.03, ab: 0.06, fa: 0, fd: 0.4 } },
        ex: Object.assign({ yaw: o.yaw ?? -0.1, browDown: 0.3, blink: hxBlink(t, (P.seed || 3) + 5, 3.6) }, o.ex || {}) };
    const Q = sDFigAt(C, X, Z, P, fo), s = Q.s;
    fo.arms = { L: { w: [Q.sL[0] - 20 * s, Q.sL[1] + 800 * s], elbow: [Q.sL[0] - 40 * s, Q.sL[1] + 420 * s], hand: { pose: 'relaxed', roll: 0.6 } }, R: { w: [Q.sR[0] + 10 * s, Q.sR[1] + 790 * s], elbow: [Q.sR[0] + 50 * s, Q.sR[1] + 420 * s], hand: { pose: 'relaxed', roll: 0.6 } } };
    sDDraw(ctx, Q, P, fo, Lt, t, { shA: 0.3, after: c => sECap(c, sEHead(Q, P, fo), s, fo.ex.yaw, Lt) });
    return Q;
}
// the daylight from the open doors laid on the floor toward the lens
function sESpill(ctx, C, k = 1) {
    const V = SS_HALL, D = V.door, q = [ssHP(C, D.x - D.w / 2, 0, V.Z1), ssHP(C, D.x + D.w / 2, 0, V.Z1), ssHP(C, D.x + D.w * 0.85, 0, V.Z1 - 5), ssHP(C, D.x - D.w * 0.85, 0, V.Z1 - 5)];
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(8px)'; ctx.fillStyle = lg(ctx, 0, q[0][1], 0, q[2][1], [[0, `rgba(255,232,190,${0.45 * k})`], [1, 'rgba(255,232,190,0)']]); ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); ctx.restore();
}
// ---------------------------------------------------------------- the bank's entrance, as it was built
// A vestibule entrance: the inner pair of glass doors in the far wall (bronze frames, a straight head at 2.2 m and a
// reeded-glass transom over it), a 1.4 m vestibule (teak-panelled sides, a coir mat), the outer pair at the street.
// Both pairs stand wide open OUTWARD (the police propped them), so their leaves lie along the vestibule's sides and
// against the outer jambs; through the outer doors the square. o.behind(ctx) draws figures out on the pavement (clipped
// to the outer opening). Swapped in for ssHallDoors while ssHall draws (as sDHall does).
const SE_VD = 1.4, SE_DH = 2.2;
function sEBronze(ctx, q, s, hi = 0.5) { ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); const a = q[0], b = q[2];
    ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, '#3e2610'], [0.35, col(mix('#6a4420', '#e0b060', hi))], [0.6, '#5a3a1a'], [1, '#2e1c0c']]); ctx.fill(); ctx.strokeStyle = 'rgba(24,12,4,0.8)'; ctx.lineWidth = Math.max(1, s * 0.012); ctx.stroke(); }
function sELeaf(ctx, C, hx, sd, Z0_, ang, w, h, s, light) {
    // a glass door leaf in a bronze frame, hinged at (hx, Z0_), swung outward (+Z) by ang; sd -1 hinge on the left
    const pt = (u, y) => ssHP(C, hx - sd * u * Math.cos(ang), y, Z0_ + u * Math.sin(ang)), q = [pt(0, 0), pt(0, h), pt(w, h), pt(w, 0)];
    ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    ctx.fillStyle = lg(ctx, q[0][0], q[1][1], q[2][0], q[0][1], [[0, `rgba(70,86,90,${0.45 + 0.2 * light})`], [0.5, `rgba(150,172,176,${0.3 + 0.25 * light})`], [1, `rgba(52,64,66,${0.5})`]]); ctx.fill();
    ctx.save(); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, q[0][0], q[1][1], q[2][0], q[0][1], [[0, 'rgba(255,255,255,0)'], [0.4, `rgba(255,250,235,${0.35 * light})`], [0.52, 'rgba(255,255,255,0)']]); ctx.fillRect(Math.min(q[0][0], q[2][0]) - 40, Math.min(q[1][1], q[2][1]) - 40, Math.abs(q[2][0] - q[0][0]) + 80, Math.abs(q[0][1] - q[1][1]) + 200); ctx.restore();
    // the frame: stiles, rails, a bronze kick plate, the push bar
    const bar = (u0, y0, u1, y1, wd) => { const a = pt(u0, y0), b = pt(u1, y1); ctx.strokeStyle = '#4a2e14'; ctx.lineWidth = Math.max(2, s * wd); ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.strokeStyle = 'rgba(232,192,112,0.5)'; ctx.lineWidth = Math.max(1, s * wd * 0.25); ctx.stroke(); };
    bar(0.03, 0, 0.03, h, 0.07); bar(w - 0.03, 0, w - 0.03, h, 0.07); bar(0, h - 0.04, w, h - 0.04, 0.08); bar(0, 0.12, w, 0.12, 0.24);
    { const a = pt(0.14, 1.02), b = pt(w - 0.14, 1.02); ctx.strokeStyle = '#d8b060'; ctx.lineWidth = Math.max(2, s * 0.045); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
}
function sEDoors(ctx, t, C, o = {}) {
    const V = SS_HALL, D = V.door, Z = V.Z1, Z2 = Z + SE_VD, z0 = C.Z0 || 0, P = (X, Y, ZZ = Z) => ssHP(C, X, Y, ZZ), s = C.f / (Z - z0), s2 = C.f / (Z2 - z0), hd = SE_DH;
    ssHQ(ctx, C, [[V.X0, 0, Z], [V.X1, 0, Z], [V.X1, V.H, Z], [V.X0, V.H, Z]]); ctx.fillStyle = '#b8a688'; ctx.fill();
    ssTexZ(ctx, { f: C.f, cx: C.cx, hy: C.hy, X: C.X, Y: C.Y }, Z - z0, V.X0, V.X1, 0, V.H, 'stone', 2.2, 'overlay', 0.5);
    // a teak dado either side of the doors, and the skirting
    ssHQ(ctx, C, [[V.X0, 0, Z], [V.X1, 0, Z], [V.X1, 0.95, Z], [V.X0, 0.95, Z]]); { const a = P(0, 0.95), b = P(0, 0); ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#7a4a28'], [1, '#4a2c18']]); ctx.fill(); }
    ssTexZ(ctx, { f: C.f, cx: C.cx, hy: C.hy, X: C.X, Y: C.Y }, Z - z0, V.X0, V.X1, 0, 0.95, 'wood', 1.0, 'overlay', 0.5);
    { const a = P(V.X0, 0.97), b = P(V.X1, 0.97); ctx.strokeStyle = '#3a2010'; ctx.lineWidth = Math.max(2, s * 0.04); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    // the bank's brass letters over the doors
    { const a = P(D.x, 3.45); ctx.save(); ctx.font = `800 ${Math.round(Math.min(s * 0.36, 110))}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(40,24,10,0.45)'; ctx.fillText('KREDITBANKEN', a[0] + s * 0.02, a[1] + s * 0.025);
      ctx.fillStyle = lg(ctx, 0, a[1] - s * 0.18, 0, a[1] + s * 0.18, [[0, '#fff0b8'], [0.5, '#c8963a'], [1, '#7a5420']]); ctx.fillText('KREDITBANKEN', a[0], a[1]); ctx.restore(); }
    // signage on the far wall: a savings poster (left), the brass opening-hours plate and a wall clock (right)
    { const a = P(-3.25, 2.35), b = P(-2.1, 1.15); ctx.fillStyle = '#3a2412'; ctx.fillRect(a[0] - s * 0.04, a[1] - s * 0.04, b[0] - a[0] + s * 0.08, b[1] - a[1] + s * 0.08); ctx.fillStyle = '#e0a83c'; ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      ctx.fillStyle = '#b84a22'; ctx.beginPath(); ctx.arc((a[0] + b[0]) / 2, a[1] + (b[1] - a[1]) * 0.42, s * 0.3, 0, TAU); ctx.fill(); ctx.fillStyle = '#f4e4c0'; ctx.beginPath(); ctx.arc((a[0] + b[0]) / 2, a[1] + (b[1] - a[1]) * 0.42, s * 0.13, 0, TAU); ctx.fill();
      ctx.save(); ctx.font = `800 ${Math.round(s * 0.2)}px Inter`; ctx.textAlign = 'center'; ctx.fillStyle = '#3a1e10'; ctx.fillText('SPARA', (a[0] + b[0]) / 2, b[1] - s * 0.12); ctx.restore(); }
    { const a = P(1.55, 1.75), b = P(2.15, 1.3); ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, '#e8c070'], [0.5, '#b08038'], [1, '#7a5420']]); ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.strokeStyle = 'rgba(60,36,10,0.7)'; ctx.lineWidth = Math.max(1, s * 0.012);
      for (let k = 0; k < 5; k++) { const y = lerp(a[1], b[1], 0.2 + k * 0.15), w = k === 0 ? 0.7 : 0.5 + 0.3 * ((k * 37) % 5) / 5; ctx.beginPath(); ctx.moveTo(a[0] + (b[0] - a[0]) * 0.12, y); ctx.lineTo(a[0] + (b[0] - a[0]) * (0.12 + 0.76 * w), y); ctx.stroke(); } }
    { const p = P(2.6, 3.1), r = s * 0.3; ssClock(ctx, p[0], p[1], r, 15.3 + (t - 15) / 3600, { x: -0.5 }, { sec: t * 1.0 }); }
    // the doorway: the vestibule beyond the inner doors
    const x0 = D.x - D.w / 2, x1 = D.x + D.w / 2, A = P(x0, hd), B = P(x1, 0), ox0 = x0 + 0.1, ox1 = x1 - 0.1, oh = hd - 0.08, A2 = P(ox0, oh, Z2), B2 = P(ox1, 0, Z2);
    ctx.save(); ctx.beginPath(); ctx.rect(A[0], A[1], B[0] - A[0], B[1] - A[1]); ctx.clip();
    // its far wall (the outer frame's surround), soffit, side panels and floor
    ssHQ(ctx, C, [[x0, 0, Z2], [x1, 0, Z2], [x1, hd, Z2], [x0, hd, Z2]]); ctx.fillStyle = '#5a3a20'; ctx.fill();
    ssHQ(ctx, C, [[x0, hd, Z], [x1, hd, Z], [x1, hd, Z2], [x0, hd, Z2]]); ctx.fillStyle = '#8a7660'; ctx.fill();
    for (const [xx, sd] of [[x0, -1], [x1, 1]]) { ssHQ(ctx, C, [[xx, 0, Z], [xx, hd, Z], [xx, hd, Z2], [xx, 0, Z2]]); const a = P(xx, 1, Z), b = P(xx, 1, Z2); ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, '#4a2c16'], [1, sd < 0 ? '#8a5a30' : '#6a4222']]); ctx.fill();
        ctx.strokeStyle = 'rgba(30,16,6,0.6)'; ctx.lineWidth = Math.max(1, s * 0.012); for (const zz of [Z + 0.45, Z + 0.9]) { const p = P(xx, 0, zz), q = P(xx, hd, zz); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); } }
    ssHQ(ctx, C, [[x0, 0, Z], [x1, 0, Z], [x1, 0, Z2], [x0, 0, Z2]]); { const a = P(0, 0, Z), b = P(0, 0, Z2); ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#4a3826'], [1, '#8a7050']]); ctx.fill(); }
    ssHQ(ctx, C, [[x0 + 0.15, 0.001, Z + 0.15], [x1 - 0.15, 0.001, Z + 0.15], [x1 - 0.15, 0.001, Z2 - 0.15], [x0 + 0.15, 0.001, Z2 - 0.15]]); ctx.fillStyle = 'rgba(60,40,22,0.75)'; ctx.fill();   // the coir mat
    // the street through the outer doors, and whoever stands out there
    ctx.save(); ctx.beginPath(); ctx.rect(A2[0], A2[1], B2[0] - A2[0], B2[1] - A2[1]); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, A2[1], 0, B2[1], [[0, '#fff8ea'], [1, '#c8b08c']]); ctx.fillRect(A2[0], A2[1], B2[0] - A2[0], B2[1] - A2[1]);
    ssStreetView(ctx, A2, B2, s2, t, C);
    if (o.behind) o.behind(ctx);
    for (const sd of [-1, 1]) sELeaf(ctx, C, sd < 0 ? ox0 : ox1, sd, Z2, 1.38, (ox1 - ox0) / 2, oh - 0.02, s2, 1);
    ctx.restore();
    { const q = (X, Y) => P(X, Y, Z2); sEBronze(ctx, [q(ox0 - 0.07, 0), q(ox0 - 0.07, oh + 0.07), q(ox0, oh + 0.07), q(ox0, 0)], s2); sEBronze(ctx, [q(ox1, 0), q(ox1, oh + 0.07), q(ox1 + 0.07, oh + 0.07), q(ox1 + 0.07, 0)], s2); sEBronze(ctx, [q(ox0 - 0.07, oh + 0.07), q(ox0 - 0.07, oh), q(ox1 + 0.07, oh), q(ox1 + 0.07, oh + 0.07)], s2, 0.7); }
    // daylight on the vestibule floor
    { const a = P(ox0, 0, Z2), b = P(ox1, 0, Z2), c = P(x1, 0, Z + 0.1), d = P(x0, 0, Z + 0.1); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = `blur(${Math.max(4, s * 0.1).toFixed(1)}px)`; ctx.fillStyle = lg(ctx, 0, a[1], 0, d[1], [[0, 'rgba(255,236,200,0.5)'], [1, 'rgba(255,236,200,0.08)']]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill(); ctx.restore(); }
    // the inner leaves, swung out against the vestibule's sides
    for (const sd of [-1, 1]) sELeaf(ctx, C, sd < 0 ? x0 : x1, sd, Z, 1.36, D.w / 2 - 0.04, hd - 0.02, s, 0.7);
    ctx.restore();
    // the bloom of the bright street
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = `blur(${Math.max(6, s * 0.22).toFixed(1)}px)`; ctx.fillStyle = 'rgba(255,240,210,0.28)'; ctx.fillRect(A2[0], A2[1], B2[0] - A2[0], B2[1] - A2[1]); ctx.restore();
    // the transom over the head: amber reeded glass in three lites, lit from the vestibule
    { const a = P(x0, D.h), b = P(x1, hd); ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#d8b880'], [1, '#f0d8a8']]); ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      ctx.strokeStyle = 'rgba(120,80,40,0.22)'; ctx.lineWidth = Math.max(1, s * 0.01); for (let k = 0; k <= 40; k++) { const x = lerp(a[0], b[0], k / 40); ctx.beginPath(); ctx.moveTo(x, a[1]); ctx.lineTo(x, b[1]); ctx.stroke(); }
      for (const u of [1 / 3, 2 / 3]) { const X = lerp(x0, x1, u); sEBronze(ctx, [P(X - 0.03, hd), P(X - 0.03, D.h), P(X + 0.03, D.h), P(X + 0.03, hd)], s); } }
    // the inner frame: jambs, the head (a straight bronze transom bar), the lintel
    sEBronze(ctx, [P(x0 - 0.09, 0), P(x0 - 0.09, D.h + 0.09), P(x0, D.h + 0.09), P(x0, 0)], s); sEBronze(ctx, [P(x1, 0), P(x1, D.h + 0.09), P(x1 + 0.09, D.h + 0.09), P(x1 + 0.09, 0)], s);
    sEBronze(ctx, [P(x0 - 0.09, hd + 0.09), P(x0 - 0.09, hd - 0.02), P(x1 + 0.09, hd - 0.02), P(x1 + 0.09, hd + 0.09)], s, 0.75);
    sEBronze(ctx, [P(x0 - 0.09, D.h + 0.09), P(x0 - 0.09, D.h), P(x1 + 0.09, D.h), P(x1 + 0.09, D.h + 0.09)], s, 0.6);
}
function sEHall(ctx, t, C, o = {}) { const orig = ssHallDoors; ssHallDoors = sEDoors; try { ssHall(ctx, t, C, o); } finally { ssHallDoors = orig; } }
// the partner's walk in (one plan for both shots: through the outer doors on the kick, the vestibule, into the hall),
// and his face: he looks the hall over (18.15), finds them by the counter (19.07, screen right), a nod to his friend (19.3)
const SE_PW = { X0: -0.15, Z0: 21.25, t0: 17.7273, v: 1.25, head: 0.1 };
function sEPartnerAt(t) { const d = SE_PW.v * Math.max(0, t - SE_PW.t0); return [SE_PW.X0 + d * Math.sin(SE_PW.head), SE_PW.Z0 - d * Math.cos(SE_PW.head)]; }
function sEPartnerWalk(ctx, C, t, Lt) {
    const look = smooth(span(t, 18.15, 18.3)), find = smooth(span(t, 19.07, 19.17)), nod = t > 19.28 ? Math.sin(Math.PI * clamp((t - 19.28) / 0.22)) : 0;
    const P = ssV3Cast('partner', t);
    return ssWalk(ctx, C, P, Lt, t, { X0: SE_PW.X0, Z0: SE_PW.Z0, t0: SE_PW.t0, v: SE_PW.v, head: SE_PW.head, persp: true, armK: 1.05, lift: 0.07, shadow: 0.45,
        // hands hang palm to the thigh, fingers curled in (the default palm-forward 'relaxed' reads as a splayed fan this close)
        arms: W => { for (const k of ['L', 'R']) { const sd = k === 'L' ? -1 : 1; W.fo.arms[k].handFn = (c, q) => { cvHand2(c, q.wx - q.fwdx * 26, q.wy - q.fwdy * 26, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, sd, P.skin, Lt, { pose: 'relaxed', roll: -1.1, size: 0.86 }); return null; }; } return {}; },
        ex: { yaw: lerp(lerp(-0.42 + 0.22 * smooth(span(t, 17.75, 18.05)), 0.12, look), 0.42, find), lookX: lerp(lerp(-0.6, 0.2, look), 0.8, find), lookY: 0.05, pitch: 0.13 * nod, browDown: 0.35 + 0.25 * find, squint: 0.2 * find, press: 0.25 + 0.15 * nod, browAsym: 0.25, blink: hxBlink(t, 351, 3.3) * (1 - find) } });
}
// the two constables who brought him: one stops on the pavement just outside the outer doors, one further back by the car
function sECops(C, t, LtS) { return c => { sECop(c, C, -0.75, 23.6, SE_COP2, LtS, t, { yaw: 0.2 }); sECop(c, C, 0.55, 21.75, SE_COP, LtS, t, { yaw: -0.2, ex: { lookX: -0.5, yaw: -0.25 } }); }; }

// ---------------------------------------------------------------- E3a · the friend arrives (17.727 – 18.636)
// From the customers' side, along the counter (KASSA screens receding on the right, foreground): the far wall, the
// vestibule doors propped open, the square bright beyond; he steps in through the outer doors on the kick, a constable
// stopping on the pavement behind him. A slow push.
shot2(SE_T.c, SE_T.d, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 171), push = easeInOut(clamp(lt / 0.909), 1.5), Lt = SS_LT_DAY;
    const C = { f: 1400, cx: 540 + hh.x, hy: 1060 + hh.y, X: 1.0 - 0.04 * push, Y: 1.0, Z0: 10.5 + 0.5 * push };
    const LtS = { x: 0.2, key: '#fff4e0', amb: '#8a7a70', rim: '#fff0cc', rimK: 1.2, k: 1 };
    sEHall(ctx, t, C, { doorOpen: 0, sun: 0.9, behind: sECops(C, t, LtS) });
    sESpill(ctx, C, 0.7);
    // two of the opal pendants over the customers' side (the hall's own row hangs further left, out of the frame)
    for (const [X, Z] of [[0.4, 14.6], [1.55, 13.4]]) { const top = ssHP(C, X, SS_HALL.H, Z), sc = C.f / (Z - C.Z0); ssPendant(ctx, top[0], top[1], sc * 1.15, sc * 0.2, 0.01 * Math.sin(t * 1.3 + X), { x: 0.3 }, { on: 0.9 }); }
    // what the panic left between him and the counter: a queue post knocked flat, its rope, deposit slips, a newspaper
    { const fl = (X, Z, psi, w, h, kind, seed) => sDSheet(ctx, C, { X, Y: 0.004, Z, psi, phi: Math.PI / 2, landed: true }, w, h, Lt, { kind, seed });
      fl(-0.2, 15.2, -0.3, 0.6, 0.4, 'news', 5); fl(0.95, 15.9, 1.1, 0.15, 0.1, 'slip', 11);
      const np = sDPost(ctx, C, -1.15, 16.4, 0.02, 0), tp = sDPost(ctx, C, 0.15, 14.6, 1.48, 0.7); sDRope(ctx, C, tp, np, 30);
      fl(0.6, 13.3, 0.5, 0.15, 0.1, 'slip', 9); fl(0.2, 12.6, 2.1, 0.15, 0.1, 'slip', 13); }
    sEPartnerWalk(ctx, C, t, { x: -0.45, key: '#fff0dc', amb: '#5a4a40', rim: '#fff2d0', rimK: 2.0, k: 0.95 });
    // the counter, starting just outside the right frame edge: ssCounter sizes its brass rails by the nearest end,
    // so starting it at the camera would draw them as fat bars
    { const z0 = SS_HALL.cZ0; SS_HALL.cZ0 = Math.max(z0, C.Z0 + 2.2); try { ssCounter(ctx, t, C, {}); } finally { SS_HALL.cZ0 = z0; } }
    ssHallFinish(ctx, t, C, { sun: 0.75 });
}, { post: { grade: 'rgba(150,110,60,0.12)', vig: 0.9 }, name: 'E3a the friend arrives through the doors' });

// ---------------------------------------------------------------- E3b · his face (18.636 – 19.546)
// A medium shot, the camera backing before him at his pace: he comes through the inner doors into the hall, the
// vestibule and the constables out on the pavement soft behind him; he looks the hall over, finds them by the counter
// (19.07: eyes and head to screen right), and nods to his friend (19.28 – 19.5).
shot2(SE_T.d, SE_T.e, (ctx, lt, t) => {
    const hh = ssHand(t, 2.5, 181), pz = sEPartnerAt(t), dd = 2.85 - 0.2 * easeInOut(clamp(lt / 0.909), 2);
    const C = { f: 2900, cx: 540 + hh.x, hy: 720 + hh.y, X: pz[0] + 0.06, Y: 1.55, Z0: pz[1] - dd };
    const LtS = { x: 0.2, key: '#fff4e0', amb: '#8a7a70', rim: '#fff0cc', rimK: 1.2, k: 1 };
    cvBlurLayer(ctx, 'sE3bbg', 6, c => { sEHall(c, t, C, { doorOpen: 0, sun: 0.9, behind: sECops(C, t, LtS) }); ssHallFinish(c, t, C, { sun: 0.6 }); });
    sEPartnerWalk(ctx, C, t, { x: -0.35, key: '#fff0dc', amb: '#5a4a40', rim: '#fff2d0', rimK: 2.2, k: 0.96 });
}, { post: { grade: 'rgba(150,110,60,0.12)', vig: 0.95 }, name: 'E3b the friend: a nod to the gunman' });

// ---------------------------------------------------------------- the vault on the first afternoon
// The vault as V2 built it (ssVault), but no police beacon yet: the round door stands open on the warm hall; the light
// that pours through it is the only warm thing in the room. sEDoor(t) is the door's swing (radians about its hinge):
// wide open, then pulled to (20.454 – 20.86) and left ajar as it stayed, with a rebound on the stop.
function sEDoor(t) {
    const t0 = 20.454, t1 = 20.86, open = 1.22, ajar = 0.22;
    if (t < t0) return open;
    if (t < t1) { const u = (t - t0) / (t1 - t0); return lerp(open, ajar, u * u * (1.6 - 0.6 * u)); }
    const d = t - t1; return ajar + 0.05 * Math.exp(-d / 0.07) * Math.sin(d * 45);
}
// the share of the round opening that is still open (0 closed .. 1 wide), and the free edge's screen x
function sEGap(t) { const th = sEDoor(t); return clamp((1 - Math.cos(th)) / (1 - Math.cos(1.22))); }
function sEVaultLightCol(t, warm) {
    const L = { b: 0, beaconK: 0, lamp: 0.55 };
    return (c, X, Y, Z, k = 1) => { const l = ssVaultLight(X, Y, Z, t, L); let m = mix(c, '#04060c', 0.22); m = mix(m, mix(c, SS_LAMP, 0.55), clamp(l.lamp * 0.9 * k));
        const D = SS_VAULT.door, dd = Math.hypot(X - D.x, Y - D.y, Z - SS_VAULT.ZB); return mix(m, mix(c, '#ffc890', 0.3), clamp(warm * 0.7 / (1 + dd * dd * 0.6) * k)); };
}
// the round door, as ssVaultDoor draws it but for the afternoon: no beacon-blue on its edge, the warm hall light
// grazing the face from the gap side
function sEVaultDoor(ctx, t, C, th, lightCol, warm) {
    const V = SS_VAULT, D = V.door, xh = D.x - D.r, R = D.r;
    const W3 = (u, v, w = 0) => [xh + (R + u) * Math.cos(th) - w * Math.sin(th), D.y + v, V.ZB + (R + u) * Math.sin(th) + w * Math.cos(th)];
    const P3 = (u, v, w = 0) => cvP(C, ...W3(u, v, w));
    const N = 48, face = [], back = []; for (let i = 0; i <= N; i++) { const a = i / N * TAU; face.push(P3(Math.cos(a) * R * 0.985, Math.sin(a) * R * 0.985, 0)); back.push(P3(Math.cos(a) * R * 0.985, Math.sin(a) * R * 0.985, 0.55)); }
    ctx.beginPath(); for (let i = -N / 4; i <= N / 4; i++) { const p = face[(i + N) % N]; i === -N / 4 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); } for (let i = N / 4; i >= -N / 4; i--) { const p = back[(i + N) % N]; ctx.lineTo(p[0], p[1]); } ctx.closePath();
    const e0 = P3(R, 0, 0), e1 = P3(R, 0, 0.55); ctx.fillStyle = lg(ctx, e0[0], e0[1], e1[0], e1[1], [[0, col(mix('#62666e', '#e8b880', 0.45 * warm))], [1, col(mix('#2e3036', '#8a6040', 0.3 * warm))]]); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.5; for (const w of [0.12, 0.24, 0.36, 0.48]) { ctx.beginPath(); for (let i = -N / 4; i <= N / 4; i++) { const a = i / N * TAU, p = P3(Math.cos(a) * R * 0.985, Math.sin(a) * R * 0.985, w); i === -N / 4 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); } ctx.stroke(); }
    const c = P3(0, 0, 0), ux = P3(1, 0, 0), vy = P3(0, 1, 0);
    ctx.save(); ctx.transform(ux[0] - c[0], ux[1] - c[1], -(vy[0] - c[0]), -(vy[1] - c[1]), c[0], c[1]);
    const steel = lightCol('#727680', D.x, D.y, V.ZB - 0.3, 0.6), stD = mix(steel, '#000000', 0.5), stL = mix(steel, '#ffffff', 0.15);
    ctx.fillStyle = rg(ctx, 0.25, 0.3, 0.05, R * 1.1, [[0, col(stL)], [0.6, col(steel)], [1, col(stD)]]); ctx.beginPath(); ctx.arc(0, 0, R * 0.985, 0, TAU); ctx.fill();
    ctx.lineWidth = 0.012; for (let k = 0; k < 70; k++) { ctx.strokeStyle = col(k % 2 ? stL : stD, 0.12); ctx.beginPath(); ctx.arc(0, 0, R * (0.2 + k * 0.011), 0, TAU); ctx.stroke(); }
    ctx.strokeStyle = col(stD, 0.9); ctx.lineWidth = 0.02; for (const rr of [0.93, 0.8, 0.3]) { ctx.beginPath(); ctx.arc(0, 0, R * rr, 0, TAU); ctx.stroke(); }
    for (let k = 0; k < 8; k++) { ctx.save(); ctx.rotate(k / 8 * TAU + 0.2); ctx.fillStyle = lg(ctx, 0, -0.04, 0, 0.04, [[0, col(stL)], [1, col(stD)]]); ctx.fillRect(R * 0.34, -0.035, R * 0.56, 0.07);
        ctx.fillStyle = col(mix(stL, '#ffffff', 0.15)); ctx.beginPath(); ctx.arc(R * 0.9, 0, 0.055, 0, TAU); ctx.fill(); ctx.strokeStyle = col(stD); ctx.lineWidth = 0.01; ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = col(mix(steel, '#3a3020', 0.4)); ctx.fillRect(-0.24, 0.36, 0.48, 0.2);
    for (const dx of [-0.11, 0.11]) { ctx.fillStyle = col(mix('#f0e8d0', steel, 0.45)); ctx.beginPath(); ctx.arc(dx, 0.46, 0.07, 0, TAU); ctx.fill(); ctx.strokeStyle = col(stD); ctx.lineWidth = 0.008; ctx.beginPath(); ctx.moveTo(dx, 0.46); ctx.lineTo(dx + 0.05 * Math.cos(1 + dx * 9), 0.46 + 0.05 * Math.sin(1 + dx * 9)); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, -0.04, 0.04, 0.01, 0.2, [[0, col(stL)], [1, col(stD)]]); ctx.beginPath(); ctx.arc(0, 0, 0.17, 0, TAU); ctx.fill();
    ctx.strokeStyle = col(mix(stL, '#ffffff', 0.1)); ctx.lineWidth = 0.05; ctx.lineCap = 'round'; for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 0.15, Math.sin(a) * 0.15); ctx.lineTo(Math.cos(a) * 0.4, Math.sin(a) * 0.4); ctx.stroke();
        ctx.fillStyle = col(stL); ctx.beginPath(); ctx.arc(Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.045, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = col(stD); ctx.lineWidth = 0.035; ctx.beginPath(); ctx.arc(0, 0, 0.4, 0, TAU); ctx.stroke();
    // the hall light raking the face from the free edge (the gap)
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, R * 0.3, 0, R, 0, [[0, 'rgba(255,200,140,0)'], [1, `rgba(255,200,140,${0.35 * warm})`]]); ctx.beginPath(); ctx.arc(0, 0, R * 0.985, 0, TAU); ctx.fill();
    ctx.restore();
}
// the room, the warm hall seen through the opening (o.beyond(ctx) adds figures out there), the door redrawn over it
function sEVault(ctx, t, C, o = {}) {
    const V = SS_VAULT, D = V.door, th = sEDoor(t), g = sEGap(t);
    ssVault(ctx, t, C, { ajar: 0.22, beaconK: 0, lamp: 0.55, zNear: o.zNear });   // its own door shut (covered below): the open one would show its edge past the hole
    const dc = cvP(C, D.x, D.y, V.ZB), R = C.f * D.r / V.ZB;
    ctx.save(); ctx.beginPath(); ctx.arc(dc[0], dc[1], R, 0, TAU); ctx.clip();
    // the hall beyond: warm plaster, a sunlit window, the terrazzo, out of focus
    ctx.fillStyle = lg(ctx, 0, dc[1] - R, 0, dc[1] + R, [[0, '#c8a47a'], [0.55, '#e8c898'], [0.56, '#b89068'], [1, '#d8b088']]); ctx.fillRect(dc[0] - R, dc[1] - R, 2 * R, 2 * R);
    ctx.save(); ctx.filter = `blur(${Math.max(3, R * 0.05)}px)`; ctx.fillStyle = 'rgba(255,248,228,0.85)'; ctx.fillRect(dc[0] + R * 0.2, dc[1] - R * 0.85, R * 0.45, R * 0.8); ctx.fillStyle = 'rgba(120,80,50,0.5)'; ctx.fillRect(dc[0] - R, dc[1] + R * 0.05, 2 * R, R * 0.08);
    ctx.fillStyle = 'rgba(255,236,200,0.6)'; ctx.beginPath(); ctx.ellipse(dc[0] - R * 0.35, dc[1] - R * 0.7, R * 0.12, R * 0.12, 0, 0, TAU); ctx.fill(); ctx.restore();
    if (o.beyond) o.beyond(ctx);
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(dc[0], dc[1], R * 1.005, 0, TAU); ctx.clip(); sEVaultDoor(ctx, t, C, th, sEVaultLightCol(t, 0.3 + 0.7 * g), 0.3 + 0.7 * g); ctx.restore();
    return { dc, R, g, th };
}
// the hall light in the air of the vault: a soft shaft from the gap (drawn over everything, after the light pass),
// narrowing to the free edge as the door closes
function sEShaft(ctx, C, V, a = 0.22) {
    const D = SS_VAULT.door, xe = cvP(C, D.x - D.r + 2 * D.r * Math.cos(V.th), D.y, SS_VAULT.ZB + 2 * D.r * Math.sin(V.th))[0], xr = V.dc[0] + V.R * 0.97, xl = Math.min(xr - 6, Math.max(V.dc[0] - V.R, xe));
    const n0 = cvP(C, lerp(1.1, -0.9, V.g), 0, 1.4), n1 = cvP(C, lerp(1.6, 1.4, V.g), 0, 1.4), k = 0.25 + 0.75 * V.g;
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(18px)';
    ctx.fillStyle = lg(ctx, (xl + xr) / 2, V.dc[1], (n0[0] + n1[0]) / 2, n0[1], [[0, `rgba(255,214,160,${a * k})`], [1, 'rgba(255,214,160,0)']]);
    ctx.beginPath(); ctx.moveTo(xl, V.dc[1] - V.R * 0.85); ctx.lineTo(xr, V.dc[1] - V.R * 0.5); ctx.lineTo(n1[0], n1[1]); ctx.lineTo(n0[0], n0[1]); ctx.closePath(); ctx.fill(); ctx.restore();
}
// a hostage standing in the vault (sEStandUp's figure, arms as given): fo.arms built by armFn(Q, hd)
function sEVStand(ctx, C, X, Z, P, ex, Lt, t, armFn, o = {}) {
    if (o.skirt) P = sESkirtP(P, o.skirt);
    const fo = { bodyYaw: o.yaw ?? 0, weight: o.weight ?? 0.2, hem: sDHem(P), trousers: o.skirt ? cvHex(mix(P.skin.base || '#e0b090', '#4a2c20', 0.3)) : o.trousers,
        legs: o.legs || { L: { th: 0.03, kn: 0.07, ab: 0.06, fd: 0.45 }, R: { th: 0.07, kn: 0.1, ab: 0.03, fa: 0.05, fd: 0.6 } }, ex: Object.assign({ blink: hxBlink(t, (P.seed || 3) + 11, 2.7) }, ex) };
    const Q = sDFigAt(C, X, Z, P, fo), hd = sEHead(Q, P, fo), s = Q.s; fo.arms = armFn(Q, hd, Q.s);
    const hang = sd => { const A = fo.arms[sd]; return A && A.w[1] > Q.sL[1] + 500 * s ? [[A.elbow, A.w, 60 * s], [A.w, [A.w[0] + (A.w[0] - A.elbow[0]) * 0.5, A.w[1] + (A.w[1] - A.elbow[1]) * 0.5], 55 * s]] : []; };
    sDDraw(ctx, Q, P, fo, Lt, t, { shA: 0.5, after: o.skirt ? c => sESkirt(c, Q, P, fo, Lt, o.skirt, { avoid: [...hang('L'), ...hang('R')] }) : null });
    return { Q, hd };
}
// arms: hugging herself (forearms crossed, hands on the upper arms), hands at the mouth (fingers together), hands up
const sEArmMouth = (Q, hd, s, t) => ({ L: { w: [hd[0] - 30 * s + 4 * s * Math.sin(t * 43), hd[1] + 250 * s], elbow: [Q.sL[0] + 30 * s, Q.sL[1] + 420 * s], hand: { pose: 'flat', roll: 1.45, size: 0.86 } },
                                       R: { w: [hd[0] + 40 * s + 4 * s * Math.cos(t * 39), hd[1] + 290 * s], elbow: [Q.sR[0] - 20 * s, Q.sR[1] + 440 * s], hand: { pose: 'flat', roll: 1.45, size: 0.86 } } });
const sEArmUp = (Q, hd, s, t, k = 1) => { const up = sd => { const S = sd < 0 ? Q.sL : Q.sR, q = 7 * s * Math.sin(t * 41 + sd); return { w: [S[0] + sd * lerp(90, 330, k) * s + q, S[1] + lerp(560, -230, k) * s], elbow: [S[0] + sd * lerp(70, 400, k) * s, S[1] + lerp(300, 240, k) * s], hand: { pose: k > 0.4 ? 'open' : 'relaxed', roll: 0.05, size: 0.9 } }; }; return { L: up(-1), R: up(1) }; };
// the hands clasped at the breastbone, fingers locked, trembling (k: how high, 0 the waist .. 1 under the chin)
const sEArmClasp = (Q, hd, s, t, k = 0.3, P = null, Lt = null) => { const cx = (Q.sL[0] + Q.sR[0]) / 2, cy = lerp(Q.sL[1] + 430 * s, hd[1] + 250 * s, k), tr = 3.5 * s * Math.sin(t * 47), tr2 = 3 * s * Math.cos(t * 41);
    const hf = (sd, rot) => (c, q) => cvHand2(c, q.wx, q.wy, 1, rot, sd, P.skin, Lt, { poseA: 'clasp', poseB: 'fist', k: 0.35, roll: 0.3 + 0.12 * Math.sin(t * 9), size: 0.86 });
    return { L: { w: [cx - 24 * s + tr, cy + tr2], elbow: [Q.sL[0] - 25 * s, Q.sL[1] + 400 * s], hand: { pose: 'clasp' }, handFn: P ? hf(-1, 1.45) : undefined },
             R: { w: [cx + 22 * s + tr, cy + 12 * s + tr2], elbow: [Q.sR[0] + 25 * s, Q.sR[1] + 410 * s], hand: { pose: 'clasp' }, handFn: P ? hf(1, -1.45) : undefined } }; };
const sEArmCollar = (Q, hd, s, t) => ({ L: { w: [Q.sL[0] - 10 * s, Q.sL[1] + 780 * s], elbow: [Q.sL[0] - 40 * s, Q.sL[1] + 420 * s], hand: { pose: 'relaxed', roll: 0.7 } },
                                        R: { w: [hd[0] + 50 * s, hd[1] + 420 * s], elbow: [Q.sR[0] + 160 * s, Q.sR[1] + 400 * s], hand: { pose: 'fist', roll: 1.1, size: 0.88 } } });

// ---------------------------------------------------------------- E5 · into the vault (19.546 – 20.909)
// Inside the vault, low and close: the round door wide open on the warm hall; the gunman (foreground left, big) has the
// gun on them; the four have been pushed in and stand back against the deposit boxes: Elin (back, left) hands at her
// mouth, Karin (centre) hugging herself, Maj clutching her collar, Sven (right) hands still half up. In the opening the
// partner, a dark shape against the hall. 20.0 (brass) the gun jerks; 20.454 the partner swings the door to: the warm
// light narrows across their faces to a slit, the heavy door lands on its stop (20.86) and rebounds.
function sEVaultCast(ctx, C, t, tm, Lt, o = {}) {
    const at = (n, d) => (o.pos && o.pos[n]) || d;
    const B = sd => ssFearBreath(tm, sd, 2.4, 0.5), g = sEGap(t), jk = ssGasp(tm, 20.0, 0.05, 0.35), sl = ssGasp(tm, 20.86, 0.03, 0.4);
    const look = (dx) => ({ lookX: dx, lookY: -0.05 });
    // Elin, back left against the boxes
    { const b = B(61), d = ssDart(tm, 61, 0.1, 3.0);
      sEVStand(ctx, C, ...at('elin', [-0.62, 4.25]), sEP('elin'), { yaw: 0.25, lookX: 0.8 + d.x - 0.5 * (1 - g), lookY: d.y, fearBrow: 0.9, browUp: 0.6 + 0.3 * sl, wide: 0.5 + 0.4 * sl, breath: 0.4 + 0.5 * b.br, shoulders: 0.5 + 0.3 * sl }, Lt, tm, (Q, hd, s) => sEArmMouth(Q, hd, s, tm), { yaw: 0.2, trousers: '#5a3a22' }); }
    // Sven, right, by the boxes
    { const b = B(47);
      sEVStand(ctx, C, ...at('sven', [1.8, 4.25]), sEP('sven'), { yaw: -0.35, lookX: -0.6, lookY: 0.05, fearBrow: 0.7, browUp: 0.6 + 0.3 * jk, wide: 0.4 + 0.4 * jk, jaw: 0.06 + 0.1 * jk, breath: 0.4 + 0.5 * b.br, shoulders: 0.5 + 0.3 * jk }, Lt, tm, (Q, hd, s) => sEArmUp(Q, hd, s, tm, 0.55 + 0.2 * jk), { yaw: -0.3 }); }
    // Maj, right, nearer
    { const b = B(53);
      sEVStand(ctx, C, ...at('maj', [1.38, 3.7]), sEP('maj'), { yaw: -0.4, lookX: -0.7 + 0.3 * (1 - g), lookY: 0.05, fearBrow: 0.9, browIn: 0.6, browUp: 0.5 + 0.3 * sl, wide: 0.3 + 0.4 * sl, press: 0.3, lipQ: 0.5, breath: 0.4 + 0.5 * b.br, shoulders: 0.6 }, Lt, tm, (Q, hd, s) => sEArmCollar(Q, hd, s, tm), { yaw: -0.35, skirt: '#4a3a2a' }); }
    // Karin, centre, in front of the door's lower half
    { const F = sAKarinFear(tm, { seed: 37, rate: 2.6, sh: 0.5, lipQ: 0.6 });
      sEVStand(ctx, C, ...at('karin', [0.02, 3.0]), sEP('karin'), sAMerge(F.e, { yaw: lerp(0.55, -0.35, smooth(span(tm, 20.5, 20.75))), lookX: lerp(0.7, -0.6, smooth(span(tm, 20.48, 20.7))) + F.dart[0], lookY: 0.05 + F.dart[1], wide: 0.5 + 0.4 * sl, browUp: 0.5 + 0.4 * sl, shoulders: F.e.shoulders + 0.3 * sl }), Lt, tm, (Q, hd, s) => sEArmClasp(Q, hd, s, tm, 0.3, sEP('karin'), Lt), { yaw: 0.1, skirt: '#6e1f2c' }); }
}
shot2(SE_T.e, SE_T.f, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 191), z = easeInOut(clamp(lt / 1.364), 2), sl = ssGasp(t, 20.86, 0.02, 0.25);
    const C = cvCam({ f: lerp(1350, 1400, z), cx: 540 + hh.x + Math.sin(t * 70) * 6 * sl, hy: 1000 + hh.y + 8 * sl, X: 0.2, Y: 1.05 }); C.near = 0.6;
    const V = sEVault(ctx, t, C, { beyond: c => {
        // the partner outside in the hall light: a dark shape, his arm out to the door's edge as he swings it to
        const P = ssV3Cast('partner', t), Lb = { x: 0.1, key: '#5a4a44', amb: '#1a120e', rim: '#fff0cc', rimK: 3.0, k: 0.4 }, push = smooth(span(t, 20.4, 20.8));
        const fo = { bodyYaw: -0.35, weight: 0.3, hem: CV2_BODY.manFull.hip[1] + 160, legs: { L: { th: 0.05, kn: 0.1, ab: 0.06, fd: -0.4 }, R: { th: -0.1, kn: 0.2, ab: 0.04, fa: 0.06, fd: 0.4 } }, ex: { yaw: -0.3, lookX: -0.4, browDown: 0.4 } };
        const Q = sDFigAt(C, lerp(0.95, 0.55, push), 6.1, P, fo), s = Q.s, de = cvP(C, SS_VAULT.door.x - SS_VAULT.door.r + 2 * SS_VAULT.door.r * Math.cos(sEDoor(t)) * 0.84, 1.1, SS_VAULT.ZB + 0.1 + 2 * SS_VAULT.door.r * Math.sin(sEDoor(t)) * 0.84);   // on the door's outer face, behind its edge
        fo.arms = { L: { w: [lerp(Q.sL[0] - 30 * s, de[0], push), lerp(Q.sL[1] + 780 * s, de[1], push)], elbow: [lerp(Q.sL[0] - 40 * s, Q.sL[0] - 200 * s, push), lerp(Q.sL[1] + 420 * s, Q.sL[1] + 330 * s, push)], hand: { pose: push > 0.4 ? 'flat' : 'relaxed', roll: 0.6 } }, R: { w: [Q.sR[0] + 20 * s, Q.sR[1] + 790 * s], elbow: [Q.sR[0] + 40 * s, Q.sR[1] + 420 * s], hand: { pose: 'relaxed', roll: 0.6 } } };
        sDDraw(c, Q, P, fo, Lb, t, { shA: 0.2 }); } });
    const Lt = { x: 0.35, key: '#ffd8b0', amb: '#1c2238', rim: '#ffcf98', rimK: 0.6 + 1.2 * V.g, k: 0.78 + 0.18 * V.g };
    sEVaultCast(ctx, C, t, t, Lt);
    // the room's light: the lamp, the warm wedge from the door on the floor and on them (it slides to the gap side and
    // dies as the door closes)
    const fp = (X, Y, Z, r, c, a) => { const p = cvP(C, X, Y, Z), s = C.f / Z; return { x: p[0], y: p[1], r: r * s, c, a }; }, gx = lerp(1.15, 0.45, V.g);
    ssVaultFinish(ctx, t, C, { amb: col(mix('#20283e', '#4a3a34', 0.6 * V.g)), beaconK: 0, lamp: 0.55, lights: [fp(gx, 1.1, 4.6, 1.4, '#ffd0a0', 0.25 + 0.65 * V.g), fp(gx, 0.0, 3.6, 1.1, '#ffc890', 0.2 + 0.5 * V.g),
        fp(0.02, 1.7, 3.0, 0.4, '#ffd8b0', 0.18 + 0.22 * V.g), fp(1.38, 1.5, 3.7, 0.5, '#ffd8b0', 0.3 + 0.3 * V.g), fp(-0.62, 1.5, 4.25, 0.45, '#ffd0a8', 0.3)] });
    sEShaft(ctx, C, V, 0.2);
    // the gunman, foreground left, big, in the shadow by the lamp (drawn after the room's light: he is between us and
    // it): the gun levelled at them; on 20.0 it jerks
    { const P = ssV3Cast('gunman', t), jk = ssGasp(t, 20.0, 0.05, 0.3), LtG = { x: 0.6, key: '#d8b898', amb: '#10141f', rim: '#ffcf98', rimK: 1.2 + 1.2 * V.g, k: 0.5 + 0.12 * V.g };
      sEGunStand(ctx, C, -0.66, 2.5, P, LtG, t, { yaw: 0.45, aim: 0.6 + 0.12 * jk, rot: 0.1 + 0.1 * jk, dx: 30 * jk, dy: -25 * jk,
          ex: { yaw: 0.55, lookX: 0.8, lookY: 0.0, browDown: 0.85, browIn: 0.4, jaw: 0.22 * jk, teethOnly: 0.3, blink: hxBlink(t, 311, 3.1) * (1 - jk) } }); }
}, { post: { grade: 'rgba(60,60,110,0.14)', vig: 1.0 }, name: 'E5 into the vault: the door swings to' });

// a static layer rendered once and kept (E6's out-of-focus door, E7's frozen frame): fn draws at identity into a
// W x H canvas; blur px is applied once. Every input is fixed, so the result is the same whichever frame asks first.
const SE_CACHE = {};
function sEStatic(key, px, fn) {
    if (SE_CACHE[key]) return SE_CACHE[key];
    const a = document.createElement('canvas'); a.width = W; a.height = H; const x = a.getContext('2d'); fn(x);
    if (px > 0) { const b = document.createElement('canvas'); b.width = W; b.height = H; const y = b.getContext('2d'); y.filter = `blur(${px}px)`; y.drawImage(a, 0, 0); SE_CACHE[key] = b; return b; }
    return (SE_CACHE[key] = a);
}

// ---------------------------------------------------------------- E6 · Karin, close (20.909 – 21.364)
// Low three-quarters, looking up at her past the caged lamp: the shut door out of focus at screen right, the bulb's
// halo over her shoulder. She faces the gunman (off screen left), her right fist gathering her collar at the throat,
// her left arm clamped across her waist, the hand gripping her right elbow; both tremble. The breath short and high:
// the shoulders rise on every intake. Her eyes dart to the door and back to him (20.95 / 21.06 / 21.14 / 21.25).
// her hands (drawn after the face, in the arms' frames): the right a fist at the collar, the knuckles to us, the
// fingers curled into the blouse; the left round the right elbow from below, the fingers together over its front
function sEKarinHands(ctx, late, P, Lt, t, sh) {
    const L = late.R; if (!L) return; ctx.save(); ctx.setTransform(L.M); const q = L.q;
    cvHand2(ctx, q.wx + q.fwdx * 4, q.wy + q.fwdy * 4, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2 + 0.1 + 0.05 * sh * Math.sin(t * 37), 1, P.skin, Lt, { pose: 'fist', roll: 0.6, size: 0.86 }); ctx.restore();
}
// the left hand round the right elbow, drawn inside its own arm (before the right arm, which covers the fingers)
function sEKarinGrip(P, Lt, t, sh) { return (c, q) => { cvHand2(c, q.wx + q.fwdx * 2, q.wy + q.fwdy * 2, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2 - 0.5 + 0.04 * sh * Math.sin(t * 33), -1, P.skin, Lt, { pose: 'hold', roll: 0.35, size: 0.84 }); return null; }; }
// the eyes: to the door (screen right), back to him (screen left), twice, the last one held into the stop
const SE_DARTS = [[20.95, 1], [21.06, 0], [21.14, 1], [21.25, 0]];
function sEDartAt(t) { let v = 0; for (const [t0, to] of SE_DARTS) { const k = smooth(span(t, t0, t0 + 0.045)); v = lerp(v, to, k); } return v; }
function sEKarinClose(ctx, t, tm, fx, fy, s, o = {}) {
    const P = sEP('karin'), F = sAKarinFear(tm, { seed: 37, rate: 3.3, sh: 0.5, lipQ: 0.75 });
    const door = sEDartAt(tm), back = smooth(span(tm, 21.25, 21.3));
    // the intake: a quick lift of the shoulders and chest on each breath (F.br 0..1), on top of the fear's own
    const inh = o.still ? 0.5 : F.br, lift = (10 + 14 * inh) * s;
    const ex = sAMerge(F.e, { yaw: -0.3 + 0.06 * door, pitch: -0.1, lookX: lerp(-0.75, 0.85, door) + 0.25 * F.dart[0], lookY: -0.08 + F.dart[1], wide: 0.45 + 0.3 * back, browUp: 0.5 + 0.2 * back, fearBrow: 0.85, browIn: 0.55, tear: 0.3,
        shoulders: 0.35 + 0.32 * inh, breath: 0.3 + 0.6 * inh, blink: o.still ? 0 : hxBlink(tm, 41, 2.2), roll: -0.035 });
    if (o.still) ex.still = true;
    const Lt = { x: -0.55, key: '#e9c8a4', amb: '#262c44', rim: '#ffc890', rimK: 1.4, k: 0.85 };
    const sh = o.still ? 0 : 1, late = {}, keep = sd => (c, q) => { late[sd] = { M: c.getTransform(), q }; return null; };
    const trL = 3.5 * s * sh * Math.sin(tm * 43), trR = 4.0 * s * sh * Math.cos(tm * 39), up = -lift * 0.6;
    const arms = { L: { w: [fx + 150 * s + trL, fy + 715 * s + up], elbow: [fx - 200 * s, fy + 735 * s + up * 0.5], hand: { pose: 'hold' }, handFn: sEKarinGrip(P, Lt, tm, sh), topLit: true },
                   R: { w: [fx + 40 * s + trR, fy + 455 * s + up + trR * 0.4], elbow: [fx + 195 * s, fy + 712 * s + up * 0.7], hand: { pose: 'fist' }, handFn: keep('R'), topLit: true } };
    hvFace(ctx, fx, fy, s, P, ex, Lt, tm, { arms });
    // the blouse gathered in her fist: a few folds pulled toward it from the collar and the placket
    { const fxp = arms.R.w[0] - 20 * s, fyp = arms.R.w[1] - 120 * s; ctx.save(); ctx.strokeStyle = 'rgba(110,100,120,0.35)'; ctx.lineCap = 'round'; ctx.lineWidth = 3 * s;
      for (const [dx, dy] of [[-120, 40], [-90, 110], [-30, 140], [60, 120]]) { ctx.beginPath(); ctx.moveTo(fxp + dx * s, fyp + dy * s); ctx.quadraticCurveTo(fxp + dx * 0.4 * s, fyp + dy * 0.6 * s, fxp + dx * 0.12 * s, fyp + dy * 0.15 * s); ctx.stroke(); }
      ctx.restore(); }
    sEKarinHands(ctx, late, P, Lt, tm, sh);
    ssCatch(ctx, cvEyes(fx, fy, s, P, ex), s, '#ffe0b8', 0.5, { open: 1 - clamp(ex.blink || 0) });
    return ex;
}
shot2(SE_T.f, SE_T.g, (ctx, lt, t) => {
    const hh = ssHand(t, 2.5, 203), z = lerp(1.0, 1.03, easeInOut(clamp(lt / 0.455), 2));
    // the vault behind and above her from low down, far out of focus (rendered once): the caged lamp over her shoulder,
    // the shut door at screen right
    const bg = sEStatic('e6bgLow', 11, c => { const C = cvCam({ f: 1500, cx: 540, hy: 640, X: -0.35, Y: 0.95 }); C.near = 0.6; const V = sEVault(c, 21.05, C, {});
        ssVaultFinish(c, 21.05, C, { amb: '#20283e', beaconK: 0, lamp: 0.95, lights: [] }); sEShaft(c, C, V, 0.18); });
    ctx.save(); ctx.translate(540 + hh.x * 0.5, 900 + hh.y * 0.5); ctx.scale(1.05, 1.05); ctx.translate(-540, -900); ctx.drawImage(bg, 0, 0); ctx.restore();
    ctx.save(); ctx.translate(540 + hh.x, 700 + hh.y); ctx.scale(z, z); ctx.translate(-540, -700);
    sEKarinClose(ctx, t, t, 585, 400, 1.15);
    // the lamp's warm spill down the side of her face and shoulder (screen left), the cold vault on the other side
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(30px)'; ctx.fillStyle = rg(ctx, 300, 160, 20, 620, [[0, 'rgba(255,196,130,0.26)'], [1, 'rgba(255,196,130,0)']]);
    ctx.fillRect(0, 0, 1080, 1300); ctx.restore();
    ctx.restore();
    // low down, the foreground falls into the dark; the gunman's SMG in from the bottom left, far out of focus, on her
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, 1300, 0, 1920, [[0, 'rgba(20,22,40,0)'], [1, 'rgba(20,22,40,0.85)']]); ctx.fillRect(0, 1300, 1080, 620); ctx.restore();
    cvBlurLayer(ctx, 'sE6gun', 16, c => { const P = sEP('gunman'), LtG = { x: -0.6, key: '#ffd0a0', amb: '#1a1e30', rim: '#ffc890', rimK: 1.2, k: 0.7 }, gx = 150 + hh.x * 1.6, gy = 1760 + hh.y * 1.6, gr = -0.62;
        c.lineCap = 'round'; c.strokeStyle = shade(P.leather, 0.55); c.lineWidth = 260; c.beginPath(); c.moveTo(-260, 2160); c.lineTo(gx - 40, gy + 120); c.stroke();
        c.strokeStyle = col(LtG.rim, 0.25); c.lineWidth = 14; c.beginPath(); c.moveTo(-180, 1990); c.lineTo(gx - 110, gy - 8); c.stroke();
        ssGun(c, gx, gy, 9, gr, LtG, {}); cvHand2(c, gx + 6, gy + 30, 2.3, gr + Math.PI / 2, 1, P.skin, LtG, { pose: 'fist', roll: 0.9, size: 1 }); });
}, { post: { grade: 'rgba(50,60,110,0.16)', vig: 1.1 }, name: 'E6 Karin, low: fist at her collar, eyes darting to the door' });

// ---------------------------------------------------------------- E7 · the stop (21.364 – 21.818): held
// The music stops; only the heartbeat. Total stillness: one held image, everything frozen at 21.3636. Low, past the
// gunman's fist on the gun's grip (foreground, the leather cuff from the left), the four against the vault wall in
// the cold light, the door shut behind them. The image breathes only with the two heartbeats (21.364, 21.528): a
// small push and a darkening at the edges.
const SE_TF = 21.3636;
const SE_POS7 = { elin: [-0.35, 4.3], karin: [0.25, 3.05], sven: [0.95, 4.35], maj: [1.3, 3.5] };
shot2(SE_T.g, SE_T.h, (ctx, lt, t) => {
    const img = sEStatic('e7still', 0, c => {
        const tF = SE_TF, C = cvCam({ f: 1400, cx: 540, hy: 940, X: 0.3, Y: 1.05 }); C.near = 0.6;
        const V = sEVault(c, tF, C, {});
        const Lt = { x: 0.35, key: '#e0d0c0', amb: '#1c2238', rim: '#ffcf98', rimK: 0.9, k: 0.78 };
        sEVaultCast(c, C, tF, tF, Lt, { pos: SE_POS7 });
        const fp = (X, Y, Z, r, cc, a) => { const p = cvP(C, X, Y, Z), s = C.f / Z; return { x: p[0], y: p[1], r: r * s, c: cc, a }; };
        ssVaultFinish(c, tF, C, { amb: '#20283e', beaconK: 0, lamp: 0.55, lights: [fp(1.15, 1.1, 4.6, 1.2, '#ffd0a0', 0.3), fp(0.25, 1.65, 3.05, 0.45, '#ffd8b0', 0.25), fp(1.3, 1.55, 3.5, 0.45, '#ffd8b0', 0.22), fp(-0.35, 1.55, 4.3, 0.4, '#ffd8b0', 0.2)] });
        sEShaft(c, C, V, 0.16);
        // the gunman in the foreground, the gun on them, everything stopped (no blink, the mouth shut)
        const P = ssV3Cast('gunman', tF), LtG = { x: 0.6, key: '#d8b898', amb: '#10141f', rim: '#c8d4f8', rimK: 1.3, k: 0.52 };
        sEGunStand(c, C, -0.42, 2.15, P, LtG, tF, { yaw: 0.45, aim: 0.62, rot: 0.06, ex: { yaw: 0.5, lookX: 0.85, lookY: 0.02, browDown: 0.9, browIn: 0.45, jaw: 0.0, blink: 0, still: true } });
    });
    const hb = ssGasp(t, 21.3636, 0.02, 0.15) + 0.8 * ssGasp(t, 21.5284, 0.02, 0.15), z = 1 + 0.02 * smooth(clamp(lt / 0.4545)) + 0.014 * hb;
    ctx.save(); ctx.translate(540, 820); ctx.scale(z, z); ctx.translate(-540, -820); ctx.drawImage(img, 0, 0); ctx.restore();
    // the held breath: drained of colour, the edges closing in on each beat
    ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${0.38 + 0.12 * hb})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.fillStyle = rg(ctx, 540, 820, 380, 1250, [[0, 'rgba(0,0,0,0)'], [1, `rgba(2,3,8,${0.25 + 0.3 * hb})`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: 'rgba(40,50,100,0.16)', vig: 1.0 }, name: 'E7 the stop: held, the heartbeat' });
