// ============================================================================
// TETANUS — THE DEADLY SMILE · shots 21–32 (opisthotonus, the mind awake, breathing, no cure, the candle; TODAY:
// the vaccine, kept visually separate; back to 1880: the cold forge, the memory, the genuine smile; the final risus).
// The freeze at 38.382–38.824 (shot 20) is done by tt_main.js.
// ============================================================================
'use strict';
const LT_MEM = { x: -0.6, key: '#ffd08a', amb: '#3a2418', rim: '#ffe6b0', rimK: 0.9, k: 1.05 };
const LT_COLD = { x: 0.6, key: '#c8d4e8', amb: '#141820', rim: '#dce6ff', rimK: 0.6, k: 0.85 };
const LT_CLIN = { x: 0.5, key: '#ffffff', amb: '#5a6a78', rim: '#ffffff', rimK: 0.5, k: 1 };
function c_candle(ctx, x, y, s, t, lit, tOut) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#7a5a2a'; ellipse(ctx, 0, 30, 110, 26); ctx.fill(); ctx.fillStyle = lg(ctx, -40, 0, 40, 0, [[0, '#b8a880'], [0.4, '#fff4dc'], [1, '#a89870']]); ctx.fillRect(-40, -300, 80, 330); ctx.fillStyle = '#f4ecd8'; ellipse(ctx, 0, -300, 40, 10); ctx.fill();
    ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -300); ctx.lineTo(0, -326); ctx.stroke();
    if (lit) { flame(ctx, 0, -330, 26, 110, t, 1, 5); glow(ctx, 0, -380, 460, '#ffb060', 0.5); }
    else { const d = t - tOut; ctx.fillStyle = `rgba(255,120,40,${Math.max(0, 1 - d / 0.4)})`; ellipse(ctx, 0, -326, 5, 5); ctx.fill(); ttSmoke(ctx, t, 0, -330, '#9a9aa8', 0.45 * Math.max(0, 1 - d / 1.6), 4, 7, 520, 0.6); }
    ctx.restore(); }
// breath volume (one breath per bar from 45.441; the second inhale locks half-way on the beat 47.647)
const LOCK_T = 47.647;
function c_breath(t) { const tt = Math.min(t, LOCK_T); return 0.5 - 0.5 * Math.cos(TAU * (tt - 45.441) / 1.765); }

// ============================================================================ V2: OPISTHOTONUS, ANATOMICAL SIDE VIEW
// A lying man seen from the side, head to the left, as a skeleton that bends segment by segment. A = per-region tension
// 0..1 (neck, shoulders, spine, limbs) so the spasm can travel: the neck extends first (head pressed back, chin up), the
// shoulders draw back and up, the thoracic and lumbar spine bow the trunk off the sheet until the weight rests on the
// back of the head and the heels, and last the limbs lock (arms rigid beside the body, fists, wrists flexed; legs
// straight, feet pointed). The contour is built from the skeleton (rib cage, a hollow, taut belly, pelvis, thigh, knee,
// calf), the nightshirt pulls taut over the ribs and hangs from the arch. Origin: the pillow contact; y up is negative.
function cr2(pts, n = 8) { const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const u = k / n, u2 = u * u, u3 = u2 * u; out.push([0, 1].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u3))); } }
    out.push(pts[pts.length - 1]); return out; }
