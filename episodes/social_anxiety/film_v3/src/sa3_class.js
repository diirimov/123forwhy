// ============================================================================
// WHAT SOCIAL ANXIETY FEELS LIKE · V3 fork C · THE CLASSROOM (22.609-34.783) and THE REVEAL (55.652-57.391).
// What he imagines vs what actually happens, in one maths lesson. Ms Hale (the teacher he passed in the corridor) asks
// him the answer; he has it in his notebook (x = 5, circled) and cannot say it. SUBJECTIVE shots (cold grade, tunnel,
// faces turned to the lens) carry what he feels; OBJECTIVE shots (natural colour, deep focus) what the room is doing.
//   C1 22.609-23.043  HIT: Ms Hale turns from the board (3x + 6 = 21), smiles, an open hand toward him: "Noah?"
//   C2 23.043-23.913  FREEZE (the band silent, his heart): his POV, every classmate turned round in their seat, staring
//   C3 23.913-24.348  the groove restarts: his face, close; the eyes dart, a swallow, the shoulders creep up
//   C4 24.348-26.087  his notebook from above: the working, x = 5 circled; the pen hovers and trembles over it
//   C5 26.087-27.826  from the window side: he draws a breath, the lips part on the lead note... nothing; they press
//   C6 27.826-29.565  MUFFLE (the band under water): a slow push into his eyes past the backs of turned heads
//   C7 29.565-31.304  still under: his POV, the staring faces stretched and swimming, the board unreadable
//   C8 31.304-33.043  the filter opens: OBJECTIVE, high and wide from the front: half the class doodling, gazing out,
//                     whispering about something else; Ms Hale kindly moves on to Maya, whose hand is up
//   C9 33.043-34.348  from his seat, low: Ms Hale writes x = 5 on the board, a tick; his own x = 5 in the foreground
//   C10 34.348-34.783 the gated stutter: his hand closes the notebook
//   R  55.652-57.391  the reveal (the opening texture again): the opening moment seen objectively from the back of the
//                     room: the door opens, Noah slips in; two or three glance up for a second and go straight back
//                     to their own things; Ms Hale keeps writing
// Globals are prefixed s3c / S3C. Uses sa_class.js (the room, the class, sa2* student drawing), sa2_shared.js.
// ============================================================================
'use strict';
saClearShots(22.6087, 34.7826);
saClearShots(55.6522, 57.3913);
const S3C = { hit: 22.6087, frz: 23.0435, rst: 23.9131, b15: 24.3478, b16: 26.087, muf: 27.8261, b18: 29.5652, open: 31.3043, b20: 33.0435, stut: 34.3478, end: 34.7826, rv0: 55.6522, rv1: 57.3913 };
// his seat (r3 c2, the empty one in the opening): desk centre and chair
const S3C_NX = SA_COLS[2], S3C_NZ = SA_ROWS[3], S3C_NZS = SA_ROWS[3] + 0.42, S3C_NEYE = 1.19;
// Ms Hale: the teacher with the books in the corridor; warm, a little tired, kind
const S3C_TEACH = Object.assign({}, SA_COR_CAST.teach, { name: 'Ms Hale', legs: '#3a3642', shoeCol: '#5a3a24', trousers: '#3a3642' });
// the one who answers: Maya (row 1, col 1), a quick girl with a pony and a teal hoodie
const S3C_MAYA = [1, 1];

// ---------------------------------------------------------------- camera
function s3cLook(pos, T, f, o = {}) { const dx = T[0] - pos[0], dz = T[2] - pos[2]; return saCam(Object.assign({ pos, yaw: Math.atan2(dx, dz), pitch: Math.atan2(T[1] - pos[1], Math.hypot(dx, dz)), f }, o)); }
const s3cE = (t, a, d, p = 2) => easeInOut(clamp((t - a) / d), p);

// ---------------------------------------------------------------- a marker / ballpoint stroke font (handwriting)
// glyphs in a box 1 high (y down), w wide; each a list of strokes (polylines). Arcs are sampled.
function s3cArc(cx, cy, rx, ry, a0, a1, n = 14) { const P = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); P.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return P; }
const S3C_GLYPH = {
    '1': { w: 0.42, s: [[[0.08, 0.24], [0.3, 0.02], [0.3, 1.0]]] },
    '2': { w: 0.58, s: [s3cArc(0.28, 0.28, 0.22, 0.24, Math.PI * 1.05, Math.PI * 2 + 0.45, 16).concat([[0.05, 1.0], [0.56, 0.99]])] },
    '3': { w: 0.56, s: [s3cArc(0.26, 0.25, 0.21, 0.22, Math.PI + 0.55, Math.PI * 2.5, 14).concat(s3cArc(0.27, 0.73, 0.25, 0.26, -Math.PI / 2, Math.PI - 0.5, 16).slice(1))] },
    '5': { w: 0.56, s: [[[0.5, 0.02], [0.13, 0.02], [0.09, 0.47]].concat(s3cArc(0.28, 0.71, 0.26, 0.28, -2.35, 2.55, 18))] },
    '6': { w: 0.56, s: [[[0.47, 0.03], [0.3, 0.12], [0.16, 0.3], [0.08, 0.53], [0.07, 0.74]].concat(s3cArc(0.29, 0.76, 0.22, 0.23, Math.PI, -Math.PI, 22))] },
    'x': { w: 0.52, s: [[[0.04, 0.42], [0.47, 1.0]], [[0.47, 0.42], [0.04, 1.0]]] },
    '+': { w: 0.54, s: [[[0.05, 0.66], [0.49, 0.66]], [[0.27, 0.44], [0.27, 0.89]]] },
    '=': { w: 0.52, s: [[[0.05, 0.56], [0.47, 0.56]], [[0.05, 0.8], [0.47, 0.8]]] },
    '-': { w: 0.42, s: [[[0.05, 0.68], [0.37, 0.68]]] },
    '?': { w: 0.5, s: [s3cArc(0.25, 0.24, 0.2, 0.2, Math.PI * 1.1, Math.PI * 2.4, 12).concat([[0.25, 0.66]]), [[0.25, 0.92], [0.255, 0.95]]] },
    'v': { w: 0.8, s: [[[0.0, 0.5], [0.22, 0.86], [0.78, -0.05]]] },   // a tick
    ' ': { w: 0.3, s: [] },
};
// lay a string out: per glyph a small seeded wobble (baseline, slant, size) so it reads as handwriting
function s3cLayout(str, seed, o = {}) {
    const r = rngFrom(seed), out = []; let x = 0, len = 0;
    for (const ch of str) { const g = S3C_GLYPH[ch] || S3C_GLYPH[' '], sc = 1 + (r() - 0.5) * (o.jit ?? 0.1), dy = (r() - 0.5) * (o.jit ?? 0.1) * 0.6, sl = (o.slant ?? 0.12) + (r() - 0.5) * 0.08;
        const strokes = g.s.map(S => S.map(([gx, gy]) => [x + (gx + (1 - gy) * sl) * sc, (gy + dy) * sc + (1 - sc)]));
        for (const S of strokes) { let L = 0; for (let i = 1; i < S.length; i++) L += Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); out.push({ S, L, a: len }); len += L + 0.25; }
        x += g.w * sc + (o.gap ?? 0.1); }
    return { strokes: out, w: x, len };
}
// draw a laid-out string through map(u, v) -> screen [x, y] (u right, v down, in glyph-height units); k: how much of
// it is written (0..1, by stroke length); w: line width in px
function s3cInk(ctx, L, map, k, w, colr, o = {}) {
    const upto = k * L.len; if (upto <= 0) return;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = colr; ctx.lineWidth = w; if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    for (const st of L.strokes) { if (st.a >= upto) break; const lim = upto - st.a; let acc = 0; ctx.beginPath();
        for (let i = 0; i < st.S.length; i++) { const p = map(st.S[i][0], st.S[i][1]);
            if (i === 0) { ctx.moveTo(p[0], p[1]); continue; }
            const d = Math.hypot(st.S[i][0] - st.S[i - 1][0], st.S[i][1] - st.S[i - 1][1]);
            if (acc + d > lim) { const f = (lim - acc) / d, q = map(lerp(st.S[i - 1][0], st.S[i][0], f), lerp(st.S[i - 1][1], st.S[i][1], f)); ctx.lineTo(q[0], q[1]); break; }
            ctx.lineTo(p[0], p[1]); acc += d; }
        ctx.stroke(); }
    ctx.restore();
}
// the lines on the whiteboard (fixed layouts)
const S3C_EQ = s3cLayout('3x + 6 = 21', 31, { jit: 0.08 }), S3C_ANS = s3cLayout('x = 5', 37, { jit: 0.08 }), S3C_TICK = s3cLayout('v', 5, { jit: 0, slant: 0 });
// his notebook (ballpoint, smaller, a little more slanted)
const S3C_NB = [s3cLayout('3x + 6 = 21', 71, { slant: 0.2, jit: 0.14 }), s3cLayout('3x = 15', 73, { slant: 0.2, jit: 0.14 }), s3cLayout('x = 5', 79, { slant: 0.2, jit: 0.14 })];

