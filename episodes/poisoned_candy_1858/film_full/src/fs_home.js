// ============================================================================
// THE POISONED CANDY · full film · painter HOME · F1 F2 F3 (bt26-bt37, 15.000-19.853 s). Every global starts with hm / HM.
//   F1 the father comes home with the paper cone; the boys rush him          F2 the elder gives the younger one sweet
//   F3 mill hands by the stove at the gate, the bag going from hand to hand
// People: the family from fs_cast.js on the body kit (pc_body.js); legs, skirts and sets are painted here. Everything is a pure function of t.
// ============================================================================
'use strict';
const HMC = {};                                                           // canvases of this file, each of one fixed size
const hmCache = (key, w, h, paint) => HMC[key] || (HMC[key] = (() => { const c = mkCanvas(w, h); paint(c.getContext('2d'), c); return c; })());
const hmKeep = (key, w, h) => HMC[key + w + 'x' + h] || (HMC[key + w + 'x' + h] = mkCanvas(w, h));
const hmE = (x, cx, cy, rx, ry, rot = 0) => { x.beginPath(); x.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); };
const hmShade = (x, cx, cy, rx, ry, a, c = '14,6,8') => { x.save(); x.translate(cx, cy); x.scale(1, ry / rx); x.fillStyle = rg(x, 0, 0, 0, rx, [[0, `rgba(${c},${a})`], [0.6, `rgba(${c},${a * 0.55})`], [1, `rgba(${c},0)`]]); x.fillRect(-rx, -rx, rx * 2, rx * 2); x.restore(); };
const hmF = q => q / 60;                                                  // frame -> seconds
// a smooth track through [frame, value] keys (values numbers); hmT(keys)(f)
const hmT = K => f => mrV(K, f);
const hmHump = (f, a, b) => f <= a || f >= b ? 0 : Math.sin(Math.PI * (f - a) / (b - a));

// ---------------------------------------------------------------- a flame: a teardrop in two skins and its halo
function hmFlame(ctx, x, y, h, t, seed, k = 1) {
    const fl = 1 + 0.07 * noise1(t * 9 + seed, 3) + 0.04 * noise1(t * 23 + seed, 5), hh = h * fl, lean = h * (0.10 * noise1(t * 2.1 + seed, 4) + 0.06 * noise1(t * 7 + seed * 3, 6)), w = hh * 0.25;
    glow(ctx, x, y - hh * 0.5, h * 5.6, '#ff9438', 0.34 * k * fl, 'screen'); glow(ctx, x, y - hh * 0.5, h * 1.7, '#ffcc78', 0.6 * k, 'screen');
    const P = (q, dy) => { ctx.beginPath(); ctx.moveTo(x + lean * q, y - hh * q - dy); ctx.bezierCurveTo(x + w * q * 0.5 + lean * 0.4, y - hh * 0.66 * q - dy, x + w * q, y - hh * 0.30 * q - dy, x, y - dy); ctx.bezierCurveTo(x - w * q, y - hh * 0.30 * q - dy, x - w * q * 0.6 + lean * 0.4, y - hh * 0.62 * q - dy, x + lean * q, y - hh * q - dy); };
    P(1, 0); ctx.fillStyle = lg(ctx, 0, y, 0, y - hh, [[0, 'rgba(255,150,50,0.55)'], [0.25, '#ffb040'], [0.7, '#ffd878'], [1, '#ff9a30']]); ctx.fill(); P(0.66, hh * 0.05); ctx.fillStyle = lg(ctx, 0, y, 0, y - hh * 0.7, [[0, 'rgba(150,170,255,0.45)'], [0.25, '#fff2c0'], [1, '#fffbe8']]); ctx.fill();
}

// ---------------------------------------------------------------- limbs: tapered capsules, all the ink first and all the cloth after (one outline, no seams)
function hmLimb(ctx, P, c, o = {}) {                                      // P: [[x, y, r], ...]
    const cap = (a, b) => { const g = Math.atan2(b[1] - a[1], b[0] - a[0]); ctx.arc(a[0], a[1], a[2], g + Math.PI / 2, g + Math.PI * 1.5); ctx.arc(b[0], b[1], b[2], g - Math.PI / 2, g + Math.PI / 2); ctx.closePath(); };
    ctx.lineJoin = 'round'; ctx.strokeStyle = col(INK, 0.92); ctx.lineWidth = o.ink ?? 6; for (let i = 0; i < P.length - 1; i++) { ctx.beginPath(); cap(P[i], P[i + 1]); ctx.stroke(); }
    const lx = o.lx ?? 1;
    for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l, dx / l], s = n[0] * lx >= 0 ? 1 : -1, r = Math.max(a[2], b[2]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        ctx.beginPath(); cap(a, b); ctx.fillStyle = lg(ctx, m[0] + n[0] * r * s, m[1] + n[1] * r * s, m[0] - n[0] * r * s, m[1] - n[1] * r * s, [[0, c[1]], [0.35, c[0]], [0.68, c[0]], [1, c[2]]]); ctx.fill(); }
}
// a boot seen from the front-side: toe toward dir
function hmBoot(ctx, x, y, s, dir, c = ['#2e1e16', '#54392a', '#100906']) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); ctx.beginPath(); ctx.moveTo(-34, -52); ctx.lineTo(30, -54); ctx.bezierCurveTo(34, -30, 46, -20, 66, -14); ctx.bezierCurveTo(84, -8, 86, 8, 70, 12); ctx.lineTo(-34, 12); ctx.bezierCurveTo(-44, -4, -42, -30, -34, -52); ctx.closePath();
    ctx.fillStyle = lg(ctx, -40, -50, 70, 10, [[0, c[2]], [0.45, c[0]], [1, c[1]]]); ctx.fill(); ink(ctx, 4.5); ctx.beginPath(); ctx.moveTo(-36, 8); ctx.lineTo(74, 8); ink(ctx, 7, c[2]); ctx.strokeStyle = col(c[1], 0.7); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(8, -46); ctx.quadraticCurveTo(22, -26, 48, -15); ctx.stroke(); ctx.restore();
}
// standing legs: hip -> knee -> ankle, the knee going out sideways as the body sinks (seen from the front)
function hmLegs(ctx, o) {
    const { hips, feet, L, r0, r1, r2, c } = o;
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, H = hips[i], F = feet[i], d = Math.hypot(F[0] - H[0], F[1] - H[1]), bend = Math.sqrt(Math.max(0, L * L - d * d)) * 0.34, K = [(H[0] + F[0]) / 2 + s * bend, (H[1] + F[1]) / 2 - bend * 0.15];
        hmLimb(ctx, [[H[0], H[1], r0], [K[0], K[1], r1], [F[0], F[1], r2]], o.cs ? c : c, { lx: o.lx });
        if (o.sock) hmLimb(ctx, [[lerp(K[0], F[0], 0.2), lerp(K[1], F[1], 0.2), r1 * 0.9], [F[0], F[1], r2]], o.sock, { lx: o.lx, ink: 5 });
        if (o.boot) hmBoot(ctx, F[0], F[1], o.boot, s); else { const k = r2 / 24; ctx.save(); ctx.translate(F[0], F[1]); ctx.scale(k * s, k); ctx.beginPath(); ctx.moveTo(-22, -16); ctx.bezierCurveTo(8, -20, 52, -6, 56, 8); ctx.bezierCurveTo(58, 20, 30, 22, -16, 20); ctx.bezierCurveTo(-30, 16, -30, -8, -22, -16); ctx.closePath(); ctx.fillStyle = (o.sock || c)[0]; ctx.fill(); ink(ctx, 4.5); ctx.restore(); }
    }
}

// the face rig blurs its soft shadows over its whole canvas: give it one no larger than a head (clipped, so no frame depends on another)
function hmHead(orig, slot, key) {
    return function (g, who, x, y, s, ex, Lt, t, o) {
        const m = g.getTransform(), X = Math.floor(m.a * (x - 290 * s) + m.e), Y = Math.floor(m.d * (y - 380 * s) + m.f), Wd = Math.ceil(m.a * 580 * s) + 2, Hd = Math.ceil(m.d * 760 * s) + 2;
        const c = hmKeep('head' + slot, Math.ceil(580 * s * key) + 40, Math.ceil(760 * s * key) + 40), k = c.getContext('2d');
        k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.filter = 'none'; k.clearRect(0, 0, c.width, c.height);
        k.save(); k.beginPath(); k.rect(0, 0, Wd, Hd); k.clip(); k.setTransform(m.a, 0, 0, m.d, m.e - X, m.f - Y);
        const P = window.pooled; window.pooled = (pk, w, h) => (w === W && h === H) ? P('hmH' + slot + pk, c.width, c.height) : P(pk, w, h);
        try { orig(k, who, x, y, s, ex, Lt, t, o); } finally { window.pooled = P; k.restore(); }
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, X, Y); g.restore();
    };
}

// ---------------------------------------------------------------- one person of the body kit on a canvas of its own size (the kit's full-frame scratch
// canvases are swapped for small ones while he is drawn), lit by the room, then laid into the picture.  F: { slot, C, Q, x, y (lap), s, box (man units),
// cw, ch (that canvas), things(St, i), under/mid/post(l, St), skip [bool, bool], light {dir, key, dark, rim} }
function hmForearm(l, A, C) {
    const E = A.E, Wr = A.W, a = Math.atan2(Wr[1] - E[1], Wr[0] - E[0]), r = 62 * (C.r || 1);
    l.save(); l.beginPath(); l.arc(E[0], E[1], r, a + Math.PI / 2, a + Math.PI * 1.5); l.arc(Wr[0], Wr[1], r, a - Math.PI / 2, a + Math.PI / 2); l.closePath(); l.clip(); bkCols(C, () => bkSleeve(l, A, C)); l.restore();
}
const hmOverTrunk = (A, C) => [0, 0.35, 0.7, 1].some(u => { const x = lerp(A.E[0], A.W[0], u), y = lerp(A.E[1], A.W[1], u); return Math.abs(x) < 215 * (C.w || 1) && y > -600 && y < 80; }) && A.W[2] > A.E[2] - 120;
function hmFig(ctx, t, F) {
    const m = ctx.getTransform(), sc = F.s, [bx0, by0, bx1, by1] = F.box;
    const X0 = Math.floor(m.a * (F.x + bx0 * sc) + m.e), Y0 = Math.floor(m.d * (F.y + by0 * sc) + m.f), Wd = Math.min(F.cw, Math.ceil(m.a * (bx1 - bx0) * sc) + 1), Hd = Math.min(F.ch, Math.ceil(m.d * (by1 - by0) * sc) + 1);
    const L = hmKeep('fig' + F.slot, F.cw, F.ch), l = L.getContext('2d');
    l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-over'; l.globalAlpha = 1; l.filter = 'none'; l.clearRect(0, 0, F.cw, F.ch);
    l.save(); l.beginPath(); l.rect(0, 0, Wd, Hd); l.clip(); l.setTransform(m.a, 0, 0, m.d, m.e - X0, m.f - Y0); l.translate(F.x, F.y); l.scale(sc, sc);
    const orig = window.pooled, head = window.dsHead; let St = null;
    window.pooled = (key, w, h) => (w === W && h === H) ? orig('hm' + F.slot + key, F.cw, F.ch) : orig(key, w, h);
    const soft = window.SOFTTEETH; window.SOFTTEETH = true; window.dsHead = hmHead(head, F.slot, m.a * sc * 1.04);
    try {
        St = bkState(F.Q, t, t * 60, F.C); St.over = F.over; St.overFace = F.overFace; St.Lt = F.Lt;
        if (F.under) F.under(l, St);
        bkMan(l, t, St);
        if (F.mid) F.mid(l, St);
        for (const i of [0, 1]) { const A = St.arms[i]; if (!A) continue; if (F.whole && F.whole[i]) { bkCols(F.C, () => { bkSleeve(l, A, F.C); bkCap(l, A, St.B, St.F, F.C); }); } else if (!(F.noFore && F.noFore[i]) && hmOverTrunk(A, F.C)) hmForearm(l, A, F.C); }
        for (const i of [0, 1]) { const A = St.arms[i]; if (A && !(F.skip && F.skip[i])) bkFore(l, A, t, F.things ? F.things(St, i) : [], F.C); }
        if (F.post) F.post(l, St);
    } finally { window.pooled = orig; window.SOFTTEETH = soft; window.dsHead = head; l.restore(); }
    if (F.light) hmLight(l, L, Wd, Hd, F.light, X0, Y0, m, F);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L, 0, 0, Wd, Hd, X0, Y0, Wd, Hd); ctx.restore();
    return St;
}
// the room's light on a figure: warm toward the flame, deep cool-brown away from it, and a thin edge of firelight on that side
function hmLight(l, L, Wd, Hd, o, X0, Y0, m, F) {
    const sx = m.a * o.at[0] + m.e - X0, sy = m.d * o.at[1] + m.f - Y0, r = (o.r || 800) * m.a;
    l.save(); l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-atop';
    l.fillStyle = rg(l, sx, sy, r * 0.08, r, [[0, `rgba(255,168,74,${o.key ?? 0.20})`], [0.38, `rgba(240,130,60,${(o.key ?? 0.20) * 0.35})`], [0.62, `rgba(${o.mid || '46,16,30'},${(o.dark ?? 0.34) * 0.45})`], [1, `rgba(${o.far || '20,8,26'},${o.dark ?? 0.34})`]]); l.fillRect(0, 0, Wd, Hd);
    l.restore();
    if (o.rim) { const R = hmKeep('rim' + F.slot, F.cw, F.ch), r2 = R.getContext('2d'), ang = sx > Wd * 0.5 ? -0.32 : Math.PI + 0.32, d = 3.4 * m.a;
        r2.setTransform(1, 0, 0, 1, 0, 0); r2.globalCompositeOperation = 'source-over'; r2.clearRect(0, 0, F.cw, F.ch); r2.drawImage(L, 0, 0, Wd, Hd, 0, 0, Wd, Hd); r2.globalCompositeOperation = 'destination-out'; r2.drawImage(L, 0, 0, Wd, Hd, -Math.cos(ang) * d, -Math.sin(ang) * d, Wd, Hd); r2.globalCompositeOperation = 'source-in'; r2.fillStyle = '#ffb060'; r2.fillRect(0, 0, Wd, Hd);
        l.save(); l.setTransform(1, 0, 0, 1, 0, 0); l.beginPath(); l.rect(0, 0, Wd, Hd); l.clip(); l.globalCompositeOperation = 'lighter'; l.globalAlpha = o.rim; l.drawImage(R, 0, 0, Wd, Hd, 0, 0, Wd, Hd); l.restore(); }
}

// hands that touch, from one person or from several, go into one drawing (one depth order with what they hold), and each cuff or roll is laid
// over its own arm after. parts: [{ F, St, i }] (that arm must be skipped by its owner); items: [{ z, draw(ctx) }] in shot coordinates
function hmMeet(ctx, t, parts, items, box, light, opt = {}) {
    let x0 = box[0], y0 = box[1], x1 = box[0] + box[2], y1 = box[1] + box[3];
    for (const { F, St, i } of parts) { const A = St.arms[i]; if (!A) continue; const pad = 120 * F.s; for (const q of [A.S, A.E, A.W, A.G.tip(1), A.G.tip(4)]) { const X = F.x + q[0] * F.s, Y = F.y + q[1] * F.s; x0 = Math.min(x0, X - pad); y0 = Math.min(y0, Y - pad); x1 = Math.max(x1, X + pad); y1 = Math.max(y1, Y + pad); } }
    const m = ctx.getTransform(), cw = 860, ch = 860, X0 = Math.max(0, Math.floor(m.a * x0 + m.e)), Y0 = Math.max(0, Math.floor(m.d * y0 + m.f)), Wd = Math.min(cw, Math.ceil(m.a * x1 + m.e) - X0), Hd = Math.min(ch, Math.ceil(m.d * y1 + m.f) - Y0); if (Wd <= 0 || Hd <= 0) return;
    const L = hmKeep('meet', cw, ch), l = L.getContext('2d'); l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-over'; l.filter = 'none'; l.clearRect(0, 0, cw, ch);
    l.save(); l.beginPath(); l.rect(0, 0, Wd, Hd); l.clip(); l.setTransform(m.a, 0, 0, m.d, m.e - X0, m.f - Y0);
    const orig = window.pooled; window.pooled = (key, w, h) => (w === W && h === H) ? orig('hmMeet' + key, cw, ch) : orig(key, w, h);
    try {
    const list = [];
    for (const { F, St, i, sleeve } of parts) { const A = St.arms[i]; if (A && sleeve) { l.save(); l.translate(F.x, F.y); l.scale(F.s, F.s);
        if (sleeve === 'fore') { const E = A.E, Wr = A.W, a = Math.atan2(Wr[1] - E[1], Wr[0] - E[0]), r = 62 * (F.C.r || 1); l.beginPath(); l.arc(E[0], E[1], r, a + Math.PI / 2, a + Math.PI * 1.5); l.arc(Wr[0], Wr[1], r, a - Math.PI / 2, a + Math.PI / 2); l.closePath(); l.clip(); }
        bkCols(F.C, () => bkSleeve(l, A, F.C)); if (sleeve === true && !opt.sleeves && F.C.torso !== 'vest') bkCap(l, A, St.B, St.F, F.C); l.restore(); } }
    if (!opt.sleeves) {
    for (const { F, St, i } of parts) { const A = St.arms[i]; if (!A) continue; const o = opt.trim && A.L ? Object.assign({}, A.G.o, { arm: Object.assign({}, A.G.o.arm, { len: Math.max(12, Math.hypot(A.W[0] - A.L.end[0], A.W[1] - A.L.end[1]) / A.s - 62) }) }) : A.G.o; /* the bare arm's round end stays inside the cuff */ const pz = F.pinZ && F.pinZ[i] ? (A.G.tip(0)[2] + A.G.tip(4)[2]) / 2 : 0; list.push({ G: KH.hand(Object.assign({}, o, { x: F.x + o.x * F.s, y: F.y + o.y * F.s, z: -pz * F.s + (F.zo ? F.zo[i] : 0), s: o.s * F.s })), S: (F.handSkin && F.handSkin[i]) || F.C.skin, ink: 2.4, zb: (F.zb && F.zb[i]) || undefined }); }
    KH.ks(l); KH.draw(l, list.concat(items), { lt: MRLDIR });
    // the cuffs; fs 1 keeps the turned-back roll its full thickness however the forearm is turned
    for (const { F, St, i } of parts) { const A = St.arms[i]; if (!A) continue; const far = Object.assign({}, A, { fs: 1, G: KH.hand(Object.assign({}, A.G.o, { x: A.G.o.x + 1e5 })) }); l.save(); l.translate(F.x, F.y); l.scale(F.s, F.s); bkFore(l, far, t, [], F.C); l.restore(); }
    }
    } finally { window.pooled = orig; }
    l.restore();
    if (light) hmLight(l, L, Wd, Hd, light, X0, Y0, m, { slot: 'meet', cw, ch });
    ctx.save(); if (opt.below != null) { ctx.beginPath(); ctx.rect(-200, opt.below - 3, W + 400, H); ctx.clip(); } ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L, 0, 0, Wd, Hd, X0, Y0, Wd, Hd); ctx.restore();
}

