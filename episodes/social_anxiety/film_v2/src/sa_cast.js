// ============================================================================
// WHAT SOCIAL ANXIETY FEELS LIKE · the cast. Built on the COVID V5 faces (cvFace2, the KURU V2 method: one soft
// silhouette with a radial skin gradient, clipped form layers, a screen rim, a fine warm outline) and its V2 torsos.
// New here:
//   * NOAH (17, the lead; the name is for the sources only): a long, narrow face with a slightly long chin and a
//     soft angular jaw; large warm-brown eyes that sit a little low and tilt down at the outer corners; faint tired
//     shadows under the eyes; the left brow (screen right) a touch higher than the right; a small mole under the
//     left corner of the mouth; slightly messy dark-brown hair in clumped locks: a cowlick at the crown, a fringe
//     that falls over his right brow (the lock he keeps pushing back), locks flaring over the ears.
//   * a 'teen' body (narrow chest, long arms) and an OVERSIZED muted-blue hoodie: dropped shoulders, a boxy straight
//     fall, a big soft hood bunched round the neck, cream drawstrings, ribbed cuffs that ride over the backs of the
//     hands, a ribbed hem band; charcoal backpack straps over both shoulders with sliders and a mustard zip pull.
//   * classmates: a seeded generator of 16-17-year-olds on the V2 face (both genders, varied skin, hair, builds,
//     tops, glasses, earrings), each with their own blink rhythm and gaze.
// Same frame as ttFace/cvFace2 (eye line y = 0, crown ~ -242, chin ~ +200 at s = 1).
// ============================================================================
'use strict';
Object.assign(TT_SKIN, {
    noah: { base: '#deae88', dark: '#764630', light: '#f3d0b0', lip: '#a8695a', lipL: '#bc8270', gum: '#d08886' },
    s1: { base: '#f2cfb0', dark: '#8e5e46', light: '#fee6d0', lip: '#c4766c', lipL: '#dc9a8e', gum: '#d08886' },
    s2: { base: '#b47c56', dark: '#4e2a18', light: '#dcaa82', lip: '#8e4a3e', lipL: '#ac6a5c', gum: '#b87070' },
    s3: { base: '#7c5038', dark: '#2e160a', light: '#ac7c58', lip: '#66362c', lipL: '#845046', gum: '#a06060' },
    s4: { base: '#e8c4a0', dark: '#7e5640', light: '#f8e0c4', lip: '#bc6e64', lipL: '#d48e84', gum: '#d08886' },
    s5: { base: '#d2a07a', dark: '#683a26', light: '#eec6a2', lip: '#a65a4e', lipL: '#c27a6e', gum: '#c07878' },
    s6: { base: '#5e3c2a', dark: '#241008', light: '#8c6248', lip: '#52281e', lipL: '#704238', gum: '#905858' },
});
const SA_NOAH = {
    name: 'Noah', v2: true, skin: TT_SKIN.noah, hair: 'noah', hairCol: '#3b2619', female: false, bodyKind: 'teen',
    w: 0.89, jawW: 0.97, chin: 1.12, eyeS: 1.0, eyeH: 0.98, eyeTilt: -0.3, noseW: 1.14, mouthW: 0.98, lipT: 0.8,
    age: 0.06, neck: 1.0, iris: '#5c3418', seed: 317, browW: 1.22, foreheadK: 0.55, foldK: 0.35,
    top: 'hoodie', hoodCol: '#5d7592', fullKind: 'teen', legs: '#2c3346', shoeCol: '#ecebe6', bags: 0.55, mole: true, browAsym: 5, straps: true,
};
// ---------------------------------------------------------------- teen body kind (narrow trunk, long arms)
CV2_BODY.teen = { nk: 64, nb: 254, shX: 318, s0: 78, s1: 142, d1: 232, ax: 40, ay: 286, chest: [36, 400], waist: [44, 660], hip: [36, 930], depth: 0.6, sock: [44, 150], dx1: 46, dx2: 52 };
CV2_ARM.teen = { L1: 545, L2: 470, w: [80, 74, 60, 64, 50] };
// the full figure (cvFig2): a lanky 17-year-old; the oversized hoodie falls to the hips; slim dark jeans, white sneakers
CV2_BODY.teenFull = Object.assign({}, CV2_BODY.teen, { waist: [52, 800], hip: [40, 1110] });
CV2_FULL.teen = Object.assign({}, CV2_FULL.man, { kind: 'teenFull', hipJ: 64, L1: 730, L2: 690, rad: [132, 146, 126, 98, 92, 84], foot: 470, arm: [575, 500] });
CV2_SLEEVE.saHood = 24;
{ const _k = cv2BodyKind; cv2BodyKind = P => P.bodyKind || _k(P); }
{ const _a = cvArm2; cvArm2 = function (ctx, sx, sy, wx, wy, s, side, P, Lt, o = {}) { if (P.bodyKind && !o.kind) o = Object.assign({}, o, { kind: P.bodyKind }); return _a(ctx, sx, sy, wx, wy, s, side, P, Lt, o); }; }

