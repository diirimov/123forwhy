// ============================================================================
// THE STROKE V3 · hands that touch things.
// V2 drew every hand in SIDE view (bd5 b5Hand). In the wide shots that made fingers cross over mugs and each other,
// and in close-ups the hand read as a wooden mannequin. V3 adds hands seen from the BACK (dorsal view), which is how
// a front camera sees a hand that holds something:
//   st3HandTop   a dorsal hand (wrist at the origin, fingers along +x): knuckles, tendons, nails, joint creases,
//                fingers that curl with foreshortening (a curled finger gets shorter and its nail disappears);
//   st3MugWrap   a hand round the side of a mug, seen from the front: the back of the hand on the mug's side, the
//                four fingers wrapping the front of the cylinder along its ellipse (so they never cross), a contact
//                shadow under each finger, the thumb up toward the rim;
//   st3HandleGrip the fingers hooked through a mug's handle, the thumb on top of it;
//   st3PhoneHand a phone pressed to the ear, the fingers up its back, the thumb on its edge.
// All of them ink first (the union grown by the line width), then skin, then details, like the rest of the rig.
// ============================================================================
'use strict';
const ST3_INK = '#24160f';
function st3SkinFill(ctx, S, x0, y0, x1, y1) { return lg(ctx, x0, y0, x1, y1, [[0, S.light], [0.55, S.base], [1, ttHex(mix(S.base, S.dark, 0.4))]]); }
// a stroked centre-line "band" (finger/thumb) with ink outline: pts [[x,y]...], widths per point
function st3BandPath(ctx, pts, w) {
    // polygon around a polyline with per-point half widths, round cap at the tip
    const L = [], R = [];
    for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], an = Math.atan2(b[1] - a[1], b[0] - a[0]), n = [-Math.sin(an), Math.cos(an)];
        L.push([pts[i][0] + n[0] * w[i], pts[i][1] + n[1] * w[i]]); R.push([pts[i][0] - n[0] * w[i], pts[i][1] - n[1] * w[i]]);
    }
    const e = pts[pts.length - 1], p = pts[pts.length - 2], ae = Math.atan2(e[1] - p[1], e[0] - p[0]);
    ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (let i = 1; i < L.length; i++) ctx.lineTo(L[i][0], L[i][1]);
    ctx.arc(e[0], e[1], w[w.length - 1], ae + Math.PI / 2, ae - Math.PI / 2, true);
    for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    const s0 = pts[0], a0 = Math.atan2(pts[1][1] - s0[1], pts[1][0] - s0[0]); ctx.arc(s0[0], s0[1], w[0], a0 - Math.PI / 2, a0 + Math.PI / 2, true); ctx.closePath();
}
function st3Band(ctx, pts, w, S, o = {}) {
    const gw = o.grow ?? 3.2;
    ctx.fillStyle = ST3_INK; st3BandPath(ctx, pts, w.map(v => v + gw)); ctx.fill();
    const a = pts[0], b = pts[pts.length - 1], an = Math.atan2(b[1] - a[1], b[0] - a[0]), n = [-Math.sin(an), Math.cos(an)], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], r = Math.max(...w);
    const up = o.lightUp ?? -1;   // which normal side is lit
    ctx.fillStyle = lg(ctx, m[0] + n[0] * r * up, m[1] + n[1] * r * up, m[0] - n[0] * r * up, m[1] - n[1] * r * up, [[0, S.light], [0.45, S.base], [1, ttHex(mix(S.base, S.dark, 0.45))]]);
    st3BandPath(ctx, pts, w); ctx.fill();
}
function st3Nail(ctx, x, y, ang, len, wid, S, k = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha *= k;
    ctx.fillStyle = ttHex(mix(S.light, '#ffd8d0', 0.35)); ctx.beginPath(); ctx.roundRect(-len, -wid, len * 1.05, wid * 2, wid * 0.9); ctx.fill();
    ctx.strokeStyle = col(S.dark, 0.45); ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.roundRect(-len * 0.8, -wid * 0.6, len * 0.5, wid * 0.45, 2); ctx.fill();
    ctx.restore();
}
// ---------------------------------------------------------------- dorsal hand
// o: x, y, ang (fingers' direction), s, S (skin), curl[4] 0..1 (0 flat, 1 fist), tcurl, spread, mir (+1: thumb on the
// -y side of the hand's axis, i.e. a right hand seen from the back with the fingers pointing +x... use -1 to mirror),
// sq (0..1 extra foreshortening along the axis, e.g. a hand lying on a table seen low), wrist (draw a bare wrist, len)
const ST3_F = [ // base (x, y) on the knuckle line, phalanx lengths, width
    { b: [112, -34], L: [48, 30, 24], w: 13.5 },   // index
    { b: [119, -11], L: [54, 33, 25], w: 14 },     // middle
    { b: [116, 12], L: [50, 31, 24], w: 13 },    // ring
    { b: [106, 33], L: [39, 25, 21], w: 11.4 }];   // little
