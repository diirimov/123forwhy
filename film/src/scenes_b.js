// ACT 2: racing heart -> nervous excitement -> butterflies (gut-brain) -> hello
'use strict';
const C = require('./core');
const CH = require('./char');
const FX = require('./fx');
const B = require('./bio');
const E = require('./env_city');
const M = require('./env_more');
const K = require('./common');
const { W, H, T, EV, BEAT, S16, clamp, lerp, ease, inv, rgba, mixc, glowDot, mulberry } = C;

function streetBlur(ctx, t, o = {}) {
  M.blurred(ctx, (c) => { const st = E.drawStreet(c, Object.assign({ t, tc: t, cam: { z: 300 + t * 20, f: 1100, hy: 900, x: o.x || 0 }, bloom: 0.6, lightsOn: 0.4, rays: 0.12 }, o)); for (const p of st.people) if (p.crowd) p.d(c); }, o.blur ?? 7);
}

// ----------------------------------------------------------------- S4 heart racing
function s4(ctx, t) {
  const t0 = T(5), lt = t - t0;
  const into = ease.inOut(inv(0.35, 0.85, lt));
  if (into < 1) {
    // Leo, breath in, hand to chest, considering walking over; camera pushes to chest
    ctx.save();
    const z = lerp(1, 3.2, ease.in(inv(0.3, 0.85, lt)));
    ctx.translate(540, 1500); ctx.scale(z, z); ctx.translate(-540, -1500);
    streetBlur(ctx, t);
    const hand = ease.out(inv(0.0, 0.35, lt));
    K.leo(ctx, { x: 540, y: 1180, s: 2.3, t, yaw: 0.35, tilt: -0.03, breathe: 1.5, breathRate: 4,
      exp: { smile: 0.35, worry: 0.35, eyeX: 0.7, pupil: 1.35, blush: 0.5, brow: 0.2, blink: K.blink(t, 7) },
      arms: { L: {}, R: { a1: lerp(0.08, -0.6, hand), a2: lerp(0.02, -2.2, hand), ha: 0.3, hp: { curl: [0.3, 0.2, 0.25, 0.3, 0.35], spread: 0.2 } } } });
    ctx.restore();
    if (into > 0) K.fade(ctx, into, '#1a0410');
  }
  if (into > 0) {
    ctx.save(); ctx.globalAlpha = into;
    const bg = ctx.createRadialGradient(540, 760, 40, 540, 800, 1200); bg.addColorStop(0, '#5a1030'); bg.addColorStop(1, '#12020a');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // ribcage line-art (we are inside the chest)
    ctx.save(); ctx.globalAlpha = into * 0.35; ctx.strokeStyle = '#ff9ab8'; ctx.lineWidth = 6;
    for (let k = 0; k < 7; k++) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(540 + sd * 30, 250 + k * 110); ctx.bezierCurveTo(540 + sd * 420, 200 + k * 110, 540 + sd * 520, 380 + k * 110, 540 + sd * 400, 470 + k * 120); ctx.stroke(); }
    ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(540, 200); ctx.lineTo(540, 1100); ctx.stroke();
    ctx.restore();
    FX.bokeh(ctx, 51, 14, t, ['#ff5d8f', '#ff9a8a'], { rmin: 20, rmax: 80, a: 0.25 });
    const beat = C.pulse(EV.kick, t, 0.09);
    const sc = lerp(2.0, 1.12, ease.out(inv(0.4, 1.0, lt)));
    // blood-flow particles along vessels
    B.heart(ctx, 540, 760, sc, { t, beat });
    // shock rings on kicks
    const d = C.since(EV.kick, t);
    if (d < 0.4) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = rgba('#ff7a9a', 0.5 * (1 - d / 0.4)); ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(540, 820, 360 + d * 700, 0, 6.283); ctx.stroke(); ctx.restore(); }
    // ECG + bpm
    const bts = EV.kick.filter((k) => k > t - 3 && k <= t);
    B.ecg(ctx, 80, 1270, 920, 90, t, bts, 2.2, '#7fe3ff');
    const bpm = Math.round(lerp(72, 124, ease.inOut(inv(0.8, 2.8, lt))));
    ctx.font = '900 92px Nunito'; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'right'; ctx.shadowColor = 'rgba(255,60,110,0.8)'; ctx.shadowBlur = 24;
    ctx.fillText(String(bpm), 870, 1170); ctx.font = '800 36px Nunito'; ctx.textAlign = 'left'; ctx.fillText('BPM', 885, 1168); ctx.shadowBlur = 0;
    C.CH = CH; CH.heartShape(ctx, 700, 1140, 20 + 8 * beat); ctx.fillStyle = '#ff5d8f'; ctx.fill();
    FX.label(ctx, 'Heart rate rises', 110, 300, 400, 560, t, t0 + 1.1, '#ff7eb3', { sub: 'sympathetic “go” signals' });
    ctx.restore();
  }
  return { grade: { vig: 0.55, bloom: 0.5 + 0.3 * C.pulse(EV.kick, t, 0.1) } };
}

