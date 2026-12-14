// ============================================================================
// shared shot helpers: music-driven camera hits, torch flicker, crowd drawing, set dressing
// ============================================================================
'use strict';
const B = i => BM.bars[i];                      // bar start time
const BT = (bar, beat) => BM.bars[bar] + beat * BM.beat;
// combined hit envelope: impacts and big accents punch the camera
function hitEnv(t, tau = 0.22) { return Math.max(decayFrom('impact', t, tau), decayFrom('accent', t, tau * 0.8) * 0.6, decayFrom('unfreeze', t, tau * 0.7) * 0.8,
    decayFrom('tom', t, tau * 0.6) * 0.45, decayFrom('shovel', t, tau * 0.5) * 0.28, decayFrom('frame', t, tau * 0.7) * 0.5); }
function kickEnv(t, tau = 0.08) { return decayFrom('kick', t, tau); }
// camera with automatic music reaction: zoom bump on kicks, punch + shake on hits
function musicCam(cam, t, o = {}) {
    const h = hitEnv(t), k = kickEnv(t), sh = shake(t, (o.shake ?? 22) * h + (o.idle ?? 2.5), o.seed ?? 3, 11);
    return { x: (cam.x || 0) + sh.x, y: (cam.y || 0) + sh.y, z: (cam.z ?? 1) * (1 + (o.kick ?? 0.006) * k + (o.punch ?? 0.05) * h), r: (cam.r || 0) + sh.r * 1.5 };
}
// a set drawn with parallax layers: layers = [[depth, fn], ...]
function scene(ctx, cam, layers) { for (const [d, fn] of layers) layer(ctx, cam, d, fn); }
// torch flicker envelope
function flick(t, seed = 1) { return 0.82 + 0.1 * Math.sin(t * 23 + seed) + 0.08 * fbm(t * 7, seed); }
// draw a list of figures: [{ch, pose: t=>pose, z}], sorted by z (bigger = nearer)
function figs(ctx, t, list) { list.slice().sort((a, b) => (a.z ?? 0) - (b.z ?? 0)).forEach(it => { if (it.draw) return it.draw(ctx, t); if (it.shadow) shadowEll(ctx, it.shadow[0], it.shadow[1], it.shadow[2], 0.45); fig(ctx, it.ch, it.pose, t); }); }
// persona cache
const PP = {}; function per(seed, o) { return PP[seed] || (PP[seed] = persona(seed, o)); }
// warm light pool on the ground + glow
function warmPool(ctx, x, y, r, t, seed = 1, a = 0.4) { lightPool(ctx, x, y, r, '#ff8a3a', a * flick(t, seed)); }
// screen-space dust/ash/embers overlays
function ashFall(ctx, t, n = 60, a = 0.5, seed = 9, c = '210,200,210') {
    for (let i = 0; i < n; i++) { const sp = 30 + hash(i + seed) * 70, px = ((hash(i * 3.3 + seed) * 1300 + Math.sin(t * 0.7 + i) * 60 + t * 18) % 1300) - 110, py = ((hash(i * 7.1 + seed) * 2200 + t * sp) % 2200) - 140, s = 1.5 + hash(i * 1.7) * 3.5;
        ctx.fillStyle = `rgba(${c},${a * (0.3 + hash(i) * 0.7)})`; ctx.save(); ctx.translate(px, py); ctx.rotate(t * (hash(i) - 0.5) * 4); ctx.fillRect(-s, -s / 2, s * 2, s); ctx.restore(); }
}
function emberRise(ctx, t, n = 50, a = 0.8, seed = 4, region = [0, 0, W, H]) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const life = 2 + hash(i + seed) * 2.5, age = ((t + hash(i * 5.1 + seed) * life) % life) / life;
        const px = region[0] + hash(i * 7.7 + seed) * region[2] + Math.sin(t * 1.5 + i * 2) * 50, py = region[1] + region[3] - age * region[3] * 1.1;
        const k = Math.sin(age * Math.PI) * a * (0.5 + 0.5 * Math.sin(t * 20 + i));
        ctx.fillStyle = col('#ffb050', k); ellipse(ctx, px, py, 2.4, 2.4); ctx.fill(); glow(ctx, px, py, 14, '#ff6a20', k * 0.5); }
    ctx.restore();
}
// radial speed lines toward a focus (used sparingly on shock reveals)
function speedLines(ctx, cx, cy, k, t, c = '0,0,0') {
    if (k <= 0.01) return; ctx.save(); ctx.globalAlpha = k;
    for (let i = 0; i < 60; i++) { const a = hash(i * 3.7 + Math.floor(t * 30)) * TAU, r0 = 380 + hash(i * 1.3) * 200, r1 = 1400;
        ctx.strokeStyle = `rgba(${c},${0.5 + hash(i) * 0.5})`; ctx.lineWidth = 2 + hash(i * 9) * 6; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke(); }
    ctx.restore();
}
// cinematic light leak / bloom of a warm source near the frame edge
function leak(ctx, x, y, r, c, a) { glow(ctx, x, y, r, c, a, 'screen'); }
// standard night set pieces
const SKY_RED = { red: 1, top: '#0d0206', mid: '#3d0811', bot: '#7a1a18' };
const SKY_NIGHT = { red: 0, top: '#02030a', mid: '#0f1430', bot: '#2a2446' };
const RIM_RED = 'rgba(255,110,80,0.6)', RIM_BLUE = 'rgba(170,190,255,0.5)';