// ---------------------------------------------------------------- hands, placed in the picture. A key: [frame, x, y, z, a, roll, pitch, pose, how]
// x, y: a point of the SHOT; how: what lies there ('wrist' | 'pinch' | 'palm' | 'tips')
function hmTrack(K) {
    const ch = [1, 2, 3, 4, 5, 6].map(i => K.map(k => [k[0], k[i]]));
    return f => { let i = 0; while (i < K.length - 1 && f >= K[i + 1][0]) i++; const n = K[Math.min(i + 1, K.length - 1)], u = i >= K.length - 1 ? 1 : clamp((f - K[i][0]) / Math.max(1, n[0] - K[i][0])), v = ch.map(q => mrV(q, f));
        return { x: v[0], y: v[1], z: v[2], a: v[3], roll: v[4], pitch: v[5], pose: KH.mix(K[i][7], n[7], smoother(u)), how: u < 0.5 ? K[i][8] : n[8] }; };
}
function hmOff(o, how) {
    if (how === 'wrist') return [0, 0];
    const G = KH.hand(Object.assign({}, o, { x: 0, y: 0 }));
    if (how === 'pinch') { const a = G.tip(0), b = G.tip(4); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
    if (how === 'tips') { const a = G.tip(1), b = G.tip(2); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
    const p = G.at([96, 0, -22]); return [p[0], p[1]];
}
// -> the hand object the kit wants (man units of the figure whose lap is at (fx, fy) with s shot px per unit); h: +1 the hand on the left of the picture
function hmHand(v, fx, fy, s, K, h, t, live = 0.02) {
    const p = KH.live(v.pose, t, live, h), H = { x: (v.x - fx) / s, y: (v.y - fy) / s, z: v.z, a: v.a, roll: v.roll, pitch: v.pitch, h, p, pole: v.pole };
    const off = hmOff({ s: MRKS * (1 + H.z / 2600), a: H.a, roll: H.roll, pitch: H.pitch, h, K, p }, v.how || 'wrist'); H.x -= off[0]; H.y -= off[1];
    return H;
}
const HMP = {                                                             // hand poses of this file
    rest: MRP.rest, soft: MRP.soft, open: MRP.open, hold: MRP.hold, reach: MRP.reach, under: MRP.under, grip: MRP.grip, grip2: MRP.grip2,
    wide: HKPOSE.wide, shut: HKPOSE.shut,
    cup: KH.P.cup, pinch: KH.P.pinch, relax: KH.P.relax, fist: KH.P.fist,
};

// ================================================================ F1 · the father comes home (bt26-bt30, frames 900-1006)
const HM1 = { t0: bt(26), t1: bt(30), f27: bt(27) * 60, f28: bt(28) * 60, f29: bt(29) * 60 };
const HM1CAM = t => { const k = smoother(span(t, 15.25, 16.72)); return { z: 1.02 + 0.15 * k, x: lerp(540, 478, k), y: lerp(760, 700, k) }; };
const HM1L = { candle: [704, 1052], fire: [866, 1020] };

// ---- the room, painted once at 1.25 times the shot
function hmRoomPaint(x) {
    x.scale(1.25, 1.25);
    const r = rngFrom(41);
    // the limewashed back wall, smoked toward the ceiling
    x.fillStyle = lg(x, 0, 0, 0, 1180, [[0, '#2a1c16'], [0.22, '#5a402e'], [0.6, '#8a6848'], [1, '#6a4c36']]); x.fillRect(0, 0, W, 1200);
    for (let i = 0; i < 2600; i++) { const px = r() * W, py = r() * 1180; x.fillStyle = r() < 0.5 ? `rgba(30,16,10,${0.05 + 0.09 * r()})` : `rgba(255,226,180,${0.03 + 0.06 * r()})`; hmE(x, px, py, 2 + r() * 9, 1 + r() * 4, r() * 3); x.fill(); }
    for (const [px, py, rx, ry, a] of [[600, 1050, 150, 130, 0.30], [520, 140, 260, 120, 0.34], [990, 470, 200, 110, 0.36], [430, 700, 80, 220, 0.20]]) hmShade(x, px, py, rx, ry, a, '34,20,12');
    x.strokeStyle = 'rgba(30,14,8,0.35)'; x.lineWidth = 2; for (const [a, b] of [[[540, 90], [556, 250]], [[730, 700], [712, 860]], [[505, 780], [520, 930]]]) { x.beginPath(); x.moveTo(...a); x.quadraticCurveTo(a[0] + 18, (a[1] + b[1]) / 2, ...b); x.stroke(); }
    // skirting and the boards of the floor, running away to the wall
    x.fillStyle = lg(x, 0, 1150, 0, 1184, [[0, '#4a2e1c'], [1, '#22140c']]); x.fillRect(0, 1150, W, 34);
    x.fillStyle = lg(x, 0, 1180, 0, H, [[0, '#3c2416'], [0.35, '#66422a'], [1, '#2a170e']]); x.fillRect(0, 1180, W, H - 1180);
    const vp = [560, 420];
    for (let i = -9; i <= 9; i++) { const bx = 540 + i * 190, a = [lerp(vp[0], bx, (1184 - vp[1]) / (H - vp[1])), 1184]; x.beginPath(); x.moveTo(...a); x.lineTo(bx, H); ink(x, 3.4, '#170c07', 0.8); x.beginPath(); x.moveTo(a[0] + 3, a[1]); x.lineTo(bx + 7, H); ink(x, 1.6, '#a8764a', 0.45); }
    for (let i = 0; i < 260; i++) { const px = r() * W, py = 1190 + r() * 730, k = (py - vp[1]) / (H - vp[1]), dx = (px - vp[0]) / (py - vp[1]); x.strokeStyle = r() < 0.6 ? 'rgba(24,10,4,0.38)' : 'rgba(255,206,150,0.16)'; x.lineWidth = 1 + 2 * r() * k; x.beginPath(); x.moveTo(px, py); x.lineTo(px + dx * 60 * k, py + 60 * k); x.stroke(); }
    // ceiling: a smoked beam and joists
    x.fillStyle = lg(x, 0, 0, 0, 84, [[0, '#130b08'], [1, '#2c1c12']]); x.fillRect(0, 0, W, 78); pcPlank(x, -20, 58, W + 40, 44, ['#3a2416', '#6a4830', '#140b06'], 7);
    for (const jx of [80, 420, 770]) pcPlank(x, jx, -10, 66, 76, ['#2c1b10', '#4c3220', '#0e0704'], jx, true);
    // ---- the small sash window: blue dusk, a neighbour's chimney, frost
    { const X = 552, Y = 330, Ww = 196, Hh = 286;
        x.fillStyle = '#2a1a12'; x.fillRect(X - 22, Y - 24, Ww + 44, Hh + 44); pcPlank(x, X - 26, Y - 30, Ww + 52, 20, ['#6a4a32', '#9a7450', '#22140a'], 3);
        x.fillStyle = lg(x, 0, Y, 0, Y + Hh, [[0, '#131f40'], [0.55, '#2c4272'], [0.85, '#5a6c9a'], [1, '#8a80a0']]); x.fillRect(X, Y, Ww, Hh);
        x.fillStyle = '#0f1730'; poly(x, [[X, Y + 224], [X + 40, Y + 190], [X + 62, Y + 204], [X + 62, Y + 150], [X + 84, Y + 150], [X + 84, Y + 214], [X + 122, Y + 178], [X + 176, Y + 214], [X + Ww, Y + 204], [X + Ww, Y + Hh], [X, Y + Hh]]); x.fill();
        x.fillStyle = 'rgba(255,190,100,0.85)'; x.fillRect(X + 126, Y + 224, 13, 16); x.fillRect(X + 142, Y + 224, 13, 16); glow(x, X + 140, Y + 232, 44, '#ffb060', 0.35);
        for (let i = 0; i < 46; i++) { x.fillStyle = `rgba(214,230,255,${0.3 + 0.6 * r()})`; hmE(x, X + r() * Ww, Y + r() * Hh * 0.82, 1 + 2 * r(), 1 + 2 * r()); x.fill(); }
        for (const [cx, cy] of [[X, Y + Hh], [X + Ww, Y + Hh], [X + Ww, Y]]) { x.fillStyle = rg(x, cx, cy, 4, 90, [[0, 'rgba(210,228,255,0.55)'], [1, 'rgba(210,228,255,0)']]); x.fillRect(X, Y, Ww, Hh); }
        x.strokeStyle = '#4a3a2e'; x.lineWidth = 12; x.strokeRect(X, Y, Ww, Hh); x.lineWidth = 8; for (const [a, b] of [[[X + Ww / 2, Y], [X + Ww / 2, Y + Hh]], [[X, Y + Hh / 2], [X + Ww, Y + Hh / 2]]]) { x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); }
        x.strokeStyle = '#8a7258'; x.lineWidth = 2.4; x.strokeRect(X + 6, Y + 6, Ww - 12, Hh - 12);
        pcPlank(x, X - 30, Y + Hh + 8, Ww + 60, 26, ['#7a6a58', '#a89880', '#3a2e22'], 9);
        // a checked curtain tied back
        const C = () => { x.beginPath(); x.moveTo(X + Ww + 30, Y - 34); x.lineTo(X + Ww - 62, Y - 30); x.bezierCurveTo(X + Ww - 48, Y + 80, X + Ww - 6, Y + 150, X + Ww + 4, Y + 178); x.bezierCurveTo(X + Ww - 20, Y + 230, X + Ww - 34, Y + 290, X + Ww - 30, Y + Hh + 30); x.lineTo(X + Ww + 36, Y + Hh + 24); x.closePath(); };
        C(); x.fillStyle = lg(x, X + Ww - 60, 0, X + Ww + 30, 0, [[0, '#a8563e'], [0.5, '#7c3426'], [1, '#3e140e']]); x.fill(); x.save(); C(); x.clip(); x.fillStyle = 'rgba(240,220,180,0.22)'; for (let q = 0; q < 8; q++) x.fillRect(X + Ww - 70 + q * 17, Y - 40, 6, Hh + 80); for (let q = 0; q < 20; q++) x.fillRect(X + Ww - 70, Y - 30 + q * 19, 110, 6); x.restore(); C(); ink(x, 3.2);
        x.beginPath(); x.moveTo(X + Ww - 14, Y + 170); x.lineTo(X + Ww + 30, Y + 184); ink(x, 10, '#d8b878'); }
    // a shelf of blue and white
    { pcPlank(x, 480, 262, 250, 20, PCWOOD, 17); const mug = (mx, w, h, c) => { x.fillStyle = lg(x, mx, 0, mx + w, 0, [[0, '#f4ead4'], [0.6, '#cfc4ae'], [1, '#6a6258']]); x.beginPath(); x.roundRect(mx, 262 - h, w, h, 6); x.fill(); ink(x, 2.6); x.fillStyle = c; x.fillRect(mx + 3, 262 - h * 0.64, w - 6, h * 0.16); x.beginPath(); x.arc(mx + w + 3, 262 - h * 0.5, h * 0.22, -1.4, 1.4); ink(x, 4, '#b8b0a0'); };
        mug(500, 38, 46, '#2e4a86'); mug(552, 34, 40, '#2e4a86'); x.fillStyle = lg(x, 610, 0, 690, 0, [[0, '#f4ead4'], [1, '#8a8070']]); hmE(x, 652, 228, 40, 36); x.fill(); ink(x, 3); x.strokeStyle = '#2e4a86'; x.lineWidth = 4; hmE(x, 652, 228, 28, 25); x.stroke(); hmE(x, 652, 228, 10, 9); x.fillStyle = '#3e5c98'; x.fill(); }
    // ---- the range in its stone recess, and the mantel over it
    { x.fillStyle = lg(x, 750, 0, 790, 0, [[0, '#7a6a5a'], [1, '#4a3c30']]); x.fillRect(752, 588, 340, 600); x.strokeStyle = 'rgba(30,18,10,0.6)'; x.lineWidth = 3; for (let q = 0; q < 8; q++) { x.beginPath(); x.moveTo(752, 620 + q * 74); x.lineTo(790, 622 + q * 74); x.stroke(); }
        x.fillStyle = '#140b08'; x.fillRect(786, 640, 300, 545); x.fillStyle = rg(x, 866, 1020, 20, 360, [[0, 'rgba(150,70,26,0.75)'], [1, 'rgba(60,20,8,0)']]); x.fillRect(786, 640, 300, 545);
        const iron = (a, b, w, h) => { x.fillStyle = lg(x, a, 0, a + w, 0, [[0, '#17120f'], [0.3, '#38302a'], [0.55, '#221c18'], [1, '#0a0706']]); x.beginPath(); x.roundRect(a, b, w, h, 8); x.fill(); ink(x, 3.2); x.strokeStyle = 'rgba(255,170,100,0.20)'; x.lineWidth = 2.4; x.strokeRect(a + 6, b + 6, w - 12, h - 12); };
        iron(792, 900, 300, 44); iron(786, 944, 172, 226); x.fillStyle = '#0c0504'; x.beginPath(); x.roundRect(806, 968, 132, 128, 10); x.fill(); iron(962, 952, 128, 190); x.fillStyle = 'rgba(255,190,110,0.12)'; x.fillRect(974, 966, 104, 6);
        x.fillStyle = rg(x, 988, 1040, 1, 13, [[0, '#ffe8b0'], [1, '#7a5418']]); hmE(x, 990, 1044, 12, 12); x.fill(); ink(x, 2.4);
        // hooks: a ladle and a toasting fork
        for (const [hx, len] of [[820, 150], [1042, 178]]) { x.beginPath(); x.moveTo(hx, 668); x.lineTo(hx + 4, 668 + len); ink(x, 7, '#6a5a44'); x.beginPath(); x.moveTo(hx, 668); x.lineTo(hx + 4, 668 + len); ink(x, 2, '#e0c088', 0.6); } hmE(x, 824, 830, 24, 16); x.fillStyle = '#5a4a36'; x.fill(); ink(x, 3); for (const d of [-10, 0, 10]) { x.beginPath(); x.moveTo(1046 + d * 0.3, 832); x.lineTo(1046 + d, 868); ink(x, 4, '#6a5a44'); }
        // the kettle
        { const kx = 1004, ky = 900; x.fillStyle = lg(x, kx - 60, 0, kx + 60, 0, [[0, '#6a5440'], [0.22, '#2a221e'], [1, '#0e0a08']]); x.beginPath(); x.moveTo(kx - 56, ky); x.bezierCurveTo(kx - 70, ky - 72, kx + 70, ky - 72, kx + 56, ky); x.closePath(); x.fill(); ink(x, 3.4); x.beginPath(); x.moveTo(kx - 48, ky - 30); x.quadraticCurveTo(kx - 86, ky - 40, kx - 96, ky - 78); x.lineTo(kx - 82, ky - 80); x.quadraticCurveTo(kx - 74, ky - 52, kx - 40, ky - 46); x.closePath(); x.fillStyle = '#241c18'; x.fill(); ink(x, 3); x.beginPath(); x.arc(kx, ky - 62, 40, Math.PI * 1.06, Math.PI * 1.94); ink(x, 8, '#14100c'); x.strokeStyle = 'rgba(255,180,100,0.55)'; x.lineWidth = 4; x.beginPath(); x.moveTo(kx - 44, ky - 24); x.quadraticCurveTo(kx - 34, ky - 48, kx - 8, ky - 54); x.stroke(); }
        // the mantel and what a poor house is proud of
        pcPlank(x, 736, 588, 370, 38, ['#5a3620', '#96683e', '#1e1008'], 23); x.fillStyle = 'rgba(8,3,2,0.55)'; x.fillRect(752, 626, 340, 20);
        x.save(); x.translate(766, 588); x.scale(0.8, 0.8); x.translate(-922, -588); x.fillStyle = lg(x, 886, 0, 958, 0, [[0, '#8a5a30'], [0.4, '#5e3a1e'], [1, '#22120a']]); x.beginPath(); x.moveTo(884, 588); x.lineTo(884, 514); x.quadraticCurveTo(922, 478, 960, 514); x.lineTo(960, 588); x.closePath(); x.fill(); ink(x, 3.2); hmE(x, 922, 528, 26, 26); x.fillStyle = '#eee4c8'; x.fill(); ink(x, 2.6); x.beginPath(); x.moveTo(922, 528); x.lineTo(922, 510); x.moveTo(922, 528); x.lineTo(936, 534); ink(x, 2.6, '#2a1a10'); x.restore();
        x.fillStyle = lg(x, 956, 0, 1012, 0, [[0, '#3e6a5a'], [0.4, '#2a4c42'], [1, '#122420']]); x.beginPath(); x.roundRect(956, 530, 56, 58, 6); x.fill(); ink(x, 3); x.strokeStyle = '#d0a850'; x.lineWidth = 3; x.strokeRect(964, 542, 40, 30);
        for (const [dx, f] of [[1052, -1]]) { x.save(); x.translate(dx, 588); x.scale(f, 1); x.fillStyle = lg(x, -20, 0, 24, 0, [[0, '#f8eeda'], [1, '#a89880']]); x.beginPath(); x.moveTo(-18, 0); x.bezierCurveTo(-24, -34, -8, -40, -6, -52); x.bezierCurveTo(-14, -74, 16, -80, 16, -62); x.bezierCurveTo(28, -58, 24, -48, 14, -48); x.bezierCurveTo(22, -30, 22, -14, 20, 0); x.closePath(); x.fill(); ink(x, 2.8); x.fillStyle = '#9a4a2a'; hmE(x, -5, -64, 7, 12, 0.4); x.fill(); x.fillStyle = '#1a0e08'; hmE(x, 8, -65, 2.6, 2.6); x.fill(); x.restore(); }
        // the fender
        x.beginPath(); x.moveTo(762, 1188); x.lineTo(1090, 1188); x.lineTo(1100, 1226); x.lineTo(748, 1226); x.closePath(); x.fillStyle = lg(x, 0, 1188, 0, 1226, [[0, '#d8a858'], [0.4, '#8a6028'], [1, '#2a1808']]); x.fill(); ink(x, 3.2); }
    // ---- the clothes maid on its cords, stockings and a small shirt drying in the warmth
    { x.strokeStyle = '#8a7258'; x.lineWidth = 3; for (const rx of [462, 1052]) { x.beginPath(); x.moveTo(rx, 60); x.lineTo(rx, 150); x.moveTo(rx, 150); x.lineTo(rx - 26, 196); x.stroke(); }
        const sock = (sx, sy, len, c, sw) => { x.save(); x.translate(sx, sy); x.rotate(sw); x.beginPath(); x.moveTo(-17, -6); x.lineTo(17, -6); x.lineTo(14, len * 0.7); x.bezierCurveTo(16, len * 0.86, 44, len * 0.82, 48, len * 0.96); x.bezierCurveTo(50, len * 1.1, 8, len * 1.12, -10, len * 0.98); x.closePath(); x.fillStyle = lg(x, -18, 0, 24, 0, [[0, c[1]], [0.5, c[0]], [1, c[2]]]); x.fill(); ink(x, 3); for (let q = 0; q < 4; q++) { x.beginPath(); x.moveTo(-16, 8 + q * 8); x.lineTo(16, 8 + q * 8); ink(x, 1.6, c[2], 0.7); } x.restore(); };
        sock(636, 162, 112, ['#7a6a5a', '#a89478', '#3c3028'], 0.03); sock(690, 160, 104, ['#7a6a5a', '#a89478', '#3c3028'], -0.06);
        x.beginPath(); x.moveTo(792, 156); x.lineTo(878, 156); x.lineTo(906, 214); x.lineTo(884, 224); x.lineTo(870, 200); x.lineTo(872, 282); x.quadraticCurveTo(834, 294, 796, 280); x.lineTo(800, 200); x.lineTo(784, 222); x.lineTo(764, 210); x.closePath(); x.fillStyle = lg(x, 764, 0, 906, 0, [[0, '#c8b89a'], [0.6, '#a8987c'], [1, '#54483a']]); x.fill(); ink(x, 3);
        sock(968, 162, 96, ['#6e3a30', '#9a5a48', '#341812'], 0.05); sock(1016, 160, 90, ['#6e3a30', '#9a5a48', '#341812'], -0.02);
        pcPlank(x, 430, 148, 660, 18, ['#6a4830', '#a8784c', '#22120a'], 27); pcPlank(x, 410, 190, 660, 14, ['#4a3020', '#7a5438', '#180c06'], 29); }
    // ---- the lobby partition with the door (the door leaf itself moves and is painted live)
    { x.fillStyle = lg(x, -40, 0, 420, 0, [[0, '#1a1e18'], [0.55, '#36402f'], [1, '#475240']]); x.fillRect(-40, 70, 462, 1290);
        for (let q = -40; q < 420; q += 46) { x.fillStyle = 'rgba(10,12,8,0.55)'; x.fillRect(q, 70, 3, 1290); x.fillStyle = 'rgba(200,200,150,0.10)'; x.fillRect(q + 3, 70, 3, 1290); }
        for (let i = 0; i < 700; i++) { x.fillStyle = r() < 0.5 ? 'rgba(8,8,6,0.22)' : 'rgba(230,224,180,0.07)'; hmE(x, -40 + r() * 460, 70 + r() * 1290, 1 + 4 * r(), 2 + 8 * r()); x.fill(); }
        pcPlank(x, 404, 66, 30, 1300, ['#5a3a24', '#8a6040', '#1e100a'], 31, true); x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(434, 80, 26, 1280);
        // the frame of the door
        pcPlank(x, 62, 196, 318, 30, ['#4a2c1a', '#7c5232', '#1a0c06'], 33); for (const fx of [62, 350]) pcPlank(x, fx, 222, 30, 1140, ['#4a2c1a', '#7c5232', '#1a0c06'], fx, true);
        // a peg with a child's muffler
        x.beginPath(); x.arc(22, 470, 9, 0, TAU); x.fillStyle = '#8a6a40'; x.fill(); ink(x, 2.6); x.beginPath(); x.moveTo(14, 470); x.bezierCurveTo(-8, 540, 2, 640, -10, 720); x.lineTo(30, 726); x.bezierCurveTo(30, 640, 46, 540, 30, 470); x.closePath(); x.fillStyle = '#7c2e2a'; x.fill(); ink(x, 3); for (let q = 0; q < 6; q++) { x.beginPath(); x.moveTo(-6, 540 + q * 32); x.lineTo(34, 536 + q * 32); ink(x, 7, '#c8a068', 0.55); }
        x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(-40, 1340, 470, 24); }
    // the rag rug before the hearth
    { const cx = 850, cy = 1440; for (const [rx, ry, c] of [[300, 92, '#4a2a22'], [262, 80, '#7a6a4a'], [224, 68, '#6e2e26'], [186, 57, '#3e4a58'], [148, 45, '#8a6a40'], [108, 33, '#5a2a30'], [64, 20, '#7a7050']]) { hmE(x, cx, cy, rx, ry); x.fillStyle = c; x.fill(); ink(x, 2.6, '#22100a', 0.6); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + rx; x.beginPath(); x.moveTo(cx + Math.cos(a) * rx * 0.97, cy + Math.sin(a) * ry * 0.97); x.lineTo(cx + Math.cos(a + 0.06) * (rx - 30), cy + Math.sin(a + 0.06) * (ry - 9)); ink(x, 2, '#e8d0a0', 0.20); } } }
}
const hmRoom = () => hmCache('room', 1350, 2400, hmRoomPaint);
// warm pools and deep corners over the empty room (multiplied)
const hmRoomDark = () => hmCache('roomDark', 540, 960, x => { x.scale(0.5, 0.5); x.fillStyle = '#806058'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
    for (const [cx, cy, rad, c, a] of [[720, 1020, 900, '#e89448', 0.78], [866, 1000, 440, '#e87030', 0.55], [480, 640, 760, '#a87a58', 0.52]]) { x.fillStyle = rg(x, cx, cy, 30, rad, [[0, col(c, a)], [0.55, col(c, a * 0.45)], [1, col(c, 0)]]); x.fillRect(0, 0, W, H); } });

