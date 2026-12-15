// V4: the plague cartouche and the steady caption band, copied unchanged from the V3 driver (eg_main.js)
'use strict';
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
