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
//   C8 31.304-33.043  the filter opens: OBJECTIVE, over Ms Hale's shoulder (her back soft in the foreground): half the
//                     class doodling, gazing out, whispering about something else; Noah small at the back; she kindly
//                     moves on to Maya, whose hand is up, and Maya answers
//   C9 33.043-33.913  over the back of his head: Ms Hale writes x = 5 under the sum, a tick, "Correct!"; the focus racks
//                     from the board to his head as it sinks
//   C10 33.913-34.783 low, from the front: he lifts the cover and slams the notebook shut on the gated stutter (34.348),
//                     the pen still in his hand, the eyes down
//   R1 55.652-56.522  the reveal, OBJECTIVE, from the back corner: the door opens on the kick, Noah slips in; two or three
//                     glance up for a second and go straight back to their own things; Ms Hale keeps writing the sum
//   R2 56.522-57.391  down the side aisle: he walks to his seat and looks up at the room; nobody is looking
//                     (from the back, not the front: the face rig cannot draw the backs of full seated figures)
// Globals are prefixed s3c / S3C. Uses sa_class.js (the room, the class, sa2* student drawing), sa2_shared.js.
// ============================================================================
'use strict';
saClearShots(22.6087, 34.7826);
saClearShots(55.6522, 57.3913);
const S3C = { hit: 22.6087, frz: 23.0435, rst: 23.9131, b15: 24.3478, b16: 26.087, muf: 27.8261, b18: 29.5652, open: 31.3043, b20: 33.0435, stut: 34.3478, end: 34.7826, rv0: 55.6522, rv1: 57.3913 };
// his seat (r3 c2, the empty one in the opening): desk centre and chair
const S3C_NX = SA_COLS[2], S3C_NZ = SA_ROWS[3], S3C_NZS = SA_ROWS[3] + 0.42, S3C_NEYE = 1.19, S3C_NBZ = 5.47;
// Ms Hale: the teacher with the books in the corridor; warm, a little tired, kind
const S3C_TEACH = Object.assign({}, SA_COR_CAST.teach, { name: 'Ms Hale', legs: '#3a3642', shoeCol: '#5a3a24', trousers: '#3a3642' });
// the one who answers: Maya (row 1, col 1), a quick girl with long black hair and an orange hoodie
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
        s3cInk(ctx, S3C_EQ, map(X0, Y0), o.eq ?? 1, lw, '#1f3a8a');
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
        if (st === 'messy' || st === 'noah') {   // tousled: soft round bumps breaking the outline a little (no points)
            const r = rngFrom((P.seed || 5) * 3), rx = hw * 1.05, ry = 238, cx = g * 14, cy = -34;
            for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.6, e = 0.97 + r() * 0.04, R = 20 + r() * 12;
                ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * rx * e, cy + Math.sin(a) * ry * e, R * 1.3, R, a + Math.PI / 2, 0, TAU); fillHair(); } }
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
        const sx = (j() - 0.5) * 30 + 6 * Math.sin(t * 0.7 + ph) + 28 * g, roll = S.lean * 0.6 + 0.02 * Math.sin(t * 0.9 + ph) + 0.05 * g;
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
    if ((o.bgBlur || 0) > 0.3) s3cBlurBg(ctx, 's3cShell', o.bgBlur, x => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#c8c0b0'; x.fillRect(0, 0, W, H); x.restore(); shell(x); });
    else shell(ctx);
    fn(ctx);
    sa2Falloff(ctx, C, o.sun ?? 1); sa2SunAir(ctx, C, t, o.sun ?? 1);
}
// (V3 cost) a blur layer clipped to a figure's screen box bb (scene coords): the blur is then done over that box only
// (a full-frame blur costs ~0.3 s here; a dozen per frame made the classroom 3-4 s a frame)
function s3cBlurBox(ctx, key, b, bb, fn) {
    if (!bb || b < 0.3) { saBlurLayer(ctx, key, b, fn); return; }
    const T = ctx.getTransform(), m = 3 * b + 6; let d = [1e9, 1e9, -1e9, -1e9];
    for (const [x, y] of [[bb[0], bb[1]], [bb[2], bb[1]], [bb[0], bb[3]], [bb[2], bb[3]]]) { const X = T.a * x + T.c * y + T.e, Y = T.b * x + T.d * y + T.f; d = [Math.min(d[0], X), Math.min(d[1], Y), Math.max(d[2], X), Math.max(d[3], Y)]; }
    const x0 = Math.max(0, Math.floor(d[0] - m)), y0 = Math.max(0, Math.floor(d[1] - m)), x1 = Math.min(W, Math.ceil(d[2] + m)), y1 = Math.min(H, Math.ceil(d[3] + m)), w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return;
    const c = pooled('s3cBB' + key, W, H), x = c.getContext('2d');
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(x0, y0, w, h); x.beginPath(); x.rect(x0, y0, w, h); x.clip(); x.setTransform(T); fn(x); x.restore();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `blur(${b}px)`; ctx.drawImage(c, x0, y0, w, h, x0, y0, w, h); ctx.restore();   // only the box is blurred
}
// (V3 cost) a soft background blurred at half resolution (b >= 3 px: the same look, ~8x less work than full size)
function s3cBlurBg(ctx, key, b, fn) {
    if (b < 3) { saBlurLayer(ctx, key, b, fn); return; }
    const T = ctx.getTransform(), c = pooled('s3cHB' + key, W, H), x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(T); fn(x); x.setTransform(1, 0, 0, 1, 0, 0);
    const hc = pooled('s3cHH' + key, W / 2, H / 2), y = hc.getContext('2d');
    y.setTransform(1, 0, 0, 1, 0, 0); y.clearRect(0, 0, W / 2, H / 2); y.filter = `blur(${b / 2}px)`; y.drawImage(c, 0, 0, W / 2, H / 2); y.filter = 'none';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(hc, 0, 0, W, H); ctx.restore();
}
const s3cTall = (bb, k) => [bb[0], bb[1] - k * (bb[3] - bb[1]), bb[2], bb[3]];
// the class seen from behind, far rows first; o.only: a filter on students; o.blur(S) -> px (depth of field)
function s3cBackClass(ctx, C, t, Lt, o = {}) {
    const list = SA_CLASS.filter(S => (!o.only || o.only(S)) && saToCam(C, S.X, 1, S.Zd + 0.42)[2] > 0.3).sort((a, b) => saToCam(C, b.X, 1, b.Zd)[2] - saToCam(C, a.X, 1, a.Zd)[2]);
    for (const S of list) { const b = o.blur ? o.blur(S) : 0;
        if (b < 0.4) { s3cBackStudent(ctx, C, S, t, Lt, o); continue; }
        s3cBlurBox(ctx, 's3cBk', b, sa2GroupBox(C, S), x => s3cBackStudent(x, C, S, t, Lt, o)); }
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
    if (sk) { const kw = o.skew ? o.skew(S, t) : 0; ctx.translate(hp[0], hp[1]); ctx.transform(1, 0, kw, 1, 0, 0); ctx.scale(1 - sk * 0.25, 1 + sk); ctx.translate(-hp[0], -hp[1]); }
    hvFace(ctx, hp[0], hp[1], s, S.P, ex, Lt, t, { arms: false });
    ctx.restore();
    s3cChairBack(ctx, C, S.X, Zs);
    // the forearm over the chair's back (from the near shoulder), the hand hanging loose over the rail
    if (st.V.arm && !o.noArm) { const sd = st.V.arm, wx = sd * Math.sign(Math.cos(C.yaw)) || sd, sock = cv2Socket(hp[0], hp[1], s, S.P, ex, {}, sd), wr = saP(C, S.X + wx * 0.03, 0.87, Zs + 0.25), el = saP(C, S.X + wx * 0.2, 0.9, Zs + 0.15);
        cvArm2(ctx, sock[0], sock[1], wr[0], wr[1], s, sd, sa2HandP(S.P), Lt, { sleeve: SA_SLEEVE[S.P.top] || 'knit', col: saSleeveCol(S.P), elbow: [el[0], el[1]], hand: { pose: 'relaxed', roll: 0.25 * sd, pitch: 0.35 }, handRot: Math.PI - 0.15 * sd, kind: 'teen' });
        sa2Scoped(ctx, [hp[0] - 700 * s, hp[1] - 300 * s, hp[0] + 700 * s, hp[1] + 1000 * s], () => cv2Caps(ctx, hp[0], hp[1], s, S.P, ex, Lt, t, {}, [sd])); }   // clipped scratch layers (cost)
}
// ---------------------------------------------------------------- his own desk from his eyes (POV): the notebook, his
// forearms coming in from the bottom of the frame, the pen in his right hand (a tremor on o.tremor)
function s3cNotebookFlat(ctx, C, X, Z, o = {}) {
    // u: across (reads left to right seen from his seat: world -x), v: down the page (toward him: +z). The right half
    // (u > 0, his working) can be closed: o.flip 0..PI turns it about the spine over onto the left half
    const h = 0.746, hw = 0.21, hd = 0.15, a = o.ang || 0.06, ca = Math.cos(a), sa = Math.sin(a), fl = clamp(o.flip || 0, 0, Math.PI);
    const P = (u, v) => [X - u * ca + v * sa, h, Z + u * sa + v * ca];
    const R = fl > 0 ? (u, v, e = 0) => { const uc = u * Math.cos(fl), up = u * Math.sin(fl); return [X - uc * ca + v * sa, h + up + e, Z + uc * sa + v * ca]; } : (u, v) => P(u, v);
    const p0 = saP(C, ...P(0.05, 0)), lw = Math.max(1, C.f * 0.0012 / Math.max(0.1, p0[2]));
    // a soft shadow, the cover's edge, the left page (lines, the margin)
    if (saPath(ctx, C, [P(-hw - 0.01, -hd - 0.012), P(fl > 1.2 ? 0.012 : hw + 0.012, -hd - 0.012), P(fl > 1.2 ? 0.012 : hw + 0.012, hd + 0.01), P(-hw - 0.01, hd + 0.01)])) { ctx.save(); ctx.fillStyle = 'rgba(40,30,20,0.25)'; ctx.filter = 'blur(4px)'; ctx.fill(); ctx.restore(); }
    saFill(ctx, C, [P(-hw - 0.006, -hd - 0.006), P(fl > 0 ? 0.004 : hw + 0.006, -hd - 0.006), P(fl > 0 ? 0.004 : hw + 0.006, hd + 0.006), P(-hw - 0.006, hd + 0.006)], '#2a5a8a');
    const page = (M, u0, u1, shade) => { const q = [M(u0, -hd), M(u1, -hd), M(u1, hd), M(u0, hd)]; if (!saPath(ctx, C, q)) return;
        const pa = saP(C, ...M(u1 > 0 ? u1 : u0, 0)), pb = saP(C, ...M(0, 0)); ctx.fillStyle = lg(ctx, pa[0], pa[1], pb[0], pb[1], [[0, col(mix('#fbf9f2', '#b8b2a4', shade))], [0.85, col(mix('#f2eee2', '#aaa496', shade))], [1, '#d8d2c2']]); ctx.fill();
        ctx.save(); if (saPath(ctx, C, q)) { ctx.clip(); ctx.strokeStyle = 'rgba(90,130,190,0.4)'; ctx.lineWidth = 1;
            for (let k = 0; k < 11; k++) { const v = -hd + 0.03 + k * 0.026, a0 = saP(C, ...M(u0, v)), a1 = saP(C, ...M(u1, v)); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); ctx.stroke(); }
            ctx.strokeStyle = 'rgba(210,90,90,0.4)'; const mu = u0 < 0 ? -hw + 0.03 : 0.03, m0 = saP(C, ...M(mu, -hd)), m1 = saP(C, ...M(mu, hd)); ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.lineTo(m1[0], m1[1]); ctx.stroke(); } ctx.restore(); };
    page(P, -hw, -0.004, 0);
    // a doodle on the left page (a little spiral), half finished
    { const c = P(-0.12, 0.06); ctx.save(); ctx.strokeStyle = 'rgba(42,58,138,0.7)'; ctx.lineWidth = lw * 0.9; ctx.beginPath(); for (let i = 0; i < 40; i++) { const th = i * 0.4, rr = 0.002 + i * 0.0007, q = saP(C, c[0] - Math.cos(th) * rr, h, c[2] + Math.sin(th) * rr * 0.9); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); ctx.restore(); }
    if (fl > Math.PI / 2) {   // past upright: the back cover's outside faces up, landing on the left half
        const M = (u, v) => R(u, v, 0.004 * Math.sin(fl)); if (saPath(ctx, C, [M(0, -hd - 0.006), M(hw + 0.006, -hd - 0.006), M(hw + 0.006, hd + 0.006), M(0, hd + 0.006)])) { ctx.fillStyle = col(mix('#2a5a8a', '#1a3a5a', 0.4 * Math.sin(fl))); ctx.fill(); ctx.strokeStyle = 'rgba(12,24,40,0.6)'; ctx.lineWidth = 1.5; ctx.stroke(); }
        const lb = saP(C, ...M(hw * 0.5, -hd * 0.55)), lb2 = saP(C, ...M(hw * 0.5, -hd * 0.25)); if (lb[2] > 0.1) { ctx.fillStyle = 'rgba(240,236,224,0.85)'; ctx.beginPath(); const q = [M(hw * 0.25, -hd * 0.6), M(hw * 0.75, -hd * 0.6), M(hw * 0.75, -hd * 0.3), M(hw * 0.25, -hd * 0.3)].map(w => saP(C, ...w)); ctx.moveTo(q[0][0], q[0][1]); for (const z of q.slice(1)) ctx.lineTo(z[0], z[1]); ctx.closePath(); ctx.fill(); }
        // the spiral rings along the spine
        ctx.save(); ctx.strokeStyle = '#9aa0a8'; ctx.lineWidth = Math.max(1.5, lw * 1.6); for (let k = 0; k < 9; k++) { const v = -hd + 0.02 + k * 0.033, a0 = saP(C, ...P(-0.006, v)), a1 = saP(C, ...P(0.006, v)); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.quadraticCurveTo((a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2 - lw * 4, a1[0], a1[1]); ctx.stroke(); } ctx.restore();
        return;
    }
    // the right page (his working): flat, or lifting about the spine (darkening as it stands up)
    page(R, 0.004, hw, 0.35 * Math.sin(fl));
    const mapR = (row) => (u, v) => { const q = saP(C, ...R(0.045 + u * 0.019, -hd + 0.02 + row * 0.04 + v * 0.019)); return [q[0], q[1]]; };
    S3C_NB.forEach((L, i) => s3cInk(ctx, L, mapR(i), o.ink ?? 1, lw, '#2a3a8a'));
    const uc = 0.045 + S3C_NB[2].w * 0.019 * 0.5, vc = -hd + 0.02 + 2 * 0.04 + 0.6 * 0.019;
    const ring = (k, du, dv, r0, ph, sc, wl) => { const n = 26; ctx.save(); ctx.strokeStyle = '#2a3a8a'; ctx.lineWidth = lw * wl; ctx.lineCap = 'round'; ctx.beginPath();
        for (let i = 0; i <= n * k * sc; i++) { const th = ph + i / n * TAU * 1.05, rr = r0 + 0.05 * Math.sin(i * (sc > 1.12 ? 1.3 : 0.9)), q = saP(C, ...R(uc + du + Math.cos(th) * 0.068 * rr, vc + dv + Math.sin(th) * 0.026 * rr)); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); ctx.restore(); };
    if ((o.circle ?? 1) > 0) ring(o.circle ?? 1, 0, 0, 1, -2.2, 1.1, 1);
    if ((o.circle2 ?? 0) > 0) ring(o.circle2, 0.004, 0.002, 1.06, -1.6, 1.15, 0.9);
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
    const arm = (sd, W, E, Sk, hand, rot) => { const w = saP(C, ...W), e = saP(C, ...E), k = saP(C, ...Sk), s = saScaleAt(C, ...W) * (o.hs ?? 1);
        if (w[2] < 0.08 || e[2] < 0.08) return null;
        return cvArm2(ctx, k[0], k[1], w[0], w[1], s, sd, SA_NOAH, Lt, { sleeve: 'hoodie', col: SA_NOAH.hoodCol, elbow: [e[0], e[1]], hand, handRot: rot, kind: 'teen' }); };
    // screen left / right -> world: sd * sgn (looking -z, screen left is world +x)
    const L = o.noL ? null : arm(-1, o.wL || [X - sgn * 0.17, h + b, S3C_NBZ + 0.01], o.eL || [X - sgn * 0.25, h + 0.01, 5.66], [X - sgn * 0.22, 0.98, 5.86], o.handL || { pose: 'flat', roll: 0.1, pitch: 0.35 }, o.rotL ?? -0.1);
    const lift = o.lift ?? 0, Wr = o.wR || [X + sgn * 0.1, h + 0.012, S3C_NBZ + 0.02], Wr2 = [Wr[0] + tr.x * 0.01, Wr[1] + lift * 0.6 + tr.y * 0.004, Wr[2]], Er = o.eR || [X + sgn * 0.24, h + 0.01, 5.66];
    const pen = { sd: -1, lift: lift + 0.0015 * Math.max(0, tr.y) }, sol = { W: Wr2, E: Er };
    if (o.pen !== false) s3cPenW(ctx, C, sol, pen, 'top');
    const R = arm(1, Wr2, Er, [X + sgn * 0.22, 0.98, 5.86], { pose: o.poseR || 'hold', roll: o.rollR ?? 0.5, pitch: o.pitchR ?? 0.7 }, o.rotR ?? 0.3);
    if (o.pen !== false) s3cPenW(ctx, C, sol, pen, 'nib');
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
    if (C.f < 1400) s3cBlurBg(ctx, 's3cPov', 4, x => { saDesk(x, C, S3C_NX, S3C_NZ); s3cNotebookFlat(x, C, S3C_NX, S3C_NBZ, { circle: 1 }); s3cPovHands(x, C, t, Lt, { tremor: 1 }); });
    if (w > 0.02) { const c = pooled('s3cW', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.drawImage(ctx.canvas, 0, 0); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); smear(ctx, c, 260 * w, 0, 9); ctx.restore(); }
    saTunnel(ctx, 0.25 + 0.2 * clamp((t - 23.3) / 0.5) + 0.15 * saHeart(t), { cy: 760, r: 560, blur: 6 });
}, { post: (lt, t) => ({ grade: saGradeMix(0.45 + 0.25 * clamp(lt / 0.8)), vig: 1.05 + 0.3 * saHeart(t), grain: 0.072 }) });

