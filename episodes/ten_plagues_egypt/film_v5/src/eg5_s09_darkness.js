// ============================================================================
// THE TEN PLAGUES OF EGYPT · V5 · PLAGUE IX DARKNESS (48.358-53.731)
// Exodus 10:21-23: "darkness over the land of Egypt, even darkness which may be felt … they saw not one another,
// neither rose any from his place for three days: but all the children of Israel had light in their dwellings."
//
//   D1 48.358 → 50.149  WIDE, a street of the capital at golden hour, closed by a temple pylon with the sun above its
//                       gate. A billowing mass of darkness pours down from the sky in surges (clap 48.806 swallows the
//                       sun, doum 49.254 the far street, clap 49.702 the people, 49.94 the camera); it falls down the
//                       frame, so in perspective it swallows the city street by street. A mother pulls her son into her
//                       side; an old man lowers the hand that shaded his eyes; a porter stops and looks back; a man at his
//                       door strikes a lamp alight (tabl 49.478) and lamps answer in the doorways (clap 49.702).
//   D2 50.149 → 51.045  CLOSE, inside: Meryt, Sahu and Kha (the family of the opening) kneel round one small lamp. The
//                       dark beyond its reach is thick; they stare past each other; mother and son grope for each other's
//                       hands, which meet over the flame on the clap (50.597).
//   D3 51.045 → 52.836  GOSHEN: the Hebrew village in clear warm light; beyond the canal Egypt is a black wall from the
//                       earth to the top of the sky, a few lamps pricking it. Ezra points (clap 51.492), Eli draws him back
//                       (tabl 51.940), Adah holds Noa in the doorway (clap 52.388). The camera pushes in on the family.
//   D4 52.836 → 53.731  CLOSE-UP: Pharaoh in the dark throne room, his hands cupped round a guttering lamp; the flame
//                       stutters on the tek roll (53.284 →) and shrinks to a bead on the boom that opens plague X.
// Restraint: no dancing, no shake; fear is acting (eyes, hands, breath). Light is always motivated: the sun, then lamps.
// ============================================================================
'use strict';
const DK = { T0: 48.3582, T1: 50.1493, T2: 51.0448, T3: 52.8358, T4: 53.7313 };
DK.ev = (name, a, b) => ((BM.events && BM.events[name]) || []).map(e => (typeof e === 'number' ? e : e.t)).filter(v => v >= a && v < b);
DK.CLAP = DK.ev('clap', 48.3, 53.8);      // 48.806 49.702 50.597 51.492 52.388 53.284
DK.TEK = DK.ev('tek', 53.25, 53.73);
DK.hit = (list, t, tau = 0.12, lead = 0.012) => { let v = 0; for (const e of list) { const u = t - (e - lead); if (u >= 0 && u < tau * 6) v = Math.max(v, Math.exp(-u / tau)); } return v; };
DK.rel = (X, Y, S) => p => [(p[0] - X) / S, (p[1] - Y) / S];      // screen point → figure space of a figure at X, Y, S
DK.at = (X, Y, S, p) => [X + S * p[0], Y + S * p[1]];             // figure point → screen
DK.sk = (P, poseFn, t) => HU.skel(P, HU.pose(poseFn(t)), t);      // skeleton of a raw pose (for contacts between people)

// ---------------------------------------------------------------- shared: the darkness as a multiply mask
// A quarter-resolution mask, white where light is untouched, deep indigo where the darkness lies, with warm holes where
// lamps burn. Multiplied over the finished frame, it darkens people and world alike (one light for all).
DK.MW = 270; DK.MH = 480;
DK.maskBegin = function (ctx, base) {
    const c = pooled('DK_mask', DK.MW, DK.MH), x = c.getContext('2d'), m = ctx.getTransform();
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.globalAlpha = 1;
    x.fillStyle = base || '#ffffff'; x.fillRect(0, 0, DK.MW, DK.MH);
    x.setTransform(m.a / 4, m.b / 4, m.c / 4, m.d / 4, m.e / 4, m.f / 4);
    return [c, x];
};
DK.maskApply = function (ctx, c, a = 1) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = a; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(c, 0, 0, DK.MW, DK.MH, 0, 0, W, H); ctx.restore();
};
// a warm pool of lamplight punched into the mask (r: reach; k: 0..1 strength); a broad plateau, a long soft tail
DK.hole = function (x, p, r, k, c = [255, 214, 160], sy = 1) {
    if (k <= 0.005 || r < 2) return;
    x.save(); x.globalCompositeOperation = 'lighter'; x.translate(p[0], p[1]); x.scale(1, sy);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, r), C = (m, a) => `rgba(${Math.round(c[0] * m)},${Math.round(c[1] * m)},${Math.round(c[2] * m)},${a * k})`;
    g.addColorStop(0, C(1, 1)); g.addColorStop(0.22, C(1, 0.88)); g.addColorStop(0.45, C(0.96, 0.55)); g.addColorStop(0.7, C(0.9, 0.22)); g.addColorStop(1, C(0.8, 0));
    x.fillStyle = g; x.fillRect(-r, -r, 2 * r, 2 * r); x.restore();
};
// "darkness which may be felt": a slow, thick, granular haze (cached noise), drifting
DK.smokeTex = function () {     // soft overlapping puffs (no grid), tileable in x and y
    return W4.cache('DK_smoke', 1024, 512, (x, w, h) => {
        const r = rngFrom(913);
        for (let i = 0; i < 700; i++) {
            const cx = r() * w, cy = r() * h, rad = 14 + Math.pow(r(), 2) * 110, a = 0.04 + 0.14 * r();
            for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
                const px = cx + ox, py = cy + oy; if (px < -rad || px > w + rad || py < -rad || py > h + rad) continue;
                x.fillStyle = rg(x, px, py, 0, rad, [[0, `rgba(255,255,255,${a})`], [0.6, `rgba(255,255,255,${a * 0.5})`], [1, 'rgba(255,255,255,0)']]); x.fillRect(px - rad, py - rad, 2 * rad, 2 * rad);
            }
        }
    });
};
// draw into a half-resolution layer (same camera), composited back softened: smoke reads as volume
DK.soft = function (ctx, key, fn, blur = 1.6) {
    const c = pooled(key, 540, 960), x = c.getContext('2d'), m = ctx.getTransform();
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 540, 960); x.setTransform(m.a / 2, m.b / 2, m.c / 2, m.d / 2, m.e / 2, m.f / 2);
    fn(x);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (blur) ctx.filter = `blur(${blur}px)`; ctx.drawImage(c, 0, 0, 540, 960, 0, 0, W, H); ctx.restore();
};
DK.tint = function (key, col0) {      // the smoke texture in one colour (cached)
    return W4.cache('DK_smk_' + key, 1024, 512, (x) => { x.drawImage(DK.smokeTex(), 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col0; x.fillRect(0, 0, 1024, 512); });
};
DK.haze = function (ctx, t, a, o = {}) {   // dark drifting haze over the whole frame (screen space)
    if (a <= 0.005) return;
    const tex = DK.tint(o.key || 'dark', o.c || 'rgb(10,10,22)'), sc = o.sc || 2.2, w = 1024 * sc, h = 512 * sc, vx = o.vx ?? 26, vy = o.vy ?? -10;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.globalCompositeOperation = o.mode || 'source-over';
    const ox = (((t * vx + (o.ox || 0)) % w) + w) % w, oy = (((t * vy) % h) + h) % h;
    for (let yy = -oy; yy < H; yy += h) for (let xx = -ox; xx < W; xx += w) ctx.drawImage(tex, xx, yy, w, h);
    ctx.restore();
};
DK.motes = function (ctx, t, p, r, n, seed, a = 0.6) {   // dust caught in a lamp's light
    if (a <= 0.01) return;
    const rr = rngFrom(seed); ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < n; i++) {
        const ang = rr() * TAU, d = Math.sqrt(rr()) * r, sp = 6 + rr() * 16, ph = rr() * 40, sz = 0.8 + rr() * 1.8, kk = 0.4 + 0.6 * rr();
        const x = p[0] + Math.cos(ang) * d + Math.sin(t * 0.6 + ph) * 10, y = p[1] + Math.sin(ang) * d * 0.8 - ((t * sp + ph * 9) % 80) + 40;
        const k = (1 - d / r) * kk; ctx.fillStyle = `rgba(255,214,160,${a * k})`; ctx.beginPath(); ctx.arc(x, y, sz, 0, TAU); ctx.fill();
    }
    ctx.restore();
};
// a LIVE person whose body is painted at a reduced resolution f (the rig's material passes cost ∝ device area) and whose
// head is painted at full resolution on top, so faces stay crisp. Same pose, same LIVE layer as HU.drawLive. Hands over
// the face would be hidden by the head: such figures use f = 1 (the plain HU.drawLive).
DK.fig = function (ctx, X, Y, S, P, poseFn, LT, t, o = {}) {
    const f = o.fq ?? 0.62;
    if (f >= 1) return HU.drawLive(ctx, X, Y, S, P, poseFn, LT.Lt, t, Object.assign({ L: LT.L }, o));
    const lv = Object.assign({ seed: (P.seed || 1) * 0.13, P }, o.live || {});
    const { pose, cloth } = LIVE.pose(typeof poseFn === 'function' ? poseFn : () => poseFn, t, lv);
    const m = ctx.getTransform(), dv = (u, v) => { const px = X + S * u, py = Y + S * v; return [m.a * px + m.c * py + m.e, m.b * px + m.d * py + m.f]; };
    const cs = [dv(-560, -1000), dv(560, -1000), dv(-560, 140), dv(560, 140)];
    const x0 = Math.max(0, Math.floor(Math.min(...cs.map(p => p[0])) * f)), y0 = Math.max(0, Math.floor(Math.min(...cs.map(p => p[1])) * f));
    const LW = Math.ceil(W * f), LH = Math.ceil(H * f), x1 = Math.min(LW, Math.ceil(Math.max(...cs.map(p => p[0])) * f)), y1 = Math.min(LH, Math.ceil(Math.max(...cs.map(p => p[1])) * f));
    if (x1 <= x0 || y1 <= y0) return null;
    const c = pooled('DK_fig', LW, LH), x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(x0, y0, x1 - x0, y1 - y0); x.setTransform(m.a * f, m.b * f, m.c * f, m.d * f, m.e * f, m.f * f);
    const R = HU.draw(x, X, Y, S, P, pose, LT.Lt, t, Object.assign({}, o, { L: LT.L, noHead: true, wind: (o.wind || 0) + cloth * (o.clothK ?? 1) }));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(c, x0, y0, x1 - x0, y1 - y0, x0 / f, y0 / f, (x1 - x0) / f, (y1 - y0) / f); ctx.restore();
    const K = R.K, ex = Object.assign({}, (HU.pose(pose).head || {}).ex || {}); ex.roll = (ex.roll || 0) + K.neckAng * 0.6;
    ctx.save(); ctx.translate(X, Y); ctx.scale(S, S); ttFace(ctx, K.face.eye[0], K.face.eye[1], K.face.hk, P, ex, LT.Lt, t, Object.assign({ bust: false }, o.face || {})); ctx.restore();
    return R;
};
// a layer drawn on twos: a pure function of its key (the quantised time), so any render order gives the same frame
DK.twos = function (slot, key, fn) {
    const M = DK.memo || (DK.memo = {}), m = M[slot]; if (m && m.key === key) return m.c;
    const c = pooled('DK_tw' + slot, W, H), x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, W, H);
    x.save(); fn(x); x.restore(); M[slot] = { key, c }; return c;
};
// soft puffs of smoke (no hard outline): [[x, y, r]]
DK.puffs = function (x, list, body) {
    const c = hex2rgb(body);
    for (const [px, py, r] of list) { x.fillStyle = rg(x, px, py, 0, r, [[0, rgba(c, 1)], [0.55, rgba(c, 0.92)], [1, rgba(c, 0)]]); x.fillRect(px - r, py - r, 2 * r, 2 * r); }
};
// light grazing the smoke: strokes along the lit edge, painted only onto the smoke already there (source-atop)
DK.rimLight = function (x, pts, layers) {
    x.save(); x.globalCompositeOperation = 'source-atop'; x.lineCap = 'round'; x.lineJoin = 'round';
    for (const [c, a, w, b] of layers) { x.filter = `blur(${b}px)`; x.strokeStyle = col(c, a); x.lineWidth = w; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); }
    x.restore();
};
// a small clay oil lamp (a saucer with a pinched spout); returns the wick point
DK.clayLamp = function (ctx, x, y, s, Lw, dir = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    const body = P4.path([[-34, -6], [-30, -16], [-10, -22], [14, -22], [34, -20], [52, -24], [58, -20], [44, -10], [30, 0], [-26, 2]], true, 0.4);
    P4.paint(ctx, [-60, -40, 70, 12], [body], '#9a5a34', W4.look(Lw, { tex: 'plaster', texA: 0.45, core: 0.7, coreBlur: 8, hi: 0.5, hiBlur: 4, inkW: 1.1 }), a => {
        a.fillStyle = '#2a1408'; a.beginPath(); a.ellipse(-2, -19, 20, 4.5, 0, 0, TAU); a.fill(); a.fillStyle = 'rgba(200,150,60,0.6)'; a.beginPath(); a.ellipse(-2, -18, 14, 2.4, 0, 0, TAU); a.fill();
    });
    ctx.restore();
    return [x + 52 * s * dir, y - 24 * s];
};
// a lit doorway: the warm opening glows (after the mask), a little spill on the step
DK.doorGlow = function (ctx, x0, y0, w, h, k, t, seed) {
    if (k <= 0.01) return;
    const f = k * (0.88 + 0.12 * noise1(t * 7 + seed));
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = lg(ctx, 0, y0 - h, 0, y0, [[0, `rgba(255,150,70,${0.55 * f})`], [0.6, `rgba(255,190,110,${0.8 * f})`], [1, `rgba(255,210,140,${0.9 * f})`]]); ctx.fillRect(x0, y0 - h, w, h);
    P4.light(ctx, x0 + w / 2, y0 - h * 0.45, Math.max(w, h) * 1.1, '#ff9a50', 0.3 * f, 'screen');
    ctx.fillStyle = rg(ctx, x0 + w / 2, y0 + 4, 4, w * 1.4, [[0, `rgba(255,180,110,${0.45 * f})`], [1, 'rgba(255,180,110,0)']]); ctx.beginPath(); ctx.ellipse(x0 + w / 2, y0 + 6, w * 1.4, w * 0.35, 0, 0, TAU); ctx.fill();
    ctx.restore();
};

