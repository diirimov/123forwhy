// HYDROPHOBIA V3 — medical visuals lifted from film_v2/src/hp2_shots_b.js (virion, axon tunnel, neuron, network)
'use strict';
// ---------------------------------------------------------------- medical visuals: organic, lit from inside
const VIR = { body: '#d83a2a', hi: '#ff9a7a', ink: '#3a0808' };
// one rabies virion: a bullet (one rounded end, one flat), spiky glycoprotein fringe, inner coil
function hpVirion(ctx, x, y, s, a, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
    if (o.glow !== false) glow(ctx, 0, 0, 90, '#ff4030', 0.35);
    const body = () => { ctx.beginPath(); ctx.moveTo(-40, -16); ctx.lineTo(18, -16); ctx.arc(18, 0, 16, -Math.PI / 2, Math.PI / 2); ctx.lineTo(-40, 16); ctx.closePath(); };
    ctx.strokeStyle = VIR.hi; ctx.lineWidth = 2; for (let i = 0; i < 16; i++) { const u = i / 15, px = lerp(-38, 30, u), sd = i % 2 ? 1 : -1; const py = sd * (px > 18 ? Math.sqrt(Math.max(0, 256 - (px - 18) ** 2)) : 16); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (px > 18 ? (px - 18) * 0.4 : 0), py + sd * 7); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, 6, -6, 2, 40, [[0, VIR.hi], [0.6, VIR.body], [1, '#7a1010']]); body(); ctx.fill(); ctx.strokeStyle = VIR.ink; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,200,0.5)'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let i = 0; i <= 30; i++) { const px = lerp(-34, 22, i / 30), py = Math.sin(i * 1.6 + t * 4) * 9; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    ctx.restore();
}
// the axon tunnel: we fly inside a nerve fibre toward the brain. Myelin sheath segments (rings) rush past on the kicks,
// nodes of Ranvier flash on the melody, fibrils stream along the walls, virions ride the current inward
function hpNerveTunnel(ctx, t, o = {}) {
    const cx = W / 2 + (o.vx || 0), cy = H * 0.42 + (o.vy || 0), speed = o.speed ?? 1, inf = o.inf ?? 0.5;
    ctx.fillStyle = rg(ctx, cx, cy, 10, 1300, [[0, '#ffe0b0'], [0.08, '#e07040'], [0.35, '#6a1a20'], [1, '#12040a']]); ctx.fillRect(0, 0, W, H);
    // travel: distance advances smoothly with a push on every kick
    const kicks = evsIn('kick', 0, t + 0.01), push = kicks.reduce((a, e) => a + clamp((t - e.t) / 0.18), 0);
    const z = (t * 0.6 + push * 0.5) * speed;
    // fibrils (spiral lines converging on the centre)
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + z * 0.15; ctx.strokeStyle = `rgba(255,${150 + (i % 3) * 30},120,0.12)`; ctx.lineWidth = 2 + (i % 4); ctx.beginPath();
        for (let k = 0; k <= 20; k++) { const d = Math.pow(k / 20, 2.2), r = 30 + d * 1400, aa = a + d * 0.8; k ? ctx.lineTo(cx + Math.cos(aa) * r, cy + Math.sin(aa) * r * 1.1) : ctx.moveTo(cx + Math.cos(aa) * r, cy + Math.sin(aa) * r * 1.1); } ctx.stroke(); }
    ctx.restore();
    // myelin rings: depth-sorted far to near
    const melodyK = pulses(evsIn('melody', t - 1, t + 0.02).map(e => e.t), t, 0.15);
    for (let i = 12; i >= 0; i--) {
        const d = (i - (z % 1)) / 12, r = 40 / Math.max(0.035, d) * 0.9; if (r > 2600) continue;
        const a = clamp(1.2 - d) * 0.8, node = ((Math.floor(z) - i) % 3 === 0);
        ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 1.1);
        ctx.strokeStyle = `rgba(255,${node ? 230 : 190},${node ? 180 : 140},${a * (node ? 0.5 + 0.5 * melodyK : 0.35)})`; ctx.lineWidth = r * (node ? 0.05 : 0.16);
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        ctx.strokeStyle = `rgba(40,6,10,${a * 0.6})`; ctx.lineWidth = r * 0.02; ctx.beginPath(); ctx.arc(0, 0, r * 1.09, 0, TAU); ctx.stroke();
        ctx.restore();
        if (node && melodyK > 0.05) glow(ctx, cx, cy, r * 1.3, '#ffe0a0', 0.12 * melodyK * a);
    }
    // particles streaming past (the current), and the virions riding inward
    const r1 = rngFrom(5);
    for (let i = 0; i < 90; i++) { const a = r1() * TAU, ph = (r1() + z * (0.3 + r1() * 0.3)) % 1, d = 1 - ph, r = 30 / Math.max(0.03, d) * (0.5 + r1() * 0.4);
        if (r > 1500) continue; glow(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.1, 6 + 30 * (1 - d), '#ffd0a0', 0.5 * (1 - d)); }
    const r2 = rngFrom(9), nv = Math.round(14 * inf);
    for (let i = 0; i < nv; i++) { const a = r2() * TAU, ph = (r2() + z * 0.18) % 1, d = 1 - ph, r = 26 / Math.max(0.05, d) * (0.4 + r2() * 0.35);
        if (r > 1300) continue; hpVirion(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.1, 0.25 / Math.max(0.12, d) * 0.6, a + Math.PI, t + i, { glow: d < 0.6 }); }
}
// a neuron: soma with branching dendrites and an axon; infected k 0..1 turns it red and swells it
function hpNeuron(ctx, x, y, s, seed, t, k = 0) {
    const r = rngFrom(seed), cA = col(mix('#ffd0a0', '#ff3020', k)), cB = col(mix('#a05a40', '#8a1010', k));
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = cB; ctx.lineCap = 'round';
    const br = (x0, y0, a, len, w, d) => { const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + Math.sin(a) * 10, (y0 + y1) / 2, x1, y1); ctx.stroke(); if (d < 3) { br(x1, y1, a - 0.5 - r() * 0.3, len * 0.65, w * 0.6, d + 1); br(x1, y1, a + 0.4 + r() * 0.3, len * 0.65, w * 0.6, d + 1); } };
    for (let i = 0; i < 6; i++) br(0, 0, i / 6 * TAU + r(), 70 + r() * 40, 10, 0);
    glow(ctx, 0, 0, 140, k > 0.3 ? '#ff3020' : '#ffb070', 0.3 + 0.4 * k);
    ctx.fillStyle = rg(ctx, -8, -8, 2, 40 + 10 * k, [[0, '#fff0d8'], [0.5, cA], [1, cB]]); ellipse(ctx, 0, 0, 36 + 8 * k, 32 + 8 * k); ctx.fill();
    ctx.strokeStyle = '#2a0808'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = col(mix('#7a3a2a', '#3a0808', k)); ellipse(ctx, 2, 2, 12, 11); ctx.fill();
    ctx.restore();
}
// the network: nodes on a jittered grid, edges between near neighbours; the infection front spreads from (ix, iy)
function hpBrainNet(ctx, t, front, o = {}) {
    const r = rngFrom(o.seed || 12), nodes = [];
    for (let j = 0; j < 15; j++) for (let i = 0; i < 10; i++) nodes.push([-680 + i * 190 + (r() - 0.5) * 120 + (j % 2) * 90, -500 + j * 210 + (r() - 0.5) * 120, Math.floor(r() * 999)]);
    const ox = o.ix ?? 540, oy = o.iy ?? 1700;
    ctx.fillStyle = rg(ctx, W / 2, H / 2, 50, 1800, [[0, '#3a0c18'], [1, '#08020a']]); ctx.fillRect(-1500, -1500, W + 3000, H + 3000);
    // signals along edges: pulses travel on the kicks
    const kp = (t / BEAT) % 1;
    for (const a of nodes) for (const b of nodes) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < 10 || d > 260 || a[0] > b[0]) continue;
        const ka = clamp((front - Math.hypot(a[0] - ox, a[1] - oy)) / 200), kb = clamp((front - Math.hypot(b[0] - ox, b[1] - oy)) / 200), k = (ka + kb) / 2;
        ctx.strokeStyle = col(mix('#a0603a', '#ff2a1a', k), 0.35 + 0.4 * k); ctx.lineWidth = 3 + 3 * k; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + 20, (a[1] + b[1]) / 2 - 20, b[0], b[1]); ctx.stroke();
        glow(ctx, lerp(a[0], b[0], kp), lerp(a[1], b[1], kp), 22, k > 0.5 ? '#ff4030' : '#ffd0a0', 0.5); }
    for (const [x, y, sd] of nodes) { const k = clamp((front - Math.hypot(x - ox, y - oy)) / 200); hpNeuron(ctx, x, y, 0.85, sd, t, k);
        if (k > 0.2) for (let v = 0; v < 2; v++) { const a = t * 1.5 + sd + v * 3; hpVirion(ctx, x + Math.cos(a) * 60, y + Math.sin(a) * 50, 0.35, a + 1.6, t, { glow: false }); } }
}

