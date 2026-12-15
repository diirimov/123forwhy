// ============================================================================
// THE TEN PLAGUES OF EGYPT · props and weather for the plagues: the robed figure (Moses / Aaron, only ever a backlit
// silhouette or hands with a staff), a kiln, dust bursts, storm skies, lightning, hail, fire on the ground, barley and
// flax, an oil lamp, the throne chair, the double crown, a child's toy, a kneeling silhouette. Pure functions of t.
// ============================================================================
'use strict';
const EG_EX2 = {
    grief:   { browIn: 0.95, browUp: 0.72, frown: 0.75, squint: 0.42, open: 0.72, jaw: 0.04, press: 0.2, pitch: 0.12 },
    disgust: { browDown: 0.42, squint: 0.5, lift: 0.85, asym: 0.65, flare: 0.5, nostril: 0.4, frown: 0.32, open: 0.82 },
    pain:    { browIn: 0.95, browUp: 0.38, squint: 0.68, jaw: 0.08, frown: 0.85, press: 0.6, open: 0.8 },
    terror:  { browIn: 0.9, browUp: 1, wide: 0.95, open: 1.25, jaw: 0.18, frown: 0.9, press: 0.3, flare: 0.5, nostril: 0.4 },
    defeat:  { browIn: 0.7, browUp: 0.45, frown: 0.55, squint: 0.3, open: 0.62, jaw: 0.02, press: 0.25, pitch: 0.16 },
};
// ---------------------------------------------------------------- the robed figure in profile (faces +x), silhouette with a rim
// local units: feet at y=0, crown at y≈-1000. o: { arm: [a1, a2] angles of the near arm from hanging (rad, + = forward),
// arm2 (far arm), staff (0/1), staffAng (absolute, rad from vertical up), wind (0..1), rim (colour), rimSide (+1 light on
// the right), c (silhouette colour), t }
function egRobed(ctx, x, y, s, o = {}) {
    const t = o.t || 0, wind = o.wind ?? 0.3, c = o.c || '#0e0a10', rim = o.rim || '#ffb070', rs = o.rimSide ?? -1, lean = o.lean || 0, open = o.open || 0, dir = o.dir || 1;
    const flap = wind * (0.6 + 0.4 * Math.sin(t * 7.3) + 0.3 * fbm(t * 3, 5));
    const base = ctx.getTransform(), inv = base.inverse(), hands = [];
    const toLocal = (px, py) => { const d = inv.transformPoint(ctx.getTransform().transformPoint(new DOMPoint(px, py))); return [d.x, d.y]; };
    const draw = (fill, dx) => {
        hands.length = 0; hands.tip = null;
        ctx.save(); ctx.translate(x + dx, y); ctx.scale(s * dir, s); ctx.fillStyle = fill; ctx.strokeStyle = fill; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        // robe: shoulders to hem, the hem and the back blown by the wind (to -x)
        ctx.beginPath(); ctx.moveTo(-74, -790); ctx.bezierCurveTo(-112, -600, -150 - 60 * flap, -260, -190 - 120 * flap, -18 + 20 * flap);
        ctx.quadraticCurveTo(-60, 6, 124, -6); ctx.bezierCurveTo(112, -260, 96, -560, 76, -790); ctx.closePath(); ctx.fill();
        for (let i = 0; i < 4; i++) { const u = i / 4, bx = lerp(-180 - 110 * flap, 60, u), wv = Math.sin(t * 9 + i * 1.7) * 18 * wind; ctx.beginPath(); ctx.moveTo(bx - 30, -30); ctx.quadraticCurveTo(bx - 50 - 40 * flap, -10 + wv, bx - 70 - 60 * flap, 4 + wv); ctx.lineTo(bx + 10, -10); ctx.closePath(); ctx.fill(); }
        // the upper body leans from the hips
        ctx.translate(0, -450); ctx.rotate(lean); ctx.translate(0, 450);
        ctx.beginPath(); ctx.ellipse(4, -690, 88, 125, 0, 0, TAU); ctx.fill();               // chest and back under the robe
        ctx.fillRect(-6, -860, 50, 90);                                                         // neck
        // head: skull, brow, nose, lips and a full beard in profile
        ctx.beginPath(); ctx.ellipse(22, -905, 60, 70, 0.1, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.moveTo(66, -942); ctx.quadraticCurveTo(84, -930, 82, -910); ctx.lineTo(96, -884); ctx.lineTo(82, -874); ctx.lineTo(84, -860); ctx.lineTo(60, -850); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(30, -880); ctx.quadraticCurveTo(96, -872, 90, -838); ctx.quadraticCurveTo(92, -780, 66, -752); ctx.quadraticCurveTo(40, -770, 10, -820); ctx.closePath(); ctx.fill();
        // the headcloth: over the crown, a band at the brow, falling behind the neck and lifting in the wind
        ctx.beginPath(); ctx.moveTo(72, -946); ctx.quadraticCurveTo(40, -1000, -20, -982); ctx.quadraticCurveTo(-72, -950, -76, -880);
        ctx.quadraticCurveTo(-96 - 70 * flap, -800, -110 - 110 * flap, -720 + 26 * flap); ctx.lineTo(-40, -790); ctx.quadraticCurveTo(-30, -880, 0, -930); ctx.quadraticCurveTo(40, -946, 72, -946); ctx.closePath(); ctx.fill();
        // arms in wide sleeves; the sleeve cloth hangs from the raised forearm; open hands with fingers
        const arm = (A, w) => { if (!A) return null; const sh = [14, -770], el = [sh[0] + Math.sin(A[0]) * 230, sh[1] + Math.cos(A[0]) * 230], wr = [el[0] + Math.sin(A[1]) * 200, el[1] + Math.cos(A[1]) * 200];
            egTaper(ctx, sh[0], sh[1], el[0], el[1], w * 0.56, w * 0.42); ctx.fill(); egTaper(ctx, el[0], el[1], wr[0], wr[1], w * 0.4, w * 0.3); ctx.fill();
            const fm = [lerp(el[0], wr[0], 0.55), lerp(el[1], wr[1], 0.55)], um = [lerp(sh[0], el[0], 0.5), lerp(sh[1], el[1], 0.5)], hang = 60 + 60 * Math.max(0, -Math.cos(A[1]));
            ctx.beginPath(); ctx.moveTo(fm[0], fm[1]); ctx.quadraticCurveTo(el[0] - 20 + 14 * Math.sin(t * 5), el[1] + hang * 1.4, um[0] - 10, um[1] + hang * 0.5); ctx.lineTo(um[0], um[1]); ctx.closePath(); ctx.fill();
            const da = Math.atan2(wr[1] - el[1], wr[0] - el[0]), hc = [wr[0] + Math.cos(da) * 34, wr[1] + Math.sin(da) * 34];
            ctx.beginPath(); ctx.ellipse(hc[0], hc[1], 40, 30, da, 0, TAU); ctx.fill();
            ctx.lineWidth = 19; for (let f = 0; f < 4; f++) { const fa = da + (f - 1.5) * (0.1 + 0.18 * open), b = [hc[0] + Math.cos(fa) * 26, hc[1] + Math.sin(fa) * 26], L = [62, 70, 66, 52][f] * (0.75 + 0.25 * open);
                ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] + Math.cos(fa) * L, b[1] + Math.sin(fa) * L); ctx.stroke(); }
            const ta = da - 0.9 - 0.4 * open; ctx.lineWidth = 19; ctx.beginPath(); ctx.moveTo(hc[0], hc[1]); ctx.lineTo(hc[0] + Math.cos(ta) * 62, hc[1] + Math.sin(ta) * 62); ctx.stroke();
            hands.push(toLocal(hc[0] + Math.cos(da) * 60, hc[1] + Math.sin(da) * 60)); return hc; };
        if (o.arm2) arm(o.arm2, 76);
        const hnd = arm(o.arm || [0.1, 0.1], 90);
        if (o.staff && hnd) { const a = o.staffAng ?? 0, L1 = o.staffL ?? 820, L0 = o.staffL0 ?? 300; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(hnd[0] - Math.sin(a) * L0, hnd[1] + Math.cos(a) * L0); ctx.lineTo(hnd[0] + Math.sin(a) * L1, hnd[1] - Math.cos(a) * L1); ctx.stroke();
            hands.tip = toLocal(hnd[0] + Math.sin(a) * L1, hnd[1] - Math.cos(a) * L1); }
        ctx.restore();
    };
    draw(col(rim, 0.85), rs * dir * 4 * s * 2);
    draw(c, 0);
    return hands;   // [far hand, near hand] (or just the near one), in the caller's coordinates
}
// two hands from below the frame throwing soot upward (B1); open 0..1
function egThrowHands(ctx, x, y, s, open, t, c = '#120a08') {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineCap = 'round';
    for (const sd of [-1, 1]) { ctx.lineWidth = 120; ctx.beginPath(); ctx.moveTo(sd * 260, 700); ctx.lineTo(sd * 120, 0); ctx.stroke();
        ctx.save(); ctx.translate(sd * 110, -20); ctx.rotate(sd * 0.25 * open);
        ctx.beginPath(); ctx.ellipse(0, -40, 70, 80, 0, 0, TAU); ctx.fill();
        for (let f = 0; f < 4; f++) { const a = -Math.PI / 2 + sd * (f - 1.5) * lerp(0.12, 0.32, open), L = lerp(70, 120, open) * [0.85, 1, 0.95, 0.75][f]; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(sd * (f - 1.5) * 26, -80); ctx.lineTo(sd * (f - 1.5) * 26 + Math.cos(a) * L, -80 + Math.sin(a) * L); ctx.stroke(); }
        ctx.lineWidth = 32; ctx.beginPath(); ctx.moveTo(-sd * 50, -40); ctx.lineTo(-sd * lerp(80, 130, open), -lerp(90, 120, open)); ctx.stroke();
        ctx.restore(); }
    ctx.restore();
}
// a brick kiln: a squat dome with an arched glowing mouth and a smoking vent
function egKiln(ctx, x, y, s, t, glowK = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -260, 0, 260, 0, [[0, '#4a2a1a'], [0.45, '#8a5a3a'], [1, '#3a2016']]); ctx.beginPath(); ctx.moveTo(-280, 0); ctx.bezierCurveTo(-290, -260, -160, -380, 0, -390); ctx.bezierCurveTo(160, -380, 290, -260, 280, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col('#2a160c', 0.5); ctx.lineWidth = 3; for (let row = 1; row < 9; row++) { const yy = -row * 42; ctx.beginPath(); ctx.moveTo(-280 + row * row * 2.4, yy); ctx.lineTo(280 - row * row * 2.4, yy); ctx.stroke(); }
    const fl = glowK * (0.85 + 0.15 * fbm(t * 6, 2));
    ctx.fillStyle = rg(ctx, 0, -60, 10, 140, [[0, '#fff2b0'], [0.35, '#ffb040'], [0.75, '#c8401a'], [1, '#3a0a04']]); ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(-90, -110); ctx.arc(0, -110, 90, Math.PI, 0); ctx.lineTo(90, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
    glow(ctx, x, y - 80 * s, 520 * s, '#ff7a2a', 0.5 * fl); glow(ctx, x, y - 70 * s, 200 * s, '#ffd080', 0.35 * fl);
    for (let i = 0; i < 12; i++) { const u = ((i / 12 + t * 0.12) % 1), sx = x + (40 + u * 90 + fbm(u * 3 + t * 0.3, i) * 40) * s, sy = y - (390 + u * 700) * s, rr = (30 + u * 110) * s; ctx.fillStyle = col('#3a3038', 0.22 * (1 - u)); ctx.beginPath(); ctx.arc(sx, sy, rr, 0, TAU); ctx.fill(); }
}
// ---------------------------------------------------------------- particles: a burst of dust (or soot) from a point
// t0: the moment of impact; dir: mean direction (rad, 0 = up), spread; lit: 'lighter' sparkle share
function egBurst(ctx, t, t0, x, y, o = {}) {
    if (t < t0) return; const dt = t - t0, r = rngFrom(o.seed || 7), n = o.n || 220, c = o.c || '#e8c890', drag = o.drag ?? 2.4, g = o.g ?? -40;
    ctx.save();
    for (let i = 0; i < n; i++) {
        const a = (o.dir || 0) + (r() - 0.5) * (o.spread ?? Math.PI * 1.1), sp = (o.v || 900) * (0.2 + r() * 0.9), sz = (o.sz || 6) * (0.4 + r() * 1.3), life = (o.life || 2.5) * (0.6 + r() * 0.6);
        if (dt > life) continue;
        const d = sp * (1 - Math.exp(-drag * dt)) / drag, rise = g * dt * dt * 0.5 * (0.5 + r());
        const px = x + Math.sin(a) * d + fbm(dt * 0.8 + i, 3) * 40 * dt, py = y - Math.cos(a) * d * (o.flat ?? 1) - rise + fbm(dt * 0.7 + i, 7) * 30 * dt;
        const fade = (1 - dt / life), grow = 1 + dt * (o.grow ?? 1.5);
        if (r() < (o.lit ?? 0.3)) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col(o.litC || '#ffe8b0', 0.5 * fade); ctx.beginPath(); ctx.arc(px, py, sz * 0.5, 0, TAU); ctx.fill(); }
        else { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = col(c, (o.a ?? 0.32) * fade); ctx.beginPath(); ctx.arc(px, py, sz * grow, 0, TAU); ctx.fill(); }
    }
    ctx.restore();
}
// ---------------------------------------------------------------- storm sky: slate billows rolling, lit from below by fire
function egStormSky(ctx, cam, t, o = {}) {
    const hy = cam.hy, fire = o.fire || 0;
    ctx.fillStyle = lg(ctx, 0, hy - 1400, 0, hy + 10, [[0, '#06080e'], [0.4, '#141a2a'], [0.75, '#2a3044'], [1, ttHex(mix('#4a4a5a', '#c8602a', 0.5 * fire))]]); ctx.fillRect(-200, -200, W + 400, hy + 220);
    const r = rngFrom(o.seed || 21);
    for (let i = 0; i < 46; i++) { const u = r(), v = r(), rad = 120 + r() * 260, sp = 10 + r() * 30;
        const x = ((u * (W + 600) + t * sp * (o.wind ?? 1)) % (W + 600)) - 300, yy = hy - 80 - v * Math.min(1300, hy + 100) + fbm(t * 0.3 + i, 4) * 30;
        const lit = clamp(1 - (hy - yy) / 900);
        ctx.fillStyle = rg(ctx, x, yy - rad * 0.2, 0, rad, [[0, col(ttHex(mix('#3a4258', '#8a5a4a', 0.4 * fire * lit)), 0.55)], [0.7, col('#1a2030', 0.35)], [1, col('#0a0c14', 0)]]); ctx.beginPath(); ctx.arc(x, yy, rad, 0, TAU); ctx.fill();
        if (lit > 0.2) { ctx.fillStyle = rg(ctx, x, yy + rad * 0.5, 0, rad * 0.8, [[0, col('#6a7088', 0.12 * lit)], [1, col('#6a7088', 0)]]); ctx.beginPath(); ctx.arc(x, yy + rad * 0.4, rad * 0.8, 0, TAU); ctx.fill(); }
    }
    if (o.flash) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col('#b8c8ff', 0.35 * o.flash); ctx.fillRect(-200, -200, W + 400, hy + 220); ctx.restore(); }
}
// lightning: a jagged bolt with branches, seeded; a = brightness (flickers)
function egBolt(ctx, x0, y0, x1, y1, seed, a, w = 5) {
    if (a <= 0.01) return; const r = rngFrom(seed);
    const pts = [[x0, y0], [x1, y1]];
    for (let lvl = 0; lvl < 6; lvl++) { for (let i = pts.length - 1; i > 0; i--) { const p = pts[i - 1], q = pts[i], d = Math.hypot(q[0] - p[0], q[1] - p[1]); pts.splice(i, 0, [(p[0] + q[0]) / 2 + (r() - 0.5) * d * 0.42, (p[1] + q[1]) / 2 + (r() - 0.5) * d * 0.12]); } }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const stroke = (P, ww, c, al) => { ctx.strokeStyle = col(c, al); ctx.lineWidth = ww; ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); };
    stroke(pts, w * 6, '#6a80ff', 0.12 * a); stroke(pts, w * 2.2, '#b8c8ff', 0.4 * a); stroke(pts, w, '#ffffff', 0.95 * a);
    for (let b = 0; b < 4; b++) { const i0 = 8 + Math.floor(r() * (pts.length - 20)), P = [pts[i0]]; let p = pts[i0]; const dir = (r() - 0.5) * 2;
        for (let k = 0; k < 8; k++) { p = [p[0] + dir * 30 + (r() - 0.5) * 40, p[1] + 20 + r() * 30]; P.push(p); } stroke(P, w * 0.8, '#c8d4ff', 0.6 * a); }
    glow(ctx, x1, y1, 300, '#8aa0ff', 0.3 * a); glow(ctx, x0, y0, 400, '#8aa0ff', 0.25 * a);
    ctx.restore();
}
// a flicker envelope for a strike at t0 (two quick pulses)
function egStrike(t, t0) { const d = t - t0; if (d < 0 || d > 0.4) return 0; return Math.max(Math.exp(-d / 0.035), 0.8 * Math.exp(-Math.abs(d - 0.09) / 0.03), 0.4 * Math.exp(-Math.abs(d - 0.2) / 0.04)); }
// ---------------------------------------------------------------- hail: slanting streaks in depth, and stones bouncing on the ground
function egHail(ctx, t, o = {}) {
    const r = rngFrom(o.seed || 13), n = o.n || 260, slant = o.slant ?? 0.25, gy = o.gy ?? H;
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const depth = 0.3 + r() * 0.9, sp = 2600 * depth, x0 = r() * (W + 400) - 200, ph = r();
        const y = ((ph * (H + 400) + t * sp) % (H + 400)) - 200, x = x0 + y * slant, len = 40 * depth;
        if (y > gy) continue;
        ctx.strokeStyle = col('#e8f0ff', 0.25 + 0.5 * depth); ctx.lineWidth = 1.2 + 2.6 * depth; ctx.beginPath(); ctx.moveTo(x - slant * len, y - len); ctx.lineTo(x, y); ctx.stroke();
        ctx.fillStyle = col('#ffffff', 0.7 * depth); ctx.beginPath(); ctx.arc(x, y, 1.2 + 2.4 * depth, 0, TAU); ctx.fill(); }
    // bounces on the ground band (o.ground: [y0, y1] screen rows)
    if (o.ground) { const [g0, g1] = o.ground; for (let i = 0; i < (o.nb || 120); i++) { const u = r(), x = r() * W, yG = lerp(g0, g1, Math.pow(u, 0.7)), per = 0.35 + r() * 0.3, ph = ((t / per + r()) % 1), k = (yG - g0) / (g1 - g0 + 1);
        const hgt = (10 + 40 * k) * 4 * ph * (1 - ph); ctx.fillStyle = col('#f4f8ff', 0.8 * (1 - ph * 0.5)); ctx.beginPath(); ctx.arc(x + ph * 20 * k, yG - hgt, 1.2 + 3.2 * k, 0, TAU); ctx.fill(); } }
    ctx.restore();
}
// fire running along the ground: tongues at points (screen), each with its own flicker; k = overall strength
function egGroundFire(ctx, t, pts, k = 1) { for (const [x, y, s, sd] of pts) flame(ctx, x, y, 70 * s, 160 * s, t, k, sd, '#fff2c0', '#ffa040', '#e04a18'); }
// ---------------------------------------------------------------- a field of barley and flax at eye level (screen-space rows
// in depth): flat 0..1 bends the stalks down (hail), bare 0..1 strips the ears (locusts)
function egField(ctx, cam, t, o = {}) {
    const r = rngFrom(o.seed || 17), n = o.n || 520, wind = o.wind ?? 0.4, items = [];
    for (let i = 0; i < n; i++) { const X = cam.x + (r() - 0.5) * 2 * (o.w || 14), Z = cam.z + (o.z0 ?? 0.8) + Math.pow(r(), 1.8) * (o.d || 40); items.push([X, Z, r(), r(), r()]); }
    items.sort((a, b) => b[1] - a[1]);
    for (const [X, Z, a, b, c] of items) {
        const g = egP(cam, X, 0, Z); if (!g || g[0] < -60 || g[0] > W + 60) continue; const k = g[2], h = (0.8 + 0.35 * a) * k;
        const fl = clamp((o.flat || 0) * (0.6 + 0.8 * b) - (o.flatDelay ? o.flatDelay(X, Z) : 0)), sway = (Math.sin(t * 2.2 + X * 0.8 + Z * 0.3) * 0.12 + fbm(t * 0.9 + Z * 0.1, 5) * 0.2) * wind;
        const ang = sway + fl * (1.25 + 0.3 * c) * (c < 0.5 ? 1 : -0.6), tx = g[0] + Math.sin(ang) * h, ty = g[1] - Math.cos(ang) * h;
        const cS = ttHex(mix(o.c || '#c8b060', '#3a3020', clamp(0.25 - k / 600))), w = Math.max(1, 0.025 * k);
        ctx.strokeStyle = cS; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(g[0], g[1]); ctx.quadraticCurveTo(g[0] + Math.sin(ang * 0.5) * h * 0.5, g[1] - Math.cos(ang * 0.5) * h * 0.55, tx, ty); ctx.stroke();
        const bare = clamp((o.bare || 0) * (0.5 + b));
        if (bare < 0.95 && k > 8) { ctx.save(); ctx.translate(tx, ty); ctx.rotate(ang); ctx.globalAlpha = 1 - bare; ctx.fillStyle = o.ear || '#e0c070'; ellipse(ctx, 0, -0.08 * k, 0.025 * k, 0.09 * k); ctx.fill();
            ctx.strokeStyle = col('#f0dc98', 0.7); ctx.lineWidth = Math.max(0.6, w * 0.4); ctx.beginPath(); for (let q = 0; q < 4; q++) { ctx.moveTo(0, -0.04 * k - q * 0.03 * k); ctx.lineTo((q % 2 ? 1 : -1) * 0.04 * k, -0.2 * k - q * 0.03 * k); } ctx.stroke(); ctx.restore(); }
    }
}
// ---------------------------------------------------------------- the oil lamp (a pinched clay saucer, a wick flame)
function egOilLamp(ctx, x, y, s, t, k = 1, seed = 3) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -60, 0, 60, 0, [[0, '#6a3a1e'], [0.4, '#c8844a'], [1, '#5a2e16']]); ctx.beginPath(); ctx.moveTo(-60, -14); ctx.quadraticCurveTo(-56, 14, 0, 18); ctx.quadraticCurveTo(50, 16, 66, -6); ctx.lineTo(84, -18); ctx.lineTo(60, -20); ctx.quadraticCurveTo(0, -30, -60, -14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a1408'; ellipse(ctx, 0, -16, 44, 8); ctx.fill();
    ctx.restore();
    if (k > 0.01) { const fx = x + 76 * s, fy = y - 18 * s, fl = 0.85 + 0.15 * fbm(t * 9, seed) + 0.1 * Math.sin(t * 23 + seed);
        glow(ctx, fx, fy - 20 * s, 420 * s * k, '#ff9a40', 0.45 * k); glow(ctx, fx, fy - 14 * s, 120 * s * k, '#ffe0a0', 0.6 * k);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const h = 64 * s * k * fl, w = 16 * s * k, sw = fbm(t * 4, seed + 2) * w * 0.6;
        ctx.fillStyle = rg(ctx, fx, fy - h * 0.3, 0, h * 0.7, [[0, col('#fffbe8', 0.95 * k)], [0.5, col('#ffc060', 0.7 * k)], [1, col('#ff6a20', 0)]]); ctx.beginPath(); ctx.moveTo(fx - w, fy); ctx.bezierCurveTo(fx - w, fy - h * 0.5, fx + sw, fy - h * 0.8, fx + sw * 1.4, fy - h); ctx.bezierCurveTo(fx + w * 0.6, fy - h * 0.5, fx + w, fy - h * 0.2, fx + w, fy); ctx.closePath(); ctx.fill(); ctx.restore(); }
}
// ---------------------------------------------------------------- the throne chair around a seated figure (screen space)
// part 'back' (behind him): a tall gilded back with a lapis panel and a winged disc; 'arm' (in front): the armrest
// with a lion head on the screen-right side; L = light (0..1)
function egThroneChair(ctx, x, y, s, part, L = 1, side = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const gold = ttHex(mix('#e2b046', '#2a1a08', 0.45 * (1 - L))), goldD = ttHex(mix('#8a5a18', '#140a04', 0.45 * (1 - L))), lapis = ttHex(mix('#1f3f94', '#060a1a', 0.45 * (1 - L)));
    if (part === 'back') {
        ctx.fillStyle = lg(ctx, -420, 0, 420, 0, [[0, goldD], [0.3, gold], [0.7, gold], [1, goldD]]); ctx.beginPath(); ctx.roundRect(-430, -760, 860, 1500, 40); ctx.fill();
        ctx.fillStyle = lapis; ctx.beginPath(); ctx.roundRect(-360, -690, 720, 1300, 26); ctx.fill();
        ctx.strokeStyle = gold; ctx.lineWidth = 8; for (let i = 1; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-360 + i * 80, -690); ctx.lineTo(-360 + i * 80, 610); ctx.stroke(); }
        ctx.fillStyle = col('#2fa6a0', 0.85); for (let row = 0; row < 16; row++) for (let i = 0; i < 9; i++) { if ((row + i) % 2) continue; ctx.fillRect(-352 + i * 80, -680 + row * 80, 64, 64); }
        ctx.save(); ctx.globalAlpha = 0.9 * (0.5 + 0.5 * L); if (typeof egWingedSun === 'function') egWingedSun(ctx, 0, -620, 1.15, 1, 1); ctx.restore();
    } else {
        // armrest: a gilded bar from the back panel toward us, ending in a lapis-banded papyrus volute; a lion leg below
        ctx.scale(side, 1);
        ctx.fillStyle = lg(ctx, 0, 60, 0, 700, [[0, gold], [1, goldD]]); ctx.beginPath(); ctx.moveTo(200, 50); ctx.lineTo(280, 50); ctx.bezierCurveTo(300, 300, 240, 500, 280, 700); ctx.lineTo(180, 700); ctx.bezierCurveTo(170, 500, 220, 300, 200, 50); ctx.closePath(); ctx.fill();
        ctx.fillStyle = goldD; ctx.beginPath(); ctx.ellipse(240, 690, 70, 22, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = lg(ctx, 0, -40, 0, 60, [[0, tint(gold, 0.25)], [0.5, gold], [1, goldD]]); ctx.beginPath(); ctx.roundRect(-40, -40, 360, 90, 30); ctx.fill();
        ctx.fillStyle = lapis; for (const bx of [210, 250]) ctx.fillRect(bx, -38, 16, 86);
        // the volute: a fat scroll curling down at the end of the rest
        ctx.fillStyle = lg(ctx, 300, -60, 300, 80, [[0, tint(gold, 0.3)], [0.6, gold], [1, goldD]]); ctx.beginPath(); ctx.arc(330, 10, 62, 0, TAU); ctx.fill();
        ctx.strokeStyle = goldD; ctx.lineWidth = 9; ctx.beginPath();
        for (let k = 0; k <= 40; k++) { const u = k / 40, ang = -Math.PI / 2 + u * 4.2 * Math.PI / 2, r = 52 * (1 - 0.8 * u); const px = 330 + Math.cos(ang) * r, py = 10 + Math.sin(ang) * r; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
        ctx.fillStyle = lapis; ctx.beginPath(); ctx.arc(330, 10, 13, 0, TAU); ctx.fill();
        ctx.strokeStyle = col('#fff0c0', 0.45); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(330, 10, 54, -2.6, -1.2); ctx.stroke();
    }
    ctx.restore();
}
// the double crown (red and white), on the floor or in hand; L = light
function egCrown(ctx, x, y, s, rot = 0, L = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const red = ttHex(mix('#b8302a', '#1a0608', 0.5 * (1 - L))), white = ttHex(mix('#f0eadc', '#2a2a3a', 0.5 * (1 - L)));
    ctx.fillStyle = white; ctx.beginPath(); ctx.moveTo(-60, -40); ctx.bezierCurveTo(-70, -160, -40, -260, 0, -300); ctx.bezierCurveTo(30, -280, 40, -220, 44, -170); ctx.bezierCurveTo(60, -120, 70, -80, 60, -40); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(2, -300, 22, 0, TAU); ctx.fill();
    ctx.fillStyle = red; ctx.beginPath(); ctx.moveTo(-100, 40); ctx.lineTo(-96, -60); ctx.lineTo(-40, -80); ctx.lineTo(80, -70); ctx.lineTo(84, -200); ctx.lineTo(110, -200); ctx.lineTo(108, 40); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = red; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(84, -150); ctx.bezierCurveTo(30, -170, 10, -110, 40, -90); ctx.stroke();
    ctx.fillStyle = ttHex(mix('#e2b046', '#1a1008', 0.5 * (1 - L))); ctx.beginPath(); ctx.moveTo(-14, -60); ctx.quadraticCurveTo(-30, -110, -6, -130); ctx.quadraticCurveTo(12, -110, 2, -60); ctx.closePath(); ctx.fill();
    ctx.restore();
}
// a child's toy: a carved wooden lion with a string-pulled jaw (as in New Kingdom toys) and a leather ball
function egToy(ctx, x, y, s, L = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const wood = ttHex(mix('#c8884a', '#1a1018', 0.55 * (1 - L))), woodD = ttHex(mix('#7a4a22', '#0e0810', 0.55 * (1 - L)));
    for (const lx of [-60, -36, 40, 64]) { ctx.fillStyle = woodD; ctx.fillRect(lx - 9, -60, 18, 60); }
    ctx.fillStyle = lg(ctx, 0, -120, 0, -50, [[0, wood], [1, woodD]]); ctx.beginPath(); ctx.roundRect(-90, -120, 170, 64, 30); ctx.fill();
    // a carved mane round the head (it reads as a lion, not a dog), the head, a short hinged jaw
    ctx.fillStyle = woodD; ctx.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, rr = i % 2 ? 58 : 70; ctx.lineTo(90 + Math.cos(a) * rr, -120 + Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = wood; ctx.beginPath(); ctx.ellipse(98, -120, 42, 40, 0, 0, TAU); ctx.fill(); ctx.fillStyle = woodD; ctx.beginPath(); ctx.ellipse(122, -100, 18, 9, 0.25, 0, TAU); ctx.fill();
    ctx.fillStyle = ttHex(mix('#e0a868', '#1a1018', 0.55 * (1 - L))); ctx.beginPath(); ctx.ellipse(128, -116, 12, 10, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1a0e06'; ellipse(ctx, 112, -128, 5, 5); ctx.fill();
    ctx.strokeStyle = woodD; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-90, -100); ctx.quadraticCurveTo(-130, -140, -120, -170); ctx.stroke();
    ctx.fillStyle = ttHex(mix('#a8502a', '#140808', 0.55 * (1 - L))); ctx.beginPath(); ctx.arc(-200, -38, 38, 0, TAU); ctx.fill(); ctx.strokeStyle = col('#f0d8a0', 0.3 * L + 0.1); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-200, -38, 38, -1.2, 1.2); ctx.moveTo(-238, -38); ctx.lineTo(-162, -38); ctx.stroke();
    ctx.restore();
}
// a figure kneeling in profile (faces +x), head bowed, in silhouette with a rim: the nemes outline makes him Pharaoh
function egKneelSil(ctx, x, y, s, bow, t, o = {}) {
    const c = o.c || '#06060c', rim = o.rim || '#7a90d0';
    const draw = (fill, dx) => { ctx.save(); ctx.translate(x + dx, y); ctx.scale(s, s); ctx.fillStyle = fill;
        const br = Math.sin(t * 1.4) * 4;
        // legs folded under (the kilt), the back curving forward, the head bowed under the nemes
        ctx.beginPath(); ctx.moveTo(-180, 0); ctx.bezierCurveTo(-200, -120, -150, -200, -80, -230); ctx.lineTo(160, -40); ctx.lineTo(180, 0); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.translate(-70, -220); ctx.rotate(0.35 * bow);
        ctx.beginPath(); ctx.moveTo(-50, 0); ctx.bezierCurveTo(-60, -200, 10, -360 + br, 90, -400 + br); ctx.lineTo(150, -330); ctx.bezierCurveTo(120, -200, 90, -80, 70, 10); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.translate(110, -420 + br); ctx.rotate(0.6 * bow);
        ctx.beginPath(); ctx.arc(30, -40, 70, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-20, -110); ctx.quadraticCurveTo(60, -130, 100, -80); ctx.lineTo(70, 60); ctx.lineTo(-60, 80); ctx.quadraticCurveTo(-90, -40, -20, -110); ctx.closePath(); ctx.fill();
        ctx.restore();
        // arms: down to the floor, hands flat (or over the face when o.cover)
        ctx.lineCap = 'round'; ctx.strokeStyle = fill; ctx.lineWidth = 56; ctx.beginPath(); ctx.moveTo(110, -330); if (o.cover) { ctx.lineTo(170, -200); ctx.lineTo(190, -360); } else { ctx.lineTo(180, -170); ctx.lineTo(250, 210); } ctx.stroke();
        ctx.restore(); ctx.restore(); };
    draw(col(rim, 0.6), -3 * s * 2); draw(c, 0);
}
// a mood grade over the whole frame: night blue, storm, pale (livestock), amber (boils), dark (darkness), dawn
function egMood(ctx, kind, a = 1) {
    if (a <= 0) return;
    const M = { night: [['#2a3868', 'multiply', 0.85], ['#0a1430', 'soft-light', 0.4]], storm: [['#4a5878', 'multiply', 0.7], ['#1a2a4a', 'soft-light', 0.3]], pale: [['#c8c4b8', 'saturation', 0.5], ['#fff4e0', 'soft-light', 0.35]],
        amber: [['#e8902a', 'multiply', 0.38], ['#ffb050', 'soft-light', 0.3]], dark: [['#101420', 'multiply', 0.92]], dawn: [['#7ab8c8', 'soft-light', 0.35], ['#ffd8a0', 'soft-light', 0.25]], haze: [['#d8a050', 'soft-light', 0.45], ['#c89048', 'multiply', 0.15]], green: [['#8aa040', 'soft-light', 0.3], ['#2a3a40', 'multiply', 0.15]] };
    for (const [c, mode, al] of M[kind] || []) grade(ctx, c, al * a, mode);
}
// the shared fx.js brazier needs these two (the house INK colour and rising embers)
const INK = '#1c0f08';
function embers(ctx, x, y, w, h, t, a, n, seed) {
    if (a <= 0.01) return; const r = rngFrom(seed || 3); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const sp = 0.4 + r() * 0.6, u = ((t * sp * 0.5 + r()) % 1), px = x + (r() - 0.5) * w + fbm(u * 4 + i, seed) * w * 0.4, py = y - u * h, s = 1.5 + r() * 2.5;
        ctx.fillStyle = col(r() < 0.5 ? '#ffd080' : '#ff8a3a', a * (1 - u) * 0.9); ctx.beginPath(); ctx.arc(px, py, s, 0, TAU); ctx.fill(); }
    ctx.restore();
}

