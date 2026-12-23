// ============================================================================
// SLEEP PARALYSIS · the couple, on the Tetanus / PTSD face rig (tt_face.js, unmodified). Hair is drawn lock by lock
// (the Gelastic Seizures method): ttHair / ttHairBack are wrapped, the rig is not touched.
//   SP_NOAH  about 28: near-black hair that sleep has pushed up and over, a fringe that breaks into points, thick straight
//            brows with an outer kink, grey-green eyes, long nose, a mole under his left eye, light stubble, tired sockets.
//   SP_MAYA  his wife, about 27: long honey-chestnut waves loose on the pillow, freckles, a fuller mouth, asleep.
// ============================================================================
'use strict';
const cm = (a, b, k) => ttHex(mix(a, b, k)), gsCol = (c, a = 1) => col(c, a);
const SP_SKIN = { base: '#e2b290', dark: '#74453a', light: '#ffdcc2', lip: '#b06e66', lipL: '#cb8c82', gum: '#c4807c' };
const SP_SKIN_W = { base: '#f0c6a8', dark: '#8a5646', light: '#ffe8d6', lip: '#c46c68', lipL: '#e09a90', gum: '#dc9692' };
const SP_NOAH = { name: 'Noah', skin: SP_SKIN, hair: 'spMess', hairCol: '#241c20', hc: ['#0d0a10', '#2b2228', '#6c5c66'], female: false, w: 0.96, jawW: 1.03, chin: 1.07, eyeS: 1.16, eyeH: 1.0, eyeTilt: 0.12, noseW: 0.92, noseLong: 0.5, noseBump: 0.16,
    lipT: 0.92, age: 0.16, smooth: 0.45, neck: 1.0, stubble: 0.34, eyeBag: 0.6, iris: '#4d5a50', browW: 1.12, mentK: 0.22, browK: 1.55, mouthK: 1.3, lashW: 3.0, lashC: '#120c10', depth: 0.9, seed: 283, modern: true, asymSide: -1, earS: 1.0, mole: true, lipLine: 0.5 };
const SP_MAYA = { name: 'Maya', skin: SP_SKIN_W, hair: 'spWaves', hairCol: '#7c4c2a', hc: ['#3c2114', '#8a5630', '#dba468'], female: true, w: 0.93, jawW: 1.0, chin: 0.96, eyeS: 1.12, noseW: 0.82, noseLong: 0.1, lipT: 1.15, age: 0.06, smooth: 0.9,
    neck: 0.86, iris: '#5a4030', browW: 0.95, browK: 1.0, lashW: 4.0, lashC: '#1c100c', depth: 0.75, seed: 127, modern: true, freckles: 0.55, earS: 0.92, lipLine: 0.45 };
