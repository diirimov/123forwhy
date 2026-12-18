// ============================================================================
// HANTAVIRUS 1993 · V2 · the Four Corners desert, painted in the Kuru V2 manner (k2_jungle.js highlands():
// a graded sky with cloud banks, several ranges in atmospheric perspective, textured slopes, lit crests, mist
// between the layers, light shafts, foreground plants out of focus), adapted to the Colorado Plateau:
//   * flat-topped mesas and buttes with caprock, banded sandstone strata, desert-varnish streaks down the cliffs,
//     talus aprons, lit and shadowed faces;
//   * a dry lakebed (playa) whose clay is split into curled plates: a jittered, perspective-projected crack
//     network (no repeating tile), each plate shaded, lifted at the edge, casting a thin shadow into its crack;
//   * sage, rabbitbrush, juniper and piñon, grass tufts, pebbles; dust, heat haze, god rays.
// Static layers are painted once into cached canvases (pure functions of their parameters); motion (wind, dust,
// light) is drawn per frame from t.
// ============================================================================
'use strict';
const HV_TOD = {
    dawn: { sky: [[0, '#1c2440'], [0.38, '#4a4a6a'], [0.62, '#b07a7a'], [0.8, '#f0a470'], [0.92, '#ffd29a'], [1, '#ffe8c0']], sun: '#ffd8a0', haze: '#e8b898', far: '#b08a90', mid: '#9a6050', near: '#6a3424', ground: '#d6bea0', groundD: '#8a6a58', key: '#ffcf98', shadow: '#3a2a44', cloud: '#f2b48a', cloudD: '#6a5a78' },
    day: { sky: [[0, '#2a5a9a'], [0.45, '#5a8ac0'], [0.8, '#a8c4d8'], [1, '#e4e0d0']], sun: '#fffbe8', haze: '#d8d0c4', far: '#b0a4a4', mid: '#b0684a', near: '#8a4428', ground: '#e2cfae', groundD: '#a08468', key: '#fff2d8', shadow: '#5a4a60', cloud: '#ffffff', cloudD: '#9aa4b8' },
    dusk: { sky: [[0, '#141a34'], [0.4, '#3a2e4e'], [0.66, '#9a4a54'], [0.84, '#e8784a'], [1, '#ffb86a']], sun: '#ffb060', haze: '#c88070', far: '#7a5a6a', mid: '#6a3a3a', near: '#3a1e1a', ground: '#b88a70', groundD: '#5a3a34', key: '#ffa868', shadow: '#2a1e34', cloud: '#f08a5a', cloudD: '#4a3a5a' },
    night: { sky: [[0, '#03050c'], [0.5, '#0a1226'], [0.85, '#1a2440'], [1, '#2a3450']], sun: '#c8d8ff', haze: '#2a3448', far: '#1e2638', mid: '#161c2a', near: '#0c1018', ground: '#3a4050', groundD: '#141824', key: '#a9bcff', shadow: '#05070e', cloud: '#3a4a66', cloudD: '#101626' },
};
const HV_CACHE = {};
function hvCached(key, w, h, fn) { if (HV_CACHE[key]) return HV_CACHE[key]; const c = mkCanvas(w, h), x = c.getContext('2d'); fn(x, c); return HV_CACHE[key] = c; }
const hvC = (a, b, k) => col(mix(a, b, k));
// ---------------------------------------------------------------- sky
function hvSky(ctx, t, T, o = {}) {
    const y0 = o.y0 ?? -200, hz = o.hz ?? 1100;
    ctx.fillStyle = vgr(ctx, y0, hz + 60, T.sky); ctx.fillRect(-2000, -2500, 5200, hz + 2600);
    const sx = o.sunX ?? 760, sy = o.sunY ?? hz - 40;
    if (o.sun !== false) { glow(ctx, sx, sy, o.sunR ?? 1300, T.sun, o.sunA ?? 0.55, 'screen'); glow(ctx, sx, sy, (o.sunR ?? 1300) * 0.2, '#fff8e8', (o.sunA ?? 0.55) * 0.9, 'screen'); if (o.disc) { ctx.fillStyle = col('#fff6e0', 0.95); ellipse(ctx, sx, sy, 46, 46); ctx.fill(); } }
    if (o.stars) { const r = rngFrom(5); for (let i = 0; i < 320; i++) { const x = -300 + r() * 1700, y = -400 + r() * (hz + 200), a = r() * 0.85 * (0.6 + 0.4 * Math.sin(t * (1 + r() * 3) + i)); ctx.fillStyle = `rgba(230,236,255,${a})`; ctx.fillRect(x, y, 1.5 + r() * 1.8, 1.5 + r() * 1.8); } }
    if (o.moon) { glow(ctx, o.moon[0], o.moon[1], 360, '#9ab0e0', 0.35, 'screen'); ctx.fillStyle = '#eef2fa'; ellipse(ctx, o.moon[0], o.moon[1], 34, 34); ctx.fill(); ctx.fillStyle = 'rgba(160,170,190,0.4)'; ellipse(ctx, o.moon[0] - 8, o.moon[1] - 6, 9, 7); ctx.fill(); ellipse(ctx, o.moon[0] + 10, o.moon[1] + 8, 6, 5); ctx.fill(); }
    if (o.clouds !== false) hvClouds(ctx, t, T, o.cloudY ?? hz - 520, o.tod || 'dawn', sx, sy);
}
// wind-combed stratus: long soft bands, lit underneath toward the sun, darker on top; they drift slowly
function hvClouds(ctx, t, T, y, tod, sx, sy) {
    const sp = fogSprite(), r = rngFrom(41);
    const tinted = c => { const k = 'hvcl' + c, tc = pooled(k, sp.width, sp.height), tx = tc.getContext('2d'); if (!tc._done) { tx.drawImage(sp, 0, 0); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = c; tx.fillRect(0, 0, sp.width, sp.height); tc._done = 1; } return tc; };
    const dk = tinted(T.cloudD), lt = tinted(T.cloud);
    ctx.save();
    for (let i = 0; i < 16; i++) { const w = 700 + r() * 1300, h = 40 + r() * 90, x = ((r() * 2600 + t * (4 + r() * 6)) % 2900) - 900, yy = y + r() * 520 * (0.3 + 0.7 * r()), near = Math.max(0, 1 - Math.hypot(x + w / 2 - sx, yy - sy) / 1400);
        ctx.globalAlpha = 0.5 + 0.2 * r(); ctx.drawImage(dk, x, yy - h / 2, w, h); ctx.globalAlpha = (0.35 + 0.5 * near) * (tod === 'night' ? 0.4 : 1); ctx.drawImage(lt, x + 20, yy - h * 0.1, w * 0.94, h * 0.62); }
    ctx.restore();
}
// ---------------------------------------------------------------- mesas
// a mesa range: two-tier mesas (caprock over a wider bench), buttes and spires; eroded edges (notches, fluting),
// concave talus aprons. Returns {f, M} where f(x) is the silhouette height.
function hvMesaProfile(seed, n, x0, x1, amp, o = {}) {
    const r = rngFrom(seed), M = [];
    for (let i = 0; i < n; i++) { const cx = lerp(x0, x1, (i + 0.15 + r() * 0.7) / n), kind = r(), butte = kind < (o.butte ?? 0.25), spire = !butte && kind > 0.985;
        const w = (o.wMin ?? 90) + r() * (o.wVar ?? 360);
        M.push({ cx, w: spire ? 18 + r() * 16 : butte ? w * 0.45 : w, h: amp * (spire ? 0.9 + r() * 0.3 : butte ? 0.75 + r() * 0.35 : 0.45 + r() * 0.5), cliff: 10 + r() * 22, bench: 0.45 + r() * 0.2, benchW: 20 + r() * 60,
            talus: 70 + r() * 160, tk: 0.22 + r() * 0.18, s: r() * 100, notch: r() }); }
    const f = x => { let best = 0; for (const m of M) {
        const ex = noise1(x * 0.035, m.s) * m.cliff * 0.8 + noise1(x * 0.11, m.s + 2) * 3;   // eroded, irregular cliff line
        const d = Math.abs(x - m.cx) - m.w + ex; let v;
        if (d <= 0) { v = m.h * (1 - 0.008 * Math.abs(noise1(x * 0.01, m.s)) - (m.notch > 0.6 && Math.abs(x - m.cx - m.w * 0.3) < m.w * 0.06 ? 0.08 : 0)); }
        else if (d < m.cliff) v = m.h * lerp(1, m.bench + 0.04, Math.pow(d / m.cliff, 0.5));
        else if (d < m.cliff + m.benchW) v = m.h * (m.bench + 0.04 * (1 - (d - m.cliff) / m.benchW)) + noise1(x * 0.2, m.s) * 2;
        else if (d < m.cliff * 2 + m.benchW) v = m.h * lerp(m.bench, m.tk + 0.06, (d - m.cliff - m.benchW) / m.cliff);
        else { const u = clamp((d - m.cliff * 2 - m.benchW) / m.talus); v = m.h * (m.tk + 0.06) * Math.pow(1 - u, 2.2) + noise1(x * 0.08, m.s + 3) * 3 * (1 - u); }
        if (v > best) best = v; } return Math.max(best, (o.floor ?? 6) + fbm(x * 0.004, seed) * (o.roll ?? 16)); };
    return { f, M };
}
// paint a mesa layer into ctx (world coordinates); colour from the time of day and depth d (0 near .. 1 far)
function hvMesaLayer(ctx, T, y, amp, seed, d, o = {}) {
    const x0 = o.x0 ?? -900, x1 = o.x1 ?? 2000, { f, M } = hvMesaProfile(seed, o.n ?? 6, x0, x1, amp, o);
    const base = mix(mix(T.near, T.mid, clamp(d * 1.6)), T.far, clamp(d * 1.6 - 0.6)), hazeK = clamp(d * 0.85 + (o.haze ?? 0));
    const c0 = col(mix(base, T.haze, hazeK)), sunL = (o.sunX ?? 700) > 540 ? 1 : -1, step = 3, nd = 1 - d;
    const path = () => { ctx.beginPath(); ctx.moveTo(x0, y + 2000); for (let x = x0; x <= x1; x += step) ctx.lineTo(x, y - f(x)); ctx.lineTo(x1, y + 2000); ctx.closePath(); };
    path(); ctx.fillStyle = vgr(ctx, y - amp, y + (o.depth ?? 200), [[0, c0], [0.7, col(mix(mix(base, T.shadow, 0.25), T.haze, hazeK * 0.9))], [1, col(mix(base, T.shadow, 0.35 + 0.2 * nd))]]); ctx.fill();
    ctx.save(); path(); ctx.clip();
    const r = rngFrom(seed * 5 + 3);
    // strata: horizontal bands (sandstone layers): pale, rust and dark, slightly wavy, stronger on near ranges
    for (let k = 0; k < 40; k++) { const yy = y - amp * 1.25 + k * amp * 0.035 + r() * 5, th = 2 + r() * amp * 0.03, kind = r();
        const c = kind < 0.35 ? '#f6dcb4' : kind < 0.7 ? '#a8442a' : '#3a1a12';
        ctx.fillStyle = col(mix(mix(base, c, 0.45), T.haze, hazeK), (0.16 + 0.18 * nd) * (kind < 0.35 ? 1 : 0.9));
        ctx.beginPath(); ctx.moveTo(x0, yy); for (let x = x0; x <= x1; x += 30) ctx.lineTo(x, yy + Math.sin(x * 0.01 + k) * 1.5 + noise1(x * 0.02, k) * 2); ctx.lineTo(x1, yy + th); for (let x = x1; x >= x0; x -= 30) ctx.lineTo(x, yy + th + Math.sin(x * 0.012 + k) * 1.5); ctx.closePath(); ctx.fill(); }
    // per-column light: slopes facing the sun are lit (warm), slopes facing away and the front faces sit in shade
    for (let x = x0; x <= x1; x += step) { const h = f(x), sl = (f(x + 4) - f(x - 4)) / 8, face = -sl * sunL;
        if (h < 10) continue;
        if (face > 0.25) { ctx.fillStyle = col(mix(mix(T.key, base, 0.35), T.haze, hazeK * 0.7), clamp(face * 0.5) * (0.55 + 0.35 * nd)); ctx.fillRect(x, y - h, step + 0.5, h * 0.9); }
        else if (face < -0.25) { ctx.fillStyle = col(mix(T.shadow, T.haze, hazeK * 0.8), clamp(-face * 0.4) * 0.55); ctx.fillRect(x, y - h, step + 0.5, h); } }
    // front faces of the cliffs: a light-to-shade gradient across each mesa (lit toward the sun), vertical fluting,
    // varnish drips from the caprock, a lit caprock lip and its shadow band
    for (const m of M) {
        const top = y - m.h, xl = m.cx - m.w, xr = m.cx + m.w, ht = m.h * (1 - m.bench) + 4;
        ctx.fillStyle = lg(ctx, xl, 0, xr, 0, sunL > 0 ? [[0, col(T.shadow, 0.22 * nd + 0.08)], [0.7, col(T.shadow, 0)], [1, col(T.key, 0.16 * nd)]] : [[0, col(T.key, 0.16 * nd)], [0.3, col(T.shadow, 0)], [1, col(T.shadow, 0.22 * nd + 0.08)]]);
        ctx.fillRect(xl - 30, top, m.w * 2 + 60, m.h);
        // alcoves (soft recessed shade) and buttresses (soft lit columns) break the cliff into masses
        for (let k = 0; k < Math.max(2, Math.round(m.w / 40)); k++) { const x = xl + r() * m.w * 2, w = 10 + r() * m.w * 0.25, lit = r() < 0.45;
            ctx.fillStyle = lg(ctx, x - w, 0, x + w, 0, [[0, 'rgba(0,0,0,0)'], [0.5, lit ? col(mix(T.key, T.haze, hazeK), 0.12 * nd) : col(mix(T.shadow, T.haze, hazeK * 0.7), 0.22)], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(x - w, top + 6, w * 2, ht * (0.6 + r() * 0.4)); }
        for (let k = 0; k < Math.round(m.w / 20); k++) { const x = xl + r() * m.w * 2, L_ = ht * (0.2 + r() * 0.6), w = 1 + r() * 2.5 * nd + 0.4;
            ctx.fillStyle = lg(ctx, 0, top, 0, top + L_, [[0, col(mix('#24120c', T.haze, hazeK), (0.08 + r() * 0.1) * (0.5 + nd))], [1, col('#24120c', 0)]]); ctx.fillRect(x, top + 3, w, L_); }
        for (let k = 0; k < Math.round(m.w / 14); k++) { const x = xl + r() * m.w * 2, L_ = m.h * (0.08 + r() * 0.3); ctx.fillStyle = col(mix('#1a0c08', T.haze, hazeK), 0.08 + r() * 0.1); ctx.beginPath(); ctx.moveTo(x - 2, top + 4); ctx.lineTo(x + 2 + r() * 3, top + 4); ctx.lineTo(x + 0.5, top + 4 + L_); ctx.closePath(); ctx.fill(); }
        ctx.fillStyle = col(mix(T.key, T.haze, hazeK * 0.6), 0.5 * (0.4 + 0.6 * nd)); ctx.fillRect(xl, top - 1, m.w * 2, 2 + 2.5 * nd);
        ctx.fillStyle = col(mix(T.shadow, T.haze, hazeK), 0.32); ctx.fillRect(xl, top + 3 + 2 * nd, m.w * 2, 3 + 8 * nd);
        // the bench ledge: a lit top line, a shadow under it
        const by = y - m.h * m.bench; ctx.fillStyle = col(mix(T.key, T.haze, hazeK * 0.6), 0.3 * nd + 0.1); ctx.fillRect(xl - m.cliff - m.benchW, by - 1, m.w * 2 + (m.cliff + m.benchW) * 2, 2 + 1.5 * nd);
        // talus: scree specks, boulders and shrubs on the apron
        for (let k = 0; k < Math.round((m.talus + m.w) / 2.5 * (1.3 - d)); k++) { const x = m.cx + (r() < 0.5 ? -1 : 1) * (m.w + m.cliff * 2 + m.benchW + r() * m.talus * 0.9) - (r() - 0.5) * 20, yy = y - f(x) + 2 + r() * m.h * 0.25 * nd;
            const s = (0.8 + r() * 2.8) * (0.4 + nd); ctx.fillStyle = r() < 0.5 ? col(mix('#2a1a10', T.haze, hazeK), 0.35) : col(mix('#f2d4ac', T.haze, hazeK), 0.25); ellipse(ctx, x, yy, s, s * 0.6); ctx.fill(); }
    }
    // the flats and slopes in front: juniper and piñon dots (dark crowns with a lit side), denser and bigger toward us
    for (let k = 0; k < (o.trees ?? 260); k++) { const x = x0 + r() * (x1 - x0), yy = y - Math.min(f(x), 40) + Math.pow(r(), 1.4) * (o.depth ?? 200), s = (1.5 + r() * 3.5) * (1.4 - d) * (1 + (yy - y) / 260);
        ctx.fillStyle = col(mix(mix('#26301e', T.shadow, 0.3), T.haze, hazeK * 0.85), 0.8); ellipse(ctx, x, yy - s * 0.5, s, s * 0.75); ctx.fill();
        ctx.fillStyle = col(mix('#7a8a5a', T.haze, hazeK), 0.35 * nd); ellipse(ctx, x + s * 0.35 * sunL, yy - s * 0.7, s * 0.5, s * 0.4); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = col(mix(T.key, T.haze, hazeK * 0.6), 0.4 * (0.4 + 0.6 * nd)); ctx.lineWidth = 1.4; ctx.beginPath(); for (let x = x0; x <= x1; x += step) { const yy = y - f(x) + 1; x === x0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke();
    return f;
}
// ---------------------------------------------------------------- the playa: cracked clay plates in perspective
// ground plane: X across, Z into the distance (camera at height hgt, horizon at hz, focal f). The clay plates are a
// true Voronoi diagram of jittered sites in ground space (each cell clipped by its neighbours' bisectors), projected
// into perspective: irregular 4- to 7-sided plates, every one different, sizes varying, nothing tiles.
function hvClip(poly, a, b, c) {   // keep the half-plane a*x + b*y <= c
    const out = []; for (let i = 0; i < poly.length; i++) { const P = poly[i], Q = poly[(i + 1) % poly.length], dp = a * P[0] + b * P[1] - c, dq = a * Q[0] + b * Q[1] - c;
        if (dp <= 0) out.push(P); if ((dp <= 0) !== (dq <= 0)) { const u = dp / (dp - dq); out.push([P[0] + (Q[0] - P[0]) * u, P[1] + (Q[1] - P[1]) * u]); } } return out; }
function hvPlaya(ctx, T, o = {}) {
    const hz = o.hz ?? 1100, f = o.f ?? 900, hgt = o.hgt ?? 1.6, cx = o.cx ?? 540, seed = o.seed ?? 7, cs = o.cell ?? 0.42;
    const P = (X, Z) => [cx + X * f / Z, hz + hgt * f / Z];
    ctx.fillStyle = vgr(ctx, hz - 4, 1920 + 400, [[0, col(mix(T.ground, T.haze, 0.55))], [0.1, col(mix(T.ground, T.haze, 0.15))], [1, col(mix(T.ground, T.groundD, 0.25))]]); ctx.fillRect(-1200, hz - 4, 3500, 2400);
    const z0 = o.z0 ?? 0.7, zMax = o.zMax ?? 26;
    const site = (i, j) => { const h1 = hash(i * 7919 + j * 104729 + seed), h2 = hash(i * 31 + j * 7907 + seed * 3), sz = cs * (0.75 + 0.5 * hash(i * 13 + j * 17 + seed)); return [(i + 0.5 + (h1 - 0.5) * 0.85) * cs, (j + 0.5 + (h2 - 0.5) * 0.85) * cs, sz]; };
    const j0 = Math.floor(z0 / cs) - 1, j1 = Math.ceil(zMax / cs);
    const lightDir = [0.6, -0.8];   // plate rims facing the low sun catch light
    for (let j = j1; j >= j0; j--) {
        const Zc = (j + 0.5) * cs; if (Zc < z0 - cs) continue;
        const xr = Zc * (cx + 700) / f + 1, i0 = Math.floor(-xr / cs), i1 = Math.ceil(xr / cs);
        const far = clamp(Zc / 16), lw = clamp(2.6 / Math.sqrt(Math.max(Zc, 0.3)), 0.35, 4);
        for (let i = i0; i <= i1; i++) {
            const s0 = site(i, j); let poly = [[s0[0] - cs * 1.5, s0[1] - cs * 1.5], [s0[0] + cs * 1.5, s0[1] - cs * 1.5], [s0[0] + cs * 1.5, s0[1] + cs * 1.5], [s0[0] - cs * 1.5, s0[1] + cs * 1.5]];
            for (let di = -2; di <= 2; di++) for (let dj = -2; dj <= 2; dj++) { if (!di && !dj) continue; const s1 = site(i + di, j + dj), a = s1[0] - s0[0], b = s1[1] - s0[1], c = (s1[0] * s1[0] + s1[1] * s1[1] - s0[0] * s0[0] - s0[1] * s0[1]) / 2; poly = hvClip(poly, a, b, c); if (poly.length < 3) break; }
            if (poly.length < 3) continue;
            if (Math.min(...poly.map(p => p[1])) < z0 * 0.92) continue;
            // the crack width varies (some plates nearly fused), the plate is inset toward its centroid
            const gx = poly.reduce((a, p) => a + p[0], 0) / poly.length, gz = poly.reduce((a, p) => a + p[1], 0) / poly.length, gap = 0.025 + 0.05 * hash(i * 3 + j * 5 + seed);
            const ins = poly.map(p => { const dx = p[0] - gx, dz = p[1] - gz, L_ = Math.hypot(dx, dz) || 1, k = Math.max(0, 1 - gap / L_); return [gx + dx * k, gz + dz * k]; });
            const S0 = poly.map(p => P(p[0], p[1])), S1 = ins.map(p => P(p[0], p[1]));
            const mx = S1.reduce((a, p) => a + p[0], 0) / S1.length; if (mx < -300 || mx > 1400) continue;
            // the crack (dark, filled from the true cell), the plate surface with tone variation, a soft inner shade
            ctx.fillStyle = col(mix(mix(T.groundD, T.shadow, 0.45), T.haze, far * 0.75)); ctx.beginPath(); S0.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill();
            const tone = hash(i * 17 + j * 29 + seed) - 0.5, base = mix(mix(T.ground, tone > 0 ? '#fff4e0' : T.groundD, Math.abs(tone) * 0.28), T.haze, far * 0.55);
            ctx.fillStyle = col(base); ctx.beginPath(); S1.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill();
            if (Zc < 9) {
                // the plate is dished (edges curl up): the centre slightly darker, edges facing the sun lit, the others shaded
                const cxs = S1.reduce((a, p) => a + p[0], 0) / S1.length, cys = S1.reduce((a, p) => a + p[1], 0) / S1.length, rad = Math.max(...S1.map(p => Math.hypot(p[0] - cxs, p[1] - cys)));
                ctx.save(); ctx.clip(); ctx.fillStyle = rg(ctx, cxs, cys, 1, rad, [[0, col(T.groundD, 0.12 * (1 - far))], [0.7, col(T.groundD, 0)], [1, col(T.key, 0.06)]]); ctx.fillRect(cxs - rad, cys - rad, rad * 2, rad * 2); ctx.restore();
                for (let k = 0; k < ins.length; k++) { const A = ins[k], B = ins[(k + 1) % ins.length], nx = (B[1] - A[1]), nz = -(B[0] - A[0]), nl = Math.hypot(nx, nz) || 1, dot = (nx * lightDir[0] + nz * lightDir[1]) / nl;
                    const a_ = S1[k], b_ = S1[(k + 1) % S1.length];
                    if (dot > 0.1) { ctx.strokeStyle = col(T.key, 0.55 * dot * (1 - far)); ctx.lineWidth = lw; } else { ctx.strokeStyle = col(T.shadow, 0.3 * (1 - far)); ctx.lineWidth = lw * 1.2; }
                    ctx.beginPath(); ctx.moveTo(a_[0], a_[1]); ctx.lineTo(b_[0], b_[1]); ctx.stroke(); }
                // a hairline fissure across some plates (the next generation of cracks)
                if (hash(i * 7 + j * 13) < 0.35) { const k0 = Math.floor(hash(i + j * 3) * S1.length), k1 = (k0 + 2) % S1.length, u = 0.3 + 0.4 * hash(i * 5 + j);
                    const pa = [lerp(S1[k0][0], S1[(k0 + 1) % S1.length][0], u), lerp(S1[k0][1], S1[(k0 + 1) % S1.length][1], u)], pb = [lerp(S1[k1][0], S1[(k1 + 1) % S1.length][0], 1 - u), lerp(S1[k1][1], S1[(k1 + 1) % S1.length][1], 1 - u)];
                    ctx.strokeStyle = col(mix(T.groundD, T.shadow, 0.3), 0.5 * (1 - far)); ctx.lineWidth = lw * 0.45; ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.quadraticCurveTo(cxs + (hash(i * 9) - 0.5) * rad * 0.5, cys + (hash(j * 9) - 0.5) * rad * 0.3, lerp(pa[0], pb[0], 0.5 + 0.5 * hash(i + 2 * j)), lerp(pa[1], pb[1], 0.5 + 0.5 * hash(i + 2 * j))); ctx.stroke(); }
                // grit, salt crust and the odd pebble on the plate
                const n = Math.round(rad * rad / 160); for (let k = 0; k < Math.min(n, 90); k++) { const u = hash(i * 101 + j * 7 + k), v = hash(i * 53 + j * 19 + k * 3), px = cxs + (u - 0.5) * rad * 1.3, py = cys + (v - 0.5) * rad * 0.9;
                    ctx.fillStyle = k % 4 === 0 ? col('#fffaf0', 0.3) : col(T.groundD, 0.18); ctx.fillRect(px, py, lw * 0.7, lw * 0.5); }
            }
        }
    }
    // mottling: damp dark patches and pale salt crust in perspective, then fine grime
    { const r = rngFrom(seed + 77); for (let k = 0; k < 60; k++) { const Z = z0 + Math.pow(r(), 1.5) * 14, X = (r() - 0.5) * Z * 1.6, [px, py] = P(X, Z), w = (0.6 + r() * 2.2) * f / Z, light = r() < 0.45;
        ctx.save(); ctx.translate(px, py); ctx.scale(1, hgt / Z * 0.9 + 0.12); ctx.fillStyle = rg(ctx, 0, 0, 0, w, [[0, col(light ? '#fff6e6' : T.groundD, light ? 0.14 : 0.16)], [1, col(T.groundD, 0)]]); ctx.fillRect(-w, -w, w * 2, w * 2); ctx.restore(); }
      ctx.save(); ctx.beginPath(); ctx.rect(-1200, hz + 40, 3500, 2400); ctx.clip(); ctx.translate(0, hz); ctx.scale(1, 0.45); ttGrime(ctx, -1200, 60, 3500, 5000, 0.55, 3, 1.4); ctx.restore(); }
    // dust settled in the far distance, the mirage band at the horizon
    ctx.fillStyle = vgr(ctx, hz - 30, hz + 240, [[0, col(T.haze, 0.9)], [0.35, col(T.haze, 0.35)], [1, col(T.haze, 0)]]); ctx.fillRect(-1200, hz - 30, 3500, 270);
}
// ---------------------------------------------------------------- plants
// big sagebrush: a dome of silver-green leaf clusters on twisted grey stems; wind sways the crown
function hvSage(ctx, x, y, s, T, t, seed = 1, o = {}) {
    const r = rngFrom(seed), sway = (fbm(t * 0.8, seed) * 0.6 + (o.gust || 0)) * 0.08, sun = o.sunL ?? 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    contactShadow(ctx, 30 * sun, 4, 170, 0.4);
    ctx.strokeStyle = '#4a4038'; ctx.lineCap = 'round';
    for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (r() - 0.5) * 1.6, L_ = 60 + r() * 70; ctx.lineWidth = 6 - k * 0.5; ctx.beginPath(); ctx.moveTo((r() - 0.5) * 20, 0); ctx.quadraticCurveTo(Math.cos(a) * L_ * 0.4, Math.sin(a) * L_ * 0.5, Math.cos(a + sway) * L_, Math.sin(a + sway) * L_); ctx.stroke(); }
    const leafD = col(mix('#5a6a58', T.shadow, 0.35)), leafM = '#8a9a82', leafL = col(mix('#c8d4bc', T.key, 0.3));
    for (let k = 0; k < (o.n ?? 70); k++) { const a = r() * Math.PI, rr = 40 + r() * 90, px = Math.cos(a) * rr * 1.25 + sway * 200 * (rr / 130), py = -Math.sin(a) * rr * 0.85 - 30, side = px * sun;
        ctx.fillStyle = py < -80 || side > 30 ? (r() < 0.5 ? leafL : leafM) : (r() < 0.6 ? leafD : leafM);
        for (let q = 0; q < 4; q++) { ellipse(ctx, px + (r() - 0.5) * 22, py + (r() - 0.5) * 16, 6 + r() * 6, 3 + r() * 3, r() * 3); ctx.fill(); } }
    ctx.restore();
}
// juniper: a twisted, shaggy-barked trunk, dark green foliage in dense clumps, blue berries; a cast shadow
function hvJuniper(ctx, x, y, s, T, t, seed = 1, o = {}) {
    const r = rngFrom(seed), sway = fbm(t * 0.6, seed) * 0.04, sun = o.sunL ?? 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.save(); ctx.scale(1, 0.25); ctx.fillStyle = rg(ctx, 120 * sun, 0, 10, 300, [[0, 'rgba(20,14,20,0.45)'], [1, 'rgba(20,14,20,0)']]); ctx.fillRect(-400, -400, 900, 800); ctx.restore();
    ctx.lineCap = 'round';
    const branch = (x0, y0, a, L_, w, d) => { const x1 = x0 + Math.cos(a) * L_, y1 = y0 + Math.sin(a) * L_; ctx.strokeStyle = lg(ctx, x0 - w, 0, x0 + w, 0, [[0, '#3a2a22'], [0.5, '#8a7464'], [1, '#2a1e18']]); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + (r() - 0.5) * L_ * 0.4, (y0 + y1) / 2, x1, y1); ctx.stroke();
        ctx.strokeStyle = 'rgba(30,20,16,0.4)'; ctx.lineWidth = 1.5; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x0 + (k - 1) * w * 0.25, y0); ctx.lineTo(x1 + (k - 1) * w * 0.15, y1); ctx.stroke(); }
        if (d > 0) for (let k = 0; k < 2; k++) branch(x1, y1, a + (k ? 0.5 : -0.6) + (r() - 0.5) * 0.4 + sway, L_ * (0.55 + r() * 0.2), w * 0.62, d - 1); };
    branch(0, 0, -Math.PI / 2 - 0.15, 120, 28, 3);
    const clumps = []; for (let k = 0; k < (o.n ?? 34); k++) { const a = r() * TAU, rr = Math.sqrt(r()); clumps.push([Math.cos(a) * rr * 150 + sway * 400, -250 + Math.sin(a) * rr * 120 - r() * 30, 22 + r() * 30]); }
    clumps.sort((a, b) => a[1] - b[1]);
    for (const [cx_, cy_, rr] of clumps) { const lit = clamp(0.5 + (cx_ * sun) / 260 - (cy_ + 250) / 500);
        // a clump = a soft dark mass + many short scale-leaf sprays radiating out (feathery edge), lit on the sun side
        ctx.fillStyle = col(mix('#1c2a18', T.shadow, 0.35)); ellipse(ctx, cx_, cy_, rr * 1.05, rr * 0.8); ctx.fill();
        for (let q = 0; q < 26; q++) { const a = r() * TAU, d = rr * (0.4 + r() * 0.75), px = cx_ + Math.cos(a) * d, py = cy_ + Math.sin(a) * d * 0.75, up = Math.sin(a) < 0 ? 1 : 0, lk = clamp(lit + (Math.cos(a) * sun) * 0.4 + up * 0.2);
            ctx.strokeStyle = col(mix(mix('#24361e', '#7a9458', lk), T.key, 0.2 * lk), 0.9); ctx.lineWidth = 2.5 + r() * 2.5; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(px - Math.cos(a) * 6, py - Math.sin(a) * 5); ctx.lineTo(px + Math.cos(a) * (6 + r() * 8), py + Math.sin(a) * (4 + r() * 6)); ctx.stroke(); }
        if (r() < 0.35) { ctx.fillStyle = 'rgba(150,170,210,0.85)'; for (let q = 0; q < 4; q++) { ellipse(ctx, cx_ + (r() - 0.5) * rr, cy_ + (r() - 0.5) * rr * 0.6, 3, 3); ctx.fill(); } } }
    ctx.restore();
}
// rabbitbrush (yellow tops), grass tufts, pebbles
function hvTuft(ctx, x, y, s, T, t, seed = 1, yellow = false) {
    const r = rngFrom(seed), sw = fbm(t * 1.1, seed) * 0.12;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
    for (let k = 0; k < 22; k++) { const a = -Math.PI / 2 + (r() - 0.5) * 1.4, L_ = 30 + r() * 60; ctx.strokeStyle = r() < 0.5 ? col(mix('#a89a6a', T.key, 0.2)) : '#6a6448'; ctx.lineWidth = 2 + r() * 1.5; ctx.beginPath(); ctx.moveTo((r() - 0.5) * 16, 0); ctx.quadraticCurveTo(Math.cos(a) * L_ * 0.5, Math.sin(a) * L_ * 0.5, Math.cos(a + sw) * L_, Math.sin(a + sw) * L_); ctx.stroke();
        if (yellow && r() < 0.6) { ctx.fillStyle = r() < 0.5 ? '#e8c440' : '#c89a28'; ellipse(ctx, Math.cos(a + sw) * L_, Math.sin(a + sw) * L_, 5, 4); ctx.fill(); } }
    ctx.restore();
}
function hvPebbles(ctx, T, x0, x1, y0, y1, n, seed) { const r = rngFrom(seed); for (let k = 0; k < n; k++) { const y = lerp(y0, y1, Math.pow(r(), 0.7)), x = lerp(x0, x1, r()), s = (1 + 7 * (y - y0) / (y1 - y0)) * (0.5 + r());
    ctx.fillStyle = col(mix(T.shadow, '#000', 0.2), 0.35); ellipse(ctx, x + s * 0.4, y + s * 0.3, s * 1.1, s * 0.45); ctx.fill(); ctx.fillStyle = col(mix(r() < 0.5 ? '#a08068' : '#c4aa8a', T.key, 0.15)); ellipse(ctx, x, y, s, s * 0.6); ctx.fill(); ctx.fillStyle = col(T.key, 0.4); ellipse(ctx, x - s * 0.3, y - s * 0.25, s * 0.4, s * 0.2); ctx.fill(); } }
