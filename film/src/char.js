// Character rig: Leo & Mia. Pseudo-3D head, expressive eyes, hair with secondary motion,
// clothing, arms with articulated hands, walk cycles. All drawing is procedural vector paint.
'use strict';
const C = require('./core');
const { clamp, lerp, spline, ribbon, rgba, mixc, shade, ellipse, quad, bez, noise1 } = C;


const LEO = {
  name: 'Leo', skin: '#e8b08a', skinShade: '#b8735e', skinLight: '#ffd9bd', blush: '#ff6f7d',
  hair: '#2a1b2e', hairMid: '#3d2a45', hairHi: '#7a6aa8', iris: '#7a4a2a', irisDark: '#3a1e12', irisLight: '#c98a4a',
  brow: '#2f2236', line: '#3a2030', lash: 2.8, browW: 5.2, chinW: 10, jawW: 29, eyeW: 17.5, eyeH: 13.4, lashes: 0,
  top: '#2d3f6e', topShade: '#1c2950', topLight: '#4a62a0', lining: '#f39a4a', shirt: '#f4ebde', shirtShade: '#cdbfae',
  pants: '#3a3550', pantsShade: '#262238', shoe: '#f3eee8', shoeShade: '#c9bfb6', sole: '#d86a4a',
  coatLen: 200, male: true, freckles: false, hairStyle: 'leo',
};
const MIA = {
  name: 'Mia', skin: '#f6cdb2', skinShade: '#d99486', skinLight: '#fff0e3', blush: '#ff7f95',
  hair: '#a8432e', hairMid: '#c75a38', hairHi: '#ffb070', iris: '#4f8a5a', irisDark: '#1f3d2a', irisLight: '#a8d88a',
  brow: '#8a3c28', line: '#4a2430', lash: 3.3, browW: 4.0, chinW: 6.5, jawW: 27, eyeW: 19, eyeH: 15.6, lashes: 3,
  top: '#f27d8e', topShade: '#c4506a', topLight: '#ffb0b8', lining: '#fff3ea', shirt: '#fff6ef', shirtShade: '#e8d6cc',
  pants: '#4b4370', pantsShade: '#322b52', shoe: '#8a4a32', shoeShade: '#5e2e1e', sole: '#3a2018',
  coatLen: 290, male: false, freckles: true, hairStyle: 'mia', clip: '#ffd36a',
};

// default expression / pose
function defExp() {
  return { smile: 0.15, open: 0, blink: 0, eyeX: 0, eyeY: 0, pupil: 1, brow: 0, worry: 0, blush: 0, squint: 0, sweat: 0, teeth: 1 };
}

// ------------------------------------------------------------------ 3D head helpers
function makeProj(yaw, nod) {
  const a = yaw * 0.75, b = nod * 0.35, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  const P = (x, y, z) => {
    const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
    const y2 = y * cb + z1 * sb, z2 = -y * sb + z1 * cb;
    return [x1, y2, z2];
  };
  P.a = a; P.b = b; P.ca = ca; P.sa = sa;
  return P;
}
function headSlices(ch) {
  const out = [];
  for (let y = -60; y <= 54; y += 3) {
    let w, d, c;
    if (y < 8) { const yy = (y + 6) / 53; w = 41 * Math.sqrt(Math.max(0, 1 - yy * yy)); d = 46 * Math.sqrt(Math.max(0, 1 - yy * yy * 0.9)); c = 0; }
    else {
      const u = (y - 8) / 44; const k = Math.pow(clamp(u), 2.4);
      const kk = Math.pow(clamp(u), 2.1); w = 39.6 * (1 - kk) + ch.chinW * kk; if (u > 0.92) w *= 1 - (u - 0.92) * 4;
      d = lerp(46, 22, Math.pow(clamp(u), 1.5)); c = 10 * Math.pow(clamp(u), 1.3);
      if (u > 1) w = 0;
    }
    out.push([y, w, d, c]);
  }
  return out;
}
function faceOutline(ch, P) {
  const sl = headSlices(ch), R = [], L = [];
  for (const [y, w, d, c] of sl) {
    const cx = c * P.sa, hw = Math.sqrt((w * P.ca) ** 2 + (d * P.sa) ** 2) * (w > 0 ? 1 : 0);
    const hw2 = Math.min(hw, w + Math.abs(d * P.sa));
    const yy = y * Math.cos(P.b) + c * Math.sin(P.b);
    R.push([cx + hw2, yy]); L.push([cx - hw2, yy]);
  }
  // chin rounding point
  const last = sl[sl.length - 1];
  const chin = P(0, 53.5, 18);
  const pts = R.filter((p, i) => i % 1 === 0);
  return { pts: pts.concat([[chin[0], chin[1]]]).concat(L.reverse()), R, L };
}

