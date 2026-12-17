// ============================================================================
// WHAT ADHD FEELS LIKE · "LOSING TRACK OF TIME" 31.324 - 41.029   (owner: this file only)
//   A  31.324 - 32.206  over the shoulder, golden 5:00 PM: he drops into the chair, pulls the homework to him, takes the pencil
//   B  32.206 - 33.088  desk from above: he really writes ("x² = 9"), pencil strokes on the keyboard-burst ticks; clock 5:00 PM
//   C1 33.088 - 33.529  the laptop: on the phone ding a video card drops in and starts by itself
//   C2 33.529 - 34.412  his face: eyes go first, a guilty glance back at the page, then the screen wins
//   D  34.412 - 35.294  desk from above: homework shoved aside, a loose sheet, a sun, the first orbit (bell notes, fill)
//   EF 35.294 - 39.265  THE TUNE: the orbit lifts off the paper - the wall becomes space, the laptop the sun, planets light on
//                       the melody notes; the window and the clock drift in it while the evening runs; at 37.941 the system
//                       folds back into the drawing and the room returns dark: lamp, fairy lights, 11:47 PM on 38.824
//   G1 39.265 - 40.147  desk from above at night: the finished drawing, the unfinished homework, 11:47 PM
//   G2 40.147 - 41.029  his face: the proud little smile goes as he sees the clock, then the homework
// End state at 41.029: night; laptop still playing; lamp + fairy lights; adFrontClose(ctx, t, 540, 830, 1.84..1.93, ...) framing.
// ============================================================================
'use strict';
const TM = { a: 31.324, b: 32.206, c: 33.088, c2: 33.529, d: 34.412, e: 35.294, f: 37.941, land: 38.824, g: 39.265, h: 40.147, z: 41.029 };
const tmScr = (t, vid) => csMix('#cfe0ff', '#9a7cff', vid * (0.75 + 0.25 * Math.sin(t * 2.2)));
function tmMins(t) {
    if (t < TM.e) return 1020 + Math.max(0, t - 33.0) * 1.1;
    if (t < TM.f) return lerp(1023, 1118, easeIn(span(t, TM.e, TM.f), 1.6));
    return lerp(1118, 1427, easeOut(span(t, TM.f, TM.land), 1.7));
}
function tmTod(mins) {
    const night = smoother(span(mins, 1200, 1385)), set = smoother(span(mins, 1030, 1130)) * (1 - smoother(span(mins, 1200, 1300)));
    return { night, set, day: 1 - smoother(span(mins, 1100, 1235)), mul: col(mix(mix('#ffffff', '#ffb48a', set * 0.7), '#262d60', night * 0.9)), sky: col(mix(mix('#ffffff', '#ff7a4a', set * 0.85), '#10163a', night * 0.96)) };
}

// ---------------------------------------------------------------- the desk clock (amber 7-segment LED)
const TM_SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
function tmDigit(ctx, x, y, w, h, ch, c) {
    const m = h / 2, P = { a: [0, 0, w, 0], b: [w, 0, w, m], c: [w, m, w, h], d: [0, h, w, h], e: [0, m, 0, h], f: [0, 0, 0, m], g: [0, m, w, m] }, g = w * 0.16;
    ctx.strokeStyle = c; ctx.beginPath();
    for (const k of TM_SEG[ch] || '') { const [x0, y0, x1, y1] = P[k], hz = y0 === y1; ctx.moveTo(x + x0 + (hz ? g : 0), y + y0 + (hz ? 0 : g)); ctx.lineTo(x + x1 - (hz ? g : 0), y + y1 - (hz ? 0 : g)); }
    ctx.stroke();
}
function tmClockFace(ctx, mins, a, colon) {
    const m = Math.floor(mins), hh = Math.floor(m / 60) % 12 || 12, mm = m % 60, str = [hh >= 10 ? 1 : null, hh % 10, Math.floor(mm / 10), mm % 10], X = [-112, -64, 0, 48];
    ctx.lineWidth = 8.5; ctx.lineCap = 'round';
    X.forEach((x, i) => { tmDigit(ctx, x, -30, 34, 60, 8, 'rgba(255,150,40,0.07)'); if (str[i] !== null) tmDigit(ctx, x, -30, 34, 60, str[i], col('#ffb040', a)); });
    ctx.fillStyle = col('#ffb040', a * colon); for (const yy of [-12, 12]) { ctx.beginPath(); ctx.arc(-15, yy, 5, 0, TAU); ctx.fill(); }
    ctx.fillStyle = col('#ffb040', a); ctx.font = '800 19px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(m >= 720 ? 'PM' : 'AM', 92, -12);
}
// o: { rot, spin 0..1 (digits smearing while the evening runs), glow, dim (night on the body), tickT }
function tmClock(ctx, x, y, s, mins, o = {}) {
    const spin = o.spin || 0, tk = o.t !== undefined ? pulse(BM.t.clock, o.t, 0.16) : 0, colon = spin > 0.05 ? 1 : 0.45 + 0.55 * (o.t !== undefined ? clamp(1 - (o.t - lastEvent(BM.beats, o.t)) / BM.beat * 1.6 + 0.2) : 1);
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); ctx.lineJoin = 'round';
    adShadow(ctx, 6, 66, 190, 30, 0.4, 0, '20,10,8');
    ctx.fillStyle = '#20232e'; for (const fx of [-104, 104]) { ctx.beginPath(); ctx.roundRect(fx - 20, 56, 40, 18, 6); ctx.fill(); }
    ctx.beginPath(); ctx.roundRect(-150, -66, 300, 132, 26); ctx.fillStyle = lgr(ctx, 0, -66, 0, 66, [[0, '#3a4050'], [0.5, '#232734'], [1, '#14161e']]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-126, -58); ctx.lineTo(126, -58); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-130, -48, 260, 96, 12); ctx.fillStyle = '#0c0705'; ctx.fill();
    if (o.dim) { ctx.fillStyle = `rgba(10,12,34,${0.45 * o.dim})`; ctx.beginPath(); ctx.roundRect(-150, -66, 300, 132, 26); ctx.fill(); ctx.beginPath(); ctx.roundRect(-130, -48, 260, 96, 12); ctx.fillStyle = '#0c0705'; ctx.fill(); }
    if (spin > 0.05) { for (const [dm, a] of [[-23, 0.22], [-9, 0.34]]) { ctx.save(); ctx.translate(0, dm * 0.5 * spin); tmClockFace(ctx, mins + dm * 2 * spin, a * spin, 1); ctx.restore(); } }
    tmClockFace(ctx, mins, 1, colon);
    ctx.globalCompositeOperation = 'lighter'; const gl = (o.glow ?? 0.5) * (1 + 0.25 * tk);
    ctx.fillStyle = rgr(ctx, 0, 0, 20, 250, [[0, col('#ff9a30', 0.34 * gl)], [0.5, col('#ff9a30', 0.1 * gl)], [1, col('#ff9a30', 0)]]); ctx.fillRect(-260, -200, 520, 400);
    ctx.restore();
}

