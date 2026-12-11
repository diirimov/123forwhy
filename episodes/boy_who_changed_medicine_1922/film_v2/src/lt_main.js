// ============================================================================
// THE BOY WHO CHANGED MEDICINE — 1922 · film driver, V2. One shot per frame (src/lt_shots_*.js); the approved
// soundtrack is the clock (src/beat_map.js).
// V2 adds, on top of V1:
//  · a camera that listens to the music, applied to the finished scene so captions stay steady (kicks in the groove,
//    insulin and hope sections; the heartbeat in the illness; a punch-in on every crash; stop-times perfectly still);
//  · whip transitions on the section changes and big beats (outgoing frame flies out, incoming arrives, streaked);
//  · a dynamic title: letters drop in one by one on the first impact, a light sweep, the place typed out, an anamorphic
//    flare on the crash, and the letters dissolve into gold dust that falls toward the needle on 5.05;
//  · one steady caption band that holds through short gaps, drawn above all transitions and flashes;
//  · corrected history captions (January 11: little effect; January 23: purified insulin worked).
// Post: per-shot grade, vignette, grain; the musical freeze 15.120–15.672 (the frame holds, drains of colour, only the
// heartbeat moves); captions in one consistent place, never changing on a cut frame; a dark breath at the loop seam.
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx, HOLD, hctx;
const FREEZE = [15.1198, 15.6716], CRASH = [3.5821, 30.4478, 45.6716, 48.3582, 55.5224, 60.8955], END = BM.duration;
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d'); HOLD = mkCanvas(W, H); hctx = HOLD.getContext('2d');
    initPost(); SHOTS.sort((a, b) => a.a - b.a); ltCaptions(); CAPS.sort((a, b) => a.t0 - b.t0); for (const c of CAPS) c.noBand = true;
})();
function findShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
function drawShot(ctx, sh, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); sh.fn(ctx, t - sh.a, t, sh.b - sh.a); ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
}
// ---------------------------------------------------------------- the musical camera
const PULSE = [[3.5821, 15.1198, 0.009, 'k'], [16.1194, 30.4478, 0.006, 'h'], [30.4478, 40.75, 0.005, 'h'], [41.194, 47.9104, 0.007, 'k'], [48.3582, 59.1045, 0.009, 'k']];
function camPulse(t) {
    let z = 1;
    for (const [a, b, A, kind] of PULSE) if (t >= a && t < b) z += A * (kind === 'k' ? hit(K_KICK, t, 0.012, 0.13) : heartP(t));
    for (const c of CRASH) if (t >= c && t < c + 0.7) z += 0.026 * (1 - Math.exp(-(t - c) / 0.015)) * Math.exp(-(t - c) / 0.17);
    return z;
}
// (cut time, dx, dy): the direction the picture travels through the cut
const WHIPS = [[7.1642, -1, 0], [16.1194, 0, -1], [21.4925, 1, 0], [41.194, 0, 1], [48.3582, 0, -1], [55.5224, -1, 0]];
function whipAt(t) { for (const [c, dx, dy] of WHIPS) { const d = t - c; if (Math.abs(d) < 0.085) return { c, dx, dy, d, k: 1 - Math.abs(d) / 0.085 }; } return null; }
let SCENE2 = null, sctx2 = null;
function renderShotPost(dst, t) {
    const w = whipAt(t), z = camPulse(t);
    dst.setTransform(1, 0, 0, 1, 0, 0); dst.globalAlpha = 1; dst.globalCompositeOperation = 'source-over'; dst.filter = 'none';
    dst.fillStyle = '#000'; dst.fillRect(0, 0, W, H);
    dst.save(); dst.translate(W / 2, H * 0.46); dst.scale(z, z); dst.translate(-W / 2, -H * 0.46);
    let sh;
    if (w) {
        // a real whip pan: the outgoing and incoming shots side by side, sliding along (dx, dy), streaked by the speed
        if (!SCENE2) { SCENE2 = mkCanvas(W, H); sctx2 = SCENE2.getContext('2d'); }
        const tOut = Math.min(t, w.c - 1 / 60), tIn = Math.max(t, w.c), shO = findShot(tOut), shI = findShot(tIn + 1e-4);
        drawShot(sctx, shO, tOut); post(sctx, tOut, Object.assign({ grade: 'rgba(40,60,110,0.2)', grain: 0.075, vig: 0.85 }, shO.post || {}));
        drawShot(sctx2, shI, tIn); post(sctx2, tIn, Object.assign({ grade: 'rgba(40,60,110,0.2)', grain: 0.075, vig: 0.85 }, shI.post || {}));
        const p = easeInOut((t - (w.c - 0.085)) / 0.17, 2), DX = w.dx * W, DY = w.dy * H, L = 260 * Math.sin(Math.PI * p);
        for (const [cv, o] of [[SCENE, p], [SCENE2, p - 1]]) {
            const ox = DX * o, oy = DY * o; dst.globalAlpha = 1; dst.drawImage(cv, ox, oy);
            for (let i = 1; i <= 6; i++) { dst.globalAlpha = 0.22 / Math.sqrt(i); dst.drawImage(cv, ox - w.dx * L * i / 6, oy - w.dy * L * i / 6); }
        }
        dst.globalAlpha = 1; sh = t < w.c ? shO : shI;
    } else {
        sh = findShot(t); drawShot(sctx, sh, t);
        post(sctx, t, Object.assign({ grade: 'rgba(40,60,110,0.2)', grain: 0.075, vig: 0.85 }, sh.post || {}));
        dst.drawImage(SCENE, 0, 0);
    }
    dst.restore();
    if (w) { dst.fillStyle = `rgba(255,244,226,${0.16 * w.k * w.k})`; dst.fillRect(0, 0, W, H); }
    return sh;
}
// ---------------------------------------------------------------- the title (first impact 3.582 → dissolves 5.05)
const TITLE_L = [['THE BOY WHO', 74, -66], ['CHANGED MEDICINE', 92, 38]], TITLE_Y = 330;
function titleLetters(ctx) {
    const out = []; let n = 0;
    TITLE_L.forEach(([ln, size0, yy], li) => { let size = size0;
        ctx.font = `700 ${size}px Cinzel`; let sp = size * 0.03, ws = [...ln].map(ch => ctx.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ln.length - 1);
        if (tot > 940) { const f = 940 / tot; size *= f; sp *= f; ws = ws.map(v => v * f); tot = 940; }
        let x = -tot / 2; [...ln].forEach((ch, i) => { out.push({ ch, x: x + ws[i] / 2, y: yy, size, li, n: n++ }); x += ws[i] + sp; });
    });
    return out;
}
function drawFilmTitle(ctx, t) {
    const t0 = 3.5821, t1 = 5.05; if (t < t0 - 0.01 || t > t1 + 0.75) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const bandA = easeOut(span(t, t0, t0 + 0.18), 2) * (1 - easeIn(span(t, t1 + 0.1, t1 + 0.55), 2));
    const y = TITLE_Y, g = ctx.createLinearGradient(0, y - 270, 0, y + 270); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, `rgba(8,4,2,${0.55 * bandA})`); g.addColorStop(0.7, `rgba(8,4,2,${0.55 * bandA})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - 270, W, 540);
    ctx.translate(W / 2, y); const drift = 1 + 0.03 * span(t, t0, t1); ctx.scale(drift, drift);
    // the anamorphic flare on the crash: a horizontal streak and a soft bloom through the title line
    const fl = Math.exp(-Math.max(0, t - t0) / 0.18) * (t >= t0 ? 1 : 0);
    if (fl > 0.01) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const sg = ctx.createLinearGradient(-W, 0, W, 0); sg.addColorStop(0, 'rgba(255,200,120,0)'); sg.addColorStop(0.5, `rgba(255,236,190,${0.75 * fl})`); sg.addColorStop(1, 'rgba(255,200,120,0)');
        ctx.fillStyle = sg; ctx.fillRect(-W, -6 - 10 * fl, 2 * W, 12 + 20 * fl); ctx.fillRect(-W * 0.6, 34, 1.2 * W, 4);
        glow(ctx, 0, 0, 420 * (1 + 0.5 * (1 - fl)), '#ffd890', 0.45 * fl); ctx.restore();
    }
    const L = titleLetters(ctx), N = L.length, swX = lerp(-700, 700, easeInOut(span(t, t0 + 0.42, t0 + 0.98), 2));
    for (const q of L) {
        const d0 = t0 + 0.018 * q.n, k = span(t, d0, d0 + 0.26), land = backOut(k, 2.2), al = easeOut(clamp(k * 3), 2);
        // dissolve: letters lift and scatter into dust, in reading order, from 5.05
        const dz = t1 + 0.012 * q.n, du = easeIn(span(t, dz, dz + 0.32), 2);
        const a = al * (1 - du); if (a <= 0.003) continue;
        const r = hash(q.n * 3.17 + 1), r2 = hash(q.n * 5.91 + 2);
        const yy = q.y - 70 * (1 - land) - 60 * du * (0.6 + r), xx = q.x + (r - 0.5) * 80 * du, sc = (1 + 0.55 * (1 - land)) * (1 + 0.25 * du), rot = (1 - land) * (r2 - 0.5) * 0.5 + du * (r - 0.5) * 0.8;
        ctx.save(); ctx.translate(xx, yy); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = a; ctx.font = `700 ${q.size}px Cinzel`;
        ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(q.ch, 0, 0);
        const gg = ctx.createLinearGradient(0, -q.size / 2, 0, q.size / 2); gg.addColorStop(0, '#fff2c8'); gg.addColorStop(0.5, '#f2c063'); gg.addColorStop(1, '#a86a20'); ctx.fillStyle = gg; ctx.fillText(q.ch, 0, 0);
        // the light sweep across the gold
        const sw = Math.exp(-Math.pow((xx - swX) / 70, 2)); if (sw > 0.02) { ctx.globalAlpha = a * 0.85 * sw; ctx.fillStyle = '#fffaf0'; ctx.fillText(q.ch, 0, 0); }
        ctx.restore();
    }
    // gold dust from the dissolving letters, falling toward the needle below
    if (t > t1) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 140; i++) {
            const q = L[i % N], st = t1 + 0.012 * q.n + 0.1 * hash(i * 1.7), u = (t - st) / 0.6; if (u <= 0 || u >= 1) continue;
            const rx = hash(i * 9.1) - 0.5, ry = hash(i * 4.3);
            const px = q.x + rx * 60 + rx * 220 * u, py = q.y - 30 * ry + (180 + 360 * ry) * u * u - 40 * u * (1 - u);
            const al = Math.sin(Math.PI * u) * (0.55 + 0.45 * hash(i * 2.2)), rr = 2 + 3.5 * hash(i * 6.6);
            ctx.fillStyle = `rgba(255,214,140,${al})`; ctx.beginPath(); ctx.arc(px, py, rr, 0, TAU); ctx.fill();
        }
        ctx.restore();
    }
    // the rules and the place, typed out letter by letter
    const ra = easeOut(span(t, t0 + 0.12, t0 + 0.5), 3) * (1 - easeIn(span(t, t1 + 0.05, t1 + 0.35), 2)), rw = 330 * ra;
    ctx.globalAlpha = ra; ctx.strokeStyle = '#f2c063'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-rw, -140); ctx.lineTo(rw, -140); ctx.moveTo(-rw, 108); ctx.lineTo(rw, 108); ctx.stroke();
    ctx.fillStyle = '#f2c063'; for (const sx of [-rw, rw]) for (const sy of [-140, 108]) { ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12); ctx.restore(); }
    const sub = 'TORONTO · 1922', nC = Math.floor(clamp(span(t, t0 + 0.32, t0 + 0.78)) * sub.length + 1e-6), shown = sub.slice(0, nC);
    ctx.font = '800 46px Inter'; const full = ctx.measureText(sub).width, wS = ctx.measureText(shown).width, sx0 = -full / 2;
    ctx.textAlign = 'left'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.globalAlpha = ra; ctx.strokeText(shown, sx0, 166); ctx.fillStyle = '#f3e6cc'; ctx.fillText(shown, sx0, 166);
    if (nC < sub.length && t > t0 + 0.3) { ctx.fillStyle = '#f2c063'; ctx.fillRect(sx0 + wS + 4, 142, 5, 46); }
    ctx.restore();
}
// ---------------------------------------------------------------- one steady caption band
// it holds through gaps shorter than 0.6 s, so a cut or a caption change never makes the band blink, and the text
// always sits on the same dark ground (it is drawn above the whips and flashes)
function capBandA(t) {
    let a = 0;
    for (let i = 0; i < CAPS.length; i++) {
        const c = CAPS[i], p = CAPS[i - 1], n = CAPS[i + 1];
        const joinIn = p && c.t0 - p.t1 < 0.6, joinOut = n && n.t0 - c.t1 < 0.6;
        const end = joinOut ? n.t0 : c.t1 + 0.14; if (t < c.t0 - 0.06 || t > end) continue;
        const inA = joinIn ? 1 : easeOut(span(t, c.t0 - 0.06, c.t0 + 0.09), 2), outA = joinOut ? 0 : easeIn(span(t, c.t1, c.t1 + 0.14), 2);
        a = Math.max(a, inA * (1 - outA));
    }
    return a;
}
function drawCapBand(ctx, t) {
    const a = capBandA(t); if (a <= 0.003) return;
    const by = CAP_Y - 135, bh = 270, g = ctx.createLinearGradient(0, by, 0, by + bh);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.24, `rgba(0,0,0,${0.58 * a})`); g.addColorStop(0.76, `rgba(0,0,0,${0.58 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, by, W, bh); ctx.restore();
}
// ---------------------------------------------------------------- frame
window.renderFrame = function (t) {
    const inFreeze = t >= FREEZE[0] && t < FREEZE[1];
    if (inFreeze) {
        // the stop-time silence: the frame just before it, pushed in, drained of colour; the heartbeat pulses the vignette
        renderShotPost(hctx, FREEZE[0] - 1 / 60); const u = (t - FREEZE[0]) / (FREEZE[1] - FREEZE[0]), z = 1 + 0.06 * easeOut(u, 2);
        octx.setTransform(1, 0, 0, 1, 0, 0); octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H); octx.save(); octx.translate(W / 2, H * 0.52); octx.scale(z, z); octx.translate(-W / 2, -H * 0.52); octx.drawImage(HOLD, 0, 0); octx.restore();
        octx.save(); octx.globalCompositeOperation = 'saturation'; octx.fillStyle = `rgba(128,128,128,${0.8 * easeOut(clamp(u / 0.25), 2)})`; octx.fillRect(0, 0, W, H); octx.restore();
        vignette(octx, 0.3 + 0.35 * heartP(t), '40,10,30');
    } else renderShotPost(octx, t);
    octx.setTransform(1, 0, 0, 1, 0, 0);
    for (const c of CRASH) if (t >= c && t < c + 0.5) flash(octx, 0.6 * Math.exp(-(t - c) / 0.07), c > 45 ? '255,248,230' : '255,236,210');
    drawFilmTitle(octx, t);
    drawCapBand(octx, t);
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
    cap(38.90, 41.05, ['He was slipping away.'], ['slipping'], { hlCol: R });
    cap(41.30, 43.40, ['Banting and Best', 'found insulin.'], ['insulin']);
    cap(43.50, 45.62, ['January 11:', 'barely any effect.'], ['barely'], { hlCol: R });
    cap(46.70, 49.95, ['January 23: purified', 'insulin worked.'], ['worked']);
    cap(50.30, 53.15, ['Insulin let sugar in.', 'Energy returned.'], ['Insulin', 'Energy']);
    cap(53.30, 56.10, ['Day by day,', 'he grew stronger.'], ['stronger']);
    cap(56.30, 59.20, ['He walked again…', "into his mother's arms."], ['walked']);
    cap(59.55, 62.60, ['Because of Leonard,', 'millions live today.'], ['millions'], { size: 76 });
}
