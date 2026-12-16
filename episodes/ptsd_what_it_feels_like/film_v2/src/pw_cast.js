// ============================================================================
// PTSD V2 · the memory's cast (loaded after pt_cast.js and pt_room.js; every global is prefixed pw / PW_).
//   PW_SOLDIER  the father five years younger (PT_DAD5: the same face, the same messy dark hair, light stubble), in a
//               dusty olive field jacket (garment 'pwFatigues'): stand collar partly open over a dark tee, two chest
//               pockets with buttoned flaps, yoke seams, a webbing pack strap over one shoulder, dust on the shoulders.
//   PW_FRIEND   his closest friend: a little older and broader, darker skin (PW_SKIN_FRIEND), short tight black curls
//               with a high hairline and faded sides (hair 'pwCurl'), heavy brows, a broad nose, bigger ears, a jaw
//               line of stubble, a lopsided warm smile; the same fatigues in a greener shade with the sleeves rolled,
//               a knotted pale cord at the collar, and THE FADED RED WRISTBAND (pwWristband, PW_BAND_COL).
// A fictional, generic field uniform: no flags, insignia, rank marks, text, camouflage pattern or weapons.
// Hands: pwHandOnShoulder (his hand resting on the soldier's shoulder, seen from the front) and pwReachHand (an
// outstretched hand from the side; two of them can face each other, the function returns the middle fingertip).
// Hair, clothes and the rolled sleeves are added by wrapping ttHair / ttHairBack / st2Torso / st2Neck / st2Arm.
// ============================================================================
'use strict';
const PW_SKIN_FRIEND = { base: '#a26c46', dark: '#4c2a1a', light: '#d09c70', lip: '#8c5046', lipL: '#aa6c5e', gum: '#a8605c' };
const PW_BAND_COL = '#b8463c';
const PW_DUST_COL = '#cdbf9e';
const PW_SOLDIER = Object.assign({}, PT_DAD5, { name: 'Dad, the soldier', stubble: 0.5, hairCol: '#32211a', garment: 'pwFatigues',
    knit: '#84805a', collar: '#84805a', sleeve: '#84805a', tee: '#45463a', pwDust: 0.7, pwStrap: 1, bodyW: 1.0 });
const PW_FRIEND = { name: 'The friend', skin: PW_SKIN_FRIEND, hair: 'pwCurl', hairCol: '#17110f', female: false, w: 1.05, jawW: 1.1, chin: 0.97, eyeS: 1.0, eyeTilt: 0.05,
    noseW: 1.26, noseLong: 0.08, lipT: 1.22, age: 0.3, smooth: 0.5, neck: 1.24, stubble: 0.95, eyeBag: 0.2, lidHood: 0.34,
    iris: '#3c2212', browW: 1.75, browK: 1.5, mouthK: 1.5, lashW: 2.4, lashC: '#0e0908', depth: 1, seed: 472, modern: true, asymSide: -1, earS: 1.12, teethIrr: 0.6,
    knit: '#65734f', collar: '#65734f', sleeve: '#65734f', garment: 'pwFatigues', tee: '#3c3e34', bodyW: 1.1, pwDust: 0.55, pwStrap: -1, pwRolled: true, pwCord: true, pwBand: 1 };
// light rigs (same format as PT_LT): the dusty day, fire light, the blast
const PW_LT = {
    dust:  { x: -0.45, key: '#f0e6d0', amb: '#3a3428', rim: '#fff4dc', rimK: 0.9, k: 1.0 },
    dustR: { x: 0.45, key: '#f0e6d0', amb: '#3a3428', rim: '#fff4dc', rimK: 0.9, k: 1.0 },
    fire:  { x: -0.5, key: '#ff9a4a', amb: '#141a2a', rim: '#ffb868', rimK: 1.25, k: 1.02 },
    blast: { x: -0.55, key: '#ffd2a0', amb: '#20120c', rim: '#fff0d0', rimK: 1.6, k: 1.2 },
};
// expressions for the photograph moment (nervous smiles) and after
const PW_EX = {
    nervS: { smile: 0.42, cheek: 0.2, browUp: 0.55, browIn: 0.5, shut: 0.6 },                       // the soldier: a tight, closed smile under worried brows
    nervF: { smile: 0.62, cheek: 0.4, browUp: 0.4, browIn: 0.32, asym: 0.3, jaw: 0.05, squint: 0.12 }, // the friend: a lopsided grin that is braver than he feels
    warmF: { smile: 0.75, cheek: 0.55, asym: 0.22, jaw: 0.06, squint: 0.25, browUp: 0.2 },
    fear:  { wide: 0.9, open: 1.3, browUp: 0.8, browIn: 0.8, jaw: 0.2 },
};
const PW_INK = '#2a1c12';
function pwHex(a, b, k) { return ttHex(mix(a, b, k)); }
function pwDusted(S, d) { if (!d) return S; const o = {}; for (const k in S) o[k] = pwHex(S[k], '#a39a88', d * (k === 'dark' ? 0.3 : 0.5)); return o; }
// screen-down expressed in the current local frame (so cords and tails hang whatever the rotation or mirroring)
function pwDown(ctx) { const M = ctx.getTransform(), det = M.a * M.d - M.b * M.c || 1, x = -M.c / det, y = M.a / det, L = Math.hypot(x, y) || 1; return [x / L, y / L]; }

// ---------------------------------------------------------------- hair: short tight curls, a high hairline, faded sides
const PW_TT_HAIR = ttHair, PW_TT_HAIRBACK = ttHairBack;
ttHairBack = function (ctx, P, e, Lt, t, fx) {
    if (P.hair !== 'pwCurl') return PW_TT_HAIRBACK(ctx, P, e, Lt, t, fx);
    // cropped close: nothing shows behind the head (the crown's curls are drawn by ttHair)
};
ttHair = function (ctx, P, e, Lt, t, fx) {
    if (P.hair !== 'pwCurl') { PW_TT_HAIR(ctx, P, e, Lt, t, fx);
        if (P.pwDust && P.hair === 'ptMessy') { const r = rngFrom(641); for (let k = 0; k < 90; k++) { const a = -Math.PI * r(), rr = Math.sqrt(r()), x = Math.cos(a) * 138 * rr + fx(-4), y = -168 + Math.sin(a) * 128 * rr; ctx.fillStyle = col('#d8ccb0', (0.1 + 0.22 * r()) * P.pwDust); ctx.beginPath(); ctx.ellipse(x, y, 1.4 + r() * 2.6, 1.2 + r() * 1.6, r() * 3, 0, TAU); ctx.fill(); }
            ctx.save(); ctx.filter = 'blur(10px)'; ctx.fillStyle = col('#cdbf9e', 0.16 * P.pwDust); ctx.beginPath(); ctx.ellipse(fx(-4) + 10, -262, 100, 26, 0, 0, TAU); ctx.fill(); ctx.restore(); }
        return; }
    const hc = P.hairCol, w = P.w, lx = Lt.x ?? 0.5, S = P.skin;
    const top = [[-147, -44], [-156, -124], [-146, -204], [-110, -258], [-58, -284], [0, -292], [58, -284], [110, -258], [146, -204], [156, -124], [147, -44]].map(([x, y]) => [x * w + fx(-6), y]);
    const hl = [[141, -66], [135, -118], [116, -166], [86, -194], [44, -186], [0, -180], [-44, -186], [-86, -194], [-116, -166], [-135, -118], [-141, -66]].map(([x, y]) => [x * w + fx(8), y]);
    const run = (q, first) => { for (let i = first ? 0 : 0; i < q.length; i++) { if (i === 0) { first ? ctx.moveTo(q[0][0], q[0][1]) : ctx.lineTo(q[0][0], q[0][1]); continue; } if (i === q.length - 1) { ctx.quadraticCurveTo(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1]); break; } if (i === 1) { ctx.lineTo((q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2); } ctx.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); } };
    const path = () => { ctx.beginPath(); run(top, true); run(hl, false); ctx.closePath(); }, dk = pwHex(hc, '#000000', 0.4), lt = pwHex(hc, '#8a7460', 0.5);
    // a bumpy silhouette: small curls standing out of the outline over the crown
    const r0 = rngFrom(613); ctx.fillStyle = dk;
    for (let k = 0; k < 34; k++) { const u = k / 33, a = lerp(-2.86, -0.28, u), x = fx(-6) + Math.cos(a) * 153 * w, y = -112 + Math.sin(a) * 178; if (y > -170) { r0(); r0(); continue; } ctx.beginPath(); ctx.arc(x + (r0() - 0.5) * 6, y + (r0() - 0.5) * 4, 9 + r0() * 5, 0, TAU); ctx.fill(); }
    azHairFill(ctx, P, Lt, path, { cy: -230, R: 280, comb: () => {
        // the curls: hundreds of tiny arcs, dark ones cut in, lighter ones catching the key on the lit side
        const r = rngFrom(617); ctx.lineCap = 'round';
        for (let k = 0; k < 1500; k++) { const x = (r() - 0.5) * 340 * w, y = -300 + r() * 270, rr = 3 + r() * 3.6, a0 = r() * TAU, li = r() < 0.34 + 0.2 * clamp(1 - Math.abs(x / 160 - lx)) ;
            ctx.strokeStyle = li ? col(lt, 0.2 + 0.24 * r()) : col('#050302', 0.45 + 0.3 * r()); ctx.lineWidth = 1.5 + r() * 1.5; ctx.beginPath(); ctx.arc(x, y, rr, a0, a0 + 2.2 + r() * 2.4); ctx.stroke(); }
        // the fade: the sides are cut close, the scalp shows through toward the ears
        for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, 0, -190, 0, -44, [[0, col(S.base, 0)], [0.55, col(pwHex(S.base, S.dark, 0.3), 0.42)], [1, col(pwHex(S.base, S.dark, 0.2), 0.74)]]);
            ctx.beginPath(); ctx.moveTo(sd * 96 * w, -200); ctx.lineTo(sd * 200 * w, -220); ctx.lineTo(sd * 200 * w, -30); ctx.lineTo(sd * 120 * w, -30); ctx.closePath(); ctx.fill(); }
        const r2 = rngFrom(619); ctx.fillStyle = col('#0a0604', 0.5); for (let k = 0; k < 260; k++) { const sd = r2() < 0.5 ? -1 : 1, x = sd * (118 + r2() * 44) * w, y = -180 + r2() * 140; ctx.beginPath(); ctx.arc(x, y, 0.9 + r2() * 1.1, 0, TAU); ctx.fill(); }
    } });
    azSheen(ctx, u => [lerp(-100, 100, u) * w + lx * 40, -250 + 36 * Math.abs(u - 0.5)], 10, '#d8c0a0', 16, 0.1, 7);
    azSoftEdge(ctx, hc, path, 4, 0.55);
    // the hairline: a soft, broken edge of tiny curls instead of a cut line
    const r3 = rngFrom(623); for (let k = 0; k < 70; k++) { const i = Math.floor(r3() * (hl.length - 1)), u = r3(), x = lerp(hl[i][0], hl[i + 1][0], u), y = lerp(hl[i][1], hl[i + 1][1], u); ctx.strokeStyle = col(hc, 0.5 + 0.3 * r3()); ctx.lineWidth = 1.6; const a0 = r3() * TAU; ctx.beginPath(); ctx.arc(x + (r3() - 0.5) * 6, y + 2 + r3() * 5, 3 + r3() * 3, a0, a0 + 3); ctx.stroke(); }
};

