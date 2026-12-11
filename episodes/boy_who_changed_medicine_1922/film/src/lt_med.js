// ============================================================================
// THE BOY WHO CHANGED MEDICINE — 1922 · inside the body. Cinematic, luminous, readable at phone size.
// One visual language for the whole film:
//   SUGAR (glucose)  = small GOLD hexagons (the ring of the molecule), warm glow
//   INSULIN          = bright CYAN-WHITE keys (the classic "key that unlocks the cell")
//   CELLS            = soft rose-violet bodies; their ENERGY = the gold-orange glow of their mitochondria
//   DISEASE          = cold, blue-grey, dimming; sugar piles up OUTSIDE the cells and has nowhere to go
//   CURE             = the keys turn, the doors open, sugar pours in, the tissue lights up warm in waves
// Scenes (each a pure function of t; o.u = shot progress 0..1, explicit state values override):
//   ltBodyM    the glowing body: food → stomach → sugar into the blood; the pancreas (islets dark, or glowing with
//              insulin); muscles dim or warm; o.thin wastes the silhouette; the heart beats with the music
//   ltBloodM   flying down a blood vessel: red cells, a rising flood of gold sugar, later cyan insulin keys
//   ltCellM    the hero shot: one cell's surface with three locked doors. Sugar bounces off. With insulin the keys
//              dock, the doors slide open, sugar streams in and the mitochondria ignite
//   ltTissueM  a field of cells from above: going dark (disease) or lighting up in a wave from the vessel (cure)
//   ltWasteM   the body consuming itself: fat cells deflating, muscle fibres thinning and fraying
// ============================================================================
'use strict';
const LT_GOLD = '#ffc24a', LT_CYAN = '#7ff0ff', LT_ROSE = '#e07a9a';
// ---------------------------------------------------------------- the molecules
function ltGlu(ctx, x, y, r, rot, a = 1, glowK = 1) {
    if (a <= 0.01) return;
    if (glowK > 0) glow(ctx, x, y, r * 3.2, LT_GOLD, 0.28 * a * glowK);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); for (let k = 0; k < 6; k++) { const an = k / 6 * TAU + Math.PI / 6; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath();
    ctx.fillStyle = `rgba(255,214,120,${0.35 * a})`; ctx.fill();
    ctx.strokeStyle = `rgba(255,226,150,${0.95 * a})`; ctx.lineWidth = Math.max(1.5, r * 0.22); ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = `rgba(255,250,225,${0.9 * a})`; ellipse(ctx, Math.cos(-Math.PI / 6) * r, Math.sin(-Math.PI / 6) * r, r * 0.22, r * 0.22); ctx.fill();   // the ring oxygen
    ctx.restore();
}
function ltKey(ctx, x, y, s, rot, a = 1, glowK = 1) {
    if (a <= 0.01) return;
    if (glowK > 0) { glow(ctx, x, y, 70 * s, LT_CYAN, 0.45 * a * glowK); glow(ctx, x, y, 26 * s, '#ffffff', 0.4 * a * glowK); }
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = `rgba(225,255,255,${a})`; ctx.strokeStyle = `rgba(40,150,190,${0.9 * a})`; ctx.lineWidth = 2.5;
    // bow (a rounded ring), shaft, two teeth
    ctx.beginPath(); ctx.arc(-26, 0, 17, 0, TAU); ctx.arc(-26, 0, 8, 0, TAU, true); ctx.fill('evenodd'); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-10, -5, 46, 10, 4); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(20, 4, 7, 12); ctx.rect(30, 4, 6, 8); ctx.fill(); ctx.stroke();
    ctx.restore();
}
// a red blood cell: a biconcave disc seen at an angle (ang 0 face-on .. 1 edge-on)
function ltRBC(ctx, x, y, r, rot, ang, a = 1, cool = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, Math.max(0.28, 1 - ang * 0.72)); ctx.globalAlpha = a;
    const c0 = mix('#d8303a', '#8a3a5a', cool * 0.5), c1 = mix('#ff6a5a', '#b86a8a', cool * 0.5);
    ctx.fillStyle = rg(ctx, -r * 0.25, -r * 0.3, r * 0.1, r * 1.1, [[0, col(c1)], [0.55, col(c0)], [1, col(mix(c0, '#300408', 0.5))]]); ellipse(ctx, 0, 0, r, r); ctx.fill();
    ctx.fillStyle = rg(ctx, 0, 0, 0, r * 0.55, [[0, col(mix(c0, '#300408', 0.45))], [1, col(c0, 0)]]); ellipse(ctx, 0, 0, r * 0.55, r * 0.55); ctx.fill();
    ctx.strokeStyle = col(c1, 0.6); ctx.lineWidth = r * 0.08; ellipse(ctx, 0, 0, r * 0.82, r * 0.82); ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,210,0.35)'; ellipse(ctx, -r * 0.45, -r * 0.45, r * 0.22, r * 0.12, -0.7); ctx.fill();
    ctx.restore();
}
// a mitochondrion: a bean with folded cristae; e 0 (dead, grey-blue) .. 1 (burning gold)
function ltMito(ctx, x, y, s, rot, e, t, seed = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const body = mix('#4a5a7a', '#ff9a3a', e), hi = mix('#7a8aa8', '#ffe0a0', e);
    if (e > 0.05) glow(ctx, 0, 0, 160, '#ffa040', 0.45 * e * (0.85 + 0.15 * Math.sin(t * 6 + seed)));
    ctx.fillStyle = rg(ctx, -20, -14, 4, 90, [[0, col(hi)], [0.6, col(body)], [1, col(mix(body, '#100818', 0.5))]]); ellipse(ctx, 0, 0, 80, 40); ctx.fill();
    ctx.strokeStyle = col(mix(body, '#ffffff', 0.35), 0.9); ctx.lineWidth = 3; ellipse(ctx, 0, 0, 80, 40); ctx.stroke();
    ctx.strokeStyle = col(mix(body, '#200c10', 0.45), 0.8); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-64, 0);
    for (let k = 0; k < 7; k++) { const xx = -56 + k * 18; ctx.lineTo(xx, k % 2 ? 26 : -26); ctx.lineTo(xx + 9, k % 2 ? -4 : 4); } ctx.stroke();
    if (e > 0.3) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = rngFrom(seed); for (let k = 0; k < 6; k++) { const ph = (t * (0.8 + r()) + r()) % 1, an = r() * TAU; ctx.fillStyle = `rgba(255,220,140,${(e - 0.3) * Math.sin(ph * Math.PI)})`; ellipse(ctx, Math.cos(an) * (60 + ph * 90), Math.sin(an) * (30 + ph * 70), 4, 4); ctx.fill(); } ctx.restore(); }
    ctx.restore();
}
// a small callout label: a leader line from the anchor to the text (clean, editorial; Inter 700)
function ltLabel(ctx, ax, ay, tx, ty, text, a = 1, c = '#ffffff', size = 36) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha = a;
    ctx.strokeStyle = col(c, 0.85); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.fillStyle = c; ellipse(ctx, ax, ay, 7, 7); ctx.fill();
    ctx.font = `800 ${size}px Inter`; ctx.textAlign = tx < ax ? 'right' : 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const x = tx + (tx < ax ? -14 : 14);
    ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(8,10,20,0.85)'; ctx.strokeText(text, x, ty); ctx.fillText(text, x, ty);
    ctx.restore();
}
function ltBokeh(ctx, t, n, c, a, seed, rmin = 20, rmax = 70, drift = 12) {
    const r = rngFrom(seed); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const px = ((r() * 1500 + t * drift * (r() - 0.3)) % 1500 + 1500) % 1500 - 210, py = ((r() * 2300 - t * drift * 0.7) % 2300 + 2300) % 2300 - 190, rr = rmin + r() * (rmax - rmin), tw = 0.6 + 0.4 * Math.sin(t * (0.6 + r()) + i);
        ctx.fillStyle = rg(ctx, px, py, rr * 0.4, rr, [[0, col(c, a * tw)], [0.8, col(c, a * tw * 0.6)], [1, col(c, 0)]]); ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
    ctx.restore();
}

