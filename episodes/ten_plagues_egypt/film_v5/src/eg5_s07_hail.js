// ============================================================================
// THE TEN PLAGUES OF EGYPT · V5 · PLAGUE VII HAIL AND FIRE (32.239-39.403), the visual peak of the film
// "Moses stretched forth his rod toward heaven: and the LORD sent thunder and hail, and the fire ran along upon the
//  ground … so there was hail, and fire mingled with the hail, very grievous … and the hail smote every herb of the
//  field, and brake every tree of the field." (Exodus 9:23-25)
//
//   H1  32.239-34.030  Moses on the rock, low angle: the staff goes up into a black sky; the first bolt lands ON the
//                      boom (32.239) and lights the whole land; a second, closer strike on the duff (33.134) sets the
//                      barley below alight; the first great stones crack on the rock around him; he looks down at it.
//   H2a 34.030-34.925  the fields of Egypt, wide: fire falls with the hail and runs through the barley downwind,
//                      smoke leans across the sky, palms stream and lose their fronds (34.478), a farmer drives his
//                      ox for the byre, the near barley is beaten flat.
//   H2b 34.925-35.821  down in the barley: the fire front runs through the stalks toward us (they catch, glow, char
//                      and fall); stones the size of eggs burst on the clods and bounce; a jar bursts on 35.373.
//   H3  35.821-37.612  a street doorway: Ipy runs his son Baki home under a basket; a jar shatters on the step
//                      (36.269) and they flinch; Nebet pulls the boy in (36.716) while Ipy shields them with his back;
//                      in the flash (37.164) he looks up: the palace on the hill stands lit against the storm.
//   H4  37.612-39.403  the palace loggia: Pharaoh at the opening, lit only by the lightning; the close strike on the
//                      duff (38.508, the tabla roll begins) throws the column shadows across him; he recoils, hand to
//                      his chest, and turns to his servants: "I have sinned this time" (Exodus 9:27).
// Physics are pure functions of t: every stone, flame, ember and puff is seeded; nothing is kept between frames.
// Wind always blows screen-left to screen-right outdoors (the hail slants right; smoke, cloth and fronds stream right).
// ============================================================================
'use strict';
const HL = { T: { h1: 32.2388, h2a: 34.0299, h2b: 34.9254, h3: 35.8209, h4: 37.6119, end: 39.4030 } };
HL.POST = { grade: 'rgba(40,50,90,0.10)', vig: 0.5, grain: 0.07 };
HL.hit = (list, t, tau = 0.12, lead = 0.012) => { let v = 0; for (const e of list) { const u = t - (e - lead); if (u >= 0 && u < tau * 6) v = Math.max(v, Math.exp(-u / tau)); } return v; };
HL.ramp = (t, a, b) => smooth(clamp((t - a) / (b - a)));
// the storm's gusting wind (0.3 = steady gale): one function for hail slant, cloth, crops and smoke
HL.wind = t => 0.3 + 0.07 * noise1(t * 1.7, 3) + 0.05 * noise1(t * 4.3, 7);

// ================================================================ ice
// a hailstone: an irregular lump of layered ice (lobed outline from three seeded harmonics), translucent blue-white at
// the rim with an opaque milky core of rime, growth shells, the light that passes through and gathers in the far rim,
// a dark ink edge and a hard specular glint. Ten seeded shapes; never one sprite. Radius on screen = rad (k = 2.8).
HL.stone = v => W4.cache('HL_ice' + v, 128, 128, (x) => {
    const r = rngFrom(900 + v * 17), N = 26, pts = [], ph = [r() * 6, r() * 6, r() * 6, r() * 6], am = [0.05 + r() * 0.07, 0.04 + r() * 0.06, 0.025 + r() * 0.035, 0.015 + r() * 0.02];
    const el = 0.8 + r() * 0.2, rot = r() * TAU;
    for (let k = 0; k < N; k++) {
        const a = k / N * TAU, rad = 1 + am[0] * Math.sin(a * 2 + ph[0]) + am[1] * Math.sin(a * 3 + ph[1]) + am[2] * Math.sin(a * 5 + ph[2]) + am[3] * Math.sin(a * 8 + ph[3]) + (r() - 0.5) * 0.05;
        const px = Math.cos(a) * rad, py = Math.sin(a) * rad * el; pts.push([64 + (px * Math.cos(rot) - py * Math.sin(rot)) * 44, 64 + (px * Math.sin(rot) + py * Math.cos(rot)) * 44]);
    }
    const p = P4.path(pts, true, 0.5);
    x.fillStyle = rg(x, 56, 56, 2, 52, [[0, 'rgba(238,245,252,0.97)'], [0.45, 'rgba(204,220,238,0.94)'], [0.82, 'rgba(146,172,204,0.93)'], [1, 'rgba(98,124,162,0.95)']]); x.fill(p);
    x.save(); x.clip(p);
    x.filter = 'blur(4px)'; x.fillStyle = 'rgba(252,253,255,0.9)'; x.beginPath(); x.ellipse(60 + (r() - 0.5) * 12, 62 + (r() - 0.5) * 12, 16 + r() * 8, 13 + r() * 7, r() * 3, 0, TAU); x.fill();
    x.filter = 'none'; x.lineWidth = 2.2;
    for (const [s, a] of [[0.8, 0.34], [0.6, 0.24], [0.4, 0.18]]) { x.strokeStyle = `rgba(255,255,255,${a})`; x.save(); x.translate(64, 64); x.scale(s, s); x.translate(-64, -64); x.stroke(p); x.restore(); }
    x.fillStyle = lg(x, 28, 22, 106, 110, [[0, 'rgba(26,36,66,0)'], [0.55, 'rgba(26,36,66,0.1)'], [1, 'rgba(20,28,56,0.55)']]); x.fillRect(0, 0, 128, 128);
    x.globalCompositeOperation = 'lighter'; x.filter = 'blur(2.5px)'; x.strokeStyle = 'rgba(170,210,255,0.5)'; x.lineWidth = 7; x.beginPath(); x.arc(64, 64, 34, 0.15, 1.45); x.stroke();
    x.filter = 'none'; x.globalCompositeOperation = 'source-over';
    x.restore();
    x.strokeStyle = 'rgba(18,26,46,0.9)'; x.lineWidth = 3.4; x.stroke(p);
    x.fillStyle = 'rgba(255,255,255,0.98)'; x.beginPath(); x.ellipse(47, 41, 10.5, 5.5, -0.65, 0, TAU); x.fill(); x.beginPath(); x.arc(59, 33, 2.8, 0, TAU); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.5)'; x.beginPath(); x.ellipse(80, 86, 5, 2.4, -0.7, 0, TAU); x.fill();
});
// the same stone out of focus (a near stone crossing the lens)
HL.stoneSoft = v => W4.cache('HL_iceS' + v, 160, 160, (x) => { x.filter = 'blur(6px)'; x.drawImage(HL.stone(v), 16, 16); x.filter = 'none'; });
// the motion trail behind a stone: as wide as the stone at its head, tapering to nothing, brightest at the stone
HL.streak = () => W4.cache('HL_trail', 64, 512, (x) => {
    x.filter = 'blur(2.5px)';
    const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, 'rgba(210,224,246,0)'); g.addColorStop(0.55, 'rgba(218,230,250,0.22)'); g.addColorStop(0.92, 'rgba(236,244,255,0.6)'); g.addColorStop(1, 'rgba(244,248,255,0.75)');
    x.fillStyle = g; x.beginPath(); x.moveTo(31, 6); x.lineTo(33, 6); x.lineTo(58, 488); x.quadraticCurveTo(32, 512, 6, 488); x.closePath(); x.fill();
    const g2 = x.createLinearGradient(0, 120, 0, 512); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(1, 'rgba(255,255,255,0.7)');
    x.fillStyle = g2; x.beginPath(); x.moveTo(32, 120); x.lineTo(40, 496); x.lineTo(24, 496); x.closePath(); x.fill();
});
HL.SK = 2.8;
// one stone in flight: head p, unit direction d, trail length L (= speed × shutter), radius rad, spin, variant, alpha,
// lightning (fl: the stone flares cold-white in a flash), soft (out of focus)
HL.drawStone = function (ctx, p, d, L, rad, spin, v, a = 1, fl = 0, soft = false) {
    ctx.globalAlpha = a;
    if (L > rad * 1.1) { ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(Math.atan2(d[1], d[0]) - Math.PI / 2); ctx.drawImage(HL.streak(), -rad * 1.05, -L, rad * 2.1, L + rad * 0.15); ctx.restore(); }
    const S = soft ? HL.stoneSoft(v % 10) : HL.stone(v % 10), k = soft ? HL.SK * 1.25 : HL.SK;
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(spin); ctx.drawImage(S, -rad * k / 2, -rad * k / 2, rad * k, rad * k);
    if (fl > 0.05) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * Math.min(1, fl) * 0.6; ctx.drawImage(S, -rad * k / 2, -rad * k / 2, rad * k, rad * k); }
    ctx.restore(); ctx.globalAlpha = 1;
};
// a stone on (or bouncing just above) the ground: its contact shadow, then the stone, turned by its spin
HL.groundStone = function (ctx, x, y, rad, v, lift, a = 1, spin = null) {
    const sh = clamp(1 - lift / (rad * 7));
    if (sh > 0.05) { ctx.globalAlpha = a * 0.5 * sh; ctx.fillStyle = '#120e1c'; ctx.beginPath(); ctx.ellipse(x + rad * 0.3, y + rad * 0.1, rad * 1.15 * (0.6 + 0.4 * sh), rad * 0.38, 0, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = a; ctx.save(); ctx.translate(x, y - lift - rad * 0.6); ctx.rotate(spin ?? v * 1.7); ctx.drawImage(HL.stone(v % 10), -rad * HL.SK / 2, -rad * HL.SK / 2, rad * HL.SK, rad * HL.SK); ctx.restore(); ctx.globalAlpha = 1;
};

// ================================================================ hail: fall, impact, shatter, bounce
// Every stone is a pure function of t: seeded per stone and per cycle. Falling: a lump of ice with a trail as long as
// its speed × shutter, slanted by the wind. Landing: a cold glint, ice shards and a puff (dust, mud or spray), a dark
// pock in the ground; then 1-2 bounces with decaying arcs, spinning, skidding downwind, and it rests in the white. On
// rock (surf kind 'rock', or o.rock) most stones SHATTER: a burst of chips, white powder and a star of cracks.
// o: t0, n, P (respawn), z0..z1 (depth band), x0..x1 (landing range), yTop, ground(z, x), v(z) px/s, r(z) radius,
// wind (dx per dy), seed, dens(ts) 0..1, surf [[x0, x1, y, z0, z1, kind]], A, fl, dust 'r,g,b', pock 'r,g,b' (null:
// none), restFor, bounce k, shutter (s), shatter (fraction on soft ground), rock
HL.hail = function (ctx, t, o) {
    const n = o.n || 60, P = o.P || 0.9, seed = o.seed || 1, A = o.A ?? 1, fl = o.fl || 0, z0 = o.z0 ?? 0, z1 = o.z1 ?? 1, shut = o.shutter ?? 0.026;
    const under = [], over = [];
    for (let i = 0; i < n; i++) {
        const z = lerp(z0, z1, (i + hash(i * 3.17 + seed)) / n), off = hash(i * 1.37 + seed) * P;
        const tl = t - o.t0 - off; if (tl < 0) continue;
        const cyc = Math.floor(tl / P), lt = tl - cyc * P, ts = o.t0 + off + cyc * P, h = k => hash(i * 7.31 + cyc * 13.7 + seed * 3.1 + k * 0.917);
        if (o.until != null && ts > o.until) continue;
        if (o.dens && h(9) > o.dens(ts)) continue;
        const rad = (typeof o.r === 'number' ? o.r : o.r ? o.r(z) : lerp(3, 18, z * z)) * (0.6 + 0.7 * h(8) * h(8)), v = (typeof o.v === 'number' ? o.v : o.v ? o.v(z) : lerp(2200, 4800, z)) * (0.9 + 0.22 * h(7));
        const wind = typeof o.wind === 'function' ? o.wind(ts) : (o.wind ?? 0.32);
        const xl = lerp(o.x0 ?? -150, o.x1 ?? W + 150, h(2)), vi = Math.floor(h(4) * 10);
        let yG = o.ground(z, xl), kind = o.rock ? 'rock' : 'ground';
        if (o.surf) for (const [sx0, sx1, sy, sz0, sz1, kk] of o.surf) if (xl > sx0 && xl < sx1 && z >= sz0 && z <= sz1 && sy < yG) { yG = sy; kind = kk || 'rock'; break; }
        const yTop = o.yTop ?? -120, T = (yG - yTop) / v, d = P4.nrm([wind, 1]);
        if (lt < T) {
            const y = yTop + v * lt, x = xl - wind * (yG - y);
            over.push([0, x, y, d, v * shut * (0.75 + 0.5 * z), rad, h(3) * 6 + lt * (6 + 10 * h(11)), vi]);
            continue;
        }
        const q = lt - T, rock = kind === 'rock', g = 2600 * (0.4 + z);
        const shatter = rock ? h(5) < 0.8 : h(5) < (o.shatter ?? 0.3) * (0.6 + rad / 20);
        if (q < 0.07) over.push([1, xl, yG - rad * 0.4, rad * (rock ? 6 : 4.5), 0.9 * (1 - q / 0.07)]);
        // the mark it leaves: a dark pock in soft ground, a white bruise and a star of cracks on rock
        const life = P - T;
        if (rock) { if (q < 0.7) under.push([3, xl, yG, rad, clamp(1 - q / 0.7), h(12)]); }
        else if (o.pock !== null) under.push([2, xl, yG, rad, 0.5 * clamp(1 - (q - life + 0.35) / 0.35), o.pock || '24,18,14']);
        if (o.dust && q < 0.55) under.push([4, xl, yG, rad * (rock ? 1.4 : 1), q / 0.55, o.dust, wind]);
        // shards: a cone of chips thrown up and downwind, spinning, falling back
        const ns = shatter ? (rock ? 9 : 7) : 4, life_s = shatter ? 0.5 : 0.32;
        if (q < life_s) for (let j = 0; j < ns; j++) {
            const hh = m => hash(i * 3.3 + j * 1.7 + cyc * 5.1 + m * 2.3 + seed), ang = -Math.PI / 2 + (hh(1) - 0.42) * 2.6, sp = (180 + 420 * hh(2)) * (0.35 + z) * Math.sqrt(rad / 12) * (shatter ? 1.15 : 0.8);
            const px = xl + Math.cos(ang) * sp * q + wind * 140 * q, py = yG - rad * 0.4 + Math.sin(ang) * sp * q + g * q * q; if (py > yG + 1) continue;
            over.push([2, px, py, rad * (shatter ? 0.24 + 0.3 * hh(4) : 0.14 + 0.16 * hh(4)), hh(3) * 6 + q * (14 + 20 * hh(5)), (j + i) % 10, clamp(1 - q / life_s)]);
        }
        if (shatter) continue;
        // bounce twice (restitution ~0.3), skid downwind, spin, then rest a while (it melts into the white cover)
        const h1 = (rad * (2.6 + 3.4 * h(6)) + 40 * z) * (o.bounce ?? 1), T1 = 2 * Math.sqrt(2 * h1 / g), h2 = h1 * 0.28, T2 = 2 * Math.sqrt(2 * h2 / g);
        const vx = (wind * 0.9 + (h(10) - 0.35) * 0.8) * (80 + 170 * z), spin0 = h(3) * 6, sd = h(13) < 0.5 ? -1 : 1;
        let lift = 0, dx = 0, spin;
        if (q < T1) { lift = Math.max(0, Math.sqrt(2 * g * h1) * q - 0.5 * g * q * q); dx = vx * q; spin = spin0 + sd * q * 16; }
        else if (q < T1 + T2) { const u = q - T1; lift = Math.max(0, Math.sqrt(2 * g * h2) * u - 0.5 * g * u * u); dx = vx * (T1 + u * 0.55); spin = spin0 + sd * (T1 * 16 + u * 9); }
        else { const u = q - T1 - T2; dx = vx * (T1 + T2 * 0.55) + vx * 0.25 * (1 - Math.exp(-u * 6)) / 6; spin = spin0 + sd * (T1 * 16 + T2 * 9 + 1.2 * (1 - Math.exp(-u * 6))); }
        const rest = o.restFor ?? 0.7, fade = clamp(1 - (q - T1 - T2 - rest) / 0.3);
        if (fade > 0) over.push([3, xl + dx, yG, rad * 0.92, vi, lift, fade, spin]);
    }
    ctx.save();
    for (const m of under) {
        if (m[0] === 2) { if (m[4] <= 0.01) continue; ctx.globalAlpha = A * m[4]; ctx.fillStyle = `rgb(${m[5]})`; ctx.beginPath(); ctx.ellipse(m[1], m[2] + m[3] * 0.05, m[3] * 1.25, m[3] * 0.42, 0, 0, TAU); ctx.fill(); }
        else if (m[0] === 3) { const [, x, y, r, k, s] = m; ctx.globalAlpha = A * k; ctx.fillStyle = 'rgba(236,240,248,0.85)'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.6, r * 0.5, 0, 0, TAU); ctx.fill();
            ctx.strokeStyle = 'rgba(30,20,16,0.75)'; ctx.lineWidth = Math.max(1.2, r * 0.14); ctx.beginPath(); for (let c = 0; c < 5; c++) { const a = (c / 5 + s) * TAU, L = r * (1.6 + 1.6 * hash(c * 3.1 + s * 9)); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * L * 0.55, y + Math.sin(a) * L * 0.2); ctx.lineTo(x + Math.cos(a + 0.3) * L, y + Math.sin(a + 0.3) * L * 0.32); } ctx.stroke(); }
        else if (m[0] === 4) { const [, x, y, r, u, c, wd] = m; for (let k = 0; k < 2; k++) { const rr = r * (1.6 + 4.2 * u) * (1 - 0.3 * k); ctx.globalAlpha = A * 0.5 * (1 - u) * (1 - 0.4 * k); ctx.drawImage(glowSprite(`rgb(${c})`), x - rr + wd * 160 * u + k * r * 1.2, y - rr * 0.85 - r * 2.2 * u - k * r, rr * 2, rr * 1.5); } }
    }
    for (const m of over) {
        if (m[0] === 0) HL.drawStone(ctx, [m[1], m[2]], m[3], m[4], m[5], m[6], m[7], A, fl);
        else if (m[0] === 1) { if (m[4] <= 0.02) continue; ctx.globalAlpha = A * m[4]; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowSprite('#e8f0ff'), m[1] - m[3] / 2, m[2] - m[3] / 2, m[3], m[3]); ctx.globalCompositeOperation = 'source-over'; }
        else if (m[0] === 2) { const [, x, y, cr, sp, v, a] = m; ctx.globalAlpha = A * a; ctx.save(); ctx.translate(x, y); ctx.rotate(sp); ctx.scale(1, 0.62); ctx.drawImage(HL.stone(v), -cr * HL.SK / 2, -cr * HL.SK / 2, cr * HL.SK, cr * HL.SK); ctx.restore(); }
        else if (m[0] === 3) HL.groundStone(ctx, m[1], m[2], m[3], m[4], m[5], A * m[6], m[7]);
    }
    ctx.restore(); ctx.globalAlpha = 1;
};
// the white stones that pile up and stay: each appears at its own time between t0 and t1 (pos(j) -> [x, y, z])
HL.pile = function (ctx, t, t0, t1, m, seed, pos, o = {}) {
    if (t < t0) return;
    for (let j = 0; j < m; j++) {
        const ta = lerp(t0, t1, Math.pow(hash(j * 2.71 + seed), o.pow ?? 0.8)); if (t < ta) continue;
        const [x, y, z] = pos(j); if (o.skip && o.skip(x, y)) continue; const rad = (o.r ? o.r(z) : lerp(1.6, 8, z)) * (0.55 + 0.7 * hash(j * 5.3 + seed)), u = Math.min(1, (t - ta) / 0.12);
        HL.groundStone(ctx, x, y, rad * (0.6 + 0.4 * u), Math.floor(hash(j * 9.1 + seed) * 10), 0, (o.a ?? 1));
    }
};
// hail lying on a surface and building up over the sequence: three cached densities (scattered, gathering, a white
// crust between the stones) cross-faded by k 0..1. Stones grow from r0 (top edge, far) to r1 (bottom edge, near).
// o: m stones, r0, r1, seed; clip(ctx) optional path for the surface
HL.carpetTex = (key, w, h, lev, o) => W4.cache('HL_cp' + key + lev, w, h, (x) => {
    const r = rngFrom((o.seed || 1) * 7 + lev * 31), m = Math.round((o.m || 200) * [0.4, 0.75, 1.3][lev]);
    if (lev === 2) { x.fillStyle = lg(x, 0, 0, 0, h, [[0, 'rgba(222,230,244,0.16)'], [1, 'rgba(232,238,248,0.3)']]); x.fillRect(0, 0, w, h); }
    for (let j = 0; j < m; j++) {
        const u = Math.pow(r(), 0.8), px = r() * w, py = u * h, rad = lerp(o.r0 || 2, o.r1 || 8, u) * (0.45 + r() * 0.8);
        x.fillStyle = 'rgba(24,26,44,0.38)'; x.beginPath(); x.ellipse(px + rad * 0.35, py + rad * 0.2, rad * 1.1, rad * 0.45, 0, 0, TAU); x.fill();
        x.fillStyle = r() < 0.5 ? '#e4ecf6' : '#cfdcec'; x.beginPath(); x.ellipse(px, py - rad * 0.2, rad, rad * 0.66, (r() - 0.5) * 0.6, 0, TAU); x.fill();
        x.strokeStyle = 'rgba(40,50,76,0.55)'; x.lineWidth = Math.max(0.7, rad * 0.18); x.stroke();
        x.fillStyle = 'rgba(255,255,255,0.95)'; x.beginPath(); x.ellipse(px - rad * 0.3, py - rad * 0.45, rad * 0.32, rad * 0.18, -0.5, 0, TAU); x.fill();
    }
});
HL.carpet = function (ctx, key, x, y, w, h, k, o = {}) {
    if (k <= 0.005) return;
    ctx.save(); if (o.clip) { ctx.beginPath(); o.clip(ctx); ctx.clip(); }
    for (let lev = 0; lev < 3; lev++) { const a = clamp(k * 3 - lev); if (a <= 0) break; ctx.globalAlpha = a * (o.a ?? 1); ctx.drawImage(HL.carpetTex(key, w, h, lev, o), x, y); }
    ctx.restore();
};
// huge stones crossing the lens, out of focus, in 2-4 frames: a few per second, seeded on time slots
// o: t0, P (slot), dens, r0, r1, x0, x1, wind, fl, seed
HL.near = function (ctx, t, o) {
    const P = o.P || 0.24, seed = o.seed || 1, c0 = Math.floor((t - o.t0) / P), wind = o.wind ?? 0.32;
    for (let c = c0 - 1; c <= c0; c++) {
        if (c < 0) continue; const h = k => hash(c * 5.71 + seed * 2.3 + k * 1.13);
        if (h(0) > (o.dens ?? 0.8)) continue;
        const ts = o.t0 + c * P + h(1) * P * 0.7, d = t - ts, dur = (2 + 2 * h(2)) / 60; if (d < 0 || d > dur) continue;
        const u = d / dur, rad = lerp(o.r0 || 46, o.r1 || 96, h(3)), yA = -rad * 2 - 300, yB = H + rad * 2, y = lerp(yA, yB, u), x = lerp(o.x0 ?? -60, o.x1 ?? W + 60, h(4)) + wind * (y - H * 0.5);
        HL.drawStone(ctx, [x, y], P4.nrm([wind, 1]), Math.min(1100, (yB - yA) / dur / 60), rad, h(5) * 6 + u * 3, Math.floor(h(6) * 10), 0.88, o.fl || 0, true);
    }
};
// far hail: grey curtains hanging from the cloud base, sweeping downwind; inside each, short bright streaks of ice
HL.veilTile = () => W4.cache('HL_veilT', 256, 512, (x) => {
    const r = rngFrom(79); x.lineCap = 'round';
    for (let i = 0; i < 230; i++) { const px = r() * 256, py = r() * 512, L = 7 + r() * 15; x.strokeStyle = `rgba(238,244,255,${0.35 + r() * 0.55})`; x.lineWidth = 1.1 + r() * 1.5;
        for (const dy of [0, -512, 512]) { x.beginPath(); x.moveTo(px, py + dy); x.lineTo(px, py + dy + L); x.stroke(); } }
});
HL.veils = function (ctx, t, yTop, yBot, a, seed, o = {}) {
    const n = o.n || 9, wind = o.wind ?? 0.32, c = o.c || '170,176,200', tile = HL.veilTile(), sc = o.s || 0.7, lean = wind * (yBot - yTop);
    ctx.save();
    for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n, span = W + 700, x = -350 + ((lerp(0, span, u) + noise1(t * 0.3 + i * 3.1, seed) * 60 + t * (o.drift ?? 90) + hash(i * 5.1 + seed) * 120) % span + span) % span - 0;
        const w = 80 + 140 * hash(i * 2.3 + seed), k = a * (0.5 + 0.5 * (0.5 + 0.5 * noise1(t * 0.9 + i * 1.7, seed + 2)));
        if (k <= 0.02) continue;
        const yt = yTop + 40 * hash(i * 1.9 + seed), path = new Path2D();
        path.moveTo(x - w * 0.5, yt); path.lineTo(x + w * 0.5, yt); path.lineTo(x + w * 0.8 + lean, yBot); path.lineTo(x - w * 0.8 + lean, yBot); path.closePath();
        const g = ctx.createLinearGradient(0, yt, 0, yBot); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(0.3, `rgba(${c},${k})`); g.addColorStop(1, `rgba(${c},${k * 0.75})`);
        ctx.fillStyle = g; ctx.fill(path);
        if (o.streaks !== false) {
            ctx.save(); ctx.clip(path); ctx.globalAlpha = clamp(k * 1.5);
            const ts = 512 * sc, oy = (t * (o.v || 2300) + i * 97) % ts; ctx.transform(1, 0, wind, 1, -wind * yt, 0);
            for (let yy = yt - ts + oy; yy < yBot; yy += ts) for (let xx = x - w - wind * (yBot - yt) * 0 - ts * 0.5; xx < x + w + ts * 0.5; xx += 256 * sc) ctx.drawImage(tile, xx, yy, 256 * sc, ts);
            ctx.restore();
        }
    }
    ctx.restore();
};

// ================================================================ lightning
// one strike's light: a 2-3 frame white exposure (it starts 12 ms before the hit), then the re-strokes: decaying
// flickers at +0.1, +0.2 and +0.33 s, each at least one full frame. 0..1
HL.strike = (t, t0) => {
    const d = t - t0 + 0.012; if (d < 0 || d > 0.46) return 0;
    let v = d < 0.036 ? 1 : Math.exp(-(d - 0.036) / 0.026);
    for (const [c, a] of [[0.105, 0.74], [0.2, 0.5], [0.33, 0.3]]) { const e = Math.abs(d - c); if (e < 0.05) v = Math.max(v, a * (e < 0.011 ? 1 : Math.exp(-(e - 0.011) / 0.011))); }
    return v;
};
HL.flashAt = (list, t) => { let f = 0; for (const e of list) f = Math.max(f, HL.strike(t, e.t) * (e.k ?? 1)); return f; };
// a strike: the main channel and its branches with a bloom along it, the cloud base lit around its root, a ground
// flash at its foot. list entries: { t, a: [x, y], b: [x, y], seed, k, w (width) }
HL.bolt = function (ctx, e, t, key) {
    const a = Math.min(1, HL.strike(t, e.t) * (e.k ?? 1)); if (a <= 0.01) return;
    const segs = ST4.boltGeo('HL_' + key + e.seed, e.a, e.b, e.seed, { branches: e.branches ?? 6, disp: 0.4 }), w = e.w || 1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const main = segs[0].pts; for (let i = 0; i < main.length; i += 5) { const p = main[i]; ctx.globalAlpha = 0.26 * a; ctx.drawImage(glowSprite('#9aa8ff'), p[0] - 110 * w, p[1] - 110 * w, 220 * w, 220 * w); }
    ctx.globalAlpha = 0.6 * a; ctx.drawImage(glowSprite('#c8d0ff'), e.a[0] - 420, e.a[1] - 280, 840, 560);
    if (!e.noFoot) { ctx.globalAlpha = 0.9 * a; ctx.drawImage(glowSprite('#eef0ff'), e.b[0] - 200 * w, e.b[1] - 130 * w, 400 * w, 260 * w); }
    ctx.restore();
    ST4.bolt(ctx, segs, a, w * 1.15);
};
// the light a strike throws on the world (screen, after the grade): a cold wash, strongest near the channel
HL.flashWash = function (ctx, list, t, o = {}) {
    for (const e of list) {
        const a = Math.min(1.2, HL.strike(t, e.t) * (e.k ?? 1)); if (a <= 0.01) continue;
        const cx = e.wx ?? e.b[0], cy = e.wy ?? (e.a[1] + e.b[1]) / 2, R = o.R || 1500, k = o.k ?? 1;
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = rg(ctx, cx, cy, 0, R, [[0, `rgba(196,206,255,${0.36 * a * k})`], [0.5, `rgba(150,162,232,${0.17 * a * k})`], [1, `rgba(120,130,210,${0.05 * a * k})`]]); ctx.fillRect(0, 0, W, H);
        ctx.restore();
    }
};

// ================================================================ fire
// one burning tuft: 1-3 tongues (by size), each built of layers from the outside in: a dark-red envelope whose tips go
// to smoke, an orange body, a yellow core (additive) and a white-hot root at the base. Outlines sway with noise (more at
// the tip), lean downwind, and change every frame (a seeded per-frame jitter); licks tear off the tips and rise.
HL.flame = function (ctx, x, y, w, h, t, seed, k = 1, wind = 0.35) {
    if (k <= 0.02 || h < 2) return;
    const fr = Math.floor(t * 60), jit = hash(fr * 0.731 + seed * 1.93) - 0.5;
    const fl = 1 + 0.2 * noise1(t * 7 + seed * 3) + 0.1 * noise1(t * 17 + seed) + 0.12 * jit;
    h *= k * fl; w *= 0.55 + 0.45 * Math.min(1, k);
    const nt = h > 90 ? 3 : h > 34 ? 2 : 1, T = [];
    for (let j = 0; j < nt; j++) { const sj = seed + j * 7.7, mid = j === (nt - 1) >> 1;
        T.push([x + (nt > 1 ? (j - (nt - 1) / 2) * w * 0.34 : 0) + noise1(t * 3 + sj) * w * 0.08, h * (mid ? 1 : 0.5 + 0.3 * (0.5 + 0.5 * noise1(t * 5 + sj, 2)) + 0.1 * (hash(fr * 0.37 + sj) - 0.5)), w * (nt > 1 ? 0.6 : 1), sj]); }
    const tongue = (x0, hh0, ww, sc, cA, cB, al, off, mode) => {
        const N = 11, L = [], R = [], hh = hh0 * sc;
        for (let i = 0; i <= N; i++) {
            const u = i / N, half = ww * sc * 0.5 * Math.pow(1 - u, 0.75) * Math.min(1, 0.42 + u * 3.6);
            const sway = noise1(t * 2.8 - u * 2.4 + off) * ww * 0.45 * Math.pow(u, 1.2) + wind * Math.pow(u, 1.5) * hh * 0.6;
            const wob = noise1(t * 9 - u * 6 + off * 2) * ww * 0.16 * u + jit * ww * 0.1 * u * u;
            L.push([x0 + sway - half + wob, y - u * hh]); R.push([x0 + sway + half + wob, y - u * hh]);
        }
        const g = ctx.createLinearGradient(0, y, 0, y - hh); g.addColorStop(0, col(cA, al)); g.addColorStop(0.55, col(cB, al * 0.85)); g.addColorStop(1, col(cB, 0));
        ctx.globalCompositeOperation = mode; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1] + 3);
        for (let i = 1; i <= N; i++) ctx.lineTo(L[i][0], L[i][1]);
        for (let i = N; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
        ctx.closePath(); ctx.fill();
    };
    ctx.save();
    for (const [x0, hj, wj, sj] of T) tongue(x0, hj, wj, 1.0, '#b8280a', '#6a1006', 0.88, sj, 'source-over');
    for (const [x0, hj, wj, sj] of T) tongue(x0, hj, wj, 0.78, '#ff6a16', '#ff8a28', 0.85, sj + 4.1, 'source-over');
    for (const [x0, hj, wj, sj] of T) tongue(x0, hj, wj, 0.5, '#ffd860', '#ffb03c', 0.8, sj + 8.3, 'lighter');
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.9; ctx.fillStyle = '#fff6dc';
    ctx.beginPath(); ctx.ellipse(x + wind * h * 0.02, y - h * 0.05, w * 0.3, Math.max(2, h * 0.07), 0, 0, TAU); ctx.fill();
    if (h > 40) { ctx.globalAlpha = 0.5; ctx.drawImage(glowSprite('#ffc070'), x - w * 0.9, y - h * 0.35, w * 1.8, h * 0.5); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    for (let j = 0; j < 2; j++) {   // licks that tear off the tip and rise, darkening to smoke
        const c = (t * 2.3 + hash(j * 3.1 + seed)) % 1, ly = y - h * (0.8 + c * 0.6), lx = x + wind * h * (0.5 + c * 0.7) + noise1(t * 3 + j + seed) * w * 0.3, s = w * 0.2 * (1 - c);
        ctx.fillStyle = `rgba(255,${100 + 90 * (1 - c)},34,${0.65 * (1 - c)})`; ctx.beginPath(); ctx.ellipse(lx, ly, s * 0.6, s * 1.5, wind * 0.8, 0, TAU); ctx.fill();
    }
    ctx.restore();
};
// soft smoke puffs from a point: rising, leaning downwind, swelling and thinning; warm underside near a fire
HL.smoke = function (ctx, x, y, t, seed, o = {}) {
    const n = o.n || 10, rise = o.rise || 520, drift = o.drift || 420, R = o.r || 60, a0 = o.a ?? 0.5, rate = o.rate || 0.5, c = o.c || '#2e2628';
    for (let i = 0; i < n; i++) {
        const age = (t - (o.t0 ?? -99)) * rate - i / n; if (age < 0) continue;
        const cc = (age % 1 + 1) % 1, px = x + drift * Math.pow(cc, 1.25) + noise1(cc * 3 + i + seed) * 40, py = y - rise * cc, r = R * (0.5 + cc * 1.8), a = a0 * Math.sin(Math.PI * Math.min(1, cc * 1.25)) * (1 - cc * 0.6);
        ctx.globalAlpha = clamp(a); ctx.drawImage(glowSprite(c), px - r, py - r, r * 2, r * 2);
        if (o.fire && cc < 0.45) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.34 * (1 - cc / 0.45) * a0 * o.fire; ctx.drawImage(glowSprite('#ff6a20'), px - r * 0.8, py - r * 0.4, r * 1.6, r * 1.6); ctx.globalCompositeOperation = 'source-over'; }
    }
    ctx.globalAlpha = 1;
};
// sparks blown downwind from a burning point
HL.sparks = function (ctx, x, y, t, seed, k, o = {}) {
    if (k <= 0.02) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (o.n || 8); i++) {
        const hh = m => hash(i * 6.1 + m * 1.9 + seed), life = 0.6 + hh(1) * 0.9, c = ((t + hh(2) * 9) % life) / life;
        const px = x + (o.wind ?? 0.35) * (o.drift || 420) * c + Math.sin(t * 6 + i) * 8 * (o.s || 1), py = y - (o.rise || 300) * c * (0.5 + hh(4) * 0.7);
        const a = k * (1 - c) * (0.55 + 0.45 * Math.sin(t * 31 + i * 7)), r = (1 + hh(5) * 1.8) * (o.s || 1);
        ctx.fillStyle = `rgba(255,${160 + 70 * hh(6)},80,${clamp(a)})`; ctx.beginPath(); ctx.ellipse(px, py, r * 1.8, r * 0.8, 0.3, 0, TAU); ctx.fill();
    }
    ctx.restore();
};
// a ball of fire falling with the hail (Exodus 9:24): a white-hot head, a flame tail streaming back, sparks
HL.fireball = function (ctx, t, e) {
    const d = t - e.t0, T = e.T || 0.5; if (d < 0 || d > T) return;
    const u = d / T, p = [lerp(e.a[0], e.b[0], u), lerp(e.a[1], e.b[1], u)], dir = P4.nrm(P4.sub(e.b, e.a)), s = e.s || 1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 12; k++) { const q = P4.sub(p, P4.mul(dir, k * 26 * s)), r = (40 - k * 3) * s + noise1(t * 20 + k) * 5 * s; ctx.globalAlpha = (1 - k / 12) * 0.6; ctx.drawImage(glowSprite(k < 2 ? '#fff0c0' : k < 5 ? '#ffa040' : '#e04a14'), q[0] - r, q[1] - r, r * 2, r * 2); }
    ctx.globalAlpha = 0.95; ctx.drawImage(glowSprite('#ffffff'), p[0] - 16 * s, p[1] - 16 * s, 32 * s, 32 * s);
    ctx.restore();
    HL.sparks(ctx, p[0], p[1], t, e.seed || 3, 1, { n: 8, rise: 80, drift: -160, s });
};
// where a fireball lands: a burst of flame, a ring of sparks
HL.fireLand = function (ctx, t, e, o = {}) {
    const d = t - (e.t0 + (e.T || 0.5)); if (d < 0 || d > 0.7) return;
    const k = Math.exp(-d / 0.14), s = e.s || 1, p = e.b;
    glow(ctx, p[0], p[1] - 20 * s, 280 * s * (0.6 + d), '#ffb050', 0.8 * k);
    HL.flame(ctx, p[0], p[1], 100 * s, 280 * s * (0.4 + 0.6 * clamp(d / 0.12)), t, (e.seed || 5) * 3, 1.1 - 0.4 * clamp(d / 0.7), 0.4);
    HL.sparks(ctx, p[0], p[1], t, e.seed || 5, k, { n: 16, rise: 280 * s, drift: 320 * s, s });
};

// ================================================================ the gale
// what the wind carries: torn palm leaflets and barley blades spinning end over end, straw, and streaks of dust, all
// flying screen-left to screen-right. o: n, y0, y1, seed, s (scale), sp (px/s), a, dust (fraction of dust streaks)
HL.debris = function (ctx, t, o) {
    const n = o.n || 14, seed = o.seed || 1, sc = o.s || 1, A = o.a ?? 1;
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
        const h = k => hash(i * 4.13 + seed * 1.7 + k * 0.71), P = 0.8 + 0.9 * h(1), ph = (t / P + h(3)), c = Math.floor(ph), u = ph - c, hh = k => hash(i * 4.13 + c * 9.7 + seed + k * 0.37);
        const sp = (o.sp || 1900) * (0.6 + 0.7 * hh(2)) * sc, x = -140 + u * P * sp; if (x > W + 140) continue;
        const y = lerp(o.y0, o.y1, hh(1)) + Math.sin(u * 8 + i) * 36 * sc - 160 * u * sc * (hh(7) - 0.35), kind = hh(3), sz = (9 + 20 * hh(4)) * sc;
        if (kind < (o.dust ?? 0.25)) { ctx.globalAlpha = A * 0.35 * Math.sin(Math.PI * u); ctx.drawImage(glowSprite(o.dustC || '#b8a888'), x - sz * 5, y - sz * 0.5, sz * 10, sz); continue; }
        ctx.save(); ctx.translate(x, y); ctx.rotate(u * 22 * (hh(5) - 0.5) + hh(6) * 6); ctx.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(u * 15 + i)));
        ctx.globalAlpha = A;
        if (kind < 0.75) { ctx.fillStyle = ['#5a7034', '#7a8a3c', '#a89850', '#4a6030'][Math.floor(hh(8) * 4)]; ctx.beginPath(); ctx.moveTo(-sz, 0); ctx.quadraticCurveTo(0, -sz * 0.34, sz, 0); ctx.quadraticCurveTo(0, sz * 0.26, -sz, 0); ctx.fill(); ctx.strokeStyle = 'rgba(30,30,16,0.5)'; ctx.lineWidth = 1; ctx.stroke(); }
        else { ctx.strokeStyle = '#c8b070'; ctx.lineWidth = 1.6 * sc; ctx.beginPath(); ctx.moveTo(-sz, 0); ctx.lineTo(sz, 0); ctx.stroke(); }
        ctx.restore();
    }
    ctx.restore(); ctx.globalAlpha = 1;
};

