// ============================================================================
// HYDROPHOBIA — film driver: shots, post, captions, titles, the end card. The approved soundtrack is the clock.
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx;
window.ready = (async () => {
    const fonts = [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']];
    for (const [n, u] of fonts) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d');
    SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d');
    initPost();
    SHOTS.sort((a, b) => a.a - b.a);
})();
function findShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }

// ---------------------------------------------------------------- captions (Inter 800, white, key words gold or red)
// the narration: "In 2008, a deadly virus / made people terrified of water." word by word with the voice (start 0.10 s)
const NV = 0.10;
cap(0.06, 4.05, ['In 2008, a deadly virus', 'made people terrified of water.'], ['virus', 'water'], { size: 66, hlCol: '#ff5a46',
    wordTimes: [[NV + 0.0, NV + 0.18, NV + 1.1, NV + 1.28, NV + 1.62], [NV + 2.0, NV + 2.28, NV + 2.62, NV + 3.0, NV + 3.2]] });
cap(7.98, 11.15, ['THE VIRUS ARRIVES'], ['VIRUS'], { hlCol: '#ff5a46', size: 74 });
cap(14.22, 16.42, ['ONE BITE'], ['BITE'], { hlCol: '#ff5a46', size: 96 });
cap(16.68, 19.95, ['FOR MONTHS,', 'NOTHING HAPPENED'], ['NOTHING'], { size: 72 });
cap(20.15, 23.35, ['THEN IT REACHED', 'THE BRAIN'], ['BRAIN'], { hlCol: '#ff5a46', size: 74 });
cap(25.36, 29.0, ['FEVER. FEAR.', 'CONFUSION.'], ['FEVER', 'FEAR', 'CONFUSION'], { size: 76, wordTimes: [[25.36, 26.304], [26.957]] });
cap(30.58, 33.85, ['THE HALLUCINATIONS', 'STARTED'], ['HALLUCINATIONS'], { size: 72 });
cap(35.8, 41.85, ['HE WANTED WATER…', 'BUT COULDN\'T SWALLOW'], ['WATER', 'SWALLOW'], { size: 70, hlCol: '#7fd0ff', wordTimes: [[35.8, 36.1, 36.4], [38.3, 38.45, 38.6]] });
cap(44.5, 47.7, ['THIS IS', 'HYDROPHOBIA'], ['HYDROPHOBIA'], { hlCol: '#ff5a46', size: 92 });
cap(47.98, 51.15, ['221 VILLAGES', 'AFFECTED'], ['221'], { hlCol: '#ff5a46', size: 80 });
cap(51.45, 54.65, ['104 HUMAN CASES'], ['104'], { hlCol: '#ff5a46', size: 80 });
cap(54.95, 58.1, ['ALL 104 DIED'], ['DIED'], { hlCol: '#ff5a46', size: 92 });
cap(58.4, 61.74, ['RABIES IS PREVENTABLE', 'NEVER IGNORE A BITE'], ['PREVENTABLE', 'BITE'], { size: 68, hlCol: '#f2c063', wordTimes: [[58.4, 58.55, 58.7], [60.0, 60.12, 60.24, 60.36]] });

