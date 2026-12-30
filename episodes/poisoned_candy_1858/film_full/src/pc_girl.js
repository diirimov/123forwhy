// ============================================================================
// THE POISONED CANDY · THE GIRL (invented, 9): the hero of the hook. Big hazel eyes, soft round cheeks, chestnut hair parted in the middle
// with long ringlets, a burgundy ribbon; a burgundy dress with a white lace collar.
//   pcGirlHead(ctx, x, y, s, face, Lt, t, o)     x, y: the middle of her eye line on screen; s: px per head unit
//   pcGirlBust(ctx, x, y, s, o)                  her neck, collar and dress (draw before the head)
//   PCG.*: faces
// ============================================================================
'use strict';
Object.assign(SKD, { eliza: { light: '#f9dcc6', base: '#eebc9e', dark: '#8a4a3c', blush: '#d8625a' } });
Object.assign(HRD, { eliza: ['#2e1208', '#6e2e14', '#c4743a'] });
JF.eliza = jfP({ hairFn: 'pcgirl', age: 9, hs: 0.92, skin: SKD.eliza, hair: HRD.eliza, iris: ['#14201a', '#4f6b3e', '#b09a4e'], hw: 148, crown: -238, chin: 186, jaw: 0.80,
    ex: 66, ew: 39.5, eh: 1.16, ir: 20.5, by: -55, bw: 6, bl: 0.92, ny: 68, nw: 0.78, my: 116, mw: 40, lip: ['#c9756e', '#9c4a4c'], lipT: 0.98, freckles: 14, lash: 0.62, ear: 0, neck: 48 }, { cut: 'girl' });
