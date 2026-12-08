// ============================================================================
// KURU · shared helpers: music envelopes, beat camera, light, particles, transitions
// ============================================================================
'use strict';
const B = i => BM.bars[i];                                   // bar start (0-based)
const BT = (bar, beat) => BM.bars[bar] + beat * BM.beat;     // bar + beats
const KPAL = { jungle: '#1f3a26', jungleD: '#0e1c14', moss: '#3e5a2c', earth: '#4a3020', earthD: '#24160e', smoke: '#5a5650', fire: '#ff8a3a', fireHot: '#ffd27a', blood: '#8a1a14', night: '#0a0e14', mist: '#9aa89a' };
// envelopes
const kickEnv = (t, tau = 0.09) => decayFrom('kick', t, tau);
const clapEnv = (t, tau = 0.08) => decayFrom('clap', t, tau);
const hitEnv = (t, tau = 0.26) => Math.max(decayFrom('crash', t, tau), decayFrom('impact', t, tau));
const pingEnv = (t, tau = 0.16) => decayFrom('ping', t, tau);
function stopped(t) {   // true inside a drum stop (no kick for more than a beat and a bit)
    const k = lastEv('kick', t), n = nextEv('kick', t); return (t - k > BEAT * 1.15 && n - t > 0.02) || (n - k > BEAT * 1.5 && t > k + 0.05);
}
// beat camera: zoom bump on kicks, punch + shake on hits, sway on claps
function bcam(cam, t, o = {}) {
    const h = hitEnv(t), k = kickEnv(t), c = clapEnv(t), sh = shake(t, (o.shake ?? 18) * h + (o.idle ?? 2.2), o.seed ?? 3, 10);
    return { x: (cam.x || 0) + sh.x + (o.sway ?? 0) * c * 6, y: (cam.y || 0) + sh.y, z: (cam.z ?? 1) * (1 + (o.kick ?? 0.012) * k + (o.punch ?? 0.06) * h), r: (cam.r || 0) + sh.r * 1.5 + (o.roll ?? 0) * c * 0.004 };
}
// fire flicker 0.75..1.05 that also lifts on kicks
function flick(t, seed = 1) { return 0.84 + 0.08 * Math.sin(t * 23 + seed) + 0.08 * fbm(t * 7, seed) + 0.06 * kickEnv(t, 0.12); }
// camera keyframes helper with eased moves: keys [[t, {x,y,z,r}], ...] (times relative to shot)
function ckeys(tl, keys) { return camAt(tl, keys); }
// draw a group of world-space layers with parallax
function parallax(ctx, cam, layers) { for (const [d, fn] of layers) layer(ctx, cam, d, fn); }

// screen-space particles
function emberRise(ctx, t, n = 50, a = 0.8, seed = 4, region = [0, 0, W, H], c = '#ffb050') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
        const life = 2 + hash(i + seed) * 2.5, age = ((t + hash(i * 5.1 + seed) * life) % life) / life;
        const px = region[0] + hash(i * 7.7 + seed) * region[2] + Math.sin(t * 1.5 + i * 2) * 50, py = region[1] + region[3] - age * region[3] * 1.1;
        const k = Math.sin(age * Math.PI) * a * (0.5 + 0.5 * Math.sin(t * 20 + i));
        ctx.fillStyle = col(c, k); ellipse(ctx, px, py, 2.6, 2.6); ctx.fill(); glow(ctx, px, py, 15, '#ff6a20', k * 0.5);
    }
    ctx.restore();
}
function motes(ctx, t, n = 60, a = 0.5, seed = 9, c = '220,230,200', region = [0, 0, W, H], drift = 12) {
    for (let i = 0; i < n; i++) {
        const px = region[0] + ((hash(i * 3.3 + seed) * region[2] + Math.sin(t * 0.5 + i) * 40 + t * drift) % region[2]);
        const py = region[1] + ((hash(i * 7.1 + seed) * region[3] - t * (6 + hash(i) * 14)) % region[3] + region[3]) % region[3];
        const s = 1.2 + hash(i * 1.7) * 2.6, k = a * (0.3 + 0.7 * hash(i * 2.9)) * (0.6 + 0.4 * Math.sin(t * 2 + i));
        ctx.fillStyle = `rgba(${c},${k})`; ellipse(ctx, px, py, s, s); ctx.fill();
    }
}
function speedLines(ctx, cx, cy, k, t, c = '255,230,200', n = 70) {
    if (k <= 0.01) return; ctx.save(); ctx.globalAlpha = k;
    for (let i = 0; i < n; i++) { const a = hash(i * 3.7 + Math.floor(t * 30)) * TAU, r0 = 300 + hash(i * 1.3) * 260, r1 = 1500;
        ctx.strokeStyle = `rgba(${c},${0.25 + hash(i) * 0.4})`; ctx.lineWidth = 1.5 + hash(i * 9) * 4; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke(); }
    ctx.restore();
}
// radial blur-ish zoom smear of the current canvas content (cheap: scaled re-draws)
function zoomSmear(ctx, k, cx = W / 2, cy = H / 2, n = 5) {
    if (k <= 0.01) return; const src = pooled('zsm', W, H), sx = src.getContext('2d'); sx.drawImage(ctx.canvas, 0, 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 1; i <= n; i++) { const z = 1 + k * 0.05 * i; ctx.globalAlpha = 0.5 / i; ctx.drawImage(src, cx - cx * z, cy - cy * z, W * z, H * z); }
    ctx.restore();
}
// warm light falloff on the ground
function lightPool(ctx, x, y, r, c, a) { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.32); glow(ctx, 0, 0, r, c, a, 'lighter'); ctx.restore(); }
function vgr(ctx, y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
// soft dark film bars of light (light leak) for the music edit feel
function leak(ctx, x, y, r, c, a) { glow(ctx, x, y, r, c, a, 'screen'); }
// beat-flash on a cut: white/amber flash decaying over 0.12 s
function cutFlash(ctx, tl, a = 0.5, c = '255,220,170') { if (tl < 0.14) flash(ctx, (1 - tl / 0.14) * a, c); }
// a thin film-grain "gate weave" offset for the whole frame on kicks (subtle)
function weave(t) { return { x: fbm(t * 3, 9) * 2, y: fbm(t * 3, 19) * 2 + kickEnv(t, 0.06) * 3 }; }
// scale an animation to a beat grid: index of current beat inside a shot
const beatIdx = (t, t0) => Math.floor((t - t0) / BEAT + 1e-6);