function ttArchBody2(ctx, ox, oy, s, P, A, ex, Lt, t, o = {}) {
    const S = P.skin, sp = o.spasm ?? 0.5, nk = A.neck, shl = A.shoulder, spn = A.spine, lim = A.limbs;
    const j = (i, a = 1) => (Math.sin(t * 37 + i * 1.7) + 0.6 * Math.sin(t * 53 + i * 2.3)) * 1.4 * sp * a;
    ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
    // skeleton (dorsal line = the back surface touching or lifting off the sheet)
    const occ = [96, -64];                                                      // back of the head on the pillow
    const c7 = [250, lerp(-40, -74, Math.max(nk * 0.6, shl)) + j(1)];         // neck base lifts as the neck extends
    const t6 = [370, lerp(-26, -128, spn) + j(2)], l1 = [500, lerp(-26, -206, spn) + j(3)], sac = [620, lerp(-30, -186, spn) + j(4)];
    const heel = [1030, -24], hip = [650, sac[1] - 46 + j(5)];
    const knee = [840, lerp(lerp(hip[1], heel[1] - 46, 0.5) - 34, lerp(hip[1], heel[1] - 46, 0.5) - 26, lim) + j(6)];
    const ank = [1018, -58 + j(7)];
    const dorsal = cr2([[150, -40], c7, t6, l1, sac, [700, sac[1] + 30]], 10);
    // body thickness above the dorsal line: neck 70, rib cage 230 (the chest thrust up), waist 150, pelvis 170
    const TH = [[150, 60], [250, 96], [300, 150], [380, 168 + 10 * spn], [450, 150], [520, 112 - 10 * spn], [600, 126], [700, 112]];
    const th = x => { for (let i = 0; i < TH.length - 1; i++) if (x <= TH[i + 1][0]) return lerp(TH[i][1], TH[i + 1][1], clamp((x - TH[i][0]) / (TH[i + 1][0] - TH[i][0]))); return 140; };
    const ventral = dorsal.map((q, i) => { const a = dorsal[Math.max(0, i - 1)], b = dorsal[Math.min(dorsal.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; const h = th(q[0]); return [q[0] + dy / L * h, q[1] - dx / L * h + j(i + 20, 0.6)]; });
    // shadow under the arch on the sheet (the air gap reads), and the cast pressure points
    ctx.fillStyle = `rgba(20,14,30,${0.35 * spn})`; ctx.beginPath(); dorsal.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.lineTo(700, 0); ctx.lineTo(150, 0); ctx.closePath(); ctx.fill();
    contactShadow(ctx, occ[0] + 10, 4, 110, 0.55); contactShadow(ctx, heel[0], 2, 80, 0.5);
    const shirt = (x0, y0) => lg(ctx, x0, y0 - 260, x0, y0 + 30, [[0, '#f2ece0'], [0.5, '#d2c9b8'], [1, '#7c7466']]);
    // far leg (behind, darker): the shin and the pointed foot
    const kneeF = [knee[0] - 16, knee[1] - 10], ankF = [ank[0] - 30, ank[1] - 14];
    ctx.fillStyle = ttLimbG(ctx, kneeF[0], kneeF[1], ankF[0], ankF[1], 30, ttD(S.base, 0.35), 0.1, -0.4); tube(ctx, kneeF[0], kneeF[1], ankF[0], ankF[1], 34, 22, 3, -1); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.4 / s; ctx.stroke();
    archFoot(ctx, ankF, lim, ttD(S.base, 0.35), S, t, s);
    // far arm (behind the trunk): a rigid sleeve, only the fist shows past the hip
    const sh = [c7[0] + 40, c7[1] - 56 - 16 * shl], wrF = [sh[0] + 290, sh[1] - 20 * lim + j(8)];
    ctx.fillStyle = ttD('#cfc6b4', 0.35); tube(ctx, sh[0] - 6, sh[1] - 4, wrF[0] - 6, wrF[1] - 8, 40, 26, 3, 1); ctx.fill();
    ttHand(ctx, wrF[0] + 20, wrF[1] - 10, 0.42, Math.atan2(wrF[1] - sh[1], wrF[0] - sh[0]) + Math.PI / 2 - 0.4 * lim, 1, Object.assign({}, S, { base: ttD(S.base, 0.3) }), Lt, { arm: false, curl: 0.4 + 0.6 * lim, spread: 0 });
    // trunk in the nightshirt: ventral contour (chest, belly), around the hips and down the thigh to the hem above the
    // knee, back along the underside of the thigh and the dorsal line. The cloth hangs from the arch toward the sheet.
    const hem = [lerp(hip[0], knee[0], 0.78), lerp(hip[1], knee[1], 0.78)], thighTop = cr2([ventral[ventral.length - 1], [hip[0] + 40, hip[1] - 70], [hem[0], hem[1] - 46]], 6);
    const thighBot = [[hem[0], hem[1] + 34], [hip[0] + 40, hip[1] + 52]];
    ctx.beginPath(); ventral.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); thighTop.forEach(q => ctx.lineTo(q[0], q[1]));
    ctx.lineTo(hem[0] + 6, hem[1] + 4); thighBot.forEach(q => ctx.lineTo(q[0], q[1]));
    // the hanging drape under the arch (the shirt falls toward the sheet between the shoulder blades and the buttocks)
    const drop = 16 * spn; for (let i = dorsal.length - 1; i >= 0; i--) { const q = dorsal[i], w = Math.sin(Math.PI * clamp((q[0] - 260) / 400)); ctx.lineTo(q[0], q[1] + drop * w + 6); }
    ctx.closePath(); ctx.fillStyle = shirt(400, -60); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.6 / s; ctx.stroke();
    ctx.save(); ctx.clip();
    // form: the rib cage under the cloth (a light plane on the chest, the hollow below the ribs), tension folds
    const chestTop = ventral[Math.floor(ventral.length * 0.32)], belly = ventral[Math.floor(ventral.length * 0.66)];
    ctx.fillStyle = rg(ctx, chestTop[0], chestTop[1] + 30, 10, 160, [[0, 'rgba(255,240,220,0.35)'], [1, 'rgba(255,240,220,0)']]); ctx.fillRect(100, -500, 700, 520);
    ctx.fillStyle = rg(ctx, belly[0], belly[1] + 40, 10, 110, [[0, `rgba(40,30,40,${0.15 + 0.2 * spn})`], [1, 'rgba(40,30,40,0)']]); ctx.fillRect(100, -500, 700, 520);
    ctx.strokeStyle = `rgba(80,70,64,${0.3 + 0.35 * spn})`; ctx.lineWidth = 2.4;
    for (let k = 0; k < 7; k++) { const a = ventral[4 + k * 5] || ventral[ventral.length - 1], b = dorsal[Math.min(dorsal.length - 1, 12 + k * 4)]; ctx.beginPath(); ctx.moveTo(a[0], a[1] + 8); ctx.quadraticCurveTo(lerp(a[0], b[0], 0.5) + 30 * spn, lerp(a[1], b[1], 0.5), b[0] + 10, b[1] - 4); ctx.stroke(); }
    for (let k = 0; k < 4; k++) { const a = ventral[10 + k * 4]; ctx.strokeStyle = 'rgba(90,80,70,0.25)'; ctx.beginPath(); ctx.moveTo(a[0] - 20, a[1] + 20); ctx.quadraticCurveTo(a[0] + 10, a[1] + 50, a[0] - 4, a[1] + 90); ctx.stroke(); }   // rib ridges
    ctx.fillStyle = col(Lt.rim || '#a9bcff', 0.25); ctx.beginPath(); ventral.forEach((q, i) => i ? ctx.lineTo(q[0], q[1] + 12) : ctx.moveTo(q[0], q[1] + 12)); ventral.slice().reverse().forEach(q => ctx.lineTo(q[0], q[1] - 4)); ctx.fill();
    ctx.restore();
    // near leg: the shin out of the hem (calf muscle tight), the foot pointed
    const kn2 = [knee[0], knee[1] + 6];
    ctx.fillStyle = ttLimbG(ctx, kn2[0], kn2[1], ank[0], ank[1], 34, S.base, 0.1, -0.4); ctx.beginPath(); ctx.moveTo(hem[0] - 4, hem[1] - 40);
    ctx.quadraticCurveTo(kn2[0] + 10, kn2[1] - 40, lerp(kn2[0], ank[0], 0.45), lerp(kn2[1], ank[1], 0.45) - 30); ctx.quadraticCurveTo(ank[0] - 40, ank[1] - 22, ank[0] + 4, ank[1] - 16);
    ctx.lineTo(ank[0] + 6, ank[1] + 16); ctx.quadraticCurveTo(lerp(kn2[0], ank[0], 0.55), lerp(kn2[1], ank[1], 0.55) + 44 + 8 * lim, kn2[0] - 6, kn2[1] + 40); ctx.lineTo(hem[0] - 6, hem[1] + 32); ctx.closePath(); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.4 / s; ctx.stroke();
    ctx.strokeStyle = col(S.dark, 0.4 * lim); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(kn2[0] + 30, kn2[1] + 26); ctx.quadraticCurveTo(kn2[0] + 90, kn2[1] + 46, ank[0] - 50, ank[1] + 10); ctx.stroke();
    archFoot(ctx, ank, lim, S.base, S, t, s);
    // neck: extended, the sternocleidomastoid cords standing; the head pressed back into the pillow, chin to the ceiling
    const nTop = ventral[2], hc = [occ[0] + 30, occ[1] - 34 - 20 * nk];
    ctx.fillStyle = lg(ctx, 0, nTop[1] - 40, 0, c7[1] + 10, [[0, S.light], [1, S.dark]]);
    ctx.beginPath(); ctx.moveTo(c7[0] - 20, c7[1] + 4); ctx.quadraticCurveTo(190, -40, hc[0] + 30, hc[1] + 50); ctx.lineTo(hc[0] + 90, hc[1] - 50 - 20 * nk); ctx.quadraticCurveTo(nTop[0] - 40, nTop[1] + 10, nTop[0] + 10, nTop[1] + 20); ctx.closePath(); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.4 / s; ctx.stroke();
    if (nk > 0.2) { ctx.strokeStyle = col(S.dark, 0.55 * nk); ctx.lineWidth = 4; for (const off of [0, 22]) { ctx.beginPath(); ctx.moveTo(nTop[0] - 6, nTop[1] + 26 + off); ctx.quadraticCurveTo(lerp(nTop[0], hc[0], 0.5), lerp(nTop[1], hc[1], 0.5) - 10 + off, hc[0] + 70, hc[1] - 10 + off * 0.5); ctx.stroke(); }
        ctx.strokeStyle = col(S.light, 0.3 * nk); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(nTop[0] - 10, nTop[1] + 18); ctx.quadraticCurveTo(lerp(nTop[0], hc[0], 0.5), lerp(nTop[1], hc[1], 0.5) - 18, hc[0] + 70, hc[1] - 18); ctx.stroke(); }
    // the collar of the nightshirt round the neck
    ctx.strokeStyle = '#8a8274'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(c7[0] - 10, c7[1] - 4); ctx.quadraticCurveTo(nTop[0] - 6, nTop[1] + 40, nTop[0] + 20, nTop[1] + 12); ctx.stroke();
    ctx.save(); ctx.translate(hc[0] + j(50, 0.4), hc[1] + j(51, 0.4)); ctx.rotate(-Math.PI / 2 - 0.3 - 0.55 * nk); ttProfile2(ctx, 0.78, P, ex, Lt, t); ctx.restore();
    // near arm: the shoulder drawn back, upper arm and forearm locked almost straight beside the trunk, held a hand's
    // breadth off the sheet; the wrist flexed, the fist clenched (knuckles white); sleeve to the wrist
    const shN = [c7[0] + 70, c7[1] - 66 - 20 * shl + j(9)], elN = [shN[0] + 170, lerp(-60, shN[1] + 80, 0.5) + 14 * (1 - lim) + j(10)], wrN = [elN[0] + 170, lerp(-40, -70, lim) + j(11)];
    for (const [p0, p1, r0, r1] of [[shN, elN, 40, 31], [elN, wrN, 31, 22]]) { ctx.fillStyle = ttLimbG(ctx, p0[0], p0[1], p1[0], p1[1], r0, '#ddd4c2', 0.05, -0.5); tube(ctx, p0[0], p0[1], p1[0], p1[1], r0, r1, 4, 1); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.2 / s; ctx.stroke(); }
    ctx.strokeStyle = 'rgba(90,80,70,0.45)'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(elN[0] - 30 + k * 14, elN[1] - 26); ctx.quadraticCurveTo(elN[0] - 10 + k * 14, elN[1], elN[0] - 24 + k * 14, elN[1] + 30); ctx.stroke(); }
    ctx.fillStyle = '#e4dccc'; ctx.beginPath(); ctx.ellipse(wrN[0] + 2, wrN[1], 10, 23, 0, 0, TAU); ctx.fill();   // cuff
    ttHand(ctx, wrN[0] + 26, wrN[1] + 4, 0.5, Math.atan2(wrN[1] - elN[1], wrN[0] - elN[0]) + Math.PI / 2 + 0.5 * lim, 1, S, Lt, { arm: false, curl: 0.35 + 0.65 * lim, spread: 0.05 * (1 - lim) });
    ctx.restore();
    const T = q => [ox + q[0] * s, oy + q[1] * s];
    return { face: T([hc[0] + 60, hc[1] - 60]), shoulder: T(shN), chest: T(ventral[Math.floor(ventral.length * 0.42)]), hand: T(wrN), heel: T(ank), apex: T(ventral[Math.floor(ventral.length * 0.5)]), dorsal: dorsal.map(T), ventral: ventral.map(T) };
}
function archFoot(ctx, an, lim, base, S, t, s) {   // a bare foot, pointing (plantar flexion) as the limbs lock
    ctx.save(); ctx.translate(an[0], an[1]); ctx.rotate(-0.1 + 0.55 * lim);
    ctx.fillStyle = lg(ctx, 0, -30, 0, 30, [[0, ttLt(base, 0.15)], [0.5, base], [1, ttD(base, 0.4)]]); ctx.beginPath(); ctx.moveTo(-12, -24); ctx.quadraticCurveTo(54, -30, 98, -10); ctx.quadraticCurveTo(110, 4, 96, 14); ctx.quadraticCurveTo(40, 24, 0, 30); ctx.quadraticCurveTo(-26, 24, -24, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.2 / s; ctx.stroke();
    ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 1.5; for (let n = 0; n < 4; n++) { ctx.beginPath(); ctx.moveTo(90, -8 + n * 6); ctx.lineTo(100, -6 + n * 6 + 2 * lim); ctx.stroke(); }
    ctx.strokeStyle = col(S.dark, 0.35); ctx.beginPath(); ctx.moveTo(20, 22); ctx.quadraticCurveTo(50, 10 - 12 * lim, 86, 12); ctx.stroke();   // the arch of the sole cramps
    ctx.restore(); }
// the bed for the side view, in screen space: headboard with turned posts, mattress, sheet, a rumpled pillow, the side
// rail, the sheet hanging over it, the quilt crumpled on the floor at the foot (thrown off)
function c_bedSide(ctx, t, top, o = {}) {
    ttBeam(ctx, 40, top - 360, 56, 560, '#3a2210', 0.6, 3, true); ctx.fillStyle = '#2a180c'; ellipse(ctx, 68, top - 360, 38, 14); ctx.fill();
    ttBeam(ctx, 96, top - 300, 30, 300, '#2e1a0c', 0.4, 5, true);
    ctx.fillStyle = lg(ctx, 0, top - 40, 0, top + 30, [[0, '#a8a296'], [1, '#e4ddd0']]); ctx.beginPath(); ctx.moveTo(90, top + 30); ctx.lineTo(110, top - 30); for (let k = 0; k <= 20; k++) ctx.lineTo(110 + k * 52, top - 34 + Math.sin(k * 2.1) * 5); ctx.lineTo(1100, top + 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, top - 140, 0, top - 20, [[0, '#6a665e'], [1, '#c8c2b4']]); ctx.beginPath(); ctx.moveTo(100, top - 20); ctx.lineTo(130, top - 130); for (let k = 0; k <= 20; k++) ctx.lineTo(130 + k * 50, top - 134 + Math.sin(k * 1.9) * 6); ctx.lineTo(1100, top - 20); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(80,70,60,0.3)'; ctx.lineWidth = 2; for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(180 + k * 80, top - 126); ctx.quadraticCurveTo(200 + k * 80, top - 80, 170 + k * 82, top - 26); ctx.stroke(); }
    ctx.fillStyle = lg(ctx, 0, top, 0, top + 130, [[0, '#e2dccf'], [1, '#8a8476']]); ctx.fillRect(90, top + 10, 1010, 120);
    ctx.strokeStyle = 'rgba(80,70,60,0.35)'; ctx.lineWidth = 2.5; for (let k = 0; k < 14; k++) { const fx = 140 + k * 70; ctx.beginPath(); ctx.moveTo(fx, top + 16); ctx.quadraticCurveTo(fx + 20, top + 60, fx - 10, top + 126); ctx.stroke(); }
    ctx.fillStyle = lg(ctx, 0, top + 120, 0, top + 230, [[0, '#4a2e18'], [1, '#1e1208']]); ctx.fillRect(80, top + 128, 1020, 100);
    ctx.fillStyle = '#ece6da'; ctx.beginPath(); ctx.moveTo(90, top + 128); ctx.lineTo(1100, top + 128); ctx.lineTo(1100, top + 168); for (let k = 0; k <= 16; k++) ctx.lineTo(1100 - k * 64, top + 170 + Math.sin(k * 2.3) * 14 + (k % 2) * 10); ctx.closePath(); ctx.fill();
    // pillow (dented by the head)
    ctx.fillStyle = lg(ctx, 0, top - 90, 0, top + 10, [[0, '#f4efe4'], [1, '#a8a294']]); ctx.beginPath(); ctx.moveTo(110, top); ctx.quadraticCurveTo(100, top - 90, 190, top - 84); ctx.quadraticCurveTo(250, top - 60, 300, top - 80); ctx.quadraticCurveTo(360, top - 70, 350, top); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(90,80,70,0.4)'; ctx.lineWidth = 2; ctx.stroke();
}
// V3 helpers for the grounded sickroom tableau. c_shoulderAt: the screen position of a full-body figure's shoulder line
// (ttFigure: hips at hipH, shoulders spineL above, leaning by lean); c_reach: a screen-space hand target converted to
// the figure's handN/handF offset (relative to the shoulder centre, in the figure's own units and facing).
function c_shoulderAt(x, y, s, P, lean, dir) { const k = s * (P.child ? 0.72 : 1), L = TT_BODY.shH - TT_BODY.hipH; return [x + dir * k * Math.sin(lean) * L, y + k * (-TT_BODY.hipH - Math.cos(lean) * L)]; }
function c_reach(x, y, s, P, lean, dir, tgt) { const k = s * (P.child ? 0.72 : 1), sh = c_shoulderAt(x, y, s, P, lean, dir); return [(tgt[0] - sh[0]) / (k * dir), (tgt[1] - sh[1]) / k]; }
// a plank floor from the wall line down (boards running toward the camera, darkening into the foreground)
function c_floor(ctx, y0) { ctx.fillStyle = lg(ctx, 0, y0 - 40, 0, H, [[0, '#3a2a1c'], [0.4, '#24180e'], [1, '#0e0906']]); ctx.fillRect(-200, y0 - 40, W + 400, H - y0 + 400);
    ctx.strokeStyle = 'rgba(10,6,4,0.55)'; ctx.lineWidth = 3; for (let k = -8; k <= 8; k++) { ctx.beginPath(); ctx.moveTo(540 + k * 90, y0 - 40); ctx.lineTo(540 + k * 240, H + 200); ctx.stroke(); }
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-200, y0 - 44, W + 400, 10); }
// the bed's turned legs and the dark gap under the frame, down to the floor
function c_bedLegs(ctx, top, fy) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(100, top + 226, 990, fy - top - 226);
    for (const lx of [96, 1080]) { ctx.fillStyle = lg(ctx, lx - 22, 0, lx + 22, 0, [[0, '#2a1608'], [0.4, '#6a4220'], [1, '#1a0e06']]); ctx.fillRect(lx - 22, top + 200, 44, fy - top - 190);
        ctx.fillStyle = '#4a2c14'; for (const yy of [top + 260, fy - 30]) { ellipse(ctx, lx, yy, 30, 12); ctx.fill(); } }
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ellipse(ctx, 590, fy + 6, 560, 26); ctx.fill(); }
// ---------------------------------------------------------------- 21 · OPISTHOTONUS (38.824 – 41.912), V2
// The crash releases the freeze into the full spasm, but it travels: neck (38.82) → shoulders → spine → limbs (~39.5).
// Low candle light from the nightstand in the foreground throws his arched shadow huge on the back wall. The doctor
// leans in from the head end, both hands on Emil's shoulder and chest; Anna at the foot, a hand over her mouth, holds
// Lena back against her skirt (Lena's face half-turned into her mother). Jolts on 39.706 and 41.470 re-tighten it.
shot(38.824, 41.912, (ctx, lt, t, dur) => {
    const hit = Math.exp(-lt / 0.2), jolt = pls([39.706, 41.47], t, 0.22), hs = shake(t, 16 * hit + 7 * jolt, 5, 14);
    const A = { neck: clamp(0.35 + 0.65 * smooth(span(lt, 0, 0.16))), shoulder: smooth(span(lt, 0.06, 0.34)), spine: clamp(smooth(span(lt, 0.14, 0.62)) + 0.08 * jolt), limbs: clamp(smooth(span(lt, 0.3, 0.8)) + 0.1 * jolt) };
    const push = easeInOut(clamp(lt / dur), 2), Z = 1 + 0.06 * push;
    ctx.save(); ctx.translate(540, 900); ctx.scale(Z, Z); ctx.translate(-540 - 30 * push, -900); ctx.translate(hs.x, hs.y);
    roomBG(ctx, t, { x: -40, y: 160, z: 1.25, r: 0 }, 'opi2bg', 5, { op: 0.55 });
    ctx.fillStyle = 'rgba(10,6,20,0.45)'; ctx.fillRect(-100, -100, W + 200, H + 200);
    // V3: a wider, grounded tableau. The bed stands on legs on a plank floor; the doctor, Anna and Lena are whole
    // figures (full-body rig) standing behind it, their arms coming from their own shoulders.
    const top = 1230, bs = 0.9, ox = 70, oy = top - 6, FL = 1440;
    c_floor(ctx, FL);
    const pr = ttArchBody2Probe(ox, oy, bs, A, t);
    // the candle's shadow of the arch on the back wall (big, soft, offset up and right)
    { ctx.save(); ctx.filter = 'blur(10px)'; ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.translate(160, -330); ctx.scale(1.35, 1.25);
      ctx.beginPath(); pr.ventral.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); pr.dorsal.slice().reverse().forEach(q => ctx.lineTo(q[0], q[1])); ctx.closePath(); ctx.fill(); ctx.restore(); }
    // V4: the three stand BEHIND the bed: their ground line is lowered so the mattress hides them from the hips down
    // (as it would in life), and everything of them below the bed frame is clipped away. No legs show around the bed.
    const GF = 1800; ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, top - 112 + 300); ctx.clip();   // cut at the bedding line (also hides anything in the gap under the arch)
    const rec = smooth(span(lt, 0, 0.3)), hold = 0.55 + 0.45 * smooth(span(lt, 0.25, 0.8));
    // Anna at the foot end, recoiling, one hand over her mouth, the other arm round Lena's shoulders
    const exA = ttMix(TT_EX.fear, { lookX: -0.55, lookY: 0.35, wide: 1, tear: 0.6 }, 1); exA.yaw = -0.42;
    const AX = 930 + 20 * rec, AS = 1.2, lenaX = 860, LS = 1.2, LG = GF - 230;   // Lena stands closer to the bed, her face clear above his body
    const lenaSh = c_shoulderAt(lenaX, LG, LS, LENA, 0.02, -1);
    figF(ctx, AX, GF, AS, ANNA, tt => ttIdlePose(tt, { dir: -1, seed: 5, ex: exA, turn: 0.45, weight: -0.4, over: { lean: -0.06 - 0.05 * rec, tilt: 0.06,
        handF: c_reach(AX, GF, AS, ANNA, -0.06 - 0.05 * rec, -1, [AX - 46, GF - AS * 905 + 115]), handN: c_reach(AX, GF, AS, ANNA, -0.06 - 0.05 * rec, -1, [lenaSh[0] + 30, lenaSh[1] + 6]) } }), LT_ROOM, t, { shadow: false });
    // Lena pressed against her mother, both hands clutching her mother's skirt, staring at her father
    const exL = ttMix(TT_EX.fear, { lookX: -0.6, lookY: 0.2, wide: 0.8, tear: 0.8 }, 1); exL.yaw = -0.3;
    figF(ctx, lenaX, LG, LS, LENA, tt => ttIdlePose(tt, { dir: -1, seed: 9, ex: exL, turn: 0.4, tremor: 0.4, over: { lean: 0.02,
        handN: c_reach(lenaX, LG, LS, LENA, 0.02, -1, [lenaX + 90, LG - 330]), handF: c_reach(lenaX, LG, LS, LENA, 0.02, -1, [lenaX + 60, LG - 300]) } }), LT_ROOM, t, { shadow: false });
    // the doctor at the head end, bent over him: one hand on his shoulder, one flat on his chest (pressing down gently)
    const exD = ttMix(TT_EX.grave, { browIn: 0.9, browUp: 0.5, lookX: 0.35, lookY: 0.6 }, 1); exD.yaw = -0.3; exD.press = 0.6;
    const DX = 600, DG = GF - 170, DS = 1.22, dl = 0.3 + 0.08 * hold, vq = k => pr.ventral[Math.floor(pr.ventral.length * k)], topY = x => Math.min(...pr.ventral.concat(pr.dorsal).filter(q => Math.abs(q[0] - x) < 30).map(q => q[1]).concat([2000]));   // hands rest ON the top contour of his body
    figF(ctx, DX, DG, DS, DOC, tt => ttIdlePose(tt, { dir: -1, seed: 3, ex: exD, turn: 0.4, weight: 0.3, over: { noTails: true, lean: dl, tilt: 0.12,
        handN: c_reach(DX, DG, DS, DOC, dl, -1, [470, lerp(topY(470) - 110, topY(470) - 26, hold)]), handF: c_reach(DX, DG, DS, DOC, dl, -1, [330, lerp(topY(330) - 100, topY(330) - 24, hold)]) } }), LT_ROOM, t, { shadow: false });
    ctx.restore();
    c_bedSide(ctx, t, top); c_bedLegs(ctx, top, FL + 150);
    const ex = ttParoxysm(t, TT_EX.spasm); ex.risus = 1; ex.tear = 0.8; ex.spasm = 1;
    ttArchBody2(ctx, ox, oy, bs, E_, A, ex, LT_ROOM, t, { spasm: 0.6 + 0.4 * hit });
    // the foreground nightstand and the low candle (soft)
    soft(ctx, 'opi2fg', 6, c => { ttNightstand(c, t, 120, 2020, 1.6, {}); });
    ctx.restore();
    // low warm key from the bottom left, cold moon from the top right
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 60, 1500, 20, 900, [[0, 'rgba(255,150,70,0.22)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: 'rgba(60,30,90,0.2)' }, name: 'opisthotonus' });
// the same skeleton without drawing (for the wall shadow): draws into a throwaway pooled canvas, returns the contours
function ttArchBody2Probe(ox, oy, s, A, t) { const c = pooled('archprobe', 8, 8).getContext('2d'); c.save(); const r = ttArchBody2(c, ox, oy, s, E_, A, {}, LT_ROOM, t, { spasm: 0 }); c.restore(); return r; }

// ---------------------------------------------------------------- 22 · ECU, TILTED: THE EYES SEARCH FOR LENA (41.912 – 43.235)
shot(41.912, 43.235, (ctx, lt, t) => {
    const hit = Math.exp(-lt / 0.2), hs = shake(t, 12 * hit + 3, 9, 18);
    // the pillow under him (linen, creased), lit by the candle from below-left, moon from above
    ctx.fillStyle = lg(ctx, 0, 0, W, H, [[0, '#cfc8bc'], [0.5, '#9a9488'], [1, '#3a3848']]); ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(70,64,60,0.35)'; ctx.lineWidth = 6; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(-50, 200 + k * 220); ctx.quadraticCurveTo(500, 120 + k * 230 + Math.sin(k) * 80, 1150, 260 + k * 210); ctx.stroke(); }
    ctx.fillStyle = 'rgba(8,10,24,0.35)'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(560 + hs.x, 900 + hs.y); ctx.rotate(-1.38 - 0.06 * hit);
    const ex = ttParoxysm(t, TT_EX.trapped); ex.tear = 1; ex.stream = 0.9; ex.lookX = 0.45 * Math.sin(t * 1.9); ex.lookY = -0.2; ex.wide = clamp(ex.wide + 0.2);
    ttFace(ctx, 0, -60, 1.9, E_, ex, LT_NIGHT, t, { night: true });
    ctx.restore();
    glow(ctx, 160, 1500, 500, '#ffb060', 0.25);
}, { post: { grade: 'rgba(40,40,110,0.24)' }, name: 'ECU tilted' });

// ---------------------------------------------------------------- 23 · THE NERVE, RUNAWAY (43.235 – 45.441), V2
// 23a (43.235 – 44.338) the cord: volleys pour down the nerve with the click roll; 23b (44.338 – 45.441) what that
// means in his body: Emil arched on the bed in a dark "anatomical" view, the long back muscles along the spine glowing
// and pulsing with each volley (the same red as the nerve), the arch tightening on the kicks.
shot(43.235, 44.338, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: lerp(-40, 40, u), y: lerp(240, 160, u), z: lerp(1.1, 1.3, u), r: 0.01 * Math.sin(lt * 3) };
    ttNerveM(ctx, t, cam, { u, mode: 'runaway' });
    flash(ctx, 0.25 * pls([43.235], t, 0.08) + 0.15 * chatterK(t) * (0.5 + 0.5 * Math.sin(t * 70)), '255,90,60');
}, { post: { grade: 'rgba(110,30,40,0.14)', grain: 0.06 }, name: 'nerve runaway' });
shot(44.338, 45.441, (ctx, lt, t, dur) => {
    const k = pls(KICKS, t, 0.16), A = { neck: 1, shoulder: 0.9 + 0.1 * k, spine: 0.8 + 0.2 * k, limbs: 0.9 };
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#0a0c1c'], [1, '#140812']]); ctx.fillRect(0, 0, W, H);
    ttMedSpecks(ctx, t, 40, '#b0c8ff', 0.25, 6, 4, 14);
    // a steep dutch angle: the arched body runs corner to corner of the vertical frame
    const cam = 1.32 + 0.05 * lt; ctx.save(); ctx.translate(540, 900); ctx.rotate(0.98 + 0.02 * lt); ctx.scale(cam, cam); ctx.translate(-560, -1000);
    // the body as a dim silhouette (a cool rim), with the muscles drawn over it
    ctx.save(); ctx.globalAlpha = 0.8; const B = ttArchBody2(ctx, 40, 1180, 0.95, E_, A, ttMix(TT_EX.spasm, { risus: 1 }, 1), LT_MOON, t, { spasm: 0.7 }); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(90,100,170,0.9)'; ctx.fillRect(-2000, -2000, 5000, 5000); ctx.restore();
    // the erector spinae along the dorsal line, the neck extensors, the calf: fibre bundles that pulse with volleys
    const vol = 0.55 + 0.45 * Math.max(0, Math.sin(t * 22)), dl = B.dorsal, n = dl.length;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let L = 0; L < 5; L++) { ctx.strokeStyle = `rgba(255,${70 + L * 12},50,${(0.18 + 0.1 * L) * vol})`; ctx.lineWidth = 26 - L * 4; ctx.beginPath();
        for (let i = 2; i < n - 3; i++) { const q = dl[i], a = dl[Math.max(0, i - 1)], b = dl[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], Ln = Math.hypot(dx, dy) || 1, off = 22 + L * 7; const x = q[0] + dy / Ln * off, y = q[1] - dx / Ln * off; i > 2 ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    for (let k2 = 0; k2 < 4; k2++) { const ph = (t * 1.8 + k2 / 4) % 1, i = 2 + Math.floor(ph * (n - 6)), q = dl[i]; glow(ctx, q[0], q[1] - 30, 80, '#ff5a3a', 0.7); glow(ctx, q[0], q[1] - 30, 22, '#fff0c0', 0.7); }
    glow(ctx, B.face[0] + 40, B.face[1] + 80, 140, '#ff4a30', 0.35 * vol); glow(ctx, B.heel[0] - 80, B.heel[1] - 20, 120, '#ff4a30', 0.3 * vol);
    ctx.restore(); ctx.restore();
}, { post: { grade: 'rgba(110,30,40,0.12)', grain: 0.06 }, name: 'the back muscles lock' });

// ---------------------------------------------------------------- 24 · BREATHING (45.441 – 48.971), V2
// 24a (45.441 – 48.088) the chest: a normal breath, then on 47.647 the inhale locks half-way; 24b (48.088 – 48.971)
// his face on the pillow, seen from above: nostrils flared, the locked jaw, the chest straining under the shirt, the
// eyes going to Anna. The inside and the outside of the same moment.
shot(45.441, 48.088, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: 0, y: lerp(60, 160, u), z: lerp(1.0, 1.12, u), r: 0 };
    const lock = smooth(span(t, LOCK_T, LOCK_T + 0.15)), b = c_breath(t), tr = [];
    for (let i = 0; i < 60; i++) { const tt = t - 3 + i * 3 / 59; tr.push(tt < 45.441 ? 0.5 : c_breath(tt) + (tt > LOCK_T ? 0.03 * Math.sin(tt * 47) : 0)); }
    ttChestM(ctx, t, cam, { breath: b, lock, dBreath: t < LOCK_T ? Math.sin(TAU * (t - 45.441) / 1.765) : 0, trace: tr });
    flash(ctx, 0.25 * pls([45.441, LOCK_T], t, 0.08), '255,110,80');
}, { post: { grade: 'rgba(30,40,110,0.16)', grain: 0.06 }, name: 'breathing' });
shot(48.088, 48.971, (ctx, lt, t, dur) => {
    roomBG(ctx, t, { x: 200, y: 300, z: 1.6, r: 0 }, 'brface', 8);
    ctx.fillStyle = 'rgba(6,8,20,0.4)'; ctx.fillRect(0, 0, W, H);
    // the face tilted on the pillow, straining to pull air through clenched teeth
    const strain = 0.7 + 0.3 * Math.sin(t * 9), ex = ttMix(TT_EX.breathless || TT_EX.trapped, { lock: 1, clench: 1, risus: 0.8, flare: 1, nostril: 1, wide: 0.7, browUp: 0.6, browIn: 0.8, lookX: 0.5, lookY: 0.1, tear: 0.8, strain }, 1);
    ex.roll = 0.22; ex.yaw = 0.18; ex.neck = 1; ex.veins = 0.7; ex.pallor = 0.4; ex.cyan = 0.25; ex.spasm = 0.6; ex.shoulders = 0.5 * strain;
    ttFace(ctx, 540, 820 + 6 * Math.sin(t * 9), 1.75, E_, ex, LT_ROOM, t, { night: true });
    glow(ctx, 90, 1300, 400, '#ffb060', 0.2);
}, { post: { grade: 'rgba(30,40,110,0.2)' }, name: 'he cannot breathe' });

