// ============================================================================
// COTARD SYNDROME · faces. A new head rig for this film (no persona or face code is reused from another episode).
//
// The head is a stack of horizontal elliptical rings (crown to chin). Every ring is rotated in 3D (yaw, pitch, roll)
// and projected; the silhouette is the convex hull of the projected rings, so a 3/4 view really turns: the jaw and
// chin swing toward the view, the far cheek tucks behind the near one, the features ride the surface and foreshorten
// with its normal. Features are drawn in their own local frames on top: almond eyes (lid crease, lash line, lid
// shadow on the eyeball, iris with fibres, limbal ring, pupil, two catchlights), soft painted nose (shadow plane,
// alar wings, tip light), sculpted lips (cupid's bow, lower-lip light), brows as tapered hair strokes.
// Shading: base, a light-side highlight, a form shadow on the far side, cheek blush, a rim light on the key side,
// ink outline (house style: dark brown, never black).
//
// Reference units at s = 1: eye line y = 0, chin y ~ 178, crown y ~ -205; z points at the viewer.
// Expression channels (ex): yaw pitch roll | open blink lookX lookY squint wide | browUp browIn browDown |
//   smile sad jaw press pout | tear pallor hollow ghost (0..1: the delusion's look: drained, blue-grey, glassy)
// ============================================================================
'use strict';
const CS_INK = '#2a1610';
const CS_SKIN = {
    elise: { base: '#efcdb6', light: '#fbe6d6', dark: '#a8705a', shadow: '#c48e78', blush: '#e89a8e', lip: '#c4706e', lipL: '#de9590', lipD: '#8e4648', brow: '#3a2418' },
    mom:   { base: '#e6be9f', light: '#f7dcc6', dark: '#9a6448', shadow: '#b98468', blush: '#dc907c', lip: '#b46a62', lipL: '#cc8a80', lipD: '#7e4440', brow: '#5a4030' },
    doc:   { base: '#d9ad90', light: '#f0d0b8', dark: '#8a5a40', shadow: '#ae7c60', blush: '#cf8a76', lip: '#a8695e', lipL: '#bd8274', lipD: '#6e3e36', brow: '#6a625a' },
};
// personas. Identity markers: Elise = long dark-chestnut waves with a side part, a thin gold hair pin, grey-green eyes,
// a beauty mark under the left eye; Mom (Helen) = warm brown hair with grey streaks in a soft low bun, kind brown
// eyes, small pearl studs; the doctor = salt-and-pepper side parting, thin rimless glasses, a trimmed grey beard line.
const CS_PERS = {
    elise: { name: 'Elise', skin: CS_SKIN.elise, w: 0.94, jaw: 0.9, chin: 1.0, eyeS: 1.32, eyeX: 0.98, eyeTilt: 0.05, iris: '#6f8a7a', irisD: '#33473f',
        browT: 0.75, browArch: 1.0, noseW: 0.82, noseL: 0.9, lipW: 1.0, lipT: 1.28, female: true, lashes: 1.0, mole: [1, 0.34], freckles: 0.25, age: 0,
        hair: 'waves', hairCol: '#4a2a1c', hairHi: '#9a6446', hairD: '#1e0f0a', pin: '#d8b060', seed: 11 },
    mom: { name: 'Helen', skin: CS_SKIN.mom, w: 0.97, jaw: 0.95, chin: 0.98, eyeS: 1.16, eyeX: 1.0, eyeTilt: -0.02, iris: '#6a4a30', irisD: '#2e1c10',
        browT: 0.85, browArch: 0.8, noseW: 0.95, noseL: 1.0, lipW: 1.0, lipT: 0.95, female: true, lashes: 0.75, age: 0.45, freckles: 0, pearl: true,
        hair: 'bun', hairCol: '#7a5640', hairHi: '#c0a088', hairD: '#3a2618', grey: 0.35, seed: 23 },
    doc: { name: 'Dr. Weiss', skin: CS_SKIN.doc, w: 1.02, jaw: 1.12, chin: 1.06, eyeS: 1.04, eyeX: 1.02, eyeTilt: 0.0, iris: '#4e6070', irisD: '#1e2a36',
        browT: 1.2, browArch: 0.55, noseW: 1.08, noseL: 1.08, lipW: 1.02, lipT: 0.78, female: false, lashes: 0.4, age: 0.55, freckles: 0, glasses: true, beard: 0.55,
        hair: 'short', hairCol: '#4e4944', hairHi: '#a8a29a', hairD: '#24201c', grey: 0.55, seed: 37 },
};
const CS_EX0 = { yaw: 0, pitch: 0, roll: 0, open: 1, blink: 0, lookX: 0, lookY: 0, squint: 0, wide: 0, browUp: 0, browIn: 0, browDown: 0,
    smile: 0, sad: 0, jaw: 0, press: 0, pout: 0, tear: 0, pallor: 0, hollow: 0, ghost: 0, breath: 0,
    // V2 acting channels (L = the screen-left side of the face, R = screen-right; all additive to the shared ones):
    //   browUpL/R browInL/R browDownL/R | lidL/R (extra lid close) squintL/R wideL/R lidLow (lower lids rise) pupil wet |
    //   smileL/R sadL/R tense (lips thin and tight) trem (lip tremble) oh (round gasp) chin (mentalis dimpling) cheek (Duchenne) |
    //   swallow (0..1 phase of a swallow) neckT (neck cords) hairLag hairLift (hair follow-through, head units) flare (nostrils)
    browUpL: 0, browUpR: 0, browInL: 0, browInR: 0, browDownL: 0, browDownR: 0, lidL: 0, lidR: 0, squintL: 0, squintR: 0, wideL: 0, wideR: 0,
    lidLow: 0, pupil: 0, wet: 0, smileL: 0, smileR: 0, sadL: 0, sadR: 0, tense: 0, trem: 0, oh: 0, chin: 0, cheek: 0, swallow: 0, neckT: 0,
    hairLag: 0, hairLift: 0, flare: 0 };
// light rig: x = key direction across the face (-1 from screen left .. +1 from screen right), k = key strength
const CS_LT = {
    sun:   { x: 0.6, y: -0.3, key: '#ffe2bc', amb: '#6a5246', rim: '#ffd9a8', rimK: 0.9, k: 1.0, warm: 1 },
    sunL:  { x: -0.6, y: -0.3, key: '#ffe2bc', amb: '#6a5246', rim: '#ffd9a8', rimK: 0.9, k: 1.0, warm: 1 },
    cold:  { x: 0.55, y: -0.2, key: '#d6e2ee', amb: '#36404e', rim: '#b8d4f0', rimK: 0.8, k: 0.9, warm: 0 },
    coldL: { x: -0.55, y: -0.2, key: '#d6e2ee', amb: '#36404e', rim: '#b8d4f0', rimK: 0.8, k: 0.9, warm: 0 },
    clinic:{ x: -0.4, y: -0.5, key: '#f2f0ea', amb: '#4a4c52', rim: '#e6eef6', rimK: 0.6, k: 0.95, warm: 0.4 },
    mirror:{ x: 0.75, y: -0.15, key: '#ffe6c4', amb: '#4a3a36', rim: '#ffe0b0', rimK: 1.1, k: 1.0, warm: 1 },
};
// ---------------------------------------------------------------- helpers
function csHex(a) { return '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''); }
function csMix(a, b, u) { return csHex(mix(a, b, clamp(u))); }
function csA(c, a) { return col(c, clamp(a)); }
// the "ghost" look (her perception): desaturate toward blue-grey, lift, cool
function csGhostCol(c, g) { if (g <= 0) return c; const v = hex2rgb(c), l = 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2]; const tgt = [l * 0.88 + 14, l * 0.93 + 16, l * 0.95 + 20]; return csHex(v.map((x, i) => lerp(x, tgt[i], g))); }
function csSkin(P, ex) {
    const S = P.skin, g = clamp(Math.max(ex.ghost || 0, (ex.pallor || 0) * 0.7)), o = {};
    for (const k in S) o[k] = csGhostCol(S[k], g);
    if (g > 0) { o.lip = csMix(o.lip, '#9aa0b0', g * 0.65); o.lipL = csMix(o.lipL, '#b4bac8', g * 0.6); o.blush = csMix(o.blush, o.base, g * 0.8); }
    return o;
}
function lgr(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); for (const [o, c] of stops) g.addColorStop(clamp(o), c); return g; }
function rgr(ctx, x, y, r0, r1, stops) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); for (const [o, c] of stops) g.addColorStop(clamp(o), c); return g; }
// smooth closed / open curve through points (Catmull-Rom as cubic Beziers)
function csCurve(ctx, pts, closed = true, tension = 0.5, move = true) {
    const n = pts.length; if (n < 2) return;
    const P = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
    if (move) ctx.moveTo(pts[0][0], pts[0][1]);
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
        const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), k = tension / 3;
        ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]);
    }
    if (closed) ctx.closePath();
}
function csHull(pts) {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    up.pop(); lo.pop(); return lo.concat(up);
}
// resample a closed polygon to n points evenly spaced along its length (smooth outlines from hull corners)
function csResample(poly, n) {
    const L = [0]; for (let i = 1; i <= poly.length; i++) { const a = poly[i - 1], b = poly[i % poly.length]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const tot = L[L.length - 1], out = []; let j = 0;
    for (let k = 0; k < n; k++) { const d = tot * k / n; while (L[j + 1] < d) j++; const u = (d - L[j]) / (L[j + 1] - L[j] || 1), a = poly[j], b = poly[(j + 1) % poly.length]; out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u)]); }
    return out;
}
// ---------------------------------------------------------------- the head model
// rings: [y, half-width, half-depth, z-centre]
const CS_RINGS = [[-206, 4, 6, -12], [-198, 52, 58, -12], [-180, 88, 98, -14], [-150, 112, 124, -14], [-115, 123, 134, -12], [-75, 127, 138, -9], [-35, 127, 136, -5],
    [0, 126, 130, 0], [32, 123, 122, 5], [62, 114, 108, 12], [90, 100, 92, 19], [114, 80, 74, 26], [134, 56, 56, 33], [149, 36, 40, 38], [158, 17, 24, 42], [162, 4, 8, 44]];
