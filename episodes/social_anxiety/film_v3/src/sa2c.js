// ============================================================================
// WHAT SOCIAL ANXIETY FEELS LIKE · V2, the school hallway (12.174-15.0), fork C.
// Brief (V2 review #15): walking mechanics, shoulders, backpack physics and hands; the laughing girls rebuilt (faces,
// hands, a natural conversation); they laugh at something on a phone while he assumes it is him; a close-up of him
// tightening his grip on the strap and lowering his gaze.
//   10  12.174-13.043  the walk, waist-up, the camera backing up ahead of him; steps on the kicks
//   11a 13.043-13.478  the truth: over Lily's shoulder, the phone screen (a cat misjudges a jump), Zoe points
//   11b 13.478-13.913  the burst (the gated stutter): both laugh at the phone, each on her own clock; Lily's eyes
//                      happen to flick up toward the corridor
//   12  13.913-14.348  his face: he hears it, catches the glance, assumes; the corridor narrows, the grade cools
//   13  14.348-15.000  the strap: his fist tightens on the webbing, his gaze drops
// Everything here is scoped: the girls' laugh wrappers act only on personas with P.saLaugh.
// ============================================================================
'use strict';
// a soft line without ctx.filter (a filter costs a full-canvas layer per draw in software Chromium): three widening,
// fading strokes of the same path
function sa2cSoft(ctx, pathFn, c, a, w) {
    if (a <= 0.003) return; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [kw, ka] of [[2.4, 0.18], [1.6, 0.3], [1, 0.55]]) { ctx.strokeStyle = col(c, a * ka); ctx.lineWidth = w * kw; ctx.beginPath(); pathFn(); ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- the girls (copies of the corridor cast + laugh)
const SA2C_ZOE = Object.assign({}, SA_COR_CAST.zoe, { saLaugh: true, foldK: 0.9, mouthW: 1.04 });
CV2_ARM.teenF = { L1: 525, L2: 455, w: [52, 50, 41, 46, 35] };   // a slim girl's arm (only Lily's bare arms ask for it, below)
const SA2C_LILY = Object.assign({}, SA_COR_CAST.lily, { saLaugh: true, foldK: 0.8, mouthW: 0.98, top: 'tee' });   // a fitted lilac tee (the generic 'top' bust puffs the shoulders)

// a laugh mouth: wide corners pulled up and back, the upper lip stretched thin over a full row of upper teeth, the
// jaw dropping into a deep U (tongue, a hint of the lower teeth), a stretched lower lip; folds from the nose wings to
// past the corners; dimple brackets. e.lg = how much of a laugh (0 = the rig's own mouth), j = jaw, sm = smile.
function sa2cLaughMouth(ctx, P, e, fx, Lt, t, j, sm) {
    const S = P.skin, lt = P.lipT || 1, lx = Lt.x ?? 0.5, mx = fx(46), lq = clamp(e.lg), op = clamp(Math.max(j, 0.1) * (0.6 + 0.4 * lq));
    const mw = 50 * (P.mouthW || 1) * (1 + 0.3 * sm + 0.06 * lq), cy = 124 - 15 * sm + 7 * j, XL = mx - mw, XR = mx + mw;
    const lipC = hex2rgb(S.lip), lipL = hex2rgb(S.lipL);
    const topC = cy + 4 * sm - 7 * lq - 2 * op;                       // control y of the upper inner line (a shallow arc)
    const botC = cy + 8 + 74 * op;                                    // control y of the lower inner line (the U)
    const upIn = () => { ctx.moveTo(XL, cy); ctx.bezierCurveTo(mx - mw * 0.55, topC, mx + mw * 0.55, topC, XR, cy); };
    const loIn = () => { ctx.bezierCurveTo(mx + mw * 0.62, botC, mx - mw * 0.62, botC, XL, cy); };
    const ulTop = 15 * lt * (1 - 0.32 * sm), llBot = 19 * lt * (1 - 0.18 * op);
    // folds: the nasolabial line from the nose wing round the cheek apple to past the corner (soft, strong in a laugh)
    { const a = (0.05 + 0.17 * lq) * sm * (P.foldK ?? 1);
      if (a > 0.01) for (const sd of [-1, 1]) { const x0 = mx + sd * 42, ex = mx + sd * (mw + 14), ey = cy + 24 + 10 * op;
          sa2cSoft(ctx, () => { ctx.moveTo(x0, 70); ctx.bezierCurveTo(mx + sd * 50, 96, mx + sd * (mw + 6), cy - 4, ex, ey); }, S.dark, a, 3.4);
          sa2cSoft(ctx, () => { ctx.moveTo(x0 + sd * 12, 66); ctx.bezierCurveTo(mx + sd * 64, 90, mx + sd * (mw + 20), cy - 10, ex + sd * 9, ey - 12); }, S.light, a * 0.7, 7); } }   // the lit apple above it
    // the cavity
    ctx.save(); ctx.beginPath(); upIn(); loIn(); ctx.closePath();
    ctx.fillStyle = rg(ctx, mx, (topC + botC) / 2, 4, mw, [[0, '#5a1a1e'], [0.6, '#3a0e12'], [1, '#1e0608']]); ctx.fill(); ctx.clip();
    // tongue: low in the U, lit along its top
    { const ty = cy + 8 + 52 * op, tw = mw * 0.62, th = 12 + 16 * op; ctx.fillStyle = rg(ctx, mx + lx * 8, ty - th * 0.3, 2, tw, [[0, '#d06a70'], [0.7, '#a84a52'], [1, '#6a2228']]); ellipse(ctx, mx, ty + th * 0.4, tw, th); ctx.fill();
      ctx.strokeStyle = 'rgba(90,20,26,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx, ty - th * 0.3); ctx.lineTo(mx, ty + th * 0.6); ctx.stroke(); }
    // lower teeth: a narrow ivory band along the lower lip when the jaw is well open (mostly behind the lip)
    if (op > 0.35) { const k = clamp((op - 0.35) / 0.4); ctx.fillStyle = col('#e9e0d2', 0.9 * k); ctx.beginPath(); ctx.moveTo(mx - mw * 0.5, cy + 12 + 48 * op);
        ctx.quadraticCurveTo(mx, cy + 2 + 58 * op, mx + mw * 0.5, cy + 12 + 48 * op); ctx.lineTo(mx + mw * 0.46, cy + 24 + 60 * op); ctx.quadraticCurveTo(mx, cy + 30 + 66 * op, mx - mw * 0.46, cy + 24 + 60 * op); ctx.closePath(); ctx.fill(); }
    // upper teeth: a full row hanging from the upper lip line, slightly curved, shading into the corners
    { const th = 17 + 4 * sm; ctx.beginPath(); ctx.moveTo(XL + 4, cy - 6); ctx.bezierCurveTo(mx - mw * 0.55, topC - 8, mx + mw * 0.55, topC - 8, XR - 4, cy - 6);
      ctx.lineTo(XR - 10, cy + 3); ctx.bezierCurveTo(mx + mw * 0.5, topC + th * 1.25, mx - mw * 0.5, topC + th * 1.25, XL + 10, cy + 3); ctx.closePath();
      ctx.fillStyle = lg(ctx, 0, topC - 4, 0, topC + th, [[0, '#fbf7ef'], [0.75, '#efe6da'], [1, '#d6cabb']]); ctx.fill();
      ctx.strokeStyle = 'rgba(150,120,108,0.32)'; ctx.lineWidth = 1.3;
      for (let k = -3; k <= 3; k++) { const u = k / 3.6, xx = mx + u * mw * 0.95; ctx.beginPath(); ctx.moveTo(xx, topC - 4 + Math.abs(u) * 6); ctx.lineTo(xx + u * 1.5, topC + th * (0.95 - Math.abs(u) * 0.35)); ctx.stroke(); } }
    // the buccal corridors: dark at the corners, and the shadow of the upper lip across the top of the teeth
    ctx.fillStyle = lg(ctx, XL, 0, XR, 0, [[0, 'rgba(24,4,6,0.85)'], [0.2, 'rgba(24,4,6,0)'], [0.8, 'rgba(24,4,6,0)'], [1, 'rgba(24,4,6,0.85)']]); ctx.fillRect(XL - 4, cy - 40, mw * 2 + 8, 140);
    ctx.fillStyle = lg(ctx, 0, topC - 8, 0, topC + 6, [[0, 'rgba(60,20,20,0.45)'], [1, 'rgba(60,20,20,0)']]); ctx.fillRect(XL, topC - 12, mw * 2, 20);
    ctx.restore();
    // the upper lip: stretched, a flattened cupid's bow
    ctx.beginPath(); ctx.moveTo(XL - 3, cy + 1); ctx.bezierCurveTo(mx - mw * 0.72, cy - ulTop * 0.55, mx - mw * 0.32, cy - ulTop - 6 + 6 * sm, mx - 9, cy - ulTop - 4 + 6 * sm);
    ctx.quadraticCurveTo(mx, cy - ulTop + 2 + 6 * sm, mx + 9, cy - ulTop - 4 + 6 * sm); ctx.bezierCurveTo(mx + mw * 0.32, cy - ulTop - 6 + 6 * sm, mx + mw * 0.72, cy - ulTop * 0.55, XR + 3, cy + 1);
    ctx.bezierCurveTo(mx + mw * 0.55, topC - 1, mx - mw * 0.55, topC - 1, XL - 3, cy + 1); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, cy - ulTop - 6, 0, topC, [[0, col(_dk(lipC, 0.04))], [1, col(_dk(lipC, 0.24))]]); ctx.fill();
    // the lower lip: following the U, stretched, a soft highlight
    ctx.beginPath(); ctx.moveTo(XL - 1, cy); ctx.bezierCurveTo(mx - mw * 0.62, botC, mx + mw * 0.62, botC, XR + 1, cy);
    ctx.bezierCurveTo(mx + mw * 0.66, botC + llBot * 1.35, mx - mw * 0.66, botC + llBot * 1.35, XL - 1, cy); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, botC * 0.75 + cy * 0.25, 0, botC * 0.75 + cy * 0.25 + llBot, [[0, col(_dk(lipL, 0.18))], [0.5, col(lipL)], [1, col(_dk(lipL, 0.12))]]); ctx.fill();
    { const hy = cy * 0.25 + botC * 0.75 + llBot * 0.55; ctx.fillStyle = rg(ctx, mx + lx * 10, hy, 1, mw * 0.4, [[0, 'rgba(255,240,232,0.34)'], [1, 'rgba(255,240,232,0)']]); ellipse(ctx, mx + lx * 10, hy, mw * 0.36, llBot * 0.28); ctx.fill(); }
    // the corners: small deep shadows and the dimple brackets curving up and out
    for (const sd of [-1, 1]) { const px = sd < 0 ? XL : XR;
        ctx.fillStyle = rg(ctx, px, cy, 0.5, 9, [[0, col(_dk(S.dark, 0.2), 0.5)], [1, col(S.dark, 0)]]); ellipse(ctx, px, cy, 9, 9); ctx.fill();
        sa2cSoft(ctx, () => { ctx.moveTo(px + sd * 4, cy + 6); ctx.quadraticCurveTo(px + sd * 13, cy - 2, px + sd * 10, cy - 15); }, S.dark, 0.36 * sm, 2.2); }
    // the shadow under the lower lip (the chin's top)
    ctx.fillStyle = rg(ctx, mx, botC + llBot * 1.2 + 10, 2, 30, [[0, col(S.dark, 0.2)], [1, col(S.dark, 0)]]); ellipse(ctx, mx, botC * 0.75 + cy * 0.25 + llBot + 14, mw * 0.6, 12); ctx.fill();
}
// the laughing eye: the cheek pushes the lower lid up into an arch (the eye becomes a crescent), the lid margin
// curves, a soft bulge and crease under it, crow's feet at the outer corner. k = e.eyeSm.
function sa2cEyeSmile(ctx, P, e, sd, fx, Lt, t, w) {
    const k = clamp(e.eyeSm); if (k < 0.01) return;
    const S = P.skin, lx = Lt.x ?? 0.5, sz = P.eyeS, eh = P.eyeH || 1;
    // the rig's own aperture (cv2Eye), rebuilt to clip to it
    const cx = sd * 64 + fx(38), cy = -2 - 5 * e.cheek, cl = clamp(Math.max(e.closed || 0, clamp(e.blink))), sq = clamp(e.squint + e.cheek * 0.35 + e.smile * 0.18);
    const op = Math.max(0, ((sd < 0 ? (e.openL ?? e.open) : (e.openR ?? e.open)) * (1 - 0.3 * sq) + e.wide * 0.45));
    const ew = 31 * sz * w, top = -19.5 * sz * eh * op, bot = (12.5 * op - sq * 8) * sz * eh, sad = e.sad || 0, tilt = (P.eyeTilt || 0) * 6 - sad * 4;
    const xi = cx - sd * ew * 0.94, xo = cx + sd * ew, yi = cy + 3, yo = cy - 1 + tilt + sq * 2;
    const lowY = u => cy + Math.max(bot, top * 0.15 + 2) * (0.95 + 0.1 * u), tY = lerp(top * 1.25, Math.max(bot, top * 0.15 + 2), cl);
    const aperture = () => { ctx.beginPath(); ctx.moveTo(xi, yi); ctx.bezierCurveTo(cx - sd * ew * 0.42, cy + tY + sad * 4, cx + sd * ew * 0.42, cy + tY - sad * 2, xo, yo);
        ctx.bezierCurveTo(cx + sd * ew * 0.42, lowY(1) + 1, cx - sd * ew * 0.45, lowY(0), xi, yi); ctx.closePath(); };
    // the new lower lid: an arch from corner to corner, its peak pushed up by the cheek
    const pk = lerp(Math.max(lowY(0.5), cy + 2), cy + tY * 0.35, k);
    const arch = () => { ctx.moveTo(xi, yi); ctx.bezierCurveTo(cx - sd * ew * 0.5, pk, cx + sd * ew * 0.45, pk - 1, xo, yo); };
    const lit = sd * lx > 0 ? 1 : 0.6, sk = mix(S.base, S.dark, 0.12 + 0.06 * (1 - lit));
    ctx.save(); aperture(); ctx.clip(); ctx.beginPath(); arch(); ctx.lineTo(xo + sd * 10, cy + 40); ctx.lineTo(xi - sd * 10, cy + 40); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, pk - 2, 0, pk + 16, [[0, col(mix(sk, '#e8a090', 0.18))], [1, col(sk)]]); ctx.fill(); ctx.restore();
    // the lid margin along the arch, a wet light rim under it, the cheek's bulge crease below
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = col(_dk(S.dark, 0.3), 0.35 + 0.35 * k); ctx.lineWidth = 2.2; ctx.beginPath(); arch(); ctx.stroke();
    ctx.translate(0, 4); sa2cSoft(ctx, arch, S.light, 0.45 * k, 2.4); ctx.restore();
    sa2cSoft(ctx, () => { ctx.moveTo(cx - sd * ew * 0.7, cy + 20); ctx.quadraticCurveTo(cx, pk + 26, cx + sd * ew * 0.95, cy + 12); }, S.dark, 0.22 * k, 2.6);
    // crow's feet: three short soft lines fanning from the outer corner
    if (k > 0.3) for (const [a, l] of [[-0.4, 14], [0.1, 17], [0.55, 13]]) { const x0 = xo + sd * 7, y0 = yo + 3;
        sa2cSoft(ctx, () => { ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + sd * l * 0.6 * Math.cos(a), y0 + l * 0.6 * Math.sin(a) - 2, x0 + sd * l * Math.cos(a), y0 + l * Math.sin(a)); }, S.dark, 0.24 * (k - 0.3) / 0.7, 1.6); }
}
{ const _m = cv2Mouth, _e = cv2Eye;
  cv2Mouth = function (ctx, P, e, fx, Lt, t, j, sm) { if (P.saLaugh && (e.lg || 0) > 0.001) return sa2cLaughMouth(ctx, P, e, fx, Lt, t, j, sm); return _m(ctx, P, e, fx, Lt, t, j, sm); };
  cv2Eye = function (ctx, P, e, sd, fx, Lt, t, w) { _e(ctx, P, e, sd, fx, Lt, t, w); if (P.saLaugh && (e.eyeSm || 0) > 0.01) sa2cEyeSmile(ctx, P, e, sd, fx, Lt, t, w); }; }

