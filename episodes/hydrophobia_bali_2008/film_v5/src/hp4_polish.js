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
    }
    if (o.rim) { { ctx.strokeStyle = col(o.rim, 0.8); ctx.lineWidth = o.sil ? 6 : 5; ctx.beginPath(); ctx.moveTo(-250, sp(-250) - 20); ctx.bezierCurveTo(-150, sp(-150) - 58, -40, sp(-40) - 52, 60, sp(60) - 52); ctx.bezierCurveTo(110, sp(110) - 66, 150, sp(150) - 72, hx - 10, hy - 40); ctx.stroke(); }
    }
    legs.filter(l => l.near).forEach(drawLeg);
    hpDogHeadSide(ctx, hx, hy, 1, t, Object.assign({}, o, { C }));
    ctx.restore();
    ctx.restore();
};
// ---------------------------------------------------------------------------------------------------
// 4. Rice terraces with depth (V3: flat bands with a few strokes). Each terrace has an earth wall with a grassy
//    lip catching the light, then either a flooded paddy (sky reflection, young shoots in planted rows with their
//    reflections) or a grown paddy (a dense green mass with leaf texture). Clumps grow with distance to the
//    camera, rows follow the contour, the wind runs through the blades on the kick.
hpTerraces = function (ctx, t, y0, y1, o = {}) {
    const r = rngFrom(o.seed ?? 3), n = o.n ?? 9, w2 = hpWind(t, 1);
    const toRGB = c => { if (typeof c !== 'string' || c[0] === '#') return c; const m = c.match(/[\d.]+/g).map(Number); return [m[0], m[1], m[2]]; };
    const rc = toRGB(o.riceCol || '#4a6a2a'), bank = toRGB(o.bank || '#1a140e');
    // shared contour curves: terrace i lies between curve i and curve i+1 (no gaps between terraces)
    const P = [], A = []; for (let k = 0; k <= n; k++) { P.push(r() * 3); A.push(30 + 40 * k / n); }
    const G = []; for (let k = 0; k < n; k++) G.push(r() < 0.4);
    const Cv = (k, x) => lerp(y0, y1, (k / n) ** 2) + Math.sin(x / 260 + P[k] + k * 0.3) * A[k];
    for (let i = 0; i < n; i++) {
        const u0 = i / n, u1 = (i + 1) / n, ya = lerp(y0, y1, u0 * u0), yb = lerp(y0, y1, u1 * u1), amp = A[i], ph = P[i], grown = G[i];
        const Ya = x => Cv(i, x), Yb = x => Cv(i + 1, x);
        const wallH = 8 + 34 * u1;                    // the earth wall below this terrace
        const band = () => { ctx.beginPath(); ctx.moveTo(-300, Ya(-300)); for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, Ya(x)); for (let x = W + 300; x >= -300; x -= 40) ctx.lineTo(x, Yb(x) - wallH); ctx.closePath(); };
        band();
        if (grown) ctx.fillStyle = lg(ctx, 0, ya, 0, yb, [[0, col(mix(rc, '#ffffff', 0.08))], [1, col(mix(rc, '#000000', 0.25))]]);
        else ctx.fillStyle = lg(ctx, 0, ya, 0, yb, [[0, o.water0 || '#3a4a6a'], [1, o.water1 || '#5a6a86']]);
        ctx.fill();
        ctx.save(); band(); ctx.clip();
        if (!grown) {
            // sky glints and wind ripples on the water
            ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.5 + u0 * 2;
            for (let k = 0; k < 6; k++) { const x0 = -200 + hash(i * 17 + k) * 1500 + Math.sin(t * 0.8 + k) * 30, yy = lerp(ya, yb, 0.2 + 0.6 * hash(i * 5 + k)); ctx.beginPath(); ctx.moveTo(x0, yy + Math.sin(x0 / 260 + ph) * amp); ctx.lineTo(x0 + 80 + 120 * u0, yy + Math.sin((x0 + 100) / 260 + ph) * amp); ctx.stroke(); }
        }
        // planted rows following the contour
        const rows = grown ? 0 : Math.max(2, Math.round(2 + u1 * 4)), sp = 18 + 46 * u1, hh = 8 + 40 * u1;
        for (let rr = 0; rr < rows; rr++) {
            const f = (rr + 0.7) / (rows + 0.4);
            for (let x = -280 + (rr % 2) * sp * 0.5; x <= W + 280; x += sp) {
                const yy = lerp(Ya(x), Yb(x) - wallH, f), k = hh * (0.8 + 0.4 * hash(x * 0.37 + rr + i * 9)), lean = (w2 * 8 + Math.sin(t * 2 + x * 0.01) * 2) * u1;
                ctx.strokeStyle = 'rgba(20,30,20,0.25)'; ctx.lineWidth = 1 + 1.5 * u1; ctx.beginPath(); ctx.moveTo(x, yy + 2); ctx.lineTo(x - lean * 0.3, yy + k * 0.5); ctx.stroke();   // reflection
                ctx.strokeStyle = col(rc); ctx.lineWidth = 1.2 + 2.2 * u1;
                for (const [dx, kk] of [[-0.35, 0.85], [0, 1], [0.35, 0.8]]) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + dx * k * 0.3, yy - k * 0.6, x + dx * k * 0.6 + lean, yy - k * kk); ctx.stroke(); }
            }
        }
        if (grown) {
            // leaf texture over the grown paddy: tips catching light in waves of wind
            for (let k = 0; k < 300 * (0.4 + u1); k++) { const x = -260 + hash(i * 31 + k * 1.7) * (W + 520), f = hash(i * 13 + k * 2.3), yy = lerp(Ya(x), Yb(x) - wallH, f), L = 6 + 26 * u1, wv = 0.5 + 0.5 * Math.sin(x / 140 - t * 3);
                ctx.strokeStyle = col(mix(rc, '#e8f0a0', 0.25 * wv), 0.7); ctx.lineWidth = 1 + 1.6 * u1; ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + 2, yy - L * 0.6, x + 4 + w2 * 8 * u1 + wv * 3, yy - L); ctx.stroke(); }
        }
        ctx.restore();
        // the earth wall below and its grassy lip catching the light
        ctx.beginPath(); for (let x = -300; x <= W + 300; x += 40) { x === -300 ? ctx.moveTo(x, Yb(x) - wallH) : ctx.lineTo(x, Yb(x) - wallH); } for (let x = W + 300; x >= -300; x -= 40) ctx.lineTo(x, Yb(x));
        ctx.closePath(); ctx.fillStyle = lg(ctx, 0, yb - wallH - amp, 0, yb + amp, [[0, col(mix(bank, '#ffffff', 0.22))], [1, col(mix(bank, '#000000', 0.15))]]); ctx.fill();
        ctx.strokeStyle = col(mix(rc, '#d8e890', 0.35), 0.9); ctx.lineWidth = 2 + 3 * u1; ctx.beginPath(); for (let x = -300; x <= W + 300; x += 40) { x === -300 ? ctx.moveTo(x, Yb(x) - wallH) : ctx.lineTo(x, Yb(x) - wallH); } ctx.stroke();
        // grass tufts hanging over the lip
        ctx.strokeStyle = col(rc, 0.85); ctx.lineWidth = 1 + 1.4 * u1; for (let x = -280; x <= W + 280; x += 26 + 30 * u0) { const yy = Yb(x) - wallH; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x - 3, yy + 6 + 10 * u1); ctx.moveTo(x + 4, yy); ctx.lineTo(x + 6, yy - 6 - 8 * u1); ctx.stroke(); }
    }
};
// ---------------------------------------------------------------------------------------------------
// 5. Bedding: a plump pillow with seams, folds and the hollow of the head (V3: a flat ellipse that read as a
//    plate), and a batik blanket that drapes over the body (shading over the form, folds, a turned-down sheet).
function hp4Pillow(ctx, cx, cy, w, h, t, o = {}) {
    const c = o.c || '#e8dcc4';
    const p = () => { ctx.beginPath(); ctx.moveTo(cx - w / 2, cy - h * 0.3); ctx.quadraticCurveTo(cx - w / 2 - 14, cy - h / 2 - 6, cx - w * 0.3, cy - h / 2);
        ctx.quadraticCurveTo(cx, cy - h / 2 + 16, cx + w * 0.3, cy - h / 2); ctx.quadraticCurveTo(cx + w / 2 + 14, cy - h / 2 - 6, cx + w / 2, cy - h * 0.3);
        ctx.quadraticCurveTo(cx + w / 2 + 12, cy, cx + w / 2, cy + h * 0.3); ctx.quadraticCurveTo(cx + w / 2 + 14, cy + h / 2 + 6, cx + w * 0.3, cy + h / 2);
        ctx.quadraticCurveTo(cx, cy + h / 2 - 12, cx - w * 0.3, cy + h / 2); ctx.quadraticCurveTo(cx - w / 2 - 14, cy + h / 2 + 6, cx - w / 2, cy + h * 0.3);
        ctx.quadraticCurveTo(cx - w / 2 - 12, cy, cx - w / 2, cy - h * 0.3); ctx.closePath(); };
    p(); ctx.fillStyle = lg(ctx, 0, cy - h / 2, 0, cy + h / 2, [[0, col(mix(c, '#ffffff', 0.3))], [0.55, c], [1, col(mix(c, '#3a2010', 0.35))]]); ctx.fill();
    ctx.save(); p(); ctx.clip();
    ctx.fillStyle = rg(ctx, cx + (o.hx || 0), cy + (o.hy || 0), 10, w * 0.32, [[0, 'rgba(60,30,10,0.38)'], [1, 'rgba(60,30,10,0)']]); ctx.fillRect(cx - w, cy - h, 2 * w, 2 * h);   // the head's hollow
    ctx.strokeStyle = 'rgba(90,60,30,0.3)'; ctx.lineWidth = 3;
    for (const [a, b, d] of [[-0.45, -0.2, 1], [0.3, 0.45, -1], [-0.38, 0.32, 1], [0.36, -0.3, -1]]) { ctx.beginPath(); ctx.moveTo(cx + a * w, cy + b * h); ctx.quadraticCurveTo(cx + a * w * 0.7, cy + b * h * 0.4 + d * 10, cx + a * w * 0.45, cy + b * h * 0.9); ctx.stroke(); }
    ctx.restore();
    p(); ctx.strokeStyle = 'rgba(40,20,10,0.6)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(120,90,60,0.35)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(cx - w / 2 + 16, cy - h / 2 + 14); ctx.quadraticCurveTo(cx, cy - h / 2 + 28, cx + w / 2 - 16, cy - h / 2 + 14); ctx.stroke(); ctx.setLineDash([]);
}
// blanket from y0 (top edge, a turned-down sheet along it) to the bottom of frame, body bulge at bx
function hp4Blanket(ctx, x0, x1, y0, t, o = {}) {
    const br = Math.sin(t * 8) * (o.breath ?? 20), bx = o.bx ?? (x0 + x1) / 2;
    const top = x => y0 + 60 * Math.cos((x - bx) / (x1 - x0) * Math.PI * 1.2) * -1 + (Math.abs(x - bx) < 300 ? -br * (1 - Math.abs(x - bx) / 300) : 0);
    const shape = () => { ctx.beginPath(); ctx.moveTo(x0, top(x0)); for (let x = x0; x <= x1; x += 40) ctx.lineTo(x, top(x)); ctx.lineTo(x1, 2000); ctx.lineTo(x0, 2000); ctx.closePath(); };
    shape(); ctx.fillStyle = hpPat(ctx, 'batik', o.pat ?? 1.8); ctx.fill();
    ctx.save(); shape(); ctx.clip();
    // form shading: the body's ridge lit, the sides falling into shadow
    ctx.fillStyle = lg(ctx, x0, 0, x1, 0, [[0, 'rgba(0,0,0,0.5)'], [clamp((bx - x0) / (x1 - x0) - 0.15), 'rgba(0,0,0,0.05)'], [clamp((bx - x0) / (x1 - x0)), 'rgba(255,200,140,0.12)'], [clamp((bx - x0) / (x1 - x0) + 0.2), 'rgba(0,0,0,0.12)'], [1, 'rgba(0,0,0,0.55)']]); ctx.fillRect(x0, y0 - 200, x1 - x0, 2200 - y0);
    ctx.fillStyle = lg(ctx, 0, y0, 0, y0 + 700, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.35)']]); ctx.fillRect(x0, y0 - 200, x1 - x0, 2200 - y0);
    // folds
    for (let k = 0; k < 7; k++) { const fx = lerp(x0 + 80, x1 - 80, hash(k * 3.3 + 1)), fy = top(fx) + 60 + hash(k * 5.1) * 300, L = 160 + 200 * hash(k * 7.7), a = (fx < bx ? -1 : 1) * (0.5 + 0.4 * hash(k));
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(fx + Math.sin(a) * L * 0.5 + 20, fy + L * 0.5, fx + Math.sin(a) * L, fy + Math.cos(a) * L); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,220,170,0.12)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(fx + 9, fy); ctx.quadraticCurveTo(fx + Math.sin(a) * L * 0.5 + 29, fy + L * 0.5, fx + 9 + Math.sin(a) * L, fy + Math.cos(a) * L); ctx.stroke(); }
    ctx.restore();
    // the turned-down sheet along the top
    ctx.beginPath(); ctx.moveTo(x0, top(x0) - 6); for (let x = x0; x <= x1; x += 40) ctx.lineTo(x, top(x) - 6); for (let x = x1; x >= x0; x -= 40) ctx.lineTo(x, top(x) + 46 + 6 * Math.sin(x / 70));
    ctx.closePath(); ctx.fillStyle = lg(ctx, 0, y0 - 80, 0, y0 + 80, [[0, '#f2ead8'], [1, '#bfae92']]); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,10,0.55)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(90,60,40,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = x0; x <= x1; x += 40) x === x0 ? ctx.moveTo(x, top(x) + 36) : ctx.lineTo(x, top(x) + 36 + 4 * Math.sin(x / 70)); ctx.stroke();
}
// ---------------------------------------------------------------------------------------------------
// 6. Medical polish (structure unchanged): the nerve tunnel's walls get organic tissue (soft cells with nuclei,
//    streaming outward in perspective as we travel) and a warm key light; virions wobble, turn and leave a faint
//    trail. HP4_T is the frame time (set by the renderFrame wrapper below) so helpers stay pure functions of t.
let HP4_T = 0;
(function () { const rf = window.renderFrame; window.renderFrame = function (t) { HP4_T = t; return rf(t); }; })();
const _hp4Tunnel = hpNerveTunnel;
hpNerveTunnel = function (ctx, t, o = {}) {
    _hp4Tunnel(ctx, t, o);
    const cx = W / 2 + (o.vx || 0), cy = H * 0.42 + (o.vy || 0), z = t * 0.6 * (o.speed ?? 1);
    ctx.save();
    for (let i = 0; i < 70; i++) {
        const a = hash(i * 3.7) * TAU + 0.05 * Math.sin(t + i), ph = (hash(i * 1.3) + z * 0.5) % 1, d = 1 - ph, r = 120 / Math.max(0.06, d);
        if (r > 1500 || r < 180) continue;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 1.1, sz = r * 0.09, fade = clamp((r - 180) / 200) * clamp((1500 - r) / 300);
        ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = 0.5 * fade;
        ctx.fillStyle = rg(ctx, -sz * 0.2, -sz * 0.2, 1, sz * 1.2, [[0, 'rgba(255,150,120,0.55)'], [0.7, 'rgba(160,40,50,0.35)'], [1, 'rgba(60,8,16,0)']]); ellipse(ctx, 0, 0, sz * 1.3, sz); ctx.fill();
        ctx.strokeStyle = 'rgba(255,180,150,0.35)'; ctx.lineWidth = Math.max(1, sz * 0.06); ellipse(ctx, 0, 0, sz * 1.15, sz * 0.88); ctx.stroke();
        ctx.fillStyle = 'rgba(90,10,30,0.6)'; ellipse(ctx, sz * 0.15, 0, sz * 0.32, sz * 0.28); ctx.fill();
        ctx.restore();
    }
    // a warm key from upper left, a cold edge on the far wall: the tunnel reads as a lit, wet volume
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, cx - 380, cy - 420, 20, 700, [[0, 'rgba(255,170,110,0.16)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = rg(ctx, cx + 420, cy + 520, 20, 650, [[0, 'rgba(120,140,255,0.08)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H);
    ctx.restore();
};
const _hp4Virion = hpVirion;
hpVirion = function (ctx, x, y, s, rot, t, o = {}) {
    const k = hash(Math.round(x * 0.05) * 7.1 + Math.round(y * 0.05) * 3.3), T = HP4_T, wob = Math.sin(T * 7 + k * 20) * 0.08, r2 = rot + Math.sin(T * 2.3 + k * 9) * 0.18;
    const tx = -Math.cos(r2) * 22 * s, ty = -Math.sin(r2) * 22 * s;     // a faint trail behind the blunt end
    ctx.save(); ctx.globalAlpha *= 0.16; _hp4Virion(ctx, x + tx * 1.7, y + ty * 1.7, s * 0.9, r2, t, Object.assign({}, o, { glow: false })); ctx.globalAlpha /= 0.16; ctx.globalAlpha *= 0.3; _hp4Virion(ctx, x + tx * 0.85, y + ty * 0.85, s * 0.95, r2, t, Object.assign({}, o, { glow: false })); ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.scale(1 + wob, 1 - wob); ctx.translate(-x, -y); _hp4Virion(ctx, x, y, s, r2, t, o); ctx.restore();
};

// ---------------------------------------------------------------- V4: sembah hands that read as two hands, not a cone
// Same signature as hpPrayHands (hp3_fix.js). The joined palms are smaller (a real hand is about a face long), seen
// in 3/4: the near hand's four fingers lie stacked with stepped tips and knuckle creases, the far hand's fingertips
// show past them, the thumbs rest folded along the seam, the wrists bend into the sleeves.
function hpPrayHands(ctx, x, y, s, S, Lt, sleeve, t, o = {}) {
    const el = o.elbows ?? [[-170, 330], [190, 320]];
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const ink = 'rgba(40,20,12,0.85)';
    for (const [k, [ex, ey]] of el.entries()) {
        const sd = k ? 1 : -1, wx = sd * 26, wy = 46, ang = Math.atan2(ey - wy, ex - wx), nx = -Math.sin(ang), ny = Math.cos(ang), w0 = 34, w1 = 54;
        // wrist (skin) then the sleeve from a short way up the forearm
        ctx.fillStyle = col(S.base); ctx.beginPath(); ctx.moveTo(wx + nx * 30, wy + ny * 30); ctx.lineTo(wx + (ex - wx) * 0.18 + nx * 36, wy + (ey - wy) * 0.18 + ny * 36); ctx.lineTo(wx + (ex - wx) * 0.18 - nx * 36, wy + (ey - wy) * 0.18 - ny * 36); ctx.lineTo(wx - nx * 30, wy - ny * 30); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.5; ctx.stroke();
        const sx = wx + (ex - wx) * 0.14, sy = wy + (ey - wy) * 0.14;
        ctx.beginPath(); ctx.moveTo(sx + nx * w0 * 1.15, sy + ny * w0 * 1.15); ctx.lineTo(ex + nx * w1, ey + ny * w1); ctx.lineTo(ex - nx * w1, ey - ny * w1); ctx.lineTo(sx - nx * w0 * 1.15, sy - ny * w0 * 1.15); ctx.closePath();
        ctx.fillStyle = lg(ctx, sx, sy, ex, ey, [[0, sleeve], [1, shade(sleeve, 0.3)]]); ctx.fill(); ctx.strokeStyle = 'rgba(20,10,10,0.7)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.14)'; ctx.lineWidth = 2.5; for (const f of [0.35, 0.6]) { ctx.beginPath(); ctx.moveTo(sx + (ex - sx) * f + nx * 40, sy + (ey - sy) * f + ny * 40); ctx.quadraticCurveTo(sx + (ex - sx) * (f + 0.05), sy + (ey - sy) * (f + 0.05), sx + (ex - sx) * f - nx * 36, sy + (ey - sy) * f - ny * 36); ctx.stroke(); }
    }
    // the far hand: only its fingertips and its palm edge show beyond the near hand
    ctx.fillStyle = col(mix(S.base, '#3a2018', 0.3)); ctx.beginPath(); ctx.moveTo(6, 56); ctx.bezierCurveTo(40, 0, 44, -80, 30, -150); ctx.quadraticCurveTo(20, -176, 6, -168); ctx.lineTo(0, 40); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.5; ctx.stroke();
    // the near hand: palm and four stacked fingers with stepped tips
    const tips = [[-10, -172], [-18, -160], [-26, -138], [-32, -108]];
    ctx.beginPath(); ctx.moveTo(-6, 56); ctx.bezierCurveTo(-46, 30, -50, -30, -38, -70);
    for (let i = 3; i >= 0; i--) { const [tx, ty] = tips[i]; ctx.quadraticCurveTo(tx - 12, ty + 6, tx - 4, ty - 4); ctx.quadraticCurveTo(tx + 4, ty - 12, tx + 12, ty - 6); }
    ctx.quadraticCurveTo(8, -176, 8, -150); ctx.lineTo(6, 56); ctx.closePath();
    ctx.fillStyle = lg(ctx, -48, 0, 10, 0, [[0, col(mix(S.base, '#3a2018', 0.2))], [0.5, col(S.light)], [1, col(S.base)]]); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke();
    // finger separations (from each tip's root down toward the knuckles) and knuckle creases
    ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) { const [tx, ty] = tips[i]; ctx.beginPath(); ctx.moveTo(tx + 6, ty - 2); ctx.quadraticCurveTo(tx + 16, ty + 40, tx + 22, ty + 80 - i * 6); ctx.stroke(); }
    for (const fy of [-120, -86]) { ctx.beginPath(); ctx.moveTo(-34, fy + 10); ctx.quadraticCurveTo(-18, fy + 2, -4, fy + 4); ctx.stroke(); }
    // the near thumb folded along the seam, its nail toward us
    ctx.fillStyle = col(S.base); ctx.beginPath(); ctx.moveTo(-30, 44); ctx.bezierCurveTo(-34, 0, -22, -40, -6, -64); ctx.quadraticCurveTo(4, -70, 6, -58); ctx.bezierCurveTo(2, -30, -4, 10, -2, 48); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = col(mix(S.light, '#ffe8e0', 0.4), 0.8); ctx.beginPath(); ctx.ellipse(-2, -54, 5, 9, 0.35, 0, TAU); ctx.fill();
    // rim light on the near edge
    ctx.strokeStyle = 'rgba(255,220,190,0.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40, 20); ctx.bezierCurveTo(-46, -30, -40, -70, -34, -100); ctx.stroke();
    if (o.flower !== false) { const fx = 2, fy = -182; ctx.fillStyle = '#fff6e0'; ctx.strokeStyle = 'rgba(80,60,40,0.5)'; ctx.lineWidth = 1.5;
        for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - Math.PI / 2 + Math.sin(t * 1.5) * 0.05; ctx.beginPath(); ctx.ellipse(fx + Math.cos(a) * 13, fy + Math.sin(a) * 13, 14, 8, a, 0, TAU); ctx.fill(); ctx.stroke(); }
        ctx.fillStyle = '#f2c040'; ellipse(ctx, fx, fy, 7, 7); ctx.fill(); }
    ctx.restore();
}

