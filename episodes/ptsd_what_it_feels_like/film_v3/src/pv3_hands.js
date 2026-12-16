// ============================================================================
// pv3_hands.js — PTSD V3 · ORGANIC HANDS (the reaching hands W7 and the father's grip C1)
// The 3D joint skeleton of pwH3Pose / pwH3Place (MCP, PIP, DIP and tip of every finger, the thumb chain, the wrist) is
// kept, but the hand is no longer drawn as tubes: every finger is swept as a dense row of circles whose radius follows
// the real profile of a finger (slim waist on each phalanx, a knuckle at each bent joint, a fleshy pad on the palm side,
// a tapered round tip), the palm is one hull through wrist, heel, thenar pad and knuckles, and the whole hand is filled as
// ONE silhouette: one heavy ink line round the outside, thin soft lines only where one finger lies over another, no
// seams where fingers join the palm. Shading is the faces' treatment: a soft form shadow on the side away from the key
// light (each finger as a cylinder, with a little cast shadow onto the finger behind it), a broad soft sheen, a warm
// rim on the edges facing the light, creases as short curved strokes, soft nails, the thenar pad and palm lines,
// knuckle bumps and (when the hand grips) the tendons on its back.
// Public: pv3HandDraw(ctx, V, R, o), pv3hTrem(t), pv3ClothBunch(ctx, V, R, o), PT_LAB.hands3 (model sheet)
// ============================================================================
const PV3H_M = 200;   // off-screen margin of the hand buffers (px, in layer coordinates)
const PV3H_INK = '#2a170f';
function pv3hBuf(key) { return pooled(key, W + 2 * PV3H_M, H + 2 * PV3H_M); }
// tremor envelope: a steady small shiver that jumps on every darbuka and tambourine hit and dies away in ~0.1 s
function pv3hTrem(t) {
    let e = 0; for (const [ln, a] of [['darbuka', 0.55], ['tambourine', 0.8]]) for (const x of (BM.events[ln] || [])) {
        const d = t - (typeof x === 'number' ? x : x.t); if (d >= 0 && d < 0.45) e += a * Math.exp(-d / 0.08); }
    return e;
}

