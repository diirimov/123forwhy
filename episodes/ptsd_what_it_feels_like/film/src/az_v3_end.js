// ============================================================================
// ALZHEIMER'S V3 · the ending (53.538 - 62.0), revised
//   · the end lines sit lower, larger, on a firm dark band, clear of the hands and faces
//   · F13b becomes a living embrace: her daughter's arm comes over her shoulder and across her; her mother's hand
//     (the ring) rises and holds it, and her thumb strokes it (the same stroke as F13a); they sway and breathe
//     together; her daughter rests her cheek on her hair, and at the end both close their eyes
// ============================================================================
'use strict';
// the end lines: line 1 from 57.35, line 2 on the final hit; the note on the fiction at the very end
function azEndLines(ctx, t) {
    const a1 = easeOut(clamp((t - 57.35) / 0.5), 2), a2 = easeOut(clamp((t - 59.077) / 0.45), 2), fadeOut = 1 - clamp((t - 61.5) / 0.45);
    if (a1 <= 0.001) return;
    const Y1 = window.END_Y1 ?? 1590, Y2 = Y1 + 104;
    ctx.save();
    const band = Math.max(a1 * 0.72, a2 * 0.82) * fadeOut;
    ctx.fillStyle = lg(ctx, 0, Y1 - 170, 0, H, [[0, 'rgba(10,6,4,0)'], [0.28, `rgba(10,6,4,${band * 0.85})`], [0.5, `rgba(10,6,4,${band})`], [1, `rgba(10,6,4,${band})`]]); ctx.fillRect(0, Y1 - 170, W, H - Y1 + 170);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const line = (txt, y, a, c, sz, glowK) => { if (a <= 0.001) return; ctx.font = `700 ${sz}px Cinzel`; const w = ctx.measureText(txt).width, k = Math.min(1, 1000 / w);
        ctx.save(); ctx.translate(540, y + 12 * (1 - a)); ctx.scale(k, k); ctx.globalAlpha = a * fadeOut;
        ctx.shadowColor = 'rgba(0,0,0,0.95)'; ctx.shadowBlur = 16; ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.strokeText(txt, 0, 0);
        ctx.shadowBlur = 0; ctx.fillStyle = c; ctx.fillText(txt, 0, 0);
        if (glowK) { ctx.shadowColor = `rgba(255,200,110,${0.75 * glowK})`; ctx.shadowBlur = 28; ctx.fillText(txt, 0, 0); } ctx.restore(); };
    line('SHE MAY FORGET THEM.', Y1, a1, '#fbf3e6', 70, 0);
    line('BUT THEY WILL NEVER FORGET HER.', Y2, a2, '#f4c460', 70, pls([59.077], t, 0.5));
    const a3 = easeOut(clamp((t - 60.1) / 0.6), 2) * fadeOut;
    if (a3 > 0.001) { ctx.globalAlpha = a3 * 0.88; ctx.font = '500 30px Inter'; ctx.fillStyle = '#f2eadc'; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 8; ctx.fillText('A fictional story. Alzheimer’s affects every person differently.', 540, 1846); }
    ctx.restore();
}

// ---------------------------------------------------------------- F13b · the living embrace
const AZ3_F13_M = [[0, { smile: 0.5, cheek: 0.46, squint: 0.1, shut: 1, browUp: 0.34, browIn: 0.04, open: 0.94, lookX: 0.5, lookY: -0.5, yaw: 0.3, roll: 0.1, pitch: -0.08 }],
    [0.7, { smile: 0.6, cheek: 0.54, squint: 0.16, roll: 0.12, lookX: 0.35, lookY: -0.3 }, { shape: 'settle' }],
    [1.6, { smile: 0.64, cheek: 0.58, squint: 0.2, lookX: 0.1, lookY: 0.3, yaw: 0.22, roll: 0.14, pitch: 0.02 }, { shape: 'settle' }],
    [2.4, { smile: 0.66, cheek: 0.6, open: 0.5, roll: 0.15 }, { shape: 'settle' }], [3.2, { smile: 0.68, cheek: 0.62, open: 0.14, squint: 0.24, roll: 0.16 }, { shape: 'settle' }], [3.85, { open: 0.1, roll: 0.16 }]];