// ================================================================ D1 · the street swallowed
DK.LT1 = QT.lit(-0.3, '#ffd49a', '#4a3048', '#ffe4b0', { rimK: 0.95, rimA: 0.7 });
DK.HZ1 = 1000;                       // the horizon / street end (world y)
DK.SUN1 = [556, 690, 56];
DK.sky1 = function () {
    return W4.cache('DK_sky1', W, 1300, (x) => {
        x.translate(0, 250);           // world y -250 .. 1050
        x.fillStyle = lg(x, 0, -250, 0, 1040, [[0, '#a85a3a'], [0.3, '#d8884e'], [0.62, '#f2b266'], [0.86, '#ffd896'], [1, '#ffe8b8']]); x.fillRect(0, -250, W, 1300);
        const [sx, sy] = DK.SUN1; x.fillStyle = rg(x, sx, sy, 10, 760, [[0, 'rgba(255,246,214,0.9)'], [0.2, 'rgba(255,214,140,0.45)'], [0.6, 'rgba(255,170,90,0.14)'], [1, 'rgba(255,150,80,0)']]); x.fillRect(0, -250, W, 1300);
        // long stratus bars lit from below: violet bodies, gold edges
        const r = rngFrom(707);
        for (let i = 0; i < 10; i++) {
            const cy = 90 + i * 72 + r() * 40, cx = r() * W, len = 300 + r() * 520, th = 9 + r() * 15;
            x.save(); x.filter = 'blur(3px)'; x.fillStyle = `rgba(150,84,96,${0.3 + 0.2 * r()})`; x.beginPath(); x.ellipse(cx, cy, len / 2, th, 0, 0, TAU); x.fill();
            x.fillStyle = `rgba(255,214,150,${0.45 + 0.3 * r()})`; x.beginPath(); x.ellipse(cx + 10, cy + th * 0.55, len / 2 * 0.9, th * 0.35, 0, 0, TAU); x.fill(); x.restore();
        }
        P4.texFill(x, null, 'wash', 0.22, 'soft-light', 2.4, 0, 0);
        // the far city on the horizon: flat roofs, an obelisk pair, palms, in haze
        x.fillStyle = '#c8907a';
        for (let i = 0; i < 22; i++) { const bx = -20 + i * 52 + (i * 37 % 23), bh = 16 + (i * 53 % 40); x.fillRect(bx, DK.HZ1 - bh - 4, 44 + (i % 3) * 10, bh + 8); }
        for (const ox of [366, 748]) { x.beginPath(); x.moveTo(ox - 9, DK.HZ1 - 4); x.lineTo(ox - 6, DK.HZ1 - 150); x.lineTo(ox, DK.HZ1 - 164); x.lineTo(ox + 6, DK.HZ1 - 150); x.lineTo(ox + 9, DK.HZ1 - 4); x.fill(); }
        x.globalAlpha = 0.8; for (let i = 0; i < 7; i++) W4.palm(x, 40 + i * 170 + (i * 41 % 50), DK.HZ1 + 2, 0.16 + (i % 3) * 0.03, 300 + i, 0, { L: DK.LT1.Lw, noDates: true, frond: '#a07a6a', trunk: '#b08a7a' }); x.globalAlpha = 1;
        x.fillStyle = lg(x, 0, DK.HZ1 - 120, 0, DK.HZ1 + 10, [[0, 'rgba(255,220,170,0)'], [1, 'rgba(255,226,180,0.55)']]); x.fillRect(0, DK.HZ1 - 120, W, 130);
    });
};
// the street: two rows of houses stepping back to a pylon that closes the view, the sun above its gate
DK.HOUSES1 = [   // [x, base y, scale, w, h, side, seed, opts]   (left row side +, right row side -)
    [300, 1010, 0.34, 330, 280, 70, 11, { roof: [['jar', 0.3], ['sheaf', 0.7]] }],
    [170, 1038, 0.5, 330, 300, 60, 12, { frieze: true, roof: [['malqaf', 0.6]] }],
    [-30, 1094, 0.72, 330, 320, 52, 13, { awning: { c: '#e8dcc0', stripe: 'rgba(168,58,38,0.8)' }, roof: [['rug', 0.3]] }],
    [-200, 1214, 1.0, 380, 390, 46, 14, { door: true, dx: 296, dw: 72, dh: 150, frieze: true, roof: [['jar', 0.2], ['basket', 0.5]] }],
    [652, 1008, 0.34, 330, 300, -70, 21, { roof: [['sheaf', 0.4]] }],
    [745, 1036, 0.5, 340, 270, -60, 22, { roof: [['jar', 0.6], ['rug', 0.2]] }],
    [840, 1090, 0.72, 320, 350, -50, 23, { frieze: true, roof: [['malqaf', 0.4]] }],
    [900, 1210, 1.0, 360, 400, -46, 24, { door: true, dx: 44, dw: 70, dh: 146, roof: [['sheaf', 0.4]] }],
];
// lamps that answer in the dark: [world x, y, w, h, time] doorways and windows
DK.DOORS1 = [[96, 1214, 72, 150, 49.66], [944, 1210, 70, 146, 49.70]];
DK.WINS1 = [[217, 1018, 52, 49.80], [190, 1092, 44, 49.88], [868, 1040, 50, 49.84], [905, 1102, 60, 49.92], [376, 1000, 26, 49.95], [700, 998, 28, 50.0]];
DK.city1 = function () {
    const Lw = DK.LT1.Lw;
    return W4.cache('DK_city1', W, 1300, (x) => {
        x.translate(0, -700);          // world y 700 .. 2000
        W4.pylon(x, 540, DK.HZ1 + 4, 0.6, W4.light([0.2, 1], 'rgba(255,220,160,0.25)', 'rgba(70,40,60,0.55)', { rim: 'rgba(255,226,170,0.9)', rimA: 0.8 }), {});
        // the street: warm sand, a paler beaten path down the middle, ruts and footprints converging on the gate
        x.save(); x.beginPath(); x.rect(0, DK.HZ1 - 2, W, 1000); x.clip();
        W4.ground(x, 0, DK.HZ1 - 2, W, 2000, '#e2bc88', '#a87a52', 91, { pebbles: 220, prints: 60 });
        x.fillStyle = 'rgba(255,232,190,0.28)'; x.beginPath(); x.moveTo(510, DK.HZ1); x.lineTo(570, DK.HZ1); x.lineTo(900, 2000); x.lineTo(180, 2000); x.fill();
        x.strokeStyle = 'rgba(110,70,44,0.25)'; x.lineWidth = 3; for (const k of [-0.42, -0.2, 0.18, 0.4]) { x.beginPath(); x.moveTo(540 + k * 40, DK.HZ1); x.lineTo(540 + k * 1300, 2000); x.stroke(); }
        // the long shadows of the houses thrown toward us by the low sun
        x.fillStyle = 'rgba(90,50,60,0.28)';
        x.beginPath(); x.moveTo(0, 1100); x.lineTo(360, 1012); x.lineTo(420, 1040); x.lineTo(150, 1260); x.lineTo(0, 1330); x.fill();
        x.beginPath(); x.moveTo(W, 1100); x.lineTo(700, 1010); x.lineTo(650, 1040); x.lineTo(930, 1250); x.lineTo(W, 1320); x.fill();
        x.restore();
        for (const [px, py, s, sd] of [[120, 1060, 0.62, 61], [452, 1006, 0.3, 62], [636, 1004, 0.33, 63], [980, 1070, 0.7, 64]]) W4.palm(x, px, py, s, sd, 0, { L: Lw, lean: px < 540 ? -0.15 : 0.15 });
        for (const [hx, hy, k, w, h, sd, seed, o] of DK.HOUSES1) { x.save(); x.translate(hx, hy); x.scale(k, k); W4.house(x, 0, 0, w, h, seed, Lw, Object.assign({ side: sd }, o)); x.restore(); }
        // the foreground: water jars by the left wall, a basket on the right
        W4.jar(x, 60, 1700, 1.3, Lw, { c: '#b0683c' }); W4.jar(x, 140, 1730, 1.1, Lw, { c: '#c48a58' }); W4.basket(x, 1010, 1760, 1.2, Lw, 7);
        P4.contact(x, 100, 1730, 130, 20, 0.5); P4.contact(x, 1010, 1762, 90, 14, 0.45);
    });
};
// the darkness front: falls down the frame in surges; edge height (world y) at x
DK.front1 = function (t) {
    let y = 20 + (t - DK.T0) * 80;
    for (const [te, add, d] of [[48.806, 560, 0.34], [49.254, 380, 0.3], [49.702, 470, 0.3], [49.94, 1000, 0.4]]) y += add * easeOut(clamp((t - te + 0.03) / d), 2.4);
    return y;
};
DK.edge1 = (x, t, y) => y + 60 * fbm(x * 0.0045 + t * 0.32, 11) + 26 * Math.sin(x * 0.012 - t * 1.6);
DK.puffs1 = function (t, fy) {    // puffs hanging along the front, drifting and rolling
    const out = [];
    for (let i = 0; i < 72; i++) {
        const h = hash(i * 5.1 + 3), h2 = hash(i * 2.7 + 9), px = ((i * 17.3 + (t - DK.T0) * (16 + 34 * h)) % 1240) - 80, r = 18 + 66 * h * h;
        out.push([px, DK.edge1(px, t, fy) - 26 - h2 * 76 + 8 * Math.sin(t * 1.4 + i), r]);
    }
    return out;
};
DK.P1 = {
    mother: C5.citizen(52, { female: true, over: { hair: 'veil', veilCol: '#ddd0b2', linen: '#e8dcc0', sash: '#a8322a', collar: true, collarRows: 2, collarCols: [EG_CARN, EG_GOLD] } }),
    son: C5.citizen(57, { child: true, female: false, over: { hair: 'lock', linen: '#f0e8d6' } }),
    elder: C5.citizen(63, { elder: true, female: false, over: { hair: 'shaved', linen: '#e6dcc8' } }),
    porter: C5.citizen(71, { female: false, child: false, elder: false, over: { hair: 'headcloth', hoodCol: '#e6dcc8', hoodStripe: null, cord: null, skin: EG_SKIN.umber } }),
    lampman: C5.citizen(83, { female: false, child: false, elder: false, over: { hair: 'crop', skin: EG_SKIN.bronze } }),
};
DK.runFar = function (ctx, t) {   // three small figures hurrying for their doors at the far end
    for (const [x0, y0, s, ph, vx, seed] of [[470, 1062, 0.2, 0.1, -60, 91], [604, 1060, 0.19, 0.27, 50, 92], [580, 1084, 0.22, 0.05, -40, 93]]) {
        const u = t - DK.T0, x = x0 + vx * u, P = C5.citizen(seed);
        P4.contact(ctx, x, y0, 34 * s * 3, 6, 0.4);
        HU.draw(ctx, x, y0, s, P, QT.runPose(t, ph, { fd: vx < 0 ? -1 : 1, yaw: vx < 0 ? -0.3 : 0.3 }), DK.LT1.Lt, t, { L: DK.LT1.L });
    }
};
DK.LAMP1 = [230, 1150];              // where the lamp man holds his lamp (world)
// D1's people, drawn into a layer in world space (the crane moves under them every frame); t is the quantised time
DK.d1figs = function (ctx, t, lt, lamp) {
    const LT = DK.LT1, c1 = DK.CLAP[0], c2 = DK.CLAP[1], P = DK.P1;
    // the porter, centre-left, walking toward us; on the clap he stops dead and looks back over his shoulder
    { const X = 410 - 26 * smooth(clamp(lt / 0.5)), Y = 1300, S = 0.5;
      P4.contact(ctx, X, Y, 70, 10, 0.45);
      DK.fig(ctx, X, Y, S, P.porter, tt => { const s2 = smooth(clamp((tt - c1 + 0.05) / 0.25)), w2 = (1 - s2) * Math.sin((tt - DK.T0) * Math.PI / 0.45);
        return { fd: -1, yaw: lerp(-0.2, 0.45, s2), lean: 0.08 - 0.1 * s2, legL: { f: [-48 + 60 * w2, 0] }, legR: { f: [48 - 60 * w2, 0] },
          armL: { w: [-90 - 30 * w2, -390], hand: 'relax' }, armR: { w: K => P4.add(K.S.shR, [40, -60]), hand: 'grip' },
          head: { ex: { yaw: lerp(-0.25, 0.6, s2), pitch: lerp(0.05, -0.25, s2), wide: 0.7 * s2, browUp: s2, browIn: 0.6 * s2, jaw: 0.25 * s2 } } }; }, LT, t,
        { fq: 0.7, props: (c, K, arms, st2) => { if (st2 !== 'back') return; const A = arms.R; W4.jar(c, A.Wr[0] - 10, A.Wr[1] + 10, 1.5, LT.Lw, { c: '#b8683c' }); } }); }
    // the old man, centre: shading his eyes at the sky; on the clap his hand sinks and his mouth falls open
    { const X = 590, Y = 1230, S = 0.44;
      P4.contact(ctx, X, Y, 64, 9, 0.45);
      HU.drawLive(ctx, X, Y, S, P.elder, tt => { const k = smooth(clamp((tt - c1) / 0.4)), k2 = smooth(clamp((tt - c2 + 0.1) / 0.3));
        return { fd: -1, yaw: -0.4, lean: -0.06 + 0.1 * k2, armL: { w: [-110, -380], hand: 'relax' },
          armR: { w: K => k < 0.5 ? P4.add(K.face.brow, [-26, -8]) : P4.add(K.S.shR, [-30 - 60 * (1 - k2), 220 - 60 * (1 - k)]), hand: k < 0.5 ? 'open' : 'relax', front: true, ha: -0.3 },
          head: { ex: { yaw: -0.45, pitch: -0.32 + 0.2 * k2, browUp: 0.4 + 0.6 * k, browIn: 0.5 + 0.4 * k, wide: 0.6 * k, jaw: 0.35 * k, squint: 0.5 * (1 - k) } } }; }, LT.Lt, t, { L: LT.L }); }
    // the lamp man at his door (left): fumbling with flint and wick, his face over it; the lamp catches on the tabl (49.478)
    // and he lifts it, cupping it, staring up into the dark
    { const X = 262, Y = 1320, S = 0.6, F = DK.rel(X, Y, S);
      P4.contact(ctx, X, Y, 84, 12, 0.5);
      DK.fig(ctx, X, Y, S, P.lampman, tt => { const u2 = smooth(clamp((tt - 49.52) / 0.4)), go = tt > 48.9 ? 1 : 0, strike = go * Math.sin((tt - 48.9) * 30) * (1 - smooth(clamp((tt - 49.46) / 0.05))), lp = [DK.LAMP1[0], DK.LAMP1[1] - 60 * u2];
        return { fd: -1, yaw: -0.3, lean: 0.16 * (1 - u2), bend: 0.12 * (1 - u2), legL: { f: [-60, 0] }, legR: { f: [40, 0] },
          armL: { w: F(P4.add(lp, [-6, 14])), hand: 'cup', front: true, ha: 0.3, bend: -1 },
          armR: { w: F(P4.add(lp, [30 + 8 * strike, -18 + 12 * strike])), hand: u2 > 0.4 ? 'cup' : 'grip', front: true, ha: -0.6 },
          head: { ex: { yaw: lerp(-0.15, -0.45, u2), pitch: lerp(0.3, -0.2, u2), browIn: 0.8, browUp: 0.3 + 0.6 * u2, wide: 0.3 + 0.5 * u2, jaw: 0.1 + 0.25 * u2, lookY: lerp(0.6, -0.4, u2) } } }; },
        LT, t, { fq: 0.7 });
      DK.clayLamp(ctx, lamp[0] - 6, lamp[1] + 14, 0.62, LT.Lw, 1); }
    // the mother and her son (right): she stares up; on the clap she pulls him into her side; on the next her hand goes
    // to her mouth; he clings to her
    { const XM = 800, XS = 690, Y = 1520, S = 0.78;
      P4.contact(ctx, XM, Y, 110, 15, 0.5); P4.contact(ctx, XS, Y, 84, 12, 0.5);
      const pull = tt => smooth(clamp((tt - c1 - 0.05) / 0.35));
      const sonPose = tt => { const k = pull(tt), k2 = smooth(clamp((tt - c2) / 0.3));
        return { x: 36 * k, fd: 1, yaw: lerp(-0.2, 0.3, k), lean: 0.05 + 0.1 * k, legL: { f: [-40 + 30 * k, 0] }, legR: { f: [50 + 30 * k, 0] },
          armL: { w: [lerp(-100, 120, k), lerp(-300, -380, k)], hand: k > 0.5 ? 'grip' : 'relax', front: true }, armR: { w: [lerp(100, 140, k), lerp(-320, -420, k)], hand: k > 0.5 ? 'grip' : 'relax', bend: 1 },
          head: { ex: { yaw: lerp(-0.5, 0.2, k), pitch: lerp(-0.3, 0.05, k) - 0.1 * k2, browUp: 0.3 + 0.7 * k, browIn: 0.4 + 0.6 * k, wide: 0.3 + 0.6 * k2, jaw: 0.2 * k } } }; };
      DK.fig(ctx, XS, Y, S, P.son, sonPose, LT, t, { fq: 0.7 });
      const sK = DK.sk(P.son, sonPose, t - 0.05), sonSh = DK.at(XS, Y, S, sK.S.shR), F = DK.rel(XM, Y, S);
      DK.fig(ctx, XM, Y, S, P.mother, tt => { const k = pull(tt), k2 = smooth(clamp((tt - c2) / 0.35));
        return { fd: -1, yaw: lerp(-0.3, -0.45, k), lean: -0.04 + 0.12 * k, twist: 0.2 * k,
          armL: { w: k < 0.05 ? [-90, -390] : F(P4.add(sonSh, [lerp(30, 4, k), 34])), hand: k > 0.4 ? 'open' : 'relax', front: true, ha: 0.5, bend: -1 },
          armR: { w: [lerp(90, 0, k2), lerp(-380, -590, k2)], hand: k2 > 0.5 ? 'fist' : 'relax', front: true, ha: -0.4 },
          head: { ex: { yaw: lerp(-0.4, -0.15, k), pitch: lerp(-0.35, -0.1, k) + 0.12 * k2, browUp: 0.4 + 0.6 * k, browIn: 0.3 + 0.7 * k, wide: 0.3 + 0.7 * k2, jaw: 0.1 + 0.3 * k - 0.2 * k2, lookY: lerp(-0.7, 0, k), lookX: lerp(-0.2, 0.5, k2) } } }; }, LT, t, { fq: 0.7 }); }
};
DK.shotD1 = function (ctx, t, lt) {
    const LT = DK.LT1, fy = DK.front1(t), c1 = DK.CLAP[0], c2 = DK.CLAP[1];   // 48.806, 49.702
    const cam = 130 * (1 - smoother(clamp(lt / 1.75)));          // the crane comes down with the dark
    ctx.save(); ctx.translate(0, cam);
    ctx.drawImage(DK.sky1(), 0, -250);
    // the sun: reddening and dimming as the mass reaches it; gone on the clap
    { const [sx, sy, sr] = DK.SUN1, dim = 1 - smooth(clamp((t - 48.6) / 0.3));
      glow(ctx, sx, sy, 300, '#ffd090', 0.35 * dim, 'screen');
      ctx.fillStyle = `rgba(255,${Math.round(lerp(130, 246, dim))},${Math.round(lerp(80, 214, dim))},${0.5 + 0.5 * dim})`; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill(); }
    // the mass of darkness in the sky: a dark body, textured, soft puffs along its advancing front, lit from below by the sun
    const sunK = clamp((DK.HZ1 + 160 - fy) / 420);
    DK.soft(ctx, 'DK_lay1', x => {
      x.save(); x.beginPath(); x.moveTo(-50, -400); for (let xx = -50; xx <= W + 50; xx += 20) x.lineTo(xx, DK.edge1(xx, t, fy) - 40); x.lineTo(W + 50, -400); x.closePath();
      x.fillStyle = lg(x, 0, fy - 800, 0, fy, [[0, '#0c0a14'], [0.75, '#181220'], [1, '#1c1422']]); x.fill(); x.restore();
      DK.puffs(x, DK.puffs1(t, fy), '#1c1422');
      x.save(); x.globalCompositeOperation = 'source-atop';
      const tex = DK.tint('violet', 'rgb(84,58,86)'), drift = (t - DK.T0) * 30;
      for (let k = 0; k < 2; k++) { const sc = 1.3 + k * 0.7, w = 1024 * sc; x.globalAlpha = 0.55 - k * 0.2; for (let xx = -(((drift * (1 + k)) % w) + w) % w; xx < W; xx += w) x.drawImage(tex, xx, fy - 512 * sc * 0.9 + k * 80, w, 512 * sc); }
      x.restore();
      const pts = []; for (let xx = -60; xx <= W + 60; xx += 30) pts.push([xx, DK.edge1(xx, t, fy) + 8]);
      const kk = 0.25 + 0.75 * sunK;
      DK.rimLight(x, pts, [['#ff7a3a', 0.7 * kk, 90, 12], ['#ffb070', 0.6 * kk, 34, 5], ['#ffe0b0', 0.45 * kk, 10, 2]]);
    }, 1.2);
    ctx.drawImage(DK.city1(), 0, 700);
    DK.runFar(ctx, t);
    // the people on twos: a pure function of the quantised time Tq (any render order gives the same frame)
    const Tq = Math.floor(t * 30 + 1e-6) / 30, ltq = lt - (t - Tq);
    const lit = smooth(clamp((t - 49.478 + 0.01) / 0.06)), up = smooth(clamp((Tq - 49.52) / 0.4)), lamp = [DK.LAMP1[0], DK.LAMP1[1] - 60 * up];
    ctx.drawImage(DK.twos('d1', Math.round(Tq * 30), x => DK.d1figs(x, Tq, ltq, lamp)), 0, 0);
    const wick = [lamp[0] + 26, lamp[1] - 1];
    // ---- the dark: everything above the front (a little behind its lit underside), then the lamps punch light back
    const [mc, mx] = DK.maskBegin(ctx);
    const base = '#2c2f54';
    mx.save(); mx.filter = 'blur(7px)'; mx.fillStyle = base; mx.beginPath(); mx.moveTo(-60, -700);
    for (let xx = -60; xx <= W + 60; xx += 20) mx.lineTo(xx, DK.edge1(xx, t, fy) - 70);
    mx.lineTo(W + 60, -700); mx.closePath(); mx.fill(); mx.restore();
    // the horizon keeps a faint violet glow (roofs and heads stand against it)
    if (fy > DK.HZ1 - 250) { const k = clamp((fy - DK.HZ1 + 250) / 400); mx.save(); mx.globalCompositeOperation = 'lighter'; mx.fillStyle = lg(mx, 0, DK.HZ1 - 420, 0, DK.HZ1 + 80, [[0, 'rgba(0,0,0,0)'], [0.75, `rgba(46,36,70,${k})`], [1, 'rgba(0,0,0,0)']]); mx.fillRect(-60, DK.HZ1 - 420, W + 120, 500); mx.restore(); }
    const fl = 0.88 + 0.12 * noise1(t * 9 + 2);
    DK.hole(mx, [wick[0], wick[1] - 20], 330 * fl, lit);
    const doorK = DK.DOORS1.map(d => smooth(clamp((t - d[4]) / 0.12)));
    DK.DOORS1.forEach((d, i) => DK.hole(mx, [d[0] + d[2] / 2, d[1] - d[3] * 0.4], 300, doorK[i] * 0.9, [255, 196, 130], 1.1));
    DK.WINS1.forEach(w => DK.hole(mx, [w[0], w[1]], w[2] * 1.6, smooth(clamp((t - w[3]) / 0.12)) * 0.8, [255, 190, 120], 0.8));
    DK.maskApply(ctx, mc);
    // the live light on top: doorways and windows glowing, the flame, its bloom, warm motes
    DK.DOORS1.forEach((d, i) => DK.doorGlow(ctx, d[0] + 8, d[1], d[2] - 16, d[3] - 10, doorK[i], t, i + 3));
    DK.WINS1.forEach((w, i) => { const k = smooth(clamp((t - w[3]) / 0.12)); if (k > 0.01) P4.light(ctx, w[0], w[1], w[2] * 0.9, '#ffb060', 0.55 * k * (0.9 + 0.1 * noise1(t * 6 + i)), 'screen'); });
    if (lit > 0) { P4.light(ctx, wick[0], wick[1] - 10, 230, '#ff9a50', 0.32 * lit * fl, 'screen'); QT.lampFlame(ctx, wick, t, 41, lit * (0.6 + 0.4 * up), 0.25 * (1 - up), 0.85); DK.motes(ctx, t, wick, 180, 22, 7, 0.5 * lit); }
    // the darkness has body: faint violet billows roll inside the black mass (after the mask, so they read in it)
    { const tex = DK.tint('violet', 'rgb(84,58,86)'), drift = (t - DK.T0) * 24;
      ctx.save(); ctx.beginPath(); ctx.moveTo(-60, -900); for (let xx = -60; xx <= W + 60; xx += 40) ctx.lineTo(xx, DK.edge1(xx, t, fy) - 96); ctx.lineTo(W + 60, -900); ctx.closePath(); ctx.clip();
      ctx.globalCompositeOperation = 'screen';
      for (let k = 0; k < 2; k++) { const sc = 1.5 + 0.8 * k, w = 1024 * sc, h = 512 * sc, ox = ((drift * (1 + 0.6 * k)) % w + w) % w, y0 = Math.min(fy, 2400) - h * 0.9 - 120 * k;
          ctx.globalAlpha = 0.28 - 0.1 * k; for (let yy = y0; yy > -900 - h; yy -= h) for (let xx = -ox; xx < W; xx += w) ctx.drawImage(tex, xx, yy, w, h); }
      ctx.restore(); }
    ctx.restore();
    DK.haze(ctx, t, 0.28 * smooth(clamp((t - 49.4) / 0.6)), { c: 'rgb(18,18,36)', key: 'night' });
};

