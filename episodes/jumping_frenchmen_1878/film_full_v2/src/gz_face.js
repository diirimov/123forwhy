// JUMPING FRENCHMEN: one line changed from the Gelastic Seizures rig: P.crook bends the bridge of a nose that was broken once.
// ============================================================================
// GELASTIC SEIZURES · the face. One anatomical rig for the whole cast, in the house ink-and-gradient style.
// Every feature is a set of points on a head in space (x right, y down, z to us; the eye line is y = 0). gzP turns the
// head by yaw and pitch and projects, so lids, lips, freckles and tears all stay on the face as it moves.
// The controls are INDEPENDENT, because in this story the mouth and the eyes do not agree:
//   browIn browOut browPinch (per side: browInL/R add)   lidU lidL blink   lookX lookY pupil
//   smile wide open upper press sad tremble               cheek nose       tearL tearR dropL dropR wet   swallow flush
// ============================================================================
'use strict';
const ttHex = a => '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
function gsCol(c, a = 1) { if (typeof c === 'string' && c[0] === 'r') { const v = c.match(/[\d.]+/g).map(Number); return `rgba(${v[0]},${v[1]},${v[2]},${a})`; } return col(c, a); }
const cm = (a, b, k) => ttHex(mix(a, b, k));                     // hex in, hex out
const GS_SKIN = { harry: { light: '#f6d2b2', base: '#e0a983', dark: '#8a4a34' } };
const GZE0 = { yaw: 0, pitch: 0, roll: 0, browIn: 0, browOut: 0, browPinch: 0, browInL: 0, browInR: 0, lidU: 1, lidL: 0, blink: 0, lookX: 0, lookY: 0, pupil: 1,
    smile: 0, wide: 0, open: 0, upper: 0, press: 0, sad: 0, tremble: 0, cheek: 0, nose: 0, tearL: 0, tearR: 0, dropL: 0, dropR: 0, wet: 0, swallow: 0, flush: 0, breath: 0, hair: 0, clench: 0, skew: 0, noLow: 0,
    lidUL: 0, lidUR: 0, lidLL: 0, lidLR: 0, blinkL: 0, blinkR: 0, mL: 0, mR: 0, jawX: 0, lidTr: 0, browOutL: 0, browOutR: 0 };   // V2: each eye, each corner of the mouth and the jaw on its own
