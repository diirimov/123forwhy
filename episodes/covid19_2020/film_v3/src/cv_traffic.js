// ============================================================================
// COVID-19 · vehicles as small projected solids in the street's camera (cvP), so a car reads correctly from any
// angle: front, back, side or three-quarter. Flat-shaded faces (lit by the street's sun), glass with sky reflections,
// wheels that turn with the distance driven, head- and tail-lights, the bus with passengers, the ambulance with its
// strobes. No brands, no national markings.
//   cvCar(ctx, C, M, o)   o: { X, Z, ax: 'z'|'x', dir: +1|-1 (front toward +axis), col, kind: 'car'|'hatch'|'taxi'|'bus'|'amb', t, dist }
// ============================================================================
'use strict';
// map a local point (u across, v up, w along the heading) to world for a vehicle at (X, Z)
function cvVW(o, u, v, w) { const d = o.dir ?? 1; return o.ax === 'x' ? [o.X + w * d, v, o.Z - u * d] : [o.X + u * d, v, o.Z + w * d]; }
function cvFacePts(C, o, P) { return P.map(([u, v, w]) => cvP(C, ...cvVW(o, u, v, w))); }
function cvVisible(C, o, P) {   // a face (counter-clockwise seen from outside) faces the lens?
    const A = cvVW(o, ...P[0]), B = cvVW(o, ...P[1]), D = cvVW(o, ...P[2]);
    const e1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], e2 = [D[0] - A[0], D[1] - A[1], D[2] - A[2]];
    const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const cam = [C.X, C.Y, 0], v = [cam[0] - A[0], cam[1] - A[1], cam[2] - A[2]];
    return { vis: n[0] * v[0] + n[1] * v[1] + n[2] * v[2] > 0, n };
}
function cvPoly(ctx, pts) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }
// shade a face colour by its normal (sun from the upper left and behind, the street's ambient from above)
function cvShadeN(c, n, M, k = 1) { const L = Math.hypot(...n) || 1, nx = n[0] / L, ny = n[1] / L, nz = n[2] / L;
    const sun = clamp(-nx * 0.55 + ny * 0.6 + nz * 0.35), amb = 0.55 + 0.25 * ny;
    return col(mix(mix(c, '#000000', (1 - amb) * 0.8 * k), M.sun, sun * 0.18 * (M.lit ?? 1))); }
