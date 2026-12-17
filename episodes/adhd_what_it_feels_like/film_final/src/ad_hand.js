// ============================================================================
// WHAT ADHD FEELS LIKE V2 · hands.
//   adGrip      a fist closed round a handle (the handle runs along local x through the origin, the wrist is toward +y,
//               the thumb lies along the handle toward +x). Draw part 'back', then the object, then part 'front'.
//   adHandOpen  an articulated open hand, dorsal or palmar view: wrist at the origin, fingers toward -y. Every finger has
//               three phalanges; curl bends them out of the picture plane (foreshortening), spread fans them.
//   adGripArmH / adOpenArmH   csArm hand records so a sleeve drawn with { noHand: true } ends at the wrist.
// ============================================================================
'use strict';
function adSkinGrad(ctx, S, x0, y0, x1, y1, k = 1) { return lgr(ctx, x0, y0, x1, y1, [[0, S.light], [0.5, S.base], [1, csMix(S.base, S.dark, 0.38 * k)]]); }
// a finger segment: tapered capsule from (0,0) along -y, length L, widths w0 -> w1 (drawn in the current transform)
function adSeg(ctx, L, w0, w1, fill, lw = 5) {
    ctx.beginPath(); ctx.moveTo(-w0 / 2, 0); ctx.lineTo(-w1 / 2, -L + w1 / 2); ctx.arc(0, -L + w1 / 2, w1 / 2, Math.PI, 0); ctx.lineTo(w0 / 2, 0); ctx.arc(0, 0, w0 / 2, 0, Math.PI); ctx.closePath();
    if (lw) { ctx.strokeStyle = CS_INK; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); } if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
// one whole finger as a single organic silhouette along +x (root at 0, tip at L): soft knuckle swellings, a fuller pad
// side (+y), a rounded tip, two faint creases; no separate "cylinder" segments. o: { S, nail, lw, flipShade, pass }
function adFingerPath(ctx, L, w) { const h = w / 2, ht = h * 0.8;
    ctx.beginPath(); ctx.moveTo(0, -h); ctx.quadraticCurveTo(L * 0.2, -h * 0.86, L * 0.42, -h * 0.97); ctx.quadraticCurveTo(L * 0.58, -h * 0.8, L * 0.72, -h * 0.87); ctx.quadraticCurveTo(L * 0.86, -h * 0.82, L - ht * 0.9, -ht * 0.84);
    ctx.bezierCurveTo(L + ht * 0.3, -ht * 0.8, L + ht * 0.3, ht * 0.84, L - ht * 0.9, ht * 0.9); ctx.quadraticCurveTo(L * 0.84, h * 1.0, L * 0.72, h * 0.9); ctx.quadraticCurveTo(L * 0.57, h * 0.8, L * 0.42, h * 0.95); ctx.quadraticCurveTo(L * 0.2, h * 0.88, 0, h); ctx.closePath(); }