// ------------------------------------------------------------------ eye
function drawEye(ctx, ch, x, y, fx, side, e, px) {
  // side: -1 = screen-left eye, +1 = screen-right eye. fx = horizontal foreshortening
  if (fx < 0.12) return;
  const ew = ch.eyeW * fx, eh = ch.eyeH;
  const open = clamp(1 - e.blink);
  const sq = clamp(e.squint + Math.max(0, e.smile - 0.55) * 0.9);
  ctx.save(); ctx.translate(x, y);
  const xo = side * ew * 0.55, xi = -side * ew * 0.5;
  const tilt = ch.male ? -1.0 : -2.2; // outer corner up a little
  const yo = tilt, yi = 0.6;
  const up = -eh * 0.78 * open, lo = eh * (0.48 - 0.32 * sq) * Math.max(open, 0.25);
  const upperPts = bez([xo, yo], [xo * 0.55, yo + up * 1.15], [xi * 0.6, up * 1.05], [xi, yi], 14);
  if (open < 0.12) {
    // closed: happy arc or flat line
    ctx.lineCap = 'round'; ctx.strokeStyle = ch.line; ctx.lineWidth = ch.lash * 1.0;
    ctx.beginPath();
    const hap = e.smile > 0.4 ? -3.5 : 1.5;
    ctx.moveTo(xo, yo + 1); ctx.quadraticCurveTo(0, hap + 3, xi, yi + 1); ctx.stroke();
    if (ch.lashes) { ctx.lineWidth = 1.4; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(xo * (0.85 - k * 0.25), yo + 2); ctx.lineTo(xo * (0.95 - k * 0.25) + side * 2.5, yo + 5.5); ctx.stroke(); } }
    ctx.restore(); return;
  }
  const lowerPts = bez([xi, yi], [xi * 0.5, lo * 1.25], [xo * 0.6, lo * 1.15], [xo, yo], 14);
  const shape = (c) => { c.beginPath(); c.moveTo(upperPts[0][0], upperPts[0][1]); for (const p of upperPts) c.lineTo(p[0], p[1]); for (const p of lowerPts) c.lineTo(p[0], p[1]); c.closePath(); };
  // sclera
  shape(ctx); ctx.fillStyle = '#fffaf5'; ctx.fill();
  ctx.save(); shape(ctx); ctx.clip();
  // iris
  const r = eh * 0.68 * Math.min(1, 0.55 + 0.45 * fx);
  const gx = e.eyeX * ch.eyeW * 0.22 * Math.min(1, fx + 0.2) + side * 0.0, gy = e.eyeY * eh * 0.18 + eh * 0.02;
  let g = ctx.createRadialGradient(gx, gy + r * 0.25, r * 0.1, gx, gy, r);
  g.addColorStop(0, rgba(ch.irisLight)); g.addColorStop(0.55, rgba(ch.iris)); g.addColorStop(1, rgba(ch.irisDark));
  ellipse(ctx, gx, gy, r * Math.min(1, fx * 1.1 + 0.05), r); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 1.1; ctx.strokeStyle = rgba(ch.irisDark, 0.9); ctx.stroke();
  // iris fibres glint
  ctx.globalAlpha = 0.35; ctx.strokeStyle = rgba(ch.irisLight); ctx.lineWidth = 0.6;
  for (let k = 0; k < 10; k++) { const an = k / 10 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(gx + Math.cos(an) * r * 0.45 * fx, gy + Math.sin(an) * r * 0.45); ctx.lineTo(gx + Math.cos(an) * r * 0.85 * fx, gy + Math.sin(an) * r * 0.85); ctx.stroke(); }
  ctx.globalAlpha = 1;
  // pupil (dilation!)
  const pr = r * 0.42 * e.pupil;
  ellipse(ctx, gx, gy, pr * Math.min(1, fx * 1.1 + 0.05), pr); ctx.fillStyle = '#120a10'; ctx.fill();
  // upper lid shadow
  g = ctx.createLinearGradient(0, up, 0, up + eh * 0.9);
  g.addColorStop(0, rgba(mixc(ch.skinShade, '#40204a', 0.5), 0.55)); g.addColorStop(1, rgba(ch.skinShade, 0));
  ctx.fillStyle = g; ctx.fillRect(-ew, up - 2, ew * 2, eh * 1.2);
  // catchlights
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ellipse(ctx, gx - r * 0.3, gy - r * 0.34, r * 0.32 * fx + 0.6, r * 0.29); ctx.fill();
  ellipse(ctx, gx + r * 0.32, gy + r * 0.3, r * 0.11 * fx + 0.3, r * 0.1); ctx.fill();
  if (e.sparkle) { ctx.globalAlpha = e.sparkle; ellipse(ctx, gx + r * 0.1, gy - r * 0.05, r * 0.13, r * 0.13); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
  // lids / lashes
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = ch.line; ctx.lineWidth = ch.lash;
  ctx.beginPath(); ctx.moveTo(upperPts[0][0], upperPts[0][1]); for (const p of upperPts) ctx.lineTo(p[0], p[1]); ctx.stroke();
  // outer flick
  ctx.beginPath(); ctx.moveTo(xo, yo); ctx.quadraticCurveTo(xo + side * 2.5, yo - 1.0, xo + side * (ch.male ? 3 : 4.8), yo - (ch.male ? 1.5 : 3.6)); ctx.stroke();
  if (ch.lashes) {
    ctx.lineWidth = 1.3;
    for (let k = 0; k < ch.lashes; k++) {
      const p = upperPts[Math.floor(1 + k * 2)];
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + side * 3.2, p[1] - 3.4); ctx.stroke();
    }
  }
  // crease
  ctx.globalAlpha = 0.35; ctx.lineWidth = 1.0;
  ctx.beginPath(); const cp = upperPts.map(p => [p[0] * 0.92, p[1] - 3.2 - 1.2 * sq]); ctx.moveTo(cp[2][0], cp[2][1]); for (let i = 2; i < cp.length - 2; i++) ctx.lineTo(cp[i][0], cp[i][1]); ctx.stroke();
  // lower lid
  ctx.globalAlpha = 0.45; ctx.lineWidth = 1.1;
  ctx.beginPath(); for (let i = 7; i < lowerPts.length; i++) { const p = lowerPts[i]; i === 7 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); } ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawBrow(ctx, ch, x, y, fx, side, e) {
  if (fx < 0.1) return;
  const ew = ch.eyeW * fx, raise = e.brow * 6, w = e.worry * 6;
  const inner = [-side * ew * 0.45, -ch.eyeH * 1.32 - raise - w * 0.9];
  const mid = [side * ew * 0.12, -ch.eyeH * 1.62 - raise * 1.1 - w * 0.2];
  const outer = [side * ew * 0.72, -ch.eyeH * 1.28 - raise * 0.6 + w * 0.45];
  const pts = quad(inner, mid, outer, 10).map(p => [x + p[0], y + p[1]]);
  ctx.fillStyle = ch.brow;
  ribbon(ctx, pts, (u) => ch.browW * (1 - 0.65 * u) * (0.6 + 0.4 * fx) + 0.4, 0);
  ctx.fill();
}

function drawMouth(ctx, ch, x, y, fx, e, tm) {
  const s = e.smile, o = e.open;
  const mw = (ch.male ? 18 : 16) * (0.55 + 0.45 * fx) * (1 + 0.22 * Math.max(0, s));
  ctx.save(); ctx.translate(x, y);
  const cy = -s * 4.5;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const lineC = mixc(ch.line, '#a03050', ch.male ? 0.15 : 0.35);
  if (o < 0.04) {
    ctx.strokeStyle = rgba(lineC); ctx.lineWidth = 2.3;
    ctx.beginPath(); ctx.moveTo(-mw / 2, cy); ctx.quadraticCurveTo(0, s * 4.5 + 0.5, mw / 2, cy); ctx.stroke();
    // corner dimples on big smile
    if (s > 0.5) { ctx.lineWidth = 1.2; ctx.globalAlpha = 0.5; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * mw / 2 - sd * 1, cy - 1.5); ctx.quadraticCurveTo(sd * (mw / 2 + 2.5), cy, sd * mw / 2 + sd * 1, cy + 2.5); ctx.stroke(); } ctx.globalAlpha = 1; }
    // lower lip hint
    ctx.globalAlpha = ch.male ? 0.25 : 0.4; ctx.strokeStyle = rgba(ch.male ? ch.skinShade : '#d9607a'); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-mw * 0.22, s * 3 + 5); ctx.quadraticCurveTo(0, s * 3 + 7, mw * 0.22, s * 3 + 5); ctx.stroke(); ctx.globalAlpha = 1;
  } else {
    const top = -o * 1.5 + s * 1.5, bot = o * 13 + s * 2.5;
    const path = () => {
      ctx.beginPath(); ctx.moveTo(-mw / 2, cy);
      ctx.bezierCurveTo(-mw * 0.25, top - 1, mw * 0.25, top - 1, mw / 2, cy);
      ctx.bezierCurveTo(mw * 0.3, bot + 1, -mw * 0.3, bot + 1, -mw / 2, cy); ctx.closePath();
    };
    path(); ctx.fillStyle = '#5a1a2c'; ctx.fill();
    ctx.save(); path(); ctx.clip();
    if (e.teeth) { ctx.fillStyle = '#fffdf8'; ctx.fillRect(-mw, top - 4, mw * 2, 3.5 + o * 3.2); }
    ellipse(ctx, 0, bot + 1, mw * 0.32, o * 5); ctx.fillStyle = '#e0607a'; ctx.fill();
    ctx.restore();
    path(); ctx.strokeStyle = rgba(lineC); ctx.lineWidth = 2.1; ctx.stroke();
    if (!ch.male) { ctx.globalAlpha = 0.35; ctx.strokeStyle = '#d9607a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-mw * 0.2, bot + 4); ctx.quadraticCurveTo(0, bot + 5.5, mw * 0.2, bot + 4); ctx.stroke(); ctx.globalAlpha = 1; }
  }
  ctx.restore();
}