// ---------------------------------------------------------------- V4: what relatives leave around a ward bed (drawn after the bed,
// before the patient): sandals and a plastic basin on the floor, a thermos and a cloth bag, a towel on the rail. Each bed gets a
// different set so the rows stop reading as copies.
function hp4WardClutter(ctx, x, y, s, t, i, dir) {
    const fy = y + 150 * s, ink = 'rgba(20,16,16,0.6)';
    ctx.save(); ctx.lineWidth = 2 * s; ctx.strokeStyle = ink;
    const sets = [['sandals', 'basin'], ['bag'], ['thermos', 'sandals'], ['basin', 'towel'], ['sandals', 'bag'], ['thermos', 'towel']][i % 6];
    for (const it of sets) {
        if (it === 'sandals') { const sx = x + dir * 130 * s; for (const o of [-1, 1]) { ctx.fillStyle = ['#2a5a8a', '#8a3a2a', '#3a6a3a'][i % 3]; ctx.beginPath(); ctx.ellipse(sx + o * 22 * s, fy + o * 4 * s, 34 * s, 12 * s, 0.1 * o, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(240,240,230,0.7)'; ctx.beginPath(); ctx.moveTo(sx + o * 22 * s - 12 * s, fy + o * 4 * s - 6 * s); ctx.lineTo(sx + o * 22 * s + 4 * s, fy + o * 4 * s); ctx.lineTo(sx + o * 22 * s - 12 * s, fy + o * 4 * s + 6 * s); ctx.stroke(); ctx.strokeStyle = ink; } }
        if (it === 'basin') { const bx = x - dir * 60 * s; ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(bx, fy + 14 * s, 70 * s, 14 * s, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = ['#d24a3a', '#3a8ac8', '#e0b030'][i % 3]; ctx.beginPath(); ctx.moveTo(bx - 64 * s, fy - 30 * s); ctx.lineTo(bx + 64 * s, fy - 30 * s); ctx.lineTo(bx + 50 * s, fy + 10 * s); ctx.lineTo(bx - 50 * s, fy + 10 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(bx, fy - 30 * s, 64 * s, 12 * s, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
        if (it === 'bag') { const bx = x + dir * 40 * s; ctx.fillStyle = ['#7a5a8a', '#5a7a4a', '#8a6a3a'][i % 3]; ctx.beginPath(); ctx.moveTo(bx - 40 * s, fy + 8 * s); ctx.quadraticCurveTo(bx - 50 * s, fy - 60 * s, bx - 26 * s, fy - 70 * s); ctx.lineTo(bx + 30 * s, fy - 70 * s); ctx.quadraticCurveTo(bx + 52 * s, fy - 50 * s, bx + 40 * s, fy + 8 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(bx, fy - 70 * s, 22 * s, Math.PI, 0); ctx.stroke(); }
        if (it === 'thermos') { const tx = x - dir * 140 * s; ctx.fillStyle = ['#c83a3a', '#3a9a6a', '#e8e0d0'][i % 3]; ctx.beginPath(); ctx.roundRect(tx - 18 * s, fy - 110 * s, 36 * s, 116 * s, 8 * s); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#d8d8d0'; ctx.fillRect(tx - 18 * s, fy - 118 * s, 36 * s, 16 * s); ctx.strokeRect(tx - 18 * s, fy - 118 * s, 36 * s, 16 * s);
            ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(tx - 12 * s, fy - 96 * s, 6 * s, 90 * s); }
        if (it === 'towel') { const rx = x + dir * 150 * s, ry = y - 40 * s; ctx.fillStyle = ['#e8d8a8', '#a8c8d8', '#d8a8b8'][i % 3]; ctx.beginPath(); ctx.moveTo(rx - 30 * s, ry); ctx.lineTo(rx + 30 * s, ry); ctx.quadraticCurveTo(rx + 36 * s, ry + 60 * s, rx + 28 * s, ry + 100 * s + 4 * s * Math.sin(t * 2 + i)); ctx.lineTo(rx - 26 * s, ry + 96 * s); ctx.quadraticCurveTo(rx - 34 * s, ry + 50 * s, rx - 30 * s, ry); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = 'rgba(0,0,0,0.15)'; for (const k of [0.3, 0.7]) { ctx.beginPath(); ctx.moveTo(rx - 28 * s, ry + 96 * k * s); ctx.lineTo(rx + 30 * s, ry + 98 * k * s); ctx.stroke(); } ctx.strokeStyle = ink; }
    }
    ctx.restore();
}
