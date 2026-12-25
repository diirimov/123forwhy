// ============================================================================
// KURU V2 film · base: music envelopes from the beat map, light rigs, small drawing helpers.
// Everything is a pure function of t, so any frame renders on its own (parallel segment renders).
// ============================================================================
'use strict';
// ---------------------------------------------------------------- music envelopes (120 Hz, 0..1)
const _ENV = {};
function envArr(name) {
    if (_ENV[name]) return _ENV[name];
    const s = BM.env[name] || ''; const a = new Float32Array(s.length);
    for (let i = 0; i < s.length; i++) a[i] = (s.charCodeAt(i) - 48) / 74;
    return _ENV[name] = a;
}
// envelope value at t (linear interpolation); lead > 0 looks slightly ahead (a mouth must open as the sound starts)
function E(name, t, lead = 0.025) {
    const a = envArr(name), x = (t + lead) * BM.envRate, i = Math.floor(x), f = x - i;
    if (i < 0 || i >= a.length - 1) return 0;
    return a[i] * (1 - f) + a[i + 1] * f;
}
// smoothed (attack/release) envelope: rises fast, falls with tau
function Es(name, t, tau = 0.12, lead = 0.025) {
    let m = 0; const n = Math.ceil(tau * 4 * BM.envRate);
    for (let k = 0; k <= n; k += 2) { const d = k / BM.envRate; m = Math.max(m, E(name, t - d, lead) * Math.exp(-d / tau)); }
    return m;
}
const BAR_T = i => BM.bars[i];
const STEP = (bar, step) => ST(bar, step);             // swung 16th as in the music (bar is 0-based)
const SEC = name => BM.sections.find(s => s.name === name);
// laugh syllables of a voice inside [a, b)
function sylls(voice, a, b) { return evsIn(voice === 'any' ? 'laugh' : 'laugh_' + voice, a, b); }
// pulse train from event list: each event gives a snap (attack 0.03 s) and decays
function pulses(list, t, tau = 0.12, att = 0.03) {
    let p = 0; for (const e of list) { const x = t - (e.t ?? e); if (x < -att || x > tau * 6) continue; p = Math.max(p, x < 0 ? 1 + x / att : Math.exp(-x / tau) * (e.s ?? 1)); }
    return clamp(p);
}
function evPulse(name, t, tau = 0.12, win = 1.2) { return pulses(evsIn(name, t - win, t + 0.05), t, tau); }
// ---------------------------------------------------------------- lights
// key: direction of the key light in face space (-1 left .. 1 right), warm/cool colours, strength
const LIGHTS = {
    fire: { x: -0.75, key: '#ff9a48', amb: '#1a1014', rim: '#ffb870', rimK: 0.7, k: 1.0 },
    fireR: { x: 0.75, key: '#ff9a48', amb: '#1a1014', rim: '#ffb870', rimK: 0.7, k: 1.0 },
    sun: { x: 0.55, key: '#ffe2b0', amb: '#2a3830', rim: '#fff0c8', rimK: 0.8, k: 0.95 },
    sunL: { x: -0.55, key: '#ffe2b0', amb: '#2a3830', rim: '#fff0c8', rimK: 0.8, k: 0.95 },
    shade: { x: 0.3, key: '#c8d8c0', amb: '#1c2622', rim: '#e8f0d0', rimK: 0.5, k: 0.75 },
    dusk: { x: 0.6, key: '#ffb47a', amb: '#1c1a24', rim: '#ffcf98', rimK: 0.8, k: 0.9 },
    night: { x: -0.5, key: '#7f9ac8', amb: '#06080e', rim: '#a8c0ff', rimK: 0.6, k: 0.6 },
    lamp: { x: -0.6, key: '#ffc070', amb: '#100a08', rim: '#ffd090', rimK: 0.6, k: 1.0 },
    mist: { x: 0.2, key: '#d8e0d8', amb: '#28302c', rim: '#f0f4f0', rimK: 0.5, k: 0.8 },
};
function litL(L, t, flick = 0) { return Object.assign({}, L, { k: L.k * (1 + flick * (0.08 * Math.sin(t * 21) + 0.07 * fbm(t * 7, 3))) }); }
// ---------------------------------------------------------------- colour helpers
function shade(c, k) { return col(mix(c, '#000000', k)); }
function tint(c, k, w = '#ffffff') { return col(mix(c, w, k)); }
function lg(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function rg(ctx, x, y, r0, r1, stops, x1, y1) { const g = ctx.createRadialGradient(x, y, r0, x1 ?? x, y1 ?? y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
// ---------------------------------------------------------------- path helpers
function pathPts(ctx, pts, close = true) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); if (close) ctx.closePath(); }
// smooth closed path through points (Catmull-Rom -> bezier)
function smoothPath(ctx, pts, close = true, tension = 0.5) {
    const n = pts.length; if (n < 3) { pathPts(ctx, pts, close); return; }
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    const P = i => close ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
    const last = close ? n : n - 1;
    for (let i = 0; i < last; i++) {
        const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
        ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * tension / 3, p1[1] + (p2[1] - p0[1]) * tension / 3, p2[0] - (p3[0] - p1[0]) * tension / 3, p2[1] - (p3[1] - p1[1]) * tension / 3, p2[0], p2[1]);
    }
    if (close) ctx.closePath();
}
// tapered limb / tube between two points with radii r0 -> r1 and an optional bulge (muscle) at u=0.35
function tube(ctx, x0, y0, x1, y1, r0, r1, bulge = 0, side = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const N = 8, A = [], Bp = [];
    for (let i = 0; i <= N; i++) {
        const u = i / N, r = lerp(r0, r1, u) + bulge * Math.sin(Math.PI * clamp(u / 0.75)) * (side > 0 ? 1 : 0.6), rb = lerp(r0, r1, u) + bulge * Math.sin(Math.PI * clamp(u / 0.75)) * (side > 0 ? 0.6 : 1);
        const px = x0 + dx * u, py = y0 + dy * u; A.push([px + nx * r, py + ny * r]); Bp.push([px - nx * rb, py - ny * rb]);
    }
    ctx.beginPath(); ctx.moveTo(A[0][0], A[0][1]); for (let i = 1; i <= N; i++) ctx.lineTo(A[i][0], A[i][1]);
    ctx.arc(x1, y1, r1, Math.atan2(ny, nx), Math.atan2(ny, nx) - Math.PI, true);
    for (let i = N; i >= 0; i--) ctx.lineTo(Bp[i][0], Bp[i][1]);
    ctx.arc(x0, y0, r0, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) - Math.PI, true);
    ctx.closePath();
}
// soft blob shadow on the ground
function contactShadow(ctx, x, y, w, a = 0.5) { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.22); ctx.fillStyle = rg(ctx, 0, 0, 0, w, [[0, `rgba(0,0,0,${a})`], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-w, -w, w * 2, w * 2); ctx.restore(); }
// cheap depth of field: draw fn into a low-res buffer and scale it up (blur by resolution)
function soft(ctx, key, k, fn, alpha = 1) {
    const d = Math.max(1, Math.round(k)); if (d <= 1) { fn(ctx); return; }
    const w = Math.ceil(W / d), h = Math.ceil(H / d), c = pooled('soft' + key, w, h), x = c.getContext('2d');
    x.setTransform(1 / d, 0, 0, 1 / d, 0, 0); fn(x);
    // a light blur at low resolution removes the bilinear blockiness of the upscale
    const c2 = pooled('soft2' + key, w, h), x2 = c2.getContext('2d'); x2.filter = 'blur(0.9px)'; x2.drawImage(c, 0, 0); x2.filter = 'none';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c2, 0, 0, w, h, 0, 0, W, H); ctx.restore();
}
// a world-space draw under a camera, with parallax depth (1 = subject plane)
function L(ctx, cam, depth, fn) { layer(ctx, cam, depth, fn); }
// camera from keyframes + beat feel
function bcam2(keys, tl, t, o = {}) {
    const c = camAt(tl, keys);
    const k = evPulse('kick', t, 0.09) * (o.kick ?? 0.008), b = evPulse('bass', t, 0.12) * (o.bass ?? 0), h = evPulse('crash', t, 0.25, 2) * (o.punch ?? 0.05);
    const sh = shake(t, (o.shake ?? 0) * evPulse('crash', t, 0.3, 2) + (o.idle ?? 1.5), o.seed ?? 3, o.freq ?? 3);
    const la = o.laugh ? Es(o.laugh, t, 0.08) * o.laughK : 0;
    return { x: c.x + sh.x, y: c.y + sh.y - la * 6, z: c.z * (1 + k + b + h + la * 0.01), r: (c.r || 0) + sh.r + (o.roll ?? 0) * Math.sin(t * 0.7) * 0.01 };
}
// handheld drift (breathing camera)
function drift(t, a = 6, seed = 1) { return { x: fbm(t * 0.35, seed) * a, y: fbm(t * 0.3, seed + 7) * a * 0.7 }; }
