// Plate painter: paints a set once (wood, plaster, cloth, snow) through one fixed camera and saves one picture per LIGHT
// (ambient, moon, lamp ...). The film adds the light pictures together, so a flame can flicker and a branch can cross the moonlight.
'use strict';
const { spawnSync } = require('child_process'); const fs = require('fs');
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
function h2(ix, iy, s) { let n = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(s | 0, 1274126177)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
function vn(x, y, s = 0) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); const a = h2(ix, iy, s), b = h2(ix + 1, iy, s), c = h2(ix, iy + 1, s), d = h2(ix + 1, iy + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function fbm(x, y, s = 0, o = 4) { let a = .5, t = 0, n = 0; for (let i = 0; i < o; i++) { t += a * vn(x, y, s + i * 13); n += a; a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return t / n; }
function fbmr(x, y, s = 0, o = 4) { let a = .5, t = 0, n = 0; for (let i = 0; i < o; i++) { t += a * vn(x, y, s + i * 13); n += a; a *= .5; const X = 1.62 * x - 1.21 * y + 31.7, Y = 1.21 * x + 1.62 * y + 11.3; x = X; y = Y; } return t / n; }   // octaves turned against each other: no grid shows
function worley(x, y, s = 0) { const ix = Math.floor(x), iy = Math.floor(y); let d1 = 9, d2 = 9; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const px = ix + i + h2(ix + i, iy + j, s), py = iy + j + h2(ix + i, iy + j, s + 1), d = Math.hypot(px - x, py - y); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } return d2 - d1; }
const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255].map(c => Math.pow(c, 2.2)); };
const V = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };

