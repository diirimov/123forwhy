// ============================================================================
// STOCKHOLM SYNDROME — 1973 · figures placed in the sets (metres, through cvCam) and their period accessories:
//   ssAt           a world point -> screen point and the face scale s there (a head is ~435 face units, ~0.23 m)
//   ssBlanket      a wool blanket drawn round a sitting figure, from the shoulders over drawn-up knees to the floor:
//                  folds that follow the body, a woven stripe, the light from the rig, a rim on the lit edge
//   ssSitter       a hostage sitting on the floor (the bust from hvFace + the blanket), optionally with the hands
//                  holding the blanket's edges together at the chest
//   ssLyer         a hostage lying on her side under a blanket, her head on a folded coat
//   ssGunmanFig    the gunman standing, full length, the submachine gun held in both hands (grip and magazine)
// ============================================================================
'use strict';
function ssAt(C, X, Y, Z) { const p = cvP(C, X, Y, Z); return { x: p[0], y: p[1], s: 0.23 * C.f / Z / 435, px: C.f / Z }; }
// the blanket: (x, yTop) the middle of the shoulder line, half-width w, floor at yF, knees at kx (offset from x), kh up
function ssBlanket(ctx, x, yTop, yF, w, Lt, t, o = {}) {
    const c = o.col || '#6a6a58', st = o.stripe || '#a8402c', lx = Lt.x ?? 0.5, kx = o.kx ?? 0.25, kh = o.kh ?? 0.45, H = yF - yTop, br = (o.breath || 0) * w * 0.02;
    // the outline: wrapped over both shoulders (rounded by the arms under it), its two edges meeting in a V at the
    // chest where the collar shows, falling to the floor; on the knee side it rides over the drawn-up knees
    const yS = yTop - br, kY = yTop + Math.min(H * (0.5 - kh * 0.25), w * 2.2);
    const pts = [[x - w * 0.3, yS - w * 0.03], [x - w * 0.72, yS + w * 0.01], [x - w * 0.98, yS + w * 0.15], [x - w * 1.08, yS + w * 0.5], [x - w * 1.14, lerp(yS + w * 0.5, yF, 0.4)], [x - w * 1.3, lerp(yS + w * 0.5, yF, 0.8)], [x - w * 1.45, yF],
        [x + kx * w * 0.4, yF + H * 0.012], [x + w * (1.55 + kx), yF], [x + w * (1.4 + kx), lerp(kY, yF, 0.5)], [x + w * (1.18 + kx * 0.9), kY], [x + w * 1.06, yS + w * 0.5], [x + w * 0.98, yS + w * 0.15], [x + w * 0.72, yS + w * 0.01], [x + w * 0.3, yS - w * 0.03],
        [x + w * 0.08, yS + w * 0.55], [x - w * 0.02, yS + w * 0.62]];
    const path = () => smoothPath(ctx, pts, true, 0.5);
    ctx.save(); path();
    ctx.fillStyle = lg(ctx, x - w * 1.5, 0, x + w * 1.6, 0, [[0, col(_dk(c, 0.45 - lx * 0.25))], [0.5 + lx * 0.2, col(mix(c, Lt.key || '#fff', 0.12 * (Lt.k ?? 1)))], [1, col(_dk(c, 0.4 + lx * 0.25))]]); ctx.fill();
    ctx.clip();
    // light from above on the shoulders, dark where it pools on the floor
    ctx.fillStyle = lg(ctx, 0, yS, 0, yS + w * 0.6, [[0, col(mix(c, Lt.key || '#fff', 0.25 * (Lt.k ?? 1)), 0.6)], [1, col(c, 0)]]); ctx.fillRect(x - w * 3, yS - w, w * 6, w * 1.8);
    ctx.fillStyle = lg(ctx, 0, yTop + H * 0.6, 0, yF, [[0, col(_dk(c, 0.6), 0)], [1, col(_dk(c, 0.6), 0.55)]]); ctx.fillRect(x - w * 3, yTop, w * 6, H * 1.1);
    // the knee: a lit dome with a shadow under it
    const kxp = x + (0.55 + kx * 0.8) * w, kyp = kY;
    ctx.fillStyle = rg(ctx, kxp + lx * w * 0.2, kyp - w * 0.1, 2, w * 0.9, [[0, col(mix(c, Lt.key || '#fff', 0.25 * (Lt.k ?? 1)), 0.7)], [1, col(c, 0)]]); ctx.fillRect(x - w * 3, yTop, w * 6, H);
    ctx.fillStyle = rg(ctx, kxp, kyp + w * 0.6, 2, w * 0.8, [[0, col(_dk(c, 0.55), 0.45)], [1, col(c, 0)]]); ctx.fillRect(x - w * 3, yTop, w * 6, H);
    // folds: long soft creases from the shoulders and the knee
    const r = rngFrom(o.seed || 7); ctx.lineCap = 'round';
    for (let k = 0; k < 8; k++) { const a = (k + r() * 0.6) / 8, sx = x + (a - 0.5) * w * 2.0, sy = yS + w * (0.15 + r() * 0.35), ex = sx + (sx - x) * 0.35 + (r() - 0.5) * w * 0.3, ey = yF - H * r() * 0.08, mx = lerp(sx, ex, 0.5) + (r() - 0.5) * w * 0.3;
        ctx.strokeStyle = col(_dk(c, 0.5), 0.32); ctx.lineWidth = Math.max(1.5, w * 0.05); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, lerp(sy, ey, 0.5), ex, ey); ctx.stroke();
        ctx.strokeStyle = col(mix(c, Lt.key || '#fff', 0.3), 0.16); ctx.lineWidth = Math.max(1, w * 0.025); ctx.beginPath(); ctx.moveTo(sx + w * 0.04, sy); ctx.quadraticCurveTo(mx + w * 0.04, lerp(sy, ey, 0.5), ex + w * 0.04, ey); ctx.stroke(); }
    // a woven stripe near the hem, following the drape
    if (st) { const yy = Math.min(yF - w * 0.4, yS + w * 2.6); for (const [dy, lw] of [[0, 0.045], [w * 0.09, 0.02]]) { ctx.strokeStyle = col(st, 0.75); ctx.lineWidth = Math.max(1.5, w * lw); ctx.beginPath(); ctx.moveTo(x - w * 1.6, yy + dy + w * 0.1); ctx.quadraticCurveTo(x, yy + dy - w * 0.15, x + w * 1.9, yy + dy + w * 0.12); ctx.stroke(); } }
    // the wool: a fine speckle
    ctx.fillStyle = col(_dk(c, 0.3), 0.22); for (let k = 0; k < 80; k++) ctx.fillRect(x + (r() - 0.5) * w * 3, yS + r() * H, Math.max(1, w * 0.02), Math.max(1, w * 0.012));
    ctx.restore();
    // the edges of the V: the blanket's thickness, a lighter turned-over edge
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = col(mix(c, Lt.key || '#fff', 0.22)); ctx.lineWidth = Math.max(2, w * 0.07);
    ctx.beginPath(); ctx.moveTo(x - w * 0.3, yS - w * 0.02); ctx.quadraticCurveTo(x - w * 0.12, yS + w * 0.3, x - w * 0.02, yS + w * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w * 0.3, yS - w * 0.02); ctx.quadraticCurveTo(x + w * 0.16, yS + w * 0.3, x + w * 0.06, yS + w * 0.56); ctx.stroke(); ctx.restore();
    if (o.rim) { ctx.save(); path(); ctx.clip(); ctx.strokeStyle = col(o.rim, o.rimK ?? 0.5); ctx.lineWidth = Math.max(2, w * 0.08); ctx.filter = `blur(${Math.max(1, w * 0.03)}px)`; path(); ctx.stroke(); ctx.restore(); }
    return { pts, knee: [kxp, kyp] };
}
// a hostage sitting against a wall at world (X, Z) (the floor), the blanket round the shoulders; ex the face; o.hands
function ssSitter(ctx, C, X, Z, P, ex, Lt, t, o = {}) {
    const hy = o.seat ?? 0.86, A = ssAt(C, X, hy, Z), F = ssAt(C, X, 0, Z), s = A.s * (o.k ?? 1);
    const e = Object.assign({ breath: 0.35 + 0.25 * Math.sin(t * (o.rate ?? 2.2) + (P.seed || 0)) }, ex);
    ctx.save(); if (o.clip) { o.clip(ctx); ctx.clip(); }
    ctx.save(); ctx.beginPath(); ctx.rect(A.x - 2000 * s, A.y - 2000 * s, 4000 * s, 2000 * s + 600 * s); ctx.clip();   // the bust ends under the blanket
    hvFace(ctx, A.x, A.y, s, P, e, Lt, t, { arms: { L: false, R: false } }); ctx.restore();
    const b = ssBlanket(ctx, A.x + (o.bx || 0) * s, A.y + 296 * s - e.breath * 10 * s - (e.shoulders || 0) * 30 * s, F.y, 345 * s, Lt, t, Object.assign({ breath: e.breath }, o.blanket || {}));
    if (o.hands) {   // the hands hold the blanket's edges together under the chin: knuckles to us, fingers curled over the wool
        const hy2 = A.y + 470 * s - e.breath * 8 * s;
        cvHand2(ctx, A.x - 60 * s, hy2 + 60 * s, s * 0.95, -0.35, 1, P.skin, Lt, { poseA: 'clasp', poseB: 'fist', k: o.grip ?? 0.3, roll: 0.15 });
        cvHand2(ctx, A.x + 40 * s, hy2 + 90 * s, s * 0.95, 0.3, -1, P.skin, Lt, { poseA: 'clasp', poseB: 'fist', k: o.grip ?? 0.3, roll: 0.1 });
        // the blanket's edge folding over the fingers
        ctx.fillStyle = col(_dk((o.blanket || {}).col || '#6a6a58', 0.2)); smoothPath(ctx, [[A.x - 170 * s, hy2 + 140 * s], [A.x - 20 * s, hy2 + 110 * s], [A.x + 150 * s, hy2 + 150 * s], [A.x + 130 * s, hy2 + 230 * s], [A.x - 150 * s, hy2 + 220 * s]], true, 0.7); ctx.fill();
    }
    ctx.restore();
    return { A, F, s, b };
}
// a hostage lying on her side under a blanket (head toward -X), seen from the side at world (X, Z)
function ssLyer(ctx, C, X, Z, P, ex, Lt, t, o = {}) {
    const A = ssAt(C, X, 0.2, Z), F = ssAt(C, X, 0, Z), s = A.s, L = 1.55 * C.f / Z, br = 0.5 + 0.5 * Math.sin(t * 1.6 + 2);
    // the folded coat under her head
    ctx.fillStyle = col(o.coat || '#5a3a24'); ctx.beginPath(); ctx.roundRect(A.x - L * 0.56, F.y - L * 0.07, L * 0.24, L * 0.07, L * 0.03); ctx.fill();
    // the head (in profile-ish 3/4, turned up a little), the hair spread
    { const hx = A.x - L * 0.42, hy = F.y - L * 0.12; ctx.save(); ctx.beginPath(); ctx.ellipse(hx - 40 * s, hy, 330 * s, 260 * s, 0, 0, TAU); ctx.clip();
      hvFace(ctx, hx, hy, s, P, Object.assign({ yaw: 0.3, roll: -1.35, blink: 1, shut: 1 }, ex), Lt, t, { arms: { L: false, R: false } }); ctx.restore(); }
    // the body under the blanket: hip high, legs drawn up a little
    const c = o.col || '#5a6a5a', y0 = F.y, pts = [[A.x - L * 0.36, y0 - L * 0.1 - br * L * 0.006], [A.x - L * 0.1, y0 - L * 0.14 - br * L * 0.01], [A.x + L * 0.12, y0 - L * 0.17], [A.x + L * 0.32, y0 - L * 0.12], [A.x + L * 0.52, y0 - L * 0.08], [A.x + L * 0.62, y0 - L * 0.02], [A.x + L * 0.6, y0 + L * 0.01], [A.x - L * 0.4, y0 + L * 0.01]];
    smoothPath(ctx, pts, true, 0.7); ctx.fillStyle = lg(ctx, 0, y0 - L * 0.18, 0, y0, [[0, col(mix(c, Lt.key || '#fff', 0.2))], [0.6, col(c)], [1, col(_dk(c, 0.55))]]); ctx.fill();
    ctx.save(); smoothPath(ctx, pts, true, 0.7); ctx.clip(); ctx.strokeStyle = col(_dk(c, 0.5), 0.35); ctx.lineWidth = Math.max(1.5, L * 0.008);
    for (let k = 0; k < 5; k++) { const xx = A.x + L * (-0.25 + k * 0.18); ctx.beginPath(); ctx.moveTo(xx, y0 - L * 0.16); ctx.quadraticCurveTo(xx + L * 0.05, y0 - L * 0.07, xx + L * 0.02, y0); ctx.stroke(); }
    ctx.strokeStyle = col(o.stripe || '#c8a050', 0.7); ctx.lineWidth = Math.max(1.5, L * 0.012); ctx.beginPath(); ctx.moveTo(A.x + L * 0.42, y0 - L * 0.12); ctx.quadraticCurveTo(A.x + L * 0.5, y0 - L * 0.05, A.x + L * 0.46, y0 + L * 0.01); ctx.stroke(); ctx.restore();
    if (o.rim) { ctx.save(); ctx.strokeStyle = col(o.rim, 0.45); ctx.lineWidth = Math.max(2, L * 0.008); ctx.filter = 'blur(2px)'; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < 6; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); ctx.restore(); }
}
// the gunman standing at world (X, Z): full length, the gun held across the body in both hands (o.aim 0 slung low
// .. 1 raised to the shoulder), o.yaw turns the chest, o.ex the face
function ssGunmanFig(ctx, C, X, Z, Lt, t, o = {}) {
    const P = o.P || SS.gunman, F = ssAt(C, X, 0, Z - (C.Z0 || 0)), sF = F.s, aim = o.aim ?? 0;
    const fo = { bodyYaw: o.yaw ?? 0.12, weight: o.weight ?? -0.6, ex: Object.assign({ browDown: 0.3, blink: hxBlink(t, 311, 3.1) }, o.ex || {}), hem: CV2_BODY.manFull.hip[1] + 160,
        legs: o.legs || { L: { th: 0.0, kn: 0.02, ab: 0.06, fd: -0.4 }, R: { th: 0.08, kn: 0.16, ab: 0.03, fa: 0.06, fd: 0.35 } } };
    const sL = cvFig2Socket(F.x, F.y, sF, P, fo, -1), sR = cvFig2Socket(F.x, F.y, sF, P, fo, 1);
    // the gun: the grip in his right hand (screen left) at the hip, the barrel up across to his left, the left hand
    // under the magazine; aim lifts it to the shoulder and levels it
    let gx = lerp(sL[0] + 90 * sF, sL[0] + 40 * sF, aim), gy = lerp(sL[1] + 820 * sF, sL[1] + 260 * sF, aim), grot = lerp(-0.62, -0.12, aim) + (o.gunRot || 0); const gs = sF * (o.gunScale ?? 13);
    if (o.gunAt) { gx = sL[0] + o.gunAt[0] * sF; gy = sL[1] + o.gunAt[1] * sF; grot = o.gunRotAbs; }
    const gun = c => ssGun(c, gx, gy, gs, grot, Lt, { flash: 0, seed: o.seed || 1 });
    const mag = [gx + Math.cos(grot) * 14 * gs - Math.sin(grot) * 6 * gs, gy + Math.sin(grot) * 14 * gs + Math.cos(grot) * 6 * gs];
    // the gun is drawn from inside the right arm's hand hook (the first arm drawn), so it lies over the jacket and
    // under both hands and the left sleeve
    const gripHand = (c, q) => { const M = c.getTransform(); c.setTransform(CV2_BASE); gun(c); c.setTransform(M);
        return cvHand2(c, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2 + 0.25, -1, P.skin, Lt, { pose: 'fist', roll: 1.25, size: 1.08 }); };
    fo.arms = { L: { w: [gx - 1 * gs, gy + 2 * gs], elbow: o.elbowL || [sL[0] - 70 * sF, lerp(sL[1] + 560 * sF, sL[1] + 380 * sF, aim)], handFn: gripHand },
                R: { w: o.supAt ? [gx + (Math.cos(grot) * o.supAt - Math.sin(grot) * 4) * gs, gy + (Math.sin(grot) * o.supAt + Math.cos(grot) * 4) * gs] : [mag[0] + 1 * gs, mag[1] + 6 * gs], elbow: o.elbowR || [sR[0] + 90 * sF, lerp(sR[1] + 560 * sF, sR[1] + 330 * sF, aim)], hand: o.supHand || { pose: 'hold', roll: 1.9 } } };
    if (o.under) o.under(ctx, F, sF);
    cvFig2(ctx, F.x, F.y, sF, P, fo, Lt, t);
    // the muzzle flash over everything (the barrel's end: 61 units along the gun)
    const mz = [gx + (Math.cos(grot) * 61 - Math.sin(grot) * -4.2) * gs, gy + (Math.sin(grot) * 61 + Math.cos(grot) * -4.2) * gs];
    if ((o.flash || 0) > 0.01) ssMuzzleFlash(ctx, mz[0], mz[1], grot, gs, o.flash, o.seed || 1);
    return { F, sF, sL, sR, gx, gy, grot, gs, mz };
}