// ------------------------------------------------------------------ hair
// Hair = (1) dome shell behind the face, (2) cap in front bounded by a 3D hairline,
// (3) layered clumps (fringe / framing strands) with sway, (4) gloss bands.
function domePts(ch, P, t, wind) {
  const leo = ch.hairStyle === 'leo';
  const rx = leo ? 45 : 47, ry = leo ? 58 : 59, rz = leo ? 49 : 50, cy = leo ? -10 : -9;
  const pts = [];
  const N = 40;
  for (let k = 0; k <= N; k++) {
    const u = k / N, th = Math.PI - 0.06 + u * (Math.PI + 0.12); // screen-left -> top -> screen-right
    const sx = Math.cos(th), sy = Math.sin(th);
    const hw = Math.sqrt((rx * P.ca) ** 2 + (rz * P.sa) ** 2);
    let bump = 0;
    if (leo) bump = 1.0 * Math.max(0, Math.sin(k * 1.7 + 0.5)) + (u > 0.25 && u < 0.7 ? 5 * Math.sin((u - 0.25) / 0.45 * Math.PI) : 0);
    else bump = 1.2 * Math.sin(k * 0.9);
    const r = (1 + bump / 60) * (1 - 0.1 * Math.pow(Math.max(0, sy + 0.2), 2));
    const x = sx * hw * r + (leo ? 2 : 0) * P.sa, y = cy + sy * ry * r;
    pts.push([x + Math.sin(t * 1.4 + k * 0.6) * wind * 0.8 * (1 - Math.abs(sx)), y]);
  }
  return pts;
}
function hairlinePts(ch, P) {
  const leo = ch.hairStyle === 'leo', out = [];
  for (let k = 0; k <= 24; k++) {
    const an = 1.62 - k / 24 * 3.24; // right side -> left side around the face
    const s = Math.abs(Math.sin(an));
    let y = (leo ? -36 : -38) + 8 * Math.pow(s, 2) + 36 * Math.pow(Math.max(0, s - 0.72) / 0.28, 1.6);
    if (!leo) y += 4 * Math.pow(s, 2);
    const q = P(Math.sin(an) * 43, y, Math.cos(an) * 45);
    out.push([q[0], q[1], q[2]]);
  }
  return out;
}
function hairGrad(ctx, ch, y0, y1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, rgba(ch.hairMid)); g.addColorStop(0.5, rgba(ch.hair)); g.addColorStop(1, rgba(shade(ch.hair, -0.25)));
  return g;
}
function lock(ctx, pts, w, fill, edge, lw = 1.4) {
  ctx.fillStyle = fill; ribbon(ctx, pts, (v) => w * Math.pow(1 - v, 0.85) * (0.75 + 0.25 * Math.sin(v * Math.PI + 0.6)) + 0.3, 0); ctx.fill();
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); }
}
function drawHairBack(ctx, ch, P, t, wind, sway, long = true) {
  const dome = domePts(ch, P, t, wind);
  if (ch.hairStyle === 'mia' && long) {
    // two sculpted wavy masses (left/right) + soft centre mass behind the neck
    const sw = (v, ph) => (sway * 42 + Math.sin(t * 1.6 + ph) * wind * 14) * Math.pow(v, 1.5);
    const mass = (sd) => {
      const top = P(sd * 30, -50, -10), outer = [], inner = [];
      const len = 175;
      for (let k = 0; k <= 14; k++) {
        const v = k / 14;
        const wave = Math.sin(v * 5.2 + t * 1.2 + (sd > 0 ? 1 : 0)) * 9 * v;
        const ox = sd * (44 + 22 * Math.sin(Math.min(1, v * 1.4) * Math.PI * 0.55) - 6 * v) + wave + sw(v, sd);
        outer.push([top[0] * 0.2 + ox, -40 + v * len]);
        const ix = sd * (22 + 8 * v) + wave * 0.8 + sw(v, sd + 1);
        inner.push([top[0] * 0.2 + ix, -10 + v * (len - 18)]);
      }
      // curled tips
      const tipO = outer[outer.length - 1], tipI = inner[inner.length - 1];
      const pts = [[top[0] * 0.3, -66]].concat(outer, [[(tipO[0] + tipI[0]) / 2 + sd * 6, tipO[1] + 14]], inner.slice().reverse());
      return { pts, outer, inner };
    };
    const g = ctx.createLinearGradient(0, -60, 0, 150);
    g.addColorStop(0, rgba(ch.hairMid)); g.addColorStop(0.5, rgba(ch.hair)); g.addColorStop(1, rgba(shade(ch.hair, -0.3)));
    // centre (behind neck)
    ctx.beginPath(); spline(ctx, [[-40, -30], [40, -30], [34 + sw(0.8, 2), 120], [0, 135], [-34 + sw(0.8, 2), 120]], true, 0.5);
    ctx.fillStyle = rgba(shade(ch.hair, -0.35)); ctx.fill();
    for (const sd of [-1, 1]) {
      const m = mass(sd);
      ctx.beginPath(); spline(ctx, m.pts, true, 0.45); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = ch.line; ctx.lineWidth = 2.2; ctx.stroke();
      // inner strands & gloss following the wave
      ctx.save(); ctx.beginPath(); spline(ctx, m.pts, true, 0.45); ctx.clip();
      for (let j = 1; j < 4; j++) {
        const u = j / 4;
        const line = m.outer.map((p, i) => [lerp(p[0], m.inner[i][0], u), lerp(p[1], m.inner[i][1], u)]);
        ctx.strokeStyle = rgba(shade(ch.hair, -0.4), 0.5); ctx.lineWidth = 1.6; ctx.beginPath(); spline(ctx, line, false, 0.5); ctx.stroke();
      }
      const gl = m.outer.map((p, i) => [lerp(p[0], m.inner[i][0], 0.35), lerp(p[1], m.inner[i][1], 0.35)]).slice(1, 8);
      ctx.strokeStyle = rgba(ch.hairHi, 0.45); ctx.lineWidth = 4; ctx.beginPath(); spline(ctx, gl, false, 0.5); ctx.stroke();
      ctx.restore();
    }
  }
  // dome (back of head)
  const dEnd = dome[dome.length - 1], dStart = dome[0];
  ctx.beginPath(); spline(ctx, dome, false, 0.5); ctx.lineTo(dEnd[0] * 0.7, 30); ctx.lineTo(dStart[0] * 0.7, 30); ctx.closePath();
  ctx.fillStyle = hairGrad(ctx, ch, -72, 20); ctx.fill();
  ctx.strokeStyle = ch.line; ctx.lineWidth = 2.2; ctx.stroke();
}
function drawHairFront(ctx, ch, P, t, wind, sway, light) {
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const leo = ch.hairStyle === 'leo';
  const dome = domePts(ch, P, t, wind);
  const hl = hairlinePts(ch, P);
  // cap = dome outline (left->top->right) + hairline (right->left)
  const capPts = dome.concat(hl.map(p => [p[0], p[1]]));
  const capPath = () => { ctx.beginPath(); spline(ctx, dome, false, 0.5); spline(ctx, hl.map(p => [p[0], p[1]]), false, 0.5, false); ctx.closePath(); };
  capPath();
  ctx.fillStyle = hairGrad(ctx, ch, -72, 10); ctx.fill();
  // soft shadow the hair casts on the forehead
  ctx.save(); capPath(); ctx.clip();
  // inner strand texture
  ctx.strokeStyle = rgba(shade(ch.hair, -0.4), 0.28); ctx.lineWidth = 1.1;
  for (let i = 0; i < 9; i++) {
    const a0 = P(-30 + i * 7.5, -66, 10), a1 = P(-36 + i * 9 + (leo ? 12 : -10), -34, 44);
    ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.quadraticCurveTo((a0[0] + a1[0]) / 2 + (leo ? 6 : -6), (a0[1] + a1[1]) / 2 - 4, a1[0], a1[1]); ctx.stroke();
  }
  // gloss band (light side)
  const gl = P(light.side * 12, -52, 34);
  const gg = ctx.createRadialGradient(gl[0], gl[1], 2, gl[0], gl[1], 30);
  gg.addColorStop(0, rgba(ch.hairHi, 0.4)); gg.addColorStop(1, rgba(ch.hairHi, 0));
  ctx.save(); ctx.translate(gl[0], gl[1]); ctx.scale(1.6, 0.55); ctx.translate(-gl[0], -gl[1]); ctx.fillStyle = gg; ctx.fillRect(gl[0] - 40, gl[1] - 40, 80, 80); ctx.restore();
  ctx.restore();
  capPath(); ctx.strokeStyle = ch.line; ctx.lineWidth = 2.2; ctx.stroke();

  if (leo) {
    // swooping fringe clumps from the part (screen-left) across the forehead
    const part = [-16, -60, 30];
    const L = [
      [[-16, -60, 30], [2, -58, 44], [18, -40, 44], [26, -24, 40], 22],
      [[-12, -58, 34], [-2, -50, 46], [8, -34, 46], [12, -20, 44], 20],
      [[-20, -56, 30], [-16, -46, 44], [-6, -32, 47], [-2, -20, 46], 17],
      [[-28, -52, 24], [-30, -40, 38], [-24, -28, 42], [-20, -19, 42], 14],
      [[4, -62, 34], [22, -58, 38], [34, -42, 30], [38, -26, 24], 18],
      [[-36, -44, 14], [-40, -34, 26], [-37, -24, 28], [-36, -12, 26], 11],
    ];
    L.forEach(([a, b, c, d, w], i) => {
      const sw = Math.sin(t * 2.2 + i * 1.4) * wind * 2.5 + wind * 2;
      const pa = P(...a), pb = P(...b), pc = P(c[0] + sw * 0.6, c[1], c[2]), pd = P(d[0] + sw, d[1], d[2]);
      const pts = bez([pa[0], pa[1]], [pb[0], pb[1]], [pc[0], pc[1]], [pd[0], pd[1]], 12);
      lock(ctx, pts, w, hairGrad(ctx, ch, -66, -14), ch.line, 1.8);
      ctx.strokeStyle = rgba(ch.hairHi, 0.22); ctx.lineWidth = 1.6; ctx.beginPath();
      for (let k = 2; k < 6; k++) { const p = pts[k]; k === 2 ? ctx.moveTo(p[0], p[1] - 2) : ctx.lineTo(p[0], p[1] - 2); } ctx.stroke();
    });
    // sideburns
    for (const sd of [-1, 1]) {
      const a = P(sd * 41, -14, 14), b = P(sd * 40.5, 4, 10);
      if (a[2] > -6) { ctx.fillStyle = ch.hair; ribbon(ctx, [[a[0], a[1]], [b[0], b[1]]], 7, 2); ctx.fill(); }
    }
    return;
  }
  // Mia: curtain bangs parted on her right (screen-right), long sweep to screen-left
  const B = [
    [[16, -62, 30], [-4, -58, 46], [-26, -42, 42], [-38, -16, 30], 24],
    [[12, -60, 34], [-8, -50, 47], [-24, -32, 44], [-31, -8, 36], 17],
    [[20, -60, 30], [6, -50, 46], [-10, -38, 47], [-17, -26, 46], 15],
    [[22, -60, 30], [30, -50, 40], [36, -34, 34], [40, -12, 26], 18],
    [[18, -60, 32], [22, -48, 44], [24, -36, 44], [27, -24, 42], 12],
  ];
  B.forEach(([a, b, c, d, w], i) => {
    const sw = Math.sin(t * 1.9 + i * 1.2) * wind * 2.5;
    const pa = P(...a), pb = P(...b), pc = P(c[0] + sw * 0.6, c[1], c[2]), pd = P(d[0] + sw, d[1], d[2]);
    const pts = bez([pa[0], pa[1]], [pb[0], pb[1]], [pc[0], pc[1]], [pd[0], pd[1]], 12);
    lock(ctx, pts, w, hairGrad(ctx, ch, -66, -10), ch.line, 1.6);
    ctx.strokeStyle = rgba(ch.hairHi, 0.38); ctx.lineWidth = 2; ctx.beginPath();
    for (let k = 2; k < 6; k++) { const p = pts[k]; k === 2 ? ctx.moveTo(p[0], p[1] - 2) : ctx.lineTo(p[0], p[1] - 2); } ctx.stroke();
  });
  // face-framing wavy strands following the jaw
  for (const sd of [-1, 1]) {
    const r0 = P(sd * 40, -26, 22);
    if (r0[2] < -10) continue;
    const pts = [];
    for (let k = 0; k <= 14; k++) {
      const v = k / 14;
      const jaw = P(sd * (38 - 8 * Math.sin(v * 2.2)), -14 + v * 64, 24 - v * 8);
      const sw = (sway * 34 + Math.sin(t * 2 + sd) * wind * 12) * v * v;
      pts.push([jaw[0] + sd * (2 + 7 * Math.sin(v * 2.6)) - sd * 8 * v * v + Math.sin(v * 6.5 + t * 1.2) * 4 * v + sw, r0[1] + v * 92]);
    }
    lock(ctx, pts, 11, hairGrad(ctx, ch, -30, 120), ch.line, 1.4);
  }
  // golden hair clip (her signature accessory)
  const cp = P(30, -48, 32);
  if (cp[2] > -5) {
    ctx.save(); ctx.translate(cp[0], cp[1]); ctx.rotate(0.9);
    C.rrect(ctx, -10, -3.4, 20, 6.8, 3.4); ctx.fillStyle = ch.clip; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = ch.line; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(-6, -1.8, 7, 1.4);
    ctx.restore();
  }
}

