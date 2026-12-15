// ============================================================================
// THE TEN PLAGUES OF EGYPT · the Egyptian cast. Built on the house face/body engine (tt_face.js with the natural
// mouth of BWCM V2, tt_body.js limbs, IK and hands), with NEW people: none of the channel's earlier faces.
//
//   skin       warm browns from honey to deep umber (EG_SKIN), varied per person by the crowd generator
//   headwear   'nemes' (Pharaoh: gold / lapis striped headcloth, uraeus, lappets, queue), 'bob' (women's black
//              wig, blunt fringe, straight strands, gold fillet), 'crop' (men's close-cropped black hair), 'lock'
//              (a child's shaved head with the braided sidelock of youth), 'shaved' (priests, elders)
//   eyes       kohl: a heavy upper line with the long wing to the temple, a parallel lower line, malachite or
//              lapis lid colour (P.kohl 0..1, P.lid)
//   busts      egBust: bare shoulders, collarbones, usekh broad collars (gold, lapis, turquoise, carnelian rows with
//              drop beads), linen sheaths with straps, the royal pectoral
//   figures    egFigure: ttFigure's skeleton (planted feet, IK knees and elbows, contrapposto, follow-through)
//              dressed in pleated linen: shendyt kilt, sheath dress, royal kilt with apron; bare feet
// Coordinates: as tt_face.js (head: eye line y=0, crown ~-240, chin ~200; figure: feet y=0, crown ~-1010).
// ============================================================================
'use strict';
const EG_SKIN = {
    royal:  { base: '#9a5c36', dark: '#3a1a0c', light: '#d89c68', lip: '#70362a', lipL: '#8e4c3a', gum: '#a85a58' },
    honey:  { base: '#b77c4c', dark: '#4c2612', light: '#e8b282', lip: '#80403a', lipL: '#a05a4c', gum: '#b86462' },
    bronze: { base: '#a2683e', dark: '#40200e', light: '#d8a070', lip: '#723a2e', lipL: '#90523e', gum: '#a85a58' },
    umber:  { base: '#7e4a2a', dark: '#2c1408', light: '#b88054', lip: '#5c2a20', lipL: '#7a4032', gum: '#985050' },
    sand:   { base: '#c08a5c', dark: '#52301a', light: '#f0c294', lip: '#8a4a40', lipL: '#a8625a', gum: '#c06e6a' },
    ebony:  { base: '#6a3c22', dark: '#24100a', light: '#a06c48', lip: '#4e241a', lipL: '#6a3628', gum: '#8a4646' },
};
const EG_INK = '#1c0f08';
const EG_GOLD = '#e2b046', EG_LAPIS = '#1f3f94', EG_TURQ = '#2fa6a0', EG_CARN = '#b8402c', EG_LINEN = '#efe6d2';
// ---------------------------------------------------------------- the leads
// Pharaoh: long face, high cheekbones, a strong aquiline nose, heavy-lidded eyes under level brows; amber-brown iris;
// the striped nemes, the uraeus and the plaited royal beard are his silhouette markers. Posture: chin up, still.
// Nefret (the woman at the river): round face, wide-set large eyes with malachite lids, a gold fillet in the bob wig.
const EG_PERS = {
    pharaoh: { name: 'Pharaoh', eg: true, skin: EG_SKIN.royal, hair: 'nemes', hairCol: '#140c08', female: false, w: 0.93, jawW: 1.02, chin: 1.12, eyeS: 0.96, noseW: 1.02, lipT: 0.92,
        age: 0.3, neck: 1.08, iris: '#6a3e18', browW: 1.2, seed: 101, kohl: 1, lid: '#1a2a5a', royalBeard: true, attire: 'pharaoh', asymSide: 1 },
    nefret:  { name: 'Nefret', eg: true, skin: EG_SKIN.honey, hair: 'bob', hairCol: '#0e0a0a', female: true, w: 0.92, jawW: 0.84, chin: 0.98, eyeS: 1.1, noseW: 0.92, lipT: 1.12,
        age: 0.12, neck: 0.88, iris: '#4a2a12', seed: 111, kohl: 1, lid: '#2f7a5a', fillet: EG_GOLD, attire: 'sheath', earring: EG_GOLD },
    sahu:    { name: 'Sahu', eg: true, skin: EG_SKIN.bronze, hair: 'crop', hairCol: '#120c0a', female: false, w: 1.0, jawW: 1.1, chin: 1.08, eyeS: 0.98, noseW: 1.1, lipT: 0.95,
        age: 0.32, neck: 1.12, iris: '#3e2410', browW: 1.3, seed: 121, kohl: 0.7, stubble: 0.35, attire: 'bare' },
    meryt:   { name: 'Meryt', eg: true, skin: EG_SKIN.sand, hair: 'bob', hairCol: '#16100e', female: true, w: 0.95, jawW: 0.9, chin: 1.0, eyeS: 1.04, noseW: 0.96, lipT: 1.05,
        age: 0.28, neck: 0.9, iris: '#3a2210', seed: 131, kohl: 1, lid: '#1f4a8a', attire: 'sheath', bobLen: 1.25 },
    kha:     { name: 'Kha (child)', eg: true, skin: EG_SKIN.honey, hair: 'lock', hairCol: '#120c0a', female: false, child: true, w: 0.98, jawW: 0.82, chin: 0.84, eyeS: 1.18, noseW: 0.84, lipT: 0.95,
        age: 0, neck: 0.78, iris: '#3a2412', seed: 141, kohl: 0.6, attire: 'bare', collar: true },
    elder:   { name: 'Elder', eg: true, skin: EG_SKIN.umber, hair: 'shaved', hairCol: '#2a2420', female: false, w: 1.03, jawW: 1.0, chin: 1.02, eyeS: 0.9, noseW: 1.14, lipT: 0.85,
        age: 0.82, neck: 1.0, iris: '#2e1c10', seed: 151, kohl: 0.5, attire: 'bare', grey: 0.6 },
};
// ---------------------------------------------------------------- crowd generator (no clones: every face differs)
function egCitizen(seed, o = {}) {
    const r = rngFrom(seed * 7919 + 13);
    const female = o.female ?? (r() < 0.5), child = o.child ?? false, old = !child && (o.old ?? (r() < 0.18));
    const skins = Object.values(EG_SKIN), sk = skins[Math.floor(r() * skins.length)];
    const P = { name: 'citizen ' + seed, eg: true, seed: 1000 + seed, skin: sk, female, child, hairCol: ['#0e0a0a', '#16100c', '#1c120c', '#0c0808'][Math.floor(r() * 4)],
        w: 0.9 + r() * 0.14, jawW: (female ? 0.82 : 0.98) + r() * 0.16, chin: 0.92 + r() * 0.2, eyeS: (child ? 1.14 : 0.94) + r() * 0.14, noseW: (female ? 0.88 : 0.98) + r() * 0.2,
        lipT: 0.88 + r() * 0.26, age: child ? 0 : old ? 0.65 + r() * 0.3 : 0.1 + r() * 0.35, neck: female ? 0.86 + r() * 0.08 : 1 + r() * 0.12,
        iris: ['#3a2210', '#4a2a12', '#2e1a0c', '#5a3416'][Math.floor(r() * 4)], kohl: female ? 0.8 + r() * 0.2 : 0.3 + r() * 0.5, browW: female ? 0.9 + r() * 0.2 : 1.1 + r() * 0.3,
        lid: female ? [EG_TURQ, '#2f7a5a', '#1f4a8a', '#5a3a6a'][Math.floor(r() * 4)] : null };
    if (child) Object.assign(P, { hair: female ? 'bob' : 'lock', jawW: 0.82, chin: 0.84, age: 0, neck: 0.78, bobLen: 0.8 });
    else if (female) P.hair = 'bob', P.bobLen = 0.85 + r() * 0.5, P.fillet = r() < 0.35 ? EG_GOLD : null, P.earring = r() < 0.5 ? EG_GOLD : null;
    else P.hair = old ? (r() < 0.6 ? 'shaved' : 'crop') : (r() < 0.75 ? 'crop' : 'shaved'), P.stubble = r() < 0.4 ? 0.2 + r() * 0.3 : 0;
    if (old) P.grey = 0.3 + r() * 0.5;
    P.attire = female ? 'sheath' : 'bare';
    P.linen = ['#efe6d2', '#e8dcc0', '#f2ecde', '#e2d4b4', '#d8c8a8'][Math.floor(r() * 5)];
    P.collar = r() < (female ? 0.8 : 0.4);
    P.build = 0.92 + r() * 0.16;
    return Object.assign(P, o);
}
// ---------------------------------------------------------------- headwear and hair (replace tt_face's European hair)
const EG_HAIRS = { nemes: 1, bob: 1, crop: 1, lock: 1, shaved: 1 };
const _egHairBack0 = ttHairBack, _egHair0 = ttHair, _egEye0 = ttEye, _egBust0 = ttBust, _egBrow0 = ttBrow;
ttHairBack = function (ctx, P, e, Lt, t, fx) { if (EG_HAIRS[P.hair]) return egHairBack(ctx, P, e, Lt, t, fx); return _egHairBack0(ctx, P, e, Lt, t, fx); };
ttHair = function (ctx, P, e, Lt, t, fx) { if (EG_HAIRS[P.hair]) return egHair(ctx, P, e, Lt, t, fx); return _egHair0(ctx, P, e, Lt, t, fx); };
ttEye = function (ctx, P, e, sd, fx, Lt, t, w) { _egEye0(ctx, P, e, sd, fx, Lt, t, w); if (P.kohl) egKohl(ctx, P, e, sd, fx, Lt, t, w); };
ttBust = function (ctx, P, e, Lt, t, o) { if (P.eg) return egBust(ctx, P, e, Lt, t, o); return _egBust0(ctx, P, e, Lt, t, o); };
ttBrow = function (ctx, P, e, sd, fx, w) { _egBrow0(ctx, P, e, sd, fx, w); };