// ---- the table in front of the mother: deal boards, the one candle, a loaf, a mug
function hmTablePaint(x) {
    // legs and the dark under it
    for (const lx of [690, 1040]) pcPlank(x, lx, 1268, 46, 560, ['#4a2e1a', '#7c5430', '#180c05'], lx, true);
    pcPlank(x, 668, 1248, 450, 66, ['#56361f', '#8a5e36', '#1e0f06'], 51); x.strokeStyle = 'rgba(20,8,2,0.8)'; x.lineWidth = 3.4; x.strokeRect(668, 1248, 450, 66); x.beginPath(); x.roundRect(830, 1262, 150, 38, 4); ink(x, 2.6, '#1e0f06'); hmE(x, 906, 1281, 9, 9); x.fillStyle = '#b08848'; x.fill(); ink(x, 2);
    // the top seen from a little above
    poly(x, [[660, 1186], [1130, 1186], [1130, 1250], [630, 1250]]); x.fillStyle = lg(x, 630, 1250, 1000, 1180, [[0, '#a8743e'], [0.3, '#c08c50'], [0.7, '#8a5c32'], [1, '#54361c']]); x.fill(); ink(x, 3.4);
    x.save(); poly(x, [[660, 1186], [1130, 1186], [1130, 1250], [630, 1250]]); x.clip(); const r = rngFrom(63); for (let i = 0; i < 90; i++) { const px = 640 + r() * 500, py = 1190 + r() * 58; x.strokeStyle = r() < 0.6 ? 'rgba(70,36,12,0.45)' : 'rgba(255,226,170,0.28)'; x.lineWidth = 1 + 1.6 * r(); x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 30, py - 2 + 4 * r(), px + 50 + 40 * r(), py); x.stroke(); }
    for (const py of [1206, 1228]) { x.beginPath(); x.moveTo(630, py); x.lineTo(1130, py - 2); ink(x, 2.4, '#3a1c08', 0.6); } x.restore();
    x.beginPath(); x.moveTo(630, 1252); x.lineTo(1130, 1252); ink(x, 7, '#6a4424');
    // the loaf on its board, the knife, a mug
    hmShade(x, 850, 1222, 96, 20, 0.6); x.fillStyle = '#8a6038'; x.beginPath(); x.roundRect(784, 1208, 150, 22, 6); x.fill(); ink(x, 2.6);
    x.beginPath(); x.moveTo(802, 1210); x.bezierCurveTo(796, 1148, 898, 1140, 906, 1208); x.closePath(); x.fillStyle = lg(x, 800, 1150, 908, 1210, [[0, '#d89a54'], [0.45, '#a8682c'], [1, '#54300e']]); x.fill(); ink(x, 3); for (const d of [0, 30, 58]) { x.beginPath(); x.moveTo(822 + d, 1166); x.quadraticCurveTo(832 + d, 1180, 828 + d, 1196); ink(x, 5, '#e8bc7c', 0.8); }
    x.beginPath(); x.moveTo(920, 1226); x.lineTo(1000, 1212); ink(x, 7, '#c8c4bc'); x.beginPath(); x.moveTo(996, 1213); x.lineTo(1028, 1208); ink(x, 10, '#4a2a14');
    hmShade(x, 1064, 1222, 54, 14, 0.6); x.fillStyle = lg(x, 1032, 0, 1092, 0, [[0, '#a89880'], [0.4, '#6a5a48'], [1, '#241c14']]); x.beginPath(); x.roundRect(1034, 1152, 56, 68, 8); x.fill(); ink(x, 3); x.beginPath(); x.arc(1094, 1184, 17, -1.5, 1.5); ink(x, 7, '#5a4c3c');
    // the candlestick
    hmShade(x, 704, 1222, 70, 16, 0.55); x.fillStyle = lg(x, 668, 0, 742, 0, [[0, '#f8d88a'], [0.35, '#c89a48'], [1, '#4a3010']]); hmE(x, 704, 1214, 40, 13); x.fill(); ink(x, 2.8); x.beginPath(); x.moveTo(692, 1212); x.lineTo(694, 1180); x.lineTo(714, 1180); x.lineTo(716, 1212); x.closePath(); x.fill(); ink(x, 2.6); hmE(x, 704, 1180, 17, 6); x.fill(); ink(x, 2.4); x.beginPath(); x.arc(748, 1208, 13, -2.0, 2.0); ink(x, 6, '#b08638');
    x.fillStyle = lg(x, 692, 0, 716, 0, [[0, '#fff2d0'], [0.5, '#f0d8a8'], [1, '#a88c60']]); x.beginPath(); x.moveTo(694, 1180); x.lineTo(695, 1082); x.quadraticCurveTo(704, 1074, 713, 1082); x.lineTo(714, 1180); x.closePath(); x.fill(); ink(x, 2.4, '#6a4a20'); x.beginPath(); x.moveTo(697, 1088); x.bezierCurveTo(694, 1110, 700, 1112, 699, 1128); ink(x, 4.5, '#fff4d8'); x.beginPath(); x.moveTo(704, 1080); x.lineTo(705, 1066); ink(x, 2.6, '#1a0e08');
}
const hmTable = () => hmCache('table', 1180, 1920, hmTablePaint);
// near the lens, soft: the back of a chair
const hmNear1 = () => hmCache('near1', 540, 960, x => { const c = mkCanvas(540, 960), g = c.getContext('2d'); g.scale(0.5, 0.5);
    for (const px of [-20, 132]) pcPlank(g, px, 1250, 50, 700, ['#2a170c', '#5a3820', '#0a0402'], px + 40, true);
    for (const [py, h] of [[1282, 74], [1420, 44]]) { g.beginPath(); g.moveTo(-30, py); g.quadraticCurveTo(70, py - 40, 190, py + 6); g.lineTo(188, py + h); g.quadraticCurveTo(70, py + h - 34, -30, py + h); g.closePath(); g.fillStyle = lg(g, -30, py - 30, 190, py + h, [[0, '#4a2c18'], [0.7, '#2a170c'], [1, '#6a4020']]); g.fill(); ink(g, 5); }
    x.filter = 'blur(3.5px)'; x.drawImage(c, 0, 0); });

// the fire behind the bars, the steam, the candle
function hmFire(ctx, t) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(806, 968, 132, 128, 10); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, 1000, 0, 1096, [[0, 'rgba(120,30,6,0.25)'], [0.6, '#c8501a'], [1, '#ff9a30']]); ctx.fillRect(806, 968, 132, 128);
    for (let i = 0; i < 16; i++) { const cx = 812 + (i % 8) * 17 + 6 * hash(i), cy = 1084 - (i >> 3) * 20, k = 0.6 + 0.4 * Math.sin(t * (3 + i % 3) + i * 1.9); ctx.fillStyle = cm('#3a0e04', '#ffc45a', k * 0.75); hmE(ctx, cx, cy, 13, 9, hash(i + 5) * 2); ctx.fill(); ink(ctx, 1.6, '#2a0a02', 0.7); }
    ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const bx = 822 + i * 20, hh = 34 + 26 * fbm(t * 3.4 + i * 4.2, i), ph = 8 * fbm(t * 2.2 + i, i + 9); ctx.fillStyle = 'rgba(255,150,40,0.55)'; ctx.beginPath(); ctx.moveTo(bx - 12, 1076); ctx.bezierCurveTo(bx - 8, 1056, bx + ph - 6, 1052, bx + ph, 1070 - hh); ctx.bezierCurveTo(bx + ph + 4, 1048, bx + 12, 1056, bx + 12, 1076); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    for (const by of [992, 1022, 1052]) { ctx.beginPath(); ctx.moveTo(800, by); ctx.lineTo(944, by); ink(ctx, 9, '#120a06'); ctx.beginPath(); ctx.moveTo(800, by - 2); ctx.lineTo(944, by - 2); ink(ctx, 2, '#c87838', 0.7); }
    glow(ctx, 870, 1040, 330, '#ff7a28', 0.30 + 0.05 * fbm(t * 7, 2), 'screen');
    // a breath of steam from the kettle
    for (let i = 0; i < 4; i++) { const u = ((t * 0.55 + i * 0.25) % 1), px = 906 - 26 * u - 12 * Math.sin(u * 5 + i), py = 818 - 110 * u; hmShade(ctx, px, py, 14 + 34 * u, 12 + 26 * u, 0.20 * Math.sin(Math.PI * u), '230,224,210'); }
}
function hmCandle(ctx, t, lean = 0) { ctx.save(); ctx.translate(705, 1066); ctx.rotate(lean); hmFlame(ctx, 0, 0, 44, t, 3); ctx.restore(); }
// the door leaf, swinging shut behind him: open 0..1; through the gap the blue street and snow
function hmDoor(ctx, t, open) {
    ctx.save(); ctx.beginPath(); ctx.rect(92, 226, 258, 1134); ctx.clip();
    const gap = 250 * open;
    ctx.fillStyle = '#1c1208'; ctx.fillRect(92, 226, 258, 1134);
    if (gap > 1) { ctx.save(); ctx.beginPath(); ctx.rect(92, 226, gap, 1134); ctx.clip(); ctx.fillStyle = lg(ctx, 0, 226, 0, 1360, [[0, '#16244a'], [0.45, '#3e5a92'], [0.75, '#6a80b4'], [1, '#9aaace']]); ctx.fillRect(92, 226, 258, 1134);
        ctx.fillStyle = '#101a34'; poly(ctx, [[92, 700], [170, 640], [170, 590], [196, 590], [196, 650], [250, 690], [250, 1360], [92, 1360]]); ctx.fill(); ctx.fillStyle = 'rgba(255,192,100,0.8)'; ctx.fillRect(130, 760, 20, 26);
        for (let i = 0; i < 60; i++) { const u = (hash(i) + t * (0.16 + 0.12 * hash(i + 2))) % 1, px = 92 + 250 * hash(i + 9) + 22 * Math.sin(t * 2 + i), py = 226 + 1134 * u; ctx.fillStyle = `rgba(230,240,255,${0.45 + 0.4 * hash(i + 4)})`; hmE(ctx, px, py, 2 + 3 * hash(i + 7), 2 + 3 * hash(i + 7)); ctx.fill(); }
        ctx.restore(); }
    // the leaf, hinged at the right jamb, seen swinging in: it narrows from the left as it opens
    const x0 = 92 + gap, sk = 26 * open;
    poly(ctx, [[x0, 226 - sk], [350, 226], [350, 1360], [x0, 1360 + sk]]); ctx.fillStyle = lg(ctx, x0, 0, 350, 0, [[0, '#6a442a'], [0.3, '#543420'], [1, '#2a180c']]); ctx.fill(); ink(ctx, 3.4);
    for (let i = 1; i < 5; i++) { const u = i / 5, px = lerp(x0, 350, u); ctx.beginPath(); ctx.moveTo(px, lerp(226 - sk, 226, u)); ctx.lineTo(px, lerp(1360 + sk, 1360, u)); ink(ctx, 3, '#1a0c04', 0.75); }
    for (const py of [380, 1150]) { ctx.beginPath(); ctx.moveTo(x0 + 8, py - sk * 0.4); ctx.lineTo(346, py); ink(ctx, 16, '#1c1612'); for (let i = 0; i < 4; i++) { ctx.fillStyle = '#6a5a48'; hmE(ctx, lerp(x0 + 20, 334, i / 3), py - sk * 0.4 * (1 - i / 3), 4, 4); ctx.fill(); } }
    ctx.beginPath(); ctx.moveTo(x0 + 22, 946); ctx.lineTo(x0 + 66, 944); ink(ctx, 13, '#2c2420'); hmE(ctx, x0 + 24, 946, 9, 9); ctx.fillStyle = '#4a3c30'; ctx.fill(); ink(ctx, 2);
    ctx.restore();
    if (open > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 92 + gap * 0.5, 800, 420, '#6c8ce0', 0.35 * clamp(open * 2.4)); ctx.restore(); }
}

