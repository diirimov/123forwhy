// ============================================================================
// STOCKHOLM SYNDROME — 1973 · the full film (V3): the shared base for the 15–60 s section files
//   * the second criminal (SS.partner): the prisoner the police delivered to the bank on the first afternoon. An
//     original, fictionalised design (no likeness of the real man): taller and leaner than the gunman, longer
//     sandy hair, no moustache, a few days' stubble, a cream open-collar shirt under a faded denim jacket.
//   * SS.gunmanShirt: the gunman after he gave his jacket away (25.45 s on): the mustard dagger-collar shirt alone.
//   * ssV3Day(t): the story clock (which day of the six it is, how worn everybody looks) so that every section
//     agrees on stubble, fatigue, hair and light.
//   * ssV3Cast(name, t): a cast entry with that day's stubble / fatigue applied.
// Section files (each claims its range with ssSection and registers shots with shot2):
//   ss_v3_e.js 15.00–21.82 captivity · ss_v3_f.js 21.82–29.09 the jacket · ss_v3_g.js 29.09–36.36 trust ·
//   ss_v3_h.js 36.36–45.45 the reversal · ss_v3_i.js 45.45–52.73 the rescue · ss_v3_j.js 52.73–60.00 the ending
// ============================================================================
'use strict';
TT_SKIN.partner = { base: '#e4b896', dark: '#7a4a32', light: '#f6d6b8', lip: '#b06a60', lipL: '#c88a80', gum: '#c88080' };
SS.partner = { name: 'partner', v2: true, skin: TT_SKIN.partner, hair: 'long70m', hairCol: '#86673a', female: false, w: 0.97, jawW: 1.16, chin: 1.18,
    eyeS: 0.8, eyeH: 0.84, noseW: 1.16, lipT: 0.74, age: 0.4, neck: 1.1, iris: '#6c7a64', seed: 351, browW: 1.38, foreheadK: 0.6, rugged: 0.85, stubble: 0.35,
    beard: 0.7, beardCol: '#6a4a2a', sideburns: 0, moustache: 0.8, moCol: '#6a4a2a', top: 'leather70', leather: '#4e6680', shirtCol: '#d8cfb4', foldK: 0.6 };