// ================================================================ D2 · round one small lamp
// the lamp sits on the floor: the light comes from below (L points up), faces lit under the chin, shadows thrown up
DK.LT2 = (() => { const l = QT.lit(0.05, '#ffb86a', '#0c0c18', '#ffcf90', { rimK: 0.9, rimA: 0.7 }); l.L = P4.nrm([0.05, -1]); l.Lw = W4.light(l.L, 'rgba(255,190,120,0.35)', 'rgba(12,12,24,0.55)', { rim: 'rgba(255,207,144,0.8)', rimA: 0.7 }); return l; })();
DK.LAMP2 = [540, 1222];
DK.room2 = function () {
    const Lw = W4.light([0, 1], 'rgba(255,200,140,0.35)', 'rgba(30,16,20,0.6)');
    return W4.cache('DK_room2', W, H, (x) => {
        // a mud-plaster room: the back wall with a niche and a shelf of jars, a hanging basket, a reed mat on the floor
        x.fillStyle = lg(x, 0, 0, 0, H, [[0, '#6a4a34'], [0.56, '#8a6444'], [0.57, '#5a3e2a'], [1, '#3a281c']]); x.fillRect(0, 0, W, H);
        P4.texFill(x, null, 'plaster', 0.6, 'overlay', 0.9, 0, 0);
        x.fillStyle = 'rgba(30,18,12,0.85)'; x.beginPath(); x.moveTo(110, 900); x.lineTo(110, 690); x.quadraticCurveTo(200, 590, 290, 690); x.lineTo(290, 900); x.fill();
        x.fillStyle = '#6a4630'; x.fillRect(640, 760, 400, 18);
        for (const [jx, s, c] of [[680, 0.8, '#a85a30'], [760, 1.0, '#b8683c'], [860, 0.7, '#c88a58'], [950, 0.9, '#9a5a34']]) W4.jar(x, jx, 760, s, Lw, { c });
        W4.basket(x, 200, 890, 0.9, Lw, 3);
        x.fillStyle = '#7a5a34'; x.fillRect(0, 1094, W, 830);
        x.strokeStyle = 'rgba(40,24,12,0.4)'; x.lineWidth = 3; for (let yy = 1104; yy < H; yy += 18) { x.beginPath(); x.moveTo(0, yy); x.lineTo(W, yy + 6); x.stroke(); }
        P4.texFill(x, null, 'linen', 0.4, 'overlay', 1.4, 0, 0);
    });
};
DK.shotD2 = function (ctx, t, lt) {
    const LT = DK.LT2, touch = DK.CLAP[2];   // 50.597
    const z = 1 + 0.05 * smooth(clamp(lt / 0.9)), cx = 545, cy = 1000;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(DK.room2(), 0, 0);
    const meet = [548, 1062], S = 1.32, YB = 1600;
    // Sahu, behind the lamp, kneeling up: eyes searching the dark, his far hand feeling out into it, slowly sweeping
    { const X = 600, Y = 1430, S2 = 1.0;
      DK.fig(ctx, X, Y, S2, C5.sahu, tt => ({ fd: 1, yaw: 0.2, hipY: -250, lean: 0.06, bend: 0.04,
        legL: { f: [-150, 0], bend: -1, kneel: true }, legR: { f: [-110, 0], bend: -1, kneel: true },
        armR: { w: [150 + 24 * Math.sin(tt * 1.9), -630 + 18 * Math.sin(tt * 2.6 + 1)], hand: 'open', bend: 1, ha: -0.15 }, armL: { w: K => K.at(14, 160), hand: 'relax', front: true, bend: 1 },
        head: { ex: { yaw: 0.3 + 0.25 * Math.sin(tt * 1.7), pitch: -0.08, browUp: 0.9, browIn: 0.8, wide: 0.7, jaw: 0.25, lookX: 0.8 * Math.sin(tt * 2.6), lookY: -0.3 } } }), LT, t, { fq: 0.56, live: { gazeAmt: 1.8, gazeRate: 2 } }); }
    // Meryt (left) and Kha (right), kneeling, reaching with their near hands; the hands find each other over the flame on
    // the clap. Their far hands rest on their knees.
    const XM = 250, XK = 842, FM = DK.rel(XM, YB, S), FK = DK.rel(XK, YB, S);
    const reach = (tt, sd) => { const k = smooth(clamp((tt - DK.T1 + 0.05) / (touch - DK.T1))), g = 1 - k; return P4.add(meet, [sd * (12 + 100 * g) + Math.sin(tt * 7 + sd) * 14 * g, -24 * g + Math.cos(tt * 5 + sd) * 12 * g]); };
    DK.fig(ctx, XK, YB, S, C5.kha, tt => { const k = smooth(clamp((tt - touch) / 0.2));
        return { fd: -1, yaw: -0.32, hipY: -206, lean: 0.24 + 0.06 * k, bend: 0.08,
          legL: { f: [150, 0], bend: 1, kneel: true }, legR: { f: [110, 0], bend: 1, kneel: true },
          armL: { w: FK(reach(tt, 1)), hand: k > 0.5 ? 'grip' : 'open', front: true, ha: -0.7 + 0.4 * k, bend: -1 }, armR: { w: [20, -250], hand: 'fist' },
          head: { ex: { yaw: -0.3 - 0.1 * k, pitch: 0.06, browUp: 1, browIn: 0.9, wide: 0.9 - 0.4 * k, jaw: 0.3 - 0.1 * k, lookX: 0.7 - 1.0 * k, lookY: 0.2 * k, tear: 0.4 } } }; }, LT, t, { fq: 0.56 });
    DK.fig(ctx, XM, YB, S, C5.meryt, tt => { const k = smooth(clamp((tt - touch) / 0.25));
        return { fd: 1, yaw: 0.32, hipY: -206, lean: 0.26 + 0.08 * k, bend: 0.1,
          legL: { f: [-150, 0], bend: -1, kneel: true }, legR: { f: [-110, 0], bend: -1, kneel: true },
          armR: { w: FM(reach(tt, -1)), hand: k > 0.5 ? 'grip' : 'open', front: true, ha: 0.7 - 0.4 * k, bend: 1 }, armL: { w: [-20, -250], hand: 'relax' },
          head: { ex: { yaw: 0.32 + 0.08 * k, pitch: 0.06, browUp: 1, browIn: 1, wide: 0.8 - 0.5 * k, jaw: 0.25 + 0.15 * k, lookX: -0.6 + 1.0 * k, lookY: 0.15 * k, tear: 0.5, stream: 0.3 * k } } }; }, LT, t, { fq: 0.56 });
    P4.contact(ctx, DK.LAMP2[0], DK.LAMP2[1] + 2, 80, 10, 0.6);
    const wick = DK.clayLamp(ctx, DK.LAMP2[0] - 30, DK.LAMP2[1], 1.25, LT.Lw);
    // the dark: only the lamp's small reach
    const fl = 0.9 + 0.08 * noise1(t * 8 + 5) + 0.05 * noise1(t * 21), touchK = smooth(clamp((t - touch) / 0.3));
    const [mc, mx] = DK.maskBegin(ctx, '#15172c');
    DK.hole(mx, [wick[0], wick[1] - 150], 640 * fl, 1, [255, 206, 150], 0.9);
    DK.maskApply(ctx, mc);
    DK.haze(ctx, t, 0.3, { sc: 1.8, vx: 18, vy: -14, c: 'rgb(12,12,26)', key: 'room' });
    P4.light(ctx, wick[0], wick[1] - 30, 320, '#ff9a50', (0.26 + 0.06 * touchK) * fl, 'screen');
    QT.lampFlame(ctx, wick, t, 23, 1, 0.1 * Math.sin(t * 3), 1.2);
    DK.motes(ctx, t, [wick[0], wick[1] - 120], 280, 40, 19, 0.5);
    ctx.restore();
};