// ================================================================ the storm palm
// W4.palm's tree in a gale: the trunk bows downwind, every frond streams toward the lee and thrashes; fronds listed in
// o.torn are gone after o.tearT (the caller draws them flying). o: storm 0..1, L (W4.light)
HL.palm = function (ctx, x, y, s, seed, t, o = {}) {
    const r = rngFrom(seed * 31 + 7), Hh = 560 * (0.82 + r() * 0.36), st = o.storm ?? 1, gust = HL.wind(t + seed) / 0.3;
    const Lw = o.L || W4.light([-0.6, 0.8], 'rgba(255,226,170,0.35)', 'rgba(40,24,40,0.5)');
    const bowT = st * (0.16 + 0.07 * gust + 0.03 * Math.sin(t * 5.3 + seed)) + (o.lean || 0);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const J = []; for (let i = 0; i <= 8; i++) { const u = i / 8; J.push([Math.sin(bowT) * Hh * u * u * 0.9 + (r() - 0.5) * 6 * u, -Hh * u * (1 - 0.08 * st * u * u)]); }
    const tp = P4.limb(J, (u) => lerp(20, 13, u) + (u < 0.06 ? (0.06 - u) * 160 : 0), { n: 40 });
    P4.paint(ctx, [-140, -Hh - 40, 160 + Hh * 0.5, 30], [tp], o.trunk || '#7a6248', W4.look(Lw, { tex: 'wood', texA: 0.35, texS: 0.5, core: 0.7, coreBlur: 10, hi: 0.3 }), a => {
        a.strokeStyle = 'rgba(40,24,14,0.45)'; a.lineWidth = 2.2;
        for (let i = 1; i < 34; i++) { const u = i / 34, k = Math.min(7, Math.floor(u * 8)), f = u * 8 - k, p = P4.v(J[k], J[k + 1], f), d = P4.nrm(P4.sub(J[k + 1], J[k])), n = P4.perp(d), wd = lerp(21, 14, u);
            a.beginPath(); a.moveTo(p[0] - n[0] * wd, p[1] - n[1] * wd); a.quadraticCurveTo(p[0] + d[0] * 5, p[1] + d[1] * 5, p[0] + n[0] * wd, p[1] + n[1] * wd); a.stroke(); }
    });
    const cx = J[8][0], cy = J[8][1], paths = [], spines = [];
    for (let i = 0; i < 15; i++) {
        let a0 = -Math.PI + (i + 0.5) / 15 * Math.PI + (r() - 0.5) * 0.25 + (i % 2 ? 0.12 : 0);
        const L = 190 * (0.75 + r() * 0.45) * (Math.abs(Math.cos(a0)) * 0.35 + 0.75), ph = r() * 9, dr = r();
        if (o.torn && o.torn.includes(i) && t > (o.tearT ?? -1)) continue;
        // stream toward the lee (a little below horizontal, to +x); windward fronds flip over the crown
        const lee = 0.28 + 0.1 * Math.sin(t * 3 + ph), k = st * (0.55 + 0.3 * gust) * (0.7 + 0.3 * Math.abs(Math.cos(a0)));
        const whip = st * (0.16 * Math.sin(t * 11 + ph) + 0.08 * Math.sin(t * 19 + ph * 2));
        a0 = lerp(a0, lee, clamp(k)) + whip;
        const d0 = [Math.cos(a0), Math.sin(a0)], droop = (0.9 + dr * 0.6) * (1 - 0.6 * st);
        const pts = []; for (let q = 0; q <= 10; q++) { const u = q / 10; pts.push([cx + d0[0] * L * u + st * 40 * u * u, cy + d0[1] * L * u + droop * 90 * u * u]); }
        spines.push(pts);
        const P = new Path2D();
        for (let q = 1; q < 10; q++) {
            const p = pts[q], qq = pts[q + 1], d = P4.nrm(P4.sub(qq, p)), nn = P4.perp(d), ll = 46 * Math.sin((q / 10) * Math.PI * 0.9 + 0.2) * (0.8 + 0.2 * Math.sin(q * 3.1 + i * 7));
            const flut = Math.sin(t * 23 + q * 1.3 + ph) * 0.35 * st;
            for (const sd of [-1, 1]) {
                const tip = P4.add(p, P4.add(P4.mul(nn, sd * ll * (0.55 + 0.25 * flut * sd)), P4.mul(d, ll * 0.8 + 12)));
                P.moveTo(p[0], p[1]); P.quadraticCurveTo((p[0] + tip[0]) / 2 + nn[0] * sd * 5, (p[1] + tip[1]) / 2, tip[0], tip[1] + ll * 0.15); P.lineTo(p[0] + d[0] * 8, p[1] + d[1] * 8); P.closePath();
            }
        }
        paths.push(P); paths.push(P4.limb(pts, u => lerp(4, 1.2, u), { n: 16 }));
    }
    P4.paint(ctx, [cx - 360, cy - 280, cx + 380, cy + 300], paths, o.frond || '#56703a', W4.look(Lw, { core: 0.65, coreBlur: 14, hi: 0.4, hiBlur: 6, inkW: 1, tex: 'linen', texA: 0.15, form: 0.8 }), a => {
        a.globalAlpha = 0.5; a.fillStyle = o.frondDry || '#a89a50'; for (let i = 0; i < 3; i++) if (paths[i * 2]) a.fill(paths[i * 2]);
        a.globalAlpha = 1; a.strokeStyle = 'rgba(230,236,170,0.3)'; a.lineWidth = 1.6; for (const sp of spines) { a.beginPath(); P4.cr(a, sp, false, 0.5); a.stroke(); }
    });
    P4.paint(ctx, [cx - 50, cy - 40, cx + 50, cy + 50], [P4.path([[cx - 22, cy + 6], [cx - 12, cy - 16], [cx + 12, cy - 16], [cx + 22, cy + 6], [cx + 8, cy + 26], [cx - 8, cy + 26]])], '#6a5232', W4.look(Lw, { tex: 'wood', texA: 0.4 }));
    ctx.restore();
    return [x + cx * s, y + cy * s];
};
// a torn frond tumbling away downwind (from the crown at c, from time t0)
HL.flyingFrond = function (ctx, t, t0, c, s, seed) {
    const u = t - t0; if (u < 0 || u > 2.5) return;
    QT.frond(ctx, c[0] + u * 900 * s + Math.sin(u * 7) * 20, c[1] - u * 260 * s + u * u * 220 * s, 0.9 * s, -0.4 + u * 6.5 + seed, t, '#56703a');
};