JF.eliza.young = 1;
// ---------------------------------------------------------------- faces
const PCG = {
    calm:    { smile: 0.12, lidU: 1.0, lidL: 0.05, browIn: 0.05, browOut: 0.05, pupil: 1.0 },
    curious: { smile: 0.18, lidU: 1.08, browIn: 0.12, browOut: 0.22, pupil: 1.08, press: 0.1 },
    delight: { smile: 0.60, cheek: 0.55, lidL: 0.30, lidU: 0.96, open: 0.04, browIn: 0.14, browOut: 0.30, pupil: 1.18 },
    taste:   { smile: 0.40, cheek: 0.40, lidL: 0.34, lidU: 0.72, open: 0.30, browIn: 0.22, browOut: 0.30, pupil: 1.2 },
    stop:    { smile: -0.05, open: 0.34, lidU: 1.22, browIn: 0.42, browOut: 0.10, browPinch: 0.20, pupil: 1.65 },
    horror:  { smile: -0.25, open: 0.30, lidU: 1.36, browIn: 0.85, browPinch: 0.55, sad: 0.35, pupil: 1.95, press: 0, tremble: 0.6 },
};
// ---------------------------------------------------------------- one ringlet: a real spiral. Each turn's front half is a slanting band of
// combed hair, its back half shows darker in the gap; the coil narrows and loosens toward the end and ends in a soft tail
function pcRinglet(ctx, top, len, w, hc, o = {}) {
    const n = o.n || 5, sw = o.sw || [0, 0], seed = o.seed || 1, r = rngFrom(seed * 37 + 5), lx = o.lx ?? -0.5, dir = o.dir || 1, curve = o.curve || 0;
    const P = u => [top[0] + curve * Math.sin(u * Math.PI * 0.9) + sw[0] * u * u, top[1] + len * u + sw[1] * u * u];
    const R = u => w * 0.5 * (1 - 0.30 * u * u) * (u < 0.08 ? 0.75 + 3 * u : 1), pu = 1 / (n + 0.35);
    const ink2 = col(cm(hc[0], '#000000', 0.6), 0.9);
    const T = (u, fx, dy = 0) => { const c = P(u); return [c[0] + fx * R(u) * dir, c[1] + dy]; };
    // the back of the coil
    for (let k = 0; k < n - 1; k++) { const u = k * pu, p = len * pu, a = T(u + pu * 0.55, 0.92, 0), b = T(u + pu, -0.92, 0);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(P(u + pu * 0.7)[0], a[1] - p * 0.06, b[0], b[1]); ctx.lineTo(b[0], b[1] + p * 0.42); ctx.quadraticCurveTo(P(u + pu * 0.8)[0], a[1] + p * 0.40, a[0], a[1] + p * 0.42); ctx.closePath();
        ctx.fillStyle = cm(hc[0], '#000000', 0.22); ctx.fill(); ctx.strokeStyle = ink2; ctx.lineWidth = w * 0.022; ctx.stroke(); }
    // the front bands
    for (let k = 0; k < n; k++) {
        const u = k * pu, p = len * pu * (0.96 + 0.08 * r()), A = T(u, -1.0), B = T(u + pu * 0.56, 1.04), th = p * 0.74;
        const band = () => { ctx.beginPath(); ctx.moveTo(A[0], A[1] + th * 0.10);
            ctx.bezierCurveTo(A[0] + dir * R(u) * 0.40, A[1] - p * 0.20, B[0] - dir * R(u) * 0.75, B[1] - p * 0.32, B[0], B[1]);
            ctx.bezierCurveTo(B[0] + dir * R(u) * 0.20, B[1] + th * 0.45, B[0] + dir * R(u) * 0.02, B[1] + th * 0.92, B[0] - dir * R(u) * 0.28, B[1] + th * 0.86);
            ctx.bezierCurveTo(B[0] - dir * R(u) * 0.85, B[1] + th * 0.45, A[0] + dir * R(u) * 0.60, A[1] + th * 0.86, A[0] + dir * R(u) * 0.10, A[1] + th * 1.02);
            ctx.bezierCurveTo(A[0] - dir * R(u) * 0.14, A[1] + th * 0.80, A[0] - dir * R(u) * 0.12, A[1] + th * 0.36, A[0], A[1] + th * 0.10); ctx.closePath(); };
        const c = P(u + pu * 0.45);
        band(); ctx.fillStyle = lg(ctx, c[0] + lx * R(u) * 1.25, c[1] - p * 0.2, c[0] - lx * R(u) * 1.25, c[1] + p * 0.2, [[0, cm(hc[1], hc[2], 0.42)], [0.34, hc[1]], [0.72, cm(hc[0], hc[1], 0.45)], [1, hc[0]]]); ctx.fill();
        ctx.strokeStyle = ink2; ctx.lineWidth = w * 0.028; ctx.stroke();
        ctx.save(); band(); ctx.clip(); ctx.lineCap = 'round';
        for (let i = 0; i < 8; i++) { const q = (i + 0.3 + r() * 0.5) / 8.5, a0 = [A[0] + dir * R(u) * 0.05, A[1] + th * q], b0 = [B[0] - dir * R(u) * 0.04, B[1] + th * q * 0.9];
            ctx.strokeStyle = i % 3 === 1 ? col(hc[2], 0.50) : col(cm(hc[0], '#000000', 0.35), 0.55); ctx.lineWidth = w * (0.010 + 0.016 * r()); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.bezierCurveTo(a0[0] + dir * R(u) * 0.55, a0[1] - p * 0.20, b0[0] - dir * R(u) * 0.75, b0[1] - p * 0.26, b0[0], b0[1]); ctx.stroke(); }
        const gx = c[0] + lx * R(u) * 0.42, gy = c[1] + th * 0.02;
        ctx.strokeStyle = 'rgba(255,214,160,0.55)'; ctx.lineWidth = w * 0.050; ctx.beginPath(); ctx.moveTo(gx - R(u) * 0.20, gy - th * 0.20); ctx.quadraticCurveTo(gx + R(u) * 0.02, gy - th * 0.36, gx + R(u) * 0.24, gy - th * 0.14); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,230,190,0.35)'; ctx.lineWidth = w * 0.018; ctx.beginPath(); ctx.moveTo(gx - R(u) * 0.30, gy - th * 0.02); ctx.quadraticCurveTo(gx - R(u) * 0.04, gy - th * 0.22, gx + R(u) * 0.14, gy - th * 0.08); ctx.stroke();
        ctx.restore();
    }
    // the end of the curl: a few fine strands that curl under and taper away
    const e = T(n * pu, 0.05, -len * pu * 0.18); ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const a0 = [e[0] + (r() - 0.62) * w * 0.3 * dir, e[1] - r() * w * 0.10], l = w * (0.26 + 0.18 * r()), k = 0.45 + r() * 0.35;
        ctx.strokeStyle = i % 3 === 0 ? col(hc[2], 0.85) : col(i % 3 === 1 ? hc[1] : cm(hc[0], '#000000', 0.2), 0.95); ctx.lineWidth = w * (0.016 + 0.022 * r()); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.bezierCurveTo(a0[0] + dir * w * 0.14 * k, a0[1] + l * 0.75, a0[0] + dir * w * 0.46 * k, a0[1] + l * 0.95, a0[0] + dir * w * 0.36 * k, a0[1] + l * 0.42); ctx.stroke(); }
}
function pcBow(ctx, x, y, s, a, o = {}) {
    const c = ['#7e1f30', '#c4505a', '#33080f'], sw = o.sw || [0, 0];
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
    const loop = (d, tilt) => { ctx.save(); ctx.rotate(tilt); ctx.beginPath(); ctx.moveTo(0, -6); ctx.bezierCurveTo(d * 30, -44, d * 82, -44, d * 80, -6); ctx.bezierCurveTo(d * 82, 30, d * 36, 26, 0, 8); ctx.closePath(); ctx.fillStyle = lg(ctx, 0, -40, 0, 30, [[0, c[1]], [0.45, c[0]], [1, c[2]]]); ctx.fill(); ink(ctx, 3.2); ctx.fillStyle = col(c[2], 0.75); ctx.beginPath(); ctx.moveTo(d * 4, -2); ctx.quadraticCurveTo(d * 40, -14, d * 56, -2); ctx.quadraticCurveTo(d * 36, 4, d * 4, 6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,190,180,0.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(d * 18, -28); ctx.quadraticCurveTo(d * 46, -38, d * 68, -22); ctx.stroke(); ctx.restore(); };
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 4, 4); ctx.bezierCurveTo(d * 22 + sw[0] * 0.3, 30, d * 18 + sw[0] * 0.7, 62, d * 34 + sw[0], 100 + sw[1] * 0.4); ctx.lineTo(d * 20 + sw[0] * 0.9, 90 + sw[1] * 0.4); ctx.lineTo(d * 8 + sw[0], 102 + sw[1] * 0.4); ctx.bezierCurveTo(d * 2 + sw[0] * 0.6, 60, d * 6, 30, -d * 4, 8); ctx.closePath(); ctx.fillStyle = lg(ctx, 0, 0, d * 40, 100, [[0, c[0]], [1, c[2]]]); ctx.fill(); ink(ctx, 2.8); }
    loop(-1, 0.12); loop(1, -0.14);
    ctx.beginPath(); ctx.ellipse(0, 1, 15, 17, 0, 0, TAU); ctx.fillStyle = c[0]; ctx.fill(); ink(ctx, 3); ctx.strokeStyle = 'rgba(255,190,180,0.5)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(-3, -3, 8, 3.4, 4.9); ctx.stroke();
    ctx.restore();
}
// ---------------------------------------------------------------- her hair
GZ_HAIR.pcgirl = {
    back(ctx, P, C, e, Lt, t) {
        const hc = P.hair, w = P.hw, sw = e.sway || [0, 0], lx = Lt.x ?? -0.5, off = -C.sa * 40;
        // the full mass behind head and shoulders
        const B = [[0, P.crown - 40], [96, P.crown - 24], [w + 16, -154], [w + 40, -50], [w + 44, 70], [w + 52, 190], [w + 24, 286], [70, 250], [0, 262]];
        const L = [...B, ...B.slice(1, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x + off + sw[0] * 0.3 * clamp((y + 60) / 300), y + sw[1] * 0.2]);
        gzPath(ctx, L, true, 0.5); ctx.fillStyle = lg(ctx, lx * 190, -240, -lx * 170, 260, [[0, cm(hc[1], hc[2], 0.18)], [0.35, cm(hc[0], hc[1], 0.55)], [1, cm(hc[0], '#000000', 0.25)]]); ctx.fill(); ink(ctx, 2.8);
        ctx.save(); gzPath(ctx, L, true, 0.5); ctx.clip(); const r = rngFrom(12); ctx.lineCap = 'round';
        for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * (w * 2.8), y = -200 + r() * 420; ctx.strokeStyle = r() < 0.4 ? col(hc[2], 0.25) : col('#160602', 0.45); ctx.lineWidth = 2 + r() * 2.5; ctx.beginPath(); ctx.moveTo(x + off, y); ctx.quadraticCurveTo(x * 1.06 + off + sw[0] * 0.15, y + 50, x * 1.04 + off + sw[0] * 0.25, y + 100 + r() * 50); ctx.stroke(); }
        ctx.restore();
        // the back ringlets
        for (const [sd, x, y, len, wd, sd2] of [[-1, w + 14, 10, 288, 70, 3], [1, w + 18, 18, 300, 68, 4], [-1, w - 50, 96, 214, 56, 5], [1, w - 44, 104, 204, 56, 6]]) pcRinglet(ctx, [sd * x + off, y], len, wd, [cm(hc[0], '#000000', 0.2), cm(hc[1], '#000000', 0.18), cm(hc[2], '#000000', 0.2)], { sw: [sw[0] * 0.8, sw[1] * 0.5], seed: sd2, dir: sd, lx, curve: sd * 14, n: 6 });
    },
    front(ctx, P, C, e, Lt, t, H) {
        const hc = P.hair, w = P.hw, cr = P.crown, sw = e.sway || [0, 0], lx = Lt.x ?? -0.5, S = P.skin, r = rngFrom(77), wv = k => (e.wind ?? 0.4) * 3 * Math.sin(t * 2.1 + k * 1.9);
        // the smooth crown, parted in the middle, drawn down over the temples (the fashion of the 1850s)
        const top = [[-(w + 4), 26, 30], [-(w + 12), -56, 8], [-(w + 9), -132, 0], [-w * 0.90, -196, 0], [-w * 0.55, cr - 14, 6], [-18, cr - 34, 10], [0, cr - 26, 10], [18, cr - 34, 10], [w * 0.55, cr - 14, 6], [w * 0.90, -196, 0], [w + 9, -132, 0], [w + 12, -56, 8], [w + 4, 26, 30]];
        const hl = [[w * 0.92, 24, 62], [w * 0.95, -44, 66], [w * 0.80, -104, 100], [w * 0.50, -142, 124], [w * 0.20, -166, 136], [2, -184, 140], [-w * 0.20, -166, 136], [-w * 0.50, -142, 124], [-w * 0.80, -104, 100], [-w * 0.95, -44, 66], [-w * 0.92, 24, 62]];
        const O = top.map(([x, y, z]) => gzH(C, x, y, z)), I = hl.map(([x, y, z]) => gzP(C, x, y, z));
        ctx.save(); ctx.filter = 'blur(9px)'; line(ctx, I.slice(1, -1).map(p => [p[0], p[1] + 14]), 22, col(S.dark, 0.34)); ctx.restore();
        const cap = () => { gzPath(ctx, O.concat(I), true, 0.5); };
        cap(); ctx.fillStyle = lg(ctx, lx * 170, cr - 40, -lx * 150, 0, [[0, cm(hc[1], hc[2], 0.6)], [0.4, hc[1]], [1, hc[0]]]); ctx.fill(); ink(ctx, 2.6);
        ctx.save(); cap(); ctx.clip(); ctx.lineCap = 'round';
        const root = gzP(C, 0, cr - 16, 90), at = (L, u) => { const f = clamp(u, 0, 0.999) * (L.length - 1), k = Math.floor(f); return v2(L[k], L[k + 1], f - k); };
        for (const sd of [-1, 1]) for (let i = 0; i < 46; i++) {
            const u = i / 45, a = [root[0] + sd * 3 + r() * 4, root[1] + u * 64 + r() * 6], z = lerp(128, 46, u), b = gzP(C, sd * lerp(w * 0.34, w * 1.02, Math.sqrt(u)), lerp(-190, 20, u ** 1.3), z), m = gzP(C, sd * lerp(w * 0.34, w * 1.04, u), lerp(-198, -96, u ** 1.2), z + 8);
            const light = sd * lx > 0 ? 0.55 : 0.28; ctx.strokeStyle = i % 4 === 0 ? col(hc[2], light) : i % 4 === 2 ? col('#1a0702', 0.55) : col(hc[1], 0.7); ctx.lineWidth = 1.6 + r() * 3.4; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0] + sw[0] * 0.05, m[1], b[0] + sw[0] * 0.1, b[1]); ctx.stroke(); }
        // the shine across the crown: irregular short strands, never a row of bars
        for (let i = 0; i < 60; i++) { const u = r(), x = lerp(-w * 0.9, w * 0.9, u); if (Math.abs(x) < 12) continue; const a = gzP(C, x, cr + 36 + 56 * (x / w) ** 2 + 26 * (r() - 0.5), 112), k = Math.exp(-(((x - lx * w * 0.52) / (w * 0.42)) ** 2)); ctx.strokeStyle = `rgba(255,210,156,${(0.05 + 0.34 * k) * (0.4 + r() * 0.6)})`; ctx.lineWidth = 1 + 2.2 * r(); ctx.beginPath(); ctx.moveTo(a[0] - Math.sign(x) * 3, a[1] - 6 - 16 * r()); ctx.quadraticCurveTo(a[0] + Math.sign(x) * 5, a[1], a[0] + Math.sign(x) * (10 + 8 * r()), a[1] + 8 + 18 * r()); ctx.stroke(); }
        ctx.restore();
        line(ctx, [root, gzP(C, 1, cr + 26, 130), gzP(C, 2, -182, 141)], 3.4, col(cm(S.base, S.dark, 0.35), 0.9));
        // wisps that escape at the hairline
        for (let i = 0; i < 16; i++) { const sd = i % 2 ? 1 : -1, u = r(), a = gzP(C, sd * lerp(6, w * 0.9, u), lerp(-180, -80, u * u), 128 - 60 * u), l = 24 + 40 * r(); ctx.strokeStyle = col(r() < 0.5 ? hc[1] : hc[2], 0.75); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(a[0] + sd * l * 0.5 + wv(i), a[1] + l * 0.1, a[0] + sd * l * 0.55 + wv(i) * 1.5 + sw[0] * 0.3, a[1] + l * 0.8 + sw[1] * 0.2); ctx.stroke(); }
        // the front ringlets: two on each side, framing the face; they swing late
        const R = [[-1, w + 4, -44, 352, 74, 11, 1.0], [1, w + 10, -30, 372, 70, 12, 1.0]];
        for (const [sd, x, y, len, wd, seed, k] of R) { const p = gzP(C, sd * x, y, 56); pcRinglet(ctx, p, len, wd, hc, { sw: [sw[0] * k + wv(seed) * 2.2, sw[1] * k * 0.7], seed, dir: sd, lx, curve: sd * 16, n: 5 }); }
        // a loose lock in front of each ear
        for (const sd of [-1, 1]) { const a = gzP(C, sd * w * 0.90, -70, 80), b = gzP(C, sd * w * 0.86, 84, 70); jfLock(ctx, a, [b[0] + sw[0] * 0.8 + wv(sd + 3) * 2, b[1] + sw[1] * 0.5], 22, hc, { seed: sd + 40, belly: -sd * 0.16, strands: 3, sw: [sw[0] * 0.3, 0], lit: sd * lx > 0 ? 0.7 : 0.3 }); }
        // the ribbon that holds the hair, on her right
        const bow = gzP(C, -(w * 0.86), -158, 60); pcBow(ctx, bow[0], bow[1], 0.92, -0.62, { sw: [sw[0] * 0.5, sw[1] * 0.4] });
    }
};
// ---------------------------------------------------------------- neck, collar and dress, in the same head units (x, y = the eye line's middle)
function pcGirlBust(ctx, x, y, s, o = {}) {
    const Lt = o.Lt || PCLT.warm, lx = Lt.x ?? -0.5, S = SKD.eliza, yaw = o.yaw || 0, br = o.br || 0, lean = o.lean || 0;
    const c = ['#6e1c2a', '#a8404c', '#26070f'], sa = Math.sin(yaw);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const dx = sa * 34 + lean, dy = -br * 7;
    // neck
    const neck = () => { ctx.beginPath(); ctx.moveTo(-58 + dx * 0.6, 120); ctx.bezierCurveTo(-52 + dx * 0.5, 176, -50 + dx, 214, -74 + dx, 252 + dy); ctx.lineTo(74 + dx, 252 + dy); ctx.bezierCurveTo(50 + dx, 214, 52 + dx * 0.5, 176, 58 + dx * 0.6, 120); ctx.closePath(); };
    neck(); ctx.fillStyle = lg(ctx, lx * 70, 150, -lx * 70, 230, [[0, cm(S.base, S.light, 0.35)], [0.55, S.base], [1, cm(S.base, S.dark, 0.45)]]); ctx.fill();
    ctx.save(); neck(); ctx.clip(); ctx.fillStyle = lg(ctx, 0, 180, 0, 238, [[0, col(S.dark, 0.62)], [1, col(S.dark, 0)]]); ctx.fillRect(-200, 120, 400, 130); ctx.restore();
    neck(); ink(ctx, 2.8, cm(S.dark, '#140705', 0.7)); if (o.neck) { ctx.save(); ctx.translate(dx * 0.6, dy); o.neck(ctx); ctx.restore(); }
    // shoulders and bodice: sloping Victorian shoulders, fitted bodice
    const body = () => { ctx.beginPath(); ctx.moveTo(-74 + dx, 248 + dy);
        ctx.bezierCurveTo(-130 + dx, 262 + dy, -206 + dx, 268 + dy * 1.4, -252 + dx, 310 + dy * 1.6); ctx.bezierCurveTo(-296 + dx, 352 + dy, -306, 470, -318, 700);
        ctx.lineTo(318, 700); ctx.bezierCurveTo(306, 470, 296 + dx, 352 + dy, 252 + dx, 310 + dy * 1.6); ctx.bezierCurveTo(206 + dx, 268 + dy * 1.4, 130 + dx, 262 + dy, 74 + dx, 248 + dy); ctx.quadraticCurveTo(dx, 272 + dy, -74 + dx, 248 + dy); ctx.closePath(); };
    body(); ctx.fillStyle = lg(ctx, lx * 300, 260, -lx * 300, 640, [[0, cm(c[0], c[1], 0.62)], [0.42, c[0]], [1, c[2]]]); ctx.fill(); ink(ctx, 3.2);
    ctx.save(); body(); ctx.clip();
    // puffed upper sleeves and their gathers
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 170 + dx, 288 + dy); ctx.bezierCurveTo(sd * 268 + dx, 300, sd * 322, 420, sd * 268, 500); ctx.bezierCurveTo(sd * 210, 470, sd * 176, 380, sd * 170 + dx, 288 + dy); ctx.closePath(); ctx.fillStyle = lg(ctx, sd * 170, 300, sd * 310, 440, sd * lx > 0 ? [[0, c[0]], [0.6, cm(c[0], c[1], 0.7)], [1, c[0]]] : [[0, c[0]], [1, c[2]]]); ctx.fill(); ink(ctx, 2.6);
        for (let i = 0; i < 6; i++) { ctx.fillStyle = col(c[2], 0.65); ctx.beginPath(); const x0 = sd * (182 + i * 14); ctx.moveTo(x0 + dx, 300 + i * 9 + dy); ctx.quadraticCurveTo(x0 + sd * 20, 360 + i * 8, x0 + sd * 6, 430 + i * 6); ctx.quadraticCurveTo(x0 + sd * 8, 360 + i * 8, x0 + dx, 300 + i * 9 + dy); ctx.fill(); } }
    // folds of the bodice, drawn to the waist
    const r = rngFrom(8); for (let i = 0; i < 14; i++) { const x0 = -150 + i * 23 + r() * 8; ctx.fillStyle = col(c[2], 0.35 + 0.25 * r()); ctx.beginPath(); ctx.moveTo(x0 * 0.72 + dx, 366 + dy); ctx.quadraticCurveTo(x0 * 0.9, 500, x0 * 1.06, 700); ctx.lineTo(x0 * 1.06 + 9, 700); ctx.quadraticCurveTo(x0 * 0.9 + 9, 500, x0 * 0.72 + dx, 366 + dy); ctx.fill(); }
    for (let i = 0; i < 5; i++) { const by = 404 + i * 58; ctx.fillStyle = col('#000000', 0.45); ellipse(ctx, dx * 0.5 + 3, by + 3, 10, 10); ctx.fill(); ctx.fillStyle = rg(ctx, dx * 0.5 - 3, by - 3, 1, 11, [[0, '#f6dfae'], [0.6, '#b98a4a'], [1, '#5a3a18']]); ellipse(ctx, dx * 0.5, by, 9.5, 9.5); ctx.fill(); ink(ctx, 1.8); }
    ctx.restore();
    // the white lace collar: two rounded leaves with a scalloped edge
    for (const sd of [-1, 1]) {
        const lace = () => { ctx.beginPath(); ctx.moveTo(sd * 4 + dx, 262 + dy); ctx.quadraticCurveTo(sd * 46 + dx, 240 + dy, sd * 80 + dx, 244 + dy);
            const E = []; for (let i = 0; i <= 8; i++) { const u = i / 8, a = u * Math.PI * 0.92; E.push([sd * (80 + 92 * Math.sin(a * 0.86) - 118 * u * u) + dx, 244 + 150 * Math.sin(u * Math.PI * 0.62) + dy]); }
            for (let i = 1; i <= 8; i++) { const p = E[i - 1], q = E[i], mx = (p[0] + q[0]) / 2 + sd * 9, my = (p[1] + q[1]) / 2 + 9; ctx.quadraticCurveTo(mx, my, q[0], q[1]); }
            ctx.quadraticCurveTo(sd * 10 + dx, 318 + dy, sd * 4 + dx, 262 + dy); ctx.closePath(); };
        ctx.save(); ctx.translate(0, 8); lace(); ctx.fillStyle = 'rgba(30,4,10,0.45)'; ctx.fill(); ctx.restore();
        lace(); ctx.fillStyle = lg(ctx, sd * 10, 240, sd * 170, 390, sd * lx > 0 ? [[0, '#fbf4e4'], [1, '#d8cab2']] : [[0, '#e6dac4'], [1, '#a89a92']]); ctx.fill(); ink(ctx, 2.4, '#4a3038');
        ctx.save(); lace(); ctx.clip();
        ctx.strokeStyle = 'rgba(140,112,100,0.20)'; ctx.lineWidth = 0.8; for (let i = -14; i < 30; i++) { ctx.beginPath(); ctx.moveTo(sd * (i * 12) + dx, 230); ctx.lineTo(sd * (i * 12 + 150) + dx, 420); ctx.stroke(); ctx.beginPath(); ctx.moveTo(sd * (i * 12 + 150) + dx, 230); ctx.lineTo(sd * (i * 12) + dx, 420); ctx.stroke(); }
        const flower = (fx, fy, k) => { ctx.fillStyle = 'rgba(250,244,230,0.96)'; for (let j = 0; j < 6; j++) { const an = j / 6 * TAU + k; ellipse(ctx, fx + Math.cos(an) * 6.2, fy + Math.sin(an) * 6.2, 4.6, 3.4, an); ctx.fill(); ctx.strokeStyle = 'rgba(120,92,84,0.55)'; ctx.lineWidth = 0.9; ctx.stroke(); } ctx.fillStyle = 'rgba(110,70,70,0.6)'; ellipse(ctx, fx, fy, 2.4, 2.4); ctx.fill(); };
        for (const [u, v, k] of [[34, 276, 0], [68, 300, 1], [104, 322, 2], [132, 352, 0.5], [58, 334, 1.5], [96, 366, 2.5], [40, 308, 0.8], [84, 270, 1.2]]) flower(sd * u + dx, v + dy, k);
        ctx.fillStyle = 'rgba(120,92,84,0.55)'; const rr = rngFrom(sd > 0 ? 5 : 6); for (let i = 0; i < 40; i++) { ellipse(ctx, sd * (14 + rr() * 140) + dx, 256 + rr() * 130 + dy, 1.6, 1.6); ctx.fill(); }
        ctx.strokeStyle = 'rgba(150,120,110,0.55)'; ctx.lineWidth = 1.2; ctx.save(); ctx.translate(sd * 80 + dx, 318 + dy); ctx.scale(0.86, 0.86); ctx.translate(-sd * 80 - dx, -318 - dy); lace(); ctx.stroke(); ctx.restore();
        ctx.restore();
    }
    // the brooch at the throat: a small cameo
    ctx.fillStyle = rg(ctx, dx - 4, 270 + dy, 2, 22, [[0, '#ffe9b0'], [0.55, '#c08a3a'], [1, '#5a3a12']]); ellipse(ctx, dx, 274 + dy, 17, 20); ctx.fill(); ink(ctx, 2.2); ctx.fillStyle = '#f2ddc8'; ellipse(ctx, dx, 274 + dy, 9.5, 12); ctx.fill(); ctx.fillStyle = '#b4705c'; ellipse(ctx, dx - 2, 272 + dy, 4.5, 6); ctx.fill();
    ctx.restore();
}
function pcGirlHead(ctx, x, y, s, face, Lt, t, o = {}) { dsHead(ctx, 'eliza', x, y, s, face, Lt, t, o); }
// the whole portrait in the right order: back hair, neck and dress, then face and front hair
function pcGirlPortrait(ctx, x, y, s, face, Lt, t, o = {}) {
    const st = window.SOFTTEETH; window.SOFTTEETH = true;            // a child's teeth: one soft row, never a grey grille
    pcGirlHead(ctx, x, y, s, face, Lt, t, { only: 'back' });
    pcGirlBust(ctx, o.bx ?? x, o.by ?? y, s, o);
    pcGirlHead(ctx, x, y, s, face, Lt, t, { back: false, over: o.over });
    window.SOFTTEETH = st;
}
