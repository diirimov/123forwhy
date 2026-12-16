// ============================================================================
// ALZHEIMER'S final · the daughter as a little girl (about 5, the early 1980s): the family face (hazel-green eyes,
// the same nose and brows) in a child's proportions; chestnut hair in two braids with yellow ribbons; a mustard knit
// over a white rounded collar. She grows into AZ_DTR.
// ============================================================================
'use strict';
const AZ_SKIN_KID = { base: '#f0c6aa', dark: '#8a5644', light: '#ffe4d2', lip: '#d07a70', lipL: '#e49a90', gum: '#e09a98' };
const AZ_KID = Object.assign({}, AZ_FAMILY, { name: 'Little girl', skin: AZ_SKIN_KID, hair: 'braids', hairCol: '#6a3a24', female: true, child: true,
    w: 1.0, jawW: 0.8, chin: 0.82, eyeS: 1.24, noseW: 0.78, noseLong: -0.15, lipT: 0.96, age: 0, smooth: 1, neck: 0.74, freckles: 0.25, seed: 741,
    browK: 1.4, lashW: 2.2, modern: true, knit: '#d9a63a', collar: '#f6f0e4', sleeve: '#d9a63a', bodyW: 0.72 });
Object.assign(AZ_KID, { hair: 'azKid', headSY: 0.9, headSX: 1.03, headDY: 30, eyeS: 1.34, eyeH: 1.08, w: 1.02, chin: 0.84, jawW: 0.88, noseW: 0.74, noseLong: -0.25, lipT: 0.92, ribbon: '#c4505a' });
// ---------------------------------------------------------------- her hair: a straight fringe, two plaits tied with ribbons
const AZK_HAIRBACK = ttHairBack, AZK_HAIR = ttHair;
function azKidPlait(ctx, P, sd, t, e) {
    const hc = P.hairCol, dk = ttHex(mix(hc, '#000000', 0.42)), lt = ttHex(mix(hc, '#ffffff', 0.22)), sw = fbm(t * 0.7, sd * 7 + 3) * 5 + (e.hairLag || 0) * 30 * sd;
    const N = 8, sp = (u) => [sd * (150 + 26 * u) + sw * u * u, 30 + 300 * u];
    // the dark core (no gaps between the lobes), then the lobes, alternating, each over the one above
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = dk; ctx.lineWidth = 30; ctx.beginPath(); for (let k = 0; k <= 12; k++) { const p = sp(k / 12 * 0.94); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
    for (let k = 0; k < N; k++) { const u = (k + 0.5) / N * 0.94, p = sp(u), w_ = 19 - 6 * u, a = (k % 2 ? 0.62 : -0.62);
        ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(a);
        ctx.fillStyle = lg(ctx, -w_, 0, w_, 0, [[0, dk], [0.42, lt], [0.7, hc], [1, dk]]); ctx.beginPath(); ctx.ellipse(0, 0, w_, 26 - 6 * u, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = col(dk, 0.7); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(0, 0, w_, 26 - 6 * u, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        ctx.strokeStyle = col(lt, 0.35); ctx.lineWidth = 1.2; for (let q = -1; q <= 1; q++) { ctx.beginPath(); ctx.moveTo(q * w_ * 0.35, -16 + 4 * u); ctx.quadraticCurveTo(q * w_ * 0.5 + 3, 0, q * w_ * 0.3, 16 - 4 * u); ctx.stroke(); }
        ctx.restore(); }
    // the tuft below the tie, and the ribbon bow
    const e0 = sp(0.94), e1 = sp(1.08);
    ctx.strokeStyle = col(hc, 0.9); ctx.lineWidth = 2.2; for (let q = -4; q <= 4; q++) { ctx.beginPath(); ctx.moveTo(e0[0] + q * 2, e0[1]); ctx.quadraticCurveTo(e0[0] + q * 4, (e0[1] + e1[1]) / 2, e1[0] + q * 5 + sw * 0.2, e1[1] + Math.abs(q) * -2); ctx.stroke(); }
    const R = P.ribbon || '#c4505a', Rd = ttHex(mix(R, '#000000', 0.35)), Rl = ttHex(mix(R, '#ffffff', 0.3)), bx = e0[0], by = e0[1] - 4;
    for (const s_ of [-1, 1]) { ctx.fillStyle = lg(ctx, bx, by - 14, bx + s_ * 30, by + 10, [[0, Rd], [0.4, Rl], [1, R]]); ctx.beginPath(); ctx.moveTo(bx, by); ctx.bezierCurveTo(bx + s_ * 18, by - 26, bx + s_ * 38, by - 16, bx + s_ * 30, by + 2); ctx.bezierCurveTo(bx + s_ * 24, by + 12, bx + s_ * 10, by + 6, bx, by); ctx.fill();
        ctx.strokeStyle = col(Rd, 0.8); ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = R; ctx.beginPath(); ctx.moveTo(bx - s_ * 2, by + 4); ctx.lineTo(bx + s_ * 14 + sw * 0.2, by + 30); ctx.lineTo(bx + s_ * 6 + sw * 0.2, by + 34); ctx.lineTo(bx + s_ * 2, by + 6); ctx.fill(); }
    ctx.fillStyle = Rd; ctx.beginPath(); ctx.ellipse(bx, by + 1, 7, 6, 0, 0, TAU); ctx.fill();
    ctx.restore();
}
ttHairBack = function (ctx, P, e, Lt, t, fx) {
    if (P.hair !== 'azKid') return AZK_HAIRBACK(ctx, P, e, Lt, t, fx);
    const hc = P.hairCol, dk = ttHex(mix(hc, '#000000', 0.35));
    const pts = [[-150, -170], [-156, -70], [-140, 20], [140, 20], [156, -70], [150, -170], [96, -268], [-96, -268]].map(([x, y]) => [x + fx(-10), y]);
    ctx.fillStyle = rg(ctx, 0, -120, 20, 240, [[0, hc], [1, dk]]); smoothPath(ctx, pts, true, 0.9); ctx.fill();
    for (const sd of [-1, 1]) azKidPlait(ctx, P, sd, t, e);
};
ttHair = function (ctx, P, e, Lt, t, fx) {
    if (P.hair !== 'azKid') return AZK_HAIR(ctx, P, e, Lt, t, fx);
    const hc = P.hairCol, lx = Lt.x ?? 0.5;
    // a smooth cap, the parting at the crown, a straight fringe just above the brows (soft, clumped ends)
    const fr = [], jg = [2, -3, 6, 0, 4, -4, 3, 6, -2, 4, -3, 2, 0]; for (let k = 0; k <= 12; k++) { const u = k / 12, x = lerp(128, -128, u); fr.push([x + fx(8), -98 + 22 * Math.abs(u - 0.5) ** 2 * 4 + jg[k]]); }
    const pts = [[-146, -36], [-160, -132], [-124, -236], [-52, -274], [52, -274], [124, -236], [160, -132], [146, -36], [138, -62], [134, -96]].concat(fr).concat([[-134, -96], [-138, -62]]).map(([x, y], i) => [x + (i < 7 ? fx(-6) : 0), y]);
    const path = () => smoothPath(ctx, pts, true, 0.75);
    azHairFill(ctx, P, Lt, path, { cy: -210, R: 280, comb: () => {
        azStrands(ctx, hc, 170, (u, v) => { const x1 = lerp(-150, 150, u), top = -278 + 0.0016 * x1 * x1 * 0.55 ** 2 * 6; return [lerp(x1 * 0.5 + fx(4), x1, v) + Math.sin(u * 13) * 3, lerp(top, -96 + (Math.abs(x1) > 120 ? 70 * (Math.abs(x1) - 120) / 30 : 0), v)]; }, { seed: 61, len: 0.85, v0: 0.05, w: 1.1, la: 0.2, da: 0.2 }); } });
    // a sheen band on the crown (lit side), the fringe's soft shadow on the forehead is the face's own (hairline occlusion)
    azSheen(ctx, u => [lerp(-110, 110, u) + lx * 30, -228 + 40 * Math.abs(u - 0.5)], 12, '#ffe6c8', 18, 0.16, 6);
    azSoftEdge(ctx, hc, path, 4, 0.45);
};