// ---------------------------------------------------------------- the front wall from inside: the whiteboard, the door
const S3C_WB = { x0: -2.75, x1: 0.85, y0: 0.88, y1: 2.12, z: 0.012 };
// the board reads left to right from the class, i.e. toward world -x (the room's front wall is seen from +z)
function s3cBoardPt(C, u, v, X0, Y0, h) { return saP(C, X0 - u * h, Y0 - v * h, S3C_WB.z + 0.002); }
const S3C_TX = S3C_WB.x1 - 0.32, S3C_TY = S3C_WB.y1 - 0.34, S3C_TH = 0.17;   // where the sum starts (its top-left as read), glyph height
function s3cFrontWall(ctx, C, t, o = {}) {
    const R = SA_ROOM, Z = 0.004, D = SA_DOOR;
    // the wall (round the doorway), the sage dado and its rail, the skirting
    for (const q of [[[R.x0, 0, Z], [D.xa - 0.08, 0, Z], [D.xa - 0.08, R.h, Z], [R.x0, R.h, Z]], [[D.xb + 0.08, 0, Z], [R.x1, 0, Z], [R.x1, R.h, Z], [D.xb + 0.08, R.h, Z]], [[D.xa - 0.08, D.h + 0.08, Z], [D.xb + 0.08, D.h + 0.08, Z], [D.xb + 0.08, R.h, Z], [D.xa - 0.08, R.h, Z]]]) saFill(ctx, C, q, '#e2d8c6');
    for (const [a, b] of [[R.x0, D.xa - 0.08], [D.xb + 0.08, R.x1]]) { saFill(ctx, C, [[a, 0, Z + 0.001], [b, 0, Z + 0.001], [b, 1.0, Z + 0.001], [a, 1.0, Z + 0.001]], '#a6b9af'); saFill(ctx, C, [[a, 1.0, Z + 0.002], [b, 1.0, Z + 0.002], [b, 1.05, Z + 0.002], [a, 1.05, Z + 0.002]], '#8a6a48'); saFill(ctx, C, [[a, 0, Z + 0.003], [b, 0, Z + 0.003], [b, 0.1, Z + 0.003], [a, 0.1, Z + 0.003]], '#6a5a4a'); }
    // the door: the inside face (closed unless o.door > 0: then it swings in, hinged at xb), the frame
    const th = o.door || 0;
    if (th > 0.01) {   // the corridor beyond the opening: bright, soft
        if (saPath(ctx, C, [[D.xa, 0, Z], [D.xb, 0, Z], [D.xb, D.h, Z], [D.xa, D.h, Z]])) { const a = saP(C, D.xa, D.h, Z), b = saP(C, D.xa, 0, Z); ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#f2efe6'], [0.55, '#e6e0d0'], [1, '#b8b0a0']]); ctx.fill();
            ctx.save(); ctx.clip(); const p = saP(C, (D.xa + D.xb) / 2, 1.3, -1.5); ctx.fillStyle = rg(ctx, p[0], p[1], 2, C.f * 1.2 / Math.max(0.5, p[2]), [[0, 'rgba(255,250,236,0.8)'], [1, 'rgba(255,250,236,0)']]); ctx.fillRect(0, 0, W, H);
            // the lockers across the corridor (teal, soft)
            const lz = -1.9; for (let k = 0; k < 4; k++) { const x0 = D.xa - 0.4 + k * 0.42; saFill(ctx, C, [[x0, 0.1, lz], [x0 + 0.4, 0.1, lz], [x0 + 0.4, 1.9, lz], [x0, 1.9, lz]], ['#4f7e8c', '#4a7688', '#55808e', '#4f7e8c'][k]); }
            ctx.restore(); }
    }
    { const c = Math.cos(th), s = Math.sin(th), L = D.w - 0.02, P = (u, y, d = 0) => [D.xb - L * u * c + d * s, y, Z + L * u * s + d * c + 0.002];
      if (saPath(ctx, C, [P(0, 0.01, 0.045), P(1, 0.01, 0.045), P(1, D.h - 0.01, 0.045), P(0, D.h - 0.01, 0.045)])) { const a = saP(C, ...P(0, 1, 0.045)), b = saP(C, ...P(1, 1, 0.045)); ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, '#a87c50'], [0.5, '#b88c5e'], [1, '#9a7046']]); ctx.fill(); ctx.strokeStyle = 'rgba(60,40,20,0.5)'; ctx.lineWidth = 1.4; ctx.stroke(); }
      if (th > 0.02) saFill(ctx, C, [P(1, 0.01, 0), P(1, 0.01, 0.045), P(1, D.h - 0.01, 0.045), P(1, D.h - 0.01, 0)], '#7a5a3a');
      // the vision panel (the corridor light through wired glass) and the lever on this side
      if (saPath(ctx, C, [P(0.62, 1.15, 0.047), P(0.86, 1.15, 0.047), P(0.86, 1.9, 0.047), P(0.62, 1.9, 0.047)])) { ctx.fillStyle = '#eef0ea'; ctx.fill(); ctx.strokeStyle = '#5a4a3a'; ctx.lineWidth = 2.4; ctx.stroke(); }
      const rose = saP(C, ...P(0.9, 1.0, 0.06)); if (rose[2] > 0.2) { const rr = C.f * 0.028 / rose[2]; ctx.fillStyle = '#b8bec6'; ellipse(ctx, rose[0], rose[1], rr, rr); ctx.fill(); const tip = saP(C, ...P(0.78, 0.99, 0.1)); ctx.strokeStyle = '#8a9098'; ctx.lineWidth = C.f * 0.02 / rose[2]; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(rose[0], rose[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); } }
    for (const [x0, x1, y0, y1] of [[D.xa - 0.08, D.xa, 0, D.h + 0.08], [D.xb, D.xb + 0.08, 0, D.h + 0.08], [D.xa - 0.08, D.xb + 0.08, D.h, D.h + 0.08]]) saBox(ctx, C, x0, x1, y0, y1, Z, Z + 0.025, { back: '#efe9dc', front: '#efe9dc', side: '#cfc7b6', top: '#e2dccf', bottom: '#bdb5a4' });
    // a clock over the door (the lesson's time ticking on), a maths poster, the projector screen rolled up, a flag of notices
    { const p = saP(C, (D.xa + D.xb) / 2, 2.55, Z + 0.02), rr = C.f * 0.16 / Math.max(0.2, p[2]); if (p[2] > 0.2) { ctx.fillStyle = '#f6f4ee'; ellipse(ctx, p[0], p[1], rr, rr); ctx.fill(); ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = rr * 0.12; ctx.stroke();
        const mn = 14 + (t - 22) / 60; ctx.strokeStyle = '#222'; ctx.lineCap = 'round'; for (const [a, Ln, w] of [[TAU * (9 + mn / 60) / 12, 0.5, 0.09], [TAU * mn / 60, 0.78, 0.06], [TAU * ((t * 1) % 60) / 60, 0.82, 0.025]]) { ctx.lineWidth = rr * w; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + Math.sin(a) * rr * Ln, p[1] - Math.cos(a) * rr * Ln); ctx.stroke(); } } }
    saFill(ctx, C, [[1.25, 1.2, Z + 0.003], [2.05, 1.2, Z + 0.003], [2.05, 2.25, Z + 0.003], [1.25, 2.25, Z + 0.003]], '#f4eedc');
    { ctx.save(); if (saPath(ctx, C, [[1.25, 1.2, Z + 0.004], [2.05, 1.2, Z + 0.004], [2.05, 2.25, Z + 0.004], [1.25, 2.25, Z + 0.004]])) { ctx.clip();
        const g = (u, v) => saP(C, 2.05 - u * 0.8, 2.25 - v * 1.05, Z + 0.005);
        ctx.fillStyle = '#2a5a8a'; const a = g(0, 0), b = g(1, 0.2); ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
        // y = x^2: axes and a parabola
        ctx.strokeStyle = '#3a3a40'; ctx.lineWidth = 1.6; const o0 = g(0.5, 0.92), ox = g(0.92, 0.92), oy = g(0.5, 0.3); ctx.beginPath(); ctx.moveTo(g(0.08, 0.92)[0], o0[1]); ctx.lineTo(ox[0], ox[1]); ctx.moveTo(o0[0], o0[1]); ctx.lineTo(oy[0], oy[1]); ctx.stroke();
        ctx.strokeStyle = '#d04a3a'; ctx.lineWidth = 2.6; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const x = (i / 20 - 0.5) * 2, q = g(0.5 + x * 0.36, 0.9 - x * x * 0.52); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke();
        const tp = g(0.5, 0.1), fs = Math.max(6, C.f * 0.07 / Math.max(0.3, tp[2])); ctx.fillStyle = '#ffffff'; ctx.font = `800 ${Math.round(fs)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('y = x²', tp[0], tp[1]);
    } ctx.restore(); }
    saBox(ctx, C, -2.6, 0.7, 2.55, 2.66, Z, Z + 0.09, { front: '#ececea', back: '#ececea', bottom: '#bcbcba', side: '#d4d4d2' });   // the screen's case
    // the whiteboard: aluminium frame, the board (old ghosts of erased sums), the tray with markers and an eraser
    const B = S3C_WB;
    saBox(ctx, C, B.x0 - 0.03, B.x1 + 0.03, B.y0 - 0.03, B.y1 + 0.03, Z, B.z, { back: '#b8bcc2', front: '#b8bcc2', side: '#8a8e96', top: '#d0d4da', bottom: '#8a8e96' });
    if (saPath(ctx, C, [[B.x0, B.y0, B.z], [B.x1, B.y0, B.z], [B.x1, B.y1, B.z], [B.x0, B.y1, B.z]])) {
        const a = saP(C, B.x0, B.y1, B.z), b = saP(C, B.x1, B.y0, B.z); ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, '#f6f8f8'], [0.6, '#eef0f0'], [1, '#e2e6e6']]); ctx.fill();
        ctx.save(); ctx.clip(); const r = rngFrom(77); ctx.globalAlpha = 0.09; ctx.strokeStyle = '#6a7a9a'; ctx.lineCap = 'round';
        for (let k = 0; k < 9; k++) { const x = lerp(B.x0 + 0.2, B.x1 - 0.5, r()), y = lerp(B.y0 + 0.2, B.y1 - 0.15, r()), p0 = saP(C, x, y, B.z), p1 = saP(C, x + 0.3 + r() * 0.5, y + (r() - 0.5) * 0.05, B.z); ctx.lineWidth = C.f * 0.03 / Math.max(0.3, p0[2]); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'screen';   // the window's sheen across the glossy board
        const s0 = saP(C, B.x0 + 0.4, B.y1, B.z), s1 = saP(C, B.x0 + 1.4, B.y0, B.z); ctx.fillStyle = lg(ctx, s0[0], s0[1], s1[0], s1[1], [[0, 'rgba(255,240,215,0)'], [0.45, 'rgba(255,240,215,0.32)'], [0.6, 'rgba(255,240,215,0.06)'], [1, 'rgba(255,240,215,0)']]); ctx.fillRect(0, 0, W, H);
        ctx.restore();
        // the date and the homework, small, top right (typed: a printed magnet strip)
        const dp = saP(C, B.x0 + 0.42, B.y1 - 0.1, B.z + 0.002); if (dp[2] > 0.2) { const fs = C.f * 0.06 / dp[2]; ctx.fillStyle = '#2a3a6a'; ctx.font = `700 ${Math.round(fs)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Tue 14 Oct', dp[0], dp[1]); ctx.fillStyle = '#a83a2a'; ctx.fillText('HW p.52', dp[0], dp[1] + fs * 1.3); }
        // the sum (written before the lesson's question); x = 5 and the tick written on cue
        const h = S3C_TH, X0 = S3C_TX, Y0 = S3C_TY, map = (X1, Y1) => (u, v) => { const p = s3cBoardPt(C, u, v, X1, Y1, h); return [p[0], p[1]]; }, lw = Math.max(1.5, C.f * 0.011 / Math.max(0.3, saP(C, X0, Y0, B.z)[2]));
        s3cInk(ctx, S3C_EQ, map(X0, Y0), 1, lw, '#1f3a8a');
        if (o.ans > 0) s3cInk(ctx, S3C_ANS, map(X0 - 0.04, Y0 - 0.3), o.ans, lw, '#1f3a8a');
        if (o.tick > 0) s3cInk(ctx, S3C_TICK, map(X0 - 0.04 - S3C_ANS.w * h - 0.12, Y0 - 0.3), o.tick, lw * 1.15, '#2a8a4a');
        // the heading over the sum, in the same marker (a quick slanted 'Solve:')
        { const a = saP(C, X0, Y0 + 0.13, B.z + 0.002), b = saP(C, X0 - 0.3, Y0 + 0.13, B.z + 0.002); if (a[2] > 0.2) { ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); ctx.transform(1, 0, -0.18, 1, 0, 0); ctx.fillStyle = '#1f3a8a'; ctx.font = `600 ${Math.round(C.f * 0.1 / a[2])}px Inter`; ctx.textBaseline = 'alphabetic'; ctx.fillText('Solve for x:', 0, 0); ctx.restore(); } }
    }
    saBox(ctx, C, B.x0, B.x1, B.y0 - 0.05, B.y0 - 0.02, B.z, B.z + 0.07, { top: '#c8ccd2', back: '#9a9ea6', front: '#9a9ea6', side: '#8a8e96' });
    for (const [x, c] of [[-2.2, '#1f3a8a'], [-2.05, '#c83a2a'], [-1.9, '#1a1a1a']]) saBox(ctx, C, x, x + 0.12, B.y0 - 0.02, B.y0 + 0.0, B.z + 0.02, B.z + 0.04, { top: c, back: c, front: c, side: col(_dk(c, 0.3)) });
    saBox(ctx, C, -0.4, -0.25, B.y0 - 0.02, B.y0 + 0.025, B.z + 0.015, B.z + 0.055, { top: '#2a2a30', back: '#3a3a40', front: '#3a3a40', side: '#1a1a20' });
}