// ---------------------------------------------------------------- the cast. hw: half width, crown, chin; e*: eyes; all in head units (boy's head = 420 high)
const GZ_CAST = {   // hs: head size against the body. V2: house proportions (longer face, squarer jaw, small hooded eyes, modelled nose)
    boy: { age: 8, hs: 0.92, skin: { light: '#eec29c', base: '#d2966e', dark: '#6a3524', blush: '#b8503e' }, hair: ['#1a0f0a', '#35200f', '#6f4726'], iris: ['#241107', '#5e3416', '#a86a30'], hw: 150, crown: -232, chin: 199, jaw: 0.93, ex: 64, ew: 37, eh: 1.04, ir: 18.5, by: -52, bw: 11, bl: 0.92, ny: 74, nw: 0.92, my: 121, mw: 50, lip: ['#b06a5c', '#8a4a42'], lipT: 0.9, freckles: 34, lash: 0.2, hairFn: 'boy', ear: 1, neck: 60 },
    mother: { age: 33, hs: 0.8, skin: { light: '#ecc4a4', base: '#cc9672', dark: '#63352a', blush: '#b04a40' }, hair: ['#25100a', '#54281a', '#98552f'], iris: ['#161e12', '#465a34', '#86985c'], hw: 142, crown: -226, chin: 220, jaw: 0.85, ex: 59, ew: 31.5, eh: 0.9, ir: 14.5, by: -47, bw: 7.5, bl: 0.95, ny: 86, nw: 0.94, my: 142, mw: 49, lip: ['#a8524a', '#7a332f'], lipT: 1.2, freckles: 0, lash: 0.72, hairFn: 'mother', ear: 0.5, neck: 56 },
    sister: { age: 12, hs: 0.88, skin: { light: '#efc8a6', base: '#d59d78', dark: '#6c3a2a', blush: '#b8523f' }, hair: ['#2c1b0e', '#664522', '#a97a42'], iris: ['#141d28', '#33536b', '#7296ae'], hw: 146, crown: -228, chin: 201, jaw: 0.88, ex: 61, ew: 33.5, eh: 0.96, ir: 16.5, by: -50, bw: 7, bl: 0.93, ny: 80, nw: 0.9, my: 131, mw: 45, lip: ['#b0625a', '#86443f'], lipT: 1.0, freckles: 12, lash: 0.55, hairFn: 'sister', ear: 1, neck: 52 },
};
// ---------------------------------------------------------------- projection
const gzZ = (x, y) => 152 * Math.sqrt(Math.max(0.03, 1 - (x / 186) ** 2 - ((y + 20) / 275) ** 2));
function gzCam(e) { const a = clamp(e.yaw, -0.75, 0.75), p = clamp(e.pitch, -0.5, 0.5); return { sa: Math.sin(a), ca: Math.cos(a), sp: Math.sin(p), cp: Math.cos(p), a, p }; }
function gzP(C, x, y, z) { if (z === undefined) z = gzZ(x, y); const X = x * C.ca + z * C.sa, Z = z * C.ca - x * C.sa; return [X, y * (0.5 + 0.5 * C.cp) + Z * C.sp * 0.75, Z]; }
const gzPath = (ctx, P, close = false, k = 0.5) => smoothPath(ctx, P, close, k);
function gzRib(ctx, P, w0, wm, w1) {           // a tapered brush stroke through points (house ink has weight)
    const n = P.length, A = [], B = []; for (let i = 0; i < n; i++) { const p = P[Math.max(0, i - 1)], q = P[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = i / (n - 1), w = (u < 0.5 ? lerp(w0, wm, smooth(u * 2)) : lerp(wm, w1, smooth(u * 2 - 1))) / 2; A.push([P[i][0] - (q[1] - p[1]) / l * w, P[i][1] + (q[0] - p[0]) / l * w]); B.push([P[i][0] + (q[1] - p[1]) / l * w, P[i][1] - (q[0] - p[0]) / l * w]); }
    smoothPath(ctx, A.concat(B.reverse()), true, 0.5); ctx.fill();
}
// ---------------------------------------------------------------- skull and jaw outline (front points turned; the far cheek is modelled)
function gzOutline(P, C, e) {
    const jx = e.jawX || 0, j = P.jaw, w = P.hw, oy = 30 * e.open + 5 * e.smile * 0, ck = 9 * e.cheek, ch = P.chin + oy, a = C.sa, f = a >= 0 ? 1 : -1, ay = Math.abs(a);
    const R = [[0, P.crown, 0], [w * 0.52, P.crown + 14, 0], [w * 0.88, P.crown + 74, 0], [w * 1.0, -76, 0], [w * 0.985, -8, 12], [w * 0.975 + ck * 0.8, 50, 24], [w * (0.45 + 0.475 * j) + ck * 0.6 + 4 * e.clench, 100 + oy * 0.25, 42], [w * 0.75 * j + ck * 0.2 + 5 * e.clench, 148 + (P.chin - 190) * 0.7 + oy * 0.62, 64], [w * 0.41 * j, ch - 9, 86], [0, ch, 94]];
    const pt = ([x, y, z], s) => { const far = s === f; let X = s * x * (1 - (far ? 0.03 : 0.0) * ay) + z * a + jx * clamp((y - 96) / 70); { const ex_ = Math.max(0, e.cheek + (s < 0 ? e.cheekL || 0 : e.cheekR || 0)); X += s * 7 * ex_ * Math.exp(-(((y - 56) / 24) ** 2)); X -= s * 4 * e.open * Math.exp(-(((y - 118) / 26) ** 2)); } if (far) { X -= s * ay * 9 * Math.exp(-(((y + 14) / 26) ** 2)); X += s * ay * 7 * Math.exp(-(((y - 50) / 34) ** 2)); } return [X, y * (0.5 + 0.5 * C.cp) + z * C.sp * 0.75 - (y < 0 ? 0 : 0)]; };
    const L = R.slice(1, -1).map(q => pt(q, -1)).reverse(); return [pt(R[0], 1), ...R.slice(1, -1).map(q => pt(q, 1)), pt(R[9], 1), ...L];
}
// ---------------------------------------------------------------- eye
function gzEye(ctx, P, C, e, s, Lt, t) {
    { const L = s < 0, q = e; e = Object.assign({}, q, { lidU: q.lidU + (L ? q.lidUL : q.lidUR), lidL: clamp(q.lidL + (L ? q.lidLL : q.lidLR) + q.lidTr * 0.10 * Math.sin(t * 61 + s), 0, 1.1), blink: clamp(q.blink + (L ? q.blinkL : q.blinkR)) }); }
    const S = P.skin, cx = s * P.ex, ew = P.ew, bl = clamp(e.blink), far = s * C.sa > 0 ? Math.abs(C.sa) : 0;
    const lk = e.lookY * 5, kk = ew / 43, hu = kk * (26 * P.eh * e.lidU - Math.max(0, lk) * 0.9), hl = kk * (15.5 * P.eh * (1 - 0.82 * e.lidL) + 1.5), cheekUp = 5 * e.cheek;
    const yb = u => (s * u > 0 ? -2.5 * Math.abs(u) : 5 * Math.abs(u)) - cheekUp * 0.4;       // the outer corner sits a little higher
    const lowY = u => yb(u) + hl * (1 - Math.abs(u) ** 2.3) - (e.lidL * 3) * (1 - u * u);
    const upO = u => yb(u) - hu * (1 - Math.abs(u + s * 0.1) ** 2.3 / (1.1 ** 2.3)) - (e.browIn > 0 ? s * -u * 2.6 * e.browIn : 0);
    const upY = u => lerp(upO(u), lowY(u) - 1.2, bl);
    const N = 12, up = [], lo = [], cr = [], q = (u, y, dz = 0) => gzP(C, cx + u * ew, y, gzZ(cx + u * ew, y) * 0.96 + dz);
    for (let i = 0; i <= N; i++) { const u = -1 + 2 * i / N; up.push(q(u, upY(u), 4)); lo.push(q(u, lowY(u), 2)); }
    const eye = () => gzPath(ctx, up.concat(lo.slice(1, -1).reverse()), true, 0.5);
    // socket: a soft warm hollow above and to the nose side
    { const c = gzP(C, cx - s * 12, -24), c2 = gzP(C, cx, 24); ctx.fillStyle = rg(ctx, c[0], c[1], 4, 62, [[0, col(S.dark, 0.22)], [0.50, col(S.dark, 0.17)], [0.66, col(S.dark, 0.07)], [1, col(S.dark, 0)]]); ctx.fillRect(c[0] - 70, c[1] - 70, 140, 140);
      ctx.fillStyle = rg(ctx, c2[0], c2[1], 4, 46, [[0, col('#a8484a', 0.17 + 0.3 * e.wet)], [1, col('#a8484a', 0)]]); ctx.fillRect(c2[0] - 60, c2[1] - 50, 120, 100); }
    if (bl < 0.93) {
        eye(); ctx.fillStyle = '#f1e9de'; ctx.fill(); ctx.save(); eye(); ctx.clip();
        const mid = q(0, 0), k = Math.max(0.55, 1 - far * 0.5);
        ctx.fillStyle = lg(ctx, mid[0] - ew, 0, mid[0] + ew, 0, [[0, 'rgba(120,70,60,0.42)'], [0.28, 'rgba(120,70,60,0)'], [0.72, 'rgba(120,70,60,0)'], [1, 'rgba(120,70,60,0.42)']]); ctx.fillRect(mid[0] - 70, mid[1] - 60, 140, 120);
        if (e.wet > 0.05) { const r = rngFrom(11 + s); ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const sd = r() < 0.5 ? -1 : 1, a = q(sd * 0.98, (r() - 0.5) * 16), b = q(sd * (0.55 + r() * 0.12), (r() - 0.5) * 18), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (r() - 0.5) * 8]; ctx.strokeStyle = `rgba(190,60,56,${0.42 * e.wet})`; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.stroke(); } }
        const [ix, iy] = gzP(C, cx + e.lookX * 15.5 * kk, -4 * kk + e.lookY * 10 * kk, gzZ(cx, 0)), R = P.ir;
        ctx.save(); ctx.translate(ix, iy); ctx.scale(k * (1 - 0.1 * Math.abs(e.lookX)), 1);
        ctx.fillStyle = rg(ctx, 0, R * 0.32, R * 0.12, R, [[0, cm(P.iris[2], P.iris[1], 0.25)], [0.5, P.iris[1]], [0.8, P.iris[0]], [1, '#0c0605']]); ellipse(ctx, 0, 0, R, R); ctx.fill();
        { const r = rngFrom(5); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + r() * 0.1, r0 = R * (0.46 + r() * 0.08), r1 = R * (0.72 + r() * 0.2); ctx.strokeStyle = col(r() < 0.5 ? P.iris[2] : P.iris[0], 0.42); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); } }
        ctx.fillStyle = '#0c0504'; ellipse(ctx, 0, 0, R * 0.42 * e.pupil, R * 0.42 * e.pupil); ctx.fill(); ctx.restore();
        // the lid's shadow on the ball
        ctx.save(); ctx.lineWidth = 15; ctx.strokeStyle = 'rgba(40,14,12,0.55)'; ctx.filter = 'blur(4px)'; gzPath(ctx, up); ctx.stroke(); ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,0.97)'; ellipse(ctx, ix + (Lt.x ?? 0.5) * R * 0.40, iy - R * 0.42, R * 0.25 * k, R * 0.23); ctx.fill();
        ctx.fillStyle = col(Lt.glint || '#ffe2b0', 0.6); ellipse(ctx, ix - (Lt.x ?? 0.5) * R * 0.38, iy + R * 0.42, R * 0.15, R * 0.11); ctx.fill();
        // the tear line: a wet meniscus that thickens before it falls
        const tr = s < 0 ? e.tearL : e.tearR; if (tr > 0.02 || e.wet > 0.05) { const h = 2 + 3.6 * tr, W2 = lo.map(([x, y], i) => [x, y - h * (0.35 + 0.65 * Math.sin(Math.PI * clamp(i / N)))]); gzPath(ctx, lo.concat(W2.reverse()), true, 0.5); ctx.fillStyle = lg(ctx, 0, lo[6][1] - h, 0, lo[6][1], [[0, 'rgba(255,255,255,0.75)'], [0.35, 'rgba(210,228,240,0.28)'], [1, 'rgba(255,255,255,0.6)']]); ctx.globalAlpha = 0.5 + 0.5 * tr; ctx.fill(); ctx.globalAlpha = 1; }
        { const c = q(-s * 0.93, 3); ctx.fillStyle = 'rgba(222,130,120,0.9)'; ellipse(ctx, c[0], c[1], 6, 5); ctx.fill(); }
        ctx.restore();
    }
    // the lid itself: a plane of darker skin between the crease and the lashes, and the bag beneath
    { const F = [], fo = 10 * kk + 3; for (let i = 0; i <= N; i++) { const u = -1 + 2 * i / N; F.push(q(u * 1.04, lerp(upO(u), upY(u), 0.5) - fo * (0.35 + 0.65 * (1 - u * u)))); } gzPath(ctx, F.concat(up.slice().reverse()), true, 0.5); ctx.fillStyle = col(cm(S.dark, '#7a2f2a', 0.35), 0.5); ctx.fill(); const c2 = q(0, lowY(0) + 13); ctx.save(); ctx.filter = 'blur(4px)'; ctx.fillStyle = col(cm(S.dark, '#5a2030', 0.4), 0.3 + 0.12 * e.wet); ellipse(ctx, c2[0], c2[1], ew * 0.8, 6.5); ctx.fill(); ctx.restore(); }
    // lids: crease, lower rim, the lash line with weight
    ctx.lineCap = 'round'; const fold = 9 * kk + 3 + 5 * (1 - clamp(e.lidU, 0, 1.3)) + 6 * bl; ctx.fillStyle = col(cm(S.dark, '#1a0806', 0.35), 0.85);
    { const F = []; for (let i = 1; i < N; i++) { const u = -1 + 2 * i / N; F.push(q(u * 1.02, lerp(upO(u), upY(u), 0.55) - fold * (0.5 + 0.5 * (1 - u * u)))); } gzRib(ctx, F, 0.8, 3.2, 0.8); }
    { const F = []; for (let i = 2; i <= N - 1; i++) { const u = -1 + 2 * i / N; F.push(q(u, lowY(u) + 9 + 5 * e.cheek + 2 * (1 - u * u))); } ctx.fillStyle = col(S.dark, 0.2 + 0.25 * e.lidL + 0.1 * e.wet); gzRib(ctx, F, 0.6, 2.6, 0.6); }
    ctx.strokeStyle = cm(S.dark, '#1a0806', 0.45); ctx.lineWidth = 2; gzPath(ctx, lo); ctx.stroke();
    ctx.fillStyle = cm(P.hair[0], '#000000', 0.35); const U = s > 0 ? up : up.slice().reverse(); gzRib(ctx, U.concat([[U[N][0] + s * (P.lash > 0.3 ? 7 : 4.5), U[N][1] - (P.lash > 0.3 ? 4 : 1)]]), 2.4, P.lash > 0.3 ? 5.8 : 5.2, 2);
    { const tr = s < 0 ? e.tearL : e.tearR; if (tr > 0.12) { const b = q(s * 0.34, lowY(s * 0.34) + 1.5, 5), r = 2.5 + 6.2 * tr; ctx.save(); ctx.translate(b[0], b[1]); ctx.fillStyle = 'rgba(120,50,44,0.30)'; ellipse(ctx, 1, r * 0.55, r * 1.5, r * 0.75); ctx.fill(); ctx.beginPath(); ctx.moveTo(-r * 1.9, -1); ctx.bezierCurveTo(-r, 0, -r * 1.05, r * 1.05, 0, r * 1.1); ctx.bezierCurveTo(r * 1.05, r * 1.05, r, 0, r * 1.9, -1); ctx.quadraticCurveTo(0, -r * 0.55, -r * 1.9, -1); ctx.closePath(); ctx.fillStyle = lg(ctx, 0, -r * 0.4, 0, r * 1.1, [[0, 'rgba(255,255,255,0.35)'], [0.5, 'rgba(226,240,250,0.55)'], [1, 'rgba(255,255,255,0.95)']]); ctx.fill(); ctx.strokeStyle = 'rgba(130,70,60,0.4)'; ctx.lineWidth = 0.9; ctx.stroke(); ctx.fillStyle = '#fff'; ellipse(ctx, (Lt.x ?? 0.5) * r * 0.7, r * 0.18, r * 0.27, r * 0.22); ctx.fill(); ctx.restore(); } }
    if (P.lash > 0.3) { ctx.strokeStyle = cm(P.hair[0], '#000000', 0.35); for (let i = 0; i < 7; i++) { const u = 0.28 + i * 0.115, p = q(s * u, upY(s * u), 4), l = (4 + 6 * u) * P.lash; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[0] + s * l * 0.45, p[1] - l * 0.3 * (1 - 1.6 * bl), p[0] + s * l * 0.85, p[1] - l * 0.85 * (1 - 1.9 * bl)); ctx.stroke(); } }
}
// ---------------------------------------------------------------- brow: a drawn shape of hairs with a real inner and outer end
function gzBrow(ctx, P, C, e, s) {
    const bi = clamp(e.browIn + (s < 0 ? e.browInL : e.browInR), -1.2, 1.4), bo = e.browOut + (s < 0 ? e.browOutL : e.browOutR), by = P.by - 5 * Math.max(0, e.lidU - 1), px = 9 * e.browPinch, w = P.bw;
    const pt = (x, y) => gzP(C, s * x * P.bl, y), S0 = [pt(26 - px, by + 6 - 25 * bi), pt(48 - px * 0.6, by - 3 - 15 * bi - 4 * bo), pt(76, by - 8 - 3 * bi - 11 * bo), pt(101, by - 3 + 6 * bi - 14 * bo), pt(121, by + 8 + 8 * bi - 12 * bo)];
    ctx.save(); ctx.filter = 'blur(0.5px)'; ctx.fillStyle = P.hair[0]; ctx.globalAlpha = 0.93;
    const D = []; for (let i = 0; i < S0.length; i++) D.push(S0[i]); gzRib(ctx, D, w * 0.78, w * 1.05, w * 0.18); ctx.restore();
    const r = rngFrom(31 + s); ctx.lineCap = 'round'; for (let i = 0; i < 15; i++) { const u = 0.1 + r() * 0.86, k = u * 4, j = Math.min(3, Math.floor(k)), f = k - j, x = lerp(S0[j][0], S0[j + 1][0], f), y = lerp(S0[j][1], S0[j + 1][1], f) + (r() - 0.5) * w * (1 - u * 0.7), l = 5 + 5 * (1 - u); ctx.strokeStyle = r() < 0.5 ? col(P.hair[2], 0.4) : col(P.hair[0], 0.9); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + s * l * 0.4, y - l * 0.6 * (1 - u * 1.4), x + s * l, y - l * 0.4 * (1 - u * 2.2)); ctx.stroke(); }
    // what the brow does to the forehead: fear lifts and knits it
    const S = P.skin; if (e.browPinch > 0.05) { const a = pt(16 - px * 0.6, by - 24), b = pt(13, by + 4), c = pt(18, by + 26); ctx.fillStyle = col(cm(S.dark, '#1a0806', 0.2), 0.62 * e.browPinch); gzRib(ctx, [a, b, c], 0.8, 3, 0.8); }
    if (bi > (P.age > 20 ? 0.2 : 0.95)) for (let i = 0; i < 2 + (P.age > 20); i++) { const y = by - 40 - i * 17 - 13 * bi; ctx.fillStyle = col(S.dark, (0.5 - i * 0.1) * clamp(bi)); gzRib(ctx, [pt(2, y - 2 - 3 * bi), pt(28, y - 4 - 3 * bi), pt(62 - i * 8, y + 7)], 1.2, 3.2, 0.6); }
}
// ---------------------------------------------------------------- nose
function gzNose(ctx, P, C, e, Lt) {
    const S = P.skin, lx = Lt.x ?? 0.5, ny = P.ny - 3 * e.nose, k = P.nw, fl = 1 + 0.16 * e.nose + 0.05 * e.smile, ink = cm(S.dark, '#1a0806', 0.35), ck = P.crook || 0, T = (x, y, z) => gzP(C, x + ck * (Math.exp(-(((y - 24) / 26) ** 2)) - 0.45 * Math.exp(-(((y - ny) / 24) ** 2))), y, z), sd = lx >= 0 ? -1 : 1, adult = clamp((P.age - 8) / 25);
    ctx.save(); ctx.filter = 'blur(1.4px)'; ctx.fillStyle = col(S.dark, 0.26 + 0.06 * adult); gzPath(ctx, [T(sd * 14, -22, 138), T(sd * 6, 14, 158), T(sd * 8, ny - 20, 168), T(sd * 25 * k, ny - 4, 142), T(sd * 24, 30, 138)], true, 0.5); ctx.fill();
    ctx.fillStyle = col(S.light, 0.20); gzRib(ctx, [T(lx * 6, -6, 154), T(lx * 5, 28, 164), T(lx * 5, ny - 22, 174)], 3, 8, 7); ctx.restore();
    const ball = (x, y, z, rx, ry, a) => { const c = T(x, y, z); ctx.fillStyle = rg(ctx, c[0] + lx * rx * 0.6, c[1] - ry * 0.45, 1, rx * 1.5, [[0, cm(S.base, S.light, 0.30)], [0.50, cm(S.base, S.light, 0.26)], [0.58, col(cm(S.base, S.blush, 0.18), 0.85)], [0.86, col(cm(S.base, S.blush, 0.18), 0.6)], [1, col(cm(S.base, S.dark, 0.2), 0)]]); ctx.globalAlpha = a; ellipse(ctx, c[0], c[1], rx, ry); ctx.fill(); ctx.globalAlpha = 1; return c; };
    { const c = T(0, ny + 13, 150); ctx.save(); ctx.filter = 'blur(4px)'; ctx.fillStyle = col(S.dark, 0.5); ellipse(ctx, c[0] - lx * 5, c[1], 25 * k, 5.5); ctx.fill(); ctx.restore(); }
    for (const s of C.sa > 0 ? [1, -1] : [-1, 1]) { const far = s * C.sa > 0 ? Math.abs(C.sa) : 0, c = ball(s * 21 * k * fl, ny - 1, 138, 9.5 * k * (1 - far * 0.7), 8.5, 0.8); ctx.fillStyle = col(ink, 0.6); gzRib(ctx, [[c[0] + s * 4, c[1] - 9], [c[0] + s * 9.5 * k * (1 - far * 0.6), c[1] - 3], [c[0] + s * 9 * k * (1 - far * 0.6), c[1] + 6], [c[0] + s * 3, c[1] + 9]], 0.6, 2.8, 1); }
    const tip = ball(0, ny - 9, 176, 16.5 * k, 14.5, 1);
    ctx.fillStyle = '#1c0a07'; for (const s of [-1, 1]) { const far = s * C.sa > 0 ? Math.abs(C.sa) : 0; if (far > 0.55) continue; const n = T(s * 11 * k * fl, ny + 5.5, 156); ellipse(ctx, n[0], n[1], 6 * k * fl * (1 - far), 3.7 * fl, s * 0.3); ctx.fill(); }
    ctx.fillStyle = col(ink, 0.55); gzRib(ctx, [[tip[0] - 10 * k, tip[1] + 12], [tip[0], tip[1] + 15.5], [tip[0] + 10 * k, tip[1] + 12]], 0.5, 2.4, 0.5); ctx.fillStyle = col(ink, 0.32); gzRib(ctx, [[tip[0] + sd * 13 * k, tip[1] - 11], [tip[0] + sd * 17 * k, tip[1] - 1], [tip[0] + sd * 13 * k, tip[1] + 9]], 0.5, 2.2, 0.5);
    if (e.nose > 0.1) for (const s of [-1, 1]) { ctx.fillStyle = col(S.dark, 0.45 * e.nose); for (let i = 0; i < 2; i++) gzRib(ctx, [T(s * 6, 4 + i * 9, 152), T(s * 13, -1 + i * 9, 148), T(s * 18, 3 + i * 10, 142)], 0.5, 1.9, 0.5); }
}
// ---------------------------------------------------------------- mouth: lips, teeth, tongue, dimples. The corners and the jaw are separate.
function gzMouth(ctx, P, C, e, Lt, t) {
    const S = P.skin, sm = e.smile, op = clamp(e.open, 0, 1.2), tr = e.tremble * Math.sin(t * 47) * 1.6, my = P.my - 4 * Math.max(0, sm), w = P.mw * (1 + 0.42 * Math.max(0, sm) + 0.12 * e.wide - 0.14 * e.sad - 0.1 * e.press) + 3 * op, adult = clamp((P.age - 8) / 25);
    const cY = my - 15 * Math.max(0, sm) + 11 * Math.max(0, -sm) + 9 * e.sad + 7 * op * (sm > 0 ? 0.4 : 1), T = (x, y, dz = 0) => gzP(C, x + e.jawX * clamp((y - P.my + 14) / 26), y, gzZ(x, y) * 0.86 + 21 + dz), lt = P.lipT;
    const N = 14, us = [...Array(N + 1)].map((_, i) => -1 + 2 * i / N), prof = (u, k) => 1 - Math.abs(u) ** k;
    const cn = u => -13 * (u < 0 ? e.mL : e.mR) * Math.abs(u) ** 1.5; const upE = u => e.skew * u * 5 + cn(u) + lerp(cY, my + 1 - 6 * e.upper - 3 * op + 3 * Math.max(0, sm) + tr, prof(u, 1.9));                         // lower edge of the upper lip
    const upT = u => { const bow = 4.4 * Math.exp(-((u / 0.16) ** 2)) - 1.8 * Math.exp(-(((Math.abs(u) - 0.27) / 0.16) ** 2)); return upE(u) - (9.5 * lt * (1 - 0.35 * Math.max(0, sm) - 0.4 * e.press)) * prof(u, 1.5) + bow * prof(u, 3); };
    const dn = 54 * op, loE = u => upE(u) + 0.8 + dn * prof(u, 2 + 0.9 * op) * (op > 0.02 ? 1 : 0) + tr * 0.5, loB = u => Math.max(loE(u), upE(u)) + (11.5 * lt * (1 - 0.22 * Math.max(0, sm) - 0.4 * e.press)) * prof(u, 2.2);
    const X = u => u * w * (1 + 0.10 * (u < 0 ? e.mL : e.mR)), line = (f, dz) => us.map(u => T(X(u), f(u), dz)), A = line(upE), B = line(loE), A2 = line(upT), B2 = line(loB);
    // the soft shadow below the lower lip, and the chin's ball
    { const c = T(0, loB(0) + 12); ctx.fillStyle = rg(ctx, c[0], c[1], 2, 40, [[0, col(S.dark, 0.3)], [1, col(S.dark, 0)]]); ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(1, 0.42); ctx.translate(-c[0], -c[1]); ctx.fillRect(c[0] - 44, c[1] - 44, 88, 88); ctx.restore(); }
    if (op > 0.02) {
        const hole = () => gzPath(ctx, A.concat(B.slice(1, -1).reverse()), true, 0.5), top = T(0, upE(0)), bot = T(0, loE(0)), hgt = bot[1] - top[1];
        hole(); ctx.fillStyle = lg(ctx, 0, top[1], 0, bot[1], [[0, '#2a0a0c'], [0.6, '#5c1a1c'], [1, '#7c2a2a']]); ctx.fill(); ctx.save(); hole(); ctx.clip();
        // tongue
        { const c = T(0, loE(0) - 3); ctx.fillStyle = rg(ctx, c[0] + 4, c[1] - 9, 3, w * 0.75, [[0, '#ee9088'], [0.55, '#cf5f5c'], [1, '#8a3234']]); ellipse(ctx, c[0], c[1] + 6, w * 0.62, 8 + 17 * op); ctx.fill(); ctx.strokeStyle = 'rgba(110,30,34,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(c[0], c[1] - 9 * op - 2); ctx.lineTo(c[0], c[1] + 8); ctx.stroke(); }
        // teeth: each one drawn; a child's front pair is big and slightly uneven
        const wd = P.age < 13 ? [11.6, 9.4, 9.2, 8.8, 8.4, 8, 7.6] : [10, 8.8, 9, 8.6, 8.2, 8, 7.6], hh = P.age < 13 ? [13.6, 11.4, 10.8, 10.2, 9.4, 8.6, 8] : [13.4, 12, 12.4, 11.2, 10, 9, 8], sc = w / 62, show = clamp(0.62 + 0.4 * e.upper + 0.2 * Math.max(0, sm));
        for (const s of [-1, 1]) { let x = 0; for (let i = 0; i < 7; i++) { const ww = wd[i] * sc, x0 = x, x1 = x + ww; x = x1; const gy = q => upE(clamp(q / w, -1, 1)) - 7, h = hh[i] * sc * show + 7 + (P.age < 13 && s > 0 && i === 0 ? 1.3 : 0) - (P.age < 13 && s < 0 && i === 2 ? 2 : 0);
            const a = T(s * (x0 + 0.5), gy(s * x0), -3), b = T(s * (x1 - 0.5), gy(s * x1), -3), c = T(s * (x1 - 1.2), gy(s * x1) + h, -3), d = T(s * (x0 + 0.8), gy(s * x0) + h, -3); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1] - 3); ctx.quadraticCurveTo(c[0], c[1], (c[0] * 0.8 + d[0] * 0.2), c[1]); ctx.lineTo(d[0] * 0.8 + c[0] * 0.2, d[1]); ctx.quadraticCurveTo(d[0], d[1], d[0], d[1] - 3); ctx.closePath();
            const dk = i * 0.085 + 0.02; ctx.fillStyle = lg(ctx, 0, a[1], 0, c[1], [[0, cm('#a8958a', '#2a1210', dk + 0.2)], [0.5, cm('#ddd2c4', '#2a1210', dk)], [1, cm('#e8dfd2', '#2a1210', dk)]]); ctx.fill(); ctx.strokeStyle = 'rgba(60,30,26,0.75)'; ctx.lineWidth = 1.3; ctx.stroke(); } }
        if (op > 0.1 && !e.noLow) { for (let i = -5; i <= 5; i++) { const x = i * 7.4 * sc; if (Math.abs(x) > w * 0.86) continue; const p = T(x, loE(x / w) + 1), h = 5 + 5 * clamp(op * 1.6); ctx.fillStyle = cm('#cfc2b3', '#2a1210', 0.08 + Math.abs(i) * 0.07); ctx.beginPath(); ctx.roundRect(p[0] - 3.5 * sc, p[1] - h, 7 * sc, h + 6, 2); ctx.fill(); ctx.strokeStyle = 'rgba(60,30,26,0.7)'; ctx.lineWidth = 1.1; ctx.stroke(); } }
        // the lip's shadow over the teeth
        ctx.save(); ctx.filter = 'blur(3px)'; ctx.strokeStyle = 'rgba(40,8,8,0.55)'; ctx.lineWidth = 9; gzPath(ctx, A); ctx.stroke(); ctx.restore(); ctx.restore();
    }
    // lips
    const c0 = T(0, my), lipU = () => gzPath(ctx, A2.concat(A.slice(1, -1).reverse()), true, 0.5), lipL = () => gzPath(ctx, B.concat(B2.slice(1, -1).reverse()), true, 0.5);
    lipU(); ctx.fillStyle = lg(ctx, 0, T(0, upT(0))[1], 0, A[7][1], [[0, cm(P.lip[0], S.base, 0.25)], [1, P.lip[1]]]); ctx.globalAlpha = 0.92; ctx.fill();
    lipL(); ctx.fillStyle = lg(ctx, 0, B[7][1], 0, B2[7][1], [[0, P.lip[1]], [0.35, cm(P.lip[0], '#ffffff', 0.1)], [1, cm(P.lip[0], S.base, 0.42)]]); ctx.fill(); ctx.globalAlpha = 1;
    { const g = T((Lt.x ?? 0.5) * 9, lerp(loE(0), loB(0), 0.42)); ctx.fillStyle = 'rgba(255,240,230,0.07)'; ellipse(ctx, g[0], g[1], w * 0.26, 2.7); ctx.fill(); }
    ctx.lineCap = 'round'; ctx.strokeStyle = '#2a0e0b'; ctx.lineWidth = 3; gzPath(ctx, A); ctx.stroke(); if (op > 0.02) { ctx.lineWidth = 2; ctx.strokeStyle = col(cm(S.dark, '#200808', 0.4), 0.8); gzPath(ctx, B); ctx.stroke(); }
    ctx.strokeStyle = col(S.dark, 0.32); ctx.lineWidth = 1.6; gzPath(ctx, B2.slice(3, -3)); ctx.stroke();
    // corners: the pull of the zygomatic, dimple, nasolabial fold; or the downward pull of sadness
    for (const s of [-1, 1]) { const mk = s < 0 ? e.mL : e.mR, x = s * w * (1 + 0.10 * mk), cY = my - 15 * Math.max(0, sm) + 11 * Math.max(0, -sm) + 9 * e.sad + 7 * op * (sm > 0 ? 0.4 : 1) - 13 * mk + e.skew * s * 5; if (sm > 0.05) { ctx.fillStyle = col(S.dark, 0.6 * clamp(sm + 0.2)); gzRib(ctx, [T(x - s * 3, cY + 3), T(x + s * 6, cY - 3), T(x + s * 11, cY - 11), T(x + s * 9, cY - 19)], 1, 4.2, 0.8);
            const c = T(x + s * 15, cY - 2); ctx.fillStyle = rg(ctx, c[0], c[1], 1, 24, [[0, col(S.dark, 0.26 * sm)], [1, col(S.dark, 0)]]); ctx.fillRect(c[0] - 26, c[1] - 26, 52, 52); }
        else { ctx.fillStyle = col(S.dark, 0.5); gzRib(ctx, [T(x - s * 2, cY), T(x + s * 5, cY + 3 + 5 * e.sad), T(x + s * 7, cY + 9 + 7 * e.sad)], 1, 3, 0.6); }
        const nf = clamp(Math.max(sm * 0.85, e.cheek * 0.6, adult * 0.4) + 0.4 * e.nose); if (nf > 0.05) { ctx.fillStyle = col(S.dark, (0.42 + 0.25 * adult) * nf); gzRib(ctx, [T(s * lerp(46, 32, adult), P.ny + lerp(12, 0, adult)), T(s * lerp(50, 60, clamp(sm)), P.ny + lerp(20, 12, clamp(sm))), T(x + s * (12 + 4 * op), cY - 13), T(x + s * (16 + 4 * op), cY + 6 + 8 * op)], 0.6, 3.2, 0.6); } }
}
// ---------------------------------------------------------------- a falling tear: u 0..1 runs from the lid over the cheek to the jaw
function gzDrop(ctx, P, C, e, s, u, t) {
    if (u <= 0) return; const path = v => { const y = lerp(18, P.chin - 44 + 22 * e.open, v), x = s * (P.ex + 9 + 15 * Math.sin(v * 2.4) - 30 * v ** 2.6 + 2.5 * Math.sin(v * 9)); return gzP(C, x, y); };
    const n = 14, Q = []; const v1 = clamp(u), v0 = Math.max(0, u > 1 ? (u - 1) : 0); for (let i = 0; i <= n; i++) Q.push(path(lerp(v0, v1, i / n)));
    ctx.fillStyle = 'rgba(255,255,255,0.30)'; gzRib(ctx, Q, 4, 5.5, 6); ctx.fillStyle = 'rgba(140,70,60,0.16)'; gzRib(ctx, Q.map(([x, y]) => [x + 3.4, y]), 1, 2, 2); ctx.fillStyle = 'rgba(255,255,255,0.65)'; gzRib(ctx, Q.map(([x, y]) => [x - 1.4, y]), 0.6, 1.4, 1.2);
    if (u <= 1.02) { const [x, y] = path(v1); ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(110,50,40,0.28)'; ellipse(ctx, 2, 5, 7.5, 10); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -15); ctx.bezierCurveTo(4, -6, 8, -1, 8, 4); ctx.arc(0, 4, 8, 0, Math.PI); ctx.bezierCurveTo(-8, -1, -4, -6, 0, -15); ctx.fillStyle = lg(ctx, -8, -8, 8, 12, [[0, 'rgba(255,255,255,0.85)'], [0.45, 'rgba(226,238,246,0.5)'], [1, 'rgba(255,255,255,0.9)']]); ctx.fill(); ctx.strokeStyle = 'rgba(120,70,60,0.35)'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = '#fff'; ellipse(ctx, -2.6, 1, 2.2, 3); ctx.fill(); ctx.restore(); }
}
// ---------------------------------------------------------------- the head. x, y: where the eye line's middle sits; s: scale
function gzHead(ctx, who, x, y, s, ex, Lt, t, o = {}) {
    const P = typeof who === 'string' ? GZ_CAST[who] : who, e = Object.assign({}, GZE0, ex), S = P.skin, C = gzCam(e), lx = Lt.x ?? 0.5, H = gzOutline(P, C, e), head = () => gzPath(ctx, H, true, 0.5);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(0, 170); ctx.rotate(e.roll); ctx.translate(0, -170);   // the head tips on the top of the neck
    if (o.only === 'back') { GZ_HAIR[P.hairFn].back(ctx, P, C, e, Lt, t); ctx.restore(); return; }
    if (o.back !== false) GZ_HAIR[P.hairFn].back(ctx, P, C, e, Lt, t);
    // ears
    if (P.ear > 0.6) for (const sd of [-1, 1]) { const vis = sd * C.sa > 0 ? 1 - Math.abs(C.sa) * 2.6 : 1; if (vis < 0.12) continue; const near = P.j && sd * C.sa < 0 ? Math.abs(C.sa) : 0; if (near > 0.24) continue; const c = gzP(C, sd * (P.hw + 5 - near * P.hw * 0.62), 14, 8), w = 23 * vis; ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(sd * 0.12); ctx.beginPath(); ctx.moveTo(-sd * w * 0.6, -36); ctx.bezierCurveTo(sd * w * 0.9, -52, sd * w * 1.5, -14, sd * w * 0.95, 8); ctx.bezierCurveTo(sd * w * 0.7, 30, sd * w * 0.1, 44, -sd * w * 0.6, 34); ctx.closePath();
        ctx.fillStyle = rg(ctx, sd * w * 0.3, -4, 3, 46, [[0, cm(S.base, S.blush, 0.34)], [0.6, cm(S.base, S.blush, 0.12)], [1, cm(S.base, S.dark, 0.3)]]); ctx.fill(); ctx.strokeStyle = cm(S.dark, '#200a08', 0.35); ctx.lineWidth = 2.6; ctx.stroke(); ctx.fillStyle = col(S.dark, 0.55); gzRib(ctx, [[sd * w * 0.0, -30], [sd * w * 0.72, -26], [sd * w * 0.7, 2], [sd * w * 0.2, 20]], 1, 3.6, 1); gzRib(ctx, [[-sd * w * 0.1, -8], [sd * w * 0.36, -10], [sd * w * 0.2, 10]], 1, 4.5, 1); ctx.restore(); }
    // skin
    head(); ctx.fillStyle = cm(S.base, S.light, 0.16); ctx.fill();
    ctx.save(); head(); ctx.clip();
    // the light falls in planes: forehead, cheekbone, jaw. Each is a drawn patch with a soft pen edge, no glow
    { const g = lx >= 0 ? 1 : -1, pl = (P_, a) => { gzPath(ctx, P_.map(([x, y]) => gzP(C, g * x * P.hw / 149, y)), true, 0.45); ctx.fillStyle = col(S.light, a); ctx.fill(); }, oy = 30 * e.open, ck = e.cheek; ctx.save(); ctx.filter = 'blur(1.6px)'; pl([[-46, -214], [96, -214], [126, -150], [112, -92], [70, -78], [18, -82], [-30, -96], [-58, -140]], 0.30); pl([[52, 40 - 12 * ck], [92, 20 - 13 * ck], [126, 26 - 12 * ck], [128, 58 - 10 * ck], [104, 88 - 8 * ck], [72, 84 - 6 * ck], [54, 64 - 9 * ck]], 0.26 + 0.12 * ck); pl([[6, P.chin - 34 + oy], [34, P.chin - 40 + oy], [44, P.chin - 22 + oy], [24, P.chin - 10 + oy], [4, P.chin - 14 + oy]], 0.20); ctx.restore(); }
    // FULL FILM: the dark side of the face is one drawn shape (brow, temple, the hollow of the cheek, the jaw), with a narrow half-tone and pen strokes along its edge
    { const g = lx >= 0 ? -1 : 1, near = clamp(1 - g * C.sa * 1.3, 0.45, 1.5), k = Lt.sh ?? 1, dk = cm(S.dark, Lt.amb || '#402838', 0.32), oy = 30 * e.open, W2 = P.hw, sh = (d, z) => gzPath(z, [[176, -250], [118 + d, -210], [128 + d, -150], [112 + d, -96], [126 + d, -52], [118 + d, -8], [132 + d, 22], [110 + d + 5 * e.cheek, 56 - 6 * e.cheek], [86 + d, 86], [92 + d, 126 + oy * 0.4], [70 + d, 168 + oy * 0.7], [34 + d, P.chin + oy - 4], [30, P.chin + oy + 60], [200, 260], [230, 0]].map(([x, y]) => gzP(C, g * (x * W2 / 149 + (1 - near) * 34), y, x > 150 ? 10 : undefined)), true, 0.35); ctx.fillStyle = col(dk, 0.17 * k); sh(-9, ctx); ctx.fill(); ctx.fillStyle = col(dk, 0.30 * k); sh(0, ctx); ctx.fill(); ctx.fillStyle = lg(ctx, g * 90 + C.sa * 30, 0, g * 176, 20, [[0, col(dk, 0)], [1, col(dk, 0.30 * k)]]); ctx.fillRect(-300, -320, 600, 700);
      if ((ex.lod ?? 1) > 0.5) { const r = rngFrom(91); ctx.beginPath(); for (let i = 0; i < 26; i++) { const y = -60 + i * 8.6, x0 = (y < 30 ? 118 : lerp(112, 78, clamp((y - 30) / 130))) - 5 + 7 * r(), a = gzP(C, g * x0 * W2 / 149, y + (y > 80 ? oy * 0.5 : 0)), b = gzP(C, g * (x0 + 14 + 12 * r()) * W2 / 149, y + 9 + (y > 80 ? oy * 0.5 : 0)); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); } ctx.strokeStyle = col(S.dark, 0.20); ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.stroke(); } }
    // under the hair, under the cheekbone, the jaw's turning edge
    ctx.fillStyle = lg(ctx, 0, P.crown + 60, 0, -56, [[0, col(S.dark, 0.5)], [0.6, col(S.dark, 0.2)], [1, col(S.dark, 0)]]); ctx.fillRect(-300, -300, 600, 300);
    ctx.save(); ctx.filter = 'blur(9px)'; ctx.strokeStyle = col(S.dark, 0.15); ctx.lineWidth = 16; head(); ctx.stroke(); ctx.restore();
    for (const sd of [-1, 1]) {
        const far = sd * C.sa > 0, ck = clamp(e.cheek + (sd < 0 ? e.cheekL || 0 : e.cheekR || 0), 0, 1.3), c = gzP(C, sd * (96 + 5 * ck), 62 - 15 * ck), r = 52 + 7 * ck, b = 0.10 + 0.14 * ck + 0.26 * e.flush;
        ctx.fillStyle = rg(ctx, c[0], c[1], 4, r, [[0, col(S.blush, b * 0.60 * (far ? 0.75 : 1))], [0.62, col(S.blush, b * 0.52)], [0.80, col(S.blush, b * 0.20)], [1, col(S.blush, 0)]]); ctx.fillRect(c[0] - 80, c[1] - 80, 160, 160); if ((ex.lod ?? 1) > 0.45) { ctx.strokeStyle = col(S.blush, clamp(b * 1.2, 0, 0.32)); ctx.lineWidth = 1.7; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < 7; i++) { const u = i / 6 - 0.5, h = Math.sqrt(1 - 3.4 * u * u); ctx.moveTo(c[0] + u * r * 1.25 - 9 * h, c[1] + 15 * h - 4 * sd * u); ctx.lineTo(c[0] + u * r * 1.25 + 7 * h, c[1] - 13 * h - 4 * sd * u); } ctx.stroke(); }
        // the compressed apple: a lit top and a shadow beneath it
        ctx.fillStyle = rg(ctx, c[0] + lx * 12, c[1] - 16, 2, 40, [[0, col('#fff3e2', (0.03 + 0.05 * e.cheek) * (sd * lx > 0 ? 1 : 0.3))], [1, col('#fff3e2', 0)]]); ctx.fillRect(c[0] - 80, c[1] - 80, 160, 160);
        if (ck > 0.1) { const q = gzP(C, sd * (112 + 4 * ck), 100 - 4 * ck); ctx.save(); ctx.filter = 'blur(2.5px)'; ctx.fillStyle = col(S.dark, 0.24 * ck); ellipse(ctx, q[0], q[1], 26, 9, sd * -0.5); ctx.fill(); ctx.restore();
            // the apple of the cheek pushes up: a line under it, and the lines it makes at the corner of the eye
            ctx.fillStyle = col(S.dark, 0.55 * clamp(ck * 1.2 - 0.15)); gzRib(ctx, [[58, 80 - 10 * ck], [80, 92 - 9 * ck], [104, 88 - 12 * ck], [122, 70 - 14 * ck]].map(([x, y]) => gzP(C, sd * x, y)), 0.5, 2.6, 0.5); if (ck > 0.35 && P.age > 18) for (let k = 0; k < 3; k++) gzRib(ctx, [[P.ex + P.ew + 7, -4 + k * 7 - 3 * ck], [P.ex + P.ew + 17, -9 + k * 9 - 3 * ck], [P.ex + P.ew + 27, -12 + k * 13]].map(([x, y]) => gzP(C, sd * x, y)), 0.5, 2.1 * clamp(ck), 0.3); }
        else if (P.age > 20) { const q = gzP(C, sd * 108, 92); ctx.save(); ctx.filter = 'blur(5px)'; ctx.fillStyle = col(S.dark, 0.13); ellipse(ctx, q[0], q[1], 24, 13, sd * -0.7); ctx.fill(); ctx.restore(); }
    }
    // planes: the temple, the hollow under the cheekbone, the jaw muscle; then pores and fine hatching so the skin is drawn, not airbrushed
    for (const sd of [-1, 1]) { const dk = sd * lx < 0 ? 1 : 0.55, V = (P, bl2, a) => { ctx.save(); ctx.filter = `blur(${bl2}px)`; ctx.fillStyle = col(S.dark, a * dk); gzPath(ctx, P.map(([x, y]) => gzP(C, sd * x, y)), true, 0.5); ctx.fill(); ctx.restore(); }; V([[104, -110], [152, -90], [150, -20], [118, -34]], 3.5, 0.20); V([[72, 118 + 14 * e.open], [100, 78], [146, 40], [146, 104], [104, 150 + 18 * e.open]], 3.5, 0.17 + 0.08 * clamp(e.cheek)); if (e.clench > 0.02) V([[104, 92], [130, 84], [132, 132], [108, 146]], 4, 0.30 * e.clench); }
    { const c = gzP(C, 0, P.my + 30 + 44 * e.open); ctx.save(); ctx.filter = 'blur(5px)'; ctx.fillStyle = col(S.dark, 0.34); ellipse(ctx, c[0], c[1], 27, 6.5); ctx.fill(); ctx.restore(); }
    { const r = rngFrom(57); for (let i = 0; i < 230; i++) { const x = (r() - 0.5) * 290, y = -190 + r() * 400, q = gzP(C, x, y + (y > 110 ? 26 * e.open : 0)); ctx.fillStyle = r() < 0.65 ? col(S.dark, 0.10 + 0.12 * r()) : col('#ffe9cf', 0.12); ellipse(ctx, q[0], q[1], 0.7 + r() * 0.9, 0.7 + r() * 0.7); ctx.fill(); } const g = lx >= 0 ? -1 : 1; ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const y = -60 + i * 8.4, a = gzP(C, g * (146 - 6 * r()), y), b = gzP(C, g * (146 - 22 - 22 * r()), y + 12); ctx.strokeStyle = col(S.dark, 0.2); ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
    { const c = gzP(C, lx * 20, P.chin - 24 + 28 * e.open); ctx.fillStyle = rg(ctx, c[0], c[1], 1, 34, [[0, col('#fff0dc', 0.04)], [1, col('#fff0dc', 0)]]); ctx.fillRect(c[0] - 40, c[1] - 40, 80, 80); const f = gzP(C, lx * 48, -118); ctx.fillStyle = rg(ctx, f[0], f[1], 3, 90, [[0, col('#fff0dc', 0.0)], [1, col('#fff0dc', 0)]]); ctx.fillRect(f[0] - 100, f[1] - 90, 200, 180); }
    if (P.freckles) { const r = rngFrom(233); for (let k = 0; k < P.freckles; k++) { const sd = k % 2 ? 1 : -1, u = r(), px = sd * (12 + u * 88), py = 30 + r() * 34 + (u < 0.3 ? 2 : 0) - 9 * e.cheek * u, q = gzP(C, px, py), a = 0.22 + r() * 0.24; ctx.fillStyle = col('#7e452a', a); ellipse(ctx, q[0], q[1], 1.7 + r() * 1.6, 1.5 + r() * 1.2, r() * 3); ctx.fill(); } }
    ctx.restore();
    // rim light on the shadow side, then the ink
    { const g = lx >= 0 ? -1 : 1; ctx.save(); head(); ctx.clip(); ctx.globalCompositeOperation = 'screen'; for (const [w, a] of [[5, 0.34]]) { ctx.lineWidth = w; const rc = Lt.rim || '#ffd6a0', ra = a * (Lt.rimK ?? 0.7); ctx.strokeStyle = lg(ctx, g * 40, 90, g * 160, 0, [[0, col(rc, 0)], [1, col(rc, ra)]]); head(); ctx.stroke(); } ctx.restore(); }
    ctx.strokeStyle = cm(S.dark, '#140705', 0.72); ctx.lineWidth = 3.4; ctx.lineJoin = 'round'; head(); ctx.stroke();
    // features, far side first
    const order = C.sa > 0 ? [1, -1] : [-1, 1]; ctx.save(); head(); ctx.clip(); for (const sd of order) gzEye(ctx, P, C, e, sd, Lt, t); ctx.restore();
    gzNose(ctx, P, C, e, Lt); ctx.save(); head(); ctx.clip(); gzMouth(ctx, P, C, e, Lt, t); ctx.restore();
    for (const sd of order) gzBrow(ctx, P, C, e, sd);
    gzDrop(ctx, P, C, e, -1, e.dropL, t); gzDrop(ctx, P, C, e, 1, e.dropR, t);
    if (P.glasses) gzGlasses(ctx, P, C, e, Lt); if (o.over) o.over(ctx, C, e, H);
    GZ_HAIR[P.hairFn].front(ctx, P, C, e, Lt, t, H);
    ctx.restore();
}
// life that never stops: blinks at irregular times, small saccades, breath. Pure functions of t.
function gzBlink(t, seed = 0, rate = 2.6) { const k = Math.floor(t / rate), t0 = (k + 0.15 + 0.7 * hash(k + seed * 9.7)) * rate, d = t - t0; return d < 0 || d > 0.2 ? 0 : d < 0.06 ? smooth(d / 0.06) : 1 - smooth((d - 0.075) / 0.125); }
function gzSacc(t, seed = 0, amp = 0.12, rate = 0.62) { const k = Math.floor(t / rate + hash(seed)), u = smooth(((t / rate + hash(seed)) % 1) / 0.09), h = (i, q) => (hash(i * 3.7 + q + seed * 17) - 0.5) * 2 * amp; return [lerp(h(k - 1, 0), h(k, 0), u), lerp(h(k - 1, 5), h(k, 5), u) * 0.6]; }
