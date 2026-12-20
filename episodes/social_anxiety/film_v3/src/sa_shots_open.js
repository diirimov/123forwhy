// ============================================================================
// WHAT SOCIAL ANXIETY FEELS LIKE · the opening 15 s (shots 1-12). Times are the locked track's (138 BPM, bar 1.739).
//   1  0.000-0.870  ECU his hand on the classroom door lever (hesitation, the grip tightens, presses on 0.653)
//   2  0.870-3.043  POV: the door swings in, one step inside; on the bar-2 downbeat (1.739) the class turns to the lens
//                   in a wave on the loop's notes (1.739 / 2.070 / 2.392 / 2.608)
//   3  3.043-3.478  STOP: ECU his eyes, the turned faces reflected in them, a double blink on the stuttered notes
//   4  3.478-5.217  title accent: the room stretches (dolly zoom), every face on him; SOCIAL ANXIETY 3.478-6.05
//   5  5.217-6.957  morning, his bedroom: the wardrobe mirror (warm sun); he pulls a shirt on
//   6  6.957-8.696  outfit match cuts on the 3-against-4 ticks; "What if I look weird?"
//   7  8.696-9.565  fixing his hair in the mirror
//   8  9.565-9.996  DROPOUT: the practised smile, total stillness
//   9  9.996-12.174 the reflection's easy face vs his real one; he mouths "hi", grabs the straps; "What if they laugh?"
//  10 12.174-13.478 the corridor, tracking his walk
//  11 13.478-13.913 the gated stutter: two girls burst out laughing
//  12 13.913-15.0   his face 3/4, eyes to them and down, the strap squeezed
// ============================================================================
'use strict';
// ---------------------------------------------------------------- the classroom door seen from the corridor
const SA_DOOR = { xa: 3.05, xb: 4.0, h: 2.1, w: 0.95 };
// the leaf hinged at xb, swinging into the room by th (0 closed); a vision panel; the lever at the free edge
function saDoorLeaf(ctx, C, th, Lt) {
    const D = SA_DOOR, hx = D.xb, L = D.w - 0.02, c = Math.cos(th), s = Math.sin(th), T = 0.045;
    const P = (u, y, d = 0) => [hx - L * u * c + d * s, y, L * u * s + d * c];   // u 0 hinge .. 1 free edge; d into the leaf's thickness
    const outFace = C.pos[2] < P(0.5, 1, 0)[2] - (hx - C.pos[0]) * 0 ? true : true;
    // the edge (thickness) at the free side
    saFill(ctx, C, [P(1, 0.01, 0), P(1, 0.01, T), P(1, D.h - 0.01, T), P(1, D.h - 0.01, 0)], '#8a6a4a');
    // the face toward the corridor (painted, light oak)
    if (saPath(ctx, C, [P(0, 0.01), P(1, 0.01), P(1, D.h - 0.01), P(0, D.h - 0.01)])) {
        const a = saP(C, ...P(0, 1)), b = saP(C, ...P(1, 1));
        ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, '#b88a5a'], [0.5, '#c8996a'], [1, '#a87a4c']]); ctx.fill();
        ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(90,60,30,0.16)'; ctx.lineWidth = 1.4;
        for (let k = 0; k < 22; k++) { const u = 0.03 + k * 0.045, p0 = saP(C, ...P(u, 0.02)), p1 = saP(C, ...P(u + 0.01 * Math.sin(k * 3.1), D.h - 0.02)); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); }
        ctx.restore();
        // the kick plate and the vision panel (wired glass, the room glowing through)
        saFill(ctx, C, [P(0.04, 0.03, -0.002), P(0.96, 0.03, -0.002), P(0.96, 0.25, -0.002), P(0.04, 0.25, -0.002)], '#9aa0a8');
        if (saPath(ctx, C, [P(0.62, 1.15, -0.002), P(0.86, 1.15, -0.002), P(0.86, 1.9, -0.002), P(0.62, 1.9, -0.002)])) {
            const g0 = saP(C, ...P(0.62, 1.9)), g1 = saP(C, ...P(0.62, 1.15)); ctx.fillStyle = lg(ctx, 0, g0[1], 0, g1[1], [[0, '#e8eef0'], [0.5, '#c8d4d0'], [1, '#a8a898']]); ctx.fill();
            ctx.strokeStyle = '#5a4a3a'; ctx.lineWidth = 3; ctx.stroke(); ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(80,80,80,0.25)'; ctx.lineWidth = 1;
            for (let k = 0; k < 14; k++) { const y = 1.15 + k * 0.055, p0 = saP(C, ...P(0.62, y, -0.003)), p1 = saP(C, ...P(0.86, y, -0.003)); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); }
            ctx.restore(); }
    }
    return P;
}
function saDoorLever(ctx, C, P, press) {
    // a brushed-steel rose and lever on the corridor face, 1.0 m up, near the free edge; press (0..1) tips it down
    const rose = saP(C, ...P(0.9, 1.0, -0.012)), rr = C.f * 0.032 / Math.max(0.05, rose[2]);
    ctx.fillStyle = rg(ctx, rose[0] - rr * 0.3, rose[1] - rr * 0.3, 1, rr * 1.2, [[0, '#f0f2f4'], [0.6, '#a8aeb6'], [1, '#6a7078']]); ellipse(ctx, rose[0], rose[1], rr, rr); ctx.fill();
    const a = -0.35 * press, tip = saP(C, ...P(0.9 - 0.13 * Math.cos(a), 1.0 + 0.13 * Math.sin(a), -0.05)), lw = C.f * 0.022 / Math.max(0.05, rose[2]);
    ctx.lineCap = 'round'; ctx.strokeStyle = '#5a6068'; ctx.lineWidth = lw * 1.15; ctx.beginPath(); ctx.moveTo(rose[0], rose[1]); ctx.lineTo(tip[0], tip[1] + lw * 0.1); ctx.stroke();
    ctx.strokeStyle = lg(ctx, 0, tip[1] - lw, 0, tip[1] + lw, [[0, '#f4f6f8'], [0.5, '#b8bec6'], [1, '#6a7078']]); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(rose[0], rose[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
    return { rose, tip, lw };
}
// the front wall's corridor side around the doorway (three pieces, each clipped at the lens), the frame, a notice
function saFrontWallOut(ctx, C) {
    const D = SA_DOOR, Z = -0.002, col = '#d6cdbd';
    for (const q of [[[-3, 0, Z], [D.xa, 0, Z], [D.xa, 3, Z], [-3, 3, Z]], [[D.xb, 0, Z], [6, 0, Z], [6, 3, Z], [D.xb, 3, Z]], [[D.xa, D.h, Z], [D.xb, D.h, Z], [D.xb, 3, Z], [D.xa, 3, Z]]]) saFill(ctx, C, q, col);
    saFill(ctx, C, [[-3, 0, Z - 0.001], [6, 0, Z - 0.001], [6, 0.12, Z - 0.001], [-3, 0.12, Z - 0.001]], '#7a6a5a');   // skirting
    // the architrave
    for (const [x0, x1, y0, y1] of [[D.xa - 0.08, D.xa, 0, D.h + 0.08], [D.xb, D.xb + 0.08, 0, D.h + 0.08], [D.xa - 0.08, D.xb + 0.08, D.h, D.h + 0.08]]) saBox(ctx, C, x0, x1, y0, y1, Z - 0.03, Z, { front: '#efe9dc', side: '#cfc7b6', top: '#e2dccf', bottom: '#bdb5a4' });
    // a room sign and a paper notice taped beside the door
    saFill(ctx, C, [[D.xa - 0.42, 1.45, Z - 0.004], [D.xa - 0.16, 1.45, Z - 0.004], [D.xa - 0.16, 1.62, Z - 0.004], [D.xa - 0.42, 1.62, Z - 0.004]], '#2a4a7a');
    const sg = saP(C, D.xa - 0.29, 1.535, Z - 0.005); if (sg[2] > 0.1) { ctx.fillStyle = '#ffffff'; ctx.font = `800 ${Math.round(C.f * 0.075 / sg[2])}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('204', sg[0], sg[1]); }
    saFill(ctx, C, [[D.xa - 0.5, 1.0, Z - 0.004], [D.xa - 0.2, 1.0, Z - 0.004], [D.xa - 0.2, 1.38, Z - 0.004], [D.xa - 0.5, 1.38, Z - 0.004]], '#f6f2e6');
}
// the student's POV forearm and hand reaching for the lever (from the lower right; a blue hoodie sleeve)
function saPovArm(ctx, x, y, s, k, Lt, pose = 'hold', roll = 0.2) {
    if (k <= 0.001) return; const sx = 1240, sy = 2240;
    cvArm2(ctx, sx, sy, x, y, s, 1, SA_NOAH, Lt, { sleeve: 'hoodie', col: SA_NOAH.hoodCol, bend: -1, hand: { pose, roll }, kind: 'teen' });
}
// one classroom frame: shell, sun, the class; turn(S) -> the time a student turns
function saClassroom(ctx, C, t, Lt, turn, o = {}) {
    ctx.fillStyle = '#c8c0b0'; ctx.fillRect(0, 0, W, H);
    saClassShell(ctx, C, t, o); saSunShafts(ctx, C, t, o.sun ?? 1); saClassPeople(ctx, C, t, Lt, turn, o);
    if (o.teacherDesk !== false) saBlurLayer(ctx, 'tdesk', o.deskBlur ?? 2.2, x => saTeacherDesk(x, C, t));
}
// the wave: nearest first, in four groups on the loop's notes after the bar-2 downbeat; a few tens of ms inside a group
const SA_WAVE_T = [1.7391, 2.0699, 2.3923, 2.6087];
function saWaveTurn(C) {
    const list = SA_CLASS.filter(S => !S.empty).map(S => ({ S, d: Math.hypot(S.X - C.pos[0], S.Zd - C.pos[2]) })).sort((a, b) => a.d - b.d), m = new Map();
    list.forEach((e, i) => { const g = Math.min(3, Math.floor(i / list.length * 4)), j = rngFrom(e.S.seed * 7)(); m.set(e.S, SA_WAVE_T[g] - 0.012 + j * 0.05); });
    return S => m.get(S) ?? null;
}
// ---------------------------------------------------------------- shot 1: ECU his hand on the lever
// the corridor face of the door fills the frame: oak veneer, the steel rose and lever, the wired-glass panel above
// glowing with the room behind it. His hand grips (wrist from the right, the hoodie cuff over the back of the hand);
// the fingers tighten on the 0.33 pluck, a held breath, a small tremor; on 0.653 he presses the lever down.
function saDoorECU(ctx, t, press, Lt) {
    // the veneer: warm oak, long soft grain lines (seeded), a satin sheen from the corridor lights
    ctx.fillStyle = lg(ctx, 0, 0, W, H, [[0, '#c99a68'], [0.45, '#b9874f'], [1, '#93683c']]); ctx.fillRect(-60, -60, W + 120, H + 120);
    const r = rngFrom(404); ctx.lineCap = 'round';
    for (let k = 0; k < 70; k++) { const x0 = -40 + r() * (W + 80), wv = 6 + r() * 26, ph = r() * 6, a = 0.05 + r() * 0.1, dark = r() < 0.65;
        ctx.strokeStyle = dark ? `rgba(92,56,24,${a})` : `rgba(255,226,180,${a * 0.7})`; ctx.lineWidth = 1 + r() * 3.5; ctx.beginPath();
        for (let y = -60; y <= H + 60; y += 40) { const x = x0 + Math.sin(y / 260 + ph) * wv + Math.sin(y / 61 + ph * 2) * 2; y === -60 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
    // a few cathedral figures (the arched grain of crown-cut oak)
    for (let k = 0; k < 5; k++) { const cx = 120 + r() * 840, cy = 200 + r() * 1500, w0 = 60 + r() * 80; ctx.strokeStyle = `rgba(100,62,26,${0.06 + r() * 0.06})`; ctx.lineWidth = 2.2;
        for (let j = 0; j < 6; j++) { const w = w0 + j * 22; ctx.beginPath(); ctx.moveTo(cx - w, cy + 700); ctx.bezierCurveTo(cx - w, cy - 60 - j * 30, cx + w, cy - 60 - j * 30, cx + w, cy + 700); ctx.stroke(); } }
    ctx.fillStyle = rg(ctx, 260, 260, 10, 1300, [[0, 'rgba(255,240,214,0.28)'], [0.5, 'rgba(255,240,214,0.06)'], [1, 'rgba(40,20,8,0.22)']]); ctx.fillRect(-60, -60, W + 120, H + 120);
    // the wired-glass panel (top), out of focus: the bright room through it, shapes of heads
    ctx.save(); ctx.beginPath(); ctx.roundRect(110, -120, 420, 560, 6); ctx.fillStyle = '#4a3a2a'; ctx.fill();
    ctx.beginPath(); ctx.rect(132, -100, 376, 518); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, -100, 0, 420, [[0, '#eef2f2'], [0.55, '#dfe2da'], [1, '#b8b4a6']]); ctx.fillRect(132, -100, 376, 520);
    ctx.filter = 'blur(9px)'; const rr = rngFrom(77);
    for (let k = 0; k < 7; k++) { const x = 150 + rr() * 340, y = 250 + rr() * 120, s = 20 + rr() * 16; ctx.fillStyle = ['#2a1e18', '#4a3020', '#1a1414'][k % 3]; ellipse(ctx, x, y, s, s * 1.15); ctx.fill(); ctx.fillStyle = ['#d8a888', '#a87050', '#e8c0a0'][k % 3]; ellipse(ctx, x, y + s * 0.4, s * 0.75, s * 0.8); ctx.fill(); ctx.fillStyle = ['#3a5a8a', '#8a3a3a', '#3a7a5a', '#d8d0c0'][k % 4]; ctx.fillRect(x - s * 1.4, y + s * 1.3, s * 2.8, 120); }
    ctx.filter = 'none'; ctx.strokeStyle = 'rgba(70,70,70,0.35)'; ctx.lineWidth = 2;
    for (let k = -6; k < 20; k++) { ctx.beginPath(); ctx.moveTo(132, -100 + k * 34); ctx.lineTo(508, -100 + k * 34); ctx.stroke(); ctx.beginPath(); ctx.moveTo(132 + k * 34, -100); ctx.lineTo(132 + k * 34, 420); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(132, 60); ctx.lineTo(300, -100); ctx.lineTo(360, -100); ctx.lineTo(132, 140); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#2e2014'; ctx.lineWidth = 6; ctx.strokeRect(126, -106, 388, 530);
    // the rose (escutcheon) and the lever, pivoting on the rose; the keyhole escutcheon below
    const rx = 250, ry = 1020, ang = 0.36 * press;
    ctx.fillStyle = 'rgba(30,16,6,0.35)'; ctx.filter = 'blur(10px)'; ellipse(ctx, rx + 24, ry + 30, 112, 112); ctx.fill(); ctx.filter = 'none';
    ctx.fillStyle = rg(ctx, rx - 34, ry - 40, 6, 120, [[0, '#ffffff'], [0.25, '#d6dade'], [0.7, '#8e949c'], [1, '#5a6068']]); ellipse(ctx, rx, ry, 106, 106); ctx.fill();
    ctx.strokeStyle = 'rgba(40,44,50,0.6)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = rg(ctx, rx - 10, ry + 220, 2, 60, [[0, '#e8ecf0'], [1, '#6a7078']]); ellipse(ctx, rx, ry + 230, 54, 54); ctx.fill(); ctx.fillStyle = '#18181c'; ctx.beginPath(); ctx.ellipse(rx, ry + 222, 9, 9, 0, 0, TAU); ctx.fill(); ctx.fillRect(rx - 5, ry + 222, 10, 26);
    ctx.save(); ctx.translate(rx, ry); ctx.rotate(ang);
    ctx.fillStyle = 'rgba(30,16,6,0.4)'; ctx.filter = 'blur(12px)'; ctx.beginPath(); ctx.roundRect(10, 40, 720, 74, 37); ctx.fill(); ctx.filter = 'none';
    ctx.fillStyle = lg(ctx, 0, -40, 0, 40, [[0, '#f8fafc'], [0.22, '#d2d6dc'], [0.55, '#9aa0a8'], [0.85, '#6a7078'], [1, '#8a9098']]); ctx.beginPath(); ctx.roundRect(-30, -38, 760, 76, 38); ctx.fill();
    ctx.strokeStyle = 'rgba(40,44,50,0.55)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.2; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(40, -26 + k * 6); ctx.lineTo(720, -26 + k * 6); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, -10, -10, 4, 90, [[0, '#ffffff'], [0.4, '#c8ccd2'], [1, '#6a7078']]); ellipse(ctx, 0, 0, 62, 62); ctx.fill();
    ctx.restore();
    return { rx, ry, ang };
}
shot(0, 0.8696, (ctx, lt, t) => {
    const Lt = LT_SA_SCHOOL, press = easeOut(clamp((t - 0.653) / 0.12), 2);
    const z = 1.0 + 0.045 * easeInOut(clamp(t / 0.87), 2), br = Math.sin(t * 2.4) * 2.2;
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2 + 6 * Math.sin(t * 1.9), -H / 2 + br);
    const L = saDoorECU(ctx, t, press, Lt);
    // the grip: the fingers wrap over the top of the lever, the wrist and the cuff come in from the right
    const grip = easeInOut(clamp((t - 0.31) / 0.12), 2), trem = 1.6 * Math.sin(t * 57) * (1 - press) * (0.4 + grip);
    const gx = 330, ca = Math.cos(L.ang), sa = Math.sin(L.ang);
    const hx = L.rx + gx * ca + 205 * sa, hy = L.ry + gx * sa - 205 * ca + trem;
    ctx.save(); ctx.filter = 'blur(26px)'; ctx.fillStyle = 'rgba(40,20,6,0.35)'; ellipse(ctx, hx + 140, hy + 250, 300, 170); ctx.fill(); ctx.restore();
    cvArm2(ctx, hx + 1500, hy + 520, hx + 300 * ca, hy + 300 * sa, 2.3, 1, SA_NOAH, Lt, { sleeve: 'hoodie', col: SA_NOAH.hoodCol, bend: 1, kind: 'teen', handRot: -Math.PI / 2 + L.ang,
        hand: { poseA: 'hold', poseB: 'fist', k: 0.25 + 0.5 * grip, roll: 0.6, pitch: 0.05, size: 1.08 } });
    ctx.restore();
}, { post: { grade: SA_GRADE.school, vig: 0.95, grain: 0.07 } });
// ---------------------------------------------------------------- shot 2: the door opens, the class turns
shot(0.8696, 3.0435, (ctx, lt, t) => {
    const op = easeOut(clamp((t - 0.8696) / 0.55), 2.4), walk = easeInOut(clamp((t - 0.9) / 0.9), 2);
    const recoil = 0.04 * easeOut(clamp((t - 1.76) / 0.16), 2) - 0.015 * easeInOut(clamp((t - 2.1) / 0.8), 2);
    const bob = 0.012 * Math.sin(clamp((t - 0.9) / 0.9) * Math.PI * 2) * (1 - walk * 0.5);
    const C = saCam({ pos: [lerp(3.6, 3.4, walk), 1.6 + bob - 0.01 * Math.sin(t * 1.7), lerp(-0.42, 0.45, walk) - recoil], yaw: lerp(-0.2, -0.66, easeInOut(clamp((t - 0.9) / 0.85), 2)) + 0.006 * Math.sin(t * 1.3), pitch: lerp(-0.26, -0.36, walk), f: 1150 });
    const Lt = LT_SA_SCHOOL, turn = saWaveTurn(C);
    saClassroom(ctx, C, t, Lt, turn, {});
    const th = lerp(0.5, 1.62, op), P = saDoorLeaf(ctx, C, th, Lt); saFrontWallOut(ctx, C);
    saDoorLever(ctx, C, P, 1 - easeOut(clamp((t - 1.05) / 0.2), 2));
}, { post: (lt, t) => ({ grade: saGradeMix(0.35 * easeOut(clamp((t - 1.74) / 0.9), 2)), vig: 0.8 + 0.3 * easeOut(clamp((t - 1.74) / 0.6), 2) }) });
// ---------------------------------------------------------------- shot 3: STOP, ECU his eyes, the class in them
// the reflection: the frozen stare of the class rendered once from the doorway, mapped onto each cornea through a
// convex-mirror squeeze; a double blink on the stuttered echo notes (3.155, 3.317)
const SA_REFL = { img: null };
function saReflImage() {
    if (SA_REFL.img) return SA_REFL.img;
    const big = mkCanvas(W, H), b = big.getContext('2d'), C = saCam({ pos: [3.4, 1.6, 0.42], yaw: -0.66, pitch: -0.36, f: 1150 });
    saClassroom(b, C, 2.95, LT_SA_SCHOOL, saWaveTurn(C), {});
    // a square crop around the faces, squeezed like a convex mirror (a barrel map in two passes of strips)
    const N = 256, src = mkCanvas(N, N), sx = src.getContext('2d'); sx.drawImage(big, 80, 430, 900, 640, 0, 0, N, N);
    const pass = (from, horiz) => { const c = mkCanvas(N, N), x = c.getContext('2d'), S = 64;
        for (let i = 0; i < S; i++) { const u0 = i / S, u1 = (i + 1) / S, m = u => 0.5 + Math.sin((u - 0.5) * Math.PI) / 2, a = m(u0) * N, bb = m(u1) * N;
            if (horiz) x.drawImage(from, u0 * N, 0, N / S + 0.5, N, a, 0, bb - a + 0.5, N); else x.drawImage(from, 0, u0 * N, N, N / S + 0.5, 0, a, N, bb - a + 0.5); }
        return c; };
    SA_REFL.img = pass(pass(src, true), false); return SA_REFL.img;
}
// ---------------------------------------------------------------- an ECU eye, drawn for this size (Noah's right eye)
// local frame: the eye centre at the origin, +x toward the inner corner (the nose); m = -1 puts the nose on screen
// right. A: half the eye's width in px. o: open (0..1.2), blink (0..1), lookX/lookY (-1..1), pupil (0..1 dilation),
// fear (brow lift and pinch), refl (alpha of the class reflection), tremor (px), t
function saEyeECU(ctx, ex, ey, A, m, o) {
    const S = SA_NOAH.skin, t = o.t || 0, lxL = -0.45 * m;   // the key comes from screen left
    ctx.save(); ctx.translate(ex, ey); ctx.scale(m, 1);
    // ---- skin: the socket, the brow bone, the cheek; a lavender hollow under the eye (tired); fine texture
    ctx.fillStyle = lg(ctx, -2.2 * A * lxL, 0, 2.2 * A * lxL, 0, [[0, col(_lt(S.base, 0.08))], [0.55, S.base], [1, col(_dk(S.base, 0.16))]]); ctx.fillRect(-3 * A, -3 * A, 6 * A, 6 * A);
    ctx.fillStyle = rg(ctx, 0.05 * A, -0.15 * A, 0.2 * A, 1.25 * A, [[0, col(_dk(S.base, 0.2), 0.55)], [0.6, col(_dk(S.base, 0.12), 0.25)], [1, col(S.base, 0)]]); ellipse(ctx, 0.05 * A, -0.2 * A, 1.5 * A, 0.95 * A); ctx.fill();
    ctx.save(); ctx.translate(-0.05 * A, 0.62 * A); ctx.scale(1, 0.36); ctx.fillStyle = rg(ctx, 0, 0, 0.1 * A, 1.1 * A, [[0, col(mix(S.dark, '#5a3a5e', 0.35), 0.32)], [0.65, col(mix(S.dark, '#5a3a5e', 0.35), 0.12)], [1, col(S.dark, 0)]]); ellipse(ctx, 0, 0, 1.15 * A, 1.15 * A); ctx.fill(); ctx.restore();
    ctx.fillStyle = rg(ctx, -0.2 * A, 1.5 * A, 0.1 * A, 1.4 * A, [[0, col(S.light, 0.35)], [1, col(S.light, 0)]]); ellipse(ctx, -0.2 * A, 1.5 * A, 1.4 * A, 0.9 * A); ctx.fill();
    ctx.fillStyle = rg(ctx, 1.35 * A, 0.1 * A, 0.1 * A, 0.9 * A, [[0, col(_dk(S.base, 0.25), 0.45)], [1, col(S.base, 0)]]); ellipse(ctx, 1.35 * A, 0.1 * A, 0.7 * A, 1.4 * A); ctx.fill();   // the side of the nose
    { const r = rngFrom(919); for (let k = 0; k < 900; k++) { const x = (r() - 0.5) * 6 * A, y = (r() - 0.5) * 6 * A, d = r() < 0.5; ctx.fillStyle = d ? col(S.dark, 0.05) : col(S.light, 0.06); ctx.fillRect(x, y, 2 + r() * 2.5, 2 + r() * 2.5); } }
    // ---- the brow (raised and pinched with fear): dense tapered hairs along an arch
    const fear = o.fear || 0, by = -1.22 * A - 0.18 * A * fear;
    const browY = u => by + (u - 0.5) * (u - 0.5) * 0.7 * A - 0.06 * A * u - fear * 0.25 * A * Math.max(0, u - 0.55) * 2.2;   // u 0 outer .. 1 inner
    { const r = rngFrom(733); ctx.lineCap = 'round';
      for (let k = 0; k < 420; k++) { const u = r(), x = lerp(-1.35, 1.2, u) * A, y = browY(u) + (r() - 0.5) * 0.24 * A * (1 - 0.5 * Math.abs(u - 0.4)), L = (0.12 + r() * 0.12) * A, a = lerp(-0.25, -1.25, u) + (r() - 0.5) * 0.35;
        ctx.strokeStyle = col(r() < 0.2 ? '#4a3020' : '#24160c', 0.55 + r() * 0.4); ctx.lineWidth = 1.6 + r() * 2.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - Math.cos(a) * L * 0.5, y + Math.sin(a) * L * 0.5 - 2, x - Math.cos(a) * L, y + Math.sin(a) * L); ctx.stroke(); } }
    // ---- the aperture: the upper lid opens high (fear shows white above the iris), the outer corner tilts down
    const op = clamp(o.open ?? 1, 0, 1.3), bl = clamp(o.blink || 0), xi = 1.0 * A, yi = 0.06 * A, xo = -1.0 * A, yo = 0.1 * A;
    const topH = -0.62 * A * op, botH = 0.36 * A * Math.min(1, op);
    const tY = lerp(topH, botH * 0.9, bl);
    const up = () => { ctx.moveTo(xo, yo); ctx.bezierCurveTo(-0.45 * A, tY * 1.18, 0.4 * A, tY * 1.12, xi, yi); };
    const lowPts = () => { ctx.bezierCurveTo(0.45 * A, botH * 1.05, -0.5 * A, botH * 1.12, xo, yo); };
    // the crease and the lid fold (skin a touch darker and pinker), sliding down as the lid closes
    const cy = tY * 1.2 - 0.22 * A;
    ctx.fillStyle = col(mix(_dk(S.base, 0.1), '#c07a6a', 0.15), 0.85); ctx.beginPath(); ctx.moveTo(xo - 0.08 * A, yo - 0.04 * A); ctx.bezierCurveTo(-0.45 * A, cy, 0.4 * A, cy, xi + 0.06 * A, yi - 0.06 * A);
    ctx.bezierCurveTo(0.4 * A, tY * 1.12, -0.45 * A, tY * 1.18, xo - 0.08 * A, yo - 0.04 * A); ctx.fill();
    ctx.strokeStyle = col(S.dark, 0.45); ctx.lineWidth = 0.035 * A; ctx.beginPath(); ctx.moveTo(xo - 0.1 * A, yo - 0.08 * A); ctx.bezierCurveTo(-0.45 * A, cy - 0.02 * A, 0.4 * A, cy, xi + 0.1 * A, yi - 0.12 * A); ctx.stroke();
    if (bl < 0.98) {
        ctx.save(); ctx.beginPath(); up(); lowPts(); ctx.closePath(); ctx.clip();
        // sclera: warm white, shaded toward the corners, a pink inner corner, a few fine veins
        ctx.fillStyle = rg(ctx, 0, 0, 0.1 * A, 1.1 * A, [[0, '#f6f0ea'], [0.6, '#ebe0d8'], [1, '#c8b0a8']]); ctx.fillRect(-1.2 * A, -A, 2.4 * A, 2 * A);
        ctx.fillStyle = rg(ctx, xi, yi, 0.02 * A, 0.4 * A, [[0, 'rgba(214,120,112,0.75)'], [1, 'rgba(214,120,112,0)']]); ctx.fillRect(0.5 * A, -0.5 * A, 0.7 * A, A);
        { const r = rngFrom(55); ctx.lineWidth = 1.3; for (let k = 0; k < 14; k++) { const side = r() < 0.5 ? -1 : 1, y0 = (r() - 0.5) * 0.4 * A; ctx.strokeStyle = `rgba(190,60,60,${0.1 + r() * 0.16})`; ctx.beginPath(); let x = side * 1.0 * A, y = y0; ctx.moveTo(x, y); for (let j = 0; j < 6; j++) { x -= side * (0.05 + r() * 0.05) * A; y += (r() - 0.5) * 0.06 * A; ctx.lineTo(x, y); } ctx.stroke(); } }
        ctx.fillStyle = rg(ctx, xi - 0.05 * A, yi, 0.01 * A, 0.12 * A, [[0, 'rgba(206,110,104,0.95)'], [1, 'rgba(206,110,104,0)']]); ellipse(ctx, xi - 0.06 * A, yi, 0.14 * A, 0.11 * A); ctx.fill();   // the caruncle
        // the iris and pupil (a tiny tremor of the eye)
        const R = 0.44 * A, ix = (o.lookX || 0) * 0.35 * A + (o.tremor || 0) * Math.sin(t * 71), iy = 0.02 * A + (o.lookY || 0) * 0.2 * A + (o.tremor || 0) * 0.6 * Math.sin(t * 53 + 1);
        const ic = SA_NOAH.iris, pu = 0.34 + 0.12 * (o.pupil || 0);
        ctx.fillStyle = rg(ctx, ix, iy, 0, R, [[0, '#120804'], [pu * 0.98, '#120804'], [pu + 0.02, col(_lt(ic, 0.3))], [pu + 0.16, col(_lt(ic, 0.12))], [0.62, ic], [0.86, col(_dk(ic, 0.25))], [0.94, col(_dk(ic, 0.6))], [1, '#1a0c06']]); ellipse(ctx, ix, iy, R, R); ctx.fill();
        ctx.save(); ellipse(ctx, ix, iy, R, R); ctx.clip();
        { const r = rngFrom(311); for (let k = 0; k < 320; k++) { const a = r() * TAU, r0 = R * (pu + 0.02 + r() * 0.12), r1 = R * (0.55 + r() * 0.4), lt = r() < 0.3;
            ctx.strokeStyle = lt ? col(_lt(ic, 0.3 + r() * 0.15), 0.12 + r() * 0.18) : col(_dk(ic, 0.4), 0.2 + r() * 0.3); ctx.lineWidth = 0.8 + r() * 1.6; ctx.beginPath();
            const w = (r() - 0.5) * 0.12; ctx.moveTo(ix + Math.cos(a) * r0, iy + Math.sin(a) * r0); ctx.quadraticCurveTo(ix + Math.cos(a + w) * (r0 + r1) / 2, iy + Math.sin(a + w) * (r0 + r1) / 2, ix + Math.cos(a) * r1, iy + Math.sin(a) * r1); ctx.stroke(); } }
        ctx.strokeStyle = col('#c8904a', 0.35); ctx.lineWidth = 0.02 * A; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * TAU, rr = R * (pu + 0.1 + 0.03 * Math.sin(k * 2.7)); k ? ctx.lineTo(ix + Math.cos(a) * rr, iy + Math.sin(a) * rr) : ctx.moveTo(ix + Math.cos(a) * rr, iy + Math.sin(a) * rr); } ctx.stroke();   // the collarette
        ctx.fillStyle = '#060302'; ellipse(ctx, ix, iy, R * pu, R * pu); ctx.fill();
        ctx.restore();
        // the class, reflected in the cornea (a convex mirror), then the window catchlights
        if (o.refl > 0) { ctx.save(); const RC = R * 0.985; ctx.beginPath(); ctx.arc(ix, iy, RC, 0, TAU); ctx.clip(); ctx.scale(m, 1); const ixs = ix * m;
            ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = o.refl; ctx.drawImage(saReflImage(), ixs - RC * 1.15, iy - RC * 1.1, RC * 2.3, RC * 2.3);
            ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = rg(ctx, ixs, iy, RC * 0.5, RC, [[0, 'rgba(0,0,0,0)'], [0.8, 'rgba(30,14,6,0.15)'], [1, 'rgba(20,8,3,0.5)']]); ctx.fillRect(ixs - RC, iy - RC, RC * 2, RC * 2); ctx.restore(); }
        ctx.fillStyle = 'rgba(255,252,246,0.92)'; ctx.beginPath(); ctx.roundRect(ix - lxL * 0.2 * A * m - 0.09 * A, iy - 0.3 * A, 0.16 * A, 0.12 * A, 0.04 * A); ctx.fill();
        ctx.fillStyle = 'rgba(255,252,246,0.55)'; ctx.beginPath(); ctx.roundRect(ix - lxL * 0.2 * A * m + 0.1 * A, iy - 0.3 * A, 0.07 * A, 0.12 * A, 0.03 * A); ctx.fill();
        // the upper lid's shadow on the eyeball and the wet line of the lower lid
        ctx.fillStyle = lg(ctx, 0, tY * 0.95, 0, tY * 0.95 + 0.42 * A, [[0, 'rgba(40,16,8,0.6)'], [1, 'rgba(40,16,8,0)']]); ctx.fillRect(-1.2 * A, -A, 2.4 * A, 2 * A);
        ctx.restore();
    }
    // lower lid: the waterline and its glint, a few short lower lashes
    ctx.strokeStyle = col('#d89488', 0.9); ctx.lineWidth = 0.05 * A; ctx.beginPath(); ctx.moveTo(xi, yi); lowPts(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 0.012 * A; ctx.beginPath(); ctx.moveTo(0.5 * A, botH * 0.92); ctx.bezierCurveTo(0.1 * A, botH * 1.02, -0.3 * A, botH * 1.04, -0.6 * A, botH * 0.86); ctx.stroke();
    { const r = rngFrom(17); ctx.lineCap = 'round'; for (let k = 0; k < 14; k++) { const u = 0.12 + k / 14 * 0.8 + 0.02 * Math.sin(k * 7.3), x = lerp(xi, xo, u), y = botH * (0.95 + 0.2 * Math.sin(u * Math.PI)) + 0.025 * A, L = (0.05 + 0.06 * Math.sin(u * Math.PI)) * A * (0.7 + r() * 0.5);
        ctx.strokeStyle = col('#2a1810', 0.32); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 0.02 * A, y + L * 0.6, x - 0.05 * A * (1 - u), y + L); ctx.stroke(); } }
    // the upper lash line (thick, tapering to the inner corner) and the lashes curling up and out
    ctx.strokeStyle = '#1a0e08'; ctx.lineCap = 'round';
    for (let k = 0; k <= 24; k++) { const u = k / 24, u2 = (k + 1) / 24; if (k === 24) break;
        const bz = (uu) => { const a = 1 - uu; return [a * a * a * xo + 3 * a * a * uu * (-0.45 * A) + 3 * a * uu * uu * (0.4 * A) + uu * uu * uu * xi, a * a * a * yo + 3 * a * a * uu * (tY * 1.18) + 3 * a * uu * uu * (tY * 1.12) + uu * uu * uu * yi]; };
        const p0 = bz(u), p1 = bz(u2); ctx.lineWidth = (0.075 - 0.05 * u) * A; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); }
    { const r = rngFrom(23); for (let k = 0; k < 60; k++) { const u = 0.02 + r() * 0.9, a = 1 - u, x = a * a * a * xo + 3 * a * a * u * (-0.45 * A) + 3 * a * u * u * (0.4 * A) + u * u * u * xi, y = a * a * a * yo + 3 * a * a * u * (tY * 1.18) + 3 * a * u * u * (tY * 1.12) + u * u * u * yi;
        const L = (0.12 + 0.16 * (1 - u)) * A * (0.7 + r() * 0.5) * (1 - 0.5 * bl), out = -0.25 - 0.9 * (1 - u);
        ctx.strokeStyle = col('#140a06', 0.85); ctx.lineWidth = 1.6 + r() * 1.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + out * L * 0.3, y - L * 0.75, x + out * L, y - L * (0.75 - 0.3 * bl)); ctx.stroke(); } }
    ctx.restore();
}
shot(3.0435, 3.4783, (ctx, lt, t) => {
    const A = 430 + 36 * easeOut(lt / 0.435, 2), bl = Math.max(saBlink(t * 1.6, [3.155 * 1.6]), saBlink(t * 1.6, [3.317 * 1.6]));
    ctx.translate(540, 1000); ctx.rotate(-0.035); ctx.translate(-540, -1000); saEyeECU(ctx, 560, 1000, A, -1, { t, open: 1.12, blink: bl, fear: 1, lookX: 0.06, lookY: -0.05, pupil: 0.8, tremor: 2.2 * (1 - easeOut(lt / 0.3, 2)), refl: 0.42 });
    // his fringe: a few dark locks falling over the outer end of the brow (screen left)
    const hc = SA_NOAH.hairCol, r = rngFrom(808); ctx.translate(0, 120);
    for (let k = 0; k < 7; k++) { const x0 = -80 + k * 70 + r() * 30, x1 = x0 + 60 + r() * 70, y1 = 250 + r() * 160 - k * 14, w = 60 + r() * 40;
        ctx.fillStyle = lg(ctx, x0, 0, x0 + w, 0, [[0, col(_dk(hc, 0.3))], [0.5, col(_lt(hc, 0.12))], [1, col(_dk(hc, 0.2))]]);
        ctx.beginPath(); ctx.moveTo(x0, -40); ctx.bezierCurveTo(x0 + 10, y1 * 0.5, x1 - 30, y1 - 40, x1, y1); ctx.bezierCurveTo(x1 - 6, y1 - 60, x0 + w + 20, y1 * 0.45, x0 + w, -40); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(_lt(hc, 0.35), 0.35); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + w * 0.45, -40); ctx.bezierCurveTo(x0 + w * 0.5, y1 * 0.5, x1 - 20, y1 - 50, x1 - 8, y1 - 14); ctx.stroke(); }
}, { post: { grade: SA_GRADE.anx, vig: 1.15, grain: 0.075 } });
// ---------------------------------------------------------------- shot 4: the room stretches (a dolly zoom)
// on the title accent the camera creeps forward down the right-hand aisle while the lens widens so the middle of the
// class keeps its size: the room deepens behind them, the near desks loom; every face stays on him; a slow dutch tilt
function saDollyCam(t) {
    const u = easeInOut(clamp((t - 3.4783) / 1.74), 2), tgt = [0.1, 1.15, 4.0];
    const pos = [lerp(3.4, 3.15, u), lerp(1.6, 1.52, u), lerp(0.4, 1.7, u)];
    const yaw = saHead(tgt[0] - pos[0], tgt[2] - pos[2]) + 0.06, d = Math.hypot(tgt[0] - pos[0], tgt[2] - pos[2]), d0 = Math.hypot(tgt[0] - 3.4, tgt[2] - 0.4);
    const pitch = Math.atan2(tgt[1] - pos[1], d) - 0.2;
    return saCam({ pos, yaw, pitch, f: 1450 * d / d0, roll: 0 });
}
shot(3.4783, 5.2174, (ctx, lt, t) => {
    const C = saDollyCam(t), Lt = LT_SA_SCHOOL, u = easeInOut(clamp(lt / 1.74), 2);
    ctx.save(); ctx.translate(540, 900); ctx.rotate(-0.045 * u); ctx.translate(-540, -900);
    saClassroom(ctx, C, t, Lt, S => 1.0, { browUp: 0.1 * u, pitchStare: 0 });
    ctx.restore();
}, { post: (lt, t) => ({ grade: saGradeMix(0.35 + 0.45 * easeInOut(clamp(lt / 1.74), 2)), vig: 1.1 + 0.25 * easeInOut(clamp(lt / 1.74), 2) }) });