// ------------------------------------------------------------------ head
// p: {yaw, nod, tilt, exp, t, wind, sway, light:{side:-1|1, col, rim}}
function drawHead(ctx, ch, p) {
  const e = Object.assign(defExp(), p.exp || {});
  const yaw = p.yaw || 0, t = p.t || 0, wind = p.wind || 0, sway = p.sway || 0;
  const P = makeProj(yaw, p.nod || 0);
  const light = p.light || { side: -1, col: '#ffd7a8', rim: 0.6 };
  ctx.save();
  ctx.rotate(p.tilt || 0);
  if (!p.skipBackHair) drawHairBack(ctx, ch, P, t, wind, sway, p.longHair !== false && !p._inBody);
  // ears
  for (const sd of [-1, 1]) {
    const ep = P(sd * 40, 6, -6);
    if (ep[2] > -12) {
      ctx.save(); ctx.translate(ep[0], ep[1]);
      const vis = clamp(0.45 + ep[2] / 30, 0.2, 1);
      ellipse(ctx, 0, 0, 8 * vis, 13, sd * 0.15); ctx.fillStyle = ch.skin; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = ch.line; ctx.stroke();
      ctx.globalAlpha = 0.5; ellipse(ctx, sd * 1.5 * vis, 1, 4 * vis, 8, sd * 0.15); ctx.fillStyle = ch.skinShade; ctx.fill(); ctx.globalAlpha = 1;
      if (!ch.male) { ellipse(ctx, 0, 13, 2.3, 2.3); ctx.fillStyle = '#ffd36a'; ctx.fill(); } // earring
      ctx.restore();
    }
  }
  if (p.back) { // seen from behind: hair covers the head
    const fo0 = faceOutline(ch, P);
    ctx.beginPath(); spline(ctx, fo0.pts, true, 0.45); ctx.fillStyle = ch.skin; ctx.fill(); ctx.strokeStyle = ch.line; ctx.lineWidth = 2.3; ctx.stroke();
    const dome = domePts(ch, P, t, wind);
    ctx.beginPath(); spline(ctx, dome, false, 0.5); ctx.lineTo(dome[dome.length - 1][0] * 0.85, ch.hairStyle === 'mia' ? 40 : 22); ctx.quadraticCurveTo(0, ch.hairStyle === 'mia' ? 50 : 30, dome[0][0] * 0.85, ch.hairStyle === 'mia' ? 40 : 22); ctx.closePath();
    ctx.fillStyle = hairGrad(ctx, ch, -72, 30); ctx.fill(); ctx.strokeStyle = ch.line; ctx.stroke();
    ctx.restore(); return P;
  }
  // face
  const fo = faceOutline(ch, P);
  const facePath = () => { ctx.beginPath(); spline(ctx, fo.pts, true, 0.45); };
  facePath(); ctx.fillStyle = ch.skin; ctx.fill();
  ctx.save(); facePath(); ctx.clip();
  // form shading: shadow side
  const ls = light.side;
  let g = ctx.createLinearGradient(ls * -60, 0, ls * 50, 0);
  g.addColorStop(0, rgba(ch.skinShade, 0.0)); g.addColorStop(0.55, rgba(ch.skinShade, 0.0)); g.addColorStop(1, rgba(ch.skinShade, 0.55));
  ctx.fillStyle = g; ctx.fillRect(-80, -80, 160, 160);
  // jaw underside & hair shadow
  g = ctx.createLinearGradient(0, 30, 0, 56); g.addColorStop(0, rgba(ch.skinShade, 0)); g.addColorStop(1, rgba(ch.skinShade, 0.35));
  ctx.fillStyle = g; ctx.fillRect(-80, 30, 160, 30);
  g = ctx.createLinearGradient(0, -40, 0, -10); g.addColorStop(0, rgba(mixc(ch.skinShade, '#4a2050', 0.3), 0.6)); g.addColorStop(1, rgba(ch.skinShade, 0));
  ctx.fillStyle = g; ctx.fillRect(-80, -60, 160, 50);
  // blush
  const bl = 0.22 + e.blush * 0.75;
  for (const sd of [-1, 1]) {
    const cp = P(sd * 22, 21, 34);
    if (cp[2] < 0) continue;
    const fx = clamp(Math.cos(Math.atan2(sd * 22, 34) + P.a));
    const rg = ctx.createRadialGradient(cp[0], cp[1], 0, cp[0], cp[1], 15);
    rg.addColorStop(0, rgba(ch.blush, bl * 0.75)); rg.addColorStop(1, rgba(ch.blush, 0));
    ctx.save(); ctx.translate(cp[0], cp[1]); ctx.scale(Math.max(0.3, fx), 0.62); ctx.translate(-cp[0], -cp[1]);
    ctx.fillStyle = rg; ctx.fillRect(cp[0] - 16, cp[1] - 16, 32, 32); ctx.restore();
    if (e.blush > 0.55) { // blush hatch lines
      ctx.strokeStyle = rgba('#e0405a', (e.blush - 0.55) * 1.4); ctx.lineWidth = 1.2;
      for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(cp[0] - 6 * fx + k * 4.5 * fx, cp[1] + 2); ctx.lineTo(cp[0] - 3 * fx + k * 4.5 * fx, cp[1] - 3); ctx.stroke(); }
    }
  }
  // freckles
  if (ch.freckles) {
    ctx.fillStyle = rgba('#b8644a', 0.45);
    const fr = [[-15, 16], [-11, 18], [-18, 19], [-8, 15], [10, 15], [14, 18], [18, 16], [12, 20]];
    for (const [x, y] of fr) { const q = P(x, y, 38); if (q[2] > 5) { ellipse(ctx, q[0], q[1], 0.9, 0.9); ctx.fill(); } }
  }
  // rim light on lit side
  if (light.rim > 0) {
    g = ctx.createLinearGradient(-ls * 52, 0, -ls * 20, 0);
    g.addColorStop(0, rgba(light.col, light.rim)); g.addColorStop(1, rgba(light.col, 0));
    ctx.strokeStyle = g; ctx.lineWidth = 7; facePath(); ctx.stroke();
  }
  ctx.restore();
  // outline
  facePath(); ctx.lineWidth = 1.8; ctx.strokeStyle = rgba(mixc(ch.line, ch.skinShade, 0.3)); ctx.stroke();
  // nose: small soft tip + shadow (no long bridge line)
  {
    const tip = P(0, 21, 45);
    const sd = Math.sign(P.a) || -ls;
    ctx.fillStyle = rgba(ch.skinShade, 0.32); ellipse(ctx, tip[0] + sd * 2.2, tip[1] + 1.5, 3.6, 2.4); ctx.fill();
    ctx.strokeStyle = rgba(mixc(ch.line, ch.skinShade, 0.45), 0.85); ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(tip[0] + sd * 3.4, tip[1] - 1.6); ctx.quadraticCurveTo(tip[0] + sd * 4.2, tip[1] + 2.6, tip[0] + sd * 0.6, tip[1] + 3.0); ctx.stroke();
    ctx.fillStyle = rgba('#ffffff', 0.5); ellipse(ctx, tip[0] - sd * 1.2, tip[1] - 1.8, 1.5, 1.1); ctx.fill();
  }
  // mouth
  {
    const m = P(0, 32.5, 37);
    const fx = clamp(0.5 + 0.5 * Math.cos(P.a));
    drawMouth(ctx, ch, m[0], m[1], fx, e, t);
  }
  // eyes + brows
  for (const sd of [-1, 1]) {
    const ep = P(sd * 18, 8, 33);
    const th = Math.atan2(sd * 17, 33);
    const fx = clamp(Math.cos(th + P.a) / Math.cos(th));
    const ee = Object.assign({}, e, { eyeX: e.eyeX + P.sa * 0.6 });
    drawEye(ctx, ch, ep[0], ep[1], fx, sd, ee);
    const bp = P(sd * 18, 6.5, 35);
    drawBrow(ctx, ch, bp[0], bp[1], fx, sd, e);
  }
  // sweat drop
  if (e.sweat > 0.02) {
    const sp = P(-34, -18, 26);
    ctx.save(); ctx.translate(sp[0], sp[1] + e.sweat * 8); ctx.globalAlpha = clamp(e.sweat * 1.5);
    ctx.beginPath(); ctx.moveTo(0, -7); ctx.bezierCurveTo(4, -1, 4.5, 4, 0, 5); ctx.bezierCurveTo(-4.5, 4, -4, -1, 0, -7);
    ctx.fillStyle = '#bfe8ff'; ctx.fill(); ctx.strokeStyle = '#4a7ab0'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#fff'; ellipse(ctx, -1.2, 1, 1, 1.5); ctx.fill(); ctx.restore();
  }
  // hair front
  // hair shadow onto forehead
  drawHairFront(ctx, ch, P, t, wind, sway, light);
  ctx.restore();
  return P;
}

