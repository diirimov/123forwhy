// V4 quality-test page contract (montage time): captions, plaques, window.ready, renderFrame. Split out of
// eg4_qt.js in V5 so the scene library can load inside the full film without registering montage-time captions.
'use strict';
// ================================================================ captions and plaques (the V3 systems, montage times)
QT.PLAQ = [[0.0, 'II', 'FROGS', ['#e6f2a0', '#8ec24a', '#3e6a1c']], [3.585, 'V', 'LIVESTOCK', ['#fff6e0', '#e0d0b0', '#8a7a5a']], [7.167, 'VII', 'HAIL', ['#ffffff', '#b8d8ff', '#4a6aa8']], [10.749, 'X', 'FIRSTBORN', ['#ffffff', '#d8e4ff', '#7a8ab8'], 12.56]];
QT.captions = function () {
    cap(0.20, 3.40, ['Then frogs covered the land.'], ['frogs']);
    cap(3.75, 6.95, ['Then the livestock fell sick.'], ['livestock']);
    cap(7.33, 10.55, ['Hail and fire fell from the sky.'], ['Hail', 'fire']);
    cap(10.95, 14.25, ['Every house in Egypt mourned.'], ['mourned']);
};
QT.plaque = function (ctx, t) {
    for (let i = 0; i < QT.PLAQ.length; i++) {
        const q = QT.PLAQ[i], t0 = q[0], t1 = q[4] ?? (i + 1 < QT.PLAQ.length ? QT.PLAQ[i + 1][0] : QT.DUR);
        if (t < t0 - 0.02 || t > t1 + 0.06) continue;
        const first = i === 0, last = i + 1 === QT.PLAQ.length;
        let a, sc, sy = 1;
        if (first) { a = easeOut(span(t, t0, t0 + 0.2), 2); sc = 1 + 0.2 * (1 - backOut(clamp((t - t0) / 0.24), 1.5)); }
        else { const o = clamp((t - t0 - 0.03) / 0.16); a = easeOut(clamp(o * 3), 2); sy = backOut(o, 1.8); sc = 1 + 0.06 * (1 - o); }
        const out = last ? span(t, t1 - 0.3, t1) : span(t, t1 - 0.07, t1 + 0.03);
        sy *= 1 - easeIn(out, 2); a *= 1 - easeIn(clamp((out - 0.6) / 0.4), 2);
        if (a > 0.003 && sy > 0.02) drawPlagueCartouche(ctx, [t0, q[1], q[2], q[3]], a, sc, Math.exp(-Math.max(0, t - t0 - 0.12) / 0.14) * (t >= t0 + 0.12 ? 1 : 0), sy);
    }
};
// ================================================================ the page contract
let QOUT, QCTX, QSC, QSX;
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    QOUT = document.getElementById('c'); QCTX = QOUT.getContext('2d'); QSC = mkCanvas(W, H); QSX = QSC.getContext('2d');
    initPost(); QT.captions(); CAPS.sort((a, b) => a.t0 - b.t0); for (const c of CAPS) c.noBand = true;
})();
QT.find = t => { let s = QT.SHOTS[0]; for (const sh of QT.SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; };
window.renderFrame = function (t) {
    const sh = QT.find(t);
    const c = QSX; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    c.save(); sh.fn(c, t, t - sh.a, sh.b - sh.a); c.restore();
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
    post(c, t, Object.assign({ grade: 'rgba(40,50,90,0.12)', grain: 0.06, vig: 0.5 }, sh.post || {}));
    const o = QCTX; o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; o.filter = 'none';
    o.drawImage(QSC, 0, 0);
    for (const b of QT.BOOM) if (t >= b && t < b + 0.4) { const grief = b > 14; flash(o, (grief ? 0.14 : 0.32) * Math.exp(-(t - b) / (grief ? 0.1 : 0.06)), grief ? '190,205,255' : '255,236,206'); }
    QT.plaque(o, t);
    drawCapBand(o, t);
    for (const cc of CAPS) drawCaption(o, t, cc);
    // in from black over 4 frames; out to black over the last 0.5 s
    const d = Math.max(1 - span(t, 0, 0.07), span(t, QT.DUR - 0.5, QT.DUR - 0.02));
    if (d > 0.002) { o.fillStyle = `rgba(0,0,0,${d})`; o.fillRect(0, 0, W, H); }
};
