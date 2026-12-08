// ============================================================================ scenes / shots
'use strict';
const CACHE = {};
function cache(key, w, h, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = mk(w, h), g = c.getContext('2d'); fn(g, w, h); return CACHE[key] = c;
}
function blurred(key, src, px) {
  return cache(key, src.width, src.height, (g) => { g.filter = `blur(${px}px)`; g.drawImage(src, 0, 0); g.filter = 'none'; });
}
const DUST = {
  warm: makeField(260, 11), warm2: makeField(120, 12), cool: makeField(220, 13), spore: makeField(160, 14),
  big: makeField(40, 15), bubbles: makeField(90, 16), cells: makeField(70, 17), stars: makeField(60, 18),
};
// palette
const P = {
  skinA: '#c98a62', shadeA: '#7f4a33',      // young man
  skinB: '#a8704e', shadeB: '#5e3522',      // older man (Joe)
  skinC: '#e0b090', shadeC: '#9a6448',      // woman
  skinD: '#8a5a3e', shadeD: '#4a2818',      // doctor 1
  skinE: '#e8c4a8', shadeE: '#a07a62',      // doctor 2
};

// ---------------------------------------------------------------------------- shared backgrounds
function groundTex() {
  return cache('ground', 2400, 900, (g, w, h) => {
    g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#a8683e'], [.4, '#8a5232'], [1, '#4a2a1a']]); g.fillRect(0, 0, w, h);
    const r = mulberry(5);
    for (let i = 0; i < 1800; i++) {
      const y = Math.pow(r(), .7) * h, x = r() * w, s = (1 + y / h * 6) * (.5 + r());
      g.fillStyle = r() > .5 ? `rgba(255,210,160,${.08 + r() * .12})` : `rgba(40,20,10,${.1 + r() * .2})`;
      ell(g, x, y, s * 1.6, s * .6); g.fill();
    }
    g.strokeStyle = 'rgba(40,20,12,.25)'; g.lineWidth = 2;
    for (let i = 0; i < 60; i++) { const x = r() * w, y = h * (.3 + r() * .7); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) g.lineTo(x + (r() - .5) * 120, y + (r() - .5) * 30); g.stroke(); }
  });
}
// golden hour desert panorama (world space, horizon at y=hy)
function desertBack(ctx, t, o = {}) {
  const hy = o.hy ?? 180;
  drawSkyDusk(ctx, t, -1400, -1400, 2800, hy + 1450, { sunX: o.sunX ?? 260, sunY: hy - 120 });
  drawMesas(ctx, [
    { seed: 3, x0: -1500, x1: 1500, base: hy, h: 230, fill: '#9a5a5a', rim: 'rgba(255,190,140,.35)' },
    { seed: 7, x0: -1500, x1: 1500, base: hy + 10, h: 150, fill: '#6a3440', strata: true, rim: 'rgba(255,160,110,.4)' },
  ]);
  drawHaze(ctx, hy, 60, '#ffb27a', .45);
}

// ============================================================================ 1. HOOK
function shotHookWide(ctx, lt, t) {
  const z = 1.0 + E.inOut(seg(lt, 0, 1.76)) * .16 + kick(t) * .02;
  const [sx, sy] = shake(t, 6 + kick(t) * 10);
  // far layer
  cam(ctx, { x: sx * .2, y: 350, z: z * .95 }, () => { desertBack(ctx, t, { hy: 140, sunX: 330 }); });
  cam(ctx, { x: sx * .5, y: 340 + sy * .5, z }, () => {
    // ground & road
    ctx.drawImage(groundTex(), -1300, 150, 2600, 1300);
    ctx.fillStyle = lg(ctx, 0, 150, 0, 1300, [[0, '#7a5a48'], [1, '#3a2a22']]);
    ctx.beginPath(); ctx.moveTo(-20, 150); ctx.lineTo(20, 150); ctx.lineTo(700, 1300); ctx.lineTo(-700, 1300); ctx.fill();
    ctx.strokeStyle = 'rgba(240,210,120,.6)'; ctx.setLineDash([60, 70]); ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(0, 160); ctx.lineTo(0, 1300); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) { const k = i / 6, y = 150 + Math.pow(k, 2) * 900, s = .25 + Math.pow(k, 2) * 2.5; drawPole(ctx, 120 + k * k * 700, y, 300 * s); }
    for (let i = 0; i < 5; i++) { const k = i / 5, k2 = (i + 1) / 5; wire(ctx, 120 + k * k * 700, 150 + k * k * 900 - 300 * (.25 + k * k * 2.5) + 30 * (.25 + k * k * 2.5), 120 + k2 * k2 * 700, 150 + k2 * k2 * 900 - 300 * (.25 + k2 * k2 * 2.5) + 30 * (.25 + k2 * k2 * 2.5), 20 + k * 40, 'rgba(20,10,10,.7)', t); }
    drawSage(ctx, -520, 520, 1.4, t, '#6c7350', 3); drawSage(ctx, 480, 420, 1, t, '#6c7350', 4); drawJuniper(ctx, -330, 260, .7, t, 5);
    drawPickup(ctx, -470, 420, .9, { col: '#7a2e24', t });
    ctx.fillStyle = '#5a2018'; ctx.beginPath(); ctx.moveTo(-470 + 144, 420 - 216); ctx.lineTo(-470 + 240, 420 - 190); ctx.lineTo(-470 + 240, 420 - 54); ctx.lineTo(-470 + 144, 420 - 54); ctx.fill();
    glow(ctx, -470 + 280, 420 - 110, 60, '#fff0c0', .6);
    // the man staggering
    const st = Math.sin(t * Math.PI / BEAT) , k = kick(t, .14);
    drawFigure(ctx, {
      x: 120 + st * 22, y: 560, s: 1.3, shirt: '#8a3626', plaid: '#1a1010', pants: '#3a4a6a', skin: P.skinA, shade: P.shadeA, light: -1,
      torso: .18 + st * .08 + k * .06, headTilt: -.35 - k * .12,
      armR: [-.35, 2.45 + st * .1], armL: [1.25 + st * .25, .35],
      legL: [.25 + st * .1, .1], legR: [-.2 - st * .1, .25],
      head: { hairStyle: 'messy', hair: '#2a1a10', fear: 1, mouth: .75 + .25 * k, mouthW: .6, eye: 1, look: [.2, -.6], sweat: 1, t, stubble: .5, lightCol: '#ffb070', rim: .9 },
    });
    drawTumbleweed(ctx, -800 + ((t * 300) % 1800), 1000 - Math.abs(Math.sin(t * 5)) * 60, 80, t * 4);
    drawSage(ctx, 620, 1050, 2.2, t, '#5c6346', 13); drawSage(ctx, -640, 1120, 2.6, t, '#5c6346', 14);
  });
  // blowing dust
  drawDust(ctx, DUST.warm, t, [0, 0, W, H], { vx: 160, vy: -10, size: 7, alpha: .45, color: '#ffcf90' });
  shaft(ctx, 360, 0, 500, 900, H, 1400, '#ffb070', .12);
}
function shotHookFace(ctx, lt, t) {
  const bg = cache('hookBg', 1500, 2400, (g) => { g.translate(750, 1000); desertBack(g, 3, { hy: 500, sunX: -200 }); g.fillStyle = '#6a3a28'; g.fillRect(-900, 560, 1800, 900); drawPole(g, 380, 700, 900); drawJuniper(g, -400, 640, 1.2, 0, 7); });
  const bgb = blurred('hookBgB', bg, 22);
  const z = 1 + E.out(seg(lt, 0, 1.2)) * .1;
  const [sx, sy] = shake(t, 4 + kick(t) * 14, 20);
  ctx.drawImage(bgb, -210 + sx * .3, -240 + sy * .3);
  const g = Math.sin(lt * TAU / (BEAT * 2));
  cam(ctx, { x: sx, y: 80 + sy, z: z * 1.0, r: sx * .002 }, () => {
    drawBust(ctx, {
      x: 0, y: -150, s: 2.55, shirt: '#8a3626', plaid: '#1a1010', skin: P.skinA, shade: P.shadeA, light: -1, breath: kick(t, .2),
      hairStyle: 'messy', hair: '#2a1a10', fear: 1, mouth: .6 + .4 * kick(t, .2), mouthW: .8, eye: 1.05, look: [.3 + g * .2, -.4], sweat: 1, t, stubble: .5,
      lightCol: '#ffb070', rim: 1, rot: g * .04 - kick(t) * .03, seed: 3,
    });
  });
  shaft(ctx, -100, 0, 300, 700, H, 900, '#ffa060', .18);
  drawDust(ctx, DUST.warm2, t, [0, 0, W, H], { vx: 120, size: 9, alpha: .5, color: '#ffd8a0' });
}
function shotHookChest(ctx, lt, t) {
  // chest close-up, x-ray reveal of lungs filling
  const z = 1 + E.inOut(seg(lt, 0, 2.3)) * .35 + kick(t) * .015;
  const reveal = E.inOut(seg(t, 3.53, 3.95));
  const [sx, sy] = shake(t, 3 + kick(t) * 8, 16);
  const br = Math.sin(lt * TAU / BEAT) * .5 + .5;
  ctx.fillStyle = '#2a1410'; ctx.fillRect(0, 0, W, H);
  cam(ctx, { x: sx, y: sy, z }, () => {
    // shirt
    ctx.save(); ctx.scale(1 + br * .02, 1 + br * .03);
    ctx.fillStyle = lg(ctx, -600, 0, 600, 0, [[0, '#4a1a12'], [.5, '#8a3626'], [1, '#5a2016']]); ctx.fillRect(-700, -1100, 1400, 2200);
    ctx.globalAlpha = .25; ctx.fillStyle = '#140a08';
    for (let x = -700; x < 700; x += 150) ctx.fillRect(x, -1100, 40, 2200);
    for (let y = -1100; y < 1100; y += 150) ctx.fillRect(-700, y, 1400, 40);
    ctx.globalAlpha = .15; ctx.fillStyle = '#e8c070';
    for (let x = -700; x < 700; x += 150) ctx.fillRect(x + 75, -1100, 8, 2200);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 14;
    for (const f of [[-400, -600, -200, 300], [300, -500, 100, 400], [-100, 200, 200, 800]]) { ctx.beginPath(); ctx.moveTo(f[0], f[1]); ctx.quadraticCurveTo(f[0] + 200, (f[1] + f[3]) / 2, f[2], f[3]); ctx.stroke(); }
    ctx.fillStyle = 'rgba(230,220,200,.6)'; for (let y = -900; y < 900; y += 260) { circ(ctx, 20, y, 16); ctx.fill(); }
    ctx.restore();
    // x-ray circle
    if (reveal > 0) {
      ctx.save(); circ(ctx, 0, -60, 1200 * reveal); ctx.clip();
      ctx.fillStyle = '#04101a'; ctx.fillRect(-800, -1200, 1600, 2400);
      ctx.strokeStyle = 'rgba(150,210,240,.35)'; ctx.lineWidth = 30;
      for (let k = 0; k < 8; k++) { const y = -700 + k * 150; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(sd * 250, y - 80, sd * 480, y + 40, sd * 470, y + 200); ctx.stroke(); } }
      drawLungs(ctx, { x: 0, y: -40, s: 1.35, breath: br, fluid: .1 + E.in(seg(t, 3.8, 5.3)) * .45, t, glow: kick(t) });
      ctx.globalCompositeOperation = 'color'; ctx.fillStyle = 'rgba(80,170,220,.55)'; ctx.fillRect(-800, -1200, 1600, 2400);
      ctx.restore();
      ctx.save(); circ(ctx, 0, -60, 1200 * reveal); ctx.strokeStyle = `rgba(160,230,255,${1 - reveal})`; ctx.lineWidth = 12; ctx.stroke(); ctx.restore();
    }
    // clutching hand
    const tr = shake(t, 5, 30, 4);
    ctx.save(); ctx.globalAlpha = 1 - reveal; drawHand(ctx, -60 + tr[0], -260 + tr[1], 3.6, .5 + kick(t) * .05, P.skinA, P.shadeA, { curl: .85 }); ctx.restore();
  });
  if (reveal > 0) { // scanline sweep
    ctx.save(); ctx.globalAlpha = .08 * reveal; ctx.fillStyle = '#8ad8ff';
    for (let y = (t * 300) % 12; y < H; y += 12) ctx.fillRect(0, y, W, 2); ctx.restore();
  }
}