// ============================================================================ THE BODY (the glowing figure)
// o: u, food 0..1 (eating → stomach), sugar 0..1 (gold in the blood), pile 0..1 (sugar crowding, stuck),
//    energy 0..1 (muscles glow warm), thin 0..1, ins 0..1 (insulin from the pancreas, cyan), islets 0 dark .. 1 lit,
//    focus 'pancreas'|'muscle'|null (labels), cool 0..1 (cold palette), heart (pulse 0..1)
function ltBodyShape(th) {
    const p = new Path2D(), k = 1 - 0.3 * th, kt = 1 - 0.22 * th;
    const cap = (x0, y0, x1, y1, r0, r1) => { const a = Math.atan2(y1 - y0, x1 - x0), n = 10;
        p.moveTo(x0 + Math.cos(a + Math.PI / 2) * r0, y0 + Math.sin(a + Math.PI / 2) * r0);
        for (let i = 0; i <= n; i++) { const an = a + Math.PI / 2 + i / n * Math.PI; p.lineTo(x0 + Math.cos(an) * r0, y0 + Math.sin(an) * r0); }
        for (let i = 0; i <= n; i++) { const an = a - Math.PI / 2 + i / n * Math.PI; p.lineTo(x1 + Math.cos(an) * r1, y1 + Math.sin(an) * r1); }
        p.closePath(); };
    p.ellipse(0, 300, 118, 138, 0, 0, TAU);                                         // head (a child's proportions)
    cap(0, 400, 0, 520, 44 * k, 50 * k);                                            // neck
    // torso: a rounded trapezoid, the waist narrowing with wasting (the ribs show later as lines)
    p.moveTo(-178 * kt, 560); p.bezierCurveTo(-190 * kt, 520, -60, 505, 0, 505); p.bezierCurveTo(60, 505, 190 * kt, 520, 178 * kt, 560);
    p.bezierCurveTo(168 * kt, 700, 140 * k, 860, 128 * k, 960); p.bezierCurveTo(150 * k, 1040, 158 * k, 1100, 130 * k, 1160);
    p.lineTo(-130 * k, 1160); p.bezierCurveTo(-158 * k, 1100, -150 * k, 1040, -128 * k, 960); p.bezierCurveTo(-140 * k, 860, -168 * kt, 700, -178 * kt, 560); p.closePath();
    for (const sd of [-1, 1]) {
        cap(sd * 178 * kt, 575, sd * 210 * kt, 820, 50 * k, 40 * k);             // upper arm
        cap(sd * 210 * kt, 820, sd * 222 * kt, 1060, 40 * k, 30 * k);            // forearm
        p.moveTo(sd * 222 * kt + 34, 1090); p.ellipse(sd * 224 * kt, 1100, 34 * Math.max(0.8, k), 52, 0, 0, TAU);   // hand
        cap(sd * 72 * k, 1120, sd * 84 * k, 1440, 70 * k, 50 * k);               // thigh
        cap(sd * 84 * k, 1440, sd * 90 * k, 1740, 48 * k, 34 * k);               // shin
        p.moveTo(sd * 90 * k + 60, 1772); p.ellipse(sd * 104 * k, 1772, 60, 26, 0, 0, TAU);   // foot
    }
    return p;
}
// the vessel tree in body coordinates: arrays of polylines (aorta, limbs, head) used by the flowing particles
const LT_VESSELS = (() => {
    const V = [];
    V.push([[0, 690], [0, 800], [0, 920], [0, 1060], [0, 1110]]);                       // aorta (from the heart down)
    for (const sd of [-1, 1]) {
        V.push([[0, 1110], [sd * 50, 1180], [sd * 76, 1300], [sd * 84, 1440], [sd * 88, 1600], [sd * 92, 1740]]);   // leg
        V.push([[0, 640], [sd * 90, 590], [sd * 172, 590], [sd * 200, 720], [sd * 212, 860], [sd * 220, 1060]]);  // arm
        V.push([[sd * 10, 640], [sd * 22, 520], [sd * 26, 420], [sd * 40, 330], [sd * 30, 240]]);              // carotid → head
    }
    V.push([[0, 860], [-60, 850], [-90, 830]]);   // to the liver
    V.push([[0, 900], [50, 890], [90, 880]]);    // to the gut
    return V.map(pts => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, L, len: L[L.length - 1] }; });
})();
function ltAlong(v, f) { const d = clamp(f) * v.len; let i = 1; while (i < v.L.length - 1 && v.L[i] < d) i++; const a = v.pts[i - 1], b = v.pts[i], k = (d - v.L[i - 1]) / Math.max(1e-6, v.L[i] - v.L[i - 1]); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]; }
function ltBodyM(ctx, t, cam, o = {}) {
    const u = o.u ?? 0.5, cool = o.cool ?? 0.5, th = o.thin ?? 0, en = o.energy ?? 0.5, sug = o.sugar ?? 0.5, pile = o.pile ?? 0, ins = o.ins ?? 0, isl = o.islets ?? ins, food = o.food ?? 0;
    const hb = o.heart ?? 0, X = o.x ?? 540, Y = o.y ?? 0, S = o.s ?? 1;
    // background: a deep space of soft tissue colour, cool or warm, with drifting bokeh
    layer(ctx, cam, 0.3, () => {
        ctx.fillStyle = rg(ctx, 540, 860, 60, 1500, [[0, col(mix('#2a1a3a', '#3a2418', 1 - cool))], [0.6, col(mix('#0c1024', '#1a0e0c', 1 - cool))], [1, '#04040a']]); ctx.fillRect(-800, -800, 2700, 3600);
        ltBokeh(ctx, t, 26, mix('#6a8ad8', '#ffb070', 1 - cool), 0.08, 7, 30, 110, 10);
    });
    layer(ctx, cam, 1, () => {
        ctx.save(); ctx.translate(X, Y); ctx.scale(S, S);
        const shape = ltBodyShape(th);
        // the outer aura (rim) and the translucent body
        ctx.save(); ctx.shadowColor = col(mix('#6ab8ff', '#ffc890', 1 - cool), 0.85); ctx.shadowBlur = 60;
        ctx.fillStyle = lg(ctx, 0, 160, 0, 1800, [[0, col(mix('#2a4a7a', '#7a4a3a', 1 - cool))], [0.5, col(mix('#1a2a52', '#5a2e26', 1 - cool))], [1, col(mix('#121c3a', '#3a1c18', 1 - cool))]]);
        ctx.fill(shape); ctx.restore();
        ctx.save(); ctx.clip(shape);
        // inner light: a soft core glow; muscles (arms, thighs, chest) glow with ENERGY, warm; dim blue without
        ctx.fillStyle = rg(ctx, 0, 820, 40, 700, [[0, col(mix('#4a6ab0', '#ff9a5a', 1 - cool), 0.45)], [1, col('#000000', 0)]]); ctx.fillRect(-400, 100, 800, 1800);
        const mus = (x, y, rx, ry, r) => { ctx.fillStyle = rg(ctx, x, y, 4, Math.max(rx, ry), [[0, col(mix('#3a5a9a', '#ffb060', en), 0.25 + 0.55 * en)], [1, col(mix('#3a5a9a', '#ff7a3a', en), 0)]]); ellipse(ctx, x, y, rx, ry, r); ctx.fill(); };
        for (const sd of [-1, 1]) { mus(sd * 80 * (1 - 0.3 * th), 1280, 80, 190, 0); mus(sd * 88 * (1 - 0.3 * th), 1590, 56, 150, 0); mus(sd * 196, 700, 50, 120, sd * 0.1); mus(sd * 216, 940, 40, 110, 0); mus(sd * 90, 640, 90, 70, 0); }
        // the ribs show through with wasting
        if (th > 0.2) { ctx.strokeStyle = col('#a8c8ff', 0.22 * (th - 0.2)); ctx.lineWidth = 6; for (let k = 0; k < 6; k++) { const yy = 610 + k * 46; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 12, yy); ctx.quadraticCurveTo(sd * 120, yy - 10, sd * 150 * (1 - 0.2 * th), yy + 40); ctx.stroke(); } } }
        // vessels: soft red-violet lines with a brighter core
        for (const v of LT_VESSELS) { ctx.strokeStyle = col(mix('#5a3a8a', '#c84a4a', 1 - cool), 0.55); ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); v.pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); ctx.strokeStyle = col(mix('#a07ad8', '#ff8a7a', 1 - cool), 0.5); ctx.lineWidth = 5; ctx.stroke(); }
        // capillary threads branching off the main vessels (seeded)
        const rc = rngFrom(19); ctx.strokeStyle = col(mix('#7a6ab8', '#ff8a7a', 1 - cool), 0.25); ctx.lineWidth = 2.5;
        for (const v of LT_VESSELS) for (let k = 0; k < 5; k++) { const [x0, y0, a] = ltAlong(v, rc()), sd = rc() < 0.5 ? -1 : 1, l = 30 + rc() * 50; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + Math.cos(a + sd * 1.2) * l * 0.6, y0 + Math.sin(a + sd * 1.2) * l * 0.6, x0 + Math.cos(a + sd * 0.8) * l, y0 + Math.sin(a + sd * 0.8) * l); ctx.stroke(); }
        // organs: lungs (faint), heart (beating), liver, stomach, pancreas with its islets
        ctx.fillStyle = col(mix('#5a7ab8', '#e8a090', 1 - cool), 0.16); for (const sd of [-1, 1]) { ellipse(ctx, sd * 82, 680, 70, 120); ctx.fill(); }
        const hp = 1 + 0.12 * hb; ctx.save(); ctx.translate(30, 700); ctx.scale(hp, hp); ctx.rotate(0.35); glow(ctx, 0, 0, 120, '#ff4a5a', 0.25 + 0.4 * hb);
        ctx.fillStyle = rg(ctx, -8, -10, 4, 60, [[0, '#ff8a8a'], [0.7, '#c02a3a'], [1, '#600a18']]); ctx.beginPath(); ctx.moveTo(0, 46); ctx.bezierCurveTo(-56, 10, -50, -40, -18, -40); ctx.bezierCurveTo(-4, -40, 0, -28, 0, -22); ctx.bezierCurveTo(0, -28, 6, -40, 20, -40); ctx.bezierCurveTo(52, -40, 56, 10, 0, 46); ctx.fill(); ctx.restore();
        ctx.fillStyle = col(mix('#6a4a7a', '#a8503a', 1 - cool), 0.55); ctx.beginPath(); ctx.moveTo(-130 * (1 - 0.2 * th), 800); ctx.bezierCurveTo(-60, 770, 20, 790, 30, 820); ctx.bezierCurveTo(-10, 880, -90, 900, -126 * (1 - 0.2 * th), 880); ctx.closePath(); ctx.fill();   // liver
        ctx.fillStyle = col(mix('#7a6a9a', '#e0a080', 1 - cool), 0.6); ctx.beginPath(); ctx.moveTo(40, 800); ctx.bezierCurveTo(120, 790, 130, 880, 90, 920); ctx.bezierCurveTo(60, 950, 10, 930, 20, 900); ctx.bezierCurveTo(60, 890, 70, 840, 40, 830); ctx.closePath(); ctx.fill();   // stomach
        ctx.strokeStyle = col(mix('#a89ac8', '#ffd0b0', 1 - cool), 0.4); ctx.lineWidth = 2; ctx.stroke();
        // the gut coils (faint)
        ctx.strokeStyle = col(mix('#7a6a9a', '#d89a80', 1 - cool), 0.3); ctx.lineWidth = 10; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * TAU * 3.2; ctx.lineTo(Math.cos(a) * (60 - k * 0.6) + Math.sin(a * 0.5) * 10, 1010 + Math.sin(a) * 50 + k * 1.2); } ctx.stroke();
        // pancreas: a long leaf behind the stomach; islets dark (no insulin) or glowing cyan (insulin)
        ctx.fillStyle = col(mix('#8a7a8a', '#e8b898', 1 - cool), 0.75); ctx.beginPath(); ctx.moveTo(-70, 950); ctx.bezierCurveTo(-40, 920, 60, 930, 120, 900); ctx.bezierCurveTo(140, 905, 138, 925, 118, 930); ctx.bezierCurveTo(60, 955, -10, 975, -66, 972); ctx.closePath(); ctx.fill();
        for (let k = 0; k < 7; k++) { const ix = -50 + k * 26, iy = 952 - k * 6 + (k % 2) * 4; if (isl > 0.02) glow(ctx, ix, iy, 30, LT_CYAN, 0.6 * isl * (0.8 + 0.2 * Math.sin(t * 4 + k))); ctx.fillStyle = col(mix('#2a2430', '#dffcff', isl)); ellipse(ctx, ix, iy, 7, 7); ctx.fill(); }
        // FOOD: a stream of warm particles from the mouth down to the stomach; then digested into sugar
        if (food > 0) { for (let k = 0; k < 16; k++) { const ph = ((t * 0.5 + k / 16) % 1), f = ph * food; if (f > 0.98) continue; const yy = lerp(360, 840, f), xx = lerp(0, 60, smooth(clamp((f - 0.7) / 0.3))); ctx.fillStyle = col('#ffb070', 0.8 * (1 - f * 0.4)); ellipse(ctx, xx + Math.sin(ph * 9 + k) * 6, yy, 8, 8); ctx.fill(); } }
        ctx.restore();   // end clip
        // SUGAR in the blood: gold hexagons flowing along every vessel; with "pile" they slow down and crowd
        const nS = Math.round(70 * sug + 120 * pile), speed = 0.16 * (1 - 0.65 * pile);
        const rs = rngFrom(23);
        for (let k = 0; k < nS; k++) { const v = LT_VESSELS[Math.floor(rs() * LT_VESSELS.length)], ph = (rs() + t * speed * (0.7 + rs() * 0.6) * (180 / v.len) * 3) % 1, [px, py, a] = ltAlong(v, ph), jit = (rs() - 0.5) * (10 + 26 * pile);
            // with insulin, sugar LEAVES the vessels into the muscles (drifts sideways and fades into a warm spark)
            const out = ins * clamp(ph * 2 - rs() * 0.6), ox = Math.cos(a + Math.PI / 2) * (jit + out * 70 * (rs() < 0.5 ? -1 : 1)), oy = Math.sin(a + Math.PI / 2) * (jit + out * 70);
            ltGlu(ctx, px + ox, py + oy, 9 + 3 * pile, t * 0.8 + k, (0.85 - 0.6 * out) * clamp(sug + pile), 0.7);
            if (out > 0.5) glow(ctx, px + ox, py + oy, 36, '#ffa040', 0.5 * (out - 0.5)); }
        // INSULIN: cyan keys released from the islets, carried by the blood
        if (ins > 0.01) { const rk = rngFrom(29); for (let k = 0; k < Math.round(34 * ins); k++) { const v = LT_VESSELS[Math.floor(rk() * LT_VESSELS.length)], ph = (rk() + t * 0.2) % 1, [px, py, a] = ltAlong(v, ph); ltKey(ctx, px + (rk() - 0.5) * 14, py + (rk() - 0.5) * 14, 0.42, a + rk() * 0.6, 0.95 * ins, 0.8); } }
        ctx.restore();
    });
    // labels (editorial callouts in body coordinates → screen)
    if (o.labels) layer(ctx, cam, 1, () => { ctx.save(); ctx.translate(X, Y); ctx.scale(S, S); for (const lb of o.labels) ltLabel(ctx, lb[0], lb[1], lb[2], lb[3], lb[4], lb[5] ?? 1, lb[6] || '#ffffff', (lb[7] || 36) / S); ctx.restore(); });
    ttMedSpecks(ctx, t, 40, mix('#a8c8ff', '#ffd8a0', 1 - cool), 0.25, 5, 3, 14);
}

