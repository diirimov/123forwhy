// ============================================================================
// ALZHEIMER'S · clothes on the Stroke V2 body (st2_body.js), added by wrapping st2Torso / st2Neck (P.garment):
//   cardigan  Mom: a dusty-rose cardigan open in a V over a cream blouse, a rounded blouse collar, small pearl
//             buttons down the placket, a little gold brooch
//   dress     the young mother: a cream 1960s day dress with tiny rose dots and a white rounded (Peter Pan) collar
//   lace      the bride: ivory lace, a bateau neckline
//   suit      him: a charcoal jacket with notched lapels, a white shirt and a slim tie
// Without P.garment the Stroke knit is drawn unchanged (the daughter's sage crew-neck).
// ============================================================================
'use strict';
const AZ_ST2_TORSO = st2Torso, AZ_ST2_NECK = st2Neck;
st2Torso = function (ctx, P, G, Lt, o) {
    AZ_ST2_TORSO(ctx, P, G, Lt, o);
    if (!P.garment) return;
    const { L, R, shW, nk, cx } = G, c = st2Knit(P), lx = Lt.x ?? 0.5;
    ctx.save(); st2TorsoPath(ctx, G); ctx.clip();
    if (P.garment === 'cardigan') {
        const vY = 470, bl = P.blouse || '#efe6d6';
        const V = () => { ctx.beginPath(); ctx.moveTo(cx - nk - 18, -66); ctx.quadraticCurveTo(cx - nk * 0.6, 200, cx, vY); ctx.quadraticCurveTo(cx + nk * 0.6, 200, cx + nk + 18, -66); ctx.closePath(); };
        V(); ctx.fillStyle = lg(ctx, cx - 90, 0, cx + 90, 0, [[0, ttHex(mix(bl, '#000000', 0.2))], [0.5 + lx * 0.2, bl], [1, ttHex(mix(bl, '#000000', 0.25))]]); ctx.fill();
        ctx.save(); V(); ctx.clip(); ctx.fillStyle = lg(ctx, 0, -60, 0, vY, [[0, 'rgba(0,0,0,0.05)'], [1, 'rgba(0,0,0,0.28)']]); ctx.fillRect(cx - 200, -80, 400, vY + 100);
        ctx.strokeStyle = 'rgba(120,100,80,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, -20); ctx.lineTo(cx, vY); ctx.stroke();
        for (let k = 0; k < 3; k++) { ctx.fillStyle = '#f8f4ec'; ellipse(ctx, cx, 90 + k * 110, 9, 9); ctx.fill(); ctx.strokeStyle = 'rgba(120,100,80,0.5)'; ctx.lineWidth = 1.5; ctx.stroke(); }
        ctx.restore();
        // the cardigan's button bands along the V and down the front
        for (const sd of [-1, 1]) { ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            const band = () => { ctx.beginPath(); ctx.moveTo(cx + sd * (nk + 22), -70); ctx.quadraticCurveTo(cx + sd * nk * 0.62, 200, cx + sd * 6, vY + 4); ctx.lineTo(cx + sd * 6, 1500); };
            band(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 34; ctx.stroke(); band(); ctx.strokeStyle = ttHex(mix(c, '#000000', 0.1)); ctx.lineWidth = 28; ctx.stroke();
            band(); ctx.strokeStyle = col(ttHex(mix(c, '#ffffff', 0.25)), 0.35); ctx.lineWidth = 3; ctx.stroke(); }
        for (let k = 0; k < 5; k++) { const y = vY + 50 + k * 130; ctx.fillStyle = rg(ctx, cx + 6 - 3, y - 3, 1, 12, [[0, '#ffffff'], [1, '#d8d0c4']]); ellipse(ctx, cx + 8, y, 11, 11); ctx.fill(); ctx.strokeStyle = 'rgba(90,70,60,0.6)'; ctx.lineWidth = 1.5; ctx.stroke(); }
        if (P.brooch) { const bx = cx + 150, by = 170; ctx.fillStyle = '#7a5a1a'; ellipse(ctx, bx, by, 24, 30); ctx.fill(); ctx.fillStyle = rg(ctx, bx - 6, by - 8, 2, 26, [[0, '#fff0b0'], [0.5, '#d8a840'], [1, '#8a6420']]); ellipse(ctx, bx, by, 20, 26); ctx.fill();
            ctx.fillStyle = rg(ctx, bx - 3, by - 4, 1, 11, [[0, '#ffd0d8'], [1, '#a03050']]); ellipse(ctx, bx, by, 9, 11); ctx.fill(); glow(ctx, bx - 5, by - 8, 26, '#ffffff', 0.25 * (Lt.k ?? 1)); }
    } else if (P.garment === 'dress') {
        // tiny rose dots
        const r = rngFrom(919); ctx.fillStyle = col('#c4646a', 0.55); for (let y = -20; y < 1500; y += 46) for (let x = -shW - 40; x < shW + 40; x += 46) { const ox = ((y / 46) % 2) * 23; ellipse(ctx, cx + x + ox + (r() - 0.5) * 4, y, 4.5, 4.5); ctx.fill(); }
        // a fitted waist seam and soft gathers of the skirt below it
        ctx.strokeStyle = shadeA(c, 0.35, 0.5); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(L.waist[0] - 10, 690); ctx.quadraticCurveTo(cx, 712, R.waist[0] + 10, 690); ctx.stroke();
        for (let k = -4; k <= 4; k++) { ctx.strokeStyle = shadeA(c, 0.3, 0.25); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + k * 50, 712); ctx.quadraticCurveTo(cx + k * 60, 900, cx + k * 70, 1200); ctx.stroke(); }
    } else if (P.garment === 'lace') {
        // a lace pattern: small rosettes with scalloped rings, and a satin sheen
        const r = rngFrom(929); ctx.lineWidth = 1.6;
        for (let y = 60; y < 1500; y += 58) for (let x = -shW - 40; x < shW + 40; x += 58) { const ox = ((y / 58) % 2) * 29, px = cx + x + ox, py = y + (r() - 0.5) * 6;
            ctx.strokeStyle = 'rgba(170,150,130,0.35)'; ctx.beginPath(); for (let q = 0; q < 8; q++) { const a = q / 8 * TAU; ctx.moveTo(px + Math.cos(a) * 14 + 4, py + Math.sin(a) * 14); ctx.arc(px + Math.cos(a) * 14, py + Math.sin(a) * 14, 4, 0, TAU); } ctx.stroke();
            ctx.fillStyle = 'rgba(160,140,120,0.25)'; ellipse(ctx, px, py, 5, 5); ctx.fill(); }
        ctx.fillStyle = lg(ctx, cx - shW, 0, cx + shW, 0, [[0, 'rgba(255,255,255,0)'], [0.5 + lx * 0.3, 'rgba(255,255,255,0.22)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(cx - shW - 50, -100, 2 * shW + 100, 1600);
    } else if (P.garment === 'suit') {
        const vY = 400, sh = P.shirt || '#f4f0e6', tie = P.tie || '#7a2e34';
        const V = () => { ctx.beginPath(); ctx.moveTo(cx - nk - 10, -66); ctx.lineTo(cx - 34, vY); ctx.lineTo(cx + 34, vY); ctx.lineTo(cx + nk + 10, -66); ctx.closePath(); };
        V(); ctx.fillStyle = lg(ctx, cx - 90, 0, cx + 90, 0, [[0, ttHex(mix(sh, '#000000', 0.18))], [0.5 + lx * 0.2, sh], [1, ttHex(mix(sh, '#000000', 0.22))]]); ctx.fill();
        // the tie: knot under the collar, a slim blade to the V
        ctx.fillStyle = ttHex(mix(tie, '#000000', 0.1)); ctx.beginPath(); ctx.moveTo(cx - 16, -46); ctx.lineTo(cx + 16, -46); ctx.lineTo(cx + 11, -12); ctx.lineTo(cx - 11, -12); ctx.closePath(); ctx.fill();
        ctx.fillStyle = lg(ctx, cx - 30, 0, cx + 30, 0, [[0, ttHex(mix(tie, '#000000', 0.3))], [0.5, tie], [1, ttHex(mix(tie, '#000000', 0.35))]]); ctx.beginPath(); ctx.moveTo(cx - 11, -12); ctx.lineTo(cx - 30, 330); ctx.lineTo(cx, 372); ctx.lineTo(cx + 30, 330); ctx.lineTo(cx + 11, -12); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.12)'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(cx - 20, 30 + k * 50); ctx.lineTo(cx + 20, 10 + k * 50); ctx.stroke(); }
        // lapels: from the collar to the first button, notched at the chest
        for (const sd of [-1, 1]) { const lap = () => { ctx.beginPath(); ctx.moveTo(cx + sd * (nk + 14), -70); ctx.lineTo(cx + sd * (nk + 70), 40); ctx.lineTo(cx + sd * (nk + 40), 70); ctx.lineTo(cx + sd * (nk + 110), 110); ctx.lineTo(cx + sd * 40, vY); ctx.lineTo(cx + sd * 30, vY - 20); ctx.closePath(); };
            lap(); ctx.fillStyle = lg(ctx, cx + sd * 40, 0, cx + sd * 200, 0, [[0, ttHex(mix(c, '#000000', 0.25))], [1, ttHex(mix(c, '#ffffff', 0.06))]]); ctx.fill(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 3; ctx.stroke();
            ctx.strokeStyle = col('#ffffff', 0.12); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx + sd * (nk + 66), 44); ctx.lineTo(cx + sd * 48, vY - 10); ctx.stroke(); }
        ctx.strokeStyle = ST2_INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + 34, vY); ctx.lineTo(cx + 10, 1500); ctx.stroke();
        for (let k = 0; k < 2; k++) { ctx.fillStyle = '#1e1e24'; ellipse(ctx, cx + 30, vY + 70 + k * 150, 12, 12); ctx.fill(); }
        // a pocket square on his left
        ctx.fillStyle = '#f4f0e6'; ctx.beginPath(); ctx.moveTo(cx + 140, 250); ctx.lineTo(cx + 160, 226); ctx.lineTo(cx + 180, 244); ctx.lineTo(cx + 200, 228); ctx.lineTo(cx + 214, 252); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = ttHex(mix(c, '#000000', 0.4)); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + 130, 252); ctx.lineTo(cx + 226, 252); ctx.stroke();
    }
    ctx.restore();
};
// the neck skin of st2Neck (st2_body.js lines 99-111, copied verbatim) without its ribbed crew neck
function azNeckSkin(ctx, P, G, hx, hy, s, Lt, e) {
    const S = P.skin, nk = G.nk, lx = Lt.x ?? 0.5, cx = G.cx;
    const top = [hx, hy + 110], w0 = nk * 0.92, w1 = nk + 8;
    ctx.save();
    ctx.fillStyle = lg(ctx, cx - w1, 0, cx + w1, 0, [[0, ttHex(mix(S.base, S.dark, 0.45))], [0.5 + lx * 0.2, S.base], [1, ttHex(mix(S.base, S.dark, 0.5))]]);
    ctx.beginPath(); ctx.moveTo(top[0] - w0, top[1]); ctx.quadraticCurveTo(top[0] - w0 - 4, (top[1] - 60) * 0.5, cx - w1, -50); ctx.lineTo(cx + w1, -50); ctx.quadraticCurveTo(top[0] + w0 + 4, (top[1] - 60) * 0.5, top[0] + w0, top[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 3; ctx.stroke();
    // the shadow under the jaw, the cords of the neck, the Adam's apple
    ctx.clip();
    ctx.fillStyle = rg(ctx, top[0], top[1] + 10, 4, 110, [[0, col(S.dark, 0.65)], [1, col(S.dark, 0)]]); ellipse(ctx, top[0], top[1] + 14, 110, 70); ctx.fill();
    const nc = clamp(e.neck || 0) + 0.25;
    for (const sd of [-1, 1]) { ctx.strokeStyle = col(S.dark, 0.25 * nc); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(top[0] + sd * (w0 - 10), top[1] + 10); ctx.quadraticCurveTo(lerp(top[0], cx, 0.5) + sd * nk * 0.35, (top[1] - 50) / 2, cx + sd * 18, -56); ctx.stroke(); }
    if (!P.female) { const ax = lerp(top[0], cx, 0.45), ay = lerp(top[1], -50, 0.4); ctx.fillStyle = rg(ctx, ax, ay, 2, 20, [[0, col(S.light, 0.3)], [1, col(S.light, 0)]]); ellipse(ctx, ax, ay, 14, 20); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.2); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ax, ay + 6, 12, 0.6, 2.5); ctx.stroke(); }
    ctx.restore();
}
st2Neck = function (ctx, P, G, hx, hy, s, Lt, e) {
    if (!P.garment) return AZ_ST2_NECK(ctx, P, G, hx, hy, s, Lt, e);
    const nk = G.nk, cx = G.cx, S = P.skin, lx = Lt.x ?? 0.5;
    azNeckSkin(ctx, P, G, hx, hy, s, Lt, e);
    const g = P.garment;
    const roundCollar = (cc, w, drop) => { for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx, -30 + drop * 0.4); ctx.quadraticCurveTo(cx + sd * (nk + 10), -70, cx + sd * (nk + w), -54);
            ctx.bezierCurveTo(cx + sd * (nk + w + 26), -20, cx + sd * (nk + w * 0.6), 30 + drop, cx + sd * 18, 16 + drop); ctx.quadraticCurveTo(cx + sd * 4, 0 + drop * 0.6, cx, -30 + drop * 0.4); ctx.closePath();
            ctx.fillStyle = lg(ctx, cx - nk - w, 0, cx + nk + w, 0, [[0, ttHex(mix(cc, '#000000', 0.2))], [0.5 + lx * 0.25, cc], [1, ttHex(mix(cc, '#000000', 0.25))]]); ctx.fill(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 2.6; ctx.stroke();
            ctx.strokeStyle = 'rgba(120,100,80,0.3)'; ctx.lineWidth = 1.4; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(cx + sd * (nk + w - 6), -46); ctx.bezierCurveTo(cx + sd * (nk + w + 14), -18, cx + sd * (nk + w * 0.55), 22 + drop, cx + sd * 22, 8 + drop); ctx.stroke(); ctx.setLineDash([]); } };
    if (g === 'cardigan') roundCollar(P.blouse || '#efe6d6', 40, 10);
    else if (g === 'dress') roundCollar('#fbf8f2', 46, 16);
    else if (g === 'lace') { // bateau: a wide shallow neckline, a scalloped edge
        ctx.save(); ctx.fillStyle = lg(ctx, cx - 200, 0, cx + 200, 0, [[0, ttHex(mix(S.base, S.dark, 0.4))], [0.5 + lx * 0.2, S.base], [1, ttHex(mix(S.base, S.dark, 0.45))]]);
        ctx.beginPath(); ctx.moveTo(cx - nk - 16, -60); ctx.quadraticCurveTo(cx - nk - 80, -40, cx - 210, 14); ctx.quadraticCurveTo(cx, 60, cx + 210, 14); ctx.quadraticCurveTo(cx + nk + 80, -40, cx + nk + 16, -60); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(S.dark, 0.25); ctx.lineWidth = 3; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + sd * 30, 4); ctx.quadraticCurveTo(cx + sd * 100, -8, cx + sd * 170, 8); ctx.stroke(); }
        ctx.strokeStyle = '#f6f1e8'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx - 214, 16); ctx.quadraticCurveTo(cx, 64, cx + 214, 16); ctx.stroke();
        ctx.fillStyle = '#f6f1e8'; for (let k = 0; k <= 16; k++) { const u = k / 16, x = lerp(cx - 210, cx + 210, u), y = 16 + 48 * 4 * u * (1 - u) * 0.5 + 6; ellipse(ctx, x, y - 2, 8, 6); ctx.fill(); }
        ctx.restore(); }
    else if (g === 'suit') { const sh = P.shirt || '#f4f0e6';
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + sd * 4, -40); ctx.lineTo(cx + sd * (nk + 6), -96); ctx.lineTo(cx + sd * (nk + 22), -62); ctx.lineTo(cx + sd * 36, -4); ctx.closePath();
            ctx.fillStyle = lg(ctx, cx - nk, 0, cx + nk, 0, [[0, ttHex(mix(sh, '#000000', 0.15))], [0.5 + lx * 0.2, sh], [1, ttHex(mix(sh, '#000000', 0.2))]]); ctx.fill(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 2.4; ctx.stroke(); }
        const tie = P.tie || '#7a2e34'; ctx.fillStyle = tie; ctx.beginPath(); ctx.moveTo(cx - 15, -44); ctx.lineTo(cx + 15, -44); ctx.lineTo(cx + 10, -10); ctx.lineTo(cx - 10, -10); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2; ctx.stroke(); }
};
// ---------------------------------------------------------------- hair that hangs behind the shoulders
// stFig draws the torso, the neck, then the head; long hair and the veil hang BEHIND the neck and shoulders, so they
// are drawn first, in the head's frame (the same placement stFig and ttFace compute).
const AZ_STFIG = stFig;
stFig = function (ctx, o) {
    const P = o.P;
    if (o.pass !== 'arms' && (P.hair === 'azLong' || P.veil)) {
        const s = o.s, t = o.t || 0, ex = Object.assign({}, TT_EX0, o.ex || {});
        const sd = (P.seed || 1) * 0.37, bp = 3.4 + (P.seed % 5) * 0.2;
        const breath = o.breath ?? (0.5 + 0.5 * Math.sin(TAU * t / bp + sd)) * (o.breathK ?? 1);
        const G = st2TorsoPts(P, { twist: o.twist || 0, breath, shrugL: o.shrugL || 0, shrugR: o.shrugR || 0 });
        const hd = o.head || {}, roll = ex.roll || 0, yaw = clamp(ex.yaw, -0.5, 0.5);
        const hx = G.cx * 0.6 + (hd.dx || 0) + roll * 70 + (ex.yaw || 0) * 40, hy = -300 + (hd.dy || 0) - breath * 4 + Math.abs(roll) * 10;
        ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.lean || 0); ctx.scale(s, s); ctx.translate(hx, hy); ctx.rotate(roll); ctx.translate(0, -ex.pitch * 6 + (ex.bob || 0) * 14);
        azHairBehind(ctx, P, ex, o.Lt, t, k => yaw * k * 3.0);
        ctx.restore();
    }
    return AZ_STFIG(ctx, o);
};