// ================================================================ Noah at his desk (r3 c2), any camera
// the chair, the bust (V2 face, his hoodie torso) cut at the seat, the desk and the notebook in front of him, then
// his forearms on the desk solved in metres from the bust's shoulder sockets (the student IK), the pen in his right
// hand, the shoulder caps. ex: his face; o.R / o.L: {w: wrist (world), pose, roll, pitch, pen, e: elbow hint}
const S3C_NS = { X: S3C_NX, Zd: S3C_NZ, P: SA_NOAH, seed: 317, r: 3, c: 2 };
function s3cNoahSeated(ctx, C, t, Lt, ex, o = {}) {
    const H = [S3C_NX + (o.dx || 0), S3C_NEYE + (o.dy || 0), S3C_NZS + 0.06 + (o.dz || 0)], front = saToCam(C, S3C_NX, 1, S3C_NZ)[2] < saToCam(C, S3C_NX, 1, S3C_NZS + 0.2)[2];
    if (front) saChair(ctx, C, S3C_NX, S3C_NZS);
    const seat = saP(C, S3C_NX, 0.47, S3C_NZS - 0.1);
    ctx.save(); ctx.beginPath(); ctx.rect(-50, -50, W + 100, seat[1] + 50); ctx.clip();
    const N = saNoahAt(ctx, C, H[0], H[1], H[2], Math.PI + (o.hd || 0), ex, Lt, t, { arms: false });
    ctx.restore();
    if (!N) return null;
    if (o.desk !== false) { saDesk(ctx, C, S3C_NX, S3C_NZ); s3cNotebookFlat(ctx, C, S3C_NX, S3C_NBZ, o.nb || {}); }
    if (o.before) o.before(ctx);
    if (!front) saChair(ctx, C, S3C_NX, S3C_NZS);
    const st = { H, ex: N.e }, A = { hp: N.hp, s: N.s }, h = 0.765, sides = [];
    for (const [k, sd] of [['L', 1], ['R', -1]]) { const a = o[k]; if (!a) continue;
        const arm = Object.assign({ sd, pose: 'relaxed', roll: 0, pitch: 0.9 }, a, { w: a.w || [S3C_NX - sd * -0.17, h, S3C_NBZ + 0.07] }), sol = sa2ArmSolve(C, S3C_NS, st, A, arm);
        if (arm.pen) { // the pen first, its top under the fingers; the nib drawn again over them
            s3cPenW(ctx, C, sol, arm, 'top'); sa2StuArm(ctx, C, S3C_NS, st, A, arm, Lt, sol); s3cPenW(ctx, C, sol, arm, 'nib'); }
        else sa2StuArm(ctx, C, S3C_NS, st, A, arm, Lt, sol);
        sides.push(sd); }
    if (sides.length) sa2Scoped(ctx, [N.hp[0] - 700 * N.s, N.hp[1] - 300 * N.s, N.hp[0] + 700 * N.s, N.hp[1] + 1000 * N.s], () => cv2Caps(ctx, N.hp[0], N.hp[1], N.s, SA_NOAH, N.e, Lt, t, {}, sides));
    return N;
}
// a ballpoint held in the hand (world): the grip just ahead of the wrist, the nib on (or a lift above) the paper,
// the top over the knuckles; part = 'top' | 'nib' | 'all'
function s3cPenW(ctx, C, sol, arm, part = 'all') {
    const fd = svN([sol.W[0] - sol.E[0], 0, sol.W[2] - sol.E[2]]), G = svA(sol.W, svA(svK(fd, 0.07), [0, 0.012, 0])), lift = arm.lift || 0;
    const tip = [G[0] + fd[0] * 0.045, 0.747 + lift, G[2] + fd[2] * 0.045], dir = svN(svS(G, tip)), top = svA(G, svK(svN(svA(dir, [arm.sd * 0.2 * fd[2], 0.06, -arm.sd * 0.2 * fd[0]])), 0.075));
    const seg = (a, b, cap) => { const p = saP(C, ...a), q = saP(C, ...b); if (p[2] < 0.05 || q[2] < 0.05) return; const w = Math.max(1.4, C.f * 0.0075 / Math.max(0.15, p[2]));
        ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(18,14,16,0.9)'; ctx.lineWidth = w + 1.6; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
        ctx.strokeStyle = '#2a3a7a'; ctx.lineWidth = w; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = w * 0.28; ctx.beginPath(); ctx.moveTo(p[0] - w * 0.2, p[1] - w * 0.15); ctx.lineTo(q[0] - w * 0.2, q[1] - w * 0.15); ctx.stroke();
        if (cap) { ctx.fillStyle = '#c8ccd2'; ctx.beginPath(); ctx.arc(p[0], p[1], w * 0.42, 0, TAU); ctx.fill(); } ctx.restore(); };
    if (part !== 'nib') seg(top, G, false);
    if (part !== 'top') seg(tip, svA(G, svK(dir, -0.012)), true);
    return { tip, G, top };
}
// Noah's face through the classroom section: frightened, the eyes darting, swallows; o merges in
function s3cNoahEx(t, o = {}) {
    const ph = 1.3, gz = saGaze(t, o.gaze || [[0, 0, 0.1]]), sw = o.swallow != null ? saSwallow(t, o.swallow) : { press: 0, neck: 0, pitch: 0 };
    return Object.assign({ browIn: 0.55, browUp: 0.45, fearBrow: 0.3, press: 0.3 + sw.press, neck: sw.neck, pitch: 0.04 + sw.pitch, shoulders: 0.35,
        lookX: gz[0], lookY: gz[1], breath: 0.4 * Math.sin(t * 2.6 + ph), blink: saBlink(t, o.blinks || []), roll: 0.015 * Math.sin(t * 1.1) }, o.ex || {});
}
// the rest of the back of the room behind a camera that looks at him from the front: the class at his sides staring
function s3cBackRow(ctx, C, t, Lt, o = {}) {
    for (const S of SA_CLASS.filter(S => S.r === 3 && S.c !== 2 && saToCam(C, S.X, 1.1, S.Zd + 0.42)[2] > 0.4).sort((a, b) => saToCam(C, b.X, 1, b.Zd)[2] - saToCam(C, a.X, 1, a.Zd)[2])) {
        const b = o.blur ? o.blur(S) : 0, Sx = Object.assign(Object.create(S), { v2: Object.assign({}, S.v2, { t0: S3C.frz + 0.2 + 0.05 * S.c, tHead: S3C.frz + 0.2 + 0.05 * S.c, dur: 0.3 }) });
        s3cBlurBox(ctx, 's3cBR', b, sa2GroupBox(C, S), x => sa2DrawStudentGroup(x, C, Sx, t, Lt, { hard: 0.3 }));
    }
}

