// ============================================================================
// ALZHEIMER'S final · the mind (F2). A stylised, medically faithful picture, not a diagram:
//   azBrain       the brain from the side, translucent (deep blue glass, the folds as fine light lines), the
//                 hippocampus deep in the temporal lobe lit gold (where new memories are made), memory pathways
//                 from it to the cortex where memories are kept, little lit photographs along them
//   azNeuroField  the network close: neurons (soma, nucleus, dendrite trees), axons between them, synaptic sparks
//                 on the harp notes; amyloid plaques gather BETWEEN the cells, tau tangles twist INSIDE them; links
//                 fail one by one (the newest first), the memories they held go dark; the oldest one still glows
//   azMemThumb    small photographs rendered from the film's own shots (cached once per page)
// Colours: memory = warm gold; the healthy tissue = deep blue; damage = rust (plaques) and violet-black (tangles).
// ============================================================================
'use strict';
const AZ_SPARKS = (BM.events.spark || []).map(e => e.t);
// ---------------------------------------------------------------- memory photographs (from the film's own frames)
const AZ_THUMBS = {};
function azMemThumb(key) {
    if (AZ_THUMBS[key]) return AZ_THUMBS[key];
    const spec = { wedding: ['S6 the wedding photo', 7.2], baby: ['S7a mother and baby', 7.9], dance: ['F1 the kitchen dance', 10.6], dtr: ['S4 her daughter', 2.95], feet: ['F1 the kitchen dance', 9.5] }[key];
    const sh = SHOTS.find(z => z.name === spec[0] || z.name.startsWith(spec[0]));
    const big = mkCanvas(W, H), bx = big.getContext('2d'); bx.fillStyle = '#000'; bx.fillRect(0, 0, W, H);
    if (key === 'wedding') { bx.save(); azWeddingScene(bx, 7.0, 1); bx.restore(); }
    else if (sh) { bx.save(); sh.fn(bx, spec[1] - sh.a, spec[1], sh.b - sh.a); bx.restore(); }
    // a square-ish print from the upper middle of the frame (where the faces are)
    const c = mkCanvas(300, 360), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    const sy = key === 'dtr' ? 330 : key === 'feet' ? 900 : key === 'wedding' ? 420 : 300; x.drawImage(big, 90, sy, 900, 1080, 0, 0, 300, 360);
    return AZ_THUMBS[key] = c;
}
// a small photograph: white border, a soft gold halo while it is alive; k 0..1 (1 alive, 0 dark), fade 0..1
function azMemCard(ctx, x, y, s, rot, key, k, o = {}) {
    const img = azMemThumb(key), w = 150 * s, h = 180 * s, b = 10 * s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = o.alpha ?? 1;
    if (k > 0.02) glow(ctx, 0, 0, w * 1.4, '#ffcf7a', 0.5 * k * (o.glow ?? 1));
    ctx.fillStyle = `rgba(0,0,0,${0.4})`; ctx.fillRect(-w / 2 - b + 6, -h / 2 - b + 8, w + 2 * b, h + 2 * b);
    ctx.fillStyle = ttHex(mix('#3a3a44', '#f6efe0', 0.25 + 0.75 * k)); ctx.fillRect(-w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b + 14 * s);
    ctx.filter = `grayscale(${(1 - k).toFixed(2)}) brightness(${(0.25 + 0.75 * k).toFixed(2)}) sepia(${(0.25 * k).toFixed(2)})`; ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.filter = 'none';
    if (k < 0.98) { ctx.fillStyle = `rgba(10,12,24,${0.55 * (1 - k)})`; ctx.fillRect(-w / 2, -h / 2, w, h); }
    ctx.restore();
}

