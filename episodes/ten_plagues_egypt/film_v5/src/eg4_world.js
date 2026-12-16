// ============================================================================
// THE TEN PLAGUES OF EGYPT · V4 world: art-directed Egyptian places painted with the same material system as the people
// and animals (eg4_paint.js), so a wall, a palm, an ox and a farmer share one light and one ink.
//
// The V3 world was rejected as "primitive rectangular buildings", "empty streets", "generic sunsets", "flat ground".
// Every piece here is built to read as a made thing:
//   sky        layered gradient, a watercolour wash, a sun behind haze, painted cloud banks (each puff lit from the sun),
//              storm decks with churning tops; vultures that circle in the haze;
//   houses     mudbrick with lime plaster that has fallen off in patches (bricks show), a darker mud dado, palm-log roof
//              beams that stick out, a parapet with rooftop life (jars, a reed wind-catcher, rugs, baskets), doors with
//              wooden frames and a step, high grilled windows, a linen awning with its cast shadow, grime streaks;
//   farm       a byre of palm posts and reed mats with fodder inside, beehive granaries on a platform, an enclosure
//              wall with a rounded coping, a stone water trough, baskets, a hoe, straw;
//   land       ground with packed-earth texture, straw, pebbles, hoof prints and dry tufts; barley fields with ears and
//              awns that bend in the wind; palms with ringed trunks, fronds of leaflets and date clusters.
// Big static layers are painted once into a cache (W4.cache) and drawn with the camera, so the detail costs nothing
// per frame. Everything is seeded: the same frame always paints the same pixels.
// ============================================================================
'use strict';
const W4 = {};
W4.C = {};
// V5: an LRU with a pixel budget (a 65 s film builds dozens of painted sets; the fills are deterministic, so an
// evicted set is rebuilt identically when it is needed again)
W4.CBUDGET = 150e6; W4.CORDER = []; W4.CPX = 0;
W4.cache = function (key, w, h, fn) {
    let c = W4.C[key];
    if (c) { const i = W4.CORDER.indexOf(key); if (i >= 0 && i < W4.CORDER.length - 1) { W4.CORDER.splice(i, 1); W4.CORDER.push(key); } return c; }
    c = mkCanvas(Math.ceil(w), Math.ceil(h)); const x = c.getContext('2d'); fn(x, c.width, c.height);
    W4.C[key] = c; W4.CORDER.push(key); W4.CPX += c.width * c.height;
    while (W4.CPX > W4.CBUDGET && W4.CORDER.length > 1) { const k = W4.CORDER.shift(), e = W4.C[k]; if (e) W4.CPX -= e.width * e.height; delete W4.C[k]; }
    return c;
};
// a light: direction the light travels (screen), key / shadow tints for P4 looks, an ink colour
W4.light = (L, key, shadow, o = {}) => Object.assign({ L: P4.nrm(L), key, shadow, ink: 'rgba(40,24,16,0.7)', inkW: 1.2 }, o);
W4.look = (Lw, o = {}) => Object.assign({ L: Lw.L, key: Lw.key, shadow: Lw.shadow, form: 0.6, core: 0.55, coreBlur: 18, occ: 0.25, occBlur: 5, hi: 0.25, hiBlur: 8, bounce: 0.12, bounceC: 'rgba(255,190,130,0.45)', ink: Lw.ink, inkW: Lw.inkW, rim: Lw.rim || null, rimA: Lw.rimA ?? 0.6, rimW: 3, rimBlur: 3 }, o);