// ---------------------------------------------------------------- C3 · 23.913-24.348: his face, close (the band is back)
// 3/4 from his left, his eyes jump from face to face, a swallow; the back wall soft behind him
function s3cCam3(t) { const u = easeOut(clamp((t - S3C.rst) / 0.44), 2), h = saHeart(t); return s3cLook([0.88, 1.22, 4.92 + 0.04 * u], [0.66, 1.19, 5.95], 3500 * (1 + 0.05 * u) * (1 + 0.014 * h), { cy: 700 }); }
shot(S3C.rst, S3C.b15, (ctx, lt, t) => {
    const C = s3cCam3(t), Lt = LT_SA_ANX;
    s3cBlurBg(ctx, 's3cBg', 7, x => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#c8c0b0'; x.fillRect(0, 0, W, H); x.restore(); saClassShell(x, C, t, { sun: 0.7 }); sa2RoomLight(x, C, t, 0.7); });
    const ex = s3cNoahEx(t, { gaze: [[0, -0.5, 0.05], [23.98, 0.55, 0.0], [24.09, -0.2, -0.05], [24.2, 0.35, 0.02], [24.29, -0.1, 0.25]], swallow: 24.02, blinks: [24.15], ex: { wide: 0.25 } });
    s3cNoahSeated(ctx, C, t, Lt, ex, { R: { w: [S3C_NX - 0.1, 0.77, S3C_NBZ + 0.07], pose: 'hold', roll: 0.5, pitch: 0.6, pen: 1 }, L: { w: [S3C_NX + 0.18, 0.766, S3C_NBZ + 0.1], pose: 'relaxed', roll: -0.2, pitch: 1.1 } });
    sa2Falloff(ctx, C, 0.7);
}, { post: (lt, t) => ({ grade: saGradeMix(0.55), vig: 1.0 + 0.25 * saHeart(t), grain: 0.072 }) });

// ---------------------------------------------------------------- C4 · 24.348-26.087: the notebook, from his eyes
// his working, x = 5 circled; the nib trembles on the circle and taps on the poly ticks (every three 16ths); at 25.1
// he goes round the circle again; on 25.75 the pen lifts off, the hand gives up
const S3C_POLY = (() => { const a = []; for (let k = 0; k < 6; k++) a.push(S3C.b15 + k * 3 * BM.s16); return a; })();
function s3cTap(t) { let v = 0; for (const t0 of S3C_POLY) { const u = (t - t0 + 0.06) / 0.12; if (u > 0 && u < 1) v = Math.max(v, Math.sin(u * Math.PI)); } return v; }
function s3cCam4(t) { const u = easeInOut(clamp((t - S3C.b15) / 1.74), 2), h = saHeart(t), d = saDrift(t, 0.004, 5);
    return s3cLook([0.62 + d.x, 1.34 + d.y, 5.71 - 0.02 * u], [0.6, 0.746, 5.46], (1450 + 160 * u) * (1 + 0.014 * h), { cy: 820, roll: -0.04 }); }
// the things on his desk around the notebook: a pencil case, an eraser, a ruler, his phone face down, a pencil
function s3cDeskStuff(ctx, C, t) {
    const h = 0.746, X = S3C_NX;
    saBox(ctx, C, X - 0.32, X - 0.2, h, h + 0.035, 5.21, 5.27, { top: '#3a3a44', front: '#2a2a32', side: '#24242a', back: '#2a2a32' });   // the pencil case's end (zipped)
    saBox(ctx, C, X - 0.3, X - 0.255, h, h + 0.012, 5.58, 5.605, { top: '#f0e8e0', front: '#e09090', side: '#d08080', back: '#e09090' });   // an eraser
    saFill(ctx, C, [[X + 0.235, h + 0.001, 5.22], [X + 0.305, h + 0.001, 5.22], [X + 0.305, h + 0.001, 5.36], [X + 0.235, h + 0.001, 5.36]], '#1a1c22');   // the phone, face down
    saFill(ctx, C, [[X + 0.245, h + 0.002, 5.23], [X + 0.275, h + 0.002, 5.23], [X + 0.275, h + 0.002, 5.26], [X + 0.245, h + 0.002, 5.26]], '#3a3c44');
    saFill(ctx, C, [[X - 0.28, h + 0.001, 5.63], [X + 0.02, h + 0.001, 5.655], [X + 0.02, h + 0.001, 5.672], [X - 0.28, h + 0.001, 5.647]], 'rgba(220,235,255,0.55)');   // a clear ruler
    for (let k = 0; k < 15; k++) { const x = X - 0.27 + k * 0.02, a = saP(C, x, h + 0.002, 5.633 + k * 0.0017), b = saP(C, x, h + 0.002, 5.64 + k * 0.0017 + (k % 5 ? 0 : 0.006)); ctx.strokeStyle = 'rgba(40,50,70,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    { const a = saP(C, X + 0.12, h + 0.004, 5.6), b = saP(C, X + 0.3, h + 0.004, 5.66); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(30,20,10,0.7)'; ctx.lineWidth = C.f * 0.009 / a[2] + 1.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.strokeStyle = '#e0b030'; ctx.lineWidth = C.f * 0.009 / a[2]; ctx.stroke(); }   // a yellow pencil
}
shot(S3C.b15, S3C.b16, (ctx, lt, t) => {
    const C = s3cCam4(t), Lt = LT_SA_SCHOOL, rc = easeInOut(clamp((t - 25.1) / 0.55), 1.6), off = easeInOut(clamp((t - 25.75) / 0.3), 2);
    ctx.fillStyle = '#5a5248'; ctx.fillRect(0, 0, W, H);
    s3cBlurBg(ctx, 's3cFl', 6, x => { saClassShell(x, C, t, { sun: 0.8 }); sa2RoomLight(x, C, t, 0.8); });
    saDesk(ctx, C, S3C_NX, S3C_NZ); sa2DeskSun(ctx, C, S3C_NX, S3C_NZ, 0.8);
    s3cDeskStuff(ctx, C, t); s3cNotebookFlat(ctx, C, S3C_NX, S3C_NBZ, { circle: 1, circle2: rc });
    // the nib follows the second ring while it is drawn, else rests on the circle's right edge
    const cc = [S3C_NX - (0.045 + S3C_NB[2].w * 0.019 * 0.5), S3C_NBZ - 0.15 + 0.02 + 0.08 + 0.011], th = -1.6 + rc * TAU * 1.04;
    const nib = rc > 0 && rc < 1 ? [cc[0] - Math.cos(th) * 0.072, cc[1] + Math.sin(th) * 0.029] : [cc[0] - 0.072, cc[1] + 0.004];
    const wR = [nib[0] - 0.035 + 0.03 * off, 0.765, nib[1] + 0.085 + 0.02 * off];
    // a soft shadow of the hand and forearm on the page (the sun from the left)
    { const a = saP(C, wR[0] + 0.03, 0.747, wR[2] + 0.02), b = saP(C, wR[0] - 0.14, 0.747, wR[2] + 0.26), r = C.f * 0.05 / a[2]; ctx.save(); ctx.filter = `blur(${r * 0.5}px)`; ctx.strokeStyle = 'rgba(50,40,30,0.28)'; ctx.lineCap = 'round'; ctx.lineWidth = r * 1.4; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore(); }
    s3cPovHands(ctx, C, t, Lt, { noL: 1, wR, eR: [wR[0] - 0.13, 0.775, 5.66], lift: 0.004 * s3cTap(t) * (1 - rc * (1 - rc) * 4) + 0.02 * off, tremor: 1.1 + 0.6 * saHeart(t), rollR: 0.55, pitchR: 0.75, rotR: 0.2 });
    sa2Falloff(ctx, C, 0.8);
}, { post: (lt, t) => ({ grade: saGradeMix(0.35), vig: 0.95 + 0.25 * saHeart(t), grain: 0.07 }) });

// ---------------------------------------------------------------- C5 · 26.087-27.826: from the window side, the lips part
// on the lead's notes the mouth opens a little (a breath for the word), nothing comes; again, smaller; a swallow; the
// eyes drop back to the page. Behind him the back row still holds its stare (his imagination keeps them turned)
function s3cCam5(t) { const u = easeInOut(clamp((t - S3C.b16) / 1.74), 2), h = saHeart(t); return s3cLook([0.36 + 0.03 * u, 0.98 + 0.02 * u, 4.86 + 0.08 * u], [0.63, 1.1, 5.93], (1950 + 300 * u) * (1 + 0.012 * h), { cy: 640 }); }
function s3cMouth(t) {   // the mouth: a breath, parting, nothing; a second smaller try; trembling lips
    const o1 = smooth(clamp((t - 26.06) / 0.14)) * (1 - smooth(clamp((t - 26.5) / 0.22))), o2 = smooth(clamp((t - 26.72) / 0.12)) * (1 - smooth(clamp((t - 27.08) / 0.2)));
    return { jaw: 0.36 * o1 + 0.2 * o2 + 0.02 * Math.sin(t * 31) * (o1 + o2), talk: 0.08 * o1, press: 0.35 * (1 - Math.max(o1, o2)) };
}
shot(S3C.b16, S3C.muf, (ctx, lt, t) => {
    const C = s3cCam5(t), Lt = LT_SA_SCHOOL, m = s3cMouth(t);
    ctx.fillStyle = '#c8c0b0'; ctx.fillRect(0, 0, W, H);
    s3cBlurBg(ctx, 's3cBg', 5, x => { saClassShell(x, C, t, { sun: 1 }); sa2RoomLight(x, C, t, 1); s3cBackRow(x, C, t, Lt); });
    const ex = s3cNoahEx(t, { gaze: [[0, 0.35, 0.05], [26.6, 0.1, 0.1], [27.55, 0.2, 0.75]], swallow: 27.2, blinks: [26.45, 27.5], ex: { jaw: m.jaw, talk: m.talk, press: m.press, browUp: 0.5, browIn: 0.6 } });
    const lift = 0.01 * smooth(clamp((t - 26.06) / 0.2)) * (1 - smooth(clamp((t - 27.3) / 0.3)));
    s3cNoahSeated(ctx, C, t, Lt, ex, { R: { w: [S3C_NX - 0.1, 0.77 + lift, S3C_NBZ + 0.07], pose: 'hold', roll: 0.5, pitch: 0.6, pen: 1, lift: 0.004 + lift }, L: { w: [S3C_NX + 0.18, 0.766, S3C_NBZ + 0.1], pose: 'relaxed', roll: -0.2, pitch: 1.1 }, nb: { circle: 1, circle2: 1 } });
    sa2Falloff(ctx, C, 1); sa2SunAir(ctx, C, t, 0.8);
}, { post: (lt, t) => ({ grade: saGradeMix(0.4 + 0.15 * clamp(lt / 1.7)), vig: 0.95 + 0.25 * saHeart(t), grain: 0.07 }) });

// ---------------------------------------------------------------- the muffle (27.826-31.304): under water
// the frame redrawn in thin horizontal strips, each slid sideways on a slow sine (and a faster small one), the whole
// image breathing vertically; k 0..1
function s3cWarp(ctx, t, k, o = {}) {
    if (k < 0.01) return; const c = pooled('s3cWp', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.drawImage(ctx.canvas, 0, 0);
    const st = 2, A = (o.amp ?? 16) * k, sy = 1 + 0.012 * k * Math.sin(t * 2.1);   // 2 px strips: no stair-steps on the hair edges
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let y = 0; y < H; y += st) { const dx = A * Math.sin(y * 0.011 + t * 3.1) + A * 0.35 * Math.sin(y * 0.047 - t * 5.3), ys = H / 2 + (y - H / 2) / sy;
        ctx.drawImage(c, 0, ys, W, st / sy, dx, y, W, st); }
    // the sides fill: a soft copy behind the shifted strips' gaps
    ctx.restore();
}
// ---------------------------------------------------------------- C6 · 27.826-29.565: MUFFLE, the push into his eyes
// from between the turned heads at the front: the room goes soft and swims, the push lands on his eyes on 29.565
function s3cCam6(t) {
    const u = easeInOut(clamp((t - S3C.muf) / 1.74), 2.2), h = saHeart(t), d = saDrift(t, 0.008, 21);
    const pos = svM([0.32, 1.23, 3.9], [0.6, 1.2, 5.28], u), T = [0.655 - 0.01 * u, 1.19 + 0.012 * u, 5.95];
    return s3cLook([pos[0] + d.x * (1 - u), pos[1] + d.y * (1 - u), pos[2]], T, lerp(1500, 3400, Math.pow(u, 1.3)) * (1 + 0.02 * h), { cy: 760, roll: 0.02 * Math.sin(t * 0.9) * (1 - u) });
}
shot(S3C.muf, S3C.b18, (ctx, lt, t) => {
    const C = s3cCam6(t), Lt = LT_SA_ANX, u = clamp(lt / 1.74), bl = 2 + 7 * u;
    ctx.fillStyle = '#8a8478'; ctx.fillRect(0, 0, W, H);
    s3cBlurBg(ctx, 's3cBg', bl, x => { saClassShell(x, C, t, { sun: 0.6 }); sa2RoomLight(x, C, t, 0.6); s3cBackRow(x, C, t, Lt, { blur: () => 0 }); });
    const ex = s3cNoahEx(t, { gaze: [[0, 0.3, 0.05], [28.35, -0.25, 0.02], [28.9, 0.05, 0.0], [29.3, 0.0, -0.02]], blinks: [28.62], ex: { wide: 0.35, browUp: 0.6, browIn: 0.7, fearBrow: 0.45, jaw: 0.06, press: 0.15, breath: 0.7 * Math.sin(t * 4.2) } });
    s3cNoahSeated(ctx, C, t, Lt, ex, { R: { w: [S3C_NX - 0.1, 0.77, S3C_NBZ + 0.07], pose: 'hold', roll: 0.5, pitch: 0.6, pen: 1 }, L: { w: [S3C_NX + 0.18, 0.766, S3C_NBZ + 0.1], pose: 'relaxed', roll: -0.2, pitch: 1.1 }, nb: { circle: 1, circle2: 1 } });
    // the turned heads in front of the lens (their backs, looking at him): huge and soft, sliding out as we pass
    const fg = SA_CLASS.filter(S => !S.empty && S.r >= 1 && S.r <= 2 && saToCam(C, S.X, 1.17, S.Zd + 0.48)[2] > 0.25).sort((a, b) => saToCam(C, b.X, 1, b.Zd)[2] - saToCam(C, a.X, 1, a.Zd)[2]);
    for (const S of fg) { const z = saToCam(C, S.X, 1.17, S.Zd + 0.48)[2], b = clamp(26 / z, 4, 30);
        s3cBlurBox(ctx, 's3cFg', b, s3cTall(sa2GroupBox(C, S), 0.15), x => { const hp = saP(C, S.X, 1.17 - S.slouch * 0.05, S.Zd + 0.48), s = saScaleAt(C, S.X, 1.17, S.Zd + 0.48); s3cBackBust(x, hp[0], hp[1], s, S.P, { turn: 0, pitch: -0.05, lx: 1, t, breath: Math.sin(t * 1.7 + S.seed), rim: Lt.rim, rimK: 0.6 }); }, 0.95); }
    s3cWarp(ctx, t, 0.35 + 0.65 * u, { amp: 14 });
    saTunnel(ctx, 0.35 + 0.4 * u + 0.2 * saHeart(t), { cy: 760, r: 520 - 120 * u, blur: 10 });
}, { post: (lt, t) => ({ grade: saGradeMix(0.7 + 0.3 * clamp(lt / 1.74)), vig: 1.15 + 0.3 * saHeart(t), grain: 0.078 }) });

// ---------------------------------------------------------------- C7 · 29.565-31.304: their stares, stretched and swimming
// back to his eyes' view: a long lens drifting across the turned faces, each face drawn longer than it is and
// swaying; nothing is sharp but the eyes; the heart in the dark
// the long lens slides from face to face: the girl in front of him, then Maya's row, then the boy beyond; each face
// pulled taller than it is and swaying, the eyes locked on him
const S3C_C7K = [[29.565, [0, 1]], [30.2, [1, 1]], [30.85, [0, 1, -0.3]]];   // [t, [row, col, extra x]] the pan's stops
function s3cCam7(t) {
    const h = saHeart(t), d = saDrift(t, 0.006, 31), tg = k => { const S = sa2Seat(k[0] === 0 ? 2 : 1, k[0] === 0 ? 2 : 1); return [S.X + (k[2] || 0), 1.16, S.Zd + 0.48]; };
    const A = [sa2Seat(2, 2), sa2Seat(1, 1), sa2Seat(0, 1)].map(S => [S.X, 1.16, S.Zd + 0.48]);
    const k1 = easeInOut(clamp((t - 30.05) / 0.4), 2.4), k2 = easeInOut(clamp((t - 30.72) / 0.4), 2.4);
    const T = svM(svM(A[0], A[1], k1), A[2], k2), f = lerp(lerp(2900, 4700, k1), 6300, k2);
    return s3cLook([0.58 + d.x, 1.22 + d.y, 5.9], T, f * (1 + 0.03 * h), { cy: 720, roll: 0.035 * Math.sin(t * 1.3) });
}
shot(S3C.b18, S3C.open, (ctx, lt, t) => {
    const C = s3cCam7(t), Lt = LT_SA_ANX, h = saHeart(t);
    ctx.fillStyle = '#6a6862'; ctx.fillRect(0, 0, W, H);
    s3cBlurBg(ctx, 's3cBg', 12, x => { saClassShell(x, C, t, { sun: 0.4 }); sa2RoomLight(x, C, t, 0.4); s3cFrontWall(x, C, t, {}); s3cHale(x, C, t, Lt, { ex: { smile: 0.2, browUp: 0.1 } }); });
    const fz = saToCam(C, ...svA(C.pos, [0, 0, 0]))[2], list = SA_CLASS.filter(S => S.r <= 2 && saToCam(C, S.X, 1, S.Zd + 0.42)[2] > 0.5).sort((a, b) => saToCam(C, b.X, 1, b.Zd)[2] - saToCam(C, a.X, 1, a.Zd)[2]);
    const focus = svL(svS([C.pos[0], C.pos[1], C.pos[2]], [0, 0, 0])) * 0 + Math.hypot(...svS(C.pos, svM(svM([sa2Seat(2, 2).X, 1.16, sa2Seat(2, 2).Zd + 0.48], [sa2Seat(1, 1).X, 1.16, sa2Seat(1, 1).Zd + 0.48], easeInOut(clamp((t - 30.05) / 0.4), 2.4)), [sa2Seat(0, 1).X, 1.16, sa2Seat(0, 1).Zd + 0.48], easeInOut(clamp((t - 30.72) / 0.4), 2.4))));
    for (const S of list) { const z = saToCam(C, S.X, 1.17, S.Zd + 0.48)[2], b = clamp(Math.abs(z - focus) * 7, 0, 14);
        s3cBlurBox(ctx, 's3cSt', b, s3cTall(sa2GroupBox(C, S), 0.45), x => s3cTurned(x, C, S, t, Lt, { hard: 0.8, noArm: 1, stretch: (S, t) => 0.2 + 0.08 * Math.sin(t * 2.3 + S.seed) + 0.08 * h, skew: (S, t) => 0.07 * Math.sin(t * 1.7 + S.seed * 0.3) })); }
    s3cWarp(ctx, t, 1, { amp: 18 });
    saTunnel(ctx, 0.7 + 0.2 * h, { cy: 720, r: 470, blur: 12 });
}, { post: (lt, t) => ({ grade: SA_GRADE.anx, vig: 1.3 + 0.3 * saHeart(t), grain: 0.08 }) });

// ================================================================ C8 · 31.304-33.043: OBJECTIVE, what actually happens
// the same corner the class stared into this morning, now neutral and bright: nobody is looking at him. Half of them
// are elsewhere (a doodle, the window, a whisper about something else, a phone, chewing gum); Maya's hand goes up,
// Ms Hale turns to her with an open hand, Maya answers, Ms Hale nods. Noah at the back, head down over his notebook.
const S3C_OBJ = {   // per seat: the business in the objective view
    '0,0': { act: 'window' }, '0,1': { act: 'doodle', side: -1 }, '0,2': { act: 'phone' }, '0,3': { act: 'chin' },
    '1,0': { act: 'lean' }, '1,1': { act: 'raise', ra: 31.36, rb: 31.98, say: 32.05, look: [-1.85, 1.52, 1.0] }, '1,2': { act: 'whisper', to: [1, 3] }, '1,3': { act: 'listen', to: [1, 2] },
    '2,1': { act: 'book' }, '2,2': { act: 'tap', side: -1 }, '2,3': { act: 'doodle', side: 1 },
    '3,0': { act: 'chin' }, '3,1': { act: 'phone' }, '3,3': { act: 'write', side: -1 },
};
const S3C_OBJC = new Map();
function s3cObjStudent(S) { let Q = S3C_OBJC.get(S); if (Q) return Q; const V = S3C_OBJ[S.r + ',' + S.c] || { act: 'write' };
    Q = Object.create(S); Q.v2 = Object.assign({ t0: 1e4, tHead: 1e4, dur: 0.4, tilt: 0, fl: 'cold' }, V); S3C_OBJC.set(S, Q); return Q; }
// the whole room from a front camera: everyone at their own business, Noah at his desk (o.noah(ctx) draws him)
function s3cObjClass(ctx, C, t, Lt, o = {}) {
    const list = SA_CLASS.slice().sort((a, b) => saToCam(C, b.X, 1, b.Zd)[2] - saToCam(C, a.X, 1, a.Zd)[2]);
    for (const S of list) { const bb = sa2GroupBox(C, S); if (bb[2] < -50 || bb[0] > W + 50 || bb[3] < -50 || bb[1] > H + 50) continue;
        if (S.r === 3 && S.c === 2) { if (o.noah) o.noah(ctx); continue; }
        const Q = S.empty ? S : s3cObjStudent(S), b = o.dof ? o.dof(saToCam(C, S.X, 1.1, S.Zd + 0.3)[2]) : 0;
        if (b < 0.6) sa2Scoped(ctx, bb, () => sa2DrawStudentGroup(ctx, C, Q, t, Lt, o));
        else s3cBlurBox(ctx, 's3cOb', b, bb, x => sa2Scoped(x, bb, () => sa2DrawStudentGroup(x, C, Q, t, Lt, o))); }
}
// over Ms Hale's shoulder at the front (her back soft at the left edge): Maya in the middle of the room, Noah small at
// the back with his head down; the class around them at their own business
// V4 (final QC: the ease ran out 32.83-33.04 and the frame held): part of the move is linear, so the camera still drifts into the cut
function s3cCam8(t) { const v = clamp((t - S3C.open) / 1.74), u = 0.82 * easeInOut(v, 2) + 0.18 * v, d = saDrift(t, 0.004, 41); return s3cLook([-1.5 + 0.06 * u + d.x, 1.7 + d.y, 0.42 + 0.1 * u], [-0.55, 1.12, 3.9], 1300 + 70 * u, { cy: 680 }); }
shot(S3C.open, S3C.b20, (ctx, lt, t) => {
    const C = s3cCam8(t), Lt = LT_SA_SCHOOL, M = sa2Seat(1, 1), call = easeInOut(clamp((t - 31.55) / 0.35), 2), nod = Math.max(0, Math.sin(clamp((t - 32.62) / 0.5) * Math.PI * 2)) + 0.55 * Math.max(0, Math.sin(clamp((t - 32.86) / 0.36) * Math.PI * 2)), lean = Math.sin(Math.PI * clamp((t - 32.55) / 0.6));
    ctx.fillStyle = '#c8c0b0'; ctx.fillRect(0, 0, W, H);
    s3cBlurBg(ctx, 's3cShell', 1.2, x => { saClassShell(x, C, t, { sun: 1 }); sa2RoomLight(x, C, t, 1); });
    const fz = saToCam(C, M.X, 1.1, M.Zd + 0.3)[2];
    s3cObjClass(ctx, C, t, Lt, { dof: z => clamp(Math.abs(1 / z - 1 / fz) * 20, 0, 6), noah: x => s3cNoahSeated(x, C, t, Lt, s3cNoahEx(t, { ex: { pitch: 0.3, lookY: 0.75, browUp: 0.3, browIn: 0.4 }, blinks: [31.9, 32.8] }), { R: { w: [S3C_NX - 0.1, 0.77, S3C_NBZ + 0.07], pose: 'hold', roll: 0.5, pitch: 0.6, pen: 1 }, L: { w: [S3C_NX + 0.18, 0.766, S3C_NBZ + 0.1], pose: 'relaxed', roll: -0.2, pitch: 1.1 }, nb: { circle: 1, circle2: 1 } }) });
    sa2Falloff(ctx, C, 1); sa2SunAir(ctx, C, t, 1);
    // Ms Hale's back, soft in the foreground: she turns her head to Maya as the hand goes up, a nod when she answers
    s3cBlurBg(ctx, 's3cFg', 7, x => {
        const P = S3C_TEACH, hp = saP(C, -1.62, 1.58 - 0.02 * nod, 0.98), s = saScaleAt(C, -1.62, 1.53, 0.98);
        s3cBackBust(x, hp[0], hp[1], s, P, { turn: 0.55 * call + 0.1 + 0.06 * lean, pitch: 0.05 + 0.15 * nod, lx: -1, t, breath: Math.sin(t * 1.5), shift: 0.3 * Math.sin(t * 0.9), rim: Lt.rim, rimK: 0.7 });
    });
}, { post: { grade: SA_GRADE.real, vig: 0.75, grain: 0.06 } });

// ================================================================ C9 · 33.043-33.913: his answer, in her hand, on the board
// from the back of the room past his shoulder: Ms Hale writes Maya's answer under the sum, x = 5, a green tick, steps
// back and turns to the class ("Correct!", a warm open hand toward Maya off screen right). The focus pulls back from the
// board onto the back of his head as it drops to his notebook
// where the nib is along a laid-out string at progress k (0..1 by stroke length): [u, v, lift]; between strokes the
// pen travels lifted from the end of one to the start of the next
function s3cInkPt(L, k) {
    const upto = clamp(k, 0, 1) * L.len; let prev = null;
    for (const st of L.strokes) {
        const s0 = st.S[0];
        if (upto < st.a) { if (!prev) return [s0[0], s0[1], 1]; const g = clamp((upto - (st.a - 0.25)) / 0.25); return [lerp(prev[0], s0[0], g), lerp(prev[1], s0[1], g), Math.sin(g * Math.PI)]; }
        if (upto <= st.a + st.L) { const lim = upto - st.a; let acc = 0;
            for (let i = 1; i < st.S.length; i++) { const a = st.S[i - 1], b = st.S[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc + d >= lim) { const f = d > 0 ? (lim - acc) / d : 0; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), 0]; } acc += d; }
            return [st.S[st.S.length - 1][0], st.S[st.S.length - 1][1], 0]; }
        prev = st.S[st.S.length - 1];
    }
    return prev ? [prev[0], prev[1], 0] : [0, 0, 0];
}
const S3C_W9 = { a0: 33.06, a1: 33.44, k0: 33.475, k1: 33.565, turn: 33.56 };
function s3cAnsAt(t) { return { ans: clamp((t - S3C_W9.a0) / (S3C_W9.a1 - S3C_W9.a0)), tick: clamp((t - S3C_W9.k0) / (S3C_W9.k1 - S3C_W9.k0)) }; }
// the marker's nib in the world at time t (on the answer, travelling to the tick, on the tick, then away)
function s3cNibAt(t) {
    const h = S3C_TH, Y1 = S3C_TY - 0.3, Xa = S3C_TX - 0.04, Xt = Xa - S3C_ANS.w * h - 0.12, z = S3C_WB.z + 0.003, A = s3cAnsAt(t);
    const W = (X1, q) => [X1 - q[0] * h, Y1 - q[1] * h, z + 0.035 * q[2]];
    if (t < S3C_W9.a1) return W(Xa, s3cInkPt(S3C_ANS, A.ans));
    if (t < S3C_W9.k0) { const g = smooth(clamp((t - S3C_W9.a1) / (S3C_W9.k0 - S3C_W9.a1))), a = W(Xa, s3cInkPt(S3C_ANS, 1)), b = W(Xt, s3cInkPt(S3C_TICK, 0)); return [lerp(a[0], b[0], g), lerp(a[1], b[1], g) + 0.03 * Math.sin(g * Math.PI), z + 0.04 * Math.sin(g * Math.PI)]; }
    return W(Xt, s3cInkPt(S3C_TICK, A.tick));
}
function s3cHaleWrite(x, C, t, Lt, o = {}) {
    // she stands at the board's near end (screen left of the sum) and writes away from herself with the screen-right
    // hand; then a step back from the board and the turn to the class, the marker hand opening toward Maya
    const TN = o.turn === undefined ? S3C_W9.turn : o.turn, tn = TN == null ? 0 : easeInOut(clamp((t - TN) / 0.3), 2), lean = o.lean ?? easeInOut(clamp((t - S3C_W9.a0) / 0.5), 2), X = lerp(lerp(0.8, 0.73, lean), 0.86, tn), Z = lerp(0.45, 0.6, tn), open = TN == null ? 0 : easeOut(clamp((t - 33.63) / 0.26), 2);
    const talk = TN != null && (t > 33.6 && t < 33.84) ? Math.max(0, Math.sin((t - 33.6) / 0.24 * Math.PI * 2)) : 0, nod = Math.max(0, Math.sin(clamp((t - 33.78) / 0.3) * Math.PI));
    const ex = { smile: lerp(0.15, 0.5, tn), cheek: 0.3 * tn, browUp: lerp(0.12, 0.36, tn) - 0.08 * talk, browIn: lerp(0.15, 0, tn), talk: 0.7 * talk, jaw: 0.22 * talk, lookX: lerp(-0.9, -0.3, easeOut(clamp((t - S3C_W9.turn + 0.04) / 0.12), 2)), lookY: lerp(0.1, 0.05, tn),
        blink: saBlink(t, o.blinks || [33.58]), roll: lerp(0.03, -0.05, tn), pitch: 0.06 * nod, breath: Math.sin(t * 1.4) * 0.5, still: true };
    const hd = s3cHdFor(C, X, Z, lerp(0.7, 0.12, tn)), nib = saP(C, ...(o.nib ? o.nib(t) : s3cNibAt(t))), drop = TN == null ? 0 : easeInOut(clamp((t - TN - 0.02) / 0.26), 2);
    return s3cFigAt(x, C, X, Z, hd, S3C_TEACH, ex, Lt, t, { fo: { weight: lerp(-0.45, 0.25, tn) + 0.03 * Math.sin(t * 0.9), legs: { L: { th: lerp(0.06, -0.02, tn), kn: lerp(0.12, 0.03, tn), fd: -0.3 }, R: { th: lerp(-0.05, 0.05, tn), kn: lerp(0.02, 0.14, tn), fd: 0.45 } } },
        armsFn: (hp, s, e) => {
            const sw = 8 * Math.sin(t * 1.3);
            // the marker hand (screen right): the wrist below and behind the nib, the fingers up to the board; then
            // down and out toward the class, the marker loose in the fingers
            const wR = [lerp(nib[0] - 95 * s, hp[0] + 420 * s, drop), lerp(nib[1] + 150 * s, hp[1] + 780 * s - sw * s, drop)];
            const elR = [lerp(lerp(hp[0] + 250 * s, wR[0], 0.45) - 30 * s, hp[0] + 360 * s, drop), lerp(Math.max(lerp(hp[1] + 380 * s, wR[1], 0.5), hp[1] + 420 * s) + 210 * s, hp[1] + 900 * s, drop)];
            const wL = [hp[0] - 240 * s, hp[1] + 1005 * s + sw * s * 0.5];
            return { R: { w: wR, elbow: elR, hand: { pose: 'pinch', roll: lerp(0.4, 1.9, drop), pitch: lerp(0.2, 0.5, drop) }, handRot: lerp(0.85, 0.9, drop) },
                     L: { w: wL, elbow: [hp[0] - 330 * s, hp[1] + 740 * s], hand: { pose: 'relaxed', roll: 1.3, pitch: 0 }, handRot: -0.1 } }; },
        after: (hp, s, e, out) => { const R = out.R; if (!(R && R.hand && R.hand.tips)) return; const a = R.hand.tips[0], b = R.hand.thumbTip || a, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
            if (drop < 0.5) { const d = [nib[0] - m[0], nib[1] - m[1]], len = clamp(Math.hypot(d[0], d[1]) / 0.45, 70 * s, 175 * s); s3cMarker(x, m[0], m[1], Math.atan2(d[1], d[0]), len, 22 * s); }
            else { const d = [m[0] - R.wr[0], m[1] - R.wr[1]]; s3cMarker(x, m[0], m[1], Math.atan2(d[1], d[0]) + 0.9, 120 * s, 22 * s); } } });
}
// Noah from behind, at his desk (the class's back-view drawing with his hair, his hoodie)
const S3C_NBK = { X: S3C_NX, Zd: S3C_NZ, P: SA_NOAH, seed: 317, r: 3, c: 2, desk: 1, lean: 0.03, slouch: 0.45, v2: { act: 'write' } };
function s3cDof(ctx, key, b, fn, bb) { if (b < 0.5) fn(ctx); else s3cBlurBox(ctx, key, b, bb, fn); }
function s3cCam9(t) { const u = easeInOut(clamp((t - S3C.b20) / 0.87), 2), d = saDrift(t, 0.003, 17); return s3cLook([0.85 + d.x, 1.36 + d.y, 7.2 - 0.06 * u], [0.15, 1.36, 0], 2750 + 160 * u, { cy: 720 }); }
shot(S3C.b20, 33.9131, (ctx, lt, t) => {
    const C = s3cCam9(t), Lt = LT_SA_SCHOOL, A = s3cAnsAt(t), rack = easeInOut(clamp((t - 33.66) / 0.22), 2), down = easeInOut(clamp((t - 33.62) / 0.26), 2);
    const zB = saToCam(C, 0.1, 1.4, 0.02)[2], zN = saToCam(C, S3C_NX, 1.15, S3C_NZS)[2], fz = 1 / lerp(1 / zB, 1 / zN, rack);
    const blurAt = z => clamp(C.f * Math.abs(1 / fz - 1 / z) * 0.011, 0, 16);
    s3cRoomFront(ctx, C, t, { sun: 1, ans: A.ans, tick: A.tick, bgBlur: blurAt(zB), inShell: x => { saTeacherDesk(x, C, t); s3cHaleWrite(x, C, t, Lt); } }, x => {
        s3cBackClass(x, C, t, Lt, { only: S => !S.empty, blur: S => blurAt(saToCam(C, S.X, 1.1, S.Zd + 0.42)[2]), lx: -1 });
        s3cDof(x, 's3cNb', blurAt(zN), y => s3cBackStudent(y, C, S3C_NBK, t, Lt, { lx: -1, turn: () => -0.12 + 0.06 * down, pitch: () => lerp(0.12, 0.5, down) }), s3cTall(sa2GroupBox(C, S3C_NBK), 0.1));
    });
}, { post: { grade: SA_GRADE.real, vig: 0.8, grain: 0.062 } });