// ----------------------------------------------------------------- S5 nervous excitement: hands, blush, nervous system
function hands(ctx, t, lt) {
  // nervous body language: rubbing the back of his neck, glancing, sweaty palm wiped on jacket
  streetBlur(ctx, t, { blur: 9 });
  K.fade(ctx, 0.15, '#2a1030');
  const wipe = ease.inOut(inv(0.5, 0.8, lt));
  const rub = Math.sin(t * 10) * 0.08;
  K.leo(ctx, { x: 560, y: 1200, s: 2.5, t, yaw: lerp(-0.2, 0.4, ease.inOut(inv(0.1, 0.5, lt))), tilt: -0.08, nod: 0.15, breathe: 2, breathRate: 6,
    exp: { smile: 0.45, worry: 0.6, blush: 0.85, eyeX: lerp(-0.6, 0.8, ease.inOut(inv(0.1, 0.5, lt))), eyeY: 0.2, sweat: 0.6, pupil: 1.3, blink: K.blink(t, 21) },
    arms: { L: {}, R: { a1: lerp(-1.5, 0.25, wipe) + rub * (1 - wipe), a2: lerp(-1.4, -0.6, wipe), ha: 0, hp: { curl: [0.2, 0.25, 0.3, 0.3, 0.35], spread: 0.25 } } },
    light: { side: 1, col: '#ffc0a0', rim: 0.8 } });
  const r = mulberry(4);
  for (let i = 0; i < 6; i++) { const x = 330 + r() * 480, y = 800 + r() * 500, a = Math.max(0, Math.sin(t * 5 + i * 2)); FX.flare(ctx, x, y, 14, '#cfefff', a * 0.5); }
  FX.label(ctx, 'Sweaty palms', 90, 500, 520, 820, t, T(6, 12) + 0.15, '#7fe3ff', { sub: 'faster breathing' });
}
function s5(ctx, t) {
  const t0 = T(6, 12), lt = t - t0;
  if (lt < 0.95) { hands(ctx, t, lt); K.flash(ctx, Math.exp(-lt / 0.12) * 0.5); }
  else {
    const k = lt - 0.95;
    // blushing face (left) + nervous-system body (right)
    streetBlur(ctx, t, { blur: 9 });
    K.fade(ctx, 0.35 + 0.25 * ease.inOut(inv(0, 0.5, k)), '#1a0a2a');
    const breath = Math.sin(t * 7);
    K.leo(ctx, { x: 330, y: 1150, s: 2.4, t, yaw: 0.3, tilt: 0.05, breathe: 2.2, breathRate: 7,
      exp: { smile: 0.4, worry: 0.5, blush: 1, open: 0.12 + 0.08 * Math.max(0, breath), teeth: 0, eyeX: 0.5, pupil: 1.4, sweat: 0.8, blink: K.blink(t, 9) },
      arms: { L: {}, R: {} }, light: { side: 1, col: '#ffc0a0', rim: 0.8 } });
    // nervous system
    const sig = clamp((t - (T(7, 0) + 0.1)) / 1.5);
    ctx.save(); ctx.globalAlpha = ease.out(inv(0, 0.35, k));
    B.nervousBody(ctx, 800, 420, 0.62, { t, signal: sig, adrenal: clamp((sig - 0.35) * 3), heartBeat: C.pulse(EV.kick, t, 0.1), hot: '#ffad7a' });
    ctx.restore();
    // tom fill lights the nerves one by one
    FX.label(ctx, 'Sympathetic', 560, 210, 800, 440, t, t0 + 1.15, '#ffad7a', { sub: 'nervous system', size: 34 });
    FX.label(ctx, 'Adrenaline', 560, 1100, 800 - 37, 420 + 330 * 0.62, t, t0 + 1.55, '#ffc861', { sub: 'from adrenal glands', size: 34 });
    // breathing puffs
    if (breath > 0.6) { ctx.save(); ctx.globalAlpha = (breath - 0.6) * 1.5; FX.motes(ctx, 11, 6, t, '#ffffff', { x0: 380, y0: 1020, w: 120, h: 60, size: 4 }); ctx.restore(); }
  }
  return { grade: { vig: 0.5, bloom: 0.45, tint: ['#ff8a70', 0.12, 'soft-light'] } };
}