// ---------------------------------------------------------------- geometry: screen-space circles per part
// R = { H (pwH3Pose), PL (pwH3Place) }. o.rs scales the finger radii (fleshier than the old tubes), o.forearm = { elbow:
// world point, len: 0..1 of the way from the wrist, r0, r1 (cm) } adds the bare forearm to the same silhouette
function pv3hGeom(V, R, o = {}) {
    const Hh = R.H, PL = R.PL, rs = o.rs ?? 1.0, P = p => V.P(PL.m(p)), parts = [];
    const step = (a, b, ra, rb) => { const pa = P(a), pb = P(b); return clamp(Math.ceil(Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) / Math.max(1, 0.28 * Math.min(ra, rb) * Math.min(pa[3], pb[3]))), 3, 30); };
    // ---- the four fingers
    Hh.fingers.forEach((F, i) => {
        const J = F.J, Rr = AZH3.F[i].R.map(r => r * rs * ((o.fr || [])[i] ?? 1)), C = [], dors = [];
        const d0 = h3.nm(h3.sub(J[1], J[0])), pre = h3.add(J[0], d0, -1.7), dd = h3.nm(h3.sub(J[3], J[2])), tipC = h3.add(J[3], dd, -0.72 * Rr[3]);
        const segs = [[pre, J[0], Rr[0] * 1.06, Rr[0], -1], [J[0], J[1], Rr[0], Rr[1], 0], [J[1], J[2], Rr[1], Rr[2], 1], [J[2], tipC, Rr[2], Rr[3], 2]];
        for (const [a, b, ra, rb, j] of segs) {
            const dor = F.dor(j < 0 ? F.A[0] : F.A[j]), n = step(a, b, ra, rb);
            for (let k = j < 0 ? 0 : 1; k <= n; k++) { const u = k / n; let r = lerp(ra, rb, u);
                if (j === 0 || j === 1) r *= 1 - 0.055 * Math.sin(Math.PI * u);
                if (j === 2) { r = lerp(ra, Rr[3], Math.min(1, u * 1.5)) * (1 + 0.08 * Math.sin(Math.PI * Math.min(1, u * 1.15))); if (u > 0.68) r *= lerp(1, 0.74, (u - 0.68) / 0.32); }
                const pad = j >= 0 ? 0.13 * r * Math.sin(Math.PI * u) : 0, c3 = h3.add(h3.lerp(a, b, u), dor, -pad), q = P(c3);
                C.push([q[0], q[1], r * q[3], j + u, q[2]]); dors.push(dor); } }
        // the knuckle corner on the back of a bent PIP / DIP joint
        const K = [];
        for (const jj of [1, 2]) { const fl = F.A[jj] - F.A[jj - 1]; if (fl < 0.3) continue; const dm = F.dor((F.A[jj] + F.A[jj - 1]) / 2), q = P(h3.add(J[jj], dm, 0.16 * Rr[jj] * clamp((fl - 0.3) / 0.5)));
            K.push([q[0], q[1], Rr[jj] * 0.94 * q[3], jj, q[2]]); }
        const z = (P(J[1])[2] + P(J[2])[2] + P(J[3])[2]) / 3;
        const pv = clamp(-V.nz(PL.r(F.dor(F.A[0]))) / 0.3);   // palm side toward us: the finger only frees itself from the palm at the digital crease
        parts.push({ kind: 'finger', i, C: C.concat(K), nMain: C.length, z, F, Rr, ramp: [lerp(-0.2, 0.3, pv), lerp(0.45, 0.85, pv)] });
    });
    // ---- the thumb (from part-way along its metacarpal: the rest is in the palm hull, as the thenar pad)
    { const T = Hh.thumb, TR = AZH3.T.R.map(r => r * rs * (o.tr ?? 1)), bend = h3.nm([0.3, -0.5, -0.8]), C = [];
      const dd = h3.nm(h3.sub(T[3], T[2])), tipC = h3.add(T[3], dd, -0.7 * TR[3]), a0 = h3.lerp(T[0], T[1], 0.3);
      const nrm = (a, b) => { const d = h3.nm(h3.sub(b, a)); return h3.nm(h3.sub(h3.add([0, 0, 0], d, h3.dot(bend, d)), bend)); };   // the thumb's own back (nail side)
      const segs = [[a0, T[1], TR[0] * 1.22, TR[1] * 1.04, 0], [T[1], T[2], TR[1] * 1.04, TR[2], 1], [T[2], tipC, TR[2], TR[3], 2]];
      for (const [a, b, ra, rb, j] of segs) { const n = step(a, b, ra, rb), dor = nrm(a, b);
          for (let k = j ? 1 : 0; k <= n; k++) { const u = k / n; let r = lerp(ra, rb, u);
              if (j === 2) { r = lerp(ra, TR[3], Math.min(1, u * 1.5)) * (1 + 0.09 * Math.sin(Math.PI * Math.min(1, u * 1.15))); if (u > 0.66) r *= lerp(1, 0.74, (u - 0.66) / 0.34); }
              else r *= 1 - 0.05 * Math.sin(Math.PI * u);
              const q = P(h3.add(h3.lerp(a, b, u), dor, -0.14 * r * Math.sin(Math.PI * u))); C.push([q[0], q[1], r * q[3], j + u, q[2]]); } }
      const z = (P(T[1])[2] + P(T[2])[2] + P(T[3])[2]) / 3;
      parts.push({ kind: 'thumb', C, z, T, TR, nrm, ramp: [0.15, 0.6] }); }
    // ---- the palm: one hull through the wrist, the heel of the hand, the thenar pad along the thumb's metacarpal, the
    // index side and the knuckle row (the back of the hand is a little domed: the knuckles sit up)
    { const Tm = Hh.thumb, L = [[[-0.2, 1.55, -0.1], 1.2], [[-0.2, -1.55, -0.1], 1.16], [[3.4, -2.6, -0.4], 1.18], [[6.3, -2.8, -0.15], 0.98],
          [h3.lerp(Tm[0], Tm[1], 0.1), 1.5], [h3.lerp(Tm[0], Tm[1], 0.42), 1.4], [h3.lerp(Tm[0], Tm[1], 0.72), 1.12], [h3.lerp(Tm[1], Hh.fingers[0].J[0], 0.35), 0.9], [[4.3, 1.75, -0.7], 1.14],
          ...AZH3.F.map((f, i) => [[f.m[0] - 0.2, f.m[1], f.m[2]], f.R[0] * rs * 1.08])];
      const dv0 = V.nz(PL.r([0, 0, 1])), pe = 0.42 * clamp(-dv0 / 0.3);
      if (pe > 0.01) Hh.fingers.forEach((F, i) => { const q = h3.lerp(F.J[0], F.J[1], pe); L.push([h3.add(q, F.dor(F.A[0]), -0.25), AZH3.F[i].R[0] * rs * 1.02]); });
      const pts = [], sc = []; for (const [p, r] of L) { const s = P(p), Rp = r * s[3]; sc.push([s[0], s[1], Rp]); for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; pts.push([s[0] + Math.cos(a) * Rp, s[1] + Math.sin(a) * Rp]); } }
      const dorW = PL.r([0, 0, 1]), dorVis = V.nz(dorW);
      parts.push({ kind: 'palm', hull: azbHull(pts), sc, z: P([4.5, 0, dorVis >= 0 ? 1.0 : -1.2])[2], dorVis }); }
    // ---- the forearm (bare skin, part of the same silhouette; the sleeve is drawn over it by the caller)
    if (o.forearm) { const f = o.forearm, w0 = PL.m([-0.4, 0, -0.1]), e = h3.lerp(w0, f.elbow, f.len ?? 0.6), C = [], a = V.P(w0), b = V.P(e), n = clamp(Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6), 4, 80);
        for (let k = 0; k <= n; k++) { const u = k / n, q = V.P(h3.lerp(w0, e, u)), r = lerp(f.r0 ?? 2.6, f.r1 ?? 3.4, u) * (1 + 0.04 * Math.sin(Math.PI * u * 1.4)); C.push([q[0], q[1], r * q[3], u, q[2]]); }
        parts.push({ kind: 'forearm', C, z: -1e9, ramp: [2, 3] }); }
    return parts;
}
function pv3hCircles(c, C, grow = 0, ox = 0, oy = 0) { c.beginPath(); for (const q of C) { const r = q[2] + grow; if (r <= 0) continue; c.moveTo(q[0] + ox + r, q[1] + oy); c.arc(q[0] + ox, q[1] + oy, r, 0, TAU); } }
function pv3hShape(c, p, grow = 0, ox = 0, oy = 0) {
    if (p.kind === 'palm') { c.beginPath(); p.hull.forEach((q, i) => i ? c.lineTo(q[0] + ox, q[1] + oy) : c.moveTo(q[0] + ox, q[1] + oy)); c.closePath(); if (grow > 0) { c.lineWidth = 2 * grow; c.lineJoin = 'round'; } return; }
    pv3hCircles(c, p.C, grow, ox, oy);
}
function pv3hFill(c, p, grow = 0, ox = 0, oy = 0) { pv3hShape(c, p, grow, ox, oy); c.fill(); if (p.kind === 'palm' && grow > 0) c.stroke(); }