// ---------------------------------------------------------------- the teacher (a full figure)
// at the board: X, Z her feet; hd her heading (PI = facing the board, 0 = facing the class); body/face from ex
function s3cFigAt(ctx, C, X, Z, hd, P, ex, Lt, t, o = {}) {
    const ft = saP(C, X, 0, Z), ey = saP(C, X, o.eyeY ?? (P.female ? 1.55 : 1.62), Z); if (ft[2] < 0.25) return null;
    const hc = saHead(C.pos[0] - X, C.pos[2] - Z), rel = -saWrap(hd - hc) * 0.85;
    const e = Object.assign({}, ex); e.yaw = clamp(rel * (o.headK ?? 1) + (ex.yaw || 0), -0.5, 0.5);
    const fo = Object.assign({ bodyYaw: clamp(rel * 0.9 + (ex.bodyYaw || 0), -0.6, 0.6), weight: 0.5, legs: { L: { th: 0.02, kn: 0.04, fd: -0.35 }, R: { th: -0.04, kn: 0.1, fd: 0.4 } } }, o.fo || {}, { ex: e });
    const S = cvFig2Solve(P, fo), low = S.low, s = (ft[1] - ey[1]) / low, hp = [ft[0], ft[1] - low * s];
    e.bodyYaw = S.by;
    if (o.armsFn) { const a = o.armsFn(hp, s, e); if (a) fo.arms = a; }
    const out = {}; fo.out = out; cvFig2(ctx, ft[0], ft[1], s, P, fo, Lt, t);
    if (o.after) o.after(hp, s, e, out);
    return { s, e, hp, out, fo };
}
// a whiteboard marker held in a pinch: the barrel along the hand's pointing direction, the cap at the back
function s3cMarker(ctx, x, y, ang, len, w, c = '#1f3a8a') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(20,16,14,0.85)'; ctx.lineWidth = w + 2; ctx.beginPath(); ctx.moveTo(-len * 0.55, 0); ctx.lineTo(len * 0.45, 0); ctx.stroke();
    ctx.strokeStyle = '#f2f2ee'; ctx.lineWidth = w; ctx.stroke(); ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(-len * 0.55, 0); ctx.lineTo(-len * 0.3, 0); ctx.stroke();
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(len * 0.47, 0, w * 0.32, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = w * 0.25; ctx.beginPath(); ctx.moveTo(-len * 0.2, -w * 0.22); ctx.lineTo(len * 0.35, -w * 0.22); ctx.stroke();
    ctx.restore();
}

