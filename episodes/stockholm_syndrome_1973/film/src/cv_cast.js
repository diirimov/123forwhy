// ============================================================================
// COVID-19 · THE YEAR THE WORLD STOPPED · the cast. Built ON the Tetanus / Black Death face (tt_face.js, with the
// life layer) and the Hantavirus wrappers (hv2_cast.js), so every face has the same modelled eyes, lids, brows,
// mouth, rim light and strand hair as the reference films. New here:
//   * personas: Maya (the mother, 34) and Lily (her daughter, 8), the 2020 street, café, hospital and newsroom people
//   * hair: 'wavy' (Maya: dark brown, shoulder length, side part, a wave swept across the brow, tucked behind the
//     left ear), 'bunches' (Lily: a blunt fringe and two high bunches with yellow scrunchies), 'crop' (short, men),
//     'afro' (rounded natural hair), 'pixie'
//   * face masks (P.facemask / e.maskOn): pleated surgical, N95 cup with head straps, cloth; goggles (P.goggles)
//   * bust clothes (P.top): 'cardigan' (knit, ribbed placket, buttons, over a tee), 'pyjama' (printed with stars and
//     moons, piped collar), 'parka' (night coat, scarf), 'hoodie', 'blazer', 'ppe' (gown + hood edge)
//   * full-body extras for hbFig: printed pyjama tops, cardigans, backpacks, shoulder bags, phones
//   * Lily's plush bunny (cvBunny), her favourite toy, in her hand or arm in every scene she is in
// Every wrapper calls the previous function for all other cases, so the Tetanus/Hantavirus looks are intact.
// ============================================================================
'use strict';
Object.assign(TT_SKIN, {
    maya: { base: '#dfae8c', dark: '#7a4632', light: '#f6d2b4', lip: '#b05a52', lipL: '#cf7f74', gum: '#d08886' },
    lily: { base: '#efc3a2', dark: '#8a503a', light: '#fde0c8', lip: '#cc6e66', lipL: '#e2928a', gum: '#d89090' },
    p1: { base: '#f0caa8', dark: '#8a5a42', light: '#fde4cc', lip: '#c0726a', lipL: '#d8948a', gum: '#d08886' },
    p2: { base: '#c48a62', dark: '#5a301c', light: '#e8b48c', lip: '#9a4e42', lipL: '#b86e62', gum: '#b87070' },
    p3: { base: '#8a5a3c', dark: '#341a0e', light: '#b8845e', lip: '#6e3a30', lipL: '#8c5448', gum: '#a06060' },
    p4: { base: '#e6bf9a', dark: '#7c5038', light: '#f8dcc0', lip: '#b8685e', lipL: '#d08a80', gum: '#d08886' },
    p5: { base: '#6a4430', dark: '#2a140a', light: '#9a6a4c', lip: '#5a3028', lipL: '#7a4a3e', gum: '#905858' },
    p6: { base: '#d8a47a', dark: '#6a3a24', light: '#f2c8a2', lip: '#a85a4e', lipL: '#c47a6e', gum: '#c07878' },
});
// identity markers (checked on the model sheet against every earlier lead):
//  Maya: wavy shoulder-length dark-brown hair with a side part and a sweep over the right brow, the left side tucked
//        behind the ear with a small gold hoop; warm brown eyes; strong straight brows; a slightly long face, soft
//        chin, a small beauty mark under the left eye; a warm terracotta cardigan.
//  Lily: a blunt fringe, two high bunches with sunflower-yellow scrunchies, big brown eyes, freckles, a gap-toothed
//        grin; lilac pyjamas printed with stars and moons; a mustard plush bunny with one floppy ear.
const CV = {
    maya: { name: 'Maya', skin: TT_SKIN.maya, hair: 'wavy', hairCol: '#3a2418', female: true, w: 0.92, jawW: 0.86, chin: 1.02,
        eyeS: 1.1, noseW: 0.94, lipT: 1.1, age: 0.16, neck: 0.9, iris: '#6a3a1c', seed: 201, browW: 1.08, foreheadK: 0.35,
        top: 'cardigan', knit: '#b8603e', tee: '#efe6d6', hoop: true, mole: [-1, 1], cheekbone: 0.4, foldK: 0.55 },
    lily: { name: 'Lily', skin: TT_SKIN.lily, hair: 'bunches', hairCol: '#5a341e', female: true, child: true, w: 0.98, jawW: 0.82, chin: 0.84,
        eyeS: 1.2, noseW: 0.8, lipT: 0.96, age: 0, neck: 0.78, iris: '#5a3216', seed: 211, freckles: 0.45, browW: 0.9,
        top: 'pyjama', pj: '#b9a2e0', pjDark: '#6a54a8', scrunch: '#f2c230', toothGap: true, foldK: 0.5, bustLift: 46 },
};
// ---------------------------------------------------------------- the street: a seeded 2020 person generator
const CV_SKINS = [TT_SKIN.p1, TT_SKIN.p2, TT_SKIN.p3, TT_SKIN.p4, TT_SKIN.p5, TT_SKIN.p6, TT_SKIN.maya, TT_SKIN.lily];
const CV_HAIRC = ['#1a120c', '#2e1c12', '#4a2c18', '#6a4426', '#8a6240', '#b08a5a', '#2a2420', '#120c0a', '#5a3a2a'];
const CV_CLOTH = ['#3a4a66', '#7a2a24', '#2a5a5a', '#c8a050', '#5a6a3a', '#8a8a92', '#2a2a32', '#b8603e', '#e8e2d6', '#4a6a9a', '#6a3a5a', '#d06a4a', '#3a6a4a', '#9ab4d4'];
const CV_LEGS = ['#2e3e5a', '#3a4a66', '#2a2a30', '#5a5048', '#1e2430', '#4a4a52', '#6a5a4a'];
function cvPerson(seed, o = {}) {
    const r = rngFrom(seed * 7919 + 101), pick = a => a[Math.floor(r() * a.length)];
    const female = o.female ?? r() < 0.5, child = o.child ?? r() < 0.12, age = child ? 0 : o.age ?? r() * 0.75;
    const hairF = ['wavy', 'long', 'bun', 'pony', 'pixie', 'curly', 'afro', 'bunches'], hairM = ['crop', 'tousled', 'side', 'curly', 'afro', 'crop', 'side'];
    let hair = female ? pick(hairF) : pick(hairM); if (!child && hair === 'bunches') hair = 'pony'; if (child && female && r() < 0.5) hair = 'bunches';
    const skin = pick(CV_SKINS), top = pick(CV_CLOTH);
    const P = { name: 'p' + seed, skin, hair, hairCol: age > 0.65 ? '#8a8680' : pick(CV_HAIRC), grey: age > 0.5 ? (age - 0.5) * 1.6 : 0, female, child,
        w: 0.9 + r() * 0.16, jawW: female ? 0.82 + r() * 0.12 : 0.96 + r() * 0.14, chin: 0.88 + r() * 0.24, eyeS: child ? 1.15 : 0.9 + r() * 0.24,
        noseW: 0.84 + r() * 0.32, lipT: 0.82 + r() * 0.3, age, neck: child ? 0.8 : 0.86 + r() * 0.24, iris: pick(['#3a2010', '#2c160c', '#4e7896', '#5a7a44', '#6a3a1c']),
        seed, browW: 0.9 + r() * 0.35, foreheadK: 0.5, stubble: !female && !child && r() < 0.4 ? 0.3 + r() * 0.4 : 0,
        beard: !female && !child && age > 0.25 && r() < 0.22 ? 0.85 : 0, glasses: r() < 0.16 ? 'wire' : undefined,
        headS: child ? 1.28 : 1, outfit: pick(['casual', 'casual', 'fian', 'flannel', 'cardi', 'coat', 'hood']),
        colors: { top, legs: pick(CV_LEGS), under: pick(['#ece4d4', '#e8e2d6', '#2a2a32', '#c8b8a2']), shoeCol: pick(['#e8e4dc', '#2a2a30', '#c8c0b8', '#8a3a2a']), sleeve: r() < 0.7 ? 'long' : 'short' },
        bag: r() < 0.35 ? pick(['backpack', 'tote', 'shoulder']) : child ? 'backpack' : null, phone: !child && r() < 0.25,
        bagCol: pick(['#2a3a5a', '#7a2a24', '#c8a050', '#3a6a4a', '#d06a4a', '#2a2a30']), facemask: o.mask ? pick(['surgical', 'surgical', 'cloth', 'n95']) : null,
        maskCol: pick(['#9cc8e4', '#9cc8e4', '#2a2a32', '#e8e2d6', '#c87a8a']) };
    if (P.colors.top === P.colors.legs) P.colors.legs = '#2a2a30';
    return Object.assign(P, o.over || {});
}
Object.assign(HB_OUT, {
    cardi: { top: '#b8603e', under: '#efe6d6', legs: '#2e3e5a', shoe: 'sneaker', sleeve: 'long', jacket: true, knit: true },
    coat: { top: '#4a4a52', under: '#e8e2d6', legs: '#2a2a30', shoe: 'boot', sleeve: 'long', coat: true },
    hood: { top: '#5a6a3a', legs: '#2e3e5a', shoe: 'sneaker', sleeve: 'long', hoodie: true },
    pj: { top: '#b9a2e0', legs: '#8a74c8', shoe: 'slipper', sleeve: 'long', print: 'stars', printCol: '#fff4c8' },
    scrubs: { top: '#3a7a8a', legs: '#3a7a8a', shoe: 'sneaker', sleeve: 'short' },
    ppe: { top: '#e6eef2', legs: '#e6eef2', shoe: 'bootie', sleeve: 'long', tyvek: true, glove: '#5a8ad8' },
});
// ---------------------------------------------------------------- hair (wrapping the Hantavirus / Tetanus hair)
// a hair ribbon: a band of strands following a centre curve, with light / dark bands along the waves (wavy hair reads
// through its alternating sheen); pts = centre curve, w = half width per point
function cvRibbon(ctx, hc, pts, w, key, lit, o = {}) {
    // soft: no ink outline (hair edges are blurred like hvCurtain), a rounded body shade, strands that follow the
    // ribbon, and sheen bands where the wave faces the key light
    const L = [], R = [], N = [];
    for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, ww = w[i] ?? w;
        N.push([nx, ny, dx / d, dy / d]); L.push([pts[i][0] + nx * ww, pts[i][1] + ny * ww]); R.push([pts[i][0] - nx * ww, pts[i][1] - ny * ww]); }
    const outline = L.concat(R.slice().reverse()), path = () => smoothPath(ctx, outline, true, 0.55);
    const lx = o.lx ?? 0.5;
    ctx.save(); path(); ctx.fillStyle = lg(ctx, pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1], [[0, shade(hc, (o.dark ?? 0.1) * 0.6)], [1, shade(hc, (o.dark ?? 0.1) + 0.18)]]); ctx.fill(); ctx.clip();
    // rounded body: darker toward both edges
    ctx.lineJoin = 'round'; ctx.strokeStyle = col(shade(hc, 0.5), 0.35); ctx.lineWidth = 16; path(); ctx.stroke();
    // sheen where the wave turns to the key (blurred bands along the centre line)
    ctx.filter = 'blur(5px)'; ctx.lineCap = 'round';
    for (let i = 1; i < pts.length - 1; i++) { const k = clamp(0.5 + (N[i][2] * lx) * 1.4 - N[i][3] * 0.15) * lit;
        if (k < 0.08) continue; ctx.strokeStyle = col(tint(hc, 0.38), 0.34 * k); ctx.lineWidth = (w[i] ?? w) * 0.9;
        ctx.beginPath(); ctx.moveTo(lerp(pts[i - 1][0], pts[i][0], 0.5), lerp(pts[i - 1][1], pts[i][1], 0.5)); ctx.lineTo(lerp(pts[i][0], pts[i + 1][0], 0.5), lerp(pts[i][1], pts[i + 1][1], 0.5)); ctx.stroke(); }
    ctx.filter = 'none';
    // strands that follow the ribbon
    const r = rngFrom(o.seed ?? 5);
    for (let q = 0; q < (o.n ?? 16) * 2; q++) { const v = (r() - 0.5) * 1.8, lite = r() < 0.32; ctx.strokeStyle = lite ? col(tint(hc, 0.34), 0.28 * lit) : col(shade(hc, 0.45), 0.32); ctx.lineWidth = 0.8 + r() * 1.3;
        const s0 = Math.floor(r() * 2), s1 = pts.length - Math.floor(r() * 2);
        ctx.beginPath(); for (let i = s0; i < s1; i++) { const ww = (w[i] ?? w) * v, x = pts[i][0] + N[i][0] * ww, y = pts[i][1] + N[i][1] * ww; i > s0 ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    ctx.fillStyle = col(key, 0.05 * lit); ctx.fillRect(-400, -400, 800, 1400);
    ctx.restore();
    // a soft edge (no ink): the outline blurred in the hair colour
    ctx.save(); ctx.filter = 'blur(1.6px)'; ctx.strokeStyle = col(hc, 0.55); ctx.lineWidth = 3; path(); ctx.stroke(); ctx.restore();
}
// a wavy curve from (x0, y0) to (x1, y1) with nw waves of amplitude A (phase ph); returns points
function cvWave(x0, y0, x1, y1, A, nw, ph = 0, n = 10) { const P = []; for (let i = 0; i <= n; i++) { const u = i / n, env = Math.sin(Math.min(1, u * 1.4) * Math.PI / 2); P.push([lerp(x0, x1, u) + Math.sin(u * nw * TAU + ph) * A * env, lerp(y0, y1, u)]); } return P; }
// a cap (the hair mass over the skull), drawn like Tetanus's ttHair: cast shadow, gradient, combed strands, part, sheen
function cvCap(ctx, P, e, Lt, fx, pts, comb, part) {
    const hc = P.hairCol, lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0';
    const back = (x) => x * fx(1) < 0 && Math.abs(x) > 100;
    const Pp = pts.map(([x, y]) => [x + (back(x) ? fx(-16) * 1.3 : fx(y < -200 ? -14 : 6)), y]);
    const path = () => smoothPath(ctx, Pp, true, 0.85);
    ctx.save(); ctx.beginPath(); ctx.rect(-200, -200, 400, 130); ctx.clip(); ctx.translate(0, 12); ctx.globalAlpha = 0.3; ctx.filter = 'blur(6px)'; path(); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();
    ctx.save(); path(); ctx.clip(); ctx.fillStyle = rg(ctx, lx * 80, -230, 10, 270, [[0, tint(hc, 0.1)], [0.7, hc], [1, shade(hc, 0.5)]]); ctx.fillRect(-220, -330, 440, 380);
    ttComb(ctx, P, hc, key, lx, comb, fx, P.seed || 1);
    if (comb === 'side' && part) {   // volume: broad soft sheens across the crown (key side brighter), fine low-contrast strands combed from the part
        const kk = (Lt.k ?? 1), px = part[0][0] + fx(4);
        ctx.save(); ctx.filter = 'blur(9px)'; ctx.lineCap = 'round';
        ctx.strokeStyle = col(tint(hc, 0.42), (lx > 0 ? 0.26 : 0.14) * kk); ctx.lineWidth = 44; ctx.beginPath(); ctx.moveTo(px + 24, -262); ctx.quadraticCurveTo(70 + fx(-6), -262, 142 + fx(-6), -196); ctx.stroke();
        ctx.strokeStyle = col(tint(hc, 0.32), (lx < 0 ? 0.24 : 0.12) * kk); ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(px - 18, -252); ctx.quadraticCurveTo(-120 + fx(-6), -238, -152 + fx(-6), -168); ctx.stroke();
        ctx.restore();
        const r3 = rngFrom((P.seed || 1) * 7 + 3); ctx.lineCap = 'round';
        for (let i = 0; i < 90; i++) { const sd = i % 3 ? 1 : -1, y0 = -286 + r3() * 40, ex = px + sd * (110 + r3() * (sd > 0 ? 120 : 50)), ey = -200 + r3() * 140, lt_ = r3() < 0.45;
            ctx.strokeStyle = lt_ ? col(tint(hc, 0.38), 0.12 + 0.1 * r3()) : col(shade(hc, 0.3), 0.12 + 0.1 * r3()); ctx.lineWidth = 0.7 + r3() * 1.2;
            ctx.beginPath(); ctx.moveTo(px + sd * 3, y0); ctx.quadraticCurveTo(px + sd * (60 + r3() * 40), y0 - 10, ex, ey); ctx.stroke(); }
        // the part: a fine line of scalp, soft
        ctx.save(); ctx.filter = 'blur(0.8px)'; ctx.strokeStyle = col(mix(P.skin.base, hc, 0.5), 0.55); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(px, part[0][1] + 6); ctx.lineTo(part[1][0] + fx(6), part[1][1]); ctx.stroke(); ctx.restore();
    } else if (part) { ctx.strokeStyle = col(shade(hc, 0.6), 0.7); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(part[0][0] + fx(4), part[0][1]); ctx.lineTo(part[1][0] + fx(6), part[1][1]); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, lx * 60, -200, 4, 150, [[0, col(key, 0.14 * (Lt.k ?? 1))], [1, col(key, 0)]]); ctx.fillRect(-220, -330, 440, 380);
    ctx.fillStyle = lg(ctx, 0, -60, 0, -10, [[0, col(shade(hc, 0.6), 0)], [1, col(shade(hc, 0.6), 0.5)]]); ctx.fillRect(-220, -60, 440, 60);
    if ((P.grey || 0) > 0.02) { const r2 = rngFrom(19); ctx.strokeStyle = `rgba(225,222,216,${0.35 * P.grey})`; ctx.lineWidth = 1.4; for (let k = 0; k < 120; k++) { const px = -160 + r2() * 320, py = -280 + r2() * 240; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 10, py + 12, px + 16, py + 30); ctx.stroke(); } }
    ctx.restore();
    ctx.save(); ctx.filter = 'blur(2.5px)'; ctx.strokeStyle = col(hc, 0.55); ctx.lineWidth = 5; path(); ctx.stroke(); ctx.restore();
    // the rim light along the crown on the key side (the house rim: hair catches it first)
    if (Lt.rim && (Lt.rimK ?? 0) > 0.05) { ctx.save(); ctx.beginPath(); if (lx >= 0) ctx.rect(-20, -340, 260, 300); else ctx.rect(-240, -340, 260, 300); ctx.clip(); ctx.filter = 'blur(4px)'; ctx.strokeStyle = col(Lt.rim, 0.3 * Math.min(1.4, Lt.rimK)); ctx.lineWidth = 9; path(); ctx.stroke(); ctx.restore(); }
    return Pp;
}
const _cvHairBack0 = ttHairBack, _cvHair0 = ttHair, _cvBust0 = ttBust;
// the back mass of shoulder-length wavy hair (behind the neck): drawn before the bust, or on small figures here
function cvWavyBack(ctx, P, e, Lt, t) {
    const hc = P.hairCol, fx = k => clamp(e.yaw || 0, -0.5, 0.5) * k * 3.0, sw = fbm(t * 0.5, (P.seed || 1) * 2) * 8 + (e.hairLag || 0) * 26;
    const outline = [[-150 + fx(-10), -170]].concat(cvWave(-176 + fx(-8), -40, -206 + sw, 330, 12, 1.6, 0.4, 8)).concat([[-150 + sw, 372], [-60 + sw, 352], [60 + sw, 352], [150 + sw, 372]]).concat(cvWave(206 + sw, 330, 176 + fx(-8), -40, 12, 1.6, 2.0, 8)).concat([[150 + fx(-10), -170], [0, -262]]);
    ctx.save(); smoothPath(ctx, outline, true, 0.6); ctx.clip();
    ctx.fillStyle = shade(hc, 0.3); ctx.fillRect(-320, -320, 640, 760);
    ctx.globalAlpha = 0.7; ctx.fillStyle = ctx.createPattern(hvLongTile(hc), 'repeat'); ctx.fillRect(-320, -320, 640, 760); ctx.globalAlpha = 1;
    ctx.fillStyle = rg(ctx, 0, 140, 40, 240, [[0, 'rgba(0,0,0,0.5)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-320, -320, 640, 760);
    ctx.restore();
}
ttHairBack = function (ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol || '#2a1a12';
    if (P.hair === 'wavy') return;   // the back mass is drawn with the bust only (on small figures it covered the neck)
    if (P.hair === 'bunches') {   // two high bunches at the sides of the crown: a scrunchie, then a full, bouncing tail
        const yaw = clamp(e.yaw || 0, -0.5, 0.5), bounce = (e.hairLag || 0) * 30 + fbm(t * 0.9, (P.seed || 1)) * 6;
        for (const sd of [-1, 1]) { const far = sd === (yaw > 0 ? -1 : 1), k = far ? 1 - Math.abs(yaw) * 0.7 : 1;
            const bx = sd * 150 * k + fx(-10), by = -186, sw = bounce * (sd > 0 ? 1 : 0.8);
            const tail = [[bx, by], [bx + sd * 46, by - 8], [bx + sd * 86 + sw * 0.4, by + 34], [bx + sd * 104 + sw * 0.8, by + 110], [bx + sd * 92 + sw, by + 190], [bx + sd * 70 + sw * 1.1, by + 250]];
            cvRibbon(ctx, hc, tail, [16, 34, 44, 42, 32, 14], Lt.key || '#ffe0b0', sd * (Lt.x ?? 0.5) > 0 ? 1 : 0.55, { lx: (Lt.x ?? 0.5) * sd, seed: (P.seed || 1) + (sd > 0 ? 3 : 7), n: 20, dark: 0.06 });
            // loose wisps at the tips
            ctx.strokeStyle = col(hc, 0.6); ctx.lineWidth = 1.6; for (let q = 0; q < 5; q++) { const p = tail[5]; ctx.beginPath(); ctx.moveTo(p[0] - sd * 8 + q * 4, p[1] - 30); ctx.quadraticCurveTo(p[0] + sd * (6 + q * 3), p[1], p[0] + sd * (q * 4 - 6) + sw * 0.2, p[1] + 18 + q * 3); ctx.stroke(); } }
        return;
    }
    if (P.hair === 'afro') { cvAfro(ctx, P, e, Lt, t, fx, true); return; }
    if (['crop', 'pixie'].includes(P.hair)) return;
    return _cvHairBack0(ctx, P, e, Lt, t, fx);
};
ttHair = function (ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol || '#120c0a', lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0', yaw = clamp(e.yaw || 0, -0.5, 0.5);
    const lit = sd => sd * lx > 0 ? 1 : 0.55;
    if (P.hair === 'wavy') {
        // Maya: a deep side part on her right (screen left), the crown full, a wave swept across the right brow
        if (P.hoop) { const sd = 1, ex_ = sd * 150 * P.w - fx(10), sw = fbm(t * 1.3, 9) * 0.1 + (e.hairLag || 0) * 0.25;   // a small gold hoop on the tucked (left) ear
            if (!(yaw > 0.3)) { ctx.save(); ctx.translate(ex_ + 4, 66); ctx.rotate(sw); ctx.strokeStyle = '#7a5418'; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.arc(0, 14, 13, -1.2, TAU - 1.9); ctx.stroke(); ctx.strokeStyle = '#e8c060'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 14, 13, -1.2, TAU - 1.9); ctx.stroke(); ctx.fillStyle = 'rgba(255,246,210,0.9)'; ellipse(ctx, -8, 8, 2.4, 2); ctx.fill(); ctx.restore(); } }
        const sw = fbm(t * 0.5, (P.seed || 1) * 2) * 7 + (e.hairLag || 0) * 24;
        // the side curtain on her right (screen left): falls over the ear to the shoulder in two waves
        { const sd = -1, far = sd === (yaw > 0 ? -1 : 1), o = fx(-10) * (far ? 1.3 : 1);
            const c = cvWave(-150 + o, -150, -188 + sw, 330, 13, 1.7, 0.3, 9);
            cvRibbon(ctx, hc, c, [26, 34, 40, 44, 46, 46, 44, 40, 34, 22], key, lit(sd), { lx: lx * sd, seed: 31, n: 22 });
            const c2 = cvWave(-126 + o, -170, -150 + sw * 0.8, 250, 10, 1.9, 1.2, 8);
            cvRibbon(ctx, hc, c2, [16, 22, 26, 28, 28, 26, 22, 16, 10], key, lit(sd) * 0.9, { lx: lx * sd, seed: 33, n: 12, dark: 0.02 }); }
        // the tucked side (her left, screen right): a smooth sweep back over the ear, then a short wavy fall behind it
        { const sd = 1, o = fx(-10);
            const c = cvWave(150 + o, -130, 196 + sw * 0.6, 300, 11, 1.5, 2.4, 9);
            ctx.save(); ctx.globalAlpha = 0.95; cvRibbon(ctx, hc, c, [14, 22, 28, 34, 38, 38, 36, 32, 26, 16], key, lit(sd) * 0.8, { lx: lx * sd, seed: 35, n: 14, dark: 0.18 }); ctx.restore(); }
        // the cap: full crown, combed from the part (screen left) across to the right
        cvCap(ctx, P, e, Lt, fx, [[-152, -20], [-170, -140], [-136, -250], [-40, -298], [70, -294], [150, -242], [172, -140], [158, -40], [142, -80], [134, -128], [104, -158], [58, -168], [14, -150], [-30, -130], [-70, -118], [-104, -110], [-128, -86], [-140, -50]], 'side', [[-58, -294], [-52, -200]]);
        // the swept wave: from the part, across the forehead toward the right temple, curling back up at the end
        const sweep = [[-56, -230], [-20, -196], [26, -160], [70, -142], [112, -132], [142, -106], [150, -70]];
        cvRibbon(ctx, hc, sweep.map(([x, y], i) => [x + fx(-4) + (i > 3 ? sw * 0.3 : 0), y]), [30, 36, 38, 34, 28, 20, 10], key, 1, { lx, seed: 37, n: 18, dark: 0.04 });
        // a few flyaways catch the light
        ctx.strokeStyle = col(tint(hc, 0.35), 0.35); ctx.lineWidth = 1.2; for (let k = 0; k < 7; k++) { const a0 = -2.5 + k * 0.3, px = Math.cos(a0) * 160 + fx(-8), py = -120 + Math.sin(a0) * 175; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px * 1.1 + fbm(t + k, k) * 6, py - 14, px * 1.16 + 6 * Math.sin(k), py - 4); ctx.stroke(); }
        return;
    }
    if (P.hair === 'bunches') {
        // Lily: the cap pulled up to the bunches, a centre seam at the crown, a blunt fringe to just above the brows
        cvCap(ctx, P, e, Lt, fx, [[-148, -40], [-168, -156], [-134, -262], [0, -308], [134, -262], [168, -156], [148, -40], [136, -70], [128, -110], [100, -120], [60, -122], [20, -118], [-20, -120], [-60, -122], [-100, -120], [-128, -110], [-136, -70]], 'part', [[0, -280], [0, -232]]);
        // scrunchies at the bunches' roots
        for (const sd of [-1, 1]) { const far = sd === (yaw > 0 ? -1 : 1), k = far ? 1 - Math.abs(yaw) * 0.7 : 1, bx = sd * 152 * k + fx(-10), by = -188, sc = P.scrunch || '#f2c230';
            if (far && Math.abs(yaw) > 0.35) continue;
            for (let q = 0; q < 7; q++) { const a = q / 7 * TAU, px = bx + Math.cos(a) * 15, py = by + Math.sin(a) * 19; ctx.fillStyle = q % 2 ? sc : shade(sc, 0.18); ellipse(ctx, px, py, 13, 11, a); ctx.fill(); }
            ctx.fillStyle = rg(ctx, bx - 6, by - 8, 2, 22, [[0, tint(sc, 0.35)], [1, col(sc, 0)]]); ellipse(ctx, bx - 4, by - 6, 14, 12); ctx.fill();
            ctx.strokeStyle = col(shade(sc, 0.5), 0.6); ctx.lineWidth = 2; ellipse(ctx, bx, by, 26, 29); ctx.stroke(); }
        // the fringe: soft clumps combed down from the crown, ending in a blunt line just above the brows
        const fy = -98, r = rngFrom(41);
        ctx.save(); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-146 + fx(-4), -120); ctx.quadraticCurveTo(fx(-6), -290, 146 + fx(-4), -120); ctx.lineTo(132 + fx(4), fy - 8); ctx.lineTo(-132 + fx(4), fy - 8); ctx.closePath();
        ctx.fillStyle = lg(ctx, 0, -230, 0, fy, [[0, tint(hc, 0.06)], [1, shade(hc, 0.12)]]); ctx.fill();
        for (let k = 0; k < 13; k++) { const u = k / 12, xb = lerp(-132, 132, u) + fx(4) + (r() - 0.5) * 6, yb = fy - 2 + Math.sin(u * 31) * 2.5 - Math.pow(Math.abs(u - 0.5) * 2, 3) * 22, xt = xb * 0.45 + fx(-6), w = 15 + r() * 6;
            ctx.fillStyle = lg(ctx, 0, -230, 0, yb, [[0, tint(hc, 0.04)], [0.7, k % 3 ? hc : tint(hc, 0.12)], [1, shade(hc, 0.18)]]);
            ctx.beginPath(); ctx.moveTo(xt - w * 0.6, -236); ctx.quadraticCurveTo(xb - w * 1.1, (yb - 236) / 2 + 30, xb - 3, yb); ctx.quadraticCurveTo(xb + 2, yb - 4, xb + 4, yb + 1); ctx.quadraticCurveTo(xb + w * 1.1, (yb - 236) / 2 + 30, xt + w * 0.6, -236); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = col(shade(hc, 0.4), 0.3); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(xt + w * 0.5, -230); ctx.quadraticCurveTo(xb + w * 0.8, (yb - 230) / 2 + 30, xb + 3, yb); ctx.stroke(); }
        for (let q = 0; q < 60; q++) { const u = r(), x = lerp(-128, 128, u) + fx(4); ctx.strokeStyle = r() < 0.35 ? col(tint(hc, 0.36), 0.32) : col(shade(hc, 0.45), 0.3); ctx.lineWidth = 0.8 + r() * 1.2; ctx.beginPath(); ctx.moveTo(x * 0.45 + fx(-6), -240); ctx.quadraticCurveTo(x * 0.85, -170, x + (r() - 0.5) * 4, fy - 6 - r() * 10); ctx.stroke(); }
        ctx.filter = 'blur(6px)'; ctx.strokeStyle = col(tint(hc, 0.4), 0.3 * (lx > 0 ? 1 : 0.6)); ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(-90 + fx(4), -168); ctx.quadraticCurveTo(fx(-2), -196, 90 + fx(4), -168); ctx.stroke(); ctx.filter = 'none';   // the sheen band
        ctx.restore();
        ctx.save(); ctx.filter = 'blur(5px)'; ctx.fillStyle = 'rgba(60,30,16,0.22)'; ctx.beginPath(); ctx.moveTo(-126 + fx(4), fy - 4); ctx.lineTo(126 + fx(4), fy - 4); ctx.lineTo(116 + fx(4), fy + 12); ctx.lineTo(-116 + fx(4), fy + 12); ctx.closePath(); ctx.fill(); ctx.restore();   // its soft shadow on the brow
        return;
    }
    if (P.hair === 'crop') {   // short and tidy, a soft side part and tapered sides
        cvCap(ctx, P, e, Lt, fx, [[-152, -60], [-160, -150], [-124, -236], [-30, -270], [80, -262], [146, -214], [162, -140], [152, -60], [140, -90], [134, -140], [104, -168], [50, -170], [0, -164], [-50, -170], [-102, -164], [-130, -136], [-140, -96]], 'side', [[-56, -262], [-52, -172]]);
        return;
    }
    if (P.hair === 'pixie') {   // short, choppy, a long side fringe
        cvCap(ctx, P, e, Lt, fx, [[-150, -30], [-164, -150], [-122, -250], [-20, -282], [96, -264], [156, -200], [164, -110], [150, -30], [138, -60], [132, -110], [100, -136], [40, -124], [-10, -106], [-60, -104], [-104, -116], [-130, -90], [-140, -56]], 'side', [[60, -272], [56, -180]]);
        cvRibbon(ctx, hc, [[60, -230], [10, -180], [-50, -140], [-100, -118], [-130, -90]].map(([x, y]) => [x + fx(-4), y]), [24, 30, 26, 18, 8], key, 1, { lx, seed: 51, n: 10, dark: 0.04 });
        return;
    }
    if (P.hair === 'afro') { cvAfro(ctx, P, e, Lt, t, fx, false); return; }
    return _cvHair0(ctx, P, e, Lt, t, fx);
};
function cvLum(h) { const n = parseInt(h.slice(1, 7), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; }
// a rounded natural afro: a soft volume of packed coils around the head (back pass), then the hairline over the
// forehead (front pass). Built like Tetanus's 'curly' (little lit rings) so it shares the house hair language.
function cvAfro(ctx, P, e, Lt, t, fx, backPass) {
    let hc = P.hairCol || '#2a1e16'; if (cvLum(hc) < 0.09) hc = '#2c2018';   // never a black helmet: keep the coils readable
    const lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0', cx = fx(-10), cy = -124, RX = 236, RY = 226, rr = rngFrom((P.seed || 1) * 29);
    const curl = (x, y, R, lit) => { ctx.fillStyle = shade(hc, 0.18 + rr() * 0.22); ellipse(ctx, x, y, R, R * 0.9); ctx.fill();
        ctx.strokeStyle = col(tint(hc, 0.3), 0.55 + 0.35 * lit); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, R * 0.6, Math.PI * 1.05 + rr(), Math.PI * 1.85 + rr()); ctx.stroke();
        ctx.strokeStyle = col(shade(hc, 0.6), 0.55); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x + 1, y + 1, R * 0.95, 0.2, 2.6); ctx.stroke(); };
    const edge = []; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, b = 1 + 0.03 * Math.sin(a * 13 + (P.seed || 1)) + 0.02 * Math.sin(a * 7 + 2); edge.push([cx + Math.cos(a) * RX * b, cy + Math.sin(a) * RY * b]); }
    if (backPass) {
        // the volume: gradient body, coils packed over it, a lit crown on the key side, occlusion around the face
        ctx.save(); ctx.filter = 'blur(2px)'; smoothPath(ctx, edge, true, 0.5); ctx.fillStyle = shade(hc, 0.2); ctx.fill(); ctx.restore();
        ctx.save(); smoothPath(ctx, edge, true, 0.5); ctx.clip();
        ctx.fillStyle = rg(ctx, cx + lx * 110, cy - 110, 20, RX * 1.1, [[0, tint(hc, 0.14)], [0.6, hc], [1, shade(hc, 0.42)]]); ctx.fillRect(cx - 300, cy - 300, 600, 600);
        for (let k = 0; k < 260; k++) { const a = rr() * TAU, d = Math.sqrt(rr()) * 0.98, px = cx + Math.cos(a) * RX * d, py = cy + Math.sin(a) * RY * d, lit = clamp(0.5 + Math.cos(a) * lx * 0.6 - Math.sin(a) * 0.4);
            curl(px, py, 10 + rr() * 8, lit); }
        ctx.fillStyle = rg(ctx, cx + lx * 90, cy - 120, 10, 200, [[0, col(key, 0.16 * (Lt.k ?? 1))], [1, col(key, 0)]]); ctx.fillRect(cx - 300, cy - 300, 600, 600);
        ctx.fillStyle = rg(ctx, cx, 10, 60, 230, [[0, 'rgba(0,0,0,0.45)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(cx - 300, cy - 300, 600, 600);
        ctx.restore();
        // a broken outline of coils standing proud of the silhouette
        for (let k = 0; k < 46; k++) { const a = Math.PI * (0.88 + k / 45 * 1.24), px = cx + Math.cos(a) * (RX - 4 + rr() * 8), py = cy + Math.sin(a) * (RY - 4 + rr() * 8); curl(px, py, 9 + rr() * 6, clamp(0.5 + Math.cos(a) * lx)); }
        return;
    }
    // the hairline: a rounded line across the upper forehead, curving down to the temples, a fringe of small coils
    ctx.save(); ctx.beginPath(); ctx.moveTo(-162 + fx(-8), -40); ctx.lineTo(-178 + fx(-8), -160); ctx.quadraticCurveTo(-150 + fx(-10), -300, fx(-12), -312); ctx.quadraticCurveTo(150 + fx(-10), -300, 178 + fx(-8), -160); ctx.lineTo(162 + fx(-8), -40);
    ctx.quadraticCurveTo(150 + fx(-6), -120, 96 + fx(-4), -150); ctx.quadraticCurveTo(fx(-4), -176, -96 + fx(-4), -150); ctx.quadraticCurveTo(-150 + fx(-6), -120, -162 + fx(-8), -40); ctx.closePath();
    ctx.save(); ctx.translate(0, 10); ctx.globalAlpha = 0.28; ctx.filter = 'blur(6px)'; ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();
    ctx.fillStyle = hc; ctx.fill(); ctx.clip();
    ctx.fillStyle = rg(ctx, cx + lx * 90, -260, 10, 200, [[0, tint(hc, 0.1)], [1, hc]]); ctx.fillRect(-260, -330, 520, 320);
    for (let k = 0; k < 150; k++) curl(cx + (rr() - 0.5) * 360, -312 + rr() * 170, 10 + rr() * 6, clamp(0.4 + lx * 0.3 - rr() * 0.2));
    ctx.restore();
    for (let k = 0; k < 15; k++) { const u = k / 14, px = lerp(-150, 150, u) + fx(-6), py = -150 - Math.sin(u * Math.PI) * 18 + (u < 0.12 || u > 0.88 ? 50 * Math.abs(u - 0.5) : 0); curl(px, py + (rr() - 0.5) * 6, 9 + rr() * 5, clamp(0.5 + (u - 0.5) * lx)); }
}
// ---------------------------------------------------------------- face masks, goggles (drawn after the face)
// e.maskOn: 1 = worn; 0..1 = being lifted from below the chin onto the face (S14). P.facemask: surgical | n95 | cloth
function cvMask(ctx, P, e, Lt, t, fx) {
    const kind = P.facemask; if (!kind) return; const on = e.maskOn ?? 1; if (on <= 0.001) return;
    const lx = Lt.x ?? 0.5, yaw = clamp(e.yaw || 0, -0.5, 0.5), far = yaw > 0 ? -1 : 1, sq = sd => sd === far ? 1 - Math.abs(yaw) * 0.55 : 1 + Math.abs(yaw) * 0.08;
    const dy = (1 - on) * 230, mx = fx(20), bh = (e.breath || 0) * 4 + 3 * Math.sin(t * 2.2 + (P.seed || 1));
    const c = kind === 'n95' ? '#eceae4' : kind === 'cloth' ? (P.maskCol || '#2a2a32') : (P.maskCol || '#9cc8e4');
    const X = (sd, x) => mx + sd * x * sq(sd);
    ctx.save(); ctx.translate(0, dy);
    // ear loops / straps first (behind the mask edge)
    const ex = sd => sd * 150 * P.w - fx(sd === far ? 30 : 10);
    ctx.lineCap = 'round';
    if (kind === 'n95') { ctx.strokeStyle = 'rgba(120,150,200,0.95)'; ctx.lineWidth = 7; for (const sd of [-1, 1]) { if (sd === far && Math.abs(yaw) > 0.3) continue; ctx.beginPath(); ctx.moveTo(X(sd, 118), 80); ctx.quadraticCurveTo(ex(sd) + sd * 6, 60 - dy * 0.5, ex(sd) + sd * 12, -40 - dy * 0.4); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X(sd, 112), 160); ctx.quadraticCurveTo(ex(sd) + sd * 8, 150, ex(sd) + sd * 14, 120 - dy * 0.3); ctx.stroke(); } }
    else for (const sd of [-1, 1]) { if (sd === far && Math.abs(yaw) > 0.32) continue;
        const pin = e.loopPinch && e.loopPinch[sd], hk = pin ? clamp((e.loopHook && e.loopHook[sd]) ?? 0) : 1, ex_ = ex(sd) - sd * 2;
        const elastic = kind === 'cloth' ? shade(c, 0.1) : 'rgba(240,246,250,0.96)';
        if (pin && hk < 1) {   // the loop held out by the fingers: two strands from the mask's corners, taut, to the pinch
            const px = pin[0], py = pin[1] - dy, sag = (1 - hk) * 6;
            const strand = (x0, y0) => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + px) / 2 - sd * 4, (y0 + py) / 2 + sag, px, py); };
            ctx.save(); ctx.filter = 'blur(3px)'; ctx.translate(sd * 3, 6); ctx.strokeStyle = col(P.skin.dark, 0.35); ctx.lineWidth = 6; strand(X(sd, 130), 48); ctx.stroke(); strand(X(sd, 124), 168); ctx.stroke(); ctx.restore();
            ctx.strokeStyle = elastic; ctx.lineWidth = 3.6; strand(X(sd, 130), 48); ctx.stroke(); strand(X(sd, 124), 168); ctx.stroke();
            ctx.strokeStyle = 'rgba(150,170,190,0.6)'; ctx.lineWidth = 1.4; ctx.save(); ctx.translate(0, 1.6); strand(X(sd, 130), 48); ctx.stroke(); strand(X(sd, 124), 168); ctx.stroke(); ctx.restore();
        } else if (P.earsFront && on > 0.98) {   // the elastic loops hooked round the ears: over the top of each ear and under its lobe
            const up = () => { ctx.beginPath(); ctx.moveTo(X(sd, 130), 48); ctx.bezierCurveTo(X(sd, 136) + sd * 2, 26, ex_ - sd * 18, 0, ex_ - sd * 10, -12); ctx.quadraticCurveTo(ex_ - sd * 2, -22, ex_ + sd * 9, -21); };
            const lo = () => { ctx.beginPath(); ctx.moveTo(X(sd, 124), 168); ctx.bezierCurveTo(X(sd, 130) + sd * 6, 132, ex_ - sd * 14, 92, ex_ - sd * 6, 66); ctx.quadraticCurveTo(ex_ + sd * 4, 74, ex_ + sd * 12, 64); };
            ctx.save(); ctx.filter = 'blur(2px)'; ctx.translate(sd * 2, 4); ctx.strokeStyle = col(P.skin.dark, 0.45); ctx.lineWidth = 6; up(); ctx.stroke(); lo(); ctx.stroke(); ctx.restore();   // their shadow on the skin
            ctx.strokeStyle = elastic; ctx.lineWidth = 3.6; up(); ctx.stroke(); lo(); ctx.stroke();
            ctx.strokeStyle = 'rgba(150,170,190,0.6)'; ctx.lineWidth = 1.4; ctx.save(); ctx.translate(0, 1.6); up(); ctx.stroke(); lo(); ctx.stroke(); ctx.restore();
        } else { const ey = 18 - dy * (1 - on) * 0.4; ctx.strokeStyle = kind === 'cloth' ? shade(c, 0.1) : 'rgba(244,248,250,0.95)'; ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.moveTo(X(sd, 132), 46); ctx.quadraticCurveTo(ex(sd) - sd * 6, 20 - dy * 0.6, ex(sd), ey - 24 - dy * 0.6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X(sd, 126), 170); ctx.quadraticCurveTo(ex(sd) - sd * 2, 120 - dy * 0.5, ex(sd) + sd * 2, ey + 40 - dy * 0.6); ctx.stroke(); } }
    let out;
    if (kind === 'n95') {   // a moulded cup: rounded outline from the bridge of the nose to under the chin, a centre seam
        out = [[X(-1, 0), 12], [X(1, 70), 26], [X(1, 120), 82], [X(1, 118), 160], [X(1, 70), 218 + bh * 0.3], [X(1, 0), 236 + bh * 0.4], [X(-1, 70), 218 + bh * 0.3], [X(-1, 118), 160], [X(-1, 120), 82], [X(-1, 70), 26]];
    } else {   // a pleated rectangle shaped over the nose and chin
        out = [[X(-1, 0), 18], [X(1, 56), 30], [X(1, 132), 44], [X(1, 136), 110], [X(1, 126), 176], [X(1, 66), 214], [X(1, 0), 226 + bh * 0.3], [X(-1, 66), 214], [X(-1, 126), 176], [X(-1, 136), 110], [X(-1, 132), 44], [X(-1, 56), 30]];
    }
    // contact shadow of the mask on the cheeks
    ctx.save(); ctx.globalAlpha = 0.25; ctx.filter = 'blur(5px)'; ctx.translate(0, 7); smoothPath(ctx, out, true, 0.7); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();
    smoothPath(ctx, out, true, 0.7);
    ctx.fillStyle = lg(ctx, mx - 150, 0, mx + 150, 0, [[0, shade(c, 0.38)], [0.5 + lx * 0.22, tint(c, 0.12)], [1, shade(c, 0.42)]]); ctx.fill();
    ctx.save(); smoothPath(ctx, out, true, 0.7); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, 10, 0, 240, [[0, col('#ffffff', 0.12)], [0.4, col('#ffffff', 0.05)], [1, col('#000000', 0.18)]]); ctx.fillRect(-300, -50, 600, 400);
    if (kind === 'n95') { ctx.strokeStyle = col(shade(c, 0.4), 0.5); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(mx, 16); ctx.quadraticCurveTo(mx + fx(4) + 4, 130, mx, 236); ctx.stroke();
        const r = rngFrom(7); ctx.fillStyle = 'rgba(160,150,130,0.2)'; for (let k = 0; k < 220; k++) { ctx.fillRect(mx - 130 + r() * 260, 10 + r() * 230, 1.4, 1.4); }
        ctx.strokeStyle = 'rgba(190,200,210,0.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X(-1, 38), 30); ctx.quadraticCurveTo(mx, 6, X(1, 38), 30); ctx.stroke(); }
    else {
        // pleats: three folds bowed down over the face's curve, each with a shadow below and a lit edge above
        for (const [y0, k] of [[86, 1], [124, 1], [162, 0.9]]) { const b = 16 + bh * 0.5;
            ctx.save(); ctx.filter = 'blur(2px)'; ctx.strokeStyle = col(shade(c, 0.45), 0.3 * k); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(X(-1, 140), y0 - 4); ctx.quadraticCurveTo(mx, y0 + b + 2, X(1, 140), y0 - 4); ctx.stroke(); ctx.restore();
            ctx.strokeStyle = col(shade(c, 0.4), 0.32 * k); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(X(-1, 140), y0 - 7); ctx.quadraticCurveTo(mx, y0 + b - 1, X(1, 140), y0 - 7); ctx.stroke();
            ctx.strokeStyle = col(tint(c, 0.5), 0.42 * k); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(X(-1, 140), y0 - 11); ctx.quadraticCurveTo(mx, y0 + b - 5, X(1, 140), y0 - 11); ctx.stroke(); }
            // the mask bows outward over the nose and chin: a soft highlight on the bulge, darker toward the cheeks
            ctx.fillStyle = rg(ctx, mx + lx * 40, 110, 10, 150, [[0, col('#ffffff', 0.14)], [1, col('#ffffff', 0)]]); ctx.fillRect(-300, -50, 600, 400);
        if (kind === 'cloth') { const r = rngFrom(9); ctx.fillStyle = col(tint(c, 0.2), 0.15); for (let k = 0; k < 400; k++) ctx.fillRect(mx - 140 + r() * 280, 10 + r() * 230, 2, 1); }
        // the nose wire: a raised stiff band along the top edge, pinched over the bridge
        ctx.strokeStyle = col(tint(c, 0.45), 0.9); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(X(-1, 70), 34); ctx.quadraticCurveTo(mx, 4, X(1, 70), 34); ctx.stroke();
        ctx.strokeStyle = col(shade(c, 0.5), 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(-1, 70), 40); ctx.quadraticCurveTo(mx, 12, X(1, 70), 40); ctx.stroke();
        // bound edges at the sides
        if (kind === 'surgical') { ctx.strokeStyle = col(tint(c, 0.25), 0.9); ctx.lineWidth = 9; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(X(sd, 133), 44); ctx.quadraticCurveTo(X(sd, 139), 110, X(sd, 127), 176); ctx.stroke(); } }
    }
    // the rim light along the lit edge, and the shade under the jaw line
    ctx.restore();
    ctx.save(); ctx.filter = 'blur(2px)'; ctx.strokeStyle = col(Lt.rim || '#ffe0c0', 0.4 * (Lt.rimK ?? 0.6)); ctx.lineWidth = 4; ctx.beginPath(); const rsd = lx > 0 ? 1 : -1; ctx.moveTo(X(rsd, 132), 46); ctx.quadraticCurveTo(X(rsd, 142), 120, X(rsd, 120), 180); ctx.stroke(); ctx.restore();
    smoothPath(ctx, out, true, 0.7); ctx.strokeStyle = col(shade(c, 0.6), 0.5); ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
}
function cvGoggles(ctx, P, e, Lt, t, fx) {   // safety goggles: a clear wrap-around lens in a soft grey frame, a strap round the head
    const lx = Lt.x ?? 0.5, mx = fx(36);
    ctx.strokeStyle = '#3a4048'; ctx.lineWidth = 12; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(mx + sd * 150, -8); ctx.lineTo(sd * 170, -24); ctx.stroke(); }
    const g = [[mx - 156, -58], [mx - 40, -70], [mx, -60], [mx + 40, -70], [mx + 156, -58], [mx + 160, 30], [mx + 100, 54], [mx + 30, 40], [mx, 24], [mx - 30, 40], [mx - 100, 54], [mx - 160, 30]];
    smoothPath(ctx, g, true, 0.6); ctx.fillStyle = 'rgba(200,225,240,0.16)'; ctx.fill(); ctx.strokeStyle = 'rgba(90,100,110,0.9)'; ctx.lineWidth = 9; ctx.stroke();
    ctx.strokeStyle = 'rgba(200,210,220,0.7)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); smoothPath(ctx, g, true, 0.6); ctx.clip(); ctx.fillStyle = lg(ctx, mx - 160, -60, mx + 60, 40, [[0, 'rgba(255,255,255,0)'], [0.45, `rgba(255,255,255,${0.22 + 0.1 * lx})`], [0.55, 'rgba(255,255,255,0.05)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(mx - 200, -100, 400, 200);
    ctx.fillStyle = `rgba(230,240,245,${0.12 + 0.08 * Math.sin(t * 2.2)})`; ctx.fillRect(mx - 200, 0, 400, 60); ctx.restore();   // breath fog at the lower edge
}
const _cvFaceFront0 = hvFaceFront;
hvFaceFront = function (ctx, x, y, s, P, ex, Lt, t) {
    _cvFaceFront0(ctx, x, y, s, P, ex, Lt, t);
    if (!P.facemask && !P.goggles && !P.mole && !P.toothGap) return;
    const e = Object.assign({}, TT_EX0, ex), yaw = clamp(e.yaw, -0.5, 0.5), fx = k => yaw * k * 3.0, pf = e.pitch * 34;
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.roll || 0); ctx.scale(s, s); ctx.translate(0, -e.pitch * 6 + (e.bob || 0) * 14 + pf * 0.8);
    if (P.mole && s > 0.45 && !(P.facemask && (e.maskOn ?? 1) > 0.5)) { ctx.fillStyle = 'rgba(80,40,28,0.7)'; ellipse(ctx, P.mole[0] * 70 + fx(38), 52 + P.mole[1] * 4, 3.4, 3); ctx.fill(); }
    if (P.toothGap && (e.jaw > 0.08 || e.smile > 0.6) && !P.facemask) { /* the gap is drawn in the mouth wrapper below */ }
    if (P.facemask) cvMask(ctx, P, e, Lt, t, fx);
    if (P.goggles) cvGoggles(ctx, P, e, Lt, t, fx);
    ctx.restore();
};
// ---------------------------------------------------------------- busts (clothes)
ttBust = function (ctx, P, e, Lt, t, o) {
    if (P.hair === 'wavy') cvWavyBack(ctx, P, e, Lt, t);
    const T = P.top;
    if (!['cardigan', 'pyjama', 'parka', 'hoodie', 'blazer', 'ppe'].includes(T) || o.night) return _cvBust0(ctx, P, e, Lt, t, o);
    const S = P.skin, nk = 68 * P.neck, sh = -e.shoulders * 34, br = e.breath * 16, lx = Lt.x ?? 0.5;
    const shW = (P.child ? 250 : 330) * (P.female ? 0.95 : 1.1), top = (P.child ? 280 : 300) + sh - br;
    // the neck and the shadow under the jaw
    ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, shade(S.base, 0.35)], [0.5 + lx * 0.2, S.base], [1, shade(S.base, 0.4)]]);
    ctx.beginPath(); ctx.moveTo(-nk, 120); ctx.lineTo(-nk - 6, 300 + sh); ctx.lineTo(nk + 6, 300 + sh); ctx.lineTo(nk, 120); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.moveTo(-nk, 120); ctx.lineTo(-nk - 6, 300 + sh); ctx.lineTo(nk + 6, 300 + sh); ctx.lineTo(nk, 120); ctx.closePath(); ctx.clip(); ctx.fillStyle = rg(ctx, 0, 200, 4, 110, [[0, col(S.dark, 0.55)], [1, col(S.dark, 0)]]); ellipse(ctx, 0, 210 + 40 * e.jaw, 110, 80); ctx.fill(); ctx.restore();
    const shoulders = (wid, lift = 0) => { ctx.beginPath(); ctx.moveTo(-nk - 4, 250 + sh * 0.6 - lift); ctx.quadraticCurveTo(-nk - 60, top + 10 - lift, -wid + 30, top + 40 - lift); ctx.quadraticCurveTo(-wid - 10, top + 70, -wid - 20, top + 220); ctx.lineTo(-wid - 20, 2600); ctx.lineTo(wid + 20, 2600); ctx.lineTo(wid + 20, top + 220); ctx.quadraticCurveTo(wid + 10, top + 70, wid - 30, top + 40 - lift); ctx.quadraticCurveTo(nk + 60, top + 10 - lift, nk + 4, 250 + sh * 0.6 - lift); ctx.closePath(); };
    const cloth = (c, lift = 0, wid = shW + 8) => { ctx.fillStyle = lg(ctx, -wid, 0, wid, 0, [[0, shade(c, 0.5)], [0.5 + lx * 0.25, c], [1, shade(c, 0.55)]]); shoulders(wid, lift); ctx.fill(); ctx.strokeStyle = col(shade(c, 0.7), 0.6); ctx.lineWidth = 2.5; ctx.stroke(); };
    const rim = (wid) => { ctx.save(); shoulders(wid); ctx.clip(); ctx.filter = 'blur(7px)'; ctx.strokeStyle = col(Lt.rim, 0.34 * Math.min(1.4, Lt.rimK ?? 0.6)); ctx.lineWidth = 20; ctx.beginPath(); const rsd = lx > 0 ? 1 : -1; ctx.moveTo(rsd * (nk + 4), 250 + sh * 0.6); ctx.quadraticCurveTo(rsd * (nk + 60), top + 10, rsd * (wid - 30), top + 40); ctx.quadraticCurveTo(rsd * (wid + 10), top + 70, rsd * (wid + 20), top + 220); ctx.stroke(); ctx.restore(); };
    const folds = (c, n, seed, a = 0.35) => { const r = rngFrom(seed); ctx.strokeStyle = col(shade(c, 0.6), a); ctx.lineWidth = 3; for (let k = 0; k < n; k++) { const sd = k % 2 ? 1 : -1, x0 = sd * (60 + r() * shW * 0.7); ctx.beginPath(); ctx.moveTo(x0, top + 60 + r() * 60); ctx.quadraticCurveTo(x0 + sd * 20, top + 220, x0 + sd * (10 + r() * 30), top + 420); ctx.stroke(); } };
    if (T === 'cardigan') {
        // a cream tee with a scoop neck under a soft terracotta knit cardigan: ribbed placket, buttons, a rib texture
        const tee = P.tee || '#efe6d6', kn = P.knit || '#b8603e';
        cloth(tee); ctx.strokeStyle = shade(tee, 0.2); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-nk - 26, top - 20); ctx.quadraticCurveTo(0, top + 70, nk + 26, top - 20); ctx.stroke();
        for (const sd of [-1, 1]) {
            const panel = () => { ctx.beginPath(); ctx.moveTo(sd * (nk + 2), top - 36); ctx.quadraticCurveTo(sd * (nk + 60), top - 8, sd * (shW - 30), top + 34); ctx.quadraticCurveTo(sd * (shW + 14), top + 70, sd * (shW + 26), top + 220); ctx.lineTo(sd * (shW + 26), 2600); ctx.lineTo(sd * 58, 2600); ctx.lineTo(sd * 58, top + 300); ctx.quadraticCurveTo(sd * 70, top + 120, sd * (nk + 6), top - 10); ctx.closePath(); };
            panel(); ctx.fillStyle = lg(ctx, sd * 40, 0, sd * (shW + 20), 0, [[0, sd * lx > 0 ? tint(kn, 0.12) : kn], [1, shade(kn, 0.52)]]); ctx.fill();
            ctx.save(); panel(); ctx.clip();
            ctx.strokeStyle = col(shade(kn, 0.4), 0.28); ctx.lineWidth = 4; for (let k = 0; k < 18; k++) { const x0 = sd * (70 + k * 17); ctx.beginPath(); ctx.moveTo(x0, top - 40); ctx.quadraticCurveTo(x0 + sd * 8, top + 400, x0 + sd * 4, 1400); ctx.stroke(); }   // knit ribs
            ctx.strokeStyle = col(tint(kn, 0.3), 0.18); ctx.lineWidth = 2; for (let k = 0; k < 18; k++) { const x0 = sd * (78 + k * 17); ctx.beginPath(); ctx.moveTo(x0, top - 40); ctx.quadraticCurveTo(x0 + sd * 8, top + 400, x0 + sd * 4, 1400); ctx.stroke(); }
            const r = rngFrom(sd > 0 ? 61 : 62); ctx.fillStyle = col(tint(kn, 0.25), 0.12); for (let k = 0; k < 500; k++) ellipse(ctx, sd * (60 + r() * shW), top - 30 + r() * 900, 2.6, 1.6), ctx.fill();   // stitch texture
            ctx.restore();
            // the ribbed placket band along the front edge, with buttons on her left
            ctx.strokeStyle = shade(kn, 0.12); ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(sd * (nk + 10), top - 22); ctx.quadraticCurveTo(sd * 72, top + 120, sd * 70, top + 300); ctx.lineTo(sd * 70, 1500); ctx.stroke();
            ctx.strokeStyle = col(shade(kn, 0.45), 0.5); ctx.lineWidth = 2; for (let k = 0; k < 40; k++) { const yy = top - 10 + k * 22, xx = sd * (k < 6 ? lerp(nk + 10, 72, k / 6) : 70); ctx.beginPath(); ctx.moveTo(xx - 12, yy); ctx.lineTo(xx + 12, yy + 3); ctx.stroke(); }
            if (sd > 0) for (let k = 0; k < 4; k++) { const by = top + 330 + k * 140; ctx.fillStyle = rg(ctx, 68, by - 3, 1, 14, [[0, '#f2e6d2'], [1, '#a89070']]); ellipse(ctx, 70, by, 12, 12); ctx.fill(); ctx.fillStyle = 'rgba(60,40,20,0.5)'; ellipse(ctx, 66, by, 2, 2); ctx.fill(); ellipse(ctx, 74, by, 2, 2); ctx.fill(); }
        }
        rim(shW + 26);
    } else if (T === 'pyjama') {
        // lilac cotton pyjamas: a round piped collar, a printed pattern of stars and crescent moons, soft folds
        const pj = P.pj || '#b9a2e0', pd = P.pjDark || '#6a54a8';
        cloth(pj); folds(pj, 7, 71, 0.25);
        ctx.save(); shoulders(shW + 8); ctx.clip(); cvPrint(ctx, -shW - 40, top - 60, shW * 2 + 80, 1200, '#fff4c8', pd, 73, 1); ctx.restore();
        // the round collar (white with lilac piping), lying on the shoulders
        for (const sd of [-1, 1]) { ctx.fillStyle = sd * lx > 0 ? '#ffffff' : '#e6e0f0'; ctx.beginPath(); ctx.moveTo(sd * 6, top + 6); ctx.quadraticCurveTo(sd * (nk + 20), top - 34, sd * (nk + 74), top - 2); ctx.quadraticCurveTo(sd * (nk + 86), top + 64, sd * 30, top + 76); ctx.quadraticCurveTo(sd * 10, top + 56, sd * 6, top + 6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = pd; ctx.lineWidth = 5; ctx.stroke(); }
        ctx.fillStyle = pd; for (let k = 0; k < 3; k++) { ellipse(ctx, 0, top + 120 + k * 120, 9, 9); ctx.fill(); }
        rim(shW + 8);
    } else if (T === 'parka') {
        // a dark winter parka over a grey hoodie, a knitted scarf wrapped once round the neck
        const pk = P.parka || '#2a3240', sc = P.scarf || '#8a3a3a';
        cloth(pk);
        // puffer baffles: each a soft roll (dark at the stitched seams, a sheen across its middle)
        ctx.save(); shoulders(shW + 8); ctx.clip();
        for (let k = 0; k < 9; k++) { const y0 = top + 90 + k * 118, bow = 26; ctx.save(); ctx.translate(0, y0);
            ctx.fillStyle = lg(ctx, 0, -10, 0, 118, [[0, 'rgba(0,0,0,0.32)'], [0.18, 'rgba(0,0,0,0)'], [0.45, col(tint(pk, 0.5), 0.12)], [0.8, 'rgba(0,0,0,0.05)'], [1, 'rgba(0,0,0,0.34)']]);
            ctx.beginPath(); ctx.moveTo(-shW - 40, 0); ctx.quadraticCurveTo(0, bow, shW + 40, 0); ctx.lineTo(shW + 40, 118); ctx.quadraticCurveTo(0, 118 + bow, -shW - 40, 118); ctx.closePath(); ctx.fill(); ctx.restore(); }
        ctx.restore(); folds(pk, 8, 81, 0.22);
        // the zip: a dark tape with metal teeth and a pull
        ctx.fillStyle = shade(pk, 0.5); ctx.fillRect(-9, top + 60, 18, 1400); ctx.fillStyle = 'rgba(170,178,186,0.55)'; for (let k = 0; k < 80; k++) ctx.fillRect(k % 2 ? -5 : 0, top + 64 + k * 11, 5, 6);
        ctx.fillStyle = '#9aa2aa'; ctx.beginPath(); ctx.roundRect(-8, top + 230, 16, 46, 5); ctx.fill();
        const band = (y0, y1, bow, a) => { ctx.beginPath(); ctx.moveTo(-nk - 74, y0); ctx.quadraticCurveTo(0, y0 - bow, nk + 74, y0); ctx.quadraticCurveTo(nk + 92, (y0 + y1) / 2, nk + 80, y1); ctx.quadraticCurveTo(0, y1 + bow * 0.4, -nk - 80, y1); ctx.quadraticCurveTo(-nk - 92, (y0 + y1) / 2, -nk - 74, y0); ctx.closePath();
            ctx.fillStyle = lg(ctx, -nk - 80, 0, nk + 80, 0, [[0, shade(sc, 0.45 + a)], [0.5 + lx * 0.2, shade(sc, a)], [1, shade(sc, 0.5 + a)]]); ctx.fill(); ctx.save(); ctx.clip();
            ctx.strokeStyle = col(shade(sc, 0.55), 0.35); ctx.lineWidth = 2.5; for (let k = -12; k < 14; k++) { ctx.beginPath(); ctx.moveTo(k * 16, y0 - 60); ctx.lineTo(k * 16 + 26, y1 + 40); ctx.stroke(); }
            ctx.strokeStyle = col(tint(sc, 0.3), 0.18); ctx.lineWidth = 2; for (let k = -12; k < 14; k++) { ctx.beginPath(); ctx.moveTo(k * 16 + 6, y0 - 60); ctx.lineTo(k * 16 + 32, y1 + 40); ctx.stroke(); }
            ctx.restore(); ctx.save(); ctx.filter = 'blur(3px)'; ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-nk - 76, y1 + 2); ctx.quadraticCurveTo(0, y1 + bow * 0.4 + 2, nk + 76, y1 + 2); ctx.stroke(); ctx.restore(); };
        // the hanging end first, then two wraps (the lower one in front)
        ctx.save(); ctx.translate(nk * 0.5, top + 40); ctx.rotate(-0.08); ctx.fillStyle = lg(ctx, -30, 0, 40, 0, [[0, shade(sc, 0.4)], [1, shade(sc, 0.15)]]); ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(36, 0); ctx.lineTo(42, 300); ctx.lineTo(-28, 300); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(shade(sc, 0.6), 0.4); ctx.lineWidth = 2; for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(-30, 20 + k * 24); ctx.lineTo(38, 30 + k * 24); ctx.stroke(); } for (let k = 0; k < 9; k++) { ctx.strokeStyle = shade(sc, 0.25); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-26 + k * 8, 300); ctx.lineTo(-27 + k * 8.4, 326); ctx.stroke(); } ctx.restore();
        band(top - 70, top - 4, 40, 0.12); band(top - 18, top + 54, 30, 0);
        rim(shW + 8);
    } else if (T === 'hoodie') {
        const hd = P.hoodCol || '#5a6a3a'; cloth(hd); folds(hd, 8, 91, 0.35);
        for (const sd of [-1, 1]) { ctx.strokeStyle = shade(hd, 0.3); ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(sd * (nk + 20), top - 50); ctx.quadraticCurveTo(sd * (nk + 50), top + 20, sd * 20, top + 70); ctx.stroke(); ctx.strokeStyle = '#e8e2d6'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(sd * 24, top + 40); ctx.quadraticCurveTo(sd * 30, top + 160, sd * 22, top + 240); ctx.stroke(); }
        rim(shW + 8);
    } else if (T === 'blazer') {
        const bz = P.blazer || '#2a3448', sh_ = P.shirtCol || '#e8eef4'; cloth(sh_);
        for (const sd of [-1, 1]) { const coat = () => { ctx.beginPath(); ctx.moveTo(sd * (nk + 8), top - 40); ctx.quadraticCurveTo(sd * (nk + 60), top - 10, sd * (shW - 30), top + 36); ctx.quadraticCurveTo(sd * (shW + 12), top + 70, sd * (shW + 24), top + 220); ctx.lineTo(sd * (shW + 24), 2600); ctx.lineTo(sd * 60, 2600); ctx.lineTo(sd * 66, top + 330); ctx.lineTo(sd * 120, top + 150); ctx.lineTo(sd * (nk + 16), top + 10); ctx.closePath(); };
            coat(); ctx.fillStyle = lg(ctx, sd * 60, 0, sd * shW, 0, [[0, sd * lx > 0 ? tint(bz, 0.15) : bz], [1, shade(bz, 0.5)]]); ctx.fill(); ctx.strokeStyle = col(shade(bz, 0.6), 0.6); ctx.lineWidth = 2.5; ctx.stroke(); }
        rim(shW + 8);
    } else if (T === 'ppe') {   // a fluid-resistant gown with a high neck, the hood's edge around the face
        const g = '#dfe9ee'; cloth(g); folds(g, 12, 101, 0.4);
        ctx.strokeStyle = 'rgba(120,140,150,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-nk - 30, top - 10); ctx.quadraticCurveTo(0, top + 40, nk + 30, top - 10); ctx.stroke();
        rim(shW + 8);
    }
};
// a printed fabric pattern: five-point stars and crescent moons in rows (seeded jitter)
function cvPrint(ctx, x0, y0, w, h, c1, c2, seed, sc = 1) {
    const r = rngFrom(seed), step = 74 * sc;
    for (let row = 0; row * step < h; row++) for (let i = 0; i * step < w + step; i++) {
        const px = x0 + i * step + (row % 2) * step * 0.5 + (r() - 0.5) * 12, py = y0 + row * step + (r() - 0.5) * 12, rot = (r() - 0.5) * 0.8;
        ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.scale(sc, sc);
        if ((i + row) % 3 === 0) { ctx.fillStyle = col(c1, 0.92); ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.arc(6, -4, 11, 0, TAU, true); ctx.fill('evenodd'); }
        else { ctx.fillStyle = col((i + row) % 3 === 1 ? c1 : c2, 0.85); ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 5 : 12; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
        ctx.restore(); }
}
// ---------------------------------------------------------------- full-body extras (wrapping hbTorso / hbFig)
const _cvTorso0 = hbTorso;
hbTorso = function (ctx, J, P, O, shN, shF, lx, Lt, p, t, heave) {
    _cvTorso0(ctx, J, P, O, shN, shF, lx, Lt, p, t, heave);
    if (O.print || O.knit || O.hoodie) { const { pts, at } = hbTorsoPts(J, shN, shF);
        ctx.save(); smoothPath(ctx, pts, true, 0.5); ctx.clip();
        if (O.print) cvPrint(ctx, -200, -460, 400, 520, O.printCol || '#fff4c8', shade(O.top, 0.4), (P.seed || 1) * 3, 0.9);
        if (O.knit) { ctx.strokeStyle = col(shade(O.top, 0.4), 0.22); ctx.lineWidth = 4; for (let k = -10; k <= 10; k++) { ctx.beginPath(); ctx.moveTo(k * 16, -460); ctx.lineTo(k * 16 + 6, 40); ctx.stroke(); } }
        if (O.hoodie) { const c = at(1.0, 0, 1); ctx.strokeStyle = shade(O.top, 0.3); ctx.lineWidth = 30; ctx.beginPath(); ctx.arc(c[0], c[1] - 10, 60, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.fillStyle = col(shade(O.top, 0.35), 0.5); ctx.fillRect(c[0] - 70, c[1] + 150, 140, 70); }
        ctx.restore(); }
};
const _cvFig0 = hbFig;
hbFig = function (ctx, x, y, s, P, pose, Lt, t, o = {}) {
    const PP = P.hair === 'wavy' ? Object.assign({}, P, { _small: true }) : P;
    const bag = P.bag, d = (pose && pose.dir) ?? 1;
    // a backpack hangs behind the far shoulder: drawn first so the body covers its straps' roots
    if (bag === 'backpack') { const c = P.bagCol || '#2a3a5a'; ctx.save(); ctx.translate(x, y); ctx.scale(s * d, s); const sp = (pose && pose.sp) || 0.04;
        ctx.translate(-70 - sp * 400, -760); ctx.rotate(sp * 0.6);
        ctx.fillStyle = lg(ctx, -60, 0, 80, 0, [[0, shade(c, 0.4)], [0.6, c], [1, shade(c, 0.5)]]); ctx.beginPath(); ctx.roundRect(-70, 0, 120, 250, 40); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = shade(c, 0.25); ctx.beginPath(); ctx.roundRect(-60, 130, 100, 100, 26); ctx.fill(); ctx.strokeStyle = 'rgba(240,240,240,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-50, 140); ctx.lineTo(30, 140); ctx.stroke();
        ctx.restore(); }
    const R = _cvFig0(ctx, x, y, s, PP, pose, Lt, t, o);
    if (bag === 'tote' || bag === 'shoulder') { const c = P.bagCol || '#c8a050', h = R.hF || R.hN; if (h) { const sx = R.sh ? R.sh[0] : x, hx = h[0], hy = h[1];
        ctx.save(); ctx.strokeStyle = shade(c, 0.3); ctx.lineWidth = 5 * s / 0.5; ctx.beginPath(); ctx.moveTo(hx - 8 * s, hy); ctx.lineTo(hx - 20 * s, hy + 60 * s); ctx.stroke();
        ctx.fillStyle = lg(ctx, hx - 90 * s, 0, hx + 60 * s, 0, [[0, shade(c, 0.4)], [0.5, c], [1, shade(c, 0.45)]]); ctx.beginPath(); ctx.roundRect(hx - 90 * s, hy + 50 * s, 150 * s, 150 * s, 14 * s); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); } }
    if (P.phone && R.hN) { const [hx, hy] = R.hN; ctx.save(); ctx.translate(hx, hy - 12 * s); ctx.rotate(-0.2 * d); ctx.fillStyle = '#1a1c22'; ctx.beginPath(); ctx.roundRect(-22 * s, -44 * s, 44 * s, 84 * s, 8 * s); ctx.fill(); ctx.fillStyle = `rgba(150,200,255,${0.55 + 0.2 * Math.sin(t * 3 + P.seed)})`; ctx.fillRect(-18 * s, -38 * s, 36 * s, 70 * s); ctx.restore(); }
    return R;
};
// ---------------------------------------------------------------- Lily's plush bunny
// cvBunny(ctx, x, y, s, rot, t, o): body centre at (x, y); o.squeeze (0..1, hugged), o.swing (ear lag), o.lit
function cvBunny(ctx, x, y, s, rot, t, o = {}) {
    const c = '#d8a446', cd = '#8a5a1c', cl = '#f6d488', sq = o.squeeze || 0, sw = (o.swing || 0) + fbm(t * 0.8, 77) * 0.08, lx = o.lx ?? 0.5;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (1 + sq * 0.08), s * (1 - sq * 0.06));
    const fur = (path, g) => { path(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(70,40,14,0.75)'; ctx.lineWidth = 3; ctx.stroke(); };
    const G = (cx, cy, r) => rg(ctx, cx + lx * r * 0.4, cy - r * 0.4, r * 0.1, r * 1.2, [[0, cl], [0.6, c], [1, cd]]);
    // ears: one upright, one floppy (folded over at the tip) -- her bunny's marker
    fur(() => { ctx.beginPath(); ctx.ellipse(-26, -150, 20, 62, -0.18 + sw, 0, TAU); }, G(-26, -150, 60));
    ctx.fillStyle = '#f2b0a0'; ctx.beginPath(); ctx.ellipse(-26, -150, 9, 44, -0.18 + sw, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(28, -118); ctx.rotate(0.5 + sw * 1.4); fur(() => { ctx.beginPath(); ctx.ellipse(0, -30, 19, 40, 0, 0, TAU); }, G(0, -30, 40)); ctx.translate(0, -62); ctx.rotate(1.6 + sw); fur(() => { ctx.beginPath(); ctx.ellipse(0, -16, 17, 30, 0, 0, TAU); }, G(0, -16, 30)); ctx.restore();
    // body, feet, arms
    fur(() => { ctx.beginPath(); ctx.ellipse(0, 36, 62, 70, 0, 0, TAU); }, G(0, 36, 70));
    ctx.fillStyle = cl; ctx.beginPath(); ctx.ellipse(4, 46, 34, 40, 0, 0, TAU); ctx.fill();
    for (const sd of [-1, 1]) fur(() => { ctx.beginPath(); ctx.ellipse(sd * 36, 100, 30, 18, sd * 0.2, 0, TAU); }, G(sd * 36, 100, 30));
    for (const sd of [-1, 1]) fur(() => { ctx.beginPath(); ctx.ellipse(sd * 54, 26, 16, 34, sd * -0.5, 0, TAU); }, G(sd * 54, 26, 30));
    // head
    fur(() => { ctx.beginPath(); ctx.ellipse(0, -56, 56, 50, 0, 0, TAU); }, G(0, -56, 56));
    // a red knitted scarf, the button eyes, the stitched nose and mouth
    ctx.fillStyle = '#c0362c'; ctx.beginPath(); ctx.ellipse(0, -10, 52, 14, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(22, -6); ctx.lineTo(38, 40); ctx.lineTo(20, 42); ctx.lineTo(12, -2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(80,10,10,0.5)'; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-44 + k * 17, -20); ctx.lineTo(-46 + k * 17, 2); ctx.stroke(); }
    for (const sd of [-1, 1]) { ctx.fillStyle = '#1a1010'; ellipse(ctx, sd * 20, -64, 8, 9); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ellipse(ctx, sd * 20 - 3, -67, 2.6, 2.6); ctx.fill(); }
    ctx.fillStyle = '#8a3a3a'; ctx.beginPath(); ctx.moveTo(-7, -46); ctx.lineTo(7, -46); ctx.lineTo(0, -38); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5a2a1a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(0, -32); ctx.moveTo(-9, -28); ctx.quadraticCurveTo(0, -24, 9, -28); ctx.stroke();
    // a darned patch on the tummy (well loved)
    ctx.strokeStyle = 'rgba(120,70,30,0.7)'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]); ctx.strokeRect(-14, 40, 26, 22); ctx.setLineDash([]);
    ctx.restore();
}
// ---------------------------------------------------------------- expression presets for the leads (closed-lip smiles via `shut`)
const CVX = {
    smile: { smile: 0.6, cheek: 0.45, squint: 0.2, browUp: 0.15, shut: 0.9 },
    beam: { smile: 0.92, cheek: 0.72, squint: 0.38, browUp: 0.22, shut: 0.75, flush: 0.12 },
    laugh: { smile: 1, cheek: 0.9, squint: 0.55, browUp: 0.25, jaw: 0.24, flush: 0.15 },
    busy: { smile: 0.2, cheek: 0.15, browIn: 0.15, lookY: 0.35, shut: 1 },
    fear: { browIn: 1, browUp: 0.75, fearBrow: 0.6, wide: 0.45, open: 1.12, press: 0.25, jaw: 0.06, flare: 0.3 },
    alarm: { browIn: 0.6, browUp: 0.9, wide: 0.6, open: 1.18, jaw: 0.16, shut: 0 },
    kid: { smile: 0.85, cheek: 0.55, squint: 0.28, browUp: 0.3, shut: 0.85, flush: 0.2 },
    kidJoy: { smile: 1, cheek: 0.7, squint: 0.5, browUp: 0.35, jaw: 0.16, flush: 0.3 },
    maskFear: { browIn: 0.85, browUp: 0.7, fearBrow: 0.55, wide: 0.55, open: 1.16, flare: 0.2, sweat: 0 },
    maskDread: { browIn: 0.6, browUp: 0.35, fearBrow: 0.35, wide: 0.25, open: 1.06, lookY: 0.08, sweat: 0 },
    kidHug: { smile: 0.9, cheek: 0.6, squint: 0.2, open: 0.08, browUp: 0.25, shut: 0.9, flush: 0.3 },
};

// ---------------------------------------------------------------- a child's short neck
// P.bustLift (head units) lifts the whole bust (collar, shoulders, clothes) up under the jaw. A child's neck is short;
// the adult bust left Lily's collar far below her chin in close-ups (S08b). The top of the neck stays hidden behind the
// jaw, which is drawn after the bust. Only characters that carry the field are affected (not the full-body walkers).
{ const _cvBustAdult = ttBust;
  ttBust = function (ctx, P, e, Lt, t, o) {
      if (!P.bustLift) return _cvBustAdult(ctx, P, e, Lt, t, o);
      ctx.save(); ctx.translate(0, -P.bustLift); try { return _cvBustAdult(ctx, P, e, Lt, t, o); } finally { ctx.restore(); }
  }; }
