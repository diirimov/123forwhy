// body: the V2 character renderer. Same pose/rig API as person.drawPerson (R.solve joints), new drawing:
// organic tapered limbs (thigh/calf mass, knees, elbows), Tudor costume cut (puffed + slashed doublet sleeves,
// shirt frills, pleated bases, gowns with fur lapels, women's bodice + partlet + long swinging skirts), real hands
// (the close-up hand engine, scaled), heads from the portrait engine (front / 3-4 / profile / back) with blinks and
// saccades, and acting channels: P.tremble (0..1), P.breath (breaths per second), P.buckle (knees give way).
'use strict';
const C = require('./core');
const R = require('./rig');
const K = require('./ink');
const PT = require('./portrait');
const HD = require('./head');
const { clamp, lerp, TAU, noise, hash } = C;
const { INK } = K;
const soft = PT.soft;

const HANDS = {
  relaxed: [[.22, .28, .32, .38, .44], .08], mitten: [[.22, .28, .32, .38, .44], .08], open: [[0, .02, 0, .04, .06], .45],
  point: [[.7, 0, .88, .92, .92], .05], fist: [[.9, .95, .95, .95, .95], 0], grip: [[.6, .75, .8, .82, .85], .02], claw: [[.35, .55, .55, .6, .62], .3],
};

// ---------------------------------------------------------------- acting channels applied to the pose before solving
function act(P, t, seed) {
  const tr = P.tremble || 0, br = P.breath || 0, bk = P.buckle || 0;
  if (!tr && !br && !bk) return P;
  const Q = JSON.parse(JSON.stringify(P)); if (P.prop) Q.prop = P.prop;
  const n = (k, f = 38) => noise(t * f + seed * 13.1 + k * 7.3);
  if (tr) {
    Q.sway = (Q.sway || 0) + n(1) * 7 * tr; Q.bob = (Q.bob || 0) + n(2, 30) * 4 * tr;
    Q.head = { ...(Q.head || {}), roll: (Q.head?.roll || 0) + n(3) * .07 * tr, yaw: (Q.head?.yaw || 0) + n(4) * .05 * tr };
    Q.side = (Q.side || 0) + n(5) * .04 * tr;
    for (const s of ['l', 'r']) { const A = Q.arms?.[s]; if (A) { if (A.hand) A.hand = [A.hand[0] + n(6 + (s === 'l' ? 1 : 2)) * 7 * tr, A.hand[1] + n(9) * 6 * tr, A.hand[2] + n(10) * 5 * tr]; else { A.swing = (A.swing || 0) + n(11 + (s === 'l' ? 1 : 0)) * .12 * tr; A.elbow = (A.elbow ?? .25) + n(13) * .15 * tr; } } }
  }
  if (br) { const b = Math.sin(TAU * br * t + seed); Q.bob = (Q.bob || 0) + b * 2.5; Q.lean = (Q.lean || 0) - b * .025; Q.shrug = (Q.shrug || 0) + Math.max(0, b) * 5; }
  if (bk) { Q.bob = (Q.bob || 0) - 55 * bk; Q.knees = { l: (Q.knees?.l || 0) + .8 * bk, r: (Q.knees?.r || 0) + .8 * bk }; Q.lean = (Q.lean || 0) + .18 * bk; }
  return Q;
}

