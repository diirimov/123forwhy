// Artistic-but-anatomical scientific visualisations: brain (sagittal), heart, gut + vagus, nervous system, molecules.
'use strict';
const C = require('./core');
const FX = require('./fx');
const { W, H, clamp, lerp, rgba, mixc, shade, mulberry, ellipse, spline, glowDot, ease, bez } = C;

// ---------------------------------------------------------------- BRAIN (sagittal, facing right). Local box ~ 1000 x 800, origin centre.
const BRAIN_OUT = [[-430, 40], [-455, -60], [-420, -170], [-330, -265], [-200, -330], [-40, -350], [120, -335], [270, -280], [380, -190], [445, -80], [455, 30], [420, 120], [330, 170], [250, 185], [190, 230], [120, 255], [40, 250], [-30, 225], [-110, 230], [-190, 215], [-280, 190], [-360, 140]];
const CEREBELLUM = [[-360, 150], [-300, 160], [-220, 205], [-180, 270], [-230, 330], [-320, 340], [-390, 300], [-420, 230], [-400, 170]];
const STEM = [[-120, 215], [-60, 225], [-30, 300], [-40, 420], [-90, 430], [-110, 320]];
const CALLOSUM = (() => { const pts = []; for (let i = 0; i <= 20; i++) { const a = Math.PI * (1.05 + i / 20 * 0.95); pts.push([Math.cos(a) * 230 + 10, Math.sin(a) * 120 + 40]); } return pts; })();
const REG = {
  vta: [-70, 200], nacc: [150, 115], pfc: [340, -120], amyg: [80, 175], hippo: [-20, 165], hypo: [70, 140], pit: [85, 205], thal: [-10, 70], insula: [120, 20], stem: [-70, 330],
};
function sulci(seed) {
  const r = mulberry(seed), lines = [];
  for (let k = 0; k < 120; k++) {
    // start near outline, curl inward
    const i = Math.floor(r() * BRAIN_OUT.length), p = BRAIN_OUT[i];
    if (p[1] > 150 && p[0] > -300) continue;
    const cx = 0, cy = -40, dx = cx - p[0], dy = cy - p[1], L = Math.hypot(dx, dy);
    const len = 40 + r() * 110, pts = [];
    for (let s = 0; s <= 10; s++) {
      const u = s / 10, w = Math.sin(u * Math.PI * (2 + r() * 0.3) + k) * 22;
      pts.push([p[0] + dx / L * len * u - dy / L * w, p[1] + dy / L * len * u + dx / L * w]);
    }
    lines.push(pts);
  }
  return lines;
}
const SULCI = sulci(4);