// a material writes colour into O.r O.g O.b (linear), a small slope O.du O.dv (bump along u and v) and may set O.e (own light)
const O = { r: 0, g: 0, b: 0, du: 0, dv: 0, er: 0, eg: 0, eb: 0, ink: 0 };
const setc = (c, k = 1) => { O.r = c[0] * k; O.g = c[1] * k; O.b = c[2] * k; };
const mixc = (c, t) => { O.r = lerp(O.r, c[0], t); O.g = lerp(O.g, c[1], t); O.b = lerp(O.b, c[2], t); };
// planks along u, laid side by side in v
function wood({ pw = 18, dark = '#2a1a10', mid = '#5b3d26', light = '#8a6440', seed = 1, gap = .5, len = 0, worn = .4, contrast = 1, nails = 0, jit = .25 } = {}) {
  const D = hex(dark), M = hex(mid), L = hex(light), GAP = [.004, .003, .004];
  return (u, v) => {
    const i = Math.floor(v / pw), fv = v - i * pw, e = Math.min(fv, pw - fv), s = seed + i * 31; let uu = u + h2(i, 7, seed) * 700, je = 99;
    if (len) { const k = Math.floor(uu / len); je = Math.min(uu - k * len, (k + 1) * len - uu); }
    let g = fv + (fbm(uu * .011, fv * .05, s, 3) - .5) * pw * .9; const kc = Math.floor(uu / 80);
    let kd = 99, kr = 1;
    if (h2(i, kc, seed + 3) < .5) { const ku = (kc + .25 + .5 * h2(i, kc, seed + 1)) * 80, kv = pw * (.28 + .44 * h2(i, kc, seed + 2)); kr = pw * (.06 + .09 * h2(i, kc, seed + 4)); const dx = (uu - ku) / 2.4, dy = fv - kv; kd = Math.hypot(dx, dy) / kr; g += (dy >= 0 ? 1 : -1) * kr * 1.7 * Math.exp(-kd * kd * .22); }
    const st = fbm(uu * .018, g * 1.35, s + 5, 4), ring = .5 + .5 * Math.sin(g * (26 / pw) + 5 * vn(uu * .012, g * .12, s)), fine = vn(uu * .09, g * 5.5, s + 9);
    let t = .5 + ((st - .5) * 1.55 + (ring - .5) * .26 + (fine - .5) * .22) * contrast + (h2(i, 3, seed) - .5) * jit; t += worn * (fbm(uu * .02, v * .03, seed + 77, 3) - .5) * .8;
    if (kd < 2.2) t -= .55 * ss(2.1, .6, kd) - .12 * Math.sin(kd * 9);
    const cr = Math.abs(g - pw * (.3 + .4 * h2(i, kc, seed + 6)) - 2 * (vn(uu * .03, 1, s + 3) - .5)); if (h2(i, kc, seed + 8) < .4 && cr < .16) t -= .5;
    t = clamp(t, 0, 1.15); if (t < .5) { setc(D); mixc(M, t * 2); } else { setc(M); mixc(L, t * 2 - 1); }
    O.du = 0; O.dv = (st - .5) * .5 + (fv < pw * .5 ? -1 : 1) * Math.exp(-e / (pw * .05)) * .8;
    const wob = gap * (.6 + .9 * vn(uu * .03, i, seed + 12)); if (e < wob || je < .35) { setc(GAP); O.ink = 1; } else { const sh = Math.exp(-(e - wob) / (pw * .055)); mixc(GAP, sh * .55); }
    if (nails) { const nu = ((uu % nails) + nails) % nails, dn = Math.min(Math.hypot(nu - nails / 2, fv - pw * .22), Math.hypot(nu - nails / 2, fv - pw * .78)); if (dn < .55) setc([.02, .018, .018]); else if (dn < 1.3) mixc(GAP, .3); }
  };
}
function plaster({ base = '#b9b3a4', stain = '#6d6250', seed = 5, crack = 1, sc = 1, brick = 0, wet = .5 } = {}) {
  const B = hex(base), S = hex(stain), S2 = hex('#7f8784');
  return (u, v) => { u /= sc; v /= sc; const wu = u + 26 * (fbmr(u * .02, v * .02, seed + 60, 3) - .5), wv = v + 26 * (fbmr(u * .02 + 9, v * .02, seed + 61, 3) - .5); const a = fbmr(wu * .016, wv * .013, seed, 5), b = fbmr(wu * .07, wv * .07, seed + 3, 5), tr = fbmr(u * .05 + v * .02, v * .16, seed + 14, 3); setc(B, .84 + .34 * (b - .5) + .20 * (tr - .5)); mixc(S2, clamp((fbmr(wu * .03, wv * .03, seed + 9, 4) - .5) * 2.6) * .4); mixc(S, ss(.46, .78, a) * .7 * (wet + .5));
    const e = .7, hB = (x, y) => fbmr(x * .10, y * .10, seed + 1, 4) * 2.2 + fbmr(x * .42, y * .42, seed + 2, 3) * .45; const h0 = hB(u, v); O.du = (hB(u + e, v) - h0) / e * 1.15; O.dv = (hB(u, v + e) - h0) / e * 1.15;
    if (crack) { const wx = u * .012 + fbmr(u * .03, v * .03, seed + 4, 4) * .9, wy = v * .012 + fbmr(u * .03, v * .03, seed + 6, 4) * .9, w = worley(wx, wy, seed + 20), m = ss(.48, .6, fbmr(u * .01, v * .01, seed + 30, 2)); const c = ss(.022, .004, w) * m * crack; mixc([.03, .025, .025], c * .85); O.dv += c * .8; }
    const ch = fbmr(u * .028, v * .028, seed + 50, 4); if (brick && ch > .655) { const k = ss(.655, .668, ch); mixc(hex('#5a4a3c'), k * .8 * (.7 + .5 * vn(u * .5, v * 1.2, seed))); O.dv += .9 * (ss(.65, .66, ch) - ss(.665, .69, ch)); } };
}
const flat = (c, k = 1) => { const C = hex(c); return () => { setc(C, k); O.du = O.dv = 0; }; };