// ================================================================ C10 · 33.913-34.783: he closes the notebook
// low across his desk from the front (his face above, the notebook below): x = 5 circled; he puts the pen down, takes
// the page's edge and, on the gated stutter, slaps the notebook shut; the cover bounces on the stutter, his flat hand
// holds it down; a breath out, the eyes stay down
const S3C_FL = { lift: 34.2, slam: 34.338, shut: 34.39 };
function s3cFlipAt(t) {
    if (t < S3C_FL.lift) return 0;
    if (t < S3C_FL.slam) return 0.34 * Math.PI * easeInOut(clamp((t - S3C_FL.lift) / (S3C_FL.slam - S3C_FL.lift)), 2);
    if (t < S3C_FL.shut) return lerp(0.34 * Math.PI, Math.PI, easeIn(clamp((t - S3C_FL.slam) / (S3C_FL.shut - S3C_FL.slam)), 2));
    const u = t - S3C_FL.shut; return Math.PI - 0.09 * Math.abs(Math.sin(u / BM.s16 * Math.PI)) * Math.exp(-u / 0.12);
}
// a point on the right half of the notebook (u across from the spine, v down the page) folded by fl (as s3cNotebookFlat)
function s3cPageW(u, v, fl, e = 0) { const a = 0.06, ca = Math.cos(a), sa = Math.sin(a), uc = u * Math.cos(fl), up = u * Math.sin(fl); return [S3C_NX - uc * ca + v * sa, 0.746 + up + e, S3C_NBZ + uc * sa + v * ca]; }
function s3cCam10(t) { const sl = easeOut(clamp((t - S3C_FL.shut) / 0.05), 2) * (1 - easeInOut(clamp((t - S3C_FL.shut - 0.05) / 0.35), 2)), u = clamp((t - S3C.b20 - 0.87) / 0.87), d = saDrift(t, 0.003, 23);
    return s3cLook([0.6 + d.x, 0.9 + d.y + 0.003 * sl, 4.6], [0.64, 0.98 - 0.004 * sl, 5.8], 1600 * (1 + 0.025 * u + 0.03 * sl), { cy: 760, roll: 0.006 * sl }); }