// ============================================================================ THE BLOODSTREAM (flying down a vessel)
// o: flow (speed), sugar 0..1, ins 0..1, cool 0..1, vx/vy vanishing point, wall pulse 0..1 (heart)
function ltBloodM(ctx, t, cam, o = {}) {
    const vx = o.vx ?? 540, vy = o.vy ?? 820, cool = o.cool ?? 0.4, sug = o.sugar ?? 0.4, ins = o.ins ?? 0, flow = o.flow ?? 1, hb = o.heart ?? 0, R = 1500 * (1 + 0.03 * hb);
    layer(ctx, cam, 0.5, () => {
        // the tunnel: a deep radial gradient from the bright far end to the dark near walls
        ctx.fillStyle = rg(ctx, vx, vy, 10, R, [[0, col(mix('#ffd0a0', '#ffe8b0', ins))], [0.08, col(mix('#c84a4a', '#a83a5a', cool))], [0.35, col(mix('#7a1a2a', '#4a1a3a', cool))], [0.75, col(mix('#2a0610', '#14081e', cool))], [1, '#08020a']]);
        ctx.fillRect(-700, -700, 2500, 3300);
        // the vessel wall: endothelial rings flying past (concentric, with a cobble texture), making the forward motion read
        for (let k = 0; k < 14; k++) { const z = ((k / 14 - t * 0.12 * flow) % 1 + 1) % 1, rr = 40 / Math.max(0.04, z) ; if (rr > 2600) continue; const a = clamp(1 - z) * 0.35 * clamp(z * 6);
            ctx.strokeStyle = col(mix('#ff8a7a', '#c88ad8', cool), a); ctx.lineWidth = Math.max(1, 30 / Math.max(0.05, z) * 0.05); ellipse(ctx, vx, vy, rr * 1.05, rr); ctx.stroke();
            const rcb = rngFrom(40 + k); ctx.fillStyle = col(mix('#ff9a8a', '#b07ac8', cool), a * 0.6); for (let n = 0; n < 18; n++) { const an = rcb() * TAU; ellipse(ctx, vx + Math.cos(an) * rr * 1.05, vy + Math.sin(an) * rr, rr * 0.06, rr * 0.035, an); ctx.fill(); } }
    });
    // the particles, sorted far → near: red cells, sugar, insulin keys
    layer(ctx, cam, 1, () => {
        const P = [], r = rngFrom(51);
        const add = (n, kind) => { for (let i = 0; i < n; i++) { const an = r() * TAU, rad = 0.15 + r() * 0.95, sp = 0.7 + r() * 0.6, z = (((r() - t * 0.16 * flow * sp) % 1) + 1) % 1; P.push({ kind, an, rad, z: 0.04 + z * 0.96, rot: r() * TAU, ang: r(), seed: i }); } };
        add(70, 'rbc'); add(Math.round(30 + 190 * sug), 'glu'); add(Math.round(60 * ins), 'key');
        P.sort((a, b) => b.z - a.z);
        for (const p of P) { const k = 1 / p.z, sx = vx + Math.cos(p.an) * p.rad * 280 * k, sy = vy + Math.sin(p.an) * p.rad * 280 * k, a = clamp((1 - p.z) * 2.2) * clamp((1.25 - k * 0.12));
            if (sx < -300 || sx > 1380 || sy < -300 || sy > 2220 || a <= 0.01) continue;
            const spin = t * (p.kind === 'rbc' ? 0.6 : 1.4) + p.rot;
            if (p.kind === 'rbc') ltRBC(ctx, sx, sy, 22 * k, spin, Math.abs(Math.sin(spin + p.ang * 3)), a, cool);
            else if (p.kind === 'glu') ltGlu(ctx, sx, sy, 10 * k, spin, a, 0.8);
            else ltKey(ctx, sx, sy, 0.5 * k, spin, a, 1); }
    });
    // plasma haze and fine specks; a soft out-of-focus foreground cell sweeping past
    ttMedSpecks(ctx, t, 60, mix('#ffb0a0', '#ffe0a0', sug * 0.6), 0.22, 9, 3, 30);
    soft(ctx, 'bfg', 8, c => { layer(c, cam, 1.6, () => { const z = ((0.3 - t * 0.2 * flow) % 1 + 1) % 1, k = 1 / (0.08 + z); if (k < 8) ltRBC(c, vx - 300 * k * 0.5, vy + 200 * k * 0.6, 26 * k, t, 0.3, clamp(1 - z * 1.4) * 0.8, cool); }); }, 0.9);
}