// ---------------------------------------------------------------- V3: the glass body and its glowing nervous system
// Front view, head centre at the origin, figure units (feet at about y 1260). Translucent silhouette with a cool
// rim, the nervous system in pale light (brain, spinal cord, plexus to the arms, sciatic nerves to the legs), and
// the infection: a red front climbing from the bitten right calf up the leg nerve and the cord to the brain.
const GB_NERVES = (() => {
    const N = [[[0, 92], [0, 700]]];
    for (const sd of [-1, 1]) {
        N.push([[0, 200], [sd * 110, 230], [sd * 175, 300], [sd * 196, 450], [sd * 206, 610]]);          // arm
        N.push([[sd * 196, 450], [sd * 170, 560], [sd * 180, 620]]);
        N.push([[0, 700], [sd * 60, 760], [sd * 92, 950], [sd * 100, 1120], [sd * 92, 1240]]);           // leg (sciatic)
        N.push([[sd * 92, 950], [sd * 70, 1080], [sd * 66, 1200]]);
        for (let k = 0; k < 6; k++) N.push([[0, 300 + k * 60], [sd * 60, 290 + k * 62], [sd * 120, 300 + k * 66]]);   // intercostal
    }
    return N;
})();
const GB_PATH = [[100, 1150], [96, 1050], [92, 950], [76, 850], [60, 760], [0, 700], [0, 560], [0, 420], [0, 280], [0, 150], [0, 92], [0, 20], [0, -30]];
function gbPoly(ctx, P) { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length - 1; i++) { const mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2; ctx.quadraticCurveTo(P[i][0], P[i][1], mx, my); } ctx.lineTo(P[P.length - 1][0], P[P.length - 1][1]); }
function hpGlassBody(ctx, cx, top, s, t, prog) {
    // the silhouette, drawn opaque into its own canvas, then laid down translucent with a glowing rim
    const g = pooled('gbody', W, H), x = g.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    const tf = ctx.getTransform(); x.setTransform(tf); x.translate(cx, top); x.scale(s, s);
    x.fillStyle = '#ffffff'; x.lineCap = 'round';
    x.beginPath(); x.ellipse(0, 0, 76, 96, 0, 0, TAU); x.fill(); tube(x, 0, 80, 0, 170, 30, 34); x.fill();
    x.beginPath(); x.moveTo(-40, 150); x.quadraticCurveTo(-150, 160, -170, 220); x.quadraticCurveTo(-150, 420, -112, 520); x.quadraticCurveTo(-140, 620, -132, 700); x.lineTo(132, 700); x.quadraticCurveTo(140, 620, 112, 520); x.quadraticCurveTo(150, 420, 170, 220); x.quadraticCurveTo(150, 160, 40, 150); x.closePath(); x.fill();
    for (const sd of [-1, 1]) { tube(x, sd * 168, 230, sd * 200, 440, 36, 30); x.fill(); tube(x, sd * 200, 440, sd * 210, 610, 30, 22); x.fill(); x.beginPath(); x.ellipse(sd * 212, 650, 24, 42, 0, 0, TAU); x.fill();
        tube(x, sd * 70, 690, sd * 92, 960, 66, 44); x.fill(); tube(x, sd * 92, 960, sd * 90, 1220, 44, 30); x.fill(); x.beginPath(); x.ellipse(sd * 100, 1250, 46, 20, 0, 0, TAU); x.fill(); }
    x.globalCompositeOperation = 'source-in'; x.setTransform(1, 0, 0, 1, 0, 0);
    x.fillStyle = lg(x, 0, 0, W, H, [[0, 'rgba(120,190,255,0.30)'], [0.5, 'rgba(60,120,210,0.18)'], [1, 'rgba(30,70,160,0.26)']]); x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.shadowColor = 'rgba(140,210,255,0.9)'; ctx.shadowBlur = 30; ctx.drawImage(g, 0, 0); ctx.shadowBlur = 0; ctx.drawImage(g, 0, 0); ctx.restore();
    ctx.save(); ctx.translate(cx, top); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // skeleton hints: skull, ribs, pelvis (faint)
    ctx.strokeStyle = 'rgba(210,235,255,0.22)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, -8, 60, 74, 0, 0, TAU); ctx.stroke();
    for (let k = 0; k < 6; k++) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 10, 250 + k * 34); ctx.quadraticCurveTo(sd * 120, 230 + k * 36, sd * 104, 290 + k * 38); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-110, 650); ctx.quadraticCurveTo(0, 740, 110, 650); ctx.stroke();
    // the brain, softly lit, gyri
    ctx.fillStyle = rg(ctx, -10, -30, 4, 80, [[0, 'rgba(220,240,255,0.55)'], [1, 'rgba(120,180,240,0.15)']]); ctx.beginPath(); ctx.ellipse(0, -26, 58, 50, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(230,245,255,0.5)'; ctx.lineWidth = 2.5; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(-50 + k * 14, -60 + (k % 2) * 10); ctx.bezierCurveTo(-40 + k * 14, -40, -54 + k * 14, -20, -44 + k * 14, 0); ctx.stroke(); }
    // nerves: pale glow, a signal running down them on the kotekan
    const sig = (t * 1.3) % 1;
    for (const P of GB_NERVES) { ctx.strokeStyle = 'rgba(160,220,255,0.22)'; ctx.lineWidth = 16; gbPoly(ctx, P); ctx.stroke(); ctx.strokeStyle = 'rgba(220,245,255,0.85)'; ctx.lineWidth = 4; gbPoly(ctx, P); ctx.stroke(); }
    for (const P of GB_NERVES.slice(0, 6)) { const i = Math.min(P.length - 2, Math.floor(sig * (P.length - 1))), f = sig * (P.length - 1) - i; ctx.restore(); ctx.save(); ctx.translate(cx, top); ctx.scale(s, s);
        glow(ctx, lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f), 24, '#e8f8ff', 0.6); }
    // the infection: red along the path up to prog (0..1), a hot head with a virion
    const n = GB_PATH.length - 1, pr = clamp(prog) * n, i0 = Math.min(n - 1, Math.floor(pr)), f = pr - i0;
    const pts = GB_PATH.slice(0, i0 + 1).concat([[lerp(GB_PATH[i0][0], GB_PATH[i0 + 1][0], f), lerp(GB_PATH[i0][1], GB_PATH[i0 + 1][1], f)]]);
    for (const [lw, cl] of [[46, 'rgba(255,40,30,0.16)'], [18, 'rgba(255,60,40,0.75)'], [6, 'rgba(255,225,205,1)']]) { ctx.strokeStyle = cl; ctx.lineWidth = lw; gbPoly(ctx, pts); ctx.stroke(); }
    const hd = pts[pts.length - 1]; glow(ctx, hd[0], hd[1], 120, '#ff3020', 0.85); hpVirion(ctx, hd[0], hd[1], 0.9, -Math.PI / 2, t, { glow: false });
    glow(ctx, GB_PATH[0][0], GB_PATH[0][1], 80, '#ff3020', 0.5 + 0.3 * Math.sin(t * 8));
    if (prog >= 0.98) { glow(ctx, 0, -26, 160, '#ff2a1a', 0.7); ctx.fillStyle = 'rgba(255,50,40,0.45)'; ctx.beginPath(); ctx.ellipse(0, -26, 58, 50, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// a side-view brain outline (frontal lobe left, cerebellum and stem lower right), in its own unit frame
function hpBrainShape(ctx) {
    ctx.beginPath(); ctx.moveTo(-330, 40); ctx.bezierCurveTo(-370, -210, -150, -310, 20, -300); ctx.bezierCurveTo(230, -300, 370, -170, 340, 30);
    ctx.bezierCurveTo(330, 120, 290, 160, 250, 170); ctx.bezierCurveTo(250, 250, 120, 260, 90, 200); ctx.lineTo(90, 380); ctx.lineTo(40, 380); ctx.lineTo(40, 170);
    ctx.bezierCurveTo(-40, 180, -120, 170, -200, 160); ctx.bezierCurveTo(-300, 150, -320, 110, -330, 40); ctx.closePath();
}
