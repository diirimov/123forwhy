// ============================================================================
// WHAT SOCIAL ANXIETY FEELS LIKE · V3 fork E: the NIGHT (45.217-55.652) and the END (57.391-60.870).
// The same bedroom as the morning (saBedroom, relit): 2:47 a.m., moonlight through the window falling across the bed in
// four pane-shaped patches, the sheer breathing in a draft, dust in the shafts; the phone is the only warm-white light
// and it lights his face from below. He lies on his back under the duvet in a grey tee, the phone held up over his
// chest in both hands. The day replays in his head on the music's memory cues (cold, rippled, pushed into the worst
// part); he types a first message to Lily and deletes it letter by letter; on the STOP the phone goes face down and
// the light dies. After the reveal (fork C) the same room at dawn, then a time-lapse on the band's stutter into the
// morning sun, and the final hit is his hand on the classroom door lever again: the last frame flows into frame 0.
// All globals are prefixed s3e. Read-only use of: saBedroom, SA_PANES, SA_SUN_D, saSunCast (sa_bedroom.js), the
// door shot at t = 0 (sa2a.js, via its registered shot), saReplay/saShotAt/saHeart (sa2_shared.js), the face rig.
// ============================================================================
'use strict';
// ---------------------------------------------------------------- the night's clock (the cuts, on the music)
const S3E_T = { n1: 45.2174, n2: 46.9565, m1: 48.2609, n3: 48.6957, m2: 49.5652, n4: 50.0, m3: 50.4348, m4: 50.8696, n5: 51.3043, n6: 52.1739,
    n7: 53.9130, n8: 54.3478, n9: 55.0, stop: 55.2174, reveal: 55.6522, e1: 57.3913, stut: 58.6957, e2: 59.1304, end: 60.8696 };