// ---------------------------------------------------------------- pencils
function tmPencil(ctx, x, y, L, rot, c, o = {}) {   // tip at (x, y), the body runs along +x after rotation
    const w = o.w || 17; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineJoin = 'round';
    if (o.shadow !== 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(50,28,24,0.32)'; ctx.beginPath(); ctx.roundRect(8, (o.sh ?? 5), L, w * 0.9, 6); ctx.fill(); ctx.restore(); }
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(28, -w / 2); ctx.lineTo(L - 34, -w / 2); ctx.lineTo(L - 34, w / 2); ctx.lineTo(28, w / 2); ctx.closePath(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 4.5; ctx.stroke();
    ctx.fillStyle = lgr(ctx, 0, -w / 2, 0, w / 2, [[0, csMix(c, '#ffffff', 0.35)], [0.45, c], [1, csMix(c, '#000000', 0.3)]]); ctx.fillRect(28, -w / 2, L - 62, w);
    ctx.fillStyle = csA(csMix(c, '#000000', 0.35), 0.55); ctx.fillRect(28, -w * 0.12, L - 62, w * 0.2);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(28, -w / 2); ctx.lineTo(28, w / 2); ctx.closePath(); ctx.fillStyle = '#ecc99c'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(9, -w * 0.16); ctx.lineTo(9, w * 0.16); ctx.closePath(); ctx.fillStyle = o.lead || '#2c2f3c'; ctx.fill();
    ctx.beginPath(); ctx.roundRect(L - 34, -w / 2 - 1, 16, w + 2, 2); ctx.fillStyle = '#c8ccd4'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(L - 18, -w / 2, 18, w, [2, 7, 7, 2]); ctx.fillStyle = '#f08a9a'; ctx.fill(); ctx.stroke();
    ctx.restore();
}
// ---------------------------------------------------------------- a finger as one tapered, bent, organic shape (no cylinders)
function tmFinger(ctx, P0, P1, P2, w0, w1, o = {}) {
    const S = o.S || CS_SKIN.theo, n = 16, Lp = [], Rp = []; let ex = 1, ey = 0;
    for (let i = 0; i <= n; i++) { const u = i / n, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u, x = a * P0[0] + b * P1[0] + c * P2[0], y = a * P0[1] + b * P1[1] + c * P2[1];
        let dx = (1 - u) * (P1[0] - P0[0]) + u * (P2[0] - P1[0]), dy = (1 - u) * (P1[1] - P0[1]) + u * (P2[1] - P1[1]); const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; ex = dx; ey = dy;
        const w = lerp(w0, w1, Math.pow(u, 1.2)) * (1 + 0.08 * Math.exp(-Math.pow((u - 0.44) / 0.1, 2)) + 0.05 * Math.exp(-Math.pow((u - 0.76) / 0.07, 2))) / 2;
        Lp.push([x - dy * w, y + dx * w]); Rp.push([x + dy * w, y - dx * w]); }
    const path = () => { ctx.beginPath(); ctx.moveTo(Lp[0][0], Lp[0][1]); for (let i = 1; i <= n; i++) ctx.lineTo(Lp[i][0], Lp[i][1]);
        const k = w1 * 0.66; ctx.bezierCurveTo(Lp[n][0] + ex * k, Lp[n][1] + ey * k, Rp[n][0] + ex * k, Rp[n][1] + ey * k, Rp[n][0], Rp[n][1]); for (let i = n - 1; i >= 0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]); ctx.closePath(); };
    path(); ctx.strokeStyle = CS_INK; ctx.lineWidth = o.lw ?? 5; ctx.lineJoin = 'round'; ctx.stroke();
    const m = n >> 1, A = o.flip ? Rp[m] : Lp[m], B = o.flip ? Lp[m] : Rp[m];
    ctx.fillStyle = lgr(ctx, B[0], B[1], A[0], A[1], [[0, o.dark ? S.base : S.light], [0.5, o.dark ? csMix(S.base, S.shadow, 0.6) : S.base], [1, csMix(S.base, S.dark, o.dark ? 0.6 : 0.4)]]); ctx.fill();
    ctx.save(); path(); ctx.clip(); ctx.strokeStyle = csA(S.dark, 0.3); ctx.lineWidth = 1.7; ctx.lineCap = 'round';
    for (const u of [0.44, 0.47, 0.76]) { const i = Math.round(u * n); ctx.beginPath(); ctx.moveTo(lerp(Lp[i][0], Rp[i][0], 0.2), lerp(Lp[i][1], Rp[i][1], 0.2)); ctx.lineTo(lerp(Lp[i][0], Rp[i][0], 0.8), lerp(Lp[i][1], Rp[i][1], 0.8)); ctx.stroke(); }
    ctx.fillStyle = csA(S.blush, 0.22); ellipse(ctx, P2[0], P2[1], w1 * 0.5, w1 * 0.5); ctx.fill(); ctx.restore();
    if (o.nail) { const k = o.nail === true ? 0.5 : o.nail, cx = P2[0] + ex * w1 * 0.02, cy = P2[1] + ey * w1 * 0.02, ox = (o.flip ? -1 : 1) * ey * w1 * 0.1 * k, oy = (o.flip ? 1 : -1) * ex * w1 * 0.1 * k;
        ctx.save(); ctx.translate(cx + ox, cy + oy); ctx.rotate(Math.atan2(ey, ex)); ctx.beginPath(); ctx.ellipse(0, 0, w1 * 0.36, w1 * 0.27, 0, 0, TAU); ctx.fillStyle = '#f9e0d4'; ctx.fill(); ctx.strokeStyle = csA(S.dark, 0.5); ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ellipse(ctx, -w1 * 0.08, -w1 * 0.08, w1 * 0.14, w1 * 0.07); ctx.fill(); ctx.restore(); }
}
// The right hand writing, seen from above / behind him. Origin = the pencil tip; the pencil runs back along +x (rotated by ang).
// Thumb on the near (+y) side, index on top, middle tucked under, ring and little finger curled; the heel rests on the paper.
// o: { lift 0..1 (tip off the paper), col (pencil), squeeze, noPencil }
function tmPenWrist(x, y, s, ang) { const c = Math.cos(ang), n = Math.sin(ang); return [x + (286 * c - 70 * n) * s, y + (286 * n + 70 * c) * s]; }
function tmPenHand(ctx, x, y, s, ang, o = {}) {
    const S = CS_SKIN.theo, lift = o.lift || 0, sq = o.squeeze || 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    adShadow(ctx, 170 + 14 * lift, 34 + 30 * lift, 170, 100, 0.34 - 0.1 * lift, 0, '40,22,26');
    // ring + little finger, curled under: only their first joints show past the knuckle ridge
    tmFinger(ctx, [190, -70], [160, -104], [138, -84], 27, 23, { dark: 1 });
    tmFinger(ctx, [156, -74], [122, -104], [98, -80], 30, 25, { dark: 1 });
    // middle finger: under the pencil, its tip tucked beneath
    tmFinger(ctx, [120, -54], [66, -66], [36 + sq * 2, -17], 31, 25, { nail: 0.4 });
    // back of the hand
    const back = () => { ctx.beginPath(); ctx.moveTo(98, -46); ctx.bezierCurveTo(112, -78, 150, -98, 194, -92); ctx.bezierCurveTo(236, -86, 276, -44, 304, 2); ctx.lineTo(262, 136); ctx.bezierCurveTo(222, 118, 190, 102, 170, 86); ctx.bezierCurveTo(150, 70, 126, 40, 112, 10); ctx.bezierCurveTo(102, -8, 96, -28, 98, -46); ctx.closePath(); };
    back(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5.5; ctx.stroke(); ctx.fillStyle = lgr(ctx, 120, -90, 250, 110, [[0, S.light], [0.45, S.base], [1, csMix(S.base, S.dark, 0.4)]]); ctx.fill();
    ctx.save(); back(); ctx.clip();
    for (const [kx, ky, r] of [[114, -46, 20], [150, -80, 19], [190, -80, 17], [226, -62, 14]]) { ctx.fillStyle = rgr(ctx, kx, ky, 1, r, [[0, csA('#fff4e8', 0.75)], [1, csA('#fff4e8', 0)]]); ctx.fillRect(kx - r, ky - r, 2 * r, 2 * r); ctx.fillStyle = csA(S.blush, 0.2); ellipse(ctx, kx + 4, ky + 6, r * 0.5, r * 0.36); ctx.fill();
        ctx.strokeStyle = csA(S.dark, 0.14); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(kx + 10, ky + 10); ctx.quadraticCurveTo(lerp(kx, 250, 0.5), lerp(ky, 50, 0.4), 262, 60); ctx.stroke(); }
    ctx.fillStyle = lgr(ctx, 210, 0, 300, 90, [[0, csA(S.shadow, 0)], [1, csA(S.dark, 0.36)]]); ctx.fillRect(180, -60, 140, 220);
    ctx.strokeStyle = csA(S.dark, 0.28); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(122, 22); ctx.quadraticCurveTo(150, 30, 168, 62); ctx.stroke();   // the web toward the thumb
    ctx.restore();
    if (!o.noPencil) tmPencil(ctx, 0, 0, 300, -0.02, o.col || '#ffc83a', { w: 18, shadow: 0, lead: o.lead });
    // thumb (near side) and index (on top): they pinch the pencil a little behind the tip
    tmFinger(ctx, [176, 78], [104, 84], [50 - sq * 2, 17 - sq], 40, 29, { nail: 0.7, flip: 1 });
    tmFinger(ctx, [108, -30], [58, -50], [30 + sq * 2, -9 + sq], 32, 25, { nail: 0.9 });
    ctx.restore();
}

// ---------------------------------------------------------------- handwriting on the notebook's right page: "x² = 9   x"
const TM_WR = [[[0, 2], [16, 26]], [[16, 2], [0, 26]], [[21, -4], [25, -8], [30, -5], [22, 5], [31, 5]], [[44, 9], [62, 9]], [[44, 18], [62, 18]], [[94, 7], [86, 1], [78, 6], [82, 14], [93, 10], [94, 3], [93, 26]], [[118, 2], [134, 26]]];
const TM_WT = [[32.3, 32.37], [32.41, 32.48], [32.52, 32.61], [32.647, 32.7], [32.72, 32.766], [32.8, 32.95], [33.01, 33.07]];
const TM_WO = [96, -62, 1.5];
function tmPolyAt(P, u) { let L = 0; const seg = []; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(d); L += d; } let d = clamp(u) * L; for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const k = seg[i] ? clamp(d / seg[i]) : 0; return [lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k)]; } d -= seg[i]; } return P[0]; }
function tmNbExtra(ctx, x, y, s, rot, t) {   // t = time (strokes appear as they were written); pass 99 for all of it
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.translate(TM_WO[0], TM_WO[1]); ctx.scale(TM_WO[2], TM_WO[2]); ctx.strokeStyle = 'rgba(52,56,78,0.9)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    TM_WR.forEach((P, j) => { const k = span(t, TM_WT[j][0], TM_WT[j][1]); if (k <= 0) return; ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); const n = 14; for (let i = 1; i <= n * k; i++) { const p = tmPolyAt(P, i / n); ctx.lineTo(p[0], p[1]); } const e = tmPolyAt(P, k); ctx.lineTo(e[0], e[1]); ctx.stroke(); });
    ctx.restore();
}
function tmWriteTip(t) {   // -> [x, y, lift] in the notebook's local units
    const map = p => [TM_WO[0] + p[0] * TM_WO[2], TM_WO[1] + p[1] * TM_WO[2]]; let prev = [TM_WR[0][0][0] - 26, TM_WR[0][0][1] - 30], pt = 32.1;
    for (let j = 0; j < TM_WR.length; j++) { const [a, b] = TM_WT[j], P = TM_WR[j];
        if (t < a) { const u = smoother(span(t, pt, a)), p = map([lerp(prev[0], P[0][0], u), lerp(prev[1], P[0][1], u)]); return [p[0], p[1], Math.sin(u * Math.PI) * 0.7 + (j === 0 ? (1 - u) * 0.6 : 0)]; }
        if (t <= b) { const p = map(tmPolyAt(P, span(t, a, b))); return [p[0], p[1], 0]; }
        prev = P[P.length - 1]; pt = b; }
    const p = map(prev); return [p[0], p[1], 0];
}

