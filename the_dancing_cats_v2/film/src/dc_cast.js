// ============================================================================
// THE DANCING CATS · MINAMATA 1956 · cast. Built ON the Tetanus / Hantavirus face, bust and hand system
// (tt_face.js, hv2_cast.js): the same modelled heads, eyes, mouths, rim light and strand hair, given a 1956 fishing
// family from the Shiranui Sea coast, the village doctor and a nurse. Natural proportions only: the house head with
// slightly smaller eyes, softer nose bridges and dark irises; no caricature.
//   * hair: 'crop' (short, cut close at the sides), 'okappa' (the schoolgirl bob with blunt bangs), 'jbun' (combed
//     back from a side part into a low bun at the nape), 'part' (a man's side parting, pomaded), plus P.band:
//     a tenugui cotton towel tied round the head (fishermen), and P.cap = 'nurse'.
//   * tops (P.top): 'hanten' (indigo work jacket over a white undershirt), 'kimono' (wrap collar, left over right,
//     kasuri / stripe / check cloth, white han-eri), 'kappogi' (the white housework smock over a kimono),
//     'blouse' (a girl's round-collared blouse under a knitted cardigan), 'whitecoat' (Hantavirus), 'nurse'
//     (white uniform), 'yukata' (the hospital patient's cotton robe).
//   * glasses 'round' (black celluloid frames, the 1950s doctor).
// Everything wraps the earlier functions and calls them for every other case.
// ============================================================================
'use strict';
// colour helpers with alpha (shade()/tint() return rgba strings, which col() cannot parse)
const tintA = (c, k, a = 1) => col(mix(c, '#ffffff', k), a), shadeA = (c, k, a = 1) => col(mix(c, '#000000', k), a);
Object.assign(TT_SKIN, {
    jfish:  { base: '#b98258', dark: '#4e2a16', light: '#e2ac80', lip: '#8e5244', lipL: '#a86c5c', gum: '#b47070' },
    jmom:   { base: '#dcae88', dark: '#76503a', light: '#f6d6b8', lip: '#b06a60', lipL: '#c8887c', gum: '#cc8686' },
    jgirl:  { base: '#e6b994', dark: '#80583e', light: '#fbe0c6', lip: '#c27268', lipL: '#d89486', gum: '#d48c8c' },
    jold:   { base: '#c09272', dark: '#5a3a28', light: '#e4bc9c', lip: '#946058', lipL: '#ac7a70', gum: '#b87878' },
    jdoc:   { base: '#d4a684', dark: '#6c4632', light: '#f0ceb0', lip: '#a46a5c', lipL: '#bc8676', gum: '#c08080' },
    jnurse: { base: '#e0b490', dark: '#7a523a', light: '#f8dcc0', lip: '#b8706a', lipL: '#cc8c82', gum: '#d08888' },
    jneigh: { base: '#a87452', dark: '#422414', light: '#d4a07a', lip: '#80483c', lipL: '#9a6254', gum: '#a86868' },
});
// identity markers (readable at phone size): the father = tenugui headband, indigo hanten, sun-dark skin, stubble;
// the mother = low bun, grey-blue kasuri kimono (white kappogi at home); the daughter = okappa bob, red cardigan;
// the grandmother = silver bun, dark striped kimono, deep lines; the doctor = round black glasses, white coat;
// the nurse = white cap; the neighbour = an older fisherman, cropped grey hair, a towel round his neck.
const DC = {
    father: { name: 'father', skin: TT_SKIN.jfish, hair: 'crop', hairCol: '#14100e', band: 'tenugui', female: false, w: 0.98, jawW: 1.06, chin: 1.04, eyeS: 1.04, noseW: 1.06, lipT: 0.92, age: 0.32, neck: 1.08, iris: '#2a1810', browW: 1.2, seed: 201, asymSide: 1, top: 'hanten', jacket: '#2a3a5a', stubble: 0.45, cheekbone: 0.8 },
    mother: { name: 'mother', skin: TT_SKIN.jmom, hair: 'jbun', hairCol: '#120d0c', female: true, w: 0.92, jawW: 0.88, chin: 0.98, eyeS: 1.1, noseW: 0.96, lipT: 1.04, age: 0.24, neck: 0.9, iris: '#24140c', seed: 211, top: 'kimono', kimono: '#4a5a74', pattern: 'kasuri', cheekbone: 0.7 },
    girl:   { name: 'girl', skin: TT_SKIN.jgirl, hair: 'okappa', hairCol: '#100c0b', female: true, child: true, w: 0.98, jawW: 0.86, chin: 0.9, eyeS: 1.2, noseW: 0.86, lipT: 0.98, age: 0, neck: 0.78, iris: '#20120a', seed: 221, top: 'blouse', cardigan: '#a8302c', freckles: 0 },
    grand:  { name: 'grandmother', skin: TT_SKIN.jold, hair: 'jbun', hairCol: '#4a4642', grey: 0.85, female: true, w: 0.94, jawW: 0.9, chin: 0.94, eyeS: 0.98, noseW: 1.04, lipT: 0.8, age: 0.9, neck: 0.92, iris: '#24160e', seed: 231, top: 'kimono', kimono: '#2e2a30', pattern: 'stripe', haori: '#3a2e2a' },
    doc:    { name: 'doctor', skin: TT_SKIN.jdoc, hair: 'part', hairCol: '#16110f', grey: 0.15, female: false, w: 1.0, jawW: 1.0, chin: 1.04, eyeS: 1.0, noseW: 1.0, lipT: 0.84, age: 0.5, neck: 1.0, iris: '#24160e', seed: 241, top: 'whitecoat', glasses: 'round', stubble: 0.1 },
    nurse:  { name: 'nurse', skin: TT_SKIN.jnurse, hair: 'jbun', hairCol: '#120d0c', female: true, w: 0.92, jawW: 0.88, chin: 0.96, eyeS: 1.08, noseW: 0.94, lipT: 1.02, age: 0.2, neck: 0.9, iris: '#24140c', seed: 251, top: 'nurse', cap: 'nurse' },
    neigh:  { name: 'neighbour', skin: TT_SKIN.jneigh, hair: 'crop', hairCol: '#3a3632', grey: 0.6, female: false, w: 1.02, jawW: 1.08, chin: 1.0, eyeS: 0.98, noseW: 1.12, lipT: 0.86, age: 0.72, neck: 1.06, iris: '#24160e', browW: 1.1, seed: 261, top: 'hanten', jacket: '#5a4a3a', towel: true, stubble: 0.5 },
};
// the father at home / ill in hospital; the girl as a patient
const DC_FATHER_HOME = Object.assign({}, DC.father, { band: 0, top: 'hanten', jacket: '#3a4048' });
const DC_MOTHER_HOME = Object.assign({}, DC.mother, { top: 'kappogi' });
const DC_GIRL_PAT = Object.assign({}, DC.girl, { top: 'yukata', yukata: '#e8e4da' });
const DC_FATHER_PAT = Object.assign({}, DC.father, { band: 0, top: 'yukata', yukata: '#dcd8ce', stubble: 0.35 });

