// ============================================================================
// COVID-19 · film driver (from Hantavirus V2 hv2_main.js): one shot per frame; per-shot grade, vignette and grain;
// the three musical stops are played live inside their shots (3.182 the silent particle, 10.455 the family turning
// to the TV, 14.091 the shutter slam); flashes only on the two real impacts; the COVID-19 title slams on 3.636;
// captions at one position, never changing on a cut frame.
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx;
const CV_FLASH = [[3.6364, 0.5, '255,226,220'], [10.9091, 0.22, '220,236,255']];
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d');
    initPost(); SHOTS.sort((a, b) => a.a - b.a); cvCaptions();
})();
function cvFindShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
function cvDrawShot(ctx, sh, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); try { sh.fn(ctx, t - sh.a, t, sh.b - sh.a); } finally { ctx.restore(); }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
}
// the title: COVID-19 slams in letter by letter on the impact (3.636), each letter landing from a larger, blurred
// size; a red bar draws under it; the subtitle types on; held to 5.80, then lifts away before the cut at 5.909
function cvTitle(ctx, t) {
    const t0 = 3.6364, t1 = 5.78; if (t < t0 || t > t1 + 0.14) return;
    const out = easeIn(clamp((t - t1) / 0.13), 2), y = 470;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    // a dark band behind the block so it reads over the bright spikes
    const g = ctx.createLinearGradient(0, y - 330, 0, y + 230); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.4, `rgba(6,4,10,${0.5 * (1 - out)})`); g.addColorStop(0.75, `rgba(6,4,10,${0.5 * (1 - out)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - 330, W, 560);
    ctx.font = '900 210px Inter'; const txt = 'COVID-19', chars = [...txt], sp = 2, ws = chars.map(c => ctx.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (chars.length - 1); let cx = W / 2 - tot / 2;
    chars.forEach((c, i) => { const ti = t0 + i * 0.028, q = easeOut(clamp((t - ti) / 0.16), 3), x = cx + ws[i] / 2; cx += ws[i] + sp; if (q <= 0) return;
        const sc = lerp(1.9, 1, q) * (1 + 0.04 * Math.exp(-Math.max(0, t - ti - 0.16) / 0.12)), a = clamp(q * 1.6) * (1 - out);
        ctx.save(); ctx.translate(x, y - 40 * out); ctx.scale(sc, sc); ctx.globalAlpha = a;
        ctx.shadowColor = 'rgba(255,40,30,0.55)'; ctx.shadowBlur = 40; ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(c, 0, 0); ctx.shadowBlur = 0;
        const gg = ctx.createLinearGradient(0, -170, 0, 10); gg.addColorStop(0, '#ffffff'); gg.addColorStop(0.55, '#f2eeea'); gg.addColorStop(1, '#c8bcb8'); ctx.fillStyle = gg; ctx.fillText(c, 0, 0);
        if (q < 1) { ctx.globalAlpha = a * (1 - q) * 0.6; ctx.fillStyle = '#ff3a30'; ctx.fillText(c, 6, 0); }
        ctx.restore(); });
    // the red rule, drawn out from the centre
    const rw = 380 * easeOut(clamp((t - t0 - 0.24) / 0.3), 3) * (1 - out); ctx.fillStyle = '#e8322a'; ctx.globalAlpha = 1 - out; ctx.fillRect(W / 2 - rw, y + 38, rw * 2, 8);
    // the subtitle, letters fading on in a quick ripple
    ctx.font = '800 46px Inter'; const sub = 'THE YEAR THE WORLD STOPPED', sc_ = [...sub], sw = sc_.map(c => ctx.measureText(c).width), ls = 7, st = sw.reduce((a, b) => a + b, 0) + ls * (sc_.length - 1); let sx = W / 2 - st / 2;
    sc_.forEach((c, i) => { const q = easeOut(clamp((t - (t0 + 0.42 + i * 0.016)) / 0.2), 2), x = sx + sw[i] / 2; sx += sw[i] + ls; if (q <= 0) return;
        ctx.save(); ctx.globalAlpha = q * (1 - out); ctx.translate(x, y + 128 + 14 * (1 - q) - 40 * out); ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.strokeText(c, 0, 0); ctx.fillStyle = '#f2c063'; ctx.fillText(c, 0, 0); ctx.restore(); });
    ctx.restore();
}
window.renderFrame = function (t) {
    const sh = cvFindShot(t); cvDrawShot(sctx, sh, t);
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.globalCompositeOperation = 'source-over'; octx.filter = 'none'; octx.drawImage(SCENE, 0, 0);
    post(octx, t, Object.assign({ grade: 'rgba(40,60,110,0.2)', grain: 0.07, vig: 0.85 }, sh.post || {}));
    for (const [c, a, rgb] of CV_FLASH) if (t >= c && t < c + 0.4) flash(octx, a * Math.exp(-(t - c) / 0.07), rgb);
    cvTitle(octx, t); cvEndTitle(octx, t);
    if (!window.__NOCAP) for (const c of CAPS) drawCaption(octx, t, c);
};
function cvCaptions() {
    const R = '#ff5a46';
    // the spoken line, word by word on the voice
    cap(0.05, 3.46, ['In 2020, a deadly virus', 'swept across the world.'], ['deadly', 'virus'], { hlCol: R, wordTimes: [[0.05, 0.3, 1.09, 1.2, 1.62], [2.19, 2.37, 2.71, 2.85]] });
    cap(6.05, 8.3, ['Everything was normal.'], ['normal']);
    cap(11.02, 13.14, ['March 2020'], ['2020']);
    cap(13.28, 16.2, ['Much of the world', 'went into lockdown.'], ['lockdown'], { hlCol: R });
    // the illness (V4): one idea each, entering just after a cut, never changing on one
    cap(16.48, 19.3, ['Then, one night,', 'the cough began.'], ['cough'], { hlCol: R });
    cap(19.66, 23.05, ['A fever that', "wouldn't break."], ['fever'], { hlCol: R });
    cap(23.3, 25.42, ['No taste. No smell.'], ['smell']);
    cap(25.6, 28.1, ['The virus reached her lungs.'], ['lungs'], { hlCol: R });
    cap(29.2, 31.31, ['Pneumonia set in.'], ['Pneumonia'], { hlCol: R });
    cap(31.45, 33.6, ['Her oxygen kept dropping.'], ['oxygen'], { hlCol: R });
    cap(33.8, 36.25, ['Every breath was a fight.'], ['breath']);
    cap(36.5, 39.0, ['She was rushed to hospital.'], ['hospital'], { hlCol: R });
    cap(40.15, 43.45, ['Families stayed apart', 'to keep each other safe.'], ['apart']);
    cap(45.1, 47.2, ['Only a screen between them.'], ['screen']);
    cap(47.4, 49.5, ['Weeks later...'], []);
    cap(51.25, 52.65, ['Mom!'], ['Mom!']);
    cap(55.58, 57.2, ['She could smell again.'], ['smell']);   // V5: after the coffee cut (55.455), the embrace is 2.73 s
}