// ---------------------------------------------------------------- the hand
// o = { skin, light [sx, sy] (screen direction toward the key light), rim (colour), rimK, inkW, rs, fr, tr, forearm,
//   tendons 0..1, dust 0..1 (fine grit in the creases), blur (px), alpha }
function pv3HandDraw(ctx, V, R, o = {}) {
    const S = o.skin || PT_SKIN, parts = pv3hGeom(V, R, o), M = PV3H_M, PL = R.PL, Hh = R.H, P = p => V.P(PL.m(p));
    let L = o.light || [-0.55, -0.83]; { const l = Math.hypot(L[0], L[1]) || 1; L = [L[0] / l, L[1] / l]; }
    const kH = P([5, 0, 0])[3], inkW = o.inkW ?? clamp(0.085 * kH, 1.6, 4.2), inW = inkW * 0.55;
    const inner = pwHex(S.dark, PV3H_INK, 0.35), shadeC = pwHex(S.dark, '#3a1418', 0.25), lightC = pwHex(S.light, '#fff2e2', 0.25);
    // bounding box (layer coordinates)
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of parts) { const list = p.kind === 'palm' ? p.hull.map(q => [q[0], q[1], 0]) : p.C; for (const q of list) { x0 = Math.min(x0, q[0] - q[2]); y0 = Math.min(y0, q[1] - q[2]); x1 = Math.max(x1, q[0] + q[2]); y1 = Math.max(y1, q[1] + q[2]); } }
    x0 = Math.max(-M, Math.floor(x0 - 24)); y0 = Math.max(-M, Math.floor(y0 - 24)); x1 = Math.min(W + M, Math.ceil(x1 + 24)); y1 = Math.min(H + M, Math.ceil(y1 + 24));
    if (x1 <= x0 || y1 <= y0) return parts;
    const bw = x1 - x0, bh = y1 - y0;
    const HB = pv3hBuf('pv3hHB'), SB = pv3hBuf('pv3hSB'), LB = pv3hBuf('pv3hLB'), RB = pv3hBuf('pv3hRB'), TB = pv3hBuf('pv3hTB'), tb = TB.getContext('2d');
    const hb = HB.getContext('2d'), sb = SB.getContext('2d'), lb = LB.getContext('2d'), rb = RB.getContext('2d');
    for (const g of [hb, sb, lb, rb]) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(x0 + M, y0 + M, bw, bh); g.setTransform(1, 0, 0, 1, M, M); g.lineCap = 'round'; g.lineJoin = 'round'; }
    // draw order: the forearm, then the palm, then fingers and thumb by depth (a finger never goes behind the palm it
    // grows from; the thumb can: when it lies on the far side of the hand)
    const palm = parts.find(p => p.kind === 'palm'), order = parts.slice().sort((a, b) => {
        const k = p => p.kind === 'forearm' ? -1e9 : p.kind === 'palm' ? p.z : p.kind === 'finger' ? Math.max(p.z, palm.z + 1e-3) : p.z; return k(a) - k(b); });
    const drawn = [];
    for (const p of order) {
        // --- skin, with a thin inner contour only where this part lies over another one (the line fades in from the
        // root of a finger, so a finger grows out of the palm without a seam)
        if (p.kind === 'palm') {
            hb.fillStyle = S.base; pv3hFill(hb, p);
            const others = drawn.filter(q => q.kind !== 'forearm'); if (others.length) { hb.save(); hb.beginPath(); for (const q of others) { if (q.kind === 'palm') continue; for (const c of q.C) { hb.moveTo(c[0] + c[2], c[1]); hb.arc(c[0], c[1], c[2], 0, TAU); } } hb.clip(); hb.strokeStyle = inner; hb.lineWidth = inW * 2; pv3hShape(hb, p); hb.stroke(); hb.restore(); }
        } else {
            hb.fillStyle = S.base; pv3hFill(hb, p);
            if (drawn.length && p.kind !== 'forearm') {
                // the part's own outline (expanded union minus union), faded out toward its root by a radial mask
                tb.setTransform(1, 0, 0, 1, 0, 0); tb.globalCompositeOperation = 'source-over'; tb.clearRect(x0 + M, y0 + M, bw, bh); tb.setTransform(1, 0, 0, 1, M, M);
                tb.fillStyle = inner; pv3hCircles(tb, p.C, inW); tb.fill(); tb.globalCompositeOperation = 'destination-out'; pv3hCircles(tb, p.C); tb.fill();
                // erase it round the root: fully before ramp[0], less and less up to ramp[1] (a finger grows out of the palm)
                const nm = p.nMain || p.C.length; for (let k = 0; k < nm; k++) { const c = p.C[k], e = 1 - smooth(clamp((c[3] - p.ramp[0]) / (p.ramp[1] - p.ramp[0]))); if (e < 0.01) continue;
                    tb.fillStyle = `rgba(0,0,0,${(c[3] <= p.ramp[0] ? 1 : 0.35 * e).toFixed(3)})`; tb.beginPath(); tb.arc(c[0], c[1], c[2] + inW + 1.5, 0, TAU); tb.fill(); }
                tb.globalCompositeOperation = 'source-over'; hb.save(); hb.setTransform(1, 0, 0, 1, 0, 0); hb.drawImage(TB, x0 + M, y0 + M, bw, bh, x0 + M, y0 + M, bw, bh); hb.restore();
            }
        }
        // --- shading buffers: the cast shadow this part throws on what is already drawn, then its own form
        if (p.kind === 'palm') {
            sb.globalCompositeOperation = 'destination-out'; pv3hFill(sb, p); sb.globalCompositeOperation = 'source-over';
            lb.globalCompositeOperation = 'destination-out'; pv3hFill(lb, p); lb.globalCompositeOperation = 'source-over';
            let dmin = 1e9, dmax = -1e9, pmin, pmax; for (const q of p.hull) { const d = q[0] * L[0] + q[1] * L[1]; if (d < dmin) { dmin = d; pmin = q; } if (d > dmax) { dmax = d; pmax = q; } }
            sb.save(); pv3hShape(sb, p); sb.clip();
            sb.fillStyle = lg(sb, pmax[0], pmax[1], pmin[0], pmin[1], [[0, col(shadeC, 0)], [0.5, col(shadeC, 0.12)], [0.8, col(shadeC, 0.6)], [1, col(shadeC, 0.95)]]); sb.fillRect(x0, y0, bw, bh);
            // toward the wrist the hand rounds into the forearm
            const w0 = P([-0.4, 0, 0]), w1 = P([2.8, 0, 0]); sb.fillStyle = lg(sb, w0[0], w0[1], w1[0], w1[1], [[0, col(shadeC, 0.35)], [1, col(shadeC, 0)]]); sb.fillRect(x0, y0, bw, bh); sb.restore();
            lb.save(); pv3hShape(lb, p); lb.clip(); const hx = lerp(pmax[0], pmin[0], 0.3), hy = lerp(pmax[1], pmin[1], 0.3), hr = Math.hypot(pmax[0] - pmin[0], pmax[1] - pmin[1]) * 0.45;
            lb.fillStyle = rg(lb, hx, hy, 0, hr, [[0, col(lightC, 0.85)], [0.6, col(lightC, 0.25)], [1, col(lightC, 0)]]); lb.fillRect(x0, y0, bw, bh); lb.restore();
        } else {
            if (p.kind !== 'forearm') { const sm = (p.ramp[0] + p.ramp[1]) / 2; sb.fillStyle = col(shadeC, 0.5); pv3hCircles(sb, p.C.filter(c => c[3] > sm).map(c => [c[0], c[1], c[2] * 1.1]), 0, -L[0] * 0.45 * (p.C[0][2]), -L[1] * 0.45 * (p.C[0][2])); sb.fill(); }
            sb.globalCompositeOperation = 'destination-out'; pv3hFill(sb, p); sb.globalCompositeOperation = 'source-over';
            lb.globalCompositeOperation = 'destination-out'; pv3hFill(lb, p); lb.globalCompositeOperation = 'source-over';
            // each piece is a cylinder: the dark core runs along the side away from the light, the sheen along the lit side
            sb.save(); pv3hShape(sb, p); sb.clip(); lb.save(); pv3hShape(lb, p); lb.clip();
            const Cn = p.C, nC = p.nMain || Cn.length; sb.fillStyle = col(shadeC, 1); lb.fillStyle = col(lightC, 1); sb.beginPath(); lb.beginPath();
            for (let k = 0; k < nC; k++) { const a = Cn[Math.max(0, k - 1)], b = Cn[Math.min(nC - 1, k + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty); if (tl < 1e-3) { tx = 1; ty = 0; } else { tx /= tl; ty /= tl; }
                const lp = [L[0] - tx * (L[0] * tx + L[1] * ty), L[1] - ty * (L[0] * tx + L[1] * ty)], m = Math.hypot(lp[0], lp[1]), r = Cn[k][2];
                const ux = m > 1e-3 ? lp[0] / m : -L[0], uy = m > 1e-3 ? lp[1] / m : -L[1], kk = (0.35 + 0.65 * clamp(m / 0.5)) * (p.ramp ? smooth(clamp((Cn[k][3] - p.ramp[0]) / (p.ramp[1] - p.ramp[0]))) : 1);
                if (kk < 0.02) continue;
                const sr = r * 0.55 * kk, sx = Cn[k][0] - ux * r * 0.8, sy = Cn[k][1] - uy * r * 0.8; sb.moveTo(sx + sr, sy); sb.arc(sx, sy, sr, 0, TAU);
                const lr = r * 0.3 * kk, lx = Cn[k][0] + ux * r * 0.4, ly = Cn[k][1] + uy * r * 0.4; lb.moveTo(lx + lr, ly); lb.arc(lx, ly, lr, 0, TAU); }
            sb.fill(); lb.fill(); sb.restore(); lb.restore();
        }
        // --- details on the skin (drawn now, so nearer parts cover them)
        pv3hDetails(hb, V, R, p, S, o);
        drawn.push(p);
    }
    // the shading, blurred once, only on the skin
    const fr = P(Hh.fingers[1].J[1]), bl = clamp(AZH3.F[1].R[1] * fr[3] * 0.28, 1.5, 9);
    hb.setTransform(1, 0, 0, 1, 0, 0); hb.globalCompositeOperation = 'source-atop';
    hb.filter = `blur(${bl.toFixed(1)}px)`; hb.globalAlpha = o.shadeK ?? 0.5; hb.drawImage(SB, x0 + M, y0 + M, bw, bh, x0 + M, y0 + M, bw, bh);
    hb.globalAlpha = o.lightK ?? 0.42; hb.drawImage(LB, x0 + M, y0 + M, bw, bh, x0 + M, y0 + M, bw, bh);
    // the warm rim on every edge that faces the light: the silhouette minus itself pushed away from the light
    const dR = clamp(0.32 * AZH3.F[1].R[1] * fr[3], 1.5, 8);
    rb.fillStyle = o.rim || '#ffd2a0'; for (const p of parts) pv3hFill(rb, p);
    rb.globalCompositeOperation = 'destination-out'; for (const p of parts) pv3hFill(rb, p, 0, -L[0] * dR, -L[1] * dR); rb.globalCompositeOperation = 'source-over';
    hb.filter = 'blur(1px)'; hb.globalAlpha = o.rimK ?? 0.55; hb.drawImage(RB, x0 + M, y0 + M, bw, bh, x0 + M, y0 + M, bw, bh);
    hb.filter = 'none'; hb.globalAlpha = 1; hb.globalCompositeOperation = 'source-over';
    // composite: the heavy ink round the whole silhouette, then the hand
    ctx.save(); ctx.globalAlpha = o.alpha ?? 1; if (o.blur) ctx.filter = `blur(${o.blur.toFixed(2)}px)`;
    ctx.fillStyle = PV3H_INK; ctx.strokeStyle = PV3H_INK; for (const p of parts) pv3hFill(ctx, p, inkW + inW * 0.6);
    ctx.drawImage(HB, x0 + M, y0 + M, bw, bh, x0, y0, bw, bh);
    ctx.restore();
    return parts;
}

