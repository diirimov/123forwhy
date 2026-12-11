// ============================================================================
// THE BOY WHO CHANGED MEDICINE — 1922 · film driver. One shot per frame (src/lt_shots_*.js); the approved
// soundtrack is the clock (src/beat_map.js). Post: per-shot grade, vignette, grain; flashes on the crashes; the
// musical freeze 15.120–15.672 (the stop-time silence: the frame holds, drains of colour, only the heartbeat moves);
// the title on the first impact; captions in one consistent place, never changing on a cut frame; a dark breath at
// the loop seam (the last frame sinks into the same darkness the first frame rises from).
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx, HOLD, hctx;
const FREEZE = [15.1198, 15.6716], CRASH = [3.5821, 30.4478, 45.6716, 48.3582, 55.5224, 60.8955], END = BM.duration;
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d'); HOLD = mkCanvas(W, H); hctx = HOLD.getContext('2d');
    initPost(); SHOTS.sort((a, b) => a.a - b.a); ltCaptions();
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
    post(dst, t, Object.assign({ grade: 'rgba(40,60,110,0.2)', grain: 0.075, vig: 0.85 }, sh.post || {})); return sh;
}
// the title on the first impact: Cinzel gold over the vial; it leaves on the next bar as the needle comes down
function drawFilmTitle(ctx, t) {
    const t0 = 3.5821, t1 = 5.05; if (t < t0 - 0.01 || t > t1 + 0.4) return;
    const inA = easeOut(span(t, t0, t0 + 0.2), 3), out = easeIn(span(t, t1, t1 + 0.32), 2), a = inA * (1 - out);
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.globalAlpha = a;
    const y = 330, g = ctx.createLinearGradient(0, y - 260, 0, y + 260); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, 'rgba(8,4,2,0.55)'); g.addColorStop(0.7, 'rgba(8,4,2,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - 260, W, 520);
    ctx.font = '800 50px Inter'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; const sc0 = 1 + 0.12 * (1 - inA);
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(sc0, sc0);
    ['THE BOY WHO', 'CHANGED MEDICINE'].forEach((ln, i) => {
        const size = i ? 92 : 74; ctx.font = `700 ${size}px Cinzel`; const yy = i ? 38 : -66;
        const q = easeOut(span(t, t0 + 0.06 * i, t0 + 0.06 * i + 0.25), 3);
        ctx.globalAlpha = a * q; ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(ln, 0, yy + 20 * (1 - q));
        const gg = ctx.createLinearGradient(0, yy - size / 2, 0, yy + size / 2); gg.addColorStop(0, '#fff2c8'); gg.addColorStop(0.5, '#f2c063'); gg.addColorStop(1, '#a86a20'); ctx.fillStyle = gg; ctx.fillText(ln, 0, yy + 20 * (1 - q));
    });
    const rw = 330 * easeOut(span(t, t0 + 0.1, t0 + 0.5), 3); ctx.globalAlpha = a; ctx.strokeStyle = '#f2c063'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-rw, -140); ctx.lineTo(rw, -140); ctx.moveTo(-rw, 108); ctx.lineTo(rw, 108); ctx.stroke();
    ctx.font = '800 46px Inter'; ctx.lineWidth = 10; ctx.strokeText('TORONTO · 1922', 0, 166); ctx.fillStyle = '#f3e6cc'; ctx.fillText('TORONTO · 1922', 0, 166);
    ctx.restore(); ctx.restore();
}
window.renderFrame = function (t) {
    const inFreeze = t >= FREEZE[0] && t < FREEZE[1];
    if (inFreeze) {
        // the stop-time silence: the frame just before it, pushed in, drained of colour; the heartbeat pulses the vignette
        renderShotPost(hctx, FREEZE[0] - 1 / 60); const u = (t - FREEZE[0]) / (FREEZE[1] - FREEZE[0]), z = 1 + 0.06 * easeOut(u, 2);
        octx.setTransform(1, 0, 0, 1, 0, 0); octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H); octx.save(); octx.translate(W / 2, H * 0.52); octx.scale(z, z); octx.translate(-W / 2, -H * 0.52); octx.drawImage(HOLD, 0, 0); octx.restore();
        octx.save(); octx.globalCompositeOperation = 'saturation'; octx.fillStyle = `rgba(128,128,128,${0.8 * easeOut(clamp(u / 0.25), 2)})`; octx.fillRect(0, 0, W, H); octx.restore();
        vignette(octx, 0.3 + 0.35 * heartP(t), '40,10,30');
    } else renderShotPost(octx, t);
    for (const c of CRASH) if (t >= c && t < c + 0.5) flash(octx, 0.6 * Math.exp(-(t - c) / 0.07), c > 45 ? '255,248,230' : '255,236,210');
    drawFilmTitle(octx, t);
    for (const c of CAPS) drawCaption(octx, t, c);
    // the loop seam: the last ~0.33 s sink into darkness; frame 0 rises out of it within 5 frames
    const d = Math.max(easeIn(span(t, END - 0.33, END - 1 / 60), 2) * 0.92, (1 - span(t, 0, 0.085)) * 0.5);
    if (d > 0.002) { octx.setTransform(1, 0, 0, 1, 0, 0); octx.fillStyle = `rgba(4,4,10,${d})`; octx.fillRect(0, 0, W, H); }
};
// ---------------------------------------------------------------- captions (one idea each; 10–15 chars/s)
function ltCaptions() {
    const R = '#ff5a46';
    cap(0.10, 4.95, ['In 1922, a 14-year-old boy', 'was dying from diabetes…'], ['dying', 'diabetes'], { hlCol: R, wordTimes: [[0.10, 0.32, 1.92, 2.05, 2.85], [3.20, 3.32, 3.46, 3.56]] });
    cap(5.25, 7.95, ['Then one injection', 'changed medicine forever.'], ['injection'], { wordTimes: [[5.25, 5.48, 5.74], [6.36, 6.78, 7.30]] });
    cap(8.05, 10.55, ['Leonard Thompson', 'of Toronto, Canada.'], ['Leonard']);
    cap(10.95, 14.10, ['A happy, ordinary boy…', 'until he fell ill.'], ['ill'], { hlCol: R });
    cap(14.45, 16.95, ['An endless thirst.', 'Glass after glass.'], ['thirst'], { hlCol: R });
    cap(17.15, 19.65, ['He grew weak', 'and painfully thin.'], ['thin'], { hlCol: R });
    cap(19.85, 22.35, ['Diabetes. In 1922,', 'a death sentence.'], ['Diabetes', 'death'], { hlCol: R });
    cap(22.55, 25.00, ['Food becomes sugar', 'in his blood…'], ['sugar']);
    cap(25.25, 28.40, ['Without insulin,', "his cells can't use it."], ['insulin']);
    cap(28.80, 31.90, ['Starved of fuel, his body', 'consumed itself.'], ['consumed'], { hlCol: R });
    cap(32.40, 35.40, ['The only treatment:', 'a starvation diet.'], ['starvation'], { hlCol: R });
    cap(35.98, 38.75, ['At 14, he weighed', 'just 65 pounds.'], ['65', 'pounds'], { hlCol: R });
    cap(38.95, 41.05, ['He was slipping away.'], ['slipping'], { hlCol: R });
    cap(41.40, 44.40, ['Banting and Best', 'had discovered insulin.'], ['insulin']);
    cap(44.95, 47.75, ['His parents said yes', 'to an experiment.'], ['yes']);
    cap(48.00, 50.55, ['January 1922:', 'the first injection.'], ['injection']);
    cap(50.75, 53.55, ['Insulin let sugar in.', 'Energy returned.'], ['Insulin', 'Energy']);
    cap(53.85, 56.30, ['He came back', 'to life.'], ['life']);
    cap(56.50, 59.40, ['One boy proved', 'insulin saves lives.'], ['saves', 'lives']);
    cap(59.75, 62.60, ['Because of Leonard,', 'millions live today.'], ['millions'], { size: 76 });
}