class Plate {
  // cam {x,y,z,f,cx,cy, yaw, pitch}: a point at depth d lands at cx + f*X/d
  constructor(w, h, cam) { this.w = w; this.h = h; this.cam = cam; const cy = Math.cos(cam.yaw || 0), sy = Math.sin(cam.yaw || 0), cp = Math.cos(cam.pitch || 0), sp = Math.sin(cam.pitch || 0); this.R = [cy, 0, sy]; this.U = [sy * sp, cp, -cy * sp]; this.F = [sy * cp, -sp, -cy * cp]; this.items = []; this.occ = []; this.C = [cam.x, cam.y, cam.z]; this.nid = 1; }
  proj(p) { const q = V.sub(p, this.C), d = V.dot(q, this.F); return [this.cam.cx + this.cam.f * V.dot(q, this.R) / d, this.cam.cy - this.cam.f * V.dot(q, this.U) / d, d]; }
  quad(o, u, v, mat, opt = {}) { const lu = V.len(u), lv = V.len(v); this.items.push({ k: 'q', o, u: V.norm(u), v: V.norm(v), lu, lv, n: V.norm(V.cross(u, v)), mat, id: opt.id || this.nid++, ...opt }); return this; }
  // box from axes: c centre, X Y Z half vectors; the grain runs along the longest side
  obox(c, X, Y, Z, mat, opt = {}) { const id = opt.id || this.nid++; const F = [[Z, X, Y], [V.mul(Z, -1), V.mul(X, -1), Y], [X, V.mul(Z, -1), Y], [V.mul(X, -1), Z, Y], [Y, X, V.mul(Z, -1)], [V.mul(Y, -1), X, Z]];
    for (const [n, a, b] of F) { let u = a, v = b; if (V.len(b) > V.len(a) * 1.01) { u = b; v = V.mul(a, -1); } const o = V.sub(V.sub(V.add(c, n), u), v); this.quad(o, V.mul(u, 2), V.mul(v, 2), mat, { ...opt, id, off: h2(id, this.items.length, 3) * 40 }); }
    if (!opt.noShadow) this.occ.push({ c, a: [V.norm(X), V.norm(Y), V.norm(Z)], h: [V.len(X), V.len(Y), V.len(Z)] }); return this; }
  box(x0, y0, z0, x1, y1, z1, mat, opt) { return this.obox([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [(x1 - x0) / 2, 0, 0], [0, (y1 - y0) / 2, 0], [0, 0, (z1 - z0) / 2], mat, opt); }
  // upright round post / turned part: radius function r(y01)
  post(x, y0, y1, z, r, mat, opt = {}) { this.items.push({ k: 'c', x, z, y0, y1, r, mat, id: opt.id || this.nid++, rm: Math.max(...[...Array(21)].map((_, i) => r(i / 20))), ...opt }); return this; }
  // relief y = H(x,z) over a rectangle, marched along the ray
  relief(x0, z0, x1, z1, H, ymin, ymax, mat, opt = {}) { const n = opt.n || 420, m = opt.m || 420, G = new Float32Array((n + 1) * (m + 1)); for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) G[j * (n + 1) + i] = H(lerp(x0, x1, i / n), lerp(z0, z1, j / m));
    const at = (x, z) => { const a = clamp((x - x0) / (x1 - x0)) * n, b = clamp((z - z0) / (z1 - z0)) * m, i = Math.min(n - 1, a | 0), j = Math.min(m - 1, b | 0), fx = a - i, fz = b - j, k = j * (n + 1) + i; return (G[k] * (1 - fx) + G[k + 1] * fx) * (1 - fz) + (G[k + n + 1] * (1 - fx) + G[k + n + 2] * fx) * fz; };
    this.items.push({ k: 'h', x0, z0, x1, z1, at, ymin, ymax, mat, id: opt.id || this.nid++, ...opt }); return at; }
  occluded(p, d, len) { for (const b of this.occ) { const q = V.sub(p, b.c); let t0 = .4, t1 = len; let ok = true; for (let i = 0; i < 3 && ok; i++) { const o = V.dot(q, b.a[i]), e = V.dot(d, b.a[i]); if (Math.abs(e) < 1e-6) { if (Math.abs(o) > b.h[i]) ok = false; } else { let a = (-b.h[i] - o) / e, c = (b.h[i] - o) / e; if (a > c) [a, c] = [c, a]; if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) ok = false; } } if (ok) return true; } return false; }
  // shade(p, n, id, it) -> array of G [r,g,b] light amounts. Returns G pictures (float linear) + ink + depth
  paint(G, shade, { passes = 4, onlyIds = null } = {}) {
    const { w, h, cam } = this, N = w * h, out = [...Array(G)].map(() => new Float32Array(N * 3)), ink = new Float32Array(N), cov = new Float32Array(N); this.depth = new Float32Array(N); this.ids = new Int32Array(N);
    const J = [[.125, .625], [.625, .125], [.875, .625], [.375, .875], [.5, .5], [.1, .1], [.9, .9], [.3, .35]];
    for (let ps = 0; ps < passes; ps++) {
      const dep = new Float32Array(N).fill(1e9), who = new Int32Array(N).fill(-1), na = new Float32Array(N), nb = new Float32Array(N), nc = new Float32Array(N), idb = new Int32Array(N);
      const [jx, jy] = passes === 1 ? [.5, .5] : J[ps % 8];
      const ray = (x, y) => { const a = (x + jx - cam.cx) / cam.f, b = -(y + jy - cam.cy) / cam.f; return [this.F[0] + a * this.R[0] + b * this.U[0], this.F[1] + a * this.R[1] + b * this.U[1], this.F[2] + a * this.R[2] + b * this.U[2]]; };
      this.items.forEach((it, q) => {
        let x0 = 0, y0 = 0, x1 = w - 1, y1 = h - 1; const box = P => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9, behind = false; for (const p of P) { const s = this.proj(p); if (s[2] < 1) { behind = true; break; } a = Math.min(a, s[0]); b = Math.min(b, s[1]); c = Math.max(c, s[0]); d = Math.max(d, s[1]); } if (!behind) { x0 = Math.max(0, Math.floor(a) - 1); y0 = Math.max(0, Math.floor(b) - 1); x1 = Math.min(w - 1, Math.ceil(c) + 1); y1 = Math.min(h - 1, Math.ceil(d) + 1); } };
        if (it.k === 'q') { const U2 = V.mul(it.u, it.lu), V2 = V.mul(it.v, it.lv); box([it.o, V.add(it.o, U2), V.add(it.o, V2), V.add(V.add(it.o, U2), V2)]); const oc = V.dot(V.sub(it.o, this.C), it.n); if (!it.two && oc > 0) return;
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const d = ray(x, y), dn = V.dot(d, it.n); if (Math.abs(dn) < 1e-7) continue; const t = oc / dn, k = y * w + x; if (t < .5 || t >= dep[k]) continue; const px = this.C[0] + d[0] * t - it.o[0], py = this.C[1] + d[1] * t - it.o[1], pz = this.C[2] + d[2] * t - it.o[2]; const a = px * it.u[0] + py * it.u[1] + pz * it.u[2]; if (a < 0 || a > it.lu) continue; const b = px * it.v[0] + py * it.v[1] + pz * it.v[2]; if (b < 0 || b > it.lv) continue; if (it.clip && !it.clip(a, b)) continue; dep[k] = t; who[k] = q; na[k] = a; nb[k] = b; idb[k] = it.id; } }
        else if (it.k === 'c') { box([[it.x - it.rm, it.y0, it.z - it.rm], [it.x + it.rm, it.y0, it.z + it.rm], [it.x - it.rm, it.y1, it.z - it.rm], [it.x + it.rm, it.y1, it.z + it.rm]]);
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const d = ray(x, y), k = y * w + x; let ox = this.C[0] - it.x, oz = this.C[2] - it.z, R = it.rm, t = 0, hit = false; for (let i = 0; i < 4; i++) { const A = d[0] * d[0] + d[2] * d[2], B = ox * d[0] + oz * d[2], CC = ox * ox + oz * oz - R * R, D = B * B - A * CC; if (D < 0) { hit = false; break; } t = (-B - Math.sqrt(D)) / A; const yy = this.C[1] + d[1] * t; if (yy < it.y0 || yy > it.y1) { hit = false; break; } R = it.r((yy - it.y0) / (it.y1 - it.y0)); hit = true; } if (!hit || t >= dep[k]) continue; dep[k] = t; who[k] = q; idb[k] = it.id; na[k] = this.C[1] + d[1] * t; nb[k] = Math.atan2(this.C[0] + d[0] * t - it.x, this.C[2] + d[2] * t - it.z); } }
        else { const Q = []; for (const X of [it.x0, it.x1]) for (const Y of [it.ymin, it.ymax]) for (const Z of [it.z0, it.z1]) Q.push([X, Y, Z]); box(Q);
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const d = ray(x, y), k = y * w + x; let ta = .5, tb = 1e9; const sl = (o, e, a, b) => { if (Math.abs(e) < 1e-9) { if (o < a || o > b) tb = -1; return; } let p = (a - o) / e, r = (b - o) / e; if (p > r) [p, r] = [r, p]; if (p > ta) ta = p; if (r < tb) tb = r; }; sl(this.C[0], d[0], it.x0, it.x1); sl(this.C[2], d[2], it.z0, it.z1); sl(this.C[1], d[1], it.ymin, it.ymax); if (ta >= tb || ta >= dep[k]) continue;
            const st = it.steps || 90, dt = (tb - ta) / st; let t = ta, pt = ta, hit = false; for (let i = 0; i <= st; i++) { const X = this.C[0] + d[0] * t, Y = this.C[1] + d[1] * t, Z = this.C[2] + d[2] * t; if (Y < it.at(X, Z)) { hit = i > 0 || Y > it.at(X, Z) - 2; break; } pt = t; t += dt; } if (!hit) continue; for (let i = 0; i < 7; i++) { const m = (pt + t) / 2, X = this.C[0] + d[0] * m, Y = this.C[1] + d[1] * m, Z = this.C[2] + d[2] * m; if (Y < it.at(X, Z)) t = m; else pt = m; } if (t >= dep[k]) continue; if (it.cut && it.cut(this.C[0] + d[0] * t, this.C[2] + d[2] * t)) continue; dep[k] = t; who[k] = q; idb[k] = it.id; na[k] = this.C[0] + d[0] * t; nb[k] = this.C[2] + d[2] * t; } }
      });
      const NX = new Float32Array(N), NY = new Float32Array(N), NZ = new Float32Array(N), MI = new Float32Array(N);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x, q = who[k]; if (q < 0) continue; const it = this.items[q]; if (onlyIds && !onlyIds.has(it.id)) continue; const d = ray(x, y), t = dep[k], p = [this.C[0] + d[0] * t, this.C[1] + d[1] * t, this.C[2] + d[2] * t]; let n, U3, V3; O.du = O.dv = O.er = O.eg = O.eb = O.ink = 0;
        if (it.k === 'q') { n = it.n; U3 = it.u; V3 = it.v; it.mat(na[k] + (it.off || 0), nb[k] + (it.voff || 0), p); }
        else if (it.k === 'c') { const a = nb[k], f = (na[k] - it.y0) / (it.y1 - it.y0), dr = (it.r(Math.min(1, f + .01)) - it.r(Math.max(0, f - .01))) / (.02 * (it.y1 - it.y0)); n = V.norm([Math.sin(a), -dr, Math.cos(a)]); U3 = [0, 1, 0]; V3 = [Math.cos(a), 0, -Math.sin(a)]; it.mat(na[k], a * it.rm, p); }
        else { const e = it.eps || .5, X = na[k], Z = nb[k]; n = V.norm([it.at(X - e, Z) - it.at(X + e, Z), 2 * e, it.at(X, Z - e) - it.at(X, Z + e)]); U3 = [1, 0, 0]; V3 = [0, 0, 1]; it.mat(X, Z, p, n); }
        if (it.k === 'q' && V.dot(n, d) > 0) n = V.mul(n, -1); NX[k] = n[0]; NY[k] = n[1]; NZ[k] = n[2]; const nn = V.norm([n[0] - U3[0] * O.du - V3[0] * O.dv, n[1] - U3[1] * O.du - V3[1] * O.dv, n[2] - U3[2] * O.du - V3[2] * O.dv]);
        const r = O.r, g = O.g, b = O.b, er = O.er, eg = O.eg, eb = O.eb; MI[k] = O.ink; const Ls = shade(p, nn, it.id, it, n); for (let q2 = 0; q2 < G; q2++) { const L = Ls[q2]; out[q2][k * 3] += r * L[0]; out[q2][k * 3 + 1] += g * L[1]; out[q2][k * 3 + 2] += b * L[2]; } out[0][k * 3] += er; out[0][k * 3 + 1] += eg; out[0][k * 3 + 2] += eb; cov[k] += 1; if (ps === 0) { this.depth[k] = t; this.ids[k] = it.id; } }
      // ink where one thing ends and another begins, and along sharp folds
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const k = y * w + x; let e = 0; for (const j of [k + 1, k + w]) { if (idb[j] !== idb[k]) e = this.nosil?.has(idb[j]) || this.nosil?.has(idb[k]) ? 0 : 1; else { const dn = (this.ground?.has(idb[k]) ? .55 : 1) * (1 - (NX[k] * NX[j] + NY[k] * NY[j] + NZ[k] * NZ[j])); if (dn > .10) e = Math.max(e, clamp(dn * 3.2)); if (Math.abs(dep[k] - dep[j]) > .06 * dep[k] && !this.ground?.has(idb[k])) e = 1; } } ink[k] += Math.max(e, MI[k] < 1 ? MI[k] : 0); }
    }
    for (const g of out) for (let i = 0; i < g.length; i++) g[i] /= passes; for (let i = 0; i < N; i++) { ink[i] /= passes; cov[i] /= passes; } this.cov = cov; this.inkmap = ink; return out;
  }
}
// ---------------------------------------------------------------- finish: tone, brush, ink
function kuwahara(src, w, h, r) { // 4-sector brush smoothing on [0..1] rgb, with summed tables
  const W1 = w + 1, S = [0, 1, 2].map(() => new Float64Array(W1 * (h + 1))), Q = new Float64Array(W1 * (h + 1)); for (let y = 0; y < h; y++) { const a = [0, 0, 0]; let q = 0; for (let x = 0; x < w; x++) { const k = (y * w + x) * 3, l = .3 * src[k] + .59 * src[k + 1] + .11 * src[k + 2]; q += l * l; for (let c = 0; c < 3; c++) { a[c] += src[k + c]; S[c][(y + 1) * W1 + x + 1] = S[c][y * W1 + x + 1] + a[c]; } Q[(y + 1) * W1 + x + 1] = Q[y * W1 + x + 1] + q; } }
  const out = new Float32Array(src.length), box = (T, x0, y0, x1, y1) => T[y1 * W1 + x1] - T[y0 * W1 + x1] - T[y1 * W1 + x0] + T[y0 * W1 + x0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let wr = 0, wg = 0, wb = 0, ws = 0; for (let s = 0; s < 4; s++) { const x0 = Math.max(0, s & 1 ? x : x - r), x1 = Math.min(w, (s & 1 ? x + r : x) + 1), y0 = Math.max(0, s & 2 ? y : y - r), y1 = Math.min(h, (s & 2 ? y + r : y) + 1), n = (x1 - x0) * (y1 - y0), R = box(S[0], x0, y0, x1, y1) / n, G = box(S[1], x0, y0, x1, y1) / n, B = box(S[2], x0, y0, x1, y1) / n, l = .3 * R + .59 * G + .11 * B, v = Math.max(0, box(Q, x0, y0, x1, y1) / n - l * l), k = 1 / (1e-5 + Math.pow(v, 1.6) * 4000); wr += R * k; wg += G * k; wb += B * k; ws += k; } const k = (y * w + x) * 3; out[k] = wr / ws; out[k + 1] = wg / ws; out[k + 2] = wb / ws; } return out; }
