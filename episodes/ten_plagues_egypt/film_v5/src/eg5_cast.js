// ============================================================================
// THE TEN PLAGUES OF EGYPT · V5 cast and wardrobe additions (shared by every V5 sequence).
//
// Wardrobe the V4 rig did not have, added here with the same hook pattern eg_cast.js uses (the V4 modules are
// unchanged):
//   * hair 'headcloth'  a man's head cloth (undyed or striped wool) that frames the face and falls over the shoulders,
//                       held by a cord round the brow (Moses, Aaron, Hebrew men, shepherds)
//   * hair 'veil'       a woman's head covering over dark hair parted at the brow (Hebrew women)
//   * P.fullBeard       a natural full beard and moustache { col, len, grey, curl } that moves with the jaw
//   * attire 'robe'     an ankle-length tunic (wool, undyed or patterned like the Asiatic tunics of Beni Hasan) with
//                       a sash, elbow-length sleeves over the arms, and an optional open mantle (P.mantle: a colour)
//                       hanging from the shoulders behind the body with its front edges down the sides
//   * C5.staff          a shepherd's staff (a long knotted shaft with a crook) through a gripping hand
//   * C5.citizen(seed)  a varied Egyptian (or Hebrew) persona for crowds: sex, age, build, skin, hair, linen, collar
// Cast (new people only; Pharaoh keeps his approved identity):
//   Moses   an old man (Exodus 7:7: eighty), lean, white-grey beard to the chest, deep-set eyes under heavy brows, a
//           dark brown mantle over an undyed tunic, a cord round the head cloth; marker: the staff and the white beard
//   Aaron   his elder brother, broader, a darker grey beard, a blue-striped head cloth and a madder-red sash
//   Hebrew family (the lamb's blood, Goshen, the Exodus): Eli the father, Adah the mother, Noa their daughter, Ezra
//           their son; patterned tunics in madder red, indigo and ochre
//   Opening: Nefret (the gasp at the river), Meryt and her son Kha (the riverbank), Sahu the fisherman
//   Court magicians (gnats, boils): Djedi and Rensi, shaved priests with leopard-skin stoles
// ============================================================================
'use strict';
// the V5 master-time shot registry (eg5_main.js uses it): F5.shot(a, b, fn(ctx, t, lt, dur), post)
const F5 = { SHOTS: [] };
F5.shot = (a, b, fn, post, o = {}) => F5.SHOTS.push(Object.assign({ a, b, fn, post, v5: true }, o));
const C5 = {};
const HB_WOOL = '#d9ccb0', HB_BROWN = '#6a4a30', HB_MADDER = '#9a3a2a', HB_INDIGO = '#2e3f6e', HB_OCHRE = '#c08a34';

// ---------------------------------------------------------------- the people
C5.moses = { name: 'Moses', eg: true, skin: EG_SKIN.bronze, hair: 'headcloth', hairCol: '#d8d4cc', female: false, w: 0.94, jawW: 0.98, chin: 1.06, eyeS: 0.9, noseW: 1.08, lipT: 0.8,
    age: 0.9, neck: 1.0, iris: '#3a2814', browW: 1.45, seed: 701, kohl: 0, grey: 0.9,
    fullBeard: { col: '#e6e0d4', len: 1.35, grey: 1, curl: 0.4 }, hoodCol: '#cfc2a4', hoodStripe: null, cord: '#4a3020',
    attire: 'robe', linen: '#d2c4a2', robeStripe: null, sash: '#7a5a3a', mantle: '#5a3a24', build: 0.96 };
C5.aaron = { name: 'Aaron', eg: true, skin: EG_SKIN.umber, hair: 'headcloth', hairCol: '#4a4038', female: false, w: 1.02, jawW: 1.06, chin: 1.02, eyeS: 0.94, noseW: 1.12, lipT: 0.9,
    age: 0.86, neck: 1.08, iris: '#2e1c10', browW: 1.35, seed: 711, kohl: 0, grey: 0.6,
    fullBeard: { col: '#8a8078', len: 1.0, grey: 0.6, curl: 0.6 }, hoodCol: '#e2d8c2', hoodStripe: '#2e3f6e', cord: '#2a2018',
    attire: 'robe', linen: '#e0d2b4', robeStripe: ['#2e3f6e', 0.18], sash: HB_MADDER, mantle: '#3e4a62', build: 1.06 };
C5.eli = { name: 'Eli', eg: true, skin: EG_SKIN.bronze, hair: 'headcloth', hairCol: '#1a1210', female: false, w: 1.0, jawW: 1.04, chin: 1.04, eyeS: 0.98, noseW: 1.06, lipT: 0.94,
    age: 0.36, neck: 1.08, iris: '#3a2412', browW: 1.3, seed: 721, kohl: 0, fullBeard: { col: '#1c1410', len: 0.7, grey: 0, curl: 0.7 }, hoodCol: '#d6c8a8', hoodStripe: HB_MADDER, cord: '#2a1a10',
    attire: 'robe', linen: '#d8c8a4', robeStripe: [HB_MADDER, 0.22], sash: HB_INDIGO, build: 1.02 };
C5.adah = { name: 'Adah', eg: true, skin: EG_SKIN.honey, hair: 'veil', hairCol: '#140c0a', female: true, w: 0.93, jawW: 0.86, chin: 0.98, eyeS: 1.08, noseW: 0.94, lipT: 1.08,
    age: 0.28, neck: 0.9, iris: '#3a2210', seed: 731, kohl: 0.25, veilCol: HB_INDIGO, attire: 'robe', linen: '#cdb994', robeStripe: [HB_OCHRE, 0.2], sash: HB_MADDER };
C5.noa = { name: 'Noa', eg: true, skin: EG_SKIN.honey, hair: 'veil', hairCol: '#140c0a', female: true, child: true, w: 0.98, jawW: 0.82, chin: 0.84, eyeS: 1.18, noseW: 0.84, lipT: 0.95,
    age: 0, neck: 0.8, iris: '#3a2412', seed: 741, kohl: 0, veilCol: HB_MADDER, attire: 'robe', linen: '#d8c8a4', sash: HB_OCHRE };
C5.ezra = { name: 'Ezra', eg: true, skin: EG_SKIN.bronze, hair: 'headcloth', hairCol: '#140c0a', female: false, child: true, w: 0.98, jawW: 0.82, chin: 0.84, eyeS: 1.18, noseW: 0.84, lipT: 0.95,
    age: 0, neck: 0.78, iris: '#3a2412', seed: 751, kohl: 0, hoodCol: '#e0d4bc', hoodStripe: HB_OCHRE, attire: 'robe', linen: '#d2c09c', robeStripe: [HB_INDIGO, 0.2], sash: HB_MADDER };
