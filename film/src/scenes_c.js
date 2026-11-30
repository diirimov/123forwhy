// ACT 3: constant thoughts -> sleepless -> the message -> waiting -> the reply
'use strict';
const C = require('./core');
const CH = require('./char');
const FX = require('./fx');
const B = require('./bio');
const M = require('./env_more');
const K = require('./common');
const { W, H, T, EV, BEAT, S16, clamp, lerp, ease, inv, rgba, mixc, glowDot, mulberry, rrect, ellipse } = C;

// thought bubble with Mia's smiling face
function thought(ctx, x, y, r, t, k, o = {}) {
  if (k <= 0) return;
  const p = ease.outBack(clamp(k), 1.8);
  ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
  // small trailing puffs
  ctx.fillStyle = 'rgba(255,250,252,0.9)';
  for (const [dx, dy, rr] of o.puffs || [[-r * 0.9, r * 1.05, r * 0.12], [-r * 1.15, r * 1.4, r * 0.07]]) { ctx.beginPath(); ctx.arc(dx, dy, rr, 0, 6.283); ctx.fill(); }
  glowDot(ctx, 0, 0, r * 1.6, '#ff9ad5', 0.4);
  ctx.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; ctx.moveTo(Math.cos(a) * r + r * 0.25, Math.sin(a) * r); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, r * 0.25, 0, 6.283); } ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, 6.283); ctx.clip();
  const g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#ffb0a0'); g.addColorStop(1, '#ffd8b0'); ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.translate(0, r * 0.12); ctx.scale(r / 95, r / 95);
  CH.drawHead(ctx, CH.MIA, { yaw: o.yaw ?? -0.2, t, exp: { smile: 0.8, squint: 0.25, blush: 0.5, eyeX: -0.2, blink: K.blink(t, 31) }, wind: 0.3, light: { side: 1, col: '#ffe0b0', rim: 0.8 } });
  ctx.restore(); ctx.restore();
}

function book(ctx, x, y, s, t, open) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#7a3a5a'; rrect(ctx, -150, -100, 300, 200, 10); ctx.fill();
  for (const sd of [-1, 1]) { ctx.fillStyle = '#fff6ea'; ctx.beginPath(); ctx.moveTo(0, -92); ctx.quadraticCurveTo(sd * 70, -110, sd * 140, -92); ctx.lineTo(sd * 140, 92); ctx.quadraticCurveTo(sd * 70, 76, 0, 92); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(80,40,60,0.4)'; ctx.lineWidth = 2; ctx.stroke(); for (let k = 0; k < 7; k++) { ctx.strokeStyle = 'rgba(80,60,90,0.3)'; ctx.beginPath(); ctx.moveTo(sd * 20, -60 + k * 20); ctx.lineTo(sd * 120, -60 + k * 20); ctx.stroke(); } }
  if (open > 0) { ctx.globalAlpha = open; CH.heartShape(ctx, 70, 10, 28); ctx.strokeStyle = '#ff5d8f'; ctx.lineWidth = 5; ctx.stroke(); ctx.font = '700 30px Caveat'; ctx.fillStyle = '#ff5d8f'; ctx.fillText('Mia', 40, 75); }
  ctx.restore();
}

