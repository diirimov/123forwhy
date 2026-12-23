// ============================================================================
// SLEEP PARALYSIS · THE SHADOW. Two bodies of the same thing:
//   spWallShadow()  the man's own shadow on the wall. It starts as an honest shadow (his hair, his ears) and then does what he
//                   cannot: raises a hand, turns its head (profile -> facing us), tilts.
//   spEntity()      what stands in the corner. About 2.3 m, the shoulders narrower than the head is long, arms to the knee,
//                   fingers of three long joints that each move on their own clock. A smooth, almost featureless head:
//                   two shallow sockets, two small wet glints, a mouth line that is only a crease until it decides to smile.
// Movement is sparse: long holds, then one deliberate move that starts on a beat (spTilt).
// ============================================================================
'use strict';
const SP_INK = '#080a14';
// silhouette of his head, front (F) and profile (Q, looking left), same point count so that one turns into the other
const SP_HF = [[0, -262], [62, -258], [118, -228], [152, -166], [160, -96], [156, -30], [170, -6], [168, 40], [146, 62], [130, 128], [84, 190], [34, 214], [0, 217], [-34, 214], [-84, 190], [-130, 128], [-146, 62], [-168, 40], [-170, -6], [-156, -30], [-160, -96], [-152, -166], [-118, -228], [-62, -258]];
const SP_HQ = [[14, -262], [80, -256], [140, -222], [176, -160], [186, -88], [178, -20], [164, 24], [146, 66], [128, 104], [112, 140], [84, 172], [36, 196], [-34, 218], [-78, 220], [-104, 200], [-106, 164], [-118, 142], [-112, 122], [-124, 100], [-156, 78], [-138, 28], [-122, -14], [-132, -86], [-96, -200]];
function spHeadShape(turn) { const k = smooth(turn); return SP_HQ.map((p, i) => [lerp(p[0], SP_HF[i][0], k) + 26 * Math.sin(k * Math.PI) * (i > 10 && i < 22 ? 1 : 0), lerp(p[1], SP_HF[i][1], k)]); }
// a long finger: three joints, tapered, a soft knuckle at each, blunt nailless tip. Appends to the current path set via cb
function spFinger(ctx, x, y, a, L, w, c, fill) {
    const seg = [.44, .32, .24], P = [[x, y]]; let ang = a; for (let i = 0; i < 3; i++) { ang += c[i]; P.push([P[i][0] + Math.cos(ang) * L * seg[i], P[i][1] + Math.sin(ang) * L * seg[i]]); }
    const R = [w * .5, w * .47, w * .4, w * .2]; for (let i = 0; i < 3; i++) { b5Cap(ctx, P[i][0], P[i][1], R[i] * (i ? 1.12 : 1), P[i + 1][0], P[i + 1][1], R[i + 1] * (i < 2 ? 1.12 : 1)); fill(i, P[i], P[i + 1], R[i]); } return P; }
// a hand seen from its back, wrist at (x, y), fingers toward `a`. curl: 0 open .. 1 closed; k: per-finger extra curls
function spLongHand(ctx, x, y, s, a, side, o, fill) {
    const curl = o.curl ?? .1, k = o.k || [0, 0, 0, 0, 0], sp = o.spread ?? .16; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s * side);
    smoothPath(ctx, [[-16, -17], [26, -25], [78, -33], [100, -24], [104, 4], [94, 30], [50, 31], [4, 21], [-16, 16]], true, .8); fill(-1);
    const F = [[92, -24, 124, 15], [100, -8, 142, 16], [98, 9, 132, 15], [88, 24, 104, 13]];
    F.forEach(([fx, fy, L, w], i) => { const c = curl * (.9 + i * .06) + k[i]; spFinger(ctx, fx - 8, fy, (i - 1.4) * sp + (o.fan || 0), L, w, [c * .5, c * 1.05, c * .8], fill); });
    spFinger(ctx, 26, -20, -.78 + curl * .5 + k[4], 96, 16, [0, .3 + curl * .5, .24 + curl * .4], fill); ctx.restore(); }