// ---------------------------------------------------------------- his solar-system drawing (sheet 560 x 400, origin at its centre)
const TM_PL = [[0, 2.4, 7, '#b8a08a', '#7a6858'], [1, 0.7, 10, '#f0c070', '#c88a3c'], [2, 3.9, 11, '#4aa0e8', '#3ac070'], [3, 5.3, 9, '#e8603c', '#a83a28'], [4, 1.5, 22, '#e8b07a', '#c8703c'], [5, 4.6, 18, '#f0d890', '#c8a860'], [6, 0.1, 14, '#8fe0e8', '#4aa8c8'], [7, 3.0, 13, '#5a7af0', '#2a3aa8']];
const TM_ORD = [2, 0, 1, 3, 4, 5, 6, 7];
const tmOrbR = i => 52 + i * 30;
function tmOrbPt(i, a, q = 0.62) { const r = tmOrbR(i) * (1 + 0.012 * Math.sin(a * 3 + i * 1.7)); return [Math.cos(a) * r, 10 + Math.sin(a) * r * q]; }
const tmOrbProg = (p, i) => { const j = TM_ORD.indexOf(i); return span(p, 0.03 + j * 0.06, 0.1 + j * 0.06); };
function tmDrawing(ctx, p, o = {}) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (!o.glowOnly) {
    if (o.shadow !== 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(60,34,26,0.34)'; ctx.beginPath(); ctx.roundRect(-272, -190, 560, 402, 8); ctx.fill(); ctx.restore(); }
    ctx.beginPath(); ctx.roundRect(-280, -200, 560, 400, 5); ctx.fillStyle = lgr(ctx, -280, -200, 280, 200, [[0, '#fffbf0'], [1, '#f1e9d6']]); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.75); ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.rect(-278, -198, 556, 396); ctx.clip();
    // a night-sky wash in coloured pencil once he is deep in it
    const sky = span(p, 0.6, 0.9); if (sky > 0) { ctx.globalAlpha = 0.94 * sky; ctx.fillStyle = lgr(ctx, 0, -200, 0, 200, [[0, '#1c2260'], [1, '#2c2a78']]); ctx.fillRect(-280, -200, 560, 400); const r = rngFrom(88); ctx.strokeStyle = 'rgba(120,130,230,0.16)'; ctx.lineWidth = 3; for (let i = 0; i < 70; i++) { const x = -300 + i * 9 + r() * 6; ctx.beginPath(); ctx.moveTo(x, -205); ctx.lineTo(x + 50 + r() * 16, 205); ctx.stroke(); } ctx.globalAlpha = 1; }
    const lineC = csMix('#3a3f58', '#dfe6ff', sky);
    // orbits (pencil), in the order he draws them
    for (let i = 0; i < 8; i++) { const k = tmOrbProg(p, i); if (k <= 0) continue; ctx.strokeStyle = csA(lineC, 0.9); ctx.lineWidth = 2.6; ctx.beginPath(); const n = Math.ceil(56 * k); for (let j = 0; j <= n; j++) { const a = -2.2 + TAU * k * j / n, q = tmOrbPt(i, a); j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); }
    // the sun
    const sp = span(p, 0, 0.03), sc = span(p, 0.5, 0.56);
    if (sc > 0) { ctx.globalAlpha = sc; ctx.fillStyle = rgr(ctx, -6, 4, 2, 30, [[0, '#fff2a0'], [0.6, '#ffc23c'], [1, '#ff8a2c']]); ellipse(ctx, 0, 10, 25, 25); ctx.fill(); ctx.strokeStyle = '#ff9a2c'; ctx.lineWidth = 3.5; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 31, 10 + Math.sin(a) * 31); ctx.lineTo(Math.cos(a) * (40 + (i % 2) * 7), 10 + Math.sin(a) * (40 + (i % 2) * 7)); ctx.stroke(); } ctx.globalAlpha = 1; }
    if (sp > 0) { ctx.strokeStyle = csA(csMix('#3a3f58', '#b85a1c', sc), 0.9); ctx.lineWidth = 2.8; ctx.beginPath(); for (let j = 0; j <= 30 * sp; j++) { const a = -1.2 + TAU * 1.06 * j / 30, r = 25 + Math.sin(a * 2) * 1.2; j ? ctx.lineTo(Math.cos(a) * r, 10 + Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, 10 + Math.sin(a) * r); } ctx.stroke(); }
    // planets, coloured in one after another
    TM_PL.forEach(([i, a, r, c1, c2]) => { const k = span(p, 0.5 + i * 0.04, 0.57 + i * 0.04); if (k <= 0) return; const q = tmOrbPt(i, a); ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(backOut(k, 2), backOut(k, 2));
        if (i === 5) { ctx.strokeStyle = '#d8b46a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.9, r * 0.5, -0.4, Math.PI * 0.05, Math.PI * 0.95, true); ctx.stroke(); }
        ctx.fillStyle = rgr(ctx, -r * 0.3, -r * 0.35, r * 0.1, r * 1.2, [[0, csMix(c1, '#ffffff', 0.45)], [0.55, c1], [1, c2]]); ellipse(ctx, 0, 0, r, r); ctx.fill();
        ctx.save(); ellipse(ctx, 0, 0, r, r); ctx.clip(); ctx.strokeStyle = csA(c2, 0.55); ctx.lineWidth = 2; for (let h = -r; h < r * 2; h += 4.2) { ctx.beginPath(); ctx.moveTo(-r, h); ctx.lineTo(r, h - r * 0.7); ctx.stroke(); } if (i === 2) { ctx.fillStyle = '#4ac86a'; ellipse(ctx, -2, -2, 5, 6.5); ctx.fill(); ellipse(ctx, 5, 5, 3.4, 3); ctx.fill(); } ctx.restore();
        ctx.strokeStyle = csA('#2a2f48', 0.9); ctx.lineWidth = 2.4; ellipse(ctx, 0, 0, r, r); ctx.stroke();
        if (i === 5) { ctx.strokeStyle = '#d8b46a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.9, r * 0.5, -0.4, Math.PI * 0.05, Math.PI * 0.95); ctx.stroke(); }
        ctx.restore(); });
    // title in a kid's block letters, stars, a comet, a rocket
    const tk = span(p, 0.84, 0.94), TXT = 'THE SOLAR SYSTEM', cs = ['#ffd24a', '#ff8a5a', '#7fe8ff', '#c9a0ff', '#8ff0a0'];
    ctx.font = '900 30px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < TXT.length; i++) { if (i / TXT.length >= tk) break; const ch = TXT[i]; if (ch === ' ') continue; ctx.save(); ctx.translate(-210 + i * 28, -168 + Math.sin(i * 2.1) * 3.5); ctx.rotate(Math.sin(i * 1.7) * 0.09); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,22,52,0.9)'; ctx.strokeText(ch, 0, 0); ctx.fillStyle = cs[i % 5]; ctx.fillText(ch, 0, 0); ctx.restore(); }
    const st = span(p, 0.88, 1); { const r = rngFrom(31); for (let i = 0; i < 26; i++) { const x = -262 + r() * 524, y = -130 + r() * 316, q = 3 + r() * 5; if (i / 26 >= st) break; if (Math.hypot(x, (y - 10) / 0.62) < 60) continue; ctx.strokeStyle = i % 3 ? '#ffe9a0' : '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - q, y); ctx.lineTo(x + q, y); ctx.moveTo(x, y - q); ctx.lineTo(x, y + q); ctx.stroke(); } }
    if (st > 0.4) { ctx.globalAlpha = span(st, 0.4, 0.7); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(196, -120); ctx.quadraticCurveTo(232, -128, 262, -150); ctx.stroke(); ctx.fillStyle = '#bff4ff'; ellipse(ctx, 194, -119, 7, 7); ctx.fill();
        ctx.save(); ctx.translate(-226, 150); ctx.rotate(0.7); ctx.fillStyle = '#f4ecdc'; ctx.strokeStyle = '#2a2f48'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, -24); ctx.bezierCurveTo(11, -10, 10, 8, 8, 16); ctx.lineTo(-8, 16); ctx.bezierCurveTo(-10, 8, -11, -10, 0, -24); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ff5a5a'; ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(-17, 22); ctx.lineTo(-8, 16); ctx.moveTo(8, 8); ctx.lineTo(17, 22); ctx.lineTo(8, 16); ctx.fill(); ctx.fillStyle = '#3fe0ff'; ellipse(ctx, 0, -5, 4, 4); ctx.fill(); ctx.fillStyle = '#ffb04a'; ctx.beginPath(); ctx.moveTo(-5, 17); ctx.lineTo(0, 34); ctx.lineTo(5, 17); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
    ctx.restore();
    }
    if (o.glow > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const k = tmOrbProg(p, i); if (k <= 0) continue; ctx.strokeStyle = col(i % 2 ? '#b48cff' : '#7fe8ff', 0.75 * o.glow); ctx.lineWidth = 6; ctx.beginPath(); const n = Math.ceil(56 * k); for (let j = 0; j <= n; j++) { const a = -2.2 + TAU * k * j / n, q = tmOrbPt(i, a); j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); }
        ctx.fillStyle = rgr(ctx, 0, 10, 4, 300, [[0, col('#ffe6b0', 0.8 * o.glow)], [0.25, col('#b48cff', 0.3 * o.glow)], [1, col('#7fe8ff', 0)]]); ctx.fillRect(-340, -260, 680, 540); ctx.restore(); }
    ctx.restore();
}