// ----------------------------------------------------------------- S8 constant thoughts (3 rapid vignettes)
function s8(ctx, t) {
  const t0 = T(12), lt = t - t0, seg = Math.min(2, Math.floor(lt / (2 * BEAT))), st = lt - seg * 2 * BEAT;
  const pal = M.ROOM.warm;
  const slide = (1 - ease.outExpo(clamp(st / 0.22))) * 420;
  ctx.save(); ctx.translate(seg ? slide : 0, 0);
  if (seg === 0) {
    M.roomBack(ctx, pal, t, { px: -80 });
    const look = ease.inOut(inv(0.25, 0.5, st));
    K.leo(ctx, { x: 480, y: 1180, s: 2.3, t, yaw: lerp(0.0, 0.35, look), nod: lerp(0.35, -0.15, look), exp: { smile: lerp(0.15, 0.8, look), eyeY: lerp(0.7, -0.5, look), eyeX: 0.5 * look, blush: 0.5 * look, pupil: 1.3 }, arms: { L: { a1: -0.2, a2: 2.5, hand: false }, R: { a1: 0.2, a2: -2.5, hand: false } } });
    book(ctx, 500, 1330, 1.15, t, look);
    thought(ctx, 800, 420, 150, t, inv(0.35, 0.6, st));
  } else if (seg === 1) {
    M.roomBack(ctx, pal, t, { px: 140 });
    K.leo(ctx, { x: 560, y: 1080, s: 2.0, t, yaw: 0.15, tilt: 0.12, exp: { smile: 0.75, squint: 0.3, eyeY: -0.4, eyeX: 0.4, blush: 0.6, blink: K.blink(t, 33) }, arms: { L: {}, R: { a1: 0.3, a2: -2.8, ha: 0.4, hp: { curl: [0.5, 0.6, 0.7, 0.75, 0.8] } } } });
    // laptop (screen facing us) with his "work" document
    ctx.save(); ctx.translate(540, 1380);
    ctx.fillStyle = '#2a2438'; rrect(ctx, -330, -230, 660, 420, 22); ctx.fill();
    ctx.fillStyle = '#f6f0ff'; rrect(ctx, -305, -205, 610, 370, 12); ctx.fill();
    ctx.fillStyle = '#c9b8e8'; ctx.fillRect(-305, -205, 610, 44); ctx.font = '800 24px Nunito'; ctx.fillStyle = '#3a2a5a'; ctx.fillText('quarterly_report.doc', -280, -175);
    const txt = ['The results for this quarter show', 'that the main priority is Mia', 'Mia  Mia  ♡  Mia'];
    ctx.font = '700 30px Nunito';
    const shown = clamp((st - 0.1) / 0.6) * 3;
    txt.forEach((l, i) => { const n = Math.floor(clamp(shown - i) * l.length); ctx.fillStyle = i ? '#ff5d8f' : '#3a2a5a'; ctx.fillText(l.slice(0, n), -270, -100 + i * 56); });
    ctx.fillStyle = '#1a1626'; ctx.beginPath(); ctx.moveTo(-380, 190); ctx.lineTo(380, 190); ctx.lineTo(420, 240); ctx.lineTo(-420, 240); ctx.fill();
    ctx.restore();
    glowDot(ctx, 540, 1300, 500, '#c9b8ff', 0.25);
  } else {
    // TV: her face appears on the screen; his head from behind
    M.roomBack(ctx, M.mixPal(pal, M.ROOM.night, 0.4), t, { px: 40 });
    ctx.save(); ctx.translate(540, 700);
    ctx.fillStyle = '#16121e'; rrect(ctx, -420, -260, 840, 500, 18); ctx.fill();
    ctx.save(); rrect(ctx, -395, -235, 790, 450, 8); ctx.clip();
    const tvG = ctx.createLinearGradient(0, -235, 0, 215); tvG.addColorStop(0, '#5a8ad0'); tvG.addColorStop(1, '#2a3a6a'); ctx.fillStyle = tvG; ctx.fillRect(-395, -235, 790, 450);
    const morph = ease.inOut(inv(0.2, 0.5, st));
    // a "show" (mountains) dissolving into her face
    ctx.globalAlpha = 1 - morph; ctx.fillStyle = '#2a2a5a'; ctx.beginPath(); ctx.moveTo(-395, 215); ctx.lineTo(-150, -40); ctx.lineTo(60, 140); ctx.lineTo(240, -80); ctx.lineTo(395, 215); ctx.fill();
    ctx.globalAlpha = morph; const pg = ctx.createRadialGradient(0, 0, 10, 0, 0, 500); pg.addColorStop(0, '#ffc0b0'); pg.addColorStop(1, '#ff7eb3'); ctx.fillStyle = pg; ctx.fillRect(-395, -235, 790, 450);
    CH.drawCharacter(ctx, CH.MIA, { x: 0, y: 70, s: 1.25, t, yaw: 0.1, tilt: 0.05 * Math.sin(t * 2), wind: 0.4, exp: { smile: 0.85, squint: 0.3, blush: 0.5, eyeX: 0.1, blink: K.blink(t, 34) }, arms: { L: {}, R: { a1: 0.25, a2: 2.6 + Math.sin(t * 14) * 0.2, ha: 3.1, hp: { curl: [0.1, 0.05, 0.05, 0.08, 0.1], spread: 0.6 } } }, light: { side: 1, col: '#ffe0b0', rim: 0.8 } });
    ctx.restore();
    ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(-395, -235, 790, 450);
    for (let y = -235; y < 215; y += 6) { ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fillRect(-395, y, 790, 2); }
    ctx.restore();
    glowDot(ctx, 540, 700, 700, '#ff9ad5', 0.25 * ease.inOut(inv(0.2, 0.5, st)));
    // his head & shoulders from behind (bottom)
    K.leo(ctx, { x: 540, y: 1460, s: 2.6, t, back: true, yaw: 0, arms: { L: {}, R: {} } });
    K.heartsUp(ctx, 540, 1000, t, 5, 6, '#ff7eb3', 300, inv(0.4, 0.6, st));
  }
  ctx.restore();
  // pink whip flash at each cut
  if (seg > 0) K.whip(ctx, 1 - clamp(st / 0.16));
  return { grade: { vig: 0.5, bloom: 0.45, tint: ['#ff9a70', 0.12, 'soft-light'] } };
}

