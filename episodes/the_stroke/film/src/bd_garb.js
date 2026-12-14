// ============================================================================
// THE BLACK DEATH · medieval garb on the Tetanus rig (14th century).
//   Headwear, drawn in the face's own coordinates after the face (eyes at y 0, crown about -300, temples +-150,
//   chin about +200): P.head = 'veil' (married woman: linen veil + wimple), 'kerchief' (working woman), 'hood'
//   (chaperon: hood with a shoulder cape; sailors, peasants), 'coif' (linen cap tied under the chin; the baker),
//   'cap' (a physician's round scholar's cap), 'cowl' (monk), 'none'.
//   Body: outfit 'smith' + O.tunic = a belted knee-length tunic over hose (men); 'dress' = kirtle + mantle (women)
//   or, with a male face, the long robe of a physician or priest. The 1880 details (scarf, leather apron, placket,
//   brooch) are switched off by O.noScarf / O.noApron / O.tunic.
// ============================================================================
'use strict';
const BD_INK = '#1a120c';
const _ttFace0 = ttFace;
ttFace = function (ctx, x, y, s, P, ex, Lt, t = 0, o = {}) {
    _ttFace0(ctx, x, y, s, P, ex, Lt, t, o);
    if (!P.head || P.head === 'none' || o.noHead) return;
    const e = Object.assign({}, TT_EX0, ex), jt = ttJit(t, e.spasm, P.seed || 1);
    ctx.save(); ctx.translate(x + jt.x * s, y + jt.y * s); ctx.rotate(e.roll + jt.r); ctx.scale(s, s); ctx.translate(0, -e.pitch * 6 + e.bob * 14);
    bdHeadwear(ctx, P, e, Lt, t, !!o.small);
    ctx.restore();
};
function bdCloth(ctx, c, lx, x0, x1) {   // a cloth gradient lit from the key side
    return lg(ctx, x0, 0, x1, 0, [[0, shade(c, lx > 0 ? 0.42 : 0.12)], [0.5 + lx * 0.25, c], [1, shade(c, lx > 0 ? 0.1 : 0.45)]]);
}
function bdHeadwear(ctx, P, e, Lt, t, small) {
    const yaw = clamp(e.yaw, -0.5, 0.5), sx = yaw * 90, lx = Lt.x ?? 0.5, w = P.w || 1, kind = P.head;
    const c = P.headCol || (kind === 'veil' ? '#ece6d8' : kind === 'kerchief' ? '#d8cbb0' : kind === 'coif' ? '#e8e0cc' : kind === 'cap' ? '#3a1a1c' : kind === 'cowl' ? '#4a3e34' : '#5a4632');
    const lw = small ? 7 : 3.5, sway = Math.sin(t * 1.7 + (P.seed || 1)) * 6;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const faceHole = (rx, ry, cy) => { ctx.moveTo(sx + rx, cy); ctx.ellipse(sx, cy, rx, ry, 0, 0, TAU, true); };
    if (kind === 'hood' || kind === 'cowl') {
        // the hood: a deep fabric frame around the face that closes into a cape over the shoulders
        // head dome, sides close in at the neck, then the cape flares over the shoulders to a dagged (scalloped) hem
        const R = 232 * w, top = -340, bot = 470, CW = R * 1.78;
        ctx.beginPath();
        ctx.moveTo(sx * 0.3 - CW, bot); ctx.quadraticCurveTo(sx * 0.5 - R * 1.25, 300, sx * 0.6 - R * 0.98, 200); ctx.quadraticCurveTo(sx * 0.7 - R * 1.06, 40, sx * 0.7 - R, -60);
        ctx.quadraticCurveTo(sx * 0.8 - R * 0.95, top + 10, sx * 0.9 - 30, top); ctx.quadraticCurveTo(sx + R * 0.95, top + 20, sx + R, -60);
        ctx.quadraticCurveTo(sx * 0.7 + R * 1.06, 40, sx * 0.6 + R * 0.98, 200); ctx.quadraticCurveTo(sx * 0.5 + R * 1.25, 300, sx * 0.3 + CW, bot);
        const nD = 9; for (let i = 1; i <= nD; i++) { const xa = sx * 0.3 + CW - (2 * CW) * (i - 0.5) / nD, xb = sx * 0.3 + CW - (2 * CW) * i / nD; ctx.quadraticCurveTo(xa, bot + 46 + sway * 0.4, xb, bot); }
        faceHole(168 * w, 238, 4);
        ctx.fillStyle = bdCloth(ctx, c, lx, -R * 1.2, R * 1.2); ctx.fill('evenodd');
        ctx.strokeStyle = BD_INK; ctx.lineWidth = lw; ctx.stroke();
        // the inner rim (a rolled edge) and a soft shadow on the face from the hood
        ctx.save(); ctx.beginPath(); ctx.ellipse(sx, 4, 168 * w, 238, 0, 0, TAU); ctx.clip();
        ctx.fillStyle = rg(ctx, sx, 4, 120, 250, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(10,6,4,0.45)']]); ctx.fillRect(-300, -300, 600, 600); ctx.restore();
        ctx.strokeStyle = shade(c, 0.35); ctx.lineWidth = small ? 14 : 10; ctx.beginPath(); ctx.ellipse(sx, 4, 172 * w, 242, 0, Math.PI * 0.95, Math.PI * 2.05); ctx.stroke();
        ctx.strokeStyle = col(tint(c, 0.0), 0.5); ctx.lineWidth = small ? 5 : 3; ctx.beginPath(); ctx.ellipse(sx, 4, 182 * w, 252, 0, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
        // folds on the cape
        ctx.strokeStyle = col(shade(c, 0.6), 0.55); ctx.lineWidth = small ? 6 : 3;
        for (const k of [-1, -0.55, 0.55, 1]) { ctx.beginPath(); ctx.moveTo(sx * 0.6 + k * 170, 230); ctx.quadraticCurveTo(sx * 0.5 + k * 250 + sway * 0.3, 330, sx * 0.3 + k * 330, bot - 4); ctx.stroke(); }
        if (kind === 'cowl') { ctx.strokeStyle = col(shade(c, 0.6), 0.5); ctx.beginPath(); ctx.moveTo(sx, top + 4); ctx.lineTo(sx * 0.9, -250); ctx.stroke(); }
        return;
    }
    if (kind === 'veil') {
        // the wimple under the chin and round the cheeks (optional), then the veil over the head falling to the shoulders
        if (P.wimple !== false) {
        ctx.beginPath(); ctx.moveTo(sx - 182 * w, -40); ctx.quadraticCurveTo(sx - 200 * w, 200, sx - 120, 330); ctx.lineTo(sx + 120, 330); ctx.quadraticCurveTo(sx + 200 * w, 200, sx + 182 * w, -40); ctx.closePath();
        faceHole(152 * w, 248, 12);
        ctx.fillStyle = bdCloth(ctx, '#f2eee4', lx, -200, 200); ctx.fill('evenodd'); ctx.strokeStyle = col(BD_INK, 0.75); ctx.lineWidth = lw * 0.8; ctx.stroke();
        ctx.strokeStyle = 'rgba(120,110,96,0.4)'; ctx.lineWidth = small ? 5 : 2.5; for (const k of [0, 1, 2]) { ctx.beginPath(); ctx.moveTo(sx - 150 + k * 20, 250 + k * 18); ctx.quadraticCurveTo(sx, 300 + k * 14, sx + 150 - k * 20, 250 + k * 18); ctx.stroke(); }
        }
        const R = 222 * w, hl = P.wimple === false ? 30 : 0;
        ctx.beginPath(); ctx.moveTo(sx * 0.5 - R * 1.15 + sway, 470); ctx.quadraticCurveTo(sx * 0.6 - R * 1.12, 120, sx * 0.8 - R * 0.96, -120);
        ctx.quadraticCurveTo(sx * 0.9 - R * 0.8, -330, sx, -332); ctx.quadraticCurveTo(sx + R * 0.82, -330, sx + R * 0.96, -120);
        ctx.quadraticCurveTo(sx * 0.6 + R * 1.12, 120, sx * 0.5 + R * 1.15 + sway, 470); ctx.lineTo(sx * 0.5 + R * 0.86, 470);
        ctx.quadraticCurveTo(sx * 0.7 + R * 0.86, 60, sx + (172 + hl) * w, -40); ctx.quadraticCurveTo(sx + (175 + hl) * w, -230 - hl, sx, -235 - hl * 1.6); ctx.quadraticCurveTo(sx - (175 + hl) * w, -230 - hl, sx - (172 + hl) * w, -40);
        ctx.quadraticCurveTo(sx * 0.7 - R * 0.86, 60, sx * 0.5 - R * 0.86, 470); ctx.closePath();
        ctx.fillStyle = bdCloth(ctx, c, lx, -R, R); ctx.fill(); ctx.strokeStyle = BD_INK; ctx.lineWidth = lw; ctx.stroke();
        ctx.strokeStyle = 'rgba(110,98,84,0.45)'; ctx.lineWidth = small ? 6 : 3;
        for (const k of [-1, 1]) for (const j of [0, 1]) { ctx.beginPath(); ctx.moveTo(sx + k * (190 + j * 18), -120); ctx.quadraticCurveTo(sx + k * (205 + j * 14) + sway * 0.5, 160, sx * 0.5 + k * (220 + j * 20) + sway, 460); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = small ? 6 : 3; ctx.beginPath(); ctx.moveTo(sx - 150, -230); ctx.quadraticCurveTo(sx, -300, sx + 120, -240); ctx.stroke();
        return;
    }
    if (kind === 'kerchief') {
        // a head-cloth knotted at the nape: covers the crown and the hair, the fringe of hair shows at the temples
        ctx.beginPath(); ctx.moveTo(sx - 178 * w, -60); ctx.quadraticCurveTo(sx - 190 * w, -300, sx, -318); ctx.quadraticCurveTo(sx + 190 * w, -300, sx + 178 * w, -60);
        ctx.quadraticCurveTo(sx + 150, -150, sx, -168); ctx.quadraticCurveTo(sx - 150, -150, sx - 178 * w, -60); ctx.closePath();
        ctx.fillStyle = bdCloth(ctx, c, lx, -190, 190); ctx.fill(); ctx.strokeStyle = BD_INK; ctx.lineWidth = lw; ctx.stroke();
        ctx.strokeStyle = 'rgba(90,70,50,0.45)'; ctx.lineWidth = small ? 6 : 3; for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(sx + k * 100, -165); ctx.quadraticCurveTo(sx + k * 120, -250, sx + k * 60, -305); ctx.stroke(); }
        const kx = sx - (yaw > 0 ? 1 : -1) * 180 * w; ctx.fillStyle = shade(c, 0.2); ellipse(ctx, kx, -50, 30, 22, 0.4); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(kx, -40); ctx.quadraticCurveTo(kx - 10 + sway, 40, kx + 6, 110); ctx.lineTo(kx + 28, 100); ctx.quadraticCurveTo(kx + 14, 40, kx + 16, -36); ctx.closePath(); ctx.fill(); ctx.stroke();
        return;
    }
    if (kind === 'coif') {
        // a close linen cap over the ears, tied under the chin
        ctx.beginPath(); ctx.moveTo(sx - 168 * w, 70); ctx.quadraticCurveTo(sx - 196 * w, -120, sx - 150, -250); ctx.quadraticCurveTo(sx, -340, sx + 150, -250);
        ctx.quadraticCurveTo(sx + 196 * w, -120, sx + 168 * w, 70); ctx.quadraticCurveTo(sx + 150, -40, sx + 140, -150); ctx.quadraticCurveTo(sx, -215, sx - 140, -150); ctx.quadraticCurveTo(sx - 150, -40, sx - 168 * w, 70); ctx.closePath();
        ctx.fillStyle = bdCloth(ctx, c, lx, -190, 190); ctx.fill(); ctx.strokeStyle = BD_INK; ctx.lineWidth = lw; ctx.stroke();
        ctx.strokeStyle = 'rgba(120,104,80,0.5)'; ctx.lineWidth = small ? 6 : 3; ctx.beginPath(); ctx.moveTo(sx, -215); ctx.lineTo(sx, -300); ctx.stroke();
        ctx.strokeStyle = shade(c, 0.25); ctx.lineWidth = small ? 9 : 5; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx + k * 166 * w, 66); ctx.quadraticCurveTo(sx + k * 150, 200, sx + k * 40, 232); ctx.stroke(); }
        return;
    }
    if (kind === 'cap') {
        // the physician's round cap (pileus) with a turned brim
        ctx.beginPath(); ctx.moveTo(sx - 176 * w, -170); ctx.quadraticCurveTo(sx - 182 * w, -330, sx, -350); ctx.quadraticCurveTo(sx + 182 * w, -330, sx + 176 * w, -170); ctx.closePath();
        ctx.fillStyle = bdCloth(ctx, c, lx, -190, 190); ctx.fill(); ctx.strokeStyle = BD_INK; ctx.lineWidth = lw; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sx - 186 * w, -150); ctx.quadraticCurveTo(sx, -205, sx + 186 * w, -150); ctx.lineTo(sx + 180 * w, -195); ctx.quadraticCurveTo(sx, -245, sx - 180 * w, -195); ctx.closePath();
        ctx.fillStyle = bdCloth(ctx, '#2a1214', lx, -190, 190); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,220,200,0.18)'; ellipse(ctx, sx + lx * 60, -290, 70, 26, -0.2); ctx.fill();
        return;
    }
}
// the belted tunic skirt (men), drawn over the thighs after the legs; reuses the dress hem maths
function bdTunicSkirt(ctx, W_) {
    const { hipX, hipY, hw, lx, legs, O, p, t } = W_;
    const kn = Math.max(legs.N.knee[1], legs.F.knee[1]), bottom = kn + 30, swing = (p.skirtV || 0) * 14 + (legs.N.ank[0] - legs.F.ank[0]) * 0.08;
    const w0 = hw * 1.05, w1 = hw * 1.45, c = O.shirt;
    const pts = [[hipX - w0, hipY - 60], [hipX + w0, hipY - 60], [hipX + w1 + swing, bottom - 6], [hipX + swing * 0.5, bottom + 8], [hipX - w1 + swing, bottom]];
    smoothPath(ctx, pts, true, 0.18); ctx.fillStyle = lg(ctx, hipX - w1, 0, hipX + w1, 0, [[0, shade(c, 0.5)], [0.6 - lx * 0.25, c], [1, shade(c, 0.45)]]); ctx.fill();
    ctx.strokeStyle = col(shade(c, 0.75), 0.8); ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); smoothPath(ctx, pts, true, 0.18); ctx.clip(); ctx.strokeStyle = col(shade(c, 0.7), 0.4); ctx.lineWidth = 3;
    for (let k = 0; k < 6; k++) { const u = (k + 0.5) / 6, x0 = lerp(hipX - w0, hipX + w0, u), x1 = lerp(hipX - w1, hipX + w1, u) + swing; ctx.beginPath(); ctx.moveTo(x0, hipY - 40); ctx.quadraticCurveTo(lerp(x0, x1, 0.5) + Math.sin(t * 2 + k) * 3, (hipY + bottom) / 2, x1, bottom + 4); ctx.stroke(); }
    ctx.restore();
    // the belt and a purse
    ctx.fillStyle = O.belt || '#3a2416'; ctx.beginPath(); ctx.moveTo(hipX - w0 - 4, hipY - 74); ctx.lineTo(hipX + w0 + 4, hipY - 76); ctx.lineTo(hipX + w0 + 4, hipY - 56); ctx.lineTo(hipX - w0 - 4, hipY - 54); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b08a48'; ctx.fillRect(hipX + 8, hipY - 76, 16, 20);
    if (O.purse !== false) { ctx.fillStyle = lg(ctx, hipX - w0, 0, hipX - w0 + 40, 0, [[0, '#2a1a10'], [1, '#5a3a22']]); ellipse(ctx, hipX - w0 * 0.6, hipY - 26, 20, 28); ctx.fill(); ctx.strokeStyle = BD_INK; ctx.lineWidth = 2.5; ctx.stroke(); }
}
// close-up busts in medieval clothes: a round-necked tunic or kirtle (with a linen undershirt edge and a trim band);
// the neck and its cords come from the original bust (drawn with the clothes hidden below the frame)
const _ttBust0 = ttBust;
ttBust = function (ctx, P, e, Lt, t, o) {
    if (!P.medieval || o.night) return _ttBust0(ctx, P, e, Lt, t, o);
    const S = P.skin, nk = 68 * P.neck, sh = -e.shoulders * 34, br = e.breath * 16, lx = Lt.x ?? 0.5;
    const shW = (P.child ? 250 : 330) * (P.female ? 0.95 : 1.1), top = 300 + sh - br;
    _ttBust0(ctx, Object.assign({}, P, { name: '_', female: false, child: P.female || P.child, coat: null, scrubs: false, modern: false, shirt: P.collar }), e, Lt, t, o);
    const c = P.collar, und = '#d8cdb4';
    if (!P.female && !P.child) {
        // V2 men: a keyhole slit with laces in a coarse tunic, and the hood thrown back, bunched in a thick roll
        ctx.fillStyle = lg(ctx, 0, top, 0, top + 230, [[0, S.base], [1, ttD(S.base, 0.6)]]); ctx.beginPath(); ctx.moveTo(-nk + 4, top - 10); ctx.quadraticCurveTo(-22, top + 120, -6, top + 230); ctx.lineTo(6, top + 230); ctx.quadraticCurveTo(22, top + 120, nk - 4, top - 10); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(shade(c, 0.6), 0.8); ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-16 + k * 0, top + 40 + k * 45); ctx.lineTo(16, top + 62 + k * 45); ctx.stroke(); }
        const hood = P.hood || shade(c, 0.25);
        ctx.fillStyle = lg(ctx, 0, top - 120, 0, top + 40, [[0, tint(hood, 0.12)], [1, shade(hood, 0.5)]]);
        ctx.beginPath(); ctx.moveTo(-nk - 150, top + 40); ctx.bezierCurveTo(-nk - 120, top - 120, nk + 120, top - 120, nk + 150, top + 40); ctx.quadraticCurveTo(nk + 60, top - 30, 0, top - 30); ctx.quadraticCurveTo(-nk - 60, top - 30, -nk - 150, top + 40); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(12,8,4,0.6)'; ctx.lineWidth = 3; ctx.stroke();
        for (const sd of [-1, 1]) { ctx.strokeStyle = 'rgba(12,8,4,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sd * (nk + 20), top - 60); ctx.quadraticCurveTo(sd * (nk + 80), top - 20, sd * (nk + 130), top + 30); ctx.stroke(); }
    } else {
        // V2 women and girls: a gathered linen chemise showing at a wide square neckline of the kirtle (no crew neck)
        ctx.fillStyle = und; ctx.beginPath(); ctx.moveTo(-nk - 60, top + 10); ctx.lineTo(-nk - 50, top + 70); ctx.quadraticCurveTo(0, top + 84, nk + 50, top + 70); ctx.lineTo(nk + 60, top + 10); ctx.quadraticCurveTo(0, top + 30, -nk - 60, top + 10); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(120,104,80,0.45)'; ctx.lineWidth = 1.5; for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(k * (nk + 50) / 6, top + 26 + Math.abs(k) * 0.5); ctx.lineTo(k * (nk + 50) / 6 * 1.02, top + 74); ctx.stroke(); }
        ctx.strokeStyle = P.trim || shade(c, 0.35); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-nk - 64, top + 4); ctx.lineTo(-nk - 54, top + 80); ctx.quadraticCurveTo(0, top + 96, nk + 54, top + 80); ctx.lineTo(nk + 64, top + 4); ctx.stroke();
    }
    if (P.female && !P.child && P.shawl) { for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, sd * 120, 0, sd * shW, 0, [[0, P.shawl], [1, shade(P.shawl, 0.5)]]); ctx.beginPath(); ctx.moveTo(sd * (nk + 120), top + 30); ctx.quadraticCurveTo(sd * (shW * 0.85), top + 40, sd * (shW + 30), top + 160); ctx.lineTo(sd * (shW + 40), 2600); ctx.lineTo(sd * (nk + 150), 2600); ctx.closePath(); ctx.fill(); } }
};
