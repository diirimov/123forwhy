// ============================================================================
// THE POISONED CANDY · V2 · the X-ray: a passing cold light shows the bone beneath her face, as on a radiograph. Everything is tied to her own
// features through the face rig's projection (gzP): orbits on her eyes, the nasal opening on her nose, the bite on her lips, the jaw on her jaw.
//   xrFace(ctx, C, e, Hh, mask, k, t)   call it from the head's `over` hook (after the face, before the front hair)
//        mask(x) -> fills the canvas x (screen space) with the part that is revealed; k overall strength
//   xrNeck(ctx, s-units ...)            the first vertebrae below the jaw, drawn on the neck before the head
// ============================================================================
'use strict';
const XR = { hi: '#eef4ff', bone: '#a4b7d6', mid: '#566f9e', deep: '#070b22' };
const xrMir = a => a.concat(a.slice().reverse().map(([u, v]) => [-u, v]));
function xrDraw(x, C, e, Hh) {
    const P = (px, py) => gzP(C, px, py).slice(0, 2), L = a => a.map(q => P(q[0], q[1])), d = 26 * clamp(e.open || 0, 0, 1);
    const sub = (a, k = 0.5) => { const Q = L(a), n = Q.length, at = i => Q[(i + n) % n]; for (let i = 0; i < n; i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2); if (!i) x.moveTo(p1[0], p1[1]); x.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k / 3, p1[1] + (p2[1] - p0[1]) * k / 3, p2[0] - (p3[0] - p1[0]) * k / 3, p2[1] - (p3[1] - p1[1]) * k / 3, p2[0], p2[1]); } x.closePath(); };
    const rib = (a, w0, w1, w2, c) => { x.fillStyle = c; gzRib(x, L(a), w0, w1, w2); };
    const soft = (r, fn) => { x.save(); x.filter = `blur(${r}px)`; fn(); x.restore(); };
    // 1. flesh: nearly dark, a little lighter where the light passes through more of it, brightest along the skin line
    gzPath(x, Hh, true, 0.5); x.fillStyle = 'rgba(8,13,40,0.93)'; x.fill(); x.save(); gzPath(x, Hh, true, 0.5); x.clip();
    { const c = P(0, 10); x.fillStyle = rg(x, c[0], c[1], 30, 250, [[0, 'rgba(70,100,170,0.10)'], [0.62, 'rgba(70,104,180,0.16)'], [1, 'rgba(120,160,230,0.34)']]); x.fillRect(-320, -330, 640, 640); }
    soft(5, () => { gzPath(x, Hh, true, 0.5); x.strokeStyle = 'rgba(150,188,250,0.55)'; x.lineWidth = 9; x.stroke(); });
    x.globalCompositeOperation = 'lighter';
    // 2. the braincase and the upper face in one piece, open at the orbits and the nose
    const cran = xrMir([[0, -228], [58, -221], [102, -194], [128, -146], [135, -94], [129, -52], [121, -30], [126, -10], [139, 14], [140, 30], [120, 44], [104, 56], [90, 66], [72, 80], [60, 96], [52, 110], [26, 116], [0, 117]]);
    const orb = s => [[s * 27, -14], [s * 33, -30], [s * 52, -38], [s * 80, -37], [s * 103, -27], [s * 113, -6], [s * 111, 16], [s * 101, 36], [s * 78, 46], [s * 52, 41], [s * 36, 28], [s * 28, 8]];
    const nose = [[0, 33], [9, 38], [18, 54], [25, 70], [20, 80], [8, 79], [0, 84], [-8, 79], [-20, 80], [-25, 70], [-18, 54], [-9, 38]];
    const face = () => { x.beginPath(); sub(cran, 0.55); sub(orb(1)); sub(orb(-1)); sub(nose); };
    face(); x.fillStyle = lg(x, 0, P(0, -230)[1], 0, P(0, 120)[1], [[0, col(XR.mid, 0.62)], [0.42, col(XR.mid, 0.50)], [0.62, col(XR.bone, 0.46)], [1, col(XR.bone, 0.62)]]); x.fill('evenodd');
    // the skull is thickest at its edge: there it burns brightest
    x.save(); x.beginPath(); sub(cran, 0.55); x.clip(); soft(6, () => { x.beginPath(); sub(cran, 0.55); x.strokeStyle = col(XR.bone, 0.46); x.lineWidth = 17; x.stroke(); }); x.beginPath(); sub(cran, 0.55); x.strokeStyle = col(XR.hi, 0.58); x.lineWidth = 3.0; x.stroke(); x.restore();
    // the forehead is not a flat plate: the spongy layer between its two tables, and the imprint of the vessels
    x.save(); x.beginPath(); sub(cran, 0.55); sub(orb(1)); sub(orb(-1)); x.clip('evenodd'); { const r = rngFrom(9); for (let i = 0; i < 320; i++) { const p = P((r() - 0.5) * 250, -222 + r() * 176); x.fillStyle = r() < 0.5 ? 'rgba(190,212,250,0.030)' : 'rgba(190,212,250,0.018)'; ellipse(x, p[0], p[1], 2 + r() * 7, 2 + r() * 5, r() * 3); x.fill(); } for (const s of [-1, 1]) { rib([[s * 58, -52], [s * 74, -96], [s * 66, -140], [s * 84, -178]], 0.6, 2.2, 0.5, 'rgba(6,10,44,0.0)'); } const q = P(-34, -120); x.fillStyle = rg(x, q[0], q[1], 8, 130, [[0, 'rgba(176,200,240,0.16)'], [1, 'rgba(176,200,240,0)']]); x.fillRect(-300, -300, 600, 400); } x.restore();
    // temporal line, cheekbone and arch, the pillars of the upper jaw
    for (const s of [-1, 1]) {
        rib([[s * 112, -34], [s * 121, -78], [s * 108, -128], [s * 82, -160]], 1, 4, 0.6, col(XR.bone, 0.30));
        rib([[s * 90, 50], [s * 114, 40], [s * 134, 26]], 9, 10, 5, col(XR.bone, 0.26)); rib([[s * 100, 40], [s * 118, 31], [s * 136, 19]], 1, 2.8, 1, col(XR.hi, 0.55));
        rib([[s * 92, 58], [s * 76, 76], [s * 62, 98]], 7, 6, 4, col(XR.bone, 0.22));
        rib([[s * 30, 30], [s * 32, 62], [s * 36, 96]], 3, 9, 6, col(XR.bone, 0.30));
        const f = P(s * 58, 58); x.save(); x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(10,16,48,0.55)'; ellipse(x, f[0], f[1], 4.6, 3.6); x.fill(); x.restore();
    }
    // orbits: the rim bright, the depth black, fissure and the ball of the eye only just there
    for (const s of [-1, 1]) {
        x.save(); x.beginPath(); sub(orb(s)); x.clip(); x.globalCompositeOperation = 'source-over'; const c = P(s * 70, 2); x.fillStyle = rg(x, c[0], c[1], 6, 58, [[0, 'rgba(2,4,16,0.90)'], [0.7, 'rgba(5,9,30,0.74)'], [1, 'rgba(30,46,92,0.35)']]); x.fillRect(c[0] - 70, c[1] - 60, 140, 120);
        x.globalCompositeOperation = 'lighter'; const b = P(s * JF.eliza.ex + 15 * (e.lookX || 0) * 0.5, 1); x.fillStyle = rg(x, b[0], b[1], 10, 34, [[0, 'rgba(90,126,200,0.10)'], [0.82, 'rgba(120,160,235,0.20)'], [1, 'rgba(120,160,235,0)']]); ellipse(x, b[0], b[1], 34, 34); x.fill();
        rib([[s * 46, -16], [s * 58, -4], [s * 60, 14]], 1, 5, 1, 'rgba(120,150,215,0.20)'); x.restore();
        x.beginPath(); sub(orb(s)); x.strokeStyle = col(XR.bone, 0.62); x.lineWidth = 4; x.stroke(); rib([[s * 30, -30], [s * 60, -42], [s * 92, -37], [s * 113, -16]], 1.5, 6.5, 1.5, col(XR.hi, 0.62)); rib([[s * 108, 26], [s * 80, 49], [s * 46, 40]], 1, 5, 1, col(XR.hi, 0.50));
    }
    // frontal sinus, nasal bones, the opening with its thin wall and scrolls
    x.save(); x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(10,16,48,0.42)'; x.beginPath(); sub([[0, -40], [16, -58], [32, -54], [34, -42], [18, -34], [6, -28], [0, -30], [-6, -28], [-18, -34], [-32, -43], [-30, -55], [-14, -59]]); x.fill(); x.restore();
    rib([[-7, -22], [-8, 6], [-12, 32]], 3, 7, 3, col(XR.hi, 0.50)); rib([[7, -22], [8, 6], [12, 32]], 3, 7, 3, col(XR.hi, 0.42));
    x.save(); x.beginPath(); sub(nose); x.clip(); x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(3,5,20,0.86)'; x.fillRect(-60, -10, 140, 140); x.globalCompositeOperation = 'lighter'; rib([[0, 34], [1.5, 58], [0, 84]], 1.4, 2.6, 5, col(XR.bone, 0.62)); for (const s of [-1, 1]) { rib([[s * 22, 58], [s * 11, 62], [s * 9, 69]], 1, 4.6, 1, col(XR.bone, 0.34)); rib([[s * 23, 70], [s * 11, 73], [s * 9, 79]], 1, 4.6, 1, col(XR.bone, 0.30)); } x.restore();
    x.beginPath(); sub(nose); x.strokeStyle = col(XR.hi, 0.55); x.lineWidth = 2.6; x.stroke();
    // 3. the lower jaw: rami, angle, body, chin; it drops as far as her own does
    const jaw = xrMir([[0, 183 + d], [24, 181 + d], [48, 170 + d], [74, 150 + d], [96, 126 + d * 0.8], [110, 100 + d * 0.5], [118, 66], [124, 34], [132, 20], [121, 14], [111, 26], [104, 34], [98, 60], [88, 92 + d * 0.5], [72, 112 + d * 0.9], [54, 124 + d], [24, 131 + d], [0, 132 + d]]);
    x.beginPath(); sub(jaw, 0.5); x.fillStyle = lg(x, 0, P(0, 20)[1], 0, P(0, 188 + d)[1], [[0, col(XR.mid, 0.44)], [0.6, col(XR.bone, 0.46)], [1, col(XR.bone, 0.70)]]); x.fill(); x.strokeStyle = col(XR.hi, 0.60); x.lineWidth = 2.8; x.stroke();
    rib([[-70, 156 + d], [0, 187 + d], [70, 156 + d]], 1, 8, 1, col(XR.hi, 0.55)); for (const s of [-1, 1]) { rib([[s * 106, 40], [s * 102, 76], [s * 90, 108 + d]], 1, 6, 1, col(XR.hi, 0.36)); const f = P(s * 39, 154 + d); x.save(); x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(8,12,40,0.6)'; ellipse(x, f[0], f[1], 3.8, 3.2); x.fill(); x.restore(); }
    rib([[0, 144 + d], [1.5, 160 + d], [0, 176 + d]], 1, 2.4, 1, col(XR.hi, 0.30));
    // 4. teeth, the densest thing in the body: roots faint in the bone, crowns almost white. Child's teeth: two large upper incisors
    const row = (y0, dir, W_, H_, R_, bow) => { for (const s of [-1, 1]) { let px = 0.7; for (let i = 0; i < W_.length; i++) { const w = W_[i], a = px, b = px + w - 1.1, m = (a + b) / 2, yb = y0 + bow * (m / 50) ** 2, h = H_[i] * dir, r = R_[i] * dir; px += w;
        x.beginPath(); { const p = [P(s * (a + w * 0.18), yb), P(s * (m + 0.6), yb - r), P(s * (b - w * 0.14), yb)]; x.moveTo(...p[0]); x.quadraticCurveTo(p[1][0] - s * 2, p[1][1], p[1][0], p[1][1]); x.quadraticCurveTo(p[1][0] + s * 2.4, p[1][1], ...p[2]); x.closePath(); } x.fillStyle = col(XR.bone, 0.34 * (1 - i * 0.06)); x.fill();
        x.beginPath(); { const p = [P(s * (a + 0.9), yb), P(s * a, yb + h * 0.55), P(s * (a + 1.0), yb + h), P(s * (b - 1.0), yb + h * 0.97), P(s * b, yb + h * 0.55), P(s * (b - 0.9), yb)]; x.moveTo(...p[0]); x.quadraticCurveTo(...p[1], ...p[2]); x.quadraticCurveTo(...P(s * m, yb + h * 1.05), ...p[3]); x.quadraticCurveTo(...p[4], ...p[5]); x.closePath(); } x.save(); x.globalCompositeOperation = 'source-over'; x.fillStyle = lg(x, 0, P(0, yb)[1], 0, P(0, yb + h)[1], [[0, cm(XR.bone, XR.hi, 0.72)], [1, '#ffffff']]); x.globalAlpha *= 0.98 - i * 0.05; x.fill(); x.strokeStyle = 'rgba(20,30,76,0.55)'; x.lineWidth = 0.9; x.stroke(); x.restore(); } } };
    x.save(); x.globalCompositeOperation = 'source-over'; x.beginPath(); sub([[-50, 104], [0, 107], [50, 104], [48, 128 + d], [0, 134 + d], [-48, 128 + d]], 0.5); x.fillStyle = 'rgba(3,5,20,0.50)'; x.fill(); x.restore();
    row(107, 1, [11.2, 8.6, 8.4, 8.2, 8.4, 8.2], [14.4, 12.6, 12.8, 11.4, 10.6, 9.8], [20, 18, 22, 17, 14, 12], -4.5);
    row(133 + d, -1, [7.4, 7.6, 8.0, 8.2, 8.8, 8.6], [11.6, 11.6, 12, 10.8, 10, 9.4], [17, 17, 19, 16, 13, 11], -6);
    // sutures: hair-fine
    x.strokeStyle = col(XR.hi, 0.26); x.lineWidth = 1.3; x.beginPath(); for (let i = 0; i <= 54; i++) { const u = -1 + i / 27, p = P(u * 118, -150 - 34 * (1 - u * u) + (i % 2 ? 3.6 : -2.6) * (0.5 + hash(i) * 0.7)); i ? x.lineTo(...p) : x.moveTo(...p); } x.stroke();
    x.restore(); x.globalCompositeOperation = 'source-over';
}
// put the drawing on the face through a mask
function xrFace(ctx, C, e, Hh, mask, k, flare = 0) {
    if (k <= 0.004) return; const c = pooled('xr', W, H), x = c.getContext('2d'), m = ctx.getTransform(); x.setTransform(m); xrDraw(x, C, e, Hh); x.setTransform(1, 0, 0, 1, 0, 0); x.filter = 'none'; x.globalAlpha = 1;
    x.globalCompositeOperation = 'destination-in'; mask(x); x.globalCompositeOperation = 'source-over';
    ctx.save(); gzPath(ctx, Hh, true, 0.5); ctx.clip(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k; ctx.drawImage(c, 0, 0); if (flare > 0.01) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, flare); ctx.drawImage(c, 0, 0); } ctx.restore();
}
// the neck: C3 to C6 between jaw and collar, in head units round (0, 0) = the eye line, drawn with the bust
function xrNeck(ctx, mask, k, d = 0) {
    if (k <= 0.004) return; const c = pooled('xrn', W, H), x = c.getContext('2d'); x.setTransform(ctx.getTransform());
    x.beginPath(); x.moveTo(-60, 116); x.bezierCurveTo(-54, 176, -54, 214, -76, 254); x.lineTo(76, 254); x.bezierCurveTo(54, 214, 54, 176, 60, 116); x.closePath(); x.fillStyle = 'rgba(8,13,40,0.90)'; x.fill(); x.save(); x.clip(); x.filter = 'blur(4px)'; x.strokeStyle = 'rgba(150,188,250,0.45)'; x.lineWidth = 9; x.stroke(); x.filter = 'none'; x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) { const y = 178 + i * 24 + d, w = 25 + i * 1.4; x.beginPath(); x.moveTo(-w, y); x.quadraticCurveTo(0, y - 4, w, y); x.quadraticCurveTo(w - 5, y + 9, w + 1, y + 17); x.quadraticCurveTo(0, y + 20, -w - 1, y + 17); x.quadraticCurveTo(-w + 5, y + 9, -w, y); x.closePath(); x.fillStyle = col(XR.bone, 0.50); x.fill(); x.strokeStyle = col(XR.hi, 0.55); x.lineWidth = 2; x.stroke();
        for (const q of [-1, 1]) { x.fillStyle = col(XR.bone, 0.30); gzRib(x, [[q * w, y + 6], [q * (w + 13), y + 10], [q * (w + 19), y + 17]], 9, 8, 2); } x.save(); x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(8,13,40,0.45)'; ellipse(x, 0, y + 8, 5, 4.5); x.fill(); x.restore(); }
    x.restore(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-in'; mask(x); x.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k; ctx.drawImage(c, 0, 0); ctx.restore();
}