// ----------------------------------------------------------------- S9 sleepless night (top-down)
function s9(ctx, t) {
  const t0 = T(13, 8), lt = t - t0;
  // sheets fill the frame
  const sg = ctx.createLinearGradient(0, 0, W, H); sg.addColorStop(0, '#5a6ab8'); sg.addColorStop(1, '#2a2a6a'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 3; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.moveTo(-100, k * 150); ctx.bezierCurveTo(300, k * 150 + 60, 700, k * 150 - 50, 1200, k * 150 + 30); ctx.stroke(); }
  const drift = lt * 6;
  ctx.save(); ctx.translate(540, 900); ctx.rotate(-0.06 + lt * 0.01); ctx.scale(1 + lt * 0.015, 1 + lt * 0.015); ctx.translate(-540, -900);
  // pillow
  ctx.fillStyle = '#e8e6f6'; rrect(ctx, 210, 250, 660, 380, 120); ctx.fill(); ctx.fillStyle = 'rgba(80,80,160,0.25)'; rrect(ctx, 240, 520, 600, 90, 50); ctx.fill();
  const breathe = Math.sin(t * 2.2);
  K.leo(ctx, { x: 540, y: 620, s: 2.25, t, yaw: 0.05, tilt: 0.03, breathe: 1.5, breathRate: 2.2,
    exp: { smile: 0.7, eyeY: -0.6, eyeX: 0.1, pupil: 1.35, blush: 0.45, blink: K.blink(t, 41) * 0.8 + 0.12, brow: 0.2 },
    arms: { L: { a1: -0.25, a2: 2.45, ha: 0.4 }, R: { a1: lerp(0.25, 0.9, ease.inOut(inv(2.2, 2.6, lt))), a2: lerp(-2.45, -0.6, ease.inOut(inv(2.2, 2.6, lt))), ha: -0.4 } },
    light: { side: 1, col: '#bcd0ff', rim: 0.8 } });
  // blanket
  const bk = ctx.createLinearGradient(0, 1050, 0, H); bk.addColorStop(0, '#8a9ae0'); bk.addColorStop(1, '#4a5aa8');
  ctx.fillStyle = bk; ctx.beginPath(); ctx.moveTo(-50, 1100 + breathe * 6); ctx.bezierCurveTo(300, 1040 + breathe * 8, 780, 1060 + breathe * 8, 1130, 1090 + breathe * 6); ctx.lineTo(1130, H + 50); ctx.lineTo(-50, H + 50); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 8; ctx.stroke();
  ctx.strokeStyle = 'rgba(30,30,90,0.3)'; ctx.lineWidth = 4; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(100 + k * 200, 1150); ctx.quadraticCurveTo(160 + k * 200, 1500, 80 + k * 210, 1900); ctx.stroke(); }
  ctx.restore();
  // moonlight window pattern
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(180,200,255,0.10)';
  for (const [x, y] of [[620, 120], [860, 120], [620, 420], [860, 420]]) { ctx.save(); ctx.translate(x, y); ctx.transform(1, 0.25, -0.35, 1, 0, 0); ctx.fillRect(0, 0, 210, 270); ctx.restore(); }
  ctx.restore();
  // nightstand with clock (top-right)
  ctx.fillStyle = '#3a2a5a'; rrect(ctx, 820, 60, 300, 260, 20); ctx.fill();
  const hours = ['12:00', '1:00', '2:00', '3:00'];
  const flips = [t0, T(14, 0) - 0.0, T(14, 4), T(14, 8)];
  let hi = 0; flips.forEach((f, i) => { if (t >= f) hi = i; });
  const flip = 1 - clamp((t - flips[hi]) / 0.12);
  ctx.save(); ctx.translate(950, 190); ctx.rotate(-0.12);
  ctx.fillStyle = '#120e1e'; rrect(ctx, -120, -60, 240, 120, 20); ctx.fill();
  ctx.font = '900 76px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = '#ff5d8f'; ctx.shadowBlur = 24; ctx.fillStyle = '#ff7eb3';
  ctx.scale(1, 1 - flip * 0.7); ctx.fillText(hours[hi], 0, 4); ctx.restore();
  glowDot(ctx, 950, 190, 200, '#ff5d8f', 0.25);
  // memories floating above him
  const mems = [[300, 330, 120, 0.1, -0.3], [520, 180, 95, 0.6, 0.2], [760, 470, 105, 1.1, -0.1]];
  mems.forEach(([x, y, r, d, yaw], i) => thought(ctx, x + Math.sin(t + i) * 12, y + Math.cos(t * 0.8 + i) * 10 - drift, r, t + i, inv(d, d + 0.3, lt), { yaw, puffs: [] }));
  FX.motes(ctx, 77, 30, t, '#c8d8ff', { size: 3, a: 0.6 });
  return { grade: { vig: 0.6, bloom: 0.45, tint: ['#5a6aff', 0.18, 'soft-light'] } };
}