// ---------------------------------------------------------------- outline helpers
function limbOutline(P, W) {
  // P: screen points along the limb, W: half widths; returns a closed outline
  const L = [], Rr = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    L.push([P[i][0] + nx * W[i], P[i][1] + ny * W[i]]); Rr.push([P[i][0] - nx * W[i], P[i][1] - ny * W[i]]);
  }
  // round caps
  const e0 = P[0], e1 = P[P.length - 1];
  const capA = Rr[0], capB = L[0];
  return [...L, ...Rr.reverse()];
}
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------------------------------------------------------------- main
function drawPerson(g, ch, P0, o = {}) {
  const t = o.t || 0;
  const P = act(P0, t, ch.seed || 1);
  const B = ch.B, s = (o.s ?? 1) * ch.k;
  const J = R.solve(B, P);
  const JA = o.lagA ? R.solve(B, act(o.lagA, t - .07, ch.seed || 1)) : J, JB = o.lagB ? R.solve(B, act(o.lagB, t - .16, ch.seed || 1)) : JA;
  const pr = p => R.proj(J, p, 1);
  const lw = (o.lw ?? 4.4) / s;
  const sil = o.sil || null;
  const F = c => sil || c;
  g.save(); g.translate(o.x || 0, o.y || 0); g.scale(s, s);
  if (o.alpha != null) g.globalAlpha *= o.alpha;
  const yaw = J.yaw, cy = Math.cos(yaw), sy = Math.sin(yaw);
  if (o.shadow !== false && !sil) { g.save(); g.globalAlpha *= o.shadowA ?? .24; g.fillStyle = '#1b0f08'; g.beginPath(); g.ellipse(pr(J.pel)[0], 0, 70 * (B.hipW / 21), 13, 0, 0, TAU); g.fill(); g.restore(); }
  const items = [];
  const Z = p => pr(p)[2];
  const tz = Z(J.chest);
  const dress = ch.outfit === 'dress' || ch.outfit === 'robe' || ch.outfit === 'coat';
  if (ch.cape) items.push({ z: cy < -.05 ? tz + 25 : -999, d: () => gown(g, ch, J, JA, JB, o, lw, pr, F, 'back') });
  for (const sd of ['l', 'r']) { const z = (Z(J['knee' + sd]) + Z(J['ankle' + sd])) / 2; items.push({ z: dress ? -1000 + z : z - 30, d: () => leg(g, ch, J, sd, lw, pr, F) }); }
  items.push({ z: tz, d: () => torso(g, ch, J, JA, JB, lw, pr, F, o, P) });
  if (ch.cape) items.push({ z: tz + 1, d: () => gown(g, ch, J, JA, JB, o, lw, pr, F, 'front') });
  if (!o.noArms) for (const sd of ['l', 'r']) { const zz = (Z(J['el' + sd]) + Z(J['wr' + sd])) / 2; const front = zz > tz - 2; items.push({ z: front ? zz + 40 : zz - 40, d: () => arm(g, ch, J, sd, lw, pr, F, P, o) }); }
  items.push({ z: tz + 30, d: () => headAndNeck(g, ch, J, JA, P, lw, pr, F, o) });
  if (P.prop) items.push({ z: P.prop.z ?? (Math.cos(yaw + J.head.yaw * .5) < -.15 ? tz - 60 : tz + 60), d: () => P.prop.draw(g, J, pr, lw) });
  items.sort((a, b) => a.z - b.z);
  for (const it of items) it.d();
  g.restore();
  return J;
}

