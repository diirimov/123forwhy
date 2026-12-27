// ============================================================================
// THE PLAGUE OF GALEN · THE BLACK RASH (27.353-32.647 s), what it is painted with
// 1. SKIN: a real relief (rhombic lines, pores, gooseflesh, a vein) that swells, sinks and dries. The light is reckoned for every point, then laid on in FLAT WASHES with drawn borders, hatching and ink, so it stays a drawing.
//    S = bkSkinMake({...}) paints the still parts once; bkSkinFrame(S, L, age[], light) the relief of this moment; bkSkinDraw(ctx, S, cam) looks at it from low, near things hide far things.
// 2. SECTION: the cut through the skin (bkPlate...), every fibre, vessel and cell a live drawn thing that the swelling pushes about.
// 3. MIRROR, HAND, ROOM for the last two shots.
// Lengths in skin units: 1 unit = 1 pixel at the place v = 0 of the first shot; the whole lesion is some 200 units wide.
// ============================================================================
'use strict';
const BK = {};
const bkH = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function bkN(x, y, s) { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = bkH(X, Y, s), b = bkH(X + 1, Y, s), c = bkH(X, Y + 1, s), d = bkH(X + 1, Y + 1, s); return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v; }
const bkF = (x, y, s) => bkN(x, y, s) * 0.56 + bkN(x * 2.17 + 5, y * 2.17, s + 1) * 0.29 + bkN(x * 4.6, y * 4.6 + 9, s + 2) * 0.15;
const bkSt = (a, b, x) => { const t = (x - a) / (b - a); return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t); };
// cells of the skin: out = [distance to the nearest border, number of the cell, number of the border]
const bkC = [0, 0, 0];
function bkCell(x, y, jit, s) { const Y = Math.floor(y); let a = 9, b = 9, ax = 0, ay = 0, bx = 0, by = 0, ia = 0, ib = 0; for (let q = Y - 1; q <= Y + 1; q++) { const o = (q & 1) * 0.5, X = Math.floor(x - o); for (let p = X - 1; p <= X + 1; p++) { const px = p + o + 0.5 + jit * (bkH(p, q, s) - 0.5), py = q + 0.5 + jit * (bkH(p, q, s + 7) - 0.5), d = (px - x) * (px - x) + (py - y) * (py - y); if (d < a) { b = a; bx = ax; by = ay; ib = ia; a = d; ax = px; ay = py; ia = p * 31 + q * 577; } else if (d < b) { b = d; bx = px; by = py; ib = p * 31 + q * 577; } } } bkC[0] = (b - a) / (2 * Math.hypot(ax - bx, ay - by) + 1e-6); bkC[1] = bkH(ia, 3, s); bkC[2] = bkH(ia + ib, 5, s); return bkC; }