// ---------------------------------------------------------------- clothes: the field jacket
const PW_ST2_TORSO = st2Torso, PW_ST2_NECK = st2Neck, PW_ST2_ARM = st2Arm;
// dust: a pale warm bloom from above plus grains (drawn inside a clip)
function pwDustOn(ctx, x0, y0, x1, y1, k, seed, n = 160) {
    if (k <= 0) return; ctx.fillStyle = lg(ctx, 0, y0, 0, y1, [[0, col(PW_DUST_COL, 0.5 * k)], [0.45, col(PW_DUST_COL, 0.16 * k)], [1, col(PW_DUST_COL, 0)]]); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    const r = rngFrom(seed); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), v = r(), y = lerp(y0, y1, v * v), s = 1.2 + r() * 2.6; ctx.fillStyle = col(r() < 0.75 ? '#e6dcc0' : '#5a5238', (0.1 + 0.3 * r()) * k * (1 - v * 0.6)); ctx.beginPath(); ctx.ellipse(x, y, s * 1.4, s, r() * 3, 0, TAU); ctx.fill(); }
}
// a field-jacket chest pocket: a box-pleated patch pocket with a pointed, buttoned flap (centre x, top y)
function pwPocket(ctx, c, x, y, w, h, tilt, lx) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const body = () => { ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2, h - 16); ctx.quadraticCurveTo(w / 2, h, w / 2 - 16, h); ctx.lineTo(-w / 2 + 16, h); ctx.quadraticCurveTo(-w / 2, h, -w / 2, h - 16); ctx.closePath(); };
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.save(); ctx.translate(4, 7); body(); ctx.fill(); ctx.restore();
    body(); ctx.fillStyle = lg(ctx, -w / 2, 0, w / 2, 0, [[0, pwHex(c, '#000000', 0.12)], [0.5 + lx * 0.3, pwHex(c, '#ffffff', 0.07)], [1, pwHex(c, '#000000', 0.16)]]); ctx.fill(); ctx.strokeStyle = shadeA(c, 0.62, 0.85); ctx.lineWidth = 3.2; ctx.stroke();
    ctx.setLineDash([7, 6]); ctx.strokeStyle = tintA(c, 0.32, 0.4); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-w / 2 + 9, 6); ctx.lineTo(-w / 2 + 9, h - 14); ctx.quadraticCurveTo(-w / 2 + 9, h - 9, -w / 2 + 16, h - 9); ctx.lineTo(w / 2 - 16, h - 9); ctx.quadraticCurveTo(w / 2 - 9, h - 9, w / 2 - 9, h - 14); ctx.lineTo(w / 2 - 9, 6); ctx.stroke(); ctx.setLineDash([]);
    // the box pleat down the middle
    ctx.strokeStyle = shadeA(c, 0.6, 0.5); ctx.lineWidth = 2.4; for (const d of [-13, 13]) { ctx.beginPath(); ctx.moveTo(d, 40); ctx.lineTo(d * 0.9, h - 4); ctx.stroke(); }
    ctx.strokeStyle = tintA(c, 0.3, 0.25); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10, 44); ctx.lineTo(-9, h - 8); ctx.stroke();
    // a sag crease: the pocket is not empty
    ctx.strokeStyle = shadeA(c, 0.5, 0.3); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-w / 2 + 16, h * 0.62); ctx.quadraticCurveTo(0, h * 0.74, w / 2 - 16, h * 0.6); ctx.stroke();
    // the flap
    const fh = h * 0.36, flap = () => { ctx.beginPath(); ctx.moveTo(-w / 2 - 5, -5); ctx.lineTo(w / 2 + 5, -5); ctx.lineTo(w / 2 + 5, fh * 0.72); ctx.lineTo(0, fh + 8); ctx.lineTo(-w / 2 - 5, fh * 0.72); ctx.closePath(); };
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.save(); ctx.translate(2, 6); flap(); ctx.fill(); ctx.restore();
    flap(); ctx.fillStyle = lg(ctx, 0, -5, 0, fh + 8, [[0, pwHex(c, '#ffffff', 0.1)], [1, pwHex(c, '#000000', 0.1)]]); ctx.fill(); ctx.strokeStyle = shadeA(c, 0.66, 0.9); ctx.lineWidth = 3.2; ctx.stroke();
    ctx.setLineDash([7, 6]); ctx.strokeStyle = tintA(c, 0.34, 0.42); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-w / 2 + 4, 4); ctx.lineTo(-w / 2 + 4, fh * 0.66); ctx.lineTo(0, fh - 3); ctx.lineTo(w / 2 - 4, fh * 0.66); ctx.lineTo(w / 2 - 4, 4); ctx.stroke(); ctx.setLineDash([]);
    // worn, paler edge and the button
    ctx.strokeStyle = tintA(c, 0.45, 0.3); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-w / 2 - 2, fh * 0.7); ctx.lineTo(0, fh + 5); ctx.lineTo(w / 2 + 2, fh * 0.7); ctx.stroke();
    const by = fh * 0.56, bc = pwHex(c, '#2a2618', 0.55); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(1.5, by + 2.5, 10.5, 0, TAU); ctx.fill();
    ctx.fillStyle = rg(ctx, -3, by - 3, 1, 12, [[0, pwHex(bc, '#ffffff', 0.35)], [1, bc]]); ctx.beginPath(); ctx.arc(0, by, 9.5, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(20,16,8,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = 'rgba(14,10,6,0.75)'; for (const [dx, dy] of [[-2.8, -2.8], [2.8, -2.8], [-2.8, 2.8], [2.8, 2.8]]) { ctx.beginPath(); ctx.arc(dx, by + dy, 1.4, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// the webbing strap of a pack over one shoulder (sd = which shoulder), with stitched edges and a plain slider
function pwStrap(ctx, G, sd, c, lx, dust) {
    const { cx, shW } = G, S = sd < 0 ? G.L : G.R, x0 = lerp(S.neck[0], S.sh[0], 0.56), y0 = lerp(S.trap[1], S.sh[1], 0.4) - 26, x1 = cx + sd * shW * 0.7, hw = 33, web = '#5b5740', wd = pwHex(web, '#000000', 0.45);
    const edge = d => { ctx.beginPath(); ctx.moveTo(x0 + d - sd * 14, y0 - 10); ctx.bezierCurveTo(x0 + d + sd * 6, y0 + 60, x1 + d + sd * 14, 240, x1 + d, 480); ctx.bezierCurveTo(x1 + d - sd * 10, 760, x1 + d - sd * 30, 1100, x1 + d - sd * 50, 1500); };
    const band = () => { ctx.beginPath(); ctx.moveTo(x0 - hw - sd * 14, y0 - 10); ctx.bezierCurveTo(x0 - hw + sd * 6, y0 + 60, x1 - hw + sd * 14, 240, x1 - hw, 480); ctx.bezierCurveTo(x1 - hw - sd * 10, 760, x1 - hw - sd * 30, 1100, x1 - hw - sd * 50, 1500);
        ctx.lineTo(x1 + hw - sd * 50, 1500); ctx.bezierCurveTo(x1 + hw - sd * 30, 1100, x1 + hw - sd * 10, 760, x1 + hw, 480); ctx.bezierCurveTo(x1 + hw + sd * 14, 240, x0 + hw + sd * 6, y0 + 60, x0 + hw - sd * 14, y0 - 10); ctx.closePath(); };
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.save(); ctx.translate(sd * -9, 10); ctx.filter = 'blur(6px)'; band(); ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.fill(); ctx.restore();
    band(); ctx.fillStyle = lg(ctx, x1 - hw, 0, x1 + hw, 0, [[0, wd], [0.4 + lx * 0.25, pwHex(web, '#ffffff', 0.08)], [1, wd]]); ctx.fill(); ctx.strokeStyle = PW_INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); band(); ctx.clip();
    // the webbing's ribs, the two stitched edges
    ctx.strokeStyle = 'rgba(18,16,8,0.26)'; ctx.lineWidth = 2; for (let y = y0 - 20; y < 1500; y += 9) { ctx.beginPath(); ctx.moveTo(x0 - 120, y); ctx.lineTo(x0 + 160, y + 6 * sd); ctx.stroke(); }
    ctx.setLineDash([9, 6]); ctx.strokeStyle = 'rgba(214,204,160,0.42)'; ctx.lineWidth = 2; for (const d of [-hw + 8, hw - 8]) { edge(d); ctx.stroke(); } ctx.setLineDash([]);
    ctx.fillStyle = lg(ctx, 0, y0 - 20, 0, y0 + 150, [[0, col(PW_DUST_COL, 0.55 * dust)], [1, col(PW_DUST_COL, 0)]]); ctx.fillRect(x0 - 200, y0 - 30, 400, 200);
    ctx.restore();
    // the slider: a plain dark ladder buckle the strap threads through
    const by = 356, bx = lerp(x0, x1, 0.86); ctx.save(); ctx.translate(bx, by); ctx.rotate(sd * 0.04);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.roundRect(-hw - 10, -20, 2 * hw + 26, 52, 8); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -26, 0, 26, [[0, '#56564c'], [0.4, '#2c2c26'], [1, '#161612']]); ctx.beginPath(); ctx.roundRect(-hw - 13, -26, 2 * hw + 26, 52, 8); ctx.fill(); ctx.strokeStyle = '#0c0c0a'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = web; ctx.fillRect(-hw + 1, -15, 2 * hw - 2, 11); ctx.fillRect(-hw + 1, 6, 2 * hw - 2, 10); ctx.strokeStyle = 'rgba(255,255,240,0.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-hw - 8, -21); ctx.lineTo(hw + 8, -21); ctx.stroke();
    ctx.restore(); ctx.restore();
}
st2Torso = function (ctx, P, G, Lt, o) {
    if (P.garment !== 'pwFatigues') return PW_ST2_TORSO(ctx, P, G, Lt, o);
    const c = st2Knit(P), lx = Lt.x ?? 0.5, { L, R, shW, nk, cx } = G, dust = P.pwDust ?? 0.5, tee = P.tee || '#45463a';
    ctx.save(); ctx.fillStyle = shadeA(c, 0.5); ctx.beginPath(); ctx.ellipse(cx, -66, nk + 26, 30, 0, Math.PI, TAU); ctx.fill(); ctx.restore();
    ctx.save(); ctx.lineJoin = 'round';
    st2TorsoPath(ctx, G); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = lg(ctx, cx - shW, 0, cx + shW, 0, [[0, pwHex(c, '#000000', 0.42)], [0.5 + lx * 0.28, c], [1, pwHex(c, '#000000', 0.48)]]); ctx.fill();
    ctx.clip();
    ctx.fillStyle = lg(ctx, 0, 200, 0, 1100, [[0, 'rgba(0,0,0,0)'], [1, col(Lt.amb || '#201818', 0.55)]]); ctx.fillRect(cx - shW - 60, -200, 2 * shW + 120, 1800);
    const fold = (pts, w, a, light) => { ctx.strokeStyle = light ? tintA(c, 0.32, a) : shadeA(c, 0.62, a); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); ctx.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); ctx.stroke(); };
    // the open neck: the dark tee in the V between the two front edges; below it the jacket is buttoned (a fly front)
    const vy = 236, vx = cx + 8;
    ctx.fillStyle = lg(ctx, cx - 90, 0, cx + 90, 0, [[0, pwHex(tee, '#000000', 0.4)], [0.5 + lx * 0.2, pwHex(tee, '#ffffff', 0.06)], [1, pwHex(tee, '#000000', 0.45)]]);
    ctx.beginPath(); ctx.moveTo(cx - nk - 34, -74); ctx.quadraticCurveTo(cx - nk * 0.5, 90, vx, vy); ctx.quadraticCurveTo(cx + nk * 0.5 + 10, 90, cx + nk + 34, -74); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -60, 0, vy, [[0, 'rgba(0,0,0,0.42)'], [1, 'rgba(0,0,0,0.12)']]); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; for (const k of [0.35, 0.62]) { ctx.beginPath(); ctx.moveTo(cx - 34 * (1 - k), vy * k - 20); ctx.quadraticCurveTo(cx + 6, vy * k - 2, cx + 40 * (1 - k), vy * k - 22); ctx.stroke(); }
    // the fly front: one overlapping edge with a double row of stitches, a soft pull at each hidden button
    ctx.strokeStyle = ST2_INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(vx, vy); ctx.quadraticCurveTo(vx + 5, 800, vx - 4, 1500); ctx.stroke();
    ctx.fillStyle = lg(ctx, vx, 0, vx + 60, 0, [[0, 'rgba(0,0,0,0.26)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(vx, vy, 60, 1300);
    ctx.setLineDash([8, 6]); ctx.strokeStyle = tintA(c, 0.34, 0.4); ctx.lineWidth = 1.8; for (const d of [-46, -38]) { ctx.beginPath(); ctx.moveTo(vx + d + 8, vy - 34); ctx.quadraticCurveTo(vx + d + 5, 800, vx + d - 4, 1500); ctx.stroke(); } ctx.setLineDash([]);
    for (let k = 0; k < 6; k++) { const y = vy + 96 + k * 176; fold([vx - 58, y - 4, vx - 26, y + 10, vx - 4, y + 2], 3, 0.3); fold([vx + 4, y + 2, vx + 30, y + 12, vx + 60, y - 2], 3, 0.22); }
    // the two front edges of the open collar running down into the V
    for (const sd of [-1, 1]) { ctx.strokeStyle = ST2_INK; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(cx + sd * (nk + 34), -74); ctx.quadraticCurveTo(cx + sd * (nk * 0.5 + (sd > 0 ? 10 : 0)), 90, vx, vy); ctx.stroke();
        ctx.strokeStyle = tintA(c, 0.36, 0.36); ctx.lineWidth = 1.8; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(cx + sd * (nk + 46), -70); ctx.quadraticCurveTo(cx + sd * (nk * 0.5 + 18), 96, vx + sd * 14, vy + 6); ctx.stroke(); ctx.setLineDash([]); }
    // yoke seams over the shoulders
    for (const sd of [-1, 1]) { const S = sd < 0 ? L : R; ctx.strokeStyle = shadeA(c, 0.62, 0.6); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + sd * (nk + 40), -24); ctx.quadraticCurveTo(lerp(cx, S.sh[0], 0.6), 52, S.delt[0] - sd * 10, 118); ctx.stroke();
        ctx.strokeStyle = tintA(c, 0.34, 0.34); ctx.lineWidth = 1.7; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(cx + sd * (nk + 40), -12); ctx.quadraticCurveTo(lerp(cx, S.sh[0], 0.6), 64, S.delt[0] - sd * 12, 130); ctx.stroke(); ctx.setLineDash([]); }
    // folds: from each shoulder toward the chest, from the armpits down, pulls across the stomach
    for (const sd of [-1, 1]) { const S = sd < 0 ? L : R;
        fold([S.sh[0] - sd * 30, S.sh[1] + 60, cx + sd * shW * 0.6, 190, cx + sd * shW * 0.42, 262], 5, 0.3); fold([S.sh[0] - sd * 22, S.sh[1] + 72, cx + sd * shW * 0.64, 196, cx + sd * shW * 0.47, 262], 3, 0.2, true);
        fold([cx + sd * shW * 0.88, 330, cx + sd * shW * 0.8, 520, cx + sd * shW * 0.66, 800], 6, 0.36); fold([cx + sd * shW * 0.92, 420, cx + sd * shW * 0.86, 580, cx + sd * shW * 0.78, 830], 4, 0.26);
        fold([cx + sd * shW * 0.83, 350, cx + sd * shW * 0.75, 520, cx + sd * shW * 0.62, 770], 3, 0.22, true);
        fold([cx + sd * 60, 600, cx + sd * shW * 0.4, 664, cx + sd * shW * 0.82, 610], 5, 0.26); fold([cx + sd * 70, 618, cx + sd * shW * 0.42, 680, cx + sd * shW * 0.8, 628], 3, 0.16, true);
        fold([cx + sd * 50, 770, cx + sd * shW * 0.45, 840, cx + sd * shW * 0.84, 790], 5, 0.22); fold([cx + sd * 44, 900, cx + sd * shW * 0.4, 950, cx + sd * shW * 0.8, 930], 4, 0.18); }
    // the cloth: a plain cotton weave (two faint thread directions) and worn, sun-bleached patches
    ctx.strokeStyle = shadeA(c, 0.4, 0.07); ctx.lineWidth = 1.4; for (let y = -700; y < 1800; y += 9) { ctx.beginPath(); ctx.moveTo(cx - shW - 60, y); ctx.lineTo(cx + shW + 60, y + 420); ctx.stroke(); }
    ctx.strokeStyle = tintA(c, 0.4, 0.05); for (let y = -200; y < 2300; y += 9) { ctx.beginPath(); ctx.moveTo(cx - shW - 60, y); ctx.lineTo(cx + shW + 60, y - 420); ctx.stroke(); }
    const rw = rngFrom((P.seed || 1) + 5); for (let k = 0; k < 9; k++) { const x = cx + (rw() - 0.5) * 2 * shW, y = 120 + rw() * 900, rr = 50 + rw() * 80; ctx.fillStyle = rg(ctx, x, y, 2, rr, [[0, col(rw() < 0.6 ? '#d8d0a8' : '#2c2a18', 0.12)], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); }
    // chest pockets (the one under the strap shows beside it)
    for (const sd of [-1, 1]) pwPocket(ctx, c, cx + sd * shW * 0.43, 296 + (sd > 0 ? 4 : 0), shW * 0.42, shW * 0.5, sd * 0.03, lx * sd);
    // dust settled on the shoulders and the top of the chest
    pwDustOn(ctx, cx - shW - 60, -110, cx + shW + 60, 330, dust, (P.seed || 1) + 9, 220);
    if (P.pwStrap) pwStrap(ctx, G, P.pwStrap, c, lx, dust);
    const rs = lx > 0 ? R : L; ctx.strokeStyle = col(Lt.rim || '#ffe0c0', 0.34 * (Lt.rimK ?? 0.6)); ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(rs.neck[0], rs.neck[1] + 10); ctx.quadraticCurveTo(rs.trap[0], rs.trap[1] + 6, rs.sh[0], rs.sh[1] + 6); ctx.quadraticCurveTo(rs.delt[0] - 4 * Math.sign(rs.delt[0] - cx), rs.delt[1] - 30, rs.delt[0] - 6 * Math.sign(rs.delt[0] - cx), rs.delt[1] + 30); ctx.stroke();
    ctx.restore();
};
st2Neck = function (ctx, P, G, hx, hy, s, Lt, e) {
    if (P.garment !== 'pwFatigues') return PW_ST2_NECK(ctx, P, G, hx, hy, s, Lt, e);
    const nk = G.nk, cx = G.cx, lx = Lt.x ?? 0.5, c = st2Knit(P), tee = P.tee || '#45463a';
    azNeckSkin(ctx, P, G, hx, hy, s, Lt, e);
    // the tee's crew neck
    ctx.strokeStyle = pwHex(tee, '#000000', 0.5); ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - nk - 12, -58); ctx.quadraticCurveTo(cx, -6, cx + nk + 12, -58); ctx.stroke();
    ctx.strokeStyle = pwHex(tee, '#ffffff', 0.14); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - nk - 8, -52); ctx.quadraticCurveTo(cx, -2, cx + nk + 8, -52); ctx.stroke();
    // his cord: pale twisted twine, knotted at the hollow of the throat, two short ends
    if (P.pwCord) { const kx = cx + 6, ky = 20, cc = '#cfc5ab', cd = '#4a3e2a';
        const run = () => { ctx.beginPath(); ctx.moveTo(cx - nk - 4, -72); ctx.quadraticCurveTo(cx - nk * 0.5, 6, kx, ky); ctx.quadraticCurveTo(cx + nk * 0.5 + 8, 6, cx + nk + 6, -72); };
        ctx.lineCap = 'round'; run(); ctx.strokeStyle = cd; ctx.lineWidth = 8.5; ctx.stroke(); run(); ctx.strokeStyle = cc; ctx.lineWidth = 5; ctx.stroke(); run(); ctx.setLineDash([3, 6]); ctx.strokeStyle = col(cd, 0.6); ctx.lineWidth = 5; ctx.stroke(); ctx.setLineDash([]);
        for (const [dx, dy] of [[-9, 34], [8, 40]]) { ctx.strokeStyle = cd; ctx.lineWidth = 7.5; ctx.beginPath(); ctx.moveTo(kx, ky + 4); ctx.quadraticCurveTo(kx + dx * 0.3, ky + dy * 0.5, kx + dx, ky + dy); ctx.stroke(); ctx.strokeStyle = cc; ctx.lineWidth = 4.2; ctx.stroke(); }
        ctx.fillStyle = cd; ctx.beginPath(); ctx.ellipse(kx, ky + 1, 11.5, 10, 0.2, 0, TAU); ctx.fill(); ctx.fillStyle = rg(ctx, kx - 3, ky - 3, 1, 11, [[0, '#ece4cc'], [1, '#a89a78']]); ctx.beginPath(); ctx.ellipse(kx, ky + 1, 9, 7.6, 0.2, 0, TAU); ctx.fill();
        ctx.strokeStyle = col(cd, 0.75); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(kx - 7, ky - 2); ctx.quadraticCurveTo(kx, ky + 5, kx + 7, ky - 3); ctx.stroke(); }
    // the stand collar, unfastened: each side stands against the neck, its front corner falling open
    for (const sd of [-1, 1]) { const op = sd > 0 ? 1 : 0.7;
        const A = [cx + sd * (nk + 2), -112], B = [cx + sd * (nk + 50), -70], C = [cx + sd * (nk + 54), -22], D = [cx + sd * (nk * 0.4 + 30 + 14 * op), 40 + 8 * op], E = [cx + sd * (nk * 0.4 + 4 * op), 14 + 10 * op], F = [cx + sd * nk * 0.82, -52];
        const path = () => { ctx.beginPath(); ctx.moveTo(F[0], F[1]); ctx.quadraticCurveTo(cx + sd * (nk - 4), -86, A[0], A[1]); ctx.quadraticCurveTo(cx + sd * (nk + 34), -104, B[0], B[1]); ctx.quadraticCurveTo(cx + sd * (nk + 58), -46, C[0], C[1]); ctx.quadraticCurveTo(lerp(C[0], D[0], 0.5) + sd * 6, lerp(C[1], D[1], 0.5) + 8, D[0], D[1]); ctx.lineTo(E[0], E[1]); ctx.quadraticCurveTo(cx + sd * nk * 0.62, -14, F[0], F[1]); ctx.closePath(); };
        path(); ctx.fillStyle = lg(ctx, cx - nk - 56, 0, cx + nk + 56, 0, [[0, pwHex(c, '#000000', 0.3)], [0.5 + lx * 0.25, pwHex(c, '#ffffff', 0.12)], [1, pwHex(c, '#000000', 0.34)]]); ctx.fill(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 3.4; ctx.lineJoin = 'round'; ctx.stroke();
        ctx.save(); path(); ctx.clip(); ctx.fillStyle = lg(ctx, 0, -116, 0, -40, [[0, col(PW_DUST_COL, 0.45 * (P.pwDust ?? 0.5))], [1, col(PW_DUST_COL, 0)]]); ctx.fillRect(cx - 300, -120, 600, 100);
        // the inside of the collar shows where the front corner falls open
        ctx.fillStyle = shadeA(c, 0.45, 0.5); ctx.beginPath(); ctx.moveTo(F[0], F[1]); ctx.quadraticCurveTo(cx + sd * nk * 0.62, -14, E[0], E[1]); ctx.lineTo(E[0] + sd * 12, E[1] + 6); ctx.quadraticCurveTo(cx + sd * (nk * 0.62 + 14), -14, F[0] + sd * 12, F[1] - 6); ctx.closePath(); ctx.fill(); ctx.restore();
        ctx.strokeStyle = tintA(c, 0.36, 0.42); ctx.lineWidth = 1.7; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(A[0] + sd * 10, A[1] + 14); ctx.quadraticCurveTo(cx + sd * (nk + 34), -92, B[0] - sd * 9, B[1] + 6); ctx.quadraticCurveTo(cx + sd * (nk + 48), -46, C[0] - sd * 9, C[1] - 2); ctx.quadraticCurveTo(lerp(C[0], D[0], 0.5) - sd * 2, lerp(C[1], D[1], 0.5), D[0] - sd * 6, D[1] - 9); ctx.stroke(); ctx.setLineDash([]); }
    // the collar button, undone, on the wearer's right front
    { const bx = cx - (nk * 0.42 + 26), by = 30, bc = pwHex(c, '#2a2618', 0.55); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(bx + 1.5, by + 2, 8.5, 0, TAU); ctx.fill(); ctx.fillStyle = rg(ctx, bx - 2, by - 2, 1, 9, [[0, pwHex(bc, '#ffffff', 0.35)], [1, bc]]); ctx.beginPath(); ctx.arc(bx, by, 7.5, 0, TAU); ctx.fill(); }
};
// the deltoid cap repaints the shoulder in plain cloth: lay the dust and the strap over it again
const PW_ST2_DELT = st2Delt;
st2Delt = function (ctx, P, G, side, g, Lt) {
    PW_ST2_DELT(ctx, P, G, side, g, Lt);
    if (P.garment !== 'pwFatigues') return;
    const c = st2Knit(P), { cx, shW } = G, dust = P.pwDust ?? 0.5;
    ctx.save(); st2TorsoPath(ctx, G); ctx.clip(); ctx.beginPath(); ctx.arc(g.sx, g.sy, 53, 0, TAU); ctx.clip();
    ctx.fillStyle = col(pwHex(c, '#000000', 0.12), 0.55); ctx.fillRect(g.sx - 60, g.sy - 60, 120, 120);
    ctx.strokeStyle = shadeA(c, 0.4, 0.07); ctx.lineWidth = 1.4; for (let y = -700; y < 600; y += 9) { ctx.beginPath(); ctx.moveTo(cx - shW - 60, y); ctx.lineTo(cx + shW + 60, y + 420); ctx.stroke(); }
    pwDustOn(ctx, cx - shW - 60, -110, cx + shW + 60, 330, dust, (P.seed || 1) + 9, 220);
    if (P.pwStrap === side) pwStrap(ctx, G, side, c, Lt.x ?? 0.5, dust);
    ctx.restore();
};
// rolled sleeves (P.pwRolled): the forearm is bare from a thick roll just below the elbow; P.pwBand = the side that
// wears the wristband (1 = his left arm, screen right)
st2Arm = function (ctx, P, G, side, a, Lt, t) {
    if (!P.pwRolled || a.pwNoRoll) return PW_ST2_ARM(ctx, P, G, side, a, Lt, t);
    const c = a.sleeve || st2Knit(P), S = P.skin, lx = Lt.x ?? 0.5;
    const a2 = Object.assign({}, a, { bareWrist: false, custom: (c2, g, jx, jy) => {
        const { ex, ey, wx, wy, fa } = g, ux = Math.cos(fa), uy = Math.sin(fa), nx = -uy, ny = ux, sg = nx * lx >= 0 ? 1 : -1;
        const x0 = lerp(ex, wx, 0.2), y0 = lerp(ey, wy, 0.2), x1 = wx + ux * 4, y1 = wy + uy * 4;
        c2.save(); c2.fillStyle = ST2_INK; b5Cap(c2, x0, y0, 40, x1, y1, 29, 3); c2.fill();
        c2.fillStyle = lg(c2, x0 - nx * sg * 42, y0 - ny * sg * 42, x0 + nx * sg * 42, y0 + ny * sg * 42, [[0, pwHex(S.base, S.dark, 0.55)], [0.45, S.base], [0.85, S.light], [1, pwHex(S.base, S.dark, 0.2)]]); b5Cap(c2, x0, y0, 40, x1, y1, 29); c2.fill();
        c2.save(); b5Cap(c2, x0, y0, 40, x1, y1, 29); c2.clip(); c2.strokeStyle = col(S.dark, 0.2); c2.lineWidth = 4; c2.lineCap = 'round'; c2.beginPath(); c2.moveTo(lerp(x0, x1, 0.25) + nx * 10, lerp(y0, y1, 0.25) + ny * 10); c2.quadraticCurveTo(lerp(x0, x1, 0.55) + nx * 16, lerp(y0, y1, 0.55) + ny * 16, lerp(x0, x1, 0.92) + nx * 6, lerp(y0, y1, 0.92) + ny * 6); c2.stroke();
        pwDustOn(c2, Math.min(x0, x1) - 60, Math.min(y0, y1) - 60, Math.max(x0, x1) + 60, Math.max(y0, y1) + 60, 0.3 * (P.pwDust ?? 0.5), 31 + side, 40); c2.restore();
        // the roll: two thick turns of cloth
        const r0x = lerp(ex, wx, 0.06), r0y = lerp(ey, wy, 0.06), r1x = lerp(ex, wx, 0.32), r1y = lerp(ey, wy, 0.32);
        c2.fillStyle = ST2_INK; b5Cap(c2, r0x, r0y, 47, r1x, r1y, 46, 3); c2.fill();
        c2.fillStyle = lg(c2, r0x - nx * sg * 48, r0y - ny * sg * 48, r0x + nx * sg * 48, r0y + ny * sg * 48, [[0, pwHex(c, '#000000', 0.4)], [0.5, pwHex(c, '#000000', 0.06)], [0.86, pwHex(c, '#ffffff', 0.1)], [1, pwHex(c, '#000000', 0.15)]]); b5Cap(c2, r0x, r0y, 47, r1x, r1y, 46); c2.fill();
        c2.strokeStyle = shadeA(c, 0.66, 0.75); c2.lineWidth = 3; c2.lineCap = 'round'; for (const k of [0.45, 0.98]) { const px = lerp(r0x, r1x, k), py = lerp(r0y, r1y, k); c2.beginPath(); c2.moveTo(px - nx * 44, py - ny * 44); c2.quadraticCurveTo(px + ux * 9, py + uy * 9, px + nx * 44, py + ny * 44); c2.stroke(); }
        c2.restore();
        if (a.custom) a.custom(c2, g, jx, jy); else st2HandAt(c2, P, g, a, Lt, t);
        if (P.pwBand === side && !a.noBand) { c2.save(); c2.translate(wx - ux * 16, wy - uy * 16); pwWristband(c2, 0, 0, 62, fa, { t, dust: a.bandDust || 0, knot: -0.3 * side }); c2.restore(); }
    } });
    return PW_ST2_ARM(ctx, P, G, side, a2, Lt, t);
};

// ---------------------------------------------------------------- the faded red wristband
// A woven cotton band tied round a wrist: (x, y) the middle of the wrist, w the wrist's width in px, rot the direction
// of the forearm (toward the hand). o = { dust 0..1 (greyed), t (the tails sway a little), knot -1..1 (where the knot
// sits across the wrist), col, tails: false to hide them, len (tail length, in wrist widths) }
function pwWristband(ctx, x, y, w, rot, o = {}) {
    const d = clamp(o.dust || 0), t = o.t || 0, base = pwHex(o.col || PW_BAND_COL, '#9a9284', d * 0.62), dk = pwHex(base, '#2a0c0a', 0.55), lt = pwHex(base, '#f2c8b0', 0.5), ink = pwHex('#3a1410', '#3a342c', d * 0.6);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(w / 100, w / 100); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const dn = pwDown(ctx), hw = 54, th = 13.5, bow = 8;
    const band = () => { ctx.beginPath(); ctx.moveTo(-th, -hw); ctx.quadraticCurveTo(-th + bow, 0, -th, hw); ctx.quadraticCurveTo(0, hw + 5, th, hw); ctx.quadraticCurveTo(th + bow, 0, th, -hw); ctx.quadraticCurveTo(0, -hw - 5, -th, -hw); ctx.closePath(); };
    // a soft shadow on the skin, then the band
    ctx.save(); ctx.filter = 'blur(3px)'; ctx.translate(dn[0] * 4 + 3, dn[1] * 4); band(); ctx.fillStyle = 'rgba(30,10,6,0.38)'; ctx.fill(); ctx.restore();
    band(); ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, -hw, 0, hw, [[0, dk], [0.2, base], [0.42, pwHex(base, lt, 0.4)], [0.7, base], [1, dk]]); ctx.fill();
    ctx.save(); band(); ctx.clip();
    // the weave: a herringbone of short slanted stitches in three rows, paler worn threads, a centre stripe gone pink
    ctx.fillStyle = col(lt, 0.25); ctx.beginPath(); ctx.moveTo(-3, -hw - 6); ctx.quadraticCurveTo(-3 + bow, 0, -3, hw + 6); ctx.lineTo(3, hw + 6); ctx.quadraticCurveTo(3 + bow, 0, 3, -hw - 6); ctx.closePath(); ctx.fill();
    const r = rngFrom(73); for (let row = 0; row < 3; row++) for (let yy = -hw - 4; yy < hw + 6; yy += 5) { const bx = Math.sin((yy / hw + 1) * Math.PI / 2) * bow, xa = -th + row * (2 * th / 3) + bx, xb = xa + 2 * th / 3, up = row % 2 ? 4 : -4, wr = r();
        ctx.strokeStyle = wr < 0.16 ? col(lt, 0.75) : col(dk, 0.42 + 0.3 * r()); ctx.lineWidth = wr < 0.16 ? 1.9 : 1.5; ctx.beginPath(); ctx.moveTo(xa + 1, yy - up); ctx.lineTo(xb - 1, yy + up); ctx.stroke(); }
    ctx.strokeStyle = col(dk, 0.55); ctx.lineWidth = 1.5; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * th / 3, -hw - 6); ctx.quadraticCurveTo(k * th / 3 + bow, 0, k * th / 3, hw + 6); ctx.stroke(); }
    if (d > 0) { const r4 = rngFrom(79); ctx.fillStyle = col('#d8d0bc', 0.5 * d); for (let k = 0; k < 40; k++) { ctx.beginPath(); ctx.arc((r4() - 0.5) * 2 * th + bow * 0.6, (r4() - 0.5) * 2 * hw, 1 + r4() * 2.2, 0, TAU); ctx.fill(); } }
    ctx.restore();
    // frayed edges: tiny loose fibres along both selvedges
    const r5 = rngFrom(83); ctx.lineWidth = 1.5; for (let k = 0; k < 22; k++) { const sd = k % 2 ? 1 : -1, yy = (r5() - 0.5) * 1.8 * hw, bx = Math.sin((yy / hw + 1) * Math.PI / 2) * bow, xx = sd * th + bx; ctx.strokeStyle = col(r5() < 0.5 ? lt : base, 0.9); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + sd * (2.5 + r5() * 5), yy + (r5() - 0.5) * 7); ctx.stroke(); }
    if (o.tails === false && o.knot == null) { ctx.restore(); return; }
    // the knot and its two tails: the ends of the band, hanging (over the band, under the knot)
    const ky = (o.knot ?? 0.3) * 40, kx = bow * Math.cos(ky / hw * Math.PI / 2), da = Math.atan2(dn[1], dn[0]);
    if (o.tails !== false) { const L = (o.len ?? 0.78) * 100, rr = rngFrom(71);
        for (const i of [0, 1]) { const sw = 0.1 * Math.sin(t * 2.3 + i * 1.9) + 0.05 * Math.sin(t * 5.1 + i), a = da + (i ? 0.42 : -0.3) + sw, Li = L * (i ? 0.74 : 1), ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca, bend = (i ? 1 : -1) * 0.14 * Li;
            const x1 = kx + ca * Li, y1 = ky + sa * Li, mx = kx + ca * Li * 0.5 + px * bend, my = ky + sa * Li * 0.5 + py * bend, w0 = 5.5, w1 = 8.5;
            const tail = g => { ctx.beginPath(); ctx.moveTo(kx - px * (w0 + g), ky - py * (w0 + g)); ctx.quadraticCurveTo(mx - px * (w1 + g), my - py * (w1 + g), x1 - px * (w1 + g) + ca * g, y1 - py * (w1 + g) + sa * g); ctx.lineTo(x1 + px * (w1 + g) + ca * g, y1 + py * (w1 + g) + sa * g); ctx.quadraticCurveTo(mx + px * (w1 + g), my + py * (w1 + g), kx + px * (w0 + g), ky + py * (w0 + g)); ctx.closePath(); };
            ctx.save(); ctx.filter = 'blur(2.5px)'; ctx.translate(3, 4); tail(1); ctx.fillStyle = 'rgba(30,10,6,0.3)'; ctx.fill(); ctx.restore();
            tail(2.4); ctx.fillStyle = ink; ctx.fill(); tail(0); ctx.fillStyle = lg(ctx, kx, ky, x1, y1, [[0, dk], [0.25, base], [1, pwHex(base, lt, 0.5)]]); ctx.fill();
            ctx.save(); tail(0); ctx.clip(); ctx.strokeStyle = col(dk, 0.45); ctx.lineWidth = 1.5; for (let k = 1; k < 11; k++) { const u = k / 11, cxm = lerp(kx, x1, u) + px * bend * 2 * u * (1 - u), cym = lerp(ky, y1, u) + py * bend * 2 * u * (1 - u), z = k % 2 ? 4 : -4; ctx.beginPath(); ctx.moveTo(cxm - px * 12 - ca * z, cym - py * 12 - sa * z); ctx.lineTo(cxm + ca * z, cym + sa * z); ctx.lineTo(cxm + px * 12 - ca * z, cym + py * 12 - sa * z); ctx.stroke(); }
            if (d > 0) { ctx.fillStyle = col('#d8d0bc', 0.3 * d); ctx.fillRect(-300, -300, 600, 600); } ctx.restore();
            // the frayed end: loose threads
            for (let k = 0; k < 7; k++) { const u = (k + 0.5) / 7 - 0.5, fl = 8 + rr() * 11, fa2 = a + (rr() - 0.5) * 0.8 + u * 0.6; ctx.strokeStyle = col(k % 2 ? lt : base, 0.95); ctx.lineWidth = 1.9; ctx.beginPath(); ctx.moveTo(x1 + px * u * w1 * 2, y1 + py * u * w1 * 2); ctx.lineTo(x1 + px * u * w1 * 2 + Math.cos(fa2) * fl, y1 + py * u * w1 * 2 + Math.sin(fa2) * fl); ctx.stroke(); } } }
    // the knot: a tight lump of the band folded on itself, one strand wrapped across it
    ctx.save(); ctx.translate(kx, ky); ctx.rotate(da - Math.PI / 2);
    const lump = g => { ctx.beginPath(); ctx.moveTo(-12 - g, -7); ctx.bezierCurveTo(-13 - g, -15 - g, 11 + g, -16 - g, 13 + g, -6); ctx.bezierCurveTo(15 + g, 4, 9 + g, 11 + g, 0, 11 + g); ctx.bezierCurveTo(-9 - g, 11 + g, -13 - g, 3, -12 - g, -7); ctx.closePath(); };
    lump(2.6); ctx.fillStyle = ink; ctx.fill(); lump(0); ctx.fillStyle = lg(ctx, -12, -14, 10, 12, [[0, pwHex(base, lt, 0.55)], [0.5, base], [1, dk]]); ctx.fill();
    ctx.save(); lump(0); ctx.clip(); ctx.strokeStyle = ink; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-16, 4); ctx.quadraticCurveTo(-2, -4, 16, -12); ctx.stroke(); ctx.strokeStyle = pwHex(base, lt, 0.3); ctx.lineWidth = 7.5; ctx.stroke();
    ctx.strokeStyle = col(dk, 0.6); ctx.lineWidth = 1.4; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * 4.6 - 2, -1 - k * 2.2 - 4); ctx.lineTo(k * 4.6 + 1.5, -1 - k * 2.2 + 4); ctx.stroke(); }
    ctx.strokeStyle = col(dk, 0.7); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-6, 9); ctx.quadraticCurveTo(0, 5, 7, 8); ctx.stroke(); ctx.restore();
    ctx.restore();
    ctx.restore();
}