// a box-ish solid given 8 corners in local coords [u,v,w]: 0-3 bottom ring, 4-7 top ring (same order)
function cvBox(ctx, C, o, Vt, c, M, glass = null) {
    const F = [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]], out = [];
    for (let i = 0; i < 6; i++) { const f = F[i]; const P = f.map(i => Vt[i]), { vis, n } = cvVisible(C, o, P); if (!vis) continue;
        const pts = cvFacePts(C, o, P); cvPoly(ctx, pts); ctx.fillStyle = glass && glass(f, n) || cvShadeN(c, n, M); ctx.fill(); out.push({ f, P, pts, n, i }); }
    return out;
}
function cvRing(u0, u1, v, w0, w1) { return [[u0, v, w0], [u1, v, w0], [u1, v, w1], [u0, v, w1]]; }
function cvCar(ctx, C, M, o) {
    const k = o.kind || 'car', t = o.t || 0, dist = o.dist || 0;
    const D = { car: { L: 4.5, Wd: 1.82, h0: 0.32, h1: 0.88, h2: 1.44, cw0: -1.05, cw1: 0.95, ct0: -0.62, ct1: 0.35, ci: 0.14 },
                hatch: { L: 4.0, Wd: 1.76, h0: 0.32, h1: 0.9, h2: 1.5, cw0: -1.9, cw1: 0.75, ct0: -1.75, ct1: 0.1, ci: 0.12 },
                taxi: { L: 4.6, Wd: 1.84, h0: 0.32, h1: 0.9, h2: 1.46, cw0: -1.1, cw1: 1.0, ct0: -0.65, ct1: 0.38, ci: 0.14 },
                bus: { L: 12, Wd: 2.55, h0: 0.36, h1: 3.1, h2: 3.1 }, amb: { L: 6.6, Wd: 2.2, h0: 0.38, h1: 2.85, h2: 2.85 } }[k];
    const hw = D.Wd / 2, hl = D.L / 2, c = o.col || '#c84a3a';
    // the shadow under the vehicle
    { const pts = [cvVW(o, -hw - 0.15, 0, -hl - 0.1), cvVW(o, hw + 0.15, 0, -hl - 0.1), cvVW(o, hw + 0.15, 0, hl + 0.1), cvVW(o, -hw - 0.15, 0, hl + 0.1)].map(p => cvP(C, ...p));
      ctx.save(); ctx.filter = `blur(${Math.max(1, C.f * 0.12 / o.Z)}px)`; cvPoly(ctx, pts); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill(); ctx.restore(); }
    // wheels on the visible side (drawn first: the body's lower edge covers their tops)
    const wheels = k === 'bus' ? [-4.1, 3.3] : k === 'amb' ? [-2.0, 2.2] : [-hl + 0.85, hl - 0.85], R = k === 'bus' || k === 'amb' ? 0.48 : 0.34;
    for (const sd of [-1, 1]) for (const w of wheels) { const u = sd * (hw - 0.1); const cen = cvVW(o, u, R, w), nrm = o.ax === 'x' ? [0, 0, -sd * (o.dir ?? 1)] : [sd * (o.dir ?? 1), 0, 0];
        const camv = [C.X - cen[0], C.Y - cen[1], -cen[2]]; if (nrm[0] * camv[0] + nrm[2] * camv[2] < 0) continue;
        const p = cvP(C, ...cen), pa = cvP(C, ...cvVW(o, u, R, w + R)), pb = cvP(C, ...cvVW(o, u, R * 2, w));
        ctx.save(); ctx.transform(pa[0] - p[0], pa[1] - p[1], pb[0] - p[0], pb[1] - p[1], p[0], p[1]);
        ctx.fillStyle = '#141416'; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.fillStyle = '#6a6e74'; ctx.beginPath(); ctx.arc(0, 0, 0.62, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#2a2c30'; ctx.lineWidth = 0.09; const rot = dist / R; for (let q = 0; q < 5; q++) { const a = rot + q / 5 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 0.15, Math.sin(a) * 0.15); ctx.lineTo(Math.cos(a) * 0.58, Math.sin(a) * 0.58); ctx.stroke(); }
        ctx.fillStyle = '#3a3c40'; ctx.beginPath(); ctx.arc(0, 0, 0.16, 0, TAU); ctx.fill(); ctx.restore(); }
    if (k === 'bus' || k === 'amb') return cvBigVehicle(ctx, C, M, o, D, c, k, t);
    // the lower body (a box with a tapered nose), then the cabin (a frustum) with glass on every face
    const body = [...cvRing(-hw, hw, D.h0, -hl, hl), ...cvRing(-hw + 0.04, hw - 0.04, D.h1, -hl + 0.18, hl - 0.3)];
    const faces = cvBox(ctx, C, o, body, c, M);
    const cab = [...cvRing(-hw + D.ci, hw - D.ci, D.h1, D.cw0, D.cw1), ...cvRing(-hw + D.ci + 0.16, hw - D.ci - 0.16, D.h2, D.ct0, D.ct1)];
    const sky = M.sky, gl = (f, n) => { const up = n[1] / (Math.hypot(...n) || 1); return col(mix(mix('#1a2028', sky[1], 0.25 + 0.4 * clamp(up)), '#000000', M.lamps ? 0.4 : 0)); };
    const cf = cvBox(ctx, C, o, cab, c, M, (f, n) => (f[0] === 4 ? null : gl(f, n)));   // the roof keeps the paint
    // pillars: the roof edge and B-pillars as paint strokes over the glass
    ctx.strokeStyle = cvShadeN(c, [0, 1, 0], M); ctx.lineWidth = Math.max(1, C.f * 0.07 / o.Z);
    for (const sd of [-1, 1]) { const a = cvP(C, ...cvVW(o, sd * (hw - D.ci - 0.08), D.h1, (D.cw0 + D.cw1) / 2 - 0.1)), b = cvP(C, ...cvVW(o, sd * (hw - D.ci - 0.16), D.h2, (D.ct0 + D.ct1) / 2 - 0.1)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    // glints along the glass
    for (const F_ of cf) { if (F_.f[0] === 4) continue; ctx.save(); cvPoly(ctx, F_.pts); ctx.clip(); const p = F_.pts; ctx.strokeStyle = col('#ffffff', 0.14); ctx.lineWidth = Math.max(1, C.f * 0.16 / o.Z); ctx.beginPath(); ctx.moveTo(lerp(p[0][0], p[1][0], 0.2), lerp(p[0][1], p[1][1], 0.2)); ctx.lineTo(lerp(p[3][0], p[2][0], 0.55), lerp(p[3][1], p[2][1], 0.55)); ctx.stroke(); ctx.restore(); }
    // lights, grille and plate on the visible end
    for (const end of [1, -1]) { const w = end * (hl - (end > 0 ? 0.3 : 0)) + end * 0.0, nrm = cvVisible(C, o, end > 0 ? [[-hw, D.h0, hl], [hw, D.h0, hl], [hw, D.h1, hl - 0.3]] : [[hw, D.h0, -hl], [-hw, D.h0, -hl], [-hw, D.h1, -hl + 0.18]]); if (!nrm.vis) continue;
        const wE = end > 0 ? hl - 0.02 : -hl - 0.02, front = end > 0, lc = front ? (M.lamps ? '#fff8e0' : '#f2f0e8') : '#e8342a';
        for (const sd of [-1, 1]) { const a = cvP(C, ...cvVW(o, sd * (hw - 0.42), D.h1 - 0.14, wE)), b = cvP(C, ...cvVW(o, sd * (hw - 0.1), D.h1 - 0.28, wE)); ctx.fillStyle = lc; ctx.fillRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]) + 1);
            if (M.lamps || o.lightsOn) glow(ctx, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, C.f * (front ? 1.6 : 0.8) / o.Z, front ? '#fff2d0' : '#ff3a2a', front ? 0.55 : 0.4); }
        const pa = cvP(C, ...cvVW(o, -0.26, 0.62, wE)), pb = cvP(C, ...cvVW(o, 0.26, 0.48, wE)); ctx.fillStyle = '#e8e8e0'; ctx.fillRect(Math.min(pa[0], pb[0]), pa[1], Math.abs(pb[0] - pa[0]), pb[1] - pa[1]);
        if (front) { const ga = cvP(C, ...cvVW(o, -0.5, D.h1 - 0.3, wE)), gb = cvP(C, ...cvVW(o, 0.5, D.h1 - 0.44, wE)); ctx.fillStyle = '#1a1c20'; ctx.fillRect(Math.min(ga[0], gb[0]), ga[1], Math.abs(gb[0] - ga[0]), gb[1] - ga[1]); }
        const ba = cvP(C, ...cvVW(o, -hw, D.h0 + 0.16, wE)), bb = cvP(C, ...cvVW(o, hw, D.h0, wE)); ctx.fillStyle = col('#1a1c20', 0.75); ctx.fillRect(Math.min(ba[0], bb[0]), ba[1], Math.abs(bb[0] - ba[0]), bb[1] - ba[1]); }
    if (k === 'taxi') { const a = cvP(C, ...cvVW(o, -0.3, D.h2 + 0.2, (D.ct0 + D.ct1) / 2)), b = cvP(C, ...cvVW(o, 0.3, D.h2, (D.ct0 + D.ct1) / 2)); ctx.fillStyle = '#f6f0d8'; ctx.fillRect(Math.min(a[0], b[0]), a[1], Math.abs(b[0] - a[0]), b[1] - a[1]); }
}
function cvBigVehicle(ctx, C, M, o, D, c, k, t) {
    const hw = D.Wd / 2, hl = D.L / 2, amb = k === 'amb';
    if (amb) {   // a box ambulance: a cab at the front, the tall white box behind; red band, blue star of life, strobes
        const cab = [...cvRing(-hw, hw, D.h0, hl - 1.9, hl), ...cvRing(-hw + 0.06, hw - 0.06, 2.1, hl - 1.9, hl - 0.75)];
        const box = [...cvRing(-hw - 0.05, hw + 0.05, D.h0 + 0.1, -hl, hl - 1.85), ...cvRing(-hw - 0.05, hw + 0.05, D.h1, -hl, hl - 1.85)];
        const boxF = cvBox(ctx, C, o, box, '#eef0ee', M); const cabF = cvBox(ctx, C, o, cab, '#eef0ee', M);
        // the cab windows (windscreen and side window)
        for (const F_ of cabF) { if (F_.i < 2) continue; ctx.save(); cvPoly(ctx, F_.pts); ctx.clip();
            const p = F_.pts, mid = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; const q0 = mid(p[0], p[1], 0.5), q1 = mid(p[3], p[2], 0.5);
            const at = (u, v) => [lerp(lerp(p[0][0], p[3][0], u), lerp(p[1][0], p[2][0], u), v), lerp(lerp(p[0][1], p[3][1], u), lerp(p[1][1], p[2][1], u), v)];
            ctx.fillStyle = col(mix('#1a2430', M.sky[1], 0.25)); ctx.beginPath(); ctx.moveTo(...at(0.08, 0.55)); ctx.lineTo(...at(0.92, 0.55)); ctx.lineTo(...at(0.88, 0.95)); ctx.lineTo(...at(0.12, 0.95)); ctx.closePath(); ctx.fill(); ctx.restore(); }
        // the red band and the word on the box sides; a blue star on the box
        for (const F_ of boxF) { if (F_.i < 2) continue; const p = F_.pts; ctx.save(); cvPoly(ctx, p); ctx.clip();
            const at = (u, v) => [lerp(lerp(p[0][0], p[3][0], u), lerp(p[1][0], p[2][0], u), v), lerp(lerp(p[0][1], p[3][1], u), lerp(p[1][1], p[2][1], u), v)];
            const band = (v0, v1, c_) => { ctx.fillStyle = c_; ctx.beginPath(); ctx.moveTo(...at(0, v0)); ctx.lineTo(...at(1, v0)); ctx.lineTo(...at(1, v1)); ctx.lineTo(...at(0, v1)); ctx.closePath(); ctx.fill(); };
            band(0.14, 0.26, '#c8241e'); band(0.27, 0.31, '#1e4aa8');
            const side = Math.abs(F_.n[1]) < 0.1 && (o.ax === 'x' ? Math.abs(F_.n[2]) > Math.abs(F_.n[0]) : Math.abs(F_.n[0]) > Math.abs(F_.n[2]));
            if (side) { const a = at(0.08, 0.5), b = at(0.92, 0.5), rev = b[0] < a[0];
                ctx.save(); ctx.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) + (rev ? Math.PI : 0)); const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
                ctx.font = `900 ${len * 0.12}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#c8241e'; ctx.fillText('AMBULANCE', 0, 0); ctx.restore();
                const s0 = at(0.2, 0.72), sz = len * 0.07; ctx.save(); ctx.translate(...s0); ctx.fillStyle = '#1e4aa8'; for (let q = 0; q < 3; q++) { ctx.rotate(Math.PI / 3); ctx.fillRect(-sz * 0.16, -sz * 0.5, sz * 0.32, sz); } ctx.fillStyle = '#ffffff'; ctx.fillRect(-sz * 0.03, -sz * 0.32, sz * 0.06, sz * 0.64); ctx.restore(); }
            else { const s0 = at(0.5, 0.62), sz = Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]) * 0.2; ctx.save(); ctx.translate(...s0); ctx.fillStyle = '#1e4aa8'; for (let q = 0; q < 3; q++) { ctx.rotate(Math.PI / 3); ctx.fillRect(-sz * 0.16, -sz * 0.5, sz * 0.32, sz); } ctx.restore(); }
            ctx.restore(); }
        // the strobes: a bar on the cab roof and lamps at the box's top corners, alternating red / blue on the 16ths
        const ph = Math.floor(t / (BM.s16 || 0.1136)) % 2, lamps = [[-0.6, 2.18, hl - 1.3, ph ? '#ff2a20' : '#2a5aff'], [0.6, 2.18, hl - 1.3, ph ? '#2a5aff' : '#ff2a20'], [-hw, D.h1 + 0.05, hl - 1.85, ph ? '#ff2a20' : '#5a2020'], [hw, D.h1 + 0.05, hl - 1.85, ph ? '#2020a0' : '#2a5aff'], [-hw, D.h1 + 0.05, -hl, ph ? '#5a2020' : '#ff2a20'], [hw, D.h1 + 0.05, -hl, ph ? '#2a5aff' : '#2020a0']];
        const out = [];
        for (const [u, v, w, cc] of lamps) { const p = cvP(C, ...cvVW(o, u, v, w)), s = C.f / o.Z; ctx.fillStyle = cc; ctx.beginPath(); ctx.roundRect(p[0] - s * 0.22, p[1] - s * 0.12, s * 0.44, s * 0.14, s * 0.04); ctx.fill();
            const bright = cc === '#ff2a20' || cc === '#2a5aff'; if (bright) { glow(ctx, p[0], p[1], s * 3.2, cc, 0.55); out.push({ x: p[0], y: p[1], c: cc, s }); } }
        for (const end of [1]) { const wE = hl + 0.01; for (const sd of [-1, 1]) { const a = cvP(C, ...cvVW(o, sd * (hw - 0.4), 0.85, wE)); if (M.lamps || o.lightsOn) glow(ctx, a[0], a[1], C.f * 1.8 / o.Z, '#fff2d0', 0.5); } }
        return out;
    }
    // the city bus: a tall box with a band of windows (passengers' heads in them), a destination display, doors
    const body = [...cvRing(-hw, hw, D.h0, -hl, hl), ...cvRing(-hw, hw, D.h1, -hl, hl)];
    const F = cvBox(ctx, C, o, body, c, M);
    for (const F_ of F) { if (F_.i < 2) continue; const p = F_.pts; ctx.save(); cvPoly(ctx, p); ctx.clip();
        const at = (u, v) => [lerp(lerp(p[0][0], p[3][0], u), lerp(p[1][0], p[2][0], u), v), lerp(lerp(p[0][1], p[3][1], u), lerp(p[1][1], p[2][1], u), v)];
        const quad = (u0, u1, v0, v1, f_) => { ctx.beginPath(); ctx.moveTo(...at(u0, v0)); ctx.lineTo(...at(u1, v0)); ctx.lineTo(...at(u1, v1)); ctx.lineTo(...at(u0, v1)); ctx.closePath(); ctx.fillStyle = f_; ctx.fill(); };
        const side = Math.abs(F_.n[1]) < 0.1 && (o.ax === 'x' ? Math.abs(F_.n[2]) > Math.abs(F_.n[0]) : Math.abs(F_.n[0]) > Math.abs(F_.n[2]));
        quad(0, 1, 0.0, 0.08, col('#1a1c20', 0.8));
        if (side) { const gls = col(mix('#1a2430', M.sky[1], 0.3)); quad(0.02, 0.98, 0.48, 0.86, gls);
            const r = rngFrom((o.seed || 1) * 7); for (let q = 0; q < 14; q++) { const u = 0.06 + q * 0.065; if (r() < 0.25) continue; const hc = ['#2a1c12', '#4a2c18', '#1a120c', '#8a6240'][Math.floor(r() * 4)], sk = ['#e6bf9a', '#c48a62', '#8a5a3c', '#f0caa8'][Math.floor(r() * 4)];
                const hp = at(u, 0.66 + r() * 0.04), hs = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) * 0.018; ctx.fillStyle = sk; ellipse(ctx, hp[0], hp[1], hs, hs * 1.2); ctx.fill(); ctx.fillStyle = hc; ellipse(ctx, hp[0], hp[1] - hs * 0.5, hs * 1.05, hs * 0.75); ctx.fill(); ctx.fillStyle = col(['#3a4a66', '#c84a3a', '#e8e2d6', '#5a6a3a'][Math.floor(r() * 4)]); ctx.fillRect(hp[0] - hs * 1.4, hp[1] + hs * 1.1, hs * 2.8, hs * 2.5); }
            for (let q = 1; q < 7; q++) quad(q / 7 - 0.006, q / 7 + 0.006, 0.48, 0.86, cvShadeN(c, F_.n, M));
            ctx.fillStyle = col('#ffffff', 0.12); ctx.beginPath(); ctx.moveTo(...at(0.1, 0.86)); ctx.lineTo(...at(0.3, 0.86)); ctx.lineTo(...at(0.22, 0.48)); ctx.lineTo(...at(0.02, 0.48)); ctx.closePath(); ctx.fill();
            quad(0.05, 0.13, 0.1, 0.82, col(mix('#1a2430', M.sky[1], 0.2)));   // a door
            quad(0.0, 1.0, 0.36, 0.42, '#f2c84a'); }
        else { const front = (F_.n[0] * (o.ax === 'x' ? (o.dir ?? 1) : 0) + F_.n[2] * (o.ax === 'x' ? 0 : (o.dir ?? 1))) > 0;
            quad(0.06, 0.94, 0.38, 0.86, col(mix('#1a2430', M.sky[1], 0.3)));
            if (front) { quad(0.12, 0.88, 0.88, 0.97, '#141416'); const a = at(0.5, 0.925); ctx.fillStyle = '#ffb030'; ctx.font = `800 ${Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]) * 0.07}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('12  CITY CENTRE', a[0], a[1]); }
            for (const u of [0.12, 0.88]) { const a = at(u, 0.16); ctx.fillStyle = front ? '#f6f2e4' : '#e8342a'; ellipse(ctx, a[0], a[1], C.f * 0.12 / o.Z, C.f * 0.08 / o.Z); ctx.fill(); } }
        ctx.restore(); }
    return [];
}