// ----------------------------------------------------------------- S6 butterflies: gut-brain axis
function s6(ctx, t) {
  const t0 = T(8), lt = t - t0, D = T(10) - t0;
  const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1a0a3a'); bg.addColorStop(1, '#3a0a3a');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  FX.bokeh(ctx, 61, 18, t, ['#c9a2ff', '#ff9ad5', '#7fe3ff'], { rmin: 20, rmax: 80, a: 0.25 });
  // camera: travel down the body along the vagus nerve (y offset) then settle on the gut
  const dive = ease.inOut(inv(0, 0.85, lt));
  const camY = lerp(-900, 0, dive), zoom = lerp(0.75, 1, dive);
  ctx.save(); ctx.translate(540, 900); ctx.scale(zoom, zoom); ctx.translate(-540, -900 - camY);
  // brain at top (offscreen at the end), vagus nerve down to stomach
  B.brain(ctx, 540, -600, 0.45, { t, glow: { stem: 0.8 }, colors: { stem: '#7fe3ff' } });
  const vag = [[510, -440], [480, -200], [470, 100], [500, 400], [560, 640]];
  ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(127,227,255,0.35)'; ctx.lineWidth = 22; ctx.beginPath(); C.spline(ctx, vag, false, 0.5); ctx.stroke();
  ctx.strokeStyle = 'rgba(200,245,255,0.9)'; ctx.lineWidth = 6; ctx.stroke();
  const vpts = []; for (let i = 0; i < vag.length - 1; i++) for (let k = 0; k < 10; k++) { const u = k / 10; vpts.push([lerp(vag[i][0], vag[i + 1][0], u), lerp(vag[i][1], vag[i + 1][1], u)]); }
  // signals both ways (up = cyan, down = pink) on beats
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (const b of EV.beats) {
    const d = t - b; if (d < 0 || d > 0.9 || b < t0 - 0.9) continue;
    const up = Math.round(b / BEAT) % 2 === 0, u = d / 0.9, idx = Math.floor((up ? 1 - u : u) * (vpts.length - 1));
    const q = vpts[idx]; glowDot(ctx, q[0], q[1], 50, up ? '#7fe3ff' : '#ff9ad5', 0.9); glowDot(ctx, q[0], q[1], 14, '#fff', 1);
  }
  ctx.restore();
  B.gut(ctx, 560, 820, 0.95, { t, mesh: 0.4 + 0.5 * C.pulse(EV.kick, t, 0.15) });
  ctx.restore();
  // labels
  const scr = (x, y) => [540 + (x - 540) * zoom, 900 + (y - 900 - camY) * zoom];
  const vq = scr(475, 250), gq = scr(600, 800);
  FX.label(ctx, 'Vagus nerve', 120, 330, vq[0], vq[1], t, t0 + 0.9, '#7fe3ff', { sub: 'gut ⇄ brain signals' });
  FX.label(ctx, 'Gut–brain axis', 520, 1170, gq[0], gq[1], t, t0 + 1.3, '#ff9ad5', { sub: 'emotions can be felt in the gut' });
  // butterflies emerge from the stomach signals (artistic metaphor)
  const emerge = EV.melody.filter((m) => m > t0 + 0.9 && m < t0 + D);
  const r = mulberry(19);
  emerge.forEach((m, i) => {
    const d = t - m; if (d < 0) return;
    const sx = 520 + (r() - 0.5) * 260, sy = 880 + (r() - 0.5) * 160, vx = (r() - 0.5) * 300, ph = r() * 6;
    const x = sx + vx * d + Math.sin(d * 4 + ph) * 60, y = sy - d * (330 + r() * 200);
    const col = ['#c9a2ff', '#ff9ad5', '#ffc861', '#7fe3ff'][i % 4];
    FX.butterfly(ctx, x, y, 34 + d * 18, t + ph, col, clamp(d * 4), Math.sin(d * 3 + ph) * 0.3);
  });
  // swarm & transition to the real world (radial reveal through butterflies)
  const sw = ease.in(inv(D - 0.75, D, lt));
  if (sw > 0) {
    for (let i = 0; i < 46; i++) {
      const a = i / 46 * 6.283 + t, rad = 80 + sw * 900 * (0.4 + 0.6 * ((i * 37) % 10) / 10);
      FX.butterfly(ctx, 540 + Math.cos(a) * rad, 900 + Math.sin(a) * rad * 1.4, 40 + 30 * sw, t + i, ['#c9a2ff', '#ff9ad5', '#ffc861'][i % 3], clamp(sw * 3), a);
    }
    const [Lc, L] = K.layer('L1');
    const st = E.drawStreet(L, { t, tc: t, cam: { z: 800, f: 1200, hy: 960 }, bloom: 0.8, lightsOn: 0.4, rays: 0.15 });
    for (const p of st.people) p.d(L);
    ctx.save(); ctx.beginPath(); ctx.arc(540, 900, ease.in(sw) * 1300, 0, 6.283); ctx.clip(); ctx.drawImage(Lc, 0, 0); ctx.restore();
  }
  return { grade: { vig: 0.5, bloom: 0.6 } };
}