// opts: {t, glow:{region:intensity}, path:[{from,to,prog}], line:'#..', fill alpha, cam zoom handled by caller}
function brain(ctx, x, y, s, o = {}) {
  const t = o.t || 0, base = o.base || '#c9a2ff', rim = o.rim || '#ff9ad5';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // glass body
  ctx.save();
  ctx.beginPath(); spline(ctx, BRAIN_OUT, true, 0.5);
  const g = ctx.createRadialGradient(0, -60, 40, 0, -40, 520);
  g.addColorStop(0, rgba(mixc(base, '#ffffff', 0.15), 0.32)); g.addColorStop(0.7, rgba(base, 0.18)); g.addColorStop(1, rgba(rim, 0.35));
  ctx.fillStyle = g; ctx.fill();
  ctx.shadowColor = rgba(rim, 0.9); ctx.shadowBlur = 40 / s; ctx.strokeStyle = rgba(mixc(rim, '#ffffff', 0.3), 0.9); ctx.lineWidth = 5; ctx.stroke(); ctx.shadowBlur = 0;
  ctx.clip();
  // gyri lines
  ctx.lineCap = 'round';
  SULCI.forEach((pts, i) => {
    const sh = 0.35 + 0.25 * Math.sin(t * 2 + i);
    ctx.strokeStyle = rgba(mixc(base, '#ffffff', 0.4), sh); ctx.lineWidth = 3.2;
    ctx.beginPath(); spline(ctx, pts, false, 0.5); ctx.stroke();
  });
  ctx.restore();
  // cerebellum
  ctx.beginPath(); spline(ctx, CEREBELLUM, true, 0.5); ctx.fillStyle = rgba(base, 0.22); ctx.fill(); ctx.strokeStyle = rgba(rim, 0.8); ctx.lineWidth = 4; ctx.stroke();
  ctx.save(); ctx.beginPath(); spline(ctx, CEREBELLUM, true, 0.5); ctx.clip();
  ctx.strokeStyle = rgba(mixc(base, '#fff', 0.4), 0.45); ctx.lineWidth = 2.5;
  for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.arc(-300, 250, 30 + k * 12, -2.6, 1.2); ctx.stroke(); }
  ctx.restore();
  // brainstem
  ctx.beginPath(); spline(ctx, STEM, true, 0.5); ctx.fillStyle = rgba(base, 0.25); ctx.fill(); ctx.strokeStyle = rgba(rim, 0.8); ctx.lineWidth = 4; ctx.stroke();
  // corpus callosum & thalamus
  ctx.strokeStyle = rgba('#ffffff', 0.35); ctx.lineWidth = 26; ctx.beginPath(); spline(ctx, CALLOSUM, false, 0.5); ctx.stroke();
  ctx.strokeStyle = rgba(base, 0.5); ctx.lineWidth = 14; ctx.stroke();
  ellipse(ctx, REG.thal[0], REG.thal[1], 70, 45); ctx.fillStyle = rgba(base, 0.25); ctx.fill(); ctx.strokeStyle = rgba(rim, 0.5); ctx.lineWidth = 3; ctx.stroke();
  // region glows
  const glow = o.glow || {};
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (const [k, v] of Object.entries(glow)) {
    if (!REG[k] || v <= 0) continue;
    const [gx, gy] = REG[k], col = (o.colors && o.colors[k]) || '#ffc861';
    glowDot(ctx, gx, gy, 90 + 60 * v, col, clamp(v));
    glowDot(ctx, gx, gy, 26, '#ffffff', clamp(v));
  }
  ctx.restore();
  // pathways with travelling pulses
  for (const P of o.paths || []) {
    const a = REG[P.from], b = REG[P.to];
    const c1 = P.c1 || [lerp(a[0], b[0], 0.3), lerp(a[1], b[1], 0.3) - 120], c2 = P.c2 || [lerp(a[0], b[0], 0.7), lerp(a[1], b[1], 0.7) - 90];
    const pts = bez(a, c1, c2, b, 40);
    const vis = clamp(P.vis ?? 1);
    // draw progressively
    const n = Math.max(2, Math.floor(pts.length * vis));
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
    ctx.strokeStyle = rgba(P.col || '#ffc861', 0.35); ctx.lineWidth = 22; ctx.beginPath(); pts.slice(0, n).forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    ctx.strokeStyle = rgba(mixc(P.col || '#ffc861', '#ffffff', 0.5), 0.9); ctx.lineWidth = 6; ctx.stroke();
    for (const ph of P.pulses || []) { // ph in 0..1 position along path
      if (ph < 0 || ph > 1 || ph > vis) continue;
      const q = pts[Math.min(pts.length - 1, Math.floor(ph * (pts.length - 1)))];
      glowDot(ctx, q[0], q[1], 60, P.col || '#ffc861', 0.95); glowDot(ctx, q[0], q[1], 16, '#ffffff', 1);
    }
    ctx.restore();
  }
  ctx.restore();
}
const brainPt = (x, y, s, reg) => [x + REG[reg][0] * s, y + REG[reg][1] * s];