// ---------------------------------------------------------------- shared arm pieces
// a bare forearm: a tapered tube from (x0, y0, r0) to (x1, y1, r1) with ink, skin shaded across (light side ls = +1/-1 of the normal)
function pwForearm(ctx, S, x0, y0, r0, x1, y1, r1, ls = -1, dust = 0) {
    const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a), R = Math.max(r0, r1);
    ctx.save(); ctx.fillStyle = '#3a2216'; b5Cap(ctx, x0, y0, r0, x1, y1, r1, 2.4); ctx.fill();
    ctx.fillStyle = lg(ctx, x0 + nx * ls * R, y0 + ny * ls * R, x0 - nx * ls * R, y0 - ny * ls * R, [[0, pwHex(S.base, S.dark, 0.15)], [0.16, S.light], [0.5, S.base], [1, pwHex(S.base, S.dark, 0.6)]]); b5Cap(ctx, x0, y0, r0, x1, y1, r1); ctx.fill();
    b5Cap(ctx, x0, y0, r0, x1, y1, r1); ctx.clip(); ctx.lineCap = 'round';
    // the long muscle line of the forearm and the wrist tendons
    ctx.strokeStyle = col(S.dark, 0.16); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(lerp(x0, x1, 0.06) - nx * ls * r0 * 0.2, lerp(y0, y1, 0.06) - ny * ls * r0 * 0.2); ctx.quadraticCurveTo(lerp(x0, x1, 0.5) - nx * ls * R * 0.5, lerp(y0, y1, 0.5) - ny * ls * R * 0.5, lerp(x0, x1, 0.96) - nx * ls * r1 * 0.1, lerp(y0, y1, 0.96) - ny * ls * r1 * 0.1); ctx.stroke();
    ctx.strokeStyle = col(S.light, 0.2); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(lerp(x0, x1, 0.1) + nx * ls * r0 * 0.45, lerp(y0, y1, 0.1) + ny * ls * r0 * 0.45); ctx.lineTo(lerp(x0, x1, 0.9) + nx * ls * r1 * 0.5, lerp(y0, y1, 0.9) + ny * ls * r1 * 0.5); ctx.stroke();
    if (dust > 0) { const r = rngFrom(97); ctx.fillStyle = col('#b9b09c', 0.22 * dust); ctx.fillRect(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.abs(x1 - x0) + 2 * R, Math.abs(y1 - y0) + 2 * R);
        for (let k = 0; k < 90; k++) { const u = r(), v = (r() - 0.5) * 1.8; ctx.fillStyle = col(r() < 0.7 ? '#e2dac8' : '#6a6254', (0.2 + 0.3 * r()) * dust); ctx.beginPath(); ctx.arc(lerp(x0, x1, u) + nx * v * R, lerp(y0, y1, u) + ny * v * R, 1 + r() * 2.2, 0, TAU); ctx.fill(); } }
    ctx.restore();
}
// a tapered tube whose two ends are shallow arcs (an opening seen a little from the side), not half discs
function pwTube(ctx, x0, y0, r0, x1, y1, r1, grow = 0, b0 = 10, b1 = 10) {
    r0 += grow; r1 += grow; const a = Math.atan2(y1 - y0, x1 - x0), ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux; x0 -= ux * grow; y0 -= uy * grow; x1 += ux * grow; y1 += uy * grow;
    ctx.beginPath(); ctx.moveTo(x0 + nx * r0, y0 + ny * r0); ctx.lineTo(x1 + nx * r1, y1 + ny * r1); ctx.bezierCurveTo(x1 + nx * r1 + ux * b1 * 1.33, y1 + ny * r1 + uy * b1 * 1.33, x1 - nx * r1 + ux * b1 * 1.33, y1 - ny * r1 + uy * b1 * 1.33, x1 - nx * r1, y1 - ny * r1);
    ctx.lineTo(x0 - nx * r0, y0 - ny * r0); ctx.bezierCurveTo(x0 - nx * r0 - ux * b0 * 1.33, y0 - ny * r0 - uy * b0 * 1.33, x0 + nx * r0 - ux * b0 * 1.33, y0 + ny * r0 - uy * b0 * 1.33, x0 + nx * r0, y0 + ny * r0); ctx.closePath();
}
// a jacket sleeve as a tube (ink, cloth shaded across, folds, weave, dust); o.roll = a thick rolled end at (x0, y0),
// o.cuff = a buttoned cuff band there instead
function pwSleeve(ctx, c, x0, y0, r0, x1, y1, r1, ls = -1, o = {}) {
    const a = Math.atan2(y1 - y0, x1 - x0), ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, R = Math.max(r0, r1), L = Math.hypot(x1 - x0, y1 - y0), dust = o.dust ?? 0.5;
    const grad = (k0 = 0) => lg(ctx, x0 + nx * ls * R, y0 + ny * ls * R, x0 - nx * ls * R, y0 - ny * ls * R, [[0, pwHex(c, '#000000', 0.1 + k0)], [0.14, pwHex(c, '#ffffff', 0.12 - k0)], [0.5, pwHex(c, '#000000', 0.06 + k0)], [1, pwHex(c, '#000000', 0.5 + k0)]]);
    ctx.save(); ctx.lineCap = 'round'; ctx.fillStyle = PW_INK; pwTube(ctx, x0, y0, r0, x1, y1, r1, 2.8); ctx.fill(); ctx.fillStyle = grad(); pwTube(ctx, x0, y0, r0, x1, y1, r1); ctx.fill();
    ctx.save(); pwTube(ctx, x0, y0, r0, x1, y1, r1); ctx.clip();
    const r = rngFrom(o.seed || 5); for (let k = 0; k < Math.round(L / 62); k++) { const u = (k + 0.3 + r() * 0.5) / Math.round(L / 62), px = lerp(x0, x1, u), py = lerp(y0, y1, u), rr = lerp(r0, r1, u), sk = (r() - 0.5) * 50, li = k % 3 === 2;
        ctx.strokeStyle = li ? tintA(c, 0.35, 0.22) : shadeA(c, 0.62, 0.3 + 0.2 * r()); ctx.lineWidth = li ? 3 : 4 + r() * 2; ctx.beginPath(); ctx.moveTo(px - nx * rr * 0.95 - ux * sk, py - ny * rr * 0.95 - uy * sk); ctx.quadraticCurveTo(px + ux * (18 + sk * 0.4), py + uy * (18 + sk * 0.4), px + nx * rr * (0.3 + r() * 0.6) + ux * sk, py + ny * rr * (0.3 + r() * 0.6) + uy * sk); ctx.stroke(); }
    ctx.strokeStyle = shadeA(c, 0.4, 0.08); ctx.lineWidth = 1.4; for (let k = -40; k < L / 8 + 40; k++) { const px = x0 + ux * k * 8, py = y0 + uy * k * 8; ctx.beginPath(); ctx.moveTo(px - nx * R * 1.2 - ux * 30, py - ny * R * 1.2 - uy * 30); ctx.lineTo(px + nx * R * 1.2 + ux * 30, py + ny * R * 1.2 + uy * 30); ctx.stroke(); }
    // dust lies on the upper (lit) side
    if (dust > 0) { const rd = rngFrom((o.seed || 5) + 3); for (let k = 0; k < L / 4; k++) { const u = rd(), v = rd(); ctx.fillStyle = col('#e6dcc0', (0.12 + 0.3 * rd()) * dust * (1 - v)); ctx.beginPath(); ctx.arc(lerp(x0, x1, u) + nx * ls * R * (1 - v * 1.3), lerp(y0, y1, u) + ny * ls * R * (1 - v * 1.3), 1.2 + rd() * 2.4, 0, TAU); ctx.fill(); } }
    ctx.restore();
    if (o.roll) { const e0x = x0 - ux * 8, e0y = y0 - uy * 8, e1x = x0 + ux * 64, e1y = y0 + uy * 64, rr = r0 + 7; ctx.fillStyle = PW_INK; pwTube(ctx, e0x, e0y, rr, e1x, e1y, rr + 1, 2.8, 12, 6); ctx.fill(); ctx.fillStyle = grad(-0.05); pwTube(ctx, e0x, e0y, rr, e1x, e1y, rr + 1, 0, 12, 6); ctx.fill();
        ctx.fillStyle = 'rgba(10,8,4,0.5)'; ctx.beginPath(); ctx.ellipse(e0x - ux * 1, e0y - uy * 1, 8, rr - 5, a, 0, TAU); ctx.fill();
        ctx.strokeStyle = shadeA(c, 0.66, 0.8); ctx.lineWidth = 3; for (const k of [28, 66]) { ctx.beginPath(); ctx.moveTo(x0 + ux * k - nx * rr, y0 + uy * k - ny * rr); ctx.quadraticCurveTo(x0 + ux * (k - 10), y0 + uy * (k - 10), x0 + ux * k + nx * rr, y0 + uy * k + ny * rr); ctx.stroke(); }
        ctx.strokeStyle = tintA(c, 0.4, 0.3); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0 + ux * 6 + nx * ls * rr * 0.6, y0 + uy * 6 + ny * ls * rr * 0.6); ctx.lineTo(x0 + ux * 54 + nx * ls * rr * 0.6, y0 + uy * 54 + ny * ls * rr * 0.6); ctx.stroke(); }
    if (o.cuff) { const e1x = x0 + ux * 52, e1y = y0 + uy * 52, rr = r0 + 2; ctx.fillStyle = PW_INK; pwTube(ctx, x0, y0, rr, e1x, e1y, rr + 2, 2.8, 9, 5); ctx.fill(); ctx.fillStyle = grad(0.04); pwTube(ctx, x0, y0, rr, e1x, e1y, rr + 2, 0, 9, 5); ctx.fill();
        ctx.setLineDash([6, 5]); ctx.strokeStyle = tintA(c, 0.36, 0.45); ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(x0 + ux * 44 - nx * rr, y0 + uy * 44 - ny * rr); ctx.lineTo(x0 + ux * 44 + nx * rr, y0 + uy * 44 + ny * rr); ctx.stroke(); ctx.setLineDash([]);
        const bx = x0 + ux * 22 + nx * ls * rr * 0.3, by = y0 + uy * 22 + ny * ls * rr * 0.3, bc = pwHex(c, '#2a2618', 0.55); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(bx + 1.5, by + 2, 8, 0, TAU); ctx.fill(); ctx.fillStyle = rg(ctx, bx - 2, by - 2, 1, 9, [[0, pwHex(bc, '#ffffff', 0.35)], [1, bc]]); ctx.beginPath(); ctx.arc(bx, by, 7, 0, TAU); ctx.fill(); }
    ctx.restore();
}