// ----------------------------------------------------------------- S7 hello: first conversation + contact exchange
function s7(ctx, t) {
  const t0 = T(10), lt = t - t0;
  const insert = lt > 2.73 && lt < 3.42; // phone insert (contact saved)
  if (insert) {
    streetBlur(ctx, t, { blur: 12 });
    K.fade(ctx, 0.25, '#2a1030');
    const k = lt - 2.73;
    const name = 'Mia';
    const typed = name.slice(0, Math.min(3, Math.floor(k / 0.12) + 1));
    M.phone(ctx, 540, 860, 560, { t, contact: 'New contact', status: 'add to contacts', messages: [], typing: typed + (k > 0.45 ? ' ♡' : ''), keyboard: true, keyHit: { key: typed.toLowerCase().slice(-1), v: 1 - ((k / 0.12) % 1) } });
    // her finger
    if (k > 0.45) { const p = ease.outBack(inv(0.45, 0.65, k), 2.5); ctx.save(); ctx.translate(540, 560); ctx.scale(p, p); CH.heartShape(ctx, 0, 0, 60); ctx.fillStyle = '#ff5d8f'; ctx.fill(); ctx.restore(); FX.heartsUp ? 0 : 0; K.heartsUp(ctx, 540, 600, t, 7, 6, '#ff7eb3', 200, clamp((k - 0.45) * 4)); }
    return { grade: { vig: 0.45, bloom: 0.5 } };
  }
  const cam = { z: 700, f: 1200, hy: 1000, x: lerp(-30, 30, lt / 3.6) };
  M.blurred(ctx, (c) => { const st = E.drawStreet(c, { t, tc: t, cam, bloom: 0.7, lightsOn: 0.45, rays: 0.15 }); for (const p of st.people) if (p.crowd) p.d(c); }, 5);
  FX.bokeh(ctx, 71, 14, t, ['#ffd890', '#ffb0c8'], { rmin: 30, rmax: 90, a: 0.3 });
  const walkIn = ease.out(inv(0, 0.55, lt));
  const lx = lerp(-200, 300, walkIn);
  const wave = ease.out(inv(0.45, 0.65, lt)) * (1 - ease.inOut(inv(1.1, 1.4, lt)));
  const phoneOut = ease.inOut(inv(2.2, 2.6, lt)) * (1 - ease.inOut(inv(3.45, 3.6, lt)));
  const miaLaugh = inv(1.5, 1.7, lt) * (1 - inv(2.1, 2.4, lt));
  // Mia (right)
  K.mia(ctx, { x: 780, y: 1180, s: 2.15, t, yaw: -0.55, tilt: -0.04 + 0.04 * miaLaugh, wind: 0.5, breathe: 1,
    exp: Object.assign({ smile: lerp(0.4, 0.85, inv(0.7, 1.0, lt)), eyeX: -0.7, blush: 0.4 + 0.3 * inv(1.5, 2, lt), pupil: 1.3, blink: K.blink(t, 13), open: K.talk(t, t0 + 1.55, t0 + 2.05, 0.5) }, miaLaugh > 0.05 ? K.laugh(t, miaLaugh) : {}),
    arms: { L: { a1: lerp(-0.08, -0.5, phoneOut), a2: lerp(0, -1.4, phoneOut), ha: 0.4 }, R: {} }, light: { side: -1, col: '#ffe0b0', rim: 1 } });
  // Leo (left)
  K.leo(ctx, { x: lx, y: 1190, s: 2.25, t, yaw: 0.55, tilt: 0.04 * Math.sin(t * 3) * (1 - walkIn), legs: null, breathe: 1.2,
    exp: { smile: lerp(0.3, 0.75, inv(0.9, 1.3, lt)), worry: 0.35 * (1 - inv(1.0, 1.5, lt)), eyeX: 0.75, blush: 0.6, pupil: 1.35, blink: K.blink(t, 14), open: K.talk(t, t0 + 0.72, t0 + 1.25, 0.45) },
    arms: { L: {}, R: { a1: lerp(0.08, 2.6, wave) + Math.sin(t * 14) * 0.15 * wave + lerp(0, 0.7, phoneOut), a2: lerp(0.02, 0.5, wave) + lerp(0, 1.2, phoneOut), ha: wave ? 3.1 * wave : 0, hp: { curl: [0.1, 0.05, 0.05, 0.08, 0.1], spread: 0.6 * wave } } },
    light: { side: 1, col: '#ffe0b0', rim: 1 } });
  if (phoneOut > 0.3) M.phone(ctx, lerp(560, 520, phoneOut), 1060, 120, { t, contact: 'New contact', messages: [], rot: 0.2 });
  FX.bubble(ctx, "Hi! I'm Leo.", 330, 560, 330, 760, t, t0 + 0.7, t0 + 1.5);
  FX.bubble(ctx, "I'm Mia :)", 760, 500, 760, 720, t, t0 + 1.5, t0 + 2.4, { col: '#fff0f6' });
  FX.bubble(ctx, 'Can I get your number?', 360, 520, 330, 760, t, t0 + 2.25, t0 + 2.72);
  return { grade: { vig: 0.4, bloom: 0.5, sat: 1.1, tint: ['#ff9a70', 0.12, 'soft-light'] } };
}

module.exports = { s4, s5, s6, s7, streetBlur };
