// ============================================================================
// THE MAD HATTERS · V3 polish · anatomy kit (18.2 – 25.5 s)
// Illustrated, textured anatomy instead of flat diagrams: lungs with lobule texture, a branching bronchial tree with
// cartilage rings, translucent ribs, a beating heart and a breathing diaphragm; a flight down a blood vessel among
// biconcave red cells; a brain with folded gyri, cerebellum and stem inside a glassy head; a field of neurons with
// organic cell bodies, tapering dendrites, a myelinated axon and synapses. Pure functions of t (geometry is seeded and
// memoised; nothing depends on the order frames are drawn in).
// ============================================================================
'use strict';
const MH_ANAT_MEMO = {};
function mhMemo(key, fn) { return MH_ANAT_MEMO[key] || (MH_ANAT_MEMO[key] = fn()); }
// ---------------------------------------------------------------- the bronchial tree (segments with depth, for drawing and for particle paths)
function mhBronchTree() {
    return mhMemo('bronch', () => {
        const segs = [], r = rngFrom(4242);
        const grow = (x, y, ang, len, w, d, side, parent) => {
            const bend = (r() - 0.5) * 0.25, x1 = x + Math.cos(ang) * len, y1 = y + Math.sin(ang) * len;
            const cx = (x + x1) / 2 + Math.cos(ang + Math.PI / 2) * len * bend, cy = (y + y1) / 2 + Math.sin(ang + Math.PI / 2) * len * bend;
            const s = { x0: x, y0: y, cx, cy, x1, y1, w0: w, w1: w * 0.72, d, side, parent, kids: [] }; segs.push(s); if (parent) parent.kids.push(s);
            if (d >= 6) return;
            const n = d < 2 ? 2 : (r() < 0.25 ? 3 : 2), spread = 0.42 + r() * 0.2;
            for (let k = 0; k < n; k++) { const a = ang + (n === 2 ? (k ? 1 : -1) * spread : (k - 1) * spread * 1.1) + (r() - 0.5) * 0.2;
                // keep the tree inside its lung: steer the branches down and away from the midline
                const steer = side * 0.12 * (d < 3 ? 1 : 0.4);
                grow(x1, y1, a + steer, len * (0.68 + r() * 0.12), w * 0.72, d + 1, side, s); }
        };
        const root = { x0: 540, y0: -120, cx: 540, cy: 200, x1: 540, y1: 520, w0: 74, w1: 70, d: 0, side: 0, parent: null, kids: [] }; segs.push(root);
        const L = { x0: 540, y0: 520, cx: 470, cy: 560, x1: 400, y1: 640, w0: 56, w1: 48, d: 1, side: -1, parent: root, kids: [] };
        const R = { x0: 540, y0: 520, cx: 610, cy: 555, x1: 690, y1: 625, w0: 60, w1: 50, d: 1, side: 1, parent: root, kids: [] };
        segs.push(L, R); root.kids.push(L, R);
        grow(400, 640, 1.95, 150, 48, 2, -1, L); grow(400, 640, 2.55, 130, 44, 2, -1, L);
        grow(690, 625, 1.15, 160, 50, 2, 1, R); grow(690, 625, 0.6, 130, 44, 2, 1, R); grow(690, 625, 1.6, 150, 44, 2, 1, R);
        return segs;
    });
}
const mhQuad = (s, q) => { const m = 1 - q; return [m * m * s.x0 + 2 * m * q * s.cx + q * q * s.x1, m * m * s.y0 + 2 * m * q * s.cy + q * q * s.y1]; };
// the lung outline (screen-left lung is the patient's right: three lobes; screen-right has the cardiac notch)
function mhLungPath(ctx, side, b) {
    const sx = 1 + 0.05 * b, sy = 1 + 0.07 * b, X = (x) => 540 + (x - 540) * sx, Y = (y) => 470 + (y - 470) * sy;
    ctx.beginPath();
    if (side < 0) { ctx.moveTo(X(470), Y(470)); ctx.bezierCurveTo(X(440), Y(380), X(380), Y(330), X(330), Y(360)); ctx.bezierCurveTo(X(210), Y(460), X(150), Y(800), X(140), Y(1080));
        ctx.bezierCurveTo(X(140), Y(1250), X(200), Y(1330), X(300), Y(1300)); ctx.bezierCurveTo(X(400), Y(1270), X(470), Y(1250), X(500), Y(1200)); ctx.bezierCurveTo(X(510), Y(900), X(490), Y(640), X(470), Y(470)); }
    else { ctx.moveTo(X(610), Y(470)); ctx.bezierCurveTo(X(640), Y(380), X(700), Y(330), X(750), Y(360)); ctx.bezierCurveTo(X(870), Y(460), X(930), Y(800), X(940), Y(1080));
        ctx.bezierCurveTo(X(940), Y(1250), X(880), Y(1330), X(780), Y(1310)); ctx.bezierCurveTo(X(700), Y(1290), X(640), Y(1250), X(640), Y(1160));
        ctx.bezierCurveTo(X(680), Y(1080), X(660), Y(980), X(590), Y(960)); ctx.bezierCurveTo(X(600), Y(800), X(600), Y(640), X(610), Y(470)); }
    ctx.closePath();
}
// lobule texture, painted once (a pooled canvas, frame-independent)
function mhLobuleTex() {
    return mhMemo('lobtex', () => {
        const c = pooled('mhLobTex', 540, 800), x = c.getContext('2d'), r = rngFrom(777);
        x.fillStyle = '#c86a78'; x.fillRect(0, 0, 540, 800);
        for (let k = 0; k < 1400; k++) { const px = r() * 540, py = r() * 800, rr = 6 + r() * 16;
            x.fillStyle = rg(x, px - rr * 0.3, py - rr * 0.3, 0, rr, [[0, `rgba(255,${190 + r() * 40 | 0},${190 + r() * 30 | 0},0.55)`], [0.7, 'rgba(210,110,125,0.25)'], [1, 'rgba(110,30,50,0.35)']]); x.beginPath(); x.arc(px, py, rr, 0, TAU); x.fill(); }
        x.strokeStyle = 'rgba(90,20,40,0.22)'; x.lineWidth = 1.5; for (let k = 0; k < 160; k++) { let px = r() * 540, py = r() * 800, a = r() * TAU; x.beginPath(); x.moveTo(px, py); for (let q = 0; q < 6; q++) { a += (r() - 0.5) * 1.2; px += Math.cos(a) * 14; py += Math.sin(a) * 14; x.lineTo(px, py); } x.stroke(); }
        return c;
    });
}
// the whole thorax; b = breath 0..1 (inhale), hb = heartbeat pulse, tox = grey build-up
function mhThorax(ctx, t, o = {}) {
    const b = o.breath ?? 0.5, hb = o.hb ?? 0, tox = o.tox ?? 0;
    // the cavity behind: warm dark tissue, not a flat backdrop
    ctx.fillStyle = rg(ctx, 540, 800, 100, 1300, [[0, '#4a1a22'], [0.6, '#2a0c14'], [1, '#12060a']]); ctx.fillRect(-700, -900, 2500, 3400);
    ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = 'rgba(140,50,60,0.35)'; ctx.lineWidth = 3; const rr = rngFrom(31);
    for (let k = 0; k < 40; k++) { let px = rr() * 1400 - 160, py = rr() * 1900 - 100, a = rr() * TAU; ctx.beginPath(); ctx.moveTo(px, py); for (let q = 0; q < 10; q++) { a += (rr() - 0.5) * 0.8; px += Math.cos(a) * 30; py += Math.sin(a) * 30; ctx.lineTo(px, py); } ctx.stroke(); } ctx.restore();
    // the spine behind (vertebrae)
    for (let k = 0; k < 16; k++) { const y = 300 + k * 72; ctx.fillStyle = lg(ctx, 500, 0, 580, 0, [[0, '#6a5048'], [0.5, '#a88a78'], [1, '#5a4038']]); ctx.beginPath(); ctx.roundRect(505, y, 70, 56, 14); ctx.fill(); }
    // the lungs: lobule texture clipped to the outline, a soft form shade, a wet rim light
    const tex = mhLobuleTex();
    for (const side of [-1, 1]) {
        ctx.save(); mhLungPath(ctx, side, b); ctx.clip();
        ctx.drawImage(tex, side < 0 ? 100 : 560, 300, 460, 1100);
        ctx.fillStyle = rg(ctx, 540 + side * 260, 760, 40, 640, [[0, 'rgba(255,190,190,0.18)'], [0.6, 'rgba(120,30,50,0.1)'], [1, 'rgba(50,8,20,0.75)']]); ctx.fillRect(0, 200, 1080, 1300);
        if (tox > 0) { ctx.fillStyle = `rgba(110,115,125,${0.45 * tox})`; ctx.globalCompositeOperation = 'color'; ctx.fillRect(0, 200, 1080, 1300); ctx.globalCompositeOperation = 'source-over'; }
        // fissures between the lobes
        ctx.strokeStyle = 'rgba(70,10,25,0.6)'; ctx.lineWidth = 5; ctx.beginPath();
        if (side < 0) { ctx.moveTo(150, 900); ctx.quadraticCurveTo(330, 800, 480, 720); ctx.moveTo(160, 1150); ctx.quadraticCurveTo(320, 1000, 490, 860); } else { ctx.moveTo(930, 980); ctx.quadraticCurveTo(780, 880, 610, 760); }
        ctx.stroke(); ctx.restore();
        ctx.save(); mhLungPath(ctx, side, b); ctx.strokeStyle = 'rgba(255,200,200,0.45)'; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = 'rgba(60,8,20,0.8)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    }
    // the heart, nested in the notch, beating on the kicks
    { const s = 1 + 0.06 * hb; ctx.save(); ctx.translate(600, 1080); ctx.scale(s, s); ctx.rotate(-0.35);
      ctx.fillStyle = rg(ctx, -30, -40, 10, 230, [[0, '#d85060'], [0.5, '#8a1a2a'], [1, '#3a0610']]); ctx.beginPath(); ctx.moveTo(0, -150); ctx.bezierCurveTo(140, -170, 190, 20, 40, 170); ctx.bezierCurveTo(-60, 120, -170, 40, -150, -60); ctx.bezierCurveTo(-130, -140, -60, -160, 0, -150); ctx.fill();
      ctx.strokeStyle = 'rgba(255,200,150,0.5)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-60, -100); ctx.bezierCurveTo(0, -20, 30, 40, 40, 150); ctx.stroke();   // a coronary vessel
      ctx.restore(); }
    // the bronchial tree: cream cartilage tubes with rings, tapering to the twigs
    const segs = mhBronchTree(), sx = 1 + 0.05 * b, sy = 1 + 0.07 * b, P = (x, y) => [540 + (x - 540) * sx, 470 + (y - 470) * sy];
    for (const s of segs) {
        const a = P(s.x0, s.y0), c = P(s.cx, s.cy), e = P(s.x1, s.y1), w = s.w0 * 0.5;
        ctx.lineCap = 'round'; ctx.strokeStyle = s.d < 3 ? '#e8cdbc' : `rgba(240,200,190,${0.85 - s.d * 0.08})`; ctx.lineWidth = w;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], e[0], e[1]); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,245,235,0.55)'; ctx.lineWidth = Math.max(1, w * 0.25); ctx.beginPath(); ctx.moveTo(a[0] - w * 0.2, a[1]); ctx.quadraticCurveTo(c[0] - w * 0.2, c[1], e[0] - w * 0.2, e[1]); ctx.stroke();
        if (s.d < 3) { const n = Math.floor(Math.hypot(e[0] - a[0], e[1] - a[1]) / 26); ctx.strokeStyle = 'rgba(150,100,90,0.55)'; ctx.lineWidth = 3;
            for (let k = 1; k < n; k++) { const q = k / n, m = 1 - q, px = m * m * a[0] + 2 * m * q * c[0] + q * q * e[0], py = m * m * a[1] + 2 * m * q * c[1] + q * q * e[1], dx = 2 * m * (c[0] - a[0]) + 2 * q * (e[0] - c[0]), dy = 2 * m * (c[1] - a[1]) + 2 * q * (e[1] - c[1]), L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, hw = w * lerp(0.5, 0.36, q);
                ctx.beginPath(); ctx.moveTo(px - nx * hw, py - ny * hw); ctx.quadraticCurveTo(px + dx / L * 6, py + dy / L * 6, px + nx * hw, py + ny * hw); ctx.stroke(); } }
        if (!s.kids.length) { ctx.fillStyle = 'rgba(255,170,180,0.5)'; ellipse(ctx, e[0], e[1], 9, 9); ctx.fill(); }   // an alveolar cluster
    }
    // the ribs in front, translucent bone, rising on the breath; the sternum; the diaphragm dome below
    const lift = -18 * b;
    for (let k = 0; k < 9; k++) { const y = 360 + k * 104 + lift * (1 - k / 12), sp = 300 + k * 26 - (k > 6 ? (k - 6) * 40 : 0);
        for (const sd of [-1, 1]) { ctx.save(); ctx.globalAlpha = 0.62; ctx.lineCap = 'round';
            ctx.strokeStyle = '#d8c4a8'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(540 + sd * 40, y + 40); ctx.bezierCurveTo(540 + sd * (sp * 0.6), y - 50, 540 + sd * (sp + 120), y + 30, 540 + sd * (sp + 90), y + 190); ctx.stroke();
            ctx.strokeStyle = 'rgba(255,248,235,0.8)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(540 + sd * 50, y + 30); ctx.bezierCurveTo(540 + sd * (sp * 0.6), y - 58, 540 + sd * (sp + 110), y + 20, 540 + sd * (sp + 84), y + 170); ctx.stroke(); ctx.restore(); } }
    ctx.save(); ctx.globalAlpha = 0.7; ctx.fillStyle = lg(ctx, 510, 0, 570, 0, [[0, '#b8a088'], [0.5, '#f0e2cc'], [1, '#a89078']]); ctx.beginPath(); ctx.roundRect(512, 370 + lift, 56, 560, 22); ctx.fill(); ctx.restore();
    const dy = 1330 + 40 * b; ctx.fillStyle = lg(ctx, 0, dy - 80, 0, dy + 300, [[0, '#9a3a44'], [0.3, '#5a1622'], [1, '#1a0608']]); ctx.beginPath(); ctx.moveTo(-200, dy + 400); ctx.lineTo(-200, dy + 60); ctx.bezierCurveTo(200, dy - 160, 880, dy - 160, 1280, dy + 60); ctx.lineTo(1280, dy + 400); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,170,170,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-200, dy + 60); ctx.bezierCurveTo(200, dy - 160, 880, dy - 160, 1280, dy + 60); ctx.stroke();
}
// a point on a random root-to-leaf path of the bronchial tree, q 0..1 (the trachea takes the first 30 %)
function mhBronchPath(seed, q, b) {
    const segs = mhBronchTree(), r = rngFrom(seed), path = [segs[0]]; let s = segs[0];
    while (s.kids.length) { s = s.kids[Math.floor(r() * s.kids.length)]; path.push(s); }
    const n = path.length, wts = path.map((p, i) => i === 0 ? n * 0.45 : 1), tot = wts.reduce((a, c) => a + c, 0);
    let acc = 0, i = 0; for (; i < n - 1; i++) { if ((acc + wts[i]) / tot >= q) break; acc += wts[i]; }
    const lq = clamp((q * tot - acc) / wts[i]), p = mhQuad(path[i], lq), sx = 1 + 0.05 * b, sy = 1 + 0.07 * b;
    return [540 + (p[0] - 540) * sx, 470 + (p[1] - 470) * sy];
}
// ---------------------------------------------------------------- a flight down a blood vessel (perspective, 3D cells)
// vp: the vanishing point (moves to steer the flight); fly: forward speed; pulse: the heartbeat (the wall dilates)
function mhVesselFlight(ctx, t, o = {}) {
    const vp = o.vp || [540, 760], pulse = o.pulse ?? 0, hg = o.hg ?? 0.5, z0 = t * (o.fly ?? 2.2);
    ctx.fillStyle = rg(ctx, vp[0], vp[1], 10, 1500, [[0, '#ff9a8a'], [0.08, '#c83a44'], [0.4, '#7a1420'], [1, '#2a0408']]); ctx.fillRect(0, 0, W, H);
    // the wall: rings of endothelium streaming towards us
    const proj = (x, y, z) => { const f = 1 / Math.max(0.05, z); return [vp[0] + x * f * 420, vp[1] + y * f * 420, f]; };
    for (let k = 0; k < 26; k++) { const zz = 6 - ((z0 + k * 0.24) % 6.24); if (zz < 0.12) continue; const R = 1.25 * (1 + 0.05 * pulse), c = proj(0, 0, zz), rr = R * 420 / zz;
        ctx.strokeStyle = `rgba(255,${150 + 40 * Math.sin(k)},${150},${clamp(0.32 * (1 - zz / 6) * (zz > 0.4 ? 1 : zz / 0.4))})`; ctx.lineWidth = Math.max(1, 18 / zz); ellipse(ctx, c[0], c[1], rr, rr * 1.04); ctx.stroke(); }
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rg(ctx, vp[0], vp[1], 200, 1100, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(120,40,50,1)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    // cells and quicksilver beads in depth (far first)
    const items = [];
    for (let k = 0; k < 150; k++) { const r = rngFrom(5000 + k), a = r() * TAU, d = Math.sqrt(r()) * 1.05, zz = 6 - ((z0 * (0.85 + r() * 0.3) + r() * 6) % 6);
        if (zz < 0.2) continue; items.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, z: zz, r, hg: r() < 0.16 * hg * 2, tilt: r() * Math.PI, spin: r() * 2 - 1 }); }
    items.sort((p, q) => q.z - p.z);
    for (const it of items) {
        const p = proj(it.x + 0.05 * Math.sin(t * 2 + it.tilt), it.y, it.z), sz = 70 * p[2], fade = clamp((6 - it.z) / 1.2) * clamp((it.z - 0.2) / 0.4);
        if (p[0] < -200 || p[0] > W + 200 || p[1] < -200 || p[1] > H + 200) continue;
        ctx.save(); ctx.globalAlpha = fade; ctx.translate(p[0], p[1]);
        if (it.hg) { mhHgDot(ctx, 0, 0, sz * 0.35, 1); }
        else { const sq = 0.35 + 0.65 * Math.abs(Math.cos(it.tilt + t * it.spin)); ctx.rotate(it.tilt);
            ctx.fillStyle = rg(ctx, 0, 0, sz * 0.1, sz, [[0, '#8a1a24'], [0.45, '#c8323e'], [0.75, '#ee5a5e'], [0.92, '#b8242e'], [1, '#6a0a14']]); ctx.scale(1, sq); ctx.beginPath(); ctx.arc(0, 0, sz, 0, TAU); ctx.fill();
            ctx.fillStyle = 'rgba(255,210,200,0.35)'; ctx.beginPath(); ctx.arc(-sz * 0.35, -sz * 0.45, sz * 0.28, 0, TAU); ctx.fill(); }
        ctx.restore();
    }
}
// ---------------------------------------------------------------- the brain (profile, facing right) with folded gyri
function mhBrainPath(ctx) {
    ctx.beginPath(); ctx.moveTo(-330, 60); ctx.bezierCurveTo(-380, -120, -260, -300, -40, -320); ctx.bezierCurveTo(170, -335, 330, -220, 350, -40);
    ctx.bezierCurveTo(365, 60, 300, 120, 230, 120); ctx.bezierCurveTo(150, 125, 120, 150, 40, 140); ctx.bezierCurveTo(-60, 130, -120, 170, -200, 160); ctx.bezierCurveTo(-290, 150, -320, 110, -330, 60); ctx.closePath();
}
function mhBrainTex() {
    return mhMemo('braintex', () => {
        const c = pooled('mhBrainTex', 800, 560), x = c.getContext('2d'); x.translate(400, 340);
        mhBrainPath(x); x.fillStyle = rg(x, -40, -120, 30, 420, [[0, '#f4c4c8'], [0.6, '#d8949c'], [1, '#9a5060']]); x.fill(); x.save(); mhBrainPath(x); x.clip();
        const r = rngFrom(919);
        // gyri: meandering worm-like folds (dark sulcus line, then a lit crest beside it)
        // gyri: thick rounded folds packed over the surface (a dark sulcus outline, the pink crest, a wet highlight)
        x.lineJoin = 'round'; x.lineCap = 'round';
        const worms = []; for (let k = 0; k < 95; k++) { let px = -380 + r() * 760, py = -340 + r() * 490, a = r() * TAU; const pts = [[px, py]];
            for (let q = 0; q < 9; q++) { a += (r() - 0.5) * 1.5; px += Math.cos(a) * 24; py += Math.sin(a) * 24; pts.push([px, py]); } worms.push(pts); }
        const line = (pts, dx, dy) => { x.beginPath(); x.moveTo(pts[0][0] + dx, pts[0][1] + dy); for (let i = 1; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; x.quadraticCurveTo(pts[i][0] + dx, pts[i][1] + dy, m[0] + dx, m[1] + dy); } x.stroke(); };
        for (const w of worms) { x.strokeStyle = '#7a3446'; x.lineWidth = 30; line(w, 0, 0); x.strokeStyle = '#d8909c'; x.lineWidth = 22; line(w, 0, 0); x.strokeStyle = '#eeb4bc'; x.lineWidth = 12; line(w, -3, -3); x.strokeStyle = 'rgba(255,240,240,0.55)'; x.lineWidth = 3.5; line(w, -6, -6); }
        // the lateral fissure and the central sulcus
        x.strokeStyle = 'rgba(90,30,50,0.5)'; x.lineWidth = 4; x.beginPath(); x.moveTo(180, 70); x.bezierCurveTo(60, 20, -40, -20, -140, -60); x.stroke();
        x.beginPath(); x.moveTo(20, -320); x.bezierCurveTo(10, -220, 40, -140, 0, -40); x.stroke();
        x.fillStyle = rg(x, 0, -60, 100, 420, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(60,10,30,0.45)']]); x.fillRect(-400, -340, 800, 560);
        x.restore();
        // cerebellum (fine parallel folds) and the stem
        x.save(); x.translate(-220, 170); x.fillStyle = rg(x, -10, -10, 10, 130, [[0, '#e8a8b0'], [1, '#8a4050']]); x.beginPath(); x.ellipse(0, 0, 130, 75, 0.15, 0, TAU); x.fill(); x.clip();
        x.strokeStyle = 'rgba(100,30,50,0.6)'; x.lineWidth = 3; for (let k = -8; k < 9; k++) { x.beginPath(); x.ellipse(0, -90 + k * 9, 140, 20 + (k + 8) * 5, 0.15, 0.2, Math.PI - 0.2); x.stroke(); } x.restore();
        x.fillStyle = lg(x, -60, 0, 0, 0, [[0, '#a85868'], [0.5, '#e0a4ac'], [1, '#a85868']]); x.beginPath(); x.moveTo(-100, 120); x.bezierCurveTo(-90, 200, -80, 230, -90, 220); x.lineTo(-40, 220); x.bezierCurveTo(-40, 190, -30, 150, -20, 125); x.closePath(); x.fill();
        return c;
    });
}
// the glassy head in profile with the brain inside; tox greys the brain; fire = misfire sparkles; pulse = the arteries
function mhGlassHead(ctx, X, Y, S, t, o = {}) {
    const tox = o.tox ?? 0, fire = o.fire ?? 0, pulse = o.pulse ?? 0;
    ctx.save(); ctx.translate(X, Y); ctx.scale(S, S);
    // the head silhouette (facing right): skull, brow, nose, lips, chin, neck; translucent skin with a cool rim
    const head = () => { ctx.beginPath(); ctx.moveTo(-120, 560); ctx.lineTo(-110, 330); ctx.bezierCurveTo(-330, 300, -420, 120, -410, -60); ctx.bezierCurveTo(-400, -300, -220, -440, 20, -440);
        ctx.bezierCurveTo(260, -440, 400, -300, 400, -110); ctx.lineTo(395, -20); ctx.bezierCurveTo(410, 10, 470, 60, 470, 90); ctx.bezierCurveTo(470, 110, 430, 120, 425, 130);
        ctx.bezierCurveTo(440, 150, 440, 170, 420, 180); ctx.bezierCurveTo(440, 200, 430, 230, 405, 235); ctx.bezierCurveTo(400, 290, 360, 320, 300, 320); ctx.bezierCurveTo(250, 320, 200, 360, 180, 560); ctx.closePath(); };
    head(); ctx.fillStyle = rg(ctx, 0, -100, 100, 600, [[0, 'rgba(150,180,230,0.16)'], [1, 'rgba(40,60,120,0.3)']]); ctx.fill();
    ctx.strokeStyle = 'rgba(190,215,255,0.55)'; ctx.lineWidth = 5; ctx.stroke();
    // the skull, faint bone
    ctx.strokeStyle = 'rgba(235,225,205,0.28)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(-10, -120, 375, 300, 0, Math.PI * 0.8, Math.PI * 2.15); ctx.stroke();
    // the brain
    const tex = mhBrainTex(); ctx.drawImage(tex, -400 - 10, -340 - 110);
    if (tox > 0) { ctx.save(); ctx.translate(-10, -110); mhBrainPath(ctx); ctx.clip(); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = `rgba(120,125,140,${0.7 * tox})`; ctx.fillRect(-400, -400, 800, 600);
        ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(160,160,175,${0.4 * tox})`; ctx.fillRect(-400, -400, 800, 600); ctx.restore(); }
    // the carotid climbing the neck (pulsing)
    ctx.strokeStyle = `rgba(220,60,70,${0.75 + 0.25 * pulse})`; ctx.lineWidth = 16 + 5 * pulse; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(40, 560); ctx.bezierCurveTo(50, 420, 20, 250, -40, 60); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,170,170,0.5)'; ctx.lineWidth = 4; ctx.stroke();
    // misfires: bright crackles along random folds
    if (fire > 0.02) { const r = rngFrom(Math.floor(t * 24)); ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 7; k++) { let px = -300 + r() * 600, py = -380 + r() * 380, a = r() * TAU; ctx.strokeStyle = `rgba(255,${150 + r() * 80 | 0},120,${0.9 * fire})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py);
            for (let q = 0; q < 6; q++) { a += (r() - 0.5) * 1.8; px += Math.cos(a) * 22; py += Math.sin(a) * 22; ctx.lineTo(px, py); } ctx.stroke(); glow(ctx, px, py, 40, '#ff9a70', 0.6 * fire); } ctx.restore(); }
    ctx.restore();
}
// ---------------------------------------------------------------- neurons
function mhNeuronGeo(seed) {
    return mhMemo('neu' + seed, () => {
        const r = rngFrom(seed), soma = []; for (let k = 0; k < 10; k++) soma.push(0.8 + r() * 0.4);
        const dend = [];
        const grow = (x, y, a, len, w, d) => { const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len, b = (r() - 0.5) * 0.6;
            dend.push({ x0: x, y0: y, cx: (x + x1) / 2 + Math.cos(a + 1.57) * len * b * 0.5, cy: (y + y1) / 2 + Math.sin(a + 1.57) * len * b * 0.5, x1, y1, w, d, ph: r() * TAU });
            if (d < 4) { const n = r() < 0.3 ? 3 : 2; for (let k = 0; k < n; k++) grow(x1, y1, a + (k - (n - 1) / 2) * (0.6 + r() * 0.3), len * (0.6 + r() * 0.2), w * 0.62, d + 1); } };
        const na = 6 + Math.floor(r() * 2), axA = 1.15;
        for (let k = 0; k < na; k++) { const a = axA + Math.PI * 0.45 + k * (TAU * 0.78 / na) + (r() - 0.5) * 0.3; grow(Math.cos(a) * 70, Math.sin(a) * 60, a, 110 + r() * 60, 20, 0); }
        // the axon: a long wavy line out of the axon hillock, then terminal branches with boutons
        const ax = []; let x = Math.cos(axA) * 70, y = Math.sin(axA) * 60, a = axA; for (let k = 0; k < 18; k++) { a += (r() - 0.5) * 0.18; x += Math.cos(a) * 52; y += Math.sin(a) * 52; ax.push([x, y]); }
        const term = []; for (let k = 0; k < 5; k++) { const aa = a + (k - 2) * 0.45; term.push([x, y, x + Math.cos(aa) * 90, y + Math.sin(aa) * 90]); }
        return { soma, dend, ax, term };
    });
}
// draw one neuron: s scale; sig: signal position along the axon (0..1, <0 none); mis: misfire 0..1; hg: mercury beads 0..1
function mhNeuron(ctx, x, y, s, t, seed, o = {}) {
    const g = mhNeuronGeo(seed), mis = o.mis ?? 0, hg = o.hg ?? 0, hue = o.hue || ['#e8a0ff', '#9a50c8', '#3a1060'];
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0); ctx.lineCap = 'round';
    // dendrites (gently swaying), with a soft glow underneath
    for (const d of g.dend) { const sw = 3 * Math.sin(t * 1.3 + d.ph) * (d.d + 1);
        ctx.strokeStyle = hue[1]; ctx.lineWidth = d.w; ctx.beginPath(); ctx.moveTo(d.x0, d.y0); ctx.quadraticCurveTo(d.cx + sw, d.cy + sw, d.x1 + sw * 1.5, d.y1 + sw * 1.5); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,220,255,0.35)'; ctx.lineWidth = Math.max(1, d.w * 0.3); ctx.stroke();
        if (d.d === 4) { ctx.fillStyle = hue[0]; ellipse(ctx, d.x1 + sw * 1.5, d.y1 + sw * 1.5, 3, 3); ctx.fill(); } }
    // the axon with its myelin sheath segments and nodes
    ctx.strokeStyle = hue[1]; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(g.ax[0][0], g.ax[0][1]); for (const p of g.ax) ctx.lineTo(p[0], p[1]); ctx.stroke();
    for (let k = 1; k < g.ax.length - 1; k += 1) { const p = g.ax[k], q = g.ax[k + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]);
        ctx.save(); ctx.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); ctx.rotate(a); ctx.fillStyle = lg(ctx, 0, -14, 0, 14, [[0, '#f8f0ff'], [0.5, '#c8b8e8'], [1, '#6a5890']]); ctx.beginPath(); ctx.roundRect(-21, -13, 42, 26, 13); ctx.fill(); ctx.restore(); }
    for (const tt of g.term) { ctx.strokeStyle = hue[1]; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tt[0], tt[1]); ctx.lineTo(tt[2], tt[3]); ctx.stroke(); ctx.fillStyle = rg(ctx, tt[2], tt[3], 0, 14, [[0, '#fff0ff'], [1, hue[1]]]); ellipse(ctx, tt[2], tt[3], 12, 12); ctx.fill(); }
    // the cell body: an organic blob with a nucleus and granules
    ctx.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * TAU, i = (k / 4) % 10, i0 = Math.floor(i), f = i - i0, rr = lerp(g.soma[i0], g.soma[(i0 + 1) % 10], f) * (1 + 0.03 * Math.sin(t * 2 + k)); const px = Math.cos(a) * 80 * rr, py = Math.sin(a) * 68 * rr; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.closePath(); ctx.fillStyle = rg(ctx, -24, -24, 8, 110, [[0, hue[0]], [0.55, hue[1]], [1, hue[2]]]); ctx.fill(); ctx.strokeStyle = 'rgba(255,220,255,0.5)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = rg(ctx, 6, 2, 2, 34, [[0, '#6a2a8a'], [0.7, '#4a1468'], [1, 'rgba(60,10,80,0.4)']]); ellipse(ctx, 8, 4, 32, 28); ctx.fill(); ctx.fillStyle = '#ffd0ff'; ellipse(ctx, 14, -2, 8, 8); ctx.fill();
    { const r = rngFrom(seed + 5); ctx.fillStyle = 'rgba(255,230,255,0.45)'; for (let k = 0; k < 22; k++) { const a = r() * TAU, d = 40 + r() * 28; ellipse(ctx, Math.cos(a) * d, Math.sin(a) * d * 0.85, 2.5, 2.5); ctx.fill(); } }
    // quicksilver lodged on the cell and the axon
    if (hg > 0) { const r = rngFrom(seed + 9); for (let k = 0; k < 16; k++) { const a = r() * TAU, d = 50 + r() * 40; mhHgDot(ctx, Math.cos(a) * d, Math.sin(a) * d * 0.85, 4 + r() * 4, clamp(hg * 2 - r())); }
        for (let k = 2; k < g.ax.length; k += 3) mhHgDot(ctx, g.ax[k][0], g.ax[k][1] - 10, 5, clamp(hg * 2 - k / g.ax.length)); }
    // the signal: a bright pulse running down the axon (stuttering and red when it misfires)
    const sig = o.sig ?? -1;
    if (sig >= 0 && sig <= 1) { const f = sig * (g.ax.length - 1), i = Math.floor(f), p = g.ax[i], q = g.ax[Math.min(g.ax.length - 1, i + 1)], px = lerp(p[0], q[0], f - i), py = lerp(p[1], q[1], f - i);
        glow(ctx, px, py, 70, mis > 0.5 ? '#ff6a50' : '#bfe8ff', 0.9); ctx.fillStyle = '#ffffff'; ellipse(ctx, px, py, 9, 9); ctx.fill(); }
    if (mis > 0.02) { glow(ctx, 0, 0, 220 * mis, '#ff7050', 0.6 * mis); const r = rngFrom(Math.floor(t * 20) + seed); ctx.strokeStyle = `rgba(255,170,120,${0.85 * mis})`; ctx.lineWidth = 3;
        for (let k = 0; k < 5; k++) { let px = 0, py = 0; ctx.beginPath(); ctx.moveTo(0, 0); for (let q = 0; q < 4; q++) { px += (r() - 0.5) * 120; py += (r() - 0.5) * 120; ctx.lineTo(px, py); } ctx.stroke(); } }
    ctx.restore();
}