// ---------------------------------------------------------------- 25 · LENA AT THE DOOR; ANNA HOLDS HER BACK (48.971 – 50.846)
const LENA_N = Object.assign({}, LENA, { colors: { dress: '#e4dccb', apron: '#e4dccb', stockings: '#e4dccb', boots: '#d8b8a0' } });
shot(48.971, 50.846, (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 330 - lt * 20, z: 1.55 + lt * 0.05, r: 0 }, hit = Math.exp(-lt / 0.15);
    roomBG(ctx, t, { x: -300, y: 0, z: 1.4 }, 'doorbg', 6, { candle: 0.6 });
    ctx.fillStyle = 'rgba(6,8,20,0.45)'; ctx.fillRect(0, 0, W, H);
    layer(ctx, cam, 1.0, () => {
        // the doorway: a dark passage, the frame of heavy timber, the threshold
        ctx.fillStyle = lg(ctx, 0, 400, 0, 1820, [[0, '#06060a'], [1, '#1a1410']]); ctx.fillRect(250, 420, 580, 1400);
        ttBeam(ctx, 200, 380, 60, 1460, '#3a2414', 0.4, 2, true); ttBeam(ctx, 820, 380, 60, 1460, '#3a2414', 0.4, 3, true); ttBeam(ctx, 180, 340, 720, 70, '#3a2414', 0.5, 4);
        ctx.fillStyle = '#2a1a10'; ctx.fillRect(200, 1800, 680, 40);
        // Anna comes out of the dark behind her and pulls her back into her arms (on the hit)
        const pull = smooth(span(lt, 0.0, 0.5));
        const exA = ttMix(TT_EX.grief, { lookY: 0.6, lookX: 0.1 }, 1); exA.yaw = 0.1;
        fig(ctx, 600 + 30 * pull, 1800, 1.0, ANNA, ttIdlePose(t, { dir: -1, turn: 0.15, ex: exA, handN: [lerp(40, 120, pull), lerp(300, 290, pull)], handF: [lerp(-30, 30, pull), lerp(300, 300, pull)], over: { lean: 0.12 * pull } }), Object.assign({}, LT_CANDLE, { x: 0.3 }), t, 0);
        // Lena in her nightdress with the candle, looking toward the bed (camera left); she flinches on the hit
        const exL = ttMix(TT_EX.fear, { lookX: -0.45, wide: 1, tear: 0.6 }, 1); exL.yaw = -0.25 + 0.3 * pull; exL.lookX = lerp(-0.45, 0.2, pull);
        const L = fig(ctx, 520 + 60 * pull, 1800, 1.0, LENA_N, ttIdlePose(t, { dir: -1, turn: 0.3, ex: exL, handN: [50, 190], handF: [10, 200], over: { lean: -0.06 * pull - 0.05 * hit } }), Object.assign({}, LT_CANDLE, { x: 0.2 }), t, 0);
        const hp = L && L.hand ? [(L.hand[0] + L.handF[0]) / 2, (L.hand[1] + L.handF[1]) / 2] : [560, 1300];
        c_candle(ctx, hp[0], hp[1] - 10, 0.28, t, 1, 0);
        glow(ctx, hp[0], hp[1] - 150, 300, '#ffc27a', 0.14);
    });
}, { post: { grade: 'rgba(40,40,110,0.2)' }, name: 'doorway' });