// ---------------------------------------------------------------- titles: the film title on the drops' answer, the place card on the first village shot
function hpTitle(ctx, t, t0, t1, main, sub, o = {}) {
    if (t < t0 - 0.02 || t > t1 + 0.4) return;
    const inA = easeOut(span(t, t0, t0 + 0.18), 3), outA = easeIn(span(t, t1, t1 + 0.3), 2), a = inA * (1 - outA); if (a <= 0.003) return;
    const y = o.y ?? 300;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.globalAlpha = a; ctx.fillStyle = vgr(ctx, y - 200, y + 200, [[0, 'rgba(0,0,0,0)'], [0.3, 'rgba(4,2,6,0.5)'], [0.7, 'rgba(4,2,6,0.5)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, y - 200, W, 400);
    ctx.translate(W / 2, y); const sc = 1 + 0.12 * (1 - inA) + 0.02 * decayFrom('kick', t, 0.1); ctx.scale(sc, sc);
    if (sub) { ctx.font = '800 50px Inter'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; const sp = sub.split(''); spacedFill(ctx, sub, 0, -88, 8, true, '#f3e6cc'); }
    ctx.font = `700 ${o.size || 112}px Cinzel`; ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(0,0,0,0.92)';
    const g = ctx.createLinearGradient(0, -60, 0, 60); (o.grad || [[0, '#eaf8ff'], [0.5, '#8fd0f0'], [1, '#2a6a90']]).forEach(([k, c]) => g.addColorStop(k, c));
    const lines = Array.isArray(main) ? main : [main];
    lines.forEach((ln, i) => { const yy = i * (o.size || 112) * 1.05; ctx.strokeText(ln, 0, yy); ctx.fillStyle = g; ctx.fillText(ln, 0, yy); });
    const rw = 300 * easeOut(span(t, t0 + 0.1, t0 + 0.6), 3), ry = (lines.length - 0.5) * (o.size || 112) * 1.05 + 10;
    ctx.strokeStyle = o.rule || '#8fd0f0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-rw, ry); ctx.lineTo(rw, ry); ctx.stroke();
    // a drop hangs from the middle of the rule and falls on the next water event
    ctx.restore();
}
function spacedFill(ctx, str, x, y, sp, stroke, fillCol) {
    const ws = [...str].map(c => ctx.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (str.length - 1); let cx = x - tot / 2;
    [...str].forEach((c, i) => { if (stroke) ctx.strokeText(c, cx + ws[i] / 2, y); ctx.fillStyle = fillCol || '#fff'; ctx.fillText(c, cx + ws[i] / 2, y); cx += ws[i] + sp; });
}
window.renderFrame = function (t) {
    const sh = findShot(t);
    sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.globalAlpha = 1; sctx.globalCompositeOperation = 'source-over'; sctx.filter = 'none';
    sctx.fillStyle = '#000'; sctx.fillRect(0, 0, W, H);
    sctx.save(); sh.fn(sctx, t - sh.a, t, sh.b - sh.a); sctx.restore();
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.globalCompositeOperation = 'source-over'; octx.filter = 'none';
    octx.drawImage(SCENE, 0, 0);
    post(octx, t, Object.assign({ grade: 'rgba(60,40,90,0.16)', grain: 0.07, vig: 0.85 }, sh.post || {}));
    if (sh.after) sh.after(octx, t - sh.a, t);
    hpTitle(octx, t, 1.739, 4.2, 'THE FEAR', null, { y: 250, size: 120 });
    hpWaterTitle(octx, t);
    hpTitle(octx, t, 4.5, 7.6, 'BALI', 'INDONESIA · 2008', { y: 330, size: 150, grad: [[0, '#fff2c8'], [0.5, '#f2c063'], [1, '#a86a20']], rule: '#f2c063' });
    for (const c of CAPS) drawCaption(octx, t, c);
    hpCohortNote(octx, t);
};
// V4: the 104 figure is the documented patient cohort (the Bali case series), not every case on the island: a small
// footnote under the two "104" captions, fading with them.
function hpCohortNote(ctx, t) {
    const t0 = 51.6, t1 = 58.1; if (t < t0 || t > t1 + 0.1) return;
    const a = easeOut(span(t, t0, t0 + 0.25), 2) * (1 - span(t, t1 - 0.1, t1 + 0.1)) * (t > 54.65 && t < 54.95 ? 0.6 : 1);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = '700 36px Inter'; const y = CAP_Y + 96, txt = 'documented patients, Bali 2008–2010';
    ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 8; ctx.strokeText(txt, 540, y); ctx.fillStyle = '#e8e0d4'; ctx.fillText(txt, 540, y);
    ctx.restore();
}
// "THE FEAR / OF WATER": two lines, the second in water-blue, slammed on the drops (1.739) and held to 4.2
function hpWaterTitle(ctx, t) {
    const t0 = 1.739, t1 = 4.2; if (t < t0 - 0.02 || t > t1 + 0.4) return;
    // drawn by hpTitle above as line 1; line 2 here
    const inA = easeOut(span(t, 1.956, 2.15), 3), outA = easeIn(span(t, t1, t1 + 0.3), 2), a = inA * (1 - outA); if (a <= 0.003) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.globalAlpha = a;
    ctx.translate(W / 2, 390); const sc = 1 + 0.25 * (1 - inA) + 0.03 * decayFrom('crash', t, 0.2); ctx.scale(sc, sc);
    ctx.font = '900 132px Inter'; ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(0,0,0,0.92)'; ctx.strokeText('OF WATER', 0, 0);
    const g = ctx.createLinearGradient(0, -60, 0, 60); g.addColorStop(0, '#f0fbff'); g.addColorStop(0.5, '#7fd0ff'); g.addColorStop(1, '#2a7ab0'); ctx.fillStyle = g; ctx.fillText('OF WATER', 0, 0);
    // drips running off the letters on the water events
    for (const e of evsIn('water', 1.7, t + 0.01)) { const u = t - e.t; if (u > 0.8) continue; const x = -260 + hash(e.t * 7) * 520; hpDrop(ctx, x, 60 + u * u * 1400, 8, 0.6, 1 - u / 0.8, '#9ad8ff'); }
    ctx.restore();
}
