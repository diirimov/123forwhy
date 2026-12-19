// ============================================================================
// COVID-19 · the 2020 city. A real one-point street in perspective (metres, a pinhole camera at eye height), so the
// same street can be shot busy in the morning (S06), at dusk (S02), at night (S04) and empty (S16, the match cut):
//   cvCam / cvP          the camera and projection (X right, Y up, Z away from the lens)
//   cvBlocks             a seeded row of buildings for each side: brick, stucco, stone, glass; shopfronts with awnings,
//                        blade signs and lit interiors; balconies, cornices, rooftop clutter
//   cvStreet             the whole set: sky, distant towers, the closing building, both facades, road, crossing,
//                        sidewalks, trees, lamps, traffic lights, bus stop, bins, bikes; mood = day | dusk | night | empty
//   cvWalkers            seeded pedestrians on both sidewalks and the crossing (planted feet on the crossing)
//   cvPaper, cvBag, cvPigeon   the wind in the empty street
// No brands, flags, landmarks or country-specific signage: generic shop words only.
// ============================================================================
'use strict';
function cvCam(o = {}) { return { f: o.f ?? 1000, cx: o.cx ?? 540, hy: o.hy ?? 820, X: o.X ?? 0, Y: o.Y ?? 1.6 }; }
function cvP(C, X, Y, Z) { return [C.cx + C.f * (X - C.X) / Z, C.hy + C.f * (C.Y - Y) / Z]; }
function cvQuad(ctx, C, pts) { ctx.beginPath(); pts.forEach(([X, Y, Z], i) => { const p = cvP(C, X, Y, Z); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); }
// a rectangle on a facade plane x = X (between depths z0..z1 and heights y0..y1)
function cvWallQ(ctx, C, X, z0, z1, y0, y1) { cvQuad(ctx, C, [[X, y0, z0], [X, y0, z1], [X, y1, z1], [X, y1, z0]]); }
// a rectangle facing the lens (constant Z)
function cvFaceQ(ctx, C, Z, x0, x1, y0, y1) { const a = cvP(C, x0, y1, Z), b = cvP(C, x1, y0, Z); ctx.beginPath(); ctx.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
// text laid on a facade plane (affine fit of the plane at the sign's centre: good for signs a few metres long)
function cvWallText(ctx, C, X, z0, z1, y0, y1, txt, fill, font = 'Inter', wt = 800) {
    if (cvP(C, X, y1, z1)[0] < cvP(C, X, y1, z0)[0]) [z0, z1] = [z1, z0];   // always read left to right on screen
    const p00 = cvP(C, X, y1, z0), p10 = cvP(C, X, y1, z1), p01 = cvP(C, X, y0, z0);
    const w = 1000, h = 260; ctx.save();
    ctx.transform((p10[0] - p00[0]) / w, (p10[1] - p00[1]) / w, (p01[0] - p00[0]) / h, (p01[1] - p00[1]) / h, p00[0], p00[1]);
    ctx.font = `${wt} 190px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(txt).width, k = Math.min(1, 900 / tw);
    ctx.translate(w / 2, h / 2 + 8); ctx.scale(k, 1); ctx.fillStyle = fill; ctx.fillText(txt, 0, 0); ctx.restore();
}
const CV_MOOD = {
    day:   { sky: ['#6ea4d8', '#a8cbe8', '#f6dcb8'], sun: '#ffe2b0', lit: 1.0, shade: '#4a5a80', shadeK: 0.42, warm: 0.16, haze: '#f0d8b8', hazeK: 0.35, road: '#56575e', walk: '#b4aca2', glass: ['#9cc0dc', '#4a6478'], winLit: 0.0, lamps: 0, wet: 0 },
    empty: { sky: ['#8e9cae', '#b4bec8', '#d4d6d6'], sun: '#e4e8ee', lit: 0.86, shade: '#5a6478', shadeK: 0.3, warm: -0.04, haze: '#c8ced4', hazeK: 0.4, road: '#55585e', walk: '#a8a8a6', glass: ['#a8b8c4', '#4a5866'], winLit: 0.06, lamps: 0, wet: 0.25 },
    dusk:  { sky: ['#1c2a4e', '#5a5a86', '#e8906a'], sun: '#ffb27a', lit: 0.62, shade: '#2a2c50', shadeK: 0.5, warm: 0.2, haze: '#d88a72', hazeK: 0.3, road: '#3a3a46', walk: '#6e6a70', glass: ['#6a6a96', '#2a2a44'], winLit: 0.38, lamps: 1, wet: 0.3 },
    night: { sky: ['#04070f', '#0c1428', '#1e2a48'], sun: '#8aa4d8', lit: 0.3, shade: '#0a1020', shadeK: 0.6, warm: 0, haze: '#2a3a5a', hazeK: 0.35, road: '#1e2028', walk: '#3a3c44', glass: ['#2a3450', '#0a0e1a'], winLit: 0.22, lamps: 1, wet: 0.8 },
};
const CV_SHOPS = ['CAFÉ', 'BAKERY', 'BOOKS', 'FLOWERS', 'PHARMACY', 'HAIR', 'DELI', 'SHOES', 'NEWS', 'OPTICIAN', 'MARKET', 'TOYS', 'LAUNDRY', 'GIFTS'];
const CV_FAC = { stucco: ['#e9d9bd', '#d9bfa0', '#c9d1c6', '#e3c4b2', '#d8c8a8', '#b8c4cc', '#e6d0c0'], brick: ['#9a5a44', '#a86a50', '#7e4a3c', '#8a5446'], stone: ['#cfc3ad', '#bdb29c', '#c4b8a4'], glass: ['#5d7480', '#64808e'] };
const CV_AWN = ['#2f6a5a', '#a8342c', '#264a74', '#d0a040', '#6a3a5a', '#3a3a40', '#c86a3a'];
function cvBlocks(side, seed, zFar = 150, zStart = 12) {
    const r = rngFrom(seed), B = []; let z = zStart, i = 0;
    while (z < zFar) { const len = 7 + r() * 9, style = r() < 0.36 ? 'brick' : r() < 0.62 ? 'stucco' : r() < 0.82 ? 'stone' : 'glass', P = CV_FAC[style];
        const floors = style === 'glass' ? 5 + Math.floor(r() * 6) : 3 + Math.floor(r() * 4);
        B.push({ z0: z, z1: z + len, h: 4.4 + floors * 3.2 + (style === 'glass' ? 0 : 0.8), floors, style, col: P[Math.floor(r() * P.length)], trim: r() < 0.5 ? '#f2ece0' : '#e4dccc',
            cols: Math.max(2, Math.round(len / 2.3)), shop: CV_SHOPS[(seed * 3 + i * 5 + (side > 0 ? 7 : 0)) % CV_SHOPS.length], awn: CV_AWN[Math.floor(r() * CV_AWN.length)], awning: r() < 0.7, balc: style !== 'glass' && r() < 0.45,
            seed: Math.floor(r() * 1e6), roof: r(), blade: r() < 0.55 });
        z += len; i++; }
    return B;
}
// one building on side sd (-1 left, +1 right): side wall toward the lens, the facade, its shopfront and windows
function cvBuilding(ctx, C, sd, b, M, t, o) {
    const X = sd * 11, near = b.z0, far = b.z1, r = rngFrom(b.seed), lit = sd > 0 ? 1 : 0;   // the morning sun comes from the left: right facades lit
    const base = mix(b.col, lit ? M.sun : M.shade, lit ? M.warm * 0.6 : M.shadeK), dk = mix(base, '#000000', 0.25);
    const pxW = C.f * 2 / near;   // how many pixels a 2 m window spans at the near end (level of detail)
    // the end wall that faces the lens (visible above shorter neighbours)
    ctx.fillStyle = col(mix(b.col, M.shade, M.shadeK + 0.12)); cvQuad(ctx, C, [[X, 0, near], [X + sd * 14, 0, near], [X + sd * 14, b.h, near], [X, b.h, near]]); ctx.fill();
    // the facade
    cvWallQ(ctx, C, X, near, far, 0, b.h);
    const a = cvP(C, X, b.h, near), g = cvP(C, X, 0, near);
    ctx.fillStyle = lg(ctx, 0, a[1], 0, g[1], [[0, col(mix(base, '#ffffff', 0.06))], [0.75, col(base)], [1, col(dk)]]); ctx.fill();
    if (b.style === 'brick' && pxW > 30) { ctx.save(); cvWallQ(ctx, C, X, near, far, 0, b.h); ctx.clip(); ctx.strokeStyle = col(mix(base, '#000000', 0.3), 0.22); ctx.lineWidth = Math.max(0.6, C.f * 0.02 / near);
        for (let y = 0.25; y < b.h; y += 0.25) { const p = cvP(C, X, y, near), q = cvP(C, X, y, far); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); } ctx.restore(); }
    if (b.style === 'stone') { ctx.strokeStyle = col(mix(base, '#000000', 0.25), 0.3); ctx.lineWidth = Math.max(0.7, C.f * 0.03 / near); for (let y = 4.4; y < b.h; y += 3.2) { const p = cvP(C, X, y, near), q = cvP(C, X, y, far); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); } }
    // upper windows (or a curtain wall)
    if (b.style === 'glass') {
        ctx.save(); cvWallQ(ctx, C, X, near, far, 4.4, b.h - 0.4); ctx.clip(); const p0 = cvP(C, X, b.h, near), p1 = cvP(C, X, 4.4, near);
        ctx.fillStyle = lg(ctx, 0, p0[1], 0, p1[1], [[0, col(M.glass[0])], [1, col(M.glass[1])]]); ctx.fillRect(-2000, -2000, 5000, 5000);
        for (let k = 0; k < 6; k++) { const zz = lerp(near, far, (k + 0.3) / 6); ctx.fillStyle = col(M.sky[2], 0.12); cvWallQ(ctx, C, X, zz, zz + 0.6, 4.4, b.h); ctx.fill(); }   // sky streaks
        ctx.strokeStyle = col('#dfe4e6', 0.7); ctx.lineWidth = Math.max(0.6, C.f * 0.06 / near);
        for (let y = 4.4; y < b.h; y += 3.2) { const p = cvP(C, X, y, near), q = cvP(C, X, y, far); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
        for (let zz = near; zz < far; zz += 1.6) { const p = cvP(C, X, 4.4, zz), q = cvP(C, X, b.h, zz); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
        if (M.winLit > 0) for (let f = 0; f < b.floors; f++) for (let zz = near; zz < far - 1.6; zz += 1.6) if (r() < M.winLit * 1.4) { ctx.fillStyle = col('#ffd890', 0.55); cvWallQ(ctx, C, X, zz + 0.1, zz + 1.5, 4.6 + f * 3.2, 7.2 + f * 3.2); ctx.fill(); }
        ctx.restore();
    } else {
        const len = far - near, cw = len / b.cols;
        for (let f = 0; f < b.floors; f++) for (let c = 0; c < b.cols; c++) {
            const z0 = near + c * cw + cw * 0.22, z1 = near + (c + 1) * cw - cw * 0.22, y0 = 5.2 + f * 3.2, y1 = y0 + 1.95, wpx = C.f * (z1 - z0) / z0 * 6;   // (wpx ~ apparent size)
            const litW = r() < M.winLit, curtain = r(), plant = r() < 0.18;
            if (b.balc && f < b.floors - 1 && c % 2 === 0 && pxW > 40) {   // a small balcony: slab and railing projecting 0.9 m
                ctx.fillStyle = col(mix(base, '#000000', 0.35)); cvQuad(ctx, C, [[X, y0 - 0.15, z0 - 0.2], [X - sd * 0.9, y0 - 0.15, z0 - 0.2], [X - sd * 0.9, y0 - 0.15, z1 + 0.2], [X, y0 - 0.15, z1 + 0.2]]); ctx.fill(); }
            // frame, glass, sill
            ctx.fillStyle = col(mix(b.trim, M.shade, lit ? 0.05 : M.shadeK * 0.7)); cvWallQ(ctx, C, X, z0 - 0.12, z1 + 0.12, y0 - 0.12, y1 + 0.12); ctx.fill();
            cvWallQ(ctx, C, X, z0, z1, y0, y1); const q0 = cvP(C, X, y1, z0), q1 = cvP(C, X, y0, z0);
            if (litW) ctx.fillStyle = lg(ctx, 0, q0[1], 0, q1[1], [[0, '#ffe2a8'], [1, '#d89a50']]);
            else ctx.fillStyle = lg(ctx, q0[0], q0[1], q1[0] + (sd < 0 ? 30 : -30), q1[1], [[0, col(M.glass[0])], [0.55, col(M.glass[1])], [1, col(mix(M.glass[1], '#000000', 0.3))]]);
            ctx.fill();
            if (pxW > 26) {
                if (curtain < 0.45) { ctx.fillStyle = col(litW ? '#f6d8a0' : '#e8e0d0', litW ? 0.8 : 0.55); cvWallQ(ctx, C, X, z0, lerp(z0, z1, 0.32), y0, y1); ctx.fill(); }
                else if (curtain < 0.6) { ctx.fillStyle = col('#e8e0d0', 0.5); cvWallQ(ctx, C, X, z0, z1, lerp(y0, y1, 0.6), y1); ctx.fill(); }   // a half blind
                ctx.strokeStyle = col(b.trim, 0.85); ctx.lineWidth = Math.max(0.6, C.f * 0.05 / z0); const m0 = cvP(C, X, y0, (z0 + z1) / 2), m1 = cvP(C, X, y1, (z0 + z1) / 2); ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.lineTo(m1[0], m1[1]); ctx.stroke();
                if (!litW) { ctx.fillStyle = col('#ffffff', 0.13); cvQuad(ctx, C, [[X, y1, z0 + 0.1], [X, y1, z0 + 0.35], [X, y0, lerp(z0, z1, 0.75)], [X, y0, lerp(z0, z1, 0.5)]]); ctx.fill(); }   // a diagonal glint
                if (plant) { const pp = cvP(C, X - sd * 0.15, y0 + 0.1, (z0 + z1) / 2), ps = C.f / z0; ctx.fillStyle = '#4a7a3a'; for (let k = 0; k < 5; k++) { ellipse(ctx, pp[0] + (k - 2) * ps * 0.1, pp[1] - ps * 0.12 - (k % 2) * ps * 0.06, ps * 0.09, ps * 0.07); ctx.fill(); } ctx.fillStyle = '#b8603e'; ctx.fillRect(pp[0] - ps * 0.12, pp[1] - ps * 0.08, ps * 0.24, ps * 0.1); }
                if (b.balc && f < b.floors - 1 && c % 2 === 0 && pxW > 40) { ctx.strokeStyle = col('#2a2a30', 0.85); ctx.lineWidth = Math.max(0.8, C.f * 0.03 / z0);
                    for (let k = 0; k <= 6; k++) { const zz = lerp(z0 - 0.2, z1 + 0.2, k / 6), p = cvP(C, X - sd * 0.9, y0 - 0.15, zz), q = cvP(C, X - sd * 0.9, y0 + 0.9, zz); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
                    const p = cvP(C, X - sd * 0.9, y0 + 0.9, z0 - 0.2), q = cvP(C, X - sd * 0.9, y0 + 0.9, z1 + 0.2); ctx.lineWidth *= 1.6; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
            }
            // sill and the grime streak below it
            ctx.fillStyle = col(mix(b.trim, '#000000', lit ? 0.05 : 0.3)); cvWallQ(ctx, C, X, z0 - 0.2, z1 + 0.2, y0 - 0.22, y0 - 0.08); ctx.fill();
            if (pxW > 30) { ctx.fillStyle = col('#000000', 0.06); cvWallQ(ctx, C, X, z0, z1, y0 - 1.1, y0 - 0.22); ctx.fill(); }
        }
    }
    // cornice and floor band
    ctx.fillStyle = col(mix(b.trim, lit ? M.sun : M.shade, lit ? 0.1 : M.shadeK)); cvWallQ(ctx, C, X, near, far, b.h - 0.5, b.h); ctx.fill();
    ctx.fillStyle = col('#000000', 0.18); cvWallQ(ctx, C, X, near, far, b.h - 0.75, b.h - 0.5); ctx.fill();
    ctx.fillStyle = col(mix(base, '#000000', 0.2)); cvWallQ(ctx, C, X, near, far, 4.2, 4.55); ctx.fill();
    // rooftop clutter against the sky (aerials, a water tank, AC boxes)
    if (b.roof > 0.5) { const z = lerp(near, far, 0.3 + b.roof * 0.3), p = cvP(C, X + sd * 3, b.h, z), s = C.f / z; ctx.fillStyle = col(mix(M.shade, '#000000', 0.4), 0.9);
        if (b.roof > 0.8) { ctx.fillRect(p[0] - s * 1.0, p[1] - s * 2.2, s * 2.0, s * 2.2); ctx.fillRect(p[0] - s * 1.1, p[1] - s * 2.4, s * 2.2, s * 0.25); } else { ctx.fillRect(p[0] - s * 0.04, p[1] - s * 3.4, s * 0.08, s * 3.4); ctx.fillRect(p[0] - s * 0.7, p[1] - s * 2.8, s * 1.4, s * 0.06); ctx.fillRect(p[0] - s * 0.5, p[1] - s * 2.2, s * 1.0, s * 0.05); } }
    cvShopfront(ctx, C, sd, b, M, t, o, base);
}
// a shop interior seen through its window: a back wall 4 m in, shelves of goods, a floor, pendant lamps; cafés and
// bakeries get a counter and customers. Drawn in the street's perspective, so it moves with real parallax.
function cvInterior(ctx, C, sd, b, M, t, zA, zD, pxW) {
    const X = sd * 11, Xi = X + sd * 4, r = rngFrom(b.seed + 3), warm = M.lamps || M.winLit > 0.2 ? 1 : 0.7, food = ['CAFÉ', 'BAKERY', 'DELI', 'MARKET'].includes(b.shop);
    const wall = mix(['#d8c0a0', '#c8b8a0', '#e0ccb0', '#b8a890'][b.seed % 4], '#6a4a32', 0.25);
    ctx.fillStyle = col(mix(wall, M.shade, 0.25)); cvWallQ(ctx, C, Xi, zA - 1, zD + 1, 0, 3.6); ctx.fill();
    ctx.fillStyle = col(mix('#6a4a32', M.shade, 0.35)); cvQuad(ctx, C, [[X, 0, zA - 1], [Xi, 0, zA - 1], [Xi, 0, zD + 1], [X, 0, zD + 1]]); ctx.fill();
    ctx.fillStyle = col(mix('#f2e6d0', M.shade, 0.3)); cvQuad(ctx, C, [[X, 3.4, zA - 1], [Xi, 3.4, zA - 1], [Xi, 3.4, zD + 1], [X, 3.4, zD + 1]]); ctx.fill();
    // shelves along the back wall with goods
    const goods = b.shop === 'BOOKS' ? ['#8a2a24', '#2a4a7a', '#c8a050', '#3a6a4a', '#e8e0d0', '#5a3a6a'] : b.shop === 'FLOWERS' ? ['#e85a7a', '#f2c84a', '#e8e0f0', '#c84a8a', '#f28a4a'] : food ? ['#c88a4a', '#e8c080', '#a8642c', '#f2e0b8', '#8a4a24'] : ['#c84a3a', '#3a6aa8', '#e8c050', '#4a8a5a', '#e8e0d0'];
    for (let k = 0; k < 4; k++) { const y = 0.7 + k * 0.62; ctx.fillStyle = col(mix('#8a6a4a', M.shade, 0.3)); cvWallQ(ctx, C, Xi - sd * 0.02, zA - 0.6, zD + 0.6, y - 0.05, y); ctx.fill();
        if (pxW > 40) for (let zz = zA - 0.5; zz < zD + 0.5; zz += 0.16 + r() * 0.12) { if (r() < 0.12) continue; const h = 0.18 + r() * 0.3; ctx.fillStyle = col(mix(goods[Math.floor(r() * goods.length)], M.shade, 0.25)); cvWallQ(ctx, C, Xi - sd * 0.03, zz, zz + 0.1 + r() * 0.06, y, y + h); ctx.fill(); }
        else { ctx.fillStyle = col(mix(goods[k % goods.length], M.shade, 0.35), 0.7); cvWallQ(ctx, C, Xi - sd * 0.03, zA - 0.5, zD + 0.5, y, y + 0.32); ctx.fill(); } }
    if (food) {   // the counter, a glass case of pastries, and customers on stools
        const cx0 = X + sd * 2.3, cx1 = X + sd * 2.9; ctx.fillStyle = col(mix('#5a3a24', M.shade, 0.25)); cvQuad(ctx, C, [[cx0, 0, zA], [cx0, 1.05, zA], [cx0, 1.05, zD], [cx0, 0, zD]]); ctx.fill();
        ctx.fillStyle = col(mix('#e8dcc8', M.shade, 0.2)); cvQuad(ctx, C, [[cx0, 1.05, zA], [cx1, 1.05, zA], [cx1, 1.05, zD], [cx0, 1.05, zD]]); ctx.fill();
        if (pxW > 40) { ctx.fillStyle = col('#d8eef4', 0.25); cvQuad(ctx, C, [[cx0, 1.05, zA + 0.4], [cx0, 1.5, zA + 0.4], [cx0, 1.5, lerp(zA, zD, 0.5)], [cx0, 1.05, lerp(zA, zD, 0.5)]]); ctx.fill();
            for (let zz = zA + 0.5; zz < lerp(zA, zD, 0.5); zz += 0.22) { const p = cvP(C, cx0 + sd * 0.2, 1.12, zz), q = C.f / zz; ctx.fillStyle = col(mix('#c8823a', M.shade, 0.2)); ellipse(ctx, p[0], p[1], q * 0.08, q * 0.05); ctx.fill(); } }
        // customers: seated busts at the window bar (backs half turned), each a different colour
        if (pxW > 30) for (let k = 0; k < 3; k++) { if (r() < 0.3) continue; const zz = lerp(zA + 0.6, zD - 0.6, (k + 0.5) / 3), p = cvP(C, X + sd * 1.2, 1.15, zz), q = C.f / zz, sk = ['#e6bf9a', '#c48a62', '#8a5a3c', '#f0caa8'][Math.floor(r() * 4)], hc = ['#2a1c12', '#4a2c18', '#8a6240', '#1a120c'][Math.floor(r() * 4)];
            const bob = Math.sin(t * 2.2 + k * 2) * q * 0.01; ctx.fillStyle = col(mix(CV_CLOTH[Math.floor(r() * CV_CLOTH.length)], M.shade, 0.2)); ctx.beginPath(); ctx.ellipse(p[0], p[1] + q * 0.12, q * 0.22, q * 0.3, 0, Math.PI, 0); ctx.fill();
            ctx.fillStyle = sk; ellipse(ctx, p[0], p[1] - q * 0.22 + bob, q * 0.1, q * 0.12); ctx.fill(); ctx.fillStyle = hc; ellipse(ctx, p[0] + sd * q * 0.02, p[1] - q * 0.27 + bob, q * 0.105, q * 0.085); ctx.fill(); }
    }
    // pendant lamps: warm domes with a glow pool on the ceiling
    for (let zz = zA + 0.6; zz < zD; zz += 1.4) { const p = cvP(C, X + sd * 1.6, 2.7, zz), q = C.f / zz; ctx.strokeStyle = col('#1a1a1e', 0.6); ctx.lineWidth = Math.max(0.5, q * 0.01); ctx.beginPath(); ctx.moveTo(p[0], p[1] - q * 0.7); ctx.lineTo(p[0], p[1]); ctx.stroke();
        ctx.fillStyle = col('#2a2420'); ctx.beginPath(); ctx.ellipse(p[0], p[1], q * 0.16, q * 0.12, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = col('#fff0c8', 0.95); ellipse(ctx, p[0], p[1], q * 0.12, q * 0.025); ctx.fill(); glow(ctx, p[0], p[1] + q * 0.1, q * 0.9, '#ffd8a0', 0.3 * warm); }
    ctx.fillStyle = col('#ffd8a0', 0.1 * warm); ctx.fillRect(-2000, -2000, 5000, 5000);
}
function cvShopfront(ctx, C, sd, b, M, t, o, base) {
    const X = sd * 11, near = b.z0, far = b.z1, pxW = C.f * 2 / near, shut = o.shutters ?? 0, lit = sd > 0;
    const zA = near + 0.6, zB = far - 0.6, zD = lerp(zA, zB, 0.78);
    // pilasters / the base course
    ctx.fillStyle = col(mix(base, '#000000', 0.2)); cvWallQ(ctx, C, X, near, near + 0.6, 0, 4.2); ctx.fill(); cvWallQ(ctx, C, X, far - 0.6, far, 0, 4.2); ctx.fill();
    // the sign band
    ctx.fillStyle = col(mix(b.awn, '#000000', lit ? 0.12 : 0.35)); cvWallQ(ctx, C, X, zA, zB, 3.4, 4.15); ctx.fill();
    if (pxW > 22) cvWallText(ctx, C, X - sd * 0.01, zA + 0.3, zB - 0.3, 3.45, 4.1, b.shop, col('#f6eedc', 0.95));
    // the window: a lit interior seen through glass (shelves, a counter, warm light), a door at the far end
    cvWallQ(ctx, C, X, zA, zB, 0.45, 3.3); const g0 = cvP(C, X, 3.3, zA), g1 = cvP(C, X, 0.45, zA);
    ctx.fillStyle = lg(ctx, 0, g0[1], 0, g1[1], [[0, col(mix('#6a4a32', M.shade, 0.3))], [1, col(mix('#2a1c14', M.shade, 0.3))]]); ctx.fill();
    if (pxW > 18) { ctx.save(); cvWallQ(ctx, C, X, zA, zB, 0.45, 3.3); ctx.clip(); cvInterior(ctx, C, sd, b, M, t, zA, zD, pxW);
        // reflections: the opposite side of the street (a vertical smear of sky and facade colour) and a sheen
        ctx.fillStyle = lg(ctx, g0[0], g0[1], g0[0] + sd * -80, g1[1], [[0, col(M.sky[1], 0.3)], [0.5, col('#ffffff', 0.06)], [1, col(M.sky[2], 0.14)]]); ctx.fillRect(-2000, -2000, 5000, 5000);
        for (let k = 0; k < 3; k++) { const zz = lerp(zA, zB, 0.15 + k * 0.3); ctx.fillStyle = col('#ffffff', 0.09); cvQuad(ctx, C, [[X, 3.3, zz], [X, 3.3, zz + 0.4], [X, 0.45, zz + 1.2], [X, 0.45, zz + 0.8]]); ctx.fill(); }
        ctx.restore(); }
    // mullions and the door
    ctx.strokeStyle = col('#1a1a1e', 0.85); ctx.lineWidth = Math.max(0.8, C.f * 0.06 / near);
    cvWallQ(ctx, C, X, zA, zB, 0.45, 3.3); ctx.stroke();
    const m0 = cvP(C, X, 0, zD), m1 = cvP(C, X, 3.3, zD); ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.lineTo(m1[0], m1[1]); ctx.stroke();
    ctx.fillStyle = col('#1e1e22', 0.6); cvWallQ(ctx, C, X, zD + 0.1, zB - 0.1, 0, 2.5); ctx.fill();
    // the shutter, pulled down over the whole shopfront when the city closes
    if (shut > 0) { const yb = lerp(3.3, 0, shut); ctx.save(); cvWallQ(ctx, C, X - sd * 0.02, zA - 0.1, zB + 0.1, yb, 3.35); const s0 = cvP(C, X, 3.35, zA), s1 = cvP(C, X, yb, zA);
        ctx.fillStyle = lg(ctx, 0, s0[1], 0, s1[1], [[0, col(mix('#9aa0a6', M.shade, 0.3))], [1, col(mix('#70767c', M.shade, 0.3))]]); ctx.fill(); ctx.clip();
        ctx.strokeStyle = col('#30343a', 0.45); ctx.lineWidth = Math.max(0.6, C.f * 0.02 / near); for (let y = yb; y < 3.35; y += 0.09) { const p = cvP(C, X, y, zA - 0.1), q = cvP(C, X, y, zB + 0.1); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
        ctx.restore(); ctx.fillStyle = col('#2a2c30'); cvWallQ(ctx, C, X - sd * 0.03, zA - 0.1, zB + 0.1, yb - 0.08, yb + 0.04); ctx.fill(); }
    // the awning: a striped canvas sloping out over the sidewalk, valance with scallops
    if (b.awning && pxW > 8) { const out = 1.5, yT = 3.35, yF = 2.75, A = b.awn;
        cvQuad(ctx, C, [[X, yT, zA], [X - sd * out, yF, zA], [X - sd * out, yF, zB], [X, yT, zB]]); ctx.fillStyle = col(mix(A, lit ? M.sun : M.shade, lit ? 0.15 : M.shadeK * 0.9)); ctx.fill();
        if (pxW > 20) { ctx.save(); ctx.clip(); const n = Math.round((zB - zA) / 0.45); for (let k = 0; k < n; k += 2) { ctx.fillStyle = col('#f4ecdc', lit ? 0.75 : 0.45); const za = lerp(zA, zB, k / n), zb = lerp(zA, zB, (k + 1) / n); cvQuad(ctx, C, [[X, yT, za], [X - sd * out, yF, za], [X - sd * out, yF, zb], [X, yT, zb]]); ctx.fill(); } ctx.restore(); }
        ctx.fillStyle = col(mix(A, '#000000', lit ? 0.15 : 0.4)); cvWallQ(ctx, C, X - sd * out, zA, zB, yF - 0.28, yF); ctx.fill();
        if (pxW > 14) cvWallText(ctx, C, X - sd * out - sd * 0.01, zA + 0.5, zB - 0.5, yF - 0.26, yF - 0.02, b.shop, col('#f6eedc', 0.8)); }
    // a blade sign facing the lens (readable)
    if (b.blade && pxW > 10) { const z = near + 0.9, x0 = X - sd * 0.15, x1 = X - sd * 1.15; const p = cvP(C, Math.min(x0, x1), 4.0, z), q = cvP(C, Math.max(x0, x1), 3.35, z), w = q[0] - p[0], h = q[1] - p[1];
        ctx.fillStyle = '#2a2a2e'; ctx.fillRect(Math.min(p[0], q[0]) - w * 0.05, p[1] - h * 0.25, w * 1.1, h * 0.08);
        ctx.fillStyle = col(mix(b.awn, '#000000', 0.15)); ctx.beginPath(); ctx.roundRect(p[0], p[1], w, h, h * 0.12); ctx.fill(); ctx.strokeStyle = col('#f2e8d4', 0.8); ctx.lineWidth = Math.max(0.6, h * 0.05); ctx.stroke();
        if (b.shop === 'PHARMACY') { ctx.fillStyle = '#3ab06a'; const cx = p[0] + w / 2, cy = p[1] + h / 2, u = h * 0.18; ctx.fillRect(cx - u * 0.5, cy - u * 1.5, u, u * 3); ctx.fillRect(cx - u * 1.5, cy - u * 0.5, u * 3, u); }
        else { ctx.fillStyle = '#f6eedc'; ctx.font = `800 ${Math.max(4, h * 0.32)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(b.shop).width; ctx.save(); ctx.translate(p[0] + w / 2, p[1] + h / 2); ctx.scale(Math.min(1, w * 0.86 / tw), 1); ctx.fillText(b.shop, 0, 0); ctx.restore(); } }
}
// ---------------------------------------------------------------- street furniture (all face the lens)
function cvTree(ctx, C, X, Z, M, t, seed, wind = 1) {
    const [x, y] = cvP(C, X, 0, Z), s = C.f / Z, r = rngFrom(seed), sw = (Math.sin(t * 1.3 + seed) * 0.5 + fbm(t * 0.6, seed) - 0.5) * wind;
    ctx.fillStyle = col(mix('#3a2a20', M.shade, 0.3)); ctx.beginPath(); ctx.moveTo(x - s * 0.12, y); ctx.lineTo(x - s * 0.08, y - s * 3.2); ctx.lineTo(x + s * 0.08, y - s * 3.2); ctx.lineTo(x + s * 0.12, y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(mix('#3a2a20', M.shade, 0.3)); ctx.lineCap = 'round'; for (const [dx, dy, w] of [[-0.9, -4.6, 0.07], [0.8, -4.9, 0.07], [0.1, -5.4, 0.06]]) { ctx.lineWidth = s * w; ctx.beginPath(); ctx.moveTo(x, y - s * 3.1); ctx.quadraticCurveTo(x + s * dx * 0.3, y - s * 4, x + s * (dx + sw * 0.15), y + s * dy); ctx.stroke(); }
    const L = M.lamps ? 0.45 : 1, leaf = ['#4a7a3a', '#5a8a42', '#3a6a34', '#6a9a4a'];
    for (let k = 0; k < 26; k++) { const a = r() * TAU, d = Math.sqrt(r()), px = x + Math.cos(a) * d * s * 1.7 + sw * s * 0.2 * (1 - d * 0.3), py = y - s * 5.0 + Math.sin(a) * d * s * 1.4, rr = s * (0.45 + r() * 0.35);
        const litK = clamp(0.5 - Math.cos(a) * 0.5 * (M === CV_MOOD.day ? 1 : 0.2) - Math.sin(a) * 0.3);
        ctx.fillStyle = col(mix(mix(leaf[k % 4], M.shade, 0.35 * L + (1 - litK) * 0.25), M.sun, litK * 0.22 * (M.lamps ? 0.2 : 1))); ellipse(ctx, px, py, rr, rr * 0.86); ctx.fill(); }
    // the tree pit
    ctx.fillStyle = col('#2a2420', 0.6); ellipse(ctx, x, y + s * 0.02, s * 0.6, s * 0.1); ctx.fill();
}
function cvLamp(ctx, C, X, Z, M, sd) {   // a modern street light: grey pole, an arm out over the road, an LED head
    const [x, y] = cvP(C, X, 0, Z), s = C.f / Z, top = y - s * 7.5, hx = x - sd * s * 1.6;
    ctx.strokeStyle = col(mix('#5a6068', M.shade, 0.4)); ctx.lineCap = 'round'; ctx.lineWidth = s * 0.16; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, top); ctx.stroke();
    ctx.lineWidth = s * 0.09; ctx.beginPath(); ctx.moveTo(x, top + s * 0.2); ctx.quadraticCurveTo(x, top - s * 0.3, hx, top - s * 0.2); ctx.stroke();
    ctx.fillStyle = col('#3a3e44'); ctx.beginPath(); ctx.roundRect(hx - s * 0.45, top - s * 0.3, s * 0.9, s * 0.2, s * 0.06); ctx.fill();
    if (M.lamps) { ctx.fillStyle = 'rgba(255,236,200,0.95)'; ctx.fillRect(hx - s * 0.38, top - s * 0.12, s * 0.76, s * 0.06); }
    return [hx, top - s * 0.08, s];
}
function cvTrafficLight(ctx, C, X, Z, M, t, phase, sd) {   // a signal head facing the lens and a pedestrian signal
    const [x, y] = cvP(C, X, 0, Z), s = C.f / Z, top = y - s * 3.6;
    ctx.fillStyle = col(mix('#3a3e44', M.shade, 0.3)); ctx.fillRect(x - s * 0.06, top, s * 0.12, y - top);
    ctx.fillStyle = '#1e2024'; ctx.beginPath(); ctx.roundRect(x - s * 0.2, top - s * 0.95, s * 0.4, s * 1.05, s * 0.06); ctx.fill();
    const on = phase;   // 0 red, 1 amber, 2 green
    [['#ff3a2a', 0], ['#ffb020', 1], ['#3ae07a', 2]].forEach(([c, k], i) => { const cy = top - s * 0.78 + i * s * 0.32; ctx.fillStyle = k === on ? c : col(mix(c, '#000000', 0.75)); ellipse(ctx, x, cy, s * 0.12, s * 0.12); ctx.fill();
        if (k === on) glow(ctx, x, cy, s * 0.7, c, 0.5); ctx.fillStyle = '#1e2024'; ctx.fillRect(x - s * 0.16, cy - s * 0.15, s * 0.32, s * 0.04); });
    // the pedestrian head below: a walking figure (green) or a raised hand (red)
    const py = top + s * 0.6; ctx.fillStyle = '#1e2024'; ctx.fillRect(x - s * 0.16, py, s * 0.32, s * 0.36);
    ctx.fillStyle = on === 2 ? '#e8f4ff' : '#ff7a3a'; if (on === 2) { ellipse(ctx, x, py + s * 0.08, s * 0.03, s * 0.03); ctx.fill(); ctx.strokeStyle = '#e8f4ff'; ctx.lineWidth = s * 0.025; ctx.beginPath(); ctx.moveTo(x, py + s * 0.12); ctx.lineTo(x, py + s * 0.22); ctx.lineTo(x - s * 0.05, py + s * 0.31); ctx.moveTo(x, py + s * 0.22); ctx.lineTo(x + s * 0.05, py + s * 0.3); ctx.moveTo(x - s * 0.05, py + s * 0.17); ctx.lineTo(x + s * 0.05, py + s * 0.15); ctx.stroke(); }
    else { ctx.beginPath(); ctx.roundRect(x - s * 0.05, py + s * 0.1, s * 0.1, s * 0.18, s * 0.03); ctx.fill(); }
}
function cvBusStop(ctx, C, X, Z, M, sd) {   // a glass shelter with a roof, a bench and an advert panel (abstract poster)
    const near = Z, far = Z + 4, Xb = X + sd * 0.1, Xf = X - sd * 1.4;
    ctx.fillStyle = col(mix('#ffffff', M.sky[1], 0.5), 0.18); cvWallQ(ctx, C, Xb, near, far, 0.1, 2.4); ctx.fill();
    ctx.fillStyle = col(mix('#3a3e44', M.shade, 0.3)); cvQuad(ctx, C, [[Xb, 2.45, near], [Xf, 2.45, near], [Xf, 2.45, far], [Xb, 2.45, far]]); ctx.fill(); cvQuad(ctx, C, [[Xb, 2.45, near], [Xf, 2.45, near], [Xf, 2.6, near], [Xb, 2.6, near]]); ctx.fill();
    ctx.fillStyle = col(mix('#3a3e44', M.shade, 0.3)); for (const [xx, zz] of [[Xf, near], [Xf, far]]) { const p = cvP(C, xx, 0, zz), q = cvP(C, xx, 2.45, zz); ctx.fillRect(p[0] - C.f * 0.03 / zz, q[1], C.f * 0.06 / zz, p[1] - q[1]); }
    // the end panel faces the lens: an abstract poster (a sunrise over hills)
    const a = cvP(C, Xb, 2.2, near), b = cvP(C, Xb + (Xf - Xb) * 0.9, 0.5, near); const x0 = Math.min(a[0], b[0]), w = Math.abs(b[0] - a[0]), h = b[1] - a[1];
    ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#f6c870'], [0.6, '#e8805a'], [1, '#5a8a6a']]); ctx.fillRect(x0, a[1], w, h);
    ctx.fillStyle = col('#fff0c8', 0.9); ellipse(ctx, x0 + w * 0.5, a[1] + h * 0.45, w * 0.16, w * 0.16); ctx.fill(); ctx.fillStyle = '#3a6a4a'; ctx.beginPath(); ctx.moveTo(x0, b[1]); ctx.quadraticCurveTo(x0 + w * 0.3, a[1] + h * 0.5, x0 + w * 0.6, a[1] + h * 0.7); ctx.quadraticCurveTo(x0 + w * 0.8, a[1] + h * 0.6, x0 + w, a[1] + h * 0.72); ctx.lineTo(x0 + w, b[1]); ctx.fill();
    ctx.strokeStyle = col('#2a2e34'); ctx.lineWidth = Math.max(1, C.f * 0.04 / near); ctx.strokeRect(x0, a[1], w, h);
    ctx.fillStyle = col(mix('#6a4a32', M.shade, 0.3)); cvQuad(ctx, C, [[Xb, 0.48, near + 0.6], [Xb - sd * 0.45, 0.48, near + 0.6], [Xb - sd * 0.45, 0.48, far - 0.6], [Xb, 0.48, far - 0.6]]); ctx.fill();
}
function cvBin(ctx, C, X, Z, M) { const [x, y] = cvP(C, X, 0, Z), s = C.f / Z; ctx.fillStyle = col(mix('#2a5a4a', M.shade, 0.35)); ctx.beginPath(); ctx.roundRect(x - s * 0.28, y - s * 0.95, s * 0.56, s * 0.95, s * 0.06); ctx.fill(); ctx.fillStyle = col('#000000', 0.3); ctx.fillRect(x - s * 0.2, y - s * 0.82, s * 0.4, s * 0.08); ctx.fillStyle = col(mix('#3a6a5a', M.shade, 0.3)); ctx.fillRect(x - s * 0.3, y - s * 1.0, s * 0.6, s * 0.08); }
function cvBench(ctx, C, X, Z, M) { const [x, y] = cvP(C, X, 0, Z), s = C.f / Z, w = s * 0.9; ctx.fillStyle = col(mix('#8a5a3a', M.shade, 0.35)); for (let k = 0; k < 3; k++) ctx.fillRect(x - w, y - s * (0.46 + k * 0.14), w * 2, s * 0.08); ctx.fillStyle = col('#2a2a2e'); ctx.fillRect(x - w * 0.9, y - s * 0.46, s * 0.06, s * 0.46); ctx.fillRect(x + w * 0.9 - s * 0.06, y - s * 0.46, s * 0.06, s * 0.46); }
function cvBikes(ctx, C, X, Z, M, n = 3) { for (let k = 0; k < n; k++) { const [x, y] = cvP(C, X, 0, Z + k * 0.7), s = C.f / (Z + k * 0.7), c = ['#c8342c', '#2a5a8a', '#e8c050', '#3a3a40'][k % 4];
    ctx.strokeStyle = col('#1a1a1e', 0.9); ctx.lineWidth = s * 0.03; for (const dx of [-0.42, 0.42]) { ctx.beginPath(); ctx.arc(x + dx * s, y - s * 0.34, s * 0.33, 0, TAU); ctx.stroke(); }
    ctx.strokeStyle = col(mix(c, M.shade, 0.3)); ctx.lineWidth = s * 0.045; ctx.beginPath(); ctx.moveTo(x - 0.42 * s, y - 0.34 * s); ctx.lineTo(x - 0.05 * s, y - 0.74 * s); ctx.lineTo(x + 0.32 * s, y - 0.72 * s); ctx.lineTo(x + 0.42 * s, y - 0.34 * s); ctx.moveTo(x - 0.05 * s, y - 0.74 * s); ctx.lineTo(x + 0.02 * s, y - 0.34 * s); ctx.lineTo(x - 0.42 * s, y - 0.34 * s); ctx.stroke(); } }
// ---------------------------------------------------------------- the wind in the empty city
function cvPaper(ctx, x, y, s, t, seed, c = '#ece6da') {   // a newspaper sheet tumbling: folded, columns of text, rotating
    const r = rngFrom(seed), rot = t * (2 + r() * 2) * (r() < 0.5 ? 1 : -1) + seed, fold = 0.5 + 0.45 * Math.sin(t * 5 + seed);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s * (0.35 + 0.65 * Math.abs(Math.sin(t * 3 + seed))));
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-60, -40); ctx.lineTo(0, -40 + fold * 8); ctx.lineTo(60, -40); ctx.lineTo(60, 40); ctx.lineTo(0, 40 - fold * 8); ctx.lineTo(-60, 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col('#000000', 0.12); ctx.beginPath(); ctx.moveTo(0, -40 + fold * 8); ctx.lineTo(60, -40); ctx.lineTo(60, 40); ctx.lineTo(0, 40 - fold * 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col('#2a2a2e', 0.55); ctx.fillRect(-52, -32, 46, 9); for (let k = 0; k < 7; k++) { ctx.fillRect(-52, -16 + k * 7, 20, 2.4); ctx.fillRect(-28, -16 + k * 7, 20, 2.4); ctx.fillRect(8, -30 + k * 9, 44, 2.4); }
    ctx.restore();
}
function cvBag(ctx, x, y, s, t, seed) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2 + seed) * 0.6); ctx.scale(s, s * (0.8 + 0.2 * Math.sin(t * 6 + seed)));
    ctx.fillStyle = 'rgba(236,240,244,0.75)'; ctx.beginPath(); ctx.moveTo(-30, -40); ctx.quadraticCurveTo(-46, 10, -20, 40); ctx.quadraticCurveTo(10, 50, 30, 30); ctx.quadraticCurveTo(46, -10, 30, -40); ctx.quadraticCurveTo(20, -20, 10, -46); ctx.quadraticCurveTo(0, -30, -10, -46); ctx.quadraticCurveTo(-18, -24, -30, -40); ctx.fill(); ctx.strokeStyle = 'rgba(160,170,180,0.6)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