shot(33.9131, S3C.end, (ctx, lt, t) => {
    const C = s3cCam10(t), Lt = LT_SA_SCHOOL, fl = s3cFlipAt(t), hw = 0.21, X = S3C_NX, h = 0.765;
    const reach = easeInOut(clamp((t - 34.1) / 0.1), 2), press = easeOut(clamp((t - S3C_FL.shut) / 0.08), 2), sigh = smooth(clamp((t - 34.44) / 0.3));
    ctx.fillStyle = '#c8c0b0'; ctx.fillRect(0, 0, W, H);
    s3cBlurBg(ctx, 's3cBg', 6, x => { saClassShell(x, C, t, { sun: 1 }); sa2RoomLight(x, C, t, 1); });
    // the right wrist (the pen still in the fingers): on the circle, to the page's free edge, riding it up and over,
    // then down on the closed cover; the left hand holds the notebook's near corner
    const W0 = [X - 0.1, 0.77, S3C_NBZ + 0.07], edge = s3cPageW(hw * 0.94, 0.07, fl), We = [edge[0] + 0.01, edge[1] + 0.022, edge[2] + 0.075];
    const cv = s3cPageW(hw * 0.55, 0.06, Math.PI), Wc = [cv[0] - 0.01, 0.778, cv[2] + 0.08];
    let wR = svM(W0, We, reach); if (t >= S3C_FL.shut) wR = svM(We, Wc, press);
    const ex = s3cNoahEx(t, { gaze: [[0, 0.05, 1.1], [34.06, -0.25, 1.15], [34.2, 0.15, 1.05], [34.5, 0.3, 1.2]], blinks: [33.98, S3C_FL.shut - 0.02], ex: { open: 0.68 - 0.06 * sigh, pitch: 0.3 + 0.06 * sigh, browIn: 0.6, browUp: 0.38 - 0.1 * sigh, fearBrow: 0.2, press: 0.45 + 0.15 * press - 0.2 * sigh, shoulders: 0.35 - 0.2 * sigh, jaw: 0.05 * sigh, squint: 0.1 + 0.05 * press } });
    s3cNoahSeated(ctx, C, t, Lt, ex, {
        nb: { circle: 1, circle2: 1, flip: fl },
        R: { w: wR, pose: 'hold', roll: 0.5, pitch: lerp(0.6, 0.85, reach), pen: 1, lift: Math.max(0.004, wR[1] - 0.766) + 0.002 * saTremor(t, 1, 3).y },
        L: { w: [X + 0.2, h, S3C_NBZ + 0.24], pose: 'relaxed', roll: -0.15, pitch: 1.0 } });
    sa2Falloff(ctx, C, 1);
}, { post: (lt, t) => ({ grade: saGradeMix(0.25), vig: 0.9, grain: 0.066 }) });