// ---------------------------------------------------------------- his hand on the soldier's shoulder (seen from the front)
// (x, y) = the middle of the knuckle line; the four fingers hang down the front of the shoulder (rot 0 = straight
// down), the back of the hand runs up over the shoulder, foreshortened, to the wrist (wristband); the bare forearm
// and its rolled sleeve leave toward the friend (up and to screen right by default; o.flip mirrors everything).
// o = { press 0..1 (the fingers squeeze), t, arm (direction of the forearm, rad, default -0.55), armLen (px at s = 1,
//   default 615 = 480 hand units), to: [X, Y] (caller's coordinates: the friend's shoulder; overrides arm and armLen),
//   pass: 'arm' | 'hand' (draw the arm before the soldier and the hand after him, so the arm passes behind his neck),
//   skin, sleeve, dust, band: false, shadow: false, flip }
const PW_HAND_K = 1.28;   // the hand rigs' unit hand is small beside a stFig head: both hands here are drawn this much larger
function pwShoulderGeom(x, y, s, rot, o = {}) {
    s *= PW_HAND_K; let armA = o.arm ?? -0.55, aL = o.armLen ?? 480; if (armA > Math.PI / 2) armA -= TAU;
    const geo = a => { const be = lerp(-Math.PI / 2, a, 0.45); return { be, Wc: [80 * Math.cos(be), 80 * Math.sin(be)] }; };
    let g = geo(armA);
    if (o.to) { const c = Math.cos(-(rot || 0)), sn = Math.sin(-(rot || 0)), dx = (o.to[0] - x) * (o.flip ? -1 : 1) / s, dy = (o.to[1] - y) / s, tx = dx * c - dy * sn, ty = dx * sn + dy * c;
        for (let k = 0; k < 3; k++) { armA = Math.atan2(ty - g.Wc[1], tx - g.Wc[0]); if (armA > Math.PI / 2) armA -= TAU; g = geo(armA); } aL = Math.hypot(tx - g.Wc[0], ty - g.Wc[1]); }
    return { armA, aL, be: g.be, Wc: g.Wc };
}
function pwHandOnShoulder(ctx, x, y, s, rot, o = {}) {
    const S = pwDusted(o.skin || PW_SKIN_FRIEND, (o.dust || 0) * 0.6), pr = clamp(o.press ?? 0.3), t = o.t || 0, c = o.sleeve || PW_FRIEND.sleeve;
    const { armA, aL, be, Wc } = pwShoulderGeom(x, y, s, rot, o), sq = 0.5 + 0.5 * Math.sin(t * 2.1), g0 = 0.1 + 0.34 * pr + 0.02 * sq * pr;
    ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1); ctx.rotate(rot || 0); ctx.scale(s * PW_HAND_K, s * PW_HAND_K); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const ux = Math.cos(armA), uy = Math.sin(armA), INK = '#3a2216', ls = ux >= 0 ? -1 : 1;
    if (o.pass !== 'hand') {   // the forearm, then the rolled sleeve
        const bare = Math.min(330, aL * 0.56);
        pwForearm(ctx, S, Wc[0], Wc[1], 37, Wc[0] + ux * (bare + 30), Wc[1] + uy * (bare + 30), 50, ls, o.dust || 0);
        pwSleeve(ctx, c, Wc[0] + ux * bare, Wc[1] + uy * bare, 55, Wc[0] + ux * aL, Wc[1] + uy * aL, 66, ls, { roll: true, seed: 17, dust: 0.5 });
    }
    if (o.pass !== 'arm') {
        // contact shadow on the cloth under the hand
        if (o.shadow !== false) { ctx.save(); ctx.filter = 'blur(8px)'; ctx.fillStyle = `rgba(14,10,4,${0.3 + 0.12 * pr})`; ctx.beginPath(); ctx.ellipse(8, 44, 66, 74, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(Wc[0] * 0.5 + 8, Wc[1] * 0.5 + 10, 56, 50, 0, 0, TAU); ctx.fill(); ctx.restore(); }
        // the back of the hand, foreshortened: from the knuckle line up and over the shoulder to the wrist
        const gm = lerp(be, armA, 0.5), nx = -Math.sin(gm), ny = Math.cos(gm), bx = Math.cos(be), by = Math.sin(be), WL = [Wc[0] - nx * 37, Wc[1] - ny * 37], WR = [Wc[0] + nx * 37, Wc[1] + ny * 37];
        const back = () => { ctx.beginPath(); ctx.moveTo(-50, -14); ctx.bezierCurveTo(-54, -44, WL[0] - bx * 34, WL[1] - by * 34, WL[0], WL[1]); ctx.lineTo(WR[0], WR[1]); ctx.bezierCurveTo(WR[0] - bx * 30, WR[1] - by * 30, 50, -40, 47, -10); ctx.bezierCurveTo(30, 8, -30, 8, -50, -14); ctx.closePath(); };
        // the thumb: along the side of the hand nearest the neck, its tip dipping forward over the shoulder
        const th = [[44, -38], [72, -12], [86, 18 + 6 * pr], [89, 44 + 10 * pr]], thumb = g => { b5Cap(ctx, th[0][0], th[0][1], 22, th[1][0], th[1][1], 16, g); ctx.fill(); b5Cap(ctx, th[1][0], th[1][1], 15.5, th[2][0], th[2][1], 13, g); ctx.fill(); b5Cap(ctx, th[2][0], th[2][1], 13, th[3][0], th[3][1], 10.5, g); ctx.fill(); };
        const kc = pwHex(S.light, S.base, 0.5), sk = lg(ctx, 0, -8, Wc[0], Wc[1], [[0, kc], [0.5, S.base], [1, pwHex(S.base, S.dark, 0.36)]]);
        ctx.fillStyle = INK; thumb(2); back(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.fill();
        ctx.fillStyle = lg(ctx, 40, -40, 96, 40, [[0, S.base], [0.5, pwHex(S.light, S.base, 0.4)], [1, pwHex(S.base, S.dark, 0.3)]]); thumb(0); ctx.fillStyle = sk; back(); ctx.fill();
        ctx.save(); back(); ctx.clip();
        // the tendons running back from the knuckles; the far side of the hand turns away from the light
        for (const f of AZH_F) { const kx = -f.b[0], ky = -f.b[1] - 8, ex = Wc[0] + kx * 0.3, ey = Wc[1] + 6; ctx.strokeStyle = col(S.light, 0.2); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.quadraticCurveTo(lerp(kx, ex, 0.4), lerp(ky, ey, 0.6), ex, ey); ctx.stroke();
            ctx.strokeStyle = col(S.dark, 0.14); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(kx + 6, ky); ctx.quadraticCurveTo(lerp(kx, ex, 0.4) + 6, lerp(ky, ey, 0.6), ex + 5, ey); ctx.stroke(); }
        ctx.fillStyle = lg(ctx, -56, 0, 0, 0, [[0, col(S.dark, 0.3)], [1, col(S.dark, 0)]]); ctx.fillRect(-90, -140, 200, 160);
        ctx.restore();
        // thumb details: the knuckle crease and the nail
        { const a = Math.atan2(th[3][1] - th[2][1], th[3][0] - th[2][0]); ctx.strokeStyle = col(S.dark, 0.45); ctx.lineWidth = 2; for (const d of [-3, 3]) { const cx = th[2][0] + Math.cos(a) * d, cy = th[2][1] + Math.sin(a) * d; ctx.beginPath(); ctx.moveTo(cx + Math.sin(a) * 9, cy - Math.cos(a) * 9); ctx.lineTo(cx - Math.sin(a) * 9, cy + Math.cos(a) * 9); ctx.stroke(); }
          pwNail(ctx, S, lerp(th[2][0], th[3][0], 0.66), lerp(th[2][1], th[3][1], 0.66), a, 6.5, 8);
          ctx.strokeStyle = col(S.light, 0.3); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(th[0][0] + 8, th[0][1] - 8); ctx.quadraticCurveTo(th[1][0] + 6, th[1][1] - 10, th[2][0] + 5, th[2][1] - 6); ctx.stroke(); }
        // the four fingers and the knuckles: the dorsal hand rig, turned fingers-down, cut off above the knuckle line
        const ho = { x: 0, y: 0, s: 1, rot: Math.PI, skin: S, grip: g0, grips: [g0 * 0.9, g0, g0 * 1.06, g0 * 1.16], spread: 0.5 - 0.3 * pr, armLen: 120, young: true, t, lx: 0.6, tang: -3, tcurl: 0 };
        ctx.save(); ctx.beginPath(); ctx.rect(-140, -16, 280, 400); ctx.clip(); azHandBack(ctx, ho); ctx.restore();
        // blend the rig's strip of hand into the foreshortened back
        ctx.save(); back(); ctx.clip(); ctx.fillStyle = lg(ctx, 0, -34, 0, -4, [[0, col(kc, 0)], [0.55, col(kc, 0.95)], [1, col(kc, 0)]]); ctx.fillRect(-60, -36, 120, 34); ctx.restore();
        ctx.save(); ctx.rotate(Math.PI); pwNails(ctx, S, ho); ctx.restore();
        // the knuckle ridge: where the fingers turn over the shoulder the skin catches the light
        for (const f of AZH_F) { ctx.fillStyle = col(S.light, 0.3); ctx.beginPath(); ctx.ellipse(-f.b[0], -f.b[1] - 9, f.w * 0.46, 6, 0, 0, TAU); ctx.fill(); }
        if (o.band !== false) pwWristband(ctx, Wc[0] + ux * 22, Wc[1] + uy * 22, 82, armA + Math.PI, { t, dust: o.dust || 0, knot: o.knot ?? 0.2 });
    }
    ctx.restore();
}
// a fingernail for any skin (the rigs paint one fixed pale pink): centre, finger direction, half width, half length
function pwNail(ctx, S, x, y, ang, nw, nh) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.PI / 2); ctx.fillStyle = pwHex('#f0d2c4', S.base, 0.42); ctx.strokeStyle = col(S.dark, 0.65); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(-nw, -nh, nw * 2, nh * 2, nw * 0.8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(-nw * 0.3, -nh * 0.3, nw * 0.3, nh * 0.45, 0, 0, TAU); ctx.fill(); ctx.restore();
}
// repaint the nails of an azHandBack hand (same options; call inside the hand's own transform)
function pwNails(ctx, S, ho) {
    for (const p of azhParts(ho)) if (p.joints && p.k[2] > 0.45) { const dip = p.ch[2], tip = p.ch[3], ang = Math.atan2(tip[1] - dip[1], tip[0] - dip[0]), len = Math.hypot(tip[0] - dip[0], tip[1] - dip[1]);
        pwNail(ctx, S, lerp(dip[0], tip[0], 0.62), lerp(dip[1], tip[1], 0.62), ang, p.w[0] * 0.3, len * 0.42); }
}