// ----------------------------------------------------------------- S10 the message (typing synced to the music's clicks)
const CLICKS = (() => { const out = []; for (const b of [15, 16]) for (let q = 0; q < 4; q++) for (let k = 0; k < 3; k++) out.push(T(b, q * 4) + (k + 0.5) * BEAT / 3 * 0.55 + BEAT * 0.2); return out; })();
const DRAFT1 = 'Hey!! It was so nice meeting you tod', DRAFT2 = "Hi Mia :) it's Leo from today";
function typedAt(t) {
  const n = CLICKS.filter((c) => c <= t).length;
  const delStart = T(15, 14), delEnd = T(16, 1), t2 = T(16, 2);
  if (t < delStart) return { txt: DRAFT1.slice(0, Math.min(DRAFT1.length, n * 3)), phase: 1 };
  if (t < delEnd) return { txt: DRAFT1.slice(0, Math.max(0, Math.round(DRAFT1.length * (1 - (t - delStart) / (delEnd - delStart))))), phase: 2 };
  const n2 = CLICKS.filter((c) => c > t2 && c <= t).length;
  return { txt: DRAFT2.slice(0, Math.min(DRAFT2.length, (n2 + 1) * 4)), phase: 3 };
}
const SEND_T = T(16, 6);
function s10(ctx, t) {
  const t0 = T(15), lt = t - t0;
  const ty = typedAt(t);
  const faceCut = t > T(15, 13) && t < T(16, 1);
  if (faceCut) {
    M.roomBack(ctx, M.ROOM.night, t, { px: -60 });
    K.fade(ctx, 0.35, '#0a0820');
    glowDot(ctx, 540, 1500, 700, '#a8c8ff', 0.5);
    K.leo(ctx, { x: 540, y: 1250, s: 2.9, t, yaw: Math.sin(t * 12) * 0.12, nod: 0.25, exp: { smile: -0.25, worry: 1, eyeY: 0.7, blush: 0.4, sweat: 0.7, pupil: 1.2, open: 0.08 }, light: { side: 1, col: '#a8c8ff', rim: 1 } });
    FX.bubble(ctx, 'ugh... too much', 700, 520, 600, 700, t, T(15, 13) + 0.05, T(16, 1), { size: 40, col: '#eef0ff' });
    return { grade: { vig: 0.6, bloom: 0.4, tint: ['#5a6aff', 0.15, 'soft-light'] } };
  }
  // phone close-up in his hands
  const bg = ctx.createRadialGradient(540, 900, 50, 540, 900, 1200); bg.addColorStop(0, '#3a3070'); bg.addColorStop(1, '#0e0a20'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  FX.bokeh(ctx, 81, 12, t, ['#8a9aff', '#ff9ad5'], { rmin: 40, rmax: 120, a: 0.2 });
  const sendK = clamp(1 - Math.abs(t - SEND_T) / 0.12);
  const sent = t >= SEND_T;
  const hb = C.pulse(EV.heart, t, 0.1);
  const sc = 1 + 0.012 * hb;
  ctx.save(); ctx.translate(540, 760); ctx.scale(sc, sc); ctx.rotate(-0.03 + Math.sin(t * 1.3) * 0.01); ctx.translate(-540, -760);
  M.phone(ctx, 540, 760, 560, {
    t, contact: 'Mia ♡', status: sent ? 'online' : 'last seen today', keyboard: !sent,
    messages: sent ? [{ me: true, text: DRAFT2, t0: SEND_T, status: t > SEND_T + 0.35 ? 'Delivered' : '' }] : [],
    typing: sent ? '' : ty.txt, sendPress: sendK,
    keyHit: { key: (ty.txt.slice(-1) || 'a').toLowerCase(), v: C.pulse(CLICKS, t, 0.06) },
  });
  // tap ripple on each keystroke (no hands: clean screen insert)
  const nC = CLICKS.filter((c) => c <= t).length;
  const lastKey = (ty.txt.slice(-1) || 'a').toLowerCase();
  const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  let kp = null;
  rows.forEach((row, ri) => { const i = row.indexOf(lastKey); if (i >= 0) { const k = 516 / 400, kw = 34 * k, gap = 5 * k, rw = row.length * (kw + gap), x0 = (516 - rw) / 2; kp = [540 - 258 + x0 + i * (kw + gap) + kw / 2, 760 - 574 * 0.95 + 1090 * 1 - 300 * k + 18 * k + ri * 62 * k + 26 * k]; } });
  const rp = C.since(CLICKS, t);
  if (kp && !sent && rp < 0.25) { ctx.save(); ctx.strokeStyle = rgba('#ff7eb3', 0.8 * (1 - rp / 0.25)); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(kp[0], kp[1], 18 + rp * 160, 0, 6.283); ctx.stroke(); ctx.restore(); }
  if (sendK > 0) { ctx.save(); ctx.strokeStyle = rgba('#ff7eb3', sendK); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(540 + 258 - 52 * 516 / 400, 760 + 545 - 45 * 516 / 400, 30 + (1 - sendK) * 60, 0, 6.283); ctx.stroke(); ctx.restore(); }
  ctx.restore();
  if (sent) { const k = t - SEND_T; ctx.save(); ctx.globalAlpha = clamp(1 - k * 2); ctx.strokeStyle = '#ff9ad5'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(540, 700, 100 + k * 900, 0, 6.283); ctx.stroke(); ctx.restore(); }
  return { grade: { vig: 0.55, bloom: 0.45, tint: ['#7a7aff', 0.1, 'soft-light'] } };
}

// ----------------------------------------------------------------- S11 waiting (cool, uncertain, heart racing)
function s11(ctx, t) {
  const t0 = T(16, 8), lt = t - t0, ch1 = EV.chime[0], ch2 = EV.chime[1];
  const lit = clamp((t - ch1) / 0.08);
  const pal = M.ROOM.cool;
  const push = 1 + 0.08 * ease.in(inv(0.9, 2.3, lt));
  ctx.save(); ctx.translate(540, 900); ctx.scale(push, push); ctx.translate(-540, -900);
  // top-down view of the bed (same framing as the sleepless shot), cool night light
  const sg = ctx.createLinearGradient(0, 0, W, H); sg.addColorStop(0, rgba(mixc('#3a5a9a', '#ff9ad5', lit * 0.5))); sg.addColorStop(1, rgba(mixc('#1a2450', '#8a4a8a', lit * 0.5)));
  ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 3; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.moveTo(-100, k * 150); ctx.bezierCurveTo(300, k * 150 + 60, 700, k * 150 - 50, 1200, k * 150 + 30); ctx.stroke(); }
  const unc = ease.inOut(inv(0.3, 1.4, lt));
  const dart = C.pulse(EV.heart, t, 0.18);
  ctx.fillStyle = '#c8d0f0'; rrect(ctx, 210, 230, 660, 380, 120); ctx.fill(); ctx.fillStyle = 'rgba(60,70,140,0.25)'; rrect(ctx, 240, 500, 600, 90, 50); ctx.fill(); // pillow
  K.leo(ctx, { x: 540, y: 600, s: 2.25, t, yaw: 0.05, tilt: 0.02, breathe: 2, breathRate: 5, legs: false, arms: { L: { hidden: true }, R: { hidden: true } },
    exp: { smile: lerp(0.55, -0.3, unc) + 0.9 * lit, worry: lerp(0, 1, unc) * (1 - lit), eyeY: lerp(0.6, 0.75, unc) * (1 - lit), eyeX: (-0.2 + dart * 0.4 * unc) * (1 - lit), pupil: lerp(1.2, 1.0, unc) + 0.5 * lit, blush: 0.3 + 0.4 * lit, brow: lit * 0.9, blink: K.blink(t, 51) * (1 - lit), open: 0.25 * clamp((t - ch2) / 0.1) },
    light: { side: 1, col: mixc('#a8c8ff', '#ff9ad5', lit), rim: 0.9 } });
  // blanket pulled up to his chest (covers the whole body)
  const breath = Math.sin(t * 5) * 6;
  const bk = ctx.createLinearGradient(0, 760, 0, H); bk.addColorStop(0, rgba(mixc('#6a7ad0', '#c08ad0', lit * 0.5))); bk.addColorStop(1, rgba(mixc('#3a4aa0', '#7a4a9a', lit * 0.5)));
  ctx.fillStyle = bk; ctx.beginPath(); ctx.moveTo(-50, 830 + breath); ctx.bezierCurveTo(300, 770 + breath, 780, 790 + breath, 1130, 820 + breath); ctx.lineTo(1130, H + 50); ctx.lineTo(-50, H + 50); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 8; ctx.stroke();
  ctx.strokeStyle = 'rgba(20,20,70,0.3)'; ctx.lineWidth = 4; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(100 + k * 200, 900); ctx.quadraticCurveTo(160 + k * 200, 1400, 80 + k * 210, 1900); ctx.stroke(); }
  // phone lying in the foreground, screen toward us
  const rlsc = 1 + 0.02 * C.pulse(EV.kick, t, 0.1);
  M.phone(ctx, 560, 1120, 330 * rlsc, {
    t, contact: 'Mia ♡', status: t > ch1 ? 'typing…' : 'last seen today', dots: t > ch1 && t < ch2 + 0.25, dark: lit < 0.5,
    messages: [{ me: true, text: DRAFT2, t0: -1, status: 'Delivered' }], glow: lit * 0.6,
    banner: t > ch2 ? { k: (t - ch2) / 0.25, title: 'Mia ♡', text: 'Hey! I was hoping you’d…' } : null, rot: -0.08,
  });
  if (lit > 0) { glowDot(ctx, 560, 1120, 900, '#ff9ad5', 0.5 * lit); }
  ctx.restore();
  // uncertainty visualisation: amygdala + racing heart (top inset)
  const vis = ease.out(inv(0.6, 1.0, lt)) * (1 - lit);
  if (vis > 0) {
    ctx.save(); ctx.globalAlpha = vis;
    const hb = C.pulse(EV.heart, t, 0.12);
    B.brain(ctx, 190, 200, 0.26, { t, base: '#7fa8ff', rim: '#7fe3ff', glow: { amyg: 0.6 + 0.4 * hb }, colors: { amyg: '#7fe3ff' } });
    B.heart(ctx, 920, 200, 0.2, { t, beat: hb });
    FX.label(ctx, 'Amygdala', 40, 400, 190 + B.REG.amyg[0] * 0.26, 200 + B.REG.amyg[1] * 0.26, t, t0 + 0.7, '#7fe3ff', { sub: 'uncertainty → stress response', size: 34 });
    ctx.restore();
  }
  // snare roll tension: subtle cool vignette pulse
  const roll = inv(T(17), T(17, 12), t);
  return { grade: { vig: 0.55 + 0.25 * roll, bloom: 0.4 + lit * 0.4, sat: lerp(0.8, 1.1, lit), tint: [mixc('#4a7aff', '#ff7eb3', lit), 0.22, 'soft-light'] } };
}

