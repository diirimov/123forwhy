// ============================================================================
// ALZHEIMER'S V2 · THE MUSIC BOX. A small 3D model projected in perspective, so hinge, layering, contact and reflections
// are geometrically right in every frame (V1's box was a flat drawing with a sliding lid).
//
// Units are centimetres. x right, y up, z toward the viewer; the origin is the middle of the box's footprint on the
// table (table plane y = 0). Mahogany body on four brass bun feet and a moulded plinth; the lid is hinged on the BACK
// top edge (two brass knuckle hinges) and opens to 104 deg; its inside holds a mirror in a gilt frame on red velvet.
// Inside: a velvet tray 2.5 cm below the rim with a glass-covered movement (pinned brass drum + steel comb, the comb's
// teeth ring on the melody's notes) and a round well 8 cm deep. The dancers stand on a brass turntable at the bottom
// of the well; when the lid is open the turntable rises on its spindle and turns: both figures stand on it, so they
// turn together. A butterfly key on a shaft through a brass rosette on the right side unwinds while it plays.
//
// Painter's order (camera in front, above, to the right): reflection, contact shadow, feet, lid (when open), back and
// left rims, inside (back and left velvet walls, tray, movement), turntable + dancers (clipped to the well below the
// tray), front and right rims, front and right faces, plinth, key, [shot hook: the hand], lid (when nearly closed).
// The dancers can only rise once the lid is past 85 deg, so the lid can never cut through them.
// ============================================================================
'use strict';
const AZB = { W: 24, D: 15, y0: 0.9, H: 9.4, wall: 0.8, ov: 0.38, lidT: 2.0, tray: 2.5, holeR: 3.5, disc: [2.4, -1.4], discR: 3.25, discT: 0.36, theta: 1.82 };
AZB.yt = AZB.y0 + AZB.H; AZB.yTray = AZB.yt - AZB.tray; AZB.yLow = AZB.y0 + 0.7; AZB.yHigh = AZB.yt + 0.55;
const AZB_T = {};
const AZB_LW = [-0.55, 0.6, 0.58], AZB_LC = [0.25, 0.55, -0.8];       // warm lamp (front left, above), cool window (behind)
const azbDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const azbNorm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const azbAdd = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const azbSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const azbCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// ---------------------------------------------------------------- materials (made once)
function azbWood(kind = 'mah') {
    if (AZB_T[kind]) return AZB_T[kind];
    const w = 1024, h = 1024, c = mkCanvas(w, h), x = c.getContext('2d'), r = rngFrom(kind === 'mah' ? 4242 : 777);
    const P = kind === 'mah' ? { a: '#5e2716', b: '#6e2e19', c: '#4e1f11', dk: '28,7,2', lt: '168,78,40' } : { a: '#d6ab66', b: '#e2bb78', c: '#c99a55', dk: '120,74,30', lt: '250,222,160' };
    x.fillStyle = lg(x, 0, 0, 0, h, [[0, P.a], [0.5, P.b], [1, P.c]]); x.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) { const y = r() * h, hh = 30 + r() * 100; x.fillStyle = `rgba(${r() < 0.55 ? P.dk : P.lt},${0.07 + r() * 0.09})`; x.beginPath(); x.moveTo(0, y);
        for (let u = 0; u <= w; u += 32) x.lineTo(u, y + 20 * Math.sin(u * 0.006 + i) + 12 * fbm(u * 0.01, i)); for (let u = w; u >= 0; u -= 32) x.lineTo(u, y + hh + 20 * Math.sin(u * 0.006 + i + 0.5) + 8 * fbm(u * 0.013, i + 9)); x.fill(); }
    for (let i = 0; i < 300; i++) { const y = r() * h, a = 0.04 + r() * 0.15, dk = r() < 0.72; x.strokeStyle = `rgba(${dk ? P.dk : P.lt},${dk ? a : a * 0.7})`; x.lineWidth = 0.6 + r() * 1.7; x.beginPath();
        for (let u = 0; u <= w; u += 16) { const yy = y + 16 * fbm(u * 0.0035 + i * 0.37, i) + 3 * Math.sin(u * 0.02 + i); u ? x.lineTo(u, yy) : x.moveTo(u, yy); } x.stroke(); }
    for (let i = 0; i < 2200; i++) { x.fillStyle = `rgba(${P.dk},${0.12 + r() * 0.22})`; x.fillRect(r() * w, r() * h, 2 + r() * 7, 0.9); }
    return AZB_T[kind] = c;
}
function azbVelvet() {
    if (AZB_T.vel) return AZB_T.vel;
    const s = 256, c = mkCanvas(s, s), x = c.getContext('2d'), r = rngFrom(99);
    x.fillStyle = '#6e1220'; x.fillRect(0, 0, s, s);
    for (let i = 0; i < 5000; i++) { x.fillStyle = r() < 0.5 ? `rgba(20,0,4,${0.1 + r() * 0.2})` : `rgba(200,60,80,${0.05 + r() * 0.12})`; x.fillRect(r() * s, r() * s, 1.2, 1.2); }
    return AZB_T.vel = c;
}
const AZB_GOLD = [[0, '#5e3f10'], [0.28, '#b98a2c'], [0.5, '#fff0b4'], [0.68, '#d4a23a'], [1, '#6a4612']];
function azbGoldG(ctx, x0, y0, x1, y1) { return lg(ctx, x0, y0, x1, y1, AZB_GOLD); }
// ---------------------------------------------------------------- the view (perspective)
// o: { x, y: screen point of the pivot, s: px per cm at the pivot, az: camera azimuth (<0 = from the right), el: elevation,
//      f: camera distance from the pivot (cm), piv: the world point the camera orbits (default the origin) }
function azbView(o) {
    const ca = Math.cos(o.az), sa = Math.sin(o.az), ce = Math.cos(o.el), se = Math.sin(o.el), f = o.f ?? 70;
    const pv = o.piv || [0, 0, 0];
    const P = q => { const p = [q[0] - pv[0], q[1] - pv[1], q[2] - pv[2]], x1 = p[0] * ca + p[2] * sa, z1 = -p[0] * sa + p[2] * ca, vy = p[1] * ce - z1 * se, vz = p[1] * se + z1 * ce, k = f / (f - vz) * o.s; return [o.x + x1 * k, o.y - vy * k, vz, k]; };
    const nz = n => { const z1 = -n[0] * sa + n[2] * ca; return n[1] * se + z1 * ce; };   // > 0: the face looks at the camera
    const vd = [-sa * ce, se, ca * ce];                                                     // world direction toward the camera
    // screen-space direction of a world direction (for shading)
    const dir = d => { const a = P([0, 0, 0]), b = P([d[0] * 0.01, d[1] * 0.01, d[2] * 0.01]); const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    return { P, nz, vd, dir, o, f, s: o.s };
}
// place the view so that world point `look` lands on screen point [tx, ty]
function azbAim(o, look, tx, ty) { const V = azbView(Object.assign({}, o, { x: 0, y: 0 })), q = V.P(look); return Object.assign({}, o, { x: tx - q[0], y: ty - q[1] }); }
function azbPoly(ctx, q) { ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }
// light on a face of normal n: { dark: black overlay alpha, warm, cool }
function azbLit(n) { const w = Math.max(0, azbDot(n, azbNorm(AZB_LW))), c = Math.max(0, azbDot(n, azbNorm(AZB_LC))); return { dark: 0.5 * (1 - w) * (1 - 0.35 * c), warm: w, cool: c }; }
// a planar face: c3 = [top-left, top-right, bottom-right, bottom-left] as seen from outside; fw x fh in cm; fill(ctx, w, h) draws in
// face-local px (40 px per cm) under an affine map; then the face's light; then the ink edge
const AZB_U = 40;
function azbAff(s0, s1, s2, d0, d1, d2) {   // the affine map taking three local points onto three screen points
    const e1 = [s1[0] - s0[0], s1[1] - s0[1]], e2 = [s2[0] - s0[0], s2[1] - s0[1]], f1 = [d1[0] - d0[0], d1[1] - d0[1]], f2 = [d2[0] - d0[0], d2[1] - d0[1]];
    const det = e1[0] * e2[1] - e2[0] * e1[1], i00 = e2[1] / det, i01 = -e2[0] / det, i10 = -e1[1] / det, i11 = e1[0] / det;
    const a = f1[0] * i00 + f2[0] * i10, c = f1[0] * i01 + f2[0] * i11, b = f1[1] * i00 + f2[1] * i10, d = f1[1] * i01 + f2[1] * i11;
    return [a, b, c, d, d0[0] - a * s0[0] - c * s0[1], d0[1] - b * s0[0] - d * s0[1]];
}
function azbFace(ctx, V, c3, fw, fh, fill, n, o = {}) {
    const q = c3.map(V.P), w = fw * AZB_U, h = fh * AZB_U, L = n ? azbLit(n) : null;
    // two triangles, each with its own exact affine map (no gap at the far corner of a perspective quad)
    const tris = [[[0, 0], [w, 0], [0, h], q[0], q[1], q[3]], [[w, h], [0, h], [w, 0], q[2], q[3], q[1]]];
    for (const [s0, s1, s2, d0, d1, d2] of tris) {
        ctx.save(); ctx.beginPath(); ctx.moveTo(d0[0], d0[1]); ctx.lineTo(d1[0], d1[1]); ctx.lineTo(d2[0], d2[1]); ctx.closePath();
        // grow the triangle a hair so the shared diagonal leaves no seam
        ctx.lineWidth = 1.2; ctx.clip();
        ctx.transform(...azbAff(s0, s1, s2, d0, d1, d2));
        fill(ctx, w, h);
        if (L) {
            ctx.fillStyle = `rgba(14,4,2,${L.dark * (o.darkK ?? 1)})`; ctx.fillRect(-10, -10, w + 20, h + 20);
            ctx.globalCompositeOperation = 'screen';
            if (L.warm > 0.02) { ctx.fillStyle = lg(ctx, 0, 0, w, h, [[0, `rgba(255,190,120,${0.16 * L.warm})`], [1, `rgba(255,170,100,${0.05 * L.warm})`]]); ctx.fillRect(-10, -10, w + 20, h + 20); }
            if (L.cool > 0.02) { ctx.fillStyle = `rgba(150,180,220,${0.12 * L.cool})`; ctx.fillRect(-10, -10, w + 20, h + 20); }
            if (o.sheen !== false) { const sh = 0.35 + 0.4 * Math.sin((V.o.az || 0) * 3 + (o.sheenPh || 0)); ctx.fillStyle = lg(ctx, 0, 0, w, h * 0.6, [[0, 'rgba(255,236,210,0)'], [clamp(sh - 0.1), 'rgba(255,236,210,0)'], [clamp(sh), `rgba(255,236,210,${0.13 * (o.sheenK ?? 1)})`], [clamp(sh + 0.12), 'rgba(255,236,210,0)'], [1, 'rgba(255,236,210,0)']]); ctx.fillRect(-10, -10, w + 20, h + 20); }
            ctx.globalCompositeOperation = 'source-over';
        }
        ctx.restore();
    }
    if (o.ink !== false) { azbPoly(ctx, q); ctx.strokeStyle = o.ink || 'rgba(26,10,5,0.9)'; ctx.lineWidth = o.lw ?? Math.max(1.2, V.s * 0.06); ctx.lineJoin = 'round'; ctx.stroke(); }
    return q;
}
const azbWoodFill = (sx, sy, k = 1, kind = 'mah') => (ctx, w, h) => ctx.drawImage(azbWood(kind), sx % 400, sy % 400, Math.min(1000, w * 0.55 * k), Math.min(620, h * 0.55 * k), 0, 0, w, h);
// gold stringing: a thin gilt line inset in a face
function azbString(ctx, w, h, m, lw = 5) { ctx.strokeStyle = 'rgba(30,10,4,0.7)'; ctx.lineWidth = lw + 3; ctx.strokeRect(m, m, w - 2 * m, h - 2 * m); ctx.strokeStyle = azbGoldG(ctx, 0, 0, w, h); ctx.lineWidth = lw; ctx.strokeRect(m, m, w - 2 * m, h - 2 * m); }
// marquetry medallion: satinwood oval, a rose of three tones with leaves, ebony + gilt border
function azbMedallion(ctx, cx, cy, rx, ry, seed = 1) {
    ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.clip();
    ctx.drawImage(azbWood('sat'), 100 + seed * 40, 200, rx * 2.4, ry * 2.4, cx - rx, cy - ry, rx * 2, ry * 2);
    ctx.fillStyle = rg(ctx, cx - rx * 0.3, cy - ry * 0.4, 2, rx * 1.2, [[0, 'rgba(255,230,180,0.12)'], [1, 'rgba(110,60,24,0.45)']]); ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    const R = Math.min(rx, ry) * 0.42;
    // leaves and a curling stem (stained green-brown veneer)
    for (const [a, l] of [[-2.6, 1.5], [-0.4, 1.4], [0.5, 1.2], [2.9, 1.3]]) { ctx.save(); ctx.translate(cx + Math.cos(a) * R * 1.1, cy + Math.sin(a) * R * 0.8); ctx.rotate(a); ctx.fillStyle = '#6a6a2c'; ctx.beginPath(); ctx.ellipse(R * 0.5 * l, 0, R * 0.62 * l, R * 0.24, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,30,10,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R * 1.05 * l, 0); ctx.stroke(); ctx.restore(); }
    ctx.strokeStyle = 'rgba(70,60,20,0.8)'; ctx.lineWidth = R * 0.08; ctx.beginPath(); ctx.moveTo(cx - rx * 0.7, cy + ry * 0.55); ctx.bezierCurveTo(cx - rx * 0.3, cy + ry * 0.1, cx + rx * 0.2, cy + ry * 0.7, cx + rx * 0.68, cy + ry * 0.3); ctx.stroke();
    // the rose: petals in three reddish woods
    for (let k = 0; k < 3; k++) { const rr = R * (1 - k * 0.28); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + k * 0.5; ctx.fillStyle = ['#8e3a22', '#a84a2a', '#c4643a'][k]; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * rr * 0.45, cy + Math.sin(a) * rr * 0.36, rr * 0.5, rr * 0.36, a, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(50,14,6,0.55)'; ctx.lineWidth = 1.6; ctx.stroke(); } }
    ctx.fillStyle = '#5a1a0e'; ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.16, R * 0.12, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.lineWidth = 9; ctx.strokeStyle = '#1a0c06'; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = azbGoldG(ctx, cx - rx, cy - ry, cx + rx, cy + ry); ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,240,190,0.5)'; ctx.beginPath(); ctx.ellipse(cx, cy, rx + 10, ry + 10, 0, 0, TAU); ctx.stroke();
}
// a cast brass corner mount: an L with a scroll and two rivets (in face px, the corner at 0,0 pointing to +x,+y)
function azbCorner(ctx, L) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0); ctx.bezierCurveTo(L * 0.92, L * 0.16, L * 0.55, L * 0.12, L * 0.42, L * 0.24);
    ctx.bezierCurveTo(L * 0.3, L * 0.34, L * 0.38, L * 0.5, L * 0.24, L * 0.44); ctx.bezierCurveTo(L * 0.12, L * 0.55, L * 0.16, L * 0.92, 0, L); ctx.closePath();
    ctx.fillStyle = azbGoldG(ctx, 0, 0, L, L); ctx.fill(); ctx.strokeStyle = '#3a2408'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,246,200,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(L * 0.1, L * 0.08); ctx.lineTo(L * 0.8, L * 0.08); ctx.stroke(); ctx.beginPath(); ctx.moveTo(L * 0.08, L * 0.1); ctx.lineTo(L * 0.08, L * 0.8); ctx.stroke();
    // engraved scroll
    ctx.strokeStyle = 'rgba(70,40,8,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(L * 0.3, L * 0.3, L * 0.09, 0.4, 5.2); ctx.stroke();
    for (const [a, b] of [[L * 0.62, L * 0.07], [L * 0.07, L * 0.62]]) { ctx.fillStyle = rg(ctx, a - 2, b - 2, 0, L * 0.05, [[0, '#fff6c8'], [0.6, '#b8862c'], [1, '#4a3008']]); ctx.beginPath(); ctx.arc(a, b, L * 0.045, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// ---------------------------------------------------------------- 3D primitives for the porcelain dancers and the brass parts
// prim: { k: 'sph', c, r, m } | { k: 'cyl', a, b, ra, rb, m, hem? }   m: material { base, lit, dk, rim?, spec?, ink? }
const AZB_MAT = {
    glaze: { base: '#efe9e0', lit: '#ffffff', dk: '#9ea7b6', spec: 0.9 },
    dress: { base: '#f3e7df', lit: '#ffffff', dk: '#b9a2ad', spec: 0.8 },
    sash:  { base: '#e7a3ad', lit: '#fbd6da', dk: '#a45e6c', spec: 0.6 },
    coat:  { base: '#38405a', lit: '#6e7a9a', dk: '#161a26', spec: 0.7 },
    trou:  { base: '#2c3242', lit: '#5a6276', dk: '#12151e', spec: 0.5 },
    skin:  { base: '#f3dfd2', lit: '#fff6ee', dk: '#bfa196', spec: 0.6 },
    hairA: { base: '#9a4e2c', lit: '#d48a5a', dk: '#4a2010', spec: 0.6 },
    hairD: { base: '#3a281e', lit: '#6e5444', dk: '#140c08', spec: 0.5 },
    shirt: { base: '#f8f4ee', lit: '#ffffff', dk: '#aab0bc', spec: 0.8 },
    gold:  { base: '#c99a34', lit: '#fff0b4', dk: '#5a3c0e', spec: 1 },
    brass: { base: '#b8862e', lit: '#f6dc96', dk: '#4e3208', spec: 1 },
    steel: { base: '#aeb4bc', lit: '#f0f4f8', dk: '#4a5058', spec: 1 },
};
function azbHull(pts) {   // Andrew's monotone chain, pts = [[x,y],...]
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p;
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = []; for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    const up = []; for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    up.pop(); lo.pop(); return lo.concat(up);
}
function azbRing(c, u, r, n = 18) {   // circle of radius r around axis u at c
    const t0 = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], e1 = azbNorm(azbCross(u, t0)), e2 = azbCross(u, e1), out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push(azbAdd(azbAdd(c, e1, r * Math.cos(a)), e2, r * Math.sin(a))); } return out;
}
function azbDrawPrim(ctx, V, p, o = {}) {
    const m = p.m, LS = o.ls || [-0.62, -0.78], glow = o.glow || 0, ink = p.ink === false ? null : (o.ink ?? 'rgba(40,26,20,0.55)'), alpha = o.alpha ?? 1;
    ctx.save(); ctx.globalAlpha = alpha;
    if (p.k === 'sph') {
        const c = V.P(p.c), r = Math.max(0.6, p.r * c[3] * (p.sx || 1)), ry = r * (p.sy || 1), mb = p.head ? p.head.hair : m;
        ctx.fillStyle = rg(ctx, c[0] + LS[0] * r * 0.45, c[1] + LS[1] * r * 0.45, r * 0.05, r * 1.25, [[0, mb.lit], [0.45, mb.base], [1, mb.dk]]);
        ctx.beginPath(); ctx.ellipse(c[0], c[1], r, ry, p.rot || 0, 0, TAU); ctx.fill();
        if (p.head) azbHeadSkin(ctx, V, p, c, r, ry, LS);
        if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = Math.max(0.8, r * 0.07); ctx.beginPath(); ctx.ellipse(c[0], c[1], r, ry, p.rot || 0, 0, TAU); ctx.stroke(); }
        if (m.spec) { ctx.fillStyle = `rgba(255,255,255,${0.75 * m.spec})`; ctx.beginPath(); ctx.ellipse(c[0] + LS[0] * r * 0.42, c[1] + LS[1] * r * 0.42, r * 0.16, r * 0.11, -0.6, 0, TAU); ctx.fill(); }
        if (p.face) azbFaceDecal(ctx, V, p, c, r);
        if (o.ao) { const d = o.ao(p.c[1]); if (d > 0.01) { ctx.fillStyle = `rgba(10,3,2,${d})`; ctx.beginPath(); ctx.ellipse(c[0], c[1], r * 1.02, ry * 1.02, p.rot || 0, 0, TAU); ctx.fill(); } }
        if (glow > 0) { ctx.fillStyle = `rgba(255,200,130,${0.3 * glow})`; ctx.globalCompositeOperation = 'screen'; ctx.beginPath(); ctx.ellipse(c[0], c[1], r, ry, 0, 0, TAU); ctx.fill(); }
    } else {
        const u = azbNorm(azbSub(p.b, p.a)), n = p.n || 16, A = azbRing(p.a, u, p.ra, n), B = azbRing(p.b, u, p.rb, n);
        if (p.wave) for (let i = 0; i < n; i++) { const w = p.wave * Math.sin(i / n * TAU * (p.waveN || 7) + (p.waveP || 0)); A[i] = azbAdd(A[i], azbSub(A[i], p.a), w / p.ra); }
        const pa = A.map(V.P), pb = B.map(V.P), hull = azbHull(pa.concat(pb).map(q => [q[0], q[1]]));
        const ca = V.P(p.a), cb = V.P(p.b), ax = [cb[0] - ca[0], cb[1] - ca[1]], al = Math.hypot(ax[0], ax[1]) || 1, nn = [-ax[1] / al, ax[0] / al];
        const sg = nn[0] * LS[0] + nn[1] * LS[1] > 0 ? 1 : -1, w = Math.max(p.ra * ca[3], p.rb * cb[3]) * 1.05, mx = (ca[0] + cb[0]) / 2, my = (ca[1] + cb[1]) / 2;
        ctx.fillStyle = lg(ctx, mx - nn[0] * w * sg, my - nn[1] * w * sg, mx + nn[0] * w * sg, my + nn[1] * w * sg, [[0, m.dk], [0.45, m.base], [0.78, m.lit], [0.9, m.base], [1, m.rim || m.dk]]);
        azbPoly(ctx, hull); ctx.fill();
        if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = Math.max(0.8, w * 0.06); ctx.lineJoin = 'round'; ctx.stroke(); }
        if (m.spec) { ctx.strokeStyle = `rgba(255,255,255,${0.45 * m.spec})`; ctx.lineWidth = Math.max(0.8, w * 0.14); ctx.lineCap = 'round'; const k = 0.5 * sg; ctx.beginPath(); ctx.moveTo(lerp(ca[0], cb[0], 0.15) + nn[0] * w * k, lerp(ca[1], cb[1], 0.15) + nn[1] * w * k); ctx.lineTo(lerp(ca[0], cb[0], 0.85) + nn[0] * w * k, lerp(ca[1], cb[1], 0.85) + nn[1] * w * k); ctx.stroke(); }
        if (p.band) for (const bd of p.band) { const R = azbRing(azbAdd(p.a, azbSub(p.b, p.a), bd.at), u, lerp(p.ra, p.rb, bd.at) * 1.01, 24).map(V.P); ctx.strokeStyle = bd.col; ctx.lineWidth = Math.max(0.8, w * (bd.w || 0.08));
            ctx.beginPath(); let on = false; for (let i = 0; i <= 24; i++) { const q = R[i % 24], q0 = R[(i + 23) % 24]; const front = q[2] > V.P(azbAdd(p.a, azbSub(p.b, p.a), bd.at))[2] - 0.0001; if (front) { if (!on) { ctx.moveTo(q0[0], q0[1]); on = true; } ctx.lineTo(q[0], q[1]); } else on = false; } ctx.stroke(); }
        if (o.ao) { const d = o.ao((p.a[1] + p.b[1]) / 2); if (d > 0.01) { ctx.fillStyle = `rgba(10,3,2,${d})`; azbPoly(ctx, hull); ctx.fill(); } }
        if (glow > 0) { ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,200,130,${0.3 * glow})`; azbPoly(ctx, hull); ctx.fill(); }
    }
    ctx.restore();
}
// a porcelain head: the sphere is glazed in the hair colour, the face is a spherical cap around the face direction (tilted
// down so it takes in the chin); its visible part is the hull of the cap's rim points that face us and the outline
// points that lie inside the cap. A soft line marks the hairline.
function azbHeadFrame(p) { const f = azbNorm(p.face.dir), sd = azbNorm(azbCross([0, 1, 0], f)), up = azbCross(f, sd); return { f, sd, up }; }
function azbHeadSkin(ctx, V, p, c, r, ry, LS) {
    const H = p.head, F = azbHeadFrame(p), u = azbNorm(azbAdd(F.f, F.up, -(H.tilt ?? 0.42))), cosA = Math.cos(H.cap ?? 1.2), sinA = Math.sin(H.cap ?? 1.2), sy = p.sy || 1, R = p.r, vd = V.vd;
    const at = (n, g = 1) => V.P([p.c[0] + R * n[0] * g, p.c[1] + R * n[1] * sy * g, p.c[2] + R * n[2] * g]);
    const t0 = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], e1 = azbNorm(azbCross(u, t0)), e2 = azbCross(u, e1), pts = [], rim = [];
    for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, n = azbAdd(azbAdd([u[0] * cosA, u[1] * cosA, u[2] * cosA], e1, sinA * Math.cos(a)), e2, sinA * Math.sin(a)), v = azbDot(n, vd); rim.push([at(n), v]); if (v >= 0) pts.push(at(n)); }
    const t1 = Math.abs(vd[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], w1 = azbNorm(azbCross(vd, t1)), w2 = azbCross(vd, w1);
    for (let i = 0; i < 96; i++) { const a = i / 96 * TAU, n = azbAdd([w1[0] * Math.cos(a), w1[1] * Math.cos(a), w1[2] * Math.cos(a)], w2, Math.sin(a)); if (azbDot(n, u) >= cosA) pts.push(at(n, 1.06)); }
    if (pts.length < 3) return;
    const sk = AZB_MAT.skin;
    ctx.save(); ctx.beginPath(); ctx.ellipse(c[0], c[1], r, ry, p.rot || 0, 0, TAU); ctx.clip();
    azbPoly(ctx, azbHull(pts.map(q => [q[0], q[1]])));
    ctx.fillStyle = rg(ctx, c[0] + LS[0] * r * 0.45, c[1] + LS[1] * r * 0.45, r * 0.05, r * 1.25, [[0, sk.lit], [0.45, sk.base], [1, sk.dk]]); ctx.fill();
    // the hairline: a soft shadow of the hair on the skin, along the visible rim
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [w, a] of [[0.16, 0.16], [0.07, 0.4]]) { ctx.strokeStyle = `rgba(60,30,20,${a})`; ctx.lineWidth = Math.max(0.6, r * w); ctx.beginPath(); let on = false;
        for (let i = 0; i <= 72; i++) { const [q, v] = rim[i % 72]; if (v > 0.02) { on ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); on = true; } else on = false; } ctx.stroke(); }
    ctx.restore();
}
// painted porcelain features (closed serene eyes, brows, a blush, a tiny mouth): each one only where its own patch of
// the sphere faces us, so a profile shows one eye and the mouth at the edge
function azbFaceDecal(ctx, V, p, c, r) {
    const F = azbHeadFrame(p), R = p.r, sy = p.sy || 1, vd = V.vd;
    const dirAt = (a, b) => azbNorm(azbAdd(azbAdd([F.f[0] * Math.cos(a) * Math.cos(b), F.f[1] * Math.cos(a) * Math.cos(b), F.f[2] * Math.cos(a) * Math.cos(b)], F.sd, Math.sin(a) * Math.cos(b)), F.up, Math.sin(b)));
    const at = (a, b) => { const n = dirAt(a, b); return V.P([p.c[0] + R * n[0], p.c[1] + R * n[1] * sy, p.c[2] + R * n[2]]); };
    const vis = (a, b) => smooth(clamp((azbDot(dirAt(a, b), vd) - 0.08) / 0.3));
    const fem = !!p.face.f;
    ctx.save(); ctx.lineCap = 'round'; const a0 = ctx.globalAlpha;
    for (const s of [-1, 1]) { const ea = s * 0.4, v = vis(ea, 0.02); if (v < 0.02) continue; ctx.globalAlpha = a0 * v;
        // closed eye: a lash arc (curving down), a few lashes for her; a brow above; a blush below
        const e0 = at(ea - 0.16, 0.06), e1 = at(ea + 0.16, 0.06), em = at(ea, -0.02);
        ctx.strokeStyle = 'rgba(56,30,24,0.9)'; ctx.lineWidth = Math.max(0.7, r * 0.065); ctx.beginPath(); ctx.moveTo(e0[0], e0[1]); ctx.quadraticCurveTo(em[0], em[1], e1[0], e1[1]); ctx.stroke();
        if (fem) { ctx.lineWidth = Math.max(0.5, r * 0.035); for (const k of [0.25, 0.5, 0.75]) { const q = at(ea + s * (k - 0.5) * 0.3, 0.02 - 0.04 * Math.sin(k * Math.PI)), q2 = at(ea + s * (k - 0.5) * 0.36 + s * 0.04, -0.06 - 0.04 * Math.sin(k * Math.PI)); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q2[0], q2[1]); ctx.stroke(); } }
        const b0 = at(ea - 0.16, 0.3), b1 = at(ea + 0.17, 0.32), bm = at(ea, 0.36); ctx.strokeStyle = fem ? 'rgba(130,70,44,0.7)' : 'rgba(46,30,24,0.8)'; ctx.lineWidth = Math.max(0.6, r * (fem ? 0.04 : 0.06)); ctx.beginPath(); ctx.moveTo(b0[0], b0[1]); ctx.quadraticCurveTo(bm[0], bm[1], b1[0], b1[1]); ctx.stroke();
        const ck = at(s * 0.52, -0.26); ctx.fillStyle = rg(ctx, ck[0], ck[1], 0, r * 0.24, [[0, `rgba(232,118,128,${fem ? 0.5 : 0.3})`], [1, 'rgba(232,118,128,0)']]); ctx.beginPath(); ctx.arc(ck[0], ck[1], r * 0.24, 0, TAU); ctx.fill(); }
    // the nose: a soft shade beside its tip; the mouth: a small painted bow
    { const v = vis(0, -0.12); ctx.globalAlpha = a0 * v; const n0 = at(0.08, -0.12); ctx.fillStyle = 'rgba(170,110,96,0.35)'; ctx.beginPath(); ctx.arc(n0[0], n0[1], r * 0.06, 0, TAU); ctx.fill(); }
    { const v = vis(0, -0.44); if (v > 0.02) { ctx.globalAlpha = a0 * v; const m0 = at(-0.12, -0.44), m1 = at(0.12, -0.44), mm = at(0, -0.48);
        ctx.strokeStyle = fem ? 'rgba(196,64,76,0.95)' : 'rgba(150,80,70,0.75)'; ctx.lineWidth = Math.max(0.7, r * (fem ? 0.085 : 0.05)); ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.quadraticCurveTo(mm[0], mm[1], m1[0], m1[1]); ctx.stroke(); } }
    ctx.restore();
}
function azbPrimDepth(V, p) { if (p.hairDir) return V.P(p.c)[2] + (V.nz(p.hairDir) > -0.3 ? -0.6 : 0.6) * p.r; return p.k === 'sph' ? V.P(p.c)[2] + (p.zb || 0) : V.P([(p.a[0] + p.b[0]) / 2, (p.a[1] + p.b[1]) / 2, (p.a[2] + p.b[2]) / 2])[2] + (p.zb || 0); }
// ---------------------------------------------------------------- the dancers: a porcelain couple in a closed waltz hold
// local: he stands at -x facing +x, she at +x facing -x; y = 0 on the turntable. Her left hand on his right shoulder,
// his right hand on her back, the other hands joined out to the side (-z). She leans back a little, her skirt swept.
function azbCouple() {
    const M = AZB_MAT, P = [], gx = -0.9, lx = 0.95;
    const cyl = (a, b, ra, rb, m, x = {}) => P.push(Object.assign({ k: 'cyl', a, b, ra, rb, m }, x)), sph = (c, r, m, x = {}) => P.push(Object.assign({ k: 'sph', c, r, m }, x));
    const limb = (pts, rs, m) => { for (let i = 0; i < pts.length - 1; i++) cyl(pts[i], pts[i + 1], rs[i], rs[i + 1], m, { n: 12 }); for (let i = 1; i < pts.length - 1; i++) sph(pts[i], rs[i] * 1.02, m, { ink: false }); };
    // --- him: slim trousers, a cutaway coat with tails, rounded shoulders
    limb([[gx - 0.06, 0.24, 0.24], [gx - 0.04, 1.4, 0.22], [gx - 0.02, 2.55, 0.2]], [0.17, 0.2, 0.24], M.trou);          // right leg (planted)
    limb([[gx + 0.38, 0.24, -0.24], [gx + 0.2, 1.4, -0.22], [gx + 0.02, 2.55, -0.2]], [0.17, 0.2, 0.24], M.trou);        // left leg (stepping toward her)
    sph([gx + 0.04, 0.17, 0.24], 0.24, M.hairD, { sx: 1.45, sy: 0.55 }); sph([gx + 0.48, 0.17, -0.24], 0.24, M.hairD, { sx: 1.45, sy: 0.55 });   // glazed shoes
    cyl([gx - 0.2, 1.55, 0], [gx - 0.06, 3.0, 0], 0.42, 0.5, M.coat, { n: 14, zb: -0.3 });                               // tails (behind him)
    cyl([gx, 2.45, 0], [gx + 0.02, 3.1, 0], 0.5, 0.48, M.coat, { n: 16 });                                             // coat skirt
    cyl([gx + 0.02, 3.05, 0], [gx + 0.05, 4.25, 0], 0.48, 0.62, M.coat, { n: 16 });                                    // chest
    sph([gx + 0.05, 4.25, 0], 0.62, M.coat, { sy: 0.42, ink: false });                                                 // shoulder line (rounds the top)
    sph([gx + 0.06, 4.18, 0.56], 0.25, M.coat); sph([gx + 0.06, 4.18, -0.56], 0.25, M.coat);                            // shoulders
    cyl([gx + 0.38, 3.2, 0], [gx + 0.5, 4.2, 0], 0.1, 0.2, M.shirt, { zb: 0.4, n: 8 });                                // shirt front between the lapels
    cyl([gx + 0.09, 4.3, 0], [gx + 0.11, 4.72, 0], 0.18, 0.17, M.skin, { n: 10 });                                     // neck
    sph([gx + 0.5, 4.32, 0], 0.15, M.shirt, { zb: 0.4 });                                                               // cravat
    sph([gx + 0.02, 5.3, 0], 0.4, M.hairD, { sy: 0.9, hairDir: [1, -0.05, 0.1] });                                         // the swept-back hair's volume (behind)
    sph([gx + 0.14, 5.12, 0], 0.46, M.skin, { sy: 1.1, face: { dir: [1, -0.05, 0.1] }, head: { hair: M.hairD, cap: 1.18, tilt: 0.34 } });   // head (looks down at her)
    // his right arm round her back (+z), his left arm out to the joined hands (-z)
    limb([[gx + 0.06, 4.15, 0.6], [gx + 0.5, 3.75, 0.95], [lx + 0.05, 3.8, 0.58]], [0.2, 0.17, 0.13], M.coat); sph([lx + 0.08, 3.8, 0.5], 0.13, M.skin);
    limb([[gx + 0.06, 4.15, -0.6], [gx + 0.12, 4.0, -1.3], [0.0, 4.45, -1.68]], [0.2, 0.17, 0.13], M.coat);
    // --- her: a bell skirt with a gilt hem, a pink sash, a fitted bodice, puff sleeves, an updo with a ribbon
    cyl([lx + 0.08, 2.25, 0.08], [lx + 0.02, 2.9, 0.02], 1.02, 0.5, M.dress, { n: 26, ink: false, zb: 0.3 });          // hips
    cyl([lx + 0.32, 0.16, 0.3], [lx + 0.08, 2.27, 0.08], 1.82, 1.02, M.dress, { wave: 0.13, waveN: 9, n: 30, band: [{ at: 0.03, col: '#d3a24a', w: 0.05 }, { at: 0.09, col: 'rgba(214,150,160,0.9)', w: 0.035 }, { at: 0.115, col: '#d3a24a', w: 0.02 }] });   // skirt, swept away from him
    cyl([lx + 0.02, 2.8, 0.02], [lx + 0.1, 3.18, 0], 0.5, 0.48, M.sash, { n: 16 });                                    // sash
    cyl([lx + 0.1, 3.12, 0], [lx + 0.18, 4.1, 0], 0.44, 0.56, M.dress, { n: 16 });                                     // bodice
    sph([lx + 0.18, 4.12, 0], 0.55, M.dress, { sy: 0.36, ink: false });
    sph([lx + 0.18, 4.1, 0.5], 0.24, M.dress); sph([lx + 0.18, 4.1, -0.5], 0.24, M.dress);                             // puff sleeves
    cyl([lx + 0.18, 4.15, 0], [lx + 0.22, 4.62, 0], 0.15, 0.14, M.skin, { n: 10 });                                    // neck
    sph([lx + 0.42, 5.16, 0], 0.4, M.hairA, { sy: 1.0, hairDir: [-1, 0.22, 0.18] }); sph([lx + 0.78, 5.3, 0], 0.27, M.hairA, { hairDir: [-1, 0.22, 0.18] });   // the updo's volume + bun (behind)
    sph([lx + 0.26, 5.02, 0], 0.43, M.skin, { sy: 1.1, face: { dir: [-1, 0.22, 0.18], f: true }, head: { hair: M.hairA, cap: 1.22, tilt: 0.4 } });   // head, tilted back: she looks up at him
    sph([lx + 0.34, 5.2, 0.36], 0.15, M.hairA, { hairDir: [-1, 0.22, 0.18] }); sph([lx + 0.34, 5.2, -0.36], 0.15, M.hairA, { hairDir: [-1, 0.22, 0.18] });   // curls at the temples
    sph([lx + 0.42, 5.5, 0.1], 0.11, M.sash);                                                                           // ribbon
    // her left hand on his right shoulder (+z), her right arm out to the joined hands (-z)
    limb([[lx + 0.16, 4.05, 0.55], [lx - 0.32, 3.95, 0.92], [gx + 0.2, 4.3, 0.66]], [0.12, 0.1, 0.08], M.skin); sph([gx + 0.18, 4.32, 0.66], 0.11, M.skin);
    limb([[lx + 0.16, 4.05, -0.55], [lx - 0.25, 4.05, -1.25], [0.04, 4.45, -1.66]], [0.12, 0.1, 0.08], M.skin);
    sph([0.02, 4.47, -1.68], 0.17, M.skin);                                                                             // joined hands
    return P;
}
const AZB_COUPLE = azbCouple();
// transform the couple: turn by phi about y, then to the turntable's centre at height y
function azbCoupleWorld(phi, y, sc = 1, cx = AZB.disc[0], cz = AZB.disc[1]) {
    const c = Math.cos(phi), s = Math.sin(phi), T = p => [cx + (p[0] * c + p[2] * s) * sc, y + p[1] * sc, cz + (-p[0] * s + p[2] * c) * sc];
    const Rd = d => [d[0] * c + d[2] * s, d[1], -d[0] * s + d[2] * c];
    return AZB_COUPLE.map(p => p.k === 'sph' ? Object.assign({}, p, { c: T(p.c), r: p.r * sc }, p.face ? { face: Object.assign({}, p.face, { dir: Rd(p.face.dir) }) } : {}, p.hairDir ? { hairDir: Rd(p.hairDir) } : {}) : Object.assign({}, p, { a: T(p.a), b: T(p.b), ra: p.ra * sc, rb: p.rb * sc, wave: (p.wave || 0) * sc }));
}
function azbDrawPrims(ctx, V, prims, o = {}) { prims.map(p => [azbPrimDepth(V, p), p]).sort((a, b) => a[0] - b[0]).forEach(([, p]) => azbDrawPrim(ctx, V, p, o)); }
// ---------------------------------------------------------------- the lid transform (hinge on the back top edge)
function azbLidT(th) { const B = AZB, zh = -B.D / 2 - B.ov * 0.5, c = Math.cos(th), s = Math.sin(th); return p => { const dy = p[1] - B.yt, dz = p[2] - zh; return [p[0], B.yt + dy * c + dz * s, zh - dy * s + dz * c]; }; }
function azbLidN(th, n) { const c = Math.cos(th), s = Math.sin(th); return [n[0], n[1] * c + n[2] * s, -n[1] * s + n[2] * c]; }
// ---------------------------------------------------------------- the box
// o: { x, y, s, az, el, f, t, lid (rad), rise 0..1, phi (turntable angle), key (rad), glow 0..1, reflect, dancers: false to hide,
//      preLid(ctx, V, G), post(ctx, V, G), table: { col } }
function azMusicBox2(ctx, o) {
    const B = AZB, V = azbView(o), t = o.t || 0, th = clamp(o.lid ?? 0, 0, 1.9), Lt = azbLidT(th), sc = V.s;
    const hw = B.W / 2, hd = B.D / 2, yt = B.yt, y0 = B.y0, pb = 0.28, yPl = y0 + 0.75;   // plinth
    const G = { V, th };
    const lidOpen = th > 0.5;
    const yDisc = lerp(B.yLow, B.yHigh, smooth(o.rise ?? 0)), phi = o.phi || 0;
    const rim = (c3, fw, fh, ph) => azbFace(ctx, V, c3, fw, fh, (x, w, h) => { azbWoodFill(80 + ph * 70, 300 + ph * 40, 0.4)(x, w, h); x.fillStyle = 'rgba(255,200,150,0.10)'; x.fillRect(0, 0, w, h); x.strokeStyle = azbGoldG(x, 0, 0, w, h); x.lineWidth = Math.min(h, w) * 0.16; x.beginPath(); if (w > h) { x.moveTo(0, h / 2); x.lineTo(w, h / 2); } else { x.moveTo(w / 2, 0); x.lineTo(w / 2, h); } x.stroke(); }, [0, 1, 0], { sheen: false });
    const PT = o.parts || { back: true, dancers: true, front: true };   // a shot can draw the box in depth layers (for focus)
    if (PT.back) {
    // ---- reflection in the polished table
    if (o.reflect !== false) azbReflection(ctx, o, V);
    // ---- contact shadow (soft, pushed a little toward the viewer by the window light behind) + occlusion under the feet
    { const q = [[-hw - 0.6, 0, -hd - 0.2], [hw + 0.6, 0, -hd - 0.2], [hw + 1.2, 0, hd + 1.6], [-hw - 0.2, 0, hd + 1.6]].map(V.P);
      ctx.save(); ctx.filter = `blur(${Math.max(2, sc * 0.9)}px)`; azbPoly(ctx, q); ctx.fillStyle = 'rgba(8,4,2,0.55)'; ctx.fill(); ctx.filter = 'none'; ctx.restore();
      for (const [fx_, fz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const c = V.P([fx_ * (hw - 0.5), 0, fz * (hd - 0.5)]); ctx.fillStyle = rg(ctx, c[0], c[1], 0, sc * 1.1, [[0, 'rgba(0,0,0,0.7)'], [1, 'rgba(0,0,0,0)']]); ctx.beginPath(); ctx.ellipse(c[0], c[1], sc * 1.1, sc * 0.45, 0, 0, TAU); ctx.fill(); } }
    // ---- brass bun feet
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ({ k: 'sph', c: [a * (hw - 0.5), 0.48, b * (hd - 0.5)], r: 0.5, m: AZB_MAT.brass, sy: 0.95 })).sort((a, b) => V.P(a.c)[2] - V.P(b.c)[2]).forEach(p => azbDrawPrim(ctx, V, p, { ink: 'rgba(40,24,6,0.8)' }));
    // ---- the lid, open: behind everything
    if (lidOpen) azbLid(ctx, V, o, th, Lt, yDisc, phi);
    // ---- back and left rims (tops of the walls), then the inside
    rim([[-hw, yt, -hd], [hw, yt, -hd], [hw - B.wall, yt, -hd + B.wall], [-hw + B.wall, yt, -hd + B.wall]], B.W, B.wall, 1);
    rim([[-hw, yt, -hd], [-hw + B.wall, yt, -hd + B.wall], [-hw + B.wall, yt, hd - B.wall], [-hw, yt, hd]], B.wall, B.D, 2);
    azbInside(ctx, V, o, t);
    }
    // ---- turntable + dancers, seen through the well until they clear the tray
    { const hc = V.P([B.disc[0], B.yTray, B.disc[1]]), hl = V.P([B.disc[0] - B.holeR, B.yTray, B.disc[1]]), hr = V.P([B.disc[0] + B.holeR, B.yTray, B.disc[1]]);
      const R = azbRing([B.disc[0], B.yTray, B.disc[1]], [0, 1, 0], B.holeR, 40).map(V.P);
      if (PT.dancers) { ctx.save(); ctx.beginPath(); R.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
      ctx.moveTo(hl[0] - 2, hl[1]); ctx.lineTo(hl[0] - 2, -9000); ctx.lineTo(hr[0] + 2, -9000); ctx.lineTo(hr[0] + 2, hr[1]); ctx.closePath(); ctx.clip('nonzero');
      azbTurntable(ctx, V, yDisc, phi, o);
      if (o.dancers !== false) azbDrawPrims(ctx, V, azbCoupleWorld(phi, yDisc + B.discT), { glow: o.glow || 0, ao: y => 0.8 * clamp((B.yTray + 0.4 - y) / 2.6) });
      if (o.onDancers) o.onDancers(ctx, V, yDisc, phi);
      ctx.restore(); } }
    if (!PT.front) return G;
    // ---- front and right rims, the faces, the plinth
    rim([[-hw + B.wall, yt, hd - B.wall], [hw - B.wall, yt, hd - B.wall], [hw, yt, hd], [-hw, yt, hd]], B.W, B.wall, 3);
    rim([[hw - B.wall, yt, -hd + B.wall], [hw, yt, -hd], [hw, yt, hd], [hw - B.wall, yt, hd - B.wall]], B.wall, B.D, 4);
    azbBodyFaces(ctx, V, o, false);
    // ---- the key on the right side
    azbKey(ctx, V, o.key || 0, false);
    if (o.preLid) o.preLid(ctx, V, G);
    if (!lidOpen) azbLid(ctx, V, o, th, Lt, yDisc, phi);
    if (o.post) o.post(ctx, V, G);
    return G;
}
// the outside faces (front, right) and the plinth; mirror = true draws them reflected in the table (y -> -y)
function azbBodyFaces(ctx, V, o, mirror) {
    const B = AZB, hw = B.W / 2, hd = B.D / 2, yt = B.yt, y0 = B.y0, pb = 0.28, yPl = y0 + 0.75, my = p => mirror ? [p[0], -p[1], p[2]] : p;
    const fr = (c3, fw, fh, fill, n, oo) => azbFace(ctx, V, mirror ? [c3[3], c3[2], c3[1], c3[0]].map(my) : c3, fw, fh, mirror ? (x, w, h) => { x.save(); x.translate(0, h); x.scale(1, -1); fill(x, w, h); x.restore(); } : fill, mirror ? [n[0], -n[1], n[2]] : n, oo);
    // front
    fr([[-hw, yt, hd], [hw, yt, hd], [hw, yPl, hd], [-hw, yPl, hd]], B.W, yt - yPl, (x, w, h) => { azbWoodFill(30, 120)(x, w, h); azbString(x, w, h, 34); azbMedallion(x, w / 2, h / 2, w * 0.125, h * 0.27, 2);
        for (const [cx, cy, sx, sy] of [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]]) { x.save(); x.translate(cx, cy); x.scale(sx, sy); azbCorner(x, h * 0.36); x.restore(); } }, [0, 0, 1], { sheenPh: 0.4 });
    // right
    fr([[hw, yt, hd], [hw, yt, -hd], [hw, yPl, -hd], [hw, yPl, hd]], B.D, yt - yPl, (x, w, h) => { azbWoodFill(500, 380)(x, w, h); azbString(x, w, h, 34);
        for (const [cx, cy, sx, sy] of [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]]) { x.save(); x.translate(cx, cy); x.scale(sx, sy); azbCorner(x, h * 0.36); x.restore(); } }, [1, 0, 0], { sheenPh: 1.7 });
    // plinth: a moulded band, a little proud of the body
    fr([[-hw - pb, yPl, hd + pb], [hw + pb, yPl, hd + pb], [hw + pb, y0, hd + pb], [-hw - pb, y0, hd + pb]], B.W + 2 * pb, yPl - y0, (x, w, h) => { azbWoodFill(200, 700, 0.6)(x, w, h); x.fillStyle = lg(x, 0, 0, 0, h, [[0, 'rgba(255,220,180,0.25)'], [0.3, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.35)']]); x.fillRect(0, 0, w, h); x.strokeStyle = azbGoldG(x, 0, 0, w, 0); x.lineWidth = h * 0.12; x.beginPath(); x.moveTo(0, h * 0.3); x.lineTo(w, h * 0.3); x.stroke(); }, [0, 0, 1], { sheen: false });
    fr([[hw + pb, yPl, hd + pb], [hw + pb, yPl, -hd - pb], [hw + pb, y0, -hd - pb], [hw + pb, y0, hd + pb]], B.D + 2 * pb, yPl - y0, (x, w, h) => { azbWoodFill(600, 700, 0.6)(x, w, h); x.fillStyle = lg(x, 0, 0, 0, h, [[0, 'rgba(255,220,180,0.2)'], [0.3, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.35)']]); x.fillRect(0, 0, w, h); x.strokeStyle = azbGoldG(x, 0, 0, w, 0); x.lineWidth = h * 0.12; x.beginPath(); x.moveTo(0, h * 0.3); x.lineTo(w, h * 0.3); x.stroke(); }, [1, 0, 0], { sheen: false });
    if (!mirror) {   // the plinth's top ledge
        azbFace(ctx, V, [[-hw, yPl, hd], [hw, yPl, hd], [hw + pb, yPl, hd + pb], [-hw - pb, yPl, hd + pb]], B.W, pb, (x, w, h) => { x.fillStyle = '#8a4426'; x.fillRect(0, 0, w, h); }, [0, 1, 0], { sheen: false, lw: 1 });
        azbFace(ctx, V, [[hw, yPl, -hd], [hw + pb, yPl, -hd - pb], [hw + pb, yPl, hd + pb], [hw, yPl, hd]], pb, B.D, (x, w, h) => { x.fillStyle = '#7a3a20'; x.fillRect(0, 0, w, h); }, [0, 1, 0], { sheen: false, lw: 1 });
    }
}
function azbReflection(ctx, o, V) {
    const B = AZB, k = o.reflK ?? 0.42;
    const c = pooled('azbRefl', W, H), x = c.getContext('2d'); x.setTransform(ctx.getTransform());
    azbBodyFaces(x, V, o, true); azbKey(x, V, o.key || 0, true);
    for (const [a, b] of [[-1, 1], [1, 1], [1, -1]]) azbDrawPrim(x, V, { k: 'sph', c: [a * (B.W / 2 - 0.5), -0.48, b * (B.D / 2 - 0.5)], r: 0.5, m: AZB_MAT.brass }, { ink: 'rgba(40,24,6,0.6)' });
    // fade with distance from the contact line
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-in';
    const top = ctx.getTransform().transformPoint(new DOMPoint(V.P([0, 0, B.D / 2])[0], V.P([0, 0, B.D / 2])[1])), bot = ctx.getTransform().transformPoint(new DOMPoint(V.P([0, -B.H * 0.75, B.D / 2])[0], V.P([0, -B.H * 0.75, B.D / 2])[1]));
    x.fillStyle = lg(x, 0, top.y - 4, 0, bot.y, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k; ctx.filter = `blur(${Math.max(1, V.s * 0.08)}px)`; ctx.drawImage(c, 0, 0); ctx.filter = 'none'; ctx.restore();
}
// the inside: back and left velvet walls, the tray with its well and the glass-covered movement
function azbInside(ctx, V, o, t) {
    const B = AZB, hw = B.W / 2 - B.wall, hd = B.D / 2 - B.wall, yt = B.yt, yT = B.yTray;
    const vel = (dark, glow) => (x, w, h) => { x.fillStyle = x.createPattern(azbVelvet(), 'repeat'); x.fillRect(0, 0, w, h); x.fillStyle = lg(x, 0, 0, 0, h, [[0, `rgba(0,0,0,${dark * 0.5})`], [1, `rgba(0,0,0,${dark})`]]); x.fillRect(0, 0, w, h); if (glow) { x.fillStyle = rg(x, w * 0.6, h * 0.8, 0, w * 0.6, [[0, `rgba(255,160,120,${glow})`], [1, 'rgba(255,160,120,0)']]); x.fillRect(0, 0, w, h); } };
    azbFace(ctx, V, [[-hw, yt, -hd], [hw, yt, -hd], [hw, yT, -hd], [-hw, yT, -hd]], 2 * hw, B.tray, vel(0.35, 0.05), null, { lw: 1.2 });
    azbFace(ctx, V, [[-hw, yt, hd], [-hw, yt, -hd], [-hw, yT, -hd], [-hw, yT, hd]], 2 * hd, B.tray, vel(0.55, 0), null, { lw: 1.2 });
    // tray (velvet) with the well cut out
    const q = [[-hw, yT, -hd], [hw, yT, -hd], [hw, yT, hd], [-hw, yT, hd]].map(V.P), R = azbRing([B.disc[0], yT, B.disc[1]], [0, 1, 0], B.holeR, 40).map(V.P);
    ctx.save(); azbPoly(ctx, q); ctx.clip();
    ctx.fillStyle = ctx.createPattern(azbVelvet(), 'repeat'); ctx.fillRect(-9000, -9000, 18000, 18000);
    const bc = V.P([0, yT, -hd]);
    ctx.fillStyle = lg(ctx, 0, bc[1], 0, V.P([0, yT, hd])[1], [[0, 'rgba(0,0,0,0.55)'], [0.5, 'rgba(0,0,0,0.15)'], [1, 'rgba(0,0,0,0.3)']]); ctx.fillRect(-9000, -9000, 18000, 18000);
    // the well: dark, a brass collar
    ctx.beginPath(); R.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    const hc = V.P([B.disc[0], yT, B.disc[1]]); ctx.fillStyle = rg(ctx, hc[0], hc[1] - (R[10][1] - hc[1]) * 0.2, 0, Math.abs(R[0][0] - hc[0]) * 1.1, [[0, '#0c0504'], [0.85, '#1a0a06'], [1, '#2a120a']]); ctx.fill();
    ctx.lineWidth = Math.max(1.5, V.s * 0.22); ctx.strokeStyle = azbGoldG(ctx, R[20][0], 0, R[0][0], 0); ctx.stroke(); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(30,14,4,0.9)'; ctx.stroke();
    ctx.restore();
    azbMovement(ctx, V, o, t);
    // the inside is dark while the lid is nearly shut
    const shut = 1 - smooth(clamp((o.lid || 0) / 0.9)); if (shut > 0.01) { const Q = [[-hw, yt, -hd], [hw, yt, -hd], [hw, yt, hd], [-hw, yt, hd]].map(V.P); azbPoly(ctx, Q); ctx.fillStyle = `rgba(6,2,2,${0.85 * shut})`; ctx.fill(); }
}
// the movement under glass: a pinned brass drum turning against a steel comb; a tooth rings (blurs) on each lead note
function azbMovement(ctx, V, o, t) {
    const B = AZB, yT = B.yTray, x0 = -B.W / 2 + B.wall + 0.6, x1 = -2.6, z0 = -B.D / 2 + B.wall + 0.5, z1 = -1.3, play = o.play ?? 1;
    // bedplate
    azbFace(ctx, V, [[x0, yT + 0.05, z0], [x1, yT + 0.05, z0], [x1, yT + 0.05, z1], [x0, yT + 0.05, z1]], x1 - x0, z1 - z0, (x, w, h) => { x.fillStyle = lg(x, 0, 0, w, h, [[0, '#7a5a22'], [0.5, '#c9a052'], [1, '#6a4a18']]); x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(40,24,6,0.6)'; x.lineWidth = 3; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(0, h * i / 6); x.lineTo(w, h * i / 6); x.stroke(); } }, null, { lw: 1.2 });
    // drum (axis along x) with pins
    const dz = lerp(z0, z1, 0.38), dy = yT + 0.85, rr = 0.7, ang = (o.drum ?? t * 1.4) * play;
    azbDrawPrim(ctx, V, { k: 'cyl', a: [x0 + 0.5, dy, dz], b: [x1 - 0.5, dy, dz], ra: rr, rb: rr, m: AZB_MAT.brass, n: 20 }, { ink: 'rgba(40,24,6,0.7)' });
    const r = rngFrom(17); for (let i = 0; i < 70; i++) { const px = lerp(x0 + 0.7, x1 - 0.7, r()), a = r() * TAU + ang; if (Math.cos(a) < 0.1) continue; const p = V.P([px, dy + Math.sin(a) * rr * 1.04, dz + Math.cos(a) * rr * 1.04]); ctx.fillStyle = 'rgba(250,240,220,0.9)'; ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(0.6, V.s * 0.05), 0, TAU); ctx.fill(); }
    // comb: steel teeth from a bar in front of the drum, tips touching it; the tooth of each lead note rings
    const nT = 18, cz = dz + rr + 0.15, bar = [[x0 + 0.5, yT + 0.6, cz + 1.1], [x1 - 0.5, yT + 0.6, cz + 1.1]];
    const notes = (BM.lead_notes || []).filter(n => n.t <= t && t - n.t < 0.5);
    for (let i = 0; i < nT; i++) { const fx = lerp(x0 + 0.7, x1 - 0.7, i / (nT - 1)); let vib = 0; for (const n of notes) if (Math.abs((n.midi % nT) - i) < 0.5) vib = Math.max(vib, Math.exp(-(t - n.t) / 0.15));
        const a = V.P([fx, yT + 0.6, cz + 1.0]), b = V.P([fx, yT + 0.68 + vib * 0.05 * Math.sin(t * 160), cz + 0.05]);
        ctx.strokeStyle = vib > 0.05 ? `rgba(240,248,255,${0.6 + 0.4 * vib})` : '#9aa2ac'; ctx.lineWidth = Math.max(0.8, V.s * 0.11) * (1 + vib * 0.8); ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    azbDrawPrim(ctx, V, { k: 'cyl', a: bar[0], b: bar[1], ra: 0.28, rb: 0.28, m: AZB_MAT.steel, n: 8 }, { ink: 'rgba(30,30,36,0.7)' });
    // the glass cover: a pale sheen and a sharp reflection streak, gilt frame
    const g = [[x0, yT + 1.75, z0], [x1, yT + 1.75, z0], [x1, yT + 1.75, z1], [x0, yT + 1.75, z1]].map(V.P);
    ctx.save(); azbPoly(ctx, g); ctx.fillStyle = 'rgba(200,220,240,0.08)'; ctx.fill(); ctx.clip();
    ctx.fillStyle = lg(ctx, g[0][0], g[0][1], g[2][0], g[2][1], [[0, 'rgba(255,255,255,0)'], [0.34, 'rgba(255,255,255,0)'], [0.38, 'rgba(255,255,255,0.35)'], [0.44, 'rgba(255,255,255,0.06)'], [0.5, 'rgba(255,255,255,0)']]); ctx.fillRect(-9000, -9000, 18000, 18000); ctx.restore();
    azbPoly(ctx, g); ctx.lineWidth = Math.max(1.2, V.s * 0.16); ctx.strokeStyle = azbGoldG(ctx, g[0][0], g[0][1], g[2][0], g[2][1]); ctx.stroke();
    // the glass's front edge stands on four little brass posts
    for (const p of [[x0, z1], [x1, z1]]) { const a = V.P([p[0], yT, p[1]]), b = V.P([p[0], yT + 1.75, p[1]]); ctx.strokeStyle = '#b8862e'; ctx.lineWidth = Math.max(1, V.s * 0.12); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
}
// the turntable: spindle, a brass disc whose bead ring and engraved rosette turn (the turning is visible)
function azbTurntable(ctx, V, y, phi, o) {
    const B = AZB, c = [B.disc[0], y, B.disc[1]];
    // the mechanism that carries it (drawn bottom-up, we look down on it): a fixed sleeve rising from the well floor with
    // a collar, the spindle sliding out of it, and a flared hub under a stepped disc, so the turntable never floats
    const yF = B.y0 + 0.4, ink = { ink: 'rgba(40,24,6,0.75)' }, cyl = (y0, y1, ra, rb, n = 16, m = AZB_MAT.brass) => { if (y1 - y0 > 0.02) azbDrawPrim(ctx, V, { k: 'cyl', a: [c[0], y0, c[2]], b: [c[0], y1, c[2]], ra, rb, m, n }, ink); };
    const ySl = Math.min(y - 0.75, B.yTray - 0.35);
    cyl(yF, yF + 0.3, 1.3, 1.1, 20);                       // the boss on the floor
    if (ySl > yF + 0.3) { cyl(yF + 0.3, ySl, 0.8, 0.8); cyl(ySl - 0.18, ySl, 0.98, 0.98, 20); }
    cyl(Math.max(yF + 0.3, ySl), y - 0.55, 0.52, 0.52, 14);   // the spindle
    cyl(y - 0.62, y - 0.18, 0.62, 1.3, 20);                 // the flared hub
    cyl(y - 0.18, y, B.discR * 0.86, B.discR * 0.9, 40);   // the disc's underside step
    azbDrawPrim(ctx, V, { k: 'cyl', a: [c[0], y, c[2]], b: [c[0], y + B.discT, c[2]], ra: B.discR, rb: B.discR, m: AZB_MAT.brass, n: 40 }, { ink: 'rgba(40,24,6,0.85)' });
    const top = azbRing([c[0], y + B.discT, c[2]], [0, 1, 0], B.discR, 48).map(V.P), cc = V.P([c[0], y + B.discT, c[2]]);
    ctx.save(); ctx.beginPath(); top.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    ctx.fillStyle = rg(ctx, cc[0] - (top[12][0] - cc[0]) * 0.3, cc[1] - 4, 2, Math.abs(top[0][0] - cc[0]) * 1.2, [[0, '#fff2c0'], [0.35, '#d8aa4a'], [0.8, '#9a6a1e'], [1, '#5a3c0e']]); ctx.fill();
    ctx.strokeStyle = 'rgba(40,24,6,0.9)'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.clip();
    // engraved rings and an eight-petal rosette that turns with phi
    for (const k of [0.82, 0.6]) { const R = azbRing([c[0], y + B.discT, c[2]], [0, 1, 0], B.discR * k, 48).map(V.P); ctx.beginPath(); R.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.strokeStyle = 'rgba(90,56,12,0.55)'; ctx.lineWidth = 1.3; ctx.stroke(); }
    for (let i = 0; i < 8; i++) { const a = phi + i / 8 * TAU, p = V.P([c[0] + Math.cos(a) * B.discR * 0.6, y + B.discT, c[2] - Math.sin(a) * B.discR * 0.6]); ctx.strokeStyle = 'rgba(110,70,16,0.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cc[0], cc[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); }
    ctx.restore();
    // bead ring on the rim (turns)
    for (let i = 0; i < 32; i++) { const a = phi + i / 32 * TAU, p = V.P([c[0] + Math.cos(a) * B.discR * 0.91, y + B.discT + 0.02, c[2] - Math.sin(a) * B.discR * 0.91]), r = Math.max(0.6, p[3] * 0.13);
        ctx.fillStyle = rg(ctx, p[0] - r * 0.3, p[1] - r * 0.3, 0, r * 1.2, [[0, '#fff6d0'], [0.5, '#c8962e'], [1, '#5a3c0e']]); ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fill(); }
}
// the key: a brass rosette on the right side, a shaft, and a butterfly bow that turns about the shaft
function azbKey(ctx, V, ang, mirror) {
    const B = AZB, my = p => mirror ? [p[0], -p[1], p[2]] : p, ky = B.y0 + B.H * 0.42, x0 = B.W / 2, kz = 0.6;
    const ros = azbRing([x0 + 0.02, ky, kz], [1, 0, 0], 0.85, 28).map(p => V.P(my(p)));
    ctx.save(); azbPoly(ctx, ros); const rc = V.P(my([x0 + 0.02, ky, kz]));
    ctx.fillStyle = rg(ctx, rc[0] - 3, rc[1] - 3, 1, Math.abs(ros[0][1] - rc[1]) * 1.3 + 2, [[0, '#fff0b8'], [0.5, '#c4922e'], [1, '#4e3208']]); ctx.fill(); ctx.strokeStyle = 'rgba(40,24,6,0.9)'; ctx.lineWidth = 1.3; ctx.stroke(); ctx.restore();
    const sh = { k: 'cyl', a: my([x0, ky, kz]), b: my([x0 + 1.25, ky, kz]), ra: 0.17, rb: 0.17, m: AZB_MAT.brass, n: 10 };
    // the bow: two lobes in the y-z plane, turned by ang; drawn as a thick flat plate (back face, edge, front face)
    const bow = dx => { const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40 * TAU, rr = 0.26 + 1.12 * Math.pow(Math.abs(Math.sin(u)), 1.6); const a = u + ang; pts.push(my([x0 + dx, ky + Math.sin(a) * rr * 0.9, kz + Math.cos(a) * rr * 0.9])); } return pts; };
    const back = bow(1.25).map(V.P), front = bow(1.5).map(V.P), facing = V.nz(mirror ? [1, 0, 0] : [1, 0, 0]) > 0;
    azbDrawPrim(ctx, V, sh, { ink: 'rgba(40,24,6,0.8)' });
    ctx.save(); ctx.fillStyle = '#5a3c0e'; azbPoly(ctx, azbHull(back.concat(front).map(p => [p[0], p[1]]))); ctx.fill();
    azbPoly(ctx, facing ? front : back); const fc = facing ? front : back; let mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9; for (const p of fc) { mnx = Math.min(mnx, p[0]); mxx = Math.max(mxx, p[0]); mny = Math.min(mny, p[1]); mxy = Math.max(mxy, p[1]); }
    ctx.fillStyle = azbGoldG(ctx, mnx, mny, mxx, mxy); ctx.fill(); ctx.strokeStyle = 'rgba(40,24,6,0.9)'; ctx.lineWidth = 1.4; ctx.stroke();
    const hub = V.P(my([x0 + 1.52, ky, kz])); ctx.fillStyle = '#e8c870'; ctx.beginPath(); ctx.arc(hub[0], hub[1], Math.max(1, hub[3] * 0.18), 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
}
// the lid: outer top with a marquetry medallion, edges with a gilt bead, the inside with velvet, a mirror in a gilt frame,
// and two brass knuckle hinges on the back edge. The mirror reflects the dancers (mirrored in the lid's plane).
function azbLid(ctx, V, o, th, Lt, yDisc, phi) {
    const B = AZB, hw = B.W / 2 + B.ov, hd = B.D / 2 + B.ov, yt = B.yt, T = B.lidT, zf = hd, zb = -hd;
    const P = p => Lt(p), N = n => azbLidN(th, n);
    const faces = [];
    // outer top
    faces.push({ n: N([0, 1, 0]), c3: [[-hw, yt + T, zb], [hw, yt + T, zb], [hw, yt + T, zf], [-hw, yt + T, zf]].map(P), fw: 2 * hw, fh: 2 * hd, fill: (x, w, h) => { azbWoodFill(260, 90)(x, w, h); azbString(x, w, h, 40); azbString(x, w, h, 70, 3); azbMedallion(x, w / 2, h / 2, w * 0.2, h * 0.27, 5); } });
    // front edge
    faces.push({ n: N([0, 0, 1]), c3: [[-hw, yt + T, zf], [hw, yt + T, zf], [hw, yt, zf], [-hw, yt, zf]].map(P), fw: 2 * hw, fh: T, fill: (x, w, h) => { azbWoodFill(40, 520, 0.5)(x, w, h); x.fillStyle = lg(x, 0, 0, 0, h, [[0, 'rgba(255,220,180,0.25)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.3)']]); x.fillRect(0, 0, w, h); x.strokeStyle = azbGoldG(x, 0, 0, w, 0); x.lineWidth = h * 0.1; x.beginPath(); x.moveTo(0, h * 0.55); x.lineTo(w, h * 0.55); x.stroke(); for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(255,236,170,0.55)'; x.beginPath(); x.arc((i + 0.5) / 60 * w, h * 0.55, h * 0.06, 0, TAU); x.fill(); } } });
    // right edge
    faces.push({ n: N([1, 0, 0]), c3: [[hw, yt + T, zf], [hw, yt + T, zb], [hw, yt, zb], [hw, yt, zf]].map(P), fw: 2 * hd, fh: T, fill: (x, w, h) => { azbWoodFill(700, 520, 0.5)(x, w, h); x.fillStyle = lg(x, 0, 0, 0, h, [[0, 'rgba(255,220,180,0.2)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.3)']]); x.fillRect(0, 0, w, h); x.strokeStyle = azbGoldG(x, 0, 0, w, 0); x.lineWidth = h * 0.1; x.beginPath(); x.moveTo(0, h * 0.55); x.lineTo(w, h * 0.55); x.stroke(); } });
    // inside (seen when open): top of the picture = the front edge
    const mi = 2.0;   // mirror inset
    faces.push({ n: N([0, -1, 0]), inner: true, c3: [[-hw, yt, zf], [hw, yt, zf], [hw, yt, zb], [-hw, yt, zb]].map(P), fw: 2 * hw, fh: 2 * hd, fill: (x, w, h) => { x.fillStyle = x.createPattern(azbVelvet(), 'repeat'); x.fillRect(0, 0, w, h); x.fillStyle = lg(x, 0, 0, 0, h, [[0, 'rgba(0,0,0,0.25)'], [1, 'rgba(0,0,0,0.55)']]); x.fillRect(0, 0, w, h); } });
    const vis = faces.filter(f => V.nz(f.n) > 0).sort((a, b) => (a.c3.reduce((s, p) => s + V.P(p)[2], 0)) - (b.c3.reduce((s, p) => s + V.P(p)[2], 0)));
    for (const f of vis) {
        azbFace(ctx, V, f.c3, f.fw, f.fh, f.fill, f.n, { sheenPh: 2.4 });
        if (f.inner) {   // the mirror
            const m3 = [[-hw + mi, yt - 0.01, zf - mi * 0.9], [hw - mi, yt - 0.01, zf - mi * 0.9], [hw - mi, yt - 0.01, zb + mi * 1.2], [-hw + mi, yt - 0.01, zb + mi * 1.2]].map(P), q = m3.map(V.P);
            ctx.save(); azbPoly(ctx, q); ctx.clip();
            ctx.fillStyle = lg(ctx, q[0][0], q[0][1], q[2][0], q[2][1], [[0, '#a8b6c4'], [0.5, '#5e6a78'], [1, '#3a3c44']]); ctx.fillRect(-9000, -9000, 18000, 18000);
            // the room's window, cold, in the glass
            ctx.fillStyle = 'rgba(220,235,255,0.18)'; ctx.beginPath(); ctx.moveTo(lerp(q[0][0], q[1][0], 0.55), lerp(q[0][1], q[1][1], 0.55)); ctx.lineTo(lerp(q[0][0], q[1][0], 0.75), lerp(q[0][1], q[1][1], 0.75)); ctx.lineTo(lerp(q[3][0], q[2][0], 0.7), lerp(q[3][1], q[2][1], 0.7)); ctx.lineTo(lerp(q[3][0], q[2][0], 0.5), lerp(q[3][1], q[2][1], 0.5)); ctx.closePath(); ctx.fill();
            // the dancers and the turntable, reflected in the lid's plane
            if (o.dancers !== false && (o.rise ?? 0) > 0.02) {
                const n = azbNorm(N([0, -1, 0])), h0 = P([0, yt, zb]), refl = p => { const d = azbDot(azbSub(p, h0), n); return azbSub(p, [n[0] * 2 * d, n[1] * 2 * d, n[2] * 2 * d]); };
                const rd = d => { const k = 2 * azbDot(d, n); return [d[0] - n[0] * k, d[1] - n[1] * k, d[2] - n[2] * k]; };
                const prims = azbCoupleWorld(phi, yDisc + B.discT).map(p => p.k === 'sph' ? Object.assign({}, p, { c: refl(p.c) }, p.face ? { face: Object.assign({}, p.face, { dir: rd(p.face.dir) }) } : {}, p.hairDir ? { hairDir: rd(p.hairDir) } : {}) : Object.assign({}, p, { a: refl(p.a), b: refl(p.b) }));
                ctx.save(); ctx.globalAlpha = 0.6; azbDrawPrims(ctx, V, prims, { glow: o.glow || 0, ink: 'rgba(30,30,40,0.35)' }); ctx.restore();
                ctx.fillStyle = 'rgba(120,140,170,0.22)'; ctx.fillRect(-9000, -9000, 18000, 18000);
            }
            ctx.fillStyle = lg(ctx, q[0][0], q[0][1], q[2][0], q[2][1], [[0, 'rgba(255,255,255,0)'], [0.28, 'rgba(255,255,255,0.0)'], [0.32, 'rgba(255,255,255,0.22)'], [0.4, 'rgba(255,255,255,0.03)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(-9000, -9000, 18000, 18000);
            ctx.restore();
            azbPoly(ctx, q); ctx.lineWidth = Math.max(2, V.s * 0.42); ctx.strokeStyle = '#2a1606'; ctx.stroke(); ctx.lineWidth = Math.max(1.5, V.s * 0.3); ctx.strokeStyle = azbGoldG(ctx, q[0][0], q[0][1], q[2][0], q[2][1]); ctx.stroke();
            ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,245,200,0.7)'; ctx.stroke();
        }
    }
    // the hinges: brass knuckles on the back edge (seen once the lid is up)
    if (th > 0.3) for (const hx of [-B.W * 0.3, B.W * 0.3]) azbDrawPrim(ctx, V, { k: 'cyl', a: [hx - 1.1, yt, -B.D / 2 - B.ov * 0.5], b: [hx + 1.1, yt, -B.D / 2 - B.ov * 0.5], ra: 0.32, rb: 0.32, m: AZB_MAT.brass, n: 12 }, { ink: 'rgba(40,24,6,0.8)' });
}