// ---------------------------------------------------------------- the reaching hand
// (x, y) = the wrist; rot = the direction the fingers point (0 = +x); o.flip mirrors left-right (the hand then points
// to -x), so two hands can face each other. Returns [tipX, tipY]: the tip of the MIDDLE finger in the caller's
// coordinates (the frame in which x, y were given). pwReachTip gives the same point without drawing.
//   who 'soldier': his right hand seen from its back, the fingers stretched and spread, the thumb up; jacket cuff.
//   who 'friend':  a darker hand seen from the side, lying palm half up, the fingers loosely curled and still,
//                  dusted grey; bare forearm, the wristband, the rolled sleeve.
// o = { who, reach 0..1 (fingers stretch and spread), tremor, t, flip, dust 0..1, armLen (px at s = 1, default 640),
//   skin, sleeve, band (friend: true) }
function pwReachGeom(x, y, s, rot, o = {}) {
    const fr = o.who === 'friend', re = clamp(o.reach ?? (fr ? 0 : 0.7)), tr = fr ? 0 : (o.tremor || 0), t = o.t || 0;
    const jx = tr * (noise1(t * 23, 3) - 0.5) * 9, jy = tr * (noise1(t * 27, 9) - 0.5) * 9, ja = tr * (noise1(t * 19, 5) - 0.5) * 0.035, a = (rot || 0) + ja;
    let H, K, lx, ly;
    if (fr) { K = 1.25; const curl = [0.46, 0.4, 0.33, 0.24].map(v => v * (1 - 0.5 * re));
        H = { curl, spread: 0.5, tang: 0.5, tcurl: 0.24, fa: 0.05 };
        const ch = b5Chain(B5_FING[2].b[0], B5_FING[2].b[1], 0.5 * 0.05 * (1 + H.spread) + H.fa, B5_FING[2].L, curl[2]), tp = ch[3]; lx = (tp[0] + 6) * K; ly = -tp[1] * K; }
    else { K = 1.36; const g = lerp(0.3, 0.02, re), st = tr * 0.02 * Math.sin(t * 31);
        H = { x: 122 * K, y: 0, s: K, rot: Math.PI / 2, grip: g, grips: [g * 0.7 + st, g * 0.85, g * 1.0 + st, g * 1.25], spread: lerp(0.25, 1.0, re), tang: lerp(0.3, -0.12, re), tcurl: lerp(0.5, 0.2, re), armLen: 120, young: true, t, lx: 0.6, still: true };
        const tp = azhTip(H, 1), d = [tp[0] - AZH_F[1].b[0], tp[1] - AZH_F[1].b[1]], dl = Math.hypot(d[0], d[1]) || 1, ex = tp[0] + d[0] / dl * 8, ey = tp[1] + d[1] / dl * 8; lx = (122 - ey) * K; ly = ex * K; }
    const px = (lx * Math.cos(a) - ly * Math.sin(a)) * s + jx, py = (lx * Math.sin(a) + ly * Math.cos(a)) * s + jy;
    return { fr, re, H, jx, jy, ja, K, tip: [x + (o.flip ? -px : px), y + py] };
}
function pwReachTip(x, y, s, rot, o = {}) { return pwReachGeom(x, y, s, rot, o).tip; }
function pwReachHand(ctx, x, y, s, rot, o = {}) {
    const g = pwReachGeom(x, y, s, rot, o), fr = g.fr, t = o.t || 0, dust = clamp(o.dust ?? (fr ? 0.5 : 0.15)), K = g.K;
    const S = pwDusted(o.skin || (fr ? PW_SKIN_FRIEND : PT_SKIN), dust * (fr ? 0.75 : 0.5)), c = o.sleeve || (fr ? PW_FRIEND.sleeve : PW_SOLDIER.sleeve), aL = o.armLen ?? 640;
    ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1); ctx.translate(g.jx, g.jy); ctx.rotate((rot || 0) + g.ja); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const ls = -1;   // the forearm runs back along -x; the light is on its upper side
    if (fr) {
        pwForearm(ctx, S, -4, -2, 37, -350, 6, 52, ls, dust); pwSleeve(ctx, c, -330, 6, 57, -aL, 10, 66, ls, { roll: true, seed: 23, dust: 0.4 + 0.5 * dust });
        // the hand (the side-view hand rig, turned palm up: the back of the hand lies underneath)
        ctx.save(); ctx.scale(K, -K);
        b5Hand(ctx, Object.assign({ x: 0, y: 0, ang: 0, s: 1, flip: false, skin: S, nails: false }, g.H));
        const parts = b5HandParts(g.H);
        // the hollow of the palm and its creases (we look a little into the open hand)
        ctx.fillStyle = rg(ctx, 86, 22, 4, 60, [[0, col(S.dark, 0.3)], [1, col(S.dark, 0)]]); ctx.beginPath(); ctx.ellipse(86, 16, 56, 16, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = col(S.dark, 0.4); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(52, 30); ctx.quadraticCurveTo(92, 14, 136, 22); ctx.moveTo(40, 22); ctx.quadraticCurveTo(70, 6, 110, 8); ctx.stroke();
        if (dust > 0) { const r = rngFrom(211); for (const p of parts) { if (p.kind === 'seg') for (let k = 0; k < 7; k++) { const u = r(), v = (r() - 0.5) * 1.5, a = Math.atan2(p.b[1] - p.a[1], p.b[0] - p.a[0]); ctx.fillStyle = col(r() < 0.75 ? '#e4dccb' : '#5e574a', (0.2 + 0.4 * r()) * dust); ctx.beginPath(); ctx.arc(lerp(p.a[0], p.b[0], u) - Math.sin(a) * v * p.r0, lerp(p.a[1], p.b[1], u) + Math.cos(a) * v * p.r0, 0.8 + r() * 1.5, 0, TAU); ctx.fill(); } }
            for (let k = 0; k < 70; k++) { const px = 6 + r() * 138, py = -26 + r() * 52; ctx.fillStyle = col(r() < 0.75 ? '#e4dccb' : '#5e574a', (0.18 + 0.36 * r()) * dust); ctx.beginPath(); ctx.arc(px, py, 0.8 + r() * 1.7, 0, TAU); ctx.fill(); } }
        ctx.restore();
        if (o.band !== false) pwWristband(ctx, -36, 0, 76, 0, { t, dust: dust * 0.8, knot: -0.15 });
    } else {
        // the hand first (cut flat at the wrist), then the sleeve: its cuff has slid down to the heel of the hand
        ctx.save(); ctx.beginPath(); ctx.rect(-3, -400, 900, 800); ctx.clip(); azHandBack(ctx, Object.assign({ skin: S }, g.H));
        ctx.save(); ctx.translate(g.H.x, 0); ctx.rotate(Math.PI / 2); ctx.scale(K, K); pwNails(ctx, S, g.H);
        // a straining hand: the tendons stand out on its back; dust in the creases
        ctx.strokeStyle = col(S.dark, 0.1 + 0.16 * g.re); ctx.lineWidth = 2.2; for (const f of AZH_F) { ctx.beginPath(); ctx.moveTo(f.b[0] * 0.35 - 4, 118); ctx.quadraticCurveTo(f.b[0] * 0.8 - 5, 60, f.b[0] - 5, f.b[1] + 12); ctx.stroke(); }
        if (dust > 0) { const r = rngFrom(223); for (let k = 0; k < 90; k++) { const px = -40 + r() * 84, py = 10 + r() * 110; ctx.fillStyle = col(r() < 0.75 ? '#e4dccb' : '#5e574a', (0.2 + 0.36 * r()) * dust); ctx.beginPath(); ctx.arc(px, py, 0.8 + r() * 1.7, 0, TAU); ctx.fill(); } }
        ctx.restore(); ctx.restore();
        if (o.band) { pwForearm(ctx, S, 4, 0, 50, -120, 4, 52, ls, dust); pwWristband(ctx, -40, 0, 104, 0, { t, dust: dust * 0.8 }); pwSleeve(ctx, c, -110, 4, 60, -aL, 22, 78, ls, { roll: true, seed: 29, dust: 0.4 + 0.5 * dust }); }
        else pwSleeve(ctx, c, -6, 0, 56, -aL, 22, 78, ls, { cuff: true, seed: 29, dust: 0.4 + 0.5 * dust });
    }
    ctx.restore();
    return g.tip;
}