// ---------------------------------------------------------------- a seated classmate seen from BEHIND
// (the V2 face rig draws faces only: for the shots looking toward the board). Face frame as hvFace: eye line 0, crown
// ~ -242, chin ~ +200, units at scale s; o.turn (-1..1) the head turned toward screen right (+) or left (-): the ear
// slides in, the cheek and jaw show past the hair, at more than half a turn the tip of the nose; o.pitch (+ head down,
// the crown tips toward us), o.roll, o.lx the key's side on screen (+1 from the right), o.k (0..1 how much of the
// cheek's colour: for distance)
function s3cHairBack(ctx, P, g, hw, t, o) {
    const hc = P.hairCol, lx = o.lx ?? 1, dk = col(_dk(hc, 0.32)), lt = col(_lt(hc, 0.2)), st = P.hair, sw = Math.sin(t * 2.3 + (P.seed || 0)) * 6 + (o.sway || 0);
    const skull = (ry = 238, bot = 0) => { ctx.beginPath(); ctx.ellipse(g * 14, -34, hw * 1.05, ry, 0, Math.PI, TAU); ctx.lineTo(g * 14 + hw * 1.02, 60 + bot); ctx.quadraticCurveTo(g * 10, 120 + bot, g * 14 - hw * 1.02, 60 + bot); ctx.closePath(); };
    const fillHair = () => { ctx.fillStyle = rg(ctx, g * 14 + lx * hw * 0.35, -150, 10, 330, [[0, lt], [0.55, hc], [1, dk]]); ctx.fill(); };
    const strands = (n, y0, y1, spread, a = 0.35) => { const r = rngFrom((P.seed || 1) * 13); ctx.lineCap = 'round';
        for (let i = 0; i < n; i++) { const u = (i + 0.5) / n - 0.5, x0 = g * 14 + u * spread * 0.5, x1 = g * 10 + u * spread + (r() - 0.5) * 20 + sw * (0.3 + u * u); ctx.strokeStyle = col(r() < 0.5 ? _dk(hc, 0.4) : _lt(hc, 0.25), a); ctx.lineWidth = 3 + r() * 3;
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(lerp(x0, x1, 0.5) + u * 40, lerp(y0, y1, 0.45), x1, y1 - r() * 30); ctx.stroke(); } };
    if (st === 'long') {
        ctx.beginPath(); ctx.moveTo(g * 14 - hw * 1.05, -40); ctx.ellipse(g * 14, -34, hw * 1.05, 238, 0, Math.PI, TAU);
        ctx.bezierCurveTo(g * 14 + hw * 1.12, 140, g * 10 + hw * 1.2 + sw, 380, g * 8 + hw * 1.08 + sw, 560); ctx.quadraticCurveTo(g * 6 + sw * 0.6, 600, g * 8 - hw * 1.08 + sw, 560);
        ctx.bezierCurveTo(g * 10 - hw * 1.2 + sw, 380, g * 14 - hw * 1.12, 140, g * 14 - hw * 1.05, -40); ctx.closePath(); fillHair(); strands(18, -200, 560, hw * 2.1);
    } else if (st === 'pony') {
        skull(238, 20); fillHair(); ctx.save(); ctx.clip(); strands(14, -250, 40, hw * 2.2, 0.3); ctx.restore();
        ctx.fillStyle = col(_dk(hc, 0.1)); ctx.beginPath(); ctx.moveTo(g * 12 - 34, -40); ctx.bezierCurveTo(g * 12 - 60 + sw, 120, g * 8 - 40 + sw * 1.4, 300, g * 6 + sw * 1.8, 440); ctx.bezierCurveTo(g * 8 + 40 + sw * 1.4, 300, g * 12 + 60 + sw, 120, g * 12 + 34, -40); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.clip(); strands(7, -40, 440, 80, 0.4); ctx.restore();
        ctx.fillStyle = o.band || '#2a2a30'; ctx.beginPath(); ctx.ellipse(g * 12, -40, 40, 22, 0, 0, TAU); ctx.fill();
    } else if (st === 'bob') {
        ctx.beginPath(); ctx.ellipse(g * 14, -34, hw * 1.1, 240, 0, Math.PI, TAU); ctx.bezierCurveTo(g * 14 + hw * 1.18, 60, g * 12 + hw * 1.2, 150, g * 10 + hw * 1.08, 180); ctx.quadraticCurveTo(g * 10, 205, g * 10 - hw * 1.08, 180); ctx.bezierCurveTo(g * 12 - hw * 1.2, 150, g * 14 - hw * 1.18, 60, g * 14 - hw * 1.1, -34); ctx.closePath(); fillHair(); ctx.save(); ctx.clip(); strands(16, -230, 200, hw * 2.3, 0.32); ctx.restore();
    } else if (st === 'bun') {
        skull(236, 10); fillHair(); ctx.save(); ctx.clip(); strands(12, 60, -200, hw * 2.0, 0.3); ctx.restore();
        ctx.beginPath(); ctx.arc(g * 14, -190, 78, 0, TAU); ctx.fillStyle = rg(ctx, g * 14 + lx * 20, -210, 5, 90, [[0, lt], [0.6, hc], [1, dk]]); ctx.fill();
        ctx.strokeStyle = col(_dk(hc, 0.45), 0.5); ctx.lineWidth = 4; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(g * 14, -190, 30 + k * 12, k, k + 2.4); ctx.stroke(); }
    } else if (st === 'curls') {
        const r = rngFrom((P.seed || 3) * 7); for (let i = 0; i < 46; i++) { const a = Math.PI + r() * Math.PI * 1.15 - 0.08, rr = 0.55 + r() * 0.55, cx = g * 14 + Math.cos(a) * hw * 1.05 * rr, cy = -34 + Math.sin(a) * 240 * rr + (r() < 0.35 ? 150 + r() * 80 : 0), R = 40 + r() * 34;
            ctx.fillStyle = rg(ctx, cx + lx * R * 0.3, cy - R * 0.3, 2, R * 1.2, [[0, r() < 0.4 ? lt : hc], [1, dk]]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill(); }
    } else {   // short cuts: messy, sidesweep, quiff, buzz, noah
        skull(st === 'buzz' ? 226 : 238, st === 'buzz' ? -10 : 0); fillHair();
        ctx.save(); ctx.clip(); strands(st === 'buzz' ? 0 : 16, -240, 80, hw * 2.1, 0.32);
        if (st === 'buzz') { ctx.fillStyle = col(P.skin.base, 0.22); ctx.fillRect(-400, -400, 800, 600); }
        ctx.restore();
        if (st === 'messy' || st === 'noah') { const r = rngFrom((P.seed || 5) * 3); for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.2, x0 = g * 14 + Math.cos(a) * hw * 0.8, y0 = -34 + Math.sin(a) * 210;
            ctx.fillStyle = r() < 0.5 ? hc : dk; ctx.beginPath(); ctx.moveTo(x0 - 22, y0 + 14); ctx.quadraticCurveTo(x0 + Math.cos(a) * 30, y0 + Math.sin(a) * 34, x0 + Math.cos(a) * 46 + 10, y0 + Math.sin(a) * 50); ctx.quadraticCurveTo(x0 + 10, y0, x0 + 22, y0 + 14); ctx.closePath(); ctx.fill(); } }
        // the tapered nape and the hairline over the neck
        ctx.fillStyle = hc; ctx.beginPath(); ctx.moveTo(g * 12 - hw * 0.62, 70); ctx.quadraticCurveTo(g * 10 - 40, 150, g * 10, 140 + (st === 'buzz' ? -20 : 0)); ctx.quadraticCurveTo(g * 10 + 40, 150, g * 12 + hw * 0.62, 70); ctx.closePath(); ctx.fill();
    }
    // the rim of the key along the hair on the lit side
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = col(o.rim || '#ffe4b8', 0.28 * (o.rimK ?? 1)); ctx.lineWidth = 14; ctx.filter = 'blur(4px)'; ctx.beginPath(); ctx.ellipse(g * 14, -34, hw * 1.02, 232, 0, lx > 0 ? -1.3 : Math.PI + 0.2, lx > 0 ? -0.2 : Math.PI + 1.3); ctx.stroke(); ctx.restore();
}
function s3cBackBust(ctx, x, y, s, P, o = {}) {
    const g = clamp(o.turn || 0, -1, 1), hw = 146 * (P.w || 0.9), lx = o.lx ?? 1, t = o.t || 0, S = P.skin, female = !!P.female;
    const shX = (female ? 262 : 300) * (o.broad || 1), nb = 250 + (o.slump || 0) * 20, cloth = saSleeveCol(P) || '#5a6a8a', top = P.top, br = (o.breath || 0) * 6;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // ---- the back: trapezius from the neck, the round of the shoulders, the upper arms going forward and down
    const sh = o.shift || 0;
    ctx.save(); ctx.translate(sh, br);
    const body = () => { ctx.beginPath(); ctx.moveTo(-60, nb - 40); ctx.bezierCurveTo(-120, nb - 10, -shX + 60, nb + 10, -shX, nb + 70); ctx.bezierCurveTo(-shX - 34, nb + 160, -shX - 40, nb + 380, -shX - 20, nb + 620 + (o.armsUp ? 0 : 0));
        ctx.lineTo(-shX + 30, 1400); ctx.lineTo(shX - 30, 1400); ctx.lineTo(shX + 20, nb + 620); ctx.bezierCurveTo(shX + 40, nb + 380, shX + 34, nb + 160, shX, nb + 70); ctx.bezierCurveTo(shX - 60, nb + 10, 120, nb - 10, 60, nb - 40); ctx.closePath(); };
    body(); ctx.fillStyle = lg(ctx, -shX * lx, 0, shX * lx, 0, [[0, col(_dk(cloth, 0.3))], [0.55, cloth], [1, col(_lt(cloth, 0.12))]]); ctx.fill();
    ctx.save(); body(); ctx.clip();
    // the shoulder blades and the spine's soft valley; the arms' inner edges (the arms hang just inside the silhouette)
    ctx.filter = 'blur(6px)'; ctx.strokeStyle = col(_dk(cloth, 0.55), 0.35); ctx.lineWidth = 10;
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 70, nb + 160); ctx.quadraticCurveTo(sd * 170, nb + 240, sd * 150, nb + 420); ctx.stroke(); ctx.beginPath(); ctx.moveTo(sd * (shX - 70), nb + 180); ctx.quadraticCurveTo(sd * (shX - 50), nb + 420, sd * (shX - 70), nb + 700); ctx.stroke(); }
    ctx.lineWidth = 16; ctx.strokeStyle = col(_dk(cloth, 0.5), 0.22); ctx.beginPath(); ctx.moveTo(0, nb + 60); ctx.lineTo(0, 1300); ctx.stroke(); ctx.filter = 'none';
    if (top === 'shirt') { ctx.strokeStyle = col(_dk(cloth, 0.45), 0.45); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-shX + 30, nb + 120); ctx.quadraticCurveTo(0, nb + 150, shX - 30, nb + 120); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, nb + 140); ctx.lineTo(0, 1300); ctx.stroke(); }
    if (top === 'cardigan') { ctx.strokeStyle = col(_dk(cloth, 0.3), 0.25); ctx.lineWidth = 3; for (let k = -12; k <= 12; k++) { ctx.beginPath(); ctx.moveTo(k * 26, nb + 40); ctx.lineTo(k * 28, 1300); ctx.stroke(); } }
    ctx.restore();
    ctx.strokeStyle = col(_dk(cloth, 0.75), 0.55); ctx.lineWidth = 3; body(); ctx.stroke();
    // the hood (hoodies): lying in a soft heap over the upper back, its opening showing the lining's shadow
    if (top === 'hoodie') { ctx.beginPath(); ctx.moveTo(-190, nb - 30); ctx.bezierCurveTo(-230, nb + 90, -150, nb + 250, 0, nb + 270); ctx.bezierCurveTo(150, nb + 250, 230, nb + 90, 190, nb - 30); ctx.closePath();
        ctx.fillStyle = lg(ctx, -200 * lx, 0, 200 * lx, 0, [[0, col(_dk(cloth, 0.25))], [0.6, col(_lt(cloth, 0.05))], [1, col(_lt(cloth, 0.15))]]); ctx.fill(); ctx.strokeStyle = col(_dk(cloth, 0.6), 0.5); ctx.lineWidth = 3; ctx.stroke();
        ctx.filter = 'blur(5px)'; ctx.strokeStyle = col(_dk(cloth, 0.6), 0.35); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-120, nb + 60); ctx.quadraticCurveTo(0, nb + 200, 120, nb + 60); ctx.stroke(); ctx.filter = 'none'; }
    ctx.restore();
    // ---- the neck (in the hair's shadow), the ears, the cheek and jaw when the head turns
    ctx.save(); ctx.translate(0, (o.pitch || 0) * 40); ctx.rotate(o.roll || 0);
    const nk = 56 * (P.neck || 1);
    ctx.fillStyle = lg(ctx, 0, 90, 0, nb + 10, [[0, col(_dk(S.base, 0.35))], [0.5, col(_dk(S.base, 0.12))], [1, col(_dk(S.base, 0.2))]]);
    ctx.beginPath(); ctx.moveTo(g * 10 - nk, 80); ctx.lineTo(g * 6 - nk * 1.05, nb - 10); ctx.quadraticCurveTo(0, nb + 14, g * 6 + nk * 1.05, nb - 10); ctx.lineTo(g * 10 + nk, 80); ctx.closePath(); ctx.fill();
    if (top !== 'hoodie') { ctx.strokeStyle = top === 'shirt' ? col(_lt(cloth, 0.2)) : col(_dk(cloth, 0.2)); ctx.lineWidth = top === 'shirt' ? 26 : 14; ctx.beginPath(); ctx.moveTo(-nk * 1.3, nb - 22); ctx.quadraticCurveTo(0, nb + 8, nk * 1.3, nb - 22); ctx.stroke(); }
    for (const sd of [-1, 1]) {
        const turnIn = sd * g > 0 ? Math.abs(g) : 0, turnOut = sd * g < 0 ? Math.abs(g) : 0;
        if (turnIn > 0.05) {   // the cheek, the jaw's line and (more than half turned) the nose, past the hair on this side
            const cx = sd * hw * (1.0 + 0.05 * turnIn) + g * 14;
            ctx.fillStyle = lg(ctx, cx - sd * 30, 0, cx + sd * 40 * turnIn, 0, [[0, col(_dk(S.base, 0.1))], [1, col(S.base)]]);
            ctx.beginPath(); ctx.moveTo(cx - sd * 30, -40); ctx.bezierCurveTo(cx + sd * 50 * turnIn, 0, cx + sd * 46 * turnIn, 120, cx - sd * 40, 205); ctx.lineTo(cx - sd * 70, 150); ctx.closePath(); ctx.fill();
            if (turnIn > 0.55) { const k = (turnIn - 0.55) / 0.45, nx = cx + sd * (44 + 30 * k) * turnIn; ctx.fillStyle = col(S.base); ctx.beginPath(); ctx.moveTo(cx + sd * 30 * turnIn, 20); ctx.quadraticCurveTo(nx + sd * 10, 70, nx, 96); ctx.lineTo(cx + sd * 30 * turnIn, 104); ctx.closePath(); ctx.fill(); }
            // an eyelash flick when the profile is near
            if (turnIn > 0.7) { ctx.strokeStyle = col('#1a1210', 0.7); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx + sd * 22 * turnIn, -6); ctx.lineTo(cx + sd * 40 * turnIn, -14); ctx.stroke(); }
        }
        const ex = sd * hw * (1.0 - 0.38 * turnIn + 0.06 * turnOut) + g * 14, ey = 26;
        if (!(P.hair === 'long' || P.hair === 'bob' || P.hair === 'curls') || turnIn > 0.3) {
            ctx.fillStyle = col(_dk(S.base, 0.05)); ctx.beginPath(); ctx.ellipse(ex, ey, 24 * (1 - 0.3 * turnOut), 48, sd * 0.12, 0, TAU); ctx.fill();
            ctx.fillStyle = col(_dk(S.base, 0.3), 0.7); ctx.beginPath(); ctx.ellipse(ex - sd * 4, ey + 4, 11, 28, sd * 0.12, 0, TAU); ctx.fill();
            if (P.hoop) { ctx.strokeStyle = '#d8b860'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(ex, ey + 62, 16, 0, TAU); ctx.stroke(); }
        }
    }
    if (P.glasses) { ctx.strokeStyle = '#3a3a40'; ctx.lineWidth = 5; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * hw * 1.02 + g * 14, -14); ctx.quadraticCurveTo(sd * hw * 0.98 + g * 14, 10, sd * hw * 0.9 + g * 14, 30); ctx.stroke(); } }
    s3cHairBack(ctx, P, g, hw, t, o);
    ctx.restore();
    ctx.restore();
}
// a student of SA_CLASS seen from behind (the camera looks toward the board): the desk (beyond them), their back, the
// chair's back and seat (nearer), a bag on the floor. o.turn(S, t), o.pitch(S, t) per student
function s3cBackStudent(ctx, C, S, t, Lt, o = {}) {
    const Zs = S.Zd + 0.42, ey = 1.17 - S.slouch * 0.05, hp = saP(C, S.X, ey, Zs + 0.02), s = saScaleAt(C, S.X, ey, Zs + 0.02); if (hp[2] < 0.25) return;
    saDesk(ctx, C, S.X, S.Zd); if (!S.empty) saDeskThings(ctx, C, S.X, S.Zd, S.desk, t, S.seed); sa2DeskSun(ctx, C, S.X, S.Zd, o.sun ?? 1);
    if (!S.empty) {
        const seat = saP(C, S.X, 0.47, Zs); ctx.save(); ctx.beginPath(); ctx.rect(-50, -50, W + 100, seat[1] + 50); ctx.clip();
        const j = rngFrom(S.seed * 17), ph = j() * 6, br = Math.sin(t * (1.5 + j() * 0.5) + ph);
        const g = o.turn ? o.turn(S, t) : 0, pt = o.pitch ? o.pitch(S, t) : (S.v2 && (S.v2.act === 'write' || S.v2.act === 'phone' || S.v2.act === 'flip') ? 0.6 : 0.1);
        const sx = (j() - 0.5) * 30 + 6 * Math.sin(t * 0.7 + ph), roll = S.lean * 0.6 + 0.02 * Math.sin(t * 0.9 + ph);
        s3cBackBust(ctx, hp[0], hp[1] + pt * 18 * s * 10, s, S.P, { turn: g, pitch: pt, roll, lx: o.lx ?? 1, t, breath: br, shift: sx, rim: Lt.rim, rimK: o.rimK ?? 1 });
        ctx.restore();
    }
    saChair(ctx, C, S.X, Zs);
    if (!S.empty) { const j = rngFrom(S.seed * 5); if (j() < 0.75) { const sd = j() < 0.5 ? -1 : 1; saFloorBag(ctx, C, S.X + sd * (0.44 + j() * 0.06), S.Zd + 0.05 + j() * 0.15, S.seed * 13); } }
}