// ---------------------------------------------------------------- Zoe's hair: a cloud of defined ringlets to the
// shoulders, side-parted, a few springing onto the forehead, the gold hoop showing on the tucked side. Each ringlet is
// a coil: a ribbon on a zigzag centre line whose crests catch the key, darker in the valleys between turns.
function sa2cCoil(ctx, hc, x0, y0, x1, y1, w0, lit, seed, key, o = {}) {
    // a ringlet: a soft lock on a gentle S, wound into turns: each turn a slanted lit band across the lock with a dark
    // gap under it, and a small bulge on the silhouette, alternating sides (a spring seen from the side). No filters.
    const r = rngFrom(seed), n = 12, ph = r() * TAU, bend = o.bend ?? 0, lx = o.lx ?? 0.5, dk = o.dark ?? 0.06;
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const C = u => { const s = Math.sin(u * 2.2 + ph) * w0 * 0.3 * Math.min(1, u * 3) + bend * Math.sin(u * Math.PI) * L * 0.16; return [x0 + dx * u + nx * s, y0 + dy * u + ny * s]; };
    const Wd = u => w0 * (1 - Math.pow(u, 2.2) * 0.86);
    const Lp = [], Rp = []; for (let i = 0; i <= n; i++) { const u = i / n, a = C(Math.max(0, u - 0.04)), b = C(Math.min(1, u + 0.04)), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, qx = -(b[1] - a[1]) / d, qy = (b[0] - a[0]) / d, p = C(u), w = Wd(u);
        Lp.push([p[0] + qx * w, p[1] + qy * w]); Rp.push([p[0] - qx * w, p[1] - qy * w]); }
    const outline = Lp.concat(Rp.reverse()), path = () => smoothPath(ctx, outline, true, 0.55);
    ctx.save(); path(); ctx.fillStyle = lg(ctx, x0, y0, x1, y1, [[0, col(_dk(hc, 0.25 + dk))], [0.35, col(_dk(hc, dk))], [1, col(_dk(hc, 0.2 + dk))]]); ctx.fill(); ctx.clip();
    ctx.lineJoin = 'round'; ctx.strokeStyle = col(_dk(hc, 0.55), 0.4); ctx.lineWidth = w0 * 0.7; path(); ctx.stroke();
    const turns = Math.max(2, Math.round(L / (w0 * 1.45))), ang = Math.atan2(uy, ux), sl = 0.42; ctx.lineCap = 'round';
    for (let k = 0; k < turns; k++) { const u = (k + 0.5 + 0.15 * Math.sin(k * 1.7 + ph)) / turns, p = C(u), w = Wd(u), kk = (0.55 + 0.45 * Math.sin(k * 2.3 + ph)) * lit;
        ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang + Math.PI / 2 - sl);
        ctx.strokeStyle = col(_dk(hc, 0.55), 0.3); ctx.lineWidth = Math.max(1.4, w * 0.12); ctx.beginPath(); ctx.ellipse(-w * 0.12, w * 0.3, w * 0.98, w * 0.34, 0, 0.2, Math.PI - 0.2); ctx.stroke();   // the gap under the turn
        const off = lx > 0 ? 0.35 : -0.35;
        ctx.strokeStyle = col(_lt(hc, 0.3), 0.2 * kk); ctx.lineWidth = Math.max(2, w * 0.4); ctx.beginPath(); ctx.ellipse(0, 0, w * 0.8, w * 0.28, 0, Math.PI + 0.45 + off * 0.5, TAU - 0.45 + off * 0.5); ctx.stroke();
        ctx.strokeStyle = col(_lt(hc, 0.55), 0.3 * kk); ctx.lineWidth = Math.max(1, w * 0.1); ctx.beginPath(); ctx.ellipse(0, -w * 0.04, w * 0.8, w * 0.28, 0, Math.PI + 1.15 + off, TAU - 1.15 + off); ctx.stroke();
        ctx.restore(); }
    ctx.restore();
    // the turns bulge the silhouette, alternating sides; a soft edge in the hair colour
    for (let k = 0; k < turns; k++) { const u = (k + 0.5) / turns, p = C(u), w = Wd(u), sd = k % 2 ? 1 : -1; ctx.fillStyle = col(_dk(hc, 0.06 + dk)); ellipse(ctx, p[0] + nx * w * 0.66 * sd, p[1] + ny * w * 0.66 * sd, w * 0.42, w * 0.36, ang); ctx.fill(); }
    ctx.strokeStyle = col(hc, 0.45); ctx.lineWidth = 2; path(); ctx.stroke();
}
// a ringlet drawn as a chain of loops (each turn of the spiral a slanted C across the lock: a mid-tone body stroke, a
// lit crest along its top, a dark gap line beneath; the loops' ends make the bumpy silhouette). Over a darker core.
function sa2cCoil2(ctx, hc, x0, y0, x1, y1, w0, lit, seed, key, o = {}) {
    const r = rngFrom(seed), ph = r() * TAU, bend = o.bend ?? 0, lx = o.lx ?? 0.5, dk = o.dark ?? 0.06;
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const C = u => { const s = Math.sin(u * 2.2 + ph) * w0 * 0.3 * Math.min(1, u * 3) + bend * Math.sin(u * Math.PI) * L * 0.16; return [x0 + dx * u + nx * s, y0 + dy * u + ny * s]; };
    const Wd = u => w0 * (1 - Math.pow(u, 2.2) * 0.8);
    // the core (fills the gaps between loops)
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col(_dk(hc, 0.3 + dk)); ctx.beginPath();
    for (let i = 0; i <= 10; i++) { const p = C(i / 10); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.lineWidth = w0 * 1.35; ctx.stroke();
    const turns = Math.max(3, Math.round(L / (w0 * 0.92))), off = lx > 0 ? -0.25 : 0.25;
    for (let k = turns - 1; k >= 0; k--) { const u = (k + 0.5) / turns, p = C(u), q = C(Math.min(1, u + 0.02)), a = Math.atan2(q[1] - p[1], q[0] - p[0]), w = Wd(u), kk = (0.6 + 0.4 * Math.sin(k * 2.3 + ph)) * lit;
        const sl = (k % 2 ? 0.5 : 0.36) + 0.06 * Math.sin(k * 1.3 + ph);
        ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(a - Math.PI / 2 + sl);
        const rx = w * (0.98 + 0.08 * Math.sin(k * 2.9 + ph)), ry = w * 0.5;
        ctx.strokeStyle = col(_dk(hc, 0.62), 0.55); ctx.lineWidth = Math.max(1.2, w * 0.16); ctx.beginPath(); ctx.ellipse(0, w * 0.26, rx * 0.92, ry, 0, 0.15, Math.PI - 0.15); ctx.stroke();       // the gap under the loop
        ctx.strokeStyle = col(_dk(hc, 0.04 + dk)); ctx.lineWidth = Math.max(2, w * 0.58); ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0.05, Math.PI - 0.05); ctx.stroke();               // the loop's body
        ctx.strokeStyle = col(_lt(hc, 0.26), 0.62 * kk); ctx.lineWidth = Math.max(1.2, w * 0.2); ctx.beginPath(); ctx.ellipse(0, -w * 0.1, rx * 0.96, ry, 0, 0.5 + off, Math.PI - 0.5 + off); ctx.stroke();   // its lit crest
        ctx.strokeStyle = col(_lt(hc, 0.55), 0.55 * kk); ctx.lineWidth = Math.max(0.8, w * 0.07); ctx.beginPath(); ctx.ellipse(0, -w * 0.12, rx * 0.9, ry * 0.95, 0, 1.0 + off, Math.PI - 1.0 + off); ctx.stroke();
        ctx.restore(); }
    // a few loose hairs at the tip
    const tp = C(1); ctx.strokeStyle = col(hc, 0.6); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(tp[0], tp[1]); ctx.quadraticCurveTo(tp[0] + nx * w0 * 0.5, tp[1] + ny * w0 * 0.5 + 6, tp[0] + ux * 8 - nx * 4, tp[1] + uy * 8 - ny * 4); ctx.stroke();
    ctx.restore();
}
const SA2C_ZOE_HAIR = (() => {   // the ringlets, generated once: [x0, y0, x1, y1, w0, layer('back'|'side'|'top'|'fringe'), seed, bend]
    const r = rngFrom(4101 * 17), L = [], hw = 146 * 0.9;
    // behind the face, to the shoulders: a ring of long coils around the head's outline
    for (let i = 0; i < 20; i++) { const sd = i % 2 ? 1 : -1, k = Math.floor(i / 2) / 9, a = lerp(-0.25, 1.5, k), x0 = sd * (hw * 0.55 + hw * 0.4 * Math.sin(a + 0.3)), y0 = -230 + 170 * k;
        L.push([x0, y0, sd * (hw + 40 + 55 * Math.sin(k * Math.PI * 0.9) + r() * 20), 150 + 120 * k + r() * 40, 30 + r() * 6, 'back', 400 + i, sd * (0.4 + r() * 0.6)]); }
    // the crown: short springy coils radiating from the part (x ~ -40), their tips making the top silhouette
    for (let i = 0; i < 15; i++) { const u = i / 14, a = lerp(-2.75, -0.35, u) + (r() - 0.5) * 0.12, x0 = -40 + Math.cos(a) * 30, y0 = -230 + Math.sin(a) * 18;
        L.push([x0, y0, Math.cos(a) * (hw + 34 + r() * 22) - 10, -40 + Math.sin(a) * (225 + r() * 30), 28 + r() * 5, 'top', 500 + i, (r() - 0.5) * 0.8]); }
    // framing the face: coils from the temples falling past the cheeks to the jaw and shoulders
    for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const k = i / 4;
        L.push([sd * (hw + 4 + 16 * k), -170 + 34 * k, sd * (hw + 40 + 26 * k + r() * 10), 60 + 130 * k + r() * 40, 26 + r() * 5, 'side', 600 + i + (sd > 0 ? 10 : 0), sd * 0.5]); }
    // the fringe: three coils springing from the part onto the forehead (they stop above the brows)
    for (let i = 0; i < 3; i++) L.push([-40 + i * 34, -215, -76 + i * 60 + r() * 10, -138 + r() * 10 - i * 4, 22 + r() * 3, 'fringe', 700 + i, (i - 1) * 0.6]);
    return L;
})();
function sa2cZoeHair(ctx, P, e, Lt, t, fx, layer) {
    const hc = P.hairCol, key = Lt.key || '#fff0dc', lx = Lt.x ?? 0.5, yaw = clamp(e.yaw || 0, -0.5, 0.5), hw = 146 * P.w;
    const sw = fbm(t * 0.6, 23) * 5 + (e.hairLag || 0) * 22 + (e.hairSwing || 0) * 50, bo = (e.hairBounce || 0);
    const sh = (x, y, tip) => [x + (Math.abs(x) > 100 && x * yaw < 0 ? fx(-16) * 1.25 : fx(y < -200 ? -14 : 2)) + (tip ? sw * clamp((y + 100) / 300) : 0), y + (tip ? bo * clamp((y + 50) / 300) : 0)];
    const lit = x => clamp(0.35 + x / 170 * lx * 0.8);
    const coils = kind => { for (const [x0, y0, x1, y1, w0, ly, sd, bend] of SA2C_ZOE_HAIR) { if (ly !== kind) continue; const a = sh(x0, y0, false), b = sh(x1, y1, true);
        (SA2C_COIL2 ? sa2cCoil2 : sa2cCoil)(ctx, hc, a[0], a[1], b[0], b[1], w0, lit((a[0] + b[0]) / 2) * (kind === 'back' ? 0.6 : 1), sd, key, { lx, bend, dark: kind === 'back' ? 0.22 : 0.04 }); } };
    if (layer === 'back') {
        // the mass behind the head and neck: a scalloped cloud, dark, then the long coils over it
        const M = []; for (let i = 0; i < 36; i++) { const a = -Math.PI / 2 + (i / 36) * TAU, rx = hw + 70 + 14 * Math.sin(i * 2.7), ry = 290 + 16 * Math.cos(i * 3.1);
            let px = Math.cos(a) * rx * (Math.sin(a) > 0.3 ? 1.08 : 1), py = -30 + Math.sin(a) * ry; if (py > 280) py = 280 + (py - 280) * 0.4; M.push(sh(px, py, py > 0)); }
        ctx.save(); smoothPath(ctx, M, true, 0.6); ctx.fillStyle = rg(ctx, lx * 60, -160, 20, 380, [[0, col(_dk(hc, 0.05))], [0.6, col(_dk(hc, 0.3))], [1, col(_dk(hc, 0.5))]]); ctx.fill(); ctx.restore();
        coils('back');
        return;
    }
    // the cap over the skull (its edge hidden by the coils)
    const cap = []; for (let i = 0; i <= 20; i++) { const a = Math.PI + (i / 20) * Math.PI, px = Math.cos(a) * (hw + 14), py = -40 + Math.sin(a) * 218; cap.push(sh(px, py)); }
    cap.push(sh(hw + 4, -60)); cap.push(sh(hw * 0.5, -150)); cap.push(sh(-40, -172)); cap.push(sh(-hw * 0.6, -150)); cap.push(sh(-hw - 4, -60));
    ctx.save(); ctx.filter = 'blur(8px)'; ctx.globalAlpha = 0.2; ctx.translate(3, 12); smoothPath(ctx, cap, true, 0.5); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();   // its shadow on the forehead
    ctx.save(); smoothPath(ctx, cap, true, 0.5); ctx.fillStyle = rg(ctx, lx * 70 + fx(-6), -250, 10, 300, [[0, col(_lt(hc, 0.12))], [0.5, col(hc)], [1, col(_dk(hc, 0.35))]]); ctx.fill(); ctx.restore();
    // the hoop on the ear that shows (drawn before the side coils so a coil may fall over it)
    if (P.hoop) for (const sd of [-1, 1]) { if (sd * yaw > 0.25) continue; const ex_ = sd * (150 * P.w) - fx(10), a = fbm(t * 1.3, 9 + sd) * 0.1 + (e.hairSwing || 0) * 0.4;
        ctx.save(); ctx.translate(ex_ + sd * 4, 66); ctx.rotate(a); ctx.strokeStyle = '#7a5418'; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.arc(0, 16, 14, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#e8c060'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 16, 14, 0, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,246,210,0.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 16, 14, -2.6, -1.6); ctx.stroke(); ctx.restore(); }
    coils('top'); coils('side'); coils('fringe');
}
{ const _hb = ttHairBack, _h = ttHair, _b = ttBust;
  ttHairBack = function (ctx, P, e, Lt, t, fx) { if (P.hair === 'zoeCurls') return; return _hb(ctx, P, e, Lt, t, fx); };
  ttHair = function (ctx, P, e, Lt, t, fx) { if (P.hair === 'zoeCurls') return sa2cZoeHair(ctx, P, e, Lt, t, fx, 'front'); return _h(ctx, P, e, Lt, t, fx); };
  ttBust = function (ctx, P, e, Lt, t, o = {}) { if (P.hair === 'zoeCurls' && o.backHair !== false) { const fx = k => clamp(e.yaw || 0, -0.5, 0.5) * k * 3.0; sa2cZoeHair(ctx, P, e, Lt, t, fx, 'back'); } return _b(ctx, P, e, Lt, t, o); }; }
SA2C_ZOE.hair = 'zoeCurls'; SA2C_ZOE.hairCol = '#2a1810';
let SA2C_COIL2 = true;

// ---------------------------------------------------------------- the strap and the fist on it
// sa2cStrap(ctx, pts, w, s, Lt, o): a padded backpack strap along screen points pts (top -> bottom), half-width w
// (screen px): a dark nylon cover with bound edges, edge stitching, quilting across the pad, a soft sheen where it
// turns to the key, and o.pinch {y, k}: the strap squeezed narrower around a fist at screen y, with creases.
function sa2cStrap(ctx, pts, w, s, Lt, o = {}) {
    const lx = Lt.x ?? 0.5, n = pts.length, pin = o.pinch, L = [], R = [], N = [];
    const wAt = (p, i) => { let ww = w * (o.taper ? lerp(1, o.taper, i / (n - 1)) : 1); if (pin) { const d = (p[1] - pin.y) / (pin.r || 90 * s); ww *= 1 - 0.22 * pin.k * Math.exp(-d * d); } return ww; };
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, ww = wAt(pts[i], i);
        N.push([nx, ny]); L.push([pts[i][0] + nx * ww, pts[i][1] + ny * ww]); R.push([pts[i][0] - nx * ww, pts[i][1] - ny * ww]); }
    const poly = L.concat(R.slice().reverse()), path = () => smoothPath(ctx, poly, true, 0.5);
    const along = (k) => { ctx.beginPath(); pts.forEach((p, i) => { const ww = wAt(p, i) * k, q = [p[0] + N[i][0] * ww, p[1] + N[i][1] * ww]; i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); };
    // its shadow on the hoodie (one soft shape, offset away from the key)
    ctx.save(); ctx.globalAlpha = 0.3; ctx.translate(-lx * 10 * s, 12 * s); path(); ctx.fillStyle = 'rgba(8,10,18,1)'; ctx.fill(); ctx.restore();
    ctx.save(); path(); const c0 = o.col || '#363b46';
    ctx.fillStyle = lg(ctx, L[0][0], L[0][1], R[0][0], R[0][1], [[0, col(_dk(c0, lx < 0 ? 0.05 : 0.3))], [0.45, col(_lt(c0, 0.1))], [1, col(_dk(c0, lx > 0 ? 0.05 : 0.3))]]); ctx.fill(); ctx.clip();
    // nylon weave: fine diagonal ribs; the bound edges a shade darker; the quilting across the pad
    ctx.strokeStyle = col(_dk(c0, 0.4), 0.18); ctx.lineWidth = Math.max(0.6, 1.1 * s);
    const y0 = Math.min(...poly.map(q => q[1])), y1 = Math.max(...poly.map(q => q[1])), x0 = Math.min(...poly.map(q => q[0])) - 40, x1 = Math.max(...poly.map(q => q[0])) + 40;
    for (let y = y0 - (x1 - x0); y < y1; y += 5.5 * s) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y + (x1 - x0) * 0.35); ctx.stroke(); }
    ctx.strokeStyle = col(_dk(c0, 0.5), 0.55); ctx.lineWidth = w * 0.16; along(0.94); ctx.stroke(); along(-0.94); ctx.stroke();
    ctx.strokeStyle = col('#9aa0aa', 0.4); ctx.lineWidth = Math.max(0.8, 1.6 * s); ctx.setLineDash([7 * s, 5 * s]); along(0.72); ctx.stroke(); along(-0.72); ctx.stroke(); ctx.setLineDash([]);
    if (o.quilt !== false) { ctx.strokeStyle = col(_dk(c0, 0.35), 0.45); ctx.lineWidth = Math.max(0.8, 1.8 * s); ctx.setLineDash([5 * s, 4 * s]);
        for (let i = 1; i < n - 1; i += 2) { const p = pts[i], ww = wAt(p, i) * 0.7; ctx.beginPath(); ctx.moveTo(p[0] + N[i][0] * ww, p[1] + N[i][1] * ww); ctx.lineTo(p[0] - N[i][0] * ww, p[1] - N[i][1] * ww); ctx.stroke(); } ctx.setLineDash([]); }
    // creases fanning out of a squeeze
    if (pin && pin.k > 0.02) { ctx.lineCap = 'round';
        for (const sy of [-1, 1]) for (let k = -2; k <= 2; k++) { const yy = pin.y + sy * (pin.h || 60 * s), xx = (pin.x ?? pts[0][0]) + k * w * 0.32, len = (34 + 10 * Math.abs(k)) * s * pin.k;
            ctx.strokeStyle = col(_dk(c0, 0.6), 0.5 * pin.k); ctx.lineWidth = Math.max(1, 2.4 * s); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + k * 4 * s, yy + sy * len * 0.6, xx + k * 9 * s, yy + sy * len); ctx.stroke();
            ctx.strokeStyle = col(_lt(c0, 0.35), 0.28 * pin.k); ctx.lineWidth = Math.max(0.8, 1.6 * s); ctx.beginPath(); ctx.moveTo(xx + 3 * s, yy); ctx.quadraticCurveTo(xx + k * 4 * s + 3 * s, yy + sy * len * 0.6, xx + k * 9 * s + 3 * s, yy + sy * len); ctx.stroke(); } }
    // the sheen where the pad curves toward the key
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, L[0][0], 0, R[0][0], 0, [[0, col(Lt.key || '#fff0dc', lx < 0 ? 0.14 : 0.02)], [0.5, col(Lt.key || '#fff0dc', 0.06)], [1, col(Lt.key || '#fff0dc', lx > 0 ? 0.14 : 0.02)]]); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.restore();
    ctx.strokeStyle = col('#12141a', 0.6); ctx.lineWidth = Math.max(1, 1.8 * s); path(); ctx.stroke();
}
// sa2cFist(ctx, x, y, s, rot, sd, S, Lt, o): a fist around a vertical strap, seen from the front: the four fingers
// wrap across the front of the strap from the knuckles (on the lateral side, sd = +1 screen right) to the middle
// joints at the medial edge, where they turn behind it; the back of the hand runs from the knuckles to the wrist,
// foreshortened, toward the forearm (down and out); the thumb's tip shows over the index finger at the medial edge.
// (x, y) the centre of the grip on the strap's centre line; units: face units (a fist is ~130 tall).
//   o.sq 0..1 the squeeze (fingers draw in, knuckles pale, tendons stand up), o.wristDir the forearm's direction
//   (screen radians, default down-lateral), o.cuff hoodie colour (draws the ribbed cuff over the wrist), o.strapW.
function sa2cFistWrist(x, y, s, rot, sd, o = {}) {   // the screen point where the forearm leaves the cuff (for the arm's IK)
    const sq = clamp(o.sq || 0), wd = o.wristDir ?? 1.05, ux = Math.cos(wd), uy = Math.sin(wd), Wx = 84 + 6 * sq, Wy = 50, k = o.k ?? 62;
    const X = (Wx + ux * k) * s * sd, Y = (Wy + uy * k) * s, c = Math.cos(rot), n = Math.sin(rot); return [x + X * c - Y * n, y + X * n + Y * c];
}
function sa2cFist(ctx, x, y, s, rot, sd, S, Lt, o = {}) {
    const sq = clamp(o.sq || 0), lx = (Lt.x ?? 0.5) * sd, sw = o.strapW ?? 30, ink = col(mix(S.dark, '#140804', 0.45), 0.62), lw = 2.4;
    const base = mix(S.base, '#f4e4d8', 0.12 * sq), pale = mix(S.light, '#fff6f0', 0.3);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sd, s);   // local: +x lateral (knuckles), +y down
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const draw = (fn, fill, stroke = true) => { ctx.beginPath(); fn(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke(); } };
    // ---- the back of the hand and the wrist (behind the fingers): from the knuckle column out to the cuff
    const wd = o.wristDir ?? 1.05, ux = Math.cos(wd), uy = Math.sin(wd), nx = -uy, ny = ux, Wx = 84 + 6 * sq, Wy = 50, ww = 35;   // the wrist and the forearm's direction
    const wA = [Wx + nx * ww, Wy + ny * ww], wB = [Wx - nx * ww, Wy - ny * ww];   // its two edges (A: toward the bottom, B: toward the top)
    const dors = () => { ctx.moveTo(38, -64 + 4 * sq); ctx.bezierCurveTo(64, -70, wB[0] - 8, wB[1] - 46, wB[0], wB[1]); ctx.lineTo(wB[0] + ux * 50, wB[1] + uy * 50); ctx.lineTo(wA[0] + ux * 50, wA[1] + uy * 50); ctx.lineTo(wA[0], wA[1]);
        ctx.bezierCurveTo(wA[0] - 6, wA[1] - 2, 58, 66, 44, 62 - 4 * sq); ctx.closePath(); };
    ctx.save(); draw(dors, lg(ctx, 40, -60, Wx + 40, Wy + 30, [[0, col(mix(base, S.light, 0.18))], [0.6, col(base)], [1, col(_dk(base, 0.16))]])); ctx.clip();
    // tendons fanning from the wrist to the knuckles, standing up in a squeeze; the shade toward the far edge
    for (let i = 0; i < 4; i++) { const ky = lerp(-44, 42, i / 3); sa2cSoft(ctx, () => { ctx.moveTo(Wx + nx * lerp(-18, 18, i / 3), Wy + ny * lerp(-18, 18, i / 3)); ctx.quadraticCurveTo(lerp(Wx, 48, 0.5) + 6, lerp(Wy, ky, 0.5) - 4, 52, ky); }, sq > 0.3 ? S.light : S.dark, 0.05 + 0.16 * sq, 4.5); }
    ctx.fillStyle = lg(ctx, Wx - nx * 40, Wy - ny * 40, Wx + nx * 40, Wy + ny * 40, [[0, col(S.dark, 0)], [0.6, col(S.dark, 0.04)], [1, col(S.dark, 0.26)]]); ctx.fillRect(20, -90, 200, 240);
    ctx.restore();
    // ---- the fingers: index (top) .. little (bottom), each a bar across the strap, then the bend at the medial edge
    const F = [{ y: -45, r: 17.5, x0: 42 }, { y: -14, r: 18, x0: 46 }, { y: 17, r: 17, x0: 44 }, { y: 45, r: 14.5, x0: 38 }];
    const dr = sq * 3;   // the squeeze draws the bars together
    for (let i = 3; i >= 0; i--) { const sqi = o.sqF ? clamp(o.sqF[i]) : sq, f = F[i], fy = f.y * (1 - 0.06 * sqi) + Math.sin(i * 1.7) * 1.5, r = f.r * (1 + 0.04 * sqi), xm = -sw - 4 + sqi * 3 + (o.sqF ? (1 - sqi) * 7 : 0), x0 = f.x0 + (o.sqF ? (1 - sqi) * 5 : 0);
        // the middle phalanx going round the medial edge and behind the strap (darker, turning away)
        draw(() => { ctx.moveTo(xm + 4, fy - r * 0.92); ctx.bezierCurveTo(xm - r * 1.15, fy - r * 0.9, xm - r * 1.2, fy + r * 0.8, xm + 2, fy + r * 0.95); ctx.closePath(); },
            lg(ctx, xm - r, 0, xm + 6, 0, [[0, col(_dk(base, 0.3))], [1, col(_dk(base, 0.1))]]));
        // the proximal phalanx across the front: a slightly tapered bar, its top lit, a soft underside
        const bar = () => { ctx.moveTo(x0 + 6, fy - r); ctx.bezierCurveTo(x0 - 20, fy - r - 2, xm + 20, fy - r * 0.92 - 1, xm, fy - r * 0.88); ctx.bezierCurveTo(xm - r * 0.55, fy - r * 0.5, xm - r * 0.55, fy + r * 0.55, xm, fy + r * 0.9);
            ctx.bezierCurveTo(xm + 20, fy + r * 0.95, x0 - 20, fy + r + 1, x0 + 6, fy + r * 0.98); ctx.closePath(); };
        ctx.save(); draw(bar, lg(ctx, 0, fy - r, 0, fy + r, [[0, col(mix(base, S.light, 0.35 + 0.25 * lx))], [0.45, col(base)], [1, col(_dk(base, 0.2))]])); ctx.clip();
        // the PIP joint: a rounded knuckle at the medial bend, paler when squeezed, with its dorsal wrinkles
        ctx.fillStyle = rg(ctx, xm + 6, fy - r * 0.2, 1, r * 1.1, [[0, col(mix(base, pale, 0.25 + 0.5 * sqi), 0.9)], [1, col(base, 0)]]); ctx.fillRect(xm - 30, fy - 30, 60, 60);
        ctx.strokeStyle = col(_dk(base, 0.38), 0.28 + 0.15 * sqi); ctx.lineWidth = 1.3; for (let k = 0; k < 2; k++) { const qx = xm + 10 + k * 7; ctx.beginPath(); ctx.moveTo(qx, fy - r * 0.5); ctx.quadraticCurveTo(qx + 3, fy, qx, fy + r * 0.45); ctx.stroke(); }
        // the contact shadow of the finger above (a soft band along the top edge)
        if (i > 0) { ctx.fillStyle = lg(ctx, 0, fy - r, 0, fy - r + 9, [[0, col(_dk(base, 0.5), 0.45)], [1, col(base, 0)]]); ctx.fillRect(xm - 30, fy - r - 2, x0 - xm + 60, 12); }
        ctx.restore();
        // the MCP knuckle: the bump at the lateral end, catching the light; pale and hard in a squeeze
        ctx.fillStyle = rg(ctx, x0 - 2, fy - r * 0.15, 1, r * 1.05, [[0, col(mix(base, pale, 0.35 + 0.5 * sqi), 0.95)], [0.7, col(base, 0.6)], [1, col(base, 0)]]); ellipse(ctx, x0 - 2, fy - r * 0.1, r * 0.95, r * 1.0); ctx.fill();
        ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x0 - 2, fy, r * 1.02, -1.25, 1.25); ctx.stroke();
    }
    // ---- the thumb: its tip and nail over the index finger's bend at the medial edge (pressing in a squeeze)
    { const tx = -sw + 10 - 4 * sq, ty = -62 + 3 * sq;
      draw(() => { ctx.moveTo(tx + 34, ty - 18); ctx.bezierCurveTo(tx + 10, ty - 26, tx - 20, ty - 18, tx - 24, ty - 2); ctx.bezierCurveTo(tx - 26, ty + 12, tx - 8, ty + 16, tx + 10, ty + 10); ctx.bezierCurveTo(tx + 24, ty + 6, tx + 36, ty + 2, tx + 40, ty - 6); ctx.closePath(); },
          lg(ctx, 0, ty - 24, 0, ty + 14, [[0, col(mix(base, S.light, 0.3))], [1, col(_dk(base, 0.14))]]));
      ctx.fillStyle = col(mix(base, '#f6d6ce', 0.55)); ctx.beginPath(); ctx.ellipse(tx - 12, ty - 4, 11, 8, -0.25, 0, TAU); ctx.fill(); ctx.strokeStyle = col(_dk(base, 0.3), 0.45); ctx.lineWidth = 1.3; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(tx - 14, ty - 7, 5, 2.5, -0.25, 0, TAU); ctx.fill(); }
    // ---- the cuff: a ribbed hoodie cuff over the wrist, bunched
    if (o.cuff) { const cc = o.cuff, c0 = [Wx + ux * 26, Wy + uy * 26]; ctx.save(); ctx.translate(c0[0], c0[1]); ctx.rotate(wd - Math.PI / 2);   // local: +y along the forearm
        const cuff = () => { ctx.moveTo(-ww - 8, -16); ctx.bezierCurveTo(-ww * 0.4, -26, ww * 0.4, -24, ww + 8, -14); ctx.lineTo(ww + 12, 46); ctx.bezierCurveTo(ww * 0.4, 52, -ww * 0.4, 52, -ww - 12, 44); ctx.closePath(); };
        draw(cuff, lg(ctx, -ww, 0, ww, 0, [[0, col(_dk(cc, 0.28))], [0.55, col(cc)], [1, col(_lt(cc, 0.08))]])); ctx.save(); ctx.beginPath(); cuff(); ctx.clip();
        ctx.strokeStyle = col(_dk(cc, 0.4), 0.45); ctx.lineWidth = 2; for (let k = -6; k <= 6; k++) { const xx = k * 7; ctx.beginPath(); ctx.moveTo(xx * 1.1, -30); ctx.lineTo(xx * 1.2, 56); ctx.stroke(); }   // the rib
        ctx.fillStyle = lg(ctx, 0, -20, 0, -4, [[0, col(_lt(cc, 0.2), 0.45)], [1, col(cc, 0)]]); ctx.fillRect(-60, -30, 120, 30);   // its rolled edge catches the light
        ctx.fillStyle = lg(ctx, 0, 30, 0, 56, [[0, col(_dk(cc, 0.4), 0)], [1, col(_dk(cc, 0.4), 0.5)]]); ctx.fillRect(-60, 20, 120, 40); ctx.restore(); ctx.restore(); }
    ctx.restore();
    const toS = (px, py) => { const X = px * s * sd, Y = py * s, c = Math.cos(rot), n_ = Math.sin(rot); return [x + X * c - Y * n_, y + X * n_ + Y * c]; };
    return { wrist: toS(Wx + ux * 40, Wy + uy * 40), cuffEnd: toS(Wx + ux * 70, Wy + uy * 70), dir: Math.atan2(Math.sin(rot) * sd * ux + Math.cos(rot) * uy, Math.cos(rot) * sd * ux - Math.sin(rot) * uy) };
}

