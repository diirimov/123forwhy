// ============================================================================
// THE STROKE · the medical world (cold blue tissue, red blood): the artery tree with flowing red cells and the clot,
// the neuron field (the starved region flickers and dims one cell at a time, healthy tissue stays bright), the
// clot-vs-bleed split screen, the CT slice on the monitor, the anatomical brain and the BE FAST icons.
// Stylised and restrained: no gore. Everything is a pure function of t (seeded geometry).
// ============================================================================
'use strict';
// ---------------------------------------------------------------- tissue backdrop (blurred once per frame at low res)
function stTissue(ctx, t, key, o = {}) {
    const c0 = o.c0 || '#0a1024', c1 = o.c1 || '#1a2450', tone = o.tone || '#3a4a9a';
    soft(ctx, 'tis' + key, 6, x => {
        x.fillStyle = rg(x, W / 2, H * 0.45, 40, H * 0.8, [[0, c1], [1, c0]]); x.fillRect(-200, -200, W + 400, H + 400);
        const r = rngFrom(o.seed || 9);
        for (let k = 0; k < 46; k++) { const px = r() * W, py = r() * H, rr = 60 + r() * 160, dr = Math.sin(t * 0.4 + k) * 10;
            x.fillStyle = rg(x, px, py, 2, rr, [[0, col(tone, 0.22 + 0.15 * r())], [1, col(tone, 0)]]); ellipse(x, px + dr, py - dr, rr, rr * 0.8); x.fill(); }
    });
}
// ---------------------------------------------------------------- the artery tree
// generated once: segments {pts:[[x,y]x4] (cubic), w, lvl, parent, kids[], len}
const ST_TREE = (() => {
    const r = rngFrom(4242), segs = [];
    function grow(x, y, ang, len, w, lvl, parent) {
        const bend = (r() - 0.5) * 0.7, x1 = x + Math.cos(ang) * len, y1 = y + Math.sin(ang) * len;
        const pts = [[x, y], [x + Math.cos(ang - bend) * len * 0.35, y + Math.sin(ang - bend) * len * 0.35], [x1 - Math.cos(ang + bend) * len * 0.35, y1 - Math.sin(ang + bend) * len * 0.35], [x1, y1]];
        const s = { pts, w, lvl, parent, kids: [], len, id: segs.length }; segs.push(s); if (parent) parent.kids.push(s);
        if (lvl < 5) { const n = lvl < 2 ? 2 : (r() < 0.75 ? 2 : 3); for (let k = 0; k < n; k++) { const da = (k - (n - 1) / 2) * (0.62 - lvl * 0.05) + (r() - 0.5) * 0.25; grow(x1, y1, ang + da, len * (0.7 + r() * 0.12), w * (0.66 + r() * 0.06), lvl + 1, s); } }
    }
    grow(W / 2 - 20, H + 120, -Math.PI / 2, 520, 120, 0, null);
    return segs;
})();
// the clot sits at the start of a level-2 branch on the right; everything downstream is starved
const ST_CLOT_SEG = (() => { const c = ST_TREE.filter(s => s.lvl === 2).sort((a, b) => b.pts[0][0] - a.pts[0][0])[0]; return c; })();
const ST_DOWN = (() => { const set = new Set(); const walk = s => { set.add(s.id); s.kids.forEach(walk); }; walk(ST_CLOT_SEG); return set; })();
function stBez(p, u) { const v = 1 - u; return [v * v * v * p[0][0] + 3 * v * v * u * p[1][0] + 3 * v * u * u * p[2][0] + u * u * u * p[3][0], v * v * v * p[0][1] + 3 * v * v * u * p[1][1] + 3 * v * u * u * p[2][1] + u * u * u * p[3][1]]; }
function stBezD(p, u) { const a = stBez(p, Math.max(0, u - 0.01)), b = stBez(p, Math.min(1, u + 0.01)); return Math.atan2(b[1] - a[1], b[0] - a[0]); }
// a red blood cell seen at an angle (biconcave disc)
function stRBC(ctx, x, y, r, rot, a = 1, c = '#d8262e') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a; const cc = typeof c === 'string' ? c : col(c);
    ctx.fillStyle = rg(ctx, -r * 0.3, -r * 0.3, 1, r * 1.2, [[0, tint(c, 0.35)], [0.6, cc], [1, shade(c, 0.45)]]); ellipse(ctx, 0, 0, r, r * 0.62); ctx.fill();
    ctx.fillStyle = shadeA(c, 0.35, 0.6); ellipse(ctx, 0, 0, r * 0.45, r * 0.26); ctx.fill();
    ctx.restore();
}
// o.tClot: when the clot lodges; o.tau: how fast downstream flow fades; o.dead(seg) override; o.flow (speed)
function stArteries(ctx, t, o = {}) {
    const tc = o.tClot ?? 1e9, block = clamp((t - tc) / 0.25), starve = clamp((t - tc) / (o.tau ?? 1.6));
    const flowPos = (sp, down) => { if (!down || t < tc) return t * sp; const d = t - tc; return tc * sp + sp * 0.5 * (1 - Math.exp(-d / 0.5)); };
    const hb = heartP(t, 0.14);
    // walls (outer glow, wall, lumen), deepest level first so trunks overlap their branches
    const order = ST_TREE.slice().sort((a, b) => b.lvl - a.lvl);
    for (const s of order) {
        const down = ST_DOWN.has(s.id), dk = down ? starve : 0, w = s.w * (1 + 0.04 * hb * (1 - dk));
        const wallC = mix('#c83040', '#5a6a8a', dk), lumC = mix('#ff5a5a', '#2a3450', dk);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const path = () => { ctx.beginPath(); const p = s.pts; ctx.moveTo(p[0][0], p[0][1]); ctx.bezierCurveTo(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]); };
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = col(mix('#ff3a3a', '#3a5aa0', dk), 0.12); ctx.lineWidth = w * 2.2; path(); ctx.stroke(); ctx.restore();
        ctx.strokeStyle = shadeA(wallC, 0.5); ctx.lineWidth = w + 6; path(); ctx.stroke();
        ctx.strokeStyle = col(wallC); ctx.lineWidth = w; path(); ctx.stroke();
        ctx.strokeStyle = col(lumC, 0.85); ctx.lineWidth = w * 0.62; path(); ctx.stroke();
        ctx.strokeStyle = `rgba(255,220,220,${0.22 * (1 - dk)})`; ctx.lineWidth = w * 0.12; ctx.save(); ctx.translate(-w * 0.22, -w * 0.1); path(); ctx.stroke(); ctx.restore();
    }
    // cells: flow along each segment from root to tip
    for (const s of ST_TREE) {
        const down = ST_DOWN.has(s.id), n = Math.max(2, Math.round(s.len / (36 + s.lvl * 6))), sp = 0.55 + 0.1 * s.lvl, rr = Math.max(5, s.w * 0.2);
        const pos = flowPos(sp, down) + (down ? 0 : 0.06 * hb);
        for (let k = 0; k < n; k++) { const ofs = hash(s.id * 31 + k); let u = (pos + ofs + k / n) % 1;
            if (down && t >= tc) { /* starved: the cells pile up at the start and stop */ }
            const p = stBez(s.pts, u), lat = (hash(s.id * 7 + k) - 0.5) * s.w * 0.4, a = stBezD(s.pts, u);
            const fade = down ? 1 - 0.75 * starve : 1;
            stRBC(ctx, p[0] - Math.sin(a) * lat, p[1] + Math.cos(a) * lat, rr, a + Math.sin(t * 3 + k) * 0.6, fade, down ? mix('#d8262e', '#6a5a7a', starve) : '#d8262e'); }
    }
    // the clot: it slides in from the parent segment and lodges at the branch mouth
    if (t > tc - 1.4) { const s = ST_CLOT_SEG, u0 = clamp((t - (tc - 1.4)) / 1.4), uu = easeOut(u0, 3);
        const par = s.parent, pA = stBez(par.pts, 0.35), pB = stBez(s.pts, 0.12), x = lerp(pA[0], pB[0], uu), y = lerp(pA[1], pB[1], uu), R = s.w * 0.62 * (1 + 0.06 * hit(t, tc, 0.03, 0.2));
        stClotBlob(ctx, x, y, R, t, stBezD(s.pts, 0.1));
        if (block > 0) glow(ctx, x, y, R * 3.2, '#ff2a2a', 0.25 * block * (0.6 + 0.4 * heartP(t, 0.12)));
        return [x, y, R]; }
    return null;
}
// the clot: a dark knot of fibrin strands and trapped cells
function stClotBlob(ctx, x, y, R, t, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = rg(ctx, -R * 0.3, -R * 0.3, 2, R * 1.3, [[0, '#8a2838'], [0.6, '#5a1424'], [1, '#2a0812']]);
    ctx.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * TAU, rr = R * (1 + 0.12 * Math.sin(a * 3 + 1) + 0.08 * Math.sin(a * 5 + 2) + 0.03 * Math.sin(t * 2 + a)); const px = Math.cos(a) * rr * 1.25, py = Math.sin(a) * rr; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,6,12,0.8)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.clip(); const r = rngFrom(17);
    for (let k = 0; k < 9; k++) stRBC(ctx, (r() - 0.5) * R * 2, (r() - 0.5) * R * 1.4, R * 0.24, r() * 6, 0.7, '#a82230');
    ctx.strokeStyle = 'rgba(240,210,220,0.45)'; ctx.lineWidth = 2.2; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.moveTo((r() - 0.5) * R * 2.6, (r() - 0.5) * R * 2); ctx.quadraticCurveTo((r() - 0.5) * R, (r() - 0.5) * R, (r() - 0.5) * R * 2.6, (r() - 0.5) * R * 2); ctx.stroke(); }
    ctx.restore(); ctx.restore();
}
// ---------------------------------------------------------------- neurons
const ST_NEURONS = (() => { const r = rngFrom(777), out = [];
    for (let k = 0; k < 64; k++) { const x = 60 + r() * (W - 120), y = 120 + r() * (H - 300); if (out.some(n => Math.hypot(n.x - x, n.y - y) < 120)) continue;
        out.push({ x, y, r: 16 + r() * 10, rot: r() * TAU, d: Array.from({ length: 5 + Math.floor(r() * 3) }, () => ({ a: r() * TAU, L: 70 + r() * 90, b: r() })), seed: k }); }
    // the starved region: a disc on the right; each cell there gets a death time spread over the scene
    const cx = W * 0.66, cy = H * 0.42, R = 420;
    out.forEach(n => { const d = Math.hypot(n.x - cx, n.y - cy); n.zone = d < R ? 1 : d < R + 130 ? 0.5 : 0; n.rank = hash(n.seed * 9.1) * 0.7 + 0.3 * (d / R); });
    return out; })();
