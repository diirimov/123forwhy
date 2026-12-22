// ============================================================================
// THE GREAT SMOG OF LONDON (1952) · the cast. Fictional people who stand for the Londoners of December 1952.
//   the conductor  Harry, 38, a London Transport bus conductor. Narrow face (not long), tired grey-blue eyes with
//                  heavy lids and shadows under them, short dark-brown hair in a 1950s short back and sides with a
//                  side parting and a little Brylcreem shine, a small clipped moustache, a faint evening stubble.
//                  Navy serge LT uniform: peaked cap with the LT badge, jacket with white-metal buttons, the enamel
//                  PSV licence badge, white shirt, dark tie; the leather cash bag and the ticket-punch strap
//                  crossing his chest; a white handkerchief.
//   his wife       Margaret, 35: dark auburn hair in a set 1950s wave to the jaw, hazel eyes, a warm open face;
//                  a knitted cardigan over a print blouse with a round collar, a thin gold chain.
//   his daughter   Rosie, 7: her father's dark-brown hair and grey-blue eyes, a side-parted bob held back with a
//                  big blue satin bow, freckles; a mustard knitted cardigan over a white Peter Pan collar.
//   Londoners      1952: men in overcoats with trilbies, bowlers and flat caps; women in long coats with
//                  headscarves and small hats (seeded).
// Engine: the house face and body (tt_face.js / tt_body.js, Tetanus) with the Mad Hatters extensions (mh_cast.js,
// mh_child.js). As mh_cast.js does, this file extends the engine by patching ttHair, ttHairBack, ttBeard, ttBust
// and the child rig's hair / bust; every original stays the fallback.
// ============================================================================
'use strict';
// col() in core.js only parses '#rrggbb'; shade()/tint() return 'rgba(...)' strings, so col(shade(c, k), a) gives an
// invalid colour that the canvas silently ignores (the previous stroke/fill colour stays). gsCol accepts both.
function gsCol(c, a = 1) { if (typeof c === 'string' && c[0] === 'r') { const v = c.match(/[\d.]+/g).map(Number); return `rgba(${v[0]},${v[1]},${v[2]},${a})`; } return col(c, a); }
const GS_SKIN = {
    harry:  { base: '#dcae92', dark: '#6c4434', light: '#f4d2ba', lip: '#a86a5e', lipL: '#c4877a', gum: '#c87a78' },
    harryS: { base: '#d2aa96', dark: '#624236', light: '#ecd0be', lip: '#a07470', lipL: '#b88e88', gum: '#b88080' },   // ill, greyer
    meg:    { base: '#ebbea2', dark: '#7e4c3c', light: '#fde0cc', lip: '#b85a58', lipL: '#d8807a', gum: '#d08886' },
    rosie:  { base: '#f0c6ac', dark: '#8a5644', light: '#fee8d8', lip: '#c86a66', lipL: '#e49890', gum: '#d89090' },
};
const GS_NAVY = '#1d2840', GS_NAVY_L = '#33456a', GS_LEATHER = '#6a4226', GS_HAIR = '#3b2517', GS_MEG_HAIR = '#6e3218', GS_ROSIE_HAIR = '#43291a';
function gsHarry(o = {}) {
    return Object.assign({ name: 'Harry', gsHarry: true, skin: GS_SKIN.harry, hair: 'short50', hairCol: GS_HAIR, female: false,
        w: 0.99, jawW: 0.9, chin: 0.97, eyeS: 1.02, eyeH: 0.9, eyeTilt: 0.12, lidHood: 0.32, eyeBag: 0.8, eyeBagY: 30, eyeBagCol: '#5a3a46',
        noseW: 1.0, noseLong: 0.62, noseBump: 0.3, lipT: 0.84, age: 0.3, gaunt: 0.06, neck: 1.0, earS: 1.04,
        iris: '#5a6e82', browW: 1.18, stubble: 0.22, clipped: 1, moustache: 1, seed: 412, asymSide: 1, teethIrr: 1.0, outfit: 'conductor', ltCap: true }, o);
}
function gsMeg(o = {}) {
    return Object.assign({ name: 'Margaret', gsMeg: true, skin: GS_SKIN.meg, hair: 'set50', hairCol: GS_MEG_HAIR, female: true,
        w: 0.92, jawW: 0.86, chin: 1.0, eyeS: 1.1, eyeTilt: -0.08, noseW: 0.88, noseLong: 0.25, lipT: 1.12, age: 0.16, smoothFace: 0.6, neck: 0.9,
        iris: '#6a6a34', browW: 0.9, seed: 433, outfit: 'cardigan', knit: '#5c7a74', blouse: '#efe6d6', print: '#b85a58' }, o);
}
// ---------------------------------------------------------------- expressions for this film
Object.assign(TT_EX, {
    warm:     { smile: 0.62, cheek: 0.5, squint: 0.22, browUp: 0.22, browIn: 0.08 },
    weary:    { open: 0.7, browIn: 0.3, browUp: 0.18, lookY: 0.2, press: 0.15, frown: 0.15 },
    // the cough: the lids screw shut, the brows knot and drop, the cheeks bunch, the head pitches down and forward,
    // the shoulders hunch, the face flushes; tears squeezed out
    cough:    { squint: 1, open: 0.15, browIn: 1, browDown: 0.7, cheek: 0.55, jaw: 0.45, teethOnly: 0.2, nostril: 0.8, flare: 0.6, pitch: 0.22, shoulders: 0.55, flush: 0.55, tear: 0.6, frown: 0.5, neck: 0.5, veins: 0.25, sweat: 0.25, asym: 0.25 },
    // after the cough, looking at the black stain: fear arriving
    dread:    { open: 1.18, wide: 0.55, browUp: 0.9, browIn: 0.85, jaw: 0.08, press: 0.25, flare: 0.35, pallor: 0.3, lookY: 0.55, sweat: 0.3 },
    worry:    { browIn: 0.75, browUp: 0.55, press: 0.4, lookY: 0.1, smile: 0.08, frown: 0.2 },
    adore:    { smile: 0.78, cheek: 0.6, squint: 0.32, browUp: 0.32, lookY: 0.15 },
});
// ---------------------------------------------------------------- hair: the 1950s short back and sides (Harry)
const _gsHair0 = ttHair, _gsHairBack0 = ttHairBack, _gsBeard0 = ttBeard, _gsBust0 = ttBust;
function gsHairShort(ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol, lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0';
    // a neat mass: full on top and swept across from the left parting, short and close at the sides (tapered at the
    // temples, the ear tops clear), a slight quiff at the front of the long side
    const pts = [[-150, -70], [-158, -150], [-124, -236], [-30, -270], [88, -258], [150, -200], [160, -120], [154, -66], [140, -92], [134, -150], [108, -180], [60, -186], [14, -180], [-30, -176], [-78, -174], [-114, -160], [-136, -120]];
    const back = x => x * fx(1) < 0 && Math.abs(x) > 100;
    const Pp = pts.map(([x, y]) => [x + (back(x) ? fx(-16) * 1.3 : fx(y < -200 ? -14 : 6)), y]);
    const path = () => smoothPath(ctx, Pp, true, 0.85);
    ctx.save(); ctx.beginPath(); ctx.rect(-200, -200, 400, 120); ctx.clip(); ctx.translate(0, 10); ctx.globalAlpha = 0.28; ctx.filter = 'blur(6px)'; path(); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();
    // the clipped sides: a thin shadow of hair down the temples (short back and sides) and over the ears' tops
    for (const sd of [-1, 1]) { ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = lg(ctx, sd * 150, -120, sd * 150, -10, [[0, col(hc, 0.9)], [1, col(hc, 0)]]);
        ctx.beginPath(); ctx.moveTo(sd * 156 + fx(-8), -120); ctx.quadraticCurveTo(sd * 160 + fx(-8), -40, sd * 146 + fx(-8), -4); ctx.lineTo(sd * 128 + fx(-6), -10); ctx.quadraticCurveTo(sd * 138, -60, sd * 134 + fx(-6), -122); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 0.3; ctx.fillStyle = ctx.createPattern(ttStubble(), 'repeat'); ctx.fill(); ctx.restore(); }
    ctx.save(); path(); ctx.clip();
    ctx.fillStyle = rg(ctx, lx * 80, -230, 10, 270, [[0, tint(hc, 0.12)], [0.7, hc], [1, shade(hc, 0.5)]]); ctx.fillRect(-220, -320, 440, 360);
    ttComb(ctx, P, hc, key, lx, 'side', fx, P.seed || 1);
    // combed grooves (Brylcreem): long parallel arcs from the parting across the top, alternating shine and shadow
    const px = -64 + fx(6); ctx.lineCap = 'round';
    for (let k = 0; k < 13; k++) { const y0 = -258 + k * 6, sp = 1 + k * 0.08;
        ctx.strokeStyle = k % 3 === 0 ? gsCol(tint(hc, 0.55), 0.22 * (Lt.k ?? 1)) : gsCol(shade(hc, 0.5), 0.3); ctx.lineWidth = k % 3 === 0 ? 3 : 2;
        ctx.beginPath(); ctx.moveTo(px + 4, y0 + 12); ctx.bezierCurveTo(px + 70 * sp, y0 - 18, px + 170 * sp, y0 + 4 + k * 4, px + 230 * sp, y0 + 70 + k * 7); ctx.stroke(); }
    for (let k = 0; k < 5; k++) { const y0 = -246 + k * 10; ctx.strokeStyle = gsCol(shade(hc, 0.45), 0.3); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px - 2, y0); ctx.quadraticCurveTo(px - 50, y0 + 6, px - 96 - k * 4, y0 + 70 + k * 10); ctx.stroke(); }
    // the parting
    ctx.strokeStyle = gsCol(shade(hc, 0.65), 0.75); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(px - 2, -262); ctx.lineTo(px + 4, -186); ctx.stroke();
    // the shine: a broken highlight band across the crown on the key side (oiled hair)
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = col(key, 0.2 * (Lt.k ?? 1)); ctx.lineWidth = 14; ctx.setLineDash([46, 10, 30, 14]);
    ctx.beginPath(); ctx.ellipse(fx(-10) + lx * 40, -150, 150, 96, 0, Math.PI * 1.12, Math.PI * 1.82); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    ctx.fillStyle = lg(ctx, 0, -110, 0, -60, [[0, gsCol(shade(hc, 0.6), 0)], [1, gsCol(shade(hc, 0.6), 0.45)]]); ctx.fillRect(-220, -110, 440, 60);
    if ((P.grey || 0) > 0.02) { for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, sd * 140, -100, 4, 70, [[0, `rgba(190,186,180,${0.4 * P.grey})`], [1, 'rgba(190,186,180,0)']]); ctx.fillRect(-220, -320, 440, 360); } }
    ctx.restore();
    ctx.save(); ctx.filter = 'blur(1.6px)'; ctx.strokeStyle = col(hc, 0.5); ctx.lineWidth = 4; path(); ctx.stroke(); ctx.restore();
    // the small quiff lifting off the brow on the long side
    { const q = [[-20, -180], [40, -204], [96, -196], [118, -176], [86, -178], [40, -176]].map(([x, y]) => [x + fx(4), y]);
      smoothPath(ctx, q, true, 0.8); ctx.fillStyle = lg(ctx, 0, -205, 0, -172, [[0, tint(hc, 0.2)], [1, hc]]); ctx.fill();
      ctx.strokeStyle = gsCol(shade(hc, 0.5), 0.5); ctx.lineWidth = 1.6; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-10 + k * 6 + fx(4), -184 - k); ctx.quadraticCurveTo(50 + k * 4 + fx(4), -206 + k * 2, 108 + fx(4), -180 + k); ctx.stroke(); } }
}
// ---------------------------------------------------------------- hair: the set wave (Margaret)
// a 1950s "set": hair parted on the left, lifted in a soft roll at the crown, deep S-waves down the sides to a curl
// turned under at the jaw (the back mass is drawn by gsHairSetBack, behind the head)
function gsHairSet(ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol, lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0', lag = (e.hairLag || 0) * 14;
    const pts = [[-178, 40], [-196, -60], [-186, -176], [-120, -262], [-10, -292], [110, -276], [186, -190], [204, -70], [190, 40], [168, 10], [158, -60], [140, -128], [104, -170], [40, -178], [-10, -186], [-60, -160], [-110, -150], [-146, -110], [-160, -40]];
    const Pp = pts.map(([x, y]) => [x + fx(y < -200 ? -12 : 4) + (x * fx(1) < 0 && Math.abs(x) > 120 ? fx(-16) * 1.2 : 0), y]);
    const path = () => smoothPath(ctx, Pp, true, 0.85);
    ctx.save(); ctx.beginPath(); ctx.rect(-200, -200, 400, 160); ctx.clip(); ctx.translate(0, 12); ctx.globalAlpha = 0.3; ctx.filter = 'blur(7px)'; path(); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();
    ctx.save(); path(); ctx.clip();
    ctx.fillStyle = rg(ctx, lx * 80, -230, 10, 300, [[0, tint(hc, 0.18)], [0.65, hc], [1, shade(hc, 0.5)]]); ctx.fillRect(-240, -320, 480, 400);
    // the S-waves: broad bands of light and shade following the wave, then fine strands
    for (let b = 0; b < 6; b++) { const y0 = -280 + b * 50;
        ctx.fillStyle = col(b % 2 ? shade(hc, 0.4) : tint(hc, 0.26), b % 2 ? 0.26 : 0.18 * (Lt.k ?? 1));
        ctx.beginPath(); ctx.moveTo(-240, y0); for (let x = -240; x <= 240; x += 16) ctx.lineTo(x + fx(4), y0 + Math.sin(x * 0.024 + b * 1.4) * 18 + Math.abs(x) * 0.22);
        ctx.lineTo(240, y0 + 34); for (let x = 240; x >= -240; x -= 16) ctx.lineTo(x + fx(4), y0 + 26 + Math.sin(x * 0.024 + b * 1.4 + 0.5) * 18 + Math.abs(x) * 0.22); ctx.closePath(); ctx.fill(); }
    mhWaveStrands(ctx, P, hc, key, lx, fx, 120, (P.seed || 1) * 5, -50 + fx(6));
    ctx.fillStyle = rg(ctx, lx * 60 - 30, -220, 4, 140, [[0, col(key, 0.2 * (Lt.k ?? 1))], [1, col(key, 0)]]); ctx.fillRect(-240, -320, 480, 400);
    ctx.restore();
    ctx.save(); ctx.filter = 'blur(1.8px)'; ctx.strokeStyle = col(hc, 0.55); ctx.lineWidth = 5; path(); ctx.stroke(); ctx.restore();
    // the front roll: a soft rolled wave lifting from the parting across the brow to the right temple
    { const R = [[-56, -196], [10, -238], [90, -236], [150, -196], [166, -146], [140, -150], [104, -178], [50, -190], [0, -184]].map(([x, y]) => [x + fx(4), y + lag * 0.2]);
      smoothPath(ctx, R, true, 0.85); ctx.fillStyle = lg(ctx, 0, -240, 0, -170, [[0, tint(hc, 0.18)], [0.6, hc], [1, shade(hc, 0.18)]]); ctx.fill();
      ctx.save(); smoothPath(ctx, R, true, 0.85); ctx.clip(); ctx.lineCap = 'round'; const r = rngFrom(57);
      for (let k = 0; k < 26; k++) { const o = r() * 40; ctx.strokeStyle = k % 3 ? gsCol(shade(hc, 0.35), 0.3) : gsCol(tint(hc, 0.4), 0.32); ctx.lineWidth = 1.2 + r(); ctx.beginPath(); ctx.moveTo(-50 + fx(4), -192 - o * 0.2); ctx.bezierCurveTo(10 + fx(4), -236 + o * 0.6, 120 + fx(4), -228 + o * 0.7, 160 + fx(4), -150 - o * 0.2); ctx.stroke(); }
      ctx.restore(); ctx.save(); ctx.filter = 'blur(1.5px)'; ctx.strokeStyle = gsCol(shade(hc, 0.45), 0.35); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(R[6][0], R[6][1]); ctx.quadraticCurveTo(R[7][0], R[7][1] + 4, R[8][0], R[8][1]); ctx.stroke(); ctx.restore(); }
}
function gsHairSetBack(ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol, lx = Lt.x ?? 0.5, sw = (e.hairLag || 0) * 16 + fbm(t * 0.5, 7) * 3;
    // the mass falls to the jaw and curls under: two rolls of curls either side of the neck
    const pts = [[-196, -120], [-208, 20], [-198, 120], [-166, 162 + sw * 0.3], [-110, 168], [-60, 150], [60, 150], [110, 168], [166, 162 + sw * 0.3], [198, 120], [208, 20], [196, -120], [120, -250], [-120, -250]];
    smoothPath(ctx, pts.map(([x, y]) => [x + fx(-10), y]), true, 0.9);
    ctx.fillStyle = rg(ctx, lx * 60, -60, 20, 260, [[0, shade(hc, 0.1)], [1, shade(hc, 0.55)]]); ctx.fill();
    // the turned-under curls at the ends, each a shaded cylinder
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const cx = sd * (178 - k * 34) + fx(-10), cy = 140 + (k === 1 ? 10 : 2) + sw * 0.2, rr = 26 - k * 3;
        ctx.fillStyle = rg(ctx, cx - sd * 8 + lx * 14, cy - 14, 4, rr * 1.3, [[0, tint(hc, 0.2)], [0.6, hc], [1, shade(hc, 0.55)]]); ellipse(ctx, cx, cy, rr * 1.15, rr); ctx.fill();
        ctx.strokeStyle = gsCol(shade(hc, 0.6), 0.55); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx, cy, rr * 0.62, sd > 0 ? 3.6 : -0.6, sd > 0 ? 6.0 : 1.9); ctx.stroke(); }
    ctx.save(); smoothPath(ctx, pts.map(([x, y]) => [x + fx(-10), y]), true, 0.9); ctx.clip(); const r = rngFrom(61); ctx.lineCap = 'round';
    for (let k = 0; k < 60; k++) { const sd = r() < 0.5 ? -1 : 1, x0 = sd * (120 + r() * 80), y0 = -160 + r() * 80; ctx.strokeStyle = r() < 0.35 ? gsCol(tint(hc, 0.3), 0.25) : gsCol(shade(hc, 0.5), 0.3); ctx.lineWidth = 1 + r() * 1.4;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + sd * 30, y0 + 80, x0 - sd * 20, y0 + 180, x0 + sd * 10, y0 + 280); ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- the clipped moustache (Harry)
