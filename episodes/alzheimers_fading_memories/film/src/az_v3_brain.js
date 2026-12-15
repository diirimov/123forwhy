// ============================================================================
// ALZHEIMER'S V3 · F2 re-staged for clarity (11.077 - 16.615). One idea per beat, one thing to watch:
//   three memories, three photographs that stay in the same place on screen from the moment they are made
//   (left: the kitchen dance, middle: the baby, right: her daughter today). Each has ONE pathway.
//   12.05  in the translucent brain the hippocampus lights; three gold pathways grow out of it and each memory
//          appears where its pathway arrives (the brain is behind them; the photographs stay as we dive in)
//   13.05  inside: one hub cell, three relay cells, three axons up to the three photographs. The harp sparks send
//          pulses up the pathways in turn (L, M, R), each arrival lights its photograph.
//   13.45  an amyloid plaque grows ON the daughter's pathway (labelled); 14.35 the axon breaks there, the pulse
//          fizzles at the gap, her face goes dark first (the newest memory)
//   14.55  a tau tangle twists INSIDE the middle cell (labelled); pulses die in it; 15.25 its axon fails, the baby
//          goes dark
//   15.46  the last notes reach only the oldest pathway: the kitchen dance still glows; on the toms the far
//          background links snap and the dark closes in around the one memory that is left
// The background is a few far cells, blurred and dim; nothing else competes with the pathways.
// ============================================================================
'use strict';
const AZ3B = {
    H: { x: 540, y: 1090, r: 46, seed: 71 },
    N: [{ x: 272, y: 786, r: 36, seed: 83 }, { x: 590, y: 748, r: 38, seed: 97 }, { x: 846, y: 806, r: 36, seed: 109 }],
    C: [{ key: 'dance', x: 232, y: 392, rot: -0.06 }, { key: 'baby', x: 556, y: 336, rot: 0.035 }, { key: 'dtr', x: 868, y: 402, rot: 0.065 }],
    CS: 1.28,
    b1: [-46, 26, 52],    // bend of hub -> relay
    b2: [30, -24, -34],   // bend of relay -> photograph
    FAR: [[64, 230, 401], [1012, 160, 402], [56, 1030, 403], [1036, 1170, 404], [296, 1580, 405], [816, 1600, 406], [560, 1860, 407], [960, 620, 408]],
    FL: [[0, 0.9, 99], [0, -0.4, 99], [1, 2.2, 99], [1, 1.5, 15.92], [2, 0.2, 99], [2, -1.2, 16.38], [3, 3.6, 99], [3, 2.4, 16.15], [4, -0.6, 99], [4, -2.1, 16.5],
        [5, -2.6, 99], [5, -1.0, 99], [6, -1.9, 99], [7, 2.9, 99], [7, 1.2, 99]],   // short far fibres: [cell, angle, snap time]
};
const AZ3B_T = { grow: 12.05, plaq: 13.45, brR: 14.35, darkR: 14.48, tang: 14.55, absorb: 15.02, brM: 15.25, darkM: 15.36, creep: 15.85 };
function az3Cam(t) {
    if (t < AZ_F2_NET) return { z: 1, x: 0, y: 0 };
    const u = clamp((t - AZ_F2_NET) / (AZ_F2_END - AZ_F2_NET)), e = smooth(clamp((t - 15.7) / 0.9)), tom = pls(AZ_TOMS, t, 0.12);
    return { z: 1 + 0.055 * easeInOut(u, 1.4) + 0.035 * e, x: 30 * e + 6 * tom * Math.sin(t * 80), y: -14 * u + 6 * tom * Math.cos(t * 70) };
}
const az3P = (cam, p, depth = 1) => { const z = 1 + (cam.z - 1) * depth; return [(p[0] - 540) * z + 540 + cam.x * depth, (p[1] - 800) * z + 800 + cam.y * depth, z]; };
const az3Q = (A, C, B, u) => [lerp(lerp(A[0], C[0], u), lerp(C[0], B[0], u), u), lerp(lerp(A[1], C[1], u), lerp(C[1], B[1], u), u)];
const az3Ctl = (A, B, bend) => { const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1; return [(A[0] + B[0]) / 2 - dy / L * bend, (A[1] + B[1]) / 2 + dx / L * bend]; };
function az3Anchor(c) { const s = AZ3B.CS, hh = 90 * s + 10 * s + 14 * s - 4; return [c.x - Math.sin(c.rot) * hh, c.y + Math.cos(c.rot) * hh]; }
// the three pathways in world space: [hub->relay, relay->photo] as [A, C, B]
function az3Paths() {
    const H = [AZ3B.H.x, AZ3B.H.y];
    return AZ3B.N.map((n, i) => { const N = [n.x, n.y], K = az3Anchor(AZ3B.C[i]); return [[H, az3Ctl(H, N, AZ3B.b1[i]), N], [N, az3Ctl(N, K, AZ3B.b2[i]), K]]; });
}
const AZ3B_PLAQ_U = 0.52;
// ---- the state of each link and memory at time t
function az3Health(t) {
    return {
        brHN: [0, 0, clamp((t - AZ3B_T.brR) / 0.35)],
        brNC: [0, clamp((t - AZ3B_T.brM) / 0.35), 0],
        starve: [0, 0, smooth(clamp((t - AZ3B_T.brR - 0.1) / 0.5))],
        dimN: [0, 0.5 * smooth(clamp((t - AZ3B_T.absorb) / 0.6)), 0.55 * smooth(clamp((t - AZ3B_T.brR - 0.1) / 0.5))],
        mem: [1, 1 - smooth(clamp((t - AZ3B_T.darkM) / 0.8)), 1 - smooth(clamp((t - AZ3B_T.darkR) / 0.8))],
        tang: clamp((t - AZ3B_T.tang) / 0.7), plaq: clamp((t - AZ3B_T.plaq) / 0.85),
    };
}
// ---- pulses: each harp spark sends one pulse up one pathway (L, M, R in turn); from 15 s each note tries all three
function az3Pulses() {
    if (az3Pulses.c) return az3Pulses.c;
    const out = [];
    AZ_SPARKS.forEach((s0, si) => {
        if (s0 < 13.0 || s0 > 16.4) return;
        const paths = s0 < 15.0 ? [si % 3] : [0, 1, 2];
        for (const i of paths) {
            const tN = s0 + 0.26, tC = tN + 0.03 + 0.24;
            let stop = null;   // [segment, u, time]
            if (i === 2 && s0 + 0.26 * AZ3B_PLAQ_U > AZ3B_T.brR + 0.03) stop = [0, AZ3B_PLAQ_U - 0.06, s0 + 0.26 * (AZ3B_PLAQ_U - 0.06)];
            else if (i === 1 && tN > AZ3B_T.absorb) stop = [1, 0, tN];
            else if (i === 1 && tN + 0.03 + 0.24 * 0.3 > AZ3B_T.brM + 0.03) stop = [1, 0.24, tN + 0.03 + 0.24 * 0.24];
            out.push({ i, s0, tN, tC, stop });
        }
    });
    return az3Pulses.c = out;
}
function az3Arrivals(i) { return az3Pulses().filter(p => p.i === i && !p.stop).map(p => p.tC); }
// ---- neuron sprites: few, fine dendrites (kept away from the axon directions) around a translucent soma
function az3Sprite(key, seed, r0, o = {}) {
    if (AZ_THUMBS[key]) return AZ_THUMBS[key];
    const S = 680, c = mkCanvas(S, S), x = c.getContext('2d'); x.translate(S / 2, S / 2); x.lineCap = 'round'; x.lineJoin = 'round';
    const r = rngFrom(seed), B = [], avoid = o.avoid || [];
    const grow = (px, py, a, w, len, d) => { const n = 6, pts = [[px, py]]; let X = px, Y = py, A = a;
        for (let k = 0; k < n; k++) { A += (r() - 0.5) * 0.42; X += Math.cos(A) * len / n; Y += Math.sin(A) * len / n; pts.push([X, Y]); }
        B.push({ pts, w }); if (d < 2) { const m = d < 1 ? 2 : (r() < 0.45 ? 1 : 0); for (let i = 0; i < m; i++) { const j = 2 + Math.floor(r() * (n - 2)); grow(pts[j][0], pts[j][1], A + (i ? -1 : 1) * (0.42 + r() * 0.45), w * 0.6, len * (0.5 + r() * 0.2), d + 1); } } };
    const nb = o.nb ?? 6;
    for (let i = 0; i < nb; i++) { const a = (o.a0 ?? 0) + i / nb * TAU + (r() - 0.5) * 0.4;
        if (avoid.some(v => Math.abs(Math.atan2(Math.sin(a - v), Math.cos(a - v))) < 0.55)) continue;
        grow(Math.cos(a) * r0 * 0.8, Math.sin(a) * r0 * 0.8, a, r0 * 0.3, (o.len ?? 140) * (0.75 + r() * 0.5), 0); }
    for (const pass of [0, 1]) for (const b of B) { x.strokeStyle = pass ? `rgba(214,232,255,${o.ca ?? 0.62})` : `rgba(110,160,255,${o.ga ?? 0.13})`; x.lineWidth = pass ? Math.max(1, b.w * 0.42) : b.w * 2.4;
        x.beginPath(); b.pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); }
    x.fillStyle = 'rgba(130,170,255,0.3)'; x.beginPath(); x.arc(0, 0, r0 * 1.32, 0, TAU); x.fill();
    x.fillStyle = (() => { const g = x.createRadialGradient(-r0 * 0.3, -r0 * 0.3, 1, 0, 0, r0 * 1.1); g.addColorStop(0, 'rgba(240,248,255,0.95)'); g.addColorStop(0.5, 'rgba(150,190,255,0.8)'); g.addColorStop(1, 'rgba(60,90,190,0.6)'); return g; })(); x.beginPath(); x.arc(0, 0, r0, 0, TAU); x.fill();
    x.fillStyle = 'rgba(40,60,140,0.55)'; x.beginPath(); x.arc(r0 * 0.1, r0 * 0.05, r0 * 0.42, 0, TAU); x.fill(); x.fillStyle = 'rgba(230,240,255,0.7)'; x.beginPath(); x.arc(r0 * 0.02, -r0 * 0.05, r0 * 0.14, 0, TAU); x.fill();
    if (o.blur) { const c2 = mkCanvas(S, S), x2 = c2.getContext('2d'); x2.filter = `blur(${o.blur}px)`; x2.drawImage(c, 0, 0); return AZ_THUMBS[key] = c2; }
    return AZ_THUMBS[key] = c;
}
function az3Sprites() {
    if (az3Sprites.c) return az3Sprites.c;
    const P = az3Paths(), ang = (A, B) => Math.atan2(B[1] - A[1], B[0] - A[0]);
    const hub = az3Sprite('n3hub', AZ3B.H.seed, AZ3B.H.r, { nb: 9, len: 150, a0: 0.3, avoid: P.map(p => ang(p[0][0], p[0][1])) });
    const rel = AZ3B.N.map((n, i) => az3Sprite('n3rel' + i, n.seed, n.r, { nb: 7, len: 108, a0: i, avoid: [ang(P[i][0][2], P[i][0][1]), ang(P[i][1][0], P[i][1][1])] }));
    const far = AZ3B.FAR.map(([, , sd], i) => az3Sprite('n3far' + i, sd, 30, { nb: 7, len: 150, a0: i * 0.7, ga: 0.1, ca: 0.5, blur: 6 }));
    return az3Sprites.c = { hub, rel, far };
}
// ---- an axon: glow + fine core; optional gap (break) around ug
function az3Axon(ctx, A, C, B, u0, u1, a, z, warm = 0) {
    if (a <= 0.005 || u1 <= u0) return;
    ctx.beginPath(); for (let k = 0; k <= 22; k++) { const p = az3Q(A, C, B, lerp(u0, u1, k / 22)); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
    ctx.strokeStyle = `rgba(${lerp(120, 255, warm) | 0},${lerp(170, 200, warm) | 0},${lerp(255, 120, warm) | 0},${0.2 * a})`; ctx.lineWidth = 16 * z; ctx.stroke();
    ctx.strokeStyle = `rgba(${lerp(215, 255, warm) | 0},${lerp(232, 236, warm) | 0},${lerp(255, 200, warm) | 0},${0.85 * a})`; ctx.lineWidth = 3.4 * z; ctx.stroke();
}
// ---- a memory photograph that can fade to an empty grey print (k 1 alive .. 0 gone)
function az3Card(ctx, x, y, s, rot, key, k, boost, a = 1) {
    const img = azMemThumb(key), w = 150 * s, h = 180 * s, b = 10 * s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a;
    if (k > 0.02) glow(ctx, 0, 0, w * 1.35, '#ffcf7a', k * (0.34 + 0.5 * boost));
    ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.fillRect(-w / 2 - b + 7, -h / 2 - b + 9, w + 2 * b, h + 2 * b + 14 * s);
    ctx.fillStyle = ttHex(mix('#3a3d4a', '#f6efe0', 0.18 + 0.82 * k)); ctx.fillRect(-w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b + 14 * s);
    ctx.fillStyle = ttHex(mix('#1c1f2a', '#2a2622', k)); ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.save(); ctx.globalAlpha = a * (0.1 + 0.9 * k); ctx.filter = `grayscale(${(1 - k).toFixed(2)}) brightness(${(0.45 + 0.55 * k + 0.12 * boost * k).toFixed(2)}) sepia(${(0.2 * k).toFixed(2)})`;
    ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
    if (k < 0.98) { ctx.fillStyle = `rgba(34,38,54,${0.55 * (1 - k)})`; ctx.fillRect(-w / 2, -h / 2, w, h); }
    if (boost > 0.02 && k > 0.02) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,210,140,${0.12 * boost * k})`; ctx.fillRect(-w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b + 14 * s); }
    ctx.restore();
}
// ---- labels: a dark pill, a leader line to the point
function az3Label(ctx, px, py, tx, ty, text, c, a, align) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha = a; ctx.font = '800 38px Inter'; const tw = ctx.measureText(text).width, x0 = align === 'right' ? tx - tw : tx;
    ctx.strokeStyle = col(c, 0.85); ctx.lineWidth = 2.6; const ex = clamp(px, x0 - 8, x0 + tw + 8), ey = ty + (py < ty ? -38 : 14);
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ex, ey); ctx.stroke(); ctx.fillStyle = col(c, 1); ctx.beginPath(); ctx.arc(px, py, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(8,10,28,0.7)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x0 - 16, ty - 38, tw + 32, 52, 14); else ctx.rect(x0 - 16, ty - 38, tw + 32, 52); ctx.fill();
    ctx.strokeStyle = col(c, 0.5); ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = col(c, 1); ctx.textAlign = 'left'; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 8; ctx.fillText(text, x0, ty); ctx.restore();
}
// ---- the brain view: the hippocampus, three pathways growing out to the three photographs
function azF2Brain3(ctx, t) {
    const u = clamp((t - AZ_F2_BRAIN) / (AZ_F2_NET - AZ_F2_BRAIN)), H_ = smooth(clamp((t - 11.75) / 0.4));
    ctx.fillStyle = rg(ctx, 540, 820, 80, 1300, [[0, '#18244e'], [0.6, '#0a1230'], [1, '#03050c']]); ctx.fillRect(0, 0, W, H);
    ttMotes(ctx, t, 0, 0, W, H, 40, '#9ab8ff', 0.22, 7);
    const dive = easeIn(clamp((t - 12.7) / (AZ_F2_NET + 0.25 - 12.7)), 2.4), s0 = 0.98 + 0.04 * u, s = s0 * Math.exp(Math.log(5) * dive), fx_ = -20, fy_ = 165;
    const bx = 560 - fx_ * (s - s0) - 10 * Math.sin(t * 0.7), by = 790 - fy_ * (s - s0) + 8 * Math.sin(t * 0.5) + 150 * dive;
    azBrain(ctx, bx, by, s, t, { hippo: H_, net: 0, cards: [] });
    // the pathways: from the hippocampus out to the three memories (each grows, then carries pulses)
    const starts = [[-92, 150], [-20, 160], [52, 150]], P = az3Paths(), sp = AZ_SPARKS;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
        const g = easeOut(clamp((t - AZ3B_T.grow - 0.1 * i) / 0.32), 1.6); if (g <= 0) continue;
        const A = [bx + starts[i][0] * s, by + starts[i][1] * s], B = P[i][1][2], C = [lerp(A[0], B[0], 0.5) + (i - 1) * 120, lerp(A[1], B[1], 0.45) - 40];
        const fade = 1 - dive * 0.5;
        ctx.beginPath(); for (let k = 0; k <= 24; k++) { const p = az3Q(A, C, B, g * k / 24); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
        ctx.strokeStyle = `rgba(255,190,100,${0.2 * fade})`; ctx.lineWidth = 16; ctx.stroke(); ctx.strokeStyle = `rgba(255,226,160,${0.75 * fade})`; ctx.lineWidth = 3.5; ctx.stroke();
        if (g < 1) { const p = az3Q(A, C, B, g); glow(ctx, p[0], p[1], 40, '#ffe4a8', 1); }
        sp.forEach((s1, si) => { if (si % 3 !== i || s1 < AZ3B_T.grow + 0.45) return; const d = (t - s1) / 0.42; if (d < 0 || d > 1.05) return; const p = az3Q(A, C, B, easeInOut(Math.min(1, d), 1.3)); glow(ctx, p[0], p[1], 34, '#ffe4a8', 0.95 * (1 - clamp((d - 0.95) / 0.1))); });
    }
    ctx.restore();
    const la = smooth(clamp((t - 12.0) / 0.3)) * (1 - smooth(clamp((t - 12.62) / 0.2)));
    if (la > 0.01) { const hx = bx - 20 * s, hy = by + 165 * s; az3Label(ctx, hx + 30, hy + 20, hx + 120, hy + 190, 'HIPPOCAMPUS', '#ffe2aa', la, 'left'); }
    if (dive > 0) glow(ctx, 540, 1090, 300 + 900 * dive, '#ffd28a', 0.9 * dive);
}
// ---- the network
function azF2Net3(ctx, t) {
    const cam = az3Cam(t), Hs = az3Health(t), P = az3Paths(), SP = az3Sprites();
    ctx.fillStyle = rg(ctx, 540, 860, 100, 1400, [[0, '#14204a'], [0.6, '#0a1230'], [1, '#04060f']]); ctx.fillRect(0, 0, W, H);
    ttMotes(ctx, t, 0, 0, W, H, 46, '#9ab8ff', 0.18, 5);
    // far cells and their links: blurred, dim; on the toms the far links snap with a cold flash
    const FP = AZ3B.FAR.map(([x, y]) => az3P(cam, [x, y], 0.6));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    AZ3B.FL.forEach(([a, an, tb], li) => { const A = FP[a], L = (240 + 60 * (li % 3)) * A[2], B = [A[0] + Math.cos(an) * L, A[1] + Math.sin(an) * L], C = az3Ctl(A, B, (li % 2 ? 1 : -1) * 40), br = clamp((t - tb) / 0.3);
        if (br <= 0) az3Axon(ctx, A, C, B, 0.1, 1, 0.26, 0.75); else { az3Axon(ctx, A, C, B, 0.1, 0.5 - 0.3 * br, 0.26 * (1 - 0.6 * br), 0.75); az3Axon(ctx, A, C, B, 0.5 + 0.3 * br, 1, 0.26 * (1 - 0.6 * br), 0.75);
            if (br < 1) { const m = az3Q(A, C, B, 0.5); glow(ctx, m[0], m[1], 140, '#9ab8ff', 0.5 * (1 - br)); } } });
    FP.forEach((p, i) => { const S_ = 680 * 0.78 * p[2]; ctx.globalAlpha = 0.3; ctx.drawImage(SP.far[i], p[0] - S_ / 2, p[1] - S_ / 2, S_, S_); });
    ctx.restore();
    // the three pathways
    const Hp = az3P(cam, [AZ3B.H.x, AZ3B.H.y]), Np = AZ3B.N.map(n => az3P(cam, [n.x, n.y])), z = Hp[2];
    const scr = seg => seg.map(p => az3P(cam, p));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
        const [A1, C1, B1] = scr(P[i][0]), [A2, C2, B2] = scr(P[i][1]), b1 = Hs.brHN[i], b2 = Hs.brNC[i], st = Hs.starve[i];
        // hub -> relay
        if (b1 <= 0) az3Axon(ctx, A1, C1, B1, 0, 1, 1, z);
        else { const fl = b1 < 0.45 ? (Math.sin(t * 95 + i) > 0 ? 1 : 0.25) : 1, gw = 0.11 * easeOut(clamp(b1 / 0.8), 2);
            az3Axon(ctx, A1, C1, B1, 0, AZ3B_PLAQ_U - gw, fl * (1 - 0.5 * b1), z); az3Axon(ctx, A1, C1, B1, AZ3B_PLAQ_U + gw, 1, fl * (1 - 0.7 * b1), z);
            const g = az3Q(A1, C1, B1, AZ3B_PLAQ_U); if (b1 < 0.6) glow(ctx, g[0], g[1], 90 * z, '#ff9a6a', 0.9 * (0.6 - b1) / 0.6); }
        // relay -> photograph
        const aNC = 1 - 0.78 * st;
        if (b2 <= 0) az3Axon(ctx, A2, C2, B2, 0, 1, aNC, z);
        else { const fl = b2 < 0.45 ? (Math.sin(t * 95 + 2 * i) > 0 ? 1 : 0.25) : 1, gw = 0.07 * easeOut(clamp(b2 / 0.8), 2), ug = 0.3;
            az3Axon(ctx, A2, C2, B2, 0, ug - gw, fl * (1 - 0.45 * b2), z); az3Axon(ctx, A2, C2, B2, ug + gw, 1, fl * (1 - 0.75 * b2), z);
            const g = az3Q(A2, C2, B2, ug); if (b2 < 0.6) glow(ctx, g[0], g[1], 80 * z, '#c9a0ff', 0.8 * (0.6 - b2) / 0.6); }
        // the terminal at the photograph: a small bouton, warm while the memory lives
        const k = Hs.mem[i]; glow(ctx, B2[0], B2[1], 30 * z, k > 0.5 ? '#ffd890' : '#7f9ad8', 0.35 + 0.5 * k);
    }
    // pulses
    for (const p of az3Pulses()) { const d = t - p.s0; if (d < 0 || d > 0.9) continue;
        const [A1, C1, B1] = scr(P[p.i][0]), [A2, C2, B2] = scr(P[p.i][1]);
        let seg, u, end = p.stop ? p.stop[2] : p.tC;
        if (t > end) { if (p.stop && t < end + 0.22) { const q = p.stop[0] ? az3Q(A2, C2, B2, p.stop[1]) : az3Q(A1, C1, B1, p.stop[1]), e = (t - end) / 0.22;
                glow(ctx, q[0], q[1], (30 + 40 * e) * z, p.stop[0] && p.stop[1] === 0 ? '#c9a0ff' : '#ff9a6a', 0.9 * (1 - e)); } continue; }
        if (t < p.tN) { seg = [A1, C1, B1]; u = easeInOut((t - p.s0) / 0.26, 1.25); }
        else if (t < p.tN + 0.03) { seg = [A2, C2, B2]; u = 0; }
        else { seg = [A2, C2, B2]; u = easeInOut((t - p.tN - 0.03) / 0.24, 1.25); }
        const q = az3Q(seg[0], seg[1], seg[2], u), qb = az3Q(seg[0], seg[1], seg[2], Math.max(0, u - 0.08));
        glow(ctx, q[0], q[1], 40 * z, '#ffe4a8', 0.95); ctx.strokeStyle = 'rgba(255,236,190,0.85)'; ctx.lineWidth = 5 * z; ctx.beginPath(); ctx.moveTo(qb[0], qb[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
    ctx.restore();
    // the plaque on the daughter's pathway (between the cells)
    { const [A1, C1, B1] = scr(P[2][0]), g = az3Q(A1, C1, B1, AZ3B_PLAQ_U); azPlaque(ctx, g[0], g[1], 0.72 * z, Hs.plaq, t, 913); }
    // the cells: hub, relays (a relay starved of input dims); the tangle inside the middle one
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const drawCell = (sp, p, a, fire) => { const S_ = 680 * p[2]; ctx.globalAlpha = a; ctx.drawImage(sp, p[0] - S_ / 2, p[1] - S_ / 2, S_, S_); ctx.globalAlpha = 1; if (fire > 0.01) glow(ctx, p[0], p[1], 120 * p[2], '#ffe2a0', 0.5 * fire); };
    const fireH = pls(az3Pulses().map(p => p.s0), t, 0.1);
    drawCell(SP.hub, Hp, 1, fireH);
    Np.forEach((p, i) => { const fi = pls(az3Pulses().filter(q => q.i === i && (!q.stop || q.stop[0] === 1)).map(q => q.tN), t, 0.1) * (1 - Hs.dimN[i]); drawCell(SP.rel[i], p, 1 - Hs.dimN[i], fi); });
    ctx.restore();
    azTangle(ctx, Np[1][0], Np[1][1], AZ3B.N[1].r * z, Hs.tang, AZ3B.N[1].seed + 7);
}
// ---- the photographs (screen layer, shared by the brain and the network), labels, the closing dark
function azF2Mem3(ctx, t) {
    const cam = az3Cam(t), Hs = az3Health(t);
    AZ3B.C.forEach((c, i) => {
        const ap = smooth(clamp((t - (AZ3B_T.grow + 0.24 + 0.1 * i)) / 0.3)); if (ap <= 0.005) return;
        const p = az3P(cam, [c.x, c.y]), k = Hs.mem[i], dk = i === 2 ? AZ3B_T.darkR : i === 1 ? AZ3B_T.darkM : 99, sh = clamp((t - dk) / 0.45), shake = sh > 0 && sh < 1 ? 0.035 * Math.sin(t * 44) * (1 - sh) : 0;
        const arr = t < AZ_F2_NET ? AZ_SPARKS.filter((s1, si) => si % 3 === i && s1 >= AZ3B_T.grow + 0.45).map(s1 => s1 + 0.42) : az3Arrivals(i);
        const boost = pls(arr, t, 0.13), sc = AZ3B.CS * p[2] * (0.9 + 0.1 * easeOut(ap, 2)) * (1 + 0.025 * boost * k);
        az3Card(ctx, p[0], p[1] + 14 * (1 - ap), sc, c.rot + shake + 0.012 * Math.sin(t * 1.2 + i * 2), c.key, k, boost, ap);
    });
    // labels: the plaque (on the daughter's pathway), the tangle (inside the middle cell)
    if (t >= AZ_F2_NET) {
        const P = az3Paths(), A1 = P[2][0].map(q => az3P(cam, q)), g = az3Q(A1[0], A1[1], A1[2], AZ3B_PLAQ_U), n = az3P(cam, [AZ3B.N[1].x, AZ3B.N[1].y]);
        const off = 1 - smooth(clamp((t - 15.9) / 0.3));
        az3Label(ctx, g[0] + 34, g[1] + 34, W - 46, g[1] + 168, 'AMYLOID PLAQUE', '#ffd8b0', smooth(clamp((t - 14.0) / 0.3)) * off, 'right');
        az3Label(ctx, n[0] - 36, n[1] - 30, n[0] - 86, n[1] - 128, 'TAU TANGLE', '#e2c8ff', smooth(clamp((t - 14.62) / 0.3)) * off, 'right');
    }
    // the dark closes in around the one memory that is left
    const cr = smooth(clamp((t - AZ3B_T.creep) / 0.75));
    if (cr > 0.01) { const p = az3P(cam, [250, 600]); ctx.save(); ctx.fillStyle = rg(ctx, p[0], p[1], 260, 1250, [[0, 'rgba(3,5,14,0)'], [0.5, `rgba(3,5,14,${0.35 * cr})`], [1, `rgba(3,5,14,${0.7 * cr})`]]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
(function () {
    const nm = 'F2 inside her mind', i = SHOTS.findIndex(z => z.name === nm); if (i < 0) return;
    const post = SHOTS[i].post; SHOTS.splice(i, 1);
    shot(AZ_F2, AZ_F2_END, (ctx, lt, t) => {
        if (t < AZ_F2_BRAIN + 0.2) azF2Eye(ctx, t);
        if (t >= AZ_F2_BRAIN && t < AZ_F2_NET + 0.35) { const a = smooth(clamp((t - AZ_F2_BRAIN) / 0.2)), c = pooled('f2b', W, H), x = c.getContext('2d'); azF2Brain3(x, t); ctx.save(); ctx.globalAlpha = a; ctx.drawImage(c, 0, 0); ctx.restore(); }
        if (t >= AZ_F2_NET) { const a = smooth(clamp((t - AZ_F2_NET) / 0.3)), c = pooled('f2n', W, H), x = c.getContext('2d'); azF2Net3(x, t);
            const ar = 1 - smooth(clamp((t - AZ_F2_NET) / 0.35)); if (ar > 0) glow(x, 540, 1090, 1200, '#ffd28a', 0.9 * ar);
            ctx.save(); ctx.globalAlpha = a; ctx.drawImage(c, 0, 0); ctx.restore(); }
        if (t >= AZ3B_T.grow) azF2Mem3(ctx, t);
        const tom = pls(AZ_TOMS, t, 0.12); if (tom > 0.02) { ctx.save(); ctx.fillStyle = `rgba(10,14,40,${0.22 * tom})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    }, { post, name: nm });
})();