// the opening (plague I): new V5 bodies for the approved V3 faces (eg_cast.js EG_PERS)
C5.nefret = Object.assign({}, EG_PERS.nefret, { attire: 'sheath', linen: '#f0e8d6', border: '#1f6a8a', sash: '#c8902a', collar: true, collarRows: 3, collarCols: [EG_TURQ, EG_GOLD, EG_CARN], bracelet: EG_GOLD, bobLen: 1.2 });
C5.meryt = Object.assign({}, EG_PERS.meryt, { attire: 'sheath', linen: '#e8dcc0', border: '#a8322a', collar: true, collarRows: 2, collarCols: [EG_CARN, EG_GOLD], bracelet: EG_TURQ });
C5.sahu = Object.assign({}, EG_PERS.sahu, { attire: 'kilt', linen: '#dccfb0', belt: '#6a4a2a', kiltLen: 0.8, build: 1.05 });
if (EG_PERS.kha) C5.kha = Object.assign({}, EG_PERS.kha, { attire: 'kilt', linen: '#efe6d2', kiltLen: 0.7, child: true });
else C5.kha = { name: 'Kha', eg: true, skin: EG_SKIN.sand, hair: 'lock', hairCol: '#120c0a', female: false, child: true, w: 0.98, jawW: 0.82, chin: 0.84, eyeS: 1.18, noseW: 0.84, lipT: 0.95, age: 0, neck: 0.8, iris: '#3a2412', seed: 141, kohl: 0.5, attire: 'kilt', linen: '#efe6d2', kiltLen: 0.7 };
// court magicians: shaved priests, white linen, a leopard-skin stole (here a spotted sash)
C5.djedi = { name: 'Djedi', eg: true, skin: EG_SKIN.royal, hair: 'shaved', hairCol: '#2a2420', female: false, w: 1.04, jawW: 1.06, chin: 1.0, eyeS: 0.92, noseW: 1.1, lipT: 0.9,
    age: 0.55, neck: 1.04, iris: '#2e1c10', seed: 761, kohl: 1, attire: 'kilt', linen: '#f2ecdc', belt: EG_GOLD, kiltLen: 0.98, collar: true, collarRows: 2, collarCols: [EG_GOLD, EG_LAPIS], leopard: true, build: 1.08 };
C5.rensi = { name: 'Rensi', eg: true, skin: EG_SKIN.bronze, hair: 'shaved', hairCol: '#2a2420', female: false, w: 0.92, jawW: 0.94, chin: 1.08, eyeS: 0.96, noseW: 1.0, lipT: 0.86,
    age: 0.4, neck: 0.96, iris: '#3a2412', seed: 771, kohl: 1, attire: 'kilt', linen: '#f2ecdc', belt: '#8a6a44', kiltLen: 0.98, collar: true, collarRows: 2, collarCols: [EG_TURQ, EG_GOLD], leopard: true };

// a varied persona for crowds (deterministic per seed). o: { female, child, elder, hebrew }
C5.citizen = function (seed, o = {}) {
    const r = rngFrom(seed * 7919 + 13);
    const female = o.female ?? (r() < 0.5), child = o.child ?? (r() < 0.14), elder = !child && (o.elder ?? (r() < 0.16));
    const skins = ['honey', 'bronze', 'umber', 'sand', 'royal', 'ebony'], sk = EG_SKIN[skins[Math.floor(r() * skins.length)]];
    const P = { name: 'citizen ' + seed, eg: true, skin: sk, female, child, seed: 1000 + seed, hairCol: ['#120c0a', '#1a100c', '#0e0a0a', '#24160e'][Math.floor(r() * 4)],
        w: 0.9 + r() * 0.14, jawW: (female ? 0.82 : 0.96) + r() * 0.16, chin: 0.92 + r() * 0.16, eyeS: (child ? 1.12 : 0.9) + r() * 0.18, noseW: 0.86 + r() * 0.3, lipT: 0.84 + r() * 0.3,
        age: child ? 0 : elder ? 0.65 + r() * 0.3 : 0.12 + r() * 0.4, neck: (female || child ? 0.82 : 0.96) + r() * 0.14, iris: ['#3a2412', '#2e1c10', '#4a2a12', '#3e2410'][Math.floor(r() * 4)],
        browW: female ? 1 : 1.1 + r() * 0.3, kohl: female ? 0.7 + r() * 0.3 : r() * 0.8, build: 0.92 + r() * 0.18 };
    if (o.hebrew) {
        P.kohl = 0; P.attire = 'robe'; P.linen = [HB_WOOL, '#cdb994', '#d8c8a4', '#bfae8c'][Math.floor(r() * 4)];
        P.robeStripe = r() < 0.7 ? [[HB_MADDER, HB_INDIGO, HB_OCHRE, '#4a6a3a'][Math.floor(r() * 4)], 0.16 + r() * 0.1] : null; P.sash = [HB_MADDER, HB_INDIGO, HB_OCHRE, HB_BROWN][Math.floor(r() * 4)];
        if (female) { P.hair = 'veil'; P.veilCol = [HB_INDIGO, HB_MADDER, '#d8ccb4', HB_OCHRE, '#5a4a3a'][Math.floor(r() * 5)]; }
        else { P.hair = 'headcloth'; P.hoodCol = ['#d6c8a8', '#e2d8c2', '#c8b898', '#b8a888'][Math.floor(r() * 4)]; P.hoodStripe = r() < 0.6 ? [HB_MADDER, HB_INDIGO, HB_BROWN][Math.floor(r() * 3)] : null; P.cord = '#2a1a10';
            if (!child) P.fullBeard = { col: elder ? '#b8b0a4' : P.hairCol, len: 0.5 + r() * 0.7, grey: elder ? 0.8 : 0, curl: 0.5 + r() * 0.4 }; }
        if (elder) P.mantle = [HB_BROWN, '#4a4a5a', '#7a5a3a'][Math.floor(r() * 3)];
        return Object.assign(P, o.over || {});
    }
    P.hair = female ? 'bob' : child ? (r() < 0.6 ? 'lock' : 'crop') : elder ? (r() < 0.6 ? 'shaved' : 'crop') : (r() < 0.75 ? 'crop' : 'shaved');
    if (female) { P.bobLen = 0.8 + r() * 0.7; P.lid = r() < 0.6 ? ['#2f7a5a', '#1f4a8a', '#1f3f94'][Math.floor(r() * 3)] : null; if (r() < 0.3) P.fillet = EG_GOLD; if (r() < 0.4) P.earring = EG_GOLD; }
    if (elder) { P.grey = 0.5 + r() * 0.4; P.stubble = r() * 0.5; }
    else if (!female && !child) P.stubble = r() < 0.4 ? r() * 0.4 : 0;
    // working people cover their heads against the sun: a linen veil for some women, a plain head cloth for some men
    if (female && !child && r() < 0.3) { P.hair = 'veil'; P.veilCol = ['#efe6d2', '#e2d4b4', '#c8d4dc', '#d8c8a8'][Math.floor(r() * 4)]; P.kohl = Math.max(P.kohl, 0.6); }
    else if (!female && !child && r() < 0.22) { P.hair = 'headcloth'; P.hoodCol = ['#efe6d2', '#e6dcc8', '#d8c8a8'][Math.floor(r() * 3)]; P.hoodStripe = null; P.cord = null; }
    P.attire = female ? 'sheath' : 'kilt';
    P.linen = ['#efe6d2', '#e8dcc0', '#f2ecde', '#e2d4b4', '#d8c8a8', '#e6dcc8'][Math.floor(r() * 6)];
    if (female) { if (r() < 0.6) P.sash = [EG_CARN, '#c8902a', '#a8322a', '#2a6a8a'][Math.floor(r() * 4)]; if (r() < 0.5) P.border = ['#1f6a8a', '#a8322a', EG_GOLD][Math.floor(r() * 3)]; }
    else { P.belt = ['#8a6a44', '#5a3a22', '#6a4a2a', '#a8322a'][Math.floor(r() * 4)]; P.kiltLen = child ? 0.7 : 0.72 + r() * 0.22; }
    if (r() < (female ? 0.75 : 0.35)) { P.collar = true; P.collarRows = 2 + Math.floor(r() * 3); P.collarCols = [[EG_TURQ, EG_GOLD, EG_CARN], [EG_CARN, EG_GOLD], [EG_LAPIS, EG_TURQ, EG_GOLD], [EG_GOLD, EG_TURQ]][Math.floor(r() * 4)]; }
    if (r() < 0.35) P.bracelet = [EG_GOLD, EG_TURQ, EG_CARN][Math.floor(r() * 3)];
    return Object.assign(P, o.over || {});
};

