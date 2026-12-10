// sets: locations and props for THE ENGLISH SWEAT (London 1528)
'use strict';
const C = require('./core');
const K = require('./ink');
const E = require('./env');
const PT = require('./portrait');
const { clamp, lerp, TAU, noise, hash, rng, W, H } = C;
const { PAL, INK } = K;
const soft = PT.soft;

// ---------------------------------------------------------------- London skyline with Old St Paul's (spire until 1561)
function london(g, x0, y, w, mood, o = {}) {
  const col = o.col || (mood === 'night' ? '#3a4566' : mood === 'dusk' || mood === 'sunset' ? '#6b3f52' : '#d6c8ae');
  const ink = o.ink || (mood === 'night' ? '#202a44' : mood === 'dusk' || mood === 'sunset' ? '#3a2234' : '#a3957c');
  const r = rng(o.seed || 5);
  const P = [[x0, y]]; let x = x0;
  while (x < x0 + w) { const bw = 40 + r() * 80, bh = 50 + r() * 90; P.push([x, y - bh * .55]); P.push([x + bw / 2, y - bh]); P.push([x + bw, y - bh * .55]); x += bw; }
  P.push([x0 + w, y]);
  K.shape(g, P, { fill: col, lw: 3, ink, smooth: false });
  const sh = (pts) => K.shape(g, pts, { fill: col, lw: 3, ink, smooth: false });
  // Old St Paul's: long Gothic nave with buttresses, crossing tower, very tall spire
  const cx = x0 + w * (o.pauls ?? .5), s = o.ps || 1;
  sh([[cx - 330 * s, y], [cx - 330 * s, y - 120 * s], [cx + 300 * s, y - 120 * s], [cx + 300 * s, y]]);
  sh([[cx - 345 * s, y - 115 * s], [cx - 20 * s, y - 175 * s], [cx + 315 * s, y - 115 * s]]);
  for (let i = 0; i < 9; i++) { const bx = cx - 310 * s + i * 72 * s; sh([[bx, y], [bx, y - 130 * s], [bx + 12 * s, y - 145 * s], [bx + 22 * s, y - 130 * s], [bx + 22 * s, y]]); }
  for (let i = 0; i < 8; i++) { const wx = cx - 280 * s + i * 72 * s; K.shape(g, [[wx, y - 30 * s], [wx, y - 85 * s], [wx + 14 * s, y - 100 * s], [wx + 28 * s, y - 85 * s], [wx + 28 * s, y - 30 * s]], { fill: mood === 'night' ? '#f3c070' : ink, lw: 0, smooth: false, alpha: .5 }); }
  sh([[cx - 60 * s, y - 120 * s], [cx - 60 * s, y - 300 * s], [cx + 60 * s, y - 300 * s], [cx + 60 * s, y - 120 * s]]);
  for (const sd of [-1, 1]) sh([[cx + sd * 60 * s, y - 300 * s], [cx + sd * 60 * s, y - 330 * s], [cx + sd * 48 * s, y - 330 * s], [cx + sd * 48 * s, y - 300 * s]]);
  sh([[cx - 50 * s, y - 300 * s], [cx, y - (o.spire ?? 720) * s], [cx + 50 * s, y - 300 * s]]);
  K.line(g, [[cx, y - (o.spire ?? 720) * s], [cx, y - ((o.spire ?? 720) + 40) * s]], 3, ink, 1, false);
  K.line(g, [[cx - 12 * s, y - ((o.spire ?? 720) + 26) * s], [cx + 12 * s, y - ((o.spire ?? 720) + 26) * s]], 3, ink, 1, false);
  // two parish spires
  for (const [px, ph] of [[x0 + w * .12, 240], [x0 + w * .86, 210]]) { sh([[px - 26, y], [px - 26, y - ph * .6], [px + 26, y - ph * .6], [px + 26, y]]); sh([[px - 30, y - ph * .6], [px, y - ph], [px + 30, y - ph * .6]]); }
  return { spire: [cx, y - (o.spire ?? 720) * s] };
}

