// ============================================================================
// ALZHEIMER'S final · F11 - F13 (53.538 - 62.0) · the ending: past and present in one hold.
//   F11  53.538  (final) her daughter's hand closes round her mother's fingers (the ring), framed exactly as S7b
//   F12  55.385  match cut: the baby's hand round young Mom's finger (S7b itself, a little slowed)
//   F13a 57.231  now again: her mother's thumb strokes her daughter's hand
//   F13b 58.154  their faces: her mother looks at her with a quiet, kind smile; her daughter smiles back
//   F13c 59.077  (the final hit) the end card over them: SHE MAY FORGET THEM. / BUT THEY WILL NEVER FORGET HER.
// ============================================================================
'use strict';
const AZ_F11 = BM.bars[29], AZ_F12 = BM.bars[30], AZ_F13 = BM.bars[31], AZ_F13_B = 58.154, AZ_F13_C = BM.bars[32], AZ_F13_END = window.AZ_END || 62.0;
const AZ_F11_GRIP = 54.0;
// a capsule added to the current path as its own sub-path (so several make one union)
function azCapSub(c, x0, y0, r0, x1, y1, r1) { const a = Math.atan2(y1 - y0, x1 - x0), n = [Math.cos(a + Math.PI / 2), Math.sin(a + Math.PI / 2)];
    c.moveTo(x0 + n[0] * r0, y0 + n[1] * r0); c.lineTo(x1 + n[0] * r1, y1 + n[1] * r1); c.arc(x1, y1, r1, a + Math.PI / 2, a - Math.PI / 2, true);
    c.lineTo(x0 - n[0] * r0, y0 - n[1] * r0); c.arc(x0, y0, r0, a - Math.PI / 2, a + Math.PI / 2, true); c.closePath(); }
