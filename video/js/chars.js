// ============================================================================ characters & anatomy
'use strict';
const HEAD_DEF = {
  x: 0, y: 0, s: 1, rot: 0, skin: '#c98a62', shade: '#7f4a33', hair: '#2a1a12', hairStyle: 'short',
  iris: '#4a2e1c', eye: 1, fear: 0, angry: 0, mouth: 0, mouthW: 0, smile: 0, frown: 0, look: [0, 0],
  sweat: 0, pale: 0, flush: 0, tired: 0, light: 1, lightCol: '#ffcf8a', rim: .6, stubble: 0, t: 0,
  blink: true, seed: 1, squint: 0, mask: 0, maskFog: 0, cap: null, female: false, lipCol: '#a35a4a', ageLines: 0,
  turn: 0, glasses: false, beard: 0,
};

function facePath(ctx, f = 0) {
  const w = f ? 86 : 92;
  ctx.beginPath();
  ctx.moveTo(0, -130);
  ctx.bezierCurveTo(64, -130, w, -92, w, -32);
  ctx.bezierCurveTo(w, 22, 86, 58, 62, 88);
  ctx.bezierCurveTo(42, 110, 22, 120, 0, 120);
  ctx.bezierCurveTo(-22, 120, -42, 110, -62, 88);
  ctx.bezierCurveTo(-86, 58, -w, 22, -w, -32);
  ctx.bezierCurveTo(-w, -92, -64, -130, 0, -130);
  ctx.closePath();
}

function blinkAmt(t, seed) {
  // deterministic blinks ~ every 2.4–4s, 0.13s long
  const period = 2.6 + hash(seed) * 1.6, ph = (t + hash(seed + 1) * period) % period;
  if (ph < 0.13) return Math.sin(ph / 0.13 * Math.PI);
  return 0;
}