// ============================================================================ 2. TOWN
function townBack(ctx, t, px) {
  // px: horizontal camera offset for parallax
  ctx.save(); ctx.translate(px * .15, 0); desertBack(ctx, t, { hy: 90, sunX: 380 }); ctx.restore();
  ctx.save(); ctx.translate(px * .35, 0);
  drawWaterTower(ctx, -520, 140, .55, '#4a2a26'); drawWindmill(ctx, 620, 150, .5, t, '#3a2220');
  for (let i = 0; i < 6; i++) drawHouse(ctx, -900 + i * 360, 150, .32, { seed: 20 + i, wall: ['#b88a68', '#a87a60', '#c0a080', '#9a7058'][i % 4], roof: '#4a2a22', t, porch: i % 2 === 0, lit: 0 });
  ctx.restore();
}
function shotTownWide(ctx, lt, t) {
  const px = -120 + lt * 70;
  const z = 1.5 + lt * .03 + kick(t) * .006;
  cam(ctx, { x: px * .2, y: 330, z }, () => {
    townBack(ctx, t, px);
    ctx.save(); ctx.translate(px * .7, 0);
    ctx.drawImage(groundTex(), -1500, 150, 3000, 1500);
    ctx.fillStyle = lg(ctx, 0, 260, 0, 520, [[0, '#8a6a52'], [1, '#6a4a36']]); ctx.fillRect(-1600, 330, 3200, 150);
    ctx.fillStyle = 'rgba(240,220,170,.35)'; for (let x = -1600; x < 1600; x += 140) ctx.fillRect(x, 400, 70, 6);
    // street side
    drawHouse(ctx, -520, 330, .78, { seed: 31, wall: '#c29a74', trim: '#efe0c4', t, lit: 0, curtain: '#d8c090' });
    drawTrailer(ctx, 330, 330, .62, { t, stripe: '#4a7a8a' });
    drawClothesline(ctx, 40, 300, 140, t, .6);
    drawMailbox(ctx, -200, 340, .8);
    for (let i = 0; i < 5; i++) drawPole(ctx, -1200 + i * 650, 330, 520);
    for (let i = 0; i < 4; i++) wire(ctx, -1200 + i * 650, -160, -550 + i * 650, -160, 50, 'rgba(20,10,10,.6)', t);
    drawSage(ctx, -820, 360, .9, t); drawSage(ctx, 700, 350, .8, t, '#6c7350', 8);
    drawDog(ctx, 120, 350, .55, t, 1);
    // townsfolk
    const wp = walkPose((t / (BEAT * 2)) % 1, .9);
    drawFigure(ctx, Object.assign({ x: -150 + lt * 60, y: 330, s: .3, shirt: '#3a5a8a', pants: '#2a2a3a', skin: P.skinC, shade: P.shadeC, head: { hairStyle: 'long', hair: '#3a2214', female: true, t, smile: .6 } }, wp));
    const wp2 = walkPose((t / (BEAT * 2) + .5) % 1, .8);
    drawFigure(ctx, Object.assign({ x: 620 - lt * 40, y: 345, s: .28, flip: true, shirt: '#d8c8a0', pants: '#4a3a2a', skin: P.skinB, shade: P.shadeB, head: { hairStyle: 'short', hair: '#1a1410', t } }, wp2));
    // pickup driving, kicking dust
    const px2 = -1100 + lt * 900;
    drawPickup(ctx, px2, 420, .55, { col: '#3a5a6a', wheel: t * 12 });
    drawDust(ctx, DUST.big, t, [px2 - 900, 220, px2 - 100, 460], { vx: -40, vy: -12, size: 45, alpha: .25, color: '#d8a070', comp: 'source-over' });
    ctx.restore();
    for (let i = 0; i < 4; i++) drawBird(ctx, -200 + i * 60 + lt * 80, -100 + Math.sin(i * 2) * 40, 1.2, t, i);
    // foreground
    drawFence(ctx, -700, 700, 640, 1.6);
    drawSage(ctx, -360, 700, 1.8, t, '#5c6346', 21); drawSage(ctx, 300, 760, 2.2, t, '#5c6346', 22); drawJuniper(ctx, 520, 640, 1.3, t, 23);
    drawTumbleweed(ctx, -400 + lt * 240, 600 - Math.abs(Math.sin(lt * 6)) * 40, 50, lt * 5);
  });
  drawDust(ctx, DUST.warm, t, [0, 0, W, H], { vx: 70, size: 6, alpha: .35 });
  shaft(ctx, 800, 300, 400, 0, H, 1200, '#ffc080', .1);
}
function shotTownMedium(ctx, lt, t) {
  // neighbor man walks home with groceries, waves
  const z = 1.25 + lt * .03 + kick(t) * .01;
  const walkX = -260 + lt * 150;
  cam(ctx, { x: walkX * .5, y: 200, z }, () => {
    ctx.save(); ctx.translate(walkX * .3, 0); desertBack(ctx, t, { hy: -60, sunX: 400 }); ctx.restore();
    ctx.fillStyle = '#8a5a3a'; ctx.fillRect(-1600, -60, 3200, 1600);
    drawHouse(ctx, -150, 260, .95, { seed: 33, wall: '#b48c6c', trim: '#ecdcc0', t, lit: 0, curtain: '#e0c890' });
    drawHouse(ctx, 620, 230, .7, { seed: 34, wall: '#a07860', t, porch: false });
    drawFence(ctx, -900, 900, 380, 1.2);
    // woman on porch rocking chair, waving
    const rock = Math.sin(t * TAU / (BEAT * 4)) * .08;
    drawFigure(ctx, { x: -280, y: 225, s: .36, torso: -.1 + rock, shirt: '#b04a4a', pants: '#3a3a5a', skin: P.skinC, shade: P.shadeC, armR: [-2.6 + Math.sin(t * 10) * .3, -.4], armL: [.3, .3], legL: [-1.2, 1.3], legR: [-1.3, 1.4], head: { hairStyle: 'bun', hair: '#8a8a88', female: true, smile: .8, t, ageLines: .8 } });
    drawSage(ctx, 300, 440, 1.2, t, '#6c7350', 11);
    drawMailbox(ctx, 420, 600, 1.3); drawDog(ctx, walkX - 260, 640, .6, t, 1);
    // the man (Joe) walking with grocery bag
    const wp = walkPose((t / (BEAT * 2)) % 1, 1);
    drawFigure(ctx, Object.assign({}, wp, {
      x: walkX, y: 392, s: .62, shirt: '#d8cba8', pants: '#3a4a66', skin: P.skinB, shade: P.shadeB, light: 1,
      armL: [.4, .5], armR: [-1.4 - Math.sin(t * 9) * .25 * seg(lt, .8, 1), -.6],
      head: { hairStyle: 'short', hair: '#1a1410', t, smile: .7, stubble: .8, look: [-.5, 0], ageLines: .5, seed: 8 },
      item: (c, hr, hl) => { c.fillStyle = '#c8a878'; rrect(c, hl[0] - 50, hl[1] - 20, 100, 130, 8); c.fill(); c.fillStyle = '#4a8a3a'; ell(c, hl[0] - 10, hl[1] - 25, 22, 34); c.fill(); c.fillStyle = '#e8d8a0'; c.fillRect(hl[0] + 10, hl[1] - 50, 12, 40); },
    }));
    drawSage(ctx, -620, 760, 2.2, t, '#5c6346', 12); drawSage(ctx, 640, 820, 2.0, t, '#5c6346', 15);
  });
  drawDust(ctx, DUST.warm, t, [0, 0, W, H], { vx: 60, size: 6, alpha: .3 });
  shaft(ctx, 1000, 0, 500, 200, H, 1400, '#ffc070', .12);
}
function shotTownCough(ctx, lt, t) {
  const bg = cache('porchBg', 1400, 2300, (g) => {
    g.translate(700, 900); desertBack(g, 2, { hy: -200, sunX: 300 });
    g.fillStyle = '#7a5038'; g.fillRect(-800, -200, 1600, 1400);
    drawHouse(g, -150, 700, 1.9, { seed: 35, wall: '#b48c6c', trim: '#ecdcc0', t: 0 });
  });
  const bgb = blurred('porchBgB', bg, 16);
  const sick = E.inOut(seg(lt, .4, 1.6));
  ctx.drawImage(bgb, -160 - lt * 20, -190);
  const cough = (tt) => { let v = 0; for (const b of [9.26, 9.70, 10.14]) v = Math.max(v, Math.exp(-Math.max(0, tt - b) / .16) * (tt >= b)); return v; };
  const c = cough(t);
  const z = 1 + lt * .06 + c * .03;
  cam(ctx, { x: 0, y: 60 + c * 20, z }, () => {
    drawBust(ctx, {
      x: 40, y: -170, s: 2.0, shirt: '#d8cba8', skin: P.skinB, shade: P.shadeB, light: 1, hairStyle: 'short', hair: '#1a1410', t, stubble: .8, ageLines: .6, seed: 8,
      eye: lerp(1, .55, sick) * (1 - c * .7), squint: c, fear: sick * .3, mouth: c * .6, mouthW: .3, frown: sick * .8, look: [-.2, .3], pale: sick * .35, sweat: sick * .5, rot: -c * .12 + sick * .05, flush: sick * .5,
      lightCol: '#ffc080', rim: .8,
    });
    // hand to forehead
    const hp = E.inOut(seg(lt, .1, .7));
    drawHand(ctx, lerp(560, 270, hp), lerp(900, -250, hp), 1.9, lerp(.4, 1.95, hp), P.skinB, P.shadeB, { curl: .25 });
  });
  ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = sick * .25; ctx.fillStyle = '#8aa080'; ctx.fillRect(0, 0, W, H); ctx.restore();
  drawDust(ctx, DUST.warm2, t, [0, 0, W, H], { vx: 50, size: 10, alpha: .45 });
}