// ---------------------------------------------------------------- head cloth / veil (head space, see tt_face.js)
// one draped cloth over the crown: an outer edge (dome, sides, the drape over the shoulders) and an inner edge (the
// face opening), both in head space; the far side is narrower in a 3/4 view, matching the head outline of ttFace
C5.hoodShape = function (P, e, fx, veil) {
    const hw = 146 * P.w, yaw = e.yaw || 0, far = yaw > 0 ? -1 : 1, sq = sd => sd === far ? 1 - 0.32 * Math.abs(yaw) : 1;
    const ox = (sd, k) => sd * hw * k * sq(sd) + fx(-14), ix = (sd, k) => sd * hw * k + fx(-12) * (sd === far ? 1.5 : 0.6);
    const hemY = veil ? 600 : 560, wB = veil ? 2.2 : 2.1, top = veil ? -292 : -300, brow = veil ? -214 : -194;
    const outer = sd => [[ox(sd, wB), hemY], [ox(sd, 1.78), 330], [ox(sd, 1.36), 170], [ox(sd, 1.2), -30], [ox(sd, 1.08), -196], [ox(sd, 0.64), top + 18]];
    const inner = sd => [[ix(sd, veil ? 1.0 : 0.96), hemY - 18], [ix(sd, 0.98), 320], [ix(sd, 1.02), 190], [ix(sd, 0.97), 40], [ix(sd, 0.95), -96], [ix(sd, 0.7) + fx(4), brow + 14]];
    const L = outer(-1), R = outer(1), iL = inner(-1), iR = inner(1);
    const outline = [...L, [fx(-8), top], ...R.slice().reverse(), ...iR, [fx(-6), brow], ...iL.slice().reverse()];
    const innerEdge = [...iR, [fx(-6), brow], ...iL.slice().reverse()];
    const nk = sd => sd * hw * 0.6 + fx(-2);   // behind the neck: the inside of the cloth shows only beside it, above the shoulders
    const back = [[ox(-1, 1.5), 380], [ox(-1, 1.36), 170], [ox(-1, 1.22), -40], [ox(-1, 1.1), -200], [ox(-1, 0.66), top + 16], [fx(-8), top - 2], [ox(1, 0.66), top + 16], [ox(1, 1.1), -200], [ox(1, 1.22), -40], [ox(1, 1.36), 170], [ox(1, 1.5), 380], [nk(1) + hw * 0.1, 372], [nk(1), 150], [nk(-1), 150], [nk(-1) - hw * 0.1, 372]];
    return { outline, innerEdge, back, hw, hemY, top, brow, far };
};
C5.hoodCol = P => P.hair === 'veil' ? (P.veilCol || HB_INDIGO) : (P.hoodCol || HB_WOOL);
C5.hairBack = function (ctx, P, e, Lt, t, fx) {
    const veil = P.hair === 'veil', H = C5.hoodShape(P, e, fx, veil), base = C5.hoodCol(P);
    // the inside of the cloth, seen behind the neck between the two hanging sides
    ctx.fillStyle = shade(base, 0.42); smoothPath(ctx, H.back, true, 0.4); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, 0, 0, 380, [[0, 'rgba(10,6,4,0.1)'], [1, 'rgba(10,6,4,0.4)']]); smoothPath(ctx, H.back, true, 0.4); ctx.fill();
    ctx.strokeStyle = col(EG_INK, 0.5); ctx.lineWidth = 2.4; smoothPath(ctx, H.back, true, 0.4); ctx.stroke();
};
C5.hairFront = function (ctx, P, e, Lt, t, fx) {
    const veil = P.hair === 'veil', H = C5.hoodShape(P, e, fx, veil), base = C5.hoodCol(P), hw = H.hw;
    const lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0', ds = P4.dev(ctx).s;
    if (veil) {   // dark hair parted under the veil's edge
        ctx.save(); ctx.fillStyle = P.hairCol || '#140c0a'; ctx.beginPath(); ctx.moveTo(-hw * 0.86 + fx(-10), -70); ctx.quadraticCurveTo(-hw * 0.6 + fx(-4), -205, fx(-6), -206); ctx.quadraticCurveTo(hw * 0.6 + fx(-4), -205, hw * 0.86 + fx(-10), -70); ctx.lineTo(hw * 0.92 + fx(-10), -60); ctx.lineTo(hw * 0.86, -230); ctx.lineTo(-hw * 0.86, -230); ctx.lineTo(-hw * 0.92 + fx(-10), -60); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col('#ffffff', 0.14); ctx.lineWidth = 2.2; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fx(-6) + sd * 6, -204); ctx.quadraticCurveTo(sd * hw * 0.5 + fx(-4), -196, sd * hw * 0.82 + fx(-10), -90); ctx.stroke(); }
        ctx.restore();
    }
    // the cloth's shadow on the face, just inside the opening
    ctx.save(); ctx.filter = `blur(${Math.max(1, 9 * ds)}px)`; ctx.strokeStyle = col(P.skin.dark, 0.55); ctx.lineWidth = 34; ctx.beginPath(); smoothPath(ctx, H.innerEdge, false, 0.45); ctx.stroke(); ctx.restore();
    // the cloth
    ctx.save(); ctx.beginPath(); smoothPath(ctx, H.outline, true, 0.42); ctx.fillStyle = base; ctx.fill(); ctx.clip();
    const stripe = veil ? (P.veilStripe || null) : P.hoodStripe;
    if (stripe) {   // woven bands that run parallel to the edge, as on a real head cloth
        const band = (w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); smoothPath(ctx, H.innerEdge, false, 0.45); ctx.stroke(); };
        band(96, col(stripe, 0.85)); band(84, base); band(60, col(stripe, 0.8)); band(52, base);
    }
    // folds falling from the crown: soft troughs and lit ridges
    const r = rngFrom((P.seed || 9) * 5 + 1);
    for (let i = 0; i < 9; i++) {
        const sd = i % 2 ? 1 : -1, u = (Math.floor(i / 2) + 0.5) / 5, x0 = sd * hw * (0.2 + u * 0.7) + fx(-10), x1 = sd * hw * (1.15 + u * 0.4 + r() * 0.1) + fx(-14), y1 = H.hemY - 10 - r() * 60;
        ctx.lineCap = 'round';
        ctx.strokeStyle = col(shade(base, 0.6), 0.22 + r() * 0.12); ctx.lineWidth = 9 + r() * 6; ctx.beginPath(); ctx.moveTo(x0, H.top + 30); ctx.quadraticCurveTo(sd * hw * (1.1 + u * 0.2) + fx(-12), 0, x1, y1); ctx.stroke();
        ctx.strokeStyle = col(key, 0.12 + r() * 0.08); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + sd * 12, H.top + 36); ctx.quadraticCurveTo(sd * hw * (1.1 + u * 0.2) + 12 * sd + fx(-12), 0, x1 + sd * 12, y1); ctx.stroke();
    }
    // form: the turned edge round the face (thick cloth, in shadow), the shadow side, the lit dome
    ctx.strokeStyle = col(shade(base, 0.55), 0.5); ctx.lineWidth = 22; ctx.beginPath(); smoothPath(ctx, H.innerEdge, false, 0.45); ctx.stroke();
    ctx.strokeStyle = col(key, 0.28); ctx.lineWidth = 4; ctx.save(); ctx.translate(0, -12); ctx.beginPath(); smoothPath(ctx, H.innerEdge.slice(2, -2), false, 0.45); ctx.stroke(); ctx.restore();
    ctx.fillStyle = lg(ctx, -hw * 1.6, 0, hw * 1.6, 0, [[0, col('#000000', lx > 0 ? 0.42 : 0.06)], [0.5, 'rgba(0,0,0,0.04)'], [1, col('#000000', lx > 0 ? 0.06 : 0.42)]]); ctx.fillRect(-600, -500, 1200, 1100);
    ctx.fillStyle = lg(ctx, 0, 120, 0, H.hemY, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(10,6,4,0.24)']]); ctx.fillRect(-600, -500, 1200, 1100);
    ctx.fillStyle = rg(ctx, lx * hw * 0.8 + fx(-10), H.top + 60, 10, 220, [[0, col(key, 0.32)], [1, col(key, 0)]]); ctx.fillRect(-600, -500, 1200, 1100);
    ctx.restore();
    ctx.strokeStyle = col(EG_INK, 0.6); ctx.lineWidth = 2.6; smoothPath(ctx, H.outline, true, 0.42); ctx.stroke();
    // the cord round the head cloth, across the brow
    if (!veil && P.cord) {
        const cp = [[-hw * 1.13 + fx(-14), -150], [-hw * 0.6 + fx(-10), -205], [fx(-8), -216], [hw * 0.6 + fx(-10), -205], [hw * 1.13 + fx(-14), -150]];
        for (const dy of [0, 15]) {
            ctx.save(); ctx.translate(0, dy); ctx.strokeStyle = shade(P.cord, 0.2); ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); smoothPath(ctx, cp, false, 0.5); ctx.stroke();
            ctx.strokeStyle = P.cord; ctx.lineWidth = 8; ctx.beginPath(); smoothPath(ctx, cp, false, 0.5); ctx.stroke();
            ctx.strokeStyle = col(key, 0.3); ctx.lineWidth = 2.4; ctx.translate(0, -3); ctx.beginPath(); smoothPath(ctx, cp.slice(1, 4), false, 0.5); ctx.stroke(); ctx.restore();
        }
    }
};
{
    const hb0 = ttHairBack, hf0 = ttHair, mo0 = ttMouth;
    ttHairBack = function (ctx, P, e, Lt, t, fx) { if (P.hair === 'headcloth' || P.hair === 'veil') return C5.hairBack(ctx, P, e, Lt, t, fx); return hb0(ctx, P, e, Lt, t, fx); };
    ttHair = function (ctx, P, e, Lt, t, fx) { if (P.hair === 'headcloth' || P.hair === 'veil') return C5.hairFront(ctx, P, e, Lt, t, fx); return hf0(ctx, P, e, Lt, t, fx); };
    ttMouth = function (ctx, P, e, fx, Lt, t, j, sm) { mo0(ctx, P, e, fx, Lt, t, j, sm); if (P.fullBeard) C5.beard(ctx, P, e, fx, Lt, t, j); };
}

