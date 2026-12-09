// ============================================================================
// YELLOW FEVER V2 · hair, caps and hats (1790s Philadelphia)
// Hair is built from LOCKS: 3-D curves shrink-wrapped over the skull, projected with the head's yaw/pitch,
// drawn back-to-front as tapered painted strands (3 tones + a highlight stripe + a fine ink edge).
// So hair turns with the head, its silhouette is clumpy and hand-drawn, and it moves (sway, wind).
// ============================================================================
'use strict';
const HC = [0, -28, -6];                 // skull centre for shrink-wrapping
const HR = [80, 98, 88];                 // skull radii (x, y, z)
function wrapOut(p, vol) {
    const d = [p[0] - HC[0], p[1] - HC[1], p[2] - HC[2]], m = Math.hypot(...d) || 1, u = d.map(v => v / m);
    const r = 1 / Math.sqrt((u[0] / HR[0]) ** 2 + (u[1] / HR[1]) ** 2 + (u[2] / HR[2]) ** 2);
    const want = r + vol; if (m >= want) return p;
    return [HC[0] + u[0] * want, HC[1] + u[1] * want, HC[2] + u[2] * want];
}
function bez3(a, b, c, u) { const v = 1 - u; return [0, 1, 2].map(i => v * v * a[i] + 2 * v * u * b[i] + u * u * c[i]); }
// a lock: {a, b, c} 3-D quadratic control points, w width, vol (lift off the skull), hang (straight-down tail length), wave
function lockPts(lk, yaw, pitch, sway) {
    const n = 12, pts = [];
    for (let i = 0; i <= n; i++) {
        const u = i / n; let p = bez3(lk.a, lk.b, lk.c, u);
        p = wrapOut(p, (lk.vol ?? 6) * (0.6 + 0.4 * Math.sin(Math.PI * u)));
        if (lk.wave) { p[0] += Math.sin(u * lk.wave * TAU + (lk.ph || 0)) * (lk.amp ?? 6) * u; }
        p[0] += sway * u * u * (lk.swing ?? 1);
        pts.push(p);
    }
    if (lk.hang) {
        const last = pts[pts.length - 1];
        for (let i = 1; i <= 8; i++) {
            const u = i / 8, p = [last[0] + sway * (1 + u) * 1.6 * (lk.swing ?? 1), last[1] + lk.hang * u, last[2] - 4 * u];
            if (lk.wave) p[0] += Math.sin((1 + u) * lk.wave * TAU * 0.6 + (lk.ph || 0)) * (lk.amp ?? 6);
            pts.push(p);
        }
    }
    return pts.map(p => hp(p[0], p[1], p[2], yaw, pitch).concat([p]));
}
function drawLock(ctx, lk, pts, cols, L3, inkW) {
    const n = pts.length; if (n < 2) return;
    const w0 = lk.w, Lp = [], Rp = [];
    for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)];
        let tx = q[0] - o[0], ty = q[1] - o[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
        const u = i / (n - 1), w = w0 * (lk.taper === 'both' ? Math.sin(Math.PI * clamp(u * 0.9 + 0.1, 0, 1)) : (1 - u * 0.85)) / 2;
        Lp.push([p[0] - ty * w, p[1] + tx * w]); Rp.push([p[0] + ty * w, p[1] - tx * w]);
    }
    // tone from the lock's average normal (radial from the skull centre) against the light
    const mid = pts[Math.floor(n / 2)][3], d = [mid[0] - HC[0], mid[1] - HC[1], mid[2] - HC[2]], m = Math.hypot(...d) || 1;
    const nr = hp(d[0] / m, d[1] / m, d[2] / m, cols.yaw, cols.pitch);
    const v = nr[0] * L3[0] + nr[1] * L3[1] + nr[2] * L3[2] + (lk.lift || 0);
    const c = v < 0.05 ? cols.sh : v < 0.45 ? cols.base : cols.lit;
    ctx.beginPath(); ctx.moveTo(Lp[0][0], Lp[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(Lp[i][0], Lp[i][1]);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]);
    ctx.closePath(); ctx.fillStyle = col(c); ctx.fill();
    // highlight stripe (offset toward light), only on lit locks
    if (v > 0.25) {
        const hl = pts.slice(1, Math.max(3, Math.floor(n * 0.75))).map(p => [p[0] + L3[0] * w0 * 0.18, p[1] + L3[1] * w0 * 0.18]);
        taper(ctx, hl, w0 * 0.08, w0 * 0.22, cols.hi, 0.55 * clamp((v - 0.25) * 2.5), w0 * 0.24);
    }
    // fine ink on the shadow-side edge
    const edge = (L3[0] * (Rp[0][0] - Lp[0][0]) + L3[1] * (Rp[0][1] - Lp[0][1])) > 0 ? Lp : Rp;
    taper(ctx, edge, inkW * 0.7, inkW * 0.15, cols.ink, 0.55);
}
function hairCols(color, L, yaw, pitch) {
    return { sh: shadowOf(color, 0.42, '#1a0a14'), base: hex2rgb(color), lit: lightOf(color, 0.22, L.key), hi: lightOf(color, 0.6, '#fff6e0'), ink: shadowOf(color, 0.8, '#100408'), yaw, pitch };
}
function L3of(L) { const v = [L.dx, L.dy, 0.8]; const m = Math.hypot(...v); return v.map(q => q / m); }
// draw a set of locks; layer 'back' draws those facing away (Z<0), 'front' the rest
function drawLocks(ctx, locks, C, yaw, pitch, L, t, inkW, layer) {
    const cols = hairCols(C.hair.color, L, yaw, pitch), L3 = L3of(L);
    const sway = (C._sway || 0) * 10 + Math.sin(t * 1.3 + (C.seed || 0)) * 1.6 + (C._wind || 0) * Math.sin(t * 3.1) * 4;
    const P = locks.map(lk => { const pts = lockPts(lk, yaw, pitch, sway); let z = 0; for (const p of pts) z += p[2]; return { lk, pts, z: z / pts.length + (lk.zb || 0) }; });
    P.sort((a, b) => a.z - b.z);
    for (const q of P) if ((layer === 'back') === (q.z < (q.lk.split ?? 0))) drawLock(ctx, q.lk, q.pts, cols, L3, inkW);
}
// a base mass under the locks (so no scalp gaps): the skull expanded, above a 3-D hairline
function hairMass(ctx, C, yaw, pitch, L, hairlineY, vol, color, inkW, frontOnly = true) {
    const pts = [];
    // ring around the skull at the hairline, then over the top
    const ring = [];
    for (let i = 0; i <= 24; i++) {
        const a = -Math.PI + (i / 24) * TAU;            // azimuth, 0 = front
        const front = Math.cos(a);
        const y = front > 0 ? lerp(-8, hairlineY, Math.pow(front, 0.6)) : lerp(-8, 30, Math.pow(-front, 1.2));
        ring.push(wrapOut([Math.sin(a) * 60, y, Math.cos(a) * 60], vol));
    }
    // the silhouette of the expanded skull above the ring, from the projection
    const prj = ring.map(p => hp(p[0], p[1], p[2], yaw, pitch));
    // simpler: take extremes per angle of projected skull samples
    const sil = [];
    for (let i = 0; i <= 28; i++) {
        const ang = Math.PI + (i / 28) * Math.PI;      // screen angle from left (π) over the top to right (2π)
        let best = null, bd = -1e9;
        for (let el = -0.2; el <= 1.6; el += 0.12) for (let az = -Math.PI; az < Math.PI; az += 0.2) {
            const p0 = [HC[0] + Math.sin(az) * Math.cos(el) * 100, HC[1] - Math.sin(el) * 100, HC[2] + Math.cos(az) * Math.cos(el) * 100];
            const q = wrapOut([HC[0] + (p0[0] - HC[0]) * 0.1, HC[1] + (p0[1] - HC[1]) * 0.1, HC[2] + (p0[2] - HC[2]) * 0.1], vol);
            const s = hp(q[0], q[1], q[2], yaw, pitch); const c = hp(HC[0], HC[1], HC[2], yaw, pitch);
            const proj = (s[0] - c[0]) * Math.cos(ang) + (s[1] - c[1]) * Math.sin(ang);
            if (proj > bd) { bd = proj; best = s; }
        }
        sil.push(best);
    }
    // front hairline (visible ring part, Z>0) from right to left
    const fr = prj.filter(p => p[2] > -20).sort((a, b) => b[0] - a[0]);
    const poly2 = [...sil.map(p => [p[0], p[1]]), ...fr.map(p => [p[0], p[1]])];
    const path = pathOf(poly2, true, 0.3);
    ctx.save(); ctx.fillStyle = col(color); path(ctx); ctx.fill(); ctx.restore();
}
// ---------------------------------------------------------------- painted hair masses
function convexHull(P) {
    const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p;
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    up.pop(); lo.pop(); return lo.concat(up);
}
// 3-D hairline ring: front at hairY, temples, sideburns, then around the back at napeY
function ringY(a, hairY, sideY, napeY, temple = 6) {
    const f = Math.cos(a), s = Math.abs(Math.sin(a));
    if (f >= 0) return lerp(sideY, hairY, Math.pow(f, 0.65)) + temple * Math.exp(-((s - 0.62) ** 2) / 0.02);
    return lerp(sideY, napeY, Math.pow(-f, 0.8));
}
function hairGeom(C, yaw, pitch, o) {
    const vol = o.vol, r = rngFrom((C.seed || 1) * 13 + 3), cap = [];
    for (let i = 0; i < 26; i++) for (let j = 0; j < 12; j++) {
        const a = -Math.PI + (i / 26) * TAU, el = j / 11;
        const yR = ringY(a, o.hairY, o.sideY, o.napeY, o.temple);
        const y = lerp(yR, -124, Math.pow(el, 0.8));
        const p = wrapOut([HC[0] + Math.sin(a) * 120, y, HC[2] + Math.cos(a) * 120], 0);
        const q = wrapOut([HC[0] + (p[0] - HC[0]) * 0.05, y, HC[2] + (p[2] - HC[2]) * 0.05], vol);
        cap.push(hp(q[0], q[1], q[2], yaw, pitch));
    }
    let hull = convexHull(cap.map(p => [p[0], p[1]]));
    // densify + clumpy edge (stable per character)
    const dense = [];
    for (let i = 0; i < hull.length; i++) {
        const a = hull[i], b = hull[(i + 1) % hull.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9));
        for (let k = 0; k < n; k++) dense.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]);
    }
    const c0 = hp(HC[0], HC[1], HC[2], yaw, pitch);
    const tuft = o.tuft ?? 4, seed = (C.seed || 1) * 1.7;
    const edge = dense.map(([x, y], i) => { const ang = Math.atan2(y - c0[1], x - c0[0]); const b = Math.pow(0.5 + 0.5 * Math.sin(ang * 9 + seed), 3) * tuft + noise1(ang * 3 + seed, 4) * tuft * 0.4; return [x + Math.cos(ang) * b, y + Math.sin(ang) * b]; });
    // front hairline (visible)
    const front = [];
    for (let i = 0; i <= 30; i++) {
        const a = -1.95 + (i / 30) * 3.9, y = ringY(a, o.hairY, o.sideY, o.napeY, o.temple);
        const q = wrapOut([Math.sin(a) * 60, y, Math.cos(a) * 60], 1.5);
        const pr = hp(q[0], q[1], q[2], yaw, pitch); if (pr[2] > -8) front.push(pr);
    }
    return { edge, front, c0 };
}
function hairPaintMass(ctx, C, yaw, pitch, L, t, inkW, out, o) {
    const G = hairGeom(C, yaw, pitch, o), hc = C.hair.color, cols = hairCols(hc, L, yaw, pitch);
    // face region (excluded): hairline, then the head outline below the sideburns
    const fr = G.front; if (fr.length < 2) return G;
    const yS = Math.max(fr[0][1], fr[fr.length - 1][1]);
    const half = Math.floor(out.length / 2), left = out.slice(0, half).filter(p => p[1] > yS - 4).reverse(), right = out.slice(half).filter(p => p[1] > yS - 4).reverse();
    // hairline edge drawn as small overlapping scallops in the flow direction
    const hairEdge = []; for (let i = 0; i < fr.length; i++) { const p = fr[i]; const w = (o.scallop ?? 3) * Math.sin(i * 2.1 + (C.seed || 0)); hairEdge.push([p[0], p[1] + Math.abs(w)]); }
    const faceReg = [...hairEdge.map(p => [p[0], p[1]]), ...right, ...left];
    const massPath = pathOf(G.edge, true, 0.5);
    ctx.save();
    ctx.beginPath(); ctx.rect(-600, -600, 1200, 1200); smoothPath(ctx, faceReg, true, 0.3, false); ctx.clip('evenodd');
    celFill(ctx, massPath, hc, L, 170, { depth: 0.1, hi: 0.18, shadowK: 0.5, after: c => {
        // strand flow
        const r = rngFrom((C.seed || 1) * 7 + 1), tgt = o.flowTo ? hp(...o.flowTo, yaw, pitch) : G.c0;
        for (let i = 0; i < (o.strands ?? 46); i++) {
            const p = fr[Math.floor(r() * fr.length)] || G.c0, e2 = G.edge[Math.floor(r() * G.edge.length)];
            const st = r() < 0.65 ? [p[0] + (r() - .5) * 6, p[1] - 2] : [lerp(e2[0], tgt[0], 0.15), lerp(e2[1], tgt[1], 0.15)];
            const en = [lerp(st[0], tgt[0], 0.55 + r() * 0.4) + (r() - .5) * 20, lerp(st[1], tgt[1], 0.55 + r() * 0.4)];
            const mid = [lerp(st[0], en[0], 0.5) + (st[0] - tgt[0]) * 0.12, lerp(st[1], en[1], 0.5) - 8];
            const lit = r() < 0.4;
            taperCurve(c, st, mid, en, lit ? 2.6 : 3.6, 0.3, lit ? cols.lit : cols.sh, lit ? 0.75 : 0.7);
        }
        if (o.curly) for (let i = 0; i < 26; i++) { const p = G.edge[Math.floor(r() * G.edge.length)]; const cx = lerp(p[0], G.c0[0], 0.12 + r() * 0.3), cy = lerp(p[1], G.c0[1], 0.12 + r() * 0.3); c.strokeStyle = col(r() < .5 ? cols.sh : cols.lit, 0.65); c.lineWidth = 2.4; c.beginPath(); c.arc(cx, cy, 7 + r() * 7, r() * TAU, r() * TAU + 3.3); c.stroke(); }
        // sheen: a broken arc of light strands on the lit crown
        const sx = G.c0[0] + L.dx * 30, sy = G.c0[1] + L.dy * 46 - 20;
        for (let i = 0; i < 16; i++) { const a = -2.6 + i * 0.12, rr = 52 + r() * 10; const p0 = [sx + Math.cos(a) * rr, sy + Math.sin(a) * rr * 0.55]; taperCurve(c, p0, [p0[0] + 6, p0[1] - 5], [p0[0] + 12 + r() * 6, p0[1] - 2], 2.2, 0.3, cols.hi, 0.45); }
    } });
    ink(ctx, massPath, inkW, cols.ink, 0.7, L);
    ctx.restore();
    // a fine dark line along the hairline where hair meets skin
    if (fr.length > 2) taper(ctx, hairEdge, inkW * 0.6, inkW * 0.6, cols.sh, 0.55, inkW * 1.1);
    return G;
}
// ringlet: a chain of overlapping C-curls hanging from a root (Mary)
function ringlet(ctx, x, y, len, w, cols, sway, seed, inkW) {
    // a corkscrew: a wavy tapered band with a highlight on every turn facing the light
    const n = 28, turns = Math.max(2, len / (w * 1.15)), pts = [];
    for (let i = 0; i <= n; i++) { const u = i / n; pts.push([x + sway * u * u + Math.sin(u * turns * TAU + seed) * w * 0.32 * (1 - u * 0.3), y + u * len]); }
    taper(ctx, pts, w * 1.05, w * 0.45, cols.sh, 1, w);
    taper(ctx, pts.map(p => [p[0] - 1, p[1] - 1]), w * 0.85, w * 0.3, cols.base, 1, w * 0.82);
    for (let k = 0; k < turns; k++) {
        const u0 = (k + 0.15) / turns, u1 = (k + 0.55) / turns; if (u1 > 1) break;
        const a = pts[Math.round(u0 * n)], b = pts[Math.round(u1 * n)], ww = w * (1 - u0 * 0.4);
        ctx.strokeStyle = col(cols.lit, 0.9); ctx.lineWidth = ww * 0.28; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(a[0] - ww * 0.3, a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + ww * 0.25, (a[1] + b[1]) / 2 - 2, b[0] + ww * 0.3, b[1]); ctx.stroke();
        ctx.strokeStyle = col(cols.hi, 0.5); ctx.lineWidth = ww * 0.09; ctx.beginPath(); ctx.moveTo(a[0] - ww * 0.15, a[1] + 1); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + ww * 0.15, (a[1] + b[1]) / 2 - 1, b[0] + ww * 0.1, b[1] - 1); ctx.stroke();
    }
}
const HAIRSPEC = {
    queue: { vol: 9, hairY: -76, sideY: 6, napeY: 34, temple: 7, tuft: 3, flowTo: [0, -60, -110], strands: 50 },
    capped: { vol: 5, hairY: -68, sideY: -6, napeY: 20, temple: 3, tuft: 1.5, flowTo: [0, -30, -100], strands: 28, scallop: 1 },
    curls: { vol: 15, hairY: -92, sideY: 10, napeY: 40, temple: 2, tuft: 7, flowTo: [0, -40, -90], strands: 20, scallop: 6, curly: true },
    wig: { vol: 13, hairY: -82, sideY: -12, napeY: 30, temple: 0, tuft: 1, flowTo: [0, -50, -110], strands: 34, scallop: 1 },
    short: { vol: 5, hairY: -70, sideY: 4, napeY: 24, temple: 8, tuft: 3, flowTo: [0, -130, -10], strands: 40 },
    bun: { vol: 5, hairY: -68, sideY: -6, napeY: 20, temple: 3, tuft: 1.5, flowTo: [0, -40, -100], strands: 28 },
};
function massFront(ctx, C, e, yaw, pitch, L, t, det, inkW, rows, out) {
    const spec = Object.assign({}, HAIRSPEC[C.hair.style]); if (C.hair.recede) spec.hairY += C.hair.recede * 18;
    return hairPaintMass(ctx, C, yaw, pitch, L, t, inkW, out, spec);
}
const HAIR = {
    queue: {
        back(ctx, C, e, yaw, pitch, L, t, det, inkW) {
            // the queue tail tied with a ribbon (shows when the head is turned)
            const cols = hairCols(C.hair.color, L, yaw, pitch), sw = (C._sway || 0) * 12 + Math.sin(t * 1.9) * 3;
            const n0 = hp(0, 26, -86, yaw, pitch); if (Math.abs(yaw) < 0.2) return;
            const s = yaw > 0 ? -1 : 1;
            taper(ctx, [[n0[0], n0[1]], [n0[0] + s * 3 + sw * 0.3, n0[1] + 40], [n0[0] + s * 6 + sw, n0[1] + 90]], 22, 8, cols.base, 1, 18);
            ctx.fillStyle = col(C.hair.ribbon || '#2a1c18'); ctx.beginPath(); ctx.ellipse(n0[0] + s * 1, n0[1] + 10, 13, 8, 0.3, 0, TAU); ctx.fill();
        },
        front(ctx, C, e, yaw, pitch, L, t, det, inkW, rows, out) {
            massFront(ctx, C, e, yaw, pitch, L, t, det, inkW, rows, out);
            // two loose strands on the forehead
            const cols = hairCols(C.hair.color, L, yaw, pitch), sw = Math.sin(t * 1.6) * 2 + (C._sway || 0) * 6;
            const a = hp(-16, -78, 76, yaw, pitch), b = hp(-30 + sw, -42, 84, yaw, pitch), c = hp(-10, -78, 76, yaw, pitch), d = hp(-18 + sw, -50, 84, yaw, pitch);
            taperCurve(ctx, a, [a[0] - 14, (a[1] + b[1]) / 2], b, 4.5, 0.4, cols.base, 0.95);
            taperCurve(ctx, c, [c[0] - 8, (c[1] + d[1]) / 2], d, 3, 0.3, cols.sh, 0.9);
        },
    },
    capped: { front: massFront },
    bun: { back(ctx, C, e, yaw, pitch, L) { const b = hp(0, -40, -92, yaw, pitch); ctx.fillStyle = col(shadowOf(C.hair.color, 0.2)); ctx.beginPath(); ctx.ellipse(b[0], b[1], 32, 28, 0, 0, TAU); ctx.fill(); }, front: massFront },
    curls: {
        back(ctx, C, e, yaw, pitch, L, t, det, inkW) {
            const cols = hairCols(C.hair.color, L, yaw, pitch), sway = (C._sway || 0) * 14 + Math.sin(t * 1.3) * 3;
            const pts = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * 0.95 + (i / 18) * Math.PI * 1.1; pts.push([Math.cos(a) * 100 + yaw * 16, -26 + Math.sin(a) * 106]); }
            pts.push([102 + sway, 90], [92 + sway, 150], [64 + sway * 0.5, 118], [40, 60], [-40, 60], [-64 + sway * 0.5, 118], [-92 + sway, 150], [-102 + sway, 90]);
            const p = pathOf(pts, true, 0.5);
            celFill(ctx, p, cols.base, L, 220, { depth: 0.08, hi: 0 });
            // ringlets around the back and sides
            for (const i of [0, 1, 5, 6]) { const x = (i < 3 ? -1 : 1) * (i === 0 || i === 6 ? 112 : 94) + yaw * 14, y = 40 - Math.abs(i - 3) * 4; ringlet(ctx, x, y, 120 + (i % 3) * 16, 24, cols, sway, i * 1.7, inkW); }
        },
        front(ctx, C, e, yaw, pitch, L, t, det, inkW, rows, out) {
            const G = massFront(ctx, C, e, yaw, pitch, L, t, det, inkW, rows, out);
            const cols = hairCols(C.hair.color, L, yaw, pitch), sway = (C._sway || 0) * 12 + Math.sin(t * 1.4) * 2;
            // side ringlets framing the face (in front of the shoulders)
            // ribbon + bow
            const rb = C.hair.ribbon || '#3f7a4a';
            const bq = wrapOut([66, -70, -10], 19), b = hp(bq[0], bq[1], bq[2], yaw, pitch);
            if (b[2] > -30) {
                celFill(ctx, (c, nob) => { if (!nob) c.beginPath(); c.ellipse(b[0] - 11, b[1] - 3, 14, 8.5, -0.5, 0, TAU); c.ellipse(b[0] + 11, b[1] + 3, 14, 8.5, 0.5, 0, TAU); }, rb, L, 30, { hi: 0.2 });
                taper(ctx, [[b[0], b[1]], [b[0] - 4, b[1] + 16], [b[0] - 2, b[1] + 30]], 6, 3, shade(rb, -0.1), 1);
                ctx.fillStyle = col(shade(rb, -0.2)); ctx.beginPath(); ctx.arc(b[0], b[1], 4.5, 0, TAU); ctx.fill();
            }
        },
    },
    wig: {
        back(ctx, C, e, yaw, pitch, L) { const nape = hp(0, 36, -88, yaw, pitch); if (Math.abs(yaw) > 0.25) { ctx.fillStyle = '#1c1616'; ctx.beginPath(); ctx.ellipse(nape[0], nape[1] + 30, 20, 26, 0, 0, TAU); ctx.fill(); } },
        front(ctx, C, e, yaw, pitch, L, t, det, inkW, rows, out) {
            massFront(ctx, C, e, yaw, pitch, L, t, det, inkW, rows, out);
            const hc = C.hair.color;
            for (const s of [-1, 1]) for (let j = 0; j < 2; j++) {
                const p0 = [s * 84, -24 + j * 22, -14], a = hp(p0[0], p0[1], p0[2] + 22, yaw, pitch), b = hp(p0[0], p0[1], p0[2] - 30, yaw, pitch);
                if (Math.min(a[2], b[2]) < -75) continue;
                const rp = (c, nob) => { if (!nob) c.beginPath(); const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) + 0.1; c.save(); c.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); c.rotate(Math.atan2(dy, dx)); c.roundRect(-len / 2 - 10, -11, len + 20, 22, 11); c.restore(); };
                celFill(ctx, rp, hc, L, 30, { depth: 0.25, hi: 0.3 }); ink(ctx, rp, inkW * 0.8, shadowOf(hc, 0.7), 0.6);
                const end = a[2] > b[2] ? a : b; ctx.strokeStyle = col(shadowOf(hc, 0.4), 0.8); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(end[0], end[1], 7, 0, TAU); ctx.stroke();
            }
        },
    },
    short: { front: massFront },
    bald: {
        front(ctx, C, e, yaw, pitch, L, t, det, inkW) {
            const cols = hairCols(C.hair.color, L, yaw, pitch);
            for (const s of [-1, 1]) {
                const a = hp(s * 76, -36, 6, yaw, pitch), b = hp(s * 76, 14, 0, yaw, pitch), c2 = hp(s * 66, -10, -50, yaw, pitch); if (a[2] < -60) continue;
                const p = (c, nob) => { if (!nob) c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(a[0] + s * 12, (a[1] + b[1]) / 2, b[0], b[1]); c.quadraticCurveTo(c2[0], c2[1], a[0], a[1]); c.closePath(); };
                celFill(ctx, p, cols.base, L, 60, { hi: 0.1 }); ink(ctx, p, inkW, cols.ink, 0.7);
            }
            soft(ctx, (L.dx < 0 ? -18 : 18) + yaw * 30, -100, 30, 14, '#ffffff', 0.2);
        },
    },
    wrap: {
        front(ctx, C, e, yaw, pitch, L, t, det, inkW) {
            const c0 = C.hair.color || '#b03a2a';
            const ring = [], n = 20;
            for (let i = 0; i <= n; i++) { const a = -Math.PI + (i / n) * TAU, f = Math.cos(a), y = f > 0 ? lerp(-10, -60, Math.pow(f, 0.6)) : 14; ring.push(wrapOut([Math.sin(a) * 60, y, Math.cos(a) * 60], 14)); }
            const top = []; for (let i = 0; i <= 14; i++) { const a = Math.PI + (i / 14) * Math.PI; top.push([Math.cos(a) * 96 + yaw * 10, -40 + Math.sin(a) * 104 - (i === 7 ? 6 : 0)]); }
            const fr = ring.map(p => hp(p[0], p[1], p[2], yaw, pitch)).filter(p => p[2] > -10).sort((a, b) => b[0] - a[0]);
            const path = pathOf([...top, ...fr.map(p => [p[0], p[1]])], true, 0.4);
            celFill(ctx, path, c0, L, 170, { depth: 0.1, hi: 0.2 }); ink(ctx, path, inkW, shadowOf(c0, 0.7), 0.85, L);
            ctx.save(); path(ctx); ctx.clip();
            ctx.strokeStyle = col(C.hair.stripe || '#e8c050', 0.6); ctx.lineWidth = 3.5;
            for (let i = -7; i < 8; i++) { ctx.beginPath(); ctx.moveTo(i * 24 - 60, -160); ctx.quadraticCurveTo(i * 24, -90, i * 24 + 50, -10); ctx.stroke(); }
            ctx.strokeStyle = col(shadowOf(c0, 0.5), 0.45); ctx.lineWidth = 2.5;
            for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-100, -120 + i * 16); ctx.quadraticCurveTo(0, -100 + i * 22 - 30, 100, -120 + i * 16); ctx.stroke(); }
            ctx.restore();
            const k = hp(26, -128, 20, yaw, pitch); const kp = (c, nob) => { if (!nob) c.beginPath(); c.ellipse(k[0], k[1], 30, 18, 0.3, 0, TAU); };
            celFill(ctx, kp, c0, L, 40, { hi: 0.25 }); ink(ctx, kp, inkW * 0.8, shadowOf(c0, 0.7), 0.7);
        },
    },
};
// ---------------------------------------------------------------- caps & hats
function ringPts(cx, cy, cz, rx, rz, yaw, pitch, n = 28, ylift = null) {
    const o = []; for (let i = 0; i <= n; i++) { const a = (i / n) * TAU; o.push(hp(cx + Math.sin(a) * rx, cy + (ylift ? ylift(a) : 0), cz + Math.cos(a) * rz, yaw, pitch)); } return o;
}
const HATS = {
    // linen mob cap: gathered puff over the crown and back, a ruffled frill framing the face, a ribbon band
    mob: {
        back(ctx, C, e, yaw, pitch, L, t, det, inkW) {
            const c0 = C.hat.color || '#f2ede2', p = hp(0, -62, -40, yaw, pitch);
            const path = (c, nob) => { if (!nob) c.beginPath(); c.ellipse(p[0], p[1], 96, 88, 0, 0, TAU); };
            celFill(ctx, path, c0, L, 200, { depth: 0.12, hi: 0.15 });
            ink(ctx, path, inkW, shadowOf(c0, 0.6, '#30283a'), 0.7, L);
        },
        front(ctx, C, e, yaw, pitch, L, t, det, inkW) {
            const c0 = C.hat.color || '#f2ede2', rb = C.hat.ribbon || '#3a5a8a';
            // the frill follows a 3-D ring around the face opening
            const fr = []; const n = 22;
            for (let i = 0; i <= n; i++) { const a = -1.95 + (i / n) * 3.9, f = Math.cos(a); fr.push(wrapOut([Math.sin(a) * 60, lerp(4, -70, Math.pow(Math.max(0, f), 0.55)), Math.cos(a) * 60], 8)); }
            const inner = fr.map(p => hp(p[0], p[1], p[2], yaw, pitch));
            const outer = fr.map((p, i) => { const q = wrapOut(p, 24 + (i % 2) * 7); return hp(q[0], q[1], q[2], yaw, pitch); });
            // the puff, visible above the frill
            const pp = hp(0, -66, -34, yaw, pitch);
            const above = [...outer.map(q => [q[0], q[1]]), [outer[n][0] + 200, outer[n][1]], [outer[n][0] + 200, -400], [outer[0][0] - 200, -400], [outer[0][0] - 200, outer[0][1]]];
            ctx.save(); poly(ctx, above); ctx.clip();
            const puff = (c, nob) => { if (!nob) c.beginPath(); c.ellipse(pp[0], pp[1], 96, 90, 0, 0, TAU); };
            celFill(ctx, puff, c0, L, 200, { depth: 0.12, hi: 0.18, after: c => {
                c.strokeStyle = col(shadowOf(c0, 0.35), 0.45); c.lineWidth = 2;
                const g = hp(0, -40, -100, yaw, pitch);
                for (let i = 0; i < 14; i++) { const a = -Math.PI + i / 13 * Math.PI; c.beginPath(); c.moveTo(g[0] + Math.cos(a) * 20, g[1] + Math.sin(a) * 18); c.quadraticCurveTo(pp[0] + Math.cos(a) * 70, pp[1] + Math.sin(a) * 60, pp[0] + Math.cos(a) * 100, pp[1] + Math.sin(a) * 94); c.stroke(); }
            } });
            ink(ctx, puff, inkW, shadowOf(c0, 0.6, '#30283a'), 0.7, L);
            ctx.restore();
            // ribbon band where the puff is gathered
            const band = []; for (let i = 0; i <= n; i++) { const q = wrapOut(fr[i], 30); band.push(hp(q[0], q[1] - 4, q[2], yaw, pitch)); }
            const bv = band.filter(p => p[2] > -30);
            if (bv.length > 2) { taper(ctx, bv, 10, 10, rb, 1, 11); taper(ctx, bv.map(p => [p[0], p[1] - 3]), 2.5, 2.5, lightOf(rb, 0.45), 0.9, 2.5); }
            // frill: scalloped ruffle
            const frill = [...outer.map(q => [q[0], q[1]]), ...inner.slice().reverse().map(q => [q[0], q[1]])];
            const fp = pathOf(frill, true, 0.55);
            celFill(ctx, fp, c0, L, 50, { depth: 0.14, hi: 0.3 });
            ctx.save(); ctx.strokeStyle = col(shadowOf(c0, 0.3), 0.4); ctx.lineWidth = 1.4;
            for (let i = 1; i < n; i += 2) { ctx.beginPath(); ctx.moveTo(inner[i][0], inner[i][1]); ctx.lineTo(lerp(inner[i][0], outer[i][0], 0.8), lerp(inner[i][1], outer[i][1], 0.8)); ctx.stroke(); }
            ctx.restore();
            ink(ctx, fp, inkW * 0.85, shadowOf(c0, 0.6, '#30283a'), 0.7);
            // bow at the front of the band
            const bw = hp(...wrapOut([0, -86, 60], 30), yaw, pitch);
            if (bw[2] > 0 && C.hat.bow) celFill(ctx, (c, nob) => { if (!nob) c.beginPath(); c.ellipse(bw[0] - 9, bw[1] - 4, 11, 7, -0.4, 0, TAU); c.ellipse(bw[0] + 9, bw[1] - 4, 11, 7, 0.4, 0, TAU); }, rb, L, 24, { hi: 0.25 });
        },
    },
    // black felt tricorn: three upturned brim panels around a crown, sitting low on the brow
    tricorn: {
        front(ctx, C, e, yaw, pitch, L, t, det, inkW) {
            const c0 = C.hat.color || '#1f1a1c', pr = p => hp(p[0], p[1], p[2], yaw, pitch);
            const F = pr([0, -74, 112]), Lc = pr([-124, -88, -34]), Rc = pr([124, -88, -34]), B = pr([0, -140, -78]), K = pr([0, -116, 8]);
            const Lt = pr([-70, -140, -40]), Rt = pr([70, -140, -40]);
            // silhouette: left corner → over the raised back brim → right corner → down to the front point
            const sil = (c, nob) => { if (!nob) c.beginPath(); c.moveTo(Lc[0], Lc[1]); c.bezierCurveTo(Lt[0] - 10, Lt[1] + 6, B[0] - 50, B[1] - 6, B[0], B[1]); c.bezierCurveTo(B[0] + 50, B[1] - 6, Rt[0] + 10, Rt[1] + 6, Rc[0], Rc[1]);
                c.quadraticCurveTo(lerp(Rc[0], F[0], 0.55), lerp(Rc[1], F[1], 0.55) + 12, F[0], F[1]); c.quadraticCurveTo(lerp(Lc[0], F[0], 0.55), lerp(Lc[1], F[1], 0.55) + 12, Lc[0], Lc[1]); c.closePath(); };
            celFill(ctx, sil, shade(c0, -0.1), L, 140, { depth: 0.08, hi: 0.1 });
            // the two front brim panels (turned up from the front point to each side corner)
            for (const [S, sgn] of [[Lc, -1], [Rc, 1]]) {
                const top = [lerp(S[0], K[0], 0.45), lerp(S[1], K[1], 0.6) - 18];
                const pan = (c, nob) => { if (!nob) c.beginPath(); c.moveTo(F[0], F[1]); c.quadraticCurveTo(lerp(S[0], F[0], 0.55), lerp(S[1], F[1], 0.55) + 12, S[0], S[1]); c.quadraticCurveTo(top[0], top[1] - 8, K[0], K[1]); c.quadraticCurveTo(lerp(K[0], F[0], 0.5) + sgn * 6, lerp(K[1], F[1], 0.5), F[0], F[1]); c.closePath(); };
                celFill(ctx, pan, c0, L, 90, { depth: 0.1, hi: 0.35 });
                ink(ctx, pan, inkW * 0.8, '#0a0608', 0.7);
            }
            ctx.save(); ctx.strokeStyle = col(C.hat.trim || '#8a7a5a', 0.85); ctx.lineWidth = 3.4; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(Lc[0], Lc[1]); ctx.quadraticCurveTo(lerp(Lc[0], F[0], 0.55), lerp(Lc[1], F[1], 0.55) + 12, F[0], F[1]); ctx.quadraticCurveTo(lerp(Rc[0], F[0], 0.55), lerp(Rc[1], F[1], 0.55) + 12, Rc[0], Rc[1]); ctx.stroke(); ctx.restore();
            ink(ctx, sil, inkW, '#0a0608', 0.9);
            if (C.hat.cockade) { const k = pr([-56, -104, 64]); ctx.fillStyle = '#141414'; ctx.beginPath(); ctx.arc(k[0], k[1], 10, 0, TAU); ctx.fill(); }
        },
    },
    // round broad-brimmed hat
    round: {
        back(ctx, C, e, yaw, pitch, L, t, det, inkW) {
            const c0 = C.hat.color || '#3a2e26', bw = C.hat.brim || 128;
            const br = ringPts(0, -96, -6, bw, bw * 0.95, yaw, pitch, 32);
            const back = br.filter(p => p[2] < 0);
            if (back.length > 2) { ctx.fillStyle = col(shadowOf(c0, 0.3)); smoothPath(ctx, br.map(p => [p[0], p[1]]), true); ctx.fill(); }
        },
        front(ctx, C, e, yaw, pitch, L, t, det, inkW) {
            const c0 = C.hat.color || '#3a2e26', bw = C.hat.brim || 128, ch = C.hat.crownH || 62;
            const br = ringPts(0, -96, -6, bw, bw * 0.95, yaw, pitch, 32), crB = ringPts(0, -98, -6, 74, 70, yaw, pitch, 24), crT = ringPts(0, -98 - ch, -6, 68, 64, yaw, pitch, 24);
            // crown: hull of base + top rings
            const pts = [...crB, ...crT].map(p => [p[0], p[1]]);
            let mnX = 1e9, mxX = -1e9; for (const p of pts) { mnX = Math.min(mnX, p[0]); mxX = Math.max(mxX, p[0]); }
            const topY = Math.min(...crT.map(p => p[1])), baseY = Math.max(...crB.map(p => p[1]));
            const crown = (c, nob) => { if (!nob) c.beginPath(); c.moveTo(mnX, baseY - 6); c.bezierCurveTo(mnX + 2, topY - 2, mxX - 2, topY - 2, mxX, baseY - 6); c.closePath(); };
            // brim front half over everything
            const brimP = (c, nob) => smoothPath(c, br.map(p => [p[0], p[1]]), true, 0.5, !nob);
            ctx.save(); ctx.beginPath(); ctx.rect(-400, (br[8][1] + br[24][1]) / 2 - 2, 800, 400); ctx.clip(); celFill(ctx, brimP, c0, L, 90, { depth: 0.14, hi: 0.2 }); ctx.restore();
            celFill(ctx, crown, c0, L, 100, { depth: 0.14, hi: 0.2 }); ink(ctx, crown, inkW, '#120a08', 0.85);
            ctx.fillStyle = col(C.hat.band || '#1a1412'); ctx.fillRect(mnX + 1, baseY - 22, mxX - mnX - 2, 13);
            ctx.save(); ctx.beginPath(); ctx.rect(-400, baseY - 12, 800, 400); ctx.clip(); celFill(ctx, brimP, c0, L, 90, { depth: 0.14, hi: 0.25 }); ink(ctx, brimP, inkW, '#120a08', 0.85); ctx.restore();
        },
    },
    straw: {
        back: (...a) => HATS.mob.back(...a),
        front(ctx, C, e, yaw, pitch, L, t, det, inkW) {
            HATS.mob.front(ctx, C, e, yaw, pitch, L, t, det, inkW);
            const c0 = '#d4b070', br = ringPts(0, -112, -10, 150, 140, yaw, pitch, 32);
            const bp = (c, nob) => smoothPath(c, br.map(p => [p[0], p[1]]), true, 0.5, !nob);
            celFill(ctx, bp, c0, L, 90, { depth: 0.15, hi: 0.2, after: c => { c.strokeStyle = col('#9a7a40', 0.4); c.lineWidth = 1.5; for (let i = 1; i < 6; i++) { const r2 = ringPts(0, -112, -10, 150 * i / 6, 140 * i / 6, yaw, pitch, 24); smoothPath(c, r2.map(p => [p[0], p[1]]), true); c.stroke(); } } });
            ink(ctx, bp, inkW, '#4a3218', 0.8);
            const rb = ringPts(0, -120, -10, 66, 62, yaw, pitch, 24).filter(p => p[2] > 0); if (rb.length > 2) taper(ctx, rb, 12, 12, C.hat.ribbon || '#8a2a2a', 1, 12);
        },
    },
    knit: {
        front(ctx, C, e, yaw, pitch, L, t, det, inkW) {
            const c0 = C.hat.color || '#7a2a26';
            const rim = ringPts(0, -70, -6, 82, 84, yaw, pitch, 24).filter(p => p[2] > -20).sort((a, b) => a[0] - b[0]);
            const top = hp(10, -150, -20, yaw, pitch);
            if (rim.length < 2) return;
            const kp = (c, nob) => { if (!nob) c.beginPath(); c.moveTo(rim[0][0], rim[0][1]); c.bezierCurveTo(rim[0][0] - 6, top[1] + 10, top[0] - 30, top[1] - 10, top[0], top[1]); c.bezierCurveTo(top[0] + 40, top[1] + 6, rim[rim.length - 1][0] + 6, top[1] + 20, rim[rim.length - 1][0], rim[rim.length - 1][1]); for (let i = rim.length - 1; i >= 0; i--) c.lineTo(rim[i][0], rim[i][1] + 4); c.closePath(); };
            celFill(ctx, kp, c0, L, 120, { hi: 0.2, after: c => { c.strokeStyle = col(shadowOf(c0, 0.3), 0.5); c.lineWidth = 1.5; for (let i = -6; i < 7; i++) { c.beginPath(); c.moveTo(i * 14, -60); c.lineTo(i * 10 + top[0] * 0.3, top[1]); c.stroke(); } } });
            taper(ctx, rim.map(p => [p[0], p[1] - 6]), 16, 16, shade(c0, -0.12), 1, 16);
            ink(ctx, kp, inkW, shadowOf(c0, 0.7), 0.85);
        },
    },
};