// a hand drawn by cvHand2 with the right chirality: cvArm2 hands the screen side to the hand (a figure facing the lens
// gets a left hand on its screen-left arm); handFn draws his right hand there instead. o: cvHand2 options + bend
// (radians the fingers turn off the forearm's line, + clockwise) and side (+1 right hand).
const SA2C_FLAT = { f: [0.13, 0.12, 0.15, 0.19], sp: 0.0, th: { abd: 0.3, opp: 0.06, flex: 0.1 } };   // a hand laid flat (on the chest): fingers straight and together
const SA2C_HANG = { f: [0.3, 0.35, 0.4, 0.46], sp: 0.035, th: { abd: 0.26, opp: 0.2, flex: 0.26 } };   // a hanging hand: fingers loosely curled together
function sa2cHandFn(S, Lt, o = {}) {
    return (c, A) => cvHand2(c, A.wx + A.fwdx * 6 * (o.s ?? 1), A.wy + A.fwdy * 6 * (o.s ?? 1), o.s ?? 1, o.rot ?? (Math.atan2(A.fwdx, -A.fwdy) + (o.bend || 0)), o.side ?? 1, S, Lt, Object.assign({ size: 1 }, o));
}
// V3: a giggle hand (fingers loosely curled and together, the thumb tucked) and a placer: the wrist position that puts
// the hand's chosen point ('knuckles' | 'tips' | 'palm' | 'pinch') on a target, for a hand drawn with rot/side/o
const S3B_CURL = { f: [0.16, 0.18, 0.22, 0.28], sp: 0.0, th: { abd: 0.25, opp: 0.3, flex: 0.3 } };
function s3bHandPlace(target, at, s, rot, side, S, Lt, ho) {
    const sc = pooled('s3bHandScr', 8, 8).getContext('2d'), h = cvHand2(sc, 0, 0, s, rot, side, S, Lt, ho);
    const g = at === 'palm' ? h.palm : at === 'knuckles' ? sbAvg3(h.knuckles) : at === 'tips' ? sbAvg3(h.tips) : h.pinch;
    return [target[0] - g[0], target[1] - g[1]];
}
const sbAvg3 = a => [a.reduce((q, p) => q + p[0], 0) / a.length, a.reduce((q, p) => q + p[1], 0) / a.length];
// ---------------------------------------------------------------- the walk (stateless): Noah walks toward -z down the
// corridor, a step on every kick from 12.174; he has just passed the girls at the lockers (they are behind him)
const SA2C_T0 = 12.1739, SA2C_NX = 0.22, SA2C_GZ = 7.55;   // the girls stand at the left lockers around z = 7.15
const sa2cNZ = t => 5.6 - 1.2 * (t - SA2C_T0);
function sa2cGait(t, slow = 0) {
    const st = (t - SA2C_T0) / BM.beat, k = Math.floor(st), ph = st - k;
    const h = -Math.cos(TAU * (ph - 0.14));                  // -1 low (just after the contact: weight acceptance) .. +1 high (mid-stance)
    const lat = Math.sin(Math.PI * (st - 0.1));               // + over his left foot (screen right)
    const yawB = Math.cos(Math.PI * (st + 0.06));             // + chest toward screen right (his right shoulder forward) at a left contact
    const arm = Math.cos(Math.PI * (st - 0.08));              // his right arm forward (+) at a left contact
    const hit = Math.exp(-ph / 0.07) * (ph < 0.5 ? 1 : 0);    // the impact of the contact
    // the pack: a damped pendulum driven by the body's height (it lags, overshoots, the straps take the load)
    const bodyY = tt => -Math.cos(TAU * ((((tt - SA2C_T0) / BM.beat) % 1 + 1) % 1 - 0.14));
    const packY = cvFollow(bodyY, t, 2.4, 0.3, 1.2, 30), packD = packY - h;   // + : the pack sits lower than the body wants (straps tight)
    const latF = cvFollow(tt => Math.sin(Math.PI * ((tt - SA2C_T0) / BM.beat - 0.1)), t, 1.6, 0.35, 1.4, 30);
    return { st, k, ph, h, lat, yawB, arm, hit, packD, packY, latF, stance: k % 2 === 0 ? 'L' : 'R' };
}
// people around the corridor in this sequence (the V1 stations, moved clear of the girls)
function sa2cBackPeople(t) {
    const K = SA_COR_CAST, L = [], T0 = SA2C_T0;
    const add = (P, X, Z, hd, life, arms, o = {}) => L.push(Object.assign({ P, X, Z, hd, life, arms }, o));
    add(K.b1, -0.98, 9.7, 2.2, { talk: 1 }, SA_ARMS.gesture(t, 1), { pack: true });
    add(K.g3, -0.4, 10.15, -2.15, { listen: 1 }, SA_ARMS.books());
    add(K.b6, 1.12, 8.4, -2.3, { phone: 1 }, SA_ARMS.phone(), { phone: '#3a6ac8' });
    add(K.g7, -0.95, 12.4, 2.0, { talk: 1 }, SA_ARMS.crossed());
    add(K.b8, -0.35, 12.95, -2.0, { listen: 1 }, SA_ARMS.pockets());
    add(K.g5, 1.05, 11.6, -1.9, {}, SA_ARMS.hang(), { lookX: -0.4 });
    add(K.teach, -0.98, 19.7, 2.1, { talk: 1 }, SA_ARMS.books());
    add(K.b12, -0.42, 20.2, -2.1, { listen: 1 }, SA_ARMS.pockets(), { pack: true });
    add(K.g9, 0.55, 22.6, Math.PI - 0.2, { talk: 1 }, SA_ARMS.hang());
    add(K.b4, 1.0, 22.3, Math.PI + 0.5, { listen: 1 }, SA_ARMS.pockets());
    add(K.b10, 0.75, 17.6 - 1.1 * (t - T0), Math.PI, {}, SA_ARMS.strap(1), { walk: { dir: -1, v: 1.1, t0: T0 + BM.beat * 0.5, z0: 17.6 }, pack: true });
    add(K.g11, -0.35, 15.2 - 1.0 * (t - T0), Math.PI + 0.1, {}, SA_ARMS.phone(), { walk: { dir: -1, v: 1.0, t0: T0, z0: 15.2 }, phone: '#e85a8a', life2: { phone: 1 } });
    return L;
}
// one person of a station list (as V1's saCorPerson, with this sequence's clock for the walkers)
// V3: everyone standing has their own idle (s3bIdle): a slow weight shift from foot to foot with the hip following,
// a small turn of the chest, a head that tips and settles, each on its own seeded clock (never in sync)
function s3bIdle(seed, t, k = 1) {
    const r = rngFrom(seed * 53 + 11), per = 3.2 + r() * 2.6, ph = r() * TAU, w = Math.sin(TAU * t / per + ph), sh = smooth(clamp(0.5 + 0.9 * w));
    return { weight: k * (lerp(-0.45, 0.45, sh)), hipX: k * 10 * (sh - 0.5), bodyYaw: k * 0.05 * Math.sin(t * (0.7 + 0.4 * r()) + ph * 2), roll: k * 0.025 * Math.sin(t * (0.9 + 0.5 * r()) + ph), pitch: k * 0.03 * Math.sin(t * (1.1 + 0.6 * r()) + ph * 3) };
}
function sa2cPerson(ctx, C, p, t, Lt) {
    const life = Object.assign(saLife(p.P.seed, t, p.life), p.lookX !== undefined ? { lookX: p.lookX } : {}, p.life2 ? saLife(p.P.seed, t, p.life2) : {});
    const o = { armsFn: p.arms, pack: p.pack };
    if (!p.walk && p.idle !== false) { const I = s3bIdle(p.P.seed, t, p.idleK ?? 1); o.fo = { weight: I.weight, hipX: I.hipX, legs: { L: { th: 0.02, kn: 0.04 + 0.14 * Math.max(0, I.weight), fd: -0.35, fa: 0.1 * Math.max(0, I.weight) }, R: { th: -0.04, kn: 0.04 + 0.14 * Math.max(0, -I.weight), fd: 0.4, fa: 0.1 * Math.max(0, -I.weight) } } }; life.bodyYaw = (life.bodyYaw || 0) + I.bodyYaw; life.roll = (life.roll || 0) + I.roll; life.pitch = (life.pitch || 0) + I.pitch; }
    if (p.ex) Object.assign(life, p.ex(t, life));
    if (p.headK !== undefined) o.headK = typeof p.headK === 'function' ? p.headK(t) : p.headK;
    if (p.walk) { const Wl = saWalkLegs(t, p.walk.t0), b = Wl.bob; o.fo = { legs: Wl.legs, weight: Wl.weight, hipX: 0 }; life.breath = 0.3 * b;
        const k = Math.floor((t - p.walk.t0) / BM.beat), tc = p.walk.t0 + k * BM.beat, zc = p.walk.z0 + p.walk.dir * p.walk.v * (tc - (p.walk.ref ?? SA2C_T0)) + p.walk.dir * 0.32;
        const fb = saP(C, p.X, 0, p.Z), fc = saP(C, p.X, 0, zc); o.anchor = [fb[0], fc[1]]; o.eyeY = (p.P.female ? 1.53 : 1.6) + 0.02 * b; }
    if (p.phone) o.after = (hp, s) => saPhoneAt(ctx, hp[0], hp[1] + 690 * s, s, 0, p.phone);
    return saFigAt(ctx, C, p.X, p.Z, p.hd, p.P, life, Lt, t, o);
}
// the n people nearest the lens (for the heavily blurred backgrounds, where the far ones are only colour)
function sa2cNear(C, list, n) { return list.map(p => ({ p, d: saToCam(C, p.X, 1, p.Z)[2] })).filter(q => q.d > 0.4).sort((a, b) => a.d - b.d).slice(0, n).map(q => q.p); }
function sa2cPeople(ctx, C, list, t, Lt) {
    const L = list.map(p => ({ p, d: saToCam(C, p.X, 1, p.Z)[2] })).filter(q => q.d > 0.4).sort((a, b) => b.d - a.d);
    for (const q of L) q.p.draw ? q.p.draw(ctx, C, t, Lt) : sa2cPerson(ctx, C, q.p, t, Lt);
}
// ---------------------------------------------------------------- the girls' performance (one clock for every shot)
// 12.17-13.04 heads together over the phone, a first giggle; 13.04-13.48 the clip lands: Zoe points, both crack up;
// 13.478 the burst (on the gated stutter, 32nds 13.478 + k * 0.0543): syllables on alternate 32nds (each mouth shape
// holds >= 6 frames), Zoe and Lily one 32nd apart; ~13.75 Lily's eyes happen to flick up toward the corridor;
// 13.9-15 the laugh decays into giggles, Lily back to the screen, Zoe wiping an eye.
const SA2C_STUT = 13.4783, SA2C_32 = BM.s16 / 2;
function sa2cLaughEnv(t, who) {
    // V3 (the brief: "more natural and less exaggerated"): the burst is a few shaking breaths, not a machine-gun "ha";
    // the syllables thin out and drift off the grid (each girl on her own clock), the strength settles into giggles
    const off = who === 'lily' ? SA2C_32 : 0, syl = [], sp = who === 'lily' ? [0, 1, 2, 3.4, 5, 7, 9.6, 12.5] : [0, 1, 2.2, 3.5, 5.2, 7.4, 10, 13.2];
    for (const k of sp) syl.push(SA2C_STUT + off + k * BM.s16);
    let kick = 0; for (let i = 0; i < syl.length; i++) { const u = t - syl[i], g = 1 - 0.07 * i; if (u > -0.02 && u < 0.3) kick = Math.max(kick, g * (u < 0 ? (u + 0.02) / 0.02 : Math.exp(-u / 0.085))); }
    const pre = who === 'zoe' ? clamp((t - 13.2) / 0.25) : clamp((t - 13.28) / 0.22);          // cracking up before the burst
    const burst = easeOut(clamp((t - (SA2C_STUT + off)) / 0.06), 2);
    const decay = 1 - 0.5 * clamp((t - 13.85) / 0.9);
    const v = clamp(Math.max(0.35 * pre, 0.85 * burst * decay));                                   // the laugh's strength
    return { v, kick: kick * burst * decay, pre };
}
function sa2cGirlEx(t, who, o = {}) {
    const P = who === 'zoe' ? SA2C_ZOE : SA2C_LILY, L = sa2cLaughEnv(t, who), v = L.v, kk = L.kick, side = who === 'zoe' ? 1 : -1;
    const e = saLife(P.seed, t, {});
    const giggle = t < 13.2 ? clamp((t - 12.75) / 0.3) * 0.3 * (0.5 + 0.5 * Math.sin((t - 12.75) * 19 + side)) : 0;   // a first giggle at the clip's set-up
    // a real laugh at a phone: the smile and the cheeks do the work, the mouth opens only a little on each breath,
    // the head stays down toward the screen (their attention is the clip and each other)
    Object.assign(e, { smile: clamp(0.3 + 0.62 * v + giggle), cheek: clamp(0.2 + 0.6 * v), squint: clamp(0.12 + 0.42 * v), jaw: clamp(0.06 * giggle + v * (0.13 + 0.14 * kk)), shut: 0, lg: clamp(v * 0.85 + giggle),
        eyeSm: clamp(v * (0.42 + 0.2 * kk)), browUp: 0.12 + 0.16 * v, browIn: 0.05, talk: 0, shoulders: clamp(0.1 * v + 0.32 * kk),
        pitch: (o.pitch0 ?? 0.45) * (1 - 0.45 * v) - 0.05 * v + 0.035 * kk, roll: side * 0.04 * v + 0.01 * side * kk, lookY: (o.lookY0 ?? 0.85) * (1 - 0.15 * v), lookX: o.lookX0 ?? 0, blink: 0 });
    if (t > 13.62 && t < 13.68) e.blink = Math.sin((t - 13.62) / 0.06 * Math.PI) * 0.6;
    return e;
}
// ---------------------------------------------------------------- light in the corridor: the sun through the windows
// (bright slants on the floor and up the lockers), motes in the beams, a falloff toward the far end
function sa2cSunPools(ctx, C, t, k = 1) {
    // the sun through each window lands as three bright panes (the mullions leave real gaps), slanting from the right
    // wall across the floor and climbing the locker fronts; each pane fades away from the wall
    const R = SA_COR; ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const [za, zb] of SA_COR_WIN) for (let q = 0; q < 3; q++) {
        const z0 = lerp(za, zb, q / 3) + 0.05, z1 = lerp(za, zb, (q + 1) / 3) - 0.05;
        const pts = [[R.x1 - 0.02, 0.004, z0 + 0.2], [R.x1 - 0.02, 0.004, z1 + 0.2], [R.x0 + 0.45, 0.004, z1 + 1.55], [R.x0 + 0.45, 0.004, z0 + 1.55]];
        const a = saP(C, R.x1, 0, (z0 + z1) / 2 + 0.2), b = saP(C, R.x0 + 0.45, 0, (z0 + z1) / 2 + 1.55); if (a[2] < 0.15 && b[2] < 0.15) continue;
        if (!saPath(ctx, C, pts)) continue;
        ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, col('#ffe9c0', 0.5 * k)], [0.55, col('#ffe4b4', 0.36 * k)], [1, col('#ffe0b0', 0.12 * k)]]); ctx.fill();
        // its edge a little hotter (the sun's crisp border), its far end climbing the lockers
        ctx.strokeStyle = col('#fff2d8', 0.12 * k); ctx.lineWidth = Math.max(1, 6 / Math.max(0.5, a[2])); ctx.stroke();
        const up = [[R.x0 + 0.43, 0.0, z1 + 1.55], [R.x0 + 0.43, 0.0, z0 + 1.55], [R.x0 + 0.43, 0.62, z0 + 2.15], [R.x0 + 0.43, 0.62, z1 + 2.15]];
        if (saPath(ctx, C, up)) { const p = saP(C, R.x0 + 0.43, 0.2, (z0 + z1) / 2 + 1.75), p2 = saP(C, R.x0 + 0.43, 0.62, (z0 + z1) / 2 + 2.15);
            ctx.fillStyle = lg(ctx, p[0], p[1], p2[0], p2[1], [[0, col('#ffe4b8', 0.3 * k)], [1, col('#ffe4b8', 0.05 * k)]]); ctx.fill(); } }
    ctx.restore();
}
function sa2cBeams(ctx, C, t, k = 1) {   // the sun shafts: thin screen-blended sheets from each window to its floor slant
    const R = SA_COR; ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const [za, zb] of SA_COR_WIN) for (let q = 0; q < 5; q++) { const z = lerp(za + 0.15, zb - 0.15, (q + 0.5) / 5), wob = 0.6 + 0.4 * Math.sin(t * 0.9 + q * 1.7 + za);
        const A = [R.x1 - 0.01, 2.4, z], B = [R.x1 - 0.01, 1.15, z], Cc = [R.x1 - 1.1, 0.02, z + 0.72], D = [R.x0 + 0.55, 0.02, z + 1.45];
        const a = saP(C, A[0], A[1], A[2]), d = saP(C, (Cc[0] + D[0]) / 2, 0.02, (Cc[2] + D[2]) / 2); if (a[2] < 0.25 || d[2] < 0.25) continue;
        if (!saPath(ctx, C, [A, D, Cc, B])) continue;
        const near = clamp((a[2] - 0.6) / 1.5);   // a sheet right at the lens would wash the frame: fade it in with distance
        ctx.fillStyle = lg(ctx, a[0], a[1], d[0], d[1], [[0, col('#fff0d0', 0.085 * k * wob * near)], [0.55, col('#ffe8c4', 0.05 * k * wob * near)], [1, col('#ffe8c4', 0)]]); ctx.fill(); }
    ctx.restore();
}
function sa2cMotes(ctx, C, t, n = 70, k = 1) {   // dust in the sun beams (world points drifting, screen-blended)
    const r = rngFrom(9171); ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < n; i++) { const X = lerp(-0.6, 1.45, r()), Y = lerp(0.6, 2.4, r()), Z = lerp(C.pos[2] + 0.4, C.pos[2] + 6, r()), ph = r() * TAU, sp = 0.05 + r() * 0.08;
        const p = saP(C, X + Math.sin(t * 0.7 + ph) * 0.05, Y + ((t * sp + ph) % 1) * 0.08 - 0.04, Z); if (p[2] < 0.3) continue;
        const rr = Math.max(0.8, 5 / p[2]), a = 0.5 * k * (0.5 + 0.5 * Math.sin(t * 2.3 + ph)) * clamp((X + 0.2) / 1.2);
        ctx.fillStyle = rg(ctx, p[0], p[1], 0.3, rr * 2.2, [[0, col('#fff2d8', a)], [1, col('#fff2d8', 0)]]); ellipse(ctx, p[0], p[1], rr * 2.2, rr * 2.2); ctx.fill(); }
    ctx.restore();
}
function sa2cFalloff(ctx, C, k = 1) {   // the far end of the corridor a little dimmer and hazier (atmospheric depth)
    const v = saP(C, 0, 1.4, C.pos[2] + 14); if (v[2] < 0.5) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = rg(ctx, v[0], v[1], 10, 700, [[0, col('#e8ecf4', 0.16 * k)], [1, col('#e8ecf4', 0)]]); ctx.fillRect(0, 0, W, H); ctx.restore();
}

