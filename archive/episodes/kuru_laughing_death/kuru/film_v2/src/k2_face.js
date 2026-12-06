// ============================================================================
// KURU V2 film · faces: close-up heads and busts with real laugh anatomy.
//
// A laugh is not "a mouth opening and closing". Here, per syllable:
//   * the jaw drops with the voice's envelope (the stem of that laugh voice), the upper lip lifts off the teeth,
//     the lips stretch wide (risorius) and the corners pull up and back (zygomaticus)
//   * the cheeks bunch up, push the lower eyelids up and narrow the eyes (orbicularis: crow's feet appear)
//   * the nasolabial folds deepen, the nostrils flare on the in-breath
//   * the head kicks back a little on each syllable, the shoulders and chest jerk with the diaphragm
// and against that, the fear: inner brows raised and knotted (grief muscles), eyes that widen between bursts,
// tears welling on the lower lids and running down the cheeks, a tremor through the whole head.
//
// Coordinates: the head is drawn at reference size (eye line at y=0, chin at ~200 px, crown at ~-240 px) and
// scaled by s. Yaw (-0.4..0.4) slides the features across the head and narrows the far side.
// ============================================================================
'use strict';
const SKIN = {
    w1: { base: '#6a422c', dark: '#2c170e', light: '#9a6a48', lip: '#4a2420', lipL: '#7a4438' },
    g1: { base: '#70462e', dark: '#30190f', light: '#a07050', lip: '#55282a', lipL: '#8a4c44' },
    e1: { base: '#5e3a28', dark: '#26140c', light: '#8c5e42', lip: '#432220', lipL: '#6e3e34' },
    m1: { base: '#5a3826', dark: '#24130b', light: '#8a5a3e', lip: '#40201c', lipL: '#6a3a30' },
    b1: { base: '#6c442c', dark: '#2e180e', light: '#9c6c4a', lip: '#4e2622', lipL: '#7e4840' },
    r1: { base: '#d8ae90', dark: '#8a5a48', light: '#f2d2b8', lip: '#a86058', lipL: '#c88070' },     // the researcher
};
// personas: proportions and identity
const PERS = {
    w1: { skin: SKIN.w1, hair: 'short', female: true, w: 1.0, jawW: 0.95, chin: 1.0, eyeS: 1.0, noseW: 1.0, lipT: 1.0, age: 0.15, neck: 0.92, necklace: 'shell', iris: '#2a160c' },
    g1: { skin: SKIN.g1, hair: 'girl', female: true, w: 0.97, jawW: 0.88, chin: 0.9, eyeS: 1.1, noseW: 0.9, lipT: 0.95, age: 0, neck: 0.8, necklace: 'seed', iris: '#2c180e', child: true },
    e1: { skin: SKIN.e1, hair: 'elder', female: true, w: 1.0, jawW: 0.92, chin: 1.0, eyeS: 0.95, noseW: 1.05, lipT: 0.85, age: 0.85, neck: 0.9, necklace: 'shell', iris: '#24140a' },
    m1: { skin: SKIN.m1, hair: 'man', female: false, w: 1.06, jawW: 1.06, chin: 1.08, eyeS: 0.95, noseW: 1.1, lipT: 0.95, age: 0.3, neck: 1.1, beard: 0.8, band: true, iris: '#24140a' },
    b1: { skin: SKIN.b1, hair: 'short', female: false, w: 0.95, jawW: 0.86, chin: 0.88, eyeS: 1.1, noseW: 0.9, lipT: 0.9, age: 0, neck: 0.78, necklace: 'seed', iris: '#2c180e', child: true },
    w2: { skin: SKIN.g1, hair: 'short', female: true, w: 0.98, jawW: 0.9, chin: 0.95, eyeS: 1.04, noseW: 0.95, lipT: 1.0, age: 0.05, neck: 0.88, necklace: 'seed', iris: '#2c180e' },
    r1: { skin: SKIN.r1, hair: 'west', female: false, w: 1.0, jawW: 1.0, chin: 1.0, eyeS: 0.9, noseW: 0.75, lipT: 0.7, age: 0.35, neck: 1.0, glasses: true, shirt: '#b8a478', iris: '#3a4a52' },
};
// a pattern of tight curls, made once
let CURLS = null;
function curlPattern(ctx) {
    if (CURLS) return CURLS;
    const s = 96, c = mkCanvas(s, s), x = c.getContext('2d'), r = rngFrom(41);
    x.lineCap = 'round';
    for (let i = 0; i < 150; i++) {
        const px = r() * s, py = r() * s, rr = 2 + r() * 3.2, a0 = r() * TAU;
        x.strokeStyle = r() < 0.55 ? 'rgba(0,0,0,0.55)' : `rgba(150,120,100,${0.10 + r() * 0.12})`; x.lineWidth = 1.2 + r();
        for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) { x.beginPath(); x.arc(px + ox, py + oy, rr, a0, a0 + 4.2); x.stroke(); }
    }
    return CURLS = c;
}
// default (neutral) expression
const EX0 = { jaw: 0, smile: 0, cheek: 0, browIn: 0, browUp: 0, browDown: 0, open: 1, openL: null, openR: null, squint: 0, lookX: 0, lookY: 0, tear: 0, stream: 0, yaw: 0, pitch: 0, roll: 0, shoulders: 0, breath: 0, flare: 0, sweat: 0, blink: 0, wide: 0, press: 0, frown: 0, teethOnly: 0 };
// ---------------------------------------------------------------- the head
function face(ctx, x, y, s, P, ex, Lt, t = 0, o = {}) {
    const e = Object.assign({}, EX0, ex);
    const S = P.skin, yaw = clamp(e.yaw, -0.5, 0.5), lx = Lt.x ?? 0.5;
    const j = clamp(e.jaw), sm = clamp(e.smile), ck = clamp(e.cheek + sm * 0.4);
    const chinY = 198 * P.chin + 70 * j, jw = P.jawW * P.w;
    const fx = k => yaw * k;                       // feature slide
    const far = yaw > 0 ? -1 : 1;                  // which side turns away
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.roll); ctx.scale(s, s);
    ctx.translate(0, -e.pitch * 14);
    // ---------------- body / bust (behind the head)
    if (o.bust !== false) bust(ctx, P, e, Lt, t, o);
    // ---------------- ears
    for (const sd of [-1, 1]) {
        const ex_ = sd * 150 * P.w - fx(sd === far ? 30 : 10), w_ = sd === far ? 0.7 : 1;
        if (sd === far && Math.abs(yaw) > 0.32) continue;
        ctx.fillStyle = shade(S.base, 0.25); ellipse(ctx, ex_, 18, 22 * w_, 46); ctx.fill();
        ctx.strokeStyle = shade(S.base, 0.55); ctx.lineWidth = 3; ellipse(ctx, ex_ + sd * 4, 18, 11 * w_, 30); ctx.stroke();
    }
    // ---------------- head shape
    const hw = 146 * P.w, headPts = [
        [0 + fx(-6), -240], [hw * 0.72 + fx(-8), -214], [hw * 0.98 + fx(-10), -128], [hw + fx(-12) * (far > 0 ? 1.5 : 0.6), -30], [hw * 0.98 + fx(-10), 46],
        [124 * jw + fx(-6), 120 + 28 * j], [84 * jw + fx(6), 172 * P.chin + 56 * j], [36 + fx(14), chinY - 4], [-36 + fx(14), chinY - 4], [-84 * jw + fx(6), 172 * P.chin + 56 * j],
        [-124 * jw + fx(-6), 120 + 28 * j], [-hw * 0.98 + fx(-10), 46], [-hw + fx(-12) * (far < 0 ? 1.5 : 0.6), -30], [-hw * 0.98 + fx(-10), -128], [-hw * 0.72 + fx(-8), -214]];
    const headPath = () => smoothPath(ctx, headPts, true, 0.9);
    headPath();
    ctx.fillStyle = rg(ctx, lx * 70 + fx(30), -40, 20, 330, [[0, S.light], [0.45, S.base], [1, S.dark]]);
    ctx.fill();
    ctx.save(); headPath(); ctx.clip();
    // form shading: shadow side, under the cheekbones, temples, jaw
    ctx.fillStyle = lg(ctx, -lx * -160, 0, -lx * 170, 0, [[0, 'rgba(0,0,0,0)'], [0.55, 'rgba(0,0,0,0)'], [1, col(Lt.amb, 0.55)]]); ctx.fillRect(-300, -300, 600, 600);
    for (const sd of [-1, 1]) {
        ctx.fillStyle = rg(ctx, sd * 110 + fx(-6), 95 + 10 * j, 5, 70, [[0, col(S.dark, 0.35 - 0.15 * ck)], [1, col(S.dark, 0)]]); ctx.fillRect(-300, -300, 600, 600);
        ctx.fillStyle = rg(ctx, sd * 130 + fx(-8), -110, 5, 60, [[0, col(S.dark, 0.25)], [1, col(S.dark, 0)]]); ctx.fillRect(-300, -300, 600, 600);
    }
    // eye sockets
    for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, sd * 64 + fx(38), -6, 6, 58, [[0, col(S.dark, 0.32)], [1, col(S.dark, 0)]]); ctx.fillRect(-300, -300, 600, 600); }
    // cheek apples rise when smiling (key light catches them)
    for (const sd of [-1, 1]) {
        const cx = sd * (82 + 6 * ck) + fx(36), cy = 66 - 26 * ck;
        ctx.fillStyle = rg(ctx, cx, cy, 2, 52, [[0, col(S.light, 0.16 + 0.32 * ck * (sd * lx > 0 ? 1 : 0.5))], [1, col(S.light, 0)]]); ctx.fillRect(-300, -300, 600, 600);
    }
    // forehead + nose-bridge highlight
    ctx.fillStyle = rg(ctx, lx * 30 + fx(20), -140, 4, 110, [[0, col(S.light, 0.35)], [1, col(S.light, 0)]]); ctx.fillRect(-300, -300, 600, 600);
    // forehead lines (age, and the knotted brows of fear)
    const fl = clamp(P.age * 0.7 + e.browIn * 0.8 + e.browUp * 0.5);
    if (fl > 0.05) { ctx.strokeStyle = col(S.dark, 0.32 * fl); ctx.lineWidth = 2.5; for (let k = 0; k < 3; k++) { ctx.beginPath(); const yy = -92 - k * 17; ctx.moveTo(-58 + fx(20), yy + 4); ctx.quadraticCurveTo(fx(20), yy - 10 * e.browIn, 58 + fx(20), yy + 4); ctx.stroke(); } }
    // nasolabial folds and the bunched cheek
    const mcx = 46 + 22 * sm + 6 * j, mcy = 124 - 14 * sm + 6 * j * (1 - sm);
    for (const sd of [-1, 1]) {
        const a = (0.18 + 0.5 * sm + 0.12 * P.age) * (o.small ? (P.child ? 0.25 : 0.45) : 1);
        ctx.strokeStyle = col(S.dark, a); ctx.lineWidth = 4.5 + 2 * sm; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(sd * 36 + fx(48), 78); ctx.quadraticCurveTo(sd * (mcx + 26) + fx(44), 96 - 6 * sm, sd * (mcx + 14 + 6 * sm) + fx(42), mcy + 22 + 18 * j); ctx.stroke();
        ctx.strokeStyle = col(S.light, 0.18 * sm); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(sd * 44 + fx(48), 70); ctx.quadraticCurveTo(sd * (mcx + 36) + fx(44), 88, sd * (mcx + 24) + fx(42), mcy + 8); ctx.stroke();
    }
    // chin highlight, under-lip shadow
    ctx.fillStyle = rg(ctx, fx(16) + lx * 12, chinY - 30, 2, 40, [[0, col(S.light, 0.3)], [1, col(S.light, 0)]]); ctx.fillRect(-300, -300, 600, 600);
    // sweat sheen
    if (e.sweat > 0.02) { const r = rngFrom(7); for (let k = 0; k < 14; k++) { const px = (r() - 0.5) * 220 + fx(20), py = -170 + r() * 120; ctx.fillStyle = `rgba(255,240,220,${0.35 * e.sweat})`; ellipse(ctx, px, py, 2.5, 3.5); ctx.fill(); } }
    ctx.restore();
    // rim light on the far edge
    { const rs = lx >= 0 ? -1 : 1; ctx.save(); headPath(); ctx.clip(); ctx.beginPath(); ctx.rect(rs > 0 ? 30 : -400, -400, 370, 800); ctx.clip();
      ctx.globalCompositeOperation = 'screen'; const rk = (Lt.rimK ?? 0.6);
      for (const [lw, a_] of [[44, 0.12], [22, 0.18], [8, 0.3]]) { ctx.lineWidth = lw; ctx.strokeStyle = lg(ctx, 0, -240, 0, 200, [[0, col(Lt.rim, a_ * 0.3 * rk)], [0.35, col(Lt.rim, a_ * rk)], [0.8, col(Lt.rim, a_ * 0.4 * rk)], [1, col(Lt.rim, 0)]]); headPath(); ctx.stroke(); }
      ctx.restore(); }
    // ---------------- hair
    hairCap(ctx, P, e, Lt, t, fx);
    // ---------------- brows
    for (const sd of [-1, 1]) brow(ctx, P, e, sd, fx, sd === far ? 0.86 : 1);
    // ---------------- eyes
    for (const sd of [-1, 1]) eye(ctx, P, e, sd, fx, Lt, t, sd === far ? Math.max(0.62, 1 - Math.abs(yaw) * 0.9) : 1);
    // ---------------- nose
    nose(ctx, P, e, fx, Lt);
    // ---------------- mouth
    mouth(ctx, P, e, fx, Lt, t, j, sm);
    // ---------------- beard (men)
    if (P.beard) beard(ctx, P, e, fx, chinY, jw);
    // ---------------- tears (on top)
    if (e.tear > 0.02 || e.stream > 0.02) tears(ctx, P, e, fx, t);
    // glasses (researcher)
    if (P.glasses) { ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 5; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.roundRect(sd * 64 + fx(38) - 38, -26, 76, 52, 14); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-26 + fx(38), -8); ctx.quadraticCurveTo(fx(38), -16, 26 + fx(38), -8); ctx.stroke();
        ctx.fillStyle = 'rgba(255,240,210,0.12)'; ctx.beginPath(); ctx.roundRect(-102 + fx(38), -26, 76, 52, 14); ctx.fill(); }
    ctx.restore();
}
function hairCap(ctx, P, e, Lt, t, fx) {
    if (P.hair === 'west') {
        ctx.fillStyle = '#5a4030'; smoothPath(ctx, [[-152, -60], [-158, -160], [-90, -246], [10, -262], [110, -236], [158, -150], [150, -70], [126, -110], [60, -168], [-20, -150], [-110, -128], [-140, -80]], true, 0.8); ctx.fill();
        ctx.strokeStyle = 'rgba(255,220,180,0.18)'; ctx.lineWidth = 3; for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(-120 + k * 20, -200); ctx.quadraticCurveTo(-100 + k * 20, -150, -80 + k * 18, -130); ctx.stroke(); }
        return;
    }
    const hl = P.hair === 'girl' ? -128 : P.hair === 'elder' ? -116 : -124;
    const pts = [[-150, -54], [-160, -150], [-112, -238], [0, -268 - (P.hair === 'man' ? 6 : 0)], [112, -238], [160, -150], [150, -54], [134, -70], [124, hl + 30], [96, hl + 6], [44, hl - 6], [fx(10), hl - 8], [-44, hl - 6], [-96, hl + 6], [-124, hl + 30], [-134, -70]];
    const path = () => smoothPath(ctx, pts.map(([x, y]) => [x + fx(y < -200 ? -14 : 6), y]), true, 0.85);
    path();
    const base = P.hair === 'elder' ? '#3a3632' : '#120c0a';
    ctx.fillStyle = rg(ctx, (Lt.x ?? 0.5) * 80, -230, 10, 260, [[0, shade(base, -0.0)], [1, shade(base, 0.4)]]); ctx.fill();
    ctx.save(); path(); ctx.clip();
    ctx.fillStyle = ctx.createPattern(curlPattern(), 'repeat'); ctx.globalAlpha = 0.9; ctx.fillRect(-200, -300, 400, 300); ctx.globalAlpha = 1;
    if (P.hair === 'elder') { const r = rngFrom(9); for (let k = 0; k < 260; k++) { ctx.fillStyle = `rgba(200,196,190,${0.12 + r() * 0.22})`; ellipse(ctx, -160 + r() * 320, -270 + r() * 220, 2 + r() * 2, 2 + r() * 2); ctx.fill(); } }
    ctx.fillStyle = rg(ctx, (Lt.x ?? 0.5) * 90, -220, 4, 140, [[0, col(Lt.key, 0.22 * Lt.k)], [1, col(Lt.key, 0)]]); ctx.fillRect(-200, -300, 400, 300);
    ctx.restore();
    // a soft, broken outline so the hair reads as hair, not a helmet
    { const r = rngFrom(23), up = pts.filter(p => p[1] < -60 || Math.abs(p[0]) > 140); ctx.fillStyle = shade(base, 0.1);
      for (let k = 0; k < up.length; k++) { const a = up[k], b = up[(k + 1) % up.length]; if (Math.abs(a[1] - b[1]) > 200) continue;
        for (let q = 0; q < 9; q++) { const u = q / 9, px = lerp(a[0], b[0], u) + fx(a[1] < -200 ? -14 : 6), py = lerp(a[1], b[1], u); ellipse(ctx, px + (r() - 0.5) * 6, py + (r() - 0.5) * 6, 5 + r() * 4, 5 + r() * 4); ctx.fill(); } } }
    if (P.band) {   // a woven headband (men), simple cane colours
        ctx.save(); path(); ctx.clip(); ctx.fillStyle = '#7a5a2c'; ctx.beginPath(); ctx.moveTo(-170, hl + 2); ctx.quadraticCurveTo(0, hl - 40, 170, hl + 2); ctx.lineTo(170, hl + 26); ctx.quadraticCurveTo(0, hl - 16, -170, hl + 26); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#3a2810'; ctx.lineWidth = 2; for (let k = -8; k <= 8; k++) { ctx.beginPath(); ctx.moveTo(k * 20, hl - 18); ctx.lineTo(k * 20 + 10, hl + 6); ctx.stroke(); } ctx.restore();
    }
}
function brow(ctx, P, e, sd, fx, w) {
    const up = e.browUp * 10 + e.browIn * 4, inn = e.browIn * 18 - e.browDown * 10, out = e.browDown * 4 - e.browUp * 2;
    const xi = sd * (26 - e.browIn * 4) + fx(40), xo = sd * 108 * w + fx(34), xm = sd * 70 * w + fx(38);
    const yi = -38 - inn - up + e.squint * 4, ym = -52 - up + e.browIn * 2 + e.squint * 5, yo = -36 - up + out + e.squint * 4;
    ctx.fillStyle = '#140c0a';
    ctx.beginPath(); ctx.moveTo(xi, yi + 6); ctx.quadraticCurveTo(xm, ym - 4, xo, yo); ctx.quadraticCurveTo(xm, ym + 6, xi, yi + 16); ctx.closePath(); ctx.fill();
    // hair strokes
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 1.5;
    for (let k = 0; k < 10; k++) { const u = k / 9, px = lerp(xi, xo, u), py = lerp(yi + 10, yo, u) - Math.sin(u * Math.PI) * (yi - ym) * 0.8; ctx.beginPath(); ctx.moveTo(px, py + 5); ctx.lineTo(px + sd * 7, py - 3); ctx.stroke(); }
    // the grief/fear knot between the brows
    if (sd === 1 && e.browIn > 0.2) { ctx.strokeStyle = col(P.skin.dark, 0.5 * e.browIn); ctx.lineWidth = 3; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * 10 + fx(40), -60); ctx.quadraticCurveTo(k * 14 + fx(40), -44, k * 8 + fx(40), -30); ctx.stroke(); } }
}
function eye(ctx, P, e, sd, fx, Lt, t, w) {
    const S = P.skin, sz = P.eyeS;
    const cx = sd * 64 + fx(38), cy = -2 - 6 * e.cheek;
    const blink = clamp(e.blink);
    let op = (sd < 0 ? (e.openL ?? e.open) : (e.openR ?? e.open)) * (1 - blink) + e.wide * 0.3;
    const sq = clamp(e.squint + e.cheek * 0.35 + e.smile * 0.15);
    const ew = 32 * sz * w, ih = -16 * sz * op, lo = (12 * op - sq * 13) * sz;
    const xi = cx - sd * ew * 0.95, xo = cx + sd * ew;
    const upper = () => { ctx.moveTo(xi, cy + 2); ctx.bezierCurveTo(cx - sd * ew * 0.4, cy + ih * 1.25, cx + sd * ew * 0.45, cy + ih * 1.2, xo, cy - 2 + sq * 3); };
    const lower = () => { ctx.bezierCurveTo(cx + sd * ew * 0.4, cy + Math.max(lo, ih * 0.2 + 2) * 1.1, cx - sd * ew * 0.45, cy + Math.max(lo, ih * 0.2 + 2) * 1.05, xi, cy + 2); };
    // sclera
    ctx.save();
    ctx.beginPath(); upper(); lower(); ctx.closePath();
    ctx.fillStyle = '#d8ccc0'; ctx.fill(); ctx.clip();
    // red, wet eyes when crying
    if (e.tear > 0.1) { ctx.fillStyle = `rgba(190,80,70,${0.25 * e.tear})`; ctx.fillRect(cx - 50, cy - 30, 100, 60); }
    ctx.fillStyle = lg(ctx, 0, cy - 20, 0, cy + 10, [[0, 'rgba(40,20,10,0.55)'], [1, 'rgba(40,20,10,0)']]); ctx.fillRect(cx - 50, cy - 30, 100, 60);
    // iris & pupil
    const ix = cx + e.lookX * 12 * w + fx(4), iy = cy + e.lookY * 6 + (ih + lo) * 0.12;
    ctx.fillStyle = rg(ctx, ix, iy, 2, 15 * sz, [[0, '#120804'], [0.42, '#120804'], [0.5, P.iris], [0.9, shade(P.iris, -0.3)], [1, '#0a0604']]);
    ellipse(ctx, ix, iy, 14.5 * sz * Math.min(1, w + 0.1), 14.5 * sz); ctx.fill();
    // catchlights: the key light, and a second tiny one
    ctx.fillStyle = 'rgba(255,248,236,0.95)'; ellipse(ctx, ix + (Lt.x ?? 0.5) * 6, iy - 6, 3.6, 3.2); ctx.fill();
    ctx.fillStyle = 'rgba(255,248,236,0.5)'; ellipse(ctx, ix - (Lt.x ?? 0.5) * 5, iy + 5, 1.6, 1.4); ctx.fill();
    // wet line on the lower lid
    if (e.tear > 0.05) { ctx.strokeStyle = `rgba(255,250,240,${0.7 * e.tear})`; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(xo, cy - 2 + sq * 3); lower(); ctx.stroke(); }
    ctx.restore();
    // upper lid skin & crease
    ctx.fillStyle = shade(S.base, 0.12);
    ctx.beginPath(); upper(); ctx.bezierCurveTo(cx + sd * ew * 0.5, cy + ih * 1.25 - 13 - op * 4, cx - sd * ew * 0.45, cy + ih * 1.3 - 14 - op * 4, xi, cy + 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(S.dark, 0.6); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(xi + sd * 4, cy - 2); ctx.bezierCurveTo(cx - sd * ew * 0.4, cy + ih * 1.25 - 13 - op * 4, cx + sd * ew * 0.5, cy + ih * 1.2 - 12 - op * 4, xo + sd * 3, cy - 6); ctx.stroke();
    // lash line
    ctx.strokeStyle = '#0c0606'; ctx.lineWidth = 4.2; ctx.lineCap = 'round'; ctx.beginPath(); upper(); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xo, cy - 2 + sq * 3); ctx.lineTo(xo + sd * 6, cy - 7 + sq * 3); ctx.stroke();
    // lower lid: pushed up by the cheek; a soft bag below
    ctx.strokeStyle = col(S.dark, 0.45); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xo, cy - 2 + sq * 3); lower(); ctx.stroke();
    ctx.strokeStyle = col(S.dark, 0.18 + 0.3 * sq); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xi + sd * 2, cy + 8 + lo * 0.4); ctx.quadraticCurveTo(cx, cy + 22 + lo * 0.5 - sq * 2, xo - sd * 2, cy + 6 + lo * 0.3); ctx.stroke();
    // crow's feet when the cheeks squeeze the eyes
    if (sq > 0.25) { ctx.strokeStyle = col(S.dark, 0.5 * (sq - 0.25)); ctx.lineWidth = 2.2; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(xo + sd * 6, cy + k * 7); ctx.quadraticCurveTo(xo + sd * 16, cy + k * 9 - 2, xo + sd * 26, cy + k * 13); ctx.stroke(); } }
}
function nose(ctx, P, e, fx, Lt) {
    const S = P.skin, nw = P.noseW, lx = Lt.x ?? 0.5, nx = fx(54);
    // bridge: shadow on the side away from the key
    ctx.fillStyle = lg(ctx, nx - 30, 0, nx + 30, 0, lx > 0 ? [[0, col(S.dark, 0.3)], [0.5, col(S.dark, 0)], [1, 'rgba(0,0,0,0)']] : [[0, 'rgba(0,0,0,0)'], [0.5, col(S.dark, 0)], [1, col(S.dark, 0.3)]]);
    ctx.beginPath(); ctx.moveTo(nx - 18, -20); ctx.quadraticCurveTo(nx - 22, 40, nx - 40 * nw, 76); ctx.lineTo(nx + 40 * nw, 76); ctx.quadraticCurveTo(nx + 22, 40, nx + 18, -20); ctx.closePath(); ctx.fill();
    // alae (wings) and tip
    const fl = 1 + 0.22 * clamp(e.flare + e.jaw * 0.4 + e.smile * 0.2);
    for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, nx + sd * 30 * nw * fl, 74, 2, 22, [[0, shade(S.base, 0.05)], [1, shade(S.base, 0.3)]]); ellipse(ctx, nx + sd * 28 * nw * fl, 76, 17 * nw, 15); ctx.fill(); }
    ctx.fillStyle = rg(ctx, nx + lx * 6, 62, 2, 30, [[0, S.light], [0.6, S.base], [1, shade(S.base, 0.2)]]); ellipse(ctx, nx, 70, 24 * nw, 20); ctx.fill();
    ctx.fillStyle = `rgba(255,236,210,0.28)`; ellipse(ctx, nx + lx * 7, 62, 7, 5); ctx.fill();
    // nostrils
    for (const sd of [-1, 1]) { ctx.fillStyle = '#1a0c08'; ellipse(ctx, nx + sd * 15 * nw * fl, 86, 8 * nw * fl, 4.5, sd * 0.35); ctx.fill(); }
    // alar crease
    ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 2.5; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(nx + sd * 28 * nw * fl, 76, 16 * nw, sd > 0 ? -1.2 : Math.PI + 1.2, sd > 0 ? 1.4 : Math.PI - 1.4, sd < 0); ctx.stroke(); }
    // philtrum shadow
    ctx.fillStyle = rg(ctx, nx * 0.8, 102, 2, 16, [[0, col(S.dark, 0.3)], [1, col(S.dark, 0)]]); ellipse(ctx, nx * 0.8, 102, 12, 14); ctx.fill();
}
function mouth(ctx, P, e, fx, Lt, t, j, sm) {
    const S = P.skin, mx = fx(46), lt = P.lipT;
    const cw = (46 + 22 * sm + 6 * j - 6 * e.press) * (P.child ? 0.92 : 1), cy = 124 - 14 * sm + 6 * j * (1 - sm) + 6 * e.frown;
    const upO = 104 - 3 * sm, upI = 119 - 7 * sm - 6 * j - 4 * e.teethOnly, loI = 125 + 62 * j + 3 * sm + 3 * e.teethOnly, loO = loI + (19 - 7 * j) * lt;
    const L_ = [mx - cw, cy], R_ = [mx + cw, cy];
    const open = clamp((loI - upI - 9) / 20);
    // cavity
    const cav = () => { ctx.beginPath(); ctx.moveTo(L_[0], L_[1]); ctx.bezierCurveTo(mx - cw * 0.6, upI - 2, mx + cw * 0.6, upI - 2, R_[0], R_[1]); ctx.bezierCurveTo(mx + cw * 0.75, loI + 2 + 10 * j, mx - cw * 0.75, loI + 2 + 10 * j, L_[0], L_[1]); ctx.closePath(); };
    if (open > 0.01 || e.teethOnly > 0) {
        cav(); ctx.fillStyle = rg(ctx, mx, (upI + loI) / 2, 4, 70, [[0, '#4a1414'], [1, '#160404']]); ctx.fill();
        ctx.save(); cav(); ctx.clip();
        // tongue
        ctx.fillStyle = rg(ctx, mx, loI + 8, 4, cw * 0.8, [[0, '#a04848'], [1, '#5a1e1e']]); ellipse(ctx, mx, loI + 4 + 6 * j, cw * 0.62, 12 + 14 * j); ctx.fill();
        // upper teeth (a slightly uneven ivory band, gaps barely drawn)
        const th = 17 + 4 * sm;
        ctx.fillStyle = '#e8dcc8'; ctx.beginPath(); ctx.moveTo(mx - cw * 0.85, upI - 8); ctx.lineTo(mx + cw * 0.85, upI - 8); ctx.lineTo(mx + cw * 0.78, upI + th * 0.6); ctx.quadraticCurveTo(mx, upI + th + 2, mx - cw * 0.78, upI + th * 0.6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(80,40,30,0.35)'; ctx.fillRect(mx - cw, upI - 10, cw * 2, 5);
        ctx.strokeStyle = 'rgba(120,90,70,0.35)'; ctx.lineWidth = 1.5; for (let k = -3; k <= 3; k++) { const xx = mx + k * cw * 0.2; ctx.beginPath(); ctx.moveTo(xx, upI - 4); ctx.lineTo(xx + k * 0.5, upI + th * (1 - Math.abs(k) * 0.12)); ctx.stroke(); }
        ctx.fillStyle = lg(ctx, mx - cw, 0, mx + cw, 0, [[0, 'rgba(20,6,6,0.7)'], [0.25, 'rgba(20,6,6,0)'], [0.75, 'rgba(20,6,6,0)'], [1, 'rgba(20,6,6,0.7)']]); ctx.fillRect(mx - cw, upI - 12, cw * 2, 60);
        // lower teeth when wide open
        if (j > 0.3) { ctx.fillStyle = `rgba(220,206,186,${clamp((j - 0.3) * 2)})`; ctx.beginPath(); ctx.moveTo(mx - cw * 0.5, loI + 4); ctx.quadraticCurveTo(mx, loI - 10, mx + cw * 0.5, loI + 4); ctx.closePath(); ctx.fill(); }
        ctx.restore();
    }
    // upper lip
    ctx.fillStyle = lg(ctx, 0, upO, 0, upI, [[0, S.lip], [1, shade(S.lip, 0.25)]]);
    ctx.beginPath(); ctx.moveTo(L_[0], L_[1]);
    ctx.bezierCurveTo(mx - cw * 0.65, upO + 8 + 4 * sm, mx - 22, upO - 2, mx - 10, upO);
    ctx.quadraticCurveTo(mx, upO + 5, mx + 10, upO);
    ctx.bezierCurveTo(mx + 22, upO - 2, mx + cw * 0.65, upO + 8 + 4 * sm, R_[0], R_[1]);
    if (open > 0.01 || e.teethOnly > 0) ctx.bezierCurveTo(mx + cw * 0.6, upI - 2, mx - cw * 0.6, upI - 2, L_[0], L_[1]);
    else ctx.bezierCurveTo(mx + cw * 0.5, upI + 2 + 4 * sm, mx - cw * 0.5, upI + 2 + 4 * sm, L_[0], L_[1]);
    ctx.closePath(); ctx.fill();
    // lower lip
    ctx.fillStyle = lg(ctx, 0, loI, 0, loO, [[0, shade(S.lip, 0.15)], [0.5, S.lipL], [1, S.lip]]);
    ctx.beginPath(); ctx.moveTo(L_[0], L_[1]);
    if (open > 0.01 || e.teethOnly > 0) ctx.bezierCurveTo(mx - cw * 0.75, loI + 2 + 10 * j, mx + cw * 0.75, loI + 2 + 10 * j, R_[0], R_[1]);
    else ctx.bezierCurveTo(mx - cw * 0.5, upI + 2 + 4 * sm, mx + cw * 0.5, upI + 2 + 4 * sm, R_[0], R_[1]);
    ctx.bezierCurveTo(mx + cw * 0.7, loO + 4 + 8 * j, mx - cw * 0.7, loO + 4 + 8 * j, L_[0], L_[1]);
    ctx.closePath(); ctx.fill();
    // lower-lip highlight
    ctx.fillStyle = `rgba(255,220,200,0.22)`; ellipse(ctx, mx + (Lt.x ?? 0.5) * 8, (loI + loO) / 2 + 4 + 4 * j, cw * 0.35, 4); ctx.fill();
    // corner creases (dimples of the smile)
    ctx.strokeStyle = col(S.dark, 0.55); ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const [sd, p] of [[-1, L_], [1, R_]]) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[0] + sd * 8, p[1] - 4 * sm, p[0] + sd * 10, p[1] - 12 * sm + 2); ctx.stroke(); }
    // lip line when closed
    if (!(open > 0.01 || e.teethOnly > 0)) { ctx.strokeStyle = '#1a0806'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(L_[0], L_[1]); ctx.bezierCurveTo(mx - cw * 0.5, upI + 2 + 4 * sm, mx + cw * 0.5, upI + 2 + 4 * sm, R_[0], R_[1]); ctx.stroke(); }
    // shadow under the lower lip (chin crease)
    ctx.fillStyle = rg(ctx, mx, loO + 14 + 8 * j, 2, 30, [[0, col(S.dark, 0.4)], [1, col(S.dark, 0)]]); ellipse(ctx, mx, loO + 14 + 8 * j, 34, 12); ctx.fill();
}
function beard(ctx, P, e, fx, chinY, jw) {
    ctx.save(); ctx.globalAlpha = P.beard;
    const pts = [[-128 * jw, 90], [-112 * jw, 140 + 28 * e.jaw], [-70, 190 + 56 * e.jaw], [0 + fx(14), chinY + 16], [70, 190 + 56 * e.jaw], [112 * jw, 140 + 28 * e.jaw], [128 * jw, 90], [104, 120], [62, 150 + 40 * e.jaw], [0, 152 + 64 * e.jaw], [-62, 150 + 40 * e.jaw], [-104, 120]];
    smoothPath(ctx, pts, true, 0.8); ctx.fillStyle = '#100a08'; ctx.fill();
    ctx.save(); smoothPath(ctx, pts, true, 0.8); ctx.clip(); ctx.fillStyle = ctx.createPattern(curlPattern(), 'repeat'); ctx.fillRect(-200, 60, 400, 260); ctx.restore();
    // moustache
    ctx.fillStyle = '#120a08'; ctx.beginPath(); ctx.moveTo(-46 - 18 * e.smile + fx(46), 118 - 10 * e.smile); ctx.quadraticCurveTo(fx(46), 96, 46 + 18 * e.smile + fx(46), 118 - 10 * e.smile); ctx.quadraticCurveTo(fx(46), 106, -46 - 18 * e.smile + fx(46), 118 - 10 * e.smile); ctx.fill();
    ctx.restore();
}
// tears: welling on the lower lid, then running down the cheek along a fixed path; several drops at different times
function tears(ctx, P, e, fx, t) {
    for (const sd of [-1, 1]) {
        const cx = sd * 64 + fx(38), cy = -2 - 6 * e.cheek;
        const x0 = cx - sd * 14, y0 = cy + 12;
        // pooled tear on the lid
        if (e.tear > 0.05) { ctx.fillStyle = `rgba(230,240,255,${0.35 * e.tear})`; ellipse(ctx, cx - sd * 6, cy + 11 - e.squint * 8, 26, 4); ctx.fill(); ctx.fillStyle = `rgba(255,255,255,${0.7 * e.tear})`; ellipse(ctx, cx - sd * 12, cy + 9 - e.squint * 8, 5, 2); ctx.fill(); }
        if (e.stream <= 0.02) continue;
        // stream path down the cheek (bends around the cheek apple)
        const path = u => [x0 + sd * (8 + 26 * Math.sin(u * 2.2) + 10 * u), y0 + 4 + u * 170 + 12 * Math.sin(u * 5 + sd)];
        ctx.save(); ctx.lineCap = 'round';
        ctx.strokeStyle = lg(ctx, 0, y0, 0, y0 + 180, [[0, `rgba(220,235,255,${0.32 * e.stream})`], [1, 'rgba(220,235,255,0)']]); ctx.lineWidth = 4; ctx.beginPath();
        const len = clamp(e.stream * 1.1);
        for (let k = 0; k <= 20; k++) { const p = path(k / 20 * len); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
        ctx.strokeStyle = lg(ctx, 0, y0, 0, y0 + 180, [[0, `rgba(255,255,255,${0.55 * e.stream})`], [1, 'rgba(255,255,255,0)']]); ctx.lineWidth = 1.4; ctx.beginPath();
        for (let k = 0; k <= 20; k++) { const p = path(k / 20 * len); k ? ctx.lineTo(p[0] - 1.5, p[1]) : ctx.moveTo(p[0] - 1.5, p[1]); } ctx.stroke();
        // drops sliding down
        for (let d = 0; d < 3; d++) {
            const ph = ((t * 0.55 + d * 0.37 + (sd > 0 ? 0.2 : 0)) % 1), u = easeIn(ph, 1.6) * len;
            const p = path(u), a = Math.sin(ph * Math.PI) * e.stream;
            ctx.fillStyle = `rgba(235,245,255,${0.45 * a})`; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 12); ctx.quadraticCurveTo(p[0] + 5.5, p[1] + 2, p[0], p[1] + 6); ctx.quadraticCurveTo(p[0] - 5.5, p[1] + 2, p[0], p[1] - 12); ctx.fill();
            ctx.fillStyle = `rgba(255,255,255,${0.9 * a})`; ellipse(ctx, p[0] - 2, p[1] - 1, 2, 3); ctx.fill();
        }
        ctx.restore();
    }
}
// ---------------------------------------------------------------- neck, shoulders, chest (behind the head)
function bust(ctx, P, e, Lt, t, o) {
    const S = P.skin, nk = 68 * P.neck, sh = -e.shoulders * 26, br = e.breath * 8, lx = Lt.x ?? 0.5;
    const shW = (P.child ? 250 : 330) * (P.female ? 0.95 : 1.08);
    // neck
    ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, shade(S.base, 0.35)], [0.5 + lx * 0.2, S.base], [1, shade(S.base, 0.4)]]);
    ctx.beginPath(); ctx.moveTo(-nk, 120); ctx.lineTo(-nk - 6, 300 + sh); ctx.lineTo(nk + 6, 300 + sh); ctx.lineTo(nk, 120); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rg(ctx, 0, 200, 4, 110, [[0, col(S.dark, 0.6)], [1, col(S.dark, 0)]]); ellipse(ctx, 0, 210 + 40 * e.jaw, 90, 60); ctx.fill();
    // trapezius + shoulders + chest
    const top = 300 + sh - br;
    ctx.fillStyle = lg(ctx, -shW, 0, shW, 0, [[0, shade(S.base, 0.5)], [0.5 + lx * 0.25, S.base], [1, shade(S.base, 0.55)]]);
    ctx.beginPath(); ctx.moveTo(-nk - 4, 250 + sh * 0.6); ctx.quadraticCurveTo(-nk - 60, top + 10, -shW + 30, top + 40); ctx.quadraticCurveTo(-shW - 10, top + 70, -shW - 20, top + 220); ctx.lineTo(-shW - 20, 900); ctx.lineTo(shW + 20, 900); ctx.lineTo(shW + 20, top + 220); ctx.quadraticCurveTo(shW + 10, top + 70, shW - 30, top + 40); ctx.quadraticCurveTo(nk + 60, top + 10, nk + 4, 250 + sh * 0.6); ctx.closePath(); ctx.fill();
    // collarbones
    ctx.strokeStyle = col(S.light, 0.28); ctx.lineWidth = 5; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 30, top + 40); ctx.quadraticCurveTo(sd * 120, top + 30, sd * (shW - 60), top + 36); ctx.stroke(); }
    ctx.strokeStyle = col(S.dark, 0.3); ctx.lineWidth = 4; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 34, top + 52); ctx.quadraticCurveTo(sd * 120, top + 44, sd * (shW - 60), top + 50); ctx.stroke(); }
    ctx.fillStyle = col(S.dark, 0.25); ellipse(ctx, 0, top + 54, 18, 14); ctx.fill();
    // rim along the shoulders
    ctx.strokeStyle = col(Lt.rim, 0.35 * (Lt.rimK ?? 0.6)); ctx.lineWidth = 6; ctx.beginPath(); const rs = lx > 0 ? -1 : 1; ctx.moveTo(rs * (nk + 4), 250 + sh * 0.6); ctx.quadraticCurveTo(rs * (nk + 60), top + 10, rs * (shW - 30), top + 40); ctx.quadraticCurveTo(rs * (shW + 10), top + 70, rs * (shW + 20), top + 220); ctx.stroke();
    // clothing: a bark-cloth cape over the shoulders (women), a net-bag strap, necklaces
    if (P.shirt) {   // researcher: open-collar khaki shirt
        ctx.fillStyle = lg(ctx, -shW, 0, shW, 0, [[0, shade(P.shirt, 0.5)], [0.55, P.shirt], [1, shade(P.shirt, 0.5)]]);
        ctx.beginPath(); ctx.moveTo(-nk - 10, 250 + sh); ctx.quadraticCurveTo(-nk - 70, top + 10, -shW, top + 50); ctx.lineTo(-shW - 30, 900); ctx.lineTo(shW + 30, 900); ctx.lineTo(shW, top + 50); ctx.quadraticCurveTo(nk + 70, top + 10, nk + 10, 250 + sh); ctx.lineTo(0, top + 150); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = shade(P.shirt, 0.55); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-nk - 10, 250 + sh); ctx.lineTo(-30, top + 120); ctx.lineTo(0, top + 150); ctx.lineTo(30, top + 120); ctx.lineTo(nk + 10, 250 + sh); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, top + 150); ctx.lineTo(0, 900); ctx.stroke();
        return;
    }
    if (P.female && !P.child) {
        const r = rngFrom(3);
        ctx.fillStyle = lg(ctx, -shW, 0, shW, 0, [[0, '#3a2414'], [0.55, '#7a5434'], [1, '#2e1c10']]);
        ctx.beginPath(); ctx.moveTo(-shW - 30, top + 60); ctx.quadraticCurveTo(-shW * 0.5, top + 10, -nk - 30, top + 6); ctx.quadraticCurveTo(-60, top + 150, -shW * 0.35, 900); ctx.lineTo(-shW - 40, 900); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(shW + 30, top + 60); ctx.quadraticCurveTo(shW * 0.5, top + 10, nk + 30, top + 6); ctx.quadraticCurveTo(60, top + 150, shW * 0.35, 900); ctx.lineTo(shW + 40, 900); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(20,10,4,0.35)'; ctx.lineWidth = 2; for (let k = 0; k < 26; k++) { const sd = k % 2 ? 1 : -1, xx = sd * (shW * 0.45 + r() * shW * 0.55); ctx.beginPath(); ctx.moveTo(xx, top + 40 + r() * 40); ctx.lineTo(xx + sd * 10, 900); ctx.stroke(); }
    }
    if (P.necklace) {
        const nb = P.necklace === 'shell' ? 20 : 26;
        for (let row = 0; row < (P.necklace === 'shell' ? 2 : 1); row++) for (let k = 0; k < nb; k++) {
            const u = k / (nb - 1), a = lerp(-1.05, 1.05, u), rx = 118 + row * 30, ry = 90 + row * 34;
            const px = Math.sin(a) * rx, py = top + 6 + Math.cos(a) * ry - 30 + row * 6;
            if (P.necklace === 'shell') { ctx.fillStyle = '#e8e0cc'; ellipse(ctx, px, py, 7, 9, a); ctx.fill(); ctx.fillStyle = 'rgba(120,100,80,0.5)'; ellipse(ctx, px + 1, py + 2, 2, 4, a); ctx.fill(); }
            else { ctx.fillStyle = k % 3 ? '#4a2a1a' : '#a83a2a'; ellipse(ctx, px, py, 6, 6); ctx.fill(); }
        }
    }
    if (o.strap) { ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-shW * 0.7, top + 30); ctx.lineTo(shW * 0.3, 900); ctx.stroke(); }
}
// ---------------------------------------------------------------- hands (palm towards camera or back of hand)
// curl 0 open .. 1 fist; spread; rot; side -1 left hand, 1 right
function hand(ctx, x, y, s, rot, side, S, Lt, o = {}) {
    const curl = o.curl ?? 0.3, spread = o.spread ?? 0.15, back = o.back ?? true;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * side, s);
    // forearm
    if (o.arm !== false) { ctx.fillStyle = lg(ctx, -40, 0, 40, 0, [[0, shade(S.base, 0.45)], [0.6, S.base], [1, shade(S.base, 0.5)]]); tube(ctx, 0, 60, 0, o.armLen ?? 420, 44, 52, 6); ctx.fill(); }
    // palm
    ctx.fillStyle = rg(ctx, -10, -10, 4, 90, [[0, back ? S.light : tint(S.base, 0.25, '#d8a080')], [0.6, S.base], [1, shade(S.base, 0.35)]]);
    smoothPath(ctx, [[-46, -40], [-20, -58], [20, -58], [50, -40], [52, 20], [36, 66], [-30, 66], [-50, 20]], true, 0.8); ctx.fill();
    // fingers: index..pinky, then thumb
    const F = [[-34, -54, 74, -0.16], [-11, -60, 84, -0.05], [12, -58, 78, 0.06], [33, -48, 62, 0.18]];
    F.forEach(([fx_, fy, len, a0], i) => {
        const a = a0 + (i - 1.5) * spread * 0.25, c = clamp(curl + (o.wiggle ? o.wiggle[i] || 0 : 0));
        let px = fx_, py = fy, ang = -Math.PI / 2 + a;
        const segs = [len * 0.45, len * 0.32, len * 0.25], wid = [12, 10.5, 9];
        const J = [[px, py]];
        segs.forEach((sl, k) => { const nang = ang + c * 1.25 * (k === 0 ? 0.7 : 1); px += Math.cos(nang) * sl; py += Math.sin(nang) * sl; ang = nang; J.push([px, py]); });
        ctx.fillStyle = shade(S.base, 0.06 + i * 0.03);
        for (let k = 0; k < 3; k++) { tube(ctx, J[k][0], J[k][1], J[k + 1][0], J[k + 1][1], wid[k], wid[k + 1] ?? wid[k] * 0.85); ctx.fill(); }
        ctx.strokeStyle = col(S.light, 0.35); ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); J.forEach((q, k) => k ? ctx.lineTo(q[0] - 5, q[1]) : ctx.moveTo(q[0] - 5, q[1])); ctx.stroke();
        ctx.strokeStyle = col(S.dark, 0.3); ctx.lineWidth = 1.6; for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(J[k][0] - 6, J[k][1]); ctx.lineTo(J[k][0] + 6, J[k][1]); ctx.stroke(); }
        if (back) { ctx.fillStyle = 'rgba(200,170,150,0.55)'; ellipse(ctx, px - Math.cos(ang) * 6, py - Math.sin(ang) * 6, 5.5, 4, ang); ctx.fill(); }
    });
    // thumb
    { const c = clamp(curl * 0.8), a1 = -2.3 + c * 0.9; let px = -44, py = 10; const L1 = 38, L2 = 32;
        const qx = px + Math.cos(a1) * L1, qy = py + Math.sin(a1) * L1; ctx.fillStyle = S.base; tube(ctx, px, py, qx, qy, 15, 12); ctx.fill();
        const a2 = a1 + 0.5 + c * 0.6, rx = qx + Math.cos(a2) * L2, ry = qy + Math.sin(a2) * L2; ctx.fillStyle = shade(S.base, 0.1); tube(ctx, qx, qy, rx, ry, 12, 10); ctx.fill(); }
    // knuckle highlights / tendon lines on the back
    if (back) { ctx.strokeStyle = col(S.light, 0.25); ctx.lineWidth = 3; F.forEach(([fx_, fy]) => { ctx.beginPath(); ctx.moveTo(fx_ * 0.6, 40); ctx.lineTo(fx_, fy + 8); ctx.stroke(); }); }
    ctx.restore();
}
// ---------------------------------------------------------------- the laugh driver
// Builds an expression from a laugh voice's envelope: jaw, smile, cheeks, squint, shoulders, head kick on every
// syllable; the fear layer stays on top (brows knotted, eyes widening in the gaps, tears).
function laughEx(t, voice, o = {}) {
    const env = o.env || ((tt) => E(voice, tt, 0.03));
    const v = clamp(env(t) * (o.gain ?? 1.15)), vs = Es(voice, t, 0.16, 0.03);
    const syl = (o.sylList || sylls(voice === 'lm' ? 'lm' : 'lf', t - 1, t + 0.1));
    const kick = pulses(syl, t, 0.09, 0.025);
    const fear = o.fear ?? 0.8;
    const base = o.base ?? 0.5;
    const jaw = clamp(base * 0.15 + v * 0.95);
    const gap = clamp(1 - vs * 1.6);     // between bursts
    return {
        jaw, smile: clamp(0.55 + 0.4 * vs + (o.smile ?? 0)), cheek: clamp(0.35 + 0.6 * vs), squint: clamp(0.25 + 0.6 * v - fear * 0.25 * gap),
        browIn: clamp(fear * (0.65 + 0.35 * gap)), browUp: fear * 0.3 * gap, open: 0.9 + fear * 0.35 * gap, wide: fear * 0.4 * gap,
        flare: kick, shoulders: clamp(vs * 0.7 + kick * 0.4), breath: Math.sin(t * 2.2) * 0.4 - vs * 0.5,
        pitch: -kick * 0.9 - vs * 0.4, roll: (o.roll ?? 0.03) * Math.sin(t * 1.3) + kick * 0.012 * (o.side ?? 1),
        tear: o.tear ?? 0.8, stream: o.stream ?? 0.8, lookX: fbm(t * 1.6, 5) * 0.3 + (o.lookX ?? 0), lookY: -0.2 * vs + (o.lookY ?? 0), sweat: o.sweat ?? 0.3,
        yaw: (o.yaw ?? 0) + fbm(t * 0.8, 9) * 0.05,
    };
}
// a held-back, silent laugh (spasms on a list of times, lips pressed, then breaking open)
function suppressedEx(t, times, o = {}) {
    const k = pulses(times, t, 0.11, 0.02), fear = o.fear ?? 1;
    return { jaw: k * 0.25, smile: 0.55 + 0.25 * k, cheek: 0.4 + 0.4 * k, squint: 0.2 + 0.3 * k, browIn: 0.85 * fear, browUp: 0.3 * fear, open: 1.1, wide: 0.35 * fear, press: 0.6 * (1 - k), teethOnly: k * 0.8,
        shoulders: k * 0.6, flare: k, pitch: -k * 0.6, tear: o.tear ?? 0.9, stream: o.stream ?? 0.6, lookX: fbm(t * 1.3, 2) * 0.35, sweat: 0.4, roll: 0.02 * Math.sin(t * 1.7) };
}
// blink schedule: a blink every ~3 s, deterministic
function blinkAt(t, seed = 1, rate = 3.2) { const ph = (t + hash(seed) * rate) % rate; return ph < 0.13 ? Math.sin(ph / 0.13 * Math.PI) : 0; }
// tremor offset for heads and hands (kuru tremor: irregular, 4-8 Hz, worse with intent)
function tremor(t, k = 1, seed = 1) { return { x: (fbm(t * 6.5, seed) * 0.7 + Math.sin(t * 37 + seed) * 0.3) * 6 * k, y: (fbm(t * 7.1, seed + 3) * 0.7 + Math.sin(t * 41 + seed) * 0.3) * 5 * k, r: fbm(t * 5.3, seed + 9) * 0.02 * k }; }
