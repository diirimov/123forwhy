// ============================================================================
// TEXT — captions (Inter 800, white with gold keywords, black outline, dark band, lower third) and
// emphasis titles (Cinzel, gold). Captions pop in on a beat and hold at least 2.5 s.
// ============================================================================
'use strict';
const CAPS = [], TITLES = [];
const CAP_Y = 1300;
function cap(t0, t1, lines, hl = [], o = {}) { CAPS.push(Object.assign({ t0, t1, lines: Array.isArray(lines) ? lines : [lines], hl }, o)); }
function drawCaption(ctx, t, c) {
    if (t < c.t0 - 0.02 || t > c.t1 + 0.15) return;
    const inA = easeOut(span(t, c.t0, c.t0 + 0.1), 2), outA = easeIn(span(t, c.t1, c.t1 + 0.14), 2), a = inA * (1 - outA); if (a <= 0.003) return;
    let size = c.size || 74; const lh = size * 1.18, y0 = (c.y || CAP_Y) - (c.lines.length - 1) * lh / 2;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `800 ${size}px Inter`; const maxW = Math.max(...c.lines.map(l => ctx.measureText(l).width));
    if (maxW > W - 140) { size *= (W - 140) / maxW; ctx.font = `800 ${size}px Inter`; }
    const cy = y0 + lh * (c.lines.length - 1) / 2, sc = 1 + 0.06 * (1 - easeOut(span(t, c.t0, c.t0 + 0.18), 3));
    const bh = lh * c.lines.length + 110, by = cy - bh / 2;
    ctx.globalAlpha = a; ctx.fillStyle = vgr(ctx, by, by + bh, [[0, 'rgba(8,6,2,0)'], [0.22, 'rgba(8,6,2,0.62)'], [0.78, 'rgba(8,6,2,0.62)'], [1, 'rgba(8,6,2,0)']]); ctx.fillRect(0, by, W, bh);
    ctx.translate(W / 2, cy); ctx.scale(sc, sc); ctx.translate(-W / 2, -cy);
    let k = 0;
    c.lines.forEach((ln, li) => {
        const words = ln.split(' '), sp = ctx.measureText(' ').width, ws = words.map(w => ctx.measureText(w).width), tot = ws.reduce((x, y) => x + y, 0) + sp * (words.length - 1);
        let x = W / 2 - tot / 2; const y = y0 + li * lh;
        words.forEach((w, wi) => {
            const ts = c.t0 + (c.wt ? c.wt[k] : k * (c.per ?? 0.045)); k++;
            const wa = easeOut(span(t, ts, ts + 0.1), 2), pop = 1 + 0.12 * (1 - easeOut(span(t, ts, ts + 0.16), 2));
            const cx = x + ws[wi] / 2, hl = c.hl.includes(w.replace(/[.,…!?:'"—]/g, ''));
            ctx.save(); ctx.globalAlpha = a * wa; ctx.translate(cx, y); ctx.scale(pop, pop);
            ctx.lineJoin = 'round'; ctx.lineWidth = 13; ctx.strokeStyle = 'rgba(0,0,0,0.95)'; ctx.strokeText(w, 0, 0);
            ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
            ctx.fillStyle = hl ? (c.hlCol || '#f5c542') : '#ffffff'; ctx.fillText(w, 0, 0); ctx.restore();
            x += ws[wi] + sp;
        });
    });
    ctx.restore();
}
// emphasis title: big Cinzel word(s), slams in on a hit, gold gradient, rules; o.y, o.size, o.sub
function title(t0, t1, main, o = {}) { TITLES.push(Object.assign({ t0, t1, main }, o)); }
function drawTitle(ctx, t, T) {
    if (t < T.t0 - 0.02 || t > T.t1 + 0.3) return;
    const inA = easeOut(span(t, T.t0, T.t0 + 0.12), 3), outA = easeIn(span(t, T.t1, T.t1 + 0.25), 2), a = inA * (1 - outA); if (a <= 0.003) return;
    const y = T.y ?? 330, sc = (T.scale || 1) * (1 + 0.35 * (1 - backOut(span(t, T.t0, T.t0 + 0.3), 2.2)) * (T.slam ?? 1)) * (1 + 0.04 * span(t, T.t0, T.t1));
    const lines = Array.isArray(T.main) ? T.main : [T.main], size = T.size || 110;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a;
    const bh = lines.length * size * 1.15 + 160;
    ctx.fillStyle = vgr(ctx, y - bh / 2, y + bh / 2, [[0, 'rgba(0,0,0,0)'], [0.3, 'rgba(6,4,0,0.5)'], [0.7, 'rgba(6,4,0,0.5)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, y - bh / 2, W, bh);
    ctx.translate(W / 2, y); ctx.scale(sc, sc); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    lines.forEach((ln, i) => {
        const yy = (i - (lines.length - 1) / 2) * size * 1.12, fs = T.sizes ? T.sizes[i] : size;
        ctx.font = `${T.weight || 700} ${fs}px ${T.font || 'Cinzel'}`;
        const sp = T.spacing ?? 6, chars = [...ln], ws = chars.map(ch => ctx.measureText(ch).width), tot = ws.reduce((p, q) => p + q, 0) + sp * (chars.length - 1);
        let cx = -tot / 2;
        chars.forEach((ch, ci) => {
            const tq = T.t0 + ci * (T.per ?? 0.025) + i * 0.1, q = easeOut(span(t, tq, tq + 0.18), 3);
            ctx.save(); ctx.globalAlpha = a * q; ctx.translate(cx + ws[ci] / 2, yy + 26 * (1 - q));
            ctx.lineWidth = fs * 0.13; ctx.strokeStyle = 'rgba(0,0,0,0.92)'; ctx.strokeText(ch, 0, 0);
            const g = ctx.createLinearGradient(0, -fs / 2, 0, fs / 2); g.addColorStop(0, T.c0 || '#fff4cc'); g.addColorStop(0.5, T.c1 || '#f5c542'); g.addColorStop(1, T.c2 || '#9a6a14');
            ctx.fillStyle = g; ctx.shadowColor = T.glow || 'rgba(245,197,66,0.45)'; ctx.shadowBlur = 30; ctx.fillText(ch, 0, 0); ctx.restore();
            cx += ws[ci] + sp;
        });
    });
    if (T.rules !== false) {
        const rw = 330 * easeOut(span(t, T.t0 + 0.06, T.t0 + 0.5), 3), ry = lines.length * size * 0.6 + 14;
        ctx.strokeStyle = T.c1 || '#f5c542'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-rw, -ry); ctx.lineTo(rw, -ry); ctx.moveTo(-rw, ry); ctx.lineTo(rw, ry); ctx.stroke();
        ctx.fillStyle = T.c1 || '#f5c542'; [[-rw, -ry], [rw, -ry], [-rw, ry], [rw, ry]].forEach(([x, yy]) => { ctx.save(); ctx.translate(x, yy); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12); ctx.restore(); });
    }
    if (T.sub) { ctx.font = `800 ${T.subSize || 44}px Inter`; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.92)'; const sy = lines.length * size * 0.6 + 74; const q = easeOut(span(t, T.t0 + 0.25, T.t0 + 0.5), 2); ctx.globalAlpha = a * q; ctx.strokeText(T.sub, 0, sy); ctx.fillStyle = '#f3ead6'; ctx.fillText(T.sub, 0, sy); }
    ctx.restore();
}
