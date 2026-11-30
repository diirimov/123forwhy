// Effects, post-processing, typography and UI helpers
'use strict';
const path = require('path');
const { Canvas, FontLibrary } = require('skia-canvas');
const C = require('./core');
const { W, H, clamp, lerp, ease, rgba, mixc, rrect, ellipse, mulberry, glowDot, smooth } = C;

const FS = path.join(__dirname, '..', 'node_modules', '@fontsource');
FontLibrary.use('Nunito', [600, 700, 800, 900].map((w) => `${FS}/nunito/files/nunito-latin-${w}-normal.woff2`));
FontLibrary.use('Fraunces', [600, 700, 800].map((w) => `${FS}/fraunces/files/fraunces-latin-${w}-normal.woff2`).concat([`${FS}/fraunces/files/fraunces-latin-600-italic.woff2`]));
FontLibrary.use('Caveat', [600, 700].map((w) => `${FS}/caveat/files/caveat-latin-${w}-normal.woff2`));

function canvas(w = W, h = H) { const c = new Canvas(w, h); return [c, c.getContext('2d')]; }

// ---------------------------------------------------------------- grain / vignette (precomputed)
const GRAIN = [];
function grainTiles() {
  if (GRAIN.length) return GRAIN;
  const r = mulberry(99);
  for (let k = 0; k < 4; k++) {
    const [c, x] = canvas(540, 960);
    const id = x.createImageData(540, 960);
    for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (r() + r() + r() - 1.5) * 120; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    x.putImageData(id, 0, 0); GRAIN.push(c);
  }
  return GRAIN;
}
let VIG = null;
function vignette() {
  if (VIG) return VIG;
  const [c, x] = canvas();
  const g = x.createRadialGradient(W / 2, H * 0.46, H * 0.28, W / 2, H * 0.5, H * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,4,20,1)');
  x.fillStyle = g; x.fillRect(0, 0, W, H); VIG = c; return c;
}

// Post-process src -> dst. grade: {sat, bright, contrast, tint:[col,alpha,mode], vig, bloom, grain}
const [bloomC, bloomX] = canvas(W / 4, H / 4);
const [bloomC2, bloomX2] = canvas(W / 4, H / 4);
function post(dst, src, grade, frame) {
  const g = Object.assign({ sat: 1, bright: 1, contrast: 1, vig: 0.45, bloom: 0.35, grain: 0.055 }, grade || {});
  g.contrast *= 1.07; g.bloom *= 0.8;
  dst.save();
  dst.filter = `saturate(${g.sat.toFixed(3)}) brightness(${g.bright.toFixed(3)}) contrast(${g.contrast.toFixed(3)})`;
  dst.drawImage(src, 0, 0);
  dst.filter = 'none';
  if (g.bloom > 0) {
    bloomC.width = W / 4; bloomC2.width = W / 4;
    bloomX.globalCompositeOperation = 'copy'; bloomX.filter = 'brightness(0.95) contrast(1.6)'; bloomX.drawImage(src, 0, 0, W / 4, H / 4); bloomX.filter = 'none';
    bloomX2.globalCompositeOperation = 'copy'; bloomX2.filter = 'blur(14px)'; bloomX2.drawImage(bloomC, 0, 0); bloomX2.filter = 'none';
    dst.globalCompositeOperation = 'screen'; dst.globalAlpha = g.bloom; dst.drawImage(bloomC2, 0, 0, W, H);
    dst.globalAlpha = 1;
  }
  if (g.tint) { dst.globalCompositeOperation = g.tint[2] || 'soft-light'; dst.fillStyle = rgba(g.tint[0], g.tint[1]); dst.fillRect(0, 0, W, H); }
  if (g.tint2) { dst.globalCompositeOperation = g.tint2[2] || 'soft-light'; dst.fillStyle = rgba(g.tint2[0], g.tint2[1]); dst.fillRect(0, 0, W, H); }
  dst.globalCompositeOperation = 'source-over';
  if (g.vig > 0) { dst.globalAlpha = g.vig; dst.drawImage(vignette(), 0, 0); dst.globalAlpha = 1; }
  if (g.grain > 0) {
    const tiles = grainTiles(), tile = tiles[frame % 4];
    const r = mulberry(frame * 7 + 3);
    dst.globalCompositeOperation = 'overlay'; dst.globalAlpha = g.grain;
    const ox = -Math.floor(r() * 200), oy = -Math.floor(r() * 300);
    for (let y = oy; y < H; y += 960) for (let x = ox; x < W; x += 540) dst.drawImage(tile, x, y);
    dst.globalAlpha = 1; dst.globalCompositeOperation = 'source-over';
  }
  dst.restore();
}