// ---------------------------------------------------------------- sky
W4.sky = function (ctx, x, y, w, h, stops, o = {}) {
    ctx.save();
    ctx.fillStyle = lg(ctx, 0, y, 0, y + h, stops); ctx.fillRect(x, y, w, h);
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    if (o.wash) P4.texFill(ctx, null, 'wash', o.wash, 'soft-light', o.washS || 2.4, o.washX || 0, 0);
    if (o.sun) {
        const [sx, sy, r, c, a] = o.sun;
        glow(ctx, sx, sy, r * 9, c, (a ?? 1) * 0.35, 'screen'); glow(ctx, sx, sy, r * 3.2, c, (a ?? 1) * 0.5, 'screen');
        ctx.globalAlpha = (a ?? 1) * 0.92; ctx.fillStyle = rg(ctx, sx, sy, 0, r, [[0, '#fffaf0'], [0.7, col(c, 0.95)], [1, col(c, 0)]]); ctx.beginPath(); ctx.arc(sx, sy, r, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
    ctx.restore();
};
// a bank of cumulus: puffs along a few rows, each lit from the light side, a flatter shaded base. Painted once.
// o: { R (puff radius), rows, light, base, shade, Lx (-1 light from the left .. 1), flat (base flatness), dark (storm) }
W4.cloudBank = function (key, w, h, seed, o = {}) {
    return W4.cache('cb' + key, w, h, (x) => {
        const r = rngFrom(seed), puffs = [], rows = o.rows || 3, R0 = o.R || 60, Lx = o.Lx ?? -0.5;
        for (let row = 0; row < rows; row++) {
            const yb = h * (o.base0 ?? 0.62) + row * (o.rowGap ?? R0 * 0.5); let xx = -R0;
            while (xx < w + R0) {
                const env = 0.55 + 0.45 * Math.max(0, Math.sin(xx / w * Math.PI * (o.lumps || 2.2) + seed + row));
                const R = R0 * (0.55 + r() * 0.6) * (1 - row * 0.12) * (0.6 + env * 0.6);
                puffs.push([xx, yb - R * (0.35 + r() * 0.55) * env * (o.tall || 1), R, row]);
                xx += R * (0.55 + r() * 0.5);
            }
        }
        puffs.sort((a, b) => a[3] - b[3] || a[1] - b[1]);
        for (const [px, py, R, row] of puffs) {
            const g = x.createRadialGradient(px + Lx * R * 0.35, py - R * 0.5, R * 0.05, px, py, R * 1.04);
            g.addColorStop(0, o.light || '#fff6e8'); g.addColorStop(0.62, o.base || '#e8d8c8'); g.addColorStop(1, col(mix(o.base || '#e8d8c8', o.shade || '#a89aa8', 0.45)));
            x.fillStyle = g; x.beginPath(); x.arc(px, py, R, 0, TAU); x.fill();
            if (o.rimC) { x.save(); x.globalCompositeOperation = 'source-atop'; x.strokeStyle = o.rimC; x.lineWidth = R * 0.08; x.beginPath(); x.arc(px, py, R * 0.96, -Math.PI * 0.95 + (Lx < 0 ? 0 : 0.6), -Math.PI * 0.35 + (Lx < 0 ? 0 : 0.6)); x.stroke(); x.restore(); }
        }
        // the base: shaded and flattened
        x.save(); x.globalCompositeOperation = 'source-atop';
        x.fillStyle = lg(x, 0, h * 0.35, 0, h, [[0, 'rgba(0,0,0,0)'], [0.7, col(o.shade || '#a89aa8', 0.55)], [1, col(o.shade || '#a89aa8', 0.9)]]); x.fillRect(0, 0, w, h);
        x.restore(); P4.texAtop(x, 'wash', 0.4, 'soft-light', 1.2);
        if (o.soft !== 0) { const t2 = pooled('cbsoft', w, h), tx = t2.getContext('2d'); tx.clearRect(0, 0, w, h); tx.filter = `blur(${o.soft ?? 2.5}px)`; tx.drawImage(x.canvas, 0, 0); tx.filter = 'none'; x.clearRect(0, 0, w, h); x.drawImage(t2, 0, 0); }
        if (o.cutBase !== false) { x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = lg(x, 0, h * (o.base0 ?? 0.62) + (rows - 1) * (o.rowGap ?? R0 * 0.5) + R0 * 0.25, 0, h, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,0.9)'], [1, 'rgba(0,0,0,1)']]); x.fillRect(0, 0, w, h); x.restore(); }
    });
};
// anisotropic fbm value noise (not tileable): oct = [[cellX, cellY, amp], ...]; returns w*h floats in about [0,1]
W4.aniso = function (w, h, seed, oct) {
    const out = new Float32Array(w * h);
    oct.forEach(([cx, cy, amp], k) => {
        const gw = Math.ceil(w / cx) + 2, gh = Math.ceil(h / cy) + 2, r = rngFrom(seed + k * 31), g = new Float32Array(gw * gh);
        for (let i = 0; i < g.length; i++) g[i] = r();
        for (let y = 0; y < h; y++) {
            const fy = y / cy, iy = fy | 0, ty = fy - iy, sy = ty * ty * (3 - 2 * ty);
            for (let x = 0; x < w; x++) {
                const fx = x / cx, ix = fx | 0, tx = fx - ix, sx = tx * tx * (3 - 2 * tx), i0 = iy * gw + ix;
                const a = g[i0], b = g[i0 + 1], c = g[i0 + gw], d = g[i0 + gw + 1], u = a + (b - a) * sx;
                out[y * w + x] += amp * (u + (c + (d - c) * sx - u) * sy);
            }
        }
    });
    return out;
};
// a painted cloud deck grown from a noise field: density = thresholded noise × a vertical envelope; each pixel is lit
// by how much emptier the sky is toward the sun (bright edges facing the light, darker thick cores and undersides).
// o: res (grid step), oct, env(v)->0..1, th, soft, sun:[x,y] (light source, cloud-canvas coords), off (px), light, base,
// shade, edgeK, thickK, topK, alpha, grain
W4.cloudField = function (key, w, h, seed, o = {}) {
    return W4.cache('cf' + key, w, h, (x) => {
        const sc = o.res || 2, gw = Math.ceil(w / sc), gh = Math.ceil(h / sc);
        const oct = (o.oct || [[340, 80, 0.5], [130, 40, 0.27], [52, 20, 0.15], [18, 8, 0.08]]).map(([a, b, c]) => [a / sc, b / sc, c]);
        const n = W4.aniso(gw, gh, seed, oct), env = o.env || (() => 1), th = o.th ?? 0.52, soft = o.soft ?? 0.07;
        const D = new Float32Array(gw * gh), V = new Float32Array(gw * gh);
        for (let j = 0; j < gh; j++) { const e = env(j / gh); for (let i = 0; i < gw; i++) { const k = j * gw + i, v = n[k] * e - th; V[k] = v; D[k] = smooth(clamp(v / soft + 0.5)); } }
        const sun = o.sun ? [o.sun[0] / sc, o.sun[1] / sc] : null, off = (o.off || 14) / sc, Ld = o.Ld || [-0.6, 0.8];
        const L = hex2rgb(o.light || '#fff4e0'), B = hex2rgb(o.base || '#d8c8b8'), S = hex2rgb(o.shade || '#8a7c88');
        const c = mkCanvas(gw, gh), cx = c.getContext('2d'), id = cx.createImageData(gw, gh), P = id.data, r = rngFrom(seed + 7);
        const edgeK = o.edgeK ?? 1.4, thickK = o.thickK ?? 1.6, topK = o.topK ?? 0.25, amb = o.amb ?? 0.45, al = o.alpha ?? 1, gr = o.grain ?? 0.03;
        for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
            const k = j * gw + i, d = D[k]; if (d <= 0.002) continue;
            let dx = -Ld[0], dy = -Ld[1];
            if (sun) { dx = sun[0] - i; dy = sun[1] - j; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m; }
            const si = Math.min(gw - 1, Math.max(0, Math.round(i + dx * off))), sj = Math.min(gh - 1, Math.max(0, Math.round(j + dy * off)));
            const si2 = Math.min(gw - 1, Math.max(0, Math.round(i + dx * off * 2.5))), sj2 = Math.min(gh - 1, Math.max(0, Math.round(j + dy * off * 2.5)));
            const edge = clamp(d - D[sj * gw + si]) * 0.65 + clamp(d - D[sj2 * gw + si2]) * 0.35;
            const below = clamp(D[Math.min(gh - 1, j + Math.round(off * 0.8)) * gw + i] - 0) ;
            const thick = clamp(V[k] / (o.thick || 0.22));
            let b = amb + edge * edgeK - thick * thickK * 0.5 + (1 - j / gh) * topK - (1 - below) * (o.baseK ?? 0.18) + (r() - 0.5) * gr;
            b = clamp(b);
            const lo = b < 0.5, u = lo ? b / 0.5 : (b - 0.5) / 0.5, A = lo ? S : B, Z = lo ? B : L;
            P[k * 4] = A[0] + (Z[0] - A[0]) * u; P[k * 4 + 1] = A[1] + (Z[1] - A[1]) * u; P[k * 4 + 2] = A[2] + (Z[2] - A[2]) * u; P[k * 4 + 3] = 255 * d * al;
        }
        cx.putImageData(id, 0, 0);
        x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h);
        if (o.wash !== 0) P4.texAtop(x, 'wash', o.wash ?? 0.35, 'soft-light', 1.4);
    });
};
// a stratus band: long soft streaks across the sky (haze, smoke, dust)
W4.streaks = function (key, w, h, seed, c, a = 0.5) {
    return W4.cache('st' + key, w, h, (x) => {
        const r = rngFrom(seed);
        for (let i = 0; i < 26; i++) {
            const yy = h * (0.1 + r() * 0.8), ww = w * (0.25 + r() * 0.6), xx = r() * w - ww * 0.3, hh = 6 + r() * 22;
            x.fillStyle = rg(x, xx + ww / 2, yy, 0, ww / 2, [[0, col(c, a * (0.4 + r() * 0.6))], [1, col(c, 0)]]);
            x.save(); x.translate(xx + ww / 2, yy); x.scale(1, hh / (ww / 2)); x.beginPath(); x.arc(0, 0, ww / 2, 0, TAU); x.fill(); x.restore();
        }
    });
};
// vultures circling high in the haze (an omen; nothing graphic): t-driven glide, fingered wing tips
W4.vulture = function (ctx, x, y, s, t, seed, c = '#2a2024') {
    const ph = t * 0.9 + seed, flap = Math.max(0, Math.sin(t * 5 + seed * 3)) ** 8 * 0.4;
    const bank = Math.sin(ph) * 0.35;
    ctx.save(); ctx.translate(x + Math.cos(ph) * 60 * s, y + Math.sin(ph) * 16 * s); ctx.scale(s * Math.cos(bank * 0.6), s); ctx.rotate(bank * 0.2);
    ctx.fillStyle = c; ctx.beginPath();
    const up = -10 - flap * 30;
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(-30, up - 6, -70, up + 4);
    for (let k = 0; k < 5; k++) { ctx.lineTo(-74 - k * 3, up + 8 + k * 4); ctx.lineTo(-66 - k * 2, up + 10 + k * 4); }
    ctx.quadraticCurveTo(-34, 8, -8, 8); ctx.lineTo(-4, 16); ctx.lineTo(4, 16); ctx.lineTo(8, 8);
    ctx.quadraticCurveTo(34, 8, 66, up + 26); for (let k = 4; k >= 0; k--) { ctx.lineTo(66 + k * 2, up + 10 + k * 4); ctx.lineTo(74 + k * 3, up + 8 + k * 4); }
    ctx.lineTo(70, up + 4); ctx.quadraticCurveTo(30, up - 6, 0, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -2, 5, 0, TAU); ctx.fill();
    ctx.restore();
};

// ---------------------------------------------------------------- palms
// A date palm: ringed trunk with a gentle S lean, a crown of 15 fronds (spine + leaflets), date clusters, wind sway.
// Painted live with materials (foreground) or into a cache (background). o: { wind, haze [colour, k], L (W4.light) }
W4.palm = function (ctx, x, y, s, seed, t, o = {}) {
    const r = rngFrom(seed * 31 + 7), Hh = 560 * (0.82 + r() * 0.36), lean = (r() - 0.5) * 0.5 + (o.lean || 0);
    const wind = o.wind || 0, sw = Math.sin(t * 1.1 + seed) * 0.03 * wind + wind * 0.04;
    const Lw = o.L || W4.light([-0.6, 0.8], 'rgba(255,226,170,0.35)', 'rgba(40,24,40,0.5)');
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const top = [Math.sin(lean + sw) * Hh * 0.55 + (r() - 0.5) * 40, -Hh];
    const bowK = (r() - 0.5) * 50, J = []; for (let i = 0; i <= 8; i++) { const u = i / 8, bow = Math.sin(u * Math.PI) * bowK; J.push([top[0] * u * u + bow, top[1] * u]); }
    const trunkC = o.trunk || '#8a6a4a';
    // trunk
    const tp = P4.limb(J, (u) => lerp(20, 13, u) + (u < 0.06 ? (0.06 - u) * 160 : 0), { n: 50 });
    P4.paint(ctx, [-120, -Hh - 40, 120 + Math.abs(top[0]), 30], [tp], trunkC, W4.look(Lw, { tex: 'wood', texA: 0.35, texS: 0.5, core: 0.7, coreBlur: 10, hi: 0.35 }), a => {
        a.strokeStyle = 'rgba(40,24,14,0.45)'; a.lineWidth = 2.2;
        for (let i = 1; i < 44; i++) { const u = i / 44, k = Math.min(J.length - 2, Math.floor(u * 8)), f = u * 8 - k, p = P4.v(J[k], J[k + 1], f), d = P4.nrm(P4.sub(J[k + 1], J[k])), n = P4.perp(d), wd = lerp(21, 14, u);
            a.beginPath(); a.moveTo(p[0] - n[0] * wd, p[1] - n[1] * wd); a.quadraticCurveTo(p[0] + d[0] * 5, p[1] + d[1] * 5, p[0] + n[0] * wd, p[1] + n[1] * wd); a.stroke(); }
    });
    // crown
    const cx = J[8][0], cy = J[8][1];
    const fronds = [];
    for (let i = 0; i < 15; i++) {
        const a0 = -Math.PI + (i + 0.5) / 15 * Math.PI * 1.0 + (r() - 0.5) * 0.25 + (i % 2 ? 0.12 : 0);
        const L = 190 * (0.75 + r() * 0.45) * (Math.abs(Math.cos(a0)) * 0.35 + 0.75);
        const droop = 0.9 + r() * 0.6, wv = wind * (0.15 + 0.12 * Math.sin(t * 2.1 + i * 1.7 + seed));
        fronds.push({ a0, L, droop, wv, side: Math.cos(a0) });
    }
    fronds.sort((p, q) => Math.abs(q.side) - Math.abs(p.side));
    const paths = [], spines = [];
    for (const f of fronds) {
        const d0 = [Math.cos(f.a0 + f.wv), Math.sin(f.a0 + f.wv)];
        const pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push([cx + d0[0] * f.L * u + f.wv * 60 * u * u, cy + d0[1] * f.L * u + f.droop * 90 * u * u]); }
        spines.push(pts);
        const P = new Path2D();
        for (let k = 1; k < 10; k++) {
            const p = pts[k], q = pts[k + 1], d = P4.nrm(P4.sub(q, p)), n = P4.perp(d), ll = 46 * Math.sin((k / 10) * Math.PI * 0.9 + 0.2) * (0.8 + 0.2 * Math.sin(k * 3.1 + f.a0 * 7));
            for (const sd of [-1, 1]) {
                const tip = P4.add(p, P4.add(P4.mul(n, sd * ll * 0.8), P4.mul(d, ll * 0.55 + 10)));
                const tip2 = [tip[0], tip[1] + ll * 0.35];
                P.moveTo(p[0], p[1]); P.quadraticCurveTo((p[0] + tip2[0]) / 2 + n[0] * sd * 6, (p[1] + tip2[1]) / 2 - 4, tip2[0], tip2[1]); P.lineTo(p[0] + d[0] * 8, p[1] + d[1] * 8); P.closePath();
            }
        }
        paths.push(P);
        paths.push(P4.limb(pts, u => lerp(4, 1.2, u), { n: 20 }));
    }
    // date clusters hanging under the crown
    const dates = [];
    for (let k = 0; k < 3; k++) { const dx = cx + (k - 1) * 26, dy = cy + 30 + k % 2 * 8; const P = new Path2D(); for (let j = 0; j < 14; j++) { const a = j * 2.4, rr = 4 + j * 1.4; P.moveTo(dx + Math.cos(a) * rr * 0.8 + 7, dy + j * 3.4); P.arc(dx + Math.cos(a) * rr * 0.8, dy + j * 3.4, 6.5, 0, TAU); } dates.push(P); }
    if (!o.noDates) P4.paint(ctx, [cx - 80, cy - 20, cx + 80, cy + 110], dates, o.dateC || '#b0581e', W4.look(Lw, { core: 0.6, coreBlur: 6, hi: 0.45, hiBlur: 3, inkW: 1 }));
    P4.paint(ctx, [cx - 330, cy - 260, cx + 330, cy + 280], paths, o.frond || '#5f7a3a', W4.look(Lw, { core: 0.65, coreBlur: 14, hi: 0.4, hiBlur: 6, inkW: 1, tex: 'linen', texA: 0.15, form: 0.8 }), a => {
        a.globalAlpha = 0.5; a.fillStyle = o.frondDry || '#a89a50'; for (let i = 0; i < 4; i++) a.fill(paths[i * 2]);
        a.globalAlpha = 1; a.strokeStyle = 'rgba(230,236,170,0.35)'; a.lineWidth = 1.6; for (const sp of spines) { a.beginPath(); P4.cr(a, sp, false, 0.5); a.stroke(); }
    });
    // the boss where the fronds meet
    P4.paint(ctx, [cx - 50, cy - 40, cx + 50, cy + 50], [P4.path([[cx - 22, cy + 6], [cx - 12, cy - 16], [cx + 12, cy - 16], [cx + 22, cy + 6], [cx + 8, cy + 26], [cx - 8, cy + 26]])], '#6a5232', W4.look(Lw, { tex: 'wood', texA: 0.4 }));
    if (o.haze) { /* tinted by the caller's haze layer */ }
    ctx.restore();
};