// ============================================================================ 3. SYMPTOMS
function bedroom(ctx, t, o = {}) {
  // world: width ~1600, floor at y=520
  const wall = cache('bedWall', 1800, 1500, (g, w, h) => {
    g.fillStyle = '#5a4436'; g.fillRect(0, 0, w, h);
    g.globalAlpha = .18; g.strokeStyle = '#2a1a12'; g.lineWidth = 3;
    for (let x = 0; x < w; x += 60) { g.beginPath(); for (let y = 0; y < h; y += 30) { const xx = x + Math.sin(y * .05) * 8; y === 0 ? g.moveTo(xx, y) : g.lineTo(xx, y); } g.stroke(); }
    g.globalAlpha = .12; g.fillStyle = '#e8c090';
    for (let x = 30; x < w; x += 60) for (let y = 20; y < h; y += 80) { ell(g, x, y + ((x / 60) % 2) * 40, 8, 12); g.fill(); }
    g.globalAlpha = 1; g.drawImage(stainTex('bw', 600, 500, 7, '#1a0a04', 80, .35), 0, 0, w, h);
  });
  ctx.drawImage(wall, -900, -1000);
  ctx.drawImage(woodTex('floor1', 1800, 700, '#5a3a26', '#2a160c', 70, 3), -900, 500);
  ctx.fillStyle = '#2a1a10'; ctx.fillRect(-900, 480, 1800, 26);
  // window with blinds, desert light outside
  drawWindowFrame(ctx, 220, -560, 420, 520, { frame: '#3a2618', outside: '#ffd89a', blinds: .55 + Math.sin(t * 1.3) * .02 });
  // curtains blowing
  for (const sd of [0, 1]) {
    const x = sd ? 660 : 200, sw = Math.sin(t * 2.4 + sd) * 18 + Math.sin(t * 5.1) * 6;
    ctx.fillStyle = 'rgba(140,60,40,.85)';
    ctx.beginPath(); ctx.moveTo(x - 40, -600); ctx.lineTo(x + 40, -600); ctx.quadraticCurveTo(x + 30 + sw, -200, x + 40 + sw * 1.5, 40); ctx.lineTo(x - 40 + sw, 40); ctx.quadraticCurveTo(x - 50 + sw * .5, -200, x - 40, -600); ctx.fill();
  }
  // light slats on floor/wall from blinds
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let k = 0; k < 9; k++) {
    const yy = -270 + k * 30;
    shaft(ctx, 430, yy, 14, -300 + k * 40, 700, 120, '#ffc070', .16 + .06 * kick(t, .2));
  }
  ctx.restore();
  // dresser, lamp, photos
  ctx.fillStyle = '#3a2418'; ctx.fillRect(-760, 150, 380, 340); ctx.fillStyle = '#4a3020';
  for (let k = 0; k < 3; k++) ctx.fillRect(-745, 170 + k * 105, 350, 90);
  ctx.fillStyle = '#c8a050'; for (let k = 0; k < 3; k++) { circ(ctx, -620, 215 + k * 105, 7); ctx.fill(); circ(ctx, -520, 215 + k * 105, 7); ctx.fill(); }
  ctx.fillStyle = '#e0c890'; ctx.beginPath(); ctx.moveTo(-660, -10); ctx.lineTo(-560, -10); ctx.lineTo(-530, 80); ctx.lineTo(-690, 80); ctx.fill();
  ctx.fillStyle = '#3a2a1e'; ctx.fillRect(-616, 80, 12, 70);
  glow(ctx, -610, 40, 300, '#ffb060', .35 + .05 * Math.sin(t * 20));
  ctx.fillStyle = '#2a1a12'; ctx.fillRect(-420, -360, 120, 150); ctx.fillStyle = '#8a7a60'; ctx.fillRect(-410, -350, 100, 130);
  ctx.fillStyle = '#2a1a12'; ctx.fillRect(-240, -420, 90, 110); ctx.fillStyle = '#6a8a9a'; ctx.fillRect(-232, -412, 74, 94);
  ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-360, -420); ctx.lineTo(-360, -380); ctx.stroke();
  // ceiling fan shadow sweeping
  ctx.save(); ctx.globalAlpha = .18; ctx.translate(0, -300); ctx.rotate(t * 2.5); ctx.fillStyle = '#000';
  for (let i = 0; i < 4; i++) { ctx.rotate(TAU / 4); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(900, -80); ctx.lineTo(900, 80); ctx.fill(); }
  ctx.restore();
}
function shotSickRoom(ctx, lt, t) {
  const z = 1.3 + lt * .06 + kick(t) * .008;
  cam(ctx, { x: 120 + lt * 30, y: 60, z }, () => {
    bedroom(ctx, t);
    drawBed(ctx, -60, 560, 1.15, { blanket: '#6a3a2e' });
    // nightstand with thermometer, glass, tissues
    ctx.fillStyle = '#3a2418'; ctx.fillRect(430, 260, 220, 260);
    ctx.fillStyle = 'rgba(200,230,240,.6)'; rrect(ctx, 470, 180, 50, 80, 8); ctx.fill();
    ctx.fillStyle = '#e8e4dc'; ctx.fillRect(540, 220, 70, 40); ctx.fillStyle = '#f4f0ea'; ell(ctx, 575, 214, 26, 14); ctx.fill();
    ctx.fillStyle = '#e8e8e8'; ctx.fillRect(480, 248, 120, 8); ctx.fillStyle = '#c82020'; ctx.fillRect(480, 249, 60 + seg(lt, 0, 1) * 50, 6);
    // man sitting on bed edge, hunched, breathing hard
    const br = Math.sin(t * TAU / BEAT) * .5 + .5;
    drawFigure(ctx, {
      x: 80, y: 470, s: .72, torso: .38 + br * .03, headTilt: .15, shirt: '#e0d8c8', pants: '#3a4a66', skin: P.skinB, shade: P.shadeB, light: 1, breath: br,
      legL: [-1.5, 1.45], legR: [-1.45, 1.5], armL: [-.6, -.9], armR: [-.9, -.6],
      head: { hairStyle: 'short', hair: '#1a1410', t, stubble: 1, eye: .5, tired: 1, mouth: .25 + br * .2, pale: .45, sweat: 1, flush: .6, look: [0, .5], seed: 8, ageLines: .6, lightCol: '#ffc080' },
    });
  });
  drawDust(ctx, DUST.warm, t, [0, 0, W, H], { vx: 10, vy: -8, size: 6, alpha: .45, mask: (x, y) => clamp(1 - Math.abs((x - 600) - (y - 700) * .5) / 500) });
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(120,90,80,.35)'; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function shotHands(ctx, lt, t) {
  // trembling hands hold a glass of water: ripples
  const z = 1 + lt * .08;
  const bg = cache('handsBg', 1300, 2100, (g) => { g.translate(650, 1050); bedroom(g, 0); });
  const bgb = blurred('handsBgB', bg, 26);
  ctx.drawImage(bgb, -110, -90);
  ctx.fillStyle = 'rgba(20,10,6,.35)'; ctx.fillRect(0, 0, W, H);
  const tr = [noise1(t * 26, 1) * 9 + kick(t) * 6, noise1(t * 24, 2) * 7];
  cam(ctx, { x: 0, y: -20, z }, () => {
    // forearms
    ctx.lineCap = 'round';
    for (const sd of [-1, 1]) {
      ctx.strokeStyle = P.shadeB; ctx.lineWidth = 190; ctx.beginPath(); ctx.moveTo(sd * 760, 1000); ctx.lineTo(sd * 230 + tr[0], 60 + tr[1]); ctx.stroke();
      ctx.strokeStyle = P.skinB; ctx.lineWidth = 150; ctx.beginPath(); ctx.moveTo(sd * 740 - sd * 20, 990); ctx.lineTo(sd * 220 + tr[0], 50 + tr[1]); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,220,180,.18)'; ctx.lineWidth = 40; ctx.beginPath(); ctx.moveTo(sd * 700, 960); ctx.lineTo(sd * 200 + tr[0], 30 + tr[1]); ctx.stroke();
      ctx.strokeStyle = '#e0d8c8'; ctx.lineWidth = 230; ctx.beginPath(); ctx.moveTo(sd * 900, 1300); ctx.lineTo(sd * 680, 960); ctx.stroke();
    }
    // glass
    ctx.save(); ctx.translate(tr[0], tr[1]);
    ctx.fillStyle = 'rgba(200,225,235,.22)'; ctx.beginPath(); ctx.moveTo(-170, -380); ctx.lineTo(170, -380); ctx.lineTo(140, 260); ctx.lineTo(-140, 260); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -200, 0, 260, [[0, 'rgba(150,200,220,.55)'], [1, 'rgba(60,110,140,.75)']]);
    ctx.beginPath(); ctx.moveTo(-160, -200); ctx.lineTo(160, -200); ctx.lineTo(140, 255); ctx.lineTo(-140, 255); ctx.closePath(); ctx.fill();
    // water surface (ellipse) with rings
    ctx.fillStyle = 'rgba(190,230,245,.55)'; ell(ctx, 0, -200, 160, 34); ctx.fill();
    ctx.save(); ell(ctx, 0, -200, 160, 34); ctx.clip();
    for (let k = 0; k < 5; k++) {
      const ph = ((t * 1.8 + k / 5) % 1);
      ctx.strokeStyle = `rgba(255,255,255,${(1 - ph) * .7})`; ctx.lineWidth = 3; ell(ctx, 0, -200, ph * 170, ph * 36); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 4; ell(ctx, 0, -380, 170, 36); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(-130, -360, 22, 600);
    ctx.restore();
    drawHand(ctx, -250 + tr[0], -40 + tr[1], 3.0, -1.62, P.skinB, P.shadeB, { curl: .5 });
    drawHand(ctx, 250 + tr[0], -20 + tr[1], 3.0, 1.62, P.skinB, P.shadeB, { curl: .5 });
    // sweat sheen
    glow(ctx, 0, -100, 600, '#ffd8a8', .12);
  });
  shaft(ctx, 900, 0, 200, 300, H, 600, '#ffc070', .16);
}
function shotBlurPOV(ctx, lt, t) {
  // blurred, doubled vision: wife in doorway, room swaying
  const sway = Math.sin(t * 1.7) * .05, dbl = 20 + 30 * (Math.sin(t * 3.1) * .5 + .5);
  const scene = cache('povScene', 1300, 2100, (g) => {
    g.translate(650, 1050);
    g.fillStyle = '#4a3428'; g.fillRect(-650, -1050, 1300, 2100);
    g.drawImage(stainTex('pw', 600, 900, 4, '#000', 70, .4), -650, -1050, 1300, 2100);
    // doorway with hall light
    g.fillStyle = '#2a1a10'; g.fillRect(-260, -700, 520, 1100);
    g.fillStyle = lg(g, 0, -660, 0, 400, [[0, '#ffe0a8'], [1, '#c87838']]); g.fillRect(-220, -660, 440, 1060);
    drawFigure(g, { x: 0, y: 340, s: .78, shirt: '#3a5a8a', pants: '#2a2a3a', skin: P.skinC, shade: P.shadeC, light: -1, armL: [.3, .4], armR: [-1.2, -1.2], head: { hairStyle: 'long', hair: '#3a2214', female: true, fear: .8, mouth: .3, t: 0, eye: 1, blink: false } });
    g.drawImage(woodTex('floor2', 1300, 700, '#5a3a26', '#2a160c', 70, 4), -650, 400);
  });
  const sb = blurred('povSceneB', scene, 10);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(sway); ctx.scale(1.08 + lt * .03, 1.08 + lt * .03);
  ctx.globalAlpha = 1; ctx.drawImage(sb, -650 - dbl, -1050);
  ctx.globalAlpha = .5; ctx.drawImage(sb, -650 + dbl, -1050 + dbl * .3);
  ctx.restore(); ctx.globalAlpha = 1;
  // heartbeat darkening at edges
  ctx.fillStyle = rg(ctx, W / 2, H / 2, H * .15, H * .6, [[0, 'rgba(0,0,0,0)'], [1, `rgba(20,0,0,${.6 + kick(t, .2) * .3})`]]); ctx.fillRect(0, 0, W, H);
  // eyelid blink-close from top/bottom
  const lid = .12 + .25 * Math.max(0, Math.sin(t * 2.2)) + kick(t, .15) * .05;
  ctx.fillStyle = '#050202'; ctx.fillRect(0, 0, W, H * lid * .5); ctx.fillRect(0, H - H * lid * .5, W, H * lid * .5);
}
function shotFaceLabored(ctx, lt, t) {
  ctx.fillStyle = '#1a100c'; ctx.fillRect(0, 0, W, H);
  const z = 1 + E.in(seg(lt, 0, 2.2)) * .65;
  const br = Math.sin(t * TAU / BEAT) * .5 + .5;
  cam(ctx, { x: 0, y: lerp(0, 180, E.in(seg(lt, 0, 2.2))), z }, () => {
    pillow(ctx, 0, -420, 1.3);
    drawBust(ctx, {
      x: 0, y: -150, s: 2.35, shirt: '#e0d8c8', skin: P.skinB, shade: P.shadeB, light: 1, hairStyle: 'short', hair: '#1a1410', t, stubble: 1, seed: 8, ageLines: .6,
      eye: .35 + .1 * br, tired: 1, mouth: .35 + br * .35, mouthW: .4, pale: .6, sweat: 1, flush: .7, fear: .5, look: [.1, -.2], breath: br, rot: -.06,
      lightCol: '#ffc080', rim: .4,
    });
  });
  // blind stripes across the face
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let k = 0; k < 7; k++) shaft(ctx, -200, 300 + k * 170 + Math.sin(t) * 10, 60, W + 200, 140 + k * 170, 70, '#ffb060', .13);
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  for (let k = 0; k < 7; k++) shaft(ctx, -200, 385 + k * 170, 90, W + 200, 225 + k * 170, 100, '#000000', .3, 'source-over');
  ctx.restore();
  // darkness swallowing at the end (into the body)
  const dk = E.in(seg(lt, 1.5, 2.2));
  ctx.fillStyle = rg(ctx, W / 2, H * .62, 0, H * (1.1 - dk), [[0, `rgba(0,0,0,${dk})`], [.6, `rgba(0,0,0,${dk})`], [1, `rgba(0,0,0,${dk * .5})`]]); ctx.fillRect(0, 0, W, H);
}