// ---------------------------------------------------------------- the full beard (head space, after the mouth)
C5.beard = function (ctx, P, e, fx, Lt, t, j) {
    const B = P.fullBeard, hw = 146 * P.w, jw = P.jawW * P.w, chinY = 198 * P.chin + 70 * j, len = (B.len ?? 1) * 120;
    const lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0', bc = B.col || '#1a120e', mx = fx(46), my = 124 + 30 * j;
    const sw = fbm(t * 0.8, P.seed || 1) * 4 + (e.hairLag || 0) * 16;
    const outline = [[-hw * 0.96 + fx(-10), -30], [-hw * 1.0 + fx(-10), 60], [-124 * jw + fx(-6) - 14, 132 + 28 * j], [-84 * jw + fx(10) + sw * 0.4, chinY + len * 0.55], [fx(18) + sw, chinY + len], [84 * jw + fx(10) + sw * 0.4, chinY + len * 0.55],
        [124 * jw + fx(-6) + 14, 132 + 28 * j], [hw * 1.0 + fx(-10), 60], [hw * 0.96 + fx(-10), -30], [hw * 0.82 + fx(-2), 30], [hw * 0.6 + fx(20), 78], [mx + 74, my - 4], [mx + 66, my - 26], [mx + 34, my - 34], [mx, my - 30], [mx - 34, my - 34], [mx - 66, my - 26], [mx - 74, my - 4], [-hw * 0.6 + fx(20), 78], [-hw * 0.82 + fx(-2), 30]];
    const hole = () => { ctx.ellipse(mx, my + 6 + 6 * j, 40, 9 + 28 * j, 0, 0, TAU); };
    ctx.save();
    ctx.beginPath(); smoothPath(ctx, outline, true, 0.4); ctx.moveTo(mx + 40, my + 6); hole();
    ctx.fillStyle = bc; ctx.fill('evenodd');
    ctx.beginPath(); smoothPath(ctx, outline, true, 0.4); ctx.moveTo(mx + 40, my + 6); hole(); ctx.clip('evenodd');
    // strands: long curving strokes flowing down from the cheeks to the point; light ones catch the key
    const r = rngFrom((P.seed || 3) * 11);
    const grey = B.grey || 0, curl = B.curl ?? 0.5;
    for (let i = 0; i < 260; i++) {
        const u = r(), x0 = (r() - 0.5) * hw * 2.0 + fx(8), y0 = -20 + r() * (chinY + len * 0.6), L_ = 30 + r() * 60, ang = Math.PI / 2 + (fx(18) - x0) / 900 + (r() - 0.5) * 0.4;
        const lit = (x0 - fx(0)) * lx > 0 ? 1 : 0.4, light = r() < 0.4;
        ctx.strokeStyle = light ? col(mix(bc, '#ffffff', 0.35 + 0.2 * grey), (0.18 + 0.2 * lit) * (0.6 + u * 0.4)) : col(mix(bc, '#000000', 0.4), 0.22 + r() * 0.2); ctx.lineWidth = 1.4 + r() * 2.2;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + Math.cos(ang) * L_ * 0.5 + (r() - 0.5) * 26 * curl, y0 + Math.sin(ang) * L_ * 0.5, x0 + Math.cos(ang) * L_, y0 + Math.sin(ang) * L_); ctx.stroke();
    }
    // form: lit side, shadow side, a darker underside, a highlight on the moustache's curve
    ctx.fillStyle = lg(ctx, -hw, 0, hw, 0, [[0, col('#000000', lx > 0 ? 0.34 : 0.05)], [0.5, 'rgba(0,0,0,0)'], [1, col('#000000', lx > 0 ? 0.05 : 0.34)]]); ctx.fillRect(-400, -100, 800, 700);
    ctx.fillStyle = lg(ctx, 0, chinY, 0, chinY + len, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.28)']]); ctx.fillRect(-400, chinY, 800, len + 40);
    ctx.fillStyle = rg(ctx, mx + lx * 40, my - 26, 4, 70, [[0, col(key, 0.22 + 0.15 * grey)], [1, col(key, 0)]]); ctx.fillRect(-400, -100, 800, 700);
    ctx.restore();
    // the moustache over the upper lip and its droop past the corners
    ctx.save(); ctx.fillStyle = col(bc, 0.92);
    ctx.beginPath(); ctx.moveTo(mx - 72, my + 10); ctx.quadraticCurveTo(mx - 60, my - 30, mx - 10, my - 26); ctx.quadraticCurveTo(mx, my - 22, mx + 10, my - 26); ctx.quadraticCurveTo(mx + 60, my - 30, mx + 72, my + 10); ctx.quadraticCurveTo(mx + 46, my - 6, mx, my - 6); ctx.quadraticCurveTo(mx - 46, my - 6, mx - 72, my + 10); ctx.fill();
    ctx.strokeStyle = col(mix(bc, '#ffffff', 0.4), 0.3); ctx.lineWidth = 1.6; for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(mx + k * 8, my - 24); ctx.lineTo(mx + k * 12, my - 6); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = col(EG_INK, 0.35); ctx.lineWidth = 2; ctx.beginPath(); smoothPath(ctx, outline.slice(0, 9), false, 0.4); ctx.stroke();
};

