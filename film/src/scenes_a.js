// ACT 1: first sight -> brain reward system -> euphoria
'use strict';
const C = require('./core');
const CH = require('./char');
const FX = require('./fx');
const B = require('./bio');
const E = require('./env_city');
const M = require('./env_more');
const K = require('./common');
const { W, H, T, EV, BEAT, clamp, lerp, ease, inv, rgba, mixc, glowDot, smooth } = C;

// ------------------------------------------------------------ slow-motion clock for the opening
const slowF = (t) => (t < 0.95 ? 1 : lerp(1, 0.13, ease.inOut(inv(0.95, 1.45, t))));
function tcOpen(t) { return K.integ(slowF, t); }

// --------------------------------------------------- S1a wide: walking through the crowd, eyes meet
function s1a(ctx, t) {
  const tc = tcOpen(t);
  const sat = lerp(1, 0.32, ease.inOut(inv(0.95, 1.5, t)));
  const cam = { z: -tc * 120, f: 1350, hy: 860, x: lerp(0, 40, ease.inOut(inv(0.6, 1.8, t))) };
  const LeoZ = cam.z + 270, MiaZ = cam.z + 720;
  const look = ease.inOut(inv(0.7, 1.15, t));
  const leoO = { walk: (tc * 1.1) % 1, t: tc, yaw: lerp(0.05, 0.62, look), exp: { smile: lerp(0.15, 0.3, look), eyeX: lerp(0, 0.9, look), pupil: lerp(1, 1.3, look), brow: 0.3 * look, blink: K.blink(t, 2) * (1 - look) }, light: { side: 1, col: '#ffd7a8', rim: 0.8 } };
  const miaO = { walk: (tc * 1.0 + 0.3) % 1, t: tc + 3, yaw: lerp(-0.1, -0.45, look), exp: { smile: lerp(0.25, 0.5, look), eyeX: lerp(0, -0.8, look), pupil: 1.2, blush: 0.3 * look }, wind: 0.6, sway: 0.1 * Math.sin(tc * 2), light: { side: -1, col: '#ffe8c0', rim: 1 } };
  const actors = [{ ch: CH.LEO, X: -20, Z: LeoZ, opt: leoO }, { ch: CH.MIA, X: 200, Z: MiaZ, opt: miaO }];
  const [L1c, L1] = K.layer('L1'), [L2c, L2] = K.layer('L2'), [L3c, L3] = K.layer('L3');
  const st = E.drawStreet(L1, { t, tc, cam, actors, bloom: 0, lightsOn: 0.2, rays: 0.05 });
  for (const p of st.people) {
    if (!p.crowd) continue;
    if (p.z > MiaZ) p.d(L1); else if (p.z > LeoZ) p.d(L2); else p.d(L3);
  }
  K.composite(ctx, L1c, `saturate(${sat}) brightness(${lerp(1, 0.86, 1 - sat)})`);
  // Mia: illuminated, haloed
  const mp = E.proj(st.cam, 200, 160, MiaZ);
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  glowDot(ctx, mp[0], mp[1], 260, '#ffd8a0', 0.25 + 0.5 * look);
  FX.lightRays(ctx, mp[0] + 160, mp[1] - 700, Math.PI * 0.62, 0.35, 900, '#ffe8c0', 0.25 * look, 5, t);
  ctx.restore();
  st.people.find((p) => p.a && p.a.ch === CH.MIA).d(ctx);
  K.composite(ctx, L2c, `saturate(${sat}) brightness(${lerp(1, 0.86, 1 - sat)})`);
  st.people.find((p) => p.a && p.a.ch === CH.LEO).d(ctx);
  K.composite(ctx, L3c, `saturate(${sat}) blur(${lerp(1, 3, 1 - sat)}px)`);
  // eye-contact sparkle line
  if (look > 0.6) {
    const lp = E.proj(st.cam, -20, 160, LeoZ);
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const k = clamp((t - 1.05) / 0.4);
    const g = ctx.createLinearGradient(lp[0], lp[1] - 40, mp[0], mp[1] - 20); g.addColorStop(0, 'rgba(255,180,210,0)'); g.addColorStop(0.5, rgba('#ffd0e4', 0.45 * Math.sin(k * Math.PI))); g.addColorStop(1, 'rgba(255,180,210,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(lp[0] + 20, lp[1] - 60); ctx.lineTo(mp[0], mp[1] - 30); ctx.stroke(); ctx.restore();
  }
  FX.motes(ctx, 3, 40, tc, '#ffe8c0', { size: 3, a: 0.7, vy: -10 });
  // heartbeat pulse vignette
  const hb = K.bump(EV.heart, t, 0.12);
  K.fade(ctx, 0, '#000');
  return { sat: 1, grade: { vig: 0.5 + 0.15 * hb, tint: ['#ff8a70', 0.18 + 0.1 * look, 'soft-light'] } };
}

// --------------------------------------------------- S1b close-up Mia, slow motion eye contact
function s1b(ctx, t) {
  const lt = t - T(1);
  const tc = tcOpen(t);
  M.blurred(ctx, (c) => {
    const cam = { z: -tc * 120 + 200, f: 1100, hy: 900, x: 120 };
    const st = E.drawStreet(c, { t, tc, cam, bloom: 0, lightsOn: 0.3 });
    for (const p of st.people) if (p.crowd) p.d(c);
  }, 7);
  // desaturate background
  const [Lc, L] = K.layer('L1'); L.drawImage(ctx.canvas, 0, 0);
  ctx.save(); ctx.filter = 'saturate(0.3) brightness(0.92)'; ctx.drawImage(Lc, 0, 0); ctx.restore();
  FX.bokeh(ctx, 12, 16, t, ['#ffd890', '#ffb0c8', '#ffe8d0'], { rmin: 30, rmax: 110, a: 0.32, speed: 0.2 });
  const push = 1 + 0.07 * ease.inOut(lt / 0.91);
  ctx.save(); ctx.translate(W / 2, 980); ctx.scale(push, push); ctx.translate(-W / 2, -980);
  // golden back-light
  glowDot(ctx, 700, 560, 700, '#ffd8a0', 0.45);
  const smileK = ease.inOut(inv(0.15, 0.8, lt));
  K.mia(ctx, { x: 560, y: 1230, s: 3.2, t: tc * 1.4 + 5, yaw: -0.12, tilt: 0.04 * smileK, wind: 0.9, sway: 0.08 * Math.sin(tc * 3), breathe: 0.6,
    exp: { smile: lerp(0.2, 0.62, smileK), eyeX: -0.15, eyeY: -0.05, pupil: lerp(1.1, 1.45, smileK), blush: lerp(0.2, 0.55, smileK), brow: 0.25, sparkle: 0.6 * smileK },
    arms: { L: {}, R: {} }, light: { side: 1, col: '#ffe0b0', rim: 1.0 } });
  ctx.restore();
  FX.petals(ctx, 6, 9, tc * 0.6, ['#ffb0c8', '#ffd0e0', '#fff0f4'], { size: 13, vy: 40, vx: 30, a: 0.85 });
  // blurred foreground passer-by
  const pk = inv(0.05, 0.85, lt);
  if (pk > 0 && pk < 1) {
    const [Fc, F] = K.layer('L3');
    CH.drawCharacter(F, E.CROWD[3].ch, { x: lerp(-420, -120, pk), y: 1250, s: 3.6, t, back: true, yaw: 0.3 });
    K.composite(ctx, Fc, 'blur(22px) saturate(0.3) brightness(0.6)', 0.9);
  }
  const hb = K.bump(EV.heart, t, 0.12);
  return { grade: { vig: 0.55 + 0.12 * hb, bloom: 0.45, tint: ['#ff9a70', 0.2, 'soft-light'] } };
}

// --------------------------------------------------- S1c ECU Leo -> dive into the eye
function eyeZoomFace(ctx, t, zoom, pupil, opt = {}) {
  // Leo head centred on the screen-right eye. zoom = scale of head
  const yaw = 0.12;
  const P = CH.makeProj(yaw, 0);
  const ep = P(17, 4, 33); // screen-right eye in head space
  const hs = 1.2; // head scale inside drawCharacter
  const headY = -64 * hs + 6;
  const ex = 540 + (opt.ex || 0), ey = opt.ey ?? 900;
  const s = zoom;
  // neck origin such that eye lands at (ex, ey)
  const x = ex - (ep[0] * hs) * s, y = ey - (headY + ep[1] * hs) * s;
  K.leo(ctx, { x, y, s, t: opt.t || t, yaw, exp: Object.assign({ smile: 0.35, pupil, eyeX: -0.1, brow: 0.35, blush: 0.4, sparkle: 0.5 }, opt.exp || {}), light: { side: -1, col: '#ffd7a8', rim: 0.9 }, arms: { L: {}, R: {} }, breathe: 0.3 });
  return { ex, ey, s };
}
function s1c(ctx, t) {
  const lt = t - T(1, 8); // 2.727
  const tc = tcOpen(t);
  M.blurred(ctx, (c) => { const st = E.drawStreet(c, { t, tc, cam: { z: -tc * 120 - 300, f: 1000, hy: 800, x: -150 }, bloom: 0 }); for (const p of st.people) if (p.crowd) p.d(c); }, 8);
  const [Lc, L] = K.layer('L1'); L.drawImage(ctx.canvas, 0, 0); ctx.save(); ctx.filter = 'saturate(0.25) brightness(0.8)'; ctx.drawImage(Lc, 0, 0); ctx.restore();
  const z = 3.0 * Math.exp(Math.log(95 / 3.0) * ease.in(inv(0.18, 0.86, lt)));
  const dil = lerp(1.0, 1.65, ease.outExpo(inv(0, 0.3, lt)));
  eyeZoomFace(ctx, t, z, dil, { t: tc + 2, ey: lerp(820, 960, ease.inOut(inv(0, 0.6, lt))) });
  // heartbeat flush
  const hb = K.bump(EV.heart, t, 0.1) + K.bump(EV.heart.map((x) => x + 0.17), t, 0.1) * 0.6;
  ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rgba('#ff3d6e', 0.35 * hb); ctx.fillRect(0, 0, W, H); ctx.restore();
  // inside the pupil: sparks appear
  const inside = inv(0.62, 0.9, lt);
  if (inside > 0) { K.fade(ctx, ease.in(inside) * 0.95, '#07040f'); ctx.save(); ctx.globalAlpha = inside; B.neuronField(ctx, t, lt * 0.8, ['#c9a2ff', '#ff7eb3', '#ffc861'], 18, 8, lt * 2); ctx.restore(); }
  return { grade: { vig: 0.5 + 0.2 * hb, bloom: 0.4, tint: ['#ff9a70', 0.15, 'soft-light'] } };
}

// --------------------------------------------------- S2 brain reward system
function s2(ctx, t) {
  const t0 = T(2), lt = t - t0;
  const bg = ctx.createRadialGradient(W / 2, 820, 50, W / 2, 900, 1300); bg.addColorStop(0, '#2a1450'); bg.addColorStop(1, '#07040f');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const fire = K.bump(EV.kick, t, 0.2);
  // fly-through
  const fly = 1 - ease.inOut(inv(0.25, 0.75, lt));
  if (fly > 0) { ctx.save(); ctx.globalAlpha = Math.max(0.25, fly); B.neuronField(ctx, t, 0.6 + lt * (0.9 * fly + 0.08), ['#c9a2ff', '#ff7eb3', '#ffc861', '#7fe3ff'], 26, 8, lt * 2); ctx.restore(); }
  else B.neuronField(ctx, t, 0.6 + lt * 0.08, ['#6a4aa8', '#a04a8a'], 16, 9, 0);
  FX.bokeh(ctx, 33, 18, t, ['#c9a2ff', '#ff7eb3'], { rmin: 20, rmax: 90, a: 0.25 });
  // brain
  const appear = ease.out(inv(0.2, 0.85, lt));
  const exitK = ease.in(inv(2.32, 2.72, lt));
  if (appear > 0) {
    const sc = lerp(2.6, 0.98, appear) * lerp(1, 0.02, exitK);
    const bx = 540 + Math.sin(t * 0.7) * 6, by = 800 + Math.cos(t * 0.6) * 6;
    const onMel = EV.melody.filter((m) => m > t0 + 0.45 && m < t0 + 2.6);
    const pulses = onMel.map((m) => (t - m) / 0.5);
    const arrive = onMel.reduce((s, m) => s + (t > m + 0.45 ? Math.exp(-(t - m - 0.45) / 0.25) : 0), 0);
    const pfcPul = onMel.filter((_, i) => i % 2 === 0).map((m) => (t - m - 0.1) / 0.6);
    ctx.save(); ctx.globalAlpha = appear;
    B.brain(ctx, bx, by, sc, {
      t, glow: { vta: clamp(0.45 + 0.55 * fire) * inv(0.6, 0.9, lt), nacc: clamp(0.25 + arrive * 0.7) * inv(0.9, 1.1, lt), pfc: clamp(0.15 + 0.4 * arrive) * inv(1.4, 1.7, lt) },
      colors: { vta: '#ffc861', nacc: '#ff7eb3', pfc: '#c9a2ff' },
      paths: [{ from: 'vta', to: 'nacc', vis: inv(0.75, 1.05, lt), pulses, col: '#ffc861' }, { from: 'vta', to: 'pfc', c1: [20, -20], c2: [240, -200], vis: inv(1.3, 1.6, lt), pulses: pfcPul, col: '#ffad7a' }],
    });
    ctx.restore();
    if (exitK < 0.2) {
      const vp = B.brainPt(bx, by, sc, 'vta'), np = B.brainPt(bx, by, sc, 'nacc'), pp = B.brainPt(bx, by, sc, 'pfc');
      FX.label(ctx, 'VTA', 300, 1290, vp[0], vp[1], t, t0 + 0.8, '#ffc861', { sub: 'releases dopamine' });
      FX.label(ctx, 'Nucleus accumbens', 600, 1160, np[0], np[1], t, t0 + 1.15, '#ff7eb3', { sub: 'reward & wanting' });
      FX.label(ctx, 'Prefrontal cortex', 520, 370, pp[0], pp[1], t, t0 + 1.6, '#c9a2ff', { sub: 'focus & motivation' });
      // dopamine molecules drifting
      const mk = inv(1.0, 1.4, lt);
      for (let i = 0; i < 6; i++) B.molecule(ctx, 160 + i * 160 + Math.sin(t + i) * 20, 300 + (i % 2) * 120 + Math.cos(t * 1.3 + i) * 20, 0.8, t + i, '#ffc861', 'dopa', mk * 0.7);
    }
  }
  K.flash(ctx, Math.exp(-lt / 0.18) * 0.9);
  // exit: zoom out of Leo's eye
  if (exitK > 0) {
    const ok = ease.out(inv(2.38, 2.73, lt));
    if (ok > 0) {
      ctx.save(); ctx.globalAlpha = clamp(ok * 3);
      M.blurred(ctx, (c) => { const st = E.drawStreet(c, { t, tc: t, cam: { z: 0, f: 1100, hy: 900 }, bloom: 0.4, rays: 0.1 }); for (const p of st.people) if (p.crowd) p.d(c); }, 7);
      ctx.restore();
      const z = 95 * Math.exp(Math.log(3.1 / 95) * ok);
      eyeZoomFace(ctx, t, z, 1.5, { ey: 900, exp: { smile: lerp(0.3, 0.8, ok), squint: 0.2 * ok, blush: 0.5 } });
    }
  }
  return { grade: { vig: 0.55, bloom: 0.6 + 0.2 * fire, sat: 1.1 } };
}

// --------------------------------------------------- S3 euphoria: the world blooms, he can't stop looking
function s3(ctx, t) {
  const t0 = T(3, 8), lt = t - t0, D = T(5) - t0;
  const kicks = EV.kick.filter((k) => k >= t0 - 0.01 && k <= t).length;
  const bloom = clamp(0.15 + kicks * 0.09) + 0.1 * K.bump(EV.kick, t, 0.15);
  const cam = { z: 200 + lt * 40, f: 1200, hy: 990, x: -40 + lt * 12 };
  // Mia crosses background right -> left and glances back
  const mx = lerp(330, -260, ease.inOut(lt / D));
  const glance = ease.inOut(inv(1.0, 1.5, lt)) * (1 - ease.inOut(inv(2.2, 2.6, lt)));
  const miaO = { walk: (t * 1.1) % 1, t, yaw: lerp(-0.6, 0.3, glance), back: glance < 0.25, exp: { smile: 0.75, eyeX: 0.6, blush: 0.5 }, wind: 0.8, light: { side: 1, col: '#ffe8c0', rim: 1 } };
  const st = E.drawStreet(ctx, { t, tc: t, cam, actors: [{ ch: CH.MIA, X: mx, Z: cam.z + 1050, opt: miaO }], bloom, lightsOn: 0.4, rays: 0.12 + 0.08 * bloom });
  for (const p of st.people) p.d(ctx);
  FX.petals(ctx, 21, 16, t, ['#ff9ab8', '#ffd0e0', '#ffe8a0', '#ffffff'], { size: 14, vy: 70, vx: -40 });
  FX.motes(ctx, 7, 50, t, '#ffe8c0', { size: 3.5, a: 0.8 });
  // Leo foreground: head follows her
  const mp = E.proj(st.cam, mx, 150, cam.z + 1050);
  const follow = clamp((mp[0] - 330) / 600, -0.6, 0.9);
  const nod = 0.025 * K.bump(EV.kick, t, 0.18);
  glowDot(ctx, 330, 1000, 520, '#ffd0a0', 0.25);
  K.leo(ctx, { x: 330, y: 1330, s: 2.25, t, yaw: lerp(-0.05, 0.75, (follow + 0.6) / 1.5), tilt: 0.06 + nod, breathe: 1,
    exp: { smile: 0.72, squint: 0.15, eyeX: follow * 0.9, eyeY: -0.1, pupil: 1.4, blush: 0.55, brow: 0.35, sparkle: 0.8, blink: K.blink(t, 5) },
    arms: { L: {}, R: {} }, light: { side: 1, col: '#ffe0b0', rim: 1 } });
  // tiny hearts rising on melody notes
  for (const m of EV.melody) { const d = t - m; if (d > 0 && d < 1.2 && m > t0) { const k = d / 1.2; ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI) * 0.9; CH.heartShape(ctx, 420 + Math.sin(m * 9) * 70, 860 - k * 260, 10 + 6 * Math.sin(m * 5)); ctx.fillStyle = '#ff7eb3'; ctx.fill(); ctx.restore(); } }
  return { grade: { sat: 1.18, bloom: 0.5, vig: 0.4, tint: ['#ff7eb3', 0.12, 'soft-light'] } };
}

module.exports = { s1a, s1b, s1c, s2, s3, eyeZoomFace };