// ---------------------------------------------------------------- a lock of hair (from gz_hair.js)
function spLock(ctx, Q, w, hc, o = {}) {
    const n = Q.length, A = [], B = [], pw = o.root ?? 0.55;
    for (let i = 0; i < n; i++) { const p = Q[Math.max(0, i - 1)], q = Q[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = i / (n - 1), ww = w * 0.5 * lerp(pw, 1, Math.sin(Math.min(1, u * 2.2) * Math.PI / 2)) * Math.pow(1 - u, o.tip ?? 0.6), nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l; A.push([Q[i][0] + nx * ww, Q[i][1] + ny * ww]); B.push([Q[i][0] - nx * ww, Q[i][1] - ny * ww]); }
    smoothPath(ctx, A.concat(B.slice(0, -1).reverse()), true, 0.5); const a = Q[0], z = Q[n - 1], k = o.lit ?? 0.5;
    ctx.fillStyle = lg(ctx, a[0], a[1], z[0], z[1], [[0, cm(hc[0], hc[1], 0.35)], [0.38, cm(hc[1], hc[2], k * 0.55)], [0.62, hc[1]], [1, cm(hc[0], hc[1], 0.45)]]); ctx.fill();
    ctx.strokeStyle = col(cm(hc[0], '#000000', 0.45), o.ink ?? 0.75); ctx.lineWidth = o.lw ?? 1.8; ctx.lineJoin = 'round'; ctx.stroke();
    const r = rngFrom((o.seed || 1) * 77 + 5), m = o.strands ?? 5; ctx.lineCap = 'round';
    for (let j = 0; j < m; j++) { const f = (j + 0.5) / m * 1.5 - 0.75 + (r() - 0.5) * 0.12, i0 = r() < 0.5 ? 0 : 1, G = []; for (let i = i0; i < n; i++) G.push([lerp(Q[i][0], f > 0 ? A[i][0] : B[i][0], Math.abs(f)), lerp(Q[i][1], f > 0 ? A[i][1] : B[i][1], Math.abs(f))]);
        ctx.strokeStyle = r() < 0.45 ? col(cm(hc[2], '#dfe6ff', 0.15), 0.26 * (0.4 + k)) : col(cm(hc[0], '#000000', 0.35), 0.42); ctx.lineWidth = 1 + r() * 1.3; smoothPath(ctx, G, false, 0.5); ctx.stroke(); }
}
// a resampled Catmull-Rom curve through 2-D points
function spCurve(K, n = 7) { const m = K.length - 1, out = []; for (let i = 0; i <= n; i++) { const u = i / n * m, j = Math.min(m - 1, Math.floor(u)), f = u - j, g = k => K[clamp(k, 0, m)], c = q => { const a = g(j - 1)[q], b = g(j)[q], d = g(j + 1)[q], e = g(j + 2)[q]; return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); }; out.push([c(0), c(1)]); } return out; }
const SP_TT_HAIR = ttHair, SP_TT_BACK = ttHairBack;
// the outline tufts of his hair, shared by the figure and by his shadow on the wall: [angle, length, lean, width]
const SP_TUFTS = [[-2.9, 16, -1.2, 46], [-2.66, 24, -1.3, 50], [-2.42, 22, -1.0, 56], [-2.2, 34, 1.0, 54], [-2.0, 24, 1.3, 60], [-1.84, 46, 0.9, 46], [-1.66, 30, 1.35, 62], [-1.46, 50, 1.1, 50], [-1.28, 32, 1.4, 62], [-1.06, 40, 1.15, 52], [-0.86, 26, 1.35, 58], [-0.62, 30, 1.1, 50], [-0.36, 18, 1.2, 46]];
function spTuft([a, len, lean, w], fxx, lag = 0) { const x = fxx + Math.cos(a) * 146, y = -98 + Math.sin(a) * 168, d = a + lean * 0.8; return [spCurve([[x - Math.cos(a) * 46, y - Math.sin(a) * 46], [x + Math.cos(lerp(a, d, .3)) * len * .35, y + Math.sin(lerp(a, d, .3)) * len * .35], [x + Math.cos(d) * len * .95 + lag * 8, y + Math.sin(d) * len * .95]], 5), w]; }
ttHairBack = function (ctx, P, e, Lt, t, fx) {
    if (P.hair === 'spMess') { const X = fx(-10), hc = P.hc;
        smoothPath(ctx, [[-128, 0], [-156, -40], [-160, -160], [-108, -246], [0, -272], [108, -246], [160, -160], [156, -40], [128, 0]].map(([x, y]) => [x + X, y]), true, 0.8); ctx.fillStyle = hc[0]; ctx.fill();
        SP_TUFTS.forEach((T, i) => { const [Q, w] = spTuft(T, X, e.hairLag || 0); spLock(ctx, Q, w, hc, { seed: i + 3, strands: 4, lit: 0.45, root: 0.9, tip: 0.75, lw: 2 }); }); return; }
    if (P.hair === 'spWaves') { const hc = P.hc, X = fx(-14);                          // loose on the pillow: it falls away from the face to both sides (o.down = hanging instead)
        const sw = Math.sin(t * 0.9) * 2;
        smoothPath(ctx, [[-120, -240], [0, -274], [120, -240], [174, -130], [186, 0], [150, 70], [110, 60], [-110, 60], [-150, 70], [-186, 0], [-174, -130]].map(([x, y]) => [x + X, y]), true, 0.8); ctx.fillStyle = lg(ctx, 0, -270, 0, 240, [[0, hc[0]], [0.6, cm(hc[0], hc[1], 0.35)], [1, hc[0]]]); ctx.fill();
        const r = rngFrom(29), L = [];
        for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const u = i / 14, y0 = lerp(-70, 70, u), x0 = X + s * lerp(96, 118, Math.sin(u * 3.1)), a0 = lerp(.78, 1.42, u) + (r() - .5) * .12, len = lerp(230, 300, Math.sin(.5 + u * 2.2)) * (.85 + r() * .3), K = [];
            for (let k = 0; k <= 7; k++) { const q = k / 7, a = a0 + q * .35 + Math.sin(q * 6 + i * 1.1 + s) * .1, d = len * q; K.push([x0 + s * Math.cos(a) * d + s * 9 * Math.sin(q * 9 + i) * q, y0 + Math.sin(a) * d + 12 * Math.sin(q * 7.5 + i * .9) * q + sw * q]); } L.push([K, 46 + r() * 22, { seed: i * 2 + s + 60, strands: 7, lit: .3 + .4 * r(), root: .9, tip: .42, lw: 1.6, ink: .55 }]); }
        L.sort((a, b) => hash(a[2].seed) - hash(b[2].seed)).forEach(([K, w, o]) => spLock(ctx, spCurve(K, 14), w, hc, o));
        return; }
    return SP_TT_BACK(ctx, P, e, Lt, t, fx); };