// stripes of the nemes: gold and lapis bands, drawn inside a clip, along a direction
function egStripes(ctx, cx, cy, ang, n, wid, c1, c2, len = 900) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
    for (let k = -n; k <= n; k++) { ctx.fillStyle = (k & 1) ? c2 : c1; ctx.fillRect(-len / 2, k * wid, len, wid + 0.6); }
    ctx.restore();
}
function egNemesBand(ctx, k, Lt) { return k; }
// the sheen of gold / glazed cloth under the key light, and the shade toward the far side
function egSheen(ctx, lx, x0, y0, x1, y1, key = '#fff0c0', a = 0.32) {
    ctx.fillStyle = lg(ctx, x0, y0, x1, y1, [[0, col('#000000', 0.42)], [0.5 + lx * 0.3, col('#000000', 0)], [0.72 + lx * 0.2, col(key, a)], [1, col('#000000', 0.18)]]);
}
function egHairBack(ctx, P, e, Lt, t, fx) {
    const lx = Lt.x ?? 0.5, hw = 146 * P.w, key = Lt.key || '#ffe0b0';
    if (P.hair === 'nemes') {
        // the wings behind the jaw, flaring to the shoulders, and the two striped lappets in front of the shoulders
        for (const sd of [-1, 1]) {
            const far = (fx(1) * sd) < 0 ? 1 : 0, o = fx(sd > 0 ? -10 : -10), sq = 1 - 0.35 * Math.abs(e.yaw || 0) * (far ? 1 : -0.4);
            const pts = [[sd * hw * 0.96 + o, -150], [sd * hw * 1.22 * sq + o, -20], [sd * hw * 1.34 * sq + o, 90], [sd * hw * 1.78 * sq + o, 250], [sd * hw * 1.62 * sq + o, 300],
                [sd * hw * 1.16 * sq + o, 300], [sd * hw * 0.84 + o, 150], [sd * hw * 0.8 + o, -40]];
            ctx.save(); pathPts(ctx, pts); ctx.fillStyle = EG_GOLD; ctx.fill(); ctx.clip();
            egStripes(ctx, sd * hw * 1.2 + o, 60, sd * 0.42, 30, 20, '#d9a43a', EG_LAPIS);
            ctx.fillStyle = lg(ctx, sd * hw * 0.8, 0, sd * hw * 1.8, 0, [[0, 'rgba(0,0,0,0.55)'], [0.35, 'rgba(0,0,0,0.18)'], [1, 'rgba(0,0,0,0.05)']]); ctx.fillRect(-600, -300, 1200, 800);
            ctx.fillStyle = col(key, 0.16 * (sd * lx > 0 ? 1 : 0.2)); ctx.fillRect(-600, -300, 1200, 800);
            ctx.restore();
            ctx.strokeStyle = col(EG_INK, 0.6); ctx.lineWidth = 3; pathPts(ctx, pts); ctx.stroke();
            // lappet
            const lx0 = sd * hw * 1.1 * sq + o, lx1 = sd * hw * 0.66 * sq + o, ly0 = 190, ly1 = 600 + (P.lapLen || 0);
            const lp = [[lx0, ly0], [lx1, ly0 - 30], [lx1 - sd * 6, ly1 - 30], [(lx0 + lx1) / 2, ly1], [lx0 + sd * 6, ly1 - 30]];
            ctx.save(); smoothPath(ctx, lp, true, 0.15); ctx.fillStyle = EG_GOLD; ctx.fill(); ctx.clip();
            egStripes(ctx, (lx0 + lx1) / 2, 300, 0.02 * sd, 22, 22, '#dcaa40', EG_LAPIS);
            ctx.fillStyle = lg(ctx, lx0, 0, lx1, 0, [[0, 'rgba(0,0,0,0.35)'], [0.5, 'rgba(0,0,0,0.02)'], [1, 'rgba(0,0,0,0.3)']]); ctx.fillRect(-700, 0, 1400, 800);
            ctx.fillStyle = col(key, 0.18 * (sd * lx > 0 ? 1 : 0.3)); ctx.fillRect(-700, 0, 1400, 800);
            ctx.restore();
            ctx.strokeStyle = col(EG_INK, 0.7); ctx.lineWidth = 3; smoothPath(ctx, lp, true, 0.15); ctx.stroke();
        }
        return;
    }
    if (P.hair === 'bob') {
        // the wig's back mass behind the neck: straight, blunt-cut at the jaw or shoulder
        const len = P.bobLen ?? 1, by = 150 + 150 * len, sw = fbm(t * 0.7, P.seed || 3) * 4 + (e.hairLag || 0) * 18;
        const pts = [[-hw * 1.1, -120], [-hw * 1.2, 40], [-hw * 1.22 + sw, by], [hw * 1.22 + sw, by], [hw * 1.2, 40], [hw * 1.1, -120], [0, -250]];
        ctx.save(); smoothPath(ctx, pts, true, 0.25); ctx.fillStyle = shade(P.hairCol, 0.1); ctx.fill(); ctx.clip();
        egStrands(ctx, P, -hw * 1.3, -260, hw * 2.6, by + 260, 0, Lt, 0.8);
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-400, -300, 800, 900);
        ctx.restore();
        return;
    }
}
// vertical wig strands (one pattern per colour), plus the key-light sheen bands of glossy braided wigs
const EG_STR = {};
function egStrandTile(hc) {
    if (EG_STR[hc]) return EG_STR[hc];
    const s = 160, c = mkCanvas(s, s), x = c.getContext('2d'), r = rngFrom(91);
    x.fillStyle = hc; x.fillRect(0, 0, s, s);
    for (let i = 0; i < 220; i++) {
        const px = r() * s, w = 0.8 + r() * 1.8, dark = r() < 0.55;
        x.strokeStyle = dark ? col(mix(hc, '#000000', 0.5), 0.55) : col(mix(hc, '#8a7a90', 0.35), 0.28 + r() * 0.2); x.lineWidth = w;
        for (const ox of [-s, 0, s]) { x.beginPath(); x.moveTo(px + ox, -10); x.bezierCurveTo(px + ox + (r() - 0.5) * 4, s * 0.3, px + ox + (r() - 0.5) * 4, s * 0.7, px + ox + (r() - 0.5) * 3, s + 10); x.stroke(); }
    }
    return EG_STR[hc] = c;
}
function egStrands(ctx, P, x, y, w, h, bend, Lt, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = ctx.createPattern(egStrandTile(P.hairCol || '#120c0a'), 'repeat'); ctx.translate(x, y); ctx.fillRect(0, 0, w, h); ctx.restore();
}
function egHair(ctx, P, e, Lt, t, fx) {
    const lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0', hw = 146 * P.w, hc = P.hairCol || '#120c0a';
    if (P.hair === 'nemes') {
        // headband across the brow (plain gold), the striped cap over the skull, the side panels down to the jaw
        const o = fx(-8), bandY = -112;
        const cap = [[-hw * 1.07 + o, -26], [-hw * 1.1 + o, -110], [-hw * 1.0 + o, -200], [-hw * 0.62 + o, -262], [fx(-4), -282], [hw * 0.62 + o, -262], [hw * 1.0 + o, -200], [hw * 1.1 + o, -110], [hw * 1.07 + o, -26],
            [hw * 0.97 + o, -30], [hw * 0.95 + o, -70], [hw * 0.86 + o, -96], [hw * 0.5 + fx(10), bandY + 4], [fx(14), bandY + 8], [-hw * 0.5 + fx(10), bandY + 4], [-hw * 0.86 + o, -96], [-hw * 0.95 + o, -70], [-hw * 0.97 + o, -30]];
        ctx.save(); ctx.beginPath(); ctx.rect(-300, -200, 600, 120); ctx.clip(); ctx.translate(0, 12); ctx.globalAlpha = 0.35; ctx.filter = 'blur(6px)'; smoothPath(ctx, cap, true, 0.5); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();
        ctx.save(); smoothPath(ctx, cap, true, 0.5); ctx.fillStyle = EG_GOLD; ctx.fill(); ctx.clip();
        // the cap's stripes radiate from below the head: arcs around a centre under the chin
        for (let k = 0; k < 30; k++) { const rr = 170 + k * 18; ctx.strokeStyle = (k & 1) ? EG_LAPIS : '#dcaa3e'; ctx.lineWidth = 18.6; ctx.beginPath(); ctx.ellipse(fx(6), 80, rr * 1.05, rr, 0, Math.PI, TAU); ctx.stroke(); }
        // the band over the brow (no stripes)
        ctx.fillStyle = lg(ctx, 0, bandY - 30, 0, bandY + 10, [[0, '#f4cf70'], [1, '#b88424']]); ctx.beginPath(); ctx.moveTo(-hw * 1.1 + o, bandY - 26); ctx.quadraticCurveTo(fx(14), bandY - 40, hw * 1.1 + o, bandY - 26); ctx.lineTo(hw * 1.1 + o, bandY + 14); ctx.quadraticCurveTo(fx(14), bandY - 4, -hw * 1.1 + o, bandY + 14); ctx.closePath(); ctx.fill();
        // form and light
        ctx.fillStyle = rg(ctx, lx * 90 + fx(10), -200, 10, 300, [[0, col(key, 0.28)], [0.5, col(key, 0.05)], [1, 'rgba(0,0,0,0.38)']]); ctx.fillRect(-400, -400, 800, 600);
        ctx.fillStyle = lg(ctx, -hw * 1.1, 0, hw * 1.1, 0, [[0, col('#000000', lx > 0 ? 0.4 : 0.05)], [0.5, 'rgba(0,0,0,0)'], [1, col('#000000', lx > 0 ? 0.05 : 0.4)]]); ctx.fillRect(-400, -400, 800, 600);
        ctx.restore();
        ctx.strokeStyle = col(EG_INK, 0.65); ctx.lineWidth = 3; smoothPath(ctx, cap, true, 0.5); ctx.stroke();
        // the uraeus: the rearing cobra at the brow, gold with lapis and carnelian inlay on the hood
        egUraeus(ctx, fx(16), bandY - 18, 1, lx, key);
        if (P.royalBeard) egRoyalBeard(ctx, P, e, fx, lx);
        return;
    }
    if (P.hair === 'bob') {
        // black wig: a blunt fringe at the brows, straight sides past the jaw, a gold fillet
        const len = P.bobLen ?? 1, by = 150 + 150 * len, sw = fbm(t * 0.7, P.seed || 3) * 4 + (e.hairLag || 0) * 18, o = fx(-10);
        const fr = -70 - (e.browUp || 0) * 6;   // the fringe sits just above the brows
        for (const sd of [-1, 1]) {   // side curtains (in front of the ears, behind the cheeks)
            const far = (fx(1) * sd) < 0, sq = far ? 1 - 0.5 * Math.abs(e.yaw || 0) : 1;
            const pts = [[sd * hw * 0.98 + o, -150], [sd * hw * 1.18 * sq + o, -40], [sd * hw * 1.22 * sq + o + sw * 0.5, by - 10], [sd * hw * 0.74 * sq + o + sw, by + 4], [sd * hw * 0.86 + o, 60], [sd * hw * 0.84 + o, fr + 20]];
            ctx.save(); pathPts(ctx, pts); ctx.fillStyle = hc; ctx.fill(); ctx.clip(); egStrands(ctx, P, sd * hw * 0.6 - 200, -200, 400, by + 260, 0, Lt);
            ctx.fillStyle = lg(ctx, sd * hw * 0.8, 0, sd * hw * 1.25, 0, [[0, 'rgba(0,0,0,0.5)'], [1, col(key, sd * lx > 0 ? 0.14 : 0.03)]]); ctx.fillRect(-500, -300, 1000, 900);
            ctx.restore();
            ctx.strokeStyle = col('#000000', 0.5); ctx.lineWidth = 2.5; pathPts(ctx, pts); ctx.stroke();
            // the blunt cut: a fine darker line and the sheen of the cut ends
            ctx.strokeStyle = col(key, 0.18); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pts[2][0], pts[2][1] - 4); ctx.lineTo(pts[3][0], pts[3][1] - 4); ctx.stroke();
        }
        const cap = [[-hw * 1.02 + o, fr + 18], [-hw * 1.08 + o, -130], [-hw * 0.96 + o, -214], [-hw * 0.55 + o, -270], [fx(-4), -286], [hw * 0.55 + o, -270], [hw * 0.96 + o, -214], [hw * 1.08 + o, -130], [hw * 1.02 + o, fr + 18], [fx(6), fr + 6]];
        ctx.save(); ctx.beginPath(); ctx.rect(-300, -200, 600, 160); ctx.clip(); ctx.translate(0, 10); ctx.globalAlpha = 0.4; ctx.filter = 'blur(5px)'; pathPts(ctx, cap); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();
        ctx.save(); smoothPath(ctx, cap, true, 0.35); ctx.fillStyle = hc; ctx.fill(); ctx.clip();
        egStrands(ctx, P, -300, -300, 600, 400, 0, Lt);
        // glossy bands: the key light catches the curve of the crown
        ctx.fillStyle = rg(ctx, lx * 70 + fx(10), -210, 6, 120, [[0, col(key, 0.3)], [0.6, col(key, 0.06)], [1, col(key, 0)]]); ctx.fillRect(-300, -320, 600, 400);
        ctx.fillStyle = lg(ctx, 0, -60, 0, fr + 20, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.25)']]); ctx.fillRect(-300, -120, 600, 140);
        ctx.restore();
        ctx.strokeStyle = col('#000000', 0.55); ctx.lineWidth = 2.5; smoothPath(ctx, cap, true, 0.35); ctx.stroke();
        if (P.fillet) {   // a gold band around the wig, a small lotus at the brow
            ctx.strokeStyle = P.fillet; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(fx(0), -150, hw * 1.08, 70, 0, 0.15, Math.PI - 0.15); ctx.stroke();
            ctx.strokeStyle = col('#fff4c0', 0.5); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(fx(0), -153, hw * 1.08, 70, 0, 0.5, Math.PI - 0.9); ctx.stroke();
            egLotus(ctx, fx(12), -82, 0.55, P.fillet);
        }
        if (P.earring) for (const sd of [-1, 1]) { if ((fx(1) * sd) < 0 && Math.abs(e.yaw || 0) > 0.25) continue; const x0 = sd * hw * 1.0 + fx(-8); ctx.fillStyle = P.earring; ellipse(ctx, x0, by - 40, 13, 13); ctx.fill(); ctx.strokeStyle = col(EG_INK, 0.5); ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = col('#fff6d0', 0.7); ellipse(ctx, x0 - 4, by - 45, 4, 4); ctx.fill(); }
        return;
    }
    if (P.hair === 'crop' || P.hair === 'shaved' || P.hair === 'lock') {
        // close-cropped hair (or the shadow of a shaved scalp): a cap of fine stipple following the skull, a hairline
        const o = fx(-6), hl = P.hair === 'crop' ? -150 : -158, dens = P.hair === 'crop' ? 1 : 0.32;
        const capW = P.hair === 'crop' ? 1 : 0.95;   // a shaved scalp's shadow stays inside the skull's outline
        const cap0 = [[-hw * 1.0 + o, -30], [-hw * 1.04 + o, -130], [-hw * 0.92 + o, -206], [-hw * 0.52 + o, -252], [fx(-4), -262], [hw * 0.52 + o, -252], [hw * 0.92 + o, -206], [hw * 1.04 + o, -130], [hw * 1.0 + o, -30],
            [hw * 0.92 + o, -60], [hw * 0.86 + o, -116], [hw * 0.5 + fx(8), hl], [fx(12), hl - 8], [-hw * 0.5 + fx(8), hl], [-hw * 0.86 + o, -116], [-hw * 0.92 + o, -60]];
        const cap = cap0.map(p => [o + (p[0] - o) * capW, p[1] + (1 - capW) * 60]);
        ctx.save(); smoothPath(ctx, cap, true, 0.55); ctx.clip();
        ctx.fillStyle = col(hc, 0.55 * dens + 0.1); ctx.fillRect(-300, -300, 600, 300);
        const r = rngFrom((P.seed || 5) * 3); ctx.fillStyle = col(mix(hc, '#000000', 0.3), 0.5 * dens);
        for (let k = 0; k < 900 * dens; k++) { const px = (r() - 0.5) * hw * 2.2, py = -270 + r() * 260; ctx.fillRect(px, py, 2.2, 2.2); }
        if (P.grey) { ctx.fillStyle = `rgba(200,196,190,${0.35 * P.grey})`; for (let k = 0; k < 500; k++) { const px = (r() - 0.5) * hw * 2.2, py = -270 + r() * 260; ctx.fillRect(px, py, 2, 2); } }
        ctx.fillStyle = rg(ctx, lx * 80 + fx(10), -200, 6, 150, [[0, col(key, P.hair === 'crop' ? 0.12 : 0.1)], [1, col(key, 0)]]); ctx.fillRect(-300, -320, 600, 330);
        ctx.restore();
        // soft hairline edge
        if (P.hair === 'crop') { ctx.save(); ctx.filter = 'blur(2px)'; ctx.strokeStyle = col(hc, 0.4 * dens); ctx.lineWidth = 4; smoothPath(ctx, cap, true, 0.55); ctx.stroke(); ctx.restore(); }
        if (P.hair === 'lock') {   // the sidelock of youth: a thick braid from above the right ear down past the jaw
            const sd = 1, x0 = sd * hw * 0.92 + fx(-10), sw = fbm(t * 1.1, P.seed || 2) * 5 + (e.hairLag || 0) * 22;
            ctx.strokeStyle = shade(hc, 0.2); ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0 - 6, -200); ctx.quadraticCurveTo(x0 + 18, -40, x0 + 22 + sw, 130); ctx.stroke();
            // plaiting: alternating diagonal strands catching the light along the rope, a darker groove between them
            for (let k = 0; k < 18; k++) { const u = k / 18, yy = -192 + u * 316, xx = (x0 - 6) * (1 - u) * (1 - u) + 2 * (1 - u) * u * (x0 + 18) + u * u * (x0 + 22 + sw) - 0 * yy, d = k % 2 ? 1 : -1;
                ctx.strokeStyle = col(mix(hc, '#ffffff', 0.3), 0.42); ctx.lineWidth = 3; ctx.lineCap = 'round';
                ctx.beginPath(); ctx.moveTo(xx - 9, yy - d * 5); ctx.quadraticCurveTo(xx, yy - 9, xx + 9, yy + d * 5); ctx.stroke();
                ctx.strokeStyle = col('#000000', 0.35); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xx - 10, yy + 8); ctx.lineTo(xx + 10, yy + 8); ctx.stroke(); }
            ctx.fillStyle = EG_GOLD; ellipse(ctx, x0 + 24 + sw, 150, 12, 9); ctx.fill();
        }
        return;
    }
}
function egLotus(ctx, x, y, s, c) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = c; ctx.strokeStyle = col(EG_INK, 0.6); ctx.lineWidth = 2.5;
    for (const [a, l, w] of [[-0.55, 46, 13], [0.55, 46, 13], [-0.25, 56, 14], [0.25, 56, 14], [0, 64, 15]]) { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-w, -l * 0.5, 0, -l); ctx.quadraticCurveTo(w, -l * 0.5, 0, 0); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = EG_TURQ; ellipse(ctx, 0, -4, 12, 6); ctx.fill(); ctx.restore();
}
function egUraeus(ctx, x, y, s, lx, key) {
    // a rearing cobra: the hood (a tall teardrop with inlaid bands), the head bent forward, the body coiling back over the band
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#c99032'; ctx.beginPath(); ctx.moveTo(-6, 18); ctx.bezierCurveTo(-30, 30, -40, 6, -22, -6); ctx.bezierCurveTo(-8, -14, 6, 2, 0, 16); ctx.fill();   // coil
    const hood = () => { ctx.beginPath(); ctx.moveTo(0, 14); ctx.bezierCurveTo(-26, 4, -24, -40, -8, -66); ctx.quadraticCurveTo(0, -76, 8, -66); ctx.bezierCurveTo(24, -40, 26, 4, 0, 14); ctx.closePath(); };
    hood(); ctx.fillStyle = lg(ctx, -24, 0, 24, 0, [[0, '#a8741e'], [0.5 + lx * 0.25, '#f6d27a'], [1, '#9a6a1a']]); ctx.fill();
    ctx.save(); hood(); ctx.clip();
    for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? EG_LAPIS : EG_CARN; ctx.beginPath(); ctx.ellipse(0, -8 - k * 9, 14 - k * 1.4, 3.2, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = EG_TURQ; ctx.fillRect(-2.5, -62, 5, 58); ctx.restore();
    ctx.strokeStyle = col(EG_INK, 0.7); ctx.lineWidth = 2.2; hood(); ctx.stroke();
    ctx.fillStyle = '#e8b850'; ellipse(ctx, 0, -72, 8, 7); ctx.fill(); ctx.stroke();   // the head
    ctx.fillStyle = col('#fff4c8', 0.7); ellipse(ctx, -2 + lx * 4, -44, 3, 12); ctx.fill();
    ctx.restore();
}
function egRoyalBeard(ctx, P, e, fx, lx) {
    // the ceremonial plaited beard: a narrow braided tube under the chin, curling slightly forward, held by straps
    const j = clamp(e.jaw || 0), cy = 198 * P.chin + 60 * j, cx = fx(16);
    ctx.save(); ctx.translate(cx, cy - 8); ctx.rotate(-0.04 * (e.yaw || 0));
    // (the straps that tie it on are left out: drawn, they read as the edge of a mask)
    const bp = () => { ctx.beginPath(); ctx.moveTo(-16, -6); ctx.lineTo(16, -6); ctx.quadraticCurveTo(20, 60, 22, 104); ctx.quadraticCurveTo(10, 122, -4, 118); ctx.quadraticCurveTo(-18, 70, -16, -6); ctx.closePath(); };
    bp(); ctx.fillStyle = lg(ctx, -20, 0, 22, 0, [[0, '#14204a'], [0.5 + lx * 0.2, '#3a56a8'], [1, '#101a3a']]); ctx.fill();
    ctx.save(); bp(); ctx.clip(); ctx.strokeStyle = col('#d8a840', 0.75); ctx.lineWidth = 2.6; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(-22, 6 + k * 13); ctx.quadraticCurveTo(0, 14 + k * 13, 24, 4 + k * 13); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = col(EG_INK, 0.7); ctx.lineWidth = 2.4; bp(); ctx.stroke();
    ctx.restore();
}
// ---------------------------------------------------------------- kohl
function egKohl(ctx, P, e, sd, fx, Lt, t, w) {
    // geometry as ttEye: a heavy black line on the upper lid that runs out into a long wing toward the temple, a lower
    // line that runs parallel to the wing; a glazed lid colour (malachite green, lapis blue) on women
    const sz = P.eyeS, k = P.kohl, cx = sd * 64 + fx(38), cy = -2 - 6 * e.cheek;
    const blink = clamp(e.blink), sq = clamp(e.squint + e.cheek * 0.25 + e.smile * 0.1);
    const op = ((sd < 0 ? (e.openL ?? e.open) : (e.openR ?? e.open)) * (1 - 0.5 * sq) + e.wide * 0.55) * (1 - blink);
    const ew = 32 * sz * w, ih = -18.5 * sz * op, lo = (12.5 * op - sq * 11.5) * sz;
    const xi = cx - sd * ew * 0.95, xo = cx + sd * ew;
    if (P.lid) { ctx.save(); ctx.globalAlpha = 0.42 * k; ctx.fillStyle = rg(ctx, cx + sd * 6, cy + ih - 6, 2, 40, [[0, P.lid], [1, col(P.lid, 0)]]);
        ctx.beginPath(); ctx.moveTo(xi, cy + 2); ctx.bezierCurveTo(cx - sd * ew * 0.4, cy + ih * 1.25, cx + sd * ew * 0.45, cy + ih * 1.2, xo, cy - 2 + sq * 3); ctx.bezierCurveTo(cx + sd * ew * 0.6, cy + ih * 1.3 - 26, cx - sd * ew * 0.45, cy + ih * 1.35 - 24, xi, cy + 2); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col('#0a0606', 0.92 * k);
    ctx.lineWidth = 5.8; ctx.beginPath(); ctx.moveTo(xi - sd * 3, cy + 3); ctx.bezierCurveTo(cx - sd * ew * 0.4, cy + ih * 1.25, cx + sd * ew * 0.45, cy + ih * 1.2, xo, cy - 2 + sq * 3);
    ctx.quadraticCurveTo(xo + sd * 16 * w, cy - 5 + sq * 2, xo + sd * 34 * w, cy - 9 + sq * 2); ctx.stroke();
    // the wing tapers
    ctx.fillStyle = col('#0a0606', 0.9 * k); ctx.beginPath(); ctx.moveTo(xo, cy - 5 + sq * 3); ctx.quadraticCurveTo(xo + sd * 18 * w, cy - 8, xo + sd * 38 * w, cy - 10 + sq * 2); ctx.quadraticCurveTo(xo + sd * 18 * w, cy + 1, xo, cy + 2); ctx.fill();
    ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(cx - sd * ew * 0.35, cy + Math.max(lo, ih * 0.2 + 2) * 1.0 + 1); ctx.quadraticCurveTo(cx + sd * ew * 0.6, cy + Math.max(lo, 2) * 0.9 + 1, xo + sd * 2, cy + 1 + sq * 2);
    ctx.lineTo(xo + sd * 28 * w, cy - 2 + sq * 2); ctx.stroke();
    ctx.restore();
}
// ---------------------------------------------------------------- jewellery
// the usekh: concentric rows of beads on a half-ellipse around the neck; drop beads on the outer row
function egCollar(ctx, cx, cy, rx0, ry0, rx1, ry1, rows, lx, key, o = {}) {
    const cols = o.cols || [EG_GOLD, EG_LAPIS, EG_TURQ, EG_GOLD, EG_CARN, EG_TURQ, EG_GOLD];
    const n = rows, a0 = o.a0 ?? 0.02, a1 = o.a1 ?? Math.PI - 0.02;
    // backing
    ctx.save();
    ctx.beginPath(); ctx.ellipse(cx, cy, rx1, ry1, 0, a0, a1); ctx.ellipse(cx, cy, rx0, ry0, 0, a1, a0, true); ctx.closePath();
    ctx.fillStyle = '#2a1a10'; ctx.fill(); ctx.clip();
    for (let i = 0; i < n; i++) {
        const u0 = i / n, u1 = (i + 1) / n, rxa = lerp(rx0, rx1, u0), rya = lerp(ry0, ry1, u0), rxb = lerp(rx0, rx1, u1), ryb = lerp(ry0, ry1, u1);
        const c = cols[i % cols.length], rxm = (rxa + rxb) / 2, rym = (rya + ryb) / 2, th = (rxb - rxa) * 0.84;
        ctx.strokeStyle = c; ctx.lineWidth = Math.max(2, (ryb - rya) * 0.9); ctx.beginPath(); ctx.ellipse(cx, cy, rxm, rym, 0, a0, a1); ctx.stroke();
        // bead divisions: short ticks across the row
        const nb = Math.round(28 + i * 8); ctx.strokeStyle = 'rgba(20,10,4,0.55)'; ctx.lineWidth = 1.6;
        for (let b = 0; b <= nb; b++) { const a = lerp(a0, a1, b / nb); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * rxa, cy + Math.sin(a) * rya); ctx.lineTo(cx + Math.cos(a) * rxb, cy + Math.sin(a) * ryb); ctx.stroke(); }
        if (c === EG_GOLD) { ctx.strokeStyle = col('#fff2b8', 0.35); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy, rxm - 2, rym - 2, 0, a0 + 0.3, a1 - 0.3); ctx.stroke(); }
    }
    // light: the near side catches the key, the far side falls off; a specular band
    ctx.fillStyle = lg(ctx, cx - rx1, 0, cx + rx1, 0, [[0, col('#000000', lx > 0 ? 0.45 : 0.05)], [0.5, 'rgba(0,0,0,0.05)'], [1, col('#000000', lx > 0 ? 0.05 : 0.45)]]); ctx.fillRect(cx - rx1 - 20, cy - 20, rx1 * 2 + 40, ry1 + 40);
    ctx.fillStyle = rg(ctx, cx + lx * rx1 * 0.45, cy + ry1 * 0.55, 4, rx1 * 0.45, [[0, col(key, 0.3)], [1, col(key, 0)]]); ctx.fillRect(cx - rx1 - 20, cy - 20, rx1 * 2 + 40, ry1 + 40);
    ctx.restore();
    // drop beads on the outer edge
    if (o.drops !== false) { const nd = o.nd || 30; for (let b = 1; b < nd; b++) { const a = lerp(a0, a1, b / nd), px = cx + Math.cos(a) * rx1, py = cy + Math.sin(a) * ry1;
        ctx.save(); ctx.translate(px, py); ctx.rotate(a - Math.PI / 2); ctx.fillStyle = b % 2 ? EG_TURQ : EG_GOLD; ctx.beginPath(); ctx.moveTo(-7, -2); ctx.quadraticCurveTo(-8, 14, 0, 22); ctx.quadraticCurveTo(8, 14, 7, -2); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(20,10,4,0.6)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); } }
    ctx.strokeStyle = col(EG_INK, 0.6); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(cx, cy, rx1, ry1, 0, a0, a1); ctx.stroke();
}
// ---------------------------------------------------------------- busts (head-local coordinates, drawn by ttFace)
function egBust(ctx, P, e, Lt, t, o) {
    const S = P.skin, nk = 68 * P.neck, sh = -e.shoulders * 34, br = e.breath * 16, lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0';
    const shW = (P.shW ?? (P.child ? 250 : 330)) * (P.female ? 0.95 : 1.12) * (P.build || 1), top = 300 + sh - br;
    // neck: a cylinder with the shadow under the jaw and the sternocleidomastoid ridges
    ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, shade(S.base, 0.38)], [0.5 + lx * 0.2, S.base], [1, shade(S.base, 0.42)]]);
    ctx.beginPath(); ctx.moveTo(-nk, 110); ctx.lineTo(-nk - 8, 300 + sh); ctx.lineTo(nk + 8, 300 + sh); ctx.lineTo(nk, 110); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rg(ctx, 0, 200, 4, 110, [[0, col(S.dark, 0.62)], [1, col(S.dark, 0)]]); ellipse(ctx, 0, 206 + 40 * e.jaw, Math.min(92, nk * 0.98), 60); ctx.fill();
    for (const sd of [-1, 1]) { ctx.strokeStyle = col(S.light, 0.16); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(sd * (nk - 8), 150); ctx.quadraticCurveTo(sd * nk * 0.5, 240, sd * 16, top + 2); ctx.stroke(); }
    if (!P.female && !P.child) { ctx.fillStyle = rg(ctx, 4, 228, 2, 20, [[0, col(S.light, 0.22)], [1, col(S.light, 0)]]); ellipse(ctx, 4, 230, 14, 20); ctx.fill(); }
    // shoulders and chest: bare skin with a soft form shade, collarbones and the pectoral / breast line
    const shoulders = (wid, lift = 0) => { ctx.beginPath(); ctx.moveTo(-nk - 4, 250 + sh * 0.6 - lift); ctx.quadraticCurveTo(-nk - 70, top + 8 - lift, -wid + 34, top + 36 - lift); ctx.quadraticCurveTo(-wid - 14, top + 66, -wid - 24, top + 230);
        ctx.lineTo(-wid - 24, 2600); ctx.lineTo(wid + 24, 2600); ctx.lineTo(wid + 24, top + 230); ctx.quadraticCurveTo(wid + 14, top + 66, wid - 34, top + 36 - lift); ctx.quadraticCurveTo(nk + 70, top + 8 - lift, nk + 4, 250 + sh * 0.6 - lift); ctx.closePath(); };
    ctx.fillStyle = lg(ctx, -shW, 0, shW, 0, [[0, shade(S.base, 0.55)], [0.5 + lx * 0.25, S.base], [1, shade(S.base, 0.58)]]); shoulders(shW); ctx.fill();
    ctx.save(); shoulders(shW); ctx.clip();
    for (const sd of [-1, 1]) {   // deltoid highlight, collarbone, pectoral shadow
        ctx.fillStyle = rg(ctx, sd * (shW - 40), top + 90, 4, 120, [[0, col(S.light, sd * lx > 0 ? 0.32 : 0.1)], [1, col(S.light, 0)]]); ctx.fillRect(-900, top - 100, 1800, 600);
        ctx.strokeStyle = col(S.dark, 0.32); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sd * 22, top + 22); ctx.quadraticCurveTo(sd * (nk + 50), top + 4, sd * (shW - 70), top + 40); ctx.stroke();
        ctx.strokeStyle = col(S.light, 0.2); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sd * 26, top + 14); ctx.quadraticCurveTo(sd * (nk + 50), top - 4, sd * (shW - 76), top + 30); ctx.stroke();
        if (!P.female) { ctx.fillStyle = rg(ctx, sd * 120, top + 330, 6, 150, [[0, col(S.dark, 0.3)], [1, col(S.dark, 0)]]); ctx.fillRect(-900, top, 1800, 700); }
    }
    ctx.fillStyle = lg(ctx, 0, top + 120, 0, top + 900, [[0, 'rgba(0,0,0,0)'], [1, col(S.dark, 0.55)]]); ctx.fillRect(-900, top, 1800, 1200);
    ctx.restore();
    // rim on the far edge of the shoulder line
    { const rsd = lx > 0 ? -1 : 1; ctx.strokeStyle = col(Lt.rim || '#ffd8a0', 0.4 * (Lt.rimK ?? 0.6)); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(rsd * (nk + 4), 252 + sh * 0.6); ctx.quadraticCurveTo(rsd * (nk + 70), top + 8, rsd * (shW - 34), top + 36); ctx.quadraticCurveTo(rsd * (shW + 14), top + 66, rsd * (shW + 24), top + 230); ctx.stroke(); }
    const at = o.attire || P.attire;
    // the arms hang at the sides: a crease from the armpit down separates each upper arm from the torso
    { const aw = P.child ? 50 : P.female ? 62 : 72;
      ctx.save(); shoulders(shW); ctx.clip();
      for (const sd of [-1, 1]) {
          ctx.fillStyle = lg(ctx, sd * (shW - aw - 30), 0, sd * (shW - aw + 6), 0, [[0, col(S.dark, 0)], [1, col(S.dark, 0.38)]]);
          ctx.beginPath(); ctx.moveTo(sd * (shW - aw - 30), top + 170); ctx.lineTo(sd * (shW - aw + 4), top + 160); ctx.quadraticCurveTo(sd * (shW - aw - 4), top + 600, sd * (shW - aw - 16), 2600); ctx.lineTo(sd * (shW - aw - 60), 2600); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sd * (shW - aw + 4), top + 150); ctx.quadraticCurveTo(sd * (shW - aw - 4), top + 600, sd * (shW - aw - 16), 2600); ctx.stroke();
          ctx.strokeStyle = col(Lt.rim || '#ffd8a0', 0.18); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sd * (shW - aw + 12), top + 170); ctx.quadraticCurveTo(sd * (shW - aw + 4), top + 600, sd * (shW - aw - 8), 2600); ctx.stroke();
      }
      ctx.restore(); }
    if (at === 'sheath') {
        // a fine linen sheath held by broad straps over the shoulders; pleats; translucent at the edges
        const ln = P.linen || EG_LINEN, yT = top + 230;
        ctx.save(); shoulders(shW); ctx.clip();
        ctx.fillStyle = lg(ctx, -shW, 0, shW, 0, [[0, shade(ln, 0.5)], [0.5 + lx * 0.25, ln], [1, shade(ln, 0.55)]]);
        const tw = shW - (P.child ? 50 : 62) - 2, torso = () => { ctx.beginPath(); ctx.moveTo(-tw, yT + 50); ctx.quadraticCurveTo(0, yT - 26, tw, yT + 50); ctx.quadraticCurveTo(tw - 26, yT + 420, tw - 14, 2600); ctx.lineTo(-tw + 14, 2600); ctx.quadraticCurveTo(-tw + 26, yT + 420, -tw, yT + 50); ctx.closePath(); };
        torso(); ctx.fill();
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * (nk + 30), top + 6); ctx.lineTo(sd * (nk + 84), top + 2); ctx.lineTo(sd * 140, yT + 30); ctx.lineTo(sd * 76, yT + 20); ctx.closePath(); ctx.fill(); }
        ctx.save(); torso(); ctx.clip(); ctx.strokeStyle = col(ttHex(mix(ln, "#000000", 0.6)), 0.22); ctx.lineWidth = 2; for (let k = -9; k <= 9; k++) { ctx.beginPath(); ctx.moveTo(k * 26, yT + 40); ctx.quadraticCurveTo(k * 24, yT + 300, k * 30, 2600); ctx.stroke(); }
        ctx.fillStyle = rg(ctx, lx * 80, yT + 140, 10, 260, [[0, col('#ffffff', 0.16)], [1, col('#ffffff', 0)]]); ctx.fillRect(-900, yT, 1800, 600); ctx.restore();
        ctx.strokeStyle = col(ttHex(mix(ln, "#000000", 0.55)), 0.5); ctx.lineWidth = 3; torso(); ctx.stroke();
        ctx.fillStyle = lg(ctx, 0, yT, 0, yT + 600, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(30,14,8,0.6)']]); ctx.fillRect(-900, yT, 1800, 1400);
        ctx.restore();
    }
    // the collar
    if (at === 'pharaoh') {
        egCollar(ctx, 0, top - 30, nk + 20, 46, shW * 0.92, 300, 8, lx, key, { nd: 34 });
        // the pectoral: a winged scarab in gold and lapis below the collar
        egPectoral(ctx, 0, top + 330, 1.0, lx, key);
    } else if (P.collar !== false && (at === 'sheath' || P.collar)) {
        egCollar(ctx, 0, top - 24, nk + 14, 40, shW * (P.female ? 0.72 : 0.66), 200, 5, lx, key, { nd: 24, cols: P.female ? [EG_TURQ, EG_GOLD, EG_CARN, EG_TURQ, EG_GOLD] : [EG_TURQ, '#c8b890', EG_CARN, '#c8b890', EG_TURQ] });
    }
}
function egPectoral(ctx, x, y, s, lx, key) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (const sd of [-1, 1]) {   // wings
        ctx.fillStyle = lg(ctx, 0, -20, sd * 120, 20, [[0, EG_GOLD], [1, '#9a6a1a']]); ctx.beginPath(); ctx.moveTo(sd * 20, -16); ctx.quadraticCurveTo(sd * 90, -46, sd * 128, -30); ctx.quadraticCurveTo(sd * 100, 4, sd * 22, 14); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.clip(); for (let k = 0; k < 5; k++) { ctx.strokeStyle = k % 2 ? EG_LAPIS : EG_TURQ; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sd * (30 + k * 18), -30 + k * 2); ctx.lineTo(sd * (36 + k * 18), 14); ctx.stroke(); } ctx.restore();
        ctx.strokeStyle = col(EG_INK, 0.6); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sd * 20, -16); ctx.quadraticCurveTo(sd * 90, -46, sd * 128, -30); ctx.quadraticCurveTo(sd * 100, 4, sd * 22, 14); ctx.stroke();
    }
    ctx.fillStyle = rg(ctx, -6, -10, 2, 34, [[0, '#4a6ad8'], [1, '#14246a']]); ellipse(ctx, 0, 0, 24, 30); ctx.fill(); ctx.strokeStyle = EG_GOLD; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = EG_CARN; ellipse(ctx, 0, -40, 14, 14); ctx.fill(); ctx.strokeStyle = EG_GOLD; ctx.stroke();
    ctx.fillStyle = col('#fff4d0', 0.6); ellipse(ctx, -6 + lx * 6, -12, 5, 9); ctx.fill();
    ctx.restore();
}
// ---------------------------------------------------------------- Pharaoh's back of the head (over-the-shoulder shots)
// the nemes seen from behind: horizontal gold / lapis bands round the back of the skull, the cloth gathered at the nape
// into the bound queue, the side flaps falling behind the ears onto the shoulders. turn (0..0.5) brings a sliver of the
// cheek, the ear and the uraeus into view on the -x side (toward the city he looks at).
function egNemesBack(ctx, x, y, s, P, Lt, t, o = {}) {
    const S = P.skin, lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0', turn = o.turn ?? 0.25, d = o.dir ?? 1, rim = Lt.rim || '#ffd8a0';
    ctx.save(); ctx.translate(x, y); ctx.scale(s * d, s);
    // shoulders and the upper back: bare, lit along the top by the low sun
    const bw = 390;
    const back = () => smoothPath(ctx, [[-80, 120], [-210, 236], [-bw, 280], [-bw - 70, 470], [-bw - 80, 1500], [bw + 80, 1500], [bw + 70, 470], [bw, 280], [210, 236], [80, 120]], true, 0.4);
    back(); ctx.fillStyle = lg(ctx, -bw, 0, bw, 0, [[0, shade(S.base, 0.62)], [0.55 + lx * 0.25, shade(S.base, 0.1)], [1, shade(S.base, 0.6)]]); ctx.fill();
    ctx.save(); back(); ctx.clip();
    ctx.strokeStyle = col(S.dark, 0.32); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 330); ctx.quadraticCurveTo(-8, 800, 0, 1500); ctx.stroke();
    for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, sd * 200, 560, 8, 210, [[0, col(S.light, 0.14)], [1, col(S.light, 0)]]); ctx.fillRect(-900, 200, 1800, 1300);
        ctx.strokeStyle = col(S.dark, 0.24); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(sd * 70, 440); ctx.quadraticCurveTo(sd * 210, 580, sd * 220, 800); ctx.stroke(); }
    ctx.fillStyle = lg(ctx, 0, 220, 0, 380, [[0, col(key, 0.32)], [1, col(key, 0)]]); ctx.fillRect(-900, 150, 1800, 260);
    ctx.fillStyle = lg(ctx, 0, 600, 0, 1500, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.5)']]); ctx.fillRect(-900, 500, 1800, 1000);
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = col(rim, 0.35); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-210, 236); ctx.quadraticCurveTo(-bw + 40, 262, -bw - 70, 470); ctx.stroke(); ctx.restore();
    // the back of the broad collar and its counterweight between the shoulder blades
    egCollar(ctx, 0, 200, 96, 44, 340, 150, 6, -lx, key, { nd: 30 });
    ctx.save(); ctx.translate(0, 410); ctx.fillStyle = lg(ctx, -24, 0, 24, 0, [[0, '#8a5a1a'], [0.5, '#f0c860'], [1, '#8a5a1a']]); ctx.beginPath(); ctx.moveTo(-14, -60); ctx.lineTo(14, -60); ctx.lineTo(12, 30); ctx.quadraticCurveTo(0, 46, -12, 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rg(ctx, -4, 52, 2, 22, [[0, '#5fe0d0'], [1, '#1a7a74']]); ellipse(ctx, 0, 54, 18, 22); ctx.fill(); ctx.strokeStyle = col(EG_INK, 0.5); ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    // side flaps: behind the ears, onto the shoulders
    for (const sd of [-1, 1]) {
        const fl = [[sd * 150, -40], [sd * 178, 20], [sd * 270, 230], [sd * 236, 268], [sd * 130, 150], [sd * 112, 40]];
        ctx.save(); pathPts(ctx, fl); ctx.fillStyle = EG_GOLD; ctx.fill(); ctx.clip();
        egStripes(ctx, sd * 190, 120, sd * 0.5, 18, 19, '#d8a43a', EG_LAPIS);
        ctx.fillStyle = lg(ctx, sd * 110, 0, sd * 270, 0, [[0, 'rgba(0,0,0,0.55)'], [1, 'rgba(0,0,0,0.12)']]); ctx.fillRect(-400, -100, 800, 400);
        ctx.restore(); ctx.strokeStyle = col(EG_INK, 0.6); ctx.lineWidth = 3; pathPts(ctx, fl); ctx.stroke();
    }
    // a sliver of the cheek and jaw, and the ear in front of the cloth, when he turns toward the city
    if (turn > 0.05) { const k = clamp(turn * 2.2);
        const ch = [[-120, -70], [-150 - 30 * k, 10], [-146 - 34 * k, 110], [-104 - 36 * k, 186], [-70, 160], [-96, -40]];
        ctx.fillStyle = lg(ctx, -190, 0, -90, 0, [[0, shade(S.base, 0.08)], [1, shade(S.base, 0.5)]]); smoothPath(ctx, ch, true, 0.6); ctx.fill();
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = col(rim, 0.55 * k); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-150 - 30 * k, 10); ctx.quadraticCurveTo(-150 - 34 * k, 110, -104 - 36 * k, 186); ctx.stroke(); ctx.restore();
        // the ear
        ctx.fillStyle = lg(ctx, -190, 0, -150, 0, [[0, shade(S.base, 0.05)], [1, shade(S.base, 0.35)]]); ellipse(ctx, -158 - 6 * k, 30, 22, 44, -0.1); ctx.fill();
        ctx.strokeStyle = shade(S.base, 0.5); ctx.lineWidth = 3; ellipse(ctx, -160 - 6 * k, 30, 11, 30, -0.1); ctx.stroke();
        if (P.royalBeard) { ctx.strokeStyle = col(EG_INK, 0.55); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-150, 70); ctx.quadraticCurveTo(-130 - 30 * k, 150, -100 - 34 * k, 196); ctx.stroke(); } }
    // the dome and the gathered nape
    const cap = [[-118, 80], [-168, -10], [-178, -120], [-140, -222], [-60, -276], [0, -282], [60, -276], [140, -222], [178, -120], [168, -10], [118, 80], [60, 110], [-60, 110]];
    ctx.save(); smoothPath(ctx, cap, true, 0.45); ctx.fillStyle = EG_GOLD; ctx.fill(); ctx.clip();
    for (let k = 0; k < 24; k++) { const yk = -300 + k * 19; ctx.strokeStyle = (k & 1) ? EG_LAPIS : '#dcaa3e'; ctx.lineWidth = 19.6; ctx.beginPath(); ctx.ellipse(0, yk - 620, 720, 620, 0, 0.15, Math.PI - 0.15); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, -lx * 110, -230, 10, 340, [[0, col(key, 0.34)], [0.45, col(key, 0.05)], [1, 'rgba(0,0,0,0.5)']]); ctx.fillRect(-400, -400, 800, 600);
    ctx.fillStyle = lg(ctx, -180, 0, 180, 0, [[0, 'rgba(0,0,0,0.4)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.4)']]); ctx.fillRect(-400, -400, 800, 600);
    ctx.fillStyle = lg(ctx, 0, -20, 0, 110, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.4)']]); ctx.fillRect(-400, -20, 800, 140);
    ctx.restore();
    ctx.strokeStyle = col(EG_INK, 0.7); ctx.lineWidth = 3; smoothPath(ctx, cap, true, 0.45); ctx.stroke();
    ctx.save(); smoothPath(ctx, cap, true, 0.45); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = col(rim, 0.5); ctx.lineWidth = 18; smoothPath(ctx, cap.slice(1, 10), false, 0.45); ctx.stroke(); ctx.restore();
    // the queue: the cloth bound at the nape and hanging as a tapering tail
    const q = [[-56, 90], [56, 90], [46, 200], [28, 330], [0, 352], [-28, 330], [-46, 200]];
    ctx.save(); smoothPath(ctx, q, true, 0.3); ctx.fillStyle = EG_GOLD; ctx.fill(); ctx.clip(); egStripes(ctx, 0, 220, 0, 14, 17, '#d6a23a', EG_LAPIS);
    ctx.fillStyle = lg(ctx, -56, 0, 56, 0, [[0, 'rgba(0,0,0,0.5)'], [0.5 + lx * 0.2, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.45)']]); ctx.fillRect(-100, 60, 200, 320); ctx.restore();
    ctx.strokeStyle = col(EG_INK, 0.65); ctx.lineWidth = 3; smoothPath(ctx, q, true, 0.3); ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, 120, 0, 146, [[0, '#f4d070'], [1, '#9a6a1a']]); ctx.beginPath(); ctx.roundRect(-58, 118, 116, 28, 6); ctx.fill(); ctx.stroke();
    // the uraeus rises over the brow line as he turns
    if (turn > 0.15) egUraeus(ctx, -120 - 46 * turn, -232, 0.62, lx, key);
    ctx.restore();
}
// ---------------------------------------------------------------- the nose (Egyptian leads: a longer, straighter
// bridge read by a side-plane shadow and a thin highlight, a smaller tip, soft wings and a cast shadow under it)
const _egNose0 = ttNose;
ttNose = function (ctx, P, e, fx, Lt) { if (!P.eg) return _egNose0(ctx, P, e, fx, Lt); egNose(ctx, P, e, fx, Lt); };
function egNose(ctx, P, e, fx, Lt) {
    const S = P.skin, nw = P.noseW, lx = Lt.x ?? 0.5, nx = fx(54), sd = lx > 0 ? -1 : 1, ay = Math.abs(e.yaw), ys = e.yaw > 0 ? 1 : -1;
    // the side plane of the nose: a long soft shadow away from the key, from the brow to the wing
    ctx.save(); ctx.translate(nx + sd * (17 + 6 * ay), 26); ctx.scale(0.26, 1); ctx.fillStyle = rg(ctx, 0, 0, 2, 70, [[0, col(S.dark, 0.32)], [0.65, col(S.dark, 0.12)], [1, col(S.dark, 0)]]); ellipse(ctx, 0, 0, 72, 72); ctx.fill(); ctx.restore();
    // the bridge highlight: a thin line of light down the ridge
    ctx.strokeStyle = col(S.light, 0.3); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(nx - sd * 2, -8); ctx.quadraticCurveTo(nx - sd * 4, 30, nx - sd * 3, 58); ctx.stroke();
    ctx.strokeStyle = col(S.light, 0.18); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(nx - sd * 2, 0); ctx.lineTo(nx - sd * 3, 50); ctx.stroke();
    if (ay > 0.1) { const k = clamp((ay - 0.1) * 3);   // the far edge of the bridge against the cheek
        ctx.strokeStyle = col(S.dark, 0.38 * k); ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(nx - ys * 6, -24); ctx.quadraticCurveTo(nx + ys * 8, 26, nx + ys * 26 * nw, 70); ctx.stroke(); }
    const fl = 1 + 0.2 * clamp(e.flare + e.jaw * 0.4 + e.smile * 0.2);
    // wings: skin-coloured, read by their crease and a little shade, not as balls
    for (const s2 of [-1, 1]) { ctx.fillStyle = rg(ctx, nx + s2 * 24 * nw * fl, 76, 2, 20, [[0, col(ttHex(mix(S.base, "#000000", 0.05)))], [1, col(ttHex(mix(S.base, "#000000", 0.22)), 0)]]); ellipse(ctx, nx + s2 * 24 * nw * fl, 77, 16 * nw, 13); ctx.fill(); }
    // the tip: a soft rounded plane (no bright ball), a small specular toward the key
    ctx.fillStyle = rg(ctx, nx - sd * 4, 64, 4, 24, [[0, col(ttHex(mix(S.base, "#ffffff", 0.07)))], [1, col(S.base)]]); ellipse(ctx, nx, 70, 21 * nw, 18); ctx.fill();
    ctx.fillStyle = 'rgba(255,236,210,0.24)'; ellipse(ctx, nx - sd * 5, 62, 5, 3.6); ctx.fill();
    // the underside: a little shade, and narrow nostrils that read as openings, not dots
    ctx.fillStyle = rg(ctx, nx, 88, 2, 24, [[0, col(S.dark, 0.18)], [1, col(S.dark, 0)]]); ellipse(ctx, nx, 88, 32 * nw, 10); ctx.fill();
    for (const s2 of [-1, 1]) { ctx.fillStyle = col(ttHex(mix(S.dark, "#000000", 0.2)), 0.5); ellipse(ctx, nx + s2 * 13 * nw * fl, 87, 6.2 * nw * fl, 2.6, s2 * 0.45); ctx.fill(); }
    ctx.strokeStyle = col(S.dark, 0.38); ctx.lineWidth = 2.2; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.arc(nx + s2 * 25 * nw * fl, 77, 14 * nw, s2 > 0 ? -1.0 : Math.PI + 1.0, s2 > 0 ? 1.45 : Math.PI - 1.45, s2 < 0); ctx.stroke(); }
    // the cast shadow under the nose and the philtrum
    ctx.fillStyle = rg(ctx, nx + sd * 6, 100, 2, 26, [[0, col(S.dark, 0.26)], [1, col(S.dark, 0)]]); ellipse(ctx, nx + sd * 6, 100, 30, 12); ctx.fill();
    ctx.fillStyle = rg(ctx, nx * 0.8, 106, 2, 14, [[0, col(S.dark, 0.22)], [1, col(S.dark, 0)]]); ellipse(ctx, nx * 0.8, 106, 10, 13); ctx.fill();
}