// a smooth deterministic 2-D noise (sum of skewed sinusoids), about -1..1
function egN2(x, y) {
    return 0.5 * Math.sin(x * 1.31 + Math.sin(y * 0.73 + 1.7) * 1.9) * Math.cos(y * 1.07 + Math.sin(x * 0.91 + 0.4) * 1.6)
        + 0.3 * Math.sin(x * 2.63 - y * 1.9 + Math.sin(y * 2.1) * 1.2) + 0.2 * Math.cos(x * 4.7 + y * 3.9 + Math.sin(x * 3.3));
}
// a dense swarm mass seen from above or afar: soft billowing body (blurred), sharp grains, a ragged leading edge with
// fingers. o: {seed, n, x0, x1, front (leading-edge y), depth (px behind the front), dir (1: front moves down), t,
//            c (body colour), g (grain colour), s (grain size), a}
function egSwarmMass(ctx, t, o) {
    const r = rngFrom(o.seed || 3), n = o.n || 5000, dep = o.depth || 1000, dir = o.dir || 1, s = o.s || 2.2, a = o.a ?? 1;
    const dens = (x, y) => { const v = (o.front - y) * dir / dep; const edge = 0.18 * egN2(x / 170 + t * 0.4, t * 0.3) + 0.12 * egN2(x / 60 - t, 3.1);
        return clamp((v - edge) * 4) * (0.55 + 0.45 * egN2(x / 240 - t * 0.25, y / 200 + t * 0.35)) ; };
    egLayer(ctx, 'egSwM' + (o.seed || 3), 10, c2 => { c2.globalCompositeOperation = 'source-over';
        for (let i = 0; i < 90; i++) { const x = lerp(o.x0, o.x1, r()), y = o.front - dir * r() * dep * 1.1, d = dens(x, y); if (d < 0.08) continue; const rad = 60 + 120 * r();
            c2.fillStyle = rg(c2, x, y, 0, rad, [[0, col(o.c || '#1a1410', 0.5 * d)], [1, col(o.c || '#1a1410', 0)]]); c2.beginPath(); c2.arc(x, y, rad, 0, TAU); c2.fill(); } }, a);
    ctx.save(); ctx.globalAlpha = a;
    for (let i = 0; i < n; i++) {
        const u = r(), v = r(), ph = r() * 100, z = r();
        let x = lerp(o.x0, o.x1, u), y = o.front - dir * Math.pow(v, 0.8) * dep * 1.15;
        x += fbm(t * 2.2 + ph, 3) * 30 + Math.sin(t * 9 + ph) * 3; y += fbm(t * 2.6 + ph, 7) * 24;
        const d = dens(x, y); if (d < 0.05 || r() > d * 1.3) continue;
        const sz = s * (0.6 + 0.9 * z);
        ctx.fillStyle = col(o.g || '#0e0a08', 0.5 + 0.5 * z); ctx.fillRect(x - sz, y - sz * 0.55, sz * 2, sz * 1.1);
        if (z > 0.85) { ctx.fillStyle = col('#d8d0c0', 0.25); const w = Math.sin(t * 60 + ph) * sz; ctx.fillRect(x - sz * 0.4, y - sz - Math.abs(w) * 0.5, sz * 0.8, Math.abs(w) * 0.5 + 0.5); }
    }
    ctx.restore();
}
