// ============================================================================
// THE TEN PLAGUES OF EGYPT · the world: a monumental city on the Nile, drawn in true perspective so a camera can
// crane, push and pan over it with real parallax. Everything is a pure function of (camera, t).
//
//   ground plane: X (m, right), Y (m, up), Z (m, forward). egP(cam, X, Y, Z) -> [sx, sy, k (px per m)]
//   the river:    centre line egRiverX(Z), width EG_RW; the tide of blood advances from upstream (far) toward the
//                 camera: o.front(t) = the Z of the leading edge (Infinity = no blood yet, 0 = all red)
//   the city:     houses (whitewashed, ochre, mudbrick; roof canopies), temple pylons with painted reliefs and
//                 pennants, colonnades with papyrus capitals, obelisks with gold tips, seated colossi, palms, quays,
//                 boats with linen sails, ibis flights, distant pyramids and desert cliffs, a low golden sun
//   light:        the sun low on the left: left faces lit gold, fronts in warm half-light, right faces in violet shade,
//                 long shadows to the right; atmospheric haze with distance
// ============================================================================
'use strict';
const EGC = {
    skyTop: '#162a66', skyMid: '#4a6aa6', skyLow: '#f0b868', horizon: '#ffe0a0', sun: '#fff4d0',
    sand: '#d4a870', sandD: '#8a6038', field: '#5f7c36', fieldD: '#36501e', palm: '#2c4a20',
    water: '#1d6a84', waterFar: '#a8c8cc', waterDeep: '#103e5a',
    blood: '#8e1016', bloodHi: '#d23a2a', bloodDk: '#3e0408',
    stone: '#e0c290', stoneD: '#8c6a48', shadow: '#3a2c4c', haze: '#f2cf98', key: '#ffd49a',
};
const EG_RW = 300;   // river width, metres
function egRiverX(Z) { return 150 * Math.sin(Z / 760 + 0.5) + 240 * Math.sin(Z / 2100 - 1.0) + 130; }
function egCam(o) { return Object.assign({ x: 0, z: 0, h: 60, f: 1150, hy: 560, px: 0 }, o); }
function egP(cam, X, Y, Z) { const dz = Z - cam.z; if (dz < 0.5) return null; const k = cam.f / dz; return [W / 2 + cam.px + (X - cam.x) * k, cam.hy + (cam.h - (EG_MIRROR ? -Y : Y)) * k, k]; }
function egHaze(cam, Z) { return clamp(1 - Math.exp(-(Z - cam.z) / 3200)) * 0.85; }
function egMix(c, hz, tgt = EGC.haze) { return ttHex(mix(c, tgt, hz)); }
// face light: lit side (toward the sun on the left), front, shade side, roof
function egFace(c, kind, hz) {
    const m = kind === 'left' ? mix(mix(c, '#ffffff', 0.06), EGC.key, 0.22) : kind === 'front' ? mix(c, '#7a5a5a', 0.22) : kind === 'right' ? mix(c, EGC.shadow, 0.55) : mix(mix(c, '#ffffff', 0.1), EGC.key, 0.12);
    return ttHex(mix(m, EGC.haze, hz));
}
// ---------------------------------------------------------------- sky
// cloud sprites: built once per seed (deterministic), soft-edged masses lit from below by the low sun:
// a lapis-violet body, a rose middle, a hot gold underside and a thin bright rim along the bottom edge
const EG_CLOUDS = {};
function egCloudSprite(seed, w, h, kind) {
    const key = seed + ':' + w + ':' + h + ':' + kind; if (EG_CLOUDS[key]) return EG_CLOUDS[key];
    const r = rngFrom(seed * 13 + 5), pad = 40, cw = w + pad * 2, ch = h + pad * 2;
    const mask = mkCanvas(cw, ch), m = mask.getContext('2d');
    m.filter = 'blur(' + (kind === 'streak' ? 3 : 5) + 'px)'; m.fillStyle = '#fff';
    const n = kind === 'streak' ? 26 : 40;
    for (let i = 0; i < n; i++) {
        const u = r(), x = pad + w * (0.04 + 0.92 * u), env = Math.pow(Math.sin(Math.PI * (0.04 + 0.92 * u)), 0.7);
        const rx = (kind === 'streak' ? 40 + r() * 110 : 30 + r() * 70) * (0.5 + env * 0.6), ry = (kind === 'streak' ? h * (0.16 + r() * 0.2) : h * (0.2 + r() * 0.32)) * (0.35 + 0.65 * env);
        const y = pad + h * 0.78 - ry * (0.55 + r() * 0.5);
        m.beginPath(); m.ellipse(x, y, rx, ry, 0, 0, TAU); m.fill();
    }
    m.filter = 'none'; m.fillRect(0, 0, 0, 0);
    // body colour
    const body = mkCanvas(cw, ch), b = body.getContext('2d');
    b.drawImage(mask, 0, 0); b.globalCompositeOperation = 'source-in';
    b.fillStyle = lg(b, 0, pad, 0, pad + h, [[0, '#2e3c7a'], [0.45, '#5a4a86'], [0.75, '#b06a7a'], [1, '#f0a060']]); b.fillRect(0, 0, cw, ch);
    // underside rim: the mask minus itself shifted up -> the lower edge band, filled hot gold
    const rim = mkCanvas(cw, ch), q = rim.getContext('2d');
    q.drawImage(mask, 0, 0); q.globalCompositeOperation = 'destination-out'; q.drawImage(mask, 0, -7);
    q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ffd890'; q.fillRect(0, 0, cw, ch);
    b.globalCompositeOperation = 'source-atop'; b.globalAlpha = 0.9; b.drawImage(rim, 0, 0);
    // a soft top light (the sky's blue) on the upper bumps
    const top = mkCanvas(cw, ch), q2 = top.getContext('2d');
    q2.drawImage(mask, 0, 0); q2.globalCompositeOperation = 'destination-out'; q2.drawImage(mask, 0, 10);
    q2.globalCompositeOperation = 'source-in'; q2.fillStyle = '#7a8ad0'; q2.fillRect(0, 0, cw, ch);
    b.globalAlpha = 0.35; b.drawImage(top, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over';
    return EG_CLOUDS[key] = { c: body, pad };
}
const EG_SKY_BANDS = {};
function egSkyBands(seed) {
    if (EG_SKY_BANDS[seed]) return EG_SKY_BANDS[seed];
    const r = rngFrom(seed * 7 + 3), out = [];
    // high streaks (cirrus-like, thin), a middle layer of long masses, low heavy banks near the horizon
    for (let i = 0; i < 7; i++) out.push({ alt: 1500 + r() * 700, x: r() * 1700 - 300, w: 500 + r() * 600, h: 40 + r() * 30, kind: 'streak', v: 4 + r() * 4, seed: i + 1 });
    for (let i = 0; i < 8; i++) out.push({ alt: 700 + r() * 800, x: r() * 1700 - 300, w: 420 + r() * 520, h: 90 + r() * 70, kind: 'mass', v: 6 + r() * 6, seed: 20 + i });
    for (let i = 0; i < 6; i++) out.push({ alt: 170 + r() * 380, x: r() * 1800 - 350, w: 520 + r() * 600, h: 70 + r() * 60, kind: 'mass', v: 3 + r() * 4, seed: 40 + i });
    out.sort((a, b) => b.alt - a.alt);
    return EG_SKY_BANDS[seed] = out;
}
function egSky(ctx, cam, t, o = {}) {
    const hy = cam.hy, om = o.ominous || 0, sunX = (o.sunX ?? 250) + cam.px * 0.15, sunY = hy - (o.sunH ?? 170);
    ctx.fillStyle = lg(ctx, 0, hy - 1500, 0, hy + 10, [[0, ttHex(mix('#0a1644', '#0a0618', om * 0.6))], [0.35, ttHex(mix('#1c3478', '#2a1438', om * 0.5))], [0.62, ttHex(mix('#4a5c9a', '#6a2a3a', om * 0.5))], [0.84, ttHex(mix('#e09a5a', '#d0482a', om * 0.5))], [1, ttHex(mix('#ffd890', '#ff8a4a', om * 0.4))]]);
    ctx.fillRect(-200, -200, W + 400, hy + 220);
    // the sun: a hot disc in a wide glow, low over the western cliffs
    glow(ctx, sunX, sunY, 1100, '#ffb060', 0.42, 'lighter');
    glow(ctx, sunX, sunY, 340, '#fff0c0', 0.6, 'lighter');
    ctx.fillStyle = rg(ctx, sunX, sunY, 10, 58, [[0, '#ffffff'], [0.75, '#fff2c8'], [1, 'rgba(255,240,200,0)']]); ellipse(ctx, sunX, sunY, 58, 58); ctx.fill();
    // clouds: sprite bands at altitude, drifting; nearer the sun they glow hotter
    for (const c of egSkyBands(o.cloudSeed || 7)) {
        const cy = hy - c.alt * (cam.f / 1150) + (cam.h - 60) * 0.05, sp = egCloudSprite(c.seed, Math.round(c.w), Math.round(c.h), c.kind);
        const span = 1900, cx = ((c.x + t * c.v + cam.px * (0.06 + 0.1 * (1 - c.alt / 2200))) % span + span) % span - 400;
        if (cy + c.h < -100 || cy - c.h > hy + 20) continue;
        const near = Math.exp(-Math.hypot(cx + c.w / 2 - sunX, cy - sunY) / 600);
        ctx.globalAlpha = 0.92; ctx.drawImage(sp.c, cx - sp.pad, cy - c.h * 0.8 - sp.pad);
        if (near > 0.05) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = near * 0.35; ctx.drawImage(sp.c, cx - sp.pad, cy - c.h * 0.8 - sp.pad); ctx.globalCompositeOperation = 'source-over'; }
        ctx.globalAlpha = 1;
    }
    // sun rays through the low haze
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) { const a = -0.15 + i * 0.36 + Math.sin(t * 0.2 + i) * 0.02, L = 1400; ctx.fillStyle = lg(ctx, sunX, sunY, sunX + Math.cos(a) * L, sunY + Math.sin(a) * L * 0.3, [[0, col('#ffd890', 0.035)], [1, col('#ffd890', 0)]]);
        ctx.beginPath(); ctx.moveTo(sunX, sunY); ctx.lineTo(sunX + Math.cos(a - 0.05) * L, sunY - Math.sin(a - 0.05) * L * 0.5); ctx.lineTo(sunX + Math.cos(a + 0.05) * L, sunY - Math.sin(a + 0.05) * L * 0.5); ctx.fill(); }
    ctx.restore();
    // a soft band of haze at the horizon
    ctx.fillStyle = lg(ctx, 0, hy - 240, 0, hy + 4, [[0, col('#ffd890', 0)], [1, col('#ffe0a0', 0.7)]]); ctx.fillRect(-200, hy - 240, W + 400, 246);
}
// ---------------------------------------------------------------- the far horizon: desert cliffs, pyramids
function egHorizon(ctx, cam, t, o = {}) {
    const hy = cam.hy, px = cam.px * 0.05;
    // the western cliffs: a long low wall of eroded terraces, violet in the haze
    const r = rngFrom(31);
    ctx.fillStyle = col('#b88a78', 0.9); ctx.beginPath(); ctx.moveTo(-200, hy + 2);
    for (let x = -200; x <= W + 200; x += 24) { const y = hy - 34 - 26 * Math.max(0, Math.sin(x / 210 + 1)) - 18 * noise1(x / 60, 3) - (x < 400 ? 30 : 0); ctx.lineTo(x + px, y); }
    ctx.lineTo(W + 200, hy + 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, hy - 110, 0, hy, [[0, col('#ffe0b0', 0.4)], [1, col('#ffd8a0', 0.0)]]); ctx.fill();
    // pyramids on the desert edge (far, hazy): a lit face and a shade face
    for (const [x, s] of (o.pyramids || [[640, 1], [760, 0.7], [560, 0.45]])) {
        const bx = x + px, b = 120 * s * (cam.f / 1150), hgt = 76 * s * (cam.f / 1150);
        ctx.fillStyle = '#e8c49a'; ctx.beginPath(); ctx.moveTo(bx - b, hy + 2); ctx.lineTo(bx - b * 0.08, hy - hgt); ctx.lineTo(bx + b * 0.1, hy + 2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#a88078'; ctx.beginPath(); ctx.moveTo(bx + b * 0.1, hy + 2); ctx.lineTo(bx - b * 0.08, hy - hgt); ctx.lineTo(bx + b, hy + 2); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = lg(ctx, 0, hy - 60, 0, hy + 6, [[0, col(EGC.haze, 0)], [1, col(EGC.haze, 0.7)]]); ctx.fillRect(-200, hy - 60, W + 400, 66);
}
// ---------------------------------------------------------------- the city model (river along Z)
// lateral extent of the city from each bank (m): wide and dense near the camera, thinning upstream
function egCityW(Z, sd) { return Z < -1800 ? 0 : (sd > 0 ? 340 : 280) * clamp(1 - (Z - 2600) / 1800, 0.18, 1) * (0.85 + 0.15 * Math.sin(Z / 330 + sd)); }
const EG_CITY = {};
const EG_TEMPLES = [[760, -1, 2.1], [1700, 1, 1.7], [2700, -1, 1.6], [3800, 1, 1.5], [-2600, 1, 1.6], [5000, -1, 1.4]];
function egTempleX(tp) { return egRiverX(tp[0]) + tp[1] * (EG_RW / 2 + 70 + 120 * tp[2]); }
function egCity(seed = 1) {
    if (EG_CITY[seed]) return EG_CITY[seed];
    const r = rngFrom(seed * 101 + 7), obs = [];
    const bank = (Z, sd) => egRiverX(Z) + sd * EG_RW / 2;
    for (const tp of EG_TEMPLES) {
        const [Z, sd, s] = tp, X = egTempleX(tp);
        obs.push({ type: 'pylon', X, Z, s, seed: Math.round(Z) });
        obs.push({ type: 'obelisk', X: X - 34 * s, Z: Z - 26, s: s * 1.05, seed: Z + 1 }, { type: 'obelisk', X: X + 34 * s, Z: Z - 26, s: s * 1.05, seed: Z + 2 });
        obs.push({ type: 'colossus', X: X - 52 * s, Z: Z - 12, s, seed: Z + 3 }, { type: 'colossus', X: X + 52 * s, Z: Z - 12, s, seed: Z + 4 });
        obs.push({ type: 'hall', X, Z: Z + 60 * s, s, seed: Z + 5 });
        for (let i = 0; i < 7; i++) obs.push({ type: 'sphinx', X: X - 16 * s, Z: Z - 50 - i * 22 * s, s, seed: i }, { type: 'sphinx', X: X + 16 * s, Z: Z - 50 - i * 22 * s, s, seed: i + 9 });
        // a processional way from the quay to the gate
        obs.push({ type: 'pad', X, Z: Z - 40 * s, w: 26 * s, d: 200 * s, seed: Z });
    }
    const inTemple = (X, Z) => { for (const tp of EG_TEMPLES) { const tx = egTempleX(tp), s = tp[2]; if (Math.abs(Z - tp[0] - 20 * s) < 170 * s && Math.abs(X - tx) < 120 * s) return true; if (Math.abs(X - tx) < 24 * s && Z < tp[0] && Z > tp[0] - 260 * s) return true; } return false; };
    // V2: real streets (cross streets down to the quay, one avenue parallel to the river) and villa gardens with pools,
    // reserved before the houses so that the houses keep out of them
    const streets = [], gardens = [];
    for (const sd of [-1, 1]) { for (let Z = -1650; Z < 5000; Z += 120 + r() * 90) streets.push({ sd, z0: Z, z1: Z + 7 + r() * 4, l0: 0, l1: 1e4 });
        streets.push({ sd, z0: -1e4, z1: 1e4, l0: 96 + (sd > 0 ? 14 : 0), l1: 105 + (sd > 0 ? 14 : 0) }); }
    for (let i = 0; i < 70; i++) { const sd = r() < 0.5 ? -1 : 1, Z = -1500 + r() * 5600, cw = egCityW(Z, sd); if (cw < 80) continue;
        const L = 40 + r() * (cw - 70), X = bank(Z, sd) + sd * L, w = 26 + r() * 16, d = 24 + r() * 14; if (inTemple(X, Z) || inTemple(X, Z + d)) continue;
        gardens.push({ sd, X, Z, w, d }); }
    const inStreet = (sd, L, Z, w, d) => streets.some(q => q.sd === sd && Z + d > q.z0 && Z < q.z1 && L + w / 2 > q.l0 && L - w / 2 < q.l1);
    const inGarden = (X, Z, w, d) => gardens.some(g => Math.abs(X - g.X) < (w + g.w) / 2 + 1 && Z + d > g.Z - 1 && Z < g.Z + g.d + 1);
    for (const q of streets) { if (q.z1 - q.z0 > 1000) { for (let Z = -1700; Z < 5000; Z += 40) { const cw = egCityW(Z, q.sd); if (cw < q.l1 + 10) continue;
            obs.push({ type: 'pad', X: bank(Z + 20, q.sd) + q.sd * (q.l0 + q.l1) / 2, Z: Z + 20, w: q.l1 - q.l0, d: 40, c: '#d6b07c' }); } }
        else { const Zc = (q.z0 + q.z1) / 2, cw = egCityW(Zc, q.sd); if (cw < 20) continue; obs.push({ type: 'pad', X: bank(Zc, q.sd) + q.sd * (cw / 2 + 4), Z: Zc, w: cw + 8, d: q.z1 - q.z0, c: '#d6b07c' }); } }
    for (const g of gardens) {
        obs.push({ type: 'pad', X: g.X, Z: g.Z + g.d / 2, w: g.w - 1.4, d: g.d - 1.4, c: '#5e8a36' });
        obs.push({ type: 'pad', X: g.X, Z: g.Z + g.d / 2 + 0.01, w: g.w * 0.36, d: g.d * 0.34, c: '#3a7a92', pool: 1 });
        obs.push({ type: 'wall', X: g.X, Z: g.Z + g.d / 2, w: g.w, d: g.d, c: r() < 0.5 ? '#efe4cc' : '#dcb886', seed: Math.floor(r() * 1e6) });
        for (const u of [-0.36, -0.12, 0.12, 0.36]) for (const v of [-0.38, 0.38]) obs.push({ type: 'tree', X: g.X + u * g.w, Z: g.Z + g.d / 2 + v * g.d, s: 0.75 + r() * 0.25, seed: Math.floor(r() * 1e6) });
        obs.push({ type: 'house', X: g.X + (r() - 0.5) * g.w * 0.3, Z: g.Z + g.d * 0.78, w: g.w * 0.55, d: g.d * 0.2, h: 6 + r() * 2, c: '#f2e8d4', seed: Math.floor(r() * 1e6), roofJ: true, portico: true });
    }
    const district = (Z, sd) => { const q = fbm(Z / 420 + sd * 13.7, 5) * 0.5 + 0.5; return q < 0.46 ? 0 : q < 0.62 ? 1 : 2; };
    const PAL = [['#c99a62', '#b88250', '#d4aa70', '#a8744a', '#dcb882'], ['#ece0c6', '#e2d2b0', '#f2e8d4', '#d8c09a', '#c8a072'], ['#d6a684', '#c48c6a', '#e0b894', '#b87a5a', '#e8cfa8']];
    // houses in blocks separated by streets (lanes along Z every block, cross streets every ~70 m)
    for (const sd of [-1, 1]) for (let Z0 = -1700; Z0 < 5200; Z0 += 52 + r() * 30) {
        const cw = egCityW(Z0, sd); if (cw < 20) continue;
        for (let L0 = 16; L0 < cw; L0 += 36 + r() * 18) {
            const bz = 44 + r() * 14, bl = 30 + r() * 10, n = 7 + Math.floor(r() * 5);
            for (let j = 0; j < n; j++) {
                const Z = Z0 + r() * bz, L = L0 + r() * bl, X = bank(Z, sd) + sd * L;
                if (inTemple(X, Z) || r() < 0.06) continue;
                const c = PAL[district(Z, sd)][Math.floor(r() * 5)];
                const big = r() < 0.1, hw = (7 + r() * 8) * (big ? 1.8 : 1), hd = (7 + r() * 8) * (big ? 1.6 : 1);
                if (inStreet(sd, L, Z, hw, hd) || inGarden(X, Z, hw, hd)) continue;
                obs.push({ type: 'house', X, Z, w: hw, d: hd, h: 4.5 + r() * 6 + (big ? 4 : 0), c, seed: Math.floor(r() * 1e6), canopy: r() < 0.35, stair: r() < 0.3, roofJ: r() < 0.5, mat: r() < 0.4, linen: r() < 0.16 });
            }
        }
    }
    // palms: a fringe along both banks, groves in the fields, a few among the houses
    for (const sd of [-1, 1]) for (let Z = -1700; Z < 6000; Z += 12 + r() * 26) { if (r() < 0.6) obs.push({ type: 'palm', X: bank(Z, sd) + sd * (6 + r() * 14), Z, s: 0.8 + r() * 0.5, seed: Math.floor(r() * 1e6) }); }
    for (let g = 0; g < 70; g++) { const sd = r() < 0.5 ? -1 : 1, Zc = 300 + r() * 7000, Lc = egCityW(Zc, sd) + 30 + r() * 420, n = 4 + Math.floor(r() * 10);
        for (let i = 0; i < n; i++) { const Z = Zc + (r() - 0.5) * 70, X = bank(Z, sd) + sd * (Lc + (r() - 0.5) * 70); obs.push({ type: 'palm', X, Z, s: 0.8 + r() * 0.5, seed: Math.floor(r() * 1e6) }); } }
    for (let i = 0; i < 260; i++) { const sd = r() < 0.5 ? -1 : 1, Z = -1700 + r() * 4400, X = bank(Z, sd) + sd * r() * egCityW(Z, sd); if (!inTemple(X, Z)) obs.push({ type: 'palm', X, Z, s: 0.9 + r() * 0.4, seed: Math.floor(r() * 1e6) }); }
    // boats on the river
    for (let i = 0; i < 34; i++) { const Z = -1500 + i * 190 + r() * 120; obs.push({ type: 'boat', X: egRiverX(Z) + (r() - 0.5) * EG_RW * 0.75, Z, s: 0.8 + r() * 0.6, sail: r() < 0.6, seed: i, v: (r() - 0.5) * 3 }); }
    // V2: variety among the houses: sycamores in lanes and yards, courtyard enclosures, granary rows
    for (const sd of [-1, 1]) for (let Z0 = -1600; Z0 < 4200; Z0 += 22 + r() * 34) {
        const cw = egCityW(Z0, sd); if (cw < 30) continue;
        const L = 20 + r() * (cw - 20), X = bank(Z0, sd) + sd * L; if (inTemple(X, Z0)) continue;
        const kind = r();
        if (kind < 0.45) obs.push({ type: 'tree', X, Z: Z0, s: 0.9 + r() * 0.6, seed: Math.floor(r() * 1e6) });
        else if (kind < 0.62) { const w = 16 + r() * 10, d = 14 + r() * 8; obs.push({ type: 'wall', X, Z: Z0, w, d, c: r() < 0.6 ? '#f0e4cc' : '#d8b080', seed: Math.floor(r() * 1e6) }); obs.push({ type: 'tree', X: X + (r() - 0.5) * w * 0.4, Z: Z0 + (r() - 0.5) * d * 0.3, s: 0.9 + r() * 0.3, seed: Math.floor(r() * 1e6) }); }
        else if (kind < 0.7) obs.push({ type: 'granary', X, Z: Z0, n: 3 + Math.floor(r() * 3), dir: sd, seed: Math.floor(r() * 1e6) });
    }
    // the quay market (both banks near the palace, where the opening's street-level shots stand)
    for (const sd of [-1, 1]) for (let Z = -260; Z < 1400; Z += 7 + r() * 9) { if (r() < 0.35) continue;
        obs.push({ type: 'stall', X: bank(Z, sd) + sd * (9 + r() * 7), Z, c1: ['#b8402c', '#2a5aa0', '#c8962e', '#2f8a7a', '#8a3a6a'][Math.floor(r() * 5)], seed: Math.floor(r() * 1e6) }); }
    for (const sd of [-1, 1]) for (let Z = -300; Z < 3000; Z += 60 + r() * 110) obs.push({ type: 'jetty', sd, Z, L: 8 + r() * 14, seed: Math.floor(r() * 1e6) });
    // people walking the quays (up and downstream) and carrying jars
    for (let i = 0; i < 150; i++) { const sd = r() < 0.5 ? -1 : 1, fem = r() < 0.5;
        obs.push({ type: 'walker', bank: true, sd, off: 2 + r() * 14, Z: -250 + r() * 1800, L: 40 + r() * 60, v: (r() < 0.5 ? -1 : 1) * (1.0 + r() * 0.6), ph: r() * 60, s: 0.92 + r() * 0.16, fem, jar: r() < 0.3,
            skin: ['#9a5c36', '#b77c4c', '#a2683e', '#7e4a2a', '#c08a5c'][Math.floor(r() * 5)], lin: ['#efe6d2', '#e8dcc0', '#f2ecde', '#d8c8a8'][Math.floor(r() * 4)], seed: Math.floor(r() * 1e6) }); }
    // painted fronts and porticoes on a share of the houses
    for (const ob of obs) if (ob.type === 'house') { const q = hash(ob.seed * 0.37); ob.frieze = q < 0.3; ob.portico = ob.portico || (q > 0.86 && ob.w > 9); }
    // hearth smoke rising from courtyards (thin, drifting downwind)
    for (let i = 0; i < 30; i++) { const sd = r() < 0.5 ? -1 : 1, Z = -900 + r() * 3600, X = bank(Z, sd) + sd * r() * egCityW(Z, sd); obs.push({ type: 'smoke', X, Z, s: 0.7 + r() * 0.6, seed: Math.floor(r() * 1e6) }); }
    obs.sort((a, b) => b.Z - a.Z);
    return EG_CITY[seed] = obs;
}
// fields: a patchwork of plots on the floodplain beyond the city (green crops, young barley, fallow ochre)
const EG_FIELDS = {};
function egFields(seed = 1) {
    if (EG_FIELDS[seed]) return EG_FIELDS[seed];
    const r = rngFrom(seed * 31 + 9), out = [], cols = ['#4f7a2e', '#6a8e34', '#86a040', '#3e6428', '#a89a4a', '#5c8a3a', '#c2a35e'];
    for (const sd of [-1, 1]) for (let Z0 = -1800; Z0 < 11000; Z0 += 50 + r() * 70 + Math.max(0, Z0) * 0.02) {
        for (let L0 = 20; L0 < 1100; L0 += 40 + r() * 70) {
            const dz = 40 + r() * 60 + Math.max(0, Z0) * 0.015, dl = 36 + r() * 60;
            const cw = egCityW(Z0 + dz / 2, sd); if (L0 + dl < cw + 20) continue;
            if (L0 > 700 + 300 * Math.sin(Z0 / 1300 + sd)) { if (r() < 0.8) continue; }
            out.push({ sd, Z0, Z1: Z0 + dz, L0: Math.max(L0, cw), L1: L0 + dl, c: cols[Math.floor(r() * cols.length)], lines: r() < 0.5 });
        }
    }
    return EG_FIELDS[seed] = out;
}
// ---------------------------------------------------------------- ground, fields, river, blood
function egGround(ctx, cam, t, o = {}) {
    const hy = cam.hy;
    ctx.fillStyle = lg(ctx, 0, hy, 0, H + 200, [[0, egMix(EGC.sand, 0.6)], [0.25, '#cfa26a'], [1, '#a87a48']]); ctx.fillRect(-200, hy, W + 400, H - hy + 400);
    const bank = (Z, sd) => egRiverX(Z) + sd * EG_RW / 2;
    // fields
    for (const f of egFields(o.seed || 1)) {
        if (f.Z1 < cam.z + 30) continue;
        const za = Math.max(f.Z0, cam.z + 30);
        const P = [egP(cam, bank(za, f.sd) + f.sd * f.L0, 0, za), egP(cam, bank(za, f.sd) + f.sd * f.L1, 0, za), egP(cam, bank(f.Z1, f.sd) + f.sd * f.L1, 0, f.Z1), egP(cam, bank(f.Z1, f.sd) + f.sd * f.L0, 0, f.Z1)];
        if (P.some(p => !p)) continue;
        if (Math.max(P[0][0], P[1][0], P[2][0], P[3][0]) < -50 || Math.min(P[0][0], P[1][0], P[2][0], P[3][0]) > W + 50) continue;
        const hz = egHaze(cam, (za + f.Z1) / 2);
        ctx.fillStyle = egMix(f.c, hz); pathPts(ctx, P); ctx.fill();
        if (f.lines && P[0][2] > 0.35) { ctx.strokeStyle = col('#2a3a14', 0.18 * (1 - hz)); ctx.lineWidth = 1; ctx.beginPath(); for (let q = 1; q < 6; q++) { const u = q / 6; ctx.moveTo(lerp(P[0][0], P[1][0], u), lerp(P[0][1], P[1][1], u)); ctx.lineTo(lerp(P[3][0], P[2][0], u), lerp(P[3][1], P[2][1], u)); } ctx.stroke(); }
        // the dyke between plots
        if (P[0][2] > 0.2) { ctx.strokeStyle = col('#d8b880', 0.35 * (1 - hz)); ctx.lineWidth = Math.max(0.8, 0.5 * P[0][2]); pathPts(ctx, P); ctx.stroke(); }
    }
    // the city's ground: dusty packed earth under the houses (with the lanes showing through as lighter dust)
    for (const sd of [-1, 1]) {
        const pts = [];
        for (let i = 0; i <= 80; i++) { const Z = cam.z + 0.8 * Math.pow(9000, i / 80); const p = egP(cam, bank(Z, sd) + sd * 2, 0, Z); if (p) pts.push(p); }
        for (let i = 80; i >= 0; i--) { const Z = cam.z + 0.8 * Math.pow(9000, i / 80); const p = egP(cam, bank(Z, sd) + sd * (egCityW(Z, sd) + 20), 0, Z); if (p) pts.push(p); }
        ctx.fillStyle = lg(ctx, 0, hy, 0, H, [[0, egMix('#c89a64', 0.6)], [0.2, '#c49662'], [1, '#a57848']]); pathPts(ctx, pts); ctx.fill();
        // a green strip along the bank itself
        const g = [];
        for (let i = 0; i <= 80; i++) { const Z = cam.z + 0.8 * Math.pow(9000, i / 80); const p = egP(cam, bank(Z, sd), 0, Z); if (p) g.push(p); }
        for (let i = 80; i >= 0; i--) { const Z = cam.z + 0.8 * Math.pow(9000, i / 80); const p = egP(cam, bank(Z, sd) + sd * (14 + 6 * Math.sin(Z / 90)), 0, Z); if (p) g.push(p); }
        ctx.fillStyle = lg(ctx, 0, hy, 0, H, [[0, egMix(EGC.field, 0.55)], [0.25, '#4e7430'], [1, '#2f4c1c']]); pathPts(ctx, g); ctx.fill();
    }
}
let EG_GLW = false;
// the quay edges along both banks (dressed stone, a wet dark line at the waterline)
function egRiverBanks(ctx, cam, t, o = {}) {
    const z0 = cam.z + 0.6, zs = []; for (let i = 0; i <= 120; i++) zs.push(z0 + 0.6 * Math.pow(12500, i / 120));
    for (const sd of [-1, 1]) { const S = egRiverPts(cam, sd, zs); if (S.length < 2) continue;
        ctx.strokeStyle = col('#2a1a14', 0.45); ctx.lineWidth = 3; ctx.beginPath(); S.forEach((p, i) => i ? ctx.lineTo(p[0], p[1] + 1.5) : ctx.moveTo(p[0], p[1] + 1.5)); ctx.stroke();
        ctx.strokeStyle = col('#ecd6ae', 0.75); ctx.lineWidth = 2.2; ctx.beginPath(); S.forEach((p, i) => i ? ctx.lineTo(p[0], p[1] - 1) : ctx.moveTo(p[0], p[1] - 1)); ctx.stroke(); }
}
function egRiverPts(cam, sd, zs) { return zs.map(Z => egP(cam, egRiverX(Z) + sd * EG_RW / 2, 0, Z)).filter(Boolean); }
function egRiver(ctx, cam, t, o = {}) {
    const z0 = cam.z + 0.6, zs = []; for (let i = 0; i <= 120; i++) zs.push(z0 + 0.6 * Math.pow(12500, i / 120));
    const L = egRiverPts(cam, -1, zs), R = egRiverPts(cam, 1, zs);
    const poly = () => { ctx.beginPath(); L.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]); ctx.closePath(); };
    ctx.save(); poly(); ctx.clip();
    // clear water: the sky's gold near the horizon, deep turquoise and lapis near
    ctx.fillStyle = lg(ctx, 0, cam.hy, 0, H, [[0, EGC.waterFar], [0.08, '#7ab0b8'], [0.3, '#2a8a9a'], [0.7, EGC.water], [1, EGC.waterDeep]]); ctx.fillRect(-200, cam.hy - 10, W + 400, H);
    if (o.reflect) o.reflect(ctx);   // building reflections (drawn by egWorld, clipped here)
    const front = o.front ? o.front(t) : Infinity;
    // the blood: everything upstream of the front, with tendrils reaching downstream, plus plumes rising ahead of it
    if (front < 1e8) egBlood(ctx, cam, t, front, o);
    // ripples: short horizontal glints that drift downstream (toward the camera)
    const r = rngFrom(5); ctx.lineCap = 'round';
    for (let i = 0; i < 520; i++) {
        const u = r(), Zb = cam.z + 20 * Math.pow(375, u), Z = Zb - ((t * (14 + r() * 8)) % 60), xo = (r() - 0.5) * EG_RW * 0.96, p = egP(cam, egRiverX(Z) + xo, 0, Z); if (!p) continue;
        const red = Z > front - egTendril(xo, t, front) ? 1 : 0, len = (3 + r() * 6) * p[2], a = 0.25 + 0.35 * r();
        ctx.strokeStyle = red ? col(r() < 0.5 ? '#ff6a4a' : '#2a0004', a * 0.8) : col(r() < 0.6 ? '#e8f4f0' : '#0a3a50', a); ctx.lineWidth = Math.max(0.6, 0.35 * p[2]);
        ctx.beginPath(); ctx.moveTo(p[0] - len / 2, p[1]); ctx.lineTo(p[0] + len / 2, p[1]); ctx.stroke();
    }
    // sun glitter: a column of sparkles under the sun on the far water
    const sunX = (o.sunX ?? 250) + cam.px * 0.15;
    for (let i = 0; i < 140; i++) {
        const u = r(), Z = z0 + 300 * Math.pow(15, u), p = egP(cam, egRiverX(Z) + (r() - 0.5) * EG_RW, 0, Z); if (!p) continue;
        const dx = Math.abs(p[0] - sunX) / (220 + 400 * (1 - u)); if (dx > 1) continue;
        const tw = Math.max(0, Math.sin(t * (9 + r() * 7) + r() * 6)), red = Z > front ? 1 : 0;
        ctx.fillStyle = col(red ? '#ffb090' : '#fff6d8', (1 - dx) * tw * 0.85); ellipse(ctx, p[0], p[1], 2 + 5 * (1 - u), 0.8 + 1.2 * (1 - u)); ctx.fill();
    }
    // the water darkens at the near banks (depth, the bank's shadow)
    ctx.restore();
    // banks: a stone quay edge on both sides
    for (const S of [L, R]) { ctx.strokeStyle = col('#e8d2a8', 0.8); ctx.lineWidth = 3; ctx.beginPath(); S.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
        ctx.strokeStyle = col('#3a2a20', 0.4); ctx.lineWidth = 2; ctx.beginPath(); S.forEach((p, i) => i ? ctx.lineTo(p[0], p[1] + 3) : ctx.moveTo(p[0], p[1] + 3)); ctx.stroke(); }
}
// the leading edge: tendrils reach downstream by up to ~260 m, curling with the current
function egTendril(xo, t, front) { return 120 * (0.5 + 0.5 * noise1(xo / 38 + t * 0.4, 7)) + 120 * Math.max(0, noise1(xo / 17 - t * 0.6, 11)) * (0.5 + 0.5 * Math.sin(t * 1.3 + xo / 40)); }
function egBlood(ctx, cam, t, front, o) {
    const zMax = cam.z + 7500, zf = Math.max(cam.z + 1, front - 300);
    // the solid crimson body: upstream of the front, edged by tendrils (sampled across the river)
    const N = 48, edge = [];
    for (let i = 0; i <= N; i++) { const xo = (i / N - 0.5) * EG_RW * 1.02, Z = Math.max(cam.z + 0.7, front - egTendril(xo, t, front)); edge.push([xo, Z]); }
    const pts = [];
    edge.forEach(([xo, Z]) => { const p = egP(cam, egRiverX(Z) + xo, 0, Z); if (p) pts.push(p); });
    for (let i = 0; i <= 40; i++) { const Z = lerp(edge[N][1], zMax, Math.pow(i / 40, 2)); const p = egP(cam, egRiverX(Z) + EG_RW * 0.52, 0, Z); if (p) pts.push(p); }
    for (let i = 40; i >= 0; i--) { const Z = lerp(edge[0][1], zMax, Math.pow(i / 40, 2)); const p = egP(cam, egRiverX(Z) - EG_RW * 0.52, 0, Z); if (p) pts.push(p); }
    if (pts.length < 3) return;
    const pf = egP(cam, egRiverX(front), 0, Math.max(front, cam.z + 1)), yF = pf ? pf[1] : H;
    ctx.save();
    pathPts(ctx, pts); ctx.fillStyle = lg(ctx, 0, cam.hy, 0, Math.min(H, yF + 60), [[0, '#b0302a'], [0.25, EGC.blood], [0.85, '#a8181a'], [1, EGC.bloodHi]]); ctx.fill();
    pathPts(ctx, pts); ctx.clip();
    // swirls inside the blood: darker eddies and bright crimson filaments, drifting
    const r = rngFrom(17);
    for (let i = 0; i < 90; i++) { const u = r(), Z = front + 40 * Math.pow(60, u) - 30, xo = (r() - 0.5) * EG_RW, p = egP(cam, egRiverX(Z) + xo + Math.sin(t * 0.8 + i) * 10, 0, Z); if (!p) continue;
        const rx = (14 + r() * 40) * p[2], ry = rx * 0.18; ctx.fillStyle = col(r() < 0.5 ? EGC.bloodDk : '#e0402e', 0.22 + 0.2 * r()); ellipse(ctx, p[0], p[1], rx, ry, (r() - 0.5) * 0.3); ctx.fill(); }
    ctx.restore();
    // the edge glows: a thin brighter rim where the red meets the clear water
    ctx.strokeStyle = col('#ff5a3a', 0.45); ctx.lineWidth = 2; ctx.beginPath(); pts.slice(0, N + 1).forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    // plumes ahead of the front: blooms rising from below and spreading (they grow as the front nears them)
    const r2 = rngFrom(29);
    for (let i = 0; i < 26; i++) { const Zp = front - 80 - r2() * 520, xo = (r2() - 0.5) * EG_RW * 0.9, grow = clamp(1 - (front - Zp) / 600) * (0.6 + 0.4 * Math.sin(t * 2 + i)); if (grow <= 0.05 || Zp < cam.z + 25) continue;
        const p = egP(cam, egRiverX(Zp) + xo, 0, Zp); if (!p) continue; const rr = (6 + 20 * grow) * p[2];
        ctx.fillStyle = rg(ctx, p[0], p[1], 0, rr, [[0, col('#a01418', 0.8 * grow)], [0.6, col('#8a1016', 0.45 * grow)], [1, col('#8a1016', 0)]]); ellipse(ctx, p[0], p[1], rr, rr * 0.28); ctx.fill(); }
}
// ---------------------------------------------------------------- objects
function egShadowQuad(ctx, a, b, len, hz) {   // a long golden-hour shadow from the base edge a-b, to the right-front
    if (EG_MIRROR) return;
    ctx.fillStyle = col(EGC.shadow, 0.28 * (1 - hz)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(b[0] + len, b[1] + len * 0.12); ctx.lineTo(a[0] + len, a[1] + len * 0.12); ctx.closePath(); ctx.fill();
}
function egHouse(ctx, cam, o, t) {
    const { X, Z, w, d } = o, y0 = o.y0 || 0, h = o.h, hz = egHaze(cam, Z);
    const FBL = egP(cam, X - w / 2, y0, Z), FBR = egP(cam, X + w / 2, y0, Z), FTL = egP(cam, X - w / 2, h, Z), FTR = egP(cam, X + w / 2, h, Z), BTL = egP(cam, X - w / 2, h, Z + d), BTR = egP(cam, X + w / 2, h, Z + d), BBL = egP(cam, X - w / 2, y0, Z + d), BBR = egP(cam, X + w / 2, y0, Z + d);
    if (!FBL || !BTR || !BTL || !BBR) return;
    const k = FBL[2];
    if (FBR[0] < -100 || FBL[0] > W + 100) return;
    if (!y0) egShadowQuad(ctx, FBR, BBR, h * k * 1.4, hz);
    if (X - w / 2 > cam.x) { ctx.fillStyle = egFace(o.c, 'left', hz); pathPts(ctx, [FBL, BBL, BTL, FTL]); ctx.fill(); }
    else if (X + w / 2 < cam.x) { ctx.fillStyle = egFace(o.c, 'right', hz); pathPts(ctx, [FBR, BBR, BTR, FTR]); ctx.fill(); }
    ctx.fillStyle = egFace(o.c, 'front', hz); pathPts(ctx, [FBL, FBR, FTR, FTL]); ctx.fill();
    if (cam.h > h) { ctx.fillStyle = egFace(o.c, 'roof', hz); pathPts(ctx, [FTL, FTR, BTR, BTL]); ctx.fill();
        if (k > 0.7) {
            // the parapet: a darker inner roof (the roof sits a little below the wall tops)
            const ins = 0.7, rt = [egP(cam, X - w / 2 + ins, h - 0.1, Z + ins), egP(cam, X + w / 2 - ins, h - 0.1, Z + ins), egP(cam, X + w / 2 - ins, h - 0.1, Z + d - ins), egP(cam, X - w / 2 + ins, h - 0.1, Z + d - ins)];
            if (rt.every(Boolean)) { ctx.fillStyle = egFace(ttHex(mix(o.c, '#6a4a3a', 0.25)), 'roof', hz); pathPts(ctx, rt); ctx.fill(); }
            const r = rngFrom(o.seed + 77);
            // a roof hut / wind-catcher (as in New Kingdom house paintings), jars, a palm-mat canopy
            if (o.roofJ) { const hx = X + (r() - 0.5) * w * 0.5, hzz = Z + d * (0.35 + r() * 0.4), hw = 2.2 + r() * 1.6, hh = 2 + r() * 1.4;
                egHouse(ctx, cam, { X: hx, Z: hzz, w: hw, d: hw, y0: h - 0.1, h: h + hh, c: o.c, seed: o.seed + 1, sub: 1 }, t); }
            if (o.mat) { const mx = X + (r() - 0.5) * w * 0.3, mz = Z + d * (0.2 + r() * 0.3), mw = w * 0.4, md = d * 0.35, M = [egP(cam, mx - mw / 2, h + 1.8, mz), egP(cam, mx + mw / 2, h + 1.8, mz), egP(cam, mx + mw / 2, h + 1.8, mz + md), egP(cam, mx - mw / 2, h + 1.8, mz + md)];
                if (M.every(Boolean)) { ctx.fillStyle = egMix('#8a6438', hz); pathPts(ctx, M); ctx.fill(); ctx.fillStyle = col(EGC.shadow, 0.22 * (1 - hz)); const sh = M.map(q => [q[0] + 1.6 * q[2], q[1] + 1.8 * q[2]]); pathPts(ctx, sh); ctx.fill(); } }
            if (o.linen) { const lc = ['#f4efe4', '#2a5aa0', '#b8402c', '#e8d080'][o.seed % 4]; for (let q = 0; q < 3; q++) { const p = egP(cam, X + (q - 1) * w * 0.22, h + 1.2, Z + d * 0.6); if (p) { ctx.fillStyle = egMix(q === 1 ? lc : '#f4efe4', hz); ctx.fillRect(p[0] - 0.9 * p[2], p[1] - 0.6 * p[2], 1.8 * p[2], 1.4 * p[2]); } } }
            if (k > 1.6) { ctx.fillStyle = col('#7a4a2a', 0.7 * (1 - hz)); for (let q = 0; q < 2 + Math.floor(r() * 3); q++) { const p = egP(cam, X + (r() - 0.5) * w * 0.7, h, Z + d * (0.15 + r() * 0.6)); if (p) { ellipse(ctx, p[0], p[1] - 0.4 * p[2], 0.45 * p[2], 0.55 * p[2]); ctx.fill(); } } }
        }
    }
    // parapet line and the dark band of the roof edge
    if (k > 0.25) { ctx.strokeStyle = col(EGC.shadow, 0.35 * (1 - hz)); ctx.lineWidth = Math.max(1, 0.25 * k); ctx.beginPath(); ctx.moveTo(FTL[0], FTL[1]); ctx.lineTo(FTR[0], FTR[1]); ctx.stroke(); }
    // windows and a door (small, dark), a canopy of palm matting, a stair on the side
    if (k > 0.6 && !o.sub) {
        const r = rngFrom(o.seed); const nw_ = Math.max(1, Math.floor(w / 5));
        ctx.fillStyle = col('#2a1a18', 0.75 * (1 - hz));
        for (let i = 0; i < nw_; i++) { if (r() < 0.3) continue; const u = (i + 0.5) / nw_, x = lerp(FTL[0], FTR[0], u), y = lerp(FTL[1], FBL[1], 0.28); ctx.fillRect(x - 0.7 * k, y, 1.4 * k, 1.0 * k); }
        const du = 0.2 + r() * 0.6, dx = lerp(FBL[0], FBR[0], du); ctx.fillRect(dx - 0.8 * k, FBL[1] - 2.4 * k, 1.6 * k, 2.4 * k);
        if (o.frieze) { const cs = ['#1f3f94', '#b8402c', '#e2b046', '#2fa6a0'], nb = Math.max(4, Math.floor(w * 1.2));
            for (let i = 0; i < nb; i++) { const u0 = i / nb, u1 = (i + 0.8) / nb, yA = lerp(FTL[1], FBL[1], 0.06), yB = lerp(FTL[1], FBL[1], 0.13);
                ctx.fillStyle = egMix(cs[(i + (o.seed % 4)) % 4], hz); ctx.fillRect(lerp(FTL[0], FTR[0], u0), yA, (FTR[0] - FTL[0]) * (u1 - u0), yB - yA); } }
        if (o.portico) { const nc = 4; for (let i = 0; i < nc; i++) { const u = (i + 0.5) / nc, xx = lerp(FBL[0], FBR[0], u), cw_ = 0.5 * k;
            ctx.fillStyle = egMix('#3a2a2a', hz); ctx.fillRect(lerp(FBL[0], FBR[0], u - 0.5 / nc) + cw_, lerp(FTL[1], FBL[1], 0.35), (FBR[0] - FBL[0]) / nc - 2 * cw_, (FBL[1] - FTL[1]) * 0.65);
            ctx.fillStyle = egMix('#fff0d8', hz); ctx.fillRect(xx - cw_, lerp(FTL[1], FBL[1], 0.3), 2 * cw_, (FBL[1] - FTL[1]) * 0.7); } }
        if (k > 5 && !EG_MIRROR) { const rr = rngFrom(o.seed + 5), fh = FBL[1] - FTL[1], fw = FBR[0] - FBL[0];
            ctx.fillStyle = col('#5a3a24', 0.16); ctx.fillRect(FBL[0], FBL[1] - fh * 0.08, fw, fh * 0.08);
            for (let q = 0; q < 2; q++) { const cx_ = q ? FBR[0] - fw * (0.02 + rr() * 0.1) : FBL[0] + fw * (0.02 + rr() * 0.1), py = FBL[1] - fh * (0.1 + rr() * 0.25), pw = fw * (0.05 + rr() * 0.05), ph_ = fh * (0.08 + rr() * 0.08);
                const pts_ = []; for (let a_ = 0; a_ < 9; a_++) { const an = a_ / 9 * TAU, rad = 0.65 + rr() * 0.5; pts_.push([cx_ + Math.cos(an) * pw * rad, py + Math.sin(an) * ph_ * rad]); }
                ctx.fillStyle = col('#9a6a44', 0.3); smoothPath(ctx, pts_, true, 0.5); ctx.fill();
                ctx.save(); smoothPath(ctx, pts_, true, 0.5); ctx.clip(); ctx.strokeStyle = col('#5a3624', 0.3); ctx.lineWidth = 1; ctx.beginPath(); for (let b_ = -3; b_ <= 3; b_++) { const yy = py + b_ * ph_ * 0.28; ctx.moveTo(cx_ - pw * 1.2, yy); ctx.lineTo(cx_ + pw * 1.2, yy); for (let c_ = -2; c_ <= 2; c_++) { const xx = cx_ + (c_ + (b_ & 1) * 0.5) * pw * 0.5; ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + ph_ * 0.28); } } ctx.stroke(); ctx.restore(); }
            ctx.fillStyle = col('#3a2418', 0.5); ctx.fillRect(dx - 1.1 * k, FBL[1] - 2.6 * k, 2.2 * k, 0.25 * k); }
        if (o.canopy) { const a = egP(cam, X - w * 0.3, h, Z + 0.5), b = egP(cam, X + w * 0.1, h, Z + 0.5); if (a && b) { ctx.fillStyle = egMix('#8a6a3a', hz); ctx.fillRect(a[0], a[1] - 2.2 * k, b[0] - a[0], 0.6 * k); ctx.strokeStyle = egMix('#5a4028', hz); ctx.lineWidth = Math.max(1, 0.2 * k); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0], a[1] - 2.2 * k); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0], b[1] - 2.2 * k); ctx.stroke(); } }
        if (o.stair) { ctx.strokeStyle = col(EGC.shadow, 0.35); ctx.lineWidth = Math.max(1, 0.3 * k); ctx.beginPath(); ctx.moveTo(FBR[0] - 0.5 * k, FBR[1]); ctx.lineTo(FTR[0] - 3 * k, FTR[1]); ctx.stroke(); }
    }
}
function egPad(ctx, cam, o, t) {
    const z0 = Math.max(o.Z - o.d / 2, cam.z + 20), z1 = o.Z + o.d / 2; if (z1 <= z0) return;
    const P = [egP(cam, o.X - o.w / 2, 0, z0), egP(cam, o.X + o.w / 2, 0, z0), egP(cam, o.X + o.w / 2, 0, z1), egP(cam, o.X - o.w / 2, 0, z1)]; if (P.some(p => !p)) return;
    const hz = egHaze(cam, o.Z); ctx.fillStyle = egMix(o.c || '#e8d0a0', hz); pathPts(ctx, P); ctx.fill();
    if (o.pool) { ctx.fillStyle = col('#bfe8f0', 0.35 * (1 - hz)); ctx.fillRect(Math.min(P[3][0], P[2][0]), P[3][1], Math.abs(P[2][0] - P[3][0]), Math.max(1, (P[0][1] - P[3][1]) * 0.18));
        ctx.strokeStyle = egMix('#e8dcc0', hz); ctx.lineWidth = Math.max(1, 0.4 * P[0][2]); pathPts(ctx, P); ctx.stroke(); }
}
function egPylon(ctx, cam, o, t) {
    // two battered towers with a cavetto cornice, a gate between them; painted reliefs; flagpoles with pennants
    const s = o.s, Z = o.Z, X = o.X, hz = egHaze(cam, Z);
    const th = 34 * s, tw = 46 * s, gw = 16 * s, gh = 24 * s, depth = 14 * s;
    const p0 = egP(cam, X, 0, Z); if (!p0) return; const k = p0[2];
    if (p0[0] < -400 || p0[0] > W + 400) return;
    const stone = o.stone || EGC.stone;
    const tower = (cx) => {
        const bl = egP(cam, cx - tw / 2, 0, Z), br = egP(cam, cx + tw / 2, 0, Z), tl = egP(cam, cx - tw * 0.4, th, Z + 2), tr = egP(cam, cx + tw * 0.4, th, Z + 2);
        const btl = egP(cam, cx - tw * 0.4, th, Z + depth), btr = egP(cam, cx + tw * 0.4, th, Z + depth), bbr = egP(cam, cx + tw / 2, 0, Z + depth), bbl = egP(cam, cx - tw / 2, 0, Z + depth);
        egShadowQuad(ctx, br, bbr, th * k * 1.5, hz);
        if (cx - tw / 2 > cam.x) { ctx.fillStyle = egFace(stone, 'left', hz); pathPts(ctx, [bl, bbl, btl, tl]); ctx.fill(); }
        else if (cx + tw / 2 < cam.x) { ctx.fillStyle = egFace(stone, 'right', hz); pathPts(ctx, [br, bbr, btr, tr]); ctx.fill(); }
        ctx.fillStyle = lg(ctx, bl[0], 0, br[0], 0, [[0, egFace(stone, 'front', hz)], [1, egFace(ttHex(mix(stone, '#ffffff', 0.05)), 'front', hz)]]); pathPts(ctx, [bl, br, tr, tl]); ctx.fill();
        if (cam.h > th) { ctx.fillStyle = egFace(stone, 'roof', hz); pathPts(ctx, [tl, tr, btr, btl]); ctx.fill(); }
        // cornice: a dark band under a lit lip
        ctx.fillStyle = col(EGC.shadow, 0.45 * (1 - hz)); ctx.beginPath(); ctx.moveTo(tl[0], tl[1] + 2.4 * k); ctx.lineTo(tr[0], tr[1] + 2.4 * k); ctx.lineTo(tr[0], tr[1] + 4 * k); ctx.lineTo(tl[0], tl[1] + 4 * k); ctx.fill();
        ctx.fillStyle = egFace('#f0dcb0', 'roof', hz); ctx.fillRect(tl[0] - 0.6 * k, tl[1] - 0.4 * k, tr[0] - tl[0] + 1.2 * k, 1.6 * k);
        // reliefs: the king smiting, gods; painted blue, red, gold, faded
        if (k > 0.35) {
            const r = rngFrom(o.seed + cx); ctx.save(); pathPts(ctx, [bl, br, tr, tl]); ctx.clip();
            const cxs = (bl[0] + br[0]) / 2, y0 = tl[1] + 6 * k, y1 = bl[1] - 3 * k;
            ctx.lineWidth = Math.max(1, 0.22 * k); ctx.lineCap = 'round';
            for (const [fx_, big] of [[-0.18, 1], [0.2, 0.8]]) {
                const fx2 = cxs + fx_ * (br[0] - bl[0]), fh = (y1 - y0) * 0.62 * big, fb = y1 - (y1 - y0) * 0.12;
                ctx.strokeStyle = col('#5a3a28', 0.5 * (1 - hz)); ctx.beginPath(); ctx.moveTo(fx2, fb); ctx.lineTo(fx2, fb - fh * 0.55); ctx.moveTo(fx2, fb - fh * 0.55); ctx.lineTo(fx2 + fh * 0.12 * (fx_ < 0 ? 1 : -1), fb - fh * 0.85); ctx.stroke();
                ctx.fillStyle = col(fx_ < 0 ? '#2a4aa0' : '#b8402c', 0.4 * (1 - hz)); ellipse(ctx, fx2, fb - fh * 0.92, fh * 0.07, fh * 0.09); ctx.fill();
                ctx.fillStyle = col('#c89a40', 0.35 * (1 - hz)); ctx.fillRect(fx2 - fh * 0.05, fb - fh * 0.55, fh * 0.1, fh * 0.3);
            }
            // horizontal registers of hieroglyph-like marks
            ctx.fillStyle = col('#6a4a34', 0.35 * (1 - hz)); for (let row = 0; row < 3; row++) for (let q = 0; q < 10; q++) { const xx = lerp(tl[0], tr[0], (q + 0.5) / 10), yy = y0 + row * 1.6 * k; ctx.fillRect(xx - 0.3 * k, yy, 0.6 * k, 0.9 * k); }
            ctx.restore();
        }
        // flagpoles in recesses, pennants waving
        for (const u of [0.3, 0.7]) {
            const fx_ = lerp(cx - tw * 0.38, cx + tw * 0.38, u), fb = egP(cam, fx_, 0, Z - 0.5), ft = egP(cam, fx_, th * 1.45, Z - 0.5); if (!fb || !ft) continue;
            ctx.strokeStyle = egMix('#6a4a2a', hz); ctx.lineWidth = Math.max(1, 0.6 * k); ctx.beginPath(); ctx.moveTo(fb[0], fb[1]); ctx.lineTo(ft[0], ft[1]); ctx.stroke();
            const pc = u < 0.5 ? '#c83a2a' : '#2a5ab8', wv = t * 5 + fx_ * 0.3;
            ctx.fillStyle = egMix(pc, hz * 0.8); ctx.beginPath(); ctx.moveTo(ft[0], ft[1]); for (let q = 0; q <= 6; q++) { const L_ = q / 6 * 8 * k; ctx.lineTo(ft[0] + L_, ft[1] + Math.sin(wv - q * 0.9) * 0.8 * k * (q / 6) + q * 0.1 * k); }
            for (let q = 6; q >= 0; q--) { const L_ = q / 6 * 7.4 * k; ctx.lineTo(ft[0] + L_, ft[1] + 1.6 * k + Math.sin(wv - q * 0.9) * 0.8 * k * (q / 6)); } ctx.closePath(); ctx.fill();
        }
    };
    // gate (behind the towers' inner edges): a portal with a cornice and a dark doorway
    const gl = egP(cam, X - gw / 2, 0, Z + 3), gr = egP(cam, X + gw / 2, 0, Z + 3), gtl = egP(cam, X - gw / 2, gh, Z + 3), gtr = egP(cam, X + gw / 2, gh, Z + 3);
    tower(X - tw / 2 - gw * 0.45); tower(X + tw / 2 + gw * 0.45);
    ctx.fillStyle = egFace(stone, 'front', hz); pathPts(ctx, [gl, gr, gtr, gtl]); ctx.fill();
    ctx.fillStyle = col('#1a0e10', 0.85 * (1 - hz * 0.7)); const dw = (gr[0] - gl[0]) * 0.42, dh = (gl[1] - gtl[1]) * 0.62; ctx.fillRect((gl[0] + gr[0]) / 2 - dw / 2, gl[1] - dh, dw, dh);
    ctx.fillStyle = egFace('#f0dcb0', 'roof', hz); ctx.fillRect(gtl[0] - 0.8 * k, gtl[1] - 1 * k, gtr[0] - gtl[0] + 1.6 * k, 2 * k);
    // the winged sun disc over the gate
    if (k > 0.3) { const cx = (gtl[0] + gtr[0]) / 2, cy = gtl[1] + 2.6 * k; ctx.fillStyle = egMix('#c8342a', hz); ellipse(ctx, cx, cy, 1.1 * k, 1.1 * k); ctx.fill(); ctx.fillStyle = egMix('#2a4aa0', hz); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + sd * 1.2 * k, cy - 0.5 * k); ctx.quadraticCurveTo(cx + sd * 4 * k, cy - 1.2 * k, cx + sd * 6 * k, cy - 0.2 * k); ctx.lineTo(cx + sd * 1.2 * k, cy + 0.6 * k); ctx.fill(); } }
}
function egObelisk(ctx, cam, o, t) {
    const s = o.s, hz = egHaze(cam, o.Z), h = 26 * s, b0 = 1.4 * s, b1 = 0.9 * s;
    const bl = egP(cam, o.X - b0, 0, o.Z), br = egP(cam, o.X + b0, 0, o.Z), tl = egP(cam, o.X - b1, h, o.Z), tr = egP(cam, o.X + b1, h, o.Z), tp = egP(cam, o.X, h + 2.4 * s, o.Z);
    if (!bl || !tp) return; const k = bl[2];
    egShadowQuad(ctx, bl, br, h * k * 1.6, hz);
    ctx.fillStyle = egFace('#cfa070', 'front', hz); pathPts(ctx, [bl, [lerp(bl[0], br[0], 0.45), bl[1]], [lerp(tl[0], tr[0], 0.45), tl[1]], tl]); ctx.fill();
    ctx.fillStyle = egFace('#e8c08a', 'left', hz); pathPts(ctx, [[lerp(bl[0], br[0], 0.45), bl[1]], br, tr, [lerp(tl[0], tr[0], 0.45), tl[1]]]); ctx.fill();
    // hieroglyph column
    if (k > 0.5) { ctx.fillStyle = col('#6a4a30', 0.4 * (1 - hz)); for (let q = 0; q < 12; q++) { const u = 0.1 + q * 0.065, y = lerp(bl[1], tl[1], u), x = lerp(lerp(bl[0], br[0], 0.7), lerp(tl[0], tr[0], 0.7), u); ctx.fillRect(x - 0.3 * k, y, 0.6 * k, 0.8 * k); } }
    // the gold pyramidion: it catches the low sun
    ctx.fillStyle = egMix('#f6d070', hz * 0.6); pathPts(ctx, [tl, tr, tp]); ctx.fill();
    glow(ctx, tp[0], tp[1] + 1.2 * k, 6 * k + 6, '#ffd890', 0.35 * (1 - hz), 'lighter');
}
function egColossus(ctx, cam, o, t) {
    // a seated king: throne block, legs, torso, the nemes head; stone with faded paint
    const s = o.s, hz = egHaze(cam, o.Z), X = o.X, Z = o.Z;
    const base = egP(cam, X, 0, Z); if (!base) return; const k = base[2] * s;
    if (base[0] < -200 || base[0] > W + 200) return;
    const x = base[0], y = base[1], c = egFace('#d8b080', 'front', hz), cl = egFace('#e8c896', 'left', hz), cd = egFace('#d8b080', 'right', hz);
    ctx.fillStyle = col(EGC.shadow, 0.25 * (1 - hz)); ctx.beginPath(); ctx.moveTo(x - 4 * k, y); ctx.lineTo(x + 30 * k, y + 2 * k); ctx.lineTo(x + 26 * k, y + 4 * k); ctx.lineTo(x - 4 * k, y + 1.2 * k); ctx.fill();
    ctx.fillStyle = cd; ctx.fillRect(x - 4.4 * k, y - 7 * k, 8.8 * k, 7 * k);                    // throne
    ctx.fillStyle = c; ctx.fillRect(x - 3.2 * k, y - 8 * k, 2.4 * k, 8 * k); ctx.fillRect(x + 0.8 * k, y - 8 * k, 2.4 * k, 8 * k);   // shins
    ctx.fillStyle = cl; ctx.fillRect(x - 3.4 * k, y - 9.4 * k, 6.8 * k, 1.8 * k);              // knees/lap
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - 3.2 * k, y - 9.4 * k); ctx.lineTo(x - 2.4 * k, y - 15 * k); ctx.lineTo(x + 2.4 * k, y - 15 * k); ctx.lineTo(x + 3.2 * k, y - 9.4 * k); ctx.fill();   // torso
    ctx.fillStyle = cl; ctx.beginPath(); ctx.moveTo(x - 2.6 * k, y - 15 * k); ctx.lineTo(x - 2 * k, y - 18.6 * k); ctx.quadraticCurveTo(x, y - 19.6 * k, x + 2 * k, y - 18.6 * k); ctx.lineTo(x + 2.6 * k, y - 15 * k); ctx.lineTo(x + 1.2 * k, y - 15.6 * k); ctx.lineTo(x - 1.2 * k, y - 15.6 * k); ctx.fill();   // nemes
    ctx.fillStyle = c; ellipse(ctx, x, y - 16.6 * k, 0.9 * k, 1.2 * k); ctx.fill();            // face
    if (k > 1.5) { ctx.fillStyle = col('#2a4aa0', 0.25 * (1 - hz)); for (let q = 0; q < 4; q++) ctx.fillRect(x - 2.4 * k, y - 18 * k + q * 0.8 * k, 4.8 * k, 0.3 * k); }
}
function egHall(ctx, cam, o, t) {
    // the hypostyle hall behind the pylon: a long roofed mass with a clerestory, its columns showing on the side
    const s = o.s, hz = egHaze(cam, o.Z), w = 70 * s, d = 90 * s, h = 22 * s;
    egHouse(ctx, cam, { X: o.X, Z: o.Z, w, d, h, c: '#d8b88a', seed: o.seed }, t);
    const a = egP(cam, o.X - w * 0.25, h, o.Z + d * 0.2), b = egP(cam, o.X + w * 0.25, h + 6 * s, o.Z + d * 0.7); if (!a || !b) return;
    const c1 = egP(cam, o.X - w * 0.25, h + 6 * s, o.Z + d * 0.2), c2 = egP(cam, o.X + w * 0.25, h + 6 * s, o.Z + d * 0.2), c3 = egP(cam, o.X + w * 0.25, h, o.Z + d * 0.2);
    ctx.fillStyle = egFace('#d8b88a', 'front', hz); pathPts(ctx, [a, c1, c2, c3]); ctx.fill();
}
function egColumn(ctx, cam, o, t) {
    // a papyrus column: a fat shaft with bands, an open-umbel capital, an abacus; the architrave links them
    const hz = egHaze(cam, o.Z), h = 13, r0 = 1.3;
    const b = egP(cam, o.X, 0, o.Z), tp = egP(cam, o.X, h, o.Z); if (!b || !tp) return; const k = b[2];
    if (b[0] < -100 || b[0] > W + 100) return;
    egShadowQuad(ctx, [b[0] - r0 * k, b[1]], [b[0] + r0 * k, b[1]], h * k * 1.4, hz);
    ctx.fillStyle = lg(ctx, b[0] - r0 * k, 0, b[0] + r0 * k, 0, [[0, egFace('#e8cc9a', 'left', hz)], [0.45, egFace('#e0c290', 'roof', hz)], [1, egFace('#e0c290', 'right', hz)]]);
    ctx.fillRect(b[0] - r0 * k, tp[1], 2 * r0 * k, b[1] - tp[1]);
    // painted bands at the top of the shaft
    for (let q = 0; q < 3; q++) { ctx.fillStyle = egMix(q === 1 ? '#c8342a' : '#2a4aa0', hz); ctx.fillRect(b[0] - r0 * k, tp[1] + (2 + q * 0.6) * k, 2 * r0 * k, 0.35 * k); }
    // umbel capital
    ctx.fillStyle = lg(ctx, b[0] - 2.4 * k, 0, b[0] + 2.4 * k, 0, [[0, egFace('#e8cc9a', 'left', hz)], [1, egFace('#e0c290', 'right', hz)]]);
    ctx.beginPath(); ctx.moveTo(b[0] - r0 * k, tp[1] + 1.6 * k); ctx.quadraticCurveTo(b[0] - 2.6 * k, tp[1] - 0.2 * k, b[0] - 2.4 * k, tp[1] - 1.6 * k); ctx.lineTo(b[0] + 2.4 * k, tp[1] - 1.6 * k); ctx.quadraticCurveTo(b[0] + 2.6 * k, tp[1] - 0.2 * k, b[0] + r0 * k, tp[1] + 1.6 * k); ctx.fill();
    if (k > 1) { ctx.strokeStyle = col('#2e7a5a', 0.45 * (1 - hz)); ctx.lineWidth = Math.max(1, 0.12 * k); for (let q = -3; q <= 3; q++) { ctx.beginPath(); ctx.moveTo(b[0] + q * 0.25 * k, tp[1] + 1.4 * k); ctx.lineTo(b[0] + q * 0.7 * k, tp[1] - 1.5 * k); ctx.stroke(); } }
    ctx.fillStyle = egFace('#d8b880', 'front', hz); ctx.fillRect(b[0] - 1.6 * k, tp[1] - 2.6 * k, 3.2 * k, 1 * k);
    // architrave to the next column (toward the far end)
    const n = egP(cam, o.X, h + 2.6, o.Z + 34), m = egP(cam, o.X, h + 1.6, o.Z); if (n && m && o.seed < 8) { ctx.fillStyle = egFace('#e0c290', 'front', hz); ctx.beginPath(); ctx.moveTo(m[0] - 1.6 * k, m[1] - 1.2 * k); ctx.lineTo(n[0] - 1.6 * n[2], n[1] - 1.2 * n[2]); ctx.lineTo(n[0] + 1.6 * n[2], n[1] + 0.2 * n[2]); ctx.lineTo(m[0] + 1.6 * k, m[1] + 0.2 * k); ctx.fill(); }
}
function egSphinx(ctx, cam, o, t) {
    const hz = egHaze(cam, o.Z), b = egP(cam, o.X, 0, o.Z); if (!b) return; const k = b[2] * o.s;
    if (k < 0.2) return;
    ctx.fillStyle = egFace('#d8b080', 'front', hz); ctx.fillRect(b[0] - 1.6 * k, b[1] - 1.4 * k, 3.2 * k, 1.4 * k);
    ctx.fillStyle = egFace('#e8c896', 'left', hz); ctx.beginPath(); ctx.moveTo(b[0] - 1 * k, b[1] - 1.4 * k); ctx.lineTo(b[0] - 0.7 * k, b[1] - 3.2 * k); ctx.lineTo(b[0] + 0.7 * k, b[1] - 3.2 * k); ctx.lineTo(b[0] + 1 * k, b[1] - 1.4 * k); ctx.fill();
}
function egPalm(ctx, cam, o, t) {
    const hz = egHaze(cam, o.Z), b = egP(cam, o.X, 0, o.Z); if (!b) return; const k = b[2] * o.s;
    if (b[0] < -100 || b[0] > W + 100) return;
    const r = rngFrom(o.seed), h = (9 + r() * 6) * k, lean = (r() - 0.5) * 0.5, sw = fbm(t * 0.6, o.seed % 97) * 0.06 + Math.sin(t * 1.4 + o.seed) * 0.02;
    const tx = b[0] + Math.sin(lean + sw) * h, ty = b[1] - Math.cos(lean) * h;
    egShadowQuad(ctx, [b[0] - 0.3 * k, b[1]], [b[0] + 0.3 * k, b[1]], h * 1.3, hz);
    ctx.strokeStyle = egMix('#6a4a2e', hz); ctx.lineWidth = Math.max(1, 0.5 * k); ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.quadraticCurveTo(b[0] + Math.sin(lean) * h * 0.2, b[1] - h * 0.55, tx, ty); ctx.stroke();
    const nf = 12, fc = egMix(EGC.palm, hz), fl = egMix('#6a8a3a', hz);
    for (let i = 0; i < nf; i++) { const a = -Math.PI / 2 + (i / (nf - 1) - 0.5) * 3.6 + sw * 2, L_ = (3.4 + r() * 1.4) * k, droop = 0.55 + r() * 0.25;
        const ex = tx + Math.cos(a) * L_, ey = ty + Math.sin(a) * L_ * 0.6 + droop * L_ * Math.abs(Math.cos(a)) * 0.8;
        ctx.strokeStyle = i % 3 ? fc : fl; ctx.lineWidth = Math.max(1, 0.45 * k); ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + Math.cos(a) * L_ * 0.6, ty + Math.sin(a) * L_ * 0.6 - 0.6 * k, ex, ey); ctx.stroke();
        if (k > 1.2) { ctx.lineWidth = Math.max(0.8, 0.18 * k); for (let q = 1; q < 6; q++) { const u = q / 6, px = lerp(tx, ex, u), py = lerp(ty, ey, u) - Math.sin(u * Math.PI) * 0.4 * k; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a + 1.4) * 0.8 * k, py + 0.9 * k); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a - 1.4) * 0.8 * k, py + 0.9 * k); ctx.stroke(); } }
    }
    ctx.fillStyle = egMix('#8a5a2a', hz); ellipse(ctx, tx, ty + 0.3 * k, 0.6 * k, 0.5 * k); ctx.fill();
}
function egBoat(ctx, cam, o, t, front) {
    const Z = o.Z + o.v * t, X = o.X + Math.sin(t * 0.3 + o.seed) * 2, hz = egHaze(cam, Z), b = egP(cam, X, 0, Z); if (!b) return; const k = b[2] * o.s;
    if (b[0] < -100 || b[0] > W + 100) return;
    const bob = Math.sin(t * 2.2 + o.seed) * 0.12 * k, x = b[0], y = b[1] + bob, L_ = 7 * k;
    const red = Z > front - egTendril(X - egRiverX(Z), t, front);
    // reflection (the GL water reflects the boat itself; the 2D river gets a dark ellipse)
    if (!EG_GLW && !EG_MIRROR) { ctx.fillStyle = col(red ? '#3a0206' : '#0a2a3a', 0.35 * (1 - hz)); ellipse(ctx, x, y + 0.8 * k, L_ * 0.9, 0.6 * k); ctx.fill(); }
    if (EG_GLW && !EG_MIRROR) { ctx.fillStyle = col(red ? '#1a0004' : '#06202c', 0.3 * (1 - hz)); ellipse(ctx, x, y + 0.15 * k, L_ * 0.85, 0.35 * k); ctx.fill(); }
    // papyrus hull: a crescent with bound ends
    ctx.fillStyle = egMix('#b89050', hz); ctx.beginPath(); ctx.moveTo(x - L_, y - 1.6 * k); ctx.quadraticCurveTo(x - L_ * 0.6, y + 0.5 * k, x, y + 0.5 * k); ctx.quadraticCurveTo(x + L_ * 0.6, y + 0.5 * k, x + L_, y - 1.8 * k); ctx.quadraticCurveTo(x + L_ * 0.5, y - 0.6 * k, x, y - 0.6 * k); ctx.quadraticCurveTo(x - L_ * 0.5, y - 0.6 * k, x - L_, y - 1.6 * k); ctx.fill();
    if (k > 0.8) { ctx.strokeStyle = col('#6a4a20', 0.5 * (1 - hz)); ctx.lineWidth = Math.max(0.6, 0.1 * k); for (let q = -4; q <= 4; q++) { ctx.beginPath(); ctx.moveTo(x + q * L_ * 0.18, y - 0.6 * k); ctx.lineTo(x + q * L_ * 0.18, y + 0.4 * k); ctx.stroke(); } }
    if (o.sail) { ctx.strokeStyle = egMix('#5a3a20', hz); ctx.lineWidth = Math.max(1, 0.2 * k); ctx.beginPath(); ctx.moveTo(x, y - 0.6 * k); ctx.lineTo(x, y - 9 * k); ctx.stroke();
        const bl = Math.sin(t * 1.1 + o.seed) * 0.3 * k; ctx.fillStyle = lg(ctx, x - 3 * k, 0, x + 3 * k, 0, [[0, egMix('#fff4dc', hz)], [1, egMix('#c8b08a', hz)]]); ctx.beginPath(); ctx.moveTo(x - 0.2 * k, y - 8.6 * k); ctx.quadraticCurveTo(x + 2.6 * k + bl, y - 6 * k, x + 3.2 * k, y - 2.2 * k); ctx.lineTo(x - 2.6 * k, y - 2.4 * k); ctx.quadraticCurveTo(x - 1.6 * k + bl, y - 5 * k, x - 0.2 * k, y - 8.6 * k); ctx.fill(); }
    // two boatmen
    if (k > 0.5) for (const q of [-0.5, 0.55]) { const px = x + q * L_; ctx.fillStyle = egMix('#5a3018', hz); ctx.fillRect(px - 0.3 * k, y - 2.4 * k, 0.6 * k, 1.8 * k); ellipse(ctx, px, y - 2.7 * k, 0.33 * k, 0.36 * k); ctx.fill(); ctx.fillStyle = egMix('#efe6d2', hz); ctx.fillRect(px - 0.35 * k, y - 1.2 * k, 0.7 * k, 0.6 * k); }
}
// ---------------------------------------------------------------- V2: a varied, inhabited city
// sycamore figs (round dark canopies, lit from the low western sun), beehive granaries, courtyard walls, quay markets
// with striped awnings and goods, wooden jetties, people walking the quays and lanes, cloud shadows on the ground.
function egTree(ctx, cam, o, t) {
    const hz = egHaze(cam, o.Z), b = egP(cam, o.X, 0, o.Z); if (!b) return; const k = b[2] * o.s;
    if (b[0] < -120 || b[0] > W + 120 || k < 0.08) return;
    const r = rngFrom(o.seed), th = (2.6 + r() * 1.2) * k, R = (3.4 + r() * 1.6) * k, sw = Math.sin(t * 0.9 + o.seed) * 0.15 * k;
    egShadowQuad(ctx, [b[0] - R * 0.6, b[1]], [b[0] + R * 0.6, b[1]], R * 2.2, hz);
    ctx.strokeStyle = egMix('#4a3220', hz); ctx.lineWidth = Math.max(1, 0.6 * k); ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] + sw * 0.5, b[1] - th); ctx.stroke();
    const cx = b[0] + sw, cy = b[1] - th - R * 0.55, n = 7;
    const dk = egMix('#22391c', hz), md = egMix('#3a5a26', hz), lt = egMix('#7a9a44', hz);
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + r(), rr = R * (0.45 + r() * 0.25); ctx.fillStyle = dk; ellipse(ctx, cx + Math.cos(a) * R * 0.5, cy + Math.sin(a) * R * 0.32, rr, rr * 0.8); ctx.fill(); }
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + r(), rr = R * (0.32 + r() * 0.2); ctx.fillStyle = md; ellipse(ctx, cx + Math.cos(a) * R * 0.38 - R * 0.08, cy + Math.sin(a) * R * 0.25 - R * 0.1, rr, rr * 0.78); ctx.fill(); }
    if (k > 0.35) for (let i = 0; i < 5; i++) { const rr = R * (0.16 + r() * 0.12); ctx.fillStyle = col(lt, 0.85); ellipse(ctx, cx - R * (0.2 + r() * 0.5), cy - R * (0.15 + r() * 0.35), rr, rr * 0.7); ctx.fill(); }
}
function egGranary(ctx, cam, o, t) {
    const hz = egHaze(cam, o.Z);
    for (let i = 0; i < o.n; i++) {
        const X = o.X + (i - (o.n - 1) / 2) * 4.8 * o.dir, b = egP(cam, X, 0, o.Z + i * 0.4); if (!b) continue; const k = b[2];
        if (b[0] < -60 || b[0] > W + 60) continue;
        const R = 2.3 * k, hh = 5.2 * k;
        egShadowQuad(ctx, [b[0] - R, b[1]], [b[0] + R, b[1]], hh * 1.1, hz);
        ctx.fillStyle = lg(ctx, b[0] - R, 0, b[0] + R, 0, [[0, egMix('#fff2d8', hz)], [0.5, egMix('#e8d2a8', hz)], [1, egMix('#9a8070', hz)]]);
        ctx.beginPath(); ctx.moveTo(b[0] - R, b[1]); ctx.lineTo(b[0] - R, b[1] - hh * 0.45); ctx.quadraticCurveTo(b[0] - R, b[1] - hh, b[0], b[1] - hh); ctx.quadraticCurveTo(b[0] + R, b[1] - hh, b[0] + R, b[1] - hh * 0.45); ctx.lineTo(b[0] + R, b[1]); ctx.closePath(); ctx.fill();
        if (k > 0.5) { ctx.fillStyle = egMix('#4a3426', hz); ctx.fillRect(b[0] - 0.35 * k, b[1] - hh * 0.55, 0.7 * k, 0.8 * k); ctx.fillRect(b[0] - 0.4 * k, b[1] - hh - 0.25 * k, 0.8 * k, 0.4 * k); }
    }
}
function egWall(ctx, cam, o, t) {   // a courtyard enclosure: a low whitewashed wall with a gate (drawn as four boxes)
    const { X, Z, w, d } = o, hgt = 2.6, th = 0.6, c = o.c;
    const parts = [[X, Z + d / 2 - th / 2, w, th], [X - w / 2 + th / 2, Z, th, d], [X + w / 2 - th / 2, Z, th, d], [X - w * 0.3, Z - d / 2 + th / 2, w * 0.4, th], [X + w * 0.3, Z - d / 2 + th / 2, w * 0.4, th]];
    for (const [px, pz, pw, pd] of parts) egHouse(ctx, cam, { X: px, Z: pz - pd / 2, w: pw, d: pd, h: hgt, c, seed: o.seed, sub: 1 }, t);
}
function egStall(ctx, cam, o, t) {
    const hz = egHaze(cam, o.Z), b = egP(cam, o.X, 0, o.Z); if (!b) return; const k = b[2];
    if (b[0] < -150 || b[0] > W + 150 || k < 0.25) return;
    const r = rngFrom(o.seed), w = (3.2 + r() * 1.6) * k, ph = 2.4 * k, flap = Math.sin(t * 2.3 + o.seed) * 0.12 * k;
    // goods under the awning: jars, baskets of grain, onions, fish, linen bolts
    for (let i = 0; i < 6; i++) { const gx = b[0] + (r() - 0.5) * w * 0.9, gy = b[1] - r() * 0.2 * k, kind = r(), sz = (0.3 + r() * 0.3) * k;
        ctx.fillStyle = egMix(kind < 0.35 ? '#b8683a' : kind < 0.6 ? '#c8a050' : kind < 0.8 ? '#8a3a50' : '#e8dcc0', hz); ellipse(ctx, gx, gy - sz * 0.8, sz, sz * 0.9); ctx.fill(); }
    // poles and the sloping striped linen canopy
    ctx.strokeStyle = egMix('#5a3a20', hz); ctx.lineWidth = Math.max(1, 0.12 * k);
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(b[0] + sd * w / 2, b[1]); ctx.lineTo(b[0] + sd * w / 2, b[1] - ph); ctx.stroke(); }
    const c1 = egMix(o.c1, hz), c2 = egMix('#efe4cc', hz), n = 6;
    for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, x0 = b[0] - w / 2 - 0.3 * k + (w + 0.6 * k) * u0, x1 = b[0] - w / 2 - 0.3 * k + (w + 0.6 * k) * u1;
        ctx.fillStyle = i % 2 ? c1 : c2; ctx.beginPath(); ctx.moveTo(x0, b[1] - ph - 0.5 * k); ctx.lineTo(x1, b[1] - ph - 0.5 * k); ctx.lineTo(x1, b[1] - ph + 0.35 * k + flap); ctx.lineTo(x0, b[1] - ph + 0.35 * k + flap); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = col(EGC.shadow, 0.25 * (1 - hz)); ctx.fillRect(b[0] - w / 2, b[1] - ph + 0.35 * k + flap, w, 0.4 * k);
}
function egJetty(ctx, cam, o, t) {
    const hz = egHaze(cam, o.Z), sd = o.sd, x0 = egRiverX(o.Z) + sd * EG_RW / 2, x1 = x0 - sd * o.L;
    const P = [egP(cam, x0, 0.4, o.Z), egP(cam, x1, 0.4, o.Z), egP(cam, x1, 0.4, o.Z + 3), egP(cam, x0, 0.4, o.Z + 3)]; if (P.some(p => !p)) return;
    ctx.fillStyle = egMix('#7a5634', hz); pathPts(ctx, P); ctx.fill(); ctx.strokeStyle = egMix('#3a2414', hz); ctx.lineWidth = Math.max(1, 0.12 * P[0][2]); ctx.stroke();
    for (let q = 0; q <= 4; q++) { const X = lerp(x0, x1, q / 4), a = egP(cam, X, 0.4, o.Z), bb = egP(cam, X, -1.2, o.Z); if (a && bb) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(bb[0], bb[1]); ctx.stroke(); } }
}
// people: a walking figure ~1.7 m tall, legs swinging on a stride, linen kilt or dress, some carry jars on the head
function egWalker(ctx, cam, o, t) {
    const span_ = o.L, Zw = o.Z + ((o.v * t + o.ph) % span_ + span_) % span_ * Math.sign(o.v || 1) - (o.v < 0 ? span_ : 0);
    const X = (o.bank ? egRiverX(Zw) + o.sd * (EG_RW / 2 + o.off) : o.X), b = egP(cam, X, 0, Zw); if (!b) return; const k = b[2];
    if (k < 0.9 || k > 60 || b[0] < -40 || b[0] > W + 40) return;
    const hz = egHaze(cam, Zw), ph = (Zw * 1.4 + o.seed) * 1.0, sw = Math.sin(ph) * 0.32, x = b[0], y = b[1], hgt = 1.7 * k * o.s;
    const skin = egMix(o.skin, hz), lin = egMix(o.lin, hz);
    ctx.strokeStyle = skin; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1, 0.12 * k);
    for (const s_ of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, y - hgt * 0.5); ctx.lineTo(x + Math.sin(sw * s_) * hgt * 0.32, y - Math.max(0, Math.cos(sw * s_)) * 0.02 * k); ctx.stroke(); }
    ctx.fillStyle = lin; ctx.beginPath(); ctx.moveTo(x - hgt * 0.1, y - hgt * 0.6); ctx.lineTo(x + hgt * 0.1, y - hgt * 0.6); ctx.lineTo(x + hgt * (o.fem ? 0.14 : 0.12), y - hgt * (o.fem ? 0.08 : 0.32)); ctx.lineTo(x - hgt * (o.fem ? 0.14 : 0.12), y - hgt * (o.fem ? 0.08 : 0.32)); ctx.closePath(); ctx.fill();
    ctx.fillStyle = o.fem ? lin : skin; ctx.fillRect(x - hgt * 0.09, y - hgt * 0.84, hgt * 0.18, hgt * 0.26);
    ctx.strokeStyle = skin; ctx.lineWidth = Math.max(1, 0.1 * k); ctx.beginPath(); ctx.moveTo(x - hgt * 0.08, y - hgt * 0.8); ctx.lineTo(x - hgt * 0.1 - Math.sin(sw) * hgt * 0.12, y - hgt * 0.52); ctx.stroke();
    ctx.fillStyle = egMix('#140c0a', hz); ellipse(ctx, x, y - hgt * 0.92, hgt * 0.075, hgt * 0.085); ctx.fill();
    if (o.jar) { ctx.fillStyle = egMix('#b8683a', hz); ellipse(ctx, x, y - hgt * 1.06, hgt * 0.08, hgt * 0.07); ctx.fill(); ctx.strokeStyle = skin; ctx.beginPath(); ctx.moveTo(x + hgt * 0.08, y - hgt * 0.8); ctx.lineTo(x + hgt * 0.07, y - hgt * 1.02); ctx.stroke(); }
}
function egSmoke(ctx, cam, o, t) {
    const b = egP(cam, o.X, 6, o.Z); if (!b) return; const k = b[2] * o.s; if (k < 0.3 || b[0] < -200 || b[0] > W + 200) return;
    const hz = egHaze(cam, o.Z);
    for (let i = 0; i < 14; i++) { const u = ((i / 14 + t * 0.07 + hash(o.seed + i) * 0.05) % 1), y = b[1] - u * 34 * k, x = b[0] + (u * u * 18 + fbm(u * 3 + t * 0.4, o.seed % 31) * 6) * k, rr = (1.2 + u * 5) * k;
        ctx.fillStyle = col(egMix('#c8c0c8', hz), 0.12 * (1 - u) * (1 - hz * 0.5)); ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill(); }
}
// slow cloud shadows drifting over the ground (ground-projected soft ellipses)
function egCloudShadows(ctx, cam, t) {
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 9; i++) {
        const Z = cam.z + 300 + i * 520 + ((t * 9 + i * 77) % 260), X = egRiverX(Z) + (hash(i * 3.7) - 0.5) * 1400 + t * 6, R = 140 + hash(i * 5.1) * 180;
        const p = egP(cam, X, 0, Z); if (!p) continue; const dz = Z - cam.z, rx = R * p[2], ry = Math.max(4, rx * cam.h / dz);
        if (rx < 8) continue;
        ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, ry / rx);
        ctx.fillStyle = rg(ctx, 0, 0, 0, rx, [[0, 'rgba(120,110,150,0.32)'], [0.6, 'rgba(160,150,180,0.18)'], [1, 'rgba(255,255,255,0)']]); ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill();
        ctx.restore();
    }
    ctx.restore();
}
// ibis flights: a loose V of dark birds with slow wingbeats, crossing the sky
function egBirds(ctx, t, x0, y0, n, o = {}) {
    const r = rngFrom(o.seed || 3), vx = o.vx ?? 60, sc = o.s ?? 1;
    for (let i = 0; i < n; i++) { const dx = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 26 * sc + r() * 8, dy = Math.ceil(i / 2) * 14 * sc + r() * 6;
        const x = x0 + vx * t - Math.abs(dx) * 0.6 + dx * 0.2, y = y0 + dy + Math.sin(t * 0.7 + i) * 3, ph = t * 5.5 + i * 0.7, wg = Math.sin(ph) * 7 * sc;
        ctx.strokeStyle = col(o.c || '#2a1e2a', 0.85); ctx.lineWidth = 2.2 * sc; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x - 10 * sc, y - wg); ctx.quadraticCurveTo(x - 4 * sc, y - wg * 0.3 - 2 * sc, x, y); ctx.quadraticCurveTo(x + 4 * sc, y - wg * 0.3 - 2 * sc, x + 10 * sc, y - wg); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 6 * sc, y + 1 * sc, x + 9 * sc, y + 4 * sc); ctx.stroke(); }
}
// ---------------------------------------------------------------- the whole view
function egWorld(ctx, cam, t, o = {}) {
    const front = o.front ? o.front(t) : Infinity;
    egSky(ctx, cam, t, o);
    egHorizon(ctx, cam, t, o);
    egGround(ctx, cam, t, o);
    const obs = egCity(o.seed || 1), zFar = cam.z + 6000;
    // reflections of the bank buildings and palms in the river (inverted, darkened, rippled)
    const reflect = (c2) => {
        c2.save(); c2.globalAlpha = 0.32;
        for (const ob of obs) { if (ob.Z > zFar || ob.Z < cam.z + 30) continue; if (!(ob.type === 'house' || ob.type === 'pylon' || ob.type === 'palm' || ob.type === 'obelisk')) continue;
            const dist = Math.abs(ob.X - egRiverX(ob.Z)) - EG_RW / 2; if (dist > 90) continue;
            const b = egP(cam, ob.X, 0, ob.Z), e = egP(cam, egRiverX(ob.Z) + Math.sign(ob.X - egRiverX(ob.Z)) * EG_RW / 2, 0, ob.Z); if (!b || !e) continue;
            const hh = (ob.type === 'pylon' ? 34 * ob.s : ob.type === 'palm' ? 12 : ob.type === 'obelisk' ? 26 * ob.s : ob.h) * b[2], ww = (ob.type === 'pylon' ? 110 * ob.s : ob.type === 'house' ? ob.w : 4) * b[2];
            const red = ob.Z > front - 60;
            c2.fillStyle = red ? '#3a0408' : (ob.type === 'palm' ? '#18301a' : '#6a7a80');
            const yb = e[1]; for (let q = 0; q < 6; q++) { const yy = yb + q * hh / 6 * 0.9, off = Math.sin(t * 3 + q * 1.7 + ob.Z) * 0.8 * b[2]; c2.fillRect(b[0] - ww / 2 + off, yy, ww, hh / 6 * 0.75); }
        }
        c2.restore();
    };
    EG_GLW = o.water !== '2d' && egWaterGL(ctx, cam, t, o, obs);
    if (!EG_GLW) egRiver(ctx, cam, t, Object.assign({}, o, { reflect }));
    else egRiverBanks(ctx, cam, t, o);
    for (const ob of obs) if (ob.type === 'pad' && ob.Z - ob.d / 2 < zFar && ob.Z + ob.d / 2 > (o.zNear ?? cam.z + 12)) egPad(ctx, cam, ob, t);
    for (const ob of obs) {
        if (ob.Z > zFar || ob.Z < (o.zNear ?? cam.z + 12)) continue;
        switch (ob.type) {
            case 'house': egHouse(ctx, cam, ob, t); break;
            case 'pylon': egPylon(ctx, cam, ob, t); break;
            case 'obelisk': egObelisk(ctx, cam, ob, t); break;
            case 'colossus': egColossus(ctx, cam, ob, t); break;
            case 'hall': egHall(ctx, cam, ob, t); break;
            case 'column': egColumn(ctx, cam, ob, t); break;
            case 'sphinx': egSphinx(ctx, cam, ob, t); break;
            case 'palm': egPalm(ctx, cam, ob, t); break;
            case 'boat': egBoat(ctx, cam, ob, t, front); break;
            case 'tree': egTree(ctx, cam, ob, t); break;
            case 'granary': egGranary(ctx, cam, ob, t); break;
            case 'wall': egWall(ctx, cam, ob, t); break;
            case 'stall': egStall(ctx, cam, ob, t); break;
            case 'jetty': egJetty(ctx, cam, ob, t); break;
            case 'walker': egWalker(ctx, cam, ob, t); break;
            case 'smoke': egSmoke(ctx, cam, ob, t); break;
        }
    }
    if (o.cloudShadows !== false && cam.h > 20) egCloudShadows(ctx, cam, t);
    // dust and heat haze over the city
    ctx.fillStyle = lg(ctx, 0, cam.hy - 10, 0, cam.hy + 260, [[0, col(EGC.haze, 0.55)], [1, col(EGC.haze, 0)]]); ctx.fillRect(-200, cam.hy - 10, W + 400, 270);
}