// ---------------------------------------------------------------- his shadow on the wall (drawn as one flat, soft shape, multiplied onto the wall)
// o: { turn 0..1, tilt, hand 0..1 (raised), curl, knock, rise, eyes 0..1, reach } ; (x, y) = where the head's eye line falls; s = scale
function spWallShadow(ctx, x, y, s, o, t) {
    const c = pooled('wallsh', W, H), g = c.getContext('2d'), M = ctx.getTransform(); g.setTransform(M.a, M.b, M.c, M.d, M.e, M.f); g.fillStyle = SP_INK; g.strokeStyle = SP_INK; g.lineJoin = 'round'; const F = () => g.fill();
    g.save(); g.translate(x, y); g.scale(s, s); const br = Math.sin(t * 1.75) * 4, sh = o.shrug || 0;
    // shoulders and neck: thin, sloping. They sit lower than the head expects
    smoothPath(g, [[-62, 120], [62, 120], [58, 262 - sh], [120, 300 - sh * 1.2], [204, 344 - sh + br], [236, 430 + br], [246, 640], [250, 1100], [-250, 1100], [-246, 640], [-236, 430 + br], [-204, 344 - sh + br], [-120, 300 - sh * 1.2], [-58, 262 - sh]], true, .55); F();
    g.save(); g.translate(0, 170); g.rotate(o.tilt || 0); g.translate(0, -170);
    smoothPath(g, spHeadShape(o.turn ?? 1), true, .7); F(); const tn = lerp(20, 0, o.turn ?? 1);
    SP_TUFTS.forEach((T, i) => { const [Q, w] = spTuft([T[0], T[1] * 1.7, T[2] * .8, T[3]], tn); const A = [], B = []; Q.forEach((p, k) => { const q = Q[Math.min(Q.length - 1, k + 1)], r = Q[Math.max(0, k - 1)], l = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1, ww = w * .5 * Math.pow(1 - k / (Q.length - 1), .7), nx = -(q[1] - r[1]) / l, ny = (q[0] - r[0]) / l; A.push([p[0] + nx * ww, p[1] + ny * ww]); B.push([p[0] - nx * ww, p[1] - ny * ww]); }); smoothPath(g, A.concat(B.reverse()), true, .5); F(); });
    if ((o.eyes || 0) > 0) { g.globalCompositeOperation = 'destination-out'; for (const sd of [-1, 1]) { g.save(); g.translate(sd * 58, 0); g.rotate(sd * .12); g.globalAlpha = .92 * Math.min(1, o.eyes * 1.4); g.beginPath(); const h = 16 * o.eyes; g.moveTo(-34, 0); g.quadraticCurveTo(0, -h * 1.5, 34, 0); g.quadraticCurveTo(0, h * 1.1, -34, 0); g.fill(); g.restore(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; for (const sd of [-1, 1]) { ellipse(g, sd * 58 + (o.lookX || 0) * 10, 0, 6.5, 9 * o.eyes); F(); } }
    g.restore();
    // the arm that he is not raising
    if ((o.hand || 0) > 0) { const h = o.hand, sx = 214, sy = 372, hx = lerp(262, 420, smooth(h)) + (o.reach || 0), hy = lerp(860, 110, smoother(h)) + (o.knock || 0) * 12, [ex, ey, hx2, hy2] = ik(sx, sy, hx, hy, 270, 300, 1);
        b5Cap(g, sx, sy, 48, ex, ey, 27); F(); b5Cap(g, ex, ey, 28, hx2, hy2, 19); F();
        const a = lerp(1.5, -1.42, smooth(h)) + (o.wrist || 0); spLongHand(g, hx2, hy2, 1.28, a, 1, { curl: o.curl ?? .1, k: [0, 1, 2, 3, 4].map(i => .1 * Math.sin(t * (2.1 + i * .37) + i * 1.9) * h), spread: .2 }, F); }
    g.restore();
    // onto the wall: a soft, wide penumbra under a firmer core, so that it stays a shadow and not a sticker
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = .4 * (o.a ?? 1); ctx.filter = `blur(${o.soft ?? 26}px)`; ctx.drawImage(c, 10, 14); ctx.filter = `blur(${o.edge ?? 3}px)`; ctx.globalAlpha = .86 * (o.a ?? 1); ctx.drawImage(c, 0, 0, W, H, 0, 0, W, H); ctx.restore(); }
// one deliberate head tilt: nothing, then a move that starts on t0, overshoots by a hair and stays
function spTilt(t, t0, d = .55) { return t < t0 ? 0 : 1 - Math.pow(1 - clamp((t - t0) / d), 3) + .05 * Math.sin(clamp((t - t0) / d) * Math.PI) * (t - t0 < d ? 1 : 0); }
// ---------------------------------------------------------------- the entity. (x, y) = the floor between its feet, s = scale (full height ~ 1560 units)
// The body is ONE silhouette (mask); light is only what the moon and the hall lamp draw on its edge, plus faint, blurred
// anatomy inside. Nothing is outlined part by part, so it never looks like a jointed doll.
// o: { tilt, sway, shL, shR, handL:{x,y,a,curl,k,spread}, handR, eyes, smile, lookX, lookY, rimL, rimR, kL, kR, fade }
function spLimb(g, P, n = 22) {                                                                    // a limb with a changing radius along a spline: [x, y, r] ...
    const m = P.length - 1, C = []; for (let i = 0; i <= n; i++) { const u = i / n * m, j = Math.min(m - 1, Math.floor(u)), f = u - j, q = k => P[clamp(k, 0, m)], c = d => { const a = q(j - 1)[d], b = q(j)[d], e = q(j + 1)[d], h = q(j + 2)[d]; return .5 * (2 * b + (e - a) * f + (2 * a - 5 * b + 4 * e - h) * f * f + (3 * b - a - 3 * e + h) * f * f * f); }; C.push([c(0), c(1), Math.max(2, c(2))]); }
    const A = [], B = []; C.forEach((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; A.push([p[0] + nx * p[2], p[1] + ny * p[2]]); B.push([p[0] - nx * p[2], p[1] - ny * p[2]]); });
    pathPts(g, A.concat(B.reverse()), true); g.fill(); ellipse(g, C[0][0], C[0][1], C[0][2], C[0][2]); g.fill(); }
const SP_ETOP = -1130, SP_EHEAD = SP_ETOP - 190;
function spEntityBody(g, o, t) {
    const br = Math.sin(t * 1.4) * 5, sw = o.sway || 0, shy = -1096 + br, F = () => g.fill(), sL = o.shL || 0, sR = o.shR || 0;
    // legs: long, close together, one knee softer than the other
    spLimb(g, [[-30 + sw * .5, -640, 40], [-33 + sw * .3, -470, 32], [-36 + sw * .15, -330, 22], [-42, -190, 24], [-34, -50, 12], [-36, -6, 14]]); spLimb(g, [[30 + sw * .5, -640, 40], [31 + sw * .3, -470, 31], [26 + sw * .15, -325, 22], [36, -190, 23], [34, -50, 12], [38, -6, 14]]);
    spLimb(g, [[-34, -10, 13], [-60, -5, 8]]); spLimb(g, [[36, -10, 13], [66, -5, 8]]);
    // trunk: sloping, narrow; ribcage, a waist that is almost not there, a tilted pelvis
    smoothPath(g, [[-24 + sw, SP_ETOP - 60], [24 + sw, SP_ETOP - 60], [30 + sw, SP_ETOP - 4], [74 + sw, shy + 4 - sR], [116 + sw, shy + 46 - sR], [112 + sw, shy + 120 - sR * .5], [96 + sw * .9, shy + 230], [66 + sw * .7, shy + 350], [61 + sw * .6, shy + 408], [68 + sw * .5, shy + 470], [66 + sw * .5, shy + 520], [30, shy + 580], [-30, shy + 580], [-68 + sw * .5, shy + 524], [-71 + sw * .5, shy + 474], [-63 + sw * .6, shy + 412], [-70 + sw * .7, shy + 350], [-98 + sw * .9, shy + 230], [-114 + sw, shy + 120 - sL * .5], [-116 + sw, shy + 46 - sL], [-74 + sw, shy + 4 - sL], [-30 + sw, SP_ETOP - 4]], true, .8); F();
    for (const sd of [-1, 1]) { const H_ = Object.assign({ x: sd * 126 + sw * .7, y: -412, a: 1.5 + sd * .05, curl: .34, spread: .09 }, sd < 0 ? o.handL : o.handR), sx = sd * 100 + sw, sy = shy + 48 - (sd < 0 ? sL : sR), [ex, ey, hx, hy] = ik(sx, sy, H_.x, H_.y, 332, 330, H_.bend ?? sd * -1);
        const mx = (sx + ex) / 2, my = (sy + ey) / 2, nx = (ex + hx) / 2, ny = (ey + hy) / 2; spLimb(g, [[sx, sy, 30], [lerp(sx, ex, .3), lerp(sy, ey, .3), 26], [mx + sd * 2, my + 20, 21], [ex, ey, 17], [lerp(ex, hx, .28) + sd * 3, lerp(ey, hy, .28), 20], [nx + sd * 1, ny + 30, 15], [hx, hy, 11]], 30);
        const k = H_.k || [0, 1, 2, 3, 4].map(i => .1 * Math.sin(t * (1.3 + i * .31) + i * 2.1 + sd) + (o.tick ? o.tick(i, sd) : 0)); g.save(); spLongHand(g, hx, hy, 1.06, H_.a, H_.flip ?? sd, { curl: H_.curl, k, spread: H_.spread }, () => g.fill()); g.restore(); }
    g.save(); g.translate(sw, SP_ETOP + 10); g.rotate(o.tilt || 0); g.translate(0, -(SP_ETOP + 10)); spLimb(g, [[0, SP_ETOP + 26, 32], [-3, SP_ETOP - 34, 22], [2, SP_ETOP - 100, 25]]); g.translate(0, SP_EHEAD); spEntitySkull(g); F(); g.restore(); }
// a stretched, smoothed human skull: temples, cheekbones, a long jaw; not quite symmetrical
const spEntitySkull = g => smoothPath(g, [[4, -186], [54, -176], [90, -134], [101, -72], [96, -14], [97, 24], [84, 74], [62, 124], [34, 158], [4, 168], [-28, 160], [-58, 128], [-82, 78], [-98, 28], [-98, -14], [-102, -72], [-88, -134], [-48, -176]], true, .8);
function spEntity(ctx, x, y, s, o, t) {
    const rimL = o.rimL || '#9ab8ff', rimR = o.rimR || '#ff9a56', kL = o.kL ?? 1, kR = o.kR ?? .55; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const M = ctx.getTransform(), z = Math.hypot(M.a, M.b);
    const mk = pooled('entM', W, H), g = mk.getContext('2d'); g.setTransform(M); g.fillStyle = '#000'; spEntityBody(g, o, t);
    const cv = pooled('entC', W, H), c = cv.getContext('2d'); c.drawImage(mk, 0, 0, W, H, 0, 0, W, H); c.globalCompositeOperation = 'source-in'; c.setTransform(M);
    c.fillStyle = lg(c, -190, -1500, 170, -300, [[0, '#28325c'], [.35, '#141a34'], [.7, '#0a0d1c'], [1, '#070914']]); c.fillRect(-4000, -4000, 8000, 8000); c.globalCompositeOperation = 'source-atop';
    // anatomy under the skin: wide, blurred, never a line
    const sw = o.sway || 0, shy = -1096 + Math.sin(t * 1.4) * 5, bl = v => { c.filter = `blur(${Math.max(.5, v * z).toFixed(2)}px)`; }, ln = (P, w, cc, a) => { c.strokeStyle = col(cc, a); c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(...P[0]); P.length > 2 ? c.quadraticCurveTo(...P[1], ...P[2]) : c.lineTo(...P[1]); c.stroke(); };
    bl(7); for (const sd of [-1, 1]) { const kk = sd < 0 ? .55 * kL : .2 * kL; ln([[sw + sd * 12, shy + 46], [sw + sd * 54, shy + 26], [sw + sd * 100, shy + 40 - (sd < 0 ? o.shL || 0 : o.shR || 0)]], 11, rimL, kk); ln([[sw + sd * 14, shy + 66], [sw + sd * 54, shy + 50], [sw + sd * 96, shy + 66]], 14, '#010208', .8); for (let i = 0; i < 7; i++) { const yy = shy + 112 + i * 36; ln([[sw + sd * 16, yy - 4], [sw + sd * 66, yy - 20], [sw + sd * 100, yy + 26]], 9, rimL, kk * (.34 - i * .03)); ln([[sw + sd * 16, yy + 13], [sw + sd * 66, yy - 3], [sw + sd * 98, yy + 43]], 12, '#010208', .5 - i * .04); } }
    ln([[sw, shy + 60], [sw, shy + 300]], 12, '#010208', .6);  c.filter = 'none';
    // the face
    c.save(); c.translate(sw, SP_ETOP + 10); c.rotate(o.tilt || 0); c.translate(0, -(SP_ETOP + 10)); bl(6); ln([[-12, SP_ETOP - 74], [-6, SP_ETOP - 20], [-16, SP_ETOP + 26]], 8, rimL, .5 * kL); c.fillStyle = 'rgba(0,1,6,.8)'; ellipse(c, 2, SP_ETOP - 30, 34, 26); c.fill(); c.translate(0, SP_EHEAD); spEntityFace(c, o, t, bl, ln, rimL, rimR, kL, kR); c.restore();
    // light on the edge: the silhouette minus itself, shifted away from the lamp; a hard thread and a wide breath of it
    c.setTransform(1, 0, 0, 1, 0, 0); const rim = (dx, dy, blur, cc, a) => { const e = pooled('entR', W, H), q = e.getContext('2d'); q.drawImage(mk, 0, 0, W, H, 0, 0, W, H); q.globalCompositeOperation = 'destination-out'; if (blur > 2) q.filter = `blur(${blur * .6}px)`; q.drawImage(mk, 0, 0, W, H, dx, dy, W, H); q.filter = 'none'; q.globalCompositeOperation = 'source-in'; q.fillStyle = cc; q.fillRect(0, 0, W, H); c.save(); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = a; if (blur) c.filter = `blur(${blur}px)`; c.drawImage(e, 0, 0, W, H, 0, 0, W, H); c.restore(); };
    rim(20 * z, 8 * z, 9 * z, rimL, .5 * kL); rim(4 * z, 2 * z, 1.6, rimL, .6 * kL); rim(-14 * z, 3 * z, 7 * z, rimR, .5 * kR); rim(-3.5 * z, 1 * z, 1.6, rimR, .7 * kR);
    if (o.fade) { c.globalCompositeOperation = 'destination-out'; c.setTransform(M); c.fillStyle = lg(c, 0, o.fade[0], 0, o.fade[1], [[0, 'rgba(0,0,0,0)'], [1, `rgba(0,0,0,${o.fade[2] ?? .9})`]]); c.fillRect(-4000, o.fade[0], 8000, 4000); }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = (o.a ?? 1) * .5; ctx.filter = `blur(${(16 * z).toFixed(1)}px)`; ctx.drawImage(mk, 0, 0, W, H, 0, 0, W, H); ctx.filter = 'none'; ctx.globalAlpha = o.a ?? 1; ctx.drawImage(cv, 0, 0, W, H, 0, 0, W, H); ctx.restore(); }
// eye line at y = 0. A face that somebody has almost finished: sockets, the memory of a nose, a mouth that is only a crease
function spEntityFace(c, o, t, bl, ln, rimL, rimR, kL, kR) {
    const lx = o.lookX || 0, sm = smooth(clamp(o.smile || 0)), ey = o.eyes ?? .7, D = '#010209'; c.save(); spEntitySkull(c); c.clip();
    bl(14); c.fillStyle = col(rimL, .34 * kL); ellipse(c, -34, -104, 40, 44); c.fill(); c.fillStyle = col(D, .7); ellipse(c, 74, 20, 40, 130); c.fill();
    bl(8); for (const sd of [-1, 1]) { c.save(); c.translate(sd * 42 + lx * 4, 4); c.rotate(sd * .3); c.fillStyle = D; ellipse(c, 0, 0, 33, 22); c.fill(); c.restore(); c.fillStyle = col(D, .85); c.save(); c.translate(sd * 58, 84); c.rotate(sd * .35); ellipse(c, 0, 0, 17, 46); c.fill(); c.restore(); }
    bl(4.5); ln([[-86, -8], [-48, -42], [-10 + lx * 4, -14]], 8, rimL, .5 * kL); ln([[12 + lx * 4, -14], [48, -40], [84, -6]], 6, rimL, .2 * kL); ln([[-88, 30], [-66, 50], [-36, 48]], 9, rimL, .5 * kL); ln([[88, 28], [66, 48], [40, 48]], 6, rimR, .4 * kR);
    ln([[-6 + lx * 5, -10], [-10 + lx * 7, 26], [-7 + lx * 7, 50]], 8, rimL, .42 * kL); ln([[10 + lx * 6, -4], [13 + lx * 7, 30], [12 + lx * 7, 54]], 9, D, .8); c.fillStyle = col(rimL, .32 * kL); ellipse(c, -4 + lx * 8, 54, 9, 5); c.fill();
    bl(1.6); for (const sd of [-1, 1]) { c.fillStyle = D; ellipse(c, sd * 7 + lx * 7, 62, 4, 2.2, sd * .5); c.fill(); }
    bl(5); c.fillStyle = col(rimL, .26 * kL); ellipse(c, -6 + lx * 4, 134, 20, 12); c.fill();
    // the mouth: as it smiles the crease grows longer than a mouth should; one corner goes first
    const wl = lerp(23, 60, sm), wr = lerp(23, 50, sm), my = 96, cl = lerp(-2, 22, sm), cr = lerp(-2, 13, sm), mx = lx * 6, mo = d => [[mx - wl, my - cl + d], [mx - wl * .45, my + 5 * sm + 1 + d], [mx + wr * .45, my + 5 * sm + 1 + d], [mx + wr, my - cr + d]], cv = (P, w, cc, a) => { c.strokeStyle = col(cc, a); c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(...P[0]); c.bezierCurveTo(...P[1], ...P[2], ...P[3]); c.stroke(); };
    bl(3.5); cv(mo(10), 7, rimL, (.2 + .2 * sm) * kL); cv(mo(-8), 6, rimL, .16 * kL); cv(mo(0), 9, D, .8); bl(.6); cv(mo(0), 3.4, D, 1); cv(mo(3), 1.5, rimL, (.35 + .35 * sm) * kL);
    if (sm > .02) { bl(3); ln([[mx - wl - 5, my - cl - 13], [mx - wl - 13, my - cl], [mx - wl - 6, my - cl + 14]], 5, rimL, .5 * sm * kL); ln([[mx + wr + 4, my - cr - 9], [mx + wr + 10, my - cr], [mx + wr + 5, my - cr + 10]], 4, rimL, .22 * sm * kL); } c.filter = 'none'; c.restore();
    // two small wet beads, set a little too deep, that hold the moon
    for (const sd of [-1, 1]) { const b = ey * (1 - (o.blink || 0)); if (b < .03) continue; c.save(); c.translate(sd * 42 + lx * 8, 5 + (o.lookY || 0) * 4); c.rotate(sd * .22); bl(5); c.fillStyle = `rgba(150,176,255,${.4 * b})`; ellipse(c, 0, 0, 14, 9); c.fill(); bl(.5); c.fillStyle = `rgba(214,224,250,${.95 * Math.min(1, b * 1.2)})`; c.beginPath(); const h = 7.5 * b; c.moveTo(-12, 1); c.quadraticCurveTo(-1, -h * 1.7, 12, 1); c.quadraticCurveTo(0, h * 1.25, -12, 1); c.fill(); c.fillStyle = '#04050b'; ellipse(c, lx * 2, -.4, 4.5, 4.9 * Math.min(1, b)); c.fill(); c.filter = 'none'; c.fillStyle = `rgba(255,255,255,${b})`; ellipse(c, lx * 2 - 2, -2.4, 1.5, 1.5); c.fill(); c.restore(); } }