// ---------------------------------------------------------------- the room around a shot (looking toward the board)
// the shell, the front wall, the light; fn(ctx) draws the people and things between; the light in the air after
function s3cRoomFront(ctx, C, t, o, fn) {
    ctx.fillStyle = '#c8c0b0'; ctx.fillRect(0, 0, W, H);
    const shell = x => { saClassShell(x, C, t, o); sa2RoomLight(x, C, t, o.sun ?? 1); s3cFrontWall(x, C, t, o); if (o.inShell) o.inShell(x); };
    if ((o.bgBlur || 0) > 0.3) saBlurLayer(ctx, 's3cShell', o.bgBlur, x => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#c8c0b0'; x.fillRect(0, 0, W, H); x.restore(); shell(x); });
    else shell(ctx);
    fn(ctx);
    sa2Falloff(ctx, C, o.sun ?? 1); sa2SunAir(ctx, C, t, o.sun ?? 1);
}
// the class seen from behind, far rows first; o.only: a filter on students; o.blur(S) -> px (depth of field)
function s3cBackClass(ctx, C, t, Lt, o = {}) {
    const list = SA_CLASS.filter(S => (!o.only || o.only(S)) && saToCam(C, S.X, 1, S.Zd + 0.42)[2] > 0.3).sort((a, b) => saToCam(C, b.X, 1, b.Zd)[2] - saToCam(C, a.X, 1, a.Zd)[2]);
    for (const S of list) { const b = o.blur ? o.blur(S) : 0;
        if (b < 0.4) { s3cBackStudent(ctx, C, S, t, Lt, o); continue; }
        saBlurLayer(ctx, 's3cBk', b, x => s3cBackStudent(x, C, S, t, Lt, o)); }
}

// ================================================================ C1 (22.609-23.043): the call
// Ms Hale finishes the 1 of 21, turns from the board on the hit (eyes first, then the head, the shoulders, the hips),
// the marker hand drops, the other opens toward him, palm up: "Noah?" A warm, encouraging face. From the class.
function s3cTeachAt(t) {
    const u = clamp((t - S3C.hit) / 0.32), kE = easeOut(clamp((t - S3C.hit - 0.01) / 0.06), 2), kH = easeInOut(clamp((t - S3C.hit - 0.02) / 0.26), 2.2), kB = easeInOut(clamp((t - S3C.hit - 0.05) / 0.36), 2);
    const talk = (t > 22.78 && t < 23.02) ? Math.max(0, Math.sin((t - 22.78) / 0.24 * Math.PI * 2)) * 0.9 : 0;
    return { kE, kH, kB, ex: { smile: lerp(0.08, 0.42, kH), cheek: 0.28 * kH, browUp: lerp(0.05, 0.38, kE) - 0.1 * talk, browIn: lerp(0.18, 0.0, kH), talk: talk * 0.7, jaw: 0.24 * talk, lookX: lerp(0.9, 0.0, kE), lookY: lerp(-0.25, 0.05, kE),
        blink: saBlink(t, [S3C.hit + 0.025, 23.4]), roll: lerp(-0.05, 0.06, kH), breath: Math.sin(t * 1.4) * 0.5, still: true } };
}
function s3cCam1(t) {
    const u = s3cE(t, S3C.hit - 0.1, 0.6, 2);
    return s3cLook([lerp(-0.22, -0.3, u), 1.2, lerp(3.0, 2.82, u)], [-0.5, 1.42 + 0.02 * u, 0.5], 1420 + 90 * u, { cy: 880 });
}
// the teacher's heading from a wanted view-relative turn (rel: 0 facing the lens, - toward screen left)
function s3cHdFor(C, X, Z, rel) { return saHead(C.pos[0] - X, C.pos[2] - Z) - rel / 0.85; }
// Ms Hale at the board (X -0.95, Z 0.55): she turns from the sum to him, the marker hand drops, the other opens
function s3cHale(x, C, t, Lt, o = {}) {
    const T = s3cTeachAt(t), hd = s3cHdFor(C, -0.95, 0.55, lerp(-0.7, 0.02, T.kB)), ex = Object.assign({}, T.ex, { yaw: lerp(-0.05, 0, T.kH) }, o.ex || {});
    const tip = saP(C, S3C_TX - S3C_EQ.w * S3C_TH - 0.01, S3C_TY - 0.11, S3C_WB.z);
    return s3cFigAt(x, C, -0.95, 0.55, hd, S3C_TEACH, ex, Lt, t, { fo: { weight: lerp(0.4, -0.3, T.kB) + 0.04 * Math.sin(t * 0.9), legs: { L: { th: lerp(-0.04, 0.05, T.kB), kn: lerp(0.02, 0.14, T.kB), fd: -0.45 }, R: { th: lerp(0.06, -0.02, T.kB), kn: lerp(0.12, 0.03, T.kB), fd: 0.3 } } },
        armsFn: (hp, s, e) => {
            const drop = T.kB, open = easeOut(clamp((t - S3C.hit - 0.1) / 0.28), 2), sw = 8 * Math.sin(t * 1.3);
            // the marker hand (screen left): at the 1 of 21, then down to her waist, the marker loose in it
            const wL = [lerp(tip[0] + 40 * s, hp[0] - 230 * s, drop), lerp(tip[1] + 70 * s, hp[1] + 1000 * s + sw * s, drop)];
            // the other: from her side up into an open, palm-up offer toward him
            const wR = [lerp(hp[0] + 250 * s, hp[0] + 420 * s, open), lerp(hp[1] + 1010 * s, hp[1] + 740 * s - sw * s, open)];
            return { L: { w: wL, elbow: [lerp(hp[0] - 360 * s, hp[0] - 330 * s, drop), lerp(hp[1] + 560 * s, hp[1] + 760 * s, drop)], hand: { pose: 'pinch', roll: lerp(0.5, 1.5, drop) }, handRot: lerp(-0.6, -0.25, drop) },
                     R: { w: wR, elbow: [lerp(hp[0] + 320 * s, hp[0] + 360 * s, open), lerp(hp[1] + 760 * s, hp[1] + 920 * s, open)], hand: { poseA: 'relaxed', poseB: 'stroke', k: open, roll: lerp(1.3, 2.35, open), pitch: 0.55 * open }, handRot: lerp(-0.1, 1.25, open) } }; },
        after: (hp, s, e, out) => { const L = out.L; if (L && L.hand && L.hand.tips) { const a = L.hand.tips[0], b = L.hand.thumbTip || a, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = [m[0] - L.wr[0], m[1] - L.wr[1]], ang = Math.atan2(d[1], d[0]) - lerp(0.6, 1.1, T.kB);
            s3cMarker(x, m[0], m[1], ang, 120 * s, 22 * s); } } });
}
shot(S3C.hit, S3C.frz, (ctx, lt, t) => {
    const C = s3cCam1(t), Lt = LT_SA_SCHOOL, bz = saToCam(C, -0.95, 1.4, 0.55)[2];
    const blurAt = z => clamp(C.f * Math.abs(1 / bz - 1 / z) * 0.012, 0, 16);
    s3cRoomFront(ctx, C, t, { sun: 1 }, x => {
        s3cHale(x, C, t, Lt);
        saTeacherDesk(x, C, t);
        s3cBackClass(x, C, t, Lt, { only: S => S.r <= 1, blur: S => blurAt(saToCam(C, S.X, 1.1, S.Zd + 0.42)[2]), lx: -1 });
    });
}, { post: { grade: SA_GRADE.school, vig: 0.85, grain: 0.068 } });

// ================================================================ shared: a classmate TURNED ROUND in their seat
// (seen from his seat behind them): their desk beyond, the body twisted toward him (the V2 bust, body yaw at the
// rig's limit), the face to the lens; the chair's back between, one forearm hooked over its top rail
function s3cChairSeat(ctx, C, X, Zs) {
    const c = '#3a5a8a', m = '#4a4e56';
    for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) saBox(ctx, C, X + lx - 0.012, X + lx + 0.012, 0, 0.44, Zs + lz - 0.012, Zs + lz + 0.012, { front: m, side: m, top: m, back: m });
    saBox(ctx, C, X - 0.21, X + 0.21, 0.44, 0.47, Zs - 0.2, Zs + 0.2, { top: c, front: '#2a4268', back: '#2a4268', side: '#24385a' });
}
function s3cChairBack(ctx, C, X, Zs) {
    const c = '#3a5a8a', m = '#4a4e56';
    for (const lx of [-0.17, 0.17]) saBox(ctx, C, X + lx - 0.012, X + lx + 0.012, 0.47, 0.56, Zs + 0.19 - 0.012, Zs + 0.19 + 0.012, { front: m, side: m, top: m, back: m });
    saBox(ctx, C, X - 0.2, X + 0.2, 0.55, 0.86, Zs + 0.18, Zs + 0.21, { front: c, back: '#2f4e7c', side: '#24385a', top: '#4a6a9a' });
    // the moulded back's soft highlight and its bolt heads
    const a = saP(C, X - 0.15, 0.82, Zs + 0.215), b = saP(C, X + 0.15, 0.82, Zs + 0.215); if (a[2] > 0.2) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = 'rgba(200,220,255,0.18)'; ctx.lineWidth = C.f * 0.02 / a[2]; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore(); }
}
// per seat: when the head arrives (s), which side the body twists from (-1/+1), the arm over the chair (0 none,
// -1/+1 the side), a stare flavour, a head tilt, whether they lean to a neighbour to murmur
const S3C_TURN = {
    '0,0': { ta: 23.30, arm: 0, tilt: -0.05 }, '0,1': { ta: 23.12, arm: 1, tilt: 0.06 }, '0,2': { ta: 23.22, arm: -1, tilt: 0.03 }, '0,3': { ta: 23.36, arm: 0, tilt: -0.07 },
    '1,0': { ta: 23.40, arm: 0, tilt: 0.04 }, '1,1': { ta: 23.08, arm: -1, tilt: -0.08 }, '1,2': { ta: 23.26, arm: 0, tilt: 0.05 }, '1,3': { ta: 23.16, arm: 1, tilt: 0.08 },
    '2,1': { ta: 23.20, arm: 1, tilt: -0.04 }, '2,2': { ta: 23.06, arm: -1, tilt: 0.03 }, '2,3': { ta: 23.28, arm: 0, tilt: -0.06 },
    '3,0': { ta: 23.34, arm: 0, tilt: 0.05 }, '3,1': { ta: 23.14, arm: 1, tilt: 0.04 }, '3,3': { ta: 23.24, arm: -1, tilt: -0.05 },
};
// the stare, alive: eyes land first, the head finishes its turn with a small overshoot, the shoulders follow; then
// they breathe, blink at their own times, a head settles into a tilt, a brow moves; their flavour hardens slowly
function s3cStareEx(S, C, t, o = {}) {
    const V = S3C_TURN[S.r + ',' + S.c] || { ta: 23.2, arm: 0, tilt: 0 }, j = rngFrom(S.seed * 41), ph = j() * 6, fl = (S.v2 && S.v2.fl) || 'cold';
    const ta = (o.ta0 ?? 0) + V.ta, side = S.X > C.pos[0] ? 1 : -1, hard = o.hard ?? 0;
    const kE = easeOut(clamp((t - ta + 0.07) / 0.07), 2), kH = (t - ta + 0.14) <= 0 ? 0 : backOut(clamp((t - ta + 0.14) / 0.3), 1.25), kS = clamp((t - ta - 0.1) / 1.2);
    const mic = 0.01 * Math.sin(t * 1.3 + ph) + 0.006 * Math.sin(t * 2.9 + ph * 2);
    const sacc = saGaze(t, [[0, 0, 0], [ta + 0.55 + j() * 0.5, (j() - 0.5) * 0.18, (j() - 0.5) * 0.1], [ta + 1.3 + j() * 0.6, (j() - 0.5) * 0.12, 0]]);
    const ex = { yaw: lerp(side * 0.48, 0, kH) + mic, pitch: lerp(0.06, -0.03, kH) + 0.012 * Math.sin(t * 1.1 + ph), bodyYaw: lerp(side * 0.6, side * 0.44, easeInOut(clamp((t - ta + 0.1) / 0.5), 2)),
        lookX: lerp(side * 1.3, 0, kE) + sacc[0], lookY: lerp(0.1, -0.06, kE) + sacc[1], roll: lerp(0, V.tilt, kS) + 0.01 * Math.sin(t * 0.8 + ph),
        breath: 0.45 * Math.sin(t * (1.5 + j() * 0.5) + ph), blink: saBlink(t, [ta - 0.1, ta + 0.8 + j() * 0.6, ta + 2.1 + j() * 0.8]),
        browDown: 0.08 + 0.18 * kS + 0.3 * hard, browIn: 0.06 + 0.1 * kS + 0.15 * hard, press: 0.1 + 0.2 * kS, squint: 0.05 + 0.1 * kS + 0.2 * hard, open: 1.04 - 0.06 * kS, shoulders: 0.06 * kH };
    const kF = kE * (0.35 + 0.65 * Math.max(kS, hard));
    if (fl === 'blank') { ex.browDown *= 0.3; ex.browIn *= 0.4; ex.press *= 0.35; ex.squint *= 0.2; ex.open += 0.1 * kF; ex.jaw = 0.1 * kF; }
    else if (fl === 'judge') { ex.browAsym = 0.9 * kF; ex.openL = ex.open * (1 - 0.25 * kF); ex.asym = 0.6 * kF; ex.smile = 0.14 * kF; }
    else if (fl === 'curious') { ex.browUp = 0.3 * kF; ex.browDown *= 0.45; ex.open += 0.05 * kF; }
    else if (fl === 'smirk') { ex.smile = 0.42 * kF; ex.asym = 0.8 * kF; ex.cheek = 0.22 * kF; ex.browDown *= 0.6; ex.squint += 0.12 * kF; ex.press *= 0.3; }
    else if (fl === 'wary') { ex.browIn += 0.26 * kF; ex.browDown += 0.12 * kF; ex.lookY -= 0.3 * kF; ex.press += 0.1 * kF; }
    return { ex, V, kH, side };
}
// o.stretch(S) -> a vertical stretch of the face (the muffle: faces swim), o.ta0 shifts every arrival
function s3cTurned(ctx, C, S, t, Lt, o = {}) {
    const Zs = S.Zd + 0.42, ey = 1.17 - S.slouch * 0.05;
    saDesk(ctx, C, S.X, S.Zd); saDeskThings(ctx, C, S.X, S.Zd, S.desk, t, S.seed); sa2DeskSun(ctx, C, S.X, S.Zd, o.sun ?? 1);
    s3cChairSeat(ctx, C, S.X, Zs);
    if (S.empty) { s3cChairBack(ctx, C, S.X, Zs); return; }
    const st = s3cStareEx(S, C, t, o), ex = st.ex, H = [S.X + st.side * 0.02 * st.kH, ey + 0.01, Zs + 0.06], hp = saP(C, ...H), s = saScaleAt(C, ...H); if (hp[2] < 0.2) return;
    const seat = saP(C, S.X, 0.5, Zs + 0.1);
    ctx.save(); ctx.beginPath(); ctx.rect(-50, -50, W + 100, seat[1] + 50); ctx.clip();
    const sk = o.stretch ? o.stretch(S, t) : 0;
    if (sk) { ctx.translate(hp[0], hp[1]); ctx.scale(1 - sk * 0.25, 1 + sk); ctx.translate(-hp[0], -hp[1]); }
    hvFace(ctx, hp[0], hp[1], s, S.P, ex, Lt, t, { arms: false });
    ctx.restore();
    s3cChairBack(ctx, C, S.X, Zs);
    // the forearm over the chair's back (from the near shoulder), the hand hanging loose over the rail
    if (st.V.arm && !o.noArm) { const sd = st.V.arm, wx = sd * Math.sign(Math.cos(C.yaw)) || sd, sock = cv2Socket(hp[0], hp[1], s, S.P, ex, {}, sd), wr = saP(C, S.X + wx * 0.03, 0.87, Zs + 0.25), el = saP(C, S.X + wx * 0.2, 0.9, Zs + 0.15);
        cvArm2(ctx, sock[0], sock[1], wr[0], wr[1], s, sd, sa2HandP(S.P), Lt, { sleeve: SA_SLEEVE[S.P.top] || 'knit', col: saSleeveCol(S.P), elbow: [el[0], el[1]], hand: { pose: 'relaxed', roll: 0.25 * sd, pitch: 0.35 }, handRot: Math.PI - 0.15 * sd, kind: 'teen' });
        cv2Caps(ctx, hp[0], hp[1], s, S.P, ex, Lt, t, {}, [sd]); }
}
// ---------------------------------------------------------------- his own desk from his eyes (POV): the notebook, his
// forearms coming in from the bottom of the frame, the pen in his right hand (a tremor on o.tremor)
function s3cNotebookFlat(ctx, C, X, Z, o = {}) {
    const h = 0.746, hw = 0.21, hd = 0.15, a = o.ang || 0.06, ca = Math.cos(a), sa = Math.sin(a), P = (u, v) => [X - u * ca + v * sa, h, Z + u * sa + v * ca];   // u: across (reads left to right seen from his seat), v: down the page (toward him)
    // a soft shadow, the cover's edge (a closed notebook would be all cover), two pages, the rings
    if (saPath(ctx, C, [P(-hw - 0.01, -hd - 0.012), P(hw + 0.012, -hd - 0.012), P(hw + 0.012, hd + 0.01), P(-hw - 0.01, hd + 0.01)])) { ctx.save(); ctx.fillStyle = 'rgba(40,30,20,0.25)'; ctx.filter = 'blur(4px)'; ctx.fill(); ctx.restore(); }
    saFill(ctx, C, [P(-hw - 0.006, -hd - 0.006), P(hw + 0.006, -hd - 0.006), P(hw + 0.006, hd + 0.006), P(-hw - 0.006, hd + 0.006)], '#2a5a8a');
    for (const sd of [-1, 1]) { const q = [P(sd < 0 ? -hw : 0.004, -hd), P(sd < 0 ? -0.004 : hw, -hd), P(sd < 0 ? -0.004 : hw, hd), P(sd < 0 ? -hw : 0.004, hd)];
        if (saPath(ctx, C, q)) { const p0 = saP(C, ...P(sd * hw, 0)), p1 = saP(C, ...P(0, 0)); ctx.fillStyle = lg(ctx, p0[0], p0[1], p1[0], p1[1], [[0, '#fbf9f2'], [0.85, '#f2eee2'], [1, '#d8d2c2']]); ctx.fill(); }
        ctx.save(); if (saPath(ctx, C, q)) { ctx.clip(); ctx.strokeStyle = 'rgba(90,130,190,0.4)'; ctx.lineWidth = 1;
            for (let k = 0; k < 11; k++) { const v = -hd + 0.03 + k * 0.026, a0 = saP(C, ...P(sd < 0 ? -hw : 0, v)), a1 = saP(C, ...P(sd < 0 ? 0 : hw, v)); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); ctx.stroke(); }
            ctx.strokeStyle = 'rgba(210,90,90,0.4)'; const m0 = saP(C, ...P(sd < 0 ? -hw + 0.03 : 0.03, -hd)), m1 = saP(C, ...P(sd < 0 ? -hw + 0.03 : 0.03, hd)); ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.lineTo(m1[0], m1[1]); ctx.stroke(); } ctx.restore(); }
    // his working on the right page (ballpoint), x = 5 circled
    const mapR = (row) => (u, v) => { const g = 0.019, p = saP(C, ...P(0.045 + u * g, -hd + 0.02 + row * 0.04 + v * g)); return [p[0], p[1]]; };
    const p0 = saP(C, ...P(0.05, 0)), lw = Math.max(1, C.f * 0.0012 / Math.max(0.1, p0[2]));
    S3C_NB.forEach((L, i) => s3cInk(ctx, L, mapR(i), o.ink ?? 1, lw, '#2a3a8a'));
    if ((o.circle ?? 1) > 0) { const c = P(0.045 + S3C_NB[2].w * 0.019 * 0.5, -hd + 0.02 + 2 * 0.04 + 0.6 * 0.019), n = 26, k = o.circle ?? 1; ctx.save(); ctx.strokeStyle = '#2a3a8a'; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath();
        for (let i = 0; i <= n * k * 1.1; i++) { const th = -2.2 + i / n * TAU * 1.06, rr = 1 + 0.06 * Math.sin(i * 0.9), q = saP(C, c[0] - Math.cos(th) * 0.068 * rr, h, c[2] + Math.sin(th) * 0.026 * rr); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); ctx.restore(); }
    // a doodle on the left page (a little spiral and a cube), half finished
    { const c = P(-0.12, 0.06); ctx.save(); ctx.strokeStyle = 'rgba(42,58,138,0.7)'; ctx.lineWidth = lw * 0.9; ctx.beginPath(); for (let i = 0; i < 40; i++) { const th = i * 0.4, rr = 0.002 + i * 0.0007, q = saP(C, c[0] - Math.cos(th) * rr, h, c[2] + Math.sin(th) * rr * 0.9); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); ctx.restore(); }
}
// a classmate turning round: their back (the cheek leading the turn) until the head passes the profile, then the face
// rig finishes the turn to the lens; side = the screen side the face swings through
function s3cTurnStudent(ctx, C, S, t, Lt, o = {}) {
    if (S.empty) { s3cBackStudent(ctx, C, S, t, Lt, o); return; }
    const V = S3C_TURN[S.r + ',' + S.c] || { ta: 23.2 }, ta = (o.ta0 ?? 0) + V.ta, hp0 = saP(C, S.X, 1.17, S.Zd + 0.42), gs = hp0[0] < C.cx ? 1 : -1;
    const kx = clamp((t - (ta - 0.17)) / 0.06);
    if (kx < 1) s3cBackStudent(ctx, C, S, t, Lt, Object.assign({}, o, { turn: () => gs * easeIn(clamp((t - (ta - 0.3)) / 0.13), 2) * 0.95, pitch: () => lerp(0.35, 0.05, clamp((t - (ta - 0.4)) / 0.2)) }));
    if (kx > 0) { if (kx < 1) { const c = pooled('s3cX', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(ctx.getTransform()); s3cTurned(x, C, S, t, Lt, o);
            ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = kx; ctx.drawImage(c, 0, 0); ctx.restore(); }
        else s3cTurned(ctx, C, S, t, Lt, o); }
}
// his own forearms on his desk, seen from his eyes (world space: the elbows on the near edge, the wrists on the
// notebook): the left hand resting on the page, the right holding the pen (o.tremor shakes it; o.pen 0..1 lifts it)
function s3cPovHands(ctx, C, t, Lt, o = {}) {
    const tr = saTremor(t, o.tremor ?? 0.3, 3), b = 0.004 * Math.sin(t * 1.7), X = S3C_NX, h = 0.765, sgn = Math.sign(Math.cos(C.yaw)) || -1;
    const arm = (sd, W, E, Sk, hand, rot) => { const w = saP(C, ...W), e = saP(C, ...E), k = saP(C, ...Sk), s = (saScaleAt(C, ...W) + saScaleAt(C, ...E)) * 0.5;
        if (w[2] < 0.08 || e[2] < 0.08) return null;
        return cvArm2(ctx, k[0], k[1], w[0], w[1], s, sd, SA_NOAH, Lt, { sleeve: 'hoodie', col: SA_NOAH.hoodCol, elbow: [e[0], e[1]], hand, handRot: rot, kind: 'teen' }); };
    // screen left / right -> world: sd * sgn (looking -z, screen left is world +x)
    const L = arm(-1, [X - sgn * 0.17, h + b, 5.41], [X - sgn * 0.25, h + 0.01, 5.66], [X - sgn * 0.22, 0.98, 5.86], { pose: 'relaxed', roll: 0.2, pitch: 1.15 }, -0.2);
    const lift = o.pen ?? 0, R = arm(1, [X + sgn * 0.1 + tr.x * 0.01, h + 0.012 + 0.03 * lift + tr.y * 0.006, 5.42], [X + sgn * 0.24, h + 0.01, 5.66], [X + sgn * 0.22, 0.98, 5.86], { pose: 'pinch', roll: 0.5, pitch: 0.7 }, 0.3);
    if (R && R.hand && R.hand.tips) { const a = R.hand.tips[0], c = R.hand.thumbTip || a, m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], s = saScaleAt(C, X, h, 5.42); s3cMarker(ctx, m[0], m[1], -2.0 + tr.r * 30, 260 * s, 15 * s, '#1e2a5a'); }
    return { L, R };
}
// ---------------------------------------------------------------- C2 · FREEZE 23.043-23.913: every head turns (his POV)
// the band stops; from his seat the room tips toward him: the whip lands, then the heads come round in a ripple, the
// nearest first, each finishing with its own overshoot; then they hold him, alive (breath, blinks, a tilt settling)
// from his seat: the band of faces, the nearest girl big at the left, his notebook and hands below; on the second
// heartbeat (23.52) the frame slams in on the two stares in the middle (Ryan, r1 c1, and the boy behind him)
function s3cCam2(t) {
    const h = saHeart(t), d = saDrift(t, 0.005, 11), w = 1 - easeOut(clamp((t - S3C.frz) / 0.12), 3);
    const z = easeOut(clamp((t - 23.46) / 0.2), 3), cr = 0.12 * clamp((t - 23.66) / 0.25);
    const T0 = [-0.6, 1.12, 0.5], T1 = [-0.7, 1.21, 3.4];
    return s3cLook([0.45 + d.x, 1.27 + d.y, 5.95], svA(svM(T0, T1, z), [-1.4 * w, 0, 0]), (950 * Math.pow(2.35, z) + 120 * cr) * (1 + 0.012 * h), { cy: lerp(640, 820, z), roll: 0.008 * Math.sin(t * 1.4) });
}
shot(S3C.frz, S3C.rst, (ctx, lt, t) => {
    const C = s3cCam2(t), Lt = LT_SA_SCHOOL, w = 1 - easeOut(clamp((t - S3C.frz) / 0.12), 3);
    s3cRoomFront(ctx, C, t, { sun: 0.85, bgBlur: 1.4, inShell: x => { s3cHale(x, C, t, Lt, { ex: { browUp: 0.3, smile: 0.38, roll: 0.05 * smooth(clamp((t - 23.3) / 0.4)), blink: saBlink(t, [23.62]) } }); saTeacherDesk(x, C, t); } }, x => {
        const list = SA_CLASS.filter(S => S.r <= 2 && saToCam(C, S.X, 1, S.Zd + 0.42)[2] > 0.5).sort((a, b) => saToCam(C, b.X, 1, b.Zd)[2] - saToCam(C, a.X, 1, a.Zd)[2]);
        for (const S of list) s3cTurnStudent(x, C, S, t, Lt, { lx: -1, ta0: 0.08 });
    });
    // his desk, the notebook and his hands at the bottom of the frame (soft: the focus is on them)
    if (C.f < 1400) saBlurLayer(ctx, 's3cPov', 4, x => { saDesk(x, C, S3C_NX, S3C_NZ); s3cNotebookFlat(x, C, S3C_NX, 5.4, { circle: 1 }); s3cPovHands(x, C, t, Lt, { tremor: 0.4 }); });
    if (w > 0.02) { const c = pooled('s3cW', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.drawImage(ctx.canvas, 0, 0); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); smear(ctx, c, 260 * w, 0, 9); ctx.restore(); }
    saTunnel(ctx, 0.25 + 0.2 * clamp((t - 23.3) / 0.5) + 0.15 * saHeart(t), { cy: 760, r: 560, blur: 6 });
}, { post: (lt, t) => ({ grade: saGradeMix(0.45 + 0.25 * clamp(lt / 0.8)), vig: 1.05 + 0.3 * saHeart(t), grain: 0.072 }) });