// ---- the people of F1
function hm1Dad(t) {
    const f = t * 60, f9 = HM1.f29;
    const body = mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[900, -62, 8, 0.030, -0.12, -6, 12], [908, -68, 6, 0.038, -0.14, -6, 14], [915, -40, 6, 0.016, -0.08, 2, 14], [924, 36, 14, -0.012, 0.05, 6, 16], [931, 70, 2, -0.026, 0.09, 8, 20], [941, 48, -8, -0.002, 0.10, 6, 28], [953, 54, -10, -0.012, 0.12, 6, 30], [960, 76, -2, -0.008, 0.11, 6, 22], [970, 56, 12, 0.040, 0.14, 6, 4], [983, 74, 36, 0.064, 0.18, 8, -2], [993, 66, 26, 0.050, 0.16, 8, 4], [1006, 70, 28, 0.056, 0.16, 8, 4]]);
    const head = mrTab(['x', 'y', 's'], [[900, -4, 0, 1], [914, 0, -6, 1], [930, 8, 2, 1], [953, 12, 6, 1], [962, 8, -2, 1], [978, 10, 16, 1], [992, 6, 10, 1], [1006, 8, 12, 1]]);
    const look = mrTab(['yaw', 'pitch', 'roll'], [[900, 0.26, 0.10, -0.02], [914, 0.30, 0.18, 0.02], [930, 0.36, 0.22, 0.05], [945, 0.38, 0.28, 0.06], [957, 0.40, 0.30, 0.07], [970, 0.24, 0.30, 0.08], [984, 0.30, 0.28, 0.10], [996, 0.40, 0.24, 0.10], [1006, 0.40, 0.22, 0.09]]);
    const eyes = mrTab(['lx', 'ly'], [[900, 0.30, 0.30], [908, 0.42, 0.42], [920, 0.40, 0.45], [932, 0.55, 0.55], [950, 0.56, 0.58], [960, 0.30, 0.56], [976, 0.28, 0.55], [990, 0.50, 0.48], [996, 0.56, 0.42], [1006, 0.58, 0.34]]);
    const face = seFaces([[900, { smile: 0.55, cheek: 0.45, lidL: 0.22, open: 0.06, browOut: 0.15 }], [916, { smile: 0.82, cheek: 0.72, lidL: 0.34, open: 0.22, upper: 0.3, browOut: 0.36 }], [932, { smile: 0.90, cheek: 0.80, lidL: 0.36, open: 0.30, upper: 0.45, browOut: 0.55, browIn: 0.2 }], [953, { smile: 0.96, cheek: 0.86, lidL: 0.48, lidU: 0.86, open: 0.42, upper: 0.55, browOut: 0.4 }], [972, { smile: 0.60, cheek: 0.52, lidL: 0.40, lidU: 0.84, open: 0.08, browIn: 0.24 }], [990, { smile: 0.66, cheek: 0.58, lidL: 0.44, lidU: 0.82, open: 0.02, browIn: 0.30 }], [1006, { smile: 0.78, cheek: 0.68, lidL: 0.46, lidU: 0.86, open: 0.06, browIn: 0.22 }]]);
    return { seed: 3, body, head, look, eyes, face, blinks: [918, 996] };
}
// the paper cone: where its mouth is in the shot. Up out of reach, teased higher, then given
function hm1Cone(t) {
    const f = t * 60, q = K => mrV(K, f);
    // down between his father's chest and Tom's head, then in under the boy's chin
    const x = q([[900, 414], [912, 438], [928, 472], [940, 486], [953, 500], [961, 484], [966, 432], [970, 368], [974, 350], [978, 362], [982, 398], [986, 426], [1006, 427]]);
    const y = q([[900, 486], [912, 372], [928, 250], [940, 226], [953, 198], [961, 250], [966, 350], [970, 460], [974, 580], [978, 700], [982, 784], [986, 818], [1006, 814]]);
    const rot = q([[900, 0.18], [916, 0.05], [928, -0.10], [938, 0.06], [953, -0.16], [964, 0.06], [974, -0.08], [986, 0.04], [1006, 0.06]]);
    return { x, y, rot };
}
const HMCONE = { rx: 48, ry: 15, len: 136 };
function hmConeDraw(ctx, t, c, fx, fy, s) {                                // in the man units of whoever holds it
    const X = (c.x - fx) / s, Y = (c.y - fy) / s, rx = HMCONE.rx / s, ry = HMCONE.ry / s, len = HMCONE.len / s;
    const cs = Math.cos(c.rot), sn = Math.sin(c.rot), at = (dx, dy) => [X + dx * cs - dy * sn, Y + dx * sn + dy * cs], R = 14.5 / s;
    mtCone(ctx, X, Y, c.rot, { rx, ry, len, tip: 4 / s, crush: 0.35, fill: 0.5 }, g => { for (const [dx, dy, i] of [[-24, 3, 1], [-6, 7, 4], [13, 6, 7], [27, 2, 2], [-15, -6, 9], [3, -3, 3], [19, -7, 5], [-2, -13, 8]]) { const p = at(dx / s, dy / s); pcCandySprite(g, p[0], p[1], R, i, PCBATCH, c.rot + i); } });
}
function hm1Figs(t) {
    const f = t * 60, f9 = HM1.f29, f7 = HM1.f27, f8 = HM1.f28;
    // ------------------------------------------------ the father
    const D = { x: 272, y: 748, s: 0.52, C: FC.dad };
    const c = hm1Cone(t), cs = Math.cos(c.rot), sn = Math.sin(c.rot), cAt = (dx, dy) => [c.x + dx * cs - dy * sn, c.y + dx * sn + dy * cs];
    const dR = hmTrack([[900, 112, 742, 20, 3.433, 0.3, 0.3, HMP.grip2, 'wrist'], [911, 116, 748, 20, 3.433, 0.3, 0.3, HMP.grip2, 'wrist'], [926, 196, 834, 60, 1.75, 0.5, 0.2, HMP.relax, 'wrist'], [950, 218, 866, 80, 1.62, 0.5, 0.2, HMP.relax, 'wrist'], [972, 212, 878, 60, 1.72, 0.5, 0.2, HMP.soft, 'wrist'], [992, 220, 882, 60, 1.68, 0.5, 0.2, HMP.relax, 'wrist'], [1006, 220, 884, 60, 1.68, 0.5, 0.2, HMP.relax, 'wrist']])(f);
    const grip = cAt(-30, 62), aL = mrV([[900, -0.75], [916, -1.05], [930, -1.22], [953, -1.30], [962, -1.05], [970, -0.45], [978, 0.25], [986, 0.70], [1006, 0.70]], f);
    const dL = { x: grip[0], y: grip[1], z: 120, a: aL, roll: 0.55, pitch: 0.1, pose: HMP.hold, how: 'palm' };
    dR.pole = f < 915 ? [-1, 0.55, -0.4] : undefined;
    const headK = smoother(span(f, 984, 1001));
    const eK = [[900, -0.5, 1.0, -0.5], [906, 0.1, 1.0, -0.4], [912, 0.8, 0.7, -0.2], [920, 1.0, 0.2, 0.1], [932, 1.0, -0.1, 0.1], [953, 1.0, -0.15, 0.1], [961, 0.5, 0.6, 0.0], [968, -0.3, 0.95, -0.2], [975, -0.6, 0.8, -0.3], [984, -0.55, 1.0, -0.35], [1006, -0.45, 1.0, -0.35]];
    const elbow = H => { H.pole = [1, 2, 3].map(j => mrV(eK.map(k => [k[0], k[j]]), f)); H.fix = 1; return H; };
    D.Q = Object.assign(hm1Dad(t), { R: () => hmHand(dR, D.x, D.y, D.s, D.C.K, 1, t), L: (ff, tt, St) => {
        if (headK <= 0) return elbow(hmHand(dL, D.x, D.y, D.s, D.C.K, -1, t));
        const A = hmHand(dL, D.x, D.y, D.s, D.C.K, -1, t), ruf = smooth(span(f, 997, 1002)), th = tomHead(), B = hmHand({ x: th[0] - 62 + 7 * ruf * Math.sin((f - 997) * 0.55), y: th[1] - 30 + 2 * ruf * Math.cos((f - 997) * 0.55), z: 190, a: 0.46, roll: 0.45, pitch: 0.3, pose: HMP.soft, how: 'wrist' }, D.x, D.y, D.s, D.C.K, -1, t);
        // up first, then over: the hand comes down on his hair from above and never crosses the boy's face
        const ku = 1 - Math.pow(1 - headK, 2.6), ko = Math.pow(headK, 1.9), H = { h: A.h, x: lerp(A.x, B.x, ko), y: lerp(A.y, B.y, ku) - 58 * Math.sin(Math.PI * headK), z: lerp(A.z, B.z, ku), a: lerp(A.a, B.a, ko), roll: lerp(A.roll, B.roll, headK), pitch: lerp(A.pitch, B.pitch, headK), p: KH.mix(A.p, B.p, headK) };
        return elbow(H);
    } });
    D.meet = true; D.skip = [false, true];                 // his cone hand is always laid in the joined drawing, so nothing changes layer on the way down
    D.zb = [null, f < 994 ? { f0: -600, f1: -600, f2: -600, f3: -600, palm: -600, th: 600 } : null]; D.whole = [false, f >= 955];
    D.slot = 'dad'; D.box = [-480, -1320, 660, 420]; D.cw = 720; D.ch = 1070; D.light = { at: [620, 820], r: 800, key: 0.30, dark: 0.22, rim: 0.55 };
    D.mid = (l, St) => { hm1CoatSkirt(l, t, D, St); hm1VestHem(l, D, St); };
    // ------------------------------------------------ Tom, on his toes, at his father's coat
    const toe = smooth(span(f, 910, 922)) * (1 - smooth(span(f, 966, 980))), tug = hmHump(f, f7 - 4, f7 + 12) + hmHump(f, f8 - 4, f8 + 12);
    const T = { x: 482 - 8 * tug + mrV([[900, 20], [916, 0], [960, 0], [HM1.f29, 26], [1006, 26]], f), y: 986 - 22 * toe - 3 * tug, s: 0.385, C: FC.tom };
    const tR = hmTrack([[900, 420, 990, 60, 2.6, 0.5, 0.2, HMP.reach, 'pinch'], [912, 356, 872, 80, 2.90, 1.35, 0.1, HMP.hold, 'palm'], [f7 + 2, 367, 880, 80, 2.82, 1.35, 0.1, HMP.hold, 'palm'], [f7 + 14, 353, 866, 80, 2.96, 1.35, 0.1, HMP.hold, 'palm'], [f8 + 3, 368, 882, 80, 2.80, 1.35, 0.1, HMP.hold, 'palm'], [962, 360, 874, 80, 2.88, 1.35, 0.1, HMP.hold, 'palm'], [f9 + 3, 372, 884, 150, 0.12, 0.9, 0.2, HMP.hold, 'wrist'], [1006, 370, 886, 150, 0.12, 0.9, 0.2, HMP.hold, 'wrist']])(f);
    const tL = hmTrack([[900, 552, 872, 80, -0.9, 0.5, 0.1, HMP.relax, 'wrist'], [916, 556, 812, 130, -1.45, 2.4, 0.2, HMP.open, 'palm'], [930, 552, 772, 150, -1.55, 2.6, 0.2, HMP.open, 'palm'], [950, 550, 764, 150, -1.60, 2.6, 0.2, HMP.reach, 'palm'], [966, 540, 800, 140, -1.8, 2.4, 0.2, HMP.open, 'palm'], [f9 + 2, 452, 900, 140, -2.533, 0.6, 0.2, HMP.hold, 'palm'], [1006, 452, 902, 140, -2.533, 0.6, 0.2, HMP.hold, 'palm']])(f);
    if (f > 962) tL.pole = [0.12, 1, -0.15];
    T.Q = { seed: 11, breath: 3.1,
        body: mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[900, -10, 0, -0.02, -0.1, 0, 0], [916, -26, -8, -0.075, -0.18, 24, 0], [f7 + 4, -12, -4, -0.050, -0.16, 30, 4], [f8 + 3, -28, -8, -0.078, -0.18, 26, 0], [962, -18, -6, -0.055, -0.14, 20, 0], [f9 + 4, -4, 12, -0.015, -0.10, 4, 4], [992, -2, 4, -0.020, -0.10, 6, 6], [1006, -4, 2, -0.028, -0.12, 6, 6]]),
        head: mrTab(['x', 'y', 's'], [[900, 0, 0, 1], [920, -8, -14, 1], [950, -6, -18, 1], [f9 + 4, 0, 14, 1], [994, -6, -8, 1], [1006, -8, -12, 1]]),
        look: mrTab(['yaw', 'pitch', 'roll'], [[900, -0.30, -0.14, 0], [918, -0.34, -0.26, -0.06], [948, -0.30, -0.34, -0.07], [966, -0.34, -0.22, -0.05], [f9 + 2, -0.14, 0.22, 0.02], [990, -0.16, 0.18, 0.03], [1000, -0.34, -0.20, -0.09], [1006, -0.34, -0.22, -0.10]]),
        eyes: mrTab(['lx', 'ly'], [[900, -0.45, -0.40], [920, -0.40, -0.62], [956, -0.30, -0.66], [f9 - 8, -0.20, 0.30], [986, -0.20, 0.36], [993, -0.50, -0.55], [1006, -0.50, -0.56]]),
        face: seFaces([[900, { smile: 0.5, cheek: 0.4, open: 0.18, upper: 0.3, lidU: 1.05, browOut: 0.3 }], [924, { smile: 0.66, cheek: 0.55, open: 0.40, upper: 0.4, lidU: 1.08, browOut: 0.55, browIn: 0.35, pupil: 1.1 }], [960, { smile: 0.58, cheek: 0.45, open: 0.30, lidU: 1.10, browIn: 0.45, browOut: 0.45, pupil: 1.15 }], [f9 + 4, { smile: 0.55, cheek: 0.5, open: 0.14, lidU: 1.04, browOut: 0.35, pupil: 1.15 }], [1006, { smile: 0.95, cheek: 0.85, lidL: 0.35, open: 0.26, upper: 0.5, browOut: 0.45 }]]),
        blinks: [912, 975],
        R: (ff, tt, St) => { const H = hmHand(tR, T.x, T.y, T.s, T.C.K, 1, t), k = smooth(span(f, 904, 913)), kc = smoother(span(f, 962, f9 + 3)); if (k <= 0) return H;
            const S = seSh(St.B, St.F, -1, [H.x, H.y, H.z]), E = seElbow(S, [H.x, H.y, H.z], -1, H).E;
            // from the coat to the cone the forearm swings round like a clock hand, up and over, and the hand stays with it
            const phi = lerp(-2.17, -0.30, kc), R_ = lerp(53, 48, kc), wx = T.x + H.x * T.s, wy = T.y + H.y * T.s; let ex = tR.x + 30, ey = tR.y + 44;
            if (f >= 958) { const q = smooth(span(f, 958, 964)); ex = lerp(ex, wx - R_ * Math.cos(phi), q); ey = lerp(ey, wy - R_ * Math.sin(phi), q); H.a = phi + lerp(-1.23, 0.42, kc); }
            return hmElbow(H, St, T, -1, lerp(T.x + E[0] * T.s, ex, k), lerp(T.y + E[1] * T.s, ey, k), lerp(E[2], 60 + 40 * kc, k)); },
        L: () => hmHand(tL, T.x, T.y, T.s, T.C.K, -1, t) };
    D.grip = { x: tR.x - 40, y: tR.y + 6, k: smooth(span(f, 908, 914)) * (1 - smooth(span(f, 962, 968))) };
    T.slot = 'tom'; T.box = [-580, -1100, 440, 320]; T.cw = 480; T.ch = 660; T.meet = f >= 968; T.skip = [T.meet, T.meet]; T.zo = [240, 240]; T.light = { at: [700, 1000], r: 620, key: 0.30, dark: 0.20, rim: 0.6 };
    function tomHead() { const St = bkState(T.Q, t, f, T.C); return [T.x + St.head.x * T.s, T.y + (St.head.y - 150 * T.C.hs) * T.s]; }
    // ------------------------------------------------ Will: two steps in, a crouch, one real jump, a landing, then the cone
    const u = clamp((f - (f7 + 1)) / (f8 - f7 - 1)), air = (f > f7 + 1 && f < f8) ? 4 * u * (1 - u) : 0;
    const jx = mrV([[900, 668], [908, 640], [917, 616], [924, 606], [f8, 600], [966, 604], [1006, 602]], f);
    const G = { x: jx, y: 1040 - 118 * air - 6 * hmHump(f, 900, 910) - 5 * hmHump(f, 910, 920), s: 0.333, C: FC.will };
    const armUp = smooth(span(f, f7 - 1, f7 + 9)) * (1 - smooth(span(f, f8 - 8, f8 + 6))), back = hmHump(f, 914, f7 + 3), clasp = smooth(span(f, 966, 982));
    const arm = (s) => {                                                  // s = -1 the arm on the left of the picture
        const sh = [G.x + s * 62, G.y - 154], down = [sh[0] + s * 30, sh[1] + 150], bk = [sh[0] + s * 74, sh[1] + 112], up = [sh[0] + s * 8 - 34, sh[1] - 170 - (s < 0 ? 14 : 0)], cl = [G.x - 14 + s * 30, sh[1] + 70 + (s < 0 ? 6 : 0)];
        const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; let p = mix(down, bk, back); p = mix(p, up, armUp); p = mix(p, cl, clasp);
        const a0 = Math.PI / 2 - s * 0.25, a1 = -Math.PI / 2 + s * 0.10, a2 = -Math.PI / 2 - s * 0.55, ang = mrAng(mrAng(a0, a1, armUp), a2, clasp);
        return { x: p[0], y: p[1], z: 90 + 70 * clasp, a: ang, roll: lerp(lerp(0.5, 2.7, armUp), 0.8, clasp), pitch: 0.1, pose: KH.mix(KH.mix(HMP.relax, HMP.open, armUp), HMP.grip2, clasp * 0.7), how: 'wrist' };
    };
    G.Q = { seed: 23, breath: 3.4,
        body: mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[900, 0, 8, -0.04, -0.14, 0, 0], [908, -8, -6, -0.02, -0.16, 4, 4], [916, -4, 14, -0.03, -0.14, 0, 0], [923, 0, 74, 0.02, -0.10, -8, -8], [f7 + 2, -4, -16, -0.02, -0.12, 22, 26], [f7 + 12, -4, -4, -0.035, -0.12, 30, 34], [f8 - 3, -2, -8, -0.01, -0.12, 20, 22], [f8 + 4, 0, 78, 0.02, -0.12, 6, -6], [f8 + 13, -2, -10, -0.025, -0.14, 4, 4], [976, -6, 2, -0.05, -0.16, 10, 8], [992, -16, 10, -0.085, -0.18, 14, 8], [1006, -16, 8, -0.080, -0.18, 14, 8]]),
        head: mrTab(['x', 'y', 's'], [[900, 0, 0, 1], [923, 0, 14, 1], [f7 + 4, -4, -14, 1], [f8 - 4, -2, -8, 1], [f8 + 6, 0, 22, 1], [968, -2, -6, 1], [992, -12, 4, 1], [1006, -12, 2, 1]]),
        look: mrTab(['yaw', 'pitch', 'roll'], [[900, -0.36, -0.20, 0], [920, -0.30, -0.06, 0.02], [f7 + 4, -0.36, -0.40, -0.04], [f8 - 4, -0.34, -0.34, 0.05], [f8 + 8, -0.36, -0.14, -0.02], [978, -0.30, 0.06, -0.10], [1006, -0.34, 0.10, -0.11]]),
        eyes: mrTab(['lx', 'ly'], [[900, -0.45, -0.5], [f7, -0.40, -0.7], [f8, -0.38, -0.66], [972, -0.50, -0.20], [1006, -0.52, -0.06]]),
        face: seFaces([[900, { smile: 0.5, cheek: 0.4, open: 0.2, upper: 0.35, lidU: 1.15, browOut: 0.35 }], [922, { smile: 0.35, open: 0.06, press: 0.35, lidU: 1.2, browIn: 0.3 }], [f7 + 8, { smile: 0.82, cheek: 0.6, open: 0.75, upper: 0.6, lidU: 1.25, browIn: 0.5, browOut: 0.55, pupil: 1.2 }], [f8 + 6, { smile: 0.80, cheek: 0.7, open: 0.40, upper: 0.5, lidL: 0.25, browOut: 0.4 }], [980, { smile: 0.55, cheek: 0.45, open: 0.28, lidU: 1.2, browIn: 0.45, browOut: 0.35, pupil: 1.3 }], [1006, { smile: 0.70, cheek: 0.55, open: 0.32, lidU: 1.18, browIn: 0.4, browOut: 0.45, pupil: 1.3 }]]),
        blinks: [f8 + 5],
        R: () => hmHand(arm(-1), G.x, G.y, G.s, G.C.K, 1, t), L: () => hmHand(arm(1), G.x, G.y, G.s, G.C.K, -1, t) };
    // his hair and shirt come a moment after him
    const vy = (ff) => { const uu = clamp((ff - (f7 + 1)) / (f8 - f7 - 1)); return (ff > f7 + 1 && ff < f8) ? (1 - 2 * uu) : 0; };
    G.sway = [6 * Math.sin(t * 7), 46 * (vy(f - 6) - 0.4 * hmHump(f, f8 + 2, f8 + 14))];
    G.slot = 'will'; G.box = [-440, -1300, 440, 320]; G.cw = 350; G.ch = 640; G.light = { at: [710, 1020], r: 560, key: 0.30, dark: 0.18, rim: 0.6 };
    G.air = air; G.mid = (l, St) => hm1Shirt(l, t, G, St);
    // ------------------------------------------------ their mother by the fire with a stocking to darn
    const M = { x: 898, y: 906, s: 0.50, C: FC.mam };
    const pull = hmHump(f, 902, 922) * 1 + hmHump(f, f7 - 6, f7 + 14) * 0.45, up = smooth(span(f, 920, 934)), soft = smooth(span(f, 972, 990));
    const mR = { x: 852 + 3 * Math.sin(t * 2.3), y: 872 + 4 * up, z: 190, a: -0.35, roll: 0.55, pitch: 0.2, pose: HMP.grip2, how: 'palm' };
    const mL = { x: 912 + 44 * pull - 8 * up, y: 866 - 66 * pull + 10 * up, z: 180, a: 3.55 - 0.25 * pull, roll: 0.45, pitch: 0.2, pose: HMP.shut, how: 'pinch' };
    mR.pole = [-0.18, 1, -0.2]; mL.pole = [0.2, 1, -0.2]; mR.z = 330; mL.z = 310;
    M.Q = { seed: 31, breath: 1.7,
        body: mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[900, 0, 4, 0.0, -0.20, 0, 0], [922, 0, 4, 0.0, -0.20, 0, 0], [938, -6, -4, -0.022, -0.26, 4, 4], [976, -10, -6, -0.034, -0.28, 4, 4], [1006, -8, -2, -0.030, -0.28, 2, 2]]),
        head: mrTab(['x', 'y', 's'], [[900, -6, 16, 1], [920, -6, 16, 1], [932, -10, -4, 1], [970, -14, -8, 1], [992, -14, 0, 1], [1006, -14, -2, 1]]),
        look: mrTab(['yaw', 'pitch', 'roll'], [[900, -0.08, 0.42, -0.02], [918, -0.08, 0.42, -0.02], [932, -0.36, 0.0, -0.04], [960, -0.42, -0.08, -0.03], [986, -0.40, 0.04, -0.11], [1006, -0.40, 0.04, -0.12]]),
        eyes: mrTab(['lx', 'ly'], [[900, 0.05, 0.62], [914, 0.0, 0.62], [920, -0.55, -0.10], [960, -0.55, -0.20], [976, -0.55, 0.05], [1006, -0.52, 0.08]]),
        face: seFaces([[900, { smile: 0.08, lidU: 0.92, press: 0.1 }], [920, { smile: 0.12, lidU: 1.0 }], [936, { smile: 0.52, cheek: 0.42, lidL: 0.22, browOut: 0.22 }], [968, { smile: 0.72, cheek: 0.62, lidL: 0.34, open: 0.12, upper: 0.3, browOut: 0.3 }], [990, { smile: 0.62, cheek: 0.56, lidL: 0.55, lidU: 0.62, browIn: 0.2 }], [1006, { smile: 0.66, cheek: 0.6, lidL: 0.5, lidU: 0.7, browIn: 0.2 }]]),
        blinks: [908, 924, 989],
        R: () => hmHand(mR, M.x, M.y, M.s, M.C.K, 1, t, 0.012), L: () => hmHand(mL, M.x, M.y, M.s, M.C.K, -1, t, 0.012) };
    // the stocking she darns, between her hands, and the thread
    M.mid = (l, St) => {
        const P = (X, Y) => [(X - M.x) / M.s, (Y - M.y) / M.s], k = 1 / M.s, a = P(848, 862), th = P(mL.x, mL.y);
        l.beginPath(); l.moveTo(a[0] - 30 * k, a[1] - 22 * k); l.bezierCurveTo(a[0] + 10 * k, a[1] - 34 * k, a[0] + 52 * k, a[1] - 18 * k, a[0] + 58 * k, a[1] + 4 * k); l.bezierCurveTo(a[0] + 34 * k, a[1] + 22 * k, a[0] + 14 * k, a[1] + 26 * k, a[0] + 8 * k, a[1] + 44 * k); l.bezierCurveTo(a[0] + 12 * k, a[1] + 88 * k, a[0] - 8 * k, a[1] + 110 * k, a[0] - 26 * k, a[1] + 100 * k); l.bezierCurveTo(a[0] - 28 * k, a[1] + 60 * k, a[0] - 40 * k, a[1] + 14 * k, a[0] - 30 * k, a[1] - 22 * k); l.closePath();
        l.fillStyle = '#8a7a66'; l.fill(); ink(l, 6); for (let i = 0; i < 6; i++) { l.beginPath(); l.moveTo(a[0] - 24 * k, a[1] + (2 + i * 15) * k); l.quadraticCurveTo(a[0] - 8 * k, a[1] + (8 + i * 15) * k, a[0] + 8 * k, a[1] + (i * 15) * k); ink(l, 3, '#4a3c2e', 0.7); }
        l.beginPath(); l.moveTo(a[0] + 40 * k, a[1] - 2 * k); l.quadraticCurveTo((a[0] + th[0]) / 2 + 10 * k, (a[1] + th[1]) / 2 + 30 * k * (1 - pull), th[0], th[1]); ink(l, 2.6, '#e8d8b0', 0.95);
    };
    M.slot = 'mam'; M.box = [-440, -1080, 440, 220]; M.cw = 520; M.ch = 770; M.light = { at: [1090, 940], r: 660, key: 0.30, dark: 0.34, rim: 0.7 };
    return { D, T, G, M, c };
}
// the skirts of coat and nightshirt are laid over the hem of the body, in the man units of their wearer, before the hands
function hm1CoatSkirt(l, t, D, St) {
    const f = t * 60, B = St.B, u = 1 / D.s, x = B.x, y = B.y * 0.35;
    const tug = hmHump(f, HM1.f27 - 4, HM1.f27 + 12) + hmHump(f, HM1.f28 - 4, HM1.f28 + 12), held = smooth(span(f, 908, 914)) * (1 - smooth(span(f, 962, 972))), pull = held * (30 + 14 * tug) * u, sw = 10 * Math.sin(t * 5.2) * (1 - smooth(span(f, 990, 1006)));
    const c = FC.dad.col.coat, O = [[x - 229, y + 4], [x + 229, y + 4], [x + 238 + pull * 0.55, y + 190], [x + 250 + pull, y + 500 - pull * 0.35], [x + 130 + pull * 0.4, y + 548], [x + 26, y + 500], [x - 6, y + 290], [x - 34, y + 510], [x - 244 + sw, y + 538], [x - 240, y + 180]];
    l.beginPath(); smoothPath(l, O, true, 0.14); l.fillStyle = lg(l, B.x - 220, -300, B.x + 220, -460, [[0, c[2]], [0.34, cm(c[0], c[2], 0.36)], [0.66, c[0]], [1, c[1]]]); l.fill();
    l.lineCap = 'round'; l.lineJoin = 'round'; l.strokeStyle = col(INK, 0.9); l.lineWidth = 6.4; l.beginPath(); smoothPath(l, O.slice(1).concat([O[0]]), false, 0.14); l.stroke();
    
    l.save(); l.beginPath(); smoothPath(l, O, true, 0.14); l.clip();
    if (D.grip && D.grip.k > 0) { const gx = (D.grip.x - D.x) / D.s, gy = (D.grip.y - D.y) / D.s; l.save(); l.globalAlpha = D.grip.k; for (const [a, r, w] of [[2.35, 130, 9], [3.15, 100, 7], [4.25, 90, 6]]) { l.beginPath(); l.moveTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r); l.quadraticCurveTo(gx + Math.cos(a - 0.3) * r * 0.55, gy + Math.sin(a - 0.3) * r * 0.55, gx + Math.cos(a) * 14, gy + Math.sin(a) * 14); ink(l, w, c[2], 0.6); } l.restore(); }
    l.beginPath(); l.moveTo(x - 6, y + 290); l.lineTo(x + 4, y + 70); ink(l, 6, c[2], 0.9); for (const [a, b] of [[[x - 120, y - 20], [x - 150 + sw, y + 540]], [[x + 110, y], [x + 140 + pull, y + 530]], [[x + 172, y + 12], [x + 246 + pull, y + 440]]]) { l.beginPath(); l.moveTo(...a); l.quadraticCurveTo((a[0] + b[0]) / 2 - 16, (a[1] + b[1]) / 2, ...b); ink(l, 11, c[2], 0.55); } l.restore();
}
function hm1VestHem(l, D, St) {
    const F = St.F, B = St.B, v = FC.dad.col.vest, P = () => { l.beginPath(); l.moveTo(...F(-58, -60)); l.lineTo(...F(66, -60)); l.lineTo(...F(66, 24)); l.quadraticCurveTo(...F(56, 62), ...F(34, 92)); l.lineTo(...F(4, 56)); l.lineTo(...F(-26, 90)); l.quadraticCurveTo(...F(-50, 60), ...F(-58, 24)); l.closePath(); };
    P(); l.fillStyle = lg(l, B.x - 70, 0, B.x + 80, 0, [[0, v[2]], [0.6, v[0]], [1, v[1]]]); l.fill(); l.lineCap = 'round';
    l.beginPath(); l.moveTo(...F(66, -60)); l.lineTo(...F(66, 24)); l.quadraticCurveTo(...F(56, 62), ...F(34, 92)); l.lineTo(...F(4, 56)); l.lineTo(...F(-26, 90)); l.quadraticCurveTo(...F(-50, 60), ...F(-58, 24)); l.lineTo(...F(-58, -60)); ink(l, 4.2);
    for (const yy of [-64, -2]) { const p = F(2, yy); l.fillStyle = 'rgba(0,0,0,0.5)'; hmE(l, p[0] - 2, p[1] + 3, 9, 9); l.fill(); l.fillStyle = rg(l, p[0] + 3, p[1] - 3, 1, 10, [[0, '#c8b890'], [1, '#4a3c28']]); hmE(l, p[0], p[1], 8.4, 8.4); l.fill(); ink(l, 1.8); }
}
function hm1Shirt(l, t, G, St) {
    const f = t * 60, B = St.B, x = B.x, y = B.y * 0.35, c = FC.will.col.shirt, sw = 30 * hmHump(f, HM1.f27, HM1.f28) - 42 * hmHump(f, HM1.f28, HM1.f28 + 14);
    const O = [[x - 249, y + 30], [x + 249, y + 30], [x + 256 + sw, y + 140], [x + 270 + sw, y + 300 - 0.3 * sw], [x + 70, y + 336], [x - 90, y + 322], [x - 268 - sw, y + 292 - 0.3 * sw], [x - 256 - sw, y + 136]];
    l.beginPath(); smoothPath(l, O, true, 0.2); l.fillStyle = lg(l, B.x - 230, -260, B.x + 230, -440, [[0, cm(c[0], c[2], 0.85)], [0.34, cm(c[0], c[2], 0.35)], [0.66, c[0]], [1, c[1]]]); l.fill();
    l.lineCap = 'round'; l.strokeStyle = col(INK, 0.9); l.lineWidth = 8; l.beginPath(); smoothPath(l, O.slice(1).concat([O[0]]), false, 0.2); l.stroke();
    for (const k of [-130, -40, 60, 150]) { l.beginPath(); l.moveTo(x + k * 0.7, y + 20); l.quadraticCurveTo(x + k, y + 140, x + k * 1.2 + sw, y + 318); ink(l, 9, c[2], 0.45); }
}
// one leg of a standing person: hip, knee where it is told, and a foot that rolls up onto its toes (heel: the angle of the lifted heel)
function hmLeg(ctx, H, floor, o) {
    const { dir, heel = 0, bend = 0, k, r0, r1, r2, c, sock, boot, lx = 1 } = o, b = boot || r2 / 24 * 0.8, cs = Math.cos(heel), sn = Math.sin(heel * dir);
    const toe = [floor[0] + dir * 60 * b, floor[1] + 10 * b], F = [toe[0] + (-dir * 60 * b * cs + 10 * b * sn), toe[1] - 60 * b * Math.sin(heel) - 10 * b * cs];
    const K = [(H[0] + F[0]) / 2 + bend * k, (H[1] + F[1]) / 2 + Math.abs(bend) * k * 0.2];
    const up = boot ? r2 - 9 * b : r2 * 0.45, Fa = [F[0], F[1] - up];
    hmLimb(ctx, [[H[0], H[1], r0], [K[0], K[1], r1], [Fa[0], Fa[1], r2]], c, { lx });
    if (sock) hmLimb(ctx, [[lerp(K[0], Fa[0], 0.2), lerp(K[1], Fa[1], 0.2), r1 * 0.9], [Fa[0], Fa[1], r2]], sock, { lx, ink: 5 });
    ctx.save(); ctx.translate(F[0], F[1]); ctx.rotate(heel * dir);
    if (boot) hmBoot(ctx, 0, 0, boot, dir); else { const q = r2 / 24; ctx.scale(q * dir, q); ctx.beginPath(); ctx.moveTo(-22, -16); ctx.bezierCurveTo(8, -20, 52, -6, 56, 8); ctx.bezierCurveTo(58, 20, 30, 22, -16, 20); ctx.bezierCurveTo(-30, 16, -30, -8, -22, -16); ctx.closePath(); ctx.fillStyle = (sock || c)[0]; ctx.fill(); ink(ctx, 4.5); }
    ctx.restore();
}
function hm1DadLow(ctx, t, D) {
    const s = D.s, B = D.Q.body, f = t * 60, hx = D.x + mrV(B.x, f) * s, hy = D.y + mrV(B.y, f) * s * 0.6 + 40;
    const across = smoother(span(f, 914, 929)), give = smoother(span(f, 963, 983)), step = smooth(span(f, 915, 925));
    // the far-from-door foot steps in toward the family and takes his weight
    const fL = [222, 1364], fR = [lerp(322, 366, step), 1372 + 6 * step - 24 * Math.sin(Math.PI * step)];
    hmShade(ctx, 288 + 22 * step, 1388, 196, 34, 0.55);
    const c = ['#3a3128', '#5c4e3e', '#17130f'], o = { r0: 46, r1: 36, r2: 27, c, boot: 0.66, k: 46 };
    const hips = [[hx - 40 - 6 * across, hy - 10 * (1 - across) + 10 * across + 6 * give], [hx + 42, hy + 10 * (1 - across) - 10 * across + 4 * give]];
    // knees: whichever leg is free goes soft, its knee falling in toward the other; both give when he bends to the boys
    const bL = 0.85 * across + 0.25 * give, bR = 0.85 * (1 - across) + 0.20 * give + 0.5 * Math.sin(Math.PI * step);
    hmLeg(ctx, hips[0], fL, Object.assign({ dir: -1, bend: bL, heel: 0.30 * across + 0.06 * give }, o));
    hmLeg(ctx, hips[1], fR, Object.assign({ dir: 1, bend: -bR, heel: 0.34 * (1 - across) + 0.30 * Math.sin(Math.PI * step) }, o));
}
function hm1BoyLow(ctx, t, K, kind, air) {
    const f = t * 60, s = K.s, by = mrV(K.Q.body.y, f) * s, bx = mrV(K.Q.body.x, f) * s, hx = K.x + bx, hy = K.y + by * 0.7 + 14;
    if (kind === 'tom') {
        const toe = smooth(span(f, 910, 922)) * (1 - smooth(span(f, 966, 980))), tug = hmHump(f, HM1.f27 - 4, HM1.f27 + 12) + hmHump(f, HM1.f28 - 4, HM1.f28 + 12), take = smooth(span(f, 964, 982));
        const c = FC.tom.col.trousers, o = { r0: 30, r1: 23, r2: 18, c, boot: 0.44, k: 30 }, hips = [[hx - 29, hy - 3 * toe + 3 * take], [hx + 31, hy + 4 * toe * (1 - tug) - 4 * take]];
        hmShade(ctx, 488, 1388, 100, 20, 0.55);
        // on his toes toward his father; a tug sits his weight back onto a bent knee; taking the cone he stands on the near leg
        hmLeg(ctx, hips[0], [446 - 6 * tug, 1371], Object.assign({ dir: -1, heel: 0.62 * toe * (1 - 0.85 * tug), bend: 0.10 + 0.20 * toe * (1 - tug) }, o));
        hmLeg(ctx, hips[1], [524, 1379], Object.assign({ dir: 1, heel: 0.40 * toe * (1 - 0.6 * tug) + 0.45 * take, bend: 0.15 + 0.85 * tug - 0.90 * take * (1 - tug) }, o));
    } else {
        const up = air * 118, crouch = clamp(mrV(K.Q.body.y, f) / 76), lean = smooth(span(f, 972, 990)), rock = Math.sin((f - 976) * 0.21) * lean;
        const o = { r0: 24, r1: 19, r2: 14, c: ['#e8b294', '#f8d4bc', '#9a5a48'], sock: ['#6e6660', '#948a80', '#342e2a'], k: 34 };
        const hips = [[hx - 26, hy + 40 - 3 * lean], [hx + 28, hy + 40 + 3 * lean]];
        hmShade(ctx, K.x + 4, 1388, 88 * (1 - 0.45 * air), 19 * (1 - 0.45 * air), 0.6 * (1 - 0.55 * air));
        if (air > 0) { hmLeg(ctx, hips[0], [K.x - 36, 1372 - up - 52 * air], Object.assign({ dir: -1, heel: 0.7 * air, bend: -(0.4 + 1.2 * air) }, o)); hmLeg(ctx, hips[1], [K.x + 42, 1376 - up - 24 * air], Object.assign({ dir: 1, heel: 0.55 * air, bend: 0.4 + 0.8 * air }, o)); return; }
        const s1 = hmHump(f, 900, 910), s2 = hmHump(f, 910, 920);
        const fa = [mrV([[900, 642], [908, 612], [960, 576], [1006, 578]], f), 1374 - 18 * s1], fb = [mrV([[900, 694], [910, 688], [920, 626], [1006, 630]], f), 1376 - 18 * s2];
        hmLeg(ctx, hips[0], fa, Object.assign({ dir: -1, heel: 0.5 * s1 + 0.14 * crouch, bend: -(0.12 + 0.75 * crouch + 0.6 * s1) }, o));
        hmLeg(ctx, hips[1], fb, Object.assign({ dir: 1, heel: 0.5 * s2 + 0.14 * crouch + (0.46 + 0.12 * rock) * lean, bend: 0.12 + 0.75 * crouch + 0.6 * s2 - (0.85 + 0.15 * rock) * lean }, o));
    }
}
// her chair and her skirt, the knees toward us
function hm1MamLow(ctx, t, M) {
    const x = M.x, y = M.y;
    for (const px of [952, 1054]) pcPlank(ctx, px, 640, 22, 800, ['#3a2214', '#6a4428', '#140a04'], px, true);
    for (const py of [652, 716]) { ctx.beginPath(); ctx.moveTo(946, py); ctx.quadraticCurveTo(1012, py - 24, 1082, py); ctx.lineTo(1082, py + 30); ctx.quadraticCurveTo(1012, py + 8, 946, py + 30); ctx.closePath(); ctx.fillStyle = '#4a2c18'; ctx.fill(); ink(ctx, 3); }
    const c = FC.mam.col.dress, O = [[x - 98, y - 34], [x + 92, y - 34], [x + 138, y + 60], [x + 144, y + 260], [x + 160, y + 476], [x - 40, y + 486], [x - 200, y + 470], [x - 188, y + 240], [x - 204, y + 92], [x - 148, y + 36]];
    ctx.beginPath(); smoothPath(ctx, O, true, 0.24); ctx.fillStyle = lg(ctx, x - 200, 0, x + 160, 0, [[0, c[0]], [0.4, cm(c[0], c[2], 0.45)], [0.75, c[2]], [1, c[0]]]); ctx.fill(); ink(ctx, 3.6);
    ctx.save(); ctx.beginPath(); smoothPath(ctx, O, true, 0.24); ctx.clip(); hmShade(ctx, x - 130, y + 90, 110, 70, 0.55, '190,150,170'); for (const [a, b] of [[[x - 150, y + 80], [x - 168, y + 470]], [[x - 96, y + 100], [x - 86, y + 470]], [[x - 10, y + 40], [x + 8, y + 480]], [[x + 66, y + 30], [x + 104, y + 470]], [[x - 180, y + 70], [x - 40, y + 26]]]) { ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + 12, (a[1] + b[1]) / 2, ...b); ink(ctx, 7, c[2], 0.6); } ctx.restore();
    // her apron over her knees
    const a = FC.mam.col.apron, A = [[x - 70, y - 26], [x + 56, y - 26], [x + 40, y + 120], [x - 10, y + 300], [x - 150, y + 290], [x - 158, y + 90], [x - 110, y + 30]];
    ctx.beginPath(); smoothPath(ctx, A, true, 0.22); ctx.fillStyle = lg(ctx, x - 160, 0, x + 60, 0, [[0, a[1]], [0.5, a[0]], [1, a[2]]]); ctx.fill(); ink(ctx, 3);
    for (const k of [-110, -66, -20]) { ctx.beginPath(); ctx.moveTo(x + k * 0.7, y + 40); ctx.quadraticCurveTo(x + k, y + 160, x + k - 12, y + 292); ink(ctx, 4.5, a[2], 0.5); }
}