// ---------------------------------------------------------------- the desk seen from above
let _tmWood = null;
function tmWood() {
    if (_tmWood) return _tmWood; const w = 2100, h = 2800, c = mkCanvas(w, h), g = c.getContext('2d'), r = rngFrom(551);
    g.fillStyle = lgr(g, 0, 0, w, h, [[0, '#b0764c'], [0.5, '#96603c'], [1, '#7a4a30']]); g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 262) { g.fillStyle = `rgba(${r() < 0.5 ? '255,220,170' : '40,18,8'},${0.04 + r() * 0.07})`; g.fillRect(x, 0, 262, h); g.fillStyle = 'rgba(46,22,12,0.5)'; g.fillRect(x - 2, 0, 4, h); g.fillStyle = 'rgba(255,220,170,0.16)'; g.fillRect(x + 2, 0, 2, h); }
    for (let i = 0; i < 520; i++) { const x = r() * w, y = r() * h, L = 120 + r() * 520; g.strokeStyle = `rgba(${r() < 0.45 ? '255,214,160' : '52,26,12'},${0.05 + r() * 0.1})`; g.lineWidth = 1 + r() * 3; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + (r() - 0.5) * 16, y + L * 0.3, x + (r() - 0.5) * 16, y + L * 0.7, x + (r() - 0.5) * 10, y + L); g.stroke(); }
    for (let i = 0; i < 9; i++) { const x = r() * w, y = r() * h; for (let k = 5; k > 0; k--) { g.strokeStyle = `rgba(52,26,12,${0.07 + 0.03 * k})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 5 * k, 12 * k, 0, 0, TAU); g.stroke(); } }
    return (_tmWood = c);
}
function tmDeck(ctx, t, sc, k) {   // the laptop's keyboard deck along the top edge, the screen's light spilling over it and the desk
    ctx.save(); ctx.lineJoin = 'round'; ctx.fillStyle = 'rgba(40,20,12,0.4)'; ctx.beginPath(); ctx.roundRect(134, -420, 820, 622, 34); ctx.fill();
    ctx.beginPath(); ctx.roundRect(150, -430, 780, 612, 28); ctx.fillStyle = lgr(ctx, 0, -430, 0, 182, [[0, '#8a94a8'], [1, '#c6cedc']]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke();
    for (let r = 0; r < 6; r++) for (let i = 0; i < 13; i++) { ctx.fillStyle = '#1c222e'; ctx.beginPath(); ctx.roundRect(176 + i * 56, -400 + r * 64, 48, 54, 8); ctx.fill(); }
    ctx.fillStyle = '#a6b0c2'; ctx.strokeStyle = 'rgba(40,50,70,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(410, 12, 260, 140, 12); ctx.fill(); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lgr(ctx, 0, -430, 0, 190, [[0, col(sc, 0.5 * k)], [1, col(sc, 0.12 * k)]]); ctx.beginPath(); ctx.roundRect(150, -430, 780, 612, 28); ctx.fill();
    ctx.restore();
}
// o: { cam, mins, vid (screen = the video), nb:{x,y,r}, wt (handwriting time), sheet:{x,y,r}|null, p, glow, pencils 0..1, lamp 0..1,
//      pen:{x,y,lift,ang,squeeze}|null, left:{x,y,rot,curl,press}|null, clockGlow }
function tmTop(ctx, t, o) {
    const cam = o.cam, T = tmTod(o.mins), sc = tmScr(t, o.vid || 0), lamp = o.lamp || 0, scK = 0.5 + 0.5 * (o.vid || 0);
    ctx.fillStyle = '#4a2c1c'; ctx.fillRect(0, 0, W, H);
    layer(ctx, cam, 1, () => {
        ctx.drawImage(tmWood(), -500, -440);
        tmDeck(ctx, t, sc, scK);
        adNotebook(ctx, o.nb.x, o.nb.y, 0.98, o.nb.r, { shadow: 1 }); tmNbExtra(ctx, o.nb.x, o.nb.y, 0.98, o.nb.r, o.wt ?? 99);
        if (o.sheet) { ctx.save(); ctx.translate(o.sheet.x, o.sheet.y); ctx.rotate(o.sheet.r); tmDrawing(ctx, o.p || 0, { glow: 0 }); ctx.restore(); }
        if (o.pencils > 0) { ctx.save(); ctx.globalAlpha = o.pencils; [[948, 800, 0.5, '#e2573c', 200], [1010, 1180, -0.5, '#3fa8e0', 210], [430, 1330, 0.16, '#6ad07a', 190], [742, 724, 0.06, '#b46ad8', 200], [840, 1372, -0.12, '#ff9a3c', 180], [1000, 960, 1.9, '#4a5ae0', 170]].forEach(([x, y, r, c, L]) => tmPencil(ctx, x, y, L, r, c, { w: 15, lead: c }));
            ctx.fillStyle = '#f4f0ea'; ctx.strokeStyle = CS_INK; ctx.lineWidth = 3.5; ctx.save(); ctx.translate(1000, 1330); ctx.rotate(0.4); ctx.beginPath(); ctx.roundRect(-36, -20, 72, 40, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5a8ae0'; ctx.fillRect(-36, -20, 30, 40); ctx.strokeRect(-36, -20, 30, 40); ctx.restore();
            { const r = rngFrom(17); for (let i = 0; i < 16; i++) { ctx.fillStyle = ['#e2573c', '#3fa8e0', '#ffc83a', '#ecc99c'][i % 4]; ctx.save(); ctx.translate(900 + r() * 150, 1040 + r() * 90); ctx.rotate(r() * 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(8, -6, 15, 0); ctx.quadraticCurveTo(8, 3, 0, 0); ctx.fill(); ctx.restore(); } } ctx.restore(); }
        // ---- light. Day: the window's slats lie across the desk in gold. Night: one warm pool from the lamp, the screen from the top.
        if (T.day > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const dr = (t * 9) % 250; for (let i = -2; i < 11; i++) { const y0 = -340 + i * 250 + dr; ctx.fillStyle = lgr(ctx, -300, 0, 1400, 0, [[0, `rgba(255,186,96,${0.3 * T.day})`], [1, `rgba(255,170,90,${0.07 * T.day})`]]); ctx.beginPath(); ctx.moveTo(-500, y0); ctx.lineTo(1600, y0 + 760); ctx.lineTo(1600, y0 + 900); ctx.lineTo(-500, y0 + 140); ctx.fill(); }
            ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lgr(ctx, 0, 0, 1080, 0, [[0, 'rgba(255,236,206,1)'], [1, `rgba(${lerp(255, 196, T.day) | 0},${lerp(255, 150, T.day) | 0},${lerp(255, 130, T.day) | 0},1)`]]); ctx.fillRect(-600, -600, 2400, 3200); ctx.restore(); }
        if (T.night > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; const n = T.night, L = o.lampAt || [700, 960];
            ctx.fillStyle = rgr(ctx, L[0], L[1], 90, 1000, [[0, col(mix('#ffffff', csMix('#3a4078', '#fff0cc', lamp), n))], [0.42, col(mix('#ffffff', csMix('#2c3266', '#c89a6c', lamp), n))], [1, col(mix('#ffffff', '#1c2048', n))]]); ctx.fillRect(-600, -600, 2400, 3200); ctx.restore(); }
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, 540, 60, 40, 900, [[0, col(sc, 0.3 * scK * (0.4 + 0.6 * T.night + 0.3 * (o.vid || 0)))], [1, col(sc, 0)]]); ctx.fillRect(-600, -600, 2400, 2000); ctx.restore();
        if (o.sheet && o.glow > 0) { ctx.save(); ctx.translate(o.sheet.x, o.sheet.y); ctx.rotate(o.sheet.r); ctx.beginPath(); ctx.rect(-340, -260, 680, 540); tmDrawing(ctx, o.p || 0, { glow: o.glow, glowOnly: 1 }); ctx.restore(); }
        tmClock(ctx, 846, 352, 1.22, o.mins, { rot: -0.06, t, glow: (o.clockGlow ?? 0.4) + 0.5 * T.night, dim: T.night });
        // ---- his hands, lit as the desk is
        csAlphaGroup(ctx, 'tmTopH', 1, c => {
            if (o.left) { const l = o.left; dkSleeve(c, l.x - 330, l.y + 760, l.x - 14, l.y + 30, 250, 100, { bend: -24, lit: 1 }); adShadow(c, l.x + 22, l.y - 44, 120, 110, 0.26, 0, '40,22,26'); adHandOpen(c, l.x, l.y, 1.5, l.rot ?? 0.32, { curl: l.curl ?? [0.16, 0.14, 0.18, 0.26], press: l.press || [0, 0, 0, 0], spread: l.spread ?? 0.5, thumb: 0.75, flip: true, lx: -0.6 }); }
            if (o.pen) { const pn = o.pen, ang = pn.ang ?? 0.62, s = 1.02, lx = pn.x, ly = pn.y - 26 * (pn.lift || 0), wr = tmPenWrist(lx, ly, s, ang);
                tmPenHand(c, lx, ly, s, ang, { lift: pn.lift || 0, squeeze: pn.squeeze || 0, col: pn.col }); dkSleeve(c, wr[0] + 420, wr[1] + 640, wr[0] - 4, wr[1] - 6, 270, 132, { bend: 26 }); }
            c.save(); c.globalCompositeOperation = 'source-atop';
            if (T.day > 0.01) { c.fillStyle = lgr(c, 0, 0, 1080, 0, [[0, `rgba(255,190,110,${0.16 * T.day})`], [1, `rgba(120,50,30,${0.16 * T.day})`]]); c.fillRect(-600, -600, 2400, 3200); }
            if (T.night > 0.01) { c.fillStyle = `rgba(20,24,64,${0.26 * T.night})`; c.fillRect(-600, -600, 2400, 3200); c.fillStyle = rgr(c, 700, 940, 60, 900, [[0, `rgba(255,190,120,${0.3 * lamp * T.night})`], [1, 'rgba(255,200,130,0)']]); c.fillRect(-600, -600, 2400, 3200); }
            c.restore();
        }, 'blur(0px)');
    });
}

// ---------------------------------------------------------------- the laptop in the wide view: body + a screen painter
function tmToast(ctx, w, h, t) {   // the video card: drops in on the ding, then starts by itself and takes the whole screen
    const u = t - TM.c; if (u < 0) return 0;
    const drop = backOut(clamp(u / 0.2), 2.2), grow = easeInOut(span(u, 0.3, 0.44), 2), x0 = lerp(w - 316, 0, grow), y0 = lerp(lerp(-110, 44, drop), 0, grow), ww = lerp(300, w, grow), hh = lerp(96, h, grow);
    ctx.save(); ctx.translate(x0, y0);
    ctx.fillStyle = `rgba(0,0,0,${0.3 * (1 - grow)})`; ctx.beginPath(); ctx.roundRect(4, 6, ww, hh, 12); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, ww, hh, lerp(12, 0, grow)); ctx.clip(); ctx.fillStyle = '#141a3c'; ctx.fillRect(0, 0, ww, hh);
    const tw = lerp(120, ww, grow), th = lerp(80, hh, grow), tx = lerp(8, 0, grow), ty = lerp(8, 0, grow); ctx.save(); ctx.translate(tx, ty); dkSpaceView(ctx, tw, th, t, 1.05 + 0.3 * grow); ctx.restore();
    if (grow < 0.98) { ctx.globalAlpha = 1 - grow; ctx.fillStyle = '#ffffff'; ctx.font = '800 15px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('The Solar System', 138, 26); ctx.fillStyle = '#aab6e8'; ctx.font = '600 11.5px Inter'; ctx.fillText('every planet explained', 138, 46);
        ctx.fillStyle = '#ff5a4a'; ctx.beginPath(); ctx.roundRect(138, 62, 150, 22, 11); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 11px Inter'; ctx.fillText('\u25B6  PLAYING IN ' + Math.max(1, Math.ceil(3 - u * 9)), 148, 74);
        ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.moveTo(58, 36); ctx.lineTo(82, 48); ctx.lineTo(58, 60); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
    const rp = Math.exp(-u / 0.16); if (rp > 0.03) { ctx.strokeStyle = `rgba(160,220,255,${rp})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-6 - (1 - rp) * 16, -6 - (1 - rp) * 16, ww + 12 + (1 - rp) * 32, hh + 12 + (1 - rp) * 32, 16); ctx.stroke(); }
    ctx.restore(); return grow;
}
function tmVideoUI(ctx, w, h, t, mins) {   // the player's chrome on top of the picture (night: it is the fifth video by now)
    const late = span(mins, 1100, 1400);
    ctx.fillStyle = lgr(ctx, 0, h - 70, 0, h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.75)']]); ctx.fillRect(0, h - 70, w, 70);
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(16, h - 22, w - 32, 4); ctx.fillStyle = '#ff5a4a'; const pr = (t * 0.021 + 0.3 + late * 0.37) % 1; ctx.fillRect(16, h - 22, (w - 32) * pr, 4); ctx.beginPath(); ctx.arc(16 + (w - 32) * pr, h - 20, 6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 14px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(late > 0.5 ? 'Black holes: what is inside?' : 'The Solar System: every planet explained', 16, h - 42);
    if (late > 0.5) { ctx.fillStyle = 'rgba(12,14,34,0.82)'; ctx.beginPath(); ctx.roundRect(w - 156, 12, 144, 46, 8); ctx.fill(); ctx.fillStyle = '#aab6e8'; ctx.font = '700 10px Inter'; ctx.fillText('UP NEXT \u00b7 video 6', w - 146, 26); ctx.fillStyle = '#fff'; ctx.font = '800 12px Inter'; ctx.fillText('How big is the universe?', w - 146, 44); }
}
function tmLaptop(ctx, t, o) {   // o: { mode: 'page' | 'ding' | 'video', mins, screenOnly }
    const L = DK_L, x0 = L.x - L.w / 2, vid = o.mode === 'video' ? 1 : o.mode === 'ding' ? easeInOut(span(t, TM.c + 0.3, TM.c + 0.44), 2) : 0, sc = tmScr(t, vid);
    ctx.save(); ctx.lineJoin = 'round';
    if (!o.screenOnly) {
        ctx.fillStyle = 'rgba(30,14,8,0.45)'; ctx.beginPath(); ctx.moveTo(x0 - 24, L.hinge + 10); ctx.lineTo(x0 + L.w + 24, L.hinge + 10); ctx.lineTo(x0 + L.w + 78, L.hinge + 176); ctx.lineTo(x0 - 78, L.hinge + 176); ctx.fill();
        const base = () => { ctx.beginPath(); ctx.moveTo(x0 - 12, L.hinge); ctx.lineTo(x0 + L.w + 12, L.hinge); ctx.lineTo(x0 + L.w + 58, L.hinge + 150); ctx.quadraticCurveTo(L.x, L.hinge + 164, x0 - 58, L.hinge + 150); ctx.closePath(); };
        base(); ctx.fillStyle = lgr(ctx, 0, L.hinge, 0, L.hinge + 160, [[0, '#8a94a8'], [1, '#c2cad8']]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke();
        ctx.save(); base(); ctx.clip();
        for (let r = 0; r < 5; r++) { const y = L.hinge + 14 + r * 17, k = r / 5, xa = x0 + 6 - k * 28, xb = x0 + L.w - 6 + k * 28, n = 13; for (let i = 0; i < n; i++) { const a = xa + (xb - xa) * i / n, b = xa + (xb - xa) * (i + 1) / n; ctx.fillStyle = '#1c222e'; ctx.beginPath(); ctx.roundRect(a + 2, y, b - a - 4, 13, 3); ctx.fill(); } }
        ctx.fillStyle = '#a2acbe'; ctx.strokeStyle = 'rgba(40,50,70,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(L.x - 76, L.hinge + 104, 152, 40, 6); ctx.fill(); ctx.stroke(); ctx.restore();
        ctx.beginPath(); ctx.roundRect(x0 - 14, L.hinge - L.h - 28, L.w + 28, L.h + 30, 16); ctx.fillStyle = '#10141e'; ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke();
        ctx.fillStyle = '#2a3040'; ctx.beginPath(); ctx.roundRect(x0 + 40, L.hinge - 5, L.w - 80, 9, 4); ctx.fill();
    } else {
        ctx.save(); ctx.translate(x0, L.hinge - L.h - 14); ctx.beginPath(); ctx.rect(0, 0, L.w, L.h); ctx.clip();
        if (o.mode === 'video') { dkSpaceView(ctx, L.w, L.h, t, 1.5 + 0.12 * Math.sin(t * 0.7), Math.sin(t * 1.3) * 6, Math.cos(t * 1.1) * 4); tmVideoUI(ctx, L.w, L.h, t, o.mins); }
        else { dkPage(ctx, L.w, L.h, t, 0); if (o.mode === 'ding') { const g = tmToast(ctx, L.w, L.h, t); if (g > 0.5) { ctx.globalAlpha = span(g, 0.5, 1); tmVideoUI(ctx, L.w, L.h, t, 1020); ctx.globalAlpha = 1; } } }
        ctx.fillStyle = lgr(ctx, 0, 0, L.w, L.h, [[0, 'rgba(255,255,255,0.10)'], [0.4, 'rgba(255,255,255,0)']]); ctx.fillRect(0, 0, L.w, L.h); ctx.restore();
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lgr(ctx, 0, L.hinge, 0, L.hinge + 120, [[0, col(sc, 0.45)], [1, col(sc, 0)]]); ctx.beginPath(); ctx.moveTo(x0 - 12, L.hinge); ctx.lineTo(x0 + L.w + 12, L.hinge); ctx.lineTo(x0 + L.w + 58, L.hinge + 150); ctx.lineTo(x0 - 58, L.hinge + 150); ctx.fill(); ctx.restore();
    }
    ctx.restore(); return vid;
}
function tmMug(ctx) {   // the mug from the room painting, redrawn so it can stand on the sheet
    ctx.save(); ctx.translate(968, 1120); ctx.lineJoin = 'round'; ctx.fillStyle = 'rgba(30,14,8,0.4)'; ctx.beginPath(); ctx.ellipse(14, 70, 100, 22, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = CS_INK; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(70, 10, 34, -1.2, 1.2); ctx.stroke(); ctx.strokeStyle = '#f0e6d2'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(70, 10, 34, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = lgr(ctx, -70, 0, 70, 0, [[0, '#fff6e2'], [0.6, '#e8dcc4'], [1, '#b8a888']]); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-70, -60); ctx.lineTo(70, -60); ctx.lineTo(60, 70); ctx.quadraticCurveTo(0, 86, -60, 70); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6a3a22'; ctx.beginPath(); ctx.ellipse(0, -60, 70, 18, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#8a5030'; ctx.beginPath(); ctx.ellipse(-8, -58, 50, 10, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3fe0ff'; ctx.beginPath(); ctx.arc(0, 10, 20, 0, TAU); ctx.fill(); ctx.fillStyle = '#ff8a3c'; ctx.beginPath(); ctx.arc(0, 10, 9, 0, TAU); ctx.fill(); ctx.restore();
}

// ---------------------------------------------------------------- the solar system that grows out of the page (wide view)
const TM_C = [540, 624], TM_SH = { x: 846, y: 1268, r: 0.1, s: 0.56 }, TM_CK = { x: 876, y: 990, s: 0.7 };
const TM_NOTES = BM.t.pluck_X.filter(e => e >= TM.e - 0.01 && e < TM.f);
function tmOrb(ctx, x, y, r, c1, c2, lx, ly, o = {}) {   // a little lit globe; (lx, ly) = unit direction toward the sun
    ctx.save(); ctx.translate(x, y);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, 0, 0, r * 0.7, r * 2.6, [[0, col(c1, 0.4 * (o.glow ?? 1))], [1, col(c1, 0)]]); ctx.fillRect(-r * 2.7, -r * 2.7, r * 5.4, r * 5.4); ctx.restore();
    if (o.ring) { ctx.strokeStyle = col('#ffe2a0', 0.85); ctx.lineWidth = r * 0.22; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.9, r * 0.5, -0.4, Math.PI, TAU); ctx.stroke(); }
    ctx.save(); ellipse(ctx, 0, 0, r, r); ctx.clip(); ctx.fillStyle = c1; ctx.fillRect(-r, -r, 2 * r, 2 * r);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = csA(i % 2 ? c2 : csMix(c1, '#ffffff', 0.4), 0.4); ctx.fillRect(-r, -r + (i + 0.3) * r * 0.42 + Math.sin(i * 2.3 + (o.spin || 0)) * r * 0.05, 2 * r, r * 0.16); }
    if (o.land) { ctx.fillStyle = '#4ac86a'; ellipse(ctx, -r * 0.2 + Math.sin(o.spin || 0) * r * 0.2, -r * 0.2, r * 0.42, r * 0.5); ctx.fill(); ellipse(ctx, r * 0.45, r * 0.4, r * 0.3, r * 0.24); ctx.fill(); }
    ctx.fillStyle = rgr(ctx, lx * r * 0.55, ly * r * 0.55, r * 0.1, r * 1.7, [[0, 'rgba(255,250,230,0.6)'], [0.32, 'rgba(255,255,255,0)'], [0.66, 'rgba(10,6,50,0.5)'], [1, 'rgba(6,4,40,0.92)']]); ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore();
    ctx.strokeStyle = 'rgba(190,230,255,0.5)'; ctx.lineWidth = Math.max(1, r * 0.05); ellipse(ctx, 0, 0, r, r); ctx.stroke();
    if (o.ring) { ctx.strokeStyle = col('#ffe2a0', 0.9); ctx.lineWidth = r * 0.22; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.9, r * 0.5, -0.4, 0, Math.PI); ctx.stroke(); }
    ctx.restore();
}
// geometry of the system at time t: centre, ring radius scale, flattening q, rotation
function tmSys(t) {
    const u = t - TM.e, fold = easeInOut(span(t, TM.f - 0.12, TM.f + 0.5), 2), open = easeOut(span(u, 0, 0.7), 2.4);
    const cx = lerp(TM_C[0], TM_SH.x, fold), cy = lerp(TM_C[1], TM_SH.y + 6, fold);
    return { cx, cy, k: lerp(lerp(1, 1, open), 0.2, fold) * (1 - 0.6 * smoother(span(t, TM.f + 0.3, TM.f + 0.6))), q: lerp(lerp(0.62, 0.34 - 0.05 * span(u, 0.7, 2.6), open), 0.62, fold), rot: lerp(lerp(0.1, -0.2 + 0.085 * u, open), 0.1, fold), fold, open, a: (1 - smoother(span(t, TM.f + 0.34, TM.f + 0.6))) };
}
const tmRingR = i => 112 + i * 70;
function tmSysDraw(ctx, t, front) {
    const G = tmSys(t), u = t - TM.e; if (G.a <= 0.01 || u < 0) return;
    ctx.save(); ctx.translate(G.cx, G.cy); ctx.rotate(G.rot); ctx.globalAlpha = G.a;
    const born = i => (i === 0 ? TM.e - 0.3 : TM_NOTES[Math.min(TM_NOTES.length - 1, i * 2)]);
    // rings: each is drawn (a bright head running round it) just before its planet lights
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const R = tmRingR(i) * G.k, dr = i === 0 ? 1 : easeOut(span(t, born(i) - 0.26, born(i) + 0.05), 2); if (dr <= 0) continue; const a0 = 2.2 + i, c = i % 2 ? '#b48cff' : '#7fe8ff', pk = pulseAt([born(i)], t, 0.3);
        const s0 = front ? 0 : Math.PI, e0 = front ? Math.PI : TAU;
        ctx.strokeStyle = col(c, (0.5 + 0.4 * pk) * (front ? 1 : 0.62)); ctx.lineWidth = 3 + 3.5 * pk; ctx.beginPath(); const n = 40; let pen = false;
        for (let j = 0; j <= n; j++) { const a = s0 + (e0 - s0) * j / n, rel = ((a - a0) % TAU + TAU) % TAU; if (rel > dr * TAU) { pen = false; continue; } const x = Math.cos(a) * R, y = Math.sin(a) * R * G.q; pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; } ctx.stroke();
        if (dr < 1) { const a = a0 + dr * TAU, sn = Math.sin(a); if ((sn >= 0) === front) { const x = Math.cos(a) * R, y = sn * R * G.q; ctx.fillStyle = rgr(ctx, x, y, 0, 26, [[0, 'rgba(255,255,255,0.95)'], [0.3, col(c, 0.6)], [1, col(c, 0)]]); ctx.fillRect(x - 26, y - 26, 52, 52); } } }
    ctx.globalCompositeOperation = 'source-over';
    // planets
    TM_PL.forEach(([i, a0, r, c1, c2]) => { const R = tmRingR(i) * G.k, b = born(i), k = backOut(span(t, b, b + 0.2), 2.4) * (1 - 0.75 * G.fold); if (k <= 0) return;
        const a = a0 + 1.2 + u * (1.5 - i * 0.14), sn = Math.sin(a); if ((sn >= 0) !== front) return;
        const x = Math.cos(a) * R, y = sn * R * G.q, rr = r * 2.7 * k * (1 + 0.25 * sn) * (0.55 + 0.45 * G.k), d = Math.hypot(x, y) || 1, pk = pulseAt([b], t, 0.22);
        if (pk > 0.03) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = col('#ffffff', pk * 0.8); ctx.lineWidth = 3; ellipse(ctx, x, y, rr * (1.3 + (1 - pk) * 2.2), rr * (1.3 + (1 - pk) * 2.2)); ctx.stroke(); ctx.restore(); }
        tmOrb(ctx, x, y, rr, c1, c2, -x / d, -y / d, { ring: i === 5, land: i === 2, spin: t * 0.8 + i, glow: 0.8 + 0.6 * pk }); });
    ctx.restore();
}
function tmSun(ctx, t) {
    const G = tmSys(t), u = t - TM.e; if (G.a <= 0.01 || u < 0) return; const kk = pulse(BM.kicks, t, 0.14), R = (150 + 16 * kk) * (0.35 + 0.65 * G.k) * G.a * (0.6 + 0.4 * G.open);
    ctx.save(); ctx.translate(G.cx, G.cy); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = rgr(ctx, 0, 0, R * 0.2, R * 4.4, [[0, 'rgba(255,240,200,0.85)'], [0.14, 'rgba(255,190,110,0.5)'], [0.4, 'rgba(190,110,255,0.16)'], [1, 'rgba(110,90,255,0)']]); ctx.fillRect(-R * 4.5, -R * 4.5, R * 9, R * 9);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * 0.25, L = R * (1.5 + 0.7 * hash(i * 3.1) + 0.3 * Math.sin(t * 3 + i)); ctx.strokeStyle = `rgba(255,220,160,${0.16 + 0.1 * kk})`; ctx.lineWidth = R * 0.07; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * 0.7, Math.sin(a) * R * 0.7); ctx.lineTo(Math.cos(a) * L, Math.sin(a) * L); ctx.stroke(); }
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = rgr(ctx, -R * 0.14, -R * 0.16, R * 0.04, R * 0.66, [[0, '#fffbe6'], [0.5, '#ffd86a'], [1, '#ff9a3c']]); ellipse(ctx, 0, 0, R * 0.62, R * 0.62); ctx.fill();
    ctx.restore();
}