ttHair = function (ctx, P, e, Lt, t, fx) {
    const lx = Lt.x ?? 0.5, lag = (e.hairLag || 0);
    if (P.hair === 'spMess') { const hc = P.hc, X = fx(-6), F = fx(10), r = rngFrom(77);
        // the cap, with an uneven hairline
        const hl = [[138, -60], [134, -112], [112, -142], [78, -150], [40, -156], [0, -152], [-42, -158], [-82, -150], [-114, -138], [-134, -108], [-139, -58]].map(([x, y]) => [x + F, y]), top = [[-150, -20], [-162, -100], [-150, -190], [-98, -250], [0, -270], [98, -250], [150, -190], [162, -100], [150, -20]].map(([x, y]) => [x + X, y]);
        const cap = () => smoothPath(ctx, top.concat(hl), true, 0.75); cap(); ctx.fillStyle = lg(ctx, 0, -270, 0, -100, [[0, hc[1]], [1, hc[0]]]); ctx.fill();
        const L = [];
        for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = s * (150 - i * 5) + X, y0 = -176 + i * 10; L.push([[[x * 0.92, y0], [x + s * 10, y0 + 50], [x + s * (6 - i), y0 + 92], [x - s * (2 + i * 2), Math.min(6, y0 + 134 + r() * 26)]], 34, { lit: s * lx > 0 ? 0.55 : 0.3, tip: 0.6 }]); }
        for (let i = 0; i < 17; i++) { const u = i / 16, x1 = lerp(-140, 146, u); L.push([[[34 + (u - .5) * 150 + X, -250 + 26 * Math.abs(u - .5)], [lerp(34, x1, .5) + X, -262 + 40 * Math.abs(u - .55)], [lerp(34, x1, .85) + X, -216 + 24 * Math.abs(u - .5)], [x1 + F, -150 - 14 * Math.sin(u * 3.1) + r() * 14]], 46 + r() * 12, { lit: 0.35 + 0.35 * r(), strands: 7, tip: 0.5 }]); }
        // the fringe: pushed across by the pillow, ending in uneven points; one lock crosses the brow
        const fr = [[-96, -124, -106, 40], [-70, -104, -92, 44], [-40, -78, -104, 46], [-10, -40, -78, 44], [18, -14, -96, 42], [44, 10, -84, 46], [70, 44, -104, 44], [94, 74, -86, 42], [116, 104, -108, 38], [132, 126, -92, 32], [58, 78, -70, 24]];
        fr.forEach(([x0, x1, y1, w], i) => L.push([[[x0 * 0.7 + 14 + F, -216 + Math.abs(x0) * .16], [x0 + F, -188 + (i % 3) * 5], [lerp(x0, x1, .55) + F + 6, -148 + (i % 2) * 6], [x1 + F + lag * 10, y1]], w, { lit: 0.42 + 0.25 * r(), strands: 6, fringe: 1, tip: 0.62 }]));
        ctx.save(); ctx.filter = 'blur(6px)'; ctx.globalAlpha = 0.42; ctx.fillStyle = P.skin.dark; L.filter(l => l[2].fringe).forEach(([K, w]) => { const Q = spCurve(K).slice(3).map(([x, y]) => [x - lx * 8, y + 12]); ctx.lineWidth = w * .5; ctx.strokeStyle = P.skin.dark; ctx.lineCap = 'round'; pathPts(ctx, Q, false); ctx.stroke(); }); ctx.restore();
        L.forEach(([K, w, o], i) => spLock(ctx, spCurve(K), w, hc, Object.assign({ seed: i }, o)));
        spSheen(ctx, lx * 40 + X, -214, 120, Lt.rim, 0.2); return; }
    if (P.hair === 'spWaves') { const hc = P.hc, X = fx(-4), F = fx(10), r = rngFrom(63), px = 26 + F, L = [];
        const cap = [[-148, -60], [-160, -140], [-104, -236], [0, -268], [104, -236], [160, -140], [148, -60], [128, -116], [84, -158], [px, -196], [-70, -166], [-124, -116]].map(([x, y]) => [x + X * .5, y]); smoothPath(ctx, cap, true, 0.7); ctx.fillStyle = lg(ctx, 0, -270, 0, -90, [[0, hc[1]], [1, hc[0]]]); ctx.fill();
        for (const s of [-1, 1]) { const n = s < 0 ? 9 : 7; for (let i = 0; i < n; i++) { const u = i / (n - 1), edge = s * lerp(168, 118 + (s < 0 ? 4 : 0), u); L.push([[[px + s * 4, -250 + 46 * u], [px + s * lerp(80, 40, u), -262 + 70 * u], [edge * 0.92 + F, -190 + 60 * u], [edge + F, -100 + 40 * u], [edge + s * (22 + 8 * u) + F, -10 + 40 * u + r() * 20], [edge + s * 60 + F, 90 + r() * 40]], 40, { lit: 0.4 + 0.3 * r(), strands: 7, tip: 0.35 }]); } }
        ctx.save(); ctx.filter = 'blur(7px)'; ctx.globalAlpha = 0.35; ctx.strokeStyle = P.skin.dark; ctx.lineWidth = 16; ctx.lineCap = 'round'; for (const s of [-1, 1]) { pathPts(ctx, spCurve([[px, -190], [s * 78 + F, -150], [s * 122 + F, -70], [s * 132 + F, 20]], 10), false); ctx.stroke(); } ctx.restore();
        L.forEach(([K, w, o], i) => spLock(ctx, spCurve(K, 10), w, hc, Object.assign({ seed: i + 9 }, o)));
        spLock(ctx, spCurve([[px - 6, -198], [-34 + F, -168], [-76 + F, -112], [-86 + F, -40], [-70 + F, 24]], 10), 15, hc, { seed: 4, strands: 3, lit: 0.8, tip: 0.5 });   // a loose strand across the cheek
        spSheen(ctx, lx * 40 + X, -200, 124, '#ffe6c8', 0.18); return; }
    return SP_TT_HAIR(ctx, P, e, Lt, t, fx); };
