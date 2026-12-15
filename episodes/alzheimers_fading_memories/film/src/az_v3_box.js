// ============================================================================
// ALZHEIMER'S V3 · the music box mechanism, rebuilt (loaded only by film_v3.html, after az_box.js: it replaces
// azMusicBox2, azbLid and azbKey; film_final.html keeps the V2 box).
//
// What changed, and why:
//  · OCCLUSION. Everything that rises through the well (the turntable, its column, the porcelain couple) is drawn in
//    two passes split at the tray plane y = yTray. Seen from above the tray, any point above that plane is nearer the
//    camera than any point below it on the same ray, so: pass 1 draws the whole mechanism clipped to the well's
//    opening (only what is below the tray can be seen there), then the brass bezel of the opening, then pass 2 draws
//    each part clipped to the exact screen hull of its piece ABOVE the plane (a prim crossing the plane is cut along
//    the plane, not along a screen strip). No figure is ever sliced by the opening again.
//  · SUPPORT. The disc stands on a solid turned brass column (a fluted capital under the disc, a sleeve and a boss in
//    the well); the disc throws a soft shadow on the velvet as it rises, so it reads as carried, never floating.
//  · MIRROR. The lid's mirror shows a true reflection: the scene drawn through a reflected view (every point mirrored
//    in the glass's plane): the room in front of the box with its lamp, the table, the inside of the box, the
//    turntable, column and dancers, with correct occlusion (the same two-pass rule).
//  · KEY. A real butterfly winding key: the flat bow lies in a plane that CONTAINS the shaft (as on every wind-up
//    key), so fingers can pinch its faces and turn it by turning the wrist. Shot hooks draw a hand on either side of
//    the bow (the finger behind it before the bow, the thumb in front after it).
// ============================================================================
'use strict';
const AZB3 = { ks: 1.6, kr: 0.2, bowT: 0.22, colR: 0.7, lidA: 1.56, bs: 1.15 };
// the lid opens to an upright 89 deg (held by its brass stay), so the mirror looks down into the box and shows the
// dancers whole; the V2 shots ask for 1.82 (104 deg): their angles above 1.2 are remapped smoothly onto the new range
function azb3LidMap(th) { return th <= 1.2 ? th : 1.2 + (th - 1.2) * (AZB3.lidA - 1.2) / (1.82 - 1.2); }
// ---------------------------------------------------------------- the part of a prim above (or below) a level plane
function azb3Ext(p) {
    if (p.k === 'sph') { const ry = p.r * (p.sy || 1); return [p.c[1] - ry, p.c[1] + ry]; }
    const u = azbNorm(azbSub(p.b, p.a)), s = Math.sqrt(Math.max(0, 1 - u[1] * u[1])), w = p.wave || 0;
    return [Math.min(p.a[1] - p.ra * s, p.b[1] - p.rb * s) - w, Math.max(p.a[1] + p.ra * s, p.b[1] + p.rb * s) + w];
}
// sample points of the solid, then keep the piece on one side of y = yC (adding the points where edges cross it)
function azb3PartPts(p, yC, above) {
    const keep = y => above ? y >= yC : y <= yC, out = [];
    const cut = (a, b) => { if (keep(a[1]) && keep(b[1])) return; if (!keep(a[1]) && !keep(b[1])) return; const t = (yC - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * t, yC, a[2] + (b[2] - a[2]) * t]); };
    if (p.k === 'sph') {
        const rx = p.r * (p.sx || 1), ry = p.r * (p.sy || 1), c = p.c, NL = 9, NA = 20, rows = [];
        for (let i = 0; i <= NL; i++) { const la = -Math.PI / 2 + Math.PI * i / NL, row = []; for (let j = 0; j < NA; j++) { const a = TAU * j / NA; row.push([c[0] + rx * Math.cos(la) * Math.cos(a), c[1] + ry * Math.sin(la), c[2] + rx * Math.cos(la) * Math.sin(a)]); } rows.push(row); }
        for (const row of rows) for (const q of row) if (keep(q[1])) out.push(q);
        for (let i = 0; i < NL; i++) for (let j = 0; j < NA; j++) cut(rows[i][j], rows[i + 1][j]);
    } else {
        const u = azbNorm(azbSub(p.b, p.a)), n = 24, w = p.wave || 0, A = azbRing(p.a, u, p.ra + w, n), Bq = azbRing(p.b, u, p.rb, n);
        for (const q of A.concat(Bq)) if (keep(q[1])) out.push(q);
        for (let i = 0; i < n; i++) { cut(A[i], Bq[i]); cut(A[i], A[(i + 1) % n]); cut(Bq[i], Bq[(i + 1) % n]); }
    }
    return out;
}
function azb3PartHull(V, p, yC, above) { const pts = azb3PartPts(p, yC, above); return pts.length < 3 ? null : azbHull(pts.map(q => { const s = V.P(q); return [s[0], s[1]]; })); }
// ---------------------------------------------------------------- the turntable: coaxial brass parts, bottom-up
function azb3Turntable(yD, phi) {
    const B = AZB, cx = B.disc[0], cz = B.disc[1], yF = B.y0 + 0.4, R = AZB3.colR, out = [];
    const C = (y0, y1, ra, rb, n, x = {}) => { if (y1 - y0 > 0.015) out.push(Object.assign({ k: 'cyl', a: [cx, y0, cz], b: [cx, y1, cz], ra, rb, m: AZB_MAT.brass, n, ink: true }, x)); };
    C(yF, yF + 0.32, 1.4, 1.2, 28);                                         // the boss on the well floor
    const ySl = Math.min(B.yTray - 1.05, yD - 1.35);                        // the fixed sleeve (inside the well)
    if (ySl > yF + 0.6) { C(yF + 0.32, ySl, 1.02, 1.02, 22); C(ySl - 0.22, ySl, 1.2, 1.2, 26); }
    const yCap = yD - 1.1;                                                   // the column slides out of the sleeve
    C(Math.max(yF + 0.32, ySl - 0.4), yCap, R, R, 20, { band: yCap - ySl > 1.2 ? [{ at: 1 - 0.35 / (yCap - Math.max(yF + 0.32, ySl - 0.4)), col: 'rgba(90,56,12,0.7)', w: 0.06 }] : null });
    C(yCap, yD - 0.86, R, R * 1.22, 22);                                    // a bead
    C(yD - 0.86, yD - 0.6, R * 1.22, R * 1.05, 22);
    C(yD - 0.6, yD - 0.3, R * 1.05, 2.0, 30);                               // the flared capital
    C(yD - 0.3, yD, 2.8, 3.02, 44);                                         // the disc's under-step
    out.push({ k: 'cyl', a: [cx, yD, cz], b: [cx, yD + B.discT, cz], ra: B.discR, rb: B.discR, m: AZB_MAT.brass, n: 48, disc: true, y: yD, phi });
    return out;
}
// the disc's engraved top: rings, an eight-petal rosette and a bead ring that turn with phi
function azb3DiscTop(ctx, V, p) {
    const B = AZB, y = p.y, phi = p.phi, c = [B.disc[0], y, B.disc[1]];
    azbDrawPrim(ctx, V, p, { ink: 'rgba(40,24,6,0.85)' });
    const top = azbRing([c[0], y + B.discT, c[2]], [0, 1, 0], B.discR, 56).map(V.P), cc = V.P([c[0], y + B.discT, c[2]]);
    ctx.save(); azbPoly(ctx, top);
    let mnx = 1e9, mxx = -1e9; for (const q of top) { mnx = Math.min(mnx, q[0]); mxx = Math.max(mxx, q[0]); }
    ctx.fillStyle = rg(ctx, cc[0] - (mxx - mnx) * 0.16, cc[1] - 4, 2, (mxx - mnx) * 0.62, [[0, '#fff2c0'], [0.35, '#d8aa4a'], [0.8, '#9a6a1e'], [1, '#5a3c0e']]); ctx.fill();
    ctx.strokeStyle = 'rgba(40,24,6,0.9)'; ctx.lineWidth = Math.max(1, V.s * 0.03); ctx.stroke(); ctx.clip();
    for (const k of [0.82, 0.6]) { const R = azbRing([c[0], y + B.discT, c[2]], [0, 1, 0], B.discR * k, 56).map(V.P); azbPoly(ctx, R); ctx.strokeStyle = 'rgba(90,56,12,0.55)'; ctx.lineWidth = Math.max(1, V.s * 0.025); ctx.stroke(); }
    for (let i = 0; i < 8; i++) { const a = phi + i / 8 * TAU, q = V.P([c[0] + Math.cos(a) * B.discR * 0.6, y + B.discT, c[2] - Math.sin(a) * B.discR * 0.6]); ctx.strokeStyle = 'rgba(110,70,16,0.5)'; ctx.lineWidth = Math.max(1, V.s * 0.022); ctx.beginPath(); ctx.moveTo(cc[0], cc[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
    ctx.restore();
    for (let i = 0; i < 32; i++) { const a = phi + i / 32 * TAU, q = V.P([c[0] + Math.cos(a) * B.discR * 0.91, y + B.discT + 0.02, c[2] - Math.sin(a) * B.discR * 0.91]), r = Math.max(0.6, q[3] * 0.13);
        ctx.fillStyle = rg(ctx, q[0] - r * 0.3, q[1] - r * 0.3, 0, r * 1.2, [[0, '#fff6d0'], [0.5, '#c8962e'], [1, '#5a3c0e']]); ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, TAU); ctx.fill(); }
}
function azb3DrawPart(ctx, V, p, o) { if (p.disc) azb3DiscTop(ctx, V, p); else azbDrawPrim(ctx, V, p, p.ink === true ? Object.assign({}, o, { ink: 'rgba(40,24,6,0.78)' }) : o); }
// ---------------------------------------------------------------- the mechanism in two passes (see the header)
function azb3Mech(ctx, V, o, yD, phi, opt = {}) {
    const B = AZB, yC = B.yTray, hc = [B.disc[0], yC, B.disc[1]];
    const tt = azb3Turntable(yD, phi), dz = o.dancers === false ? [] : azbCoupleWorld(phi, yD + B.discT);
    const depth = p => azbPrimDepth(V, p), glow = o.glow || 0, aoIn = y => 0.82 * clamp((yC + 0.15 - y) / 2.4);
    const hole = azbRing(hc, [0, 1, 0], B.holeR, 56).map(V.P);
    // pass 1: below the tray, seen through the opening only
    ctx.save(); azbPoly(ctx, hole); ctx.clip();
    for (const p of tt) if (azb3Ext(p)[0] < yC) azb3DrawPart(ctx, V, p, { ao: aoIn });
    const lo = dz.filter(p => azb3Ext(p)[0] < yC).map(p => [depth(p), p]).sort((a, b) => a[0] - b[0]);
    for (const [, p] of lo) azbDrawPrim(ctx, V, p, { glow, ao: aoIn, ink: opt.ink });
    // the well is dark at depth: a soft shade over its lower part (the rim's own shadow)
    const hcs = V.P(hc); ctx.fillStyle = rg(ctx, hcs[0], hcs[1], 0, Math.abs(hole[0][0] - hcs[0]) * 1.15, [[0, 'rgba(8,2,2,0)'], [0.7, 'rgba(8,2,2,0.12)'], [1, 'rgba(8,2,2,0.45)']]); azbPoly(ctx, hole); ctx.fill();
    ctx.restore();
    // the brass bezel of the opening (at the tray, so over what is below it, under what is above it)
    azb3Bezel(ctx, V);
    // the disc's soft shadow on the velvet (lamp from the front left), once it is up out of the well
    azb3DiscShadow(ctx, V, yD);
    // pass 2: above the tray, each piece cut exactly at the plane
    const up = [];
    tt.forEach((p, i) => { if (azb3Ext(p)[1] > yC) up.push({ p, d: -1e6 + i, tt: true }); });
    for (const p of dz) if (azb3Ext(p)[1] > yC) up.push({ p, d: depth(p) });
    up.sort((a, b) => a.d - b.d);
    for (const it of up) {
        const p = it.p, e = azb3Ext(p), cutK = e[0] < yC;
        if (cutK) { const h = azb3PartHull(V, p, yC, true); if (!h) continue; ctx.save(); azbPoly(ctx, h); ctx.clip(); }
        if (it.tt) azb3DrawPart(ctx, V, p, {}); else azbDrawPrim(ctx, V, p, { glow, ink: opt.ink });
        if (it.tt && !p.disc && cutK) {   // the column darkens where it comes up out of the dark well
            const a = V.P([B.disc[0], yC, B.disc[1]]), b = V.P([B.disc[0], yC + 0.9, B.disc[1]]);
            ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, 'rgba(10,3,2,0.7)'], [1, 'rgba(10,3,2,0)']]); ctx.fillRect(-9000, -9000, 18000, 18000);
        }
        if (cutK) ctx.restore();
    }
    if (o.onDancers) o.onDancers(ctx, V, yD, phi);
}
function azb3Bezel(ctx, V) {
    const B = AZB, y = B.yTray + 0.04, c = [B.disc[0], y, B.disc[1]], In = azbRing(c, [0, 1, 0], B.holeR, 56).map(V.P), Out = azbRing(c, [0, 1, 0], B.holeR + 0.42, 56).map(V.P);
    let mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9; for (const q of Out) { mnx = Math.min(mnx, q[0]); mxx = Math.max(mxx, q[0]); mny = Math.min(mny, q[1]); mxy = Math.max(mxy, q[1]); }
    ctx.save(); ctx.beginPath(); Out.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); In.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
    ctx.fillStyle = lg(ctx, mnx, mny, mxx, mxy, [[0, '#6a4612'], [0.3, '#e8c470'], [0.45, '#fff0b8'], [0.62, '#c99a34'], [1, '#5a3c0e']]); ctx.fill('evenodd');
    ctx.lineWidth = Math.max(1, V.s * 0.035); ctx.strokeStyle = 'rgba(40,22,6,0.9)'; ctx.stroke();
    // the inner lip: the bezel's turned-down edge, dark
    azbPoly(ctx, In); ctx.lineWidth = Math.max(1.2, V.s * 0.07); ctx.strokeStyle = 'rgba(30,14,4,0.85)'; ctx.stroke();
    ctx.restore();
}
function azb3DiscShadow(ctx, V, yD) {
    const B = AZB, h = yD - B.yTray; if (h < -0.2) return;
    const k = smooth(clamp((h + 0.2) / 1.2)), L = azbNorm(AZB_LW), off = [-L[0] / L[1] * Math.max(0, h + 0.2), -L[2] / L[1] * Math.max(0, h + 0.2)];
    const hw = B.W / 2 - B.wall, hd = B.D / 2 - B.wall, yT = B.yTray, tray = [[-hw, yT, -hd], [hw, yT, -hd], [hw, yT, hd], [-hw, yT, hd]].map(V.P);
    const hole = azbRing([B.disc[0], yT, B.disc[1]], [0, 1, 0], B.holeR + 0.42, 56).map(V.P);
    const sh = azbRing([B.disc[0] + off[0], yT, B.disc[1] + off[1]], [0, 1, 0], B.discR * 1.04, 48).map(V.P);
    ctx.save(); ctx.beginPath(); tray.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); hole.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.clip('evenodd');
    ctx.filter = `blur(${Math.max(1, V.s * (0.18 + 0.22 * Math.max(0, h)))}px)`; azbPoly(ctx, sh); ctx.fillStyle = `rgba(14,2,4,${0.42 * k})`; ctx.fill(); ctx.filter = 'none';
    ctx.restore();
}
// ---------------------------------------------------------------- the inside: the walls the camera can see, the tray, the well, the movement
function azb3Inside(ctx, V, o, t) {
    const B = AZB, hw = B.W / 2 - B.wall, hd = B.D / 2 - B.wall, yt = B.yt, yT = B.yTray;
    const vel = (dark, glow) => (x, w, h) => { x.fillStyle = x.createPattern(azbVelvet(), 'repeat'); x.fillRect(0, 0, w, h); x.fillStyle = lg(x, 0, 0, 0, h, [[0, `rgba(0,0,0,${dark * 0.5})`], [1, `rgba(0,0,0,${dark})`]]); x.fillRect(0, 0, w, h); if (glow) { x.fillStyle = rg(x, w * 0.6, h * 0.8, 0, w * 0.6, [[0, `rgba(255,160,120,${glow})`], [1, 'rgba(255,160,120,0)']]); x.fillRect(0, 0, w, h); } };
    const walls = [
        { n: [0, 0, 1], c3: [[-hw, yt, -hd], [hw, yt, -hd], [hw, yT, -hd], [-hw, yT, -hd]], w: 2 * hw, f: vel(0.35, 0.05) },
        { n: [1, 0, 0], c3: [[-hw, yt, hd], [-hw, yt, -hd], [-hw, yT, -hd], [-hw, yT, hd]], w: 2 * hd, f: vel(0.55, 0) },
        { n: [-1, 0, 0], c3: [[hw, yt, -hd], [hw, yt, hd], [hw, yT, hd], [hw, yT, -hd]], w: 2 * hd, f: vel(0.45, 0) },
        { n: [0, 0, -1], c3: [[hw, yt, hd], [-hw, yt, hd], [-hw, yT, hd], [hw, yT, hd]], w: 2 * hw, f: vel(0.4, 0.04) }];
    walls.filter(w => V.nz(w.n) > 0).map(w => [w.c3.reduce((s, p) => s + V.P(p)[2], 0), w]).sort((a, b) => a[0] - b[0]).forEach(([, w]) => azbFace(ctx, V, w.c3, w.w, B.tray, w.f, null, { lw: 1.2 }));
    const q = [[-hw, yT, -hd], [hw, yT, -hd], [hw, yT, hd], [-hw, yT, hd]].map(V.P), R = azbRing([B.disc[0], yT, B.disc[1]], [0, 1, 0], B.holeR, 56).map(V.P);
    ctx.save(); azbPoly(ctx, q); ctx.clip();
    ctx.fillStyle = ctx.createPattern(azbVelvet(), 'repeat'); ctx.fillRect(-9000, -9000, 18000, 18000);
    const bc = V.P([0, yT, -hd]); ctx.fillStyle = lg(ctx, 0, bc[1], 0, V.P([0, yT, hd])[1], [[0, 'rgba(0,0,0,0.55)'], [0.5, 'rgba(0,0,0,0.15)'], [1, 'rgba(0,0,0,0.3)']]); ctx.fillRect(-9000, -9000, 18000, 18000);
    // the well: dark, deepening toward its far wall
    azbPoly(ctx, R); const hc = V.P([B.disc[0], yT, B.disc[1]]);
    let mnx = 1e9, mxx = -1e9; for (const p of R) { mnx = Math.min(mnx, p[0]); mxx = Math.max(mxx, p[0]); }
    ctx.fillStyle = rg(ctx, hc[0], hc[1], 0, (mxx - mnx) * 0.55, [[0, '#0c0504'], [0.8, '#1a0a06'], [1, '#2e140a']]); ctx.fill();
    ctx.restore();
    azbMovement(ctx, V, o, t);
    const shut = 1 - smooth(clamp((o.lid || 0) / 0.9)); if (shut > 0.01) { const Q = [[-hw, yt, -hd], [hw, yt, -hd], [hw, yt, hd], [-hw, yt, hd]].map(V.P); azbPoly(ctx, Q); ctx.fillStyle = `rgba(6,2,2,${0.85 * shut})`; ctx.fill(); }
}
// ---------------------------------------------------------------- the box
function azMusicBox2(ctx, o) {
    const B = AZB, V = azbView(o), t = o.t || 0, th = azb3LidMap(clamp(o.lid ?? 0, 0, 1.9)), Lt = azbLidT(th), sc = V.s;
    const hw = B.W / 2, hd = B.D / 2, yt = B.yt;
    const G = { V, th }, lidOpen = th > 0.5;
    const yDisc = lerp(B.yLow, B.yHigh, smooth(o.rise ?? 0)), phi = o.phi || 0;
    const rim = (c3, fw, fh, ph) => azbFace(ctx, V, c3, fw, fh, (x, w, h) => { azbWoodFill(80 + ph * 70, 300 + ph * 40, 0.4)(x, w, h); x.fillStyle = 'rgba(255,200,150,0.10)'; x.fillRect(0, 0, w, h); x.strokeStyle = azbGoldG(x, 0, 0, w, h); x.lineWidth = Math.min(h, w) * 0.16; x.beginPath(); if (w > h) { x.moveTo(0, h / 2); x.lineTo(w, h / 2); } else { x.moveTo(w / 2, 0); x.lineTo(w / 2, h); } x.stroke(); }, [0, 1, 0], { sheen: false });
    const PT = o.parts || { back: true, dancers: true, front: true };
    if (PT.back) {
        if (o.reflect !== false) azbReflection(ctx, o, V);
        { const q = [[-hw - 0.6, 0, -hd - 0.2], [hw + 0.6, 0, -hd - 0.2], [hw + 1.2, 0, hd + 1.6], [-hw - 0.2, 0, hd + 1.6]].map(V.P);
          ctx.save(); ctx.filter = `blur(${Math.max(2, sc * 0.9)}px)`; azbPoly(ctx, q); ctx.fillStyle = 'rgba(8,4,2,0.55)'; ctx.fill(); ctx.filter = 'none'; ctx.restore();
          for (const [fx_, fz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const c = V.P([fx_ * (hw - 0.5), 0, fz * (hd - 0.5)]); ctx.fillStyle = rg(ctx, c[0], c[1], 0, sc * 1.1, [[0, 'rgba(0,0,0,0.7)'], [1, 'rgba(0,0,0,0)']]); ctx.beginPath(); ctx.ellipse(c[0], c[1], sc * 1.1, sc * 0.45, 0, 0, TAU); ctx.fill(); } }
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ({ k: 'sph', c: [a * (hw - 0.5), 0.48, b * (hd - 0.5)], r: 0.5, m: AZB_MAT.brass, sy: 0.95 })).sort((a, b) => V.P(a.c)[2] - V.P(b.c)[2]).forEach(p => azbDrawPrim(ctx, V, p, { ink: 'rgba(40,24,6,0.8)' }));
        if (lidOpen) azbLid(ctx, V, o, th, Lt, yDisc, phi);
        rim([[-hw, yt, -hd], [hw, yt, -hd], [hw - B.wall, yt, -hd + B.wall], [-hw + B.wall, yt, -hd + B.wall]], B.W, B.wall, 1);
        rim([[-hw, yt, -hd], [-hw + B.wall, yt, -hd + B.wall], [-hw + B.wall, yt, hd - B.wall], [-hw, yt, hd]], B.wall, B.D, 2);
        azb3Inside(ctx, V, o, t);
    }
    if (PT.dancers && th > 0.02) azb3Mech(ctx, V, o, yDisc, phi);
    if (!PT.front) return G;
    rim([[-hw + B.wall, yt, hd - B.wall], [hw - B.wall, yt, hd - B.wall], [hw, yt, hd], [-hw, yt, hd]], B.W, B.wall, 3);
    rim([[hw - B.wall, yt, -hd + B.wall], [hw, yt, -hd], [hw, yt, hd], [hw - B.wall, yt, hd - B.wall]], B.wall, B.D, 4);
    azbBodyFaces(ctx, V, o, false);
    // the key: with a hand on it (o.keyHand: { far(ctx, V, F), near(ctx, V, F) }) its bow is drawn after the lid, between
    // the hand's far and near parts; the lid can never hide the key (it is far below the lid on the side)
    if (!o.keyHand) azbKey(ctx, V, o.key || 0, false); else azbKey(ctx, V, o.key || 0, false, { shaftOnly: true });
    if (o.preLid) o.preLid(ctx, V, G);
    if (!lidOpen) azbLid(ctx, V, o, th, Lt, yDisc, phi);
    if (o.keyHand) azbKey(ctx, V, o.key || 0, false, { bowOnly: true, hand: o.keyHand });
    if (o.post) o.post(ctx, V, G);
    return G;
}
// ---------------------------------------------------------------- the winding key
// frame: X along the shaft (out of the box), T along the bow's wings, N the bow's normal; all turn with ang about X
function azb3KeyF(ang) { return { o: [AZB.W / 2, AZB.y0 + AZB.H * 0.42, 0.6], X: [1, 0, 0], T: [0, Math.cos(ang), -Math.sin(ang)], N: [0, Math.sin(ang), Math.cos(ang)], ang }; }
function azb3KP(F, u, v, w = 0) { return [F.o[0] + u, F.o[1] + F.T[1] * v + F.N[1] * w, F.o[2] + F.T[2] * v + F.N[2] * w]; }
// the butterfly bow's outline in (u from the bow's root, v along the wings), and two pierced holes
const AZB3_BOW = (() => {
    const K = [[0.0, -0.3], [0.3, -0.62], [0.7, -1.22], [1.18, -1.6], [1.66, -1.52], [2.0, -1.12], [2.12, -0.58], [1.98, -0.16], [1.84, 0], [1.98, 0.16], [2.12, 0.58], [2.0, 1.12], [1.66, 1.52], [1.18, 1.6], [0.7, 1.22], [0.3, 0.62], [0.0, 0.3], [-0.06, 0]];
    const out = [], n = K.length;   // closed Catmull-Rom
    for (let i = 0; i < n; i++) { const p0 = K[(i + n - 1) % n], p1 = K[i], p2 = K[(i + 1) % n], p3 = K[(i + 2) % n];
        for (let s = 0; s < 4; s++) { const t = s / 4, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } }
    const hole = sg => { const h = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, x = 0.34 * Math.cos(a), y = 0.2 * Math.sin(a), r = 0.85 * sg; h.push([1.28 + x * Math.cos(r) - y * Math.sin(r), sg * 0.98 + x * Math.sin(r) + y * Math.cos(r)]); } return h; };
    return { out, holes: [hole(1), hole(-1)] };
})();
function azbKey(ctx, V, ang, mirror, ko = {}) {
    const B = AZB, F = azb3KeyF(ang), my = p => mirror ? [p[0], -p[1], p[2]] : p, P = p => V.P(my(p)), ks = AZB3.ks, x0 = F.o[0];
    if (!ko.bowOnly) {
        // the escutcheon on the box side: a brass rosette with a raised boss
        const ros = azbRing([x0 + 0.02, F.o[1], F.o[2]], [1, 0, 0], 0.88, 32).map(P), rc = P([x0 + 0.02, F.o[1], F.o[2]]);
        let rr = 0; for (const q of ros) rr = Math.max(rr, Math.hypot(q[0] - rc[0], q[1] - rc[1]));
        ctx.save(); azbPoly(ctx, ros); ctx.fillStyle = rg(ctx, rc[0] - rr * 0.3, rc[1] - rr * 0.3, 1, rr * 1.3, [[0, '#fff0b8'], [0.5, '#c4922e'], [1, '#4e3208']]); ctx.fill(); ctx.strokeStyle = 'rgba(40,24,6,0.9)'; ctx.lineWidth = Math.max(1, V.s * 0.03); ctx.stroke();
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = P([x0 + 0.03, F.o[1] + Math.sin(a) * 0.7, F.o[2] + Math.cos(a) * 0.7]); ctx.fillStyle = 'rgba(80,50,10,0.55)'; ctx.beginPath(); ctx.arc(q[0], q[1], Math.max(0.6, q[3] * 0.07), 0, TAU); ctx.fill(); }
        ctx.restore();
        azbDrawPrim(ctx, V, { k: 'cyl', a: my([x0, F.o[1], F.o[2]]), b: my([x0 + 0.3, F.o[1], F.o[2]]), ra: 0.5, rb: 0.44, m: AZB_MAT.brass, n: 18 }, { ink: 'rgba(40,24,6,0.8)' });
        azbDrawPrim(ctx, V, { k: 'cyl', a: my([x0 + 0.25, F.o[1], F.o[2]]), b: my([x0 + ks + 0.05, F.o[1], F.o[2]]), ra: AZB3.kr, rb: AZB3.kr, m: AZB_MAT.brass, n: 12 }, { ink: 'rgba(40,24,6,0.8)' });
    }
    if (ko.shaftOnly) return F;
    if (ko.hand && ko.hand.far) ko.hand.far(ctx, V, F);
    // the collar where the bow is fixed to the shaft
    azbDrawPrim(ctx, V, { k: 'cyl', a: my([x0 + ks - 0.2, F.o[1], F.o[2]]), b: my([x0 + ks + 0.18, F.o[1], F.o[2]]), ra: 0.34, rb: 0.34, m: AZB_MAT.brass, n: 16, band: [{ at: 0.5, col: 'rgba(90,56,12,0.7)', w: 0.08 }] }, { ink: 'rgba(40,24,6,0.85)' });
    // the bow: a brass plate 2.2 mm thick: far face, its edge, then the near face with the pierced holes
    const sv = V.nz(mirror ? [F.N[0], -F.N[1], F.N[2]] : F.N) >= 0 ? 1 : -1, hT = AZB3.bowT / 2;
    const bs = AZB3.bs, face = (w, pts) => pts.map(([u, v]) => P(azb3KP(F, ks + u * bs, v * bs, w)));
    const back = face(-sv * hT, AZB3_BOW.out), front = face(sv * hT, AZB3_BOW.out);
    ctx.save(); ctx.lineJoin = 'round';
    ctx.fillStyle = '#4e3208'; azbPoly(ctx, back); ctx.fill();
    for (let i = 0; i < back.length; i++) { const j = (i + 1) % back.length; ctx.beginPath(); ctx.moveTo(back[i][0], back[i][1]); ctx.lineTo(back[j][0], back[j][1]); ctx.lineTo(front[j][0], front[j][1]); ctx.lineTo(front[i][0], front[i][1]); ctx.closePath(); ctx.fillStyle = '#7a5418'; ctx.fill(); ctx.strokeStyle = '#7a5418'; ctx.lineWidth = 0.8; ctx.stroke(); }
    let mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9; for (const q of front) { mnx = Math.min(mnx, q[0]); mxx = Math.max(mxx, q[0]); mny = Math.min(mny, q[1]); mxy = Math.max(mxy, q[1]); }
    const holes = AZB3_BOW.holes.map(h => face(sv * hT, h));
    ctx.beginPath(); front.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); for (const h of holes) { h.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); }
    const tilt = Math.abs(V.nz(F.N));   // the face catches the lamp as it turns
    ctx.fillStyle = lg(ctx, mnx, mny, mxx, mxy, [[0, '#5e3f10'], [0.3, '#b98a2c'], [clamp(0.36 + 0.3 * Math.sin(ang * 2 + 0.6), 0.32, 0.7), tilt > 0.25 ? '#fff0b4' : '#e0b85c'], [0.78, '#d4a23a'], [1, '#6a4612']]); ctx.fill('evenodd');
    ctx.strokeStyle = 'rgba(40,24,6,0.9)'; ctx.lineWidth = Math.max(1, V.s * 0.03); ctx.stroke();
    // an engraved line inset along the wings
    if (tilt > 0.2) { const ins = face(sv * hT, AZB3_BOW.out.map(([u, v]) => [0.12 + (u - 0.12) * 0.86, v * 0.84])); azbPoly(ctx, ins); ctx.strokeStyle = `rgba(110,70,14,${0.45 * tilt})`; ctx.lineWidth = Math.max(0.8, V.s * 0.02); ctx.stroke(); }
    ctx.restore();
    if (ko.hand && ko.hand.near) ko.hand.near(ctx, V, F);
    return F;
}
// ---------------------------------------------------------------- the lid, with the reflecting mirror
function azbLid(ctx, V, o, th, Lt, yDisc, phi) {
    const B = AZB, hw = B.W / 2 + B.ov, hd = B.D / 2 + B.ov, yt = B.yt, T = B.lidT, zf = hd, zb = -hd;
    const P = p => Lt(p), N = n => azbLidN(th, n), faces = [];
    faces.push({ n: N([0, 1, 0]), c3: [[-hw, yt + T, zb], [hw, yt + T, zb], [hw, yt + T, zf], [-hw, yt + T, zf]].map(P), fw: 2 * hw, fh: 2 * hd, fill: (x, w, h) => { azbWoodFill(260, 90)(x, w, h); azbString(x, w, h, 40); azbString(x, w, h, 70, 3); azbMedallion(x, w / 2, h / 2, w * 0.2, h * 0.27, 5); } });
    faces.push({ n: N([0, 0, 1]), c3: [[-hw, yt + T, zf], [hw, yt + T, zf], [hw, yt, zf], [-hw, yt, zf]].map(P), fw: 2 * hw, fh: T, fill: (x, w, h) => { azbWoodFill(40, 520, 0.5)(x, w, h); x.fillStyle = lg(x, 0, 0, 0, h, [[0, 'rgba(255,220,180,0.25)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.3)']]); x.fillRect(0, 0, w, h); x.strokeStyle = azbGoldG(x, 0, 0, w, 0); x.lineWidth = h * 0.1; x.beginPath(); x.moveTo(0, h * 0.55); x.lineTo(w, h * 0.55); x.stroke(); for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(255,236,170,0.55)'; x.beginPath(); x.arc((i + 0.5) / 60 * w, h * 0.55, h * 0.06, 0, TAU); x.fill(); } } });
    faces.push({ n: N([1, 0, 0]), c3: [[hw, yt + T, zf], [hw, yt + T, zb], [hw, yt, zb], [hw, yt, zf]].map(P), fw: 2 * hd, fh: T, fill: (x, w, h) => { azbWoodFill(700, 520, 0.5)(x, w, h); x.fillStyle = lg(x, 0, 0, 0, h, [[0, 'rgba(255,220,180,0.2)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.3)']]); x.fillRect(0, 0, w, h); x.strokeStyle = azbGoldG(x, 0, 0, w, 0); x.lineWidth = h * 0.1; x.beginPath(); x.moveTo(0, h * 0.55); x.lineTo(w, h * 0.55); x.stroke(); } });
    const mi = 2.0;
    faces.push({ n: N([0, -1, 0]), inner: true, c3: [[-hw, yt, zf], [hw, yt, zf], [hw, yt, zb], [-hw, yt, zb]].map(P), fw: 2 * hw, fh: 2 * hd, fill: (x, w, h) => { x.fillStyle = x.createPattern(azbVelvet(), 'repeat'); x.fillRect(0, 0, w, h); x.fillStyle = lg(x, 0, 0, 0, h, [[0, 'rgba(0,0,0,0.25)'], [1, 'rgba(0,0,0,0.55)']]); x.fillRect(0, 0, w, h); } });
    const vis = faces.filter(f => V.nz(f.n) > 0).sort((a, b) => (a.c3.reduce((s, p) => s + V.P(p)[2], 0)) - (b.c3.reduce((s, p) => s + V.P(p)[2], 0)));
    for (const f of vis) {
        azbFace(ctx, V, f.c3, f.fw, f.fh, f.fill, f.n, { sheenPh: 2.4 });
        if (f.inner) {
            const q = [[-hw + mi, yt - 0.01, zf - mi * 0.9], [hw - mi, yt - 0.01, zf - mi * 0.9], [hw - mi, yt - 0.01, zb + mi * 1.2], [-hw + mi, yt - 0.01, zb + mi * 1.2]].map(P).map(V.P);
            azb3Mirror(ctx, V, o, th, Lt, q, yDisc, phi);
            azbPoly(ctx, q); ctx.lineWidth = Math.max(2, V.s * 0.42); ctx.strokeStyle = '#2a1606'; ctx.stroke(); ctx.lineWidth = Math.max(1.5, V.s * 0.3); ctx.strokeStyle = azbGoldG(ctx, q[0][0], q[0][1], q[2][0], q[2][1]); ctx.stroke();
            ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,245,200,0.7)'; ctx.stroke();
        }
    }
    if (th > 0.3) for (const hx of [-B.W * 0.3, B.W * 0.3]) azbDrawPrim(ctx, V, { k: 'cyl', a: [hx - 1.1, yt, -B.D / 2 - B.ov * 0.5], b: [hx + 1.1, yt, -B.D / 2 - B.ov * 0.5], ra: 0.32, rb: 0.32, m: AZB_MAT.brass, n: 12 }, { ink: 'rgba(40,24,6,0.8)' });
}
// the mirror: the scene through a view reflected in the glass's plane
function azb3Mirror(ctx, V, o, th, Lt, q, yDisc, phi) {
    const B = AZB, n = azbNorm(azbLidN(th, [0, -1, 0])), h0 = Lt([0, B.yt - 0.01, 0]);
    const refl = p => { const d = 2 * azbDot(azbSub(p, h0), n); return [p[0] - n[0] * d, p[1] - n[1] * d, p[2] - n[2] * d]; };
    const rd = d => { const k = 2 * azbDot(d, n); return [d[0] - n[0] * k, d[1] - n[1] * k, d[2] - n[2] * k]; };
    const Vr = { P: p => V.P(refl(p)), nz: d => V.nz(rd(d)), vd: rd(V.vd), dir: d => V.dir(rd(d)), o: V.o, f: V.f, s: V.s, mirror: true };
    let mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9; for (const p of q) { mnx = Math.min(mnx, p[0]); mxx = Math.max(mxx, p[0]); mny = Math.min(mny, p[1]); mxy = Math.max(mxy, p[1]); }
    ctx.save(); azbPoly(ctx, q); ctx.clip();
    // the room in front of the box, seen in the glass: a warm dim wall, the lamp glowing at the left, the table
    ctx.fillStyle = lg(ctx, 0, mny, 0, mxy, [[0, '#3c2e2a'], [0.6, '#2e221e'], [1, '#22170f']]); ctx.fillRect(mnx - 10, mny - 10, mxx - mnx + 20, mxy - mny + 20);
    const lamp = Vr.P([-46, 52, 70]), lk = Math.max(20, (mxx - mnx) * 0.5);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, lamp[0], lamp[1], 0, lk, [[0, 'rgba(255,214,150,0.55)'], [0.25, 'rgba(255,180,110,0.22)'], [1, 'rgba(255,170,100,0)']]); ctx.fillRect(mnx - 10, mny - 10, mxx - mnx + 20, mxy - mny + 20); ctx.restore();
    { const tq = [[-70, 0, B.D / 2], [70, 0, B.D / 2], [70, 0, 90], [-70, 0, 90]].map(Vr.P); azbPoly(ctx, tq); ctx.fillStyle = lg(ctx, 0, Math.min(tq[0][1], tq[2][1]), 0, Math.max(tq[0][1], tq[2][1]), [[0, '#1c100a'], [1, '#3a2216']]); ctx.fill(); }
    // the box as the glass sees it: rims beyond, the inside, the mechanism, the back wall nearest the glass
    const hw = B.W / 2, hd = B.D / 2, yt = B.yt, w = B.wall;
    const rimF = (c3, fw, fh) => azbFace(ctx, Vr, c3, fw, fh, (x, ww, hh) => { azbWoodFill(120, 300, 0.4)(x, ww, hh); x.strokeStyle = azbGoldG(x, 0, 0, ww, hh); x.lineWidth = Math.min(hh, ww) * 0.16; x.beginPath(); if (ww > hh) { x.moveTo(0, hh / 2); x.lineTo(ww, hh / 2); } else { x.moveTo(ww / 2, 0); x.lineTo(ww / 2, hh); } x.stroke(); }, [0, 1, 0], { sheen: false });
    rimF([[-hw + w, yt, hd - w], [hw - w, yt, hd - w], [hw, yt, hd], [-hw, yt, hd]], B.W, w);
    rimF([[-hw, yt, -hd], [-hw + w, yt, -hd + w], [-hw + w, yt, hd - w], [-hw, yt, hd]], w, B.D);
    rimF([[hw - w, yt, -hd + w], [hw, yt, -hd], [hw, yt, hd], [hw - w, yt, hd - w]], w, B.D);
    azb3Inside(ctx, Vr, Object.assign({}, o, { lid: 1.6 }), o.t || 0);
    azb3Mech(ctx, Vr, o, yDisc, phi, { ink: 'rgba(30,26,30,0.45)' });
    rimF([[-hw, yt, -hd], [hw, yt, -hd], [hw - w, yt, -hd + w], [-hw + w, yt, -hd + w]], B.W, w);
    // silvering: a mirror gives back a little less, a little cooler; then the glass's own sheen
    ctx.fillStyle = 'rgba(16,20,28,0.18)'; ctx.fillRect(mnx - 10, mny - 10, mxx - mnx + 20, mxy - mny + 20);
    ctx.fillStyle = 'rgba(150,170,196,0.1)'; ctx.fillRect(mnx - 10, mny - 10, mxx - mnx + 20, mxy - mny + 20);
    ctx.fillStyle = lg(ctx, q[0][0], q[0][1], q[2][0], q[2][1], [[0, 'rgba(255,255,255,0)'], [0.3, 'rgba(255,255,255,0)'], [0.34, 'rgba(255,255,255,0.16)'], [0.42, 'rgba(255,255,255,0.03)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(mnx - 10, mny - 10, mxx - mnx + 20, mxy - mny + 20);
    ctx.restore();
}