// ---------------------------------------------------------------- Noah: the strap and the fist on his left side
// (screen right when he faces the lens). Drawn after the body: the strap (full), the arm (from the socket, the
// forearm crossing in front of the lower strap), the shoulder cap over the arm's root, the strap again above the fist
// (over the cap), the fist. g: {sq, pull, u (where on the strap), rot, tremor}
function sa2cNoahGrip(ctx, hp, s, e, Lt, t, g = {}) {
    const P = SA_NOAH, sd = 1, o = { kind: g.kind || 'teen' }, G = saStrapGeo(hp[0], hp[1], s, P, e, o, sd), sq = clamp(g.sq || 0), pull = (g.pull || 0) * s;
    const fu = g.u ?? 1.15, tr = g.tremor ? saTremor(t, g.tremor, 31) : { x: 0, y: 0, r: 0 }, fs = s * (g.size || 1);
    const fpt = g.fpt ? [g.fpt[0] + tr.x * s, g.fpt[1] + pull + tr.y * s] : [lerp(G.shp[0], G.mid[0], 1) + (G.low[0] - G.mid[0]) * (fu - 0.5) * 0.4 + tr.x * s, lerp(G.mid[1], G.low[1], fu - 0.5) + pull + tr.y * s];
    const top = [G.top, G.shp, [lerp(G.shp[0], fpt[0], 0.5), lerp(G.shp[1], fpt[1], 0.5) + pull * 0.3], fpt];
    const below = [[fpt[0] + (G.low[0] - G.mid[0]) * 0.5 * (fs / s), fpt[1] + 110 * fs], [fpt[0] + (G.low[0] - G.mid[0]) * (fs / s) + 6 * fs, fpt[1] + 300 * fs + pull * 0.5]];
    const pts = top.concat(below), w = 30 * s, tap = (g.size || 1);   // (a fist nearer the lens: the strap widens toward it)
    const rot = (g.rot ?? 0.06) + Math.atan2(G.low[0] - G.shp[0], G.low[1] - G.shp[1]) * -0.6 + tr.r;
    const pin = { y: fpt[1], k: sq, x: fpt[0], h: 74 * fs, r: 90 * fs };
    sa2cStrap(ctx, pts, w, s, Lt, { pinch: pin, taper: tap });
    // the arm: socket -> elbow (low, out to the side) -> the wrist under the fist's cuff
    const sk = cv2Socket(hp[0], hp[1], s, P, e, o, sd), wr = sa2cFistWrist(fpt[0], fpt[1], fs, rot, sd, { sq, k: 70 });
    const el = g.elbow || [sk[0] + sd * (132 - 16 * sq) * s, sk[1] + (500 - 30 * sq) * s];
    cvArm2(ctx, sk[0], sk[1], wr[0], wr[1], s * (g.armS || 1), sd, P, Lt, { sleeve: 'hoodie', col: P.hoodCol, elbow: el, noHand: true, kind: 'teen' });
    cv2Caps(ctx, hp[0], hp[1], s, P, e, Lt, t, o, [sd]);
    ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 2e4, fpt[1] + 1e4); ctx.clip(); sa2cStrap(ctx, top.concat([[fpt[0], fpt[1] + 60 * fs]]), w, s, Lt, { pinch: pin, taper: lerp(1, tap, 4 / 5) }); ctx.restore();
    // the fist's contact shadow on the strap and the hoodie, then the fist
    saContactShadow(ctx, fpt[0] + 12 * fs, fpt[1] + 26 * fs, 80 * fs, 66 * fs, 0.32, Math.max(2, 10 * fs));
    sa2cFist(ctx, fpt[0], fpt[1], fs, rot, sd, P.skin, Lt, { sq, cuff: P.hoodCol, sqF: g.sqF });
    return { fist: fpt, G, sk, el, wr };
}
// Noah walking (whole figure, framed waist-up by the camera), with the pack on a lagged pendulum and his left fist on
// the strap; ex his face; o.grip {sq, pull}
function sa2cNoahWalk(ctx, C, t, ex, Lt, o = {}) {
    const P = SA_NOAH, g = sa2cGait(t), Z = sa2cNZ(t), X = SA2C_NX + 0.018 * g.lat;
    const Wl = saWalkLegs(t, SA2C_T0, { amp: 0.92 });
    const e = Object.assign({ breath: 0.25 * g.h, roll: 0.022 * g.latF + 0.008 * g.hit, bodyYaw: 0.07 * g.yawB, yaw: -0.03 * g.yawB }, ex);
    e.pitch = (ex.pitch || 0) + 0.025 * g.hit - 0.01 * g.h;   // the head nods a touch on each contact (stabilised: small)
    const ft = saP(C, X, 0, Z), ey = saP(C, X, 1.6 - 0.017 * g.h, Z); if (ft[2] < 0.25) return null;
    const hc = saHead(C.pos[0] - X, C.pos[2] - Z), rel = -saWrap(Math.PI - hc) * 0.85;
    e.yaw = clamp(rel + (e.yaw || 0), -0.5, 0.5);
    const fo = { bodyYaw: clamp(rel * 0.9 + e.bodyYaw, -0.6, 0.6), legs: Wl.legs, weight: Wl.weight * 0.8, hipX: 10 * g.lat, ex: e };
    const S = cvFig2Solve(P, fo), s = (ft[1] - ey[1]) / S.low, fx = ft[0] + g.lat * 6 * s, fy = ft[1], hp = [fx, fy - S.low * s];
    e.bodyYaw = S.by;
    // his right arm swings (forward on his left contact): the wrist rises and comes in as it comes toward the lens
    const sw = g.arm, sk = cv2Socket(hp[0], hp[1], s, P, e, { kind: S.G.kind }, -1);
    fo.arms = { L: { w: [sk[0] - (14 - 14 * sw) * s, sk[1] + (905 - 90 * Math.max(0, sw) - 30 * Math.max(0, -sw)) * s], elbow: [sk[0] - (40 - 12 * sw) * s, sk[1] + (480 - 30 * Math.max(0, sw)) * s], handFn: sa2cHandFn(P.skin, Lt, { pose: SA2C_HANG, roll: 1.5 - 0.15 * sw, pitch: 0.2 * sw, size: 1.08, bend: 0.1 }) }, R: false };
    // the pack: its top behind the shoulders rides the pendulum (lower and later than the body), a little side-sway
    ctx.save(); ctx.translate((g.latF - g.lat) * 14 * s, g.packD * 16 * s); saPackTop(ctx, hp[0], hp[1], s, P, e, Lt, { kind: S.G.kind }); ctx.restore();
    const out = {}; fo.out = out; cvFig2(ctx, fx, fy, s, P, fo, Lt, t);
    // the far strap (screen left): loaded and slack with the pack
    saStraps(ctx, hp[0], hp[1], s, P, e, Lt, t, { kind: S.G.kind, pull: { L: 0.15 + 0.35 * clamp(g.packD), R: 0 } }, [-1]);
    const gr = Object.assign({ kind: S.G.kind, sq: 0.55, pull: 4 + 14 * clamp(g.packD) }, o.grip || {});
    const G = sa2cNoahGrip(ctx, hp, s, e, Lt, t, gr);
    return { s, e, hp, out, G, g };
}
// the girls as figures (background in 10 and 12): Lily holds the phone low, Zoe leans in to see it
function sa2cGirlsFig(ctx, C, t, Lt) {
    const lilyEx = sa2cGirlEx(t, 'lily'), zoeEx = sa2cGirlEx(t, 'zoe');
    // V3: they look up at each other mid-laugh (13.70-14.05), then back to the screen; never toward the corridor
    { const k = easeOut(clamp((t - 13.70) / 0.08), 2) * (1 - easeInOut(clamp((t - 14.02) / 0.16), 2));
      lilyEx.lookX = lerp(lilyEx.lookX, 0.75, k); lilyEx.lookY = lerp(lilyEx.lookY, 0.05, k); lilyEx.yaw = (lilyEx.yaw || 0) + 0.22 * k; lilyEx.pitch = lerp(lilyEx.pitch, 0.08, k * 0.7);
      zoeEx.lookX = lerp(zoeEx.lookX, -0.7, k); zoeEx.lookY = lerp(zoeEx.lookY, 0.05, k); zoeEx.yaw = (zoeEx.yaw || 0) - 0.2 * k; zoeEx.pitch = lerp(zoeEx.pitch, 0.1, k * 0.7); }
    const list = [
        { P: SA2C_LILY, X: -0.85, Z: SA2C_GZ - 0.2, draw: (c, CC, tt, L) => saFigAt(c, CC, -0.85, SA2C_GZ - 0.2, 2.5, SA2C_LILY, lilyEx, L, tt, { armsFn: SA_ARMS.phone(), after: (hp, s) => saPhoneAt(c, hp[0], hp[1] + 690 * s, s, 0.05, '#bfe3c8') }) },
        { P: SA2C_ZOE, X: -0.55, Z: SA2C_GZ + 0.25, draw: (c, CC, tt, L) => saFigAt(c, CC, -0.55, SA2C_GZ + 0.25, 2.9, SA2C_ZOE, zoeEx, L, tt, { armsFn: (hp, s) => ({ L: { w: [hp[0] - 120 * s, hp[1] + 800 * s], elbow: [hp[0] - 300 * s, hp[1] + 860 * s], hand: { pose: 'point', roll: 0.6 }, handRot: 1.2 }, R: { w: [hp[0] + 150 * s, hp[1] + 1020 * s], elbow: [hp[0] + 320 * s, hp[1] + 760 * s], noHand: true } }) }) } ];
    return list;
}