function hmShot1(ctx, t) {
    const f = t * 60, cam = HM1CAM(t), S = hm1Figs(t);
    ctx.save(); ctx.translate(540, 760); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
    ctx.drawImage(hmRoom(), 0, 0, 1350, 2400, 0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(hmRoomDark(), 0, 0, W, H); ctx.restore();
    hmFire(ctx, t);
    const open = 0.46 * (1 - smoother(span(f, 899, 916))) + 0.02 * hmHump(f, 916, 926);
    hmDoor(ctx, t, open);
    // the mother, behind the table
    hm1MamLow(ctx, t, S.M); hmFig(ctx, t, S.M);
    ctx.drawImage(hmTable(), 0, 0);
    hmCandle(ctx, t, -0.34 * hmHump(f, 899, 924) * (1 - 0.3 * Math.sin(t * 17)));
    // the father and his boys
    hm1DadLow(ctx, t, S.D); const sd = hmFig(ctx, t, S.D);
    hm1BoyLow(ctx, t, S.T, 'tom'); const st = hmFig(ctx, t, S.T);
    { const c = S.c, boys = S.T.meet ? [{ F: S.T, St: st, i: 0, sleeve: 'fore' }, { F: S.T, St: st, i: 1, sleeve: 'fore' }] : [];
        hmMeet(ctx, t, [{ F: S.D, St: sd, i: 1, sleeve: f >= 973 ? 'fore' : false }].concat(boys), [{ z: 0, draw: g => hmConeDraw(g, t, c, 0, 0, 1) }], [c.x - 80, c.y - 40, 160, 200], S.D.light, { trim: true }); }
    hm1BoyLow(ctx, t, S.G, 'will', S.G.air); hmFig(ctx, t, S.G);
    // warm air: motes in the candlelight
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const q = k => hash(i * 7.3 + k), px = 500 + 520 * q(1) + 24 * Math.sin(t * 0.8 + i), py = 1150 - ((q(2) * 700 + t * (14 + 24 * q(3))) % 700); ctx.fillStyle = `rgba(255,204,130,${0.34 * Math.abs(Math.sin(t * (1 + q(4)) + i))})`; hmE(ctx, px, py, 1.4 + 2.6 * q(5) * q(5), 1.4 + 2.6 * q(5) * q(5)); ctx.fill(); } ctx.restore();
    ctx.save(); ctx.translate(-30 * (cam.z - 1), 40 * (cam.z - 1)); ctx.drawImage(hmNear1(), -40 * (cam.z - 1) - 6, 0, W * (1 + 0.6 * (cam.z - 1)), H * (1 + 0.1 * (cam.z - 1))); ctx.restore();
    ctx.restore();
}

