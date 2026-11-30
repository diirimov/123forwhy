// ACT 4: her side -> two hearts -> date -> holding hands/oxytocin -> bond -> confession -> mutual -> montage -> final kiss
'use strict';
const C = require('./core');
const CH = require('./char');
const FX = require('./fx');
const B = require('./bio');
const E = require('./env_city');
const M = require('./env_more');
const K = require('./common');
const SC = require('./scenes_c');
const { W, H, T, EV, BEAT, S16, clamp, lerp, ease, inv, rgba, mixc, glowDot, mulberry, rrect, ellipse, spline } = C;

// ------------------------------------------------------------ S13 her side
function polaroid(ctx, x, y, w, rot, k, t, o) {
  if (k <= 0) return;
  const p = ease.outBack(clamp(k), 1.6);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot * p); ctx.scale(p, p);
  ctx.shadowColor = 'rgba(40,10,50,0.4)'; ctx.shadowBlur = 20; ctx.fillStyle = '#fffaf2'; ctx.fillRect(-w / 2, -w * 0.62, w, w * 1.22); ctx.shadowBlur = 0;
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 + 14, -w * 0.62 + 14, w - 28, w * 0.92); ctx.clip();
  const g = ctx.createLinearGradient(0, -w * 0.6, 0, w * 0.3); g.addColorStop(0, o.bg[0]); g.addColorStop(1, o.bg[1]); ctx.fillStyle = g; ctx.fillRect(-w, -w, w * 2, w * 2);
  ctx.save(); ctx.translate(-w * 0.12, w * 0.12); ctx.scale(w / 330, w / 330); CH.drawHead(ctx, CH.MIA, { yaw: 0.35, t, exp: { smile: 0.8, eyeY: -0.6, eyeX: 0.5, blush: 0.6 }, wind: 0.3 }); ctx.restore();
  ctx.save(); ctx.translate(w * 0.24, -w * 0.3); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.arc(0, 0, w * 0.17, 0, 6.283); ctx.fill(); ctx.scale(w / 900, w / 900); CH.drawHead(ctx, CH.LEO, { yaw: -0.2, t, exp: { smile: 0.6 } }); ctx.restore();
  ctx.restore();
  ctx.font = `700 ${w * 0.13}px Caveat`; ctx.fillStyle = '#7a3a5a'; ctx.textAlign = 'center'; ctx.fillText(o.label, 0, w * 0.5);
  ctx.restore();
}
function s13(ctx, t) {
  const t0 = T(20), lt = t - t0;
  const pal = M.ROOM.her;
  const pan = (1 - ease.out(clamp(lt / 0.6))) * -260;
  ctx.save(); ctx.translate(pan, 0);
  M.roomBack(ctx, pal, t, { her: true, px: 0 });
  // bed
  ctx.fillStyle = '#b07ab8'; rrect(ctx, -100, 1040, 1300, 1000, 60); ctx.fill();
  ctx.fillStyle = '#f0d8f0'; rrect(ctx, -60, 1000, 1220, 300, 80); ctx.fill();
  // kicking feet behind her (lying on her belly)
  const kick = (sd) => Math.sin((t - t0) * Math.PI / BEAT + (sd > 0 ? Math.PI : 0));
  for (const sd of [-1, 1]) {
    const k = kick(sd), knee = [540 + sd * 70, 1040], foot = [540 + sd * 90 + k * 40, 760 + Math.abs(k) * 50];
    CH.limb(ctx, [[540 + sd * 70, 1120], knee, foot], [70, 52, 40], CH.MIA.pants, CH.MIA.line, 3);
    ctx.fillStyle = '#ffd0e0'; ellipse(ctx, foot[0], foot[1] - 10, 30, 42, sd * 0.3); ctx.fill(); ctx.strokeStyle = CH.MIA.line; ctx.lineWidth = 3; ctx.stroke();
  }
  // Mia: chin up, holding the phone, grinning at the screen
  const giddy = 0.5 + 0.5 * Math.sin(t * 7);
  const hugPh = ease.inOut(inv(1.2, 1.5, lt)) * (1 - ease.inOut(inv(2.2, 2.5, lt)));
  K.mia(ctx, { x: 540, y: 1060, s: 2.45, t, yaw: -0.05, tilt: 0.08 * Math.sin(t * 2.5), nod: lerp(0.35, 0.1, hugPh), breathe: 1,
    exp: { smile: 0.9, squint: lerp(0.2, 0.9, hugPh), blush: 0.85, eyeY: lerp(0.65, -0.2, hugPh), pupil: 1.45, sparkle: 0.8, blink: hugPh > 0.6 ? 1 : K.blink(t, 61), open: 0.15 * giddy * (1 - hugPh), teeth: 1 },
    arms: { L: { a1: -0.35, a2: 1.6 + 0.3 * hugPh, hp: { curl: [0.5, 0.6, 0.7, 0.7, 0.75] } }, R: { a1: 0.35, a2: -1.6 - 0.3 * hugPh, hp: { curl: [0.5, 0.6, 0.7, 0.7, 0.75] } } },
    light: { side: -1, col: '#ffd0e8', rim: 1 } });
  // phone (back of a pink case) in her hands
  ctx.save(); ctx.translate(540, lerp(1290, 1200, hugPh)); ctx.rotate(0.05);
  ctx.fillStyle = '#ff9ac0'; rrect(ctx, -80, -150, 160, 300, 30); ctx.fill(); ctx.strokeStyle = CH.MIA.line; ctx.lineWidth = 4; ctx.stroke();
  CH.heartShape(ctx, 0, 0, 28); ctx.fillStyle = '#fff0f6'; ctx.fill();
  ctx.restore();
  glowDot(ctx, 540, 900, 380, '#ffc0e0', 0.35);
  ctx.restore();
  K.heartsUp(ctx, 540, 900, t, 63, 10, '#ff7eb3', 600, 0.9);
  // memories of him through her day
  polaroid(ctx, 230, 360, 270, -0.12, inv(1.85, 2.15, lt), t, { label: '9:10 am ♡', bg: ['#ffe0c0', '#ffb0a0'] });
  polaroid(ctx, 840, 300, 260, 0.1, inv(2.3, 2.6, lt), t + 1, { label: '1:45 pm ♡', bg: ['#c0e0ff', '#a0b8f0'] });
  polaroid(ctx, 560, 210, 240, -0.03, inv(2.75, 3.05, lt), t + 2, { label: '7:30 pm ♡', bg: ['#e0c0ff', '#b090e0'] });
  K.whip(ctx, 1 - clamp(lt / 0.2));
  return { grade: { vig: 0.4, bloom: 0.55, sat: 1.1, tint: ['#ff9ad5', 0.14, 'soft-light'] } };
}

