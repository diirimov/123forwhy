// ============================================================================
// ALZHEIMER'S V2 · Mom's hand seen from the back (dorsal view): the right hand, thumb on the left, a gold wedding band
// on the ring finger, soft age spots, tendons and a vein, wrinkled knuckles, a mauve knit cuff. Used where the hand
// itself is the subject (lifting the music-box lid; later the old hand / young hand transition).
//
// Local space: origin at the middle of the knuckle line; the fingers point to -y; units ~0.08 cm. Drawn in three
// passes so one outline wraps the union of the parts (house style, as bd5_hands): ink (parts grown), skin, details.
// o = { x, y, s, rot, skin, grip 0..1 (fingers curled away from us: they foreshorten), spread, ring, cuff, t, lx }
// ============================================================================
'use strict';
const AZH_F = [   // right hand, back view: index on the left
    { n: 'index',  b: [-36, 2],  L: [46, 28, 22], w: 21, fan: -0.13 },
    { n: 'middle', b: [-11, -4], L: [52, 31, 24], w: 22, fan: -0.04 },
    { n: 'ring',   b: [13, -1],  L: [48, 29, 22], w: 20, fan: 0.05 },
    { n: 'little', b: [35, 8],   L: [37, 23, 19], w: 17, fan: 0.15 }];