// ---------------------------------------------------------------- lab: model sheets
function pwLabBack(ctx, a = {}) { const c0 = a.bg0 || '#b7a480', c1 = a.bg1 || '#6f6048'; ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, c0], [0.62, pwHex(c0, c1, 0.6)], [1, c1]]); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = rg(ctx, 300, 500, 60, 1300, [[0, 'rgba(255,244,214,0.28)'], [1, 'rgba(255,244,214,0)']]); ctx.fillRect(0, 0, W, H); }
PT_LAB.soldier = (ctx, t, a) => { pwLabBack(ctx, a);
    ptSheetFig(ctx, Object.assign({}, PW_SOLDIER, a.p || {}), Object.assign({}, PW_EX[a.ex] || TT_EX[a.ex || 'neutral'] || AZ_EX[a.ex] || {}, a.e || {}), PW_LT[a.lt || 'dust'] || PT_LT[a.lt], 540, a.cy ?? 800, a.s ?? 1.5, t); };
PT_LAB.friend = (ctx, t, a) => { pwLabBack(ctx, a);
    ptSheetFig(ctx, Object.assign({}, PW_FRIEND, a.p || {}), Object.assign({}, PW_EX[a.ex] || TT_EX[a.ex || 'neutral'] || AZ_EX[a.ex] || {}, a.e || {}), PW_LT[a.lt || 'dust'] || PT_LT[a.lt], 540, a.cy ?? 800, a.s ?? 1.5, t); };
