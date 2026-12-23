// GELASTIC SEIZURES · shots 0-15 s (opening preview). Cuts sit on beats of the track (136 BPM).
'use strict';
const gb = n => n * GB.beat, GZ_LT = { dinner: { x: 0.45, rim: '#ffcf98', amb: '#3a2438' }, near: { x: 0.5, rim: '#ffb878', amb: '#33243c', rimK: 1 } };
const PLACE = { sister: [196, 942, 0.62], boy: [540, 972, 0.62], mother: [872, 936, 0.665] };
// a slow bokeh of the room for the extreme close-ups: same wallpaper, window and lamp, out of focus
function gsSoftRoom(ctx, t, cam) { gdBack(ctx, cam, t, { blur: true }); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(46,18,18,0.34)'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'screen'; const r = rngFrom(17); for (let i = 0; i < 12; i++) { const x = r() * W + 16 * Math.sin(t * 0.4 + i), y = r() * 1150 + 14 * Math.cos(t * 0.33 + i * 2), q = 34 + r() * 74, a = 0.10 + 0.08 * r() + 0.03 * Math.sin(t * 1.4 + i); ctx.fillStyle = rg(ctx, x, y, q * 0.2, q, [[0, `rgba(255,186,96,${a})`], [0.86, `rgba(255,170,80,${a * 0.85})`], [1, 'rgba(255,170,80,0)']]); ctx.fillRect(x - q, y - q, q * 2, q * 2); } ctx.restore(); }
const gsMotes = (ctx, t, n = 26, a = 0.5) => { ctx.save(); ctx.globalCompositeOperation = 'screen'; const r = rngFrom(71); for (let i = 0; i < n; i++) { const x = (r() * 1200 + t * (8 + r() * 12)) % 1200 - 60, y = (r() * 1500 - t * (5 + r() * 10) + 3000) % 1500, q = 1.6 + r() * 3; ctx.fillStyle = `rgba(255,226,170,${a * (0.3 + 0.7 * Math.abs(Math.sin(t * 0.8 + i)))})`; ellipse(ctx, x, y, q, q); ctx.fill(); } ctx.restore(); };
// ---------------------------------------------------------------- the family at the table, one continuous scene seen by different cameras
function dinner(ctx, t, cam, o = {}) {
    const Lt = GZ_LT.dinner, B = gaBoy(t), S = gaSister(t), M = gaMother(t), at = (w, y) => [PLACE[w][0], PLACE[w][1] + y, PLACE[w][2]];
    gdBack(ctx, cam, t, { blur: o.blur }); if (o.dim) grade(ctx, '#4a3a6a', o.dim); layer(ctx, cam, 0.85, () => gdLamp(ctx, t, 560, o.lampY ?? -58));
    layer(ctx, cam, 1, () => {
        gdChair(ctx, 206, 772, 1); gdChair(ctx, 540, 812, 1); gdChair(ctx, 868, 752, 1.05);
        const rest = (sd, x, y, k = {}) => Object.assign({ w: [sd * x, y], bend: -sd, f: 0.66, z: 'front', hand: Object.assign({ pose: 'rest', side: sd < 0 ? 1 : -1, pitch: 0.55 }, k) }), twirl = kf(t, [[6.6, 1], [8.5, 1], [8.8, 0]]);
        // sister: fork in the right hand (screen right) working at the plate, up by her face when she laughs, lowered when she stops
        const sf = kf(t, [[8.7, 0], [9.2, 1], [13.35, 1], [14.0, 0]]), sx = lerp(118 + 7 * Math.sin(t * 9) * twirl, 190, sf), sy = lerp(238 + 9 * Math.sin(t * 7.1) * twirl, 186, sf) + 9 * S.sl; const fork = (ang, dx, dy) => (c, G) => { c.translate(G.W[0] + Math.cos(G.a) * 46 + dx, G.W[1] + Math.sin(G.a) * 46 + dy); c.scale(1, 1 / 0.62); gdFork(c, 0, 0, ang, 1.35); };
        const Sp = Object.assign({ tableY: GD.back }, S, { L: rest(-1, 214 - 40 * S.L * 0.3, 232 + 5 * S.sl), R: { w: [sx, sy], bend: -1, f: 0.72, z: 'over', hand: { pose: 'grip', side: -1, roll: 0.5, pitch: 0.3 }, under: fork(lerp(-2.25, -0.35, sf) + 0.12 * Math.sin(t * 9) * twirl, 0, 0) } });
        const mc = kf(t, [[6.7, 0], [7.1, 1], [7.8, 1], [8.2, 0]]), chest = t > 10.58 && t < 13.2;   // she talks with her hand, then laughs with it on her chest
        const Mp = Object.assign({ tableY: GD.back }, M, { L: chest ? { w: [-96 + 6 * M.sl, 262 - lerp(0, 92, kf(t, [[10.95, 0], [11.5, 1], [12.8, 1], [13.2, 0.9]])) + 5 * M.sl], bend: 1, f: 0.78, z: 'mid', hand: { pose: 'rest', side: 1, roll: 0.2, pitch: 0.3, da: -0.5 } } : { w: [-196 + 26 * mc * Math.sin(t * 5), 222 - 58 * mc], bend: 1, f: 0.7, z: 'front', hand: { pose: 'relax', side: 1, pitch: 0.4, roll: 0.9 * mc } }, R: rest(1, 226, 232 + 3 * M.sl) });
        const gk = kf(t, [[12.3, 0], [13.5, 1]]), bh = sd => ({ w: [sd * (232 - 10 * gk), 190 + 4 * B.sl], bend: -sd, f: 0.64, z: 'front', hand: { pose: gk > 0.4 ? 'grip' : 'rest', side: sd < 0 ? 1 : -1, pitch: gk > 0.4 ? 0.95 : 0.55, da: sd < 0 ? 0.35 * gk : -0.35 * gk } }), Bp = Object.assign({ tableY: GD.back }, B, { L: bh(-1), R: bh(1) });
        const [bx, by, bs] = at('boy', -2 * B.sl), ps = [gzPerson(ctx, 'sister', ...at('sister', -3 * S.sl), Sp, Lt, t), gzPerson(ctx, 'mother', ...at('mother', -2 * M.sl), Mp, Lt, t), gzPerson(ctx, 'boy', bx, by, bs, Bp, Lt, t)];
        gdCloth(ctx); for (const sd of [-1, 1]) gdBunch(ctx, bx + sd * 134, by + 146, 0.62, gk, sd, t);
        { const sh = (x, y) => gdShadow(ctx, x, y, 66, 20, 0.5); sh(bx - 140, by + 140); sh(bx + 140, by + 140); sh(70, 1096); sh(1016, 1096); }
        gdFar(ctx, t); ps.forEach(q => q.front()); gdDishes(ctx, t); ps.forEach(q => q.over()); gsMotes(ctx, t);
    });
    gdLight(ctx, cam, t, 0.9);
    if (o.fg !== false) layer(ctx, cam, 1.7, () => { if (!GD.fg) { const c = mkCanvas(560, 560), x = c.getContext('2d'); x.filter = 'blur(11px)'; gdGlass(x, 170, 460, 2.5, 0, '#a8342a', 0.55); GD.fg = c; } ctx.drawImage(GD.fg, -90, 1360, 560, 560); });
}
// ---------------------------------------------------------------- a portrait: the boy alone, close
function portrait(ctx, t, o) {
    const B = gaBoy(t), sm = o.s; gsSoftRoom(ctx, t, o.cam); const x = o.x + 5 * Math.sin(t * 0.9), y = o.eye + 224 * sm - 3 * B.sl * sm, P = Object.assign({}, B, { h: 900, L: { w: [-250, 560], bend: 1, z: 'back', hand: {} }, R: { w: [250, 560], bend: -1, z: 'back', hand: {} } });
    gzPerson(ctx, 'boy', x, y, sm, P, GZ_LT.near, t); gsMotes(ctx, t, 16, 0.45);
}
shot(0, gb(8), (ctx, u, t) => { const k = smooth(clamp(u / 3.6)) * 0.55 + u / 3.53 * 0.45; portrait(ctx, t, { x: lerp(536, 520, k), eye: lerp(640, 612, k), s: lerp(3.2, 3.62, k), cam: { x: 60 + 14 * k, y: -230, z: 2.3 + 0.12 * k } }); }, { post: { grade: 'rgba(255,150,80,0.10)', vig: 0.85 } });
shot(gb(8), gb(15), (ctx, u, t) => { const k = u / gb(7), hit = Math.exp(-u * 7); portrait(ctx, t, { x: 540, eye: lerp(938, 962, k) - 6 * hit, s: lerp(1.98, 2.1, k) + 0.12 * hit, cam: { x: 40 - 20 * k, y: -130, z: 1.7 + 0.1 * k } }); }, { post: { grade: 'rgba(120,90,140,0.14)', vig: 1 } });
shot(gb(15), gb(20), (ctx, u, t) => { const k = smooth(clamp(u / gb(5))); dinner(ctx, t, { x: lerp(-14, 6, k), y: lerp(-24, 0, k), z: lerp(1.16, 1.05, k), r: 0 }); }, { post: { grade: 'rgba(255,170,90,0.12)', vig: 0.55 } });
shot(gb(20), gb(24), (ctx, u, t) => { const k = u / gb(4); dinner(ctx, t, { x: lerp(-196, -178, k), y: lerp(-70, -78, k), z: lerp(1.66, 1.78, k), r: lerp(-0.012, 0, k) }, { fg: false }); }, { post: { grade: 'rgba(255,170,90,0.12)', vig: 0.6 } });
shot(gb(24), gb(28), (ctx, u, t) => { const k = u / gb(4); dinner(ctx, t, { x: lerp(262, 250, k), y: lerp(-104, -112, k), z: lerp(1.82, 1.96, k), r: lerp(0.01, 0, k) }, { fg: false }); }, { post: { grade: 'rgba(255,170,90,0.12)', vig: 0.6 } });
shot(gb(28), gb(30), (ctx, u, t) => { const k = u / gb(2); dinner(ctx, t, { x: 0, y: lerp(-22, -34, k), z: lerp(1.12, 1.18, k), r: 0 }); }, { post: { grade: 'rgba(255,170,90,0.12)', vig: 0.55 } });
shot(gb(30), gb(32), (ctx, u, t) => { const k = smooth(u / gb(2)); dinner(ctx, t, { x: lerp(0, 4, k), y: lerp(-52, -66, k), z: lerp(1.13, 1.27, k), r: lerp(0, 0.01, k) }, { fg: false, dim: 0.42 * k }); }, { post: { grade: 'rgba(70,70,130,0.20)', vig: 0.85 } });
shot(gb(32), 15.0001, (ctx, u, t) => { const k = u / 0.9; dinner(ctx, t, { x: lerp(3, 6, k), y: lerp(62, 56, k), z: lerp(2.72, 2.95, k), r: 0 }, { fg: false, blur: true, dim: 0.62 }); }, { post: { grade: 'rgba(60,66,130,0.24)', vig: 0.95 } });
