// ================================================================ V2 torsos
// The V1 busts were a rectangle with a rounded top: the arms hung off "joint caps". A V2 torso is built like a body:
// a neck that tapers into the trapezius, sloped shoulders that round over the deltoid, an armpit, a ribcage, a waist
// and hips (a woman's waist and bust, a man's straighter V, a child's small sloped shoulders and straight little
// trunk). It turns with the body (an elliptic cross-section: the silhouette narrows, the front, the placket and the
// buttons slide toward the turn), keeps most of its own uprightness when the head rolls, and dresses in cloth that
// follows it: the cardigan hangs open over a tee, pyjamas with their round collar and print, a blazer over a shirt.
// Arms come from cvArm2 at the shoulder sockets (cv2Body gives their screen positions); by default the torso hangs
// two relaxed arms itself, o.arms === false leaves them to the shot, o.arms = {L: {...}, R: {...}} poses them here.
//
// Units are face units (the head is ~435 tall), origin at the eye line, as in ttBust.
const CV2_BODY = {
    adult: { nk: 64, nb: 250, shX: 272, s0: 80, s1: 134, d1: 210, ax: 50, ay: 262, chest: [42, 380], waist: [82, 640], hip: [30, 930], depth: 0.62, sock: [26, 132], dx1: 56, dx2: 64 },
    child: { nk: 60, nb: 196, shX: 192, s0: 56, s1: 98, d1: 156, ax: 36, ay: 192, chest: [28, 300], waist: [30, 500], hip: [22, 700], depth: 0.7, sock: [20, 100], dx1: 42, dx2: 48 },
    man: { nk: 80, nb: 262, shX: 336, s0: 56, s1: 118, d1: 212, ax: 62, ay: 272, chest: [50, 400], waist: [78, 660], hip: [74, 930], depth: 0.6, sock: [30, 126], dx1: 64, dx2: 74 },
};
function cv2BodyKind(P) { return P.child ? 'child' : (P.female ? 'adult' : 'man'); }
// the torso's own frame inside the face frame: it rolls only a little with the head and it turns (bodyYaw)
function cv2BodyFrame(P, e, o = {}) {
    const B = CV2_BODY[o.kind || cv2BodyKind(P)], sh = -(e.shoulders || 0) * 30, br = (e.breath || 0) * 8;
    const by = clamp(o.bodyYaw ?? e.bodyYaw ?? (e.yaw || 0) * 0.55, -0.6, 0.6), th = by * 0.9, c = Math.cos(th), sn = Math.sin(th);
    const lean = o.lean ?? e.lean ?? 0;   // a bend toward the side the head rolls (the mother bending to her child)
    const nb = B.nb + (P.bustDrop || 0);
    return { B, sh, br, by, c, sn, nb, rollBack: -(e.roll || 0) * (o.rollKeep ?? 0.75) + lean * 0.12, pivot: [0, nb - 70] };
}
// a torso point (front coordinates: xf across the front, y down; depth k 0 at the silhouette, 1 on the front) -> face frame
function cv2Tp(F, xf, y, half) {
    const h = Math.max(1, half), d = F.B.depth * h, u = clamp(xf / h, -1, 1);
    return [xf * F.c + d * Math.sqrt(1 - u * u) * F.sn, y];
}
// the half-width of the trunk at height y (between the armpits and the hips), and its silhouette offset when turned
function cv2Half(F, y) {
    const B = F.B, nb = F.nb, pts = [[nb + B.ay, B.shX - B.ax], [nb + B.chest[1], B.shX - B.chest[0]], [nb + B.waist[1], B.shX - B.waist[0]], [nb + B.hip[1], B.shX - B.hip[0]], [nb + 2400, B.shX - B.hip[0] + 10]];
    if (y <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) { const k = (y - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]); return lerp(pts[i - 1][1], pts[i][1], smooth(k)); }
    return pts[pts.length - 1][1];
}
function cv2SilX(F, half, sd) { const d = F.B.depth * half; return sd * Math.sqrt(Math.pow(half * F.c, 2) + Math.pow(d * F.sn, 2)) + d * F.sn * 0.25; }
// screen position of a point given in the torso frame (for the shots: sockets, the waist, the chest)
function cv2BodyPt(x, y, s, P, ex, o, lx, ly) {
    const e = Object.assign({}, TT_EX0, CV2_EX0, ex), F = cv2BodyFrame(P, e, o);
    // the face frame: translate(x, y) rotate(roll) scale(s) translate(0, -pitch*6 + bob*14), then the torso's own roll about its pivot
    let px = lx, py = ly; const r = F.rollBack, pv = F.pivot; { const dx = px - pv[0], dy = py - pv[1]; px = pv[0] + dx * Math.cos(r) - dy * Math.sin(r); py = pv[1] + dx * Math.sin(r) + dy * Math.cos(r); }
    py += -e.pitch * 6 + e.bob * 14;
    const R = e.roll || 0; return [x + (px * Math.cos(R) - py * Math.sin(R)) * s, y + (px * Math.sin(R) + py * Math.cos(R)) * s];
}
// the shoulder sockets, waist and chest of a body, in screen coordinates
function cv2Body(x, y, s, P, ex, o = {}) {
    const e = Object.assign({}, TT_EX0, CV2_EX0, ex), F = cv2BodyFrame(P, e, o), B = F.B, nb = F.nb + F.sh * 0.8;
    const sock = sd => { const hx = B.shX - B.sock[0]; return cv2BodyPt(x, y, s, P, ex, o, cv2SilX(F, hx, sd), nb + B.sock[1]); };
    const at = (sd, yy) => cv2BodyPt(x, y, s, P, ex, o, cv2SilX(F, cv2Half(F, nb + yy), sd), nb + yy);
    const front = (xf, yy) => cv2BodyPt(x, y, s, P, ex, o, ...cv2Tp(F, xf, nb + yy, cv2Half(F, nb + yy)));
    const lx_ = (o.Lt && o.Lt.x) ?? 0.5, gshade = { p0: cv2BodyPt(x, y, s, P, ex, o, cv2SilX(F, B.shX + 130, -1), nb), p1: cv2BodyPt(x, y, s, P, ex, o, cv2SilX(F, B.shX + 130, 1), nb), litR: lx_ > 0 };
    return { gshade, L: sock(-1), R: sock(1), waistL: at(-1, B.waist[1]), waistR: at(1, B.waist[1]), chestL: at(-1, B.chest[1]), chestR: at(1, B.chest[1]), hipL: at(-1, B.hip[1]), hipR: at(1, B.hip[1]), front, at, F };
}

// ---------------------------------------------------------------- drawing
const CV2_LAYERS = {};
// one light across the whole body: the torso and its sleeves share it (no seams of shading where they overlap)
function cv2Stops(c, a, litR) {
    const S = litR ? [[0, _dk(c, 0.34 * a)], [0.22, _dk(c, 0.16 * a)], [0.5, c], [0.78, _lt(c, 0.08 * a)], [1, _lt(c, 0.12 * a)]] : [[0, _lt(c, 0.12 * a)], [0.22, _lt(c, 0.08 * a)], [0.5, c], [0.78, _dk(c, 0.16 * a)], [1, _dk(c, 0.34 * a)]];
    return S.map(q => [q[0], col(q[1])]); }
