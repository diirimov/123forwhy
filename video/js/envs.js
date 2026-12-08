// ============================================================================ environments & props
'use strict';

// ---------------------------------------------------------------------------- sky
const CLOUDS = {};
function cloudSprite(seed, w = 900, h = 300, col = '#ffd2a0', shade = '#8a4a50') {
  const key = seed + col + shade;
  if (CLOUDS[key]) return CLOUDS[key];
  const c = mk(w, h), g = c.getContext('2d'), r = mulberry(seed);
  for (let i = 0; i < 70; i++) {
    const x = w * (.1 + r() * .8), y = h * (.35 + r() * .4) - Math.sin((x / w) * Math.PI) * h * .18, rr = 30 + r() * 90;
    g.fillStyle = rg(g, x, y - rr * .3, 0, rr, [[0, hexA(col, .55)], [.55, hexA(mixHex(col, shade, .5), .35)], [1, hexA(shade, 0)]]);
    g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = lg(g, 0, 0, 0, h, [[0, 'rgba(255,240,220,.25)'], [1, hexA(shade, .5)]]); g.fillRect(0, 0, w, h);
  return CLOUDS[key] = c;
}
function drawSkyDusk(ctx, t, x0, y0, w, h, o = {}) {
  const sunY = o.sunY ?? y0 + h * .78, sunX = o.sunX ?? x0 + w * .62;
  ctx.fillStyle = lg(ctx, 0, y0, 0, y0 + h, [[0, '#2a1830'], [.35, '#7a3a42'], [.62, '#d8703e'], [.8, '#f7b25a'], [1, '#ffe2a0']]);
  ctx.fillRect(x0, y0, w, h);
  glow(ctx, sunX, sunY, w * .6, '#ffb060', .55, 'screen');
  glow(ctx, sunX, sunY, 160, '#fff2c0', .9, 'screen');
  ctx.fillStyle = '#fff6dc'; circ(ctx, sunX, sunY, 58); ctx.fill();
  // clouds with parallax drift
  const cl = o.clouds ?? 7;
  for (let i = 0; i < cl; i++) {
    const r = mulberry(100 + i);
    const cw = 600 + r() * 700, ch = cw * .3, depth = .4 + r() * .6;
    const cx = x0 + ((r() * w * 1.6 + t * 14 * depth) % (w * 1.6)) - w * .3, cy = y0 + h * (.08 + r() * .45);
    ctx.globalAlpha = .55 + r() * .4;
    ctx.drawImage(cloudSprite(200 + i, 900, 300, '#ffc890', '#5a2a40'), cx - cw / 2, cy - ch / 2, cw, ch);
  }
  ctx.globalAlpha = 1;
}
function drawSkyNight(ctx, t, x0, y0, w, h, o = {}) {
  ctx.fillStyle = lg(ctx, 0, y0, 0, y0 + h, [[0, '#04060e'], [.55, '#0c1428'], [.85, '#1c2540'], [1, '#3a3a52']]);
  ctx.fillRect(x0, y0, w, h);
  // milky way band
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  ctx.translate(x0 + w * .5, y0 + h * .35); ctx.rotate(-.5);
  ctx.fillStyle = rg(ctx, 0, 0, 0, w * .7, [[0, 'rgba(120,130,180,.22)'], [1, 'rgba(0,0,0,0)']]); ctx.scale(1, .18); ctx.fillRect(-w, -w, w * 2, w * 2);
  ctx.restore();
  const r = mulberry(77);
  for (let i = 0; i < 520; i++) {
    const x = x0 + r() * w, y = y0 + Math.pow(r(), 1.3) * h * .9, s = r() < .06 ? 2.6 : (.7 + r() * 1.3);
    const tw = .55 + .45 * Math.sin(t * (1 + r() * 4) + i);
    ctx.fillStyle = `rgba(${220 + r() * 35},${225 + r() * 30},255,${tw * (.4 + r() * .6)})`;
    ctx.fillRect(x, y, s, s);
    if (s > 2) glow(ctx, x + 1, y + 1, 10, '#c8d4ff', .3 * tw);
  }
  const mx = o.moonX ?? x0 + w * .72, my = o.moonY ?? y0 + h * .22;
  glow(ctx, mx, my, 420, '#7f93c8', .35, 'screen');
  ctx.fillStyle = rg(ctx, mx - 20, my - 20, 10, 70, [[0, '#fbf6e6'], [1, '#c9c6b8']]); circ(ctx, mx, my, 64); ctx.fill();
  ctx.fillStyle = 'rgba(120,120,110,.25)'; circ(ctx, mx + 18, my + 8, 14); ctx.fill(); circ(ctx, mx - 22, my + 20, 9); ctx.fill(); circ(ctx, mx - 5, my - 25, 11); ctx.fill();
  for (let i = 0; i < 3; i++) {   // thin moving clouds
    const r2 = mulberry(300 + i), cw = 900 + r2() * 500;
    const cx = x0 + ((r2() * w * 1.5 + t * 22) % (w * 1.5)) - w * .25, cy = y0 + h * (.15 + r2() * .3);
    ctx.globalAlpha = .35; ctx.drawImage(cloudSprite(500 + i, 900, 300, '#8090b8', '#101420'), cx - cw / 2, cy - cw * .12, cw, cw * .24);
  }
  ctx.globalAlpha = 1;
}

// mesa / butte silhouettes
function mesaLine(ctx, seed, x0, x1, base, hgt) {
  const r = mulberry(seed);
  ctx.beginPath(); ctx.moveTo(x0, base + 400);
  let x = x0; ctx.lineTo(x0, base - hgt * .2);
  while (x < x1) {
    const kind = r();
    if (kind < .35) {   // mesa: steep rise, flat top, steep fall
      const wTop = 120 + r() * 380, rise = 30 + r() * 40, hh = hgt * (.55 + r() * .45);
      ctx.lineTo(x + rise * .3, base - hh * .55); ctx.lineTo(x + rise, base - hh);
      ctx.lineTo(x + rise + wTop, base - hh + (r() - .5) * 10);
      ctx.lineTo(x + rise * 1.6 + wTop, base - hh * .5); ctx.lineTo(x + rise * 2.4 + wTop, base - hh * .15);
      x += rise * 2.4 + wTop;
    } else if (kind < .5) {   // butte/spire
      const ww = 40 + r() * 50, hh = hgt * (.6 + r() * .5);
      ctx.lineTo(x + 10, base - hh * .3); ctx.lineTo(x + 18, base - hh); ctx.lineTo(x + 18 + ww, base - hh); ctx.lineTo(x + 26 + ww, base - hh * .3); ctx.lineTo(x + 40 + ww, base - hh * .1);
      x += 40 + ww;
    } else {
      const ww = 80 + r() * 200; ctx.lineTo(x + ww, base - hgt * (.05 + r() * .2)); x += ww;
    }
  }
  ctx.lineTo(x1 + 400, base + 400); ctx.closePath();
}
function drawMesas(ctx, layers) {
  for (const L of layers) {
    mesaLine(ctx, L.seed, L.x0, L.x1, L.base, L.h);
    ctx.fillStyle = L.fill; ctx.fill();
    if (L.rim) { ctx.save(); ctx.clip(); ctx.fillStyle = lg(ctx, 0, L.base - L.h, 0, L.base, [[0, L.rim], [.4, 'rgba(0,0,0,0)']]); ctx.fillRect(L.x0, L.base - L.h - 10, L.x1 - L.x0, L.h + 10); ctx.restore(); }
    if (L.strata) {
      ctx.save(); mesaLine(ctx, L.seed, L.x0, L.x1, L.base, L.h); ctx.clip();
      for (let k = 0; k < 6; k++) { ctx.fillStyle = `rgba(0,0,0,${.06 + (k % 2) * .05})`; ctx.fillRect(L.x0, L.base - L.h + k * L.h * .12, L.x1 - L.x0, L.h * .04); }
      ctx.restore();
    }
  }
}
function drawHaze(ctx, y, h, col, a) {
  ctx.fillStyle = lg(ctx, 0, y - h, 0, y + h, [[0, hexA(col, 0)], [.5, hexA(col, a)], [1, hexA(col, 0)]]);
  ctx.fillRect(-3000, y - h, 6000, h * 2);
}

// ---------------------------------------------------------------------------- vegetation
function drawSage(ctx, x, y, s, t, col = '#6c7350', seed = 1, light = '#d8b070') {
  const r = mulberry(seed);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(30,15,10,.35)'; ell(ctx, 0, 4, 70, 12); ctx.fill();
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI / 2 + (r() - .5) * 2.4, len = 30 + r() * 45, sw = Math.sin(t * 1.8 + i) * 3;
    const bx = Math.cos(a) * len * .9 + sw, by = Math.sin(a) * len * .7;
    ctx.fillStyle = i % 3 ? col : mixHex(col, light, .35);
    ell(ctx, bx, by, 14 + r() * 12, 10 + r() * 8); ctx.fill();
  }
  ctx.restore();
}
function drawJuniper(ctx, x, y, s, t, seed = 2) {
  const r = mulberry(seed);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#3a2a1e'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-10, -60, 6, -110); ctx.stroke();
  for (let i = 0; i < 30; i++) {
    const a = r() * TAU, rr = r() * 70, sw = Math.sin(t * 1.3 + i * .3) * 4;
    ctx.fillStyle = i % 4 ? '#3d4a34' : '#5a6844';
    ell(ctx, Math.cos(a) * rr * 1.1 + sw, -120 + Math.sin(a) * rr * .8, 22 + r() * 18, 18 + r() * 12); ctx.fill();
  }
  ctx.restore();
}
function drawTumbleweed(ctx, x, y, rad, rot, col = '#a8865a') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.strokeStyle = col; ctx.lineWidth = 2;
  const r = mulberry(9);
  for (let i = 0; i < 40; i++) {
    ctx.globalAlpha = .5 + r() * .5;
    ctx.beginPath(); const a = r() * TAU, b = a + 1 + r() * 2;
    ctx.ellipse(0, 0, rad * (.5 + r() * .5), rad * (.4 + r() * .6), r() * TAU, a, b); ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------- structures
function drawPole(ctx, x, y, h, col = '#2a1c16') {
  ctx.fillStyle = col; ctx.fillRect(x - 7, y - h, 14, h);
  ctx.fillRect(x - 70, y - h + 30, 140, 10); ctx.fillRect(x - 50, y - h + 70, 100, 8);
  ctx.fillStyle = '#5a6a70'; for (const dx of [-60, -30, 30, 60]) { ctx.fillRect(x + dx - 3, y - h + 20, 6, 12); }
}
function wire(ctx, x1, y1, x2, y2, sag, col = 'rgba(20,12,10,.8)', t = 0) {
  ctx.strokeStyle = col; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag + Math.sin(t * 1.5) * 3, x2, y2); ctx.stroke();
}
function drawWindmill(ctx, x, y, s, t, col = '#20140f', speed = 1.2) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = col; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(-10, -420); ctx.moveTo(60, 0); ctx.lineTo(10, -420); ctx.stroke();
  ctx.lineWidth = 4;
  for (let k = 1; k < 5; k++) { const yy = -k * 84, ww = 60 - k * 12; ctx.beginPath(); ctx.moveTo(-ww, yy + 84); ctx.lineTo(ww - 12, yy); ctx.moveTo(ww, yy + 84); ctx.lineTo(-ww + 12, yy); ctx.stroke(); }
  ctx.translate(0, -430);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-140, -10); ctx.lineTo(-150, 30); ctx.closePath(); ctx.fill();
  ctx.rotate(t * speed);
  for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(10, -4); ctx.lineTo(110, -16); ctx.lineTo(110, 12); ctx.lineTo(10, 4); ctx.fill(); }
  ctx.strokeStyle = col; ctx.lineWidth = 5; circ(ctx, 0, 0, 70); ctx.stroke();
  ctx.restore();
}
// wooden / stucco house. x,y = ground center. opts: w,h, wall, roof, lit (0..1), porch, sign
function drawHouse(ctx, x, y, s, o = {}) {
  const w = o.w || 520, h = o.h || 300, wall = o.wall || '#b08a68', trim = o.trim || '#e8d8bc', roof = o.roof || '#4a2e24', L = o.light ?? 1;
  const lit = o.lit ?? 0, t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,10,8,.45)'; ell(ctx, 0, 6, w * .62, 22); ctx.fill();
  // walls with siding
  ctx.fillStyle = wall; ctx.fillRect(-w / 2, -h, w, h);
  if (o.siding !== false) {
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 2;
    for (let yy = -h + 18; yy < 0; yy += 18) { ctx.beginPath(); ctx.moveTo(-w / 2, yy); ctx.lineTo(w / 2, yy); ctx.stroke(); }
  }
  ctx.drawImage(stainTex('hs' + (o.seed || 1), 512, 256, o.seed || 1, '#2a1408', 60, .25), -w / 2, -h, w, h);
  // light gradient
  ctx.fillStyle = lg(ctx, -w / 2, 0, w / 2, 0, [[0, L > 0 ? 'rgba(0,0,0,.35)' : 'rgba(255,200,140,.12)'], [1, L > 0 ? 'rgba(255,200,140,.12)' : 'rgba(0,0,0,.35)']]);
  ctx.fillRect(-w / 2, -h, w, h);
  // roof
  ctx.fillStyle = roof;
  ctx.beginPath(); ctx.moveTo(-w / 2 - 40, -h + 6); ctx.lineTo(-w * .1, -h - h * .55); ctx.lineTo(w * .1, -h - h * .55); ctx.lineTo(w / 2 + 40, -h + 6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 3;
  for (let k = 1; k < 7; k++) { ctx.beginPath(); ctx.moveTo(-w / 2 - 40 + k * 6, -h + 6 - k * h * .08); ctx.lineTo(w / 2 + 40 - k * 6, -h + 6 - k * h * .08); ctx.stroke(); }
  ctx.fillStyle = hexA(o.rimCol || '#ffb870', .35); ctx.fillRect(-w / 2 - 40, -h + 2, w + 80, 6);
  // chimney / swamp cooler
  ctx.fillStyle = mixHex(wall, '#000', .3); ctx.fillRect(w * .22, -h - h * .5, 70, h * .32);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 0; k < 5; k++) ctx.fillRect(w * .22 + 6, -h - h * .5 + 8 + k * 14, 58, 5);
  // antenna
  ctx.strokeStyle = '#1a120e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-w * .25, -h - h * .3); ctx.lineTo(-w * .25, -h - h * .9); ctx.moveTo(-w * .25 - 40, -h - h * .8); ctx.lineTo(-w * .25 + 40, -h - h * .8); ctx.moveTo(-w * .25 - 28, -h - h * .7); ctx.lineTo(-w * .25 + 28, -h - h * .7); ctx.stroke();
  // windows
  const wins = o.windows || [[-w * .3, -h * .62], [w * .26, -h * .62]];
  wins.forEach(([wx, wy], i) => {
    const ww = 90, wh = 110, on = typeof lit === 'number' ? lit : lit[i] || 0;
    ctx.fillStyle = trim; ctx.fillRect(wx - ww / 2 - 8, wy - 8, ww + 16, wh + 16);
    ctx.fillStyle = on > 0 ? lg(ctx, 0, wy, 0, wy + wh, [[0, '#ffcf7a'], [1, '#d07a30']]) : lg(ctx, 0, wy, 0, wy + wh, [[0, '#2a2a34'], [1, '#141016']]);
    ctx.globalAlpha = 1; ctx.fillRect(wx - ww / 2, wy, ww, wh);
    if (on > 0) { ctx.globalAlpha = on; glow(ctx, wx, wy + wh / 2, 260, '#ffb050', .5 * on); ctx.globalAlpha = 1; }
    ctx.fillStyle = 'rgba(255,240,220,.18)'; ctx.beginPath(); ctx.moveTo(wx - ww / 2, wy + wh); ctx.lineTo(wx - ww / 2 + 30, wy); ctx.lineTo(wx - ww / 2 + 50, wy); ctx.lineTo(wx - ww / 2 + 20, wy + wh); ctx.fill();
    ctx.fillStyle = trim; ctx.fillRect(wx - 3, wy, 6, wh); ctx.fillRect(wx - ww / 2, wy + wh / 2 - 3, ww, 6);
    // curtain
    ctx.fillStyle = hexA(o.curtain || '#c9b48a', on > 0 ? .55 : .35);
    ctx.beginPath(); ctx.moveTo(wx - ww / 2, wy); ctx.quadraticCurveTo(wx - ww / 2 + 22 + Math.sin(t * 2 + i) * 6, wy + wh / 2, wx - ww / 2 + 12, wy + wh); ctx.lineTo(wx - ww / 2, wy + wh); ctx.fill();
  });
  // door + screen door
  if (o.door !== false) {
    const dx = o.doorX ?? 0;
    ctx.fillStyle = trim; ctx.fillRect(dx - 58, -200, 116, 200);
    ctx.fillStyle = mixHex(wall, '#2a1810', .6); ctx.fillRect(dx - 50, -192, 100, 192);
    ctx.fillStyle = 'rgba(30,40,40,.35)'; ctx.fillRect(dx - 46, -188, 92, 184);
    ctx.fillStyle = '#c8a050'; circ(ctx, dx + 36, -95, 5); ctx.fill();
  }
  // porch
  if (o.porch !== false) {
    ctx.fillStyle = mixHex(wall, '#000', .45); ctx.fillRect(-w / 2 - 30, -14, w + 60, 14);
    ctx.fillStyle = roof; ctx.fillRect(-w / 2 - 30, -250, w + 60, 16);
    ctx.fillStyle = mixHex(trim, '#000', .2); for (const px of [-w / 2 - 20, -w / 6, w / 6, w / 2 + 12]) ctx.fillRect(px, -236, 12, 224);
    ctx.fillStyle = lg(ctx, 0, -236, 0, -180, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-w / 2 - 30, -236, w + 60, 70);
  }
  ctx.restore();
}
function drawTrailer(ctx, x, y, s, o = {}) {
  const t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,10,8,.45)'; ell(ctx, 0, 4, 420, 18); ctx.fill();
  ctx.fillStyle = '#2a2220'; ctx.fillRect(-380, -40, 760, 40);
  ctx.fillStyle = lg(ctx, 0, -260, 0, -40, [[0, '#e6dcc6'], [1, '#b8ab90']]); rrect(ctx, -400, -260, 800, 222, 18); ctx.fill();
  ctx.fillStyle = o.stripe || '#5a7a8a'; ctx.fillRect(-400, -150, 800, 22); ctx.fillStyle = hexA(o.stripe || '#5a7a8a', .6); ctx.fillRect(-400, -120, 800, 8);
  ctx.strokeStyle = 'rgba(0,0,0,.1)'; ctx.lineWidth = 2; for (let xx = -390; xx < 400; xx += 14) { ctx.beginPath(); ctx.moveTo(xx, -255); ctx.lineTo(xx, -42); ctx.stroke(); }
  ctx.drawImage(stainTex('trs', 512, 256, 44, '#3a2010', 50, .3), -400, -260, 800, 222);
  for (const wx of [-280, 120, 250]) { ctx.fillStyle = '#c8c0a8'; ctx.fillRect(wx - 6, -226, 112, 82); ctx.fillStyle = (o.lit ? '#e8a050' : '#1e2228'); ctx.fillRect(wx, -220, 100, 70); ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(wx + 10, -220, 18, 70); }
  ctx.fillStyle = '#8a7e68'; ctx.fillRect(-120, -232, 80, 190); ctx.fillStyle = '#222'; circ(ctx, -52, -140, 4); ctx.fill();
  // steps
  ctx.fillStyle = '#6a5a48'; ctx.fillRect(-140, -40, 120, 14); ctx.fillRect(-130, -22, 100, 22);
  // awning flapping
  const fl = Math.sin(t * 6) * 4 + Math.sin(t * 13) * 2;
  ctx.fillStyle = '#7a3a2a'; ctx.beginPath(); ctx.moveTo(-160, -250); ctx.lineTo(20, -250); ctx.lineTo(30, -200 + fl); ctx.lineTo(-170, -200 + fl); ctx.fill();
  ctx.fillStyle = '#e8d8b8'; for (let k = 0; k < 5; k++) { ctx.fillRect(-160 + k * 40, -250, 18, 50 + fl * .7); }
  ctx.restore();
}
function drawPickup(ctx, x, y, s, o = {}) {
  const col = o.col || '#8a3a2a', t = o.t || 0, wheelRot = o.wheel || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  ctx.fillStyle = 'rgba(10,5,4,.5)'; ell(ctx, 0, 6, 330, 20); ctx.fill();
  const body = lg(ctx, 0, -230, 0, -40, [[0, mixHex(col, '#ffd0a0', .25)], [.5, col], [1, mixHex(col, '#000', .5)]]);
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.moveTo(-320, -60); ctx.lineTo(-320, -150); ctx.lineTo(-40, -150); ctx.lineTo(-20, -240); ctx.lineTo(140, -240); ctx.lineTo(190, -160); ctx.lineTo(310, -150); ctx.lineTo(320, -70); ctx.lineTo(300, -50); ctx.lineTo(-300, -50); ctx.closePath(); ctx.fill();
  ctx.fillStyle = lg(ctx, 0, -230, 0, -160, [[0, '#8fb0c0'], [1, '#2a3a48']]);
  ctx.beginPath(); ctx.moveTo(-6, -228); ctx.lineTo(130, -228); ctx.lineTo(172, -164); ctx.lineTo(-20, -164); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.moveTo(40, -228); ctx.lineTo(70, -228); ctx.lineTo(40, -164); ctx.lineTo(10, -164); ctx.fill();
  ctx.fillStyle = mixHex(col, '#000', .3); ctx.fillRect(66, -228, 8, 64);
  ctx.fillStyle = '#c8c8c0'; ctx.fillRect(300, -90, 26, 30); ctx.fillRect(-326, -90, 14, 30);
  ctx.fillStyle = '#ffe8b0'; ctx.fillRect(306, -128, 18, 22);
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 3; ctx.strokeRect(-30, -150, 1, 95);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-320, -150, 280, 10);
  // dust/rust stains
  ctx.drawImage(stainTex('pk', 512, 256, 12, '#c8a070', 40, .35), -320, -240, 640, 190);
  for (const wx of [-200, 210]) {
    ctx.fillStyle = '#141010'; circ(ctx, wx, -44, 50); ctx.fill();
    ctx.fillStyle = '#7a7a78'; circ(ctx, wx, -44, 24); ctx.fill();
    ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 4;
    for (let k = 0; k < 5; k++) { const a = wheelRot + k * TAU / 5; ctx.beginPath(); ctx.moveTo(wx, -44); ctx.lineTo(wx + Math.cos(a) * 22, -44 + Math.sin(a) * 22); ctx.stroke(); }
  }
  ctx.restore();
}
function drawWaterTower(ctx, x, y, s, col = '#3a2a22') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = col; ctx.lineWidth = 8;
  for (const lx of [-70, -25, 25, 70]) { ctx.beginPath(); ctx.moveTo(lx * 1.3, 0); ctx.lineTo(lx, -300); ctx.stroke(); }
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-90, -100); ctx.lineTo(90, -200); ctx.moveTo(90, -100); ctx.lineTo(-90, -200); ctx.stroke();
  ctx.fillStyle = col; rrect(ctx, -110, -460, 220, 170, 10); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-118, -460); ctx.lineTo(0, -520); ctx.lineTo(118, -460); ctx.fill();
  ctx.restore();
}
function drawFence(ctx, x0, x1, y, s, col = '#3a2a1e') {
  ctx.strokeStyle = col; ctx.lineWidth = 6 * s;
  for (let x = x0; x < x1; x += 90 * s) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3, y - 80 * s); ctx.stroke(); }
  ctx.lineWidth = 2 * s;
  for (const k of [.3, .6, .85]) { ctx.beginPath(); ctx.moveTo(x0, y - 80 * s * k); ctx.lineTo(x1, y - 80 * s * k + 4); ctx.stroke(); }
}
function drawMailbox(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#3a2a1e'; ctx.fillRect(-6, -120, 12, 120);
  ctx.fillStyle = '#7a8088'; rrect(ctx, -40, -160, 80, 44, 20); ctx.fill();
  ctx.fillStyle = '#b02a20'; ctx.fillRect(36, -170, 6, 30);
  ctx.restore();
}
function drawClothesline(ctx, x0, x1, y, t, s = 1) {
  wire(ctx, x0, y, x1, y, 30, 'rgba(40,30,25,.8)', t);
  const cols = ['#d8c8a8', '#7a8aa0', '#b05a40', '#e8e0d0', '#5a6a50'];
  for (let i = 0; i < 5; i++) {
    const u = (i + .5) / 5, x = lerp(x0, x1, u), yy = y + Math.sin(u * Math.PI) * 30;
    const sw = Math.sin(t * 3 + i) * 10 + Math.sin(t * 7.3 + i * 2) * 4;
    ctx.fillStyle = cols[i];
    ctx.beginPath(); ctx.moveTo(x - 40 * s, yy); ctx.lineTo(x + 40 * s, yy); ctx.lineTo(x + 40 * s + sw, yy + 100 * s); ctx.lineTo(x - 40 * s + sw * 1.2, yy + 96 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(x - 40 * s, yy, 80 * s, 8);
  }
}
function drawDog(ctx, x, y, s, t, tail = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#5a3a24';
  ell(ctx, 0, -60, 70, 30); ctx.fill();
  ctx.fillRect(-55, -60, 12, 60); ctx.fillRect(-30, -60, 12, 60); ctx.fillRect(35, -60, 12, 60); ctx.fillRect(50, -60, 12, 60);
  ell(ctx, 78, -88, 26, 22); ctx.fill(); ell(ctx, 100, -80, 18, 10); ctx.fill();
  ctx.beginPath(); ctx.moveTo(70, -104); ctx.lineTo(62, -126); ctx.lineTo(82, -108); ctx.fill();
  ctx.strokeStyle = '#5a3a24'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-66, -70); ctx.quadraticCurveTo(-90, -100 + Math.sin(t * 14) * 10 * tail, -100, -110 + Math.sin(t * 14) * 20 * tail); ctx.stroke();
  ctx.restore();
}
function drawBird(ctx, x, y, s, t, ph = 0) {
  const f = Math.sin(t * 8 + ph);
  ctx.strokeStyle = 'rgba(20,10,10,.8)'; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.moveTo(x - 18 * s, y - f * 8 * s); ctx.quadraticCurveTo(x - 8 * s, y - 4 * s, x, y); ctx.quadraticCurveTo(x + 8 * s, y - 4 * s, x + 18 * s, y - f * 8 * s); ctx.stroke();
}

