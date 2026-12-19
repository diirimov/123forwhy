// ============================================================================
// STOCKHOLM SYNDROME — 1973 · film driver (from the COVID-19 V5 driver): one shot per frame (each wrapped in
// try/finally so no canvas state leaks), the per-shot grade, vignette and grain, flashes on the two real impacts
// (the title slam on 3.636, the gunshot on 10.909), the title, and the captions at one position, never changing on a
// cut frame.
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx;
const SS_FLASH = [[3.6364, 0.42, '226,236,255'], [10.9091, 0.2, '255,236,200']];   // V2: the shot draws its own muzzle flashes; a lighter white-out
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d');
    initPost();
    // V2: the V1 shots that start inside a range a V2 file has claimed are dropped (V2 shots carry v2: true)
    { const keep = SHOTS.filter(s => s.v2 || !SS_V2_SEC.some(([a, b]) => s.a >= a - 1e-6 && s.a < b - 1e-6)); SHOTS.length = 0; SHOTS.push(...keep); }
    SHOTS.sort((a, b) => a.a - b.a); ssCaptions();
})();
function ssFindShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
function ssDrawShot(ctx, sh, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); try { sh.fn(ctx, t - sh.a, t, sh.b - sh.a); } finally { ctx.restore(); }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
}
// the title: STOCKHOLM / SYNDROME in a 1973 film-title style (heavy grotesque, a cream-to-burnt-orange fill, a dark
// keyline and a burgundy drop shadow), the letters dropping in on the slam (3.636), a rule with 1973 drawing out
// between the words; held to 6.15, then it lifts and fades over the morning street (no caption until 6.45)
function ssTitle(ctx, t) {
    const t0 = 3.6364, t1 = 6.3; if (t < t0 || t > t1 + 0.2) return;
    const out = easeIn(clamp((t - t1) / 0.18), 2), yA = 520, yB = 690;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    const g = ctx.createLinearGradient(0, yA - 260, 0, yB + 160); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, `rgba(8,4,6,${0.46 * (1 - out)})`); g.addColorStop(0.75, `rgba(8,4,6,${0.46 * (1 - out)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, yA - 260, W, yB - yA + 420);
    const word = (txt, y, size, d0) => { ctx.font = `900 ${size}px Inter`; const chars = [...txt], sp = size * 0.03, ws = chars.map(c => ctx.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (chars.length - 1); let cx = W / 2 - tot / 2;
        chars.forEach((c, i) => { const ti = t0 + d0 + i * 0.022, q = easeOut(clamp((t - ti) / 0.17), 3), x = cx + ws[i] / 2; cx += ws[i] + sp; if (q <= 0) return;
            const sc = lerp(1.7, 1, q) * (1 + 0.035 * Math.exp(-Math.max(0, t - ti - 0.17) / 0.1)), a = clamp(q * 1.6) * (1 - out);
            ctx.save(); ctx.translate(x, y - 36 * out - 50 * (1 - q)); ctx.scale(sc, sc); ctx.globalAlpha = a;
            ctx.fillStyle = '#5a1420'; ctx.fillText(c, 7, 7);   // the drop
            ctx.lineWidth = 9; ctx.strokeStyle = '#1e0c06'; ctx.strokeText(c, 0, 0);
            const gg = ctx.createLinearGradient(0, -size * 0.75, 0, 0); gg.addColorStop(0, '#fff2c8'); gg.addColorStop(0.45, '#f0b848'); gg.addColorStop(1, '#c8561e'); ctx.fillStyle = gg; ctx.fillText(c, 0, 0);
            ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.55; ctx.fillStyle = lg(ctx, -size * 0.4, -size * 0.7, size * 0.3, 0, [[0, 'rgba(255,255,255,0.0)'], [0.45, 'rgba(255,255,255,0.0)'], [0.5, 'rgba(255,255,240,0.7)'], [0.56, 'rgba(255,255,255,0)']]); ctx.fillText(c, 0, 0);
            ctx.restore(); }); };
    word('STOCKHOLM', yA, 150, 0); word('SYNDROME', yB, 150, 0.12);
    // the rule and the year between the words
    const rq = easeOut(clamp((t - t0 - 0.3) / 0.35), 3) * (1 - out), ym = (yA + yB) / 2 - 52;
    ctx.globalAlpha = rq; ctx.fillStyle = '#f0b848'; const rw = 300 * rq; ctx.fillRect(W / 2 - 110 - rw, ym - 3, rw, 5); ctx.fillRect(W / 2 + 110, ym - 3, rw, 5);
    ctx.font = '800 46px Inter'; ctx.textBaseline = 'middle'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(20,8,4,0.9)'; ctx.strokeText('1973', W / 2, ym); ctx.fillStyle = '#fff0cc'; ctx.fillText('1973', W / 2, ym);
    ctx.restore();
}
window.renderFrame = function (t) {
    const sh = ssFindShot(t); ssDrawShot(sctx, sh, t);
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.globalCompositeOperation = 'source-over'; octx.filter = 'none'; octx.drawImage(SCENE, 0, 0);
    post(octx, t, Object.assign({ grade: 'rgba(60,50,40,0.16)', grain: 0.075, vig: 0.85 }, sh.post || {}));
    for (const [c, a, rgb] of SS_FLASH) if (t >= c && t < c + 0.4) flash(octx, a * Math.exp(-(t - c) / 0.07), rgb);
    ssTitle(octx, t);
    if (!window.__NOCAP) for (const c of CAPS) drawCaption(octx, t, c);
};
function ssCaptions() {
    const R = '#ff5a46', BLUE = '#7ab4ff', ORANGE = '#ff8a4a';
    // the spoken line, word by word on the voice (onsets measured on the Kokoro render, placed at 0.045 s)
    cap(0.06, 1.44, ['In 1973,'], ['1973'], { wordTimes: [[0.075, 0.165]] });
    cap(1.52, 3.62, ['A hostage feared the police', 'more than her captor.'], ['police', 'captor'], { hlMap: { police: BLUE, captor: ORANGE }, wordTimes: [[1.535, 1.595, 1.805, 2.095, 2.175], [2.435, 2.595, 2.755, 2.895]] });
    cap(6.45, 9.3, ['Stockholm, Sweden.', 'August 23, 1973.'], ['Stockholm']);
    cap(10.56, 12.68, ['A gunman stormed', 'into the bank.'], ['gunman'], { hlCol: R });
    cap(12.85, 15.62, ['He took four', 'employees hostage.'], ['hostage'], { hlCol: R });
    // V3: 15–60 s, the approved storyboard's captions (BRIEF_FILM.md), timed to the music and never on a cut frame
    const GOLD = '#f2c063';
    cap(16.55, 19.95, ['He demanded money and', "a prisoner's release."], ['money', 'prisoners'], { hlMap: { money: GOLD, prisoners: ORANGE } });
    cap(20.2, 23.0, ['Four lives were', 'in his hands.'], ['Four', 'lives'], { hlCol: R });
    cap(23.25, 26.0, ['Then something', 'unexpected happened.'], ['unexpected'], { hlCol: GOLD });
    cap(26.25, 29.25, ['He gave a freezing hostage', 'his jacket.'], ['jacket'], { hlCol: ORANGE });
    cap(29.6, 32.2, ['They began talking.'], ['talking'], { hlCol: GOLD });
    cap(32.7, 35.7, ['Fear slowly mixed', 'with trust.'], ['Fear', 'trust'], { hlMap: { Fear: R, trust: GOLD } });
    cap(37.9, 40.5, ['She called', 'the Prime Minister.'], ['Prime', 'Minister'], { hlCol: GOLD });
    cap(40.7, 43.45, ['She begged to leave', 'with her captors.'], ['captors'], { hlCol: ORANGE });
    cap(43.6, 46.8, ['She feared a police assault', 'would kill them.'], ['police', 'assault'], { hlMap: { police: BLUE, assault: R } });
    cap(47.0, 49.75, ['After six days,', 'they were freed.'], ['six', 'days'], { hlCol: GOLD });
    cap(49.95, 52.5, ['Some defended', 'their captors.'], ['defended'], { hlCol: ORANGE });
    cap(52.84, 55.75, ['The world called it', 'Stockholm Syndrome.'], ['Stockholm', 'Syndrome'], { hlCol: GOLD });
    // the final quotation: on the stop (the ring alone, 55.909), through the final hit, held to the loop point (4.07 s)
    cap(55.93, 60.0, ["\u201cIt's not about love.", "It's about surviving.\u201d"], ['love', 'surviving'], { hlMap: { love: '#ff8a7a', surviving: GOLD }, size: 74 });
}