// ---------------------------------------------------------------- details: creases, nails, knuckles, palm lines, tendons
// an affine frame on the skin: origin c (hand-local), axes a (along) and b (across), in cm
function pv3hFrame(c, V, PL, cen, a, b) { const q0 = V.P(PL.m(cen)), qa = V.P(PL.m(h3.add(cen, a, 1))), qb = V.P(PL.m(h3.add(cen, b, 1)));
    c.setTransform(c.getTransform().multiply(new DOMMatrix([qa[0] - q0[0], qa[1] - q0[1], qb[0] - q0[0], qb[1] - q0[1], q0[0], q0[1]]))); }
function pv3hDetails(c, V, R, p, S, o) {
    const PL = R.PL, nzL = n => V.nz(PL.r(n)), crease = pwHex(S.dark, '#5a2a20', 0.2);
    c.save(); c.lineCap = 'round'; pv3hShape(c, p); c.clip();
    if (p.kind === 'finger') {
        const F = p.F, J = F.J, Rr = p.Rr;
        for (const jj of [1, 2]) {   // creases across the back of the PIP and DIP joints, or across the palm side
            const dm = F.dor((F.A[jj] + F.A[jj - 1]) / 2), ax = h3.nm(h3.sub(J[jj + 1], J[jj - 1])), sd = h3.nm(h3.cr(ax, dm)), vis = nzL(dm), fl = F.A[jj] - F.A[jj - 1], r = Rr[jj];
            if (vis > 0.12) { const k = clamp((vis - 0.12) / 0.3) * (1 - 0.6 * clamp((fl - 0.6) / 0.5));
                c.save(); pv3hFrame(c, V, PL, h3.add(J[jj], dm, r * 0.97), ax, sd); c.strokeStyle = col(crease, 0.3 * k); c.lineWidth = 0.055;
                const nL = jj === 1 ? 3 : 2; for (let m = 0; m < nL; m++) { const x = (m - (nL - 1) / 2) * r * 0.24, h = r * (0.42 - 0.08 * Math.abs(m - (nL - 1) / 2)); c.beginPath(); c.moveTo(x - 0.02, -h); c.quadraticCurveTo(x + r * 0.14, 0, x - 0.02, h); c.stroke(); }
                // the lit knuckle of a bent joint
                if (fl > 0.4) { c.fillStyle = rg(c, -r * 0.1, 0, 0, r * 0.7, [[0, col(S.light, 0.3 * clamp((fl - 0.4) / 0.4))], [1, col(S.light, 0)]]); c.beginPath(); c.arc(-r * 0.1, 0, r * 0.7, 0, TAU); c.fill(); }
                c.restore(); }
            else if (vis < -0.12) { const k = clamp((-vis - 0.12) / 0.3);
                c.save(); pv3hFrame(c, V, PL, h3.add(J[jj], dm, -r * 0.97), ax, sd); c.strokeStyle = col(crease, 0.34 * k); c.lineWidth = 0.06; c.beginPath(); c.moveTo(0, -r * 0.55); c.quadraticCurveTo(-r * 0.08, 0, 0, r * 0.55); c.stroke(); c.restore(); }
        }
        pv3hNail(c, V, PL, J[2], J[3], F.dor(F.A[2]), Rr[3], S, nzL);
    } else if (p.kind === 'thumb') {
        const T = p.T, dor = p.nrm(T[2], T[3]); pv3hNail(c, V, PL, T[2], T[3], dor, p.TR[3] * 1.05, S, nzL);
        const d1 = p.nrm(T[1], T[2]), ax = h3.nm(h3.sub(T[2], T[1])), vis = nzL(d1);
        if (Math.abs(vis) > 0.15) { c.save(); pv3hFrame(c, V, PL, h3.add(T[2], d1, p.TR[2] * 0.97 * Math.sign(vis)), ax, h3.nm(h3.cr(ax, d1))); c.strokeStyle = col(crease, 0.3 * clamp((Math.abs(vis) - 0.15) / 0.3)); c.lineWidth = 0.055;
            for (let m = 0; m < 2; m++) { const x = (m - 0.5) * 0.24, h = p.TR[2] * 0.45; c.beginPath(); c.moveTo(x, -h); c.quadraticCurveTo(x + 0.14, 0, x, h); c.stroke(); } c.restore(); }
    } else if (p.kind === 'palm') {
        const Hh = R.H, dv = p.dorVis;
        if (dv > 0.1) {   // the back of the hand: knuckle bumps, the valleys between them, the long tendons (standing when it grips)
            const k = clamp((dv - 0.1) / 0.35), tk = o.tendons || 0;
            for (let i = 0; i < 4; i++) { const f = AZH3.F[i], kq = V.P(PL.m([f.m[0] - 0.1, f.m[1], f.m[2] + 0.55])), kr = f.R[0] * 1.1 * kq[3];
                c.fillStyle = rg(c, kq[0] - kr * 0.25, kq[1] - kr * 0.3, 0, kr * 1.2, [[0, col(S.light, 0.38 * k)], [1, col(S.light, 0)]]); c.beginPath(); c.arc(kq[0], kq[1], kr * 1.2, 0, TAU); c.fill();
                const a = V.P(PL.m([f.m[0] - 0.9, f.m[1] * 0.96, f.m[2] + 0.75])), b = V.P(PL.m([1.4, f.m[1] * 0.5, 1.15])), w = Math.max(1, 0.2 * a[3]), al = (0.05 + 0.22 * tk) * k;
                c.strokeStyle = col(crease, al * 0.9); c.lineWidth = w * 1.5; c.beginPath(); c.moveTo(a[0] + w * 0.7, a[1] + w * 0.8); c.lineTo(b[0] + w * 0.7, b[1] + w * 0.8); c.stroke();
                c.strokeStyle = col(S.light, al * 1.4); c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
            for (let i = 0; i < 3; i++) { const A = AZH3.F[i].m, B = AZH3.F[i + 1].m, a = V.P(PL.m([(A[0] + B[0]) / 2 + 0.2, (A[1] + B[1]) / 2, 0.6])), b = V.P(PL.m([(A[0] + B[0]) / 2 - 1.6, (A[1] + B[1]) / 2 * 0.85, 0.9]));
                c.strokeStyle = col(crease, 0.12 * k); c.lineWidth = Math.max(1, 0.28 * a[3]); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
            // a faint vein across the back of the hand (adult skin)
            if (o.vein) { const a = V.P(PL.m([0.8, -0.6, 1.2])), m = V.P(PL.m([3.5, 0.2, 1.3])), b = V.P(PL.m([6.2, 1.0, 1.1])); c.strokeStyle = col(pwHex(S.base, '#6a7a90', 0.4), 0.22 * k * o.vein); c.lineWidth = Math.max(1, 0.18 * a[3]); c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1], b[0], b[1]); c.stroke(); }
        } else if (dv < -0.1) {   // the palm: the thenar pad, the hypothenar, the three main lines
            const k = clamp((-dv - 0.1) / 0.35), Tm = Hh.thumb, th = V.P(PL.m(h3.add(h3.lerp(Tm[0], Tm[1], 0.5), [0.4, -0.7, -0.9], 1))), tr_ = 1.9 * th[3];
            c.fillStyle = rg(c, th[0], th[1], 0, tr_, [[0, col(S.light, 0.4 * k)], [1, col(S.light, 0)]]); c.beginPath(); c.arc(th[0], th[1], tr_, 0, TAU); c.fill();
            const hy = V.P(PL.m([3.6, -2.0, -1.2])); c.fillStyle = rg(c, hy[0], hy[1], 0, 1.5 * hy[3], [[0, col(S.light, 0.22 * k)], [1, col(S.light, 0)]]); c.beginPath(); c.arc(hy[0], hy[1], 1.5 * hy[3], 0, TAU); c.fill();
            const line = (a, m, b, al, w) => { const A = V.P(PL.m(a)), Mm = V.P(PL.m(m)), B = V.P(PL.m(b)); c.strokeStyle = col(crease, al * k); c.lineWidth = Math.max(1, w * A[3]); c.beginPath(); c.moveTo(A[0], A[1]); c.quadraticCurveTo(Mm[0], Mm[1], B[0], B[1]); c.stroke(); };
            line([7.0, -3.0, -1.15], [6.7, -0.6, -1.35], [7.4, 1.6, -1.15], 0.32, 0.08);    // heart line
            line([5.9, 2.3, -1.2], [5.0, 0.2, -1.35], [5.3, -2.3, -1.2], 0.28, 0.07);      // head line
            line([5.6, 2.2, -1.2], [3.2, 0.5, -1.4], [0.8, 0.8, -1.15], 0.34, 0.08);       // life line round the thenar
            line([1.0, -0.4, -1.1], [1.0, 0.2, -1.15], [1.0, 1.0, -1.1], 0.18, 0.06);      // the wrist crease
        }
    }
    c.restore();
}
// a nail: a soft rounded plate on the back of the last joint, its free edge toward the tip
function pv3hNail(c, V, PL, J2, J3, dor, r, S, nzL) {
    const vis = nzL(dor); if (vis < 0.05) return;
    const nd = h3.nm(h3.sub(J3, J2)), sd = h3.nm(h3.cr(nd, dor)), L3 = Math.hypot(...h3.sub(J3, J2)), cen = h3.add(h3.lerp(J2, J3, 0.62), dor, r * 0.9);
    c.save(); c.globalAlpha = clamp(vis / 0.25); pv3hFrame(c, V, PL, cen, h3.add([0, 0, 0], nd, L3 * 0.27), h3.add([0, 0, 0], sd, r * 0.6));
    c.fillStyle = pwHex(S.light, '#f6d2c8', 0.55); c.beginPath(); c.roundRect(-1, -1, 2, 2, [0.5, 0.95, 0.95, 0.5]); c.fill();
    c.lineWidth = 0.09; c.strokeStyle = col(S.dark, 0.38); c.stroke();
    c.fillStyle = col(S.dark, 0.12); c.beginPath(); c.ellipse(-0.75, 0, 0.3, 0.8, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(0.05, -0.38, 0.5, 0.15, 0, 0, TAU); c.fill(); c.restore();
}

// ---------------------------------------------------------------- the cloth bunched in the father's fist
// The tablecloth is pulled up into a ridge that rises between his curled fingers and rolls over their tips: no gap
// between the fingers can show the table through. k = how hard he grips (0..1). warm: the room grade.
function pv3ClothBunch(ctx, V, R, o = {}) {
    const k = clamp(o.k ?? 1); if (k < 0.02) return; const warm = o.warm ?? 1, PL = R.PL, F = R.H.fingers;
    const cl = o.cloth || ttHex(mix(mix(mix('#b9c0c8', '#f3e6cf', warm), '#ffbe6e', 0.22 * warm), [0, 0, 0], 0.3)), c0 = pwHex(cl, '#ffffff', 0.06), c1 = cl, cdk = pwHex(cl, '#2a1a12', 0.5);
    // per finger: where the cloth bites (part-way down the last joint), the tip, the "up" direction (tip -> middle joint)
    const fs = [0, 1, 2, 3].map(i => { const T = V.P(PL.m(F[i].J[3])), D = V.P(PL.m(F[i].J[2])), r = AZH3.F[i].R[3] * T[3], ux = D[0] - T[0], uy = D[1] - T[1], ul = Math.hypot(ux, uy) || 1;
        const b = lerp(0.62, 0.42, k); return { T, D, r, up: [ux / ul, uy / ul], B: [lerp(T[0], D[0], b), lerp(T[1], D[1], b)] }; }).sort((a, b) => a.T[0] - b.T[0]);
    const r0 = fs.reduce((a, f) => a + f.r, 0) / 4, rr = rngFrom(o.seed || 31), lift = r0 * (0.4 + 0.9 * k);
    const top = [];
    fs.forEach((f, i) => { top.push(f.B); if (i < 3) { const g = fs[i + 1], up = [(f.up[0] + g.up[0]) / 2, (f.up[1] + g.up[1]) / 2]; top.push([(f.B[0] + g.B[0]) / 2 + up[0] * lift, (f.B[1] + g.B[1]) / 2 + up[1] * lift]); } });
    const e0 = [fs[0].B[0] - r0 * 2.4, fs[0].B[1] + r0 * 1.7], e1 = [fs[3].B[0] + r0 * 2.6, fs[3].B[1] + r0 * 1.5];
    const bot = fs.slice().reverse().map(f => [f.T[0] + (rr() - 0.5) * r0, Math.max(f.T[1], f.B[1]) + r0 * (2.2 + 0.6 * rr())]);
    const topPath = c => { const q = [e0, ...top, e1]; c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length - 1; i++) { const mx = (q[i][0] + q[i + 1][0]) / 2, my = (q[i][1] + q[i + 1][1]) / 2; c.quadraticCurveTo(q[i][0], q[i][1], mx, my); } c.lineTo(e1[0], e1[1]); };
    const lump = c => { c.beginPath(); topPath(c); const q = [e1, ...bot, e0]; for (let i = 1; i < q.length; i++) { const mx = (q[i - 1][0] + q[i][0]) / 2, my = (q[i - 1][1] + q[i][1]) / 2; c.quadraticCurveTo(q[i - 1][0], q[i - 1][1] + r0 * 0.6, mx, my + r0 * 0.4); } c.lineTo(e0[0], e0[1]); c.closePath(); };
    const ty = top.reduce((a, q) => a + q[1], 0) / top.length, by = bot.reduce((a, q) => a + q[1], 0) / bot.length;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const cx = (fs[0].T[0] + fs[3].T[0]) / 2, span = Math.max(r0 * 6, Math.abs(fs[3].T[0] - fs[0].T[0]) + r0 * 3);
    // everything of the bunch is drawn into a buffer, then faded out downward and at both ends: it melts into the cloth
    const Bf = pooled('pv3crest', W + 2 * PV3H_M, H + 2 * PV3H_M), bc = Bf.getContext('2d'), bx0 = Math.floor(cx - span * 1.2), by0 = Math.floor(ty - lift - span * 0.6), bw = Math.ceil(span * 2.4), bh = Math.ceil(by - by0 + span * 0.6);
    bc.setTransform(1, 0, 0, 1, 0, 0); bc.clearRect(0, 0, bw + 4, bh + 4); bc.setTransform(1, 0, 0, 1, -bx0, -by0); bc.lineCap = 'round'; bc.lineJoin = 'round';
    bc.fillStyle = lg(bc, 0, ty - lift, 0, by, [[0, c0], [0.35, ttHex(mix(c0, c1, 0.5))], [1, c1]]); lump(bc); bc.fill();
    bc.save(); lump(bc); bc.clip();
    for (let i = 0; i < 3; i++) { const f = fs[i], g = fs[i + 1], mx = (f.T[0] + g.T[0]) / 2, my = (f.B[1] + g.B[1]) / 2 + r0 * 1.2;   // hollows between the fingers
        bc.fillStyle = rg(bc, mx, my, 0, r0 * 1.4, [[0, col(cdk, 0.4)], [1, col(cdk, 0)]]); bc.fillRect(mx - r0 * 2, my - r0 * 2, r0 * 4, r0 * 4); }
    fs.forEach(f => { const x = f.T[0], y = f.B[1] + r0 * 0.9; bc.fillStyle = rg(bc, x, y, 0, r0 * 1.3, [[0, col('#fffaf2', 0.35)], [1, 'rgba(255,250,242,0)']]); bc.fillRect(x - r0 * 1.5, y - r0 * 1.5, r0 * 3, r0 * 3); });   // the cloth rolled over each tip catches light
    bc.save(); bc.translate(0, r0 * 0.3); bc.strokeStyle = col('#fffaf2', 0.6); bc.lineWidth = r0 * 0.36; bc.filter = `blur(${(r0 * 0.12).toFixed(1)}px)`; bc.beginPath(); topPath(bc); bc.stroke(); bc.restore();
    bc.restore();
    bc.strokeStyle = col(PV3H_INK, 0.6); bc.lineWidth = Math.max(1.6, r0 * 0.1); bc.beginPath(); topPath(bc); bc.stroke();
    bc.globalCompositeOperation = 'destination-in';
    bc.fillStyle = lg(bc, 0, ty + r0 * 0.5, 0, by - r0 * 0.9, [[0, '#000'], [1, 'rgba(0,0,0,0)']]); bc.fillRect(bx0, by0, bw, bh);
    bc.fillStyle = lg(bc, cx - span * 0.62, 0, cx + span * 0.62, 0, [[0, 'rgba(0,0,0,0)'], [0.24, '#000'], [0.76, '#000'], [1, 'rgba(0,0,0,0)']]); bc.fillRect(bx0, by0, bw, bh);
    bc.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.globalAlpha = clamp(k * 1.5); ctx.drawImage(Bf, 0, 0, bw, bh, bx0, by0, bw, bh); ctx.restore();
    // a few broad soft folds pulled out across the cloth toward the fist
    for (let i = 0; i < 6; i++) { const side = i % 2 ? 1 : -1, a = side > 0 ? -0.15 + 0.5 * rr() : Math.PI + 0.15 - 0.5 * rr(), Lf = (4 + rr() * 4) * r0 * k, sx = cx + side * span * (0.42 + 0.1 * rr()), sy = by - r0 * (1.0 + rr()), ex = sx + Math.cos(a) * Lf, ey = sy + Math.sin(a) * Lf * 0.45, bx = (sx + ex) / 2, bym = (sy + ey) / 2 + (rr() - 0.3) * r0;
        ctx.strokeStyle = lg(ctx, sx, sy, ex, ey, [[0, col(cdk, 0.22 * k)], [1, col(cdk, 0)]]); ctx.lineWidth = r0 * (0.7 + 0.4 * rr()); ctx.filter = `blur(${(r0 * 0.25).toFixed(1)}px)`; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(bx, bym, ex, ey); ctx.stroke();
        ctx.filter = 'none'; }
    ctx.restore();
}