// ---------------------------------------------------------------- the wide view over his shoulder at any time of day / state of mind
// o: { cam, mins, im (the wall has become space), mode, sit (0 = standing behind the chair .. 1 seated), head:{dx,dy,rot,s}, left:{x,y,rot,press},
//      pen:{x,y,lift,ang}|null, lying (the pencil still on the desk), nb:{x,y,r}, sheet (0..1 present), p, glow, lamp, fairy, noTheo }
function tmWide(ctx, t, o) {
    const cam = o.cam, mins = o.mins, im = o.im || 0, T = tmTod(mins), L = DK_L, lamp = o.lamp || 0, fairy = o.fairy || 0;
    const vid = o.mode === 'video' ? 1 : o.mode === 'ding' ? easeInOut(span(t, TM.c + 0.3, TM.c + 0.44), 2) : 0, sc = tmScr(t, vid), nb = o.nb || DK_N;
    const glass = c => { c.save(); c.beginPath(); c.rect(40, 110, 290, 440); c.clip(); c.globalCompositeOperation = 'multiply'; c.fillStyle = T.sky; c.fillRect(40, 110, 290, 440);
        const sy = lerp(210, 640, span(mins, 1020, 1215)); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgr(c, 190, sy, 8, 250, [[0, `rgba(255,220,150,${0.7 * (1 - T.night)})`], [0.3, `rgba(255,150,80,${0.32 * (1 - T.night)})`], [1, 'rgba(255,120,60,0)']]); c.fillRect(40, 110, 290, 440);
        if (T.night > 0.5) { const r = rngFrom(71); for (let i = 0; i < 24; i++) { const x = 46 + r() * 278, y = 116 + Math.floor(r() * 15) * 29 + 17; c.fillStyle = `rgba(210,225,255,${(T.night - 0.5) * 1.3 * (0.3 + 0.5 * r())})`; c.fillRect(x, y, 2.4, 2.4); } } c.restore(); };
    // ---- far layer: space, then the room over it
    layer(ctx, cam, 0.9, () => {
        if (im > 0.01) { ctx.save(); ctx.globalAlpha = 1; ctx.translate(540, 760); ctx.rotate(-0.06 + 0.03 * (t - TM.e)); ctx.scale(1.12, 1.12); ctx.drawImage(mwSky(), -700, -1000); ctx.restore();
            const r = rngFrom(905); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 70; i++) { const x = -150 + r() * 1380, y = -150 + r() * 1500, tw = 0.5 + 0.5 * Math.sin(t * (2 + r() * 4) + i), q = 1 + r() * 2.2; ctx.fillStyle = `rgba(220,235,255,${0.25 + 0.6 * tw})`; ellipse(ctx, x, y, q, q); ctx.fill(); } ctx.restore(); }
        csAlphaGroup(ctx, 'tmRoom', 1 - im, c => {
            c.drawImage(dkRoom(), -200, -200); glass(c);
            c.save(); c.translate(0, 0); tmLaptop(c, t, { mode: o.mode }); c.restore();
            adNotebook(c, nb.x, nb.y, DK_N.s, nb.r ?? DK_N.r, { glow: 0, shadow: 1 }); tmNbExtra(c, nb.x, nb.y, DK_N.s, nb.r ?? DK_N.r, o.wt ?? 99);
            if (o.lying) tmPencil(c, o.lying[0], o.lying[1], 300 * 0.6, o.lying[2], '#ffc83a', { w: 11 });
            c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = T.mul; c.fillRect(-400, -400, W + 800, H + 800); c.restore();
        }, im > 0.001 ? 'blur(0px)' : null);
        if (im > 0.02) { ctx.save(); ctx.globalAlpha = Math.min(1, im * 1.4); const fy = Math.sin(t * 1.3) * 8 * im; ctx.translate(-14 * im, fy); ctx.rotate(-0.02 * im); ctx.drawImage(dkRoom(), 200 + 4, 200 + 86, 364, 512, 4, 86, 364, 512); glass(ctx);
            ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(160,200,255,${0.3 * im})`; ctx.lineWidth = 5; ctx.strokeRect(22, 92, 326, 476); ctx.restore(); }
    });
    // ---- desk plane
    layer(ctx, cam, 1, () => {
        if (T.day > 0.01 && im < 0.99) { const sw = span(mins, 1020, 1235), a = 0.2 * T.day * (1 - im); csShafts(ctx, t, [0, 1, 2, 3, 4].map(i => ({ x0: 330, y0: 170 + i * 84, x1: 1250, y1: 620 + i * 190 - sw * 520, w0: 15, w1: 50 + i * 8, a, col: sw > 0.4 ? '#ff9a5a' : '#ffc070', ph: i })));
            csDust(ctx, t, { x: 260, y: 150, w: 800, h: 900, n: 46, seed: 8, a: 0.5 * T.day * (1 - im), size: 2.4 }); }
        if (im > 0.01 || t >= TM.e) { tmSysDraw(ctx, t, false); tmSun(ctx, t); tmSysDraw(ctx, t, true); }
        if (im < 0.99) { ctx.save(); ctx.globalAlpha = 1 - im; tmLaptop(ctx, t, { mode: o.mode, mins, screenOnly: 1 });
            ctx.globalCompositeOperation = 'lighter'; const cy = L.hinge - L.h * 0.5, on = 0.5 + 0.5 * vid + 0.4 * T.night; ctx.fillStyle = rgr(ctx, L.x, cy, 60, 820, [[0, col(sc, 0.26 * on)], [0.5, col(sc, 0.07 * on)], [1, col(sc, 0)]]); ctx.fillRect(-200, -200, W + 400, H + 400);
            // practical lights at night: the lamp's pool, the fairy lights
            if (lamp > 0) { ctx.fillStyle = rgr(ctx, 850, 640, 10, 340, [[0, `rgba(255,214,140,${0.36 * lamp})`], [1, 'rgba(255,214,140,0)']]); ctx.fillRect(480, 300, 740, 700); ctx.fillStyle = rgr(ctx, 0, 0, 10, 1, [[0, `rgba(255,196,120,${0.42 * lamp})`], [1, 'rgba(255,196,120,0)']]); ctx.save(); ctx.translate(800, 1230); ctx.scale(560, 420); ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore(); }
            if (fairy > 0) for (let i = 0; i < 12; i++) { const x = 362 + i * 65, y = 64 + (i % 2 ? 0 : 2), on2 = clamp(fairy * 12 - i * 0.6), tw = 0.6 + 0.4 * Math.sin(t * 2.6 + i * 1.9), cc = ['#ffd27a', '#7fe8ff', '#ff9a6a', '#c9a0ff'][i % 4]; ctx.fillStyle = rgr(ctx, x, y + 6, 0, 70, [[0, col(cc, 0.75 * on2 * tw)], [0.25, col(cc, 0.26 * on2 * tw)], [1, col(cc, 0)]]); ctx.fillRect(x - 70, y - 64, 140, 140); }
            ctx.restore(); }
        // his drawing (and the mug that pins it), lit like the room
        if (o.sheet > 0) csAlphaGroup(ctx, 'tmProps', o.sheet, c => {
            c.save(); c.translate(TM_SH.x + Math.sin(t * 1.1) * 5 * im, TM_SH.y + Math.cos(t * 0.9) * 6 * im); c.rotate(TM_SH.r); c.scale(TM_SH.s, TM_SH.s); tmDrawing(c, o.p || 0, { glow: 0, shadow: im > 0.5 ? 0 : 1 }); c.restore();
            if (im < 0.98) { c.save(); c.globalAlpha = 1 - im; tmMug(c); [[700, 1392, -0.22, '#e2573c'], [1010, 1392, 2.6, '#3fa8e0'], [690, 1150, 0.9, '#6ad07a']].forEach(([x, y, r, cc], i) => { if ((o.p || 0) > 0.5 + i * 0.1) tmPencil(c, x, y, 150, r, cc, { w: 10, lead: cc }); }); c.restore(); }
            c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(22,26,70,${0.6 * T.night * (1 - im)})`; c.fillRect(-400, -400, W + 800, H + 800); c.fillStyle = rgr(c, 830, 1180, 20, 420, [[0, `rgba(255,206,140,${0.4 * lamp * T.night})`], [1, 'rgba(255,206,140,0)']]); c.fillRect(300, 700, 1100, 1000); c.restore();
            c.save(); c.translate(TM_SH.x + Math.sin(t * 1.1) * 5 * im, TM_SH.y + Math.cos(t * 0.9) * 6 * im); c.rotate(TM_SH.r); c.scale(TM_SH.s, TM_SH.s); if (o.glow > 0) tmDrawing(c, o.p || 0, { glow: o.glow, glowOnly: 1 }); c.restore();
        }, 'blur(0px)');
        const spin = clamp((tmMins(t + 0.02) - tmMins(t - 0.02)) / 6);
        tmClock(ctx, TM_CK.x + Math.sin(t * 1.7) * 6 * im, TM_CK.y + Math.cos(t * 1.4) * 8 * im - 60 * im, TM_CK.s * (1 + 0.5 * im), mins, { rot: -0.03 + 0.06 * im * Math.sin(t), t, spin, glow: 0.35 + 0.6 * T.night + 0.5 * im + (o.clockGlow || 0), dim: T.night * (1 - im) });
    });
    // ---- Theo, nearer the lens
    if (!o.noTheo) layer(ctx, cam, 1.22, () => {
        const sit = o.sit ?? 1, hd = o.head || {}, hx = 470 + (hd.dx || 0), hy = 1500 + (hd.dy || 0) + (1 - sit) * 420, hs = 1.18 * (hd.s || 1);
        const warm = im > 0.3 ? '#ffd9a0' : csMix(csMix('#ffd9a0', sc, 1 - T.day), sc, T.night), rk = 0.55 + 0.35 * im + 0.2 * vid;
        csAlphaGroup(ctx, 'tmBack', 1, c => {
            if (o.left) { const l = o.left; adShadow(c, l.x + 30, l.y - 40, 70, 60, 0.28, 0, '40,22,30'); dkSleeve(c, 40, 1790 + (1 - sit) * 300, l.x - 8, l.y + 18, 250, 84, { bend: -30, lit: 1, glow: warm, glowK: 0.2 }); adHandOpen(c, l.x, l.y, 0.8, l.rot ?? 0.4, { curl: [0.2, 0.18, 0.22, 0.3], press: l.press || [0, 0, 0, 0], spread: 0.5, thumb: 0.7 }); }
            if (o.pen) { const pn = o.pen, s = 0.62, ang = pn.ang ?? 0.84, py = pn.y - 14 * (pn.lift || 0), wr = tmPenWrist(pn.x, py, s, ang); tmPenHand(c, pn.x, py, s, ang, { lift: pn.lift || 0, noPencil: pn.noPencil }); dkSleeve(c, 1170, 1840 + (1 - sit) * 300, wr[0] - 2, wr[1] - 4, 230, 86, { bend: 26, glow: warm, glowK: 0.25 }); }
            dkBackTheo(c, hx, hy, hs, t, { rim: warm, rimK: rk, rot: hd.rot || 0, lag: hd.lag || 0 });
            c.save(); c.globalCompositeOperation = 'source-atop';
            c.fillStyle = `rgba(18,22,60,${0.36 * T.night * (1 - im)})`; c.fillRect(-600, -600, W + 1200, H + 1200); if (T.night > 0.01) { c.fillStyle = rgr(c, 540, 640, 100, 1000, [[0, col(sc, 0.26 * T.night * (1 - im))], [1, col(sc, 0)]]); c.fillRect(-600, -600, W + 1200, H + 1200); }
            if (T.day > 0.01) { c.fillStyle = lgr(c, 0, 900, 700, 1500, [[0, `rgba(255,176,90,${0.3 * T.day * (1 - im)})`], [1, 'rgba(255,176,90,0)']]); c.fillRect(-600, -600, W + 1200, H + 1200); }
            if (im > 0.01) { const G = tmSys(t); c.fillStyle = rgr(c, G.cx, G.cy + 300, 100, 1100, [[0, `rgba(255,200,130,${0.3 * im})`], [0.6, `rgba(150,110,255,${0.16 * im})`], [1, 'rgba(20,16,70,0.3)']]); c.fillRect(-600, -600, W + 1200, H + 1200); }
            if (lamp > 0) { c.fillStyle = rgr(c, 900, 1180, 30, 560, [[0, `rgba(255,200,130,${0.3 * lamp})`], [1, 'rgba(255,200,130,0)']]); c.fillRect(-600, -600, W + 1200, H + 1200); }
            c.restore();
        }, 'blur(0px)');
    });
}