function adFinger(ctx, L, w, o = {}) { const S = o.S || CS_SKIN.theo, h = w / 2, pass = o.pass || 'all', k = o.flipShade ? -1 : 1;
    if (pass !== 'fill') { adFingerPath(ctx, L, w); ctx.strokeStyle = CS_INK; ctx.lineWidth = o.lw ?? 5.5; ctx.lineJoin = 'round'; ctx.stroke(); }
    if (pass === 'ink') return;
    adFingerPath(ctx, L, w); ctx.fillStyle = lgr(ctx, 0, -h * k, 0, h * k, [[0, S.light], [0.5, S.base], [1, csMix(S.base, S.dark, 0.42)]]); ctx.fill();
    ctx.save(); adFingerPath(ctx, L, w); ctx.clip();
    ctx.fillStyle = rgr(ctx, L * 0.42, -h * 0.5 * k, 1, h * 0.9, [[0, csA('#fff4e8', 0.5)], [1, csA('#fff4e8', 0)]]); ctx.fillRect(L * 0.2, -h, L * 0.45, w);
    ctx.fillStyle = csA(S.blush, 0.2); ctx.beginPath(); ctx.ellipse(L * 0.42, 0, h * 0.5, h * 0.62, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(L - h * 0.5, h * 0.2 * k, h * 0.6, h * 0.55, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = csA(S.dark, 0.3); ctx.lineWidth = Math.max(1.4, w * 0.035);
    for (const [u, c] of [[0.4, 0.05], [0.45, 0.04], [0.72, 0.035]]) { ctx.beginPath(); ctx.moveTo(L * u, -h * 0.62); ctx.quadraticCurveTo(L * (u + c), 0, L * u, h * 0.62); ctx.stroke(); }
    ctx.restore();
    if (o.nail) { const nw = h * 1.15, nl = Math.min(h * 1.5, L * 0.22); ctx.beginPath(); ctx.moveTo(L - nl - h * 0.2, -nw / 2); ctx.quadraticCurveTo(L - h * 0.1, -nw * 0.56, L - h * 0.08, 0); ctx.quadraticCurveTo(L - h * 0.1, nw * 0.56, L - nl - h * 0.2, nw / 2); ctx.quadraticCurveTo(L - nl - h * 0.42, 0, L - nl - h * 0.2, -nw / 2); ctx.closePath();
        ctx.fillStyle = '#f8ddd0'; ctx.fill(); ctx.strokeStyle = csA(S.dark, 0.5); ctx.lineWidth = Math.max(1.4, w * 0.03); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(L - nl * 0.6 - h * 0.1, -nw * 0.16 * k, nl * 0.3, nw * 0.1, 0, 0, TAU); ctx.fill(); }
}
function adGrip(ctx, x, y, s, rot, part, o = {}) {
    const S = o.skin || CS_SKIN.theo, gx = (o.lx ?? 0.6) < 0 ? -1 : 1, sq = o.squeeze || 0, lift = o.lift || [0, 0, 0, 0], thumbUp = o.thumbUp ?? 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (part === 'back') {
        // heel of the palm and the wrist, seen below the fingers; the thenar bulge on the thumb (+x) side
        const p = () => { ctx.beginPath(); ctx.moveTo(-50, -4); ctx.bezierCurveTo(-58, 30, -52, 78, -40, 136); ctx.lineTo(40, 136); ctx.bezierCurveTo(46, 100, 62, 74, 66, 44); ctx.bezierCurveTo(70, 18, 60, 0, 48, -6); ctx.bezierCurveTo(20, -16, -24, -16, -50, -4); ctx.closePath(); };
        p(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = adSkinGrad(ctx, S, -60 * gx, 0, 60 * gx, 120); ctx.fill();
        ctx.save(); p(); ctx.clip();
        ctx.fillStyle = lgr(ctx, 0, 20, 0, 70, [[0, csA(S.dark, 0.42)], [1, csA(S.shadow, 0)]]); ctx.fillRect(-70, 10, 150, 70);            // the fingers' shadow on the palm heel
        ctx.fillStyle = rgr(ctx, 44, 48, 2, 34, [[0, csA(S.light, 0.6)], [1, csA(S.light, 0)]]); ctx.fillRect(0, 10, 90, 80);                 // thenar
        ctx.strokeStyle = csA(S.dark, 0.3); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(22, 28); ctx.quadraticCurveTo(30, 70, 8, 112); ctx.stroke();   // thenar crease
        ctx.strokeStyle = csA(S.dark, 0.22); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-36, 118); ctx.quadraticCurveTo(0, 126, 36, 118); ctx.moveTo(-34, 127); ctx.quadraticCurveTo(0, 134, 34, 127); ctx.stroke();   // wrist creases
        ctx.restore();
    } else {
        // four fingers wrapped over the handle. Index on the thumb side (+x). Each: proximal phalanx top (receding),
        // the PIP knuckle, the middle phalanx facing us, the fingertip tucking under.
        const F = [[36, 27, 60, 0.07, 0], [10, 28, 66, 0.02, -5], [-16, 26, 62, -0.03, -2], [-40, 23, 50, -0.09, 6]];   // x, width, length, fan, top offset
        // receding proximal phalanges (behind the knuckles)
        F.forEach(([fx, w, L, a, ty], i) => { ctx.save(); ctx.translate(fx, -30 + ty - lift[i] * 6); ctx.rotate(a);
            ctx.beginPath(); ctx.moveTo(-w * 0.5, 6); ctx.lineTo(-w * 0.4, -14); ctx.quadraticCurveTo(0, -20, w * 0.4, -14); ctx.lineTo(w * 0.5, 6); ctx.closePath(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5.5; ctx.stroke(); ctx.fillStyle = csMix(S.base, S.shadow, 0.55); ctx.fill(); ctx.restore(); });
        const fpath = (w, LL) => { const h = w / 2; ctx.beginPath(); ctx.moveTo(-h * 0.86, h * 0.7); ctx.bezierCurveTo(-h * 1.04, -h * 0.5, h * 1.04, -h * 0.5, h * 0.9, h * 0.7); ctx.quadraticCurveTo(h * 0.8, LL * 0.5, h * 0.92, LL * 0.74); ctx.bezierCurveTo(h * 0.96, LL + 3, -h * 0.96, LL + 3, -h * 0.92, LL * 0.74); ctx.quadraticCurveTo(-h * 0.8, LL * 0.5, -h * 0.86, h * 0.7); ctx.closePath(); };
        const tpath = (w, LL) => { ctx.beginPath(); ctx.moveTo(-w * 0.4, LL - 8); ctx.lineTo(w * 0.4, LL - 8); ctx.bezierCurveTo(w * 0.44, LL + 14, -w * 0.44, LL + 14, -w * 0.4, LL - 8); ctx.closePath(); };
        for (const ph of [0, 1]) for (const i of [3, 2, 1, 0]) { const [fx, w, L, a, ty] = F[i]; ctx.save(); ctx.translate(fx, -30 + ty - lift[i] * 6); ctx.rotate(a + lift[i] * 0.04);
            const LL = L - sq * 4 + lift[i] * 4;
            if (ph === 0) { ctx.strokeStyle = CS_INK; ctx.lineWidth = 5.5; ctx.save(); ctx.translate(-1.5, 0); tpath(w, LL); ctx.stroke(); ctx.restore(); fpath(w, LL); ctx.stroke(); ctx.restore(); continue; }
            ctx.save(); ctx.translate(-1.5, 0); tpath(w, LL); ctx.fillStyle = csMix(S.base, S.dark, 0.42); ctx.fill(); ctx.restore();   // fingertip tucking under
            fpath(w, LL); ctx.fillStyle = lgr(ctx, -w / 2 * gx, 0, w / 2 * gx, 0, [[0, S.light], [0.5, S.base], [1, csMix(S.base, S.dark, 0.32)]]); ctx.fill();
            ctx.strokeStyle = csA(csMix(S.dark, CS_INK, 0.35), 0.75); ctx.lineWidth = 2; ctx.stroke();                                                         // soft line between neighbours, not full ink
            ctx.save(); ctx.clip();
            ctx.fillStyle = lgr(ctx, 0, LL * 0.55, 0, LL, [[0, csA(S.shadow, 0)], [1, csA(S.dark, 0.4)]]); ctx.fillRect(-w, LL * 0.5, w * 2, LL * 0.6);       // turning under
            ctx.fillStyle = rgr(ctx, -w * 0.1 * gx, 8, 1, w * 0.5, [[0, csA('#fff4e8', 0.75)], [1, csA('#fff4e8', 0)]]); ctx.fillRect(-w, -4, w * 2, 26);      // knuckle shine
            ctx.fillStyle = csA(S.blush, 0.22 + 0.2 * sq); ctx.beginPath(); ctx.ellipse(0, 9, w * 0.42, 7, 0, 0, TAU); ctx.fill();                             // knuckle flush (more when gripping)
            ctx.restore();
            ctx.strokeStyle = csA(S.dark, 0.36); ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(-w * 0.26, 5); ctx.quadraticCurveTo(0, 1.5, w * 0.26, 5); ctx.moveTo(-w * 0.2, 10); ctx.quadraticCurveTo(0, 7, w * 0.2, 10); ctx.stroke();
            ctx.strokeStyle = csA(S.dark, 0.3); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-w * 0.34, LL * 0.72); ctx.quadraticCurveTo(0, LL * 0.72 + 4, w * 0.34, LL * 0.72); ctx.stroke();
            ctx.restore(); }
        // the thumb: metacarpal rising from the thenar, the distal phalanx lying along the handle toward +x, nail up
        const tb = thumbUp;
        for (const ph of [0, 1]) { const lw = ph ? 0 : 5.5; ctx.save(); ctx.translate(54, 46); ctx.rotate(lerp(-0.5, 0.25, tb));
        adSeg(ctx, 46, 30, 26, ph ? adSkinGrad(ctx, S, -14 * gx, 0, 14 * gx, 0) : null, lw);
        ctx.translate(0, -44); ctx.rotate(lerp(-0.9, 0.62, tb) - sq * 0.12);
        adSeg(ctx, 40, 26.5, 21, ph ? adSkinGrad(ctx, S, -12 * gx, 0, 12 * gx, 0) : null, lw);
        if (ph) { ctx.strokeStyle = csA(S.dark, 0.34); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-9, -2); ctx.quadraticCurveTo(0, -6, 9, -2); ctx.moveTo(-8, 3); ctx.quadraticCurveTo(0, 0, 8, 3); ctx.stroke();   // IP joint creases
        ctx.beginPath(); ctx.roundRect(-7.5, -37, 15, 19, [7, 7, 4, 4]); ctx.fillStyle = '#f9e2d6'; ctx.fill(); ctx.strokeStyle = csA(S.dark, 0.55); ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-2, -30, 2.2, 5, 0, 0, TAU); ctx.fill(); }
        ctx.restore(); }
        // the web between thumb and index
        ctx.strokeStyle = csA(S.dark, 0.3); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(50, 30); ctx.quadraticCurveTo(44, 20, 48, 8); ctx.stroke();
    }
    ctx.restore();
}
function adGripArmH(x, y, s, rot) { const c = Math.cos(rot), sn = Math.sin(rot), cx = x - sn * 150 * s, cy = y + c * 150 * s; return { x: cx - (12 * s * c - 196 * s * sn), y: cy - (12 * s * sn + 196 * s * c), rot, s }; }

