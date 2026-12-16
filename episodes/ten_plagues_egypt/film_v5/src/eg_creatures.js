// ============================================================================
// THE TEN PLAGUES OF EGYPT · creatures: frogs (hop cycle, LOD glyphs, a hopping flood), gnats, flies, locusts and
// swarms, Egyptian long-horned cattle (tomb-painting piebald). Pure functions of t; seeded, no state.
// Local units: a frog is ~100 units snout to vent (s = px per unit / 1), a cow ~300 units chest to rump.
// ============================================================================
'use strict';
const FROG_COLS = [['#6f8a2e', '#3e5218', '#c8d27a'], ['#5d8a3c', '#2f5220', '#b8d890'], ['#7d7a34', '#4a4416', '#d8cc86'], ['#688e44', '#36541e', '#cce098'], ['#86803a', '#504a1a', '#e0d08a']];
// a tapered limb (a capsule from r0 to r1)
function egTaper(ctx, x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
    ctx.beginPath(); ctx.moveTo(x0 + nx * r0, y0 + ny * r0); ctx.lineTo(x1 + nx * r1, y1 + ny * r1);
    ctx.arc(x1, y1, r1, a + Math.PI / 2, a - Math.PI / 2, true); ctx.lineTo(x0 - nx * r0, y0 - ny * r0);
    ctx.arc(x0, y0, r0, a - Math.PI / 2, a + Math.PI / 2, true); ctx.closePath();
}
// the frog. o: { dir (+1 faces right), ext (0 sitting .. 1 fully stretched leap), tilt (rad, nose up +), throat (0..1),
// seed, squash (landing), blink, lit (key light amount) }
function egFrog(ctx, x, y, s, o = {}) {
    const ext = clamp(o.ext || 0), sd = o.dir || 1, C = FROG_COLS[(o.seed || 0) % FROG_COLS.length], r = rngFrom((o.seed || 0) * 7 + 3);
    const px = s * 100;
    if (px < 26) return egFrogGlyph(ctx, x, y, s, o, C);
    ctx.save(); ctx.translate(x, y); ctx.scale(sd * s, s);
    const sq = o.squash || 0; ctx.scale(1 + 0.12 * sq, 1 - 0.14 * sq);
    ctx.rotate(-(o.tilt || 0));
    const ink = '#1a1408', lw = Math.max(2.2, 2.6 / Math.max(0.3, s) * 0.9);
    // joints: sitting → leaping
    const L = (a, b) => [lerp(a[0], b[0], ext), lerp(a[1], b[1], ext)];
    const hip = L([-38, -22], [-40, -28]), knee = L([-6, -10], [-74, -8]), ankle = L([-40, -4], [-104, 6]), toe = L([4, -1], [-136, 18]);
    const sh = L([24, -24], [26, -30]), hand = L([34, -1], [58, 0]);
    const body = (dark) => {
        ctx.beginPath();
        const by = lerp(0, -8, ext);
        ctx.moveTo(-50, -20 + by); ctx.bezierCurveTo(-48, -44 + by, -22, -56 + by, 8, -54 + by);
        ctx.bezierCurveTo(34, -55 + by, 52, -48 + by, 60, -32 + by * 0.5);
        ctx.bezierCurveTo(62, -24, 54, -18, 40, -16); ctx.bezierCurveTo(20, -8, -10, -6, -34, -9); ctx.bezierCurveTo(-46, -11, -51, -15, -50, -20 + by); ctx.closePath();
    };
    // far legs (darker, behind)
    ctx.fillStyle = shade(C[0], 0.35);
    egTaper(ctx, hip[0] + 6, hip[1] - 2, knee[0] + 10, knee[1] - 4, 11, 8); ctx.fill();
    egTaper(ctx, knee[0] + 10, knee[1] - 4, ankle[0] + 10, ankle[1] - 3, 7, 4.5); ctx.fill();
    egTaper(ctx, ankle[0] + 10, ankle[1] - 3, toe[0] + 12, toe[1] - 2, 4, 2.5); ctx.fill();
    egTaper(ctx, sh[0] + 8, sh[1], hand[0] + 9, hand[1] - 1, 6, 3.5); ctx.fill();
    // body
    body(); ctx.fillStyle = lg(ctx, 0, -56, 0, -6, [[0, tint(C[0], 0.12)], [0.55, C[0]], [0.8, C[1]], [1, tint(C[2], 0.1)]]); ctx.fill();
    ctx.save(); body(); ctx.clip();
    // pale belly, dorsal stripe, blotches, a top-light sheen
    ctx.fillStyle = col(C[2], 0.9); ellipse(ctx, 6, -8, 46, 12); ctx.fill();
    ctx.strokeStyle = col(C[2], 0.55); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-46, -30); ctx.bezierCurveTo(-24, -52, 10, -55, 44, -48); ctx.stroke();
    ctx.fillStyle = col(C[1], 0.75); for (let i = 0; i < 6; i++) { const bx = -38 + r() * 70, byy = -46 + r() * 22; ellipse(ctx, bx, byy, 5 + r() * 6, 3 + r() * 4, r() * 2); ctx.fill(); }
    ctx.fillStyle = col('#ffffff', 0.16 * (o.lit ?? 1)); ellipse(ctx, 0, -50, 34, 6, -0.08); ctx.fill();
    ctx.restore();
    body(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // throat (vocal sac)
    const th = o.throat || 0;
    if (th > 0.02) { ctx.fillStyle = lg(ctx, 0, -26, 0, -2, [[0, tint(C[2], 0.2)], [1, tint(C[2], 0.5)]]); ellipse(ctx, 42, -14 + 2 * th, 14 + 10 * th, 6 + 9 * th); ctx.fill(); ctx.strokeStyle = col(ink, 0.6); ctx.lineWidth = lw * 0.7; ctx.stroke(); }
    // near hind leg: thigh, shin, foot with long webbed toes
    const legFill = lg(ctx, 0, -40, 0, 4, [[0, C[0]], [1, C[1]]]);
    ctx.fillStyle = legFill; egTaper(ctx, hip[0], hip[1], knee[0], knee[1], 15, 10); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.fillStyle = col(C[1], 0.6); for (let i = 0; i < 3; i++) { const u = 0.25 + i * 0.25; ctx.save(); ctx.translate(lerp(hip[0], knee[0], u), lerp(hip[1], knee[1], u)); ctx.rotate(Math.atan2(knee[1] - hip[1], knee[0] - hip[0]) + Math.PI / 2); ctx.fillRect(-9, -2.5, 18, 5); ctx.restore(); }
    ctx.fillStyle = legFill; egTaper(ctx, knee[0], knee[1], ankle[0], ankle[1], 9, 5.5); ctx.fill(); ctx.strokeStyle = ink; ctx.stroke();
    const fa = Math.atan2(toe[1] - ankle[1], toe[0] - ankle[0]), fl = Math.hypot(toe[0] - ankle[0], toe[1] - ankle[1]);
    ctx.fillStyle = C[1]; ctx.beginPath(); ctx.moveTo(ankle[0], ankle[1] - 4);
    for (let i = 0; i < 4; i++) { const aa = fa + (i - 1.5) * 0.2 * (1 - 0.5 * ext), ll = fl * (0.85 + 0.12 * i - 0.06 * i * i); ctx.lineTo(ankle[0] + Math.cos(aa) * ll, ankle[1] + Math.sin(aa) * ll); ctx.lineTo(ankle[0] + Math.cos(aa + 0.1) * ll * 0.7, ankle[1] + Math.sin(aa + 0.1) * ll * 0.7); }
    ctx.lineTo(ankle[0], ankle[1] + 3); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
    // near front leg
    ctx.fillStyle = C[0]; egTaper(ctx, sh[0], sh[1], hand[0], hand[1], 7, 4.5); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.fillStyle = C[1]; for (let i = 0; i < 3; i++) { const aa = (ext > 0.5 ? -0.3 : 0.2) + (i - 1) * 0.5; egTaper(ctx, hand[0], hand[1], hand[0] + Math.cos(aa) * 10, hand[1] + Math.sin(aa) * 6 + 2, 2.6, 2); ctx.fill(); }
    // head: tympanum, mouth line, the bulging eye (gold iris, horizontal pupil)
    const by = lerp(0, -8, ext);
    ctx.fillStyle = col(C[1], 0.7); ellipse(ctx, 14, -38 + by, 7, 7); ctx.fill(); ctx.strokeStyle = col(ink, 0.5); ctx.lineWidth = lw * 0.6; ctx.stroke();
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.9; ctx.beginPath(); ctx.moveTo(60, -32 + by * 0.5); ctx.quadraticCurveTo(44, -24 + by * 0.6, 22, -30 + by); ctx.stroke();
    const ex_ = 32, ey = -52 + by;
    ctx.fillStyle = C[0]; ellipse(ctx, ex_, ey + 2, 13, 11); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    const bl = clamp(o.blink || 0);
    ctx.fillStyle = rg(ctx, ex_ - 3, ey - 3, 1, 11, [[0, '#ffe890'], [0.6, '#d8a028'], [1, '#7a5010']]); ellipse(ctx, ex_ + 1, ey, 9.5, 8.5 * (1 - bl)); ctx.fill();
    if (bl < 0.8) { ctx.fillStyle = '#0a0806'; ellipse(ctx, ex_ + 2, ey, 6, 2.6 * (1 - bl)); ctx.fill(); ctx.fillStyle = '#ffffff'; ellipse(ctx, ex_ - 2, ey - 4, 2.6, 2); ctx.fill(); }
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.beginPath(); ctx.ellipse(ex_ + 1, ey, 9.5, 8.5, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.restore();
}
// the frog seen from the front (hopping at the camera): o.ext 0 sitting .. 1 flying at us, arms reaching
function egFrogFront(ctx, x, y, s, o = {}) {
    const ext = clamp(o.ext || 0), C = FROG_COLS[(o.seed || 0) % FROG_COLS.length], r = rngFrom((o.seed || 0) * 7 + 3), ink = '#1a1408';
    if (s * 100 < 22) { ctx.fillStyle = C[0]; ellipse(ctx, x, y - 22 * s, 40 * s, 22 * s); ctx.fill(); ctx.fillStyle = '#d8a028'; ellipse(ctx, x - 18 * s, y - 40 * s, 8 * s, 7 * s); ctx.fill(); ellipse(ctx, x + 18 * s, y - 40 * s, 8 * s, 7 * s); ctx.fill(); return; }
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.roll || 0); const sq = o.squash || 0; ctx.scale(1 + 0.12 * sq, 1 - 0.14 * sq);
    const lw = Math.max(2.2, 2.4 / Math.max(0.3, s) * 0.9);
    const up = -16 * ext;   // in flight the body rises over the trailing legs
    // hind legs: folded at the sides when sitting; trailing down behind the body in flight
    for (const sd of [-1, 1]) {
        ctx.fillStyle = shade(C[0], 0.12);
        if (ext < 0.5) { ellipse(ctx, sd * 40, -20, 24, 15, sd * 0.5); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
            ctx.fillStyle = C[1]; ctx.beginPath(); ctx.moveTo(sd * 36, -6); for (let i = 0; i < 4; i++) { const a = Math.PI / 2 + sd * (0.3 + i * 0.35); ctx.lineTo(sd * 46 + Math.cos(a) * 26 * sd * -1 * 0 + sd * (8 + i * 9), 2 - i * 2); ctx.lineTo(sd * (44 + i * 7), -3); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7; ctx.stroke(); }
        else { egTaper(ctx, sd * 22, -12 + up, sd * 30, 26 + up, 13, 8); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke(); egTaper(ctx, sd * 30, 26 + up, sd * 22, 58 + up, 7, 5); ctx.fill(); ctx.stroke();
            ctx.fillStyle = C[1]; ctx.beginPath(); ctx.moveTo(sd * 18, 56 + up); ctx.lineTo(sd * 8, 76 + up); ctx.lineTo(sd * 22, 70 + up); ctx.lineTo(sd * 28, 80 + up); ctx.lineTo(sd * 30, 60 + up); ctx.closePath(); ctx.fill(); }
    }
    // body: a wide dome, pale throat and belly
    const body = () => { ctx.beginPath(); ctx.moveTo(-36, -8 + up); ctx.bezierCurveTo(-46, -30 + up, -40, -60 + up, -18, -66 + up); ctx.bezierCurveTo(-6, -70 + up, 6, -70 + up, 18, -66 + up); ctx.bezierCurveTo(40, -60 + up, 46, -30 + up, 36, -8 + up); ctx.bezierCurveTo(20, -2 + up, -20, -2 + up, -36, -8 + up); ctx.closePath(); };
    body(); ctx.fillStyle = lg(ctx, 0, -70 + up, 0, -4 + up, [[0, tint(C[0], 0.15)], [0.6, C[0]], [1, C[1]]]); ctx.fill();
    ctx.save(); body(); ctx.clip(); ctx.fillStyle = col(C[2], 0.92); ellipse(ctx, 0, -14 + up + 6 * ext, 28 + 4 * ext, 18 + 10 * ext); ctx.fill();
    ctx.fillStyle = col(C[1], 0.7); for (let i = 0; i < 5; i++) { ellipse(ctx, -30 + r() * 60, -66 + r() * 14 + up, 4 + r() * 5, 3 + r() * 3, r() * 2); ctx.fill(); }
    ctx.restore(); body(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    const th = o.throat || 0; if (th > 0.02) { ctx.fillStyle = tint(C[2], 0.35); ellipse(ctx, 0, -24 + up, 16 + 8 * th, 8 + 8 * th); ctx.fill(); ctx.strokeStyle = col(ink, 0.5); ctx.lineWidth = lw * 0.6; ctx.stroke(); }
    // mouth and nostrils
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.9; ctx.beginPath(); ctx.moveTo(-32, -36 + up); ctx.quadraticCurveTo(0, -28 + up, 32, -36 + up); ctx.stroke();
    ctx.fillStyle = ink; ellipse(ctx, -5, -52 + up, 1.6, 1.2); ctx.fill(); ellipse(ctx, 5, -52 + up, 1.6, 1.2); ctx.fill();
    // front arms: down to the ground when sitting; reaching out at us in flight, fingers spread
    for (const sd of [-1, 1]) { const hx = lerp(sd * 30, sd * 50, ext), hy = lerp(-2, -30 + up, ext);
        ctx.fillStyle = C[0]; egTaper(ctx, sd * 24, -26 + up, hx, hy, 7, 5 + 2 * ext); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
        ctx.fillStyle = C[1]; for (let i = 0; i < 4; i++) { const a = (ext > 0.5 ? -Math.PI / 2 : Math.PI / 2) + sd * (0.2 + i * 0.4) * (ext > 0.5 ? -1 : 1) + sd * 0.6; egTaper(ctx, hx, hy, hx + Math.cos(a) * (8 + 5 * ext) * sd * 0 + sd * Math.abs(Math.cos(a)) * (7 + 5 * ext), hy + Math.sin(a) * (7 + 5 * ext), 2.4 + ext, 2 + ext); ctx.fill(); } }
    // eyes: bulges on top, gold irises, horizontal pupils (on the camera)
    for (const sd of [-1, 1]) { const ex = sd * 20, ey = -60 + up;
        ctx.fillStyle = C[0]; ellipse(ctx, ex, ey + 2, 13, 11); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
        const bl = clamp(o.blink || 0); ctx.fillStyle = rg(ctx, ex - 3, ey - 3, 1, 11, [[0, '#ffe890'], [0.6, '#d8a028'], [1, '#7a5010']]); ellipse(ctx, ex, ey, 9.5, 8.5 * (1 - bl)); ctx.fill();
        if (bl < 0.8) { ctx.fillStyle = '#0a0806'; ellipse(ctx, ex + sd * 0.5, ey, 6, 2.6); ctx.fill(); ctx.fillStyle = '#fff'; ellipse(ctx, ex - 3, ey - 4, 2.6, 2); ctx.fill(); } }
    ctx.restore();
}
function egFrogGlyph(ctx, x, y, s, o, C) {   // far frogs: a few strokes that still read as frogs
    const sd = o.dir || 1, ext = o.ext || 0; ctx.save(); ctx.translate(x, y); ctx.scale(sd * s, s); ctx.rotate(-(o.tilt || 0));
    ctx.fillStyle = C[1]; ctx.strokeStyle = C[1]; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-34, -16); ctx.lineTo(lerp(-6, -90, ext), lerp(-6, -18, ext)); ctx.lineTo(lerp(-38, -140, ext), lerp(-2, -10, ext)); ctx.stroke();
    ctx.fillStyle = C[0]; ellipse(ctx, 4, -30 - 6 * ext, 52, 22, -0.15 + 0.15 * ext); ctx.fill();
    ctx.fillStyle = col(C[2], 0.8); ellipse(ctx, 8, -16 - 6 * ext, 40, 8); ctx.fill();
    ctx.fillStyle = '#d8a028'; ellipse(ctx, 32, -50 - 6 * ext, 10, 9); ctx.fill(); ctx.fillStyle = '#0a0806'; ellipse(ctx, 34, -50 - 6 * ext, 5, 3); ctx.fill();
    ctx.restore();
}
// a hop over time: period P, the hop takes `air` of it; returns progress along the path (hops done + fraction) and pose
function egHop(t, t0, P, air = 0.42, ph = 0) {
    if (t < t0) return { n: 0, prog: 0, y: 0, ext: 0, sq: 0, on: false };
    const v = (t - t0) / P + ph, n = Math.floor(v), u = v - n;
    const a = clamp(u / air), prog = n + easeInOut(a, 1.4);
    const y = 4 * a * (1 - a), ext = u < air ? (a < 0.15 ? a / 0.15 : a > 0.72 ? 1 - (a - 0.72) / 0.28 : 1) : 0;
    const sq = u >= air ? Math.exp(-(u - air) * P / 0.06) : 0;
    return { n, prog, y, ext, sq, on: true, tilt: u < air ? (0.5 - a) * 0.7 : 0 };
}
// a hopping flood of frogs on the ground plane of a camera (egP). list: [{X, Z, dx, dz, t0, P, L, seed, s}]; frogs are
// sorted far to near; f.dz < 0 hops toward the camera
function egFrogField(ctx, cam, t, list, o = {}) {
    const items = [];
    for (const f of list) {
        const h = egHop(t, f.t0, f.P, f.air ?? 0.42, f.ph || 0); if (!h.on && !f.sit) continue;
        const X = f.X + f.dx * f.L * h.prog, Z = f.Z + f.dz * f.L * h.prog, Y = h.y * f.L * 0.4;
        if (Z < cam.z + (o.zMin ?? 0.25)) continue;
        items.push({ f, h, X, Y, Z });
    }
    items.sort((a, b) => b.Z - a.Z);
    for (const it of items) {
        const g = egP(cam, it.X, it.Y, it.Z); if (!g) continue; const s = 0.12 * g[2] / 100 * (it.f.s || 1);
        if (g[0] < -200 || g[0] > W + 200 || g[1] < -200 || g[1] > H + 200 || s * 100 < 2) continue;
        if (o.shadow !== false && s * 100 > 8) { const gb = egP(cam, it.X, 0, it.Z); if (gb) { ctx.fillStyle = `rgba(20,14,8,${0.28 * (1 - 0.6 * it.h.y)})`; ellipse(ctx, gb[0], gb[1], 55 * s * (1 - 0.3 * it.h.y), 10 * s); ctx.fill(); } }
        const dir = it.f.face ?? (it.f.dx >= 0 ? 1 : -1), front = it.f.front ?? (it.f.dz < -0.6 && Math.abs(it.f.dx) < 0.5);
        if (front) { egFrogFront(ctx, g[0], g[1], s, { ext: it.h.ext, seed: it.f.seed, squash: it.h.sq, throat: it.f.croak ? 0.5 + 0.5 * Math.sin(t * 9 + it.f.seed) : 0, roll: (it.f.dx || 0) * 0.3 }); continue; }
        egFrog(ctx, g[0], g[1], s, { dir, ext: it.h.ext, tilt: it.h.tilt * (it.f.dz < -0.5 ? 0.3 : 1), seed: it.f.seed, squash: it.h.sq, throat: it.f.croak ? 0.5 + 0.5 * Math.sin(t * 9 + it.f.seed) : 0, lit: o.lit });
    }
}
// ---------------------------------------------------------------- insects
// gnat: a speck with a halo of wing blur; fly: a dark body, red eyes, glassy wing blur; locust: a long tan body, banded
// hind legs, four veined wings (open in flight)
function egGnat(ctx, x, y, s, t, seed, a = 1) {
    const fl = Math.sin(t * 90 + seed * 3);
    ctx.fillStyle = col('#1a1410', 0.85 * a); ellipse(ctx, x, y, 1.6 * s, 1.1 * s); ctx.fill();
    ctx.fillStyle = col('#e8e0d0', 0.28 * a); ellipse(ctx, x - 1.2 * s, y - 1.4 * s - fl * 0.5 * s, 2.2 * s, 1.0 * s, -0.6); ctx.fill(); ellipse(ctx, x + 1.2 * s, y - 1.4 * s + fl * 0.5 * s, 2.2 * s, 1.0 * s, 0.6); ctx.fill();
}
function egFly(ctx, x, y, s, ang, t, seed, a = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.globalAlpha = a;
    const ph = Math.sin(t * 140 + seed * 5);
    ctx.fillStyle = 'rgba(220,230,240,0.32)'; for (const w of [-1, 1]) { ellipse(ctx, -2, w * (5 + 2 * ph), 8, 3.4, w * (0.35 + 0.15 * ph)); ctx.fill(); }
    ctx.fillStyle = '#16120e'; ellipse(ctx, -4, 0, 6.5, 3.6); ctx.fill(); ellipse(ctx, 3, 0, 3.4, 3.2); ctx.fill();
    ctx.fillStyle = '#7a1c14'; ellipse(ctx, 5, -2, 1.8, 1.6); ctx.fill(); ellipse(ctx, 5, 2, 1.8, 1.6); ctx.fill();
    ctx.fillStyle = 'rgba(120,140,120,0.5)'; ellipse(ctx, -5, -1, 3, 1); ctx.fill();
    ctx.restore();
}
function egLocust(ctx, x, y, s, ang, t, seed, o = {}) {
    // flying (o.fly) or perched; ~70 units long
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.globalAlpha = o.a ?? 1;
    const ink = '#2a1a0a', body = o.col || ['#b8964a', '#9a7a36', '#c8a850'][seed % 3], fly = o.fly ?? 1, ph = Math.sin(t * (o.wf || 60) + seed * 1.7);
    if (fly > 0.01) {   // four wings, beating
        for (const [wx, wl, wa, al] of [[-4, 46, -1, 0.42], [0, 40, -1, 0.5], [-4, 46, 1, 0.3], [0, 40, 1, 0.38]]) {
            const op = wa * (0.25 + 0.75 * (0.5 + 0.5 * ph)) * fly;
            ctx.save(); ctx.translate(wx, 0); ctx.rotate(op * 1.1); ctx.fillStyle = `rgba(232,214,160,${al})`; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-wl * 0.5, -10 * wa * 0 - 9, -wl, -3); ctx.quadraticCurveTo(-wl * 0.6, 5, 0, 2); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(90,60,30,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-wl * 0.95, -3); ctx.moveTo(-wl * 0.3, -3); ctx.lineTo(-wl * 0.5, 3); ctx.moveTo(-wl * 0.6, -4); ctx.lineTo(-wl * 0.75, 2); ctx.stroke(); ctx.restore();
        }
    }
    // hind legs (big, banded), body segments, head with an eye and antennae
    const fold = 1 - fly;
    ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
    ctx.fillStyle = shade(body, 0.15); ctx.beginPath(); ctx.moveTo(-6, 3); ctx.lineTo(-30, lerp(10, -10, fold)); ctx.lineTo(-24, lerp(12, -6, fold)); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-28, lerp(10, -8, fold)); ctx.lineTo(lerp(-44, -4, fold), lerp(20, 6, fold)); ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, -6, 0, 6, [[0, tint(body, 0.25)], [1, shade(body, 0.3)]]);
    ctx.beginPath(); ctx.moveTo(14, -4); ctx.bezierCurveTo(4, -7, -20, -5, -36, -1); ctx.lineTo(-38, 1); ctx.bezierCurveTo(-20, 5, 4, 6, 14, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = col(ink, 0.5); ctx.lineWidth = 1; for (let i = 0; i < 5; i++) { const xx = -8 - i * 5.5; ctx.beginPath(); ctx.moveTo(xx, -4); ctx.lineTo(xx - 1, 3.5); ctx.stroke(); }
    if (fold > 0.4) { ctx.fillStyle = col(shade(body, 0.1), 0.9); ctx.beginPath(); ctx.moveTo(6, -4); ctx.lineTo(-42, -4); ctx.lineTo(-40, 0); ctx.lineTo(6, 1); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.2; ctx.stroke(); }
    ctx.fillStyle = tint(body, 0.1); ellipse(ctx, 15, 0, 7, 6); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#3a2410'; ellipse(ctx, 17, -2, 2.6, 2.4); ctx.fill();
    ctx.strokeStyle = col(ink, 0.8); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(19, -4); ctx.quadraticCurveTo(28, -14, 34, -12); ctx.moveTo(18, -4); ctx.quadraticCurveTo(25, -16, 30, -17); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, 4); ctx.lineTo(8, 11); ctx.moveTo(-2, 4); ctx.lineTo(-2, 11); ctx.stroke();
    ctx.restore();
}
// a swarm: n bodies in an ellipse that streams with velocity v (wrapping), each with its own wander; kind picks the
// painter; far bodies are dots. o: { n, seed, x, y, w, h, vx, vy, s, kind, a, wobble, ang }
function egSwarm(ctx, t, o) {
    const r = rngFrom(o.seed || 5), n = o.n, kind = o.kind || 'dot';
    for (let i = 0; i < n; i++) {
        const u = r(), v = r(), sz = (o.s || 1) * (0.55 + r() * 0.9), ph = r() * 100, sp = 0.7 + r() * 0.8;
        let x = o.x + (u - 0.5) * o.w + (o.vx || 0) * t * sp, y = o.y + (v - 0.5) * o.h + (o.vy || 0) * t * sp;
        if (o.wrap) { x = ((x - o.x + o.w / 2) % o.w + o.w) % o.w + o.x - o.w / 2; y = ((y - o.y + o.h / 2) % o.h + o.h) % o.h + o.y - o.h / 2; }
        const wob = o.wobble ?? 20; x += fbm(t * 1.6 * sp + ph, 3) * wob; y += fbm(t * 1.9 * sp + ph + 7, 5) * wob * 0.7;
        if (o.mask && !o.mask(x, y, u, v)) continue;
        if (x < -60 || x > W + 60 || y < -60 || y > H + 60) continue;
        const a = (o.a ?? 1) * (o.fade ? o.fade(x, y, u, v) : 1); if (a < 0.02) continue;
        if (kind === 'fly') egFly(ctx, x, y, sz, (o.ang ?? 0) + fbm(t * 3 + ph, 9) * 1.2, t, i, a);
        else if (kind === 'gnat') egGnat(ctx, x, y, sz, t, i, a);
        else if (kind === 'locust') egLocust(ctx, x, y, sz, (o.ang ?? 0) + fbm(t * 2 + ph, 4) * 0.3, t, i, { a, fly: 1 });
        else { ctx.fillStyle = col(o.col || '#1a120a', a); ctx.fillRect(x - sz, y - sz * 0.6, sz * 2, sz * 1.2); }
    }
}
// a swarm cloud's soft body (multiply darkening) as a few rolling blobs; c = colour, a = density
function egSwarmCloud(ctx, t, o) {
    ctx.save(); ctx.globalCompositeOperation = o.mode || 'multiply';
    const r = rngFrom(o.seed || 9);
    for (let i = 0; i < (o.n || 16); i++) {
        const u = r(), v = r(), rad = o.r * (0.5 + r() * 0.8), ph = r() * 10;
        const x = o.x + (u - 0.5) * o.w + fbm(t * 0.5 + ph, 2) * o.r * 0.6, y = o.y + (v - 0.5) * o.h + fbm(t * 0.6 + ph, 6) * o.r * 0.4;
        ctx.fillStyle = rg(ctx, x, y, 0, rad, [[0, col(o.c, o.a)], [0.6, col(o.c, o.a * 0.5)], [1, col(o.c, 0)]]); ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();
    }
    ctx.restore();
}
// ---------------------------------------------------------------- cattle: long-horned, white with dark patches (tomb paintings)
// o: { pose: 'stand' | 'low' (head lowered) | 'lie' (sternal, legs folded) | 'side' (lying on its side), dir, seed,
// breath, head (0..1 lift), tail, ear, sick, calf, t }
function egCow(ctx, x, y, s, o = {}) {
    const pose = o.pose || 'stand', sd = o.dir || 1, sdn = (o.seed || 0), r = rngFrom(sdn * 11 + 1), ink = '#1e140c', calf = !!o.calf;
    const base = o.col || ['#f0e8da', '#e8dcc6', '#c89a6a', '#f2ece0'][sdn % 4], spot = ['#1e1612', '#5a3420', '#2a1c14', '#6a3a1e'][sdn % 4];
    ctx.save(); ctx.translate(x, y); ctx.scale(sd * s, s);
    const side = pose === 'side', dn = side ? 0 : (o.down != null ? clamp(o.down) : pose === 'lie' ? 1 : 0), lie = dn > 0.5, br = (o.breath || 0) * 4, lw = 3.4;
    const legL = calf ? 130 : 108, top = -legL - 104, bot = -legL + 6;           // back line and belly line when standing
    const fF = clamp(dn * 1.7), fH = clamp(dn * 1.7 - 0.7), ybF = (legL - 26) * fF, ybH = (legL - 26) * fH;
    const yb = side ? legL - 4 : (ybF + ybH) / 2;
    if (side) ctx.rotate(-0.05); else if (dn > 0 && dn < 1) ctx.rotate(Math.atan2(ybF - ybH, 260) * 0.8);
    const legCol = (far) => { const g = ctx.createLinearGradient(0, bot, 0, 0); g.addColorStop(0, far ? shade(base, 0.38) : base); g.addColorStop(1, far ? shade(base, 0.55) : shade(base, 0.25)); return g; };
    const leg = (x0, far, front) => {
        ctx.fillStyle = legCol(far); ctx.strokeStyle = ink; ctx.lineWidth = lw;
        if (side) { const dx = (far ? 0.9 : 1) * (front ? 92 : 86); egTaper(ctx, x0, bot + yb - 18, x0 + dx * 0.55, bot + yb + 18 + (far ? -10 : 6), 15, 10); ctx.fill(); ctx.stroke(); egTaper(ctx, x0 + dx * 0.55, bot + yb + 18 + (far ? -10 : 6), x0 + dx, bot + yb + 26 + (far ? -14 : 8), 10, 7); ctx.fill(); ctx.stroke(); return; }
        const f = front ? fF : fH, yl = front ? ybF : ybH;
        const kxS = x0 + (front ? 4 : -6), kyS = -legL * 0.46, hip = [x0, bot - 6 + yl], knee = [lerp(kxS, x0 + (front ? 44 : 30), f), lerp(kyS, -14, f)], hoof = [lerp(x0 + 2, x0 + (front ? -6 : -24), f), lerp(-12, -8, f)];
        egTaper(ctx, hip[0], hip[1], knee[0], knee[1], calf ? 12 : 17, calf ? 8 : 10.5); ctx.fill(); ctx.stroke();
        egTaper(ctx, knee[0], knee[1], hoof[0], hoof[1], calf ? 7 : 9.5, calf ? 6 : 8); ctx.fill(); ctx.stroke();
        if (f < 0.6) { ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.moveTo(hoof[0] - 9, hoof[1] - 1); ctx.lineTo(hoof[0] + 12, hoof[1] - 1); ctx.lineTo(hoof[0] + 15, hoof[1] + 12); ctx.lineTo(hoof[0] - 10, hoof[1] + 12); ctx.closePath(); ctx.fill(); }
    };
    const bx0 = calf ? -110 : -150, bx1 = calf ? 105 : 140;
    leg(bx0 + 30, true, false); leg(bx1 - 40, true, true);
    // tail with its switch
    const tw = Math.sin((o.t || 0) * 2.2 + sdn) * 0.15 * (o.tail ?? 1);
    ctx.strokeStyle = shade(base, 0.2); ctx.lineWidth = calf ? 5 : 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx0, top + 14 + yb); ctx.quadraticCurveTo(bx0 - 22, top + 70 + yb, bx0 - 10 + 40 * tw, bot - 30 + yb * 0.3 + (side ? 40 : 0)); ctx.stroke();
    ctx.fillStyle = spot; ellipse(ctx, bx0 - 10 + 40 * tw, bot - 24 + yb * 0.3 + (side ? 40 : 0), 7, 16); ctx.fill();
    // the barrel: withers over the front legs, a deep chest, a tucked flank
    const barrel = () => { ctx.beginPath(); ctx.moveTo(bx0, top + 16 + yb); ctx.bezierCurveTo(bx0 + 40, top - 6 + yb, bx1 - 120, top - 4 + yb, bx1 - 40, top - 14 + yb);
        ctx.bezierCurveTo(bx1 - 10, top - 18 + yb, bx1 + 10, top + 20 + yb, bx1 + 8, top + 60 + yb); ctx.bezierCurveTo(bx1 + 6, bot - 6 + yb + br, bx1 - 30, bot + 8 + yb + br, bx1 - 70, bot + 4 + yb + br);
        ctx.bezierCurveTo(bx1 - 140, bot + 12 + yb + br, bx0 + 50, bot + 2 + yb, bx0 + 20, bot - 14 + yb); ctx.bezierCurveTo(bx0 - 8, bot - 30 + yb, bx0 - 14, top + 40 + yb, bx0, top + 16 + yb); ctx.closePath(); };
    barrel(); ctx.fillStyle = lg(ctx, 0, top + yb, 0, bot + yb, [[0, tint(base, 0.12)], [0.55, base], [1, shade(base, 0.25)]]); ctx.fill();
    ctx.save(); barrel(); ctx.clip(); ctx.fillStyle = spot;
    for (let i = 0; i < (calf ? 3 : 5); i++) { const px = bx0 + 20 + r() * (bx1 - bx0 - 40), py = top + 10 + r() * 70 + yb, pts = []; for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, rr = (20 + r() * 28) * (0.7 + 0.4 * r()); pts.push([px + Math.cos(a) * rr * 1.3, py + Math.sin(a) * rr]); } smoothPath(ctx, pts, true, 0.5); ctx.fill(); }
    ctx.fillStyle = col('#000', 0.1); ctx.fillRect(-300, bot - 30 + yb, 600, 60);
    ctx.fillStyle = col('#fff', 0.14); ellipse(ctx, (bx0 + bx1) / 2, top + 20 + yb, (bx1 - bx0) * 0.4, 12); ctx.fill();
    ctx.restore();
    barrel(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    leg(bx0 + 52, false, false); leg(bx1 - 22, false, true);
    // neck, dewlap and head: stand = level, low = hanging, lie = held low, side = resting on the ground
    const drop = o.drop != null ? o.drop : pose === 'low' ? 1 : side ? 1 : Math.max(0.55 * dn, 1 - clamp(o.head ?? 1)), hs = calf ? 1.15 : 1.2;
    const hx = bx1 + 62 + 14 * drop + (side ? 26 : 0), hy = lerp(top - 22, bot + 20, drop) + yb + (side ? 44 : 0);
    ctx.fillStyle = base; ctx.beginPath(); ctx.moveTo(bx1 - 60, top - 10 + yb); ctx.quadraticCurveTo(bx1 + 10, top - 20 + yb + 40 * drop, hx - 16, hy - 26);
    ctx.lineTo(hx - 6, hy + 22); ctx.quadraticCurveTo(bx1 + 30, bot - 30 + yb + 20 * drop, bx1 + 10, bot - 10 + yb); ctx.quadraticCurveTo(bx1 + 10, top + 60 + yb, bx1 - 20, top + 40 + yb); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    if (!calf) { ctx.fillStyle = shade(base, 0.06); ctx.beginPath(); ctx.moveTo(bx1 + 4, top + 70 + yb); ctx.quadraticCurveTo(bx1 + 40, bot - 10 + yb + 20 * drop, bx1 + 20, bot + 4 + yb); ctx.quadraticCurveTo(bx1 + 4, bot - 20 + yb, bx1 + 4, top + 70 + yb); ctx.fill(); ctx.stroke(); }
    ctx.save(); ctx.translate(hx, hy); ctx.scale(hs, hs); ctx.rotate(lerp(0.15, 0.95, drop) + (side ? 0.3 : 0) + (o.nuzzle || 0) * 0.5);
    ctx.fillStyle = lg(ctx, -10, -30, 40, 50, [[0, tint(base, 0.1)], [1, shade(base, 0.12)]]);
    ctx.beginPath(); ctx.moveTo(-24, -26); ctx.bezierCurveTo(10, -36, 40, -22, 64, 18); ctx.bezierCurveTo(72, 36, 60, 54, 40, 50); ctx.bezierCurveTo(10, 44, -16, 28, -26, 10); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.fillStyle = '#3a2a24'; ellipse(ctx, 57, 37, 12, 10, 0.5); ctx.fill(); ctx.fillStyle = '#0e0806'; ellipse(ctx, 61, 35, 3, 2); ctx.fill();
    const lid = o.sick ? 0.55 : 0.08 + (o.blink || 0);
    ctx.fillStyle = '#1a100a'; ellipse(ctx, 14, -6, 6.5, 6.5 * (1 - Math.min(1, lid))); ctx.fill(); if (lid < 0.5) { ctx.fillStyle = '#fff'; ellipse(ctx, 12, -8, 1.8, 1.8); ctx.fill(); }
    ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(5, -8 + 4 * lid); ctx.quadraticCurveTo(14, -15 + 9 * lid, 23, -8 + 4 * lid); ctx.stroke();
    ctx.fillStyle = shade(base, 0.1); ctx.beginPath(); ctx.moveTo(-12, -20); ctx.quadraticCurveTo(-42, -30 + 16 * (o.ear || 0), -46, -10 + 12 * (o.ear || 0)); ctx.quadraticCurveTo(-30, -8, -14, -10); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
    if (!calf) { ctx.lineCap = 'round';
        for (const [fx, c] of [[1, shade('#e8dcc0', 0.3)], [0, '#e8dcc0']]) { ctx.strokeStyle = c; ctx.lineWidth = 9; ctx.beginPath(); if (fx) { ctx.moveTo(4, -28); ctx.bezierCurveTo(12, -72, 40, -100, 24, -140); } else { ctx.moveTo(-6, -26); ctx.bezierCurveTo(-30, -70, -10, -110, -40, -140); } ctx.stroke(); }
        ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-1, -26); ctx.bezierCurveTo(-24, -70, -4, -110, -36, -144); ctx.stroke(); }
    ctx.restore();
    ctx.restore();
}
function egCalf(ctx, x, y, s, o = {}) { egCow(ctx, x, y, s * 0.62, Object.assign({ calf: true, col: '#d8b890', seed: 2 }, o)); }