// ---------------------------------------------------------------- neuron (for fly-through backgrounds and bonding)
function neuron(ctx, x, y, s, t, col, a = 1, seed = 1, fire = 0) {
  const r = mulberry(seed);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
  const nd = 6 + Math.floor(r() * 3);
  for (let i = 0; i < nd; i++) {
    let an = i / nd * Math.PI * 2 + r() * 0.5, px = 0, py = 0, w = 12;
    ctx.beginPath(); ctx.moveTo(0, 0);
    const len = 80 + r() * 160;
    for (let k = 0; k < 6; k++) { an += (r() - 0.5) * 0.6 + Math.sin(t + i + k) * 0.03; px += Math.cos(an) * len / 6; py += Math.sin(an) * len / 6; ctx.lineTo(px, py); }
    ctx.strokeStyle = rgba(col, 0.55); ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = rgba(mixc(col, '#fff', 0.5), 0.8); ctx.lineWidth = 2.5; ctx.stroke();
    if (fire > 0) { const u = (fire * 1.3 + i * 0.07) % 1; glowDot(ctx, px * u, py * u, 26, col, (1 - u) * 0.9); }
  }
  glowDot(ctx, 0, 0, 70, col, 0.8); glowDot(ctx, 0, 0, 22, '#ffffff', 0.9);
  ctx.restore();
}
// fly-through field of neurons (camera moving forward); speed / progress in z
function neuronField(ctx, t, prog, cols, n = 26, seed = 8, fireT = 0) {
  const r = mulberry(seed), items = [];
  for (let i = 0; i < n; i++) items.push({ x: (r() - 0.5) * 2400, y: (r() - 0.5) * 3400, z: r(), col: cols[i % cols.length], sd: Math.floor(r() * 999) });
  items.forEach((it) => { it.zz = ((it.z - prog) % 1 + 1) % 1; });
  items.sort((a, b) => b.zz - a.zz);
  for (const it of items) {
    const zc = 0.06 + it.zz * 2.2, sc = 1 / zc;
    const x = W / 2 + it.x * sc * 0.45, y = H / 2 + it.y * sc * 0.45;
    const a = clamp((2.2 - zc) / 0.6) * clamp(zc / 0.15);
    if (x < -600 || x > W + 600 || y < -600 || y > H + 600) continue;
    neuron(ctx, x, y, sc * 0.5, t, it.col, a, it.sd, fireT);
  }
}