// ---------------------------------------------------------------- legs: hose with thigh / calf mass, knee, broad-toed Tudor shoes
function leg(g, ch, J, sd, lw, pr, F) {
  const B = ch.B, k = B.slim * B.hipW / 21;
  const Hh = pr(J['hip' + sd]), Kk = pr(J['knee' + sd]), A = pr(J['ankle' + sd]), T = pr(J['toe' + sd]);
  const pts = [Hh, lerp2(Hh, Kk, .45), Kk, lerp2(Kk, A, .3), lerp2(Kk, A, .72), A].map(p => [p[0], p[1]]);
  const W = [16 * k + 2, 14 * k + 1.5, 9.5 * k + 1, 10.8 * k + 1, 7.4 * k + 1, 6.4 * k + 1];
  const col = (ch.legs2 && sd === 'r') ? ch.legs2 : ch.legs;
  K.shape(g, limbOutline(pts, W), { fill: F(col), lw, tension: .45, inner: ch.sil || F('') ? null : g2 => {
    soft(g2, Kk[0] + 6, Kk[1] - 4, 10, 8, '#ffffff', .18); soft(g2, (Hh[0] + A[0]) / 2 + 9, (Hh[1] + A[1]) / 2, 12, 120, '#1a0a05', .35);
  } });
  if (!F('') && ch.outfit !== 'dress') { const gb = lerp2(Kk, A, .12); K.line(g, [[gb[0] - 9 * k, gb[1] - 1], [gb[0] + 9 * k, gb[1] + 2]], lw * 1.6, K.shade(col, -.35), .9, false); }
  if (ch.legStyle === 'puttee' && !F('')) {   // khaki puttees wound from below the knee to the ankle
    const p0 = lerp2(Kk, A, .18), pts2 = [p0, lerp2(Kk, A, .45), lerp2(Kk, A, .75), A].map(p => [p[0], p[1]]);
    K.shape(g, limbOutline(pts2, [11.5 * k + 1, 11 * k + 1, 8.6 * k + 1, 7.4 * k + 1]), { fill: ch.putCol || '#6a5a3a', lw, tension: .45, inner: g2 => {
      g2.strokeStyle = K.rgba(INK, .35); g2.lineWidth = lw * .45;
      for (let i = 1; i < 9; i++) { const a = lerp2(p0, A, i / 9), b2 = lerp2(p0, A, (i - .6) / 9); g2.beginPath(); g2.moveTo(a[0] - 14 * k, a[1]); g2.lineTo(b2[0] + 14 * k, b2[1]); g2.stroke(); }
      soft(g2, (p0[0] + A[0]) / 2 + 7, (p0[1] + A[1]) / 2, 8, 60, '#1a0a05', .3); } });
  } else if (ch.legStyle === 'jackboot' && !F('')) {   // tall black marching boots up to the calf
    const p0 = lerp2(Kk, A, .14), pts2 = [p0, lerp2(Kk, A, .4), lerp2(Kk, A, .75), A].map(p => [p[0], p[1]]);
    K.shape(g, limbOutline(pts2, [12.8 * k + 1, 12 * k + 1, 9.6 * k + 1, 8.6 * k + 1]), { fill: ch.shoe, lw, tension: .45, inner: g2 => {
      soft(g2, (p0[0] + A[0]) / 2 - 5, (p0[1] + A[1]) / 2, 4, 50, '#ffffff', .22); soft(g2, (p0[0] + A[0]) / 2 + 8, (p0[1] + A[1]) / 2, 7, 60, '#000000', .3);
      K.line(g2, [[A[0] - 12 * k, A[1] - 4], [A[0] + 12 * k, A[1] - 2]], lw * .5, '#000000', .4, false); } });
  }
  // shoe: heel at the ankle, broad rounded toe
  const dx = T[0] - A[0], dy = T[1] - A[1], L = Math.hypot(dx, dy);
  const flat = L < 9;
  if (flat) K.ellipse(g, A[0], A[1] + 3, 12 * k + 2, 9, { fill: F(ch.shoe), lw });
  else {
    const ux = dx / L, uy = dy / L, nx = -uy, ny = ux, toeW = 10.5 * (ch.outfit === 'dress' ? .75 : 1);
    const p = (a, b) => [A[0] + ux * a + nx * b, A[1] + uy * a + ny * b];
    K.shape(g, [p(-9, -6), p(4, -9), p(L * 1.05, -toeW * .8), p(L * 1.28, 0), p(L * 1.05, toeW * .8), p(4, 8), p(-9, 7)], { fill: F(ch.shoe), lw, tension: .45 });
  }
}