// ---------------------------------------------------------------- interiors: Tudor linenfold panelling
function panelling(g, x0, y0, x1, y1, o = {}) {
  const wood = o.wood || '#6b4428', dark = K.shade(wood, -.3), lite = K.shade(wood, .15);
  g.fillStyle = wood; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const pw = o.pw || 150, ph = o.ph || 230;
  for (let y = y0 + 20; y < y1 - 20; y += ph + 24) for (let x = x0 + 20; x < x1 - 20; x += pw + 24) {
    K.shape(g, [[x, y], [x + pw, y], [x + pw, y + ph], [x, y + ph]], { fill: dark, lw: o.lw ?? 4, smooth: false, inner: g2 => {
      // linenfold: vertical folds with scrolled ends
      for (let k = 0; k < 5; k++) { const fx = x + 18 + k * (pw - 36) / 4; g2.fillStyle = k % 2 ? lite : K.shade(wood, .05); g2.fillRect(fx - 9, y + 30, 18, ph - 60); g2.strokeStyle = K.rgba(INK, .5); g2.lineWidth = 2.5; g2.strokeRect(fx - 9, y + 30, 18, ph - 60);
        g2.beginPath(); g2.arc(fx, y + 30, 9, Math.PI, 0); g2.arc(fx, y + ph - 30, 9, 0, Math.PI); g2.stroke(); }
    } });
  }
}

// ---------------------------------------------------------------- mirrors
// Tudor steel mirror: oval, carved gilt frame. fn(g2) draws the reflection inside (clipped). o: {cx, cy, rx, ry, t, tint}
function tudorMirror(g, o, fn) {
  const { cx, cy, rx, ry } = o;
  g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.clip();
  g.fillStyle = '#2a2420'; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  fn(g);
  // polished-steel tint: cool sheen streak, warm tarnish at the rim, faint scratches
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = o.tint || '#d9d2c4'; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2); g.restore();
  const sheen = g.createLinearGradient(cx - rx, cy - ry, cx + rx * .4, cy + ry * .3);
  sheen.addColorStop(0, 'rgba(255,255,255,0)'); sheen.addColorStop(.42, 'rgba(255,252,240,.0)'); sheen.addColorStop(.5, 'rgba(255,252,240,.13)'); sheen.addColorStop(.58, 'rgba(255,252,240,0)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = sheen; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  const rim = g.createRadialGradient(cx, cy, Math.min(rx, ry) * .7, cx, cy, Math.max(rx, ry) * 1.02);
  rim.addColorStop(0, 'rgba(90,60,30,0)'); rim.addColorStop(1, 'rgba(70,45,20,.55)'); g.fillStyle = rim; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  g.strokeStyle = 'rgba(255,250,235,.12)'; g.lineWidth = 2;
  for (let i = 0; i < 14; i++) { const a = hash(i * 3.7) * TAU, d = hash(i * 1.3) * rx * .8; g.beginPath(); g.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 1.3); g.lineTo(cx + Math.cos(a) * d + 60 * hash(i), cy + Math.sin(a) * d * 1.3 + 20); g.stroke(); }
  g.restore();
  // frame: gilt ring with carved beads + cartouche
  const ring = (k, col, lw) => { g.beginPath(); g.ellipse(cx, cy, rx + k, ry + k, 0, 0, TAU); g.lineWidth = lw; g.strokeStyle = col; g.stroke(); };
  ring(34, INK, 78); ring(34, '#8a5f22', 70); ring(22, '#c99a3e', 28); ring(48, '#b0842e', 18); ring(4, INK, 8); ring(68, INK, 6);
  for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; K.ellipse(g, cx + Math.cos(a) * (rx + 34), cy + Math.sin(a) * (ry + 34), 9, 9, { fill: '#e7c46a', lw: 3 }); }
  const sh = g.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry); sh.addColorStop(0, 'rgba(255,240,200,.25)'); sh.addColorStop(1, 'rgba(40,20,5,.35)');
  g.beginPath(); g.ellipse(cx, cy, rx + 70, ry + 70, 0, 0, TAU); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.fillStyle = sh; g.fill('evenodd');
}
// modern bathroom mirror: rectangular, LED edge light. fn draws the reflection
function modernMirror(g, o, fn) {
  const { x, y, w, h } = o;
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, 28); g.clip();
  g.fillStyle = '#c9d2d6'; g.fillRect(x, y, w, h);
  fn(g);
  const sheen = g.createLinearGradient(x, y, x + w, y + h); sheen.addColorStop(0, 'rgba(255,255,255,.08)'); sheen.addColorStop(.45, 'rgba(255,255,255,0)'); sheen.addColorStop(.55, 'rgba(255,255,255,.07)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = sheen; g.fillRect(x, y, w, h);
  if (o.fog) { g.fillStyle = `rgba(235,240,242,${o.fog})`; g.fillRect(x, y, w, h); }
  g.restore();
  g.save(); g.lineWidth = 26; g.strokeStyle = 'rgba(235,245,255,.95)'; g.beginPath(); g.roundRect(x - 6, y - 6, w + 12, h + 12, 32); g.stroke();
  g.lineWidth = 5; g.strokeStyle = '#3a4248'; g.beginPath(); g.roundRect(x - 20, y - 20, w + 40, h + 40, 40); g.stroke(); g.restore();
  E.addLightRect(g, x - 20, y - 20, w + 40, 40, '#eaf4ff', .25);
}