// ------------------------------------------------------------------ limbs & hands
function limb(ctx, pts, widths, fill, line, lw = 2.2) {
  const n = pts.length;
  const fn = (u) => { const f = u * (widths.length - 1), i = Math.min(widths.length - 2, Math.floor(f)); return lerp(widths[i], widths[i + 1], f - i); };
  // densify
  const P = [];
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < 6; k++) { const v = k / 6; P.push([lerp(pts[i][0], pts[i + 1][0], v), lerp(pts[i][1], pts[i + 1][1], v)]); }
  P.push(pts[n - 1]);
  ctx.fillStyle = fill; ribbon(ctx, P, fn, 0); ctx.fill();
  if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); }
}
// hand: wrist at (x,y), angle = direction the hand points (0 = down), s = size, side = +1 right hand / -1 left
// pose: {curl:[thumb,index,middle,ring,pinky] 0..1, spread, back:bool}
function drawHand(ctx, ch, x, y, ang, s, side, pose = {}, line = true) {
  const curl = pose.curl || [0.25, 0.18, 0.22, 0.27, 0.32], spread = pose.spread ?? 0.06;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-ang); ctx.scale(side * s / 40, s / 40);
  const skin = ch.skin, lc = ch.line, lw = 2.0 * 40 / s;
  const kn = [[-8.5, 25], [-2.8, 27], [2.8, 26.5], [8, 24]];
  const lens = [16, 18, 17, 13.5], wid = [6.2, 6.5, 6.1, 5.3];
  const fingers = [];
  for (let i = 0; i < 4; i++) {
    let a = (i - 1.5) * spread * 0.35;
    const pts = [kn[i]]; let px = kn[i][0], py = kn[i][1];
    const c = curl[i + 1], segs = [0.46, 0.31, 0.23];
    for (let k = 0; k < 3; k++) { a += c * (k === 0 ? 0.8 : 1.1); px -= Math.sin(a) * lens[i] * segs[k]; py += Math.cos(a) * lens[i] * segs[k]; pts.push([px, py]); }
    fingers.push([pts, wid[i]]);
  }
  const tc = curl[0], ta = -0.85 + tc * 1.0;
  const t0 = [-9.5, 7], t1 = [t0[0] - Math.cos(ta) * 8.5, t0[1] + Math.sin(ta) * 8.5 + 6], t2 = [t1[0] - Math.cos(ta - tc * 0.8) * 6.5 + tc * 4, t1[1] + 6.5];
  const thumb = [[t0, t1, t2], 7.0];
  const fingerPath = (pts, w) => {
    const P = [];
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 4; k++) { const v = k / 4; P.push([lerp(pts[i][0], pts[i + 1][0], v), lerp(pts[i][1], pts[i + 1][1], v)]); }
    P.push(pts[pts.length - 1]);
    ribbon(ctx, P, (u) => w * (1 - 0.15 * u), 0);
  };
  const palmPath = () => { ctx.beginPath(); spline(ctx, [[-9.5, -1], [-11.5, 11], [-10.5, 24], [0, 28.5], [10, 25.5], [11.5, 13], [9, -1]], true, 0.5); };
  const all = (fn) => { for (const [pts, w] of fingers) { ctx.beginPath(); fingerPath(pts, w); fn(); } ctx.beginPath(); fingerPath(...thumb); fn(); palmPath(); fn(); };
  // pass 1: thick outline of every part (only the outer silhouette survives pass 2)
  if (line) { ctx.strokeStyle = lc; ctx.lineWidth = lw * 2; ctx.lineJoin = 'round'; all(() => ctx.stroke()); }
  ctx.fillStyle = skin; all(() => ctx.fill());
  // soft shading + finger separations
  ctx.globalAlpha = 0.28; ctx.fillStyle = ch.skinShade; ellipse(ctx, 3, 17, 7, 9); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = rgba(ch.skinShade, 0.9); ctx.lineWidth = lw * 0.7; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const p = fingers[i][0], q = fingers[i + 1][0]; ctx.beginPath(); ctx.moveTo((p[0][0] + q[0][0]) / 2, (p[0][1] + q[0][1]) / 2 + 1); ctx.lineTo((p[1][0] + q[1][0]) / 2, (p[1][1] + q[1][1]) / 2); ctx.stroke(); }
  ctx.restore();
}