// ---------------------------------------------------------------- cloth tiles (made once)
// kasuri: indigo cloth with the white "broken" ikat marks (small crosses and arrows, edges bleeding);
// stripe (shima) and check (koshi) for kimono and yukata; asanoha (hemp-leaf) for the girl's yukata
function dcClothTile(kind, base) {
    return ttTex('dccloth_' + kind + base, 96, 96, (x, w, h) => {
        x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rngFrom(kind.length * 7 + 3), lt = tint(base, 0.62), dk = shade(base, 0.3);
        // the weave: fine noise
        for (let k = 0; k < 900; k++) { x.fillStyle = r() < 0.5 ? col(dk, 0.18) : tintA(base, 0.2, 0.12); x.fillRect(r() * w, r() * h, 1 + r() * 2, 1); }
        if (kind === 'kasuri') {
            for (let gy = 0; gy < 4; gy++) for (let gx = 0; gx < 4; gx++) { const cx = gx * 24 + (gy % 2) * 12 + 6, cy = gy * 24 + 8;
                x.fillStyle = col(lt, 0.85); for (const [dx, dy, ww, hh] of [[-5, -1, 4, 2.4], [2, -1, 4, 2.4], [-1, -6, 2.4, 4], [-1, 2, 2.4, 4]]) { x.fillRect(cx + dx + (r() - 0.5), cy + dy + (r() - 0.5), ww, hh); }
                x.fillStyle = col(lt, 0.25); x.fillRect(cx - 7, cy - 0.5, 14, 1); }
        } else if (kind === 'stripe') {
            for (let k = 0; k < 8; k++) { x.fillStyle = col(k % 2 ? lt : dk, k % 2 ? 0.28 : 0.4); x.fillRect(k * 12, 0, k % 2 ? 2 : 4, h); }
        } else if (kind === 'check') {
            for (let k = 0; k < 4; k++) { x.fillStyle = col(lt, 0.22); x.fillRect(k * 24, 0, 6, h); x.fillRect(0, k * 24, w, 6); }
        } else if (kind === 'asanoha' || kind === 'yukata') {
            x.strokeStyle = col(kind === 'yukata' ? '#3a4e7a' : lt, 0.55); x.lineWidth = 1.6;
            for (let gy = 0; gy < 3; gy++) for (let gx = 0; gx < 3; gx++) { const cx = gx * 32 + (gy % 2) * 16, cy = gy * 32 + 16; for (let a = 0; a < 6; a++) { x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a * Math.PI / 3) * 12, cy + Math.sin(a * Math.PI / 3) * 12); x.stroke(); } }
        } else if (kind === 'knit') {
            for (let gy = 0; gy < 12; gy++) for (let gx = 0; gx < 12; gx++) { x.strokeStyle = col(gx % 2 ? dk : tint(base, 0.15), 0.35); x.lineWidth = 1.5; x.beginPath(); x.moveTo(gx * 8, gy * 8); x.lineTo(gx * 8 + 4, gy * 8 + 7); x.lineTo(gx * 8 + 8, gy * 8); x.stroke(); }
        }
    });
}
function dcClothFill(ctx, kind, base, x, y, w, h, sc = 1, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = ctx.createPattern(dcClothTile(kind, base), 'repeat'); ctx.fillRect(-w / sc, -h / sc, (w * 2) / sc, (h * 2) / sc); ctx.restore();
}