// ============================================================================ the shots
saClearShots(12.17, 15.0);
// ---------------------------------------------------------------- 10 (12.174-13.043): the walk. The camera backs up
// ahead of him; steps on the kicks (12.174, 12.609); the girls at the lockers behind him, heads over a phone
shot(12.1739, 13.0435, (ctx, lt, t) => {
    const Lt = LT_SA_COR, Z = sa2cNZ(t), g = sa2cGait(t), dr = saDrift(t, 0.012, 5);
    const C = saCam({ pos: [SA2C_NX - 0.05 + dr.x, 1.45 + 0.004 * g.h, Z - 1.3 - 0.04 * lt], yaw: -0.08, pitch: -0.02, f: 1830, cy: 800, roll: 0.004 * g.latF });
    saBlurLayer(ctx, 'c10', 2.6, x => { saCorridor(x, C, t, { openB: { i: 7, k: 1, a: 1 } }); sa2cSunPools(x, C, t, 1.45); sa2cFalloff(x, C, 0.8); sa2cBeams(x, C, t, 1.2);
        sa2cPeople(x, C, sa2cBackPeople(t).concat(sa2cGirlsFig(x, C, t, LT_SA_COR)), t, Lt); });
    sa2cMotes(ctx, C, t, 60, 0.8);
    const look = saGaze(t, [[12.17, 0.06, 0.32], [12.5, -0.18, 0.22], [12.66, 0.08, 0.38], [12.93, -0.34, 0.12]]);
    const ex = Object.assign({}, SA_EX.anxious, { lookX: look[0], lookY: look[1], pitch: 0.09, browIn: 0.55, press: 0.42, shoulders: 0.45, hunch: 0.3, blink: saBlink(t, [12.44, 12.93]) });
    sa2cNoahWalk(ctx, C, t, ex, Lt, { grip: { sq: 0.5 + 0.12 * g.hit } });
    // a soft key wash from the windows (screen right), the floor bounce under the frame
    saKeyWash(ctx, Math.PI, 0.35, '#ffe8c8', '#1c2030');
}, { post: { grade: SA_GRADE.school, vig: 0.85, grain: 0.06 } });

