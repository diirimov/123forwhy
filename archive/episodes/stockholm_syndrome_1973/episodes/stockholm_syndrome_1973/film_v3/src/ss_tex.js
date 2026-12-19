// ============================================================================
// STOCKHOLM SYNDROME — 1973 · surface textures and the light pass.
//   Textures are built once, deterministically (2-D value noise from the seeded hash), as 512 px tiles centred on mid
//   grey, so they are laid over a flat colour with 'overlay' / 'soft-light' and change only its detail.
//   ssTexZ / ssTexX / ssTexY lay a tile on a plane of constant Z (a wall facing the lens), constant X (a side wall) or
//   constant Y (a floor, a ceiling, a counter top) in true perspective: the plane is cut in strips of constant depth,
//   each filled with the pattern under its own affine map (exact across the strip's width, linear along its depth).
//   ssLightPass multiplies the frame by a light map (an ambient colour plus additive pools), which is what gives the
//   vault and the hall their deep shadows and their few hot spots.
// ============================================================================
'use strict';
function vn2(x, y, seed, per) {   // 2-D value noise, tileable with period per (in lattice cells)
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const h = (i, j) => { i = ((i % per) + per) % per; j = ((j % per) + per) % per; return hash(i * 157.31 + j * 311.77 + seed * 71.13); };
    return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v) * 2 - 1;
}
function fbm2(x, y, seed, per, oct = 4) { let a = 0, s = 0.55, f = 1, n = 0; for (let o = 0; o < oct; o++) { a += vn2(x * f, y * f, seed + o * 13, per * f) * s; n += s; s *= 0.5; f *= 2; } return a / n; }
const SS_TEX = {};
function ssTex(kind) {
    if (SS_TEX[kind]) return SS_TEX[kind];
    const N = 512, c = mkCanvas(N, N), x = c.getContext('2d'), img = x.createImageData(N, N), d = img.data, r = rngFrom(kind.length * 977 + 13);
    const set = (i, v, tint = [0, 0, 0]) => { const k = i * 4; d[k] = clamp(v + tint[0], 0, 255); d[k + 1] = clamp(v + tint[1], 0, 255); d[k + 2] = clamp(v + tint[2], 0, 255); d[k + 3] = 255; };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const u = i / N, v = j / N; let g = 128;
        if (kind === 'concrete') {   // board-formed concrete: broad damp stains, a fine sand speckle, small air pits, formwork joints
            const st = fbm2(u * 4, v * 4, 3, 4), fine = vn2(u * 128, v * 128, 9, 128), drip = Math.max(0, fbm2(u * 16, v * 2, 21, 16, 3)) * (0.5 + 0.5 * vn2(u * 6, 0, 5, 6));
            g = 128 + st * 34 + fine * 9 - drip * 30; if (hash(i * 7.1 + j * 13.3) > 0.9965) g -= 50;
            if ((j % 128) < 3) g -= 26; else if ((j % 128) < 5) g += 12;
        } else if (kind === 'terrazzo') {   // polished stone: a soft cloud, chips of light and dark stone
            g = 132 + fbm2(u * 3, v * 3, 41, 3) * 16 + vn2(u * 200, v * 200, 43, 200) * 4;
        } else if (kind === 'wood') {   // teak: long grain along u, warped rings, a pore speckle
            const w = fbm2(u * 2, v * 6, 51, 2, 3) * 3.5, rings = Math.sin((v * 22 + w) * Math.PI), pore = vn2(u * 260, v * 40, 53, 260);
            g = 128 + rings * 18 + Math.pow(Math.abs(rings), 8) * -22 + pore * 8 + fbm2(u * 1, v * 3, 57, 1, 2) * 14;
        } else if (kind === 'plaster') {   // painted plaster: a soft roller mottle
            g = 128 + fbm2(u * 6, v * 6, 61, 6) * 10 + vn2(u * 90, v * 90, 63, 90) * 4;
        } else if (kind === 'stone') {   // a granite facade: coarse grain and soot from the top of each course
            g = 128 + fbm2(u * 5, v * 5, 71, 5) * 18 + vn2(u * 160, v * 160, 73, 160) * 14 + (hash(i * 3.7 + j * 9.1) > 0.93 ? 18 : 0);
        } else if (kind === 'steel') {   // brushed steel: fine horizontal streaks
            g = 128 + vn2(u * 3, v * 220, 81, 3) * 12 + fbm2(u * 4, v * 4, 83, 4) * 8;
        } else if (kind === 'asphalt') {
            g = 128 + vn2(u * 180, v * 180, 91, 180) * 16 + fbm2(u * 4, v * 4, 93, 4) * 16;
        } else if (kind === 'cobble') {   // granite setts in rows (Stockholm squares): a stone per cell, dark joints
            const cy = Math.floor(v * 16), off = (cy % 2) * 0.5, cx = Math.floor(u * 12 + off), fu = u * 12 + off - cx, fv = v * 16 - cy;
            const e = Math.min(fu, 1 - fu) * 1.33, f2 = Math.min(fv, 1 - fv), edge = Math.min(e, f2);
            g = 128 + (hash(cx * 31.7 + cy * 17.3) - 0.5) * 40 + vn2(u * 90, v * 90, 97, 90) * 8 - (edge < 0.08 ? (1 - edge / 0.08) * 70 : 0) + (fv < 0.35 ? (0.35 - fv) * 30 : 0);
        }
        set(j * N + i, g);
    }
    x.putImageData(img, 0, 0);
    if (kind === 'terrazzo') {   // the chips, drawn as small polygons (wrapped at the edges so the tile repeats)
        for (let k = 0; k < 2600; k++) { const px = r() * N, py = r() * N, s = 1 + r() * 4.5, g = r() < 0.5 ? 70 + r() * 40 : 175 + r() * 60, n = 5;
            for (const [ox, oy] of [[0, 0], [-N, 0], [N, 0], [0, -N], [0, N]]) { x.fillStyle = `rgb(${g},${g},${g})`; x.beginPath(); for (let q = 0; q < n; q++) { const a = q / n * TAU + r() * 0.5, rr = s * (0.6 + r() * 0.5); q ? x.lineTo(px + ox + Math.cos(a) * rr, py + oy + Math.sin(a) * rr) : x.moveTo(px + ox + Math.cos(a) * rr, py + oy + Math.sin(a) * rr); } x.closePath(); x.fill(); } } }
    return SS_TEX[kind] = c;
}
function _ssPat(ctx, kind) { const k = '_pat_' + kind; if (!ctx[k]) ctx[k] = ctx.createPattern(ssTex(kind), 'repeat'); return ctx[k]; }
// a tile on a plane of constant Z: m = metres per tile; u along +X, v down (along -Y)
function ssTexZ(ctx, C, Z, x0, x1, y0, y1, kind, m, op = 'overlay', a = 0.5, o = {}) {
    const p = _ssPat(ctx, kind), k = C.f / Z * m / 512, A = cvP(C, x0, y1, Z), B = cvP(C, x1, y0, Z);
    p.setTransform(new DOMMatrix([k, 0, 0, k, C.cx - C.f * C.X / Z + (o.du || 0) * k, C.hy + C.f * C.Y / Z + (o.dv || 0) * k]));
    ctx.save(); ctx.globalCompositeOperation = op; ctx.globalAlpha = a; ctx.fillStyle = p; ctx.fillRect(A[0], A[1], B[0] - A[0], B[1] - A[1]); ctx.restore();
}
// a tile on a side wall at X between depths z0..z1 and heights y0..y1 (u along +Z, v down); n strips
function ssTexX(ctx, C, X, z0, z1, y0, y1, kind, m, op = 'overlay', a = 0.5, n = 24) {
    const p = _ssPat(ctx, kind); ctx.save(); cvWallQ(ctx, C, X, z0, z1, y0, y1); ctx.clip(); ctx.globalCompositeOperation = op; ctx.globalAlpha = a; ctx.fillStyle = p;
    for (let i = 0; i < n; i++) { const za = 1 / lerp(1 / z0, 1 / z1, i / n), zb = 1 / lerp(1 / z0, 1 / z1, (i + 1) / n), zm = (za + zb) / 2;
        const xa = cvP(C, X, 0, za)[0], xb = cvP(C, X, 0, zb)[0], ua = za / m * 512, ub = zb / m * 512, ax = (xb - xa) / (ub - ua), d = C.f / zm * m / 512;
        p.setTransform(new DOMMatrix([ax, 0, 0, d, xa - ax * ua, C.hy + C.f * C.Y / zm]));
        const ya = cvP(C, X, y1, Math.min(za, zb)), yb = cvP(C, X, y0, Math.min(za, zb)); ctx.fillRect(Math.min(xa, xb) - 1, ya[1] - 2, Math.abs(xb - xa) + 2, yb[1] - ya[1] + 4); }
    ctx.restore();
}
// a tile on a horizontal plane at height Y, x0..x1, z0..z1 (u along +X, v along +Z); n strips
function ssTexY(ctx, C, Y, x0, x1, z0, z1, kind, m, op = 'overlay', a = 0.5, n = 28) {
    const p = _ssPat(ctx, kind); ctx.save(); cvQuad(ctx, C, [[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]]); ctx.clip(); ctx.globalCompositeOperation = op; ctx.globalAlpha = a; ctx.fillStyle = p;
    for (let i = 0; i < n; i++) { const za = 1 / lerp(1 / z0, 1 / z1, i / n), zb = 1 / lerp(1 / z0, 1 / z1, (i + 1) / n), zm = (za + zb) / 2;
        const ya = cvP(C, 0, Y, za)[1], yb = cvP(C, 0, Y, zb)[1], va = za / m * 512, vb = zb / m * 512, dy = (yb - ya) / (vb - va), k = C.f / zm * m / 512;
        p.setTransform(new DOMMatrix([k, 0, 0, dy, C.cx - C.f * C.X / zm, ya - dy * va]));
        const xa = cvP(C, x0, Y, Math.min(za, zb))[0], xb = cvP(C, x1, Y, Math.min(za, zb))[0]; ctx.fillRect(xa - 2, Math.min(ya, yb) - 1, xb - xa + 4, Math.abs(yb - ya) + 2); }
    ctx.restore();
}
// the light pass: amb = the colour of unlit space (multiplied in), lights = [{x, y, r, c, a, sx, sy, rot}] radial pools
// (sx/sy stretch an ellipse, e.g. a pool on the floor), added before the multiply; bloom = glows screened after.
function ssLightPass(ctx, amb, lights, o = {}) {
    // the map is built in the caller's current transform (so lights given in shot space land right on a zoomed frame
    // or a half-resolution blur layer), then multiplied in at the canvas's own pixels. o.atop: on a layer that is
    // transparent around its figures, the map is first cut to the layer's alpha, so it darkens only what is there.
    const cv = ctx.canvas, L = pooled('ssLight', Math.max(W, cv.width), Math.max(H, cv.height)), x = L.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = amb; x.fillRect(0, 0, cv.width, cv.height); x.globalCompositeOperation = 'lighter'; x.setTransform(ctx.getTransform());
    for (const l of lights) { if ((l.a ?? 1) <= 0.003) continue; x.save(); x.translate(l.x, l.y); if (l.rot) x.rotate(l.rot); x.scale(l.sx || 1, l.sy || 1);
        x.fillStyle = rg(x, 0, 0, 0, l.r, [[0, col(l.c, l.a ?? 1)], [l.core ?? 0.25, col(l.c, (l.a ?? 1) * 0.75)], [1, col(l.c, 0)]]); x.beginPath(); x.arc(0, 0, l.r, 0, TAU); x.fill(); x.restore(); }
    if (o.shape) o.shape(x);
    x.setTransform(1, 0, 0, 1, 0, 0);
    if (o.atop) { x.globalCompositeOperation = 'destination-in'; x.drawImage(cv, 0, 0); }
    x.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(L, 0, 0, cv.width, cv.height, 0, 0, cv.width, cv.height); ctx.restore();
}
// atmospheric haze in a light: dust motes drifting through a lit cone, deterministic in t
function ssMotes(ctx, t, x0, y0, w, h, n, c, a, seed, o = {}) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const r1 = hash(seed + i * 1.37), r2 = hash(seed + i * 2.71), r3 = hash(seed + i * 3.91), sp = 0.012 + r3 * 0.02;
        const x = x0 + ((r1 * w + Math.sin(t * (0.3 + r2) + i) * 18 + t * w * sp * 0.3) % w), y = y0 + ((r2 * h - t * h * sp * (o.rise ?? 0.4) + Math.cos(t * 0.4 + i * 1.7) * 14) % h + h) % h;
        const k = o.mask ? o.mask(x, y) : 1; if (k <= 0.01) continue; const s = 1 + r3 * 2.4;
        ctx.globalAlpha = a * k * (0.4 + 0.6 * Math.abs(Math.sin(t * (1 + r1 * 2) + i))); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill(); }
    ctx.restore();
}