// ---------------------------------------------------------------- HEART (anatomical-stylised), centre at origin, ~ 600px tall at s=1
function heart(ctx, x, y, s, o = {}) {
  const t = o.t || 0, beat = o.beat || 0; // beat 0..1 contraction amount
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sq = 1 - 0.09 * beat, st = 1 + 0.05 * beat;
  // glow
  glowDot(ctx, 0, 40, 420 + beat * 80, '#ff3d6e', 0.35 + 0.35 * beat);
  // great vessels (behind)
  ctx.lineCap = 'round';
  const vessel = (pts, w, col, hi) => {
    ctx.strokeStyle = rgba(shade(col, -0.35)); ctx.lineWidth = w + 10; ctx.beginPath(); spline(ctx, pts, false, 0.5); ctx.stroke();
    ctx.strokeStyle = rgba(col); ctx.lineWidth = w; ctx.stroke();
    ctx.strokeStyle = rgba(hi, 0.55); ctx.lineWidth = w * 0.25; ctx.beginPath(); spline(ctx, pts.map(p => [p[0] - w * 0.18, p[1] - w * 0.12]), false, 0.5); ctx.stroke();
  };
  vessel([[-95, -40], [-110, -170], [-108, -300]], 62, '#5a6ad8', '#b8c4ff'); // superior vena cava
  vessel([[10, -70], [0, -200], [-60, -265], [-150, -250], [-200, -190]], 76, '#e03a50', '#ffb0b8'); // aortic arch
  for (const bx of [-40, -85, -125]) vessel([[bx, -250], [bx - 6, -330]], 22, '#e03a50', '#ffb0b8');
  vessel([[60, -50], [75, -170], [140, -215], [210, -205]], 64, '#4a5ad0', '#b0b8ff'); // pulmonary trunk
  ctx.save(); ctx.scale(st, sq); ctx.translate(0, 30 * (1 - sq));
  // atria
  const atr = (cx, cy, rx, ry, col) => { ellipse(ctx, cx, cy, rx, ry); const gg = ctx.createRadialGradient(cx - rx * 0.3, cy - ry * 0.4, 5, cx, cy, rx * 1.2); gg.addColorStop(0, rgba(shade(col, 0.3))); gg.addColorStop(1, rgba(shade(col, -0.3))); ctx.fillStyle = gg; ctx.fill(); ctx.strokeStyle = rgba(shade(col, -0.5)); ctx.lineWidth = 4; ctx.stroke(); };
  atr(-120, -20, 95, 85, '#c84a6a'); atr(130, -40, 80, 70, '#d65468');
  // ventricles body
  const body = [[-170, 20], [-60, -60], [60, -70], [175, -10], [205, 90], [170, 210], [90, 320], [20, 395], [-30, 360], [-120, 250], [-185, 140]];
  ctx.beginPath(); spline(ctx, body, true, 0.5);
  const hg = ctx.createRadialGradient(-50, 40, 20, 10, 120, 360);
  hg.addColorStop(0, '#ff8a9c'); hg.addColorStop(0.45, '#e2455f'); hg.addColorStop(1, '#8a1e3a');
  ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = '#5a1028'; ctx.lineWidth = 5; ctx.stroke();
  ctx.save(); ctx.clip();
  // muscle striation
  ctx.strokeStyle = 'rgba(120,20,50,0.35)'; ctx.lineWidth = 3;
  for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(-200 + k * 36, -60); ctx.quadraticCurveTo(-100 + k * 30, 150, 10 + k * 8, 420); ctx.stroke(); }
  // interventricular groove + coronary arteries
  ctx.strokeStyle = '#f0c040'; ctx.globalAlpha = 0.5; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(40, -60); ctx.bezierCurveTo(70, 80, 60, 220, 20, 390); ctx.stroke(); ctx.globalAlpha = 1;
  const cor = (pts, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); spline(ctx, pts, false, 0.5); ctx.stroke(); };
  cor([[40, -60], [65, 60], [62, 200], [24, 380]], 9, '#ff3a4a'); cor([[38, -60], [60, 60], [58, 200], [20, 380]], 4, '#ffb0b0');
  cor([[62, 80], [120, 130], [150, 220]], 6, '#ff3a4a'); cor([[60, 170], [0, 230], [-60, 260]], 6, '#ff3a4a');
  cor([[-60, -40], [-140, 60], [-150, 180]], 7, '#6a7ae8'); cor([[-140, 80], [-80, 160], [-40, 250]], 5, '#6a7ae8');
  // specular
  const sp = ctx.createRadialGradient(-80, 0, 5, -80, 0, 160); sp.addColorStop(0, 'rgba(255,230,235,0.55)'); sp.addColorStop(1, 'rgba(255,230,235,0)');
  ctx.fillStyle = sp; ctx.fillRect(-300, -150, 400, 400);
  ctx.restore();
  ctx.restore();
  ctx.restore();
}
// ECG trace across width; beats = array of times; t current
function ecg(ctx, x0, y0, w, h, t, beats, window = 2.4, col = '#7fe3ff') {
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const shape = (d) => { // d = time since beat (s)
    if (d < 0) return 0;
    if (d < 0.03) return -0.12 * Math.sin(d / 0.03 * Math.PI);
    if (d < 0.05) return lerp(0, 1, (d - 0.03) / 0.02);
    if (d < 0.07) return lerp(1, -0.35, (d - 0.05) / 0.02);
    if (d < 0.09) return lerp(-0.35, 0, (d - 0.07) / 0.02);
    if (d < 0.28) return 0.22 * Math.sin((d - 0.12) / 0.16 * Math.PI) * (d > 0.12 ? 1 : 0);
    return 0;
  };
  const pts = [];
  for (let i = 0; i <= 240; i++) {
    const tt = t - window + i / 240 * window;
    let v = 0; for (const b of beats) { const d = tt - b; if (d >= 0 && d < 0.4) v += shape(d); }
    pts.push([x0 + i / 240 * w, y0 - v * h]);
  }
  ctx.globalCompositeOperation = 'screen';
  for (const [lw, a] of [[14, 0.18], [6, 0.4], [2.5, 1]]) {
    ctx.strokeStyle = rgba(col, a); ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
  }
  const last = pts[pts.length - 1]; glowDot(ctx, last[0], last[1], 30, col, 1);
  ctx.restore();
}

