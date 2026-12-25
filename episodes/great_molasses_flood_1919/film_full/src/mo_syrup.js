// ============================================================================
// THE GREAT MOLASSES FLOOD · molasses. Everything that is syrup in this film goes through one painter:
//   syrup(ctx, draw, o)      draw(m) paints plain white shapes in film pixels wherever there is syrup (threads, drops, lobes, letters, a whole wave);
//                            the painter melts them together, gives them thickness, folds, a hard gloss, amber where they are thin, and an ink line.
//   o: t      time (only used by the folds you ask for)
//      box    [x0, y0, x1, y1] the part of the picture to work on (smaller = faster)
//      q      resolution 0.35..1 (default MOQ)                goo   px, how far shapes melt together (6)       bev  px, how round the edge is (24)
//      fold   { a: height of a fold in px, f: folds per unit of v, w: how much they wander, s: seed, m: how patchy 0..1, n: small lumps px, big: broad bulges px, bs: their size in uv units (3), p: profile 0 round .. 1 overhanging } or 0
//      uv     (x, y) => [u, v] coordinates of the folds, in "folds units" (default x/220, y/90). Let v run with the flow: v - speed * t
//      amb    amber through thin places 0..1 (0.8)            ink   px of the outline (3.2; 0 = none)          gl   gloss 0..1 (1)
//      sky    colour of the light it mirrors                  lx, ly   where the light comes from (-0.55, -0.8)
//      dark   0..1 darker body                                a     opacity
//      shade  [y0, y1, k0, k1] darkens from k0 at y0 to k1 at y1 (0 = as it is, 1 = black), film px        up   1: only edges that look at the sky glow amber (big masses)
// Helpers for `draw`: moThread, moDrip, moDrop, moLobes. Everything is a pure function of its arguments.
// ============================================================================
'use strict';
let MOQ = 0.6;
// two seamless pictures of gradient noise, 0..1: MO_S one soft octave (bulges, wandering), MO_N three octaves. One unit in u or v is one cell; 16 cells repeat
const MON = 1024, moMk = oct => { const N = MON, F = new Float32Array(N * N); let tot = 0; for (const [cells, amp, seed] of oct) { tot += amp; const gx = new Float32Array(cells * cells), gy = new Float32Array(cells * cells); for (let i = 0; i < gx.length; i++) { const a = hash(i * 1.37 + seed * 91.7) * TAU; gx[i] = Math.cos(a); gy[i] = Math.sin(a); } const s = cells / N; for (let y = 0; y < N; y++) { const Y = y * s, j = Math.floor(Y), h = Y - j, b = h * h * h * (h * (h * 6 - 15) + 10), r0 = (j % cells) * cells, r1 = ((j + 1) % cells) * cells; for (let x = 0; x < N; x++) { const X = x * s, i = Math.floor(X), f = X - i, a = f * f * f * (f * (f * 6 - 15) + 10), i0 = i % cells, i1 = (i + 1) % cells, p = gx[r0 + i0] * f + gy[r0 + i0] * h, q = gx[r0 + i1] * (f - 1) + gy[r0 + i1] * h, u = gx[r1 + i0] * f + gy[r1 + i0] * (h - 1), v = gx[r1 + i1] * (f - 1) + gy[r1 + i1] * (h - 1); F[y * N + x] += amp * ((p + (q - p) * a) * (1 - b) + (u + (v - u) * a) * b); } } } for (let i = 0; i < F.length; i++) F[i] = 0.5 + F[i] / tot * 0.95; return F; };
let MO_S = null, MO_N = null; function moNoise() { if (!MO_S) { MO_S = moMk([[16, 1, 1]]); MO_N = moMk([[16, 0.62, 2], [32, 0.28, 3], [64, 0.10, 4]]); } }
moNoise();
function moTx(T, u, v) { u *= 64; v *= 64; const i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, a = i & 1023, b = (i + 1) & 1023, c = (j & 1023) << 10, d = ((j + 1) & 1023) << 10; return (T[c + a] * (1 - f) + T[c + b] * f) * (1 - g) + (T[d + a] * (1 - f) + T[d + b] * f) * g; }
const MO_RAMP = (() => { const K = [[0, 13, 5, 4], [0.20, 27, 10, 6], [0.42, 50, 20, 9], [0.62, 84, 36, 13], [0.80, 128, 60, 20], [1, 176, 94, 32]], R = new Uint8Array(256 * 3); for (let i = 0; i < 256; i++) { const u = i / 255; let k = 1; while (k < K.length - 1 && u > K[k][0]) k++; const a = K[k - 1], b = K[k], f = (u - a[0]) / (b[0] - a[0]); for (let c = 0; c < 3; c++) R[i * 3 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * f; } return R; })();
let _moH = new Float32Array(4), _moE = new Float32Array(4), _moS = new Float32Array(4);
const ss_ = (a, b, x) => { x = (x - a) / (b - a); return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); };
function syrup(ctx, draw, o = {}) { moNoise();
    const B = o.box || [0, 0, W, H], q = o.q || MOQ, x0 = Math.max(-60, Math.floor(B[0])), y0 = Math.max(-60, Math.floor(B[1])), bw = Math.min(W + 60, Math.ceil(B[2])) - x0, bh = Math.min(H + 60, Math.ceil(B[3])) - y0; if (bw < 4 || bh < 4) return null;
    const w = Math.ceil(bw * q), h = Math.ceil(bh * q), M = pooled('moM', w, h), m = M.getContext('2d', { willReadFrequently: true });
    m.save(); m.setTransform(q, 0, 0, q, -x0 * q, -y0 * q); m.fillStyle = '#fff'; m.strokeStyle = '#fff'; m.lineCap = 'round'; m.lineJoin = 'round'; draw(m); m.restore();
    const goo = (o.goo ?? 6) * q, bev = (o.bev ?? 24) * q, G1 = pooled('moG1', w, h), g1 = G1.getContext('2d', { willReadFrequently: true }), G2 = pooled('moG2', w, h), g2 = G2.getContext('2d', { willReadFrequently: true });
    g1.filter = goo > 0.3 ? `blur(${goo}px)` : 'none'; g1.drawImage(M, 0, 0); g1.filter = 'none'; g2.filter = `blur(${Math.max(0.6, bev)}px)`; g2.drawImage(M, 0, 0); g2.filter = 'none';
    const D1 = g1.getImageData(0, 0, w, h).data, D2 = g2.getImageData(0, 0, w, h).data, n = w * h;
    { const cdf = z => 1 / (1 + Math.exp(-1.702 * z)), fix = (D, sg) => { if (sg < 0.5) return; const R = Math.ceil(sg * 2.6), gx = d => 1 / Math.max(0.35, cdf((d + 0.5) / sg)); for (let y = 0; y < h; y++) { const fy = (y < R ? gx(y) : 1) * (h - 1 - y < R ? gx(h - 1 - y) : 1), full = fy > 1.0001; for (let x = 0; x < w; x++) { if (!full && x === R && w > 2 * R) x = w - R; const k = (x < R ? gx(x) : 1) * (w - 1 - x < R ? gx(w - 1 - x) : 1) * fy; if (k > 1.0001) { const i = (y * w + x) * 4 + 3, v = D[i] * k; D[i] = v > 255 ? 255 : v; } } } }; fix(D1, goo); fix(D2, bev); } if (_moH.length < n) { _moH = new Float32Array(n); }
    const Hh = _moH, F = o.fold === 0 ? null : Object.assign({ a: 24, f: 1, w: 1.4, s: 0, m: 0.6, n: 6, big: 0, bs: 3, p: 0.35 }, o.fold || {}), iq = 1 / q, bH = (o.bevH ?? 1) * bev * 1.9;
    // the folds' coordinates on a coarse grid
    const gs = 12, gw = Math.ceil(w / gs) + 2, gh = Math.ceil(h / gs) + 2, uvf = o.uv || ((x, y) => [x / 220, y / 90]); let GU, GV; if (F) { GU = new Float32Array(gw * gh); GV = new Float32Array(gw * gh); for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const p = uvf(x0 + i * gs * iq, y0 + j * gs * iq); GU[j * gw + i] = p[0]; GV[j * gw + i] = p[1]; } }
    const fa = F ? F.a * q : 0, fn = F ? F.n * q : 0, fb = F ? F.big * q * 2 : 0, sd = F ? F.s * 3.17 : 0, ib = F ? 1 / F.bs : 0, fp = F ? F.p : 0;
    for (let y = 0, k = 0; y < h; y++) { const gj = y / gs, j0 = gj | 0, fj = gj - j0; for (let x = 0; x < w; x++, k++) { const a = D1[k * 4 + 3]; if (a < 40) { Hh[k] = 0; continue; } const e = D2[k * 4 + 3] / 255, r = e > 0.98 ? 1 : 1 - (1 - e) * (1 - e); let v = r * bH;
            if (F) { const gi = x / gs, i0 = gi | 0, fi = gi - i0, c = j0 * gw + i0, U = (GU[c] * (1 - fi) + GU[c + 1] * fi) * (1 - fj) + (GU[c + gw] * (1 - fi) + GU[c + gw + 1] * fi) * fj, Vv = (GV[c] * (1 - fi) + GV[c + 1] * fi) * (1 - fj) + (GV[c + gw] * (1 - fi) + GV[c + gw + 1] * fi) * fj;
                const n1 = moTx(MO_S, U * 0.62 + sd, Vv * 0.26 + sd * 0.7) - 0.5, n2 = moTx(MO_S, U * 1.7 + 0.31, Vv * 0.7 + sd) - 0.5, ph = Vv * F.f + n1 * 7 * F.w + n2 * 1.3 * F.w, fr = ph - Math.floor(ph), rd = 1 - (2 * fr - 1) * (2 * fr - 1), ov = fr < 0.80 ? fr / 0.80 : (1 - fr) / 0.20, pr_ = rd * (1 - fp) + ov * ov * (3 - 2 * ov) * fp, pt = 1 - F.m + F.m * ss_(0.42, 0.62, moTx(MO_S, U * 0.55 + 0.6, Vv * 0.32 + sd + 0.2));
                v += (pr_ * fa * pt + (fn ? (moTx(MO_N, U * 1.9 + sd, Vv * 1.2) - 0.5) * fn * 2.4 : 0) + (fb ? (moTx(MO_S, (U + n1 * 1.2) * ib + 0.13 + sd, (Vv + n2 * 1.0) * ib * 0.6 + 0.4) - 0.5) * fb * 2.4 : 0)) * Math.min(1, r * 1.3); }
            Hh[k] = v; } }
    if (F) { const T = _moE.length < n ? (_moE = new Float32Array(n)) : _moE, R = Math.max(1, Math.round((o.soft ?? 3) * q)), iw = 1 / (2 * R + 1);          // the folds are fluid: no corners in them
        for (let y = 0; y < h; y++) { const r0 = y * w; let a = 0; for (let x = -R; x <= R; x++) a += Hh[r0 + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { T[r0 + x] = a * iw; a += Hh[r0 + Math.min(w - 1, x + R + 1)] - Hh[r0 + Math.max(0, x - R)]; } }
        for (let x = 0; x < w; x++) { let a = 0; for (let y = -R; y <= R; y++) a += T[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { Hh[y * w + x] = a * iw; a += T[Math.min(h - 1, y + R + 1) * w + x] - T[Math.max(0, y - R) * w + x]; } } }
    const O = m.createImageData(w, h), d = O.data, lx = o.lx ?? -0.55, ly = o.ly ?? -0.80, amb = o.amb ?? 0.8, gl = o.gl ?? 1, sky = hex2rgb(o.sky || '#ffeacb'), dark = o.dark || 0, inkW = (o.ink ?? 3.2) * q, thr = 0.5, inkB = goo > 0.3 ? Math.min(0.42, inkW / (goo * 2.6)) : 0.3, sc = 1.0, upO = o.up ? 1 : 0, shd = o.shade || null;
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) { const a1 = D1[k * 4 + 3] / 255; if (a1 < 0.38) continue; const al = goo > 0.3 ? ss_(thr - 0.10 / Math.max(0.5, goo) * 1.4, thr + 0.10 / Math.max(0.5, goo) * 1.4, a1) : a1; if (al <= 0.004) continue;
        const c = Hh[k], xl = x > 0 ? k - 1 : k, xr = x < w - 1 ? k + 1 : k, yu = y > 0 ? k - w : k, yd = y < h - 1 ? k + w : k, hx = (Hh[xr] - Hh[xl]) * 0.5 * sc, hy = (Hh[yd] - Hh[yu]) * 0.5 * sc, il = 1 / Math.sqrt(hx * hx + hy * hy + 1), nx = -hx * il, ny = -hy * il, nz = il, lap = (Hh[xl] + Hh[xr] + Hh[yu] + Hh[yd]) * 0.25 - c;
        const df = nx * lx + ny * ly + nz * 0.42, e2 = D2[k * 4 + 3] / 255, thin = 1 - ss_(0.45, 0.93, e2);
        let u = 0.30 + 0.42 * df - dark * 0.25; u = u < 0 ? 0 : u > 1 ? 1 : u; const st = Math.floor(u * 6 + 0.5) / 6; u = u * 0.5 + st * 0.5;
        const ri = Math.min(255, (u * 255) | 0) * 3; let R = MO_RAMP[ri], G = MO_RAMP[ri + 1], Bb = MO_RAMP[ri + 2];
        // light that has gone through: amber on the side away from the light, where the syrup is thin
        const tr = thin * amb * (upO ? ss_(0.05, 0.75, -ny) * 0.9 : ss_(-0.35, 0.65, -(nx * lx + ny * ly) + 0.25)); if (tr > 0.003) { const f = tr * 0.85; R += (222 - R) * f; G += (122 - G) * f; Bb += (30 - Bb) * f; const g = tr * tr * 0.6; R += (255 - R) * g; G += (190 - G) * g; Bb += (92 - Bb) * g; }
        // what it mirrors: a broad pale sky, then the hard white bar of the window of light
        const rx = 2 * nz * nx, ry = 2 * nz * ny, m1 = -(ry * 0.80 + rx * -lx * 0 + rx * (lx < 0 ? 0.45 : -0.45)), s1 = ss_(0.40, 0.74, m1) * 0.15 * gl, s2 = (ss_(0.80, 0.86, m1) - ss_(0.90, 0.95, m1)) * 0.62 * gl; if (s1 > 0) { R += (sky[0] * 0.86 - R) * s1 * 0.8; G += (sky[1] * 0.80 - G) * s1 * 0.8; Bb += (sky[2] * 0.78 - Bb) * s1 * 0.8; } if (s2 > 0) { R += (sky[0] * 0.92 - R) * s2; G += (sky[1] * 0.84 - G) * s2; Bb += (sky[2] * 0.74 - Bb) * s2; }
        const s3 = ss_(0.62, 0.80, ry * 0.85 + rx * 0.2) * 0.22 * gl; if (s3 > 0) { R += (196 - R) * s3; G += (104 - G) * s3; Bb += (40 - Bb) * s3; }
        // the crease between two folds is an ink line
        const cr = ss_(0.16, 0.60, lap) * 0.8; if (cr > 0) { R += (14 - R) * cr; G += (5 - G) * cr; Bb += (4 - Bb) * cr; }
        if (shd) { let v = (y * iq + y0 - shd[0]) / (shd[1] - shd[0]); v = v < 0 ? 0 : v > 1 ? 1 : v; v = 1 - (shd[2] + (shd[3] - shd[2]) * v * v * (3 - 2 * v)); R *= v; G *= v * (0.86 + 0.14 * v); Bb *= v * (0.66 + 0.34 * v); }
        if (inkW > 0) { const ik = 1 - ss_(thr + inkB * 0.75, thr + inkB * 1.05, a1); if (ik > 0) { R += (20 - R) * ik; G += (8 - G) * ik; Bb += (6 - Bb) * ik; } }
        const i = k * 4; d[i] = R; d[i + 1] = G; d[i + 2] = Bb; d[i + 3] = al * 255; }
    m.setTransform(1, 0, 0, 1, 0, 0); m.putImageData(O, 0, 0); ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(M, 0, 0, w, h, x0, y0, w * iq, h * iq); ctx.restore(); return { M, box: [x0, y0, w * iq, h * iq], w, h };
}
// ---------------------------------------------------------------- shapes to hand to it (m: the mask)
// a thread along points P [[x, y, r], ...]: r = half width in px
function moThread(m, P) { for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(2.5, Math.min(a[2], b[2]) * 0.6))); for (let k = 0; k <= n; k++) { const u = k / n; m.beginPath(); m.arc(lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.max(0.6, lerp(a[2], b[2], u)), 0, TAU); m.fill(); } } }
// a drip hanging from (x, y): length L, half width r at the root, bulb b at the end, neck 0..1 how thin it has become; sw: sideways swing at the end
function moDrip(m, x, y, L, r, b, neck = 0.5, sw = 0) { if (L < 1) return; const n = Math.max(6, Math.ceil(L / 6)), P = []; for (let i = 0; i <= n; i++) { const u = i / n, root = r * Math.exp(-u * L / (r * 2.2)), nk = lerp(r * 0.55, r * 0.16, neck), bl = b * Math.sqrt(Math.max(0, 1 - ((1 - u) * L / (b * 1.9)) ** 2)) * (u > 1 - b * 1.9 / L ? 1 : 0); P.push([x + sw * u * u, y + L * u - (u === 1 ? 0 : 0), Math.max(nk * (0.7 + 0.3 * u) + root * 0.9, bl)]); } moThread(m, P); }
// a drop falling free: tail up
function moDrop(m, x, y, r, tail = 1.6, a = 0) { m.save(); m.translate(x, y); m.rotate(a); m.beginPath(); m.moveTo(0, -r * (1 + tail)); m.bezierCurveTo(r * 0.25, -r * (0.6 + tail * 0.4), r, -r * 0.6, r, 0); m.arc(0, 0, r, 0, Math.PI); m.bezierCurveTo(-r, -r * 0.6, -r * 0.25, -r * (0.6 + tail * 0.4), 0, -r * (1 + tail)); m.fill(); m.restore(); }
// closed rounded shape
function moBlob(m, P, k = 0.5) { smoothPath(m, P, true, k); m.fill(); }
// a splash ligament between two points that sags, thins in the middle and carries beads; u 0..1: how far it has been stretched (1 = about to break)
function moLiga(m, a, b, r0, r1, sag, u = 0.4, seed = 1) { const n = 26, P = []; for (let i = 0; i <= n; i++) { const v = i / n, th = 1 - (0.35 + 0.6 * u) * Math.sin(Math.PI * v) ** 0.7, bead = 0.35 * u * Math.max(0, Math.sin(v * 17 + seed * 3)) ** 3; P.push([lerp(a[0], b[0], v), lerp(a[1], b[1], v) + sag * 4 * v * (1 - v), lerp(r0, r1, v) * Math.max(0.10, th + bead)]); } moThread(m, P); }
// folds that lie on the floor in perspective: pass as o.uv. flow: cm travelled towards us, su sv: cm per unit
const moFloorUV = (cam, su = 90, sv = 34, flow = 0, Y = 0) => (x, y) => { const hy = cam.hy ?? H / 2, s = (y - hy) / (cam.y - Y); if (s < 0.02) return [0, 0]; const Z = cam.z - cam.f / s, X = cam.x + (x - W / 2) / s; return [X / su, (Z - flow) / sv]; };
// settings that look right: a wall of it coming at us; a sheet lying on the ground; threads, drips and letters. syrup(ctx, draw, Object.assign({}, SYR.wave, { box, uv, t }))
const SYR = {
    wave: { goo: 9, bev: 44, fold: { a: 24, f: 0.8, w: 0.9, m: 0.6, n: 4, big: 62, bs: 1.15, p: 0.35, s: 0 } },          // uv about [x / 200, -(y - fall) / 75] : folds roll DOWN the front when `fall` grows with t
    sheet: { goo: 7, bev: 22, fold: { a: 9, f: 0.8, w: 1.1, m: 0.8, n: 3, big: 22, bs: 1.3, p: 0.2, s: 2 } },              // with moFloorUV
    drip: { goo: 4, bev: 15, fold: 0 }, letter: { goo: 3, bev: 15, fold: 0 },
};