// ---------------------------------------------------------------- tired eyes, asymmetric brows, the mole
{ const _eye = cv2Eye, _brow = cv2Brow;
  cv2Eye = function (ctx, P, e, sd, fx, Lt, t, w) {
      _eye(ctx, P, e, sd, fx, Lt, t, w);
      if (!P.bags) return;
      const S = P.skin, cx = sd * 64 + fx(38), cy = -2 - 5 * e.cheek, ew = 31 * P.eyeS * w, k = P.bags * (1 - 0.5 * clamp(e.smile));
      // a soft lavender-brown hollow under the lower lid, and the faint crease that bounds it
      ctx.save(); ctx.translate(cx + sd * 3, cy + 30); ctx.scale(1, 0.42);
      ctx.fillStyle = rg(ctx, 0, 0, 2, ew * 1.05, [[0, col(mix(S.dark, '#5a3a5e', 0.35), 0.17 * k)], [0.6, col(mix(S.dark, '#5a3a5e', 0.35), 0.08 * k)], [1, col(S.dark, 0)]]); ellipse(ctx, 0, 0, ew * 1.1, ew * 1.1); ctx.fill(); ctx.restore();
      ctx.save(); ctx.filter = 'blur(1.4px)'; ctx.strokeStyle = col(S.dark, 0.16 * k); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(cx - sd * ew * 0.72, cy + 22); ctx.quadraticCurveTo(cx + sd * 2, cy + 42, cx + sd * ew * 0.86, cy + 26); ctx.stroke(); ctx.restore();
  };
  cv2Brow = function (ctx, P, e, sd, fx, w) {
      if (!P.browAsym) return _brow(ctx, P, e, sd, fx, w);
      ctx.save(); ctx.translate(0, sd > 0 ? -P.browAsym : 0); _brow(ctx, P, e, sd, fx, w); ctx.restore();
  };
  const _mouth = cv2Mouth;
  cv2Mouth = function (ctx, P, e, fx, Lt, t, j, sm) {
      _mouth(ctx, P, e, fx, Lt, t, j, sm);
      if (P.mole) { const mx = fx(46) + 66, my = 150 + 6 * j; ctx.fillStyle = col(_dk(P.skin.dark, 0.1), 0.55); ellipse(ctx, mx, my, 3.4, 3.0); ctx.fill(); ctx.fillStyle = col(P.skin.light, 0.3); ellipse(ctx, mx - 1, my - 1, 1.2, 1); ctx.fill(); }
  }; }

