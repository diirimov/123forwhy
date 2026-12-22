// ============================================================================
// THE GREAT SMOG OF LONDON (1952) · props: the handkerchief, the fireplace, the parlour furniture
// ============================================================================
'use strict';
// ---------------------------------------------------------------- the handkerchief
// A white cotton square (Meg's: a pale-blue "H" worked in one corner), bunched in a fist against the mouth. In local
// space the fist sits at (0,0) and the cloth puffs up toward -y (the mouth) and hangs below in two loose corners.
// o: { s, lx, soot (0..1 the grey-brown stain where he coughed), ang, sway, back: true draws only the hanging tail }
function gsHankyPuff(ctx, o = {}) {
    const s = o.s || 1, lx = o.lx ?? -0.4, r = rngFrom(o.seed || 5);
    ctx.save(); ctx.translate(o.x || 0, o.y || 0); ctx.rotate(o.ang || 0); ctx.scale(s, s);
    // the bunched crown: lobes of cloth with soft folds radiating into the fist
    const lobes = [[-118, -40, 70, 62], [-60, -96, 84, 66], [14, -112, 80, 62], [82, -84, 70, 60], [112, -24, 54, 52], [-4, -40, 96, 70]];
    const blob = () => { ctx.beginPath(); for (const [x, y, rx, ry] of lobes) { ctx.moveTo(x + rx, y); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); } };
    ctx.save(); ctx.lineWidth = 7; ctx.strokeStyle = TT_INK; blob(); ctx.stroke(); ctx.restore();
    blob(); ctx.fillStyle = lg(ctx, -160, -160, 140, 40, [[0, lx < 0 ? '#fbf9f2' : '#d6d0c4'], [0.55, '#ece8de'], [1, '#bdb6a8']]); ctx.fill();
    ctx.save(); blob(); ctx.clip();
    for (const [x, y, rx, ry] of lobes) { ctx.fillStyle = rg(ctx, x + lx * rx * 0.35, y - ry * 0.35, 2, Math.max(rx, ry), [[0, 'rgba(255,255,252,0.85)'], [0.6, 'rgba(255,255,250,0.1)'], [1, 'rgba(120,110,96,0.25)']]); ellipse(ctx, x, y, rx, ry); ctx.fill(); }
    // folds: creases pulled into the grip
    ctx.lineCap = 'round'; for (let k = 0; k < 9; k++) { const a = -Math.PI * (0.1 + k * 0.1) + (r() - 0.5) * 0.2, L = 90 + r() * 60;
        ctx.strokeStyle = `rgba(110,100,86,${0.25 + r() * 0.2})`; ctx.lineWidth = 3 + r() * 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 18, 10 + Math.sin(a) * 10); ctx.quadraticCurveTo(Math.cos(a + 0.2) * L * 0.6, Math.sin(a + 0.2) * L * 0.6 - 10, Math.cos(a) * L, Math.sin(a) * L - 20); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,250,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 22 + 4, 6 + Math.sin(a) * 10); ctx.quadraticCurveTo(Math.cos(a + 0.2) * L * 0.6 + 5, Math.sin(a + 0.2) * L * 0.6 - 14, Math.cos(a) * L + 4, Math.sin(a) * L - 24); ctx.stroke(); }
    // the stain: where the breath and the soot went (a grey-brown bloom with a darker heart, uneven)
    if (o.soot > 0) { const k = o.soot; ctx.globalCompositeOperation = 'multiply';
        for (let i = 0; i < 7; i++) { const sx = (r() - 0.5) * 70, sy = -70 + (r() - 0.5) * 50, sr = 26 + r() * 34; ctx.fillStyle = rg(ctx, sx, sy, 2, sr, [[0, `rgba(70,58,40,${0.55 * k})`], [1, 'rgba(70,58,40,0)']]); ellipse(ctx, sx, sy, sr * 1.3, sr); ctx.fill(); }
        ctx.fillStyle = rg(ctx, 0, -72, 2, 30, [[0, `rgba(34,28,20,${0.6 * k})`], [1, 'rgba(34,28,20,0)']]); ellipse(ctx, 0, -72, 40, 26); ctx.fill(); }
    ctx.restore();
    ctx.restore();
}
function gsHankyTail(ctx, o = {}) {
    const s = o.s || 1, lx = o.lx ?? -0.4, sw = o.sway || 0;
    ctx.save(); ctx.translate(o.x || 0, o.y || 0); ctx.rotate(o.ang || 0); ctx.scale(s, s);
    // two corners hanging out under the little finger, one in front of the other
    for (const [dx, len, k] of [[30, 230, 0.18], [-30, 270, 0]]) {
        const pts = [[dx - 50, 0], [dx + 56, 6], [dx + 70 + sw * 20, len * 0.6], [dx + 34 + sw * 30, len], [dx - 30 + sw * 26, len * 0.86], [dx - 64 + sw * 10, len * 0.4]];
        const path = () => smoothPath(ctx, pts, true, 0.2);
        ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = TT_INK; path(); ctx.stroke(); ctx.restore();
        path(); ctx.fillStyle = lg(ctx, dx - 70, 0, dx + 70, 0, [[0, shade('#ece8de', 0.12 + k)], [0.45 - lx * 0.2, '#f4f1e8'], [1, shade('#ece8de', 0.3 + k)]]); ctx.fill();
        ctx.save(); path(); ctx.clip(); ctx.strokeStyle = 'rgba(110,100,86,0.3)'; ctx.lineWidth = 3; for (const u of [-0.3, 0.1, 0.4]) { ctx.beginPath(); ctx.moveTo(dx + u * 80, 10); ctx.quadraticCurveTo(dx + u * 90 + 10 + sw * 14, len * 0.5, dx + u * 60 + sw * 26, len * 0.92); ctx.stroke(); }
        // the hem: a stitched border just inside the edge
        ctx.strokeStyle = 'rgba(150,140,124,0.55)'; ctx.setLineDash([4, 5]); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(pts[2][0] - 8, pts[2][1]); ctx.lineTo(pts[3][0] - 6, pts[3][1] - 8); ctx.lineTo(pts[4][0] + 4, pts[4][1] - 8); ctx.stroke(); ctx.setLineDash([]);
        if (k === 0) { ctx.save(); ctx.translate(pts[3][0] - 26, pts[3][1] - 46); ctx.rotate(0.25 + sw * 0.1); ctx.fillStyle = '#7a9ac8'; ctx.font = 'italic 700 34px Cormorant Garamond'; ctx.textAlign = 'center'; ctx.fillText('H', 0, 0);
            ctx.strokeStyle = '#7a9ac8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, -11, 22, 0.3, Math.PI * 1.7); ctx.stroke(); ctx.restore(); }
        ctx.restore(); }
    ctx.restore();
}
// the handkerchief pressed over the mouth: a crumpled sheet (not a ball) whose upper edge lies against the face under
// the nose, gathered at the bottom into the grip of the fingers, the free corners falling below the hand.
// (cx, cy) = the centre of the mouth; s = face scale; o.grip = [x, y] the point where the fingers gather it
function gsHankySheet(ctx, cx, cy, s, o = {}) {
    const r = rngFrom(o.seed || 21), lx = o.lx ?? -0.5, g = o.grip || [cx + 20 * s, cy + 120 * s];
    const top = [], N = 9; for (let i = 0; i <= N; i++) { const u = i / N, a = Math.PI * (1.08 + u * 0.84); top.push([cx + Math.cos(a) * 150 * s + (r() - 0.5) * 22 * s, cy - 10 * s + Math.sin(a) * 70 * s + (r() - 0.5) * 26 * s]); }
    const pts = [...top, [cx + 150 * s, cy + 40 * s], [g[0] + 70 * s, g[1] - 10 * s], [g[0] + 24 * s, g[1] + 6 * s], [g[0] - 30 * s, g[1] + 8 * s], [g[0] - 80 * s, g[1] - 12 * s], [cx - 150 * s, cy + 40 * s]];
    const path = () => smoothPath(ctx, pts, true, 0.28);
    ctx.save(); ctx.lineWidth = 3 * s; ctx.strokeStyle = TT_INK; path(); ctx.stroke(); ctx.restore();
    path(); ctx.fillStyle = lg(ctx, cx - 160 * s, cy - 70 * s, cx + 160 * s, cy + 120 * s, [[0, lx < 0 ? '#f6f3ea' : '#cfc8ba'], [0.5, '#e8e3d7'], [1, lx < 0 ? '#b9b1a1' : '#f2efe6']]); ctx.fill();
    ctx.save(); path(); ctx.clip(); ctx.lineCap = 'round';
    // the cloth over the lips: a soft ridge where it bridges the nose-to-lip hollow, shadow under it
    ctx.fillStyle = rg(ctx, cx, cy + 4 * s, 4, 90 * s, [[0, 'rgba(120,108,90,0.28)'], [1, 'rgba(120,108,90,0)']]); ctx.fillRect(cx - 200 * s, cy - 100 * s, 400 * s, 300 * s);
    // folds radiating from the grip: shadow creases with a lit lip on the key side
    for (let k = 0; k < 9; k++) { const a = -Math.PI * (0.1 + k * 0.1) + (r() - 0.5) * 0.25, L = (55 + r() * 95) * s, bend = (r() - 0.5) * 50 * s;
        const gx = g[0] + (r() - 0.5) * 70 * s, gy = g[1] - r() * 30 * s, ex = gx + Math.cos(a) * L, ey = gy + Math.sin(a) * L * 0.85, mx = (gx + ex) / 2 + bend, my = (gy + ey) / 2;
        ctx.strokeStyle = `rgba(104,94,78,${0.15 + r() * 0.2})`; ctx.lineWidth = (3 + r() * 5) * s; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,250,0.5)'; ctx.lineWidth = 1.4 * s; ctx.beginPath(); ctx.moveTo(gx + 4 * s, gy - 2 * s); ctx.quadraticCurveTo(mx + 5 * s, my - 4 * s, ex + 4 * s, ey - 4 * s); ctx.stroke(); }
    // crumple: soft lumps of creased cotton (a lit dome, a shadow on its far side), not facets
    for (let k = 0; k < 10; k++) { const px = cx + (r() - 0.5) * 260 * s, py = cy + (r() - 0.6) * 100 * s, rr = (26 + r() * 30) * s;
        ctx.fillStyle = rg(ctx, px + 8 * s, py + 10 * s, 1, rr, [[0, 'rgba(110,98,80,0.16)'], [1, 'rgba(110,98,80,0)']]); ellipse(ctx, px + 8 * s, py + 10 * s, rr * 1.3, rr); ctx.fill();
        ctx.fillStyle = rg(ctx, px - 6 * s, py - 6 * s, 1, rr * 0.8, [[0, 'rgba(255,255,250,0.35)'], [1, 'rgba(255,255,250,0)']]); ellipse(ctx, px - 6 * s, py - 6 * s, rr, rr * 0.75); ctx.fill(); }
    // the stained patch where the cough went (o.soot 0..1)
    if (o.soot > 0) { ctx.globalCompositeOperation = 'multiply'; const k = o.soot;
        for (let i = 0; i < 8; i++) { const sx = cx + (r() - 0.5) * 80 * s, sy = cy + (r() - 0.3) * 40 * s, sr = (18 + r() * 26) * s; ctx.fillStyle = rg(ctx, sx, sy, 1, sr, [[0, `rgba(84,70,48,${0.5 * k})`], [1, 'rgba(84,70,48,0)']]); ellipse(ctx, sx, sy, sr * 1.4, sr); ctx.fill(); }
        ctx.fillStyle = rg(ctx, cx, cy + 6 * s, 1, 26 * s, [[0, `rgba(40,32,22,${0.55 * k})`], [1, 'rgba(40,32,22,0)']]); ellipse(ctx, cx, cy + 6 * s, 40 * s, 22 * s); ctx.fill(); }
    ctx.restore();
    // the hemmed top edge (a stitched line just inside it)
    ctx.save(); ctx.strokeStyle = 'rgba(150,140,124,0.6)'; ctx.setLineDash([3 * s, 4 * s]); ctx.lineWidth = 1.2 * s; ctx.beginPath(); top.forEach((q, i) => i ? ctx.lineTo(q[0], q[1] + 6 * s) : ctx.moveTo(q[0], q[1] + 6 * s)); ctx.stroke(); ctx.restore();
}
// ---------------------------------------------------------------- the fist at the mouth (back of the hand to camera)
// Local space: the wrist at (0,0), the hand rising toward -y; knuckles index (left) .. little (right) for a right hand
// seen from the back. The proximal finger segments fold forward over the knuckles (foreshortened stubs that press the
// cloth), the thumb comes up the left side and lies across the curled index finger. Drawn in the house manner: one
// ink pass on the grown union, a form gradient (lit side lx), tendons, knuckle highlights, joint creases, nails.
function gsFist(ctx, x, y, s, ang, S, o = {}) {
    const lx = o.lx ?? -0.5, ink = TT_INK;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s * (o.mirror ? -1 : 1), s);
    const K = [[-60, -150, 25], [-20, -160, 26], [20, -156, 24], [56, -142, 21]];      // knuckles
    const T = K.map(([kx, ky, r], i) => [kx - 2 - i, ky - 22 + i * 3, r * 0.86]);      // the folded-over finger stubs (PIP joints)
    const back = () => { ctx.beginPath(); ctx.moveTo(-50, 6); ctx.bezierCurveTo(-62, -40, -84, -100, -82, -146); ctx.lineTo(78, -138); ctx.bezierCurveTo(76, -90, 64, -40, 52, 6); ctx.closePath(); };
    const thumb = [[-60, -18, 26], [-98, -86, 23], [-96, -118, 20], [-62, -136, 17]];
    const cap = (a, b, g = 0) => b5Cap(ctx, a[0], a[1], a[2] + g, b[0], b[1], b[2] + g);
    // ink: everything grown by the line
    ctx.fillStyle = ink; ctx.save(); ctx.lineWidth = 7 / s * 1.2; ctx.strokeStyle = ink; ctx.lineJoin = 'round'; back(); ctx.stroke(); ctx.restore();
    for (let i = 0; i < 4; i++) { cap(K[i], T[i], 3.5); ctx.fill(); ellipse(ctx, K[i][0], K[i][1], K[i][2] + 3.5, K[i][2] * 0.85 + 3.5); ctx.fill(); }
    // skin: the back of the hand
    const base = S.base, g = lg(ctx, -90, 0, 90, 0, [[0, lx < 0 ? tint(base, 0.12) : shade(base, 0.35)], [0.45 + lx * 0.2, base], [1, lx < 0 ? shade(base, 0.38) : tint(base, 0.1)]]);
    back(); ctx.fillStyle = g; ctx.fill();
    // fingers: far (little) first; each stub a capsule with a lit top and a crease at the PIP joint
    for (let i = 3; i >= 0; i--) { const k = 0.05 + (3 - i) * 0.0 + i * 0.04;
        ctx.fillStyle = lg(ctx, K[i][0] - 30, 0, K[i][0] + 30, 0, [[0, tint(base, 0.06)], [0.5, shade(base, k)], [1, shade(base, 0.3 + k)]]); cap(K[i], T[i]); ctx.fill();
        ctx.fillStyle = rg(ctx, T[i][0] - 6, T[i][1] - 8, 1, T[i][2], [[0, col(S.light || tint(base, 0.3), 0.7)], [1, col(base, 0)]]); ellipse(ctx, T[i][0], T[i][1], T[i][2], T[i][2] * 0.8); ctx.fill();
        ctx.strokeStyle = col(S.dark || shade(base, 0.5), 0.5); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(T[i][0], T[i][1] + 6, T[i][2] * 0.6, 0.3, Math.PI - 0.3); ctx.stroke(); }
    // the knuckles: rounded bumps catching the light, with a soft valley between
    for (let i = 0; i < 4; i++) { const [kx, ky, r] = K[i]; ctx.fillStyle = rg(ctx, kx + lx * 8, ky - 6, 2, r * 1.1, [[0, tint(base, 0.18)], [0.7, base], [1, shade(base, 0.2)]]); ellipse(ctx, kx, ky, r, r * 0.85); ctx.fill();
        ctx.fillStyle = 'rgba(255,240,225,0.45)'; ellipse(ctx, kx + lx * 7 - 2, ky - 8, r * 0.38, r * 0.22, -0.3); ctx.fill(); }
    ctx.strokeStyle = col(S.dark || shade(base, 0.5), 0.35); ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { const mx = (K[i][0] + K[i + 1][0]) / 2, my = (K[i][1] + K[i + 1][1]) / 2; ctx.beginPath(); ctx.moveTo(mx, my - 10); ctx.lineTo(mx + 1, my + 16); ctx.stroke(); }
    // tendons from the wrist to each knuckle, and a vein
    ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const [kx, ky] = K[i]; ctx.strokeStyle = gsCol(tint(base, 0.25), 0.14); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-14 + i * 10, -8); ctx.quadraticCurveTo(kx * 0.6, (ky - 8) * 0.55, kx, ky + 20); ctx.stroke();
        ctx.strokeStyle = gsCol(shade(base, 0.3), 0.08); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10 + i * 10, -8); ctx.quadraticCurveTo(kx * 0.6 + 5, (ky - 8) * 0.55, kx + 5, ky + 20); ctx.stroke(); }
    ctx.strokeStyle = col('#6a6a90', 0.22); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(20, -4); ctx.bezierCurveTo(28, -50, 6, -70, 12, -104); ctx.stroke();
    // the thumb, up the near side and across the curled index finger, nail toward us
    ctx.fillStyle = ink; for (let i = 0; i < 3; i++) { cap(thumb[i], thumb[i + 1], 3.5); ctx.fill(); }
    for (let i = 0; i < 3; i++) { ctx.fillStyle = lg(ctx, thumb[i][0] - 20, thumb[i][1], thumb[i + 1][0] + 20, thumb[i + 1][1], [[0, tint(base, 0.1)], [0.5, base], [1, shade(base, 0.28)]]); cap(thumb[i], thumb[i + 1]); ctx.fill(); }
    ctx.strokeStyle = col(S.dark || shade(base, 0.5), 0.45); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(thumb[2][0] - 12, thumb[2][1] + 8); ctx.quadraticCurveTo(thumb[2][0], thumb[2][1] - 2, thumb[2][0] + 10, thumb[2][1] + 10); ctx.stroke();
    { const [nx, ny] = thumb[3]; ctx.save(); ctx.translate(nx - 4, ny + 2); ctx.rotate(-0.5); ctx.fillStyle = lg(ctx, 0, -10, 0, 10, [[0, '#f2dcd0'], [1, '#c8a08e']]); ctx.beginPath(); ctx.roundRect(-14, -9, 24, 18, 8); ctx.fill(); ctx.strokeStyle = col(S.dark || '#6a4030', 0.5); ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(ctx, -6, -4, 5, 2.5); ctx.fill(); ctx.restore(); }
    // the wrist: a crease where the hand meets the cuff
    ctx.strokeStyle = col(S.dark || shade(base, 0.5), 0.3); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-44, -6); ctx.quadraticCurveTo(0, 4, 46, -6); ctx.stroke();
    ctx.restore();
}
// ---------------------------------------------------------------- the coal fire
// A cast-iron grate packed with coal: a glowing bed behind, irregular lumps in front (dark crusted tops, cracks and
// undersides glowing), and flames that are not triangles: each is a ribbon whose two edges wander independently on
// noise, splits into tongues near the top, and is coloured by height (blue-white root, yellow core, orange, a smoky
// red tip). Soot-dark smoke rolls up into the flue. (x, y) = the centre of the grate's front bar; w = its width.
function gsFlameRibbon(ctx, x, y, w, h, t, seed, a = 1) {
    const N = 18, L = [], R = [], sw = (u, k) => fbm(t * (1.6 + 0.6 * k) - u * 2.2, seed + k * 13);
    for (let i = 0; i <= N; i++) { const u = i / N, half = w * 0.5 * Math.pow(1 - u, 0.8) * (0.75 + 0.35 * Math.sin(u * 5 + seed)), lean = sw(u, 0) * w * 0.9 * u;
        L.push([x + lean - half + sw(u, 1) * w * 0.18 * u, y - u * h]); R.push([x + lean + half + sw(u, 2) * w * 0.18 * u, y - u * h]); }
    const path = () => { ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (let i = 1; i <= N; i++) ctx.lineTo(L[i][0], L[i][1]); for (let i = N; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]); ctx.closePath(); };
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    path(); ctx.fillStyle = lg(ctx, 0, y, 0, y - h, [[0, `rgba(120,150,255,${0.35 * a})`], [0.08, `rgba(255,236,170,${0.95 * a})`], [0.35, `rgba(255,190,70,${0.85 * a})`], [0.7, `rgba(240,100,30,${0.6 * a})`], [1, 'rgba(160,40,10,0)']]); ctx.fill();
    // the hot core: a narrower, paler ribbon inside the lower half
    ctx.beginPath(); ctx.moveTo(lerp(L[0][0], R[0][0], 0.3), y); for (let i = 1; i <= N * 0.55; i++) ctx.lineTo(lerp(L[i][0], R[i][0], 0.3), L[i][1]); for (let i = Math.floor(N * 0.55); i >= 0; i--) ctx.lineTo(lerp(L[i][0], R[i][0], 0.7), R[i][1]); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, y, 0, y - h * 0.55, [[0, `rgba(255,255,235,${0.8 * a})`], [1, 'rgba(255,230,150,0)']]); ctx.fill();
    ctx.restore();
}
function gsCoalFire(ctx, x, y, w, t, o = {}) {
    const r = rngFrom(o.seed || 41), h = w * 0.42, k = o.k ?? 1;
    // the fireback: sooty iron, lit orange from below
    ctx.fillStyle = lg(ctx, 0, y - h * 2.4, 0, y, [[0, '#0c0806'], [0.6, '#2a120a'], [1, '#5a220e']]); ctx.fillRect(x - w * 0.55, y - h * 2.4, w * 1.1, h * 2.4);
    // the glowing bed behind the coals
    ctx.fillStyle = rg(ctx, x, y - h * 0.45, 4, w * 0.6, [[0, '#fff0b0'], [0.35, '#ffa040'], [0.75, '#c03a10'], [1, 'rgba(90,20,6,0)']]); ellipse(ctx, x, y - h * 0.4, w * 0.56, h * 0.62); ctx.fill();
    // flames rising from the gaps
    for (let i = 0; i < 7; i++) { const fx_ = x + (i / 6 - 0.5) * w * 0.8 + (r() - 0.5) * 20, fh = (0.9 + r() * 1.1) * h * 1.3 * (1 - Math.abs(i / 6 - 0.5) * 0.9), fw = w * (0.1 + r() * 0.06);
        gsFlameRibbon(ctx, fx_, y - h * (0.55 + r() * 0.2), fw, fh, t + r() * 3, 50 + i * 7, 0.9 * k); }
    // the coals: irregular lumps, glowing at their undersides and in the cracks, dark crusted tops
    const lumps = []; for (let row = 0; row < 3; row++) for (let i = 0; i < 9 - row * 2; i++) { const u = (i + 0.5 + (r() - 0.5) * 0.5) / (9 - row * 2); lumps.push([x + (u - 0.5) * w * (0.95 - row * 0.18), y - h * (0.12 + row * 0.26) + (r() - 0.5) * 8, w * (0.07 + r() * 0.035) * (1 - row * 0.12)]); }
    lumps.sort((a, b) => a[1] - b[1]);
    for (const [lx_, ly, lr] of lumps) { const n = 6 + Math.floor(r() * 3), pts = []; for (let j = 0; j < n; j++) { const a = j / n * TAU + r() * 0.5, rr = lr * (0.7 + r() * 0.45); pts.push([lx_ + Math.cos(a) * rr, ly + Math.sin(a) * rr * 0.72]); }
        const fl = 0.6 + 0.4 * fbm(t * (1.2 + r()) + lx_ * 0.1, 7);
        ctx.beginPath(); pts.forEach((q, j) => j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
        ctx.fillStyle = lg(ctx, 0, ly - lr, 0, ly + lr, [[0, '#14100e'], [0.55, '#2a1a12'], [1, `rgb(${(180 + 70 * fl * k) | 0},${(70 + 80 * fl * k) | 0},20)`]]); ctx.fill();
        ctx.strokeStyle = `rgba(255,${(120 + 100 * fl) | 0},40,${0.55 * fl * k})`; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = 'rgba(200,190,180,0.12)'; ellipse(ctx, lx_ - lr * 0.2, ly - lr * 0.35, lr * 0.4, lr * 0.15, -0.2); ctx.fill();
        if (r() < 0.6) { ctx.strokeStyle = `rgba(255,${(150 + 90 * fl) | 0},60,${0.8 * fl * k})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(lx_ - lr * 0.4, ly - lr * 0.1); ctx.lineTo(lx_ + (r() - 0.5) * lr * 0.4, ly + lr * 0.15); ctx.lineTo(lx_ + lr * 0.35, ly - lr * 0.05); ctx.stroke(); } }
    // a few small flames in front of the lumps (licking over their tops)
    for (let i = 0; i < 4; i++) gsFlameRibbon(ctx, x + (r() - 0.5) * w * 0.7, y - h * 0.3, w * 0.06, h * (0.6 + r() * 0.5), t + i, 90 + i * 5, 0.7 * k);
    // the grate: front bars and the basket's iron ends
    ctx.fillStyle = '#0c0a0a'; for (let i = 0; i < 4; i++) { const by = y - h * 0.05 - i * h * 0.22; ctx.fillRect(x - w * 0.52, by - 5, w * 1.04, 10); ctx.fillStyle = 'rgba(255,150,70,0.35)'; ctx.fillRect(x - w * 0.52, by - 5, w * 1.04, 2); ctx.fillStyle = '#0c0a0a'; }
    for (const sd of [-1, 1]) { ctx.fillStyle = '#100c0a'; ctx.beginPath(); ctx.roundRect(x + sd * w * 0.52 - 14, y - h * 0.9, 28, h * 1.05, 8); ctx.fill(); ctx.fillStyle = 'rgba(255,160,80,0.3)'; ctx.fillRect(x + sd * w * 0.52 - (sd > 0 ? 14 : -10), y - h * 0.85, 4, h * 0.9); }
    // the light it throws
    glow(ctx, x, y - h * 0.6, w * 1.6, '#ff8a3a', 0.45 * k); glow(ctx, x, y - h * 0.5, w * 0.6, '#ffd890', 0.35 * k);
    // sparks
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const u = (t * (0.4 + r() * 0.5) + r()) % 1, sx = x + (r() - 0.5) * w * 0.6 + Math.sin(u * 7 + i) * 12, sy = y - h * 0.5 - u * h * 3;
        ctx.fillStyle = `rgba(255,200,110,${(1 - u) * 0.9})`; ellipse(ctx, sx, sy, 2.2, 2.2); ctx.fill(); } ctx.restore();
}
// ---------------------------------------------------------------- the parlour (the family's front room, Dec 1952)
// Screen space, 1080 x 1920, seated eye height. A 1930s tiled fireplace on the chimney breast (right) with a mantel,
// a chiming clock, Staffordshire dogs, a wedding photograph and a round gilt mirror; trellis wallpaper below a picture
// rail; a sash window (left) with nets and floral curtains, the yellow smog pressed against the glass; the walnut
// wireless on a side table with a doily and a table lamp; the floorboards and a patterned rug.
function gsWallpaperTile() {
    return gsTex('wallpaper', 120, 160, (x, w, h) => {
        x.fillStyle = '#9aa486'; x.fillRect(0, 0, w, h);
        x.strokeStyle = 'rgba(230,224,196,0.55)'; x.lineWidth = 2; for (const ox of [0, w]) { x.beginPath(); x.moveTo(ox, 0); x.quadraticCurveTo(ox + 30, h * 0.25, ox, h * 0.5); x.quadraticCurveTo(ox - 30, h * 0.75, ox, h); x.stroke(); }
        x.beginPath(); x.moveTo(w / 2, 0); x.quadraticCurveTo(w / 2 - 30, h * 0.25, w / 2, h * 0.5); x.quadraticCurveTo(w / 2 + 30, h * 0.75, w / 2, h); x.stroke();
        // sprigs: small roses (a dusky pink) with two leaves
        for (const [px, py] of [[w / 2 + 14, h * 0.25], [10, h * 0.75], [w - 8, h * 0.75]]) { x.fillStyle = '#6a7a56'; for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(px + sd * 9, py + 6, 8, 3.5, sd * 0.6, 0, TAU); x.fill(); }
            x.fillStyle = '#b8807a'; x.beginPath(); x.arc(px, py, 6.5, 0, TAU); x.fill(); x.strokeStyle = '#8a5a56'; x.lineWidth = 1.2; x.beginPath(); x.arc(px, py, 3.5, 0, 5); x.stroke(); }
        // the faint vertical stripe of the paper's ground
        x.fillStyle = 'rgba(255,250,230,0.06)'; for (let k = 0; k < w; k += 8) x.fillRect(k, 0, 3, h);
    });
}
// the top of the parlour wall: a cream ceiling, a moulded plaster cornice, a stencilled frieze band of laurel swags,
// and a plate shelf on the picture rail with willow-pattern plates and a calendar from the coal merchant
function gsParlourFrieze(ctx) {
    ctx.fillStyle = lg(ctx, 0, 0, 0, 70, [[0, '#cfc6ae'], [1, '#e2d8bc']]); ctx.fillRect(0, 0, W, 70);
    // cornice: stepped mouldings with light from below (the fire)
    const steps = [[70, 10, '#b8ab8a'], [80, 8, '#efe6cc'], [88, 14, '#a89a78'], [102, 6, '#f4ecd4'], [108, 10, '#c4b896'], [118, 4, '#8a7c5c']];
    for (const [y, h, c] of steps) { ctx.fillStyle = c; ctx.fillRect(0, y, W, h); }
    // egg-and-dart along the cornice
    for (let x = -10; x < W + 20; x += 26) { ctx.fillStyle = '#d8ccaa'; ellipse(ctx, x, 95, 8, 6); ctx.fill(); ctx.fillStyle = 'rgba(90,70,40,0.35)'; ellipse(ctx, x + 1, 98, 6, 3); ctx.fill(); ctx.strokeStyle = 'rgba(90,70,40,0.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 13, 89); ctx.lineTo(x + 13, 101); ctx.stroke(); }
    // the frieze band: a warm distemper with a stencilled swag
    ctx.fillStyle = '#d4c49c'; ctx.fillRect(0, 122, W, 140);
    ctx.fillStyle = 'rgba(120,90,50,0.08)'; for (let k = 0; k < 60; k++) { const r = rngFrom(900 + k); ctx.fillRect(r() * W, 122 + r() * 140, 30 + r() * 90, 2 + r() * 4); }
    ctx.strokeStyle = '#7a6a3c'; ctx.lineWidth = 3; ctx.fillStyle = '#6e7a4a';
    for (let x = 0; x < W + 120; x += 120) {
        ctx.beginPath(); ctx.moveTo(x, 150); ctx.quadraticCurveTo(x + 60, 200, x + 120, 150); ctx.stroke();
        for (let k = 1; k < 8; k++) { const u = k / 8, px = x + u * 120, py = 150 + 4 * u * (1 - u) * 50 * 0.5 * 2 * 0.5; const a = (u - 0.5) * 1.6; ctx.save(); ctx.translate(px, py + 6 * Math.sin(u * Math.PI)); ctx.rotate(a + (k % 2 ? 0.7 : -0.7)); ellipse(ctx, 0, -7, 4, 9); ctx.fill(); ctx.restore(); }
        ctx.fillStyle = '#9a5a44'; ellipse(ctx, x, 150, 7, 7); ctx.fill(); ctx.fillStyle = '#6e7a4a';
        ctx.beginPath(); ctx.moveTo(x, 156); ctx.lineTo(x - 4, 182); ctx.moveTo(x, 156); ctx.lineTo(x + 4, 186); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(122,106,60,0.6)'; ctx.fillRect(0, 238, W, 3); ctx.fillRect(0, 128, W, 2);
    // plate shelf on the rail, left of the chimney breast: three blue-and-white plates on edge, a calendar hanging below
    ctx.fillStyle = '#4a2e1a'; ctx.fillRect(300, 250, 380, 12); ctx.fillStyle = 'rgba(255,220,170,0.25)'; ctx.fillRect(300, 250, 380, 2);
    for (const [px, r] of [[360, 46], [480, 56], [600, 46]]) {
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, px + 4, 250 - r + 4, r, r); ctx.fill();
        ctx.fillStyle = '#eef0ee'; ellipse(ctx, px, 250 - r, r, r); ctx.fill(); ctx.strokeStyle = '#3a5a9a'; ctx.lineWidth = 5; ellipse(ctx, px, 250 - r, r - 6, r - 6); ctx.stroke();
        ctx.lineWidth = 2; ellipse(ctx, px, 250 - r, r * 0.55, r * 0.55); ctx.stroke();
        ctx.fillStyle = 'rgba(58,90,154,0.75)'; ctx.fillRect(px - r * 0.3, 250 - r - 6, r * 0.6, 6); ctx.beginPath(); ctx.moveTo(px - r * 0.25, 250 - r - 6); ctx.lineTo(px, 250 - r - 22); ctx.lineTo(px + r * 0.25, 250 - r - 6); ctx.fill();
        ctx.fillRect(px + r * 0.1, 250 - r + 2, 3, 18); ellipse(ctx, px + r * 0.12, 250 - r - 2, 12, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(ctx, px - r * 0.45, 250 - r * 1.45, r * 0.18, r * 0.08, -0.6); ctx.fill();
    }
}
function gsParlour(ctx, t, o = {}) {
    const floorY = 1560;
    // the wall: frieze above the picture rail, the papered wall, a warm falloff toward the fire and a darker corner
    ctx.fillStyle = '#d8cdb0'; ctx.fillRect(0, 0, W, 270);
    gsParlourFrieze(ctx);
    ctx.save(); ctx.fillStyle = ctx.createPattern(gsWallpaperTile(), 'repeat'); ctx.translate(0, 270); ctx.fillRect(0, 0, W, floorY - 270); ctx.restore();
    ctx.fillStyle = '#5a3a24'; ctx.fillRect(0, 262, W, 14); ctx.fillStyle = 'rgba(255,220,170,0.3)'; ctx.fillRect(0, 262, W, 3);   // picture rail
    ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, 'rgba(20,16,20,0.35)'], [0.5, 'rgba(20,16,20,0.05)'], [1, 'rgba(60,30,10,0)']]); ctx.fillRect(0, 0, W, floorY);
    // a framed print on the picture-rail wires (a country lane), centre left
    { const px = 330, py = 330; ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px + 70, 276); ctx.lineTo(px, py); ctx.moveTo(px + 70, 276); ctx.lineTo(px + 140, py); ctx.stroke();
      ctx.fillStyle = '#4a2e1a'; ctx.fillRect(px - 10, py - 6, 160, 124); ctx.fillStyle = '#e8dcc0'; ctx.fillRect(px + 4, py + 8, 132, 96);
      ctx.fillStyle = lg(ctx, 0, py + 16, 0, py + 96, [[0, '#a8b8c0'], [0.5, '#c8c8a8'], [1, '#7a8a5a']]); ctx.fillRect(px + 14, py + 18, 112, 76);
      ctx.fillStyle = '#5a6a3a'; for (let k = 0; k < 5; k++) { ellipse(ctx, px + 24 + k * 22, py + 66 - (k % 2) * 6, 14, 12); ctx.fill(); } ctx.fillStyle = '#c8b890'; ctx.beginPath(); ctx.moveTo(px + 60, py + 94); ctx.lineTo(px + 72, py + 66); ctx.lineTo(px + 80, py + 94); ctx.fill(); }
    // ---- the window (left): sash frame, the smog outside (the opposite terrace's chimneys just showing), nets, curtains
    { const wx = 30, wy = 330, ww = 250, wh = 720;
      ctx.fillStyle = lg(ctx, 0, wy, 0, wy + wh, [[0, '#a89a5a'], [0.6, '#c0b070'], [1, '#8a7c44']]); ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = 'rgba(70,62,34,0.55)'; ctx.fillRect(wx, wy + wh * 0.42, ww, wh * 0.58); for (let k = 0; k < 6; k++) { ctx.fillRect(wx + 20 + k * 40, wy + wh * 0.42 - 30 - (k % 3) * 14, 14, 30 + (k % 3) * 14); }
      ctx.fillStyle = 'rgba(200,180,110,0.35)'; ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = '#e8e2d2'; ctx.fillRect(wx - 6, wy - 6, ww + 12, 12); ctx.fillRect(wx - 6, wy + wh - 6, ww + 12, 14); ctx.fillRect(wx - 6, wy, 12, wh); ctx.fillRect(wx + ww - 6, wy, 12, wh); ctx.fillRect(wx, wy + wh / 2 - 8, ww, 16); ctx.fillRect(wx + ww / 2 - 4, wy, 8, wh);
      // nets: a fine lace screen over the lower sash, a scalloped hem
      ctx.save(); ctx.beginPath(); ctx.rect(wx, wy + wh * 0.5, ww, wh * 0.5); ctx.clip(); ctx.fillStyle = 'rgba(245,240,226,0.55)'; ctx.fillRect(wx, wy + wh * 0.5, ww, wh * 0.5);
        ctx.strokeStyle = 'rgba(255,255,245,0.5)'; ctx.lineWidth = 1; for (let k = 0; k < ww; k += 7) { ctx.beginPath(); ctx.moveTo(wx + k, wy + wh * 0.5); ctx.lineTo(wx + k + 3, wy + wh); ctx.stroke(); }
        for (let k = 0; k < 8; k++) { ctx.strokeStyle = 'rgba(255,255,245,0.6)'; ctx.beginPath(); ctx.arc(wx + 16 + k * 32, wy + wh * 0.72, 10, 0, TAU); ctx.stroke(); } ctx.restore();
      // curtains: a printed cretonne (big cabbage roses on cream), gathered at the sides, a pelmet
      for (const [cx0, cw] of [[wx - 60, 90], [wx + ww - 30, 90]]) { ctx.fillStyle = lg(ctx, cx0, 0, cx0 + cw, 0, [[0, '#a89a7e'], [0.5, '#e4d8bc'], [1, '#9a8c70']]); ctx.fillRect(cx0, wy - 40, cw, wh + 160);
          ctx.strokeStyle = 'rgba(90,70,50,0.35)'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(cx0 + 12 + k * 22, wy - 40); ctx.quadraticCurveTo(cx0 + 18 + k * 22, wy + wh / 2, cx0 + 10 + k * 22, wy + wh + 120); ctx.stroke(); }
          const rr = rngFrom(cx0 | 0); for (let k = 0; k < 9; k++) { const px = cx0 + 10 + rr() * (cw - 20), py = wy - 20 + rr() * (wh + 120); ctx.fillStyle = '#b86a60'; ellipse(ctx, px, py, 13, 11); ctx.fill(); ctx.fillStyle = '#8a4a42'; ellipse(ctx, px + 2, py + 1, 6, 5); ctx.fill(); ctx.fillStyle = '#6a7a4a'; ellipse(ctx, px - 12, py + 9, 9, 4, 0.5); ctx.fill(); } }
      ctx.fillStyle = '#6a4a34'; ctx.fillRect(wx - 70, wy - 70, ww + 140, 46); ctx.fillStyle = 'rgba(255,220,170,0.2)'; ctx.fillRect(wx - 70, wy - 70, ww + 140, 4);
      // the sill
      ctx.fillStyle = '#e0d8c6'; ctx.fillRect(wx - 30, wy + wh + 6, ww + 60, 20); }
    // ---- the chimney breast and fireplace (right)
    const cbx = 720;
    ctx.fillStyle = lg(ctx, cbx, 0, W, 0, [[0, 'rgba(0,0,0,0.25)'], [0.04, 'rgba(0,0,0,0)']]); ctx.fillRect(cbx, 0, W - cbx, floorY);
    // the round gilt mirror above the mantel, reflecting the dim room and a lamp
    { const mx = 940, my = 600, mr = 150; ctx.fillStyle = lg(ctx, mx - mr, my - mr, mx + mr, my + mr, [[0, '#f0d080'], [0.5, '#a07a30'], [1, '#5a3e14']]); ellipse(ctx, mx, my, mr + 22, mr + 22); ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,190,0.5)'; ctx.lineWidth = 3; ellipse(ctx, mx, my, mr + 12, mr + 12); ctx.stroke();
      ctx.fillStyle = lg(ctx, mx - mr, my - mr, mx + mr, my + mr, [[0, '#7a7060'], [0.5, '#4a4034'], [1, '#2a2218']]); ellipse(ctx, mx, my, mr, mr); ctx.fill();
      ctx.save(); ellipse(ctx, mx, my, mr, mr); ctx.clip(); ctx.fillStyle = 'rgba(160,170,130,0.25)'; ctx.fillRect(mx - mr, my - mr, mr * 0.8, mr * 2); glow(ctx, mx + 40, my + 40, 120, '#ffb860', 0.5);
        ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(mx - mr, my - mr * 0.3); ctx.lineTo(mx - mr * 0.3, my - mr); ctx.lineTo(mx - mr * 0.1, my - mr); ctx.lineTo(mx - mr, my - mr * 0.1); ctx.fill(); ctx.restore(); }
    // the tiled surround (buff tiles with a stepped top), the mantel shelf
    const sx0 = 770, sy0 = 880, sx1 = 1110;
    ctx.fillStyle = '#c8b48c'; ctx.fillRect(sx0, sy0, sx1 - sx0, floorY - sy0);
    ctx.strokeStyle = 'rgba(110,90,60,0.45)'; ctx.lineWidth = 1.5; for (let yy = sy0; yy < floorY; yy += 44) { ctx.beginPath(); ctx.moveTo(sx0, yy); ctx.lineTo(sx1, yy); ctx.stroke(); } for (let xx = sx0; xx < sx1; xx += 44) { ctx.beginPath(); ctx.moveTo(xx, sy0); ctx.lineTo(xx, floorY); ctx.stroke(); }
    { const rr = rngFrom(5); for (let yy = sy0; yy < floorY; yy += 44) for (let xx = sx0; xx < sx1; xx += 44) { ctx.fillStyle = `rgba(${rr() < 0.5 ? '255,240,210' : '120,90,50'},${rr() * 0.12})`; ctx.fillRect(xx + 2, yy + 2, 40, 40); ctx.fillStyle = 'rgba(255,255,240,0.18)'; ctx.fillRect(xx + 4, yy + 4, 14, 3); } }
    ctx.fillStyle = '#5a3a22'; ctx.fillRect(sx0 - 40, sy0 - 34, sx1 - sx0 + 80, 36); ctx.fillStyle = 'rgba(255,220,170,0.35)'; ctx.fillRect(sx0 - 40, sy0 - 34, sx1 - sx0 + 80, 4); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(sx0 - 40, sy0 + 2, sx1 - sx0 + 80, 10);
    // the fire opening: an arched black iron insert, the fire inside, the tiled hearth and a brass fender
    const fx_ = 960, fy_ = 1430, fw = 220;
    ctx.fillStyle = '#121010'; ctx.beginPath(); ctx.moveTo(fx_ - 150, floorY - 30); ctx.lineTo(fx_ - 150, 1180); ctx.quadraticCurveTo(fx_, 1080, fx_ + 150, 1180); ctx.lineTo(fx_ + 150, floorY - 30); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.moveTo(fx_ - 130, floorY - 34); ctx.lineTo(fx_ - 130, 1200); ctx.quadraticCurveTo(fx_, 1110, fx_ + 130, 1200); ctx.lineTo(fx_ + 130, floorY - 34); ctx.closePath(); ctx.clip();
      gsCoalFire(ctx, fx_, fy_, fw, t, { k: o.fire ?? 1 }); ctx.restore();
    ctx.strokeStyle = 'rgba(255,170,90,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx_ - 150, floorY - 30); ctx.lineTo(fx_ - 150, 1180); ctx.quadraticCurveTo(fx_, 1080, fx_ + 150, 1180); ctx.stroke();
    ctx.fillStyle = '#8a6a4a'; ctx.fillRect(sx0 - 30, floorY - 20, sx1 - sx0 + 60, 60);
    ctx.fillStyle = lg(ctx, 0, floorY + 10, 0, floorY + 44, [[0, '#f0d080'], [0.5, '#a07a30'], [1, '#5a3e14']]); ctx.fillRect(sx0 - 10, floorY + 10, sx1 - sx0 + 20, 30);   // the fender
    // the mantel ornaments: Staffordshire dogs at each end, the wedding photograph, the chiming clock, a spill vase
    const my_ = sy0 - 34;
    for (const [dx, sd] of [[800, 1], [1060, -1]]) { ctx.save(); ctx.translate(dx, my_); ctx.scale(sd, 1); ctx.fillStyle = '#f2ece0'; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-30, -60, -10, -76); ctx.quadraticCurveTo(10, -96, 18, -78); ctx.quadraticCurveTo(26, -60, 22, -40); ctx.quadraticCurveTo(30, -20, 26, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(60,40,30,0.5)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = '#c87a3a'; ellipse(ctx, 8, -60, 8, 10); ctx.fill(); ellipse(ctx, -6, -30, 10, 12); ctx.fill(); ctx.fillStyle = '#1a1414'; ellipse(ctx, 12, -84, 2.5, 2.5); ctx.fill(); ctx.fillStyle = '#d8b040'; ctx.fillRect(-6, -72, 20, 4); ctx.restore(); }
    { const px = 860; ctx.fillStyle = '#c8a450'; ctx.fillRect(px - 34, my_ - 96, 68, 92); ctx.fillStyle = '#e8e0cc'; ctx.fillRect(px - 26, my_ - 88, 52, 76); ctx.fillStyle = '#5a5248'; ctx.fillRect(px - 22, my_ - 84, 44, 66);
      ctx.fillStyle = '#d8d0c0'; ellipse(ctx, px - 8, my_ - 62, 7, 9); ctx.fill(); ctx.beginPath(); ctx.moveTo(px - 18, my_ - 18); ctx.lineTo(px - 12, my_ - 50); ctx.lineTo(px - 2, my_ - 50); ctx.lineTo(px + 2, my_ - 18); ctx.fill();
      ctx.fillStyle = '#3a3430'; ellipse(ctx, px + 9, my_ - 60, 7, 9); ctx.fill(); ctx.fillRect(px + 2, my_ - 50, 14, 32); }
    { const cx_ = 960; ctx.fillStyle = lg(ctx, cx_ - 80, 0, cx_ + 80, 0, [[0, '#3a2012'], [0.5, '#7a4a28'], [1, '#2a160c']]); ctx.beginPath(); ctx.moveTo(cx_ - 80, my_); ctx.lineTo(cx_ - 80, my_ - 50); ctx.quadraticCurveTo(cx_ - 60, my_ - 120, cx_, my_ - 124); ctx.quadraticCurveTo(cx_ + 60, my_ - 120, cx_ + 80, my_ - 50); ctx.lineTo(cx_ + 80, my_); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,210,150,0.35)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#c8a450'; ellipse(ctx, cx_, my_ - 60, 36, 36); ctx.fill(); ctx.fillStyle = '#f4ecd8'; ellipse(ctx, cx_, my_ - 60, 30, 30); ctx.fill();
      ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 1.5; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ctx.beginPath(); ctx.moveTo(cx_ + Math.cos(a) * 25, my_ - 60 + Math.sin(a) * 25); ctx.lineTo(cx_ + Math.cos(a) * 28, my_ - 60 + Math.sin(a) * 28); ctx.stroke(); }
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx_, my_ - 60); ctx.lineTo(cx_ + 12, my_ - 74); ctx.moveTo(cx_, my_ - 60); ctx.lineTo(cx_ - 4, my_ - 82); ctx.stroke(); }
    { const vx = 1010; ctx.fillStyle = lg(ctx, vx - 14, 0, vx + 14, 0, [[0, '#2a4a6a'], [0.5, '#5a8aaa'], [1, '#1a3a5a']]); ctx.beginPath(); ctx.moveTo(vx - 12, my_); ctx.quadraticCurveTo(vx - 18, my_ - 40, vx - 8, my_ - 60); ctx.lineTo(vx + 8, my_ - 60); ctx.quadraticCurveTo(vx + 18, my_ - 40, vx + 12, my_); ctx.fill();
      ctx.strokeStyle = '#d8c8a0'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(vx - 4 + k * 3, my_ - 58); ctx.lineTo(vx - 10 + k * 6, my_ - 96); ctx.stroke(); } }
    // ---- the floor: boards, the rug edge
    ctx.fillStyle = '#4a2e1c'; ctx.fillRect(0, floorY, W, H - floorY); ctx.strokeStyle = 'rgba(20,10,6,0.5)'; ctx.lineWidth = 2; for (let k = 0; k < 8; k++) { const yy = floorY + 10 + k * k * 6; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); }
    ctx.fillStyle = '#8a2e2a'; ctx.beginPath(); ctx.moveTo(-40, H); ctx.lineTo(80, floorY + 60); ctx.lineTo(900, floorY + 60); ctx.lineTo(1100, H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d8b878'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(100, floorY + 80); ctx.lineTo(880, floorY + 80); ctx.stroke();
    ctx.fillStyle = '#1a2a4a'; ctx.fillRect(0, 1555, W, 0);
    // skirting
    ctx.fillStyle = '#6a4a32'; ctx.fillRect(0, floorY - 40, cbx + 40, 40); ctx.fillStyle = 'rgba(255,220,170,0.2)'; ctx.fillRect(0, floorY - 40, cbx + 40, 3);
    // ---- the wireless on its side table (left, behind the chair)
    { const tx = -20, ty = 1180; ctx.fillStyle = '#5a3a22'; ctx.fillRect(tx, ty + 200, 260, 22); ctx.fillRect(tx + 20, ty + 222, 16, 160); ctx.fillRect(tx + 214, ty + 222, 16, 160);
      ctx.fillStyle = '#f2ece0'; ctx.beginPath(); for (let k = 0; k <= 12; k++) { const xx = tx + 10 + k * 20; ctx.arc(xx, ty + 222, 10, 0, Math.PI); } ctx.fill(); ctx.fillRect(tx + 10, ty + 196, 240, 12);
      ctx.fillStyle = lg(ctx, tx, 0, tx + 220, 0, [[0, '#4a2a14'], [0.5, '#8a5a30'], [1, '#3a200e']]); ctx.beginPath(); ctx.moveTo(tx + 20, ty + 198); ctx.lineTo(tx + 20, ty + 40); ctx.quadraticCurveTo(tx + 120, ty - 20, tx + 220, ty + 40); ctx.lineTo(tx + 220, ty + 198); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c8b080'; ellipse(ctx, tx + 120, ty + 90, 62, 50); ctx.fill(); ctx.strokeStyle = '#3a200e'; ctx.lineWidth = 6; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(tx + 120 + k * 22, ty + 44); ctx.quadraticCurveTo(tx + 120 + k * 30, ty + 90, tx + 120 + k * 22, ty + 136); ctx.stroke(); }
      ctx.fillStyle = '#ffd890'; ctx.fillRect(tx + 70, ty + 152, 100, 22); glow(ctx, tx + 120, ty + 162, 70, '#ffb860', 0.45); ctx.fillStyle = '#2a1a0e'; for (const kx of [tx + 52, tx + 188]) { ellipse(ctx, kx, ty + 163, 12, 12); ctx.fill(); } }
}