// ---------------------------------------------------------------- 1. SKIN
// the lesions: heart [u, v], lobes [du, dv, radius], when its note sounds, how long it takes, seed. The first is the one that is cut open later
const BK_L = [
    { u: 6, v: 20, lob: [[0, 0, 128], [84, 40, 84], [-70, -42, 74], [20, 92, 60]], t0: 28.01, d: 1.95, s: 3 },
    { u: -296, v: -205, lob: [[0, 0, 98], [62, -34, 62]], t0: 27.35, d: 1.12, s: 11 },
    { u: 296, v: 392, lob: [[0, 0, 112], [-78, 44, 76], [66, 52, 60]], t0: 27.57, d: 1.15, s: 17 },
    { u: 300, v: -160, lob: [[0, 0, 84], [-22, -58, 66], [52, 30, 46]], t0: 27.68, d: 1.15, s: 23 },
    { u: -318, v: 470, lob: [[0, 0, 110], [80, 12, 70]], t0: 27.79, d: 1.15, s: 29 },
    { u: -330, v: 128, lob: [[0, 0, 66], [18, 56, 48]], t0: 28.12, d: 1.1, s: 37 },
    { u: -10, v: -330, lob: [[0, 0, 74], [-56, 22, 54]], t0: 28.24, d: 1.1, s: 41 },
    { u: 60, v: 800, lob: [[0, 0, 130], [104, -24, 80]], t0: 28.57, d: 1.0, s: 43 },
    { u: 236, v: 128, lob: [[0, 0, 40], [22, 30, 34]], t0: 28.68, d: 1.0, s: 47 },
    { u: -170, v: 300, lob: [[0, 0, 34], [-22, 18, 28]], t0: 28.90, d: 1.0, s: 53 },
    { u: -560, v: 850, lob: [[0, 0, 110], [70, 40, 74]], t0: 27.12, d: 1.4, s: 59 },
    { u: 640, v: 820, lob: [[0, 0, 96], [-50, 40, 70]], t0: 27.30, d: 1.4, s: 61 },
    { u: 190, v: -420, lob: [[0, 0, 44], [26, -16, 34]], t0: 27.95, d: 1.1, s: 67 },
];
const bkVein = u => 262 + 0.30 * u + 52 * Math.sin(u / 260 + 0.6) + 14 * Math.sin(u / 97);
// the arm is round: how far the skin has fallen away at (u, v); its axis runs a little uphill to the right
const BK_R = 2200, BK_T = 0.17, bkDrop = (u, v) => { const w = v * Math.cos(BK_T) - u * Math.sin(BK_T); return w * w * 0.5 / BK_R; };
// one family of furrows across q, L apart, running along p
function bkFur(p, q, L, lo, s) { const c = q / L + 1.5 * bkN(p / 120, q / 80, s) + 0.45 * bkN(p / 30, q / 26, s + 1), i = Math.round(c), d = Math.abs(c - i), k = lo + (1 - lo) * bkH(i, 1, s), g = bkN(p / 48 + i * 7.31, i * 3.1, s + 2), w = 0.050 + 0.055 * g; return Math.exp(-(d / w) * (d / w)) * k * bkSt(0.16, 0.55, g); }
function bkSkinMake(o) {
    const S = Object.assign({ nx: 1300, d0: 1030, d1: 3400, f: 1700, D0: 1700, q: 1.25 }, o), nx = S.nx, lr = Math.log(1 + S.q / S.f), nz = S.nz = Math.ceil(Math.log(S.d1 / S.d0) / lr), n = nx * nz, A = () => new Float32Array(n);
    S.lr = lr; S.d = new Float32Array(nz); S.px = new Float32Array(nz); S.v = new Float32Array(nz); for (let j = 0; j < nz; j++) { S.d[j] = S.d0 * Math.exp(lr * j); S.px[j] = S.d[j] / S.f; S.v[j] = S.d[j] - S.D0; }
    S.jOf = v => Math.log((v + S.D0) / S.d0) / lr; S.iOf = (u, v) => nx / 2 + u * S.f / (S.D0 + v);
    S.low = A(); S.fur = A(); S.a1 = A(); S.a2 = A(); S.hat = A(); S.pap = A(); S.vt = A(); S.H = A(); S.F = A(); S.red = A(); S.pb = A(); S.dk = A(); S.cr = A(); S.pl = A(); S.fl = A(); S.sh = A(); S.C = new Uint8ClampedArray(n * 3);
    const { low, fur, a1, a2, hat, pap, vt } = S, ct = Math.cos(0.30), sn = Math.sin(0.30), c2 = Math.cos(-0.62), s2 = Math.sin(-0.62);
    for (let j = 0, k = 0; j < nz; j++) { const v = S.v[j], px = S.px[j]; for (let i = 0; i < nx; i++, k++) { const u = (i - nx / 2) * px, wx = 22 * (bkN(u / 58, v / 58, 5) - 0.5) + 7 * (bkN(u / 17, v / 17, 6) - 0.5), wy = 22 * (bkN(u / 58, v / 58, 8) - 0.5) + 7 * (bkN(u / 17, v / 17, 9) - 0.5), x = u + wx, y = v + wy, p = x * ct + y * sn, q = y * ct - x * sn;
        // the lines of the skin: long fine furrows in two slanting directions, a weaker one across, a fine net between; each fades and comes back
        const L1 = bkFur(p, q, 21, 0.60, 21), L2 = bkFur(x * c2 + y * s2, y * c2 - x * s2, 23, 0.50, 25), L3 = 0.55 * bkFur(x * 0.10 + y, -x + y * 0.10, 38, 0.30, 29), L4 = 0.42 * bkFur(x * 0.97 + y * 0.24, y * 0.97 - x * 0.24, 9.5, 0.45, 33), n3 = bkN(p / 260, q / 34, 14), cz = Math.exp(-(((n3 - 0.5) / 0.014) ** 2)) * bkSt(0.50, 0.80, bkN(u / 120, v / 120, 15));
        fur[k] = Math.max(L1, L2, L3, L4, cz * 0.95); const dv = Math.abs(v - bkVein(u)) * 0.95, V = Math.exp(-((dv / 44) ** 2)); vt[k] = Math.exp(-((dv / 44) ** 2));
        low[k] = 20 * (bkF(u / 330, v / 330, 40) - 0.5) + 4 * (bkN(u / 80, v / 80, 43) - 0.5) + 15 * V - bkDrop(u, v);
        a1[k] = bkF(u / 130, v / 130, 50); a2[k] = bkF(u / 17, v / 17, 54); { const w = bkN(u / 70, v / 70, 61) * 2.2, z = (u * 0.50 + v * 0.86) / 8.2 + w; hat[k] = Math.abs(z - Math.floor(z) - 0.5) * 2; } pap[k] = (bkN(i / 2.1, j / 2.1, 71) - 0.5) * 0.05 + (bkN(i / 44, j / 44, 72) - 0.5) * 0.09 + (bkN(i / 9, j / 9, 73) - 0.5) * 0.045; } }
    // hair roots: a pit, and a mound that rises with the shiver
    S.root = []; const r = rngFrom(77); for (let a = -9; a <= 9; a++) for (let b = -7; b <= 14; b++) { const u = a * 118 + (b & 1) * 59 + 60 * (r() - 0.5), v = b * 104 + 56 * (r() - 0.5), an = 2.80 + 0.8 * (r() - 0.5) + 0.35 * Math.sin(u / 260), l = 52 + 150 * r() ** 2.2, w = 0.55 + 0.55 * r(), bd = -0.5 + 1.7 * r(), ks = r(); if (BK_L.some(L => L.lob.some(([a, b, c]) => Math.hypot(u - L.u - a, v - L.v - b) < c * 0.72))) continue; if (Math.abs(u) > 600 * (S.D0 + v) / S.f || v + S.D0 < S.d0 + 20 || v + S.D0 > S.d1 - 60) continue; S.root.push({ u, v, an, l, w, bd, ks }); }
    for (const h of S.root) bkSpan(S, h.u, h.v, 13, (k, u, v) => { const d = Math.hypot(u - h.u, v - h.v) / 4.2, g = Math.exp(-d * d); low[k] -= 3.5 * g; fur[k] = Math.max(fur[k], 0.95 * Math.exp(-((d / 0.62) ** 2))); });
    // the patches of the lesions
    S.P = BK_L.map((L, n_) => { const R = L.R = Math.max(...L.lob.map(q => q[2])), rr = R * 2.75 + 40, L2 = { L, R, j0: Math.max(1, Math.floor(S.jOf(Math.max(S.d0 - S.D0 + 2, L.v - rr)))), j1: Math.min(nz - 2, Math.ceil(S.jOf(Math.min(S.d1 - S.D0 - 2, L.v + rr)))) }; if (L2.j1 <= L2.j0) return null; const i0 = L2.i0 = Math.max(1, Math.floor(Math.min(S.iOf(L.u - rr, S.v[L2.j0]), S.iOf(L.u - rr, S.v[L2.j1])))), i1 = L2.i1 = Math.min(nx - 2, Math.ceil(Math.max(S.iOf(L.u + rr, S.v[L2.j0]), S.iOf(L.u + rr, S.v[L2.j1])))), w = L2.w = i1 - i0 + 1, h = L2.j1 - L2.j0 + 1; if (w <= 4) return null; for (const key of ['q', 'nd', 'pl', 'ck', 'fk', 'lm', 'gr', 'pk', 'ec']) L2[key] = new Float32Array(w * h);
        for (let j = L2.j0, m = 0; j <= L2.j1; j++) { const v = S.v[j], px = S.px[j]; for (let i = i0; i <= i1; i++, m++) { const u = (i - nx / 2) * px; let f = 0; for (const [a, b, c] of L.lob) { const x = (u - L.u - a) / c, y = (v - L.v - b) / c; f += Math.exp(-2.2 * (x * x + y * y)); } let q = f > 1e-6 ? Math.sqrt(Math.max(0, -Math.log(Math.min(f, 0.9999)) / 2.2)) : 4;
            q += 0.36 * (bkN(u / (R * 0.55), v / (R * 0.55), L.s) - 0.5) * Math.min(1, q * 1.4) + 0.10 * (bkN(u / 19, v / 19, L.s + 1) - 0.5) * Math.min(1, q * 1.6); L2.q[m] = q;
            const wx = 26 * (bkN(u / 40, v / 40, L.s + 2) - 0.5) + 6 * (bkN(u / 9, v / 9, L.s + 3) - 0.5), wy = 26 * (bkN(u / 40, v / 40, L.s + 4) - 0.5); bkCell((u + wx - L.u) / (R * 0.62) + 0.3, (v + wy - L.v) / (R * 0.52), 0.95, L.s + 5); L2.pl[m] = bkC[1]; const cw = 0.020 + 0.045 * bkC[2]; L2.ck[m] = bkC[2] > 0.40 ? Math.exp(-((bkC[0] / cw) ** 2)) : 0;
            bkCell((u + wx) / 21, (v + wy) / 15, 0.8, L.s + 9); L2.nd[m] = 0.16 * bkC[1] + 0.84 * (0.5 + 1.35 * (0.55 * bkF(u / 52, v / 52, L.s + 12) + 0.45 * bkF(u / 17, v / 14, L.s + 15) - 0.5)); L2.lm[m] = bkF(u / (R * 0.42), v / (R * 0.42), L.s + 20) - 0.5; L2.fk[m] = bkN(u / 13 + 0.5 * q, v / 9, L.s + 30) * 0.65 + bkN(u / 5, v / 5, L.s + 31) * 0.35; { const th = Math.atan2(v - L.v, u - L.u) + 0.5 * (bkN(u / 40, v / 40, L.s + 50) - 0.5), w = 9 + Math.round(R / 14); L2.ec[m] = 0.15 * Math.cos(th - L.s * 1.7) * Math.min(1, q * 1.6); L2.pk[m] = (0.65 * Math.cos(th * w + 5 * bkN(q * 2.2, th * 2, L.s + 51)) + 0.35 * Math.cos(th * (w * 2 + 3) + q * 3)) * bkSt(0.15, 0.6, q) * bkSt(1.95, 1.0, q); } { L2.gr[m] = 0.6 * bkF(u / 26, v / 22, L.s + 41) + 0.4 * bkF(u / 7, v / 7, L.s + 44); } } }
        return L2; });
    return S; }
