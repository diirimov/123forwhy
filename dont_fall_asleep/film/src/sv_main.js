// ============================================================================
// THE SLEEPING VILLAGE · film driver. One shot per frame (src/sv_shots_*.js); the approved soundtrack DON'T FALL
// ASLEEP V2 is the clock (src/beat_map.js). Post: per-shot grade, vignette, grain; a soft flash only on the section
// impacts; the title settles on the drop (3.429 s) over the moving village; captions at one consistent position, never
// changing on a cut frame. The last shot (the eye opening on the final hit) dissolves into frame 0 for the loop.
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx, LOOPC, lctx;
const SV_DROP = 3.4286, SV_IMPACTS = [13.7143, 27.4286, 41.1429, 54.8571];
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d'); LOOPC = mkCanvas(W, H); lctx = LOOPC.getContext('2d');
    initPost(); SHOTS.sort((a, b) => a.a - b.a); svCaptions();
})();
function findShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
function drawShot(ctx, sh, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); sh.fn(ctx, t - sh.a, t, sh.b - sh.a); ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
}
function renderShotPost(dst, t) {
    const sh = findShot(t); drawShot(sctx, sh, t);
    dst.setTransform(1, 0, 0, 1, 0, 0); dst.globalAlpha = 1; dst.globalCompositeOperation = 'source-over'; dst.filter = 'none'; dst.drawImage(SCENE, 0, 0);
    post(dst, t, Object.assign({ grade: 'rgba(60,80,110,0.22)', grain: 0.08, vig: 0.8 }, sh.post || {})); return sh;
}
// the title: heavy gold letters drop in on the drop and settle with weight (like a head nodding onto a table), then
// a slow 'eyelid' line closes across them before they leave on the next bar
function svTitle(ctx, t) {
    const t0 = SV_DROP, t1 = 5.02; if (t < t0 - 0.01 || t > t1 + 0.3) return;
    const out = easeIn(clamp((t - t1) / 0.26), 2), y = 330;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const g = ctx.createLinearGradient(0, y - 250, 0, y + 260); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.35, `rgba(6,6,10,${0.55 * (1 - out)})`); g.addColorStop(0.7, `rgba(6,6,10,${0.55 * (1 - out)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - 250, W, 510);
    const lines = [['THE', 64, y - 112], ['SLEEPING', 138, y + 4], ['VILLAGE', 138, y + 140]];
    lines.forEach(([word, size, ly], li) => {
        ctx.font = `700 ${size}px Cinzel`; const sp = size * 0.06, ws = [...word].map(c => ctx.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (word.length - 1); let cx = W / 2 - tot / 2;
        [...word].forEach((c, i) => { const ti = t0 + 0.025 * (i + li * 3), d = t - ti, q = d < 0 ? 0 : 1;
            // gravity drop into place, one bounce (the weight of a falling head), then a slow sag
            const fall = d < 0 ? -300 : d < 0.09 ? -300 * Math.pow(1 - d / 0.09, 2) : -Math.sin(clamp((d - 0.09) / 0.12) * Math.PI) * 16 * Math.exp(-(d - 0.09) * 6);
            const x = cx + ws[i] / 2, sag = smooth(clamp((t - 4.3) / 0.6)) * (i % 2 ? 4 : 2);
            ctx.save(); ctx.translate(x, ly + fall + sag + out * 40); ctx.globalAlpha = q * (1 - out); ctx.rotate((i % 3 - 1) * 0.02 * smooth(clamp((t - 4.3) / 0.6)));
            ctx.lineWidth = size * 0.1; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(c, 0, 0);
            const gg = ctx.createLinearGradient(0, -size / 2, 0, size / 2); gg.addColorStop(0, '#fff2c8'); gg.addColorStop(0.5, '#f2c063'); gg.addColorStop(1, '#a86a20'); ctx.fillStyle = gg;
            ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; ctx.fillText(c, 0, 0); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
            ctx.restore(); cx += ws[i] + sp; });
    });
    const q2 = easeOut(clamp((t - t0 - 0.25) / 0.35), 3) * (1 - out), rw = 300 * q2;
    ctx.globalAlpha = q2; ctx.strokeStyle = '#f2c063'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W / 2 - rw, y - 170); ctx.lineTo(W / 2 + rw, y - 170); ctx.moveTo(W / 2 - rw, y + 222); ctx.lineTo(W / 2 + rw, y + 222); ctx.stroke();
    ctx.restore();
}
window.renderFrame = function (t) {
    const sh = renderShotPost(octx, t);
    for (const c of SV_IMPACTS) if (t >= c && t < c + 0.4) flash(octx, 0.32 * Math.exp(-(t - c) / 0.06), '236,240,255');
    svTitle(octx, t);
    // the loop seam: the last 0.33 s dissolve into frame 0 (Bolat at the table), so the end flows into the start
    const D = BM.duration, seam = 0.33;
    if (t > D - seam) { renderShotPost(lctx, 0); octx.save(); octx.globalAlpha = smooth((t - (D - seam)) / seam); octx.drawImage(LOOPC, 0, 0); octx.restore(); }
    for (const c of CAPS) drawCaption(octx, t, c);
};
// ---------------------------------------------------------------- captions (one idea each; enter after cuts)
function svCaptions() {
    const R = '#ff5a46';
    // the spoken line, subtitled (narration 0.10 - ~2.5 s)
    cap(0.18, 3.30, ['In 2013, a village', 'couldn\'t stay awake.'], ['awake'], { wordTimes: [[0.18, 0.30, 1.25, 1.33], [1.55, 1.72, 2.03]] });
    cap(3.65, 6.75, ['Kalachi, Kazakhstan.', '2013.'], ['Kalachi']);
    cap(8.75, 11.95, ['People fell asleep', 'without warning.'], ['asleep']);
    cap(13.95, 17.05, ['Some slept for days.'], ['days']);
    cap(19.9, 23.1, ['They woke up confused.'], ['confused']);
    cap(24.2, 27.25, ['Some experienced', 'hallucinations.'], ['hallucinations'], { hlCol: R });
    cap(32.75, 35.85, ['Scientists searched', 'for answers.'], ['answers']);
    cap(37.95, 41.0, ['An abandoned uranium mine', 'stood nearby.'], ['uranium'], { hlCol: R });
    cap(46.45, 49.6, ['Toxic gases', 'were suspected.'], ['suspected']);
    cap(49.85, 51.85, ['The cause is still debated.'], ['debated']);
    cap(52.2, 55.6, ['Families began leaving.'], ['leaving']);
    cap(60.15, 63.35, ['Would you', 'sleep here?'], ['sleep'], { hlCol: R });
}