// ---------------------------------------------------------------------------- interior props
function drawWindowFrame(ctx, x, y, w, h, o = {}) {
  ctx.fillStyle = o.frame || '#5a4030';
  ctx.fillRect(x - 16, y - 16, w + 32, h + 32);
  ctx.fillStyle = o.outside || '#f6c47a'; ctx.fillRect(x, y, w, h);
  if (o.drawOutside) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); o.drawOutside(); ctx.restore(); }
  ctx.fillStyle = o.frame || '#5a4030'; ctx.fillRect(x + w / 2 - 5, y, 10, h); ctx.fillRect(x, y + h / 2 - 5, w, 10);
  if (o.blinds) {
    for (let yy = y; yy < y + h * o.blinds; yy += 22) { ctx.fillStyle = 'rgba(210,190,150,.92)'; ctx.fillRect(x - 6, yy, w + 12, 14); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x - 6, yy + 12, w + 12, 2); }
  }
}
function drawShelfItems(ctx, x, y, w, seed, t) {
  const r = mulberry(seed);
  ctx.fillStyle = '#4a3222'; ctx.fillRect(x, y, w, 14);
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x, y + 14, w, 10);
  let cx = x + 10;
  while (cx < x + w - 40) {
    const k = r(), iw = 30 + r() * 50, ih = 40 + r() * 90;
    if (k < .4) {   // jar
      ctx.fillStyle = `rgba(${150 + r() * 80},${120 + r() * 60},${60 + r() * 40},.75)`; rrect(ctx, cx, y - ih, iw, ih, 8); ctx.fill();
      ctx.fillStyle = '#6a6058'; ctx.fillRect(cx + 3, y - ih - 8, iw - 6, 10);
      ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(cx + 5, y - ih + 6, 6, ih - 14);
    } else if (k < .7) {   // can / box
      ctx.fillStyle = ['#8a2a20', '#2a4a6a', '#c8a050', '#5a6a3a'][(r() * 4) | 0]; ctx.fillRect(cx, y - ih * .7, iw, ih * .7);
      ctx.fillStyle = 'rgba(255,240,200,.5)'; ctx.fillRect(cx + 4, y - ih * .5, iw - 8, ih * .2);
    } else {   // bottle
      ctx.fillStyle = `rgba(${60 + r() * 60},${90 + r() * 60},60,.7)`; rrect(ctx, cx, y - ih, iw * .6, ih, 6); ctx.fill(); ctx.fillRect(cx + iw * .2, y - ih - 22, iw * .2, 24);
    }
    cx += iw + 6 + r() * 14;
  }
}
function drawCeilingFan(ctx, x, y, s, t, speed = 2.5) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#2a1e16'; ctx.fillRect(-5, -120, 10, 110); ell(ctx, 0, 0, 40, 18); ctx.fill();
  for (let i = 0; i < 4; i++) {
    const a = t * speed + i * TAU / 4;
    const ex = Math.cos(a) * 260, ey = Math.sin(a) * 40;
    ctx.fillStyle = '#4a3224';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(ex - Math.sin(a) * 30, ey + 6); ctx.lineTo(ex + Math.sin(a) * 30, ey - 6); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function drawBed(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#3a2618'; ctx.fillRect(-380, -260, 30, 260); ctx.fillRect(350, -180, 30, 180);
  ctx.fillStyle = o.sheet || '#d8d0c0'; rrect(ctx, -360, -170, 720, 90, 30); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(-360, -110, 720, 30);
  ctx.fillStyle = o.blanket || '#7a4a3a'; ctx.beginPath(); ctx.moveTo(-100, -175); ctx.bezierCurveTo(100, -190, 300, -165, 365, -150); ctx.lineTo(380, -40); ctx.lineTo(-110, -40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f0e8d8'; rrect(ctx, -340, -210, 190, 70, 30); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------- hospital
function drawMonitor(ctx, x, y, s, t, o = {}) {
  const w = 360, h = 260, col = o.col || '#5aff8a', alarm = o.alarm || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#c8c4b8'; rrect(ctx, -w / 2 - 24, -h / 2 - 24, w + 48, h + 60, 18); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-w / 2 - 24, h / 2 + 10, w + 48, 26);
  ctx.fillStyle = '#04120a'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip();
  // grid
  ctx.strokeStyle = 'rgba(80,255,140,.08)'; ctx.lineWidth = 1;
  for (let xx = -w / 2; xx < w / 2; xx += 20) { ctx.beginPath(); ctx.moveTo(xx, -h / 2); ctx.lineTo(xx, h / 2); ctx.stroke(); }
  for (let yy = -h / 2; yy < h / 2; yy += 20) { ctx.beginPath(); ctx.moveTo(-w / 2, yy); ctx.lineTo(w / 2, yy); ctx.stroke(); }
  // ECG trace: one complex per kick (beat-synced)
  const flat = o.flat || 0;
  const ecg = (tt) => {
    const k = lastKick(tt); if (k == null) return 0;
    const p = (tt - k);
    let v = 0;
    v += .15 * Math.exp(-Math.pow((p - .05) / .02, 2));
    v -= .2 * Math.exp(-Math.pow((p - .095) / .008, 2));
    v += 1.0 * Math.exp(-Math.pow((p - .11) / .009, 2));
    v -= .35 * Math.exp(-Math.pow((p - .13) / .01, 2));
    v += .25 * Math.exp(-Math.pow((p - .26) / .04, 2));
    return v * (1 - flat);
  };
  const span = 2.2, sweepX = ((t % span) / span) * w - w / 2;
  ctx.strokeStyle = alarm > .5 ? '#ff5a5a' : col; ctx.lineWidth = 4; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 14;
  ctx.beginPath();
  for (let xx = -w / 2; xx <= w / 2; xx += 3) {
    let tt = t - ((sweepX - xx + w) % w) / w * span;
    const yy = -30 - ecg(tt) * 80 + Math.sin(tt * 40) * 1.5;
    if (Math.abs(xx - sweepX) < 6) { ctx.stroke(); ctx.beginPath(); ctx.moveTo(xx + 6, yy); continue; }
    xx === -w / 2 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy);
  }
  ctx.stroke();
  // SpO2 pleth
  ctx.strokeStyle = '#5ad8ff'; ctx.shadowColor = '#5ad8ff'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let xx = -w / 2; xx <= w / 2 - 110; xx += 4) { const tt = t - (w / 2 - xx) / w; const yy = 70 - Math.max(0, Math.sin((tt / BEAT) * TAU)) * 26 * (1 - flat); xx === -w / 2 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy); }
  ctx.stroke(); ctx.shadowBlur = 0;
  ctx.font = '700 46px "JetBrains Mono"'; ctx.fillStyle = alarm > .5 && (t * 4 % 1) < .5 ? '#ff5a5a' : col; ctx.textAlign = 'right';
  ctx.fillText(o.hr ?? '136', w / 2 - 12, -h / 2 + 50);
  ctx.font = '700 40px "JetBrains Mono"'; ctx.fillStyle = (o.spo2 ?? 99) < 90 && (t * 3 % 1) < .5 ? '#ff7070' : '#5ad8ff';
  ctx.fillText(String(o.spo2 ?? 88), w / 2 - 12, h / 2 - 30);
  ctx.font = '500 18px "JetBrains Mono"'; ctx.fillStyle = 'rgba(160,255,200,.6)'; ctx.textAlign = 'left';
  ctx.fillText('HR', -w / 2 + 10, -h / 2 + 24); ctx.fillText('SpO2', w / 2 - 100, h / 2 - 76);
  ctx.restore();
  glow(ctx, 0, 0, w, alarm > .5 ? '#ff3030' : '#30ff90', .08 + alarm * .1);
  // buttons
  ctx.fillStyle = '#8a8478'; for (let k = 0; k < 5; k++) { circ(ctx, -w / 2 + 30 + k * 40, h / 2 + 22, 8); ctx.fill(); }
  ctx.fillStyle = alarm > .5 && (t * 4 % 1) < .5 ? '#ff2020' : '#401010'; circ(ctx, w / 2 - 20, h / 2 + 22, 9); ctx.fill();
  ctx.restore();
}
function drawIV(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#9a9a98'; ctx.fillRect(-5, -900, 10, 900); ctx.fillRect(-80, -900, 160, 8);
  ctx.fillStyle = 'rgba(220,235,240,.55)'; rrect(ctx, -60, -880, 80, 140, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(200,225,235,.4)'; ctx.fillRect(-54, -830, 68, 84);
  const dp = (t * 1.5) % 1;
  ctx.fillStyle = 'rgba(220,240,255,.9)'; circ(ctx, -20, -700 + dp * 40, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(220,235,240,.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-20, -720); ctx.bezierCurveTo(-30, -500, 120, -400, 200, -260); ctx.stroke();
  ctx.restore();
}
function drawFluoro(ctx, x, y, w, h, on) {
  ctx.fillStyle = '#5a5e5c'; ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  ctx.fillStyle = on > .5 ? lg(ctx, 0, y, 0, y + h, [[0, '#f4fff8'], [1, '#c8e8dc']]) : '#3a403e';
  ctx.fillRect(x, y, w, h);
  if (on > .1) glow(ctx, x + w / 2, y + h / 2, w * .9, '#c8ffe8', .35 * on);
}
function drawXrayFilm(ctx, x, y, w, h, t, white = .8, glowA = 1) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = rg(ctx, 0, 0, 40, w, [[0, `rgba(230,250,255,${glowA})`], [1, `rgba(150,200,230,${glowA * .8})`]]);
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = '#0a1418'; ctx.fillRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40);
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); ctx.clip();
  // ribs
  ctx.strokeStyle = 'rgba(210,230,240,.55)'; ctx.lineWidth = w * .022;
  for (let k = 0; k < 9; k++) {
    const yy = -h * .32 + k * h * .075;
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, yy); ctx.bezierCurveTo(sd * w * .2, yy - h * .05, sd * w * .38, yy + h * .02, sd * w * .36, yy + h * .12); ctx.stroke(); }
  }
  ctx.fillStyle = 'rgba(220,235,245,.7)'; ctx.fillRect(-w * .03, -h * .45, w * .06, h * .9);
  // lungs: dark when healthy, white-out (fluid) as `white` grows
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.translate(sd * w * .18, h * .02); ctx.scale(w / 1500, h / 1700);
    lungPath(ctx, sd); ctx.fillStyle = `rgba(${lerp(10, 220, white)},${lerp(20, 235, white)},${lerp(30, 240, white)},${.55 + white * .35})`; ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(230,240,250,.6)'; ell(ctx, w * .06, h * .18, w * .12, h * .12); ctx.fill();   // heart
  ctx.fillStyle = 'rgba(230,240,250,.35)'; ctx.font = `700 ${w * .06}px "JetBrains Mono"`; ctx.fillText('R', -w * .4, -h * .36);
  ctx.restore();
  ctx.restore();
}
function drawGurney(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  ctx.fillStyle = '#8a8a88'; ctx.fillRect(-300, -170, 600, 14);
  ctx.strokeStyle = '#6a6a68'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-260, -160); ctx.lineTo(-240, -20); ctx.moveTo(260, -160); ctx.lineTo(240, -20); ctx.stroke();
  ctx.fillStyle = '#222'; circ(ctx, -240, -14, 16); ctx.fill(); circ(ctx, 240, -14, 16); ctx.fill();
  ctx.fillStyle = '#e6e8e8'; rrect(ctx, -300, -220, 600, 56, 20); ctx.fill();
  ctx.fillStyle = '#9ab8c8'; ctx.beginPath(); ctx.moveTo(-170, -224); ctx.bezierCurveTo(0, -270, 200, -250, 300, -226); ctx.lineTo(300, -170); ctx.lineTo(-170, -170); ctx.fill();
  if (o.patient) {
    ctx.save(); ctx.translate(-220, -250); ctx.rotate(-1.45);
    drawHead(ctx, Object.assign({ s: .45, light: 1, eye: .25, mouth: .4, pale: .7, sweat: .6, mask: 1, maskFog: .5, blink: false }, o.patient));
    ctx.restore();
  }
  ctx.restore();
}
