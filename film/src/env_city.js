// City street environment: one-point-perspective pedestrian street, golden hour / sunset.
// World: X lateral (street centre 0), Y height (ground 0), Z depth from camera.
'use strict';
const C = require('./core');
const CH = require('./char');
const FX = require('./fx');
const { W, H, clamp, lerp, rgba, mixc, shade, mulberry, ellipse, rrect, glowDot } = C;

const PAL = {
  golden: { skyTop: '#5a4a9a', skyMid: '#ff9a8a', skyLow: '#ffd59a', sun: '#fff0c0', haze: '#ffc9a0', ground: '#c98a7a', groundFar: '#ffcfa8', amb: '#ffb38a' },
  sunset: { skyTop: '#2c2a6e', skyMid: '#d86a8a', skyLow: '#ffb070', sun: '#ffe0a0', haze: '#ff9f8a', ground: '#8a5a7a', groundFar: '#ffb090', amb: '#ff8f7a' },
  dusk: { skyTop: '#1c1a4a', skyMid: '#6a4a8a', skyLow: '#e0809a', sun: '#ffc0a0', haze: '#c080a0', ground: '#5a4060', groundFar: '#c08090', amb: '#c07090' },
};
const FAC = ['#e8b8a0', '#d89c8c', '#f0d0b0', '#c88a9a', '#b8a0c8', '#e0a888', '#f2c6a6', '#a890b8', '#d8b0b8'];

function buildStreet(seed = 3) {
  const r = mulberry(seed), segs = [];
  for (const side of [-1, 1]) {
    let z = 150;
    while (z < 9000) {
      const len = 260 + r() * 380, h = 520 + r() * 900;
      segs.push({ side, z0: z, z1: z + len, h, col: FAC[Math.floor(r() * FAC.length)], rows: Math.floor(2 + r() * 4), cols: Math.max(2, Math.floor(len / 120)), shop: r(), awn: r() < 0.6, awnCol: ['#e86a7a', '#5a8ad0', '#f0a040', '#7ac0a0', '#c070c0'][Math.floor(r() * 5)], sign: r() < 0.5, plant: r() < 0.5, seed: r() * 1000 });
      z += len + (r() < 0.15 ? 40 : 0);
    }
  }
  const lights = []; for (let z = 400; z < 7000; z += 520 + r() * 200) lights.push({ z, h: 430 + r() * 60, sag: 50 + r() * 40, seed: r() });
  const lamps = []; for (let z = 600; z < 8000; z += 900) lamps.push(z);
  const trees = []; for (let z = 800; z < 8000; z += 1300 + r() * 400) trees.push({ z, side: r() < 0.5 ? -1 : 1, s: 0.8 + r() * 0.4 });
  return { segs, lights, lamps, trees };
}
const STREET = buildStreet();

// crowd members: deterministic palette + path
const CROWD_COLS = ['#6a8ac8', '#c86a6a', '#e0b060', '#7ab08a', '#9a7ac0', '#d88aa0', '#5a6a8a', '#c0907a', '#e8e0d0', '#4a5070'];
const SKINS = [['#f6cdb2', '#d99486'], ['#e8b08a', '#b8735e'], ['#c98a64', '#9a5e44'], ['#8a5a40', '#5e3a2a'], ['#f0c0a0', '#c88a78']];
const HAIRS = [['#2a1b2e', '#3d2a45', '#6a5a8a'], ['#5a3a2a', '#7a5040', '#b08a6a'], ['#e0c080', '#f0d8a0', '#fff0c0'], ['#1a1a1a', '#2a2a2a', '#5a5a6a'], ['#8a4a3a', '#a85a40', '#e09070']];
function crowdChar(i) {
  const r = mulberry(i * 31 + 7);
  const base = r() < 0.5 ? CH.LEO : CH.MIA;
  const sk = SKINS[Math.floor(r() * SKINS.length)], hr = HAIRS[Math.floor(r() * HAIRS.length)];
  const top = CROWD_COLS[Math.floor(r() * CROWD_COLS.length)];
  return Object.assign({}, base, {
    skin: sk[0], skinShade: sk[1], hair: hr[0], hairMid: hr[1], hairHi: hr[2], brow: hr[0],
    top, topShade: shade(top, -0.3), topLight: shade(top, 0.3), lining: CROWD_COLS[Math.floor(r() * CROWD_COLS.length)],
    pants: ['#3a3550', '#4a4a5a', '#6a5a4a', '#2a3a5a'][Math.floor(r() * 4)], pantsShade: '#222', shoe: ['#f3eee8', '#3a2a2a', '#8a4a32'][Math.floor(r() * 3)],
    clip: null, freckles: false, iris: '#5a3a2a', coatLen: base.male ? 200 : 240 + r() * 60,
  });
}
const CROWD = Array.from({ length: 26 }, (_, i) => {
  const r = mulberry(i * 13 + 1);
  return { ch: crowdChar(i), x: (r() < 0.5 ? -1 : 1) * (60 + r() * 330), z0: 300 + r() * 4200, dir: r() < 0.5 ? -1 : 1, speed: 110 + r() * 70, ph: r(), yaw: (r() - 0.5) * 0.6 };
});