// ================================================================ A · 31.324 - 32.206 · he sits down to do it (5:00 PM)
const tmSit = t => { const u = t - TM.a; return clamp(easeOut(clamp(u / 0.34), 2.6) - 0.045 * adWobble(t, TM.a + 0.3, 3.4, 7)); };
shot(TM.a, TM.b, (ctx, u, t) => {
    const cam = camAt(t, [[TM.a, { x: 150, y: 20, z: 1.42 }], [TM.b, { x: 30, y: 0, z: 1.08 }, easeOut]]);
    const sit = tmSit(t), drag = backOut(span(t, TM.a + 0.42, TM.a + 0.7), 1.6), reach = easeInOut(span(t, TM.a + 0.36, TM.a + 0.62), 2), grab = smoother(span(t, TM.a + 0.62, TM.a + 0.68)), up = easeInOut(span(t, TM.a + 0.68, TM.b), 2);
    const nb = { x: DK_N.x + 34 * drag, y: DK_N.y + 10 * drag, r: DK_N.r + 0.07 * drag }, ly = [826, 1232, 0.84];
    const px = lerp(1010, ly[0], reach) - 40 * up, py = lerp(1560, ly[1], reach) - 34 * up;
    tmWide(ctx, t, { cam, mins: tmMins(t), mode: 'page', sit, nb, wt: 0, sheet: 0, lying: grab < 0.5 ? ly : null,
        head: { dy: 16 * pulse([TM.a + 0.32], t, 0.12), rot: -0.03 * drag + 0.02 * Math.sin(t * 3), lag: -adWobble(t, TM.a + 0.3, 3, 6) },
        left: { x: lerp(210, 300 + 30 * drag, easeOut(span(t, TM.a + 0.2, TM.a + 0.42), 2)), y: lerp(1560, 1196 + 8 * drag, easeOut(span(t, TM.a + 0.2, TM.a + 0.42), 2)), rot: 0.46, press: [0.6 * drag, 0.6 * drag, 0.5 * drag, 0.3 * drag] },
        pen: reach > 0.02 ? { x: px, y: py, lift: 0.5 * (1 - reach) + up, ang: 0.84 - 0.1 * up, noPencil: grab < 0.5 } : null });
}, { post: { bloom: 0.34, grade: 'rgba(255,190,120,0.10)', vig: 0.6, grain: 0.05 } });