// ============================================================================ 4. INSIDE THE BODY
function bodyInterior(ctx, t, o = {}) {
  ctx.fillStyle = rg(ctx, W / 2, H * .45, 50, H * .8, [[0, '#3a0a14'], [.6, '#1a0408'], [1, '#080103']]); ctx.fillRect(0, 0, W, H);
  // heart glow pulse behind
  glow(ctx, W * .56, H * .58, 520, '#ff2a3a', .28 + kick(t, .15) * .35);
  // floating cells
  drawDust(ctx, DUST.cells, t, [0, 0, W, H], { vx: 25, vy: -15, size: 14, alpha: .5, color: '#ff6070', hard: .6 });
}
function pillow(ctx, x, y, s, col = '#cfc6b4') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ell(ctx, 10, 30, 520, 250); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-500, -120); ctx.bezierCurveTo(-300, -230, 300, -230, 500, -120); ctx.bezierCurveTo(560, 0, 540, 140, 480, 220);
  ctx.bezierCurveTo(200, 290, -200, 290, -480, 220); ctx.bezierCurveTo(-540, 140, -560, 0, -500, -120); ctx.closePath();
  ctx.fillStyle = rg(ctx, -150, -120, 50, 700, [[0, mixHex(col, '#ffffff', .25)], [.6, col], [1, mixHex(col, '#000000', .45)]]); ctx.fill();
  ctx.strokeStyle = hexA(mixHex(col, '#000000', .5), .4); ctx.lineWidth = 8;
  for (const f of [[-380, -100, -250, 60], [300, -140, 380, 40], [-60, 180, 140, 160], [-430, 120, -300, 200]]) { ctx.beginPath(); ctx.moveTo(f[0], f[1]); ctx.quadraticCurveTo((f[0] + f[2]) / 2 + 30, (f[1] + f[3]) / 2 - 30, f[2], f[3]); ctx.stroke(); }
  ctx.restore();
}
function ribsBack(ctx, t, a = 1) {
  ctx.save(); ctx.globalAlpha = .35 * a; ctx.lineCap = 'round';
  for (let k = 0; k < 8; k++) {
    const y = 360 + k * 170 + Math.sin(t * 1.5) * 6;
    for (const sd of [-1, 1]) {
      ctx.strokeStyle = lg(ctx, W / 2, 0, W / 2 + sd * 560, 0, [[0, '#a05060'], [1, '#3a0a18']]); ctx.lineWidth = 46;
      ctx.beginPath(); ctx.moveTo(W / 2 + sd * 40, y); ctx.bezierCurveTo(W / 2 + sd * 330, y - 110, W / 2 + sd * 560, y - 20, W / 2 + sd * 600, y + 200); ctx.stroke();
    }
  }
  ctx.fillStyle = '#7a3040'; ctx.fillRect(W / 2 - 30, 280, 60, 1500);
  ctx.restore();
}
function ribsFG(ctx, t, z, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  ctx.strokeStyle = 'rgba(25,4,8,.9)'; ctx.lineCap = 'round';
  for (let k = 0; k < 7; k++) {
    const y = -800 + k * 290 + Math.sin(t * 1.5) * 10;
    for (const sd of [-1, 1]) {
      ctx.lineWidth = 70 * z; ctx.beginPath(); ctx.moveTo(W / 2 + sd * 60, H / 2 + y * z); ctx.bezierCurveTo(W / 2 + sd * 500 * z, H / 2 + (y - 200) * z, W / 2 + sd * 900 * z, H / 2 + (y + 100) * z, W / 2 + sd * 1000 * z, H / 2 + (y + 500) * z); ctx.stroke();
    }
  }
  ctx.restore();
}
function shotLungsReveal(ctx, lt, t) {
  bodyInterior(ctx, t);
  ribsBack(ctx, t, .9);
  const z = lerp(2.6, .95, E.inOut(seg(lt, 0, 1.6))) + E.in(seg(lt, 2.6, 3.53)) * .5 + kick(t) * .02;
  const br = Math.sin(t * TAU / (BAR / 2)) * .5 + .5;
  const fl = .08 + seg(t, 18.5, 21.18) * .27;
  cam(ctx, { x: 0, y: lerp(-420, 0, E.inOut(seg(lt, 0, 1.6))) + E.in(seg(lt, 2.6, 3.53)) * 180, z }, () => {
    drawLungs(ctx, { x: 0, y: 40, s: 1.25, breath: br, fluid: fl, t, glow: kick(t, .15) });
    // pulmonary vessels
    ctx.strokeStyle = 'rgba(120,20,40,.5)'; ctx.lineWidth = 22; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(60, 0); ctx.bezierCurveTo(140, 80, 200, 60, 260, 140); ctx.moveTo(-60, 0); ctx.bezierCurveTo(-140, 80, -200, 60, -260, 140); ctx.stroke();
  });
  drawDust(ctx, DUST.bubbles, t, [0, 0, W, H], { vx: 0, vy: -60, size: 8, alpha: .25 * fl * 3, color: '#a0e0ff', hard: .7 });
}
function alveoliCluster(ctx, x, y, s, t, fill, seed) {
  const r = mulberry(seed);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // bronchiole
  ctx.strokeStyle = '#c8707a'; ctx.lineWidth = 46; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -600); ctx.quadraticCurveTo(10, -300, 0, -120); ctx.stroke();
  const sacs = [];
  for (let i = 0; i < 22; i++) { const a = r() * TAU, rr = 40 + r() * 170; sacs.push([Math.cos(a) * rr * 1.1, Math.sin(a) * rr * .9 + 30, 55 + r() * 30]); }
  sacs.sort((a, b) => a[1] - b[1]);
  for (const [sx, sy, sr] of sacs) {
    const br = 1 + Math.sin(t * TAU / (BAR / 2)) * .03;
    ctx.fillStyle = rg(ctx, sx - sr * .35, sy - sr * .4, sr * .1, sr * 1.1, [[0, '#ffc8c0'], [.5, '#e07a84'], [1, '#6a1a2a']]);
    circ(ctx, sx, sy, sr * br); ctx.fill();
    // fluid level in each sac
    if (fill > 0) {
      ctx.save(); circ(ctx, sx, sy, sr * br - 3); ctx.clip();
      const lvl = sy + sr - fill * sr * 2.1 + Math.sin(t * 4 + sx) * 3;
      ctx.fillStyle = 'rgba(90,170,210,.72)'; ctx.fillRect(sx - sr, lvl, sr * 2, sr * 2.5);
      ctx.fillStyle = 'rgba(220,250,255,.8)'; ctx.fillRect(sx - sr, lvl, sr * 2, 3);
      ctx.restore();
    }
    ctx.strokeStyle = 'rgba(255,210,200,.4)'; ctx.lineWidth = 3; circ(ctx, sx, sy, sr * br); ctx.stroke();
  }
  // capillary net wrapping the sacs
  ctx.lineCap = 'round';
  for (const [sx, sy, sr] of sacs) {
    for (let k = 0; k < 3; k++) {
      const a0 = r() * TAU, a1 = a0 + .8 + r() * 1.4;
      ctx.strokeStyle = k ? 'rgba(170,20,40,.55)' : 'rgba(90,40,120,.5)'; ctx.lineWidth = 4 + r() * 3;
      ctx.beginPath(); ctx.arc(sx, sy, sr * (.72 + r() * .2), a0, a1); ctx.stroke();
    }
  }
  ctx.restore();
}
function shotAlveoli(ctx, lt, t) {
  bodyInterior(ctx, t);
  const z = lerp(.8, 1.25, E.inOut(seg(lt, 0, 3.5))) + kick(t) * .02;
  const fill = seg(t, 21.18, 24.7) * .8;
  cam(ctx, { x: 0, y: -80, z }, () => {
    alveoliCluster(ctx, -260, -380, 1.05, t, fill * .8, 3);
    alveoliCluster(ctx, 280, 80, 1.25, t, fill, 4);
    alveoliCluster(ctx, -200, 520, 1.15, t, fill * .9, 5);
    // leaking droplets
    const r = mulberry(61);
    for (let i = 0; i < 40; i++) {
      const x = (r() - .5) * 900, y0 = (r() - .5) * 1200, ph = (t * (.6 + r()) + r()) % 1;
      ctx.fillStyle = `rgba(150,215,240,${Math.sin(ph * Math.PI) * .9})`;
      ctx.beginPath(); const yy = y0 + ph * 90; ctx.moveTo(x, yy - 14); ctx.quadraticCurveTo(x + 9, yy, x, yy + 8); ctx.quadraticCurveTo(x - 9, yy, x, yy - 14); ctx.fill();
    }
  });
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(80,160,220,${fill * .12})`; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function shotUnderwater(ctx, lt, t) {
  // POV: inside a flooded alveolus, looking up at a shrinking surface of light
  const sink = E.inOut(seg(lt, 0, 1.76));
  ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, mixHex('#6ac0e0', '#1a3a5a', sink)], [.35, mixHex('#1a5a80', '#0a1a30', sink)], [1, '#020814']]); ctx.fillRect(0, 0, W, H);
  // surface + caustics
  const sy = lerp(420, 160, sink);
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let k = 0; k < 9; k++) {
    const x = W / 2 + (k - 4) * 150 + Math.sin(t * .8 + k) * 40;
    shaft(ctx, x, sy, 60 + 30 * Math.sin(t + k), x + (k - 4) * 60, H, 200, '#a0e8ff', (.12 + .08 * Math.sin(t * 2 + k)) * (1 - sink * .6));
  }
  ctx.restore();
  ctx.strokeStyle = `rgba(210,245,255,${.7 - sink * .4})`; ctx.lineWidth = 4;
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 20) { const y = sy - row * 40 + Math.sin(x * .02 + t * 3 + row) * 10 + Math.sin(x * .007 - t * 2) * 14; x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke();
  }
  // alveolar walls curving around (pink membrane at edges)
  ctx.fillStyle = rg(ctx, W / 2, H * .5, H * .3, H * .75, [[0, 'rgba(0,0,0,0)'], [.7, 'rgba(120,30,50,.35)'], [1, 'rgba(60,10,20,.9)']]); ctx.fillRect(0, 0, W, H);
  // rising bubbles (beat pulses)
  const r = mulberry(70);
  for (let i = 0; i < 60; i++) {
    const x0 = r() * W, sp = 120 + r() * 260, ph = r(), rad = 4 + r() * 18;
    const y = H - ((t * sp / H + ph) % 1) * (H - sy);
    const x = x0 + Math.sin(t * 3 + i) * 14;
    ctx.strokeStyle = 'rgba(220,250,255,.75)'; ctx.lineWidth = 2.5; circ(ctx, x, y, rad * (1 + kick(t) * .15)); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.6)'; circ(ctx, x - rad * .35, y - rad * .35, rad * .25); ctx.fill();
  }
  drawDust(ctx, DUST.cool, t, [0, 0, W, H], { vx: 5, vy: -20, size: 5, alpha: .4, color: '#9ad8ff' });
}

// ============================================================================ 5. HOSPITAL
function shotXrayLightbox(ctx, lt, t) {
  const off = t >= 27.79 && t < 28.24;
  const fl = off ? 0 : (t > 27.5 ? (Math.sin(t * 90) > 0 ? 1 : .25) : 1);
  ctx.fillStyle = '#0a1012'; ctx.fillRect(0, 0, W, H);
  const z = 1.05 + lt * .07;
  cam(ctx, { x: lt * -20, y: -100, z }, () => {
    ctx.fillStyle = '#1a2224'; ctx.fillRect(-700, -1100, 1400, 2200);
    if (!off) drawXrayFilm(ctx, -60, -150, 820, 1000, t, .7 + .25 * seg(lt, 0, 1.2), fl);
    else { ctx.fillStyle = '#05080a'; ctx.fillRect(-470, -650, 820, 1000); }
    if (fl > .5) glow(ctx, -60, -150, 900, '#a8e0ff', .25);
    // doctor silhouette (back of head + shoulder) and pen pointing
    ctx.fillStyle = '#060808'; ell(ctx, 360, 420, 190, 230); ctx.fill(); ctx.fillRect(100, 560, 700, 800); ell(ctx, 330, 650, 380, 140); ctx.fill();
    ctx.strokeStyle = hexA('#a8e0ff', .5 * fl); ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(360, 420, 190, 230, 0, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
    const pt = E.inOut(seg(lt, .3, .9));
    ctx.strokeStyle = '#080a0a'; ctx.lineWidth = 60; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(150, 700); ctx.lineTo(lerp(150, -60, pt), lerp(700, 40, pt)); ctx.stroke();
    ctx.strokeStyle = '#c8c8c8'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(lerp(150, -60, pt), lerp(700, 40, pt)); ctx.lineTo(lerp(150, -60, pt) - 40, lerp(700, 40, pt) - 80); ctx.stroke();
  });
  if (off) { ctx.fillStyle = 'rgba(0,0,0,.85)'; ctx.fillRect(0, 0, W, H); }
  drawDust(ctx, DUST.cool, t, [0, 0, W, H], { vx: 8, vy: -5, size: 5, alpha: .35 * fl, color: '#c8f0ff' });
}
function corridor(ctx, t, travel, o = {}) {
  // one-point perspective corridor. vanishing point (W/2, H*0.42)
  const vx = W / 2 + (o.vxOff || 0), vy = H * .42;
  ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#2a3a38'], [.42, '#5a6a64'], [1, '#2a302c']]); ctx.fillRect(0, 0, W, H);
  // floor
  ctx.fillStyle = lg(ctx, 0, vy, 0, H, [[0, '#6a7a70'], [1, '#2a3430']]);
  ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(W + 600, H); ctx.lineTo(-600, H); ctx.closePath(); ctx.fill();
  // ceiling
  ctx.fillStyle = lg(ctx, 0, 0, 0, vy, [[0, '#c8d0c8'], [1, '#6a7470']]);
  ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(W + 600, 0); ctx.lineTo(-600, 0); ctx.closePath(); ctx.fill();
  // walls
  ctx.fillStyle = lg(ctx, 0, 0, vx, 0, [[0, '#7a8a80'], [1, '#3a4440']]); ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(-600, 0); ctx.lineTo(-600, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = lg(ctx, W, 0, vx, 0, [[0, '#7a8a80'], [1, '#3a4440']]); ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(W + 600, 0); ctx.lineTo(W + 600, H); ctx.closePath(); ctx.fill();
  // depth slices: lights, doors, floor tiles
  const N = 14;
  for (let i = N; i >= 0; i--) {
    let d = (i - (travel % 1)) / N; if (d <= 0.001) continue;
    const s = 1 / (d * 6 + .25);   // scale factor
    const px = (x) => vx + x * s, py = (y) => vy + y * s;
    // fluorescent panel
    const flick = (i + Math.floor(travel)) % 7 === 3 ? (Math.sin(t * 60 + i) > 0 ? 1 : .3) : 1;
    const lw = 360 * s, lh = 40 * s;
    ctx.fillStyle = `rgba(230,255,240,${.95 * flick})`; ctx.fillRect(px(-180), py(-560), lw, lh);
    if (s > .3) glow(ctx, px(0), py(-540), 700 * s, '#c8ffe8', .18 * flick * (.7 + kick(t) * .5));
    // doors on both walls
    if (i % 2 === 0) for (const sd of [-1, 1]) {
      ctx.fillStyle = 'rgba(60,80,90,.9)';
      const x1 = px(sd * 540), x2 = vx + sd * 540 * (1 / ((d + .5 / N) * 6 + .25));
      ctx.beginPath(); ctx.moveTo(x1, py(-260)); ctx.lineTo(x2, vy - 260 / ((d + .5 / N) * 6 + .25)); ctx.lineTo(x2, vy + 560 / ((d + .5 / N) * 6 + .25)); ctx.lineTo(x1, py(560)); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(200,230,240,.35)'; ctx.fillRect(Math.min(x1, x2) + Math.abs(x2 - x1) * .25, py(-160), Math.abs(x2 - x1) * .4, 120 * s);
    }
    // floor tile line + handrail
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(px(-540), py(560)); ctx.lineTo(px(540), py(560)); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(px(-500), py(560), 1000 * s, 3);
  }
  ctx.strokeStyle = 'rgba(200,200,190,.6)'; ctx.lineWidth = 8;
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(vx + sd * 540 / (6 + .25), vy + 60 / (6.25)); ctx.lineTo(W / 2 + sd * 540 / .25, vy + 60 / .25); ctx.stroke(); }
  // floor reflections of lights
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, vy, 0, H, [[0, 'rgba(200,255,230,.25)'], [1, 'rgba(200,255,230,0)']]);
  ctx.beginPath(); ctx.moveTo(vx - 10, vy); ctx.lineTo(vx + 10, vy); ctx.lineTo(W / 2 + 200, H); ctx.lineTo(W / 2 - 200, H); ctx.fill(); ctx.restore();
  // signage
  ctx.fillStyle = '#1a4a3a'; const ss = 1 / (.5 * 6 + .25);
  ctx.fillRect(vx - 200 * ss, vy - 470 * ss, 400 * ss, 80 * ss);
  ctx.fillStyle = '#e8f0e0'; ctx.font = `700 ${46 * ss}px Inter`; ctx.textAlign = 'center'; ctx.fillText('ICU  →', vx, vy - 415 * ss);
}
function shotCorridor(ctx, lt, t) {
  const travel = lt * 3.2;
  const [sx, sy] = shake(t, 5 + kick(t) * 6, 12);
  ctx.save(); ctx.translate(sx, sy);
  corridor(ctx, t, travel, { vxOff: Math.sin(lt * 1.5) * 40 });
  // staff running toward camera pushing gurney (grows)
  const gp = E.inOut(seg(lt, 0, 2.5));
  const gs = lerp(.7, 2.6, gp), gx = W / 2 + lerp(0, -420, gp), gy = H * .42 + lerp(140, 1500, gp);
  const run = walkPose((t / BEAT) % 1, 1.2);
  drawFigure(ctx, Object.assign({}, run, { x: gx + 360 * gs * .45, y: gy - 20 * gs, s: gs * .42, coat: false, shirt: '#3a8a8a', pants: '#3a8a8a', skin: P.skinD, shade: P.shadeD, torso: -.15, armR: [-1.4, -.3], armL: [-1.2, -.4], head: { hairStyle: 'cap', cap: '#3a8a8a', t, fear: .6, mouth: .5, look: [-.5, 0], seed: 21 } }));
  drawGurney(ctx, gx, gy, gs * .55, { patient: { t, seed: 30, skin: P.skinA, shade: P.shadeA, hairStyle: 'messy', hair: '#2a1a10' } });
  drawFigure(ctx, Object.assign({}, walkPose((t / BEAT + .5) % 1, 1.2), { x: gx - 380 * gs * .45, y: gy - 10 * gs, s: gs * .44, coat: true, shirt: '#5a7a9a', pants: '#2a3a4a', skin: P.skinE, shade: P.shadeE, torso: -.12, armR: [-1.3, -.2], armL: [-1.1, -.5], head: { hairStyle: 'short', hair: '#6a5a4a', t, fear: .4, angry: .4, mouth: .7, seed: 22, glasses: true } }));
  // nurse crossing near camera (motion blur streak)
  const cx = lerp(-400, W + 400, seg(lt, 1.3, 2.1));
  if (lt > 1.3 && lt < 2.1) {
    ctx.save(); ctx.globalAlpha = .9;
    drawFigure(ctx, Object.assign({}, walkPose((t / BEAT) % 1, 1.3), { x: cx, y: H + 380, s: 1.4, shirt: '#8aa0c8', pants: '#8aa0c8', skin: P.skinC, shade: P.shadeC, head: { hairStyle: 'bun', hair: '#3a2214', female: true, t, look: [1, 0], seed: 23 } }));
    ctx.restore();
    ctx.fillStyle = 'rgba(200,220,230,.15)'; ctx.fillRect(cx - 700, 700, 500, 1300);
  }
  ctx.restore();
  drawDust(ctx, DUST.cool, t, [0, 0, W, H], { vx: 0, vy: 30, size: 4, alpha: .3, color: '#e0fff0' });
}
function shotPatient(ctx, lt, t) {
  const z = 1.0 + lt * .05 + kick(t) * .01;
  ctx.fillStyle = '#1a2422'; ctx.fillRect(0, 0, W, H);
  cam(ctx, { x: lt * 15, y: 0, z }, () => {
    // wall + monitor + IV
    ctx.fillStyle = lg(ctx, 0, -1000, 0, 400, [[0, '#2a3a38'], [1, '#4a5a54']]); ctx.fillRect(-800, -1100, 1600, 1500);
    ctx.fillStyle = 'rgba(255,255,255,.04)'; for (let y = -1100; y < 400; y += 90) ctx.fillRect(-800, y, 1600, 3);
    drawMonitor(ctx, 300, -660, 1.0, t, { hr: 128, spo2: 84 });
    drawIV(ctx, -470, 300, 1.0, t);
    // bed: pillow + sheets
    pillow(ctx, 0, -20, 1.0, '#d8dee0');
    ctx.fillStyle = '#9ab8c8'; ctx.fillRect(-800, 460, 1600, 800);
    const br = kick(t, .3);
    drawBust(ctx, {
      x: -20, y: 80, s: 1.55, shirt: '#b8c8d0', gown: true, skin: P.skinA, shade: P.shadeA, light: 1, hairStyle: 'messy', hair: '#2a1a10', t, seed: 3,
      eye: .45, tired: 1, mouth: .45, pale: .75, sweat: 1, fear: .6, look: [.4, -.3], mask: 1, maskFog: .2 + br * .7, breath: br, stubble: .6, rot: .08,
      lightCol: '#c8ffe8', rim: .5,
    });
    // nurse hands adjusting mask
    const hp = E.inOut(seg(lt, .3, 1.0)) * (1 - E.inOut(seg(lt, 2.0, 2.6)));
    drawHand(ctx, lerp(700, 140, hp), lerp(-200, 60, hp), 1.5, lerp(-1.2, -1.9, hp), P.skinC, P.shadeC, { curl: .3 });
  });
  glow(ctx, W * .78, H * .18, 500, '#40ff90', .12);
  drawDust(ctx, DUST.cool, t, [0, 0, W, H], { vx: 6, vy: -4, size: 5, alpha: .3, color: '#d0fff0' });
}
function shotDoctors(ctx, lt, t) {
  const orbit = lt / 1.76;
  ctx.fillStyle = '#1e2a28'; ctx.fillRect(0, 0, W, H);
  cam(ctx, { x: lerp(-120, 120, orbit), y: 0, z: 1.08 + kick(t) * .01 }, () => {
    ctx.fillStyle = '#3a4a46'; ctx.fillRect(-900, -1100, 1800, 2200);
    // lightboxes with films behind
    for (const [x, w] of [[-420, .6], [80, .85], [560, .55]]) drawXrayFilm(ctx, x - lerp(-120, 120, orbit) * .3, -560, 420, 520, t, w, .9);
    glow(ctx, 0, -560, 1000, '#a0e0ff', .2);
    // bulletin / clipboard notes
    ctx.fillStyle = '#c8b890'; ctx.fillRect(-800, -230, 220, 300); ctx.fillStyle = 'rgba(0,0,0,.4)'; for (let k = 0; k < 8; k++) ctx.fillRect(-780, -200 + k * 32, 160 - (k % 3) * 30, 6);
  });
  cam(ctx, { x: lerp(-200, 200, orbit), y: 0, z: 1.08 }, () => {
    // doctor 2 (older, glasses), left
    drawBust(ctx, { x: -260, y: -60, s: 1.45, shirt: '#5a7a9a', coat: true, stetho: true, skin: P.skinE, shade: P.shadeE, light: 1, hairStyle: 'bald', hair: '#9a8a7a', t, seed: 41, ageLines: 1, fear: .45, frown: .8, look: [.6, .1], eye: .9, lightCol: '#c8f0ff', rim: .8, rot: .05 });
    // glasses
    ctx.save(); ctx.translate(-260, -60); ctx.scale(1.45, 1.45);
    ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 4; for (const sx of [-1, 1]) { rrect(ctx, sx * 36 - 30, -26, 60, 40, 12); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-6, -10); ctx.lineTo(6, -10); ctx.stroke(); ctx.restore();
    // doctor 1 (woman), right, hand on chin
    drawBust(ctx, { x: 280, y: 120, s: 1.6, shirt: '#2a4a5a', coat: true, skin: P.skinD, shade: P.shadeD, light: -1, hairStyle: 'bun', hair: '#120c08', female: true, t, seed: 42, fear: .65, frown: .5, look: [-.6, -.2], eye: 1, lightCol: '#c8f0ff', rim: .8, lipCol: '#7a3a34' });
    drawHand(ctx, 250, 330, 1.25, Math.PI + .3, P.skinD, P.shadeD, { curl: .7 });
    // clipboard
    ctx.save(); ctx.translate(-120, 700); ctx.rotate(-.2); ctx.fillStyle = '#7a5a3a'; ctx.fillRect(-160, -220, 320, 440); ctx.fillStyle = '#f0ece0'; ctx.fillRect(-140, -190, 280, 390);
    ctx.fillStyle = 'rgba(30,30,60,.6)'; for (let k = 0; k < 9; k++) ctx.fillRect(-120, -160 + k * 38, 200 - (k % 4) * 30, 7);
    ctx.font = '700 40px Inter'; ctx.fillStyle = '#b02020'; ctx.fillText('?', 90, 160); ctx.restore();
  });
  drawDust(ctx, DUST.cool, t, [0, 0, W, H], { vx: 10, size: 5, alpha: .3, color: '#e0f8ff' });
}

// ============================================================================ 6. THE HIDDEN SOURCE
function shedInterior(ctx, t, o = {}) {
  const wall = woodTex('shedwall', 1800, 1500, '#4a3020', '#1a0c06', 90, 21, true);
  ctx.drawImage(wall, -900, -1000);
  ctx.drawImage(stainTex('sw', 600, 500, 8, '#000', 60, .5), -900, -1000, 1800, 1500);
  // light gaps between planks
  for (let x = -900 + 90; x < 900; x += 90 * 3) { ctx.fillStyle = 'rgba(255,200,120,.65)'; ctx.fillRect(x - 2, -1000, 4, 1500); }
  // window
  drawWindowFrame(ctx, -560, -720, 300, 260, { frame: '#2a1a10', outside: '#ffc070' });
  ctx.fillStyle = 'rgba(80,60,40,.45)'; ctx.fillRect(-560, -720, 300, 260);   // grime
  ctx.strokeStyle = 'rgba(200,200,200,.25)'; ctx.lineWidth = 1.5;   // cobweb
  for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-560, -720); ctx.lineTo(-560 + Math.cos(k * .3) * 140, -720 + Math.sin(k * .3) * 140); ctx.stroke(); }
  for (let rr = 30; rr < 140; rr += 26) { ctx.beginPath(); ctx.arc(-560, -720, rr, 0, Math.PI / 2); ctx.stroke(); }
  // shelves
  drawShelfItems(ctx, 120, -560, 700, 3, t); drawShelfItems(ctx, 120, -260, 700, 4, t);
  // hanging tools
  ctx.strokeStyle = '#1a120c'; ctx.lineWidth = 8;
  for (const [x, len] of [[-180, 220], [-90, 300], [0, 180]]) {
    const sw = Math.sin(t * 2 + x) * .03; ctx.save(); ctx.translate(x, -800); ctx.rotate(sw);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len); ctx.stroke(); ctx.fillStyle = '#5a5a58'; ctx.fillRect(-30, len, 60, 26); ctx.restore();
  }
  // boxes / crates
  for (const [x, y, w, h, c] of [[300, 250, 260, 230, '#7a5a3a'], [520, 330, 220, 150, '#6a4a2e'], [-820, 260, 300, 220, '#8a6a42'], [-780, 120, 220, 140, '#7a5a3a']]) {
    ctx.fillStyle = c; ctx.fillRect(x, y, w, h); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 4; ctx.strokeRect(x, y, w, h);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + h); ctx.stroke();
  }
  ctx.drawImage(woodTex('shedfloor', 1800, 700, '#4a3020', '#1a0c06', 80, 22), -900, 480);
  ctx.fillStyle = 'rgba(30,20,10,.5)'; ctx.fillRect(-900, 480, 1800, 700);
  // droppings on floor near corner
  const r = mulberry(88); ctx.fillStyle = '#140a06';
  for (let i = 0; i < 40; i++) { ell(ctx, 380 + r() * 300, 520 + r() * 120, 5, 2.5, r() * 3); ctx.fill(); }
}
function shotSweep(ctx, lt, t) {
  const z = 1.08 + lt * .03 + kick(t) * .008;
  cam(ctx, { x: 80 + lt * 20, y: 230, z: z * 1.05 }, () => {
    shedInterior(ctx, t);
    // sunbeams from window and gaps
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    shaft(ctx, -410, -590, 260, 300, 700, 700, '#ffc070', .3 + .08 * kick(t, .2));
    shaft(ctx, 270, -1000, 20, 150, 700, 160, '#ffc070', .25);
    shaft(ctx, 540, -1000, 20, 460, 700, 140, '#ffc070', .22);
    ctx.restore();
    // woman sweeping — broom strokes land on beats
    const ph = ((t / BEAT) % 1), stroke = Math.sin(ph * Math.PI) * (ph < .5 ? 1 : -1);
    const bx = 100 + stroke * 60;
    drawFigure(ctx, {
      x: 120, y: 520, s: .82, torso: .3 + stroke * .05, headTilt: .2, shirt: '#5a7a9a', plaid: '#1a2a3a', pants: '#4a3a30', skin: P.skinC, shade: P.shadeC, light: -1,
      armR: [.6 + stroke * .2, -.8], armL: [.9 + stroke * .2, -.6], legL: [.25, 0], legR: [-.2, .1],
      head: { hairStyle: 'long', hair: '#4a2a18', female: true, t, look: [.2, .8], eye: .7, seed: 50, lightCol: '#ffc080' },
      item: (c, hr) => { c.strokeStyle = '#8a6a3a'; c.lineWidth = 14; c.beginPath(); c.moveTo(hr[0] - 60, hr[1] - 140); c.lineTo(hr[0] + 90, hr[1] + 380); c.stroke(); c.fillStyle = '#c8a050'; c.beginPath(); c.moveTo(hr[0] + 50, hr[1] + 360); c.lineTo(hr[0] + 150, hr[1] + 380); c.lineTo(hr[0] + 170, hr[1] + 470); c.lineTo(hr[0] + 30, hr[1] + 470); c.fill(); },
    });
    // dust puffs from each stroke (beat-synced)
    for (let k = 0; k < 6; k++) {
      const kb = Math.floor(t / BEAT) - k, age = t - kb * BEAT;
      if (age < 0) continue;
      const a = Math.exp(-age / 1.6) * .5, rr = 60 + age * 160;
      const px = bx + 170 + age * 90 + k * 13, py = 600 - age * 240;
      ctx.fillStyle = rg(ctx, px, py, 0, rr, [[0, `rgba(230,200,150,${a})`], [1, 'rgba(230,200,150,0)']]); ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2);
    }
  });
  drawDust(ctx, DUST.warm, t, [0, 0, W, H], { vx: 25, vy: -25, size: 7, alpha: .7, mask: (x, y) => clamp(1.2 - Math.abs((x - 360) - (y - 300) * .55) / 380) });
  drawDust(ctx, DUST.warm2, t, [0, 0, W, H], { vx: 12, vy: -10, size: 4, alpha: .35 });
}
function shotUnderFloor(ctx, lt, t) {
  // camera tilts down through the floorboards into the crawlspace nest
  const dive = E.inOut(seg(lt, 0, 1.0));
  ctx.fillStyle = '#050302'; ctx.fillRect(0, 0, W, H);
  cam(ctx, { x: 0, y: lerp(-700, 600, dive), z: 1.0 + kick(t) * .01 }, () => {
    // above floor: feet + broom
    ctx.fillStyle = '#3a2618'; ctx.fillRect(-700, -1500, 1400, 700);
    ctx.fillStyle = '#4a3a30'; ctx.fillRect(-200, -1250, 120, 420); ctx.fillRect(40, -1220, 120, 390);
    ctx.fillStyle = '#2a1a10'; ell(ctx, -150, -830, 110, 36); ctx.fill(); ell(ctx, 110, -830, 110, 36); ctx.fill();
    ctx.fillStyle = '#c8a050'; ctx.fillRect(250 + Math.sin(t * TAU / BEAT) * 60, -950, 200, 130);
    // floorboards cross-section
    ctx.drawImage(woodTex('xs', 1400, 120, '#5a3a24', '#2a160c', 120, 31), -700, -820);
    for (let x = -700; x < 700; x += 160) { ctx.fillStyle = 'rgba(0,0,0,.9)'; ctx.fillRect(x, -820, 6, 120); }
    // joists
    for (let x = -650; x < 700; x += 420) { ctx.fillStyle = lg(ctx, x, 0, x + 110, 0, [[0, '#3a2414'], [1, '#1a0e06']]); ctx.fillRect(x, -700, 110, 360); }
    // crawlspace dirt
    ctx.fillStyle = lg(ctx, 0, -700, 0, 1300, [[0, '#120a06'], [1, '#2a1a10']]); ctx.fillRect(-700, -340, 1400, 1700);
    // light slivers through cracks falling down
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let x = -700 + 160; x < 700; x += 160) shaft(ctx, x + 3, -700, 6, x + 40, 700, 80, '#ffc070', .3);
    ctx.restore();
    // nest: shredded insulation/paper
    const r = mulberry(91);
    for (let i = 0; i < 260; i++) {
      const a = r() * TAU, rr = Math.sqrt(r()) * 300;
      ctx.strokeStyle = ['#c8b890', '#e8d8b0', '#a08a68', '#d8a8a0'][i % 4]; ctx.lineWidth = 3 + r() * 5;
      const x = Math.cos(a) * rr * 1.3, y = 420 + Math.sin(a) * rr * .45;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + (r() - .5) * 60, y + (r() - .5) * 30, x + (r() - .5) * 90, y + (r() - .5) * 20); ctx.stroke();
    }
    ctx.fillStyle = '#0c0604';
    for (let i = 0; i < 120; i++) { ell(ctx, (r() - .5) * 1200, 500 + r() * 400, 6, 3, r() * 3); ctx.fill(); }
    // mice
    drawMouse(ctx, { x: -120, y: 380, s: 1.6, t, rimA: .7, look: Math.sin(t * 2) * .5, glint: .6 + kick(t) * .4 });
    drawMouse(ctx, { x: 260, y: 470, s: 1.3, flip: true, t: t + 2, rimA: .5, glint: .5 });
    drawMouse(ctx, { x: -420 + ((t * 120) % 300), y: 640, s: 1.1, t: t + 4, run: 1, gait: t * 3, rimA: .4, glint: .4 });
  });
  // dust raining through the cracks
  drawDust(ctx, DUST.warm2, t, [0, 0, W, H], { vx: 0, vy: 70, size: 4, alpha: .55, mask: (x) => clamp(1 - Math.abs(((x + 60) % 160) - 80) / 60) });
}
function shotInhale(ctx, lt, t) {
  const bg = cache('shedBg', 1500, 2300, (g) => { g.translate(750, 1150); shedInterior(g, 0); });
  const bgb = blurred('shedBgB', bg, 20);
  ctx.drawImage(bgb, -210 - lt * 15, -190);
  ctx.fillStyle = 'rgba(10,5,2,.35)'; ctx.fillRect(0, 0, W, H);
  const z = 1 + lt * .06;
  const br = Math.sin(t * TAU / (BEAT * 2)) * .5 + .5;
  cam(ctx, { x: 0, y: 40, z }, () => {
    drawBust(ctx, { x: -60, y: -120, s: 2.2, shirt: '#5a7a9a', plaid: '#1a2a3a', skin: P.skinC, shade: P.shadeC, light: -1, hairStyle: 'long', hair: '#4a2a18', female: true, t, seed: 50,
      eye: .85, look: [.3, .5], mouth: .12 + br * .1, breath: br, lightCol: '#ffc080', rim: .9, cough: 0, rot: .03 });
  });
  ctx.save(); ctx.globalCompositeOperation = 'screen'; shaft(ctx, 1080, 0, 300, 100, H, 900, '#ffc070', .35); ctx.restore();
  // contaminated particles streaming into nose and mouth on the inhale
  const nose = [W / 2 - 60 * z, H / 2 + (-40 - 120 + 40 * 2.2) * z];
  const r = mulberry(120);
  for (let i = 0; i < 120; i++) {
    const ph = (t * (.25 + r() * .25) + r()) % 1;
    const sx = r() * W, sy = H * (.55 + r() * .5);
    const k = E.in(ph) * (0.4 + br * .6);
    const x = lerp(sx, nose[0] + (r() - .5) * 40, k) + Math.sin(t * 3 + i) * 20 * (1 - k), y = lerp(sy, nose[1] + (r() - .5) * 40, k);
    const a = Math.sin(ph * Math.PI) * .9;
    const spr = sprite(i % 3 ? '#e8d0a0' : '#b8e070', 64, .2);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; const s = 5 + r() * 12; ctx.drawImage(spr, x - s, y - s, s * 2, s * 2); ctx.restore();
  }
}

// ============================================================================ 7. REVEAL THE VIRUS
function shotMouseHero(ctx, lt, t) {
  ctx.fillStyle = '#080504'; ctx.fillRect(0, 0, W, H);
  const z = 1.0 + E.out(seg(lt, 0, 2.2)) * .18 + kick(t) * .01;
  // bokeh dust background
  drawDust(ctx, DUST.big, t, [0, 0, W, H * .7], { vx: 6, vy: -4, size: 70, alpha: .12, color: '#ffb060' });
  cam(ctx, { x: 0, y: 200, z }, () => {
    ctx.save(); ctx.globalCompositeOperation = 'screen'; shaft(ctx, 200, -1400, 200, 0, 400, 900, '#ffd090', .45); ctx.restore();
    // wooden beam
    ctx.drawImage(woodTex('beam', 1600, 260, '#5a3a24', '#1a0c06', 260, 41), -800, 360);
    ctx.fillStyle = lg(ctx, 0, 360, 0, 620, [[0, 'rgba(255,200,130,.35)'], [.3, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.7)']]); ctx.fillRect(-800, 360, 1600, 260);
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ell(ctx, 0, 372, 300, 22); ctx.fill();
    const turn = E.inOut(seg(t, 43.2, 43.5));
    drawMouse(ctx, { x: -60, y: 300, s: 3.2, t, flip: false, look: lerp(-.2, .55, turn), glint: .5 + turn * .5 + kick(t) * .3, rimA: 1, rim: '#ffd090', ear: 1, sniff: 1 - turn * .7, rear: turn * .25 });
  });
  glow(ctx, W / 2, H * .55, 600, '#ff9a40', .1);
}
function shotMicroscope(ctx, lt, t) {
  ctx.fillStyle = '#020605'; ctx.fillRect(0, 0, W, H);
  const R = 500 + E.out(seg(lt, 0, .4)) * 40;
  ctx.save(); circ(ctx, W / 2, H * .5, R); ctx.clip();
  ctx.fillStyle = rg(ctx, W / 2, H * .5, 50, R, [[0, '#18402c'], [1, '#04120c']]); ctx.fillRect(0, 0, W, H);
  // background virions
  const r = mulberry(140);
  for (let i = 0; i < 26; i++) {
    const x = W / 2 + (r() - .5) * 1000 + Math.sin(t * .5 + i) * 30, y = H / 2 + (r() - .5) * 1000 + Math.cos(t * .4 + i) * 30, s = 60 + r() * 110;
    drawVirus(ctx, x, y, s * (1 + kick(t) * .05), t * .2 + i, .35 + r() * .3);
  }
  ctx.filter = 'none';
  const hz = E.outExpo(seg(lt, .1, 1.2));
  drawVirus(ctx, W / 2, H * .5, lerp(120, 640, hz) * (1 + kick(t) * .04), t * .3, 1);
  glow(ctx, W / 2, H * .5, 500, '#a0ff80', .12 + kick(t) * .1);
  ctx.restore();
  // scope ring
  ctx.strokeStyle = 'rgba(160,230,190,.35)'; ctx.lineWidth = 6; circ(ctx, W / 2, H * .5, R + 6); ctx.stroke();
  ctx.strokeStyle = 'rgba(160,230,190,.2)'; ctx.lineWidth = 2;
  for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * (R + 16), H * .5 + Math.sin(a) * (R + 16)); ctx.lineTo(W / 2 + Math.cos(a) * (R + (k % 6 ? 30 : 50)), H * .5 + Math.sin(a) * (R + (k % 6 ? 30 : 50))); ctx.stroke(); }
  // scale bar
  ctx.fillStyle = 'rgba(200,255,220,.7)'; ctx.fillRect(W / 2 + 220, H * .5 + R - 90, 160, 6);
  ctx.font = '500 26px "JetBrains Mono"'; ctx.textAlign = 'center'; ctx.fillText('100 nm', W / 2 + 300, H * .5 + R - 104);
}
function iconNode(ctx, x, y, s, kind, t, a) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(20,14,10,.8)'; circ(ctx, 0, 0, 150); ctx.fill();
  ctx.strokeStyle = 'rgba(255,190,110,.85)'; ctx.lineWidth = 6; circ(ctx, 0, 0, 150); ctx.stroke();
  if (kind === 'mouse') drawMouse(ctx, { x: -10, y: 30, s: .85, t, rimA: .6, glint: 1 });
  if (kind === 'drop') {
    const r = mulberry(5); ctx.fillStyle = '#2a1a10';
    for (let i = 0; i < 14; i++) { ell(ctx, (r() - .5) * 150, 30 + (r() - .5) * 70, 12, 5, r() * 3); ctx.fill(); }
    ctx.fillStyle = 'rgba(220,200,90,.5)'; ell(ctx, 30, 50, 70, 18); ctx.fill();
    drawVirus(ctx, -30, -50, 70, t, .9);
  }
  if (kind === 'dust') {
    for (let i = 0; i < 26; i++) { const r = mulberry(i + 3); const ph = (t * .5 + r()) % 1; const x = (r() - .5) * 200, y = 60 - ph * 160; ctx.fillStyle = i % 4 ? `rgba(230,200,150,${Math.sin(ph * Math.PI)})` : `rgba(170,230,110,${Math.sin(ph * Math.PI)})`; circ(ctx, x, y, 4 + r() * 6); ctx.fill(); }
    ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-90, -100); ctx.lineTo(10, 80); ctx.stroke();
  }
  if (kind === 'lungs') drawLungs(ctx, { x: 0, y: 20, s: .3, fluid: .5, t, breath: Math.sin(t * 6) * .5 + .5 });
  ctx.restore();
}
function shotSpread(ctx, lt, t) {
  ctx.fillStyle = rg(ctx, W / 2, H / 2, 100, H, [[0, '#2a1a12'], [1, '#080504']]); ctx.fillRect(0, 0, W, H);
  ctx.drawImage(stainTex('spreadbg', 540, 960, 9, '#ffb070', 50, .06), 0, 0, W, H);
  const nodes = [['mouse', 330, 'DEER MICE'], ['drop', 630, 'DROPPINGS & URINE'], ['dust', 930, 'STIRRED-UP DUST'], ['lungs', 1230, 'BREATHED IN']];
  const tN = [46.76, 47.20, 47.65, 48.09];
  const zoom = E.in(seg(t, 48.53, 49.41));
  ctx.save();
  ctx.translate(W / 2 - 250, 1230); ctx.scale(1 + zoom * 5, 1 + zoom * 5); ctx.translate(-W / 2 + 250, -1230);
  for (let i = 0; i < 4; i++) {
    const a = E.outBack(seg(t, tN[i], tN[i] + .25));
    if (i < 3 && t > tN[i + 1] - .1) {   // flowing arrow
      const y0 = nodes[i][1] + 155, y1 = nodes[i + 1][1] - 155, p = E.out(seg(t, tN[i + 1] - .1, tN[i + 1] + .2));
      ctx.strokeStyle = 'rgba(255,190,110,.8)'; ctx.lineWidth = 8; ctx.setLineDash([18, 14]); ctx.lineDashOffset = -t * 120;
      ctx.beginPath(); ctx.moveTo(W / 2 - 250, y0 - 20); ctx.lineTo(W / 2 - 250, lerp(y0, y1, p) + 20); ctx.stroke(); ctx.setLineDash([]);
      for (let k = 0; k < 4; k++) { const u = ((t * 1.5 + k / 4) % 1); ctx.fillStyle = 'rgba(180,240,120,.9)'; circ(ctx, W / 2 - 250 + Math.sin(u * 9) * 8, lerp(y0, y1, u * p), 6); ctx.fill(); }
    }
    if (a > 0) {
      iconNode(ctx, W / 2 - 250, nodes[i][1], a * .95, nodes[i][0], t, clamp(a));
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.font = '800 58px "Inter Display"'; ctx.fillStyle = '#f4e8d8'; ctx.textAlign = 'left'; ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 12;
      ctx.fillText(nodes[i][2], W / 2 - 60 + (1 - a) * 60, nodes[i][1] + 18); ctx.restore();
    }
  }
  ctx.restore();
  if (zoom > 0) { ctx.fillStyle = `rgba(255,240,220,${zoom * zoom})`; ctx.fillRect(0, 0, W, H); }
  drawDust(ctx, DUST.warm2, t, [0, 0, W, H], { vx: 10, vy: -10, size: 5, alpha: .3 });
}

// ============================================================================ 8. DEADLY CONSEQUENCE (montage)
function mLungs(ctx, lt, t) {
  bodyInterior(ctx, t);
  ribsBack(ctx, t, 1.1);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,30,40,${.15 + kick(t, .2) * .2})`; ctx.fillRect(0, 0, W, H); ctx.restore();
  cam(ctx, { x: 0, y: 0, z: 1.15 + lt * .15 }, () => drawLungs(ctx, { x: 0, y: 40, s: 1.25, breath: kick(t, .25) * .3, fluid: .82 + lt * .05, t, alarm: .6 + kick(t) * .4 }));
}
function mMaskFace(ctx, lt, t, closing = 0) {
  ctx.fillStyle = '#0e1614'; ctx.fillRect(0, 0, W, H);
  const z = 1 + lt * .12;
  cam(ctx, { x: 0, y: -40, z }, () => {
    pillow(ctx, 0, -330, 1.4, '#d0d6d8');
    drawBust(ctx, { x: 0, y: 40, s: 2.45, shirt: '#b8c8d0', gown: true, skin: P.skinA, shade: P.shadeA, light: 1, hairStyle: 'messy', hair: '#2a1a10', t, seed: 3,
      eye: closing ? lerp(.6, .02, E.inOut(seg(lt, 0, .85))) : 1.1, fear: closing ? .3 : 1, tired: .8, mouth: .55, pale: .85, sweat: 1, look: closing ? [0, .4] : [.5, -.5], mask: 1, maskFog: .3 + kick(t, .2) * .6, stubble: .6, rot: .06, lightCol: '#c8ffe8', rim: .6, blink: !closing });
  });
  if (closing) { ctx.fillStyle = `rgba(0,0,0,${seg(lt, .2, .88) * .7})`; ctx.fillRect(0, 0, W, H); }
}
function mMonitor(ctx, lt, t) {
  ctx.fillStyle = '#0a0e0c'; ctx.fillRect(0, 0, W, H);
  cam(ctx, { x: 0, y: 0, z: 2.4 + lt * .2 }, () => drawMonitor(ctx, 0, 0, 1, t, { hr: 141, spo2: 72, alarm: 1 }));
  ctx.fillStyle = `rgba(255,20,20,${(t * 4 % 1) < .5 ? .14 : 0})`; ctx.fillRect(0, 0, W, H);
}
function mDoctor(ctx, lt, t) {
  ctx.fillStyle = '#1a1414'; ctx.fillRect(0, 0, W, H);
  corridor(ctx, t, t * 2);
  ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H);
  cam(ctx, { x: 0, y: 0, z: 1.05 + lt * .15 }, () => {
    drawBust(ctx, { x: 20, y: -120, s: 2.2, shirt: '#2a4a5a', coat: true, stetho: true, skin: P.skinD, shade: P.shadeD, light: -1, hairStyle: 'bun', hair: '#120c08', female: true, t, seed: 42,
      fear: .4, angry: .7, mouth: .8, mouthW: .7, look: [.6, 0], lightCol: '#ff9090', rim: 1, lipCol: '#7a3a34', rot: -.05 });
  });
  glow(ctx, W * .15, H * .3, 600, '#ff3030', .2 + kick(t) * .2);
}
function mXray(ctx, lt, t) {
  ctx.fillStyle = '#050808'; ctx.fillRect(0, 0, W, H);
  cam(ctx, { x: 0, y: 0, z: 1.4 + lt * .2 }, () => drawXrayFilm(ctx, 0, 0, 760, 960, t, 1, (Math.sin(t * 40) > -.3 ? 1 : .4)));
  glow(ctx, W / 2, H / 2, 800, '#c8f0ff', .2);
}
function mHand(ctx, lt, t) {
  ctx.fillStyle = '#9ab8c8'; ctx.fillRect(0, 0, W, H);
  // sheet folds
  ctx.strokeStyle = 'rgba(30,50,70,.35)'; ctx.lineWidth = 30;
  for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(-100, 300 + k * 230); ctx.quadraticCurveTo(W / 2, 200 + k * 230 + Math.sin(k) * 80, W + 100, 320 + k * 230); ctx.stroke(); }
  ctx.fillStyle = rg(ctx, W / 2, H / 2, 100, 900, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.6)']]); ctx.fillRect(0, 0, W, H);
  const [sx, sy] = shake(t, 10, 30, 7);
  const grip = E.out(seg(lt, 0, .3));
  cam(ctx, { x: 0, y: 0, z: 1 + lt * .1 }, () => {
    ctx.lineCap = 'round';
    ctx.strokeStyle = P.shadeA; ctx.lineWidth = 230; ctx.beginPath(); ctx.moveTo(-900, -1000); ctx.lineTo(-150 + sx, -250 + sy); ctx.stroke();
    ctx.strokeStyle = P.skinA; ctx.lineWidth = 180; ctx.beginPath(); ctx.moveTo(-880, -1010); ctx.lineTo(-140 + sx, -270 + sy); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,190,.2)'; ctx.lineWidth = 50; ctx.beginPath(); ctx.moveTo(-860, -1040); ctx.lineTo(-120 + sx, -300 + sy); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,40,80,.35)'; ctx.lineWidth = 5; for (const o of [-30, 20]) { ctx.beginPath(); ctx.moveTo(-700, -860 + o); ctx.quadraticCurveTo(-450, -560 + o, -260 + sx, -380 + sy + o); ctx.stroke(); }
    ctx.strokeStyle = '#b8c8d0'; ctx.lineWidth = 300; ctx.beginPath(); ctx.moveTo(-1300, -1400); ctx.lineTo(-760, -880); ctx.stroke();
    // bunched sheet under the fist
    ctx.strokeStyle = 'rgba(30,50,70,.45)'; ctx.lineWidth = 26;
    for (let k = 0; k < 7; k++) { const a = -.6 + k * .35; ctx.beginPath(); ctx.moveTo(sx + 40, sy + 120); ctx.quadraticCurveTo(sx + Math.cos(a) * 300, sy + 160 + Math.sin(a) * 200, sx + Math.cos(a) * 700, sy + 200 + Math.sin(a) * 600); ctx.stroke(); }
    drawHand(ctx, sx, sy, 4.6, -.75, P.skinA, P.shadeA, { curl: lerp(.3, 1, grip) });
    ctx.fillStyle = 'rgba(255,240,230,.5)'; for (let k = 0; k < 4; k++) { ell(ctx, sx + 100 + k * 55, sy + 250 + k * 30, 14, 9, -.7); ctx.fill(); }
  });
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#7a8a9a'; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function mDark(ctx, lt, t) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const a = 1 - seg(lt, 0, .85);
  ctx.save(); ctx.globalAlpha = a * .8;
  cam(ctx, { x: 0, y: 0, z: 2.0 }, () => drawMonitor(ctx, 0, 0, 1, t, { hr: '--', spo2: '--', flat: seg(lt, 0, .5), col: '#5aff8a' }));
  ctx.restore();
  ctx.fillStyle = `rgba(0,0,0,${.5 + .5 * seg(lt, .3, .85)})`; ctx.fillRect(0, 0, W, H);
}