// a muzzle flash at (x, y) along rot; size in gun units (gs), f 0..1
function ssMuzzleFlash(ctx, x, y, rot, gs, f, seed) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(gs, gs);
    ctx.fillStyle = rg(ctx, 8, 0, 0, 40 * f, [[0, col('#fff8e0', 0.95 * f)], [0.3, col('#ffb040', 0.75 * f)], [1, col('#ff5a10', 0)]]); ctx.beginPath(); ctx.arc(8, 0, 40 * f, 0, TAU); ctx.fill();
    const r = rngFrom(Math.floor(seed * 31)); ctx.fillStyle = col('#ffc850', 0.95 * f);
    for (let k = 0; k < 8; k++) { const a = (k / 8 - 0.5) * 2.0 + (r() - 0.5) * 0.3, L = (14 + r() * 18) * f * (Math.abs(k - 3.5) < 1 ? 1.8 : 1); ctx.beginPath(); ctx.moveTo(0, -1.8); ctx.lineTo(Math.cos(a) * L, Math.sin(a) * L); ctx.lineTo(0, 1.8); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = col('#ffffff', f); ctx.beginPath(); ctx.ellipse(4, 0, 7 * f, 3.5 * f, 0, 0, TAU); ctx.fill();
    ctx.restore();
}
