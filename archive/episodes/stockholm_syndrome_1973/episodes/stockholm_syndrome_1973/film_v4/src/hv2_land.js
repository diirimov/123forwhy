// ============================================================================
// HANTAVIRUS V2 · organic Four Corners terrain (replaces the boxy mesas and the uniform crack grid).
// * escarpments: plateaus grown from a thresholded noise field (irregular widths, cliffs of varied steepness,
//   rounded shoulders, a second bench, concave talus aprons); painted column by column with wavy sandstone strata
//   that line up across the range, flanks lit or shadowed from the slope of the silhouette against the sun, faded
//   desert varnish, gullies on the talus and juniper / pinon dots on the benches; aerial perspective by depth.
// * ground: clay and sand in large soft patches, wind ripples, a dry wash, crusts, cracked-mud patches that fade
//   into sand (never an even grid), rock clusters (shaded sandstone boulders with contact shadows), pebbles.
// * life: ravens circling, a dust devil, gusts of dust on the beat, heat shimmer.
// ============================================================================
'use strict';
const HL_SAND = ['#c89a72', '#b8805a', '#d8b08a', '#a8684a', '#e0c4a0', '#9a5a40'];
function hlSmooth(a, b, x) { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); }
// ---------------------------------------------------------------- escarpment silhouette
function hlRidge(seed, amp, o = {}) {
    const fz = o.fz ?? 1, th = o.th ?? 0.12, x0 = o.x0 ?? 0;
    const H = x => amp * (0.62 + 0.38 * (noise1((x + x0) * 0.0011 * fz, seed + 5) * 0.5 + 0.5));
    return x => {
        const X = x + x0, n = fbm(X * 0.0019 * fz, seed), e = 0.018 + 0.05 * (noise1(X * 0.006, seed + 9) * 0.5 + 0.5);
        const cap = hlSmooth(th - e, th + e, n), bench = hlSmooth(th - 0.12 - e, th - 0.12 + e * 1.4, n), tal = hlSmooth(th - 0.34, th - 0.08, n);
        const h = H(X), edge = cap * (1 - cap) * 4;
        let v = Math.max(cap * h, bench * h * (0.52 + 0.08 * noise1(X * 0.003, seed + 2)), Math.pow(tal, 1.6) * h * 0.36);
        v += edge * h * 0.05 * noise1(X * 0.07, seed + 4) + cap * h * 0.012 * noise1(X * 0.03, seed + 6);   // fluted, crumbling rims
        v += (o.floor ?? 8) + fbm(X * 0.004, seed + 11) * (o.roll ?? 14);
        return Math.max(0, v);
    };
}
// paint one range into ctx at baseline y (world x from xa to xb); d = 0 near .. 1 far (haze); returns f
function hlRange(ctx, T, y, f, d, o = {}) {
    const xa = o.xa ?? -900, xb = o.xb ?? 2100, sunX = o.sunX ?? 780, sunS = sunX > 540 ? 1 : -1, seed = o.seed ?? 1;
    const haze = c => col(mix(c, T.haze, clamp(d * 0.85)));
    const tones = [T.mid, mix(T.mid, '#e0a070', 0.25), mix(T.mid, T.near, 0.5), mix(T.mid, '#f0c8a0', 0.35), T.near].map(c => typeof c === 'string' ? hex2rgb(c) : c);
    const step = o.step ?? 2;
    for (let x = xa; x < xb; x += step) {
        const h = f(x); if (h < 1) continue;
        const s = (f(x + 3) - f(x - 3)) / 6, lit = clamp(0.5 - s * sunS * 1.6, 0.08, 1);   // slope facing the sun = lit flank
        const top = y - h, seg = o.seg ?? 4;
        for (let yy = top; yy < y; yy += seg) {
            const hh = y - yy, band = Math.sin(hh * 0.055 + noise1(x * 0.004, seed) * 2.2 + noise1(hh * 0.02, seed + 1)) * 0.5 + 0.5;
            const tI = Math.floor(band * 3.999), tc = mix(tones[tI], tones[(tI + 1) % 5], band * 4 - tI);
            const depthDown = clamp((yy - top) / Math.max(40, h));   // darker toward the foot (shadowed base, talus)
            let c = mix(tc, T.shadow, clamp(0.55 - lit * 0.55 + depthDown * 0.25));
            if (yy - top < 9) c = mix(c, T.key, 0.35 * lit);   // caprock lip catches the light
            c = mix(c, T.key, 0.18 * lit * (1 - depthDown));
            ctx.fillStyle = haze(c); ctx.fillRect(x, yy, step + 0.6, Math.min(seg + 0.6, y - yy + 0.6));
        }
    }
    { ctx.beginPath(); let st = false; for (let x = xa; x < xb; x += 3) { const h = f(x); if (h < 1) { st = false; continue; } st ? ctx.lineTo(x, y - h) : ctx.moveTo(x, y - h); st = true; }
      ctx.strokeStyle = haze(mix(T.mid, T.key, 0.45)); ctx.lineWidth = 2; ctx.stroke(); }
    // varnish streaks (sparse, soft, under the rims) and gullies on the aprons
    const r = rngFrom(seed + 77);
    ctx.save(); ctx.globalAlpha = 0.18 * (1 - d);
    for (let k = 0; k < (o.streaks ?? 50); k++) { const x = lerp(xa, xb, r()), h = f(x); if (h < 60) continue; const L_ = h * (0.15 + r() * 0.35), w = 2 + r() * 5;
        ctx.fillStyle = vgr(ctx, y - h + 6, y - h + 6 + L_, [[0, col(T.shadow, 0.9)], [1, col(T.shadow, 0)]]); ctx.fillRect(x, y - h + 6, w, L_); }
    ctx.globalAlpha = 0.22 * (1 - d); ctx.strokeStyle = col(T.shadow); ctx.lineWidth = 2;
    for (let k = 0; k < (o.gullies ?? 70); k++) { const x = lerp(xa, xb, r()), h = f(x); if (h < 20) continue; const y0 = y - h * (0.2 + r() * 0.3); ctx.beginPath(); ctx.moveTo(x, y0); ctx.quadraticCurveTo(x + (r() - 0.5) * 20, (y0 + y) / 2, x + (r() - 0.5) * 30, y); ctx.stroke(); }
    ctx.restore();
    // juniper / pinon dots on benches and aprons (not on cliffs: only where the slope is gentle)
    if (d < 0.75) { const n = o.trees ?? 160;
        for (let k = 0; k < n; k++) { const x = lerp(xa, xb, r()), h = f(x), s = Math.abs(f(x + 4) - f(x - 4)) / 8; if (h < 14 || s > 0.5) continue;
            const onTop = r() < 0.55, yy = onTop ? y - h + 1 : y - Math.min(h, 26) * r() + 1, rr = (2.4 + r() * 3.6) * (1.2 - d);
            ctx.fillStyle = col(mix(mix('#24301e', T.shadow, 0.3), T.haze, d * 0.8)); ellipse(ctx, x, yy, rr * 1.3, rr); ctx.fill();
            ctx.fillStyle = col(mix(mix('#5a6a3a', T.key, 0.25), T.haze, d * 0.8), 0.8); ellipse(ctx, x + sunS * rr * 0.35, yy - rr * 0.3, rr * 0.7, rr * 0.5); ctx.fill(); } }
}
// ---------------------------------------------------------------- sandstone boulder
function hlRock(ctx, x, y, s, T, seed = 1, o = {}) {
    const r = rngFrom(seed), n = 9, P = [], sun = o.sunL ?? 1, w = 1 + r() * 0.6, h = 0.55 + r() * 0.45;
    for (let i = 0; i < n; i++) { const a = Math.PI + i / (n - 1) * Math.PI, rr = 0.82 + r() * 0.3; P.push([Math.cos(a) * rr * 60 * w, Math.sin(a) * rr * 60 * h * (a > Math.PI * 1.1 && a < Math.PI * 1.9 ? 1.05 : 0.7)]); }
    P.push([60 * w * 0.95, 4]); P.push([-60 * w * 0.95, 4]);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.save(); ctx.scale(1, 0.28); ctx.fillStyle = rg(ctx, 40 * sun * w, 6, 10, 110 * w, [[0, col(T.shadow, 0.55)], [1, col(T.shadow, 0)]]); ctx.fillRect(-200, -200, 420, 420); ctx.restore();
    const base = HL_SAND[Math.floor(r() * HL_SAND.length)];
    smoothPath(ctx, P, true, 0.6);
    ctx.fillStyle = lg(ctx, -60 * w * sun, -60 * h, 60 * w * sun, 10, [[0, col(mix(mix(base, T.key, 0.35), '#fff4e0', 0.12))], [0.55, col(mix(base, T.shadow, 0.25))], [1, col(mix(base, T.shadow, 0.6))]]); ctx.fill();
    ctx.strokeStyle = col(mix(T.shadow, '#000', 0.3), 0.55); ctx.lineWidth = 2 / s; ctx.stroke();
    ctx.save(); smoothPath(ctx, P, true, 0.6); ctx.clip();
    ctx.strokeStyle = col(mix(base, T.shadow, 0.5), 0.35); ctx.lineWidth = 1.6 / s; for (let i = 0; i < 4; i++) { const yy = -60 * h * (0.2 + i * 0.2); ctx.beginPath(); ctx.moveTo(-80 * w, yy + r() * 6); ctx.quadraticCurveTo(0, yy - 8 + r() * 10, 80 * w, yy + r() * 6); ctx.stroke(); }
    ctx.fillStyle = col(mix(T.shadow, '#000', 0.2), 0.3); ellipse(ctx, -20 * w * sun, -4, 70 * w, 18); ctx.fill();
    for (let i = 0; i < 14; i++) { ctx.fillStyle = col(r() < 0.5 ? T.shadow : '#fff0d8', 0.15); ellipse(ctx, (r() - 0.5) * 100 * w, -r() * 60 * h, 2 + r() * 4, 1.5 + r() * 2); ctx.fill(); }
    ctx.restore(); ctx.restore();
}
// a low sandstone outcrop ("slickrock"): rounded humps with cross-bedding curves
function hlOutcrop(ctx, x, y, s, T, seed = 1, o = {}) {
    const r = rngFrom(seed), sun = o.sunL ?? 1, P = [[-300, 0]];
    for (let i = 0; i <= 12; i++) { const u = i / 12, xx = lerp(-300, 300, u); P.push([xx, -Math.pow(Math.sin(u * Math.PI), 0.7) * (70 + 50 * noise1(u * 3, seed)) - noise1(u * 9, seed + 1) * 8]); }
    P.push([300, 0]);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    ctx.fillStyle = lg(ctx, -300 * sun, -120, 300 * sun, 0, [[0, col(mix('#d89a6a', T.key, 0.35))], [0.6, col(mix('#b0704a', T.shadow, 0.2))], [1, col(mix('#8a4a34', T.shadow, 0.5))]]); ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = col(T.shadow, 0.25); ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) { const yy = -10 - i * 12; ctx.beginPath(); ctx.moveTo(-320, yy + r() * 10); ctx.bezierCurveTo(-120, yy - 30 * r(), 80, yy + 20 * r(), 320, yy - 10); ctx.stroke(); }
    ctx.fillStyle = vgr(ctx, -40, 0, [[0, col(T.shadow, 0)], [1, col(T.shadow, 0.5)]]); ctx.fillRect(-320, -40, 640, 40);
    ctx.restore(); ctx.restore();
}
// ---------------------------------------------------------------- ground
// perspective ground from the horizon hz down; fx = function to place a world point (gx in -1..1, depth u 0 far ..1 near)
function hlGround(ctx, T, o = {}) {
    const hz = o.hz ?? 1060, cx = o.cx ?? 540, seed = o.seed ?? 3, r = rngFrom(seed), yb = hz + 1400;
    const proj = (gx, u) => { const z = 1 / (0.04 + u * 0.96), y = hz + (yb - hz) * (1 - (z - 1) / 24) * 0 + (yb - hz) * Math.pow(u, 1.9); return [cx + gx * (180 + 2200 * Math.pow(u, 1.9)), y]; };
    // base: clay to sand, warm haze at the horizon
    ctx.fillStyle = vgr(ctx, hz - 4, yb, [[0, col(mix(T.ground, T.haze, 0.5))], [0.1, col(mix(mix(T.ground, '#c08a64', 0.35), T.haze, 0.2))], [0.45, col(mix(T.ground, '#b88460', 0.4))], [1, col(mix(mix(T.ground, '#9a6448', 0.4), T.groundD, 0.5))]]); ctx.fillRect(-1300, hz - 4, 3700, yb - hz + 10);
    // large soft patches of colour (sand, red clay, pale alkali, darker crust)
    for (let k = 0; k < 220; k++) { const u = Math.pow(r(), 0.8), [x, y] = proj((r() - 0.5) * 2.6, u), w = (60 + r() * 420) * (0.15 + u * 1.4), h = w * (0.08 + u * 0.12);
        const c = [mix(T.ground, '#c0704a', 0.35), mix(T.ground, '#f0dcc0', 0.35), mix(T.ground, T.groundD, 0.45), mix(T.ground, '#d8a070', 0.3)][Math.floor(r() * 4)];
        ctx.fillStyle = rg(ctx, x, y, 1, w, [[0, col(c, 0.45)], [1, col(c, 0)]]); ctx.save(); ctx.translate(x, y); ctx.scale(1, h / w); ctx.translate(-x, -y); ctx.fillRect(x - w, y - w, w * 2, w * 2); ctx.restore(); }
    // a dry wash meandering from the distance: darker sand band with rounded cobbles along its banks
    if (o.wash !== false) { const W0 = o.washX ?? -0.5; ctx.save(); ctx.beginPath(); const L = [], R = [];
        for (let i = 0; i <= 30; i++) { const u = 0.08 + i / 30 * 0.92, m = W0 + Math.sin(u * 5 + seed) * 0.18 + u * 0.25, ww = 0.02 + u * 0.04; L.push(proj(m - ww, u)); R.push(proj(m + ww, u)); }
        ctx.moveTo(L[0][0], L[0][1]); L.forEach(p => ctx.lineTo(p[0], p[1])); R.reverse().forEach(p => ctx.lineTo(p[0], p[1])); ctx.closePath();
        ctx.fillStyle = col(mix(T.ground, T.groundD, 0.35), 0.55); ctx.fill(); ctx.strokeStyle = col(T.shadow, 0.22); ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
        for (let k = 0; k < 70; k++) { const u = Math.pow(r(), 0.7), m = W0 + Math.sin(u * 5 + seed) * 0.18 + u * 0.25 + (r() < 0.5 ? -1 : 1) * (0.03 + u * 0.06), [x, y] = proj(m + (r() - 0.5) * 0.02, u); hlPebble(ctx, x, y, (1.5 + u * 9) * (0.6 + r()), T, r); } }
    // cracked mud in irregular patches that fade into sand
    for (const [gx, u0, sz] of (o.mud ?? [])) hlMud(ctx, T, proj, gx, u0, sz, seed + Math.round(gx * 10));
    // wind ripples: wavy lines, dense near, fine far
    ctx.lineCap = 'round';
    for (let k = 0; k < 220; k++) { const u = Math.pow(r(), 0.6), [x, y] = proj((r() - 0.5) * 2.6, u), w = (20 + r() * 90) * (0.2 + u * 2.4);
        ctx.strokeStyle = col(r() < 0.5 ? T.groundD : mix(T.ground, '#fff0dc', 0.4), 0.12 + 0.1 * u); ctx.lineWidth = 0.6 + u * 2.4; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.bezierCurveTo(x - w * 0.3, y - 3 - u * 6, x + w * 0.3, y + 3 + u * 4, x + w, y - 1); ctx.stroke(); }
    // biological soil crust: dark knobbly spots in clusters
    for (let k = 0; k < 40; k++) { const u = Math.pow(r(), 0.6), [x, y] = proj((r() - 0.5) * 2.4, u); for (let q = 0; q < 8; q++) { const s = (1 + u * 6) * (0.5 + r()); ctx.fillStyle = col(mix(T.groundD, '#2a2018', 0.4), 0.28); ellipse(ctx, x + (r() - 0.5) * 60 * (0.2 + u), y + (r() - 0.5) * 12 * (0.2 + u), s * 1.3, s * 0.6); ctx.fill(); } }
    // pebbles everywhere, more near
    for (let k = 0; k < 420; k++) { const u = Math.pow(r(), 0.55), [x, y] = proj((r() - 0.5) * 2.8, u); hlPebble(ctx, x, y, (0.8 + u * 6) * (0.4 + r()), T, r); }
    return proj;
}
function hlPebble(ctx, x, y, s, T, r) {
    ctx.fillStyle = col(mix(T.shadow, '#000', 0.2), 0.3); ellipse(ctx, x + s * 0.4, y + s * 0.25, s * 1.2, s * 0.45); ctx.fill();
    const c = HL_SAND[Math.floor(r() * HL_SAND.length)]; ctx.fillStyle = col(mix(c, T.key, 0.12)); ellipse(ctx, x, y, s, s * 0.62, (r() - 0.5) * 0.6); ctx.fill();
    ctx.fillStyle = col(T.key, 0.35); ellipse(ctx, x - s * 0.3, y - s * 0.25, s * 0.45, s * 0.22); ctx.fill();
}
// cracked mud: jittered sites with varied density inside a soft irregular patch; plates curl at the edges, the
// cracks widen toward the patch centre and vanish into blown sand at the rim
function hlMud(ctx, T, proj, gx, u0, sz, seed) {
    const r = rngFrom(seed * 13 + 5), S = [];
    const R0 = 0.24 * sz, RY = 0.09 * sz, n = Math.round(150 * sz);
    for (let i = 0; i < n; i++) { const a = r() * TAU, rr = Math.pow(r(), 0.6); S.push([Math.cos(a) * rr * R0 * (1 + 0.3 * noise1(a * 2, seed)), Math.sin(a) * rr * RY]); }
    const mask = (x, y) => clamp(1.2 - (Math.hypot(x / R0, y / RY) + 0.3 * noise1(Math.atan2(y, x) * 3, seed)));
    // patch base: paler dried clay, soft irregular edge
    { const [x0, y0] = proj(gx, clamp(u0)), [x1] = proj(gx + R0, clamp(u0)), w = Math.abs(x1 - x0) * 1.15, [, y1] = proj(gx, clamp(u0 + RY)), h = Math.max(6, Math.abs(y1 - y0) * 1.1);
      ctx.save(); ctx.translate(x0, y0); ctx.scale(1, h / w); ctx.fillStyle = rg(ctx, 0, 0, 1, w, [[0, col(mix(T.ground, '#ecd8bc', 0.4), 0.55)], [0.7, col(mix(T.ground, '#e0c8a8', 0.3), 0.3)], [1, col(T.ground, 0)]]); ctx.fillRect(-w, -w, 2 * w, 2 * w); ctx.restore(); }
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (let i = 0; i < S.length; i++) {
        let poly = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [S[i][0] + a * 0.035, S[i][1] + b * 0.014]);
        for (let j = 0; j < S.length; j++) { if (i === j) continue; const dx = (S[j][0] - S[i][0]), dy = (S[j][1] - S[i][1]) * 2.6; if (dx * dx + dy * dy > 0.02) continue;
            poly = hvClip(poly, dx, dy, (S[j][0] * S[j][0] + S[j][1] * S[j][1] - S[i][0] * S[i][0] - S[i][1] * S[i][1]) / 2); if (poly.length < 3) break; }
        if (poly.length < 3) continue;
        const m = mask(S[i][0], S[i][1]); if (m <= 0.05) continue;
        const sc = poly.map(([x, y]) => proj(gx + x, clamp(u0 + y))), uy = clamp(u0 + S[i][1]);
        // only the crack network: a dark hairline with a lit lower lip (the plate edge curling up toward the sun)
        ctx.beginPath(); sc.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
        ctx.strokeStyle = col(mix(T.groundD, T.shadow, 0.45), 0.5 * m); ctx.lineWidth = 0.6 + 2.4 * uy * m; ctx.stroke();
        ctx.save(); ctx.translate(0, 1 + uy * 2); ctx.strokeStyle = col(mix(T.key, '#fff4e4', 0.4), 0.18 * m); ctx.lineWidth = 0.5 + uy; ctx.stroke(); ctx.restore();
    }
}
// ---------------------------------------------------------------- background life
function hlRaven(ctx, x, y, s, t, seed = 1) {
    const flap = Math.sin(t * 9 + seed * 2), r = rngFrom(seed);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#1a1418';
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-30, -14 * flap - 4, -54, -6 * flap + 6); ctx.quadraticCurveTo(-28, -2, -8, 4); ctx.quadraticCurveTo(0, 8, 8, 4); ctx.quadraticCurveTo(28, -2, 54, -6 * flap + 6); ctx.quadraticCurveTo(30, -14 * flap - 4, 6, 0); ctx.closePath(); ctx.fill();
    ellipse(ctx, 0, 2, 9, 5); ctx.fill(); ctx.beginPath(); ctx.moveTo(-5, 4); ctx.lineTo(0, 16); ctx.lineTo(5, 4); ctx.fill();
    ctx.restore();
}
function hlRavens(ctx, t, cx, cy, n = 3, s = 0.6, seed = 3) { for (let i = 0; i < n; i++) { const a = t * (0.35 + i * 0.07) + i * 2.1 + seed, R = 120 + i * 60; hlRaven(ctx, cx + Math.cos(a) * R, cy + Math.sin(a) * R * 0.3, s * (0.8 + 0.2 * Math.sin(a)), t + i, seed + i); } }
function hlDustDevil(ctx, t, x, y, h, T, k = 1) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 26; i++) { const u = i / 25, yy = y - u * h, w = 8 + u * u * h * 0.32, sw = Math.sin(t * 2 + u * 4) * 14 * u;
        ctx.fillStyle = rg(ctx, x + sw, yy, 1, w, [[0, col(mix(T.ground, T.key, 0.4), 0.09 * k * (1 - u * 0.6))], [1, col(T.ground, 0)]]); ctx.fillRect(x + sw - w, yy - w, w * 2, w * 2); }
    ctx.restore();
}
// a gust: a low sheet of dust skating across the ground (a pulse, e.g. on a kick or crash)
function hlGust(ctx, t, t0, y, T, k = 1, dir = 1) { const d = t - t0; if (d < 0 || d > 1.6) return; const x = dir > 0 ? -300 + d * 900 : 1380 - d * 900, a = Math.sin(d / 1.6 * Math.PI) * 0.35 * k;
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const sp = fogSprite(); ctx.globalAlpha = a; ctx.drawImage(sp, x - 500, y - 70, 1000, 140); ctx.globalAlpha = a * 0.6; ctx.drawImage(sp, x - 800, y - 30, 900, 80); ctx.restore(); }
// heat shimmer: displaces horizontal strips of the canvas near the horizon by a pixel or two
function hlShimmer(ctx, t, y0, y1, amp = 1.6) {
    const c = ctx.canvas; const tmp = pooled('hlsh', W, Math.ceil(y1 - y0)), tx = tmp.getContext('2d'); tx.drawImage(c, 0, y0, W, y1 - y0, 0, 0, W, y1 - y0);
    for (let y = 0; y < y1 - y0; y += 3) { const dx = Math.sin(y * 0.35 + t * 9) * amp * (1 - y / (y1 - y0)); ctx.drawImage(tmp, 0, y, W, 3, dx, y0 + y, W, 3); }
}
// pinon pine: a rounder, denser crown than the juniper, short trunk
function hlPinon(ctx, x, y, s, T, t, seed = 1, o = {}) { hvJuniper(ctx, x, y, s, T, t, seed, Object.assign({ n: 44 }, o)); }
// ---------------------------------------------------------------- the full landscape (drop-in for hvDesert)
function hvLand(ctx, t, cam, o = {}) {
    const tod = o.tod || 'dawn', T = HV_TOD[tod], hz = o.hz ?? 1060, sunX = o.sunX ?? 780, sunY = o.sunY ?? hz - 30, seed = o.seed || 0;
    const key = `L${tod}_${hz}_${seed}_${o.mud ? 'm' : ''}`;
    L(ctx, cam, 0.04, () => hvSky(ctx, t, T, { hz, sunX, sunY, tod, disc: o.disc, stars: tod === 'night', moon: o.moon, sunA: o.sunA, clouds: o.clouds }));
    const R = o.ranges || [[0.92, 0.06, 170, 11, 0.7, 0.1], [0.7, 0.16, 260, 23, 0.9, 0.14], [0.45, 0.3, 380, 37, 1.1, 0.16], [0.18, 0.5, 300, 53, 1.5, 0.2]];
    R.forEach(([d, depth, amp, sd, fz, th], i) => {
        const cvs = hvCached('rng' + key + i, 3000, 1100, x => { x.translate(900, 0); const f = hlRidge(sd + seed, amp, { fz, th, x0: (sd + seed) * 137 }); hlRange(x, T, 1000, f, d, { sunX, seed: sd + seed, trees: i >= 2 ? 260 : 120 }); });
        L(ctx, cam, depth, () => { ctx.drawImage(cvs, -900, hz - 1000 + 4 * i, 3000, 1100); });
        L(ctx, cam, depth + 0.04, () => fogLayer(ctx, t, hz - 26 + i * 10, 110, T.haze, 0.24 - i * 0.04, 6 + i * 3, 3 + i));
    });
    const g = hvCached('gnd' + key, 2600, 1500, x => { x.translate(760, -hz + 20); hlGround(x, T, { hz, cx: 540, seed: 7 + seed, mud: o.mud, wash: o.wash }); });
    L(ctx, cam, 1, () => ctx.drawImage(g, -760, hz - 20, 2600, 1500));
    // mid-ground: an outcrop, rock clusters, trees and shrubs (depth sorted), with clearings for the action
    if (o.plants !== false) L(ctx, cam, 1, () => {
        const r = rngFrom(31 + seed), P = [], sunL = sunX > 540 ? 1 : -1;
        if (o.outcrop !== false) P.push([hz + 40, o.outX ?? (sunL > 0 ? 120 : 960), 0.5, 'o', 5]);
        const nC = o.clusters ?? 14;
        for (let c = 0; c < nC; c++) { const u = Math.pow(r(), 1.3), y = hz + 14 + u * 860, x = -260 + r() * 1600, s = 0.1 + (y - hz) / 860 * 1.0;
            const m = 2 + Math.floor(r() * 4); for (let q = 0; q < m; q++) { const kind = r(); P.push([y + (r() - 0.5) * 30 * s, x + (r() - 0.5) * 220 * s, s * (0.6 + r() * 0.5), kind < 0.35 ? 'r' : kind < 0.55 ? 'j' : kind < 0.85 ? 's' : 't', Math.floor(r() * 1000)]); } }
        for (let k = 0; k < (o.scatter ?? 40); k++) { const y = hz + 16 + Math.pow(r(), 1.5) * 880, x = -300 + r() * 1700, s = 0.1 + (y - hz) / 880; P.push([y, x, s, r() < 0.5 ? 't' : r() < 0.7 ? 'r' : 's', Math.floor(r() * 1000)]); }
        (o.extra || []).forEach(p => P.push(p));
        P.sort((a, b) => a[0] - b[0]);
        for (const [y, x, s, kind, sd] of P) { if (o.clear && x > o.clear[0] && x < o.clear[1] && y > o.clear[2]) continue;
            if (kind === 'o') hlOutcrop(ctx, x, y, s, T, sd, { sunL }); else if (kind === 'r') hlRock(ctx, x, y, s * 0.8, T, sd, { sunL }); else if (kind === 'j') hvJuniper(ctx, x, y, s * 0.85, T, t, sd, { sunL });
            else if (kind === 'p') hlPinon(ctx, x, y, s, T, t, sd, { sunL }); else if (kind === 's') hvSage(ctx, x, y, s * 0.7, T, t, sd, { sunL }); else hvTuft(ctx, x, y, s, T, t, sd, sd % 3 === 0); }
    });
    if (o.life !== false && tod !== 'night') L(ctx, cam, 0.2, () => { hlRavens(ctx, t, o.ravX ?? 300, o.ravY ?? hz - 520, 2, 0.45, 3); if (o.devil !== false) hlDustDevil(ctx, t, o.devX ?? 860, hz + 6, 260, T, 0.8); });
    if (o.rays !== false && tod !== 'night') L(ctx, cam, 0.3, () => { ctx.save(); ctx.beginPath(); ctx.rect(-2000, -3000, 5000, 3000 + hz - 40); ctx.clip(); hvRays(ctx, t, T, sunX, sunY, { k: o.rayK ?? 0.5, a0: -Math.PI / 2, spread: 2.6, n: 12 }); ctx.restore(); });
    L(ctx, cam, 0.9, () => hvDust(ctx, t, T, { n: o.dustN ?? 90, y: hz - 500, h: 1400 }));
    return T;
}