// ---------------------------------------------------------------- atmosphere
function hvDust(ctx, t, T, o = {}) {   // floating dust motes catching the light, drifting with the wind
    const r = rngFrom(o.seed ?? 9), n = o.n ?? 120, wind = o.wind ?? 30;
    for (let k = 0; k < n; k++) { const x = ((r() * 1400 + t * wind * (0.5 + r())) % 1400) - 160, y = (r() * (o.h ?? 1920) + Math.sin(t * 0.7 + k) * 20 + (o.y ?? 0)), s = 1 + r() * 3 * (o.big ?? 1), a = (0.2 + 0.5 * r()) * (0.5 + 0.5 * Math.sin(t * 1.3 + k * 2));
        ctx.fillStyle = col(T.key, a * (o.a ?? 0.6)); ellipse(ctx, x, y, s, s); ctx.fill(); }
}
// god rays from the sun through the haze (soft screen wedges)
function hvRays(ctx, t, T, sx, sy, o = {}) {
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const r = rngFrom(o.seed ?? 3), n = o.n ?? 9;
    for (let k = 0; k < n; k++) { const a = (o.a0 ?? Math.PI * 0.55) + (r() - 0.5) * (o.spread ?? 1.2) + Math.sin(t * 0.2 + k) * 0.01, w = 0.02 + r() * 0.05, L_ = 1800 + r() * 800, al = (0.04 + r() * 0.06) * (o.k ?? 1) * (0.8 + 0.2 * Math.sin(t * 0.6 + k * 1.7));
        ctx.fillStyle = lg(ctx, sx, sy, sx + Math.cos(a) * L_, sy + Math.sin(a) * L_, [[0, col(T.key, al)], [1, col(T.key, 0)]]);
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a - w) * L_, sy + Math.sin(a - w) * L_); ctx.lineTo(sx + Math.cos(a + w) * L_, sy + Math.sin(a + w) * L_); ctx.closePath(); ctx.fill(); }
    ctx.restore();
}
// ---------------------------------------------------------------- the full plate
// hvDesert(ctx, t, cam, o): sky, 4 mesa ranges (far to near) with haze between, the ground (playa | scrub),
// vegetation; layer depths give parallax. o.tod, o.hz (horizon y at cam.y=0), o.ground, o.sunX/sunY
function hvDesert(ctx, t, cam, o = {}) {
    const tod = o.tod || 'dawn', T = HV_TOD[tod], hz = o.hz ?? 1060, sunX = o.sunX ?? 780, sunY = o.sunY ?? hz - 30;
    const key = `${tod}_${hz}_${o.ground || 'playa'}_${o.seed || 0}`;
    L(ctx, cam, 0.04, () => hvSky(ctx, t, T, { hz, sunX, sunY, tod, disc: o.disc, stars: tod === 'night', moon: o.moon, sunA: o.sunA }));
    // ranges: far (pale, hazed) to near; cached per tod
    const R = o.ranges || [[0.95, 0.08, 150, 11, 9], [0.8, 0.18, 250, 23, 7], [0.6, 0.34, 360, 37, 5], [0.38, 0.55, 430, 53, 3]];
    R.forEach(([d, depth, amp, seed, n], i) => {
        const cvs = hvCached('mesa' + key + i, 3000, 1300, (x) => { x.translate(900, 0); hvMesaLayer(x, T, 1000, amp, seed + (o.seed || 0), d, { n, sunX, depth: 260, wMin: 30 + amp * 0.08, wVar: 70 + amp * 0.32, butte: 0.35 }); });
        L(ctx, cam, depth, () => { ctx.drawImage(cvs, -900, hz - 1000 + 6 * i, 3000, 1300); });
        if (i < 3) L(ctx, cam, depth + 0.05, () => fogLayer(ctx, t, hz - 30 + i * 12, 120, T.haze, 0.22 - i * 0.04, 6 + i * 3, 3 + i));
    });
    // ground
    if ((o.ground || 'playa') === 'playa') {
        const g = hvCached('playa' + key, 2400, 1400, (x) => { x.translate(660, -hz + 20); hvPlaya(x, T, { hz, cx: 540, seed: 7 + (o.seed || 0) }); });
        L(ctx, cam, 1, () => ctx.drawImage(g, -660, hz - 20, 2400, 1400));
    } else {
        const g = hvCached('scrub' + key, 2400, 1400, (x) => { x.translate(660, -hz + 20); hvScrub(x, T, hz, 13 + (o.seed || 0)); });
        L(ctx, cam, 1, () => ctx.drawImage(g, -660, hz - 20, 2400, 1400));
    }
    // vegetation, back to front (perspective scale from y)
    if (o.plants !== false) L(ctx, cam, 1, () => {
        const r = rngFrom(31 + (o.seed || 0)), P = [];
        const n = o.ground === 'scrub' ? 46 : 14;
        for (let k = 0; k < n; k++) { const y = hz + 20 + Math.pow(r(), 1.6) * 900, x = -300 + r() * 1700, s = 0.12 + (y - hz) / 900 * 1.1; P.push([y, x, s, r() < 0.12 ? 'j' : r() < 0.6 ? 's' : 't', Math.floor(r() * 1000)]); }
        (o.extra || []).forEach(p => P.push(p));
        P.sort((a, b) => a[0] - b[0]);
        for (const [y, x, s, kind, sd] of P) { if (o.clear && x > o.clear[0] && x < o.clear[1] && y > o.clear[2]) continue;
            if (kind === 'j') hvJuniper(ctx, x, y, s * 0.9, T, t, sd, { sunL: sunX > 540 ? 1 : -1 }); else if (kind === 's') hvSage(ctx, x, y, s * 0.7, T, t, sd, { sunL: sunX > 540 ? 1 : -1 }); else hvTuft(ctx, x, y, s, T, t, sd, sd % 3 === 0); }
    });
    if (o.rays !== false && tod !== 'night') L(ctx, cam, 0.3, () => { ctx.save(); ctx.beginPath(); ctx.rect(-2000, -3000, 5000, 3000 + hz - 40); ctx.clip(); hvRays(ctx, t, T, sunX, sunY, { k: o.rayK ?? 0.55, a0: -Math.PI / 2, spread: 2.6, n: 12 }); ctx.restore(); });
    L(ctx, cam, 0.9, () => hvDust(ctx, t, T, { n: o.dustN ?? 90, y: hz - 500, h: 1400 }));
    return T;
}
// sandy scrub ground: soil tone variation, wind ripples, stones, small tufts (cached)
function hvScrub(ctx, T, hz, seed) {
    ctx.fillStyle = vgr(ctx, hz - 4, 2300, [[0, col(mix(T.ground, T.haze, 0.5))], [0.15, col(mix(T.ground, '#c09a74', 0.4))], [1, col(mix(T.ground, T.groundD, 0.5))]]); ctx.fillRect(-1200, hz - 4, 3500, 2400);
    const r = rngFrom(seed);
    for (let k = 0; k < 160; k++) { const y = hz + Math.pow(r(), 1.4) * 1300, x = -800 + r() * 2600, w = (40 + r() * 260) * (0.2 + (y - hz) / 700), h = w * 0.12;
        ctx.fillStyle = col(r() < 0.5 ? mix(T.groundD, T.shadow, 0.2) : mix(T.ground, '#fff0dc', 0.25), 0.12 + r() * 0.12); ellipse(ctx, x, y, w, h); ctx.fill(); }
    ctx.strokeStyle = col(T.groundD, 0.18); for (let k = 0; k < 90; k++) { const y = hz + 20 + Math.pow(r(), 1.3) * 1200, x = -600 + r() * 2200, w = (60 + r() * 200) * (0.2 + (y - hz) / 700); ctx.lineWidth = 1 + (y - hz) / 400; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 4 - r() * 6, x + w, y); ctx.stroke(); }
    hvPebbles(ctx, T, -800, 1800, hz + 20, hz + 1300, 260, seed + 3);
}
// out-of-focus foreground framing: big blurred sage and stones at the frame edge (the Kuru fgFrame idea)
function hvFG(ctx, t, T, side = 1, o = {}) {
    const d = 6, c = pooled('hvfg' + side, Math.ceil(W / d), Math.ceil(H / d)), x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(1 / d, 0, 0, 1 / d, 0, 0);
    hvSage(x, side > 0 ? 1080 + (o.dx ?? 30) : -(o.dx ?? 30), o.y ?? 1960, o.s ?? 3.2, Object.assign({}, T, { key: mix(T.key, '#000000', 0.3) }), t, o.seed ?? 5, { n: 90, sunL: -side });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = o.a ?? 1; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, 0, 0, c.width, c.height, 0, 0, W, H); ctx.restore();
}