// ----------------------------------------------------------------- S12 the reply: cool -> warm
function s12(ctx, t) {
  const t0 = T(18), lt = t - t0;
  if (lt < 2 * BEAT) {
    // phone screen close-up: reply bubble on the drop, warm wave from the phone
    const wave = ease.out(clamp(lt / 0.7));
    ctx.fillStyle = '#0e1838'; ctx.fillRect(0, 0, W, H);
    const wg = ctx.createRadialGradient(540, 900, 0, 540, 900, 1400 * wave + 1);
    wg.addColorStop(0, '#ffd890'); wg.addColorStop(0.5, '#ff8fb8'); wg.addColorStop(0.9, '#c86aa8'); wg.addColorStop(1, 'rgba(200,106,168,0)');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, H);
    FX.bokeh(ctx, 91, 22, t, ['#ffd890', '#ff9ad5', '#ffffff'], { rmin: 30, rmax: 110, a: 0.45 * wave, pulse: C.pulse(EV.kick, t, 0.1) });
    const pop = 1 + 0.06 * Math.exp(-lt / 0.15);
    ctx.save(); ctx.translate(540, 720); ctx.scale(pop, pop); ctx.translate(-540, -720);
    M.phone(ctx, 540, 720, 600, { t, contact: 'Mia ♡', status: 'online', messages: [{ me: true, text: DRAFT2, t0: -1, status: 'Read' }, { me: false, text: 'Hey! I was hoping you’d text me :)', t0: t0 }], glow: 0.15 * Math.exp(-lt / 0.3) });
    ctx.restore();
    K.heartsUp(ctx, 540, 900, t, 13, 14, '#ff7eb3', 700, clamp(lt * 3));
    K.flash(ctx, Math.exp(-lt / 0.12) * 0.55, '#fff0f4');
    return { grade: { vig: 0.4, bloom: 0.7, sat: 1.15 } };
  }
  // Leo celebrates; room has turned warm pink/gold
  const k = lt - 2 * BEAT;
  const pal = M.mixPal(M.ROOM.pink, M.ROOM.warm, 0.3);
  M.roomBack(ctx, pal, t, { px: -40 });
  FX.lightRays(ctx, 760, 300, 2.1, 1.2, 1600, '#ffe0b0', 0.18, 7, t);
  const bounce = Math.abs(Math.sin((t - t0) * Math.PI / BEAT)) * 40;
  const hug = ease.inOut(inv(1.6, 2.0, k));
  const pump = 1 - hug;
  K.leo(ctx, { x: 540, y: 1150 - bounce, s: 2.35, t, yaw: 0.1, tilt: Math.sin(t * 5) * 0.05 * pump, breathe: 1,
    exp: Object.assign(K.laugh(t, pump), { blush: 0.8, sparkle: 1, pupil: 1.5, eyeX: 0, brow: 0.6 }, hug > 0.5 ? { open: 0, smile: 0.95, squint: 0.9, blink: 1 } : {}),
    arms: { L: { a1: lerp(-2.7, -0.3, hug), a2: lerp(-0.3, 2.3, hug), hp: { curl: [0.9, 0.95, 0.95, 0.95, 0.95] } }, R: { a1: lerp(2.7, 0.3, hug), a2: lerp(0.3, -2.3, hug), hp: { curl: [0.9, 0.95, 0.95, 0.95, 0.95] } } } });
  if (hug > 0.5) M.phone(ctx, 540, 1250 - bounce, 150, { t, contact: 'Mia ♡', messages: [], rot: 0.1 });
  K.heartsUp(ctx, 540, 1100, t, 23, 18, '#ff7eb3', 900);
  FX.petals(ctx, 33, 24, t, ['#ffd890', '#ff9ab8', '#ffffff'], { vy: 120, vx: 20, size: 12 });
  // kick-synced confetti burst
  const d = C.since(EV.kick, t);
  if (d < 0.35) { ctx.save(); ctx.globalAlpha = 1 - d / 0.35; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, rr = 200 + d * 1400; CH.heartShape(ctx, 540 + Math.cos(a) * rr, 800 + Math.sin(a) * rr, 12); ctx.fillStyle = i % 2 ? '#ffd890' : '#ff7eb3'; ctx.fill(); } ctx.restore(); }
  return { grade: { vig: 0.35, bloom: 0.6, sat: 1.15, tint: ['#ffb070', 0.18, 'soft-light'] } };
}

module.exports = { s8, s9, s10, s11, s12, thought, CLICKS, DRAFT2 };