function proj(cam, X, Y, Z) {
  const z = Z - cam.z; if (z < 20) return null;
  const f = cam.f / z;
  return [W / 2 + (X - cam.x) * f, cam.hy + (cam.h - Y) * f, f];
}

function drawSky(ctx, cam, pal, t) {
  const g = ctx.createLinearGradient(0, 0, 0, cam.hy + 40);
  g.addColorStop(0, pal.skyTop); g.addColorStop(0.55, pal.skyMid); g.addColorStop(1, pal.skyLow);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, cam.hy + 60);
  // clouds (soft painted bands)
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const r = mulberry(5);
  for (let i = 0; i < 9; i++) {
    const y = cam.hy * (0.15 + r() * 0.7), x = ((r() * 1600 + t * 6 * (0.5 + r())) % 1800) - 400, w = 300 + r() * 500, h = 26 + r() * 40;
    const cg = ctx.createRadialGradient(x, y, 0, x, y, w / 2);
    cg.addColorStop(0, rgba(mixc(pal.skyLow, '#ffffff', 0.3), 0.35)); cg.addColorStop(1, rgba(pal.skyLow, 0));
    ctx.save(); ctx.translate(x, y); ctx.scale(1, h / w); ctx.translate(-x, -y); ctx.fillStyle = cg; ctx.fillRect(x - w / 2, y - w / 2, w, w); ctx.restore();
  }
  ctx.restore();
  // sun at vanishing point
  const sx = W / 2 - cam.x * 0.02, sy = cam.hy - 60 + (cam.sunY || 0);
  glowDot(ctx, sx, sy, 520, pal.haze, 0.55); glowDot(ctx, sx, sy, 160, pal.sun, 0.9); glowDot(ctx, sx, sy, 55, '#ffffff', 1);
}

