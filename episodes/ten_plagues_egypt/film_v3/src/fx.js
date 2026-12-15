// ============================================================================
// FX — fire bowls, embers, god rays, particles of light, waving cloth, stars, cracks, dust, transitions.
// Every function is a pure function of t (deterministic, parallel-render safe).
// ============================================================================
'use strict';

// ---------------------------------------------------------------- flame (layered tongues, hats make it flicker)
function flame(ctx, x, y, w, h, t, k = 1, seed = 1, hot = '#fff2c0', mid = '#ffb04a', out = '#e2501c') {
    if (k <= 0.01) return;
    const fl = 1 + 0.18 * noteOn('hat', t, 0.07) + 0.08 * fbm(t * 6, seed);
    h *= k * fl; w *= (0.7 + 0.3 * k);
    glow(ctx, x, y - h * 0.4, h * 2.4, '#ff8a3a', 0.35 * k);
    const tongue = (sc, c, a, off) => {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = c; ctx.beginPath();
        const sw = fbm(t * 3.1 + off, seed + off) * w * 0.35, tip = h * sc * (1 + 0.12 * fbm(t * 9 + off, seed));
        ctx.moveTo(x - w * sc * 0.5, y);
        ctx.bezierCurveTo(x - w * sc * 0.62, y - tip * 0.45, x + sw - w * sc * 0.2, y - tip * 0.7, x + sw * 1.4, y - tip);
        ctx.bezierCurveTo(x + sw + w * sc * 0.25, y - tip * 0.65, x + w * sc * 0.62, y - tip * 0.4, x + w * sc * 0.5, y);
        ctx.closePath(); ctx.fill(); ctx.restore();
    };
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    tongue(1.0, out, 0.55, 0); tongue(0.78, mid, 0.7, 3); tongue(0.5, hot, 0.85, 7);
    ctx.restore();
}
// bronze tripod brazier with fire
function brazier(ctx, x, y, s, t, k = 1, seed = 1, flare = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    [-1, 0, 1].forEach(d => { ctx.fillStyle = '#3a2410'; ctx.beginPath(); ctx.moveTo(d * 30 - 5, -60); ctx.quadraticCurveTo(d * 46, -20, d * 40 - (d ? 0 : 3), 0); ctx.lineTo(d * 40 + 7, 0); ctx.quadraticCurveTo(d * 52, -20, d * 30 + 5, -60); ctx.closePath(); ctx.fill(); ctx.stroke(); });
    const g = ctx.createLinearGradient(-60, -100, 60, -60); g.addColorStop(0, '#f2c46a'); g.addColorStop(0.5, '#a8682a'); g.addColorStop(1, '#4a2a10');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-64, -96); ctx.quadraticCurveTo(0, -40, 64, -96); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6a3a14'; ellipse(ctx, 0, -96, 64, 10); ctx.fill(); ctx.stroke();
    ctx.restore();
    flame(ctx, x, y - 96 * s, 90 * s, (150 + 160 * flare) * s, t, k, seed);
    embers(ctx, x, y - 120 * s, 120 * s, 420 * s * (1 + flare), t, 0.6 * k + flare * 0.5, 16, seed + 4);
}