// ------------------------------------------------------------ S14 two hearts (split screen)
function s14(ctx, t) {
  const t0 = T(21, 12), lt = t - t0, D = T(23) - t0;
  const beat = C.pulse(EV.kick, t, 0.1);
  const split = (left) => { ctx.beginPath(); if (left) { ctx.moveTo(0, 0); ctx.lineTo(600, 0); ctx.lineTo(480, H); ctx.lineTo(0, H); } else { ctx.moveTo(600, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(480, H); } ctx.closePath(); };
  const drift = lt * 30, open = ease.out(inv(0, 0.35, lt));
  ctx.save(); split(true); ctx.clip(); ctx.translate(-120 * (1 - open), 0);
  M.roomBack(ctx, M.ROOM.pink, t, { px: drift + 160 });
  K.leo(ctx, { x: 290, y: 1080, s: 2.05, t, yaw: 0.35, nod: 0.2, exp: { smile: 0.85, squint: 0.3, blush: 0.7, eyeY: 0.55, eyeX: 0.4, pupil: 1.4, blink: K.blink(t, 81) }, arms: { L: {}, R: {} } });
  ctx.restore();
  ctx.save(); split(false); ctx.clip(); ctx.translate(120 * (1 - open), 0);
  M.roomBack(ctx, M.ROOM.her, t, { her: true, px: -drift - 500 });
  K.mia(ctx, { x: 800, y: 1080, s: 2.0, t, yaw: -0.35, nod: 0.2, wind: 0.3, exp: { smile: 0.9, squint: 0.3, blush: 0.8, eyeY: 0.55, eyeX: -0.4, pupil: 1.4, blink: K.blink(t, 82) }, arms: { L: {}, R: {} } });
  ctx.restore();
  const dis = ease.in(inv(D - 0.5, D, lt));
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = rgba('#ffe0f0', 0.9); ctx.lineWidth = 6 + 40 * dis; ctx.shadowColor = '#ff7eb3'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.moveTo(600, 0); ctx.lineTo(480, H); ctx.stroke(); ctx.restore();
  // glowing hearts + reward brains, in sync (artistic metaphor)
  const vis = ease.out(inv(0.15, 0.5, lt));
  const hA = [300, 1215], hB = [790, 1215];
  ctx.save(); ctx.globalAlpha = vis;
  for (const [x, y] of [hA, hB]) {
    ctx.save(); ctx.globalCompositeOperation = 'screen'; glowDot(ctx, x, y, 170 + 60 * beat, '#ff3d6e', 0.55 + 0.45 * beat); ctx.restore();
    B.heart(ctx, x, y - 20, 0.19 * (1 + 0.12 * beat), { t, beat });
  }
  B.brain(ctx, 270, 330, 0.26, { t, glow: { vta: 0.6 + 0.4 * beat, nacc: 0.75 }, colors: { vta: '#ffc861', nacc: '#ff7eb3' } });
  B.brain(ctx, 820, 330, 0.26, { t, glow: { vta: 0.6 + 0.4 * beat, nacc: 0.75 }, colors: { vta: '#ffc861', nacc: '#ff7eb3' } });
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
  const cp = [545, 1080];
  ctx.strokeStyle = 'rgba(255,170,210,0.6)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(hA[0], hA[1]); ctx.quadraticCurveTo(cp[0], cp[1], hB[0], hB[1]); ctx.stroke();
  for (const k of EV.kick) { const d = (t - k) / 0.42; if (d < 0 || d > 1) continue; for (const u of [d, 1 - d]) { const x = (1 - u) ** 2 * hA[0] + 2 * (1 - u) * u * cp[0] + u * u * hB[0], y = (1 - u) ** 2 * hA[1] + 2 * (1 - u) * u * cp[1] + u * u * hB[1]; glowDot(ctx, x, y, 40, '#ffd0e4', 1); } }
  ctx.restore();
  ctx.font = 'italic 600 30px Fraunces'; ctx.fillStyle = 'rgba(255,245,250,0.95)'; ctx.shadowColor = 'rgba(40,10,50,0.8)'; ctx.shadowBlur = 12; ctx.textAlign = 'center'; ctx.fillText('two hearts, one rhythm — an artistic metaphor', 540, 1560); ctx.shadowBlur = 0;
  ctx.restore();
  K.flash(ctx, ease.in(inv(D - 0.15, D, lt)) * 0.9, '#fff4f8');
  return { grade: { vig: 0.45, bloom: 0.35 + 0.2 * beat, sat: 1.1, contrast: 1.05 } };
}

// ------------------------------------------------------------ S15 first date montage
function s15(ctx, t) {
  const t0 = T(23), lt = t - t0, seg = Math.min(2, Math.floor(lt / (2 * BEAT))), st = lt - seg * 2 * BEAT;
  if (seg === 0) {
    M.cafe(ctx, t, { px: st * 40 });
    const sit = ease.out(inv(0, 0.45, st));
    K.mia(ctx, { x: 780, y: 1120, s: 2.0, t, yaw: -0.5, exp: { smile: 0.85, blush: 0.5, eyeX: -0.6, pupil: 1.3, open: 0.2 }, arms: { L: { a1: -0.3, a2: -0.2 }, R: { a1: lerp(0.1, 2.8, ease.out(inv(0.05, 0.3, st))) + Math.sin(t * 16) * 0.12, a2: 0.4, ha: 3, hp: { curl: [0.1, 0.05, 0.05, 0.05, 0.1], spread: 0.6 } } }, light: { side: -1, col: '#ffd0a0', rim: 1 } });
    K.leo(ctx, { x: lerp(-150, 300, sit), y: 1130, s: 2.05, t, yaw: 0.5, exp: { smile: 0.8, blush: 0.6, eyeX: 0.7, pupil: 1.35 }, light: { side: 1, col: '#ffd0a0', rim: 1 } });
    M.table(ctx, 1420, t);
  } else if (seg === 1) {
    M.cafe(ctx, t, { px: 80 });
    K.fade(ctx, 0.25, '#3a1a20');
    M.table(ctx, 1100, t);
    const clink = ease.inOut(inv(0.05, 0.4, st));
    const hit = C.pulse([T(23, 8) + 0.36], t, 0.15);
    const lx = lerp(160, 410, clink), rx = lerp(920, 670, clink);
    // sleeves + hands holding the cups
    CH.limb(ctx, [[-150, 1250], [lx - 120, 1060]], [150, 110], CH.LEO.top, CH.LEO.line, 4);
    CH.limb(ctx, [[1230, 1250], [rx + 120, 1060]], [140, 100], CH.MIA.top, CH.MIA.line, 4);
    M.cup(ctx, lx, 980, 1.25, t, { rot: 0.15 * clink, col: '#ffe0e8' });
    M.cup(ctx, rx, 980, 1.25, t, { rot: -0.15 * clink, col: '#e8e0ff' });
    CH.drawHand(ctx, CH.LEO, lx - 110, 1010, -1.2, 150, -1, { curl: [0.5, 0.8, 0.85, 0.9, 0.9] });
    CH.drawHand(ctx, CH.MIA, rx + 110, 1010, 1.2, 140, 1, { curl: [0.5, 0.8, 0.85, 0.9, 0.9] });
    if (hit > 0.01) { FX.flare(ctx, 540, 900, 120, '#ffe0b0', hit); K.heartsUp(ctx, 540, 900, t, 71, 8, '#ff7eb3', 300, hit); }
  } else {
    M.cafe(ctx, t, { px: 140 + st * 30 });
    const shake = Math.sin(t * 22) * 4;
    K.leo(ctx, { x: 300, y: 1120 + shake, s: 2.05, t, yaw: 0.45, tilt: -0.08, exp: Object.assign(K.laugh(t), { blush: 0.6 }), arms: { L: {}, R: { a1: 0.3, a2: -1.6, ha: 0.5, hp: { curl: [0.5, 0.6, 0.7, 0.75, 0.8] } } }, light: { side: 1, col: '#ffd0a0', rim: 1 } });
    K.mia(ctx, { x: 790, y: 1115 - shake, s: 2.0, t: t + 0.2, yaw: -0.45, tilt: 0.1, exp: Object.assign(K.laugh(t + 0.1), { blush: 0.7 }), arms: { L: { a1: -0.5, a2: 2.2, ha: -0.3, hp: { curl: [0.4, 0.5, 0.6, 0.65, 0.7] } }, R: {} }, light: { side: -1, col: '#ffd0a0', rim: 1 } });
    M.table(ctx, 1430, t);
    M.cup(ctx, 300, 1450, 0.8, t, { col: '#ffe0e8' }); M.cup(ctx, 790, 1450, 0.8, t, { col: '#e8e0ff' });
  }
  if (seg > 0) K.whip(ctx, 1 - clamp(st / 0.15));
  K.flash(ctx, Math.exp(-lt / 0.15) * 0.6);
  return { grade: { vig: 0.4, bloom: 0.55, sat: 1.12, tint: ['#ffa070', 0.14, 'soft-light'] } };
}

// ------------------------------------------------------------ S16 holding hands -> oxytocin
function handPair(ctx, t, k, glow) {
  // k: 0 apart/swinging, 0.5 brushing, 1 interlaced
  const sw = Math.sin(t * Math.PI / BEAT) * (1 - k) * 0.25;
  const gap = lerp(240, 0, ease.inOut(k));
  CH.limb(ctx, [[220, -100], [300 + sw * 100, 520], [440 - gap / 2, 930]], [210, 170, 140], CH.LEO.top, CH.LEO.line, 5);
  CH.limb(ctx, [[860, -100], [780 - sw * 100, 520], [640 + gap / 2, 930]], [190, 150, 120], CH.MIA.top, CH.MIA.line, 5);
  ctx.save(); ctx.fillStyle = CH.LEO.lining; ctx.translate(440 - gap / 2, 930); ctx.rotate(-0.25); rrect(ctx, -80, -30, 160, 50, 16); ctx.fill(); ctx.strokeStyle = CH.LEO.line; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
  ctx.save(); ctx.fillStyle = CH.MIA.topShade; ctx.translate(640 + gap / 2, 930); ctx.rotate(0.25); rrect(ctx, -70, -30, 140, 50, 16); ctx.fill(); ctx.strokeStyle = CH.MIA.line; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
  const ic = ease.inOut(inv(0.55, 1, k));
  // Leo's hand (behind), Mia's hand in front; when interlaced fingers curl around each other
  CH.drawHand(ctx, CH.LEO, 450 - gap / 2, 960, -0.35 + 0.35 * ic, 230, -1, { curl: [lerp(0.2, 0.6, ic), lerp(0.15, 0.85, ic), lerp(0.2, 0.9, ic), lerp(0.25, 0.9, ic), lerp(0.3, 0.9, ic)], spread: lerp(0.2, 0.9, ic) });
  CH.drawHand(ctx, CH.MIA, 630 + gap / 2, 960, 0.35 - 0.35 * ic, 205, 1, { curl: [lerp(0.2, 0.5, ic), lerp(0.15, 0.8, ic), lerp(0.2, 0.85, ic), lerp(0.25, 0.85, ic), lerp(0.3, 0.85, ic)], spread: lerp(0.2, 0.9, ic) });
  if (glow > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glowDot(ctx, 540, 1060, 420 * glow + 60, '#ff9ad5', glow); glowDot(ctx, 540, 1060, 90, '#ffffff', glow * 0.8); ctx.restore(); }
}
function s16(ctx, t) {
  const t0 = T(24, 8), lt = t - t0;
  if (lt < 2 * BEAT) {
    // walking side by side at sunset
    const cam = { z: lt * 120, f: 1350, hy: 900 };
    const st = E.drawStreet(ctx, { t, tc: t, cam, pal: E.PAL.sunset, lightsOn: 1, bloom: 0.6, rays: 0.12, actors: [
      { ch: CH.LEO, X: -55, Z: cam.z + 300, opt: { walk: (t * 1.1) % 1, t, yaw: 0.3, exp: { smile: 0.75, eyeX: 0.5, blush: 0.5 }, arms: { L: {}, R: { a1: 0.15 + Math.sin(t * 6.9) * 0.15, a2: 0.05 } }, light: { side: 1, col: '#ffd0a0', rim: 1 } } },
      { ch: CH.MIA, X: 60, Z: cam.z + 300, opt: { walk: (t * 1.1 + 0.5) % 1, t, yaw: -0.3, wind: 0.6, exp: { smile: 0.8, eyeX: -0.4, blush: 0.6 }, arms: { L: { a1: -0.15 - Math.sin(t * 6.9) * 0.15, a2: -0.05 }, R: {} }, light: { side: -1, col: '#ffd0a0', rim: 1 } } }] });
    for (const p of st.people) p.d(ctx);
    FX.motes(ctx, 101, 40, t, '#ffd890', { size: 3, a: 0.7 });
    return { grade: { vig: 0.45, bloom: 0.55, sat: 1.1, tint: ['#ff8a70', 0.15, 'soft-light'] } };
  }
  const k = lt - 2 * BEAT;
  M.blurred(ctx, (c) => { M.riverside(c, t, { hy: 1000, px: k * 60 }); }, 9);
  FX.bokeh(ctx, 111, 18, t, ['#ffd890', '#ff9ab8'], { rmin: 30, rmax: 100, a: 0.4 });
  if (k < 1.0) {
    // close-up: brush (on a kick), recoil, then the glance
    const brush = ease.inOut(inv(0.05, 0.25, k)), recoil = ease.inOut(inv(0.3, 0.5, k));
    if (k < 0.5) handPair(ctx, t, 0.45 * brush * (1 - recoil * 0.8), 0.6 * C.pulse([t0 + 2 * BEAT + 0.22], t, 0.2));
    else {
      // both glance at each other
      K.leo(ctx, { x: 300, y: 1180, s: 2.4, t, yaw: 0.6, exp: { smile: 0.55, blush: 0.9, eyeX: 0.8, pupil: 1.5, brow: 0.5 } });
      K.mia(ctx, { x: 790, y: 1160, s: 2.3, t, yaw: -0.6, wind: 0.5, exp: { smile: 0.6, blush: 0.95, eyeX: -0.8, pupil: 1.5, brow: 0.5 } });
    }
  } else {
    const ik = ease.inOut(inv(1.0, 1.3, k));
    const zoomIn = ease.in(inv(1.45, 1.82, k));
    ctx.save(); ctx.translate(540, 1000); ctx.scale(1 + zoomIn * 2.5, 1 + zoomIn * 2.5); ctx.translate(-540, -1000);
    handPair(ctx, t, 0.5 + 0.5 * ik, ik * (0.6 + 0.4 * C.pulse(EV.kick, t, 0.15)));
    ctx.restore();
    K.flash(ctx, zoomIn * 0.9, '#ffd0e8');
  }
  return { grade: { vig: 0.45, bloom: 0.6, sat: 1.1, tint: ['#ff8a70', 0.15, 'soft-light'] } };
}

// ------------------------------------------------------------ S17 oxytocin + deeper bond
function s17(ctx, t) {
  const t0 = T(26), lt = t - t0;
  if (lt < 0.95) {
    const bg = ctx.createRadialGradient(540, 800, 50, 540, 800, 1200); bg.addColorStop(0, '#5a1a5a'); bg.addColorStop(1, '#12061e'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const sc = lerp(1.25, 1.12, lt);
    const bx = 540 - B.REG.hypo[0] * sc, by = 760 - B.REG.hypo[1] * sc;
    B.brain(ctx, bx, by, sc, { t, base: '#ff9ad5', rim: '#ffb0e0', glow: { hypo: 0.8 + 0.2 * C.pulse(EV.kick, t, 0.12), pit: 0.9 }, colors: { hypo: '#ff7eb3', pit: '#ffd0e8' } });
    const pp = B.brainPt(bx, by, sc, 'pit'), hp = B.brainPt(bx, by, sc, 'hypo');
    const r = mulberry(5);
    for (let i = 0; i < 16; i++) { const ph = ((t - t0) * 0.9 + r()) % 1, a = r() * 2.4 + 0.3; B.molecule(ctx, pp[0] + Math.cos(a) * ph * 600, pp[1] + Math.sin(a) * ph * 600, 0.7, t + i, '#ff7eb3', 'oxy', Math.sin(ph * Math.PI)); }
    FX.label(ctx, 'Hypothalamus', 80, 360, hp[0], hp[1], t, t0 + 0.1, '#ff7eb3', { sub: 'makes oxytocin' });
    FX.label(ctx, 'Pituitary gland', 600, 1180, pp[0], pp[1], t, t0 + 0.3, '#ffd0e8', { sub: 'releases it into the blood' });
    K.flash(ctx, Math.exp(-lt / 0.15) * 0.7, '#ffd0e8');
    return { grade: { vig: 0.5, bloom: 0.6 } };
  }
  const k = lt - 0.95;
  M.riverside(ctx, t, { hy: 1050, px: k * 30 });
  M.railing(ctx, 1180, t, k * 40);
  // sitting together on the promenade wall, talking & laughing
  const talkL = K.talk(t, t0 + 1.0, t0 + 1.35, 0.4), lA = inv(1.35, 1.5, lt);
  K.leo(ctx, { x: 380, y: 1080, s: 1.95, t, yaw: 0.45, tilt: 0.05, exp: Object.assign({ smile: 0.8, blush: 0.4, eyeX: 0.6, open: talkL }, lA > 0 ? K.laugh(t, lA) : {}), light: { side: 1, col: '#ffc090', rim: 1 } });
  K.mia(ctx, { x: 720, y: 1080, s: 1.9, t, yaw: -0.45, tilt: -0.1, wind: 0.8, exp: Object.assign({ smile: 0.9, blush: 0.5, eyeX: -0.6 }, K.laugh(t + 0.3, 0.8)), light: { side: -1, col: '#ffc090', rim: 1 } });
  // glowing neural threads weaving between their heads
  const hA = [380, 770], hB = [720, 770];
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
  const grow = ease.out(inv(0.1, 0.7, k));
  for (let i = 0; i < 9; i++) {
    const yo = (i - 4) * 26, lift = 120 + Math.sin(t * 2 + i) * 40;
    ctx.strokeStyle = rgba(['#c9a2ff', '#ff9ad5', '#ffc861'][i % 3], 0.5 * grow); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(hA[0], hA[1] + yo * 0.3); ctx.bezierCurveTo(hA[0] + 110, hA[1] - lift + yo, hB[0] - 110, hB[1] - lift - yo, hB[0], hB[1] - yo * 0.3); ctx.stroke();
    const u = ((t * 0.8 + i * 0.13) % 1) * grow;
    const x = (1 - u) ** 3 * hA[0] + 3 * (1 - u) ** 2 * u * (hA[0] + 110) + 3 * (1 - u) * u * u * (hB[0] - 110) + u ** 3 * hB[0];
    const y = (1 - u) ** 3 * hA[1] + 3 * (1 - u) ** 2 * u * (hA[1] - lift + yo) + 3 * (1 - u) * u * u * (hB[1] - lift - yo) + u ** 3 * hB[1];
    glowDot(ctx, x, y, 22, '#ffffff', 0.9 * grow);
  }
  for (const [x, y] of [hA, hB]) for (let n = 0; n < 6; n++) { const a = n / 6 * 6.283 + t * 0.5; glowDot(ctx, x + Math.cos(a) * 90, y - 40 + Math.sin(a) * 60, 18, '#ffd0e8', 0.7 * grow); }
  ctx.restore();
  FX.petals(ctx, 121, 10, t, ['#ffd0e0', '#ffe8a0'], { vy: 40, vx: 30 });
  return { grade: { vig: 0.4, bloom: 0.55, sat: 1.1, tint: ['#ff8a70', 0.16, 'soft-light'] } };
}

// ------------------------------------------------------------ S18 confession (snare roll + rising run)
function s18(ctx, t) {
  const t0 = T(27), lt = t - t0, D = BEAT * 4;
  const push = ease.in(inv(0.9, D, lt));
  ctx.save(); ctx.translate(770, 760); ctx.scale(1 + push * 0.9, 1 + push * 0.9); ctx.translate(-770, -760);
  M.riverside(ctx, t, { hy: 1060, px: 20 });
  M.railing(ctx, 1230, t, 30);
  const turn = ease.inOut(inv(0.15, 0.45, lt));
  const react = ease.inOut(inv(0.9, 1.75, lt));
  K.mia(ctx, { x: 770, y: 1140, s: 2.15, t, yaw: lerp(0.2, -0.6, turn), wind: 0.9, sway: 0.1 * Math.sin(t * 2),
    exp: { smile: lerp(0.35, 0.55, react), open: 0.12 * react, brow: lerp(0.2, 0.9, react), pupil: lerp(1.2, 1.6, react), blush: lerp(0.4, 1, react), eyeX: lerp(0.3, -0.8, turn), sparkle: react, blink: K.blink(t, 71) * (1 - react) },
    light: { side: -1, col: '#ffc090', rim: 1.1 } });
  K.leo(ctx, { x: 300, y: 1150, s: 2.25, t, yaw: 0.6, tilt: -0.05, nod: 0.12, breathe: 2, breathRate: 6,
    exp: { smile: 0.25, worry: 0.75, blush: 0.95, sweat: 0.6, eyeX: 0.8, eyeY: 0.3 * (1 - inv(0.4, 0.6, lt)), pupil: 1.4, open: K.talk(t, t0 + 0.45, t0 + 1.05, 0.4) },
    arms: { L: {}, R: { a1: -1.5, a2: -1.4, ha: 0, hp: { curl: [0.2, 0.25, 0.3, 0.3, 0.35] } } }, light: { side: 1, col: '#ffc090', rim: 1.1 } });
  ctx.restore();
  // rising sparkles with the ascending run
  const run = inv(BEAT * 2, D, lt);
  if (run > 0) for (let i = 0; i < 24; i++) { const u = (run * 1.5 + i / 24) % 1; glowDot(ctx, 100 + i * 40, 1700 - u * 1500, 16, ['#ffd890', '#ff9ad5'][i % 2], run * Math.sin(u * Math.PI)); }
  FX.bubble(ctx, 'I really like you.', 360, 470, 330, 700, t, t0 + 0.45, t0 + D - 0.05, { size: 54 });
  return { grade: { vig: 0.45 + 0.2 * push, bloom: 0.55, sat: 1.12, tint: ['#ff8a70', 0.16, 'soft-light'] } };
}

// ------------------------------------------------------------ S19 mutual: "I like you too" -> embrace (orbit) -> girlfriend? -> Yes!
function embrace(ctx, t, orbit, o = {}) {
  // Leo (behind, left) holding Mia (front, right); heads close, eyes closed. Orbit shifts yaw & parallax.
  const ly = 0.55 + orbit * 0.2, my = -0.5 + orbit * 0.2;
  K.leo(ctx, { x: 440 + orbit * 40, y: 1110, s: 2.5, t, yaw: ly, tilt: 0.16, exp: { smile: 0.9, squint: 0.9, blink: 1, blush: 0.8 }, arms: { L: { hidden: true }, R: { hidden: true } }, light: { side: 1, col: '#ffc890', rim: 1.2 } });
  K.mia(ctx, { x: 700 + orbit * 30, y: 1180, s: 2.35, t, yaw: my, tilt: -0.2, wind: 1, sway: 0.12 * Math.sin(t * 1.5), exp: { smile: 0.95, squint: 0.9, blink: 1, blush: 0.9 },
    arms: { L: { hidden: true }, R: { hidden: true } }, light: { side: -1, col: '#ffc890', rim: 1.2 } });
  // his arm wrapped around her back, her hand on his shoulder
  CH.limb(ctx, [[380 + orbit * 40, 1170], [600 + orbit * 35, 1360], [860 + orbit * 30, 1290]], [96, 80, 66], CH.LEO.top, CH.LEO.line, 4.5);
  CH.drawHand(ctx, CH.LEO, 860 + orbit * 30, 1290, -2.2, 120, 1, { curl: [0.4, 0.5, 0.55, 0.6, 0.6], spread: 0.3 });
  CH.drawHand(ctx, CH.MIA, 520 + orbit * 38, 1160, 2.6, 100, -1, { curl: [0.3, 0.45, 0.5, 0.55, 0.6], spread: 0.3 });
}
function s19(ctx, t) {
  const t0 = T(28), lt = t - t0;
  const sect = lt < 0.7 ? 0 : lt < 2 * BEAT * 2 ? 1 : lt < 2 * BEAT * 3 ? 2 : 3; // 50.91 too | 51.6 hug | 52.73 ask | 53.64 yes
  const orbit = Math.sin((t - t0) * 0.9) * 1.0;
  M.riverside(ctx, t, { hy: 1060, px: orbit * 260 });
  M.railing(ctx, 1250, t, orbit * 420);
  FX.bokeh(ctx, 131, 16, t, ['#ffd890', '#ff9ab8', '#ffffff'], { rmin: 20, rmax: 80, a: 0.35, pulse: C.pulse(EV.kick, t, 0.1) });
  if (sect === 0) {
    ctx.save(); ctx.translate(540, 900); ctx.scale(1.25, 1.25); ctx.translate(-540, -900);
    K.mia(ctx, { x: 560, y: 1120, s: 2.6, t, yaw: -0.3, wind: 1, exp: { smile: 0.95, squint: 0.35, blush: 1, eyeX: -0.5, pupil: 1.6, sparkle: 1, open: K.talk(t, t0 + 0.05, t0 + 0.55, 0.35) }, light: { side: -1, col: '#ffd090', rim: 1.3 } });
    ctx.restore();
    FX.bubble(ctx, 'I like you too.', 540, 420, 560, 640, t, t0 + 0.02, t0 + 0.68, { size: 58, col: '#fff0f6' });
    FX.flare(ctx, 720, 520, 200, '#ffd890', 0.6 * Math.exp(-lt / 0.4));
  } else if (sect === 1 || sect === 3) {
    const k = sect === 1 ? lt - 0.7 : lt - 6 * BEAT;
    ctx.save(); const zz = 1.05 + 0.05 * Math.sin(t); ctx.translate(540, 1000); ctx.scale(zz, zz); ctx.rotate(orbit * 0.03); ctx.translate(-540, -1000);
    embrace(ctx, t, orbit);
    ctx.restore();
    FX.petals(ctx, 141, 26, t, ['#ffd0e0', '#ffe8a0', '#ffffff'], { vy: 60, vx: 50, size: 13 });
    FX.flare(ctx, 760 - orbit * 200, 600, 200, '#ffd890', 0.7);
    if (sect === 3) {
      FX.bubble(ctx, 'Yes!', 800, 430, 760, 700, t, t0 + 6 * BEAT, t0 + 8 * BEAT - 0.05, { size: 74, col: '#ffe0ee', txt: '#c0306a' });
      K.heartsUp(ctx, 600, 900, t, 151, 22, '#ff5d8f', 900, 1);
      const d = t - (t0 + 6 * BEAT); if (d < 0.5) { ctx.save(); ctx.globalAlpha = 1 - d * 2; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, rr = 120 + d * 1400; CH.heartShape(ctx, 600 + Math.cos(a) * rr, 860 + Math.sin(a) * rr, 18); ctx.fillStyle = i % 2 ? '#ffd890' : '#ff7eb3'; ctx.fill(); } ctx.restore(); }
    }
  } else {
    // he leans back to look at her: "Will you be my girlfriend?"
    K.mia(ctx, { x: 740, y: 1150, s: 2.4, t, yaw: -0.55, tilt: -0.05, wind: 1, exp: { smile: 0.7, blush: 1, eyeX: -0.8, pupil: 1.6, brow: 0.6, open: 0.15, sparkle: 1 }, light: { side: -1, col: '#ffc890', rim: 1.2 } });
    K.leo(ctx, { x: 330, y: 1150, s: 2.45, t, yaw: 0.6, tilt: 0.04, exp: { smile: 0.5, worry: 0.3, blush: 1, eyeX: 0.8, pupil: 1.5, open: K.talk(t, t0 + 4 * BEAT + 0.05, t0 + 6 * BEAT - 0.2, 0.4) }, light: { side: 1, col: '#ffc890', rim: 1.2 } });
    FX.bubble(ctx, 'Will you be my girlfriend?', 420, 440, 330, 680, t, t0 + 4 * BEAT + 0.02, t0 + 6 * BEAT - 0.04, { size: 50 });
  }
  K.flash(ctx, Math.exp(-lt / 0.12) * 0.45, '#fff2e0');
  if (sect === 3) K.flash(ctx, Math.exp(-(lt - 6 * BEAT) / 0.14) * 0.6, '#ffe0ee');
  return { grade: { vig: 0.4, bloom: 0.7, sat: 1.15, tint: ['#ff9a70', 0.18, 'soft-light'] } };
}

// ------------------------------------------------------------ S20 couple montage (4 beats-cuts)
function s20(ctx, t) {
  const t0 = T(30), lt = t - t0, seg = Math.min(3, Math.floor(lt / (2 * BEAT))), st = lt - seg * 2 * BEAT;
  if (seg === 0) {
    // holding hands, walking through the evening street
    const cam = { z: lt * 130, f: 1350, hy: 900 };
    const st0 = E.drawStreet(ctx, { t, tc: t, cam, pal: E.PAL.dusk, lightsOn: 1, bloom: 0.7, actors: [
      { ch: CH.LEO, X: -48, Z: cam.z + 290, opt: { walk: (t * 1.1) % 1, t, yaw: 0.25, exp: { smile: 0.85, eyeX: 0.6, blush: 0.4 }, arms: { L: {}, R: { a1: 0.55, a2: 0.1, hand: false } }, light: { side: 1, col: '#ffd0a0', rim: 1 } } },
      { ch: CH.MIA, X: 48, Z: cam.z + 290, opt: { walk: (t * 1.1 + 0.5) % 1, t, yaw: -0.25, wind: 0.6, exp: { smile: 0.9, eyeX: -0.5, blush: 0.5 }, arms: { L: { a1: -0.55, a2: -0.1, hand: false }, R: {} }, light: { side: -1, col: '#ffd0a0', rim: 1 } } }] });
    for (const p of st0.people) p.d(ctx);
    const hp = E.proj(st0.cam, 0, 95, cam.z + 290); ctx.save(); ctx.globalCompositeOperation = 'screen'; glowDot(ctx, hp[0], hp[1], 90, '#ff9ad5', 0.8); ctx.restore();
    ctx.fillStyle = CH.LEO.skin; ellipse(ctx, hp[0], hp[1], 22, 18); ctx.fill(); ctx.strokeStyle = CH.LEO.line; ctx.lineWidth = 3; ctx.stroke();
  } else if (seg === 1) {
    // selfie: cheek to cheek, flash, becomes a polaroid
    const flashT = t0 + 2 * BEAT + BEAT;
    const frozen = t > flashT;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ff9a8a'); g.addColorStop(1, '#ffd0a0'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const pk = ease.out(clamp((t - flashT) / 0.3));
    ctx.save();
    if (frozen) { ctx.translate(540, 820); ctx.rotate(-0.06 * pk); ctx.scale(1 - 0.22 * pk, 1 - 0.22 * pk); ctx.translate(-540, -820); ctx.fillStyle = '#fffaf2'; ctx.shadowColor = 'rgba(60,20,40,0.4)'; ctx.shadowBlur = 40 * pk; ctx.fillRect(80 - 40 * pk, 200 - 40 * pk, 920 + 80 * pk, 1130 + 200 * pk); ctx.shadowBlur = 0; }
    ctx.beginPath(); ctx.rect(80, 200, 920, 1130); ctx.clip();
    M.riverside(ctx, frozen ? flashT : t, { hy: 1100 });
    const tt = frozen ? flashT : t;
    K.leo(ctx, { x: 400, y: 1180, s: 2.6, t: tt, yaw: 0.25, tilt: 0.12, exp: { smile: 0.95, squint: 0.4, blush: 0.6, eyeX: -0.1 } });
    K.mia(ctx, { x: 660, y: 1190, s: 2.5, t: tt, yaw: -0.25, tilt: -0.14, wind: 0.6, exp: { smile: 0.95, squint: 0.4, blush: 0.7, eyeX: 0.1, open: 0.25 } });
    ctx.restore();
    if (frozen) { ctx.font = '700 64px Caveat'; ctx.fillStyle = '#7a3a5a'; ctx.textAlign = 'center'; ctx.save(); ctx.translate(540, 820); ctx.rotate(-0.06 * pk); ctx.globalAlpha = pk; ctx.fillText('us ♡', 0, 640 * (1 - 0.22 * pk)); ctx.restore(); }
    K.flash(ctx, C.pulse([flashT], t, 0.1), '#ffffff');
  } else if (seg === 2) {
    // sharing an ice cream
    M.blurred(ctx, (c) => { E.drawStreet(c, { t, tc: t, cam: { z: 500, f: 1100, hy: 900 }, pal: E.PAL.golden, bloom: 1, lightsOn: 0.4 }); }, 7);
    const bite = ease.inOut(inv(0.15, 0.45, st)) * (1 - ease.inOut(inv(0.6, 0.85, st)));
    K.leo(ctx, { x: 320 + bite * 50, y: 1150, s: 2.35, t, yaw: 0.55, tilt: -0.06 * bite, exp: { smile: lerp(0.8, 0.3, bite), open: 0.35 * bite, eyeX: 0.7, blush: 0.5, squint: 0.3 } });
    const MS = 2.3, MX = 760, MY = 1150;
    const arm = K.mia(ctx, { x: MX, y: MY, s: MS, t, yaw: -0.5, wind: 0.5, exp: { smile: 0.9, squint: 0.3, blush: 0.6, eyeX: -0.7, open: 0.2 }, arms: { L: { a1: lerp(-0.55, -0.85, bite), a2: lerp(-1.2, -1.3, bite), hand: false }, R: {} } });
    // cone held in her hand (drawn in her hand's frame), fist wrapped around it
    const w = arm.AL.w0, dir = arm.AL.a1 + arm.AL.a2;
    const wx = MX + w[0] * MS, wy = MY + w[1] * MS;
    const hx = wx + Math.sin(dir) * 34, hy = wy + Math.cos(dir) * 34;
    ctx.save(); ctx.translate(hx, hy - 10); ctx.rotate(-0.25); ctx.scale(0.85, 0.85);
    ctx.fillStyle = '#e0a060'; ctx.beginPath(); ctx.moveTo(-50, -120); ctx.lineTo(50, -120); ctx.lineTo(0, 60); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#8a5030'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.clip(); for (let k = -4; k < 5; k++) { ctx.beginPath(); ctx.moveTo(k * 18 - 30, -130); ctx.lineTo(k * 18 + 40, 60); ctx.moveTo(k * 18 + 30, -130); ctx.lineTo(k * 18 - 40, 60); ctx.stroke(); } ctx.restore();
    const bitten = clamp((st - 0.45) / 0.1);
    for (const [x, y, c] of [[-24, -145, '#ffb0c8'], [24, -148, '#fff0d8'], [0, -182, '#ffb0c8']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 40, 0, 6.283); ctx.fill(); ctx.strokeStyle = 'rgba(120,40,70,0.5)'; ctx.lineWidth = 3; ctx.stroke(); }
    if (bitten > 0) { ctx.fillStyle = '#fff0d8'; ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(-38, -190, 26 * bitten, 0, 6.283); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
    if (bitten < 1) { ctx.fillStyle = '#ff5d6a'; ctx.beginPath(); ctx.arc(0, -225, 12, 0, 6.283); ctx.fill(); }
    ctx.restore();
    CH.drawHand(ctx, CH.MIA, wx, wy, dir, 40 * MS, 1, { curl: [0.7, 0.95, 1.0, 1.0, 1.0], spread: 0 });
  } else {
    // watching the sunset together (from behind), her head on his shoulder
    M.riverside(ctx, t, { hy: 1150, sunY: 1000 });
    M.railing(ctx, 1380, t, 0, '#2a1838');
    K.leo(ctx, { x: 430, y: 1260, s: 2.2, t, back: true, yaw: 0, light: { side: 1, col: '#ffc090', rim: 1.3 } });
    K.mia(ctx, { x: 640, y: 1280, s: 2.1, t, back: true, yaw: 0, tilt: -0.3, wind: 0.6, light: { side: -1, col: '#ffc090', rim: 1.3 } });
    FX.lightRays(ctx, 600, 1000, -Math.PI / 2, 2.4, 1400, '#ffe0b0', 0.16, 9, t);
  }
  if (seg > 0) K.flash(ctx, Math.exp(-st / 0.1) * 0.5, '#fff0f4');
  K.flash(ctx, Math.exp(-lt / 0.15) * 0.4, '#fff0f4');
  return { grade: { vig: 0.4, bloom: 0.6, sat: 1.12, tint: ['#ff9a70', 0.15, 'soft-light'] } };
}

// ------------------------------------------------------------ S21 final kiss (silhouette against the sun)
function profile(ctx, x, y, s, facing, hair, t, wind) {
  // dark silhouette head+shoulders in profile facing +x (facing=1) or -x
  ctx.save(); ctx.translate(x, y); ctx.scale(s * facing, s);
  ctx.beginPath();
  const pts = [[-40, -150], [10, -168], [55, -140], [70, -95], [72, -70], [92, -48], [76, -36], [80, -24], [74, -16], [78, -4], [64, 8], [52, 30], [30, 40], [20, 60], [24, 90], [120, 120], [150, 220], [-200, 220], [-170, 120], [-60, 80], [-70, 20], [-85, -60], [-80, -120]];
  spline(ctx, pts, true, 0.35); ctx.fill();
  if (hair === 'mia') {
    ctx.beginPath(); const hp = [[-30, -175], [40, -165], [70, -120]];
    const f = (k) => Math.sin(t * 1.6 + k) * 10 * wind;
    spline(ctx, [[60, -150], [20, -182], [-60, -170], [-100, -110], [-120, -20], [-140 + f(1), 80], [-190 + f(2), 170], [-120 + f(3), 140], [-90, 60], [-70, -30], [-40, -110]], true, 0.4); ctx.fill();
  } else {
    ctx.beginPath(); spline(ctx, [[70, -110], [60, -175], [0, -195], [-60, -180], [-95, -120], [-85, -60], [-60, -130], [10, -150]], true, 0.4); ctx.fill();
  }
  ctx.restore();
}
function s21(ctx, t) {
  const t0 = T(32), lt = t - t0;
  M.riverside(ctx, t, { hy: 1150, sunY: 700 });
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glowDot(ctx, 560, 700, 1000, '#ffb070', 0.55); ctx.restore();
  FX.lightRays(ctx, 560, 700, Math.PI / 2, 6.28, 1600, '#ffe8c0', 0.13, 14, t);
  M.railing(ctx, 1330, t, 0, '#2a1430');
  const lean = ease.out(clamp(lt / 0.28));
  const pull = 1.06 - 0.07 * ease.inOut(lt / 1.82);
  ctx.save(); ctx.translate(540, 1000); ctx.scale(pull, pull); ctx.translate(-540, -1000);
  const backlit = { col: '#ffd890', rim: 1.6 };
  K.leo(ctx, { x: 420, y: 1290, s: 2.8, t, yaw: 0.22, tilt: 0.1, exp: { smile: 0.95, squint: 0.9, blink: 1, blush: 1 }, arms: { L: {}, R: { hidden: true } }, light: Object.assign({ side: 1 }, backlit) });
  K.mia(ctx, { x: 640 + 40 * (1 - lean), y: 1250, s: 2.7, t, yaw: -0.85, tilt: -0.12, nod: 0.05, wind: 1, sway: 0.1 * Math.sin(t * 1.4), exp: { smile: 0.45, blink: 1, blush: 1, open: 0 }, arms: { L: { hidden: true }, R: {} }, light: Object.assign({ side: -1 }, backlit) });
  // warm backlight wash over the couple (they stand against the sun)
  ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,150,90,0.35)'; ctx.fillRect(0, 600, W, 1000); ctx.restore();
  ctx.restore();
  // little heart pops at the kiss + on the two final heartbeats
  const hb = C.pulse(EV.heart, t, 0.2);
  const kissP = ease.outBack(inv(0.15, 0.45, lt), 2);
  ctx.save(); ctx.translate(560, 840 - 60 * kissP); ctx.scale(kissP * (1 + 0.25 * hb), kissP * (1 + 0.25 * hb)); glowDot(ctx, 0, 0, 90, '#ff7eb3', 0.7); CH.heartShape(ctx, 0, 0, 34); ctx.fillStyle = '#ff5d8f'; ctx.fill(); ctx.restore();
  const r = mulberry(171);
  for (let i = 0; i < 14; i++) { const x = r() * W, y = r() * 700, s = 14 + r() * 26; ctx.save(); ctx.globalAlpha = 0.3 + 0.3 * Math.sin(t * 2 + i); ctx.globalCompositeOperation = 'screen'; CH.heartShape(ctx, x, y + Math.sin(t + i) * 10, s); ctx.fillStyle = ['#ffd0e0', '#ffe8b0'][i % 2]; ctx.fill(); ctx.restore(); }
  FX.petals(ctx, 181, 18, t, ['#ffd0e0', '#ffb0c8', '#ffe8a0'], { vy: 50, vx: 40, size: 12 });
  K.flash(ctx, Math.exp(-lt / 0.2) * 0.9, '#fff4e8');
  return { grade: { vig: 0.5, bloom: 0.7, sat: 1.15, tint: ['#ff9a70', 0.2, 'soft-light'] } };
}

module.exports = { s13, s14, s15, s16, s17, s18, s19, s20, s21 };