// ================================================================ barley in the storm
// one row of stalks at ground line y: each stalk bends with the travelling gusts, is beaten flat by the hail (flat),
// and burns when the fire reaches it: catches (it glows, a tongue of flame rises), chars, curls and falls.
// o: x0, x1, n, h (stalk height px), k (thickness / scale), seed, wind(t), flat(x) 0..1, ign(x) -> ignition time or
// null, c0 (ear), c1 (stalk), flames / embers (arrays collecting jobs drawn later in depth order)
HL.row = function (ctx, t, y0, o) {
    const r = rngFrom(o.seed), n = o.n, K = o.k || 1, c0 = o.c0 || '#d2b866', c1 = o.c1 || '#8a8a3c', wind = o.wind ? o.wind(t) : 0.3;
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
        const x = lerp(o.x0, o.x1, (i + r()) / n), hh = o.h * (0.75 + r() * 0.4), ph = r() * 6, shade_ = r(), fr = r(), y = y0 + (r() - 0.5) * (o.yj || 0);
        const gust = 0.5 + 0.5 * Math.sin(x * 0.009 - t * 5.2 + ph * 0.3) * (0.7 + 0.3 * Math.sin(x * 0.0031 - t * 2.1));
        let bend = (0.35 + 0.7 * gust) * wind / 0.3 * 0.55 + 0.08 * Math.sin(t * 13 + ph);
        const fl = o.flat ? o.flat(x, fr) : 0; bend = lerp(bend, 1.2 + 0.25 * fr, fl);
        const ti = o.ign ? o.ign(x, fr) : null, age = ti == null ? -1 : t - ti;
        let hk = 1, burnt = 0, glowK = 0;
        if (age >= 0) { glowK = clamp(1 - Math.abs(age - 0.25) / 0.4); burnt = clamp((age - 0.12) / 0.45); hk = 1 - 0.6 * clamp((age - 0.4) / 0.8); bend = lerp(bend, 1.45, clamp((age - 0.55) / 0.9)); }
        const L = hh * hk, tip = [x + Math.sin(bend) * L, y - Math.cos(bend) * L], mid = [x + Math.sin(bend) * L * 0.3, y - Math.cos(bend * 0.6) * L * 0.55];
        ctx.strokeStyle = burnt > 0 ? col(mix(mix(c1, c0, shade_ * 0.5), '#1a120e', burnt)) : col(mix(c1, c0, shade_ * 0.5)); ctx.lineWidth = 1.7 * K;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(mid[0], mid[1], tip[0], tip[1]); ctx.stroke();
        if (hk > 0.55) {   // the ear with its awns
            const ea = Math.atan2(tip[1] - mid[1], tip[0] - mid[0]), eL = 17 * K;
            ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(ea);
            ctx.fillStyle = burnt > 0 ? col(mix(c0, '#20140e', burnt)) : col(mix(c0, '#fff0b0', shade_ * 0.25)); ctx.beginPath(); ctx.ellipse(eL * 0.5, 0, eL * 0.62, 3.8 * K, 0, 0, TAU); ctx.fill();
            ctx.strokeStyle = burnt > 0 ? 'rgba(40,24,16,0.5)' : 'rgba(244,226,160,0.75)'; ctx.lineWidth = 0.8 * K; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(k * eL * 0.24, -2 * K); ctx.lineTo(k * eL * 0.24 + eL * 0.95, -6 * K - k * K); ctx.stroke(); }
            ctx.restore();
        }
        if (glowK > 0.02) {   // the stalk glowing as it catches
            ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,${120 + 80 * glowK},40,${0.8 * glowK})`; ctx.lineWidth = 2.6 * K;
            ctx.beginPath(); ctx.moveTo(mid[0], mid[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
            if (o.flames && i % (o.flameEvery || 3) === 0) o.flames.push({ x: (mid[0] + tip[0]) / 2, y: y - L * 0.1, w: 26 * K * (0.8 + fr * 0.5), h: hh * (0.9 + 0.7 * fr), k: glowK, seed: o.seed * 13 + i });
        }
        if (o.embers && age > 0.3 && age < 3 && i % 2 === 0) o.embers.push([x, y - 2, clamp(1 - (age - 0.3) / 2.7)]);
    }
    ctx.restore();
};
// a fire's light on everything around it, painted at quarter resolution and screened on top (one cheap pass)
// jobs: [x, y, r, k, colour]
HL.light = function (ctx, jobs, a = 1) {
    if (!jobs.length) return;
    const c = pooled('HL_light', W / 4, H / 4), x = c.getContext('2d');
    x.globalCompositeOperation = 'lighten';   // the brightest light wins where pools overlap: no runaway to white
    for (const [px, py, r, k, colr] of jobs) { if (k <= 0.01) continue; x.globalAlpha = clamp(k); x.drawImage(glowSprite(colr || '#ff7a2a'), px / 4 - r / 4, py / 4 - r / 4, r / 2, r / 2); }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a; ctx.drawImage(c, 0, 0, W / 4, H / 4, 0, 0, W, H); ctx.restore();
};
// glowing embers on burnt ground
HL.embers = function (ctx, list, t) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < list.length; i++) { const [x, y, k] = list[i], f = k * (0.5 + 0.5 * Math.sin(t * 9 + i * 2.3)); if (f < 0.03) continue; ctx.fillStyle = `rgba(255,${90 + 80 * f},30,${0.8 * f})`; ctx.beginPath(); ctx.ellipse(x, y, 3 + 3 * f, 1.6 + f, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
};

// ================================================================ shared shot helpers
HL.hex = c => '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
// the light of the moment: which side the strongest strike is on, how bright; one light for people and paint
HL.lightOf = function (list, t, o = {}) {
    let best = null, f = 0;
    for (const e of list) { const a = HL.strike(t, e.t) * (e.k ?? 1); if (a > f) { f = a; best = e; } }
    // after a strike, the light keeps its side (the eye remembers it) and fades back to the storm's grey
    let side = o.side0 ?? -0.6; for (const e of list) if (t >= e.t - 0.005 && e.side) side = e.side * 0.75;
    if (best && best.side) side = best.side * 0.75;
    const fl = clamp(f);
    const LT = QT.lit(side, HL.hex(mix(o.key0 || '#7a80a2', '#f4f6ff', fl)), o.amb || '#1c2036', HL.hex(mix(o.rim0 || '#9aa6d0', '#ffffff', fl)), { rimK: 0.3 + 0.7 * fl, rimA: 0.25 + 0.55 * fl });
    return { LT, fl, side };
};
// the storm sky: gradient, the high deck and the low rolling deck, both lit from inside by the strikes
HL.sky = function (ctx, t, lt, list, o = {}) {
    ctx.fillStyle = lg(ctx, 0, o.y0 ?? -80, 0, o.y1 ?? 1100, [[0, '#3c405c'], [0.55, '#6a6e8a'], [1, '#9a98ac']]); ctx.fillRect(-200, o.y0 ?? -80, W + 400, (o.y1 ?? 1100) - (o.y0 ?? -80));
    const D = QT.stormDecks(), fls = list.map(e => ({ x: e.dx ?? e.a[0], y: e.dy ?? e.a[1] + 80, r: e.dr ?? 900, a: HL.strike(t, e.t) * (e.k ?? 1) }));
    ST4.litDeck(ctx, D.hi, (o.hx ?? -300) - lt * (o.hv ?? 40), o.hy ?? -60, fls, { k: 'HLh' });
    { const y0 = o.y0 ?? -80, y1 = o.y1 ?? 1100, at = y => { const u = clamp((y - y0) / (y1 - y0)); return u < 0.55 ? mix('#3c405c', '#6a6e8a', u / 0.55) : mix('#6a6e8a', '#9a98ac', (u - 0.55) / 0.45); };
      const yb = (o.hy ?? -60) + 760, ya = yb - 200; ctx.fillStyle = lg(ctx, 0, ya, 0, yb + 4, [[0, col(at(ya), 0)], [0.7, col(at(yb - 60), 0.8)], [1, col(at(yb), 1)]]); ctx.fillRect(-200, ya, W + 400, 204); }
    if (o.lo !== false) ST4.litDeck(ctx, D.lo, (o.lx ?? -350) - lt * (o.lv ?? 130), o.ly ?? 420, fls.map(f => Object.assign({}, f, { r: f.r * 0.8 })), { k: 'HLl' });
    // the exposure: for the 2-3 frames of a strike (and its flickers) the whole sky blows out to a cold white, so the land
    // and the people (drawn after it) stand against it as silhouettes
    if (o.blow !== false) for (const e of list) {
        const a = Math.min(1, HL.strike(t, e.t) * (e.k ?? 1)) * (o.blow ?? 1); if (a <= 0.01) continue;
        const y0 = o.y0 ?? -80, y1 = o.y1 ?? 1100, cx = e.dx ?? e.a[0], cy = (e.dy ?? e.a[1]) + 150;
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = rg(ctx, cx, cy, 0, 1700, [[0, `rgba(236,240,255,${0.95 * a})`], [0.35, `rgba(205,214,255,${0.78 * a})`], [1, `rgba(150,160,235,${0.45 * a})`]]); ctx.fillRect(-200, y0, W + 400, y1 - y0);
        ctx.restore();
    }
};
// planted-feet gait: d(t) = distance travelled (figure units) → foot targets, hip bob, arm swing phase.
// stride (figure units per full cycle), duty (stance fraction), lift; dir = +1 moving +x, -1 moving -x
HL.gait = function (d, o = {}) {
    const S = o.stride || 520, B = o.duty ?? 0.36, lift = o.lift ?? 90, dir = o.dir ?? -1, out = {};
    let bob = 0;
    for (const [k, off, sx] of [['legL', 0, -1], ['legR', 0.5, 1]]) {
        const ph = d / S + off, c = Math.floor(ph), u = ph - c;
        const Xp = cc => (cc + B / 2 - off) * S;
        let X, y = 0;
        if (u < B) { X = Xp(c); bob = Math.max(bob, Math.sin(Math.PI * u / B)); }
        else { const q = (u - B) / (1 - B); X = lerp(Xp(c), Xp(c + 1), smooth(q)); y = -Math.sin(Math.PI * q) * lift * (0.7 + 0.3 * Math.sin(Math.PI * q)); }
        out[k] = { f: [dir * (X - d) + sx * 14, y], bend: dir < 0 ? -1 : 1 };
        out[k + 'u'] = u;
    }
    out.bob = bob; out.sw = Math.sin(TAU * d / S);
    return out;
};

// a figure drawn LIVE (the same as HU.drawLive) with a hook that paints in figure space BEFORE the figure (cloth that
// streams behind the body) from the very pose that is drawn
HL.figure = function (ctx, x, y, s, P, poseFn, LT, t, o = {}) {
    const lv = Object.assign({ seed: (P.seed || 1) * 0.13, P }, o.live || {});
    const { pose, cloth } = LIVE.pose(poseFn, t, lv), wind = (o.wind || 0) + cloth * (o.clothK ?? 1);
    if (o.pre) { const K = HU.skel(P, HU.pose(pose), t); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); o.pre(ctx, K, pose, wind); ctx.restore(); }
    return HU.draw(ctx, x, y, s, P, pose, LT.Lt, t, Object.assign({ L: LT.L }, o, { wind }));
};
// a cloak torn by the gale: hung from the shoulders, its body streams downwind in travelling waves; drawn behind the
// figure (back) and its front edges over the chest (front). g = gust 0..1.5, len (figure units)
HL.galeCloak = function (c, K, P, LT, t, o = {}) {
    const D = K.D, at = K.at, g = o.g ?? 1, len = o.len || 560, ph = o.ph || 0, col0 = o.c || P.mantle || '#5a3a24';
    const sL = at(-(D.shX + 14 * D.k), D.shLy + 4 * D.k), sR = at(D.shX + 14 * D.k, D.shLy + 4 * D.k), hp = at(D.T[1][1] + 16, -20 * D.k);
    const wave = (u, k) => Math.sin(TAU * (u * 1.4 - t * (2.2 + 0.6 * g)) + ph + k) * (18 + 70 * u) * (0.6 + 0.4 * g) * u;
    const up = [], lo = [];
    for (let i = 0; i <= 10; i++) {
        const u = i / 10, L = len * (0.88 + 0.12 * g);
        up.push([sR[0] + u * L, sR[1] + u * L * 0.12 - 40 * Math.sin(u * Math.PI) * g + wave(u, 0)]);
        lo.push([lerp(hp[0] + 20, sR[0] + L * 0.94, u), lerp(hp[1] + 40, sR[1] + L * 0.42, u) + wave(u, 1.1) + 30 * Math.sin(u * Math.PI)]);
    }
    const tail = []; for (let k = 0; k <= 4; k++) { const u = k / 4, a = up[10], b = lo[10]; tail.push([lerp(a[0], b[0], u) + Math.sin(t * 17 + k * 2.1) * 16 * g - (k % 2) * 24, lerp(a[1], b[1], u)]); }
    const pts = [sL, at(0, D.neckLy + 8 * D.k)].concat(up).concat(tail.slice(1, 4)).concat(lo.slice().reverse()).concat([at(-D.T[1][1] - 10, -10 * D.k)]);
    const look = Object.assign(C5.lookFor(P, LT.Lt, LT.L), { tex: 'linen', texA: 0.35, hi: 0.18, form: 1, core: 0.9, coreBlur: 16, inkW: 1.3 });
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    P4.paint(c, [Math.min(...xs) - 30, Math.min(...ys) - 30, Math.max(...xs) + 30, Math.max(...ys) + 30], [P4.path(pts, true, 0.3)], shade(col0, 0.1), look, a => {
        // folds radiating from the shoulder along the wind; the lit crests of the waves
        a.lineCap = 'round';
        P4.soft(a, 5 * P4.dev(c).s, a => {
            for (const [u, w, al] of [[0.22, 14, 0.34], [0.47, 20, 0.28], [0.7, 12, 0.36], [0.86, 9, 0.3]]) { a.strokeStyle = `rgba(20,10,6,${al})`; a.lineWidth = w; a.beginPath(); for (let i = 1; i <= 10; i++) { const p = P4.v(up[i], lo[i], u + 0.06 * Math.sin(i * 0.9 + t * 3 + u * 9)); i === 1 ? a.moveTo(p[0], p[1]) : a.lineTo(p[0], p[1]); } a.stroke(); }
            for (const [u, w] of [[0.34, 12], [0.6, 10]]) { a.strokeStyle = 'rgba(255,232,200,0.2)'; a.lineWidth = w; a.beginPath(); for (let i = 2; i <= 10; i++) { const p = P4.v(up[i], lo[i], u + 0.05 * Math.sin(i * 1.1 - t * 3)); i === 2 ? a.moveTo(p[0], p[1]) : a.lineTo(p[0], p[1]); } a.stroke(); }
        });
        if (o.stripe) { a.strokeStyle = o.stripe; a.lineWidth = 12; a.beginPath(); for (let i = 0; i <= 10; i++) { const p = P4.v(up[i], lo[i], 0.9); i ? a.lineTo(p[0], p[1]) : a.moveTo(p[0], p[1]); } a.stroke(); }
    });
};
// the cloak's front edges: on the windward side pressed flat to the chest, on the lee side lifted and flapping
HL.galeCloakFront = function (c, K, P, LT, t, o = {}) {
    const D = K.D, at = K.at, g = o.g ?? 1, sw = 40 * g, col0 = o.c || P.mantle || '#5a3a24';
    const paths = [];
    for (const sd of [-1, 1]) {
        const s0 = at(sd * (D.shX - 4 * D.k), D.shLy + 14 * D.k), n0 = at(sd * D.neckW * 1.4, D.neckLy - 4 * D.k), ch = at(sd * D.T[5][1] * 0.72, 120 * D.k), hp = at(sd * (D.T[1][1] + 10), -10 * D.k);
        const lift = sd > 0 ? 1 : 0.25, fl = Math.sin(t * 13 + sd) * 14 * g * lift;
        const hem = [hp[0] + sd * 30 + sw * lift * 1.6 + fl, hp[1] - 20 - 40 * lift * g], hemI = [hp[0] - sd * 26 + sw * 0.5 * lift + fl * 0.5, hp[1] - 10];
        paths.push(P4.path([n0, s0, at(sd * (D.shX + 18 * D.k), D.shLy - 30 * D.k), [hp[0] + sd * 40 + sw * lift + fl, hp[1] - 60], hem, hemI, [ch[0] + sw * 0.2 * lift, ch[1] + 40], ch], true, 0.3));
    }
    const bx = [K.S.shL[0] - 140, K.S.shL[1] - 80, K.S.shR[0] + 220, 40];
    P4.paint(c, [Math.min(bx[0], bx[2] - 200), bx[1], Math.max(bx[2], bx[0] + 200), bx[3]], paths, col0, Object.assign(C5.lookFor(P, LT.Lt, LT.L), { tex: 'linen', texA: 0.3, hi: 0.12 }));
};
// a headcloth tail streaming from the back of the head
HL.clothTail = function (c, p, t, o = {}) {
    const L = o.len || 160, wd = o.w || 30, g = o.g ?? 1, pts = [], pts2 = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8, wv = Math.sin(TAU * (u * 1.5 - t * 3.2) + (o.ph || 0)) * 22 * u * g; pts.push([p[0] + u * L, p[1] + u * L * 0.25 + wv]); pts2.push([p[0] + u * L * 0.96, p[1] + wd * (1 - u * 0.5) + u * L * 0.3 + wv * 1.1]); }
    const path = P4.path(pts.concat(pts2.reverse()), true, 0.3);
    c.save(); c.fillStyle = o.c || '#cfc2a4'; c.fill(path); c.strokeStyle = 'rgba(40,24,16,0.6)'; c.lineWidth = 2; c.stroke(path);
    c.globalCompositeOperation = 'source-atop'; c.clip(path); c.fillStyle = 'rgba(30,24,40,0.3)'; c.fillRect(p[0], p[1] + wd * 0.4, L * 1.2, L); c.restore();
};

// ================================================================ H1 · Moses stretches out his staff (32.239-34.030)
HL.H1 = {
    B: [{ t: 32.2388, a: [330, -60], b: [70, 1338], seed: 701, k: 1.3, w: 1.6, branches: 8, side: -1, dx: 260, dy: 120, dr: 1100 },
        { t: 33.134, a: [860, -60], b: [1010, 1426], seed: 733, k: 1.15, w: 1.35, branches: 6, side: 1, dx: 900, dy: 120, dr: 1000 },
        { t: 33.582, a: [520, 60], b: [470, 330], seed: 757, k: 0.4, w: 0.5, branches: 3, noFoot: true, dx: 520, dy: 160, dr: 700 },
        { t: 33.84, a: [120, 140], b: [160, 520], seed: 761, k: 0.3, w: 0.4, branches: 2, noFoot: true, dx: 120, dy: 260, dr: 600 }],
    rockTop: x => x < 300 ? 1720 + (300 - x) * 0.9 : x < 440 ? lerp(1700, 1650, (x - 300) / 140) : x < 820 ? 1648 + Math.sin(x * 0.03) * 3 : x < 960 ? lerp(1650, 1696, (x - 820) / 140) : 1696 + (x - 960) * 0.5,
    P: Object.assign({}, C5.moses, { mantle: null }),
};
// the far plain under the storm: hills, a town and its pylon, palm groves, the strip fields, the river (cached)
HL.h1land = () => W4.cache('HL_h1land', W + 200, 700, (x) => {
    const Lw = W4.light([0.2, 1], 'rgba(220,224,255,0.25)', 'rgba(30,30,60,0.5)');
    x.translate(100, -1250);   // screen y 1250..1950
    x.fillStyle = '#6e7090'; x.beginPath(); x.moveTo(-100, 1340); for (let i = 0; i <= 24; i++) { const px = -100 + i * 55; x.lineTo(px, 1304 - 30 * (0.5 + 0.5 * Math.sin(i * 0.9 + 1)) - 14 * Math.sin(i * 2.3)); } x.lineTo(W + 100, 1340); x.fill();
    x.save(); x.fillStyle = '#5e5e7a'; for (let i = 0; i < 9; i++) { const bx = -60 + i * 46 + (i % 3) * 8, bh = 12 + (i * 23 % 20); x.fillRect(bx, 1336 - bh, 36 + (i % 2) * 10, bh + 4); } x.restore();
    W4.pylon(x, 300, 1338, 0.16, Lw, { c: '#8a86a0' });
    for (let i = 0; i < 16; i++) { const px = -80 + i * 82 + (i * 37 % 40); if (px > 360 && px < 860) continue; x.save(); x.globalAlpha = 0.9; W4.palm(x, px, 1340, 0.13 + (i % 3) * 0.02, 300 + i, 0, { L: Lw, noDates: true, frond: '#4a5a58', trunk: '#5a5866' }); x.restore(); }
    x.fillStyle = lg(x, 0, 1334, 0, 1950, [[0, '#8a8458'], [0.3, '#7a7046'], [1, '#5a4e34']]); x.fillRect(-100, 1334, W + 200, 620);
    const r = rngFrom(31);
    for (let i = 0; i < 26; i++) { const y0 = 1338 + Math.pow(i / 26, 1.7) * 600, y1 = 1338 + Math.pow((i + 1) / 26, 1.7) * 600; x.fillStyle = i % 3 === 0 ? 'rgba(190,160,80,0.5)' : i % 3 === 1 ? 'rgba(100,120,60,0.4)' : 'rgba(150,120,70,0.25)'; x.fillRect(-100, y0, W + 200, (y1 - y0) * (0.5 + r() * 0.5)); }
    x.strokeStyle = 'rgba(70,56,36,0.45)'; x.lineWidth = 1.5; for (let i = 0; i < 18; i++) { const px = -100 + i * 80; x.beginPath(); x.moveTo(lerp(px, 540, 0.9), 1338); x.lineTo(px + (px - 540) * 0.6, 1950); x.stroke(); }
    x.fillStyle = 'rgba(200,206,226,0.7)'; x.beginPath(); x.moveTo(560, 1352); x.quadraticCurveTo(820, 1340, W + 100, 1362); x.lineTo(W + 100, 1378); x.quadraticCurveTo(820, 1352, 560, 1356); x.fill();
    P4.texAtop(x, 'sand', 0.35, 'overlay', 1.1);
    W4.fade(x, -100, 1240, W + 200, 130, '#a6a8c4', 0.45);
});
// the outcrop Moses stands on: weathered sandstone with strata and cracks, lit from one side (two caches, cross-faded)
HL.h1rock = side => W4.cache('HL_h1rock' + side, W, 420, (x) => {
    x.translate(0, -1500);
    const Lw = W4.light([-side * 0.7, 0.7], 'rgba(230,236,255,0.4)', 'rgba(20,18,40,0.62)', { rim: 'rgba(240,244,255,0.8)', rimA: 0.7 });
    const top = []; for (let px = 200; px <= W + 40; px += 20) top.push([px, HL.H1.rockTop(px) - 4 + (hash(px * 0.37) - 0.5) * 6]);
    const pts = [[160, 1930]].concat(top).concat([[W + 40, 1930]]);
    P4.paint(x, [120, 1560, W + 60, 1940], [P4.poly(pts)], '#8e7658', W4.look(Lw, { tex: 'plaster', texA: 0.55, texS: 1.4, core: 0.8, coreBlur: 30, hi: 0.4, hiBlur: 10, occ: 0.4, inkW: 1.6 }), a => {
        const r = rngFrom(51);
        a.strokeStyle = 'rgba(60,40,28,0.35)'; a.lineWidth = 2;
        for (let i = 0; i < 9; i++) { const y = 1680 + i * 28 + r() * 10; a.beginPath(); a.moveTo(180, y + 40); for (let px = 180; px < W + 40; px += 40) a.lineTo(px, y + Math.sin(px * 0.01 + i) * 6 - (px - 600) * 0.02 * (i % 2 ? 1 : -1)); a.stroke(); }
        a.strokeStyle = 'rgba(40,26,18,0.55)'; a.lineWidth = 2.5;
        for (let i = 0; i < 10; i++) { let px = 260 + r() * 780, py = 1660 + r() * 40; a.beginPath(); a.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - 0.5) * 40; py += 30 + r() * 40; a.lineTo(px, py); } a.stroke(); }
        a.fillStyle = 'rgba(255,240,210,0.18)'; for (let i = 0; i < 6; i++) { const px = 300 + r() * 700, py = 1700 + r() * 180; a.beginPath(); a.ellipse(px, py, 40 + r() * 60, 8 + r() * 8, (r() - 0.5) * 0.3, 0, TAU); a.fill(); }
        a.strokeStyle = 'rgba(236,230,214,0.5)'; a.lineWidth = 5; a.beginPath(); top.forEach((p, i) => i ? a.lineTo(p[0], p[1] + 3) : a.moveTo(p[0], p[1] + 3)); a.stroke();
        W4.tufts(a, 220, 1700, W, 1720, 30, 7, '#6a6a3a');
    });
});
// Moses' acting: coiled before the cut, the staff thrust to the sky ON the boom, a second push on the duff, then he
// lowers his eyes to the burning land, grave (the staff stays up)
HL.mosesPose = (() => {
    const base = { fd: -1, yaw: -0.22, legL: { f: [-165, 0], bend: -1 }, legR: { f: [135, 0], bend: -1 } };
    const P = o => Object.assign({}, base, o);
    const coil = P({ lean: 0.18, bend: 0.22, hipY: -410, armL: { w: [-150, -620], hand: 'grip', bend: 1, front: true }, armR: { w: [150, -470], hand: 'relax', bend: -1 },
        head: { ex: { yaw: -0.3, pitch: 0.2, browIn: 0.7, browDown: 0.4, press: 0.4, hairLag: 0.6 } } });
    const apex = P({ lean: -0.07, bend: -0.12, hipY: -432, armL: { w: [-245, -920], hand: 'grip', bend: 1, front: true, ha: -0.1 }, armR: { w: [265, -430], hand: 'open', bend: -1, ha: 0.5 },
        head: { ex: { yaw: -0.34, pitch: -0.36, lookY: -0.5, lookX: -0.3, browIn: 0.6, browDown: 0.5, jaw: 0.18, press: 0.1, hairLag: 1 } } });
    const hold = P({ lean: -0.05, bend: -0.1, hipY: -430, armL: { w: [-238, -910], hand: 'grip', bend: 1, front: true, ha: -0.1 }, armR: { w: [270, -450], hand: 'open', bend: -1, ha: 0.45 },
        head: { ex: { yaw: -0.3, pitch: -0.3, lookY: -0.45, lookX: -0.3, browIn: 0.6, browDown: 0.45, jaw: 0.08, press: 0.3, hairLag: 1 } } });
    const push = P({ lean: -0.11, bend: -0.16, hipY: -438, armL: { w: [-262, -950], hand: 'grip', bend: 1, front: true, ha: -0.12 }, armR: { w: [275, -480], hand: 'spread', bend: -1, ha: 0.55 },
        head: { ex: { yaw: -0.3, pitch: -0.42, lookY: -0.55, lookX: -0.25, browIn: 0.7, browDown: 0.55, jaw: 0.3, hairLag: 1.1 } } });
    const grave = P({ lean: 0.03, bend: 0.05, hipY: -428, armL: { w: [-232, -885], hand: 'grip', bend: 1, front: true, ha: -0.08 }, armR: { w: [200, -420], hand: 'relax', bend: -1, ha: 0.2 },
        head: { ex: { yaw: -0.46, pitch: 0.22, lookY: 0.45, lookX: -0.4, browIn: 0.9, browUp: 0.5, jaw: 0.04, press: 0.2, frown: 0.2, hairLag: 0.9 } } });
    return t => HU.seq([[31.85, coil], [32.2388, apex], [33.05, hold], [33.17, push], [33.6, push], [33.95, grave]], t);
})();
HL.shotH1 = function (ctx, t, lt, dur) {
    const S = HL.H1, B = S.B, { LT, fl, side } = HL.lightOf(B.slice(0, 2), t, { side0: -0.6 }), flAll = HL.flashAt(B, t);
    const shake = HL.hit([33.134], t, 0.09) * 6, z = 1 + 0.05 * smooth(clamp(lt / dur)), cx = 600, cy = 820;
    const wind = HL.wind(t), g = clamp((wind - 0.2) / 0.15, 0.4, 1.5), hailK = HL.ramp(t, 32.3, 33.3);
    const cam = () => { ctx.translate(cx + noise1(t * 40, 3) * shake, cy + noise1(t * 40, 9) * shake); ctx.scale(z, z); ctx.translate(-cx, -cy); };
    ctx.save(); cam();
    // sky: the decks lit from inside; under them, far off, a pale band of light where the storm has not yet come
    HL.sky(ctx, t, lt, B, { y1: 1360, hy: -100, ly: 470, lx: -380 });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, 980, 0, 1345, [[0, 'rgba(150,150,180,0)'], [0.7, 'rgba(190,180,190,0.45)'], [1, 'rgba(220,200,190,0.6)']]); ctx.fillRect(-100, 980, W + 200, 370); ctx.restore();
    HL.veils(ctx, t, 700, 1345, 0.3 + 0.25 * hailK, 3, { n: 11, wind: 0.32, c: '60,62,88' });
    ctx.drawImage(HL.h1land(), -100, 1250);
    // the land burns where the strikes came down: a line of fire running downwind along the plain, its smoke leaning
    const fireJobs = [];
    for (const [t0, x0, y0, n, sp, s] of [[32.25, 40, 1340, 16, 260, 0.75], [33.15, 1010, 1426, 10, 300, 1.0]]) {
        if (t < t0) continue;
        // the fire runs out from the strike along the dry crop, both ways, faster downwind; smoke boils up and leans
        for (let i = 0; i < n; i++) {
            const side_ = i % 2 ? 1 : -1, rank = Math.floor(i / 2), tt = t0 + rank * (side_ > 0 ? 0.05 : 0.14), a = t - tt; if (a < 0) continue;
            const px = x0 + side_ * (rank * 30 + 10) * s + Math.min(a, 2) * sp * 0.18 * (side_ > 0 ? 1 : 0.3), py = y0 + (hash(i * 3.1 + t0) - 0.5) * 14 * s + rank * 2, k = clamp(a / 0.2) * (0.75 + 0.25 * hash(i + t0));
            if (i % 3 === 0) HL.smoke(ctx, px, py - 40 * s, t, i + t0 * 3, { t0: tt - 0.9, n: 8, rise: 900 * s, drift: 700 * s, r: 64 * s, a: 0.62 * clamp(a / 0.5), rate: 0.85, c: '#2c2428', fire: 1.6 });
            HL.flame(ctx, px, py, 44 * s, 170 * s * (0.55 + 0.7 * hash(i * 7.7 + t0)), t, i * 3 + t0, k, wind * 1.6);
            if (i % 2 === 0) fireJobs.push([px, py - 50 * s, 420 * s, 0.6 * k]);
        }
    }
    // far hail on the plain (under the grade: it greys into the storm)
    HL.hail(ctx, t, { t0: 32.05, n: 170, P: 0.9, z0: 0, z1: 0.35, yTop: -80, ground: (zz) => lerp(1340, 1560, zz / 0.35), r: zz => lerp(1.8, 5, zz / 0.35), v: zz => lerp(1500, 2300, zz / 0.35), wind: 0.32, seed: 11, dens: ts => HL.ramp(ts, 31.9, 32.9), A: 0.85, shatter: 0.5, restFor: 0.3 });
    // the rock, lit from the side of the last strike
    { const wl = clamp(0.5 - side / 1.5); ctx.drawImage(HL.h1rock(1), 0, 1500); if (wl > 0.01) { ctx.globalAlpha = wl; ctx.drawImage(HL.h1rock(-1), 0, 1500); ctx.globalAlpha = 1; } }
    // Moses: the cast shadow flips with each strike; the cloak and headcloth tear downwind, the robe hem whips
    const FF = 0.8, [Fc, fx] = HL.flayer('h1m', ctx, FF), mx = 600, my = 1646, ms = 1.08, P = S.P;
    let staffTop = null;
    HL.figure(fx, mx, my, ms, P, HL.mosesPose, LT, t, { wind: 1.6 * g, live: { seed: 7.01, gazeAmt: 0.4 },
        pre: (c, K) => { HL.galeCloak(c, K, P, LT, t, { g, len: 600 }); HL.clothTail(c, P4.add(K.face.eye, [40, -6]), t, { len: 210, w: 44, g, c: P.hoodCol }); },
        props: (c, K, arms, st) => {
            if (st === 'back') { HL.galeCloakFront(c, K, P, LT, t, { g }); return; }
            if (st !== 'front') return;
            // the staff held low on the shaft, thrust along the line of the arm toward the sky
            const A = arms.L, gp = C5.grip(A, K.D.hand), ang = Math.atan2(A.Wr[0] - A.S0[0], -(A.Wr[1] - A.S0[1])) * 0.85 - 0.08 + 0.02 * noise1(t * 6, 2), len = 1080, d = [Math.sin(ang), -Math.cos(ang)];
            const r = C5.staff(c, P4.add(gp, P4.mul(d, len * 0.3)), ang, len, { L: LT.L, w: 13, glow: 0.5 * flAll });
            const q = c.getTransform().transformPoint(new DOMPoint(r.top[0], r.top[1])); staffTop = [q.x, q.y];
        } });
    HL.shadow(ctx, Fc, FF, my, { a: 0.25 + 0.5 * fl, k: 0.16, skew: -side * 1.2, blur: 4, c: 'rgb(30,26,50)' });
    P4.contact(ctx, mx - 20, my + 2, 210, 16, 0.5, '#1a1420');
    HL.flayerDraw(ctx, Fc, FF);
    // stones on the rock: the first ones crack and bounce around his feet, then they pile up
    HL.pile(ctx, t, 32.6, 34.1, 80, 21, j => { const u = hash(j * 3.7 + 1); const px = lerp(330, 960, u); return [px, S.rockTop(px) + 6 + hash(j * 1.9) * 26, 0.5 + hash(j * 2.3) * 0.3]; }, { r: zz => lerp(6, 14, zz) });
    HL.hail(ctx, t, { t0: 32.05, n: 60, P: 0.85, z0: 0.35, z1: 0.7, yTop: -80, ground: (zz, x) => S.rockTop(x) + (zz - 0.35) * 70, r: zz => lerp(7, 14, zz), v: zz => lerp(2400, 3400, zz), wind: 0.32, seed: 13, dens: ts => HL.ramp(ts, 32.2, 33.2), shatter: 0.45, dust: '180,170,160', restFor: 0.5, shutter: 0.02 });
    ctx.restore();
    // the storm grade: the strikes ease it and show the land in true colour
    ST4.grade(ctx, 0.58, flAll, { c: '#4a5480', top: 0.22 });
    ctx.save(); cam();
    for (const e of B) HL.bolt(ctx, e, t, 'h1');
    if (staffTop && flAll > 0.05) glow(ctx, staffTop[0], staffTop[1], 170, '#dfe6ff', 0.55 * flAll, 'lighter');
    HL.light(ctx, fireJobs.map(j => [j[0], j[1], j[2], j[3], '#ff7a2a']), 0.9);
    // near hail: big stones streaking past the lens, the curtain of ice beyond them
    HL.curtain(ctx, t, 0, 1920, 0.1 + 0.14 * hailK, { s: 1.3, v: 2600, wind: 0.32 });
    HL.hail(ctx, t, { t0: 32.05, n: 30, P: 0.7, z0: 0.7, z1: 1, yTop: -160, ground: () => 2060, r: zz => lerp(18, 32, zz), v: zz => lerp(3600, 4600, zz), wind: 0.32, seed: 17, dens: ts => HL.ramp(ts, 32.25, 33.0), A: 0.95, fl: flAll, shutter: 0.016 });
    ctx.restore();
    HL.flashWash(ctx, B, t, { R: 1700 });
};
F5.shot(HL.T.h1, HL.T.h2a, HL.shotH1, HL.POST);

// ================================================================ the burning field (H2a, H2b)
// The fire is a field of ignition times over the ground: each source (a strike, a ball of fire) starts at its time and
// the front runs out from it, fast downwind (+x), slow upwind and across, wandering with noise. Everything a point of
// crop does (catch, glow, flame, char, fall, smoulder) follows from tIgn at that point; the front "runs" by itself.
HL.tIgn = function (srcs, X, Z, o = {}) {
    let best = Infinity;
    for (const s of srcs) {
        const dx = X - s.X, dz = (Z - s.Z) * (o.zk || 1), vx = dx > 0 ? (o.vd || 650) : (o.vu || 110);
        const d = Math.hypot(dx / vx, dz / (o.vz || 200));
        best = Math.min(best, s.t + d);
    }
    return best + (o.jit ?? 0.22) * noise1(X * 0.0045 + Z * 0.9, o.seed || 5) + (o.jit2 ?? 0.08) * noise1(X * 0.03 + Z * 3.1, (o.seed || 5) + 3);
};
// one crop row with its scorched ground strip (from the row before), its stalks, and its flames in depth order
HL.burnRow = function (ctx, t, y, yPrev, sc, ign, o) {
    // the scorched earth: black where the fire has passed, a glowing seam right behind the front
    for (let x = -40; x < W + 40; x += 24) {
        const ti = ign(x + 12); if (!(t > ti + 0.25)) continue;
        const a = clamp((t - ti - 0.25) / 0.5);
        ctx.fillStyle = `rgba(26,18,16,${0.85 * a})`; ctx.fillRect(x, yPrev, 25, y - yPrev + 1);
        const s = t - ti; if (s < 1.6) { ctx.fillStyle = `rgba(255,${90 + 50 * (1 - s / 1.6)},30,${0.5 * (1 - s / 1.6) * a})`; ctx.fillRect(x, y - (y - yPrev) * 0.45, 25, (y - yPrev) * 0.45); }
    }
    const flames = [], embers = [];
    HL.row(ctx, t, y, Object.assign({ flames, embers, ign: (x, fr) => ign(x) + fr * 0.12 }, o));
    HL.embers(ctx, embers, t);
    for (const f of flames) HL.flame(ctx, f.x, f.y, f.w * (o.fw || 1.2), f.h * (o.fh || 2.0), t, f.seed, f.k, HL.wind(t) * 1.5);
    if (o.jobs) for (let i = 0; i < flames.length; i += 3) o.jobs.push([flames[i].x, flames[i].y - flames[i].h * 0.6, o.jR ?? 220 + 600 * sc, (o.jK ?? 0.35) * flames[i].k]);
    // smoke off the burnt ground behind the front, rising and leaning downwind (it hides the far rows, as smoke does)
    if (o.smoke) for (let x = -60; x < W + 60; x += o.smoke) { const xx = x + 0.6 * o.smoke * hash(x * 0.07 + y), ti = ign(xx), a = t - ti; if (a > 0.25 && a < 5) HL.smoke(ctx, xx, y - 4, t, xx * 0.11 + y, { t0: ti - 0.3, n: 5, rise: 300 + 500 * sc, drift: 360 * sc + 120, r: 30 + 90 * sc, a: 0.42 * clamp((a - 0.25) / 0.4), rate: 1.0, c: '#241e20', fire: 1.2 }); }
};

// ================================================================ H2a · the fields of Egypt, wide (34.030-34.925)
HL.H2A = {
    yH: 742,
    B: [{ t: 34.0299, a: [460, -60], b: [330, 968], seed: 811, k: 1.2, w: 1.4, branches: 7, side: -1, dx: 420, dy: 140, dr: 1000 },
        { t: 34.70, a: [900, 40], b: [960, 700], seed: 823, k: 0.45, w: 0.6, branches: 3, noFoot: true, dx: 900, dy: 200, dr: 700 }],
    FB: [{ t0: 34.158, T: 0.32, a: [40, -120], b: [430, 1100], s: 1.2, seed: 3 }, { t0: 34.44, T: 0.26, a: [760, -60], b: [1010, 836], s: 0.6, seed: 5 }, { t0: 34.30, T: 0.45, a: [640, -120], b: [900, 800], s: 0.45, seed: 9 }],
};
HL.H2A.sc = y => clamp((y - HL.H2A.yH) / (1920 - HL.H2A.yH), 0.004, 1.2);
HL.H2A.W = (x, y) => { const s = HL.H2A.sc(y); return [540 + (x - 540) / s, 1 / s]; };
// fire sources in screen space (x, ground y): fronts started by earlier strikes far off, the strike on the cut, the balls
// of fire; on screen a front runs slower the farther it is (k), fast downwind, slowly upwind and across the rows
HL.H2A.SRC = [[32.9, -240, 762], [33.25, 160, 772], [33.5, 620, 790], [32.95, 930, 758], [33.7, 380, 822], [33.15, -220, 985], [33.75, -150, 1180], [34.0299, 330, 968], [34.478, 430, 1100], [34.70, 1010, 836], [34.75, 900, 800]].map(([t, X, Z]) => ({ t, X, Z }));
HL.H2A.ign = (x, y) => { const k = 0.22 + 0.9 * HL.H2A.sc(y); let best = Infinity;
    for (const s of HL.H2A.SRC) { const dx = x - s.X, dy = (y - s.Z) / Math.max(0.2, 0.25 + 0.9 * HL.H2A.sc(Math.min(y, s.Z))); const d = Math.hypot(dx / ((dx > 0 ? 900 : 110) * k), dy / 200); best = Math.min(best, s.t + d); }
    return best + 0.2 * noise1(x * 0.006 + y * 0.013, 5) + 0.07 * noise1(x * 0.04 + y * 0.05, 8); };
// the horizon: the town with its temple pylon on the right, palms, the far strip fields (cached)
HL.h2far = () => W4.cache('HL_h2far', W + 200, 420, (x) => {
    const Lw = W4.light([0.4, 0.9], 'rgba(230,230,255,0.3)', 'rgba(30,30,60,0.5)'), yH = HL.H2A.yH;
    x.translate(100, -(yH - 260));
    x.fillStyle = '#727492'; x.beginPath(); x.moveTo(-100, yH); for (let i = 0; i <= 24; i++) x.lineTo(-100 + i * 55, yH - 22 - 18 * Math.sin(i * 0.7) - 8 * Math.sin(i * 2.1)); x.lineTo(W + 100, yH); x.fill();
    for (let i = 0; i < 14; i++) { const bx = 560 + i * 40 + (i % 3) * 6, bh = 14 + (i * 23 % 22); x.fillStyle = i % 2 ? '#9a96a8' : '#8c88a0'; x.fillRect(bx, yH - bh, 34 + (i % 2) * 8, bh + 2); }
    W4.pylon(x, 860, yH + 2, 0.2, Lw, { c: '#a8a0b0' });
    for (let i = 0; i < 18; i++) { const px = -80 + i * 70 + (i * 37 % 30); x.save(); x.globalAlpha = 0.85; W4.palm(x, px, yH + 2, 0.12 + (i % 3) * 0.02, 400 + i, 0, { L: Lw, noDates: true, frond: '#56645e', trunk: '#6a6670' }); x.restore(); }
    x.fillStyle = lg(x, 0, yH, 0, yH + 170, [[0, '#a09a6a'], [1, '#8a7c4a']]); x.fillRect(-100, yH - 1, W + 200, 170);
    const r = rngFrom(61); for (let i = 0; i < 16; i++) { const y0 = yH + Math.pow(i / 16, 1.8) * 160; x.fillStyle = i % 2 ? 'rgba(200,170,90,0.5)' : 'rgba(110,124,64,0.45)'; x.fillRect(-100, y0, W + 200, 3 + i * 0.8 * r()); }
    x.fillStyle = 'rgba(200,206,226,0.6)'; x.beginPath(); x.moveTo(-100, yH + 40); x.quadraticCurveTo(300, yH + 30, 620, yH + 62); x.lineTo(620, yH + 66); x.quadraticCurveTo(300, yH + 36, -100, yH + 46); x.fill();
    W4.fade(x, -100, yH - 120, W + 200, 140, '#9ea0bc', 0.45);
});
HL.farmerPose = (d, o = {}) => { const gt = HL.gait(d, { stride: 560, duty: 0.34, lift: 110, dir: 1 });
    return { fd: 1, yaw: 0.3, lean: 0.24, hipY: -424 + 16 * gt.bob, legL: gt.legL, legR: gt.legR,
        armL: o.child ? { w: [60 + 90 * gt.sw, -480], hand: 'fist', bend: 1 } : { w: [10, -930], hand: 'grip', bend: 1, front: true }, armR: o.child ? { w: [20, -880], hand: 'open', bend: -1, front: true } : { w: [140, -900], hand: 'grip', bend: -1 },
        head: { ex: { yaw: 0.3, wide: 0.9, browUp: 1, browIn: 0.8, jaw: 0.3, pitch: 0.1 } } }; };
HL.shotH2a = function (ctx, t, lt, dur) {
    const S = HL.H2A, B = S.B, yH = S.yH, { LT, fl, side } = HL.lightOf(B.slice(0, 1), t, { side0: -0.6 }), flAll = HL.flashAt(B, t);
    const wind = HL.wind(t), g = clamp((wind - 0.2) / 0.15, 0.4, 1.5), z = 1.0 + 0.03 * smooth(clamp(lt / dur)), cx = 540, cy = 980;
    const cam = () => { ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); };
    ctx.save(); cam();
    HL.sky(ctx, t, lt + 1.8, B, { y1: yH + 10, hy: -120, ly: 330, lx: -420 });
    HL.veils(ctx, t, 420, yH + 6, 0.3, 7, { n: 10, wind: 0.32, c: '80,84,110' });
    ctx.drawImage(HL.h2far(), -100, yH - 260);
    const jobs = [];
    // the far fields: burnt ground and a line of small flames where the front is (a coarse grid)
    for (let r = 0; r < 4; r++) {
        const y = yH + 8 + r * r * 9 + r * 16, sc = S.sc(y);
        for (let x = -30; x < W + 30; x += 18) {
            const ti = S.ign(x, y), a = t - ti; if (!(a > 0)) continue;
            ctx.fillStyle = `rgba(30,20,18,${0.8 * clamp(a / 0.6)})`; ctx.fillRect(x, y - 3 - r * 2, 19, 6 + r * 4);
            const hv = hash(x * 0.37 + r * 1.7); if (a < 1.8 && hv > 0.5) { const k = clamp(a / 0.2) * clamp((1.8 - a) / 0.6), q = 0.5 + 1.2 * (hv - 0.5) * 2; HL.flame(ctx, x + 9 + 8 * hash(x + r), y, (10 + 20 * sc * 6) * q, (26 + 60 * sc * 6) * q, t, x * 0.1 + r * 7, k, wind * 1.6); if (x % 54 === 0) jobs.push([x, y - 20, 200, 0.3 * k]); }
        }
    }
    // smoke columns over the burning land, leaning downwind across the sky
    for (const sr of S.SRC) for (let k = 0; k < 3; k++) { const kk = 0.22 + 0.9 * S.sc(sr.Z), x = sr.X + k * 150 * kk, y = sr.Z + k * 4, ti = S.ign(x, y), sc = S.sc(y); if (t > ti && sr.Z < 900) HL.smoke(ctx, x, y - 4, t, sr.X * 0.1 + k, { t0: ti - 0.8, n: 9, rise: 560 + 500 * sc, drift: 520, r: 50 + 160 * sc, a: 0.6 * clamp((t - ti) / 0.5), rate: 0.85, c: '#2c2628', fire: 1.4 }); }
    for (const [yy, sd] of [[990, 1], [1100, 2], [1200, 3]]) for (let x = -60; x < W + 60; x += 120) { const xx = x + 50 * hash(x * 0.1 + sd), ti = S.ign(xx, yy), a = t - ti, sc = S.sc(yy); if (a > 0 && a < 5) HL.smoke(ctx, xx, yy - 6, t, xx * 0.13 + sd, { t0: ti - 0.4, n: 6, rise: 500 + 600 * sc, drift: 480, r: 40 + 150 * sc, a: 0.55 * clamp(a / 0.4), rate: 0.9, c: '#2a2426', fire: 1.6 }); }
    HL.hail(ctx, t, { t0: 33.5, n: 150, P: 0.9, z0: 0, z1: 0.3, yTop: -60, ground: (zz) => lerp(yH + 6, yH + 160, zz / 0.3), r: zz => lerp(1.4, 3.5, zz / 0.3), v: zz => lerp(1600, 2300, zz / 0.3), wind: 0.32, seed: 23, A: 0.8, shatter: 0.5, restFor: 0.25 });
    // the field, row by row from the horizon to the lens; palms and the farmer stand in it at their depth
    ctx.fillStyle = lg(ctx, 0, yH + 150, 0, 1920, [[0, '#6e6440'], [0.5, '#54482e'], [1, '#3a3020']]); ctx.fillRect(-100, yH + 148, W + 200, 1920 - yH);
    const rows = []; for (let i = 0; i < 15; i++) rows.push(yH + 1250 * Math.pow(lerp(0.13, 1.0, i / 14), 1.55));
    const extras = [
        [1004, () => { for (const [px, py, s, sd, tear] of [[40, 1026, 1.05, 51, null], [190, 1000, 0.82, 53, [2, 5, 9]], [318, 1012, 0.92, 57, null]]) { const c = HL.palm(ctx, px, py, s, sd, t, { storm: 1, torn: tear, tearT: 34.478, L: LT.Lw }); P4.contact(ctx, px, py + 2, 40 * s, 8 * s, 0.4); if (tear) { HL.flyingFrond(ctx, t, 34.478, c, 0.9, 1); HL.flyingFrond(ctx, t, 34.52, [c[0] - 20, c[1] + 10], 0.7, 2.2); } } }],
        [1030, () => { const d = (t - 33.4) * 1500; for (const [P, x0, s, o, dd] of [[C5.citizen(83, { elder: false }), 520, 0.3, {}, 0], [C5.citizen(91, { child: true }), 600, 0.24, { child: true }, 180]]) { const x = x0 + (t - 34.03) * 300; P4.contact(ctx, x, 1030, 60 * s, 8 * s, 0.4); HU.drawLive(ctx, x, 1030, s, P, tt => HL.farmerPose((tt - 33.4) * 1500 + dd, o), LT.Lt, t, { L: LT.L, wind: 1.2 * g, live: { seed: x0 } }); } }],
    ];
    let yPrev = yH + 150, ei = 0;
    for (let i = 0; i < rows.length; i++) {
        const y = rows[i], sc = S.sc(y);
        while (ei < extras.length && extras[ei][0] < y) extras[ei++][1]();
        if (y > yH + 150) HL.burnRow(ctx, t, y, yPrev, sc, x => S.ign(x, y), { x0: -60, x1: W + 60, n: Math.min(170, Math.round(46 / sc)), h: 250 * sc + 4, k: 0.3 + 1.6 * sc, seed: 100 + i, wind: HL.wind, jobs,
            flat: sc > 0.4 ? (x, fr) => clamp((t - 34.1 - 0.6 * hash(Math.floor(x / 90) + i * 7.1)) / 0.45) * (hash(Math.floor(x / 140) * 3.3 + i) > 0.45 ? 1 : 0.35) : null, flameEvery: sc < 0.3 ? 5 : 3 });
        yPrev = y;
    }
    // stones bouncing in the near crop, beaten-down patches under them
    HL.hail(ctx, t, { t0: 33.4, n: 80, P: 0.8, z0: 0.3, z1: 0.75, yTop: -60, ground: (zz) => lerp(yH + 160, 1600, Math.pow((zz - 0.3) / 0.45, 1.4)), r: zz => lerp(3.5, 12, (zz - 0.3) / 0.45), v: zz => lerp(2300, 3400, zz), wind: 0.32, seed: 29, shatter: 0.35, dust: '150,140,110', restFor: 0.5 });
    HL.pile(ctx, t, 33.6, 35.0, 140, 31, j => { const zz = hash(j * 1.9 + 0.3); return [lerp(-30, W + 30, hash(j * 2.7 + 0.1)), lerp(1250, 1930, zz), zz]; }, { r: zz => lerp(5, 15, zz) });
    for (const e of S.FB) { HL.fireLand(ctx, t, e); }
    ctx.restore();
    ST4.grade(ctx, 0.58, flAll, { c: '#4a5480', top: 0.25 });
    ctx.save(); cam();
    for (const e of B) HL.bolt(ctx, e, t, 'h2a');
    for (const e of S.FB) { HL.fireball(ctx, t, e); const d = t - e.t0 - (e.T || 0.5); if (d > -0.4 && d < 0.6) jobs.push([e.b[0], e.b[1] - 60 * e.s, 700 * e.s, 0.8 * Math.exp(-Math.max(0, d) / 0.25) * clamp((d + 0.4) / 0.4)]); }
    HL.light(ctx, jobs.map(j => [j[0], j[1], j[2], j[3], '#ff7a2a']), 0.85);
    HL.curtain(ctx, t, 0, 1920, 0.16, { s: 1.2, v: 2600, wind: 0.32 });
    HL.hail(ctx, t, { t0: 33.3, n: 26, P: 0.7, z0: 0.75, z1: 1, yTop: -160, ground: (zz) => lerp(1600, 2000, (zz - 0.75) / 0.25), r: zz => lerp(14, 26, (zz - 0.75) / 0.25), v: zz => lerp(3600, 4500, zz), wind: 0.32, seed: 37, A: 0.95, fl: flAll, shutter: 0.016, shatter: 0.4, restFor: 0.6 });
    ctx.restore();
    HL.flashWash(ctx, B, t, { R: 1600 });
};
F5.shot(HL.T.h2a, HL.T.h2b, HL.shotH2a, HL.POST);

// one barley plant seen close: a jointed tapering stalk, two blades streaming downwind, a heavy ear of paired grains
// with long awns. bend (rad, + = downwind), burn 0..1 (darkens, the ear shrivels), glowK (the stalk catching)
HL.bigStalk = function (ctx, x, yb, h, bend, t, k, seed, burn = 0, glowK = 0) {
    const r = rngFrom(seed), sw = Math.sin(t * 7 + seed) * 0.04, b = bend + sw, pts = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8, a = b * u * u * 1.2; pts.push([x + Math.sin(a) * h * u * 0.9, yb - Math.cos(a * 0.7) * h * u]); }
    const cS = HL.hex(mix(mix('#7c7a38', '#a89a50', r()), '#1c120c', burn)), cE = HL.hex(mix(mix('#d8bc62', '#e8d08a', r() * 0.5), '#24160e', burn));
    const P = P4.limb(pts, u => lerp(5.5, 2.4, u) * k, { n: 18 });
    ctx.save(); ctx.fillStyle = cS; ctx.fill(P); ctx.strokeStyle = 'rgba(30,20,10,0.5)'; ctx.lineWidth = 1; ctx.stroke(P);
    ctx.strokeStyle = 'rgba(240,230,170,0.35)'; ctx.lineWidth = 1.4 * k; ctx.beginPath(); P4.cr(ctx, pts.map(p => [p[0] - 2 * k, p[1]]), false, 0.5); ctx.stroke();
    for (const ni of [3, 5]) { const q = pts[ni]; ctx.fillStyle = HL.hex(mix('#5e5a2a', '#140c08', burn)); ctx.beginPath(); ctx.ellipse(q[0], q[1], 4.5 * k, 2.2 * k, 0, 0, TAU); ctx.fill();
        // a blade from the node, streaming downwind and flapping
        const L = h * 0.32, fl = Math.sin(t * 13 + ni + seed) * 0.15, bl = []; for (let j = 0; j <= 6; j++) { const u = j / 6; bl.push([q[0] + u * L * Math.cos(-0.25 + fl * u + b * 0.6), q[1] + u * L * Math.sin(-0.25 + fl * u + b * 0.6) + u * u * L * 0.35]); }
        ctx.fillStyle = HL.hex(mix('#6e7a36', '#1c140c', burn)); ctx.fill(P4.limb(bl, u => lerp(3.4, 0.4, u) * k, { n: 10 })); }
    // the ear: grains in two rows, awns three times its length fanning downwind
    const tip = pts[8], d = P4.nrm(P4.sub(pts[8], pts[6])), n = P4.perp(d), eL = 26 * k * (1 - 0.35 * burn);
    ctx.lineCap = 'round';
    for (let j = 0; j < 9; j++) { const u = j / 9, c = P4.add(tip, P4.mul(d, u * eL)), sd = j % 2 ? 1 : -1, g = P4.add(c, P4.mul(n, sd * 2.6 * k));
        const aw = P4.add(g, P4.add(P4.mul(d, eL * 2.2), P4.mul(n, sd * eL * (0.35 + 0.25 * u)))), ang = Math.atan2(d[1], d[0]);
        ctx.strokeStyle = burn > 0.5 ? 'rgba(60,40,24,0.5)' : 'rgba(236,222,160,0.7)'; ctx.lineWidth = 0.8 * k; ctx.beginPath(); ctx.moveTo(g[0], g[1]); ctx.quadraticCurveTo((g[0] + aw[0]) / 2 + 6 * k, (g[1] + aw[1]) / 2 + 10 * k, aw[0], aw[1] + 8 * k); ctx.stroke();
        ctx.fillStyle = cE; ctx.beginPath(); ctx.ellipse(g[0], g[1], 4.4 * k, 2.6 * k, ang, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(70,50,20,0.5)'; ctx.lineWidth = 0.8; ctx.stroke(); }
    if (glowK > 0.02) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,${110 + 90 * glowK},40,${0.85 * glowK})`; ctx.lineWidth = 3.5 * k; ctx.beginPath(); P4.cr(ctx, pts.slice(3), false, 0.5); ctx.stroke(); }
    ctx.restore();
    return tip;
};