// ---------------------------------------------------------------- the robe, its sleeves and the mantle
// the robe body is a garment branch of HU.cloth; sleeves and the mantle's front edges are drawn through the props
// hooks of HU.draw (after the arms), the mantle's back panel before the figure.
C5.robeLook = (look) => Object.assign({}, look, { tex: 'linen', texA: 0.22, texS: 1.3, hi: 0.16, form: 0.85, core: 0.9, coreBlur: 22 });
{
    const cloth0 = HU.cloth;
    HU.cloth = function (ctx, K, legs, P, pose, look, t, box, s, o) {
        if (P.attire !== 'robe') return cloth0(ctx, K, legs, P, pose, look, t, box, s, o);
        const D = K.D, at = K.at, fd = K.fd, lin = P.linen || HB_WOOL;
        const M = P4.mat(ctx, box, { key: 'hc' }), mx = M.x, wind = o.wind || 0;
        const outer = (G, u, sd, extra = 0) => { const p = P4.v(G.Hp, G.Kn, u), d = P4.nrm(P4.sub(G.Kn, G.Hp)), n = P4.perp(d), sg = (n[0] * sd) > 0 ? 1 : -1; return P4.add(p, P4.mul(n, sg * (40 * D.legW * (1 - u * 0.25) + extra))); };
        const L = legs.L, R = legs.R, sway = Math.sin(t * 1.2) * 3 + wind * 20;
        const lowL = P4.add(L.An, [0, 4]), lowR = P4.add(R.An, [0, 4]);
        const hemY = Math.max(lowL[1], lowR[1]) - 6;
        const hemL = [Math.min(lowL[0], lowR[0]) - 26 + sway * 0.4, hemY], hemR = [Math.max(lowL[0], lowR[0]) + 26 + sway, hemY];
        const kL = outer(L, 1, -1, 4), kR = outer(R, 1, 1, 4);
        if (P.robeHang) {   // walking: the wool hangs from the hips to the hem, a striding knee only nudges it (no vase)
            const hpL = at(-D.T[1][1] - 14, 0), hpR = at(D.T[1][1] + 14, 0), cx = (hemL[0] + hemR[0]) / 2;
            const hang = (k, hp, hm) => { const u = clamp((k[1] - hp[1]) / Math.max(1, hm[1] - hp[1])), xs = lerp(hp[0], hm[0], u), sd = Math.sign(hm[0] - cx) || 1, lim = 10 * D.k;
                if ((k[0] - xs) * sd > lim) k[0] = xs + sd * lim; };
            hang(kL, hpL, hemL); hang(kR, hpR, hemR);
        }
        const shL = at(-(D.shX + 10 * D.k), D.shLy + 2 * D.k), shR = at(D.shX + 10 * D.k, D.shLy + 2 * D.k);
        const nkL = at(-D.neckW * 1.25, D.neckLy - 2 * D.k), nkR = at(D.neckW * 1.25, D.neckLy - 2 * D.k), nkF = at(0, D.neckLy - 22 * D.k);
        const outline = [nkL, shL, at(-D.T[5][1] - 12, 128 * D.k), at(-D.T[3][1] - 12, 66 * D.k), at(-D.T[1][1] - 14, 0), kL, hemL, [(hemL[0] + hemR[0]) / 2, hemY + 6], hemR, kR, at(D.T[1][1] + 14, 0), at(D.T[3][1] + 12, 66 * D.k), at(D.T[5][1] + 12, 128 * D.k), shR, nkR, nkF];
        mx.fillStyle = lin; mx.beginPath(); P4.cr(mx, outline, true, 0.28); mx.fill();
        if (P.robeStripe) {   // woven bands down the front and round the hem (the Asiatic tunics of the Beni Hasan painting)
            const [sc, sw] = P.robeStripe; mx.save(); mx.beginPath(); P4.cr(mx, outline, true, 0.28); mx.clip();
            for (const xo of [-0.42, -0.3, 0.3, 0.42]) { const a = at(xo * D.T[3][1] * 1.4, 220 * D.k), b = [lerp(hemL[0], hemR[0], 0.5 + xo * 0.62), hemY + 10]; mx.strokeStyle = col(sc, 0.82); mx.lineWidth = sw * 34 * D.k; mx.beginPath(); mx.moveTo(a[0], a[1]); mx.quadraticCurveTo((a[0] + b[0]) / 2 + sway * 0.3, (a[1] + b[1]) / 2, b[0], b[1]); mx.stroke(); }
            mx.lineWidth = 16 * D.k; mx.beginPath(); mx.moveTo(hemL[0] - 20, hemY - 22); mx.quadraticCurveTo((hemL[0] + hemR[0]) / 2, hemY - 14, hemR[0] + 20, hemY - 22); mx.stroke();
            mx.restore();
        }
        M.atop(a => {
            // broad wool folds: from the sash down to the hem, following the legs; a drape across the chest
            P4.soft(a, 2.4 * s, a => {
                a.lineCap = 'round';
                const waist = [at(-D.T[3][1] * 0.8, 64 * D.k), at(0, 60 * D.k), at(D.T[3][1] * 0.8, 64 * D.k)];
                for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7, p0 = P4.v(waist[0], waist[2], u), p1 = [lerp(hemL[0], hemR[0], u) + sway * 0.3 * u, hemY - 4]; const m = P4.v(p0, p1, 0.5), dk = i % 2 ? 'rgba(70,50,34,0.3)' : 'rgba(255,248,232,0.28)';
                    a.strokeStyle = dk; a.lineWidth = i % 2 ? 7 : 4; a.beginPath(); a.moveTo(p0[0], p0[1]); a.quadraticCurveTo(m[0] + (u - 0.5) * 30, m[1], p1[0], p1[1]); a.stroke(); }
                // where the robe breaks over bent knees
                const bentK = Math.abs(P4.sub(L.Kn, L.Hp)[0]) + Math.abs(P4.sub(R.Kn, R.Hp)[0]);
                if (bentK > 60) for (const G of [L, R]) { const k = G.Kn; a.strokeStyle = 'rgba(70,50,34,0.35)'; a.lineWidth = 6; a.beginPath(); a.moveTo(k[0] - 30, k[1] - 10); a.quadraticCurveTo(k[0], k[1] + 16, k[0] + 30, k[1] - 6); a.stroke(); }
            });
            // the neckline and the sash
            a.strokeStyle = 'rgba(60,40,24,0.4)'; a.lineWidth = 3; a.beginPath(); P4.cr(a, [nkL, nkF, nkR], false, 0.5); a.stroke();
            if (P.sash) { a.strokeStyle = P.sash; a.lineWidth = 14 * D.k; a.lineCap = 'round'; a.beginPath(); P4.cr(a, [at(-D.T[3][1] - 12, 70 * D.k), at(0, 62 * D.k), at(D.T[3][1] + 12, 70 * D.k)], false, 0.5); a.stroke();
                const kn = at(fd * 26, 62 * D.k); a.strokeStyle = P.sash; a.lineWidth = 8 * D.k; for (const dx of [-6, 8]) { a.beginPath(); a.moveTo(kn[0], kn[1]); a.quadraticCurveTo(kn[0] + dx + sway * 0.3, kn[1] + 50, kn[0] + dx * 1.6 + sway * 0.6, kn[1] + 96); a.stroke(); } }
        });
        M.end(C5.robeLook(look));
    };
}
// sleeves (elbow length, a little bell at the cuff) and the mantle's front edges, painted with the robe's look
C5.sleevePath = (A, D) => P4.limb([A.S0, A.E, P4.v(A.E, A.Wr, 0.42)], P4.prof([[0, 25 * D.armW, 25 * D.armW], [0.35, 21 * D.armW, 21 * D.armW], [0.62, 18.5 * D.armW, 18.5 * D.armW], [1, 22 * D.armW, 22 * D.armW]]), { n: 26, blend: 0.3, capEnd: false });
C5.lookFor = (P, Lt, L, col0) => ({ L, shadow: 'rgba(60,40,30,0.55)', key: 'rgba(255,246,226,0.32)', form: 0.85, core: 0.9, coreBlur: 18, coreC: 'rgba(70,50,40,0.55)', occ: 0.3, occBlur: 4, bounce: 0.12, bounceC: 'rgba(255,190,130,0.4)', hi: 0.18, hiC: 'rgba(255,250,236,0.5)', hiBlur: 8,
    rim: Lt.rim ? col(Lt.rim, 0.8) : null, rimW: 3, rimBlur: 3, rimA: (Lt.rimK ?? 0.8) * 0.8, ink: col(EG_INK, 0.75), inkW: 1.4, tex: 'linen', texA: 0.22, texS: 1.3, drop: 0.3, dropD: 5, dropBlur: 6 });