// ------------------------------------------------------------------ body
// Draw a character. Origin = neck base. p: {x,y,s, yaw, bodyYaw, tilt, nod, lean, exp, t, wind, sway,
//  arms:{L:{a1,a2,hand,ha,front}, R:{...}}, legs:{walk:phase, stride} | null, light, crop:'upper'|'full', breathe}
function drawCharacter(ctx, ch, p) {
  const t = p.t || 0;
  ctx.save();
  ctx.translate(p.x, p.y); ctx.scale(p.s, p.s);
  ctx.rotate(p.lean || 0);
  const by = p.bodyYaw ?? (p.yaw || 0) * 0.5;
  const breathe = Math.sin(t * (p.breathRate || 1.6)) * (p.breathe ?? 1);
  const light = p.light || { side: -1, col: '#ffd7a8', rim: 0.6 };
  const ls = light.side;
  const legs = p.legs === false ? null : (p.legs || { walk: 0.25, stride: 0 });
  // walk cycle bob
  let bob = 0, swayX = 0;
  if (legs && legs.walk !== undefined) { const ph = legs.walk * Math.PI * 2; bob = -Math.abs(Math.cos(ph)) * 7 * (legs.stride ?? 1); swayX = Math.sin(ph) * 3 * (legs.stride ?? 1); }
  ctx.translate(swayX, bob);
  const shW = (ch.male ? 70 : 54) * (1 - Math.abs(by) * 0.18), shY = 24 - breathe * 1.2;
  const sh = { L: [-shW + by * 8, shY], R: [shW + by * 8, shY] };
  // ----- Mia back hair (behind everything)
  const HS = p.headScale ?? 1.2;
  const headPos = [by * 6, -64 * HS + 6 + breathe * 0.4];
  const P0 = makeProj(p.yaw || 0, p.nod || 0);
  if (ch.hairStyle === 'mia') {
    ctx.save(); ctx.translate(headPos[0], headPos[1]); ctx.scale(HS, HS); ctx.rotate(p.tilt || 0);
    drawHairBack(ctx, ch, P0, t, p.wind || 0, p.sway || 0, true); ctx.restore();
  }
  // ----- arms behind
  const arm = (side) => {
    const a = (p.arms && p.arms[side]) || {};
    const sgn = side === 'L' ? -1 : 1;
    const pocket = false;
    const a1 = a.a1 ?? sgn * 0.13, a2 = a.a2 ?? -sgn * 0.1;
    const L1 = ch.male ? 96 : 86, L2 = (ch.male ? 86 : 80) * (pocket ? 0.72 : 1);
    const s0 = sh[side];
    const e0 = [s0[0] + Math.sin(a1) * L1, s0[1] + Math.cos(a1) * L1 * (a.fs1 ?? 1)];
    const w0 = [e0[0] + Math.sin(a1 + a2) * L2, e0[1] + Math.cos(a1 + a2) * L2 * (a.fs2 ?? 1)];
    return { s0, e0, w0, a1, a2, a, sgn };
  };
  const drawArm = (A, sleeveCol) => {
    const { s0, e0, w0, a, sgn } = A;
    const wsc = ch.male ? 1 : 0.88;
    const sIn = [s0[0] - sgn * 10, s0[1] + 12];
    const parts = () => {
      const P2 = [];
      const pts = [sIn, e0, w0];
      for (let i = 0; i < 2; i++) for (let k = 0; k < 6; k++) { const v = k / 6; P2.push([lerp(pts[i][0], pts[i + 1][0], v), lerp(pts[i][1], pts[i + 1][1], v)]); }
      P2.push(w0);
      const W3 = [42 * wsc, 32 * wsc, 24 * wsc];
      ribbon(ctx, P2, (u) => u < 0.5 ? lerp(W3[0], W3[1], u * 2) : lerp(W3[1], W3[2], (u - 0.5) * 2), 0);
    };
    ctx.strokeStyle = ch.line; ctx.lineWidth = 4.4; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.arc(sIn[0], sIn[1], 21 * wsc, 0, 6.283); ctx.stroke(); parts(); ctx.stroke();
    ctx.fillStyle = sleeveCol; ctx.beginPath(); ctx.arc(sIn[0], sIn[1], 21 * wsc, 0, 6.283); ctx.fill(); parts(); ctx.fill();
    // sleeve fold
    ctx.strokeStyle = rgba(ch.topShade, 0.8); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(e0[0] - 8, e0[1] - 4); ctx.quadraticCurveTo(e0[0], e0[1] + 3, e0[0] + 8, e0[1] - 3); ctx.stroke();
    // cuff
    const dir = Math.atan2(w0[0] - e0[0], w0[1] - e0[1]);
    ctx.save(); ctx.translate(w0[0], w0[1]); ctx.rotate(-dir); C.rrect(ctx, -12 * wsc, -8, 24 * wsc, 9, 3); ctx.fillStyle = ch.male ? ch.lining : ch.topShade; ctx.fill(); ctx.strokeStyle = ch.line; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    if (a.hand !== false) drawHand(ctx, ch, w0[0] + Math.sin(dir) * 2, w0[1] + Math.cos(dir) * 2, dir + (a.ha || 0), ch.male ? 46 : 40, a.hs ?? (a.a1 === undefined ? sgn : -sgn), a.hp || {});
  };
  const AL = arm('L'), AR = arm('R');
  if (p.arms && p.arms.L && p.arms.L.back) drawArm(AL, ch.topShade);
  if (p.arms && p.arms.R && p.arms.R.back) drawArm(AR, ch.topShade);
  // ----- legs
  if (legs) drawLegs(ctx, ch, legs, t, by);
  // ----- torso
  const waistW = ch.male ? 54 : 40, hipW = ch.male ? 52 : 50;
  // neck
  ctx.beginPath(); ctx.moveTo(-11 + by * 5, -22); ctx.lineTo(11 + by * 5, -22); ctx.lineTo(13 + by * 5, 10); ctx.lineTo(-13 + by * 5, 10); ctx.closePath();
  ctx.fillStyle = ch.skin; ctx.fill(); ctx.strokeStyle = ch.line; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = rgba(ch.skinShade, 0.6); ctx.beginPath(); ctx.moveTo(-11 + by * 5, -22); ctx.lineTo(11 + by * 5, -22); ctx.lineTo(12 + by * 5, -6); ctx.quadraticCurveTo(by * 5, 2, -12 + by * 5, -6); ctx.fill();
  // shirt (inner)
  const len = ch.coatLen;
  const torso = [[sh.L[0] + 8, sh.L[1] - 6], [sh.L[0] - 4, sh.L[1] + 18], [-waistW + by * 5, 150], [-hipW + by * 4, len], [hipW + by * 4, len], [waistW + by * 5, 150], [sh.R[0] + 4, sh.R[1] + 18], [sh.R[0] - 8, sh.R[1] - 6], [by * 5, -6]];
  ctx.beginPath(); spline(ctx, torso, true, 0.25); ctx.fillStyle = ch.shirt; ctx.fill();
  // coat/jacket panels (left and right of the open front)
  const fx = by * 6;
  const panel = (sgn) => {
    const s0 = sgn < 0 ? sh.L : sh.R;
    const flare = ch.male ? 0 : 14;
    return [[fx + sgn * 14, -8], [s0[0] - sgn * 8, s0[1] - 6], [s0[0] + sgn * 4, s0[1] + 18], [sgn * waistW + by * 5, 150], [sgn * (hipW + flare) + by * 4, len], [fx + sgn * (ch.male ? 18 : 22), len], [fx + sgn * (ch.male ? 14 : 16), 120], [fx + sgn * 20, 30]];
  };
  if (p.back) {
    ctx.beginPath(); spline(ctx, torso, true, 0.25); ctx.fillStyle = ch.top; ctx.fill(); ctx.strokeStyle = ch.line; ctx.lineWidth = 2.3; ctx.stroke();
    ctx.strokeStyle = rgba(ch.topShade, 0.9); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx, 10); ctx.lineTo(fx, len - 10); ctx.stroke();
  }
  for (const sgn of (p.back ? [] : [-1, 1])) {
    const pts = panel(sgn);
    ctx.beginPath(); spline(ctx, pts, true, 0.18); ctx.fillStyle = ch.top; ctx.fill();
    ctx.save(); ctx.clip();
    const g = ctx.createLinearGradient(-90 * ls, 0, 90 * ls, 0);
    g.addColorStop(0, rgba(ch.topLight, 0.35)); g.addColorStop(0.5, rgba(ch.top, 0)); g.addColorStop(1, rgba(ch.topShade, 0.75));
    ctx.fillStyle = g; ctx.fillRect(-120, -40, 240, len + 60);
    // folds
    ctx.strokeStyle = rgba(ch.topShade, 0.9); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sgn * 30 + fx, 70); ctx.quadraticCurveTo(sgn * 36 + fx, 110, sgn * 32 + fx, 140); ctx.stroke();
    if (ch.male) { ctx.fillStyle = ch.topShade; ctx.fillRect(-120, len - 22, 240, 22); ctx.strokeStyle = rgba(ch.top, 0.9); ctx.lineWidth = 1.4; for (let k = -110; k < 110; k += 6) { ctx.beginPath(); ctx.moveTo(k, len - 20); ctx.lineTo(k, len); ctx.stroke(); } }
    ctx.restore();
    ctx.beginPath(); spline(ctx, pts, true, 0.18); ctx.strokeStyle = ch.line; ctx.lineWidth = 2.3; ctx.stroke();
    // lapel / lining edge
    ctx.strokeStyle = ch.lining; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(fx + sgn * 16, -4); ctx.quadraticCurveTo(fx + sgn * 20, 40, fx + sgn * (ch.male ? 16 : 18), len - 4); ctx.stroke();
  }
  // collar
  if (p.back) {} else if (ch.male) {
    ctx.beginPath(); ctx.moveTo(-22 + fx, -14); ctx.quadraticCurveTo(fx, -2, 22 + fx, -14); ctx.lineTo(18 + fx, -4); ctx.quadraticCurveTo(fx, 8, -18 + fx, -4); ctx.closePath();
    ctx.fillStyle = ch.lining; ctx.fill(); ctx.strokeStyle = ch.line; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = rgba(ch.shirtShade); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-12 + fx, -1); ctx.quadraticCurveTo(fx, 8, 12 + fx, -1); ctx.stroke();
  } else {
    // scoop neckline + necklace with heart pendant
    ctx.strokeStyle = rgba(ch.shirtShade); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-14 + fx, 2); ctx.quadraticCurveTo(fx, 22, 14 + fx, 2); ctx.stroke();
    ctx.strokeStyle = '#e8b84a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-11 + fx, -8); ctx.quadraticCurveTo(fx, 14, 11 + fx, -8); ctx.stroke();
    heartShape(ctx, fx, 12, 4.2); ctx.fillStyle = '#ffcf5a'; ctx.fill(); ctx.strokeStyle = '#a0702a'; ctx.lineWidth = 0.8; ctx.stroke();
  }
  // ----- head
  ctx.save(); ctx.translate(headPos[0], headPos[1]); ctx.scale(HS, HS);
  drawHead(ctx, ch, Object.assign({}, p, { light, _inBody: true }));
  ctx.restore();
  // ----- arms in front
  if (!(p.arms && p.arms.L && p.arms.L.back) && !(p.arms && p.arms.L && p.arms.L.hidden)) drawArm(AL, ch.top);
  if (!(p.arms && p.arms.R && p.arms.R.back) && !(p.arms && p.arms.R && p.arms.R.hidden)) drawArm(AR, ch.top);
  ctx.restore();
  return { AL, AR };
}

