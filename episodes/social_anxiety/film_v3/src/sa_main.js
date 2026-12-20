// ============================================================================
// WHAT SOCIAL ANXIETY FEELS LIKE · film driver (from COVID V5 cv_main.js): one shot per frame; per-shot grade,
// vignette and grain; the title SOCIAL ANXIETY slams on the title accent (3.478) and holds to 6.2; captions at one
// position, never changing on a cut frame; the narration line subtitled word by word.
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx;
const SA_FLASH = [[3.4783, 0.32, '226,236,255']];
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d');
    initPost(); SHOTS.sort((a, b) => a.a - b.a); saCaptions();
})();
function saFindShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
function saDrawShot(ctx, sh, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); try { sh.fn(ctx, t - sh.a, t, sh.b - sh.a); } finally { ctx.restore(); }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
}
// the title: SOCIAL lands letter by letter on the accent (each from a larger, blurred size), ANXIETY follows a beat
// later, squeezed a little tighter than it wants to be (the pressure); a thin cold rule; held, then it lifts away
function saTitle(ctx, t) {
    const t0 = 3.4783, t1 = 6.05; if (t < t0 || t > t1 + 0.16) return;
    const out = easeIn(clamp((t - t1) / 0.15), 2), y = 430;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    const g = ctx.createLinearGradient(0, y - 300, 0, y + 260); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.4, `rgba(6,8,16,${0.46 * (1 - out)})`); g.addColorStop(0.75, `rgba(6,8,16,${0.46 * (1 - out)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - 300, W, 560);
    const word = (txt, yy, size, tStart, step, squeeze) => {
        ctx.font = `900 ${size}px Inter`; const chars = [...txt], sp = 4, ws = chars.map(c => ctx.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (chars.length - 1); let cx = W / 2 - tot / 2;
        chars.forEach((c, i) => { const ti = tStart + i * step, q = easeOut(clamp((t - ti) / 0.15), 3), x = cx + ws[i] / 2; cx += ws[i] + sp; if (q <= 0) return;
            const sq = squeeze ? 1 - 0.06 * Math.exp(-Math.max(0, t - ti - 0.15) / 0.5) : 1;
            const sc = lerp(1.8, 1, q) * (1 + 0.035 * Math.exp(-Math.max(0, t - ti - 0.15) / 0.12)), a = clamp(q * 1.6) * (1 - out);
            ctx.save(); ctx.translate(W / 2 + (x - W / 2) * sq, yy - 36 * out); ctx.scale(sc, sc); ctx.globalAlpha = a;
            ctx.shadowColor = 'rgba(80,120,255,0.5)'; ctx.shadowBlur = 36; ctx.lineWidth = 15; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(c, 0, 0); ctx.shadowBlur = 0;
            const gg = ctx.createLinearGradient(0, -size * 0.8, 0, 10); gg.addColorStop(0, '#ffffff'); gg.addColorStop(0.6, '#eef2f8'); gg.addColorStop(1, '#b8c4d8'); ctx.fillStyle = gg; ctx.fillText(c, 0, 0);
            if (q < 1) { ctx.globalAlpha = a * (1 - q) * 0.55; ctx.fillStyle = '#7aa0ff'; ctx.fillText(c, -5, 0); }
            ctx.restore(); }); };
    word('SOCIAL', y - 70, 168, t0, 0.026, false);
    word('ANXIETY', y + 110, 168, t0 + 0.2174, 0.024, true);
    const rw = 340 * easeOut(clamp((t - t0 - 0.36) / 0.3), 3) * (1 - out); ctx.fillStyle = '#9ab4ff'; ctx.globalAlpha = 1 - out; ctx.fillRect(W / 2 - rw, y + 150, rw * 2, 6);
    ctx.restore();
}
window.renderFrame = function (t) {
    const sh = saFindShot(t); saDrawShot(sctx, sh, t);
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.globalCompositeOperation = 'source-over'; octx.filter = 'none'; octx.drawImage(SCENE, 0, 0);
    post(octx, t, Object.assign({ grade: SA_GRADE.school, grain: 0.065, vig: 0.8 }, typeof sh.post === 'function' ? sh.post(t - sh.a, t) : (sh.post || {})));
    for (const [c, a, rgb] of SA_FLASH) if (t >= c && t < c + 0.4) flash(octx, a * Math.exp(-(t - c) / 0.07), rgb);
    if (!window.__NOTITLE) saTitle(octx, t);
    if (!window.__NOCAP) for (const c of CAPS) drawCaption(octx, t, c);
};
function saCaptions() {
    // the narrated line, word by word on the voice ("Ever feel like everyone is watching you?", 0.10 s)
    cap(0.12, 2.94, ['Ever feel like everyone', 'is watching you?'], ['watching'], { hlCol: '#9ab4ff', wordTimes: [[0.12, 0.42, 0.66, 1.28], [1.82, 1.94, 2.28]] });
    cap(7.07, 9.44, ['What if I look weird?'], ['weird'], { hlCol: '#9ab4ff' });
    cap(10.12, 12.42, ['What if they laugh?'], ['laugh'], { hlCol: '#9ab4ff' });
    // V3, the rest of the day. First person = what he thinks (key word in the cold blue of the narration line);
    // third person = what was really happening (key word in warm gold).
    cap(15.33, 17.72, ['Are they laughing at me?'], ['laughing'], { hlCol: '#9ab4ff' });                 // corridor
    cap(19.25, 21.60, ['Oh. That wasn\'t for me.'], ['wasnt'], { hlCol: '#9ab4ff' });
    cap(24.45, 26.75, ['I knew the answer.'], ['knew'], { hlCol: '#9ab4ff' });                       // classroom
    cap(28.00, 30.35, ['Why can\'t I say it?'], ['say'], { hlCol: '#9ab4ff' });
    cap(32.50, 34.65, ['That was my answer.'], ['my'], { hlCol: '#9ab4ff' });
    cap(34.93, 37.60, ['Just go sit with them.'], ['sit'], { hlCol: '#9ab4ff' });                    // lunch
    cap(38.40, 41.20, ['What if they', 'don\'t want me?'], ['want'], { hlCol: '#9ab4ff' });
    cap(41.87, 44.20, ['She was saving', 'him a seat.'], ['saving']);
    cap(45.40, 47.95, ['Did I look stupid today?'], ['stupid'], { hlCol: '#9ab4ff' });              // night
    cap(51.00, 53.60, ['Why didn\'t I just', 'say something?'], ['say'], { hlCol: '#9ab4ff' });
    cap(55.80, 57.95, ['They forgot in seconds.'], ['seconds']);             // the reveal
    cap(58.10, 60.75, ['He replayed it for hours.'], ['hours']);
}