// ---------------------------------------------------------------- torso: doublet / bodice + bases / skirt with follow-through
function section(J, h, a, b) { const c = R.proj(J, R.add(J.pel, J.chestFrame.bend(R.v(0, h, 0)))); const e = Math.sqrt((a * Math.cos(J.yaw)) ** 2 + (b * Math.sin(J.yaw)) ** 2); return [c, e]; }
function torso(g, ch, J, JA, JB, lw, pr, F, o, P) {
  const B = ch.B, w = B.shW, cy = Math.cos(J.yaw), sy = Math.sin(J.yaw);
  const woman = ch.outfit === 'dress', robe = ch.outfit === 'robe', coat = ch.outfit === 'coat';
  const shrug = P.shrug || 0;
  // ---- skirt (bases / gown / dress) with follow-through
  const hemH = ch.hem ?? (woman ? 14 : robe ? 12 : coat ? 98 : B.hip * .5);
  const wst = section(J, B.waist * .55, B.hipW * 1.3 + 5, B.hipW * 1.05);
  const legC = [(J.kneel[0] + J.kneer[0] + J.anklel[0] + J.ankler[0]) / 4, (J.kneel[2] + J.kneer[2] + J.anklel[2] + J.ankler[2]) / 4];
  const lagX = (J.pel[0] - JB.pel[0]) * 1.7, lagZ = (J.pel[2] - JB.pel[2]) * 1.7, lagY = (J.pel[1] - JA.pel[1]);
  const hemC = R.proj(J, R.v(lerp(J.pel[0], legC[0], .55) - lagX, hemH - lagY * .4, lerp(J.pel[2], legC[1], .45) - lagZ));
  const spread = Math.abs(J.anklel[0] - J.ankler[0]) / (B.hipW * 2 + 10);
  const flare = (woman ? 2.05 : robe ? 1.55 : coat ? 1.16 : 1.45) * (1 + (P.flare || 0));
  const ha = (B.hipW * 1.5 + 6) * flare * (.9 + .25 * clamp(spread - 1, 0, 1.5)), hb = B.hipW * 1.1 * flare;
  const he = Math.sqrt((ha * cy) ** 2 + (hb * sy) ** 2);
  const n = woman ? 9 : coat ? 4 : 7; const hem = [];
  const sw = noise((o.t || 0) * .9 + ch.seed) * 3;
  for (let i = 0; i <= n; i++) { const u = i / n; const x = lerp(hemC[0] + he, hemC[0] - he, u); hem.push([x, hemC[1] + Math.sin(u * Math.PI * n) * (woman ? 5 : 3) + Math.sin(u * Math.PI) * 6 + sw * Math.sin(u * 6 + (o.t || 0) * 2)]); }
  const sk = [[wst[0][0] - wst[1], wst[0][1]], [wst[0][0] + wst[1], wst[0][1]], ...hem];
  const skirtCol = ch.skirt;
  K.shape(g, sk, { fill: F(skirtCol), lw, tension: .35, inner: F('') ? null : g2 => {
    g2.strokeStyle = K.rgba(INK, .28); g2.lineWidth = lw * .5;
    for (let i = 1; i < n; i++) { const hx = hem[i][0], hy = hem[i][1], wx = lerp(wst[0][0] + wst[1], wst[0][0] - wst[1], i / n); g2.beginPath(); g2.moveTo(wx, wst[0][1] + 6); g2.quadraticCurveTo(lerp(wx, hx, .5) + sw, (wst[0][1] + hy) / 2, lerp(wx, hx, .95), hy - 3); g2.stroke(); }
    // fold shading: alternate light / dark panels + shadow side
    for (let i = 0; i < n; i += 2) { const x0 = lerp(wst[0][0] + wst[1], wst[0][0] - wst[1], i / n); soft(g2, lerp(x0, hem[i][0], .6), lerp(wst[0][1], hem[i][1], .6), 10, 90, '#1a0a05', .22); }
    soft(g2, hemC[0] + (sy > 0 ? -he : he) * .7, (wst[0][1] + hemC[1]) / 2, he * .6, (hemC[1] - wst[0][1]), '#1a0a05', .28);
  } });
  if (ch.apron && cy > -.1) { const ax = wst[0][0] + sy * wst[1] * .2, aw = wst[1] * .72 * Math.abs(cy) + 4; K.shape(g, [[ax - aw, wst[0][1] + 2], [ax + aw, wst[0][1] + 2], [ax + aw * 1.12, hemC[1] - 14], [ax - aw * 1.12, hemC[1] - 14]], { fill: F(ch.apron), lw, tension: .2, inner: F('') ? null : g2 => soft(g2, ax + aw * .5, (wst[0][1] + hemC[1]) / 2, aw * .5, 80, '#1a0a05', .15) }); }
  // ---- upper body
  const secs = woman
    ? [[-6, B.hipW * 1.25 + 3, B.hipW * .95], [B.waist, B.hipW * 1.02 + 2, B.hipW * .85], [B.chest * .82, w * .82, w * .6], [B.shY - 14 - shrug, w * .96, w * .6], [B.shY + 2 - shrug * .5, w * .74, w * .48]]
    : [[-8, B.hipW * 1.4 + 4, B.hipW * 1.05], [B.waist, B.hipW * 1.18 + 3, B.hipW * .95], [B.chest * .8, w * .86, w * .6], [B.shY - 16 - shrug, w * 1.02, w * .62], [B.shY + 2 - shrug * .5, w * .76, w * .5]];
  const S = secs.map(([h, a, b]) => section(J, h, a, b));
  const top = pr(J.neck);
  const TL = S.map(([c, e]) => [c[0] - e, c[1]]), TR = S.map(([c, e]) => [c[0] + e, c[1]]);
  const torsoPts = [...TL, [top[0] - w * .3 * Math.abs(cy) - 6, top[1] + 10], [top[0] + w * .3 * Math.abs(cy) + 6, top[1] + 10], ...TR.reverse()];
  const bod = ch.bodice || ch.top;
  const ch0 = pr(J.chest), wsp = pr(J.waist);
  K.shape(g, torsoPts, { fill: F(bod), lw, tension: .42, inner: F('') ? null : g2 => {
    const cx0 = top[0] + sy * w * .42;
    if (woman && cy > .1) {
      // square neckline with a white partlet, laced stomacher
      const nw = w * .55 * cy;
      g2.fillStyle = '#f3ece0'; g2.beginPath(); g2.moveTo(cx0 - nw, top[1] + 8); g2.lineTo(cx0 + nw, top[1] + 8); g2.lineTo(cx0 + nw, top[1] + 34); g2.lineTo(cx0 - nw, top[1] + 34); g2.fill();
      g2.strokeStyle = '#c99a3e'; g2.lineWidth = lw * .9; g2.strokeRect(cx0 - nw, top[1] + 8, nw * 2, 26);
      if (ch.lacing) { g2.strokeStyle = K.rgba('#e9dcc0', .8); g2.lineWidth = lw * .45; g2.beginPath(); for (let i = 0; i < 4; i++) { const y0 = lerp(top[1] + 44, wsp[1], i / 4); g2.moveTo(cx0 - 6, y0); g2.lineTo(cx0 + 6, y0 + 6); g2.lineTo(cx0 - 6, y0 + 12); } g2.stroke(); }
    } else if (coat && cy > .05) {
      // greatcoat front: British single-breasted brass buttons; German double-breasted grey buttons
      const dx = (wsp[0] - top[0]);
      g2.strokeStyle = K.rgba(INK, .5); g2.lineWidth = lw * .6; g2.beginPath(); g2.moveTo(cx0 + (ch.side === 'germ' ? -4 : 0), top[1] + 14); g2.lineTo(cx0 + dx + (ch.side === 'germ' ? 6 : 0), wsp[1] + 60); g2.stroke();
      const rows = ch.side === 'germ' ? [-11 * cy, 11 * cy] : [3];
      for (const ox of rows) for (let i = 0; i < 5; i++) K.ellipse(g2, cx0 + ox + dx * (i / 4.6), lerp(top[1] + 26, wsp[1] + 10, i / 4.6), 2.7, 2.7, { fill: ch.side === 'germ' ? '#c2c0b2' : '#d6ae4e', lw: lw * .3 });
      soft(g2, cx0 - w * .4, ch0[1] + 30, w * .25, 40, '#fff3dc', .08);
    } else if (!woman && cy > .05) {
      // doublet front: centre opening + buttons, a little shirt frill at the neck
      const dx = (wsp[0] - top[0]);
      g2.strokeStyle = K.rgba(INK, .55); g2.lineWidth = lw * .6; g2.beginPath(); g2.moveTo(cx0, top[1] + 12); g2.lineTo(cx0 + dx, wsp[1] + 8); g2.stroke();
      for (let i = 0; i < 5; i++) K.ellipse(g2, cx0 + dx * (i / 4.6) + 4, lerp(top[1] + 24, wsp[1], i / 4.6), 2.6, 2.6, { fill: '#e2c070', lw: lw * .3 });
      if (ch.bodice && ch.bodice !== ch.top) { g2.fillStyle = K.rgba(ch.top, .9); for (let i = 0; i < 4; i++) g2.fillRect(cx0 - w * .55 * cy + i * w * .3 * cy, ch0[1] - 30, w * .1, 60); }
    }
    // form shading: soft shadow on the far side + under the chest
    const shx = ch0[0] + (sy > 0 ? -1 : 1) * w * .55 * Math.abs(cy);
    soft(g2, shx, ch0[1] + 10, w * .45, 90, '#1a0a05', .28);
    soft(g2, ch0[0] - (sy > 0 ? -1 : 1) * w * .2, ch0[1] - 20, w * .3, 40, '#fff6e0', .14);
  } });
  // greatcoat: turn-down collar, half-belt / waist belt
  if (coat && !F('')) {
    const cc = ch.collarCol || K.shade(bod, -.12);
    if (cy > -.3) for (const sg of [-1, 1]) K.shape(g, [[top[0] + sg * 4, top[1] + 4], [top[0] + sg * w * .62 * Math.max(.3, Math.abs(cy)), top[1] + 12], [top[0] + sg * w * .5 * Math.max(.3, Math.abs(cy)), top[1] + 26], [top[0] + sg * 6, top[1] + 22]], { fill: F(cc), lw: lw * .8, tension: .3 });
    else K.shape(g, [[top[0] - w * .55, top[1] + 4], [top[0] + w * .55, top[1] + 4], [top[0] + w * .5, top[1] + 22], [top[0] - w * .5, top[1] + 22]], { fill: F(cc), lw: lw * .8, tension: .3 });
    if (ch.scarf) { K.shape(g, [[top[0] - w * .42, top[1] + 2], [top[0] + w * .42, top[1] + 2], [top[0] + w * .4, top[1] + 16], [top[0] - w * .4, top[1] + 16]], { fill: ch.scarf, lw: lw * .8, tension: .4 });
      if (cy > -.2) { const sx = top[0] + w * .18 * cy + sy * 8, swg = (J.pel[0] - JA.pel[0]) * 1.4; K.shape(g, [[sx - 6, top[1] + 12], [sx + 7, top[1] + 12], [sx + 9 - swg, top[1] + 62], [sx - 5 - swg, top[1] + 64]], { fill: K.shade(ch.scarf, -.15), lw: lw * .7, tension: .3, inner: g2 => { if (ch.scarfStripe) { g2.fillStyle = ch.scarfStripe; g2.fillRect(sx - 12 - swg, top[1] + 48, 26, 5); } } }); } }
  }
  // shirt frill at the neck (men)
  if (!woman && !coat && !F('') && cy > -.2) { for (let i = -3; i <= 3; i++) K.ellipse(g, top[0] + i * 4.6 * Math.abs(cy) + sy * 6, top[1] + 9 - Math.abs(i) * .4, 4, 3, { fill: '#f1e8d6', lw: lw * .4 }); }
  // belt + pouch
  if (ch.belt && !F('')) {
    const bl = section(J, B.waist * .5, B.hipW * 1.2 + 3, B.hipW);
    K.line(g, [[bl[0][0] - bl[1], bl[0][1]], [bl[0][0], bl[0][1] + 3], [bl[0][0] + bl[1], bl[0][1]]], lw * 1.6, F(ch.belt), 1, true);
    if (ch.pouch && cy > -.2) { const px = bl[0][0] + sy * bl[1] * .5 - cy * bl[1] * .45 * (ch.seed % 2 ? 1 : -1), py = bl[0][1] + 4, swg = (J.pel[0] - JA.pel[0]) * .8; K.shape(g, [[px - 6, py], [px + 6, py], [px + 9 - swg, py + 16], [px - swg, py + 25], [px - 9 - swg, py + 16]], { fill: F('#7a5233'), lw: lw * .8, tension: .6 }); }
  }
  if (ch.chain && !F('') && cy > 0) { const c0 = pr(J.neck), c1 = pr(J.chest); g.save(); g.strokeStyle = '#e2b34a'; g.lineWidth = lw * 1.3; g.setLineDash([lw * 1.2, lw * .6]); g.beginPath(); g.moveTo(c0[0] - w * .55 * cy, c0[1] + 12); g.quadraticCurveTo(c1[0], c1[1] + 14, c0[0] + w * .55 * cy, c0[1] + 12); g.stroke(); g.restore(); K.ellipse(g, c1[0], c1[1] + 14, 7, 8, { fill: '#e2b34a', lw: lw * .6 }); }
}