function blur1(a, w, h, r) { const t = new Float32Array(a.length), o = new Float32Array(a.length), n = 2 * r + 1; for (let y = 0; y < h; y++) { const k = y * w; let s = 0; for (let i = -r; i <= r; i++) s += a[k + clamp(i, 0, w - 1)]; for (let x = 0; x < w; x++) { t[k + x] = s / n; s += a[k + Math.min(w - 1, x + r + 1)] - a[k + Math.max(0, x - r)]; } } for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += t[clamp(i, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = s / n; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } } return o; }
const tone = x => { x = Math.max(0, x); x = x * (1 + x * .18) / (1 + x * .85); return Math.pow(x, 1 / 2.2); };
function finish(lin, w, h, { ink = null, inkA = .8, inkC = [.03, .03, .05], brush = 3, sharpen = .35, gain = 1, seed = 1 } = {}) {
  let s = new Float32Array(lin.length); for (let i = 0; i < s.length; i++) s[i] = tone(lin[i] * gain); if (brush) { const k = kuwahara(s, w, h, brush); for (let i = 0; i < s.length; i++) s[i] = lerp(k[i], s[i], sharpen); }
  if (ink) { const b = blur1(ink, w, h, 1); for (let i = 0; i < w * h; i++) { const x = i % w, y = (i / w) | 0, a = clamp(b[i] * 2.1 * (.55 + .9 * vn(x * .018, y * .018, seed))) * inkA; for (let c = 0; c < 3; c++) s[i * 3 + c] = lerp(s[i * 3 + c], s[i * 3 + c] * .18 + inkC[c] * .25, a); } } return s;
}
function save(file, s, w, h, alpha) { const ch = alpha ? 4 : 3, buf = Buffer.alloc(w * h * ch); for (let i = 0; i < w * h; i++) { const d = (h2(i, 5, 9) - .5) / 255; for (let c = 0; c < 3; c++) buf[i * ch + c] = clamp(s[i * 3 + c] + d) * 255 + .5; if (alpha) buf[i * 4 + 3] = clamp(alpha[i]) * 255 + .5; } const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', alpha ? 'rgba' : 'rgb24', '-s', `${w}x${h}`, '-i', '-', ...(file.endsWith('.jpg') ? ['-q:v', '2', '-pix_fmt', 'yuvj444p'] : []), file], { input: buf, maxBuffer: 1 << 30 }); if (r.status) throw new Error(String(r.stderr)); console.log(file.split('/').pop(), w + 'x' + h, (fs.statSync(file).size / 1e6).toFixed(1) + 'MB'); }
module.exports = { clamp, lerp, ss, h2, vn, fbm, fbmr, worley, hex, V, O, setc, mixc, wood, plaster, flat, Plate, finish, save, kuwahara, blur1, tone };