// ---------------------------------------------------------------- props
function apple(g, x, y, r, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.rot || 0);
  const lw = o.lw ?? 4;
  K.shape(g, [[0, -r * .78], [r * .55, -r * .98], [r * 1.02, -r * .45], [r * .95, r * .45], [r * .45, r * .98], [0, r * .85], [-r * .45, r * .98], [-r * .95, r * .45], [-r * 1.02, -r * .45], [-r * .55, -r * .98]], { fill: o.col || '#b3302a', lw, tension: .5,
    inner: g2 => { soft(g2, r * .35, r * .2, r * .9, r * .9, '#5a1010', .55); soft(g2, -r * .4, -r * .4, r * .45, r * .35, '#fff0d8', .7); soft(g2, -r * .1, -r * .1, r * .9, r * .9, '#e0a040', .25); } });
  K.line(g, [[0, -r * .78], [r * .08, -r * 1.25]], lw * 1.1, '#4a2c18', 1, false);
  K.shape(g, [[r * .08, -r * 1.1], [r * .5, -r * 1.35], [r * .62, -r * 1.12], [r * .25, -r * 1.0]], { fill: '#5f8a3a', lw: lw * .8, tension: .6 });
  if (o.bite) K.shape(g, [[r * .7, -r * .3], [r * 1.1, -r * .1], [r * .6, r * .3]], { fill: '#f3e6c0', lw: lw * .7, tension: .5 });
  g.restore();
}
function cup(g, x, y, s, o = {}) {      // pewter cup / wooden beaker; o.tilt radians, o.water 0..1
  g.save(); g.translate(x, y); g.rotate(o.tilt || 0); g.scale(s, s);
  const lw = (o.lw ?? 4) / s;
  K.shape(g, [[-40, -100], [40, -100], [32, 0], [-32, 0]], { fill: o.col || '#9aa0a6', lw, smooth: false, inner: g2 => { soft(g2, 25, -50, 30, 70, '#3a3e44', .5); soft(g2, -18, -60, 10, 50, '#ffffff', .5); } });
  K.ellipse(g, 0, -100, 40, 10, { fill: o.water ? '#6e8ea8' : '#3a3e44', lw });
  K.shape(g, [[-30, 0], [30, 0], [36, 12], [-36, 12]], { fill: K.shade(o.col || '#9aa0a6', -.2), lw, smooth: false });
  g.restore();
}
function waterSplash(g, x, y, age, s = 1, o = {}) {     // droplets flying out of a tipped cup
  if (age < 0 || age > 1.4) return;
  const r = rng(o.seed || 9);
  for (let i = 0; i < 26; i++) {
    const vx = (r() - .2) * 520 * s * (o.dir || 1), vy = -(180 + r() * 360) * s, gr = 1500 * s;
    const px = x + vx * age, py = y + vy * age + .5 * gr * age * age;
    if (py > (o.floor ?? 1e9)) continue;
    const rr = (5 + r() * 10) * s;
    K.shape(g, [[px, py - rr * 1.6], [px + rr, py], [px, py + rr], [px - rr, py]], { fill: 'rgba(170,205,225,.85)', lw: 2, ink: 'rgba(40,60,80,.7)', tension: .6 });
  }
  if (o.floor) { const pw = Math.min(1, age * 2) * 160 * s; K.ellipse(g, x + 120 * s * (o.dir || 1), o.floor, pw, pw * .18, { fill: 'rgba(120,160,190,.55)', lw: 2, ink: 'rgba(40,60,80,.5)' }); }
}
function basketOfApples(g, x, y, s, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); const lw = (o.lw ?? 4) / s;
  const r = rng(o.seed || 3);
  for (let i = 0; i < 9; i++) apple(g, -70 + (i % 4) * 46 + (i > 3 ? 22 : 0) + (i > 7 ? 10 : 0), -60 - (i > 3 ? 30 : 0) - (i > 7 ? 26 : 0), 26, { lw, rot: r() - .5, col: ['#b3302a', '#a33a24', '#c0482a', '#8e2a22'][i % 4] });
  K.shape(g, [[-110, -60], [110, -60], [90, 30], [-90, 30]], { fill: '#a7773e', lw, smooth: false, inner: g2 => { g2.strokeStyle = K.rgba(INK, .4); g2.lineWidth = 3; for (let i = 0; i < 6; i++) { g2.beginPath(); g2.moveTo(-110, -50 + i * 14); g2.lineTo(110, -50 + i * 14); g2.stroke(); } for (let i = -5; i <= 5; i++) { g2.beginPath(); g2.moveTo(i * 20, -60); g2.lineTo(i * 17, 30); g2.stroke(); } } });
  g.restore();
}
function banner(g, x, y, w, h, t, o = {}) {    // hanging guild banner, sways
  const sw = Math.sin(t * 1.6 + (o.ph || 0)) * 10 + (o.kick || 0) * 8;
  K.line(g, [[x - 10, y], [x + w + 10, y]], 8, '#3a2418', 1, false);
  const P = [[x, y], [x + w, y], [x + w + sw, y + h * .85], [x + w / 2 + sw * 1.2, y + h], [x + sw, y + h * .85]];
  K.shape(g, P, { fill: o.col || '#9a2a25', lw: o.lw ?? 4, smooth: false, inner: g2 => {
    g2.strokeStyle = o.trim || '#d6a845'; g2.lineWidth = 4; g2.beginPath(); K.poly(g2, P.map(([px, py]) => [lerp(px, x + w / 2 + sw * .6, .14), lerp(py, y + h / 2, .14)])); g2.stroke();
    if (o.emblem === 'rose') tudorRose(g2, x + w / 2 + sw * .6, y + h * .45, w * .26);
    if (o.emblem === 'apple') apple(g2, x + w / 2 + sw * .6, y + h * .45, w * .18, { lw: 3 });
    if (o.emblem === 'key') { K.line(g2, [[x + w / 2 + sw * .6, y + h * .25], [x + w / 2 + sw * .6, y + h * .65]], 8, '#d6a845', 1, false); K.ellipse(g2, x + w / 2 + sw * .6, y + h * .22, 16, 16, { fill: null, lw: 6, ink: '#d6a845' }); }
  } });
}
function tudorRose(g, x, y, r, lw = 3) {
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; K.ellipse(g, x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .5, r * .5, { fill: '#b8302a', lw }); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2 + .6; K.ellipse(g, x + Math.cos(a) * r * .3, y + Math.sin(a) * r * .3, r * .3, r * .3, { fill: '#f3ead6', lw }); }
  K.ellipse(g, x, y, r * .18, r * .18, { fill: '#e2b34a', lw });
}

