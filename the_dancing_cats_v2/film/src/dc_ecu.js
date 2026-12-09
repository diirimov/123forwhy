// ============================================================================
// THE DANCING CATS · extreme close-ups: the cat's forelegs and paws seen from the front at plank level (the first image
// of the film), and the eye reflection. Fur is drawn as individual strokes (seeded, so every frame is the same cat),
// the outline breaks into tufts, the dawn behind the cat lights a warm rim on every edge.
// ============================================================================
'use strict';
function dcSmooth2D(pts, tension = 0.5) { const P = new Path2D(), n = pts.length, Q = i => pts[(i + n) % n]; P.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n; i++) { const p0 = Q(i - 1), p1 = Q(i), p2 = Q(i + 1), p3 = Q(i + 2); P.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * tension / 3, p1[1] + (p2[1] - p0[1]) * tension / 3, p2[0] - (p3[0] - p1[0]) * tension / 3, p2[1] - (p3[1] - p1[1]) * tension / 3, p2[0], p2[1]); }
    P.closePath(); return P; }
// one foreleg + paw, front view. x: centre of the paw on the ground at y. s: scale (1 = leg 160 px wide).
// o: { lift 0..1, knuckle 0..1 (toes curl under: the paw placed on its back), claw 0..1, trem, spread (toes), patch, dim, seed, lean }
function catPawECU(ctx, C, x, y, s, t, Lt, o = {}) {
    const lift = clamp(o.lift || 0), kn = clamp(o.knuckle || 0), cl = clamp(o.claw || 0), sp = o.spread ?? 0.2, dim = o.dim || 0, seed = o.seed || 1, lean = o.lean || 0;
    const tr = catTrem(t, o.trem || 0, seed), rimC = Lt.rim || '#ffd0a0', amb = Lt.amb || '#141020', base = C.base;
    const lumC = hex2rgb(base).reduce((a, b) => a + b, 0) / 765, furDk = lumC > 0.75 ? '#9a96aa' : shade(base, 0.4);
    ctx.save(); ctx.translate(x + tr[0] * 1.6 * s, y - lift * 150 * s + tr[1] * 0.8 * s); ctx.scale(s, s); ctx.rotate(lean + tr[0] * 0.002 + lift * 0.06);
    const top = o.top ?? -1400, wr = -180 + kn * 40;
    // four toes along the ground; trembling curls them; knuckling rolls them under
    const toes = [-1.5, -0.5, 0.5, 1.5].map((k, i) => { const mid = i === 1 || i === 2, curl = kn * (0.7 + 0.1 * i) + 0.12 * Math.sin(t * 7 + i * 1.7) * (o.trem || 0);
        return { cx: k * (52 + sp * 12), cy: -46 + Math.abs(k) * 6 + kn * 30 - (mid ? 8 : 0) + curl * 22, rx: 38 + (mid ? 3 : 0), ry: 46 * (1 - curl * 0.4) }; });
    // the silhouette: down the leg, out over the paw, along the scalloped toes, back up the other side
    const SIL = new Path2D(); { const c = SIL, Lp = [[-104, top], [-100, -900], [-95, -560], [-86, -330], [-88, wr]];
        c.moveTo(Lp[0][0], Lp[0][1]); for (let i = 1; i < Lp.length; i++) { const [x0, y0] = Lp[i - 1], [x1, y1] = Lp[i]; c.quadraticCurveTo(x0 + (x1 - x0) * 0.1, (y0 + y1) / 2, x1, y1); }
        c.bezierCurveTo(-104, wr + 60, -146, -110, toes[0].cx - toes[0].rx + 2, toes[0].cy);
        toes.forEach((T, i) => { const cl_ = i ? (toes[i - 1].cx + T.cx) / 2 : -1e9, cr_ = i < 3 ? (toes[i + 1].cx + T.cx) / 2 : 1e9;
            const a0 = i ? Math.acos(clamp((cl_ - T.cx) / T.rx, -1, 1)) : Math.PI, a1 = i < 3 ? Math.acos(clamp((cr_ - T.cx) / T.rx, -1, 1)) : 0;
            c.ellipse(T.cx, T.cy, T.rx, T.ry, 0, a0, a1, true); });
        c.bezierCurveTo(146, -110, 104, wr + 60, 88, wr); const Rp = [[88, wr], [86, -330], [95, -560], [100, -900], [104, top]];
        for (let i = 1; i < Rp.length; i++) { const [x0, y0] = Rp[i - 1], [x1, y1] = Rp[i]; c.quadraticCurveTo(x0 + (x1 - x0) * 0.1, (y0 + y1) / 2, x1, y1); } c.closePath(); }
    ctx.fillStyle = base; ctx.fill(SIL);
    ctx.save(); ctx.clip(SIL);
    // fur: soft strokes running down the leg and fanning over the toes
    const r = rngFrom(seed * 31 + 7); ctx.lineCap = 'round';
    for (let k = 0; k < 1100; k++) { const v = r(), u = r() * 2 - 1, yy = lerp(top, 10, Math.pow(v, 0.65)), halfW = yy > wr ? 150 : lerp(104, 88, clamp((yy - top) / (wr - top))), xx = u * halfW;
        const L_ = 16 + r() * 30, a = Math.PI / 2 + u * (yy > wr ? 0.55 : 0.15) + (r() - 0.5) * 0.25, lum = r(), patch = o.patch && yy < -760 && xx > -30, c0 = patch ? C.patches[0][0] : base;
        ctx.strokeStyle = lum < 0.4 ? col(mix(c0, patch ? '#5a2a10' : furDk, 0.45 + lum * 0.4), 0.28) : tintA(c0, 0.25 + (lum - 0.5) * 0.4, 0.5); ctx.lineWidth = 1.6 + r() * 2.6;
        ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + Math.cos(a) * L_ * 0.5 + (r() - 0.5) * 6, yy + Math.sin(a) * L_ * 0.5, xx + Math.cos(a) * L_, yy + Math.sin(a) * L_); ctx.stroke(); }
    if (o.patch) { ctx.fillStyle = col(C.patches[0][0], 0.7); ctx.filter = 'blur(10px)'; ctx.beginPath(); ctx.ellipse(40, -1150, 120, 330, 0.1, 0, TAU); ctx.fill(); ctx.filter = 'none'; }
    // form: backlit; the front of the leg in cool shade, warm rims at both edges, the paw's top catching the sky
    ctx.fillStyle = lg(ctx, -150, 0, 150, 0, [[0, col(rimC, 0.35)], [0.16, 'rgba(0,0,0,0)'], [0.5, col(amb, 0.22)], [0.84, 'rgba(0,0,0,0)'], [1, col(rimC, 0.42)]]); ctx.fillRect(-200, top, 400, 1600);
    ctx.fillStyle = lg(ctx, 0, wr - 40, 0, 10, [[0, col(rimC, 0.12)], [0.5, 'rgba(0,0,0,0)'], [1, col(amb, 0.4)]]); ctx.fillRect(-200, wr - 40, 400, 260);
    // toe creases: from the cleft between two toes, up into the fur
    ctx.strokeStyle = shadeA(furDk, 0.4, 0.7); ctx.lineWidth = 3.5;
    for (let i = 0; i < 3; i++) { const a = toes[i], b = toes[i + 1], mx = (a.cx + a.rx + b.cx - b.rx) / 2, by = Math.max(a.cy, b.cy) + 26; ctx.beginPath(); ctx.moveTo(mx, by); ctx.quadraticCurveTo(mx + 3, by - 40, mx - 2, by - 70); ctx.stroke(); }
    // the wrist crease and the carpal tuft
    ctx.strokeStyle = shadeA(furDk, 0.2, 0.14); ctx.lineWidth = 6; ctx.filter = 'blur(3px)'; ctx.beginPath(); ctx.moveTo(-80, wr + 10); ctx.quadraticCurveTo(0, wr + 30, 80, wr + 10); ctx.stroke(); ctx.filter = 'none';
    if (dim) { ctx.fillStyle = col(amb, dim); ctx.fillRect(-200, top, 400, 1600); }
    ctx.restore();
    // toe beans, visible when the paw tips up or rolls
    const show = clamp(lift * 1.6 - kn * 0.8);
    if (show > 0.03) { for (const T of toes) { ctx.fillStyle = col(C.pads, show); ctx.beginPath(); ctx.ellipse(T.cx, T.cy + T.ry * 0.72, T.rx * 0.62, T.ry * 0.3 * show, 0, 0, TAU); ctx.fill(); ctx.fillStyle = col('#ffffff', 0.35 * show); ellipse(ctx, T.cx - 7, T.cy + T.ry * 0.64, 7, 3); ctx.fill(); }
        ctx.fillStyle = shadeA(C.pads, 0.1, show); ctx.beginPath(); ctx.ellipse(0, 14 + 16 * (1 - show), 74, 26 * show, 0, 0, TAU); ctx.fill(); }
    // claws: ivory hooks sliding out from between the toe tufts, the pink quick inside
    if (cl > 0.04) for (const T of toes) { const cx = T.cx + 4, cy = T.cy + T.ry * 0.86, L_ = 26 * cl; ctx.fillStyle = 'rgba(222,212,190,0.92)'; ctx.strokeStyle = col(CAT_INK, 0.45); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(cx - 4, cy - 6); ctx.quadraticCurveTo(cx - 3, cy + L_ * 0.6, cx + 5, cy + L_); ctx.quadraticCurveTo(cx + 2, cy + L_ * 0.45, cx + 4, cy - 6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    // ink silhouette, the rim glow inside its edge, a broken fringe of fur across it
    ctx.strokeStyle = col(CAT_INK, 0.8); ctx.lineWidth = 4; ctx.stroke(SIL);
    ctx.save(); ctx.clip(SIL); ctx.filter = 'blur(5px)'; ctx.strokeStyle = col(rimC, 0.8); ctx.lineWidth = 16; ctx.stroke(SIL); ctx.restore();
    const fr = rngFrom(seed + 99); ctx.lineCap = 'round';
    for (let k = 0; k < 140; k++) { const side = fr() < 0.5 ? -1 : 1, yy = lerp(top + 100, wr + 60, fr()), xx = side * lerp(104, 88, clamp((yy - top) / (wr - top))), L_ = 8 + fr() * 18, a = side * (0.35 + fr() * 0.5);
        ctx.strokeStyle = fr() < 0.55 ? col(rimC, 0.8) : tintA(base, 0.3, 0.85); ctx.lineWidth = 1.4 + fr() * 2.2; ctx.beginPath(); ctx.moveTo(xx - side * 5, yy - 4); ctx.quadraticCurveTo(xx + side * L_ * 0.5, yy + L_ * 0.2, xx + Math.sin(a) * L_, yy + Math.cos(a) * L_ * 0.8); ctx.stroke(); }
    // the toe tufts: pale fur spilling between and over the toes at the ground
    { const tf = rngFrom(seed * 7 + 3); for (let i = 0; i < 4; i++) { const T = toes[i]; for (let q = 0; q < 9; q++) { const u = tf() * 2 - 1, qx = T.cx + u * T.rx * 0.8, qy = T.cy - T.ry * (0.2 + tf() * 0.5) * (1 - Math.abs(u) * 0.4), L_ = 10 + tf() * 16, a = Math.PI / 2 + u * 0.6;
        ctx.strokeStyle = tf() < 0.5 ? tintA(base, 0.3, 0.55) : col(mix(base, furDk, 0.4), 0.35); ctx.lineWidth = 1.4 + tf() * 1.6; ctx.beginPath(); ctx.moveTo(qx, qy); ctx.quadraticCurveTo(qx + Math.cos(a) * L_ * 0.5, qy + Math.sin(a) * L_ * 0.5, qx + Math.cos(a) * L_, qy + Math.sin(a) * L_); ctx.stroke(); } } }
    ctx.restore();
}
// splinters and scratch marks where the claws dig into the plank; a fine shiver of water in the puddle
function dcScratch(ctx, x, y, s, k, seed = 1) {
    if (k <= 0.02) return; const r = rngFrom(seed); ctx.strokeStyle = `rgba(200,170,130,${0.6 * k})`; ctx.lineCap = 'round';
    for (let q = 0; q < 6; q++) { const sx = x + (q - 2.5) * 34 * s + (r() - 0.5) * 10, L_ = (20 + r() * 40) * k * s; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(sx + (r() - 0.5) * 8 * s, y + L_); ctx.stroke(); }
}

// the cat's chest and chin above the forelegs in the paw close-up (drawn first, soft-focused by the caller)
function catChestECU(ctx, C, x, y, s, t, Lt, o = {}) {
    const tr = catTrem(t, o.trem || 0, 4), rimC = Lt.rim || '#ffd0a0', amb = Lt.amb || '#141020';
    ctx.save(); ctx.translate(x + tr[0] * s, y + tr[1] * s + Math.sin(t * 2.2) * 6 * s); ctx.scale(s, s);
    const P = dcSmooth2D([[-520, -900], [-470, -300], [-380, 40], [-200, 180], [0, 230], [200, 180], [380, 40], [470, -300], [520, -900]], 0.7);
    ctx.fillStyle = C.belly; ctx.fill(P); ctx.save(); ctx.clip(P); const r = rngFrom(77); ctx.lineCap = 'round';
    for (let k = 0; k < 700; k++) { const xx = (r() * 2 - 1) * 480, yy = -900 + r() * 1120, L_ = 30 + r() * 50, a = Math.PI / 2 + xx / 900 + (r() - 0.5) * 0.3, lum = r();
        ctx.strokeStyle = lum < 0.5 ? shadeA(C.belly, 0.12 + lum * 0.2, 0.45) : tintA(C.belly, 0.3, 0.4); ctx.lineWidth = 2 + r() * 3; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + Math.cos(a) * L_ * 0.5, yy + Math.sin(a) * L_ * 0.5, xx + Math.cos(a) * L_, yy + Math.sin(a) * L_); ctx.stroke(); }
    if (C.patches && C.patches[1]) { ctx.fillStyle = col(C.patches[1][0], 0.85); ctx.filter = 'blur(14px)'; ctx.beginPath(); ctx.ellipse(-420, -700, 220, 400, 0.2, 0, TAU); ctx.fill(); ctx.filter = 'none'; }
    ctx.fillStyle = lg(ctx, -520, 0, 520, 0, [[0, col(rimC, 0.4)], [0.2, 'rgba(0,0,0,0)'], [0.5, col(amb, 0.35)], [0.8, 'rgba(0,0,0,0)'], [1, col(rimC, 0.45)]]); ctx.fillRect(-600, -1000, 1200, 1300);
    ctx.fillStyle = lg(ctx, 0, -100, 0, 240, [[0, 'rgba(0,0,0,0)'], [1, col(amb, 0.5)]]); ctx.fillRect(-600, -200, 1200, 500); ctx.restore();
    ctx.save(); ctx.clip(P); ctx.filter = 'blur(6px)'; ctx.strokeStyle = col(rimC, 0.9); ctx.lineWidth = 22; ctx.stroke(P); ctx.restore();
    ctx.restore();
}