// the memories: t = the frame of the film replayed (once the scene that owns it exists), dev = a time in the opening
// used until then; fx, fy the point the memory pushes into; z0 -> z1 the push; sp the playback speed (slowed: it
// keeps moving, like something remembered); the integrator retunes these after forks B, C and D land.
const s3eMEM = {
    corridor: { t: 20.60, dev: 13.75, fx: 620, fy: 700, z0: 1.12, z1: 1.34, sp: 0.35 },   // the giggle (48.261): the hallway laugh
    classStare: { t: 23.50, dev: 2.95, fx: 540, fy: 760, z0: 1.06, z1: 1.26, sp: 0.3 },  // the muffle dip (49.565): every head turned on him
    lunchTurn: { t: 43.635, dev: 4.90, fx: 540, fy: 780, z0: 1.1, z1: 1.3, sp: 0.3 },    // the lunch recall (50.435): he turns away from the table (V4: D6/D7 re-timed, 43.20 -> 43.635)
    mirror: { t: 10.45, dev: 10.45, fx: 540, fy: 620, z0: 1.16, z1: 1.36, sp: 0.4 },     // 50.870: his own practised smile
};
// the source time of a memory: its own frame once a shot covers it, else the stand-in from the opening
function s3eMemT(m, dt) { const sh = saShotAt(m.t); const ok = sh && m.t < sh.b - 1e-6 && sh.a < S3E_T.n1 - 0.01; return (ok ? m.t : m.dev) + dt * m.sp; }
// ---------------------------------------------------------------- him at night, the light
const S3E_P = Object.assign({}, SA_NOAH, { top: 'tee', topCol: '#d4d3cf', hoodCol: '#d4d3cf', sleeveCol: '#d4d3cf', name: 'NoahNight', straps: false, bags: 0.95 });
const LT_S3E = { x: -0.12, key: '#e2e8ff', amb: '#1a2040', rim: '#a8bcff', rimK: 0.7, k: 0.85 };
const S3E_EYE = [-1.24, 0.79, 3.98];   // his eye point lying on the pillow (between the eyes), world metres
const S3E_TOPGRADE = { lit: '#4a5888', dark: '#1a2040' };
const S3E_DARKGRADE = { lit: '#2c3660', dark: '#0e1228' };   // the phone face down: only the moon   // the grade's colours when the window is off-frame (from the ceiling)
// the digital clock beside the bed: what it reads (the night moves on between the shots)
function s3eClockStr(t) {
    if (t < 49.6) return '2:47'; if (t < 53.9) return '3:12'; if (t < S3E_T.e1) return '3:58';
    if (t < S3E_T.stut) return '4:12';
    const L = ['4:12', '4:37', '5:03', '5:29', '5:54', '6:20', '6:46', '7:12', '7:38'], k = Math.floor((t - S3E_T.stut) / 0.05435);
    return L[Math.min(L.length - 1, Math.max(0, k))];
}
// ---------------------------------------------------------------- the nightstand (beside the bed's head, under the window)
const S3E_NS = { x0: -0.86, x1: -0.42, z0: 3.9, z1: 4.32, h: 0.52 };
function s3eNightstand(ctx, C, t) {
    const N = S3E_NS;
    saBox(ctx, C, N.x0, N.x1, 0, N.h - 0.03, N.z0, N.z1, { top: '#8a6a4c', front: '#7a5a3e', side: '#6a4c32', back: '#7a5a3e' });
    saBox(ctx, C, N.x0 - 0.01, N.x1 + 0.01, N.h - 0.03, N.h, N.z0 - 0.01, N.z1 + 0.01, { top: '#a07c58', front: '#8a6a4a', side: '#7a5c40' });
    // the drawer front and its knob (on the side facing the room, -z)
    if (saPath(ctx, C, [[N.x0 + 0.03, 0.26, N.z0 - 0.002], [N.x1 - 0.03, 0.26, N.z0 - 0.002], [N.x1 - 0.03, 0.44, N.z0 - 0.002], [N.x0 + 0.03, 0.44, N.z0 - 0.002]])) { ctx.strokeStyle = 'rgba(40,24,12,0.55)'; ctx.lineWidth = 1.4; ctx.stroke(); }
    { const k = saP(C, (N.x0 + N.x1) / 2, 0.35, N.z0 - 0.01); if (k[2] > 0.1) { const r = Math.max(1.5, C.f * 0.012 / k[2]); ctx.fillStyle = '#c8a878'; ellipse(ctx, k[0], k[1], r, r); ctx.fill(); } }
    const T = N.h + 0.001;
    // books under the clock, a glass of water, the charger cable running off the back edge toward the bed
    saBox(ctx, C, N.x0 + 0.06, N.x0 + 0.28, T, T + 0.035, N.z0 + 0.05, N.z0 + 0.3, { top: '#3a5a7a', front: '#e8e0d0', side: '#2a4a68' });
    saBox(ctx, C, N.x0 + 0.07, N.x0 + 0.26, T + 0.035, T + 0.06, N.z0 + 0.07, N.z0 + 0.28, { top: '#8a3a32', front: '#e8e0d0', side: '#6a2a24' });
    { const g = saP(C, N.x1 - 0.1, T, N.z1 - 0.1), g2 = saP(C, N.x1 - 0.1, T + 0.12, N.z1 - 0.1); if (g[2] > 0.1) { const r = C.f * 0.035 / g[2];
        ctx.fillStyle = 'rgba(210,225,240,0.35)'; ctx.beginPath(); ctx.moveTo(g[0] - r, g[1]); ctx.lineTo(g2[0] - r * 1.1, g2[1]); ctx.lineTo(g2[0] + r * 1.1, g2[1]); ctx.lineTo(g[0] + r, g[1]); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(240,248,255,0.55)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = 'rgba(160,190,220,0.35)'; ellipse(ctx, g2[0], (g2[1] * 0.4 + g[1] * 0.6), r * 1.02, r * 0.3); ctx.fill(); ctx.beginPath(); ctx.ellipse(g2[0], g2[1], r * 1.1, r * 0.32, 0, 0, TAU); ctx.stroke(); } }
    { const a = saP(C, N.x0 + 0.02, T + 0.002, N.z1 - 0.04), m = saP(C, N.x0 - 0.12, 0.62, N.z1 - 0.02), b = saP(C, -1.0, 0.64, 3.86); if (a[2] > 0.1 && b[2] > 0.1) {
        ctx.strokeStyle = '#e8e8e4'; ctx.lineWidth = Math.max(1.2, C.f * 0.005 / a[2]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.stroke(); } }
    // the clock: a small dark block with its display tilted back toward the bed and up
    saBox(ctx, C, N.x0 + 0.1, N.x0 + 0.23, T + 0.06, T + 0.075, N.z0 + 0.125, N.z0 + 0.2, { top: '#1e1e22', front: '#16161a', side: '#111114', back: '#16161a' });
    saBox(ctx, C, N.x0 + 0.1, N.x0 + 0.23, T + 0.075, T + 0.11, N.z0 + 0.168, N.z0 + 0.2, { top: '#1e1e22', front: '#16161a', side: '#111114', back: '#16161a' });
    for (const sx of [N.x0 + 0.1, N.x0 + 0.23]) saFill(ctx, C, [[sx, T + 0.075, N.z0 + 0.125], [sx, T + 0.075, N.z0 + 0.168], [sx, T + 0.11, N.z0 + 0.168]], '#111114');
    saFill(ctx, C, [[N.x0 + 0.1, T + 0.075, N.z0 + 0.125], [N.x0 + 0.23, T + 0.075, N.z0 + 0.125], [N.x0 + 0.23, T + 0.11, N.z0 + 0.168], [N.x0 + 0.1, T + 0.11, N.z0 + 0.168]], '#1a1a1e');
}
// the clock's display corners (world): tilted toward the bed (-x) and up, on the block's bed-side top edge
function s3eClockFace() { const N = S3E_NS, T = S3E_NS.h + 0.001; return [[N.x0 + 0.106, T + 0.107, N.z0 + 0.166], [N.x0 + 0.224, T + 0.107, N.z0 + 0.166], [N.x0 + 0.224, T + 0.078, N.z0 + 0.13], [N.x0 + 0.106, T + 0.078, N.z0 + 0.13]]; }
// the digits (emissive, drawn after the grade): an affine map from the display's local box (0..180 x 0..60) to the screen
function s3eClockDigits(ctx, C, t, a = 1) {
    const F = s3eClockFace().map(p => saP(C, ...p)); if (F.some(p => p[2] < 0.08)) return;
    const str = s3eClockStr(t), [p0, p1, , p3] = F;
    ctx.save(); ctx.setTransform(ctx.getTransform().multiply(new DOMMatrix([(p1[0] - p0[0]) / 180, (p1[1] - p0[1]) / 180, (p3[0] - p0[0]) / 60, (p3[1] - p0[1]) / 60, p0[0], p0[1]])));
    ctx.fillStyle = '#0a0606'; ctx.fillRect(4, 4, 172, 52);
    ctx.font = '700 46px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = `rgba(255,90,60,${0.9 * a})`; ctx.shadowBlur = 14; ctx.fillStyle = `rgba(255,96,70,${a})`; ctx.fillText(str, 90, 32); ctx.shadowBlur = 0;
    ctx.restore();
    // its glow on the nightstand top and the wall
    const c = saP(C, S3E_NS.x0 + 0.165, S3E_NS.h + 0.085, S3E_NS.z0 + 0.12); if (c[2] > 0.1) { const r = C.f * 0.32 / c[2]; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, c[0], c[1], 1, r, [[0, `rgba(255,80,50,${0.22 * a})`], [1, 'rgba(255,80,50,0)']]); ctx.fillRect(c[0] - r, c[1] - r, 2 * r, 2 * r); ctx.restore(); }
}
// ---------------------------------------------------------------- the night outside (emissive, in the four panes)
function s3eWindowNight(ctx, C, t, dawn = 0) {
    if (C.pitch < -1.15) return;   // looking straight down: the window is behind the top of the frame
    const Z = SA_BED.z1 - 0.002, P = (x, y) => saP(C, x, y, Z + 7);
    ctx.save();
    ctx.beginPath(); let any = false; for (const pn of SA_PANES) { const q = pn.map(p => saP(C, p[0], p[1], Z)); if (q.some(v => v[2] < 0.06)) continue; any = true; q.forEach((v, i) => i ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1])); ctx.closePath(); }
    if (!any) { ctx.restore(); return; } ctx.clip();
    const top = P(0, 5), hor = P(0, 0.6);
    ctx.fillStyle = lg(ctx, 0, top[1], 0, hor[1], [[0, col(mix('#060b22', '#5a6a8e', dawn))], [0.6, col(mix('#14204a', '#9aa6c0', dawn))], [1, col(mix('#2a3466', '#e0c8b0', dawn))]]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
    // stars (fading at dawn), the moon with its halo, thin cloud bands across it
    const r = rngFrom(4471); ctx.fillStyle = '#e8eeff'; for (let k = 0; k < 70; k++) { const p = P(-6 + r() * 12, 1.6 + r() * 4.5), tw = 0.55 + 0.45 * Math.sin(t * (1.5 + r() * 2) + k), a = (0.35 + 0.5 * r()) * tw * (1 - dawn); if (a < 0.02) continue; ctx.globalAlpha = a; ellipse(ctx, p[0], p[1], 1.1 + r(), 1.1 + r()); ctx.fill(); } ctx.globalAlpha = 1;
    const m = P(1.4, 3.3), mr = Math.max(6, C.f * 0.24 / Math.max(0.3, m[2]));
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, m[0], m[1], mr * 0.8, mr * 7, [[0, `rgba(190,205,255,${0.45 * (1 - dawn)})`], [1, 'rgba(190,205,255,0)']]); ctx.fillRect(m[0] - mr * 7, m[1] - mr * 7, mr * 14, mr * 14); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = rg(ctx, m[0] - mr * 0.3, m[1] - mr * 0.3, 1, mr, [[0, '#fbfcff'], [0.7, '#e4eaf8'], [1, '#c8d2ea']]); ctx.globalAlpha = 1 - 0.7 * dawn; ellipse(ctx, m[0], m[1], mr, mr); ctx.fill();
    ctx.fillStyle = 'rgba(150,160,190,0.35)'; for (const [dx, dy, rr] of [[-0.3, -0.2, 0.22], [0.25, 0.3, 0.16], [0.1, -0.35, 0.1]]) { ellipse(ctx, m[0] + dx * mr, m[1] + dy * mr, rr * mr, rr * mr * 0.8); ctx.fill(); } ctx.globalAlpha = 1;
    for (let k = 0; k < 3; k++) { const y = 2.6 + k * 0.55, a = P(-6, y), b = P(6, y + 0.2), dx = (t * 6 + k * 90) % 400; ctx.fillStyle = `rgba(${mix('#2a3460', '#c8b8b0', dawn).join(',')},0.55)`; ctx.beginPath(); ctx.ellipse((a[0] + b[0]) / 2 + dx - 200, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) * 0.35, Math.max(4, C.f * 0.06 / a[2]), -0.02, 0, TAU); ctx.fill(); }
    // the houses opposite: dark facades lit a little by the moon (window grids, two still lit), moonlit roof edges,
    // chimneys; behind the hedges and the street
    { const rw = rngFrom(905);
      for (const [hx, hw, hh, roof] of [[-3.2, 1.8, 1.55, 0.7], [-1.25, 1.55, 1.85, 0.8], [0.45, 1.9, 1.5, 0.65], [2.5, 1.5, 1.75, 0.8]]) {
        const p0 = P(hx, 0.2), p1 = P(hx + hw, 0.2 + hh), pr = P(hx + hw / 2, 0.2 + hh + roof);
        ctx.fillStyle = lg(ctx, p0[0], 0, p1[0], 0, [[0, col(mix('#1a2244', '#5a5a6a', dawn))], [1, col(mix('#121834', '#4a4a5a', dawn))]]); ctx.fillRect(p0[0], p1[1], p1[0] - p0[0], p0[1] - p1[1]);
        ctx.fillStyle = col(mix('#0c1028', '#3a3a48', dawn)); ctx.beginPath(); ctx.moveTo(p0[0] - 8, p1[1]); ctx.lineTo(pr[0], pr[1]); ctx.lineTo(p1[0] + 8, p1[1]); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = `rgba(170,188,240,${0.5 * (1 - dawn) + 0.2})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(p0[0] - 8, p1[1]); ctx.lineTo(pr[0], pr[1]); ctx.lineTo(p1[0] + 8, p1[1]); ctx.stroke();
        const ch = P(hx + hw * 0.72, 0.2 + hh + roof * 0.55), ch2 = P(hx + hw * 0.72 + 0.18, 0.2 + hh + roof * 0.55 + 0.4); ctx.fillStyle = col(mix('#0c1028', '#3a3a48', dawn)); ctx.fillRect(ch[0], ch2[1], ch2[0] - ch[0], ch[1] - ch2[1]);
        for (let row = 0; row < 2; row++) for (let c2 = 0; c2 < 3; c2++) { const wx = hx + hw * (0.2 + c2 * 0.3), wy = 0.2 + hh * (0.62 - row * 0.4), q0 = P(wx - 0.16, wy + 0.24), q1 = P(wx + 0.16, wy - 0.2), lit = rw() < 0.12 ? 1 : 0;
            ctx.fillStyle = lit ? `rgba(255,186,104,${0.9 * (1 - dawn) + 0.1})` : col(mix('#0a0e22', '#2a2e3a', dawn)); ctx.fillRect(q0[0], q0[1], q1[0] - q0[0], q1[1] - q0[1]);
            ctx.strokeStyle = `rgba(150,165,210,${0.25})`; ctx.lineWidth = 1; ctx.strokeRect(q0[0], q0[1], q1[0] - q0[0], q1[1] - q0[1]);
            if (lit) { ctx.globalCompositeOperation = 'screen'; const cx = (q0[0] + q1[0]) / 2, cy = (q0[1] + q1[1]) / 2, rr = Math.abs(q1[0] - q0[0]) * 2.2; ctx.fillStyle = rg(ctx, cx, cy, 1, rr, [[0, `rgba(255,170,90,${0.35 * (1 - dawn)})`], [1, 'rgba(255,170,90,0)']]); ctx.fillRect(cx - rr, cy - rr, 2 * rr, 2 * rr); ctx.globalCompositeOperation = 'source-over'; } } } }
    // below the houses: front hedges, the pavement, the street (seen from his height the window looks down onto it)
    { const a = P(-30, 0.12); ctx.fillStyle = col(mix('#10141e', '#3a3c44', dawn)); ctx.fillRect(-W, a[1], 3 * W, H * 3);
      const pv0 = P(-30, 0.08), pv1 = P(30, -0.25); ctx.fillStyle = col(mix('#262a38', '#6a6a72', dawn)); ctx.fillRect(-W, pv0[1], 3 * W, pv1[1] - pv0[1]);
      ctx.fillStyle = col(mix('#151824', '#4a4a54', dawn)); ctx.fillRect(-W, pv1[1], 3 * W, H * 3);
      const rh = rngFrom(77); ctx.fillStyle = col(mix('#101c18', '#2e3a30', dawn)); ctx.beginPath(); ctx.moveTo(-W, pv0[1]); for (let x = -6; x <= 6; x += 0.25) { const q = P(x, 0.34 + 0.12 * rh()); ctx.lineTo(q[0], q[1]); } ctx.lineTo(2 * W, pv0[1]); ctx.closePath(); ctx.fill();
      // a parked car under the lamp, a glint on its roof
      const c0 = P(-1.6, -0.55), c1 = P(0.6, -0.05), cr = P(-0.7, 0.25); ctx.fillStyle = col(mix('#0a0c14', '#40424c', dawn)); ctx.beginPath(); ctx.roundRect(c0[0], c1[1], c1[0] - c0[0], c0[1] - c1[1], 10); ctx.fill(); ctx.beginPath(); ctx.ellipse(cr[0], c1[1], (c1[0] - c0[0]) * 0.28, (c1[1] - cr[1]) * 1.1, 0, Math.PI, TAU); ctx.fill();
      ctx.strokeStyle = `rgba(255,190,120,${0.5 * (1 - dawn)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cr[0] - (c1[0] - c0[0]) * 0.2, cr[1] + 3); ctx.quadraticCurveTo(cr[0], cr[1] - 2, cr[0] + (c1[0] - c0[0]) * 0.22, cr[1] + 4); ctx.stroke();
      // the lamp post and the orange pool on the pavement
      const l0 = P(0.9, -0.3), l1 = P(0.9, 2.7), lh = P(0.62, 2.65); ctx.strokeStyle = '#05070c'; ctx.lineWidth = Math.max(2, C.f * 0.05 / l0[2]); ctx.beginPath(); ctx.moveTo(l0[0], l0[1]); ctx.lineTo(l1[0], l1[1]); ctx.lineTo(lh[0], lh[1]); ctx.stroke();
      ctx.globalCompositeOperation = 'screen'; const pool = P(0.7, -0.15), pr = C.f * 1.1 / pool[2]; ctx.fillStyle = rg(ctx, pool[0], pool[1], 2, pr, [[0, `rgba(255,150,60,${0.5 * (1 - dawn)})`], [1, 'rgba(255,150,60,0)']]); ctx.beginPath(); ctx.ellipse(pool[0], pool[1], pr, pr * 0.35, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = rg(ctx, lh[0], lh[1], 1, C.f * 0.5 / lh[2], [[0, `rgba(255,200,120,${0.9 * (1 - dawn)})`], [0.2, `rgba(255,160,70,${0.4 * (1 - dawn)})`], [1, 'rgba(255,160,70,0)']]); ctx.fillRect(lh[0] - 400, lh[1] - 400, 800, 800); ctx.globalCompositeOperation = 'source-over'; }
    ctx.restore();
}
// ---------------------------------------------------------------- the relight: everything drawn in daylight colours,
// then turned to night here (hue toward moon blue, a multiply that falls off away from the window), then the
// moonlight itself (the panes cast on the floor, the bed, the wall), the shafts and their dust (screen)
function s3eGrade(ctx, C, t, k = 1, o = {}) {
    if (k <= 0) return;
    const wn = saP(C, -0.5, 1.4, SA_BED.z1), R = C.f * 4.2 / Math.max(0.4, wn[2]);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = 0.7 * k; ctx.fillStyle = o.hue || '#3c4f8e'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'multiply';
    const lit = mix(o.lit || '#6676ac', '#ffffff', 1 - k), dark = mix(o.dark || '#10142c', '#ffffff', 1 - k);
    ctx.fillStyle = rg(ctx, wn[0], wn[1], 10, Math.max(900, R), [[0, col(lit)], [0.55, col(mix(lit, dark, 0.55))], [1, col(dark)]]); ctx.fillRect(0, 0, W, H);
    ctx.restore();
}
// the moonlight cast through the four panes onto a surface (the floor, the bed top, the left wall), clipped to rect
function s3eMoonPatch(ctx, C, axis, v, rect, a, blur = 4, c = '170,192,255') {
    if (a <= 0.003) return; ctx.save(); if (!saPath(ctx, C, rect)) { ctx.restore(); return; } ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.filter = `blur(${blur}px)`;
    for (const pn of SA_PANES) if (saPath(ctx, C, saSunCast(pn, axis, v))) { ctx.fillStyle = `rgba(${c},${a})`; ctx.fill(); }
    ctx.restore();
}
function s3eMoonlight(ctx, C, t, a = 1, c) {
    const R = SA_BED; if (a <= 0) return;
    s3eMoonPatch(ctx, C, 'y', 0.004, [[R.x0, 0.004, R.z0], [R.x1, 0.004, R.z0], [R.x1, 0.004, R.z1], [R.x0, 0.004, R.z1]], 0.3 * a, 4, c);
    if (C.pitch > -1.15) s3eMoonPatch(ctx, C, 'x', R.x0 + 0.004, [[R.x0 + 0.004, 0, R.z0], [R.x0 + 0.004, 0, R.z1], [R.x0 + 0.004, R.h, R.z1], [R.x0 + 0.004, R.h, R.z0]], 0.24 * a, 4, c);
    s3eMoonPatch(ctx, C, 'y', 0.7, [[R.x0, 0.7, 2.1], [-0.86, 0.7, 2.1], [-0.86, 0.7, 4.36], [R.x0, 0.7, 4.36]], 0.17 * a * (C.pitch < -1.15 ? 1.8 : 1), 8, c);
}
function s3eShafts(ctx, C, t, a = 0.08, c = [180, 200, 255]) {
    a *= clamp(1 + C.pitch / 1.25);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(16px)';
    for (const pn of SA_PANES) { const fl = saSunCast(pn, 'y', 0), pts = pn.concat(fl).map(q => saP(C, ...q)); if (pts.some(q => q[2] < 0.15)) continue;
        const h = _hullPts(pts.map(q => [q[0], q[1]])); if (h.length < 3) continue; const w0 = saP(C, -0.5, 1.5, SA_WIN.z), w1 = saP(C, -1.2, 0.1, 2.2);
        ctx.beginPath(); h.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
        ctx.fillStyle = lg(ctx, w0[0], w0[1], w1[0], w1[1], [[0, `rgba(${c},${a})`], [0.6, `rgba(${c},${a * 0.45})`], [1, `rgba(${c},0)`]]); ctx.fill(); }
    ctx.filter = 'none';
    // dust drifting slowly in the moonlight (slower than the morning's: the air is still)
    const r = rngFrom(5319); for (let k = 0; k < 110; k++) { const pn = SA_PANES[k % 4], u = r(), w = r(), dd = 0.3 + r() * 3.0, base = [lerp(pn[0][0], pn[1][0], u), lerp(pn[0][1], pn[2][1], w), SA_WIN.z];
        const q = [base[0] + SA_SUN_D[0] * dd + 0.04 * Math.sin(t * 0.31 + k), base[1] + SA_SUN_D[1] * dd + 0.03 * Math.sin(t * 0.23 + k * 1.3) - 0.01 * ((t * 0.05 + r()) % 1), base[2] + SA_SUN_D[2] * dd];
        if (q[1] < 0.05) continue; const p = saP(C, ...q); if (p[2] < 0.6) continue; const rr = clamp(C.f * 0.0028 / p[2], 0.7, 2.6), tw = 0.5 + 0.5 * Math.sin(t * 2.2 + k * 2.1);
        ctx.fillStyle = `rgba(220,232,255,${(0.25 + 0.45 * tw).toFixed(3)})`; ellipse(ctx, p[0], p[1], rr, rr); ctx.fill(); }
    ctx.restore();
}
// the sheer: a thin pale curtain over the left pane, breathing in a draft from the window's gap (slow, never still)
function s3eSheer(ctx, C, t, a = 1) {
    if (C.pitch < -1.15) return;   // from the ceiling it would reach past the lens
    const Z = SA_BED.z1 - 0.06, x0 = -1.34, x1 = -0.72, y0 = 2.22, y1 = 0.84, N = 14;
    const sway = u => 0.025 * Math.sin(t * 0.9 + u * 5) + 0.018 * Math.sin(t * 1.53 + u * 9) + 0.012 * fbm(t * 0.4 + u, 7);
    const pts = []; for (let i = 0; i <= N; i++) { const u = i / N; pts.push([lerp(x0, x1, u), y0, Z]); }
    for (let i = N; i >= 0; i--) { const u = i / N, s = sway(u); pts.push([lerp(x0, x1, u) + s * 0.6, y1, Z - 0.05 - s * 2.2]); }
    ctx.save(); if (!saPath(ctx, C, pts)) { ctx.restore(); return; }
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(150,170,220,${0.16 * a})`; ctx.fill(); ctx.clip();
    for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, s = sway(u), p = saP(C, lerp(x0, x1, u), y0, Z), q = saP(C, lerp(x0, x1, u) + s * 0.6, y1, Z - 0.05 - s * 2.2); const w = Math.abs(saP(C, x1, y0, Z)[0] - saP(C, x0, y0, Z)[0]) / N;
        ctx.strokeStyle = `rgba(200,215,255,${(0.1 + 0.08 * Math.sin(i * 1.7 + t)) * a})`; ctx.lineWidth = Math.max(1, w * 0.45); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
    ctx.restore();
}
// the desk's phone in the morning set is in his hands tonight: lay a notebook over that spot
function s3eDeskFix(ctx, C) {
    const dx0 = SA_BED.x1 - 0.62, T = 0.741;
    saFill(ctx, C, [[dx0 + 0.19, T + 0.01, 2.48], [dx0 + 0.36, T + 0.01, 2.47], [dx0 + 0.37, T + 0.01, 2.74], [dx0 + 0.2, T + 0.01, 2.75]], '#d8c890');
}
// ---------------------------------------------------------------- him in bed
// world -> his lying frame: the eye point E, the body runs toward -z, the face looks up (+y). Returns the screen
// transform for drawing the frontal rig: the head position, the face scale s, the rotation that sends his body axis
// down the screen, and k the foreshortening along it (1 seen from straight above)
function s3eFrame(C, E) {
    const hp = saP(C, ...E), q = saP(C, E[0], E[1], E[2] - 0.2), r = saP(C, E[0] + 0.1, E[1], E[2]), s = saScaleAt(C, ...E);
    const vx = q[0] - hp[0], vy = q[1] - hp[1], L = Math.hypot(vx, vy), ang = Math.atan2(vx, vy);
    const kx = Math.hypot(r[0] - hp[0], r[1] - hp[1]) / (0.1 / SA_U * s), ky = L / (0.2 / SA_U * s);
    return { hp, s, ang, kx, ky };
}
// the duvet over him, in world metres: from his armpits (zt) to the foot of the bed, a mound where his body is
// (hips, legs, the knees a little up), the turned-down edge with the white sheet, soft folds; drawn after his bust
function s3eDuvetY(x, z, zt) { const bx = S3E_EYE[0] + 0.02, dx = x - bx, along = clamp((zt - z) / 1.6);
    const body = Math.exp(-(dx * dx) / (0.05 + 0.02 * along)) * (0.11 - 0.04 * along + 0.05 * Math.exp(-((z - (zt - 1.15)) ** 2) / 0.03));
    return 0.62 + body + 0.015 * Math.sin(x * 9 + z * 4); }
function s3eDuvet(ctx, C, t, zt, Lt, o = {}) {
    const x0 = SA_BED.x0 + 0.01, x1 = -0.84, z0 = 2.14, N = 14, M = 10, br = o.breath || 0, Y = (x, z) => s3eDuvetY(x, z, zt) + br * 0.012 * Math.exp(-((z - (zt - 0.15)) ** 2) / 0.04);
    const pts = []; for (let i = 0; i <= N; i++) pts.push([lerp(x0, x1, i / N), 0, zt - 0.02 * Math.sin(i / N * Math.PI)]);
    for (let j = 1; j <= M; j++) pts.push([x1 + 0.02, 0, lerp(zt, z0, j / M)]);
    for (let i = N; i >= 0; i--) pts.push([lerp(x0, x1, i / N), 0, z0]);
    for (const p of pts) p[1] = Y(p[0], p[2]);
    if (!saPath(ctx, C, pts)) return;
    const a = saP(C, x0, 0.7, zt), b = saP(C, x1, 0.7, zt);
    ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, '#2a3456'], [0.45, '#3e4e80'], [0.75, '#34426e'], [1, '#222a48']]); ctx.fill();
    ctx.save(); ctx.clip();
    // the folds: long soft creases down the length, a few across the knees and where his hands rest
    const r = rngFrom(6612);
    for (let k = 0; k < 9; k++) { const xx = lerp(x0 + 0.08, x1 - 0.06, r()), za = zt - 0.1 - r() * 0.3, zb = za - 0.5 - r() * 0.8;
        const p0 = saP(C, xx, Y(xx, za) + 0.005, za), p1 = saP(C, xx + (r() - 0.5) * 0.2, Y(xx, zb) + 0.005, zb), pm = saP(C, xx + (r() - 0.5) * 0.12, Y(xx, (za + zb) / 2) + 0.01, (za + zb) / 2);
        const w = Math.max(3, C.f * 0.03 / Math.max(0.3, p0[2]));
        ctx.save(); ctx.filter = `blur(${(w * 0.5).toFixed(1)}px)`; ctx.strokeStyle = 'rgba(10,14,32,0.45)'; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(pm[0], pm[1], p1[0], p1[1]); ctx.stroke();
        ctx.strokeStyle = 'rgba(120,140,200,0.22)'; ctx.lineWidth = w * 0.5; ctx.translate(-w * 0.5, -w * 0.4); ctx.stroke(); ctx.restore(); }
    // the body's form under it: lit along the ridge, darker down the flanks
    { const p = saP(C, S3E_EYE[0], Y(S3E_EYE[0], zt - 0.5) + 0.02, zt - 0.5), q = saP(C, S3E_EYE[0], Y(S3E_EYE[0], zt - 1.3), zt - 1.3), w = Math.max(20, C.f * 0.22 / Math.max(0.3, p[2]));
      ctx.save(); ctx.filter = `blur(${(w * 0.4).toFixed(1)}px)`; ctx.strokeStyle = 'rgba(150,170,230,0.18)'; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.restore(); }
    ctx.restore();
    // the turned-down edge: the white sheet folded over the duvet, a soft roll
    const e0 = [], e1 = []; for (let i = 0; i <= N; i++) { const x = lerp(x0, x1, i / N), z = zt - 0.02 * Math.sin(i / N * Math.PI); e0.push([x, Y(x, z) + 0.012, z]); e1.push([x, Y(x, z - 0.09) + 0.01, z - 0.09]); }
    if (saPath(ctx, C, e0.concat(e1.reverse()))) { const p = saP(C, x0, 0.7, zt), q = saP(C, x0, 0.7, zt - 0.09); ctx.fillStyle = lg(ctx, p[0], p[1], q[0], q[1], [[0, '#f2f0ea'], [0.5, '#e2e0d8'], [1, '#c8c6be']]); ctx.fill(); ctx.strokeStyle = 'rgba(60,60,70,0.5)'; ctx.lineWidth = 1.4; ctx.stroke(); }
    // its shadow line on his chest (the roll sits a little proud)
    { const p = saP(C, x0 + 0.2, Y(x0 + 0.2, zt) + 0.012, zt), q = saP(C, x1 - 0.1, Y(x1 - 0.1, zt) + 0.012, zt); ctx.save(); ctx.filter = 'blur(6px)'; ctx.strokeStyle = 'rgba(20,20,30,0.25)'; ctx.lineWidth = Math.max(4, C.f * 0.02 / Math.max(0.3, p[2])); ctx.beginPath(); ctx.moveTo(p[0], p[1] - 6); ctx.lineTo(q[0], q[1] - 6); ctx.stroke(); ctx.restore(); }
}
// the phone's back (seen from the ceiling): a dark rounded slab, its camera bump, a soft case. Local phone units
// (150 x 300), centre at (x, y), rot, fore (the tilt's foreshortening along its length)
function s3ePhoneBack(ctx, x, y, s, rot, fore) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s * fore);
    ctx.beginPath(); ctx.roundRect(-76, -151, 152, 302, 27); ctx.fillStyle = lg(ctx, -76, 0, 76, 0, [[0, '#2a2c36'], [0.2, '#464a5a'], [0.8, '#3e4252'], [1, '#262832']]); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(150,160,190,0.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(-72, -147, 144, 294, 24); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-62, -138, 52, 62, 14); ctx.fillStyle = '#30323c'; ctx.fill(); ctx.strokeStyle = 'rgba(170,180,210,0.4)'; ctx.stroke();
    for (const [cx, cy] of [[-46, -122], [-26, -122], [-46, -94]]) { ctx.fillStyle = '#0c0c12'; ellipse(ctx, cx, cy, 8, 8); ctx.fill(); ctx.strokeStyle = 'rgba(170,180,210,0.55)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = 'rgba(180,200,255,0.4)'; ellipse(ctx, cx - 2, cy - 2, 2.4, 2.4); ctx.fill(); }
    ctx.save(); ctx.beginPath(); ctx.roundRect(-76, -151, 152, 302, 27); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, -80, -150, 80, 150, [[0, 'rgba(180,200,250,0.16)'], [0.4, 'rgba(180,200,250,0)'], [1, 'rgba(180,200,250,0.06)']]); ctx.fillRect(-80, -160, 160, 320); ctx.restore();
    ctx.restore();
}
// the screen's light leaking round the phone onto his chest and the duvet (screen; drawn under the phone and hands)
function s3ePhoneHalo(ctx, x, y, s, rot, fore, glow) {
    if (glow <= 0.01) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s * fore); ctx.globalCompositeOperation = 'screen';
    ctx.filter = `blur(${Math.max(6, 26 * s).toFixed(1)}px)`; ctx.strokeStyle = `rgba(190,212,255,${0.5 * glow})`; ctx.lineWidth = 34; ctx.beginPath(); ctx.roundRect(-82, -156, 164, 312, 30); ctx.stroke();
    ctx.filter = 'none'; ctx.fillStyle = rg(ctx, 0, -60, 20, 330, [[0, `rgba(150,175,255,${0.2 * glow})`], [1, 'rgba(150,175,255,0)']]); ctx.fillRect(-340, -400, 680, 720);
    ctx.restore();
}
// a hand gripping the phone's side, seen from above: the fingers come round the edge and lie across the back toward
// its middle (their backs and nails to the lens); the heel and the thumb are under it. sd -1 the screen-left hand.
// Phone units (150 x 300), drawn in the phone's frame.
const S3E_FING = [[-38, 15.6, 50], [-6, 16.4, 56], [25, 15.8, 52], [53, 13.6, 40]];   // y, radius, reach across the back
function s3eGripFingers(ctx, x, y, s, rot, fore, sd, S, wig) {
    const ink = col(mix(S.dark, '#140804', 0.45), 0.75), base = S.base;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s * fore); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 3; i >= 0; i--) { const [fy, r, L] = S3E_FING[i], w = (wig && wig[i]) || 0, knuck = [sd * 84, fy + 2], mid = [sd * (80 - L * 0.5), fy + 1 + w * 3], tip = [sd * (80 - L - w * 6), fy + w * 5];
        const Cp = cv2Capsule([knuck, mid, tip], [r * 1.14, r * 1.0, r * 0.84], 4); cv2CapsulePath(ctx, Cp);
        ctx.fillStyle = lg(ctx, 0, fy - r, 0, fy + r, [[0, col(mix(base, S.light, 0.35))], [0.5, col(base)], [1, col(_dk(base, 0.28))]]); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.strokeStyle = col(S.dark, 0.4); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(mid[0] + sd * 2, mid[1] - r * 0.55); ctx.quadraticCurveTo(mid[0] - sd * 3, mid[1], mid[0] + sd * 2, mid[1] + r * 0.55); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(knuck[0] - sd * 7, knuck[1] - r * 0.45); ctx.quadraticCurveTo(knuck[0] - sd * 11, knuck[1], knuck[0] - sd * 7, knuck[1] + r * 0.45); ctx.stroke();
        ctx.save(); ctx.translate(tip[0] + sd * r * 0.3, tip[1]); ctx.beginPath(); ctx.ellipse(0, 0, r * 0.48, r * 0.6, 0, 0, TAU); ctx.fillStyle = col(mix(base, '#f4dcd2', 0.5)); ctx.fill(); ctx.strokeStyle = col(_dk(base, 0.4), 0.55); ctx.lineWidth = 1.1; ctx.stroke(); ctx.restore(); }
    ctx.restore();
}
// the heel of the hand and the wrist at the phone's side (drawn before the phone): the hand's outer edge seen from
// above, running down into the forearm, which ends under it
function s3eGripHeel(ctx, x, y, s, rot, fore, sd, S) {
    const ink = col(mix(S.dark, '#140804', 0.45), 0.75), base = S.base;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s * fore);
    smoothPath(ctx, [[sd * 62, -64], [sd * 92, -68], [sd * 108, -26], [sd * 112, 50], [sd * 110, 112], [sd * 94, 150], [sd * 68, 128], [sd * 68, 40]], true, 0.6);
    ctx.fillStyle = lg(ctx, sd * 62, 0, sd * 112, 0, [[0, col(_dk(base, 0.25))], [0.6, col(base)], [1, col(mix(base, S.light, 0.2))]]); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = col(S.dark, 0.38); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(sd * 76, 112); ctx.quadraticCurveTo(sd * 92, 120, sd * 106, 110); ctx.stroke();
    ctx.restore();
}
// the screen's light catching the knuckles at the phone's edges (screen, drawn last)
function s3eGripEdge(ctx, x, y, s, rot, fore, glow) {
    if (glow <= 0.01) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s * fore); ctx.globalCompositeOperation = 'screen'; ctx.filter = `blur(${Math.max(2, 5 * s).toFixed(1)}px)`;
    for (const sd of [-1, 1]) { ctx.strokeStyle = `rgba(190,212,255,${0.4 * glow})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(sd * 90, -58); ctx.lineTo(sd * 92, 72); ctx.stroke(); }
    ctx.strokeStyle = `rgba(200,220,255,${0.35 * glow})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-60, 155); ctx.lineTo(60, 155); ctx.stroke();
    ctx.restore();
}
// two soft pillows at the bed's head (world), puffed and creased, the right one with the dent of his head; drawn over
// the morning set's box pillows
function s3ePillow(ctx, C, cx, cz, hx, hz, top, seed, dent = 0) {
    const N = 28, r = rngFrom(seed), pts = [];
    for (let i = 0; i < N; i++) { const a = i / N * TAU, c = Math.cos(a), sn = Math.sin(a), sq = Math.pow(Math.abs(c), 0.55) * Math.sign(c), sz = Math.pow(Math.abs(sn), 0.55) * Math.sign(sn), w = 1 + 0.03 * Math.sin(a * 5 + seed) + (r() - 0.5) * 0.02;
        pts.push([cx + sq * hx * w, top - 0.07 + 0.02 * Math.abs(c), cz + sz * hz * w]); }
    if (!saPath(ctx, C, pts)) return;
    const p = saP(C, cx, top, cz), s = C.f / Math.max(0.2, p[2]);
    ctx.fillStyle = rg(ctx, p[0] - 0.05 * s, p[1] - 0.04 * s, 2, Math.max(hx, hz) * s * 1.25, [[0, '#fbfaf6'], [0.55, '#ece9e2'], [0.85, '#d6d2ca'], [1, '#b8b4ac']]); ctx.fill();
    ctx.save(); ctx.clip();
    // creases from the corners and seams
    ctx.lineCap = 'round'; for (let k = 0; k < 6; k++) { const a0 = (k + r() * 0.5) / 6 * TAU, q0 = saP(C, cx + Math.cos(a0) * hx * 0.95, top - 0.02, cz + Math.sin(a0) * hz * 0.95), q1 = saP(C, cx + Math.cos(a0) * hx * 0.45, top, cz + Math.sin(a0 + 0.3) * hz * 0.45);
        ctx.save(); ctx.filter = `blur(${Math.max(1, 0.006 * s).toFixed(1)}px)`; ctx.strokeStyle = 'rgba(90,86,96,0.35)'; ctx.lineWidth = Math.max(1.5, 0.012 * s); ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke(); ctx.restore(); }
    if (dent > 0) { const d = saP(C, S3E_EYE[0] + 0.01, top, S3E_EYE[2] + 0.07); ctx.fillStyle = rg(ctx, d[0], d[1], 2, 0.2 * s, [[0, `rgba(60,58,70,${0.45 * dent})`], [0.6, `rgba(60,58,70,${0.2 * dent})`], [1, 'rgba(60,58,70,0)']]); ctx.beginPath(); ctx.ellipse(d[0], d[1], 0.2 * s, 0.22 * s, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(70,66,74,0.5)'; ctx.lineWidth = Math.max(1.2, 0.004 * s); saPath(ctx, C, pts); ctx.stroke();
}
function s3ePillows(ctx, C) { s3ePillow(ctx, C, -1.68, 4.08, 0.25, 0.21, 0.7, 31); s3ePillow(ctx, C, -1.2, 4.05, 0.28, 0.22, 0.72, 57, 1); }
// his whole lying figure through camera C (in daylight colours: s3eRoom relights it). act: { ex (face), E (eye
// point), P, Lt, arms(ctx, s, P, Lt, ex) drawn in the body frame with him (relit with the room), hold(ctx, s, P, Lt,
// ex, glow, pass) the phone in his hands (drawn after the face's light: see s3eRoom), zt the duvet's top edge }.
// Returns the body frame F (hp, s, ang, kx, ky).
function s3eNoahBed(ctx, C, t, act) {
    const E = act.E || S3E_EYE, F = s3eFrame(C, E), P = act.P || S3E_P, Lt = act.Lt || LT_S3E, ex = act.ex || {};
    const s = F.s;
    s3eInFrame(ctx, F, () => {
        ctx.save(); ctx.filter = `blur(${Math.max(4, 30 * s).toFixed(1)}px)`; ctx.fillStyle = 'rgba(20,24,40,0.45)'; ctx.beginPath(); ctx.ellipse(10 * s, -40 * s, 220 * s, 270 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
        hvFace(ctx, 0, 0, s, P, ex, Lt, t, { arms: { L: false, R: false } });
    });
    s3eDuvet(ctx, C, t, (act.zt ?? (E[2] - 0.232)), Lt, { breath: ex.breath || 0 });
    if (act.arms) s3eInFrame(ctx, F, () => act.arms(ctx, s, P, Lt, ex));
    return F;
}
function s3eInFrame(ctx, F, fn) { ctx.save(); ctx.translate(F.hp[0], F.hp[1]); ctx.rotate(-F.ang); ctx.scale(F.kx, F.ky); try { fn(); } finally { ctx.restore(); } }
// the phone held up over his chest in both hands (local face units): the elbows by his ribs, the upper arms a little
// raised, the forearms rising to the phone's lower sides. o: pu, pv the phone's centre, ps its size, fore its tilt,
// rot, elOut/elDown the elbows from the sockets, wig(sd) the fingers' small moves, after(ctx, ph, ps, fore, rot)
function s3eHold(o) {
    return (ctx, s, P, Lt, ex, glow, pass) => {
        const ph = [o.pu * s, o.pv * s], ps = (o.ps ?? 1.2) * s, fore = o.fore ?? 0.7, rot = o.rot || 0;
        if (pass === 'halo') return s3ePhoneHalo(ctx, ph[0], ph[1], ps, rot, fore, glow);
        if (pass === 'edge') { s3eGripEdge(ctx, ph[0], ph[1], ps, rot, fore, glow); if (o.edge) o.edge(ctx, ph, ps, fore, rot, glow); return; }
        const cr = Math.cos(rot), sr = Math.sin(rot), at = (u, v) => [ph[0] + (u * cr - v * fore * sr) * ps, ph[1] + (u * sr + v * fore * cr) * ps];
        for (const sd of [-1, 1]) { const k = cv2Socket(0, 0, s, P, ex, {}, sd), el = [k[0] + sd * (o.elOut ?? 210) * s, k[1] + (o.elDown ?? 190) * s], wr = at(sd * 96, 128);
            cvArm2(ctx, k[0], k[1], wr[0], wr[1], s, sd, P, Lt, { kind: 'adult', sleeve: 'tee', col: P.topCol, elbow: el, noHand: true, rootFade: 0 }); }
        for (const sd of [-1, 1]) s3eGripHeel(ctx, ph[0], ph[1], ps, rot, fore, sd, P.skin);
        s3ePhoneBack(ctx, ph[0], ph[1], ps, rot, fore);
        for (const sd of [-1, 1]) s3eGripFingers(ctx, ph[0], ph[1], ps, rot, fore, sd, P.skin, o.wig ? o.wig(sd) : undefined);
        if (o.after) o.after(ctx, ph, ps, fore, rot);
    };
}
// ================================================================ the shots
const s3eSm = (t, a, b, p = 2) => easeInOut(clamp((t - a) / (b - a)), p);
const s3eCamLook = (pos, T, f, o = {}) => { const dx = T[0] - pos[0], dz = T[2] - pos[2]; return saCam(Object.assign({ pos, yaw: Math.atan2(dx, dz), pitch: Math.atan2(T[1] - pos[1], Math.hypot(dx, dz)), f }, o)); };
// straight down from the ceiling, screen-up toward the bed's head; o: height above the eye, offset along z, roll
function s3eTopCam(h, dz, f, roll = 0, dx = 0) { const E = S3E_EYE; return saCam({ pos: [E[0] + dx, E[1] + h, E[2] + dz], yaw: 0, pitch: -Math.PI / 2 + 1e-4, f, roll, cy: 900 }); }
// the roll is applied by the caller (saCam's roll is not used by saP): rotate the frame about its centre
function s3eRoll(ctx, a, cx = 540, cy = 900) { ctx.translate(cx, cy); ctx.rotate(a); ctx.translate(-cx, -cy); }

// the whole night room with him in it. The room and he are drawn in daylight colours and turned to night by
// s3eGrade; the phone's light then brings his face back (the daylight render, cooled, through a soft mask round the
// face, so the rig keeps its form where the screen lights it); the arms and the phone are drawn in daylight on their
// own layer, relit by the same grade (so they match his shoulders), and laid over that, with the screen's halo under
// them and its edge light over them
function s3eRoom(ctx, C, t, act, o = {}) {
    // from the ceiling the morning set's sun shafts (drawn by saBedroom) are big flat wedges: leave them out there
    if (C.pitch < -1.15 || o.noSun) { const keep = saSunShafts; saSunShafts = () => {}; try { saBedroom(ctx, C, t, {}); } finally { saSunShafts = keep; } }
    else saBedroom(ctx, C, t, {});
    s3eDeskFix(ctx, C);
    s3eNightstand(ctx, C, t);
    s3ePillows(ctx, C);
    const F = act ? s3eNoahBed(ctx, C, t, act) : null, glow = act ? (act.glow || 0) : 0, P = act && (act.P || S3E_P), Lt = act && (act.Lt || LT_S3E), ex = act && (act.ex || {});
    let snap = null, hold = null;
    if (F && (glow > 0.003 || act.moonLit)) { snap = pooled('s3eSnap', W, H); const x = snap.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'copy'; x.drawImage(ctx.canvas, 0, 0); x.globalCompositeOperation = 'source-over'; }
    if (F && act.hold) {
        const A = pooled('s3eHoldA', W, H), xa = A.getContext('2d'); xa.setTransform(1, 0, 0, 1, 0, 0); xa.clearRect(0, 0, W, H); xa.setTransform(ctx.getTransform());
        s3eInFrame(xa, F, () => act.hold(xa, F.s, P, Lt, ex, glow, 'body')); xa.setTransform(1, 0, 0, 1, 0, 0);
        hold = pooled('s3eHoldB', W, H); const xb = hold.getContext('2d'); xb.setTransform(1, 0, 0, 1, 0, 0); xb.globalCompositeOperation = 'copy'; xb.drawImage(A, 0, 0); xb.globalCompositeOperation = 'source-over';
        s3eGrade(xb, C, t, o.night ?? 1, o.grade || {}); if (o.holdDark) { xb.globalCompositeOperation = 'multiply'; xb.fillStyle = o.holdDark; xb.fillRect(0, 0, W, H); }
        xb.globalCompositeOperation = 'destination-in'; xb.drawImage(A, 0, 0); xb.globalCompositeOperation = 'source-over';
    }
    s3eGrade(ctx, C, t, o.night ?? 1, o.grade || {});
    if ((o.winA ?? 1) >= 0.999) s3eWindowNight(ctx, C, t, o.dawn || 0);
    else if (o.winA > 0.001) { const Wc = pooled('s3eWin', W, H), xw = Wc.getContext('2d'); xw.setTransform(1, 0, 0, 1, 0, 0); xw.clearRect(0, 0, W, H); xw.setTransform(ctx.getTransform()); s3eWindowNight(xw, C, t, o.dawn || 0); xw.setTransform(1, 0, 0, 1, 0, 0);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = o.winA; ctx.drawImage(Wc, 0, 0); ctx.restore(); }
    s3eMoonlight(ctx, C, t, (o.moon ?? 1));
    s3eShafts(ctx, C, t, 0.07 * (o.moon ?? 1));
    s3eSheer(ctx, C, t);
    s3eClockDigits(ctx, C, t, o.clock ?? 1);
    if (snap && act.moonLit) s3eScreenLit(ctx, snap, F, act.moonLit.k, Object.assign({ tint: '#7e8ec8', v: -30, r: 470, bloom: 0 }, act.moonLit));
    if (snap && glow > 0.003) s3eScreenLit(ctx, snap, F, glow, act.light || {});
    if (hold) { s3eInFrame(ctx, F, () => act.hold(ctx, F.s, P, Lt, ex, glow, 'halo'));
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(hold, 0, 0); ctx.restore();
        s3eInFrame(ctx, F, () => act.hold(ctx, F.s, P, Lt, ex, glow, 'edge')); }
    return F;
}
// the screen's light on his face: the daylight render (snap), tinted cool, drawn back through a soft mask centred
// between his eyes and his chin (the phone is below the chin), and a faint bloom
function s3eScreenLit(ctx, snap, F, glow, o = {}) {
    const s = F.s, m = pooled('s3eLitM', W, H), x = m.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'copy'; x.drawImage(snap, 0, 0);
    x.globalCompositeOperation = 'multiply'; x.fillStyle = o.tint || '#b4c2ee'; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'destination-in'; x.setTransform(ctx.getTransform()); x.translate(F.hp[0], F.hp[1]); x.rotate(-F.ang); x.scale(F.kx, F.ky);
    const cy = (o.v ?? 150) * s, R = (o.r ?? 440) * s; x.scale(1.08, 1);
    x.fillStyle = rg(x, 0, cy, 0, R, [[0, 'rgba(0,0,0,1)'], [0.42, 'rgba(0,0,0,0.88)'], [0.78, 'rgba(0,0,0,0.3)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(-R * 1.2, cy - R, R * 2.4, R * 2);
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(glow) * (o.k ?? 0.9); ctx.drawImage(m, 0, 0); ctx.restore();
    s3eInFrame(ctx, F, () => { ctx.globalCompositeOperation = 'screen'; const R2 = 520 * s, v2 = (o.v ?? 150) * s + 140 * s;
        ctx.fillStyle = rg(ctx, 0, v2, 10, R2, [[0, `rgba(150,175,255,${(o.bloom ?? 0.14) * glow})`], [1, 'rgba(150,175,255,0)']]); ctx.fillRect(-R2, v2 - R2, 2 * R2, 2 * R2); });
}

// ---------------------------------------------------------------- N1 (45.217-46.957): the drop, night. WIDE, high
// from the foot of the bed: the room in moonlight, the pane patches across the duvet, the window over the bed's head
// with the moon; he lies awake; on the downbeat the phone wakes in his hands and lights his face. A slow crane down.
function s3eN1Cam(t) { const u = s3eSm(t, S3E_T.n1, S3E_T.n2, 1.6);
    return s3eCamLook([lerp(-1.04, -1.12, u), lerp(2.05, 1.76, u), lerp(2.5, 2.92, u)], [lerp(-1.22, -1.18, u), lerp(0.9, 0.84, u), 3.9], lerp(1150, 1300, u), { cy: 930 }); }
shot(S3E_T.n1, S3E_T.n2, (ctx, lt, t) => {
    const C = s3eN1Cam(t), wake = easeOut(clamp((t - 45.225) / 0.08), 2), flick = 0.06 * Math.sin(t * 7.3) * wake;
    const g = saGaze(t, [[45.2, 0.05, 1.2], [45.5, 0.15, 1.45], [45.9, -0.1, 1.3], [46.3, 0.12, 1.5], [46.6, 0.0, 1.35]]);
    const ex = { still: true, browIn: 0.4, browUp: 0.25, press: 0.2, lookX: g[0], lookY: Math.min(g[1], 0.6), open: 0.85 - 0.25 * clamp(g[1] / 2), pitch: 0.18, shoulders: 0.1, breath: saBreath(t, 0.5), blink: saBlink(t, [45.62, 46.48]) };
    s3eRoom(ctx, C, t, { ex, glow: wake * (0.9 + flick), hold: s3eHold({ pu: 0, pv: 385, fore: 0.62, rot: 0.04 * Math.sin(t * 0.8) }) });
}, { post: { grade: SA_GRADE.night, vig: 1.05, grain: 0.07 } });

// ---------------------------------------------------------------- N2 (46.957-48.261): straight down from the ceiling
// on his face: the phone's light from under his chin, his eyes scanning the screen (saccades on the 16ths), the thumb
// flicks (the phone nudges), the brows knit on the thought; a swallow; the frame turns slowly (the thoughts spin)
shot(S3E_T.n2, S3E_T.m1, (ctx, lt, t) => {
    // V4 QC: part of the move is linear (the eases ran out 48.07-48.25 and the frame held)
    const v2 = clamp((t - S3E_T.n2) / (S3E_T.m1 - S3E_T.n2)), C = s3eTopCam(lerp(0.95, 0.88, 0.8 * s3eSm(t, S3E_T.n2, S3E_T.m1, 1.4) + 0.2 * v2), -0.15, 2000);
    const sc = [46.96, 47.07, 47.18, 47.28, 47.39, 47.5, 47.61, 47.72, 47.83, 47.93, 48.04, 48.15].map((x, i) => [x, 0.08 * Math.sin(i * 2.3), 1.0 + 0.25 * ((i * 7) % 3) / 2]);
    const g = saGaze(t, [[46.9, 0, 1.2]].concat(sc)), sw = saSwallow(t, 47.95), knit = s3eSm(t, 47.3, 47.7);
    const ex = { still: true, browIn: 0.35 + 0.35 * knit, browUp: 0.2 + 0.15 * knit, press: 0.15 + 0.3 * knit + sw.press, neck: sw.neck, lookX: g[0], lookY: Math.min(g[1], 0.6), open: 0.82 - 0.2 * clamp(g[1] / 2), pitch: 0.16 + sw.pitch, breath: saBreath(t, 0.5), blink: saBlink(t, [47.22, 48.08]), frown: 0.2 * knit };
    ctx.save(); s3eRoll(ctx, lerp(-0.035, 0.03, 0.8 * s3eSm(t, S3E_T.n2, S3E_T.m1, 1.2) + 0.2 * v2));
    const nud = 6 * Math.exp(-((t - 47.39) % 0.43) / 0.08);
    s3eRoom(ctx, C, t, { ex, glow: 0.95 + 0.05 * Math.sin(t * 6.1), hold: s3eHold({ pu: 0, pv: 385 + nud * 0.3, fore: 0.7, rot: 0.03 }) }, { grade: S3E_TOPGRADE });
    ctx.restore();
}, { post: { grade: SA_GRADE.night, vig: 1.1, grain: 0.07 } });

// ================================================================ the memories
// a memory: the film's own frame (s3eMEM entry m), warped by his mind: slowed, desaturated and cold, pushed into the
// worst part, rippling in bands, a faint double exposure, a white pop on the way in, tunnel vision
function s3eMemory(ctx, m, t, t0, t1, o = {}) {
    const lt = t - t0, u = clamp(lt / (t1 - t0)), src = s3eMemT(m, lt);
    const A = pooled('s3eMemA', W, H), xa = A.getContext('2d');
    xa.setTransform(1, 0, 0, 1, 0, 0); xa.globalCompositeOperation = 'source-over'; xa.globalAlpha = 1; xa.filter = 'none'; xa.fillStyle = '#000'; xa.fillRect(0, 0, W, H);
    saReplay(xa, src); xa.setTransform(1, 0, 0, 1, 0, 0);
    const B = pooled('s3eMemB', W, H), xb = B.getContext('2d'); xb.setTransform(1, 0, 0, 1, 0, 0); xb.globalCompositeOperation = 'copy';
    xb.filter = `grayscale(${o.grey ?? 0.78}) contrast(1.2) brightness(0.8) blur(${o.blur ?? 0.8}px)`; xb.drawImage(A, 0, 0); xb.filter = 'none';
    xb.globalCompositeOperation = 'color'; xb.globalAlpha = 0.5; xb.fillStyle = '#3a4e98'; xb.fillRect(0, 0, W, H); xb.globalAlpha = 1; xb.globalCompositeOperation = 'source-over';
    const z = lerp(m.z0, m.z1, easeInOut(u, 1.6)) * (1 + 0.025 * Math.exp(-lt / 0.07)), amp = (o.amp ?? 16) * (0.35 + 0.65 * Math.sin(Math.min(1, u * 1.3) * Math.PI * 0.5 + 0.3));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05060c'; ctx.fillRect(0, 0, W, H);
    ctx.translate(m.fx, m.fy); ctx.scale(z, z); ctx.rotate((o.roll ?? 0.012) * Math.sin(t * 2.1)); ctx.translate(-m.fx, -m.fy);
    const S = 96, bh = H / S;
    for (let i = 0; i < S; i++) { const y = i * bh, dx = amp * Math.sin(y * 0.0095 + t * 8.5 + (o.seed || 0)) + 0.45 * amp * Math.sin(y * 0.031 - t * 12.7); ctx.drawImage(B, 0, y, W, bh + 1, dx, y, W, bh + 1); }
    ctx.globalAlpha = 0.2; ctx.globalCompositeOperation = 'screen'; ctx.translate(m.fx, m.fy); ctx.scale(1.07, 1.07); ctx.translate(-m.fx, -m.fy); ctx.drawImage(B, 10 * Math.sin(t * 5), 0);
    ctx.restore();
    const fl = Math.exp(-lt / 0.05); if (fl > 0.01) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(205,218,255,${0.6 * fl})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    saTunnel(ctx, o.tunnel ?? 0.8, { cx: m.fx, cy: m.fy, r: 470, blur: 10 });
}
const S3E_MEMPOST = { grade: 'rgba(30,40,110,0.28)', vig: 1.35, grain: 0.09 };

// ================================================================ the phone's own screen (POV inserts and lying face up)
const S3E_MSG = 'hey can I sit with you guys tomorrow?';
// what the message box holds at t: typed in bursts on the night's dry ticks (every three 16ths from 45.217), the
// letters of each burst dt apart (the third field, 0.04 s if absent); then deleted (the backspace held: slow, then
// faster). V4 (the polish brief: "the completed message clearly readable for at least 0.8 seconds before deleting
// it"): he types "hey can I sit with" while lifting the phone (N5), and N6 opens on it stalled there, the caret
// blinking; on the 52.391 tick "you guys", on the 52.717 tick "tomorrow?" (done at 52.997); then the whole message
// holds, still, to the cut at 53.913 (0.91 s) while his thumb creeps up to send and backs away (s3eHoverAt).
// The deletion (N8) starts at 54.50 and has the box empty by 54.95
const S3E_BURSTS = [[51.80, 'hey can I sit with ', 0.018], [52.391, 'you guys ', 0.035], [52.717, 'tomorrow?', 0.035]];
const S3E_DONE = 52.717 + 8 * 0.035, S3E_DEL = [54.50, 0.45];
// V3's typing, kept for the phone mirrored in his eye in N3 (that shot does not change)
const S3E_BURSTS_V3 = [[51.80, 'hey '], [52.07, 'can I '], [52.391, 'sit '], [52.717, 'with you '], [53.043, 'guys '], [53.37, 'tomorrow?']], S3E_DEL_V3 = [54.39, 0.56];
function s3eTyped(t, B = S3E_BURSTS, D = S3E_DEL) {
    if (t >= D[0]) { const n = Math.round(S3E_MSG.length * Math.pow(clamp((t - D[0]) / D[1]), 1.8)); return { s: S3E_MSG.slice(0, S3E_MSG.length - n), del: true, last: D[0] + D[1] * Math.pow(n / S3E_MSG.length, 1 / 1.8) }; }
    let out = '', last = -9, key = '';
    for (const [b, w, dt = 0.04] of B) for (let i = 0; i < w.length; i++) { const ti = b + i * dt; if (t >= ti) { out += w[i]; last = ti; key = w[i]; } }
    return { s: out, del: false, last, key };
}
// the keyboard's key centres (screen px within the screen rect: x0, y0 its top-left, kw the key pitch)
function s3eKeys(x0, y0, kw, kh) {
    const R = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], K = {};
    R.forEach((r, j) => { const off = j === 0 ? 0 : j === 1 ? kw * 0.5 : kw * 1.5; for (let i = 0; i < r.length; i++) K[r[i]] = [x0 + off + kw * (i + 0.5), y0 + kh * (j + 0.5)]; });
    K[' '] = [x0 + kw * 5, y0 + kh * 3.5]; K['?'] = [x0 + kw * 8.6, y0 + kh * 3.5]; K['BS'] = [x0 + kw * 9.35, y0 + kh * 2.5]; K['SEND'] = [x0 + kw * 9.2, y0 - kh * 0.95];
    return K;
}
// the whole phone face-on, filling the frame (his POV lying in bed): x, y the screen's top-left, w x h its size
function s3ePovScreen(ctx, t, o) {
    const { x, y, w, h } = o, typ = o.typed || s3eTyped(t), u = w / 900;
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 64 * u); ctx.clip();
    ctx.fillStyle = '#0f1116'; ctx.fillRect(x, y, w, h);
    // the header: back, Lily's avatar (her initial on a warm disc), her name, last seen
    ctx.fillStyle = '#171a21'; ctx.fillRect(x, y, w, 210 * u); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(x, y + 210 * u, w, 2);
    ctx.font = `600 ${30 * u}px Inter`; ctx.fillStyle = '#e8eaf0'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText('3:12', x + 70 * u, y + 52 * u);
    ctx.fillStyle = '#e8eaf0'; ctx.fillRect(x + w - 150 * u, y + 42 * u, 54 * u, 22 * u); ctx.fillStyle = '#0f1116'; ctx.fillRect(x + w - 146 * u, y + 46 * u, 20 * u, 14 * u);
    ctx.strokeStyle = '#7aa2ff'; ctx.lineWidth = 6 * u; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 72 * u, y + 120 * u); ctx.lineTo(x + 52 * u, y + 145 * u); ctx.lineTo(x + 72 * u, y + 170 * u); ctx.stroke();
    const av = (cx, cy, r) => { ctx.fillStyle = lg(ctx, cx - r, cy - r, cx + r, cy + r, [[0, '#f2a46c'], [1, '#d0606e']]); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff6ee'; ctx.font = `700 ${r * 1.05}px Inter`; ctx.textAlign = 'center'; ctx.fillText('L', cx, cy + r * 0.05); ctx.textAlign = 'left'; };
    av(x + 150 * u, y + 145 * u, 44 * u);
    ctx.fillStyle = '#f2f4f8'; ctx.font = `700 ${40 * u}px Inter`; ctx.fillText('Lily', x + 214 * u, y + 128 * u); ctx.fillStyle = '#8a90a0'; ctx.font = `500 ${27 * u}px Inter`; ctx.fillText('Active 4h ago', x + 214 * u, y + 172 * u);
    // the empty thread: they have never written to each other
    av(x + w / 2, y + 470 * u, 92 * u);
    ctx.textAlign = 'center'; ctx.fillStyle = '#f2f4f8'; ctx.font = `700 ${46 * u}px Inter`; ctx.fillText('Lily', x + w / 2, y + 620 * u);
    ctx.fillStyle = '#7e8494'; ctx.font = `500 ${32 * u}px Inter`; ctx.fillText('No messages yet', x + w / 2, y + 676 * u); ctx.textAlign = 'left';
    // the message box: the text wraps, the box grows upward; the caret blinks when he stops
    const bx = x + 40 * u, bw = w - 190 * u, fs = (o.v3 ? 40 : 52) * u, lh = (o.v3 ? 52 : 66) * u; ctx.font = `500 ${fs}px Inter`;
    const words = typ.s.split(' '), lines = ['']; for (const wd of words) { const tr = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + wd : wd; if (ctx.measureText(tr).width > bw - 70 * u && lines[lines.length - 1]) lines.push(wd); else lines[lines.length - 1] = tr; }
    if (typ.s.endsWith(' ') && lines[lines.length - 1]) lines[lines.length - 1] += ' ';
    const nl = Math.max(1, lines.length), bb = o.boxBottom ?? (y + 1095 * u), bt = bb - (40 * u + nl * lh);
    ctx.fillStyle = '#20242d'; ctx.beginPath(); ctx.roundRect(bx, bt, bw, bb - bt, 44 * u); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 2; ctx.stroke();
    if (!typ.s) { ctx.fillStyle = '#6c7282'; ctx.fillText('Message...', bx + 36 * u, bt + 20 * u + lh * 0.5); }
    else lines.forEach((ln, i) => { ctx.fillStyle = '#f4f6fa'; ctx.fillText(ln, bx + 36 * u, bt + 20 * u + lh * (i + 0.5)); });
    { const ll = lines[nl - 1] || '', cx = bx + 36 * u + (typ.s ? ctx.measureText(ll).width : 0) + 3 * u, cy = bt + 20 * u + lh * (nl - 0.5), on = (t - typ.last) < 0.35 || Math.floor((t - typ.last) / 0.5) % 2 === 1;
      if (on) { ctx.fillStyle = '#7aa2ff'; ctx.fillRect(cx, cy - fs * 0.62, 4 * u, fs * 1.22); } }
    // send: blue and ready when there is text
    { const sx = x + w - 92 * u, sy = bb - 50 * u, r = 44 * u, on = typ.s.length > 0; ctx.fillStyle = on ? '#3d7bff' : '#2a2e38'; ctx.beginPath(); ctx.arc(sx, sy, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = on ? '#ffffff' : '#5a6070'; ctx.lineWidth = 6 * u; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(sx, sy + 18 * u); ctx.lineTo(sx, sy - 18 * u); ctx.moveTo(sx - 15 * u, sy - 3 * u); ctx.lineTo(sx, sy - 18 * u); ctx.lineTo(sx + 15 * u, sy - 3 * u); ctx.stroke();
      if (o.sendGlow) { ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, sx, sy, r, r * 2.6, [[0, `rgba(90,140,255,${0.4 * o.sendGlow})`], [1, 'rgba(90,140,255,0)']]); ctx.fillRect(sx - r * 3, sy - r * 3, r * 6, r * 6); ctx.globalCompositeOperation = 'source-over'; } }
    // the keyboard
    const ky = y + 1180 * u, kw = w / 10, kh = 132 * u; ctx.fillStyle = '#1b1e25'; ctx.fillRect(x, ky - 24 * u, w, h);
    const K = s3eKeys(x, ky, kw, kh), pressed = (t - typ.last) < 0.09 ? (typ.del ? 'BS' : (typ.key === ' ' ? ' ' : typ.key)) : null;
    ctx.font = `500 ${46 * u}px Inter`; ctx.textAlign = 'center';
    for (const k in K) { if (k === 'SEND') continue; const [cx, cy] = K[k], kwid = k === ' ' ? kw * 5 : (k === 'BS' ? kw * 1.3 : kw * 0.86), hot = pressed === k || (o.hover === k);
        ctx.fillStyle = hot ? '#5a6274' : (k === 'BS' ? '#2c3039' : '#3a3f4b'); ctx.beginPath(); ctx.roundRect(cx - kwid / 2, cy - kh * 0.4, kwid, kh * 0.8, 12 * u); ctx.fill();
        ctx.fillStyle = '#eef0f6'; if (k === 'BS') { ctx.strokeStyle = '#eef0f6'; ctx.lineWidth = 4 * u; ctx.beginPath(); ctx.moveTo(cx - 34 * u, cy); ctx.lineTo(cx - 14 * u, cy - 20 * u); ctx.lineTo(cx + 30 * u, cy - 20 * u); ctx.lineTo(cx + 30 * u, cy + 20 * u); ctx.lineTo(cx - 14 * u, cy + 20 * u); ctx.closePath(); ctx.stroke(); }
        else if (k === ' ') { ctx.font = `500 ${34 * u}px Inter`; ctx.fillText('space', cx, cy + 2); ctx.font = `500 ${46 * u}px Inter`; } else ctx.fillText(k, cx, cy + 2); }
    // the pressed key's bubble
    if (pressed && pressed !== ' ' && pressed !== 'BS' && K[pressed]) { const [cx, cy] = K[pressed]; ctx.fillStyle = '#626a7e'; ctx.beginPath(); ctx.roundRect(cx - kw * 0.5, cy - kh * 1.12, kw * 1.0, kh * 0.86, 16 * u); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.font = `600 ${58 * u}px Inter`; ctx.fillText(pressed, cx, cy - kh * 0.68); }
    ctx.textAlign = 'left';
    ctx.restore();
    return { K, kw, kh, pressed, typ };
}
// his thumbs over the glass (POV): from the bottom corners, the nails to the lens, lit by the screen; tip at (tx, ty)
function s3eThumb(ctx, sd, tx, ty, press, S) {
    const base = mix(S.base, '#9fb0e8', 0.45), ink = 'rgba(10,12,24,0.75)', root = [540 + sd * 560, 2060], mid = [lerp(root[0], tx, 0.55) + sd * 40, lerp(root[1], ty, 0.6) + 30];
    const r0 = 92, r1 = 64, r2 = 50 * (1 + 0.05 * press);
    const Cp = cv2Capsule([root, mid, [tx, ty + 30]], [r0, r1, r2], 6); cv2CapsulePath(ctx, Cp);
    ctx.fillStyle = lg(ctx, tx - sd * 60, 0, tx + sd * 80, 0, [[0, col(mix(base, '#e8eeff', 0.35))], [0.5, col(base)], [1, col(_dk(base, 0.4))]]); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke();
    // the knuckle crease and the nail
    const ang = Math.atan2(ty - mid[1], tx - mid[0]);
    ctx.save(); ctx.translate(lerp(mid[0], tx, 0.35), lerp(mid[1], ty, 0.35) + 20); ctx.rotate(ang + Math.PI / 2); ctx.strokeStyle = col(_dk(S.base, 0.5), 0.45); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-34, 0); ctx.quadraticCurveTo(0, 10, 34, 0); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(tx, ty + 18); ctx.rotate(ang + Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, 0, 30, 38, 0, 0, TAU); ctx.fillStyle = col(mix(base, '#f4f6ff', 0.45)); ctx.fill(); ctx.strokeStyle = col(_dk(S.base, 0.3), 0.6); ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 8, 20, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); ctx.restore();
}
// the POV insert: the dark room behind (the ceiling, the curtain's moonlit edge), the phone face-on, the thumbs
function s3ePov(ctx, t, o = {}) {
    const dr = saDrift(t, 6, 41), rot = (o.rot ?? 0.012) + 0.006 * Math.sin(t * 1.1), z = o.z ?? 1;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = lg(ctx, 0, 0, W, H, [[0, '#121834'], [0.5, '#0a0e22'], [1, '#05070f']]); ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.filter = 'blur(30px)'; ctx.fillStyle = 'rgba(120,140,220,0.25)'; ctx.fillRect(-40, 120, 160, 900); ctx.fillStyle = 'rgba(60,70,130,0.25)'; ctx.beginPath(); ctx.ellipse(800, 120, 260, 70, 0.1, 0, TAU); ctx.fill(); ctx.restore();
    ctx.translate(540 + dr.x, 980 + dr.y); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-540, -980);
    // the case, then the glass and its glow on the dark around it
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(60px)'; ctx.fillStyle = 'rgba(110,140,255,0.28)'; ctx.fillRect(60, 40, 960, 1960); ctx.restore();
    ctx.fillStyle = '#16171c'; ctx.beginPath(); ctx.roundRect(52, 18, 976, 2100, 96); ctx.fill(); ctx.strokeStyle = 'rgba(160,170,200,0.35)'; ctx.lineWidth = 3; ctx.stroke();
    const R = s3ePovScreen(ctx, t, { x: 74, y: 40, w: 932, h: 2060, hover: o.hover, sendGlow: o.sendGlow, typed: o.typed, v3: o.v3 });
    ctx.fillStyle = '#05060a'; ctx.beginPath(); ctx.roundRect(470, 58, 140, 40, 20); ctx.fill();
    // the glass: a faint sheen and smudges
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 74, 40, 1006, 900, [[0, 'rgba(255,255,255,0.05)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0.03)']]); ctx.fillRect(74, 40, 932, 2060); ctx.restore();
    // the thumbs: the one nearer the key works, the other hovers; a press dips the tip
    const S = (o.P || S3E_P).skin, K = R.K, typ = R.typ, tgt = o.thumbAt ? o.thumbAt(K) : null;
    let L = [300, 1640 + 10 * Math.sin(t * 2.3)], Rr = [780, 1660 + 10 * Math.sin(t * 2.1 + 1)], pL = 0, pR = 0;
    if (tgt) { const [kx, ky, pr] = tgt; if (kx < 540) { L = [kx, ky]; pL = pr; } else { Rr = [kx, ky]; pR = pr; } }
    s3eThumb(ctx, -1, L[0], L[1] + 14 * pL, pL, S); s3eThumb(ctx, 1, Rr[0], Rr[1] + 14 * pR, pR, S);
    ctx.restore();
}
// where the working thumb is at t: on the key it just pressed (dipped), drifting toward the next while it waits
function s3eThumbAt(t, B = S3E_BURSTS, D = S3E_DEL) {
    return K => { const typ = s3eTyped(t, B, D);
        if (typ.del) { const k = K.BS, pr = Math.max(0, Math.sin((t - typ.last) / 0.06 * Math.PI)); return [k[0], k[1] + 6, 0.6 + 0.4 * pr]; }
        const k = K[typ.key === ' ' ? ' ' : typ.key] || K.h, dt = t - typ.last, pr = clamp(1 - dt / 0.08);
        // the next letter's key: lean toward it after a beat
        let nx = null; for (const [b, w, dt = 0.04] of B) for (let i = 0; i < w.length; i++) { const ti = b + i * dt; if (ti > t && !nx) nx = K[w[i] === ' ' ? ' ' : w[i]]; }
        const lean = nx ? 0.25 * clamp((dt - 0.05) / 0.2) : 0, kk = nx ? [lerp(k[0], nx[0], lean), lerp(k[1], nx[1], lean)] : k;
        return [kk[0], kk[1] - 18 * (1 - pr), pr]; };
}
// V4: the finished message held (S3E_DONE -> the 53.913 cut). The thumb rests off the "?", then creeps up toward send
// (53.10-53.40) and hangs under it with a tremor; at 53.42 a small twitch toward it (the button brightens) that stops
// short; from 53.58 it backs away down the glass and hovers there, unsure, the caret blinking in the box
function s3eHoverK(t) {
    const a1 = easeInOut(clamp((t - 53.10) / 0.30), 2), tw = Math.sin(Math.PI * clamp((t - 53.42) / 0.15)), a2 = easeInOut(clamp((t - 53.58) / 0.26), 2);
    return { a1, tw, a2, glow: 0.22 * a1 * (1 - 0.6 * a2) + 0.6 * tw };
}
function s3eHoverAt(t) {
    return K => { const q = K['?'], S = K.SEND, h = s3eHoverK(t), p0 = [q[0], q[1] - 18], hv = [S[0] - 34, S[1] + 98], bk = [S[0] - 150, S[1] + 310];
        let x = lerp(lerp(p0[0], hv[0], h.a1), bk[0], h.a2), y = lerp(lerp(p0[1], hv[1], h.a1), bk[1], h.a2);
        x += 10 * h.tw; y -= 48 * h.tw;
        const tr = clamp((t - 53.2) / 0.25); x += tr * (2.6 * Math.sin(t * 23.1) + 1.6 * Math.sin(t * 37.7)); y += tr * (2.2 * Math.sin(t * 19.3 + 1) + 1.3 * Math.sin(t * 41.9));
        return [x, y, 0.2 * h.tw]; };
}

// ================================================================ the shots after N2
// ---------------------------------------------------------------- M1 (48.261-48.696): the glock giggle -> the hallway laugh
shot(S3E_T.m1, S3E_T.n3, (ctx, lt, t) => s3eMemory(ctx, s3eMEM.corridor, t, S3E_T.m1, S3E_T.n3, { seed: 1 }), { post: S3E_MEMPOST });

// ---------------------------------------------------------------- N3 (48.696-49.565): ECU his eye in the dark, the
// phone's screen in the cornea; the eye darts after the memory, a blink; on the 49.130 clap it flinches (a squeeze,
// a jolt) and opens again
const S3E_R = { img: null };
function s3eReflPhone() {
    if (S3E_R.img) return S3E_R.img;
    const big = mkCanvas(W, H), b = big.getContext('2d'); s3ePov(b, 52.6, { thumbAt: s3eThumbAt(52.6, S3E_BURSTS_V3, S3E_DEL_V3), typed: s3eTyped(52.6, S3E_BURSTS_V3, S3E_DEL_V3), v3: true });
    const N = 256, src = mkCanvas(N, N), x = src.getContext('2d'); x.fillStyle = '#04050a'; x.fillRect(0, 0, N, N); x.fillStyle = 'rgba(70,90,160,0.6)'; x.fillRect(0, 0, 40, N);
    x.drawImage(big, 0, 0, W, H, 76, 24, 104, 185);
    const pass = (from, horiz) => { const c = mkCanvas(N, N), y = c.getContext('2d'), S = 64;
        for (let i = 0; i < S; i++) { const u0 = i / S, u1 = (i + 1) / S, m = u => 0.5 + Math.sin((u - 0.5) * Math.PI) / 2, a = m(u0) * N, bb = m(u1) * N;
            if (horiz) y.drawImage(from, u0 * N, 0, N / S + 0.5, N, a, 0, bb - a + 0.5, N); else y.drawImage(from, 0, u0 * N, N, N / S + 0.5, 0, a, N, bb - a + 0.5); }
        return c; };
    S3E_R.img = pass(pass(src, true), false); return S3E_R.img;
}
// night over an ECU drawn in day colours: toward moon blue, the top in the pillow's shadow, the screen's light below
function s3eNightECU(ctx, k = 1, below = 0.3) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = 0.6 * k; ctx.fillStyle = '#3c4f8e'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#262e52'], [0.4, '#6a78ae'], [1, '#b8c4ee']]); ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 560, 2000, 100, 1400, [[0, `rgba(140,165,255,${below})`], [1, 'rgba(140,165,255,0)']]); ctx.fillRect(0, 0, W, H);
    ctx.restore();
}
shot(S3E_T.n3, S3E_T.m2, (ctx, lt, t) => {
    const fl = t >= 49.13 ? Math.exp(-(t - 49.13) / 0.09) : 0, sq = t >= 49.12 ? Math.sin(clamp((t - 49.12) / 0.22) * Math.PI) : 0;
    const A = 395 + 45 * easeInOut(clamp(lt / 0.87), 1.6) + 16 * fl;
    const g = saGaze(t, [[48.69, 0.12, 0.3], [48.8, -0.3, 0.22], [48.99, 0.32, 0.34], [49.22, -0.06, 0.42], [49.4, 0.24, 0.3]]);
    ctx.save(); ctx.translate(540 + 7 * fl * Math.sin(t * 95), 960 + 4 * fl); ctx.rotate(0.03 + 0.012 * Math.sin(t * 0.9)); ctx.translate(-540, -960);
    const keep = SA_REFL.img; SA_REFL.img = s3eReflPhone();
    try { saEyeECU(ctx, 560, 960, A, -1, { t, open: 1.0 - 0.5 * sq, blink: saBlink(t, [48.94]), fear: 0.4 + 0.35 * sq, lookX: g[0], lookY: g[1], pupil: 0.95, tremor: 0.7 + 1.6 * fl, refl: 0.9 }); }
    finally { SA_REFL.img = keep; }
    ctx.restore();
    s3eNightECU(ctx, 1, 0.32);
    saTunnel(ctx, 0.35 + 0.35 * fl, { cx: 560, cy: 960, r: 560, blur: 6 });
}, { post: { grade: SA_GRADE.night, vig: 1.15, grain: 0.075 } });

// ---------------------------------------------------------------- M2 (49.565-50.0): the muffle -> the class all turned on him
shot(S3E_T.m2, S3E_T.n4, (ctx, lt, t) => s3eMemory(ctx, s3eMEM.classStare, t, S3E_T.m2, S3E_T.n4, { seed: 2, blur: 2.6, amp: 11 }), { post: S3E_MEMPOST });

// ---------------------------------------------------------------- N4 (50.0-50.435): the cringe. From the ceiling: the
// phone dropped face up on his chest (its feed lights his chin), his hand drags down over his face, the eyes behind
// it squeezed shut, then open and staring
function s3eFeedScreen(ctx, x, y, w, h) {
    const u = w / 900; ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 70 * u); ctx.clip();
    ctx.fillStyle = '#101218'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#f2a46c'; ctx.beginPath(); ctx.arc(x + 110 * u, y + 170 * u, 46 * u, 0, TAU); ctx.fill(); ctx.fillStyle = '#e8eaf0'; ctx.fillRect(x + 180 * u, y + 145 * u, 220 * u, 26 * u); ctx.fillStyle = '#7e8494'; ctx.fillRect(x + 180 * u, y + 186 * u, 150 * u, 18 * u);
    // a photo: the lunch table, warm, friends laughing together
    const py = y + 260 * u, ph = 820 * u; ctx.fillStyle = lg(ctx, x, py, x + w, py + ph, [[0, '#f4c27e'], [0.6, '#d88a5a'], [1, '#8a4a3a']]); ctx.fillRect(x, py, w, ph);
    ctx.fillStyle = 'rgba(255,240,210,0.5)'; ctx.fillRect(x, py + ph * 0.62, w, ph * 0.08);
    for (const [hx, hr, c] of [[0.2, 0.11, '#5a3a30'], [0.48, 0.12, '#3a2a24'], [0.77, 0.105, '#6a4434']]) { const cx = x + w * hx, cy = py + ph * 0.36; ctx.fillStyle = '#e8b890'; ctx.beginPath(); ctx.arc(cx, cy, w * hr * 0.8, 0, TAU); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, cy - w * hr * 0.25, w * hr * 0.82, Math.PI, TAU); ctx.fill();
        ctx.fillStyle = ['#c84a5a', '#3a6a9a', '#d8b040'][Math.round(hx * 3) % 3]; ctx.beginPath(); ctx.ellipse(cx, cy + w * hr * 1.6, w * hr * 1.3, w * hr * 0.9, 0, Math.PI, TAU); ctx.fill(); }
    ctx.fillStyle = '#e8eaf0'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x + (70 + k * 90) * u, py + ph + 70 * u, 22 * u, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#9aa0b0'; ctx.fillRect(x + 50 * u, py + ph + 130 * u, 520 * u, 22 * u); ctx.fillRect(x + 50 * u, py + ph + 170 * u, 380 * u, 22 * u);
    ctx.fillStyle = lg(ctx, x, 0, x + w, 0, [[0, '#6a8ab8'], [1, '#2a3a5a']]); ctx.fillRect(x, py + ph + 240 * u, w, h);
    ctx.restore();
}
function s3eN4Hold(t) {
    const lt = t - S3E_T.n4, drag = easeInOut(clamp(lt / 0.4), 1.7);
    return (ctx, s, P, Lt, ex, glow, pass) => {
        const ph = [-40 * s, 650 * s], ps = 1.15 * s, rot = 0.32 + 0.04 * Math.sin(t * 2), fore = 0.96;
        if (pass === 'halo') { ctx.save(); ctx.translate(ph[0], ph[1]); ctx.rotate(rot); ctx.globalCompositeOperation = 'screen'; const R = 420 * ps; ctx.fillStyle = rg(ctx, 0, 0, 60 * ps, R, [[0, `rgba(160,185,255,${0.3 * glow})`], [1, 'rgba(160,185,255,0)']]); ctx.fillRect(-R, -R, 2 * R, 2 * R); ctx.restore(); return; }
        if (pass === 'edge') { // the screen itself (emissive) and its glow on the fingers that hold its edge
            ctx.save(); ctx.translate(ph[0], ph[1]); ctx.rotate(rot); ctx.scale(ps, ps * fore); s3eFeedScreen(ctx, -69, -145, 138, 290); ctx.restore();
            ctx.save(); ctx.translate(ph[0], ph[1]); ctx.rotate(rot); ctx.scale(ps, ps * fore); { const Cp = cv2Capsule([[-96, 96], [-80, 40], [-64, -22]], [19, 17, 15], 4); cv2CapsulePath(ctx, Cp); ctx.fillStyle = lg(ctx, -96, 0, -60, 0, [[0, col(mix(P.skin.base, '#2a3466', 0.6))], [1, col(mix(P.skin.base, '#8090c8', 0.45))]]); ctx.fill(); ctx.strokeStyle = 'rgba(10,12,24,0.75)'; ctx.lineWidth = 2.2; ctx.stroke();
              ctx.save(); ctx.translate(-66, -12); ctx.rotate(-0.25); ctx.beginPath(); ctx.ellipse(0, 0, 8, 11, 0, 0, TAU); ctx.fillStyle = 'rgba(214,222,250,0.75)'; ctx.fill(); ctx.restore(); } ctx.restore();
            return; }
        // the phone's case (its screen comes in the edge pass), his left hand on its edge
        { const k = cv2Socket(0, 0, s, P, ex, {}, -1), cr = Math.cos(rot), sr = Math.sin(rot), at = (uu, vv) => [ph[0] + (uu * cr - vv * fore * sr) * ps, ph[1] + (uu * sr + vv * fore * cr) * ps], wr = at(-108, 40);
          cvArm2(ctx, k[0], k[1], wr[0], wr[1], s, -1, P, Lt, { kind: 'adult', sleeve: 'tee', col: P.topCol, elbow: [k[0] - 150 * s, k[1] + 230 * s], noHand: true, rootFade: 0 });
          s3eGripHeel(ctx, ph[0], ph[1], ps, rot, fore, -1, P.skin);
          ctx.save(); ctx.translate(ph[0], ph[1]); ctx.rotate(rot); ctx.scale(ps, ps * fore); ctx.beginPath(); ctx.roundRect(-76, -151, 152, 302, 27); ctx.fillStyle = '#1c1d24'; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore(); }
        // the right hand over his face: palm down, the fingers across toward his other ear, dragged down from the eyes
        // to the mouth; the forearm comes in from his side, the elbow out on the pillow
        { const k = cv2Socket(0, 0, s, P, ex, {}, 1), wy = lerp(-60, 250, drag), wr = [lerp(230, 190, drag) * s, wy * s], el = [lerp(520, 470, drag) * s, lerp(120, 330, drag) * s];
          const dir = Math.atan2(-0.12 - 0.15 * drag, -1);
          cvArm2(ctx, k[0], k[1], wr[0], wr[1], s, 1, P, Lt, { kind: 'adult', sleeve: 'tee', col: P.topCol, elbow: el, rootFade: 0, handRot: dir + Math.PI / 2, hand: { pose: { f: [0.16, 0.18, 0.22, 0.28], sp: 0.0, th: { abd: 0.28, opp: 0.18, flex: 0.18 } }, size: 1.12 } }); }
    };
}
shot(S3E_T.n4, S3E_T.m3, (ctx, lt, t) => {
    const C = s3eTopCam(lerp(1.02, 0.97, lt / 0.435), -0.22, 1750), drag = easeInOut(clamp(lt / 0.4), 1.7);
    const sq = clamp(1 - (drag - 0.45) / 0.25), ex = { still: true, blink: 0.92 * sq, squint: 0.6 * sq, shut: 1, browIn: 0.7, browUp: 0.55, press: 0.55, asym: 0.25, frown: 0.3, lookY: 0.1, open: 0.95, pitch: 0.05, breath: saBreath(t, 0.6), shoulders: 0.15 };
    ctx.save(); s3eRoll(ctx, -0.05 + 0.03 * lt);
    s3eRoom(ctx, C, t, { ex, glow: 0.7, light: { v: 420, r: 520, tint: '#a8b8f0' }, hold: s3eN4Hold(t) }, { grade: S3E_TOPGRADE });
    ctx.restore();
}, { post: { grade: SA_GRADE.night, vig: 1.12, grain: 0.075 } });

// ---------------------------------------------------------------- M3 (50.435-50.870): the lunch melody -> he turned away
shot(S3E_T.m3, S3E_T.m4, (ctx, lt, t) => s3eMemory(ctx, s3eMEM.lunchTurn, t, S3E_T.m3, S3E_T.m4, { seed: 3 }), { post: S3E_MEMPOST });
// ---------------------------------------------------------------- M4 (50.870-51.304): his own practised smile in the mirror
shot(S3E_T.m4, S3E_T.n5, (ctx, lt, t) => s3eMemory(ctx, s3eMEM.mirror, t, S3E_T.m4, S3E_T.n5, { seed: 4, amp: 20 }), { post: S3E_MEMPOST });

// ---------------------------------------------------------------- N5 (51.304-52.174): from the ceiling, wider, the
// nightstand beside his head: the clock reads 3:12. The phone lies face down on his chest; he turns his head to the
// red digits, a long breath out; on the 51.739 clap he lifts the phone again and its light comes back up his face
// while the camera drifts back over him
shot(S3E_T.n5, S3E_T.n6, (ctx, lt, t) => {
    // V3 integration (freeze scan): the camera creeps from the shot's first frame (it used to wait for 51.6, and with
    // the head already turned 51.5-51.6 read as a held picture); a breath in before the long breath out, the shoulders
    // with it; the eyes read the digits in small saccades; the turned head drifts on a little and settles; the phone
    // rocks under his hand on the breath
    const u = 0.3 * clamp((t - S3E_T.n5) / (S3E_T.n6 - S3E_T.n5)) + 0.7 * s3eSm(t, 51.6, S3E_T.n6, 1.6), C = s3eTopCam(lerp(1.08, 1.0, u), lerp(-0.12, -0.16, u), lerp(1220, 1380, u), 0, lerp(0.28, 0.17, u));
    const bump = (a, b) => Math.sin(clamp((t - a) / (b - a)) * Math.PI);
    const up = easeInOut(clamp((t - 51.739) / 0.26), 2), lit = easeOut(clamp((t - 51.8) / 0.12), 2), inh = bump(51.31, 51.47), sigh = bump(51.44, 51.86);
    const look = easeInOut(clamp((t - 51.31) / 0.18), 2) * (1 - easeInOut(clamp((t - 51.72) / 0.18), 2)) * (1 + 0.12 * bump(51.42, 51.72));
    const g = saGaze(t, [[51.3, 0.1, 0.3], [51.36, 0.75, 0.05], [51.45, 0.84, 0.02], [51.55, 0.72, 0.09], [51.63, 0.81, 0.04], [51.76, 0.1, 0.9], [51.95, 0.02, 1.1]]);
    const ex = { still: true, yaw: 0.3 * look, lookX: g[0], lookY: Math.min(g[1], 0.6), browIn: 0.35 + 0.15 * lit + 0.06 * inh, browUp: 0.35 + 0.1 * sigh, press: 0.25 - 0.15 * sigh, open: 0.85 - 0.12 * clamp(g[1]) - 0.06 * sigh, jaw: 0.07 * sigh, pitch: 0.04 + 0.1 * up - 0.03 * inh, shoulders: 0.1 * inh - 0.14 * sigh, breath: saBreath(t, 0.5) + 0.45 * inh - 0.6 * sigh, blink: saBlink(t, [51.52, 51.99]) };
    ctx.save(); s3eRoll(ctx, lerp(0.03, -0.01, u));
    const F = s3eRoom(ctx, C, t, { ex, glow: lit, hold: s3eHold({ pu: lerp(-10 + 3 * inh - 4 * sigh, 0, up), pv: lerp(600 - 8 * inh + 10 * sigh, 390, up), fore: lerp(1.0, 0.72, up), rot: lerp(0.2 + 0.03 * inh - 0.04 * sigh, 0.04, up), ps: 1.2 }), moonLit: { k: 0.34 * (1 - lit) } }, { grade: S3E_TOPGRADE });
    // the digits' red on the cheek turned to them
    if (F) s3eInFrame(ctx, F, () => { ctx.globalCompositeOperation = 'screen'; const R2 = 300 * F.s; ctx.fillStyle = rg(ctx, 230 * F.s, 20 * F.s, 10, R2, [[0, `rgba(255,70,50,${0.18 * look + 0.06})`], [1, 'rgba(255,70,50,0)']]); ctx.fillRect(230 * F.s - R2, 20 * F.s - R2, 2 * R2, 2 * R2); });
    ctx.restore();
}, { post: { grade: SA_GRADE.night, vig: 1.08, grain: 0.07 } });

// ---------------------------------------------------------------- N6 (52.174-53.913): his POV, the chat with Lily. V4:
// it opens on "hey can I sit with", stalled, the caret blinking; "you guys" on the 52.391 tick, "tomorrow?" on 52.717;
// then the whole message holds, readable, 0.91 s (53.0-53.913): the thumb creeps to send, twitches, backs away, while
// the lens eases in on the words (z 1 -> ~1.065 about the box)
shot(S3E_T.n6, S3E_T.n7, (ctx, lt, t) => {
    // the hover takes over once the "?" key's press has released (s3eThumbAt lifts the thumb 18 px over 0.08 s)
    const done = t >= S3E_DONE + 0.08, h = s3eHoverK(t), hold = easeInOut(clamp((t - 52.95) / 0.96), 1.6);
    s3ePov(ctx, t, { thumbAt: done ? s3eHoverAt(t) : s3eThumbAt(t), sendGlow: done ? h.glow : 0, z: 1 + 0.02 * easeInOut(clamp(lt / 1.0), 1.5) + 0.045 * hold, rot: 0.014 - 0.01 * lt });
}, { post: { grade: SA_GRADE.night, vig: 1.0, grain: 0.065 } });

// ---------------------------------------------------------------- N7 (53.913-54.348, V4: cut on the bar): from the
// ceiling, closer: the doubt comes in as we cut (the brows, the mouth pressed, the eyes flicking back over it), a
// swallow, a small shake of the head
shot(S3E_T.n7, S3E_T.n8, (ctx, lt, t) => {
    const C = s3eTopCam(lerp(0.63, 0.6, s3eSm(t, S3E_T.n7, S3E_T.n8, 1.5)), -0.07, 2050), d = easeInOut(clamp((t - 53.913) / 0.2), 2), sw = saSwallow(t, 54.02);
    const g = saGaze(t, [[53.47, 0.0, 1.0], [53.62, 0.18, 1.05], [53.8, -0.1, 1.1], [53.95, 0.22, 0.95], [54.05, -0.2, 1.0], [54.15, 0.15, 1.05], [54.27, -0.05, 1.1]]);
    const shake = Math.sin(clamp((t - 54.12) / 0.22) * Math.PI * 2) * 0.09 * clamp((t - 54.12) / 0.05);
    const ex = { still: true, browIn: 0.25 + 0.55 * d, browUp: 0.35 - 0.1 * d + 0.25 * (1 - d) * clamp(lt / 0.2), press: 0.15 + 0.45 * d + sw.press, frown: 0.35 * d, asym: 0.15 * d, neck: sw.neck, pitch: 0.14 + sw.pitch, yaw: shake, lookX: g[0], lookY: Math.min(g[1], 0.6), open: 0.78 - 0.1 * d, smile: 0.12 * (1 - d) * clamp(lt / 0.15), breath: saBreath(t, 0.5), blink: saBlink(t, [54.24]) };
    ctx.save(); s3eRoll(ctx, lerp(0.01, -0.02, s3eSm(t, S3E_T.n7, S3E_T.n8, 1.3)));
    s3eRoom(ctx, C, t, { ex, glow: 0.97 + 0.03 * Math.sin(t * 5.3), hold: s3eHold({ pu: 0, pv: 390, fore: 0.7, rot: 0.03 }) }, { grade: S3E_TOPGRADE });
    ctx.restore();
}, { post: { grade: SA_GRADE.night, vig: 1.12, grain: 0.07 } });

// ---------------------------------------------------------------- N8 (54.348-55.0): POV: the whole message again, the
// thumb back under send... V4: at 54.43 it slides down to the backspace; held from 54.50: the letters go one by one,
// then faster, until the box is empty again (54.95)
shot(S3E_T.n8, S3E_T.n9, (ctx, lt, t) => {
    const go = easeInOut(clamp((t - 54.43) / 0.07), 2), hov = 1 - go;
    const thumb = K => { if (t < S3E_DEL[0]) { const S = K.SEND, B = K.BS, hv = [S[0] - 30 + 3 * Math.sin(t * 23.1), S[1] + 84 + 2.5 * Math.sin(t * 19.3)];
        return [lerp(hv[0], B[0], go), lerp(hv[1], B[1] + 6, go), 0.6 * go]; } return s3eThumbAt(t)(K); };
    s3ePov(ctx, t, { thumbAt: thumb, sendGlow: 0.45 * hov + 0.25, z: 1.05 + 0.02 * easeInOut(clamp(lt / 0.65), 1.5), rot: 0.002 - 0.008 * lt });
}, { post: { grade: SA_GRADE.night, vig: 1.04, grain: 0.065 } });

// ---------------------------------------------------------------- N9 (55.0-55.652): from the ceiling: he lowers the
// phone face down onto his chest; at 55.217 (the STOP) its light dies; the dark, the moon on his face, his eyes open
// at the ceiling: a blink, a breath, the heart (55.27)
shot(S3E_T.n9, S3E_T.reveal, (ctx, lt, t) => {
    const v9 = clamp((t - S3E_T.n9) / (S3E_T.reveal - S3E_T.n9)), C = s3eTopCam(lerp(1.05, 1.0, 0.8 * s3eSm(t, S3E_T.n9, S3E_T.reveal, 1.4) + 0.2 * v9), -0.2, 1750), dn = easeInOut(clamp((t - 55.0) / 0.21), 2), off = t >= S3E_T.stop ? 0 : 1, hb = saHeart(t);
    const ex = { still: true, browIn: 0.3, browUp: 0.4, press: 0.2, open: 1.0, lookX: 0.02 * Math.sin(t * 3) + 0.14 * s3eSm(t, 55.47, 55.55), lookY: lerp(0.9, 0.05, easeInOut(clamp((t - 55.15) / 0.2), 2)), pitch: lerp(0.14, 0.02, dn), breath: saBreath(t, 0.6), blink: saBlink(t, [55.36]), neck: 0.15 * hb };
    ctx.save(); ctx.translate(540, 900); ctx.scale(1 + 0.012 * hb, 1 + 0.012 * hb); ctx.translate(-540, -900); s3eRoll(ctx, -0.02);
    s3eRoom(ctx, C, t, { ex, glow: off * (1 - 0.6 * dn), hold: s3eHold({ pu: lerp(0, -10, dn), pv: lerp(390, 610, dn), fore: lerp(0.7, 1.0, dn), rot: lerp(0.03, 0.18, dn), ps: 1.2 }), moonLit: { k: 0.4 * (1 - off * (1 - dn)), r: 400, v: -10 } }, { grade: off ? S3E_TOPGRADE : S3E_DARKGRADE });
    ctx.restore();
}, { post: (lt, t) => ({ grade: SA_GRADE.night, vig: 1.15 + 0.25 * saHeart(t), grain: 0.08 }) });

// ---------------------------------------------------------------- E1 (57.391-59.130): the wide from the foot again,
// 4:12, the first grey at the window; awake, the phone face down under his hand. On the 58.696 stutter the night
// skips forward in 8 jumps: the clock runs to 7:38, the grey turns to morning sun, his eyes finally close
// V4 QC: 57.42-57.77 and 58.20-58.68 read as held pictures: part of the camera move is linear, and he is restless
function s3eE1Cam(t) { const u = 0.75 * s3eSm(t, S3E_T.e1, S3E_T.stut, 1.3) + 0.25 * clamp((t - S3E_T.e1) / (S3E_T.stut - S3E_T.e1)); return s3eCamLook([lerp(-1.1, -1.12, u), lerp(1.8, 1.74, u), lerp(2.84, 2.95, u)], [-1.14, 0.84, 3.9], lerp(1240, 1290, u), { cy: 900 }); }
shot(S3E_T.e1, S3E_T.e2, (ctx, lt, t) => {
    const k = t >= S3E_T.stut ? Math.min(8, Math.floor((t - S3E_T.stut) / 0.05435) + 1) : 0, day = k / 8, C = s3eE1Cam(t);
    const asleep = k >= 4, buzz = k >= 7 ? Math.sin(t * 140) * 1.5 : 0;
    const turn = Math.sin(Math.PI * clamp((t - 57.43) / 0.8)), sigh = Math.sin(Math.PI * clamp((t - 57.98) / 0.62)), heavy = Math.sin(Math.PI * clamp((t - 58.2) / 0.46)), hs = k ? 0 : 1;
    const ex = asleep ? { still: true, blink: 1, shut: 1, browIn: 0.1, press: 0.05, roll: 0.06 * clamp((k - 4) / 3), yaw: 0.08 * clamp((k - 4) / 3), pitch: 0.02, breath: saBreath(t, 0.35) }
        : { still: true, browIn: 0.35 + 0.08 * sigh, browUp: 0.35, press: 0.2 + 0.1 * sigh, open: 0.9 - 0.12 * k - 0.28 * heavy * hs, yaw: 0.17 * turn * hs, lookX: 0.03 * Math.sin(t * 0.7) + 0.35 * turn * hs, lookY: -0.1, pitch: 0.04, shoulders: -0.1 * sigh * hs, breath: saBreath(t, 0.5) + (0.35 * Math.sin(Math.PI * clamp((t - 57.8) / 0.22)) - 0.55 * sigh) * hs, blink: saBlink(t, [57.9, 58.45]) };
    ctx.save(); ctx.translate(540, 900); ctx.scale(1 + 0.015 * k, 1 + 0.015 * k); ctx.translate(-540 + buzz * 0.3, -900);
    s3eRoom(ctx, C, t, { ex, glow: 0, hold: s3eHold({ pu: -10 + buzz + 5 * turn * hs, pv: 600 + 8 * sigh * hs, fore: 1.0, rot: 0.18 + 0.03 * sigh * hs, ps: 1.2 }), moonLit: { k: 0.38 * (1 - day), tint: '#9aa4c8' } },
        { night: 1 - 0.97 * day, dawn: 0.32 + 0.68 * day, moon: 0.8 * (1 - day), clock: 1 - 0.3 * day, winA: 1 - day * day });
    ctx.restore();
    if (k >= 7) { const p = 0.5 + 0.5 * Math.sin(t * 40); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,236,200,${0.05 * p})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: (lt, t) => { const k = t >= S3E_T.stut ? Math.min(8, Math.floor((t - S3E_T.stut) / 0.05435) + 1) / 8 : 0; return { grade: k > 0.5 ? SA_GRADE.home || SA_GRADE.night : SA_GRADE.night, vig: 1.05, grain: 0.07 }; } });

// ---------------------------------------------------------------- E2 (59.130-60.870): the final hit. Morning, the
// classroom door: his hand on the lever again, the very shot that opens the film, run up to its own frame 0 (the door
// shot is drawn at t - 60.870 < 0, where its hand rests with a living tremor); a settle from the hit (a little closer,
// tilted) eases to rest with no velocity left by 60.43, so the last frame flows into frame 0
shot(S3E_T.e2, S3E_T.end, (ctx, lt, t) => {
    const D = saShotAt(0), x = t - S3E_T.end, u = clamp(lt / 1.3), e = 1 - Math.pow(1 - u, 3);
    const v = clamp(lt / (S3E_T.end - S3E_T.e2)), br = Math.pow(Math.sin(Math.PI * v), 2), z = 1 + 0.07 * (1 - e) + 0.006 * br, r = -0.025 * (1 - e) + 0.004 * br, dy = 26 * (1 - e) - 5 * br;
    ctx.save(); ctx.translate(560, 1000); ctx.scale(z, z); ctx.rotate(r); ctx.translate(-560, -1000 + dy);
    D.fn(ctx, x, x, D.b - D.a);
    ctx.restore();
    const fl = Math.exp(-lt / 0.1); if (fl > 0.01) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,236,206,${0.75 * fl})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: (lt, t) => { const p = saShotAt(0).post; return typeof p === 'function' ? p(t - S3E_T.end, t - S3E_T.end) : p; } });