// ============================================================================ THE CELL (the hero diagram)
// o: dock [d0,d1,d2] 0..1 (each key travels to its lock and turns), open [o0,o1,o2] 0..1 (the doors slide open),
//    energy 0..1 (mitochondria), sugarOut 0..1 (how much sugar crowds outside), inflow 0..1 (sugar streaming in),
//    cool 0..1, bounce 0..1 (sugar bouncing off the closed doors), dim 0..1 (the cell starving)
const LT_DOORS = [220, 540, 860];
function ltMembraneY(x) { return 1010 + Math.pow((x - 540) / 540, 2) * 120; }
function ltCellM(ctx, t, cam, o = {}) {
    const cool = o.cool ?? 0.5, en = o.energy ?? 0, so = o.sugarOut ?? 0.7, inflow = o.inflow ?? 0, dim = o.dim ?? 0, bounce = o.bounce ?? 1;
    const dock = o.dock || [0, 0, 0], open = o.open || [0, 0, 0];
    // OUTSIDE: the blood plasma (upper part): warm-red haze, red cells drifting past out of focus
    layer(ctx, cam, 0.4, () => {
        ctx.fillStyle = lg(ctx, 0, -500, 0, 1100, [[0, col(mix('#3a0a1a', '#2a0c22', cool))], [1, col(mix('#7a2030', '#4a1a3a', cool))]]); ctx.fillRect(-600, -700, 2300, 1900);
        soft(ctx, 'crbc', 5, c => { layer(c, cam, 0.4, () => { const r = rngFrom(61); for (let k = 0; k < 9; k++) { const x = ((r() * 1500 + t * 40 * (0.6 + r())) % 1500) - 200; ltRBC(c, x, r() * 800 - 200, 60 + r() * 40, t * 0.3 + k, r(), 0.7, cool); } }); });
    });
    // INSIDE: the cytoplasm (lower part), nucleus edge, ER folds, mitochondria
    layer(ctx, cam, 0.85, () => {
        ctx.save(); ctx.beginPath(); ctx.moveTo(-600, 2600); ctx.lineTo(-600, ltMembraneY(-600)); for (let x = -600; x <= 1700; x += 20) ctx.lineTo(x, ltMembraneY(x)); ctx.lineTo(1700, 2600); ctx.closePath(); ctx.clip();
        const warm = en * (1 - dim);
        ctx.fillStyle = lg(ctx, 0, 1000, 0, 2200, [[0, col(mix(mix('#3a3a6a', '#6a3a5a', 1 - cool), '#b8603a', warm * 0.7))], [1, col(mix('#0c0c20', '#3a1a10', warm))]]); ctx.fillRect(-600, 900, 2300, 1700);
        // the nucleus (bottom, partly visible): a big dark-violet dome with a lit edge
        ctx.fillStyle = rg(ctx, 540, 2200, 100, 600, [[0, col(mix('#2a1a4a', '#5a2a3a', warm))], [0.85, col(mix('#4a3a7a', '#8a4a5a', warm))], [1, col(mix('#7a6ab8', '#ffb080', warm), 0.8)]]); ellipse(ctx, 540, 2260, 560, 500); ctx.fill();
        // ER folds: soft ribbons
        ctx.strokeStyle = col(mix('#6a6aa8', '#e0906a', warm), 0.35); ctx.lineWidth = 10; for (let k = 0; k < 5; k++) { ctx.beginPath(); for (let x = -60; x <= 1140; x += 30) ctx.lineTo(x, 1620 + k * 26 + Math.sin(x * 0.012 + k + t * 0.4) * 30); ctx.stroke(); }
        // mitochondria: they light up with energy (the dying cell: dim, grey-blue)
        const M = [[190, 1360, 0.9, 0.3], [470, 1300, 0.75, -0.2], [790, 1380, 0.95, 0.25], [330, 1520, 0.7, 0.1], [960, 1540, 0.8, -0.3], [640, 1500, 0.85, 0.05], [80, 1560, 0.7, -0.4]];
        M.forEach(([x, y, s, r], i) => { const ei = clamp(en * 1.4 - i * 0.06) * (1 - dim); ltMito(ctx, x + Math.sin(t * 0.7 + i) * 6, y + Math.cos(t * 0.6 + i) * 5, s, r + Math.sin(t * 0.4 + i) * 0.05, ei, t, i + 1); });
        // the sugar that got in: hexagons drifting down toward the mitochondria and burning into sparks
        if (inflow > 0) { const r = rngFrom(71); for (let k = 0; k < 40; k++) { const di = k % 3, ph = (t * 0.35 + r()) % 1, g = clamp(open[di] * 1.3 - 0.2) * inflow; if (g <= 0.02) continue; const mx = M[k % M.length];
            const x = lerp(LT_DOORS[di], mx[0], easeOut(ph, 2)) + Math.sin(ph * 7 + k) * 20, y = lerp(ltMembraneY(LT_DOORS[di]) + 40, mx[1], easeOut(ph, 2));
            ltGlu(ctx, x, y, 20, t + k, g * (1 - smooth(clamp((ph - 0.75) / 0.25))), 1); if (ph > 0.75) glow(ctx, x, y, 60, '#ffb040', g * (1 - (ph - 0.75) / 0.25) * 0.8); } }
        ctx.restore();
    });
    // THE MEMBRANE: a thick glowing bilayer with three doors (glucose channels) and their locks (insulin receptors)
    layer(ctx, cam, 1, () => {
        const mc = mix('#9a8ad8', '#ffb8a0', 1 - cool);
        const band = (off, w, c, a) => { ctx.strokeStyle = col(c, a); ctx.lineWidth = w; ctx.beginPath(); for (let x = -600; x <= 1700; x += 16) ctx.lineTo(x, ltMembraneY(x) + off + Math.sin(x * 0.02 + t * 1.2) * 3); ctx.stroke(); };
        band(0, 70, mix(mc, '#1a1030', 0.45), 0.9); band(-26, 10, mc, 0.9); band(26, 10, mc, 0.9);
        // the phospholipid heads: rows of beads on both faces
        for (const off of [-30, 30]) { for (let x = -40; x <= 1120; x += 22) { if (LT_DOORS.some(d => Math.abs(x - d) < 70)) continue; ctx.fillStyle = col(mix(mc, '#ffffff', 0.3), 0.9); ellipse(ctx, x, ltMembraneY(x) + off + Math.sin(x * 0.02 + t * 1.2) * 3, 9, 9); ctx.fill(); } }
        LT_DOORS.forEach((dx, i) => {
            const my = ltMembraneY(dx), op = open[i], dk = dock[i], slope = Math.atan(2 * (dx - 540) / (540 * 540) * 120);
            ctx.save(); ctx.translate(dx, my); ctx.rotate(slope); ctx.scale(1.3, 1.3);
            // the door: two protein halves that slide apart; a warm channel of light when open
            if (op > 0.02) { ctx.fillStyle = lg(ctx, 0, -80, 0, 90, [[0, col('#fff0c0', 0.7 * op)], [1, col('#ffb040', 0)]]); ctx.fillRect(-26 * op, -60, 52 * op, 150); glow(ctx, 0, 0, 120, '#ffc860', 0.4 * op); }
            for (const sd of [-1, 1]) { const ox = sd * (22 + 34 * smooth(op)); ctx.fillStyle = rg(ctx, ox - sd * 6, -10, 4, 70, [[0, col(mix('#c8a8ff', '#ffe0b0', op))], [0.7, col(mix('#6a4ab0', '#e08a4a', op))], [1, col(mix('#2a1a50', '#7a3a1a', op))]]);
                ctx.beginPath(); ctx.roundRect(ox - 24, -64, 48, 128, 22); ctx.fill(); ctx.strokeStyle = col('#ffffff', 0.35); ctx.lineWidth = 2; ctx.stroke(); }
            // the receptor (lock) above the door: a Y-shaped protein with a keyhole; it lights cyan when the key docks
            const lit = smooth(clamp((dk - 0.8) / 0.2));
            ctx.strokeStyle = col(mix('#8a7ac8', LT_CYAN, lit)); ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-70, -40); ctx.lineTo(-70, -110); ctx.moveTo(-70, -110); ctx.lineTo(-96, -150); ctx.moveTo(-70, -110); ctx.lineTo(-44, -150); ctx.stroke();
            ctx.fillStyle = col(mix('#1a1030', '#ffffff', lit * 0.3)); ctx.beginPath(); ctx.arc(-70, -152, 12, 0, TAU); ctx.fill(); ctx.fillRect(-75, -152, 10, 18);
            if (lit > 0) glow(ctx, -70, -150, 90, LT_CYAN, 0.6 * lit);
            ctx.restore();
            // the key: flies in from above, slots into the lock and turns a quarter (dk 0..0.8 travel, 0.8..1 turn)
            if (dk > 0.01) { const tr = easeInOut(clamp(dk / 0.8), 2), lx = dx - 91 * Math.cos(slope) + 198 * Math.sin(slope), ly = my - 91 * Math.sin(slope) - 198 * Math.cos(slope);
                const kx = lerp(dx - 260 + i * 120, lx, tr), ky = lerp(-260 - i * 80, ly - 40, tr) + Math.sin(dk * 9) * 20 * (1 - tr), turn = smooth(clamp((dk - 0.8) / 0.2)) * Math.PI / 2;
                ltKey(ctx, kx, ky, 1.6, Math.PI / 2 + lerp(-0.5, 0, tr) + turn, 1, 1 + lit); }
        });
        // a "click" ring when each lock turns
        LT_DOORS.forEach((dx, i) => { const dk = dock[i]; if (dk > 0.8 && dk < 1) { const k = (dk - 0.8) / 0.2; ctx.strokeStyle = col(LT_CYAN, 1 - k); ctx.lineWidth = 6; ellipse(ctx, dx - 91, ltMembraneY(dx) - 195, 30 + 140 * k, 30 + 120 * k); ctx.stroke(); } });
    });
    // SUGAR outside: hexagons crowding against the membrane; closed doors bounce them back, open doors take them in
    layer(ctx, cam, 1, () => {
        const r = rngFrom(81), n = Math.round(90 * so);
        for (let k = 0; k < n; k++) { const x0 = r() * 1200 - 60, y0 = r() * 900 - 100, ph = (t * (0.25 + r() * 0.3) + r()) % 1, d = LT_DOORS.reduce((b, dx, i) => Math.abs(dx - x0) < Math.abs(LT_DOORS[b] - x0) ? i : b, 0);
            const my = ltMembraneY(x0) - 70, op = open[d];
            // closed: approach the membrane and ricochet (triangle wave); open: funnel into the nearest door
            let x = x0 + Math.sin(t * 0.6 + k) * 30, y;
            const tri = 1 - Math.abs(ph * 2 - 1);
            const yBounce = lerp(y0, my, tri * bounce * 0.9 + 0.05);
            const fx = LT_DOORS[d], fy = ltMembraneY(fx) + 120, inn = op * clamp(r() * 1.2);
            y = lerp(yBounce, lerp(y0, fy, ph), inn); x = lerp(x, lerp(x0, fx, easeIn(ph, 2)), inn);
            const a = 1 - inn * smooth(clamp((ph - 0.8) / 0.2));
            ltGlu(ctx, x, y, 22, t * 0.9 + k, a * 0.95, 0.9);
            if (bounce > 0.3 && op < 0.3 && tri > 0.97) { ctx.strokeStyle = col('#ffe0a0', 0.6); ctx.lineWidth = 3; ellipse(ctx, x, my + 20, 26, 10); ctx.stroke(); } }
    });
    ttMedSpecks(ctx, t, 40, mix('#c8b8ff', '#ffe0b0', en), 0.25, 13, 3, 16);
    soft(ctx, 'cfg', 7, c => { layer(c, cam, 1.5, () => { ltRBC(c, -60 + Math.sin(t * 0.3) * 30, 180, 150, t * 0.2, 0.35, 0.75, cool); ltRBC(c, 1150, 560 + Math.cos(t * 0.25) * 30, 130, -t * 0.2, 0.6, 0.6, cool); }); });
}