function csRingAt(y, P) {
    const R = CS_RINGS; let i = 0; while (i < R.length - 2 && R[i + 1][0] < y) i++;
    const a = R[i], b = R[i + 1], p0 = R[Math.max(0, i - 1)], p3 = R[Math.min(R.length - 1, i + 2)], u = clamp((y - a[0]) / (b[0] - a[0])), jaw = y > 60 ? lerp(1, P.jaw, smooth((y - 60) / 60)) : 1;
    const cr = k => { const v0 = p0[k], v1 = a[k], v2 = b[k], v3 = p3[k], u2 = u * u, u3 = u2 * u; return 0.5 * (2 * v1 + (-v0 + v2) * u + (2 * v0 - 5 * v1 + 4 * v2 - v3) * u2 + (-v0 + 3 * v1 - 3 * v2 + v3) * u3); };
    return { w: Math.max(0.5, cr(1)) * P.w * jaw, d: Math.max(0.5, cr(2)), c: cr(3) };
}
function csSurfZ(x, y, P, dz = 0) { const r = csRingAt(y, P); return r.c + r.d * Math.sqrt(Math.max(0, 1 - (x / r.w) ** 2)) + dz; }
function csRot(ex) {
    const cy = Math.cos(ex.yaw), sy = Math.sin(ex.yaw), cp = Math.cos(ex.pitch), sp = Math.sin(ex.pitch), cr = Math.cos(ex.roll), sr = Math.sin(ex.roll);
    const PY = 40, PZ = -10;   // pitch pivot (roughly the top of the neck)
    return (x, y, z) => {
        const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
        const yy = y - PY, zz = z1 - PZ, y2 = yy * cp + zz * sp + PY, z2 = -yy * sp + zz * cp + PZ;
        return [x1 * cr - y2 * sr, x1 * sr + y2 * cr, z2];
    };
}
// foreshortening of a surface patch at (x,y): how much it faces the viewer after rotation
function csFace(x, y, P, ex) {
    const r = csRingAt(y, P), z = csSurfZ(x, y, P); let nx = x / (r.w * r.w), nz = (z - r.c) / (r.d * r.d); const L = Math.hypot(nx, nz) || 1; nx /= L; nz /= L;
    const nz2 = -nx * Math.sin(ex.yaw) + nz * Math.cos(ex.yaw); return clamp(nz2, 0.08, 1) * clamp(Math.cos(ex.pitch * 0.8), 0.6, 1);
}
function csOutline(P, ex, rot) {
    const pts = [];
    for (let y = -206; y <= 162; y += 6) { const r = csRingAt(y, P); for (let k = 0; k < 40; k++) { const a = k / 40 * TAU; pts.push(rot(r.w * Math.cos(a), y, r.c + r.d * Math.sin(a))); } }
    return csResample(csHull(pts.map(p => [p[0], p[1]])), 120);
}
// ---------------------------------------------------------------- the whole head
// o: { hairFront: true, noHair, back (draw only the back hair), front (only front hair), clipFace }
function csHead(ctx, x, y, s, P, exIn, Lt, t = 0, o = {}) {
    const ex = Object.assign({}, CS_EX0, exIn || {}), S = csSkin(P, ex), rot = csRot(ex), out = csOutline(P, ex, rot);
    const g = clamp(ex.ghost || 0);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const F = { P, ex, S, rot, out, s, t, Lt, g, lx: Lt.x * Math.cos(ex.yaw) - 0.0, ocx: out.reduce((a, p) => a + p[0], 0) / out.length };
    // stages: hb = hair behind the head, nk = neck + far ear, fc = face + near ear, hf = hair in front (+ glasses)
    const st = o.stages || (o.only === 'back' ? 'hb,nk' : o.only === 'front' ? 'hf' : o.only === 'hairback' ? 'hb' : 'hb,nk,fc,hf');
    if (st.includes('hb') && !o.noHair) csHairBack(ctx, F);
    if (st.includes('nk')) { if (!o.noNeck) csNeck(ctx, F); csEars(ctx, F, -1); }
    if (st.includes('fc')) {
        csSkinPass(ctx, F);
        csEyes(ctx, F); csBrows(ctx, F); csNose(ctx, F); csMouth(ctx, F);
        csEars(ctx, F, 1);
        if (P.beard) csBeard(ctx, F);
        csOutlineInk(ctx, F);
    }
    if (!st.includes('hf')) { ctx.restore(); return F; }
    if (!o.noHair) csHairFront(ctx, F);
    if (P.glasses) csGlasses(ctx, F);
    if (ex.tear > 0) csTears(ctx, F);
    ctx.restore();
    return F;
}
function csPath(ctx, pts) { ctx.beginPath(); csCurve(ctx, pts, true, 0.5); }
// ---------------------------------------------------------------- neck (behind the head)
function csNeck(ctx, F) {
    const { P, ex, S, rot } = F, nw = P.female ? 50 : 62, top = rot(0, 110, -20), bx = Math.sin(ex.yaw) * 8;
    const tx = top[0] * 0.55 + bx, L = 270;
    ctx.save();
    ctx.beginPath();
    // V3: a slimmer neck: the sides draw in a touch under the jaw and only flare a little into the trapezius at the base
    // (the old base flared by 30 and read as a funnel); the collar / neckline covers the base
    const fl = P.female ? 12 : 22, pin = P.female ? 3 : 1;
    ctx.moveTo(tx - nw, 90); ctx.bezierCurveTo(tx - nw + pin, 170, tx - nw + pin, 215, -nw - fl, L); ctx.lineTo(nw + fl, L);
    ctx.bezierCurveTo(tx + nw - pin, 215, tx + nw - pin, 170, tx + nw, 90); ctx.closePath();
    ctx.fillStyle = lgr(ctx, -nw - 20, 0, nw + 20, 0, F.lx > 0 ? [[0, S.shadow], [0.45, S.base], [1, S.light]] : [[0, S.light], [0.55, S.base], [1, S.shadow]]);
    ctx.fill();
    // the jaw's shadow on the neck
    ctx.save(); ctx.clip();
    const jy = 150 + ex.pitch * 60;
    ctx.fillStyle = lgr(ctx, 0, jy - 10, 0, jy + 70, [[0, csA(S.dark, 0.55)], [1, csA(S.dark, 0)]]); ctx.fillRect(-200, jy - 20, 400, 100);
    if (P.female) { ctx.strokeStyle = csA(S.dark, 0.25); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx - 14, 230); ctx.quadraticCurveTo(tx - 4, 250, tx - 30, 262); ctx.stroke(); }
    // V2: the swallow: the larynx rises and drops back (a soft bump of light with its shadow under it)
    const swl = clamp(ex.swallow || 0), up = Math.sin(swl * Math.PI);
    if (up > 0.01 && P.female) { const ly = 214 - 22 * up;   // V3: no lump on a woman's throat: a faint soft crease rides up and back
        ctx.save(); ctx.filter = 'blur(3px)'; ctx.strokeStyle = csA(S.dark, 0.14 * up); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(tx - 12, ly); ctx.quadraticCurveTo(tx, ly + 5, tx + 12, ly); ctx.stroke(); ctx.restore(); }
    else if (up > 0.01) { const ly = 206 - 30 * up, lw = 19;
        ctx.fillStyle = csA(S.dark, 0.22 * up); ellipse(ctx, tx + 2, ly + lw * 0.9, lw * 1.1, lw * 0.55); ctx.fill();
        ctx.fillStyle = csA(S.light, 0.45 * up); ellipse(ctx, tx, ly, lw, lw * 0.75); ctx.fill();
        ctx.strokeStyle = csA(S.dark, 0.18 * up); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx - lw, ly - 6); ctx.quadraticCurveTo(tx, ly - lw * 1.1, tx + lw, ly - 6); ctx.stroke(); }
    // neck cords (sternocleidomastoid) under strain
    const nt = clamp(ex.neckT || 0); if (nt > 0.02) { for (const sd of [-1, 1]) { ctx.strokeStyle = csA(S.dark, 0.22 * nt); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(tx + sd * (nw - 8), 120); ctx.quadraticCurveTo(tx + sd * 22, 200, tx + sd * 8, 262); ctx.stroke();
        ctx.strokeStyle = csA(S.light, 0.3 * nt); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx + sd * (nw - 16), 124); ctx.quadraticCurveTo(tx + sd * 14, 200, tx + sd * 2, 262); ctx.stroke(); } }
    ctx.restore();
    ctx.strokeStyle = CS_INK; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(tx - nw, 100); ctx.bezierCurveTo(tx - nw + pin, 170, tx - nw + pin, 215, -nw - fl, L);
    ctx.moveTo(tx + nw, 100); ctx.bezierCurveTo(tx + nw - pin, 170, tx + nw - pin, 215, nw + fl, L); ctx.stroke();
    ctx.restore();
}
// ---------------------------------------------------------------- ears: drawn when that side turns toward us (side=-1 far, +1 near)
function csEars(ctx, F, pass) {
    const { P, ex, S, rot } = F;
    for (const sd of [-1, 1]) {
        const facing = -sd * Math.sin(ex.yaw);         // > 0: this ear turns toward the viewer (yaw > 0 turns the face to screen right)
        const near = facing > 0.18; if ((pass === 1) !== near) continue;
        if (P.hair === 'waves') continue;   // under her hair
        const r = csRingAt(30, P), p = rot(sd * r.w * 0.97, 30, r.c - 8), q = rot(sd * r.w * 0.97, 78, r.c - 14);
        const ew = 10 + 14 * clamp(Math.max(0, facing) * 1.6);
        ctx.save(); ctx.translate(p[0], (p[1] + q[1]) / 2); ctx.rotate(ex.roll);
        ctx.beginPath(); ctx.ellipse(sd * ew * 0.3, 0, ew * 0.55, 25, 0, 0, TAU);
        ctx.fillStyle = lgr(ctx, 0, -30, 0, 30, [[0, S.base], [1, S.shadow]]); ctx.fill();
        ctx.strokeStyle = CS_INK; ctx.lineWidth = 2.6; ctx.stroke();
        ctx.strokeStyle = csA(S.dark, 0.6); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sd * ew * 0.38, 2, ew * 0.28, -1.2, 1.4); ctx.stroke();
        if (P.pearl) { ctx.fillStyle = rgr(ctx, sd * ew * 0.3 - 2, 28, 1, 7, [[0, '#ffffff'], [0.5, '#ece6dc'], [1, '#a89c90']]); ellipse(ctx, sd * ew * 0.3, 30, 5.5, 5.5); ctx.fill(); }
        ctx.restore();
    }
}
// ---------------------------------------------------------------- skin: base, light, form shadow, blush, rim
function csSkinPass(ctx, F) {
    const { P, ex, S, out, rot, Lt, g } = F, lx = clamp(Lt.x * 0.9 - Math.sin(ex.yaw) * 0.5, -1, 1);
    csPath(ctx, out); ctx.fillStyle = S.base; ctx.fill();
    ctx.save(); csPath(ctx, out); ctx.clip();
    // key-side light and far-side form shadow
    const xs = out.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    const lightX = cx + lx * hw * 0.55, darkX = cx - lx * hw * 1.05;
    ctx.fillStyle = rgr(ctx, lightX, -10, 10, hw * 1.4, [[0, csA(S.light, 0.75 * Lt.k)], [0.55, csA(S.light, 0.25)], [1, csA(S.light, 0)]]); ctx.fillRect(-300, -300, 600, 600);
    ctx.fillStyle = lgr(ctx, lightX, 0, darkX, 0, [[0, csA(S.shadow, 0)], [0.45, csA(S.shadow, 0.0)], [0.8, csA(S.shadow, 0.38)], [1, csA(S.dark, 0.5)]]); ctx.fillRect(-300, -300, 600, 600);
    // under-jaw and temple shading, forehead light
    const chin = rot(0, 156, csSurfZ(0, 156, P));
    ctx.fillStyle = rgr(ctx, chin[0], chin[1] + 30, 10, 110, [[0, csA(S.shadow, 0.35)], [1, csA(S.shadow, 0)]]); ctx.fillRect(-300, 40, 600, 300);
    const fh = rot(0, -120, csSurfZ(0, -120, P));
    ctx.fillStyle = rgr(ctx, fh[0] + lx * 20, fh[1], 5, 110, [[0, csA(S.light, 0.3 * (1 - g * 0.5))], [1, csA(S.light, 0)]]); ctx.fillRect(-300, -300, 600, 600);
    // eye sockets (deeper when ill / hollow)
    const hol = clamp((ex.hollow || 0) + g * 0.5);
    for (const sd of [-1, 1]) {
        const ex0 = sd * 52 * P.eyeX, e = rot(ex0, 4, csSurfZ(ex0, 4, P)), f = csFace(ex0, 0, P, ex);
        ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(ex.roll); ctx.scale(f, 1);
        ctx.fillStyle = rgr(ctx, 0, 2, 4, 48, [[0, csA(csMix(S.shadow, '#6a6a8a', hol * 0.6), 0.22 + 0.4 * hol)], [1, csA(S.shadow, 0)]]); ellipse(ctx, 0, 4, 52, 40); ctx.fill();
        if (hol > 0.05) { ctx.fillStyle = csA(csMix(S.dark, '#4a4e70', 0.5), 0.3 * hol); ellipse(ctx, 6 * sd * 0, 22, 34, 12); ctx.fill(); }
        // cheek blush (warm life; gone in the ghost)
        const cb = rot(sd * 66, 58, csSurfZ(sd * 66, 58, P)), cf = csFace(sd * 66, 58, P, ex);
        ctx.restore();
        ctx.save(); ctx.translate(cb[0], cb[1]); ctx.scale(cf, 1);
        ctx.fillStyle = rgr(ctx, 0, 0, 2, 44, [[0, csA(S.blush, 0.34 * (1 - g) + 0.12 * (ex.smile || 0))], [1, csA(S.blush, 0)]]); ellipse(ctx, 0, 0, 46, 34); ctx.fill();
        ctx.restore();
    }
    const chk = clamp((ex.cheek || 0) + Math.max(0, ex.smile || 0) * 0.35);
    if (chk > 0.02) for (const sd of [-1, 1]) { const ax = sd * 62, ay = 50 - chk * 10, a = rot(ax, ay, csSurfZ(ax, ay, P)), af = csFace(ax, ay, P, ex);
        ctx.save(); ctx.translate(a[0], a[1]); ctx.scale(af, 1);
        ctx.fillStyle = rgr(ctx, -sd * 4, -6, 2, 40, [[0, csA(S.light, 0.4 * chk * (1 - g * 0.6))], [1, csA(S.light, 0)]]); ellipse(ctx, 0, -4, 40, 26); ctx.fill();
        ctx.fillStyle = csA(S.shadow, 0.16 * chk); ctx.beginPath(); ctx.ellipse(0, 20, 34, 8, 0, 0, Math.PI); ctx.fill();
        ctx.restore();
        const e = rot(sd * 86 * P.eyeX, 6, csSurfZ(sd * 86, 6, P)); ctx.strokeStyle = csA(S.dark, 0.16 * chk); ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(e[0], e[1] + k * 7); ctx.lineTo(e[0] + sd * 12, e[1] + k * 10 - 2); ctx.stroke(); } }
    // freckles and the beauty mark
    if (P.freckles > 0) { const r = rngFrom(P.seed * 7); for (let i = 0; i < 26; i++) { const fx = (r() - 0.5) * 110, fy = 38 + r() * 28 + Math.abs(fx) * 0.05; const p = rot(fx, fy, csSurfZ(fx, fy, P)); ctx.fillStyle = csA(S.dark, P.freckles * (0.2 + 0.25 * r()) * (1 - g * 0.7)); ellipse(ctx, p[0], p[1], 1.6 + r(), 1.4 + r() * 0.8); ctx.fill(); } }
    if (P.mole) { const mx = P.mole[0] * 60 * P.eyeX, my = 30 + P.mole[1] * 30, p = rot(mx, my, csSurfZ(mx, my, P)); ctx.fillStyle = csA('#4a2a20', 0.75 * (1 - g * 0.5)); ellipse(ctx, p[0], p[1], 2.8, 2.6); ctx.fill(); }
    // age: soft nasolabial folds and under-eye lines
    if (P.age > 0) {
        ctx.strokeStyle = csA(S.dark, 0.32 * P.age); ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        for (const sd of [-1, 1]) { const a = rot(sd * 24, 72, csSurfZ(sd * 24, 72, P) + 6), b = rot(sd * 40, 112, csSurfZ(sd * 40, 112, P)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(a[0] + sd * 16, (a[1] + b[1]) / 2, b[0], b[1]); ctx.stroke();
            const u = rot(sd * 50 * P.eyeX, 24, csSurfZ(sd * 50, 24, P)); ctx.beginPath(); ctx.moveTo(u[0] - 16, u[1]); ctx.quadraticCurveTo(u[0], u[1] + 6, u[0] + 16, u[1]); ctx.stroke(); }
        const fh2 = rot(0, -95, csSurfZ(0, -95, P)); ctx.strokeStyle = csA(S.dark, 0.2 * P.age); for (const dy of [0, 13]) { ctx.beginPath(); ctx.moveTo(fh2[0] - 40, fh2[1] + dy); ctx.quadraticCurveTo(fh2[0], fh2[1] + dy - 5, fh2[0] + 40, fh2[1] + dy); ctx.stroke(); }
    }
    if (P.boy) adSkinExtra(ctx, F, lx);
    // rim light on the key side
    ctx.lineWidth = 16; ctx.strokeStyle = lgr(ctx, darkX, 0, cx + lx * hw * 1.05, 0, [[0, csA(Lt.rim, 0)], [0.7, csA(Lt.rim, 0)], [1, csA(Lt.rim, 0.75 * Lt.rimK)]]);
    csPath(ctx, out); ctx.stroke();
    ctx.restore();
}
function csOutlineInk(ctx, F) {
    const { out, g } = F;
    ctx.save(); csPath(ctx, out); ctx.strokeStyle = csA(csMix(CS_INK, '#2a3040', g), 1); ctx.lineWidth = 3.6; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
}
// ---------------------------------------------------------------- eyes
function csEyes(ctx, F) {
    const { P, ex, rot, t } = F;
    for (const sd of [-1, 1]) {
        const x0 = sd * 52 * P.eyeX, z0 = csSurfZ(x0, 0, P) - 4, c = rot(x0, 0, z0), f = csFace(x0, 0, P, ex);
        ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(ex.roll); ctx.scale((P.boy ? 0.5 + 0.5 * f : f) * P.eyeS, P.eyeS * clamp(Math.cos(ex.pitch), 0.7, 1));
        F.eyeK = clamp((P.boy ? 0.5 + 0.5 * f : f) / clamp(Math.cos(ex.pitch), 0.7, 1), 0.6, 1.15);
        csEye(ctx, F, sd);
        ctx.restore();
    }
}
// one eye in its local frame: +x toward the temple on the right eye; sd = -1 left, +1 right (mirrored)
function csEye(ctx, F, sd) {
    const { P, ex, S, Lt, g, t } = F;
    const kS = sd < 0 ? 'L' : 'R', lY = clamp(ex.lookY || 0, -1, 1), wd = (ex.wide || 0) + (ex['wide' + kS] || 0);
    const gazeLid = lY > 0 ? 1 - 0.32 * lY : 1 + 0.08 * -lY;   // the upper lid follows the eye down (and a little up)
    const blink = clamp((ex.blink || 0) + (ex['lid' + kS] || 0)), open = clamp((ex.open ?? 1) * gazeLid * (1 - blink) + wd * 0.25, 0, 1.3);
    const sq = clamp((ex.squint || 0) + (ex['squint' + kS] || 0) + (ex.smile || 0) * 0.6 + (ex.cheek || 0) * 0.35), ew = 31, tilt = P.eyeTilt;
    // corners: inner (toward the nose) and outer
    const ix = -sd * ew, ox = sd * ew, iy = 3, oy = -2 - tilt * 30;
    const topH = 15.5 * open * (1 - sq * 0.2), botH = Math.max(1.5, 10 * (1 - sq * 0.6) + 1 - clamp(ex.lidLow || 0) * 4.5);
    const lidPeak = sd * 4;   // the upper lid peaks slightly toward the outer side
    const up = [[ix, iy], [ix * 0.62 + lidPeak, iy - topH * 0.8], [lidPeak, (iy + oy) / 2 - topH * 1.02], [ox * 0.6 + lidPeak, oy - topH * 0.78], [ox, oy]];
    const dn = [[ox, oy], [ox * 0.5, oy + botH * 0.95], [0, (iy + oy) / 2 + botH * 1.05], [ix * 0.55, iy + botH * 0.7], [ix, iy]];
    const eyePath = c => { c.beginPath(); c.moveTo(ix, iy); csCurve(c, up.slice(1), false, 0.6, false); csCurve(c, dn.slice(1), false, 0.6, false); c.closePath(); };
    // crease above the lid
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const cr = topH + 10 + 6 * (1 - open);
    ctx.strokeStyle = csA(S.dark, 0.45); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(ix * 0.7, iy - cr * 0.55); ctx.quadraticCurveTo(lidPeak, (iy + oy) / 2 - cr - 2, ox * 0.92, oy - cr * 0.55); ctx.stroke();
    // lid skin above the eye (soft shadow)
    ctx.fillStyle = csA(S.shadow, 0.3); ctx.beginPath(); ctx.moveTo(ix, iy); csCurve(ctx, up.slice(1), false, 0.6, false); ctx.quadraticCurveTo(lidPeak, (iy + oy) / 2 - cr - 4, ix, iy); ctx.fill();
    if (open > 0.06) {
        ctx.save(); eyePath(ctx); ctx.clip();
        // sclera, shaded under the lid
        const scl = csMix('#f6f0ea', '#dfe6ee', g * 0.6);
        ctx.fillStyle = lgr(ctx, 0, -topH - 2, 0, botH + 4, [[0, csMix(scl, S.dark, 0.45)], [0.45, scl], [1, csMix(scl, S.shadow, 0.25)]]); ctx.fillRect(-60, -40, 120, 80);
        ctx.fillStyle = lgr(ctx, -sd * ew, 0, sd * ew, 0, [[0, csA('#d8a8a0', 0.35)], [0.25, csA('#d8a8a0', 0)], [0.8, csA('#000', 0)], [1, csA(S.shadow, 0.3)]]); ctx.fillRect(-60, -40, 120, 80);
        // iris + pupil
        // (the eye's frame is foreshortened on the far side of a turned head: keep the iris round and both irises parallel,
        //  with a hint of convergence so the eyes focus on something instead of staring through it)
        const ek = F.eyeK || 1, ir = P.boy ? 14.6 : 13.6, lx = (clamp(ex.lookX || 0, -1, 1) * (P.boy ? 10 : 11) - sd * (0.9 + 1.6 * clamp(ex.verge || 0))) / Math.pow(ek, 0.5), ly = clamp(ex.lookY || 0, -1, 1) * 6 - 1;
        ctx.translate(lx, ly); ctx.scale(1 / Math.pow(ek, 0.75), 1); ctx.translate(-lx, -ly);
        const irisC = csMix(P.iris, '#9aa6b4', g * 0.75), irisD = csMix(P.irisD, '#4a5462', g * 0.6);
        ctx.fillStyle = rgr(ctx, lx, ly, 1, ir, [[0, csMix(irisC, '#ffffff', 0.18)], [0.55, irisC], [0.88, irisD], [1, csMix(irisD, '#000', 0.4)]]); ellipse(ctx, lx, ly, ir, ir); ctx.fill();
        ctx.strokeStyle = csA(csMix(irisC, '#ffffff', 0.4), 0.35); ctx.lineWidth = 0.9;
        for (let k = 0; k < 22; k++) { const a = k / 22 * TAU + 0.2; ctx.beginPath(); ctx.moveTo(lx + Math.cos(a) * 5.5, ly + Math.sin(a) * 5.5); ctx.lineTo(lx + Math.cos(a + 0.12) * ir * 0.85, ly + Math.sin(a + 0.12) * ir * 0.85); ctx.stroke(); }
        const pr = 5.4 * (1 + wd * 0.1 + (ex.pupil || 0) * 0.32) * (1 - g * 0.15);
        ctx.fillStyle = '#120c0c'; ellipse(ctx, lx, ly, pr, pr); ctx.fill();
        if (window.AD_REFL) window.AD_REFL(ctx, sd, lx, ly, pr, ir, F);
        // the upper lid's shadow across the top of the eyeball
        ctx.fillStyle = lgr(ctx, 0, -topH, 0, -topH + 12, [[0, csA('#1a0e0a', 0.55)], [1, csA('#1a0e0a', 0)]]); ctx.fillRect(-60, -40, 120, 60);
        // catchlights (dimmer, smaller in the ghost: glassy, not alive)
        const cl = 1 - g * 0.55, lsx = Lt.x > 0 ? 1 : -1;
        ctx.fillStyle = csA('#ffffff', 0.92 * cl); ellipse(ctx, lx + lsx * 4.8, ly - 5.2, 3.4, 2.8, -0.4); ctx.fill();
        ctx.fillStyle = csA('#ffffff', 0.55 * cl); ellipse(ctx, lx - lsx * 4.5, ly + 5, 1.6, 1.3); ctx.fill();
        if (g > 0.2) { ctx.fillStyle = csA('#c8d4e4', 0.22 * g); ellipse(ctx, lx, ly, ir, ir); ctx.fill(); }   // a milky film
        if ((ex.tear || 0) > 0) { ctx.fillStyle = csA('#ffffff', 0.4 * ex.tear); ctx.fillRect(-40, botH * 0.3, 80, 6); }
        const wet = clamp((ex.wet || 0) + (ex.tear || 0) * 0.5); if (wet > 0.02) { ctx.fillStyle = csA('#ffffff', 0.5 * wet * cl); ellipse(ctx, lx + lsx * 7, ly + 3, 2.2, 1.6); ctx.fill(); ctx.strokeStyle = csA('#ffffff', 0.45 * wet); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-ew * 0.6, botH * 0.9); ctx.quadraticCurveTo(0, botH * 1.25, ew * 0.6, botH * 0.8); ctx.stroke(); }
        ctx.restore();
    }
    // lash line (upper lid): thick, tapering; outer flick
    const lashW = (P.female ? 3.2 : 2.4) * (0.8 + 0.3 * P.lashes);
    ctx.strokeStyle = csMix('#1c100c', '#3a4050', g * 0.5); ctx.lineWidth = lashW; ctx.beginPath(); ctx.moveTo(ix, iy); csCurve(ctx, up.slice(1), false, 0.6, false); ctx.stroke();
    ctx.lineWidth = lashW * 0.6; ctx.beginPath(); ctx.moveTo(ix * 0.3, iy - topH * 0.95); ctx.lineTo(ix * 0.3, iy - topH * 0.95); ctx.stroke();
    if (P.lashes > 0.5 && open > 0.05) {
        ctx.lineWidth = 1.8; ctx.beginPath();
        for (let k = 0; k < 5; k++) { const u = 0.55 + k * 0.1, px = lerp(lidPeak, ox, u), py = lerp((iy + oy) / 2 - topH, oy, u) - 1; ctx.moveTo(px, py); ctx.quadraticCurveTo(px + sd * 5, py - 5, px + sd * (8 + k * 1.6), py - 6 - k * 0.6); }
        ctx.stroke();
    }
    if (open <= 0.06) {   // closed lid: a soft curve with lashes down
        ctx.strokeStyle = '#1c100c'; ctx.lineWidth = lashW; ctx.beginPath(); ctx.moveTo(ix, iy); ctx.quadraticCurveTo(0, (iy + oy) / 2 + 9, ox, oy); ctx.stroke();
        if (P.lashes > 0.5) { ctx.lineWidth = 1.6; ctx.beginPath(); for (let k = 0; k < 5; k++) { const u = 0.35 + k * 0.13, px = lerp(ix, ox, u), py = lerp(iy, oy, u) + 8 * Math.sin(u * Math.PI); ctx.moveTo(px, py); ctx.lineTo(px + sd * 3, py + 6); } ctx.stroke(); }
    }
    // lower lid
    ctx.strokeStyle = csA(S.dark, 0.42); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(ox * 0.92, oy + 2); csCurve(ctx, dn.slice(1, 4), false, 0.6, false); ctx.stroke();
    ctx.strokeStyle = csA(S.light, 0.6); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(ox * 0.5, oy + botH + 3); ctx.quadraticCurveTo(0, botH + 5, ix * 0.5, iy + botH * 0.8 + 2); ctx.stroke();
}
// ---------------------------------------------------------------- brows
function csBrows(ctx, F) {
    const { P, ex, S, rot, g } = F;
    for (const sd of [-1, 1]) {
        const kS = sd < 0 ? 'L' : 'R', bU = (ex.browUp || 0) + (ex['browUp' + kS] || 0), bI = (ex.browIn || 0) + (ex['browIn' + kS] || 0), bD = (ex.browDown || 0) + (ex['browDown' + kS] || 0);
        const x0 = sd * 54 * P.eyeX - sd * bD * 3, y0 = -38 - bU * 17 + bD * 9, z0 = csSurfZ(x0, y0, P) + 2, c = rot(x0, y0, z0), f = csFace(x0, y0, P, ex);
        const inner = bI * 19 - bD * 9, arch = 7 * P.browArch * (1 - bI * 0.5) + bU * 4, outerDn = bI * 5;
        ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(ex.roll); ctx.scale(f * P.eyeS, P.eyeS);
        const pts = [[-sd * 32, 3 - inner], [-sd * 14, -3 - inner * 0.75 - arch * 0.4], [sd * 6, -arch - 1 - inner * 0.25], [sd * 24, -arch * 0.5 + 2 + outerDn * 0.6], [sd * 38, 8 + outerDn]];
        const th = 6.4 * P.browT;
        const bc = csMix(S.brow, '#5a6070', g * 0.4);
        const bw = i => th * (i === 0 ? 0.62 : i === 1 ? 1 : 1 - (i - 1) / (pts.length - 1) * 0.85);
        const top = pts.map((p, i) => [p[0], p[1] - bw(i) * 0.5]), bot = pts.map((p, i) => [p[0], p[1] + bw(i) * 0.5]).reverse();
        const shape = () => { ctx.beginPath(); csCurve(ctx, top, false, 0.5, true); ctx.lineTo(bot[0][0], bot[0][1]); csCurve(ctx, bot, false, 0.5, false); ctx.closePath(); };
        shape(); ctx.fillStyle = csA(bc, 0.92); ctx.fill();
        // hair strokes, clipped inside the brow (no stray marks at the ends)
        ctx.save(); shape(); ctx.clip(); ctx.strokeStyle = csA(csMix(S.brow, '#000', 0.25), 0.55); ctx.lineWidth = 1.1;
        if (P.browNotch === sd) { ctx.save(); ctx.strokeStyle = S.base; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sd * 20, -30); ctx.lineTo(sd * 25, 20); ctx.stroke(); ctx.restore(); }
        for (let k = 0; k < 12; k++) { const u = k / 11, i = Math.min(3, Math.floor(u * 4)), v = u * 4 - i, px = lerp(pts[i][0], pts[i + 1][0], v), py = lerp(pts[i][1], pts[i + 1][1], v); ctx.beginPath(); ctx.moveTo(px - sd * 3, py + 4); ctx.lineTo(px + sd * 4, py - 4); ctx.stroke(); }
        ctx.restore();
        ctx.restore();
    }
    // V2: forehead creases: vertical lines between knitted brows; soft horizontal lines when the inner brows lift
    const kIn = clamp(((ex.browIn || 0) + ((ex.browInL || 0) + (ex.browInR || 0)) / 2) * 0.8 + (ex.browDown || 0) * 0.6 - 0.3), kUp = clamp(((ex.browUp || 0) + ((ex.browUpL || 0) + (ex.browUpR || 0)) / 2) * ((ex.browIn || 0) > 0.2 ? 1 : 0.6) - 0.35);
    if (kIn > 0.01 || kUp > 0.01) { ctx.save(); ctx.lineCap = 'round'; const a = P.female ? 0.7 : 1;
        if (kIn > 0.01) for (const sd of [-1, 1]) { const p = rot(sd * 9, -40, csSurfZ(sd * 9, -40, P) + 2); ctx.strokeStyle = csA(S.dark, 0.2 * kIn * a); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 12); ctx.quadraticCurveTo(p[0] - sd * 2, p[1], p[0] + sd * 1, p[1] + 10); ctx.stroke(); }
        if (kUp > 0.01) for (const dy of [0, 14]) { const p = rot(0, -78 - dy, csSurfZ(0, -78 - dy, P) + 2); ctx.strokeStyle = csA(S.dark, 0.15 * kUp * a); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(p[0] - 34 + dy, p[1] + 4); ctx.quadraticCurveTo(p[0], p[1] - 4, p[0] + 34 - dy, p[1] + 4); ctx.stroke(); }
        ctx.restore(); }
}
// ---------------------------------------------------------------- nose
function csNose(ctx, F) {
    const { P, ex, S, rot, Lt } = F;
    const L = P.noseL, Wn = P.noseW, tipY = 54 * L, tz = csSurfZ(0, tipY, P) + 30 * L, tip = rot(0, tipY, tz), root = rot(0, -14, csSurfZ(0, -14, P) + 3), f = csFace(0, 40, P, ex);
    const yawS = Math.sin(ex.yaw), lx = Lt.x;
    // shadow plane: the side of the nose away from the light
    const sd = lx > 0 ? -1 : 1, side = rot(sd * 18 * Wn, 40, csSurfZ(sd * 18, 40, P) + 10);
    ctx.save();
    ctx.fillStyle = csA(S.shadow, 0.42); ctx.beginPath(); ctx.moveTo(root[0] + sd * 8, root[1]); ctx.quadraticCurveTo(side[0], side[1], tip[0] + sd * 10 * Wn, tip[1] + 4);
    ctx.quadraticCurveTo(tip[0], tip[1] + 10, tip[0] - sd * 2, tip[1] - 6); ctx.quadraticCurveTo(root[0] + sd * 2, (root[1] + tip[1]) / 2, root[0] + sd * 3, root[1]); ctx.fill();
    // bridge line in 3/4 (the far edge of the nose)
    if (Math.abs(yawS) > 0.08) {
        const ss = Math.sign(yawS); ctx.strokeStyle = csA(S.dark, clamp(Math.abs(yawS) * 2.2) * 0.7); ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(root[0] - ss * 4, root[1] + 14); ctx.quadraticCurveTo(lerp(root[0], tip[0], 0.6) + ss * 2, lerp(root[1], tip[1], 0.55), tip[0] + ss * 3, tip[1] - 6); ctx.stroke();
    }
    // tip ball light and the alar wings + nostrils
    ctx.translate(tip[0], tip[1]); ctx.rotate(ex.roll); ctx.scale(f, 1);
    ctx.fillStyle = rgr(ctx, lx * 3, -4, 1, 14 * Wn, [[0, csA(S.light, 0.85)], [1, csA(S.light, 0)]]); ellipse(ctx, lx * 3, -4, 14 * Wn, 11); ctx.fill();
    ctx.strokeStyle = csA(S.dark, 0.7); ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (const s2 of [-1, 1]) {
        const vis = 1 - clamp(-s2 * yawS * 2.5) * 0.85;
        ctx.globalAlpha = vis; ctx.beginPath(); ctx.moveTo(s2 * 15 * Wn, -4); ctx.quadraticCurveTo(s2 * 21 * Wn, 6, s2 * 11 * Wn, 9); ctx.stroke();
        const fl = clamp(ex.flare || 0); ctx.fillStyle = csA('#3a1e18', 0.75); ellipse(ctx, s2 * (8 + fl * 1.5) * Wn, 8.5, (4.6 + fl * 1.6) * Wn, 2.4 + fl * 1.1, s2 * 0.35); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.restore();
}
// ---------------------------------------------------------------- mouth
function csMouth(ctx, F) {
    const { P, ex, S, rot, g } = F;
    const my = 93, mz = csSurfZ(0, my, P) + 4, c = rot(0, my, mz), f = csFace(0, my, P, ex);
    const sm = ex.smile || 0, sad = ex.sad || 0, jaw = clamp(ex.jaw || 0), press = ex.press || 0, pout = ex.pout || 0, tense = clamp(ex.tense || 0), oh = clamp(ex.oh || 0), trem = ex.trem || 0;
    const tr = trem > 0 ? (Math.sin(F.t * 41) * 0.6 + Math.sin(F.t * 27.3 + 1) * 0.4) * trem : 0;
    const smL = sm + (ex.smileL || 0), smR = sm + (ex.smileR || 0), sdL = sad + (ex.sadL || 0), sdR = sad + (ex.sadR || 0);
    const hw = 27 * P.lipW * (1 + (smL + smR) * 0.085 - press * 0.05 - sad * 0.04 - tense * 0.08 - oh * 0.3), cyL = -smL * 12 + sdL * 8 + tr * 1.2, cyR = -smR * 12 + sdR * 8 - tr * 1.0, cy = (cyL + cyR) / 2;
    const ut = 8.5 * P.lipT * (1 - press * 0.5 - tense * 0.3), lt = 11 * P.lipT * (1 - press * 0.45 - tense * 0.3) + pout * 3 + tr * 1.4, op = jaw * 22 + oh * 14;
    ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(ex.roll); ctx.scale(f, 1);
    // philtrum and chin shadow
    ctx.fillStyle = csA(S.shadow, 0.22); ctx.beginPath(); ctx.ellipse(0, -18, 7, 10, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = rgr(ctx, 0, lt + op + 16, 2, 24, [[0, csA(S.shadow, 0.35)], [1, csA(S.shadow, 0)]]); ellipse(ctx, 0, lt + op + 14, 26, 12); ctx.fill();
    // the lips line (where they meet)
    const upperTop = [[-hw, cyL], [-hw * 0.55, -ut * 0.75 + cyL * 0.15], [-hw * 0.16, -ut * 1.05], [0, -ut * 0.78], [hw * 0.16, -ut * 1.05], [hw * 0.55, -ut * 0.75 + cyR * 0.15], [hw, cyR]];
    const meet = [[hw, cyR], [hw * 0.55, 1 + cyR * 0.35], [0, 2 + sm * 2.5 - sad * 1.5], [-hw * 0.55, 1 + cyL * 0.35], [-hw, cyL]];
    const lowerBot = [[-hw, cyL], [-hw * 0.6, lt * 0.85 + op + cyL * 0.2], [0, lt + op + 1], [hw * 0.6, lt * 0.85 + op + cyR * 0.2], [hw, cyR]];
    if (op > 0.5) {
        const meetLo = meet.map(([x, y]) => [x, y + op * (1 - (Math.abs(x) / hw) ** 2) * 0.9]);
        ctx.fillStyle = '#3a1416'; ctx.beginPath(); ctx.moveTo(hw, cyR); csCurve(ctx, meet.slice(1), false, 0.6, false); csCurve(ctx, meetLo.slice().reverse().slice(1), false, 0.6, false); ctx.fill();
        ctx.fillStyle = csA('#f4ece4', 0.9); ctx.beginPath(); ctx.ellipse(0, 3, hw * 0.55, Math.min(4, op * 0.3), 0, 0, Math.PI); ctx.fill();
        lowerBot.forEach(p => { if (Math.abs(p[0]) < hw) p[1] += 0; });
    }
    // upper lip
    ctx.fillStyle = lgr(ctx, 0, -ut, 0, 2, [[0, S.lip], [1, csMix(S.lip, S.lipD, 0.35)]]);
    ctx.beginPath(); ctx.moveTo(-hw, cyL); csCurve(ctx, upperTop.slice(1), false, 0.55, false); csCurve(ctx, meet.slice(1), false, 0.6, false); ctx.fill();
    // lower lip (fuller, lighter, with a highlight)
    const meetLo = meet.map(([x, y]) => [x, y + op * (1 - (Math.abs(x) / hw) ** 2) * 0.9]);
    ctx.fillStyle = lgr(ctx, 0, 2 + op, 0, lt + op, [[0, S.lip], [0.5, S.lipL], [1, csMix(S.lipL, S.lip, 0.4)]]);
    ctx.beginPath(); ctx.moveTo(hw, cyR); csCurve(ctx, meetLo.slice(1), false, 0.6, false); csCurve(ctx, lowerBot.slice(1), false, 0.55, false); ctx.fill();
    ctx.fillStyle = csA('#ffffff', 0.32 * (1 - g * 0.6)); ellipse(ctx, -hw * 0.18, lt * 0.45 + op, hw * 0.3, 2.6, -0.05); ctx.fill();
    // lip line and corners
    ctx.strokeStyle = csA(S.lipD, 0.85); ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hw, cyR); csCurve(ctx, meet.slice(1), false, 0.6, false); ctx.stroke();
    ctx.strokeStyle = csA(S.dark, 0.5 + tense * 0.2); ctx.lineWidth = 2;
    for (const sd of [-1, 1]) { const cs_ = sd < 0 ? cyL : cyR, smS = sd < 0 ? smL : smR, sdS = sd < 0 ? sdL : sdR; ctx.beginPath(); ctx.moveTo(sd * hw, cs_); ctx.quadraticCurveTo(sd * (hw + 5 + tense * 3), cs_ - smS * 6 + sdS * 4, sd * (hw + 5 + tense * 3), cs_ - smS * 12 + sdS * 9 + tense * 3); ctx.stroke(); }
    for (const sd of [-1, 1]) { const smS = Math.max(0, sd < 0 ? smL : smR), cs_ = sd < 0 ? cyL : cyR; if (smS > 0.2) { ctx.strokeStyle = csA(S.dark, 0.22 * smS); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(sd * (hw + 8), cs_ - 34); ctx.quadraticCurveTo(sd * (hw + 18), cs_ - 12, sd * (hw + 10), cs_ + 6); ctx.stroke(); } }
    // V2: tight lips whiten at the border; the chin dimples (mentalis) when it trembles or the lips press up
    if (tense > 0.05) { ctx.strokeStyle = csA(S.light, 0.35 * tense); ctx.lineWidth = 2; ctx.beginPath(); csCurve(ctx, lowerBot.map(([x, y]) => [x * 0.9, y + 3]), false, 0.55); ctx.stroke(); }
    const chn = clamp((ex.chin || 0) + Math.abs(tr) * 0.5); if (chn > 0.03) { const r = rngFrom(P.seed + 9); for (let i = 0; i < 16; i++) { ctx.fillStyle = csA(S.shadow, 0.3 * chn); ellipse(ctx, (r() - 0.5) * 36, lt + op + 26 + r() * 16, 2.4, 1.8); ctx.fill(); }
        ctx.strokeStyle = csA(S.dark, 0.2 * chn); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-16, lt + op + 18); ctx.quadraticCurveTo(0, lt + op + 24, 16, lt + op + 18); ctx.stroke(); }
    // the upper lip's top edge, soft
    ctx.strokeStyle = csA(csMix(S.lip, S.dark, 0.4), 0.35); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-hw, cyL); csCurve(ctx, upperTop.slice(1), false, 0.55, false); ctx.stroke();
    ctx.restore();
}
function csBeard(ctx, F) {
    const { P, out, rot, g } = F;
    ctx.save(); csPath(ctx, out); ctx.clip();
    const r = rngFrom(P.seed);
    ctx.fillStyle = csA(csMix(P.hairCol, '#c8c2ba', P.grey || 0), 0.4 * P.beard);
    for (let i = 0; i < 380; i++) { const u = r(), x = lerp(-95, 95, u) * P.jaw, y = 80 + 70 * Math.sin(u * Math.PI) * (0.4 + 0.6 * r()); if (Math.abs(x) < 34 && y < 108) continue; const p = rot(x, y, csSurfZ(x, y, P)); ctx.fillRect(p[0], p[1], 1.3, 2.4); }
    ctx.restore();
}
function csTears(ctx, F) {
    const { P, ex, rot, t } = F;
    for (const sd of [-1, 1]) {
        const x0 = sd * 52 * P.eyeX, p = rot(x0 - sd * 6, 14, csSurfZ(x0, 14, P)), k = clamp(ex.tear);
        ctx.fillStyle = csA('#ffffff', 0.55 * k); ellipse(ctx, p[0], p[1], 9 * P.eyeS, 2.4); ctx.fill();
        if (k > 0.6 && sd === 1) { const run = (k - 0.6) / 0.4 * 70; ctx.strokeStyle = csA('#ffffff', 0.35); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p[0], p[1] + 4); ctx.quadraticCurveTo(p[0] + 4, p[1] + run * 0.5, p[0] + 2, p[1] + run); ctx.stroke(); ctx.fillStyle = csA('#ffffff', 0.6); ellipse(ctx, p[0] + 2, p[1] + run, 3, 4); ctx.fill(); }
    }
}
function csGlasses(ctx, F) {
    const { P, ex, rot } = F;
    ctx.save(); ctx.strokeStyle = 'rgba(70,70,80,0.85)'; ctx.lineWidth = 2.2;
    const cs = [];
    for (const sd of [-1, 1]) { const x0 = sd * 54 * P.eyeX, c = rot(x0, 4, csSurfZ(x0, 4, P) + 16), f = csFace(x0, 0, P, ex); cs.push(c);
        ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(ex.roll); ctx.scale(f, 1);
        ctx.fillStyle = 'rgba(220,235,245,0.10)'; ctx.beginPath(); ctx.ellipse(0, 0, 40, 27, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 33, -2.6, -1.9); ctx.stroke(); ctx.restore(); }
    ctx.beginPath(); ctx.moveTo(cs[0][0] + 38, cs[0][1] - 4); ctx.quadraticCurveTo((cs[0][0] + cs[1][0]) / 2, cs[0][1] - 12, cs[1][0] - 38, cs[1][1] - 4); ctx.stroke();
    ctx.restore();
}
// ---------------------------------------------------------------- hair: layered locks (ribbons along wavy spines)
// A lock is a tapered ribbon along a spine: it is shaded like a tube (dark edge, light sheen that brightens on each
// wave crest), with fine strands along it. Back locks hang behind the head and shoulders; front locks sweep from the
// part over the forehead and frame the face. Roots ride the rotated head; the fall is in screen space (gravity).
function csHairCols(F) { const { P, g } = F, gr = P.grey || 0; const c = csMix(P.hairCol, '#9a948c', gr * 0.45), hi = P.hairHi, d = P.hairD; return { c: csGhostCol(c, g), hi: csGhostCol(hi, g), d: csGhostCol(d, g) }; }
function csSway(t, k, seed) { return noise1(t * 0.8 + seed * 1.3, seed) * k + Math.sin(t * 1.6 + seed) * k * 0.35; }
// spine: from root, in direction a0 (radians, screen; PI/2 = down), bending toward down; wave amplitude amp
function csSpine(root, o, t) {
    if (o.via) return csSpineVia(root, o, t);
    const n = o.n || 16, pts = [[root[0], root[1]]]; let x = root[0], y = root[1], a = o.a0;
    const seg = o.len / (n - 1), sw = csSway(t, o.sway ?? 6, o.seed || 1);
    for (let i = 1; i < n; i++) {
        const u = i / (n - 1);
        a = lerp(a, Math.PI / 2 + (o.flare || 0), o.grav ?? 0.16);
        const wv = Math.cos(u * (o.freq || 3) * TAU + (o.ph || 0)) * (o.amp || 0) * Math.min(1, u * 2.2) * (o.freq || 3) * TAU / (n - 1);
        x += Math.cos(a) * seg + Math.sin(a) * 0 + wv * Math.sin(a) * 0.0; y += Math.sin(a) * seg;
        pts.push([x + Math.sin(u * (o.freq || 3) * TAU + (o.ph || 0)) * (o.amp || 0) * Math.min(1, u * 2.2) + sw * u * u + (o.lag || 0) * u * u, y - (o.lift || 0) * u * u]);
    }
    if (o.curl) { const L = pts[n - 1], P2 = pts[n - 2]; pts.push([L[0] + o.curl * 14, L[1] + 8], [L[0] + o.curl * 22, L[1] - 6]); }
    return pts;
}
// a spine that follows given points (over the skull), then falls with gravity and waves
function csSpineVia(root, o, t) {
    const pts = [[root[0], root[1]]];
    for (const v of o.via) { const a = pts[pts.length - 1]; for (let k = 1; k <= 2; k++) pts.push([lerp(a[0], v[0], k / 2), lerp(a[1], v[1], k / 2)]); }
    const n = o.n || 12, seg = o.len / n, sw = csSway(t, o.sway ?? 6, o.seed || 1), A = pts[pts.length - 2], B = pts[pts.length - 1];
    let a = Math.atan2(B[1] - A[1], B[0] - A[0]), x = B[0], y = B[1];
    for (let i = 1; i <= n; i++) {
        const u = i / n; a = lerp(a, Math.PI / 2 + (o.flare || 0), o.grav ?? 0.3); x += Math.cos(a) * seg; y += Math.sin(a) * seg;
        const wv = Math.sin(u * (o.freq || 2.5) * TAU + (o.ph || 0)) * (o.amp || 0) * Math.min(1, u * 2.5);
        pts.push([x + wv + sw * u * u + (o.lag || 0) * u * u, y - (o.lift || 0) * u * u]);
    }
    if (o.curl) { const L = pts[pts.length - 1]; pts.push([L[0] + o.curl * 14, L[1] + 8], [L[0] + o.curl * 22, L[1] - 6]); }
    return pts;
}
function csRibbon(spine, w0, prof) {
    const n = spine.length, L = [], R = [];
    for (let i = 0; i < n; i++) {
        const a = spine[Math.max(0, i - 1)], b = spine[Math.min(n - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l;
        const u = i / (n - 1), w = w0 * prof(u) / 2;
        L.push([spine[i][0] + nx * w, spine[i][1] + ny * w]); R.push([spine[i][0] - nx * w, spine[i][1] - ny * w]);
    }
    return { L, R, n };
}
const csProf = (rootW = 0.55, tip = 0.18) => u => (u < 0.25 ? lerp(rootW, 1, smooth(u / 0.25)) : lerp(1, tip, smooth((u - 0.25) / 0.75)));
function csLockPath(ctx, rb) { ctx.beginPath(); csCurve(ctx, rb.L, false, 0.5, true); csCurve(ctx, rb.R.slice().reverse(), false, 0.5, false); ctx.closePath(); }
function csOffsetLine(ctx, spine, w0, prof, f, from = 0, to = 1) {   // a stroke along the spine at fraction f of the half width
    const n = spine.length, pts = [];
    for (let i = Math.floor(from * (n - 1)); i <= Math.ceil(to * (n - 1)); i++) {
        const a = spine[Math.max(0, i - 1)], b = spine[Math.min(n - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1;
        const w = w0 * prof(i / (n - 1)) / 2 * f; pts.push([spine[i][0] - ty / l * w, spine[i][1] + tx / l * w]);
    }
    ctx.beginPath(); csCurve(ctx, pts, false, 0.5);
}
function csDrawLocks(ctx, F, locks, H) {
    // ink pass (union outline), then fills, then shading and strands
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const k of locks) { csLockPath(ctx, k.rb); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke(); }
    for (const k of locks) {
        csLockPath(ctx, k.rb); ctx.fillStyle = k.base || H.c; ctx.fill();
        ctx.save(); csLockPath(ctx, k.rb); ctx.clip();
        const sp = k.spine, w = k.w, pr = k.prof;
        ctx.strokeStyle = csA(H.d, 0.55); ctx.lineWidth = w * 0.42; csOffsetLine(ctx, sp, w, pr, k.dark ?? 0.78); ctx.stroke();
        ctx.strokeStyle = csA(H.d, 0.3); ctx.lineWidth = w * 0.3; csOffsetLine(ctx, sp, w, pr, -(k.dark ?? 0.78) * 1.05); ctx.stroke();
        // sheen on the wave crests
        const n = sp.length;
        for (let i = 1; i < n - 2; i++) {
            const u = i / (n - 1), crest = Math.max(0, Math.cos(u * (k.freq || 3) * TAU + (k.ph || 0) + 0.9)) ** 2 * (1 - u * 0.6) * (k.shine ?? 1);
            if (crest < 0.05) continue;
            ctx.strokeStyle = csA(H.hi, 0.5 * crest); ctx.lineWidth = w * 0.22 * pr(u);
            ctx.beginPath(); const a = sp[i], b = sp[i + 1]; ctx.moveTo(lerp(a[0], b[0], -0.3) - w * 0.08, lerp(a[1], b[1], -0.3)); ctx.lineTo(lerp(a[0], b[0], 1.3) - w * 0.08, lerp(a[1], b[1], 1.3)); ctx.stroke();
        }
        // strands (grey ones for the older heads)
        const r = rngFrom(k.seed || 1), gr = F.P.grey || 0;
        for (let j = 0; j < 9 + gr * 8; j++) { const f = (r() - 0.5) * 1.7, from = r() * 0.25, to = 0.6 + r() * 0.4, isG = r() < gr * 0.6;
            ctx.strokeStyle = isG ? csA(csGhostCol('#e2dcd4', F.g), 0.55) : r() < 0.55 ? csA(H.d, 0.28 + r() * 0.25) : csA(H.hi, 0.12 + r() * 0.16); ctx.lineWidth = isG ? 1.6 : 0.9 + r() * 1.5;
            csOffsetLine(ctx, sp, w, pr, f, from, to); ctx.stroke(); }
        ctx.restore();
        ctx.strokeStyle = csA(CS_INK, 0.35); ctx.lineWidth = 1.6; csLockPath(ctx, k.rb); ctx.stroke();
    }
    ctx.restore();
}
function csEdgeX(F, y, sd) { let best = null, bd = 1e9; for (const p of F.out) { if ((p[0] - F.ocx) * sd <= 0) continue; const d = Math.abs(p[1] - y); if (d < bd) { bd = d; best = p[0]; } } return best ?? F.ocx + sd * 120; }
function csMkLock(root, o, t, P, F) {
    let spine = csSpine(root, Object.assign({ seed: o.seed }, o), t);
    if (F && o.side) {   // the falling part may cover the cheek edge by at most `inset` (the side of the head turns away)
        // yaw > 0 turns the face to screen right: the right side (side +1) turns away; its hair must stay behind the
        // cheek line, so the whole ribbon (not just its spine) is pushed out past the outline
        const away = clamp(o.side * Math.sin(F.ex.yaw) * 2.2), inset = (o.inset ?? 22) * (1 - away) + 4, push = (o.w || 0) * 0.5 * away;
        spine = spine.map(([x, y], i) => { if (y < -30 || y > 175) return [x, y]; const ex = csEdgeX(F, y, o.side) - o.side * inset + o.side * push; return o.side * (x - ex) < 0 ? [lerp(x, ex, smooth(clamp((y + 30) / 50))), y] : [x, y]; });
    }
    const prof = o.prof || csProf(o.rootW ?? 0.55, o.tip ?? 0.16);
    return Object.assign({ spine, w: o.w, prof, rb: csRibbon(spine, o.w, prof) }, o);
}
// a scalp point (head-local x,y on the surface, lifted by dz) projected
function csScalp(F, x, y, dz = 10) { const { P, rot } = F; const xx = clamp(x * P.w, -csRingAt(y, P).w, csRingAt(y, P).w); return rot(xx, y, csSurfZ(xx, y, P) + dz); }
// ---------------------------------------------------------------- Elise's waves
function csEliseLocks(F, layer) {
    const { P, ex, t } = F, yawS = Math.sin(ex.yaw), wind = ex.wind || 0, sw = 5 + wind * 16, L = [];
    const hl = ex.hairLag || 0, hlift = ex.hairLift || 0;
    const mk = (root, o) => L.push(csMkLock(root, Object.assign({ sway: sw, lag: hl * (0.75 + 0.5 * hash(o.seed || 1)) * (layer === 'back' ? 1.25 : 1), lift: hlift * (0.7 + 0.6 * hash((o.seed || 1) + 3)) }, o), t, P, F));
    if (layer === 'back') {
        // behind: hangs from the back and sides of the head, over the shoulders
        const backRoots = [[-118, -80, -1], [-122, -20, -1], [-108, 40, -1], [118, -80, 1], [122, -20, 1], [108, 40, 1]];
        for (const [x, y, sd] of backRoots) {
            const r = csScalp(F, x, y, -40 - Math.abs(y) * 0.2), i = L.length;
            mk([r[0] + sd * 6, r[1]], { a0: Math.PI / 2 + sd * 0.35, flare: sd * 0.16, len: 400 + (i % 3) * 40, w: 96 - (i % 3) * 8, amp: 10, freq: 2.2, ph: i * 1.7, seed: 200 + i, curl: sd * 0.5, grav: 0.12, rootW: 0.8 });
        }
        const c = csScalp(F, 0, -170, -60);
        mk([c[0] - 70, c[1] + 40], { a0: Math.PI / 2 + 0.2, flare: -0.06, len: 430, w: 140, amp: 8, freq: 2, ph: 0.5, seed: 230, shine: 0.6 });
        mk([c[0] + 70, c[1] + 40], { a0: Math.PI / 2 - 0.2, flare: 0.06, len: 420, w: 140, amp: 8, freq: 2, ph: 2.1, seed: 231, shine: 0.6 });
    } else {
        // the side part at x = -30: the big swoop crosses the top of the forehead to her left (screen right), hugs the
        // skull past the temple and falls down that side to the chest
        const part = csScalp(F, -30, -152, 12), S_ = (x, y, dz = 18) => csScalp(F, x, y, dz);
        // screen-left of the part: tucked back behind the gold pin, falling behind the jaw onto the shoulder
        mk([part[0] - 4, part[1] + 2], { via: [S_(-74, -140, 16), S_(-112, -100, 16), S_(-128, -40, 12)], flare: -0.08, len: 400, w: 60, amp: 11, freq: 2.2, ph: 0.4, seed: 301, curl: -0.6, grav: 0.35, rootW: 0.7, dark: 0.7, side: -1, inset: 10 });
        mk([part[0] - 10, part[1] + 10], { via: [S_(-86, -122, 12), S_(-120, -70, 10), S_(-130, 0, 6)], flare: -0.1, len: 380, w: 54, amp: 12, freq: 2.4, ph: 1.8, seed: 302, curl: -0.6, grav: 0.3, rootW: 0.7, side: -1, inset: 4 });
        // the swoop (two layered locks) and a lock from the right temple
        mk([part[0] + 4, part[1] + 2], { via: [S_(30, -150, 22), S_(88, -128, 22), S_(124, -82, 18), S_(134, -20, 14)], flare: 0.1, len: 420, w: 74, amp: 13, freq: 2.5, ph: 2.6, seed: 303, curl: 0.7, grav: 0.3, rootW: 0.55, side: 1, inset: 26 });
        mk([part[0] + 2, part[1] - 8], { via: [S_(20, -168, 18), S_(84, -150, 18), S_(126, -104, 16), S_(140, -40, 12)], flare: 0.14, len: 400, w: 66, amp: 12, freq: 2.3, ph: 0.9, seed: 304, curl: 0.6, grav: 0.3, rootW: 0.55, side: 1, inset: 14 });
        mk([part[0] + 6, part[1] + 12], { via: [S_(40, -134, 20), S_(96, -104, 20), S_(118, -50, 16)], flare: 0.04, len: 430, w: 58, amp: 12, freq: 2.6, ph: 3.3, seed: 305, curl: 0.6, grav: 0.35, rootW: 0.6, side: 1, inset: 30 });
    }
    return L;
}
// crown cap under the front locks: hairline + the top of the head, slightly pushed out
function csCap(ctx, F, H, hlDef, vol) {
    const { P, rot, out } = F;
    const hl = hlDef.map(([x, y]) => { const xx = x * P.w; return rot(xx, y, csSurfZ(xx * 0.98, y, P) + 3); });
    const cx = out.reduce((a, p) => a + p[0], 0) / out.length, cyy = out.reduce((a, p) => a + p[1], 0) / out.length;
    const yCut = Math.max(hl[0][1], hl[hl.length - 1][1]) + 10;
    const top = out.filter(p => p[1] < yCut).map(p => { const dx = p[0] - cx, dy = p[1] - cyy, L = Math.hypot(dx, dy) || 1; return [p[0] + dx / L * vol, p[1] + dy / L * vol * 1.1, Math.atan2(dy, dx)]; });
    const arc = top.filter(p => p[2] < 0.25 && p[2] > -Math.PI - 0.25).sort((a, b) => b[2] - a[2]);
    const capPts = hl.map(p => [p[0], p[1]]).concat(arc.filter((_, i) => i % 2 === 0).map(p => [p[0], p[1]]));
    ctx.save(); ctx.beginPath(); csCurve(ctx, capPts, true, 0.4); ctx.strokeStyle = CS_INK; ctx.lineWidth = 4.5; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = lgr(ctx, cx - 120, -220, cx + 120, -60, [[0, H.c], [0.5, csMix(H.c, H.hi, 0.18)], [1, csMix(H.c, H.d, 0.35)]]); ctx.fill();
    ctx.restore();
    return { hl, capPts, cx, cy: cyy, arc: arc.map(p => [p[0], p[1]]) };
}
function csCapStrands(ctx, F, H, cap, part) {
    ctx.save(); ctx.beginPath(); csCurve(ctx, cap.capPts, true, 0.4); ctx.clip();
    const r = rngFrom(F.P.seed + 7); ctx.lineCap = 'round';
    ctx.fillStyle = rgr(ctx, part[0] + 30, part[1] + 10, 5, 130, [[0, csA(H.hi, 0.35)], [1, csA(H.hi, 0)]]); ctx.fillRect(-300, -300, 600, 400);
    for (let i = 0; i < 80; i++) { const sd = r() < 0.6 ? 1 : -1, a = r();
        ctx.strokeStyle = r() < 0.5 ? csA(H.d, 0.3 + r() * 0.3) : csA(H.hi, 0.15 + r() * 0.2); ctx.lineWidth = 1 + r() * 2;
        ctx.beginPath(); ctx.moveTo(part[0] + (r() - 0.5) * 8, part[1] + r() * 6); ctx.quadraticCurveTo(part[0] + sd * (30 + a * 60), part[1] - 30 - r() * 20, part[0] + sd * (90 + a * 110), part[1] + 30 + r() * 80); ctx.stroke(); }
    // the crown: strands combed from the parting back over the dome, so it reads as hair and not as a cap
    const arc = cap.arc || [];
    if (arc.length > 3) {
        const toward = (p, k) => [lerp(part[0], p[0], k), lerp(part[1], p[1], k)];
        for (let i = 0; i < 120; i++) { const j = r() * (arc.length - 1), j0 = Math.floor(j), p = [lerp(arc[j0][0], arc[j0 + 1][0], j - j0), lerp(arc[j0][1], arc[j0 + 1][1], j - j0)];
            const m = toward(p, 0.5), ox = m[0] - cap.cx, oy = m[1] - cap.cy, L = Math.hypot(ox, oy) || 1, bulge = 18 + r() * 14, e = toward(p, 1.08);
            ctx.strokeStyle = r() < 0.55 ? csA(H.d, 0.22 + r() * 0.28) : csA(H.hi, 0.1 + r() * 0.18); ctx.lineWidth = 1 + r() * 2.2;
            ctx.beginPath(); ctx.moveTo(part[0] + (r() - 0.5) * 14, part[1] + (r() - 0.5) * 8); ctx.quadraticCurveTo(m[0] + ox / L * bulge, m[1] + oy / L * bulge, e[0], e[1]); ctx.stroke(); }
        // the shine band across the crown (broken, tapered at the ends)
        const band = arc.filter((_, i) => i > 0 && i < arc.length - 1).map(p => { const q = toward(p, 0.58), ox = q[0] - cap.cx, oy = q[1] - cap.cy, L = Math.hypot(ox, oy) || 1; return [q[0] + ox / L * 8, q[1] + oy / L * 8]; });
        if (band.length > 2) { ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            for (const [w, a, dash] of [[16, 0.16, [70, 16, 26, 12]], [6, 0.34, [40, 22, 14, 18]]]) { ctx.setLineDash(dash); ctx.strokeStyle = csA(H.hi, a); ctx.lineWidth = w; ctx.beginPath(); csCurve(ctx, band, false, 0.4); ctx.stroke(); }
            ctx.setLineDash([]); }
    }
    ctx.restore();
}
function csHairBack(ctx, F) {
    const { P, ex, rot, t } = F, H = csHairCols(F), yawS = Math.sin(ex.yaw);
    if (P.hair === 'waves') csDrawLocks(ctx, F, csEliseLocks(F, 'back'), H);
    else if (P.hair === 'messy') adHairBack(ctx, F, H);
    else if (P.hair === 'bun') {
        // the low bun behind the head, visible past the far side of the neck
        const b = rot(-Math.sign(yawS || 1) * 60, 40, -120);
        ctx.save(); ctx.translate(b[0], b[1] - 30);
        ctx.beginPath(); ctx.ellipse(0, 0, 74, 58, 0.2, 0, TAU); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke();
        ctx.fillStyle = rgr(ctx, -16, -20, 6, 80, [[0, csMix(H.c, H.hi, 0.4)], [0.5, H.c], [1, H.d]]); ctx.fill();
        ctx.strokeStyle = csA(H.hi, 0.35); ctx.lineWidth = 2; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.ellipse(0, 0, 60 - k * 7, 44 - k * 5, 0.2 + k * 0.4, 0.3 + k, 2.4 + k); ctx.stroke(); }
        ctx.restore();
    }
}
function csHairFront(ctx, F) {
    const { P, ex, rot, t } = F, H = csHairCols(F);
    if (P.hair === 'waves') {
        const cap = csCap(ctx, F, H, [[-124, -26], [-112, -92], [-80, -124], [-40, -140], [-26, -144], [20, -138], [70, -122], [108, -94], [126, -30]], 12);
        csCapStrands(ctx, F, H, cap, csScalp(F, -30, -152, 12));
        csDrawLocks(ctx, F, csEliseLocks(F, 'front'), H);
        // the gold pin over her right temple (screen left), holding the tucked lock
        const p = csScalp(F, -98, -96, 26);
        ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(-0.75 + ex.roll);
        ctx.fillStyle = lgr(ctx, -34, 0, 34, 0, [[0, csGhostCol('#8a6a30', F.g)], [0.5, csGhostCol('#ffe6a0', F.g)], [1, csGhostCol('#9a7638', F.g)]]); ctx.beginPath(); ctx.roundRect(-34, -4, 68, 8, 4); ctx.fill();
        ctx.strokeStyle = 'rgba(60,40,10,0.8)'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.fillStyle = csGhostCol('#fff6d4', F.g); ellipse(ctx, -14, -1.5, 6, 2); ctx.fill(); ctx.restore();
    } else if (P.hair === 'messy') { adHairFront(ctx, F, H);
    } else if (P.hair === 'bun') {
        // a soft middle part, both sides swept down over the temples and back behind the ears into the low bun
        const cap = csCap(ctx, F, H, [[-126, -40], [-112, -96], [-76, -124], [-30, -138], [0, -132], [30, -138], [76, -124], [112, -96], [126, -40]], 18);
        csCapStrands(ctx, F, H, cap, csScalp(F, 0, -150, 12));
        const S_ = (x, y, dz = 18) => csScalp(F, x, y, dz), part = S_(0, -150, 14), L = [], sw = 2;
        for (const sd of [-1, 1]) {
            L.push(csMkLock([part[0] + sd * 4, part[1] + 4], { via: [S_(sd * 48, -146, 22), S_(sd * 98, -118, 24), S_(sd * 126, -72, 22), S_(sd * 128, -34, 16)], len: 14, w: 56, amp: 2, freq: 1, ph: 1 + sd, seed: 500 + sd, grav: 0.2, rootW: 0.45, tip: 0.55, side: sd, inset: 0, sway: sw, shine: 0.9, dark: 0.6 }, t, P, F));
            L.push(csMkLock([part[0] + sd * 10, part[1] + 14], { via: [S_(sd * 60, -128, 20), S_(sd * 104, -96, 20), S_(sd * 124, -52, 16)], len: 10, w: 40, amp: 2, freq: 1, ph: 2 + sd, seed: 510 + sd, grav: 0.2, rootW: 0.5, tip: 0.5, side: sd, inset: 0, sway: sw, shine: 0.7, dark: 0.6 }, t, P, F));
        }
        csDrawLocks(ctx, F, L, H);
        // two loose tendrils by the ears (her one undone detail)
        ctx.strokeStyle = csA(H.c, 0.85); ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        for (const sd of [-1, 1]) { const p = S_(sd * 122, -36, 20), lg_ = (ex.hairLag || 0) * 0.6; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.bezierCurveTo(p[0] + sd * 8 + lg_ * 0.3, p[1] + 30, p[0] - sd * 6 + lg_ * 0.7, p[1] + 56, p[0] + sd * 4 + Math.sin(t * 1.3 + sd) * 3 + lg_, p[1] + 88); ctx.stroke(); }
    } else if (P.hair === 'short') {
        // salt-and-pepper, short at the sides, a side parting on his right (screen left) and a combed front
        const cap = csCap(ctx, F, H, [[-122, -46], [-114, -96], [-92, -118], [-54, -134], [-10, -142], [36, -144], [76, -134], [106, -112], [124, -50]], 14);
        ctx.save(); ctx.beginPath(); csCurve(ctx, cap.capPts, true, 0.4); ctx.clip();
        const part = csScalp(F, -52, -150, 14), r = rngFrom(P.seed); ctx.lineCap = 'round';
        ctx.fillStyle = rgr(ctx, part[0] + 60, part[1] + 4, 5, 150, [[0, csA(H.hi, 0.3)], [1, csA(H.hi, 0)]]); ctx.fillRect(-300, -300, 600, 400);
        for (let i = 0; i < 110; i++) { const sd = r() < 0.75 ? 1 : -1, a = r(), isG = r() < (P.grey || 0) * 0.7;
            ctx.strokeStyle = isG ? csA(csGhostCol('#d8d2ca', F.g), 0.32) : csA(H.d, 0.35); ctx.lineWidth = 1 + r() * 1.4;
            ctx.beginPath(); ctx.moveTo(part[0] + (r() - 0.5) * 10, part[1] + r() * 8); ctx.quadraticCurveTo(part[0] + sd * (40 + a * 90), part[1] - 24 + r() * 16, part[0] + sd * (80 + a * 150), part[1] + 30 + r() * 80); ctx.stroke(); }
        ctx.restore();
        csCapStrands(ctx, F, H, cap, part);
        const S_ = (x, y, dz = 16) => csScalp(F, x, y, dz);
        // the combed front: a soft raised wave over the forehead from the parting (a lit roll and its shadow)
        { const a0 = S_(-50, -142, 18), a1 = S_(10, -152, 24), a2 = S_(70, -140, 20), a3 = S_(112, -108, 14);
          ctx.save(); ctx.beginPath(); csCurve(ctx, cap.capPts, true, 0.4); ctx.clip(); ctx.lineCap = 'round';
          ctx.strokeStyle = csA(H.hi, 0.28); ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(a0[0], a0[1] - 14); ctx.bezierCurveTo(a1[0], a1[1] - 22, a2[0], a2[1] - 16, a3[0], a3[1] - 8); ctx.stroke();
          ctx.strokeStyle = csA(H.d, 0.35); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(a0[0], a0[1] + 4); ctx.bezierCurveTo(a1[0], a1[1] - 2, a2[0], a2[1] + 2, a3[0], a3[1] + 8); ctx.stroke(); ctx.restore(); }
        // a short sideburn in front of each ear
        for (const sd of [-1, 1]) { if (sd * Math.sin(ex.yaw) < -0.25) continue; const a = S_(sd * 124, -44, 6), b = S_(sd * 126, 10, 4);
            ctx.strokeStyle = csA(H.c, 0.9); ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0] - sd * 2, b[1]); ctx.stroke(); }
    }
}
function csEarsHidden(P) { return P.hair === "waves"; }