// every grid point nearer than r units to (u, v)
function bkSpan(S, u, v, r, fn) { const j0 = Math.max(1, Math.floor(S.jOf(Math.max(S.d0 - S.D0 + 1, v - r)))), j1 = Math.min(S.nz - 2, Math.ceil(S.jOf(Math.min(S.d1 - S.D0 - 1, v + r)))); for (let j = j0; j <= j1; j++) { const px = S.px[j], c = S.nx / 2 + u / px, w = r / px, i0 = Math.max(1, Math.floor(c - w)), i1 = Math.min(S.nx - 2, Math.ceil(c + w)); for (let i = i0; i <= i1; i++) fn(j * S.nx + i, (i - S.nx / 2) * px, S.v[j]); } }
// the life of a lesion, a = 0 .. 1: a flush, a firm swelling, a flat sunken top, darkness in patches, a dry black crust, scales
const bkLife = a => ({ red: smooth(a / 0.16), sw: smooth((a - 0.05) / 0.26) + 0.10 * Math.sin(Math.PI * clamp((a - 0.18) / 0.25)), si: smooth((a - 0.38) / 0.24), dk: clamp((a - 0.36) / 0.36), cr: clamp((a - 0.56) / 0.36), sc: smooth((a - 0.74) / 0.26) });
// age: function (lesion number) -> 0..1; o: { goose 0..1, pulse 0..1 }
function bkSkinRelief(S, age, o = {}) {
    const { low, fur, H, F, red, pb, dk, cr, pl, fl, nx } = S; H.set(low); F.set(fur); red.fill(0); pb.fill(0); dk.fill(0); cr.fill(0); pl.fill(0); fl.fill(0);
    if (o.goose > 0.01) for (const h of S.root) { const g = o.goose * (4 + 5 * h.ks); bkSpan(S, h.u, h.v, 24, (k, u, v) => { const d = ((u - h.u) ** 2 + (v - h.v) ** 2) / 121; H[k] += g * Math.exp(-d); }); }
    S.P.forEach((P, n) => { if (!P) return; const a = age(n); if (a <= 0.003) return; const l = bkLife(a), L = P.L, R = P.R, pu = 1 + 0.035 * (o.pulse || 0) * (1 - l.cr), cx = L.u, cj = S.jOf(L.v), sw = l.sw * pu;
        for (let j = P.j0, m = 0; j <= P.j1; j++) { const ci = nx / 2 + cx / S.px[j]; let k = j * nx + P.i0; for (let i = P.i0; i <= P.i1; i++, m++, k++) { const q = P.q[m]; if (q > 2.7) continue; const lm = P.lm[m];
            const rd = l.red * bkSt(2.5, 0.75, q + 1.5 * lm); if (rd > red[k]) red[k] = rd;
            // the skin rises: a wide soft swelling, on it the firm shoulder with a flat top
            const q1 = q / 0.92, wide = bkSt(2.5, 0.2, q), dome = q < 2.2 ? Math.exp(-(q1 * q1 * q1)) : 0, b = bkSt(1.30, 0.66, q + 0.10 * lm) * Math.min(1, sw); if (b > pb[k]) pb[k] = b; const sink = l.si * bkSt(0.62, 0.0, q + 0.4 * lm);
            let h = R * (0.09 * wide * sw + 0.205 * dome * sw * (1 - 0.15 * l.si) * (1 + 0.24 * lm) - 0.062 * sink);
            // the skin lines are carried outward and drawn flat where it is tight
            const pull = 0.45 * Math.min(1, sw) * bkSt(1.45, 0.35, q); let f = F[k]; if (pull > 0.004) { const x = i + (ci - i) * pull, y = j + (cj - j) * pull, X = x | 0, Y = y | 0, fx = x - X, fy = y - Y, z = Y * nx + X; f = (fur[z] + (fur[z + 1] - fur[z]) * fx) * (1 - fy) + (fur[z + nx] + (fur[z + nx + 1] - fur[z + nx]) * fx) * fy; f *= 1 - 0.60 * b * (1 - 0.75 * l.dk); }
            const D = bkSt(-0.10, 0.24, l.dk * 1.42 - P.nd[m] - 0.8 * Math.max(0, q - 0.55)) * bkSt(1.12, 0.80, q + 0.3 * lm); if (D > dk[k]) dk[k] = D;
            // drying skin shrinks and draws the skin round it into folds that run to the middle
            if (l.cr > 0.02) h += l.cr * R * 0.020 * P.pk[m];
            // the crust: dead skin, black and hard; it comes patch by patch, cracks, its rim lets go
            const cq = q + 0.24 * (P.nd[m] - 0.5) + 0.14 * lm + P.ec[m], lim = 0.70 * smooth(l.cr * 1.25), c = l.cr > 0.01 ? bkSt(lim + 0.04, lim - 0.04, cq) : 0; if (c > 0.002) { const u = cq / 0.70, edge = bkSt(1.04, 0.74, u), rim = Math.exp(-(((u - 0.80) / 0.17) ** 2)); h += c * R * (0.032 * edge + 0.034 * rim * (0.3 + 0.7 * l.sc) + (0.026 * (P.pl[m] - 0.45) + 0.030 * (P.gr[m] - 0.5) - 0.050 * P.ck[m]) * l.cr); if (c > cr[k]) { cr[k] = c; pl[k] = P.gr[m] - 1.6 * P.ck[m] * l.cr; } }
            if (l.sc > 0.02) { const e = Math.exp(-(((q - 0.98) / 0.20) ** 2)) * l.sc, g = bkSt(0.50, 0.55, P.fk[m] * (0.60 + 0.55 * e)) * bkSt(0.03, 0.2, e) * (1 - c); if (g > 0) { h += 1.6 * g; if (g > fl[k]) fl[k] = g; } }
            F[k] = f;
            H[k] += h; } } }); }