// ---------------------------------------------------------------- the three poses, drawn the way W7 and C1 use them
// (the forearms and sleeves included). Returns { V, F, Sd }.
// V3 round 4: where pv3R3Friend puts the wristband (same formula), for the 12.923 match cut: { x, y, w, a }
function pv3BandAt(V, F, o = {}) {
    const E = o.elbow || PW_R3_TUNE.eF || [44, 5, 12], Wr = V.P(F.PL.m([-0.4, 0, -0.1])), Ep = V.P(E);
    return { x: lerp(Wr[0], Ep[0], 0.08), y: lerp(Wr[1], Ep[1], 0.08), w: 5.6 * Wr[3], a: Math.atan2(Wr[1] - Ep[1], Wr[0] - Ep[0]) };
}
// the wristband alone, redrawn over a desaturated frame (same arguments as in pv3R3Friend)
function pv3BandRedraw(ctx, V, F, t, o = {}) { const B = pv3BandAt(V, F, o); pwWristband(ctx, B.x, B.y, B.w, B.a, { t, dust: 0.4, knot: -0.2, len: 0.5 }); return B; }
function pv3R3Friend(ctx, V, F, t, o = {}) {
    const E = o.elbow || PW_R3_TUNE.eF || [44, 5, 12], S = o.skin || pwDusted(PW_SKIN_FRIEND, 0.35);
    pwH3Shadow(ctx, V, pwH3Caps(F.PL, F.H), { k: o.shadowK ?? 1, lx: 0.5, lz: -0.6 });
    const parts = pv3HandDraw(ctx, V, F, Object.assign({ skin: S, forearm: { elbow: E, len: 0.66, r0: 2.55, r1: 3.5 }, rim: '#ffd6a8' }, o.h || {}));
    // the rolled sleeve over the forearm, then the faded red wristband just above the wrist
    const Wr = V.P(F.PL.m([-0.4, 0, -0.1])), Ep = V.P(E), M_ = [lerp(Wr[0], Ep[0], 0.62), lerp(Wr[1], Ep[1], 0.62)], km = lerp(Wr[3], Ep[3], 0.62), a = Math.atan2(Wr[1] - Ep[1], Wr[0] - Ep[0]);
    pwSleeve(ctx, PW_FRIEND.sleeve, M_[0], M_[1], 4.1 * km, Ep[0], Ep[1], 4.6 * Ep[3], -1, { roll: true, seed: 23, dust: 0.7 });
    const bw = lerp(Wr[0], Ep[0], 0.08), bh = lerp(Wr[1], Ep[1], 0.08); pwWristband(ctx, bw, bh, 5.6 * Wr[3], a, { t, dust: 0.4, knot: -0.2, len: 0.5 });
    return parts;
}
function pv3R3Soldier(ctx, V, Sd, t, o = {}) {
    const E = o.elbow || PW_R3_TUNE.eS || [-44, 6, 14];
    pwH3Shadow(ctx, V, pwH3Caps(Sd.PL, Sd.H), { k: o.shadowK ?? 1, lx: 0.5, lz: -0.6 });
    const parts = pv3HandDraw(ctx, V, Sd, Object.assign({ skin: o.skin || pwDusted(PT_SKIN, 0.1), forearm: { elbow: E, len: 0.3, r0: 2.6, r1: 3.1 }, tendons: o.tendons || 0, vein: o.vein ?? 0.6 }, o.h || {}));
    const Wr = V.P(Sd.PL.m([-0.4, 0, -0.1])), Ep = V.P(E), ux = Ep[0] - Wr[0], uy = Ep[1] - Wr[1], L = Math.hypot(ux, uy) || 1, cx = Wr[0] + ux / L * 0.9 * Wr[3], cy = Wr[1] + uy / L * 0.9 * Wr[3];
    pwSleeve(ctx, o.sleeve || PW_SOLDIER.sleeve, cx, cy, 3.3 * Wr[3], Ep[0], Ep[1], 4.4 * Ep[3], 1, { cuff: true, seed: 29, dust: o.dust ?? 0.6 });
    return parts;
}