// ---------------------------------------------------------------- 26 · THE DOCTOR AT THE WINDOW; THE CANDLE IS SNUFFED (50.846 – 52.941)
shot(50.846, 52.941, (ctx, lt, t, dur) => {
    const out = t >= 52.5, d = t - 52.5;
    ctx.fillStyle = '#0a0c18'; ctx.fillRect(0, 0, W, H);
    // the window: night sky, the moon, the mullions, a thin curtain; moonlight falls across the wall
    ctx.fillStyle = lg(ctx, 0, 160, 0, 1150, [[0, '#0a1430'], [1, '#2a3a68']]); ctx.fillRect(560, 160, 460, 990);
    ttClouds(ctx, t, 560, 1020, 200, 700, '#3a4a78', 0.4, 5, 5); glow(ctx, 850, 380, 220, '#c8d8ff', 0.5); ctx.fillStyle = '#eef2ff'; ellipse(ctx, 850, 380, 52, 52); ctx.fill();
    ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 26; ctx.strokeRect(560, 160, 460, 990); ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(790, 160); ctx.lineTo(790, 1150); ctx.moveTo(560, 650); ctx.lineTo(1020, 650); ctx.stroke();
    ctx.fillStyle = 'rgba(90,40,50,0.8)'; ctx.beginPath(); ctx.moveTo(1000, 120); ctx.quadraticCurveTo(940, 600, 990, 1200); ctx.lineTo(1080, 1200); ctx.lineTo(1080, 120); ctx.closePath(); ctx.fill();
    ttShaft(ctx, [[560, 160], [1020, 160], [600, 1920], [-200, 1920]], '#a9bcff', 0.1);
    ctx.fillStyle = '#2a1e18'; ctx.fillRect(520, 1140, 540, 60);
    // the doctor: he turns from the window, takes off his pince-nez, lowers his head
    const off = smooth(span(lt, 0.45, 0.85)), low = smooth(span(lt, 0.9, 1.6)), D2 = off > 0.5 ? Object.assign({}, DOC, { glasses: null }) : DOC;
    const Lt = out ? LT_MOON : { x: -0.3, key: '#ffc27a', amb: '#141830', rim: '#a9bcff', rimK: 0.9, k: 0.9 };
    const ex = ttMix(TT_EX.grave, { browIn: 0.8, browUp: 0.35, lookY: 0.2 + 0.4 * low, squint: 0.3 * off }, 1); ex.yaw = 0.3 - 0.15 * low; ex.pitch = 0.14 * low; ex.blink = low > 0.9 ? 1 : 0;
    ttFace(ctx, 420, 880, 1.15, D2, ex, Lt, t);
    const hx = lerp(560, 470, off) + 80 * low, hy = lerp(1500, 820, smooth(span(lt, 0.2, 0.6))) + 500 * low;
    armHand(ctx, hx, hy, 1.0, -0.2, 1, DOC.skin, Lt, { curl: 0.55, spread: 0, armLen: 600 }, SL_DOC, '#ece6da');
    if (off > 0.5) { ctx.strokeStyle = '#c8b070'; ctx.lineWidth = 3; for (const o_ of [-22, 22]) { ellipse(ctx, hx + o_, hy - 70, 18, 14); ctx.stroke(); } }
    // the bedside candle in the foreground: snuffed on 52.5, a curl of smoke; the warm light dies
    soft(ctx, 'snuff', 3, c => c_candle(c, 160, 1820, 1.2, t, !out, 52.5));
    if (out) { ctx.fillStyle = `rgba(4,6,16,${0.35 * smooth(clamp(d / 0.12))})`; ctx.fillRect(0, 0, W, H); }
    else glow(ctx, 160, 1400, 700, '#ffb060', 0.18);
}, { post: { grade: 'rgba(30,40,120,0.24)' }, name: 'window snuff' });