// ---------------------------------------------------------------- mudbrick houses
W4.PLASTER = ['#dcc6a2', '#d0b48e', '#e4d2b0', '#cfa982', '#d9bc94', '#c9b08c', '#e0c8a0'];
// A house seen from the street: x, y = bottom-left of the front face on the ground; w, h = front face; o.side = width
// of the visible side face (+ to the right of the front, - to the left); o.door, o.win, o.awning, o.roof, o.frieze
W4.house = function (ctx, x, y, w, h, seed, Lw, o = {}) {
    const r = rngFrom(seed * 17 + 3), pc = o.plaster || W4.PLASTER[Math.floor(r() * W4.PLASTER.length)];
    const sd = o.side ?? 0, ph = o.parapet ?? 14 + r() * 10;
    const jit = (p, a = 2) => [p[0] + (r() - 0.5) * a, p[1] + (r() - 0.5) * a];
    const front = P4.path([[x, y], jit([x - 1, y - h * 0.5]), [x, y - h], jit([x + w * 0.5, y - h - 1.5], 1.5), [x + w, y - h], jit([x + w + 1, y - h * 0.5]), [x + w, y]], true, 0.08);
    const side = sd ? (sd > 0 ? P4.poly([[x + w, y], [x + w, y - h], [x + w + sd, y - h - Math.abs(sd) * 0.22], [x + w + sd, y - Math.abs(sd) * 0.12]]) : P4.poly([[x, y], [x, y - h], [x + sd, y - h - Math.abs(sd) * 0.22], [x + sd, y - Math.abs(sd) * 0.12]])) : null;
    const box = [x - Math.abs(sd) - 60, y - h - 140, x + w + Math.abs(sd) + 60, y + 20];
    const M = P4.mat(ctx, box, { key: 'wh' }), mx = M.x;
    mx.fillStyle = pc; mx.fill(front); if (side) mx.fill(side);
    // the parapet and the coping (slightly wider, rounded)
    const cop = P4.path([[x - 4, y - h + 2], [x - 5, y - h - ph], [x + w * 0.3, y - h - ph - 2], [x + w + 5, y - h - ph], [x + w + 4, y - h + 2]], true, 0.1);
    mx.fill(cop);
    M.atop(a => {
        // plaster texture and stains; the mud dado; bricks where the plaster has fallen
        P4.texAtop(a, 'plaster', 0.5, 'overlay', 0.7, x, y);
        a.fillStyle = lg(a, 0, y - h * 0.3, 0, y, [[0, 'rgba(110,70,40,0)'], [0.55, 'rgba(110,70,40,0.22)'], [1, 'rgba(90,56,32,0.42)']]); a.fillRect(x - 200, y - h * 0.3, w + 400, h * 0.3);
        for (let i = 0; i < (o.bare ?? 3); i++) {
            const bx = x + 20 + r() * (w - 80), by = y - 30 - r() * (h - 70), bw = 30 + r() * 50, bh = 20 + r() * 34;
            a.save(); a.beginPath(); P4.cr(a, BEAST.blob ? BEAST.blob(r, bx, by, 1, bw, bh, 9) : [[bx - bw, by], [bx, by - bh], [bx + bw, by], [bx, by + bh]], true, 0.5); a.clip();
            a.fillStyle = '#9a6a44'; a.fillRect(bx - bw - 4, by - bh - 4, bw * 2 + 8, bh * 2 + 8);
            a.strokeStyle = 'rgba(60,34,20,0.55)'; a.lineWidth = 1.5;
            for (let yy = by - bh; yy < by + bh; yy += 11) { a.beginPath(); a.moveTo(bx - bw, yy); a.lineTo(bx + bw, yy); a.stroke(); for (let xx = bx - bw + ((yy / 11) % 2) * 12; xx < bx + bw; xx += 24) { a.beginPath(); a.moveTo(xx, yy); a.lineTo(xx, yy + 11); a.stroke(); } }
            a.restore();
            a.strokeStyle = col(pc, 0.9); a.lineWidth = 2; a.beginPath(); P4.cr(a, BEAST.blob(r, bx, by, 1, bw, bh, 9), true, 0.5); a.stroke();
        }
        // grime streaks under the parapet and the beam ends
        for (let i = 0; i < 9; i++) { const sx = x + r() * w, L = 20 + r() * h * 0.4; a.fillStyle = lg(a, 0, y - h, 0, y - h + L, [[0, 'rgba(70,46,30,0.22)'], [1, 'rgba(70,46,30,0)']]); a.fillRect(sx, y - h, 3 + r() * 6, L); }
        // side face in shadow, coping band
        if (side) { a.fillStyle = 'rgba(60,36,44,0.38)'; a.fill(side); }
        a.fillStyle = 'rgba(255,246,226,0.3)'; a.fillRect(x - 6, y - h - ph, w + 12, 4);
        a.fillStyle = 'rgba(60,36,30,0.25)'; a.fillRect(x - 6, y - h - 1, w + 12, 5);
        // a painted frieze (the better houses): blocks of red, blue and yellow ochre under the parapet
        if (o.frieze) { const fy = y - h + 10; for (let xx = x + 6, i = 0; xx < x + w - 12; xx += 16, i++) { a.fillStyle = ['#b0402c', '#2f5a8a', '#d0a040', '#e8dcc0'][i % 4]; a.fillRect(xx, fy, 12, 12); } a.fillStyle = 'rgba(40,24,16,0.5)'; a.fillRect(x + 4, fy - 3, w - 8, 2); a.fillRect(x + 4, fy + 14, w - 8, 2); }
    });
    M.end(W4.look(Lw, { form: 0.35, core: 0.35, coreBlur: 30, occ: 0.3, hi: 0.18, tex: null }));
    // palm-log beam ends under the parapet
    if (o.beams !== false) {
        const by = y - h + 14 + (o.frieze ? 18 : 0), n = Math.max(3, Math.floor(w / 46));
        for (let i = 0; i < n; i++) {
            const bx = x + (i + 0.5) / n * w; ctx.save();
            ctx.fillStyle = '#5a3e26'; ctx.beginPath(); ctx.ellipse(bx, by, 8, 7.5, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = '#8a6a48'; ctx.beginPath(); ctx.ellipse(bx - 1, by - 1, 5.5, 5, 0, 0, TAU); ctx.fill();
            ctx.strokeStyle = 'rgba(40,24,14,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(bx - 1, by - 1, 3, 0, TAU); ctx.stroke();
            ctx.fillStyle = lg(ctx, 0, by + 6, 0, by + 40, [[0, 'rgba(50,30,20,0.25)'], [1, 'rgba(50,30,20,0)']]); ctx.fillRect(bx - 4, by + 6, 8, 34);
            ctx.restore();
        }
    }
    // door: a dark opening, a wooden frame and lintel, a step, sometimes a half-rolled reed mat
    if (o.door !== false) {
        const dw = o.dw || 58 + r() * 14, dh = o.dh || Math.min(h * 0.62, 128 + r() * 14), dx = o.dx ?? x + w * (0.25 + r() * 0.45) - dw / 2;
        const inner = o.doorIn || 'rgba(26,14,12,0.94)';
        ctx.save();
        ctx.fillStyle = inner; ctx.fillRect(dx, y - dh, dw, dh);
        ctx.fillStyle = lg(ctx, dx, 0, dx + dw, 0, [[0, 'rgba(0,0,0,0.5)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.3)']]); ctx.fillRect(dx, y - dh, dw, dh);
        if (o.doorLight) { ctx.fillStyle = o.doorLight; ctx.fillRect(dx + dw * 0.15, y - dh * 0.9, dw * 0.5, dh * 0.9); }
        P4.paint(ctx, [dx - 30, y - dh - 40, dx + dw + 30, y + 14], [P4.poly([[dx - 8, y], [dx - 8, y - dh - 4], [dx + dw + 8, y - dh - 4], [dx + dw + 8, y], [dx + dw, y], [dx + dw, y - dh], [dx, y - dh], [dx, y]]), P4.poly([[dx - 16, y - dh - 4], [dx - 14, y - dh - 18], [dx + dw + 14, y - dh - 18], [dx + dw + 16, y - dh - 4]]), P4.poly([[dx - 14, y + 2], [dx - 12, y - 7], [dx + dw + 12, y - 7], [dx + dw + 14, y + 2]])],
            o.frame || '#7a5434', W4.look(Lw, { tex: 'wood', texA: 0.45, texS: 0.5, core: 0.5, coreBlur: 6, hi: 0.3, hiBlur: 3 }));
        if (o.mat) { P4.paint(ctx, [dx - 10, y - dh - 10, dx + dw + 10, y - dh + 60], [P4.path([[dx + 2, y - dh + 2], [dx + dw - 2, y - dh + 2], [dx + dw - 2, y - dh + 30], [dx + dw * 0.5, y - dh + 36], [dx + 2, y - dh + 30]], true, 0.3)], '#b89a5c', W4.look(Lw, { tex: 'linen', texA: 0.5, core: 0.4, coreBlur: 6 }), a => { a.strokeStyle = 'rgba(90,64,30,0.6)'; a.lineWidth = 1; for (let xx = dx + 4; xx < dx + dw; xx += 4) { a.beginPath(); a.moveTo(xx, y - dh); a.lineTo(xx, y - dh + 36); a.stroke(); } }); }
        ctx.restore();
    }
    // high windows with wooden grilles
    const nw = o.win ?? (w > 200 ? 2 : 1);
    for (let i = 0; i < nw; i++) {
        const ww = 26 + r() * 10, wh = 20 + r() * 8, wx = x + w * (i + 0.5) / nw - ww / 2 + (r() - 0.5) * 30, wy = y - h + 40 + (o.frieze ? 18 : 0) + r() * 16;
        ctx.save(); ctx.fillStyle = 'rgba(30,18,14,0.92)'; ctx.fillRect(wx, wy, ww, wh);
        if (o.winLight) { ctx.fillStyle = o.winLight; ctx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4); }
        ctx.fillStyle = '#6a4a2e'; for (let k = 1; k < 4; k++) ctx.fillRect(wx + ww * k / 4 - 1.5, wy, 3, wh);
        ctx.fillRect(wx - 3, wy - 3, ww + 6, 3); ctx.fillRect(wx - 3, wy + wh, ww + 6, 4);
        ctx.restore();
    }
    // awning on two poles with its cast shadow
    if (o.awning) {
        const ax = o.awning.x ?? x + w * 0.2, aw = o.awning.w ?? w * 0.55, ay = y - (o.awning.h ?? h * 0.62), dep = o.awning.d ?? 26, c = o.awning.c || '#e8dcc0';
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(80,56,60,0.45)'; ctx.beginPath(); ctx.moveTo(ax, ay + 4); ctx.lineTo(ax + aw, ay + 4); ctx.lineTo(ax + aw + Lw.L[0] * 40, ay + 60); ctx.lineTo(ax + Lw.L[0] * 40, ay + 60); ctx.fill(); ctx.restore();
        P4.paint(ctx, [ax - 20, ay - 20, ax + aw + 20, y + 10], [P4.poly([[ax + 4, ay + dep], [ax + 8, ay + dep], [ax + 8, y], [ax + 4, y]]), P4.poly([[ax + aw - 8, ay + dep], [ax + aw - 4, ay + dep], [ax + aw - 4, y], [ax + aw - 8, y]])], '#6a4a2c', W4.look(Lw, { tex: 'wood', texA: 0.4, inkW: 0.9 }));
        P4.paint(ctx, [ax - 20, ay - 20, ax + aw + 20, ay + dep + 30], [P4.path([[ax, ay], [ax + aw, ay], [ax + aw + 4, ay + dep], [ax + aw * 0.75, ay + dep + 6], [ax + aw * 0.5, ay + dep], [ax + aw * 0.25, ay + dep + 6], [ax - 4, ay + dep]], true, 0.4)], c, W4.look(Lw, { tex: 'linen', texA: 0.4, core: 0.4, coreBlur: 8, hi: 0.4 }), a => { if (o.awning.stripe) { a.fillStyle = o.awning.stripe; for (let xx = ax; xx < ax + aw; xx += 26) a.fillRect(xx, ay, 10, dep + 8); } });
    }
    // rooftop life
    if (o.roof) for (const it of o.roof) W4.roofItem(ctx, x + it[1] * w, y - h - ph, it[0], Lw, seed + it[1] * 10);
};
W4.roofItem = function (ctx, x, y, kind, Lw, seed) {
    const r = rngFrom(seed * 5 + 1);
    if (kind === 'jar') W4.jar(ctx, x, y, 0.55 + r() * 0.2, Lw, { c: ['#b8683c', '#a85a30', '#c88a58'][Math.floor(r() * 3)] });
    else if (kind === 'malqaf') {   // a reed wind-catcher
        P4.paint(ctx, [x - 40, y - 90, x + 40, y + 4], [P4.poly([[x - 26, y], [x - 26, y - 64], [x - 18, y - 76], [x + 26, y - 76], [x + 26, y]])], '#c8a870', W4.look(Lw, { tex: 'linen', texA: 0.5, core: 0.5 }), a => { a.strokeStyle = 'rgba(90,64,30,0.5)'; a.lineWidth = 1.2; for (let xx = x - 24; xx < x + 26; xx += 5) { a.beginPath(); a.moveTo(xx, y); a.lineTo(xx, y - 76); a.stroke(); } a.fillStyle = 'rgba(30,18,12,0.85)'; a.fillRect(x - 16, y - 70, 32, 18); });
    } else if (kind === 'rug') {
        P4.paint(ctx, [x - 60, y - 10, x + 60, y + 70], [P4.path([[x - 44, y - 2], [x + 44, y - 2], [x + 40, y + 52], [x + 10, y + 58], [x - 20, y + 54], [x - 42, y + 50]], true, 0.4)], ['#a0402a', '#2f5a7a', '#c08a2c'][Math.floor(r() * 3)], W4.look(Lw, { tex: 'linen', texA: 0.5 }), a => { a.fillStyle = 'rgba(240,226,196,0.7)'; for (let k = 0; k < 3; k++) a.fillRect(x - 44, y + 8 + k * 16, 88, 3); });
    } else if (kind === 'basket') W4.basket(ctx, x, y, 0.6, Lw, seed);
    else if (kind === 'sheaf') {
        P4.paint(ctx, [x - 40, y - 70, x + 40, y + 4], [P4.path([[x - 20, y], [x - 14, y - 50], [x - 24, y - 66], [x + 22, y - 66], [x + 14, y - 50], [x + 20, y]], true, 0.4)], '#d0b060', W4.look(Lw, { tex: 'linen', texA: 0.6 }), a => { a.strokeStyle = 'rgba(120,90,30,0.5)'; a.lineWidth = 1; for (let k = -18; k < 20; k += 3) { a.beginPath(); a.moveTo(x + k, y); a.lineTo(x + k * 1.2, y - 66); a.stroke(); } a.fillStyle = '#8a6a30'; a.fillRect(x - 16, y - 46, 32, 5); });
    }
};
// ---------------------------------------------------------------- small props
W4.jar = function (ctx, x, y, s, Lw, o = {}) {
    const c = o.c || '#b8683c';
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const body = P4.path([[-10, 0], [-26, -18], [-34, -52], [-30, -84], [-18, -100], [-14, -108], [-18, -114], [18, -114], [14, -108], [18, -100], [30, -84], [34, -52], [26, -18], [10, 0]], true, 0.45);
    P4.paint(ctx, [-60, -130, 60, 10], [body], c, W4.look(Lw, { tex: 'plaster', texA: 0.4, core: 0.75, coreBlur: 14, hi: 0.45, hiBlur: 6 }), a => {
        a.strokeStyle = 'rgba(60,30,16,0.35)'; a.lineWidth = 2; a.beginPath(); a.moveTo(-30, -78); a.quadraticCurveTo(0, -72, 30, -78); a.stroke();
        if (o.band) { a.strokeStyle = o.band; a.lineWidth = 4; a.beginPath(); a.moveTo(-33, -60); a.quadraticCurveTo(0, -54, 33, -60); a.stroke(); }
        a.fillStyle = 'rgba(30,14,8,0.85)'; a.beginPath(); a.ellipse(0, -113, 16, 3.5, 0, 0, TAU); a.fill();
    });
    if (o.shadow !== false) P4.contact(ctx, 0, 0, 40, 9, 0.45);
    ctx.restore();
};
W4.basket = function (ctx, x, y, s, Lw, seed = 1, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const body = P4.path([[-40, -4], [-46, -46], [-44, -54], [44, -54], [46, -46], [40, -4], [30, 0], [-30, 0]], true, 0.4);
    P4.paint(ctx, [-70, -80, 70, 10], [body], o.c || '#b8904c', W4.look(Lw, { tex: 'linen', texA: 0.55, texS: 0.6, core: 0.6, coreBlur: 12 }), a => {
        a.strokeStyle = 'rgba(100,70,30,0.55)'; a.lineWidth = 1.6;
        for (let yy = -50; yy < 0; yy += 7) { a.beginPath(); a.moveTo(-46, yy); a.quadraticCurveTo(0, yy + 4, 46, yy); a.stroke(); }
        for (let xx = -40; xx <= 40; xx += 10) { a.beginPath(); a.moveTo(xx, -54); a.lineTo(xx * 0.9, 0); a.stroke(); }
        a.fillStyle = 'rgba(40,24,12,0.55)'; a.beginPath(); a.ellipse(0, -54, 44, 7, 0, 0, TAU); a.fill();
        if (o.fill) { a.fillStyle = o.fill; a.beginPath(); a.ellipse(0, -56, 40, 9, 0, Math.PI, TAU); a.fill(); }
    });
    if (o.shadow !== false) P4.contact(ctx, 0, 0, 54, 10, 0.4);
    ctx.restore();
};
// a stone water trough (side view, slight top view): rim, water with sky reflection, chips
W4.trough = function (ctx, x, y, w, s, Lw, t = 0, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const h = 60, top = 22;
    P4.contact(ctx, w / 2, 2, w * 0.62, 14, 0.5);
    const body = P4.path([[0, 0], [-4, -h], [w + 4, -h], [w, 0]], true, 0.06), rim = P4.path([[-6, -h], [6, -h - top], [w - 6, -h - top], [w + 6, -h]], true, 0.06);
    P4.paint(ctx, [-40, -h - top - 30, w + 40, 20], [body, rim], o.c || '#a69a86', W4.look(Lw, { tex: 'plaster', texA: 0.6, texS: 0.5, core: 0.5, coreBlur: 16, hi: 0.4 }), a => {
        a.fillStyle = 'rgba(40,30,30,0.3)'; a.fillRect(-10, -h, w + 20, h);
        a.fillStyle = 'rgba(255,250,236,0.25)'; a.fill(rim);
        // the water inside the rim
        a.save(); a.beginPath(); a.moveTo(12, -h - 4); a.lineTo(18, -h - top + 6); a.lineTo(w - 18, -h - top + 6); a.lineTo(w - 12, -h - 4); a.closePath(); a.clip();
        a.fillStyle = lg(a, 0, -h - top, 0, -h, [[0, o.water || '#8aa0a0'], [1, '#4a5a5a']]); a.fillRect(0, -h - top, w, top);
        a.strokeStyle = 'rgba(255,255,255,0.35)'; a.lineWidth = 1.5; for (let k = 0; k < 4; k++) { const yy = -h - top + 9 + k * 3.5 + Math.sin(t * 2 + k) * 0.8; a.beginPath(); a.moveTo(30 + k * 20, yy); a.lineTo(80 + k * 30, yy); a.stroke(); }
        a.restore();
        a.strokeStyle = 'rgba(60,44,36,0.5)'; a.lineWidth = 1.4; a.beginPath(); a.moveTo(w * 0.3, -h); a.lineTo(w * 0.33, -h * 0.6); a.lineTo(w * 0.31, -h * 0.3); a.stroke();
    });
    ctx.restore();
};
// a staff (shepherd's crook-topped stick): from a to b, a hook at a
W4.staff = function (ctx, a, b, Lw, s = 1, o = {}) {
    const d = P4.nrm(P4.sub(b, a)), n = P4.perp(d), L = P4.len(P4.sub(b, a));
    const pts = [P4.add(a, P4.add(P4.mul(n, 14 * s), P4.mul(d, 12 * s))), P4.add(a, P4.mul(n, 12 * s)), P4.add(a, P4.mul(d, -6 * s)), a, P4.v(a, b, 0.5), b];
    const path = o.crook ? P4.limb(pts.slice(1), () => 4.2 * s, { n: 40 }) : P4.limb([a, b], () => 4.2 * s, { n: 10 });
    P4.paint(ctx, [Math.min(a[0], b[0]) - 40, Math.min(a[1], b[1]) - 40, Math.max(a[0], b[0]) + 40, Math.max(a[1], b[1]) + 40], [path], o.c || '#6a4a2a', W4.look(Lw, { tex: 'wood', texA: 0.4, core: 0.6, coreBlur: 4, hi: 0.5, hiBlur: 2, inkW: 1 }));
};
// an ox yoke lying on the ground: a heavy curved beam with two neck bows of bent wood, a rope lashing in the middle
W4.yoke = function (ctx, x, y, s, ang, Lw) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    P4.contact(ctx, 0, 6, 300, 16, 0.45);
    const beam = P4.limb([[-290, -10], [-150, -26], [0, -32], [150, -26], [290, -10]], u => 15 - 4 * Math.abs(u - 0.5), { n: 40 });
    const bow = cx => P4.limb(Array.from({ length: 13 }, (_, k) => { const a = Math.PI * k / 12; return [cx - Math.cos(a) * 46, -22 + Math.sin(a) * 52]; }), () => 6, { n: 40 });
    P4.paint(ctx, [-330, -80, 330, 60], [bow(-150), bow(150)], '#7a5836', W4.look(Lw, { tex: 'wood', texA: 0.45, core: 0.55, coreBlur: 4, hi: 0.4, hiBlur: 2, inkW: 1 }));
    P4.paint(ctx, [-330, -80, 330, 60], [beam], '#8a643c', W4.look(Lw, { tex: 'wood', texA: 0.55, texS: 0.7, core: 0.6, coreBlur: 6, hi: 0.5, hiBlur: 3, inkW: 1.1 }), a => {
        a.strokeStyle = 'rgba(214,190,140,0.9)'; a.lineWidth = 3.5; for (let k = 0; k < 6; k++) { a.beginPath(); a.moveTo(-18 + k * 7, -50); a.lineTo(-24 + k * 7, -12); a.stroke(); }
        a.strokeStyle = 'rgba(70,50,30,0.5)'; a.lineWidth = 1; for (let k = 0; k < 6; k++) { a.beginPath(); a.moveTo(-15 + k * 7, -50); a.lineTo(-21 + k * 7, -12); a.stroke(); }
    });
    ctx.restore();
};
// fodder sheaves: bundles of cut clover / straw tied at the waist, leaning in a pile
W4.sheaves = function (ctx, x, y, s, n, Lw, seed) {
    const r = rngFrom(seed); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    P4.contact(ctx, 0, 4, 60 + n * 46, 18, 0.5);
    for (let i = 0; i < n; i++) {
        const bx = (i - (n - 1) / 2) * 70 + (r() - 0.5) * 20, lean = (r() - 0.5) * 0.5 + (i - (n - 1) / 2) * 0.12, h = 150 + r() * 50;
        ctx.save(); ctx.translate(bx, 0); ctx.rotate(lean);
        const sh = P4.path([[-30, 0], [-20, -h * 0.45], [-58, -h * 0.78], [-50, -h * 0.95], [-14, -h - 14], [22, -h - 8], [56, -h * 0.86], [52, -h * 0.7], [20, -h * 0.45], [30, 0]], true, 0.55);
        P4.paint(ctx, [-70, -h - 50, 70, 20], [sh], i % 2 ? '#c8a860' : '#b89a50', W4.look(Lw, { core: 0.55, coreBlur: 10, hi: 0.4, inkW: 1 }), a => {
            a.strokeStyle = 'rgba(110,80,30,0.55)'; a.lineWidth = 1.4; const rr = rngFrom(seed + i * 7);
            for (let k = 0; k < 26; k++) { const u = rr() * 2 - 1; a.beginPath(); a.moveTo(u * 30, 0); a.quadraticCurveTo(u * 14, -h * 0.45, u * 40 * (0.6 + rr() * 0.5), -h - 10 * rr()); a.stroke(); }
            a.strokeStyle = 'rgba(255,240,190,0.55)'; for (let k = 0; k < 12; k++) { const u = rr() * 2 - 1; a.beginPath(); a.moveTo(u * 28, -4); a.quadraticCurveTo(u * 12, -h * 0.45, u * 36, -h + 6); a.stroke(); }
            a.fillStyle = '#8a6a34'; a.fillRect(-26, -h * 0.47, 52, 9); a.fillStyle = 'rgba(255,230,170,0.4)'; a.fillRect(-26, -h * 0.47, 52, 2);
        });
        ctx.restore();
    }
    ctx.restore();
};
// a temple pylon: two battered towers with torus edges and a cavetto cornice, the gate between, flagpole recesses,
// incised reliefs (a king smiting, rows of offering bearers), painted cornice bands. x = centre, y = base.
W4.pylon = function (ctx, x, y, s, Lw, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const Hh = 420, bw = 300, tw = 250, gap = 70, c = o.c || '#d6bc94';
    const tower = sx => P4.path([[sx * gap, 0], [sx * gap, -Hh], [sx * (gap + tw), -Hh], [sx * (gap + bw), 0]], true, 0);
    const gate = P4.path([[-gap - 4, 0], [-gap + 6, -Hh * 0.72], [gap - 6, -Hh * 0.72], [gap + 4, 0]], true, 0);
    const look = W4.look(Lw, { tex: 'plaster', texA: 0.5, texS: 0.8, core: 0.35, coreBlur: 30, occ: 0.2, hi: 0.2, inkW: 1.1 });
    P4.contact(ctx, 0, 0, bw + gap + 40, 16, 0.4);
    P4.paint(ctx, [-gap - bw - 40, -Hh - 80, gap + bw + 40, 20], [gate], o.gate || '#ccb088', look, a => {
        a.fillStyle = 'rgba(30,18,14,0.92)'; a.fillRect(-34, -Hh * 0.5, 68, Hh * 0.5);
        a.fillStyle = 'rgba(120,90,60,0.6)'; a.fillRect(-gap, -Hh * 0.72, gap * 2, 22);
        a.fillStyle = '#2e5a8a'; a.fillRect(-gap + 6, -Hh * 0.72 + 6, gap * 2 - 12, 5); a.fillStyle = '#a8462e'; a.fillRect(-gap + 6, -Hh * 0.72 + 13, gap * 2 - 12, 4);
        // winged sun disc over the door
        a.fillStyle = 'rgba(200,150,60,0.85)'; a.beginPath(); a.arc(0, -Hh * 0.56, 9, 0, TAU); a.fill();
        a.strokeStyle = 'rgba(90,70,50,0.6)'; a.lineWidth = 2; a.beginPath(); a.moveTo(-40, -Hh * 0.56); a.quadraticCurveTo(-20, -Hh * 0.58, -9, -Hh * 0.56); a.moveTo(40, -Hh * 0.56); a.quadraticCurveTo(20, -Hh * 0.58, 9, -Hh * 0.56); a.stroke();
    });
    for (const sx of [-1, 1]) {
        P4.paint(ctx, [-gap - bw - 40, -Hh - 80, gap + bw + 40, 20], [tower(sx)], c, look, a => {
            // cornice: the cavetto lip throws a band of shadow; the torus roll under it
            a.fillStyle = 'rgba(70,50,40,0.45)'; a.beginPath(); a.moveTo(sx * gap, -Hh + 34); a.lineTo(sx * (gap + tw + 2), -Hh + 34); a.lineTo(sx * (gap + tw + 4), -Hh + 52); a.lineTo(sx * gap, -Hh + 52); a.fill();
            a.fillStyle = '#2e5a8a'; a.fillRect(Math.min(sx * gap, sx * (gap + tw)), -Hh + 6, tw, 6); a.fillStyle = '#a8462e'; a.fillRect(Math.min(sx * gap, sx * (gap + tw)), -Hh + 16, tw, 5); a.fillStyle = '#c89838'; a.fillRect(Math.min(sx * gap, sx * (gap + tw)), -Hh + 25, tw, 4);
            // flagpole recesses (two deep slots)
            for (const u of [0.3, 0.7]) { const fx = sx * (gap + tw * u); a.fillStyle = 'rgba(60,40,30,0.5)'; a.fillRect(fx - 8, -Hh + 56, 16, Hh * 0.85); }
            // carved registers: framed panels with columns of small hieroglyph marks, a sunk relief band of figures
            a.strokeStyle = 'rgba(90,64,44,0.32)'; a.lineWidth = 1.6;
            const x0p = Math.min(sx * (gap + 18), sx * (gap + tw - 18)), x1p = Math.max(sx * (gap + 18), sx * (gap + tw - 18));
            for (const [ya, yb] of [[-Hh * 0.82, -Hh * 0.6], [-Hh * 0.56, -Hh * 0.3], [-Hh * 0.26, -30]]) {
                a.strokeRect(x0p, ya, x1p - x0p, yb - ya);
                const rr = rngFrom(Math.round(ya) + sx * 7);
                for (let cx2 = x0p + 10; cx2 < x1p - 6; cx2 += 13) for (let cy2 = ya + 8; cy2 < yb - 8; cy2 += 12 + rr() * 6) {
                    const kind = rr(); a.beginPath();
                    if (kind < 0.3) a.arc(cx2, cy2, 3, 0, TAU); else if (kind < 0.6) { a.moveTo(cx2 - 4, cy2); a.lineTo(cx2 + 4, cy2); } else if (kind < 0.8) { a.moveTo(cx2, cy2 - 4); a.lineTo(cx2, cy2 + 4); } else { a.moveTo(cx2 - 4, cy2 + 3); a.lineTo(cx2, cy2 - 4); a.lineTo(cx2 + 4, cy2 + 3); }
                    a.stroke();
                }
            }
            a.strokeStyle = 'rgba(255,240,210,0.25)'; a.lineWidth = 1; a.strokeRect(Math.min(sx * (gap + 14), sx * (gap + tw - 14)), -Hh * 0.62, tw - 28, Hh * 0.5);
        });
        // the torus roll down the outer edge
        ctx.save(); ctx.strokeStyle = 'rgba(255,236,200,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx * (gap + bw - 3), -2); ctx.lineTo(sx * (gap + tw - 3), -Hh + 52); ctx.stroke(); ctx.restore();
    }
    ctx.restore();
};
// a flag on a pole that whips in the wind (cloth strip with travelling waves); a,b pole base and top (screen)
W4.flag = function (ctx, base, top, len, wdt, t, wind, c, seed) {
    ctx.save(); ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(base[0], base[1]); ctx.lineTo(top[0], top[1]); ctx.stroke();
    const N = 16, U = [], D = [];
    for (let i = 0; i <= N; i++) {
        const u = i / N, wv = Math.sin(u * 7 - t * 14 + seed) * 10 * u * wind + Math.sin(u * 13 - t * 23 + seed * 2) * 4 * u;
        const x = top[0] + u * len * wind, y = top[1] + 6 + u * len * (1 - wind) * 0.9 + wv + u * u * 10 * (1 - wind);
        U.push([x, y]); D.push([x, y + wdt * (1 - u * 0.4)]);
    }
    ctx.fillStyle = c; ctx.beginPath(); U.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); for (let i = N; i >= 0; i--) ctx.lineTo(D[i][0], D[i][1]); ctx.closePath(); ctx.fill();
    ctx.globalCompositeOperation = 'source-atop'; ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3; for (let i = 2; i < N; i += 3) { ctx.beginPath(); ctx.moveTo(U[i][0], U[i][1]); ctx.lineTo(D[i][0], D[i][1]); ctx.stroke(); }
    ctx.restore();
};
// straw and chaff scattered on the ground (seeded strokes in a band)
W4.straw = function (ctx, x0, y0, x1, y1, n, seed, c = 'rgba(214,180,110,0.8)') {
    const r = rngFrom(seed); ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), L = 8 + r() * 22 * (0.5 + (y - y0) / (y1 - y0 + 1)), a = (r() - 0.5) * 1.2;
        ctx.strokeStyle = r() < 0.3 ? 'rgba(150,110,60,0.7)' : c; ctx.lineWidth = 1 + r() * 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L * 0.3); ctx.stroke(); }
    ctx.restore();
};
// dry grass tufts
W4.tufts = function (ctx, x0, y0, x1, y1, n, seed, c = '#8a7a40', t = 0, wind = 0) {
    const r = rngFrom(seed); ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), k = 0.5 + (y - y0) / (y1 - y0 + 1) * 1.2, m = 5 + Math.floor(r() * 6);
        for (let j = 0; j < m; j++) { const a = -Math.PI / 2 + (j / m - 0.5) * 1.4 + Math.sin(t * 2 + x * 0.05) * 0.1 * wind, L = (14 + r() * 20) * k;
            ctx.strokeStyle = j % 3 ? c : '#b8a060'; ctx.lineWidth = 1.4 * k; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * L * 0.5, y + Math.sin(a) * L * 0.5, x + Math.cos(a + 0.3) * L, y + Math.sin(a) * L); ctx.stroke(); } }
    ctx.restore();
};
// ---------------------------------------------------------------- the farm
// beehive granaries: whitewashed domes on a mud platform with a ladder; hatches near the top
W4.granaries = function (ctx, x, y, s, n, Lw, seed) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const r = rngFrom(seed), w = n * 110 + 30;
    P4.paint(ctx, [-30, -80, w + 30, 10], [P4.path([[-10, 0], [-6, -50], [w + 6, -52], [w + 10, 0]], true, 0.1)], '#b8946a', W4.look(Lw, { tex: 'plaster', texA: 0.5, core: 0.4 }));
    for (let i = 0; i < n; i++) {
        const cx = 70 + i * 110, hh = 170 + r() * 30, R = 52;
        const dome = P4.path([[cx - R, -48], [cx - R + 2, -hh * 0.5], [cx - R * 0.55, -hh * 0.88], [cx, -hh], [cx + R * 0.55, -hh * 0.88], [cx + R - 2, -hh * 0.5], [cx + R, -48]], true, 0.5);
        P4.paint(ctx, [cx - 90, -hh - 40, cx + 90, -30], [dome], ['#d8c4a2', '#ccb48e', '#dccaa8'][i % 3], W4.look(Lw, { tex: 'plaster', texA: 0.5, core: 0.75, coreBlur: 26, hi: 0.4 }), a => {
            a.fillStyle = 'rgba(30,18,14,0.85)'; a.beginPath(); a.moveTo(cx - 2, -hh * 0.86); a.lineTo(cx + 18, -hh * 0.86); a.lineTo(cx + 16, -hh * 0.74); a.lineTo(cx, -hh * 0.74); a.fill();
            a.fillStyle = '#7a5434'; a.fillRect(cx - 5, -hh * 0.88 - 3, 26, 4);
            a.strokeStyle = 'rgba(120,96,70,0.35)'; a.lineWidth = 1.4; for (let k = 0; k < 5; k++) { a.beginPath(); a.moveTo(cx - R, -60 - k * 24); a.quadraticCurveTo(cx, -52 - k * 24, cx + R, -60 - k * 24); a.stroke(); }
            a.fillStyle = 'rgba(120,90,60,0.25)'; a.fillRect(cx - R, -66, R * 2, 18);
        });
    }
    // a ladder against the platform
    P4.paint(ctx, [w - 60, -260, w + 40, 10], [P4.poly([[w - 30, 0], [w - 24, 0], [w + 6, -210], [w + 0, -210]]), P4.poly([[w - 4, 0], [w + 2, 0], [w + 30, -210], [w + 24, -210]]), ...[0, 1, 2, 3, 4, 5].map(k => P4.poly([[w - 26 + k * 4.4, -20 - k * 34], [w + 4 + k * 4.4, -20 - k * 34], [w + 4 + k * 4.4, -26 - k * 34], [w - 26 + k * 4.4, -26 - k * 34]]))], '#7a5a3a', W4.look(Lw, { tex: 'wood', texA: 0.4, inkW: 0.9 }));
    ctx.restore();
};
// a byre: mudbrick back wall, palm-trunk posts, a roof of palm logs and reed mats, fodder and a manger in the shade
W4.byre = function (ctx, x, y, w, h, Lw, seed, o = {}) {
    const r = rngFrom(seed);
    // back wall in deep shade
    P4.paint(ctx, [x - 20, y - h - 30, x + w + 20, y + 10], [P4.poly([[x, y], [x, y - h], [x + w, y - h], [x + w, y]])], '#a07a54', W4.look(Lw, { tex: 'plaster', texA: 0.5, core: 0.3, form: 0.2 }), a => {
        a.fillStyle = 'rgba(40,24,30,0.55)'; a.fillRect(x, y - h, w, h);
        a.fillStyle = lg(a, 0, y - h, 0, y - h + 70, [[0, 'rgba(20,10,12,0.6)'], [1, 'rgba(20,10,12,0)']]); a.fillRect(x, y - h, w, 70);
        // fodder heap and a manger
        a.fillStyle = '#9a8040'; a.beginPath(); a.moveTo(x + 20, y); a.quadraticCurveTo(x + w * 0.25, y - 70, x + w * 0.45, y); a.fill();
        a.strokeStyle = 'rgba(200,170,90,0.5)'; a.lineWidth = 1.2; for (let k = 0; k < 40; k++) { const px = x + 30 + r() * w * 0.4, py = y - r() * 50; a.beginPath(); a.moveTo(px, py); a.lineTo(px + (r() - 0.5) * 20, py - r() * 6); a.stroke(); }
        a.fillStyle = '#6a4e36'; a.fillRect(x + w * 0.55, y - 46, w * 0.35, 30); a.fillStyle = 'rgba(160,130,70,0.8)'; a.fillRect(x + w * 0.56, y - 52, w * 0.33, 8);
    });
    // roof: logs across, reed mats on top, ragged fringe
    const ry = y - h - 6;
    P4.paint(ctx, [x - 60, ry - 50, x + w + 60, ry + 40], [P4.path([[x - 40, ry + 14], [x - 44, ry - 10], [x + w * 0.5, ry - 22], [x + w + 44, ry - 10], [x + w + 40, ry + 14], [x + w * 0.7, ry + 20], [x + w * 0.4, ry + 16], [x + w * 0.1, ry + 22]], true, 0.3)], '#b89a60', W4.look(Lw, { tex: 'linen', texA: 0.55, texS: 0.6, core: 0.5, coreBlur: 10, hi: 0.35 }), a => {
        a.strokeStyle = 'rgba(110,80,40,0.5)'; a.lineWidth = 1.2; for (let xx = x - 40; xx < x + w + 40; xx += 6) { a.beginPath(); a.moveTo(xx, ry - 20); a.lineTo(xx + 2, ry + 22); a.stroke(); }
    });
    for (let i = 0; i < Math.floor(w / 60); i++) { const bx = x - 30 + i * 60 + 20; ctx.save(); ctx.fillStyle = '#5e4028'; ctx.beginPath(); ctx.ellipse(bx, ry + 20, 9, 7, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#8a6a48'; ctx.beginPath(); ctx.ellipse(bx - 1, ry + 19, 6, 4.5, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    // posts
    const posts = [];
    for (let i = 0; i < (o.posts || 3); i++) { const px = x + 10 + i * (w - 20) / ((o.posts || 3) - 1); posts.push(P4.limb([[px, y], [px + (r() - 0.5) * 6, y - h - 2]], u => lerp(10, 8, u), { n: 8 })); }
    P4.paint(ctx, [x - 30, y - h - 30, x + w + 30, y + 10], posts, '#7a5a3a', W4.look(Lw, { tex: 'wood', texA: 0.5, texS: 0.5, core: 0.6, coreBlur: 6 }), a => { a.strokeStyle = 'rgba(40,24,14,0.45)'; a.lineWidth = 1.4; for (let i = 0; i < 40; i++) { const py = y - r() * h; a.beginPath(); a.moveTo(x - 30, py); a.lineTo(x + w + 30, py + 2); a.stroke(); } });
};
// an enclosure wall with a rounded coping, cracks and patches; seen along a receding line
W4.wall = function (ctx, x0, y0, x1, y1, h0, h1, Lw, seed, o = {}) {
    const r = rngFrom(seed);
    const top = [], N = 12; for (let i = 0; i <= N; i++) { const u = i / N; top.push([lerp(x0, x1, u), lerp(y0 - h0, y1 - h1, u) + (r() - 0.5) * 2.5]); }
    const path = P4.path([[x0, y0], ...top.map((p, i) => [p[0], p[1] + (i === 0 || i === N ? 6 : 0)]), [x1, y1]], true, 0.2);
    P4.paint(ctx, [Math.min(x0, x1) - 30, Math.min(y0 - h0, y1 - h1) - 30, Math.max(x0, x1) + 30, Math.max(y0, y1) + 10], [path], o.c || '#c9a982', W4.look(Lw, { tex: 'plaster', texA: 0.55, texS: 0.7, core: 0.35, coreBlur: 20, hi: 0.3 }), a => {
        a.strokeStyle = 'rgba(255,246,226,0.4)'; a.lineWidth = 5; a.beginPath(); P4.cr(a, top.map(p => [p[0], p[1] + 3]), false, 0.4); a.stroke();
        a.strokeStyle = 'rgba(90,60,40,0.35)'; a.lineWidth = 3; a.beginPath(); P4.cr(a, top.map(p => [p[0], p[1] + 10]), false, 0.4); a.stroke();
        for (let i = 0; i < 5; i++) { const u = r(), p = [lerp(x0, x1, u), lerp(y0 - h0, y1 - h1, u) + 12]; a.strokeStyle = 'rgba(70,46,30,0.5)'; a.lineWidth = 1.3; a.beginPath(); a.moveTo(p[0], p[1]); a.lineTo(p[0] + 4, p[1] + 14); a.lineTo(p[0] - 2, p[1] + 26); a.lineTo(p[0] + 3, p[1] + 36); a.stroke(); }
        a.fillStyle = lg(a, 0, Math.min(y0, y1) - 40, 0, Math.max(y0, y1), [[0, 'rgba(100,64,40,0)'], [1, 'rgba(100,64,40,0.4)']]); a.fillRect(Math.min(x0, x1) - 10, Math.min(y0, y1) - 60, Math.abs(x1 - x0) + 20, 80);
    });
};
// ---------------------------------------------------------------- fields
// barley: rows of stalks with eared heads and awns; wind bends each stalk (phase travels across the field)
W4.barley = function (ctx, x0, x1, yb, h, n, seed, t, o = {}) {
    const r = rngFrom(seed), wind = o.wind ?? 0.5, c0 = o.c0 || '#c8b060', c1 = o.c1 || '#8a8a3a', burn = o.burn || null;
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
        const x = lerp(x0, x1, r()), hh = h * (0.75 + r() * 0.4), ph = x * 0.012 - t * 2.4 + r() * 0.6;
        const bendA = (Math.sin(ph) * 0.5 + 0.5) * wind * 0.35 + wind * 0.1 + (o.bend || 0);
        const tip = [x + Math.sin(bendA) * hh, yb - Math.cos(bendA) * hh], mid = [x + Math.sin(bendA) * hh * 0.35, yb - hh * 0.55];
        const ch = burn ? burn(x, yb) : 0;
        if (ch >= 1) { // burnt stubble
            ctx.strokeStyle = 'rgba(30,20,16,0.9)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, yb); ctx.lineTo(x + Math.sin(bendA) * hh * 0.2, yb - hh * 0.2); ctx.stroke(); continue;
        }
        ctx.strokeStyle = ch > 0 ? col(mix(c1, '#2a1a10', ch), 1) : (r() < 0.5 ? c1 : col(mix(c1, c0, 0.5))); ctx.lineWidth = 1.5 * (o.k || 1);
        ctx.beginPath(); ctx.moveTo(x, yb); ctx.quadraticCurveTo(mid[0], mid[1], tip[0], tip[1]); ctx.stroke();
        // the ear with awns
        const ea = Math.atan2(tip[1] - mid[1], tip[0] - mid[0]), eL = 16 * (o.k || 1);
        ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(ea);
        ctx.fillStyle = ch > 0 ? col(mix(c0, '#2a1a10', ch)) : c0; ctx.beginPath(); ctx.ellipse(eL * 0.5, 0, eL * 0.6, 3.6 * (o.k || 1), 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = ch > 0 ? 'rgba(60,40,20,0.5)' : 'rgba(240,220,150,0.7)'; ctx.lineWidth = 0.7; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(k * eL * 0.22, -2); ctx.lineTo(k * eL * 0.22 + eL * 0.9, -6 - k); ctx.stroke(); }
        ctx.restore();
    }
    ctx.restore();
};
// ---------------------------------------------------------------- ground
// a ground plane between the horizon (yh) and the bottom: colour ramp, packed-earth texture, hoof prints, pebbles
W4.ground = function (ctx, x, yh, w, y1, c0, c1, seed, o = {}) {
    ctx.save();
    ctx.fillStyle = lg(ctx, 0, yh, 0, y1, [[0, c0], [1, c1]]); ctx.fillRect(x, yh, w, y1 - yh);
    ctx.beginPath(); ctx.rect(x, yh, w, y1 - yh); ctx.clip();
    // texture rows: perspective (smaller near the horizon)
    for (let k = 0; k < 4; k++) { const ya = lerp(yh, y1, k / 4), yb = lerp(yh, y1, (k + 1) / 4); ctx.save(); ctx.beginPath(); ctx.rect(x, ya, w, yb - ya + 1); ctx.clip(); P4.texFill(ctx, null, 'sand', 0.55, 'overlay', 0.35 + k * 0.3, x, yh); ctx.restore(); }
    const r = rngFrom(seed);
    // pebbles and clods
    for (let i = 0; i < (o.pebbles ?? 160); i++) { const u = r() ** 0.7, yy = lerp(yh, y1, u), xx = x + r() * w, s = 1 + u * 6;
        ctx.fillStyle = r() < 0.5 ? 'rgba(80,56,40,0.45)' : 'rgba(240,226,200,0.35)'; ctx.beginPath(); ctx.ellipse(xx, yy, s * (1 + r()), s * 0.6, 0, 0, TAU); ctx.fill(); }
    // hoof prints (pairs of crescents) and furrows
    for (let i = 0; i < (o.prints ?? 40); i++) { const u = 0.15 + r() * 0.85, yy = lerp(yh, y1, u), xx = x + r() * w, s = 2 + u * 8;
        ctx.fillStyle = 'rgba(70,46,32,0.32)'; ctx.beginPath(); ctx.ellipse(xx - s * 0.6, yy, s * 0.55, s * 0.3, 0.3, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(xx + s * 0.6, yy, s * 0.55, s * 0.3, -0.3, 0, TAU); ctx.fill(); }
    ctx.restore();
};
// atmospheric haze between depth layers (colour c, strongest at yh)
W4.haze = function (ctx, y0, y1, c, a) { ctx.save(); ctx.fillStyle = lg(ctx, 0, y0, 0, y1, [[0, col(c, 0)], [0.6, col(c, a)], [1, col(c, a * 0.6)]]); ctx.fillRect(0, y0, W, y1 - y0); ctx.restore(); };
// tint everything drawn so far within a rect toward a colour (distance)
W4.fade = function (ctx, x, y, w, h, c, a) { ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = col(c, a); ctx.fillRect(x, y, w, h); ctx.restore(); };
// dust: a burst of soft puffs from a point at time t0 (rises, spreads, thins); pure function of t
W4.dust = function (ctx, x, y, s, t, t0, seed, c = '#c8a878', o = {}) {
    const u = t - t0; if (u < 0 || u > (o.life || 1.6)) return;
    const r = rngFrom(seed), n = o.n || 14, life = o.life || 1.6;
    ctx.save();
    for (let i = 0; i < n; i++) {
        const dir = (r() - 0.5) * Math.PI * (o.spread || 0.9) + (o.dir || -Math.PI / 2), sp = (60 + r() * 120) * s, d = sp * (1 - Math.exp(-u * 3)) * 0.6;
        const px = x + Math.cos(dir) * d + (r() - 0.5) * 30 * s, py = y + Math.sin(dir) * d * 0.45 - u * 30 * s * r(), R = (16 + r() * 26) * s * (0.6 + u * 1.2);
        const a = (1 - u / life) ** 1.5 * (0.35 + r() * 0.25) * clamp(u / 0.05);
        ctx.fillStyle = rg(ctx, px, py, 0, R, [[0, col(c, a)], [0.6, col(c, a * 0.5)], [1, col(c, 0)]]); ctx.beginPath(); ctx.arc(px, py, R, 0, TAU); ctx.fill();
    }
    ctx.restore();
};
