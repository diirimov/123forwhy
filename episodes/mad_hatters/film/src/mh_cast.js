// ============================================================================
// THE MAD HATTERS · the cast (fictional: they stand for the documented hatters of Danbury, Connecticut).
//   the hatter    32 in 1880s Danbury; chestnut, slightly wavy hair swept back from a side parting; a curled
//                 (waxed handlebar) moustache; expressive brows; warm brown eyes; a slightly prominent nose with a
//                 bump; white shirt with rolled sleeves, dark burgundy waistcoat with a brass watch chain, leather
//                 bib apron; a black top hat outdoors. Four stages: healthy, early, advanced, years later.
//   his daughter  ~6 (and later grown up): dark honey-auburn hair worn loose to the shoulders, her father's brown
//                 eyes, freckles; a moss-green dress with a cream pinafore; her signature: the little handmade hat
//                 with the red ribbon.
//   townspeople   1880s Americans: men in frock coats / sack suits with bowlers and top hats, women in bustle
//                 dresses and bonnets, workers in shirtsleeves and caps (seeded, both sexes, ages, builds).
// Engine: the Tetanus / Black Death face and body (tt_face.js, tt_body.js), extended here by patching four
// functions: ttHair (the wavy and the long-loose styles + hats), ttHairBack (long hair), ttBeard (the curled
// moustache) and ttBust (the Victorian waistcoat / dress busts).
// ============================================================================
'use strict';
const MH_SKIN = {
    hatter: { base: '#dca783', dark: '#6e402c', light: '#f6d2b2', lip: '#a86a5c', lipL: '#c88c7c', gum: '#c87a78' },
    hatterSick: { base: '#cfa88e', dark: '#5e3e32', light: '#ead0bc', lip: '#a07a76', lipL: '#b89490', gum: '#b88080' },
    hatterOld: { base: '#cba08a', dark: '#5a3a2e', light: '#e8c8b4', lip: '#987068', lipL: '#b08a80', gum: '#b07878' },
    girl:   { base: '#efc4a8', dark: '#8a5442', light: '#fde6d4', lip: '#c86a66', lipL: '#e49890', gum: '#d89090' },
    woman:  { base: '#e6b99c', dark: '#7c4c3a', light: '#fcdcc6', lip: '#b8625c', lipL: '#d88a82', gum: '#d08886' },
};
const MH_HAIR = '#5c331a';       // chestnut
const MH_GIRL_HAIR = '#7a4220';  // honey-auburn
// stage: 1 healthy, 2 early poisoning, 3 advanced, 4 years later. The identity parameters never change; only
// complexion, eyes (bags, hooded lids), weight (gaunt), grey strands and age move.
function mhHatter(stage = 1, o = {}) {
    const k = stage - 1;
    const P = { name: 'hatter', hatter: true, skin: stage >= 4 ? MH_SKIN.hatterOld : stage >= 3 ? MH_SKIN.hatterSick : MH_SKIN.hatter,
        hair: 'wavy', hairCol: MH_HAIR, grey: [0, 0, 0.05, 0.55][k], female: false,
        w: 0.98, jawW: 1.04, chin: 1.08, eyeS: 1.02, eyeH: [0.98, 0.92, 0.84, 0.8][k], eyeTilt: -0.15, lidHood: [0, 0.2, 0.45, 0.6][k], eyeBag: [0, 0.35, 0.8, 0.9][k],
        noseW: 1.06, noseLong: 0.7, noseBump: 0.55, lipT: 0.92, age: [0.3, 0.32, 0.36, 0.72][k], gaunt: [0, 0.1, 0.35, 0.45][k], neck: 1.05,
        iris: '#6b3d1c', browW: 1.45, earS: 1.02, stubble: [0.22, 0.3, 0.55, 0.35][k], moustache: 1, handlebar: 1, seed: 201, asymSide: -1, teethIrr: 0.8,
        dryLips: stage >= 3 ? 0.6 : 0, outfit: 'hatter', stage };
    return Object.assign(P, o);
}
function mhGirl(o = {}) {
    return Object.assign({ name: 'daughter', girl: true, skin: MH_SKIN.girl, hair: 'long', hairCol: MH_GIRL_HAIR, female: true, child: true,
        w: 1.0, jawW: 0.83, chin: 0.84, eyeS: 1.18, eyeTilt: -0.25, noseW: 0.84, noseLong: 0.2, lipT: 1.0, age: 0, neck: 0.78,
        iris: '#6b3d1c', freckles: 0.55, seed: 233, collar: '#4e6a4a', outfit: 'girl', redHat: 1 }, o);
}
// ---------------------------------------------------------------- expressions for this film
Object.assign(TT_EX, {
    proud:    { smile: 0.75, cheek: 0.6, squint: 0.25, browUp: 0.2, lookY: 0.1 },
    tender:   { smile: 0.55, cheek: 0.45, browUp: 0.35, browIn: 0.15, squint: 0.15 },
    focus:    { browDown: 0.3, browIn: 0.35, squint: 0.2, press: 0.3, lookY: 0.45 },
    tired:    { open: 0.62, browIn: 0.35, browUp: 0.2, lookY: 0.15, press: 0.2, frown: 0.2, pallor: 0.25 },
    strainH:  { open: 0.8, browIn: 0.85, browDown: 0.35, press: 0.7, frown: 0.45, flare: 0.4, clench: 0.4, lookY: 0.4, pallor: 0.25, sweat: 0.35 },
    alarm:    { open: 1.15, wide: 0.6, browUp: 0.85, browIn: 0.7, jaw: 0.12, flare: 0.4, pallor: 0.25, sweat: 0.4, lookY: 0.55 },
    delight:  { smile: 1, cheek: 0.7, jaw: 0.16, squint: 0.35, browUp: 0.4, flush: 0.35 },
});
// ---------------------------------------------------------------- mercurial tremor (erethism, "the hatter's shakes")
// A coarse intention tremor (~4-7 Hz) that grows when the hand tries to do something precise, in bursts, with
// localized twitches: fingers and wrist, eyelid, lips. Each finger has its own phase. All pure functions of t.
function mhTrem(t, f, seed) { return Math.sin(TAU * f * t + seed) * 0.6 + Math.sin(TAU * f * 1.73 * t + seed * 2.1) * 0.3 + (fbm(t * f * 0.9, seed) - 0.5) * 0.9; }
// k: amount 0..1 (stage), intent: 0..1 (precise movement), burst envelope makes it come and go
function mhTremor(t, k, intent = 0, seed = 1) {
    const burst = 0.55 + 0.45 * smooth(clamp(0.5 + 0.9 * (fbm(t * 0.7, seed + 9) - 0.5) * 2));
    const a = k * (0.35 + 0.65 * intent) * burst;
    return { wrist: a * mhTrem(t, 5.2, seed) * 0.06, wristY: a * mhTrem(t, 4.6, seed + 3) * 5,
        fingers: [0, 1, 2, 3, 4].map(i => a * mhTrem(t, 5.6 + i * 0.37, seed + i * 7) * 0.14), a };
}
// eyelid twitch: short myokymia bursts of the lower/upper lid on one side (returns 0..1 closure of that lid)
function mhLidTwitch(t, k, times = [], side = 1) {
    let v = 0;
    for (const t0 of times) { const x = t - t0; if (x > -0.01 && x < 0.32) v = Math.max(v, (0.55 + 0.45 * Math.sin(x * 70)) * Math.exp(-x / 0.12) * (x < 0.015 ? x / 0.015 : 1)); }
    v += k * 0.12 * Math.max(0, Math.sin(t * 23 + 1.3) * Math.sin(t * 3.1)) ;   // a background flutter
    return clamp(v);
}
// ---------------------------------------------------------------- hair: wavy (the hatter) and long loose (the girl)
const _mhHair0 = ttHair, _mhHairBack0 = ttHairBack, _mhBeard0 = ttBeard, _mhBust0 = ttBust;
function mhWaveStrands(ctx, P, hc, key, lx, fx, n, seed, partX) {
    const r = rngFrom(seed); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
        const sd = r() < 0.32 ? -1 : 1, span_ = sd < 0 ? 0.55 : 1.25, u = r();
        const x0 = partX + sd * (2 + r() * 10), y0 = lerp(-276, -196, Math.pow(r(), 0.7));
        const ex = partX + sd * (100 + 80 * span_) * (0.65 + 0.45 * r()), ey = lerp(-210, 10, u);
        const amp = 10 + r() * 9, ph = r() * TAU, light = r() < 0.32 && sd * lx > -0.3;
        ctx.strokeStyle = light ? col(tint(hc, 0.34), 0.18 + r() * 0.2) : col(shade(hc, 0.4), 0.2 + r() * 0.28); ctx.lineWidth = 0.8 + r() * 1.4;
        ctx.beginPath(); ctx.moveTo(x0, y0);
        for (let q = 1; q <= 10; q++) { const v = q / 10, px = lerp(x0, ex, Math.pow(v, 0.8)) + Math.sin(v * 5.2 + ph) * amp * v * 0.5, py = lerp(y0, ey, v * v) - Math.sin(v * Math.PI) * 30 + Math.cos(v * 5.2 + ph) * amp * 0.35 * v; ctx.lineTo(px + fx(v * 6), py); }
        ctx.stroke();
    }
}
function mhHairWavy(ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol, lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0';
    const fall = fbm(t * 0.6, (P.seed || 1) * 3) * 4 + (e.hairLag || 0) * 22;
    const px = -58 + fx(6);
    // a full, swept-back mass with a soft wave over the brow on the long side and volume at the crown
    const pts = [[-156, -34], [-168, -150], [-134, -250], [-40, -298], [70, -292], [150, -236], [172, -136], [160, -36], [146, -60], [140, -118], [122, -162], [86, -178 + fall * 0.4], [44, -164 + fall * 0.6], [8, -174], [-30, -172], [-70, -176], [-108, -160], [-132, -120], [-142, -70]]
        .map(([x, y]) => [x + fx(y < -200 ? -14 : 6) + (x * fx(1) < 0 && Math.abs(x) > 100 ? fx(-16) * 1.3 : 0), y]);
    const path = () => smoothPath(ctx, pts, true, 0.85);
    ctx.save(); ctx.beginPath(); ctx.rect(-200, -200, 400, 120); ctx.clip(); ctx.translate(0, 12); ctx.globalAlpha = 0.3; ctx.filter = 'blur(6px)'; path(); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();
    ctx.save(); path(); ctx.clip();
    ctx.fillStyle = rg(ctx, lx * 80, -240, 10, 290, [[0, tint(hc, 0.16)], [0.65, hc], [1, shade(hc, 0.5)]]); ctx.fillRect(-220, -320, 440, 360);
    // broad wave bands (light and shade alternating), the thing that reads as "wavy" at any size
    for (let b = 0; b < 5; b++) {
        const y0 = -270 + b * 44;
        ctx.fillStyle = col(b % 2 ? shade(hc, 0.35) : tint(hc, 0.22), b % 2 ? 0.22 : 0.16 * (Lt.k ?? 1));
        ctx.beginPath(); ctx.moveTo(-200, y0);
        for (let x = -200; x <= 200; x += 20) ctx.lineTo(x + fx(4), y0 + Math.sin(x * 0.028 + b * 1.7) * 12 + (x - px) * 0.18);
        ctx.lineTo(200, y0 + 30); for (let x = 200; x >= -200; x -= 20) ctx.lineTo(x + fx(4), y0 + 24 + Math.sin(x * 0.028 + b * 1.7 + 0.6) * 12 + (x - px) * 0.18); ctx.closePath(); ctx.fill();
    }
    mhWaveStrands(ctx, P, hc, key, lx, fx, 300, (P.seed || 1) * 5, px);
    ctx.strokeStyle = col(shade(hc, 0.65), 0.7); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(px, -282); ctx.lineTo(px + 4, -176); ctx.stroke();   // the parting
    ctx.fillStyle = rg(ctx, lx * 60, -210, 4, 150, [[0, col(key, 0.14 * (Lt.k ?? 1))], [1, col(key, 0)]]); ctx.fillRect(-220, -320, 440, 360);
    ctx.fillStyle = lg(ctx, 0, -60, 0, -10, [[0, col(shade(hc, 0.6), 0)], [1, col(shade(hc, 0.6), 0.5)]]); ctx.fillRect(-220, -60, 440, 60);
    if (P.grey > 0.02) { const r2 = rngFrom(19); ctx.lineCap = 'round'; ctx.lineWidth = 1.5; for (let k = 0; k < 160; k++) { const qx = -160 + r2() * 320, qy = -280 + r2() * 250; ctx.strokeStyle = `rgba(222,218,210,${(0.25 + 0.3 * r2()) * P.grey})`; ctx.beginPath(); ctx.moveTo(qx, qy); ctx.quadraticCurveTo(qx + 12, qy + 10 + Math.sin(qx) * 6, qx + 18, qy + 30); ctx.stroke(); }
        // the temples go grey first
        for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, sd * 150, -80, 4, 90, [[0, `rgba(205,200,192,${0.5 * P.grey})`], [1, 'rgba(205,200,192,0)']]); ctx.fillRect(-220, -320, 440, 360); } }
    ctx.restore();
    // soft broken outer edge
    ctx.save(); ctx.filter = 'blur(2px)'; ctx.strokeStyle = col(hc, 0.5); ctx.lineWidth = 5; path(); ctx.stroke(); ctx.restore();
    // two wavy locks escaping onto the forehead on the long side (they bounce: hairLag)
    ctx.lineCap = 'round';
    const rr = rngFrom(77);
    for (const [x0, y0, x1, y1, w] of [[40, -196, 70, -126, 16], [86, -190, 104, -136, 11]]) {
        const sw = fall * 1.1;
        for (let q = 0; q < 8; q++) { const o = (q / 7 - 0.5) * w, ex_ = x1 + sw + fx(4) + (rr() - 0.5) * 6 - o * 0.2, ey_ = y1 - rr() * 10;
            ctx.globalAlpha = 0.85; ctx.strokeStyle = q % 3 ? shade(hc, 0.05 + rr() * 0.14) : tint(hc, 0.2); ctx.lineWidth = 2 + rr() * 2;
            ctx.beginPath(); ctx.moveTo(x0 + o + fx(-6), y0 - 8); ctx.bezierCurveTo(x0 + o + 26 + fx(-2), lerp(y0, y1, 0.3), x0 + o - 18, lerp(y0, y1, 0.7), ex_, ey_); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
    if (P.topHat) mhTopHatOnHead(ctx, P, e, Lt, t, fx);
}
function mhHairLong(ctx, P, e, Lt, t, fx) {   // the girl: middle parting, the hair tucked behind the ears and loose to the shoulders
    const hc = P.hairCol, lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0';
    const fall = fbm(t * 0.7, (P.seed || 1) * 3) * 4 + (e.hairLag || 0) * 20;
    const pts = [[-152, 0], [-166, -130], [-122, -240], [0, -272], [122, -240], [166, -130], [152, 0], [136, -30], [128, -100], [96, -146], [46, -166], [6, -160], [-40, -166], [-94, -148], [-128, -100], [-138, -30]].map(([x, y]) => [x + fx(y < -200 ? -12 : 4), y]);
    ctx.save(); smoothPath(ctx, pts, true, 0.85); ctx.clip();
    ctx.fillStyle = rg(ctx, lx * 80, -230, 10, 270, [[0, tint(hc, 0.18)], [0.7, hc], [1, shade(hc, 0.5)]]); ctx.fillRect(-220, -320, 440, 360);
    const r = rngFrom((P.seed || 1) * 3); ctx.lineCap = 'round';
    for (let i = 0; i < 240; i++) { const sd = i % 2 ? 1 : -1, x0 = fx(4) + sd * r() * 6, y0 = -266 + r() * 20, ex = sd * (120 + r() * 50), ey = -60 + r() * 80, ph = r() * TAU;
        ctx.strokeStyle = r() < 0.3 ? col(tint(hc, 0.35), 0.25) : col(shade(hc, 0.4), 0.3); ctx.lineWidth = 0.8 + r() * 1.2; ctx.beginPath(); ctx.moveTo(x0, y0);
        for (let q = 1; q <= 8; q++) { const v = q / 8; ctx.lineTo(lerp(x0, ex, v) + Math.sin(v * 4 + ph) * 6 * v, lerp(y0, ey, Math.pow(v, 1.4)) - Math.sin(v * Math.PI) * 40); } ctx.stroke(); }
    ctx.fillStyle = rg(ctx, lx * 60, -210, 4, 140, [[0, col(key, 0.16 * (Lt.k ?? 1))], [1, col(key, 0)]]); ctx.fillRect(-220, -320, 440, 360);
    ctx.strokeStyle = col(shade(hc, 0.6), 0.7); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(fx(4), -270); ctx.lineTo(fx(4), -162); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.filter = 'blur(2px)'; ctx.strokeStyle = col(hc, 0.5); ctx.lineWidth = 5; smoothPath(ctx, pts, true, 0.85); ctx.stroke(); ctx.restore();
    if (P.redHat && (e.hat ?? 1) > 0.01) mhGirlHatOnHead(ctx, P, e, Lt, t, fx);
}
function mhHairLongBack(ctx, P, e, Lt, t, fx) {   // the long hair behind the shoulders, swinging (hairLag) with soft waves
    const hc = P.hairCol, sw = (e.hairLag || 0) * 34 + fbm(t * 0.8, 7) * 5, lx = Lt.x ?? 0.5;
    for (const sd of [-1, 1]) {
        const pts = [[sd * 120, -200], [sd * 168, -100], [sd * 176 + sw * 0.3, 60], [sd * 186 + sw * 0.7, 200], [sd * 170 + sw, 330], [sd * 120 + sw, 360], [sd * 108 + sw * 0.6, 240], [sd * 116, 80], [sd * 104, -60]];
        smoothPath(ctx, pts, true, 0.8); ctx.fillStyle = lg(ctx, sd * 100, 0, sd * 190, 0, [[0, shade(hc, 0.45)], [0.5, sd * lx > 0 ? tint(hc, 0.1) : hc], [1, shade(hc, 0.4)]]); ctx.fill();
        ctx.save(); smoothPath(ctx, pts, true, 0.8); ctx.clip(); const r = rngFrom(sd + 40); ctx.lineCap = 'round';
        for (let k = 0; k < 60; k++) { const x0 = sd * (110 + r() * 70), ph = r() * TAU; ctx.strokeStyle = r() < 0.35 ? col(tint(hc, 0.3), 0.35) : col(shade(hc, 0.45), 0.4); ctx.lineWidth = 1 + r() * 1.5; ctx.beginPath(); ctx.moveTo(x0, -160);
            for (let q = 1; q <= 10; q++) { const v = q / 10; ctx.lineTo(x0 + Math.sin(v * 7 + ph) * 8 + sw * v, -160 + v * 510); } ctx.stroke(); }
        ctx.restore();
    }
}
ttHair = function (ctx, P, e, Lt, t, fx) {
    if (P.hair === 'wavy') return mhHairWavy(ctx, P, e, Lt, t, fx);
    if (P.hair === 'long') return mhHairLong(ctx, P, e, Lt, t, fx);
    _mhHair0(ctx, P, e, Lt, t, fx);
    if (P.topHat) mhTopHatOnHead(ctx, P, e, Lt, t, fx);
    if (P.bowler) mhBowlerOnHead(ctx, P, e, Lt, t, fx);
    if (P.bonnet) mhBonnetOnHead(ctx, P, e, Lt, t, fx);
};
ttHairBack = function (ctx, P, e, Lt, t, fx) {
    if (P.hair === 'long') return mhHairLongBack(ctx, P, e, Lt, t, fx);
    return _mhHairBack0(ctx, P, e, Lt, t, fx);
};
// ---------------------------------------------------------------- the curled moustache (waxed handlebar)
function mhHandlebar(ctx, P, e, fx) {
    const hc = shade(P.hairCol, 0.08), sm = clamp(e.smile), rs = clamp(e.risus), mx = fx(46), up = 6 * sm;
    const lip = (e.lipTrem || 0) * 3;   // the upper lip trembles a little (advanced stage)
    ctx.save(); ctx.globalAlpha = P.moustache;
    for (const sd of [-1, 1]) {
        // the body: thick at the philtrum, tapering along the upper lip, then sweeping out past the corner and curling up
        const y0 = 94 + lip * sd, wE = 70 + 14 * sm;
        const body = [[mx + sd * 4, y0 - 8], [mx + sd * 34, y0 - 6 - up * 0.3], [mx + sd * wE, y0 + 8 - up], [mx + sd * (wE + 26), y0 + 2 - up * 1.4], [mx + sd * (wE + 40), y0 - 20 - up * 1.4],
            [mx + sd * (wE + 30), y0 - 34 - up * 1.4], [mx + sd * (wE + 20), y0 - 26 - up], [mx + sd * (wE + 30), y0 - 18 - up], [mx + sd * (wE + 26), y0 - 6 - up], [mx + sd * wE, y0 + 22 - up * 0.7], [mx + sd * 40, y0 + 22 - up * 0.3], [mx + sd * 6, y0 + 16]];
        smoothPath(ctx, body, true, 0.55);
        ctx.fillStyle = rg(ctx, mx + sd * 30, y0, 4, 110, [[0, tint(hc, 0.12)], [0.6, hc], [1, shade(hc, 0.45)]]); ctx.fill();
        ctx.save(); smoothPath(ctx, body, true, 0.55); ctx.clip(); const r = rngFrom(sd + 300); ctx.lineCap = 'round';
        for (let k = 0; k < 70; k++) { const u = r(), x0 = mx + sd * (6 + u * (wE + 20)), y0_ = y0 - 6 + r() * 26 - u * up; ctx.strokeStyle = r() < 0.35 ? col(tint(hc, 0.35), 0.45) : col(shade(hc, 0.5), 0.45); ctx.lineWidth = 1.1 + r() * 1.2; ctx.beginPath(); ctx.moveTo(x0, y0_); ctx.quadraticCurveTo(x0 + sd * 10, y0_ + 2, x0 + sd * 18, y0_ - 2 - u * 6); ctx.stroke(); }
        // a waxed sheen along the top of the curl
        ctx.strokeStyle = 'rgba(255,230,200,0.22)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx + sd * 20, y0 - 4); ctx.quadraticCurveTo(mx + sd * (wE - 4), y0 + 4 - up, mx + sd * (wE + 30), y0 - 10 - up * 1.4); ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = col(shade(hc, 0.6), 0.55); ctx.lineWidth = 1.6; smoothPath(ctx, body, true, 0.55); ctx.stroke();
    }
    ctx.restore();
}
ttBeard = function (ctx, P, e, fx, chinY, jw) {
    if (P.handlebar) { const P2 = Object.assign({}, P, { moustache: 0 }); if (P.chops || P.beard) _mhBeard0(ctx, P2, e, fx, chinY, jw); return mhHandlebar(ctx, P, e, fx); }
    return _mhBeard0(ctx, P, e, fx, chinY, jw);
};
// ---------------------------------------------------------------- hats (face space: crown at y ~ -290, brow ~ -170)
function mhTopHatShape(ctx, w, h, brim, c, lx, key, o = {}) {   // drawn with the brim centre at (0,0)
    const g = lg(ctx, -w, 0, w, 0, [[0, shade(c, 0.6)], [0.5 + lx * 0.28, tint(c, 0.12)], [1, shade(c, 0.7)]]);
    // the crown (slightly flared to the top, a silk band)
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-w * 0.86, -6); ctx.lineTo(-w * 0.92, -h); ctx.quadraticCurveTo(0, -h - 16, w * 0.92, -h); ctx.lineTo(w * 0.86, -6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col(tint(c, 0.25), 0.55); ellipse(ctx, 0, -h - 2, w * 0.92, 16); ctx.fill();
    ctx.fillStyle = col(key, 0.16); ctx.fillRect(-w * 0.86 + (0.5 + lx * 0.28) * w * 1.72 - 14, -h + 10, 18, h - 40);   // the silk sheen line
    ctx.fillStyle = o.band || shade(c, 0.35); ctx.fillRect(-w * 0.86, -46, w * 1.72, 34);
    // the brim, curled up at the sides
    ctx.fillStyle = lg(ctx, -brim, 0, brim, 0, [[0, shade(c, 0.6)], [0.5 + lx * 0.25, tint(c, 0.08)], [1, shade(c, 0.7)]]);
    ctx.beginPath(); ctx.moveTo(-brim, -22); ctx.quadraticCurveTo(-brim * 0.9, 10, 0, 14); ctx.quadraticCurveTo(brim * 0.9, 10, brim, -22); ctx.quadraticCurveTo(brim * 0.8, -4, 0, -6); ctx.quadraticCurveTo(-brim * 0.8, -4, -brim, -22); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(10,6,4,0.6)'; ctx.lineWidth = 2.5; ctx.stroke();
}
function mhTopHatOnHead(ctx, P, e, Lt, t, fx) {
    ctx.save(); ctx.translate(fx(-6), -196); ctx.rotate(-0.05);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, 0, 30, 160, 26); ctx.fill();   // the hat's shadow on the brow
    mhTopHatShape(ctx, 140, 250, 196, P.hatCol || '#18141a', Lt.x ?? 0.5, Lt.key || '#ffe0b0');
    ctx.restore();
}
function mhBowlerOnHead(ctx, P, e, Lt, t, fx) {
    const c = P.hatCol || '#2a2018', lx = Lt.x ?? 0.5;
    ctx.save(); ctx.translate(fx(-6), -190);
    ctx.fillStyle = lg(ctx, -150, 0, 150, 0, [[0, shade(c, 0.55)], [0.5 + lx * 0.3, tint(c, 0.12)], [1, shade(c, 0.6)]]);
    ctx.beginPath(); ctx.moveTo(-140, -4); ctx.bezierCurveTo(-150, -150, 150, -150, 140, -4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(c, 0.3); ctx.fillRect(-140, -34, 280, 26);
    ctx.fillStyle = lg(ctx, -190, 0, 190, 0, [[0, shade(c, 0.6)], [0.5, c], [1, shade(c, 0.65)]]); ctx.beginPath(); ctx.ellipse(0, 0, 186, 26, 0, 0, TAU); ctx.fill();
    ctx.restore();
}
function mhBonnetOnHead(ctx, P, e, Lt, t, fx) {
    const c = P.hatCol || '#4a3a5a', lx = Lt.x ?? 0.5;
    ctx.save(); ctx.translate(fx(-4), -200);
    ctx.fillStyle = lg(ctx, -170, 0, 170, 0, [[0, shade(c, 0.5)], [0.5 + lx * 0.3, tint(c, 0.1)], [1, shade(c, 0.55)]]);
    ctx.beginPath(); ctx.moveTo(-176, 70); ctx.quadraticCurveTo(-190, -110, 0, -120); ctx.quadraticCurveTo(190, -110, 176, 70); ctx.quadraticCurveTo(120, -20, 0, -30); ctx.quadraticCurveTo(-120, -20, -176, 70); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.trim || '#c8b080'; ctx.beginPath(); ctx.ellipse(-90, -70, 40, 22, -0.4, 0, TAU); ctx.fill();
    ctx.restore();
}
// the little handmade hat with the red ribbon (the daughter's): a low rounded crown of tan felt, a soft brim, a
// red grosgrain band with a bow and two tails at the back-left (they flutter: e.hairLag)
function mhGirlHat(ctx, s, Lt, t, o = {}) {
    const lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0', felt = o.felt || '#c49a6a', red = o.red || '#c8202c', sw = (o.lag || 0) * 24 + Math.sin(t * 3 + 1) * 3 * (o.flutter ?? 1);
    ctx.save(); ctx.scale(s, s);
    // ribbon tails behind (back-left)
    for (const [dx, L_, a] of [[-118, 150, 0.25], [-96, 130, 0.55]]) {
        ctx.fillStyle = lg(ctx, dx, 0, dx - 20, L_, [[0, red], [1, shade(red, 0.45)]]);
        ctx.beginPath(); ctx.moveTo(dx, -40); ctx.bezierCurveTo(dx - 30 + sw * 0.3, 20, dx - 10 + sw * 0.7, L_ * 0.6, dx - 20 + sw, L_); ctx.lineTo(dx - 4 + sw, L_ - 22); ctx.lineTo(dx + 8 + sw, L_ + 4); ctx.bezierCurveTo(dx + 6 + sw * 0.7, L_ * 0.6, dx - 2 + sw * 0.3, 20, dx + 22, -40); ctx.closePath(); ctx.fill();
    }
    // brim (back half)
    ctx.fillStyle = shade(felt, 0.35); ctx.beginPath(); ctx.ellipse(0, 0, 210, 52, 0, Math.PI, TAU); ctx.fill();
    // crown
    ctx.fillStyle = lg(ctx, -140, 0, 140, 0, [[0, shade(felt, 0.45)], [0.5 + lx * 0.3, tint(felt, 0.14)], [1, shade(felt, 0.5)]]);
    ctx.beginPath(); ctx.moveTo(-132, -4); ctx.bezierCurveTo(-140, -150, 140, -150, 132, -4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(shade(felt, 0.5), 0.35); ctx.lineWidth = 2; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(-110 + k * 27, -10); ctx.quadraticCurveTo(-90 + k * 22, -80, -40 + k * 10, -112); ctx.stroke(); }   // the felt nap
    ctx.fillStyle = col(key, 0.14); ellipse(ctx, lx * 60, -96, 60, 18); ctx.fill();
    // the red band and bow
    ctx.fillStyle = lg(ctx, 0, -46, 0, -8, [[0, tint(red, 0.2)], [1, shade(red, 0.35)]]); ctx.beginPath(); ctx.moveTo(-134, -44); ctx.quadraticCurveTo(0, -56, 134, -44); ctx.lineTo(132, -8); ctx.quadraticCurveTo(0, -18, -132, -8); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(-96, -28); ctx.rotate(-0.15);
    for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, 0, 0, sd * 46, 0, [[0, shade(red, 0.3)], [0.6, tint(red, 0.15)], [1, shade(red, 0.2)]]); ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(sd * 20, -40, sd * 56, -34, sd * 52, -4); ctx.bezierCurveTo(sd * 56, 24, sd * 22, 30, 0, 0); ctx.fill(); }
    ctx.fillStyle = shade(red, 0.2); ellipse(ctx, 0, 0, 13, 15); ctx.fill(); ctx.restore();
    // brim (front half), soft and slightly turned down at the front
    ctx.fillStyle = lg(ctx, -210, 0, 210, 0, [[0, shade(felt, 0.5)], [0.5 + lx * 0.3, tint(felt, 0.08)], [1, shade(felt, 0.55)]]);
    ctx.beginPath(); ctx.ellipse(0, 0, 210, 52, 0, 0, Math.PI); ctx.quadraticCurveTo(-120, -10, 0, -14); ctx.quadraticCurveTo(120, -10, 210, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(shade(felt, 0.7), 0.5); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, 210, 52, 0, 0, Math.PI); ctx.stroke();
    ctx.restore();
}
function mhGirlHatOnHead(ctx, P, e, Lt, t, fx) {
    const h = e.hat ?? 1;   // 0..1: placed (a shot can lower it onto her head)
    ctx.save(); ctx.translate(fx(-4), -214 - (1 - h) * 260); ctx.rotate(-0.06 + (e.hatTilt || 0));
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, 0, 40, 150, 26); ctx.fill();
    mhGirlHat(ctx, 0.98, Lt, t, { lag: e.hairLag || 0 });
    ctx.restore();
}
// ---------------------------------------------------------------- busts: the hatter's waistcoat, the girl's dress
ttBust = function (ctx, P, e, Lt, t, o) {
    if (!P.hatter && !P.girl && !P.victorian) return _mhBust0(ctx, P, e, Lt, t, o);
    const S = P.skin, nk = 66 * P.neck, sh = -e.shoulders * 34, br = e.breath * 16, lx = Lt.x ?? 0.5;
    const shW = (P.child ? 250 : 340) * (P.female ? 0.95 : 1.08), top = 300 + sh - br;
    ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, shade(S.base, 0.35)], [0.5 + lx * 0.2, S.base], [1, shade(S.base, 0.4)]]);
    ctx.beginPath(); ctx.moveTo(-nk, 120); ctx.lineTo(-nk - 6, 300 + sh); ctx.lineTo(nk + 6, 300 + sh); ctx.lineTo(nk, 120); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rg(ctx, 0, 200, 4, 110, [[0, col(S.dark, 0.6)], [1, col(S.dark, 0)]]); ellipse(ctx, 0, 210 + 40 * e.jaw, 90, 60); ctx.fill();
    if (!P.female) { ctx.fillStyle = rg(ctx, 4, 226, 2, 20, [[0, col(S.light, 0.22)], [1, col(S.light, 0)]]); ellipse(ctx, 4, 228, 14, 20); ctx.fill(); }
    if ((P.age || 0) > 0.5) { const a = clamp((P.age - 0.5) / 0.5); ctx.strokeStyle = col(S.dark, 0.35 * a); ctx.lineWidth = 3; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(-nk + 6, 236 + k * 30); ctx.quadraticCurveTo(0, 248 + k * 30, nk - 6, 236 + k * 30); ctx.stroke(); } }
    const shoulders = (wid, lift = 0) => { ctx.beginPath(); ctx.moveTo(-nk - 4, 250 + sh * 0.6 - lift); ctx.quadraticCurveTo(-nk - 60, top + 10 - lift, -wid + 30, top + 40 - lift); ctx.quadraticCurveTo(-wid - 10, top + 70, -wid - 20, top + 220); ctx.lineTo(-wid - 20, 2600); ctx.lineTo(wid + 20, 2600); ctx.lineTo(wid + 20, top + 220); ctx.quadraticCurveTo(wid + 10, top + 70, wid - 30, top + 40 - lift); ctx.quadraticCurveTo(nk + 60, top + 10 - lift, nk + 4, 250 + sh * 0.6 - lift); ctx.closePath(); };
    const cloth = (c, wid = shW + 8) => { ctx.fillStyle = lg(ctx, -wid, 0, wid, 0, [[0, shade(c, 0.5)], [0.5 + lx * 0.25, c], [1, shade(c, 0.55)]]); shoulders(wid); ctx.fill(); ctx.strokeStyle = col(shade(c, 0.7), 0.6); ctx.lineWidth = 2.5; ctx.stroke(); };
    const rim = (wid) => { ctx.strokeStyle = col(Lt.rim || '#ffd8a0', 0.35 * (Lt.rimK ?? 0.6)); ctx.lineWidth = 6; ctx.beginPath(); const rsd = lx > 0 ? -1 : 1; ctx.moveTo(rsd * (nk + 4), 250 + sh * 0.6); ctx.quadraticCurveTo(rsd * (nk + 60), top + 10, rsd * (wid - 30), top + 40); ctx.quadraticCurveTo(rsd * (wid + 10), top + 70, rsd * (wid + 20), top + 220); ctx.stroke(); };
    const folds = (c, n, seed, a = 0.35) => { const r = rngFrom(seed); ctx.strokeStyle = col(shade(c, 0.6), a); ctx.lineWidth = 3; for (let k = 0; k < n; k++) { const sd = k % 2 ? 1 : -1, x0 = sd * (60 + r() * shW * 0.7); ctx.beginPath(); ctx.moveTo(x0, top + 60 + r() * 60); ctx.quadraticCurveTo(x0 + sd * 20, top + 220, x0 + sd * (10 + r() * 30), top + 420); ctx.stroke(); } };
    if (P.hatter) {
        // white shirt (a band collar with a turned-down soft collar, open at the throat, a loose black neck-tie),
        // the burgundy waistcoat (shawl lapels, brass buttons, a watch chain), the leather bib apron below the chest
        const shirt = P.stage >= 3 ? '#d8d0c0' : '#ece6da', wc = P.waist || '#5e1a24', lea = '#6a4428';
        cloth(shirt); folds(shirt, 10, 4, 0.3);
        ctx.fillStyle = lg(ctx, 0, top - 20, 0, top + 120, [[0, S.base], [1, shade(S.base, 0.35)]]); ctx.beginPath(); ctx.moveTo(-nk + 10, top - 26); ctx.lineTo(0, top + 110); ctx.lineTo(nk - 10, top - 26); ctx.closePath(); ctx.fill();
        for (const sd of [-1, 1]) { ctx.fillStyle = sd * lx > 0 ? tint(shirt, 0.3) : shade(shirt, 0.12); ctx.beginPath(); ctx.moveTo(sd * (nk - 2), top - 36); ctx.quadraticCurveTo(sd * (nk + 40), top - 30, sd * (nk + 66), top + 26); ctx.lineTo(sd * 22, top + 70); ctx.quadraticCurveTo(sd * 30, top + 10, sd * (nk - 14), top - 22); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col(shade(shirt, 0.55), 0.55); ctx.lineWidth = 2; ctx.stroke(); }
        // the neck-tie, loosely knotted (healthy: neat; ill: pulled loose)
        const loose = P.stage >= 3 ? 1 : 0; ctx.save(); ctx.translate(loose * 14, top + 34 + loose * 22); ctx.rotate(loose * 0.18);
        ctx.fillStyle = '#16101a'; ctx.beginPath(); ctx.moveTo(-18, -16); ctx.lineTo(18, -16); ctx.lineTo(12, 10); ctx.lineTo(-12, 10); ctx.closePath(); ctx.fill();
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(sd * 30, 70, sd * 18 + (sd > 0 ? 6 : -2), 150); ctx.lineTo(sd * 6, 150); ctx.quadraticCurveTo(sd * 10, 70, 0, 6); ctx.closePath(); ctx.fill(); }
        ctx.restore();
        // waistcoat: two fronts with shawl lapels meeting low on the chest
        for (const sd of [-1, 1]) {
            ctx.fillStyle = lg(ctx, sd * 30, 0, sd * (shW + 30), 0, [[0, sd * lx > 0 ? tint(wc, 0.12) : wc], [1, shade(wc, 0.55)]]);
            ctx.beginPath(); ctx.moveTo(sd * (nk + 16), top - 14); ctx.quadraticCurveTo(sd * 70, top + 150, sd * 8, top + 250); ctx.lineTo(sd * 8, 2600); ctx.lineTo(sd * (shW - 60), 2600); ctx.lineTo(sd * (shW - 60), top + 160); ctx.quadraticCurveTo(sd * (shW - 70), top + 40, sd * (nk + 70), top + 2); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = col(shade(wc, 0.7), 0.8); ctx.lineWidth = 3; ctx.stroke();
            ctx.strokeStyle = col(tint(wc, 0.3), 0.45); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(sd * (nk + 22), top - 4); ctx.quadraticCurveTo(sd * 78, top + 140, sd * 26, top + 240); ctx.stroke();   // the lapel edge
            const r = rngFrom(sd + 60); ctx.strokeStyle = col(shade(wc, 0.4), 0.18); ctx.lineWidth = 1; for (let k = 0; k < 40; k++) { const x0 = sd * (40 + r() * (shW - 100)), y0 = top + r() * 600; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + 2, y0 + 30); ctx.stroke(); }   // twill
        }
        for (let k = 0; k < 4; k++) { const by = top + 280 + k * 74; ctx.fillStyle = '#7a5a22'; ellipse(ctx, 18, by, 10, 10); ctx.fill(); ctx.fillStyle = '#e0c070'; ellipse(ctx, 15, by - 3, 5, 5); ctx.fill(); }
        // watch chain from a buttonhole to the pocket
        ctx.strokeStyle = '#d8b060'; ctx.lineWidth = 3; ctx.setLineDash([5, 3]); ctx.beginPath(); ctx.moveTo(18, top + 354); ctx.quadraticCurveTo(80, top + 430, 150, top + 390); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = shade(wc, 0.35); ctx.fillRect(110, top + 380, 90, 8);
        // the apron bib (leather, worn), from the chest down, its neck strap over the waistcoat
        ctx.strokeStyle = shade(lea, 0.15); ctx.lineWidth = 18; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * (nk + 30), top - 6); ctx.quadraticCurveTo(sd * (nk + 66), top + 200, sd * 150, top + 440); ctx.stroke(); }
        ctx.fillStyle = lg(ctx, -200, 0, 200, 0, [[0, shade(lea, 0.45)], [0.5 + lx * 0.25, tint(lea, 0.05)], [1, shade(lea, 0.5)]]);
        ctx.beginPath(); ctx.moveTo(-176, top + 430); ctx.lineTo(176, top + 430); ctx.lineTo(200, 2600); ctx.lineTo(-200, 2600); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(240,210,160,0.22)'; ctx.setLineDash([7, 7]); ctx.lineWidth = 2.5; ctx.strokeRect(-162, top + 446, 324, 700); ctx.setLineDash([]);
        const r = rngFrom(8); for (let k = 0; k < 9; k++) { ctx.fillStyle = `rgba(${k % 3 ? '30,16,8' : '170,90,30'},${0.12 + r() * 0.16})`; ellipse(ctx, -150 + r() * 300, top + 470 + r() * 260, 8 + r() * 30, 4 + r() * 12, r()); ctx.fill(); }   // stains (some orange: the carrot)
        rim(shW + 8);
    } else if (P.girl || P.child) {
        const dress = P.collar || '#4e6a4a'; cloth(dress); folds(dress, 6, 9);
        ctx.fillStyle = '#f2ece0'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, top - 6); ctx.quadraticCurveTo(sd * 30, top - 24, sd * (nk + 30), top - 10); ctx.quadraticCurveTo(sd * (nk + 50), top + 50, sd * 10, top + 56); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(120,100,80,0.4)'; ctx.lineWidth = 2; ctx.stroke(); }
        // the pinafore straps (cream, ruffled edge)
        for (const sd of [-1, 1]) { ctx.strokeStyle = '#ece2cc'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(sd * (nk + 36), top + 10); ctx.quadraticCurveTo(sd * (nk + 50), top + 200, sd * 110, top + 500); ctx.stroke(); ctx.strokeStyle = 'rgba(160,140,110,0.4)'; ctx.lineWidth = 2; ctx.setLineDash([4, 5]); ctx.stroke(); ctx.setLineDash([]); }
        rim(shW + 8);
    } else {   // a Victorian woman: high collar, a cameo brooch, a fitted bodice with pleats
        const dress = P.collar || '#4a3a5a'; cloth(dress); folds(dress, 8, 11, 0.3);
        ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, shade(dress, 0.45)], [0.5, dress], [1, shade(dress, 0.5)]]); ctx.beginPath(); ctx.moveTo(-nk - 4, 196); ctx.quadraticCurveTo(0, 210, nk + 4, 196); ctx.lineTo(nk + 8, top + 20); ctx.lineTo(-nk - 8, top + 20); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#efe8da'; ctx.lineWidth = 4; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(-nk - 4, 196); ctx.quadraticCurveTo(0, 210, nk + 4, 196); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#c8a050'; ellipse(ctx, 0, top + 40, 15, 18); ctx.fill(); ctx.fillStyle = '#efe4d4'; ellipse(ctx, 0, top + 40, 9, 11); ctx.fill();
        rim(shW + 8);
    }
};
// ---------------------------------------------------------------- 1880s townspeople (seeded)
const MH_TOWN_COL = ['#3a2a24', '#2a3038', '#4a3a2a', '#3e3a30', '#2e2a34', '#5a4632', '#283028', '#4a2e2a'];
const MH_DRESS_COL = ['#4a3a5a', '#5a2e34', '#2e4a4a', '#6a4a2a', '#3a4a6a', '#5a5a3a', '#7a5a5a', '#2a3a2e'];
function mhTownsperson(seed, o = {}) {
    const r = rngFrom(seed * 6113 + 7), f = o.sex ? o.sex === 'f' : r() < 0.45, kid = o.adult ? false : r() < 0.1, age = kid ? 0 : r() * 0.75;
    const skins = [MH_SKIN.hatter, MH_SKIN.woman, TT_SKIN.anna, TT_SKIN.doc, TT_SKIN.smith, TT_SKIN.old, BD_SKIN_SAFE(r)];
    const hairC = age > 0.6 ? '#a8a096' : ['#2a1a12', '#4a2a18', '#6a4a2a', '#1a120c', '#8a5a2a', '#3a2a1e'][Math.floor(r() * 6)];
    const P = { name: 'town' + seed, skin: age > 0.6 ? TT_SKIN.old : skins[Math.floor(r() * skins.length)], hairCol: hairC, female: f, child: kid,
        w: 0.9 + r() * 0.16, jawW: f ? 0.84 + r() * 0.08 : 0.98 + r() * 0.14, chin: 0.9 + r() * 0.2, eyeS: 0.94 + r() * 0.16, noseW: 0.88 + r() * 0.28, noseLong: r() * 0.6,
        lipT: 0.85 + r() * 0.25, age, neck: f ? 0.88 : 1.0 + r() * 0.1, iris: ['#5a3a22', '#4a5a6a', '#5a6a48', '#3a2a1a'][Math.floor(r() * 4)], seed: seed * 3 + 1, victorian: true };
    if (kid) Object.assign(P, { hair: f ? 'braids' : 'tousled', outfit: 'child', jawW: 0.82, chin: 0.84, eyeS: 1.16, collar: MH_DRESS_COL[Math.floor(r() * 8)], colors: { dress: MH_DRESS_COL[Math.floor(r() * 8)], apron: '#e0d6c2', stockings: '#3a3434', boots: '#1a120c' } });
    else if (f) { const dc = MH_DRESS_COL[Math.floor(r() * 8)]; Object.assign(P, { hair: 'bun', bonnet: r() < 0.6, hatCol: shade(dc, 0.2), trim: ['#c8b080', '#a84a4a', '#e8e0d0'][Math.floor(r() * 3)], outfit: 'victDress', collar: dc, colors: { dress: dc, apron: dc, shawl: shade(dc, 0.3), boots: '#1a120c' } }); }
    else { const cc = MH_TOWN_COL[Math.floor(r() * 8)], hat = r(); Object.assign(P, { hair: r() < 0.5 ? 'side' : 'tousled', topHat: hat < 0.3, bowler: hat >= 0.3 && hat < 0.75, hatCol: hat < 0.3 ? '#16121a' : ['#2a2018', '#3a2a1e', '#1e1a18'][Math.floor(r() * 3)],
        moustache: r() < 0.55 ? 0.6 + r() * 0.4 : 0, chops: r() < 0.25 ? 0.7 : 0, beard: r() < 0.15 ? 0.8 : 0, stubble: r() * 0.4, outfit: 'suit', collar: cc, colors: { coat: cc, vest: shade(cc, 0.25), shirt: '#e8e2d4', trousers: r() < 0.5 ? shade(cc, 0.15) : '#4a4440', shoes: '#120e0c' } }); }
    if (o.worker) Object.assign(P, { topHat: false, bowler: false, outfit: 'worker', colors: { shirt: ['#d8ccb4', '#b8b0a0', '#c8bca4', '#a8b0b8'][Math.floor(r() * 4)], trousers: '#3a3430', boots: '#1e1610', apron: ['#6a4428', '#5a4030', '#7a5a3a'][Math.floor(r() * 3)], vest: r() < 0.5 ? MH_TOWN_COL[Math.floor(r() * 8)] : null } });
    if (o.cap) P.flatCap = true;
    return P;
}
function BD_SKIN_SAFE(r) { return [MH_SKIN.hatter, MH_SKIN.girl, MH_SKIN.woman, TT_SKIN.lena][Math.floor(r() * 4)]; }