// ================================================================ D3 · Goshen has light
DK.LT3 = QT.lit(0.55, '#ffe2b0', '#5a4a5a', '#fff0d0', { rimK: 0.8, rimA: 0.6 });
DK.HZ3 = 940;
DK.wall3 = (y, t) => 470 + 0.2 * (DK.HZ3 - y) + 34 * fbm(y * 0.004 + t * 0.25, 5) + 12 * Math.sin(y * 0.02 + t * 1.2);   // the boundary x at height y
DK.goshen = function () {
    const Lw = DK.LT3.Lw;
    return W4.cache('DK_goshen', W, H, (x) => {
        // Goshen's sky: clear, warm, a soft sun glow at the top right
        x.fillStyle = lg(x, 0, 0, 0, DK.HZ3, [[0, '#7fa2c4'], [0.5, '#c9c6b4'], [0.82, '#f2d8a8'], [1, '#fbe6bc']]); x.fillRect(0, 0, W, DK.HZ3 + 10);
        x.fillStyle = rg(x, 1000, 380, 20, 820, [[0, 'rgba(255,246,220,0.7)'], [0.35, 'rgba(255,236,196,0.3)'], [1, 'rgba(255,240,210,0)']]); x.fillRect(0, 0, W, DK.HZ3);
        const r = rngFrom(3303);
        for (let i = 0; i < 7; i++) { const cy = 200 + i * 90 + r() * 30, cx = 560 + r() * 600; x.save(); x.filter = 'blur(4px)'; x.fillStyle = 'rgba(255,248,232,0.5)'; x.beginPath(); x.ellipse(cx, cy, 150 + r() * 140, 12 + r() * 10, 0, 0, TAU); x.fill(); x.restore(); }
        P4.texFill(x, null, 'wash', 0.2, 'soft-light', 2.4, 0, 0);
        // fields of Goshen: barley and flax strips to the horizon, a canal (the boundary), the pasture in front
        x.fillStyle = lg(x, 0, DK.HZ3, 0, 1100, [[0, '#b0a868'], [0.4, '#8a9248'], [1, '#76803e']]); x.fillRect(0, DK.HZ3, W, 200);
        for (let i = 0; i < 8; i++) { const y0 = DK.HZ3 + 4 + i * i * 2.4; x.fillStyle = i % 2 ? 'rgba(220,200,110,0.35)' : 'rgba(70,100,40,0.3)'; x.fillRect(0, y0, W, 3 + i * 1.6); }
        // the far villages of Goshen: little white cubes and palms on the horizon
        for (let i = 0; i < 9; i++) { const bx = 560 + i * 60 + (i * 31 % 20), bh = 10 + (i * 17 % 12); x.fillStyle = i % 2 ? '#efe2c8' : '#e2d2b2'; x.fillRect(bx, DK.HZ3 - bh, 26 + (i % 3) * 8, bh + 2); }
        for (let i = 0; i < 6; i++) W4.palm(x, 590 + i * 90 + (i * 23 % 30), DK.HZ3 + 2, 0.14 + (i % 3) * 0.03, 500 + i, 0, { L: Lw, noDates: true });
        // the canal
        x.fillStyle = lg(x, 0, 1040, 0, 1066, [[0, '#8ab0c0'], [1, '#4a6a78']]); x.beginPath(); x.moveTo(0, 1078); x.quadraticCurveTo(520, 1030, W, 1048); x.lineTo(W, 1062); x.quadraticCurveTo(520, 1046, 0, 1096); x.fill();
        x.strokeStyle = 'rgba(255,250,236,0.55)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 1080); x.quadraticCurveTo(520, 1033, W, 1050); x.stroke();
        // the pasture and the village yard, warm and worn
        x.fillStyle = lg(x, 0, 1060, 0, H, [[0, '#a2a05e'], [0.25, '#b89e6a'], [1, '#8a6a48']]); x.beginPath(); x.moveTo(0, 1096); x.quadraticCurveTo(520, 1046, W, 1062); x.lineTo(W, H); x.lineTo(0, H); x.fill();
        P4.texFill(x, null, 'sand', 0.35, 'overlay', 0.9, 0, 0);
        // the Hebrew village: low houses, palms, a fold wall; all in the clear light
        for (const [px, py, s, sd] of [[620, 1080, 0.42, 71], [700, 1064, 0.34, 72], [1030, 1100, 0.55, 73]]) W4.palm(x, px, py, s, sd, 0, { L: Lw });
        for (const [hx, hy, k, w, h, sd, seed] of [[530, 1100, 0.3, 300, 230, 40, 41], [640, 1110, 0.36, 320, 250, -40, 42]]) { x.save(); x.translate(hx, hy); x.scale(k, k); W4.house(x, 0, 0, w, h, seed, Lw, { side: sd, roof: [['sheaf', 0.4]], door: true }); x.restore(); }
        W4.wall(x, 500, 1196, 700, 1210, 30, 32, Lw, 5, {});
        // the family's house: its corner and doorway fill the right edge
        x.save(); x.translate(860, 1700); W4.house(x, 0, 0, 460, 860, 44, Lw, { side: -64, door: true, dx: 46, dw: 160, dh: 360, frieze: false, win: 1, mat: true, roof: [['jar', 0.5]] }); x.restore();
    });
};
DK.sheep3 = function (ctx, t) {
    const L = DK.LT3.L, rim = 'rgba(255,240,210,0.9)';
    BEAST.draw(ctx, 548, 1222, 0.3, 'sheep', 'wool', BK.lie, t, { seed: 61, L, rim, dir: -1 });
    BEAST.draw(ctx, 628, 1232, 0.32, 'sheep', 'woolbrown', BEAST.lerpPose(BK.stand, BK.headLow, 0.7), t, { seed: 62, L, rim, dir: -1 });
};
DK.puffs3 = function (t) {     // puffs rolling up the face of the wall
    const out = [];
    for (let i = 0; i < 96; i++) {
        const h = hash(i * 3.1 + 7), h2 = hash(i * 6.3 + 1), y = ((i * 16.7 - (t - DK.T2) * (26 + 40 * h)) % 1500 + 1500) % 1500 - 160, r = 16 + 62 * h * h;
        out.push([DK.wall3(y, t) - 30 - h2 * 74 + 6 * Math.sin(t * 1.1 + i), y, r]);
    }
    return out;
};
// D3's people (screen space, under the camera of the quantised time t)
DK.d3figs = function (ctx, t) {
    const LT = DK.LT3, c1 = DK.CLAP[3], tb = 51.940, c2 = DK.CLAP[4];
    // a neighbour in the yard by the fold, a water jar on her shoulder, stopped, looking at the dark
    { const nb = C5.citizen(141, { hebrew: true, female: true });
      P4.contact(ctx, 690, 1262, 50, 8, 0.45);
      HU.drawLive(ctx, 690, 1262, 0.36, nb, { fd: -1, yaw: -0.4, armR: { w: K => P4.add(K.face.brow, [20, -30]), hand: 'grip', front: false }, armL: { w: [-100, -380], hand: 'relax' }, head: { ex: { yaw: -0.5, pitch: -0.1, browUp: 0.6, wide: 0.4 } } }, LT.Lt, t,
        { L: LT.L, props: (c, K, arms, st) => { if (st === 'back') W4.jar(c, K.face.brow[0] + 30, K.face.brow[1] - 30, 1.6, LT.Lw, { c: '#b8683c' }); } }); }
    // the family at their door (right), looking toward the dark (left)
    const S = 0.88, YB = 1700;
    const XE = 590, XL = 735, XN = 880, XA = 985;
    for (const [px, r] of [[XE, 70], [XL, 90], [XN, 70], [XA, 90]]) P4.contact(ctx, px, YB, r, 12, 0.5);
    const ezraPose = tt => { const p = smooth(clamp((tt - c1 + 0.06) / 0.26)), back = smooth(clamp((tt - tb) / 0.4));
        return { x: -10 * p + 30 * back, fd: -1, yaw: -0.38 + 0.25 * back, lean: 0.06 + 0.08 * p - 0.12 * back, legL: { f: [-70 + 30 * back, 0] }, legR: { f: [40, 0] },
          armL: { w: [lerp(-80, -330, p * (1 - 0.7 * back)), lerp(-370, -700, p * (1 - 0.6 * back))], hand: 'open', ha: -0.5, bend: -1 }, armR: { w: [70, -370], hand: 'relax' },
          head: { ex: { yaw: -0.45 + 0.35 * back, pitch: -0.12, browUp: 0.8, browIn: 0.5, wide: 0.7, jaw: 0.3 * p, lookX: -0.5 + 0.6 * back, lookY: -0.25 } } }; };
    DK.fig(ctx, XE, YB, S, C5.ezra, ezraPose, LT, t, { fq: 0.62 });
    const eK = DK.sk(C5.ezra, ezraPose, t - 0.06), eSh = DK.at(XE, YB, S, eK.S.shR), FL = DK.rel(XL, YB, S);
    DK.fig(ctx, XL, YB, S, C5.eli, tt => { const k = smooth(clamp((tt - tb + 0.14) / 0.3));
        return { fd: -1, yaw: -0.32, lean: 0.04 + 0.08 * k, x: -16 * k, legL: { f: [-60 - 30 * k, 0] }, legR: { f: [40, 0] },
          armL: { w: k > 0.02 ? FL(P4.add(eSh, [lerp(60, 8, k), lerp(60, 6, k)])) : [-80, -400], hand: k > 0.5 ? 'open' : 'relax', front: true, ha: 0.5, bend: -1 }, armR: { w: [80, -390], hand: 'relax' },
          head: { ex: { yaw: -0.4, pitch: -0.1 + 0.1 * k, browIn: 0.7, browUp: 0.55, frown: 0.25, lookX: -0.55, lookY: -0.2 + 0.3 * k } } }; }, LT, t, { fq: 0.62 });
    // Adah in the doorway, one hand on the post, the other round Noa, who hides her face in her mother's side
    const noaPose = tt => ({ fd: 1, yaw: 0.45, lean: 0.1, x: 6 * smooth(clamp((tt - c2) / 0.3)), legL: { f: [-40, 0] }, legR: { f: [40, 0] }, armL: { w: [120, -430], hand: 'grip', front: true }, armR: { w: [150, -450], hand: 'grip' },
        head: { ex: { yaw: 0.55, pitch: 0.12, browUp: 0.7, browIn: 0.7, squint: 0.4, lookX: 0.8 } } });
    const nK = DK.sk(C5.noa, noaPose, t), nSh = DK.at(XN, YB, S, nK.S.shR), FA = DK.rel(XA, YB, S);
    const aPose = tt => { const k = smooth(clamp((tt - c2) / 0.3));
        return { fd: -1, yaw: -0.3, lean: 0.03 + 0.05 * k, armL: { w: FA(P4.add(nSh, [14 - 8 * k, 24 - 10 * k])), hand: 'open', front: true, ha: 0.7, bend: -1 },
          armR: { w: [110, -720], hand: 'grip', ha: -0.3 },
          head: { ex: { yaw: -0.4, pitch: -0.05 + 0.05 * k, browUp: 0.75, browIn: 0.85, wide: 0.3, press: 0.35 * k, lookX: -0.6, lookY: -0.2 } } }; };
    DK.fig(ctx, XN, YB, S, C5.noa, noaPose, LT, t, { fq: 0.62 });
    DK.fig(ctx, XA, YB, S, C5.adah, aPose, LT, t, { fq: 0.62 });
};
DK.shotD3 = function (ctx, t, lt) {
    const LT = DK.LT3, c1 = DK.CLAP[3], tb = 51.940, c2 = DK.CLAP[4];   // 51.492, 51.940, 52.388
    const z = 1 + 0.07 * smoother(clamp(lt / 1.79)), cx = 760, cy = 960;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(DK.goshen(), 0, 0);
    // the wall of darkness over Egypt, from the earth to the top of the sky: a dark body with faint shapes of the land it
    // swallowed (a pylon, an obelisk) and a few weak lamps; its face rolls upward in puffs lit gold by Goshen's sun
    DK.soft(ctx, 'DK_lay3', x => {
      x.save(); x.beginPath(); x.moveTo(-60, -60); for (let y = -60; y <= 1260; y += 20) x.lineTo(DK.wall3(y, t) - 30, y); x.lineTo(-60, 1260); x.closePath();
      x.fillStyle = lg(x, 0, 0, 700, 0, [[0, '#07070d'], [0.7, '#0f0d18'], [1, '#1a1424']]); x.fill(); x.clip();
      const tex = DK.tint('violet3', 'rgb(64,48,78)');
      for (let k = 0; k < 2; k++) { const sc = 1.2 + k * 0.6, hh = 512 * sc, oy = ((t - DK.T2) * 34 * (1 + k)) % hh; x.globalAlpha = 0.55 - 0.15 * k; for (let yy = -hh - oy; yy < 1300; yy += hh) x.drawImage(tex, -300 + k * 120, yy, 1024 * sc, hh); }
      x.globalAlpha = 1;
      // the land it swallowed: the ghost of a pylon and an obelisk, the black fields beyond the canal
      x.fillStyle = 'rgba(30,24,42,0.9)';
      x.beginPath(); x.moveTo(90, 1000); x.lineTo(110, 860); x.lineTo(210, 860); x.lineTo(230, 1000); x.moveTo(250, 1000); x.lineTo(270, 860); x.lineTo(370, 860); x.lineTo(390, 1000); x.fill();
      x.beginPath(); x.moveTo(424, 1010); x.lineTo(430, 820); x.lineTo(436, 806); x.lineTo(442, 820); x.lineTo(448, 1010); x.fill();
      x.fillStyle = '#100e18'; x.fillRect(-60, 1000, 640, 300);
      x.restore();
      DK.puffs(x, DK.puffs3(t), '#151020');
      x.save(); x.globalCompositeOperation = 'source-atop'; const tx2 = DK.tint('violet3', 'rgb(64,48,78)'); x.globalAlpha = 0.4; x.drawImage(tx2, 200, -100 - ((t - DK.T2) * 40) % 300, 1024 * 1.1, 512 * 1.1); x.drawImage(tx2, 200, 463 - ((t - DK.T2) * 40) % 300, 1024 * 1.1, 512 * 1.1); x.restore();
      const pts = []; for (let y = -80; y <= 1250; y += 30) pts.push([DK.wall3(y, t) + 10, y]);
      DK.rimLight(x, pts, [['#ffb468', 0.75, 96, 12], ['#ffd8a0', 0.65, 34, 5], ['#fff0d0', 0.5, 10, 2]]);
      // where Goshen's light grazes the wall: a gold haze in the air along its face
      x.save(); x.lineCap = 'round'; x.filter = 'blur(8px)'; x.strokeStyle = 'rgba(255,214,150,0.22)'; x.lineWidth = 70;
      x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0] + 30, p[1]) : x.moveTo(p[0] + 30, p[1])); x.stroke(); x.restore();
    }, 1.2);
    // Egypt's lamps: a few weak pinpricks in the black beyond the canal
    for (let i = 0; i < 9; i++) { const h = hash(i * 9.7 + 2), px = 30 + h * 340, py = 1010 + hash(i * 3.3) * 56, f = 0.5 + 0.5 * noise1(t * 5 + i * 3); glow(ctx, px, py, 12 + 8 * h, '#ffa050', 0.55 * f, 'lighter'); ctx.fillStyle = `rgba(255,210,140,${0.9 * f})`; ctx.fillRect(px - 1.5, py - 1.5, 3, 3); }
    // the light of Goshen: soft rays from the upper right across the yard
    P4.shaft(ctx, [1080, 120], [1080, 420], [420, 1500], [120, 1300], '#ffe8c0', 0.16, 33, t);
    DK.sheep3(ctx, t);
    // the people on twos (a pure function of the quantised time Tq), drawn under that instant's camera
    { const Tq = Math.floor(t * 30 + 1e-6) / 30, zq = 1 + 0.07 * smoother(clamp((lt - (t - Tq)) / 1.79));
      const lay = DK.twos('d3', Math.round(Tq * 30), x => { x.translate(cx, cy); x.scale(zq, zq); x.translate(-cx, -cy); DK.d3figs(x, Tq); });
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(lay, 0, 0); ctx.restore(); }
    ctx.restore();
};