// model sheet: #hands3:{"pose":"soldier"|"friend"|"father","z":2}
PT_LAB.hands3 = (ctx, t, a) => {
    for (const k in PW_R3_TUNE) delete PW_R3_TUNE[k]; Object.assign(PW_R3_TUNE, a.tune || {});
    const pose = a.pose || 'all', z = a.z || 1;
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, a.bg0 || '#cdb594'], [1, a.bg1 || '#8c7454']]); ctx.fillRect(0, 0, W, H);
    const V = azbView(pwR3Cam()), F = pwR3Friend(V, t, {}), us = a.u ?? 1;
    ctx.save(); if (z !== 1) { const c = a.c || [540, 1060]; ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-c[0], -c[1]); }
    if (pose === 'friend' || pose === 'all') pv3R3Friend(ctx, V, F, t);
    if (pose === 'soldier' || pose === 'all') { const Sd = pwR3Soldier(V, t, { goal: F.tip, u: us, tremor: 0, gap0: 15, gap: 2.6 }); pv3R3Soldier(ctx, V, Sd, t); }
    if (pose === 'father') { const Sd = pwR3Soldier(V, t, { goal: F.tip, u: 1, tremor: 0, claw: 1, gap0: 3.2, gap: 5.2 }); pv3R3Soldier(ctx, V, Sd, t, { skin: PT_SKIN, sleeve: PT_DAD.sleeve, dust: 0, tendons: 1, shadowK: 0.45 }); pv3ClothBunch(ctx, V, Sd, { k: 1, warm: 0.6 }); }
    ctx.restore();
};