function drawFacade(ctx, cam, s, pal, t, light) {
  const X = s.side * 430;
  const a = proj(cam, X, 0, s.z0), b = proj(cam, X, 0, s.z1);
  if (!a && !b) return;
  const A = a || proj(cam, X, 0, cam.z + 21), B = b || proj(cam, X, 0, cam.z + 21);
  if (!A || !B) return;
  const at = proj(cam, X, s.h, Math.max(s.z0, cam.z + 21)), bt = proj(cam, X, s.h, s.z1);
  const za = Math.max(s.z0, cam.z + 21);
  const p0 = proj(cam, X, 0, za);
  const fog = clamp((s.z0 - cam.z) / 7000);
  const col = mixc(mixc(s.col, pal.amb, 0.25), pal.haze, fog * 0.85);
  // main wall
  ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(bt[0], bt[1]); ctx.lineTo(at[0], at[1]); ctx.closePath();
  const sideShade = s.side < 0 ? 0.0 : -0.12;
  ctx.fillStyle = rgba(shade(col, sideShade)); ctx.fill();
  // cornice
  const c0 = proj(cam, X, s.h - 30, za), c1 = proj(cam, X, s.h - 30, s.z1);
  ctx.beginPath(); ctx.moveTo(at[0], at[1]); ctx.lineTo(bt[0], bt[1]); ctx.lineTo(c1[0], c1[1]); ctx.lineTo(c0[0], c0[1]); ctx.closePath(); ctx.fillStyle = rgba(shade(col, -0.25)); ctx.fill();
  // returning edge (front face of building toward street) for depth
  const e0 = proj(cam, X - s.side * 40, 0, s.z0), e1 = proj(cam, X - s.side * 40, s.h, s.z0);
  if (e0 && a) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(e0[0], e0[1]); ctx.lineTo(e1[0], e1[1]); ctx.lineTo(at[0], at[1]); ctx.closePath(); ctx.fillStyle = rgba(shade(col, 0.12)); ctx.fill(); }
  // windows
  const r = mulberry(Math.floor(s.seed));
  const rows = s.rows, cols = s.cols;
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const y0 = 240 + i * ((s.h - 300) / rows), y1 = y0 + (s.h - 300) / rows * 0.6;
    const zz0 = s.z0 + (j + 0.25) * (s.z1 - s.z0) / cols, zz1 = zz0 + (s.z1 - s.z0) / cols * 0.5;
    if (zz0 < cam.z + 30) continue;
    const q = [proj(cam, X, y0, zz0), proj(cam, X, y0, zz1), proj(cam, X, y1, zz1), proj(cam, X, y1, zz0)];
    if (q.some((v) => !v)) continue;
    const lit = r() < 0.45;
    ctx.beginPath(); q.forEach((v, k) => k ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1])); ctx.closePath();
    ctx.fillStyle = lit ? rgba(mixc('#ffd9a0', pal.haze, fog * 0.6), 0.95) : rgba(mixc('#4a3a6a', pal.haze, fog * 0.7), 0.85); ctx.fill();
    if (q[0][2] > 0.35) { ctx.strokeStyle = rgba(shade(col, -0.35), 0.8); ctx.lineWidth = Math.max(1, q[0][2] * 6); ctx.stroke(); }
    // window plants / flowers bloom (euphoria)
    if (s.plant && i === 0 && light.bloom > 0 && q[0][2] > 0.12) {
      const bx = (q[3][0] + q[2][0]) / 2, by = (q[3][1] + q[2][1]) / 2, sc = q[0][2] * 40;
      for (let k = 0; k < 5; k++) {
        const fx = bx + (k - 2) * sc * 0.5, fy = by - sc * 0.15;
        const bl = clamp(light.bloom * 1.3 - k * 0.08);
        glowDot(ctx, fx, fy, sc * 0.5 * bl, ['#ff7eb3', '#ffc861', '#ffffff', '#c9a2ff'][k % 4], 0.6 * bl);
        ctx.fillStyle = ['#ff6f9a', '#ffd06a', '#fff4f0', '#c9a2ff'][k % 4];
        for (let pp = 0; pp < 5; pp++) { const an = pp / 5 * Math.PI * 2 + k; ellipse(ctx, fx + Math.cos(an) * sc * 0.13 * bl, fy + Math.sin(an) * sc * 0.13 * bl, sc * 0.1 * bl + 0.1, sc * 0.1 * bl + 0.1); ctx.fill(); }
      }
    }
  }
  // shop front (ground floor)
  const sh0 = Math.max(s.z0 + 30, cam.z + 25), sh1 = s.z1 - 30;
  if (sh1 > sh0) {
    const q = [proj(cam, X, 20, sh0), proj(cam, X, 20, sh1), proj(cam, X, 200, sh1), proj(cam, X, 200, sh0)];
    if (q.every(Boolean)) {
      ctx.beginPath(); q.forEach((v, k) => k ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1])); ctx.closePath();
      const sg = ctx.createLinearGradient(0, q[3][1], 0, q[0][1]);
      sg.addColorStop(0, rgba(mixc('#ffe0b0', pal.haze, fog * 0.5))); sg.addColorStop(1, rgba(mixc('#ff9a7a', pal.haze, fog * 0.5)));
      ctx.fillStyle = sg; ctx.fill();
      // display items
      const n = 4;
      for (let k = 0; k < n; k++) {
        const zz = lerp(sh0, sh1, (k + 0.5) / n); const p = proj(cam, X, 70, zz); if (!p) continue;
        glowDot(ctx, p[0], p[1], p[2] * 60, '#fff2d0', 0.5);
        ctx.fillStyle = rgba(['#e86a8a', '#8a6ad0', '#f0b040', '#5ab09a'][(k + Math.floor(s.seed)) % 4], 0.85);
        rrect(ctx, p[0] - p[2] * 16, p[1] - p[2] * 10, p[2] * 32, p[2] * 50, p[2] * 6); ctx.fill();
      }
    }
    // awning
    if (s.awn) {
      const aw = [proj(cam, X, 215, sh0), proj(cam, X, 215, sh1), proj(cam, X - s.side * 90, 170, sh1), proj(cam, X - s.side * 90, 170, sh0)];
      if (aw.every(Boolean)) {
        const stripes = 10;
        for (let k = 0; k < stripes; k++) {
          const u0 = k / stripes, u1 = (k + 1) / stripes;
          const L = (u) => [lerp(aw[0][0], aw[1][0], u), lerp(aw[0][1], aw[1][1], u)], Lb = (u) => [lerp(aw[3][0], aw[2][0], u), lerp(aw[3][1], aw[2][1], u)];
          const a0 = L(u0), a1 = L(u1), b1 = Lb(u1), b0 = Lb(u0);
          ctx.beginPath(); ctx.moveTo(...a0); ctx.lineTo(...a1); ctx.lineTo(...b1); ctx.lineTo(...b0); ctx.closePath();
          ctx.fillStyle = rgba(mixc(k % 2 ? s.awnCol : '#fff4ea', pal.haze, fog * 0.6)); ctx.fill();
        }
      }
    }
    // blade sign
    if (s.sign) {
      const p = proj(cam, X - s.side * 60, 300, s.z0 + 60);
      if (p && p[2] > 0.05) {
        ctx.save(); ctx.translate(p[0], p[1]); const sc = p[2];
        rrect(ctx, -s.side * 0 - 50 * sc, -40 * sc, 100 * sc, 80 * sc, 12 * sc); ctx.fillStyle = rgba(mixc(s.awnCol, pal.haze, fog * 0.5)); ctx.fill();
        ctx.strokeStyle = rgba('#fff4e0', 0.8); ctx.lineWidth = Math.max(1, 3 * sc); ctx.stroke();
        // icon: heart / cup / flower
        ctx.fillStyle = '#fff4ea'; const ic = Math.floor(s.seed) % 3;
        if (ic === 0) { CH.heartShape(ctx, 0, 0, 18 * sc); ctx.fill(); }
        else if (ic === 1) { rrect(ctx, -16 * sc, -12 * sc, 26 * sc, 26 * sc, 5 * sc); ctx.fill(); ctx.lineWidth = 4 * sc; ctx.strokeStyle = '#fff4ea'; ctx.beginPath(); ctx.arc(12 * sc, 0, 8 * sc, -1.4, 1.4); ctx.stroke(); }
        else { for (let pp = 0; pp < 5; pp++) { const an = pp / 5 * 6.283; ellipse(ctx, Math.cos(an) * 10 * sc, Math.sin(an) * 10 * sc, 8 * sc, 8 * sc); ctx.fill(); } }
        ctx.restore();
      }
    }
  }
}

