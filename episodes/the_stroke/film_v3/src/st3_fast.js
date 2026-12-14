// ============================================================================
// THE STROKE V3 · B.E. FAST in 6.56 s (52.5 - 59.06): one full-screen card per sign, two beats each, with a big letter,
// a big word, a short line and an animated illustration; a progress row of the six letters at the top.
// The call card (B2, 59.06 - 63.75) is kept from V2.
// ============================================================================
'use strict';
for (let i = SHOTS.length - 1; i >= 0; i--) if ((SHOTS[i].name || '').startsWith('B1 BE FAST')) SHOTS.splice(i, 1);
const ST3_FT = [0, 1, 2, 3, 4, 5].map(k => B_(28) + k * 2 * BM.beat);   // 52.5, 53.44, 54.375, 55.31, 56.25, 57.19
const ST3_FAST = [['B', 'BALANCE', 'Sudden loss of balance'], ['E', 'EYES', 'Sudden trouble seeing'], ['F', 'FACE', 'One side of the face droops'],
    ['A', 'ARMS', 'One arm is weak'], ['S', 'SPEECH', 'Slurred or strange speech'], ['T', 'TIME', 'Call emergency services now']];
const ST3_GOLD = '#f2c063', ST3_RED = '#ff5a46';

function st3Txt(ctx, s, x, y, font, fill, lw = 12) { ctx.font = font; ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(s, x, y); ctx.fillStyle = fill; ctx.fillText(s, x, y); }
// a pictogram person (white, round-capped strokes) standing at (x, y feet), height h, leaning by ang
function st3Picto(ctx, x, y, h, ang, armL = -0.4, armR = -0.4) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.strokeStyle = '#ffffff'; ctx.fillStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = h * 0.09;
    const hip = -h * 0.45, sh = -h * 0.8;
    ctx.beginPath(); ctx.moveTo(-h * 0.14, 0); ctx.lineTo(0, hip); ctx.lineTo(h * 0.14, 0); ctx.moveTo(0, hip); ctx.lineTo(0, sh);
    for (const [sd, a] of [[-1, armL], [1, armR]]) { ctx.moveTo(0, sh + h * 0.04); ctx.lineTo(sd * Math.cos(a) * h * 0.32, sh + h * 0.04 - Math.sin(a) * h * 0.32); }
    ctx.stroke(); ellipse(ctx, 0, sh - h * 0.14, h * 0.1, h * 0.1); ctx.fill(); ctx.restore();
}
function st3FastIllo(ctx, k, u, t, cx, cy) {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (k === 0) {        // BALANCE: a figure sways and staggers; the floor tilts
        const a = 0.22 * Math.sin(u * 9) * (0.4 + u), st = 30 * Math.sin(u * 9 + 0.6);
        ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(cx - 260, cy + 200 + 30 * a); ctx.lineTo(cx + 260, cy + 200 - 30 * a); ctx.stroke();
        st3Picto(ctx, cx + st, cy + 200, 400, a, -0.2 + a, 0.5 - a);
        for (const sd of [-1, 1]) { ctx.strokeStyle = `rgba(242,192,99,${0.7 * Math.abs(Math.sin(u * 9))})`; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(cx + st, cy - 80, 230, sd > 0 ? -0.5 : Math.PI - 0.5, sd > 0 ? 0.2 : Math.PI + 0.2); ctx.stroke(); }
    } else if (k === 1) { // EYES: an eye; half of what it sees goes dark and blurred
        const bl = hit(t, ST3_FT[1] + 0.5, 0.06, 0.14), open = 1 - 0.9 * bl;
        ctx.save(); ctx.beginPath(); ctx.moveTo(cx - 260, cy); ctx.quadraticCurveTo(cx, cy - 230 * open, cx + 260, cy); ctx.quadraticCurveTo(cx, cy + 230 * open, cx - 260, cy); ctx.closePath();
        ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.clip();
        ctx.fillStyle = '#5a8ad8'; ellipse(ctx, cx + 20 * Math.sin(u * 6), cy, 105, 105); ctx.fill(); ctx.fillStyle = '#10121e'; ellipse(ctx, cx + 20 * Math.sin(u * 6), cy, 50, 50); ctx.fill();
        ctx.fillStyle = '#ffffff'; ellipse(ctx, cx + 30 + 20 * Math.sin(u * 6), cy - 30, 18, 18); ctx.fill();
        const d = smooth(clamp(u * 1.6)); ctx.fillStyle = `rgba(10,12,24,${0.85 * d})`; ctx.fillRect(cx, cy - 300, 300, 600); ctx.restore();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(cx - 260, cy); ctx.quadraticCurveTo(cx, cy - 230 * open, cx + 260, cy); ctx.quadraticCurveTo(cx, cy + 230 * open, cx - 260, cy); ctx.stroke();
    } else if (k === 2) { // FACE: a round face; one side of the mouth and one eyelid sag
        const d = smooth(clamp(u * 1.8));
        ctx.fillStyle = '#f2c063'; ellipse(ctx, cx, cy, 220, 220); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 12; ctx.stroke();
        ctx.fillStyle = '#10121e'; ellipse(ctx, cx - 80, cy - 50, 26, 30); ctx.fill(); ellipse(ctx, cx + 80, cy - 50 + 6 * d, 26, 30 * (1 - 0.45 * d)); ctx.fill();
        ctx.fillStyle = '#f2c063'; ctx.fillRect(cx + 50, cy - 90, 60, 30 * d);
        ctx.strokeStyle = '#10121e'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(cx - 100, cy + 70); ctx.quadraticCurveTo(cx - 20, cy + 130 - 20 * d, cx + 40, cy + 100 + 10 * d); ctx.quadraticCurveTo(cx + 80, cy + 100 + 30 * d, cx + 100, cy + 70 + 70 * d); ctx.stroke();
        ctx.strokeStyle = `rgba(255,90,70,${0.9 * d})`; ctx.lineWidth = 8; ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.moveTo(cx, cy - 260); ctx.lineTo(cx, cy + 260); ctx.stroke(); ctx.setLineDash([]);
    } else if (k === 3) { // ARMS: both arms up; one drifts down
        const d = smooth(clamp((u - 0.15) * 1.7));
        st3Picto(ctx, cx, cy + 230, 440, 0, 0.75, lerp(0.75, -1.0, d));
        ctx.strokeStyle = `rgba(255,90,70,${0.9 * d})`; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(cx + 190, cy - 120); ctx.lineTo(cx + 190, cy + 20); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + 165, cy + 10); ctx.lineTo(cx + 215, cy + 10); ctx.lineTo(cx + 190, cy + 50); ctx.closePath(); ctx.fill();
    } else if (k === 4) { // SPEECH: a speech bubble whose words smear and wobble
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(cx - 290, cy - 170, 580, 300, 70); ctx.fill(); ctx.beginPath(); ctx.moveTo(cx - 120, cy + 120); ctx.lineTo(cx - 190, cy + 230); ctx.lineTo(cx - 40, cy + 125); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 92px Inter';
        const word = 'HELLO?'; for (let i = 0; i < word.length; i++) { const wob = smooth(clamp(u * 1.5)); const x = cx - 200 + i * 80, y = cy - 20 + wob * 22 * Math.sin(t * 9 + i * 1.3), sx = 1 + wob * 0.35 * Math.sin(t * 7 + i);
            ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1); ctx.rotate(wob * 0.25 * Math.sin(t * 5 + i * 2)); ctx.fillStyle = (i % 2 && wob > 0.3) ? '#6a6a7e' : '#10121e'; ctx.fillText(word[i], 0, 0); ctx.restore(); }
        ctx.restore();
    } else {              // TIME: a clock whose hand races; a handset rings beside it
        const ring = pls(KICKS, t, 0.12);
        ctx.fillStyle = '#ffffff'; ellipse(ctx, cx - 130, cy, 200, 200); ctx.fill(); ctx.strokeStyle = ST3_RED; ctx.lineWidth = 16; ctx.stroke();
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.strokeStyle = '#10121e'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cx - 130 + Math.cos(a) * 160, cy + Math.sin(a) * 160); ctx.lineTo(cx - 130 + Math.cos(a) * 180, cy + Math.sin(a) * 180); ctx.stroke(); }
        const ha = -Math.PI / 2 + u * Math.PI * 4; ctx.strokeStyle = ST3_RED; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(cx - 130, cy); ctx.lineTo(cx - 130 + Math.cos(ha) * 150, cy + Math.sin(ha) * 150); ctx.stroke();
        ctx.strokeStyle = '#10121e'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(cx - 130, cy); ctx.lineTo(cx - 130, cy - 100); ctx.stroke();
        ctx.save(); ctx.translate(cx + 200, cy); ctx.rotate(0.15 * Math.sin(t * 30) * ring); ctx.scale(1 + 0.08 * ring, 1 + 0.08 * ring);
        ctx.fillStyle = '#2eb85a'; ellipse(ctx, 0, 0, 110, 110); ctx.fill();
        ctx.save(); ctx.rotate(-Math.PI / 4); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 24; ctx.beginPath(); ctx.arc(0, -34, 52, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(-70, -22, 38, 34, 10); ctx.fill(); ctx.beginPath(); ctx.roundRect(32, -22, 38, 34, 10); ctx.fill(); ctx.restore(); ctx.restore();
        if (ring > 0.1) glow(ctx, cx + 200, cy, 300, '#2eb85a', 0.3 * ring);
    }
    ctx.restore();
}
shot(B_(28), BB(31, 2), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0 }], [dur, { z: 1.04 }]], lt, t, 0.003);
    st2FastBg(ctx, t, cam);
    let k = 0; for (let i = 0; i < 6; i++) if (t >= ST3_FT[i] - 1e-6) k = i;
    const t0 = ST3_FT[k], t1 = k < 5 ? ST3_FT[k + 1] : BB(31, 2), u = clamp((t - t0) / (t1 - t0));
    const inn = easeOut(span(t, t0, t0 + 0.2), 3), out = k < 5 ? easeIn(span(t, t1 - 0.1, t1), 2) : 0, act = hit(t, t0, 0.01, 0.4);
    // progress row: B E F A S T
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    st3Txt(ctx, 'SIGNS OF A STROKE', W / 2, 150, '800 50px Inter', '#ffffff', 10);
    for (let i = 0; i < 6; i++) { const x = W / 2 + (i - 2.5) * 140, on = i <= k, cur = i === k, r = cur ? 58 * (1 + 0.15 * act) : 46;
        ctx.fillStyle = on ? (i === 5 ? ST3_RED : ST3_GOLD) : 'rgba(255,255,255,0.12)'; ellipse(ctx, x, 270, r, r); ctx.fill();
        ctx.fillStyle = on ? '#10121e' : 'rgba(255,255,255,0.4)'; ctx.font = `900 ${cur ? 74 : 58}px Inter`; ctx.fillText(ST3_FAST[i][0], x, 274); }
    ctx.restore();
    // the card
    const c = ST3_FAST[k], acc = k === 5 ? ST3_RED : ST3_GOLD;
    ctx.save(); ctx.globalAlpha = smooth(span(t, t0, t0 + 0.1)) * (1 - out); ctx.translate((1 - inn) * 260 - out * 260, 0);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const pop = 1 + 0.12 * (1 - inn) + 0.04 * act;
    ctx.save(); ctx.translate(W / 2, 470); ctx.scale(pop, pop); st3Txt(ctx, c[1], 0, 0, '900 170px Inter', acc, 20); ctx.restore();
    st3Txt(ctx, c[2], W / 2, 610, '800 60px Inter', '#ffffff', 12);
    ctx.save(); ctx.translate(W / 2, 1120); ctx.scale(1.3, 1.3); st3FastIllo(ctx, k, u, t, 0, 0); ctx.restore();
    ctx.restore();
    if (act > 0.05) glow(ctx, W / 2, 470, 500, acc, 0.18 * act);
}, { post: { grade: ST_GR.dark, vig: 0.75 }, name: 'B1 BE FAST' });
