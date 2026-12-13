// ============================================================================
// THE BLACK DEATH · film driver. One shot per frame (src/bd_shots_*.js); the LOCKED soundtrack is the clock
// (src/beat_map.js). Post: per-shot grade, vignette, grain; the three musical stops are freeze frames (the last frame
// held, pushed in, drained, a slow pulse); flashes on the impacts; the title on the hook (3.582 s); captions.
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx, HOLD, hctx;
const FREEZES = (BM.freezes || []).map(f => [f.t0, f.t1]);
const IMPACTS = (BM.events.impact || []).map(e => e.t).filter(x => x > 1);
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d'); HOLD = mkCanvas(W, H); hctx = HOLD.getContext('2d');
    initPost(); SHOTS.sort((a, b) => a.a - b.a); bdCaptions();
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
    post(dst, t, Object.assign({ grade: 'rgba(60,40,60,0.14)', grain: 0.078, vig: 0.85 }, sh.post || {})); return sh;
}
// THE BLACK DEATH / 1347-1351: the letters rise out of a dark smoke band one per 16th on the hook, ember-edged, then
// cool to bone and gold; out on the next bar (5.15 s) as the smoke takes them
function bdTitle(ctx, t) {
    const t0 = BAR_T(2), t1 = BAR_T(3) + 1.25; if (t < t0 - 0.05 || t > t1 + 0.4) return;
    const out = easeIn(clamp((t - t1) / 0.35), 2), y = 330, word = 'THE BLACK DEATH';
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const g = ctx.createLinearGradient(0, y - 240, 0, y + 260); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, `rgba(8,4,4,${0.62 * (1 - out)})`); g.addColorStop(0.75, `rgba(8,4,4,${0.62 * (1 - out)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - 240, W, 500);
    ctx.font = '700 88px Cinzel'; const chars = [...word], ws = chars.map(c => ctx.measureText(c).width), sp = 4, tot = ws.reduce((a, b) => a + b, 0) + sp * (chars.length - 1); let cx = W / 2 - tot / 2;
    const S16 = BM.s16;
    chars.forEach((c, i) => { const ti = t0 + 0.02 + i * S16 * 0.55, q = easeOut(clamp((t - ti) / 0.28), 3), heat = 1 - clamp((t - ti - 0.1) / 0.8);
        const x = cx + ws[i] / 2; cx += ws[i] + sp; if (c === ' ') return;
        ctx.save(); ctx.translate(x, y + 60 * (1 - q) - out * 40); ctx.globalAlpha = q * (1 - out); const sc = 1.25 - 0.25 * q; ctx.scale(sc, sc);
        ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(0,0,0,0.92)'; ctx.strokeText(c, 0, 0);
        const gg = ctx.createLinearGradient(0, -55, 0, 55); gg.addColorStop(0, ttM('#f4ead6', '#fff4e0', heat)); gg.addColorStop(0.55, ttM('#d8c4a0', '#ff9a40', heat)); gg.addColorStop(1, ttM('#7a6a54', '#c83a1a', heat)); ctx.fillStyle = gg; ctx.fillText(c, 0, 0);
        if (heat > 0) { ctx.shadowColor = `rgba(255,110,40,${0.8 * heat})`; ctx.shadowBlur = 34 * heat; ctx.fillText(c, 0, 0); ctx.shadowBlur = 0; }
        ctx.restore(); });
    const q2 = easeOut(clamp((t - t0 - 0.45) / 0.35), 3) * (1 - out), rw = 300 * q2;
    ctx.globalAlpha = q2; ctx.strokeStyle = '#c8a060'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W / 2 - rw, y + 78); ctx.lineTo(W / 2 + rw, y + 78); ctx.moveTo(W / 2 - rw, y - 82); ctx.lineTo(W / 2 + rw, y - 82); ctx.stroke();
    ctx.font = '800 58px Inter'; ctx.lineWidth = 11; ctx.strokeStyle = 'rgba(0,0,0,0.92)'; const sub = '1347–1351'; ctx.strokeText(sub, W / 2, y + 140); ctx.fillStyle = '#f2c063'; ctx.fillText(sub, W / 2, y + 140);
    ctx.restore();
}
// place cards (top): RAGUSA, 1377
const PLACES = [];
function placeCard(t0, t1, a, b) { PLACES.push({ t0, t1, a, b }); }
function drawPlace(ctx, t, p) {
    if (t < p.t0 || t > p.t1 + 0.3) return; const q = easeOut(clamp((t - p.t0) / 0.3), 3) * (1 - easeIn(clamp((t - p.t1) / 0.3), 2));
    ctx.save(); ctx.globalAlpha = q; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 210, W, 230);
    ctx.font = '700 96px Cinzel'; ctx.lineWidth = 11; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(p.a, W / 2, 290 + 20 * (1 - q)); const gg = ctx.createLinearGradient(0, 250, 0, 330); gg.addColorStop(0, '#fff2c8'); gg.addColorStop(0.5, '#f2c063'); gg.addColorStop(1, '#a86a20'); ctx.fillStyle = gg; ctx.fillText(p.a, W / 2, 290 + 20 * (1 - q));
    ctx.font = '800 56px Inter'; ctx.lineWidth = 10; ctx.strokeText(p.b, W / 2, 385); ctx.fillStyle = '#ffffff'; ctx.fillText(p.b, W / 2, 385); ctx.restore();
}
const LOOP_T0 = 89.43;
window.renderFrame = function (t) {
    const fz = FREEZES.find(f => t >= f[0] && t < f[1]);
    if (fz && fz === FREEZES[0]) {   // V3: the first stop is a LIVE close-up (only breath, tears and trembling fingers move)
        renderShotPost(octx, t); const u = (t - fz[0]) / (fz[1] - fz[0]);
        octx.save(); octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalCompositeOperation = 'saturation'; octx.fillStyle = `rgba(128,128,128,${0.3 * easeOut(clamp(u / 0.3), 2)})`; octx.fillRect(0, 0, W, H); octx.restore();
        vignette(octx, 0.3 + 0.15 * Math.sin(u * Math.PI), '30,0,10');
    } else if (fz) {
        renderShotPost(hctx, fz[0] - 1 / 60); const u = (t - fz[0]) / (fz[1] - fz[0]), z = 1 + 0.06 * easeOut(u, 2);
        octx.setTransform(1, 0, 0, 1, 0, 0); octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H); octx.save(); octx.translate(W / 2, H * 0.42); octx.scale(z, z); octx.translate(-W / 2, -H * 0.42); octx.drawImage(HOLD, 0, 0); octx.restore();
        octx.save(); octx.globalCompositeOperation = 'saturation'; octx.fillStyle = `rgba(128,128,128,${0.7 * easeOut(clamp(u / 0.3), 2)})`; octx.fillRect(0, 0, W, H); octx.restore();
        vignette(octx, 0.45 + 0.2 * Math.sin(u * Math.PI), '40,0,0');
    } else renderShotPost(octx, t);
    // FINAL MASTER: the loop. Over the last ~0.55 s the warm glow in the ship's hatch opens like an iris onto frame 0
    // itself (the sailor's lantern-lit face, settling from a slight push to exact frame 0 by 90.000 s), so the
    // last frame hands over to the first with no cut and no black.
    if (t > LOOP_T0) { const q = smooth(clamp((t - LOOP_T0) / (BM.duration - 0.06 - LOOP_T0))), z = lerp(1.12, 1, easeInOut(clamp((t - LOOP_T0) / (BM.duration - LOOP_T0)), 2));   // never below 1: the image always covers the iris
        renderShotPost(hctx, 0); const cx = lerp(B4_HATCH[0], W / 2, easeInOut(q, 2)), cy = lerp(B4_HATCH[1], H / 2, easeInOut(q, 2)), R = lerp(60, Math.hypot(W, H) * 0.62, easeIn(q, 1.6));
        octx.save(); octx.setTransform(1, 0, 0, 1, 0, 0); octx.beginPath(); octx.arc(cx, cy, R, 0, TAU); octx.clip();
        octx.translate(W / 2, H / 2); octx.scale(z, z); octx.translate(-W / 2, -H / 2); octx.globalAlpha = clamp(q * 3); octx.drawImage(HOLD, 0, 0); octx.restore();
        // a soft warm rim on the iris edge (lantern light spilling out of the hatch), gone by the end
        if (q < 0.98) { octx.save(); octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalCompositeOperation = 'screen'; const g = octx.createRadialGradient(cx, cy, R * 0.82, cx, cy, R * 1.12); g.addColorStop(0, 'rgba(255,170,90,0)'); g.addColorStop(0.5, `rgba(255,170,90,${0.35 * (1 - q)})`); g.addColorStop(1, 'rgba(255,170,90,0)'); octx.fillStyle = g; octx.fillRect(0, 0, W, H); octx.restore(); } }
    for (const c of IMPACTS) if (t >= c && t < c + 0.5) flash(octx, (c > 14.2 && c < 18 ? 0.2 : c > 87 ? 0.0 : 0.55) * Math.exp(-(t - c) / 0.07), '255,236,210');
    bdTitle(octx, t);
    for (const p of PLACES) drawPlace(octx, t, p);
    for (const c of CAPS) drawCaption(octx, t, c);
};
// ---------------------------------------------------------------- captions (STORYBOARD.md; one idea each, after cuts)
function bdCaptions() {
    const R = '#ff5a46';
    cap(0.10, 1.48, ['In 1347,'], ['1347,']);
    cap(1.62, 3.72, ['a ship brought', 'death to Europe.'], ['ship', 'death'], { hlCol: R });
    cap(7.35, 10.55, ['Years earlier, the plague was', 'spreading through Central Asia.'], ['Central', 'Asia.']);
    cap(10.95, 14.10, ['Infected fleas helped', 'spread the disease.'], ['fleas'], { hlCol: R });
    cap(16.25, 19.75, ['The killer was a bacterium', 'called Yersinia pestis.'], ['Yersinia', 'pestis.'], { hlCol: R });
    cap(22.00, 25.90, ['Fever, chills and severe pain', 'appeared suddenly.'], ['Fever,', 'chills', 'pain'], { hlCol: R });
    cap(28.90, 32.40, ['Painful swellings called', 'buboes appeared.'], ['buboes'], { hlCol: R });
    cap(35.88, 38.98, ['The infection could spread', 'into the bloodstream.'], ['bloodstream.'], { hlCol: R });
    cap(39.15, 41.62, ['In severe cases, tissue', 'could turn black.'], ['black.'], { hlCol: R });
    cap(41.80, 46.30, ['When plague infected the lungs,', 'coughing could spread it.'], ['lungs,', 'coughing'], { hlCol: R });
    cap(46.75, 50.00, ['Doctors had no', 'effective treatment.'], ['no', 'effective']);
    cap(54.00, 57.60, ['Many believed it was', 'a punishment from God.'], ['punishment']);
    cap(59.30, 62.60, ['Families were torn apart.'], ['torn', 'apart.'], { hlCol: R });
    cap(64.70, 68.20, ['Entire communities', 'were devastated.'], ['devastated.'], { hlCol: R });
    cap(70.00, 74.60, ['Europe lost roughly a third', 'to half of its population.'], ['third', 'half'], { hlCol: R });
    cap(75.45, 79.60, ['Years later, cities began', 'introducing quarantine.'], ['quarantine.']);
    cap(82.60, 85.40, ['The plague still', 'exists today.'], ['still']);
    cap(85.65, 88.45, ['But antibiotics can', 'now treat it.'], ['antibiotics']);   // V3: cleared after its reading time
    placeCard(75.30, 78.40, 'RAGUSA', '1377');
}
