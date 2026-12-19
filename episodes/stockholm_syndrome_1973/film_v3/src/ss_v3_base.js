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
SS.partner = { name: 'partner', v2: true, skin: TT_SKIN.partner, hair: 'long70m', hairCol: '#8a6838', female: false, w: 0.96, jawW: 1.12, chin: 1.14,
    eyeS: 0.88, noseW: 1.08, lipT: 0.8, age: 0.32, neck: 1.06, iris: '#6a8090', seed: 351, browW: 1.25, foreheadK: 0.5, rugged: 0.55, stubble: 0.6,
    top: 'leather70', leather: '#4e6680', shirtCol: '#d8cfb4', foldK: 0.6 };
// 'long70m': sandy hair in a centre part, swept off the forehead to the sides, over the ears to the jaw and the
// collar, the ends a little uneven (the partner)
function ssLong70mBack(ctx, P, e, Lt, t) {
    const fx = k => clamp(e.yaw || 0, -0.5, 0.5) * k * 3.0, sw = fbm(t * 0.55, (P.seed || 1) * 2) * 6 + (e.hairLag || 0) * 22 + (e.hairSwing || 0) * 50;
    ssBackMass(ctx, P, [[-150 + fx(-10), -180], [-182 + fx(-8), -60], [-190, 60], [-188 + sw * 0.6, 150], [-166 + sw, 204], [-90 + sw, 222], [0 + sw, 226], [90 + sw, 222], [166 + sw, 204], [188 + sw * 0.6, 150], [190, 60], [182 + fx(-8), -60], [150 + fx(-10), -180], [0, -270]], Lt, { dark: 0.2 });
}
function ssLong70mHair(ctx, P, e, Lt, t, fx) {
    const sd0 = P.seed || 1, sw = fbm(t * 0.55, sd0 * 2) * 6 + (e.hairLag || 0) * 20 + (e.hairSwing || 0) * 50, bob = e.hairBounce || 0;
    const GO = [[0, -318], [70, -312], [128, -284], [166, -226], [184, -152], [190, -72], [190, 8], [190, 78], [196, 136], [210, 170]];
    const GI = [[0, -214], [44, -210], [86, -192], [116, -154], [130, -104], [134, -44], [136, 24], [140, 84], [152, 132], [176, 166]];
    const side = (sd, a) => { const m = (P_, isIn) => P_.map(([x, y], i) => [i === 0 ? x : sd * x, y + (sd < 0 && isIn && i > 1 && i < 5 ? a : 0)]);
        return { sd, gi: ssGuide(m(GI, true), sd, true, e, fx, sw * (sd > 0 ? 0.9 : 1), bob, { free: 20 }), go: ssGuide(m(GO, false), sd, false, e, fx, sw * (sd > 0 ? 0.9 : 1), bob, { free: 20 }), jag: [0.2, 0.7, 6, 2.6], jagOut: [0.55, 1, 7, 2.8] }; };
    ssShell(ctx, P, e, Lt, t, fx, { sides: [side(1, 0), side(-1, 5)], sub: 6, tips: { n: 8, depth: 15 }, strands: 170, clumps: 12, locks: 8, fly: 6, shadowK: 0.36,
        sheens: [[0.12, 0.06, 0.22, 1.02, 1.0], [0.36, 0.05, -0.02, 0.66, 0.7], [0.66, 0.06, 0.05, 0.92, 0.45]] });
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