// ---------------------------------------------------------------- open gowns (physicians, the King, the rich): back panel + fur-faced fronts
function gown(g, ch, J, JA, JB, o, lw, pr, F, layer) {
  const B = ch.B, cy = Math.cos(J.yaw), sy = Math.sin(J.yaw);
  const shL = pr(J.shl), shR = pr(J.shr), nk = pr(J.neck);
  const vel = R.proj(J, R.v(J.pel[0] - JB.pel[0], 0, J.pel[2] - JB.pel[2]));
  const t = o.t || 0, flow = -vel[0] * 2.2 - (o.wind || 0) * 50;
  const hemY = -(B.hip * (ch.capeLen ?? .2)) - Math.abs(vel[0]) * .4;
  const width = B.shW * 1.45 + 24 * Math.abs(cy);
  const mid = (shL[0] + shR[0]) / 2;
  const wv = i => Math.sin(t * 2.7 + i * 1.7) * (5 + Math.abs(flow) * .12);
  if (layer === 'back') {
    const N = 6, hem = [];
    for (let i = 0; i <= N; i++) { const u = i / N; hem.push([mid + lerp(-width, width, u) + flow * (.6 + .4 * Math.sin(u * Math.PI)) + wv(i), hemY + Math.sin(u * Math.PI) * 8 + wv(i + 3) * .4]); }
    const P = [[Math.max(shL[0], shR[0]) + 14, Math.min(shL[1], shR[1]) - 2], ...hem.slice().reverse(), [Math.min(shL[0], shR[0]) - 14, Math.min(shL[1], shR[1]) - 2], [nk[0], nk[1] + 4]];
    K.shape(g, P, { fill: F(ch.capeCol), lw, tension: .42, inner: F('') ? null : g2 => { g2.strokeStyle = K.rgba(INK, .35); g2.lineWidth = lw * .55; for (let i = 1; i < N; i++) { g2.beginPath(); g2.moveTo(lerp(shL[0], shR[0], i / N), shL[1] + 20); g2.quadraticCurveTo(lerp(shL[0], shR[0], i / N) + flow * .3, (shL[1] + hemY) / 2, hem[i][0], hem[i][1] - 8); g2.stroke(); } } });
    return;
  }
  if (cy < .1) return;
  // fronts: two panels hanging from the shoulders, faced with fur / lining, swinging with the lag
  for (const [sh, sgn] of [[shL, 1], [shR, -1]]) {
    const outer = sh[0] + sgn * 14, inner = lerp(sh[0], nk[0], .55);
    const hx = outer + sgn * 6 + flow * .5 + wv(sgn) * .6, hxi = inner + sgn * 10 + flow * .45;
    const P = [[outer, sh[1] - 4], [inner, nk[1] + 12], [hxi, hemY - 4], [hx, hemY]];
    K.shape(g, P, { fill: F(ch.capeCol), lw, tension: .25 });
    if (!F('')) K.shape(g, [[inner, nk[1] + 12], [inner + sgn * 12, nk[1] + 16], [hxi + sgn * 14, hemY - 4], [hxi, hemY - 4]], { fill: ch.fur || ch.capeLin, lw: lw * .7, tension: .2, inner: g2 => { g2.strokeStyle = K.rgba('#ffffff', .22); g2.lineWidth = lw * .4; for (let i = 0; i < 12; i++) { const y = lerp(nk[1] + 14, hemY, i / 12); g2.beginPath(); g2.moveTo(lerp(inner, hxi, i / 12), y); g2.lineTo(lerp(inner, hxi, i / 12) + sgn * 8, y + 6); g2.stroke(); } } });
  }
  if (ch.fur && !F('')) K.shape(g, [[shL[0] + 16, shL[1] - 2], [nk[0], nk[1] + 16], [shR[0] - 16, shR[1] - 2], [shR[0] - 14, shR[1] + 20], [nk[0], nk[1] + 40], [shL[0] + 14, shL[1] + 20]], { fill: ch.fur, lw, tension: .5 });
}