// ================================================================ H2b · down in the barley, the fire runs at us (34.925-35.821)
HL.H2B = { yH: 900, JAR: 35.373, B: [{ t: 35.37, a: [180, 0], b: [100, 560], seed: 841, k: 0.35, w: 0.5, branches: 3, noFoot: true, dx: 160, dy: 200, dr: 700, side: -1 }] };
HL.H2B.ign = (x, y) => 34.75 + (x + 250) / (700 + 0.35 * (y - 1000)) + 0.18 * noise1(x * 0.006 + y * 0.01, 7) + (y - 1100) * 0.0007;
HL.shotH2b = function (ctx, t, lt, dur) {
    const S = HL.H2B, yH = S.yH, B = S.B, { LT } = HL.lightOf(B, t, { side0: -0.6 }), flAll = HL.flashAt(B, t);
    const wind = HL.wind(t), g = clamp((wind - 0.2) / 0.15, 0.4, 1.5), px = -40 * smooth(clamp(lt / dur)), cx = 540, cy = 1100, z = 1.02 + 0.03 * (lt / dur);
    const cam = () => { ctx.translate(cx + px, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); };
    ctx.save(); cam();
    HL.sky(ctx, t, lt + 2.7, B, { y1: yH + 10, hy: -60, ly: 360, lx: -200, lv: 100 });
    // the fire wall on the far side of the field, under a ceiling of its own smoke
    const jobs = [];
    ctx.fillStyle = lg(ctx, 0, yH - 160, 0, yH + 6, [[0, 'rgba(255,120,50,0)'], [1, 'rgba(255,120,50,0.45)']]); ctx.fillRect(-100, yH - 160, W + 200, 166);
    for (let i = 0; i < 14; i++) { const x = -80 + i * 92 + hash(i * 2.1) * 40; HL.smoke(ctx, x, yH - 10, t, 70 + i, { t0: 30, n: 8, rise: 700, drift: 520, r: 90, a: 0.6, rate: 0.55, c: '#2e2628', fire: 1.5 }); }
    ctx.fillStyle = '#4a3e30'; ctx.fillRect(-100, yH, W + 200, 1100);
    ctx.fillStyle = lg(ctx, 0, yH - 50, 0, yH + 60, [[0, 'rgba(150,96,74,0)'], [0.5, 'rgba(150,96,74,0.55)'], [1, 'rgba(150,96,74,0)']]); ctx.fillRect(-100, yH - 50, W + 200, 110);
    for (let i = 0; i < 34; i++) { const x = -80 + i * 36 + hash(i) * 20, grp = 0.5 + 0.5 * Math.sin(x * 0.012 + 1.3) + 0.25 * noise1(x * 0.03 + t * 0.6, 4); if (grp < 0.35) continue; HL.flame(ctx, x, yH + 6, 30 + 30 * grp, (60 + 170 * grp) * (0.7 + 0.5 * hash(i * 3.3)), t, 90 + i, 0.9, wind * 1.6); if (i % 4 === 0) jobs.push([x, yH - 60, 380, 0.45 * grp]); }
    // the field toward us: the burning front runs left to right through the rows
    const rows = [940, 975, 1015, 1060, 1110, 1165, 1225, 1295, 1375, 1470, 1580, 1710, 1860, 2010];
    let yPrev = yH + 4;
    for (let i = 0; i < rows.length; i++) {
        const y = rows[i], sc = 0.2 + (y - yH) / 420;
        ctx.fillStyle = `rgba(90,72,48,${0.5})`; ctx.fillRect(-100, yPrev, W + 200, y - yPrev + 1);
        // clods along the furrow
        ctx.fillStyle = '#5a4a36'; for (let k = 0; k < 30; k++) { const cx0 = -60 + k * 42 + hash(k + i * 9) * 30; ctx.beginPath(); ctx.ellipse(cx0, y + 2, 10 * sc, 4 * sc, 0, Math.PI, TAU); ctx.fill(); }
        if (i === 8) {   // the stones that already fell lie thick in the near furrows
            HL.pile(ctx, t, 34.5, 36, 120, 43, j => { const zz = hash(j * 1.3); return [lerp(-60, W + 60, hash(j * 2.9)), lerp(950, 1360, zz), zz]; }, { r: zz => lerp(3, 12, zz) }); }
        HL.burnRow(ctx, t, y, yPrev, sc, x => S.ign(x, y), { x0: -100, x1: W + 100, n: Math.round(clamp(90 / Math.pow(sc, 0.6), 26, 90)), h: 230 * sc, k: 0.6 + 1.4 * sc, seed: 200 + i, wind: HL.wind, jobs, fw: 1.4 / Math.max(1, Math.sqrt(sc)), fh: 1.7 / Math.max(1, Math.sqrt(sc)), flameEvery: sc > 1 ? 2 : 2, yj: 26 * sc, jR: 200 + 260 * sc, jK: 0.28, smoke: Math.round(90 + 50 * sc),
            flat: (x, fr) => clamp((t - 34.95 - 0.7 * hash(Math.floor(x / 70) + i * 3.7)) / 0.35) * (hash(Math.floor(x / 110) * 2.3 + i) > 0.55 ? 1 : 0.25) });
        yPrev = y;
    }
    // egg-sized stones bursting and bouncing on the clods
    HL.hail(ctx, t, { t0: 34.3, n: 100, P: 0.75, z0: 0.2, z1: 0.8, yTop: -80, ground: (zz) => lerp(930, 1950, Math.pow((zz - 0.2) / 0.6, 1.5)), r: zz => lerp(4, 22, Math.pow((zz - 0.2) / 0.6, 1.3)), v: zz => lerp(2400, 3600, zz), wind: 0.32, seed: 41, shatter: 0.4, dust: '160,140,110', restFor: 0.5, bounce: 1.4 });
    HL.pile(ctx, t, 34.6, 36, 70, 44, j => { const zz = hash(j * 1.7 + 0.2); return [lerp(-60, W + 60, hash(j * 3.3)), lerp(1380, 1960, zz), 0.5 + zz]; }, { r: zz => lerp(10, 22, zz - 0.5), skip: (x, y) => t > S.ign(x, y) + 0.15 });
    ctx.restore();
    ST4.grade(ctx, 0.52, flAll, { c: '#4a5480', top: 0.2 });
    ctx.save(); cam();
    for (const e of B) HL.bolt(ctx, e, t, 'h2b');
    HL.light(ctx, jobs.map(j => [j[0], j[1], j[2], j[3], '#ff7428']), 0.7);
    HL.curtain(ctx, t, 0, 1920, 0.14, { s: 1.4, v: 2800, wind: 0.32 });
    HL.hail(ctx, t, { t0: 34.2, n: 24, P: 0.7, z0: 0.8, z1: 1, yTop: -160, ground: () => 2060, r: zz => lerp(16, 30, (zz - 0.8) / 0.2), v: zz => lerp(3600, 4600, zz), wind: 0.32, seed: 47, A: 0.95, fl: flAll, shutter: 0.016 });
    ctx.restore();
    HL.flashWash(ctx, B, t, { R: 1500 });
};
F5.shot(HL.T.h2b, HL.T.h3, HL.shotH2b, HL.POST);