// ================================================================ B · 32.206 - 33.088 · from above: he writes
function tmNbPt(nb, p) { const c = Math.cos(nb.r), s = Math.sin(nb.r); return [nb.x + (p[0] * c - p[1] * s) * 0.98, nb.y + (p[0] * s + p[1] * c) * 0.98]; }
shot(TM.b, TM.c, (ctx, u, t) => {
    const nb = { x: 470, y: 1010, r: -0.05 }, w = tmWriteTip(t), tip = tmNbPt(nb, w), tap = pulseAt(TM_WT.map(e => e[0]), t, 0.05);
    const cam = { x: 40 * easeInOut(u / 0.88, 2), y: -20 + 30 * easeInOut(u / 0.88, 2), z: 1 + 0.07 * easeInOut(u / 0.88, 2), r: -0.012 + 0.016 * u };
    tmTop(ctx, t, { cam, mins: tmMins(t), vid: 0, nb, wt: t, sheet: null, pen: { x: tip[0], y: tip[1], lift: w[2], squeeze: tap, ang: 0.62 + 0.05 * Math.sin(t * 9) * (1 - w[2]) },
        left: { x: 196, y: 1236, rot: 0.3 + 0.01 * Math.sin(t * 2), press: [0.5, 0.6, 0.5, 0.3] } });
    csDust(ctx, t, { x: 0, y: 200, w: W, h: 1500, n: 30, seed: 4, a: 0.4, size: 2.6 });
}, { post: { bloom: 0.3, grade: 'rgba(255,190,120,0.10)', vig: 0.62, grain: 0.05 } });