function gsClipped(ctx, P, e, fx) {
    const hc = ttHex(mix(P.hairCol, '#5a3a22', 0.25)), sm = clamp(e.smile), rs = clamp(e.risus), j = clamp(e.jaw), mx = fx(46), lip = (e.lipTrem || 0) * 2;
    const w = 60 + 10 * sm + 6 * j, y0 = 103 - 3 * sm;
    // a short, neatly trimmed brush over the upper lip: a straight-ish lower edge along the lip line, the corners
    // trimmed square at the mouth corners, a soft notch under the philtrum
    const pts = [[mx - w, 120 - 8 * sm + lip], [mx - w * 0.9, 112], [mx - w * 0.55, 103], [mx - 10, y0 - 2], [mx, y0 + 1], [mx + 10, y0 - 2], [mx + w * 0.55, 103], [mx + w * 0.9, 112], [mx + w, 120 - 8 * sm - lip],
        [mx + w * 0.6, 119 - 4 * sm], [mx + 8, 117], [mx, 114], [mx - 8, 117], [mx - w * 0.6, 119 - 4 * sm]];
    ctx.save(); ctx.globalAlpha = P.clipped;
    smoothPath(ctx, pts, true, 0.45); ctx.fillStyle = lg(ctx, mx, y0 - 6, mx, 122, [[0, gsCol(tint(hc, 0.1), 0.85)], [0.5, hc], [1, shade(hc, 0.25)]]); ctx.fill();
    ctx.save(); smoothPath(ctx, pts, true, 0.45); ctx.clip(); const r = rngFrom(P.seed || 7); ctx.lineCap = 'round';
    for (let k = 0; k < 110; k++) { const u = r() * 2 - 1, x0 = mx + u * w * 0.95, y0_ = y0 - 2 + r() * 8, dx = u * 5; ctx.strokeStyle = r() < 0.35 ? gsCol(tint(hc, 0.3), 0.35) : gsCol(shade(hc, 0.35), 0.35); ctx.lineWidth = 0.8 + r() * 0.8;
        ctx.beginPath(); ctx.moveTo(x0, y0_); ctx.lineTo(x0 + dx, y0_ + 10 + r() * 6); ctx.stroke(); }
    ctx.restore();
    // the trimmed lower edge reads as a fine dark line with a few hairs over the lip
    ctx.strokeStyle = gsCol(shade(hc, 0.55), 0.6); ctx.lineWidth = 1.6; ctx.beginPath(); for (let i = 9; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[0][0], pts[0][1]); ctx.stroke();
    ctx.restore();
}
// ---------------------------------------------------------------- hats (face space: crown ~ -290, brow ~ -170)
// the London Transport conductor's cap: a navy cloth top a little wider than the band, a stiffened band with the
// enamel cap badge, a short black patent peak, a thin black chin strap with two small buttons
function gsLTCap(ctx, Lt, o = {}) {
    const c = o.col || GS_NAVY, lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0', pitch = o.pitch || 0;
    const top = 70 + 30 * pitch;   // how much of the top surface shows (pitch forward = more)
    // the top (a soft disc, seen a little from the front)
    ctx.fillStyle = lg(ctx, -200, 0, 200, 0, [[0, shade(c, 0.55)], [0.5 + lx * 0.25, tint(c, 0.1)], [1, shade(c, 0.6)]]);
    ctx.beginPath(); ctx.moveTo(-160, -40); ctx.bezierCurveTo(-214, -60, -206, -110 - top * 0.3, -150, -122 - top * 0.25); ctx.bezierCurveTo(-60, -140 - top * 0.3, 60, -140 - top * 0.3, 150, -122 - top * 0.25); ctx.bezierCurveTo(206, -110 - top * 0.3, 214, -60, 160, -40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = gsCol(tint(c, 0.25), 0.4); ctx.beginPath(); ctx.ellipse(lx * 30, -118 - top * 0.22, 150, 18 + top * 0.1, 0, Math.PI, TAU); ctx.fill();   // the top's front edge catching the light
    ctx.strokeStyle = gsCol(shade(c, 0.7), 0.7); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-196, -72); ctx.bezierCurveTo(-120, -92, 120, -92, 196, -72); ctx.stroke();   // the welt seam
    // the cloth folds on the top (it sags a little at the sides)
    ctx.strokeStyle = gsCol(shade(c, 0.55), 0.45); ctx.lineWidth = 3; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 170, -70); ctx.quadraticCurveTo(sd * 150, -96, sd * 110, -112); ctx.stroke(); }
    // the band
    ctx.fillStyle = lg(ctx, -160, 0, 160, 0, [[0, shade(c, 0.65)], [0.5 + lx * 0.25, shade(c, 0.12)], [1, shade(c, 0.7)]]);
    ctx.beginPath(); ctx.moveTo(-160, -74); ctx.quadraticCurveTo(0, -88, 160, -74); ctx.lineTo(156, 4); ctx.quadraticCurveTo(0, -6, -156, 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col('#05070c', 0.8); ctx.lineWidth = 2.5; ctx.stroke();
    // the chin strap (black leather) with its two buttons
    ctx.fillStyle = '#0c0d12'; ctx.beginPath(); ctx.moveTo(-150, -14); ctx.quadraticCurveTo(0, -24, 150, -14); ctx.lineTo(150, 2); ctx.quadraticCurveTo(0, -8, -150, 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(key, 0.25); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-140, -16); ctx.quadraticCurveTo(0, -25, 140, -16); ctx.stroke();
    for (const sd of [-1, 1]) { ctx.fillStyle = '#8a8e96'; ellipse(ctx, sd * 146, -6, 8, 8); ctx.fill(); ctx.fillStyle = '#e8ecf2'; ellipse(ctx, sd * 146 - 2, -8, 3, 3); ctx.fill(); }
    // the badge: a white-metal oval
    ctx.save(); ctx.translate(lx * 4, -46);
    ctx.fillStyle = '#6a6e78'; ellipse(ctx, 0, 0, 36, 28); ctx.fill(); ctx.fillStyle = lg(ctx, -30, -24, 30, 24, [[0, '#f2f4f8'], [0.5, '#a8acb6'], [1, '#5e626c']]); ellipse(ctx, 0, 0, 33, 25); ctx.fill();
    // (a generic transport badge, not a real operator's mark: a navy enamel disc with a winged wheel in white metal)
    ctx.fillStyle = '#1a2650'; ellipse(ctx, 0, 0, 19, 16); ctx.fill(); ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 2.2; ellipse(ctx, 0, 0, 9, 9); ctx.stroke();
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); ctx.lineTo(-Math.cos(a) * 9, -Math.sin(a) * 9); ctx.stroke(); }
    ctx.fillStyle = '#d8dce4'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 10, -2); ctx.quadraticCurveTo(sd * 24, -14, sd * 31, -10); ctx.quadraticCurveTo(sd * 24, -4, sd * 28, 0); ctx.quadraticCurveTo(sd * 20, 2, sd * 10, 4); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ellipse(ctx, -10, -12, 6, 3, -0.4); ctx.fill(); ctx.restore();
    // the peak: black patent leather, a short curve from the band, with a glossy highlight and a bound edge
    ctx.fillStyle = lg(ctx, 0, 0, 0, 70, [[0, '#14161c'], [0.5, '#050608'], [1, '#191b22']]);
    ctx.beginPath(); ctx.moveTo(-158, 0); ctx.bezierCurveTo(-130, 44, 130, 44, 158, 0); ctx.bezierCurveTo(130, 74 + 20 * pitch, -130, 74 + 20 * pitch, -158, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#020204'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = col(key, 0.45); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-90 + lx * 40, 40 + 8 * pitch); ctx.quadraticCurveTo(lx * 40, 54 + 10 * pitch, 80 + lx * 40, 40 + 8 * pitch); ctx.stroke();
    ctx.strokeStyle = col(key, 0.18); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-110 + lx * 30, 30); ctx.quadraticCurveTo(lx * 30, 44, 100 + lx * 30, 30); ctx.stroke(); ctx.restore();
}
function gsLTCapOnHead(ctx, P, e, Lt, t, fx) {
    ctx.save(); ctx.translate(fx(-4), -124); ctx.rotate(-0.03 + (e.capTilt || 0));
    // the cap's shadow over the brow and the eyes (soft, from the peak)
    ctx.save(); ctx.globalAlpha = 0.5; ctx.filter = 'blur(14px)'; ctx.fillStyle = col(P.skin.dark, 0.8); ctx.beginPath(); ctx.ellipse(0, 70, 150, 54, 0, 0, Math.PI); ctx.fill(); ctx.restore();
    gsLTCap(ctx, Lt, { pitch: e.pitch || 0 });
    ctx.restore();
}
// a trilby (felt, pinched front crown, a grosgrain band, the brim snapped down at the front)
function gsTrilbyOnHead(ctx, P, e, Lt, t, fx) {
    const c = P.hatCol || '#4a3e34', lx = Lt.x ?? 0.5;
    ctx.save(); ctx.translate(fx(-6), -176); ctx.rotate(-0.04);
    ctx.fillStyle = 'rgba(0,0,0,0.32)'; ellipse(ctx, 0, 30, 160, 28); ctx.fill();
    ctx.fillStyle = lg(ctx, -170, 0, 170, 0, [[0, shade(c, 0.55)], [0.5 + lx * 0.3, tint(c, 0.12)], [1, shade(c, 0.6)]]);
    ctx.beginPath(); ctx.moveTo(-150, -6); ctx.bezierCurveTo(-160, -120, -96, -158, -40, -150); ctx.quadraticCurveTo(0, -126, 40, -150); ctx.bezierCurveTo(96, -158, 160, -120, 150, -6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = gsCol(shade(c, 0.6), 0.6); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -130); ctx.quadraticCurveTo(-6, -80, 0, -40); ctx.stroke();   // the centre dent
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 40, -140); ctx.quadraticCurveTo(sd * 30, -110, sd * 44, -86); ctx.stroke(); }   // the front pinch
    ctx.fillStyle = shade(c, 0.5); ctx.beginPath(); ctx.moveTo(-152, -40); ctx.quadraticCurveTo(0, -54, 152, -40); ctx.lineTo(150, -8); ctx.quadraticCurveTo(0, -20, -150, -8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lg(ctx, -220, 0, 220, 0, [[0, shade(c, 0.6)], [0.5, c], [1, shade(c, 0.65)]]);
    ctx.beginPath(); ctx.moveTo(-222, -14); ctx.quadraticCurveTo(-200, 10, 0, 22); ctx.quadraticCurveTo(200, 10, 222, -14); ctx.quadraticCurveTo(180, -2, 0, -6); ctx.quadraticCurveTo(-180, -2, -222, -14); ctx.closePath(); ctx.fill();
    ctx.restore();
}
// a headscarf (a printed square tied under the chin) and a small felt hat for women
function gsHeadscarfOnHead(ctx, P, e, Lt, t, fx) {
    const c = P.hatCol || '#8a3a3a', lx = Lt.x ?? 0.5;
    ctx.save(); ctx.translate(fx(-4), 0);
    const pts = [[-178, 60], [-196, -80], [-160, -230], [-40, -300], [80, -296], [176, -226], [200, -80], [180, 60], [150, 40], [158, -80], [126, -168], [40, -186], [-40, -186], [-120, -168], [-160, -80], [-150, 40]];
    smoothPath(ctx, pts, true, 0.85); ctx.fillStyle = lg(ctx, -200, 0, 200, 0, [[0, shade(c, 0.5)], [0.5 + lx * 0.3, tint(c, 0.1)], [1, shade(c, 0.55)]]); ctx.fill();
    ctx.save(); smoothPath(ctx, pts, true, 0.85); ctx.clip(); const r = rngFrom(P.seed || 9); ctx.fillStyle = gsCol(tint(c, 0.6), 0.6); for (let k = 0; k < 40; k++) { ellipse(ctx, -190 + r() * 380, -290 + r() * 340, 6, 6); ctx.fill(); }
    ctx.strokeStyle = gsCol(shade(c, 0.6), 0.5); ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-150 + k * 70, -250); ctx.quadraticCurveTo(-120 + k * 60, -120, -160 + k * 80, 40); ctx.stroke(); } ctx.restore();
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-40, 230); ctx.lineTo(10, 210); ctx.lineTo(60, 260); ctx.lineTo(16, 250); ctx.closePath(); ctx.fill();
    ctx.restore();
}
function gsLadyHatOnHead(ctx, P, e, Lt, t, fx) {
    const c = P.hatCol || '#2a3a4a', lx = Lt.x ?? 0.5;
    ctx.save(); ctx.translate(fx(-6) + 30, -222); ctx.rotate(0.12);
    ctx.fillStyle = lg(ctx, -150, 0, 150, 0, [[0, shade(c, 0.5)], [0.5 + lx * 0.3, tint(c, 0.12)], [1, shade(c, 0.55)]]);
    ctx.beginPath(); ctx.ellipse(0, 0, 160, 34, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-90, -6); ctx.bezierCurveTo(-96, -90, 96, -90, 90, -6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.trim || '#c8b080'; ctx.beginPath(); ctx.ellipse(70, -30, 26, 12, -0.4, 0, TAU); ctx.fill();
    ctx.restore();
}
ttHair = function (ctx, P, e, Lt, t, fx) {
    if (P.hair === 'short50') gsHairShort(ctx, P, e, Lt, t, fx);
    else if (P.hair === 'set50') gsHairSet(ctx, P, e, Lt, t, fx);
    else _gsHair0(ctx, P, e, Lt, t, fx);
    if (P.hair === 'short50' || P.hair === 'set50') { if (P.bowler) mhBowlerOnHead(ctx, P, e, Lt, t, fx); }
    if (P.ltCap) gsLTCapOnHead(ctx, P, e, Lt, t, fx);
    if (P.trilby) gsTrilbyOnHead(ctx, P, e, Lt, t, fx);
    if (P.headscarf) gsHeadscarfOnHead(ctx, P, e, Lt, t, fx);
    if (P.ladyHat) gsLadyHatOnHead(ctx, P, e, Lt, t, fx);
};
ttHairBack = function (ctx, P, e, Lt, t, fx) {
    if (P.hair === 'set50') return gsHairSetBack(ctx, P, e, Lt, t, fx);
    if (P.hair === 'short50') return;
    return _gsHairBack0(ctx, P, e, Lt, t, fx);
};
ttBeard = function (ctx, P, e, fx, chinY, jw) {
    if (P.clipped) { const P2 = Object.assign({}, P, { moustache: 0 }); _gsBeard0(ctx, P2, e, fx, chinY, jw); return gsClipped(ctx, P, e, fx); }
    return _gsBeard0(ctx, P, e, fx, chinY, jw);
};
// ---------------------------------------------------------------- busts: the conductor's uniform, the cardigan
ttBust = function (ctx, P, e, Lt, t, o) {
    if (P.outfit !== 'conductor' && P.outfit !== 'cardigan' && P.outfit !== 'overcoat') return _gsBust0(ctx, P, e, Lt, t, o);
    const S = P.skin, nk = 64 * P.neck, sh = -e.shoulders * 34, br = e.breath * 16, lx = Lt.x ?? 0.5, yaw = clamp(e.yaw || 0, -0.5, 0.5), sx = yaw * 40;
    const shW = (P.female ? 318 : 336) * (1 - 0.1 * Math.abs(yaw)), top = 300 + sh - br;
    // the neck: a real column (sternocleidomastoid shadows, the throat), wider at the base
    ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, shade(S.base, 0.35)], [0.5 + lx * 0.2, S.base], [1, shade(S.base, 0.4)]]);
    ctx.beginPath(); ctx.moveTo(-nk, 110); ctx.quadraticCurveTo(-nk - 4, 220, -nk - 20 + sx * 0.3, 300 + sh); ctx.lineTo(nk + 20 + sx * 0.3, 300 + sh); ctx.quadraticCurveTo(nk + 4, 220, nk, 110); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rg(ctx, 0, 190, 4, 110, [[0, col(S.dark, 0.55)], [1, col(S.dark, 0)]]); ellipse(ctx, 0, 196 + 40 * e.jaw, 96, 62); ctx.fill();
    for (const sd of [-1, 1]) { ctx.strokeStyle = col(S.dark, 0.18 + 0.25 * (e.neck || 0)); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(sd * (nk - 6), 150); ctx.quadraticCurveTo(sd * 30, 240, sd * 10 + sx * 0.3, 296 + sh); ctx.stroke(); }
    if (!P.female) { ctx.fillStyle = rg(ctx, 4, 236, 2, 20, [[0, col(S.light, 0.25)], [1, col(S.light, 0)]]); ellipse(ctx, 4, 238, 14, 20); ctx.fill(); }
    const shoulders = (wid, drop = 0) => { ctx.beginPath(); ctx.moveTo(-nk - 10 + sx, 262 + sh * 0.6); ctx.quadraticCurveTo(-nk - 80 + sx, top + 12 + drop, -wid + 40 + sx, top + 36 + drop); ctx.quadraticCurveTo(-wid - 6 + sx, top + 60 + drop, -wid - 14 + sx, top + 220); ctx.lineTo(-wid - 18 + sx, 2600); ctx.lineTo(wid + 18 + sx, 2600); ctx.lineTo(wid + 14 + sx, top + 220); ctx.quadraticCurveTo(wid + 6 + sx, top + 60 + drop, wid - 40 + sx, top + 36 + drop); ctx.quadraticCurveTo(nk + 80 + sx, top + 12 + drop, nk + 10 + sx, 262 + sh * 0.6); ctx.closePath(); };
    const cloth = (c, wid, drop) => { ctx.fillStyle = lg(ctx, -wid + sx, 0, wid + sx, 0, [[0, shade(c, 0.5)], [0.5 + lx * 0.25, c], [1, shade(c, 0.55)]]); shoulders(wid, drop); ctx.fill(); ctx.strokeStyle = col('#0a0810', 0.7); ctx.lineWidth = 3; ctx.stroke(); };
    const rim = (wid) => { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = col(Lt.rim || '#ffd8a0', 0.4 * (Lt.rimK ?? 0.6)); ctx.lineWidth = 7; ctx.beginPath(); const rsd = lx > 0 ? -1 : 1; ctx.moveTo(rsd * (nk + 10) + sx, 262 + sh * 0.6); ctx.quadraticCurveTo(rsd * (nk + 80) + sx, top + 12, rsd * (wid - 40) + sx, top + 36); ctx.quadraticCurveTo(rsd * (wid + 6) + sx, top + 60, rsd * (wid + 14) + sx, top + 220); ctx.stroke(); ctx.restore(); };
    const folds = (c, n, seed, a, wid) => { const r = rngFrom(seed); ctx.strokeStyle = gsCol(shade(c, 0.6), a); ctx.lineCap = 'round'; for (let k = 0; k < n; k++) { const sd = k % 2 ? 1 : -1, x0 = sd * (80 + r() * wid * 0.6) + sx; ctx.lineWidth = 2 + r() * 3; ctx.beginPath(); ctx.moveTo(x0, top + 70 + r() * 60); ctx.quadraticCurveTo(x0 + sd * 24, top + 240, x0 + sd * (10 + r() * 40), top + 460); ctx.stroke(); } };
    if (P.outfit === 'conductor' || P.outfit === 'overcoat') {
        const jk = P.outfit === 'overcoat' ? (P.coatCol || '#3a3430') : (P.jacket || GS_NAVY), shirt = '#eef0ee', tie = P.tie || '#141a2a';
        // the shirt and tie in the V of the jacket
        ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, shade(shirt, 0.2)], [0.5, shirt], [1, shade(shirt, 0.25)]]); ctx.beginPath(); ctx.moveTo(-nk - 16 + sx * 0.4, top - 40); ctx.lineTo(nk + 16 + sx * 0.4, top - 40); ctx.lineTo(sx + 70, top + 360); ctx.lineTo(sx - 70, top + 360); ctx.closePath(); ctx.fill();
        // the collar points (crisp, white, a soft shadow under each)
        for (const sd of [-1, 1]) { ctx.fillStyle = 'rgba(40,40,60,0.25)'; ctx.beginPath(); ctx.moveTo(sd * (nk + 2) + sx * 0.4, top - 30); ctx.lineTo(sd * 18 + sx * 0.5, top + 70); ctx.lineTo(sd * 40 + sx * 0.5, top + 80); ctx.closePath(); ctx.fill();
            ctx.fillStyle = sd * lx > 0 ? '#ffffff' : '#d8dce0'; ctx.beginPath(); ctx.moveTo(sd * (nk - 4) + sx * 0.4, top - 52); ctx.quadraticCurveTo(sd * (nk + 14) + sx * 0.4, top - 20, sd * (nk - 2) + sx * 0.4, top + 10); ctx.lineTo(sd * 10 + sx * 0.5, top + 64); ctx.lineTo(sd * 4 + sx * 0.45, top - 18); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col('#6a6e7a', 0.6); ctx.lineWidth = 1.6; ctx.stroke(); }
        // the tie: a neat four-in-hand knot and the blade down the shirt front, a faint diagonal weave
        ctx.save(); ctx.translate(sx * 0.45, top - 10);
        ctx.fillStyle = lg(ctx, -20, 0, 20, 0, [[0, shade(tie, 0.4)], [0.5, tint(tie, 0.15)], [1, shade(tie, 0.4)]]); ctx.beginPath(); ctx.moveTo(-22, -16); ctx.lineTo(22, -16); ctx.lineTo(14, 26); ctx.lineTo(-14, 26); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-14, 24); ctx.lineTo(14, 24); ctx.lineTo(34, 300); ctx.lineTo(0, 340); ctx.lineTo(-34, 300); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(120,140,190,0.18)'; ctx.lineWidth = 2; for (let k = 0; k < 16; k++) { ctx.beginPath(); ctx.moveTo(-34, 40 + k * 18); ctx.lineTo(34, 20 + k * 18); ctx.stroke(); } ctx.restore();
        // the jacket: shoulders, then the two fronts with notched lapels (the left front over the right), the seams
        cloth(jk, shW + 10, 0); folds(jk, 8, 4, 0.35, shW);
        for (const sd of [-1, 1]) {
            const L = () => { ctx.beginPath(); ctx.moveTo(sd * (nk + 22) + sx * 0.5, top - 26); ctx.quadraticCurveTo(sd * (nk + 48) + sx, top + 20, sd * (nk + 70) + sx, top + 70); ctx.lineTo(sd * (nk + 34) + sx, top + 92); ctx.lineTo(sd * (nk + 60) + sx, top + 118);
                ctx.quadraticCurveTo(sd * 70 + sx, top + 300, sd * 46 + sx, top + 420); ctx.lineTo(sd * 20 + sx, top + 420); ctx.quadraticCurveTo(sd * 40 + sx, top + 250, sd * 12 + sx * 0.6, top + 40); ctx.closePath(); };
            L(); ctx.fillStyle = lg(ctx, sd * 20 + sx, 0, sd * (nk + 90) + sx, 0, [[0, sd * lx > 0 ? tint(jk, 0.16) : shade(jk, 0.1)], [1, shade(jk, 0.45)]]); ctx.fill();
            ctx.strokeStyle = col('#05060a', 0.75); ctx.lineWidth = 2.6; ctx.stroke();
            ctx.strokeStyle = gsCol(tint(jk, 0.35), 0.4); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sd * (nk + 30) + sx * 0.5, top - 14); ctx.quadraticCurveTo(sd * (nk + 54) + sx, top + 24, sd * (nk + 64) + sx, top + 64); ctx.stroke();   // the lapel's rolled edge catches the light
            ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.moveTo(sd * 46 + sx, top + 420); ctx.quadraticCurveTo(sd * 76 + sx, top + 300, sd * (nk + 66) + sx, top + 122); ctx.lineTo(sd * (nk + 80) + sx, top + 130); ctx.quadraticCurveTo(sd * 90 + sx, top + 320, sd * 60 + sx, top + 430); ctx.closePath(); ctx.fill();   // the shadow under the lapel
        }
        // the front edge where the two fronts meet, the white-metal buttons, a breast pocket with a flap
        ctx.strokeStyle = col('#05060a', 0.75); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx + 30, top + 420); ctx.lineTo(sx + 26, 2600); ctx.stroke();
        for (let k = 0; k < 4; k++) { const by = top + 450 + k * 120, bx = sx + 6; ctx.fillStyle = '#2a2e36'; ellipse(ctx, bx, by, 16, 16); ctx.fill(); ctx.fillStyle = lg(ctx, bx - 14, by - 14, bx + 14, by + 14, [[0, '#f0f2f6'], [0.5, '#9a9ea8'], [1, '#4a4e58']]); ellipse(ctx, bx, by, 13, 13); ctx.fill(); ctx.strokeStyle = 'rgba(40,44,52,0.6)'; ctx.lineWidth = 1.5; ellipse(ctx, bx, by, 7, 7); ctx.stroke(); }
        for (const sd of [-1, 1]) { const px = sd * (shW * 0.55) + sx, py = top + 300; ctx.fillStyle = shade(jk, 0.15); ctx.beginPath(); ctx.moveTo(px - 70, py); ctx.lineTo(px + 70, py - sd * 4); ctx.lineTo(px + 66, py + 40); ctx.quadraticCurveTo(px, py + 50, px - 66, py + 40); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col('#05060a', 0.6); ctx.lineWidth = 2; ctx.stroke();
            ctx.fillStyle = '#9a9ea8'; ellipse(ctx, px, py + 30, 8, 8); ctx.fill(); }
        if (P.outfit === 'conductor' && !P.offDuty) {
            // the straps: the cash bag strap (brown leather, from his left shoulder across to the right hip) and the
            // ticket-punch strap (narrower, black) the other way; stitched edges, a buckle
            const strap = (x0, y0, x1, y1, w, c, buckle) => { const a = Math.atan2(y1 - y0, x1 - x0), n = [-Math.sin(a) * w / 2, Math.cos(a) * w / 2];
                ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.moveTo(x0 - n[0] + 6, y0 - n[1] + 8); ctx.lineTo(x1 - n[0] + 6, y1 - n[1] + 8); ctx.lineTo(x1 + n[0] + 6, y1 + n[1] + 8); ctx.lineTo(x0 + n[0] + 6, y0 + n[1] + 8); ctx.closePath(); ctx.fill();
                ctx.fillStyle = lg(ctx, x0 - n[0], y0 - n[1], x0 + n[0], y0 + n[1], [[0, tint(c, 0.2)], [0.5, c], [1, shade(c, 0.4)]]); ctx.beginPath(); ctx.moveTo(x0 - n[0], y0 - n[1]); ctx.lineTo(x1 - n[0], y1 - n[1]); ctx.lineTo(x1 + n[0], y1 + n[1]); ctx.lineTo(x0 + n[0], y0 + n[1]); ctx.closePath(); ctx.fill();
                ctx.strokeStyle = gsCol(shade(c, 0.6), 0.9); ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = gsCol(tint(c, 0.5), 0.45); ctx.setLineDash([6, 6]); ctx.lineWidth = 1.5;
                for (const k of [-0.65, 0.65]) { ctx.beginPath(); ctx.moveTo(x0 + n[0] * k, y0 + n[1] * k); ctx.lineTo(x1 + n[0] * k, y1 + n[1] * k); ctx.stroke(); } ctx.setLineDash([]);
                if (buckle) { const bx = lerp(x0, x1, buckle), by = lerp(y0, y1, buckle); ctx.save(); ctx.translate(bx, by); ctx.rotate(a); ctx.strokeStyle = '#b8bcc4'; ctx.lineWidth = 5; ctx.strokeRect(-16, -w * 0.62, 32, w * 1.24); ctx.strokeStyle = '#5a5e68'; ctx.lineWidth = 2; ctx.strokeRect(-16, -w * 0.62, 32, w * 1.24); ctx.restore(); } };
            strap(-shW * 0.42 + sx, top + 10, shW * 0.95 + sx, top + 980, 30, '#141418', 0);
            strap(shW * 0.38 + sx, top + 6, -shW * 0.98 + sx, top + 1000, 44, GS_LEATHER, 0.32);
            // the PSV conductor's badge: an oval enamel badge on the left breast (red ring, the licence number)
            ctx.save(); ctx.translate(-shW * 0.52 + sx, top + 210); ctx.rotate(-0.06);
            ctx.fillStyle = '#3a3e46'; ellipse(ctx, 0, 0, 40, 30); ctx.fill(); ctx.fillStyle = lg(ctx, -36, -26, 36, 26, [[0, '#f4f6f8'], [0.5, '#b0b4bc'], [1, '#60646e']]); ellipse(ctx, 0, 0, 37, 27); ctx.fill();
            ctx.fillStyle = '#a81e1e'; ellipse(ctx, 0, 0, 30, 21); ctx.fill(); ctx.fillStyle = '#f2ece0'; ellipse(ctx, 0, 0, 22, 14); ctx.fill();
            ctx.fillStyle = '#1a1a22'; ctx.font = '700 15px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('N 4127', 0, 1);
            ctx.fillStyle = 'rgba(255,255,255,0.8)'; ellipse(ctx, -14, -12, 7, 3, -0.3); ctx.fill(); ctx.restore();
        }
        if (P.outfit === 'overcoat' && P.scarf) { ctx.fillStyle = lg(ctx, -nk - 30, 0, nk + 30, 0, [[0, shade(P.scarf, 0.4)], [0.5, P.scarf], [1, shade(P.scarf, 0.45)]]); ctx.beginPath(); ctx.ellipse(sx * 0.4, top - 10, nk + 40, 44, 0, 0, TAU); ctx.fill(); }
        // fabric: serge twill and a light lint
        { const r = rngFrom(P.seed || 5); ctx.save(); shoulders(shW + 10, 0); ctx.clip(); ctx.strokeStyle = gsCol(tint(jk, 0.2), 0.07); ctx.lineWidth = 1; for (let k = 0; k < 400; k++) { const x0 = sx + (r() - 0.5) * shW * 2.2, y0 = top + r() * 1400; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + 4, y0 + 8); ctx.stroke(); } ctx.restore(); }
        rim(shW + 10);
    } else {   // Margaret's cardigan over the print blouse
        const kn = P.knit || '#5c7a74', bl = P.blouse || '#efe6d6', pr = P.print || '#b85a58';
        // the blouse, the round collar, a thin chain
        ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, shade(bl, 0.2)], [0.5, bl], [1, shade(bl, 0.25)]]); ctx.beginPath(); ctx.moveTo(-nk - 30 + sx * 0.4, top - 20); ctx.lineTo(nk + 30 + sx * 0.4, top - 20); ctx.lineTo(sx + 120, 2600); ctx.lineTo(sx - 120, 2600); ctx.closePath(); ctx.fill();
        { const r = rngFrom(P.seed || 3); ctx.save(); ctx.beginPath(); ctx.moveTo(-nk - 30 + sx * 0.4, top - 20); ctx.lineTo(nk + 30 + sx * 0.4, top - 20); ctx.lineTo(sx + 120, 2600); ctx.lineTo(sx - 120, 2600); ctx.closePath(); ctx.clip();
          for (let k = 0; k < 120; k++) { const px = sx + (r() - 0.5) * 300, py = top - 20 + r() * 900; ctx.fillStyle = col(pr, 0.7); for (let q = 0; q < 5; q++) { ellipse(ctx, px + Math.cos(q * 1.26) * 6, py + Math.sin(q * 1.26) * 6, 4, 4); ctx.fill(); } ctx.fillStyle = '#e8c860'; ellipse(ctx, px, py, 2.5, 2.5); ctx.fill(); } ctx.restore(); }
        for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, 0, top - 30, 0, top + 60, [[0, '#fbf8f2'], [1, '#d8d2c6']]); ctx.beginPath(); ctx.moveTo(sx * 0.45, top + 6); ctx.quadraticCurveTo(sd * 50 + sx * 0.45, top - 36, sd * (nk + 34) + sx * 0.45, top - 22); ctx.quadraticCurveTo(sd * (nk + 48) + sx * 0.45, top + 40, sd * 46 + sx * 0.45, top + 56); ctx.quadraticCurveTo(sd * 14 + sx * 0.45, top + 50, sx * 0.45, top + 30); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col('#8a8070', 0.5); ctx.lineWidth = 1.6; ctx.stroke(); }
        ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-nk + 4 + sx * 0.3, 230); ctx.quadraticCurveTo(sx * 0.4, 296 + sh, nk - 4 + sx * 0.3, 230); ctx.stroke(); ctx.fillStyle = '#e0c070'; ellipse(ctx, sx * 0.4, 298 + sh, 6, 7); ctx.fill();
        // the cardigan: soft shoulders, ribbed button band on each front, the knit texture (rows of little Vs)
        const cg = () => { ctx.beginPath(); ctx.moveTo(-nk - 12 + sx, 262 + sh * 0.6); ctx.quadraticCurveTo(-nk - 80 + sx, top + 14, -shW + 40 + sx, top + 40); ctx.quadraticCurveTo(-shW - 6 + sx, top + 66, -shW - 14 + sx, top + 220); ctx.lineTo(-shW - 18 + sx, 2600); ctx.lineTo(-60 + sx, 2600); ctx.quadraticCurveTo(-70 + sx, top + 260, -nk - 20 + sx * 0.5, top - 10); ctx.closePath();
            ctx.moveTo(nk + 12 + sx, 262 + sh * 0.6); ctx.quadraticCurveTo(nk + 80 + sx, top + 14, shW - 40 + sx, top + 40); ctx.quadraticCurveTo(shW + 6 + sx, top + 66, shW + 14 + sx, top + 220); ctx.lineTo(shW + 18 + sx, 2600); ctx.lineTo(60 + sx, 2600); ctx.quadraticCurveTo(70 + sx, top + 260, nk + 20 + sx * 0.5, top - 10); ctx.closePath(); };
        cg(); ctx.fillStyle = lg(ctx, -shW + sx, 0, shW + sx, 0, [[0, shade(kn, 0.5)], [0.5 + lx * 0.25, kn], [1, shade(kn, 0.55)]]); ctx.fill(); ctx.strokeStyle = col('#0a0810', 0.6); ctx.lineWidth = 2.6; ctx.stroke();
        ctx.save(); cg(); ctx.clip(); ctx.strokeStyle = gsCol(shade(kn, 0.45), 0.35); ctx.lineWidth = 1.6;
        for (let yy = top - 20; yy < top + 1400; yy += 13) for (let xx = -shW - 20; xx < shW + 20; xx += 14) { ctx.beginPath(); ctx.moveTo(xx + sx - 5, yy - 4); ctx.lineTo(xx + sx, yy + 4); ctx.lineTo(xx + sx + 5, yy - 4); ctx.stroke(); }
        ctx.fillStyle = rg(ctx, sx + lx * 120, top + 160, 10, 420, [[0, gsCol(tint(kn, 0.3), 0.25)], [1, col(kn, 0)]]); ctx.fillRect(-600, top - 100, 1200, 1600); ctx.restore();
        for (const sd of [-1, 1]) { ctx.strokeStyle = shade(kn, 0.15); ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(sd * (nk + 14) + sx * 0.5, top - 6); ctx.quadraticCurveTo(sd * 72 + sx, top + 250, sd * 66 + sx, 2600); ctx.stroke();
            ctx.strokeStyle = gsCol(shade(kn, 0.5), 0.5); ctx.lineWidth = 1.5; for (let k = 0; k < 60; k++) { const u = k / 60, y_ = lerp(top, top + 1500, u), x_ = sd * lerp(nk + 14, 66, Math.min(1, u * 3)) + sx; ctx.beginPath(); ctx.moveTo(x_ - 13, y_); ctx.lineTo(x_ + 13, y_); ctx.stroke(); } }
        for (let k = 0; k < 4; k++) { const by = top + 200 + k * 110; ctx.fillStyle = '#e8dcc0'; ellipse(ctx, sx - 66, by, 11, 11); ctx.fill(); ctx.fillStyle = '#9a8a6a'; ellipse(ctx, sx - 69, by - 2, 2, 2); ctx.fill(); ellipse(ctx, sx - 63, by + 2, 2, 2); ctx.fill(); }
        rim(shW + 10);
    }
};
// ---------------------------------------------------------------- Rosie: the house child rig (mh_child.js) with her own hair and clothes
// The child rig reads its identity from MH_KID; setting MH_KID.gs switches its hair and bust to Rosie's.
function gsRosieOn() { Object.assign(MH_KID, { gs: true, skin: GS_SKIN.rosie, hair: GS_ROSIE_HAIR, iris: '#56708a', dress: '#c8962e', pinafore: '#c8962e', collar: '#f8f4ec', red: '#3a64b8' }); }
const _gsKidBack0 = mhKidHairBack, _gsKidFront0 = mhKidHairFront, _gsKidPlaits0 = mhKidPlaits, _gsKidBust0 = mhKidBust;
mhKidHairBack = function (ctx, e, Lt, t, fx, f, ay) {
    if (!MH_KID.gs) return _gsKidBack0(ctx, e, Lt, t, fx, f, ay);
    const hc = MH_KID.hair, lx = Lt.x ?? 0.5, sw = (e.hairLag || 0) * 14;
    // the bob: a rounded mass to just below the jaw, the ends turned under
    const pts = [[0, -270], [140, -248], [196, -150], [206, -20], [196, 110], [170, 176 + sw * 0.2], [110, 190], [-110, 190], [-170, 176 + sw * 0.2], [-196, 110], [-206, -20], [-196, -150], [-140, -248]];
    smoothPath(ctx, pts.map(([x, y]) => [x + fx(-8), y]), true, 0.9); ctx.fillStyle = rg(ctx, lx * 60, -40, 20, 260, [[0, shade(hc, 0.15)], [1, shade(hc, 0.55)]]); ctx.fill();
};
mhKidHairFront = function (ctx, e, Lt, t, fx, f, ay) {
    if (!MH_KID.gs) return _gsKidFront0(ctx, e, Lt, t, fx, f, ay);
    const hc = MH_KID.hair, lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0', sw = (e.hairLag || 0) * 10;
    // a side parting on her left; the long side swept across the forehead and held back above the right ear with the
    // bow; the sides fall straight to the jaw and turn under, framing the cheeks
    const P_ = -56 + fx(14);
    const cap = [[P_, -276], [130 + fx(4), -252], [190, -160], [200, -40], [196, 90], [178, 150 + sw * 0.2], [150, 160], [154, 60], [150, -40], [140, -110], [100, -146], [40, -150], [-20, -130], [-80, -118], [-130, -100], [-150, -40], [-158, 60], [-154, 160], [-180, 150 + sw * 0.2], [-198, 90], [-202, -40], [-192, -160], [-128 + fx(4), -254]];
    const capP = () => smoothPath(ctx, cap.map(([x, y]) => [x * (x * f > 0 ? 1 - 0.1 * ay : 1) + fx(18) * (1 - Math.abs(y) / 400), y]), true, 0.85);
    capP(); ctx.fillStyle = lg(ctx, -200, -260, 200, 0, [[0, lx < 0 ? tint(hc, 0.14) : shade(hc, 0.32)], [0.5, hc], [1, lx > 0 ? tint(hc, 0.14) : shade(hc, 0.32)]]); ctx.fill();
    ctx.save(); capP(); ctx.clip(); const r = rngFrom(83); ctx.lineCap = 'round';
    for (let k = 0; k < 120; k++) { const sd = r() < 0.3 ? -1 : 1, x0 = P_ + sd * 4, y0 = -268 + r() * 16, ex = sd < 0 ? -150 - r() * 50 : 120 + r() * 80, ey = sd < 0 ? -60 + r() * 220 : -150 + r() * 300;
        ctx.strokeStyle = r() < 0.35 ? gsCol(tint(hc, 0.32), 0.3) : gsCol(shade(hc, 0.45), 0.35); ctx.lineWidth = 1.1 + r() * 1.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + sd * 60, y0 + 10, ex - sd * 10, ey - 120, ex, ey); ctx.stroke(); }
    ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = col(key, 0.2 * (Lt.k ?? 1)); ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(fx(16) + lx * 30, -150, 150, 70, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = gsCol(shade(hc, 0.6), 0.6); ctx.lineWidth = 2.2; capP(); ctx.stroke();
    ctx.strokeStyle = gsCol(shade(hc, 0.65), 0.7); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(P_, -274); ctx.lineTo(P_ + 6, -218); ctx.stroke();
    // the big satin bow above her right temple
    ctx.save(); ctx.translate(132 + fx(4), -168); ctx.rotate(0.35); const rb = MH_KID.red;
    for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, 0, -30, 0, 30, [[0, tint(rb, 0.35)], [0.5, rb], [1, shade(rb, 0.4)]]); ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(sd * 26, -54, sd * 78, -46, sd * 72, -2); ctx.bezierCurveTo(sd * 78, 40, sd * 30, 46, 0, 0); ctx.fill(); ctx.strokeStyle = gsCol(shade(rb, 0.6), 0.7); ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = col('#ffffff', 0.35); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sd * 20, -14); ctx.quadraticCurveTo(sd * 46, -36, sd * 64, -20); ctx.stroke(); }
    ctx.fillStyle = shade(rb, 0.2); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 4, 6); ctx.quadraticCurveTo(sd * 20, 40, sd * 14 + sw, 70); ctx.lineTo(sd * 30 + sw, 64); ctx.quadraticCurveTo(sd * 28, 36, sd * 12, 4); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = rb; ellipse(ctx, 0, 0, 14, 16); ctx.fill(); ctx.restore();
};
mhKidPlaits = function (ctx, e, Lt, t, fx, f, ay, L) { if (!MH_KID.gs) return _gsKidPlaits0(ctx, e, Lt, t, fx, f, ay, L); };
mhKidBust = function (ctx, x, y, s, ex, Lt, t, o = {}) {
    if (!MH_KID.gs) return _gsKidBust0(ctx, x, y, s, ex, Lt, t, o);
    const e = Object.assign({}, MH_KID_E0, ex, { hat: 0 }), S = MH_KID.skin, D = MH_KID.dress, lx = Lt.x ?? 0.5, br = (0.5 + 0.5 * Math.sin(t * 2.6)) * 6 + (e.breath || 0) * 4;
    const yaw = clamp(e.yaw, -0.6, 0.6), sx = yaw * 30;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -52, 0, 52, 0, [[0, shade(S.base, 0.3)], [0.5 + lx * 0.2, S.base], [1, shade(S.base, 0.35)]]); ctx.fillRect(-50 + sx * 0.5, 150, 100, 120);
    ctx.fillStyle = rg(ctx, sx * 0.5, 190, 4, 70, [[0, col(S.dark, 0.4)], [1, col(S.dark, 0)]]); ctx.fillRect(-60, 150, 120, 70);
    const top = 226 - br, shW = 236 * (1 - 0.12 * Math.abs(yaw));
    // the white blouse at the neck, then the cardigan (rib-knit bands, little pearl buttons), the Peter Pan collar over it
    ctx.fillStyle = '#f4f0e8'; ctx.beginPath(); ctx.moveTo(-70 + sx, top - 8); ctx.lineTo(70 + sx, top - 8); ctx.lineTo(60 + sx, 2400); ctx.lineTo(-60 + sx, 2400); ctx.closePath(); ctx.fill();
    const body = () => { ctx.beginPath(); ctx.moveTo(-56 + sx, top - 6); ctx.quadraticCurveTo(-shW * 0.7 + sx, top, -shW + sx, top + 70); ctx.lineTo(-shW - 30 + sx, 2400); ctx.lineTo(-30 + sx, 2400); ctx.quadraticCurveTo(-36 + sx, top + 140, -40 + sx, top + 30); ctx.closePath();
        ctx.moveTo(56 + sx, top - 6); ctx.quadraticCurveTo(shW * 0.7 + sx, top, shW + sx, top + 70); ctx.lineTo(shW + 30 + sx, 2400); ctx.lineTo(30 + sx, 2400); ctx.quadraticCurveTo(36 + sx, top + 140, 40 + sx, top + 30); ctx.closePath(); };
    body(); ctx.fillStyle = lg(ctx, -shW, 0, shW, 0, [[0, shade(D, 0.45)], [0.5 + lx * 0.25, tint(D, 0.08)], [1, shade(D, 0.5)]]); ctx.fill(); ctx.strokeStyle = gsCol(shade(D, 0.7), 0.6); ctx.lineWidth = 2.5; ctx.stroke();
    ctx.save(); body(); ctx.clip(); ctx.strokeStyle = gsCol(shade(D, 0.45), 0.35); ctx.lineWidth = 1.5; for (let yy = top - 20; yy < top + 900; yy += 11) for (let xx = -shW - 30; xx < shW + 30; xx += 12) { ctx.beginPath(); ctx.moveTo(xx + sx - 4, yy - 3); ctx.lineTo(xx + sx, yy + 3); ctx.lineTo(xx + sx + 4, yy - 3); ctx.stroke(); } ctx.restore();
    for (const sd of [-1, 1]) { ctx.strokeStyle = shade(D, 0.12); ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(sd * 48 + sx, top + 10); ctx.quadraticCurveTo(sd * 38 + sx, top + 140, sd * 40 + sx, 2400); ctx.stroke(); }
    for (let k = 0; k < 4; k++) { const by = top + 120 + k * 80; ctx.fillStyle = '#f6efe2'; ellipse(ctx, sx - 40, by, 8, 8); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ellipse(ctx, sx - 42, by - 2, 3, 2); ctx.fill(); }
    const C = MH_KID.collar;
    for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, 0, top - 10, 0, top + 70, [[0, C], [1, shade(C, 0.12)]]); ctx.beginPath(); ctx.moveTo(sx, top - 4); ctx.quadraticCurveTo(sd * 60 + sx, top - 12, sd * 112 + sx, top + 6); ctx.quadraticCurveTo(sd * 122 + sx, top + 58, sd * 60 + sx, top + 66); ctx.quadraticCurveTo(sd * 18 + sx, top + 60, sx, top + 28); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col('#8a7a60', 0.5); ctx.lineWidth = 2; ctx.stroke(); }
    { const rs = lx >= 0 ? -1 : 1; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = col(Lt.rim || '#ffe0b0', 0.25 * (Lt.rimK ?? 0.7)); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(rs * 60 + sx, top); ctx.quadraticCurveTo(rs * shW * 0.7 + sx, top + 4, rs * (shW + 40) + sx, top + 80); ctx.stroke(); ctx.restore(); }
    ctx.restore();
    if (o.head !== false) mhKidHead(ctx, x + yaw * 10 * s, y, s, e, Lt, t, o);
};
// ---------------------------------------------------------------- 1952 Londoners (seeded), for the street
const GS_COAT = ['#3a3430', '#2a2c34', '#4a4038', '#26282a', '#5a4a3a', '#3a3e44', '#4a3a34', '#6a5a48', '#2e3438'];
const GS_LADY = ['#5a2e34', '#2e4a4a', '#6a4a2a', '#3a4a6a', '#7a3a3a', '#4a5a4a', '#5a4a6a', '#8a6a48'];
function gsLondoner(seed, o = {}) {
    const r = rngFrom(seed * 7121 + 3), f = o.sex ? o.sex === 'f' : r() < 0.42, age = r() * 0.8;
    const skins = [GS_SKIN.harry, GS_SKIN.meg, TT_SKIN.anna, TT_SKIN.doc, TT_SKIN.lena, TT_SKIN.old, MH_SKIN.woman, MH_SKIN.hatter];
    const hairC = age > 0.62 ? '#a8a096' : ['#2a1a12', '#4a2a18', '#6a4a2a', '#1a120c', '#8a5a2a', '#3a2a1e'][Math.floor(r() * 6)];
    const P = { name: 'ldn' + seed, skin: age > 0.62 ? TT_SKIN.old : skins[Math.floor(r() * skins.length)], hairCol: hairC, female: f,
        w: 0.9 + r() * 0.16, jawW: f ? 0.84 + r() * 0.08 : 0.96 + r() * 0.14, chin: 0.92 + r() * 0.2, eyeS: 0.94 + r() * 0.16, noseW: 0.88 + r() * 0.28, noseLong: r() * 0.6,
        lipT: 0.85 + r() * 0.25, age, neck: f ? 0.88 : 1.0 + r() * 0.1, iris: ['#5a3a22', '#4a5a6a', '#5a6a48', '#3a2a1a'][Math.floor(r() * 4)], seed: seed * 3 + 1, gsSoftNose: true };
    if (f) { const dc = GS_LADY[Math.floor(r() * GS_LADY.length)], hs = r();
        Object.assign(P, { hair: 'set50', headscarf: hs < 0.45, ladyHat: hs >= 0.45 && hs < 0.8, hatCol: hs < 0.45 ? ['#8a3a3a', '#3a5a7a', '#a8884a', '#5a7a5a'][Math.floor(r() * 4)] : shade(dc, 0.3), trim: ['#c8b080', '#a84a4a', '#e8e0d0'][Math.floor(r() * 3)],
            outfit: 'coat', gsCoat: true, legW: 0.78, colors: { coat: dc, vest: dc, shirt: '#e8e0d4', trousers: ['#a88a78', '#9a7c6a', '#b49686'][Math.floor(r() * 3)], shoes: '#1a100c', scarfCol: ['#c8b8a0', '#d8c8a8', '#b84a3a', '#e8dccb'][Math.floor(r() * 4)] }, lady: true, bag: r() < 0.5 }); }
    else { const cc = GS_COAT[Math.floor(r() * GS_COAT.length)], h = r();
        Object.assign(P, { hair: 'short50', trilby: h < 0.45, bowler: h >= 0.45 && h < 0.62, flatCap: h >= 0.62 && h < 0.85, hatCol: ['#4a3e34', '#2a2620', '#3a3a3e', '#5a4a3a', '#1e1a18'][Math.floor(r() * 5)],
            moustache: r() < 0.35 ? 0.5 + r() * 0.4 : 0, stubble: r() * 0.3, outfit: 'coat', gsCoat: true, legW: 0.95, belt: r() < 0.2, scarf: r() < 0.3 ? ['#7a2a24', '#2a3a5a', '#8a7a5a', '#4a4a4a'][Math.floor(r() * 4)] : 0, colors: { tie: ['#5a1e1e', '#1e2a4a', '#3a3a2a', '#4a2a3a'][Math.floor(r() * 4)], coat: cc, vest: cc, shirt: '#e8e2d4', trousers: r() < 0.5 ? shade(cc, 0.15) : '#3a3634', shoes: '#120e0c' } }); }
    return Object.assign(P, o.P || {});
}