// ================================================================ H3 · the doorway: a father brings his son home (35.821-37.612)
HL.H3 = {
    B: [{ t: 35.845, a: [300, -40], b: [250, 430], seed: 901, k: 0.5, w: 0.6, branches: 3, noFoot: true, side: -1, dx: 300, dy: 200, dr: 700 },
        { t: 37.164, a: [380, -40], b: [292, 600], seed: 907, k: 1.15, w: 1.0, branches: 5, side: -1, dx: 330, dy: 220, dr: 900 }],
    JAR: 36.269, GRAB: 36.716, LOOK: 37.164, jar: [566, 1512],
};
// the family's street: the V4 doorway set (QT.hailDoor) repainted with the sky left open, so the storm, the far street
// and the palace on its hill show through
HL.door = () => W4.cache('HL_door', W + 80, H, (x) => {
    const Lw = QT.HL.Lw;
    x.translate(40, 0);
    W4.house(x, 150, 1040, 230, 380, 47, Lw, { side: 0, door: true, roof: [['sheaf', 0.3], ['jar', 0.75]], awning: { x: 170, w: 120, h: 100, c: '#d8c8a8', stripe: 'rgba(160,60,40,0.5)' } });
    W4.house(x, -140, 1110, 300, 600, 44, Lw, { side: 70, door: true, roof: [['jar', 0.3], ['rug', 0.7]], mat: true });
    x.fillStyle = lg(x, 0, 1030, 0, H, [[0, '#8a7a60'], [0.4, '#6a5a44'], [1, '#3a3026']]); x.fillRect(-40, 1030, W + 80, H - 1030);
    P4.texAtop(x, 'sand', 0.45, 'overlay', 1.4);
    W4.house(x, 440, 1500, 720, 1560, 52, Lw, { side: -90, door: false, win: 0, beams: true, frieze: true, roof: [], bare: 1 });
    x.save(); x.fillStyle = 'rgba(150,70,44,0.75)'; x.fillRect(350, 1200, 260, 300); x.fillStyle = 'rgba(40,24,20,0.6)'; x.fillRect(350, 1196, 260, 8); x.fillStyle = 'rgba(46,90,138,0.7)'; x.fillRect(350, 1212, 260, 6);
    x.strokeStyle = 'rgba(80,50,36,0.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(470, 640); x.lineTo(486, 760); x.lineTo(478, 860); x.moveTo(486, 760); x.lineTo(520, 800); x.stroke();
    x.fillStyle = 'rgba(30,18,14,0.9)'; x.fillRect(450, 900, 90, 120); x.fillStyle = 'rgba(255,170,90,0.5)'; x.fillRect(462, 912, 66, 96); x.fillStyle = '#5a3e26'; for (let k = 0; k < 4; k++) x.fillRect(458 + k * 22, 900, 6, 120);
    x.restore();
    x.save(); x.fillStyle = '#160c0a'; x.fillRect(620, 500, 430, 1000);
    x.fillStyle = rg(x, 900, 980, 0, 460, [[0, 'rgba(255,176,96,0.75)'], [0.45, 'rgba(190,96,44,0.3)'], [1, 'rgba(40,20,14,0)']]); x.fillRect(620, 500, 430, 1000);
    x.fillStyle = 'rgba(90,56,36,0.8)'; x.fillRect(880, 760, 170, 10); x.fillStyle = 'rgba(150,90,50,0.8)'; for (let k = 0; k < 3; k++) { x.beginPath(); x.ellipse(910 + k * 46, 736, 16, 24, 0, 0, TAU); x.fill(); }
    glow(x, 980, 700, 60, '#ffc070', 0.8); x.fillStyle = '#ffe0a0'; x.beginPath(); x.ellipse(980, 706, 5, 9, 0, 0, TAU); x.fill();
    x.restore();
    P4.paint(x, [580, 420, 1120, 1540], [P4.poly([[596, 1502], [596, 486], [1090, 486], [1090, 1502], [1070, 1502], [1070, 506], [618, 506], [618, 1502]]), P4.poly([[574, 486], [578, 446], [1100, 446], [1104, 486]])], '#6a4a2e', W4.look(Lw, { tex: 'wood', texA: 0.5, texS: 0.6, core: 0.5, coreBlur: 8 }), a => { a.fillStyle = '#2e5a8a'; a.fillRect(582, 454, 516, 8); a.fillStyle = '#b8902e'; a.fillRect(582, 466, 516, 6); a.fillStyle = '#a8462e'; a.fillRect(582, 476, 516, 5); });
    P4.paint(x, [520, 1470, 1140, 1560], [P4.poly([[560, 1500], [1120, 1500], [1130, 1540], [548, 1540]])], '#b4a080', W4.look(Lw, { tex: 'plaster', texA: 0.5, core: 0.4 }));
});
// beyond the street: the far end of the town, and the palace on its hill above the roofs (dark and flash-lit copies)
HL.palace = lit => W4.cache('HL_palace' + lit, 620, 1100, (x) => {
    const Lw = lit ? W4.light([0.5, 0.8], 'rgba(235,240,255,0.55)', 'rgba(40,40,80,0.4)') : W4.light([0.5, 0.8], 'rgba(120,120,160,0.2)', 'rgba(14,14,30,0.6)');
    const k = lit ? 1 : 0.42, c = v => HL.hex(mix('#1a1a2c', v, k));
    // the hill: a long rocky rise with the palace terraces stepped up it
    x.fillStyle = c('#6e6a80'); x.beginPath(); x.moveTo(0, 760); x.quadraticCurveTo(140, 600, 300, 560); x.quadraticCurveTo(470, 540, 620, 640); x.lineTo(620, 1100); x.lineTo(0, 1100); x.fill();
    x.fillStyle = c('#8a8496'); x.fillRect(150, 540, 360, 34); x.fillRect(190, 506, 290, 36);
    // the palace: a pylon gate, a colonnade, the royal hall behind; lamps in its windows
    W4.pylon(x, 330, 512, 0.34, Lw, { c: c('#d6c6a8') });
    x.fillStyle = c('#cbbb9c'); x.fillRect(200, 452, 70, 56); x.fillRect(392, 446, 90, 62);
    for (let i = 0; i < 7; i++) { x.fillStyle = c('#e0d2b4'); x.fillRect(396 + i * 12, 452, 5, 52); }
    for (const fx of [250, 288, 372, 410]) { x.strokeStyle = c('#4a4038'); x.lineWidth = 2; x.beginPath(); x.moveTo(fx, 512); x.lineTo(fx, 400); x.stroke(); x.fillStyle = c('#a8402e'); x.beginPath(); x.moveTo(fx, 402); x.quadraticCurveTo(fx + 14, 398, fx + 26, 410); x.lineTo(fx, 414); x.fill(); }
    // the far street: house fronts stacked down the hill to the end of the street
    for (let i = 0; i < 8; i++) { const hx = 40 + i * 64, hy = 820 + (i % 3) * 14, hh = 90 + (i * 37 % 60); x.fillStyle = c(W4.PLASTER[i % W4.PLASTER.length]); x.fillRect(hx, hy - hh, 58, hh + 300); x.fillStyle = 'rgba(20,14,12,0.6)'; x.fillRect(hx + 20, hy - hh * 0.5, 14, 22); }
    W4.fade(x, 0, 300, 620, 800, '#6a6c88', lit ? 0.18 : 0.3);
});
HL.ipyPose = (() => {
    const run = d => { const gt = HL.gait(d, { stride: 600, duty: 0.34, lift: 110, dir: 1 });
        return { fd: 1, yaw: 0.22, lean: 0.26, bend: 0.12, hipY: -420 + 18 * gt.bob, legL: gt.legL, legR: gt.legR, shrug: 0.4,
            armL: { w: [-20, -960], hand: 'grip', bend: 1, front: true }, armR: { w: [120, -950], hand: 'grip', bend: -1 },
            head: { ex: { yaw: 0.25, pitch: 0.12, wide: 0.6, browUp: 0.7, browIn: 1, squint: 0.3, jaw: 0.25, press: 0 } } }; };
    const arrive = { fd: 1, yaw: 0.25, lean: 0.16, bend: 0.1, hipY: -436, legL: { f: [-70, 0], bend: 1 }, legR: { f: [80, 0], bend: -1 }, shrug: 0.35,
        armL: { w: [-10, -960], hand: 'grip', bend: 1, front: true }, armR: { w: [130, -950], hand: 'grip', bend: -1 }, head: { ex: { yaw: 0.3, pitch: 0.05, wide: 0.6, browUp: 0.8, browIn: 1, jaw: 0.3 } } };
    const flinch = Object.assign({}, arrive, { lean: 0.34, bend: 0.3, hipY: -404, shrug: 0.9, armL: { w: [10, -860], hand: 'grip', bend: 1, front: true }, armR: { w: [140, -850], hand: 'grip', bend: -1 },
        head: { ex: { yaw: 0.2, pitch: 0.35, squint: 0.9, browIn: 1, browDown: 0.4, jaw: 0.2, press: 0.4 } } });
    const shield = { fd: 1, yaw: 0.35, lean: 0.4, bend: 0.32, hipY: -418, legL: { f: [-120, 0], bend: 1 }, legR: { f: [70, 0], bend: -1 }, shrug: 0.7,
        armL: { w: [130, -900], hand: 'grip', bend: 1, front: true }, armR: { w: [260, -880], hand: 'grip', bend: -1 }, head: { ex: { yaw: 0.4, pitch: 0.28, squint: 0.5, browIn: 1, browUp: 0.5, jaw: 0.15 } } };
    const look = Object.assign({}, shield, { lean: 0.3, bend: 0.22, twist: -0.3, head: { dx: -10, ex: { yaw: -0.55, pitch: -0.42, lookX: -0.5, lookY: -0.6, wide: 1, browUp: 1, browIn: 0.9, jaw: 0.42, press: 0 } } });
    return t => t < 36.2 ? run(HL.H3.dist(t)) : HU.seq([[36.2, run(HL.H3.dist(36.2))], [36.24, arrive], [36.26, arrive], [36.33, flinch], [36.6, flinch], [36.82, shield], [37.12, shield], [37.26, look]], t);
})();
HL.H3.path = t => { const v = clamp((t - 35.62) / (36.24 - 35.62)), u = 1 - Math.pow(1 - v, 1.4); return [lerp(190, 560, u), lerp(1080, 1508, u), lerp(0.46, 0.84, u)]; };
HL.H3.dist = t => { const v = clamp((t - 35.62) / (36.24 - 35.62)), u = 1 - Math.pow(1 - v, 1.4); return u * 1050 + (t < 35.62 ? (t - 35.62) * 1700 : 0); };
HL.bakiPose = (() => {
    const run = d => { const gt = HL.gait(d + 230, { stride: 470, duty: 0.34, lift: 90, dir: 1 });
        return { fd: 1, yaw: 0.3, lean: 0.22, hipY: -424 * 0.78 + 14 * gt.bob, legL: gt.legL, legR: gt.legR,
            armL: { w: K => P4.add(K.face.brow, [-10, -70]), hand: 'open', bend: 1, front: true }, armR: { w: [80 + 70 * gt.sw, -400], hand: 'fist', bend: -1 },
            head: { ex: { yaw: 0.3, pitch: 0.2, wide: 0.9, browUp: 1, browIn: 1, squint: 0.4, jaw: 0.35 } } }; };
    const cower = { fd: 1, yaw: 0.25, lean: 0.2, bend: 0.25, hipY: -320, legL: { f: [-40, 0], bend: 1 }, legR: { f: [50, 0], bend: -1 }, shrug: 0.9,
        armL: { w: K => P4.add(K.face.brow, [-30, -60]), hand: 'open', bend: 1, front: true }, armR: { w: K => P4.add(K.face.brow, [60, -50]), hand: 'open', bend: -1, front: true },
        head: { ex: { yaw: 0.2, pitch: 0.4, squint: 1, browIn: 1, browUp: 0.6, jaw: 0.3 } } };
    const pulled = { fd: 1, yaw: 0.3, lean: 0.3, bend: 0.1, hipY: -330, legL: { f: [-70, 0], bend: 1 }, legR: { f: [60, 0], bend: -1 }, shrug: 0.5,
        armL: { w: [140, -560], hand: 'open', bend: 1, front: true }, armR: { w: K => P4.add(K.face.brow, [60, -40]), hand: 'open', bend: -1, front: true },
        head: { ex: { yaw: 0.35, pitch: 0.15, wide: 1, browUp: 1, browIn: 1, jaw: 0.4 } } };
    const cling = { fd: 1, yaw: 0.4, lean: 0.12, bend: 0.08, hipY: -336, legL: { f: [-30, 0], bend: 1 }, legR: { f: [40, 0], bend: -1 }, shrug: 0.6,
        armL: { w: [150, -470], hand: 'grip', bend: 1, front: true }, armR: { w: [170, -450], hand: 'grip', bend: -1 },
        head: { ex: { yaw: -0.1, pitch: -0.2, lookX: -0.4, lookY: -0.5, wide: 1, browUp: 1, browIn: 1, jaw: 0.3 } } };
    return t => t < 36.2 ? run(HL.H3.dist(t)) : HU.seq([[36.2, run(HL.H3.dist(36.2))], [36.27, cower], [36.6, cower], [36.8, pulled], [37.05, cling]], t);
})();
HL.H3.bakiAt = t => { const [x, y, s] = HL.H3.path(t + 0.03), k = smooth(clamp((t - 36.716) / 0.35)); return [x + 110 * s + k * 120, y + 6 + k * (1500 - y - 6), s * 1.02]; };
HL.nebetPose = (bakiSh) => {
    const call = { fd: -1, yaw: -0.3, lean: 0.12, hipY: -440, legL: { f: [-50, 0] }, legR: { f: [60, 0] },
        armL: { w: [-250, -600], hand: 'open', bend: -1, front: true, ha: 0.35 }, armR: { w: [120, -720], hand: 'grip', bend: -1 },
        head: { ex: { yaw: -0.36, pitch: -0.05, wide: 0.9, browUp: 1, browIn: 1, jaw: 0.5 } } };
    const call2 = Object.assign({}, call, { armL: { w: [-215, -640], hand: 'cup', bend: -1, front: true, ha: -0.35 }, head: { ex: { yaw: -0.38, wide: 0.9, browUp: 1, browIn: 1, jaw: 0.25 } } });
    const flinch = Object.assign({}, call, { lean: -0.05, shrug: 0.8, armL: { w: K => P4.add(K.face.mouth, [-10, 50]), hand: 'cover', bend: 1, front: true }, head: { ex: { yaw: -0.3, squint: 0.8, browIn: 1, browUp: 0.7, jaw: 0.3, pitch: 0.15 } } });
    const reach = Object.assign({}, call, { lean: 0.3, bend: 0.12, legL: { f: [-140, 0] }, armL: { w: K => bakiSh(K), hand: 'open', bend: 1, front: true, pin: true }, head: { ex: { yaw: -0.4, pitch: 0.2, wide: 1, browUp: 1, browIn: 1, jaw: 0.35, lookY: 0.3 } } });
    const grab = Object.assign({}, reach, { lean: -0.1, x: 70, legL: { f: [-60, 0] }, legR: { f: [90, 0] }, armL: { w: K => bakiSh(K), hand: 'grip', bend: 1, front: true, pin: true }, armR: { w: K => bakiSh(K, 1), hand: 'grip', bend: -1, front: true, pin: true }, head: { ex: { yaw: -0.3, pitch: 0.25, browUp: 0.8, browIn: 1, jaw: 0.2, lookY: 0.4 } } });
    const hold = Object.assign({}, grab, { lean: -0.02, x: 90, head: { ex: { yaw: -0.5, pitch: -0.3, lookX: -0.6, lookY: -0.6, wide: 1, browUp: 1, browIn: 1, jaw: 0.4 } } });
    return t => HU.seq([[35.82, call], [36.0, call2], [36.12, call], [36.25, call2], [36.29, flinch], [36.45, flinch], [36.6, reach], [36.716, grab], [37.12, grab], [37.24, hold]], t);
};
HL.shotH3 = function (ctx, t, lt, dur) {
    const S = HL.H3, B = S.B, { LT, fl, side } = HL.lightOf(B, t, { side0: -0.6, rim0: '#ffb070' }), flAll = HL.flashAt(B, t);
    const wind = HL.wind(t), g = clamp((wind - 0.2) / 0.15, 0.4, 1.5);
    const z = 1.17 + 0.05 * smooth(clamp(lt / dur)), panx = lerp(40, -30, smooth(clamp(lt / 0.9))), cx = 700, cy = 1290;
    const cam = () => { ctx.translate(cx + panx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); };
    ctx.save(); cam();
    HL.sky(ctx, t, lt + 3.6, B, { y1: 1100, hy: -120, ly: 160, lx: -560 });
    for (const e of B) HL.bolt(ctx, e, t, 'h3');
    ctx.drawImage(HL.palace(0), -200, -250, 930, 1650); if (flAll > 0.02) { ctx.globalAlpha = clamp(flAll); ctx.drawImage(HL.palace(1), -200, -250, 930, 1650); ctx.globalAlpha = 1; }
    // a roof burning at the far end of the street
    const jobs = [];
    for (let i = 0; i < 5; i++) { const fx = 300 + i * 26; HL.flame(ctx, fx, 662, 26, 70 + 30 * hash(i), t, 300 + i, 0.9, wind * 1.5); }
    HL.smoke(ctx, 340, 640, t, 61, { t0: 30, n: 8, rise: 520, drift: 420, r: 50, a: 0.5, rate: 0.7, c: '#3a3236', fire: 1.2 }); jobs.push([340, 640, 420, 0.5]);
    HL.hail(ctx, t, { t0: 35.0, n: 70, P: 0.8, z0: 0, z1: 0.3, yTop: -60, ground: (zz) => lerp(1040, 1200, zz / 0.3), r: zz => lerp(2, 5, zz / 0.3), v: 2200, wind: 0.32, seed: 51, x0: -100, x1: 600, A: 0.85, restFor: 0.3 });
    ctx.drawImage(HL.door(), -40, 0);
    HL.pile(ctx, t, 35.4, 37.7, 260, 53, j => { const zz = hash(j * 1.9 + 0.4); return [lerp(-40, 580, hash(j * 2.3 + 0.1)), lerp(1050, 1920, zz), zz]; }, { r: zz => lerp(2.5, 10, zz) });
    // the jar on the step until a stone bursts it on the clap
    if (t < S.JAR) W4.jar(ctx, S.jar[0], S.jar[1], 1.25, LT.Lw, { c: '#b46a3e', band: 'rgba(40,70,100,0.7)' });
    else { ctx.save(); ctx.fillStyle = '#8a4a2a'; for (let k = 0; k < 6; k++) { const a = -0.5 + k * 0.62, d = 30 + k * 7; ctx.save(); ctx.translate(S.jar[0] + Math.cos(a) * d, S.jar[1] - 4 + Math.sin(a) * 5); ctx.rotate(a + k); ctx.beginPath(); ctx.moveTo(-16, -5); ctx.lineTo(18, -9); ctx.lineTo(12, 9); ctx.lineTo(-14, 7); ctx.fill(); ctx.restore(); } ctx.restore();
        ctx.fillStyle = `rgba(60,80,110,${0.5 * clamp((t - S.JAR) / 0.2)})`; ctx.beginPath(); ctx.ellipse(S.jar[0] + 20, S.jar[1] + 6, 70 * clamp((t - S.JAR) / 0.3) + 10, 10, 0, 0, TAU); ctx.fill(); }
    // the family: Nebet in the doorway, Baki, Ipy (nearest); hands that touch share one point
    const FF = 0.75, [Fc, fx] = HL.flayer('h3f', ctx, FF);
    const ip = HL.H3.path(t), bk = S.bakiAt(t), nx = 900, ny = 1504, ns = 0.84;
    const Pb = C4.baki, bfn = HL.bakiPose, bl = LIVE.pose(bfn, t, { seed: (Pb.seed || 1) * 0.13, P: Pb }).pose, KB = HU.skel(Pb, HU.pose(bl), t);
    const bShScr = k => { const p = k ? KB.S.shR : KB.S.shL; return [bk[0] + p[0] * bk[2], bk[1] + p[1] * bk[2]]; };
    const bakiSh = (K, k) => { const q = bShScr(k); return [(q[0] - nx) / ns + (k ? 10 : -10), (q[1] - ny) / ns + 20]; };
    const look = { wind: 0.6 * g, live: {} };
    HU.drawLive(fx, nx, ny, ns, C4.nebet, HL.nebetPose(bakiSh), LT.Lt, t, Object.assign({ L: LT.L }, look, { live: { seed: 3.1 } }));
    HU.drawLive(fx, bk[0], bk[1], bk[2], Pb, bfn, LT.Lt, t, Object.assign({ L: LT.L }, look, { live: { seed: 2.7 } }));
    let bask = null;
    HU.drawLive(fx, ip[0], ip[1], ip[2], C4.ipy, HL.ipyPose, LT.Lt, t, Object.assign({ L: LT.L }, look, { live: { seed: 1.9 }, props: (c, K, arms, st) => {
        if (st !== 'front') return; const a = arms.L.Wr, b = arms.R.Wr, m = P4.v(a, b, 0.5), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        c.save(); c.translate(m[0], m[1] - 10); c.rotate(ang + Math.PI); W4.basket(c, 0, 0, 2.3, LT.Lw, 15, { c: '#a8804a' }); c.restore();
        const q = c.getTransform().transformPoint(new DOMPoint(m[0], m[1] - 40)); bask = [q.x, q.y]; } }));
    HL.shadow(ctx, Fc, FF, 1508, { a: 0.3 + 0.35 * fl, k: 0.12, skew: -side * 0.8, blur: 5, c: 'rgb(40,28,40)' });
    for (const [x, y, s] of [[ip[0], ip[1], ip[2]], [bk[0], bk[1], bk[2]], [nx, ny, ns]]) P4.contact(ctx, x, y + 2, 120 * s, 14 * s, 0.45);
    HL.flayerDraw(ctx, Fc, FF);
    HL.pile(ctx, t, 35.6, 37.7, 50, 71, j => [lerp(560, 1100, hash(j * 2.3)), 1503 + hash(j * 3.1) * 30, 0.7], { r: () => 7 });
    // stones that strike the basket burst and fly off it
    if (bask) for (const [th, dx, sd] of [[35.95, -20, 1], [36.18, 30, 2], [36.52, 0, 3], [36.85, -40, 4], [37.02, 50, 5], [37.36, 10, 6], [37.5, -30, 7]]) {
        const d = t - th; if (d < -0.06 || d > 0.6) continue;
        if (d < 0) { const sp = 3800, p = [bask[0] + dx + 0.32 * sp * d, bask[1] + sp * d]; HL.drawStone(ctx, p, P4.nrm([0.32, 1]), sp * 0.016, 11, sd, sd, 1); continue; }
        if (d < 0.08) glow(ctx, bask[0] + dx, bask[1], 60, '#eef4ff', 0.7 * (1 - d / 0.08), 'lighter');
        for (let j = 0; j < 3; j++) { const vx = (j - 1) * 160 + 140, vy = -380 - j * 90, p = [bask[0] + dx + vx * d, bask[1] + vy * d + 1500 * d * d]; HL.groundStone(ctx, p[0], p[1], j ? 5 : 9, sd + j, 0, clamp(1 - d / 0.6)); }
    }
    ST4.impact(ctx, t, S.JAR, S.jar[0], S.jar[1] - 70, 1.4, { frag: [['#eef6ff', 10], ['#b46a3e', 16]], seed: 9, floor: 1540, wind: 0.3 });
    HL.hail(ctx, t, { t0: 35.0, n: 110, P: 0.75, z0: 0.3, z1: 0.8, yTop: -60, ground: (zz) => lerp(1200, 1900, (zz - 0.3) / 0.5), r: zz => lerp(4, 12, (zz - 0.3) / 0.5), v: zz => lerp(2600, 3600, zz), wind: 0.32, seed: 57, x0: -100, x1: 640, shatter: 0.35, dust: '150,140,120', restFor: 0.6 });
    ctx.restore();
    ST4.grade(ctx, 0.55, flAll, { c: '#4a5480', top: 0.18 });
    ctx.save(); cam();
    // the lamp inside throws warm light out over the step and the family's backs
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 880, 1000, 0, 700, [[0, 'rgba(255,160,80,0.42)'], [0.55, 'rgba(255,140,70,0.14)'], [1, 'rgba(255,140,70,0)']]); ctx.fillRect(180, 300, 1400, 1400); ctx.restore();
    HL.light(ctx, jobs.map(j => [j[0], j[1], j[2], j[3], '#ff7a2a']), 0.8);
    HL.curtain(ctx, t, 0, 1920, 0.14, { s: 1.3, v: 2700, wind: 0.32 });
    HL.hail(ctx, t, { t0: 35.0, n: 22, P: 0.7, z0: 0.8, z1: 1, yTop: -160, ground: () => 2060, r: zz => lerp(16, 28, (zz - 0.8) / 0.2), v: zz => lerp(3600, 4500, zz), wind: 0.32, seed: 59, A: 0.95, fl: flAll, shutter: 0.016, x0: -200, x1: 700 });
    ctx.restore();
    HL.flashWash(ctx, B, t, { R: 1400 });
};
F5.shot(HL.T.h3, HL.T.h4, HL.shotH3, HL.POST);

