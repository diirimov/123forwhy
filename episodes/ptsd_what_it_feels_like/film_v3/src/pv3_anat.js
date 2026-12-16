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
    heart: [60, 330], amyg: [[-40, -312], [40, -312]], hypo: [0, -318],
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
const PV3_VEIN = [-1, 1].map(sd => pv3Curve([PV3A.adr[sd < 0 ? 0 : 1], [sd * 60, 600], [-22, 560], [-24, 440], [20, 372], PV3A.heart], 8));
const PV3_ART = [
    [[60, 300], [30, 210], [-10, 190], [-34, 100], [-48, -40], [-58, -180], [-44, -330]],   // right carotid -> brain
    [[60, 300], [30, 210], [20, 190], [38, 100], [48, -40], [58, -180], [44, -330]],         // left carotid -> brain
    [[60, 300], [30, 210], [-60, 130], [-170, 110], [-250, 150], [-290, 330], [-300, 560]],  // right arm
    [[60, 300], [30, 210], [80, 130], [170, 110], [250, 150], [290, 330], [300, 560]],       // left arm
    [[60, 300], [30, 210], [0, 260], [-8, 420], [-6, 640], [0, 820], [-80, 960], [-120, 1180]], // aorta -> right leg
    [[60, 300], [30, 210], [0, 260], [-8, 420], [-6, 640], [0, 820], [80, 960], [120, 1180]],   // aorta -> left leg
    [[60, 330], [-40, 300], [-130, 280], [-190, 330]],                                         // lungs
    [[60, 330], [120, 290], [170, 300], [200, 360]],
].map(p => pv3Curve(p, 8));
// the adrenaline particles: each leaves an adrenal, returns to the heart, goes out along one artery
const PV3_PART = (() => { const r = rngFrom(7101), out = []; for (let i = 0; i < 150; i++) { const sd = i % 2 ? 1 : -1, a = Math.floor(r() * PV3_ART.length);
    const P = PV3_VEIN[sd < 0 ? 0 : 1].concat(PV3_ART[a].slice(1)), L = pv3PolyLen(P);
    out.push({ P, L, d: r() * 0.95, v: 560 + r() * 420, s: 0.7 + r() * 0.7, jx: (r() - 0.5) * 14, jy: (r() - 0.5) * 14, ph: r() * 6 }); } return out; })();
