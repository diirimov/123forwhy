// ============================================================================
// THE TEN PLAGUES OF EGYPT · V2 · actors: living, turnable half-figures on top of the house face engine.
//
// V1's busts were one symmetric, head-locked shape (a rectangle under a collar) and the arms were painted creases,
// so the people read as dolls. Here the body is its own rig and the head (ttFace, bust off) sits on a real neck:
//   egLife(t, seed, o)    blinks (with doubles), gaze fixations joined by ~50 ms saccades, a breathing cycle,
//                         micro head drift: everything a still face needs to look alive; deterministic per seed
//   egHalf(ctx,x,y,s,P,pose,Lt,t)  a half figure: the torso is a stack of elliptical cross-sections turned by the
//                         body yaw (front details slide, the far side compresses), trapezius slope, rounded deltoids,
//                         chest, waist taper (negative space between arm and waist), breathing (the chest lifts, the
//                         shoulders rise), shoulder shrug; the neck joins the head wherever the head moves; the usekh
//                         collar is sampled on the turned chest so it deforms with the body; IK arms (upper arm and
//                         forearm with muscle shapes, armlets, bracelets); linen whose pleats follow the body and pull
//                         toward a raised arm; the kilt with its belt
//   egHand(ctx,x,y,s,ang,P,Lt,h)   an anatomical hand: tapered fingers with three phalanges, nails, knuckle and
//                         joint creases, thenar and hypothenar pads, a two-segment thumb; FRONT view (palm or back
//                         to camera; curling fingers foreshorten and fold, as fingers do) and SIDE view (edge-on,
//                         fingers stacked and curling in the plane)
// Body-local units are the face engine's (head: eye line y=0, chin ~200, crown ~-240); the origin of egHalf is the
// sternal notch. Screen-side naming: arm 'L' is the one on the left of the picture.
// ============================================================================
'use strict';
// ---------------------------------------------------------------- life
function egLife(t, seed, o = {}) {
    const r = k => hash(seed * 31.7 + k * 7.13);
    const per = o.blinkEvery ?? (2.7 + r(1) * 1.6);
    let blink = 0;
    const bShape = x => x > 0 && x < 0.17 ? (x < 0.06 ? x / 0.06 : 1 - (x - 0.06) / 0.11) : 0;
    const off = r(2) * per, k0 = Math.floor((t + off) / per);
    for (let j = k0 - 1; j <= k0 + 1; j++) {
        const tb = j * per - off + (hash(j * 3.1 + seed) - 0.5) * per * 0.45;
        blink = Math.max(blink, bShape(t - tb));
        if (hash(j * 5.7 + seed * 2) < 0.2) blink = Math.max(blink, bShape(t - tb - 0.24));
    }
    for (const tb of (o.blinks || [])) blink = Math.max(blink, bShape(t - tb));
    if (o.noBlink) blink = 0;
    // gaze: fixations joined by quick saccades (~50 ms)
    const gr = o.gazeRate ?? (0.8 + r(3) * 0.6), gp = t * gr + r(4) * 10, gk = Math.floor(gp), gu = gp - gk;
    const tgt = k => [(hash(k * 1.7 + seed) - 0.5) * 2, (hash(k * 2.3 + seed * 3) - 0.5) * 2];
    const A = tgt(gk - 1), B = tgt(gk), sw = smooth(clamp(gu / Math.min(0.5, 0.05 * gr)));
    const amt = o.gazeAmt ?? 0.14;
    const lookX = (o.lookX ?? 0) + lerp(A[0], B[0], sw) * amt, lookY = (o.lookY ?? 0) + lerp(A[1], B[1], sw) * amt * 0.6;
    // breathing and micro head drift
    const rate = o.rate ?? 0.27, ph = Math.sin(TAU * rate * t + r(5) * 6);
    return { blink, lookX, lookY, breath: 0.5 + 0.5 * ph, br: ph, hy: fbm(t * 0.35, seed) * 0.03, hp: fbm(t * 0.3, seed + 5) * 0.022, hr: fbm(t * 0.25, seed + 9) * 0.018 };
}
// apply life to an expression (keeps explicit values; adds the micro motion)
function egLive(ex, L, k = 1) {
    const e = Object.assign({}, ex);
    e.blink = Math.max(e.blink || 0, L.blink);
    e.lookX = (e.lookX || 0) + (L.lookX - 0) * k; e.lookY = (e.lookY || 0) + L.lookY * k;
    e.yaw = (e.yaw || 0) + L.hy * k; e.pitch = (e.pitch || 0) + L.hp * k; e.roll = (e.roll || 0) + L.hr * k;
    e.breath = e.breath ?? L.breath;
    return e;
}
// ---------------------------------------------------------------- the hand
// h: { view 'front'|'side', palm (front view: palm toward camera), thumb (+1/-1: thumb on local +x / -x),
//      curl [i,m,r,p] (0 straight .. 1 fist), spread (0..1), thumbOut (0..1), thumbCurl (0..1), skin override }
// Fingers are built from round-capped strokes in passes (ink, shadow, mid tone offset to the light, highlight), so a
// finger has no seams at its joints and a folded finger cannot self-intersect. Local frame: wrist at the origin,
// fingers toward -y; palm length 100 (~10.5 cm), knuckle width 84.
function egHand(ctx, x, y, s, ang, P, Lt, h = {}) {
    const S = h.skin || P.skin, base = S.base, lite = S.light, dark = S.dark;
    const curl = h.curl || [0.25, 0.3, 0.35, 0.4], sp = h.spread ?? 0.2, th = h.thumb ?? 1, palm = !!h.palm;
    const to = clamp(h.thumbOut ?? 0.4), tc = clamp(h.thumbCurl ?? 0.25);
    const inkC = ttHex(mix(EG_INK, base, 0.2)), shd = ttHex(mix(base, dark, 0.42)), mid = palm ? ttHex(mix(base, lite, 0.14)) : base, hi = ttHex(mix(base, lite, 0.6));
    const A = ang + Math.PI / 2, lxs = Lt.x ?? 0.5, cA = Math.cos(-A), sA = Math.sin(-A);
    const Lx0 = lxs * cA + 0.6 * sA, Ly0 = lxs * sA - 0.6 * cA, Ln = Math.hypot(Lx0, Ly0) || 1, lx = Lx0 / Ln, ly = Ly0 / Ln;
    ctx.save(); ctx.translate(x, y); ctx.rotate(A); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const strokeSegs = (J, W, k0, color, dw, off, alpha) => {
        ctx.strokeStyle = color; ctx.globalAlpha = alpha;
        for (let k = k0; k < J.length - 1; k++) { const w = W[Math.min(k, W.length - 1)]; ctx.lineWidth = Math.max(0.8, dw(w)); const o = off(w);
            ctx.beginPath(); ctx.moveTo(J[k][0] + lx * o, J[k][1] + ly * o); ctx.lineTo(J[k + 1][0] + lx * o, J[k + 1][1] + ly * o); ctx.stroke(); }
        ctx.globalAlpha = 1;
    };
    const finger = (J, W, o = {}) => {
        strokeSegs(J, W, o.inkFrom || 0, o.ink || inkC, w => w + 4.6, () => 0, 1);
        strokeSegs(J, W, 0, o.shd || shd, w => w, () => 0, 1);
        strokeSegs(J, W, 0, o.mid || mid, w => w * 0.68, w => w * 0.14, 1);
        strokeSegs(J, W, 0, hi, w => w * 0.2, w => w * 0.3, o.hiA ?? 0.42);
    };
    const nail = (J, W, k) => {   // nail on segment k (the distal), when it faces the camera
        const [ax, ay] = J[k], [bx, by] = J[k + 1], L = Math.hypot(bx - ax, by - ay), w = W[Math.min(k, W.length - 1)];
        if (L < w * 0.5) return;
        const a = Math.atan2(by - ay, bx - ax), nx = lerp(ax, bx, 0.62), ny = lerp(ay, by, 0.62);
        ctx.fillStyle = ttHex(mix(base, '#ffd8cc', h.view === 'side' ? 0.22 : 0.36)); ellipse(ctx, nx, ny, Math.min(L * 0.3, w * 0.5), w * 0.3, a); ctx.fill();
        ctx.strokeStyle = col(dark, 0.4); ctx.lineWidth = 1.1; ctx.stroke();
        ctx.fillStyle = col('#ffffff', 0.3); ellipse(ctx, nx - Math.cos(a) * L * 0.08 + lx * 2, ny - Math.sin(a) * L * 0.08 + ly * 2, Math.min(L * 0.1, 4), 2, a); ctx.fill();
    };
    const crease = (J, W, k, aMul, curve) => {   // a short line across the finger at joint k
        if (k <= 0 || k >= J.length - 1) return;
        const [jx, jy] = J[k], a = Math.atan2(J[k + 1][1] - J[k - 1][1], J[k + 1][0] - J[k - 1][0]) + Math.PI / 2, w = W[Math.min(k, W.length - 1)] * 0.32;
        ctx.strokeStyle = col(dark, 0.34 * aMul); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(jx - Math.cos(a) * w, jy - Math.sin(a) * w);
        ctx.quadraticCurveTo(jx + Math.cos(a - Math.PI / 2) * curve, jy + Math.sin(a - Math.PI / 2) * curve, jx + Math.cos(a) * w, jy + Math.sin(a) * w); ctx.stroke();
    };
    if (h.view === 'side') {
        // edge-on from the thumb side: the palm's edge, the four fingers stacked (index nearest), the thumb in front
        const order = [3, 2, 1, 0], FL = [80, 88, 83, 64];
        for (const i of order) {
            const c = clamp(curl[i] + i * 0.04), L = FL[i], segs = [0.45, 0.31, 0.24].map(v => v * L), W = [18.5, 16.5, 14.5].map(v => v * (i === 3 ? 0.86 : 1));
            let px = th * (i * 1.6), py = -92 + Math.abs(i - 1) * 3 + (i === 3 ? 8 : 0), a = -Math.PI / 2 + th * (0.012 * i);
            const J = [[px, py + 10]], bends = [0.9 * c, 1.2 * c, 0.8 * c];
            for (let k = 0; k < 3; k++) { a += bends[k] * th * 1.2; px += Math.cos(a) * segs[k]; py += Math.sin(a) * segs[k]; J.push([px, py]); }
            const far_ = 1 - i * 0.07;
            finger(J, W, { shd: ttHex(mix(shd, '#000000', 0.12 * i)), mid: ttHex(mix(base, dark, 0.1 * i)), hiA: i ? 0.15 : 0.42 });
            if (i === 0) { nail(J, W, 2); crease(J, W, 1, 0.7, 2); crease(J, W, 2, 0.6, 2); }
        }
        const pE = () => smoothPath(ctx, [[-16 * th, 6], [-17 * th, -50], [-13 * th, -96], [2 * th, -104], [15 * th, -94], [20 * th, -62], [27 * th, -32], [20 * th, 6]], true, 0.6);
        pE(); ctx.fillStyle = lg(ctx, -20 * th, 0, 26 * th, 0, [[0, shd], [0.45, base], [1, ttHex(mix(base, lite, 0.2))]]); ctx.fill(); ctx.strokeStyle = inkC; ctx.lineWidth = 2.3; ctx.stroke();
        ctx.save(); pE(); ctx.clip(); ctx.strokeStyle = col(lite, 0.25); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-12 * th, -10); ctx.quadraticCurveTo(-14 * th, -60, -8 * th, -96); ctx.stroke(); ctx.restore();
        let tx = th * 12, ty = -14, ta = -Math.PI / 2 + th * (0.5 + 0.45 * to); const TJ = [[tx, ty]];
        for (const [L, b] of [[44, 0], [34, -0.35 * tc], [28, -0.7 * tc]]) { ta += b * th; tx += Math.cos(ta) * L; ty += Math.sin(ta) * L; TJ.push([tx, ty]); }
        finger(TJ, [28, 23, 19], { inkFrom: 1 }); nail(TJ, [28, 23, 19], 2); crease(TJ, [28, 23, 19], 2, 0.6, 2);
        ctx.restore(); return;
    }
    // ---- FRONT view (palm or back to camera)
    const FX = [31, 11, -10, -29], FY = [-95, -100, -97, -88], FL = [80, 88, 83, 64], FW = [19, 19.5, 18, 15.5];
    const fingerJ = i => {
        const c = clamp(curl[i]), a0 = (1.5 - i) * th * sp * 0.22 + (i === 3 ? -th * 0.05 : 0), dir = [Math.sin(a0), -Math.cos(a0)];
        const bends = [0.85 * c, 1.15 * c, 0.75 * c].map(v => v * Math.PI / 2), segs = [0.45, 0.31, 0.24].map(v => v * FL[i]);
        let px = FX[i] * th, py = FY[i], acc = 0; const J = [[px - dir[0] * 10, py - dir[1] * 10]];
        for (let k = 0; k < 3; k++) { acc += bends[k]; const pr = Math.cos(acc), L = segs[k] + (k === 0 ? 10 : 0); px += dir[0] * L * pr; py += dir[1] * L * pr; J.push([px, py]); }
        // a finger bent toward the camera widens a little at its tip (it comes closer)
        const W = [FW[i], FW[i] * 0.92, FW[i] * 0.84].map((w, k) => w * (1 + 0.1 * Math.max(0, Math.sin(bends.slice(0, k + 1).reduce((p, q) => p + q, 0)))));
        return { J, W, tipVis: Math.cos(acc) };
    };
    const fingers = () => {
        for (let i = 3; i >= 0; i--) {
            const { J, W, tipVis } = fingerJ(i); finger(J, W);
            if (palm) { crease(J, W, 1, 0.9, 2.5); crease(J, W, 2, 0.8, 2.5); }
            else { crease(J, W, 1, 0.6, -3); if (tipVis > 0.35) nail(J, W, 2); }
        }
    };
    // the thumb: CMC joint low on the thenar side; the metacarpal merges into the palm (no ink on it)
    const CMC = [th * 24, -10], am = -Math.PI / 2 + th * (0.58 + 0.5 * to), dm = [Math.cos(am), Math.sin(am)];
    const M = [CMC[0] + dm[0] * 46, CMC[1] + dm[1] * 46], n = [-dm[1] * th, dm[0] * th];
    let ta = am - th * (0.1 + 0.55 * tc); const P1 = [M[0] + Math.cos(ta) * 36, M[1] + Math.sin(ta) * 36]; ta -= th * (0.08 + 0.9 * tc); const P2 = [P1[0] + Math.cos(ta) * 29, P1[1] + Math.sin(ta) * 29];
    const thumb = () => { const TJ = [CMC, M, P1, P2], TW = [34, 27, 22]; finger(TJ, TW, { inkFrom: 1 }); if (!palm) nail(TJ, TW, 2); else crease(TJ, TW, 2, 0.8, 2.5); };
    const idx = [44 * th, -80], web = [lerp(idx[0], M[0], 0.5) * 0.82, lerp(idx[1], M[1], 0.5) * 0.92 - 4];
    const palmPath = () => smoothPath(ctx, [[0, 8], [-31 * th, 6], [-38 * th, -30], [-43 * th, -66], [-40 * th, -87], [-22 * th, -97], [0, -102], [20 * th, -100], [38 * th, -95], idx, web,
        [M[0] + n[0] * 12, M[1] + n[1] * 12], [CMC[0] + n[0] * 17, CMC[1] + n[1] * 17], [30 * th, 2]], true, 0.55);
    if (!palm) fingers();
    palmPath(); ctx.fillStyle = lg(ctx, -44 * th * Math.sign(lx * th || 1), 0, 44 * th * Math.sign(lx * th || 1), 0, [[0, shd], [0.55, mid], [1, ttHex(mix(mid, lite, 0.16))]]); ctx.fill();
    ctx.strokeStyle = inkC; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.save(); palmPath(); ctx.clip();
    if (palm) {
        ctx.fillStyle = rg(ctx, 26 * th, -28, 4, 34, [[0, col(lite, 0.32)], [1, col(lite, 0)]]); ctx.fillRect(-80, -130, 160, 150);       // thenar pad
        ctx.fillStyle = rg(ctx, -30 * th, -44, 4, 30, [[0, col(lite, 0.2)], [1, col(lite, 0)]]); ctx.fillRect(-80, -130, 160, 150);        // hypothenar
        ctx.fillStyle = rg(ctx, -2 * th, -56, 4, 30, [[0, col(dark, 0.2)], [1, col(dark, 0)]]); ctx.fillRect(-80, -130, 160, 150);          // the hollow
        ctx.fillStyle = lg(ctx, 0, -104, 0, -80, [[0, col(lite, 0.26)], [1, col(lite, 0)]]); ctx.fillRect(-80, -130, 160, 60);              // finger pads' base
        ctx.strokeStyle = col(dark, 0.36); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-42 * th, -74); ctx.quadraticCurveTo(-4 * th, -68, 22 * th, -86); ctx.stroke();           // heart line
        ctx.beginPath(); ctx.moveTo(40 * th, -70); ctx.quadraticCurveTo(4 * th, -64, -30 * th, -52); ctx.stroke();             // head line
        ctx.beginPath(); ctx.moveTo(38 * th, -68); ctx.quadraticCurveTo(10 * th, -44, 14 * th, 2); ctx.stroke();               // thenar crease
    } else {
        ctx.strokeStyle = col(lite, 0.2); ctx.lineWidth = 3.2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(FX[i] * th * 0.3, 0); ctx.quadraticCurveTo(FX[i] * th * 0.75, -50, FX[i] * th, FY[i] + 4); ctx.stroke(); }
        ctx.fillStyle = col(lite, 0.28); for (let i = 0; i < 4; i++) { ellipse(ctx, FX[i] * th, FY[i] + 3, 7.5, 5); ctx.fill(); }
        ctx.fillStyle = lg(ctx, 0, 10, 0, -40, [[0, col(dark, 0.22)], [1, col(dark, 0)]]); ctx.fillRect(-80, -60, 160, 80);
    }
    ctx.restore();
    if (palm) fingers();
    thumb();
    ctx.restore();
}
// ---------------------------------------------------------------- limbs
// a tapered limb segment with a muscle bulge; filled with rounded ends, inked only along its two sides (so an elbow
// or a shoulder join shows no seam)
function egLimb(ctx, x0, y0, x1, y1, r0, r1, bul, S, lx, o = {}) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, N = 12, A = [], B = [];
    const bA = o.bA ?? 1, bB = o.bB ?? 0.55, at = o.bAt ?? 0.05, span_ = o.bSpan ?? 0.7;
    for (let i = 0; i <= N; i++) { const u = i / N, r = lerp(r0, r1, u), m = Math.sin(Math.PI * clamp((u - at) / span_));
        A.push([x0 + dx * u + nx * (r + bul * bA * m), y0 + dy * u + ny * (r + bul * bA * m)]); B.push([x0 + dx * u - nx * (r + bul * bB * m), y0 + dy * u - ny * (r + bul * bB * m)]); }
    const an = Math.atan2(ny, nx);
    const path = () => { ctx.beginPath(); ctx.moveTo(A[0][0], A[0][1]); for (let i = 1; i <= N; i++) ctx.lineTo(A[i][0], A[i][1]); ctx.arc(x1, y1, r1, an, an - Math.PI, true); for (let i = N; i >= 0; i--) ctx.lineTo(B[i][0], B[i][1]); ctx.arc(x0, y0, r0, an + Math.PI, an, true); ctx.closePath(); };
    const litA = nx * lx - ny * 0.4 > 0, rr = Math.max(r0, r1) * 1.2;
    const g = lg(ctx, x0 + nx * rr, y0 + ny * rr, x0 - nx * rr, y0 - ny * rr, litA
        ? [[0, tint(S.base, 0.22, S.light)], [0.3, S.base], [0.62, shade(S.base, 0.2)], [1, shade(S.base, 0.5)]]
        : [[0, shade(S.base, 0.5)], [0.38, shade(S.base, 0.2)], [0.7, S.base], [1, tint(S.base, 0.22, S.light)]]);
    path(); ctx.fillStyle = g; ctx.fill();
    if (o.rim) { ctx.save(); path(); ctx.clip(); ctx.strokeStyle = col(o.rim, o.rimA ?? 0.32); ctx.lineWidth = 7; ctx.beginPath(); const R = litA ? A : B; R.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.restore(); }
    ctx.strokeStyle = col(EG_INK, 0.58); ctx.lineWidth = o.lw || 2.6; ctx.lineJoin = 'round';
    for (const E of [A, B]) { ctx.beginPath(); E.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }
    return { nx, ny, L, path };
}
function egBand(ctx, x0, y0, x1, y1, u, r, w, c1, c2) {   // an armlet / bracelet around a limb at fraction u
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, cx = x0 + dx * u, cy = y0 + dy * u, ux = dx / L, uy = dy / L;
    ctx.beginPath(); ctx.moveTo(cx + nx * r - ux * w, cy + ny * r - uy * w); ctx.quadraticCurveTo(cx - ux * w + ux * 8, cy - uy * w + uy * 8, cx - nx * r - ux * w, cy - ny * r - uy * w);
    ctx.lineTo(cx - nx * r + ux * w, cy - ny * r + uy * w); ctx.quadraticCurveTo(cx + ux * w + ux * 8, cy + uy * w + uy * 8, cx + nx * r + ux * w, cy + ny * r + uy * w); ctx.closePath();
    ctx.fillStyle = lg(ctx, cx + nx * r, cy + ny * r, cx - nx * r, cy - ny * r, [[0, '#8a5a14'], [0.4, c1], [0.6, '#fff0b0'], [1, '#7a4a10']]); ctx.fill();
    ctx.strokeStyle = col(EG_INK, 0.6); ctx.lineWidth = 2; ctx.stroke();
    if (c2) { ctx.strokeStyle = c2; ctx.lineWidth = w * 0.5; ctx.beginPath(); ctx.moveTo(cx + nx * r * 0.85, cy + ny * r * 0.85); ctx.quadraticCurveTo(cx + ux * 8, cy + uy * 8, cx - nx * r * 0.85, cy - ny * r * 0.85); ctx.stroke(); }
}
function smoothPathOpen(ctx, pts, tension = 0.5) {   // an open Catmull-Rom curve through pts (continues the current path)
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)], k = tension / 3;
        ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]); }
}
// ---------------------------------------------------------------- the half figure
// pose: { by (body yaw -0.6..0.6; + turns the chest toward the right of the picture: the front slides right, the
//   left side comes nearer and the right side recedes, as the face engine does for its yaw), lean (rad), sL, sR
//   (shoulder lift -1..1), breath (0..1), head: { dx, dy, ex } (ex = ttFace expression incl. yaw/pitch/roll),
//   L / R arms: { hand: [x,y] wrist target (body-local) | null = hang, bend: +1/-1, front: draw over the head,
//     elbow: [x,y] (with hand: posed directly, no IK; a foreshortened arm just reads shorter), fs1/fs2 (IK foreshortening),
//     over: drawn over the chest but under the head, hidden, hp: hand params for egHand, ang: hand angle (rad) |
//     wrist: extra bend, handS, sleeve }, attire, collar
//   o: { mid(ctx, rig) after the head, noFrontArms, armsOnly (only the front arms: a second pass to layer hands over
//     another character), beforeHead, after, face }
// Units: the face engine's (~19 per cm: head 440 crown to chin). Shoulders, arm girth and lengths follow real
// proportions (V1's arms were half their real thickness, which read as sticks).
function egHalf(ctx, x, y, s, P, pose, Lt, t, o = {}) {
    const S = P.skin, lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0', rim = Lt.rim || '#ffd8a0';
    const by = clamp(pose.by || 0, -0.7, 0.7), c = Math.cos(by * 1.15), sn = Math.sin(by * 1.15);
    const child = !!P.child, fem = !!P.female, build = P.build || 1;
    const br = pose.breath ?? 0.5, sL = (pose.sL || 0) * 46 + br * 6, sR = (pose.sR || 0) * 46 + br * 6;
    const SW = (child ? 276 : fem ? 330 : 388) * build * (P.shK || 1) + br * 4;
    const nk = (child ? 80 : fem ? 72 : 86) * P.neck;
    const at = pose.attire || P.attire;
    // cross-sections [y, half width / SW, half depth / SW]
    const X = fem ? [[60, 0.86, 0.36], [200, 0.82, 0.42], [330, 0.84, 0.48], [520, 0.74, 0.4], [760, 0.64, 0.34], [1000, 0.84, 0.42], [1400, 0.88, 0.42], [2800, 0.88, 0.42]]
        : child ? [[60, 0.86, 0.4], [200, 0.84, 0.44], [330, 0.84, 0.46], [520, 0.82, 0.44], [760, 0.82, 0.42], [1000, 0.84, 0.42], [2800, 0.86, 0.42]]
        : [[60, 0.9, 0.36], [200, 0.8, 0.42], [330, 0.8, 0.46], [520, 0.74, 0.4], [760, 0.66, 0.34], [1000, 0.7, 0.36], [1400, 0.72, 0.36], [2800, 0.72, 0.36]];
    const sec = yy => { let i = 0; while (i < X.length - 2 && X[i + 1][0] < yy) i++; const [y0, a0, b0] = X[i], [y1, a1, b1] = X[i + 1], u = clamp((yy - y0) / (y1 - y0)); return [lerp(a0, a1, smooth(u)) * SW, lerp(b0, b1, smooth(u)) * SW]; };
    const wAt = yy => { const [a, b] = sec(yy); return Math.sqrt(a * a * c * c + b * b * sn * sn); };
    const PS = xx => xx * (1 - 0.13 * sn * xx / SW);           // the near side grows, the far side recedes
    const R = (px, d) => PS(px * c + d * sn * 1.6);              // a body point (lateral px, depth d toward the camera)
    const fAt = yy => PS(sec(yy)[1] * sn * 1.6);                 // the front centre line slides with the yaw
    const eL = yy => PS(-wAt(yy)), eR = yy => PS(wAt(yy));
    const shY = { L: 40 - sL, R: 40 - sR };
    ctx.save(); ctx.translate(x, y); ctx.rotate(pose.lean || 0); ctx.scale(s, s);
    // ---- head placement (body-local)
    const hd = pose.head || {}, ex = Object.assign({}, TT_EX0, hd.ex || {});
    const hX = (hd.dx || 0) + 30 * sn, hY = (child ? -250 : fem ? -306 : -298) + (hd.dy || 0) - br * 5;
    const roll = (ex.roll || 0), pyo = -ex.pitch * 6 + (ex.bob || 0) * 14, hyaw = clamp(ex.yaw || 0, -0.5, 0.5);
    const hp = (px, py) => { const yy = py + pyo, cr = Math.cos(roll), sr = Math.sin(roll); return [hX + px * cr - yy * sr, hY + px * sr + yy * cr]; };
    // ---- arms: shoulder joints, IK
    const arms = {}, farSide = sn >= 0 ? 'R' : 'L', nearSide = farSide === 'L' ? 'R' : 'L';
    for (const side of ['L', 'R']) {
        const sd = side === 'L' ? -1 : 1, A = pose[side] || {};
        const r0 = (child ? 62 : fem ? 80 : 100) * build;
        const j0 = [R(sd * (SW - r0 * 0.92), -14), shY[side] + r0 * 0.85];
        const L1 = (child ? 390 : fem ? 540 : 590) * build, L2 = (child ? 340 : fem ? 460 : 500) * build;
        const tgt = A.hand ? A.hand : [j0[0] + sd * (22 + 14 * Math.abs(sn)), j0[1] + (L1 + L2) * 0.965];
        let el, wr;
        if (A.fk) {   // forward kinematics: absolute angles from hanging straight down, rotating toward the outside (sd);
            // the bones keep their lengths, so a gesture keyed joint by joint (shoulder, then elbow, then wrist) stays anatomical
            const f1 = A.fk.l1 ?? 1, f2 = A.fk.l2 ?? 1;
            el = [j0[0] + sd * Math.sin(A.fk.a1) * L1 * f1, j0[1] + Math.cos(A.fk.a1) * L1 * f1];
            wr = [el[0] + sd * Math.sin(A.fk.a2) * L2 * f2, el[1] + Math.cos(A.fk.a2) * L2 * f2];
        }
        else if (A.elbow && A.hand) { el = A.elbow; wr = A.hand; }   // posed directly: a foreshortened arm (pointing at or away from the camera) simply reads shorter
        else { const ik = ttIk2(j0[0], j0[1], tgt[0], tgt[1], L1 * (A.fs1 || 1), L2 * (A.fs2 || 1), (A.bend ?? (A.hand ? -sd : sd)) * (A.hand ? 1 : 0.3)); el = [ik[0], ik[1]]; wr = [ik[2], ik[3]]; }
        arms[side] = { sd, A, j0, el, wr, r0, front: !!A.front, far: side === farSide };
    }
    const drawArm = (side) => {
        const a = arms[side], { sd, j0, el, wr, A } = a, r0 = a.r0, sk = a.far ? Object.assign({}, S, { base: ttHex(mix(S.base, S.dark, 0.1)) }) : S;
        const UP = A.part !== 'lower', LO = A.part !== 'upper';
        // the upper arm (biceps in front, triceps behind), the forearm (full near the elbow, slim at the wrist)
        if (UP) egLimb(ctx, j0[0], j0[1], el[0], el[1], r0 * 0.96, r0 * 0.74, r0 * 0.16, sk, lx, { rim, bAt: 0.12, bSpan: 0.75 });
        if (LO) egLimb(ctx, el[0], el[1], wr[0], wr[1], r0 * 0.78, r0 * 0.5, r0 * 0.17, sk, lx, { rim, bAt: -0.05, bSpan: 0.6 });
        // the elbow: a soft crease on the inside of a bent arm
        const ua = Math.atan2(el[1] - j0[1], el[0] - j0[0]), fa_ = Math.atan2(wr[1] - el[1], wr[0] - el[0]); let bend = fa_ - ua; while (bend > Math.PI) bend -= TAU; while (bend < -Math.PI) bend += TAU;
        if (LO && Math.abs(bend) > 0.35) { const sg = Math.sign(bend), ia = ua + Math.PI / 2 * sg; ctx.strokeStyle = col(S.dark, 0.4); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(el[0] + Math.cos(ia) * r0 * 0.5, el[1] + Math.sin(ia) * r0 * 0.5); ctx.quadraticCurveTo(el[0] + Math.cos(ia) * r0 * 0.75 + Math.cos(ua) * 12, el[1] + Math.sin(ia) * r0 * 0.75 + Math.sin(ua) * 12, el[0] + Math.cos(ia) * r0 * 0.66 + Math.cos(fa_) * 30, el[1] + Math.sin(ia) * r0 * 0.66 + Math.sin(fa_) * 30); ctx.stroke(); }
        // the deltoid: the rounded shoulder cap over the top of the upper arm (filled with the torso's own gradient so it
        // joins the chest without a patch; inked only along the outside)
        if (UP) { let da = ua - Math.PI / 2; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; da = Math.PI / 2 + clamp(da, -1.2, 1.2) * 0.5;
          const ux = Math.cos(da), uy = Math.sin(da), nX = -uy * -sd, nY = ux * -sd;   // n: outward (away from the neck)
          const dk = fem ? 0.86 : child ? 0.9 : 1, P_ = (kn, ku) => [j0[0] + nX * r0 * kn * dk + ux * r0 * ku * dk, j0[1] + nY * r0 * kn * dk + uy * r0 * ku * dk];
          const pts = [P_(0.1, -1.0), P_(0.95, -0.45), P_(1.06, 0.45), P_(0.78, 1.35), P_(0.3, 2.0), P_(-0.4, 1.35), P_(-0.9, 0.3), P_(-0.7, -0.6)];
          smoothPath(ctx, pts, true, 0.6);
          const g0 = P_(1.1, 0.6), g1 = P_(-1.1, 0.6), lit = sd * lx < 0;
          ctx.fillStyle = lg(ctx, g0[0], g0[1], g1[0], g1[1], lit ? [[0, tint(sk.base, 0.18, S.light)], [0.45, sk.base], [1, shade(sk.base, 0.25)]] : [[0, shade(sk.base, 0.4)], [0.5, shade(sk.base, 0.12)], [1, sk.base]]); ctx.fill();
          ctx.fillStyle = rg(ctx, P_(-0.2, 1.7)[0], P_(-0.2, 1.7)[1], 4, r0 * 0.9, [[0, col(S.dark, 0.08)], [1, col(S.dark, 0)]]); ctx.fill();
          ctx.strokeStyle = col(EG_INK, 0.55); ctx.lineWidth = 2.6; ctx.beginPath(); smoothPathOpen(ctx, pts.slice(1, 5), 0.6); ctx.stroke();
          ctx.strokeStyle = col(S.dark, 0.1); ctx.lineWidth = 2; ctx.beginPath(); smoothPathOpen(ctx, pts.slice(4, 6), 0.6); ctx.stroke(); }
        if (P.armlets) { if (UP) egBand(ctx, j0[0], j0[1], el[0], el[1], 0.5, r0 * 1.03, 13, EG_GOLD, EG_LAPIS); if (LO) egBand(ctx, el[0], el[1], wr[0], wr[1], 0.86, r0 * 0.6, 16, EG_GOLD, EG_TURQ); }
        else if (LO && (P.bracelets || fem)) egBand(ctx, el[0], el[1], wr[0], wr[1], 0.86, r0 * 0.56, 8, P.bracelets || EG_GOLD, fem ? EG_TURQ : null);
        // the women's linen sleeve: a short tube round the upper arm with a flared hem, over the shoulder cap
        if (UP && (A.sleeve ?? (at === 'robe'))) { const ln = P.linen || EG_LINEN, LS = { base: ln, light: '#ffffff', dark: '#5a4a56' };
            const e = [lerp(j0[0], el[0], 0.3), lerp(j0[1], el[1], 0.3)], ux = Math.cos(ua), uy = Math.sin(ua); let nX = -uy, nY = ux; if (nX * sd - nY < 0) { nX = -nX; nY = -nY; }
            const s0 = [j0[0] - ux * r0 * 0.3 + nX * r0 * 0.15, j0[1] - uy * r0 * 0.3 + nY * r0 * 0.15];
            const lm = egLimb(ctx, s0[0], s0[1], e[0], e[1], r0 * 1.06, r0 * 1.14, r0 * 0.05, LS, lx, { lw: 2.2 });
            ctx.save(); lm.path(); ctx.clip(); ctx.strokeStyle = col('#5a4a56', 0.2); ctx.lineWidth = 1.6;
            for (let q = -4; q <= 4; q++) { ctx.beginPath(); ctx.moveTo(s0[0] + nX * q * r0 * 0.26, s0[1] + nY * q * r0 * 0.26); ctx.lineTo(e[0] + nX * q * r0 * 0.3 + ux * 20, e[1] + nY * q * r0 * 0.3 + uy * 20); ctx.stroke(); }
            ctx.restore();
            ctx.strokeStyle = col('#5a4a56', 0.45); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(e[0] + nX * r0 * 1.12, e[1] + nY * r0 * 1.12); ctx.quadraticCurveTo(e[0] + ux * r0 * 0.3, e[1] + uy * r0 * 0.3, e[0] - nX * r0 * 1.12, e[1] - nY * r0 * 1.12); ctx.stroke(); }
        // the hand
        if (!LO) return;
        const hs = (child ? 1.32 : fem ? 1.72 : 1.95) * build * (A.handS || 1);
        const hpz = Object.assign({ view: 'side', thumb: -sd, curl: [0.12, 0.18, 0.24, 0.3], spread: 0.1, thumbOut: 0.2, thumbCurl: 0.25 }, A.hp || {});
        const fa = Math.atan2(wr[1] - el[1], wr[0] - el[0]), ha = A.ang ?? (fa + (A.wrist || 0));
        egHand(ctx, wr[0] - Math.cos(ha) * 8 * hs, wr[1] - Math.sin(ha) * 8 * hs, hs, ha, P, Lt, hpz);
    };
    const litL = lx < 0, torsoFill = lg(ctx, -SW, 0, SW, 0, [[0, litL ? tint(S.base, 0.12, S.light) : shade(S.base, 0.5)], [0.5 + sn * 0.18 + (litL ? -0.05 : 0.05), S.base], [1, litL ? shade(S.base, 0.5) : tint(S.base, 0.12, S.light)]]);
    if (!arms[farSide].front && !arms[farSide].A.over && !arms[farSide].A.hidden && !o.armsOnly) drawArm(farSide);
    // ---- torso silhouette
    const torso = () => {
        ctx.beginPath();
        ctx.moveTo(R(-nk * 0.98, 24), -34);
        ctx.quadraticCurveTo(R(-nk - SW * 0.3, 0), shY.L - 18, R(-SW * 0.86, 0), shY.L + 6);
        ctx.quadraticCurveTo(R(-SW * 1.0, 0), shY.L + 16, R(-SW * 0.97, 0), shY.L + 110);
        for (let yy = 220; yy <= 2800; yy += 80) ctx.lineTo(eL(yy), yy);
        for (let yy = 2800; yy >= 220; yy -= 80) ctx.lineTo(eR(yy), yy);
        ctx.lineTo(R(SW * 0.97, 0), shY.R + 110);
        ctx.quadraticCurveTo(R(SW * 1.0, 0), shY.R + 16, R(SW * 0.86, 0), shY.R + 6);
        ctx.quadraticCurveTo(R(nk + SW * 0.3, 0), shY.R - 18, R(nk * 0.98, 24), -34);
        ctx.closePath();
    };
    if (o.armsOnly) { for (const sd of ['L', 'R']) if (arms[sd].front) drawArm(sd); ctx.restore(); return { arms, SW, hX, hY }; }
    torso(); ctx.fillStyle = torsoFill; ctx.fill();
    ctx.save(); torso(); ctx.clip();
    // form: collarbones, the chest (pectorals), the sternum, the ribcage edge, the abdomen
    for (const sd of [-1, 1]) {
        const ck = R(sd * SW * 0.64, 30), cb = R(sd * 22, 70), lit = sd * lx < 0;
        ctx.strokeStyle = col(S.dark, 0.3); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cb, 34); ctx.quadraticCurveTo(R(sd * nk * 1.3, 60), 10, ck, 46); ctx.stroke();
        ctx.strokeStyle = col(S.light, 0.22); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cb, 26); ctx.quadraticCurveTo(R(sd * nk * 1.3, 60), 2, ck, 36); ctx.stroke();
        if (!fem && !child) {
            const pc = [R(sd * SW * 0.42, 110), 300];
            ctx.fillStyle = rg(ctx, pc[0], pc[1] + 80, 6, 170, [[0, col(S.dark, 0.36)], [1, col(S.dark, 0)]]); ctx.fillRect(-900, 200, 1800, 500);
            ctx.fillStyle = rg(ctx, pc[0], pc[1] - 30, 6, 150, [[0, col(S.light, lit ? 0.26 : 0.08)], [1, col(S.light, 0)]]); ctx.fillRect(-900, 60, 1800, 400);
            ctx.strokeStyle = col(S.dark, 0.32); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(R(sd * 16, 120), 350); ctx.quadraticCurveTo(R(sd * SW * 0.42, 120), 420, R(sd * SW * 0.74, 60), 290); ctx.stroke();
            ctx.strokeStyle = col(S.dark, 0.16); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(R(sd * SW * 0.52, 90), 470); ctx.quadraticCurveTo(R(sd * SW * 0.6, 80), 560, R(sd * SW * 0.56, 70), 640); ctx.stroke();
        }
        if (child) { ctx.fillStyle = rg(ctx, R(sd * SW * 0.4, 110), 330, 6, 120, [[0, col(S.dark, 0.16)], [1, col(S.dark, 0)]]); ctx.fillRect(-900, 200, 1800, 400); }
    }
    ctx.strokeStyle = col(S.dark, 0.2); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fAt(80), 70); ctx.lineTo(fAt(360), 380); ctx.stroke();
    if (!fem) { ctx.strokeStyle = col(S.dark, 0.16); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fAt(500), 470); ctx.lineTo(fAt(760), 740); ctx.stroke(); ctx.fillStyle = col(S.dark, 0.38); ellipse(ctx, fAt(720), child ? 600 : 712, 7, 10); ctx.fill(); }
    // the receding side turns into shade
    ctx.fillStyle = lg(ctx, -SW, 0, SW, 0, sn >= 0 ? [[0, 'rgba(0,0,0,0)'], [0.6, 'rgba(0,0,0,0)'], [1, col(S.dark, 0.55 * Math.abs(sn))]] : [[0, col(S.dark, 0.55 * Math.abs(sn))], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-900, -200, 1800, 3000);
    ctx.fillStyle = lg(ctx, 0, 200, 0, 1500, [[0, 'rgba(0,0,0,0)'], [1, col(S.dark, 0.45)]]); ctx.fillRect(-900, 200, 1800, 3000);
    ctx.restore();
    // rim light along the lit shoulder
    { const rs = litL ? 'L' : 'R', sd = rs === 'L' ? -1 : 1;
      ctx.strokeStyle = col(rim, 0.4 * (Lt.rimK ?? 0.6)); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(R(sd * nk, 24), -30); ctx.quadraticCurveTo(R(sd * (nk + SW * 0.3), 0), shY[rs] - 16, R(sd * SW * 0.86, 0), shY[rs] + 8); ctx.stroke(); }
    ctx.strokeStyle = col(EG_INK, 0.5); ctx.lineWidth = 2.6; torso(); ctx.stroke();
    // linen: a dress (women) or the kilt with a belt (men, children)
    const ln = P.linen || EG_LINEN;
    if (at === 'robe' || at === 'sheath') {
        const top = 150, ys = [], pad = 16;
        for (let yy = 260; yy <= 2800; yy += 90) ys.push(yy);
        const robe = () => { ctx.beginPath(); ctx.moveTo(R(-SW * 0.9, 0), shY.L + 30); ctx.quadraticCurveTo(R(-nk * 1.4, 40), 20, R(-nk * 1.05, 60), 6); ctx.quadraticCurveTo(fAt(100), 120, R(nk * 1.05, 60), 6); ctx.quadraticCurveTo(R(nk * 1.4, 40), 20, R(SW * 0.9, 0), shY.R + 30);
            ctx.lineTo(eR(top) + pad, top + 30); ys.forEach(yy => ctx.lineTo(eR(yy) + pad + Math.max(0, yy - 1000) * 0.03, yy)); for (let i = ys.length - 1; i >= 0; i--) ctx.lineTo(eL(ys[i]) - pad - Math.max(0, ys[i] - 1000) * 0.03, ys[i]); ctx.lineTo(eL(top) - pad, top + 30); ctx.closePath(); };
        robe(); ctx.fillStyle = lg(ctx, -SW, 0, SW, 0, [[0, ttHex(mix(ln, '#3a3048', litL ? 0.1 : 0.5))], [0.5 + sn * 0.18, ln], [1, ttHex(mix(ln, '#3a3048', litL ? 0.5 : 0.1))]]); ctx.fill();
        ctx.save(); robe(); ctx.clip();
        // pleats from the shoulders over the bust and down; pulled toward a raised arm (the cloth deforms)
        const pull = { L: arms.L.A.hand ? clamp((arms.L.j0[1] + 700 - arms.L.wr[1]) / 800) : 0, R: arms.R.A.hand ? clamp((arms.R.j0[1] + 700 - arms.R.wr[1]) / 800) : 0 };
        ctx.lineWidth = 2;
        for (let q = -13; q <= 13; q++) {
            const u = q / 13, sdq = u < 0 ? 'L' : 'R', sg = u < 0 ? -1 : 1, pl = pull[sdq] * Math.abs(u);
            const x0 = fAt(260) + u * wAt(260) * 0.9, x1 = fAt(1000) + u * wAt(1000) * 1.02, x2 = fAt(2800) + u * (wAt(2800) + 70);
            const sw_ = Math.sin(t * 1.3 + q * 0.7) * 6;
            ctx.strokeStyle = col(ttHex(mix(ln, '#2a2030', 0.6)), 0.14 + 0.08 * Math.abs(u)); ctx.beginPath(); ctx.moveTo(x0 + sg * pl * 120, 150 - pl * 110); ctx.quadraticCurveTo(lerp(x0, x1, 0.5) + sg * pl * 50, 600, x1, 1000); ctx.quadraticCurveTo(lerp(x1, x2, 0.4) + sw_, 1800, x2 + sw_, 2800); ctx.stroke();
            ctx.strokeStyle = col('#ffffff', 0.1); ctx.beginPath(); ctx.moveTo(x0 + 7 + sg * pl * 120, 150 - pl * 110); ctx.quadraticCurveTo(lerp(x0, x1, 0.5) + 7 + sg * pl * 50, 600, x1 + 7, 1000); ctx.quadraticCurveTo(lerp(x1, x2, 0.4) + 7 + sw_, 1800, x2 + 7 + sw_, 2800); ctx.stroke();
        }
        // the bust under the linen: a soft shade below, a highlight above; a sash at the waist
        for (const sd of [-1, 1]) { const bx = R(sd * SW * 0.36, 130), lit = sd * lx < 0;
            ctx.fillStyle = rg(ctx, bx, 400, 6, 120, [[0, col('#2a2030', 0.2)], [1, 'rgba(42,32,48,0)']]); ctx.fillRect(-900, 280, 1800, 300);
            ctx.fillStyle = rg(ctx, bx, 320, 6, 100, [[0, col('#ffffff', lit ? 0.2 : 0.06)], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(-900, 180, 1800, 300);
            ctx.strokeStyle = col('#2a2030', 0.18); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx - 90, 430); ctx.quadraticCurveTo(bx, 470, bx + 90, 430); ctx.stroke(); }
        const sh = P.sash || '#b8402c';
        ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(eL(700) - pad - 4, 690); ctx.quadraticCurveTo(fAt(720), 716, eR(700) + pad + 4, 690); ctx.lineTo(eR(770) + pad + 4, 770); ctx.quadraticCurveTo(fAt(780), 796, eL(770) - pad - 4, 770); ctx.closePath(); ctx.fill();
        ctx.fillStyle = lg(ctx, 0, 690, 0, 780, [[0, 'rgba(255,255,255,0.18)'], [1, 'rgba(0,0,0,0.25)']]); ctx.fill();
        ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(fAt(760) + 20, 770); ctx.quadraticCurveTo(fAt(760) + 40 + Math.sin(t * 1.7) * 8, 1000, fAt(760) + 30 + Math.sin(t * 1.7 + 1) * 12, 1200); ctx.lineTo(fAt(760) + 70 + Math.sin(t * 1.7 + 1) * 12, 1190); ctx.quadraticCurveTo(fAt(760) + 70, 1000, fAt(760) + 56, 770); ctx.closePath(); ctx.fill();
        ctx.fillStyle = lg(ctx, 0, 300, 0, 1500, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(30,14,8,0.42)']]); ctx.fillRect(-900, 300, 1800, 2600);
        ctx.restore();
        ctx.strokeStyle = col(ttHex(mix(ln, '#000000', 0.55)), 0.45); ctx.lineWidth = 2.5; robe(); ctx.stroke();
    } else {
        const wy = child ? 640 : 780, kilt = () => { ctx.beginPath(); ctx.moveTo(eL(wy) - 14, wy - 6); ctx.quadraticCurveTo(fAt(wy), wy + 26, eR(wy) + 14, wy - 6); ctx.lineTo(eR(1400) + 50, 2800); ctx.lineTo(eL(1400) - 50, 2800); ctx.closePath(); };
        kilt(); ctx.fillStyle = lg(ctx, -SW, 0, SW, 0, [[0, ttHex(mix(ln, '#3a3048', litL ? 0.12 : 0.45))], [0.5 + sn * 0.18, ln], [1, ttHex(mix(ln, '#3a3048', litL ? 0.45 : 0.12))]]); ctx.fill();
        ctx.save(); kilt(); ctx.clip(); ctx.lineWidth = 2; for (let q = -14; q <= 14; q++) { const u = q / 14; ctx.strokeStyle = col('#3a3048', 0.16); ctx.beginPath(); ctx.moveTo(fAt(wy) + u * wAt(wy), wy); ctx.lineTo(fAt(1400) + u * wAt(1400) * 1.2 + u * 30, 1500); ctx.stroke(); }
        if (at === 'pharaoh') { ctx.fillStyle = lg(ctx, fAt(wy) - 60, 0, fAt(wy) + 60, 0, [[0, '#a87a24'], [0.5, '#f2d27a'], [1, '#8a5a14']]); ctx.beginPath(); ctx.moveTo(fAt(wy) - 70, wy + 10); ctx.lineTo(fAt(wy) + 70, wy + 10); ctx.lineTo(fAt(wy) + 100, 1600); ctx.lineTo(fAt(wy) - 100, 1600); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = EG_LAPIS; ctx.lineWidth = 7; for (let k = 0; k < 9; k++) { const yy = wy + 60 + k * 90, hw = lerp(66, 96, k / 9); ctx.beginPath(); ctx.moveTo(fAt(wy) - hw, yy); ctx.lineTo(fAt(wy) + hw, yy); ctx.stroke(); } }
        ctx.fillStyle = lg(ctx, 0, wy, 0, 1500, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(30,14,8,0.4)']]); ctx.fillRect(-900, wy, 1800, 2600);
        ctx.restore(); ctx.strokeStyle = col('#3a3048', 0.4); ctx.lineWidth = 2.4; kilt(); ctx.stroke();
        // the belt: gold and lapis for Pharaoh, a plain linen sash otherwise
        ctx.fillStyle = at === 'pharaoh' ? lg(ctx, 0, wy - 30, 0, wy + 20, [[0, '#f6d77a'], [1, '#9a6a1a']]) : ttHex(mix(ln, '#8a7050', 0.35));
        ctx.beginPath(); ctx.moveTo(eL(wy) - 16, wy - 34); ctx.quadraticCurveTo(fAt(wy), wy - 8, eR(wy) + 16, wy - 34); ctx.lineTo(eR(wy) + 16, wy + 4); ctx.quadraticCurveTo(fAt(wy), wy + 30, eL(wy) - 16, wy + 4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col(EG_INK, 0.45); ctx.lineWidth = 2; ctx.stroke();
        if (at === 'pharaoh') { ctx.strokeStyle = EG_LAPIS; ctx.lineWidth = 6; for (let q = -7; q <= 7; q++) { const u = q / 7, xx = lerp(eL(wy), eR(wy), (u + 1) / 2); ctx.beginPath(); ctx.moveTo(xx, wy - 26 + 12 * (1 - u * u)); ctx.lineTo(xx, wy - 6 + 12 * (1 - u * u)); ctx.stroke(); } }
    }
    // ---- the neck (from the torso to wherever the head is)
    { const nsh = -hyaw * 22, nt = [hp(-nk * 0.95 + nsh, 120), hp(nk * 0.95 + nsh, 120)], nb = [[R(-nk * 1.12, 24), 6], [R(nk * 1.12, 24), 6]];
      const np = () => { ctx.beginPath(); ctx.moveTo(nt[0][0], nt[0][1]); ctx.quadraticCurveTo(lerp(nt[0][0], nb[0][0], 0.5) + 4, lerp(nt[0][1], nb[0][1], 0.55), nb[0][0], nb[0][1]); ctx.quadraticCurveTo(R(0, 60), 40, nb[1][0], nb[1][1]); ctx.quadraticCurveTo(lerp(nt[1][0], nb[1][0], 0.5) - 4, lerp(nt[1][1], nb[1][1], 0.55), nt[1][0], nt[1][1]); ctx.closePath(); };
      np(); ctx.fillStyle = lg(ctx, nb[0][0], 0, nb[1][0], 0, [[0, litL ? S.base : shade(S.base, 0.42)], [0.5 + (litL ? -0.15 : 0.15), S.base], [1, litL ? shade(S.base, 0.45) : S.base]]); ctx.fill();
      ctx.save(); np(); ctx.clip(); const jw = hp(0, 200); ctx.fillStyle = rg(ctx, jw[0], jw[1] + 6, 4, 120, [[0, col(S.dark, 0.62)], [1, col(S.dark, 0)]]); ctx.fillRect(-600, -500, 1200, 800);
      for (const sd of [-1, 1]) { ctx.strokeStyle = col(sd * lx < 0 ? S.light : S.dark, 0.16); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(nt[sd > 0 ? 1 : 0][0] - sd * 14, nt[0][1] + 24); ctx.quadraticCurveTo(lerp(nt[0][0], nt[1][0], 0.5) + sd * nk * 0.45, lerp(nt[0][1], 10, 0.5) + 16, R(sd * 14, 40), 6); ctx.stroke(); }
      if (!fem && !child) { const ad = hp(4 - hyaw * 30, 236); ctx.fillStyle = rg(ctx, ad[0], ad[1], 2, 22, [[0, col(S.light, 0.22)], [1, col(S.light, 0)]]); ellipse(ctx, ad[0], ad[1], 15, 22); ctx.fill(); }
      ctx.fillStyle = rg(ctx, R(0, 60), 20, 4, 40, [[0, col(S.dark, 0.35)], [1, col(S.dark, 0)]]); ctx.fillRect(-600, -100, 1200, 200);   // the sternal notch
      ctx.restore();
      ctx.strokeStyle = col(EG_INK, 0.45); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(nt[0][0], nt[0][1]); ctx.quadraticCurveTo(lerp(nt[0][0], nb[0][0], 0.5) + 4, lerp(nt[0][1], nb[0][1], 0.55), nb[0][0], nb[0][1]); ctx.moveTo(nt[1][0], nt[1][1]); ctx.quadraticCurveTo(lerp(nt[1][0], nb[1][0], 0.5) - 4, lerp(nt[1][1], nb[1][1], 0.55), nb[1][0], nb[1][1]); ctx.stroke(); }
    // ---- the broad collar on the turned chest, then the pectoral jewel
    const collar = pose.collar ?? (at === 'pharaoh' ? 'royal' : (P.collar !== false && (fem || P.collar)) ? 'plain' : null);
    if (collar) egUsekhTurned(ctx, -10, nk + 18, 40, collar === 'royal' ? SW * 0.9 : SW * (fem ? 0.7 : 0.64), collar === 'royal' ? 310 : 190, collar === 'royal' ? 8 : 5, R, lx, key, shY,
        collar === 'royal' ? null : (fem ? [EG_TURQ, EG_GOLD, EG_CARN, EG_TURQ, EG_GOLD] : [EG_TURQ, '#c8b890', EG_CARN, '#c8b890', EG_TURQ]), SW);
    if (at === 'pharaoh' && pose.pectoral !== false) egPectoral(ctx, R(0, 150), 340 + br * 3, 1.05 * (0.9 + 0.1 * c), lx, key);
    // ---- near arm hanging at the side, then the head, then any arm gesturing in front
    if (!arms[nearSide].front && !arms[nearSide].A.over && !arms[nearSide].A.hidden) drawArm(nearSide);
    for (const sd of ['L', 'R']) if (arms[sd].A.over && !arms[sd].front) drawArm(sd);   // posed over the chest, under the head
    if (o.beforeHead) o.beforeHead(ctx, { arms, hp, SW, fAt, wAt, R });
    ttFace(ctx, hX, hY, 1, P, ex, Lt, t, Object.assign({ bust: false }, o.face || {}));
    if (o.mid) o.mid(ctx, { arms, hp, SW, fAt, wAt, R });
    if (!o.noFrontArms) { for (const sd of ['L', 'R']) if (arms[sd].front && sd === farSide) drawArm(sd); for (const sd of ['L', 'R']) if (arms[sd].front && sd === nearSide) drawArm(sd); }
    if (o.after) o.after(ctx, { arms, hp, SW, fAt, wAt, R });
    // frontSeq: layer the front arms part by part around other drawing (e.g. upper arms behind a child held in front,
    // forearms across him): drawFront('upper' | 'lower' | undefined)
    if (o.frontSeq) o.frontSeq(ctx, { arms, hp, SW, fAt, wAt, R }, part => { for (const sd of [farSide, nearSide]) if (arms[sd].front) { const A0 = arms[sd].A; arms[sd].A = Object.assign({}, A0, { part }); drawArm(sd); arms[sd].A = A0; } });
    ctx.restore();
    return { arms, SW, hX, hY };
}
// the usekh collar sampled on a chest turned by the body yaw (c = cos, sn = sin): rows of beads, ticks, drop beads
function egUsekhTurned(ctx, cy, rx0, ry0, rx1, ry1, rows, R, lx, key, shY, colsIn, SW) {
    const cols = colsIn || [EG_GOLD, EG_LAPIS, EG_TURQ, EG_GOLD, EG_CARN, EG_TURQ, EG_GOLD, EG_LAPIS];
    const D = 120, N = 44, sn = (R(0, 100) - R(0, 0)) / 160;
    const pt = (rx, ry, phi) => { const x = rx * Math.cos(phi), y = ry * Math.sin(phi), d = D * Math.pow(Math.sin(phi), 0.7) * (0.4 + 0.6 * ry / ry1); const lift = (Math.cos(phi) < 0 ? shY.L : shY.R) - 40; const sl = Math.pow(clamp((Math.abs(x) - SW * 0.25) / (SW * 0.62)), 0.85), top = lerp(-26, (Math.cos(phi) < 0 ? shY.L : shY.R) + 12, sl); return [R(x, d), cy + y + (top - cy) * Math.pow(1 - Math.sin(phi), 2)]; };
    const ring = (rx, ry, rev) => { const out = []; for (let i = 0; i <= N; i++) { const u = i / N, phi = lerp(0.03, Math.PI - 0.03, rev ? 1 - u : u); out.push(pt(rx, ry, phi)); } return out; };
    const band = (k0, k1) => { const a = ring(lerp(rx0, rx1, k0), lerp(ry0, ry1, k0), false), b = ring(lerp(rx0, rx1, k1), lerp(ry0, ry1, k1), true); return a.concat(b); };
    // backing shadow on the skin
    ctx.save(); ctx.translate(0, 10); ctx.globalAlpha = 0.35; pathPts(ctx, band(0, 1.04)); ctx.fillStyle = '#1a0a04'; ctx.filter = 'blur(6px)'; ctx.fill(); ctx.restore();
    for (let i = 0; i < rows; i++) {
        const k0 = i / rows, k1 = (i + 1) / rows, cc = cols[i % cols.length];
        pathPts(ctx, band(k0, k1)); ctx.fillStyle = cc; ctx.fill();
        // bead ticks
        const nb = 22 + i * 6, A = ring(lerp(rx0, rx1, k0), lerp(ry0, ry1, k0), false), B = ring(lerp(rx0, rx1, k1), lerp(ry0, ry1, k1), false);
        ctx.strokeStyle = 'rgba(20,10,4,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath();
        for (let b = 0; b <= nb; b++) { const q = Math.round(b / nb * N); ctx.moveTo(A[q][0], A[q][1]); ctx.lineTo(B[q][0], B[q][1]); } ctx.stroke();
        if (cc === EG_GOLD) { const M = ring(lerp(rx0, rx1, (k0 + k1) / 2), lerp(ry0, ry1, (k0 + k1) / 2), false); ctx.strokeStyle = col('#fff2b8', 0.35); ctx.lineWidth = 2; ctx.beginPath(); M.slice(6, N - 5).forEach((p, j) => j ? ctx.lineTo(p[0], p[1] - 2) : ctx.moveTo(p[0], p[1] - 2)); ctx.stroke(); }
    }
    // light: the near side catches the key; a specular band; the far side falls off
    ctx.save(); pathPts(ctx, band(0, 1)); ctx.clip();
    ctx.fillStyle = lg(ctx, -rx1, 0, rx1, 0, [[0, col('#000000', lx > 0 ? 0.42 : 0.04)], [0.5 + sn * 0.2, 'rgba(0,0,0,0.02)'], [1, col('#000000', lx > 0 ? 0.04 : 0.42)]]); ctx.fillRect(-rx1 - 50, cy - 100, rx1 * 2 + 100, ry1 + 200);
    ctx.fillStyle = rg(ctx, lx * rx1 * 0.4 + sn * 60, cy + ry1 * 0.55, 4, rx1 * 0.5, [[0, col(key, 0.3)], [1, col(key, 0)]]); ctx.fillRect(-rx1 - 50, cy - 100, rx1 * 2 + 100, ry1 + 200);
    ctx.restore();
    // drop beads along the outer edge
    const O = ring(rx1, ry1, false);
    for (let b = 1; b < N; b++) { const p = O[b], q = O[Math.min(N, b + 1)], a = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2;
        ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(a - Math.PI / 2); ctx.fillStyle = b % 2 ? EG_TURQ : EG_GOLD; ctx.beginPath(); ctx.moveTo(-6, -2); ctx.quadraticCurveTo(-7, 13, 0, 20); ctx.quadraticCurveTo(7, 13, 6, -2); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(20,10,4,0.6)'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore(); }
    ctx.strokeStyle = col(EG_INK, 0.55); ctx.lineWidth = 2.4; ctx.beginPath(); O.forEach((p, j) => j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
}
// ---------------------------------------------------------------- expressions for the new acting
const EG_EX = {
    regal:    { squint: 0.14, open: 0.86, browDown: 0.08, press: 0.3, smile: 0.1, asym: 0.25, pitch: -0.06 },
    disdain:  { browDown: 0.32, squint: 0.32, open: 0.78, press: 0.55, lift: 0.55, asym: 0.45, frown: 0.12, pitch: -0.12, flare: 0.25 },
    hard:     { browDown: 0.5, browIn: 0.25, squint: 0.38, open: 0.8, press: 0.7, frown: 0.25, pitch: -0.14, flare: 0.3 },
    fear:     { browIn: 0.85, browUp: 0.78, wide: 0.45, open: 1.12, jaw: 0.06, frown: 0.8, press: 0.25, flare: 0.3, nostril: 0.25 },
    concern:  { browIn: 0.9, browUp: 0.55, frown: 0.5, open: 1.0, jaw: 0.02, press: 0.25 },
    gasp:     { browIn: 0.6, browUp: 1, wide: 0.75, open: 1.2, jaw: 0.15, frown: 0.9, press: 0.55, flare: 0.5, nostril: 0.4 },
    kidStart: { browUp: 0.95, browIn: 0.45, wide: 0.85, open: 1.22, jaw: 0.14, frown: 0.7, press: 0.4, flare: 0.3 },
    kidCling: { browIn: 0.85, browUp: 0.6, frown: 0.55, squint: 0.25, jaw: 0.03, press: 0.2 },
};