// both men waist-up: the friend (screen right, half a head taller, a step behind) with his arm round the soldier's
// shoulders, his hand on the far shoulder; nervous smiles
const PW_DUO = { sol: { x: 318, y: 1300, s: 1.0 }, fri: { x: 800, y: 1246, s: 1.05 } };
function pwDuo(ctx, t, o = {}) {
    const Lt = o.Lt || PW_LT.dust, A = Object.assign({ lean: 0.02 }, PW_DUO.sol, o.sol || {}), B = Object.assign({ lean: -0.025 }, PW_DUO.fri, o.fri || {});
    const es = o.es || Object.assign({}, PW_EX.nervS, { lookX: 0.1, yaw: 0.08, roll: 0.03 });
    const ef = o.ef || Object.assign({}, PW_EX.nervF, { yaw: -0.1, roll: -0.05, lookX: -0.12 });
    // the hand lies over the soldier's far shoulder (his right, screen left); the arm runs behind his neck to the friend's shoulder
    const Gs = st2TorsoPts(PW_SOLDIER, { twist: 0.06 }), Gf = st2TorsoPts(PW_FRIEND, { twist: -0.12 });
    if (A.armR === undefined) A.armR = { hand: [Gs.R.joint[0] + 4, 600], ang: Math.PI / 2 + 0.02, curl: [0.3, 0.35, 0.4, 0.42], tcurl: 0.25, tang: 0.4, bend: o.solBend ?? 0.2 };
    const sh0 = st2Pt(A, Gs.L.sh[0] + 40, Gs.L.sh[1] + 78), lf = o.lift || 0, sh = [sh0[0] + 70 * lf * A.s, sh0[1] - 110 * lf * A.s], to = st2Pt(B, Gf.L.joint[0] + 30, Gf.L.joint[1] + 10), hs = A.s;
    const ho = Object.assign({ press: o.press ?? 0.35, t, to }, o.hand || {});
    pwHandOnShoulder(ctx, sh[0], sh[1], hs, 0.05, Object.assign({}, ho, { pass: 'arm' }));
    stFig(ctx, Object.assign({ P: PW_FRIEND, ex: ef, Lt, t, armL: null, twist: -0.12 }, B));
    stFig(ctx, Object.assign({ P: PW_SOLDIER, ex: es, Lt, t, twist: 0.06 }, A));
    pwHandOnShoulder(ctx, sh[0], sh[1], hs, 0.05, Object.assign({}, ho, { pass: 'hand' }));
    return { sh, hs, to };
}
PT_LAB.duo = (ctx, t, a) => { pwLabBack(ctx, a); pwDuo(ctx, t, Object.assign({ Lt: PW_LT[a.lt || 'dust'] }, a)); };
// the two reaching hands facing each other: the soldier's from the left, the friend's from the right and lower
PT_LAB.reach = (ctx, t, a) => { pwLabBack(ctx, { bg0: '#c9a468', bg1: '#8a6a3c' }); const s = a.s ?? 1.1, gap = a.gap ?? 46, y0 = a.y ?? 900, drop = a.drop ?? 70;
    // place both wrists so that the two middle fingertips are gap px apart round the centre of the frame
    const tf0 = pwReachTip(0, 0, s, a.rotF ?? 0.1, { who: 'friend', flip: true, reach: a.reachF ?? 0 }), ts0 = pwReachTip(0, 0, s, a.rotS ?? 0.07, { who: 'soldier', reach: a.reach ?? 0.8 });
    const tf = pwReachHand(ctx, 540 + gap / 2 - tf0[0], y0 + drop - tf0[1], s, a.rotF ?? 0.1, { who: 'friend', flip: true, reach: a.reachF ?? 0, dust: a.dust ?? 0.6, t });
    const ts = pwReachHand(ctx, 540 - gap / 2 - ts0[0], y0 - ts0[1], s, a.rotS ?? 0.07, { who: 'soldier', reach: a.reach ?? 0.8, tremor: a.tremor ?? 1, t, dust: a.dustS ?? 0.2 });
    if (a.marks) { ctx.fillStyle = '#00e0ff'; for (const p of [tf, ts]) { ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, TAU); ctx.fill(); } } };