// ---------------------------------------------------------------- 27 · TODAY (52.941 – 55.588)
// a separate, modern world: cold clean light, a clinic tray with the vaccine; the "TODAY" stamp
const NURSE = Object.assign({}, TT_PERS.nurse, { scrubs: true, collar: '#2a8a8a' });
// a vaccine vial (glass, aluminium crimp, teal flip cap, a plain label), origin at the base centre
function c_vial(ctx, x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(220,236,244,0.75)'; ctx.beginPath(); ctx.roundRect(-34, -120, 68, 120, [6, 6, 10, 10]); ctx.fill(); ctx.strokeStyle = 'rgba(90,120,140,0.8)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = 'rgba(240,248,255,0.55)'; ctx.fillRect(-30, -60, 60, 56);   // the liquid
    ctx.fillStyle = '#f4f6f6'; ctx.fillRect(-34, -100, 68, 52); ctx.fillStyle = '#2a8a8a'; ctx.fillRect(-34, -100, 68, 10); ctx.fillStyle = '#5a6a70'; ctx.fillRect(-24, -84, 48, 4); ctx.fillRect(-24, -76, 36, 3); ctx.fillRect(-24, -69, 42, 3);
    ctx.fillStyle = lg(ctx, -24, 0, 24, 0, [[0, '#8a9aa4'], [0.5, '#e8f0f4'], [1, '#7a8a94']]); ctx.fillRect(-24, -146, 48, 26); ctx.fillStyle = '#2aa0a0'; ctx.beginPath(); ctx.roundRect(-26, -160, 52, 16, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(-26, -116, 6, 110); ctx.restore(); }
// the worktop in the foreground: a white counter edge, a steel tray with the syringe (sterile wrap), swabs, a box of plasters
function c_counter(ctx, t, y, o = {}) {
    ctx.fillStyle = lg(ctx, 0, y - 20, 0, H, [[0, '#f2f6f6'], [0.08, '#dfe8ea'], [0.12, '#b8c8cc'], [1, '#8aa0a6']]); ctx.fillRect(-20, y - 20, W + 40, H);
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(-20, y - 22, W + 40, 6);
    // the cabinet front below the worktop: drawer and door panels, steel handles, a soft reflection of the window
    for (let k = 0; k < 4; k++) { const x0 = 10 + k * 268; ctx.fillStyle = lg(ctx, 0, y + 130, 0, H, [[0, '#c4d2d6'], [1, '#8a9ca2']]); ctx.beginPath(); ctx.roundRect(x0, y + 150, 256, 150, 8); ctx.fill(); ctx.beginPath(); ctx.roundRect(x0, y + 314, 256, H - y - 300, 8); ctx.fill();
        ctx.fillStyle = '#e8eef0'; ctx.beginPath(); ctx.roundRect(x0 + 88, y + 214, 80, 12, 6); ctx.fill(); ctx.beginPath(); ctx.roundRect(x0 + 200, y + 400, 12, 120, 6); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(600, y + 150); ctx.lineTo(820, y + 150); ctx.lineTo(700, H); ctx.lineTo(480, H); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(560, y + 40); ctx.fillStyle = lg(ctx, -300, -40, 300, 40, [[0, '#9aa8ae'], [0.5, '#e8eef0'], [1, '#8a989e']]); ctx.beginPath(); ctx.roundRect(-300, -46, 600, 120, 26); ctx.fill(); ctx.strokeStyle = 'rgba(60,80,90,0.5)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = 'rgba(240,250,255,0.9)'; ctx.beginPath(); ctx.roundRect(-40, -10, 300, 34, 10); ctx.fill(); ctx.fillStyle = '#2a8a8a'; ctx.fillRect(-30, -4, 120, 22); ctx.fillStyle = 'rgba(160,180,190,0.9)'; ctx.fillRect(90, -2, 150, 18);
    for (const [x0, y0] of [[-240, -6], [-180, 10]]) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(x0, y0, 70, 46, 6); ctx.fill(); ctx.strokeStyle = 'rgba(120,140,150,0.5)'; ctx.lineWidth = 2; ctx.stroke(); }
    if (!o.vialTaken) { contactShadow(ctx, -90, 20, 50, 0.4); c_vial(ctx, -90, 20, 0.9); }
    ctx.restore();
    // the box of plasters at the right edge
    ctx.fillStyle = '#e8eef0'; ctx.fillRect(880, y - 120, 200, 120); ctx.fillStyle = '#2a8a8a'; ctx.fillRect(880, y - 120, 200, 26); ctx.fillStyle = '#e8c8a0'; ctx.beginPath(); ctx.roundRect(910, y - 70, 80, 30, 14); ctx.fill(); }
shot(52.941, 55.588, (ctx, lt, t, dur) => {
    // V2: a real modern room with depth (window light, cabinets, bokeh), the nurse in scrubs behind the counter; her
    // gloved hand picks up the vial (53.3), lifts it to eye level and checks it; on 54.5 she looks up with a warm,
    // reassuring smile: a different world from 1880 (cool daylight, clean whites, teal)
    const cam = { x: 60 + lt * 10, y: -420 - lt * 10, z: 1.25 + lt * 0.02, r: 0 };
    soft(ctx, 'clin27', 6, c => ttClinic(c, t, cam));
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(0, 0, W, H);
    glow(ctx, 900, 380, 520, '#ffffff', 0.35);                                   // the window behind her, blooming
    const pick = smooth(span(t, 53.25, 53.7)), lift = smooth(span(t, 53.7, 54.3)), look = smooth(span(t, 54.45, 54.8));
    const exN = ttMix(ttMix(TT_EX.neutral, { lookX: -0.15, lookY: 0.6, browIn: 0.15 }, 1), { lookX: 0.05, lookY: 0.05, smile: 0.55, cheek: 0.35, squint: 0.2 }, look);
    exN.yaw = -0.12 + 0.1 * look; exN.pitch = 0.08 * (1 - look) * (1 - lift) + 0.03; exN.blink = lt > 2.2 && lt < 2.28 ? 1 : 0;
    ttFace(ctx, 560, 700 + 14 * (1 - look), 1.02, NURSE, exN, LT_CLIN, t);
    // scrubs: a V-neck teal top over the bust's collar line, a lanyard
    c_counter(ctx, t, 1130, { vialTaken: pick > 0.5 });
    // her gloved hand: down to the tray, takes the vial between thumb and fingers, lifts it to her eye line, turns it
    const hx = lerp(lerp(640, 480, pick), 700, lift), hy = lerp(lerp(1240, 1160, pick), 960, easeInOut(lift, 2)), rot = lerp(-0.7, -0.35 + 0.12 * Math.sin(t * 2.4), lift);
    if (pick > 0.5) c_vial(ctx, hx + 6, hy - 30, 0.95, rot);
    armHand(ctx, hx, hy, 0.75, rot, -1, GLOVE, LT_CLIN, { curl: lerp(0.3, 0.62, pick), spread: 0, armLen: 300 }, '#2a8a8a', null);
    for (const p of PINGS) if (t >= p && t < p + 0.5) glow(ctx, hx + 6, hy - 90, 120, '#ffffff', 0.6 * Math.exp(-(t - p) / 0.12));
    // TODAY: a stamp that lands on the crash, then sits; a hairline rule
    const q = easeOut(clamp(lt / 0.18), 3), y = 300;
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(1.6 - 0.6 * q, 1.6 - 0.6 * q); ctx.globalAlpha = q; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.beginPath(); ctx.roundRect(-250, -86, 500, 172, 24); ctx.fill(); ctx.strokeStyle = '#2a8a8a'; ctx.lineWidth = 6; ctx.stroke();
    ctx.font = '800 118px Inter'; ctx.fillStyle = '#1e6e70'; ctx.fillText('TODAY', 0, 8); ctx.restore();
}, { post: { grade: 'rgba(120,170,190,0.08)', grain: 0.04, vig: 0.4 }, name: 'TODAY' });

// ---------------------------------------------------------------- 28 · THE INJECTION, THE PLASTER, THE NOD (55.588 – 58.235)
const MOM = Object.assign({}, ANNA, { name: 'mother', hair: 'bun', hairCol: '#2a1a12', seed: 101, age: 0.2, shirt: '#6a8aa8', collar: '#6a8aa8', modern: true });
const GIRL = Object.assign({}, LENA, { name: 'girl', hairCol: '#4a2a16', seed: 111, freckles: 0.15, shirt: '#e8a040', collar: '#e8a040', modern: true });
const GLOVE = { base: '#7ab0d8', dark: '#3a6a90', light: '#c8e4f8', lip: '#7ab0d8', lipL: '#7ab0d8', gum: '#7ab0d8' };
shot(55.588, 58.235, (ctx, lt, t, dur) => {
    soft(ctx, 'clin28', 6, c => ttClinic(c, t, { x: 120, y: -420, z: 1.3, r: 0 }));
    ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(0, 0, W, H);
    const inj = smooth(span(lt, 0.15, 0.4)) * (1 - smooth(span(lt, 0.75, 0.95))), plas = smooth(span(lt, 1.0, 1.25)), nod = smooth(span(lt, 1.6, 2.6));
    const nodP = Math.sin(clamp((lt - 1.6) / 1.0) * Math.PI * 2) * 0.1 * (nod > 0 && nod < 1 ? 1 : 0);
    // the mother behind, a hand on her daughter's shoulder; both nod at the end
    const exM = ttMix(TT_EX.grave, TT_EX.hope, 0.4 + 0.6 * nod); exM.yaw = -0.25; exM.lookX = -0.3; exM.lookY = 0.3; exM.pitch = nodP;
    ttFace(ctx, 800, 640, 0.95, MOM, exM, LT_CLIN, t);
    const exG = ttMix(ttMix(TT_EX.neutral, { browIn: 0.6, squint: 0.5, press: 0.6, lookX: -0.4, lookY: 0.4 }, inj), TT_EX.hope, plas); exG.yaw = 0.15 + 0.15 * plas; exG.pitch = nodP * 0.8; exG.lookX = lerp(exG.lookX || 0, 0.5, smooth(span(lt, 1.3, 1.6))); exG.lookY = lerp(exG.lookY || 0, -0.25, smooth(span(lt, 1.3, 1.6)));
    ttFace(ctx, 520, 760, 1.1, GIRL, exG, LT_CLIN, t);
    // her bare upper arm below the short sleeve; the nurse (off screen left): a quick injection, then a plaster
    ctx.fillStyle = ttLimbG(ctx, 292, 1110, 278, 1640, 46, GIRL.skin.base, 0.15, 0.5); tube(ctx, 292, 1110, 278, 1640, 50, 42, 4); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#e8a040'; tube(ctx, 300, 1086, 294, 1150, 62, 56, 3); ctx.fill(); ctx.stroke();
    // the mother's arm round her: a hand resting on the far shoulder
    armHand(ctx, 742, 1150, 0.62, -0.95, -1, MOM.skin, LT_CLIN, { curl: 0.35, spread: 0.05, armLen: 420 }, '#6a8aa8', null);
    // the nurse in the near foreground (left), out of focus: a teal shoulder and sleeve
    soft(ctx, 'nursefg', 8, c => { c.fillStyle = '#2a8a8a'; c.beginPath(); c.ellipse(-60, 1500, 230, 520, 0.15, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(120, 1100, 20, 600); });
    if (plas > 0) { ctx.save(); ctx.translate(292, 1230); ctx.rotate(1.55); ctx.globalAlpha = plas; ctx.fillStyle = '#e8c8a0'; ctx.beginPath(); ctx.roundRect(-46, -20, 92, 40, 20); ctx.fill(); ctx.fillStyle = '#f4e0c4'; ctx.fillRect(-16, -14, 32, 28); ctx.strokeStyle = 'rgba(120,90,60,0.5)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
    if (inj > 0.01) { const sx = lerp(60, 258, inj), sy = 1240;   // the syringe body; its tip meets the arm at the edge (no needle shown)
        ctx.save(); ctx.translate(sx, sy); ctx.fillStyle = 'rgba(240,250,255,0.9)'; ctx.fillRect(-230, -18, 210, 36); ctx.strokeStyle = 'rgba(120,140,160,0.9)'; ctx.lineWidth = 3; ctx.strokeRect(-230, -18, 210, 36); ctx.fillStyle = '#2a8a8a'; ctx.fillRect(-244, -26, 14, 52); ctx.fillRect(-300 + 40 * inj, -7, 56, 14); ctx.fillStyle = '#c8d0d8'; ctx.fillRect(-20, -5, 20, 10); ctx.restore();
        ttHand(ctx, sx - 110, sy + 40, 0.8, 1.45, 1, GLOVE, LT_CLIN, { curl: 0.65, spread: 0, armLen: 500 }); }
    if (plas > 0 && plas < 1 || (lt > 1.0 && lt < 1.6)) ttHand(ctx, lerp(0, 200, smooth(span(lt, 0.9, 1.2))) - 200 * smooth(span(lt, 1.35, 1.6)), 1240, 0.8, 1.5, 1, GLOVE, LT_CLIN, { curl: 0.1, spread: 0, armLen: 500 });
}, { post: { grade: 'rgba(120,170,190,0.08)', grain: 0.04, vig: 0.45 }, name: 'injection' });

// ---------------------------------------------------------------- 29 · 1880 AGAIN: THE COLD, EMPTY FORGE (58.235 – 59.559)
function c_hammerLying(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.08); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, 0, -14, 0, 14, [[0, '#8a6a44'], [1, '#3a2614']]); ctx.beginPath(); ctx.roundRect(-10, -12, 330, 24, 10); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, -60, 0, 30, [[0, '#6a6c70'], [1, '#26282c']]); ctx.beginPath(); ctx.roundRect(-60, -64, 92, 84, 8); ctx.fill(); ctx.stroke(); ctx.restore(); }
shot(58.235, 59.559, (ctx, lt, t, dur) => {
    const cam = { x: 150 + lt * 20, y: 260, z: 1.25, r: 0 };
    ttForgeW(ctx, t, cam, { v: 'cold', anvil: false, fire: 0 });
    layer(ctx, cam, 1.0, () => {
        const as = 1.6, ax = 430, ay = 1730; contactShadow(ctx, ax + 30 * as, ay + 4, 220 * as, 0.7); ttAnvil(ctx, ax, ay, as, t, 0);
        c_hammerLying(ctx, ax + 30 * as - 120, ay - 274 * as - 12, 1.0);
        ctx.fillStyle = 'rgba(200,210,230,0.15)'; ellipse(ctx, ax + 60, ay - 274 * as - 20, 120, 6); ctx.fill();   // dust on the face
        // Lena walks in slowly from the right and stops, looking at the hammer
        const w = clamp(lt / 1.1), lx = lerp(1250, 960, easeOut(w, 1.5));
        const exL = ttMix(TT_EX.grief, { lookX: -0.5, lookY: 0.4 }, 1); exL.yaw = -0.3;
        const pose = w < 1 ? ttWalkPose(t * 0.8, { dir: -1, cad: 0.8, step: 150, ex: exL, turn: 0.4, armK: 0.5 }) : ttIdlePose(t, { dir: -1, turn: 0.4, ex: exL, handN: [30, 240], handF: [-20, 250] });
        fig(ctx, lx, 1740, 0.95, LENA, pose, LT_COLD, t);
    });
    ttForgeAir(ctx, t, cam, { v: 'cold' });
}, { post: { grade: 'rgba(60,80,120,0.3)' }, name: 'cold forge' });

