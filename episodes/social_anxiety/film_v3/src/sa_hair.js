// ============================================================================
// WHAT SOCIAL ANXIETY FEELS LIKE · hair built from locks (clumps), for the lead and the classmates.
// The V1 caps read as helmets on the V2 skull; here every style is
//   * a back mass (behind the head; for long styles a sheet behind the shoulders, drawn before the bust),
//   * a cap (base colour, blurred volume bands, fine strands from the part or the whorl), its edge always hidden
//     under locks, and
//   * clumped locks: broad tapered ribbons with a soft tip, shaded along their length (dark root, lit crest, darker
//     tip), a sheen where they face the key, strands inside. Their tips make the silhouette (no outline ink).
// Styles: 'noah' (messy, cowlick, fringe over his right brow), 'messy', 'sidesweep', 'buzz', 'quiff', 'long'
// (straight, centre or side part, curtains to the chest), 'pony', 'bob', 'bun', 'curls' (tight curls). Each
// persona's locks are generated once from its seed (deterministic) and only swayed per frame.
// Frame: ttFace/cvFace2 (eye line 0, crown ~ -242, chin ~ +200), head half-width hw = 146 * P.w.
// ============================================================================
'use strict';
// a lock: quadratic centre line root -> tip, half width w0 at the root, broad for most of its length, soft tip
function saLock2(ctx, hc, x0, y0, cx, cy, x1, y1, w0, lit, o = {}) {
    const N = 12, C = [];
    for (let i = 0; i <= N; i++) { const u = i / N, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; C.push([a * x0 + b * cx + c * x1, a * y0 + b * cy + c * y1]); }
    const L = [], R = [], NN = [];
    for (let i = 0; i <= N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d; NN.push([nx, ny]);
        const u = i / N, w = w0 * (1 - Math.pow(u, o.tipP ?? 2.2)) * (0.82 + 0.3 * Math.sin(u * Math.PI)) + 0.6, bend = (o.hook ?? 0) * Math.pow(u, 3) * w0;
        L.push([C[i][0] + nx * w + nx * bend, C[i][1] + ny * w + ny * bend]); R.push([C[i][0] - nx * w + nx * bend, C[i][1] - ny * w + ny * bend]); }
    const pts = L.concat(R.reverse());
    ctx.save(); smoothPath(ctx, pts, true, 0.55);
    const dk = o.dark ?? 0;
    ctx.fillStyle = lg(ctx, x0, y0, x1, y1, [[0, col(_dk(hc, 0.3 + dk))], [0.4, col(_lt(hc, 0.04 + 0.1 * lit - dk * 0.3))], [0.85, col(_dk(hc, 0.06 + dk))], [1, col(_dk(hc, 0.18 + dk))]]); ctx.fill(); ctx.clip();
    // the rounded body: darker toward the edges (a lock is a cylinder of hair, not a flat leaf)
    ctx.lineJoin = 'round'; ctx.strokeStyle = col(_dk(hc, 0.5), 0.38); ctx.lineWidth = Math.max(2.5, w0 * 0.55); smoothPath(ctx, pts, true, 0.55); ctx.stroke();
    if (lit > 0.04) { ctx.filter = `blur(${Math.max(1.2, w0 * 0.16)}px)`; ctx.strokeStyle = col(_lt(hc, 0.45), 0.42 * lit); ctx.lineWidth = w0 * 0.5; ctx.lineCap = 'round';
        const s0 = Math.round(N * 0.18), s1 = Math.round(N * 0.62); ctx.beginPath(); for (let i = s0; i <= s1; i++) { const p = C[i], n = NN[i], k = (o.sheen ?? 0.25) * w0; i === s0 ? ctx.moveTo(p[0] + n[0] * k, p[1] + n[1] * k) : ctx.lineTo(p[0] + n[0] * k, p[1] + n[1] * k); } ctx.stroke(); ctx.filter = 'none'; }
    const r = rngFrom(o.seed ?? 3); ctx.lineCap = 'round';
    for (let k = 0; k < (o.n ?? 7); k++) { const v = (r() - 0.5) * 1.6, lite = r() < 0.33, e1 = N - Math.floor(r() * 3); ctx.strokeStyle = lite ? col(_lt(hc, 0.34), 0.24 * (0.35 + lit)) : col(_dk(hc, 0.5), 0.32); ctx.lineWidth = 0.7 + r() * 1.0;
        ctx.beginPath(); for (let i = 0; i <= e1; i++) { const u = i / N, w = w0 * (1 - Math.pow(u, 2.2)) * v, p = C[i], n = NN[i]; const x = p[0] + n[0] * w, y = p[1] + n[1] * w; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- style generators (face units, no yaw)
const SA_HAIR_CACHE = {};
function saHairDef(P) {
    const key = P.name + '|' + P.hair; if (SA_HAIR_CACHE[key]) return SA_HAIR_CACHE[key];
    const r = rngFrom((P.seed || 1) * 31 + 7), hw = 146 * (P.w || 1), st = P.hair, D = { locks: [], tips: [], valleys: [], mass: null, back: null, cap: null, part: 0, whorl: null, longBack: null, curtains: [], tail: null, bun: null, curls: false };
    const capPts = (th, hl, dipT, sideY) => [   // th thickness over the skull, hl hairline height at the centre, dipT temple dip, sideY where the sides end
        [-hw - th * 0.6, sideY], [-hw - th, -100], [-hw * 0.9 - th * 0.8, -200], [-hw * 0.55 - th * 0.4, -268 - th * 0.5], [0, -244 - th], [hw * 0.55 + th * 0.4, -268 - th * 0.5], [hw * 0.9 + th * 0.8, -200], [hw + th, -100], [hw + th * 0.6, sideY],
        [hw - 10, sideY - 30], [hw - 18, -96], [hw * 0.7, -hl + dipT], [hw * 0.3, -hl - 6], [0, -hl], [-hw * 0.3, -hl - 6], [-hw * 0.7, -hl + dipT], [-hw + 18, -96], [-hw + 10, sideY - 30]];
    const lock = (x0, y0, cx, cy, x1, y1, w0, o = {}) => D.locks.push(Object.assign({ x0, y0, cx, cy, x1, y1, w0, seed: Math.floor(r() * 1e4) }, o));
    if (st === 'noah' || st === 'messy' || st === 'sidesweep' || st === 'quiff' || st === 'curls') {
        // ONE mass: the outline runs from the left sideburn up over the crown (small tufts that lean with the comb),
        // down to the right sideburn, then back across the forehead along an irregular fringe edge of soft points
        const fall = st === 'noah' ? -1 : (r() < 0.5 ? -1 : 1), th = { noah: 30, messy: 26, sidesweep: 20, quiff: 40, curls: 58 }[st]; D.curls = st === 'curls';
        D.whorl = [st === 'noah' ? 40 : (r() - 0.5) * 80, -268]; D.fall = fall;
        const crown = [], nT = { noah: 7, messy: 6, sidesweep: 3, quiff: 3, curls: 15 }[st];
        for (let i = 0; i <= 64; i++) { const a = lerp(-Math.PI * 0.94, -Math.PI * 0.06, i / 64), x = Math.cos(a) * (hw + th * 0.75), y = -10 + Math.sin(a) * (232 + th);
            // tufts: bumps that rise and lean toward the comb direction
            let bump = 0; for (let k = 0; k < nT; k++) { const c = lerp(0.16, 0.84, (k + 0.5) / nT) + (r() - 0.5) * 0.02, d = (i / 64 - c - Math.max(0, i / 64 - c) * 0.55) / 0.03; bump = Math.max(bump, Math.exp(-d * d) * (st === 'sidesweep' ? 10 : st === 'curls' ? 16 : 30) * (0.6 + 0.8 * hash(k * 7.3 + (P.seed || 1)))); }
            crown.push([x * (1 + bump / 260), y - bump]); }
        const side = sd => st === 'curls' ? (sd < 0 ? [[-hw + 4, 30], [-hw - 40, 10], [-hw - th * 0.8, -110]] : [[hw + th * 0.8, -110], [hw + 40, 10], [hw - 4, 30]]) : (sd < 0 ? [[-hw + 10, 14], [-hw - 10, -40], [-hw - th * 0.6, -110]] : [[hw + th * 0.6, -110], [hw + 10, -40], [hw - 10, 14]]);
        // the fringe edge, right temple -> left temple: tips and valleys
        const edge = []; const nF = st === 'quiff' ? 0 : (st === 'sidesweep' ? 5 : 7);
        edge.push([hw - 4, 4], [hw - 12, -56], [hw - 16, -92]);
        if (st === 'quiff') { edge.push([hw * 0.55, -168], [hw * 0.2, -176], [-hw * 0.2, -178], [-hw * 0.55, -170]); }
        else if (st === 'curls') { for (let i = 0; i <= 9; i++) { const x = lerp(hw * 0.8, -hw * 0.8, i / 9); edge.push([x, -150 + Math.abs(x) / hw * 40 + (i % 2 ? 0 : 12)]); } }
        else {
            const xs = []; for (let i = 0; i < nF; i++) xs.push(lerp(hw * 0.84, -hw * 0.84, i / (nF - 1)) + (r() - 0.5) * 12);
            for (let i = 0; i < nF; i++) { const x = xs[i], u = 1 - Math.abs(x) / hw, isLong = st === 'noah' ? (i === 5) : (fall * x > hw * 0.2 && r() < 0.5);
                let ty = -116 + 26 * (1 - u) + (r() - 0.5) * 20 + (isLong ? 44 : 0); if (st === 'sidesweep') ty = lerp(-150, -96, clamp(0.5 + fall * x / hw * 0.6)) + (r() - 0.5) * 10;
                const lean = fall * (st === 'sidesweep' ? 34 : 16 + r() * 10);
                const vx = i < nF - 1 ? lerp(x, xs[i + 1], 0.55) : x - 28, vy = ty - 30 - (isLong ? 30 : 0) - r() * 14;
                edge.push([x + lean * 0.35 + 10, ty - 16], [x + lean, ty + 3]);   // a soft point leaning with the fall
                if (i < nF - 1) { edge.push([vx, vy]); D.valleys.push([vx, vy, isLong]); }
                D.tips.push([x + lean, ty, isLong]); }
        }
        edge.push([-hw + 16, -92], [-hw + 12, -56], [-hw + 4, 4]);
        D.mass = side(-1).concat(crown, side(1), edge);
        D.back = [[-hw - 26, 0], [-hw - 32, -96], [-hw * 0.92 - 22, -206], [-hw * 0.5, -290], [0, -312], [hw * 0.5, -296], [hw * 0.92 + 22, -210], [hw + 32, -96], [hw + 26, 0], [hw - 20, 30], [-hw + 20, 30]];
        D.cap = null;
    } else if (st === 'buzz') {
        D.cap = capPts(6, 186, 30, -20); D.buzz = true;
    } else if (st === 'long' || st === 'pony' || st === 'bob' || st === 'bun') {
        const pt = st === 'long' && r() < 0.5 ? 0 : (r() < 0.5 ? -1 : 1);   // centre or side part
        D.part = pt * hw * 0.34; D.cap = capPts(st === 'pony' || st === 'bun' ? 10 : 18, 172, 20, st === 'pony' || st === 'bun' ? -40 : 40);
        D.back = [[-hw - 20, 20], [-hw - 26, -100], [-hw * 0.9 - 18, -210], [-hw * 0.5, -290], [0, -304], [hw * 0.5, -290], [hw * 0.9 + 18, -210], [hw + 26, -100], [hw + 20, 20], [0, 60]];
        if (st === 'long') { D.longBack = { len: 520 + r() * 220, w: hw + 60 }; }
        if (st === 'bob') { D.longBack = { len: 230 + r() * 40, w: hw + 52, bob: true }; }
        if (st === 'pony') D.tail = { side: r() < 0.5 ? -1 : 1, len: 300 + r() * 100 };
        if (st === 'bun') D.bun = { r: 62 + r() * 14 };
        // combed strands from the part (cap); curtains for long and bob
        if (st === 'long' || st === 'bob') for (const sd of [-1, 1]) { const L0 = st === 'bob' ? 230 : 380 + r() * 120;
            D.curtains.push({ sd, x0: D.part + sd * 10, len: L0, w: [22, 30, 36, 40, 42, 42, 40, 36, 28, 16], seed: Math.floor(r() * 999), wav: 4 + r() * 6 }); }
    }
    return SA_HAIR_CACHE[key] = D;
}
const SA_HAIR_STYLES = ['noah', 'messy', 'sidesweep', 'quiff', 'buzz', 'curls', 'long', 'pony', 'bob', 'bun'];
// ---------------------------------------------------------------- drawing
function saHairLongBack(ctx, P, e, Lt, t) {   // behind the shoulders (before the bust)
    const D = saHairDef(P); if (!D.longBack) return; const hc = P.hairCol, fx = k => clamp(e.yaw || 0, -0.5, 0.5) * k * 3.0, sw = fbm(t * 0.5, (P.seed || 1) * 2) * 8 + (e.hairLag || 0) * 26;
    const LB = D.longBack, w = LB.w, y1 = -60 + LB.len;
    const pts = [[-w + fx(-10), -150], [-w - 12 + fx(-8), 40], [-w - 6 + sw * 0.5, y1 * 0.7], [-w + 20 + sw, y1], [0 + sw, y1 + 18], [w - 20 + sw, y1], [w + 6 + sw * 0.5, y1 * 0.7], [w + 12 + fx(-8), 40], [w + fx(-10), -150], [0, -260]];
    ctx.save(); smoothPath(ctx, pts, true, 0.7); ctx.fillStyle = lg(ctx, 0, -200, 0, y1, [[0, col(_dk(hc, 0.2))], [1, col(_dk(hc, 0.45))]]); ctx.fill(); ctx.clip();
    const r = rngFrom((P.seed || 1) * 5); ctx.lineCap = 'round'; for (let k = 0; k < 60; k++) { const x = (r() - 0.5) * 2 * w; ctx.strokeStyle = r() < 0.3 ? col(_lt(hc, 0.25), 0.18) : col(_dk(hc, 0.5), 0.3); ctx.lineWidth = 1 + r() * 1.5; ctx.beginPath(); ctx.moveTo(x * 0.8, -120); ctx.quadraticCurveTo(x, y1 * 0.5, x * 1.02 + sw, y1 + 10); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, 0, 120, 30, 260, [[0, 'rgba(0,0,0,0.5)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-400, -200, 800, 1400);
    ctx.restore();
}
function saHairBack(ctx, P, e, Lt, t, fx) {
    const D = saHairDef(P), hc = P.hairCol, sw = fbm(t * 0.6, (P.seed || 1) + 41) * 3 + (e.hairLag || 0) * 14;
    if (D.back) { ctx.save(); smoothPath(ctx, D.back.map(([x, y]) => [x + fx(-8) * (Math.abs(x) > 100 ? 1 : 0.3) + (y < -150 ? sw * 0.3 : 0), y]), true, 0.8);
        ctx.fillStyle = rg(ctx, (Lt.x ?? 0.5) * 60, -220, 10, 300, [[0, col(_dk(hc, 0.12))], [1, col(_dk(hc, 0.5))]]); ctx.fill(); ctx.restore(); }
    if (D.tail) { const s = D.tail.side, L = D.tail.len, swing = Math.sin(t * 2.1 + (P.seed || 0)) * 14 + (e.hairLag || 0) * 40 + (e.hairSwing || 0) * 70;
        // a ponytail seen from the front: it hangs behind the head; only the part past the neck on one side shows
        cvRibbon(ctx, hc, cvWave(s * 70, -200, s * (hw_(P) + 40) + swing, -200 + L, 8, 1.2, (P.seed || 0) % 3, 9), [30, 34, 36, 36, 34, 30, 26, 20, 14, 6], Lt.key || '#fff0dc', 0.6, { lx: Lt.x ?? 0.5, seed: 7, n: 10, dark: 0.2 }); }
    if (D.bun) { const br = D.bun.r; ctx.save(); ctx.fillStyle = rg(ctx, -br * 0.3, -300 - br * 0.6, 4, br * 1.3, [[0, col(_lt(hc, 0.12))], [0.6, col(hc)], [1, col(_dk(hc, 0.4))]]); ellipse(ctx, fx(-6), -296, br * 1.05, br * 0.9); ctx.fill();
        ctx.strokeStyle = col(_dk(hc, 0.45), 0.5); ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(fx(-6), -296, br * (0.3 + k * 0.11), -2.6 + k * 0.4, -0.4 + k * 0.3); ctx.stroke(); } ctx.restore(); }
}
function hw_(P) { return 146 * (P.w || 1); }
function saHairFront(ctx, P, e, Lt, t, fx) {
    const D = saHairDef(P), hc = P.hairCol, lx = Lt.x ?? 0.5, kk = Lt.k ?? 1, yaw = clamp(e.yaw || 0, -0.5, 0.5), hw = hw_(P);
    const sw = fbm(t * 0.55, (P.seed || 1) + 43) * 4 + (e.hairLag || 0) * 18, fr = clamp(e.fringe || 0);
    const lit = x => clamp(0.4 + x / 170 * lx * 0.8) * kk;
    const sh = (x, y) => [x + (Math.abs(x) > 100 && x * yaw < 0 ? fx(-16) * 1.25 : fx(y < -200 ? -14 : 2)), y];
    if (D.mass) {
        const M = D.mass.map(([x, y]) => sh(x, y)), mpath = () => smoothPath(ctx, M, true, 0.42);
        const fl = (x, y, i) => { if (!fr) return [x, y]; return [x, y]; };
        ctx.save(); ctx.filter = 'blur(9px)'; ctx.globalAlpha = 0.34; ctx.translate(4, 16); mpath(); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();   // its soft shadow on the forehead
        ctx.save(); mpath(); ctx.fillStyle = rg(ctx, lx * 80 + fx(-6), -250, 10, 320, [[0, col(_lt(hc, 0.14))], [0.5, col(hc)], [1, col(_dk(hc, 0.4))]]); ctx.fill(); ctx.clip();
        const [wx, wy] = [D.whorl[0] + fx(-10), D.whorl[1]];
        // volume: a broad lit band over the crown on the key side, a softer one on the fill side, the fringe turning under
        ctx.save(); ctx.filter = 'blur(14px)'; ctx.lineCap = 'round';
        ctx.strokeStyle = col(_lt(hc, 0.4), 0.26 * kk * (lx > 0 ? 1 : 0.55)); ctx.lineWidth = 54; ctx.beginPath(); ctx.moveTo(-40 + fx(-8), -292); ctx.bezierCurveTo(40, -300, 120, -262, 160 + fx(-6), -170); ctx.stroke();
        ctx.strokeStyle = col(_lt(hc, 0.3), 0.15 * kk * (lx < 0 ? 1 : 0.55)); ctx.lineWidth = 40; ctx.beginPath(); ctx.moveTo(-30, -280); ctx.quadraticCurveTo(-130, -250, -164 + fx(-6), -150); ctx.stroke();
        ctx.strokeStyle = col(_dk(hc, 0.5), 0.35); ctx.lineWidth = 40; ctx.beginPath(); ctx.moveTo(-hw + fx(2), -120); ctx.quadraticCurveTo(fx(2), -100, hw + fx(2), -120); ctx.stroke();   // the fringe's underside, darker
        ctx.restore();
        // a sheen band across the head's curve (the "halo"), broken by the clumps
        ctx.save(); ctx.filter = 'blur(5px)'; ctx.lineCap = 'round';
        for (let k = 0; k < 9; k++) { const a0 = lerp(-2.55, -0.6, k / 8), a1 = a0 + 0.14, rr = hw + 6, yy = -60; if ((k * 7 + (P.seed || 1)) % 3 === 0) continue;
            ctx.strokeStyle = col(_lt(hc, 0.5), (0.22 + 0.1 * Math.cos(a0 + 1.6 - lx)) * kk * (Math.cos(a0) * lx > -0.2 ? 1 : 0.5)); ctx.lineWidth = 9;
            ctx.beginPath(); ctx.ellipse(fx(-8), yy, rr * 0.92, 180, 0, a0, a1); ctx.stroke(); }
        ctx.restore();
        // strands: from the whorl to every tip, and over the crown to the sides
        const r = rngFrom((P.seed || 1) * 3 + 1); ctx.lineCap = 'round';
        const targets = D.tips.map(([x, y]) => sh(x + (fr && x * (D.fall || -1) > 0 ? 0 : 0), y)).concat([[-hw - 20, -60], [-hw - 10, -170], [hw + 20, -60], [hw + 10, -170], [-hw * 0.5, -300], [hw * 0.5, -300]].map(([x, y]) => sh(x, y)));
        if (D.curls) { const rc = rngFrom((P.seed || 1) * 13); for (let i = 0; i < 220; i++) { const a = -Math.PI * 1.1 + rc() * Math.PI * 1.2, rad = Math.sqrt(rc()), px = Math.cos(a) * (hw + 50) * rad + fx(-10), py = -40 + Math.sin(a) * 280 * rad, cr = 9 + rc() * 8, l = clamp(0.4 + px / 220 * lx);
            ctx.strokeStyle = col(_dk(hc, 0.55), 0.45); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, py, cr, 0.3, 3.6); ctx.stroke(); ctx.strokeStyle = col(_lt(hc, 0.35), 0.3 * l * kk); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(px, py - 2, cr * 0.8, 3.6, 5.6); ctx.stroke(); } }
        else for (let i = 0; i < 260; i++) { const T = targets[i % targets.length], j = (r() - 0.5) * 34, lite = r() < 0.3;
            const ex = T[0] + j, ey = T[1] - r() * 50, mxp = lerp(wx, ex, 0.55) + (ex - wx) * 0.12, myp = Math.min(wy, ey) - 40 - r() * 30;
            ctx.strokeStyle = lite ? col(_lt(hc, 0.34), (0.08 + 0.1 * r()) * kk) : col(_dk(hc, 0.42), 0.16 + 0.16 * r()); ctx.lineWidth = 0.8 + r() * 1.5;
            ctx.beginPath(); ctx.moveTo(wx + (r() - 0.5) * 16, wy + (r() - 0.5) * 10); ctx.quadraticCurveTo(mxp, myp, ex, ey); ctx.stroke(); }
        // clump creases: from each fringe valley up toward the whorl (dark), with the neighbour's lit edge beside it
        if (!D.curls) for (const [vx0, vy0] of D.valleys) { const [vx, vy] = sh(vx0, vy0), cx = lerp(vx, wx, 0.45), cy = lerp(vy, wy, 0.5) + 10, ex = lerp(vx, wx, 0.7), ey = lerp(vy, wy, 0.75);
            ctx.save(); ctx.filter = 'blur(1.6px)'; ctx.strokeStyle = col(_dk(hc, 0.6), 0.55); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(vx, vy + 4); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
            ctx.strokeStyle = col(_lt(hc, 0.35), 0.2 * kk); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(vx + 7, vy - 4); ctx.quadraticCurveTo(cx + 7, cy, ex + 5, ey); ctx.stroke(); ctx.restore(); }
        // crown tufts: a few creases radiating from the whorl
        if (!D.curls) for (let k = 0; k < 7; k++) { const a = lerp(-2.9, -0.25, k / 6), ex = wx + Math.cos(a) * 150, ey = wy + Math.sin(a) * 60 + 16;
            ctx.save(); ctx.filter = 'blur(1.4px)'; ctx.strokeStyle = col(_dk(hc, 0.55), 0.4); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(lerp(wx, ex, 0.5), Math.min(wy, ey) - 26, ex, ey); ctx.stroke(); ctx.restore(); }
        ctx.fillStyle = rg(ctx, wx, wy, 1, 26, [[0, col(_dk(hc, 0.6), 0.6)], [1, col(_dk(hc, 0.6), 0)]]); ctx.fillRect(wx - 30, wy - 30, 60, 60);   // the whorl
        ctx.restore();
        ctx.save(); ctx.filter = 'blur(1.4px)'; ctx.strokeStyle = col(_dk(hc, 0.2), 0.7); ctx.lineWidth = 2.6; mpath(); ctx.stroke(); ctx.restore();
        ctx.save(); mpath(); ctx.clip(); cv2HairRim(ctx, Lt, () => { ctx.beginPath(); smoothPath(ctx, M.slice(0, 71), false, 0.42); }); ctx.restore();
        // the fringe lock he pushes back: lifted over the mass while e.fringe > 0 (drawn as one clump)
        if (fr > 0.02 && D.tips.length) { const T = D.tips.find(q => q[2]) || D.tips[0], a = sh(T[0] + 30, -250), c = sh(lerp(T[0], T[0] + 60, fr), lerp(T[1], -228, fr));
            saLock2(ctx, hc, a[0], a[1], lerp(a[0], c[0], 0.5) - 20, lerp(a[1], c[1], 0.5) - 20, c[0], c[1], 26, 0.6 * kk, { seed: 5 }); }
        ctx.strokeStyle = col(_lt(hc, 0.3), 0.28); ctx.lineWidth = 1.1;
        for (let k = 0; k < 7; k++) { const a0 = -2.7 + k * 0.4, x0 = Math.cos(a0) * (hw + 34) + fx(-8), y0 = -130 + Math.sin(a0) * 190; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 * 1.06 + fbm(t * 0.7 + k, k) * 7, y0 - 16, x0 * 1.1 + 7 * Math.sin(k * 2.1), y0 - 6); ctx.stroke(); }
        return;
    }
    const cap = D.cap.map(([x, y]) => sh(x, y)), path = () => smoothPath(ctx, cap, true, 0.8);
    ctx.save(); ctx.filter = 'blur(8px)'; ctx.globalAlpha = 0.3; ctx.translate(3, 14); path(); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();   // the hair's soft shadow on the forehead
    ctx.save(); path(); ctx.clip();
    ctx.fillStyle = rg(ctx, lx * 70 + fx(-6), -250, 10, 300, [[0, col(_lt(hc, 0.12))], [0.55, col(hc)], [1, col(_dk(hc, 0.45))]]); ctx.fillRect(-300, -380, 600, 480);
    ctx.save(); ctx.filter = 'blur(12px)'; ctx.lineCap = 'round';
    ctx.strokeStyle = col(_lt(hc, 0.38), 0.24 * kk * (lx > 0 ? 1 : 0.6)); ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(-60 + fx(-8), -276); ctx.bezierCurveTo(20, -290, 110, -262, 150 + fx(-6), -186); ctx.stroke();
    ctx.strokeStyle = col(_lt(hc, 0.3), 0.16 * kk * (lx < 0 ? 1 : 0.6)); ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(-40, -262); ctx.quadraticCurveTo(-130, -236, -158 + fx(-6), -150); ctx.stroke(); ctx.restore();
    const r = rngFrom((P.seed || 1) * 3 + 1); ctx.lineCap = 'round';
    if (D.buzz) { for (let i = 0; i < 900; i++) { const x = (r() - 0.5) * 2 * (hw + 6), y = -250 + r() * 240; ctx.fillStyle = r() < 0.5 ? col(_dk(hc, 0.4), 0.35) : col(_lt(hc, 0.2), 0.18); ctx.fillRect(x + fx(-6), y, 1.6, 2.6); } }
    else { const [wx, wy] = D.whorl ? [D.whorl[0] + fx(-10), D.whorl[1]] : [D.part + fx(-10), -276];
        for (let i = 0; i < 170; i++) { const a = D.whorl ? -Math.PI * 1.05 + r() * Math.PI * 1.1 : (r() < 0.5 ? Math.PI * 0.8 : Math.PI * 0.2) + (r() - 0.5) * 0.5, L = 120 + r() * 200;
            const ex = wx + Math.cos(a) * L * 1.15, ey = wy + Math.abs(Math.sin(a)) * L * 0.5 + 60 + r() * 80, lite = r() < 0.28;
            ctx.strokeStyle = lite ? col(_lt(hc, 0.32), (0.06 + 0.1 * r()) * kk) : col(_dk(hc, 0.4), 0.14 + 0.16 * r()); ctx.lineWidth = 0.8 + r() * 1.4;
            ctx.beginPath(); ctx.moveTo(wx + (r() - 0.5) * 10, wy + (r() - 0.5) * 8); ctx.quadraticCurveTo(lerp(wx, ex, 0.5) + (r() - 0.5) * 40, lerp(wy, ey, 0.5) - 30, ex, ey); ctx.stroke(); } }
    ctx.fillStyle = rg(ctx, lx * 60, -220, 4, 160, [[0, col(Lt.key || '#fff0dc', 0.1 * kk)], [1, col(Lt.key || '#fff0dc', 0)]]); ctx.fillRect(-300, -380, 600, 480);
    ctx.restore();
    ctx.save(); ctx.filter = 'blur(1.8px)'; ctx.strokeStyle = col(hc, 0.6); ctx.lineWidth = 3.5; path(); ctx.stroke(); ctx.restore();
    if (D.buzz) return;
    if (D.curls) { // tight curls: small rings packed over the cap, bulging past its outline; lit on the key side
        const rr = rngFrom((P.seed || 1) * 11); for (let i = 0; i < 120; i++) { const a = -Math.PI + rr() * Math.PI, rad = lerp(0.55, 1.02, Math.sqrt(rr())), px = Math.cos(a) * (hw + 34) * rad + fx(-10), py = -12 + Math.sin(a) * (300) * rad * 0.92;
            if (py > -20 && Math.abs(px) < hw - 10) continue; if (py > -120 && Math.abs(px) < hw * 0.75) continue;
            const cr = 13 + rr() * 9, l = clamp(0.3 + px / 200 * lx); ctx.fillStyle = rg(ctx, px - cr * 0.3 * Math.sign(lx || 1), py - cr * 0.3, 1, cr, [[0, col(_lt(hc, 0.12 + 0.2 * l))], [0.7, col(hc)], [1, col(_dk(hc, 0.45))]]); ellipse(ctx, px, py, cr, cr * 0.9); ctx.fill();
            ctx.strokeStyle = col(_dk(hc, 0.5), 0.45); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(px, py, cr * 0.55, 0.4, 4.2); ctx.stroke(); }
        return; }
    // curtains (long, bob): from the part, over the ears, down past the jaw (in front of the bust)
    for (const c of D.curtains) { const x0 = c.x0 + fx(-8), far = c.sd * yaw < 0, o = fx(-10) * (far ? 1.3 : 1);
        // the curtain hugs the face: from the part out over the temple, then down outside the cheek and jaw
        const K = [[x0 + c.sd * 30, -250], [c.sd * hw * 0.72 + o * 0.5, -196], [c.sd * (hw + 4) + o, -96], [c.sd * (hw + 16) + o, 20], [c.sd * (hw + 18) + o + sw * 0.3, 130], [c.sd * (hw + 10) + o + sw * 0.6, -150 + c.len]];
        const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10, f = u * (K.length - 1), k = Math.min(K.length - 2, Math.floor(f)), q = f - k;
            pts.push([lerp(K[k][0], K[k + 1][0], q) + c.sd * c.wav * Math.sin(u * Math.PI * 1.6 + (c.seed % 7) * 0.6) * u, lerp(K[k][1], K[k + 1][1], q)]); }
        cvRibbon(ctx, hc, pts, c.w, Lt.key || '#fff0dc', c.sd * lx > 0 ? 1 : 0.6, { lx: c.sd * lx, seed: c.seed, n: 16, dark: far ? 0.12 : 0.04 }); }
    // locks
    for (const L of D.locks) { const a = sh(L.x0, L.y0), b = sh(L.cx, L.cy); let tx = L.x1 + sw * (L.k ?? 1), ty = L.y1;
        if (L.fringe) { tx = lerp(tx, L.x0 + 40, fr * 0.7); ty = lerp(ty, -220, fr); }
        const c = sh(tx, ty); saLock2(ctx, hc, a[0], a[1], b[0], b[1], c[0], c[1], L.w0, lit((a[0] + c[0]) / 2), { seed: L.seed, hook: L.hook || 0, dark: L.back ? 0.08 : 0 }); }
    cv2HairRim(ctx, Lt, () => { ctx.beginPath(); const o = D.cap.slice(0, 9).map(([x, y]) => sh(x, y)); smoothPath(ctx, o, false, 0.8); });
    // flyaways
    ctx.strokeStyle = col(_lt(hc, 0.3), 0.28); ctx.lineWidth = 1.1;
    for (let k = 0; k < 7; k++) { const a0 = -2.7 + k * 0.4, x0 = Math.cos(a0) * (hw + 34) + fx(-8), y0 = -130 + Math.sin(a0) * 190; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 * 1.06 + fbm(t * 0.7 + k, k) * 7, y0 - 16, x0 * 1.1 + 7 * Math.sin(k * 2.1), y0 - 6); ctx.stroke(); }
}
{ const _hb = ttHairBack, _h = ttHair, _b = ttBust;
  ttHairBack = function (ctx, P, e, Lt, t, fx) { if (SA_HAIR_STYLES.includes(P.hair)) return saHairBack(ctx, P, e, Lt, t, fx); return _hb(ctx, P, e, Lt, t, fx); };
  ttHair = function (ctx, P, e, Lt, t, fx) { if (SA_HAIR_STYLES.includes(P.hair)) return saHairFront(ctx, P, e, Lt, t, fx); return _h(ctx, P, e, Lt, t, fx); };
  ttBust = function (ctx, P, e, Lt, t, o = {}) { if (SA_HAIR_STYLES.includes(P.hair) && o.backHair !== false) saHairLongBack(ctx, P, e, Lt, t); return _b(ctx, P, e, Lt, t, o); }; }