// ---------------------------------------------------------------- horse (side view) + cart. ph: gait phase 0..1, dir +1 faces right
function horse(g, x, y, s, ph, o = {}) {
  g.save(); g.translate(x, y); g.scale(s * (o.dir || 1), s);
  const lw = (o.lw ?? 4) / s, col = o.col || '#7a5236', dark = K.shade(col, -.35), mane = o.mane || '#2a1a12';
  const gal = o.gallop ? 1 : 0;
  const bob = Math.sin(ph * TAU * 2) * (6 + gal * 10);
  const leg = (hx, hy, phase, front, far) => {
    const a = Math.sin((ph + phase) * TAU) * (gal ? .75 : .42), lift = Math.max(0, Math.sin((ph + phase) * TAU + 1.2)) * (gal ? 1.1 : .7);
    const kx = hx + Math.sin(a) * 70, ky = hy + Math.cos(a) * 70;
    const fa = a + (front ? -lift : lift) * .9;
    const fx = kx + Math.sin(fa) * 78, fy = ky + Math.cos(fa) * 78;
    const c = far ? dark : col;
    K.shape(g, K.tubePts([[hx, hy], [kx, ky], [fx, fy]], [17, 10, 8]), { fill: c, lw, tension: .3 });
    K.shape(g, [[fx - 12, fy - 4], [fx + 12, fy - 4], [fx + 14, fy + 12], [fx - 12, fy + 12]], { fill: '#2a1a12', lw, smooth: false });
  };
  g.translate(0, bob);
  leg(-110, -175, .5, false, true); leg(95, -170, 0, true, true);
  // tail
  const tw = Math.sin(ph * TAU * 2 + 1) * 14;
  K.shape(g, [[-150, -230], [-200 + tw, -190], [-215 + tw * 1.5, -110], [-190 + tw, -100], [-165, -170]], { fill: mane, lw, tension: .5 });
  // body
  K.shape(g, [[-160, -250], [-60, -275], [60, -270], [140, -250], [165, -200], [130, -160], [40, -150], [-80, -150], [-150, -170], [-170, -210]], { fill: col, lw, tension: .5, inner: g2 => soft(g2, 0, -165, 180, 30, '#2a1408', .35) });
  // neck + head
  const nod = Math.sin(ph * TAU * 2) * .06;
  g.save(); g.translate(130, -250); g.rotate(-nod);
  K.shape(g, [[-20, 10], [10, -60], [50, -120], [90, -140], [120, -120], [115, -95], [70, -70], [55, 20], [20, 30]], { fill: col, lw, tension: .45 });
  K.shape(g, [[70, -140], [110, -150], [160, -110], [168, -88], [150, -76], [110, -90], [80, -95]], { fill: col, lw, tension: .45 });
  K.ellipse(g, 102, -122, 6, 6, { fill: INK, lw: 0 });
  K.shape(g, [[80, -150], [84, -178], [96, -150]], { fill: col, lw, smooth: false });
  K.shape(g, [[-10, 0], [20, -70], [60, -128], [80, -146], [72, -118], [40, -70], [8, 0]], { fill: mane, lw: lw * .8, tension: .4 });
  if (o.bridle !== false) K.line(g, [[100, -100], [150, -100], [160, -84]], lw * .8, '#3a2418', 1);
  g.restore();
  leg(-120, -170, 0, false, false); leg(100, -170, .5, true, false);
  // saddle cloth / rider handled by caller
  if (o.cloth) K.shape(g, [[-70, -270], [50, -270], [60, -200], [-80, -200]], { fill: o.cloth, lw, smooth: false, inner: g2 => { g2.fillStyle = '#d6a845'; g2.fillRect(-80, -212, 150, 8); } });
  g.restore();
}
function cart(g, x, y, s, wheelA, o = {}) {
  g.save(); g.translate(x, y); g.scale(s * (o.dir || 1), s); const lw = (o.lw ?? 4) / s;
  K.shape(g, [[-200, -170], [180, -170], [180, -90], [-200, -90]], { fill: '#8a5a32', lw, smooth: false, inner: g2 => { g2.strokeStyle = K.rgba(INK, .4); g2.lineWidth = 3; for (let i = 1; i < 6; i++) { g2.beginPath(); g2.moveTo(-200 + i * 64, -170); g2.lineTo(-200 + i * 64, -90); g2.stroke(); } } });
  if (o.load) o.load(g);
  K.line(g, [[180, -110], [330, -150]], lw * 2.2, '#5a3a22', 1, false);
  for (const wx of [-120, 100]) {
    g.save(); g.translate(wx, -70); g.rotate(wheelA);
    K.ellipse(g, 0, 0, 70, 70, { fill: null, lw: lw * 3, ink: '#4a2e1a' }); K.ellipse(g, 0, 0, 70, 70, { fill: null, lw });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; K.line(g, [[0, 0], [Math.cos(a) * 66, Math.sin(a) * 66]], lw * 1.2, '#4a2e1a', 1, false); }
    K.ellipse(g, 0, 0, 12, 12, { fill: '#3a2418', lw });
    g.restore();
  }
  g.restore();
}