function spSheen(ctx, x, y, w, c, a) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(10px)'; ctx.strokeStyle = col(c, a); ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - w * .7, y + 22); ctx.quadraticCurveTo(x, y - 14, x + w * .7, y + 22); ctx.stroke(); ctx.restore(); }
// ---------------------------------------------------------------- close-up detail over the rig's eyes and brows
const SP_TT_EYE = ttEye, SP_TT_BROW = ttBrow;
ttEye = function (ctx, P, e, sd, fx, Lt, t, w) {
    const S = P.skin, sz = P.eyeS, cx = sd * 64 + fx(38), cy = -2 - 6 * e.cheek, ew = 32 * sz * w;
    if (e.blink > 0.86) {                                                                 // a closed lid: full, curved, lashes resting on the cheek
        const xi = cx - sd * ew * .95, xo = cx + sd * ew, dip = 9 * sz, m = (k, y) => [lerp(xi, xo, k), cy + y];
        ctx.fillStyle = lg(ctx, 0, cy - 26 * sz, 0, cy + dip, [[0, col(S.dark, .3)], [.3, cm(S.base, S.dark, .12)], [.75, cm(S.base, S.light, .35)], [1, cm(S.base, S.dark, .2)]]);
        ctx.beginPath(); ctx.moveTo(xi, cy + 2); ctx.bezierCurveTo(...m(.25, -27 * sz), ...m(.75, -27 * sz), xo, cy); ctx.bezierCurveTo(...m(.75, dip * 1.5), ...m(.25, dip * 1.5), xi, cy + 2); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(S.dark, .5); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(...m(.04, -5)); ctx.bezierCurveTo(...m(.28, -24 * sz), ...m(.75, -23 * sz), ...m(1.06, -4)); ctx.stroke();
        ctx.strokeStyle = P.lashC || '#0c0606'; ctx.lineCap = 'round'; ctx.lineWidth = (P.female ? 4.4 : 3.6); ctx.beginPath(); ctx.moveTo(xi, cy + 2); ctx.bezierCurveTo(...m(.25, dip * 1.5), ...m(.75, dip * 1.5), xo, cy); ctx.stroke();
        const n = P.female ? 11 : 7; for (let i = 0; i < n; i++) { const u = lerp(.12, 1, i / (n - 1)), y = 4 * u * (1 - u) * dip * 1.12 + (1 - u) * 2, l = (P.female ? 11 : 6) * (.6 + .6 * u) * sz; ctx.lineWidth = P.female ? 2.2 : 1.7; ctx.beginPath(); ctx.moveTo(...m(u, y)); ctx.quadraticCurveTo(lerp(xi, xo, u) + sd * l * .3, cy + y + l * .7, lerp(xi, xo, u) + sd * l * (.3 + .7 * u), cy + y + l * .85); ctx.stroke(); }
        ctx.strokeStyle = col(S.dark, .2); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(...m(.1, 17)); ctx.quadraticCurveTo(...m(.5, 28), ...m(.95, 15)); ctx.stroke(); return; }
    SP_TT_EYE(ctx, P, e, sd, fx, Lt, t, w); if (e.blink > .3 || (e.open ?? 1) < .35) return;
    // the same lens as the rig (tt_face.js ttEye): iris fibres, limbal ring, the window in the cornea, lashes, a wet waterline
    const sq = clamp(e.squint + e.cheek * .35 + e.smile * .15), op = (((sd < 0 ? (e.openL ?? e.open) : (e.openR ?? e.open)) * (1 - .5 * sq)) + e.wide * .55) * (1 - e.blink), ih = -16 * sz * op * (P.eyeH || 1), lo = (12 * op - sq * 13) * sz * (P.eyeH || 1), oc = cy - 2 + sq * 3 + (P.eyeTilt || 0) * 7, xi = cx - sd * ew * .95, xo = cx + sd * ew;
    const ix = cx + e.lookX * 12 * w + fx(4), iy = cy + e.lookY * 6 + (ih + lo) * .12 + 3 * clamp(e.wide - .3), R = 14.5 * sz, wx = Math.min(1, w + .1);
    ctx.save(); ctx.beginPath(); ctx.moveTo(xi, cy + 2); ctx.bezierCurveTo(cx - sd * ew * .4, cy + ih * 1.25, cx + sd * ew * .45, cy + ih * 1.2, xo, oc); ctx.bezierCurveTo(cx + sd * ew * .4, cy + Math.max(lo, ih * .2 + 2) * 1.1, cx - sd * ew * .45, cy + Math.max(lo, ih * .2 + 2) * 1.05, xi, cy + 2); ctx.closePath(); ctx.clip();
    { const g = ctx.createLinearGradient(xi, 0, xo, 0); g.addColorStop(0, 'rgba(150,84,80,.34)'); g.addColorStop(.25, 'rgba(150,84,80,0)'); g.addColorStop(.8, 'rgba(60,54,84,0)'); g.addColorStop(1, 'rgba(60,54,84,.4)'); ctx.fillStyle = g; ctx.fillRect(cx - 60, cy - 50, 120, 100); }
    const pr = R * .36 * (1 + .5 * (e.pupil || 0)); ctx.save(); ctx.translate(ix, iy); ctx.scale(wx, 1); const r = rngFrom(P.seed + sd);
    ctx.fillStyle = rg(ctx, 0, 0, 1, R, [[0, '#07060a'], [pr / R, '#07060a'], [pr / R + .06, cm(P.iris, '#c89a5c', .5)], [.62, P.iris], [.86, cm(P.iris, '#9fb4c4', .28)], [.94, cm(P.iris, '#0a0a14', .7)], [1, '#0a0a14']]); ellipse(ctx, 0, 0, R, R); ctx.fill();
    ctx.lineCap = 'round'; for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + r() * .1, r0 = pr * 1.08, r1 = R * (.6 + .3 * r()); ctx.strokeStyle = r() < .55 ? col(cm(P.iris, '#e8e2c0', .55), .42) : 'rgba(10,12,18,.42)'; ctx.lineWidth = .5 + r() * .5; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a + .05) * r1, Math.sin(a + .05) * r1); ctx.stroke(); }
    ctx.fillStyle = lg(ctx, 0, -R, 0, R, [[0, 'rgba(4,6,16,.62)'], [.5, 'rgba(4,6,16,.06)'], [1, 'rgba(170,196,255,.14)']]); ellipse(ctx, 0, 0, R, R); ctx.fill();
    { const lx = (Lt.x ?? .5) * R * .52, ly = -R * .4; ctx.fillStyle = 'rgba(232,240,255,.96)'; for (const [a, b] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { ctx.beginPath(); ctx.moveTo(lx + a * 3.6 + .3, ly + b * 4.2 + .3); ctx.lineTo(lx + a * 3.6 + 3.3, ly + b * 4.2); ctx.lineTo(lx + a * 3.6 + 3.3, ly + b * 4.2 + 3.8); ctx.lineTo(lx + a * 3.6 + .3, ly + b * 4.2 + 4); ctx.fill(); } ctx.fillStyle = 'rgba(255,190,130,.5)'; ellipse(ctx, -lx * .9, R * .5, 2.2, 1.3, .4); ctx.fill(); }
    ctx.restore(); ctx.fillStyle = lg(ctx, 0, cy + ih, 0, cy + ih + 12, [[0, 'rgba(10,8,22,.5)'], [1, 'rgba(10,8,22,0)']]); ctx.fillRect(cx - 60, cy + ih - 2, 120, 16);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,225,215,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(xo - sd * 5, oc + 3); ctx.bezierCurveTo(cx + sd * ew * .4, cy + lo * 1.02, cx - sd * ew * .4, cy + lo * .98, xi + sd * 5, cy + 4); ctx.stroke();
    ctx.strokeStyle = P.lashC || '#0c0606'; ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const u = lerp(.34, .99, i / 8), q = 1 - u, bx = q * q * q * xi + 3 * q * q * u * (cx - sd * ew * .4) + 3 * q * u * u * (cx + sd * ew * .45) + u * u * u * xo, by = q * q * q * (cy + 2) + 3 * q * q * u * (cy + ih * 1.25) + 3 * q * u * u * (cy + ih * 1.2) + u * u * u * oc, l = (4 + 5 * u) * (P.female ? 1.5 : .62); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + sd * l * .35, by - l * .5, bx + sd * l * (.2 + .7 * u), by - l * .8); ctx.stroke(); }
};
ttBrow = function (ctx, P, e, sd, fx, w) {                                              // the rig's brow, then real hairs: they fan up at the root and lie flat at the tail
    SP_TT_BROW(ctx, P, e, sd, fx, w); const bk = P.browK ?? 1, up = (e.browUp * 10 + e.browIn * 4 + e.browKick * 9 + (e.browAsym || 0) * sd * 9) * bk, inn = (e.browIn * 18 - e.browDown * 10) * bk, out = (e.browDown * 4 - e.browUp * 2) * bk;
    const xi = sd * (26 - e.browIn * 4) + fx(40), xo = sd * 108 * w + fx(34), xm = sd * 70 * w + fx(38), yi = -38 - inn - up + e.squint * 4, ym = -52 - up + e.browIn * 2 + e.squint * 5, yo = -36 - up + out + e.squint * 4, bw = P.browW || 1, r = rngFrom(P.seed + 5 + sd), n = P.female ? 34 : 58; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const u = Math.pow(i / n, .9), q = 1 - u, v = r(), bx = q * q * xi + 2 * q * u * xm + u * u * xo, y0 = q * q * (yi + 6) + 2 * q * u * (ym - 4) + u * u * yo, y1 = q * q * (yi + 18) + 2 * q * u * (ym + 9) + u * u * (yo + 1), by = lerp(y0, y1, v), a = lerp(-1.25, .32, Math.min(1, u * 1.35)) + (r() - .5) * .3, l = (9 + 5 * r()) * (P.female ? .7 : 1);
        ctx.strokeStyle = r() < .28 ? col(cm(P.hairCol, '#a8b0d0', .3), .5) : col(cm(P.hairCol, '#08060a', .55), .85); ctx.lineWidth = 1.1 + r() * 1.1; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + sd * Math.cos(a) * l * .6, by + Math.sin(a) * l * .7, bx + sd * Math.cos(a) * l, by + Math.sin(a) * l * .8); ctx.stroke(); } };