function drawHead(ctx, o) {
  const d = Object.assign({}, HEAD_DEF, o);
  const L = d.light;
  ctx.save();
  ctx.translate(d.x, d.y); ctx.rotate(d.rot); ctx.scale(d.s, d.s);
  const turnX = d.turn * 18;   // fake 3/4 turn: features shift

  // neck
  ctx.fillStyle = lg(ctx, -45, 0, 45, 0, [[0, L > 0 ? d.shade : d.skin], [1, L > 0 ? d.skin : d.shade]]);
  ctx.beginPath(); ctx.moveTo(-44, 50); ctx.lineTo(-50, 200); ctx.lineTo(50, 200); ctx.lineTo(44, 50); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = lg(ctx, 0, 60, 0, 170, [[0, 'rgba(30,14,8,.6)'], [1, 'rgba(30,14,8,0)']]); ctx.fillRect(-60, 50, 120, 150); ctx.restore();

  // back hair
  if (d.hairStyle === 'long') {
    ctx.fillStyle = lg(ctx, 0, -150, 0, 230, [[0, d.hair], [1, mixHex(d.hair, '#000000', .45)]]);
    ctx.beginPath(); ctx.moveTo(-104, -40); ctx.bezierCurveTo(-130, 60, -120, 170, -90, 235); ctx.lineTo(90, 235);
    ctx.bezierCurveTo(120, 170, 130, 60, 104, -40); ctx.closePath(); ctx.fill();
  }
  if (d.hairStyle === 'bun') {
    ctx.fillStyle = mixHex(d.hair, '#000000', .2); circ(ctx, 0, -150, 52); ctx.fill();
  }

  // ears
  for (const sx of [-1, 1]) {
    ctx.fillStyle = sx * L > 0 ? d.skin : mixHex(d.skin, d.shade, .5);
    ell(ctx, sx * 89 + turnX * .3, 6, 15, 28); ctx.fill();
    ctx.fillStyle = hexA(d.shade, .55); ell(ctx, sx * 91 + turnX * .3, 8, 7, 16); ctx.fill();
  }

  // face base
  facePath(ctx, d.female); ctx.fillStyle = d.skin; ctx.fill();
  ctx.save(); facePath(ctx, d.female); ctx.clip();
  // form shading
  ctx.fillStyle = lg(ctx, -100 * L, 0, 100 * L, 0, [[0, hexA(d.shade, .85)], [.42, hexA(d.shade, .12)], [.7, 'rgba(0,0,0,0)']]);
  ctx.fillRect(-120, -160, 240, 300);
  ctx.fillStyle = lg(ctx, 0, 40, 0, 125, [[0, 'rgba(0,0,0,0)'], [1, hexA(d.shade, .55)]]); ctx.fillRect(-120, 40, 240, 90);
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = rg(ctx, 50 * L, -50, 0, 120, [[0, hexA(d.lightCol, .32)], [1, hexA(d.lightCol, 0)]]); ctx.fillRect(-120, -160, 240, 300);
  ctx.globalCompositeOperation = 'source-over';
  // eye sockets
  for (const sx of [-1, 1]) {
    ctx.fillStyle = rg(ctx, sx * 36 + turnX, -6, 0, 44, [[0, hexA('#3a1a12', .18 + d.tired * .4)], [1, hexA('#3a1a12', 0)]]);
    ctx.fillRect(sx * 36 + turnX - 50, -60, 100, 100);
  }
  // fever flush
  if (d.flush > 0) for (const sx of [-1, 1]) {
    ctx.fillStyle = rg(ctx, sx * 52 + turnX, 34, 0, 48, [[0, `rgba(220,70,60,${d.flush * .4})`], [1, 'rgba(220,70,60,0)']]);
    ctx.fillRect(sx * 52 + turnX - 50, -20, 100, 100);
  }
  // stubble / beard
  if (d.stubble > 0) {
    const r = mulberry(d.seed + 40);
    ctx.fillStyle = hexA('#1a100a', .22 * d.stubble);
    for (let i = 0; i < 420; i++) {
      const a = r() * Math.PI, rr = 60 + r() * 60, x = Math.cos(a) * rr * .85, y = 30 + Math.sin(a) * rr * .75;
      if (y < 40 || Math.abs(x) < 30 && y < 70 && y > 48) continue;
      ctx.fillRect(x + turnX * .5, y, 1.6, 1.6);
    }
  }
  // pallor
  if (d.pale > 0) {
    ctx.globalCompositeOperation = 'color'; ctx.fillStyle = `rgba(150,165,150,${d.pale * .55})`; ctx.fillRect(-120, -160, 240, 300);
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(80,95,90,${d.pale * .18})`; ctx.fillRect(-120, -160, 240, 300);
    ctx.globalCompositeOperation = 'source-over';
  }
  // age lines
  if (d.ageLines > 0) {
    ctx.strokeStyle = hexA(d.shade, .35 * d.ageLines); ctx.lineWidth = 2;
    for (const yy of [-78, -68]) { ctx.beginPath(); ctx.moveTo(-40, yy); ctx.quadraticCurveTo(0, yy - 6, 40, yy); ctx.stroke(); }
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 26 + turnX, 42); ctx.quadraticCurveTo(sx * 40 + turnX, 62, sx * 36 + turnX, 82); ctx.stroke(); }
  }
  ctx.restore();

  // nose
  const nx = turnX * 1.1;
  ctx.strokeStyle = hexA(d.shade, .7); ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(nx - L * 7, -14); ctx.quadraticCurveTo(nx - L * 13, 16, nx - L * 15, 30); ctx.stroke();
  ctx.fillStyle = hexA(d.shade, .45); ell(ctx, nx, 38, 22, 9); ctx.fill();
  ctx.fillStyle = hexA('#2a1008', .75); ell(ctx, nx - 9, 38, 5.5, 3.2, .3); ctx.fill(); ell(ctx, nx + 9, 38, 5.5, 3.2, -.3); ctx.fill();
  ctx.fillStyle = hexA(d.lightCol, .35); ell(ctx, nx + L * 4, 24, 7, 6); ctx.fill();

  // eyes
  let open = d.eye;
  if (d.blink) open *= 1 - blinkAmt(d.t, d.seed);
  for (const sx of [-1, 1]) drawEye(ctx, sx * 36 + turnX, -6, sx, open, d);

  // brows
  ctx.lineCap = 'round';
  for (const sx of [-1, 1]) {
    const inY = -44 - d.fear * 14 + d.angry * 12 + d.tired * 3, outY = -48 + d.fear * 4 - d.angry * 4;
    ctx.strokeStyle = mixHex(d.hair, '#000000', .25); ctx.lineWidth = d.female ? 6 : 9;
    ctx.beginPath(); ctx.moveTo(sx * 13 + turnX, inY);
    ctx.quadraticCurveTo(sx * 38 + turnX, (inY + outY) / 2 - 9, sx * 62 + turnX, outY + 4); ctx.stroke();
  }
  if (d.fear > .3 || d.angry > .3) {   // worry wrinkles
    ctx.strokeStyle = hexA(d.shade, .35 * Math.max(d.fear, d.angry)); ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-8 + turnX, -52); ctx.lineTo(-4 + turnX, -38); ctx.moveTo(8 + turnX, -52); ctx.lineTo(4 + turnX, -38); ctx.stroke();
  }

  // mouth
  const mx = turnX * .9, my = 68;
  if (d.mouth > .04) {
    const mw = 22 + d.mouthW * 16 + d.mouth * 5, mh = 3 + d.mouth * 27;
    ctx.save();
    ell(ctx, mx, my + mh * .35, mw, mh); ctx.fillStyle = rg(ctx, mx, my + mh * .5, 0, mw, [[0, '#120404'], [1, '#3a0e0c']]); ctx.fill();
    ell(ctx, mx, my + mh * .35, mw, mh); ctx.clip();
    ctx.fillStyle = '#e8dccc'; ctx.fillRect(mx - mw, my + mh * .35 - mh - 2, mw * 2, 8);
    ctx.fillStyle = '#8a3a3a'; ell(ctx, mx, my + mh * 1.25, mw * .7, mh * .45); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = d.lipCol; ctx.lineWidth = 4.5; ell(ctx, mx, my + mh * .35, mw + 2, mh + 2); ctx.stroke();
    ctx.fillStyle = hexA(d.lightCol, .25); ell(ctx, mx, my + mh * 1.42, mw * .5, 3); ctx.fill();
  } else {
    const c = -d.smile * 10 + d.frown * 9;
    ctx.strokeStyle = mixHex(d.lipCol, '#3a1a12', .4); ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(mx - 24, my + d.frown * 4); ctx.quadraticCurveTo(mx, my + c, mx + 24, my + d.frown * 4); ctx.stroke();
    ctx.fillStyle = hexA(d.female ? d.lipCol : d.shade, d.female ? .6 : .35); ell(ctx, mx, my + 9, 15, 4.5); ctx.fill();
  }

  // front hair
  drawHairFront(ctx, d);

  // sweat
  if (d.sweat > 0) {
    const r = mulberry(d.seed + 7);
    for (let i = 0; i < 7; i++) {
      const x0 = (r() * 2 - 1) * 70, y0 = -95 + r() * 60, sp = .25 + r() * .35, ph = r();
      const k = (d.t * sp + ph) % 1, y = y0 + k * 70 + (x0 * x0) * .004 * 20, a = d.sweat * Math.sin(k * Math.PI);
      ctx.fillStyle = `rgba(230,240,245,${a * .55})`;
      ctx.beginPath(); ctx.moveTo(x0, y - 9); ctx.quadraticCurveTo(x0 + 5, y, x0, y + 5); ctx.quadraticCurveTo(x0 - 5, y, x0, y - 9); ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${a * .9})`; circ(ctx, x0 - 1, y, 1.6); ctx.fill();
    }
    ctx.save(); facePath(ctx); ctx.clip(); ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(200,220,230,${d.sweat * .08})`; ctx.fillRect(-100, -140, 200, 140); ctx.restore();
  }

  // rim light
  if (d.rim > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(L > 0 ? 30 : -140, -170, 110, 420); ctx.clip();
    facePath(ctx); ctx.strokeStyle = hexA(d.lightCol, d.rim); ctx.lineWidth = 5; ctx.globalCompositeOperation = 'screen'; ctx.stroke();
    ctx.restore();
  }
  if (d.mask > 0) drawO2Mask(ctx, d);
  ctx.restore();
}

function drawEye(ctx, cx, cy, sx, open, d) {
  const w = 24, wide = 1 + d.fear * .45, h = 12.5 * open * wide * (1 - d.squint * .45);
  const lid = mixHex(d.hair, '#1a0d08', .5);
  // crease
  ctx.strokeStyle = hexA(d.shade, .4); ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(cx - w * .9, cy - 4); ctx.quadraticCurveTo(cx, cy - 26 - d.fear * 6, cx + w * .95, cy - 3); ctx.stroke();
  if (h < 1.5) {
    ctx.strokeStyle = lid; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - w, cy); ctx.quadraticCurveTo(cx, cy + 5, cx + w, cy - sx * 0); ctx.stroke();
    return;
  }
  const tilt = -2.5;
  const path = () => {
    ctx.beginPath(); ctx.moveTo(cx - w, cy + (sx < 0 ? tilt : 0));
    ctx.quadraticCurveTo(cx, cy - h * 2, cx + w, cy + (sx > 0 ? tilt : 0));
    ctx.quadraticCurveTo(cx, cy + h * 1.25, cx - w, cy + (sx < 0 ? tilt : 0)); ctx.closePath();
  };
  ctx.save(); path(); ctx.fillStyle = d.pale > .3 ? '#e6e1d6' : '#efe5da'; ctx.fill(); ctx.clip();
  if (d.tired > .2 || d.flush > .2) { ctx.fillStyle = `rgba(200,80,70,${Math.max(d.tired, d.flush) * .22})`; ctx.fillRect(cx - w, cy - 30, w * 2, 60); }
  const ix = cx + d.look[0] * 9, iy = cy + d.look[1] * 5 + 1, ir = 10.5;
  ctx.fillStyle = rg(ctx, ix, iy, 2, ir, [[0, mixHex(d.iris, '#ffffff', .25)], [.75, d.iris], [1, mixHex(d.iris, '#000000', .6)]]);
  circ(ctx, ix, iy, ir); ctx.fill();
  ctx.fillStyle = '#080404'; circ(ctx, ix, iy, 4.8 - d.fear * 1.2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.95)'; circ(ctx, ix - 3.5, iy - 4, 2.8); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; circ(ctx, ix + 3.5, iy + 3, 1.3); ctx.fill();
  ctx.fillStyle = lg(ctx, 0, cy - h * 1.2, 0, cy, [[0, 'rgba(40,20,10,.55)'], [1, 'rgba(40,20,10,0)']]); ctx.fillRect(cx - w, cy - h * 2, w * 2, h * 2);
  ctx.restore();
  // lid line
  ctx.strokeStyle = lid; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - w, cy + (sx < 0 ? tilt : 0)); ctx.quadraticCurveTo(cx, cy - h * 2, cx + w, cy + (sx > 0 ? tilt : 0)); ctx.stroke();
  ctx.lineWidth = 2.4;
  for (let k = 0; k < 3; k++) {
    const u = .62 + k * .14, px = sx > 0 ? lerp(cx, cx + w, u) : lerp(cx, cx - w, u);
    const py = cy - h * 2 * (1 - u * u) * .5 - 1;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + sx * 6, py - 5); ctx.stroke();
  }
  ctx.strokeStyle = hexA(d.shade, .45); ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(cx - w + 3, cy + 1); ctx.quadraticCurveTo(cx, cy + h * 1.25 + 1, cx + w - 3, cy + 1); ctx.stroke();
}

function drawHairFront(ctx, d) {
  const hs = d.hairStyle, hair = d.hair;
  const g = lg(ctx, -100, -150, 100, -40, [[0, mixHex(hair, '#000000', .3)], [.5, hair], [1, mixHex(hair, '#000000', .45)]]);
  ctx.fillStyle = g;
  if (hs === 'cap') {
    ctx.fillStyle = lg(ctx, 0, -170, 0, -50, [[0, mixHex(d.cap, '#ffffff', .2)], [1, mixHex(d.cap, '#000000', .25)]]);
    ctx.beginPath(); ctx.moveTo(-100, -40); ctx.bezierCurveTo(-110, -150, -50, -170, 0, -168); ctx.bezierCurveTo(50, -170, 110, -150, 100, -40);
    ctx.bezierCurveTo(60, -62, -60, -62, -100, -40); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.lineWidth = 3;
    for (const x of [-50, -10, 30, 60]) { ctx.beginPath(); ctx.moveTo(x, -160); ctx.quadraticCurveTo(x + 10, -110, x - 5, -64); ctx.stroke(); }
    return;
  }
  ctx.beginPath();
  ctx.moveTo(-97, -6);
  ctx.bezierCurveTo(-112, -112, -56, -158, 4, -156);
  ctx.bezierCurveTo(66, -156, 114, -112, 97, -6);
  if (hs === 'messy') {
    ctx.bezierCurveTo(92, -46, 80, -70, 66, -82); ctx.lineTo(70, -54); ctx.lineTo(40, -88); ctx.lineTo(34, -60); ctx.lineTo(8, -94);
    ctx.lineTo(-4, -64); ctx.lineTo(-30, -96); ctx.lineTo(-44, -66); ctx.lineTo(-62, -88); ctx.bezierCurveTo(-82, -66, -92, -40, -97, -6);
  } else if (hs === 'long') {
    ctx.bezierCurveTo(100, 60, 98, 140, 104, 170); ctx.lineTo(80, 170); ctx.bezierCurveTo(84, 60, 70, -40, 40, -86);
    ctx.bezierCurveTo(0, -70, -40, -96, -66, -78); ctx.bezierCurveTo(-82, -30, -86, 60, -82, 170); ctx.lineTo(-104, 170); ctx.bezierCurveTo(-98, 120, -100, 40, -97, -6);
  } else if (hs === 'bun') {
    ctx.bezierCurveTo(90, -60, 60, -96, 10, -96); ctx.bezierCurveTo(-40, -96, -88, -70, -97, -6);
  } else if (hs === 'bald') {
    ctx.bezierCurveTo(96, -20, 94, -40, 90, -50); ctx.bezierCurveTo(70, -90, -70, -90, -90, -50); ctx.bezierCurveTo(-94, -40, -96, -20, -97, -6);
    ctx.fillStyle = hexA(hair, .25);
  } else {
    ctx.bezierCurveTo(90, -54, 72, -84, 42, -92); ctx.bezierCurveTo(14, -80, -28, -96, -60, -84); ctx.bezierCurveTo(-82, -66, -92, -38, -97, -6);
  }
  ctx.closePath(); ctx.fill();
  // strands
  ctx.strokeStyle = hexA(mixHex(hair, '#ffd9a8', .35), .28); ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const x = -70 + i * 17;
    ctx.beginPath(); ctx.moveTo(x * .4, -150); ctx.quadraticCurveTo(x + 6, -130, x * 1.05, -96 + Math.abs(x) * .2); ctx.stroke();
  }
}

function drawO2Mask(ctx, d) {
  ctx.save();
  ctx.strokeStyle = 'rgba(120,180,140,.75)'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(-48, 30); ctx.quadraticCurveTo(-80, 10, -90, 0); ctx.moveTo(48, 30); ctx.quadraticCurveTo(80, 10, 90, 0); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 4); ctx.bezierCurveTo(30, 4, 54, 40, 54, 70); ctx.bezierCurveTo(54, 100, 30, 112, 0, 112);
  ctx.bezierCurveTo(-30, 112, -54, 100, -54, 70); ctx.bezierCurveTo(-54, 40, -30, 4, 0, 4); ctx.closePath();
  ctx.fillStyle = `rgba(190,225,215,${.18 + d.maskFog * .35})`; ctx.fill();
  ctx.strokeStyle = 'rgba(220,245,240,.75)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = rg(ctx, 0, 72, 0, 50, [[0, `rgba(255,255,255,${d.maskFog * .55})`], [1, 'rgba(255,255,255,0)']]); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ell(ctx, -26, 46, 6, 18, .4); ctx.fill();
  // tube
  ctx.strokeStyle = 'rgba(170,215,200,.7)'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(0, 112); ctx.bezierCurveTo(0, 170, 40, 200, 30, 300); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------- bust (upper body) for close / medium shots
// head at (x,y) with scale s. body extends below.
function drawBust(ctx, o) {
  const s = o.s, L = o.light ?? 1, br = o.breath ?? 0;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s); ctx.rotate(o.bodyRot || 0);
  const shirt = o.shirt || '#6b3a2a', sh2 = mixHex(shirt, '#000000', .45);
  const sw = 230 + br * 10;
  ctx.fillStyle = lg(ctx, -sw, 0, sw, 0, [[0, L > 0 ? sh2 : shirt], [.6, shirt], [1, L > 0 ? mixHex(shirt, '#ffd0a0', .12) : sh2]]);
  ctx.beginPath();
  ctx.moveTo(-60, 170); ctx.bezierCurveTo(-150, 190 - br * 6, -sw, 210, -sw - 20, 330);
  ctx.lineTo(-sw - 40, 900); ctx.lineTo(sw + 40, 900); ctx.lineTo(sw + 20, 330);
  ctx.bezierCurveTo(sw, 210, 150, 190 - br * 6, 60, 170); ctx.closePath(); ctx.fill();
  // plaid
  if (o.plaid) {
    ctx.save(); ctx.clip();
    ctx.globalAlpha = .22; ctx.fillStyle = o.plaid;
    for (let x = -300; x < 300; x += 64) ctx.fillRect(x, 150, 18, 800);
    for (let y = 170; y < 900; y += 64) ctx.fillRect(-320, y, 640, 18);
    ctx.globalAlpha = .12; ctx.fillStyle = '#000';
    for (let x = -300; x < 300; x += 64) ctx.fillRect(x + 32, 150, 6, 800);
    ctx.restore();
  }
  if (o.coat) {   // white coat lapels
    ctx.fillStyle = lg(ctx, -200, 0, 200, 0, [[0, '#9aa3a8'], [.5, '#e8eef0'], [1, '#c3cbd0']]);
    ctx.beginPath(); ctx.moveTo(-sw - 20, 330); ctx.lineTo(-sw - 40, 900); ctx.lineTo(-40, 900); ctx.lineTo(-70, 360); ctx.lineTo(-60, 170);
    ctx.bezierCurveTo(-150, 190, -sw, 210, -sw - 20, 330); ctx.fill();
    ctx.beginPath(); ctx.moveTo(sw + 20, 330); ctx.lineTo(sw + 40, 900); ctx.lineTo(40, 900); ctx.lineTo(70, 360); ctx.lineTo(60, 170);
    ctx.bezierCurveTo(150, 190, sw, 210, sw + 20, 330); ctx.fill();
    if (o.stetho) { ctx.strokeStyle = '#222'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-58, 180); ctx.bezierCurveTo(-90, 350, 60, 420, 80, 520); ctx.stroke(); ctx.fillStyle = '#9aa'; circ(ctx, 80, 530, 18); ctx.fill(); }
  }
  // collar
  ctx.fillStyle = mixHex(shirt, '#000000', .2);
  ctx.beginPath(); ctx.moveTo(-62, 160); ctx.lineTo(-20, 270); ctx.lineTo(0, 215); ctx.lineTo(20, 270); ctx.lineTo(62, 160); ctx.lineTo(40, 190); ctx.lineTo(0, 200); ctx.lineTo(-40, 190); ctx.closePath(); ctx.fill();
  ctx.fillStyle = o.coat ? '#7fb0aa' : mixHex(o.skin || '#c98a62', '#5a2a1a', .35);
  ctx.beginPath(); ctx.moveTo(-40, 190); ctx.lineTo(0, 250); ctx.lineTo(40, 190); ctx.lineTo(0, 200); ctx.closePath(); ctx.fill();
  // folds
  ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = 5;
  for (const f of [[-120, 300, -90, 520], [110, 320, 80, 560], [-30, 420, 20, 640]]) { ctx.beginPath(); ctx.moveTo(f[0], f[1]); ctx.quadraticCurveTo((f[0] + f[2]) / 2 + 20, (f[1] + f[3]) / 2, f[2], f[3]); ctx.stroke(); }
  // buttons
  if (!o.coat && !o.gown) { ctx.fillStyle = 'rgba(230,220,200,.6)'; for (let y = 290; y < 800; y += 95) { circ(ctx, 4, y, 6); ctx.fill(); } }
  ctx.restore();
  drawHead(ctx, Object.assign({}, o, { x: o.x, y: o.y, s: o.s * (o.headS || 1), rot: o.rot || 0 }));
}

function drawHand(ctx, x, y, s, ang, skin, shade, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  const curl = o.curl ?? .3;
  // palm
  ctx.fillStyle = lg(ctx, -40, 0, 40, 0, [[0, shade], [.6, skin], [1, mixHex(skin, '#ffe0c0', .2)]]);
  rrect(ctx, -36, -10, 72, 78, 26); ctx.fill();
  // fingers
  for (let i = 0; i < 4; i++) {
    const fx = -27 + i * 18, len = [52, 60, 56, 44][i] * (1 - curl * .45);
    ctx.save(); ctx.translate(fx, 60); ctx.rotate((i - 1.5) * .07);
    ctx.fillStyle = lg(ctx, -9, 0, 9, 0, [[0, shade], [.5, skin], [1, mixHex(skin, '#ffe0c0', .15)]]);
    rrect(ctx, -9, -6, 18, len, 9); ctx.fill();
    ctx.fillStyle = hexA('#f0c8b0', .5); ell(ctx, 0, len - 12, 5, 7); ctx.fill();
    ctx.restore();
  }
  // thumb
  ctx.save(); ctx.translate(-34, 20); ctx.rotate(.7 - curl * .5);
  ctx.fillStyle = mixHex(skin, shade, .3); rrect(ctx, -10, -4, 20, 52, 10); ctx.fill(); ctx.restore();
  ctx.strokeStyle = hexA(shade, .5); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-20, 30); ctx.quadraticCurveTo(0, 40, 22, 26); ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------- full figure (wide/medium shots)
// origin: hip center. Units: ~ 1000 tall. Angles: 0 = limb hanging down; positive swings to +x.
function limb(ctx, x, y, a1, a2, l1, l2, w1, w2, col, colDark, foot) {
  const ex = x + Math.sin(a1) * l1, ey = y + Math.cos(a1) * l1;
  const hx = ex + Math.sin(a1 + a2) * l2, hy = ey + Math.cos(a1 + a2) * l2;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = colDark; ctx.lineWidth = w1 + 6;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w1;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
  ctx.lineWidth = w2; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
  return [hx, hy, a1 + a2];
}

const FIG_DEF = {
  x: 0, y: 0, s: 1, flip: false, torso: 0, headTilt: 0, armL: [.15, .2], armR: [-.15, -.2], legL: [.06, 0], legR: [-.06, 0],
  shirt: '#7a3b2a', pants: '#3a4a66', shoes: '#3a2418', skin: '#c98a62', shade: '#7f4a33', coat: false, gown: false,
  head: {}, light: 1, bob: 0, plaid: null, breath: 0, item: null, sleeve: 'long',
};
function drawFigure(ctx, o) {
  const d = Object.assign({}, FIG_DEF, o);
  ctx.save(); ctx.translate(d.x, d.y + d.bob); ctx.scale(d.s * (d.flip ? -1 : 1), d.s);
  const shirtD = mixHex(d.shirt, '#000000', .45), pantsD = mixHex(d.pants, '#000000', .45);
  const tl = d.torso;
  const shX = Math.sin(tl) * 330, shY = -Math.cos(tl) * 330;
  // back limbs (left side drawn behind)
  const handL = limb(ctx, shX - 62, shY + 20, d.armL[0], d.armL[1], 150, 140, 44, 38, shirtD, mixHex(shirtD, '#000', .4));
  ctx.fillStyle = mixHex(d.skin, d.shade, .5); circ(ctx, handL[0], handL[1], 21); ctx.fill();
  const footL = limb(ctx, -34, 0, d.legL[0], d.legL[1], 210, 200, 56, 46, pantsD, mixHex(pantsD, '#000', .4));
  ctx.fillStyle = d.shoes; ell(ctx, footL[0] + 16, footL[1] + 6, 40, 18); ctx.fill();
  // front leg
  const footR = limb(ctx, 34, 0, d.legR[0], d.legR[1], 210, 200, 58, 48, d.pants, pantsD);
  ctx.fillStyle = d.shoes; ell(ctx, footR[0] + 16, footR[1] + 6, 42, 19); ctx.fill();
  // torso
  ctx.save(); ctx.rotate(tl);
  const col = d.coat ? '#e4eaec' : d.shirt;
  ctx.fillStyle = lg(ctx, -90 * d.light, 0, 90 * d.light, 0, [[0, mixHex(col, '#000', .4)], [.6, col], [1, mixHex(col, '#ffd8b0', .15)]]);
  ctx.beginPath(); ctx.moveTo(-74, -330); ctx.quadraticCurveTo(-84 - d.breath * 4, -150, -64, 10); ctx.lineTo(64, 10); ctx.quadraticCurveTo(84 + d.breath * 4, -150, 74, -330);
  ctx.quadraticCurveTo(0, -350, -74, -330); ctx.fill();
  if (d.plaid) {
    ctx.save(); ctx.clip(); ctx.globalAlpha = .25; ctx.fillStyle = d.plaid;
    for (let x = -90; x < 90; x += 40) ctx.fillRect(x, -340, 11, 360);
    for (let y = -330; y < 20; y += 40) ctx.fillRect(-90, y, 180, 11); ctx.restore();
  }
  if (d.coat) {
    ctx.fillStyle = lg(ctx, -90, 0, 90, 0, [[0, '#9aa4a8'], [.6, '#e6ecee'], [1, '#f4f8f8']]);
    ctx.beginPath(); ctx.moveTo(-76, -330); ctx.quadraticCurveTo(-90, -100, -80, 170); ctx.lineTo(80, 170); ctx.quadraticCurveTo(90, -100, 76, -330); ctx.fill();
    ctx.fillStyle = d.shirt; ctx.beginPath(); ctx.moveTo(-26, -330); ctx.lineTo(0, -230); ctx.lineTo(26, -330); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -230); ctx.lineTo(0, 170); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-60, -10); ctx.lineTo(60, -10); ctx.stroke();
  ctx.restore();
  // head
  const hx = shX + Math.sin(tl + d.headTilt) * 120, hy = shY - Math.cos(tl + d.headTilt) * 120;
  ctx.save(); ctx.translate(hx, hy); if (d.flip) ctx.scale(-1, 1);
  drawHead(ctx, Object.assign({ skin: d.skin, shade: d.shade, light: d.light * (d.flip ? -1 : 1) }, d.head, { x: 0, y: 0, s: .62, rot: (tl + d.headTilt) * (d.flip ? -1 : 1) }));
  ctx.restore();
  // front arm
  const armCol = d.coat ? '#dfe6e8' : d.shirt, armD = d.coat ? '#9aa4a8' : shirtD;
  const handR = limb(ctx, shX + 62, shY + 20, d.armR[0], d.armR[1], 150, 140, 46, 40, armCol, armD);
  ctx.fillStyle = d.skin; circ(ctx, handR[0], handR[1], 22); ctx.fill();
  if (d.item) d.item(ctx, handR, handL);
  ctx.restore();
}
function walkPose(ph, amt = 1) {
  const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU);
  return {
    legL: [s * .42 * amt, Math.max(0, -c) * .6 * amt], legR: [-s * .42 * amt, Math.max(0, c) * .6 * amt],
    armL: [-s * .4 * amt, .25], armR: [s * .4 * amt, .25], bob: -Math.abs(Math.cos(ph * TAU)) * 14 * amt,
  };
}

// ---------------------------------------------------------------------------- deer mouse
function drawMouse(ctx, o) {
  const d = Object.assign({ x: 0, y: 0, s: 1, flip: false, t: 0, run: 0, gait: 0, look: 0, glint: .8, ear: 0, rim: '#ffcf8a', rimA: .6, fur: '#7b5a43', sniff: 1, rear: 0 }, o);
  ctx.save(); ctx.translate(d.x, d.y); ctx.scale(d.s * (d.flip ? -1 : 1), d.s);
  const t = d.t, ph = d.gait * TAU;
  const bodyBob = d.run * Math.sin(ph * 2) * 4;
  ctx.translate(0, bodyBob); ctx.rotate(-d.rear * .5);
  // tail (deer mouse: long, sharply bicolored)
  const tw = Math.sin(t * 3) * 14 + d.run * Math.sin(ph) * 22;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#5a4234'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-60, 14); ctx.bezierCurveTo(-130, 30 + tw, -190, -10 - tw, -260, 10 + tw * .6); ctx.stroke();
  ctx.strokeStyle = '#e8dccb'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-60, 18); ctx.bezierCurveTo(-130, 34 + tw, -190, -6 - tw, -258, 14 + tw * .6); ctx.stroke();
  // hind & front feet
  const fp = (k) => d.run * Math.sin(ph + k) * 18;
  ctx.fillStyle = '#efe3d8';
  ell(ctx, -30 + fp(0), 40, 18, 7); ctx.fill(); ell(ctx, 50 + fp(Math.PI), 42, 12, 6); ctx.fill();
  // body
  ctx.save();
  ell(ctx, 0, 0, 78, 44); ctx.clip();
  ctx.fillStyle = lg(ctx, 0, -46, 0, 46, [[0, mixHex(d.fur, '#000', .2)], [.55, d.fur], [.56, '#e9e0d4'], [1, '#cfc4b8']]);
  ctx.fillRect(-90, -50, 180, 100);
  const r = mulberry(5);
  ctx.strokeStyle = hexA(mixHex(d.fur, '#000', .5), .45); ctx.lineWidth = 1.5;
  for (let i = 0; i < 140; i++) {
    const x = -78 + r() * 156, y = -44 + r() * 64;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 3 + r() * 3); ctx.stroke();
  }
  ctx.fillStyle = rg(ctx, 20, -30, 0, 70, [[0, hexA(d.rim, .35 * d.rimA)], [1, hexA(d.rim, 0)]]); ctx.fillRect(-90, -50, 180, 100);
  ctx.restore();
  ctx.strokeStyle = hexA(d.rim, d.rimA * .8); ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 0, 78, 44, 0, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  // head
  ctx.save(); ctx.translate(62, -14); ctx.rotate(d.look * .35 + Math.sin(t * 9) * .02 * d.sniff);
  // ears (big, deer-mouse)
  for (const k of [0, 1]) {
    ctx.save(); ctx.translate(-6 + k * 22, -30); ctx.rotate(-.35 + k * .35 + d.ear * Math.sin(t * 7 + k) * .1);
    ctx.fillStyle = '#6a4c3a'; ell(ctx, 0, -14, 22, 26); ctx.fill();
    ctx.fillStyle = '#d99a95'; ell(ctx, 0, -12, 14, 18); ctx.fill();
    ctx.fillStyle = 'rgba(255,200,190,.35)'; ell(ctx, 4, -16, 6, 10); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = lg(ctx, 0, -34, 0, 30, [[0, mixHex(d.fur, '#000', .1)], [.7, d.fur], [1, '#e6dccf']]);
  ctx.beginPath(); ctx.moveTo(-28, -26); ctx.bezierCurveTo(10, -44, 46, -18, 66, 4); ctx.bezierCurveTo(50, 18, 10, 26, -26, 22); ctx.closePath(); ctx.fill();
  // eye (big black, glint)
  ctx.fillStyle = '#050303'; ell(ctx, 14, -8, 11, 10); ctx.fill();
  ctx.fillStyle = `rgba(255,255,255,${.6 + .4 * d.glint})`; circ(ctx, 10, -12, 3.2); ctx.fill();
  if (d.glint > .5) glow(ctx, 10, -12, 26 * d.glint, '#ffe8c0', .55 * d.glint);
  // nose
  const sn = Math.sin(t * 22) * 1.5 * d.sniff;
  ctx.fillStyle = '#d07a7a'; circ(ctx, 66 + sn, 3, 5.5); ctx.fill();
  // whiskers
  ctx.strokeStyle = 'rgba(240,230,220,.6)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 5; i++) {
    const a = -.3 + i * .15 + Math.sin(t * 14 + i) * .05 * d.sniff;
    ctx.beginPath(); ctx.moveTo(56, 6); ctx.quadraticCurveTo(80, 6 + a * 30, 108, 2 + a * 70); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(54, 8); ctx.quadraticCurveTo(30, 10 + a * 20, 20, 14 + a * 60); ctx.globalAlpha = .4; ctx.stroke(); ctx.globalAlpha = 1;
  }
  ctx.restore();
  ctx.restore();
}

// ---------------------------------------------------------------------------- lungs
function lungPath(ctx, side) {
  // side: -1 = viewer-left (patient's right, 3 lobes), +1 = viewer-right (cardiac notch)
  ctx.save(); ctx.scale(side, 1);
  ctx.beginPath();
  ctx.moveTo(40, -250);
  ctx.bezierCurveTo(110, -300, 210, -200, 250, -40);
  ctx.bezierCurveTo(285, 100, 285, 230, 250, 300);
  ctx.bezierCurveTo(200, 340, 120, 320, 70, 300);
  if (side > 0) { ctx.bezierCurveTo(40, 290, 30, 230, 60, 180); ctx.bezierCurveTo(80, 140, 40, 100, 30, 60); }
  else { ctx.bezierCurveTo(30, 280, 22, 200, 26, 120); }
  ctx.bezierCurveTo(22, 0, 10, -160, 40, -250);
  ctx.closePath();
  ctx.restore();
}
function bronchi(ctx, x, y, ang, len, w, depth, r) {
  if (depth <= 0 || len < 8) return;
  const x2 = x + Math.sin(ang) * len, y2 = y + Math.cos(ang) * len;
  ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
  const sp = .35 + r() * .25;
  bronchi(ctx, x2, y2, ang - sp, len * (.68 + r() * .12), w * .7, depth - 1, r);
  bronchi(ctx, x2, y2, ang + sp, len * (.68 + r() * .12), w * .7, depth - 1, r);
}
const LUNGTEX = {};
function lungTexture(side) {
  if (LUNGTEX[side]) return LUNGTEX[side];
  const c = mk(640, 720), g = c.getContext('2d'); g.translate(320, 360);
  lungPath(g, side); g.save(); g.clip();
  g.fillStyle = rg(g, side * 120, -40, 20, 380, [[0, '#e48a86'], [.55, '#b8505a'], [1, '#5e1e2c']]); g.fillRect(-320, -360, 640, 720);
  const r = mulberry(side > 0 ? 3 : 4);
  for (let i = 0; i < 900; i++) {   // alveolar lobule texture
    const x = (r() * 2 - 1) * 300, y = -300 + r() * 640, rr = 5 + r() * 12;
    g.fillStyle = `rgba(${r() > .5 ? '255,170,160' : '90,20,40'},${.03 + r() * .06})`; circ(g, x, y, rr); g.fill();
  }
  g.strokeStyle = 'rgba(255,200,190,.35)'; g.lineCap = 'round';
  bronchi(g, side * 30, -200, side * .5, 110, 16, 7, mulberry(side > 0 ? 8 : 9));
  g.strokeStyle = 'rgba(80,20,40,.35)';
  bronchi(g, side * 34, -196, side * .55, 105, 6, 6, mulberry(side > 0 ? 11 : 12));
  // lobe fissures
  g.strokeStyle = 'rgba(60,10,25,.5)'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(side * 40, -120); g.bezierCurveTo(side * 150, -40, side * 220, 80, side * 270, 140); g.stroke();
  if (side < 0) { g.beginPath(); g.moveTo(-60, 10); g.quadraticCurveTo(-180, 0, -260, 30); g.stroke(); }
  g.restore();
  lungPath(g, side); g.strokeStyle = 'rgba(255,190,180,.55)'; g.lineWidth = 4; g.stroke();
  return LUNGTEX[side] = c;
}
// lungs centered at x,y, s scale (~ 600 wide at s=1). fluid 0..1. breath 0..1
function drawLungs(ctx, o) {
  const d = Object.assign({ x: 0, y: 0, s: 1, breath: 0, fluid: 0, t: 0, glow: 0, xray: 0, alarm: 0 }, o);
  ctx.save(); ctx.translate(d.x, d.y); ctx.scale(d.s, d.s);
  // trachea
  const tr = lg(ctx, -30, 0, 30, 0, [[0, '#8a4a50'], [.5, '#e8b4aa'], [1, '#7a3a44']]);
  ctx.fillStyle = tr; rrect(ctx, -28, -520, 56, 300, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(255,230,220,.55)'; ctx.lineWidth = 6;
  for (let y = -505; y < -230; y += 26) { ctx.beginPath(); ctx.moveTo(-28, y); ctx.quadraticCurveTo(0, y + 10, 28, y); ctx.stroke(); }
  ctx.strokeStyle = '#c88a88'; ctx.lineWidth = 34; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -240); ctx.quadraticCurveTo(-60, -200, -110, -150); ctx.moveTo(0, -240); ctx.quadraticCurveTo(60, -200, 110, -150); ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.save(); ctx.translate(side * 26, 0);
    const bs = 1 + d.breath * .06;
    ctx.scale(bs, 1 + d.breath * .045);
    ctx.drawImage(lungTexture(side), -320, -360);
    // fluid inside
    if (d.fluid > 0) {
      ctx.save(); lungPath(ctx, side); ctx.clip();
      const top = 320 - d.fluid * 600;
      ctx.beginPath(); ctx.moveTo(-320, 400);
      for (let x = -320; x <= 320; x += 16) ctx.lineTo(x, top + Math.sin(x * .03 + d.t * 3 * side) * 7 + Math.sin(x * .011 - d.t * 2) * 6);
      ctx.lineTo(320, 400); ctx.closePath();
      ctx.fillStyle = lg(ctx, 0, top, 0, 340, [[0, 'rgba(120,190,215,.62)'], [1, 'rgba(30,70,110,.88)']]); ctx.fill();
      ctx.strokeStyle = 'rgba(210,245,255,.8)'; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = -320; x <= 320; x += 16) { const y = top + Math.sin(x * .03 + d.t * 3 * side) * 7 + Math.sin(x * .011 - d.t * 2) * 6; x === -320 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.stroke();
      const r = mulberry(side > 0 ? 21 : 22);
      for (let i = 0; i < 26; i++) {
        const bx = (r() * 2 - 1) * 260, sp = 40 + r() * 70, ph = r();
        const by = 330 - ((d.t * sp / 400 + ph) % 1) * (330 - top);
        ctx.strokeStyle = 'rgba(220,250,255,.6)'; ctx.lineWidth = 2; circ(ctx, bx * side, by, 3 + r() * 6); ctx.stroke();
      }
      ctx.restore();
    }
    if (d.glow > 0) { ctx.save(); lungPath(ctx, side); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,140,120,${d.glow * .25})`; ctx.fill(); ctx.restore(); }
    if (d.alarm > 0) { ctx.save(); lungPath(ctx, side); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = `rgba(255,30,40,${d.alarm * .25})`; ctx.fill(); ctx.restore(); }
    ctx.restore();
  }
  // heart behind/between (beats)
  ctx.restore();
}