// ---------------------------------------------------------------- arms: sleeves with shape (puff + slashes / fitted / hanging), hands
function arm(g, ch, J, sd, lw, pr, F, P, o) {
  const B = ch.B, k = B.slim * (B.ua / 88);
  const S = pr(J['sh' + sd]), E = pr(J['el' + sd]), Wr = pr(J['wr' + sd]);
  const woman = ch.outfit === 'dress';
  const col = ch.sleeve;
  // upper sleeve
  const up = [S, lerp2(S, E, .35), lerp2(S, E, .7), E];
  const coat = ch.outfit === 'coat';
  const puff = woman || coat ? (coat ? 1.06 : 1) : 1.32;
  const Wu = [13.5 * k, 15 * k * puff, 13 * k * puff * .95, 10.2 * k];
  K.shape(g, limbOutline(up, Wu), { fill: F(col), lw, tension: .5, inner: F('') ? null : g2 => {
    if (!woman && !coat) { g2.strokeStyle = K.rgba(K.shade(col, .45), .95); g2.lineWidth = lw * 1.1; for (let i = 0; i < 3; i++) { const a = lerp2(S, E, .22 + i * .2), b2 = lerp2(S, E, .3 + i * .2); g2.beginPath(); g2.moveTo(a[0] - 4, a[1]); g2.lineTo(b2[0] - 4, b2[1]); g2.stroke(); } }
    soft(g2, (S[0] + E[0]) / 2 + 6, (S[1] + E[1]) / 2, 9, 30, '#1a0a05', .3);
  } });
  // forearm
  const fw = woman ? [10 * k, 11.5 * k, 15 * k] : coat ? [11 * k, 10.6 * k, 10.4 * k] : [9.8 * k, 9.6 * k, 8.2 * k];
  const fo = [E, lerp2(E, Wr, .5), Wr];
  K.shape(g, limbOutline(fo, fw), { fill: F(K.shade(col, -.06)), lw, tension: .5, inner: F('') ? null : g2 => soft(g2, (E[0] + Wr[0]) / 2 + 5, (E[1] + Wr[1]) / 2, 8, 30, '#1a0a05', .25) });
  if ((woman || coat) && !F('')) { // turned-back cuff
    const dx = Wr[0] - E[0], dy = Wr[1] - E[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, c = lerp2(E, Wr, .78);
    K.shape(g, [[c[0] + nx * 14 * k, c[1] + ny * 14 * k], [Wr[0] + nx * 15.5 * k, Wr[1] + ny * 15.5 * k], [Wr[0] - nx * 15.5 * k, Wr[1] - ny * 15.5 * k], [c[0] - nx * 14 * k, c[1] - ny * 14 * k]], { fill: ch.cuffCol || (coat ? K.shade(col, -.15) : '#c99a3e'), lw: lw * .8, smooth: false });
  }
  // shirt frill at the wrist
  if (!F('') && !woman && !coat) { const dx = Wr[0] - E[0], dy = Wr[1] - E[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; for (let i = -2; i <= 2; i++) K.ellipse(g, Wr[0] + nx * i * 3.6 * k + dx / L * 2, Wr[1] + ny * i * 3.6 * k + dy / L * 2, 3.4 * k, 2.6 * k, { fill: '#f1e8d6', lw: lw * .35 }); }
  // the hand
  const hp = (P.hands && P.hands[sd]) || 'relaxed';
  if (hp === 'none') return;
  const [curl0, spread] = Array.isArray(hp) ? [hp, .1] : (HANDS[hp] || HANDS.relaxed);
  const curl = P.tremble ? curl0.map((c, i) => clamp(c + noise((o.t || 0) * 30 + i * 3 + (sd === 'l' ? 0 : 9)) * .12 * P.tremble, 0, 1)) : curl0;
  const ang = Math.atan2(Wr[1] - E[1], Wr[0] - E[0]) - Math.PI / 2 + ((P.wrist && P.wrist[sd]) || 0);
  const hs = B.headH * .6 / 245 * (ch.body === 'child' ? 1.05 : 1);
  const mirror = (sd === 'r') !== (Math.cos(J.yaw) < 0);
  const skin = F(ch.skin);
  if (F('')) { K.ellipse(g, Wr[0] + Math.cos(ang + Math.PI / 2) * 30 * hs * 3, Wr[1] + Math.sin(ang + Math.PI / 2) * 30 * hs * 3, 22 * hs * 3, 30 * hs * 3, { fill: skin, lw: 0 }); return; }
  const edge = (P.handSx && P.handSx[sd]) ?? (hp === 'open' || hp === 'point' ? .95 : .74);
  PT.handCU(g, Wr[0], Wr[1], hs, ang, { curl, spread, skin, skinSh: ch.skinSh, cuff: false, mirror, lw: lw * .95, pale: P.pale || 0, sx: edge });
}

// ---------------------------------------------------------------- neck + head
function headAndNeck(g, ch, J, JA, P, lw, pr, F, o) {
  const B = ch.B;
  const nk = pr(J.neck), sc = pr(J.shc), hc = pr(J.headC);
  const nw = 8.6 * B.slim + 3;
  K.shape(g, limbOutline([[sc[0], sc[1] + 4], [nk[0], nk[1]], [lerp(nk[0], hc[0], .4), lerp(nk[1], hc[1], .4)]], [nw * 1.05, nw, nw * .95]), { fill: F(K.cmix(ch.skin, ch.skinSh, .3)), lw, tension: .5 });
  const yaw = J.yaw + J.head.yaw;
  const D = ch.D;
  const lagRoll = (J.headC[0] - (JA.headC ? JA.headC[0] : J.headC[0])) * .004;
  const e = HD.expr(P.face || {}, o.t || 0, ch.seed || 1);
  e.roll = J.head.roll + lagRoll; e.pale = Math.max(e.pale || 0, P.pale || 0);
  const s = B.headH / 1000 * 1.02;
  HD.head(g, D, hc[0], hc[1] + J.head.pitch * 8, s, yaw, e, { sil: F('') || null, lwPx: lw * 1000 / (B.headH) * s * .9 });
}

module.exports = { drawPerson, act, HANDS };
