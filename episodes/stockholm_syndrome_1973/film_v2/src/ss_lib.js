// ============================================================================
// STOCKHOLM SYNDROME — 1973 · shared helpers for the shots (copied from the COVID-19 V5 shot files, where they were
// defined inside shot files this film does not load, and adapted: the 1973 Swedish police light is a single blue
// rotating beacon, not a red/blue bar).
// ============================================================================
'use strict';
const SSE = k => (BM.events[k] || []).map(e => e.t ?? e);
const SS_K = SSE('kick'), SS_C = SSE('clap'), SS_OH = SSE('ohat'), SS_HAT = SSE('hat');
function cvHex(a) { return '#' + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join(''); }
function cvMixH(a, b, k) { return cvHex(mix(a, b, clamp(k))); }
// the time since the last event of a layer (Infinity before the first), and an attack/decay pulse on it
function ssSince(layer, t) { const L = BM.events[layer] || []; let best = Infinity; for (const e of L) { const te = e.t ?? e; if (te <= t) best = t - te; else break; } return best; }
function ssPulse(layer, t, dec = 0.12, att = 0.012) { const d = ssSince(layer, t); if (!isFinite(d)) return 0; return d < att ? d / att : Math.exp(-(d - att) / dec); }
// the rotating blue beacon of a 1973 Volvo patrol car: a beam that sweeps past every ~0.9 s (one turn per two beats),
// phase-locked to the bar so the sweep crosses a face on the beat. Returns {b: 0..1 intensity, ang: beam angle}
function ssBeacon(t, ph = 0, per = 2) { const u = ((t / (BM.beat * per) + ph) % 1 + 1) % 1, a = u * TAU; return { b: Math.pow(Math.max(0, Math.cos(a)), 6), ang: a, u }; }
// soft out-of-focus discs (bokeh) at fixed points, each a filled circle with a brighter rim
function cvBokeh(ctx, pts, a = 1) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const [x, y, r, c, k] of pts) { if (k * a < 0.01) continue; ctx.globalAlpha = clamp(k * a);
        ctx.fillStyle = rg(ctx, x, y, r * 0.1, r, [[0, col(c, 0.32)], [0.82, col(c, 0.42)], [0.94, col(c, 0.6)], [1, col(c, 0)]]); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// screen positions of the two eye centres of a head drawn with hvFace(x, y, s, P, ex) (iris offset included)
function cvEyes(x, y, s, P, ex) {
    const yaw = ex.yaw || 0, w = P.w || 1, R = ex.roll || 0;
    return [-1, 1].map(sd => { const lx = s * (sd * 64 * w + yaw * 114 + (ex.lookX || 0) * 12), ly = s * (-2 + (ex.lookY || 0) * 6 - (ex.pitch || 0) * 6);
        return [x + lx * Math.cos(R) - ly * Math.sin(R), y + lx * Math.sin(R) + ly * Math.cos(R)]; });
}
// catchlights of a given colour (the blue beacon, a window), strength k
function ssCatch(ctx, eyes, s, c, k, o = {}) {
    k *= (o.open ?? 1);   // V2: the catchlight goes with the eye (closed lids hide it)
    if (k < 0.01) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [ex_, ey_] of eyes) { const cx = ex_ + s * (o.dx ?? 5), cy = ey_ - s * (o.dy ?? 6);
        ctx.fillStyle = col(c, 0.85 * k); ctx.beginPath(); ctx.ellipse(cx, cy, s * 4.2, s * 2.4, -0.2, 0, TAU); ctx.fill();
        ctx.fillStyle = rg(ctx, ex_, ey_ + s * 3, 0, s * 13, [[0, col(c, 0.2 * k)], [1, col('#000000', 0)]]); ctx.beginPath(); ctx.arc(ex_, ey_ + s * 3, s * 13, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// draw fn into a pooled screen-sized layer and composite it blurred (depth of field)
function cvBlurLayer(ctx, key, px, fn, alpha = 1) {
    if (px < 0.5) { fn(ctx); return; }
    const d = px > 10 ? 2 : 1, w = Math.ceil(W / d), h = Math.ceil(H / d), c = pooled('cvbl' + key, w, h), x = c.getContext('2d'), M = ctx.getTransform();
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.filter = 'none'; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    x.setTransform(M.a / d, M.b / d, M.c / d, M.d / d, M.e / d, M.f / d); fn(x);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha; ctx.filter = `blur(${px.toFixed(2)}px)`; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, 0, 0, w, h, 0, 0, W, H); ctx.restore();
}
// a soft wave (0..1..0) through [a, b]; a gasp envelope (quick rise, slow fall)
function cvBump(t, a, b) { return t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)); }
function ssGasp(t, t0, rise, fall) { if (t < t0) return 0; if (t < t0 + rise) return easeOut((t - t0) / rise); return 1 - smooth(clamp((t - t0 - rise) / fall)); }
// a deterministic hand-held drift (two octaves of noise), amplitude in px
function ssHand(t, a = 6, sd = 3) { return { x: fbm(t * 0.9, sd) * a + fbm(t * 2.3, sd + 7) * a * 0.3, y: fbm(t * 0.8, sd + 1) * a * 0.8 + fbm(t * 2.1, sd + 9) * a * 0.25, r: fbm(t * 0.6, sd + 4) * 0.004 * a / 6 }; }
// screen-space rect helper for perspective sets: a quad from four points
function ssQuad(ctx, P) { ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }
