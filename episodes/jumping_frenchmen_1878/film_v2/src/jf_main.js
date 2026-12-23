// THE JUMPING FRENCHMEN · the cut and the finish. Every cut sits on a beat of OBEY THE RHYTHM (136 BPM).
'use strict';
const SH = []; const sh = (a, b, fn, o = {}) => SH.push({ a, b, fn, o });
const FONTS_OK = {};
window.renderFrame = t => { const cv = document.getElementById('c'), ctx = cv.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; _litN = 0; const e = t + 1e-5, S = SH.find(s => e >= s.a && e < s.b) || SH[SH.length - 1]; ctx.fillStyle = '#1a120e'; ctx.fillRect(0, 0, W, H);
    ctx.save(); try { S.fn(ctx, t, t - S.a); } finally { ctx.restore(); } ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
    finish(ctx, t, S.o); if (typeof drawTitleJF === 'function') drawTitleJF(ctx, t); for (const c of CAPS) drawCaption(ctx, t, c); };
// the grade: warm low sun, teal in the shadows, a light vignette, fine grain
function finish(ctx, t, o = {}) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lg(ctx, W, 0, 0, H, [[0, 'rgba(255,214,140,0.30)'], [0.55, 'rgba(150,120,90,0.10)'], [1, 'rgba(24,60,80,0.30)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = o.vig ?? 0.42; ctx.drawImage(VIGNETTE, 0, 0); const g = GRAIN[Math.floor(t * FPS + 1e-4) % GRAIN.length], n = Math.floor(t * FPS + 1e-4); ctx.globalAlpha = 0.055; ctx.globalCompositeOperation = 'overlay'; const ox = Math.floor(hash(n) * 540), oy = Math.floor(hash(n + 3) * 540); for (let y = -oy; y < H; y += 540) for (let x = -ox; x < W; x += 540) ctx.drawImage(g, x, y); ctx.restore(); }