// light: { x, y, z (from where; x right, y away from us, z up), c [r, g, b] colour of the light, a [r, g, b] colour of the shade, k strength, band: u,v => 0..1 }
const BK_SKIN = [220, 163, 134];
function bkSkinLight(S, Lg) {
    const { H, F, red, pb, dk, cr, pl, fl, a1, a2, hat, pap, vt, sh, C, nx, nz, px, v } = S, l = Math.hypot(Lg.x, Lg.y, Lg.z), lx = Lg.x / l, ly = Lg.y / l, lz = Lg.z / l;
    // cast shadows: a height that falls with the light, carried from the far rows to the near ones
    { const sl = lx / ly, fall = lz / ly; for (let k = (nz - 1) * nx; k < nz * nx; k++) sh[k] = -1e4; for (let j = nz - 2; j >= 0; j--) { const dv = v[j + 1] - v[j], off = sl * dv / px[j], dr = fall * dv, kr = px[j] / px[j + 1]; let k = j * nx; for (let i = 0; i < nx; i++, k++) { const x = nx / 2 + (i - nx / 2) * kr + off; let s = -1e4; if (x > 0 && x < nx - 1) { const X = x | 0, f = x - X, z = (j + 1) * nx + X; s = sh[z] * (1 - f) + sh[z + 1] * f - dr; const h1 = H[z] * (1 - f) + H[z + 1] * f - dr; if (h1 > s) s = h1; } sh[k] = s; } } }
    const bA = Lg.bar ? Lg.bar[0] : 0, bS = Lg.bar ? Lg.bar[1] : 0, c0 = Lg.c, sd = Lg.a, dp = Lg.d;
    for (let j = 1; j < nz - 1; j++) { const near = clamp((v[j] + 760) / 600), fd = 0.75 + 0.30 * near, fi = 0.62 + 0.38 * near, iu = 0.5 / px[j], iv = 1 / (v[j + 1] - v[j - 1]); for (let i = 1, k = j * nx + 1, o = k * 3; i < nx - 1; i++, k++, o += 3) {
        const su = (H[k + 1] - H[k - 1]) * iu, sv = (H[k + nx] - H[k - nx]) * iv, mi = ((F[k + 1] - F[k - 1]) * iu * lx + (F[k + nx] - F[k - nx]) * iv * ly) * fd * 2.6, n = 1 / Math.sqrt(1 + su * su + sv * sv); let df = (-su * lx - sv * ly + lz) * n; if (df < 0) df = 0;
        let bar = 1; if (bA > 0) { let w = (((i - nx * 0.5) * px[j]) * 0.86 + v[j] * 0.5 + bS) / 1500; w -= Math.floor(w); bar = 1 - bA * bkSt(0.40, 0.47, w) * bkSt(0.62, 0.55, w); } const over = sh[k] - H[k], sha = over <= 0.4 ? 1 : over > 5 ? 0 : 1 - (over - 0.4) / 4.6; const bounce = Math.max(0, (su * 0.55 - sv * -0.35 + 0.35) * n) * 0.16, I0 = (df * sha * 1.12 * bar + 0.10 + bounce) + pap[k], c = cr[k], f = F[k], b = pb[k], rd = red[k], D = dk[k];
        // paint: skin with warm and cool patches, the vein under it, the flush, the tight swelling, the dead places
        let R = BK_SKIN[0] + (a1[k] - 0.5) * 26 + (a2[k] - 0.5) * 16, G = BK_SKIN[1] + (a1[k] - 0.5) * 10 + (a2[k] - 0.5) * 15, B = BK_SKIN[2] - (a1[k] - 0.5) * 10 + (a2[k] - 0.5) * 12; { const w = vt[k] * 0.30 * (1 - rd * 0.8); R += (128 - R) * w; G += (122 - G) * w; B += (128 - B) * w; }
        { const w = rd * (0.60 + 0.30 * (a2[k] - 0.5)); R += (194 - R) * w; G += (80 - G) * w; B += (68 - B) * w; } if (b > 0) { const w = b * 0.62; R += (174 - R) * w; G += (58 - G) * w; B += (58 - B) * w; } if (D > 0) { const w = D * 0.80, t = a2[k]; R += (74 + 40 * t - R) * w; G += (26 + 14 * t - G) * w; B += (36 + 10 * t - B) * w; }
        if (fl[k] > 0) { const w = fl[k] * 0.40; R += (226 - R) * w; G += (180 - G) * w; B += (156 - B) * w; }
        if (c > 0) { const p = pl[k], t = p < 0 ? 0 : p; const r_ = p < -0.3 ? 18 : 34 + 34 * t, g_ = p < -0.3 ? 6 : 15 + 17 * t, b_ = p < -0.3 ? 9 : 18 + 16 * t; R += (r_ - R) * c; G += (g_ - G) * c; B += (b_ - B) * c; }
        // washes: four flat tones with narrow borders, a little of the true roundness between them
        const t1 = bkSt(0.13, 0.19, I0), t2 = bkSt(0.36, 0.42, I0), t3 = c > 0.3 ? bkSt(0.62, 0.84, I0) : 0.45 * bkSt(0.70, 0.77, I0) + 0.55 * bkSt(0.52, 0.94, I0), t4 = c > 0.3 ? bkSt(0.78, 0.92, I0) : bkSt(0.97, 1.03, I0), m = I0 > 1.1 ? 1.1 : I0; let kr, kg, kb;
        kr = dp[0] + (sd[0] - dp[0]) * t1; kg = dp[1] + (sd[1] - dp[1]) * t1; kb = dp[2] + (sd[2] - dp[2]) * t1; const mr = c0[0] * 0.80, mg = c0[1] * 0.76, mb = c0[2] * 0.76; kr += (mr - kr) * t2; kg += (mg - kg) * t2; kb += (mb - kb) * t2; kr += (c0[0] - kr) * t3; kg += (c0[1] - kg) * t3; kb += (c0[2] - kb) * t3; const q = (0.90 + 0.18 * (m - 0.45)) * (1 + (mi > 0.6 ? 0.6 : mi < -0.7 ? -0.7 : mi) * (0.50 - 0.2 * c)); kr *= q; kg *= q; kb *= q;
        { const e = Math.exp(-(((I0 - 0.385) / 0.085) ** 2)) * 0.30; kr += 0.34 * e; kg -= 0.10 * e; kb -= 0.16 * e; } R *= kr; G *= kg; B *= kb; if (t4 > 0) { const w = t4 * (c > 0.3 ? 0.20 : 0.30 + 0.20 * b); R += (255 * c0[0] - R) * w; G += (232 * c0[1] - G) * w; B += (196 * c0[2] - B) * w; }
        // ink: the skin lines, and hatching that thickens in the shade
        let ik = f * fi * (0.40 - 0.16 * t3) * (1 - 0.35 * c); const hd = (0.40 - I0) * 0.85; if (hd > 0) { const z = hat[k], g = hd > 0.30 ? 0.30 : hd; if (z < g) { const w = (1 - z / g) * 1.6; ik = Math.max(ik, (w > 1 ? 1 : w) * 0.50); } } if (c > 0.10 && c < 0.90) ik = Math.max(ik, 0.62); if (fl[k] > 0.05 && fl[k] < 0.75) ik = Math.max(ik, 0.30);
        if (ik > 0) { R += (44 - R) * ik; G += (16 - G) * ik; B += (18 - B) * ik; } C[o] = R; C[o + 1] = G; C[o + 2] = B; } } }