// ================================================================ the 1952 overcoat (pedestrians)
// ttFigure's 'coat' outfit is the Tetanus doctor's frock coat: a short front panel and tails. A London pedestrian in
// 1952 wears a knee-to-calf overcoat: wide notched lapels, a double row of buttons, flapped pockets, and two skirt
// panels that part with the stride (the front edge rides the leading knee). Women's coats are fitted at the waist with a
// self belt and flare to mid-calf over lighter stockings. All drawn in the house manner: soft form gradient, inked edge,
// fold lines, a rim on the lit side. Only for P.gsCoat; every other figure takes the original functions.
const _gsCoatTails0 = ttCoatTails, _gsCoatFront0 = ttCoatFront, _gsTorsoClothes0 = ttTorsoClothes, _gsLeg0 = ttLeg;
const _gsLegSlim = eval('(' + ttLeg.toString().replace("const wide = P.outfit === 'child' ? 0.75 : 1.12;", "const wide = P.legW || 1.0;").replace('function ttLeg', 'function') + ')');
ttLeg = function (ctx, L_, S, k, lx, P, O, W_) { return P.gsCoat ? _gsLegSlim(ctx, L_, S, k, lx, P, O, W_) : _gsLeg0(ctx, L_, S, k, lx, P, O, W_); };
function gsCoatSkirt(W_, back) {
    const { hipX, hipY, hw, legs, P, p } = W_, f = P.female;
    const kN = legs.N.knee, kF = legs.F.knee, lead = Math.max(kN[0], kF[0]), trail = Math.min(kN[0], kF[0]);
    const hemY = Math.min(kN[1], kF[1]) + (f ? 105 : 72) + (P.coatLen || 0), wy = hipY - (f ? 120 : 95);
    const fl = f ? 1.25 : 1.0, sway = (p.skirtV || 0) * 10;
    const front = Math.max(hipX + hw * 0.62, lead + 26) + sway, rear = Math.min(hipX - hw * 0.95, trail - 40) * 1 - (fl - 1) * 24 + sway * 0.6;
    if (back) return [[hipX - hw * 0.8, wy], [hipX + hw * 0.45, wy], [front - 20, hemY - 8], [lerp(rear, front, 0.5), hemY + 10], [rear - 6, hemY - 4]];
    return { pts: [[hipX - hw * 0.84, wy - 6], [hipX + hw * 0.5, wy - 4], [hipX + hw * 0.62 + (front - hipX - hw * 0.62) * 0.45, lerp(wy, hemY, 0.55)], [front, hemY - 4], [lerp(rear, front, 0.45), hemY + 12], [rear, hemY]], hemY, wy, front, rear };
}
ttCoatTails = function (ctx, W_) {
    if (!W_.P.gsCoat) return _gsCoatTails0(ctx, W_);
    const { O } = W_, pts = gsCoatSkirt(W_, true);
    smoothPath(ctx, pts, true, 0.18); ctx.fillStyle = shade(O.coat, 0.5); ctx.fill(); smoothPath(ctx, [pts[1], pts[2], pts[3], pts[4], pts[0]], false, 0.18); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; ctx.stroke();
};
ttCoatFront = function (ctx, W_) {
    if (!W_.P.gsCoat) return _gsCoatFront0(ctx, W_);
    const { hipX, hipY, hw, lx, O, P, chX, sw } = W_, f = P.female, c = O.coat, S_ = gsCoatSkirt(W_, false), pts = S_.pts;
    const path = () => smoothPath(ctx, pts, true, 0.18);
    path(); ctx.fillStyle = lg(ctx, S_.rear, 0, S_.front, 0, [[0, shade(c, 0.5)], [0.55 - lx * 0.2, c], [0.85, tint(c, 0.05)], [1, shade(c, 0.35)]]); ctx.fill();
    ctx.save(); path(); ctx.clip();
    // folds: from the waist fanning down towards the hem; a deeper shadow where the panel turns under the near knee
    const r = rngFrom((P.seed || 1) * 5 + 2); ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { const u = 0.2 + k * 0.28 + (r() - 0.5) * 0.08, x0 = lerp(hipX - hw * 0.9, hipX + hw * 0.7, u), x1 = lerp(S_.rear, S_.front, u) + (r() - 0.5) * 20;
        ctx.strokeStyle = gsCol(shade(c, 0.55), 0.3); ctx.lineWidth = 3 + r() * 3; ctx.beginPath(); ctx.moveTo(x0, S_.wy + 30 + r() * 30); ctx.quadraticCurveTo(lerp(x0, x1, 0.5) + 8, lerp(S_.wy, S_.hemY, 0.5), x1, S_.hemY - 6); ctx.stroke();
        ctx.strokeStyle = gsCol(tint(c, 0.25), 0.18); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + 6, S_.wy + 40); ctx.quadraticCurveTo(lerp(x0, x1, 0.5) + 14, lerp(S_.wy, S_.hemY, 0.5), x1 + 6, S_.hemY - 10); ctx.stroke(); }
    ctx.fillStyle = lg(ctx, 0, S_.hemY - 60, 0, S_.hemY + 12, [[0, col(c, 0)], [1, gsCol(shade(c, 0.6), 0.5)]]); ctx.fillRect(S_.rear - 50, S_.hemY - 60, S_.front - S_.rear + 100, 80);
    // the front edge (button stand) and the overlap shadow; flapped pockets; lower buttons
    const fx0 = hipX + hw * 0.5, fy0 = S_.wy - 4;
    ctx.strokeStyle = gsCol(shade(c, 0.75), 0.75); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx0, fy0); ctx.quadraticCurveTo(lerp(fx0, S_.front - 26, 0.5) + 6, lerp(fy0, S_.hemY, 0.5), S_.front - 26, S_.hemY); ctx.stroke();
    ctx.strokeStyle = gsCol(tint(c, 0.3), 0.3); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx0 + 5, fy0); ctx.quadraticCurveTo(lerp(fx0, S_.front - 22, 0.5) + 11, lerp(fy0, S_.hemY, 0.5), S_.front - 21, S_.hemY); ctx.stroke();
    { const px = hipX - hw * 0.1, py = S_.wy + 120; ctx.fillStyle = shade(c, 0.12); ctx.beginPath(); ctx.moveTo(px - 34, py); ctx.lineTo(px + 36, py - 5); ctx.lineTo(px + 37, py + 18); ctx.lineTo(px - 33, py + 23); ctx.closePath(); ctx.fill(); ctx.strokeStyle = gsCol(shade(c, 0.7), 0.8); ctx.lineWidth = 2.5; ctx.stroke();
      ctx.strokeStyle = gsCol(tint(c, 0.3), 0.3); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px - 32, py + 3); ctx.lineTo(px + 34, py - 2); ctx.stroke(); }
    if (!f) for (const dy of [0, 70]) for (const dx of [0, 34]) { const bx = fx0 - 6 - dx + dy * 0.04, by = S_.wy + 18 + dy; ctx.fillStyle = shade(c, 0.6); ellipse(ctx, bx, by, 7, 7); ctx.fill(); ctx.fillStyle = gsCol(tint(c, 0.4), 0.6); ellipse(ctx, bx - 2, by - 2, 2.5, 2.5); ctx.fill(); }
    // rim on the lit side
    ctx.globalCompositeOperation = 'screen'; ctx.lineWidth = 14; ctx.strokeStyle = col('#dfe8f4', 0.08); path(); ctx.stroke();
    ctx.restore();
    // ink the sides and hem only: the skirt continues the coat above the waist, so its top edge has no line
    smoothPath(ctx, [pts[1], pts[2], pts[3], pts[4], pts[5], pts[0]], false, 0.18); ctx.strokeStyle = TT_INK; ctx.lineWidth = 3; ctx.stroke();
    // the waist: a self belt with a covered buckle (women; some men's raincoats)
    if (f || P.belt) { const bw = W_.wY; ctx.fillStyle = shade(c, 0.18); ctx.beginPath(); ctx.moveTo(hipX - hw * 0.98, S_.wy - 14); ctx.lineTo(hipX + hw * 0.8, S_.wy - 16); ctx.lineTo(hipX + hw * 0.8, S_.wy + 12); ctx.lineTo(hipX - hw * 0.98, S_.wy + 14); ctx.closePath(); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = shade(c, 0.05); ctx.fillRect(hipX + hw * 0.32, S_.wy - 20, 30, 36); ctx.strokeRect(hipX + hw * 0.32, S_.wy - 20, 30, 36); }
};
ttTorsoClothes = function (ctx, W_) {
    if (!W_.P.gsCoat) return _gsTorsoClothes0(ctx, W_);
    const { shX, shY, chX, chY, hipX, hipY, sw, hw, lx, O, P } = W_, c = O.coat, f = P.female;
    // the opening: shirt + tie for men (a scarf for some), a blouse bow or a silk square for women
    const nx = shX + 8, ny = shY - 8, vx = chX + sw * (f ? 0.22 : 0.28), vy = chY + (f ? -10 : 30);
    ctx.fillStyle = f ? (O.scarfCol || '#c8b8a0') : O.shirt; ctx.beginPath(); ctx.moveTo(nx - 10, ny); ctx.lineTo(nx + 46, ny - 2); ctx.lineTo(vx, vy); ctx.closePath(); ctx.fill();
    if (!f) { ctx.fillStyle = O.tie || '#4a1e1e'; ctx.beginPath(); ctx.moveTo(nx + 14, ny + 8); ctx.lineTo(nx + 30, ny + 6); ctx.lineTo(lerp(nx + 22, vx, 0.85) + 8, lerp(ny, vy, 0.85)); ctx.lineTo(lerp(nx + 22, vx, 0.85) - 6, lerp(ny, vy, 0.85) + 4); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col('#000', 0.25); ctx.lineWidth = 2; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(nx + 14 + k * 3, ny + 14 + k * 22); ctx.lineTo(nx + 30 + k * 3, ny + 8 + k * 22); ctx.stroke(); } }
    if (P.scarf) { ctx.fillStyle = lg(ctx, nx - 20, 0, nx + 60, 0, [[0, shade(P.scarf, 0.4)], [0.5, P.scarf], [1, shade(P.scarf, 0.45)]]); ctx.beginPath(); ctx.moveTo(nx - 14, ny - 6); ctx.quadraticCurveTo(nx + 20, ny + 26, nx + 52, ny - 6); ctx.lineTo(nx + 46, ny + 40); ctx.lineTo(nx + 30, ny + 130); ctx.lineTo(nx + 8, ny + 126); ctx.lineTo(nx + 14, ny + 36); ctx.closePath(); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke(); }
    // the lapels: the far one (narrow, foreshortened) and the near one with its notch; collar standing round the neck
    const lap = (pts, k) => { ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.fillStyle = lg(ctx, pts[0][0], pts[0][1], pts[2][0], pts[2][1], [[0, shade(c, k)], [1, tint(c, 0.1 - k * 0.3)]]); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.2; ctx.stroke(); };
    lap([[nx - 14, ny - 10], [nx - 30, ny + 34], [vx - 40, vy - 10], [vx - 6, vy + 4]], 0.35);
    lap([[nx + 48, ny - 8], [nx + 76, ny + 22], [nx + 62, ny + 34], [vx + 26, vy - 26], [vx + 2, vy + 6], [nx + 34, ny + 24]], 0.1);
    ctx.strokeStyle = gsCol(tint(c, 0.4), 0.35); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(nx + 74, ny + 24); ctx.lineTo(vx + 24, vy - 24); ctx.stroke();
    // the double-breasted front: the overlap edge down to the waist and two rows of buttons
    ctx.strokeStyle = gsCol(shade(c, 0.75), 0.7); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(vx + 2, vy + 6); ctx.quadraticCurveTo(vx + 4, lerp(vy, hipY, 0.5), hipX + hw * 0.5, hipY - (f ? 120 : 95)); ctx.stroke();
    if (!f) for (const dy of [30, 100]) for (const dx of [-8, 28]) { const bx = vx - dx, by = vy + dy; ctx.fillStyle = shade(c, 0.6); ellipse(ctx, bx, by, 7, 7); ctx.fill(); ctx.fillStyle = gsCol(tint(c, 0.4), 0.6); ellipse(ctx, bx - 2, by - 2, 2.5, 2.5); ctx.fill(); }
    else for (const dy of [40, 100]) { const bx = vx - 4, by = vy + dy; ctx.fillStyle = shade(c, 0.55); ellipse(ctx, bx, by, 8, 8); ctx.fill(); ctx.fillStyle = gsCol(tint(c, 0.4), 0.6); ellipse(ctx, bx - 2, by - 2, 3, 3); ctx.fill(); }
    // chest folds pulled toward the armholes; a breast-pocket welt; women: the waist dart shadow
    ctx.strokeStyle = gsCol(shade(c, 0.6), 0.4); ctx.lineWidth = 2.5; for (const o of [0, 1]) { ctx.beginPath(); ctx.moveTo(chX - sw * 0.35, chY + 20 + o * 50); ctx.quadraticCurveTo(chX - sw * 0.05, chY + 40 + o * 50, chX + sw * 0.15, chY + 30 + o * 60); ctx.stroke(); }
    if (!f) { ctx.strokeStyle = gsCol(shade(c, 0.7), 0.6); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(chX - sw * 0.3, chY - 10); ctx.lineTo(chX - sw * 0.02, chY - 16); ctx.stroke(); }
    else { ctx.fillStyle = rg(ctx, hipX, hipY - 150, 4, 70, [[0, 'rgba(0,0,0,0.22)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(hipX - 200, hipY - 300, 400, 300); }
};
// the figure's neck: no black frock-coat stock under the overcoat (our own tie and lapels are drawn in the torso pass);
// a woman's coat collar stands round her neck instead of a shirt collar
{ let src = _mhFigure0.toString();
  const a = "if (P.outfit === 'coat') { ctx.fillStyle = '#121012';", b = "const cc = P.outfit === 'coat' ? O.shirt";
  if (src.includes(a) && src.includes(b)) {
      src = src.replace(a, "if (P.outfit === 'coat' && !P.gsCoat) { ctx.fillStyle = '#121012';").replace(b, "const cc = P.gsCoat && !P.uniform ? O.coat : P.outfit === 'coat' ? O.shirt").replace("P.outfit === 'coat' && !P.gsCoat) { ctx.fillStyle = '#121012';", "P.outfit === 'coat' && (!P.gsCoat || P.uniform)) { ctx.fillStyle = '#121012';").replace("tube(ctx, nkX - 4, nkY + 24,", "tube(ctx, nkX - 4, nkY + (P.uniform ? -8 : 24),");
      const _gsFig = (0, eval)('(' + src.replace(/^function ttFigure/, 'function') + ')'), _gsFigPrev = ttFigure;
      ttFigure = function (ctx, x, y, s, P, pose, Lt, t) { return P.gsCoat ? _gsFig(ctx, x, y, s, P, pose, Lt, t) : _gsFigPrev(ctx, x, y, s, P, pose, Lt, t); };
  } else console.warn('gs_cast: ttFigure neck patch skipped'); }
// small faces (street figures): at ~0.2 scale the house's near-black nostrils merge into a smear that reads as a
// moustache. Londoners get softer, smaller nostrils (P.gsSoftNose); every other face is untouched.
{ const a = "ctx.fillStyle = '#1a0c08'; ellipse(ctx, nx + sd * 15 * nw * fl, 86, 8 * nw * fl, 4.5,", src = ttNose.toString();
  if (src.includes(a)) ttNose = (0, eval)('(' + src.replace(a, "ctx.fillStyle = P.gsSoftNose ? col(P.skin.dark, 0.5) : '#1a0c08'; ellipse(ctx, nx + sd * 15 * nw * fl, 86, (P.gsSoftNose ? 5.5 : 8) * nw * fl, P.gsSoftNose ? 3.2 : 4.5,").replace(/^function ttNose/, 'function') + ')');
  else console.warn('gs_cast: nose patch skipped'); }
// ================================================================ the smog mask (P.mask): a cotton handkerchief tied
// over the nose and mouth, as Londoners did in December 1952. Drawn in face space over the finished face: it follows
// yaw (the nose ridge shifts), roll and pitch, is shaded across its folds and greyed with soot where the breath goes.
const _gsFace0 = ttFace;
function gsMaskCloth(ctx, P, e, Lt) {
    const yaw = clamp(e.yaw || 0, -0.5, 0.5), fx = k => yaw * k * 3, w = P.w || 1, jw = (P.jawW || 1) * w, ch = P.chin || 1, lx = Lt.x ?? 0.5;
    const cl = P.maskCol || '#e4e0d4', nx = fx(56), top = 34;
    const pts = [[-150 * w + fx(-30), top + 22], [-90 * w + fx(20), top + 4], [nx, top - 14], [90 * w + fx(20), top + 4], [150 * w + fx(-30), top + 22],
        [140 * jw + fx(-10), 120], [96 * jw + fx(10), 182 * ch], [fx(40), 262 * ch], [-96 * jw + fx(10), 182 * ch], [-140 * jw + fx(-10), 120]];
    const path = () => smoothPath(ctx, pts, true, 0.22);
    path(); ctx.fillStyle = lg(ctx, -150, 0, 150, 0, [[0, shade(cl, 0.42 - lx * 0.2)], [0.5 + lx * 0.15, tint(cl, 0.08)], [1, shade(cl, 0.42 + lx * 0.2)]]); ctx.fill();
    ctx.save(); path(); ctx.clip();
    // the cloth drapes off the nose ridge: a shadow plane each side, folds hanging toward the point, soot at the mouth
    ctx.fillStyle = lg(ctx, nx, 0, nx + 110 * (yaw >= 0 ? -1 : 1), 0, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(40,34,26,0.22)']]); ctx.fillRect(-300, -100, 600, 500);
    ctx.strokeStyle = gsCol(shade(cl, 0.5), 0.55); ctx.lineCap = 'round';
    for (const [a, b, c2] of [[-70, -40, 0.9], [-20, 0, 1], [40, 30, 0.8], [90, 60, 0.7]]) { ctx.lineWidth = 4 * c2; ctx.beginPath(); ctx.moveTo(nx + a * 0.6, top + 10); ctx.quadraticCurveTo(fx(30) + a * 0.7, 140, fx(40) + b * 0.4, 240 * ch); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, fx(46), 118, 4, 60, [[0, 'rgba(60,52,40,0.45)'], [1, 'rgba(60,52,40,0)']]); ctx.fillRect(-200, 40, 400, 200);
    for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, nx + sd * 18, top + 30, 2, 16, [[0, 'rgba(50,42,30,0.35)'], [1, 'rgba(50,42,30,0)']]); ctx.fillRect(nx - 60, top, 120, 60); }
    ctx.fillStyle = rg(ctx, nx + lx * 20, top + 6, 4, 70, [[0, 'rgba(255,252,240,0.4)'], [1, 'rgba(255,252,240,0)']]); ctx.fillRect(-200, -60, 400, 200);
    ctx.restore();
    path(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 3; ctx.stroke();
    // the hem (a stitched edge along the top) and the ties to the back of the head
    ctx.strokeStyle = gsCol(shade(cl, 0.35), 0.6); ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(pts[0][0] + 6, pts[0][1] + 10); ctx.quadraticCurveTo(pts[1][0], pts[1][1] + 10, nx, top - 2); ctx.quadraticCurveTo(pts[3][0], pts[3][1] + 10, pts[4][0] - 6, pts[4][1] + 10); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = shade(cl, 0.3); ctx.lineWidth = 7; for (const sd of [-1, 1]) { const p0 = sd < 0 ? pts[0] : pts[4]; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(sd * 152 * w + fx(-40), 10); ctx.stroke(); }
}
ttFace = function (ctx, x, y, s, P, ex, Lt, t = 0, o = {}) {
    const r = _gsFace0(ctx, x, y, s, P, ex, Lt, t, o);
    if (P.mask) { const e = Object.assign({}, TT_EX0, ex); ctx.save(); ctx.translate(x, y); ctx.rotate(e.roll || 0); ctx.scale(s, s); ctx.translate(0, -(e.pitch || 0) * 6 + (e.bob || 0) * 14); gsMaskCloth(ctx, P, e, Lt); ctx.restore(); }
    return r;
};