// ---------------------------------------------------------------- the brain, from the side (frontal lobe left)
function azBrainPath(ctx) {
    ctx.beginPath(); ctx.moveTo(-440, -20);
    ctx.bezierCurveTo(-450, -230, -260, -360, -40, -370); ctx.bezierCurveTo(200, -380, 400, -260, 440, -80);
    ctx.bezierCurveTo(470, 40, 430, 120, 360, 150); ctx.bezierCurveTo(300, 170, 230, 160, 170, 190);
    ctx.bezierCurveTo(110, 240, 0, 250, -110, 230); ctx.bezierCurveTo(-200, 216, -240, 150, -250, 110);
    ctx.bezierCurveTo(-300, 130, -380, 120, -420, 80); ctx.bezierCurveTo(-445, 50, -445, 20, -440, -20); ctx.closePath();
}
function azBrainFolds(seed = 3) {   // cached polylines for the sulci: long, smooth meanders packed across the cortex
    const r = rngFrom(seed), L = [];
    for (let i = 0; i < 120; i++) { let x = -430 + r() * 870, y = -370 + r() * 610, a = r() * TAU; const pts = [[x, y]], turn = (r() < 0.5 ? -1 : 1) * (0.18 + r() * 0.22);
        for (let k = 0; k < 9; k++) { a += turn * Math.sin(k * 0.9 + i) + (r() - 0.5) * 0.5; x += Math.cos(a) * 16; y += Math.sin(a) * 16; pts.push([x, y]); }
        L.push(pts); }
    return L;
}
let AZ_FOLDS = null;
// o: { hippo 0..1, net 0..1, decay 0..1, cards: [[x, y, rot, key, k]], t }
function azBrain(ctx, x, y, s, t, o = {}) {
    if (!AZ_FOLDS) AZ_FOLDS = azBrainFolds();
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // glass body: a deep blue gradient, the edge brighter (fresnel), the cerebellum and the brainstem below
    ctx.save(); ctx.globalAlpha = o.alpha ?? 1;
    ctx.fillStyle = lg(ctx, 90, 200, 200, 200, [[0, 'rgba(40,70,140,0.7)'], [1, 'rgba(70,110,190,0.6)']]); ctx.beginPath(); ctx.moveTo(90, 180); ctx.quadraticCurveTo(110, 300, 70, 470); ctx.lineTo(150, 476); ctx.quadraticCurveTo(190, 320, 210, 190); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(160,200,255,0.4)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.ellipse(300, 222, 150, 88, -0.18, 0, TAU); ctx.fillStyle = rg(ctx, 290, 200, 10, 170, [[0, 'rgba(80,120,200,0.6)'], [1, 'rgba(30,50,110,0.6)']]); ctx.fill(); ctx.clip();
    ctx.strokeStyle = 'rgba(190,220,255,0.35)'; ctx.lineWidth = 2.2; for (let k = -9; k <= 9; k++) { ctx.beginPath(); for (let i = 0; i <= 20; i++) { const x = 150 + i * 15, y = 222 + k * 10 + 0.0016 * (x - 300) ** 2 * (k / 9) * 22 + Math.sin(i * 1.3 + k) * 1.5; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    ctx.restore(); ctx.strokeStyle = 'rgba(160,200,255,0.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(300, 222, 150, 88, -0.18, 0, TAU); ctx.stroke();
    azBrainPath(ctx); ctx.fillStyle = rg(ctx, -60, -120, 40, 560, [[0, 'rgba(60,96,180,0.5)'], [0.7, 'rgba(26,44,104,0.6)'], [1, 'rgba(14,24,60,0.7)']]); ctx.fill();
    ctx.save(); azBrainPath(ctx); ctx.clip();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const pts of AZ_FOLDS) { const path = (dx, dy) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0] + dx, p[1] + dy) : ctx.moveTo(p[0] + dx, p[1] + dy)); };
        path(3, 4); ctx.strokeStyle = 'rgba(190,220,255,0.22)'; ctx.lineWidth = 5; ctx.stroke(); path(0, 0); ctx.strokeStyle = 'rgba(6,12,40,0.55)'; ctx.lineWidth = 5; ctx.stroke(); }
    // the lateral (Sylvian) fissure and the central sulcus: the two landmarks every brain drawing needs
    ctx.strokeStyle = 'rgba(8,14,40,0.75)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-250, 110); ctx.bezierCurveTo(-120, 60, 40, 20, 200, -40); ctx.stroke(); ctx.beginPath(); ctx.moveTo(60, -372); ctx.bezierCurveTo(30, -250, 10, -120, -20, 20); ctx.stroke();
    ctx.strokeStyle = 'rgba(200,226,255,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-250, 104); ctx.bezierCurveTo(-120, 54, 40, 14, 200, -46); ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, -380, 0, 250, [[0, 'rgba(180,210,255,0.16)'], [0.5, 'rgba(180,210,255,0)'], [1, 'rgba(0,0,30,0.3)']]); ctx.fillRect(-460, -400, 920, 680);
    // decay: the tissue darkens and thins (the folds' gaps widen) with o.decay
    if (o.decay) { ctx.fillStyle = `rgba(8,8,24,${0.35 * o.decay})`; ctx.fillRect(-460, -400, 920, 680); }
    ctx.restore();
    ctx.globalCompositeOperation = 'screen'; azBrainPath(ctx); ctx.strokeStyle = 'rgba(150,200,255,0.5)'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = 'rgba(150,200,255,0.12)'; ctx.lineWidth = 26; ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
    // the hippocampus: a curled seahorse shape deep in the temporal lobe, lit gold; its pathways to the cortex
    const hp = [[-130, 128], [-80, 150], [-20, 160], [40, 152], [86, 128], [108, 96], [102, 70], [82, 62], [70, 78]], H_ = o.hippo ?? 0;
    if (H_ > 0.01) {
        const sp = pls(AZ_SPARKS, t, 0.09);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); smoothPath(ctx, hp, false, 0.8); ctx.strokeStyle = `rgba(255,190,90,${0.2 * H_})`; ctx.lineWidth = 40; ctx.stroke();
        ctx.strokeStyle = `rgba(255,206,120,${(0.5 + 0.35 * sp) * H_})`; ctx.lineWidth = 20; ctx.stroke(); ctx.strokeStyle = `rgba(255,244,210,${(0.55 + 0.4 * sp) * H_})`; ctx.lineWidth = 6; ctx.stroke();
        for (let i = 0; i < 7; i++) { const p = hp[i], q = hp[i + 1], nx = -(q[1] - p[1]), ny = q[0] - p[0], L = Math.hypot(nx, ny) || 1; ctx.strokeStyle = `rgba(255,230,170,${0.35 * H_})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p[0] - nx / L * 10, p[1] - ny / L * 10); ctx.lineTo(p[0] + nx / L * 10, p[1] + ny / L * 10); ctx.stroke(); }
        glow(ctx, -10, 140, 170 + 50 * sp, '#ffb84a', (0.4 + 0.3 * sp) * H_);
        // pathways: from the hippocampus out to the cortex (memories are consolidated and kept there)
        const N_ = o.net ?? 0;
        if (N_ > 0.01) { const r = rngFrom(17); for (let i = 0; i < 9; i++) { const a = hp[Math.floor(r() * hp.length)], b = [-380 + r() * 760, -330 + r() * 300], c1 = [lerp(a[0], b[0], 0.3) + (r() - 0.5) * 200, lerp(a[1], b[1], 0.5) - 60];
            const fade = o.cut ? clamp(1 - (o.cut - i * 0.06) * 3) : 1;
            ctx.strokeStyle = `rgba(255,200,110,${0.32 * N_ * fade})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c1[0], c1[1], b[0], b[1]); ctx.stroke();
            const ph = ((t * 0.9 + i * 0.37) % 1), q = [lerp(lerp(a[0], c1[0], ph), lerp(c1[0], b[0], ph), ph), lerp(lerp(a[1], c1[1], ph), lerp(c1[1], b[1], ph), ph)];
            glow(ctx, q[0], q[1], 26, '#ffe2a0', 0.8 * N_ * fade); } }
        ctx.restore();
    }
    for (const [cx, cy, rot, key, k] of (o.cards || [])) azMemCard(ctx, cx, cy, 0.9, rot, key, k);
    ctx.restore();
}