// ---------------------------------------------------------------- the open hand
// o: { curl: [index, middle, ring, pinky] 0..1.4 (or a number), spread 0..1, thumb 0 (tucked) .. 1 (out), thumbCurl 0..1,
//      palm (palmar view), flip (mirror: the thumb goes to the other side), lx, skin, press: [..] fingertip press flush }
const AD_FING = [[-29, -84, 44, 27, 23, 21, -0.13], [-9, -90, 49, 30, 24, 22, -0.035], [12, -86, 45, 28, 23, 20.5, 0.05], [30, -76, 35, 21, 20, 18, 0.15]];   // base x, y, L1, L2, L3, width, fan
function adHandOpen(ctx, x, y, s, rot, o = {}) {
    const S = o.skin || CS_SKIN.theo, gx = (o.lx ?? 0.6) < 0 ? -1 : 1, palmar = !!o.palm, sp = o.spread ?? 0.35, th = o.thumb ?? 0.6, thc = o.thumbCurl ?? 0.2;
    const curl = typeof o.curl === 'number' ? [o.curl, o.curl, o.curl, o.curl] : (o.curl || [0.15, 0.2, 0.25, 0.3]), press = o.press || [0, 0, 0, 0];
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const skin = adSkinGrad(ctx, S, -50 * gx, -60, 50 * gx, 0), under = csMix(S.base, S.dark, 0.34);
    const fg = wa => lgr(ctx, -wa / 2 * gx, 0, wa / 2 * gx, 0, [[0, S.light], [0.5, S.base], [1, csMix(S.base, S.dark, 0.3)]]);
    const crease = (yy, ww) => { if (palmar) { ctx.strokeStyle = csA(S.dark, 0.4); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-ww * 0.36, yy + 1); ctx.quadraticCurveTo(0, yy + 4, ww * 0.36, yy + 1); ctx.stroke(); }
        else { ctx.strokeStyle = csA(S.dark, 0.34); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-ww * 0.3, yy - 2); ctx.quadraticCurveTo(0, yy - 5, ww * 0.3, yy - 2); ctx.moveTo(-ww * 0.26, yy + 3); ctx.quadraticCurveTo(0, yy, ww * 0.26, yy + 3); ctx.stroke(); } };
    const tipMark = (len, wb, i) => { if (!palmar) { const nh = Math.min(len - 3, 13); if (nh > 4) { ctx.beginPath(); ctx.roundRect(-wb * 0.34, -len + 1.5, wb * 0.68, nh, [wb * 0.3, wb * 0.3, 3, 3]); ctx.fillStyle = '#f9e2d6'; ctx.fill(); ctx.strokeStyle = csA(S.dark, 0.5); ctx.lineWidth = 1.4; ctx.stroke(); } }
        else { ctx.fillStyle = csA(S.blush, 0.3 + 0.4 * press[i]); ctx.beginPath(); ctx.ellipse(0, -len + wb * 0.55, wb * 0.3, wb * 0.36, 0, 0, TAU); ctx.fill(); } };
    // one finger. pass 'out': the parts pointing away from the palm; pass 'fold': parts folded back over the palm (palmar view)
    const finger = (i, pass) => { const [bx, by, L1, L2, L3, w, fan] = AD_FING[i], c = curl[i], a1 = c * 1.05, a2 = a1 + c * 1.25, a3 = a2 + c * 0.85;
        const p = [L1 * Math.cos(a1), L2 * Math.cos(a2), L3 * Math.cos(a3)], ws = [w, w * 0.93, w * 0.84, w * 0.76];
        ctx.save(); ctx.translate(bx, by + 16); ctx.rotate(fan * (0.45 + sp * 1.5));
        const y0s = [0, p[0], p[0] + p[1]], ord = palmar ? [0, 1, 2] : [2, 1, 0];
        for (const ph of [0, 1]) for (const k of ord) { const len = p[k] + (k === 0 ? 16 : 0), fold = p[k] < 0; if ((pass === 'fold') !== fold) continue; if (fold && !palmar) continue; if (Math.abs(len) < 2) continue;
            ctx.save(); ctx.translate(0, -y0s[k] + (k === 0 ? 0 : -16)); if (fold) ctx.scale(1, -1);
            const bul = k > 0 ? 1.05 : 1;   // a slight swelling at each knuckle instead of a hard joint
            if (ph === 0) adSeg(ctx, Math.abs(len), ws[k] * bul, ws[k + 1], null, 5);
            else { adSeg(ctx, Math.abs(len), ws[k] * bul, ws[k + 1], fg(ws[k]), 0); if (k === 2) tipMark(Math.abs(len), ws[k + 1], i); if (!fold && k > 0) crease(0, ws[k]); }
            ctx.restore(); }
        ctx.restore(); };
    const thumb = () => { for (const ph of [0, 1]) { const f = ph ? skin : null, lw = ph ? 0 : 5; ctx.save(); ctx.translate(-30, -20); ctx.rotate(-0.5 - th * 0.7);
        adSeg(ctx, 40, 33, 28, f, lw); ctx.translate(0, -38); ctx.rotate(0.16 + thc * 0.7 - th * 0.12);
        adSeg(ctx, 31, 27, 23, f, lw); if (ph) crease(0, 24);
        ctx.translate(0, -29); ctx.rotate(0.12 + thc * 0.8);
        adSeg(ctx, 27, 23.5, 20, f, lw); if (ph) crease(0, 22);
        if (ph && !palmar) { ctx.beginPath(); ctx.roundRect(-7, -25, 14, 15, [6.5, 6.5, 3, 3]); ctx.fillStyle = '#f9e2d6'; ctx.fill(); ctx.strokeStyle = csA(S.dark, 0.5); ctx.lineWidth = 1.4; ctx.stroke(); }
        ctx.restore(); } };
    // palm: the top edge follows the knuckle arc; the wrist narrows. Only the sides are inked: the fingers grow out of it.
    const side = k => { if (k < 0) { ctx.moveTo(-31, 44); ctx.bezierCurveTo(-34, 20, -46, -10, -44, -46); ctx.bezierCurveTo(-44, -62, -42, -72, -39, -80); } else { ctx.moveTo(39, -72); ctx.bezierCurveTo(45, -50, 44, -14, 36, 10); ctx.bezierCurveTo(33, 22, 31, 34, 31, 44); } };
    const palm = () => { ctx.beginPath(); ctx.moveTo(-31, 44); ctx.bezierCurveTo(-34, 20, -46, -10, -44, -46); ctx.bezierCurveTo(-44, -62, -42, -72, -39, -80); ctx.bezierCurveTo(-24, -90, -2, -94, 12, -90); ctx.bezierCurveTo(26, -86, 36, -80, 39, -72); ctx.bezierCurveTo(45, -50, 44, -14, 36, 10); ctx.bezierCurveTo(33, 22, 31, 34, 31, 44); ctx.closePath(); };
    thumb(); for (const i of [3, 2, 1, 0]) finger(i, 'out');
    palm(); ctx.fillStyle = skin; ctx.fill();
    ctx.strokeStyle = CS_INK; ctx.lineWidth = 5.5; ctx.beginPath(); side(-1); ctx.stroke(); ctx.beginPath(); side(1); ctx.stroke();
    ctx.save(); palm(); ctx.clip();
    if (!palmar) { // knuckles, tendons, a little colour
        AD_FING.forEach(([bx, by, , , , w], i) => { ctx.fillStyle = rgr(ctx, bx, by + 10, 1, w * 0.62, [[0, csA('#fff4e8', 0.7)], [1, csA('#fff4e8', 0)]]); ctx.fillRect(bx - w, by - 6, w * 2, 34); ctx.fillStyle = csA(S.blush, 0.2); ctx.beginPath(); ctx.ellipse(bx, by + 12, w * 0.4, 6, 0, 0, TAU); ctx.fill();
            ctx.strokeStyle = csA(S.dark, 0.13); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(bx, by + 22); ctx.quadraticCurveTo(bx * 0.6, -36, bx * 0.3, 0); ctx.stroke(); });
        ctx.fillStyle = lgr(ctx, 0, 0, 0, 44, [[0, csA(S.shadow, 0)], [1, csA(S.shadow, 0.4)]]); ctx.fillRect(-60, 0, 120, 50); }
    else { ctx.strokeStyle = csA(S.dark, 0.32); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-40, -62); ctx.bezierCurveTo(-20, -52, 10, -56, 38, -68); ctx.moveTo(-42, -46); ctx.bezierCurveTo(-18, -36, 12, -38, 34, -50); ctx.moveTo(-30, -56); ctx.bezierCurveTo(-8, -36, -4, -10, -12, 16); ctx.stroke();
        ctx.fillStyle = rgr(ctx, -22, -22, 2, 34, [[0, csA(S.light, 0.6)], [1, csA(S.light, 0)]]); ctx.fillRect(-60, -66, 80, 90); ctx.fillStyle = csA(S.blush, 0.16); ctx.beginPath(); ctx.ellipse(8, -72, 30, 9, 0.1, 0, TAU); ctx.fill(); }
    ctx.restore();
    // webs between the finger roots
    ctx.strokeStyle = csA(S.dark, palmar ? 0.5 : 0.42); ctx.lineWidth = 2.4; for (let i = 0; i < 3; i++) { const a = AD_FING[i], b = AD_FING[i + 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + 2; ctx.beginPath(); ctx.moveTo(mx, my - 4); ctx.lineTo(mx + (b[6] + a[6]) * 4, my + (palmar ? 3 : 9)); ctx.stroke(); }
    if (palmar) for (const i of [0, 1, 2, 3]) finger(i, 'fold');
    ctx.restore();
}
function adOpenArmH(x, y, s, rot) { const c = Math.cos(rot), sn = Math.sin(rot); return { x: x - (12 * s * c - 196 * s * sn), y: y - (12 * s * sn + 196 * s * c), rot, s }; }
