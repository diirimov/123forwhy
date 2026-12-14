// ============================================================================
// THE DEAD QUEEN'S DANCE — film driver. One shot is active per frame (shots draw their own transitions).
// The approved soundtrack (THE_DEAD_QUEENS_DANCE_V2) is the clock: shots read the beat map (src/beat_map.js).
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx;
const DUR = BM.duration;
window.ready = (async () => {
    const fonts = [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf'], ['Cormorant Garamond', 'assets/fonts/CormorantGaramond-VF.ttf']];
    for (const [n, u] of fonts) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d');
    SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d');
    initPost();
    SHOTS.sort((a, b) => a.a - b.a);
})();
function findShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
function drawShot(ctx, sh, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); sh.fn(ctx, t - sh.a, t, sh.b - sh.a); ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
}
// the RAMANENJANA title over the final dance
function finalTitle(ctx, t, t0, t1) {
    if (t < t0 - 0.02 || t > t1 + 0.5) return;
    const inA = easeOut(span(t, t0, t0 + 0.2), 3), outA = easeIn(span(t, t1, t1 + 0.4), 2), a = inA * (1 - outA); if (a <= 0.003) return;
    const y = 1330;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.globalAlpha = a; ctx.fillStyle = vgr(ctx, y - 230, y + 230, [[0, 'rgba(0,0,0,0)'], [0.3, 'rgba(6,2,8,0.55)'], [0.7, 'rgba(6,2,8,0.55)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, y - 230, W, 460);
    ctx.translate(W / 2, y);
    const sc = 1 + 0.05 * (1 - inA); ctx.scale(sc, sc);
    ctx.font = '700 100px Cinzel'; ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(0,0,0,0.92)';
    const g = ctx.createLinearGradient(0, -100, 0, 20); g.addColorStop(0, '#fff4d8'); g.addColorStop(0.5, '#f0c070'); g.addColorStop(1, '#9a5a1a'); ctx.fillStyle = g;
    // letters arrive one per sixteenth, the word settles with its spacing
    const word = 'RAMANENJANA', ws = [...word].map(c => ctx.measureText(c).width), sp = 4 + 12 * (1 - easeOut(span(t, t0, t0 + 1.0), 3));
    const tot = ws.reduce((x, y2) => x + y2, 0) + sp * (word.length - 1); let cx = -tot / 2;
    [...word].forEach((c, i) => { const q = easeOut(span(t, t0 + i * S16 * 0.5, t0 + i * S16 * 0.5 + 0.25), 3); ctx.save(); ctx.globalAlpha = a * q; ctx.strokeText(c, cx + ws[i] / 2, -40 + 30 * (1 - q)); ctx.fillText(c, cx + ws[i] / 2, -40 + 30 * (1 - q)); ctx.restore(); cx += ws[i] + sp; });
    const q2 = easeOut(span(t, t0 + 0.45, t0 + 0.8), 3);
    ctx.globalAlpha = a * q2; ctx.font = '700 64px Cinzel'; ctx.lineWidth = 10; ctx.fillStyle = '#f3e6cc'; spacedFill(ctx, 'MADAGASCAR · 1863', 0, 70, 10, true);
    const rw = 360 * easeOut(span(t, t0 + 0.1, t0 + 0.8), 3); ctx.strokeStyle = '#e8b45a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-rw, 14); ctx.lineTo(rw, 14); ctx.moveTo(-rw * 0.7, 124); ctx.lineTo(rw * 0.7, 124); ctx.stroke();
    ctx.fillStyle = '#e8b45a'; [[-rw, 14], [rw, 14]].forEach(([x, yy]) => { ctx.save(); ctx.translate(x, yy); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12); ctx.restore(); });
    ctx.restore();
}
window.renderFrame = function (t) {
    const sh = findShot(t);
    drawShot(sctx, sh, t);
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.globalCompositeOperation = 'source-over'; octx.filter = 'none';
    octx.drawImage(SCENE, 0, 0);
    post(octx, t, Object.assign({ grade: GRADES.night, grain: 0.055, vig: 0.8 }, sh.post || {}));
    if (sh.after) sh.after(octx, t - sh.a, t);
    for (const c of CAPS) drawCaption(octx, t, c);
    finalTitle(octx, t, 61.42, 64.45);
};
