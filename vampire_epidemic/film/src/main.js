// ============================================================================
// THE VAMPIRE EPIDEMIC — 1732 · frame driver
// One shot is active per frame. During the four musical FREEZES (the band stops dead) the picture
// freezes too: the last frame before the stop is held, punched in, drained of colour and pulsed by
// the heartbeat, and a shot may paint a reveal into the frozen frame. Everything slams back on the downbeat.
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx, HOLD, hctx;
window.ready = (async () => {
    const fonts = [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf'], ['Cormorant Garamond', 'assets/fonts/CormorantGaramond-VF.ttf']];
    for (const [n, u] of fonts) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d');
    SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d');
    HOLD = mkCanvas(W, H); hctx = HOLD.getContext('2d');
    initTextures(); initPost();
    SHOTS.sort((a, b) => a.a - b.a);
})();
function findShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
function drawShot(ctx, sh, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); sh.fn(ctx, t - sh.a, t, sh.b - sh.a); ctx.restore();
}
const FRZ = BM.freezes;
function inFreeze(t) { for (let i = 0; i < FRZ.length; i++) if (t >= FRZ[i][0] - 1e-6 && t < FRZ[i][1] - 1e-6) return i; return -1; }
window.renderFrame = function (t) {
    const fi = inFreeze(t);
    let sh;
    if (fi >= 0) {
        // hold the frame the music stopped on (a shot can override what is held, and add a reveal)
        const [fa, fb] = FRZ[fi], u = (t - fa) / (fb - fa);
        const src = findShot(fa - 1 / FPS); sh = src;
        if (BM.hold === false) drawShot(hctx, findShot(t), t);   // V1 track: the band never stops, so the sting stays live
        else drawShot(hctx, src, src.holdT !== undefined ? src.holdT : fa - 1 / FPS);
        sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.fillStyle = '#000'; sctx.fillRect(0, 0, W, H);
        const beat = pulseAt(EVT('kick').filter(k => k >= fa - 0.01 && k < fb), t, 0.09);
        const z = 1.06 + 0.07 * easeOut(u, 2) + 0.025 * beat, cx = src.freezeX ?? W / 2, cy = src.freezeY ?? H * 0.45;
        sctx.save(); sctx.translate(cx, cy); sctx.scale(z, z); sctx.translate(-cx, -cy);
        sctx.filter = `saturate(${BM.hold === false ? 0.55 : 0.25}) contrast(1.25) brightness(${0.92 + 0.12 * beat})`; sctx.drawImage(HOLD, 0, 0); sctx.filter = 'none';
        sctx.restore();
        if (src.freezeFx) src.freezeFx(sctx, u, t, fi);
        grade(sctx, '#a0101a', 0.22 + 0.15 * beat, 'multiply');
        vignette(sctx, 0.85, '20,0,4');
        // a hairline frame tremor on each heartbeat
        if (beat > 0.3) { sctx.save(); sctx.globalAlpha = 0.25 * beat; sctx.drawImage(SCENE, 6 * beat, 0); sctx.restore(); }
    } else {
        sh = findShot(t);
        drawShot(sctx, sh, t);
    }
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.globalCompositeOperation = 'source-over'; octx.filter = 'none';
    octx.drawImage(SCENE, 0, 0);
    post(octx, t, Object.assign({ grade: 'rgba(60,20,50,0.22)', grain: 0.085 }, sh.post || {}));
    if (sh.after) sh.after(octx, t - sh.a, t);
    // slam-back flash on each unfreeze downbeat and on cuts marked flash
    const uf = decayFrom('unfreeze', t, 0.07); if (uf > 0.01) flash(octx, uf * 0.55, '255,235,225');
    // V1 track: the picture breathes with the band - a lift of light on every clap, a cold glint on the shovels, a warm swell on the bells
    if (BM.track === 'V1') {
        const cl = decayFrom('clap', t, 0.06), sv = decayFrom('shovel', t, 0.05), bl = decayFrom('bell', t, 0.5);
        if (cl > 0.02) flash(octx, cl * 0.05, '255,225,215');
        if (sv > 0.02) flash(octx, sv * 0.06, '200,215,255');
        if (bl > 0.02) { octx.save(); octx.globalCompositeOperation = 'screen'; const g = octx.createRadialGradient(W / 2, H * 0.3, 0, W / 2, H * 0.3, H * 0.7);
            g.addColorStop(0, `rgba(255,150,90,${0.16 * bl})`); g.addColorStop(1, 'rgba(255,150,90,0)'); octx.fillStyle = g; octx.fillRect(0, 0, W, H); octx.restore(); }
    }
    if (sh.flash && t - sh.a < 0.12) flash(octx, (1 - (t - sh.a) / 0.12) * sh.flash, sh.flashCol || '255,230,215');
    for (const T of TITLES) (T.draw || drawTitle)(octx, t, T);
    for (const c of CAPS) drawCaption(octx, t, c);
};
