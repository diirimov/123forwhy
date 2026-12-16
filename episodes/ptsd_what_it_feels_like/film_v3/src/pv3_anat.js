// ============================================================================
// PTSD V3 · the stress response, drawn as a glowing anatomical plate inside the father's own figure.
// Everything is in HIS torso space (the st2 rig's: shoulder line y = 0, head centre (0, -300), chest 400, waist 680,
// hip 960; screen right = his left side), so the organs sit in the body the rig draws. Medically general:
//   the amygdala (the alarm) -> the hypothalamus -> down the spinal cord (sympathetic) -> the adrenal glands on top
//   of the kidneys -> adrenaline into the blood -> back to the heart and out to the whole body: the heart races,
//   the breath comes fast, the muscles of the neck and shoulders brace.
// Look: ice-blue glass and fine ink lines on a dark plate (the cold present), the heart warm red, adrenaline gold.
// All functions are pure functions of their arguments (time in absolute seconds).
// ============================================================================
'use strict';
// ---------------------------------------------------------------- geometry (torso units)
const PV3A = {
    heart: [34, 262], amyg: [[-40, -312], [40, -312]], hypo: [0, -318],
    adr: [[-112, 608], [112, 608]], kid: [[-120, 690], [120, 690]],
};
// polylines: helpers
function pv3PolyLen(P) { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; }
function pv3PolyAt(P, u) {
    const L = pv3PolyLen(P) * clamp(u); let acc = 0;
    for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (acc + d >= L) { const f = d ? (L - acc) / d : 0; return [lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f)]; } acc += d; }
    return P[P.length - 1].slice();
}
function pv3PolyPart(ctx, P, u0, u1, n = 40) { ctx.beginPath(); for (let i = 0; i <= n; i++) { const p = pv3PolyAt(P, lerp(u0, u1, i / n)); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } }
// a smooth polyline through control points (Catmull-Rom sampled), so vessels and nerves curve
function pv3Curve(pts, n = 8) {
    const out = [], N = pts.length, P = i => pts[clamp(i, 0, N - 1)];
    for (let i = 0; i < N - 1; i++) for (let k = 0; k < n; k++) { const u = k / n, p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), u2 = u * u, u3 = u2 * u;
        out.push([0, 1].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u3))); }
    out.push(pts[N - 1].slice()); return out;
}
// the nerve signal: from the amygdala to the hypothalamus, down the brainstem and the spinal cord, out to each adrenal
const PV3_SIG = [-1, 1].map(sd => pv3Curve([PV3A.amyg[sd < 0 ? 0 : 1], PV3A.hypo, [0, -250], [0, -150], [0, 40], [0, 300], [0, 520], [sd * 40, 580], PV3A.adr[sd < 0 ? 0 : 1]], 10));
// the blood: veins from the adrenals back to the heart, arteries from the heart out to the body
const PV3_VEIN = [-1, 1].map(sd => pv3Curve([PV3A.adr[sd < 0 ? 0 : 1], [sd * 60, 600], [-22, 560], [-24, 420], [-10, 330], PV3A.heart], 8));
const PV3_ART = [
    [[34, 250], [10, 160], [-10, 190], [-34, 100], [-48, -40], [-58, -180], [-44, -330]],   // right carotid -> brain
    [[34, 250], [10, 160], [20, 190], [38, 100], [48, -40], [58, -180], [44, -330]],         // left carotid -> brain
    [[34, 250], [10, 160], [-60, 130], [-170, 110], [-250, 150], [-290, 330], [-300, 560]],  // right arm
    [[34, 250], [10, 160], [80, 130], [170, 110], [250, 150], [290, 330], [300, 560]],       // left arm
    [[34, 250], [10, 160], [0, 260], [-8, 420], [-6, 640], [0, 820], [-80, 960], [-120, 1180]], // aorta -> right leg
    [[34, 250], [10, 160], [0, 260], [-8, 420], [-6, 640], [0, 820], [80, 960], [120, 1180]],   // aorta -> left leg
    [[34, 262], [-40, 230], [-130, 240], [-190, 300]],                                         // lungs
    [[34, 262], [110, 230], [170, 260], [200, 320]],
].map(p => pv3Curve(p, 8));
// the adrenaline particles: each leaves an adrenal, returns to the heart, goes out along one artery
const PV3_PART = (() => { const r = rngFrom(7101), out = []; for (let i = 0; i < 150; i++) { const sd = i % 2 ? 1 : -1, a = Math.floor(r() * PV3_ART.length);
    const P = PV3_VEIN[sd < 0 ? 0 : 1].concat(PV3_ART[a].slice(1)), L = pv3PolyLen(P);
    out.push({ P, L, d: r() * 0.35, v: 900 + r() * 600, s: 0.7 + r() * 0.7, jx: (r() - 0.5) * 14, jy: (r() - 0.5) * 14, ph: r() * 6 }); } return out; })();