// ---------------------------------------------------------------- god rays from a point
function godRays(ctx, x, y, n, len, t, color = '#ffe2a0', a = 0.25, spread = TAU, rot = 0, seed = 1) {
    if (a <= 0.003) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const r = rngFrom(seed);
    for (let i = 0; i < n; i++) {
        const ang = rot + (i / n) * spread + Math.sin(t * 0.3 + i) * 0.03, w = (0.02 + r() * 0.05) * (0.8 + 0.2 * Math.sin(t * 2 + i * 3));
        const g = ctx.createLinearGradient(x, y, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
        g.addColorStop(0, col(color, a * (0.5 + r() * 0.5))); g.addColorStop(1, col(color, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(ang - w) * len, y + Math.sin(ang - w) * len); ctx.lineTo(x + Math.cos(ang + w) * len, y + Math.sin(ang + w) * len); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
}

// ---------------------------------------------------------------- particles of light (deterministic trajectories)
// mode 'rise' | 'fall' | 'orbit' | 'burst' | 'pour'
function lightMotes(ctx, t, o) {
    const { n = 120, seed = 1, x = W / 2, y = H / 2, rx = 400, ry = 400, size = 4, color = '#ffe7a8', a = 1, mode = 'rise', speed = 1, t0 = 0, pulseL = null } = o;
    if (a <= 0.003) return;
    const r = rngFrom(seed);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const pk = pulseL ? 1 + 0.8 * noteOn(pulseL, t, 0.18) : 1;
    for (let i = 0; i < n; i++) {
        const ph = r(), sx = (r() - 0.5) * 2, sy = (r() - 0.5) * 2, sp = (0.4 + r() * 0.9) * speed, sz = size * (0.4 + r() * 1.2);
        let px, py, aa = 1;
        const u = ((t - t0) * sp * 0.12 + ph) % 1;
        if (mode === 'rise') { px = x + sx * rx + Math.sin(t * 1.3 + i) * 12; py = y + ry - u * ry * 2; aa = Math.sin(u * Math.PI); }
        else if (mode === 'fall') { px = x + sx * rx + Math.sin(t * 0.9 + i) * 18; py = y - ry + u * ry * 2; aa = Math.sin(u * Math.PI); }
        else if (mode === 'orbit') { const ang = ph * TAU + (t - t0) * sp * 0.6; const rr = 0.35 + 0.65 * Math.abs(sx); px = x + Math.cos(ang) * rx * rr; py = y + Math.sin(ang) * ry * rr; aa = 0.6 + 0.4 * Math.sin(t * 3 + i); }
        else if (mode === 'burst') { const d = clamp((t - t0) * sp * 0.9); const ang = ph * TAU; px = x + Math.cos(ang) * rx * easeOut(d, 3) * (0.3 + Math.abs(sx)); py = y + Math.sin(ang) * ry * easeOut(d, 3) * (0.3 + Math.abs(sy)) + d * d * 80; aa = 1 - d; }
        else { px = x + sx * rx; py = y + sy * ry; aa = 0.5 + 0.5 * Math.sin(t * (2 + r() * 3) + i); }
        const s2 = sz * pk;
        glow(ctx, px, py, s2 * 6, color, 0.22 * a * aa);
        ctx.fillStyle = col('#ffffff', 0.9 * a * aa); ellipse(ctx, px, py, s2 * 0.6, s2 * 0.6); ctx.fill();
    }
    ctx.restore();
}

// ---------------------------------------------------------------- waving cloth (crimson fabric), a sheet hanging from a top edge
function cloth(ctx, x0, y0, w, h, t, o = {}) {
    const { color = '#8e0f1e', dark = '#3a050c', light = '#e0485a', wind = 1, seed = 2, unroll = 1, a = 1 } = o;
    if (unroll <= 0 || a <= 0) return;
    const cols = 14, hh = h * unroll;
    const off = (u, v) => (Math.sin(u * 7 + t * 2.1 * wind + seed) * 0.6 + Math.sin(u * 13 - t * 3.3 * wind) * 0.25 + fbm(u * 2 + t * 0.6, seed) * 0.5) * 40 * v * wind;
    ctx.save(); ctx.globalAlpha = a;
    for (let i = 0; i < cols; i++) {
        const u0 = i / cols, u1 = (i + 1) / cols;
        const xa = x0 + u0 * w, xb = x0 + u1 * w;
        const shade = 0.5 + 0.5 * Math.sin(u0 * 7 + t * 2.1 * wind + seed + 0.6);
        ctx.fillStyle = col(mix(dark, light, shade * 0.85));
        ctx.beginPath(); ctx.moveTo(xa, y0); ctx.lineTo(xb, y0);
        for (let k = 1; k <= 10; k++) { const v = k / 10; ctx.lineTo(xb + off(u1, v), y0 + hh * v); }
        for (let k = 10; k >= 0; k--) { const v = k / 10; ctx.lineTo(xa + off(u0, v), y0 + hh * v + (k === 10 ? Math.sin(u0 * 9 + t * 3) * 8 : 0)); }
        ctx.closePath(); ctx.fill();
    }
    // hem + rod
    ctx.strokeStyle = '#d9a944'; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= cols; i++) { const u = i / cols; ctx.lineTo(x0 + u * w + off(u, 1), y0 + hh - 14); } ctx.stroke();
    ctx.restore();
}

// ---------------------------------------------------------------- cracks spreading from a point (final hit)
function cracks(ctx, x, y, k, seed = 3, len = 600, color = '#fff0c8') {
    if (k <= 0) return;
    const r = rngFrom(seed);
    ctx.save(); ctx.lineCap = 'round';
    for (let b = 0; b < 9; b++) {
        let px = x, py = y, ang = r() * TAU; const L = len * (0.4 + r() * 0.8) * easeOut(k, 2);
        ctx.beginPath(); ctx.moveTo(px, py);
        const steps = 12;
        for (let i = 1; i <= steps; i++) { ang += (r() - 0.5) * 0.9; px += Math.cos(ang) * L / steps; py += Math.sin(ang) * L / steps; ctx.lineTo(px, py); }
        ctx.strokeStyle = 'rgba(10,6,4,0.9)'; ctx.lineWidth = 7; ctx.stroke();
        ctx.strokeStyle = col(color, 0.9 * k); ctx.lineWidth = 2.5; ctx.stroke();
    }
    glow(ctx, x, y, 220 * k, color, 0.5 * k);
    ctx.restore();
}
function debris(ctx, t, te, x, y, n = 40, seed = 5, color = '#6a5a48') {
    const d = t - te; if (d < 0 || d > 2.2) return;
    const r = rngFrom(seed);
    for (let i = 0; i < n; i++) {
        const vx = (r() - 0.5) * 700, vy = -r() * 600 - 100, s = 4 + r() * 16, rot = r() * 6;
        const px = x + vx * d, py = y + vy * d + 900 * d * d;
        if (py > H + 50) continue;
        ctx.save(); ctx.translate(px, py); ctx.rotate(rot + d * (r() - 0.5) * 10);
        ctx.fillStyle = col(mix(color, '#2a2018', r()), 1 - d / 2.2); ctx.beginPath(); ctx.moveTo(-s, -s * 0.6); ctx.lineTo(s * 0.8, -s); ctx.lineTo(s, s * 0.7); ctx.lineTo(-s * 0.5, s); ctx.closePath(); ctx.fill();
        ctx.restore();
    }
}
// dust swirling in a light beam, pushed by kicks and swirled by the calls
function dustBeat(ctx, t, n, region, seed = 3, a = 0.7, color = '#ffe3b0') {
    const [x0, y0, x1, y1] = region; const r = rngFrom(seed);
    const kp = Math.max(0, accent('kick', t, { antic: 0.02, decay: 0.25, dip: 0 })), cp = decayFrom('call', t, 0.6);
    for (let i = 0; i < n; i++) {
        const bx = x0 + r() * (x1 - x0), by = y0 + r() * (y1 - y0), ph = r() * TAU, sp = 0.2 + r() * 0.6;
        const px = bx + Math.sin(t * sp + ph) * 30 + Math.sin(t * 1.7 + ph) * 40 * cp, py = by + Math.cos(t * sp * 0.8 + ph) * 22 - kp * 12 * r();
        const s = 1 + r() * 2.6, aa = a * (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 1.3 + ph)));
        glow(ctx, px, py, s * 5, color, 0.12 * aa); ctx.fillStyle = col(color, 0.7 * aa); ellipse(ctx, px, py, s * 0.6, s * 0.6); ctx.fill();
    }
}
// starfield + zodiac ring for the mithraeum ceiling / cosmos
function stars(ctx, t, k, seed = 7, n = 260, region = [0, 0, W, H], color = '#e8eeff') {
    if (k <= 0) return;
    const r = rngFrom(seed), [x0, y0, x1, y1] = region;
    for (let i = 0; i < n; i++) {
        const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), s = 0.6 + r() * 2.4, ph = r() * TAU, born = r();
        const vis = clamp((k - born * 0.7) / 0.3);
        if (vis <= 0) continue;
        const tw = 0.55 + 0.45 * Math.sin(t * (1 + r() * 3) + ph);
        if (s > 2.4) glow(ctx, x, y, s * 7, color, 0.25 * vis * tw);
        ctx.fillStyle = col(color, vis * tw); ellipse(ctx, x, y, s * 0.55, s * 0.55); ctx.fill();
    }
}
// whip transition: horizontal smear + flash, applied around a cut time
function whipAmount(t, tc, len = 0.16) { return clamp(1 - Math.abs(t - tc) / len); }
