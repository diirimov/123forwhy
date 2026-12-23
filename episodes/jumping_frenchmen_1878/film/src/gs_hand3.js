// ============================================================================
// THE GREAT SMOG OF LONDON · V2: an articulated hand in three dimensions.
// A palm and five jointed digits with real proportions (metacarpus = half the hand; phalanges ~ 1 : 0.62 : 0.45), posed
// by joint angles, turned freely in space and projected; the digits overlap by their true depth. The same hand therefore
// reads correctly from the back, the palm, the edge, open, relaxed or closed round a prop.
// Hand frame: x from wrist to fingertips, y toward the thumb, z out of the BACK of the hand. Unit = wrist to middle tip.
// gsHand3(ctx, x, y, size, o): (x, y) the wrist on screen, size px;
//   o.ang  screen direction of the fingers        o.pitch  tilt of the fingers toward the viewer (+)
//   o.roll turn about the finger axis: 0 = back of the hand to us, PI = the palm to us, +-PI/2 = edge on
//   o.side +1 / -1: thumb up / thumb down when the hand points right with its back to us
//   o.pose name in GS_HP or {c:[[mcp,pip] x4 index..little], sp, th:[abduct, oppose, flex1, flex2]}
// ============================================================================
'use strict';
const GS_HP = {
    relax: { c: [[0.22, 0.42], [0.3, 0.5], [0.36, 0.56], [0.42, 0.6]], sp: 0.03, th: [0.52, 0.5, 0.18, 0.2] },
    open:  { c: [[0.02, 0.12], [0.0, 0.1], [0.05, 0.14], [0.1, 0.2]], sp: 0.13, th: [0.85, 0.25, 0.05, 0.1] },
    flat:  { c: [[0.05, 0.08], [0.05, 0.08], [0.06, 0.1], [0.08, 0.12]], sp: 0.02, th: [0.5, 0.25, 0.05, 0.1] },
    feel:  { c: [[-0.12, 0.3], [-0.05, 0.36], [0.02, 0.4], [0.05, 0.46]], sp: 0.16, th: [0.75, 0.4, 0.1, 0.2] },
    cup:   { c: [[0.55, 0.55], [0.6, 0.6], [0.65, 0.62], [0.7, 0.66]], sp: 0.0, th: [0.45, 0.8, 0.2, 0.2] },
    rest:  { c: [[0.28, 0.3], [0.32, 0.34], [0.36, 0.36], [0.4, 0.4]], sp: 0.05, th: [0.6, 0.5, 0.15, 0.2] },
    grip:  { c: [[0.95, 1.25], [1.0, 1.3], [1.05, 1.32], [1.1, 1.35]], sp: 0.0, th: [0.35, 1.0, 0.45, 0.6] },
    fist:  { c: [[1.35, 1.6], [1.4, 1.65], [1.42, 1.65], [1.45, 1.6]], sp: 0.0, th: [0.3, 1.0, 0.7, 0.7] },
    pinch: { c: [[0.75, 0.75], [0.82, 0.82], [0.95, 0.95], [1.05, 1.0]], sp: 0.0, th: [0.42, 0.95, 0.12, 0.25] },
};
const GS_MCP = [[0.50, 0.150, 0.0], [0.52, 0.048, 0.018], [0.495, -0.052, 0.012], [0.445, -0.142, -0.012]], GS_PHL = [[0.225, 0.135, 0.105], [0.25, 0.155, 0.11], [0.23, 0.145, 0.11], [0.175, 0.105, 0.095]], GS_PHR = [0.056, 0.058, 0.055, 0.048];
function gsPoseMix(a, b, k) { a = typeof a === 'string' ? GS_HP[a] : a; b = typeof b === 'string' ? GS_HP[b] : b; return { c: a.c.map((q, i) => [lerp(q[0], b.c[i][0], k), lerp(q[1], b.c[i][1], k)]), sp: lerp(a.sp, b.sp, k), th: a.th.map((q, i) => lerp(q, b.th[i], k)) }; }
// closed path round a set of projected spheres [x, y, r] (convex hull of the circles)
function gsHullPath(ctx, C, grow = 0) { const pts = []; for (const [x, y, r] of C) for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; pts.push([x + Math.cos(a) * (r + grow), y + Math.sin(a) * (r + grow)]); }
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = []; for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    lo.pop(); up.pop(); const h = lo.concat(up); ctx.beginPath(); h.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); return h; }
function gsHand3(ctx, x, y, size, o = {}) {
    const S = o.skin || GS_SKIN.harry, a = o.ang || 0, p = o.pitch || 0, ro = o.roll || 0, sd = o.side ?? 1, lx = o.lx ?? 0.4, hp = typeof o.pose === 'string' ? GS_HP[o.pose] : (o.pose || GS_HP.relax), dk = o.dark || 0;
    const ex = [Math.cos(p) * Math.cos(a), Math.cos(p) * Math.sin(a), Math.sin(p)], u0 = [Math.sin(a) * sd, -Math.cos(a) * sd, 0], n0 = [-Math.sin(p) * Math.cos(a), -Math.sin(p) * Math.sin(a), Math.cos(p)];
    const cy = Math.cos(ro), sy = Math.sin(ro), ey = [0, 1, 2].map(i => u0[i] * cy + n0[i] * sy), ez = [0, 1, 2].map(i => n0[i] * cy - u0[i] * sy);
    const T = v => [0, 1, 2].map(i => (v[0] * ex[i] + v[1] * ey[i] + v[2] * ez[i]) * size), palmUp = ez[2] < 0;
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const lw = o.lw ?? Math.max(1.1, size * 0.013), ink = o.ink || '#4a2a1e', bs = dk ? ttHex(mix(S.base, '#000000', dk)) : S.base, lt = ttHex(mix(bs, S.light, 0.55)), sh = ttHex(mix(bs, S.dark, 0.42)), md = ttHex(mix(bs, S.dark, 0.12));
    // light comes from (lx, -0.7): a gradient across any part
    const L = (() => { const q = Math.hypot(lx, 0.75); return [lx / q, -0.75 / q]; })();
    const grad = (cx, cyy, r, warm = 0) => { const g = ctx.createLinearGradient(cx + L[0] * r, cyy + L[1] * r, cx - L[0] * r, cyy - L[1] * r); g.addColorStop(0, lt); g.addColorStop(0.45, warm ? ttHex(mix(bs, '#e08a78', 0.16)) : bs); g.addColorStop(1, sh); return g; };
    // digits: joints in the hand frame
    const digits = []; for (let f = 0; f < 4; f++) { const m = GS_MCP[f], c = hp.c[f], ab = (1.5 - f) * (hp.sp || 0) - (f - 1.2) * 0.012, J = [m]; let an = 0; const fl = [c[0], c[1], c[1] * 0.62], nrm = []; let q = m.slice(); for (let k = 0; k < 3; k++) { an += fl[k]; const l = GS_PHL[f][k], ca = Math.cos(an), sa = Math.sin(an), lat = ab * Math.max(0, ca) - (k ? 0 : 0) - 0.05 * (1.5 - f) * sa; q = [q[0] + ca * l * Math.cos(ab), q[1] + lat * l, q[2] - sa * l]; J.push(q); nrm.push([sa, 0, ca]); } digits.push({ J, nrm, r: [GS_PHR[f], GS_PHR[f] * 0.94, GS_PHR[f] * 0.84, GS_PHR[f] * 0.7], bend: c[1], f }); }
    { const [ab, op, f1, f2] = hp.th; let q = [0.09, 0.115, -0.035], d = [Math.cos(ab) * Math.cos(op * 0.6), Math.sin(ab) * Math.cos(op * 0.75), -Math.sin(op) * 0.75]; const nz = v => { const l = Math.hypot(...v); return v.map(k => k / l); }; d = nz(d); const J = [q]; let nrm = []; const across = nz([0.55, -1, -0.12]); const ls = [0.235, 0.165, 0.135], fl = [0, f1, f2]; for (let k = 0; k < 3; k++) { if (fl[k]) { const dt = across[0] * d[0] + across[1] * d[1] + across[2] * d[2], w = nz(across.map((v, i) => v - dt * d[i])); d = nz(d.map((v, i) => v * Math.cos(fl[k]) + w[i] * Math.sin(fl[k]))); } q = q.map((v, i) => v + d[i] * ls[k]); J.push(q); const w = [0.1, 0.75, 0.62], dt = w[0] * d[0] + w[1] * d[1] + w[2] * d[2]; nrm.push(nz(w.map((v, i) => v - dt * d[i]))); } digits.push({ J, nrm, r: [0.082, 0.062, 0.054, 0.041], bend: Math.max(f1, f2), f: 4, thumb: 1 }); }
    // parts, back to front
    const parts = [], palmC = [[-0.1, 0.0, 0, 0.088], [0.0, 0.055, 0, 0.082], [0.0, -0.055, 0, 0.08], [0.17, 0.125, -0.045, 0.09], [0.18, -0.125, -0.035, 0.085], ...GS_MCP.map((m, i) => [m[0] - 0.015, m[1], m[2] - 0.012, [0.066, 0.068, 0.064, 0.058][i]])].map(q => [...T(q).slice(0, 2), q[3] * size]);
    parts.push({ z: T([0.3, 0, -0.01])[2] , kind: 'palm' });
    for (const D of digits) { const Q = D.J.map(T); D.Q = Q; const seg = k => ({ a: Q[k], b: Q[k + 1], ra: D.r[k] * size, rb: D.r[k + 1] * size, k }); const st = D.thumb ? 1 : 0;
        if (D.bend < 0.95 || D.thumb) parts.push({ kind: 'dig', D, S: [seg(0), seg(1), seg(2)].slice(0), z: (Q[1][2] + Q[2][2] + Q[3][2]) / 3 + (D.thumb ? 0.0 : 0) });
        else { parts.push({ kind: 'dig', D, S: [seg(0)], z: (Q[0][2] + Q[1][2]) / 2 }); parts.push({ kind: 'dig', D, S: [seg(1), seg(2)], z: (Q[1][2] + Q[2][2] + Q[3][2]) / 3 }); } }
    parts.sort((q, w) => q.z - w.z); const only = o.only; if (only) for (let i = parts.length - 1; i >= 0; i--) if (!only(parts[i].kind === 'palm' ? -1 : parts[i].D.f, parts[i].S ? parts[i].S[0].k : 0)) parts.splice(i, 1);   // -1 palm, 0..3 index..little, 4 thumb: a held thing can lie between them
    const cap = (s, g) => b5Cap(ctx, s.a[0], s.a[1], s.ra, s.b[0], s.b[1], s.rb, g);
    for (const q of parts) {
        if (q.kind === 'palm') { if (o.openWrist) { ctx.save(); ctx.beginPath(); const ca = Math.cos(a), sa = Math.sin(a), k0 = 0.035 * size, B = 2 * size; ctx.moveTo(ca * k0 - sa * B, sa * k0 + ca * B); ctx.lineTo(ca * k0 + sa * B, sa * k0 - ca * B); ctx.lineTo(ca * B + sa * B, sa * B - ca * B); ctx.lineTo(ca * B - sa * B, sa * B + ca * B); ctx.closePath(); ctx.clip(); } gsHullPath(ctx, palmC, lw); ctx.fillStyle = ink; ctx.fill(); if (o.openWrist) ctx.restore(); gsHullPath(ctx, palmC, 0); const c0 = T([0.28, 0, 0]); ctx.fillStyle = grad(c0[0], c0[1], size * 0.3, palmUp); ctx.fill(); ctx.save(); ctx.clip();
            if (!palmUp) { // back: tendons, knuckle dimples, the soft shadow of the metacarpal hollows
                for (let f = 0; f < 4; f++) { const m = T([GS_MCP[f][0] - 0.03, GS_MCP[f][1], 0.05]), w = T([0.06, GS_MCP[f][1] * 0.35, 0.05]); ctx.strokeStyle = gsCol(lt, 0.35); ctx.lineWidth = size * 0.022; ctx.beginPath(); ctx.moveTo(w[0], w[1]); ctx.lineTo(m[0], m[1]); ctx.stroke(); if (f < 3) { const n = T([GS_MCP[f][0] - 0.02, (GS_MCP[f][1] + GS_MCP[f + 1][1]) / 2, 0.03]), n2 = T([GS_MCP[f][0] - 0.17, (GS_MCP[f][1] + GS_MCP[f + 1][1]) / 2, 0.03]); ctx.strokeStyle = gsCol(sh, 0.3); ctx.lineWidth = size * 0.028; ctx.beginPath(); ctx.moveTo(n[0], n[1]); ctx.lineTo(n2[0], n2[1]); ctx.stroke(); } }
            } else { // palm: the thenar and hypothenar pads, the three creases
                for (const [q0, r] of [[[0.2, 0.12, -0.06], 0.13], [[0.2, -0.11, -0.05], 0.11], [[0.43, 0.0, -0.05], 0.12]]) { const c1 = T(q0); ctx.fillStyle = rg(ctx, c1[0] + L[0] * size * 0.03, c1[1] + L[1] * size * 0.03, 1, r * size, [[0, gsCol(lt, 0.55)], [1, gsCol(lt, 0)]]); ellipse(ctx, c1[0], c1[1], r * size, r * size); ctx.fill(); }
                ctx.strokeStyle = gsCol(S.dark, 0.42); ctx.lineWidth = lw * 0.9; const ln = (...v) => { const g = v.map(k => T([k[0], k[1], -0.06])); ctx.beginPath(); ctx.moveTo(g[0][0], g[0][1]); ctx.quadraticCurveTo(g[1][0], g[1][1], g[2][0], g[2][1]); ctx.stroke(); }; ln([0.36, 0.2], [0.27, 0.0], [0.04, 0.02]); ln([0.36, 0.19], [0.33, 0.02], [0.24, -0.16]); ln([0.47, 0.08], [0.38, 0.03], [0.37, -0.2]); }
            ctx.restore(); continue; }
        const { D } = q; ctx.fillStyle = ink; for (const s of q.S) { cap(s, lw); ctx.fill(); }
        for (const s of q.S) { const cx = (s.a[0] + s.b[0]) / 2, cyy = (s.a[1] + s.b[1]) / 2, an = Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]) + Math.PI / 2, sg = Math.cos(an) * L[0] + Math.sin(an) * L[1] >= 0 ? 1 : -1, r = s.ra * 1.05, gx = Math.cos(an) * sg * r, gy = Math.sin(an) * sg * r, far = clamp((0.05 * size - (s.a[2] + s.b[2]) / 2) / (size * 0.9)) * 0.35;
            const g = ctx.createLinearGradient(cx + gx, cyy + gy, cx - gx, cyy - gy); g.addColorStop(0, ttHex(mix(lt, S.dark, far))); g.addColorStop(0.5, ttHex(mix(palmUp ? ttHex(mix(bs, '#e08a78', 0.14)) : bs, S.dark, far))); g.addColorStop(1, ttHex(mix(sh, S.dark, far))); ctx.fillStyle = g; cap(s, 0); ctx.fill(); }
        // the joint creases and the nail
        for (const s of q.S) { const k = s.k, sl = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), an = Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]), nn = D.nrm[k], N = [0, 1, 2].map(i => nn[0] * ex[i] + nn[1] * ey[i] + nn[2] * ez[i]);
            if (k > 0 && sl > s.ra * 0.7) { ctx.strokeStyle = gsCol(S.dark, 0.34); ctx.lineWidth = lw * 0.75; const px = -Math.sin(an), py = Math.cos(an); for (const d of (N[2] > 0 ? [-0.18, 0.18] : [0])) { const bx = s.a[0] + Math.cos(an) * s.ra * d * 2, by = s.a[1] + Math.sin(an) * s.ra * d * 2; ctx.beginPath(); ctx.moveTo(bx + px * s.ra * 0.62, by + py * s.ra * 0.62); ctx.quadraticCurveTo(bx + Math.cos(an) * s.ra * 0.14, by + Math.sin(an) * s.ra * 0.14, bx - px * s.ra * 0.62, by - py * s.ra * 0.62); ctx.stroke(); } }
            if (k === 2 && N[2] > 0.12 && sl > s.ra * 0.5) { const cx = lerp(s.a[0], s.b[0], 0.86) + N[0] * s.rb * 0.62, cyy = lerp(s.a[1], s.b[1], 0.86) + N[1] * s.rb * 0.62; ctx.save(); ctx.translate(cx, cyy); ctx.rotate(an); const w = s.rb * 0.74 * clamp(0.35 + N[2]), l = s.rb * 1.1 * clamp(sl / (GS_PHL[D.thumb ? 0 : D.f][2] * size) + 0.15); ctx.fillStyle = gsCol(ttHex(mix(lt, '#ffe6de', 0.6)), 0.85); ctx.strokeStyle = gsCol(S.dark, 0.45); ctx.lineWidth = lw * 0.6; ctx.beginPath(); ctx.roundRect(-l * 0.75, -w, l * 1.6, w * 2, w * 0.85); ctx.fill(); ctx.stroke(); ctx.restore(); } }
        q.done = 1; }
    // blend each open digit into the palm: no ink line across the knuckle
    for (const D of digits) { if (only && !(only(D.f) && only(-1))) continue; if (D.thumb) { const c = D.Q[0], c1 = D.Q[1], mz = [(c[0] + c1[0]) / 2, (c[1] + c1[1]) / 2]; ctx.fillStyle = rg(ctx, lerp(c[0], c1[0], 0.35), lerp(c[1], c1[1], 0.35), 1, size * 0.1, [[0, gsCol(bs, 0.95)], [0.6, gsCol(bs, 0.75)], [1, gsCol(bs, 0)]]); ellipse(ctx, lerp(c[0], c1[0], 0.35), lerp(c[1], c1[1], 0.35), size * 0.1, size * 0.1); if (D.Q[1][2] > T([0.3, 0, -0.01])[2] - 0.02 * size) ctx.fill(); continue; }
        if (hp.c[D.f][0] > 0.85) { if (!palmUp) { const c = T([GS_MCP[D.f][0], GS_MCP[D.f][1], 0.03]); ctx.fillStyle = rg(ctx, c[0] + L[0] * size * 0.015, c[1] + L[1] * size * 0.015, 1, size * 0.055, [[0, gsCol(lt, 0.8)], [0.6, gsCol(lt, 0.25)], [1, gsCol(lt, 0)]]); ellipse(ctx, c[0], c[1], size * 0.055, size * 0.055); ctx.fill(); } continue; }
        const c = D.Q[0], n = D.Q[1], l = Math.hypot(n[0] - c[0], n[1] - c[1]); if (l < size * 0.1) continue; const r = GS_PHR[D.f] * size * 0.86, ux = (n[0] - c[0]) / l, uy = (n[1] - c[1]) / l; ctx.fillStyle = palmUp ? ttHex(mix(bs, '#e08a78', 0.1)) : bs; b5Cap(ctx, c[0] - ux * r * 0.5, c[1] - uy * r * 0.5, r * 0.92, c[0] + ux * r * 1.25, c[1] + uy * r * 1.25, r * 0.86); ctx.globalAlpha = 0.9; ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore(); }