function st3HandTopParts(o) {
    const curl = o.curl || [0.15, 0.15, 0.18, 0.22], sp = o.spread ?? 0.2, sq = 1 - (o.sq || 0);
    const fing = ST3_F.map((f, i) => {
        const a0 = (i - 1.4) * 0.09 * (0.6 + sp * 2), c = clamp(curl[i]);
        const th = [c * 0.55 * Math.PI / 2, c * 1.15 * Math.PI / 2, c * 0.85 * Math.PI / 2];
        let x = f.b[0] * sq, y = f.b[1], cum = 0; const pts = [[x, y]], ws = [f.w], vis = [];
        for (let j = 0; j < 3; j++) { cum += th[j]; const pl = f.L[j] * Math.max(0.0, Math.cos(Math.min(cum, Math.PI / 2))) * sq + (cum > 1.2 ? 4 : 0);
            x += Math.cos(a0) * pl; y += Math.sin(a0) * pl; pts.push([x, y]); ws.push(f.w * (1 - 0.1 * (j + 1))); vis.push(cum); }
        return { pts, ws, cum, a0 };
    });
    return { fing };
}
function st3HandTop(ctx, o) {
    const S = o.S || o.skin, s = o.s || 1, mir = o.mir ?? 1, sq = 1 - (o.sq || 0), tc = clamp(o.tcurl ?? 0.25);
    const { fing } = st3HandTopParts(o);
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.ang || 0); ctx.scale(s, s * mir); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const backP = () => { ctx.beginPath(); ctx.moveTo(-4, -23); ctx.bezierCurveTo(36 * sq, -30, 80 * sq, -48, 110 * sq, -47); ctx.bezierCurveTo(126 * sq, -42, 128 * sq, 30, 110 * sq, 44);
        ctx.bezierCurveTo(78 * sq, 46, 36 * sq, 30, -4, 23); ctx.closePath(); };
    const wl = o.wrist ?? 60;
    const thumbPts = () => { const a = -1.05 + tc * 0.75, b0 = [24 * sq, -10]; const p1 = [b0[0] + Math.cos(a) * 54 * sq, b0[1] + Math.sin(a) * 54], a2 = a + 0.5 + tc * 0.9, p2 = [p1[0] + Math.cos(a2) * 34 * sq * Math.cos(tc * 0.8), p1[1] + Math.sin(a2) * 34], a3 = a2 + 0.3 + tc * 0.8, p3 = [p2[0] + Math.cos(a3) * 26 * sq * Math.cos(tc), p2[1] + Math.sin(a3) * 26]; return [b0, p1, p2, p3]; };
    const tp = thumbPts(), tw = [19, 15.5, 13, 11];
    const drawThumb = (pass) => { if (pass === 'ink') { ctx.fillStyle = ST3_INK; st3BandPath(ctx, tp, tw.map(v => v + 3.2)); ctx.fill(); } else { ctx.fillStyle = st3SkinFill(ctx, S, 0, -80, 0, 0); st3BandPath(ctx, tp, tw); ctx.fill(); } };
    const thumbUnder = (o.thumbUnder ?? false);
    // ink pass
    ctx.fillStyle = ST3_INK;
    if (wl > 0) { b5Cap(ctx, -wl, 0, 22, 0, 0, 23, 3.2); ctx.fill(); }
    backP(); ctx.lineWidth = 6.4; ctx.strokeStyle = ST3_INK; ctx.stroke(); ctx.fill();
    for (const f of fing) { st3BandPath(ctx, f.pts, f.ws.map(v => v + 3.2)); ctx.fill(); }
    if (!thumbUnder) drawThumb('ink');
    // skin pass
    if (wl > 0) { ctx.fillStyle = st3SkinFill(ctx, S, 0, -34, 0, 34); b5Cap(ctx, -wl, 0, 22, 0, 0, 23); ctx.fill(); }
    if (!thumbUnder) drawThumb('skin');
    ctx.fillStyle = st3SkinFill(ctx, S, 0, -46, 0, 46); backP(); ctx.fill();
    // fingers (little first, index on top), each with its own gradient across
    for (let i = 3; i >= 0; i--) { const f = fing[i]; ctx.fillStyle = ST3_INK; st3BandPath(ctx, f.pts, f.ws.map(v => v + 2.4)); ctx.fill(); ctx.fillStyle = st3SkinFill(ctx, S, 0, f.pts[0][1] - 14, 0, f.pts[0][1] + 14); st3BandPath(ctx, f.pts, f.ws); ctx.fill(); }
    // details: tendons, knuckles, creases, nails
    ctx.strokeStyle = col(S.dark, 0.1); ctx.lineWidth = 2.5;
    for (const f of fing.slice(0, 3)) { ctx.beginPath(); ctx.moveTo(8, f.pts[0][1] * 0.35); ctx.quadraticCurveTo(60 * sq, f.pts[0][1] * 0.8, f.pts[0][0] - 8, f.pts[0][1]); ctx.stroke(); }
    for (const f of fing) { const [kx, ky] = f.pts[0]; ctx.strokeStyle = col(S.dark, 0.22); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(kx - 4, ky, 8, -1.2, 1.2); ctx.stroke(); }
    for (const f of fing) { for (const j of [1, 2]) { const [jx, jy] = f.pts[j], an = Math.atan2(f.pts[j + 1][1] - f.pts[j - 1][1], f.pts[j + 1][0] - f.pts[j - 1][0]), w = f.ws[j] * 0.55;
            ctx.strokeStyle = col(S.dark, 0.35); ctx.lineWidth = 1.8; for (const d of [-2.5, 2.5]) { ctx.beginPath(); ctx.moveTo(jx - Math.sin(an) * w + Math.cos(an) * d, jy + Math.cos(an) * w + Math.sin(an) * d); ctx.quadraticCurveTo(jx + Math.cos(an) * (d + 3), jy + Math.sin(an) * (d + 3), jx + Math.sin(an) * w + Math.cos(an) * d, jy - Math.cos(an) * w + Math.sin(an) * d); ctx.stroke(); } }
        const e = f.pts[3], p = f.pts[2], an = Math.atan2(e[1] - p[1], e[0] - p[0]), vis = 1 - clamp((f.cum - 1.0) / 0.5);
        if (vis > 0.05 && o.nails !== false) st3Nail(ctx, e[0], e[1], an, 15 * Math.max(0.4, Math.cos(Math.min(f.cum, 1.4))), f.ws[3] * 0.62, S, vis); }
    // the gaps between fingers: a soft shade where they meet the back of the hand
    ctx.strokeStyle = col(S.dark, 0.25); ctx.lineWidth = 2.4; for (let i = 0; i < 3; i++) { const a = fing[i].pts[0], b = fing[i + 1].pts[0]; ctx.beginPath(); ctx.moveTo((a[0] + b[0]) / 2 - 10, (a[1] + b[1]) / 2); ctx.lineTo((a[0] + b[0]) / 2 + 6, (a[1] + b[1]) / 2); ctx.stroke(); }
    if (!thumbUnder) { const e = tp[3], p = tp[2]; st3Nail(ctx, e[0], e[1], Math.atan2(e[1] - p[1], e[0] - p[0]), 16, 7.5, S, 1 - clamp((tc - 0.7) / 0.3));
        ctx.strokeStyle = col(S.dark, 0.3); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(tp[1][0], tp[1][1], 10, 0.2, 1.5); ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- a hand round the side of a mug (stMug2 units)
// (mx, my) mug base centre, ms mug scale, sd = -1 (hand on the mug's left side) / +1 (right); o.v = height of the hand
// centre on the mug (0 base .. 1 rim), o.wrap 0..1 (how far round the front the fingers reach), o.tremor offset (dx,dy)
function st3MugWrapPts(mx, my, ms, sd, o = {}) {
    const r = ST_MUG.r, h = ST_MUG.h, v = o.v ?? 0.5;
    return { wrist: [mx + sd * (r + 70) * ms, my + (-h * (v - 0.26)) * ms], knuckle: [mx + sd * (r + 6) * ms, my - h * v * ms] };
}
function st3MugWrap(ctx, mx, my, ms, sd, S, o = {}) {
    const r = ST_MUG.r, h = ST_MUG.h, ry = r * ST_MUG.ry, v = o.v ?? 0.5, wrap = o.wrap ?? 1, tilt = o.tilt || 0;
    ctx.save(); ctx.translate(mx, my); ctx.rotate(tilt); ctx.scale(ms, ms); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const yc = -h * v, fw = [12.5, 13, 12.2, 10.6], ys = [yc - 30, yc - 5, yc + 20, yc + 42], Ls = [1.25, 1.36, 1.26, 1.02].map(k => k * r * (0.45 + 0.55 * wrap));
    const R = r + 4;
    const fingerPts = i => { const th = Ls[i] / R, pts = []; for (let k = 0; k <= 12; k++) { const ph = th * k / 12; pts.push([sd * R * Math.cos(ph), ys[i] + ry * 0.9 * Math.sin(ph) - k * 0.3]); } pts.unshift([sd * (R + 16), ys[i] - 4]); return pts; };
    // contact shadows on the glaze under each finger
    ctx.save(); ctx.beginPath(); ctx.rect(-r, -h, 2 * r, h + ry); ctx.clip();
    for (let i = 0; i < 4; i++) { const p = fingerPts(i); ctx.strokeStyle = 'rgba(40,20,10,0.28)'; ctx.lineWidth = fw[i] * 2 + 6; ctx.beginPath(); ctx.moveTo(p[1][0], p[1][1] + 8); for (const q of p.slice(2)) ctx.lineTo(q[0], q[1] + 8); ctx.stroke(); }
    ctx.restore();
    // back of the hand, on the side of the mug, turned away (narrow), from the knuckles down/out to the wrist
    const back = () => { ctx.beginPath(); ctx.moveTo(sd * (R + 8), yc - 50); ctx.bezierCurveTo(sd * (R + 30), yc - 52, sd * (R + 50), yc - 24, sd * (R + 54), yc + 16);
        ctx.bezierCurveTo(sd * (R + 56), yc + 44, sd * (R + 40), yc + 60, sd * (R + 16), yc + 54); ctx.bezierCurveTo(sd * (R + 2), yc + 40, sd * (R - 2), yc - 20, sd * (R + 8), yc - 50); ctx.closePath(); };
    const tb = [sd * (R + 22), yc - 30], t1 = [sd * (R + 6), yc - 62], t2 = [sd * (r * 0.82), Math.max(-h + 12, yc - 74)], t3 = [sd * (r * 0.56), Math.max(-h + 16, yc - 78)], TP = [tb, t1, t2, t3], TW = [17, 14.5, 12.5, 10.5];
    const wr = [sd * (r + 70), -h * (v - 0.26) + 26];
    ctx.fillStyle = ST3_INK; b5Cap(ctx, wr[0], wr[1], 27, sd * (R + 30), yc + 22, 32, 3.2); ctx.fill(); back(); ctx.lineWidth = 6.4; ctx.strokeStyle = ST3_INK; ctx.stroke(); ctx.fill();
    ctx.fillStyle = st3SkinFill(ctx, S, sd * (R + 60), yc, sd * R, yc); b5Cap(ctx, wr[0], wr[1], 27, sd * (R + 30), yc + 22, 32); ctx.fill(); back(); ctx.fill();
    // fingers, little (bottom) first so each upper finger overlaps the one below a little
    for (let i = 3; i >= 0; i--) { const p = fingerPts(i), w = p.map((_, k) => fw[i] * (1 - 0.22 * k / p.length));
        st3Band(ctx, p, w, S, { lightUp: -1 });
        // joint creases (at about 45 % and 75 % of the finger), knuckle highlight, the nail at the tip
        for (const f of [0.55]) { const k = Math.round(f * (p.length - 1)), q = p[k], q2 = p[Math.min(p.length - 1, k + 1)], an = Math.atan2(q2[1] - q[1], q2[0] - q[0]);
            ctx.strokeStyle = col(S.dark, 0.25); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(q[0] - Math.sin(an) * w[k] * 0.7, q[1] + Math.cos(an) * w[k] * 0.7); ctx.quadraticCurveTo(q[0] + Math.cos(an) * 3, q[1] + Math.sin(an) * 3, q[0] + Math.sin(an) * w[k] * 0.7, q[1] - Math.cos(an) * w[k] * 0.7); ctx.stroke(); }
        const e = p[p.length - 1], pe = p[p.length - 3]; st3Nail(ctx, e[0], e[1], Math.atan2(e[1] - pe[1], e[0] - pe[0]), 13, w[w.length - 1] * 0.62, S, 0.9);
        ctx.fillStyle = col(S.light, 0.4); ellipse(ctx, p[1][0], p[1][1] - 4, 7, 5); ctx.fill(); }
    if (o.thumb !== false) { ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 800, 800); back(); ctx.clip('evenodd'); ctx.fillStyle = ST3_INK; st3BandPath(ctx, TP, TW.map(q => q + 3.2)); ctx.fill(); ctx.restore();
        ctx.fillStyle = st3SkinFill(ctx, S, 0, yc - 90, 0, yc - 30); st3BandPath(ctx, TP, TW); ctx.fill(); st3Nail(ctx, t3[0], t3[1], Math.atan2(t3[1] - t2[1], t3[0] - t2[0]), 14, 7, S); }
    // knuckle ridge shade on the back of the hand
    ctx.strokeStyle = col(S.dark, 0.25); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sd * (R + 12), yc - 46); ctx.quadraticCurveTo(sd * (R + 4), yc, sd * (R + 12), yc + 44); ctx.stroke();
    ctx.restore();
}
// the screen point where a st3MugWrap hand's wrist meets the forearm (for the arm IK target)
function st3MugWrist(mx, my, ms, sd, o = {}) { const r = ST_MUG.r, h = ST_MUG.h, v = o.v ?? 0.5, tl = o.tilt || 0, lx = sd * (r + 70), ly = -h * (v - 0.26) + 26, c = Math.cos(tl), s_ = Math.sin(tl); return [mx + (lx * c - ly * s_) * ms, my + (lx * s_ + ly * c) * ms]; }
// ---------------------------------------------------------------- fingers through the handle (handle on side sd)
function st3HandleGrip(ctx, mx, my, ms, sd, S, o = {}) {
    const r = ST_MUG.r, h = ST_MUG.h, tilt = o.tilt || 0, cl = o.close ?? 1;
    ctx.save(); ctx.translate(mx, my); ctx.rotate(tilt); ctx.scale(ms, ms); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const hx = sd * (r + 36), hy = -h * 0.52;   // handle centre
    const hk = o.hk ?? 0.8, HK = () => { ctx.translate(hx, hy); ctx.scale(hk, hk); ctx.translate(-hx, -hy); }; ctx.save(); HK();
    // back of the hand outside the handle, knuckles toward the mug
    const kx = sd * (r + 74), rot = (o.rot || 0) * sd;
    const R_ = (f) => { ctx.save(); ctx.translate(kx, hy); ctx.rotate(rot); ctx.translate(-kx, -hy); f(); ctx.restore(); };
    // V4: a compact back of the hand (no heel), knuckles on the handle, the wrist narrowing up and out of it
    const back = () => { ctx.beginPath(); ctx.moveTo(kx - sd * 6, hy - 50); ctx.bezierCurveTo(kx + sd * 22, hy - 54, kx + sd * 44, hy - 36, kx + sd * 48, hy - 6);
        ctx.bezierCurveTo(kx + sd * 50, hy + 22, kx + sd * 40, hy + 50, kx + sd * 20, hy + 56); ctx.bezierCurveTo(kx + sd * 6, hy + 58, kx - sd * 4, hy + 52, kx - sd * 6, hy + 44);
        ctx.bezierCurveTo(kx - sd * 12, hy + 10, kx - sd * 12, hy - 26, kx - sd * 6, hy - 50); ctx.closePath(); };
    const t0 = [kx + sd * 4, hy - 56], t1 = [kx - sd * 14, hy - 74], t2 = [sd * (r + 34), -h * 0.86], t3 = [sd * (r + 14), -h * 0.86 - 2];
    const rp = q => { const c = Math.cos(rot), s_ = Math.sin(rot), dx = q[0] - kx, dy = q[1] - hy; return [kx + dx * c - dy * s_, hy + dx * s_ + dy * c]; };
    const T0 = rp(t0), T1 = rp(t1);
    R_(() => { ctx.fillStyle = ST3_INK; b5Cap(ctx, kx + sd * 70, hy + 18, 20, kx + sd * 34, hy + 8, 24, 3.2); ctx.fill(); back(); ctx.lineWidth = 6.4; ctx.strokeStyle = ST3_INK; ctx.stroke();
        ctx.fillStyle = st3SkinFill(ctx, S, kx + sd * 80, hy, kx, hy); b5Cap(ctx, kx + sd * 70, hy + 18, 20, kx + sd * 34, hy + 8, 24); ctx.fill(); back(); ctx.fill();
        ctx.fillStyle = lg(ctx, kx, 0, kx + sd * 48, 0, [[0, 'rgba(60,30,20,0)'], [1, 'rgba(60,30,20,0.28)']]); back(); ctx.fill();
        ctx.strokeStyle = col(S.dark, 0.25); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(kx + sd * 4, hy - 40); ctx.quadraticCurveTo(kx - sd * 4, hy, kx + sd * 4, hy + 44); ctx.stroke(); });
    // fingers: index + middle hook through the loop (curl toward the mug), ring + little curl under the handle
    const fy = [hy - 34, hy - 8, hy + 20, hy + 44], fw = [12.5, 13, 12.2, 10.6];
    for (let i = 3; i >= 0; i--) { const reach = (i < 2 ? 1 : 0.55) * cl, p = [[kx - sd * 2, fy[i]], [kx - sd * (20 + 24 * reach), fy[i] + 2], [kx - sd * (34 + 30 * reach), fy[i] + 12 * reach], [kx - sd * (36 + 26 * reach), fy[i] + 26 * reach]];
        st3Band(ctx, p, [fw[i], fw[i] * 0.95, fw[i] * 0.85, fw[i] * 0.75], S, { lightUp: -1 });
        ctx.strokeStyle = col(S.dark, 0.35); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(p[1][0], p[1][1], fw[i] * 0.6, -2.2, -0.9); ctx.stroke(); }
    ctx.restore();
    // the outer half of the handle over the hooked fingers
    ctx.save(); ctx.beginPath(); ctx.rect(sd > 0 ? r + 34 : -r - 34 - 60, -h, 60, h); ctx.clip();
    const hp = () => { ctx.beginPath(); ctx.moveTo(sd * (r - 6), -h * 0.78); ctx.bezierCurveTo(sd * (r + 52), -h * 0.86, sd * (r + 54), -h * 0.2, sd * (r - 6), -h * 0.26); };
    const c = o.c || '#ece4d6'; hp(); ctx.strokeStyle = ST3_INK; ctx.lineWidth = 27; ctx.stroke(); hp(); ctx.strokeStyle = ttHex(mix(c, '#5a4a3a', 0.25)); ctx.lineWidth = 20; ctx.stroke(); hp(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
    // thumb pressing on the top of the handle
    ctx.save(); HK(); st3Band(ctx, [T0, T1, t2, t3], [16, 14, 12.5, 10.5], S, { lightUp: -1 }); st3Nail(ctx, t3[0], t3[1], Math.atan2(t3[1] - t2[1], t3[0] - t2[0]), 14, 7, S); ctx.restore();
    ctx.restore();
}
function st3HandleWrist(mx, my, ms, sd, o = {}) { const r = ST_MUG.r, h = ST_MUG.h, tl = o.tilt || 0, kx = sd * (r + 74), hy = -h * 0.52, rot = (o.rot || 0) * sd, dx = sd * 70, dy = 18, hk = o.hk ?? 0.8, hx = sd * (r + 36);
    const lx0 = kx + dx * Math.cos(rot) - dy * Math.sin(rot), ly0 = hy + dx * Math.sin(rot) + dy * Math.cos(rot), lx = hx + (lx0 - hx) * hk, ly = hy + (ly0 - hy) * hk, c = Math.cos(tl), s_ = Math.sin(tl); return [mx + (lx * c - ly * s_) * ms, my + (lx * s_ + ly * c) * ms]; }
// ---------------------------------------------------------------- arm specs for stFig (torso units)
// a hand wrapping the side sd of a mug at (mx, my) (mug base, torso units), scale ms; elbow explicit
function st3ArmCup(P, sd, mx, my, ms, elbow, o = {}) { const w = st3MugWrist(mx, my, ms, sd, o); return { elbow, hand: w, custom: (ctx, g, jx, jy) => st3MugWrap(ctx, mx + jx, my + jy, ms, sd, P.skin, o), tremor: o.tremor || 0 }; }
function st3ArmHandle(P, sd, mx, my, ms, elbow, o = {}) { const w = st3HandleWrist(mx, my, ms, sd, o); return { elbow, hand: w, custom: (ctx, g, jx, jy) => st3HandleGrip(ctx, mx + jx, my + jy, ms, sd, P.skin, o), tremor: o.tremor || 0 }; }
// a hand lying flat on the table (dorsal view, foreshortened): wrist at w, fingers along ang
function st3ArmFlat(P, w, ang, elbow, o = {}) { return { elbow, hand: w, custom: (ctx, g, jx, jy) => st3HandTop(ctx, Object.assign({ x: w[0] + jx, y: w[1] + jy, ang, s: o.s || 1.0, S: P.skin, curl: [0.3, 0.32, 0.36, 0.42], tcurl: 0.25, sq: 0.35, wrist: 0, mir: o.mir ?? 1 }, o.h || {})), bareWrist: true }; }
// ---------------------------------------------------------------- a phone pressed to the ear
// (x, y) = the ear centre, s = head scale, sd = the side of the head (-1 = screen-left ear); the phone's bottom leans
// toward the mouth by o.ang. The hand: back of the hand to us, fingers up the back of the phone, thumb toward the face.
function st3PhoneGeom(x, y, s, sd, o = {}) {
    const rr = sd * (o.ang ?? 0.3), off = o.off || [sd * 10, 14], P = (lx, ly) => [x + off[0] + (lx * Math.cos(rr) - ly * Math.sin(rr)) * s, y + off[1] + (lx * Math.sin(rr) + ly * Math.cos(rr)) * s];
    return { rr, P, hand: P(-sd * 6, 140), wrist: P(-sd * 6, 140 + 62), ang: -Math.PI / 2 + rr };
}
function st3PhoneHand(ctx, x, y, s, sd, S, o = {}) {
    const G = st3PhoneGeom(x, y, s, sd, o), c0 = G.P(0, 0);
    ctx.save(); ctx.translate(c0[0], c0[1]); ctx.rotate(G.rr); ctx.scale(s, s); ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(20,10,6,0.25)'; ctx.beginPath(); ctx.roundRect(-30 - sd * 10, -86, 74, 246, 16); ctx.fill();   // its shadow on the cheek
    ctx.fillStyle = ST3_INK; ctx.beginPath(); ctx.roundRect(-40, -104, 80, 262, 18); ctx.fill();
    ctx.fillStyle = lg(ctx, -36, 0, 36, 0, [[0, '#3a4450'], [0.5, '#22282f'], [1, '#14181c']]); ctx.beginPath(); ctx.roundRect(-36, -100, 72, 254, 15); ctx.fill();
    ctx.fillStyle = 'rgba(200,220,255,0.22)'; ctx.fillRect(-28, -92, 7, 236);
    ctx.fillStyle = '#0c0e10'; ellipse(ctx, sd * 14, -80, 8, 8); ctx.fill(); ctx.strokeStyle = 'rgba(160,170,180,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    st3HandTop(ctx, { x: G.wrist[0], y: G.wrist[1], ang: G.ang, s: s * 0.95, S, curl: [0.5, 0.46, 0.5, 0.6], tcurl: 0.4, spread: 0.0, mir: sd, wrist: 0, nails: true });
    return G;
}
// ---------------------------------------------------------------- the kitchen table seen from above (oiled oak)
function st3TableTop(ctx, t) {
    ctx.fillStyle = lg(ctx, 0, 0, W, H, [[0, '#c8986a'], [0.5, '#a8784c'], [1, '#6a4a2e']]); ctx.fillRect(-400, -400, W + 800, H + 800);
    ctx.lineCap = 'round';
    for (let k = -6; k <= 14; k++) { const x = k * 120 + 40; ctx.strokeStyle = 'rgba(60,34,16,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 200, -400); ctx.lineTo(x + 300, H + 400); ctx.stroke();
        for (let j = 0; j < 4; j++) { const r = rngFrom(k * 17 + j); ctx.strokeStyle = `rgba(80,46,22,${0.08 + r() * 0.1})`; ctx.lineWidth = 1.5 + r() * 2.5; const x0 = x + 20 + r() * 80; ctx.beginPath(); ctx.moveTo(x0 - 200, -400); ctx.bezierCurveTo(x0 - 30 + r() * 30, 600, x0 + 60 + r() * 30, 1300, x0 + 300, H + 400); ctx.stroke(); } }
    ctx.fillStyle = rg(ctx, 820, 260, 40, 1300, [[0, 'rgba(255,226,170,0.45)'], [1, 'rgba(255,226,170,0)']]); ctx.fillRect(-400, -400, W + 800, H + 800);
}