C5.paintSleeves = function (c, K, arms, keys, P, Lt, L) {
    if (!keys.length) return;
    const D = K.D, box = [-470, -920, 470, 70], M = P4.mat(c, box, { key: 'c5sl' });
    M.x.fillStyle = P.linen || HB_WOOL; for (const k of keys) M.x.fill(C5.sleevePath(arms[k], D));
    M.atop(a => { a.lineCap = 'round'; for (const k of keys) { const A = arms[k], cuff = P4.v(A.E, A.Wr, 0.42), d = P4.nrm(P4.sub(cuff, A.E)), n = P4.perp(d);
        a.strokeStyle = 'rgba(60,40,26,0.34)'; a.lineWidth = 4; for (const o of [-12, 6]) { const p = P4.add(A.E, P4.mul(n, o)); a.beginPath(); a.moveTo(p[0] - d[0] * 40, p[1] - d[1] * 40); a.quadraticCurveTo(p[0], p[1], p[0] + d[0] * 30 + n[0] * 8, p[1] + d[1] * 30 + n[1] * 8); a.stroke(); }
        if (P.robeStripe) { a.strokeStyle = P.robeStripe[0]; a.lineWidth = 7; const c0 = P4.add(cuff, P4.mul(d, -10)); a.beginPath(); a.moveTo(c0[0] - n[0] * 30, c0[1] - n[1] * 30); a.lineTo(c0[0] + n[0] * 30, c0[1] + n[1] * 30); a.stroke(); } } });
    M.end(C5.lookFor(P, Lt, L));
};
C5.mantleFront = function (c, K, P, Lt, L, t, wind) {
    const D = K.D, at = K.at, box = [-470, -920, 470, 70], M = P4.mat(c, box, { key: 'c5mf' }), sw = (wind || 0) * 18;
    M.x.fillStyle = P.mantle;
    for (const sd of [-1, 1]) {
        const s0 = at(sd * (D.shX - 4 * D.k), D.shLy + 14 * D.k), n0 = at(sd * D.neckW * 1.4, D.neckLy - 4 * D.k), ch = at(sd * D.T[5][1] * 0.72, 120 * D.k), hp = at(sd * (D.T[1][1] + 10), -10 * D.k);
        const hem = [hp[0] + sd * 34 + sw, -24 * D.k], hemI = [hp[0] - sd * 30 + sw * 0.8, -18 * D.k];
        M.x.beginPath(); P4.cr(M.x, [n0, s0, at(sd * (D.shX + 18 * D.k), D.shLy - 30 * D.k), [hp[0] + sd * 46 + sw * 0.6, hp[1]], hem, hemI, [ch[0] + sw * 0.2, ch[1] + 40], ch], true, 0.3); M.x.fill();
    }
    M.atop(a => P4.soft(a, 2 * (P4.dev(c).s || 1), a => { a.strokeStyle = 'rgba(20,12,8,0.32)'; a.lineWidth = 6; for (const sd of [-1, 1]) { const s0 = at(sd * (D.shX - 10 * D.k), D.shLy + 10 * D.k); a.beginPath(); a.moveTo(s0[0], s0[1]); a.quadraticCurveTo(s0[0] + sd * 30, -300, s0[0] + sd * 40 + sw, -40); a.stroke(); } }));
    M.end(Object.assign(C5.lookFor(P, Lt, L), { tex: 'linen', texA: 0.3, hi: 0.1 }));
};
C5.mantleBack = function (ctx, K, P, Lt, L, t, wind) {
    const D = K.D, at = K.at, sw = (wind || 0) * 26, box = [-560, -920, 560, 70];
    const sL = at(-(D.shX + 16 * D.k), D.shLy + 6 * D.k), sR = at(D.shX + 16 * D.k, D.shLy + 6 * D.k), nk = at(0, D.neckLy + 10 * D.k);
    const pts = [sL, nk, sR, [sR[0] + 70 + sw, -300], [sR[0] + 96 + sw * 1.3, -20], [sR[0] + 40 + sw, -8], [sL[0] - 40 + sw, -8], [sL[0] - 96 + sw * 1.3, -20], [sL[0] - 70 + sw, -300]];
    P4.paint(ctx, box, [P4.path(pts, true, 0.35)], shade(P.mantle, 0.18), Object.assign(C5.lookFor(P, Lt, L), { tex: 'linen', texA: 0.3, hi: 0.06, form: 1, core: 1 }), a => P4.soft(a, 2.5, a => { a.strokeStyle = 'rgba(10,6,4,0.4)'; a.lineWidth = 9; for (const u of [0.2, 0.45, 0.7, 0.85]) { const x = lerp(sL[0] - 80, sR[0] + 80, u) + sw * 0.6; a.beginPath(); a.moveTo(lerp(sL[0], sR[0], u), sL[1] + 30); a.quadraticCurveTo(x, -400, x + sw * 0.4, -30); a.stroke(); } }));
};
{
    const draw0 = HU.draw;
    HU.draw = function (ctx, x, y, s, P, poseIn, Lt, t, o = {}) {
        if (P.attire !== 'robe' && !P.mantle && !P.leopard) return draw0(ctx, x, y, s, P, poseIn, Lt, t, o);
        const pose = HU.pose(poseIn), L = o.L || [-0.55, 0.83];
        if (P.mantle) { const K = HU.skel(P, pose, t); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); C5.mantleBack(ctx, K, P, Lt, L, t, o.wind); ctx.restore(); }
        const userProps = o.props;
        const props = (c, K, arms, st) => {
            if (st === 'back') {
                if (P.mantle) C5.mantleFront(c, K, P, Lt, L, t, o.wind);
                if (P.leopard) C5.leopard(c, K, P, Lt, L);
                if (P.attire === 'robe') {
                    const yaw = K.yaw, side3q = Math.abs(yaw) >= 0.15, farS = K.farS, armOf = k => k === 'L' ? pose.armL : pose.armR;
                    const behind = k => armOf(k).behind || (side3q && k === (farS < 0 ? 'L' : 'R') && !armOf(k).front && !armOf(k).inside);
                    const keys = ['L', 'R'].filter(k => !behind(k) && !armOf(k).front && !armOf(k).bare);
                    C5.paintSleeves(c, K, arms, keys, P, Lt, L);
                    // a sleeve on an arm behind the body shows only outside the body's silhouette
                    const bk = ['L', 'R'].filter(k => behind(k) && !armOf(k).bare);
                    if (bk.length) { c.save(); const cut = new Path2D(); cut.rect(-3000, -3000, 6000, 6000); cut.addPath(HU.torsoPath(K)); c.clip(cut, 'evenodd'); C5.paintSleeves(c, K, arms, bk, P, Lt, L); c.restore(); }
                }
            }
            if (st === 'front' && P.attire === 'robe') {
                const keys = ['L', 'R'].filter(k => (k === 'L' ? pose.armL : pose.armR).front && !(k === 'L' ? pose.armL : pose.armR).bare);
                C5.paintSleeves(c, K, arms, keys, P, Lt, L);
            }
            if (userProps) userProps(c, K, arms, st);
        };
        return draw0(ctx, x, y, s, P, poseIn, Lt, t, Object.assign({}, o, { props }));
    };
}
// the priests' leopard-skin stole: over the left shoulder, across the chest to the right hip
C5.leopard = function (c, K, P, Lt, L) {
    const D = K.D, at = K.at, box = [-470, -920, 470, 70];
    const pts = [at(-D.shX * 0.9, D.shLy + 6 * D.k), at(-D.shX * 0.3, D.shLy + 20 * D.k), at(D.T[3][1] * 0.9, 40 * D.k), at(D.T[3][1] * 0.5, -10 * D.k), at(-D.T[5][1] * 0.5, 110 * D.k), at(-D.shX * 1.02, D.shLy - 30 * D.k)];
    P4.paint(c, box, [P4.path(pts, true, 0.35)], '#c89a4a', Object.assign(C5.lookFor(P, Lt, L), { tex: 'hide', texA: 0.3 }), a => {
        const r = rngFrom(P.seed || 7); a.fillStyle = 'rgba(40,24,12,0.7)';
        for (let i = 0; i < 60; i++) { const u = r(), v = r(), p = P4.v(P4.v(pts[0], pts[2], u), P4.v(pts[5], pts[3], u), v); a.beginPath(); a.ellipse(p[0], p[1], 4 + r() * 3, 3 + r() * 2, r() * 3, 0, TAU); a.fill(); }
    });
};