// his face + the mole; every face in the film goes through here
function spFace(ctx, x, y, s, P, ex, Lt, t, o = {}) {
    ttFace(ctx, x, y, s, P, ex, Lt, t, Object.assign({ bust: false }, o));
    if (P.mole) { const yaw = clamp(ex.yaw || 0, -.5, .5); ctx.save(); ctx.translate(x, y); ctx.rotate(ex.roll || 0); ctx.scale(s, s); ctx.fillStyle = col('#3a2018', .8); ellipse(ctx, 92 + yaw * 105, 54 + (ex.pitch || 0) * 22, 3.6, 3.3); ctx.fill(); ctx.restore(); } }
// ---------------------------------------------------------------- light rigs
const SP_LT = {
    moon:  { x: -0.55, key: '#b8ccff', amb: '#141c3a', rim: '#bcd2ff', rimK: 1.1, k: 0.9 },
    moonR: { x: 0.55, key: '#b8ccff', amb: '#141c3a', rim: '#ffb878', rimK: 0.9, k: 0.9 },
    over:  { x: -0.35, key: '#b8ccff', amb: '#1a2242', rim: '#c4d6ff', rimK: 0.8, k: 0.9 },
};
// ---------------------------------------------------------------- acting: an expression is a mix of named states; nothing here ever moves his body
const SP_EX = {
    dread:  { browIn: 0.95, browUp: 0.62, wide: 0.95, open: 1.15, flare: 0.5, press: 0.22, sweat: 0.45, neck: 0.4, frown: 0.25, strain: 0.18 },
    alert:  { browIn: 0.55, browUp: 0.25, wide: 0.55, open: 1.08, flare: 0.3, press: 0.3, sweat: 0.25 },
    strain: { browIn: 1, browUp: 0.3, browDown: 0.25, wide: 0.75, open: 1.12, flare: 0.85, press: 0.5, strain: 0.4, veins: 0.4, neck: 0.8, sweat: 0.6, squint: 0.08, tear: 0.35 },
    scream: { browIn: 1, browUp: 0.95, wide: 1.1, open: 1.2, flare: 1, strain: 0.55, lock: 0.4, jaw: 0.9, teethOnly: 0.2, veins: 0.8, neck: 1, sweat: 0.75, tear: 0.8 },
    asleep: { open: 0, blink: 1, smile: 0.42, shut: 1, cheek: 0.12, browUp: 0.12, press: 0.05 },
};
