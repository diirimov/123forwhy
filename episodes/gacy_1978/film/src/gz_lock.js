// from GELASTIC SEIZURES gz_hair.js, unchanged: one drawn lock of hair
'use strict';
function gzLock(ctx, Q, w, hc, o = {}) {                     // Q: points root -> tip (screen), w: widest
    const n = Q.length, A = [], B = [], pw = o.root ?? 0.55; for (let i = 0; i < n; i++) { const p = Q[Math.max(0, i - 1)], q = Q[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = i / (n - 1), ww = w * 0.5 * lerp(pw, 1, Math.sin(Math.min(1, u * 2.2) * Math.PI / 2)) * Math.pow(1 - u, o.tip ?? 0.6), nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l; A.push([Q[i][0] + nx * ww, Q[i][1] + ny * ww]); B.push([Q[i][0] - nx * ww, Q[i][1] - ny * ww]); }
    smoothPath(ctx, A.concat(B.slice(0, -1).reverse()), true, 0.5); const a = Q[0], z = Q[n - 1], k = o.lit ?? 0.5;
    ctx.fillStyle = lg(ctx, a[0], a[1], z[0], z[1], [[0, cm(hc[0], hc[1], 0.35)], [0.38, cm(hc[1], hc[2], k * 0.55)], [0.62, hc[1]], [1, cm(hc[0], hc[1], 0.45)]]); ctx.fill();
    ctx.strokeStyle = col(cm(hc[0], '#000000', 0.45), o.ink ?? 0.75); ctx.lineWidth = o.lw ?? 1.8; ctx.lineJoin = 'round'; ctx.stroke();
    const r = rngFrom((o.seed || 1) * 77 + 5), m = o.strands ?? 5; ctx.lineCap = 'round'; for (let j = 0; j < m; j++) { const f = (j + 0.5) / m * 1.5 - 0.75 + (r() - 0.5) * 0.12, i0 = r() < 0.5 ? 0 : 1, G = []; for (let i = i0; i < n; i++) G.push([lerp(Q[i][0], f > 0 ? A[i][0] : B[i][0], Math.abs(f)), lerp(Q[i][1], f > 0 ? A[i][1] : B[i][1], Math.abs(f))]); ctx.strokeStyle = r() < 0.45 ? col(cm(hc[2], '#fff0d0', 0.15), 0.22 * (0.4 + k)) : col(cm(hc[0], '#000000', 0.35), 0.42); ctx.lineWidth = 1 + r() * 1.3; smoothPath(ctx, G, false, 0.5); ctx.stroke(); }
}