// ---------------------------------------------------------------- the oversized hoodie: drawn by cv2Torso's hoodie,
// then these extras in the torso frame (they share its light): dropped-shoulder seams, a fuller hood, the ribbed
// hem (full figures), backpack straps. They ride on the same transform the torso uses.
function saHoodieExtras(ctx, P, e, Lt, t, o) {
    const F = cv2BodyFrame(P, e, o), B = F.B, lx = Lt.x ?? 0.5, nb = F.nb + F.sh * 0.8, hd = P.hoodCol, nk = B.nk * (P.neck || 1);
    const fp = (xf, yy) => cv2Tp(F, xf, yy, cv2Half(F, yy));
    ctx.save(); { const r = F.rollBack, pv = F.pivot; ctx.translate(pv[0], pv[1]); ctx.rotate(r); ctx.translate(-pv[0], -pv[1]); }
    // the dropped shoulder seam: low on the upper arm
    for (const sd of [-1, 1]) { const sx = cv2SilX(F, B.shX + 10, sd), sy = nb + B.s1 + 30;
        ctx.save(); ctx.filter = 'blur(1.2px)'; ctx.strokeStyle = col(_dk(hd, 0.5), 0.35); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(sx - sd * 40, sy - 60); ctx.quadraticCurveTo(sx + sd * 4, sy - 6, sx + sd * 2, sy + 70); ctx.stroke(); ctx.restore(); }
    // a small embroidered patch on the left chest (screen right): an off-white stitched wave
    { const q = fp(118, nb + 250); ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(F.c, 1); ctx.strokeStyle = col('#e9e2d2', 0.75); ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-22, 4); ctx.bezierCurveTo(-12, -10, -4, -10, 0, 0); ctx.bezierCurveTo(4, 10, 12, 10, 22, -4); ctx.stroke(); ctx.lineWidth = 1.2; ctx.strokeStyle = col(_dk(hd, 0.4), 0.5); ctx.stroke(); ctx.restore(); }
    // the ribbed hem band (only when the hem is in frame)
    if (o.hem != null) { const hy = nb + o.hem; ctx.save(); ctx.beginPath(); for (let i = 0; i <= 20; i++) { const xf = lerp(-400, 400, i / 20), q = fp(xf, hy - 70); ctx.lineTo(q[0], q[1]); } for (let i = 20; i >= 0; i--) { const xf = lerp(-400, 400, i / 20), q = fp(xf, hy + 20); ctx.lineTo(q[0], q[1]); } ctx.closePath(); ctx.clip();
        ctx.strokeStyle = col(_dk(hd, 0.3), 0.4); ctx.lineWidth = 2; for (let k = -30; k <= 30; k++) { const q = fp(k * 13, hy - 50); ctx.beginPath(); ctx.moveTo(q[0], hy - 70); ctx.lineTo(q[0], hy + 20); ctx.stroke(); }
        ctx.fillStyle = lg(ctx, 0, hy - 74, 0, hy - 58, [[0, col(_dk(hd, 0.5), 0.5)], [1, col(_dk(hd, 0.5), 0)]]); ctx.fillRect(-600, hy - 74, 1200, 18); ctx.restore(); }
    ctx.restore();
}
// backpack straps over both shoulders: they come over the top of the shoulder from behind, run down the chest wall
// and pass under the arms; a slider, a loose tail with a mustard pull. Drawn AFTER the arms' roots (caps), so the
// straps lie over the shoulder; the hands that grip them are redrawn by the shot.
function saStrapGeo(x, y, s, P, ex, o, sd) {
    const b = cv2Body(x, y, s, P, ex, o), F = b.F, B = F.B, nb = F.nb + F.sh * 0.8;
    const top = cv2BodyPt(x, y, s, P, ex, o, cv2SilX(F, B.nk * (P.neck || 1) + 92, sd), nb - 6);
    const shp = cv2BodyPt(x, y, s, P, ex, o, cv2SilX(F, B.shX - 86, sd), nb + 26);
    const mid = cv2BodyPt(x, y, s, P, ex, o, ...cv2Tp(F, sd * (B.shX - 104), nb + 230, cv2Half(F, nb + 230)));
    const low = cv2BodyPt(x, y, s, P, ex, o, ...cv2Tp(F, sd * (B.shX - 90), nb + 420, cv2Half(F, nb + 420)));
    return { top, shp, mid, low, b };
}
function saStraps(ctx, x, y, s, P, ex, Lt, t, o = {}, sides = [-1, 1]) {
    const lx = Lt.x ?? 0.5, sc = '#363b46', web = '#454b56';
    for (const sd of sides) {
        const G = saStrapGeo(x, y, s, P, ex, o, sd), pull = (o.pull && o.pull[sd < 0 ? 'L' : 'R']) || 0;
        const p0 = G.top, p1 = G.shp, p2 = [lerp(G.mid[0], G.low[0], 0.0) - sd * 4 * s, G.mid[1] + pull * 30 * s], p3 = [G.low[0] - sd * 10 * s, G.low[1] + pull * 40 * s];
        const w = 30 * s;
        const pts = [p0, p1, p2, p3], Lp = [], Rp = [];
        for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(3, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; Lp.push([pts[i][0] - dy / d * w, pts[i][1] + dx / d * w]); Rp.push([pts[i][0] + dy / d * w, pts[i][1] - dx / d * w]); }
        const poly = Lp.concat(Rp.reverse());
        ctx.save();
        ctx.filter = `blur(${6 * s}px)`; ctx.fillStyle = 'rgba(10,12,20,0.35)'; ctx.translate(sd * 6 * s, 10 * s); smoothPath(ctx, poly, true, 0.5); ctx.fill(); ctx.setTransform(ctx.getTransform().translate(-sd * 6 * s, -10 * s)); ctx.filter = 'none';
        ctx.restore(); ctx.save();
        smoothPath(ctx, poly, true, 0.5);
        ctx.fillStyle = lg(ctx, p0[0] - w, 0, p0[0] + w, 0, [[0, col(_dk(sc, sd * lx > 0 ? 0.1 : 0.35))], [0.5, col(_lt(sc, sd * lx > 0 ? 0.14 : 0.02))], [1, col(_dk(sc, 0.3))]]); ctx.fill(); ctx.clip();
        // padding: a centre seam and quilting stitches; the over-the-shoulder curve catches the key
        ctx.strokeStyle = col('#8a909a', 0.35); ctx.lineWidth = 1.6 * s; ctx.setLineDash([6 * s, 5 * s]);
        for (const k of [-0.62, 0.62]) { ctx.beginPath(); pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(3, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, q = [p[0] - dy / d * w * k, p[1] + dx / d * w * k]; i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); }
        ctx.setLineDash([]);
        ctx.fillStyle = rg(ctx, p1[0], p1[1] - 20 * s, 2, 80 * s, [[0, col(Lt.key || '#fff0dc', 0.16 * (sd * lx > 0 ? 1 : 0.4))], [1, col(Lt.key || '#fff0dc', 0)]]); ctx.fillRect(p1[0] - 100 * s, p1[1] - 100 * s, 200 * s, 200 * s);
        ctx.restore();
        ctx.strokeStyle = col('#14161c', 0.55); ctx.lineWidth = 1.6 * s; smoothPath(ctx, poly, true, 0.5); ctx.stroke();
        // the webbing below the pad, the slider, the tail and its pull
        const q0 = p3, q1 = [p3[0] + sd * 6 * s, p3[1] + 120 * s];
        ctx.strokeStyle = web; ctx.lineWidth = 22 * s; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(q0[0], q0[1] - 4 * s); ctx.lineTo(q1[0], q1[1]); ctx.stroke();
        ctx.strokeStyle = col('#20232a', 0.6); ctx.lineWidth = 1.4 * s; for (let k = 1; k < 9; k++) { const yy = lerp(q0[1], q1[1], k / 9); ctx.beginPath(); ctx.moveTo(q0[0] - 10 * s, yy); ctx.lineTo(q0[0] + 10 * s, yy + 2 * s); ctx.stroke(); }
        const bx = lerp(q0[0], q1[0], 0.45), by = lerp(q0[1], q1[1], 0.45);
        ctx.fillStyle = lg(ctx, bx - 16 * s, by, bx + 16 * s, by, [[0, '#4a4e56'], [0.5, '#9aa0a8'], [1, '#3a3e46']]); ctx.fillRect(bx - 17 * s, by - 7 * s, 34 * s, 14 * s); ctx.strokeStyle = '#1a1c22'; ctx.lineWidth = 1.2 * s; ctx.strokeRect(bx - 17 * s, by - 7 * s, 34 * s, 14 * s);
        const tl = [q1[0] + sd * 4 * s + Math.sin(t * 2.1 + sd) * 3 * s, q1[1] + 60 * s];
        ctx.strokeStyle = web; ctx.lineWidth = 18 * s; ctx.beginPath(); ctx.moveTo(q1[0], q1[1]); ctx.lineTo(tl[0], tl[1]); ctx.stroke();
        ctx.fillStyle = '#d8a83a'; ctx.beginPath(); ctx.roundRect(tl[0] - 7 * s, tl[1] - 2 * s, 14 * s, 24 * s, 4 * s); ctx.fill(); ctx.strokeStyle = '#6a4a10'; ctx.lineWidth = 1.2 * s; ctx.stroke();
    }
}
// the backpack's top showing above/behind the shoulders (drawn before the bust)
function saPackTop(ctx, x, y, s, P, ex, Lt, o = {}) {
    const b = cv2Body(x, y, s, P, ex, o), F = b.F, nb = F.nb + F.sh * 0.8, lx = Lt.x ?? 0.5;
    const L = cv2BodyPt(x, y, s, P, ex, o, cv2SilX(F, 230, -1), nb + 30), R = cv2BodyPt(x, y, s, P, ex, o, cv2SilX(F, 230, 1), nb + 30), T = cv2BodyPt(x, y, s, P, ex, o, 0, nb - 60);
    ctx.save(); ctx.fillStyle = lg(ctx, L[0], 0, R[0], 0, [[0, '#23262c'], [0.5 + lx * 0.2, '#3a3f48'], [1, '#1e2126']]);
    ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.quadraticCurveTo(L[0] + 10 * s, T[1] - 10 * s, T[0], T[1] - 8 * s); ctx.quadraticCurveTo(R[0] - 10 * s, T[1] - 10 * s, R[0], R[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col('#9aa0aa', 0.25); ctx.lineWidth = 2 * s; ctx.setLineDash([5 * s, 4 * s]); ctx.beginPath(); ctx.moveTo(L[0] + 20 * s, L[1] - 18 * s); ctx.quadraticCurveTo(T[0], T[1] + 6 * s, R[0] - 20 * s, R[1] - 18 * s); ctx.stroke(); ctx.setLineDash([]);
    // the grab loop
    ctx.strokeStyle = '#2a2d34'; ctx.lineWidth = 10 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(T[0] - 30 * s, T[1] - 6 * s); ctx.quadraticCurveTo(T[0], T[1] - 46 * s, T[0] + 30 * s, T[1] - 6 * s); ctx.stroke();
    ctx.restore();
}
// hook: P.v2 hoodie personas with P.saHood get the extras after the torso
{ const _t = cv2Torso; cv2Torso = function (ctx, P, e, Lt, t, o = {}) { _t(ctx, P, e, Lt, t, o); if (P.bodyKind === 'teen' && P.top === 'hoodie' && !o.capsOnly) saHoodieExtras(ctx, P, e, Lt, t, o); }; }

// ---------------------------------------------------------------- Noah's acting helpers
// planned blinks (never periodic): a list of times; double blinks where asked
function saBlink(t, plan) { let b = 0; for (const t0 of plan) { const u = (t - t0) / 0.16; if (u > 0 && u < 1) b = Math.max(b, Math.sin(u * Math.PI)); } return b; }
// a nervous swallow: the jaw tucks, the throat rises (e.neck), lips press, over ~0.45 s from t0
function saSwallow(t, t0) { const u = (t - t0) / 0.45; if (u < 0 || u > 1) return { jaw: 0, press: 0, neck: 0, pitch: 0 }; const k = Math.sin(u * Math.PI); return { press: 0.6 * k, neck: 0.7 * k, pitch: 0.12 * k, shut: 1 }; }
// saccades: the gaze darts between targets (list of [t, lookX, lookY]) with a 50 ms move
function saGaze(t, keys) { let x = keys[0][1], y = keys[0][2]; for (let i = 1; i < keys.length; i++) { const [t0, gx, gy] = keys[i]; if (t >= t0) { const k = easeOut(clamp((t - t0) / 0.05), 2); x = lerp(x, gx, k); y = lerp(y, gy, k); } } return [x, y]; }

// ---------------------------------------------------------------- classmates (16-17): seeded, on the V2 face
const SA_HAIRC = ['#1a120c', '#2e1c12', '#4a2c18', '#6a4426', '#8a6240', '#b08a5a', '#2a2420', '#120c0a', '#5a3a2a', '#c09a6a'];
const SA_TOPS = ['#c8a050', '#7a2a24', '#2a5a5a', '#e8e2d6', '#5a6a3a', '#8a8a92', '#2a2a32', '#b8603e', '#4a6a9a', '#6a3a5a', '#d06a4a', '#3a6a4a', '#9ab4d4', '#e0c8d8', '#f0eadc', '#384050'];
function saStudent(seed, o = {}) {
    const r = rngFrom(seed * 7177 + 59), pick = a => a[Math.floor(r() * a.length)];
    const female = o.female ?? r() < 0.5;
    const hairF = ['long', 'pony', 'bob', 'bun', 'curls', 'long', 'pony', 'long'], hairM = ['messy', 'sidesweep', 'quiff', 'buzz', 'curls', 'sidesweep', 'messy'];
    const skin = pick([TT_SKIN.s1, TT_SKIN.s2, TT_SKIN.s3, TT_SKIN.s4, TT_SKIN.s5, TT_SKIN.s6, TT_SKIN.p1, TT_SKIN.p4, TT_SKIN.p6]);
    const top = pick(['hoodie', 'tee', 'shirt', 'cardigan', 'tee', 'hoodie', 'top']);
    const c = pick(SA_TOPS);
    const P = { name: 'st' + seed, v2: true, skin, hair: female ? pick(hairF) : pick(hairM), hairCol: pick(SA_HAIRC), female, child: false,
        w: female ? 0.86 + r() * 0.1 : 0.9 + r() * 0.12, jawW: female ? 0.8 + r() * 0.12 : 0.9 + r() * 0.14, chin: 0.9 + r() * 0.2, eyeS: 0.96 + r() * 0.18, eyeH: 0.92 + r() * 0.16,
        eyeTilt: (r() - 0.5) * 0.6, noseW: 0.86 + r() * 0.3, mouthW: 0.88 + r() * 0.2, lipT: female ? 1.0 + r() * 0.2 : 0.82 + r() * 0.2, age: 0.02 + r() * 0.06, neck: female ? 0.84 + r() * 0.1 : 0.9 + r() * 0.12,
        iris: pick(['#3a2010', '#2c160c', '#4e7896', '#5a7a44', '#6a3a1c', '#5a3216']), seed, browW: female ? 0.86 + r() * 0.2 : 0.96 + r() * 0.3, foreheadK: 0.4, foldK: 0.3,
        freckles: r() < 0.18 ? 0.3 + r() * 0.3 : 0, glasses: r() < 0.14 ? 'wire' : undefined, hoop: female && r() < 0.3,
        top, hoodCol: c, topCol: c, shirtCol: c, knit: c, tee: pick(['#efe6d6', '#e8e2d6', '#2a2a32']), blazer: c };
    return Object.assign(P, o.over || {});
}
const SA_EX = {
    neutral: {},
    tense: { browIn: 0.35, browUp: 0.2, press: 0.3, shoulders: 0.25 },
    anxious: { browIn: 0.6, browUp: 0.45, fearBrow: 0.3, press: 0.35, shoulders: 0.4, lookY: 0.25 },
    fear: { browIn: 0.8, browUp: 0.7, fearBrow: 0.5, wide: 0.45, open: 1.12, press: 0.2, shoulders: 0.45, flare: 0.25 },
    forced: { smile: 0.58, cheek: 0.2, browIn: 0.4, browUp: 0.32, squint: 0.0, shut: 1 },
    practice: { smile: 0.62, cheek: 0.35, squint: 0.15, browUp: 0.18, shut: 0.85 },
    down: { browIn: 0.45, browUp: 0.3, lookY: 0.5, pitch: 0.35, press: 0.25, shoulders: 0.3 },
};