// ============================================================================ the phone: its face, the clip, hands
const SA2C_MINT = '#bfe3c8';
// the cat of the clip, parametric (clip units ~1 mm; y down). K: S shoulder, H hip, hd head centre, face (-1 looks
// left), ears (0 up .. 1 flat back), eye (1 open .. 0 a squeezed line), legs [far front, far hind, near front, near
// hind] each a point list root -> paw, tail a point list from the hip
function sa2cCatDraw(ctx, K) {
    const ink = '#3a2210', fur = '#ea9442', furD = '#c06a2c', furL = '#f6b56a', cream = '#f8e0bc';
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const line = (L, w, c, close) => { if (L.length > 2) smoothPath(ctx, L, false, 0.5); else { ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); ctx.lineTo(L[1][0], L[1][1]); }
        ctx.strokeStyle = ink; ctx.lineWidth = w + 2.4; ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); };
    const paw = (p, w, c) => { ctx.fillStyle = c; ctx.strokeStyle = ink; ctx.lineWidth = 1.2; ellipse(ctx, p[0], p[1], w * 0.64, w * 0.52); ctx.fill(); ctx.stroke(); };
    // the far legs, the tail
    for (const i of [0, 1]) { line(K.legs[i], i ? 6.2 : 5.2, furD); paw(K.legs[i][K.legs[i].length - 1], 6, furD); }
    line(K.tail, 5.6, fur); { ctx.strokeStyle = furD; ctx.lineWidth = 2; ctx.setLineDash([2.2, 3]); smoothPath(ctx, K.tail, false, 0.5); ctx.stroke(); ctx.setLineDash([]); }
    // the body: a capsule from the hip to the shoulder, the belly paler, tabby stripes across the back
    const S = K.S, H = K.H, dx = S[0] - H[0], dy = S[1] - H[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = -uy, ny = ux, r = K.r || 9;
    const up = ny < 0 ? 1 : -1;   // which normal points up the screen (the back)
    const body = () => { ctx.beginPath(); ctx.moveTo(H[0] + nx * r * up, H[1] + ny * r * up); ctx.bezierCurveTo(H[0] + nx * r * 1.25 * up + ux * d * 0.4, H[1] + ny * r * 1.25 * up + uy * d * 0.4, S[0] + nx * r * 1.1 * up - ux * d * 0.2, S[1] + ny * r * 1.1 * up - uy * d * 0.2, S[0] + nx * r * 0.9 * up, S[1] + ny * r * 0.9 * up);
        ctx.arc(S[0], S[1], r * 0.9, Math.atan2(ny * up, nx * up), Math.atan2(-ny * up, -nx * up), up < 0 ? false : true);
        ctx.bezierCurveTo(S[0] - nx * r * 0.9 * up - ux * d * 0.3, S[1] - ny * r * 0.9 * up - uy * d * 0.3, H[0] - nx * r * 1.05 * up + ux * d * 0.3, H[1] - ny * r * 1.05 * up + uy * d * 0.3, H[0] - nx * r * up, H[1] - ny * r * up);
        ctx.arc(H[0], H[1], r, Math.atan2(-ny * up, -nx * up), Math.atan2(ny * up, nx * up), up < 0 ? false : true); ctx.closePath(); };
    body(); ctx.fillStyle = lg(ctx, H[0] + nx * r * up, H[1] + ny * r * up, H[0] - nx * r * up, H[1] - ny * r * up, [[0, furL], [0.45, fur], [0.8, fur], [1, cream]]); ctx.fill();
    ctx.save(); body(); ctx.clip(); ctx.strokeStyle = col(furD, 0.85); ctx.lineWidth = 2.2;
    for (let k = 0; k < 5; k++) { const u = 0.12 + k * 0.19, px = lerp(H[0], S[0], u), py = lerp(H[1], S[1], u); ctx.beginPath(); ctx.moveTo(px + nx * r * 1.2 * up, py + ny * r * 1.2 * up); ctx.quadraticCurveTo(px + nx * r * 0.3 * up - ux * 2, py + ny * r * 0.3 * up - uy * 2, px + ux * 1.5, py + uy * 1.5); ctx.stroke(); }
    ctx.restore(); body(); ctx.strokeStyle = ink; ctx.lineWidth = 1.4; ctx.stroke();
    // the near legs over the body
    for (const i of [2, 3]) { line(K.legs[i], i === 3 ? 7 : 5.8, fur); paw(K.legs[i][K.legs[i].length - 1], 6.4, cream); }
    // the head: a round skull, cheeks, ears, a cream muzzle, eyes (open or squeezed), a pink nose
    const hd = K.hd, f = K.face ?? -1, ea = K.ears || 0;
    for (const e2 of [-1, 1]) { const bx = hd[0] + e2 * 4.4 + f * 0.8, by = hd[1] - 5.6, tipx = bx + e2 * (2 + 5 * ea) + f * 1.2, tipy = by - 7.5 + 5.5 * ea;
        ctx.beginPath(); ctx.moveTo(bx - 3.6, by + 1.5); ctx.lineTo(tipx, tipy); ctx.lineTo(bx + 3.6, by + 1.2); ctx.closePath(); ctx.fillStyle = fur; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.3; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx - 1.6, by + 0.6); ctx.lineTo(lerp(bx, tipx, 0.7), lerp(by, tipy, 0.7)); ctx.lineTo(bx + 1.6, by + 0.4); ctx.closePath(); ctx.fillStyle = '#f3a7a0'; ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(hd[0], hd[1], 8.6, 7.6, 0, 0, TAU); ctx.fillStyle = rg(ctx, hd[0] - 2, hd[1] - 3, 1, 10, [[0, furL], [1, fur]]); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.strokeStyle = col(furD, 0.9); ctx.lineWidth = 1.5; for (const k of [-2.2, 0, 2.2]) { ctx.beginPath(); ctx.moveTo(hd[0] + k + f * 0.6, hd[1] - 7); ctx.lineTo(hd[0] + k * 0.7 + f * 0.6, hd[1] - 3.6); ctx.stroke(); }
    const mz = [hd[0] + f * 3.2, hd[1] + 2.6]; ctx.fillStyle = cream; ellipse(ctx, mz[0], mz[1], 4.6, 3.4); ctx.fill();
    const ey = K.eye ?? 1;
    for (const e2 of [-1, 1]) { const ex_ = hd[0] + e2 * 3.3 + f * 2.2, ey_ = hd[1] - 1.2;
        if (ey > 0.2) { ctx.fillStyle = '#f2d36a'; ellipse(ctx, ex_, ey_, 1.9, 2.3 * ey); ctx.fill(); ctx.fillStyle = '#20140a'; ellipse(ctx, ex_ + f * 0.3, ey_, 0.9, 2.1 * ey); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ellipse(ctx, ex_ - 0.5, ey_ - 0.8, 0.5, 0.5); ctx.fill(); }
        else { ctx.strokeStyle = ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ex_ - 1.8, ey_ - 0.6); ctx.lineTo(ex_ + 1.8, ey_ + 0.4); ctx.stroke(); } }
    ctx.fillStyle = '#e8838a'; ctx.beginPath(); ctx.moveTo(mz[0] - 1.3, mz[1] - 1.6); ctx.lineTo(mz[0] + 1.3, mz[1] - 1.6); ctx.lineTo(mz[0], mz[1] - 0.2); ctx.closePath(); ctx.fill();
    if (K.mouth) { ctx.fillStyle = '#5a1e1e'; ellipse(ctx, mz[0], mz[1] + 1.4, 1.6, 1.6 * K.mouth); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.5; for (const e2 of [-1, 1]) for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(mz[0] + e2 * 2.4, mz[1] + k * 1.1); ctx.lineTo(mz[0] + e2 * 9, mz[1] - 1 + k * 2.4); ctx.stroke(); }
    ctx.restore();
}
// the cat by the clip's clock: on the counter (right), it wiggles, leaps for the top of the fridge (upper left),
// catches the edge with its front paws (13.30), pedals, loses it on the pluck (13.371), drops
const SA2C_CLIPK = { jump: 13.2, grab: 13.3, slip: 13.371, counter: 52, fridge: -58, edge: -16 };
function sa2cCatPose(t) {
    const Q = SA2C_CLIPK, cy = Q.counter, fy = Q.fridge, ex = Q.edge;
    const legs3 = (root, paw, bend) => [root, [lerp(root[0], paw[0], 0.5) + bend[0], lerp(root[1], paw[1], 0.5) + bend[1]], paw];
    if (t < Q.jump) {   // crouched, the butt wiggling, eyes on the target, tail tip flicking
        const w = Math.sin(t * 46) * 1.6 * clamp((t - 12.98) / 0.1), lo = clamp((t - 13.1) / 0.08) * 2.5;
        const S = [20, cy - 8 + lo * 0.4], H = [42 + w * 0.3, cy - 12 - lo + Math.abs(w) * 0.3];
        return { S, H, r: 8.6, hd: [10, cy - 15 + lo * 0.6], face: -1, ears: 0.15, eye: 1,
            legs: [legs3([S[0] + 2, S[1] + 3], [17, cy - 1], [-3, 0]), legs3([H[0] - 1, H[1] + 4], [40, cy - 1], [4, -2]), legs3([S[0] - 1, S[1] + 4], [13, cy - 1], [-2, 0]), legs3([H[0] - 3, H[1] + 5], [36 + w * 0.2, cy - 1], [6, -3])],
            tail: [[H[0] + 6, H[1]], [H[0] + 14, H[1] + 2], [H[0] + 20 + Math.sin(t * 23) * 2, H[1] - 6], [H[0] + 21 + Math.sin(t * 23 + 1) * 4, H[1] - 13]] };
    }
    if (t < Q.grab) {   // the leap: a ballistic arc, stretched out, the front legs reaching for the edge
        const u = clamp((t - Q.jump) / (Q.grab - Q.jump)), c = [lerp(28, ex - 2, u), lerp(cy - 14, fy + 12, u) - 26 * Math.sin(u * Math.PI)];
        const a = lerp(-0.5, -1.05, u), ux = -Math.cos(a), uy = Math.sin(a), len = 17 + 4 * Math.sin(u * Math.PI);
        const S = [c[0] + ux * len, c[1] + uy * len], H = [c[0] - ux * len, c[1] - uy * len];
        return { S, H, r: 8, hd: [S[0] + ux * 9 - 2, S[1] + uy * 9 - 4], face: -1, ears: 0.35, eye: 1,
            legs: [[S, [S[0] + ux * 14 - 2, S[1] + uy * 14 - 3]], [H, [H[0] - ux * 13 + 3, H[1] - uy * 13 + 6]], [[S[0] + 1, S[1] + 1], [S[0] + ux * 16, S[1] + uy * 16]], [[H[0] + 1, H[1] + 2], [H[0] - ux * 15 + 2, H[1] - uy * 15 + 8]]],
            tail: [[H[0] - ux * 4, H[1] - uy * 4 + 2], [H[0] - ux * 14 + 4, H[1] - uy * 14 + 6], [H[0] - ux * 24 + 10, H[1] - uy * 24 + 4]] };
    }
    // hanging from the edge, the hind legs pedalling; then the slip and the drop
    const hang = t - Q.grab, fall = Math.max(0, t - Q.slip), dy = 4 * hang + 900 * fall * fall, sp = Math.sin(hang * 70), sp2 = Math.sin(hang * 70 + 2.2);
    const grip = fall > 0 ? Math.min(14, fall * 260) : 0;
    const pa = [ex - 5, fy + grip * 0.6], pb = [ex - 12, fy + grip * 0.4];
    const S = [ex - 6, fy + 10 + dy], H = [ex - 3 + 2 * Math.sin(hang * 9), fy + 36 + dy];
    return { S, H, r: 8.4, hd: [ex - 10, fy + 2 + dy * 0.9], face: -1, ears: 0.9, eye: fall > 0 ? 1 : 0.15, mouth: fall > 0 ? 0.9 : 0.4,
        legs: [[S, [pb[0] + 1, pb[1] - 1]], legs3([H[0] - 2, H[1] + 2], [H[0] - 8 + sp2 * 6, H[1] + 13 - Math.abs(sp2) * 5], [-4, 0]), [[S[0] - 1, S[1] - 1], pa], legs3([H[0], H[1] + 3], [H[0] - 4 + sp * 7, H[1] + 14 - Math.abs(sp) * 6], [-5, 1])],
        tail: [[H[0] + 1, H[1] + 6], [H[0] + 8, H[1] + 14], [H[0] + 6 + Math.sin(hang * 30) * 5, H[1] + 24]] };
}
// the clip (a vertical video in a w x h box centred on 0): a warm kitchen, the counter (right), the fridge (left), a
// window; filmed handheld (the frame jolts when the cat jumps); then the app's interface over it
function sa2cClip(ctx, w, h, t) {
    const Q = SA2C_CLIPK, jolt = t > Q.jump ? Math.exp(-(t - Q.jump) / 0.06) * Math.sin((t - Q.jump) * 70) * 1.6 : 0, jolt2 = t > Q.slip ? Math.exp(-(t - Q.slip) / 0.05) * 2 : 0;
    ctx.save(); ctx.translate(jolt * 0.6, jolt + jolt2);
    // wall and window light
    ctx.fillStyle = lg(ctx, 0, -h / 2, 0, h / 2, [[0, '#f1e2c6'], [0.55, '#e9d2aa'], [1, '#d8bb8c']]); ctx.fillRect(-w, -h, w * 2, h * 2);
    ctx.fillStyle = '#fbf3e2'; ctx.fillRect(12, -122, 50, 62); ctx.fillStyle = lg(ctx, 12, -122, 62, -60, [[0, '#dff0ff'], [1, '#a8cde8']]); ctx.fillRect(15, -119, 44, 56);
    ctx.fillStyle = '#fbf3e2'; ctx.fillRect(35.5, -119, 3, 56); ctx.fillRect(15, -92, 44, 3);
    ctx.fillStyle = 'rgba(255,248,226,0.35)'; ctx.beginPath(); ctx.moveTo(15, -60); ctx.lineTo(59, -60); ctx.lineTo(30, 60); ctx.lineTo(-30, 60); ctx.closePath(); ctx.fill();
    // the fridge (left): tall, white, its top edge the target, a magnet, the handle
    ctx.fillStyle = lg(ctx, -72, 0, -16, 0, [[0, '#c9ced4'], [0.7, '#f1f3f5'], [1, '#dfe3e7']]); ctx.fillRect(-72, Q.fridge, 56, h);
    ctx.fillStyle = '#b9bec4'; ctx.fillRect(-72, Q.fridge - 1, 57, 3); ctx.fillStyle = '#9aa0a8'; ctx.fillRect(-22, Q.fridge + 30, 2.4, 40); ctx.fillRect(-22, Q.fridge + 92, 2.4, 30);
    ctx.fillStyle = '#8ab4e0'; ctx.fillRect(-52, Q.fridge + 40, 10, 8); ctx.fillStyle = '#e88a8a'; ellipse(ctx, -36, Q.fridge + 60, 4, 4); ctx.fill(); ctx.fillStyle = 'rgba(40,40,50,0.18)'; ctx.fillRect(-72, Q.fridge + 80, 56, 1.2);
    // a jar on top of the fridge (what the cat was after)
    ctx.fillStyle = '#d6e6c8'; sa2cRR(ctx, -56, Q.fridge - 16, 12, 16, 3); ctx.fill(); ctx.fillStyle = '#7a5a3a'; ctx.fillRect(-57, Q.fridge - 18, 14, 4);
    // the counter (right): a white worktop, tiles above, wooden doors below
    ctx.fillStyle = '#f7f4ee'; ctx.fillRect(4, Q.counter - 48, 70, 48); ctx.strokeStyle = 'rgba(160,150,130,0.45)'; ctx.lineWidth = 0.7;
    for (let y = Q.counter - 48; y < Q.counter; y += 9) { ctx.beginPath(); ctx.moveTo(4, y); ctx.lineTo(74, y); ctx.stroke(); } for (let x = 4; x < 74; x += 12) { ctx.beginPath(); ctx.moveTo(x, Q.counter - 48); ctx.lineTo(x, Q.counter); ctx.stroke(); }
    ctx.fillStyle = '#e9e4da'; ctx.fillRect(2, Q.counter, 72, 6); ctx.fillStyle = '#b5854e'; ctx.fillRect(4, Q.counter + 6, 70, h); ctx.fillStyle = 'rgba(70,40,20,0.35)'; ctx.fillRect(38, Q.counter + 6, 1.2, h); ctx.fillStyle = '#d8b07a'; ctx.fillRect(31, Q.counter + 30, 2, 14); ctx.fillRect(44, Q.counter + 30, 2, 14);
    ctx.fillStyle = 'rgba(40,24,10,0.22)'; ctx.fillRect(2, Q.counter + 6, 72, 4);
    // a fruit bowl at the far end of the counter, the floor between
    ctx.fillStyle = '#e8743a'; ellipse(ctx, 60, Q.counter - 6, 5, 5); ctx.fill(); ctx.fillStyle = '#9ac44a'; ellipse(ctx, 66, Q.counter - 5, 4.5, 4.5); ctx.fill(); ctx.fillStyle = '#6a8aa8'; ctx.beginPath(); ctx.ellipse(63, Q.counter - 2, 10, 4, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#c9a47a'; ctx.fillRect(-16, 118, 20, h);
    // the cat (with a little smear while it flies)
    const K = sa2cCatPose(t);
    if (t > Q.jump && t < Q.grab) { ctx.save(); ctx.globalAlpha = 0.25; sa2cCatDraw(ctx, sa2cCatPose(t - 0.025)); ctx.restore(); }
    sa2cCatDraw(ctx, K);
    ctx.restore();
    // the interface: a shade under the text, the handle and a line, the side buttons, the progress bar, the clock
    ctx.fillStyle = lg(ctx, 0, h / 2 - 70, 0, h / 2, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.45)']]); ctx.fillRect(-w / 2, h / 2 - 70, w, 70);
    ctx.fillStyle = lg(ctx, 0, -h / 2, 0, -h / 2 + 24, [[0, 'rgba(0,0,0,0.3)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-w / 2, -h / 2, w, 24);
    ctx.fillStyle = '#ffffff'; ctx.font = '700 7.5px Inter'; ctx.textAlign = 'left'; ctx.fillText('10:14', -w / 2 + 10, -h / 2 + 12);
    ctx.fillRect(w / 2 - 22, -h / 2 + 6, 12, 6); ctx.fillRect(w / 2 - 10, -h / 2 + 7.5, 1.4, 3); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(w / 2 - 34, -h / 2 + 6, 8, 6);
    ctx.fillStyle = '#ffffff'; ctx.font = '800 8.4px Inter'; ctx.fillText('@mochi.the.cat', -w / 2 + 8, h / 2 - 30); ctx.font = '600 7px Inter'; ctx.fillText('she was SO sure', -w / 2 + 8, h / 2 - 19);
    const bx = w / 2 - 14;
    { const y = -22; ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.moveTo(bx, y + 6); ctx.bezierCurveTo(bx - 11, y - 1, bx - 6, y - 10, bx, y - 4); ctx.bezierCurveTo(bx + 6, y - 10, bx + 11, y - 1, bx, y + 6); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '700 5.6px Inter'; ctx.textAlign = 'center'; ctx.fillText('24.1K', bx, y + 15); }
    { const y = 8; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(bx, y - 2, 7, 5.6, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(bx - 3, y + 2); ctx.lineTo(bx - 5, y + 6); ctx.lineTo(bx + 1, y + 3); ctx.fill(); ctx.font = '700 5.6px Inter'; ctx.fillText('318', bx, y + 14); }
    { const y = 36; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(bx + 6, y - 2); ctx.lineTo(bx - 1, y - 8); ctx.lineTo(bx - 1, y - 5); ctx.quadraticCurveTo(bx - 7, y - 4, bx - 7, y + 4); ctx.quadraticCurveTo(bx - 4, y - 1, bx - 1, y); ctx.lineTo(bx - 1, y + 3); ctx.closePath(); ctx.fill(); ctx.font = '700 5.6px Inter'; ctx.fillText('1.2K', bx, y + 12); }
    ctx.textAlign = 'left';
    const pr = clamp((t - 12.0) / 2.4), py = h / 2 - 7; ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-w / 2 + 6, py, w - 12, 1.8); ctx.fillStyle = '#ffffff'; ctx.fillRect(-w / 2 + 6, py, (w - 12) * pr, 1.8); ellipse(ctx, -w / 2 + 6 + (w - 12) * pr, py + 0.9, 2.4, 2.4); ctx.fill();
}
function sa2cRR(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
// the front of Lily's phone (mint case, black glass, the clip, a reflection), local units as saPhoneAt (150 x 300)
function sa2cPhoneFront(ctx, x, y, s, rot, t, Lt) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    sa2cRR(ctx, -76, -151, 152, 302, 27); ctx.fillStyle = lg(ctx, -76, 0, 76, 0, [[0, col(_dk(SA2C_MINT, 0.22))], [0.12, SA2C_MINT], [0.85, col(_lt(SA2C_MINT, 0.12))], [1, col(_dk(SA2C_MINT, 0.18))]]); ctx.fill(); ctx.strokeStyle = 'rgba(30,50,40,0.7)'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = col(_dk(SA2C_MINT, 0.3)); ctx.fillRect(76, -70, 2.6, 34); ctx.fillRect(-78.6, -96, 2.6, 22); ctx.fillRect(-78.6, -64, 2.6, 22);
    sa2cRR(ctx, -69.5, -144.5, 139, 289, 21); ctx.fillStyle = '#0a0c10'; ctx.fill();
    ctx.save(); sa2cRR(ctx, -66, -141, 132, 282, 18); ctx.clip(); sa2cClip(ctx, 132, 282, t); ctx.restore();
    ctx.fillStyle = '#05060a'; ellipse(ctx, 0, -131, 3.4, 3.4); ctx.fill();
    // the glass: a soft diagonal reflection of the window, the edge catching the light
    ctx.save(); sa2cRR(ctx, -69.5, -144.5, 139, 289, 21); ctx.clip(); ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = lg(ctx, -70, -150, 70, 150, [[0, 'rgba(255,255,255,0.13)'], [0.3, 'rgba(255,255,255,0.03)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0.05)']]); ctx.fillRect(-80, -160, 160, 320); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.2; sa2cRR(ctx, -69, -144, 138, 288, 21); ctx.stroke();
    ctx.restore();
}
// Lily's right hand holding the phone, seen over her shoulder (her POV): the palm on the back, the fingertips
// curling round the left edge, the heel and the thenar below and right of the phone, the thumb lying on the glass;
// the forearm runs down and left toward her elbow. layer 'back' (before the phone) or 'front' (after). Phone units.
const SA2C_POVF = [[-4, 15.5, 7], [27, 16, 8], [58, 15, 7], [86, 12.5, 4]];   // index..little: y, radius, how far the bend bulges past the edge
function sa2cPovHand(ctx, x, y, s, rot, S, Lt, layer, o = {}) {
    const ink = col(mix(S.dark, '#140804', 0.45), 0.62), base = S.base;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const tw = o.tw || 0;   // the thumb's twitch (it slides a little as she laughs)
    if (layer === 'back') {
        // the forearm (bare: a short sleeve), from the wrist under the phone's lower right corner, down-left out of frame
        const W0 = [58, 196], E = [-250, 900], d = [E[0] - W0[0], E[1] - W0[1]], dl = Math.hypot(d[0], d[1]), n = [-d[1] / dl, d[0] / dl];
        ctx.beginPath(); ctx.moveTo(W0[0] + n[0] * 42, W0[1] + n[1] * 42); ctx.quadraticCurveTo(W0[0] + d[0] * 0.4 + n[0] * 60, W0[1] + d[1] * 0.4 + n[1] * 60, E[0] + n[0] * 66, E[1] + n[1] * 66); ctx.lineTo(E[0] - n[0] * 66, E[1] - n[1] * 66); ctx.quadraticCurveTo(W0[0] + d[0] * 0.4 - n[0] * 56, W0[1] + d[1] * 0.4 - n[1] * 56, W0[0] - n[0] * 40, W0[1] - n[1] * 40); ctx.closePath();
        ctx.fillStyle = lg(ctx, W0[0] + n[0] * 60, W0[1] + n[1] * 60, W0[0] - n[0] * 60, W0[1] - n[1] * 60, [[0, col(_dk(base, 0.28))], [0.5, col(base)], [0.85, col(mix(base, S.light, 0.4))], [1, col(_dk(base, 0.1))]]); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke();
        // the palm and the heel of the hand behind the phone (only its edges show past the case)
        smoothPath(ctx, [[-62, 70], [10, 46], [72, 78], [92, 128], [92, 180], [74, 212], [34, 220], [-10, 200], [-48, 150]], true, 0.6);
        ctx.fillStyle = lg(ctx, 0, 60, 60, 220, [[0, col(_dk(base, 0.1))], [0.6, col(base)], [1, col(_dk(base, 0.22))]]); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke();
        // the crease where the wrist meets the heel
        sa2cSoft(ctx, () => { ctx.moveTo(30, 214); ctx.quadraticCurveTo(58, 206, 86, 210); }, S.dark, 0.35, 3);
        // the fingertips (index, middle, ring, little) curling round the left edge of the case
        // (the middle joints bulge a little past the edge as the fingers bend round it; the tips hook onto the front
        // rim in the 'front' layer)
        for (const [fy, r, out] of SA2C_POVF) { const cx = -77 - out;
            ctx.beginPath(); ctx.ellipse(cx, fy, r * 1.1, r, 0.1, 0, TAU); ctx.fillStyle = lg(ctx, cx - r, 0, cx + r, 0, [[0, col(_dk(base, 0.22))], [0.55, col(mix(base, S.light, 0.2))], [1, col(base)]]); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.4; ctx.stroke();
            sa2cSoft(ctx, () => { ctx.moveTo(cx - r * 0.5, fy - r * 0.5); ctx.quadraticCurveTo(cx - r * 0.7, fy, cx - r * 0.5, fy + r * 0.5); }, S.dark, 0.25, 2); }
    } else {
        // the fingertips hooking onto the case's front rim at the left edge (pads on the rim, nails toward the lens)
        for (const [fy, r] of SA2C_POVF) { ctx.beginPath(); ctx.ellipse(-73, fy + 1, r * 0.62, r * 0.82, 0.08, -Math.PI / 2 - 0.2, Math.PI / 2 + 0.2, false); ctx.closePath();
            ctx.fillStyle = lg(ctx, -82, 0, -63, 0, [[0, col(base)], [1, col(_dk(base, 0.12))]]); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
            ctx.fillStyle = col(mix(base, '#f8dcd6', 0.55), 0.95); ctx.beginPath(); ctx.ellipse(-70.5, fy + 1, r * 0.3, r * 0.5, 0.08, 0, TAU); ctx.fill(); ctx.strokeStyle = col(_dk(base, 0.3), 0.4); ctx.lineWidth = 1; ctx.stroke(); }
        // the thenar pad over the right edge, then the thumb lying across the glass toward the middle
        const T0 = [84, 156], T1 = [58 - tw * 3, 110 + tw * 2], T2 = [30 - tw * 5, 84 + tw * 3];
        smoothPath(ctx, [[68, 110], [86, 116], [96, 150], [92, 192], [78, 200], [72, 168]], true, 0.6);
        ctx.fillStyle = lg(ctx, 70, 110, 98, 190, [[0, col(mix(base, S.light, 0.25))], [1, col(_dk(base, 0.15))]]); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.4; ctx.stroke();
        // its shadow on the glass (clipped to the screen)
        ctx.save(); sa2cRR(ctx, -69.5, -144.5, 139, 289, 21); ctx.clip(); ctx.globalAlpha = 0.22; ctx.translate(-5, 8); ctx.strokeStyle = '#000'; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(T0[0], T0[1]); ctx.quadraticCurveTo(T1[0], T1[1], T2[0], T2[1]); ctx.stroke(); ctx.globalAlpha = 0.12; ctx.lineWidth = 46; ctx.stroke(); ctx.restore();
        const C = cv2Capsule([T0, [lerp(T0[0], T1[0], 0.6), lerp(T0[1], T1[1], 0.6) - 3], T1, T2], [21, 19, 17.5, 15.5], 5);
        cv2CapsulePath(ctx, C); ctx.fillStyle = lg(ctx, T1[0] - 14, T1[1] - 14, T1[0] + 14, T1[1] + 14, [[0, col(mix(base, S.light, 0.35))], [0.6, col(base)], [1, col(_dk(base, 0.2))]]); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.4; ctx.stroke();
        // the knuckle crease and the nail (we see its back: the thumb pad is on the glass)
        sa2cSoft(ctx, () => { const m = [lerp(T1[0], T2[0], 0.1), lerp(T1[1], T2[1], 0.1)]; ctx.moveTo(m[0] - 9, m[1] - 11); ctx.quadraticCurveTo(m[0] - 2, m[1] - 3, m[0] + 9, m[1] + 6); }, S.dark, 0.35, 2.2);
        const a = Math.atan2(T2[1] - T1[1], T2[0] - T1[0]), nx = T2[0] - Math.cos(a) * 4, ny = T2[1] - Math.sin(a) * 4;
        ctx.save(); ctx.translate(nx, ny); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, 11, 9, 0, 0, TAU); ctx.fillStyle = col(mix(base, '#f6dcd4', 0.6)); ctx.fill(); ctx.strokeStyle = col(_dk(base, 0.35), 0.55); ctx.lineWidth = 1.3; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-2, -3, 5, 2.2, 0, 0, TAU); ctx.fill(); ctx.restore();
        // the screen's glow on the thumb
        ctx.save(); cv2CapsulePath(ctx, C); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, T2[0] - 10, T2[1] - 20, 2, 60, [[0, 'rgba(255,240,215,0.22)'], [1, 'rgba(255,240,215,0)']]); ctx.fillRect(-20, 30, 140, 140); ctx.restore();
    }
    ctx.restore();
}
// Lily's back of the head and shoulder, very close to the lens (drawn into a blurred layer): auburn hair pulled into a
// ponytail, a lilac scrunchie, the rim of her right ear and cheek, the lilac shoulder
function sa2cLilyBack(ctx, x, y, s, t, k = 0) {
    const hc = SA2C_LILY.hairCol, bob = k;   // k: the shake of her laugh
    ctx.save(); ctx.translate(x, y + bob * 8); ctx.scale(s, s);
    // the shoulder and the neck
    ctx.fillStyle = lg(ctx, -300, 300, 600, 700, [[0, '#8a74a6'], [0.6, '#b8a0d0'], [1, '#9a84b8']]); smoothPath(ctx, [[-420, 380], [-120, 310], [100, 420], [250, 700], [330, 1300], [-420, 1300]], true, 0.5); ctx.fill();
    ctx.fillStyle = lg(ctx, -60, 0, 150, 0, [[0, '#a8705a'], [1, '#d89c7c']]); smoothPath(ctx, [[-70, 150], [110, 150], [140, 340], [-80, 340]], true, 0.5); ctx.fill();
    // the ear and the cheek's edge (her right, on the side toward the light)
    ctx.fillStyle = '#e8b094'; ctx.beginPath(); ctx.ellipse(196, 20, 30, 54, 0.2, 0, TAU); ctx.fill(); ctx.fillStyle = '#c4826a'; ctx.beginPath(); ctx.ellipse(192, 24, 14, 32, 0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f0c2a4'; smoothPath(ctx, [[180, 60], [232, 40], [250, 140], [200, 210], [150, 200]], true, 0.6); ctx.fill();
    // the skull of hair, combed back to the band; strands; the ponytail falling over the shoulder
    ctx.fillStyle = rg(ctx, 40, -120, 20, 300, [[0, col(_lt(hc, 0.18))], [0.6, hc], [1, col(_dk(hc, 0.35))]]); ctx.beginPath(); ctx.ellipse(10, -20, 215, 250, 0.05, 0, TAU); ctx.fill();
    ctx.strokeStyle = col(_dk(hc, 0.35), 0.5); ctx.lineWidth = 5; for (let i = 0; i < 16; i++) { const a = -2.6 + i * 0.3; ctx.beginPath(); ctx.moveTo(10 + Math.cos(a) * 200, -20 + Math.sin(a) * 235); ctx.quadraticCurveTo(10 + Math.cos(a) * 90, -20 + Math.sin(a) * 120, 20, -40); ctx.stroke(); }
    ctx.strokeStyle = col(_lt(hc, 0.3), 0.35); ctx.lineWidth = 4; for (let i = 0; i < 9; i++) { const a = -1.4 + i * 0.22; ctx.beginPath(); ctx.moveTo(10 + Math.cos(a) * 190, -20 + Math.sin(a) * 225); ctx.quadraticCurveTo(10 + Math.cos(a) * 100, -20 + Math.sin(a) * 110, 24, -36); ctx.stroke(); }
    const sw = Math.sin(t * 5.2) * 10 + bob * 20;
    ctx.fillStyle = lg(ctx, 0, -40, 120, 560, [[0, hc], [1, col(_dk(hc, 0.3))]]); smoothPath(ctx, [[-20, -60], [60, -60], [110 + sw * 0.4, 200], [130 + sw, 470], [70 + sw, 560], [20 + sw * 0.5, 420], [-30, 150]], true, 0.5); ctx.fill();
    ctx.strokeStyle = col(_lt(hc, 0.25), 0.4); ctx.lineWidth = 4; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(10 + i * 10, -40); ctx.quadraticCurveTo(60 + i * 12 + sw * 0.3, 220, 60 + i * 12 + sw, 500); ctx.stroke(); }
    ctx.fillStyle = '#9a7cc0'; ctx.beginPath(); ctx.ellipse(20, -52, 52, 36, 0.1, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(8, -62, 30, 14, 0.1, 0, TAU); ctx.fill();
    // the window's rim light along the hair's right edge
    ctx.strokeStyle = 'rgba(255,236,200,0.55)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(10, -20, 210, 246, 0.05, -1.3, 0.25); ctx.stroke();
    ctx.restore();
}

// ---------------------------------------------------------------- 11a (13.043-13.478): the truth. Over Lily's shoulder
// (her ponytail, very close, soft): her phone, the clip on it (a cat sizing up a jump); Zoe leans in, points with her
// left hand on the lead note (13.155); the cat leaps (13.20), catches the fridge's edge (13.30), slips on the pluck
// (13.371); they crack up (Zoe first). The background: the window wall, bright and soft
const SA2C_LT11 = { x: 0.3, key: '#fff0dc', amb: '#464a5a', rim: '#fff4dc', rimK: 1.25, k: 0.95 };
shot(13.0435, 13.4783, (ctx, lt, t) => {
    const Lt = SA2C_LT11, dr = saDrift(t, 0.01, 17);
    const C = saCam({ pos: [-1.08 + dr.x, 1.5 + dr.y, SA2C_GZ - 0.55], yaw: Math.PI / 2 - 0.42, pitch: 0.03, f: 980, cy: 860 });
    saBlurLayer(ctx, 'c11a', 10, x => { saCorridor(x, C, t, {}); sa2cSunPools(x, C, t, 1.3); sa2cPeople(x, C, sa2cNear(C, sa2cBackPeople(t), 4), t, LT_SA_COR); });
    saLightPool(ctx, 760, 300, 700, 520, '#fff2dc', 0.32);   // the window's bloom behind Zoe
    // Zoe: leans in (13.06-13.2), eyes on the screen; cracks up from 13.2
    const lean = easeOut(clamp((t - 13.05) / 0.16), 2), L = sa2cLaughEnv(t, 'zoe'), zs = 1.0, zx = 790 - 34 * lean + L.kick * 4, zy = 520 + 18 * lean - L.kick * 6;
    const ze = sa2cGirlEx(t, 'zoe', { pitch0: 0.3, lookY0: 0.7, lookX0: -0.42 });
    ze.yaw = -0.32 + 0.06 * L.v; ze.roll = (ze.roll || 0) - 0.1 * lean; ze.lookX = lerp(-0.42, -0.3, L.v); ze.lookY = lerp(0.7, 0.45, L.v);
    hvFace(ctx, zx, zy, zs, SA2C_ZOE, ze, Lt, t, { arms: { R: false } });
    saLightPool(ctx, zx - 140, zy + 120, 300, 240, '#e6eeff', 0.14 + 0.04 * Math.sin(t * 9));   // the screen's glow on her face
    // the phone, held in Lily's right hand (a tiny tremble as she starts to laugh)
    const lk = sa2cLaughEnv(t, 'lily'), ph = [415 + lk.kick * 3, 1215 + lk.kick * 5], ps = 1.9, pr = -0.07 + 0.01 * Math.sin(t * 7);
    sa2cPovHand(ctx, ph[0], ph[1], ps, pr, SA2C_LILY.skin, Lt, 'back');
    sa2cPhoneFront(ctx, ph[0], ph[1], ps, pr, t, Lt);
    sa2cPovHand(ctx, ph[0], ph[1], ps, pr, SA2C_LILY.skin, Lt, 'front', { tw: lk.pre });
    // Zoe's left arm: from her shoulder, the forearm forward across to the phone, the index pointing at the cat; a
    // little jab on the lead note (13.155), it drifts back as she cracks up
    { const sk = cv2Socket(zx, zy, zs, SA2C_ZOE, ze, {}, 1), up = easeOut(clamp((t - 13.06) / 0.1), 2), jab = Math.exp(-Math.max(0, t - 13.155) / 0.06) * (t > 13.155 ? 1 : 0), back = clamp((t - 13.33) / 0.15);
      const tip = [lerp(720, 552, up) - 12 * jab + 30 * back, lerp(1520, 1195, up) + 7 * jab + 20 * back];
      const rot = -1.25 - 0.55 * easeInOut(back, 2), hs = 1.45, wr = [tip[0] - Math.sin(rot) * 300 * hs * 0.98, tip[1] + Math.cos(rot) * 300 * hs * 0.98];
      const el = [sk[0] + 60 * zs, sk[1] + 480 * zs];
      cvArm2(ctx, sk[0], sk[1], wr[0], wr[1], zs, 1, SA2C_ZOE, Lt, { sleeve: 'knit', col: SA2C_ZOE.knit, elbow: el, handFn: sa2cHandFn(SA2C_ZOE.skin, Lt, { poseA: 'point', poseB: SA2C_HANG, k: easeInOut(back, 2), roll: 0.45, s: hs, side: -1, rot, size: 0.98 }) });
      cv2Caps(ctx, zx, zy, zs, SA2C_ZOE, ze, Lt, t, {}, [1]); }
    // Lily's head and shoulder, right at the lens
    saBlurLayer(ctx, 'c11aL', 16, x => sa2cLilyBack(x, 70, 700, 1.0, t, lk.kick * 0.6));
    saKeyWash(ctx, Math.PI * 0.75, 0.25, '#ffe8c8', '#1c2030');
}, { post: { grade: SA_GRADE.school, vig: 0.9, grain: 0.06 } });

// one of Lily's hands holding the phone from the front (we see the phone's back): the back of the hand at the side
// of the case, the four fingers lying across the back toward the middle (grouped, a little curled, nails showing),
// the thumb round on the screen side (hidden). Phone units; side -1 the hand on the phone's left (screen left).
function sa2cBackGrip(ctx, x, y, s, rot, side, S, Lt, o = {}) {
    const ink = col(mix(S.dark, '#140804', 0.45), 0.62), base = S.base, lx = (Lt.x ?? 0.5) * -side, sq = o.sq || 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * -side, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';   // local: the hand on the left, fingers toward +x
    const K = [-64, 52 + (o.dy || 0)];   // the knuckle line's middle
    // the back of the hand: from the knuckles out round the case's edge to the wrist (below and outside)
    const Wr = [-104, K[1] + 108];
    const dors = () => smoothPath(ctx, [[K[0] + 6, K[1] - 56], [K[0] - 24, K[1] - 58], [-96, K[1] - 30], [Wr[0] - 22, Wr[1] - 6], [Wr[0] + 4, Wr[1] + 22], [Wr[0] + 30, Wr[1] + 4], [K[0] - 4, K[1] + 52], [K[0] + 8, K[1] + 40]], true, 0.55);
    dors(); ctx.fillStyle = lg(ctx, -100, K[1] - 50, K[0] + 10, K[1] + 60, [[0, col(_dk(base, lx > 0 ? 0.05 : 0.22))], [0.6, col(base)], [1, col(mix(base, S.light, lx > 0 ? 0.25 : 0.05))]]); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.save(); dors(); ctx.clip(); for (let i = 0; i < 4; i++) sa2cSoft(ctx, () => { ctx.moveTo(Wr[0] + 8 + i * 4, Wr[1] - 8 - i * 6); ctx.quadraticCurveTo(-80, K[1] - 6 + i * 8, K[0] - 4, K[1] - 40 + i * 28); }, S.dark, 0.08, 3.5); ctx.restore();
    // the fingers, little (bottom) first: proximal + middle phalanges across the case, the tip curling onto it
    const F = [{ y: -38, r: 14, l: 76 }, { y: -11, r: 14.5, l: 82 }, { y: 15, r: 13.8, l: 76 }, { y: 39, r: 12, l: 60 }];
    for (let i = 3; i >= 0; i--) { const f = F[i], fy = K[1] + f.y * (1 - 0.05 * sq), r = f.r, x0 = K[0], x1 = x0 + f.l * (1 - 0.12 * sq), bend = 4 + 3 * i;
        const C = cv2Capsule([[x0 - 4, fy], [lerp(x0, x1, 0.55), fy + bend * 0.4], [x1, fy + bend]], [r * 1.05, r, r * 0.86], 5);
        cv2CapsulePath(ctx, C); ctx.fillStyle = lg(ctx, 0, fy - r, 0, fy + r, [[0, col(mix(base, S.light, 0.25))], [0.5, col(base)], [1, col(_dk(base, 0.22))]]); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.stroke();
        // the PIP knuckle's wrinkles, the nail at the tip
        const pip = [lerp(x0, x1, 0.55), fy + bend * 0.4]; sa2cSoft(ctx, () => { ctx.moveTo(pip[0] - 3, pip[1] - r * 0.55); ctx.quadraticCurveTo(pip[0] + 2, pip[1], pip[0] - 3, pip[1] + r * 0.5); }, S.dark, 0.3, 1.8);
        ctx.save(); ctx.translate(x1 - r * 0.35, fy + bend - 0.5); ctx.rotate(Math.atan2(bend * 0.6, f.l * 0.45)); ctx.beginPath(); ctx.ellipse(0, 0, r * 0.62, r * 0.5, 0, 0, TAU); ctx.fillStyle = col(mix(base, '#f8dcd6', 0.55)); ctx.fill(); ctx.strokeStyle = col(_dk(base, 0.3), 0.45); ctx.lineWidth = 1.1; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(-1, -r * 0.18, r * 0.32, r * 0.14, 0, 0, TAU); ctx.fill(); ctx.restore();
        // the contact shadow on the case under the finger
        if (i < 3) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, fy + r * 0.6, 0, fy + r * 1.4, [[0, 'rgba(60,80,70,0.35)'], [1, 'rgba(60,80,70,0)']]); ctx.fillRect(x0 + 10, fy + r * 0.6, f.l - 8, r * 0.9); ctx.restore(); } }
    // the MCP knuckles along the edge
    for (const f of F) { const fy = K[1] + f.y; ctx.fillStyle = rg(ctx, K[0] - 2, fy - 2, 1, f.r, [[0, col(mix(base, S.light, 0.4), 0.85)], [1, col(base, 0)]]); ellipse(ctx, K[0] - 2, fy - 2, f.r * 0.9, f.r * 0.9); ctx.fill(); }
    ctx.restore();
    const toS = (px, py) => { const X = px * s * -side, Y = py * s, c = Math.cos(rot), n_ = Math.sin(rot); return [x + X * c - Y * n_, y + X * n_ + Y * c]; };
    return { wrist: toS(Wr[0] + 4, Wr[1] + 6) };
}
function sa2cBackGripWrist(x, y, s, rot, side, o = {}) { const px = -100 * -side * s, py = (52 + (o.dy || 0) + 114) * s, c = Math.cos(rot), n_ = Math.sin(rot); return [x + px * c - py * n_, y + px * n_ + py * c]; }