// ================================================================ R · 55.652-57.391: THE REVEAL (what really happened that morning)
// the opening's door moment again, objectively, from the back of the room (the class seen from behind: the rig draws no
// backs of whole figures, so the camera stands where the faces are away from us): on the section's kick the door opens,
// Noah slips in with his head down, his fist on the strap, and walks up the side aisle toward us. Three of them look up
// for a moment (a cheek turning to the door) and go straight back to their own things; one doesn't look at all. Ms Hale
// keeps writing the sum on the board. Halfway he risks a look up at the class: nobody is looking at him
const S3C_RV = { door: S3C.rv0, in: 55.72, look: 56.84 };
const S3C_GLANCE = { '2,3': [55.8, 56.16, -0.9], '1,3': [55.74, 56.3, -0.85], '0,2': [55.95, 56.42, -0.82] };   // [up, back down, turn]
// Noah walking (whole figure) at X, Z with heading hd: the V2 gait, pack and strap fist (sa2cNoahWalk, placed anywhere)
function s3cNoahWalk(ctx, C, t, X0, Z, hd, ex, Lt) {
    const P = SA_NOAH, g = sa2cGait(t), X = X0 + 0.018 * g.lat, Wl = saWalkLegs(t, SA2C_T0, { amp: 0.92 });
    const e = Object.assign({ breath: 0.25 * g.h, roll: 0.022 * g.latF + 0.008 * g.hit, bodyYaw: 0.07 * g.yawB, yaw: -0.03 * g.yawB }, ex);
    e.pitch = (ex.pitch || 0) + 0.025 * g.hit - 0.01 * g.h;
    const ft = saP(C, X, 0, Z), ey = saP(C, X, 1.6 - 0.017 * g.h, Z); if (ft[2] < 0.25) return null;
    const hc = saHead(C.pos[0] - X, C.pos[2] - Z), rel = -saWrap(hd - hc) * 0.85;
    e.yaw = clamp(rel + (e.yaw || 0), -0.5, 0.5);
    const fo = { bodyYaw: clamp(rel * 0.9 + e.bodyYaw, -0.6, 0.6), legs: Wl.legs, weight: Wl.weight * 0.8, hipX: 10 * g.lat, ex: e };
    const S = cvFig2Solve(P, fo), s = (ft[1] - ey[1]) / S.low, fx = ft[0] + g.lat * 6 * s, fy = ft[1], hp = [fx, fy - S.low * s];
    e.bodyYaw = S.by;
    const sw = g.arm, sk = cv2Socket(hp[0], hp[1], s, P, e, { kind: S.G.kind }, -1);
    fo.arms = { L: { w: [sk[0] - (14 - 14 * sw) * s, sk[1] + (905 - 90 * Math.max(0, sw) - 30 * Math.max(0, -sw)) * s], elbow: [sk[0] - (40 - 12 * sw) * s, sk[1] + (480 - 30 * Math.max(0, sw)) * s], handFn: sa2cHandFn(P.skin, Lt, { pose: SA2C_HANG, roll: 1.5 - 0.15 * sw, pitch: 0.2 * sw, size: 1.08, bend: 0.1 }) }, R: false };
    ctx.save(); ctx.translate((g.latF - g.lat) * 14 * s, g.packD * 16 * s); saPackTop(ctx, hp[0], hp[1], s, P, e, Lt, { kind: S.G.kind }); ctx.restore();
    const out = {}; fo.out = out; cvFig2(ctx, fx, fy, s, P, fo, Lt, t);
    saStraps(ctx, hp[0], hp[1], s, P, e, Lt, t, { kind: S.G.kind, pull: { L: 0.15 + 0.35 * clamp(g.packD), R: 0 } }, [-1]);
    sa2cNoahGrip(ctx, hp, s, e, Lt, t, { kind: S.G.kind, sq: 0.6, pull: 4 + 14 * clamp(g.packD) });
    return { s, e, hp, out };
}
function s3cNoahPath(t) {   // in at the door, a half step to clear the swinging leaf, then up the side aisle toward the back
    const u = Math.max(0, t - S3C_RV.in), Z = 0.05 + 1.12 * u - 0.12 * (1 - Math.exp(-u / 0.25)), X = lerp(3.48, 3.02, smooth(clamp(u / 0.7)));
    return { X, Z, hd: saHead(lerp(-0.6, -0.08, smooth(clamp(u / 0.7))), 1) };
}
// the class from behind and Noah walking among them (far to near), the room, Ms Hale writing the sum's start
function s3cRevealScene(ctx, C, t, Lt, o = {}) {
    const N = s3cNoahPath(t), eq = lerp(0.1, 0.52, clamp((t - S3C.rv0) / 1.74));
    const nibEq = tt => { const q = s3cInkPt(S3C_EQ, lerp(0.1, 0.52, clamp((tt - S3C.rv0) / 1.74))); return [S3C_TX - q[0] * S3C_TH, S3C_TY - q[1] * S3C_TH, S3C_WB.z + 0.003 + 0.035 * q[2]]; };
    s3cRoomFront(ctx, C, t, { sun: 1, door: o.door, eq, bgBlur: o.bgBlur || 0, inShell: o.bgBlur ? x => { saTeacherDesk(x, C, t); s3cHaleWrite(x, C, t, Lt, { turn: null, lean: 0.3 + 0.2 * Math.sin(t * 0.8), nib: nibEq, blinks: [56.2, 57.05] }); } : null }, x => {
        if (!o.bgBlur) { saTeacherDesk(x, C, t); s3cHaleWrite(x, C, t, Lt, { turn: null, lean: 0.3 + 0.2 * Math.sin(t * 0.8), nib: nibEq, blinks: [56.2, 57.05] }); }
        const items = SA_CLASS.map(S => ({ z: saToCam(C, S.X, 1.1, S.Zd + 0.42)[2], S })).filter(q => q.z > 0.3);
        items.push({ z: saToCam(C, N.X, 1.1, N.Z)[2], noah: 1 });
        items.sort((a, b) => b.z - a.z);
        for (const q of items) {
            if (q.noah) { if (t < S3C_RV.in) continue;
                const lk = smooth(clamp((t - S3C_RV.look) / 0.1)) * (1 - smooth(clamp((t - S3C_RV.look - 0.42) / 0.16))), sweep = smooth(clamp((t - S3C_RV.look - 0.12) / 0.22));
                const ex = { browIn: 0.45, browUp: 0.3 + 0.15 * lk, press: 0.35, shoulders: 0.3, open: lerp(0.75, 1, lk), pitch: lerp(0.18, 0.04, lk), lookX: lerp(0.05, lerp(-0.35, 0.3, sweep), lk), lookY: lerp(1.0, -0.05, lk), blink: saBlink(t, [55.9, S3C_RV.look - 0.06, 57.12]) };
                // the doorway: until he is clear of the wall, only the opening (and the floor in front) shows him
                const clipK = N.Z < 0.3; if (clipK) { x.save(); const D = SA_DOOR; x.beginPath(); saPath(x, C, [[D.xa, -0.05, 0.01], [D.xb, -0.05, 0.01], [D.xb, D.h, 0.01], [D.xa, D.h, 0.01]]); const f0 = saP(C, D.xa, 0, 1.5), f1 = saP(C, D.xb, 0, 1.5); x.rect(Math.min(f0[0], f1[0]) - 200, Math.max(f0[1], f1[1]) - 10, Math.abs(f1[0] - f0[0]) + 400, H); x.clip(); }
                s3cNoahWalk(x, C, t, N.X, N.Z, N.hd, ex, Lt);
                if (clipK) x.restore();
                continue; }
            const S = q.S, G = S3C_GLANCE[S.r + ',' + S.c];
            const gk = G ? easeOut(clamp((t - G[0]) / 0.12), 2) * (1 - easeInOut(clamp((t - G[1]) / 0.26), 2)) : 0;
            const busy = S.act === 'phone' || S.act === 'write' ? 0.6 : (S.act === 'board' ? 0.12 : 0.35);
            const b = o.dof ? o.dof(q.z) : 0;
            s3cDof(x, 's3cRv', b, y => s3cBackStudent(y, C, S, t, Lt, { lx: -1, turn: () => (G ? G[2] : 0) * gk + 0.03 * Math.sin(t * 0.7 + S.seed), pitch: () => lerp(busy, 0.02, gk) }), s3cTall(sa2GroupBox(C, S), 0.1));
        }
    });
}
// the door: open on the section's kick, a small bounce off the stop, then its closer eases it shut behind him
function s3cDoorAt(t) { const a = 1.35 * easeOut(clamp((t - S3C_RV.door) / 0.22), 2.4) + 0.03 * Math.sin(clamp((t - S3C_RV.door - 0.22) / 0.5) * Math.PI) * Math.exp(-(t - S3C_RV.door) / 0.6);
    return a * (1 - 0.92 * easeInOut(clamp((t - 56.35) / 1.0), 2)); }