function cvPigeon(ctx, x, y, s, t, seed, M) {   // a city pigeon pecking (head bob on its own rhythm)
    const r = rngFrom(seed), peck = Math.max(0, Math.sin(t * (3 + r() * 2) + seed * 3)) ** 6, d = r() < 0.5 ? 1 : -1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * d, s);
    ctx.fillStyle = col(mix('#7a7e88', M.shade, 0.2)); ellipse(ctx, 0, -18, 26, 15, -0.15); ctx.fill(); ctx.fillStyle = col(mix('#5a5e68', M.shade, 0.2)); ellipse(ctx, -8, -20, 20, 9, -0.2); ctx.fill();
    ctx.fillStyle = col(mix('#6a7480', M.shade, 0.2)); ctx.beginPath(); ctx.moveTo(-22, -20); ctx.lineTo(-40, -14); ctx.lineTo(-24, -10); ctx.fill();
    const hx = 22 + peck * 8, hy = -30 + peck * 20; ctx.fillStyle = col(mix('#4a7a7a', M.shade, 0.2)); ellipse(ctx, 16 + peck * 4, -26 + peck * 10, 8, 9); ctx.fill(); ctx.fillStyle = col(mix('#6a6e78', M.shade, 0.2)); ellipse(ctx, hx, hy, 8, 7); ctx.fill();
    ctx.fillStyle = '#e8a060'; ctx.beginPath(); ctx.moveTo(hx + 6, hy); ctx.lineTo(hx + 13, hy + 2); ctx.lineTo(hx + 6, hy + 3); ctx.fill(); ctx.fillStyle = '#e87a3a'; ellipse(ctx, hx + 2, hy - 2, 1.8, 1.8); ctx.fill();
    ctx.strokeStyle = '#c86a6a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-2, -6); ctx.lineTo(-4, 2); ctx.moveTo(6, -6); ctx.lineTo(7, 2); ctx.stroke(); ctx.restore(); }