// ---------------------------------------------------------------- 30 · THE MEMORY: LAUGHING AT THE ANVIL (59.559 – 61.765)
shot(59.559, 61.765, (ctx, lt, t, dur) => {
    // V2: the same two-shot as the boop (shot 5), golden and mid-laugh, her hand still round his finger: a callback
    famTwoShot(ctx, t, 0.9 + lt * 0.6, { memory: true, Lt: LT_MEM, LtL: LT_MEM });
    // the memory glows at the edges (a golden bloom)
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W / 2, H * 0.45, 300, 1100, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(255,190,110,0.35)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: 'rgba(150,90,30,0.2)' }, name: 'memory' });

// ---------------------------------------------------------------- 31 · ECU: HIS GENUINE SMILE (61.765 – 63.529)
shot(61.765, 63.529, (ctx, lt, t, dur) => {
    const cam = { x: 60, y: -40, z: 1.8, r: 0 };
    soft(ctx, 'smilebg', 8, c => ttForgeW(c, t, cam, { v: 'memory', anvil: false, fire: 1 }));
    ctx.fillStyle = 'rgba(40,20,8,0.2)'; ctx.fillRect(0, 0, W, H);
    const ex = ttMix(TT_EX.content, TT_EX.laugh, 0.55 + 0.25 * Math.sin(lt * 2)); ex.lookX = -0.15; ex.lookY = 0.05; ex.yaw = -0.15; ex.blink = lt > 1.0 && lt < 1.08 ? 1 : 0;
    ttFace(ctx, 540, 800 - 10 * lt, 2.0 + 0.05 * lt, E_, ex, LT_MEM, t);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W / 2, H * 0.4, 300, 1100, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(255,190,110,0.3)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    ttMotes(ctx, t, 0, 0, W, H, 40, '#ffe8c0', 0.5, 7);
}, { post: { grade: 'rgba(150,90,30,0.18)' }, name: 'genuine smile' });