// ---------------------------------------------------------------- 11b (13.478-13.913): the burst, AT THE PHONE. A
// two-shot from the corridor (the lockers soft behind): Lily (left) holds the phone at her chest in both hands, Zoe
// (right) folds toward it; they laugh on the gated stutter (each syllable a head kick and a shoulder hop, Lily one 32nd
// behind Zoe), Zoe's left hand flat on her chest; ~13.745 Lily's eyes happen to flick up toward the corridor (screen
// left: where he is), still laughing
const SA2C_LT11B = { x: -0.42, key: '#fff2e2', amb: '#40445a', rim: '#fff0d8', rimK: 1.0, k: 1 };
shot(13.4783, 13.913, (ctx, lt, t) => {
    const Lt = SA2C_LT11B, dr = saDrift(t, 0.008, 23), pun = 1 + 0.02 * easeOut(clamp(lt / 0.43), 2);
    const C = saCam({ pos: [0.6 + dr.x, 1.42 + dr.y, SA2C_GZ - 0.1], yaw: -Math.PI / 2 + 0.12, pitch: 0.01, f: 1050, cy: 820 });
    saBlurLayer(ctx, 'c11b', 7, x => { saCorridor(x, C, t, {}); sa2cSunPools(x, C, t, 1.1); });
    saLightPool(ctx, 120, 500, 520, 900, '#fff0d8', 0.12);   // the window light falling across from the left
    ctx.save(); ctx.translate(W / 2, 760); ctx.scale(pun, pun); ctx.translate(-W / 2, -760);   // a slow push in
    const LL = sa2cLaughEnv(t, 'lily'), LZ = sa2cLaughEnv(t, 'zoe');
    // Lily: 3/4 toward Zoe and the phone, then the glance
    const le = sa2cGirlEx(t, 'lily', { pitch0: 0.3, lookY0: 0.95, lookX0: 0.3 });
    // V3: 13.70 they look up at each other, still laughing (the clip shared), then back down to the screen (13.86)
    const g = easeOut(clamp((t - 13.70) / 0.07), 2) * (1 - easeInOut(clamp((t - 13.86) / 0.12), 2));
    le.yaw = lerp(0.3, 0.44, g); le.lookX = lerp(le.lookX, 0.95, g); le.lookY = lerp(le.lookY, 0.1, g); le.pitch = lerp(le.pitch, 0.05, g); le.roll = (le.roll || 0) + 0.05 * g;
    const ls = 0.78, lx = 290 + LL.kick * 5, ly = 720 - LL.kick * 14 - 14 * LL.v;
    // the phone at her chest, tilted up toward their faces; it shakes with her
    const ph = [lx + 128 + LL.kick * 2, ly + 545 + LL.kick * 16], pr = 0.26 + 0.03 * LL.kick, pss = 0.95;
    const wL = sa2cBackGripWrist(ph[0], ph[1], pss, pr, -1), wR = sa2cBackGripWrist(ph[0], ph[1], pss, pr, 1, { dy: 26 });
    hvFace(ctx, lx, ly, ls, SA2C_LILY, le, Lt, t, { arms: { L: { w: wL, elbow: [lx - 170 * ls, ly + 980 * ls], noHand: true, kind: 'teenF', domeH: 30 }, R: { w: wR, elbow: [lx + 380 * ls, ly + 940 * ls], noHand: true, kind: 'teenF', domeH: 30 } } });
    saPhoneAt(ctx, ph[0], ph[1], pss, pr, SA2C_MINT);
    sa2cBackGrip(ctx, ph[0], ph[1], pss, pr, -1, SA2C_LILY.skin, Lt, { sq: 0.2 + 0.2 * LL.kick });
    sa2cBackGrip(ctx, ph[0], ph[1], pss, pr, 1, SA2C_LILY.skin, Lt, { sq: 0.2 + 0.2 * LL.kick, dy: 14 });
    saLightPool(ctx, lx + 40, ly + 140, 200, 160, '#e8f0ff', 0.1);   // the screen's glow under her chin
    // Zoe: her left hand comes up to her mouth (fingers together, the back of the hand to us) as the laugh breaks,
    // she bends a little toward the phone; 13.70 she looks across at Lily, back to the screen at 13.86
    const ze = sa2cGirlEx(t, 'zoe', { pitch0: 0.24, lookY0: 0.7, lookX0: -0.4 });
    const fold = easeInOut(clamp((t - 13.6) / 0.2), 2) * 0.5, gz = easeOut(clamp((t - 13.715) / 0.07), 2) * (1 - easeInOut(clamp((t - 13.87) / 0.12), 2));
    ze.yaw = lerp(-0.3, -0.4, gz); ze.pitch = (ze.pitch || 0) + 0.18 * fold - 0.12 * gz; ze.lookY = lerp(lerp(ze.lookY, 0.45, fold), 0.12, gz); ze.lookX = lerp(ze.lookX, -0.9, gz); ze.roll = (ze.roll || 0) - 0.04 * gz;
    const zs = 0.82, zx = 820 - 22 * fold + LZ.kick * 3, zy = 655 + 36 * fold - LZ.kick * 10 - 6 * LZ.v * (1 - fold);
    const hk = easeOut(clamp((t - 13.478) / 0.1), 2), hb = LZ.kick * 8;   // the hand was already up from pointing at the clip
    hvFace(ctx, zx, zy, zs, SA2C_ZOE, ze, Lt, t, { arms: { L: { handFn: sa2cHandFn(SA2C_ZOE.skin, Lt, { pose: SA2C_HANG, roll: 1.45, size: 1, bend: -0.08 }) }, R: false } });
    // the arm drawn after the face (the hand is in front of her mouth): socket -> elbow by her ribs -> the wrist under
    // the chin; the curled fingers' backs at her lips
    { const fxz = k => clamp(ze.yaw, -0.5, 0.5) * k * 3.0, mouth = [zx + (fxz(46) + 30) * zs, zy + 150 * zs + hb * 0.4];
      const rest = [zx + 190 * zs, zy + 560 * zs], rot = lerp(-0.7, -1.22, hk), ho = { poseA: 'relaxed', poseB: S3B_CURL, k: hk, roll: lerp(0.5, 0.08, hk), pitch: 0.1 * hk, size: 0.86 };
      const at = s3bHandPlace(mouth, 'palm', zs * 1.0, rot, -1, SA2C_ZOE.skin, Lt, ho), wr = [lerp(rest[0], at[0], hk), lerp(rest[1], at[1], hk)];
      const sk = cv2Socket(zx, zy, zs, SA2C_ZOE, ze, {}, 1), el = [lerp(zx + 250 * zs, zx + 215 * zs, hk), lerp(zy + 860 * zs, zy + 800 * zs, hk)];
      cvArm2(ctx, sk[0], sk[1], wr[0], wr[1], zs, 1, SA2C_ZOE, Lt, { sleeve: 'knit', col: SA2C_ZOE.knit, elbow: el, handFn: (c, A) => cvHand2(c, A.wx + A.fwdx * 6 * zs, A.wy + A.fwdy * 6 * zs, zs, rot, -1, SA2C_ZOE.skin, Lt, ho) });
      cv2Caps(ctx, zx, zy, zs, SA2C_ZOE, ze, Lt, t, {}, [1]); }
    ctx.restore();
    saKeyWash(ctx, 0.15, 0.3, '#ffe8c8', '#1c2030');
}, { post: { grade: SA_GRADE.school, vig: 0.95, grain: 0.06 } });

