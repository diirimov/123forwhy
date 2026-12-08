// V4 polish layer: loaded after hp3_body.js. Overrides keep their signatures, so every caller benefits.
// ---------------------------------------------------------------------------------------------------
// 1. The hand holding the glass (hook, drink scene, final shot). V1–V3 drew four uniform "sausage" fingers and
//    a horizontal plank of a forearm. Now: anatomical proportions measured against the glass (finger width about
//    0.26 of the glass diameter, the four fingers spanning about 1.05 diameters), fingers that wrap the cylinder
//    (projected x = r·sin θ along the arc), taper, two knuckle creases, nails near the tips, contact shadows on the
//    glass, the back of the hand with knuckle bumps and tendons, a wrist and a forearm angled down out of frame
//    in its sleeve, and the thumb pressed on the far side, seen through the glass.
//    Geometry is in pixels relative to the glass width w (the old code also scaled by s, which made the hand
//    bigger than the glass it was holding); `flip` mirrors it, `armRot` turns only the forearm.
const HP4_INK = 'rgba(42,22,14,0.78)';
function hp4GripGeom(w, o) {
    const r = w * 0.465;                                     // glass radius at grip height (the glass tapers)
    const fw = [0.27, 0.285, 0.265, 0.215].map(k => k * w);  // index, middle, ring, little
    const len = [1.02, 1.1, 1.03, 0.82].map(k => k * w);     // along the curved surface
    let y = -0.6 * w; const fy = [];
    fw.forEach((f, i) => { fy.push(y + f / 2 + (i === 3 ? 0.02 * w : 0)); y += f - 0.012 * w; });
    const ang = Math.atan2(1, -0.52) + (o.armRot || 0);       // forearm heads down-left (before the flip)
    const wr = { x: -r - 0.5 * w, y: 0.02 * w };              // wrist centre
    return { r, fw, len, fy, ang, wr, top: fy[0] - fw[0] / 2, bot: fy[3] + fw[3] / 2 };
}
hpGripHand = function (ctx, cx, cy, w, s, S, Lt, part, o = {}) {
    const g = hp4GripGeom(w, o), { r } = g;
    const sl = o.sleeve || (typeof hpSleeveOf === 'function' && hpSleeveOf(S) || {}).sleeve || HP.made.shirt;
    ctx.save(); ctx.translate(cx, cy); if (o.flip) ctx.scale(-1, 1);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (part === 'back') {
        // forearm (skin) then the sleeve, running from the wrist out of frame
        const dx = Math.cos(g.ang), dy = Math.sin(g.ang), nx = -dy, ny = dx;
        const P = (d, wd, side) => [g.wr.x + dx * d + nx * wd * side, g.wr.y + dy * d + ny * wd * side];
        const w0 = 0.215 * w, w1 = 0.27 * w, cut = 0.95 * w, far = 6 * w;
        ctx.beginPath(); { const a = P(-0.15 * w, w0, 1), b = P(cut + 0.1 * w, w1, 1), c = P(cut + 0.1 * w, w1, -1), d = P(-0.15 * w, w0, -1);
            ctx.moveTo(...a); ctx.quadraticCurveTo(...P(cut * 0.5, w0 * 1.12, 1), ...b); ctx.lineTo(...c); ctx.quadraticCurveTo(...P(cut * 0.5, w0 * 1.05, -1), ...d); ctx.closePath(); }
        const ga = P(0, w0, 1), gb = P(0, w0, -1);
        ctx.fillStyle = lg(ctx, ga[0], ga[1], gb[0], gb[1], [[0, S.light], [0.45, S.base], [1, shade(S.base, 0.5)]]); ctx.fill();
        ctx.strokeStyle = HP4_INK; ctx.lineWidth = 3; ctx.stroke();
        // a tendon line and the wrist bone catching the light
        ctx.strokeStyle = col(S.light, 0.45); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(...P(0.05 * w, w0 * 0.45, 1)); ctx.lineTo(...P(cut * 0.8, w0 * 0.55, 1)); ctx.stroke();
        // sleeve: cuff opening, then folds
        ctx.beginPath(); { const a = P(cut, w1 * 1.25, 1), b = P(far, w1 * 1.6, 1), c = P(far, w1 * 1.6, -1), d = P(cut, w1 * 1.25, -1);
            ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d); ctx.quadraticCurveTo(...P(cut - 0.06 * w, 0, 0), ...a); ctx.closePath(); }
        const sa = P(cut, w1 * 1.3, 1), sb = P(cut, w1 * 1.3, -1);
        ctx.fillStyle = lg(ctx, sa[0], sa[1], sb[0], sb[1], [[0, col(mix(sl, '#ffffff', 0.18))], [0.5, sl], [1, shade(sl, 0.45)]]); ctx.fill();
        ctx.strokeStyle = HP4_INK; ctx.lineWidth = 3.5; ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 4;
        for (const [d0, k] of [[1.25, 0.4], [1.6, -0.3], [2.1, 0.6]]) { ctx.beginPath(); ctx.moveTo(...P(d0 * w, w1 * 1.3 * k, 1)); ctx.quadraticCurveTo(...P((d0 + 0.3) * w, w1 * 1.4 * (k + 0.4), 1), ...P((d0 + 0.7) * w, w1 * 1.5 * k, 1)); ctx.stroke(); }
        // cuff hem
        ctx.strokeStyle = col(shade(sl, 0.35), 0.8); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(...P(cut + 0.07 * w, w1 * 1.27, 1)); ctx.lineTo(...P(cut + 0.07 * w, w1 * 1.27, -1)); ctx.stroke();
        // the thumb on the far side of the glass, its pad flattened against it (seen through the glass and water)
        const ty = g.top - 0.02 * w, tw = 0.24 * w;
        ctx.save(); ctx.globalAlpha *= 0.8;
        ctx.fillStyle = lg(ctx, 0, ty - tw / 2, 0, ty + tw / 2, [[0, col(mix(S.light, '#e8b8a8', 0.3))], [0.6, S.base], [1, shade(S.base, 0.35)]]);
        ctx.beginPath(); ctx.moveTo(-r - 0.02 * w, ty - tw * 0.5); ctx.bezierCurveTo(-r * 0.3, ty - tw * 0.62, r * 0.1, ty - tw * 0.5, r * 0.22, ty - tw * 0.18);
        ctx.quadraticCurveTo(r * 0.3, ty + tw * 0.15, r * 0.12, ty + tw * 0.38); ctx.bezierCurveTo(-r * 0.2, ty + tw * 0.55, -r * 0.6, ty + tw * 0.5, -r - 0.02 * w, ty + tw * 0.45); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(60,30,24,0.45)'; ctx.lineWidth = 2; ctx.stroke();
        // the flattened pad (paler where it presses)
        ctx.fillStyle = 'rgba(240,205,190,0.5)'; ellipse(ctx, r * 0.02, ty, r * 0.18, tw * 0.28); ctx.fill();
        ctx.restore();
    } else {
        // contact shadows on the glass under each finger
        ctx.save(); ctx.beginPath(); ctx.rect(-r, g.top - 40, 2 * r, g.bot - g.top + 80); ctx.clip();
        g.fy.forEach((yy, i) => { const wob = (o.wiggle ? o.wiggle[i] || 0 : 0) * 6;
            ctx.fillStyle = lg(ctx, 0, yy + g.fw[i] * 0.3 + wob, 0, yy + g.fw[i] * 0.75 + wob, [[0, 'rgba(30,15,10,0.28)'], [1, 'rgba(30,15,10,0)']]);
            ctx.fillRect(-r, yy + g.fw[i] * 0.3 + wob, 2 * r * 0.95, g.fw[i] * 0.45); });
        ctx.restore();
        // back of the hand, seen almost edge-on at the glass's near side: knuckles to the wrist
        const kx = -r - 0.03 * w, hw = 0.28 * w;
        ctx.beginPath(); ctx.moveTo(kx + 0.02 * w, g.top + 0.02 * w);
        ctx.bezierCurveTo(kx - 0.18 * w, g.top - 0.03 * w, g.wr.x + 0.12 * w, g.wr.y - hw * 1.1, g.wr.x - 0.05 * w, g.wr.y - hw);
        ctx.lineTo(g.wr.x - 0.12 * w, g.wr.y + hw * 0.95);
        ctx.bezierCurveTo(g.wr.x + 0.1 * w, g.wr.y + hw * 1.2, kx - 0.12 * w, g.bot - 0.02 * w, kx + 0.03 * w, g.bot - 0.04 * w);
        ctx.lineTo(kx + 0.06 * w, g.top + 0.05 * w); ctx.closePath();
        ctx.fillStyle = lg(ctx, g.wr.x, g.top, kx + 0.05 * w, g.bot, [[0, S.light], [0.45, S.base], [1, shade(S.base, 0.42)]]); ctx.fill();
        ctx.save(); ctx.clip();
        // tendons fanning from the wrist to each knuckle
        ctx.strokeStyle = col(S.light, 0.4); ctx.lineWidth = 3;
        g.fy.forEach((yy, i) => { if (i === 3) return; ctx.beginPath(); ctx.moveTo(g.wr.x + 0.02 * w, g.wr.y + (i - 1.2) * 0.1 * w); ctx.quadraticCurveTo(kx - 0.12 * w, yy - 0.02 * w, kx - 0.01 * w, yy); ctx.stroke(); });
        ctx.restore();
        // ink the outer edges only (the wrist joins the forearm without a seam)
        ctx.strokeStyle = HP4_INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(kx + 0.02 * w, g.top + 0.02 * w); ctx.bezierCurveTo(kx - 0.18 * w, g.top - 0.03 * w, g.wr.x + 0.12 * w, g.wr.y - hw * 1.1, g.wr.x - 0.05 * w, g.wr.y - hw); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(g.wr.x - 0.12 * w, g.wr.y + hw * 0.95); ctx.bezierCurveTo(g.wr.x + 0.1 * w, g.wr.y + hw * 1.2, kx - 0.12 * w, g.bot - 0.02 * w, kx + 0.03 * w, g.bot - 0.04 * w); ctx.stroke();
        // fingers: little finger first so each upper finger overlaps the one below
        for (let i = 3; i >= 0; i--) hp4Finger(ctx, r, g.fy[i] + (o.wiggle ? o.wiggle[i] || 0 : 0) * 6, g.fw[i], g.len[i], S, Lt, i);
        // knuckle bumps on the near edge
        g.fy.forEach((yy, i) => { ctx.fillStyle = col(S.light, 0.22); ellipse(ctx, kx - 0.02 * w, yy - g.fw[i] * 0.12, 0.035 * w, g.fw[i] * 0.22); ctx.fill(); });
        // the rim light along the index finger
        ctx.strokeStyle = col(Lt.rim || '#ffd8a0', 0.45); ctx.lineWidth = 3;
        ctx.beginPath(); for (let k = 0; k <= 10; k++) { const th = -Math.PI / 2 + (k / 10) * 1.6, x = (r + g.fw[0] * 0.15) * Math.sin(th); k ? ctx.lineTo(x, g.top + 3) : ctx.moveTo(x, g.top + 3); } ctx.stroke();
    }
    ctx.restore();
};
// one finger wrapping a cylinder of radius r at height y0: width fw tapering to the tip, length L along the arc
function hp4Finger(ctx, r, y0, fw, L, S, Lt, i) {
    const R = r + fw * 0.2, N = 22, th0 = -Math.PI / 2 - 0.14, top = [], bot = [];
    const X = a => R * Math.sin(th0 + a / R), HW = a => fw / 2 * (1 - 0.22 * (a / L) ** 1.5), Y = a => y0 + 0.03 * a * (i - 1.2) * 0.25;
    for (let k = 0; k <= N; k++) { const a = L * k / N; top.push([X(a), Y(a) - HW(a)]); bot.push([X(a), Y(a) + HW(a)]); }
    const thE = th0 + L / R, xe = X(L), ye = Y(L), hwe = HW(L), capX = hwe * Math.max(0.25, Math.cos(thE)) * 0.95;
    const path = () => { ctx.beginPath(); ctx.moveTo(...top[0]); for (const p of top) ctx.lineTo(...p);
        ctx.bezierCurveTo(xe + capX, ye - hwe, xe + capX, ye + hwe, ...bot[N]); for (let k = N; k >= 0; k--) ctx.lineTo(...bot[k]); ctx.closePath(); };
    path();
    ctx.fillStyle = lg(ctx, 0, y0 - fw / 2, 0, y0 + fw / 2, [[0, S.light], [0.4, S.base], [1, shade(S.base, 0.48)]]); ctx.fill();
    // turning away from the light: the tips (far side of the cylinder) darken
    ctx.save(); ctx.clip();
    ctx.fillStyle = lg(ctx, -R, 0, R, 0, [[0, 'rgba(40,18,10,0.22)'], [0.25, 'rgba(40,18,10,0)'], [0.6, 'rgba(40,18,10,0)'], [1, 'rgba(40,18,10,0.3)']]); ctx.fillRect(-R - 20, y0 - fw, 2 * R + 40, fw * 2);
    // knuckle creases (PIP, DIP): small curved folds with a highlight on the bump before them
    for (const [f, k] of [[0.4, 1], [0.7, 0.75]]) {
        const a = L * f, x = X(a), y = Y(a), hw = HW(a);
        ctx.fillStyle = col(S.light, 0.16); ellipse(ctx, x - 0.05 * L, y - hw * 0.3, 0.06 * L, hw * 0.3); ctx.fill();
        ctx.strokeStyle = col(S.dark || shade(S.base, 0.6), 0.5 * k); ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(x - 3, y - hw * 0.55); ctx.quadraticCurveTo(x + 4, y, x - 2, y + hw * 0.45); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 5, y - hw * 0.35); ctx.quadraticCurveTo(x + 10, y - hw * 0.05, x + 6, y + hw * 0.25); ctx.stroke();
    }
    ctx.restore();
    // nail on the last phalanx
    const a0 = L * 0.84, a1 = L * 0.975, nx0 = X(a0), nx1 = X(a1), nyc = Y((a0 + a1) / 2) - HW(a1) * 0.05, nh = HW(a1) * 0.5;
    ctx.fillStyle = col(mix(S.base, '#e9c4b2', 0.42)); ctx.beginPath(); ctx.moveTo(nx0, nyc - nh * 0.85);
    ctx.lineTo(nx1 - 2, nyc - nh); ctx.quadraticCurveTo(nx1 + capX * 0.7, nyc, nx1 - 2, nyc + nh); ctx.lineTo(nx0, nyc + nh * 0.85); ctx.quadraticCurveTo(nx0 - 4, nyc, nx0, nyc - nh * 0.85); ctx.fill();
    ctx.strokeStyle = 'rgba(90,45,35,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = 'rgba(255,245,235,0.55)'; ellipse(ctx, (nx0 + nx1) / 2 - 2, nyc - nh * 0.45, (nx1 - nx0) * 0.3, nh * 0.18); ctx.fill();
    // outline
    path(); ctx.strokeStyle = HP4_INK; ctx.lineWidth = 2.8; ctx.stroke();
}
// ---------------------------------------------------------------------------------------------------
// 2. Environment dressing for the village (5–7 s): stone curbs, offerings with incense, fallen frangipani
//    petals, light pools, fireflies. All seeded, all functions of t.
function hp4Petals(ctx, x0, x1, y0, y1, n, seed, persp = true, a = 1) {
    const r = rngFrom(seed * 71 + 5);
    for (let i = 0; i < n; i++) {
        const u = r(), y = lerp(y0, y1, persp ? u * u : u), sc = persp ? lerp(0.4, 1.2, u * u) : 1, x = lerp(x0, x1, r());
        ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc * 0.55); ctx.rotate(r() * TAU);
        const c = col(r() < 0.7 ? '#efe2c8' : '#eebcc4', a);
        for (let k = 0; k < 5; k++) { ctx.rotate(TAU / 5); ctx.fillStyle = c; ellipse(ctx, 6, 0, 7, 3.6); ctx.fill(); }
        ctx.fillStyle = '#f2c040'; ellipse(ctx, 0, 0, 3, 3); ctx.fill(); ctx.restore();
    }
}
function hp4Fireflies(ctx, t, x0, x1, y0, y1, n, seed, c = '#ffe9a0') {
    for (let i = 0; i < n; i++) {
        const a = hash(seed * 13 + i), b = hash(seed * 29 + i * 3), sp = 0.15 + 0.25 * hash(i * 7 + seed);
        const x = lerp(x0, x1, (a + 0.03 * Math.sin(t * sp * 4 + i)) % 1), y = lerp(y0, y1, b) + 20 * Math.sin(t * sp * 3 + i * 2);
        const on = 0.5 + 0.5 * Math.sin(t * (1.5 + sp * 4) + i * 1.7);
        if (on < 0.15) continue;
        glow(ctx, x, y, 26, c, 0.5 * on); ctx.fillStyle = col(c, on); ellipse(ctx, x, y, 2.5, 2.5); ctx.fill();
    }
}
function hp4Curb(ctx, xa, ya, xb, yb, wa, wb, n, c = '#4a3a38') {
    // a row of stones from (xa,ya) (far, width wa) to (xb,yb) (near, width wb)
    for (let i = 0; i < n; i++) {
        const u0 = (i / n) ** 1.6, u1 = ((i + 0.92) / n) ** 1.6, x0 = lerp(xa, xb, u0), y0 = lerp(ya, yb, u0), x1 = lerp(xa, xb, u1), y1 = lerp(ya, yb, u1), h0 = lerp(wa, wb, u0), h1 = lerp(wa, wb, u1);
        ctx.fillStyle = col(mix(c, '#000000', hash(i * 3.7) * 0.3)); ctx.beginPath(); ctx.moveTo(x0, y0 - h0); ctx.lineTo(x1, y1 - h1); ctx.lineTo(x1, y1); ctx.lineTo(x0, y0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(10,4,6,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,170,120,0.25)'; ctx.beginPath(); ctx.moveTo(x0, y0 - h0); ctx.lineTo(x1, y1 - h1); ctx.stroke();
    }
}
// offering + its incense stick and smoke, at perspective scale s
function hp4Offering(ctx, x, y, s, t, seed) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, x, y + 2 * s, 46 * s, 9 * s); ctx.fill();
    hpCanang(ctx, x, y, s);
    ctx.strokeStyle = '#3a1a10'; ctx.lineWidth = 2.5 * s; ctx.beginPath(); ctx.moveTo(x + 10 * s, y - 26 * s); ctx.lineTo(x + 18 * s, y - 70 * s); ctx.stroke();
    glow(ctx, x + 18 * s, y - 70 * s, 14 * s, '#ff7a30', 0.9); hpSmoke(ctx, x + 18 * s, y - 72 * s, t, 0.3, seed, 160 * s);
}
// ---------------------------------------------------------------------------------------------------
// 3. The dog's body (same options as V1–V3's hpDog; the head is still hpDogHeadSide). V3 had stick legs with one
//    joint, oval paws and a neck drawn as a separate panel. Now: a lean Bali street dog with a deep chest, a tucked
//    waist, shoulder and thigh masses, a neck that grows out of the chest, and real dog legs, all solved with
//    two-bone IK so the paws plant on the ground: front = scapula → elbow (bends back) → wrist → pastern → paw,
//    hind = hip → stifle (bends forward) → hock (bends back) → near-vertical metatarsus → paw. Trot: diagonal
//    pairs, stance 60 % / swing 40 % with a lift; lunge reaches the forelegs forward and drives off the hind legs.
function hp4IK(ax, ay, bx, by, l1, l2, bend) {
    let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy); const dm = Math.min(d, (l1 + l2) * 0.999); if (d > dm) { dx *= dm / d; dy *= dm / d; d = dm; }
    const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), base = Math.atan2(dy, dx), th = base + bend * a;
    return { kx: ax + Math.cos(th) * l1, ky: ay + Math.sin(th) * l1, ex: ax + dx, ey: ay + dy };
}
function hp4Limb(ctx, pts, rads, fill, ink) {
    // a tapered limb through the points, radii per point; drawn as a smooth outline
    const L = [], R = [];
    for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)];
        let tx = q[0] - o[0], ty = q[1] - o[1]; const n = Math.hypot(tx, ty) || 1; tx /= n; ty /= n;
        L.push([p[0] - ty * rads[i], p[1] + tx * rads[i]]); R.push([p[0] + ty * rads[i], p[1] - tx * rads[i]]);
    }
    ctx.beginPath(); ctx.moveTo(...L[0]);
    for (let i = 1; i < L.length; i++) { const m = [(L[i - 1][0] + L[i][0]) / 2, (L[i - 1][1] + L[i][1]) / 2]; ctx.quadraticCurveTo(L[i - 1][0], L[i - 1][1], m[0], m[1]); }
    ctx.lineTo(...L[L.length - 1]); ctx.lineTo(...R[R.length - 1]);
    for (let i = R.length - 2; i >= 0; i--) { const m = [(R[i + 1][0] + R[i][0]) / 2, (R[i + 1][1] + R[i][1]) / 2]; ctx.quadraticCurveTo(R[i + 1][0], R[i + 1][1], m[0], m[1]); }
    ctx.lineTo(...R[0]); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    if (ink) { // ink both sides and the end, never the top (it grows out of the body without a seam)
        ctx.strokeStyle = ink; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(...L[1]);
        for (let i = 2; i < L.length; i++) { const m = [(L[i - 1][0] + L[i][0]) / 2, (L[i - 1][1] + L[i][1]) / 2]; ctx.quadraticCurveTo(L[i - 1][0], L[i - 1][1], m[0], m[1]); }
        ctx.lineTo(...L[L.length - 1]); ctx.lineTo(...R[R.length - 1]);
        for (let i = R.length - 2; i >= 1; i--) { const m = [(R[i + 1][0] + R[i][0]) / 2, (R[i + 1][1] + R[i][1]) / 2]; ctx.quadraticCurveTo(R[i + 1][0], R[i + 1][1], m[0], m[1]); }
        ctx.stroke(); }
}
hpDog = function (ctx, x, y, s, t, o = {}) {
    const C = o.sil ? { coat: o.sil, dark: o.sil, light: o.sil, belly: o.sil, ink: o.sil, nose: o.sil } : DOG;
    const mv = o.moving ?? 1, ph = (o.phase ?? 0), cr = o.crouch ?? 0, lu = o.lunge ?? 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir ?? 1), s);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (!o.sil && o.shadow !== false) { ctx.fillStyle = 'rgba(0,0,0,0.38)'; ellipse(ctx, 10, 0, 290, 24); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, 10, 0, 200, 12); ctx.fill(); }
    const bob = Math.abs(Math.sin(ph * TAU * 2)) * 8 * mv, tilt = -lu * 0.1 + cr * 0.05;
    const bY = -305 + cr * 55 + bob;                    // spine height at mid-back
    const sp = (xx) => bY + xx * tilt;                   // spine y at x
    ctx.save(); ctx.translate(lu * 50, 0);
    const ink = o.sil ? null : C.ink;
    // gait: foot x offset and lift per leg; trot pairs (LF+RH), (RF+LH)
    const foot = (off, front) => {
        const u = ((ph + off) % 1 + 1) % 1, st = 0.6, S = 150 * mv;
        let fx, lift = 0;
        if (u < st) fx = S / 2 - S * (u / st); else { const w = (u - st) / (1 - st); fx = -S / 2 + S * w; lift = Math.sin(w * Math.PI) * 55 * mv; }
        return { fx: fx + (front ? 1 : -1) * lu * 110, lift: lift + (front ? lu * 40 : 0) };
    };
    const legs = [{ front: false, near: false, off: 0.5 }, { front: true, near: false, off: 0 }, { front: false, near: true, off: 0 }, { front: true, near: true, off: 0.5 }];
    const drawLeg = (L) => {
        const f = foot(L.off, L.front), sh = L.near ? 0 : -14;        // the far legs a bit behind
        const col0 = L.near ? (o.sil ? C.coat : lg(ctx, 0, bY + 40, 0, 0, [[0, C.coat], [1, shade(C.coat, 0.12)]])) : C.dark;
        if (L.front) {
            const sx = 150 + sh, sy = sp(150) + 40, px = 175 + f.fx + sh, py = -16 - f.lift;
            const wristY = py - 52, wristX = px - 14 + f.lift * 0.3;              // pastern slopes forward to the paw
            const k = hp4IK(sx, sy, wristX, wristY, 120, 118, 1);               // elbow bends back (+1 flips to the rear)
            hp4Limb(ctx, [[sx, sy - 30], [sx, sy], [k.kx, k.ky], [wristX, wristY], [px, py]], [52, 44, 21, 16, 15], col0, ink);
            ctx.fillStyle = L.near ? C.coat : C.dark; ellipse(ctx, px + 14, py + 4, 27, 13); ctx.fill(); if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke();
                ctx.strokeStyle = 'rgba(30,14,6,0.6)'; ctx.lineWidth = 2; for (const d of [6, 18, 30]) { ctx.beginPath(); ctx.moveTo(px + d, py + 8); ctx.lineTo(px + d + 2, py + 16); ctx.stroke(); } }
            if (L.near && !o.sil) { ctx.strokeStyle = col(C.light, 0.7); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(k.kx + 12, k.ky); ctx.lineTo(wristX + 10, wristY - 6); ctx.stroke(); }
        } else {
            const hx = -170 + sh, hy = sp(-170) + 30, px = -175 + f.fx + sh, py = -16 - f.lift;
            const hockX = px - 34 - f.lift * 0.2, hockY = py - 96;                  // metatarsus leans back a little
            const k = hp4IK(hx, hy, hockX, hockY, 130, 124, -1);               // stifle bends forward
            hp4Limb(ctx, [[hx + 10, hy - 30], [hx, hy], [k.kx, k.ky], [hockX, hockY], [px, py]], [68, 56, 30, 15, 14], col0, ink);
            ctx.fillStyle = L.near ? C.coat : C.dark; ellipse(ctx, px + 14, py + 4, 26, 13); ctx.fill(); if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke();
                ctx.strokeStyle = 'rgba(30,14,6,0.6)'; ctx.lineWidth = 2; for (const d of [6, 18, 30]) { ctx.beginPath(); ctx.moveTo(px + d, py + 8); ctx.lineTo(px + d + 2, py + 16); ctx.stroke(); } }
            if (L.near && !o.sil) { ctx.fillStyle = col(C.light, 0.35); ellipse(ctx, hx + 18, hy + 10, 34, 46, -0.4); ctx.fill(); }
        }
    };
    legs.filter(l => !l.near).forEach(drawLeg);
    // tail: a sickle over the back (tucked when afraid)
    const tw = Math.sin(t * 6) * 0.15 * (o.wag ?? 0.3), tu = o.tail ?? 0.8, ty0 = sp(-240) - 20;
    const tp = () => { ctx.beginPath(); ctx.moveTo(-240, ty0); ctx.quadraticCurveTo(-330, ty0 - 100 * tu + 70 * (1 - tu), -290 + tw * 100, ty0 - 190 * tu + 150 * (1 - tu)); };
    tp(); ctx.strokeStyle = o.sil ? C.coat : C.ink; ctx.lineWidth = 32; ctx.stroke(); if (!o.sil) { tp(); ctx.strokeStyle = C.coat; ctx.lineWidth = 24; ctx.stroke(); tp(); ctx.strokeStyle = col(C.light, 0.5); ctx.lineWidth = 6; ctx.stroke(); }
    // body: rump, back, withers, deep chest, tucked belly
    const hd = (o.head ?? 0), hx = 225 + lu * 40, hy = sp(200) - 95 + hd * 95;
    const bp = () => { ctx.beginPath();
        ctx.moveTo(-250, sp(-250) + 10);
        ctx.bezierCurveTo(-250, sp(-250) - 50, -150, sp(-150) - 58, -40, sp(-40) - 52);    // rump → back
        ctx.bezierCurveTo(60, sp(60) - 50, 110, sp(110) - 66, 150, sp(150) - 72);          // withers
        ctx.bezierCurveTo(175, hy - 20, hx - 40, hy - 45, hx - 5, hy - 40);                  // crest of the neck
        ctx.lineTo(hx + 30, hy + 45);                                                        // throat (under the head)
        ctx.bezierCurveTo(230, sp(200) + 40, 240, sp(220) + 90, 205, sp(200) + 125);         // fore-chest
        ctx.bezierCurveTo(160, sp(150) + 150, 60, sp(60) + 140, -10, sp(-10) + 80);        // deep chest → tuck
        ctx.bezierCurveTo(-80, sp(-80) + 55, -170, sp(-170) + 80, -230, sp(-230) + 60);    // belly → thigh
        ctx.closePath(); };
    bp(); ctx.fillStyle = o.sil ? C.coat : lg(ctx, 0, bY - 80, 0, bY + 150, [[0, C.light], [0.28, C.coat], [0.72, C.coat], [1, C.belly]]); ctx.fill();
    if (!o.sil) {
        ctx.save(); bp(); ctx.clip();
        ctx.fillStyle = col(C.belly, 0.6); ellipse(ctx, 160, sp(160) + 110, 80, 40, -0.4); ctx.fill();                     // pale chest
        ctx.strokeStyle = 'rgba(80,40,20,0.22)'; ctx.lineWidth = 4; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-10 + k * 30, sp(0) - 30); ctx.quadraticCurveTo(-18 + k * 30, sp(0) + 30, -2 + k * 28, sp(0) + 85 - k * 4); ctx.stroke(); }  // lean ribs
        ctx.fillStyle = 'rgba(70,40,20,0.3)'; ellipse(ctx, -160, sp(-160) + 10, 95, 70, -0.3); ctx.fill();               // thigh mass shadow
        ctx.fillStyle = col(C.light, 0.25); ellipse(ctx, 140, sp(140) - 10, 60, 80, 0.3); ctx.fill();                    // shoulder
        ctx.strokeStyle = 'rgba(70,40,20,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(120, sp(120) - 50); ctx.quadraticCurveTo(110, sp(110) + 20, 150, sp(150) + 60); ctx.stroke();   // scapula edge
        for (let k = 0; k < 40; k++) { const fx2 = -230 + hash(k * 3.1) * 440, fy2 = sp(fx2) - 40 + hash(k * 7.7) * 140; ctx.strokeStyle = 'rgba(90,50,20,0.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx2, fy2); ctx.lineTo(fx2 - 10, fy2 + 6); ctx.stroke(); }
        ctx.restore();
    }
    if (ink) { bp(); ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.stroke(); }
    if (!o.sil) {
        const hk = o.hackles ?? 0; if (hk > 0.02) { ctx.strokeStyle = col(C.dark, 0.6); ctx.lineWidth = 3; for (let k = 0; k < 14; k++) { const px = -40 + k * 14, py = sp(px) - 52 - (px > 60 ? (px - 60) * 0.12 : 0); ctx.beginPath(); ctx.moveTo(px, py + 4); ctx.lineTo(px + 8, py - 9 * hk - Math.sin(k) * 3 * hk); ctx.stroke(); } }
        if (o.rim) { ctx.strokeStyle = col(o.rim, 0.8); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-250, sp(-250) - 20); ctx.bezierCurveTo(-150, sp(-150) - 58, -40, sp(-40) - 52, 60, sp(60) - 52); ctx.bezierCurveTo(110, sp(110) - 66, 150, sp(150) - 72, hx - 10, hy - 40); ctx.stroke(); }
    }
    legs.filter(l => l.near).forEach(drawLeg);
    hpDogHeadSide(ctx, hx, hy, 1, t, Object.assign({}, o, { C }));
    ctx.restore();
    ctx.restore();
};