// cam: { ch height of the eye, cu sideways, z zoom, x, y: where the point (0, 0) of the skin stands on the screen, cut: { v, drop (front part sinks by), open } }
function bkPr(S, cam) { const y0 = cam.y - cam.ch * S.f / S.D0 * cam.z; return (u, v, h) => { const d = S.D0 + v, k = S.f / d; return [cam.x + (u - (cam.cu || 0) * v / S.D0 * 0) * k * cam.z - (cam.cu || 0) * (k - S.f / S.D0) * cam.z, y0 + (cam.ch - h) * k * cam.z, k * cam.z]; }; }
const bkHat = (S, u, v) => { const j = clamp(Math.round(S.jOf(v)), 0, S.nz - 1), i = clamp(Math.round(S.nx / 2 + u / S.px[j]), 0, S.nx - 1); return S.H[j * S.nx + i]; };
const BK_SS = 1.5;                                                             // the relief is drawn half as large again and laid down smooth: clean edges
function bkSkinDraw(ctx, S, cam) {
    const Q = BK_SS, WQ = Math.round(W * Q), HQ = Math.round(1920 * Q), { H, C, nx, nz, d } = S, z = cam.z * Q, ch = cam.ch, y0 = cam.y * Q - ch * S.f / S.D0 * z, cu = cam.cu || 0, IM = BK.im || (BK.im = new ImageData(WQ, HQ)), D = IM.data, RW = BK.rw || (BK.rw = new Uint16Array(WQ * HQ)), top = BK.top || (BK.top = new Float32Array(WQ)); D.fill(0); RW.fill(0);
    const K = new Float32Array(nz), Y = new Float32Array(nz), O = new Float32Array(nz), jc = cam.cut ? Math.round(S.jOf(cam.cut.v)) : -1; for (let j = 0; j < nz; j++) { K[j] = S.f / d[j] * z; Y[j] = y0 + (ch + (j < jc ? cam.cut.drop : 0)) * K[j]; O[j] = cu * (S.f / d[j] - S.f / S.D0); }
    for (let x = 0; x < WQ; x++) { const xb = nx / 2 + (x + 0.5 - cam.x * Q) / z; let yt = HQ, pr = 0, pg = 0, pb = 0, gap = 0, have = 0;
        for (let j = 0; j < nz; j++) { let i = xb + O[j]; if (i < 1) i = 1; else if (i > nx - 2.01) i = nx - 2.01; const I = i | 0, f = i - I, k = j * nx + I, y = Y[j] - (H[k] + (H[k + 1] - H[k]) * f) * K[j];
            if (y >= yt) { gap++; continue; } const o = k * 3, r = C[o] + (C[o + 3] - C[o]) * f, g = C[o + 1] + (C[o + 4] - C[o + 1]) * f, b = C[o + 2] + (C[o + 5] - C[o + 2]) * f;
            if (y < HQ) { if (j === jc && have) { yt = y; pr = r; pg = g; pb = b; gap = 0; continue; } const a = Math.min(HQ - 1, Math.ceil(yt) - 1), e = Math.max(0, Math.ceil(y));
                const jump = gap > 5 && have, il = 1 / (yt - y + 1e-5); if (jump || !have) { pr = r; pg = g; pb = b; } for (let s = a; s >= e; s--) { const t = (yt - s) * il, p = (s * WQ + x) * 4; D[p] = pr + (r - pr) * t; D[p + 1] = pg + (g - pg) * t; D[p + 2] = pb + (b - pb) * t; D[p + 3] = 255; RW[s * WQ + x] = j; }
                if (jump) { const w = Math.min(1, gap / 50), up = 0.8 + 2.6 * w, dn = 1.6, s0 = Math.max(0, Math.floor(yt - up)), s1 = Math.min(HQ - 1, Math.floor(yt + dn)); for (let s = s0; s <= s1; s++) { const cv = Math.min(s + 1, yt + dn) - Math.max(s, yt - up), p = (s * WQ + x) * 4, m = (0.30 + 0.60 * w) * cv; if (cv <= 0) continue; D[p] += (30 - D[p]) * m; D[p + 1] += (10 - D[p + 1]) * m; D[p + 2] += (14 - D[p + 2]) * m; } } }
            yt = y; pr = r; pg = g; pb = b; gap = 0; have = 1; } top[x] = yt; }
    const A = pooled('bkSkin', WQ, HQ), a = A.getContext('2d'); a.putImageData(IM, 0, 0); return A; }