// a short, full 70s beard (the partner): jaw, chin and cheeks to the cheekbone line, joined to the sideburns and the
// moustache; drawn under the mouth (the lips sit on top), a soft edge on the cheeks, short hairs combed down
function ssBeard(ctx, P, e, fx) {
    const k = P.beard; if (!k) return; const j = clamp(e.jaw || 0), bc = P.beardCol || _dk(P.hairCol, 0.2), lx = 0.5, r = rngFrom((P.seed || 1) * 7), w = P.w, chinY = 200 + 40 * j;
    const out = [[-138 * w + fx(10), 10], [-139 * w + fx(8), 76], [-126 * w + fx(12), 150], [-90 + fx(18), chinY - 12], [fx(22), chinY + 10], [90 + fx(18), chinY - 12], [126 * w + fx(12), 150], [139 * w + fx(8), 76], [138 * w + fx(10), 10]];
    const inn = [[120 * w + fx(14), 12], [110 * w + fx(20), 56], [86 + fx(30), 88], [52 + fx(44), 98], [fx(46), 100], [-52 + fx(44), 98], [-86 + fx(30), 88], [-110 * w + fx(20), 56], [-120 * w + fx(14), 12]];
    const path = () => { ctx.beginPath(); smoothPath(ctx, out.concat(inn), true, 0.45); };
    ctx.save(); ctx.globalAlpha = k;
    ctx.save(); ctx.filter = 'blur(5px)'; path(); ctx.fillStyle = col(bc, 0.55); ctx.fill(); ctx.restore();
    ctx.save(); ctx.filter = 'blur(1.6px)'; path(); ctx.fillStyle = lg(ctx, 0, 0, 0, chinY + 10, [[0, col(bc, 0.55)], [0.35, col(bc, 0.85)], [1, col(_dk(bc, 0.2), 0.95)]]); ctx.fill(); ctx.restore();
    ctx.save(); path(); ctx.clip(); ctx.lineCap = 'round';
    ctx.fillStyle = rg(ctx, 0, chinY - 40, 10, 120, [[0, col(_lt(bc, 0.2), 0.25)], [1, col(_lt(bc, 0.2), 0)]]); ctx.fillRect(-200, 40, 400, 240);   // the chin's rounded light
    for (let q = 0; q < 420; q++) { const u = r() * 2 - 1, x = u * 150 * w + fx(20), y = lerp(-6, chinY + 6, r()), a = Math.PI / 2 + u * 0.45 + (r() - 0.5) * 0.4, L = 6 + r() * 7;
        ctx.strokeStyle = r() < 0.25 ? col(_lt(bc, 0.35), 0.28) : col(_dk(bc, 0.35), 0.4); ctx.lineWidth = 0.9 + r() * 0.8;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); ctx.stroke(); }
    ctx.restore();
    // a few hairs breaking the outer edge under the jaw
    for (let q = 0; q < 60; q++) { const u = q / 59, i = Math.min(out.length - 2, Math.floor(u * (out.length - 1))), f = u * (out.length - 1) - i, x = lerp(out[i][0], out[i + 1][0], f), y = lerp(out[i][1], out[i + 1][1], f);
        ctx.strokeStyle = col(_dk(bc, 0.25), 0.4); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x + (r() - 0.5) * 4, y + 4 + r() * 5); ctx.stroke(); }
    ctx.restore();
}
{ const _h3 = ttHair; ttHair = function (ctx, P, e, Lt, t, fx) { if (P.v2 && P.beard) ssBeard(ctx, P, e, fx); return _h3(ctx, P, e, Lt, t, fx); }; }
// 'long70m': sandy hair in a centre part, swept off the forehead to the sides, over the ears to the jaw and the
// collar, the ends a little uneven (the partner)
function ssLong70mBack(ctx, P, e, Lt, t) {
    const fx = k => clamp(e.yaw || 0, -0.5, 0.5) * k * 3.0, sw = fbm(t * 0.55, (P.seed || 1) * 2) * 6 + (e.hairLag || 0) * 22 + (e.hairSwing || 0) * 50;
    ssBackMass(ctx, P, [[-150 + fx(-10), -180], [-182 + fx(-8), -60], [-190, 60], [-188 + sw * 0.6, 150], [-166 + sw, 204], [-90 + sw, 222], [0 + sw, 226], [90 + sw, 222], [166 + sw, 204], [188 + sw * 0.6, 150], [190, 60], [182 + fx(-8), -60], [150 + fx(-10), -180], [0, -270]], Lt, { dark: 0.2 });
}
function ssLong70mHair(ctx, P, e, Lt, t, fx) {
    // dark-blond 70s hair to the collar: a side part on his right, a loose fringe swept across the forehead to his left
    // (it breaks the dome), wavy uneven ends over the ears; asymmetric like the gunman's shag, but longer and lighter
    const sd0 = P.seed || 1, sw = fbm(t * 0.55, sd0 * 2) * 6 + (e.hairLag || 0) * 20 + (e.hairSwing || 0) * 50, bob = e.hairBounce || 0;
    const GOL = [[-44, -328], [-104, -310], [-152, -266], [-182, -198], [-192, -120], [-192, -40], [-192, 36], [-198, 96], [-214, 136], [-236, 160]];
    const GIL = [[-44, -214], [-80, -206], [-108, -184], [-124, -150], [-132, -104], [-134, -44], [-136, 18], [-142, 78], [-160, 122], [-190, 150]];
    const GOR = [[-44, -328], [30, -334], [104, -316], [158, -268], [188, -196], [198, -116], [198, -36], [198, 40], [206, 100], [228, 144]];
    const GIR = [[-44, -214], [6, -188], [54, -160], [94, -132], [122, -100], [134, -58], [138, 0], [144, 58], [160, 108], [188, 140]];
    const L_ = { sd: -1, gi: ssGuide(GIL, -1, true, e, fx, sw, bob, { free: 18 }), go: ssGuide(GOL, -1, false, e, fx, sw, bob, { free: 18 }), jag: [0.25, 0.8, 7, 2.6], jagOut: [0.5, 1, 9, 2.6] };
    const R = { sd: 1, gi: ssGuide(GIR, 1, true, e, fx, sw * 0.9, bob, { free: 18 }), go: ssGuide(GOR, 1, false, e, fx, sw * 0.9, bob, { free: 18 }), jag: [0.1, 0.62, 5, 2.4], jagOut: [0.5, 1, 9, 2.6] };
    ssShell(ctx, P, e, Lt, t, fx, { sides: [R, L_], sub: 6, tips: { n: 9, depth: 17 }, strands: 180, clumps: 14, locks: 9, fly: 7, shadowK: 0.4,
        sheens: [[0.12, 0.06, 0.2, 1.02, 1.0], [0.38, 0.05, -0.02, 0.7, 0.65], [0.7, 0.06, 0.06, 0.92, 0.45]] });
}
SS_HAIR.long70m = ssLong70mHair;
{ const _bu3 = ttBust; ttBust = function (ctx, P, e, Lt, t, o = {}) {
    if (P.v2 && !o.noBackHair && P.hair === 'long70m') ssLong70mBack(ctx, P, e, Lt, t);
    return _bu3(ctx, P, e, Lt, t, o); }; }
SS.gunmanShirt = Object.assign({}, SS.gunmanBare, { name: 'gunmanShirt', jacketOff: true });   // cv_torso2 leather70 + jacketOff: the striped mustard dagger-collar shirt alone
// the story clock: film time -> day (1..6) and wear (0 fresh .. 1 the sixth day)
function ssV3Day(t) {
    const K = [[15.0, 1, 0.0], [21.8, 1, 0.12], [29.1, 2, 0.3], [36.4, 4, 0.62], [45.45, 6, 0.85], [52.7, 6, 1.0]];
    let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++;
    const a = K[i], b = K[Math.min(i + 1, K.length - 1)], u = b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0])) : 0;
    return { day: a[1], wear: lerp(a[2], b[2], u) };
}
function ssV3Cast(name, t, add) {
    const P = Object.assign({}, SS[name]), d = ssV3Day(t), w = d.wear;
    if (name === 'gunman' || name === 'gunmanBare' || name === 'gunmanShirt') P.stubble = lerp(0.45, 0.85, w);
    if (name === 'partner') P.stubble = lerp(0.5, 0.9, w);
    if (name === 'sven') P.stubble = lerp(0.0, 0.6, w);
    P.wear = w;   // section files read P.wear for eye bags, hair loosened, a crumpled collar
    return Object.assign(P, add || {});
}