// ---------------------------------------------------------------- 12 (13.913-14.348): his face. The laugh behind him
// (the groove comes in on 13.913): his eyes dart back over his right shoulder (screen left, where the girls are, deep
// in the soft background) with a small turn of the head, catch Lily's glance, hold, snap away and down; brows up and
// in, a swallow; the corridor narrows behind him (a dolly zoom: the lens lengthens as the camera backs off), colder
const SA2C_T12 = 13.913;
shot(SA2C_T12, 14.3478, (ctx, lt, t) => {
    const Lt = LT_SA_COR, Z = sa2cNZ(t), g = sa2cGait(t), k = easeInOut(clamp(lt / 0.435), 2), dr = saDrift(t, 0.01, 41);
    const f = lerp(1650, 2350, k), d = 0.92 * f / 1650;
    const C = saCam({ pos: [SA2C_NX + 0.05 + dr.x, 1.5 + 0.004 * g.h + dr.y, Z - d], yaw: -0.035, pitch: 0.01, f, cy: 790, roll: 0.004 * g.latF });
    C.nw = { z0: Z + 0.9, len: 9, n: 0.26 * k, xc: 0, yc: 1.4 };
    saBlurLayer(ctx, 'c12', 3.2 + 1.2 * k, x => { saCorridor(x, C, t, { openB: { i: 7, k: 1, a: 1 } }); sa2cSunPools(x, C, t, 1.3 * (1 - 0.4 * k)); sa2cFalloff(x, C, 1); sa2cBeams(x, C, t, 1.1 * (1 - 0.5 * k));
        sa2cPeople(x, C, sa2cNear(C, sa2cBackPeople(t), 7).concat(sa2cGirlsFig(x, C, t, LT_SA_COR)), t, Lt); });
    sa2cMotes(ctx, C, t, 40, 0.6);
    // the look back (13.93), the hold (Lily's eyes meet his), the snap away and down (14.12), the swallow (14.17)
    const look = saGaze(t, [[13.913, -0.1, 0.3], [13.935, 0.95, 0.12], [14.12, -0.3, 0.75], [14.25, -0.12, 0.85]]);
    const turn = easeOut(clamp((t - 13.94) / 0.09), 2) * (1 - easeInOut(clamp((t - 14.12) / 0.1), 2)), sw = saSwallow(t, 14.17);
    const ex = Object.assign({}, SA_EX.anxious, { lookX: look[0], lookY: look[1], yaw: -0.2 * turn, roll: -0.03 * turn, pitch: 0.05 + 0.08 * clamp((t - 14.12) / 0.15) + sw.pitch,
        browIn: 0.6 + 0.15 * turn, browUp: 0.5 + 0.2 * turn, fearBrow: 0.35 + 0.25 * turn, wide: 0.25 * turn, press: 0.4 + sw.press, neck: sw.neck, shoulders: 0.5 + 0.15 * clamp((t - 14.0) / 0.2), hunch: 0.35 + 0.1 * k,
        blink: saBlink(t, [14.115]) });
    const R = sa2cNoahWalk(ctx, C, t, ex, Lt, { grip: { sq: 0.55 + 0.2 * clamp((t - 14.0) / 0.2) + 0.1 * g.hit } });
    saKeyWash(ctx, Math.PI, 0.3, '#ffe8c8', '#1c2030');
    if (R) saTunnel(ctx, 0.2 + 0.4 * k, { cx: R.hp[0], cy: R.hp[1] + 60, r: 600, blur: 8 });
}, { post: lt => ({ grade: saGradeMix(0.15 + 0.5 * clamp(lt / 0.435)), vig: 0.95 + 0.25 * clamp(lt / 0.435), grain: 0.065 }) });

// ---------------------------------------------------------------- 13 (14.348-15.0): the close-up. His face above, his
// fist on the strap big below (nearer the lens). On the clap (14.348) the grip tightens, finger by finger, little to
// index: the knuckles pale, the strap creases and pulls his shoulder up, a tremor; the focus racks from the hand to his
// face (14.5-14.62); his gaze drops, the lids lower, the head goes down, the last dip on the kick (14.783); hold.
shot(14.3478, 15.2174, (ctx, lt, t) => {
    const Lt = LT_SA_COR, Z = sa2cNZ(t), push = 1 + 0.05 * easeInOut(clamp(lt / 0.65), 2) + 0.012 * Math.exp(-Math.max(0, t - 14.783) / 0.12) * (t > 14.783 ? 1 : 0), dr = saDrift(t, 0.01, 53);
    const C = saCam({ pos: [SA2C_NX + 0.02, 1.36, Z - 0.75], yaw: -0.02, pitch: 0.06, f: 2300, cy: 900 });
    C.nw = { z0: Z + 0.9, len: 9, n: 0.3, xc: 0, yc: 1.4 };
    const rack = easeInOut(clamp((t - 14.5) / 0.13), 2), bF = lerp(7, 0, rack), bH = lerp(0, 5, rack);
    saBlurLayer(ctx, 'c13bg', 9, x => { saCorridor(x, C, t, { openB: { i: 7, k: 1, a: 1 } }); sa2cFalloff(x, C, 1); sa2cPeople(x, C, sa2cNear(C, sa2cBackPeople(t), 3).concat(sa2cGirlsFig(x, C, t, LT_SA_COR)), t, Lt); });
    ctx.save(); ctx.translate(W / 2 + dr.x * 900, 700 + dr.y * 900); ctx.scale(push, push); ctx.translate(-W / 2, -700);
    // the clench: each finger closes in turn (little first), from a held grip to a hard squeeze
    const c0 = 14.352, sqF = [0, 1, 2, 3].map(i => lerp(0.5, 1, easeOut(clamp((t - (c0 + (3 - i) * 0.028)) / 0.07), 2)) * (1 - 0.12 * clamp((t - 14.85) / 0.3)));
    const sq = sqF.reduce((a, b) => a + b, 0) / 4, cl = clamp((t - c0) / 0.12);
    // the face: eyes level and anxious, then down (14.6), lids heavy, the head pitching down; a last dip on 14.783
    const down = easeInOut(clamp((t - 14.58) / 0.22), 2), dip = t > 14.783 ? Math.sin(clamp((t - 14.783) / 0.2) * Math.PI) : 0, sw = saSwallow(t, 14.42);
    const look = saGaze(t, [[14.35, -0.06, 0.4], [14.6, -0.04, 1.15], [14.9, 0.02, 1.25]]);
    const ex = Object.assign({}, SA_EX.anxious, { lookX: look[0], lookY: look[1], pitch: 0.06 + 0.26 * down + 0.07 * dip + sw.pitch, roll: -0.02 * down, yaw: 0.04 * down,
        open: 1 - 0.42 * down, browIn: 0.65 + 0.1 * cl, browUp: 0.45 - 0.15 * down, fearBrow: 0.4, press: 0.45 + sw.press + 0.1 * cl, neck: sw.neck + 0.2 * cl,
        shoulders: 0.5 + 0.25 * cl, hunch: 0.4 + 0.2 * down, blink: saBlink(t, [14.585]), breath: 0.1 * Math.sin(t * 5) });
    const fx = 520, fy = 520, s = 1.45, P = SA_NOAH;
    saBlurLayer(ctx, 'c13f', bF, x => {
        saPackTop(x, fx, fy, s, P, ex, Lt, { kind: 'teen' });
        hvFace(x, fx, fy, s, P, ex, Lt, t, { arms: { L: { handFn: sa2cHandFn(P.skin, Lt, { pose: SA2C_HANG, roll: 1.5, size: 1.08 }) }, R: false } });
        saStraps(x, fx, fy, s, P, ex, Lt, t, { kind: 'teen', pull: { L: 0.3 + 0.3 * cl, R: 0 } }, [-1]); });
    saBlurLayer(ctx, 'c13h', bH, x => {
        sa2cNoahGrip(x, [fx, fy], s, ex, Lt, t, { sq, sqF, pull: 10 + 26 * cl, tremor: 0.6 + 2.2 * cl, size: 1.3, armS: 1.08, fpt: [fx + 300, fy + 930], rot: 0.12, elbow: [fx + 560, fy + 1120] }); });
    ctx.restore();
    saKeyWash(ctx, Math.PI, 0.3, '#ffe8c8', '#1c2030');
    saTunnel(ctx, 0.5 + 0.25 * down, { cx: fx, cy: fy + 200, r: 640, blur: 10 });
}, { post: lt => ({ grade: saGradeMix(0.6 + 0.25 * clamp(lt / 0.65)), vig: 1.2 + 0.2 * clamp(lt / 0.65), grain: 0.065 }) });