const H_ = () => 1920;
// the hairs: ink that tapers, one light edge, and a shadow as thin as a hair that climbs over whatever lies under it
function bkHairs(ctx, S, cam, t, Lg, o = {}) { const P = bkPr(S, cam), l = Math.hypot(Lg.x, Lg.y, Lg.z), sx = -Lg.x / Lg.z, sy = -Lg.y / Lg.z, vis = (p, v) => { const w = Math.round(W * BK_SS), x = Math.round(p[0] * BK_SS), y = Math.round(p[1] * BK_SS); if (x < 0 || y < 0 || x >= w || y >= 1920 * BK_SS) return true; const r = BK.rw[y * w + x]; return r === 0 || r >= S.jOf(v) - 9; };
    for (const h of S.root) { const p0 = P(h.u, h.v, 0); if (p0[0] < -160 || p0[0] > 1240 || p0[1] < 60 || p0[1] > 2060) continue; const g = o.goose || 0, sw = 0.05 * Math.sin(t * 2.1 + h.u * 0.01) + 0.03 * Math.sin(t * 5.3 + h.v * 0.02), n = 9, b = bkHat(S, h.u, h.v), T = [], G = []; for (let i = 0; i <= n; i++) { const s = i / n, a = h.an + h.bd * 0.55 * s * s + sw * s, up = h.l * (0.30 + 0.30 * g + 0.10 * h.ks) * Math.sin(Math.min(1.45, s * (1.15 + 0.5 * h.ks))) , al = h.l * s * (1 - 0.18 * g), u = h.u + Math.cos(a) * al, v = h.v + Math.sin(a) * al * 0.9 - 14 * s; T.push([P(u, v, b - 2 + up), v]); const gu = u + sx * up * 0.75, gv = v + sy * up * 0.75; G.push([P(gu, gv, bkHat(S, gu, gv) + 0.6), gv]); }
        const k = p0[2], run = (L, f) => { let c = []; for (const [p, v] of L) { if (vis(p, v)) c.push(p); else { if (c.length > 2) f(c); c = []; } } if (c.length > 2) f(c); };
        run(G, c => { ctx.fillStyle = `rgba(70,24,30,${0.42 * (o.sh ?? 1)})`; gzRib(ctx, c, h.w * k * 1.0, h.w * k * 1.15, 0.5); }); run(T, c => { ctx.fillStyle = 'rgba(38,18,14,0.92)'; gzRib(ctx, c, h.w * k * 1.45, h.w * k * 1.25, 0.5); ctx.fillStyle = `rgba(255,214,150,${0.55 * (o.lit ?? 1)})`; gzRib(ctx, c.map(q => [q[0] + 0.7 * k, q[1] - 0.6 * k]).slice(1, -1), 0.4, h.w * k * 0.42, 0.3); }); } }