// ================================================================ reduced-resolution figure layers
// A painted figure costs in proportion to its device area (every part runs its blur passes over the figure's box), so
// the figures of this sequence are painted into a layer at a fraction f of full resolution and laid on the frame
// scaled up (at f = 0.75 the difference is a hair of softness on the ink lines; the cost is about halved). The same
// small layer gives the cast shadow cheaply. Background figures go lower, with a touch of blur (depth of field).
HL.flayer = function (key, ctx, f) {
    const c = pooled('HL_fl' + key, Math.ceil(W * f), Math.ceil(H * f)), x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, c.width, c.height);
    const m = ctx.getTransform(); x.setTransform(m.a * f, m.b * f, m.c * f, m.d * f, m.e * f, m.f * f);
    return [c, x];
};
HL.flayerDraw = function (ctx, c, f, blur = 0, a = 1) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingQuality = 'high'; ctx.globalAlpha = a; if (blur) ctx.filter = `blur(${blur}px)`;
    ctx.drawImage(c, 0, 0, c.width, c.height, 0, 0, c.width / f, c.height / f); ctx.restore();
};
// the layer's silhouette thrown on the ground line gy (screen): flattened by k, sheared by skew (+ = to the right)
HL.shadow = function (ctx, c, f, gy, o = {}) {
    const s = pooled('HL_shT', c.width, c.height), sx = s.getContext('2d');
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-over'; sx.globalAlpha = 1; sx.clearRect(0, 0, s.width, s.height);
    sx.drawImage(c, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = o.c || 'rgb(40,30,50)'; sx.fillRect(0, 0, s.width, s.height); sx.globalCompositeOperation = 'source-over';
    const k = o.k ?? 0.2, sk = o.skew ?? 0.8;
    ctx.save(); ctx.setTransform(1 / f, 0, -sk / f, -k / f, sk * gy, gy + k * gy); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = o.a ?? 0.5; ctx.filter = `blur(${(o.blur ?? 4) * f}px)`;
    if (o.clip) { ctx.beginPath(); ctx.rect(0, 0, s.width, gy * f); ctx.clip(); }
    ctx.drawImage(s, 0, 0); ctx.restore();
};

// ================================================================ H4 · Pharaoh at the window of his palace (37.612-39.403)
HL.H4 = {
    B: [{ t: 37.62, a: [180, 140], b: [120, 700], seed: 951, k: 0.55, w: 0.7, branches: 3, side: -1, dx: 200, dy: 300, dr: 700, noFoot: true },
        { t: 38.060, a: [380, 120], b: [330, 980], seed: 957, k: 0.6, w: 0.8, branches: 4, side: -1, dx: 360, dy: 300, dr: 800 },
        { t: 38.508, a: [250, 100], b: [300, 1180], seed: 963, k: 1.3, w: 1.7, branches: 7, side: -1, dx: 280, dy: 300, dr: 1100 },
        { t: 39.15, a: [100, 160], b: [60, 620], seed: 969, k: 0.4, w: 0.6, branches: 2, side: -1, dx: 100, dy: 300, dr: 600, noFoot: true }],
    open: [70, 470, 150, 1386],   // x0, x1, y0, y1 of the opening (between the columns)
    PX: 700, PY: 1790, PS: 1.3,
};
// the city far below the palace: flat roofs, palms, the river, under the storm (cached)
HL.h4city = () => W4.cache('HL_h4city', 560, 700, (x) => {
    const Lw = W4.light([0.5, 0.8], 'rgba(220,224,255,0.3)', 'rgba(30,30,60,0.55)');
    x.translate(0, -800);
    x.fillStyle = '#5e6080'; x.beginPath(); x.moveTo(0, 1000); for (let i = 0; i <= 12; i++) x.lineTo(i * 50, 980 - 20 * Math.sin(i * 0.8) - 12 * Math.sin(i * 2.2)); x.lineTo(560, 1000); x.fill();
    x.fillStyle = 'rgba(190,196,220,0.55)'; x.fillRect(0, 1000, 560, 10);
    for (let row = 0; row < 7; row++) {
        const y = 1020 + row * row * 9 + row * 22, sc = 0.25 + row * 0.12;
        for (let i = 0; i < 16; i++) { const hx = -20 + i * 40 * sc * 2.2 + (row % 2) * 24 + hash(i + row * 7) * 20, hw = 50 * sc * (1 + hash(i * 3.1 + row)), hh = 30 * sc * (1 + hash(i * 1.7 + row * 3)); if (hx > 600) break;
            x.fillStyle = HL.hex(mix(W4.PLASTER[(i + row) % W4.PLASTER.length], '#5a5a78', 0.35 - row * 0.03)); x.fillRect(hx, y - hh, hw, hh + 40); x.fillStyle = 'rgba(30,24,30,0.35)'; x.fillRect(hx, y - hh, hw, 4 * sc); x.fillStyle = 'rgba(20,14,16,0.6)'; x.fillRect(hx + hw * 0.4, y - hh * 0.5, 6 * sc, 9 * sc); }
        if (row % 2) for (let i = 0; i < 5; i++) W4.palm(x, 40 + i * 120 + hash(i * 9 + row) * 50, y + 4, 0.08 + row * 0.03, 600 + i + row * 10, 0, { L: Lw, noDates: true, frond: '#45564c', trunk: '#5a5664', lean: 0.3 });
    }
    W4.fade(x, 0, 900, 560, 200, '#8a8caa', 0.3);
});
// the loggia: the painted hall on the right, two papyrus columns framing the opening, the parapet and terrace outside,
// the polished floor; the opening itself is left clear for the storm (cached)
HL.loggia = () => W4.cache('HL_loggia', W, H, (x) => {
    const Lw = W4.light([-0.6, 0.8], 'rgba(255,200,140,0.25)', 'rgba(10,8,20,0.7)'), [o0, o1, oy0, oy1] = HL.H4.open;
    // the terrace beyond the opening and its parapet
    x.fillStyle = lg(x, 0, oy1 + 50, 0, 1560, [[0, '#6a6278'], [1, '#4a4458']]); x.fillRect(o0 - 40, oy1 + 50, o1 - o0 + 80, 1560 - oy1 - 50);
    P4.paint(x, [o0 - 40, oy1 - 20, o1 + 40, oy1 + 70], [P4.poly([[o0 - 30, oy1 + 60], [o0 - 30, oy1], [o1 + 30, oy1], [o1 + 30, oy1 + 60]])], '#b8a888', W4.look(Lw, { tex: 'plaster', texA: 0.5, core: 0.6 }), a => { a.fillStyle = 'rgba(40,30,40,0.5)'; for (let i = 0; i < 9; i++) a.fillRect(o0 + i * 50, oy1 + 14, 22, 40); a.fillStyle = 'rgba(255,240,220,0.4)'; a.fillRect(o0 - 30, oy1, o1 - o0 + 60, 5); });
    // the hall: dark plaster painted with columns of glyphs and a frieze; the lintel over the opening with the winged sun
    const wallPath = new Path2D(); wallPath.rect(0, 0, W, 1580); wallPath.rect(o0, oy0, o1 - o0, oy1 + 60 - oy0 + (1560 - oy1 - 60));
    x.save(); x.clip(wallPath, 'evenodd');
    x.fillStyle = lg(x, 520, 0, W, 0, [[0, '#4a3a34'], [1, '#2e2424']]); x.fillRect(0, 0, W, 1580);
    P4.texAtop(x, 'plaster', 0.5, 'overlay', 1.2);
    x.fillStyle = '#c8a860'; x.fillRect(560, 230, 520, 10);
    for (let i = 0; i < 6; i++) QT.glyphColumn(x, 620 + i * 80, 260, 1180, 970 + i, 1.15);
    x.fillStyle = 'rgba(20,14,18,0.45)'; x.fillRect(560, 230, 520, 1000);
    QT.khekher(x, 520, W, 150, 70);
    x.fillStyle = '#1c2448'; x.fillRect(0, 0, W, 60); for (let i = 0; i < 26; i++) { x.fillStyle = '#c8a04a'; x.beginPath(); x.arc(20 + i * 42, 20 + (i % 2) * 18, 4, 0, TAU); x.fill(); }
    x.fillStyle = '#3a2e2e'; x.fillRect(0, 60, W, 90);
    QT.wingedSun(x, (o0 + o1) / 2, 105, 420);
    x.restore();
    // the columns framing the opening
    QT.papyrusColumn(x, o0 - 6, oy0 - 10, 1580, 50, Lw, 1); QT.papyrusColumn(x, o1 + 30, oy0 - 10, 1580, 56, Lw, 2);
    // the floor: polished dark stone receding to the wall, faint joints
    x.fillStyle = lg(x, 0, 1560, 0, H, [[0, '#3a3034'], [1, '#1a1418']]); x.fillRect(0, 1560, W, H - 1560);
    x.strokeStyle = 'rgba(120,100,90,0.25)'; x.lineWidth = 2; for (let i = 0; i < 6; i++) { const y = 1580 + i * i * 14 + i * 20; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
    for (let i = -6; i < 12; i++) { x.beginPath(); x.moveTo(540 + i * 60, 1560); x.lineTo(540 + i * 160, H); x.stroke(); }
    // the lamp stand on the right in the hall
    QT.lampStand(x, 1000, 1640, 620, Lw);
});
HL.pharaohPose = (() => {
    const T = HL.H4, colW = [(T.open[1] + 72 - T.PX) / T.PS, (1060 - T.PY) / T.PS];
    const base = { fd: -1, legL: { f: [-70, 0], bend: -1 }, legR: { f: [60, 0], bend: -1 } };
    const P = o => Object.assign({}, base, o);
    const sternum = K => P4.add(P4.v(K.S.shL, K.S.shR, 0.5), [0, 80]);
    const stare = P({ yaw: -0.36, lean: 0.07, shrug: 0.25, armL: { w: colW, hand: 'grip', bend: 1, front: true, ha: -0.4 }, armR: { w: [60, -380], hand: 'claw', bend: -1 },
        head: { ex: { yaw: -0.4, pitch: -0.08, lookX: -0.35, lookY: -0.15, wide: 0.75, browUp: 0.7, browIn: 0.8, jaw: 0.14, press: 0.1 } } });
    const flick = P(Object.assign({}, stare, { shrug: 0.5, head: { ex: { yaw: -0.36, pitch: 0.06, squint: 0.7, browIn: 1, browDown: 0.3, jaw: 0.1, press: 0.5 } } }));
    const recoil = P({ x: 46, yaw: -0.28, lean: -0.15, bend: -0.06, hipY: -436, shrug: 0.7, legL: { f: [-20, 0], bend: -1 }, legR: { f: [90, 0], bend: -1 },
        armL: { w: [-140, -640], hand: 'open', bend: 1, front: true, ha: 0.3 }, armR: { w: sternum, hand: 'cover', bend: -1, front: true, ha: -0.5 },
        head: { ex: { yaw: -0.26, pitch: -0.14, lookX: -0.4, lookY: -0.1, wide: 1.2, browUp: 1, browIn: 0.9, jaw: 0.55 } } });
    const turn = P({ x: 40, yaw: 0.12, lean: -0.03, hipY: -440, shrug: 0.45, legL: { f: [-30, 0], bend: -1 }, legR: { f: [80, 0], bend: -1 },
        armL: { w: [-70, -430], hand: 'relax', bend: 1 }, armR: { w: sternum, hand: 'cover', bend: -1, front: true, ha: -0.5 },
        head: { ex: { yaw: 0.26, pitch: 0.06, lookX: 0.3, lookY: 0.08, wide: 0.6, browUp: 1, browIn: 1, jaw: 0.2, tear: 0.4 } } });
    const say = [[38.98, 0.34], [39.05, 0.08], [39.11, 0.3], [39.18, 0.12], [39.25, 0.36], [39.33, 0.06]];
    return t => {
        const p = HU.seq([[37.4, stare], [38.04, stare], [38.08, flick], [38.22, stare], [38.49, stare], [38.6, recoil], [38.93, recoil], [39.16, turn]], t);
        if (t > 38.95) { let j = 0.2; for (let i = 0; i < say.length - 1; i++) if (t >= say[i][0] && t < say[i + 1][0]) j = lerp(say[i][1], say[i + 1][1], smooth((t - say[i][0]) / (say[i + 1][0] - say[i][0]))); if (t >= say[say.length - 1][0]) j = 0.06; p.head = Object.assign({}, p.head, { ex: Object.assign({}, p.head.ex, { jaw: j }) }); }
        return p;
    };
})();
HL.servantPose = t => HU.seq([[37.4, { fd: 1, yaw: 0.2, lean: -0.1, bend: 0.2, hipY: -400, shrug: 0.8, legL: { f: [-70, 0] }, legR: { f: [50, 0] }, armL: { w: [-30, -640], hand: 'grip', bend: 1, front: true }, armR: { w: [110, -560], hand: 'open', bend: -1, front: true }, head: { ex: { yaw: 0.1, pitch: 0.3, wide: 1, browUp: 1, browIn: 1, jaw: 0.2 } } }],
    [38.5, { fd: 1, yaw: 0.2, lean: -0.1, bend: 0.2, hipY: -400, shrug: 0.8, legL: { f: [-70, 0] }, legR: { f: [50, 0] }, armL: { w: [-30, -640], hand: 'grip', bend: 1, front: true }, armR: { w: [110, -560], hand: 'open', bend: -1, front: true }, head: { ex: { yaw: 0.1, pitch: 0.3, wide: 1, browUp: 1, browIn: 1, jaw: 0.2 } } }],
    [38.62, { fd: 1, yaw: 0.3, lean: -0.2, bend: 0.35, hipY: -360, shrug: 1, legL: { f: [-90, 0] }, legR: { f: [40, 0] }, armL: { w: [-10, -600], hand: 'grip', bend: 1, front: true }, armR: { w: K => P4.add(K.face.brow, [40, -30]), hand: 'open', bend: -1, front: true }, head: { ex: { yaw: 0.3, pitch: 0.45, squint: 1, browIn: 1, jaw: 0.3 } } }]], t);
HL.shotH4 = function (ctx, t, lt, dur) {
    const S = HL.H4, B = S.B, [o0, o1, oy0, oy1] = S.open, flAll = HL.flashAt(B, t), wind = HL.wind(t), g = clamp((wind - 0.2) / 0.15, 0.4, 1.5);
    // the light: lamp-warm from the right in the dark, cold from the opening on every strike
    const LT = QT.lit(lerp(0.55, -0.75, clamp(flAll * 1.5)), HL.hex(mix('#8a5a34', '#eef2ff', clamp(flAll))), '#0c0a14', HL.hex(mix('#ffa860', '#ffffff', clamp(flAll))), { rimK: 0.5 + 0.5 * flAll, rimA: 0.4 + 0.4 * flAll });
    const z = 1.0 + 0.1 * smooth(clamp(lt / dur)), cx = S.PX - 20, cy = 700, shake = HL.hit([38.508], t, 0.08) * 4;
    const cam = () => { ctx.translate(cx + noise1(t * 40, 5) * shake, cy + noise1(t * 40, 6) * shake); ctx.scale(z, z); ctx.translate(-cx, -cy); };
    ctx.save(); cam();
    // outside: the storm over the city, strikes, fires in the streets, hail streaming past the opening
    ctx.save(); ctx.beginPath(); ctx.rect(o0 - 60, 0, o1 - o0 + 120, oy1 + 80); ctx.clip();
    HL.sky(ctx, t, lt + 5.4, B, { y1: 1000, hy: -140, ly: 420, lx: -700, hx: -700 });
    ctx.drawImage(HL.h4city(), o0 - 40, 800);
    const jobs = [];
    for (const [fx, fy, n, sd] of [[150, 1040, 4, 1], [380, 1110, 5, 2], [260, 1200, 3, 3]]) { for (let i = 0; i < n; i++) HL.flame(ctx, fx + i * 12, fy, 12, 34 + 20 * hash(i + sd), t, sd * 10 + i, 0.9, wind * 1.6); HL.smoke(ctx, fx + 20, fy - 10, t, 80 + sd, { t0: 30, n: 7, rise: 420, drift: 300, r: 34, a: 0.5, rate: 0.7, c: '#2e2628', fire: 1 }); jobs.push([fx + 20, fy - 10, 180, 0.4]); }
    for (const e of B) HL.bolt(ctx, e, t, 'h4');
    HL.veils(ctx, t, 300, oy1, 0.25, 9, { n: 6, wind: 0.32, c: '90,94,120' });
    HL.hail(ctx, t, { t0: 36.8, n: 90, P: 0.85, z0: 0, z1: 0.5, yTop: -60, x0: o0 - 100, x1: o1 + 60, ground: (zz) => lerp(1040, 1300, zz / 0.5), r: zz => lerp(2, 6, zz / 0.5), v: zz => lerp(2000, 2800, zz), wind: 0.32, seed: 61, A: 0.85, restFor: 0.2 });
    ctx.restore();
    // the hall
    ctx.drawImage(HL.loggia(), 0, 0);
    // stones bounce on the parapet and the terrace, a few skitter in across the floor
    HL.hail(ctx, t, { t0: 36.8, n: 46, P: 0.75, z0: 0.5, z1: 1, yTop: -60, x0: o0, x1: o1 + 20, ground: (zz, x) => zz < 0.62 ? oy1 + 2 : lerp(oy1 + 70, 1560, (zz - 0.62) / 0.38), r: zz => lerp(5, 10, zz), v: zz => lerp(2600, 3400, zz), wind: 0.32, seed: 63, shatter: 0.4, restFor: 0.6, A: 0.95 });
    HL.pile(ctx, t, 36.9, 39.5, 60, 65, j => { const zz = hash(j * 2.1); return [lerp(o0, o1 + 20, hash(j * 3.3)), zz < 0.3 ? oy1 + 2 : lerp(oy1 + 66, 1555, zz), zz]; }, { r: zz => lerp(3, 7, zz) });
    HL.pile(ctx, t, 37.0, 39.5, 24, 67, j => [lerp(500, 880, hash(j * 1.7)), lerp(1600, 1700, hash(j * 2.9)), 0.8], { r: () => 8 });
    // the flash pours in through the opening: a cold patch on the floor and the wall, barred by the column shadows
    if (flAll > 0.02) {
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        const fl = clamp(flAll), sh = (x0, x1) => { ctx.beginPath(); ctx.moveTo(x0, 1560); ctx.lineTo(x1, 1560); ctx.lineTo(x1 + 700, H + 200); ctx.lineTo(x0 + 700, H + 200); ctx.closePath(); };
        ctx.fillStyle = `rgba(170,184,255,${0.38 * fl})`; sh(o0 + 30, o1 - 10); ctx.fill();
        ctx.fillStyle = rg(ctx, 760, 700, 0, 700, [[0, `rgba(160,170,255,${0.25 * fl})`], [1, 'rgba(160,170,255,0)']]); ctx.fillRect(520, 0, W, 1560);
        ctx.restore();
    }
    // Pharaoh and, behind him in the dark, a servant with a lamp that gutters in the wind (soft: out of focus)
    const [Sc, sx] = HL.flayer('s', ctx, 0.5);
    let lampP = null;
    HU.drawLive(sx, 960, 1640, 0.74, C4.servant, HL.servantPose, LT.Lt, t, { L: LT.L, live: { seed: 4.4 }, props: (c, K, arms, st) => { if (st !== 'front') return; const q = c.getTransform().transformPoint(new DOMPoint(arms.L.Wr[0], arms.L.Wr[1] - 20)); lampP = [q.x * 2, q.y * 2]; } });
    HL.flayerDraw(ctx, Sc, 0.5, 2.2, 0.85);
    if (lampP) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#8a6a3a'; ctx.beginPath(); ctx.ellipse(lampP[0], lampP[1] + 8, 22, 9, 0, 0, TAU); ctx.fill(); QT.lampFlame(ctx, lampP, t, 5, 0.9 - 0.3 * flAll, 0.9 + 0.5 * noise1(t * 5, 3), 1.5); ctx.restore(); }
    const [Fc, fx] = HL.flayer('p', ctx, 0.8);
    HU.drawLive(fx, S.PX, S.PY, S.PS, C4.pharaoh, HL.pharaohPose, LT.Lt, t, { L: LT.L, wind: 0.5 * g, live: { seed: 9.3, gazeAmt: 0.5 } });
    HL.shadow(ctx, Fc, 0.8, S.PY, { a: 0.55 * clamp(flAll * 1.4), k: 0.1, skew: 1.6, blur: 5, c: 'rgb(20,16,40)' });
    HL.flayerDraw(ctx, Fc, 0.8);
    // a column's shadow falls across him with the near strike
    { const f = HL.strike(t, 38.508) * 1.2; if (f > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(30,30,60,${0.55 * clamp(f)})`; ctx.beginPath(); ctx.moveTo(o1 + 110, 0); ctx.lineTo(o1 + 220, 0); ctx.lineTo(o1 + 820, H); ctx.lineTo(o1 + 700, H); ctx.closePath(); ctx.fill(); ctx.restore(); } }
    // the linen curtain at the opening, blown in and snapping
    { const N = 12, top = [o1 - 20, oy0 + 10], pts = [], pts2 = [];
      for (let i = 0; i <= N; i++) { const u = i / N, bl = (90 + 260 * u) * (0.7 + 0.3 * g) + Math.sin(t * 9 - u * 5) * 40 * u + Math.sin(t * 17 - u * 9) * 14 * u;
          pts.push([top[0] + bl * 0.9 + 20 * Math.sin(u * 3 + t * 4), top[1] + u * 1150]); pts2.push([top[0] + bl * 0.9 + 70 + 30 * u + 26 * Math.sin(u * 4 - t * 7), top[1] + u * 1150 - 10 * u]); }
      const path = P4.path(pts.concat(pts2.reverse()), true, 0.3);
      ctx.save(); ctx.globalAlpha = 0.72; ctx.fillStyle = lg(ctx, top[0], 0, top[0] + 400, 0, [[0, '#e8e0cc'], [1, '#b8b0a0']]); ctx.fill(path); ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(60,50,40,0.4)'; ctx.lineWidth = 2; ctx.stroke(path); ctx.restore(); }
    ctx.restore();
    ST4.grade(ctx, 0.42, flAll, { c: '#3a3c66', top: 0.1, flashC: false });
    ctx.save(); cam();
    HL.light(ctx, jobs.map(j => [j[0], j[1], j[2], j[3], '#ff7a2a']).concat(lampP ? [[lampP[0], lampP[1], 900, 0.55 * (1 - 0.3 * flAll), '#ffa050']] : []), 0.75);
    HL.curtain(ctx, t, 0, oy1, 0.1, { s: 1.1, v: 2500, wind: 0.32 });
    ctx.restore();
    HL.flashWash(ctx, B, t, { R: 1300 });
};
F5.shot(HL.T.h4, HL.T.end, HL.shotH4, Object.assign({}, HL.POST, { vig: 0.62 }));