// ---------------------------------------------------------------- atmosphere
function lightRays(ctx, x, y, ang, spread, len, col, a, n = 7, t = 0) {
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1) - 0.5, an = ang + u * spread + Math.sin(t * 0.6 + i * 1.7) * 0.02;
    const w = 0.04 + 0.05 * Math.abs(Math.sin(i * 3.1)), al = a * (0.45 + 0.55 * Math.abs(Math.sin(i * 2.3 + t * 0.8)));
    const g = ctx.createLinearGradient(x, y, x + Math.cos(an) * len, y + Math.sin(an) * len);
    g.addColorStop(0, rgba(col, al)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(an - w) * len, y + Math.sin(an - w) * len); ctx.lineTo(x + Math.cos(an + w) * len, y + Math.sin(an + w) * len); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function bokeh(ctx, seed, n, t, cols, opt = {}) {
  const r = mulberry(seed), { rmin = 10, rmax = 60, a = 0.35, drift = 20, x0 = 0, y0 = 0, w = W, h = H, speed = 1, pulse = 0 } = opt;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) {
    const bx = x0 + r() * w + Math.sin(t * 0.3 * speed + i) * drift, by = y0 + ((r() * h - t * speed * 18 * (0.5 + r())) % h + h) % h;
    const rad = lerp(rmin, rmax, r() ** 2) * (1 + pulse * 0.25);
    const col = cols[i % cols.length], al = a * (0.4 + 0.6 * r()) * (0.75 + 0.25 * Math.sin(t * 1.3 + i * 2));
    const g = ctx.createRadialGradient(bx, by, rad * 0.55, bx, by, rad);
    g.addColorStop(0, rgba(col, al)); g.addColorStop(0.85, rgba(col, al * 0.8)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, rad, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
// floating dust / sparkles / petals
function motes(ctx, seed, n, t, col, opt = {}) {
  const r = mulberry(seed), { size = 3, a = 0.8, w = W, h = H, x0 = 0, y0 = 0, vy = -20, vx = 6, tw = true } = opt;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) {
    const sp = 0.5 + r();
    const x = x0 + ((r() * w + t * vx * sp + Math.sin(t * 0.8 + i) * 14) % w + w) % w;
    const y = y0 + ((r() * h + t * vy * sp) % h + h) % h;
    const s = size * (0.4 + r() * 1.2);
    const al = a * (tw ? 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7) : 1);
    glowDot(ctx, x, y, s * 4, col, al * 0.6);
    ctx.fillStyle = rgba('#ffffff', al * 0.8); ctx.beginPath(); ctx.arc(x, y, s * 0.45, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function petals(ctx, seed, n, t, cols, opt = {}) {
  const r = mulberry(seed), { w = W, h = H, x0 = 0, y0 = 0, vy = 60, vx = 30, size = 14, a = 0.9 } = opt;
  for (let i = 0; i < n; i++) {
    const sp = 0.6 + r() * 0.8;
    const x = x0 + ((r() * w + t * vx * sp + Math.sin(t * 1.3 + i) * 30) % (w + 100) + w + 100) % (w + 100) - 50;
    const y = y0 + ((r() * h + t * vy * sp) % (h + 100) + h + 100) % (h + 100) - 50;
    const s = size * (0.6 + r() * 0.8), rot = t * (1 + r()) + i, flip = Math.cos(t * 3 * sp + i);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(flip, 1); ctx.globalAlpha = a;
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.8, -s * 0.6, s * 0.7, s * 0.6, 0, s); ctx.bezierCurveTo(-s * 0.7, s * 0.6, -s * 0.8, -s * 0.6, 0, -s);
    ctx.fillStyle = rgba(cols[i % cols.length]); ctx.fill();
    ctx.restore();
  }
}
function flare(ctx, x, y, s, col, a) {
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  glowDot(ctx, x, y, s, col, a);
  glowDot(ctx, x, y, s * 0.25, '#ffffff', a);
  const g = ctx.createLinearGradient(x - s * 3, y, x + s * 3, y);
  g.addColorStop(0, rgba(col, 0)); g.addColorStop(0.5, rgba(col, a * 0.5)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.fillRect(x - s * 3, y - 2, s * 6, 4);
  // ghosts
  const cx = W / 2, cy = H / 2;
  for (const [k, rr, cc] of [[0.5, 0.12, '#ffb0d0'], [-0.3, 0.07, '#b0c8ff'], [-0.8, 0.18, '#ffd090']]) {
    glowDot(ctx, cx + (cx - x) * k, cy + (cy - y) * k, s * rr * 3, cc, a * 0.25);
  }
  ctx.restore();
}
// butterfly (glowing)
function butterfly(ctx, x, y, s, t, col, a = 1, rot = 0, glow = true) {
  const flap = Math.abs(Math.sin(t * 14)) * 0.85 + 0.15;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a;
  if (glow) glowDot(ctx, 0, 0, s * 3, col, 0.5 * a);
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.scale(sd * flap, 1);
    const g = ctx.createRadialGradient(s * 0.3, -s * 0.3, 0, s * 0.5, -s * 0.3, s * 1.3);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, rgba(col)); g.addColorStop(1, rgba(mixc(col, '#401060', 0.4), 0.85));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(s * 0.4, -s * 1.3, s * 1.4, -s * 1.1, s * 1.1, -s * 0.2); ctx.bezierCurveTo(s * 1.0, s * 0.15, s * 0.4, s * 0.1, 0, 0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, s * 0.05); ctx.bezierCurveTo(s * 0.7, s * 0.1, s * 0.9, s * 0.8, s * 0.4, s * 0.85); ctx.bezierCurveTo(s * 0.15, s * 0.8, s * 0.05, s * 0.4, 0, s * 0.05); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = rgba('#3a1a40', a); ellipse(ctx, 0, s * 0.1, s * 0.09, s * 0.45); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- typography
const HL = { gold: '#ffc861', pink: '#ff7eb3', rose: '#ff5d8f', cyan: '#7fe3ff', violet: '#c9a2ff', mint: '#8ff0c8', peach: '#ffad7a', ice: '#9fc4ff' };
// caption: text with *highlight:color* markup e.g. "Your brain's *reward system:gold* activates."
function parseCap(text) {
  const out = []; const re = /\*([^*:]+):(\w+)\*|(\S+)/g; let m;
  while ((m = re.exec(text))) {
    if (m[1]) m[1].split(' ').forEach((w) => out.push({ w, c: HL[m[2]] || m[2] }));
    else out.push({ w: m[3], c: null });
  }
  return out;
}
// draw caption with per-word entrance. t0 = entrance start, t1 = exit start
function caption(ctx, text, t, t0, t1, opt = {}) {
  if (t < t0 - 0.01 || t > t1 + 0.35) return;
  const { y = 1395, size = 60, maxW = 800, cx = 520, stagger = 0.055, dur = 0.32, font = 'Nunito', weight = 900 } = opt;
  const words = parseCap(text);
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`; ctx.textBaseline = 'alphabetic';
  const sp = ctx.measureText(' ').width;
  // layout lines
  const lines = [[]]; let lw = 0;
  for (const w of words) {
    const ww = ctx.measureText(w.w).width;
    if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; }
    lines[lines.length - 1].push(Object.assign(w, { ww })); lw += ww + sp;
  }
  const lh = size * 1.18, total = lines.length * lh;
  const outK = ease.inOut((t - t1) / 0.3);
  let idx = 0;
  // soft readability backing
  const bandA = 0.42 * Math.min(clamp((t - t0) / 0.25), 1 - outK);
  if (bandA > 0) {
    const by0 = y - total / 2 - size * 0.9, by1 = y + total / 2 + size * 0.2;
    const g = ctx.createLinearGradient(0, by0 - 60, 0, by1 + 60);
    g.addColorStop(0, 'rgba(20,8,30,0)'); g.addColorStop(0.5, `rgba(20,8,30,${bandA})`); g.addColorStop(1, 'rgba(20,8,30,0)');
    ctx.fillStyle = g; ctx.fillRect(0, by0 - 60, W, by1 - by0 + 120);
  }
  lines.forEach((ln, li) => {
    const lwid = ln.reduce((s, w) => s + w.ww, 0) + sp * (ln.length - 1);
    let x = cx - lwid / 2;
    const yy = y - total / 2 + (li + 0.78) * lh;
    for (const w of ln) {
      const wt = opt.times ? opt.times[idx] ?? t0 : t0 + idx * stagger;
      const k = ease.outBack(clamp((t - wt) / dur), 1.3);
      const a = clamp((t - wt) / (dur * 0.6)) * (1 - outK);
      if (a > 0.001) {
        ctx.save(); ctx.globalAlpha = a;
        const dy = (1 - k) * 26 - outK * 14;
        ctx.translate(x + w.ww / 2, yy + dy); const sc = 0.86 + 0.14 * k; ctx.scale(sc, sc);
        ctx.shadowColor = 'rgba(30,6,40,0.75)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 3;
        ctx.fillStyle = '#fff7f3'; ctx.textAlign = 'center';
        if (w.c) {
          ctx.fillStyle = w.c; ctx.fillText(w.w, 0, 0); ctx.shadowBlur = 0;
          ctx.globalAlpha = a * 0.5; ctx.shadowColor = w.c; ctx.shadowBlur = 22; ctx.fillText(w.w, 0, 0);
        } else ctx.fillText(w.w, 0, 0);
        ctx.restore();
      }
      x += w.ww + sp; idx++;
    }
  });
  ctx.restore();
}
// speech bubble anchored at (ax,ay) tail target; bubble centered at (x,y)
function bubble(ctx, text, x, y, ax, ay, t, t0, t1, opt = {}) {
  if (t < t0 || t > t1 + 0.3) return;
  const { size = 50, col = '#fffaf6', txt = '#3a1f3a', font = 'Nunito', weight = 800, maxW = 640 } = opt;
  const k = ease.outBack(clamp((t - t0) / 0.32), 2.0), out = ease.in(clamp((t - t1) / 0.25));
  ctx.save(); ctx.font = `${weight} ${size}px ${font}`;
  const words = text.split(' '); const lines = [''];
  for (const w of words) { const test = (lines[lines.length - 1] + ' ' + w).trim(); if (ctx.measureText(test).width > maxW && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = test; }
  const tw = Math.max(...lines.map((l) => ctx.measureText(l).width)), lh = size * 1.2;
  const bw = tw + size * 1.2, bh = lines.length * lh + size * 0.7;
  ctx.globalAlpha = clamp((t - t0) / 0.12) * (1 - out);
  ctx.translate(x, y); const sc = k * (1 - 0.2 * out); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(40,10,50,0.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.fillStyle = col;
  rrect(ctx, -bw / 2, -bh / 2, bw, bh, Math.min(38, bh / 2)); ctx.fill();
  // tail
  const tx = (ax - x) / sc, ty = (ay - y) / sc, ang = Math.atan2(ty, tx);
  const bx = clamp(tx, -bw / 2 + 40, bw / 2 - 40), byy = ty > 0 ? bh / 2 - 4 : -bh / 2 + 4;
  ctx.beginPath(); ctx.moveTo(bx - 22, byy); ctx.quadraticCurveTo(bx + (tx - bx) * 0.4, byy + (ty - byy) * 0.5, bx + (tx - bx) * 0.55, byy + (ty - byy) * 0.6); ctx.lineTo(bx + 16, byy); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = txt; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * lh + 2));
  ctx.restore();
}
// small science label with leader line
function label(ctx, text, x, y, tx, ty, t, t0, col = '#ffffff', opt = {}) {
  if (t < t0) return;
  const { size = 40, a = 1, sub = null } = opt;
  const k = ease.out(clamp((t - t0) / 0.35));
  ctx.save(); ctx.globalAlpha = a * k;
  ctx.strokeStyle = rgba(col, 0.85); ctx.lineWidth = 2.5; ctx.setLineDash([]);
  const mx = lerp(tx, x, k), my = lerp(ty, y, k);
  ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(mx, my); ctx.stroke();
  glowDot(ctx, tx, ty, 16, col, 0.9); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(tx, ty, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.font = `800 ${size}px Nunito`; const w = ctx.measureText(text).width;
  const right = x >= tx;
  const bw = Math.max(w, sub ? (ctx.font = `700 ${size * 0.68}px Nunito`, ctx.measureText(sub).width) : 0); ctx.font = `800 ${size}px Nunito`;
  const px = clamp(right ? x + 8 : x - bw - 38, 24, W - bw - 54), py = y - size * 0.85;
  ctx.fillStyle = 'rgba(25,10,40,0.72)'; rrect(ctx, px, py, bw + 30, size * 1.6 + (sub ? size * 0.9 : 0), 14); ctx.fill();
  ctx.strokeStyle = rgba(col, 0.9); ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = col; ctx.textBaseline = 'middle'; ctx.fillText(text, px + 15, py + size * 0.8);
  if (sub) { ctx.font = `700 ${size * 0.68}px Nunito`; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillText(sub, px + 15, py + size * 1.75); }
  ctx.restore();
}

module.exports = { canvas, post, lightRays, bokeh, motes, petals, flare, butterfly, caption, bubble, label, HL, grainTiles };