// ================================================================ D4 · Pharaoh and the last flame
// the lamp burns low at his right: the light comes from below right
DK.LT4 = (() => { const l = QT.lit(0.7, '#ffb070', '#0a0a16', '#ffcf90', { rimK: 1, rimA: 0.8 }); l.L = P4.nrm([-0.75, -0.5]); l.Lw = W4.light(l.L, 'rgba(255,176,112,0.35)', 'rgba(10,10,22,0.6)', { rim: 'rgba(255,207,144,0.85)', rimA: 0.8 }); return l; })();
DK.throne4 = function () {
    const Lw = W4.light([-0.8, -0.5], 'rgba(255,190,120,0.4)', 'rgba(20,12,24,0.7)');
    return W4.cache('DK_throne4', W, H, (x) => {
        x.fillStyle = lg(x, 0, 0, W, 0, [[0, '#2a2030'], [1, '#3a2a2a']]); x.fillRect(0, 0, W, H); P4.texFill(x, null, 'plaster', 0.5, 'overlay', 1, 0, 0);
        for (let i = 0; i < 5; i++) { x.fillStyle = [QT.GC.blue, QT.GC.red, '#c8902a', QT.GC.green, '#c8902a'][i]; x.globalAlpha = 0.35; x.fillRect(0, 380 + i * 14, W, 8); } x.globalAlpha = 1;
        QT.papyrusColumn(x, 110, 120, 2000, 120, Lw, 3);
        P4.paint(x, [250, 300, 1000, 1700], [P4.path([[300, 1700], [290, 560], [330, 470], [600, 440], [870, 470], [910, 560], [900, 1700]], true, 0.3)], '#b08a3a', W4.look(Lw, { tex: 'wood', texA: 0.4, core: 0.7, coreBlur: 30, hi: 0.5, hiBlur: 10 }), a => {
            a.fillStyle = 'rgba(30,20,40,0.6)'; a.fillRect(340, 520, 520, 1180);
            QT.wingedSun(a, 600, 600, 480);
            for (let i = 0; i < 15; i++) { a.fillStyle = i % 2 ? QT.GC.blue : '#d6a648'; a.fillRect(340 + i * 34.6, 1660, 30, 30); }
        });
    });
};
DK.PH4 = { x: 456, y: 2350, s: 2.0 };
DK.shotD4 = function (ctx, t, lt) {
    const LT = DK.LT4, B = DK.PH4, F = DK.rel(B.x, B.y, B.s);
    const roll = DK.hit(DK.TEK, t, 0.05, 0.005), gut = smooth(clamp((t - 53.27) / 0.42));
    const k = (1 - 0.45 * gut) * (1 - 0.3 * roll), lean = -0.7 * roll * Math.sin(t * 61) - 0.35 * gut;
    const z = 1 + 0.045 * smooth(clamp(lt / 0.9)), cx = 600, cy = 940;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(DK.throne4(), 0, 0);
    // he holds a little clay lamp up before his chest in his far hand and shields the flame with the near one; when it
    // gutters he hunches over it, his eyes darting into the dark around him
    const lampAt = tt => { const g = smooth(clamp((tt - 53.27) / 0.42)); return [700 - 16 * g + 3 * Math.sin(tt * 7), 1150 - 26 * g + 2 * Math.sin(tt * 5.3)]; };
    const L0 = lampAt(t), wick = [L0[0] + 52 * 1.35, L0[1] - 24 * 1.35];
    DK.fig(ctx, B.x, B.y, B.s, C4.pharaoh, tt => { const g = smooth(clamp((tt - 53.27) / 0.42)), r2 = DK.hit(DK.TEK, tt, 0.05, 0.005), lp = lampAt(tt), wk = [lp[0] + 70, lp[1] - 32];
        return { fd: 1, yaw: 0.36, lean: 0.05 + 0.1 * g, bend: 0.05 * g, breath: 0.5 + 0.3 * Math.sin(tt * 9), shrug: 0.25 + 0.4 * g,
          armL: { w: F(P4.add(lp, [6, 16])), hand: 'grip', front: true, ha: 1.2 },
          armR: { w: F(P4.add(wk, [44 - 10 * g + 6 * r2, -18 + 6 * g])), hand: 'cup', front: true, ha: -0.9, bend: 1 },
          head: { ex: { yaw: 0.26 + 0.14 * g, pitch: 0.14 + 0.1 * g, browUp: 1, browIn: 1, wide: 0.75 + 0.25 * g, jaw: 0.18 + 0.14 * g, press: 0.15 * (1 - g), sweat: 0.7, pallor: 0.2,
            lookX: lerp(-0.7 + 1.3 * smooth(clamp((noise1(tt * 2.6 + 4) + 0.1) * 4)), 0.55, g) + 0.25 * r2, lookY: lerp(-0.05, 0.4, g) } } }; },
        LT, t, { fq: 0.55, live: { gazeAmt: 0.6, gazeRate: 2.2, breathRate: 0.9, breathK: 1.5 } });
    DK.clayLamp(ctx, L0[0], L0[1], 1.35, LT.Lw);
    const fl = 0.85 + 0.15 * noise1(t * 11 + 2);
    const [mc, mx] = DK.maskBegin(ctx, '#161a30');
    DK.hole(mx, [wick[0] - 90, wick[1] - 150], 760 * (0.7 + 0.3 * k) * fl, 0.75 + 0.25 * k, [255, 200, 140], 0.95);
    DK.maskApply(ctx, mc);
    DK.haze(ctx, t, 0.26, { sc: 2, vx: -20, vy: -8, c: 'rgb(10,10,22)', key: 'throne' });
    P4.light(ctx, wick[0], wick[1] - 20, 300 * k, '#ff9a50', 0.36 * k * fl, 'screen');
    QT.lampFlame(ctx, wick, t, 57, 0.35 + 0.65 * k, lean, 1.3);
    DK.motes(ctx, t, [wick[0] - 60, wick[1] - 120], 260, 30, 57, 0.45 * k);
    ctx.restore();
};

// ---------------------------------------------------------------- registration (tiles 48.358 → 53.731)
F5.shot(DK.T0, DK.T1, DK.shotD1, { grade: 'rgba(60,40,90,0.14)', vig: 0.55, grain: 0.07 });
F5.shot(DK.T1, DK.T2, DK.shotD2, { grade: 'rgba(30,30,80,0.12)', vig: 0.62, grain: 0.075 });
F5.shot(DK.T2, DK.T3, DK.shotD3, { grade: 'rgba(90,70,40,0.1)', vig: 0.45, grain: 0.06 });
F5.shot(DK.T3, DK.T4, DK.shotD4, { grade: 'rgba(30,30,80,0.14)', vig: 0.62, grain: 0.075 });