// ---------------------------------------------------------------- the heart: a stylised, clean organ (no gore)
function pv3Heart(ctx, x, y, s, beat, glowK, t) {
    ctx.save(); ctx.translate(x, y); const sq = 1 + 0.15 * beat; ctx.scale(s * sq, s * (1 + 0.09 * beat)); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    glow(ctx, 0, 10, 240 + 90 * beat, '#ff3a2a', (0.3 + 0.5 * beat) * glowK);
    // the great vessels: the superior vena cava (blue, screen left), the pulmonary trunk, the aortic arch (red) over the top
    ctx.strokeStyle = '#3a0a14'; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(-50, -60); ctx.lineTo(-52, -150); ctx.stroke(); ctx.strokeStyle = '#7a8cd8'; ctx.lineWidth = 22; ctx.stroke();
    ctx.strokeStyle = '#3a0a14'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(-6, -60); ctx.bezierCurveTo(-14, -150, 66, -170, 70, -96); ctx.lineTo(72, -40); ctx.stroke(); ctx.strokeStyle = '#e8584a'; ctx.lineWidth = 26; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,200,180,0.6)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-12, -86); ctx.bezierCurveTo(-14, -146, 58, -160, 64, -110); ctx.stroke();
    ctx.strokeStyle = '#3a0a14'; ctx.lineWidth = 28; ctx.beginPath(); ctx.moveTo(14, -50); ctx.quadraticCurveTo(24, -96, -14, -110); ctx.stroke(); ctx.strokeStyle = '#6c7cd0'; ctx.lineWidth = 20; ctx.stroke();
    // the right atrium (screen left) and the left auricle (screen right)
    ctx.fillStyle = '#9a2a3a'; ctx.strokeStyle = '#3a0a14'; ctx.lineWidth = 4; ellipse(ctx, -66, -34, 36, 40, -0.3); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(52, -50); ctx.quadraticCurveTo(92, -66, 94, -40); ctx.quadraticCurveTo(84, -24, 60, -24); ctx.closePath(); ctx.fillStyle = '#c03440'; ctx.fill(); ctx.stroke();
    // the ventricles: a broad base, the apex down and to his left (screen right)
    const body = () => { ctx.beginPath(); ctx.moveTo(-74, -20); ctx.bezierCurveTo(-64, -66, 40, -74, 66, -40); ctx.bezierCurveTo(98, -2, 98, 66, 46, 122); ctx.bezierCurveTo(14, 112, -60, 76, -78, 22); ctx.bezierCurveTo(-84, 4, -82, -8, -74, -20); ctx.closePath(); };
    body(); ctx.fillStyle = rg(ctx, -16, -20, 6, 140, [[0, '#ffae96'], [0.3, '#f0503e'], [0.78, '#a8161e'], [1, '#5a0a12']]); ctx.fill(); ctx.strokeStyle = '#3a0a14'; ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); body(); ctx.clip();
    // the groove between the ventricles with its coronary vessel, small branches, a glassy highlight
    ctx.strokeStyle = 'rgba(80,8,18,0.6)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(30, -62); ctx.bezierCurveTo(18, 0, 30, 60, 40, 122); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,214,180,0.7)'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(30, -62); ctx.bezierCurveTo(18, 0, 30, 60, 40, 122); ctx.moveTo(22, -10); ctx.quadraticCurveTo(-10, 0, -40, 30); ctx.moveTo(26, 30); ctx.quadraticCurveTo(54, 34, 74, 60); ctx.stroke();
    ctx.fillStyle = 'rgba(255,244,236,0.4)'; ellipse(ctx, -38, -24, 16, 26, 0.8); ctx.fill(); ctx.fillStyle = 'rgba(255,244,236,0.25)'; ellipse(ctx, 58, 10, 8, 20, -0.3); ctx.fill();
    ctx.restore();
    ctx.restore();
    glow(ctx, x, y, 100 * s * (1 + 0.4 * beat), '#ffd2b0', 0.45 * beat * glowK);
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
    for (let i = 0; i < 10; i++) { const y0 = 100 + i * 44, w = 170 + i * 13 - Math.max(0, i - 7) * 26, sag = 60 + i * 5;
        for (const sd of [-1, 1]) { ctx.strokeStyle = `rgba(215,235,255,${(0.3 - i * 0.012) * a})`; ctx.lineWidth = 8 - i * 0.3; ctx.beginPath(); ctx.moveTo(sd * 18, y0); ctx.quadraticCurveTo(sd * w * 1.12, y0 + sag * 0.05, sd * w * 0.98, y0 + sag); ctx.stroke(); } }
    ctx.restore();
}
function pv3Lungs(ctx, a, br) {
    if (a <= 0.01) return; ctx.save();
    for (const sd of [-1, 1]) { const ex = 1 + 0.1 * br; ctx.save(); ctx.translate(sd * 22, 120); ctx.scale(sd * ex, 1 + 0.06 * br);
        const p = () => { ctx.beginPath(); ctx.moveTo(18, 10); ctx.bezierCurveTo(60, -30, 130, -6, 170, 90); ctx.bezierCurveTo(210, 190, 226, 330, 210, 420); ctx.bezierCurveTo(150, 400, 80, 420, 30, 440); ctx.bezierCurveTo(sd > 0 ? 70 : 20, 330, sd > 0 ? 80 : 14, 160, 18, 10); ctx.closePath(); };
        p(); ctx.fillStyle = rg(ctx, 110, 200, 10, 260, [[0, `rgba(150,200,255,${0.26 * a})`], [1, `rgba(60,100,190,${0.18 * a})`]]); ctx.fill(); ctx.strokeStyle = `rgba(180,220,255,${0.55 * a})`; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.save(); p(); ctx.clip(); ctx.strokeStyle = `rgba(190,225,255,${0.28 * a})`; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(14, 30 + k * 6); ctx.quadraticCurveTo(70 + k * 10, 120 + k * 40, 110 + k * 16, 200 + k * 46); ctx.stroke(); } ctx.restore();
        ctx.restore(); }
    // the windpipe
    ctx.strokeStyle = `rgba(190,225,255,${0.4 * a})`; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(0, 120); ctx.moveTo(0, 120); ctx.quadraticCurveTo(-20, 140, -50, 160); ctx.moveTo(0, 120); ctx.quadraticCurveTo(20, 140, 50, 160); ctx.stroke();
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
        for (let i = 0; i < 9; i++) { const f = i / 8; ctx.strokeStyle = `rgba(255,${Math.round(110 + 60 * f)},80,${0.3 * k * q})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(sd * (38 + 6 * f), -150 + 70 * f); ctx.quadraticCurveTo(sd * (120 + 40 * f), -60 + 30 * f, sd * (230 + 20 * f), -10 + 20 * f); ctx.stroke(); }
        // deltoid
        for (let i = 0; i < 7; i++) { const f = i / 6; ctx.strokeStyle = `rgba(255,140,90,${0.26 * k * q})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(sd * (220 + 40 * f), 10); ctx.quadraticCurveTo(sd * (300 + 10 * f), 70, sd * (276 + 4 * f), 180); ctx.stroke(); }
        glow(ctx, sd * 180, -40, 160, '#ff6a3a', 0.35 * k);
    }
    ctx.restore();
}
// ---------------------------------------------------------------- the signal and the blood
// the alarm signal: a bright comet along PV3_SIG, u 0..1
function pv3Signal(ctx, u, a) {
    if (a <= 0.01 || u <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const P of PV3_SIG) { const u1 = clamp(u), u0 = Math.max(0, u1 - 0.22);
        pv3PolyPart(ctx, P, 0, u1, 60); ctx.strokeStyle = `rgba(255,200,120,${0.22 * a})`; ctx.lineWidth = 6; ctx.stroke();
        pv3PolyPart(ctx, P, u0, u1, 24); ctx.strokeStyle = `rgba(255,236,190,${0.9 * a})`; ctx.lineWidth = 5; ctx.stroke();
        if (u < 1) { const p = pv3PolyAt(P, u1); glow(ctx, p[0], p[1], 46, '#fff0c8', a); glow(ctx, p[0], p[1], 120, '#ffb050', 0.55 * a); } }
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
// ---------------------------------------------------------------- a small elegant label (screen space)
function pv3Label(ctx, px, py, tx, ty, text, c, a, align = 'left') {
    if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; ctx.font = '700 44px Inter'; if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
    const tw = ctx.measureText(text).width, x0 = align === 'right' ? tx - tw : tx, ex = align === 'right' ? tx + 14 : tx - 14;
    ctx.strokeStyle = col(c, 0.75); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ex, ty - 12); ctx.stroke();
    ctx.fillStyle = col(c, 1); ctx.beginPath(); ctx.arc(px, py, 5, 0, TAU); ctx.fill();
    ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(4,8,20,0.9)'; ctx.lineWidth = 8; ctx.strokeText(text, x0, ty); ctx.fillStyle = col(c, 1); ctx.fillText(text, x0, ty);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; ctx.restore();
}