// ============================================================================ THE TISSUE (a field of cells)
// o: dark 0..1 (cells starving: cold, shrunken, flickering), wave 0..1 (the cure: a warm wave spreading from the vessel),
//    heart pulse 0..1, cool
function ltTissueM(ctx, t, cam, o = {}) {
    const dark = o.dark ?? 0, wave = o.wave ?? 0, hb = o.heart ?? 0, cool = o.cool ?? 0.5, srcX = o.srcX ?? 540, srcY = o.srcY ?? 980;
    layer(ctx, cam, 0.5, () => { ctx.fillStyle = col(mix('#140c1e', '#1e0c10', 1 - cool)); ctx.fillRect(-700, -700, 2500, 3300); });
    layer(ctx, cam, 1, () => {
        // a capillary snaking through the middle (the cure wave starts here)
        const cap = []; for (let y = -300; y <= 2200; y += 40) cap.push([srcX + Math.sin(y * 0.004) * 120, y]);
        ctx.strokeStyle = col(mix('#5a1a3a', '#a8303a', 1 - cool * 0.5), 0.9); ctx.lineWidth = 120; ctx.lineCap = 'round'; ctx.beginPath(); cap.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
        ctx.strokeStyle = col(mix('#a84a6a', '#ff7a6a', 1 - cool * 0.5), 0.6); ctx.lineWidth = 60; ctx.stroke();
        for (let k = 0; k < 18; k++) { const ph = (t * 0.1 + k / 18) % 1, y = -300 + ph * 2500, x = srcX + Math.sin(y * 0.004) * 120; ltRBC(ctx, x, y, 26, ph * 6, 0.5, 0.9, cool); }
        if (wave > 0) { const rk = rngFrom(91); for (let k = 0; k < 14; k++) { const ph = (t * 0.12 + rk()) % 1, y = -300 + ph * 2500; ltKey(ctx, srcX + Math.sin(y * 0.004) * 120 + (rk() - 0.5) * 40, y, 0.5, rk() * 6, wave, 0.8); } }
        // the cells: a jittered hex grid of soft polygons; each with a nucleus and a mitochondrial glow
        const R = rngFrom(97), maxR = 1700;
        for (let row = -1; row < 16; row++) for (let colm = -1; colm < 9; colm++) {
            const cx = colm * 140 + (row % 2) * 70 + (R() - 0.5) * 30, cy = row * 128 + (R() - 0.5) * 30, d = Math.hypot(cx - srcX, cy - srcY);
            if (Math.abs(cx - (srcX + Math.sin(cy * 0.004) * 120)) < 100) continue;    // leave room for the capillary
            const front = wave * maxR, lit = wave > 0 ? smooth(clamp((front - d) / 220)) : 0, ring = wave > 0 ? Math.exp(-Math.pow((front - d) / 60, 2)) : 0;
            const starve = dark * (0.7 + 0.3 * Math.sin(t * 3 + R() * 6) * (R() < 0.3 ? 1 : 0)) * (1 - lit);
            const rr = 62 * (1 - 0.14 * starve + 0.04 * lit) * (1 + 0.03 * hb);
            const base = mix(mix('#8a6a9a', '#5a6a9a', cool), '#2a2c44', starve * 0.8), warm = mix(base, '#ffb070', lit * 0.75);
            const pts = []; for (let k = 0; k < 7; k++) { const an = k / 7 * TAU + R(); pts.push([cx + Math.cos(an) * rr * (0.85 + R() * 0.25), cy + Math.sin(an) * rr * (0.85 + R() * 0.25)]); }
            smoothPath(ctx, pts, true, 0.8); ctx.fillStyle = rg(ctx, cx - rr * 0.3, cy - rr * 0.3, 2, rr * 1.2, [[0, col(mix(warm, '#ffffff', 0.25))], [0.7, col(warm)], [1, col(mix(warm, '#000000', 0.4))]]); ctx.fill();
            ctx.strokeStyle = col(mix(warm, '#ffffff', 0.4), 0.55); ctx.lineWidth = 3; ctx.stroke();
            ctx.fillStyle = col(mix(warm, '#200818', 0.6)); ellipse(ctx, cx + (R() - 0.5) * 10, cy + (R() - 0.5) * 10, rr * 0.28, rr * 0.24); ctx.fill();
            if (lit > 0.05) glow(ctx, cx, cy, rr * 1.6, '#ffa040', 0.35 * lit * (0.8 + 0.2 * Math.sin(t * 5 + cx)));
            if (ring > 0.05) { ctx.strokeStyle = col('#fff0c0', 0.7 * ring); ctx.lineWidth = 5; ellipse(ctx, cx, cy, rr * 1.1, rr * 1.1); ctx.stroke(); }
        }
        // the cure wave front (a soft ring of light)
        if (wave > 0 && wave < 1) { const front = wave * maxR; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = col('#ffd890', 0.25); ctx.lineWidth = 90; ellipse(ctx, srcX, srcY, front, front); ctx.stroke(); ctx.restore(); }
    });
    if (dark > 0.3) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = col('#060818', 0.25 * dark); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    ttMedSpecks(ctx, t, 30, mix('#a8b8ff', '#ffd8a0', wave), 0.25, 17, 3, 12);
}