// ---------------------------------------------------------------- the staff
// a long knotted wooden shaft with a shepherd's crook, held at grip point p (figure or screen space, whatever the
// caller's transform), angle ang from vertical (+ = top leans to +x), length len; o: { crook: 1|-1|0, L, glow }
C5.staff = function (ctx, p, ang, len, o = {}) {
    const top = [p[0] + Math.sin(ang) * len * 0.42, p[1] - Math.cos(ang) * len * 0.42], bot = [p[0] - Math.sin(ang) * len * 0.58, p[1] + Math.cos(ang) * len * 0.58];
    const w = o.w ?? 13, d = P4.nrm(P4.sub(top, bot)), n = P4.perp(d), L = o.L || [-0.55, 0.83], lit = (n[0] * -L[0] + n[1] * -L[1]) > 0 ? 1 : -1;
    ctx.save(); ctx.lineCap = 'round';
    if (o.glow) glow(ctx, top[0], top[1], len * 0.35, '#fff0c8', o.glow * 0.5);
    // shaft: dark core, lit edge, knots
    ctx.strokeStyle = '#4a3020'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(bot[0], bot[1]); ctx.lineTo(top[0], top[1]); ctx.stroke();
    ctx.strokeStyle = 'rgba(196,150,96,0.75)'; ctx.lineWidth = w * 0.32; ctx.beginPath(); ctx.moveTo(bot[0] + n[0] * lit * w * 0.24, bot[1] + n[1] * lit * w * 0.24); ctx.lineTo(top[0] + n[0] * lit * w * 0.24, top[1] + n[1] * lit * w * 0.24); ctx.stroke();
    ctx.fillStyle = '#3a2414'; for (const u of [0.18, 0.37, 0.61, 0.8]) { const q = P4.v(bot, top, u); ctx.beginPath(); ctx.ellipse(q[0], q[1], w * 0.62, w * 0.42, Math.atan2(d[1], d[0]), 0, TAU); ctx.fill(); }
    // the crook
    const cr = o.crook ?? 1;
    if (cr) { const r_ = w * 3.2, c0 = P4.add(top, P4.mul(n, cr * r_)); ctx.strokeStyle = '#4a3020'; ctx.lineWidth = w; ctx.beginPath(); const a0 = Math.atan2(top[1] - c0[1], top[0] - c0[0]); ctx.arc(c0[0], c0[1], r_, a0, a0 + cr * Math.PI * 1.15, cr < 0); ctx.stroke();
        ctx.strokeStyle = 'rgba(196,150,96,0.6)'; ctx.lineWidth = w * 0.3; ctx.beginPath(); ctx.arc(c0[0], c0[1], r_ + w * 0.25, a0, a0 + cr * Math.PI * 1.0, cr < 0); ctx.stroke(); }
    ctx.strokeStyle = col(EG_INK, 0.5); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(bot[0] - n[0] * w * 0.5, bot[1] - n[1] * w * 0.5); ctx.lineTo(top[0] - n[0] * w * 0.5, top[1] - n[1] * w * 0.5); ctx.stroke();
    ctx.restore();
    return { top, bot };
};
// grip point of a hand from HU arm geometry (figure space): a little past the wrist along the hand
C5.grip = (A, handLen) => [A.Wr[0] - Math.sin(A.ang) * handLen * 0.45, A.Wr[1] + Math.cos(A.ang) * handLen * 0.45];