// ---------------------------------------------------------------- hair (wrapping Tetanus + Hantavirus)
const _dcHairBack0 = ttHairBack, _dcHair0 = ttHair, _dcBust0 = ttBust;
ttHairBack = function (ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol || '#120c0a';
    if (P.hair === 'okappa') {   // the bob's back mass: a straight-cut sheet behind the neck to the jawline
        const pts = [[-170 + fx(-10), -120], [-180 + fx(-8), 60], [-186, 158], [-120, 150], [-60, 96], [0, 80], [60, 96], [120, 150], [186, 158], [180 + fx(-8), 60], [170 + fx(-10), -120], [0, -270]];
        ctx.save(); smoothPath(ctx, pts, true, 0.6); ctx.clip(); ctx.fillStyle = shade(hc, 0.2); ctx.fillRect(-300, -300, 600, 600);
        ctx.globalAlpha = 0.8; ctx.fillStyle = ctx.createPattern(hvLongTile(hc), 'repeat'); ctx.fillRect(-300, -300, 600, 600); ctx.globalAlpha = 1;
        ctx.fillStyle = rg(ctx, 0, 60, 30, 200, [[0, 'rgba(0,0,0,0.5)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-300, -300, 600, 600); ctx.restore();
        return;
    }
    if (P.hair === 'jbun') {   // the low bun at the nape: seen as a dark mass behind the head on the far side
        const yaw = clamp(e.yaw || 0, -0.5, 0.5), sd = yaw > 0 ? -1 : 1, bx = sd * (90 + Math.abs(yaw) * 160) + fx(-20), by = -40;
        ctx.fillStyle = rg(ctx, bx - 10, by - 20, 4, 110, [[0, tint(hc, 0.14)], [1, shade(hc, 0.5)]]); ellipse(ctx, bx, by, 96, 84, 0.2); ctx.fill();
        ctx.save(); ellipse(ctx, bx, by, 96, 84, 0.2); ctx.clip(); ctx.strokeStyle = shadeA(hc, 0.5, 0.55); ctx.lineWidth = 2;
        for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.ellipse(bx, by, 90 - k * 9, 78 - k * 8, 0.2 + k * 0.5, 0.3, 2.9); ctx.stroke(); }
        if ((P.grey ?? 0) > 0.1) { ctx.strokeStyle = `rgba(220,216,210,${0.3 * P.grey})`; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(bx, by, 86 - k * 11, 74 - k * 10, 0.6 + k * 0.4, 0.5, 2.4); ctx.stroke(); } }
        ctx.restore();
        // a comb (kushi) of dark lacquered wood in the bun
        ctx.fillStyle = '#3a1c12'; ctx.beginPath(); ctx.ellipse(bx, by - 40, 52, 12, 0.15, Math.PI, TAU); ctx.fill();
        return;
    }
    if (P.hair === 'crop' || P.hair === 'part') return;
    return _dcHairBack0(ctx, P, e, Lt, t, fx);
};
ttHair = function (ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol || '#120c0a', lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0', yaw = clamp(e.yaw || 0, -0.5, 0.5), grey = P.grey ?? 0;
    const capFill = (pts, tension, comb) => {
        const path = () => smoothPath(ctx, pts, true, tension);
        ctx.save(); ctx.beginPath(); ctx.rect(-200, -200, 400, 120); ctx.clip(); ctx.translate(0, 10); ctx.globalAlpha = 0.28; ctx.filter = 'blur(6px)'; path(); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();
        ctx.save(); path(); ctx.clip(); ctx.fillStyle = rg(ctx, lx * 80, -230, 10, 270, [[0, tint(hc, 0.12)], [0.7, hc], [1, shade(hc, 0.5)]]); ctx.fillRect(-220, -320, 440, 360);
        comb(); ctx.fillStyle = rg(ctx, lx * 60, -200, 4, 150, [[0, col(key, 0.14 * (Lt.k ?? 1))], [1, col(key, 0)]]); ctx.fillRect(-220, -320, 440, 360);
        if (grey > 0.02) { const r2 = rngFrom(19); ctx.strokeStyle = `rgba(225,222,216,${0.4 * grey})`; ctx.lineWidth = 1.4; for (let k = 0; k < 160; k++) { const px = -160 + r2() * 320, py = -280 + r2() * 240; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 6, py + 8, px + 10, py + 18); ctx.stroke(); } }
        ctx.restore();
        ctx.save(); ctx.filter = 'blur(2px)'; ctx.strokeStyle = col(hc, 0.5); ctx.lineWidth = 4; path(); ctx.stroke(); ctx.restore();
    };
    const back = x => x * fx(1) < 0 && Math.abs(x) > 100, sh = pts => pts.map(([x, y]) => [x + (back(x) ? fx(-16) * 1.3 : fx(y < -200 ? -14 : 6)), y]);
    if (P.hair === 'crop') {   // close-cut: a tight cap with a straight hairline, short bristles combed up and back
        const pts = sh([[-150, -60], [-160, -150], [-122, -236], [-30, -272], [70, -268], [140, -224], [162, -140], [150, -60], [140, -100], [126, -150], [80, -170], [20, -176], [-40, -176], [-100, -168], [-132, -140], [-140, -100]]);
        capFill(pts, 0.8, () => { const r = rngFrom(P.seed || 3); ctx.lineCap = 'round';
            for (let k = 0; k < 900; k++) { const px = -170 + r() * 340, py = -290 + r() * 200, a = Math.atan2(py + 120, px) + (r() - 0.5) * 0.5, L_ = 7 + r() * 9;
                ctx.strokeStyle = r() < 0.3 ? tintA(hc, 0.3, 0.35) : shadeA(hc, 0.5, 0.5); ctx.lineWidth = 1 + r(); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * L_, py + Math.sin(a) * L_); ctx.stroke(); }
            // the sides are cut shorter: skin shows through at the temples
            for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, sd * 150, -70, 4, 70, [[0, col(P.skin.base, 0.55)], [1, col(P.skin.base, 0)]]); ctx.fillRect(-220, -320, 440, 360); } });
    } else if (P.hair === 'part') {   // a 1950s side parting, combed flat with pomade: long strokes and a high sheen
        const pts = sh([[-150, -50], [-160, -150], [-118, -244], [-20, -276], [96, -258], [156, -190], [162, -100], [152, -50], [140, -90], [128, -150], [96, -178], [36, -172], [-30, -170], [-84, -168], [-120, -148], [-138, -96]]);
        capFill(pts, 0.85, () => { ttComb(ctx, P, hc, key, lx, 'side', fx, P.seed || 1);
            ctx.strokeStyle = shadeA(hc, 0.6, 0.75); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-60 + fx(6), -256); ctx.lineTo(-56 + fx(8), -170); ctx.stroke();
            ctx.strokeStyle = col(key, 0.22); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-40 + fx(6), -250); ctx.quadraticCurveTo(50, -262, 130 + fx(-6), -200); ctx.stroke(); });
    } else if (P.hair === 'jbun') {   // combed back from a slight side part: the cap, smooth, a soft wave at the temple
        const pts = sh([[-150, -10], [-164, -130], [-120, -236], [0, -266], [120, -236], [164, -130], [150, -10], [138, -40], [130, -104], [98, -150], [40, -168], [-10, -164], [-60, -166], [-104, -150], [-132, -104], [-140, -40]]);
        capFill(pts, 0.85, () => { ttComb(ctx, P, hc, key, lx, 'part', fx, P.seed || 1);
            ctx.strokeStyle = shadeA(hc, 0.6, 0.7); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-30 + fx(4), -262); ctx.lineTo(-26 + fx(4), -166); ctx.stroke();
            ctx.strokeStyle = col(key, 0.12); ctx.lineWidth = 5; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 60, -230); ctx.quadraticCurveTo(sd * 140, -170, sd * 150, -60); ctx.stroke(); } });
    } else if (P.hair === 'okappa') {   // the bob: a crown cap, blunt bangs across the brow, straight side curtains to the jaw
        const pts = sh([[-156, -40], [-168, -150], [-124, -240], [0, -272], [124, -240], [168, -150], [156, -40], [150, -60], [140, -66], [100, -70], [40, -72], [-20, -72], [-80, -70], [-130, -66], [-150, -60]]);
        capFill(pts, 0.7, () => { const r = rngFrom(41); ctx.lineCap = 'round';
            for (let k = 0; k < 420; k++) { const px = -170 + r() * 340, top_ = -272 + Math.abs(px) * 0.25; const L_ = 60 + r() * 140; ctx.strokeStyle = r() < 0.3 ? tintA(hc, 0.25, 0.25) : shadeA(hc, 0.5, 0.45); ctx.lineWidth = 0.8 + r() * 1.2; ctx.beginPath(); ctx.moveTo(px * 0.6, top_); ctx.quadraticCurveTo(px * 0.9, top_ + L_ * 0.5, px, Math.min(-70, top_ + L_)); ctx.stroke(); } });
        // the blunt fringe edge: a slight unevenness, strands separating
        ctx.save(); ctx.strokeStyle = shadeA(hc, 0.2, 0.9); ctx.lineWidth = 2; for (let k = 0; k < 40; k++) { const px = -140 + k * 7 + fx(6), sw = fbm(t * 0.6 + k, 3) * 2; ctx.beginPath(); ctx.moveTo(px, -100); ctx.lineTo(px + sw, -66 + (k % 3) * 2); ctx.stroke(); } ctx.restore();
        // side curtains to the jawline, cut straight
        const sw = fbm(t * 0.5, (P.seed || 1) * 2) * 6 + (e.hairLag || 0) * 24;
        for (const sd of [-1, 1]) { const far = sd === (yaw > 0 ? -1 : 1), o = fx(-10) * (far ? 1.2 : 0.6);
            const pts2 = [[sd * 126 + o, -160], [sd * 140 + o, -60], [sd * 146 + o, 60], [sd * 140 + sw * 0.4 + o, 150], [sd * 186 + sw + o, 162], [sd * 192 + sw * 0.6 + o, 40], [sd * 184 + o, -100], [sd * 150 + o, -200]];
            hvCurtain(ctx, P, pts2, lx, key, sd, t, 0.5); }
    } else return _dcHair0(ctx, P, e, Lt, t, fx);
    // the tenugui: a cotton towel tied round the head, indigo pattern on white, knotted at the side, ends sticking out
    if (P.band === 'tenugui') {
        const by = -160, bc = '#e8e4da';
        ctx.save(); ctx.fillStyle = lg(ctx, 0, by - 30, 0, by + 30, [[0, tint(bc, 0.2)], [0.5, bc], [1, shade(bc, 0.35)]]);
        ctx.beginPath(); ctx.moveTo(-166 + fx(-10), by + 14); ctx.quadraticCurveTo(fx(6), by - 50, 166 + fx(-10), by + 14); ctx.lineTo(168 + fx(-10), by + 58); ctx.quadraticCurveTo(fx(6), by - 2, -168 + fx(-10), by + 58); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(40,60,110,0.75)'; ctx.lineWidth = 4; for (let k = 0; k < 14; k++) { const px = -170 + k * 26; ctx.beginPath(); ctx.moveTo(px, by - 40); ctx.lineTo(px + 14, by + 60); ctx.stroke(); }
        ctx.fillStyle = 'rgba(30,20,40,0.18)'; ctx.fillRect(-200, by + 34, 400, 30); ctx.restore();
        ctx.strokeStyle = 'rgba(60,50,40,0.45)'; ctx.lineWidth = 2; ctx.stroke();
        // the knot at the wearer's left temple, two ends
        const kx = 150 + fx(-10), ky = by + 26, sway = fbm(t * 1.1, 9) * 0.1;
        ctx.save(); ctx.translate(kx, ky); ctx.fillStyle = shade(bc, 0.12); ellipse(ctx, 0, 0, 24, 20, 0.3); ctx.fill(); ctx.stroke();
        for (const [a, L_] of [[-0.6 + sway, 62], [0.25 + sway, 54]]) { ctx.save(); ctx.rotate(a); ctx.fillStyle = lg(ctx, 0, -12, 0, 12, [[0, tint(bc, 0.1)], [1, shade(bc, 0.3)]]); ctx.beginPath(); ctx.moveTo(10, -10); ctx.quadraticCurveTo(L_ * 0.6, -16, L_, -6); ctx.lineTo(L_ - 4, 12); ctx.quadraticCurveTo(L_ * 0.5, 10, 10, 10); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(60,50,40,0.45)'; ctx.stroke();
            ctx.strokeStyle = 'rgba(40,60,110,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(L_ * 0.4, -10); ctx.lineTo(L_ * 0.5, 8); ctx.stroke(); ctx.restore(); }
        ctx.restore(); ctx.restore();
    }
    if (P.cap === 'nurse') {   // a starched white cap pinned on top
        ctx.save(); ctx.translate(fx(-10), -248); ctx.fillStyle = lg(ctx, -120, 0, 120, 0, [[0, '#b8bcc4'], [0.5 + lx * 0.25, '#fbfbf8'], [1, '#a8acb4']]);
        ctx.beginPath(); ctx.moveTo(-120, 20); ctx.quadraticCurveTo(-100, -50, 0, -58); ctx.quadraticCurveTo(100, -50, 120, 20); ctx.quadraticCurveTo(0, -4, -120, 20); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(90,94,104,0.6)'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.strokeStyle = 'rgba(60,70,110,0.7)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-104, 0); ctx.quadraticCurveTo(0, -24, 104, 0); ctx.stroke(); ctx.restore();
    }
};
// face accessories after the face: round celluloid glasses
const _dcFaceFront0 = hvFaceFront;
hvFaceFront = function (ctx, x, y, s, P, ex, Lt, t) {
    _dcFaceFront0(ctx, x, y, s, P, ex, Lt, t);
    if (P.glasses !== 'round') return;
    const e = Object.assign({}, TT_EX0, ex), yaw = clamp(e.yaw, -0.5, 0.5), fx = k => yaw * k * 3.0, pf = e.pitch * 34;
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.roll || 0); ctx.scale(s, s); ctx.translate(0, -e.pitch * 6 + (e.bob || 0) * 14 + pf * 0.8);
    for (const sd of [-1, 1]) { const cx = sd * 62 + fx(38), far = sd === (yaw > 0 ? -1 : 1), rx = 46 * (far ? 1 - Math.abs(yaw) * 0.6 : 1);
        ctx.fillStyle = 'rgba(210,228,255,0.07)'; ellipse(ctx, cx, 2, rx, 44); ctx.fill();
        ctx.strokeStyle = '#1a1210'; ctx.lineWidth = 7; ellipse(ctx, cx, 2, rx, 44); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, 2, rx - 10, 34, 0, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
        ctx.strokeStyle = col(Lt.key || '#fff', 0.35); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, 2, rx + 2, 46, 0, -0.9, -0.3); ctx.stroke();
        if (!far || Math.abs(yaw) < 0.3) { ctx.strokeStyle = '#1a1210'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx + sd * rx, -6); ctx.lineTo(sd * 150 * P.w - fx(10), -12); ctx.stroke(); } }
    ctx.strokeStyle = '#1a1210'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-18 + fx(38), -6); ctx.quadraticCurveTo(fx(40), -18, 18 + fx(38), -6); ctx.stroke();
    ctx.restore();
};
// ---------------------------------------------------------------- busts (clothes)
ttBust = function (ctx, P, e, Lt, t, o) {
    const T = P.top;
    if (!['hanten', 'kimono', 'kappogi', 'blouse', 'nurse', 'yukata'].includes(T) || o.night) return _dcBust0(ctx, P, e, Lt, t, o);
    const S = P.skin, nk = 68 * P.neck, sh = -e.shoulders * 34, br = e.breath * 16, lx = Lt.x ?? 0.5;
    const shW = (P.child ? 255 : 330) * (P.female ? 0.95 : 1.1), top = 300 + sh - br, nc = clamp(e.neck);
    // neck (as Tetanus)
    ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, shade(S.base, 0.35)], [0.5 + lx * 0.2, S.base], [1, shade(S.base, 0.4)]]);
    ctx.beginPath(); ctx.moveTo(-nk, 120); ctx.lineTo(-nk - 6 - nc * 6, 300 + sh); ctx.lineTo(nk + 6 + nc * 6, 300 + sh); ctx.lineTo(nk, 120); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rg(ctx, 0, 200, 4, 110, [[0, col(S.dark, 0.6)], [1, col(S.dark, 0)]]); ellipse(ctx, 0, 210 + 40 * e.jaw, 90, 60); ctx.fill();
    if (nc > 0.03) for (const sd of [-1, 1]) { ctx.lineCap = 'round'; ctx.strokeStyle = col(S.light, 0.4 * nc); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(sd * (nk - 4), 140); ctx.quadraticCurveTo(sd * (nk * 0.6), 230, sd * 20, top + 4); ctx.stroke();
        ctx.strokeStyle = col(S.dark, 0.45 * nc); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sd * (nk - 18), 150); ctx.quadraticCurveTo(sd * (nk * 0.4), 230, sd * 6, top - 4); ctx.stroke(); }
    if (!P.female && !P.child) { ctx.fillStyle = rg(ctx, 4, 226 - nc * 6, 2, 20, [[0, col(S.light, 0.22 + 0.15 * nc)], [1, col(S.light, 0)]]); ellipse(ctx, 4, 228 - nc * 6, 14, 20); ctx.fill(); }
    if ((P.age || 0) > 0.4) { const a = clamp((P.age - 0.4) / 0.6); ctx.strokeStyle = col(S.dark, 0.35 * a); ctx.lineWidth = 3; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(-nk + 6, 236 + k * 30); ctx.quadraticCurveTo(0, 248 + k * 30, nk - 6, 236 + k * 30); ctx.stroke(); } }
    if (e.sweat > 0.2) { const r = rngFrom(3); for (let k = 0; k < 10; k++) { ctx.fillStyle = `rgba(255,244,228,${0.5 * e.sweat})`; ellipse(ctx, (r() - 0.5) * nk * 1.6, 150 + r() * 130, 2.4, 3.6); ctx.fill(); } }
    const shoulders = (wid, lift = 0) => { ctx.beginPath(); ctx.moveTo(-nk - 4, 250 + sh * 0.6 - lift); ctx.quadraticCurveTo(-nk - 60, top + 10 - lift, -wid + 30, top + 40 - lift); ctx.quadraticCurveTo(-wid - 10, top + 70, -wid - 20, top + 220); ctx.lineTo(-wid - 20, 2600); ctx.lineTo(wid + 20, 2600); ctx.lineTo(wid + 20, top + 220); ctx.quadraticCurveTo(wid + 10, top + 70, wid - 30, top + 40 - lift); ctx.quadraticCurveTo(nk + 60, top + 10 - lift, nk + 4, 250 + sh * 0.6 - lift); ctx.closePath(); };
    const shadeG = (wid) => lg(ctx, -wid, 0, wid, 0, [[0, 'rgba(0,0,0,0.5)'], [0.5 + lx * 0.25, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.55)']]);
    const cloth = (c, kind, lift = 0, wid = shW + 8) => { shoulders(wid, lift); ctx.fillStyle = c; ctx.fill(); if (kind) { ctx.save(); shoulders(wid, lift); ctx.clip(); dcClothFill(ctx, kind, c, 0, top, 900, 2000, P.child ? 0.8 : 1); ctx.restore(); }
        ctx.save(); shoulders(wid, lift); ctx.clip(); ctx.fillStyle = shadeG(wid); ctx.fillRect(-wid - 40, top - 120, wid * 2 + 80, 2700);
        ctx.fillStyle = lg(ctx, 0, top, 0, top + 700, [[0, 'rgba(255,255,255,0)'], [1, col(Lt.amb || '#101018', 0.45)]]); ctx.fillRect(-wid - 40, top - 120, wid * 2 + 80, 2700); ctx.restore();
        shoulders(wid, lift); ctx.strokeStyle = shadeA(c, 0.7, 0.6); ctx.lineWidth = 2.5; ctx.stroke(); };
    const rim = (wid) => { ctx.strokeStyle = col(Lt.rim, 0.35 * (Lt.rimK ?? 0.6)); ctx.lineWidth = 6; ctx.beginPath(); const rsd = lx > 0 ? -1 : 1; ctx.moveTo(rsd * (nk + 4), 250 + sh * 0.6); ctx.quadraticCurveTo(rsd * (nk + 60), top + 10, rsd * (wid - 30), top + 40); ctx.quadraticCurveTo(rsd * (wid + 10), top + 70, rsd * (wid + 20), top + 220); ctx.stroke(); };
    const folds = (c, n, seed, a = 0.35) => { const r = rngFrom(seed); ctx.strokeStyle = shadeA(c, 0.6, a); ctx.lineWidth = 3; for (let k = 0; k < n; k++) { const sd = k % 2 ? 1 : -1, x0 = sd * (60 + r() * shW * 0.7); ctx.beginPath(); ctx.moveTo(x0, top + 60 + r() * 60); ctx.quadraticCurveTo(x0 + sd * 20, top + 220, x0 + sd * (10 + r() * 30), top + 420); ctx.stroke(); }
        // the soft light catching the top of each fold
        ctx.strokeStyle = col(Lt.key || '#fff', 0.12); ctx.lineWidth = 4; const r2 = rngFrom(seed + 1); for (let k = 0; k < n; k++) { const sd = k % 2 ? 1 : -1, x0 = sd * (64 + r2() * shW * 0.7) + 8; ctx.beginPath(); ctx.moveTo(x0, top + 70 + r2() * 60); ctx.quadraticCurveTo(x0 + sd * 20, top + 220, x0 + sd * (10 + r2() * 30), top + 380); ctx.stroke(); } };
    // a wrap collar (left over right as worn: the panel from the wearer's left, screen right, lies on top, running
    // down to screen left). band: the collar band colour; inner: the under-collar (han-eri) colour; depth: how low the V
    const wrap = (band, inner, depth = 330, bw = 46) => {
        // the under-collar V (white han-eri)
        if (inner) { ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, shade(inner, 0.2)], [0.5 + lx * 0.2, inner], [1, shade(inner, 0.25)]]);
            ctx.beginPath(); ctx.moveTo(-nk - 4, top - 34); ctx.lineTo(-12, top + depth * 0.62); ctx.lineTo(12, top + depth * 0.62); ctx.lineTo(nk + 4, top - 34); ctx.lineTo(nk + 34, top - 20); ctx.lineTo(-20, top + depth * 0.86); ctx.lineTo(-nk - 34, top - 20); ctx.closePath(); ctx.fill(); }
        // the skin V above the collars
        ctx.fillStyle = lg(ctx, 0, top - 40, 0, top + depth * 0.5, [[0, S.base], [1, shade(S.base, 0.35)]]); ctx.beginPath(); ctx.moveTo(-nk + 10, top - 40); ctx.lineTo(0, top + depth * 0.5); ctx.lineTo(nk - 10, top - 40); ctx.closePath(); ctx.fill();
        // under panel (wearer's right, screen left): its band runs from screen-left neck down toward screen right
        const bandPath = (sd) => { const ex = sd > 0 ? -90 : 30, ey = sd > 0 ? depth + 60 : depth - 20; ctx.beginPath(); ctx.moveTo(sd * (nk + 2), top - 50); ctx.lineTo(sd * (nk + 2 + bw), top - 36); ctx.lineTo(ex + bw * 0.5, top + ey + bw); ctx.lineTo(ex - bw * 0.3, top + ey); ctx.closePath(); };
        for (const sd of [-1, 1]) { bandPath(sd); ctx.fillStyle = lg(ctx, sd * nk, top, -sd * 40, top + depth, [[0, sd * lx > 0 ? tint(band, 0.12) : shade(band, 0.15)], [1, shade(band, 0.35)]]); ctx.fill(); ctx.strokeStyle = shadeA(band, 0.7, 0.7); ctx.lineWidth = 2.5; ctx.stroke(); }
        // the shadow the top band casts on the under band
        ctx.save(); bandPath(-1); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.translate(-10, 8); bandPath(1); ctx.fill(); ctx.restore();
        bandPath(1); ctx.fillStyle = lg(ctx, nk, top, -40, top + depth, [[0, lx > 0 ? tint(band, 0.16) : shade(band, 0.1)], [1, shade(band, 0.3)]]); ctx.fill(); ctx.strokeStyle = shadeA(band, 0.7, 0.7); ctx.lineWidth = 2.5; ctx.stroke();
    };
    if (T === 'hanten') {
        // a white cotton undershirt (crew), the indigo work jacket open over it, its dark collar band (eri) down both edges
        const shirt = '#e6e0d2', jk = P.jacket || '#2a3a5a';
        cloth(shirt, null); folds(shirt, 5, 4, 0.25);
        ctx.strokeStyle = shade(shirt, 0.25); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-nk - 6, top - 26); ctx.quadraticCurveTo(0, top + 40, nk + 6, top - 26); ctx.stroke();
        for (const sd of [-1, 1]) { ctx.save(); ctx.beginPath(); ctx.moveTo(sd * (nk + 8), top - 44); ctx.lineTo(sd * (shW + 60), top - 44); ctx.lineTo(sd * (shW + 60), 2600); ctx.lineTo(sd * (100 + 20 * sd * (sd > 0 ? 0 : 1)), 2600); ctx.lineTo(sd * 92, top + 300); ctx.closePath(); ctx.clip();
            cloth(jk, P.towel ? 'stripe' : 'kasuri'); folds(jk, 6, 7 + sd, 0.4); ctx.restore();
            ctx.fillStyle = lg(ctx, sd * nk, top, sd * 92, top + 600, [[0, '#1a1a22'], [1, '#0e0e14']]); ctx.beginPath(); ctx.moveTo(sd * (nk + 6), top - 46); ctx.lineTo(sd * (nk + 50), top - 34); ctx.lineTo(sd * 140, top + 300); ctx.lineTo(sd * 150, 2600); ctx.lineTo(sd * 96, 2600); ctx.lineTo(sd * 90, top + 300); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = col(Lt.key, 0.18); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sd * (nk + 50), top - 30); ctx.lineTo(sd * 140, top + 300); ctx.stroke(); }
        // white kanji-free crest lettering would be a stereotype prop; keep the jacket plain apart from the kasuri weave
        if (P.towel) { const tw = '#d8d2c4'; for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, sd * nk, top, sd * 160, top + 300, [[0, tint(tw, 0.1)], [1, shade(tw, 0.3)]]); ctx.beginPath(); ctx.moveTo(sd * (nk - 10), top - 60); ctx.quadraticCurveTo(sd * (nk + 60), top - 50, sd * (nk + 70), top + 20); ctx.lineTo(sd * 120, top + 340); ctx.lineTo(sd * 60, top + 340); ctx.quadraticCurveTo(sd * 60, top + 60, sd * (nk - 30), top - 20); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(80,70,60,0.5)'; ctx.lineWidth = 2; ctx.stroke(); } }
        rim(shW + 8);
    } else if (T === 'kimono' || T === 'kappogi' || T === 'yukata') {
        const kc = T === 'yukata' ? (P.yukata || '#e6e2d8') : (P.kimono || '#4a5a74'), kind = T === 'yukata' ? 'yukata' : (P.pattern || 'kasuri');
        cloth(kc, kind); folds(kc, 8, 5);
        if (T === 'kappogi') {   // the white smock over it: its own crossed collar a little lower, gathered at the neck
            const kp = '#ece8de'; ctx.save(); shoulders(shW + 14); ctx.clip(); ctx.fillStyle = kp; ctx.fillRect(-shW - 40, top - 40, shW * 2 + 80, 2700); dcClothFill(ctx, 'stripe', kp, 0, top, 900, 2000, 2.2);
            ctx.fillStyle = shadeG(shW + 14); ctx.fillRect(-shW - 40, top - 120, shW * 2 + 80, 2700); ctx.restore(); folds(kp, 10, 8, 0.3);
            wrap(kc, '#f2eee6', 300, 40); ctx.strokeStyle = 'rgba(120,110,100,0.5)'; ctx.lineWidth = 3; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * (nk + 50), top - 30); ctx.lineTo(sd * 60, top + 380); ctx.stroke(); }
        } else wrap(T === 'yukata' ? '#ccc6b8' : shade(kc, 0.12), T === 'yukata' ? null : '#f0ece2', T === 'yukata' ? 380 : 330, T === 'yukata' ? 36 : 46);
        if (P.haori) { for (const sd of [-1, 1]) { ctx.save(); ctx.beginPath(); ctx.moveTo(sd * (nk + 40), top - 40); ctx.lineTo(sd * (shW + 60), top - 40); ctx.lineTo(sd * (shW + 60), 2600); ctx.lineTo(sd * 170, 2600); ctx.lineTo(sd * 150, top + 200); ctx.closePath(); ctx.clip(); cloth(P.haori, 'knit'); ctx.restore(); ctx.strokeStyle = shade(P.haori, 0.4); ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(sd * (nk + 40), top - 34); ctx.lineTo(sd * 156, top + 220); ctx.lineTo(sd * 172, 2600); ctx.stroke(); } }
        rim(shW + 8);
    } else if (T === 'blouse') {
        const bl = '#efe9de', cd = P.cardigan || '#a8302c';
        cloth(bl, null); folds(bl, 4, 2, 0.2);
        for (const sd of [-1, 1]) { ctx.save(); ctx.beginPath(); ctx.moveTo(sd * (nk + 20), top - 40); ctx.lineTo(sd * (shW + 60), top - 40); ctx.lineTo(sd * (shW + 60), 2600); ctx.lineTo(sd * 46, 2600); ctx.lineTo(sd * 40, top + 150); ctx.closePath(); ctx.clip(); cloth(cd, 'knit'); ctx.restore();
            ctx.strokeStyle = shade(cd, 0.25); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(sd * (nk + 20), top - 36); ctx.lineTo(sd * 40, top + 150); ctx.lineTo(sd * 46, 2600); ctx.stroke(); }
        for (let k = 0; k < 3; k++) { ctx.fillStyle = '#e8dcc0'; ellipse(ctx, -46, top + 220 + k * 110, 8, 8); ctx.fill(); }
        // round (Peter Pan) collar
        for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, 0, top - 30, 0, top + 70, [[0, '#ffffff'], [1, '#d8d2c6']]); ctx.beginPath(); ctx.moveTo(sd * 4, top + 10); ctx.quadraticCurveTo(sd * 10, top - 40, sd * (nk + 6), top - 34); ctx.quadraticCurveTo(sd * (nk + 36), top + 10, sd * (nk - 4), top + 46); ctx.quadraticCurveTo(sd * 34, top + 54, sd * 4, top + 10); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(110,100,90,0.5)'; ctx.lineWidth = 2.5; ctx.stroke(); }
        rim(shW + 8);
    } else if (T === 'nurse') {
        const wc = '#eeece6'; cloth(wc, null); folds(wc, 8, 6, 0.25);
        for (const sd of [-1, 1]) { ctx.fillStyle = sd * lx > 0 ? '#fbfaf6' : '#cfccc4'; ctx.beginPath(); ctx.moveTo(sd * 6, top + 6); ctx.lineTo(sd * (nk + 10), top - 50); ctx.lineTo(sd * (nk + 64), top - 10); ctx.lineTo(sd * 60, top + 90); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(110,110,120,0.5)'; ctx.lineWidth = 2.5; ctx.stroke(); }
        ctx.strokeStyle = 'rgba(120,120,130,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, top + 20); ctx.lineTo(0, 2600); ctx.stroke(); for (let k = 0; k < 3; k++) { ctx.fillStyle = '#d8d8d4'; ellipse(ctx, 10, top + 110 + k * 120, 7, 7); ctx.fill(); }
        rim(shW + 8);
    }
};
