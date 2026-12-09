// ============================================================================
// THE DANCING CATS · V2 · film driver (the Hantavirus V2 / Tetanus driver): one shot per frame; per-shot grade,
// vignette and grain (post); flashes on the odaiko hits; the musical silence at 49.246–49.467 held as a freeze
// (last frame held, pushed in, drained, a heartbeat); the title blown in like sea spray; captions (one position).
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx, HOLD, hctx;
const FREEZE = BM.freezes && BM.freezes[0] ? BM.freezes[0] : [49.2458, 49.4667], CRASH = EVT('odaiko').filter(x => x > 0.01);
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d'); HOLD = mkCanvas(W, H); hctx = HOLD.getContext('2d');
    initPost(); SHOTS.sort((a, b) => a.a - b.a); dcCaptions();
})();
function findShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
function drawShot(ctx, sh, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); sh.fn(ctx, t - sh.a, t, sh.b - sh.a); ctx.restore();
    if (typeof DC_ENV !== 'undefined' && DC_ENV[sh.name]) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; DC_ENV[sh.name](ctx, t); ctx.restore(); }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
}
function renderShotPost(dst, t) {
    const sh = findShot(t); drawShot(sctx, sh, t);
    dst.setTransform(1, 0, 0, 1, 0, 0); dst.globalAlpha = 1; dst.globalCompositeOperation = 'source-over'; dst.filter = 'none'; dst.drawImage(SCENE, 0, 0);
    post(dst, t, Object.assign({ grade: 'rgba(40,60,110,0.2)', grain: 0.075, vig: 0.85 }, sh.post || {})); return sh;
}
// the title: each letter condenses out of a drift of dust grains blowing in from the right (the wind on the playa),
// settles gold, holds, and blows away to the left on the bar line at 5.294
function dustTitle(ctx, t) {
    const t0 = 3.533, t1 = 5.0; if (t < t0 || t > t1 + 0.4) return;
    const out = easeIn(clamp((t - t1) / 0.35), 2);
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const y = 330, g = ctx.createLinearGradient(0, y - 300, 0, y + 260); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.35, `rgba(10,6,14,${0.42 * (1 - out)})`); g.addColorStop(0.7, `rgba(10,6,14,${0.42 * (1 - out)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - 300, W, 560);
    const lines = [['MINAMATA, JAPAN', '800 64px Inter', y - 120, '#ffffff', 8], ['1956', '700 190px Cinzel', y + 40, null, 14]];
    lines.forEach(([txt, font, yy, fill, sw], li) => { ctx.font = font; const chars = [...txt], ws = chars.map(c => ctx.measureText(c).width), sp = li ? 14 : 4, tot = ws.reduce((a, b) => a + b, 0) + sp * (chars.length - 1); let cx = W / 2 - tot / 2;
        chars.forEach((c, i) => { const ti = t0 + 0.08 + li * 0.25 + 0.03 * i, q = easeOut(clamp((t - ti) / 0.35), 3), x = cx + ws[i] / 2;
            const ox = 260 * (1 - q) - out * (140 + 50 * hash(i + li * 40)), oy = (hash(i * 3 + li) - 0.5) * 120 * (1 - q) - out * 14 * hash(i + 7);
            if (q > 0.01) { ctx.save(); ctx.translate(x + ox, yy + oy); ctx.globalAlpha = q * (1 - out) * (1 - out); ctx.lineWidth = sw; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.strokeText(c, 0, 0);
                if (fill) ctx.fillStyle = fill; else { const gg = ctx.createLinearGradient(0, -90, 0, 90); gg.addColorStop(0, '#fff2c8'); gg.addColorStop(0.5, '#f2c063'); gg.addColorStop(1, '#a8681e'); ctx.fillStyle = gg; }
                ctx.fillText(c, 0, 0); ctx.restore(); }
            // the grains: a burst that converges into the letter, and blows off it on the way out
            const r = rngFrom(i * 17 + li * 101); ctx.fillStyle = 'rgba(230,240,255,0.9)';
            for (let k = 0; k < (li ? 26 : 10); k++) { const gx = x + (r() - 0.5) * ws[i], gy = yy + (r() - 0.5) * (li ? 120 : 40), dq = 1 - easeOut(clamp((t - ti + 0.15) / 0.5), 2), dout = out;
                const px = gx + dq * (300 + r() * 500) - dout * (400 + r() * 600), py = gy + dq * (r() - 0.5) * 300 - dout * r() * 200, a = (dq > 0.01 ? dq : 0) + dout * (1 - dout) * 2;
                if (a > 0.02) { ctx.globalAlpha = clamp(a) * 0.8; ctx.fillRect(px, py, 2 + r() * 3, 2 + r() * 2); } }
            cx += ws[i] + sp; }); });
    const q2 = easeOut(clamp((t - t0 - 0.4) / 0.4), 3) * (1 - out), rw = 300 * q2; ctx.globalAlpha = q2; ctx.strokeStyle = '#f2c063'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W / 2 - rw, y - 62); ctx.lineTo(W / 2 + rw, y - 62); ctx.moveTo(W / 2 - rw, y + 150); ctx.lineTo(W / 2 + rw, y + 150); ctx.stroke();
    ctx.restore();
}
window.renderFrame = function (t) {
    const inFreeze = t >= FREEZE[0] && t < FREEZE[1];
    if (inFreeze) {
        renderShotPost(hctx, FREEZE[0] - 1 / 60); const u = (t - FREEZE[0]) / (FREEZE[1] - FREEZE[0]), z = 1 + 0.07 * easeOut(u, 2);
        octx.setTransform(1, 0, 0, 1, 0, 0); octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H); octx.save(); octx.translate(W / 2, H * 0.42); octx.scale(z, z); octx.translate(-W / 2, -H * 0.42); octx.drawImage(HOLD, 0, 0); octx.restore();
        octx.save(); octx.globalCompositeOperation = 'saturation'; octx.fillStyle = `rgba(128,128,128,${0.75 * easeOut(clamp(u / 0.3), 2)})`; octx.fillRect(0, 0, W, H); octx.restore();
        const hb = Math.exp(-((t - FREEZE[0]) % 0.4417) / 0.09); vignette(octx, 0.35 + 0.3 * hb, '0,30,60');
    } else renderShotPost(octx, t);
    for (const c of CRASH) if (t >= c && t < c + 0.5) flash(octx, 0.6 * Math.exp(-(t - c) / 0.07), '255,240,220');
    // frame 0 rises from the same darkness the film ends in (the loop seam)
    if (t < 0.12) { octx.fillStyle = `rgba(0,0,0,${0.5 * (1 - t / 0.12)})`; octx.fillRect(0, 0, W, H); }
    dustTitle(octx, t);
    for (const c of CAPS) drawCaption(octx, t, c);
};
function dcCaptions() {
    const R = '#ff5a46';
    // the spoken line, word by word on the voice (Kokoro clip at 0.09 s)
    cap(0.12, 3.45, ['In 1956, Japan\u2019s cats', 'began dancing to their deaths.'], ['dancing', 'deaths'], { hlCol: R, wordTimes: [[0.09, 0.19, 1.24, 1.62], [1.99, 2.42, 2.71, 2.79, 2.91]] });
    if (typeof DC_STORY_CAPS !== 'undefined') for (const c of DC_STORY_CAPS) cap(...c);
}
