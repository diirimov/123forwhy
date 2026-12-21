// ============================================================================
// THE MAD HATTERS · film driver. One shot per frame (src/mh_shots_*.js); the LOCKED soundtrack is the clock
// (src/beat_map.js, 132 BPM, 8th swing 0.59, 33 bars = 60.000 s). Post: per-shot grade, vignette, grain; the title on
// the shatter (3.636 s); captions; the MERCURY slam (14.546 s). The musical stops are played LIVE inside the shots
// (stillness, only the watch ticks), never as held frames.
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx, HOLD, hctx;
const MH_BEAT = BM.beat, MH_BAR = BM.bar;
const MH_B = n => (n - 1) * MH_BAR;                     // bar n start (1-based)
const MH_T = (bar, beat = 1, e8 = 0) => MH_B(bar) + (beat - 1) * MH_BEAT + (e8 ? MH_BEAT * BM.swing8 : 0);
const MH_EV = k => (BM.events[k] || []).map(e => e.t ?? e);
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d'); HOLD = mkCanvas(W, H); hctx = HOLD.getContext('2d');
    initPost(); SHOTS.sort((a, b) => a.a - b.a); mhCaptions();
})();
function findShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
function drawShot(ctx, sh, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); sh.fn(ctx, t - sh.a, t, sh.b - sh.a); ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
}
function renderShotPost(dst, t, sh) {
    sh = sh || findShot(t); drawShot(sctx, sh, t);
    dst.setTransform(1, 0, 0, 1, 0, 0); dst.globalAlpha = 1; dst.globalCompositeOperation = 'source-over'; dst.filter = 'none'; dst.drawImage(SCENE, 0, 0);
    post(dst, t, Object.assign({ grade: 'rgba(70,40,50,0.14)', grain: 0.078, vig: 0.85 }, sh.post || {})); return sh;
}
// ---------------------------------------------------------------- THE MAD HATTERS (slams in on the shatter, 3.636 s)
const MH_TITLE = { t0: 3.636, t1: 6.14 };
function mhTitle(ctx, t) {
    const { t0, t1 } = MH_TITLE; if (t < t0 - 0.02 || t > t1 + 0.4) return;
    const inq = easeOut(clamp((t - t0) / 0.16), 3), out = easeIn(clamp((t - t1) / 0.2), 2), a = (1 - out);
    const y = 300, sc = lerp(1.35, 1, backOut(clamp((t - t0) / 0.3), 1.4)), sh = t - t0 < 0.25 ? (1 - (t - t0) / 0.25) * 14 * Math.sin((t - t0) * 90) : 0;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const g0 = ctx.createLinearGradient(0, y - 230, 0, y + 260); g0.addColorStop(0, 'rgba(0,0,0,0)'); g0.addColorStop(0.3, `rgba(10,4,6,${0.6 * a * inq})`); g0.addColorStop(0.75, `rgba(10,4,6,${0.6 * a * inq})`); g0.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g0; ctx.fillRect(0, y - 230, W, 490);
    ctx.globalAlpha = a * inq; ctx.translate(W / 2 + sh, y); ctx.scale(sc, sc);
    ctx.font = '800 54px Inter'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText('THE', 0, -96); ctx.fillStyle = '#f4ead6'; ctx.fillText('THE', 0, -96);
    ctx.font = '700 128px Cinzel'; ctx.lineWidth = 16; ctx.strokeText('MAD', 0, 0);
    const gg = ctx.createLinearGradient(0, -60, 0, 60); gg.addColorStop(0, '#ff8a70'); gg.addColorStop(0.5, '#d8202c'); gg.addColorStop(1, '#7a0a14'); ctx.fillStyle = gg; ctx.fillText('MAD', 0, 0);
    ctx.font = '700 112px Cinzel'; ctx.lineWidth = 15; ctx.strokeText('HATTERS', 0, 118);
    const g2 = ctx.createLinearGradient(0, 60, 0, 170); g2.addColorStop(0, '#fff2c8'); g2.addColorStop(0.5, '#f2c063'); g2.addColorStop(1, '#a86a20'); ctx.fillStyle = g2; ctx.fillText('HATTERS', 0, 118);
    // a thin rule and the place
    const rq = easeOut(clamp((t - t0 - 0.35) / 0.4), 3); ctx.globalAlpha = a * rq; ctx.strokeStyle = '#c8a060'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-260 * rq, 196); ctx.lineTo(260 * rq, 196); ctx.stroke();
    ctx.font = '800 40px Inter'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText('DANBURY, CONNECTICUT', 0, 240); ctx.fillStyle = '#ffffff'; ctx.fillText('DANBURY, CONNECTICUT', 0, 240);
    ctx.restore();
}
// ---------------------------------------------------------------- MERCURY. (bar 9 tutti hit 14.546; held through the stop)
function mhMercuryWord(ctx, t) {
    const t0 = 14.546, t1 = 16.9; if (t < t0 - 0.01 || t > t1) return;
    const q = easeOut(clamp((t - t0) / 0.12), 3), sc = lerp(1.6, 1, backOut(clamp((t - t0) / 0.28), 1.6)), out = easeIn(clamp((t - t1 + 0.2) / 0.2), 2);
    const y = 1330, shk = t - t0 < 0.3 ? (1 - (t - t0) / 0.3) * 18 * Math.sin((t - t0) * 80) : 0;
    ctx.save(); ctx.globalAlpha = q * (1 - out); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const gb = ctx.createLinearGradient(0, y - 170, 0, y + 170); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(0.3, 'rgba(0,0,0,0.6)'); gb.addColorStop(0.7, 'rgba(0,0,0,0.6)'); gb.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gb; ctx.fillRect(0, y - 170, W, 340);
    ctx.translate(W / 2 + shk, y); ctx.scale(sc, sc);
    ctx.font = '900 150px Inter'; ctx.lineWidth = 18; ctx.strokeStyle = 'rgba(0,0,0,0.95)'; ctx.strokeText('MERCURY.', 0, 0);
    ctx.shadowColor = `rgba(255,70,50,${0.55 * Math.exp(-(t - t0) / 0.6) + 0.2})`; ctx.shadowBlur = 40;
    const g = ctx.createLinearGradient(0, -70, 0, 70); g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#c8d0dc'); g.addColorStop(0.55, '#8a94a4'); g.addColorStop(1, '#dfe6f0'); ctx.fillStyle = g; ctx.fillText('MERCURY.', 0, 0);
    ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,90,70,0.85)'; ctx.lineWidth = 3; ctx.strokeText('MERCURY.', 0, 0);
    // a travelling sheen across the letters (a second fill of the glyphs, so it never leaves them)
    const sx = lerp(-520, 520, clamp((t - t0) / 0.7)); const sg = ctx.createLinearGradient(sx - 60, 0, sx + 60, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.8)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = sg; ctx.fillText('MERCURY.', 0, 0);
    ctx.restore();
}
const MH_FLASH = [[3.636, 0.5, '255,240,220'], [7.273, 0.35, '255,230,190'], [14.546, 0.75, '230,240,255']];
const MH_PREVIEW_END = 16.364;
window.renderFrame = function (t) {
    renderShotPost(octx, t);
    // dissolves: memory in (4.545) as a warm bloom crossfade
    const XF = [[4.545, 0.22, '255,214,150']];
    for (const [tc, d, c] of XF) if (t >= tc && t < tc + d) { const sh0 = findShot(tc - 1 / 60); renderShotPost(hctx, tc - 1 / 60, sh0); const q = (t - tc) / d;
        octx.save(); octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1 - smooth(q); octx.drawImage(HOLD, 0, 0); octx.restore(); flash(octx, 0.45 * Math.sin(q * Math.PI), c); }
    for (const [c, k, colr] of MH_FLASH) if (t >= c && t < c + 0.4) flash(octx, k * Math.exp(-(t - c) / 0.07), colr);
    mhTitle(octx, t);
    mhMercuryWord(octx, t);
    for (const c of CAPS) drawCaption(octx, t, c);
};
// ---------------------------------------------------------------- captions (one idea each; after the cuts)
function mhCaptions() {
    const R = '#ff5a46';
    // the narration: "In the 1800s, | hat makers were slowly going mad." (voice 0.10 - 3.43 s)
    cap(0.10, 1.56, ['In the 1800s,'], ['1800s,']);
    cap(1.64, 4.30, ['hat makers were', 'slowly going mad.'], ['mad.'], { hlCol: R });
    cap(4.78, 7.10, ['He made hats', 'for a living.'], ['hats']);
    cap(7.45, 10.50, ['This one was', 'for his daughter.'], ['daughter.']);
    cap(11.08, 14.36, ['But hat makers used', 'a dangerous chemical.'], ['dangerous', 'chemical.'], { hlCol: R });
}
