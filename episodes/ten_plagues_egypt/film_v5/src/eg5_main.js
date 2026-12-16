// ============================================================================
// THE TEN PLAGUES OF EGYPT · V5 film driver (the V2 final production). Adapted from the V3 driver below, unchanged in
// its title, plaques, caption band, narration subtitles, stop-accent freeze and loop fade. New: a master-time shot
// registry F5 (every V5 sequence file registers its shots with F5.shot(a, b, fn(ctx, t, lt, dur), post)); any time not
// covered by a V5 shot falls back to the V3 shot there (only while a sequence is being rebuilt).
// ---- the V3 notes follow ----
// THE TEN PLAGUES OF EGYPT · film driver (V3: the whole film). One shot per frame (src/eg_shots*.js); the LOCKED
// soundtrack EGYPT_A_PHARAOHS_CURSE.wav is the clock (src/beat_map.js).
// Adapted from The Boy Who Changed Medicine V2 (lt_main.js): per-shot post, the letter-drop title with a flare and a
// light sweep, one steady caption band that never blinks on a cut, word-by-word narration subtitles.
// Restraint (the brief): no beat-shake. The camera moves with intent; the only punch is the drop at 3.582 and a
// small push on Pharaoh's turn. Tragic scenes do not dance.
// ============================================================================
'use strict';
let OUT, octx, SCENE, sctx;
const DROP = 3.5821, PREVIEW_END = 12.5373, FREEZE_A = 24.6269, FREEZE_B = 25.0746;
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', 'assets/fonts/Cinzel-VF.ttf'], ['Inter', 'assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d');
    initPost(); SHOTS.sort((a, b) => a.a - b.a); F5.SHOTS.sort((a, b) => a.a - b.a); egCaptions(); CAPS.sort((a, b) => a.t0 - b.t0); for (const c of CAPS) c.noBand = true;
})();
const F5 = { SHOTS: [] };
F5.shot = (a, b, fn, post, o = {}) => F5.SHOTS.push(Object.assign({ a, b, fn, post, v5: true }, o));
function findShot(t) {
    let v = null; for (const sh of F5.SHOTS) if (t >= sh.a - 1e-6 && t < sh.b - 1e-6) v = sh;
    if (v) return v;
    let s = SHOTS[0]; for (const sh of SHOTS) if (t >= sh.a - 1e-6) s = sh; return s;
}
function drawShot(ctx, sh, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); if (sh.v5) sh.fn(ctx, t, t - sh.a, sh.b - sh.a); else sh.fn(ctx, t - sh.a, t, sh.b - sh.a); ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
}
// the musical camera: one punch on the drop, nothing on ordinary beats
function camZoom(t) {
    let z = 1;
    if (t >= DROP && t < DROP + 0.8) z += 0.035 * (1 - Math.exp(-(t - DROP) / 0.012)) * Math.exp(-(t - DROP) / 0.2);
    return z;
}
function renderShotPost(dst, t) {
    // the stop accent (24.627): everything freezes mid-swat until the evolution downbeat (25.075): the frame holds,
    // punches in, drains toward sepia; the grain keeps running so it reads as a held moment, not a stuck file
    const frz = t >= FREEZE_A && t < FREEZE_B, ts = frz ? FREEZE_A : t;
    let z = camZoom(t), sh = findShot(ts);
    if (frz) z *= 1 + 0.07 * easeOut(clamp((t - FREEZE_A) / 0.3), 2.5);
    drawShot(sctx, sh, ts);
    if (frz) { const k = clamp((t - FREEZE_A) / 0.12); sctx.save(); sctx.globalCompositeOperation = 'saturation'; sctx.fillStyle = `rgba(128,128,128,${0.6 * k})`; sctx.fillRect(0, 0, W, H); sctx.globalCompositeOperation = 'multiply'; sctx.fillStyle = `rgba(255,220,170,${0.5 * k})`; sctx.fillRect(0, 0, W, H); sctx.restore(); }
    post(sctx, t, Object.assign({ grade: 'rgba(30,50,110,0.2)', grain: 0.07, vig: 0.8 }, sh.post || {}));
    dst.setTransform(1, 0, 0, 1, 0, 0); dst.globalAlpha = 1; dst.globalCompositeOperation = 'source-over'; dst.filter = 'none';
    dst.fillStyle = '#000'; dst.fillRect(0, 0, W, H);
    dst.save(); dst.translate(W / 2, H * 0.45); dst.scale(z, z); dst.translate(-W / 2, -H * 0.45); dst.drawImage(SCENE, 0, 0); dst.restore();
    return sh;
}
// ---------------------------------------------------------------- the title: in on the drop (3.582), fully revealed by
// ≈4.15, held over the aerial and across the cut into the market (5.373), out on the bar-5 downbeat (7.164 → 7.46):
// about 3 s fully readable (V3 brief: at least 2–2.5 s, not counting the entrance and exit).
// letters drop in one by one with a crimson-gold flare, a light sweep runs across the gold, a winged sun disc opens
// above, the subtitle is typed: "According to the Book of Exodus." (the biblical account, not verified history)
const TITLE_L = [['THE 10 PLAGUES', 96, -58], ['OF EGYPT', 120, 62]], TITLE_Y = 380, TITLE_T1 = 7.1642, TITLE_OUT = 0.3;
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
    const L = titleLetters(ctx), swX = t < 5.3 ? lerp(-700, 700, easeInOut(span(t, t0 + 0.35, t0 + 0.9), 2)) : lerp(-700, 700, easeInOut(span(t, 5.373, 5.95), 2));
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
    const sub = 'According to the Book of Exodus.', nC = Math.floor(clamp(span(t, t0 + 0.26, t0 + 0.6)) * sub.length + 1e-6), shown = sub.slice(0, nC);
    ctx.font = '800 52px Inter'; const full = ctx.measureText(sub).width, wS = ctx.measureText(shown).width, sx0 = -full / 2;
    // a soft dark plate behind the subtitle (V3: more readable over the bright river)
    const pa = ra * 0.55; if (pa > 0.01) { ctx.fillStyle = `rgba(6,6,20,${pa})`; ctx.beginPath(); ctx.roundRect(-full / 2 - 34, 164, full + 68, 66, 33); ctx.fill(); }
    ctx.textAlign = 'left'; ctx.lineWidth = 11; ctx.strokeStyle = 'rgba(0,0,0,0.92)'; ctx.globalAlpha = outA; ctx.strokeText(shown, sx0, 198); ctx.fillStyle = '#fbf1dc'; ctx.fillText(shown, sx0, 198);
    if (nC < sub.length && t > t0 + 0.24) { ctx.fillStyle = '#f2c063'; ctx.fillRect(sx0 + wS + 4, 172, 6, 52); }
    ctx.restore();
}
// ---------------------------------------------------------------- the plague labels (a cartouche), all ten
// V3: 28 % larger than V2 (number 36 px, name 80 px Cinzel, cartouche 126 px high) and one system for every plague:
// each label stamps in on its plague's downbeat (scale 1.2 → 1 with a gold flash) as the previous one lifts away.
const PLAGUES = [
    [7.6119, 'I', 'BLOOD', ['#ffb39a', '#ff5a46', '#a01818']],
    [12.5373, 'II', 'FROGS', ['#e6f2a0', '#8ec24a', '#3e6a1c']],
    [17.9104, 'III', 'GNATS', ['#fff0c0', '#d8b060', '#8a6020']],
    [21.4925, 'IV', 'FLIES', ['#e8e0b0', '#a8a060', '#4e4a20']],
    [25.0746, 'V', 'LIVESTOCK', ['#fff6e0', '#e0d0b0', '#8a7a5a']],
    [28.6567, 'VI', 'BOILS', ['#ffd0a0', '#e0783a', '#8a2a10']],
    [32.2388, 'VII', 'HAIL', ['#ffffff', '#b8d8ff', '#4a6aa8']],
    [39.4030, 'VIII', 'LOCUSTS', ['#fff0b0', '#d8a838', '#6a4a10']],
    [48.3582, 'IX', 'DARKNESS', ['#e8ecff', '#9aa6d0', '#3a4470']],
    [53.7313, 'X', 'FIRSTBORN', ['#ffffff', '#d8e4ff', '#7a8ab8']],
];
const PLAGUE_END = 60.8955;
function egSpaced(ctx, txt, y, sp, fill, strokeW) {   // centred, letter-spaced, stroked then filled
    const chars = [...txt]; let wsum = 0; const ws = chars.map(c => { const w = ctx.measureText(c).width; wsum += w; return w; }); wsum += sp * (chars.length - 1); let cx = -wsum / 2;
    chars.forEach((c, i) => { const x = cx + ws[i] / 2; if (strokeW) { ctx.lineWidth = strokeW; ctx.strokeStyle = 'rgba(0,0,0,0.88)'; ctx.strokeText(c, x, y); } ctx.fillStyle = fill; ctx.fillText(c, x, y); cx += ws[i] + sp; });
    return wsum;
}
function drawPlagueCartouche(ctx, q, a, sc, flash, sy = 1) {
    const [, num, name, grad] = q, y = 268;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(W / 2, y); ctx.scale(sc, sc * sy); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = '800 36px Inter'; egSpaced(ctx, 'PLAGUE  ' + num, -104, 8, '#f2c063', 9);
    ctx.font = '700 80px Cinzel'; let tw = 0; for (const c of name) tw += ctx.measureText(c).width; tw += 10 * (name.length - 1);
    const cw = Math.max(380, tw + 130), ch = 126;
    ctx.fillStyle = 'rgba(10,14,40,0.8)'; ctx.beginPath(); ctx.roundRect(-cw / 2, -ch / 2, cw, ch, ch / 2); ctx.fill();
    ctx.strokeStyle = '#e2b046'; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = 'rgba(226,176,70,0.5)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(-cw / 2 + 11, -ch / 2 + 11, cw - 22, ch - 22, ch / 2 - 11); ctx.stroke();
    ctx.fillStyle = '#e2b046'; ctx.fillRect(cw / 2 + 8, -ch / 2 + 8, 11, ch - 16);
    const gg = ctx.createLinearGradient(0, -38, 0, 38); gg.addColorStop(0, grad[0]); gg.addColorStop(0.5, grad[1]); gg.addColorStop(1, grad[2]);
    egSpaced(ctx, name, 5, 10, gg, 12);
    if (flash > 0.01) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = flash * 0.6; ctx.fillStyle = '#fff0c0'; egSpaced(ctx, name, 5, 10, '#fff0c0', 0); glow(ctx, 0, 0, cw * 0.7, '#ffd890', flash * 0.35); }
    ctx.restore();
}
function drawPlagueLabel(ctx, t) {
    for (let i = 0; i < PLAGUES.length; i++) {
        const q = PLAGUES[i], t0 = q[0], t1 = i + 1 < PLAGUES.length ? PLAGUES[i + 1][0] : PLAGUE_END;
        // one plaque that flips on the downbeat: the old name folds shut just before the cut, the new one opens
        // just after it (never two names on screen at once); the first one pops in, the last one folds away
        const first = i === 0, last = i + 1 === PLAGUES.length;
        if (t < t0 - 0.02 || t > t1 + 0.06) continue;
        let a, sc, sy = 1;
        if (first) { a = easeOut(span(t, t0, t0 + 0.2), 2); sc = 1 + 0.2 * (1 - backOut(clamp((t - t0) / 0.24), 1.5)); }
        else { const o = clamp((t - t0 - 0.03) / 0.16); a = easeOut(clamp(o * 3), 2); sy = backOut(o, 1.8); sc = 1 + 0.06 * (1 - o); }
        // the last plaque folds shut on the cut to the Exodus, like the others
        const out = last ? span(t, t1 - 0.1, t1 + 0.01) : span(t, t1 - 0.07, t1 + 0.03);
        sy *= 1 - easeIn(out, 2); a *= 1 - easeIn(clamp((out - 0.6) / 0.4), 2);
        if (a > 0.003 && sy > 0.02) drawPlagueCartouche(ctx, q, a, sc, Math.exp(-Math.max(0, t - t0 - 0.12) / 0.14) * (t >= t0 + 0.12 ? 1 : 0), sy);
    }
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
    if (t >= FREEZE_A && t < FREEZE_A + 0.3) flash(octx, 0.35 * Math.exp(-(t - FREEZE_A) / 0.05), '255,240,220');
    for (const [ft, a, c] of FLASHES) if (t >= ft && t < ft + 0.5) flash(octx, a * Math.exp(-(t - ft) / 0.06), c);
    drawFilmTitle(octx, t);
    drawPlagueLabel(octx, t);
    drawCapBand(octx, t);
    for (const c of CAPS) drawCaption(octx, t, c);
    // frame 0 rises out of black within 4 frames (no slow intro)
    // ...and the last frames settle into the same shade, so the loop seam (65.000 -> 0.000) is invisible
    const d = Math.max(1 - span(t, 0, 0.05), span(t, 64.93, 64.99)) * 0.22;
    if (d > 0.002) { octx.setTransform(1, 0, 0, 1, 0, 0); octx.fillStyle = `rgba(4,4,10,${d})`; octx.fillRect(0, 0, W, H); }
};
// ---------------------------------------------------------------- flashes on the few big hits (the drop has its own)
const FLASHES = [[42.9851, 0.4, '255,236,200'], [64.4776, 0.3, '255,240,215']];
// ---------------------------------------------------------------- captions (one idea each; 10–15 chars/s; never changed on
// a cut frame). The narration line word by word on the voice's measured onsets, then one caption per story beat; the
// plague number and name are in the cartouche above, so a caption adds what happened.
function egCaptions() {
    const R = '#ff5a46';
    cap(0.16, 2.15, ['According to Exodus,', 'ten plagues struck'], ['plagues'], { hlCol: R, wordTimes: [[0.17, 0.62, 0.76], [1.34, 1.55, 2.0]] });
    cap(2.25, 3.42, ['ancient Egypt.'], ['Egypt'], { wordTimes: [[2.26, 2.72]] });
    cap(7.72, 9.83, ['The Nile turned to blood.'], ['blood'], { hlCol: R });
    cap(9.98, 12.42, ['Pharaoh would not listen.'], ['Pharaoh']);
    cap(12.70, 15.52, ['Then frogs covered the land.'], ['frogs']);
    cap(15.74, 17.85, ['Frogs filled every house.'], ['every', 'house']);
    cap(18.05, 21.38, ['The dust of Egypt became gnats.'], ['gnats']);
    cap(21.62, 24.55, ['Swarms of flies filled the houses.'], ['flies']);
    cap(25.20, 28.52, ['Then the livestock fell sick.'], ['livestock']);
    cap(28.80, 32.12, ['Boils broke out on', 'people and animals.'], ['Boils'], { hlCol: R });
    cap(32.38, 35.70, ['Hail and fire fell from the sky.'], ['Hail', 'fire']);
    cap(37.25, 39.36, ['Even Pharaoh was afraid.'], ['afraid'], { hlCol: R });
    cap(39.54, 42.02, ['An east wind brought locusts.'], ['locusts']);
    cap(43.12, 46.46, ['They devoured every green thing.'], ['green']);
    cap(48.50, 51.02, ['Darkness fell for three days.'], ['Darkness']);
    cap(51.12, 53.62, ['Only the Hebrews had light.'], ['light']);
    cap(53.86, 57.18, ['At midnight, the last plague struck.'], ['last', 'plague'], { hlCol: R });
    cap(57.44, 60.76, ['Every house in Egypt mourned.'], ['mourned']);
    cap(61.02, 64.98, ['Pharaoh finally', 'let them go.'], ['let', 'them', 'go'], { size: 84 });
}