function heartShape(ctx, x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.6, y - s * 0.1, x - s * 0.9, y - s * 1.3, x, y - s * 0.45);
  ctx.bezierCurveTo(x + s * 0.9, y - s * 1.3, x + s * 1.6, y - s * 0.1, x, y + s * 0.9); ctx.closePath();
}

function drawLegs(ctx, ch, legs, t, by) {
  const hipY = ch.male ? 205 : 230;
  const ph = (legs.walk ?? 0) * Math.PI * 2, st = legs.stride ?? 1;
  for (const [sgn, off] of [[-1, 0], [1, Math.PI]]) {
    const q = ph + off;
    const lift = Math.max(0, Math.sin(q)) * 34 * st;     // foot lifting (toward camera: shorter leg)
    const fwd = Math.cos(q) * 10 * st;
    const hip = [sgn * 24 + by * 4, hipY];
    const footY = 540 - lift * 0.7;
    const knee = [sgn * 26 + by * 3 + fwd * 0.3, (hipY + footY) / 2 - lift * 0.25];
    const ankle = [sgn * 24 + by * 2 + fwd * 0.5, footY - 18];
    limb(ctx, [hip, knee, ankle], [ch.male ? 54 : 42, ch.male ? 38 : 30, ch.male ? 28 : 21], ch.pants, ch.line, 2.3);
    // shoe
    ctx.save(); ctx.translate(ankle[0], ankle[1] + 6);
    const sc = (1 + lift / 200) * 1.35;
    ctx.scale(sc, sc);
    ctx.beginPath(); ctx.moveTo(-14, -8); ctx.quadraticCurveTo(-18, 10, -10, 14); ctx.lineTo(16 * sgn > 0 ? 18 : 16, 14); ctx.quadraticCurveTo(22, 6, 10, -8); ctx.closePath();
    ctx.fillStyle = ch.shoe; ctx.fill(); ctx.strokeStyle = ch.line; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = ch.sole; ctx.fillRect(-12, 11, 30, 3.5);
    ctx.restore();
  }
}

module.exports = { LEO, MIA, drawCharacter, drawHead, drawHand, drawEye, makeProj, heartShape, limb, defExp };