function azhParts(o) {
    const g = clamp(o.grip ?? 0), sp = o.spread ?? 0, P = [];
    AZH_F.forEach((f, i) => {
        const gi = clamp((o.grips ? o.grips[i] : g) + (o.t != null && !o.still ? 0.035 * fbm(o.t * 0.55, 31 + i * 7) : 0)), k = [1 - 0.42 * gi, 1 - 0.8 * gi, 1 - 0.97 * gi];   // projected length of each phalanx as the finger curls away from us
        let a = -Math.PI / 2 + f.fan * (1 + sp) + (o.fa || 0), x = f.b[0], y = f.b[1]; const ch = [[x, y]];
        for (let j = 0; j < 3; j++) { a += (j ? 0.04 : 0) * (i - 1.5); x += Math.cos(a) * f.L[j] * k[j]; y += Math.sin(a) * f.L[j] * k[j]; ch.push([x, y]); }
        const w = [f.w, f.w * 0.92, f.w * 0.84, f.w * 0.74];
        for (let j = 0; j < 3; j++) if (k[j] > 0.12) P.push({ seg: true, f: i, j, a: ch[j], b: ch[j + 1], r0: w[j] / 2, r1: w[j + 1] / 2 });
        P.push({ joints: true, f: i, ch, w, k });
    });
    // thumb: from the base of the hand on the left, up and out
    const ta = -2.05 + (o.tang || 0), tl = [40, 30, 26].map(v => v * (1 - 0.3 * g)); let x = -40, y = 72, a = ta; const tc = [[x, y]];
    for (let j = 0; j < 3; j++) { x += Math.cos(a) * tl[j]; y += Math.sin(a) * tl[j]; tc.push([x, y]); a += 0.18 * (o.tcurl ?? 0.4); }
    P.push({ thumb: true, ch: tc });
    return P;
}
// the tip of a finger (0 index .. 3 little) in hand space, for placing the hand so that it touches something
function azhTip(o, f = 1) { return azhParts(o).find(p => p.joints && p.f === f).ch[3]; }
function azHandBack(ctx, o) {
    const S = o.skin || AZ_SKIN.mom, P = azhParts(o), lx = o.lx ?? -0.6, t = o.t || 0;
    const HQ = o.hq ?? true, INK = HQ ? '#3a2216' : '#2a1a12', IG = HQ ? 1.9 : 3, IS = HQ ? 3.8 : 6, base = S.base, light = S.light, dark = S.dark;
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(o.s, o.s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const backPath = c => { c.beginPath(); c.moveTo(-46, 12); c.bezierCurveTo(-54, 44, -50, 88, -38, 124); c.lineTo(36, 132); c.bezierCurveTo(50, 96, 58, 56, 50, 16); c.bezierCurveTo(40, 0, 18, -10, -2, -9); c.bezierCurveTo(-22, -8, -40, -4, -46, 12); c.closePath(); };
    const ak = clamp(((o.armLen ?? 430) - 120) / 310), arm = (c, grow) => { b5Cap(c, 0, 120, 38, 58 * ak, 120 + 310 * ak, lerp(38, 47, ak), grow); };
    const thumbCaps = (c, grow) => { const ch = P.find(p => p.thumb).ch; b5Cap(c, ch[0][0], ch[0][1], 21, ch[1][0], ch[1][1], 15, grow); c.fill(); b5Cap(c, ch[1][0], ch[1][1], 14, ch[2][0], ch[2][1], 12, grow); c.fill(); b5Cap(c, ch[2][0], ch[2][1], 12, ch[3][0], ch[3][1], 10, grow); c.fill(); };
    if (o.sil) {   // the silhouette only (for the cast shadow)
        ctx.fillStyle = o.sil; arm(ctx, 2); ctx.fill(); if (o.cuff) { b5Cap(ctx, 16, 215, 52, 70, 470, 60, 2); ctx.fill(); } backPath(ctx); ctx.fill(); thumbCaps(ctx, 2);
        for (const p of P) if (p.seg) { b5Cap(ctx, p.a[0], p.a[1], p.r0, p.b[0], p.b[1], p.r1, 2); ctx.fill(); } ctx.restore(); return; }
    // ---- pass 1: ink
    ctx.fillStyle = INK; arm(ctx, IG); ctx.fill(); backPath(ctx); ctx.lineWidth = IS; ctx.strokeStyle = INK; ctx.stroke(); ctx.fill();
    thumbCaps(ctx, IG); for (const p of P) if (p.seg) { b5Cap(ctx, p.a[0], p.a[1], p.r0, p.b[0], p.b[1], p.r1, IG); ctx.fill(); }
    // ---- pass 2: skin (one gradient over the whole hand: lit from the key side)
    const gx = lx < 0 ? -1 : 1, sk = lg(ctx, -70 * gx, -60, 70 * gx, 140, [[0, light], [0.45, base], [1, ttHex(mix(base, dark, 0.35))]]);
    ctx.fillStyle = sk; arm(ctx, 0); ctx.fill(); backPath(ctx); ctx.fill(); thumbCaps(ctx, 0);
    for (const p of P) if (p.seg) { b5Cap(ctx, p.a[0], p.a[1], p.r0, p.b[0], p.b[1], p.r1); ctx.fill(); }
    // each finger turned as a cylinder toward the key (screen upper right), so the fingers read round, not cut out
    if (HQ) { const Wl = { light: azGripLight(ctx), skin: S, young: o.young };
        for (const p of P) if (p.seg) { const ax = p.b[0] - p.a[0], ay = p.b[1] - p.a[1], L = Math.hypot(ax, ay) || 1, px = -ay / L, py = ax / L, rm = Math.max(p.r0, p.r1), sg = px * Wl.light[0] + py * Wl.light[1] > 0 ? 1 : -1, mx = (p.a[0] + p.b[0]) / 2, my = (p.a[1] + p.b[1]) / 2;
            ctx.save(); b5Cap(ctx, p.a[0], p.a[1], p.r0 + 0.5, p.b[0], p.b[1], p.r1 + 0.5); ctx.clip();
            ctx.fillStyle = lg(ctx, mx - px * sg * rm, my - py * sg * rm, mx + px * sg * rm, my + py * sg * rm, [[0, col(dark, 0.42)], [0.3, col(dark, 0.06)], [0.62, col(light, 0.3)], [0.84, col(light, 0.42)], [1, col(dark, 0.1)]]);
            ctx.fillRect(Math.min(p.a[0], p.b[0]) - rm * 2, Math.min(p.a[1], p.b[1]) - rm * 2, Math.abs(ax) + rm * 4, Math.abs(ay) + rm * 4);
            ctx.strokeStyle = col('#e46a58', 0.08); ctx.lineWidth = rm * 0.4; ctx.beginPath(); ctx.moveTo(p.a[0] - px * sg * p.r0 * 0.8, p.a[1] - py * sg * p.r0 * 0.8); ctx.lineTo(p.b[0] - px * sg * p.r1 * 0.8, p.b[1] - py * sg * p.r1 * 0.8); ctx.stroke(); ctx.restore(); }
        // a soft shadow where each finger meets the next (they sit side by side, not on one flat card)
        ctx.save(); backPath(ctx); for (const p of P) if (p.seg && p.j === 0) b5Cap(ctx, p.a[0], p.a[1], p.r0, p.b[0], p.b[1], p.r1); ctx.clip('nonzero');
        for (let i = 0; i < 3; i++) { const A = P.find(p => p.joints && p.f === i), B = P.find(p => p.joints && p.f === i + 1); const a0 = [(A.ch[0][0] + B.ch[0][0]) / 2, (A.ch[0][1] + B.ch[0][1]) / 2], a1 = [(A.ch[1][0] + B.ch[1][0]) / 2, (A.ch[1][1] + B.ch[1][1]) / 2];
            ctx.strokeStyle = col(dark, 0.22); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(a0[0], a0[1] + 6); ctx.lineTo(a1[0], a1[1]); ctx.stroke(); }
        ctx.restore(); }
    // ---- pass 3: details
    // the cuff: a ribbed knit band over the forearm, the sleeve beyond
    if (o.cuff) { ctx.save(); ctx.fillStyle = INK; b5Cap(ctx, 16, 215, 52, 70, 470, 60, 3); ctx.fill(); ctx.fillStyle = lg(ctx, -40, 0, 110, 0, [[0, ttHex(mix(o.cuff, '#ffffff', 0.12))], [0.6, o.cuff], [1, ttHex(mix(o.cuff, '#000000', 0.35))]]); b5Cap(ctx, 16, 215, 52, 70, 470, 60); ctx.fill();
        ctx.clip(); ctx.strokeStyle = ttHex(mix(o.cuff, '#000000', 0.3)); ctx.lineWidth = 3; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(20 + i * 9, 205); ctx.lineTo(28 + i * 9, 262); ctx.stroke(); }
        ctx.strokeStyle = ttHex(mix(o.cuff, '#000000', 0.22)); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-40, 268); ctx.quadraticCurveTo(30, 285, 110, 262); ctx.stroke(); ctx.restore(); }
    // tendons fanning from the wrist to the knuckles, a soft vein, age spots
    ctx.save(); backPath(ctx); ctx.clip();
    ctx.fillStyle = rg(ctx, -20 * gx, 30, 4, 90, [[0, col(light, 0.35)], [1, col(light, 0)]]); ctx.fillRect(-80, -40, 160, 200);
    for (const f of AZH_F) { const wx = f.b[0] * 0.35, wy = 122; ctx.strokeStyle = col(light, 0.12); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(f.b[0] * 0.8, 60, f.b[0], f.b[1] + 6); ctx.stroke();
        ctx.strokeStyle = col(dark, 0.09); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(wx + 5, wy); ctx.quadraticCurveTo(f.b[0] * 0.8 + 6, 60, f.b[0] + 6, f.b[1] + 8); ctx.stroke(); }
    const yg = o.young ? 0.3 : 1;   // a young hand: no age spots, faint veins, soft knuckle lines
    ctx.save(); ctx.filter = 'blur(1.5px)'; ctx.strokeStyle = `rgba(110,116,160,${0.13 * yg})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-28, 120); ctx.bezierCurveTo(-30, 80, -8, 70, -14, 40); ctx.bezierCurveTo(-18, 22, 2, 16, 10, 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(26, 124); ctx.bezierCurveTo(22, 90, 34, 60, 24, 30); ctx.stroke(); ctx.restore();
    ctx.fillStyle = lg(ctx, 60 * gx, 0, 10 * gx, 0, [[0, col(dark, 0.28)], [1, col(dark, 0)]]); ctx.fillRect(-80, -40, 160, 200);
    const r = rngFrom(88); for (let i = 0; i < (o.young ? 0 : 9); i++) { const px = -36 + r() * 76, py = 20 + r() * 100, rr = 2.5 + r() * 4; ctx.fillStyle = `rgba(150,96,64,${0.16 + r() * 0.14})`; ctx.beginPath(); ctx.ellipse(px, py, rr, rr * 0.8, r() * 3, 0, TAU); ctx.fill(); }
    ctx.restore();
    // knuckles: a lit bump and two wrinkle arcs at each base, three creases at each middle joint, nails when the tips show
    for (const p of P) if (p.joints) { const [m, pip, dip, tip] = p.ch, w = p.w[0];
        ctx.fillStyle = col(light, 0.4); ctx.beginPath(); ctx.ellipse(m[0] - 2, m[1] + 2, w * 0.42, w * 0.3, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = col(dark, 0.4 * yg); ctx.lineWidth = 2; for (const d of [-5, 3]) { ctx.beginPath(); ctx.moveTo(m[0] - w * 0.32, m[1] + d); ctx.quadraticCurveTo(m[0], m[1] + d - 4, m[0] + w * 0.32, m[1] + d); ctx.stroke(); }
        if (p.k[1] < 0.6) { const ang = Math.atan2(pip[1] - m[1], pip[0] - m[0]), g2 = clamp((0.6 - p.k[1]) / 0.4);   // curled: the middle knuckle bulges toward us, skin stretched and lit
            ctx.fillStyle = col(light, 0.55 * g2); ctx.beginPath(); ctx.ellipse(pip[0] - Math.cos(ang) * 2, pip[1] - Math.sin(ang) * 2, w * 0.36, w * 0.3, ang, 0, TAU); ctx.fill();
            ctx.strokeStyle = col(dark, 0.3 * g2); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(pip[0], pip[1], w * 0.33, ang - 0.9, ang + 0.9); ctx.stroke();
            if (p.k[1] > 0.12) { ctx.fillStyle = col(dark, 0.22 * g2); ctx.beginPath(); ctx.ellipse(lerp(pip[0], dip[0], 0.6), lerp(pip[1], dip[1], 0.6), w * 0.4, w * 0.2, ang + Math.PI / 2, 0, TAU); ctx.fill(); } }
        if (p.k[1] >= 0.6) { const ang = Math.atan2(pip[1] - m[1], pip[0] - m[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
            ctx.strokeStyle = col(dark, 0.45 * (o.young ? 0.5 : 1)); ctx.lineWidth = 2; for (const d of [-5, 0, 5]) { const cx = pip[0] + Math.cos(ang) * d, cy = pip[1] + Math.sin(ang) * d, hw_ = w * 0.36 * (1 - Math.abs(d) * 0.04); ctx.beginPath(); ctx.moveTo(cx - nx * hw_, cy - ny * hw_); ctx.quadraticCurveTo(cx + Math.cos(ang) * 3, cy + Math.sin(ang) * 3, cx + nx * hw_, cy + ny * hw_); ctx.stroke(); } }
        if (p.k[2] > 0.45) { const ang = Math.atan2(tip[1] - dip[1], tip[0] - dip[0]), len = Math.hypot(tip[0] - dip[0], tip[1] - dip[1]), cx = lerp(dip[0], tip[0], 0.62), cy = lerp(dip[1], tip[1], 0.62);
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang + Math.PI / 2); ctx.fillStyle = '#f2d4c8'; ctx.strokeStyle = col(dark, 0.6); ctx.lineWidth = 1.6; const nw = w * 0.3, nh = len * 0.42; ctx.beginPath(); ctx.roundRect(-nw, -nh, nw * 2, nh * 2, nw * 0.8); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-nw * 0.3, -nh * 0.3, nw * 0.3, nh * 0.45, 0, 0, TAU); ctx.fill(); ctx.restore(); }
        // the wedding band on the ring finger
        if (o.ring && p.f === 2) { const a = p.ch[0], b = p.ch[1], cx = lerp(a[0], b[0], 0.3), cy = lerp(a[1], b[1], 0.3), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang), ny = Math.cos(ang), hw_ = w * 0.56;
            ctx.lineCap = 'butt'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx - nx * hw_, cy - ny * hw_); ctx.lineTo(cx + nx * hw_, cy + ny * hw_); ctx.stroke();
            ctx.strokeStyle = lg(ctx, cx - nx * hw_, cy - ny * hw_, cx + nx * hw_, cy + ny * hw_, AZB_GOLD); ctx.lineWidth = 6.5; ctx.stroke(); ctx.lineCap = 'round';
            ctx.fillStyle = 'rgba(255,250,220,0.9)'; ctx.beginPath(); ctx.arc(cx - nx * hw_ * 0.4, cy - ny * hw_ * 0.4, 1.8, 0, TAU); ctx.fill(); }
    }
    // thumb: a crease at the knuckle and its nail
    { const ch = P.find(p => p.thumb).ch, a = Math.atan2(ch[3][1] - ch[2][1], ch[3][0] - ch[2][0]); ctx.strokeStyle = col(dark, 0.4); ctx.lineWidth = 2; for (const d of [-3, 3]) { const cx = ch[2][0] + Math.cos(a) * d, cy = ch[2][1] + Math.sin(a) * d; ctx.beginPath(); ctx.moveTo(cx + Math.sin(a) * 10, cy - Math.cos(a) * 10); ctx.lineTo(cx - Math.sin(a) * 10, cy + Math.cos(a) * 10); ctx.stroke(); }
      ctx.save(); ctx.translate(lerp(ch[2][0], ch[3][0], 0.62), lerp(ch[2][1], ch[3][1], 0.62)); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = '#f2d4c8'; ctx.strokeStyle = col(dark, 0.6); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(-7, -9, 14, 16, 6); ctx.fill(); ctx.stroke(); ctx.restore(); }
    // warm bounce from the open box on the fingers
    if (o.warm) { ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 0, -60, 4, 160, [[0, `rgba(255,180,110,${0.35 * o.warm})`], [1, 'rgba(255,180,110,0)']]); ctx.beginPath(); backPath(ctx); ctx.fill(); for (const p of P) if (p.seg) { b5Cap(ctx, p.a[0], p.a[1], p.r0, p.b[0], p.b[1], p.r1); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; }
    ctx.restore();
}