// ---------------------------------------------------------------- the whole street
const CV_SB = { L: cvBlocks(-1, 11), R: cvBlocks(1, 23, 150, 1.0) };
function cvSky(ctx, M, t, y0, y1, seed = 3) {
    ctx.fillStyle = lg(ctx, 0, y0, 0, y1, [[0, M.sky[0]], [0.55, M.sky[1]], [1, M.sky[2]]]); ctx.fillRect(-200, y0, W + 400, y1 - y0);
    const r = rngFrom(seed), cl = M === CV_MOOD.night ? '#1a2440' : M === CV_MOOD.dusk ? '#c87a7a' : M === CV_MOOD.empty ? '#c4c8cc' : '#fff4e4';
    for (let k = 0; k < 9; k++) { const cx = ((r() * 1400 + t * (6 + r() * 6)) % 1500) - 200, cy = y0 + 60 + r() * (y1 - y0) * 0.5, w = 160 + r() * 260;
        ctx.save(); ctx.globalAlpha = M === CV_MOOD.night ? 0.5 : 0.75; for (let q = 0; q < 6; q++) { ctx.fillStyle = col(mix(cl, M.sky[0], 0.15 + q * 0.04)); ellipse(ctx, cx + (q - 2.5) * w * 0.16, cy - Math.sin(q / 5 * Math.PI) * w * 0.12, w * 0.2, w * 0.11); ctx.fill(); }
        ctx.fillStyle = col(mix(cl, M.sky[0], 0.4), 0.6); ellipse(ctx, cx, cy + w * 0.05, w * 0.5, w * 0.06); ctx.fill(); ctx.restore(); }
    if (M === CV_MOOD.night) { const r2 = rngFrom(9); for (let k = 0; k < 80; k++) { ctx.fillStyle = `rgba(220,230,255,${0.3 + 0.5 * r2()})`; ctx.fillRect(r2() * W, y0 + r2() * (y1 - y0) * 0.7, 1.6, 1.6); } }
}
// o: { mood, busy (0..1), shutters, people: true, cars: true, wind, light (traffic light phase), cam }
function cvStreet(ctx, t, C, o = {}) {
    const M = CV_MOOD[o.mood || 'day'];
    // sky and the distant skyline
    cvSky(ctx, M, t, -100, C.hy + 40, o.skySeed ?? 3);
    if (o.sky) o.sky(ctx, M);   // a hook for a shot's own sky (the moon, lit clouds)
    if (M === CV_MOOD.day) { glow(ctx, C.cx - 380, C.hy - 520, 520, '#fff2d0', 0.45); }
    const r = rngFrom(5); for (let k = 0; k < 16; k++) { const X = -40 + k * 5.4 + r() * 2, Z = 260 + r() * 120, h = 30 + r() * 60, w = 4 + r() * 6;
        ctx.fillStyle = col(mix(M.haze, M.sky[1], 0.4 + r() * 0.2), 0.85); cvFaceQ(ctx, C, Z, X, X + w, 0, h); ctx.fill();
        if (M.winLit > 0.1) { ctx.fillStyle = col('#ffd890', 0.35); for (let q = 0; q < 10; q++) if (r() < 0.4) { cvFaceQ(ctx, C, Z, X + 0.6 + (q % 3) * 1.4, X + 1.3 + (q % 3) * 1.4, h * (q / 12), h * (q / 12) + 1.2); ctx.fill(); } } }
    // the building that closes the street (a long civic block with a clock-less pediment and tall windows)
    { const Z = 150, X0 = -32, X1 = 32, hh = 26; ctx.fillStyle = col(mix('#d8ccb4', M.haze, M.hazeK)); cvFaceQ(ctx, C, Z, X0, X1, 0, hh); ctx.fill();
      for (let f = 0; f < 6; f++) for (let c = 0; c < 22; c++) { const x = X0 + 1.2 + c * 2.86, y = 4 + f * 3.6; ctx.fillStyle = M.winLit > 0.1 && hash(f * 31 + c) < M.winLit ? col('#ffd890', 0.8) : col(mix(M.glass[1], M.haze, M.hazeK * 0.6)); cvFaceQ(ctx, C, Z, x, x + 1.3, y, y + 2.2); ctx.fill(); }
      ctx.fillStyle = col(mix('#c8bca4', M.haze, M.hazeK)); cvFaceQ(ctx, C, Z, X0, X1, hh - 1.2, hh); ctx.fill(); ctx.fillStyle = col(mix('#a89c84', M.haze, M.hazeK)); cvFaceQ(ctx, C, Z, X0, X1, 0, 3); ctx.fill(); }
    bd2Haze(ctx, C.hy - 240, C.hy + 60, M.haze, M.hazeK * 0.6);
    // the ground: road, kerbs, sidewalks to the horizon
    const gy = cvP(C, 0, 0, 150)[1];
    ctx.fillStyle = lg(ctx, 0, gy, 0, H, [[0, col(mix(M.road, M.haze, 0.4))], [0.3, col(M.road)], [1, col(mix(M.road, '#000000', 0.15))]]); cvQuad(ctx, C, [[-7, 0, 150], [7, 0, 150], [7, 0, 0.9], [-7, 0, 0.9]]); ctx.fill();
    for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, 0, gy, 0, H, [[0, col(mix(M.walk, M.haze, 0.4))], [1, col(mix(M.walk, sd < 0 && M === CV_MOOD.day ? M.shade : M.walk, 0.3))]]); cvQuad(ctx, C, [[sd * 7, 0.15, 150], [sd * 11, 0.15, 150], [sd * 11, 0.15, 0.9], [sd * 7, 0.15, 0.9]]); ctx.fill();
        ctx.fillStyle = col(mix(M.walk, '#000000', 0.3)); cvQuad(ctx, C, [[sd * 7, 0, 150], [sd * 7, 0.15, 150], [sd * 7, 0.15, 0.9], [sd * 7, 0, 0.9]]); ctx.fill();
        const rp = rngFrom(sd > 0 ? 41 : 43);
        for (let z = 1.2; z < 40; z += 1.2) for (let k = 0; k < 3; k++) { const x0 = sd * (7 + k * 1.33), x1 = sd * (7 + (k + 1) * 1.33); ctx.fillStyle = col(mix(M.walk, rp() < 0.5 ? '#000000' : '#ffffff', 0.03 + rp() * 0.05)); cvQuad(ctx, C, [[x0, 0.15, z], [x1, 0.15, z], [x1, 0.15, z + 1.2], [x0, 0.15, z + 1.2]]); ctx.fill();
            if (rp() < 0.08 && z < 20) { const p = cvP(C, lerp(x0, x1, rp()), 0.15, z + 0.6), q = C.f / (z + 0.6); ctx.fillStyle = col('#000000', 0.08); ellipse(ctx, p[0], p[1], q * 0.3, q * 0.05); ctx.fill(); } }
        ctx.strokeStyle = col(mix(M.walk, '#000000', 0.35), 0.5); for (let z = 1.2; z < 150; z += 1.2) { if (z > 40 && (z / 1.2) % 3 > 0.5) continue; const p = cvP(C, sd * 7, 0.15, z), q = cvP(C, sd * 11, 0.15, z); ctx.lineWidth = Math.max(0.4, C.f * 0.025 / z); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
        for (let k = 1; k < 3; k++) { const p = cvP(C, sd * (7 + k * 1.33), 0.15, 1.2), q = cvP(C, sd * (7 + k * 1.33), 0.15, 60); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
        ctx.fillStyle = col(mix(M.walk, '#ffffff', 0.12)); cvQuad(ctx, C, [[sd * 7, 0.15, 150], [sd * 7.25, 0.15, 150], [sd * 7.25, 0.15, 0.9], [sd * 7, 0.15, 0.9]]); ctx.fill();   // the kerb stones' top
        // a drain grate in the gutter
        { const z = 5.5, x0 = sd * 6.55, x1 = sd * 7; ctx.fillStyle = col('#2a2a2e'); cvQuad(ctx, C, [[x0, 0.01, z], [x1, 0.01, z], [x1, 0.01, z + 0.9], [x0, 0.01, z + 0.9]]); ctx.fill(); ctx.strokeStyle = col(mix(M.road, '#ffffff', 0.2)); ctx.lineWidth = 1.5; for (let q = 1; q < 6; q++) { const zz = z + q * 0.15, a = cvP(C, x0, 0.01, zz), b = cvP(C, x1, 0.01, zz); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
    }
    // asphalt texture: tar seams and patches
    { const rr = rngFrom(31); for (let k = 0; k < 40; k++) { const z = 3 + Math.pow(rr(), 1.6) * 90, x = -6 + rr() * 12, w = 0.4 + rr() * 2.5; ctx.fillStyle = col(mix(M.road, '#000000', 0.25 + rr() * 0.2), 0.5); cvQuad(ctx, C, [[x, 0, z], [x + w, 0, z], [x + w * 0.8, 0, z + 0.3 + rr() * 1.5], [x - 0.2, 0, z + 0.4]]); ctx.fill(); } }
    // markings: the dashed centre line, edge lines, the zebra crossing in the foreground
    const paint = col(mix('#f2eee4', M.road, 0.2 + (M.lamps ? 0.35 : 0)));
    ctx.fillStyle = paint; for (let z = 14; z < 150; z += 9) { cvQuad(ctx, C, [[-0.08, 0, z], [0.08, 0, z], [0.08, 0, z + 4], [-0.08, 0, z + 4]]); ctx.fill(); }
    for (const sd of [-1, 1]) { cvQuad(ctx, C, [[sd * 6.7, 0, 12], [sd * 6.55, 0, 12], [sd * 6.55, 0, 150], [sd * 6.7, 0, 150]]); ctx.fill(); }
    const zb = o.zebra ?? 7.4;
    for (let x = -6.6; x < 6.6; x += 1.1) { cvQuad(ctx, C, [[x, 0, zb], [x + 0.55, 0, zb], [x + 0.55, 0, zb + 2.8], [x, 0, zb + 2.8]]); ctx.fill(); }
    cvQuad(ctx, C, [[-6.6, 0, zb + 4], [6.6, 0, zb + 4], [6.6, 0, zb + 4.3], [-6.6, 0, zb + 4.3]]); ctx.fill();
    // wet asphalt: the sky and the lights mirrored in a darker sheen
    if (M.wet > 0) { ctx.fillStyle = lg(ctx, 0, gy, 0, H, [[0, col(M.sky[2], 0.2 * M.wet)], [0.5, col(M.sky[1], 0.08 * M.wet)], [1, col(M.sky[0], 0.05 * M.wet)]]); cvQuad(ctx, C, [[-7, 0, 150], [7, 0, 150], [7, 0, 0.9], [-7, 0, 0.9]]); ctx.fill(); }
    // the morning sun: the left half of the road lies in the shadow of the left-hand buildings, with light through the gaps
    if (M === CV_MOOD.day) { ctx.fillStyle = col(M.shade, 0.32); cvQuad(ctx, C, [[-11, 0.16, 150], [-1.5, 0, 150], [-1.5, 0, 0.9], [-11, 0.16, 0.9]]); ctx.fill();
        for (const b of CV_SB.L) { if (b.z1 > 120) break; const z = b.z1 - 0.3; ctx.fillStyle = col(M.sun, 0.18); cvQuad(ctx, C, [[-11, 0.16, z], [-1.5, 0, z + 4], [-1.5, 0, z + 6], [-11, 0.16, z + 1.4]]); ctx.fill(); } }
    if (o.ground) o.ground(ctx, M);   // a hook for marks on the ground (chalk, puddles)
    // street-lamp pools on the ground and their smeared reflections in the wet road
    if (M.lamps) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (const sd of [-1, 1]) for (let z = 14 + (sd > 0 ? 6 : 0); z < 130; z += 13) { const X = sd * 5.7, p = cvP(C, X, 0, z), a = cvP(C, X + 4, 0, z), b = cvP(C, X, 0, z - 3);
            ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(Math.abs(a[0] - p[0]) || 1, Math.max(1, Math.abs(b[1] - p[1]))); ctx.fillStyle = rg(ctx, 0, 0, 0, 1, [[0, col('#ffcf8a', 0.32)], [1, col('#ffcf8a', 0)]]); ctx.fillRect(-1, -1, 2, 2); ctx.restore();
            const top = cvP(C, X, 7.4, z)[1], len = (p[1] - top) * 1.4 * M.wet, w_ = C.f * 0.5 / z; ctx.fillStyle = lg(ctx, 0, p[1], 0, p[1] + len, [[0, col('#ffd8a0', 0.28 * M.wet)], [1, col('#ffd8a0', 0)]]); ctx.fillRect(p[0] - w_, p[1], w_ * 2, len); }
        ctx.restore(); }
    // buildings, far to near on both sides
    const blocks = [...CV_SB.L.map(b => [-1, b]), ...CV_SB.R.map(b => [1, b])].sort((a, b) => b[1].z0 - a[1].z0);
    for (const [sd, b] of blocks) { if (b.z0 > 150) continue; cvBuilding(ctx, C, sd, b, M, t, { shutters: o.shutters ?? 0 }); }
    bd2Haze(ctx, C.hy - 120, C.hy + 30, M.haze, M.hazeK * 0.35);
    // street furniture and the people, sorted by depth (drawn far to near)
    const items = [];
    for (const sd of [-1, 1]) for (let z = 18 + (sd > 0 ? 6 : 0); z < 130; z += 13) items.push({ z, f: () => cvTree(ctx, C, sd * 9.6, z, M, t, Math.round(z * 7 + sd * 3), o.wind ?? 1) });
    for (const sd of [-1, 1]) for (let z = 14 + (sd > 0 ? 6 : 0); z < 130; z += 13) items.push({ z, f: () => { const L_ = cvLamp(ctx, C, sd * 7.3, z, M, sd); if (M.lamps && o.lampsOut !== true) (o._lamps = o._lamps || []).push([L_[0], L_[1], L_[2], z]); } });
    const ph = o.light ?? 0;
    { const zl = zb + 0.8; items.push({ z: zl, f: () => cvTrafficLight(ctx, C, -7.6, zl, M, t, ph, -1) }, { z: zl, f: () => cvTrafficLight(ctx, C, 7.6, zl, M, t, ph, 1) }); }
    items.push({ z: 30, f: () => cvBusStop(ctx, C, 8.0, 30, M, 1) }, { z: 22, f: () => cvBin(ctx, C, -7.8, 22, M) }, { z: 46, f: () => cvBench(ctx, C, -10.2, 46, M) }, { z: 17, f: () => cvBikes(ctx, C, 10.0, 17, M, 3) }, { z: 52, f: () => cvBin(ctx, C, 7.8, 52, M) });
    if (o.extra) for (const it of o.extra) items.push(it);
    items.sort((a, b) => b.z - a.z); for (const it of items) if (it.z > (o.zNear ?? 1.6)) it.f();
    return M;
}
// seeded walkers for the street: { side, X, Z0, v (m/s, negative = toward the lens), seed, P, kind }
function cvWalkersList(seed, n, o = {}) {
    const r = rngFrom(seed), L = [];
    for (let i = 0; i < n; i++) { const sd = r() < 0.5 ? -1 : 1, kid = r() < (o.kids ?? 0.15);
        L.push({ sd, X: sd * (7.6 + r() * 2.6), Z0: (o.z0 ?? 14) + r() * ((o.z1 ?? 90) - (o.z0 ?? 14)), v: -(0.53 + r() * 0.06), seed: seed * 100 + i, P: cvPerson(seed * 100 + i, { child: kid, mask: o.mask }), ph: r() }); }
    return L;
}
// draw one walker at world (X, Z) walking toward the lens (3/4 view, facing the street's centre)
function cvWalker(ctx, C, w, t, M, Lt, o = {}) {
    const span = (o.z1 ?? 90) - (o.z0 ?? 14), Z = (o.z0 ?? 14) + ((((w.Z0 - (o.z0 ?? 14)) + w.v * t) % span) + span) % span;
    const [x, y] = cvP(C, w.X, 0, Z), hgt = (w.P.child ? 1.25 : 1.72) * C.f / Z, s = hgt / 1030;
    if (y < C.hy - 2) return Z;
    const pose = hbWalk(t, { t0: w.ph * BM.beat * 2, turn: 0.18, k: Math.abs(w.v) / 0.51, over: { ex: Object.assign({}, w.P.facemask ? {} : (hash(w.seed) < 0.4 ? CVX.smile : {}), { blink: hxBlink(t, w.seed), lookX: -w.sd * 0.2 }), dir: -w.sd } });
    contactShadow(ctx, x, y, s * 260, 0.35);
    hbFig(ctx, x, y, s * (w.P.child ? 1 / 1.0 : 1), w.P, pose, Lt, t);
    return Z;
}