// R1 55.652-56.522: wide from the back of the room: the door, Ms Hale at the board, the class's backs; the glances
function s3cCamR(t) { const u = easeInOut(clamp((t - S3C.rv0) / 0.87), 2), d = saDrift(t, 0.004, 29);
    return s3cLook([1.7 + d.x - 0.05 * u, 1.65 + d.y, 6.9 - 0.12 * u], [lerp(2.0, 2.1, u), 1.15, 0.2 + 0.2 * u], 1500 + 80 * u, { cy: 720 }); }
shot(S3C.rv0, 56.5217, (ctx, lt, t) => {
    const C = s3cCamR(t);
    s3cRevealScene(ctx, C, t, LT_SA_SCHOOL, { door: s3cDoorAt(t), dof: z => z < 1.6 ? clamp((1.6 - z) * 6, 0, 7) : 0 });
}, { post: { grade: SA_GRADE.real, vig: 0.78, grain: 0.062 } });
// R2 56.522-57.391: down the side aisle: he comes toward us past the backs of the c3 column, all at their own business;
// he risks a look up at them (56.42+): nobody is looking. Ms Hale soft at the board, still writing; the door swings shut
function s3cCamR2(t) { const u = easeInOut(clamp((t - 56.5217) / 0.87), 2), d = saDrift(t, 0.004, 31), N = s3cNoahPath(t);
    return s3cLook([2.55 + d.x, 1.5 + d.y, 5.6 - 0.08 * u], [lerp(2.02, 2.12, u) + 0.1 * (N.Z - 1.3), 1.3, 0.6], 1500 + 120 * u, { cy: 700 }); }
shot(56.5217, S3C.rv1, (ctx, lt, t) => {
    const C = s3cCamR2(t), N = s3cNoahPath(t), fz = saToCam(C, N.X, 1.4, N.Z)[2];
    s3cRevealScene(ctx, C, t, LT_SA_SCHOOL, { door: s3cDoorAt(t), bgBlur: 2.2, dof: z => clamp(C.f * Math.abs(1 / fz - 1 / z) * 0.006, 0, 9) });
}, { post: { grade: SA_GRADE.real, vig: 0.8, grain: 0.062 } });