// ---------------------------------------------------------------- the room behind the arm, far out of focus; the arm's own depth of focus
function bkRoomMake() { const c = mkCanvas(640, 1138), x = c.getContext('2d'), w = 640, h = 1138, r = rngFrom(5), f = (a, b, d, e, q, al = 1) => { x.globalAlpha = al; x.fillStyle = q; x.fillRect(a, b, d, e); x.globalAlpha = 1; };
    x.fillStyle = lg(x, 0, 0, w, 0, [[0, '#4a1614'], [0.5, '#7c2a1e'], [1, '#a4482a']]); x.fillRect(0, 0, w, h); f(0, 60, w, 34, '#c08a3c', 0.8); f(0, 100, w, 8, '#2c0e10', 0.7); for (let i = 0; i < 4; i++) { f(20 + i * 120, 130, 90, 330, '#5a1a18', 0.5); f(26 + i * 120, 136, 78, 318, '#8c3022', 0.45); f(108 + i * 120, 110, 12, 380, '#c89444', 0.45); } f(0, 470, w, 700, '#3a1816', 0.85); f(0, 462, w, 12, '#d8b070', 0.6);
    // the window with its shutters
    f(430, 96, 176, 360, '#3c2014'); f(446, 112, 144, 330, '#fbdc9a'); f(446, 112, 144, 90, '#dfe0c0', 0.7); f(446, 300, 144, 142, '#c8b478', 0.8); f(512, 112, 14, 330, '#6a3c20'); f(446, 262, 144, 10, '#7a4a28'); for (let i = 0; i < 9; i++) f(596, 100 + i * 40, 44, 26, i % 2 ? '#8a5228' : '#b87a40'); for (let i = 0; i < 9; i++) f(388, 100 + i * 40, 42, 26, i % 2 ? '#7a4420' : '#a8682f');
    x.fillStyle = '#d8c4a0'; x.beginPath(); x.moveTo(-10, 380); x.quadraticCurveTo(80, 330, 190, 372); x.quadraticCurveTo(300, 402, 420, 380); x.lineTo(420, 700); x.lineTo(-10, 700); x.fill(); for (const [a, b] of [[40, 360], [120, 372], [210, 388], [300, 398]]) f(a, b, 26, 200, '#8a6a56', 0.6);
    // a lamp stand and a jar on a shelf
    f(60, 330, 230, 14, '#2c1410'); f(100, 250, 56, 80, '#b0562c'); f(112, 226, 32, 26, '#a04a26'); f(190, 286, 70, 44, '#5e7a68');
    const b = mkCanvas(640, 1138), y = b.getContext('2d'); y.filter = 'blur(15px)'; y.drawImage(c, 0, 0); y.filter = 'none'; const g = mkCanvas(640, 1138), z = g.getContext('2d'); z.drawImage(c, 0, 0); z.filter = 'blur(15px)'; z.drawImage(c, 0, 0); z.globalAlpha = 0.6; z.drawImage(b, 0, 0); return g; }