// ---------------------------------------------------------------- instruments (drawn as props in hands)
function taborProp(beat) {    // pipe in the left hand at the mouth, tabor drum hung from the left arm, stick in the right
  return { z: 80, draw: (g, J, pr, lw) => {
    const hl = pr(J.wrl), hr = pr(J.wrr), hc = pr(J.headC);
    K.line(g, [[hl[0], hl[1] - 4], [hc[0] + 6, hc[1] + 22]], lw * 2.2, '#5a3a22', 1, false);
    const dx = (pr(J.ell)[0] + pr(J.shc)[0]) / 2 - 6, dy = pr(J.ell)[1] + 26;
    K.shape(g, [[dx - 36, dy - 22], [dx + 36, dy - 22], [dx + 36, dy + 22], [dx - 36, dy + 22]], { fill: '#b0402b', lw, smooth: false, inner: g2 => { g2.strokeStyle = '#e8dcbf'; g2.lineWidth = 3; g2.beginPath(); for (let i = 0; i < 6; i++) { g2.moveTo(dx - 36 + i * 14.4, dy - 22); g2.lineTo(dx - 36 + (i + .5) * 14.4, dy + 22); } g2.stroke(); } });
    K.ellipse(g, dx, dy - 22, 36, 8, { fill: '#efe6d2', lw });
    K.line(g, [[hr[0], hr[1]], [hr[0] + (dx - hr[0]) * .9, hr[1] + (dy - 26 - hr[1]) * .9]], lw * 1.4, '#3a2418', 1, false);
  } };
}
function fiddleProp() {
  return { z: 80, draw: (g, J, pr, lw) => {
    const hl = pr(J.wrl), hr = pr(J.wrr), ch = pr(J.neck);
    const bx = ch[0] + 18, by = ch[1] + 26;
    g.save(); g.translate(bx, by); g.rotate(Math.atan2(hl[1] - by, hl[0] - bx));
    const L = Math.hypot(hl[0] - bx, hl[1] - by);
    K.shape(g, [[-10, -24], [40, -26], [60, -16], [62, 16], [40, 26], [-10, 24], [-22, 0]], { fill: '#9a5a2a', lw, tension: .5 });
    K.line(g, [[50, 0], [L, 0]], lw * 1.6, '#3a2418', 1, false);
    g.restore();
    K.line(g, [[hr[0] - 70, hr[1] + 30], [hr[0] + 90, hr[1] - 40]], lw * .9, '#d8c8a0', 1, false);
  } };
}
function appleProp(o = {}) {   // apple held in the right hand
  return { z: o.z ?? 90, draw: (g, J, pr, lw) => { const h = pr(J[o.hand === 'l' ? 'wrl' : 'wrr']); apple(g, h[0] + (o.dx || 0), h[1] + (o.dy ?? 14), o.r || 15, { lw: lw * .9, bite: o.bite }); } };
}
function basketProp(o = {}) {
  return { z: 90, draw: (g, J, pr, lw) => { const h = pr(J.wrl); g.save(); g.translate(h[0], h[1] + 40); K.shape(g, [[-40, -20], [40, -20], [32, 30], [-32, 30]], { fill: '#a7773e', lw, smooth: false }); K.line(g, [[-30, -20], [0, -70], [30, -20]], lw * 1.2, '#7a5226', 1); for (let i = 0; i < 3; i++) apple(g, -20 + i * 20, -24, 11, { lw: lw * .8 }); g.restore(); } };
}

module.exports = { london, panelling, tudorMirror, modernMirror, apple, cup, waterSplash, basketOfApples, banner, tudorRose, horse, cart, taborProp, fiddleProp, appleProp, basketProp, soft };
