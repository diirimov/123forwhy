// GELASTIC SEIZURES · shots 0-15 s (opening preview). Cuts sit on beats of the track (136 BPM).
'use strict';
const gb = n => n * GB.beat, GZ_LT = { dinner: { x: 0.45, rim: '#e8a868', amb: '#2c1a28' }, near: { x: 0.55, rim: '#d88a50', amb: '#1c1226', rimK: 0.9, sh: 1.15 } };
const PLACE = { sister: [196, 942, 0.62], boy: [540, 972, 0.62], mother: [872, 936, 0.665] };
// a slow bokeh of the room for the extreme close-ups: same wallpaper, window and lamp, out of focus
function gsSoftRoom(ctx, t, cam) { gdBack(ctx, cam, t, { blur: true }); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(46,18,18,0.34)'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'screen'; const r = rngFrom(17); for (let i = 0; i < 12; i++) { const x = r() * W + 16 * Math.sin(t * 0.4 + i), y = r() * 1150 + 14 * Math.cos(t * 0.33 + i * 2), q = 34 + r() * 74, a = 0.10 + 0.08 * r() + 0.03 * Math.sin(t * 1.4 + i); ctx.fillStyle = rg(ctx, x, y, q * 0.2, q, [[0, `rgba(255,186,96,${a})`], [0.86, `rgba(255,170,80,${a * 0.85})`], [1, 'rgba(255,170,80,0)']]); ctx.fillRect(x - q, y - q, q * 2, q * 2); } ctx.restore(); }
const gsMotes = (ctx, t, n = 26, a = 0.5) => { ctx.save(); ctx.globalCompositeOperation = 'screen'; const r = rngFrom(71); for (let i = 0; i < n; i++) { const x = (r() * 1200 + t * (8 + r() * 12)) % 1200 - 60, y = (r() * 1500 - t * (5 + r() * 10) + 3000) % 1500, q = 1.6 + r() * 3; ctx.fillStyle = `rgba(255,226,170,${a * (0.3 + 0.7 * Math.abs(Math.sin(t * 0.8 + i)))})`; ellipse(ctx, x, y, q, q); ctx.fill(); } ctx.restore(); };
// ---------------------------------------------------------------- the family at the table, one continuous scene seen by different cameras
const fkEat = (c, x, y, a, bite) => { c.save(); c.translate(x, y); c.scale(1, 1 / 0.62); gdFork(c, 0, 0, a, 1.18); c.restore(); if (bite > 0.02) { c.save(); c.translate(x + Math.sin(a) * 66, y - Math.cos(a) * 66); c.scale(0.36 * bite, 0.36 * bite); gdBiteTangle(c); c.restore(); } };
function gdBiteTangle(c) { const r = rngFrom(9); c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const a = i * 0.7, q = 40 - i; c.beginPath(); c.ellipse(0, 0, q, q * (0.45 + 0.3 * r()), a, 0, 4.4); c.strokeStyle = 'rgba(96,46,12,0.9)'; c.lineWidth = 13; c.stroke(); c.strokeStyle = r() < 0.5 ? '#dfae52' : '#cf9640'; c.lineWidth = 8; c.stroke(); } c.beginPath(); c.moveTo(10, 30); c.quadraticCurveTo(26, 70, 14, 96); c.strokeStyle = 'rgba(96,46,12,0.9)'; c.lineWidth = 12; c.stroke(); c.strokeStyle = '#dfae52'; c.lineWidth = 7.5; c.stroke(); }
function dinner(ctx, t, cam, o = {}) {
    const Lt = GZ_LT.dinner, B = gaBoy(t), S = gaSister(t), M = gaMother(t), TY = GD.back, rest = (sd, X, Y, k = {}, ex = X + sd * -10) => Object.assign({ W: [X, Y], E: [ex, TY + 6], z: 'front', hand: Object.assign({ pose: 'rest', side: sd < 0 ? 1 : -1, pitch: 0.55 }, k) });
    gdBack(ctx, cam, t, { blur: o.blur }); if (o.dim) grade(ctx, '#3a2c50', o.dim); layer(ctx, cam, 0.85, () => gdLamp(ctx, t, 560, o.lampY ?? -58));
    // a fork hand: from the plate, winding pasta, up toward the mouth. h 0..1
    const forkArm = (h, ex, px, py, mx, my, tw, bite, tr = 0) => { const wob = tw * (1 - h), X = lerp(px, mx, h) + 7 * Math.sin(t * 8.5) * wob + tr * gaDrift(t, 41, 7, 2.2), Y = lerp(py, my, h) - 34 * Math.sin(Math.PI * h) * 0.5 + 5 * Math.cos(t * 8.5) * wob + tr * gaDrift(t, 42, 6, 2.2), a = lerp(-2.45, -0.72, smooth(h)) + 0.2 * Math.sin(t * 8.5) * wob; return { W: [X, Y], E: [ex - 6 * h, TY + 8], z: 'over', hand: { pose: gsPoseMix('grip', 'rest', 0.12), side: -1, roll: 0.55, pitch: 0.3 }, under: (c, G) => fkEat(c, G.W[0] + Math.cos(G.a) * 44, G.W[1] + Math.sin(G.a) * 44, a - (0), bite) }; };
    layer(ctx, cam, 1, () => {
        gdChair(ctx, 194, 772, 1); gdChair(ctx, 540, 822, 0.96); gdChair(ctx, 880, 742, 1.08);
        const sf = SF(t), mf = MF(t), stw = kf(t, [[7.3, 1], [7.4, 0], [13.7, 0]]) + 0, mtw = t < 10.2 ? kf(t, [[7.4, 0], [7.7, 1], [9.5, 1], [9.7, 0]]) : kf(t, [[12.3, 0], [12.45, 1], [12.6, 0]]);
        const Sp = Object.assign({ tableY: TY }, S, { L: rest(-1, 84 + gaDrift(t, 51, 0.5, 8), 1096 + 3 * S.sl, { pose: gsPoseMix('rest', 'relax', 0.5 + 0.5 * Math.sin(t * 0.9)) }), R: forkArm(sf, 326, 252, 1064, 274, 938, stw, t < 8.12 ? kf(t, [[6.9, 0], [7.3, 1]]) : 0) });
        // her free hand: a word with the fingers, then down in her lap; at the laugh it goes to her chest
        const mc = kf(t, [[6.62, 0.7], [7.1, 1], [7.5, 0]]), ch = t > 10.58 && t < 12.36 ? kf(t, [[11.1, 0], [11.5, 1], [12.1, 1], [12.36, 0.6]]) : 0;
        const Mp = Object.assign({ tableY: TY }, M, { L: { w: [lerp(lerp(-150, -128, mc), -72, ch) + 4 * M.sl, lerp(lerp(330, 150, smooth(mc)), 132, ch) + 4 * M.sl], bend: 1, f: 0.8, z: 'mid', hand: { pose: gsPoseMix('rest', 'open', 0.5 * mc), side: 1, roll: 0.2 + 0.3 * mc * Math.sin(t * 6), pitch: 0.3, da: -0.45 + 0.2 * mc * Math.sin(t * 7) } }, R: forkArm(mf, 1040, 966, 1066, 974, 922, mtw, kf(t, [[8.6, 0], [9.2, 1], [11.0, 1], [11.5, 0.2], [12.5, 0.4], [12.75, 1]]), kf(t, [[13.3, 0], [13.6, 1]])) });
        const gk = kf(t, [[9.2, 0], [10.6, 0.3], [12.2, 0.62], [13.4, 1]]), tr = gk * (0.6 + B.f), bh = sd => rest(sd, 540 + sd * (172 - 8 * gk) + tr * gaDrift(t, 60 + sd, 6, 1.4), 1100 + tr * gaDrift(t, 63 + sd, 7, 1.2), { pose: gsPoseMix('rest', 'grip', smooth(gk)), pitch: lerp(0.55, 0.98, gk), da: -sd * 0.35 * gk }), Bp = Object.assign({ tableY: TY }, B, { L: bh(-1), R: bh(1) });
        const ps = [gzPerson(ctx, 'sister', 192, 946, 0.67, Sp, Lt, t), gzPerson(ctx, 'mother', 880, 930, 0.76, Mp, Lt, t), gzPerson(ctx, 'boy', 540, 962, 0.66, Bp, Lt, t)];
        gdCloth(ctx); for (const sd of [-1, 1]) gdBunch(ctx, 540 + sd * 184, 1128, 0.62, gk, sd, t);
        for (const [x, y] of [[394, 1126], [686, 1126], [72, 1112], [752, 1108]]) gdShadow(ctx, x, y, 60, 17, 0.55);
        gdFar(ctx, t); ps.forEach(q => q.front()); gdDishes(ctx, t); ps.forEach(q => q.over()); gsMotes(ctx, t, 20, 0.35);
    });
    gdLight(ctx, cam, t, 0.7);
    if (o.fg !== false) layer(ctx, cam, 1.7, () => { if (!GD.fg) { const c = mkCanvas(560, 560), x = c.getContext('2d'); x.filter = 'blur(11px)'; gdGlass(x, 170, 460, 2.5, 0, '#a8342a', 0.55); GD.fg = c; } ctx.drawImage(GD.fg, -90, 1360, 560, 560); });
}
// ---------------------------------------------------------------- a portrait: the boy alone, close
function portrait(ctx, t, o) {
    const B = gaBoy(t), sm = o.s; gsSoftRoom(ctx, t, o.cam); const x = o.x + 5 * Math.sin(t * 0.9), y = o.eye + (GZ_CAST.boy.chin * GZ_CAST.boy.hs + GZ_OUTFIT.boy.nl) * sm, P = Object.assign({}, B, { h: 900, L: { w: [-250, 560], bend: 1, z: 'back', hand: {} }, R: { w: [250, 560], bend: -1, z: 'back', hand: {} } });
    gzPerson(ctx, 'boy', x, y, sm, P, GZ_LT.near, t); gsMotes(ctx, t, 16, 0.45);
}
// the light closes in on him as the laugh turns: k 0 warm evening, 1 almost only his face
function gsClose(ctx, t, k) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rg(ctx, 560, 760, 340, 1300, [[0, '#ffffff'], [0.45, cm('#ffffff', '#9a8088', k * 0.5)], [1, cm('#c9b0a4', '#37242e', k)]]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
const hand = (t, a) => ({ x: a * gaDrift(t, 71, 0.7, 1), y: a * gaDrift(t, 72, 0.6, 1) });     // a held camera breathes; it never shakes
shot(0, gb(8), (ctx, u, t) => { const k = smooth(clamp(u / 3.6)) * 0.6 + u / 3.53 * 0.4, h = hand(t, 7); portrait(ctx, t, { x: lerp(536, 512, k) + h.x, eye: lerp(700, 640, k) + h.y, s: lerp(2.55, 3.55, k), cam: { x: 60 + 14 * k, y: -230, z: 2.3 + 0.12 * k } }); gsClose(ctx, t, lerp(0.25, 0.85, k)); }, { post: { grade: 'rgba(255,150,80,0.08)', vig: 0.95 } });
shot(gb(8), gb(15), (ctx, u, t) => { const k = u / gb(7), hit = Math.exp(-u * 7), h = hand(t, 6); portrait(ctx, t, { x: 536 + h.x, eye: lerp(930, 965, k) - 6 * hit + h.y, s: lerp(2.0, 2.32, smooth(k)) + 0.12 * hit, cam: { x: 40 - 20 * k, y: -130, z: 1.7 + 0.1 * k } }); gsClose(ctx, t, lerp(0.8, 1, k)); }, { post: { grade: 'rgba(80,70,140,0.16)', vig: 1 } });
const WARM = { grade: 'rgba(255,160,84,0.12)', vig: 0.8 };
shot(gb(15), gb(20), (ctx, u, t) => { const k = smooth(clamp(u / gb(5))), h = hand(t, 4); dinner(ctx, t, { x: lerp(-12, 6, k) + h.x, y: lerp(-14, 4, k) + h.y, z: lerp(1.18, 1.07, k), r: 0 }); }, { post: WARM });
shot(gb(20), gb(24), (ctx, u, t) => { const k = u / gb(4), h = hand(t, 4); dinner(ctx, t, { x: lerp(-188, -172, k) + h.x, y: lerp(-40, -48, k) + h.y, z: lerp(1.66, 1.78, k), r: lerp(-0.012, 0, k) }, { fg: false }); }, { post: WARM });
shot(gb(24), gb(28), (ctx, u, t) => { const k = u / gb(4), h = hand(t, 4); dinner(ctx, t, { x: lerp(262, 246, k) + h.x, y: lerp(-64, -74, k) + h.y, z: lerp(1.76, 1.9, k), r: lerp(0.01, 0, k) }, { fg: false }); }, { post: WARM });
shot(gb(28), gb(30), (ctx, u, t) => { const k = u / gb(2), h = hand(t, 4); dinner(ctx, t, { x: 6 + h.x, y: lerp(-10, -16, k) + h.y, z: lerp(1.12, 1.18, k), r: 0 }, { dim: 0.18 * k }); }, { post: WARM });
shot(gb(30), gb(32), (ctx, u, t) => { const k = smooth(u / gb(2)), h = hand(t, 4); dinner(ctx, t, { x: lerp(4, 10, k) + h.x, y: lerp(-20, -32, k) + h.y, z: lerp(1.13, 1.2, k), r: 0.006 * k }, { fg: false, dim: lerp(0.3, 0.62, k) }); gsClose(ctx, t, 0.5 * k); }, { post: { grade: 'rgba(70,66,130,0.20)', vig: 1 } });
shot(gb(32), 15.0001, (ctx, u, t) => { const k = u / 0.9, h = hand(t, 6); portrait(ctx, t, { x: lerp(520, 508, k) + h.x, eye: lerp(640, 622, k) + h.y, s: lerp(3.0, 3.3, k), cam: { x: 70, y: -200, z: 2.2 } }); gsClose(ctx, t, 1); }, { post: { grade: 'rgba(60,60,130,0.22)', vig: 1 } });