function cv2Layer(P, keep) { const k = P.name || 'anon'; let c = CV2_LAYERS[k]; if (!c) c = CV2_LAYERS[k] = mkCanvas(W, H); if (!keep) { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); } return c; }
function cv2Torso(ctx, P, e, Lt, t, o = {}) {
    const F = cv2BodyFrame(P, e, o), B = F.B, S = P.skin, lx = Lt.x ?? 0.5, kid = P.child ? 1 : 0;
    const nb = F.nb + F.sh * 0.8, nk = B.nk * (P.neck || 1), br = F.br;
    ctx.save();
    { const r = F.rollBack, pv = F.pivot; ctx.translate(pv[0], pv[1]); ctx.rotate(r); ctx.translate(-pv[0], -pv[1]); }
    // ---- the neck: tapers into the trapezius; a soft shadow under the jaw, the sternocleidomastoid hinted
    const drawNeck = () => { const n0 = 110, n1 = nb + 20, g = lg(ctx, -nk, 0, nk, 0, [[0, col(_dk(S.base, 0.3))], [0.5 + lx * 0.18, col(S.base)], [1, col(_dk(S.base, 0.34))]]);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-nk * 0.92, n0); ctx.quadraticCurveTo(-nk * 0.98, n1 - 60, -nk - 30, n1 + 10); ctx.lineTo(nk + 30, n1 + 10); ctx.quadraticCurveTo(nk * 0.98, n1 - 60, nk * 0.92, n0); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = rg(ctx, 0, nb - 10, 10, 220, [[0, 'rgba(0,0,0,0.22)'], [1, 'rgba(0,0,0,0)']]); ctx.save(); ctx.scale(1.4, 0.7); ellipse(ctx, 0, (nb - 10) / 0.7, 200, 200); ctx.fill(); ctx.restore();   // the same occlusion the chest gets (no seam at the neckline)
      ctx.fillStyle = rg(ctx, 0, n0 + 50, 4, nk * 1.6, [[0, col(S.dark, 0.5)], [0.6, col(S.dark, 0.18)], [1, col(S.dark, 0)]]); ctx.save(); ctx.scale(1, 0.6); ellipse(ctx, 0, (n0 + 40 + 40 * (e.jaw || 0)) / 0.6, nk * 1.7, nk * 1.3); ctx.fill(); ctx.restore();
      if (!kid) for (const sd of [-1, 1]) { ctx.strokeStyle = col(S.dark, 0.12); ctx.lineWidth = 10; ctx.filter = 'blur(4px)'; ctx.beginPath(); ctx.moveTo(sd * nk * 0.75, n0 + 20); ctx.quadraticCurveTo(sd * nk * 0.4, n1 - 40, sd * 10, n1 + 4); ctx.stroke(); ctx.filter = 'none'; }
      ctx.restore(); };
    if (!o.capsOnly) drawNeck();
    // ---- the silhouette
    const sil = [];
    const side = sd => { const sx = x => cv2SilX(F, x, sd);
        // neck base -> trapezius -> shoulder top -> deltoid -> (arm) -> armpit -> ribs/bust -> waist -> hip -> down
        const pts = [[sd * (nk + 6) * (1 + 0.1 * sd * F.sn), nb - 30 - br], [sx(nk + 70), nb + 10 - br * 0.6], [sx(B.shX - 24), nb + B.s0 - 6 - br * 0.3 + F.sh * 0.2], [sx(B.shX + B.dx1), nb + B.s1], [sx(B.shX + B.dx2), nb + B.d1], [sx(B.shX - B.ax + 6), nb + B.ay + 40],
            [sx(B.shX - B.chest[0]), nb + B.chest[1]], [sx(B.shX - B.waist[0]), nb + B.waist[1]], [sx(B.shX - B.hip[0]), nb + B.hip[1]], [sx(B.shX - B.hip[0] + 10), nb + 2400]];
        return pts; };
    const R = side(1), Lf = side(-1);
    const silPath = () => { ctx.beginPath(); const P0 = Lf.slice().reverse().concat(R); smoothPath(ctx, P0, false, 0.75); ctx.closePath(); };
    // ---- clothes
    const T = P.top, GS0 = cv2SilX(F, B.shX + 130, -1), GS1 = cv2SilX(F, B.shX + 130, 1);
    const drawCloth = () => {
    const shadeTrunk = (c, a = 1) => lg(ctx, GS0, 0, GS1, 0, cv2Stops(c, a, lx > 0));
    const ink = c => col(_dk(c, 0.72), 0.55);
    const halfAt = yy => cv2Half(F, yy);
    const fp = (xf, yy) => cv2Tp(F, xf, yy, halfAt(yy));
    const vline = (xf, y0, y1, n = 10) => { ctx.beginPath(); for (let i = 0; i <= n; i++) { const yy = lerp(y0, y1, i / n), hh = halfAt(yy), q = cv2Tp(F, xf * hh / halfAt(nb + B.chest[1]), yy, hh); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } };
    const rimLine = () => { ctx.save(); silPath(); ctx.clip(); ctx.filter = 'blur(6px)'; ctx.strokeStyle = col(Lt.rim || '#ffe0b0', 0.3 * Math.min(1.4, Lt.rimK ?? 0.6)); ctx.lineWidth = 18; ctx.beginPath(); const sd = lx > 0 ? 1 : -1, Q = sd > 0 ? R : Lf; ctx.moveTo(Q[1][0], Q[1][1]); for (let i = 2; i < 8; i++) ctx.lineTo(Q[i][0], Q[i][1]); ctx.stroke(); ctx.restore(); };
    const contact = () => { // ambient occlusion: under the jaw onto the chest, under the arms
        ctx.save(); silPath(); ctx.clip(); ctx.fillStyle = rg(ctx, 0, nb - 10, 10, 220, [[0, 'rgba(0,0,0,0.22)'], [1, 'rgba(0,0,0,0)']]); ctx.save(); ctx.scale(1.4, 0.7); ellipse(ctx, 0, (nb - 10) / 0.7, 200, 200); ctx.fill(); ctx.restore(); ctx.restore(); };
    const fold = (pts, c, w = 5, a = 0.3) => { ctx.save(); ctx.lineCap = 'round'; ctx.filter = 'blur(2px)'; ctx.strokeStyle = col(_dk(c, 0.55), a); ctx.lineWidth = w; smoothPath(ctx, pts, false, 0.6); ctx.stroke();
        ctx.strokeStyle = col(_lt(c, 0.25), a * 0.6); ctx.lineWidth = w * 0.6; ctx.translate(3, 4); smoothPath(ctx, pts, false, 0.6); ctx.stroke(); ctx.restore(); };
    let hoodNeck = null;   // the hoodie's neck column: drawn after contact(), which would darken it twice
    if (T === 'cardigan') {
        const tee = P.tee || '#efe6d6', kn = P.knit || '#b8603e';
        // the knit fills the whole silhouette; the tee shows in the opening between the fronts: a scoop neck showing
        // the collarbones, soft shading of the bust, a fold or two
        silPath(); ctx.fillStyle = shadeTrunk(kn, 1); ctx.fill();
        ctx.save(); silPath(); ctx.clip(); ctx.beginPath(); for (let i = 0; i <= 20; i++) { const yy = lerp(nb - 200, nb + 2400, i / 20), q = fp(-(kid ? 120 : 150), yy); ctx.lineTo(q[0], q[1]); } for (let i = 20; i >= 0; i--) { const yy = lerp(nb - 200, nb + 2400, i / 20), q = fp(kid ? 120 : 150, yy); ctx.lineTo(q[0], q[1]); } ctx.closePath(); ctx.clip();
        ctx.fillStyle = shadeTrunk(tee, 0.8); ctx.fillRect(-2000, nb - 400, 4000, 3000);
        { const sc = () => { ctx.beginPath(); const a = fp(-nk - 46, nb - 8), b = fp(0, nb + 92), c2 = fp(nk + 46, nb - 8); ctx.moveTo(a[0], a[1] - 40); ctx.lineTo(a[0], a[1]); ctx.quadraticCurveTo(lerp(a[0], b[0], 0.15), b[1] + 4, b[0], b[1]); ctx.quadraticCurveTo(lerp(c2[0], b[0], 0.15), b[1] + 4, c2[0], c2[1]); ctx.lineTo(c2[0], c2[1] - 40); ctx.closePath(); };
          sc(); ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, col(_dk(S.base, 0.3))], [0.5 + lx * 0.18, col(S.base)], [1, col(_dk(S.base, 0.34))]]); ctx.fill();   // the same light as the neck: no seam where they meet
          ctx.save(); sc(); ctx.clip(); ctx.filter = 'blur(5px)';
          for (const sd of [-1, 1]) { ctx.strokeStyle = col(S.dark, 0.2); ctx.lineWidth = 7; ctx.beginPath(); const a = fp(sd * 16, nb + 34), b = fp(sd * (nk + 60), nb + 12); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(lerp(a[0], b[0], 0.5), a[1] + 14, b[0], b[1]); ctx.stroke();
              ctx.strokeStyle = col(S.light, 0.35); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(a[0], a[1] - 9); ctx.quadraticCurveTo(lerp(a[0], b[0], 0.5), a[1] + 4, b[0], b[1] - 9); ctx.stroke(); }
          ctx.fillStyle = col(S.dark, 0.16); ellipse(ctx, fp(0, nb + 40)[0], nb + 50, 10, 16); ctx.fill(); ctx.restore();
          // the neckband
          ctx.strokeStyle = col(_dk(tee, 0.14)); ctx.lineWidth = 9; ctx.beginPath(); { const a = fp(-nk - 46, nb - 8), b = fp(0, nb + 92), c2 = fp(nk + 46, nb - 8); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(lerp(a[0], b[0], 0.15), b[1] + 4, b[0], b[1]); ctx.quadraticCurveTo(lerp(c2[0], b[0], 0.15), b[1] + 4, c2[0], c2[1]); } ctx.stroke();
          ctx.strokeStyle = col(_dk(tee, 0.35), 0.5); ctx.lineWidth = 1.6; ctx.stroke(); }
        if (!kid) { // the bust under the tee: a soft rounded form each side, its shadow below, the tee pulled across
            const by_ = nb + B.chest[1] - 30;
            for (const sd of [-1, 1]) { const c0 = fp(sd * 92, by_), lit = sd * lx > 0;
                ctx.save(); ctx.filter = 'blur(14px)'; ctx.fillStyle = col(_dk(tee, 0.3), lit ? 0.16 : 0.3); ctx.beginPath(); ctx.ellipse(c0[0], c0[1] + 74, 96 * (sd * F.sn > 0 ? 0.85 : 1), 26, 0, 0, Math.PI); ctx.fill();
                ctx.fillStyle = col(_lt(tee, 0.4), lit ? 0.3 : 0.12); ellipse(ctx, c0[0] - sd * 6, c0[1] - 28, 62, 34); ctx.fill(); ctx.restore(); }
            fold([fp(-30, by_ + 40), fp(-6, by_ + 150), fp(-20, by_ + 260)], tee, 6, 0.18); fold([fp(40, by_ + 50), fp(20, by_ + 170)], tee, 5, 0.16);
        }
        ctx.restore();
        // the cardigan: two open panels hanging from the shoulders, the ribbed placket along each front edge
        for (const sd of [-1, 1]) {
            const pts = sd > 0 ? R : Lf;
            const edgeAt = yy => { const k = clamp((yy - nb) / (B.chest[1] + 60)); return sd * lerp(nk + 22, kid ? 58 : 84, Math.pow(k, 0.7)) + sd * (yy > nb + B.chest[1] ? Math.min(14, (yy - nb - B.chest[1]) * 0.04) : 0); };
            const panel = () => { ctx.beginPath(); ctx.moveTo(pts[0][0] + sd * 4, pts[0][1] - 6); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] + sd * (i > 5 ? 10 : 2), pts[i][1]);
                for (let i = 0; i <= 24; i++) { const yy = lerp(nb + 2400, nb - 26, i / 24), q = fp(edgeAt(yy), yy); ctx.lineTo(q[0], q[1]); } ctx.closePath(); };
            panel(); ctx.fillStyle = shadeTrunk(kn, 1); ctx.fill();
            ctx.save(); panel(); ctx.clip();
            // knit ribs following the body; the stitch texture
            for (let k = 0; k < 26; k++) { const xf = sd * (nk + 30 + k * 16); ctx.strokeStyle = col(_dk(kn, 0.42), 0.26); ctx.lineWidth = 4; vline(xf, nb - 40, nb + 1700, 16); ctx.stroke(); ctx.strokeStyle = col(_lt(kn, 0.28), 0.14); ctx.lineWidth = 2; vline(xf + sd * 7, nb - 40, nb + 1700, 16); ctx.stroke(); }
            { const r = rngFrom(sd > 0 ? 161 : 162); ctx.fillStyle = col(_lt(kn, 0.25), 0.1); for (let k = 0; k < 420; k++) { const yy = nb - 20 + r() * 1100, q = fp(sd * (nk + r() * (B.shX - nk)), yy); ellipse(ctx, q[0], q[1], 2.6, 1.6); ctx.fill(); } }
            // the shoulder seam (dropped a little), drag folds from the armpit toward the bust, the hem's soft bunching at the waist
            ctx.strokeStyle = col(_dk(kn, 0.5), 0.35); ctx.lineWidth = 3; ctx.beginPath(); { const a = pts[2], b = pts[4]; ctx.moveTo(a[0] - sd * 10, a[1] - 4); ctx.quadraticCurveTo(a[0] + sd * 22, lerp(a[1], b[1], 0.5), b[0] - sd * 16, b[1] + 10); } ctx.stroke();
            fold([[pts[5][0] - sd * 12, pts[5][1] - 10], [lerp(pts[5][0], edgeAt(nb + B.chest[1]) * F.c, 0.45), nb + B.chest[1] - 20], [edgeAt(nb + B.chest[1] + 40) * F.c + sd * 30, nb + B.chest[1] + 20]], kn, 7, 0.3);
            fold([[pts[6][0] - sd * 18, pts[6][1] + 60], [lerp(pts[6][0], edgeAt(nb + B.waist[1]), 0.5), nb + B.waist[1] - 40], [edgeAt(nb + B.waist[1]) + sd * 40, nb + B.waist[1] + 70]], kn, 6, 0.24);
            fold([[pts[7][0] - sd * 10, pts[7][1] - 30], [pts[7][0] - sd * 60, pts[7][1] + 80], [pts[7][0] - sd * 50, pts[7][1] + 220]], kn, 6, 0.22);
            // the side of the trunk falls into shadow under the arm
            ctx.save(); ctx.filter = 'blur(22px)'; ctx.strokeStyle = col(_dk(kn, 0.5), sd * lx > 0 ? 0.2 : 0.36); ctx.lineWidth = 70; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(pts[5][0] - sd * 10, pts[5][1] + 40); ctx.quadraticCurveTo(pts[6][0] - sd * 20, pts[6][1], pts[7][0] - sd * 10, pts[7][1] + 200); ctx.stroke(); ctx.restore();
            ctx.restore();
            // the placket: a ribbed band along the edge with buttons on her left
            const band = () => { ctx.beginPath(); for (let i = 0; i <= 30; i++) { const yy = lerp(nb - 24, nb + 1800, Math.pow(i / 30, 1.6)), q = fp(edgeAt(yy), yy); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } };
            ctx.lineCap = 'round'; band(); ctx.strokeStyle = col(_dk(kn, 0.65), 0.5); ctx.lineWidth = 32; ctx.stroke(); band(); ctx.strokeStyle = col(_dk(kn, 0.08)); ctx.lineWidth = 27; ctx.stroke();
            ctx.strokeStyle = col(_dk(kn, 0.45), 0.45); ctx.lineWidth = 2; for (let k = 0; k < 60; k++) { const yy = nb - 14 + k * 20, q = fp(edgeAt(yy), yy); ctx.beginPath(); ctx.moveTo(q[0] - 12, yy - 2); ctx.lineTo(q[0] + 12, yy + 2); ctx.stroke(); }
            if (sd > 0) for (let k = 0; k < 5; k++) { const yy = nb + B.chest[1] - 40 + k * 150, q = fp(edgeAt(yy), yy); ctx.fillStyle = rg(ctx, q[0] - 3, q[1] - 3, 1, 14, [[0, '#f2e6d2'], [1, '#a89070']]); ellipse(ctx, q[0], q[1], 11, 11); ctx.fill(); ctx.strokeStyle = 'rgba(90,60,30,0.45)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = 'rgba(60,40,20,0.5)'; ellipse(ctx, q[0] - 3.5, q[1], 1.8, 1.8); ctx.fill(); ellipse(ctx, q[0] + 3.5, q[1], 1.8, 1.8); ctx.fill(); }
            // its outline on the outer side
            // (not from the shoulder tip round to the armpit: the sleeve's root lies there, and a line across it reads as a cape)
            ctx.strokeStyle = ink(kn); ctx.lineWidth = 2.6; ctx.beginPath(); for (let i = 0; i < pts.length; i++) { const q = [pts[i][0] + sd * (i > 5 ? 10 : 2), pts[i][1]]; if (!i) ctx.moveTo(pts[i][0] + sd * 4, pts[i][1] - 6); else if (i >= 4 && i <= 5) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]); } ctx.stroke();
        }
        contact();
        { ctx.save(); ctx.beginPath(); ctx.rect(-nk - 30, nb - 400, 2 * nk + 60, 500); ctx.clip(); ctx.filter = 'blur(3px)'; ctx.strokeStyle = col(S.dark, 0.14); ctx.lineWidth = 7; smoothPath(ctx, [Lf[1], Lf[0], R[0], R[1]], false, 0.75); ctx.stroke(); ctx.restore(); }   // no light hairline across the neck
        rimLine();
    } else if (T === 'pyjama') {
        const pj = P.pj || '#b9a2e0', pd = P.pjDark || '#6a54a8';
        silPath(); ctx.fillStyle = shadeTrunk(pj, 0.9); ctx.fill(); ctx.strokeStyle = ink(pj); ctx.lineWidth = 2.4; ctx.stroke();
        ctx.save(); silPath(); ctx.clip();
        // the print follows the turn (squeezed toward the far side)
        ctx.save(); ctx.translate(F.sn * 40, 0); ctx.scale(F.c * 0.92 + 0.08, 1); cvPrint(ctx, -B.shX - 80, nb - 60, B.shX * 2 + 160, 1400, '#fff4c8', pd, 73, 0.84); ctx.restore();
        // soft cotton folds: from the armpits, a little bunching at the belly
        for (const sd of [-1, 1]) { const pts = sd > 0 ? R : Lf; fold([[pts[5][0] - sd * 8, pts[5][1] - 10], [pts[5][0] - sd * 50, pts[5][1] + 70], [pts[5][0] - sd * 70, pts[5][1] + 180]], pj, 6, 0.26);
            fold([[pts[6][0] - sd * 20, pts[6][1] + 120], [pts[6][0] - sd * 80, pts[6][1] + 200]], pj, 5, 0.2); }
        ctx.fillStyle = lg(ctx, 0, nb + B.waist[1] - 200, 0, nb + B.hip[1], [[0, 'rgba(0,0,0,0)'], [1, 'rgba(20,10,40,0.18)']]); ctx.fillRect(-1000, nb, 2000, 2400);
        ctx.restore();
        // the round collar, white with lilac piping, lying on the shoulders; the button placket
        for (const sd of [-1, 1]) { const a = fp(sd * 6, nb + 6), b = fp(sd * (nk + 20), nb - 34), c2 = fp(sd * (nk + 78), nb - 4), d = fp(sd * (nk + 86), nb + 60), e2 = fp(sd * 30, nb + 74);
            ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], c2[0], c2[1]); ctx.quadraticCurveTo(d[0], d[1], e2[0], e2[1]); ctx.quadraticCurveTo(fp(sd * 10, nb + 56)[0], nb + 56, a[0], a[1]); ctx.closePath();
            ctx.fillStyle = lg(ctx, a[0], nb - 30, d[0], nb + 70, [[0, sd * lx > 0 ? '#ffffff' : '#ece6f4'], [1, sd * lx > 0 ? '#eee8f6' : '#cfc6e0']]); ctx.fill(); ctx.strokeStyle = pd; ctx.lineWidth = 5; ctx.stroke();
            ctx.save(); ctx.filter = 'blur(4px)'; ctx.strokeStyle = 'rgba(40,20,70,0.22)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(c2[0], c2[1] + 8); ctx.quadraticCurveTo(d[0], d[1] + 8, e2[0], e2[1] + 8); ctx.stroke(); ctx.restore(); }
        { const a = fp(0, nb + 80); ctx.strokeStyle = col(_dk(pj, 0.35), 0.5); ctx.lineWidth = 2; vline(-14, nb + 80, nb + 1200, 12); ctx.stroke(); vline(14, nb + 80, nb + 1200, 12); ctx.stroke();
          for (let k = 0; k < 5; k++) { const yy = nb + 130 + k * 120, q = fp(0, yy); ctx.fillStyle = rg(ctx, q[0] - 2, q[1] - 2, 1, 10, [[0, '#8a74c8'], [1, pd]]); ellipse(ctx, q[0], q[1], 8.5, 8.5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ellipse(ctx, q[0] - 2.5, q[1] - 2.5, 2.2, 2.2); ctx.fill(); } }
        contact(); rimLine();
    } else if (T === 'blazer' || T === 'shirt') {
        const bz = P.blazer || '#2a3448', shc = P.shirtCol || '#e8eef4', tie = P.tie;
        silPath(); ctx.fillStyle = shadeTrunk(T === 'blazer' ? bz : shc, T === 'blazer' ? 1 : 0.7); ctx.fill();
        if (T === 'blazer') { const btn0 = nb + B.waist[1] - 40, ex_ = yy => yy < btn0 ? lerp(nk + 18, 16, clamp((yy - nb + 30) / (btn0 - nb + 30))) : 16 + (yy - btn0) * 0.05;
            ctx.save(); silPath(); ctx.clip(); ctx.beginPath(); for (let i = 0; i <= 24; i++) { const yy = lerp(nb - 60, nb + 2400, i / 24), q = fp(-ex_(yy) - 4, yy); ctx.lineTo(q[0], q[1]); } for (let i = 24; i >= 0; i--) { const yy = lerp(nb - 60, nb + 2400, i / 24), q = fp(ex_(yy) + 4, yy); ctx.lineTo(q[0], q[1]); } ctx.closePath();
            ctx.fillStyle = shadeTrunk(shc, 0.7); ctx.fill();
            if (o.hem != null) { ctx.clip(); const yb = nb + B.waist[1] + 90, bq = fp(0, yb + 13); ctx.fillStyle = shadeTrunk(P.legs || '#2a2e36', 1); ctx.fillRect(-2000, yb, 4000, 3000); ctx.fillStyle = '#18120e'; ctx.fillRect(-2000, yb - 4, 4000, 34); ctx.fillStyle = '#9a8a62'; ctx.fillRect(bq[0] - 16, yb - 2, 32, 30); }   // full figures: the shirt tucks into the trousers at a belt
            ctx.restore(); }
        // an open collar: the neck runs on down into the V, drawn over the trunk's neckline so no seam shows there; the
        // neck's occlusion is added where the V lies outside the trunk (contact() shades the part inside)
        if (!tie) { const a = fp(0, nb + 70), V = () => { ctx.beginPath(); ctx.moveTo(-nk * 0.98, nb - 66); ctx.lineTo(-nk * 0.96, nb - 20); ctx.lineTo(a[0], a[1]); ctx.lineTo(nk * 0.96, nb - 20); ctx.lineTo(nk * 0.98, nb - 66); ctx.closePath(); };
            V(); ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, col(_dk(S.base, 0.3))], [0.5 + lx * 0.18, col(S.base)], [1, col(_dk(S.base, 0.34))]]); ctx.fill();
            const sp = new Path2D(), px = { beginPath() {}, moveTo: (x, y) => sp.moveTo(x, y), lineTo: (x, y) => sp.lineTo(x, y), bezierCurveTo: (...q) => sp.bezierCurveTo(...q), closePath: () => sp.closePath() };
            smoothPath(px, Lf.slice().reverse().concat(R), false, 0.75); sp.closePath(); const outside = new Path2D(); outside.rect(-6000, -6000, 12000, 12000); outside.addPath(sp);
            ctx.save(); V(); ctx.clip(); ctx.clip(outside, 'evenodd'); ctx.fillStyle = rg(ctx, 0, nb - 10, 10, 220, [[0, 'rgba(0,0,0,0.22)'], [1, 'rgba(0,0,0,0)']]); ctx.save(); ctx.scale(1.4, 0.7); ellipse(ctx, 0, (nb - 10) / 0.7, 200, 200); ctx.fill(); ctx.restore(); ctx.restore();
            ctx.save(); V(); ctx.clip(); ctx.fillStyle = rg(ctx, a[0], a[1] - 10, 4, 60, [[0, col(S.dark, 0.35)], [1, col(S.dark, 0)]]); ctx.fillRect(a[0] - 60, a[1] - 70, 120, 80); ctx.restore(); }
        // the shirt collar points and the tie
        ctx.save(); silPath(); ctx.clip();
        if (tie) { const a = fp(0, nb + 20); ctx.fillStyle = lg(ctx, a[0] - 20, 0, a[0] + 20, 0, [[0, col(_dk(tie, 0.2))], [0.5, col(tie)], [1, col(_dk(tie, 0.3))]]); ctx.beginPath(); ctx.moveTo(a[0] - 16, nb + 18); ctx.lineTo(a[0] + 16, nb + 18); ctx.lineTo(a[0] + 10, nb + 50); ctx.lineTo(a[0] + 30, nb + 470); ctx.lineTo(a[0], nb + 520); ctx.lineTo(a[0] - 30, nb + 470); ctx.lineTo(a[0] - 10, nb + 50); ctx.closePath(); ctx.fill(); }
        for (const sd of [-1, 1]) { const a = fp(sd * (nk + 4), nb - 30), b = fp(sd * 8, nb + (tie ? 40 : 90)), c2 = fp(sd * (nk + 40), nb + 50); ctx.fillStyle = sd * lx > 0 ? '#ffffff' : _dk(shc, 0.1); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c2[0], c2[1]); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col(_dk(shc, 0.5), 0.6); ctx.lineWidth = 2; ctx.stroke(); }
        ctx.restore();
        if (T === 'blazer') for (const sd of [-1, 1]) {
            const pts = sd > 0 ? R : Lf, gorge = nb + 110, notchY = nb + 200, btn = nb + B.waist[1] - 40;
            const edgeX = yy => yy < btn ? lerp(nk + 18, 16, clamp((yy - nb + 30) / (btn - nb + 30))) : 16 + (yy - btn) * 0.05;
            const coat = () => { ctx.beginPath(); ctx.moveTo(pts[0][0] + sd * 6, pts[0][1] - 4); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] + sd * (i > 5 ? 8 : 3), pts[i][1]); for (let i = 0; i <= 20; i++) { const yy = lerp(nb + 2400, nb - 24, i / 20), q = fp(sd * edgeX(yy), yy); ctx.lineTo(q[0], q[1]); } ctx.closePath(); };
            coat(); ctx.fillStyle = shadeTrunk(bz, 1); ctx.fill();
            ctx.save(); coat(); ctx.clip(); fold([[pts[5][0] - sd * 10, pts[5][1]], [lerp(pts[5][0], fp(sd * 40, btn)[0], 0.5), btn - 120], fp(sd * 30, btn)], bz, 7, 0.35);
            fold([fp(sd * 30, btn), [lerp(pts[7][0], 0, 0.4), btn + 60]], bz, 6, 0.3); fold([[pts[6][0] - sd * 20, pts[6][1]], [pts[7][0] - sd * 40, pts[7][1]]], bz, 6, 0.25);
            ctx.restore(); ctx.strokeStyle = ink(bz); ctx.lineWidth = 2.6; coat(); ctx.stroke();
            // the lapel: from the collar round the neck, a notch, down to the top button
            const l0 = fp(sd * (nk + 10), nb - 30), l1 = fp(sd * (nk + 50), gorge), l2 = fp(sd * (nk + 100), notchY), l3 = fp(sd * (nk + 70), notchY + 26), l4 = fp(sd * edgeX(btn), btn), l5 = fp(sd * edgeX(notchY + 30), notchY + 30);
            ctx.beginPath(); ctx.moveTo(l0[0], l0[1]); ctx.lineTo(l1[0], l1[1]); ctx.lineTo(l2[0], l2[1]); ctx.lineTo(l3[0], l3[1]); ctx.quadraticCurveTo(lerp(l3[0], l4[0], 0.4) + sd * 20, lerp(l3[1], l4[1], 0.5), l4[0], l4[1]); ctx.lineTo(l5[0], l5[1]); ctx.lineTo(fp(sd * edgeX(nb), nb)[0], nb); ctx.closePath();
            ctx.fillStyle = lg(ctx, l0[0], nb, l2[0], nb, [[0, col(sd * lx > 0 ? _lt(bz, 0.16) : _dk(bz, 0.05))], [1, col(_dk(bz, 0.25))]]); ctx.fill(); ctx.strokeStyle = col(_dk(bz, 0.75), 0.6); ctx.lineWidth = 2.2; ctx.stroke();
            if (sd > 0) { const q = fp(sd * edgeX(btn), btn); ctx.fillStyle = col(_dk(bz, 0.5)); ellipse(ctx, q[0], q[1], 10, 10); ctx.fill(); }
            // a breast pocket (left chest) with a welt
            if (sd > 0) { const q = fp(sd * (B.shX * 0.55), nb + 300); ctx.strokeStyle = col(_dk(bz, 0.55), 0.6); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(q[0] - 46, q[1] + 6); ctx.lineTo(q[0] + 46, q[1] - 4); ctx.stroke(); }
        }
        else { ctx.strokeStyle = ink(shc); ctx.lineWidth = 2.4; silPath(); ctx.stroke(); vline(0, nb + 60, nb + 1400); ctx.strokeStyle = col(_dk(shc, 0.3), 0.5); ctx.stroke(); }
        contact(); rimLine();
    } else if (T === 'blouse70' || T === 'leather70' || T === 'knit70') {
        // ---- 1973 (Stockholm Syndrome): shared parts
        const skinV = (depth) => { const a = fp(0, nb + depth), V = () => { ctx.beginPath(); ctx.moveTo(-nk * 0.98, nb - 66); ctx.lineTo(-nk * 0.96, nb - 20); ctx.lineTo(a[0], a[1]); ctx.lineTo(nk * 0.96, nb - 20); ctx.lineTo(nk * 0.98, nb - 66); ctx.closePath(); };
            V(); ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, col(_dk(S.base, 0.3))], [0.5 + lx * 0.18, col(S.base)], [1, col(_dk(S.base, 0.34))]]); ctx.fill();
            const sp = new Path2D(), px = { beginPath() {}, moveTo: (x, y) => sp.moveTo(x, y), lineTo: (x, y) => sp.lineTo(x, y), bezierCurveTo: (...q) => sp.bezierCurveTo(...q), closePath: () => sp.closePath() };
            smoothPath(px, Lf.slice().reverse().concat(R), false, 0.75); sp.closePath(); const outside = new Path2D(); outside.rect(-6000, -6000, 12000, 12000); outside.addPath(sp);
            ctx.save(); V(); ctx.clip(); ctx.clip(outside, 'evenodd'); ctx.fillStyle = rg(ctx, 0, nb - 10, 10, 220, [[0, 'rgba(0,0,0,0.22)'], [1, 'rgba(0,0,0,0)']]); ctx.save(); ctx.scale(1.4, 0.7); ellipse(ctx, 0, (nb - 10) / 0.7, 200, 200); ctx.fill(); ctx.restore(); ctx.restore();
            ctx.save(); V(); ctx.clip(); ctx.fillStyle = rg(ctx, a[0], a[1] - 10, 4, 70, [[0, col(S.dark, 0.35)], [1, col(S.dark, 0)]]); ctx.fillRect(a[0] - 70, a[1] - 80, 140, 90);
            // the collarbones and the sternal notch, soft
            ctx.filter = 'blur(4px)'; for (const sd of [-1, 1]) { const q0 = fp(sd * 16, nb + 30), q1 = fp(sd * (nk + 50), nb + 8); ctx.strokeStyle = col(S.dark, 0.18); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.quadraticCurveTo(lerp(q0[0], q1[0], 0.5), q0[1] + 12, q1[0], q1[1]); ctx.stroke(); ctx.strokeStyle = col(S.light, 0.3); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(q0[0], q0[1] - 8); ctx.quadraticCurveTo(lerp(q0[0], q1[0], 0.5), q0[1] + 2, q1[0], q1[1] - 8); ctx.stroke(); }
            ctx.restore(); };
        // a pointed collar flap: from the back of the neck over the shoulder to a long point on the chest, its inner edge
        // following the opening (sd: side, tipX/tipY: the point, cl: cloth)
        const flap = (sd, tipX, tipY, inY, cl, o2 = {}) => {
            const a = fp(sd * (nk + 2), nb - 66), b = fp(sd * (nk + 64), nb - 42), c2 = fp(sd * tipX, tipY), d = fp(sd * (tipX - (o2.back ?? 120)), tipY - (o2.rise ?? 70)), e2 = fp(sd * 12, inY);
            const P_ = () => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(lerp(a[0], b[0], 0.5), a[1] - 8, b[0], b[1]); ctx.quadraticCurveTo(lerp(b[0], c2[0], 0.5) + sd * 26, lerp(b[1], c2[1], 0.42), c2[0], c2[1]);
                ctx.quadraticCurveTo(lerp(c2[0], d[0], 0.5), lerp(c2[1], d[1], 0.5) + 8, d[0], d[1]); ctx.lineTo(e2[0], e2[1]); ctx.quadraticCurveTo(sd * nk * 0.7, lerp(e2[1], a[1], 0.55), a[0], a[1]); ctx.closePath(); };
            ctx.save(); ctx.filter = 'blur(7px)'; ctx.globalAlpha = o2.shadow ?? 0.3; ctx.translate(sd * 4, 11); P_(); ctx.fillStyle = col(_dk(cl, 0.7)); ctx.fill(); ctx.restore();
            P_(); ctx.fillStyle = lg(ctx, a[0], a[1], c2[0], c2[1], [[0, col(sd * lx > 0 ? _lt(cl, 0.28) : _dk(cl, 0.04))], [1, col(sd * lx > 0 ? _lt(cl, 0.08) : _dk(cl, 0.16))]]); ctx.fill();
            ctx.save(); P_(); ctx.clip(); ctx.filter = 'blur(5px)'; ctx.strokeStyle = col(_dk(cl, 0.4), 0.3); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(b[0], b[1] + 6); ctx.quadraticCurveTo(lerp(b[0], c2[0], 0.5), lerp(b[1], c2[1], 0.5) + 30, d[0], d[1]); ctx.stroke(); ctx.filter = 'none';   // the roll line
              ctx.setLineDash([5, 6]); ctx.strokeStyle = col(_dk(cl, 0.35), 0.45); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(b[0] - sd * 6, b[1] + 9); ctx.quadraticCurveTo(lerp(b[0], c2[0], 0.5) + sd * 14, lerp(b[1], c2[1], 0.42), c2[0] - sd * 14, c2[1] - 14); ctx.stroke(); ctx.restore();
            P_(); ctx.strokeStyle = col(_dk(cl, 0.6), 0.55); ctx.lineWidth = 2.2; ctx.stroke(); };
        const bustShade = (cl) => { if (kid) return; const by_ = nb + B.chest[1] - 30;
            for (const sd of [-1, 1]) { const c0 = fp(sd * 92, by_), lit = sd * lx > 0;
                ctx.save(); ctx.filter = 'blur(14px)'; ctx.fillStyle = col(_dk(cl, 0.3), lit ? 0.16 : 0.3); ctx.beginPath(); ctx.ellipse(c0[0], c0[1] + 74, 96 * (sd * F.sn > 0 ? 0.85 : 1), 26, 0, 0, Math.PI); ctx.fill();
                ctx.fillStyle = col(_lt(cl, 0.4), lit ? 0.3 : 0.12); ellipse(ctx, c0[0] - sd * 6, c0[1] - 28, 62, 34); ctx.fill(); ctx.restore(); } };
        if (T === 'blouse70') {
            // a cream crepe blouse, open at the neck, the big pointed collar spread over the shoulders, a placket with
            // small pearl buttons, soft folds from the shoulders to the bust and down into the skirt
            const bl = P.blouse || '#f2e7d2';
            silPath(); ctx.fillStyle = shadeTrunk(bl, 0.85); ctx.fill();
            ctx.save(); silPath(); ctx.clip();
            if (P.female) bustShade(bl);
            for (const sd of [-1, 1]) { const pts = sd > 0 ? R : Lf;
                fold([[pts[5][0] - sd * 12, pts[5][1] - 14], [pts[5][0] - sd * 70, pts[5][1] + 100], [pts[5][0] - sd * 96, pts[5][1] + 250]], bl, 8, 0.22);
                fold([[pts[6][0] - sd * 18, pts[6][1] + 40], [pts[6][0] - sd * 90, pts[6][1] + 160], [pts[6][0] - sd * 100, pts[6][1] + 300]], bl, 6, 0.18);
                fold([fp(sd * 40, nb + B.chest[1] + 50), fp(sd * 66, nb + B.waist[1] - 60)], bl, 5, 0.14); }
            ctx.strokeStyle = col(_dk(bl, 0.28), 0.5); ctx.lineWidth = 2; vline(-15, nb + 150, nb + 1500); ctx.stroke(); ctx.strokeStyle = col(_dk(bl, 0.16), 0.35); vline(15, nb + 150, nb + 1500); ctx.stroke();
            for (let k = 0; k < 7; k++) { const q = fp(0, nb + 210 + k * 150); ctx.fillStyle = rg(ctx, q[0] - 2, q[1] - 3, 1, 10, [[0, '#fffaf0'], [0.7, '#e6dccb'], [1, '#a8988a']]); ellipse(ctx, q[0], q[1], 8, 8); ctx.fill(); ctx.strokeStyle = 'rgba(90,70,50,0.45)'; ctx.lineWidth = 1.2; ctx.stroke(); }
            if (o.hem != null) { const yb = nb + B.waist[1] + 60, sk = P.skirt || '#6e1f2c'; ctx.fillStyle = shadeTrunk(sk, 1); ctx.fillRect(-2000, yb, 4000, 3000); ctx.fillStyle = col(_dk(sk, 0.3)); ctx.fillRect(-2000, yb - 2, 4000, 30); }
            ctx.restore();
            ctx.strokeStyle = ink(bl); ctx.lineWidth = 2.2; silPath(); ctx.stroke();
            skinV(150);
            if (P.chain && typeof ssChain === 'function') ssChain(ctx, P, e, Lt, nb, nk, fp);
            for (const sd of [-1, 1]) flap(sd, nk + 196, nb + 214, nb + 150, bl, { back: 120, rise: 76 });
        } else if (T === 'leather70') {
            // a brown leather jacket with very wide lapels, worn open over a mustard dagger-collar shirt
            const lt_ = P.leather || '#5e3a22', shc = P.shirtCol || '#b58a3a', open = yy => P.jacketOff ? 900 : lerp(nk + 26, 118, clamp((yy - nb + 30) / (B.waist[1] + 200)));   // V3: P.jacketOff = the shirt alone
            silPath(); ctx.fillStyle = shadeTrunk(lt_, 1); ctx.fill();
            ctx.save(); silPath(); ctx.clip(); ctx.beginPath(); for (let i = 0; i <= 24; i++) { const yy = lerp(nb - 60, nb + 2400, i / 24), q = fp(-open(yy), yy); ctx.lineTo(q[0], q[1]); } for (let i = 24; i >= 0; i--) { const yy = lerp(nb - 60, nb + 2400, i / 24), q = fp(open(yy), yy); ctx.lineTo(q[0], q[1]); } ctx.closePath();
            ctx.fillStyle = shadeTrunk(shc, 0.85); ctx.fill(); ctx.clip();
            for (let k = -10; k <= 10; k++) { ctx.strokeStyle = col(_dk(shc, 0.42), 0.2); ctx.lineWidth = 3; vline(k * 22, nb - 40, nb + 1600); ctx.stroke(); }   // a fine stripe
            for (let k = 0; k < 6; k++) { const q = fp(0, nb + 260 + k * 150); ctx.fillStyle = '#e8d8b0'; ellipse(ctx, q[0], q[1], 7, 7); ctx.fill(); ctx.strokeStyle = 'rgba(70,50,20,0.5)'; ctx.lineWidth = 1.2; ctx.stroke(); }
            ctx.restore();
            skinV(120);
            for (const sd of (P.jacketOff ? [] : [-1, 1])) {
                const pts = sd > 0 ? R : Lf, gorge = nb + 130, notchY = nb + 280, btn = nb + B.waist[1] - 20, edgeX = yy => open(yy) - 4;
                const coat = () => { ctx.beginPath(); ctx.moveTo(pts[0][0] + sd * 6, pts[0][1] - 4); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] + sd * (i > 5 ? 10 : 3), pts[i][1]); for (let i = 0; i <= 20; i++) { const yy = lerp(nb + 2400, nb - 24, i / 20), q = fp(sd * edgeX(yy), yy); ctx.lineTo(q[0], q[1]); } ctx.closePath(); };
                coat(); ctx.fillStyle = shadeTrunk(lt_, 1); ctx.fill();
                ctx.save(); coat(); ctx.clip();
                fold([[pts[5][0] - sd * 10, pts[5][1]], [lerp(pts[5][0], fp(sd * 60, btn)[0], 0.5), btn - 140], fp(sd * 50, btn)], lt_, 9, 0.4);
                fold([[pts[6][0] - sd * 20, pts[6][1]], [pts[7][0] - sd * 40, pts[7][1]]], lt_, 7, 0.3);
                // the leather's sheen: soft broad highlights along the folds, sharp on the key side
                ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(8px)'; ctx.lineCap = 'round';
                ctx.strokeStyle = col(Lt.key || '#ffe0b0', (sd * lx > 0 ? 0.22 : 0.08) * (Lt.k ?? 1)); ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(pts[3][0] - sd * 30, pts[3][1] + 20); ctx.quadraticCurveTo(pts[5][0] - sd * 50, pts[5][1] + 160, pts[6][0] - sd * 60, pts[6][1] + 300); ctx.stroke();
                ctx.filter = 'blur(2px)'; ctx.strokeStyle = col(Lt.key || '#ffe0b0', (sd * lx > 0 ? 0.3 : 0.1) * (Lt.k ?? 1)); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(pts[3][0] - sd * 24, pts[3][1] + 30); ctx.quadraticCurveTo(pts[5][0] - sd * 44, pts[5][1] + 150, pts[6][0] - sd * 56, pts[6][1] + 260); ctx.stroke();
                ctx.restore(); ctx.strokeStyle = ink(lt_); ctx.lineWidth = 2.6; coat(); ctx.stroke();
                // the lapel: wide, from round the neck to a deep notch, then down to the top button
                const l0 = fp(sd * (nk + 10), nb - 34), l1 = fp(sd * (nk + 74), gorge), l2 = fp(sd * (nk + 196), notchY), l3 = fp(sd * (nk + 150), notchY + 34), l4 = fp(sd * edgeX(btn), btn), l5 = fp(sd * edgeX(notchY + 40), notchY + 40);
                const lap = () => { ctx.beginPath(); ctx.moveTo(l0[0], l0[1]); ctx.lineTo(l1[0], l1[1]); ctx.lineTo(l2[0], l2[1]); ctx.lineTo(l3[0], l3[1]); ctx.quadraticCurveTo(lerp(l3[0], l4[0], 0.4) + sd * 24, lerp(l3[1], l4[1], 0.5), l4[0], l4[1]); ctx.lineTo(l5[0], l5[1]); ctx.lineTo(fp(sd * edgeX(nb), nb)[0], nb); ctx.closePath(); };
                ctx.save(); ctx.filter = 'blur(6px)'; ctx.globalAlpha = 0.35; ctx.translate(sd * 4, 9); lap(); ctx.fillStyle = '#1a0e06'; ctx.fill(); ctx.restore();
                lap(); ctx.fillStyle = lg(ctx, l0[0], nb, l2[0], nb, [[0, col(sd * lx > 0 ? _lt(lt_, 0.14) : _dk(lt_, 0.04))], [1, col(_dk(lt_, 0.22))]]); ctx.fill(); ctx.strokeStyle = col(_dk(lt_, 0.75), 0.65); ctx.lineWidth = 2.4; ctx.stroke();
                ctx.save(); lap(); ctx.clip(); ctx.setLineDash([5, 6]); ctx.strokeStyle = col(_lt(lt_, 0.2), 0.35); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(l1[0] - sd * 8, l1[1] + 6); ctx.lineTo(l2[0] - sd * 14, l2[1] - 2); ctx.stroke(); ctx.restore();
                if (sd > 0) { const q = fp(sd * edgeX(btn), btn); ctx.fillStyle = col(_dk(lt_, 0.5)); ellipse(ctx, q[0] + sd * 14, q[1], 11, 11); ctx.fill(); }
            }
            for (const sd of [-1, 1]) flap(sd, nk + 176, nb + 236, nb + 120, shc, { back: 100, rise: 72, shadow: 0.42 });
        } else {
            // a ribbed turtleneck (knit70)
            const kc = P.knitCol || '#c8902c';
            silPath(); ctx.fillStyle = shadeTrunk(kc, 1); ctx.fill();
            ctx.save(); silPath(); ctx.clip();
            for (let k = -22; k <= 22; k++) { ctx.strokeStyle = col(_dk(kc, 0.36), 0.22); ctx.lineWidth = 4; vline(k * 17, nb - 40, nb + 1600, 14); ctx.stroke(); ctx.strokeStyle = col(_lt(kc, 0.22), 0.12); ctx.lineWidth = 2; vline(k * 17 + 6, nb - 40, nb + 1600, 14); ctx.stroke(); }
            if (P.female) bustShade(kc);
            for (const sd of [-1, 1]) { const pts = sd > 0 ? R : Lf; fold([[pts[5][0] - sd * 8, pts[5][1] - 10], [pts[5][0] - sd * 60, pts[5][1] + 90], [pts[5][0] - sd * 90, pts[5][1] + 220]], kc, 7, 0.28); }
            ctx.restore(); ctx.strokeStyle = ink(kc); ctx.lineWidth = 2.6; silPath(); ctx.stroke();
        }
        contact();
        if (T === 'knit70') { const kc = P.knitCol || '#c8902c';
            // the rolled collar: a ribbed tube up the neck, its top under the jaw (the head is drawn over it)
            const tn = () => { ctx.beginPath(); ctx.moveTo(-nk - 22, nb - 6); ctx.quadraticCurveTo(-nk - 26, nb - 120, -nk - 10, nb - 176); ctx.quadraticCurveTo(0, nb - 158, nk + 10, nb - 176); ctx.quadraticCurveTo(nk + 26, nb - 120, nk + 22, nb - 6); ctx.quadraticCurveTo(0, nb + 30, -nk - 22, nb - 6); ctx.closePath(); };
            tn(); ctx.fillStyle = lg(ctx, -nk - 26, 0, nk + 26, 0, [[0, col(_dk(kc, 0.32))], [0.5 + lx * 0.2, col(_lt(kc, 0.06))], [1, col(_dk(kc, 0.36))]]); ctx.fill();
            ctx.save(); tn(); ctx.clip(); for (let k = -8; k <= 8; k++) { const x = k * (nk + 20) / 8; ctx.strokeStyle = col(_dk(kc, 0.4), 0.3); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x * 1.02, nb - 180); ctx.lineTo(x * 1.06, nb + 30); ctx.stroke(); }
              ctx.filter = 'blur(4px)'; ctx.strokeStyle = col(_lt(kc, 0.3), 0.35); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-nk - 20, nb - 96); ctx.quadraticCurveTo(0, nb - 70, nk + 20, nb - 96); ctx.stroke();
              ctx.strokeStyle = col(_dk(kc, 0.5), 0.4); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-nk - 20, nb - 70); ctx.quadraticCurveTo(0, nb - 44, nk + 20, nb - 70); ctx.stroke(); ctx.restore();
            ctx.strokeStyle = ink(kc); ctx.lineWidth = 2.2; tn(); ctx.stroke(); }
        rimLine();
    } else if (T === 'hoodie' || T === 'tee' || T === 'top') {
        const hd = P.hoodCol || P.topCol || '#5a6a3a';
        silPath(); ctx.fillStyle = shadeTrunk(hd, 1); ctx.fill(); ctx.strokeStyle = ink(hd); ctx.lineWidth = 2.6; ctx.stroke();
        ctx.save(); silPath(); ctx.clip();
        for (const sd of [-1, 1]) { const pts = sd > 0 ? R : Lf; fold([[pts[5][0] - sd * 8, pts[5][1] - 10], [pts[5][0] - sd * 60, pts[5][1] + 90], [pts[5][0] - sd * 90, pts[5][1] + 220]], hd, 7, 0.3); fold([[pts[6][0] - sd * 20, pts[6][1] + 150], [pts[6][0] - sd * 110, pts[6][1] + 240]], hd, 6, 0.24); }
        if (T === 'hoodie') { // the kangaroo pocket seam, the drawstrings
            const y0 = nb + B.waist[1] - 10; ctx.strokeStyle = col(_dk(hd, 0.5), 0.5); ctx.lineWidth = 3; ctx.beginPath(); const a = fp(-150, y0 + 60), b = fp(-110, y0), c2 = fp(110, y0), d = fp(150, y0 + 60); ctx.moveTo(a[0], a[1] + 200); ctx.lineTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c2[0], c2[1]); ctx.lineTo(d[0], d[1]); ctx.lineTo(d[0], d[1] + 200); ctx.stroke(); }
        ctx.restore();
        if (T === 'hoodie') { // the hood lying round the neck, the strings
            ctx.beginPath(); const a = fp(-nk - 70, nb - 20), b = fp(0, nb - 70), c2 = fp(nk + 70, nb - 20), d = fp(nk + 40, nb + 40), e2 = fp(0, nb + 70), f = fp(-nk - 40, nb + 40);
            ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1] - 40, c2[0], c2[1]); ctx.quadraticCurveTo(d[0] + 10, d[1], e2[0], e2[1]); ctx.quadraticCurveTo(f[0] - 10, f[1], a[0], a[1]); ctx.closePath();
            ctx.fillStyle = lg(ctx, a[0], 0, c2[0], 0, [[0, col(_dk(hd, 0.3))], [0.5 + lx * 0.2, col(_lt(hd, 0.06))], [1, col(_dk(hd, 0.35))]]); ctx.fill(); ctx.strokeStyle = ink(hd); ctx.lineWidth = 2.4; ctx.stroke();
            ctx.save(); ctx.clip(); ctx.fillStyle = col(_dk(hd, 0.6), 0.6); ellipse(ctx, fp(0, nb + 6)[0], nb + 6, nk + 14, 30); ctx.fill(); ctx.restore();
            hoodNeck = () => {
            // the neck rises out of the opening (over the hood's back, under its front rim), shaded where it goes in
            { const hx0 = fp(0, nb + 6)[0], rx = nk + 14, ry = 30; ctx.save(); ctx.beginPath(); ctx.moveTo(hx0 - rx, nb - 420); ctx.lineTo(hx0 + rx, nb - 420); ctx.lineTo(hx0 + rx, nb + 6); ctx.ellipse(hx0, nb + 6, rx, ry, 0, 0, Math.PI, false); ctx.closePath(); ctx.clip();
              drawNeck(); ctx.fillStyle = lg(ctx, 0, nb - 24, 0, nb + 34, [[0, col(S.dark, 0)], [1, col(S.dark, 0.55)]]); ctx.fillRect(-400, nb - 24, 800, 64); ctx.restore();
              ctx.strokeStyle = col(_lt(hd, 0.08)); ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(hx0, nb + 6, rx - 2, ry - 2, 0, 0.12, Math.PI - 0.12, false); ctx.stroke();
              ctx.strokeStyle = ink(hd); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(hx0, nb + 6, rx - 6, ry - 6, 0, 0.15, Math.PI - 0.15, false); ctx.stroke(); }
            for (const sd of [-1, 1]) { const q = fp(sd * 34, nb + 54); ctx.strokeStyle = '#ece6da'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(q[0] + sd * 6, q[1] + 120, q[0] - sd * 2, q[1] + 230); ctx.stroke(); ctx.fillStyle = '#c8c0b0'; ctx.fillRect(q[0] - sd * 2 - 4, q[1] + 226, 8, 20); }
            };
        } else { // a crew neck
            ctx.strokeStyle = col(_dk(hd, 0.15)); ctx.lineWidth = 14; ctx.beginPath(); const a = fp(-nk - 16, nb - 26), b = fp(0, nb + 30), c2 = fp(nk + 16, nb - 26); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1] + 6, c2[0], c2[1]); ctx.stroke();
        }
        contact(); if (hoodNeck) hoodNeck(); rimLine();
    } else {
        silPath(); ctx.fillStyle = shadeTrunk(P.sleeveCol || '#6a5a4a', 1); ctx.fill(); ctx.strokeStyle = ink(P.sleeveCol || '#6a5a4a'); ctx.lineWidth = 2.6; ctx.stroke(); contact(); rimLine();
    } };
    // the armhole: the torso's cloth inward of a set-in sleeve's seam (from the shoulder point round to the armpit)
    // the shoulder covers the sleeve's root down to its own contour (deltoid -> armpit), like a cut-out's shoulder piece
    const capPath = sd => { const sx = x => cv2SilX(F, x, sd), top = nb - 160, xi = sx(B.shX - B.sock[0] - (kid ? 96 : 112)), Q = sd > 0 ? R : Lf, a = Q[4], b = [sx(B.shX - B.sock[0] - (kid ? 64 : 80)), nb + B.ay + (kid ? 20 : 30)], m = [lerp(a[0], b[0], 0.45) + sd * 4, lerp(a[1], b[1], 0.55) + 16];
        ctx.moveTo(xi, top); ctx.lineTo(sx(B.shX + 260), top); ctx.lineTo(sx(B.shX + 260), a[1]); ctx.lineTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.lineTo(xi, nb + B.s1); ctx.closePath(); return [a, m, b]; };
    // the cloth over the arm's root, its edge (the armhole seam) feathered: a hard edge reads as a cape or a yoke; soft,
    // the knit runs from the body into the sleeve
    const caps = sides => { for (const sd of sides) { const main = ctx, mk = pooled('cv2CapMask', W, H), mx = mk.getContext('2d'); mx.setTransform(main.getTransform());
        ctx = mx; mx.beginPath(); const [a, m, b] = capPath(sd); ctx = main;
        mx.filter = `blur(${Math.max(3, 9 * Math.hypot(mx.getTransform().a, mx.getTransform().b))}px)`; mx.fillStyle = '#000'; mx.fill(); mx.filter = 'none';
        mx.globalCompositeOperation = 'source-in'; mx.setTransform(1, 0, 0, 1, 0, 0); mx.drawImage(cv2Layer(P, true), 0, 0);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(mk, 0, 0); ctx.restore();
        const c0 = { cardigan: P.knit, pyjama: P.pj, blazer: P.blazer, shirt: P.shirtCol, hoodie: P.hoodCol, tee: P.topCol, top: P.topCol, blouse70: P.blouse, leather70: P.jacketOff ? P.shirtCol : P.leather, knit70: P.knitCol }[T] || "#6a5a4a";
        ctx.save(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]);
        ctx.save(); ctx.filter = 'blur(6px)'; ctx.strokeStyle = col(_dk(c0, 0.7), 0.14); ctx.lineWidth = 12; ctx.translate(0, 7); ctx.stroke(); ctx.restore();   // the shoulder's soft shadow on the sleeve
        ctx.filter = 'blur(1px)'; ctx.strokeStyle = col(_dk(c0, 0.6), 0.12); ctx.lineWidth = 2.4; ctx.stroke(); ctx.restore(); } };   // a soft seam, not an ink edge (a hard one reads as a cape)
    // ---- the arms (drawn in the un-rolled frame: their points are rolled by hand). a.behind: the far arm, hung
    // behind the trunk (drawn before the cloth, so only what passes beyond the silhouette shows)
    const ao = o.arms || {}, sleeve = { cardigan: 'knit', pyjama: 'pj', blazer: 'blazer', shirt: 'shirt', hoodie: 'hoodie', tee: 'tee', top: 'tee', blouse70: 'shirt', leather70: P.jacketOff ? 'shirt' : 'blazer', knit70: 'knit' }[T] || 'knit';
    const colS = { cardigan: P.knit, pyjama: P.pj, blazer: P.blazer, shirt: P.shirtCol, hoodie: P.hoodCol, tee: P.topCol, top: P.topCol, blouse70: P.blouse, leather70: P.jacketOff ? P.shirtCol : P.leather, knit70: P.knitCol }[T];
    const armSide = (sd, a) => {
        const hx = B.shX - B.sock[0], sx = cv2SilX(F, hx, sd), sy = nb + B.sock[1];
        const r = F.rollBack, pv = F.pivot, rot = (px, py) => { const dx = px - pv[0], dy = py - pv[1]; return [pv[0] + dx * Math.cos(r) - dy * Math.sin(r), pv[1] + dx * Math.sin(r) + dy * Math.cos(r)]; };
        const [qx, qy] = rot(sx, sy), A = CV2_ARM[cv2BodyKind(P)], L = (A.L1 + A.L2) * 0.97;
        const sw = Math.sin(t * 1.3 + sd + (P.seed || 0)) * 0.03 + (a && a.swing || 0);
        const wx = qx + sd * (L * (a && a.behind ? 0.02 : 0.07)) + Math.sin(sw) * L, wy = qy + Math.cos(sw) * L * 0.99;
        const toLocal = p => { const d = CV2_BASE.transformPoint(new DOMPoint(p[0], p[1])), q = ctx.getTransform().inverse().transformPoint(d); return [q.x, q.y]; };   // shot space -> here
        let tw = [wx, wy]; if (a && a.w) tw = toLocal(a.w);   // a.w and a.elbow are given in the shot's space
        let el = a && a.elbow; if (el) el = toLocal(el);
        const gshade = { p0: rot(GS0, nb), p1: rot(GS1, nb), litR: lx > 0 };
        const shadowClip = a && a.shadow ? (c => { const M0 = c.getTransform(); c.translate(F.pivot[0], F.pivot[1]); c.rotate(F.rollBack); c.translate(-F.pivot[0], -F.pivot[1]); silPath(); c.setTransform(M0); c.clip(); }) : null;
        const res = cvArm2(ctx, qx, qy, tw[0], tw[1], 1, sd, P, Lt, Object.assign({ sleeve, col: colS, bend: sd > 0 ? -1 : 1, hand: { pose: 'relaxed', roll: 1.35 }, gshade, shadowClip }, a || {}, { elbow: el }));
        if (o.out) { const M = ctx.getTransform(), tp = p => { const q = M.transformPoint(new DOMPoint(p[0], p[1])); return [q.x, q.y]; };
            o.out[sd < 0 ? 'L' : 'R'] = { sh: tp(res.sh), el: tp(res.el), wr: tp(res.wr), hand: res.hand && { tips: res.hand.tips && res.hand.tips.map(tp), thumbTip: res.hand.thumbTip && tp(res.hand.thumbTip) }, handArgs: res.handArgs, M }; }
    };
    const behind = o.arms === false || o.capsOnly ? [] : [-1, 1].filter(sd => { const a = ao[sd < 0 ? 'L' : 'R']; return a && a.behind; });
    if (behind.length) { const M = ctx.getTransform(); ctx.restore(); for (const sd of behind) armSide(sd, ao[sd < 0 ? 'L' : 'R']); ctx.save(); ctx.setTransform(M); }
    if (!o.capsOnly) { const main = ctx, lay = cv2Layer(P); ctx = lay.getContext('2d'); ctx.setTransform(main.getTransform());
        // o.hem (full figures): the garment ends at nb + o.hem with a soft curve; the arms are not cut
        if (o.hem != null) { ctx.save(); const hy = nb + o.hem; ctx.beginPath(); ctx.moveTo(-3000, -3000); ctx.lineTo(3000, -3000); ctx.lineTo(3000, hy - 30); ctx.bezierCurveTo(400, hy - 10, 120, hy + 14, 0, hy + 14); ctx.bezierCurveTo(-120, hy + 14, -400, hy - 10, -3000, hy - 30); ctx.closePath(); ctx.clip(); drawCloth(); ctx.restore(); }
        else drawCloth(); ctx = main; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(lay, 0, 0); ctx.restore(); }
    if (o.capsOnly) { caps(o.capsOnly === true ? [-1, 1] : o.capsOnly); ctx.restore(); return; }
    ctx.restore();
    // ---- arms hung by the torso itself (unless the shot draws its own)
    if (o.arms !== false) {
        const front = [-1, 1].filter(sd => { const a = ao[sd < 0 ? 'L' : 'R']; return a !== false && !(a && a.behind); });
        for (const sd of front) armSide(sd, ao[sd < 0 ? 'L' : 'R']);
        // the armholes over the arms' roots
        ctx.save(); { const r = F.rollBack, pv = F.pivot; ctx.translate(pv[0], pv[1]); ctx.rotate(r); ctx.translate(-pv[0], -pv[1]); } caps(front); ctx.restore();
    }
}
// P.v2 characters wear the V2 torso
{ const _cvBustV1 = ttBust;
  ttBust = function (ctx, P, e, Lt, t, o = {}) {
      if (!P.v2 || o.night || !['cardigan', 'pyjama', 'blazer', 'shirt', 'hoodie', 'tee', 'top', 'blouse70', 'leather70', 'knit70'].includes(P.top)) return _cvBustV1(ctx, P, e, Lt, t, o);
      if (P.hair === 'wavy') cvWavyBack(ctx, P, e, Lt, t);
      cv2Torso(ctx, P, e, Lt, t, o);
  }; }

// a shot that draws an arm itself (after the head) covers its root with the armhole again
function cv2Caps(ctx, x, y, s, P, ex, Lt, t, o = {}, sides = [-1, 1]) {
    const e = Object.assign({}, TT_EX0, CV2_EX0, ex);
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.roll || 0); ctx.scale(s, s); ctx.translate(0, -e.pitch * 6 + e.bob * 14);
    cv2Torso(ctx, P, e, Lt, t, Object.assign({}, o, { capsOnly: sides, arms: false })); ctx.restore();
}
// the shoulder socket of a body on screen (for an arm the shot draws itself)
function cv2Socket(x, y, s, P, ex, o, sd) { const b = cv2Body(x, y, s, P, ex, o); return sd < 0 ? b.L : b.R; }