// ============================================================================ 9. ENDING
function shotNightHouse(ctx, lt, t) {
  const z = 1.0 + E.inOut(seg(lt, 0, 3.53)) * .35;
  cam(ctx, { x: 0, y: 120 + lt * 25, z: z * .95 }, () => {
    drawSkyNight(ctx, t, -1100, -1400, 2200, 1500, { moonX: 330, moonY: -700 });
    drawMesas(ctx, [{ seed: 9, x0: -1500, x1: 1500, base: 80, h: 200, fill: '#141a2a', rim: 'rgba(150,170,220,.25)' }, { seed: 13, x0: -1500, x1: 1500, base: 100, h: 120, fill: '#0c101a' }]);
  });
  cam(ctx, { x: 0, y: 120 + lt * 25, z }, () => {
    ctx.fillStyle = lg(ctx, 0, 90, 0, 1200, [[0, '#1a1a24'], [1, '#08080c']]); ctx.fillRect(-1500, 90, 3000, 1500);
    ctx.drawImage(groundTex(), -1400, 110, 2800, 1300);
    ctx.fillStyle = 'rgba(10,15,35,.82)'; ctx.fillRect(-1500, 100, 3000, 1500);
    drawWindmill(ctx, 420, 300, .85, t, '#06070c', .8);
    drawPole(ctx, -620, 320, 560, '#05060a'); wire(ctx, -620, -210, 1400, -260, 60, 'rgba(5,6,10,.9)', t);
    const flick = .75 + .25 * noise1(t * 6, 3);
    drawHouse(ctx, -80, 330, .95, { seed: 70, wall: '#3a3a48', trim: '#5a5a68', roof: '#14141c', lit: [flick, 0], light: -1, rimCol: '#8a9ad0', t, curtain: '#8a6a4a' });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; shaft(ctx, -350, 140, 80, -480, 600, 260, '#ffb050', .2 * flick); ctx.restore();
    drawFence(ctx, -1000, 1000, 520, 1.3, '#06060a');
    drawSage(ctx, 600, 560, 1.4, t, '#1a2020', 4, '#3a4a6a'); drawSage(ctx, -700, 600, 1.6, t, '#161c1c', 5, '#3a4a6a');
    // tumbleweed crossing on the beat
    const tw = seg(t, 57.6, 59.6);
    if (tw > 0 && tw < 1) drawTumbleweed(ctx, lerp(-900, 900, tw), 540 - Math.abs(Math.sin(tw * 12)) * 70, 70, tw * 20, '#5a5a6a');
  });
  drawDust(ctx, DUST.cool, t, [0, 0, W, H], { vx: 120, vy: -6, size: 5, alpha: .3, color: '#a8b8e0' });
  ctx.fillStyle = 'rgba(10,15,40,.2)'; ctx.fillRect(0, 0, W, H);
}
function shotNightFloor(ctx, lt, t) {
  ctx.fillStyle = '#030406'; ctx.fillRect(0, 0, W, H);
  const pushTo = E.inOut(seg(lt, 1.6, 3.53));
  const z = 1.0 + pushTo * 1.2;
  cam(ctx, { x: lerp(0, 330, pushTo), y: lerp(0, 330, pushTo), z }, () => {
    ctx.drawImage(woodTex('nightwall', 1600, 1300, '#2a2a30', '#0a0a0e', 110, 81, true), -800, -1300);
    // window with moonlight
    drawWindowFrame(ctx, -520, -1000, 360, 460, { frame: '#141418', outside: '#1c2a4a', drawOutside: () => { ctx.fillStyle = '#e8ecf4'; circ(ctx, -300, -860, 50); ctx.fill(); glow(ctx, -300, -860, 200, '#a8b8e0', .5); } });
    // baseboard with hole
    ctx.fillStyle = '#16161a'; ctx.fillRect(-800, -60, 1600, 60);
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.moveTo(250, 0); ctx.lineTo(250, -60); ctx.quadraticCurveTo(330, -150, 410, -60); ctx.lineTo(410, 0); ctx.fill();
    // eyes in the hole
    const eg = seg(t, 62.0, 62.6);
    if (eg > 0) for (const [ex, ey, ph] of [[300, -45, 0], [345, -78, .7], [372, -38, 1.3]]) {
      const b = clamp(eg * 1.5 - ph * .3) * (1 - blinkAmt(t + ph, ph * 10) * .9);
      ctx.fillStyle = `rgba(255,220,180,${b})`; circ(ctx, ex, ey, 4); ctx.fill(); circ(ctx, ex + 14, ey, 4); ctx.fill();
      glow(ctx, ex + 7, ey, 30, '#ffd0a0', .4 * b);
    }
    ctx.drawImage(woodTex('nightfloor', 1600, 1300, '#2a2420', '#0a0806', 90, 82), -800, 0);
    // moonlight pane on the floor
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = .55;
    ctx.fillStyle = '#7a8ab8';
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { ctx.beginPath(); const x = -560 + dx * 200 + dy * 90, y = 200 + dy * 200; ctx.moveTo(x, y); ctx.lineTo(x + 180, y); ctx.lineTo(x + 260, y + 180); ctx.lineTo(x + 80, y + 180); ctx.fill(); }
    ctx.restore();
    shaft(ctx, -340, -770, 360, -280, 500, 520, '#8a9ad0', .18);
    // the mouse runs across, stops, looks at us
    const run = seg(t, 60.25, 61.3);
    const mx = lerp(-900, 60, E.out(run));
    const stopped = t > 61.3;
    const look = E.inOut(seg(t, 61.5, 61.75));
    drawMouse(ctx, { x: mx, y: 330, s: 1.5, t, run: stopped ? 0 : 1, gait: t * 4, look: look * .6, glint: .4 + look * .6, rim: '#a8b8e8', rimA: .8, rear: look * .3, sniff: stopped ? 1 : 0, fur: '#5a4a40' });
  });
  drawDust(ctx, DUST.cool, t, [0, 0, W, H], { vx: 8, vy: -6, size: 5, alpha: .4, color: '#b0c0f0', mask: (x, y) => clamp(1 - Math.abs((x - 380) - (y - 600) * .1) / 420) });
}
function shotFinal(ctx, lt, t) {
  shotNightFloor(ctx, 3.53 + lt * .3, t);
  ctx.fillStyle = `rgba(0,0,0,${.55 + seg(lt, .6, 1.25) * .45})`; ctx.fillRect(0, 0, W, H);
}