function hookShot0(ctx) { const ex = hookFace(0), kick = Math.exp(-0.07 / 0.09), hs = shake(0, 3 + 9 * kick, 3, 16); nightECU(ctx, 0, 0, ex, { shake: hs, key: 'h0', z: 2.12 + 0.05 * kick }); }
// ---------------------------------------------------------------- 32 · SMASH CUT: THE NIGHT RISUS, FROZEN (63.529 – 65.294)
// the final hit: the shot-1 framing, the risus at its worst, and then nothing moves (the face is evaluated at one
// fixed time); the frame drains of colour and settles into the darkness the film opens from (the loop seam)
shot(63.529, 65.294, (ctx, lt, t, dur) => {
    const T0 = 3.1, z = 1 + 0.05 * easeOut(clamp(lt / dur), 2);
    ctx.save(); ctx.translate(W / 2, H * 0.42); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.42);
    nightECU(ctx, T0, T0, hookFace(T0), { key: 'fin' });
    ctx.restore();
    const back = smooth(span(t, 64.85, 65.294));
    ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${0.7 * smooth(clamp(lt / 0.6)) * (1 - back)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    // the loop seam: the frozen risus dissolves into frame 0 (the same framing, the face mid-twitch), so the film repeats
    if (back > 0) { ctx.save(); ctx.globalAlpha = back; hookShot0(ctx); ctx.restore(); }
}, { post: { grade: 'rgba(30,40,110,0.24)' }, name: 'final risus' });