// L: light of the moment; o { x, y, z } where the wall lies
function bkRoomDraw(ctx, L, o = {}) { const k = (o.z ?? 1) * W / 640, d = L.dusk || 0; ctx.drawImage(BK.room, 540 - 320 * k + (o.x || 0), (o.y || 0) - 60, 640 * k, 1138 * k); if (d > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = cm('#ffffff', '#59608e', d); ctx.fillRect(0, 0, W, H); ctx.restore(); } }
// what lies nearer or farther than the eye rests on grows soft: a small blurred copy laid over the ends. top: where the far edge lies at the left and the right border, how deep it goes; bot: from where the near end blurs
function bkFocus(ctx, top, bot) { const c = ctx.canvas, w = 270, h = 480, A = pooled('bkF0', w, h), a = A.getContext('2d'); a.imageSmoothingQuality = 'high'; a.drawImage(c, 0, 0, W, H, 0, 0, w, h); for (const [k, px, m] of [['bkF1', 3.4, g => { if (!bot) return null; return lg(g, 0, bot[0] / 4, 0, bot[1] / 4, [[0, 'rgba(0,0,0,0)'], [1, '#000']]); }], ['bkF2', 2.2, g => { if (!top) return null; const [l, r, dp] = top, n = Math.hypot(270, (l - r) / 4), nx = (l - r) / 4 / n, ny = 270 / n, x0 = 135, y0 = (l + r) / 8; return lg(g, x0, y0, x0 + nx * dp / 4, y0 + ny * dp / 4, [[0, '#000'], [1, 'rgba(0,0,0,0)']]); }]]) { const B = pooled(k, w, h), b = B.getContext('2d'); b.fillStyle = '#000'; const s = m(b); if (!s) continue; b.filter = `blur(${px}px)`; b.drawImage(A, 0, 0, w, h, -2, -2, w + 4, h + 4); b.filter = 'none'; b.globalCompositeOperation = 'destination-in'; b.fillStyle = s; b.fillRect(0, 0, w, h); ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(B, 0, 0, w, h, 0, 0, W, H); ctx.restore(); } }
function bkInit() { const t0 = performance.now(); BK.room = bkRoomMake(); BK.S1 = bkSkinMake({}); if (window.BKLOG) console.error('init', performance.now() - t0, BK.S1.nz); }
