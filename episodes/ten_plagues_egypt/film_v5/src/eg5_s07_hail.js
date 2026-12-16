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
// a hailstone: an irregular lump of layered ice, clear blue-grey at the rim, milky at the core, a hard specular glint
HL.stone = v => W4.cache('HL_stone' + v, 96, 96, (x) => {
    const r = rngFrom(900 + v * 17), N = 12, pts = [];
    for (let k = 0; k < N; k++) { const a = k / N * TAU + (r() - 0.5) * 0.28, rad = 40 * (0.74 + 0.26 * r()); pts.push([48 + Math.cos(a) * rad, 48 + Math.sin(a) * rad * (0.86 + 0.14 * r())]); }
    const p = P4.path(pts, true, 0.5);
    x.fillStyle = rg(x, 44, 46, 2, 44, [[0, '#f6f9fc'], [0.42, '#dbe5ef'], [0.78, '#a6b8cc'], [1, '#6c7e98']]); x.fill(p);
    x.save(); x.clip(p);
    x.globalAlpha = 0.5; x.filter = 'blur(3px)'; x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(44 + (r() - 0.5) * 8, 46 + (r() - 0.5) * 8, 15 + r() * 6, 12 + r() * 5, r() * 3, 0, TAU); x.fill();
    x.filter = 'none'; x.globalAlpha = 1;
    x.strokeStyle = 'rgba(255,255,255,0.28)'; x.lineWidth = 2.5; x.save(); x.translate(48, 48); x.scale(0.68, 0.68); x.translate(-48, -48); x.stroke(p); x.restore();
    x.strokeStyle = 'rgba(255,255,255,0.16)'; x.lineWidth = 2; x.save(); x.translate(48, 48); x.scale(0.42, 0.42); x.translate(-48, -48); x.stroke(p); x.restore();
    x.fillStyle = lg(x, 0, 10, 0, 90, [[0, 'rgba(30,40,64,0)'], [0.55, 'rgba(30,40,64,0.08)'], [1, 'rgba(30,40,64,0.42)']]); x.fillRect(0, 0, 96, 96);
    x.restore();
    x.strokeStyle = 'rgba(34,46,70,0.7)'; x.lineWidth = 2.6; x.stroke(p);
    x.fillStyle = 'rgba(255,255,255,0.96)'; x.beginPath(); x.ellipse(32, 29, 8, 4.5, -0.6, 0, TAU); x.fill(); x.beginPath(); x.arc(41, 25, 2.2, 0, TAU); x.fill();
});
// the motion streak behind a falling stone (tapered, brightest at the stone)
HL.streak = () => W4.cache('HL_streak', 32, 512, (x) => {
    x.filter = 'blur(2px)';
    const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, 'rgba(220,232,250,0)'); g.addColorStop(0.7, 'rgba(226,236,252,0.32)'); g.addColorStop(1, 'rgba(240,246,255,0.7)');
    x.fillStyle = g; x.beginPath(); x.moveTo(15, 4); x.lineTo(17, 4); x.lineTo(28, 500); x.quadraticCurveTo(16, 512, 4, 500); x.closePath(); x.fill();
});
// draw one stone with its streak: head p, unit direction d, streak length L, radius rad, spin angle
HL.drawStone = function (ctx, p, d, L, rad, spin, v, a = 1, fl = 0) {
    ctx.globalAlpha = a;
    if (L > rad * 1.2) { ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(Math.atan2(d[1], d[0]) - Math.PI / 2); ctx.drawImage(HL.streak(), -rad * 0.95, -L, rad * 1.9, L + rad * 0.3); ctx.restore(); }
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(spin); ctx.drawImage(HL.stone(v % 8), -rad * 1.2, -rad * 1.2, rad * 2.4, rad * 2.4);
    if (fl > 0.05) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * fl * 0.55; ctx.drawImage(HL.stone(v % 8), -rad * 1.2, -rad * 1.2, rad * 2.4, rad * 2.4); }
    ctx.restore(); ctx.globalAlpha = 1;
};
// a resting / bouncing stone on the ground: contact shadow, then the stone
HL.groundStone = function (ctx, x, y, rad, v, lift, a = 1) {
    const sh = clamp(1 - lift / (rad * 6));
    if (sh > 0.05) { ctx.globalAlpha = a * 0.45 * sh; ctx.fillStyle = '#141020'; ctx.beginPath(); ctx.ellipse(x + rad * 0.35, y + rad * 0.12, rad * 1.15, rad * 0.42, 0, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = a; ctx.save(); ctx.translate(x, y - lift - rad * 0.55); ctx.rotate(v * 1.7 + lift * 0.05); ctx.drawImage(HL.stone(v % 8), -rad * 1.2, -rad * 1.2, rad * 2.4, rad * 2.4); ctx.restore(); ctx.globalAlpha = 1;
};

// ================================================================ hail: fall, impact, shatter, bounce
// o: t0, n, P (respawn period), z0..z1 (depth band of this layer, 0 far … 1 near; drawn far to near), x0..x1 (landing
// range), yTop, ground(z, x) -> landing y, v(z) screen speed px/s, r(z) radius, wind (dx per dy, or fn(t)), seed,
// shatter, dens(ts) -> 0..1 (spawn density over time), surf [[x0, x1, y, z0, z1]] (roofs, rocks, baskets: stones land
// there first), A alpha, fl (lightning 0..1), dust ('r,g,b'), restFor (s a landed stone stays), bounce (k)
HL.hail = function (ctx, t, o) {
    const n = o.n || 200, P = o.P || 1.1, seed = o.seed || 1, A = o.A ?? 1, fl = o.fl || 0, z0 = o.z0 ?? 0, z1 = o.z1 ?? 1;
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
        const z = lerp(z0, z1, (i + hash(i * 3.17 + seed)) / n), off = hash(i * 1.37 + seed) * P;
        const tl = t - o.t0 - off; if (tl < 0) continue;
        const cyc = Math.floor(tl / P), lt = tl - cyc * P, ts = o.t0 + off + cyc * P, h = k => hash(i * 7.31 + cyc * 13.7 + seed * 3.1 + k * 0.917);
        if (o.until != null && ts > o.until) continue;
        if (o.dens && h(9) > o.dens(ts)) continue;
        const rad = (o.r ? o.r(z) : lerp(2, 16, z * z)) * (0.55 + 0.75 * h(8) * h(8)), v = (o.v ? o.v(z) : lerp(1600, 4200, z)) * (0.9 + 0.2 * h(7));
        const wind = typeof o.wind === 'function' ? o.wind(ts) : (o.wind ?? 0.3);
        const xl = lerp(o.x0 ?? -150, o.x1 ?? W + 150, h(2));
        let yG = o.ground(z, xl);
        if (o.surf) for (const [sx0, sx1, sy, sz0, sz1] of o.surf) if (xl > sx0 && xl < sx1 && z >= sz0 && z <= sz1 && sy < yG) { yG = sy; break; }
        const yTop = o.yTop ?? -120, T = (yG - yTop) / v, d = P4.nrm([wind, 1]);
        if (lt < T) {
            const y = yTop + v * lt, x = xl - wind * (yG - y);
            HL.drawStone(ctx, [x, y], d, v * (o.shutter ?? 0.03), rad, h(3) * 6 + lt * 9, Math.floor(h(4) * 8), A, fl * z);
            continue;
        }
        const q = lt - T;
        if (h(5) < (o.shatter ?? 0.35) * (0.6 + rad / 16)) {      // burst into chips and powder
            if (q > 0.42) continue;
            const k = 1 - q / 0.42, g = 2600 * (0.4 + z);
            if (q < 0.16) { ctx.globalAlpha = A * (1 - q / 0.16) * 0.7; ctx.drawImage(glowSprite('#eef4ff'), xl - rad * 3.4, yG - rad * 3.2, rad * 6.8, rad * 6.8); }
            if (o.dust) { const u = q / 0.42, rr = rad * (2 + 4 * u); ctx.globalAlpha = A * 0.4 * (1 - u); ctx.drawImage(glowSprite(`rgb(${o.dust})`), xl - rr + wind * 60 * u, yG - rr * 0.8 - rad * 2 * u, rr * 2, rr * 1.6); }
            for (let j = 0; j < 6; j++) {
                const hh = m => hash(i * 3.3 + j * 1.7 + cyc * 5.1 + m * 2.3 + seed), ang = -Math.PI / 2 + (hh(1) - 0.5) * 2.8, sp = (160 + 300 * hh(2)) * (0.35 + z);
                const px = xl + Math.cos(ang) * sp * q + wind * 120 * q, py = yG + Math.sin(ang) * sp * q + g * q * q; if (py > yG + 1) continue;
                ctx.globalAlpha = A * k; ctx.save(); ctx.translate(px, py); ctx.rotate(hh(3) * 6 + q * 20); const cr = rad * (0.25 + 0.3 * hh(4)); ctx.drawImage(HL.stone((j + i) % 8), -cr * 1.2, -cr * 1.2, cr * 2.4, cr * 2.4); ctx.restore();
            }
            ctx.globalAlpha = 1; continue;
        }
        // bounce twice (restitution ~0.35), skid downwind, then rest a while (it melts into the white ground)
        const g = 2600 * (0.4 + z), h1 = (rad * 2.4 + 50 * h(6) * z) * (o.bounce ?? 1), T1 = 2 * Math.sqrt(2 * h1 / g), h2 = h1 * 0.3, T2 = 2 * Math.sqrt(2 * h2 / g);
        const vx = (wind * 0.8 + (h(10) - 0.4) * 0.9) * (60 + 140 * z);
        let lift = 0, dx = 0;
        if (q < T1) { const u = q; lift = Math.max(0, Math.sqrt(2 * g * h1) * u - 0.5 * g * u * u); dx = vx * u; }
        else if (q < T1 + T2) { const u = q - T1; lift = Math.max(0, Math.sqrt(2 * g * h2) * u - 0.5 * g * u * u); dx = vx * (T1 + u * 0.6); }
        else { dx = vx * (T1 + T2 * 0.6); }
        const rest = o.restFor ?? 0.7, fade = clamp(1 - (q - T1 - T2 - rest) / 0.25);
        if (fade <= 0) continue;
        if (q < 0.1) { ctx.globalAlpha = A * (1 - q / 0.1) * 0.55; ctx.drawImage(glowSprite('#eef4ff'), xl - rad * 2.5, yG - rad * 2.4, rad * 5, rad * 5); ctx.globalAlpha = 1; }
        if (o.dust && q < 0.35) { const u = q / 0.35, rr = rad * (1.4 + 2.6 * u); ctx.globalAlpha = A * 0.3 * (1 - u); ctx.drawImage(glowSprite(`rgb(${o.dust})`), xl - rr + wind * 40 * u, yG - rr * 0.7, rr * 2, rr * 1.4); ctx.globalAlpha = 1; }
        HL.groundStone(ctx, xl + dx, yG, rad * 0.9, Math.floor(h(4) * 8), lift, A * fade);
    }
    ctx.restore();
};
// the white stones that pile up and stay: each appears at its own time between t0 and t1 (pos(j) -> [x, y, z])
HL.pile = function (ctx, t, t0, t1, m, seed, pos, o = {}) {
    if (t < t0) return;
    for (let j = 0; j < m; j++) {
        const ta = lerp(t0, t1, Math.pow(hash(j * 2.71 + seed), o.pow ?? 0.8)); if (t < ta) continue;
        const [x, y, z] = pos(j), rad = (o.r ? o.r(z) : lerp(1.6, 8, z)) * (0.55 + 0.7 * hash(j * 5.3 + seed)), u = Math.min(1, (t - ta) / 0.12);
        HL.groundStone(ctx, x, y, rad * (0.6 + 0.4 * u), Math.floor(hash(j * 9.1 + seed) * 8), 0, (o.a ?? 1));
    }
};
// far curtains of hail: a tile of thin streaks that scrolls down fast and leans with the wind
HL.curtainTile = () => W4.cache('HL_curtain', 512, 1024, (x) => {
    const r = rngFrom(77); x.lineCap = 'round';
    for (let i = 0; i < 900; i++) { const px = r() * 512, py = r() * 1024, L = 18 + r() * 46, a = 0.12 + r() * 0.35; x.strokeStyle = `rgba(226,234,250,${a})`; x.lineWidth = 0.8 + r() * 1.8;
        for (const dy of [0, -1024, 1024]) { x.beginPath(); x.moveTo(px, py + dy); x.lineTo(px, py + dy + L); x.stroke(); } }
});
HL.curtain = function (ctx, t, y0, y1, a, o = {}) {
    if (a <= 0.01) return;
    const tile = HL.curtainTile(), sc = o.s || 1, sp = (o.v || 2400) * sc, wind = o.wind ?? 0.3, oy = ((t * sp) % (1024 * sc)), ox = o.ox || 0;
    ctx.save(); ctx.beginPath(); ctx.rect(-200, y0, W + 400, y1 - y0); ctx.clip();
    ctx.globalAlpha = a; ctx.transform(1, 0, -wind, 1, wind * y1, 0);
    for (let y = y0 - 1024 * sc + oy; y < y1; y += 1024 * sc) for (let x = -400 + ((ox) % (512 * sc)); x < W + 600; x += 512 * sc) ctx.drawImage(tile, x, y, 512 * sc, 1024 * sc);
    ctx.restore();
};
// grey veils of hail hanging from the cloud base far away: slanted soft bands whose density drifts
HL.veils = function (ctx, t, yTop, yBot, a, seed, o = {}) {
    const n = o.n || 9, wind = o.wind ?? 0.3;
    ctx.save();
    for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n, x = lerp(-200, W + 200, u) + noise1(t * 0.3 + i * 3.1, seed) * 60 + t * 40 % 200, w = 90 + 120 * hash(i * 2.3 + seed), k = a * (0.55 + 0.45 * noise1(t * 0.8 + i * 1.7, seed + 2));
        if (k <= 0.02) continue;
        const g = ctx.createLinearGradient(0, yTop, 0, yBot); g.addColorStop(0, `rgba(${o.c || '170,176,200'},0)`); g.addColorStop(0.25, `rgba(${o.c || '170,176,200'},${k})`); g.addColorStop(1, `rgba(${o.c || '170,176,200'},${k * 0.7})`);
        ctx.fillStyle = g; ctx.beginPath(); const lean = wind * (yBot - yTop);
        ctx.moveTo(x - w * 0.5, yTop); ctx.lineTo(x + w * 0.5, yTop); ctx.lineTo(x + w * 0.7 + lean, yBot); ctx.lineTo(x - w * 0.7 + lean, yBot); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
};

// ================================================================ lightning
// a strike: the main channel and its branches with a bloom along it, the cloud base lit around its root, a ground
// flash at its foot. list entries: { t, a: [x, y], b: [x, y], seed, k, w (width) }
HL.flashAt = (list, t) => { let f = 0; for (const e of list) f = Math.max(f, ST4.strike(t, e.t) * (e.k ?? 1)); return f; };
HL.bolt = function (ctx, e, t, key) {
    const a = ST4.strike(t, e.t) * (e.k ?? 1); if (a <= 0.01) return;
    const segs = ST4.boltGeo('HL_' + key + e.seed, e.a, e.b, e.seed, { branches: e.branches ?? 6, disp: 0.4 }), w = e.w || 1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const main = segs[0].pts; for (let i = 0; i < main.length; i += 6) { const p = main[i]; ctx.globalAlpha = 0.22 * a; ctx.drawImage(glowSprite('#9aa8ff'), p[0] - 90 * w, p[1] - 90 * w, 180 * w, 180 * w); }
    ctx.globalAlpha = 0.55 * a; ctx.drawImage(glowSprite('#c8d0ff'), e.a[0] - 380, e.a[1] - 260, 760, 520);
    if (!e.noFoot) { ctx.globalAlpha = 0.8 * a; ctx.drawImage(glowSprite('#e8ecff'), e.b[0] - 160 * w, e.b[1] - 110 * w, 320 * w, 220 * w); }
    ctx.restore();
    ST4.bolt(ctx, segs, a, w);
};
// the light a strike throws on the world: a cold wash, strongest near the channel (screen)
HL.flashWash = function (ctx, list, t, o = {}) {
    for (const e of list) {
        const a = ST4.strike(t, e.t) * (e.k ?? 1); if (a <= 0.01) continue;
        const cx = e.wx ?? e.b[0], cy = e.wy ?? (e.a[1] + e.b[1]) / 2, R = o.R || 1500;
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = rg(ctx, cx, cy, 0, R, [[0, `rgba(190,200,255,${0.42 * a})`], [0.5, `rgba(150,160,230,${0.2 * a})`], [1, `rgba(120,130,210,${0.06 * a})`]]); ctx.fillRect(0, 0, W, H);
        ctx.restore();
    }
};

// ================================================================ fire
// one flame with a hot core, an orange body and dark-red tips that tear off; the outer body is NOT additive, so a
// wall of fire keeps its shape and colour instead of burning out to a white band
HL.flame = function (ctx, x, y, w, h, t, seed, k = 1, wind = 0.35) {
    if (k <= 0.02) return;
    const fl = 1 + 0.18 * noise1(t * 7 + seed * 3) + 0.1 * noise1(t * 13 + seed);
    h *= k * fl; w *= 0.55 + 0.45 * Math.min(1, k);
    const tongue = (sc, cA, cB, al, off, mode) => {
        const N = 12, L = [], R = [], hh = h * sc;
        for (let i = 0; i <= N; i++) {
            const u = i / N, half = w * sc * 0.5 * Math.pow(1 - u, 0.7) * Math.min(1, 0.45 + u * 3.4);
            const sway = noise1(t * 2.8 - u * 2.4 + seed + off) * w * 0.5 * Math.pow(u, 1.2) + wind * Math.pow(u, 1.5) * hh * 0.55;
            const wob = noise1(t * 7 - u * 5 + seed * 2 + off) * w * 0.14 * u;
            L.push([x + sway - half + wob, y - u * hh]); R.push([x + sway + half + wob, y - u * hh]);
        }
        const g = ctx.createLinearGradient(0, y, 0, y - hh); g.addColorStop(0, col(cA, al)); g.addColorStop(0.6, col(cB, al * 0.8)); g.addColorStop(1, col(cB, 0));
        ctx.globalCompositeOperation = mode; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1] + 3);
        for (let i = 1; i <= N; i++) ctx.lineTo(L[i][0], L[i][1]);
        for (let i = N; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
        ctx.closePath(); ctx.fill();
    };
    ctx.save();
    tongue(1.0, '#ff6a18', '#9a1c08', 0.82, 0, 'source-over');
    tongue(0.78, '#ffa83a', '#ff5a14', 0.7, 4.1, 'lighter');
    tongue(0.46, '#fff2c0', '#ffc050', 0.75, 8.3, 'lighter');
    ctx.globalCompositeOperation = 'source-over';
    for (let j = 0; j < 2; j++) {   // licks that tear off the tip and rise, darkening
        const c = (t * 2.1 + hash(j * 3.1 + seed)) % 1, ly = y - h * (0.8 + c * 0.6), lx = x + wind * h * (0.4 + c * 0.6) + noise1(t * 3 + j + seed) * w * 0.3, s = w * 0.2 * (1 - c);
        ctx.fillStyle = `rgba(255,${110 + 80 * (1 - c)},40,${0.6 * (1 - c)})`; ctx.beginPath(); ctx.ellipse(lx, ly, s * 0.6, s * 1.5, wind * 0.7, 0, TAU); ctx.fill();
    }
    ctx.restore();
};
// soft smoke puffs from a point: rising, leaning downwind, swelling and thinning; warm underside near a fire
HL.smoke = function (ctx, x, y, t, seed, o = {}) {
    const n = o.n || 10, rise = o.rise || 520, drift = o.drift || 420, R = o.r || 60, a0 = o.a ?? 0.5, rate = o.rate || 0.5, c = o.c || '#2e2628';
    for (let i = 0; i < n; i++) {
        const age = (t - (o.t0 ?? -99)) * rate - i / n; if (age < 0) continue;
        const cc = (age % 1 + 1) % 1, px = x + drift * Math.pow(cc, 1.3) + noise1(cc * 3 + i + seed) * 40, py = y - rise * cc, r = R * (0.5 + cc * 1.7), a = a0 * Math.sin(Math.PI * Math.min(1, cc * 1.25)) * (1 - cc * 0.6);
        ctx.globalAlpha = clamp(a); ctx.drawImage(glowSprite(c), px - r, py - r, r * 2, r * 2);
        if (o.fire && cc < 0.4) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3 * (1 - cc / 0.4) * a0 * o.fire; ctx.drawImage(glowSprite('#ff6a20'), px - r * 0.8, py - r * 0.5, r * 1.6, r * 1.6); ctx.globalCompositeOperation = 'source-over'; }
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
        ctx.fillStyle = `rgba(255,${160 + 70 * hh(6)},80,${clamp(a)})`; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill();
    }
    ctx.restore();
};
// a ball of fire falling with the hail (Exodus 9:24): a white-hot head, a flame tail streaming back, sparks
HL.fireball = function (ctx, t, e) {
    const d = t - e.t0, T = e.T || 0.5; if (d < 0 || d > T) return;
    const u = d / T, p = [lerp(e.a[0], e.b[0], u), lerp(e.a[1], e.b[1], u)], dir = P4.nrm(P4.sub(e.b, e.a)), s = e.s || 1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 10; k++) { const q = P4.sub(p, P4.mul(dir, k * 24 * s)), r = (36 - k * 3) * s + noise1(t * 20 + k) * 4 * s; ctx.globalAlpha = (1 - k / 10) * 0.6; ctx.drawImage(glowSprite(k < 2 ? '#fff0c0' : k < 5 ? '#ffa040' : '#e04a14'), q[0] - r, q[1] - r, r * 2, r * 2); }
    ctx.globalAlpha = 0.95; ctx.drawImage(glowSprite('#ffffff'), p[0] - 14 * s, p[1] - 14 * s, 28 * s, 28 * s);
    ctx.restore();
    HL.sparks(ctx, p[0], p[1], t, e.seed || 3, 1, { n: 6, rise: 80, drift: -160, s });
};
// where a fireball lands: a burst of flame, a ring of sparks, a scorch
HL.fireLand = function (ctx, t, e, o = {}) {
    const d = t - (e.t0 + (e.T || 0.5)); if (d < 0 || d > 0.7) return;
    const k = Math.exp(-d / 0.14), s = e.s || 1, p = e.b;
    glow(ctx, p[0], p[1] - 20 * s, 260 * s * (0.6 + d), '#ffb050', 0.8 * k);
    HL.flame(ctx, p[0], p[1], 90 * s, 260 * s * (0.4 + 0.6 * clamp(d / 0.12)), t, (e.seed || 5) * 3, 1.1 - 0.4 * clamp(d / 0.7), 0.4);
    HL.sparks(ctx, p[0], p[1], t, e.seed || 5, k, { n: 14, rise: 260 * s, drift: 300 * s, s });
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
HL.row = function (ctx, t, y, o) {
    const r = rngFrom(o.seed), n = o.n, K = o.k || 1, c0 = o.c0 || '#d2b866', c1 = o.c1 || '#8a8a3c', wind = o.wind ? o.wind(t) : 0.3;
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
        const x = lerp(o.x0, o.x1, (i + r()) / n), hh = o.h * (0.75 + r() * 0.4), ph = r() * 6, shade_ = r(), fr = r();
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
    x.globalCompositeOperation = 'lighter';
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
    for (const e of list) { const a = ST4.strike(t, e.t) * (e.k ?? 1); if (a > f) { f = a; best = e; } }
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
    const D = QT.stormDecks(), fls = list.map(e => ({ x: e.dx ?? e.a[0], y: e.dy ?? e.a[1] + 80, r: e.dr ?? 900, a: ST4.strike(t, e.t) * (e.k ?? 1) }));
    ST4.litDeck(ctx, D.hi, (o.hx ?? -300) - lt * (o.hv ?? 40), o.hy ?? -60, fls, { k: 'HLh' });
    if (o.lo !== false) ST4.litDeck(ctx, D.lo, (o.lx ?? -350) - lt * (o.lv ?? 130), o.ly ?? 420, fls.map(f => Object.assign({}, f, { r: f.r * 0.8 })), { k: 'HLl' });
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
        for (let k = 1; k < 6; k++) { const u = k / 6; a.strokeStyle = 'rgba(20,10,6,0.42)'; a.lineWidth = 8; a.beginPath(); a.moveTo(sR[0], sR[1] + 20); for (let i = 1; i <= 10; i++) { const p = P4.v(up[i], lo[i], u); a.lineTo(p[0], p[1]); } a.stroke(); }
        for (let k = 1; k < 5; k++) { const u = k / 5 - 0.08; a.strokeStyle = 'rgba(255,236,210,0.16)'; a.lineWidth = 5; a.beginPath(); for (let i = 2; i <= 10; i++) { const p = P4.v(up[i], lo[i], u); i === 2 ? a.moveTo(p[0], p[1] - 10) : a.lineTo(p[0], p[1] - 10); } a.stroke(); }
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
    P4.paint(c, [-470, -920, 470, 70], paths, col0, Object.assign(C5.lookFor(P, LT.Lt, LT.L), { tex: 'linen', texA: 0.3, hi: 0.12 }));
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
    for (let i = 0; i < 16; i++) { const px = -80 + i * 82 + (i * 37 % 40); if (px > 360 && px < 860) continue; x.save(); x.globalAlpha = 0.9; W4.palm(x, px, 1340, 0.13 + (i % 3) * 0.02, 300 + i, 0, { L: Lw.L, noDates: true, frond: '#4a5a58', trunk: '#5a5866' }); x.restore(); }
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
    HL.veils(ctx, t, 820, 1345, 0.22 + 0.22 * hailK, 3, { n: 9, wind: 0.32, c: '70,74,100' });
    ctx.drawImage(HL.h1land(), -100, 1250);
    // the land burns where the strikes came down: a line of fire running downwind along the plain, its smoke leaning
    const fireJobs = [];
    for (const [t0, x0, y0, n, sp, s] of [[32.27, 60, 1338, 12, 170, 0.5], [33.16, 1010, 1426, 8, 240, 0.8]]) {
        if (t < t0) continue;
        for (let i = 0; i < n; i++) {
            const tt = t0 + i * 0.07, a = t - tt; if (a < 0) continue;
            const px = x0 + (i - 3) * 24 * s + Math.min(a, 2) * sp * 0.25 * (i / n), py = y0 + (hash(i * 3.1 + t0) - 0.5) * 10 * s, k = clamp(a / 0.25) * (0.7 + 0.3 * hash(i + t0));
            if (i % 2 === 0) HL.smoke(ctx, px, py - 30 * s, t, i + t0 * 3, { t0: tt, n: 7, rise: 520 * s, drift: 380 * s, r: 46 * s, a: 0.55, rate: 0.6, c: '#4a4048', fire: 1.4 });
            HL.flame(ctx, px, py, 34 * s, 120 * s * (0.6 + 0.6 * hash(i * 7.7 + t0)), t, i * 3 + t0, k, wind * 1.6);
            fireJobs.push([px, py - 30 * s, 300 * s, 0.55 * k]);
        }
    }
    // far hail on the plain (under the grade: it greys into the storm)
    HL.hail(ctx, t, { t0: 32.05, n: 170, P: 0.9, z0: 0, z1: 0.35, yTop: -80, ground: (zz) => lerp(1340, 1560, zz / 0.35), r: zz => lerp(1.8, 5, zz / 0.35), v: zz => lerp(1500, 2300, zz / 0.35), wind: 0.32, seed: 11, dens: ts => HL.ramp(ts, 31.9, 32.9), A: 0.85, shatter: 0.5, restFor: 0.3 });
    // the rock, lit from the side of the last strike
    { const wl = clamp(0.5 - side / 1.5); ctx.drawImage(HL.h1rock(1), 0, 1500); if (wl > 0.01) { ctx.globalAlpha = wl; ctx.drawImage(HL.h1rock(-1), 0, 1500); ctx.globalAlpha = 1; } }
    // Moses: the cast shadow flips with each strike; the cloak and headcloth tear downwind, the robe hem whips
    const [Fc, fx] = QT.layer('HL_h1m', ctx), mx = 600, my = 1646, ms = 1.0, P = S.P;
    let staffTop = null;
    HL.figure(fx, mx, my, ms, P, HL.mosesPose, LT, t, { wind: 1.6 * g, live: { seed: 7.01, gazeAmt: 0.4 },
        pre: (c, K) => { HL.galeCloak(c, K, P, LT, t, { g, len: 600 }); HL.clothTail(c, P4.add(K.face.eye, [70, -70]), t, { len: 190, w: 34, g, c: P.hoodCol }); },
        props: (c, K, arms, st) => {
            if (st === 'back') { HL.galeCloakFront(c, K, P, LT, t, { g }); return; }
            if (st !== 'front') return;
            // the staff held low on the shaft, thrust along the line of the arm toward the sky
            const A = arms.L, gp = C5.grip(A, K.D.hand), ang = Math.atan2(A.Wr[0] - A.S0[0], -(A.Wr[1] - A.S0[1])) * 0.85 - 0.08 + 0.02 * noise1(t * 6, 2), len = 1080, d = [Math.sin(ang), -Math.cos(ang)];
            const r = C5.staff(c, P4.add(gp, P4.mul(d, len * 0.3)), ang, len, { L: LT.L, w: 13, glow: 0.5 * flAll });
            const q = c.getTransform().transformPoint(new DOMPoint(r.top[0], r.top[1])); staffTop = [q.x, q.y];
        } });
    QT.shadow(ctx, Fc, my, { a: 0.25 + 0.5 * fl, k: 0.16, skew: -side * 1.2, blur: 4, c: 'rgb(30,26,50)' });
    P4.contact(ctx, mx - 20, my + 2, 210, 16, 0.5, '#1a1420');
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Fc, 0, 0); ctx.restore();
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