const AZ3_F13_D = [[0, { smile: 0.5, cheek: 0.44, shut: 1, browUp: 0.42, browIn: 0.26, open: 0.94, lookX: -0.5, lookY: 0.5, yaw: -0.3, roll: -0.12, pitch: 0.1, tear: 0.55, stream: 0.3 }],
    [0.8, { smile: 0.58, cheek: 0.5, squint: 0.05, browIn: 0.18, roll: -0.16, tear: 0.6, stream: 0.42 }, { shape: 'settle' }],
    [1.9, { smile: 0.62, cheek: 0.52, open: 0.6, roll: -0.22, pitch: 0.14, stream: 0.5 }, { shape: 'settle' }], [2.8, { smile: 0.64, cheek: 0.56, open: 0.12, squint: 0.2, roll: -0.24, stream: 0.52 }, { shape: 'settle' }], [3.85, { open: 0.1, roll: -0.25 }]];
function az3Sleeve(ctx, pts, rs, kn) {
    const dk = ttHex(mix(kn, '#000000', 0.42)), lt = ttHex(mix(kn, '#fff2dc', 0.3));
    const seg = (i, g) => b5Cap(ctx, pts[i][0], pts[i][1], rs[i], pts[i + 1][0], pts[i + 1][1], rs[i + 1], g);
    ctx.save(); ctx.fillStyle = '#3a2216'; for (let i = 0; i < pts.length - 1; i++) { seg(i, 3.5); ctx.fill(); }
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], ux = b[0] - a[0], uy = b[1] - a[1], L = Math.hypot(ux, uy) || 1, px = -uy / L, py = ux / L, r = rs[i];
        ctx.fillStyle = lg(ctx, a[0] + px * r, a[1] + py * r, a[0] - px * r, a[1] - py * r, [[0, kn], [0.25, lt], [0.6, kn], [1, dk]]); seg(i, 0); ctx.fill(); }
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], ux = b[0] - a[0], uy = b[1] - a[1], L = Math.hypot(ux, uy) || 1, px = -uy / L, py = ux / L;
        ctx.save(); seg(i, 0); ctx.clip(); ctx.strokeStyle = col(dk, 0.16); ctx.lineWidth = 2.2;
        for (let u = 0.05; u < 1; u += 0.06) { const cx = lerp(a[0], b[0], u), cy = lerp(a[1], b[1], u), r = lerp(rs[i], rs[i + 1], u);
            for (let k = -4; k <= 4; k++) { const o = k / 4 * r * 0.88, x0 = cx + px * o, y0 = cy + py * o, h = 3.6; ctx.beginPath(); ctx.moveTo(x0 - px * h - ux / L * h, y0 - py * h - uy / L * h); ctx.lineTo(x0, y0); ctx.lineTo(x0 + px * h - ux / L * h, y0 + py * h - uy / L * h); ctx.stroke(); } }
        ctx.restore(); }
    // the elbow's soft crease
    if (pts.length > 2) { const e = pts[1]; ctx.strokeStyle = col(dk, 0.35); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e[0], e[1] + 6, rs[1] * 0.5, 0.3, 1.4); ctx.stroke(); }
    ctx.restore();
}
for (const nm of ['F13b their faces; the end']) { const i = SHOTS.findIndex(z => z.name === nm); if (i >= 0) SHOTS.splice(i, 1); }
shot(AZ_F13_B, AZ_F13_END, (ctx, lt, t) => {
    const cam = { z: 1.0 + 0.05 * easeInOut(clamp(lt / 3.85), 1.6), x: 0, y: 0, r: 0 };
    azLivingWarm(ctx, cam, t, 'f13bg', 1.3, 120);
    glow(ctx, 560, 420, 700, '#ffcc8a', 0.22);
    // one slow sway for the two of them (a bar each way), and one shared breath
    const sw = Math.sin(TAU * (t - AZ_F13_B) / (BM.beat * 8)), brT = 0.5 + 0.5 * Math.sin(TAU * (t - AZ_F13_B) / 3.2);
    const Q = Object.assign({ dx: 760, dy: 620, ds: 1.3, mx: 330, my: 990, ms: 1.35, dt: -0.36, mt: 0.36 }, window.F13 || {});
    const exD = azEx(AZ3_F13_D, lt, [1.5]), exM = azEx(AZ3_F13_M, lt, [1.1]);
    exD.roll = (exD.roll || 0) - 0.02 * sw; exM.roll = (exM.roll || 0) - 0.015 * sw;
    const arm = easeInOut(clamp(lt / 0.55), 2), hold = easeInOut(clamp((lt - 0.42) / 0.5), 2), stroke = 0.5 - 0.5 * Math.cos(TAU * clamp(lt - 0.9) / (BM.beat * 2));
    layer(ctx, cam, 1, () => {
        ctx.save(); ctx.translate(10 * sw, 0);
        stCU(ctx, { z: 1, x: 0, y: 0, r: 0 }, { P: AZ_DTR, ex: exD, Lt: AZ_LT.goldL, t: lt + 71, cx: Q.dx, cy: Q.dy + 4 * brT, s: Q.ds, twist: Q.dt, lean: -0.05 - 0.02 * arm, armL: null, armR: null, breath: 0.3 + 0.4 * brT });
        stCU(ctx, { z: 1, x: 0, y: 0, r: 0 }, { P: AZ_MOM, ex: exM, Lt: AZ_LT.gold, t: lt + 73, cx: Q.mx, cy: Q.my + 3 * brT, s: Q.ms, twist: Q.mt, lean: 0.05, armL: null, armR: null, breath: 0.3 + 0.4 * brT });
        // her daughter's arm: from her shoulder (past the right edge), over her mother's shoulder, across her chest under
        // her chin; it slides in at the start. A soft shadow where it lies on her mother.
        const sx = 8 * brT, W0 = [lerp(640, 300, arm), lerp(1420, 1398, arm) + sx], E0 = [lerp(900, 700, arm), lerp(1290, 1262, arm) + sx], S0 = [1130, 1040 + sx];
        const E1 = [lerp(E0[0], W0[0], 0.3), lerp(E0[1], W0[1], 0.3)];
        ctx.save(); ctx.filter = 'blur(12px)'; ctx.strokeStyle = 'rgba(50,24,14,0.34)'; ctx.lineCap = 'round'; ctx.lineWidth = 90; ctx.beginPath(); ctx.moveTo(S0[0] + 8, S0[1] + 22); ctx.lineTo(E0[0] + 8, E0[1] + 22); ctx.lineTo(W0[0] + 8, W0[1] + 22); ctx.stroke(); ctx.restore();
        az3Sleeve(ctx, [S0, E0, E1], [66, 56, 50], AZ_DTR.knit);
        const dh = { x: 0, y: 0, s: 1.02, rot: 0, grips: [0.18, 0.22, 0.26, 0.32], spread: -0.35, skin: AZ_SKIN.dtr, young: true, cuff: AZ_DTR.knit, armLen: 430, lx: -0.3, t };
        // the mirrored (left) hand: its wrist at W0, its forearm running back up to the elbow at E0
        const dl = Math.hypot(E0[0] - W0[0], E0[1] - W0[1]), rot = Math.atan2((E0[0] - W0[0]) / dl, (E0[1] - W0[1]) / dl), aL = 430;
        ctx.save(); ctx.translate(W0[0], W0[1]); ctx.scale(-1, 1); ctx.rotate(rot);
        ctx.save(); ctx.filter = 'blur(8px)'; azHandBack(ctx, Object.assign({}, dh, { x: -10, y: -120 * dh.s + 14, armLen: aL, cuff: null, sil: 'rgba(50,24,14,0.32)' })); ctx.restore();
        azHandBack(ctx, Object.assign({}, dh, { x: 0, y: -120 * dh.s, armLen: aL }));
        ctx.restore();
        // her mother's hand rises from below and holds it: the ring; the thumb strokes the back of her daughter's hand
        if (hold > 0.001) { const mh = { x: lerp(260, window.MHX ?? 392, hold), y: lerp(1760, window.MHY ?? 1418, hold) + sx, s: 1.0, rot: lerp(0.0, window.MHR ?? 0.5, hold), grips: [0.46, 0.5, 0.56, 0.6], spread: -0.35, skin: AZ_SKIN.mom, ring: true, cuff: AZ_MOM.knit, armLen: 430, lx: 0.6,
                tang: 0.1 + 0.32 * stroke * hold, tcurl: 0.5 + 0.25 * stroke, warm: 0.5, t };
            azHandShadow(ctx, mh, 12, 16, 10, 0.4 * hold); azHandBack(ctx, mh); }
        ctx.restore();
    });
    azPetals(ctx, t, 30, 113, ['#fff2d0', '#ffe0b0'], [0, 0, W, H], { fall: 14, drift: 26, size: 3, a: 0.35 });
    const dm = easeInOut(clamp((t - 59.077) / 1.2), 2); if (dm > 0) { ctx.fillStyle = `rgba(14,8,6,${0.3 * dm})`; ctx.fillRect(0, 0, W, H); }
    azEndLines(ctx, t);
}, { post: AZ_F11_POST, name: 'F13b their faces; the end (V3 embrace)' });