// ================================================================ F2 · one sweet, fingers to fingers (bt30-bt34, frames 1006-1112)
const HM2 = { t0: bt(30), t1: bt(34), f31: bt(31) * 60, f32: bt(32) * 60, f33: bt(33) * 60, r: 33 };
const HM2CAM = t => { const k = smoother(span(t, HM2.t0, HM2.t1)); return { z: 1.02 + 0.06 * k, x: lerp(540, 556, k), y: lerp(980, 972, k) }; };
function hm2Paint(x) {
    const c = mkCanvas(W, H), g = c.getContext('2d'), r = rngFrom(77);
    g.fillStyle = lg(g, 0, 0, 0, 1300, [[0, '#1c100c'], [0.35, '#4a2c1e'], [0.75, '#5e3a26'], [1, '#2a170f']]); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? `rgba(20,10,6,${0.08 + 0.12 * r()})` : `rgba(255,214,160,${0.03 + 0.05 * r()})`; hmE(g, r() * W, r() * 1300, 4 + r() * 18, 3 + r() * 9, r() * 3); g.fill(); }
    // the little window, blue
    g.fillStyle = '#20140e'; g.fillRect(36, 250, 252, 330); g.fillStyle = lg(g, 0, 270, 0, 560, [[0, '#18264a'], [0.7, '#3a5286'], [1, '#6a6a94']]); g.fillRect(56, 270, 212, 290); g.fillStyle = '#101830'; poly(g, [[56, 500], [120, 455], [132, 420], [150, 420], [150, 462], [214, 500], [268, 488], [268, 560], [56, 560]]); g.fill(); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(220,234,255,${0.3 + 0.6 * r()})`; hmE(g, 60 + r() * 204, 276 + r() * 250, 2 + 2 * r(), 2 + 2 * r()); g.fill(); } g.fillStyle = '#3a2618'; g.fillRect(154, 266, 14, 298); g.fillRect(50, 410, 224, 14);
    // a shelf, two plates, a jug
    g.fillStyle = '#4a2c18'; g.fillRect(380, 318, 340, 24); for (const [px, rr] of [[440, 62], [560, 50]]) { g.fillStyle = '#c8bca4'; hmE(g, px, 318 - rr, rr, rr); g.fill(); g.strokeStyle = '#3c548c'; g.lineWidth = 9; hmE(g, px, 318 - rr, rr * 0.72, rr * 0.72); g.stroke(); } g.fillStyle = '#8a6a4a'; g.beginPath(); g.moveTo(636, 318); g.bezierCurveTo(612, 250, 700, 250, 680, 318); g.closePath(); g.fill();
    // the patchwork thrown over the settle behind the little one
    { g.save(); g.beginPath(); g.moveTo(744, 640); g.quadraticCurveTo(900, 560, 1100, 596); g.lineTo(1100, 1340); g.lineTo(716, 1340); g.quadraticCurveTo(704, 940, 744, 640); g.closePath(); g.clip();
        const C = ['#7a3428', '#a8804c', '#3e5260', '#8a6a3a', '#5e2a34', '#9a8c70', '#4a5a3c']; for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) { const qx = 700 + i * 78 + (j % 2) * 10, qy = 570 + j * 88; g.fillStyle = C[Math.floor(hash(i * 7 + j * 3.3) * 7)]; g.fillRect(qx, qy, 78, 88); g.strokeStyle = 'rgba(240,220,180,0.5)'; g.lineWidth = 3; g.setLineDash([9, 7]); g.strokeRect(qx + 6, qy + 6, 66, 76); g.setLineDash([]); if (hash(i + j * 11) < 0.4) { g.fillStyle = 'rgba(240,222,186,0.35)'; for (let k = 0; k < 5; k++) hmE(g, qx + 14 + k * 13, qy + 44, 5, 5), g.fill(); } }
        g.fillStyle = lg(g, 716, 0, 1080, 0, [[0, 'rgba(14,6,4,0.62)'], [0.4, 'rgba(14,6,4,0.1)'], [1, 'rgba(14,6,4,0.34)']]); g.fillRect(700, 540, 420, 820); g.restore(); }
    // the fire low on the right, out of the frame's edge
    g.fillStyle = rg(g, 1100, 1050, 20, 560, [[0, 'rgba(255,150,60,0.85)'], [0.4, 'rgba(220,96,36,0.35)'], [1, 'rgba(200,80,30,0)']]); g.fillRect(500, 500, 580, 900);
    x.filter = 'blur(6px)'; x.drawImage(c, 0, 0); x.filter = 'none';
    // soft points of light where the fire catches brass and crockery
    for (let i = 0; i < 16; i++) { const px = 720 + 380 * hash(i + 2), py = 420 + 420 * hash(i + 31), rr = 8 + 20 * hash(i + 5); x.fillStyle = `rgba(255,190,110,${0.10 + 0.14 * hash(i)})`; hmE(x, px, py, rr, rr); x.fill(); }
}
const hm2Back = () => hmCache('b2', W, H, hm2Paint);
// the table they lean on, seen a little from above: the candle, the cone laid down with its sweets run out, a crust, a mug, a wooden soldier
function hm2TablePaint(x) {
    const top = () => poly(x, [[-20, 1240], [1100, 1240], [1200, 1712], [-120, 1712]]);
    top(); x.fillStyle = lg(x, 0, 1240, 0, 1712, [[0, '#4e2e16'], [0.3, '#8a5a2c'], [0.75, '#b4793c'], [1, '#8a5a2c']]); x.fill(); ink(x, 4);
    x.save(); top(); x.clip(); const r = rngFrom(19); for (let i = 0; i < 420; i++) { const px = r() * 1340 - 130, py = 1244 + r() * 464, k = 0.5 + (py - 1240) / 580; x.strokeStyle = r() < 0.6 ? 'rgba(60,28,8,0.40)' : 'rgba(255,228,170,0.24)'; x.lineWidth = (0.8 + 2 * r()) * k; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 40 * k, py - 3 + 6 * r(), px + (70 + 80 * r()) * k, py + 1); x.stroke(); }
    for (const [py, py2] of [[1290, 1294], [1392, 1398], [1502, 1512], [1630, 1644]]) { x.beginPath(); x.moveTo(-120, py); x.lineTo(1200, py2); ink(x, 4.6, '#33180a', 0.75); x.beginPath(); x.moveTo(-120, py + 6); x.lineTo(1200, py2 + 6); ink(x, 2, '#e8b878', 0.3); }
    for (const [kx, ky] of [[360, 1588], [848, 1470], [620, 1682]]) { x.fillStyle = '#4a2812'; hmE(x, kx, ky, 17, 8); x.fill(); x.strokeStyle = 'rgba(70,34,10,0.6)'; x.lineWidth = 2.4; hmE(x, kx, ky, 30, 15); x.stroke(); hmE(x, kx + 2, ky, 46, 22); x.stroke(); }
    x.fillStyle = rg(x, 110, 1500, 30, 800, [[0, 'rgba(255,196,110,0.42)'], [0.4, 'rgba(255,170,90,0.10)'], [1, 'rgba(12,4,10,0.55)']]); x.fillRect(-130, 1238, 1340, 480); x.restore();
    x.fillStyle = lg(x, 0, 1712, 0, 1796, [[0, '#8a5a30'], [0.25, '#4e301a'], [1, '#1c0e05']]); x.fillRect(-120, 1712, 1320, 84); x.beginPath(); x.moveTo(-120, 1712); x.lineTo(1200, 1712); ink(x, 6, '#e0a860', 0.85);
    x.fillStyle = lg(x, 0, 1796, 0, H, [[0, '#140a06'], [1, '#070302']]); x.fillRect(-120, 1796, 1320, H - 1796); for (const lx of [60, 950]) pcPlank(x, lx, 1796, 80, 200, ['#3a2214', '#62401f', '#100804'], lx, true);
    // the paper cone on its side and what has run out of it
    hmShade(x, 930, 1500, 200, 40, 0.55);
    mtCone(x, 884, 1452, -1.36, { rx: 66, ry: 30, len: 226, tip: 6, crush: 0.5, fill: 0.4 }, gg => { pcCandySprite(gg, 878, 1468, 33, 3, PCBATCH, 0.7); pcCandySprite(gg, 896, 1438, 33, 8, PCBATCH, 2.1); });
    for (const [px, py, i] of [[770, 1500, 2], [828, 1522, 6], [732, 1548, 9]]) { hmShade(x, px + 6, py + 24, 48, 17, 0.6); pcCandySprite(x, px, py, 33, i, PCBATCH, i); }
    // a crust of bread and the little one's wooden soldier
    hmShade(x, 470, 1520, 80, 20, 0.5); x.beginPath(); x.moveTo(406, 1512); x.bezierCurveTo(420, 1466, 520, 1462, 532, 1500); x.quadraticCurveTo(470, 1540, 406, 1512); x.closePath(); x.fillStyle = lg(x, 410, 1470, 530, 1520, [[0, '#d89a54'], [0.5, '#a8682c'], [1, '#54300e']]); x.fill(); ink(x, 3.2);
    { x.save(); x.translate(360, 1610); x.rotate(1.42); hmShade(x, 4, 20, 40, 120, 0.4); x.fillStyle = '#7c2a24'; x.beginPath(); x.roundRect(-22, -46, 44, 66, 9); x.fill(); ink(x, 3); x.fillStyle = '#2a3252'; for (const d of [-18, 2]) { x.beginPath(); x.roundRect(d, 20, 16, 54, 5); x.fill(); ink(x, 3); } hmE(x, 0, -62, 17, 17); x.fillStyle = '#d8a878'; x.fill(); ink(x, 3); x.beginPath(); x.roundRect(-16, -102, 32, 28, 5); x.fillStyle = '#1c1612'; x.fill(); ink(x, 3); x.beginPath(); x.moveTo(-18, -30); x.lineTo(20, 14); ink(x, 5, '#e8dcc0'); x.restore(); }
}
const hm2Table = () => hmCache('t2', W, H, hm2TablePaint);
// thumb and two fingers together, the other two shut away: how one holds a paper cone by its point
const HMTIP = { f: [KH.P.pinch.f[0], [0.02, 0.66, 0.82, 0.38], [0.06, 1.45, 1.65, 0.90], [0.14, 1.45, 1.60, 0.85]], th: KH.P.pinch.th };
// the elder's pinch: thumb and forefinger out, the other three shut into the palm so that no one can take them for the little one's
const HMT = (() => { const rest = [[0.00, 1.40, 1.65, 0.90], [0.04, 1.50, 1.70, 0.90], [0.10, 1.50, 1.65, 0.85]]; return { wide: { f: [HKPOSE.wide.f[0]].concat(rest), th: HKPOSE.wide.th }, shut: { f: [HKPOSE.shut.f[0]].concat(rest), th: HKPOSE.shut.th } }; })();
const HMGAP = {};
function hmGrip(base, gap) {                                               // (mix of HMT wide and shut)
    const Q = HMT;                                      // the mix of the two at which finger and thumb are exactly `gap` apart (hand units)
    const key = [base.a, base.roll, base.h, base.pitch || 0, gap].map(v => (+v).toFixed(2)).join(); if (HMGAP[key] !== undefined) return HMGAP[key];
    const g = k => { const G = KH.hand(Object.assign({ x: 0, y: 0, s: 1 }, base, { p: KH.mix(Q.wide, Q.shut, k) })), a = G.tip(0), b = G.tip(4); return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    let lo = -0.2, hi = 1.2; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; g(m) > gap ? lo = m : hi = m; } return HMGAP[key] = (lo + hi) / 2;
}
const hm2Candle = () => hmCache('c2', 320, 420, x => { x.translate(0, -1110);
    // the candlestick, near the front on the left
    const cy = 1462; hmShade(x, 118, cy + 8, 128, 32, 0.6); x.fillStyle = lg(x, 44, 0, 192, 0, [[0, '#ffe2a0'], [0.35, '#c89a48'], [1, '#4a3010']]); hmE(x, 110, cy - 6, 82, 28); x.fill(); ink(x, 3.6); x.beginPath(); x.moveTo(84, cy - 8); x.lineTo(90, cy - 62); x.lineTo(130, cy - 62); x.lineTo(136, cy - 8); x.closePath(); x.fill(); ink(x, 3.2); hmE(x, 110, cy - 62, 36, 12); x.fill(); ink(x, 3.2); x.beginPath(); x.arc(192, cy - 18, 26, -2.1, 2.0); ink(x, 11, '#b08638');
    x.fillStyle = lg(x, 82, 0, 138, 0, [[0, '#fff6dc'], [0.5, '#f4dcae'], [1, '#a88c60']]); x.beginPath(); x.moveTo(84, cy - 62); x.lineTo(87, cy - 210); x.quadraticCurveTo(110, cy - 226, 133, cy - 210); x.lineTo(136, cy - 62); x.closePath(); x.fill(); ink(x, 3.2, '#6a4a20'); x.beginPath(); x.moveTo(94, cy - 202); x.bezierCurveTo(82, cy - 160, 102, cy - 156, 96, cy - 118); ink(x, 10, '#fff6dc'); x.beginPath(); x.moveTo(110, cy - 214); x.lineTo(112, cy - 238); ink(x, 4, '#1a0e08');
});

// an elbow that goes where we put it: toward the point (ex, ey) of the picture at depth ez (man units, + toward us). One answer for every frame, so it never flips
function hmElbow(H, St, F, side, ex, ey, ez = 150) {
    const S = seSh(St.B, St.F, side, [H.x, H.y, H.z]); H.pole = [(ex - F.x) / F.s - S[0], (ey - F.y) / F.s - S[1], ez - S[2]]; H.fix = 1; return H;
}
const hmMixH = (A, B, k) => { if (k <= 0) return A; if (k >= 1) return B; const o = {}; for (const q of ['x', 'y', 'z', 'a', 'roll', 'pitch']) o[q] = lerp(A[q], B[q], k); o.h = A.h; o.p = KH.mix(A.p, B.p, k); return o; };
function hm2Figs(t) {
    const f = t * 60, f32 = HM2.f32, f33 = HM2.f33;
    const T = { slot: 'tom2', C: FC.tom, x: 190, y: 1476, s: 1.02, box: [-440, -1100, 540, 60], cw: 1100, ch: 1310 };
    const G = { slot: 'will2', C: FC.will, x: 894, y: 1508, s: 0.905, box: [-540, -1100, 440, 60], cw: 980, ch: 1160 };
    const P = K => mrV(K, f);
    // ---- the sweet: the elder holds it by finger and thumb from the left, his other fingers shut away; the little one's open hand comes
    //      under it from the right, palm up; it is laid in, the fingers let go and leave, and the little one carries it to his mouth
    const meet = [640, 1036], q = v => Math.round(v * 8) / 8, sT = MRKS * (1 + 60 / 2600) * T.s, sW = MRKS * (1 + 60 / 2600) * G.s;
    const pt = [P([[1006, 560], [1022, 557], [1040, 546], [1050, 566], [f32, meet[0]], [1076, meet[0]], [1092, 540], [1112, 528]]), P([[1006, 968], [1022, 962], [1040, 946], [1050, 944], [f32, 990], [1064, meet[1]], [1076, meet[1]], [1092, 958], [1112, 972]])];
    const aTm = 0.45, aT = P([[1006, -0.55], [1040, -0.62], [1049, -0.66], [f32, aTm], [1076, aTm], [1094, -0.35], [1112, -0.55]]), rT = 4.2;
    const rTf = lerp(2.55, rT, smoother(span(f, 1045, 1058))), kT = hmGrip({ a: q(aT), roll: q(rTf), pitch: 0.1, h: -1, K: T.C.K }, Math.round(2 * HM2.r * 0.93 / sT)), let_ = smooth(span(f, 1073, 1081)), gone = smoother(span(f, 1090, 1108));
    const vT = { x: pt[0], y: pt[1], z: 60, a: aT, roll: rTf - (rT - 2.2) * gone, pitch: 0.1, pose: KH.mix(KH.mix(HMT.wide, HMT.shut, kT - 0.40 * let_), HMP.soft, gone), how: 'pinch' };
    // the little one's hand: where its wrist must be for the sweet to lie in the palm
    const cupP = KH.mix(HMP.soft, HMP.open, 0.45), A0 = 3.14, R0 = 2.45, PW = 0.2, G0 = KH.hand({ x: 0, y: 0, s: sW, a: A0, roll: R0, pitch: PW, h: 1, K: G.C.K, p: cupP }), pm = G0.at([78, 0, -18]);
    const wm = [meet[0] + 30 - pm[0], meet[1] + HM2.r * 1.35 - pm[1]];
    const take = smoother(span(f, 1042, f32 - 5)), under = smoother(span(f, f32 - 5, f32 + 2)), dip = hmHump(f, f32 + 1, f32 + 12), curl = smooth(span(f, 1080, 1092)), lift = smoother(span(f, 1088, 1112));
    const wx = lerp(lerp(646, wm[0] + 26, take), wm[0], under) + lift * (756 - wm[0]), wy = lerp(lerp(1312, wm[1] + 34, take), wm[1], under) + 7 * dip + lift * (988 - wm[1]) - 18 * Math.sin(Math.PI * lift);
    const wa = lerp(lerp(3.30, A0, take), 3.92, lift), vW = { x: wx + 4 * Math.sin(t * 1.9) * (1 - take), y: wy, z: 60, a: wa, roll: lerp(0.35, R0, take) - 0.25 * lift, pitch: lerp(0.2, PW, take) * (1 - 0.6 * lift), pose: KH.mix(KH.mix(HMP.rest, cupP, take), HMP.grip2, 0.42 * curl), how: 'wrist' };
    // the sweet goes with whoever holds it
    const ca = Math.cos(wa - A0), sa = Math.sin(wa - A0), ox = meet[0] - wm[0], oy = meet[1] - wm[1], held = [wx + ox * ca - oy * sa, wy + ox * sa + oy * ca], over = smooth(span(f, 1073, 1080));
    const S = [lerp(pt[0], held[0], over), lerp(pt[1], held[1], over)];
    // ---- the other arms lie along the boards
    const tRest = { x: 162 + 3 * Math.sin(t * 1.7), y: 1360, z: 120, a: 0.05, roll: 0.25, pitch: 0.3, pose: KH.mix(HMP.rest, HMP.soft, smooth(span(f, 1070, 1092))), how: 'wrist' };
    const wRest = { x: 918 - 8 * smooth(span(f, 1070, 1090)), y: 1364, z: 120, a: 3.10, roll: 0.25, pitch: 0.3, pose: KH.mix(HMP.rest, HMP.soft, 0.5 + 0.5 * Math.sin(t * 2.6)), how: 'wrist' };
    // his elbow: down by the table, then out to the side and up as the hand comes over the little one's, then down again; turned as a direction so it never flips
    const hT = St => { const k = smoother(span(f, 1040, 1064)) * (1 - smoother(span(f, 1088, 1112))), H = hmHand(vT, T.x, T.y, T.s, T.C.K, -1, t, 0.004), S = seSh(St.B, St.F, 1, [H.x, H.y, H.z]);
        H.pole = [lerp((318 - T.x) / T.s - S[0], -100, k), lerp((1292 - T.y) / T.s - S[1], 45, k), lerp(150 - S[2], 150, k)]; H.fix = 1; return H; };
    const hW = St => hmElbow(hmHand(vW, G.x, G.y, G.s, G.C.K, 1, t, 0.004), St, G, -1, lerp(850, 862, take) - 14 * lift, lerp(1300, 1282, take) + 16 * lift);
    { const K = SKD.fcwill, m = c => cm(c, '#3a1608', 0.17); G.handSkin = [{ light: m(K.light), base: m(K.base), dark: m(K.dark), blush: m(K.blush) }, null]; } G.zo = [-110, 0];
    T.Q = { seed: 11, breath: 2.3, sacc: 0.02,
        body: mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[1006, 0, 0, 0.0, 0.08, 0, 0], [1028, 0, 0, 0.0, 0.08, 0, 0], [1040, -8, -2, -0.010, 0.06, 4, 0], [f32, 22, 6, 0.044, 0.16, 10, 0], [f33, 20, 4, 0.040, 0.16, 8, 0], [1112, 12, 4, 0.028, 0.12, 4, 0]]),
        head: mrTab(['x', 'y', 's'], [[1006, 0, 10, 1], [1026, 0, 10, 1], [1036, 6, -6, 1], [f32, 14, 4, 1], [1076, 14, -2, 1], [1094, 10, 10, 1], [1112, 10, 8, 1]]),
        look: mrTab(['yaw', 'pitch', 'roll'], [[1006, 0.22, 0.30, 0.01], [1026, 0.22, 0.30, 0.02], [1038, 0.38, 0.06, 0.05], [1056, 0.34, 0.18, 0.07], [1068, 0.40, 0.10, 0.08], [1088, 0.38, 0.12, 0.09], [1112, 0.36, 0.08, 0.08]]),
        eyes: mrTab(['lx', 'ly'], [[1006, 0.40, 0.62], [1024, 0.42, 0.62], [1029, 0.62, 0.10], [1046, 0.58, 0.12], [1052, 0.52, 0.48], [1058, 0.52, 0.48], [1064, 0.66, 0.08], [1112, 0.62, 0.10]]),
        face: seFaces([[1006, { smile: 0.08, lidU: 0.88, browIn: 0.24, press: 0.18 }], [1024, { smile: 0.14, lidU: 0.86, browIn: 0.22, press: 0.12 }], [1040, { smile: 0.34, cheek: 0.26, browIn: 0.26, browOut: 0.2 }], [f32 + 2, { smile: 0.40, cheek: 0.34, browIn: 0.2, browOut: 0.2 }], [1080, { smile: 0.56, cheek: 0.50, lidL: 0.30, lidU: 0.90, browIn: 0.30, browOut: 0.15 }], [1112, { smile: 0.68, cheek: 0.62, lidL: 0.46, lidU: 0.80, browIn: 0.24 }]]),
        blinks: [1016, 1100],
        R: (ff, tt, St) => hmElbow(hmHand(tRest, T.x, T.y, T.s, T.C.K, 1, t, 0.012), St, T, -1, 20, 1318), L: (ff, tt, St) => hT(St) };
    G.Q = { seed: 23, breath: 2.6, sacc: 0.02,
        body: mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[1006, 6, 4, 0.0, -0.10, 0, 0], [1040, 2, 2, -0.008, -0.12, 0, 0], [f32, -22, -4, -0.044, -0.14, 0, 6], [1076, -20, -14, -0.042, -0.14, 14, 18], [f33 + 6, -16, -10, -0.034, -0.14, 8, 10], [1112, -8, -8, -0.020, -0.12, 6, 8]]),
        head: mrTab(['x', 'y', 's'], [[1006, 0, 14, 1], [1032, 0, 12, 1], [1042, -2, -6, 1], [f32, -10, 6, 1], [1074, -14, -12, 1], [1092, -10, 2, 1], [1112, -6, 8, 1]]),
        look: mrTab(['yaw', 'pitch', 'roll'], [[1006, -0.30, 0.30, -0.02], [1034, -0.30, 0.30, -0.02], [1044, -0.40, -0.04, -0.05], [1054, -0.36, 0.24, -0.05], [1070, -0.42, -0.02, -0.10], [1086, -0.40, 0.04, -0.10], [1094, -0.30, 0.22, -0.07], [1104, -0.38, 0.04, -0.08], [1112, -0.30, 0.10, -0.05]]),
        eyes: mrTab(['lx', 'ly'], [[1006, -0.44, 0.56], [1033, -0.44, 0.56], [1038, -0.66, -0.20], [1045, -0.66, -0.20], [1049, -0.54, 0.40], [1060, -0.54, 0.38], [1064, -0.66, -0.20], [1086, -0.66, -0.20], [1091, -0.48, 0.44], [1099, -0.48, 0.44], [1103, -0.66, -0.14], [1112, -0.64, -0.08]]),
        face: seFaces([[1006, { smile: 0.0, lidU: 1.0, browIn: 0.14, press: 0.2 }], [1036, { smile: 0.0, open: 0.04, browIn: 0.40, lidU: 1.08, pupil: 1.2 }], [f32 - 2, { smile: 0.04, open: 0.10, browIn: 0.48, lidU: 1.16, pupil: 1.3 }], [1072, { smile: 0.56, cheek: 0.42, open: 0.16, upper: 0.24, lidU: 1.14, browIn: 0.34, browOut: 0.40, pupil: 1.35 }], [f33 + 4, { smile: 0.82, cheek: 0.72, lidL: 0.30, open: 0.14, upper: 0.34, browOut: 0.3, pupil: 1.3 }], [1112, { smile: 0.50, cheek: 0.46, open: 0.24, lidU: 1.02, browIn: 0.26, pupil: 1.25 }]]),
        blinks: [1047, 1090],
        R: (ff, tt, St) => hW(St), L: (ff, tt, St) => hmElbow(hmHand(wRest, G.x, G.y, G.s, G.C.K, -1, t, 0.012), St, G, 1, 1070, 1322) };
    T.skip = [true, true]; G.skip = [true, true]; T.pinZ = [false, true]; G.pinZ = [false, false];
    const Lt = { x: -0.75, rim: '#ffb466', rimK: 1.25, amb: '#2a1020', sh: 1.28, glint: '#ffe2b0' }; T.Lt = Lt; G.Lt = Lt;
    const light = { at: [60, 1210], r: 1200, key: 0.30, dark: 0.30, rim: 0.6 }; T.light = G.light = light;
    return { T, G, S, light };
}
const HM2EDGE = 1240;                                                      // the far edge of the table
function hmShot2(ctx, t) {
    const f = t * 60, f33 = HM2.f33, cam = HM2CAM(t), Q = hm2Figs(t), { T, G, S, light } = Q;
    ctx.save(); ctx.translate(540, 980); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
    ctx.drawImage(hm2Back(), 0, 0);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 1080, 1060, 420, '#ff7428', 0.20 + 0.06 * fbm(t * 6, 5), 'screen'); ctx.restore();
    const sT = hmFig(ctx, t, T), sG = hmFig(ctx, t, G);
    ctx.drawImage(hm2Table(), 0, 0);
    // the shadows of the forearms on the boards
    for (const [F, St] of [[T, sT], [G, sG]]) for (const A of St.arms) { const E = [F.x + A.E[0] * F.s, F.y + A.E[1] * F.s], Wr = [F.x + A.W[0] * F.s, F.y + A.W[1] * F.s]; for (const u of [0, 0.35, 0.7]) { const y = lerp(E[1], Wr[1], u), near = clamp((y + 130 - HM2EDGE) / 150); hmShade(ctx, lerp(E[0], Wr[0], u) + 22, Math.max(HM2EDGE + 24, y + 56), 78 - 20 * u, 22, 0.42 * (1 - 0.6 * u) * near); } }
    // where an arm comes over the edge of the table, its sleeve is laid again, only below that edge
    hmMeet(ctx, t, [{ F: T, St: sT, i: 0, sleeve: true }], [], [20, 1250, 40, 40], light, { sleeves: true, below: HM2EDGE });
    hmMeet(ctx, t, [{ F: T, St: sT, i: 1, sleeve: true }], [], [320, 1260, 40, 40], light, { sleeves: true, below: HM2EDGE });
    hmMeet(ctx, t, [{ F: G, St: sG, i: 0, sleeve: true }], [], [860, 1260, 40, 40], light, { sleeves: true, below: HM2EDGE });
    hmMeet(ctx, t, [{ F: G, St: sG, i: 1, sleeve: true }], [], [1000, 1260, 40, 40], light, { sleeves: true, below: HM2EDGE });
    // the hands that rest, then the two that meet and the sweet between them: one drawing, one depth
    hmMeet(ctx, t, [{ F: T, St: sT, i: 0 }], [], [190, 1330, 60, 60], light, { trim: true });
    hmMeet(ctx, t, [{ F: G, St: sG, i: 1 }], [], [880, 1340, 60, 60], light, { trim: true });
    const sweet = { z: 0, draw: g => pcCandy(g, S[0], S[1], HM2.r, { rot: 0.5 + 0.9 * smooth(span(f, 1012, 1036)) + 0.8 * smooth(span(f, f33, 1108)), tx: 0.22 * Math.sin(f * 0.05), ty: -0.16, lit: -0.75, refl: f * 0.03 }) };
    hmMeet(ctx, t, [{ F: T, St: sT, i: 1 }, { F: G, St: sG, i: 0 }], [sweet], [S[0] - 60, S[1] - 60, 120, 120], light, { trim: true });
    ctx.drawImage(hm2Candle(), -56, 1110); hmFlame(ctx, 56, 1224, 90, t, 9);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const q = k => hash(i * 9.1 + k), px = 90 + 540 * q(1) + 20 * Math.sin(t * 0.9 + i), py = 1120 - ((q(2) * 620 + t * (12 + 20 * q(3))) % 620); ctx.fillStyle = `rgba(255,208,140,${0.30 * Math.abs(Math.sin(t * (1 + q(4)) + i))})`; hmE(ctx, px, py, 1.6 + 3 * q(5) * q(5), 1.6 + 3 * q(5) * q(5)); ctx.fill(); } ctx.restore();
    ctx.restore();
}

// ================================================================ F3 · after the shift, by the stove at the mill gate (bt34-bt37, frames 1112-1191)
const HM3 = { t0: bt(34), t1: bt(37), f35: bt(35) * 60, f36: bt(36) * 60 };
const HM3CAM = t => { const k = smoother(span(t, HM3.t0, HM3.t1)); return { z: 1.11 + 0.06 * k, x: lerp(524, 552, k), y: lerp(1030, 1008, k) }; };
Object.assign(SKD, { hmold: { light: '#e6b492', base: '#c28c6a', dark: '#57291c', blush: '#a8442f' }, hmnan: { light: '#f4cfb2', base: '#dca282', dark: '#76402f', blush: '#c05e4a' }, hmjack: { light: '#f6d2b4', base: '#e0a585', dark: '#7c4434', blush: '#cc6452' } });
Object.assign(HRD, { hmold: ['#55504c', '#9a948c', '#e4dfd4'], hmnan: ['#1c0e0a', '#4c241a', '#8e5432'], hmjack: ['#6a4420', '#b4813e', '#ecc77a'] });
JF.hmOld = jfP({ hairFn: 'lj', age: 62, skin: SKD.hmold, hair: HRD.hmold, iris: ['#16222c', '#48667a', '#8caabb'], hw: 147, crown: -212, chin: 214, jaw: 1.02, ex: 59, ew: 30, eh: 0.76, ir: 14.4, by: -44, bw: 15, ny: 94, nw: 1.34, my: 148, mw: 50, lip: ['#9a5446', '#6a342a'], lipT: 0.6, ear: 1, neck: 76 }, { cut: 'short', mous: 1.7, old: 1.15, stub: 0.75, white: 1, hat: 'cap', hatC: ['#3c3a44', '#66626e', '#18161c'] });
JF.hmNan = jfP({ hairFn: 'jr', age: 39, skin: SKD.hmnan, hair: HRD.hmnan, iris: ['#121a10', '#40542e', '#8a9a60'], hw: 147, crown: -218, chin: 202, jaw: 0.95, ex: 60, ew: 33.5, eh: 0.94, ir: 16, by: -49, bw: 9.5, ny: 80, nw: 1.06, my: 132, mw: 47, lip: ['#ae5c50', '#783a34'], lipT: 0.9, freckles: 10, lash: 0.36, ear: 0.6, neck: 62 }, { cut: 'plain', hat: null, old: 0.4, tired: 0.6 });
JF.hmJack = jfP({ hairFn: 'lj', age: 20, skin: SKD.hmjack, hair: HRD.hmjack, iris: ['#101e2e', '#3a668c', '#8ab4d4'], hw: 140, crown: -228, chin: 204, jaw: 0.90, ex: 61, ew: 36, eh: 0.98, ir: 17, by: -52, bw: 9.5, ny: 78, nw: 0.94, my: 131, mw: 46, lip: ['#bd6e60', '#8a443c'], freckles: 34, ear: 1, neck: 62 }, { cut: 'messy', stub: 0.12, vol: 1.08 });
const HMW = {
    old: { head: 'hmOld', torso: 'vest', sleeve: 'roll', K: 'm', skin: SKD.hmold, tie: false, col: { shirt: ['#a89c86', '#cfc4ac', '#4a4450'], vest: ['#4a3a2c', '#6e5842', '#1c140e'], tie: ['#2e3c58', '#4a608a', '#12182a'] } },
    nan: { head: 'hmNan', hs: 0.95, w: 0.86, r: 0.88, torso: 'bodice', sleeve: 'long', K: 'f', skin: SKD.hmnan, col: { dress: ['#4a4e5c', '#70768a', '#1c1e28'], collar: ['#cfc4ac', '#e8dec6', '#80725e'] } },
    jack: { head: 'hmJack', torso: 'smock', sleeve: 'roll', K: 'm', skin: SKD.hmjack, col: { shirt: ['#b8b2a2', '#dcd6c4', '#5a5868'], brace: ['#3a2a1e', '#6a4c34', '#140c08'], trousers: ['#3c3a3c', '#605c60', '#161416'], scarf: ['#8a3a26', '#b85a38', '#3a140a'] } },
};
// the soot of the day, in the head's own units
function hmSoot(g, C, seed, a = 1) {
    const r = rngFrom(seed);
    for (const [X, Y, rx, ry, al] of [[-74, 60, 34, 16, 0.5], [30, -112, 56, 18, 0.45], [58, 104, 20, 12, 0.5]]) { const p = gzP(C, X, Y, 96), q = gzP(C, X + rx, Y, 96), R = Math.abs(q[0] - p[0]) || rx * 0.6, R2 = R * ry / rx; hmShade(g, p[0], p[1], R, R2, al * a * 0.32, '50,30,22'); g.fillStyle = `rgba(40,24,18,${al * a * 0.45})`; for (let i = 0; i < 26; i++) { const an = r() * TAU, d = Math.sqrt(r()); hmE(g, p[0] + Math.cos(an) * d * R, p[1] + Math.sin(an) * d * R2, R * 0.035 + R * 0.04 * r(), R * 0.03 + R * 0.03 * r()); g.fill(); } }
}
function hm3Paint(x) {
    const c = mkCanvas(W, H), g = c.getContext('2d'), r = rngFrom(311);
    // the night over the mill yard, seen through the gate
    g.fillStyle = lg(g, 0, 0, 0, 1200, [[0, '#0e1430'], [0.45, '#24325c'], [0.75, '#46507a'], [1, '#2a2a40']]); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(214,228,255,${0.25 + 0.55 * r()})`; hmE(g, r() * W, r() * 420, 1.4 + 2 * r(), 1.4 + 2 * r()); g.fill(); }
    // the mill: rows of lit windows, the chimney
    g.fillStyle = '#141228'; g.fillRect(150, 420, 640, 780); g.fillStyle = '#0e0c1e'; poly(g, [[150, 420], [210, 360], [270, 420], [330, 360], [390, 420], [450, 360], [510, 420], [570, 360], [630, 420], [690, 360], [790, 420]]); g.fill();
    for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const lit = hash(i * 3.1 + j * 7.7) < 0.42; g.fillStyle = lit ? `rgba(255,186,96,${0.7 + 0.3 * hash(i + j * 13)})` : '#232244'; g.fillRect(176 + i * 68, 450 + j * 118, 34, 70); g.fillStyle = '#141228'; g.fillRect(191 + i * 68, 450 + j * 118, 4, 70); g.fillRect(176 + i * 68, 482 + j * 118, 34, 4); }
    g.fillStyle = '#1a1428'; poly(g, [[596, 430], [612, 80], [666, 80], [684, 430]]); g.fill(); g.fillStyle = '#2c2038'; g.fillRect(604, 74, 70, 20); for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(150,150,180,${0.16 - i * 0.018})`; hmE(g, 650 + i * 46, 70 - i * 9 + 14 * Math.sin(i), 34 + i * 12, 22 + i * 6); g.fill(); }
    // the arch of the gatehouse, sooted brick, and the iron leaf standing open
    g.save(); g.beginPath(); g.rect(-20, -20, W + 40, 1500); g.moveTo(150, 1500); g.lineTo(150, 560); g.quadraticCurveTo(150, 180, 468, 180); g.quadraticCurveTo(786, 180, 786, 560); g.lineTo(786, 1500); g.closePath(); g.clip('evenodd');
    mtBrick(g, -20, -20, W + 40, 1500, 3.1, { kind: 'soot', seed: 5 }); g.restore();
    g.beginPath(); g.moveTo(150, 1500); g.lineTo(150, 560); g.quadraticCurveTo(150, 180, 468, 180); g.quadraticCurveTo(786, 180, 786, 560); g.lineTo(786, 1500); ink(g, 34, '#4a3a30'); ink(g, 4, '#0e0806');
    for (let i = 0; i <= 18; i++) { const u = i / 18, px = 150 + 636 * u, q = Math.sin(Math.PI * u); g.beginPath(); g.moveTo(px, 560 - 380 * Math.pow(q, 0.62) - 18); g.lineTo(px + (u - 0.5) * 26, 560 - 380 * Math.pow(q, 0.62) + 16); ink(g, 3.4, '#140c08', 0.8); }
    for (let i = 0; i < 6; i++) { const px = 164 + i * 36; g.beginPath(); g.moveTo(px, 1400); g.lineTo(px, 560 - 250 * (i / 6)); ink(g, 9, '#0c0a12'); g.fillStyle = '#0c0a12'; poly(g, [[px - 9, 562 - 250 * (i / 6)], [px, 530 - 250 * (i / 6)], [px + 9, 562 - 250 * (i / 6)]]); g.fill(); } for (const py of [640, 1040]) { g.beginPath(); g.moveTo(156, py); g.lineTo(350, py); ink(g, 11, '#0c0a12'); }
    // wool sacks stacked under the lamp
    const sack = (sx, sy, w, h, rot, tone) => { g.save(); g.translate(sx, sy); g.rotate(rot); g.beginPath(); g.moveTo(-w / 2, -h / 2 + 14); g.bezierCurveTo(-w / 4, -h / 2 - 10, w / 4, -h / 2 - 6, w / 2, -h / 2 + 10); g.bezierCurveTo(w / 2 + 22, -h / 5, w / 2 + 16, h / 4, w / 2 - 2, h / 2); g.bezierCurveTo(w / 5, h / 2 + 14, -w / 4, h / 2 + 10, -w / 2, h / 2 - 4); g.bezierCurveTo(-w / 2 - 18, h / 6, -w / 2 - 16, -h / 4, -w / 2, -h / 2 + 14); g.closePath(); g.fillStyle = lg(g, -w / 2, -h / 2, w / 2, h / 2, [[0, cm('#a8906a', '#3a2c22', tone)], [0.55, cm('#7a6448', '#2a201a', tone)], [1, '#22180f']]); g.fill(); ink(g, 4.5);
        g.save(); g.clip(); g.strokeStyle = 'rgba(30,20,10,0.25)'; g.lineWidth = 1.4; for (let q = -w; q < w; q += 9) { g.beginPath(); g.moveTo(q, -h); g.lineTo(q + 16, h); g.stroke(); } for (let q = -h; q < h; q += 9) { g.beginPath(); g.moveTo(-w, q); g.lineTo(w, q + 6); g.stroke(); } g.restore(); g.beginPath(); g.moveTo(-w / 2 + 6, -h / 2 + 30); g.quadraticCurveTo(0, -h / 2 + 8, w / 2 - 8, -h / 2 + 28); g.setLineDash([12, 9]); ink(g, 3.4, '#d8c49a', 0.7); g.setLineDash([]);
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * (w / 2 - 12), -h / 2 + 8); g.quadraticCurveTo(s * (w / 2 + 16), -h / 2 - 30, s * (w / 2 + 30), -h / 2 - 6); ink(g, 9, '#6a5438'); } g.restore(); };
    sack(1010, 1220, 260, 200, -0.05, 0.3); sack(940, 1030, 230, 170, 0.08, 0.45); sack(1040, 850, 220, 180, -0.1, 0.55); sack(860, 1200, 200, 200, 0.03, 0.25);
    // the lamp's bracket
    g.beginPath(); g.moveTo(1090, 318); g.quadraticCurveTo(990, 300, 962, 372); ink(g, 12, '#120c10'); g.beginPath(); g.moveTo(1090, 392); g.lineTo(990, 330); ink(g, 8, '#120c10');
    // the setts
    g.fillStyle = lg(g, 0, 1440, 0, H, [[0, '#2e2830'], [1, '#0c0a10']]); g.fillRect(0, 1440, W, H - 1440); for (let j = 0; j < 9; j++) for (let i = -1; i < 12; i++) { const px = i * 104 + (j % 2) * 52 + 10 * hash(i + j), py = 1462 + j * 56; g.fillStyle = cm('#4a4250', '#1a1620', hash(i * 5 + j)); g.beginPath(); g.roundRect(px, py, 96, 46, 18); g.fill(); ink(g, 3, '#0c080c'); }
    x.filter = 'blur(2.6px)'; x.drawImage(c, 0, 0); x.filter = 'none';
}
const hm3Back = () => hmCache('b3', W, H, hm3Paint);
// the bench they sit on, and the iron stove near us
const hm3Bench = () => hmCache('bench3', W, H, x => { pcPlank(x, -30, 1446, 1140, 54, ['#4a2e1c', '#80542f', '#1a0e06'], 41); x.strokeStyle = 'rgba(12,6,2,0.9)'; x.lineWidth = 4; x.strokeRect(-30, 1446, 1140, 54); for (const lx of [90, 520, 960]) { pcPlank(x, lx, 1500, 54, 420, ['#321e12', '#56361e', '#0e0704'], lx, true); x.strokeRect(lx, 1500, 54, 420); } });
const hm3Stove = () => hmCache('stove3', 520, 620, x => { const c = mkCanvas(520, 620), g = c.getContext('2d');
    g.fillStyle = lg(g, 40, 0, 340, 0, [[0, '#0c0808'], [0.45, '#3a302c'], [1, '#141010']]); g.beginPath(); g.moveTo(40, 200); g.lineTo(330, 200); g.bezierCurveTo(356, 340, 340, 470, 300, 520); g.lineTo(70, 520); g.bezierCurveTo(26, 470, 16, 340, 40, 200); g.closePath(); g.fill(); ink(g, 7);
    g.fillStyle = '#221a18'; g.beginPath(); g.ellipse(185, 200, 150, 36, 0, 0, TAU); g.fill(); ink(g, 6); g.strokeStyle = 'rgba(255,150,70,0.35)'; g.lineWidth = 6; g.beginPath(); g.ellipse(185, 200, 140, 30, 0, 0.1, Math.PI - 0.1); g.stroke();
    for (const lx of [66, 282]) { g.beginPath(); g.moveTo(lx, 510); g.lineTo(lx - 14, 610); ink(g, 26, '#161010'); }
    g.fillStyle = '#080404'; for (let i = 0; i < 5; i++) { g.beginPath(); g.roundRect(84 + i * 42, 282, 24, 150, 12); g.fill(); }
    x.filter = 'blur(2px)'; x.drawImage(c, 0, 0); });
function hm3Glow(ctx, t) {                                                 // the coals behind the bars of the stove and the breathing light
    ctx.save(); ctx.translate(-30, 1330);
    for (let i = 0; i < 5; i++) { const k = 0.7 + 0.3 * fbm(t * 5 + i * 3.3, i); ctx.fillStyle = lg(ctx, 0, 282, 0, 432, [[0, 'rgba(120,30,6,0.7)'], [0.6, cm('#8a2a0a', '#ff9a30', k)], [1, '#ffcc60']]); ctx.beginPath(); ctx.roundRect(84 + i * 42, 282, 24, 150, 12); ctx.fill(); }
    ctx.restore();
    glow(ctx, 150, 1660, 420, '#ff6c20', 0.34 + 0.08 * fbm(t * 6, 2), 'screen');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const q = k => hash(i * 5.3 + k), u = (q(1) + t * (0.35 + 0.4 * q(2))) % 1, px = 160 + 200 * (q(3) - 0.5) + 40 * Math.sin(u * 7 + i), py = 1520 - 560 * u; ctx.fillStyle = `rgba(255,${150 + Math.round(80 * q(4))},70,${0.9 * (1 - u)})`; hmE(ctx, px, py, 2 + 2.4 * q(5), 2.4 + 3 * q(5)); ctx.fill(); } ctx.restore();
}
function hm3Lamp(ctx, t) {
    const sw = 0.035 * Math.sin(t * 2.1);
    ctx.save(); ctx.translate(962, 372); ctx.rotate(sw);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 34); ink(ctx, 6, '#1a1214');
    ctx.fillStyle = '#4a4248'; poly(ctx, [[-48, 62], [-20, 30], [20, 30], [48, 62]]); ctx.fill(); ink(ctx, 4);
    ctx.fillStyle = 'rgba(255,196,110,0.45)'; ctx.fillRect(-36, 62, 72, 96); hmFlame(ctx, 0, 144, 40, t, 17);
    ctx.strokeStyle = 'rgba(16,10,12,0.95)'; ctx.lineWidth = 7; for (const px of [-36, 0, 36]) { ctx.globalAlpha = px ? 1 : 0.5; ctx.beginPath(); ctx.moveTo(px, 62); ctx.lineTo(px, 158); ctx.stroke(); } ctx.globalAlpha = 1;
    ctx.fillStyle = '#4a4248'; ctx.beginPath(); ctx.roundRect(-44, 156, 88, 18, 5); ctx.fill(); ink(ctx, 4);
    ctx.restore();
    glow(ctx, 962, 480, 360, '#ffb458', 0.26, 'screen');
}
// wool fluff from the carding room on their shoulders and in the air
function hm3Fluff(ctx, x, y, n, rx, ry, seed) { const r = rngFrom(seed); ctx.save(); n = Math.ceil(n * 0.45); for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()), px = x + Math.cos(a) * d * rx, py = y + Math.sin(a) * d * ry, q = 1.2 + 2.2 * r(); for (let k = 0; k < 3; k++) { ctx.fillStyle = `rgba(238,230,208,${0.22 + 0.3 * r()})`; hmE(ctx, px + (r() - 0.5) * q * 2.6, py + (r() - 0.5) * q * 1.8, q * (0.6 + 0.5 * r()), q * (0.45 + 0.4 * r()), r() * 3); ctx.fill(); } } ctx.restore(); }
function hm3Shawl(l, St, t) {
    const F = St.F, c = ['#6a3a30', '#96604a', '#2a1210'], sway = (St.B.sway || 0) * 0.6;
    for (const s of [-1, 1]) {
        const O = [F(s * 34, -612), F(s * 130, -590), F(s * 214, -520), F(s * 250, -390), F(s * 236 + sway, -276), F(s * 160 + sway, -232), F(s * 40 + sway, -262), F(-s * 34, -330), F(s * 30, -440), F(s * 52, -540)];
        const path = () => { l.beginPath(); smoothPath(l, O, true, 0.3); };
        path(); l.fillStyle = lg(l, ...F(s * 40, -600), ...F(s * 240, -280), [[0, c[1]], [0.45, c[0]], [1, c[2]]]); l.fill(); ink(l, 4.2);
        l.save(); path(); l.clip(); l.strokeStyle = 'rgba(220,180,120,0.34)'; l.lineWidth = 7; for (let k = 0; k < 6; k++) { l.beginPath(); l.moveTo(...F(s * (-40 + k * 52), -640)); l.lineTo(...F(s * (60 + k * 52), -220)); l.stroke(); } l.strokeStyle = 'rgba(30,8,6,0.4)'; for (let k = 0; k < 6; k++) { l.beginPath(); l.moveTo(...F(s * 280, -560 + k * 62)); l.lineTo(...F(-s * 60, -480 + k * 62)); l.stroke(); } l.restore();
        l.lineCap = 'round'; for (let k = 0; k < 9; k++) { const u = k / 8, p = F(lerp(s * 40, s * 238, u) + sway, lerp(-264, -276, u) + 36 * Math.sin(Math.PI * u)), q = [p[0] + sway * 0.3 + 4 * Math.sin(t * 3 + k), p[1] + 34]; l.beginPath(); l.moveTo(...p); l.lineTo(...q); ink(l, 4.4, c[k % 2 ? 0 : 1]); }
    }
}
// a dented tin mug, its handle away from the hand, steaming in the cold
function hm3Mug(g, t, x, y, k) {
    g.save(); g.translate(x, y); g.scale(k, k);
    g.beginPath(); g.moveTo(30, -18); g.bezierCurveTo(64, -20, 64, 22, 30, 22); ink(g, 15, '#140d0c'); g.beginPath(); g.moveTo(30, -18); g.bezierCurveTo(64, -20, 64, 22, 30, 22); ink(g, 8, '#8d9092');
    g.beginPath(); g.moveTo(-32, -38); g.lineTo(32, -38); g.lineTo(29, 34); g.quadraticCurveTo(0, 46, -29, 34); g.closePath(); g.fillStyle = lg(g, -32, 0, 32, 0, [[0, '#c9cfd0'], [0.3, '#9aa0a2'], [0.75, '#565a60'], [1, '#8a6a4a']]); g.fill(); ink(g, 4);
    g.strokeStyle = 'rgba(40,36,40,0.55)'; g.lineWidth = 2.4; for (const yy of [-24, 24]) { g.beginPath(); g.moveTo(-31, yy); g.quadraticCurveTo(0, yy + 9, 31, yy); g.stroke(); }
    hmE(g, 0, -38, 32, 10); g.fillStyle = '#b9bfc0'; g.fill(); ink(g, 3.4); hmE(g, 0, -37, 26, 7); g.fillStyle = '#3a2012'; g.fill();
    g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const u = (t * 0.55 + i / 3) % 1, a = Math.sin(Math.PI * u) * 0.42; g.strokeStyle = `rgba(238,232,224,${a})`; g.lineWidth = 7 + 9 * u; g.beginPath(); g.moveTo(-12 + i * 12, -48 - 40 * u); g.bezierCurveTo(-30 + i * 12 + 14 * Math.sin(t * 3 + i), -66 - 56 * u, 8 + i * 10, -78 - 64 * u, -8 + i * 12, -96 - 74 * u); g.stroke(); }
    g.restore();
}
function hm3LadLow(ctx, J) {
    hmLegs(ctx, { hips: [[J.x - 48, J.y - 6], [J.x + 52, J.y - 6]], feet: [[J.x - 66, 1880], [J.x + 74, 1890]], L: 600, r0: 66, r1: 46, r2: 34, c: HMW.jack.col.trousers, boot: 0.8, lx: -1 });
}
function hm3SitLow(ctx, t, O, N) {
    // the old man's knees come toward us over the edge of the bench, his shins go down to the setts
    const tr = ['#4a4034', '#6e604e', '#1c160f'];
    for (const [hx, kx, ky, fx] of [[O.x - 62, O.x - 112, 1566, O.x - 96], [O.x + 58, O.x + 122, 1444, O.x + 96]]) { hmLimb(ctx, [[kx, ky, 56], [fx, 1826, 36]], tr, { lx: -1 }); hmBoot(ctx, fx, 1846, 0.86, fx < O.x ? -1 : 1); hmLimb(ctx, [[hx, 1452, 74], [kx, ky, 60]], tr, { lx: -1 }); ctx.beginPath(); ctx.arc(kx, ky, 40, 0.3, 2.6); ink(ctx, 3.4, '#1c160f', 0.7); }
    // her skirt, full and heavy to the ground
    const c = HMW.nan.col.dress, x = N.x, O_ = [[x - 128, 1400], [x + 128, 1400], [x + 176, 1500], [x + 186, 1620], [x + 214, 1866], [x + 40, 1888], [x - 60, 1872], [x - 226, 1868], [x - 188, 1614], [x - 176, 1500]];
    ctx.beginPath(); smoothPath(ctx, O_, true, 0.24); ctx.fillStyle = lg(ctx, x - 220, 0, x + 210, 0, [[0, c[1]], [0.3, c[0]], [0.7, cm(c[0], c[2], 0.5)], [1, c[2]]]); ctx.fill(); ink(ctx, 4);
    ctx.save(); ctx.beginPath(); smoothPath(ctx, O_, true, 0.24); ctx.clip(); hmShade(ctx, x - 90, 1530, 110, 60, 0.45, '190,160,150'); hmShade(ctx, x + 96, 1536, 90, 56, 0.3, '190,160,150'); for (const [a, b] of [[-150, -190], [-70, -80], [6, 20], [80, 130], [140, 190]]) { ctx.beginPath(); ctx.moveTo(x + a, 1500); ctx.quadraticCurveTo(x + (a + b) / 2 + 14, 1690, x + b, 1880); ink(ctx, 9, c[2], 0.6); } ctx.restore();
}
function hm3Figs(t) {
    const f = t * 60, f35 = HM3.f35, f36 = HM3.f36;
    const O = { slot: 'old', C: HMW.old, x: 214, y: 1478, s: 0.80, box: [-440, -1080, 440, 60], cw: 830, ch: 1070 };
    const N = { slot: 'nan', C: HMW.nan, x: 592, y: 1420, s: 0.75, box: [-440, -1080, 440, 60], cw: 780, ch: 1000 };
    const J = { slot: 'jack', C: HMW.jack, x: 940, y: 1282, s: 0.78, box: [-430, -1100, 430, 440], cw: 790, ch: 1410 };
    // ---- the paper cone: the lad holds it out by its point, she takes it round the body from the other side, he lets go and she draws it in
    const P = K => mrV(K, f);
    const bag = { x: P([[1112, 772], [1124, 742], [f35, 740], [1150, 710], [1164, 700], [1191, 698]]), y: P([[1112, 1008], [1124, 990], [f35, 990], [1150, 1002], [1164, 1010], [1191, 1012]]), rot: P([[1112, -0.22], [1124, -0.14], [f35, -0.12], [1150, 0.02], [1164, 0.06], [1191, 0.05]]) };
    const cs = Math.cos(bag.rot), sn = Math.sin(bag.rot), bAt = (dx, dy) => [bag.x + dx * cs - dy * sn, bag.y + dx * sn + dy * cs];
    // ---- the lad: thumb and two fingers under the point; he lets go, his elbow comes back and down, the hand goes to his hip
    const laugh = smooth(span(f, 1160, 1170)), shake = laugh * Math.sin((f - 1163) * 0.62);
    const tip = bAt(1, 108), away = smoother(span(f, f35, f35 + 13));
    const jHold = { x: tip[0], y: tip[1], z: 120, a: 3.42, roll: 2.3, pitch: 0.1, pose: HMTIP, how: 'pinch' };
    const jRest = { x: 852, y: 1268 - 4 * Math.abs(shake), z: 120, a: 2.02 + 0.04 * shake, roll: 0.35, pitch: 0.15, pose: HMP.relax, how: 'wrist' };
    const jL = { x: 1006, y: 1262 - 10 * Math.abs(shake), z: 130, a: 2.2 + 0.05 * shake, roll: 0.3, pitch: 0.2, pose: HMP.rest, how: 'palm', pole: [0.9, 0.7, -0.2] };
    const jHand = St => { const H = hmMixH(hmHand(jHold, J.x, J.y, J.s, J.C.K, 1, t, 0.004), hmHand(jRest, J.x, J.y, J.s, J.C.K, 1, t, 0.012), away); H.x += 66 * Math.sin(Math.PI * away) / J.s; H.a = lerp(jHold.a, jRest.a + 0.04 * shake, smooth(span(f, f35, f35 + 7)));      // out to the side and down, clear of her arm
        return hmElbow(H, St, J, -1, P([[1112, 968], [f35, 960], [f35 + 13, 922], [1191, 920]]), P([[1112, 1108], [f35, 1112], [f35 + 13, 1130], [1191, 1128]]), lerp(20, -60, away)); };
    J.Q = { seed: 41, breath: 2.6,
        body: mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[1112, 0, 0, -0.02, -0.16, 0, 0], [1124, -8, 6, -0.022, -0.20, 0, 6], [f35, -12, 8, -0.028, -0.20, 0, 8], [1150, -6, 2, -0.02, -0.16, 0, 0], [1160, -14, 8, -0.04, -0.16, 0, 0], [1170, 18, -10, 0.062, -0.10, 30, 34], [1180, 8, 4, 0.02, -0.12, 12, 14], [1191, 16, -6, 0.050, -0.10, 26, 28]]),
        head: mrTab(['x', 'y', 's'], [[1112, 0, 0, 1], [f35, -10, 8, 1], [1160, -4, 4, 1], [1170, 14, -22, 1], [1180, 4, 0, 1], [1191, 10, -14, 1]]),
        look: mrTab(['yaw', 'pitch', 'roll'], [[1112, -0.36, 0.10, -0.03], [1130, -0.40, 0.18, -0.05], [1150, -0.38, 0.12, -0.05], [1162, -0.36, 0.10, -0.02], [1171, -0.20, -0.24, 0.12], [1181, -0.30, 0.02, 0.05], [1191, -0.22, -0.16, 0.10]]),
        eyes: mrTab(['lx', 'ly'], [[1112, -0.6, 0.1], [1124, -0.5, 0.5], [f35, -0.55, 0.4], [1146, -0.62, -0.10], [1168, -0.6, -0.05], [1175, -0.5, 0.2], [1191, -0.4, 0.1]]),
        face: seFaces([[1112, { smile: 0.38, cheek: 0.3, browOut: 0.2 }], [f35, { smile: 0.45, cheek: 0.36, browOut: 0.25 }], [1158, { smile: 0.42, cheek: 0.3, lidU: 1.08, browOut: 0.35, browIn: 0.2 }], [1169, { smile: 1.0, cheek: 0.95, open: 0.82, upper: 0.55, lidL: 0.6, lidU: 0.55, browOut: 0.45, browIn: 0.25 }], [1180, { smile: 0.96, cheek: 0.9, open: 0.45, upper: 0.5, lidL: 0.6, lidU: 0.5 }], [1191, { smile: 1.0, cheek: 0.95, open: 0.66, upper: 0.55, lidL: 0.62, lidU: 0.5 }]]),
        blinks: [1134],
        R: (ff, tt, St) => jHand(St), L: () => hmHand(jL, J.x, J.y, J.s, J.C.K, -1, t, 0.02) };
    // ---- the woman: takes the cone round its body, says her piece, takes one out and brings it to her mouth
    const come = 1 - smoother(span(f, 1108, 1125)), grip = bAt(-90, 16);
    const nHold = { x: grip[0] - 34 * come, y: grip[1] + 14 * come, z: 120, a: -0.20 + bag.rot, roll: 1.05, pitch: 0.2, pose: HMP.grip2, how: 'wrist' };
    const reach = smoother(span(f, 1145, 1157)), lift = smoother(span(f, 1159, 1173)), mouth_ = bAt(10, -10);
    const nLow = { x: 556, y: 1352, z: 100, a: 3.05, roll: 0.45, pitch: 0.2, pose: HMP.grip2, how: 'wrist' };
    const nPick = { x: lerp(mouth_[0], 650 + 3 * Math.sin(t * 2.4), lift), y: lerp(mouth_[1], 978 - 8 * smooth(span(f, 1176, 1190)), lift) - 34 * Math.sin(Math.PI * lift), z: 190, a: 3.92, roll: 2.5, pitch: 0.1, pose: HMP.shut, how: 'pinch' };
    const nPickE = [lerp(742, 752, lift), lerp(1196, 1156, lift)];
    const talk = smooth(span(f, 1143, 1147)) * (1 - smooth(span(f, 1161, 1165))), mouth = talk * (0.16 + 0.14 * Math.sin(f * 0.86) + 0.08 * Math.sin(f * 1.7));
    N.Q = { seed: 43, breath: 1.9,
        body: mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[1112, 0, 0, 0.012, 0.10, 0, 0], [f35 - 4, 22, 4, 0.045, 0.16, 6, 0], [1152, 4, 0, 0.004, 0.02, 0, 4], [1163, -10, -4, -0.035, -0.06, 0, 6], [1178, 0, 4, -0.006, 0.0, 0, 8], [1191, -4, 0, -0.020, -0.04, 0, 8]]),
        head: mrTab(['x', 'y', 's'], [[1112, 0, 0, 1], [f35, 10, 8, 1], [1150, -2, -4, 1], [1164, -10, -6, 1], [1176, -4, 6, 1], [1191, -2, 4, 1]]),
        look: mrTab(['yaw', 'pitch', 'roll'], [[1112, 0.34, 0.02, 0.04], [1130, 0.36, 0.14, 0.05], [1142, 0.22, 0.20, 0.04], [1150, 0.30, -0.02, 0.09], [1163, 0.36, -0.06, 0.11], [1176, 0.14, 0.12, 0.05], [1191, 0.20, 0.08, 0.06]]),
        eyes: mrTab(['lx', 'ly'], [[1112, 0.55, -0.1], [1128, 0.5, 0.3], [1140, 0.4, 0.5], [1148, 0.65, -0.20], [1172, 0.65, -0.20], [1178, 0.35, 0.35], [1185, 0.6, -0.15], [1191, 0.6, -0.15]]),
        face: (() => { const F = seFaces([[1112, { smile: 0.34, cheek: 0.25 }], [f35, { smile: 0.46, cheek: 0.36 }], [1150, { smile: 0.40, cheek: 0.3, browOut: 0.55, browInL: 0.25, lidL: 0.2, skew: 0.2 }], [1164, { smile: 0.70, cheek: 0.6, browOut: 0.4, lidL: 0.35, skew: 0.22 }], [1178, { smile: 0.66, cheek: 0.58, open: 0.16, lidL: 0.3 }], [1191, { smile: 0.52, cheek: 0.48, open: 0.34, upper: 0.2, lidL: 0.3 }]]); F.open = [[1112, 0.02]].concat([...Array(19)].map((_, i) => { const ff = 1140 + i * 3; return [ff, mrV(F.open || [[0, 0]], ff) + smooth(span(ff, 1143, 1147)) * (1 - smooth(span(ff, 1161, 1165))) * (0.17 + 0.15 * Math.sin(ff * 0.86))]; })).concat([[1197, 0.36]]); return F; })(),
        blinks: [1122, 1181],
        R: (ff, tt, St) => hmElbow(hmHand(nHold, N.x, N.y, N.s, N.C.K, 1, t, 0.006), St, N, -1, 512, 1190, 80),
        L: (ff, tt, St) => hmElbow(hmMixH(hmHand(nLow, N.x, N.y, N.s, N.C.K, -1, t, 0.008), hmHand(nPick, N.x, N.y, N.s, N.C.K, -1, t, 0.005), reach), St, N, 1, lerp(648, nPickE[0], reach), lerp(1292, nPickE[1], reach), 90) };
    N.zb = [{ th: -600 }, null]; N.noFore = [true, true]; O.noFore = [true, true]; J.noFore = [false, true];       // those sleeves are already in view
    // ---- the old man: the sweet is already in his cheek; he warms his hands and works his jaw, then turns to them
    const turn = smooth(span(f, 1162, 1180)), chew = Math.sin((f - 1112) * TAU / 17), rub = Math.sin((f - 1112) * TAU / 40);
    const up = smoother(span(f, 1164, 1182)), mug = [306 + 2 * Math.sin(t * 2.2) - 4 * up, 1322 + 2 * rub - 34 * up];
    const oR = { x: 108 + 5 * rub, y: 1312 + 6 * rub, z: 120, a: 1.22 + 0.09 * rub, roll: 0.25, pitch: 0.35, pose: KH.mix(HMP.open, HMP.soft, 0.55 + 0.30 * rub), how: 'wrist' };
    const oL = { x: mug[0] + 60, y: mug[1], z: 140, a: 3.30 + 0.05 * up, roll: 1.55, pitch: 0.15, pose: HMP.grip2, how: 'wrist' };
    O.mug = mug;
    O.things = (St, i) => i === 1 ? [{ z: St.arms[1].G.at([92, 0, -36])[2], draw: g => hm3Mug(g, t, (mug[0] - O.x) / O.s, (mug[1] - O.y) / O.s, 1 / O.s) }] : [];
    O.Q = { seed: 47, breath: 1.5,
        body: mrTab(['x', 'y', 'tilt', 'tw', 'shL', 'shR'], [[1112, -8, 8, -0.035, -0.12, 6, 0], [1140, -10, 10, -0.040, -0.12, 8, 0], [1164, -8, 8, -0.030, -0.06, 6, 2], [1180, 10, 2, 0.020, 0.12, 4, 4], [1191, 12, 2, 0.024, 0.14, 4, 4]]),
        head: mrTab(['x', 'y', 's'], [[1112, -6, 12, 1], [1164, -4, 8, 1], [1182, 8, 0, 1], [1191, 8, 2, 1]]),
        look: mrTab(['yaw', 'pitch', 'roll'], [[1112, -0.10, 0.22, -0.03], [1150, -0.06, 0.24, -0.04], [1166, 0.0, 0.16, 0.0], [1180, 0.36, 0.02, 0.06], [1191, 0.38, 0.0, 0.07]]),
        eyes: mrTab(['lx', 'ly'], [[1112, -0.2, 0.45], [1160, -0.1, 0.45], [1167, 0.6, 0.0], [1191, 0.6, -0.05]]),
        face: seFaces([[1112, { smile: 0.16, lidU: 0.72, lidL: 0.2 }], [1140, { smile: 0.2, lidU: 0.62, lidL: 0.3 }], [1164, { smile: 0.3, lidU: 0.78, lidL: 0.25, browOut: 0.2 }], [1182, { smile: 0.72, cheek: 0.62, lidU: 0.7, lidL: 0.45, browOut: 0.35 }], [1191, { smile: 0.76, cheek: 0.66, lidU: 0.68, lidL: 0.46, browOut: 0.35 }]]),
        blinks: [1127, 1173],
        R: (ff, tt, St) => hmElbow(hmHand(oR, O.x, O.y, O.s, O.C.K, 1, t, 0.02), St, O, -1, 56, 1240, 90), L: (ff, tt, St) => hmElbow(hmHand(oL, O.x, O.y, O.s, O.C.K, -1, t, 0.006), St, O, 1, 462, 1306 - 26 * up, 100) };
    const side = ff => 1 - 2 * smoother(span(ff, 1130, 1141)) + 2 * smoother(span(ff, 1168, 1179));
    { const F = O.Q.face, N_ = [...Array(36)].map((_, i) => 1108 + i * 2.5); F.jawX = N_.map(ff => [ff, 4.6 * side(ff) + 1.4 * Math.sin((ff - 1112) * TAU / 17)]); F.press = N_.map(ff => [ff, 0.16 + 0.30 * (1 - Math.abs(side(ff))) + 0.10 * Math.cos((ff - 1112) * TAU / 17)]); }
    O.overFace = (g, C) => { hmSoot(g, C, 5); const S = SKD.hmold, sd = side(f), k = sd < 0 ? -1 : 1, m = Math.pow(Math.abs(sd), 0.5), dy = 5 * chew + 26 * (1 - m), X = v => sd * v;
        const p = gzP(C, X(96), 112 + dy, 78), e = gzP(C, X(131), 108 + dy, 38), o = gzP(C, X(131) + k * 30, 108 + dy, 38), dx = o[0] - e[0], ux = Math.sign(dx) || k, R = (Math.abs(dx) * 0.55 + 15) * (0.6 + 0.4 * m);
        g.save(); g.globalAlpha = clamp(m * 2.6 - 1.25);                     // the sweet pushing out his cheek: the line of the face swells round it, the light catches the top
        const top = [e[0] - ux * R * 0.22, e[1] - R * 1.45], bot = [e[0] - ux * R * 0.30, e[1] + R * 1.40], bulge = () => { g.moveTo(...top); g.bezierCurveTo(e[0] + ux * R * 0.55, e[1] - R * 0.85, e[0] + ux * R * 0.55, e[1] + R * 0.80, ...bot); };
        g.beginPath(); bulge(); g.closePath(); g.fillStyle = cm(S.base, S.dark, k > 0 ? 0.20 : 0.02); g.fill(); g.lineCap = 'round'; g.beginPath(); bulge(); ink(g, 3.4);
        g.fillStyle = rg(g, p[0], p[1], R * 0.15, R * 1.25, [[0, col(S.blush, 0.42)], [1, col(S.blush, 0)]]); hmE(g, p[0], p[1], R * 1.25, R * 1.15); g.fill();
        g.fillStyle = rg(g, p[0] - R * 0.12, p[1] - R * 0.42, R * 0.08, R * 0.85, [[0, col(S.light, 0.95)], [0.5, col(S.light, 0.35)], [1, col(S.light, 0)]]); hmE(g, p[0] - R * 0.12, p[1] - R * 0.42, R * 0.85, R * 0.75); g.fill();
        g.strokeStyle = col(S.dark, 0.5); g.lineWidth = R * 0.15; g.beginPath(); g.ellipse(p[0], p[1], R * 1.02, R * 0.95, 0, 0.55, 2.55); g.stroke(); g.restore(); };
    N.overFace = (g, C) => hmSoot(g, C, 8, 0.6); J.overFace = (g, C) => hmSoot(g, C, 11, 0.85);
    N.over = l => hm3Shawl(l, N.St, t);
    J.mid = (l, St) => { const x = St.B.x, c = HMW.jack.col.trousers; l.beginPath(); smoothPath(l, [[x - 188, -40], [x + 188, -40], [x + 170, 170], [x + 122, 440], [x + 14, 440], [x + 4, 236], [x - 12, 440], [x - 118, 440], [x - 166, 170]], true, 0.1); l.fillStyle = lg(l, x - 190, 0, x + 190, 0, [[0, c[2]], [0.5, c[0]], [1, c[1]]]); l.fill(); ink(l, 4.6); l.beginPath(); l.moveTo(x + 4, 0); l.lineTo(x + 6, 222); ink(l, 4, c[2], 0.9); };
    O.skip = [false, false]; N.skip = [true, true]; J.skip = [true, false]; J.whole = [true, false];                  // his giving hand stays in the joined drawing: it never goes behind her
    J.zb = [f < f35 + 4 ? { f0: -600, f1: -600, f2: -600, f3: -600, palm: -600, th: 600 } : null, null];
    const light = { at: [110, 1500], r: 1350, key: 0.34, dark: 0.24, rim: 0.65, mid: '56,26,14', far: '30,14,10' }; O.light = N.light = J.light = light;
    const Lt = { x: -0.7, rim: '#ffa050', rimK: 1.2, amb: '#34161c', sh: 1.12, glint: '#ffd8a0' }; O.Lt = N.Lt = J.Lt = Lt;
    return { O, N, J, bag, light };
}
function hmBagDraw(ctx, t, bag, r = 19) {
    const cs = Math.cos(bag.rot), sn = Math.sin(bag.rot), at = (dx, dy) => [bag.x + dx * cs - dy * sn, bag.y + dx * sn + dy * cs];
    mtCone(ctx, bag.x, bag.y, bag.rot, { rx: 50, ry: 16, len: 138, tip: 6, crush: 0.45, fill: 0.55 }, g => { for (const [dx, dy, i] of [[-26, 3, 1], [-7, 8, 4], [14, 7, 7], [29, 2, 2], [-16, -7, 9], [4, -4, 3], [20, -8, 5]]) { const p = at(dx, dy); pcCandySprite(g, p[0], p[1], r, i, PCBATCH, bag.rot + i); } });
}
function hmShot3(ctx, t) {
    const f = t * 60, cam = HM3CAM(t), Q = hm3Figs(t), { O, N, J, bag, light } = Q;
    ctx.save(); ctx.translate(540, 1000); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
    ctx.drawImage(hm3Back(), 0, 0); hm3Lamp(ctx, t);
    // the lad stands a step back; the other two sit on the bench in front of him
    hm3LadLow(ctx, J); const sJ = hmFig(ctx, t, J); hm3Fluff(ctx, 826, 900, 40, 80, 30, 3); hm3Fluff(ctx, 996, 910, 30, 60, 26, 4);
    ctx.drawImage(hm3Bench(), 0, 0);
    hm3SitLow(ctx, t, O, N);
    const sO = hmFig(ctx, t, O); hm3Fluff(ctx, 90, 1130, 44, 86, 36, 7); hm3Fluff(ctx, 338, 1128, 40, 72, 32, 9);
    hmShade(ctx, 578, 1180, 230, 330, 0.34);
    // her state first, so that the shawl follows her shoulders
    { const orig = N.over; N.over = null; N.St = bkState(N.Q, t, t * 60, N.C); N.over = orig; }
    const sN = hmFig(ctx, t, N); hm3Fluff(ctx, 502, 1052, 46, 74, 34, 5); hm3Fluff(ctx, 684, 1052, 34, 60, 30, 6);
    // the bag, both her hands and what they take from it, and his hand while he still has hold of the paper: one drawing
    const holds = f >= 1158, sweet = { z: (sN.arms[1].G.tip(0)[2] + sN.arms[1].G.tip(4)[2]) / 2 * N.s, draw: g => { const G = sN.arms[1].G, a = G.tip(0), b = G.tip(4); pcCandy(g, N.x + (a[0] + b[0]) / 2 * N.s, N.y + (a[1] + b[1]) / 2 * N.s, 20, { rot: 0.4 + f * 0.01, ty: -0.2, lit: -0.7 }); } };
    const paper = { z: -100, draw: g => hmBagDraw(g, t, bag) };
    hmMeet(ctx, t, [{ F: J, St: sJ, i: 0, sleeve: 'fore' }, { F: N, St: sN, i: 0, sleeve: 'fore' }, { F: N, St: sN, i: 1, sleeve: 'fore' }], holds ? [paper, sweet] : [paper], [bag.x - 90, bag.y - 60, 180, 240], light, { trim: true });
    // while her other arm still rests across her waist it is in front of him: laid again over his passing hand (the two are apart again before it lifts)
    if (f >= HM3.f35 && f < 1150) hmMeet(ctx, t, [{ F: N, St: sN, i: 1, sleeve: 'fore' }], [], [N.x, N.y - 100, 40, 40], light, { trim: true });
    ctx.drawImage(hm3Stove(), -30, 1330); hm3Glow(ctx, t);
    // fluff in the lamp's light, and their breath in the cold
    ctx.save(); for (let i = 0; i < 34; i++) { const q = k => hash(i * 6.7 + k), px = (q(1) * W + t * (10 + 20 * q(2)) + 16 * Math.sin(t * 1.3 + i)) % W, py = (q(3) * 1300 + t * (14 + 26 * q(4))) % 1300; hm3Fluff(ctx, px, py, 1, 1, 1, 100 + i); } ctx.restore();
    ctx.restore();
}

function homeInit() {
    hmRoom(); hmRoomDark(); hmTable(); hmNear1(); hm2Back(); hm2Table(); hm2Candle(); hm3Back(); hm3Bench(); hm3Stove();
    sh(HM1.t0, HM1.t1, (ctx, t) => hmShot1(ctx, t), { grade: ['rgba(255,170,80,0.18)', 'rgba(150,70,40,0.08)', 'rgba(24,12,44,0.30)'], vig: 0.66 });
    sh(HM3.t0, HM3.t1, (ctx, t) => hmShot3(ctx, t), { grade: ['rgba(255,168,80,0.17)', 'rgba(110,70,80,0.08)', 'rgba(14,16,52,0.32)'], vig: 0.68 });
    sh(HM2.t0, HM2.t1, (ctx, t) => hmShot2(ctx, t), { grade: ['rgba(255,176,84,0.18)', 'rgba(150,66,40,0.08)', 'rgba(22,10,44,0.30)'], vig: 0.70 });
}