// ---------------------------------------------------------------------------- virus particle
const VIRTEX = {};
function virusSprite(size, hue = 'green') {
  const key = size + hue;
  if (VIRTEX[key]) return VIRTEX[key];
  const c = mk(size, size), g = c.getContext('2d'), R = size * .33, cx = size / 2;
  const r = mulberry(31);
  const spike = hue === 'green' ? ['#c8f070', '#6aa030'] : ['#ffb070', '#a04a20'];
  // spikes (glycoprotein lattice)
  for (let i = 0; i < 64; i++) {
    const a = i / 64 * TAU + r() * .05, l = R * (1.16 + r() * .08);
    g.strokeStyle = spike[1]; g.lineWidth = size * .012;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * R * .95, cx + Math.sin(a) * R * .95); g.lineTo(cx + Math.cos(a) * l, cx + Math.sin(a) * l); g.stroke();
    g.fillStyle = spike[0]; circ(g, cx + Math.cos(a) * l, cx + Math.sin(a) * l, size * .018); g.fill();
  }
  g.fillStyle = rg(g, cx - R * .35, cx - R * .4, R * .1, R * 1.1, [[0, hue === 'green' ? '#d8f2a0' : '#ffd0a0'], [.5, hue === 'green' ? '#6a9a48' : '#c06a3a'], [1, hue === 'green' ? '#14301c' : '#3a1408']]);
  circ(g, cx, cx, R); g.fill();
  // surface lattice dots
  for (let i = 0; i < 160; i++) {
    const u = r() * 2 - 1, a = r() * TAU, rr = Math.sqrt(1 - u * u);
    const x = cx + Math.cos(a) * rr * R * .95, y = cx + u * R * .95;
    const facing = Math.cos(a) * rr * -.4 + u * -.5 + .5;
    g.fillStyle = `rgba(230,255,190,${clamp(facing) * .5})`; circ(g, x, y, size * .012); g.fill();
  }
  // inner ribbon hint
  g.save(); circ(g, cx, cx, R * .9); g.clip(); g.globalAlpha = .18; g.strokeStyle = '#fff'; g.lineWidth = size * .01;
  for (let k = 0; k < 3; k++) { g.beginPath(); for (let a = 0; a < TAU * 2; a += .1) { const rr = R * (.3 + .1 * k + .05 * Math.sin(a * 3)); const x = cx + Math.cos(a + k) * rr, y = cx + Math.sin(a * 1.1 + k) * rr; a === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  g.restore();
  g.strokeStyle = 'rgba(240,255,220,.5)'; g.lineWidth = size * .008; circ(g, cx, cx, R); g.stroke();
  return VIRTEX[key] = c;
}
function drawVirus(ctx, x, y, size, rot, a = 1, hue = 'green') {
  const sp = virusSprite(256, hue);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(sp, -size / 2, -size / 2, size, size); ctx.restore();
}