// ---------------------------------------------------------------- the heart: a stylised, clean organ (no gore)
function pv3Heart(ctx, x, y, s, beat, glowK, t) {
    // front view, as in an anatomy plate: the right atrium on the viewer's left, the right ventricle in front, the left
    // ventricle forming the apex down and to the viewer's right, the aorta arching over to the viewer's right behind the
    // pulmonary trunk, the superior vena cava rising on the left; the coronary groove with its vessel. On a beat the
    // ventricles squeeze (a small squash toward the base) and the whole organ glows
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.08); const sq = 1 - 0.07 * beat; ctx.scale(s * (1 + 0.05 * beat), s * sq); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const ink = '#2a060e', tube = (pts, w, c, hl) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); if (pts.length === 4) ctx.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]); else ctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
        ctx.strokeStyle = ink; ctx.lineWidth = w + 6; ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); if (hl) { ctx.strokeStyle = hl; ctx.lineWidth = w * 0.22; ctx.save(); ctx.translate(-w * 0.22, 0); ctx.stroke(); ctx.restore(); } };
    glow(ctx, 10, 20, 170 + 60 * beat, '#ff3a2a', (0.22 + 0.4 * beat) * glowK);
    // behind: the aortic arch (rises behind the trunk, arches to the viewer's right and descends behind the heart), its branches, the SVC
    tube([[-10, -60], [-20, -150], [60, -170], [62, -90]], 26, '#d2453c', 'rgba(255,190,170,0.55)');
    for (const [x0, x1] of [[4, -2], [24, 22], [42, 48]]) tube([[x0, -150], [(x0 + x1) / 2, -175], [x1, -200]], 8, '#c23c36');
    tube([[-52, -40], [-56, -120], [-54, -196]], 22, '#5e72c8', 'rgba(200,215,255,0.5)');
    // the right atrium (viewer's left) and the left auricle peeking out on the viewer's right
    ctx.fillStyle = rg(ctx, -76, -60, 4, 56, [[0, '#c0505a'], [1, '#6a1826']]); ctx.strokeStyle = ink; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-46, -78); ctx.bezierCurveTo(-90, -86, -100, -30, -88, 4); ctx.bezierCurveTo(-80, 26, -60, 22, -48, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a8303a'; ctx.beginPath(); ctx.moveTo(56, -56); ctx.bezierCurveTo(78, -74, 100, -62, 96, -42); ctx.bezierCurveTo(90, -30, 74, -28, 60, -32); ctx.closePath(); ctx.fill(); ctx.stroke();
    // the ventricles: an asymmetric rounded cone, broad base up and to the left, the apex down and to the right
    const vent = () => { ctx.beginPath(); ctx.moveTo(-58, -40); ctx.bezierCurveTo(-78, -4, -72, 34, -44, 54); ctx.bezierCurveTo(-8, 80, 36, 100, 76, 112);
        ctx.bezierCurveTo(98, 96, 104, 46, 92, 4); ctx.bezierCurveTo(84, -26, 66, -50, 38, -58); ctx.bezierCurveTo(8, -64, -30, -60, -58, -40); ctx.closePath(); };
    vent(); ctx.fillStyle = rg(ctx, -24, -30, 6, 150, [[0, '#f07a6a'], [0.35, '#d23a36'], [0.75, '#8e1622'], [1, '#4c0812']]); ctx.fill();
    ctx.save(); vent(); ctx.clip();
    // muscle striations sweeping from the base to the apex, faint
    ctx.strokeStyle = 'rgba(90,10,20,0.22)'; ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) { const x0 = -60 + i * 16; ctx.beginPath(); ctx.moveTo(x0, -60); ctx.bezierCurveTo(x0 + 10, -10, x0 + 30, 40, 76 - (8 - i) * 6, 112); ctx.stroke(); }
    // the anterior interventricular groove: a soft fold with its coronary vessel and a branch
    ctx.strokeStyle = 'rgba(70,6,16,0.55)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(30, -58); ctx.bezierCurveTo(24, -6, 40, 56, 66, 108); ctx.stroke();
    ctx.strokeStyle = '#f2b08a'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(30, -58); ctx.bezierCurveTo(24, -6, 40, 56, 66, 108); ctx.moveTo(30, 10); ctx.quadraticCurveTo(2, 22, -20, 52); ctx.moveTo(40, 46); ctx.quadraticCurveTo(66, 48, 86, 70); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,200,170,0.5)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-56, -36); ctx.bezierCurveTo(-30, -48, 0, -52, 28, -54); ctx.stroke();   // the atrioventricular groove
    ctx.fillStyle = 'rgba(255,238,228,0.32)'; ellipse(ctx, -30, -22, 22, 12, -0.4); ctx.fill(); ctx.fillStyle = 'rgba(255,238,228,0.18)'; ellipse(ctx, 70, 30, 7, 22, -0.25); ctx.fill();
    ctx.restore();
    vent(); ctx.strokeStyle = ink; ctx.lineWidth = 3.5; ctx.stroke();
    // in front: the pulmonary trunk leaving the right ventricle, up and to the viewer's right, splitting under the arch
    tube([[8, -50], [14, -100], [30, -122]], 22, '#6878cc', 'rgba(210,220,255,0.5)');
    tube([[30, -122], [44, -132], [84, -126]], 12, '#6070c4'); tube([[24, -118], [0, -130], [-34, -122]], 11, '#6070c4');
    ctx.restore();
    glow(ctx, x + 10 * s, y + 20 * s, 80 * s * (1 + 0.4 * beat), '#ffd2b0', 0.4 * beat * glowK);
}
// ---------------------------------------------------------------- the brain, seen from the front (glass), with the amygdalae
function pv3BrainPath(ctx) {
    ctx.beginPath(); ctx.moveTo(0, -520);
    ctx.bezierCurveTo(70, -528, 126, -486, 132, -420); ctx.bezierCurveTo(138, -370, 128, -330, 112, -300); ctx.bezierCurveTo(100, -282, 72, -286, 56, -300);
    ctx.bezierCurveTo(40, -280, 22, -270, 0, -268); ctx.bezierCurveTo(-22, -270, -40, -280, -56, -300); ctx.bezierCurveTo(-72, -286, -100, -282, -112, -300);
    ctx.bezierCurveTo(-128, -330, -138, -370, -132, -420); ctx.bezierCurveTo(-126, -486, -70, -528, 0, -520); ctx.closePath();
}
let PV3_FOLDS = null;
function pv3Brain(ctx, a, alarm, t) {
    if (!PV3_FOLDS) { const r = rngFrom(53); PV3_FOLDS = []; for (let i = 0; i < 64; i++) { let x = -130 + r() * 260, y = -520 + r() * 250, an = r() * TAU; const pts = [[x, y]], turn = (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.4);
        for (let k = 0; k < 9; k++) { an += turn * (0.6 + 0.6 * Math.sin(k * 0.8 + i)); x += Math.cos(an) * 8; y += Math.sin(an) * 8; pts.push([x, y]); } PV3_FOLDS.push(pts); } }
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha = a;
    // brainstem into the cord
    ctx.fillStyle = 'rgba(90,140,220,0.45)'; ctx.beginPath(); ctx.moveTo(-18, -280); ctx.quadraticCurveTo(-22, -220, -12, -150); ctx.lineTo(12, -150); ctx.quadraticCurveTo(22, -220, 18, -280); ctx.closePath(); ctx.fill();
    pv3BrainPath(ctx); ctx.fillStyle = rg(ctx, -30, -440, 10, 230, [[0, 'rgba(120,170,255,0.42)'], [0.7, 'rgba(50,90,180,0.5)'], [1, 'rgba(20,40,100,0.6)']]); ctx.fill();
    ctx.save(); pv3BrainPath(ctx); ctx.clip(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const pts of PV3_FOLDS) { smoothPath(ctx, pts, false, 0.6); ctx.strokeStyle = 'rgba(10,22,60,0.32)'; ctx.lineWidth = 4.5; ctx.stroke(); ctx.save(); ctx.translate(1.5, 2); smoothPath(ctx, pts, false, 0.6); ctx.strokeStyle = 'rgba(200,228,255,0.2)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
    // the midline between the hemispheres
    ctx.strokeStyle = 'rgba(6,12,40,0.8)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -522); ctx.quadraticCurveTo(-4, -420, 0, -330); ctx.stroke();
    ctx.restore();
    pv3BrainPath(ctx); ctx.strokeStyle = 'rgba(170,215,255,0.7)'; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = 'rgba(150,200,255,0.14)'; ctx.lineWidth = 16; ctx.stroke();
    ctx.restore();
    // the amygdalae: two small almonds deep in the temporal lobes. The alarm: they flare red-orange and ring outward
    if (alarm > 0.005) for (const [x, y] of PV3A.amyg) {
        glow(ctx, x, y, 70 + 50 * alarm, '#ff5a2a', 0.85 * alarm);
        ctx.save(); ctx.translate(x, y); ctx.rotate(x < 0 ? 0.5 : -0.5); ctx.fillStyle = `rgba(255,${Math.round(lerp(150, 230, alarm))},${Math.round(lerp(90, 170, alarm))},${clamp(0.4 + 0.6 * alarm)})`; ellipse(ctx, 0, 0, 9, 15); ctx.fill(); ctx.restore();
    }
}
// rings of alarm spreading from the amygdala (each on a beat)
function pv3AlarmRings(ctx, t, times) {
    for (const t0 of times) { const d = t - t0; if (d < 0 || d > 0.6) continue; const u = d / 0.6;
        for (const [x, y] of PV3A.amyg) { ctx.strokeStyle = `rgba(255,120,70,${0.7 * (1 - u)})`; ctx.lineWidth = 4 * (1 - u) + 1; ctx.beginPath(); ctx.arc(x, y, 14 + 120 * easeOut(u), 0, TAU); ctx.stroke(); } }
}
// ---------------------------------------------------------------- skeleton hints, lungs, kidneys + adrenals, muscles
function pv3Bones(ctx, a) {
    if (a <= 0.01) return; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // the spine: vertebrae from the skull base to the pelvis
    for (let y = -150; y < 1000; y += 34) { const w = y < 40 ? 22 : y < 560 ? 28 : 34; ctx.fillStyle = `rgba(200,225,255,${0.13 * a})`; ctx.beginPath(); ctx.roundRect(-w, y, 2 * w, 24, 9); ctx.fill(); ctx.strokeStyle = `rgba(210,232,255,${0.3 * a})`; ctx.lineWidth = 1.6; ctx.stroke(); }
    // clavicles, sternum, ribs
    ctx.strokeStyle = `rgba(215,235,255,${0.34 * a})`; ctx.lineWidth = 10;
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 22, 60); ctx.quadraticCurveTo(sd * 130, 30, sd * 250, 44); ctx.stroke(); }
    ctx.fillStyle = `rgba(210,232,255,${0.14 * a})`; ctx.beginPath(); ctx.roundRect(-18, 66, 36, 330, 14); ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
    // ribs: each a shaded band (a lit upper edge, a shadowed lower edge), the lower ones joined to the sternum by
    // pale costal cartilage; a soft intercostal shadow between them
    for (let i = 0; i < 10; i++) { const y0 = 100 + i * 44, w = 170 + i * 13 - Math.max(0, i - 7) * 26, sag = 60 + i * 5, al = (0.3 - i * 0.012) * a, lw = 9 - i * 0.3;
        for (const sd of [-1, 1]) { const path = (dy = 0) => { ctx.beginPath(); ctx.moveTo(sd * 18, y0 + dy); ctx.quadraticCurveTo(sd * w * 1.12, y0 + sag * 0.05 + dy, sd * w * 0.98, y0 + sag + dy); };
            path(lw * 0.9); ctx.strokeStyle = `rgba(10,24,60,${0.5 * al})`; ctx.lineWidth = lw * 1.6; ctx.stroke();                        // the intercostal shadow below
            path(); ctx.strokeStyle = `rgba(150,190,240,${al})`; ctx.lineWidth = lw; ctx.stroke();                                         // the rib
            path(-lw * 0.28); ctx.strokeStyle = `rgba(235,246,255,${0.9 * al})`; ctx.lineWidth = lw * 0.3; ctx.stroke();                     // its lit upper edge
            if (i >= 6) { ctx.strokeStyle = `rgba(200,225,255,${0.6 * al})`; ctx.lineWidth = lw * 0.7; ctx.beginPath(); ctx.moveTo(sd * w * 0.98, y0 + sag); ctx.quadraticCurveTo(sd * w * 0.6, y0 + sag + 30, sd * 20, 300 + (i - 6) * 22); ctx.stroke(); } } }
    ctx.restore();
}
function pv3Lungs(ctx, a, br) {
    // two lungs that inflate on the breath (br 0..1): the right lung (viewer's left) in three lobes, the left lung in two
    // with the notch for the heart; the windpipe and a branching bronchial tree
    if (a <= 0.01) return; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const sd of [-1, 1]) { const ex = 1 + 0.1 * br; ctx.save(); ctx.translate(sd * 22, 120); ctx.scale(sd * ex, 1 + 0.07 * br);
        const notch = sd > 0;   // the cardiac notch on his left lung
        const p = () => { ctx.beginPath(); ctx.moveTo(18, 10); ctx.bezierCurveTo(60, -30, 130, -6, 170, 90); ctx.bezierCurveTo(210, 190, 226, 330, 210, 420); ctx.bezierCurveTo(150, 400, 80, 420, 30, 440);
            if (notch) { ctx.bezierCurveTo(60, 380, 110, 330, 70, 270); ctx.bezierCurveTo(40, 230, 20, 160, 18, 10); } else ctx.bezierCurveTo(20, 330, 14, 160, 18, 10); ctx.closePath(); };
        p(); ctx.fillStyle = rg(ctx, 120, 220, 10, 280, [[0, `rgba(170,210,255,${(0.24 + 0.1 * br) * a})`], [0.7, `rgba(80,120,200,${0.2 * a})`], [1, `rgba(40,70,150,${0.3 * a})`]]); ctx.fill();
        ctx.save(); p(); ctx.clip();
        // the fissures between the lobes
        ctx.strokeStyle = `rgba(20,40,100,${0.55 * a})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(40, 120); ctx.bezierCurveTo(100, 200, 170, 300, 230, 360); ctx.stroke();
        if (!notch) { ctx.beginPath(); ctx.moveTo(90, 190); ctx.quadraticCurveTo(160, 196, 240, 180); ctx.stroke(); }
        ctx.strokeStyle = `rgba(210,235,255,${0.35 * a})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(40, 116); ctx.bezierCurveTo(100, 196, 170, 296, 230, 356); ctx.stroke();
        // alveolar texture: faint stipple in rows (fixed pattern)
        ctx.fillStyle = `rgba(200,230,255,${0.12 * a})`; for (let y = 20; y < 440; y += 22) for (let x = 20 + (y % 44 ? 11 : 0); x < 230; x += 22) { ctx.beginPath(); ctx.arc(x, y, 3.2, 0, TAU); ctx.fill(); }
        // the bronchial tree, branching twice
        const tree = (x, y, ang, len, w, d) => { const x1 = x + Math.cos(ang) * len, y1 = y + Math.sin(ang) * len; ctx.strokeStyle = `rgba(190,225,255,${(0.2 + 0.08 * d) * a})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x1, y1); ctx.stroke();
            if (d > 0) { tree(x1, y1, ang - 0.45, len * 0.72, w * 0.7, d - 1); tree(x1, y1, ang + 0.4, len * 0.7, w * 0.7, d - 1); } };
        tree(20, 40, 1.0, 70, 8, 3);
        ctx.restore();
        p(); ctx.strokeStyle = `rgba(190,225,255,${0.6 * a})`; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.restore(); }
    // the windpipe with its cartilage rings, splitting into the two bronchi
    ctx.strokeStyle = `rgba(190,225,255,${0.4 * a})`; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(0, 120); ctx.moveTo(0, 120); ctx.quadraticCurveTo(-20, 140, -50, 160); ctx.moveTo(0, 120); ctx.quadraticCurveTo(20, 140, 50, 160); ctx.stroke();
    ctx.strokeStyle = `rgba(230,245,255,${0.4 * a})`; ctx.lineWidth = 2; for (let y = -100; y < 115; y += 16) { ctx.beginPath(); ctx.moveTo(-9, y); ctx.quadraticCurveTo(0, y + 4, 9, y); ctx.stroke(); }
    ctx.restore();
}
function pv3Kidneys(ctx, a, fire, t) {
    if (a <= 0.01) return;
    for (const sd of [-1, 1]) { const [kx, ky] = PV3A.kid[sd < 0 ? 0 : 1], [ax, ay] = PV3A.adr[sd < 0 ? 0 : 1];
        ctx.save(); ctx.translate(kx, ky); ctx.scale(sd, 1);
        ctx.beginPath(); ctx.moveTo(0, -64); ctx.bezierCurveTo(44, -66, 54, -10, 44, 30); ctx.bezierCurveTo(34, 70, -10, 76, -22, 50); ctx.bezierCurveTo(-30, 30, -10, 16, -14, 0); ctx.bezierCurveTo(-18, -16, -34, -24, -28, -44); ctx.bezierCurveTo(-22, -60, -10, -64, 0, -64); ctx.closePath();
        ctx.fillStyle = `rgba(150,170,230,${0.22 * a})`; ctx.fill(); ctx.strokeStyle = `rgba(190,215,255,${0.55 * a})`; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
        // the adrenal gland: a small cap on top of the kidney, glowing gold when it fires
        glow(ctx, ax, ay, 50 + 45 * fire, '#ffc24a', 0.75 * fire * a);
        ctx.save(); ctx.translate(ax, ay); ctx.scale(sd, 1); ctx.beginPath(); ctx.moveTo(-26, 16); ctx.quadraticCurveTo(-10, -26, 6, -24); ctx.quadraticCurveTo(26, -10, 30, 18); ctx.quadraticCurveTo(0, 8, -26, 16); ctx.closePath();
        ctx.fillStyle = `rgba(255,${Math.round(lerp(190, 236, fire))},${Math.round(lerp(120, 160, fire))},${(0.4 + 0.6 * fire) * a})`; ctx.fill(); ctx.strokeStyle = `rgba(255,230,180,${0.7 * a})`; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
}
// the neck and shoulder muscles bracing: striated fans that glow warm with the tension k
function pv3Muscles(ctx, k, t) {
    if (k <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    const q = 0.75 + 0.25 * Math.sin(t * 41);
    for (const sd of [-1, 1]) {
        // trapezius: from the neck out to the shoulder point
        for (let i = 0; i < 9; i++) { const f = i / 8; ctx.strokeStyle = `rgba(255,${Math.round(110 + 60 * f)},80,${0.2 * k * q})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sd * (38 + 6 * f), -150 + 70 * f); ctx.quadraticCurveTo(sd * (120 + 40 * f), -60 + 30 * f, sd * (230 + 20 * f), -10 + 20 * f); ctx.stroke(); }
        // deltoid
        for (let i = 0; i < 7; i++) { const f = i / 6; ctx.strokeStyle = `rgba(255,140,90,${0.1 * k * q})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(sd * (220 + 40 * f), 10); ctx.quadraticCurveTo(sd * (300 + 10 * f), 70, sd * (276 + 4 * f), 180); ctx.stroke(); }
        glow(ctx, sd * 180, -40, 160, '#ff6a3a', 0.35 * k);
    }
    ctx.restore();
}
// ---------------------------------------------------------------- the signal and the blood
// the alarm signal: a bright comet along PV3_SIG, u 0..1
function pv3Signal(ctx, u, a, fl = 0) {
    if (a <= 0.01 || u <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const P of PV3_SIG) { const u1 = clamp(u), u0 = Math.max(0, u1 - 0.22);
        pv3PolyPart(ctx, P, 0, u1, 60); ctx.strokeStyle = `rgba(255,200,120,${0.22 * a})`; ctx.lineWidth = 6; ctx.stroke();
        pv3PolyPart(ctx, P, u0, u1, 24); ctx.strokeStyle = `rgba(255,236,190,${0.9 * a})`; ctx.lineWidth = 5; ctx.stroke();
        if (u < 1) { const p = pv3PolyAt(P, u1); glow(ctx, p[0], p[1], 40 + 30 * fl, '#fff0c8', a * (0.75 + 0.25 * fl)); glow(ctx, p[0], p[1], 100 + 80 * fl, '#ffb050', (0.4 + 0.4 * fl) * a); } }
    ctx.restore();
}
// the vessels (faint red arteries, blue veins); g 0..1 = how gold the blood has turned
function pv3Vessels(ctx, a, g) {
    if (a <= 0.01) return; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const P of PV3_VEIN) { pv3PolyPart(ctx, P, 0, 1, 30); ctx.strokeStyle = col(ttHex(mix('#6a8ae0', '#ffcf6a', g)), 0.35 * a); ctx.lineWidth = 6; ctx.stroke(); }
    for (const P of PV3_ART) { pv3PolyPart(ctx, P, 0, 1, 40); ctx.strokeStyle = col(ttHex(mix('#e0505a', '#ffcf6a', g)), 0.3 * a); ctx.lineWidth = 5; ctx.stroke(); }
    ctx.restore();
}
// adrenaline: golden particles; age = seconds since release
function pv3Adrenaline(ctx, age, a, t) {
    if (a <= 0.01 || age <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const p of PV3_PART) { const s = (age - p.d) * p.v; if (s <= 0) continue; const loops = s / p.L, u = loops % 1, fade = loops < 1 ? 1 : 0.7;
        const q = pv3PolyAt(p.P, u), x = q[0] + p.jx * 0.4 + 3 * Math.sin(t * 7 + p.ph), y = q[1] + p.jy * 0.4;
        const inV = s < 330 ? 0.45 : 1; glow(ctx, x, y, 17 * p.s, '#ffb83a', 0.55 * a * fade * inV); ctx.fillStyle = `rgba(255,232,160,${0.9 * a * fade * inV})`; ellipse(ctx, x, y, 3 * p.s, 3 * p.s); ctx.fill(); }
    ctx.restore();
}
// ---------------------------------------------------------------- the nerves: the vagus and the sympathetic chain
// the sympathetic chain: a string of ganglia either side of the spine, from the neck to the abdomen. sy = the signal's
// current height (torso units): the ganglia it has reached stay lit, the one it is passing flashes
const PV3_GANG = (() => { const out = []; for (let y = -120; y <= 640; y += 38) out.push(y); return out; })();
function pv3Nerves(ctx, a, sy, flash, t) {
    if (a <= 0.01) return; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // the vagus nerves: from the brainstem down beside the carotids, behind the heart, into the abdomen (pale, quiet)
    for (const sd of [-1, 1]) { const P = pv3Curve([[sd * 14, -250], [sd * 40, -120], [sd * 46, 40], [sd * 34, 200], [sd * 20, 360], [sd * 30, 520], [sd * 60, 640]], 8);
        pv3PolyPart(ctx, P, 0, 1, 50); ctx.strokeStyle = `rgba(240,230,190,${0.3 * a})`; ctx.lineWidth = 3; ctx.stroke();
        // fine branches to the heart and lungs
        for (const [u, dx, dy] of [[0.45, 60, 20], [0.52, -50, 30], [0.62, 70, 10]]) { const q = pv3PolyAt(P, u); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(q[0] + dx * 0.5 * sd, q[1] + dy, q[0] + dx * sd, q[1] + dy * 2); ctx.stroke(); } }
    // the sympathetic chains
    for (const sd of [-1, 1]) { const x = sd * 50;
        ctx.strokeStyle = `rgba(255,214,150,${0.28 * a})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, PV3_GANG[0]); ctx.lineTo(x, PV3_GANG[PV3_GANG.length - 1]); ctx.stroke();
        for (const gy of PV3_GANG) { const reached = sy >= gy, near = Math.exp(-Math.abs(sy - gy) / 24) * flash, k = (reached ? 0.55 : 0) + near;
            // a short ramus from each ganglion toward the spinal cord
            ctx.strokeStyle = `rgba(255,214,150,${(0.22 + 0.5 * k) * a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(sd * 22, gy - 8); ctx.stroke();
            if (k > 0.05) glow(ctx, x, gy, 18 + 26 * near, '#ffc070', clamp(k) * 0.8 * a);
            ctx.fillStyle = `rgba(255,${Math.round(lerp(214, 246, clamp(k)))},${Math.round(lerp(150, 210, clamp(k)))},${(0.4 + 0.6 * clamp(k)) * a})`; ellipse(ctx, x, gy, 6.5, 9); ctx.fill(); } }
    ctx.restore();
}
// branching vessels: intercostal arteries along the ribs, renal vessels, small twigs at the ends of the limb arteries
const PV3_BRANCH = (() => { const out = [], r = rngFrom(919);
    for (let i = 0; i < 9; i++) { const y0 = 130 + i * 44; for (const sd of [-1, 1]) { const w = 160 + i * 12; out.push(pv3Curve([[sd * 10, y0 + 40], [sd * w * 0.5, y0 + 26], [sd * w * 0.95, y0 + 60]], 6)); } }
    for (const sd of [-1, 1]) out.push(pv3Curve([[sd * 4, 690], [sd * 60, 684], [sd * 100, 690]], 4));
    for (const P0 of [[-300, 560], [300, 560], [-120, 1180], [120, 1180], [-44, -330], [44, -330]]) for (let k = 0; k < 3; k++) { const a = r() * TAU, L = 30 + r() * 40; out.push([P0, [P0[0] + Math.cos(a) * L, P0[1] + Math.sin(a) * L]]); }
    return out; })();
function pv3Branches(ctx, a, g) {
    if (a <= 0.01) return; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const P of PV3_BRANCH) { pv3PolyPart(ctx, P, 0, 1, 14); ctx.strokeStyle = col(ttHex(mix('#e0505a', '#ffcf6a', g)), 0.22 * a); ctx.lineWidth = 2.4; ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- a small elegant label (screen space)
function pv3Label(ctx, px, py, tx, ty, text, c, a, align = 'left') {
    if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; ctx.font = '700 44px Inter'; if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
    const tw = ctx.measureText(text).width, x0 = align === 'right' ? tx - tw : tx, ex = align === 'right' ? tx + 14 : tx - 14;
    ctx.strokeStyle = col(c, 0.75); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ex, ty - 12); ctx.stroke();
    ctx.fillStyle = col(c, 1); ctx.beginPath(); ctx.arc(px, py, 5, 0, TAU); ctx.fill();
    ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(4,8,20,0.9)'; ctx.lineWidth = 8; ctx.strokeText(text, x0, ty); ctx.fillStyle = col(c, 1); ctx.fillText(text, x0, ty);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; ctx.restore();
}