// the wristband at four sizes and three states of dust, and the hand on a shoulder close up
PT_LAB.band = (ctx, t, a) => { pwLabBack(ctx, { bg0: '#b99a78', bg1: '#8a6c50' });
    const wrist = (x, y, w, rot, o) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); pwForearm(ctx, PW_SKIN_FRIEND, -w * 1.6, 0, w * 0.56, w * 1.6, 0, w * 0.5, -1, o.dust || 0); ctx.restore(); pwWristband(ctx, x, y, w, rot, Object.assign({ t }, o)); };
    wrist(300, 330, 200, 0.12, {}); wrist(800, 330, 200, -0.2, { dust: a.dust ?? 0.7 });
    wrist(220, 760, 120, 0.5, {}); wrist(560, 760, 60, -0.1, {}); wrist(860, 760, 60, 1.2, { dust: 1 });
    pwHandOnShoulder(ctx, 400, 1400, a.s ?? 1.4, 0, { press: a.press ?? 0.4, t, arm: a.arm ?? -0.55 }); };
PT_LAB.shoulder = (ctx, t, a) => { pwLabBack(ctx, a); const f = { P: PW_SOLDIER, ex: Object.assign({ yaw: 0.12, lookX: 0.3, smile: 0.3, shut: 1, browUp: 0.4, browIn: 0.4 }, a.e || {}), Lt: PW_LT[a.lt || 'dust'], t, x: 380, y: 1250, s: 1.25, armR: null };
    stFig(ctx, f); const G = st2TorsoPts(PW_SOLDIER, {}), sh = st2Pt(f, G.R.sh[0] - 30, G.R.sh[1] + 86); pwHandOnShoulder(ctx, sh[0], sh[1], 1.25, a.rot ?? -0.06, { press: a.press ?? 0.4, t, arm: a.arm ?? -0.6 }); };