// her daughter's knit sleeve: a soft sage tube (it runs out of frame) ending in a ribbed cuff a little above the wrist
function azKnitSleeve(c, W, anchor, wrist, fr) {
    const col0 = W.knit || '#7e9480', se = [lerp(anchor[0], wrist[0], 0.9), lerp(anchor[1], wrist[1], 0.9)], cs = [lerp(anchor[0], wrist[0], 0.79), lerp(anchor[1], wrist[1], 0.79)];
    const sk = { base: col0, light: ttHex(mix(col0, '#fff2dc', 0.4)), dark: ttHex(mix(col0, '#1a1410', 0.5)) };
    c.fillStyle = W.ink; b5Cap(c, anchor[0], anchor[1], fr * 1.25, se[0], se[1], fr * 1.15, W.inkW); c.fill();
    azGripSeg(c, W, anchor, se, fr * 1.25, fr * 1.15, { fill: col0, skin: sk });
    // the ribbed cuff band: fine ribs along the arm, its edge a soft roll
    const ax = se[0] - anchor[0], ay = se[1] - anchor[1], L = Math.hypot(ax, ay) || 1, ux = ax / L, uy = ay / L, px = -uy, py = ux;
    c.save(); b5Cap(c, anchor[0], anchor[1], fr * 1.25, se[0], se[1], fr * 1.15); c.clip();
    c.strokeStyle = col(sk.dark, 0.32); c.lineWidth = Math.max(0.8, fr * 0.07);
    for (let k = -9; k <= 9; k++) { const o = k / 9 * fr * 1.15; c.beginPath(); c.moveTo(cs[0] + px * o, cs[1] + py * o); c.lineTo(se[0] + ux * fr * 1.4 + px * o, se[1] + uy * fr * 1.4 + py * o); c.stroke(); }
    c.strokeStyle = col(sk.dark, 0.4); c.lineWidth = fr * 0.12; c.beginPath(); c.moveTo(cs[0] - px * fr * 1.5, cs[1] - py * fr * 1.5); c.quadraticCurveTo(cs[0] - ux * fr * 0.25, cs[1] - uy * fr * 0.25, cs[0] + px * fr * 1.5, cs[1] + py * fr * 1.5); c.stroke();
    // knit texture on the sleeve: rows of small V stitches, faint
    c.strokeStyle = col(sk.dark, 0.16); c.lineWidth = Math.max(0.7, fr * 0.05);
    for (let r = 0.04; r < 0.75; r += 0.045) { const q = [lerp(anchor[0], wrist[0], r), lerp(anchor[1], wrist[1], r)];
        for (let k = -5; k <= 5; k++) { const o = k / 5 * fr * 1.1, x0 = q[0] + px * o, y0 = q[1] + py * o, h = fr * 0.11;
            c.beginPath(); c.moveTo(x0 - px * h - ux * h, y0 - py * h - uy * h); c.lineTo(x0, y0); c.lineTo(x0 + px * h - ux * h, y0 + py * h - uy * h); c.stroke(); } }
    c.restore();
}
// the throw over her mother's knees under the hands (cream knit, soft focus), warm lamplight from the upper right
function azThrowBg(x, t) {
    x.fillStyle = lg(x, 0, 0, W, H, [[0, '#dcc6aa'], [0.55, '#cbb193'], [1, '#a88a70']]); x.fillRect(0, 0, W, H);
    // cable columns running across the knees (diagonal in frame), low contrast: soft focus
    x.save(); x.translate(540, 960); x.rotate(-0.62); x.translate(-1100, -1400);
    for (let k = 0; k < 16; k++) { const cx = k * 150;
        x.fillStyle = 'rgba(90,60,40,0.1)'; x.fillRect(cx + 52, 0, 26, 2800);
        x.strokeStyle = 'rgba(255,246,228,0.22)'; x.lineWidth = 16; x.lineCap = 'round';
        for (let y = 0; y < 2800; y += 64) { x.beginPath(); x.moveTo(cx - 34, y); x.bezierCurveTo(cx - 34, y + 30, cx + 30, y + 30, cx + 30, y + 64); x.stroke(); }
        x.strokeStyle = 'rgba(110,76,52,0.13)'; x.lineWidth = 10;
        for (let y = 32; y < 2800; y += 64) { x.beginPath(); x.moveTo(cx + 30, y); x.bezierCurveTo(cx + 30, y + 30, cx - 34, y + 30, cx - 34, y + 64); x.stroke(); } }
    x.restore();
    // soft folds of the throw over the knees, the room falling away (dark, out of focus) at the top left
    x.fillStyle = lg(x, 0, 1100, 260, 1500, [[0, 'rgba(70,44,30,0)'], [0.5, 'rgba(70,44,30,0.22)'], [1, 'rgba(70,44,30,0)']]); x.fillRect(0, 0, W, H);
    x.fillStyle = lg(x, 0, 0, 700, 700, [[0, 'rgba(46,30,22,0.55)'], [0.5, 'rgba(46,30,22,0.12)'], [1, 'rgba(46,30,22,0)']]); x.fillRect(0, 0, W, H);
    x.fillStyle = lg(x, 0, 1500, 0, H, [[0, 'rgba(40,26,18,0)'], [1, 'rgba(40,26,18,0.4)']]); x.fillRect(0, 1500, W, H - 1500);
    x.globalCompositeOperation = 'screen'; x.fillStyle = rg(x, 900, 260, 10, 1100, [[0, 'rgba(255,214,160,0.55)'], [1, 'rgba(255,214,160,0)']]); x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
}
// the two hands, framed as S7b (her hand from the right, the holder's hand from below). o = { gr 0..1, reach 0..1, stroke 0..1, push }
function azHandsNow(ctx, t, lt, o) {
    const push = o.push || 0, sway = Math.sin(TAU * (t - AZ_F11) / (BM.beat * 4)) * 0.015;
    ctx.save(); ctx.translate(540, 960); ctx.scale(1 + 0.08 * push, 1 + 0.08 * push); ctx.rotate(sway); ctx.translate(-540, -960);
    soft(ctx, 'f11bg', 7, x => azThrowBg(x, t));
    const reach = o.reach ?? 1, gr = o.gr ?? 1, st = o.stroke || 0, Q = Object.assign({ ax: -470, ay: 1250, fr: 32, gm: [0.05, 0.1, 0.28, 0.4] }, window.F11 || {});
    // her mother's fingers answer the hold a little (o.answer), and her thumb comes over her daughter's hand and strokes it (o.mthumb, o.stroke)
    const ans = o.answer || 0, gm = Q.gm.map((v, i) => v + ans * [0.07, 0.08, 0.12, 0.1][i]);
    const ho = { x: 760, y: 830 - AZ_S7B_DY, s: 2.5, rot: -Math.PI / 2 - 0.22, grips: gm, spread: -0.25, skin: AZ_SKIN.mom, ring: true, lx: 0.6, armLen: 430, cuff: AZ_MOM.sleeve,
        tcurl: 0.45 + 0.25 * st, tang: (Q.mt ?? 0.12) + (Q.ms ?? 0.3) * st, warm: 0.45, t };
    ctx.save(); ctx.translate(ho.x, ho.y); ctx.rotate(ho.rot); ctx.scale(ho.s, ho.s);
    const P = azhParts(ho), c0 = P.find(p => p.joints && p.f === 0).ch, c1 = P.find(p => p.joints && p.f === 1).ch;
    const a = [lerp(c0[0][0], c0[1][0], 0.62), lerp(c0[0][1], c0[1][1], 0.62)], b = [lerp(c1[0][0], c1[1][0], 0.62), lerp(c1[0][1], c1[1][1], 0.62)], cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
    const dd = azbNorm([(c0[1][0] + c1[1][0]) / 2 - (c0[0][0] + c1[0][0]) / 2, (c0[1][1] + c1[1][1]) / 2 - (c0[0][1] + c1[0][1]) / 2, 0]);
    const M = ctx.getTransform(), Mi = M.inverse(), fc = M.transformPoint(new DOMPoint(cx, cy));
    // her hand comes up from below-left (reach: it slides in along her forearm)
    const rx = (1 - reach) * -160, ry = (1 - reach) * 260, an = Mi.transformPoint(new DOMPoint(fc.x + Q.ax + rx, fc.y + Q.ay + ry)), anc = [an.x, an.y];
    const n0 = [-dd[1], dd[0]], sg = (anc[0] - cx) * n0[0] + (anc[1] - cy) * n0[1] > 0 ? 1 : -1, n = [n0[0] * sg, n0[1] * sg];
    const ctr = [cx + (anc[0] - cx) * 0.0 + n[0] * (1 - reach) * 40, cy + n[1] * (1 - reach) * 40];
    const Wd = { c: ctr, d: [dd[0], dd[1]], n, R: Math.hypot(a[0] - b[0], a[1] - b[1]) / 2 + 10.5, fw: 18.5, sp: 19, L: [32, 26], kn: 3, palmL: 74, lift: 46, g: smooth(clamp(gr)), lens: [0.95, 1, 0.97, 0.82],
        skin: AZ_SKIN.dtr, young: false, tendon: 0.35, anchor: anc, forearmR: Q.fr, inkW: 1.5, ink: 'rgba(96,52,40,0.85)', thumb: 'tuck', thumbSide: -1, skew: -0.5, aoOff: [-2, 3],
        sleeve: azKnitSleeve, knit: AZ_DTR.knit };
    azWrapHand(ctx, Wd, 'under');
    ctx.save(); ctx.filter = 'blur(10px)'; azHandBack(ctx, Object.assign({}, ho, { x: 18, y: 30, s: 1, rot: 0, sil: 'rgba(60,34,20,0.3)' })); ctx.restore();
    azHandBack(ctx, Object.assign({}, ho, { x: 0, y: 0, s: 1, rot: 0 }));
    azWrapHand(ctx, Wd, 'over');
    if (o.mthumb) {   // her thumb over the back of her daughter's hand: its soft shadow, then the thumb itself (the hand redrawn, clipped to the thumb)
        const tc = azhParts(ho).find(p => p.thumb).ch, caps = (c, g) => { c.beginPath(); azCapSub(c, tc[0][0], tc[0][1], 21 + g, tc[1][0], tc[1][1], 15 + g); azCapSub(c, tc[1][0], tc[1][1], 14 + g, tc[2][0], tc[2][1], 12 + g); azCapSub(c, tc[2][0], tc[2][1], 12 + g, tc[3][0], tc[3][1], 10 + g); };
        ctx.save(); ctx.filter = 'blur(7px)'; ctx.translate(7, 9); ctx.fillStyle = 'rgba(70,36,22,0.32)'; caps(ctx, 0); ctx.fill('nonzero'); ctx.restore();
        ctx.save(); caps(ctx, 2.5); ctx.clip('nonzero'); azHandBack(ctx, Object.assign({}, ho, { x: 0, y: 0, s: 1, rot: 0 })); ctx.restore();
    }
    ctx.restore();
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 1080, 200, 300, 1400, [[0, 'rgba(255,214,160,0.2)'], [1, 'rgba(255,214,160,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    azPetals(ctx, t, 20, 111, ['#fff4dc', '#ffe8c0'], [0, 0, W, H], { fall: 22, drift: 34, size: 4, a: 0.4 });
}
// the end lines (Cinzel): line 1 from 57.35, line 2 on the final hit; a small note on the fiction at the very end
function azEndLines(ctx, t) {
    const a1 = easeOut(clamp((t - 57.35) / 0.5), 2), a2 = easeOut(clamp((t - 59.077) / 0.45), 2), fadeOut = 1 - clamp((t - 61.5) / 0.45);
    if (a1 <= 0.001) return;
    ctx.save();
    const band = Math.max(a1 * 0.55, a2 * 0.7);
    ctx.fillStyle = lg(ctx, 0, 1300, 0, 1660, [[0, 'rgba(10,6,4,0)'], [0.3, `rgba(10,6,4,${band})`], [0.7, `rgba(10,6,4,${band})`], [1, 'rgba(10,6,4,0)']]); ctx.fillRect(0, 1300, W, 360);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const line = (txt, y, a, c, sz, glowK) => { if (a <= 0.001) return; ctx.font = `700 ${sz}px Cinzel`; let w = ctx.measureText(txt).width, k = Math.min(1, 980 / w); ctx.save(); ctx.translate(540, y + 14 * (1 - a)); ctx.scale(k, k); ctx.globalAlpha = a * fadeOut;
        ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 18; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = c; ctx.fillText(txt, 0, 0);
        if (glowK) { ctx.shadowColor = `rgba(255,200,110,${0.8 * glowK})`; ctx.shadowBlur = 30; ctx.fillText(txt, 0, 0); } ctx.restore(); };
    line('SHE MAY FORGET THEM.', 1415, a1, '#f6ecdc', 60, 0);
    line('BUT THEY WILL NEVER FORGET HER.', 1520, a2, '#f2c063', 60, pls([59.077], t, 0.5));
    const a3 = easeOut(clamp((t - 60.1) / 0.6), 2) * fadeOut;
    if (a3 > 0.001) { ctx.globalAlpha = a3 * 0.72; ctx.font = '500 26px Inter'; ctx.fillStyle = '#efe6d8'; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 8; ctx.fillText('A fictional story. Alzheimer’s affects every person differently.', 540, 1820); }
    ctx.restore();
}
const AZ_F11_POST = { grade: AZ_GR.amber, vig: 0.85, bloom: 0.12, grain: 0.08 };

// ---------------------------------------------------------------- F11 · her daughter's hand closes round her fingers
shot(AZ_F11, AZ_F12, (ctx, lt, t) => {
    const reach = smooth(clamp(lt / 0.32)), gr = smooth(clamp((t - (AZ_F11_GRIP - 0.12)) / 0.42));
    azHandsNow(ctx, t, lt, { reach, gr, answer: smooth(clamp((t - 54.55) / 0.7)), push: easeInOut(clamp(lt / 1.846), 1.4) });
}, { post: AZ_F11_POST, name: 'F11 her daughter holds her hand' });

// ---------------------------------------------------------------- F12 · match cut: the baby holds young Mom's finger (S7b)
shot(AZ_F12, AZ_F13, (ctx, lt, t) => {
    const sh = SHOTS.find(z => z.name === 'S7b the little hand'), tt = AZ_S7B + lt * 0.69;
    sh.fn(ctx, tt - sh.a, tt, sh.b - sh.a);
}, { post: { grade: AZ_GR.amber, vig: 0.85, bloom: 0.14, grain: 0.09 }, name: 'F12 the little hand again' });

// ---------------------------------------------------------------- F13a · now: her thumb strokes her daughter's hand
shot(AZ_F13, AZ_F13_B, (ctx, lt, t) => {
    const st = 0.5 - 0.5 * Math.cos(TAU * lt / (BM.beat * 2));   // one slow stroke per two beats
    azHandsNow(ctx, t, lt, { reach: 1, gr: 1, answer: 1, mthumb: true, stroke: st, push: 1 + 0.4 * lt });
    azEndLines(ctx, t);
}, { post: AZ_F11_POST, name: 'F13a her thumb strokes' });

// ---------------------------------------------------------------- F13b/c · their faces; the end card
// both turn to each other: her mother's quiet, kind smile (whoever she thinks this is, she is glad of her); her daughter smiles through tears
const AZ_F13_M = [[0, { smile: 0.5, cheek: 0.46, squint: 0.1, shut: 1, browUp: 0.34, browIn: 0.04, open: 0.94, lookX: 0.5, lookY: -0.5, yaw: 0.3, roll: 0.1, pitch: -0.08 }],
    [0.7, { smile: 0.6, cheek: 0.54, squint: 0.16, roll: 0.12 }, { shape: 'settle' }], [3.85, { smile: 0.64, cheek: 0.58, roll: 0.13 }]];
const AZ_F13_D = [[0, { smile: 0.5, cheek: 0.44, shut: 1, browUp: 0.42, browIn: 0.26, open: 0.94, lookX: -0.5, lookY: 0.5, yaw: -0.3, roll: -0.12, pitch: 0.1, tear: 0.55, stream: 0.3 }],
    [0.8, { smile: 0.58, cheek: 0.5, squint: 0.05, browIn: 0.18, roll: -0.14, tear: 0.6, stream: 0.42 }, { shape: 'settle' }], [3.85, { smile: 0.62, cheek: 0.52, roll: -0.15, stream: 0.5 }]];
shot(AZ_F13_B, AZ_F13_END, (ctx, lt, t) => {
    const cam = { z: 1.0 + 0.05 * easeInOut(clamp(lt / 3.85), 1.6), x: 0, y: 0, r: 0 };
    azLivingWarm(ctx, cam, t, 'f13bg', 1.3, 120);
    glow(ctx, 560, 420, 700, '#ffcc8a', 0.22);
    const Q = Object.assign({ dx: 760, dy: 620, ds: 1.3, mx: 330, my: 990, ms: 1.35, dt: -0.36, mt: 0.36 }, window.F13 || {});
    const exD = azEx(window.F13D || AZ_F13_D, lt, [1.5]), exM = azEx(window.F13M || AZ_F13_M, lt, [1.1, 2.6]);
    stCU(ctx, cam, { P: AZ_DTR, ex: exD, Lt: AZ_LT.goldL, t: lt + 71, cx: Q.dx, cy: Q.dy, s: Q.ds, twist: Q.dt, lean: -0.05, armL: null, armR: null, breathK: 1.3 });
    stCU(ctx, cam, { P: AZ_MOM, ex: exM, Lt: AZ_LT.gold, t: lt + 73, cx: Q.mx, cy: Q.my, s: Q.ms, twist: Q.mt, lean: 0.05, armL: null, armR: null });
    azPetals(ctx, t, 30, 113, ['#fff2d0', '#ffe0b0'], [0, 0, W, H], { fall: 14, drift: 26, size: 3, a: 0.35 });
    // the end card settles over them: the picture dims a little after the final hit
    const dm = easeInOut(clamp((t - 59.077) / 1.2), 2); if (dm > 0) { ctx.fillStyle = `rgba(14,8,6,${0.35 * dm})`; ctx.fillRect(0, 0, W, H); }
    azEndLines(ctx, t);
}, { post: AZ_F11_POST, name: 'F13b their faces; the end' });