function stNeuron(ctx, n, t, glowK, dead) {
    const base = mix('#7ad8ff', '#4a4e5e', dead), core = col(mix('#e8fbff', '#6a6e7a', dead));
    ctx.save(); ctx.translate(n.x, n.y);
    ctx.strokeStyle = col(base, 0.5 + 0.4 * glowK); ctx.lineCap = 'round';
    for (const d of n.d) { const ex = Math.cos(d.a) * d.L, ey = Math.sin(d.a) * d.L; ctx.lineWidth = 6 - dead * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(ex * 0.5 + Math.sin(d.a * 3) * 20, ey * 0.5 + Math.cos(d.a * 2) * 20, ex, ey); ctx.stroke();
        ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ex * 0.7, ey * 0.7); ctx.lineTo(ex * 0.7 + Math.cos(d.a + 0.7) * 34, ey * 0.7 + Math.sin(d.a + 0.7) * 34); ctx.moveTo(ex, ey); ctx.lineTo(ex + Math.cos(d.a - 0.5) * 30, ey + Math.sin(d.a - 0.5) * 30); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, -n.r * 0.3, -n.r * 0.3, 1, n.r * 1.3, [[0, core], [0.7, col(base)], [1, shadeA(base, 0.4)]]); ellipse(ctx, 0, 0, n.r * 1.1, n.r); ctx.fill();
    ctx.restore();
    if (glowK > 0.02) glow(ctx, n.x, n.y, n.r * 6, '#5ac8ff', 0.5 * glowK * (1 - dead));
}
// t0..t1: the death window; flicker follows the 3-against-4 pulse (PULSES) and dims one cell at a time
function stNeuronField(ctx, t, t0, t1, o = {}) {
    const R = rngFrom(3);
    // synapse links between near neighbours with travelling sparks on kicks (healthy only)
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < ST_NEURONS.length; i++) for (let j = i + 1; j < ST_NEURONS.length; j++) { const a = ST_NEURONS[i], b = ST_NEURONS[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d > 230) continue;
        const dz = Math.max(stDeadK(a, t, t0, t1), stDeadK(b, t, t0, t1));
        ctx.strokeStyle = `rgba(90,180,255,${0.12 * (1 - dz)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        if (dz < 0.5) { const ph = since(KICKS, t), u = clamp(ph / 0.45); if (u < 1 && hash(i * 13 + j + Math.floor(t / BM.beat)) < 0.35) { const x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u); glow(ctx, x, y, 26, '#bfe8ff', 0.8 * (1 - u) * (1 - dz)); } } }
    ctx.restore();
    for (const n of ST_NEURONS) { const dead = stDeadK(n, t, t0, t1), dying = n.zone > 0 && dead < 1 && t > t0;
        let g = 0.55 + 0.25 * Math.sin(t * 2 + n.seed);
        if (dying) { const p = pls(PULSES, t + n.seed * 0.0, 0.08), flick = hash(n.seed * 3 + Math.floor((t - t0) / (BM.beat * 0.75))) < 0.5 ? p : 0; g = g * (1 - 0.8 * flick) * (1 - dead * 0.6) + 0.35 * flick * (1 - dead); }
        stNeuron(ctx, n, t, g, dead); }
}
function stDeadK(n, t, t0, t1) { if (!n.zone) return 0; const td = lerp(t0 + 0.8, t1, n.rank) + (n.zone < 1 ? (t1 - t0) * 0.5 : 0); return n.zone * easeInOut(clamp((t - td) / 0.6), 2); }
// ---------------------------------------------------------------- the split screen: a clot (cool) vs a bleed (red)
// draws one straight vessel across the panel; kind 'clot' or 'bleed'; u = progress 0..1
function stVesselPanel(ctx, t, x, y, w, h, kind, u, o = {}) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const isC = kind === 'clot';
    ctx.fillStyle = lg(ctx, x, y, x, y + h, isC ? [[0, '#0a1a2e'], [1, '#14304a']] : [[0, '#1e0a10'], [1, '#3a1018']]); ctx.fillRect(x, y, w, h);
    const r = rngFrom(isC ? 5 : 6); for (let k = 0; k < 18; k++) { const px = x + r() * w, py = y + r() * h, rr = 60 + r() * 120; ctx.fillStyle = rg(ctx, px, py, 2, rr, [[0, isC ? 'rgba(80,140,220,0.16)' : 'rgba(220,90,90,0.14)'], [1, 'rgba(0,0,0,0)']]); ellipse(ctx, px, py, rr, rr); ctx.fill(); }
    // brain tissue cells in the background (healthy: lit; starved or pressed: dimmer)
    for (let k = 0; k < 10; k++) { const n = ST_NEURONS[(k * 5 + (isC ? 0 : 3)) % ST_NEURONS.length], px = x + (n.x / W) * w, py = y + (n.y / H) * h * 1.4 % h; const dk = isC ? clamp((u - 0.3) * 1.4) * (px > x + w * 0.55 ? 1 : 0) : 0;
        glow(ctx, px, py, 60, isC ? '#5ac8ff' : '#ff9a8a', 0.18 * (1 - dk)); }
    const cy = y + h * 0.5, vw = h * 0.2, wav = k => Math.sin(k * 0.006 + 1) * h * 0.06;
    const path = () => { ctx.beginPath(); for (let k = -20; k <= w + 20; k += 20) { const px = x + k, py = cy + wav(k); k > -20 ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } };
    const clotX = x + w * 0.5;
    ctx.lineCap = 'round';
    // the wall
    ctx.strokeStyle = isC ? '#8a3a4a' : '#a83040'; ctx.lineWidth = vw + 14; path(); ctx.stroke();
    // lumen: downstream of a clot goes grey-blue (no flow)
    ctx.save(); ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = vw; path(); ctx.stroke();
    if (isC) { const dk = clamp((u - 0.25) * 1.6); ctx.beginPath(); ctx.rect(clotX, y, w, h); ctx.clip(); ctx.strokeStyle = col(mix('#ff5a5a', '#3a4a6a', dk)); ctx.lineWidth = vw; path(); ctx.stroke(); }
    ctx.restore();
    // flowing cells
    for (let k = 0; k < 16; k++) { let px = ((t * 260 + k * 97) % (w + 80)) - 40; if (isC && px > w * 0.5 - vw * 0.7) { const stop = w * 0.5 - vw * 0.7 - (k % 5) * vw * 0.32; px = u > 0.2 ? Math.min(px, stop) : px; if (px >= w * 0.5 - 10 && u > 0.2) continue; }
        const lat = ((k * 37) % 9 - 4) / 4 * vw * 0.25; stRBC(ctx, x + px, cy + wav(px) + lat, vw * 0.16, k + t * 2, 0.95); }
    if (isC) { stClotBlob(ctx, clotX, cy + wav(w * 0.5), vw * 0.62 * (0.5 + 0.5 * easeOut(clamp(u * 3), 3)), t, 0);
        glow(ctx, clotX, cy + wav(w * 0.5), vw * 2, '#6ab4ff', 0.25 * (0.6 + 0.4 * heartP(t))); }
    else { // a weak bulge in the wall gives way and blood spreads into the tissue (stylised soft clouds, no gore)
        const bx = x + w * 0.5, by = cy + wav(w * 0.5) - vw * 0.5, open = clamp((u - 0.15) * 2), sp = clamp((u - 0.25) * 1.3);
        ctx.fillStyle = '#c83040'; ellipse(ctx, bx, by - vw * 0.15 * (1 - open), vw * 0.5, vw * 0.45 * (1 - 0.5 * open)); ctx.fill();
        if (sp > 0) { const r2 = rngFrom(12); for (let k = 0; k < 16; k++) { const a = -Math.PI / 2 + (r2() - 0.5) * 2.4, d = (30 + r2() * 240) * sp, rr = (30 + r2() * 70) * (0.4 + 0.6 * sp);
            ctx.fillStyle = rg(ctx, bx + Math.cos(a) * d, by + Math.sin(a) * d, 2, rr, [[0, `rgba(235,45,55,${0.85 * sp})`], [0.6, `rgba(190,20,35,${0.6 * sp})`], [1, 'rgba(140,10,20,0)']]); ellipse(ctx, bx + Math.cos(a) * d + Math.sin(t + k) * 4, by + Math.sin(a) * d, rr, rr * 0.8); ctx.fill(); }
            // pressure rings: the pooled blood presses on nearby tissue
            for (let k = 0; k < 2; k++) { const ph = ((t * 0.8 + k * 0.5) % 1); ctx.strokeStyle = `rgba(255,140,120,${0.3 * (1 - ph) * sp})`; ctx.lineWidth = 3; ellipse(ctx, bx, by - 60 * sp, 120 + 200 * ph * sp, (80 + 140 * ph) * sp); ctx.stroke(); } }
        glow(ctx, bx, by, vw * 2.4, '#ff3a3a', 0.25 * open);
        // the bulge's rim
        ctx.strokeStyle = 'rgba(80,10,20,0.7)'; ctx.lineWidth = 3; ellipse(ctx, bx, by - vw * 0.15 * (1 - open), vw * 0.5, vw * 0.45 * (1 - 0.5 * open)); ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- the anatomical brain (left side view, front to the left)
const ST_BRAIN_OUT = [[-300, 40], [-310, -60], [-270, -160], [-190, -230], [-80, -265], [40, -262], [150, -235], [240, -180], [300, -100], [320, -10], [305, 70], [262, 120], [200, 140], [120, 128], [60, 150], [-20, 160], [-110, 150], [-200, 130], [-265, 95]];
function stBrainPath(ctx) { smoothPath(ctx, ST_BRAIN_OUT, true, 0.5); }
const ST_GYRI = (() => { const r = rngFrom(88), out = [];
    for (let k = 0; k < 120; k++) { let x = -300 + r() * 620, y = -260 + r() * 410; const pts = [[x, y]]; let a = r() * TAU, da = (r() - 0.5) * 0.9;
        for (let j = 0; j < 5; j++) { a += da + (r() - 0.5) * 0.5; x += Math.cos(a) * 26; y += Math.sin(a) * 26; pts.push([x, y]); } out.push(pts); }
    return out; })();
// o.glow: rim glow, o.tint: base colour, o.zone: {x,y,r,k,c} a highlighted area (the starved region)
function stBrain(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const base = o.tint || '#d8a0a8', hb = heartP(t, 0.14) * (o.beat ?? 1);
    if (o.glow) glow(ctx, 0, -40, 520, o.glowC || '#5aa8ff', 0.25 * o.glow * (1 + 0.3 * hb));
    // cerebellum and brainstem (behind)
    ctx.fillStyle = rg(ctx, 200, 150, 10, 130, [[0, tint(base, 0.1)], [1, shade(base, 0.45)]]); ellipse(ctx, 200, 150, 120, 78, 0.25); ctx.fill(); ctx.strokeStyle = shadeA(base, 0.6, 0.8); ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.ellipse(200, 150, 120, 78, 0.25, 0, TAU); ctx.clip(); ctx.strokeStyle = shadeA(base, 0.55, 0.6); ctx.lineWidth = 2.5; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.ellipse(200, 120 + k * 14, 140, 30, 0.25, 0.1, Math.PI - 0.1); ctx.stroke(); } ctx.restore();
    ctx.fillStyle = lg(ctx, 80, 100, 160, 100, [[0, shade(base, 0.35)], [0.5, base], [1, shade(base, 0.4)]]); ctx.beginPath(); ctx.moveTo(70, 120); ctx.quadraticCurveTo(110, 220, 96, 300); ctx.lineTo(150, 300); ctx.quadraticCurveTo(150, 200, 150, 120); ctx.closePath(); ctx.fill(); ctx.stroke();
    // cerebrum
    ctx.fillStyle = rg(ctx, -60, -120, 20, 380, [[0, tint(base, 0.3)], [0.6, base], [1, shade(base, 0.4)]]); stBrainPath(ctx); ctx.fill();
    ctx.save(); stBrainPath(ctx); ctx.clip();
    // gyri (folds): a dark groove with a light ridge beside it
    for (const g of ST_GYRI) { ctx.strokeStyle = shadeA(base, 0.45, 0.55); ctx.lineWidth = 4.5; smoothPath(ctx, g, false); ctx.stroke(); ctx.strokeStyle = tintA(base, 0.4, 0.5); ctx.lineWidth = 3; ctx.save(); ctx.translate(-4, -5); smoothPath(ctx, g, false); ctx.stroke(); ctx.restore(); }
    // the lateral (Sylvian) fissure and the central sulcus
    ctx.strokeStyle = shadeA(base, 0.6, 0.8); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-200, 60); ctx.bezierCurveTo(-120, 30, -10, 40, 60, -10); ctx.quadraticCurveTo(110, -40, 150, -20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(40, -262); ctx.bezierCurveTo(10, -200, 50, -140, 10, -90); ctx.quadraticCurveTo(-10, -60, -20, -30); ctx.stroke();
    if (o.zone) { const z = o.zone; ctx.fillStyle = rg(ctx, z.x, z.y, 2, z.r, [[0, col(z.c || '#5a6a8a', 0.75 * z.k)], [1, col(z.c || '#5a6a8a', 0)]]); ellipse(ctx, z.x, z.y, z.r, z.r * 0.8); ctx.fill(); }
    ctx.fillStyle = lg(ctx, 0, -260, 0, 160, [[0, 'rgba(255,255,255,0.18)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.25)']]); ctx.fillRect(-340, -300, 680, 480);
    ctx.restore();
    ctx.strokeStyle = shadeA(base, 0.7); ctx.lineWidth = 4; stBrainPath(ctx); ctx.stroke();
    if (o.rim) { ctx.strokeStyle = col(o.rim, 0.55 + 0.3 * hb); ctx.lineWidth = 6; stBrainPath(ctx); ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- a CT slice (axial, monitor style). o.zone: dark area
function stCTSlice(ctx, x, y, r, t, o = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#05080a'; ctx.fillRect(-r * 1.3, -r * 1.3, r * 2.6, r * 2.6);
    const sc = clamp(o.scan ?? 1);   // the scan line builds the image top-down
    ctx.save(); ctx.beginPath(); ctx.rect(-r * 1.3, -r * 1.3, r * 2.6, r * 2.6 * sc); ctx.clip();
    ctx.fillStyle = '#e8ecee'; ellipse(ctx, 0, 0, r * 0.86, r); ctx.fill();   // skull
    ctx.fillStyle = rg(ctx, 0, 0, 4, r * 0.9, [[0, '#8a8e92'], [0.8, '#6a6e72'], [1, '#4a4e52']]); ellipse(ctx, 0, 0, r * 0.78, r * 0.92); ctx.fill();
    ctx.strokeStyle = 'rgba(30,32,36,0.8)'; ctx.lineWidth = r * 0.02; ctx.beginPath(); ctx.moveTo(0, -r * 0.9); ctx.lineTo(0, r * 0.9); ctx.stroke();   // midline
    ctx.fillStyle = '#2a2c30'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * r * 0.12, -r * 0.08, r * 0.07, r * 0.26, sd * 0.25, 0, TAU); ctx.fill(); }   // ventricles
    const rr = rngFrom(9); ctx.strokeStyle = 'rgba(160,164,168,0.4)'; ctx.lineWidth = 2; for (let k = 0; k < 30; k++) { const a = rr() * TAU, d = r * (0.55 + rr() * 0.3); ctx.beginPath(); ctx.moveTo(Math.cos(a) * d * 0.86, Math.sin(a) * d); ctx.lineTo(Math.cos(a) * (d + 30) * 0.86, Math.sin(a) * (d + 30)); ctx.stroke(); }
    if (o.zone) ctx.fillStyle = rg(ctx, -r * 0.42, -r * 0.1, 2, r * 0.34, [[0, `rgba(40,44,52,${0.55 * o.zone})`], [1, 'rgba(40,44,52,0)']]), ellipse(ctx, -r * 0.42, -r * 0.1, r * 0.3, r * 0.36), ctx.fill();
    ctx.restore();
    if (sc < 1) { ctx.fillStyle = 'rgba(120,220,255,0.8)'; ctx.fillRect(-r * 1.3, -r * 1.3 + r * 2.6 * sc - 2, r * 2.6, 4); glow(ctx, 0, -r * 1.3 + r * 2.6 * sc, r, '#5ac8ff', 0.3); }
    // the viewer's frame marks (L/R and a scale bar)
    ctx.fillStyle = 'rgba(160,220,255,0.8)'; ctx.font = `700 ${r * 0.1}px Inter`; ctx.textAlign = 'left'; ctx.fillText('R', -r * 1.2, 0); ctx.textAlign = 'right'; ctx.fillText('L', r * 1.2, 0);
    ctx.restore();
}
// ---------------------------------------------------------------- BE FAST icons (line icons in a ring, gold on dark)
const ST_FAST = [['B', 'BALANCE'], ['E', 'EYES'], ['F', 'FACE'], ['A', 'ARMS'], ['S', 'SPEECH'], ['T', 'TIME']];
function stIcon(ctx, k, x, y, s, a, t, o = {}) {
    if (a <= 0.003) return;
    const pop = o.pop ?? 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + 0.12 * pop), s * (1 + 0.12 * pop)); ctx.globalAlpha = a;
    const gold = o.c || '#f2c063';
    ctx.fillStyle = 'rgba(8,10,20,0.8)'; ellipse(ctx, 0, 0, 74, 74); ctx.fill();
    ctx.strokeStyle = gold; ctx.lineWidth = 5; ellipse(ctx, 0, 0, 74, 74); ctx.stroke();
    if (pop > 0.01) glow(ctx, 0, 0, 160, gold, 0.45 * pop);
    ctx.strokeStyle = '#ffffff'; ctx.fillStyle = '#ffffff'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const L = (pts) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); };
    if (k === 0) { // balance: a figure tipping, motion arcs
        ctx.save(); ctx.rotate(0.22 * Math.sin(t * 3)); ellipse(ctx, 0, -32, 10, 10); ctx.fill(); L([[0, -20], [0, 14]]); L([[-24, -8], [24, -2]]); L([[0, 14], [-14, 38]]); L([[0, 14], [14, 38]]); ctx.restore();
        ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(0, 10, 48, -2.5, -1.9); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 10, 48, -1.2, -0.6); ctx.stroke(); }
    else if (k === 1) { // eyes: an eye with a blurred double
        ctx.beginPath(); ctx.moveTo(-40, 0); ctx.quadraticCurveTo(0, -34, 40, 0); ctx.quadraticCurveTo(0, 34, -40, 0); ctx.stroke(); ellipse(ctx, 0, 0, 12, 12); ctx.fill();
        ctx.globalAlpha = a * 0.35; ctx.beginPath(); ctx.moveTo(-32, 10); ctx.quadraticCurveTo(8, -24, 48, 10); ctx.quadraticCurveTo(8, 44, -32, 10); ctx.stroke(); }
    else if (k === 2) { // face: a face whose mouth droops on one side
        ellipse(ctx, 0, 0, 38, 44); ctx.stroke(); ellipse(ctx, -14, -10, 4.5, 4.5); ctx.fill(); ellipse(ctx, 14, -8, 4.5, 4.5); ctx.fill(); L([[-16, 20], [2, 18], [16, 28]]); }
    else if (k === 3) { // arms: one arm up, the other drifting down
        ellipse(ctx, 0, -34, 10, 10); ctx.fill(); L([[0, -22], [0, 18]]); L([[0, -14], [-30, -36]]); L([[0, -14], [28, 4]]); L([[0, 18], [-12, 44]]); L([[0, 18], [12, 44]]);
        ctx.lineWidth = 3; L([[34, -16], [34, 0]]); L([[28, -6], [34, 0], [40, -6]]); }
    else if (k === 4) { // speech: a bubble with a broken line inside
        ctx.beginPath(); ctx.roundRect(-40, -30, 80, 52, 14); ctx.stroke(); L([[-12, 22], [-20, 38], [4, 22]]); ctx.lineWidth = 4.5; L([[-26, -4], [-14, -12], [-4, 2], [8, -10], [18, 0], [26, -6]]); }
    else { // time: a clock and a phone handset
        ellipse(ctx, -8, -4, 32, 32); ctx.stroke(); L([[-8, -4], [-8, -22]]); L([[-8, -4], [6, 4]]);
        ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(26, 26, 16, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke(); }
    ctx.globalAlpha = a; ctx.fillStyle = gold; ctx.font = '900 46px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ST_FAST[k][0], 0, 112);
    ctx.fillStyle = '#ffffff'; ctx.font = '800 22px Inter'; ctx.fillText(ST_FAST[k][1], 0, 152);
    ctx.restore();
}