// ============================================================================ THE BODY CONSUMING ITSELF
// o.u 0..1 (wasting progress); o.rebuild reverses it (the recovery)
function ltWasteM(ctx, t, cam, o = {}) {
    const u = o.u ?? 0.5, cool = o.cool ?? 0.6;
    layer(ctx, cam, 0.4, () => { ctx.fillStyle = lg(ctx, 0, -400, 0, 2300, [[0, col(mix('#3a2a1a', '#2a2a3a', cool))], [0.5, col(mix('#2a1418', '#1a1424', cool))], [1, '#08060c']]); ctx.fillRect(-700, -700, 2500, 3300); ltBokeh(ctx, t, 16, '#ffd890', 0.06, 3, 40, 120, 8); });
    // FAT (upper half): a cluster of big yellow fat cells deflating; their droplets drift away (burned for fuel)
    layer(ctx, cam, 0.9, () => {
        const r = rngFrom(101);
        for (let k = 0; k < 11; k++) { const cx = 140 + (k % 4) * 260 + (r() - 0.5) * 60 + (Math.floor(k / 4) % 2) * 120, cy = 220 + Math.floor(k / 4) * 260 + (r() - 0.5) * 50, rr0 = 120 + r() * 30, rr = rr0 * (1 - 0.55 * clamp(u * 1.3 - r() * 0.3));
            ctx.fillStyle = rg(ctx, cx - rr * 0.3, cy - rr * 0.35, 4, rr * 1.1, [[0, '#fff2c0'], [0.55, col(mix('#f0c050', '#c8a060', cool * 0.5))], [1, col(mix('#a07020', '#6a5030', cool * 0.5))]]); ellipse(ctx, cx, cy, rr, rr * 0.92); ctx.fill();
            ctx.strokeStyle = 'rgba(255,240,200,0.6)'; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ellipse(ctx, cx - rr * 0.4, cy - rr * 0.45, rr * 0.25, rr * 0.12, -0.6); ctx.fill();
            ctx.fillStyle = 'rgba(120,80,40,0.7)'; ellipse(ctx, cx + rr * 0.72, cy + rr * 0.3, 12, 9); ctx.fill();   // the squeezed nucleus at the rim
            if (u > 0.05) for (let n = 0; n < 4; n++) { const ph = (t * 0.4 + n / 4 + k * 0.13) % 1, an = r() * TAU; ctx.fillStyle = `rgba(255,220,120,${0.85 * Math.sin(ph * Math.PI) * clamp(u * 2)})`; ellipse(ctx, cx + Math.cos(an) * (rr + ph * 160), cy + Math.sin(an) * (rr + ph * 160) - ph * 60, 9 * (1 - ph * 0.5), 9 * (1 - ph * 0.5)); ctx.fill(); }
        }
    });
    // MUSCLE (lower half): striated fibres in a bundle, thinning and fraying, with protein particles leaving
    layer(ctx, cam, 1, () => {
        const r = rngFrom(111), n = 7;
        for (let k = 0; k < n; k++) { const y0 = 1040 + k * 126, w = 124 * (1 - 0.45 * clamp(u * 1.2 - k * 0.04)), torn = clamp(u * 1.2 - 0.35) * 0.6;
            ctx.save(); ctx.beginPath(); ctx.roundRect(-80, y0 - w / 2, 1240, w, w / 2); ctx.clip();
            ctx.fillStyle = lg(ctx, 0, y0 - w / 2, 0, y0 + w / 2, [[0, col(mix('#e0606a', '#a86a8a', cool))], [0.5, col(mix('#a02a3a', '#6a3a5a', cool))], [1, col(mix('#4a0a18', '#2a1430', cool))]]); ctx.fillRect(-80, y0 - w / 2, 1240, w);
            ctx.strokeStyle = 'rgba(40,0,10,0.45)'; ctx.lineWidth = 5; for (let x = -80 + (k * 7) % 22; x < 1160; x += 22) { ctx.beginPath(); ctx.moveTo(x, y0 - w / 2); ctx.lineTo(x + 6, y0 + w / 2); ctx.stroke(); }   // striations
            ctx.fillStyle = 'rgba(255,200,200,0.25)'; ctx.fillRect(-80, y0 - w / 2 + 6, 1240, 6);
            ctx.restore();
            if (torn > 0) { ctx.strokeStyle = col(mix('#e06a7a', '#a87a9a', cool), 0.8); ctx.lineWidth = 4; for (let f = 0; f < 5; f++) { const fx = 100 + r() * 900; ctx.beginPath(); ctx.moveTo(fx, y0 - w / 2); ctx.quadraticCurveTo(fx + 20, y0 - w / 2 - 30 * torn, fx + 40 + r() * 30, y0 - w / 2 - 60 * torn); ctx.stroke(); } }
            if (u > 0.05) for (let m = 0; m < 6; m++) { const ph = (t * 0.35 + m / 6 + k * 0.17) % 1, px = (r() * 1100 + ph * 60); ctx.fillStyle = `rgba(255,150,160,${0.8 * Math.sin(ph * Math.PI) * clamp(u * 2)})`; ellipse(ctx, px, y0 - w / 2 - ph * 90, 6, 6); ctx.fill(); }
        }
    });
    ttMedSpecks(ctx, t, 40, '#ffd8b0', 0.2, 19, 3, 14);
}