// ================================================================ C1 · 33.088 - 33.529 · the ding: a video drops onto the homework page
shot(TM.c, TM.c2, (ctx, u, t) => {
    const k = easeOut(u / 0.44, 2), cam = { x: lerp(30, 0, k) + 3 * adWobble(t, TM.c, 9, 9), y: lerp(-250, -296, k), z: lerp(1.6, 1.86, k), r: 0 };
    tmWide(ctx, t, { cam, mins: tmMins(t), mode: 'ding', sit: 1, wt: 99, sheet: 0, head: { dy: 60 }, left: null, pen: null });
    const fl = Math.exp(-u / 0.1); if (fl > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(150,190,255,${0.3 * fl})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { bloom: t => 0.36 + 0.3 * Math.exp(-(t - TM.c) / 0.15), grade: 'rgba(220,180,170,0.08)', vig: 0.66, grain: 0.05 } });

// ================================================================ C2 · 33.529 - 34.412 · his face: the eyes go first
const tmActC = csActor(csKeys([
    [33.45, { yaw: 0.02, pitch: 0.3, roll: -0.02, lookX: 0.03, lookY: -0.42, browUp: 0.34, wide: 0.22, press: 0.2, smile: 0, jaw: 0, headDx: 0 }],                 // head still down over the page; the eyes already up
    [33.72, { pitch: 0.24, lookY: -0.46, browUp: 0.5, wide: 0.34, press: 0.1 }, 'io'],
    [33.8, { pitch: 0.26, yaw: 0.05, lookX: 0.2, lookY: 0.62, browUp: 0.1, browIn: 0.5, sad: 0.25, wide: 0, press: 0.6, squint: 0.1 }, 's'],                         // ...the homework. A guilty glance down.
    [33.98, { lookX: 0.22, lookY: 0.64, browIn: 0.55, press: 0.7 }, 'h'],
    [34.07, { lookX: 0.02, lookY: -0.3, browIn: 0.2, sad: 0.1, browUp: 0.4, press: 0.3, wide: 0.25 }, 's'],                                                          // just one minute
    [34.26, { pitch: 0.02, yaw: 0, roll: 0.02, lookX: 0, lookY: -0.04, browIn: 0, sad: 0, browUp: 0.7, wide: 0.6, press: 0, smile: 0.34, jaw: 0.14, oh: 0.1, cheek: 0.25, squint: 0 }, 'io'],
    [34.42, { browUp: 0.74, wide: 0.66, smile: 0.4, jaw: 0.18 }, 'io']]),
    { blinks: [[33.76, 0.08, 1]], breath: { rate: 17, amp: 1.0 }, drift: 0.004, lag: 1.3, seed: 41 });
function tmFront(ctx, t, x, y, s, ex, o = {}) {   // day close-up: gold through the blinds, the screen's violet rising from below
    const zb = Math.min(5, Math.pow(Math.max(s, 1.5) / 1.5, 0.42)), day = o.day ?? 1, scr = o.scr ?? 0, sc = tmScr(t, 1), fl = 0.8 + 0.2 * Math.sin(t * 2.2);
    ctx.fillStyle = '#4a3a34'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(x, y - 150 * Math.min(s, 6)); ctx.scale(zb, zb); ctx.translate(-540, -545); ctx.drawImage(adBedroomBack(), -160, -160);
    ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(255,170,80,${0.95 * day})`; ctx.fillRect(-200, -200, W + 400, H + 400);
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lgr(ctx, 1080, 0, 0, 600, [[0, `rgba(255,186,110,${0.5 * day})`], [1, `rgba(190,110,70,${0.2 * day})`]]); ctx.fillRect(-200, -200, W + 400, H + 400);
    ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const yy = -120 + i * 150 + (t * 5) % 150; ctx.fillStyle = `rgba(255,190,110,${0.11 * day})`; ctx.beginPath(); ctx.moveTo(1300, yy); ctx.lineTo(-200, yy + 420); ctx.lineTo(-200, yy + 486); ctx.lineTo(1300, yy + 66); ctx.fill(); }
    ctx.restore();
    const B = adBody(x, y, s, ex);
    csAlphaGroup(ctx, 'tmFC', 1, c => {
        c.save(); B.apply(c); window.AD_REFL = dkRefl(t, 0.25 + 0.75 * scr);
        csFig(c, x, y, s, CS_PERS.theo, ex, CS_LT.amber, t, { outfit: 'hoodie', t }); window.AD_REFL = null; c.restore();
        c.save(); c.globalCompositeOperation = 'source-atop';
        // the blinds: soft bands of sun and shade sliding slowly over him
        for (let i = -2; i < 8; i++) { const yy = y - 760 * s + i * 200 * s + ((t * 9) % 200) * s, h = 120 * s, g = c.createLinearGradient(0, yy, 0, yy + h); g.addColorStop(0, 'rgba(255,200,130,0)'); g.addColorStop(0.5, `rgba(255,200,130,${0.2 * day})`); g.addColorStop(1, 'rgba(255,200,130,0)');
            c.save(); c.transform(1, -0.14, 0, 1, 0, 76 * s); c.fillStyle = g; c.fillRect(-200, yy, W + 400, h); c.restore(); }
        c.fillStyle = lgr(c, x + 320 * s, 0, x - 200 * s, 0, [[0, `rgba(255,190,110,${0.2 * day})`], [1, 'rgba(255,190,110,0)']]); c.fillRect(0, 0, W, H);
        c.fillStyle = lgr(c, 0, y + 560 * s, 0, y - 300 * s, [[0, col(sc, 0.62 * scr * fl)], [0.5, col(sc, 0.26 * scr * fl)], [1, col(sc, 0)]]); c.fillRect(0, 0, W, H);
        c.fillStyle = lgr(c, x - 330 * s, 0, x - 100 * s, 0, [[0, `rgba(40,20,48,${0.1 + 0.12 * scr})`], [1, 'rgba(40,20,48,0)']]); c.fillRect(0, 0, W, H);
        c.restore();
    }, 'blur(0px)');
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rgr(ctx, x - 100 * s, y + 430 * s, 20, 660 * s, [[0, `rgba(150,120,255,${0.42 * scr * fl})`], [0.6, 'rgba(80,200,255,0.06)'], [1, 'rgba(80,200,255,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}
shot(TM.c2, TM.d, (ctx, u, t) => {
    const ex = tmActC(t), give = easeInOut(span(t, 34.05, 34.4), 2), s = 2.42 + 0.06 * u + 0.3 * give, y = 900 + 30 * give;
    ex.pupil = 0.2 + 0.4 * give; ex.lean = 0.012 * Math.sin(t * 2) * (1 - give); ex.bodyDy = -6 * give + 5 * pulse([33.8], t, 0.2); ex.wind = 0.1;
    tmFront(ctx, t, 540, y, s, ex, { day: 1 - 0.3 * give, scr: 0.4 + 0.6 * give });
    csDust(ctx, t, { x: 0, y: 200, w: W, h: 1500, n: 34, seed: 12, a: 0.45, size: 2.8 });
}, { post: { bloom: 0.36, grade: t => `rgba(${lerp(255, 180, span(t, 34.05, 34.4)) | 0},${lerp(190, 150, span(t, 34.05, 34.4)) | 0},${lerp(130, 255, span(t, 34.05, 34.4)) | 0},0.09)`, vig: 0.68, grain: 0.05 } });

// ================================================================ D · 34.412 - 35.294 · homework shoved aside; a sun; the first orbit
const TM_D = { sheet: { x: 640, y: 1010, r: 0.07 }, nb0: { x: 470, y: 1010, r: -0.05 }, nb1: { x: 108, y: 1058, r: -0.19 } };
function tmShPt(p) { const S = TM_D.sheet, c = Math.cos(S.r), s = Math.sin(S.r); return [S.x + p[0] * c - p[1] * s, S.y + p[0] * s + p[1] * c]; }
const tmDp = t => { const sun = span(t, 34.56, 34.8) * 0.03, orb = easeInOut(span(t, 34.853, 35.27), 1.7) * 0.07; return sun + orb; };
shot(TM.d, TM.e, (ctx, u, t) => {
    const sh = backOut(span(t, TM.d - 0.06, TM.d + 0.2), 1.5), nb = { x: lerp(TM_D.nb0.x, TM_D.nb1.x, sh), y: lerp(TM_D.nb0.y, TM_D.nb1.y, sh), r: lerp(TM_D.nb0.r, TM_D.nb1.r, sh) };
    const sin = easeOut(span(t, TM.d + 0.02, TM.d + 0.26), 2.6), sheet = { x: TM_D.sheet.x + (1 - sin) * 700, y: TM_D.sheet.y + (1 - sin) * 190, r: TM_D.sheet.r + (1 - sin) * 0.3 }, p = tmDp(t);
    // the pencil: rides in on the sheet, taps down on the pen click (34.531), draws the sun, then one fast orbit through the fill
    const so = span(t, 34.56, 34.8), oo = easeInOut(span(t, 34.853, 35.27), 1.7), a = -1.2 + TAU * 1.06 * so;
    let lp = so < 1 ? [Math.cos(a) * 25, 10 + Math.sin(a) * 25] : tmOrbPt(2, -2.2 + TAU * oo), lift = 0;
    if (t < 34.56) { lp = [Math.cos(-1.2) * 25 + 60 * (1 - smoother(span(t, 34.3, 34.531))), 10 + Math.sin(-1.2) * 25 + 40 * (1 - smoother(span(t, 34.3, 34.531)))]; lift = 1 - easeIn(span(t, 34.44, 34.531), 2); }
    else if (so >= 1 && oo <= 0) { const m = span(t, 34.8, 34.853), q = tmOrbPt(2, -2.2); lp = [lerp(Math.cos(a) * 25, q[0], smoother(m)), lerp(10 + Math.sin(a) * 25, q[1], smoother(m))]; lift = Math.sin(m * Math.PI) * 0.8; }
    const c = Math.cos(sheet.r), s = Math.sin(sheet.r), tip = [sheet.x + lp[0] * c - lp[1] * s, sheet.y + lp[0] * s + lp[1] * c];
    const push = easeIn(span(t, 34.72, TM.e), 2.2), cam = { x: 100 * push, y: 94 * push - 16 * (1 - sin), z: 1 + 0.9 * push, r: 0.02 * (1 - sin) };
    const hl = easeOut(span(t, TM.d + 0.3, TM.d + 0.52), 2);
    tmTop(ctx, t, { cam, mins: tmMins(t), vid: 1, nb, wt: 99, sheet, p, glow: easeIn(span(t, 35.0, TM.e), 2) * 0.9, pen: { x: tip[0], y: tip[1], lift, ang: 0.62 + 0.12 * Math.sin(-2.2 + TAU * oo) * (oo > 0 ? 1 : 0), squeeze: pulse([34.531], t, 0.08) },
        left: { x: lerp(lerp(330, 150, sh), 356, hl), y: lerp(lerp(1190, 1240, sh), 1262, hl), rot: lerp(0.1, 0.42, hl), press: [0.5, 0.5, 0.4, 0.3], spread: 0.6 } });
    const fl = easeIn(span(t, 35.14, TM.e), 2.4); if (fl > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, 540, 895, 60, 1300, [[0, `rgba(230,220,255,${0.7 * fl})`], [1, `rgba(150,120,255,${0.3 * fl})`]]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { bloom: t => 0.32 + 0.4 * easeIn(span(t, 35.0, TM.e), 2), grade: 'rgba(215,180,200,0.09)', vig: 0.62, grain: 0.05 } });

// ================================================================ EF · 35.294 - 39.265 · the page becomes the sky; the evening goes; 11:47 PM
shot(TM.e, TM.g, (ctx, u, t) => {
    const im = 1 - smoother(span(t, TM.f - 0.2, TM.f + 0.26)), mins = tmMins(t), back = smoother(span(t, TM.f, TM.f + 0.5));
    const cam = camAt(t, [[TM.e, { x: 0, y: -300, z: 1.8, r: 0.1 }], [TM.e + 0.8, { x: 0, y: -60, z: 1.0, r: -0.02 }, easeOut], [TM.f, { x: -14, y: -150, z: 1.24, r: 0.045 }], [TM.land, { x: 64, y: 10, z: 1.14, r: 0 }], [TM.g, { x: 96, y: 26, z: 1.2, r: 0 }]]);
    const lamp = t < 38.281 ? 0 : t < 38.33 ? 0.85 : t < 38.365 ? 0.25 : 1, fairy = span(t, 38.383, 38.6);
    // he looks up into it, then back down to draw; when the room returns he is hunched, the hand racing; on 11:47 the head comes up
    const lookUp = smoother(span(t, TM.e + 0.2, TM.e + 0.62)) * (1 - smoother(span(t, 36.7, 37.1))), notice = easeInOut(span(t, TM.land + 0.06, TM.land + 0.34), 2), rush = back * (1 - smoother(span(t, TM.land - 0.3, TM.land)));
    const p = t < TM.f ? lerp(0.1, 0.5, span(t, TM.e, TM.f)) : lerp(0.5, 1, easeOut(span(t, TM.f, TM.land - 0.05), 1.6));
    const beatPh = (t - TM.e) / BM.beat * TAU, loop = 1 - rush, jx = Math.sin(t * 61) * 22 + Math.sin(t * 37) * 14, jy = Math.cos(t * 53) * 14 + Math.sin(t * 29) * 8;
    const pen = { x: TM_SH.x - 30 + (Math.cos(beatPh) * 44) * loop * (1 - notice) + jx * rush, y: TM_SH.y - 6 + (Math.sin(beatPh) * 22) * loop * (1 - notice) + jy * rush, lift: 0.5 * notice + 0.2 * pulse(BM.beats, t, 0.06) * loop, ang: 0.84 + 0.05 * Math.sin(beatPh) * loop };
    tmWide(ctx, t, { cam, mins, im, mode: 'video', sit: 1, wt: 99, sheet: 1, p, glow: (t < TM.f ? 0.5 * im : 0) + 0.9 * pulse([TM.f + 0.42], t, 0.3) * (t > TM.f + 0.42 ? 1 : 0), lamp, fairy, clockGlow: 0.9 * pulse([TM.land], t, 0.4),
        head: { dy: -34 * lookUp + 14 * back - 18 * notice, dx: 26 * notice + jx * 0.08 * rush, rot: -0.02 * lookUp + 0.05 * notice + 0.01 * Math.sin(beatPh) * loop, s: 1 + 0.02 * lookUp, lag: Math.sin(t * 1.7) * 0.2 + rush * Math.sin(t * 40) * 0.3 },
        left: { x: 672 + 4 * Math.sin(t * 1.2), y: 1330, rot: 0.62, press: [0.4, 0.4, 0.3, 0.2] }, pen });
    // motes rising from the page into the system; a near planet sweeping past the lens
    if (im > 0.02) { const G = tmSys(t); ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 26; i++) { const ph = ((t * (0.5 + hash(i) * 0.5) + hash(i * 7.3)) % 1), x0 = TM_SH.x - 60, y0 = TM_SH.y, x = lerp(x0, G.cx + (hash(i * 3.3) - 0.5) * 700, ph) + Math.sin(ph * 6 + i) * 30, y = lerp(y0, G.cy + (hash(i * 5.1) - 0.5) * 300, Math.pow(ph, 0.7)), a = Math.sin(ph * Math.PI) * im; ctx.fillStyle = col(i % 2 ? '#7fe8ff' : '#ffd9a0', 0.7 * a); ellipse(ctx, x, y, 3 + 3 * hash(i * 9), 3 + 3 * hash(i * 9)); ctx.fill(); }
        ctx.restore();
        for (const [c0, x0, y0, dx, dy] of [[35.956, 980, 120, -620, 330], [36.618, 120, 300, 700, 260], [37.279, 900, 60, -560, 420]]) { const k = span(t, c0, c0 + 0.42); if (k <= 0 || k >= 1) continue; const x = x0 + dx * easeOut(k, 2), y = y0 + dy * easeOut(k, 2), a = Math.sin(k * Math.PI);
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = lgr(ctx, x, y, x - dx * 0.3, y - dy * 0.3, [[0, `rgba(255,255,255,${0.9 * a})`], [1, 'rgba(160,220,255,0)']]); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - dx * 0.3, y - dy * 0.3); ctx.stroke(); ctx.fillStyle = `rgba(255,255,255,${a})`; ellipse(ctx, x, y, 7, 7); ctx.fill(); ctx.restore(); }
        const sw = span(t, 36.05, 37.5); if (sw > 0 && sw < 1) csSoft(ctx, 'tmNear', 10, c => { adPlanet(c, lerp(-340, 1500, sw), lerp(240, 60, sw) + Math.sin(sw * Math.PI) * 120, 250, t, { glow: 0.5, moon: 0, spin: 0.4, tilt: -0.3 }); }); }
    const fl = Math.exp(-u / 0.14); if (fl > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, 540, 895, 60, 1300, [[0, `rgba(230,220,255,${0.75 * fl})`], [1, `rgba(150,120,255,${0.32 * fl})`]]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { bloom: t => 0.42 + 0.14 * pulse(TM_NOTES, t, 0.12) * (t < TM.f ? 1 : 0) + 0.2 * pulse([TM.land], t, 0.3) - 0.1 * span(t, TM.f, TM.land), grade: t => (t < TM.f ? 'rgba(170,150,255,0.07)' : 'rgba(120,130,220,0.10)'), vig: 0.66, grain: 0.05 } });

// ================================================================ G1 · 39.265 - 40.147 · from above: the drawing, the homework, 11:47 PM
shot(TM.g, TM.h, (ctx, u, t) => {
    const k = easeInOut(span(t, TM.g + 0.04, TM.h - 0.1), 2), cam = { x: lerp(120, -150, k), y: lerp(40, -60, k), z: lerp(1.1, 0.96, k), r: 0.012 - 0.02 * k };
    const slack = smoother(span(t, TM.g + 0.1, TM.g + 0.5)), tip = tmShPt([150 + 14 * slack, 92 + 10 * slack]);
    tmTop(ctx, t, { cam, mins: 1427, vid: 1, nb: TM_D.nb1, wt: 99, sheet: TM_D.sheet, p: 1, glow: 0.16 + 0.05 * Math.sin(t * 3), pencils: 1, lamp: 1, lampAt: [720, 960], clockGlow: 0.7,
        pen: { x: tip[0], y: tip[1], lift: 0.35 * slack, ang: 0.62 + 0.1 * slack, col: '#4a5ae0' }, left: null });
    csDust(ctx, t, { x: 300, y: 300, w: 700, h: 1000, n: 22, seed: 6, a: 0.3, size: 2.4 });
}, { post: { bloom: 0.4, grade: 'rgba(130,130,230,0.10)', vig: 0.7, grain: 0.05 } });

// ================================================================ G2 · 40.147 - 41.029 · his face: the smile goes
const tmActG = csActor(csKeys([
    [40.1, { yaw: 0.04, pitch: 0.16, roll: 0.03, lookX: 0.12, lookY: 0.56, smile: 0.5, cheek: 0.4, browUp: 0.3, wide: 0.1, jaw: 0.04, press: 0, sad: 0, browIn: 0, headDx: 0, shoulders: 0 }],   // proud of it
    [40.26, { lookX: 0.12, lookY: 0.56, smile: 0.52 }, 'h'],
    [40.34, { lookX: -0.56, lookY: 0.34, yaw: 0, smile: 0.42, browUp: 0.36 }, 's'],                                                                                 // the clock (eyes first)
    [40.5, { yaw: -0.1, pitch: 0.1, lookX: -0.6, lookY: 0.3, smile: 0.1, cheek: 0.1, browUp: 0.62, wide: 0.5, jaw: 0.12 }, 'io'],                                   // ...11:47?
    [40.66, { smile: 0, cheek: 0, browUp: 0.5, browIn: 0.5, sad: 0.45, wide: 0.42, jaw: 0.16, oh: 0.12 }, 'io'],
    [40.76, { yaw: 0.02, lookX: 0.5, lookY: 0.6, wide: 0.2, jaw: 0.06, oh: 0, press: 0.3 }, 's'],                                                                   // the homework, untouched
    [41.03, { yaw: 0.07, pitch: 0.2, roll: -0.03, lookX: 0.46, lookY: 0.66, browIn: 0.7, sad: 0.7, browUp: 0.34, press: 0.55, wide: 0.06, shoulders: -0.2, chin: 0.3 }, 'io']]),
    { blinks: [[40.3, 0.08, 1], [40.72, 0.09, 1]], breath: { rate: 15, amp: 1.0 }, drift: 0.004, lag: 1.3, seed: 47 });
shot(TM.h, TM.z, (ctx, u, t) => {
    const ex = tmActG(t), sink = smoother(span(t, 40.6, 41.03)), s = 1.84 + 0.1 * u;
    ex.pupil = 0.3; ex.wind = 0.1; ex.bodyDy = 10 * sink; ex.lean = -0.012 * sink; ex.squash = 0.012 * sink;
    adFrontClose(ctx, t, 540, 830, s, ex, { refl: 0.3 });
    csDust(ctx, t, { x: 0, y: 300, w: W, h: 1300, n: 26, seed: 12, a: 0.32, size: 2.6 });
}, { post: { bloom: 0.34, grade: 'rgba(150,140,255,0.09)', vig: 0.72, grain: 0.05 } });