// ---------------------------------------------------------------- BODY / NERVOUS SYSTEM silhouette (front view), origin = neck, height ~1400 at s=1
const BODY_OUT = [[0, -330], [80, -300], [105, -200], [80, -110], [50, -60], [60, -20], [190, 20], [235, 90], [255, 330], [270, 560], [250, 600], [215, 560], [200, 340], [180, 200], [170, 420], [175, 620], [140, 1100], [40, 1100], [10, 680], [-10, 680], [-40, 1100], [-140, 1100], [-175, 620], [-170, 420], [-180, 200], [-200, 340], [-215, 560], [-250, 600], [-270, 560], [-255, 330], [-235, 90], [-190, 20], [-60, -20], [-50, -60], [-80, -110], [-105, -200], [-80, -300]];
function nervousBody(ctx, x, y, s, o = {}) {
  const t = o.t || 0, act = o.act ?? 1, col = o.col || '#7fe3ff', hot = o.hot || '#ffc861';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // silhouette glass
  ctx.beginPath(); spline(ctx, BODY_OUT, true, 0.45);
  const g = ctx.createLinearGradient(0, -330, 0, 1100); g.addColorStop(0, 'rgba(160,140,255,0.22)'); g.addColorStop(1, 'rgba(255,140,200,0.12)');
  ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = rgba(col, 0.8); ctx.shadowBlur = 30 / s; ctx.strokeStyle = rgba(col, 0.7); ctx.lineWidth = 4; ctx.stroke(); ctx.shadowBlur = 0;
  // brain + spinal cord
  ellipse(ctx, 0, -230, 62, 52); ctx.fillStyle = rgba('#c9a2ff', 0.5); ctx.fill();
  ctx.lineCap = 'round';
  ctx.strokeStyle = rgba(col, 0.9); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, -180); ctx.lineTo(0, 560); ctx.stroke();
  // nerve tree: deterministic branches
  const r = mulberry(21), nerves = [];
  for (let k = 0; k < 15; k++) {
    const y0 = -120 + k * 48, sd = k % 2 ? 1 : -1;
    for (const side of [-1, 1]) {
      const pts = [[0, y0]]; let px = 0, py = y0, an = side * (0.4 + r() * 0.5) + Math.PI / 2 * 0;
      const target = k < 3 ? [side * 230, 420 + k * 60] : (k > 11 ? [side * 100, 1050] : [side * (60 + r() * 140), y0 + 40 + r() * 80]);
      for (let st = 1; st <= 8; st++) { const u = st / 8; pts.push([lerp(0, target[0], u) + Math.sin(u * 6 + k) * 10, lerp(y0, target[1], u)]); }
      nerves.push(pts);
    }
  }
  for (const pts of nerves) { ctx.strokeStyle = rgba(col, 0.45); ctx.lineWidth = 3.5; ctx.beginPath(); spline(ctx, pts, false, 0.5); ctx.stroke(); }
  // organs: heart, lungs hint, adrenal glands, stomach
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  glowDot(ctx, 25, 130, 110, '#ff5d8f', 0.5 + 0.5 * (o.heartBeat || 0));
  for (const sd of [-1, 1]) { ellipse(ctx, sd * 80, 120, 70, 120); ctx.fillStyle = 'rgba(127,227,255,0.08)'; ctx.fill(); }
  for (const sd of [-1, 1]) glowDot(ctx, sd * 60, 330, 50, hot, (o.adrenal || 0) * 0.9);
  ctx.restore();
  // signals travelling down the cord and out
  const sig = o.signal ?? -1;
  if (sig >= 0) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let k = 0; k < nerves.length; k++) {
      const pts = nerves[k], startY = pts[0][1];
      const reach = (sig * 900 - (startY + 180)) / 400; // after the cord pulse passes this level
      if (reach > 0 && reach < 1.3) { const u = clamp(reach); const q = pts[Math.min(pts.length - 1, Math.floor(u * (pts.length - 1)))]; glowDot(ctx, q[0], q[1], 30, hot, 1 - clamp(reach - 1) * 3); }
      if (reach > 0) { ctx.strokeStyle = rgba(hot, 0.55 * clamp(1.6 - reach)); ctx.lineWidth = 4; ctx.beginPath(); spline(ctx, pts.slice(0, Math.max(2, Math.floor(clamp(reach) * pts.length))), false, 0.5); ctx.stroke(); }
    }
    const cy = -180 + sig * 900; if (cy < 600) { glowDot(ctx, 0, cy, 60, hot, 1); glowDot(ctx, 0, cy, 18, '#fff', 1); }
    ctx.restore();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- GUT + VAGUS. Origin at stomach centre.