// ---------------------------------------------------------------- the network
// world: a field 1600 x 2600 around the frame; each neuron { x, y, z (depth), r, seed, tree, tangle (onset), dim }
let AZ_NET = null;
function azNeuronTree(seed, r0) {
    const r = rngFrom(seed), B = [];
    const grow = (x, y, a, w, len, d) => { const n = 5 + Math.floor(r() * 3), pts = [[x, y]]; let px = x, py = y, pa = a;
        for (let k = 0; k < n; k++) { pa += (r() - 0.5) * 0.5; px += Math.cos(pa) * len / n; py += Math.sin(pa) * len / n; pts.push([px, py]); }
        B.push({ pts, w }); if (d < 3) { const m = d < 1 ? 2 : 1 + (r() < 0.6 ? 1 : 0); for (let i = 0; i < m; i++) { const j = 2 + Math.floor(r() * (pts.length - 2)); grow(pts[j][0], pts[j][1], pa + (r() < 0.5 ? -1 : 1) * (0.4 + r() * 0.6), w * 0.62, len * (0.55 + r() * 0.2), d + 1); } } };
    const nb = 5 + Math.floor(r() * 3); for (let i = 0; i < nb; i++) { const a = i / nb * TAU + r() * 0.6; grow(Math.cos(a) * r0 * 0.8, Math.sin(a) * r0 * 0.8, a, r0 * 0.34, 150 + r() * 130, 0); }
    return B;
}
function azNetBuild() {
    const r = rngFrom(203), N = [];
    const spots = [[540, 520], [190, 760], [880, 860], [470, 1060], [150, 1260], [830, 1300], [560, 1580], [260, 380], [920, 420], [-140, 980], [1220, 1080], [330, 1840], [880, 1820], [600, 160], [-160, 380], [1240, 640], [100, 1620], [1180, 1560]];
    spots.forEach(([x, y], i) => { const z = i < 7 ? 1 : 0.55 + r() * 0.3; N.push({ i, x: x + (r() - 0.5) * 60, y: y + (r() - 0.5) * 60, z, r: (34 + r() * 14) * (z < 1 ? 0.8 : 1), seed: 300 + i * 17, tangle: 99, dim: 99 }); });
    N.forEach(n => n.tree = azNeuronTree(n.seed, n.r));
    // axons: each near neuron to two or three neighbours (near ones first)
    const E = [], near = N.filter(n => n.z === 1);
    const add = (a, b, tb, mem) => E.push({ a, b, tb, mem, bend: (rngFrom(a.i * 31 + b.i)() - 0.5) * 220 });
    add(N[0], N[1], 15.0); add(N[0], N[2], 14.35); add(N[1], N[3], 99); add(N[2], N[3], 14.6); add(N[3], N[4], 15.92); add(N[3], N[5], 15.25); add(N[4], N[6], 16.38); add(N[5], N[6], 16.15);
    add(N[0], N[7], 14.15); add(N[0], N[8], 14.9); add(N[1], N[9], 15.6); add(N[2], N[10], 14.5); add(N[6], N[11], 16.5); add(N[6], N[12], 15.4); add(N[7], N[14], 99); add(N[8], N[15], 15.1); add(N[4], N[16], 99); add(N[5], N[17], 15.7); add(N[0], N[13], 14.7);
    // tangles grow inside some cells (they dim afterwards)
    [[2, 14.1], [5, 14.55], [8, 14.3], [10, 14.4], [3, 14.45], [12, 15.0]].forEach(([i, tt]) => { N[i].tangle = tt; N[i].dim = tt + 0.9; });
    // plaques between the cells
    const P = [[700, 720, 1.0, 13.55], [330, 920, 0.85, 13.8], [720, 1150, 1.2, 14.05], [300, 1420, 0.9, 14.3], [720, 1480, 0.8, 14.6], [1000, 1080, 0.9, 13.95], [80, 560, 0.75, 14.45], [480, 300, 0.7, 14.8]];
    // the memories held by the network (the newest is the daughter's face today; the oldest the kitchen dance)
    const M = [{ key: 'dtr', n: 2, dx: 120, dy: -170, rot: 0.08, dark: 14.35 }, { key: 'baby', n: 3, dx: 170, dy: -60, rot: -0.06, dark: 15.25 }, { key: 'wedding', n: 1, dx: -40, dy: -190, rot: -0.07, dark: 99 }, { key: 'dance', n: 0, dx: 10, dy: -200, rot: 0.05, dark: 99 }];
    return { N, E, P, M };
}
function azNeuronSprite(n) {
    const key = 'neuron' + n.i, S = 760;
    if (AZ_THUMBS[key]) return AZ_THUMBS[key];
    const c = mkCanvas(S, S), x = c.getContext('2d'); x.translate(S / 2, S / 2); x.lineCap = 'round'; x.lineJoin = 'round';
    // dendrites: a soft glow pass then the fine core, tapering
    for (const pass of [0, 1]) for (const b of n.tree) { x.strokeStyle = pass ? 'rgba(220,236,255,0.85)' : 'rgba(110,160,255,0.22)'; x.lineWidth = pass ? Math.max(1, b.w * 0.55) : b.w * 2.6;
        x.beginPath(); b.pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke();
        if (pass) { x.fillStyle = 'rgba(220,236,255,0.8)'; const e = b.pts[b.pts.length - 1]; x.beginPath(); x.arc(e[0], e[1], Math.max(1.2, b.w * 0.3), 0, TAU); x.fill(); } }
    // the soma: a translucent body with a nucleus
    x.fillStyle = 'rgba(130,170,255,0.35)'; x.beginPath(); x.arc(0, 0, n.r * 1.35, 0, TAU); x.fill();
    x.fillStyle = (() => { const g = x.createRadialGradient(-n.r * 0.3, -n.r * 0.3, 1, 0, 0, n.r * 1.1); g.addColorStop(0, 'rgba(240,248,255,0.95)'); g.addColorStop(0.5, 'rgba(150,190,255,0.8)'); g.addColorStop(1, 'rgba(60,90,190,0.6)'); return g; })(); x.beginPath(); x.arc(0, 0, n.r, 0, TAU); x.fill();
    x.fillStyle = 'rgba(40,60,140,0.55)'; x.beginPath(); x.arc(n.r * 0.1, n.r * 0.05, n.r * 0.42, 0, TAU); x.fill(); x.fillStyle = 'rgba(230,240,255,0.7)'; x.beginPath(); x.arc(n.r * 0.02, -n.r * 0.05, n.r * 0.14, 0, TAU); x.fill();
    if (n.z < 1) { const c2 = mkCanvas(S, S), x2 = c2.getContext('2d'); x2.filter = `blur(${((1 - n.z) * 14).toFixed(1)}px)`; x2.drawImage(c, 0, 0); return AZ_THUMBS[key] = c2; }
    return AZ_THUMBS[key] = c;
}
// an amyloid plaque: a dense rust core of clumped deposits with fibrous spikes and a hazy halo (between the cells)
function azPlaque(ctx, x, y, s, k, t, seed) {
    if (k <= 0.01) return; const r = rngFrom(seed);
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (0.4 + 0.6 * easeOut(k, 2)), s * (0.4 + 0.6 * easeOut(k, 2))); ctx.globalAlpha = clamp(k * 1.6);
    ctx.fillStyle = rg(ctx, 0, 0, 10, 130, [[0, 'rgba(200,120,50,0.35)'], [1, 'rgba(200,120,50,0)']]); ctx.beginPath(); ctx.arc(0, 0, 130, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(214,150,80,0.7)'; ctx.lineWidth = 2.5; for (let i = 0; i < 40; i++) { const a = r() * TAU, l0 = 20 + r() * 20, l1 = 50 + r() * 50; ctx.beginPath(); ctx.moveTo(Math.cos(a) * l0, Math.sin(a) * l0); ctx.lineTo(Math.cos(a + (r() - 0.5) * 0.3) * l1, Math.sin(a + (r() - 0.5) * 0.3) * l1); ctx.stroke(); }
    for (let i = 0; i < 26; i++) { const a = r() * TAU, d = r() * 34, rr = 8 + r() * 16; ctx.fillStyle = `rgba(${150 + r() * 60 | 0},${80 + r() * 40 | 0},${30 + r() * 20 | 0},0.9)`; ctx.beginPath(); ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, rr, rr * (0.6 + r() * 0.4), r() * 3, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,200,140,0.35)'; ctx.beginPath(); ctx.arc(-8, -10, 14, 0, TAU); ctx.fill();
    ctx.restore();
}
// a tau tangle: dark twisted paired filaments coiling inside the cell body
function azTangle(ctx, x, y, r0, k, seed) {
    if (k <= 0.01) return; const r = rngFrom(seed);
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = clamp(k * 1.4); ctx.lineCap = 'round';
    for (let f = 0; f < 3; f++) { const a0 = r() * TAU, len = r0 * (1.9 + 0.9 * k);
        for (const [w, c] of [[16, 'rgba(150,60,200,0.25)'], [8, 'rgba(24,6,34,0.9)'], [3, 'rgba(200,120,240,0.85)']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
            for (let i = 0; i <= 30; i++) { const u = i / 30 * k, ax = Math.cos(a0) * (u - 0.5) * len, ay = Math.sin(a0) * (u - 0.5) * len, tw = Math.sin(u * 22 + f) * r0 * 0.18; ctx.lineTo(ax - Math.sin(a0) * tw, ay + Math.cos(a0) * tw); } ctx.stroke(); } }
    ctx.restore();
}
function azNeuroField(ctx, t, cam, o = {}) {
    if (!AZ_NET) AZ_NET = azNetBuild();
    const { N, E, P, M } = AZ_NET, sparks = AZ_SPARKS;
    // the deep tissue: dark blue, faint fibres
    ctx.fillStyle = rg(ctx, 540, 900, 100, 1400, [[0, '#14204a'], [0.6, '#0a1230'], [1, '#04060f']]); ctx.fillRect(0, 0, W, H);
    ttMotes(ctx, t, 0, 0, W, H, 70, '#9ab8ff', 0.25, 5);
    const P2 = (n, depth = n.z) => { const z = 1 + (cam.z - 1) * depth; return [(n.x - 540 - cam.x * depth) * z + 540, (n.y - 960 - cam.y * depth) * z + 960, z]; };
    // far neurons (blurred sprites), then links, then near neurons
    const drawN = n => { const [x, y, z] = P2(n), sp = azNeuronSprite(n), dim = clamp((t - n.dim) / 1.2), fl = n.z === 1 ? 0.25 * pls(sparks.filter(s => (s * 7.3 + n.i) % 3 < 1), t, 0.1) : 0;
        ctx.save(); ctx.globalAlpha = (n.z < 1 ? 0.55 : 1) * (1 - 0.6 * dim); ctx.globalCompositeOperation = 'lighter'; const S_ = 760 * z * (n.z < 1 ? 0.8 : 1); ctx.drawImage(sp, x - S_ / 2, y - S_ / 2, S_, S_);
        if (fl > 0.01) glow(ctx, x, y, n.r * 3 * z, '#ffe2a0', fl); ctx.restore();
        azTangle(ctx, x, y, n.r * z, clamp((t - n.tangle) / 0.9), n.seed + 7); };
    N.filter(n => n.z < 1).forEach(drawN);
    // links: a glowing axon; when it fails it flickers, then parts and fades (a gap opens in the middle)
    const curve = (A, B, bend) => { const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1; return [mx - dy / L * bend, my + dx / L * bend]; };
    const qp = (A, C, B, u) => [lerp(lerp(A[0], C[0], u), lerp(C[0], B[0], u), u), lerp(lerp(A[1], C[1], u), lerp(C[1], B[1], u), u)];
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    E.forEach((e, ei) => { const A = P2(e.a), B = P2(e.b), z = (A[2] + B[2]) / 2, C = curve(A, B, e.bend * z), br = clamp((t - e.tb) / 0.45), flick = br > 0 && br < 0.5 ? (Math.sin(t * 90 + ei) > 0 ? 1 : 0.2) : 1;
        const alive = (1 - br) * flick, gap = br, seg = (u0, u1, a) => { ctx.beginPath(); for (let k = 0; k <= 16; k++) { const p = qp(A, C, B, lerp(u0, u1, k / 16)); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.strokeStyle = `rgba(120,170,255,${0.22 * a})`; ctx.lineWidth = 14 * z; ctx.stroke(); ctx.strokeStyle = `rgba(210,230,255,${0.7 * a})`; ctx.lineWidth = 2.5 * z; ctx.stroke(); };
        const da = e.a.z < 1 || e.b.z < 1 ? 0.5 : 1;
        if (gap < 0.01) seg(0, 1, da); else { seg(0, 0.5 - 0.45 * gap, da * Math.max(0.15, alive)); seg(0.5 + 0.45 * gap, 1, da * Math.max(0.15, alive)); if (br < 0.4) glow(ctx, qp(A, C, B, 0.5)[0], qp(A, C, B, 0.5)[1], 60 * z, '#ff9a6a', (0.4 - br) * 2); }
        // sparks: each harp note sends a pulse down one link (healthy links only); at a broken link it fizzles at the gap
        for (let si = 0; si < sparks.length; si++) { const s0 = sparks[si]; if ((si * 7 + ei * 3) % E.length > 2) continue; const d = t - s0; if (d < 0 || d > 0.5) continue;
            const u = easeInOut(d / 0.42, 1.4), lim = e.tb <= s0 ? 0.5 - 0.45 * clamp((s0 - e.tb) / 0.45) : 1, uu = Math.min(u, lim), p = qp(A, C, B, uu);
            glow(ctx, p[0], p[1], 46 * z, '#ffe4a8', (u > lim ? 0.5 : 1) * (1 - clamp((d - 0.38) / 0.12))); const pq = qp(A, C, B, Math.max(0, uu - 0.06)); ctx.strokeStyle = 'rgba(255,236,190,0.8)'; ctx.lineWidth = 5 * z; ctx.beginPath(); ctx.moveTo(pq[0], pq[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); }
    });
    ctx.restore();
    // plaques between the cells
    P.forEach(([x, y, s, t0], i) => { const q = P2({ x, y, z: 1 }); azPlaque(ctx, q[0], q[1], s * q[2], clamp((t - t0) / 1.1), t, 900 + i * 13); });
    N.filter(n => n.z === 1).forEach(drawN);
    // memories held along the network: lit photographs, the newest goes dark first
    M.forEach(m => { const n = N[m.n], q = P2(n), k = 1 - smooth(clamp((t - m.dark) / 0.6)); azMemCard(ctx, q[0] + m.dx * q[2], q[1] + m.dy * q[2], 0.95 * q[2], m.rot + 0.03 * Math.sin(t * 1.3 + m.n), m.key, k, { glow: 1 + 0.4 * pls(sparks, t, 0.1) }); });
    // labels: small, unobtrusive
    if (o.labels) { const la = o.labels, lab = (q, dx, dy, text, c, a, al) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a;
            ctx.font = '800 36px Inter'; const tw = ctx.measureText(text).width; let tx = al === 'right' ? q[0] + dx - tw : q[0] + dx; tx = clamp(tx, 40, W - 40 - tw); const ty = q[1] + dy;
            ctx.fillStyle = 'rgba(8,10,28,0.62)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(tx - 14, ty - 34, tw + 28, 48, 12); else ctx.rect(tx - 14, ty - 34, tw + 28, 48); ctx.fill();
            ctx.strokeStyle = col(c, 0.8); ctx.lineWidth = 2.5; const ex = clamp(q[0] + dx * 0.95, tx - 6, tx + tw + 6), ey = ty + (dy < 0 ? 16 : -36); ctx.beginPath(); ctx.moveTo(q[0] + dx * 0.18, q[1] + dy * 0.18); ctx.lineTo(ex, ey); ctx.stroke();
            ctx.fillStyle = col(c, 1); ctx.beginPath(); ctx.arc(q[0] + dx * 0.18, q[1] + dy * 0.18, 4, 0, 6.283); ctx.fill();
            ctx.textAlign = 'left'; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 8; ctx.fillText(text, tx, ty); ctx.restore(); };
        lab(P2({ x: 700, y: 720, z: 1 }), -150, -125, 'AMYLOID PLAQUE', '#ffd8b0', la.plaque, 'right');
        lab(P2(N[2]), 10, 150, 'TAU TANGLE', '#e2c8ff', la.tangle, 'left'); }
}