// ---------------------------------------------------------------- the eyes, extreme close-up (S3)
// x, y: the point between the eyes; s: scale (1 = eyes 520 apart, each 330 wide). e: { pupil 0..1 (slit -> disc),
// open, nyst, lookX, lookY, third, wet, trem, squint, blink }. The frame is all fur: calico mask, the nose bridge,
// and in each eye a fibrous iris, the pupil, the wet cornea reflecting the dawn harbour.
function catEyesECU(ctx, C, x, y, s, t, Lt, e = {}) {
    const tr = catTrem(t, e.trem || 0, 12), rimC = Lt.rim || '#ffd0a0', amb = Lt.amb || '#141020', fur = C.base;
    const nyPh = (t * 2.6) % 1, nyst = (e.nyst || 0) * (nyPh < 0.82 ? nyPh / 0.82 : 1 - (nyPh - 0.82) / 0.18) * 2 - (e.nyst || 0);   // slow drift, fast snap
    ctx.save(); ctx.translate(x + tr[0] * 2.2 * s, y + tr[1] * 2 * s); ctx.scale(s, s);
    // ---- the fur field: white base, the black patch over the left eye, orange over the right brow
    ctx.fillStyle = fur; ctx.fillRect(-1400, -1400, 2800, 2800);
    ctx.save(); ctx.filter = 'blur(26px)';
    if (C.name === 'mike') { ctx.fillStyle = C.patches[1][0]; smoothPath(ctx, [[-900, -900], [-60, -900], [-40, -520], [-90, -180], [-150, 120], [-420, 260], [-900, 300]], true, 0.6); ctx.fill();
        ctx.fillStyle = C.patches[0][0]; smoothPath(ctx, [[80, -900], [900, -900], [900, -120], [520, -200], [260, -260], [110, -420]], true, 0.6); ctx.fill(); }
    else if (C.stripes) { ctx.fillStyle = col(C.stripeCol, 0.6); for (const dx of [-60, -20, 20, 60]) { ctx.beginPath(); ctx.ellipse(dx * 1.4, -560, 16, 220, dx * 0.004, 0, TAU); ctx.fill(); } }
    ctx.fillStyle = col(C.belly, 0.95); ctx.beginPath(); ctx.ellipse(0, 620, 330, 330, 0, 0, TAU); ctx.fill();
    ctx.filter = 'none'; ctx.restore();
    // fur strokes: flowing up and out from the nose bridge, round the eyes, tight and short near the lids
    const r = rngFrom(C.seed * 13 + 5); ctx.lineCap = 'round';
    const tone = (xx, yy) => { if (C.name !== 'mike') return fur; if (yy < 300 - (xx + 150) * 0.2 && xx < -90 + (yy + 500) * 0.05) return C.patches[1][0]; if (xx > 110 && yy < -230 + (xx - 110) * 0.1) return C.patches[0][0]; return yy > 360 ? C.belly : fur; };
    for (let k = 0; k < 3400; k++) { const xx = (r() * 2 - 1) * 820, yy = -880 + r() * 1760, dl = Math.hypot(Math.abs(xx) - 270, yy + 10);
        if (dl < 175) continue;   // not over the eyes
        const ang = Math.atan2(yy + 10, Math.abs(xx) - 270), flow = (Math.abs(xx) < 140 ? -Math.PI / 2 + (xx / 140) * 0.3 : ang + Math.PI / 2 * 0.65 * Math.sign(xx || 1)) + (r() - 0.5) * 0.3;
        const dir = Math.abs(xx) < 140 ? flow : (xx < 0 ? Math.PI - (ang + 0.9) : ang + 0.9), L_ = (dl < 260 ? 14 : 26) + r() * 30, c0 = tone(xx, yy), lum = r();
        ctx.strokeStyle = lum < 0.45 ? col(mix(c0, '#000000', 0.25 + lum * 0.3), 0.32) : col(mix(c0, '#ffffff', 0.2 + (lum - 0.45) * 0.5), 0.4); ctx.lineWidth = 1.8 + r() * 2.8;
        ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + Math.cos(dir) * L_ * 0.5 + (r() - 0.5) * 6, yy + Math.sin(dir) * L_ * 0.5, xx + Math.cos(dir) * L_, yy + Math.sin(dir) * L_); ctx.stroke(); }
    // the form: the brow ridge catches the backlight, the sockets and the bridge sides in shade, the muzzle glows
    ctx.fillStyle = lg(ctx, 0, -900, 0, 900, [[0, col(rimC, 0.28)], [0.28, 'rgba(0,0,0,0)'], [0.55, 'rgba(0,0,0,0)'], [1, col(amb, 0.45)]]); ctx.fillRect(-1400, -1400, 2800, 2800);
    for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, sd * 270, 10, 150, 330, [[0, col(amb, 0.55)], [1, col(amb, 0)]]); ctx.fillRect(-1400, -1400, 2800, 2800); }
    ctx.save(); ctx.filter = 'blur(40px)'; ctx.fillStyle = col(amb, 0.28); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 120, 300, 50, 260, -sd * 0.15, 0, TAU); ctx.fill(); } ctx.restore();
    // a warm key from upper left (the low sun skimming the face)
    ctx.fillStyle = rg(ctx, -500, -500, 50, 1300, [[0, 'rgba(255,200,140,0.22)'], [1, 'rgba(255,200,140,0)']]); ctx.fillRect(-1400, -1400, 2800, 2800);
    // nose leather at the bottom of the frame
    ctx.fillStyle = lg(ctx, 0, 500, 0, 640, [[0, tint(C.nose, 0.15)], [1, shade(C.nose, 0.3)]]); ctx.beginPath(); ctx.moveTo(-95, 520); ctx.quadraticCurveTo(0, 488, 95, 520); ctx.quadraticCurveTo(60, 600, 0, 660); ctx.quadraticCurveTo(-60, 600, -95, 520); ctx.fill();
    ctx.strokeStyle = col(CAT_INK, 0.55); ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ellipse(ctx, -24, 530, 26, 9); ctx.fill();
    // ---- the eyes
    const op = clamp((e.open ?? 1) * (1 - (e.blink || 0)) * (1 - 0.4 * (e.squint || 0)), 0, 1.25), pup = clamp(e.pupil ?? 0.4);
    for (const sd of [-1, 1]) {
        const cx = sd * 270, cy = 0, ew = 168, eh = 128 * op, ix = cx + ((e.lookX || 0) + nyst) * 46, iy = cy + (e.lookY || 0) * 30;
        const eyeP = () => { const P = new Path2D(); P.moveTo(cx - sd * ew, cy + 18); P.bezierCurveTo(cx - sd * ew * 0.55, cy - eh * 1.25, cx + sd * ew * 0.55, cy - eh * 1.2, cx + sd * ew * 1.02, cy - 22); P.bezierCurveTo(cx + sd * ew * 0.6, cy + eh * 1.05 + 6, cx - sd * ew * 0.5, cy + eh * 1.1 + 12, cx - sd * ew, cy + 18); P.closePath(); return P; };
        const EP = eyeP();
        // the socket: the fur dips into a dark rim around the eye
        ctx.save(); ctx.filter = 'blur(10px)'; ctx.lineWidth = 46; ctx.strokeStyle = col(mix(fur, '#000000', 0.55), 0.6); ctx.stroke(EP); ctx.filter = 'none'; ctx.restore();
        if (op > 0.03) {
            ctx.save(); ctx.clip(EP);
            // iris: green-gold at the centre, amber, a dark limbal ring; fibres radiating, crypts
            ctx.fillStyle = rg(ctx, ix - 18, iy - 24, 10, 190, [[0, tint(C.eye, 0.45)], [0.35, tint(C.eye, 0.15)], [0.7, C.eye], [0.9, C.eye2], [1, shade(C.eye2, 0.5)]]); ctx.fillRect(cx - 260, cy - 260, 520, 520);
            const rr = rngFrom(sd * 7 + 50);
            for (let q = 0; q < 260; q++) { const a = rr() * TAU, r0 = 40 + rr() * 50, r1 = r0 + 40 + rr() * 110, w_ = 1 + rr() * 2.2;
                ctx.strokeStyle = rr() < 0.55 ? col(mix(C.eye2, '#000000', 0.3), 0.3) : col(mix(C.eye, '#ffffff', 0.4), 0.28); ctx.lineWidth = w_;
                ctx.beginPath(); ctx.moveTo(ix + Math.cos(a) * r0, iy + Math.sin(a) * r0); ctx.quadraticCurveTo(ix + Math.cos(a + 0.05) * (r0 + r1) / 2, iy + Math.sin(a + 0.05) * (r0 + r1) / 2, ix + Math.cos(a) * r1, iy + Math.sin(a) * r1); ctx.stroke(); }
            ctx.strokeStyle = col(mix(C.eye2, '#000000', 0.6), 0.6); ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(ix, iy, 186, 0, TAU); ctx.stroke();
            // the pupil: a vertical slit with soft edges that floods open into a black disc
            const pw = lerp(14, 108, pup), ph = lerp(120, 112, pup), k2 = lerp(0.3, 1, pup);
            const PP = (g) => { const P = new Path2D(), w_ = pw + g, h_ = ph + g; P.moveTo(ix, iy - h_); P.bezierCurveTo(ix + w_ * 1.33, iy - h_ * k2, ix + w_ * 1.33, iy + h_ * k2, ix, iy + h_); P.bezierCurveTo(ix - w_ * 1.33, iy + h_ * k2, ix - w_ * 1.33, iy - h_ * k2, ix, iy - h_); return P; };
            ctx.save(); ctx.filter = 'blur(7px)'; ctx.fillStyle = 'rgba(10,6,8,0.55)'; ctx.fill(PP(10)); ctx.restore();
            ctx.fillStyle = '#050305'; ctx.fill(PP(0));
            // the tapetum glints faintly deep inside the dilated pupil
            if (pup > 0.5) { ctx.fillStyle = rg(ctx, ix + 10, iy + 30, 4, pw, [[0, `rgba(120,160,80,${0.18 * (pup - 0.5)})`], [1, 'rgba(0,0,0,0)']]); ctx.fill(PP(0)); }
            // the nictitating membrane creeping in from the inner corner (illness)
            if ((e.third || 0) > 0.02) { const k3 = e.third; ctx.fillStyle = col('#d8c4bc', 0.82); ctx.beginPath(); ctx.moveTo(cx - sd * ew * 1.05, cy - 80); ctx.quadraticCurveTo(cx - sd * ew * (1 - k3 * 0.9), cy + 10, cx - sd * ew * 1.05, cy + 110); ctx.closePath(); ctx.fill(); }
            // the upper lid's shadow on the eyeball; the wet line along the lower lid
            ctx.fillStyle = lg(ctx, 0, cy - eh * 1.1, 0, cy - eh * 0.2, [[0, 'rgba(0,0,0,0.6)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(cx - 260, cy - 260, 520, 260);
            // the cornea reflects the harbour: a band of bright dawn sky, the dark line of the far shore, the sun
            ctx.save(); ctx.translate(ix - 30, iy - 40); ctx.rotate(-0.12 * sd);
            ctx.fillStyle = lg(ctx, 0, -70, 0, 10, [[0, 'rgba(255,220,180,0)'], [0.4, 'rgba(255,220,180,0.32)'], [1, 'rgba(255,190,150,0.12)']]); ctx.beginPath(); ctx.ellipse(0, -30, 120, 46, 0, Math.PI, 0); ctx.fill();
            ctx.strokeStyle = 'rgba(20,14,24,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-110, -30); ctx.quadraticCurveTo(-40, -36, 0, -28); ctx.quadraticCurveTo(50, -34, 110, -30); ctx.stroke();
            ctx.restore();
            ctx.fillStyle = 'rgba(255,248,236,0.95)'; ellipse(ctx, ix - 62, iy - 70, 26, 18); ctx.fill(); ctx.fillStyle = 'rgba(255,248,236,0.55)'; ellipse(ctx, ix + 58, iy + 66, 10, 7); ctx.fill();
            ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.4 * (e.wet || 0)})`; ctx.beginPath(); ctx.ellipse(cx + sd * 10, cy + eh * 0.92, ew * 0.7, 6, 0, 0, TAU); ctx.fill();
            ctx.restore();
        }
        // the lids: the dark rim (cats have black-lined eyes), thick above, thinner below
        ctx.strokeStyle = '#120a0a'; ctx.lineWidth = 14; ctx.lineJoin = 'round'; ctx.stroke(EP);
        ctx.strokeStyle = col(rimC, 0.35); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - sd * ew * 0.6, cy - eh * 1.05 - 12); ctx.quadraticCurveTo(cx, cy - eh * 1.25 - 14, cx + sd * ew * 0.7, cy - eh * 0.95 - 14); ctx.stroke();
        // the tear-duct line and a wet stain running down from the inner corner
        ctx.save(); ctx.filter = 'blur(3px)'; ctx.strokeStyle = 'rgba(20,12,12,0.7)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(cx - sd * ew * 0.98, cy + 20); ctx.quadraticCurveTo(cx - sd * ew * 1.08, cy + 60, cx - sd * ew * 1.12, cy + 96); ctx.stroke(); ctx.restore();
        ctx.strokeStyle = `rgba(220,230,240,${0.25 * (e.wet || 0)})`; ctx.lineWidth = 6; ctx.stroke();
        // long brow whiskers above each eye
        ctx.strokeStyle = col('#fbf6ec', 0.85); ctx.lineCap = 'round';
        for (let q = 0; q < 4; q++) { const bx = cx + sd * (-60 + q * 30), by = cy - eh - 70 - q * 6, a = -Math.PI / 2 + sd * (0.5 + q * 0.12) + Math.sin(t * 8 + q) * (e.trem || 0) * 0.03; ctx.lineWidth = 3.6 - q * 0.4;
            ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + Math.cos(a) * 220, by + Math.sin(a) * 160, bx + Math.cos(a + sd * 0.45) * 330, by + Math.sin(a + sd * 0.45) * 290); ctx.stroke(); }
    }
    // the backlight breaking through the fur tips along the top of the head
    ctx.fillStyle = lg(ctx, 0, -900, 0, -500, [[0, col(rimC, 0.35)], [1, col(rimC, 0)]]); ctx.fillRect(-1400, -1400, 2800, 900);
    ctx.restore();
}