function gut(ctx, x, y, s, o = {}) {
  const t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // large intestine frame
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const colon = [[-260, 520], [-280, 300], [-250, 160], [-100, 130], [100, 140], [260, 160], [280, 320], [250, 520], [120, 600], [0, 620]];
  ctx.strokeStyle = 'rgba(255,150,190,0.25)'; ctx.lineWidth = 90; ctx.beginPath(); spline(ctx, colon, false, 0.5); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,190,220,0.5)'; ctx.lineWidth = 6; ctx.stroke();
  // haustra bumps
  for (let i = 0; i < 26; i++) { const u = i / 25; }
  // small intestine coils
  ctx.strokeStyle = 'rgba(255,170,200,0.28)'; ctx.lineWidth = 40;
  const coil = []; for (let i = 0; i < 70; i++) { const a = i * 0.55; coil.push([Math.sin(a) * (150 - i * 0.6) + Math.sin(i * 0.21) * 30, 260 + i * 4 + Math.cos(a) * 60]); }
  ctx.beginPath(); spline(ctx, coil, false, 0.5); ctx.stroke(); ctx.strokeStyle = 'rgba(255,210,230,0.45)'; ctx.lineWidth = 4; ctx.stroke();
  // stomach (J-shape)
  const st = [[-20, -260], [40, -250], [90, -170], [170, -90], [200, 20], [150, 90], [40, 110], [-80, 70], [-150, 0], [-120, -60], [-60, -40], [10, -20], [40, -100], [0, -180], [-40, -230]];
  ctx.beginPath(); spline(ctx, st, true, 0.5);
  const sg = ctx.createRadialGradient(40, -20, 20, 40, 0, 260); sg.addColorStop(0, 'rgba(255,190,220,0.6)'); sg.addColorStop(1, 'rgba(220,100,170,0.35)');
  ctx.fillStyle = sg; ctx.fill(); ctx.shadowColor = '#ff9ad5'; ctx.shadowBlur = 30 / s; ctx.strokeStyle = 'rgba(255,200,230,0.9)'; ctx.lineWidth = 6; ctx.stroke(); ctx.shadowBlur = 0;
  // rugae folds
  ctx.save(); ctx.beginPath(); spline(ctx, st, true, 0.5); ctx.clip();
  ctx.strokeStyle = 'rgba(255,230,245,0.4)'; ctx.lineWidth = 3;
  for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(-60 + k * 25, -100 + k * 10); ctx.bezierCurveTo(k * 25, -40 + Math.sin(t * 2 + k) * 6, 60 + k * 15, 0, 120 + k * 8, 40); ctx.stroke(); }
  ctx.restore();
  // enteric nerve mesh glow
  if (o.mesh) {
    const r = mulberry(3);
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let k = 0; k < 40; k++) { const px = (r() - 0.5) * 500, py = -200 + r() * 760; glowDot(ctx, px, py, 22, '#7fe3ff', o.mesh * (0.4 + 0.6 * Math.abs(Math.sin(t * 3 + k)))); }
    ctx.restore();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- molecules
function molecule(ctx, x, y, s, t, col, kind = 'dopa', a = 1) {
  // stylised ball-and-stick ring with side chain (not exact chemistry: a decorative icon)
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.8); ctx.scale(s, s); ctx.globalAlpha = a;
  const ring = []; for (let i = 0; i < 6; i++) ring.push([Math.cos(i / 6 * 6.283) * 22, Math.sin(i / 6 * 6.283) * 22]);
  ctx.strokeStyle = rgba(mixc(col, '#fff', 0.4)); ctx.lineWidth = 4;
  ctx.beginPath(); ring.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.stroke();
  const chain = kind === 'oxy' ? [[22, 0], [48, -12], [70, 4], [94, -8], [116, 6]] : [[22, 0], [46, -10], [68, 4]];
  ctx.beginPath(); chain.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
  for (const p of ring.concat(chain.slice(1))) { glowDot(ctx, p[0], p[1], 16, col, 0.7); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, 6.283); ctx.fill(); }
  ctx.restore();
}

module.exports = { brain, brainPt, REG, neuron, neuronField, heart, ecg, nervousBody, gut, molecule };