function drawGround(ctx, cam, pal, t) {
  const g = ctx.createLinearGradient(0, cam.hy, 0, H);
  g.addColorStop(0, pal.groundFar); g.addColorStop(0.35, rgba(mixc(pal.ground, pal.groundFar, 0.4))); g.addColorStop(1, rgba(shade(pal.ground, -0.15)));
  ctx.fillStyle = g; ctx.fillRect(0, cam.hy - 2, W, H - cam.hy + 2);
  // cobble rows
  ctx.save();
  for (let z = Math.ceil((cam.z + 40) / 60) * 60; z < cam.z + 6000; z += 60) {
    const a = proj(cam, -2000, 0, z), b = proj(cam, 2000, 0, z); if (!a) continue;
    ctx.strokeStyle = rgba(shade(pal.ground, -0.3), 0.25 * clamp(a[2] * 3)); ctx.lineWidth = Math.max(0.6, a[2] * 3);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  }
  for (let x = -420; x <= 420; x += 70) {
    const a = proj(cam, x, 0, cam.z + 40), b = proj(cam, x, 0, cam.z + 7000); if (!a || !b) continue;
    ctx.strokeStyle = rgba(shade(pal.ground, -0.3), 0.18); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  }
  // sun reflection streak on the ground (wet sheen)
  const sx = W / 2 - cam.x * 0.02;
  const rg = ctx.createLinearGradient(0, cam.hy, 0, H);
  rg.addColorStop(0, rgba(pal.sun, 0.75)); rg.addColorStop(0.5, rgba(pal.haze, 0.18)); rg.addColorStop(1, rgba(pal.haze, 0));
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg;
  ctx.beginPath(); ctx.moveTo(sx - 30, cam.hy); ctx.lineTo(sx + 30, cam.hy); ctx.lineTo(sx + 320, H); ctx.lineTo(sx - 320, H); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawStringLights(ctx, cam, pal, t, on) {
  for (const L of STREET.lights) {
    const a = proj(cam, -430, L.h, L.z), b = proj(cam, 430, L.h, L.z); if (!a || !b) continue;
    const mid = proj(cam, 0, L.h - L.sag, L.z);
    ctx.strokeStyle = rgba('#3a2a3a', 0.6); ctx.lineWidth = Math.max(0.8, a[2] * 3);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(mid[0], 2 * mid[1] - (a[1] + b[1]) / 2, b[0], b[1]); ctx.stroke();
    const n = 14;
    for (let k = 1; k < n; k++) {
      const u = k / n, x = (1 - u) ** 2 * a[0] + 2 * (1 - u) * u * mid[0] + u * u * b[0];
      const cy = 2 * mid[1] - (a[1] + b[1]) / 2, y = (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * cy + u * u * b[1];
      const tw = 0.7 + 0.3 * Math.sin(t * 2 + k * 1.3 + L.seed * 10);
      const col = ['#ffd890', '#ffb0c8', '#fff0d0'][k % 3];
      glowDot(ctx, x, y, a[2] * 40 * (0.6 + on * 0.6), col, 0.6 * tw * (0.35 + on * 0.65));
      ctx.fillStyle = rgba('#fff8e8', 0.9); ctx.beginPath(); ctx.arc(x, y, Math.max(0.8, a[2] * 4), 0, 6.283); ctx.fill();
    }
  }
}

function drawTree(ctx, cam, tr, pal, t, bloom) {
  const X = tr.side * 360, p = proj(cam, X, 0, tr.z); if (!p || p[2] < 0.03) return;
  const s = p[2] * tr.s;
  ctx.save(); ctx.translate(p[0], p[1]);
  ctx.fillStyle = rgba(shade(pal.ground, -0.45)); ctx.fillRect(-8 * s, -320 * s, 16 * s, 320 * s);
  const r = mulberry(Math.floor(tr.z));
  for (let k = 0; k < 9; k++) {
    const x = (r() - 0.5) * 220 * s + Math.sin(t * 1.2 + k) * 4 * s, y = -360 * s - r() * 170 * s, rad = (70 + r() * 60) * s;
    const col = mixc(mixc('#6aa07a', '#ff9ab8', bloom * 0.8), pal.haze, clamp((tr.z - cam.z) / 6000) * 0.7);
    const g = ctx.createRadialGradient(x - rad * 0.3, y - rad * 0.3, rad * 0.1, x, y, rad);
    g.addColorStop(0, rgba(shade(col, 0.25))); g.addColorStop(1, rgba(shade(col, -0.25)));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.283); ctx.fill();
  }
  ctx.restore();
}

function drawLamp(ctx, cam, z, side, pal, on) {
  const X = side * 300, a = proj(cam, X, 0, z), b = proj(cam, X, 380, z); if (!a || a[2] < 0.03) return;
  ctx.strokeStyle = rgba('#2a2030', 0.9); ctx.lineWidth = Math.max(1, a[2] * 10); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  ctx.fillStyle = '#2a2030'; ellipse(ctx, b[0], b[1], a[2] * 18, a[2] * 26); ctx.fill();
  glowDot(ctx, b[0], b[1] + a[2] * 4, a[2] * 120 * (0.4 + on), '#ffd890', 0.5 + on * 0.4);
}

// draw crowd member k at time tc (crowd time, can be slowed)
function crowdPos(m, tc) {
  const span = 4600;
  const z = ((m.z0 + m.dir * -1 * tc * m.speed - 200) % span + span) % span + 200;
  return { x: m.x, z, walk: (tc * m.speed / 240 + m.ph) % 1 };
}
function drawPerson(ctx, cam, ch, X, Z, opt) {
  const p = proj(cam, X, 0, Z); if (!p || p[2] < 0.02) return null;
  const s = p[2] * 0.25 * (opt.hscale || 1); // character model ~700 units tall -> ~175 cm
  const neckY = p[1] - 548 * s;
  CH.drawCharacter(ctx, ch, Object.assign({ x: p[0], y: neckY, s, t: opt.t || 0, legs: { walk: opt.walk ?? 0, stride: opt.stride ?? 1 }, headScale: 1.15 }, opt));
  return { x: p[0], y: neckY, s };
}

// full street render. o: {cam, pal, t, tc (crowd time), crowdSat, bloom, lightsOn, actors:[{ch, X, Z, opt}], skipCrowd}
function drawStreet(ctx, o, layers) {
  const cam = Object.assign({ x: 0, z: 0, h: 165, f: 900, hy: 760 }, o.cam), pal = o.pal || PAL.golden, t = o.t;
  drawSky(ctx, cam, pal, t);
  // far city silhouette at the end of the street
  ctx.save();
  const r = mulberry(11);
  for (let i = 0; i < 14; i++) { const x = W / 2 + (i - 7) * 38 - cam.x * 0.02, h = 40 + r() * 120; ctx.fillStyle = rgba(mixc(pal.skyMid, pal.haze, 0.5), 0.7); ctx.fillRect(x, cam.hy - h, 36, h + 4); }
  ctx.restore();
  drawGround(ctx, cam, pal, t);
  // collect drawables by depth (far->near)
  const items = [];
  for (const s of STREET.segs) items.push({ z: s.z0, d: () => drawFacade(ctx, cam, s, pal, t, { bloom: o.bloom || 0 }) });
  for (const tr of STREET.trees) items.push({ z: tr.z, d: () => drawTree(ctx, cam, tr, pal, t, o.bloom || 0) });
  for (const z of STREET.lamps) { items.push({ z, d: () => drawLamp(ctx, cam, z, -1, pal, o.lightsOn || 0) }); items.push({ z: z + 450, d: () => drawLamp(ctx, cam, z + 450, 1, pal, o.lightsOn || 0) }); }
  // facades must be drawn far to near per side; everything sorted by z
  items.sort((a, b) => b.z - a.z);
  for (const it of items) it.d();
  // atmospheric haze toward the vanishing point
  const hz = ctx.createRadialGradient(W / 2, cam.hy - 40, 20, W / 2, cam.hy - 40, 700);
  hz.addColorStop(0, rgba(pal.haze, 0.55)); hz.addColorStop(1, rgba(pal.haze, 0));
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = hz; ctx.fillRect(0, 0, W, H); ctx.restore();
  drawStringLights(ctx, cam, pal, t, o.lightsOn || 0);
  // god rays from the sun
  FX.lightRays(ctx, W / 2 - cam.x * 0.02, cam.hy - 60, Math.PI / 2, 2.6, 2200, pal.sun, 0.12 + (o.rays || 0), 11, t);
  // people: crowd + actors sorted by depth
  const people = [];
  if (!o.skipCrowd) CROWD.forEach((m, i) => { const q = crowdPos(m, o.tc ?? t); people.push({ z: q.z, crowd: true, d: (c) => drawPerson(c, cam, m.ch, q.x, q.z, { walk: q.walk, back: m.dir < 0, yaw: m.yaw * m.dir, t: (o.tc ?? t) + i, hscale: 0.92 + (i % 5) * 0.04, exp: { smile: 0.2, blink: 0 }, light: { side: -1, col: pal.sun, rim: 0.5 } }) }); });
  for (const a of o.actors || []) people.push({ z: a.Z, crowd: false, d: (c) => drawPerson(c, cam, a.ch, a.X, a.Z, a.opt) , a });
  people.sort((a, b) => b.z - a.z);
  return { cam, people };
}

module.exports = { PAL, drawStreet, proj, drawPerson, CROWD, crowdPos };
