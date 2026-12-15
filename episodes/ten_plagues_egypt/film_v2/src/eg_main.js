// ============================================================================
// THE TEN PLAGUES OF EGYPT · film driver (opening preview V2). One shot per frame (src/eg_shots.js); the LOCKED
// soundtrack EGYPT_A_PHARAOHS_CURSE.wav is the clock (src/beat_map.js).
// Adapted from The Boy Who Changed Medicine V2 (lt_main.js): per-shot post, the letter-drop title with a flare and a
// light sweep, one steady caption band that never blinks on a cut, word-by-word narration subtitles.
// Restraint (the brief): no beat-shake. The camera moves with intent; the only punch is the drop at 3.582 and a
// small push on Pharaoh's turn. Tragic scenes do not dance.
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx;
const DROP = 3.5821, PREVIEW_END = 10.7463;
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d');
    initPost(); SHOTS.sort((a, b) => a.a - b.a); egCaptions(); CAPS.sort((a, b) => a.t0 - b.t0); for (const c of CAPS) c.noBand = true;
})();
function findShot(t) { let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s; }
function drawShot(ctx, sh, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); sh.fn(ctx, t - sh.a, t, sh.b - sh.a); ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
}
// the musical camera: one punch on the drop, nothing on ordinary beats
function camZoom(t) {
    let z = 1;
    if (t >= DROP && t < DROP + 0.8) z += 0.035 * (1 - Math.exp(-(t - DROP) / 0.012)) * Math.exp(-(t - DROP) / 0.2);
    return z;
}
function renderShotPost(dst, t) {
    const z = camZoom(t), sh = findShot(t);
    drawShot(sctx, sh, t);
    post(sctx, t, Object.assign({ grade: 'rgba(30,50,110,0.2)', grain: 0.07, vig: 0.8 }, sh.post || {}));
    dst.setTransform(1, 0, 0, 1, 0, 0); dst.globalAlpha = 1; dst.globalCompositeOperation = 'source-over'; dst.filter = 'none';
    dst.fillStyle = '#000'; dst.fillRect(0, 0, W, H);
    dst.save(); dst.translate(W / 2, H * 0.45); dst.scale(z, z); dst.translate(-W / 2, -H * 0.45); dst.drawImage(SCENE, 0, 0); dst.restore();
    return sh;
}
// ---------------------------------------------------------------- the title: the drop (3.582) → 4.60, gone by 4.88 (before the 4.925 cut); V2 brief: ≈1.3 s
// letters drop in one by one with a crimson-gold flare, a light sweep runs across the gold, a winged sun disc opens
// above, the subtitle is typed: "According to the Book of Exodus." (the biblical account, not verified history)
const TITLE_L = [['THE 10 PLAGUES', 96, -58], ['OF EGYPT', 120, 62]], TITLE_Y = 380, TITLE_T1 = 4.60, TITLE_OUT = 0.28;
function titleLetters(ctx) {
    const out = []; let n = 0;
    TITLE_L.forEach(([ln, size0, yy], li) => { let size = size0;
        ctx.font = `700 ${size}px Cinzel`; let sp = size * 0.05, ws = [...ln].map(ch => ctx.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ln.length - 1);
        if (tot > 900) { const f = 900 / tot; size *= f; sp *= f; ws = ws.map(v => v * f); tot = 900; }
        let x = -tot / 2; [...ln].forEach((ch, i) => { out.push({ ch, x: x + ws[i] / 2, y: yy, size, li, n: n++ }); x += ws[i] + sp; });
    });
    return out;
}
function egWingedSun(ctx, x, y, s, open, a) {
    // the winged sun disc (Behdet): a red-gold disc, two uraei, long feathered wings in lapis, turquoise and gold
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
    for (const sd of [-1, 1]) {
        ctx.save(); ctx.scale(sd * open, 1);
        const rows = [['#e2b046', 0], ['#2fa6a0', 1], ['#1f3f94', 2]];
        for (const [c, k] of rows) {
            ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(34, -10 + k * 9);
            ctx.quadraticCurveTo(150, -34 + k * 8, 300 - k * 34, -22 + k * 12);
            ctx.lineTo(296 - k * 34, -8 + k * 12); ctx.quadraticCurveTo(150, -10 + k * 12, 34, 10 + k * 7); ctx.closePath(); ctx.fill();
        }
        ctx.strokeStyle = 'rgba(20,10,4,0.55)'; ctx.lineWidth = 2; for (let q = 0; q < 14; q++) { const u = q / 14, xx = lerp(48, 280, u); ctx.beginPath(); ctx.moveTo(xx, -24 + 10 * u); ctx.lineTo(xx + 6, 16 - 4 * u); ctx.stroke(); }
        ctx.restore();
    }
    ctx.fillStyle = rg(ctx, -8, -8, 2, 34, [[0, '#ff8a5a'], [0.6, '#c8342a'], [1, '#7a1410']]); ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#e2b046'; ctx.lineWidth = 4; ctx.stroke();
    for (const sd of [-1, 1]) { ctx.fillStyle = '#e2b046'; ctx.beginPath(); ctx.moveTo(sd * 28, 18); ctx.quadraticCurveTo(sd * 40, -6, sd * 34, -30); ctx.quadraticCurveTo(sd * 44, -34, sd * 42, -22); ctx.quadraticCurveTo(sd * 48, 2, sd * 36, 22); ctx.closePath(); ctx.fill(); }
    ctx.restore();
}
function drawFilmTitle(ctx, t) {
    const t0 = DROP, t1 = TITLE_T1; if (t < t0 - 0.01 || t > t1 + TITLE_OUT + 0.02) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const bandA = easeOut(span(t, t0, t0 + 0.18), 2) * (1 - easeIn(span(t, t1, t1 + TITLE_OUT), 2));
    const y = TITLE_Y, g = ctx.createLinearGradient(0, y - 300, 0, y + 300); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.28, `rgba(6,8,26,${0.62 * bandA})`); g.addColorStop(0.72, `rgba(6,8,26,${0.62 * bandA})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - 300, W, 600);
    ctx.translate(W / 2, y); const drift = 1 + 0.025 * span(t, t0, t1); ctx.scale(drift, drift);
    const outA = 1 - easeIn(span(t, t1, t1 + TITLE_OUT), 2);
    // flare on the drop: a horizontal crimson-gold streak and a bloom
    const fl = Math.exp(-Math.max(0, t - t0) / 0.2) * (t >= t0 ? 1 : 0);
    if (fl > 0.01) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const sg = ctx.createLinearGradient(-W, 0, W, 0); sg.addColorStop(0, 'rgba(255,90,60,0)'); sg.addColorStop(0.5, `rgba(255,224,170,${0.8 * fl})`); sg.addColorStop(1, 'rgba(255,90,60,0)');
        ctx.fillStyle = sg; ctx.fillRect(-W, -8 - 12 * fl, 2 * W, 16 + 24 * fl);
        glow(ctx, 0, 0, 460 * (1 + 0.5 * (1 - fl)), '#ffb070', 0.5 * fl); ctx.restore();
    }
    // the winged sun opens above the title
    const wo = easeOut(span(t, t0 + 0.04, t0 + 0.45), 3);
    if (wo > 0.01) egWingedSun(ctx, 0, -200, 0.95, wo, outA * clamp(wo * 2));
    const L = titleLetters(ctx), swX = lerp(-700, 700, easeInOut(span(t, t0 + 0.35, t0 + 0.9), 2));
    for (const q of L) {
        const d0 = t0 + 0.016 * q.n, k = span(t, d0, d0 + 0.22), land = backOut(k, 2.2), al = easeOut(clamp(k * 3), 2);
        const a = al * outA; if (a <= 0.003) continue;
        const r2 = hash(q.n * 5.91 + 2);
        const yy = q.y - 80 * (1 - land), sc = 1 + 0.6 * (1 - land), rot = (1 - land) * (r2 - 0.5) * 0.5;
        ctx.save(); ctx.translate(q.x, yy); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = a; ctx.font = `700 ${q.size}px Cinzel`;
        ctx.lineWidth = 15; ctx.strokeStyle = 'rgba(8,6,16,0.92)'; ctx.strokeText(q.ch, 0, 0);
        const gg = ctx.createLinearGradient(0, -q.size / 2, 0, q.size / 2); gg.addColorStop(0, '#fff2c8'); gg.addColorStop(0.5, '#f2c063'); gg.addColorStop(1, '#a86a20'); ctx.fillStyle = gg; ctx.fillText(q.ch, 0, 0);
        const sw = Math.exp(-Math.pow((q.x - swX) / 70, 2)); if (sw > 0.02) { ctx.globalAlpha = a * 0.85 * sw; ctx.fillStyle = '#fffaf0'; ctx.fillText(q.ch, 0, 0); }
        ctx.restore();
    }
    // the rules and the subtitle, typed out
    const ra = easeOut(span(t, t0 + 0.14, t0 + 0.5), 3) * outA, rw = 330 * ra;
    ctx.globalAlpha = ra; ctx.strokeStyle = '#f2c063'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-rw, 140); ctx.lineTo(rw, 140); ctx.stroke();
    ctx.fillStyle = '#f2c063'; for (const sx of [-rw, rw]) { ctx.save(); ctx.translate(sx, 140); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12); ctx.restore(); }
    const sub = 'According to the Book of Exodus.', nC = Math.floor(clamp(span(t, t0 + 0.26, t0 + 0.62)) * sub.length + 1e-6), shown = sub.slice(0, nC);
    ctx.font = '800 44px Inter'; const full = ctx.measureText(sub).width, wS = ctx.measureText(shown).width, sx0 = -full / 2;
    ctx.textAlign = 'left'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.globalAlpha = outA; ctx.strokeText(shown, sx0, 196); ctx.fillStyle = '#f3e6cc'; ctx.fillText(shown, sx0, 196);
    if (nC < sub.length && t > t0 + 0.24) { ctx.fillStyle = '#f2c063'; ctx.fillRect(sx0 + wS + 4, 172, 5, 46); }
    ctx.restore();
}
// ---------------------------------------------------------------- the plague label (a cartouche), from caption 1 on
const PLAGUE_T0 = 6.37;
function egSpaced(ctx, txt, y, sp, fill, strokeW) {   // centred, letter-spaced, stroked then filled
    const chars = [...txt]; let wsum = 0; const ws = chars.map(c => { const w = ctx.measureText(c).width; wsum += w; return w; }); wsum += sp * (chars.length - 1); let cx = -wsum / 2;
    chars.forEach((c, i) => { const x = cx + ws[i] / 2; if (strokeW) { ctx.lineWidth = strokeW; ctx.strokeStyle = 'rgba(0,0,0,0.88)'; ctx.strokeText(c, x, y); } ctx.fillStyle = fill; ctx.fillText(c, x, y); cx += ws[i] + sp; });
}
function drawPlagueLabel(ctx, t) {
    if (t < PLAGUE_T0 - 0.02) return;
    const a = easeOut(span(t, PLAGUE_T0, PLAGUE_T0 + 0.22), 2), sc = 1 + 0.06 * (1 - a), y = 262;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(W / 2, y); ctx.scale(sc, sc); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = '800 28px Inter'; egSpaced(ctx, 'PLAGUE  I', -80, 6, '#f2c063', 7);
    // the cartouche: a rounded frame of gold rope with the tie bar at its right end
    const cw = 360, ch = 98;
    ctx.fillStyle = 'rgba(10,14,40,0.78)'; ctx.beginPath(); ctx.roundRect(-cw / 2, -ch / 2, cw, ch, ch / 2); ctx.fill();
    ctx.strokeStyle = '#e2b046'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = 'rgba(226,176,70,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(-cw / 2 + 9, -ch / 2 + 9, cw - 18, ch - 18, ch / 2 - 9); ctx.stroke();
    ctx.fillStyle = '#e2b046'; ctx.fillRect(cw / 2 + 6, -ch / 2 + 6, 9, ch - 12);
    ctx.font = '700 62px Cinzel'; const gg = ctx.createLinearGradient(0, -30, 0, 30); gg.addColorStop(0, '#ffb39a'); gg.addColorStop(0.5, '#ff5a46'); gg.addColorStop(1, '#a01818');
    egSpaced(ctx, 'BLOOD', 4, 8, gg, 10);
    ctx.restore();
}
// ---------------------------------------------------------------- one steady caption band (from BWCM V2)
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
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.24, `rgba(4,4,14,${0.58 * a})`); g.addColorStop(0.76, `rgba(4,4,14,${0.58 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, by, W, bh); ctx.restore();
}
// ---------------------------------------------------------------- frame
window.renderFrame = function (t) {
    renderShotPost(octx, t);
    octx.setTransform(1, 0, 0, 1, 0, 0);
    if (t >= DROP && t < DROP + 0.5) flash(octx, 0.55 * Math.exp(-(t - DROP) / 0.07), '255,226,190');
    drawFilmTitle(octx, t);
    drawPlagueLabel(octx, t);
    drawCapBand(octx, t);
    for (const c of CAPS) drawCaption(octx, t, c);
    // frame 0 rises out of black within 4 frames (no slow intro)
    const d = (1 - span(t, 0, 0.05)) * 0.22;
    if (d > 0.002) { octx.setTransform(1, 0, 0, 1, 0, 0); octx.fillStyle = `rgba(4,4,10,${d})`; octx.fillRect(0, 0, W, H); }
};
// ---------------------------------------------------------------- captions (one idea each; 10–15 chars/s)
// the narration line, word by word on the voice's measured onsets ("ten" lands on bar 1 beat 4, "ancient" on bar 2
// beat 2), then one caption per beat of story. Never changed on a cut frame (V2 cuts: 1.791 2.687 3.582 4.925 6.269
// 7.164 8.507 9.403).
function egCaptions() {
    const R = '#ff5a46';
    cap(0.16, 2.15, ['According to Exodus,', 'ten plagues struck'], ['plagues'], { hlCol: R, wordTimes: [[0.17, 0.62, 0.76], [1.34, 1.55, 2.0]] });
    cap(2.25, 3.42, ['ancient Egypt.'], ['Egypt'], { wordTimes: [[2.26, 2.72]] });
    cap(6.36, 8.41, ['The Nile turned to blood.'], ['blood'], { hlCol: R });
    cap(8.60, 10.64, ['Pharaoh would not listen.'], ['Pharaoh']);
}
