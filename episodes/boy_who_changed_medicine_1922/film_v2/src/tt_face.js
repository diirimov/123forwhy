// ============================================================================
// TETANUS — THE DEADLY SMILE · faces. Derived from KURU V3's k2_face.js (the laugh anatomy), renamed tt* so both
// can load together, and extended for tetanus. The forced smile here is not a laugh: it is a cramp.
//
// What tetanus does to a face (and what the channels below draw):
//   * trismus / lockjaw: the masseters and temporalis lock the jaw shut. `lock` caps how far the jaw can open;
//     `strain` is the effort of trying (the jaw quivers a few millimetres, the chin dimples, the lips tremble,
//     the masseter bulges at the angle of the jaw, the temples swell);
//   * risus sardonicus: the facial muscles cramp together. `risus` pulls the mouth corners out and up into a
//     rigid, thin-lipped grin, retracts the lips off CLENCHED teeth (`clench`), deepens the nasolabial folds and
//     raises the brows into a wrinkled forehead, while the eyes stay frightened: the person inside is awake;
//   * `neck` cords (sternocleidomastoid, platysma), `veins` at the temple, `flush` / `pallor` / `cyan` (lips),
//     sweat, tears; `spasm` adds a fine high-frequency tremor to everything for the paroxysms.
// European persons (1880): fair skin palettes, straight-hair styles drawn as strands (tousled, bun, braids,
// side-parted), stubble, soot smudges, spectacles.
//
// Coordinates: the head is drawn at reference size (eye line at y=0, chin at ~200 px, crown at ~-240 px) and
// scaled by s. Yaw (-0.5..0.5) slides the features across the head and narrows the far side.
// ============================================================================
'use strict';
const TT_SKIN = {
    smith: { base: '#d6a07c', dark: '#6a3c2a', light: '#f4cdab', lip: '#a8705e', lipL: '#c08a76', gum: '#c87a78' },
    anna:  { base: '#e4b598', dark: '#7c4a3a', light: '#fbdcc4', lip: '#b8645e', lipL: '#d68a80', gum: '#d08886' },
    lena:  { base: '#eec2a6', dark: '#8a5644', light: '#fde6d2', lip: '#c4706a', lipL: '#e09a90', gum: '#d89090' },
    doc:   { base: '#d6a88e', dark: '#6a4436', light: '#f2d2bc', lip: '#a06058', lipL: '#bc8074', gum: '#c08080' },
    old:   { base: '#c99a80', dark: '#5e3a2c', light: '#ebc8b0', lip: '#94564e', lipL: '#b0766a', gum: '#b87878' },
    nurse: { base: '#a8714e', dark: '#4a2818', light: '#d8a07a', lip: '#7a3e34', lipL: '#9a5a4c', gum: '#a86060' },
};
// personas: proportions and identity. Identity markers: Emil = tousled dark hair, stubble, soot, blue-grey eyes,
// red neckerchief; Anna = auburn bun, green eyes; Lena = flaxen braids; the doctor = grey side parting, spectacles.
const TT_PERS = {
    smith: { name: 'Emil', asymSide: 1, teethIrr: 1.3, seed: 11, skin: TT_SKIN.smith, hair: 'tousled', hairCol: '#3a2216', female: false, w: 0.97, jawW: 1.08, chin: 1.14, eyeS: 1.0, noseW: 1.05, lipT: 0.8, age: 0.22, neck: 1.12, stubble: 0.75, soot: 0.6, iris: '#5d7a8e', browW: 1.25, seed: 11, scarf: '#9a2a22' },
    anna:  { name: 'Anna', skin: TT_SKIN.anna, hair: 'bun', hairCol: '#7a3e20', female: true, w: 0.9, jawW: 0.86, chin: 1.04, eyeS: 1.08, noseW: 0.9, lipT: 1.08, age: 0.15, neck: 0.88, iris: '#5a7a44', seed: 21, collar: '#3e4a5e' },
    lena:  { name: 'Lena', skin: TT_SKIN.lena, hair: 'braids', hairCol: '#c09a58', female: true, child: true, w: 0.98, jawW: 0.82, chin: 0.84, eyeS: 1.16, noseW: 0.82, lipT: 0.95, age: 0, neck: 0.78, iris: '#4e7896', seed: 31, freckles: 0.6, collar: '#8a3a32' },
    doc:   { name: 'the doctor', skin: TT_SKIN.doc, hair: 'side', hairCol: '#8a8278', female: false, w: 1.0, jawW: 1.0, chin: 1.04, eyeS: 0.92, noseW: 1.0, lipT: 0.8, age: 0.62, neck: 1.0, iris: '#4a3222', glasses: 'pince', moustache: 0.9, chops: 0.8, seed: 41, coat: '#1c1a1c' },
    old:   { name: 'old smith', skin: TT_SKIN.old, hair: 'side', hairCol: '#9a948c', female: false, w: 1.06, jawW: 1.04, chin: 1.0, eyeS: 0.9, noseW: 1.15, lipT: 0.85, age: 0.85, neck: 1.05, iris: '#3e4a52', moustache: 1.0, seed: 51 },
    nurse: { name: 'modern nurse', skin: TT_SKIN.nurse, hair: 'bun', hairCol: '#140c08', female: true, w: 0.96, jawW: 0.9, chin: 0.96, eyeS: 1.04, noseW: 1.0, lipT: 1.1, age: 0.2, neck: 0.9, iris: '#2a160c', seed: 61, collar: '#3a8a8a' },
};
// default (neutral) expression. New tetanus channels: lock, strain, clench, risus, neck, veins, flush, pallor, cyan,
// spasm, soot (per shot), lift (upper-lip lift on one side: asymmetry of a grimace)
const TT_EX0 = { jaw: 0, smile: 0, cheek: 0, browIn: 0, browUp: 0, browDown: 0, open: 1, openL: null, openR: null, squint: 0, lookX: 0, lookY: 0, tear: 0, stream: 0, yaw: 0, pitch: 0, roll: 0, shoulders: 0, breath: 0, flare: 0, sweat: 0, blink: 0, wide: 0, press: 0, frown: 0, teethOnly: 0, bob: 0, browKick: 0, asym: 0, nostril: 0, lip: 0,
    lock: 0, strain: 0, clench: 0, risus: 0, neck: 0, veins: 0, flush: 0, pallor: 0, cyan: 0, spasm: 0, lift: 0, chew: 0, waste: 0 };
// straight hair as strands: a tile of fine strokes, made once per colour
const TT_STRANDS = {};
function ttStrandTile(colr) {
    if (TT_STRANDS[colr]) return TT_STRANDS[colr];
    const s = 128, c = mkCanvas(s, s), x = c.getContext('2d'), r = rngFrom(77);
    x.lineCap = 'round';
    for (let i = 0; i < 260; i++) {
        const px = r() * s, py = r() * s, len = 14 + r() * 30, bend = (r() - 0.5) * 8;
        const dark = r() < 0.6;
        x.strokeStyle = dark ? col(shade(colr, 0.35 + r() * 0.3), 0.5) : col(tint(colr, 0.25 + r() * 0.25), 0.22 + r() * 0.15); x.lineWidth = 0.8 + r() * 1.3;
        for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) { x.beginPath(); x.moveTo(px + ox, py + oy); x.quadraticCurveTo(px + ox + bend, py + oy + len * 0.5, px + ox + bend * 0.3, py + oy + len); x.stroke(); }
    }
    return TT_STRANDS[colr] = c;
}
// ---------------------------------------------------------------- the head
const ttHex = a => '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
// skin under illness: a flush of fever / effort, the grey pallor of exhaustion, blue lips when breathing fails
function ttSkinMod(S, e) {
    const fl = clamp(e.flush), pa = clamp(e.pallor), cy = clamp(e.cyan);
    if (fl < 0.01 && pa < 0.01 && cy < 0.01) return S;
    const m = (c, kf, kp) => ttHex(mix(mix(c, '#c8564a', kf), '#b8b0ae', kp));
    return { base: m(S.base, fl * 0.22, pa * 0.4), dark: m(S.dark, fl * 0.12, pa * 0.25), light: m(S.light, fl * 0.12, pa * 0.45),
        lip: ttHex(mix(m(S.lip, fl * 0.1, pa * 0.3), '#5a5a7a', cy * 0.6)), lipL: ttHex(mix(m(S.lipL, fl * 0.1, pa * 0.35), '#7a7a98', cy * 0.6)), gum: S.gum };
}
// a speckle tile for stubble (made once)
let TT_STUB = null;
function ttStubble() {
    if (TT_STUB) return TT_STUB;
    const s = 64, c = mkCanvas(s, s), x = c.getContext('2d'), r = rngFrom(91);
    for (let i = 0; i < 420; i++) { const px = r() * s, py = r() * s; x.fillStyle = `rgba(40,26,20,${0.18 + r() * 0.3})`; x.fillRect(px, py, 0.8 + r() * 0.8, 1.0 + r() * 1.4); }
    return TT_STUB = c;
}
// spasm jitter: a fine, fast tremor (pure function of t)
function ttJit(t, k, seed = 1) { if (k <= 0) return { x: 0, y: 0, r: 0 }; return { x: k * (Math.sin(t * 53 + seed) * 1.6 + Math.sin(t * 79 + seed * 2) * 1.1), y: k * (Math.sin(t * 61 + seed * 3) * 1.3 + Math.sin(t * 97 + seed) * 0.8), r: k * 0.006 * Math.sin(t * 47 + seed * 5) }; }
function ttFace(ctx, x, y, s, P, ex, Lt, t = 0, o = {}) {
    const e = Object.assign({}, TT_EX0, ex);
    // BWCM: `waste` (0..1) = the starvation of untreated diabetes: the face narrows at the cheeks and jaw, the neck thins
    const wa = clamp(e.waste || 0);
    if (wa > 0.001) P = Object.assign({}, P, { w: P.w * (1 - 0.06 * wa), jawW: P.jawW * (1 - 0.13 * wa), neck: P.neck * (1 - 0.3 * wa), chin: P.chin * (1 + 0.03 * wa) });
    const S = ttSkinMod(P.skin, e), PP = S === P.skin ? P : Object.assign({}, P, { skin: S });
    const yaw = clamp(e.yaw, -0.5, 0.5), lx = Lt.x ?? 0.5;
    const ag = P.age || 0, sag = clamp((ag - 0.35) / 0.65);
    const jt = ttJit(t, e.spasm, P.seed || 1);
    // the jaw: free, or locked (lock caps the opening; strain makes the locked jaw quiver by a few millimetres)
    const jmax = 1 - 0.96 * clamp(e.lock);
    const quiver = e.strain * (0.012 + 0.012 * Math.sin(t * 31 + 1) + 0.008 * Math.sin(t * 47));
    const j = clamp(Math.min(clamp(e.jaw), jmax) + quiver * (1 - clamp(e.clench)));
    const rs = clamp(e.risus), sm = clamp(e.smile), smF = Math.max(sm, rs * 0.85);   // folds deepen with either
    const ck = clamp(e.cheek + sm * 0.4 + rs * 0.3);
    const chinY = 198 * P.chin + 70 * j, jw = P.jawW * P.w;
    const fx = k => yaw * k * 3.0;
    const far = yaw > 0 ? -1 : 1;
    const msk = clamp(e.clench * 0.55 + e.strain * 0.75 + rs * 0.35 + e.chew * 0.5);   // masseter / temporalis bulge
    ctx.save(); ctx.translate(x + jt.x * s, y + jt.y * s); ctx.rotate(e.roll + jt.r); ctx.scale(s, s);
    ctx.translate(0, -e.pitch * 6 + e.bob * 14);
    const pf = e.pitch * 34, cb = ck * 12;
    if (o.bust !== false) ttBust(ctx, PP, e, Lt, t, o);
    if (o.backHair !== false) ttHairBack(ctx, PP, e, Lt, t, fx);
    // ---------------- ears
    for (const sd of [-1, 1]) {
        const ex_ = sd * 150 * P.w - fx(sd === far ? 30 : 10), w_ = sd === far ? 0.7 : 1;
        if (sd === far && Math.abs(yaw) > 0.32) continue;
        ctx.fillStyle = lg(ctx, ex_ - 20, 0, ex_ + 20, 0, [[0, shade(S.base, 0.3)], [0.5, shade(S.base, 0.12)], [1, shade(S.base, 0.3)]]); ellipse(ctx, ex_, 18, 22 * w_, 46); ctx.fill();
        ctx.strokeStyle = shade(S.base, 0.5); ctx.lineWidth = 3; ellipse(ctx, ex_ + sd * 4, 18, 11 * w_, 30); ctx.stroke();
        ctx.fillStyle = col(S.dark, 0.35); ellipse(ctx, ex_ + sd * 2, 22, 5 * w_, 10); ctx.fill();
    }
    // ---------------- head shape (masseter bulge widens the jaw angle a little when clenched)
    const hw = 146 * P.w, mb = msk * 7, headPts = [
        [0 + fx(-6), -240], [hw * 0.72 + fx(-8), -214], [hw * 0.98 + fx(-10) + msk * 3, -128], [hw + fx(-12) * (far > 0 ? 1.5 : 0.6), -30], [hw * 0.98 + fx(-10) + cb, 46 - cb * 0.6],
        [124 * jw + fx(-6) + cb * 0.6 + sag * 8 + mb, 120 + 28 * j + sag * 14], [84 * jw + fx(6), 172 * P.chin + 56 * j + pf * 0.4 - (P.female ? 6 : 0)], [(P.female ? 26 : 36) + fx(14), chinY - 4 + pf * 0.7], [-(P.female ? 26 : 36) + fx(14), chinY - 4 + pf * 0.7], [-84 * jw + fx(6), 172 * P.chin + 56 * j + pf * 0.4 - (P.female ? 6 : 0)],
        [-124 * jw + fx(-6) - cb * 0.6 - sag * 8 - mb, 120 + 28 * j + sag * 14], [-hw * 0.98 + fx(-10) - cb, 46 - cb * 0.6], [-hw + fx(-12) * (far < 0 ? 1.5 : 0.6), -30], [-hw * 0.98 + fx(-10) - msk * 3, -128], [-hw * 0.72 + fx(-8), -214]];
    const headPath = () => smoothPath(ctx, headPts, true, 0.9);
    headPath();
    ctx.fillStyle = rg(ctx, lx * 70 + fx(30), -40, 20, 330, [[0, S.light], [0.45, S.base], [1, S.dark]]);
    ctx.fill();
    ctx.save(); headPath(); ctx.clip(); ctx.translate(0, pf);
    // form shading: shadow side, under the cheekbones, temples, jaw
    { const sg = lx >= 0 ? 1 : -1, ak = 0.35 + 0.65 * clamp(Math.abs(lx) / 0.6); ctx.fillStyle = lg(ctx, sg * 160, 0, -sg * 170, 0, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,0)'], [1, col(Lt.amb, 0.55 * ak)]]); ctx.fillRect(-300, -300, 600, 600); }   // never a hard split: the gradient always spans the face
    for (const sd of [-1, 1]) {
        ctx.fillStyle = rg(ctx, sd * 110 + fx(-6), 95 + 10 * j, 5, 70, [[0, col(S.dark, 0.32 - 0.12 * ck)], [1, col(S.dark, 0)]]); ctx.fillRect(-300, -300, 600, 600);
        ctx.fillStyle = rg(ctx, sd * 130 + fx(-8), -110, 5, 60, [[0, col(S.dark, 0.22 - 0.1 * msk)], [1, col(S.dark, 0)]]); ctx.fillRect(-300, -300, 600, 600);
    }
    // stubble (under everything else on the lower face): a speckle field over jaw, chin and upper lip, plus a cool shadow
    if (P.stubble) {
        const bp = () => smoothPath(ctx, [[-132 * jw + fx(-4), 60], [-120 * jw + fx(-2), 128 + 28 * j], [-80 * jw + fx(6), 176 * P.chin + 56 * j], [fx(14), chinY + 8], [80 * jw + fx(6), 176 * P.chin + 56 * j], [120 * jw + fx(-2), 128 + 28 * j], [132 * jw + fx(-4), 60],
            [100 * jw + fx(30), 84], [62 + fx(44), 150 + 50 * j], [fx(46), 160 + 56 * j], [-62 + fx(44), 150 + 50 * j], [-100 * jw + fx(30), 84]], true, 0.7);
        ctx.save(); bp(); ctx.clip();
        ctx.fillStyle = col('#4a4048', 0.13 * P.stubble); ctx.fillRect(-300, 40, 600, 300);
        ctx.globalAlpha = 0.4 * P.stubble; ctx.fillStyle = ctx.createPattern(ttStubble(), 'repeat'); ctx.fillRect(-300, 40, 600, 300); ctx.restore();
        // upper lip
        ctx.save(); ctx.globalAlpha = 0.3 * P.stubble; smoothPath(ctx, [[-56 - 20 * smF + fx(46), 118 - 12 * smF], [-30 + fx(46), 94], [fx(46), 90], [30 + fx(46), 94], [56 + 20 * smF + fx(46), 118 - 12 * smF], [fx(46), 104 - 6 * rs]], true, 0.6); ctx.clip();
        ctx.fillStyle = ctx.createPattern(ttStubble(), 'repeat'); ctx.fillRect(-120, 80, 240, 50); ctx.restore();
    }
    // eye sockets
    for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, sd * 64 + fx(38), -6, 6, 58 + 10 * wa, [[0, col(S.dark, 0.32 + 0.12 * e.pallor + 0.22 * wa)], [1, col(S.dark, 0)]]); ctx.fillRect(-300, -300, 600, 600); }
    if (wa > 0.01) for (const sd of [-1, 1]) {
        // BWCM waste: the cheeks hollow under the cheekbone, the bone catches the light, grey-violet shadows under the eyes
        const lit = sd * lx > 0 ? 1 : 0.55;
        ctx.fillStyle = rg(ctx, sd * 104 + fx(-4), 96, 4, 62, [[0, col('#3a2a34', 0.38 * wa)], [1, 'rgba(58,42,52,0)']]); ctx.fillRect(-300, -300, 600, 600);
        ctx.fillStyle = rg(ctx, sd * 112 + fx(20), 30, 2, 40, [[0, col(S.light, 0.3 * wa * lit)], [1, col(S.light, 0)]]); ctx.fillRect(-300, -300, 600, 600);
        ctx.fillStyle = rg(ctx, sd * 66 + fx(38), 26, 3, 34, [[0, col('#5a4660', 0.34 * wa)], [1, 'rgba(90,70,96,0)']]); ellipse(ctx, sd * 66 + fx(38), 28, 50, 20); ctx.fill();
        ctx.fillStyle = rg(ctx, sd * 128 + fx(-8), -96, 4, 46, [[0, col(S.dark, 0.26 * wa)], [1, col(S.dark, 0)]]); ctx.fillRect(-300, -300, 600, 600);   // temples sink
    }
    // cheek apples (key light catches them); flush colours them
    for (const sd of [-1, 1]) {
        const cx = sd * (82 + 6 * ck) + fx(36), cy = 66 - 26 * ck;
        ctx.fillStyle = rg(ctx, cx, cy, 2, 52, [[0, col(S.light, 0.16 + 0.32 * ck * (sd * lx > 0 ? 1 : 0.5))], [1, col(S.light, 0)]]); ctx.fillRect(-300, -300, 600, 600);
        ctx.fillStyle = rg(ctx, cx, cy + 14, 2, 64, [[0, col('#d0504a', 0.12 + 0.22 * e.flush + (P.female ? 0.06 : 0))], [1, col('#d0504a', 0)]]); ctx.fillRect(-300, -300, 600, 600);
    }
    if (P.freckles) { const r = rngFrom(P.seed || 5); ctx.fillStyle = col(S.dark, 0.28 * P.freckles); for (let k = 0; k < 34; k++) { const sd = k % 2 ? 1 : -1, px = sd * (30 + r() * 70) + fx(42), py = 30 + r() * 50; ellipse(ctx, px, py, 2.2, 2); ctx.fill(); } }
    // forehead + nose-bridge highlight
    ctx.fillStyle = rg(ctx, lx * 30 + fx(20), -140, 4, 110, [[0, col(S.light, 0.35)], [1, col(S.light, 0)]]); ctx.fillRect(-300, -300, 600, 600);
    // forehead lines: age, the knotted brows of fear, and the frontalis cramp of the sardonic face (deep, wavy)
    const fl = clamp(Math.max(0, P.age - 0.28) * 1.3 + Math.max(0, e.browIn - 0.35) * 1.1 + Math.max(0, e.browUp - 0.4) * 0.9 + rs * 0.6) * (P.child ? 0.2 : 1);   // BWCM V2: young faces stay smooth
    if (fl > 0.05) for (let k = 0; k < 4; k++) {
        const yy = -88 - k * 17 - e.browUp * 4, a = 0.3 * fl * (k === 3 ? 0.5 : 1);
        ctx.strokeStyle = col(S.dark, a); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-64 + fx(20), yy + 5);
        ctx.bezierCurveTo(-30 + fx(20), yy - 8 * e.browIn - 4 * rs, 30 + fx(20), yy + 6 * rs * Math.sin(k * 1.7), 64 + fx(20), yy + 5); ctx.stroke();
        ctx.strokeStyle = col(S.light, 0.2 * fl); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-60 + fx(20), yy + 10); ctx.bezierCurveTo(-30 + fx(20), yy + 3 - 8 * e.browIn, 30 + fx(20), yy + 11, 60 + fx(20), yy + 10); ctx.stroke();
    }
    // temporalis + masseter: the locked jaw shows as muscle
    if (msk > 0.03) for (const sd of [-1, 1]) {
        const mx_ = sd * 116 * jw + fx(-4), my_ = 112 + 14 * j;
        ctx.fillStyle = rg(ctx, mx_ - sd * 6 + lx * 10, my_ - 10, 2, 46, [[0, col(S.light, 0.3 * msk)], [1, col(S.light, 0)]]); ctx.fillRect(-300, -300, 600, 600);
        ctx.fillStyle = rg(ctx, sd * 92 * jw + fx(8), 118 + 10 * j, 2, 26, [[0, col(S.dark, 0.22 * msk)], [1, col(S.dark, 0)]]); ellipse(ctx, sd * 92 * jw + fx(8), 118 + 10 * j, 16, 34); ctx.fill();   // groove in front of the bulge
        ctx.fillStyle = rg(ctx, sd * 128 + fx(-8), -104, 2, 40, [[0, col(S.light, 0.22 * msk)], [1, col(S.light, 0)]]); ctx.fillRect(-300, -300, 600, 600);   // temple
    }
    // nasolabial folds (deep and straight in risus) and the bunched cheek
    const mcx0 = 46 + 22 * sm + 46 * rs + 6 * j, mcy0 = 124 - 14 * sm - 22 * rs + 6 * j * (1 - sm);
    for (const sd of [-1, 1]) {
        const aS_ = (P.asymSide ?? 1) * sd * rs, mcx = mcx0 * (1 + 0.08 * aS_), mcy = mcy0 - 7 * aS_;
        const a = (1 + 0.3 * aS_) * (0.05 + 0.16 * smF + 0.2 * Math.max(0, P.age - 0.2) + 0.12 * rs) * (o.small ? (P.child ? 0.25 : 0.45) : 1) * (P.child ? 0.15 : 1);   // V3: a child's smile has no adult folds
        ctx.strokeStyle = col(S.dark, a); ctx.lineWidth = 3 + 1.5 * smF + 1.5 * rs; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(sd * 36 + fx(48), 78); ctx.quadraticCurveTo(sd * (mcx + 22 - 10 * rs) + fx(44), 94 - 6 * smF, sd * (mcx + 10 + 6 * smF) + fx(42), mcy + 8 + 12 * j); ctx.stroke();
        ctx.strokeStyle = col(S.light, 0.1 * smF * (P.child ? 0.4 : 1)); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(sd * 44 + fx(48), 70); ctx.quadraticCurveTo(sd * (mcx + 36) + fx(44), 88, sd * (mcx + 24) + fx(42), mcy + 8); ctx.stroke();
        if (rs > 0.3) {   // the corner of the cramped grin: a vertical dimple-crease outside each corner
            ctx.strokeStyle = col(S.dark, 0.35 * (rs - 0.3)); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sd * (mcx + 18) + fx(42), mcy - 10); ctx.quadraticCurveTo(sd * (mcx + 26) + fx(42), mcy + 14, sd * (mcx + 16) + fx(40), mcy + 36); ctx.stroke();
        }
    }
    if (ck > 0.25) for (const sd of [-1, 1]) {
        const a = (ck - 0.25) * (o.small ? 0.5 : 1) * (P.child ? 0.15 : 1);
        ctx.strokeStyle = col(S.dark, 0.32 * a); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(sd * 30 + fx(40), 30 - 10 * ck); ctx.quadraticCurveTo(sd * 66 + fx(38), 46 - 22 * ck, sd * 106 + fx(34), 22 - 8 * ck); ctx.stroke();
        ctx.fillStyle = rg(ctx, sd * 92 + fx(34), 60 - 24 * ck, 2, 46, [[0, col(S.light, 0.22 * a)], [1, col(S.light, 0)]]); ctx.fillRect(-300, -300, 600, 600);
    }
    if (sag > 0.02) for (const sd of [-1, 1]) {
        ctx.fillStyle = rg(ctx, sd * 112 + fx(-4), 70, 4, 60, [[0, col(S.dark, 0.3 * sag)], [1, col(S.dark, 0)]]); ctx.fillRect(-300, -300, 600, 600);
        ctx.strokeStyle = col(S.dark, 0.35 * sag); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sd * (52 + 18 * sm) + fx(44), 132 + 6 * j); ctx.quadraticCurveTo(sd * (60 + 16 * sm) + fx(40), 158 + 30 * j, sd * (66 + 10 * sm) + fx(36), 186 + 50 * j); ctx.stroke();
        ctx.strokeStyle = col(S.dark, 0.3 * sag); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sd * 112 + fx(-6), 118 + sag * 10); ctx.quadraticCurveTo(sd * 96 + fx(0), 150 + sag * 14, sd * 72 + fx(8), 170 + sag * 18); ctx.stroke();
    }
    const bun = clamp(e.squint * 1.4 - 0.5 + e.nostril * 0.4 + rs * 0.3);
    if (bun > 0.02 && !o.small && !P.child) { ctx.strokeStyle = col(S.dark, 0.4 * bun); ctx.lineWidth = 2.2; for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(sd * (12 + k * 6) + fx(48), 6 + k * 9); ctx.quadraticCurveTo(sd * (24 + k * 6) + fx(46), 12 + k * 9, sd * (30 + k * 4) + fx(44), 24 + k * 8); ctx.stroke(); } }
    // chin: highlight, and the dimpled mentalis of a straining jaw
    ctx.fillStyle = rg(ctx, fx(16) + lx * 12, chinY - 30, 2, 40, [[0, col(S.light, 0.3)], [1, col(S.light, 0)]]); ctx.fillRect(-300, -300, 600, 600);
    const ment = clamp(e.strain * 0.9 + e.clench * 0.3);
    if (ment > 0.05 && !o.small) { const r = rngFrom(13); ctx.fillStyle = col(S.dark, 0.3 * ment); for (let k = 0; k < 26; k++) { const a0 = r() * TAU, rr = Math.sqrt(r()) * 26; ellipse(ctx, fx(16) + Math.cos(a0) * rr * 1.3, chinY - 26 + Math.sin(a0) * rr * 0.7, 2.4, 2); ctx.fill(); }
        ctx.strokeStyle = col(S.dark, 0.35 * ment); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-26 + fx(16), chinY - 52); ctx.quadraticCurveTo(fx(16), chinY - 44 + 6 * ment, 26 + fx(16), chinY - 52); ctx.stroke(); }
    // veins at the temples and forehead (effort, spasm)
    if (e.veins > 0.03 && !o.small) { ctx.strokeStyle = col('#5a5a8a', 0.3 * e.veins); ctx.lineWidth = 3.4; ctx.lineCap = 'round';
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 132 + fx(-6), -150); ctx.bezierCurveTo(sd * 118 + fx(-4), -128, sd * 134 + fx(-4), -104, sd * 116 + fx(-2), -76); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(-10 + fx(24), -196); ctx.bezierCurveTo(4 + fx(24), -170, -14 + fx(24), -150, 2 + fx(24), -120); ctx.stroke(); }
    // soot smudges (fixed per person), sweat sheen
    if (P.soot && (e.soot ?? 1) > 0) { const k = P.soot * (e.soot ?? 1) * (o.small ? 0.45 : 1), r = rngFrom((P.seed || 3) * 7);
        for (const [px, py, rr, a] of [[70, -150, 50, 0.32], [-96, 70, 44, 0.26], [24, -40, 22, 0.18], [100, 140, 40, 0.22], [-40, -175, 30, 0.2]]) {
            ctx.fillStyle = rg(ctx, px + fx(20), py, 2, rr * (0.8 + r() * 0.4), [[0, col('#241812', a * k)], [1, col('#241812', 0)]]); ctx.fillRect(-300, -300, 600, 600); } }
    if (e.sweat > 0.02) { const r = rngFrom(7); for (let k = 0; k < 22; k++) { const px = (r() - 0.5) * 230 + fx(20), py = -175 + r() * 150, sz = 0.7 + r() * 0.8;
        ctx.fillStyle = col(S.dark, 0.2 * e.sweat); ellipse(ctx, px + 1, py + 2, 3 * sz, 4.4 * sz); ctx.fill();
        ctx.fillStyle = `rgba(255,244,228,${0.55 * e.sweat})`; ellipse(ctx, px, py, 2.6 * sz, 3.8 * sz); ctx.fill(); }
        ctx.fillStyle = rg(ctx, lx * 40 + fx(20), -120, 4, 120, [[0, `rgba(255,240,220,${0.12 * e.sweat})`], [1, 'rgba(255,240,220,0)']]); ctx.fillRect(-300, -300, 600, 600); }
    ctx.restore();
    // rim light on the far edge
    { const rs_ = lx >= 0 ? -1 : 1; ctx.save(); headPath(); ctx.clip(); ctx.beginPath(); ctx.rect(rs_ > 0 ? 30 : -400, -400, 370, 800); ctx.clip();
      ctx.globalCompositeOperation = 'screen'; const rk = (Lt.rimK ?? 0.6) * (1 - 1.1 * Math.abs(yaw));
      for (const [lw, a_] of [[44, 0.12], [22, 0.18], [8, 0.3]]) { ctx.lineWidth = lw; ctx.strokeStyle = lg(ctx, 0, -240, 0, 200, [[0, col(Lt.rim, a_ * 0.3 * rk)], [0.35, col(Lt.rim, a_ * rk)], [0.8, col(Lt.rim, a_ * 0.4 * rk)], [1, col(Lt.rim, 0)]]); headPath(); ctx.stroke(); }
      ctx.restore(); }
    // a thin ink line around the head (the house look: inked, never pure black)
    ctx.strokeStyle = col(shade(S.dark, 0.45), 0.55); ctx.lineWidth = 2.4 / Math.max(0.5, s * 0.6); headPath(); ctx.stroke();
    // ---------------- hair
    ttHair(ctx, PP, e, Lt, t, fx);
    ctx.save(); ctx.translate(0, pf * 0.8);
    for (const sd of [-1, 1]) ttBrow(ctx, PP, e, sd, fx, sd === far ? 0.86 : 1);
    for (const sd of [-1, 1]) ttEye(ctx, PP, e, sd, fx, Lt, t, sd === far ? Math.max(0.62, 1 - Math.abs(yaw) * 0.9) : 1);
    ctx.translate(0, pf * 0.25);
    ttNose(ctx, PP, e, fx, Lt);
    ttMouth(ctx, PP, e, fx, Lt, t, j, sm);
    if (P.moustache || P.chops) ttBeard(ctx, PP, e, fx, chinY, jw);
    if (P.nurseCap) {   // the starched cap of a Toronto General nurse, worn at the back of the head
        ctx.save(); ctx.translate(fx(-14), -236); ctx.rotate(-0.06); ctx.scale(0.78, 0.62); ctx.fillStyle = lg(ctx, -120, 0, 120, 0, [[0, '#d0d0cc'], [0.5, '#ffffff'], [1, '#c4c4c0']]); ctx.beginPath(); ctx.moveTo(-132, 40); ctx.quadraticCurveTo(-150, -40, -60, -70); ctx.lineTo(60, -70); ctx.quadraticCurveTo(150, -40, 132, 40); ctx.quadraticCurveTo(0, 10, -132, 40); ctx.fill(); ctx.strokeStyle = 'rgba(120,120,130,0.5)'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = '#1a1a22'; ctx.beginPath(); ctx.moveTo(-138, 30); ctx.quadraticCurveTo(0, 2, 138, 30); ctx.lineTo(136, 44); ctx.quadraticCurveTo(0, 16, -136, 44); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.translate(0, -pf * 0.25);
    if (e.tear > 0.02 || e.stream > 0.02) ttTears(ctx, PP, e, fx, t);
    ctx.restore();
    if (P.glasses === 'pince') {   // the doctor's pince-nez: two small ovals on the nose, a fine chain to the ear
        ctx.save(); ctx.translate(0, pf * 0.8); ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 3.4;
        for (const sd of [-1, 1]) { ellipse(ctx, sd * 58 + fx(38), 2, 34, 27); ctx.stroke(); ctx.fillStyle = 'rgba(220,235,255,0.10)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,250,240,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sd * 58 + fx(38) - 8, -6, 18, 3.6, 4.6); ctx.stroke(); ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 3.4; }
        ctx.beginPath(); ctx.moveTo(-24 + fx(38), -2); ctx.quadraticCurveTo(fx(40), -14, 24 + fx(38), -2); ctx.stroke();
        ctx.strokeStyle = 'rgba(200,170,90,0.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(92 + fx(38), 6); ctx.quadraticCurveTo(130, 120, 150 * P.w - fx(10), 40); ctx.stroke(); ctx.restore();
    }
    ctx.restore();
}
// ---------------------------------------------------------------- hair (straight hair, drawn as strands)
// combed strands: strokes that flow from a parting (or the crown whorl) to the cap's edge, clipped by the caller
function ttComb(ctx, P, hc, key, lx, style, fx, seed = 1) {
    const r = rngFrom(seed * 13 + 1); ctx.lineCap = 'round';
    const stroke = (x0, y0, cx, cy, x1, y1, w, a, light) => { ctx.strokeStyle = light ? col(tint(hc, 0.3), a * 0.8) : col(shade(hc, 0.35), a * 0.55); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke(); };
    if (style === 'part' || style === 'side') {
        const px = style === 'side' ? -60 + fx(6) : fx(4);
        for (const sd of [-1, 1]) { const span_ = style === 'side' ? (sd < 0 ? 0.5 : 1.25) : 1;
            for (let i = 0; i < 260; i++) { const u = r(), y0 = lerp(-266, -160, Math.pow(r(), 0.8)), ex = px + sd * (95 + 75 * span_) * (0.7 + 0.4 * r()), ey = lerp(-230, 30, u);
                const light = r() < 0.3 && sd * lx > -0.2; stroke(px + sd * 2, y0, px + sd * (40 + 50 * span_), y0 - 20 + (ey - y0) * 0.1, ex, ey, 0.7 + r() * 1.1, light ? 0.16 + r() * 0.16 : 0.22 + r() * 0.25, light); } }
    } else {   // crown whorl, tousled: strands fan out from the crown and fall forward over the brow
        const cx0 = 40 + fx(-8), cy0 = -246;
        for (let i = 0; i < 380; i++) { const a = -Math.PI * 1.05 + r() * Math.PI * 1.1, L_ = 120 + r() * 150, sw = 0.45 + (r() - 0.5) * 0.3;
            const ex = cx0 + Math.cos(a) * L_ * 1.2, ey = cy0 + Math.sin(a) * L_ * 0.6 + L_ * 0.55, mx = cx0 + Math.cos(a + sw) * L_ * 0.6, my = cy0 + Math.sin(a + sw) * L_ * 0.3;
            const light = r() < 0.28; stroke(cx0 + (r() - 0.5) * 20, cy0 + (r() - 0.5) * 14, mx, my, ex, ey, 0.8 + r() * 1.6, light ? 0.14 + r() * 0.16 : 0.2 + r() * 0.3, light); }
    }
}

// behind the head: the bun's mass, long hair at the back, the skull's back mass for short hair
function ttHairBack(ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol || '#2a1a12';
    if (P.hair === 'bun') {
        const bx = 40 + fx(-30), by = -250;
        ctx.fillStyle = rg(ctx, bx - 10, by - 16, 4, 70, [[0, tint(hc, 0.12)], [1, shade(hc, 0.45)]]); ellipse(ctx, bx, by, 74, 52, 0.2); ctx.fill();
        ctx.save(); ellipse(ctx, bx, by, 74, 52, 0.2); ctx.clip(); ctx.strokeStyle = col(shade(hc, 0.5), 0.6); ctx.lineWidth = 2;
        for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.ellipse(bx, by, 70 - k * 7, 48 - k * 5, 0.2 + k * 0.4, 0.4, 2.8); ctx.stroke(); } ctx.restore();
    }
    if (P.hair === 'braids') {
        const hc_ = hc, fall = fbm(t * 0.6, (P.seed || 1) * 3) * 4; { const hc = hc_;
    // braids hang beside the neck, in front of the shoulders, behind the cap
    for (const sd of [-1, 1]) {
        const sw = fbm(t * 0.8, sd * 5 + 2) * 6 + (e.hairLag || 0) * 26 * sd;
        ctx.save(); ctx.translate(sd * 128 + fx(-8), 70);
        for (let k = 0; k < 11; k++) { const yy = k * 28, xx = sd * (k * 2.4) + sw * k / 10, w_ = 17 - k * 0.6, a = k % 2 ? 0.55 : -0.55;
            ctx.save(); ctx.translate(xx, yy); ctx.rotate(a);
            ctx.fillStyle = lg(ctx, -w_, 0, w_, 0, [[0, shade(hc, 0.45)], [0.45, tint(hc, 0.15)], [1, shade(hc, 0.35)]]);
            ctx.beginPath(); ctx.moveTo(-w_, -4); ctx.quadraticCurveTo(0, -24, w_, -4); ctx.quadraticCurveTo(0, 18, -w_, -4); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = col(shade(hc, 0.6), 0.5); ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); }
        ctx.fillStyle = '#b8302a'; ellipse(ctx, sd * 26 + sw, 11 * 28 - 6, 15, 8, sd * 0.4); ctx.fill(); ellipse(ctx, sd * 36 + sw, 11 * 28 + 4, 11, 7, -sd * 0.5); ctx.fill(); ctx.strokeStyle = col(tint(hc, 0.1), 0.8); ctx.lineWidth = 2; for (let q = -2; q <= 2; q++) { ctx.beginPath(); ctx.moveTo(sd * 26 + sw + q * 3, 11 * 28); ctx.lineTo(sd * 26 + sw + q * 5, 11 * 28 + 26); ctx.stroke(); }
        ctx.restore();
    }
        }
    }
}
function ttHair(ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol || '#2a1a12', lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0';
    const fall = fbm(t * 0.6, (P.seed || 1) * 3) * 4 + (e.hairLag || 0) * 20;   // a little life in loose locks
    let pts, flow = 0.35, part = null;
    if (P.hair === 'tousled') {
        pts = [[-154, -36], [-166, -150], [-130, -246], [-50, -288], [60, -290], [140, -232], [166, -130], [154, -40], [140, -66], [134, -112], [110, -142], [68, -146], [30, -126 + fall * 0.5], [-6, -142], [-46, -150], [-92, -152], [-124, -126], [-138, -76]];
        flow = 0.5;
    } else if (P.hair === 'bun' || P.hair === 'braids') {
        pts = [[-150, -10], [-164, -130], [-120, -236], [0, -266], [120, -236], [164, -130], [150, -10], [136, -40], [128, -104], [96, -146], [44, -162], [4, -158], [-44, -162], [-96, -146], [-128, -104], [-136, -40]];
        part = [[fx(4), -262], [fx(4), -158]]; flow = 0;
    } else if (P.hair === 'side') {
        pts = [[-152, -40], [-162, -140], [-120, -240], [-20, -268], [96, -250], [154, -184], [160, -100], [152, -40], [138, -70], [130, -150], [100, -176], [40, -170], [-30, -168], [-82, -170], [-118, -150], [-136, -96]];
        part = [[-62 + fx(6), -250], [-56 + fx(8), -168]]; flow = 1.2;
    } else return;
    const back = (x) => x * fx(1) < 0 && Math.abs(x) > 100;
    const Pp = pts.map(([x, y]) => [x + (back(x) ? fx(-16) * 1.3 : fx(y < -200 ? -14 : 6)), y]);
    const path = () => smoothPath(ctx, Pp, true, 0.85);
    // the shadow the hair casts on the forehead, then the cap
    ctx.save(); ctx.beginPath(); ctx.rect(-200, -200, 400, 120); ctx.clip(); ctx.translate(0, 12); ctx.globalAlpha = 0.3; ctx.filter = 'blur(6px)'; path(); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();
    const r = rngFrom(17), grey = P.grey ?? 0;
    ctx.save(); path(); ctx.clip(); ctx.fillStyle = rg(ctx, lx * 80, -230, 10, 270, [[0, tint(hc, 0.1)], [0.7, hc], [1, shade(hc, 0.5)]]); ctx.fillRect(-220, -320, 440, 360);
    ttComb(ctx, P, hc, key, lx, P.hair === 'tousled' ? 'crown' : (P.hair === 'side' ? 'side' : 'part'), fx, P.seed || 1);
    if (part) { ctx.strokeStyle = col(shade(hc, 0.6), 0.7); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(part[0][0], part[0][1]); ctx.lineTo(part[1][0], part[1][1]); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, lx * 60, -200, 4, 150, [[0, col(key, 0.12 * (Lt.k ?? 1))], [1, col(key, 0)]]); ctx.fillRect(-220, -320, 440, 360);   // sheen on the key side
    ctx.fillStyle = lg(ctx, 0, -60, 0, -10, [[0, col(shade(hc, 0.6), 0)], [1, col(shade(hc, 0.6), 0.5)]]); ctx.fillRect(-220, -60, 440, 60);   // sides darken toward the ears
    if (grey > 0.02) { const r2 = rngFrom(19); ctx.strokeStyle = `rgba(225,222,216,${0.35 * grey})`; ctx.lineWidth = 1.4; for (let k = 0; k < 120; k++) { const px = -160 + r2() * 320, py = -280 + r2() * 240; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 10, py + 12, px + 16, py + 30); ctx.stroke(); } }
    ctx.restore();
    // a soft, broken outer edge (tufts) so the hair reads as hair, not a helmet: short locks pointing outward
    if (P.hair !== 'tousled') { ctx.save(); ctx.filter = 'blur(2.5px)'; ctx.strokeStyle = col(hc, 0.55); ctx.lineWidth = 5; path(); ctx.stroke(); ctx.restore(); }
    if (P.hair === 'tousled') { const r3 = rngFrom(23), n_ = 8, up = Pp.slice(0, n_); const L0 = 13;
      for (let k = 0; k < up.length - 1; k++) { const a = up[k], b = up[k + 1];
        for (let q = 0; q < 7; q++) { const u = (q + r3()) / 7, px = lerp(a[0], b[0], u), py = lerp(a[1], b[1], u), dl = Math.hypot(px, py + 70) || 1, nx = px / dl, ny = (py + 70) / dl;
          const L_ = L0 * (0.5 + r3()), w_ = 4 + r3() * 3.5, bend = (r3() - 0.3) * 0.8, tx = -ny, ty = nx;
          ctx.fillStyle = r3() < 0.6 ? shade(hc, 0.05) : hc;
          ctx.beginPath(); ctx.moveTo(px - tx * w_ - nx * 6, py - ty * w_ - ny * 6); ctx.quadraticCurveTo(px + nx * L_ * 0.6 + tx * bend * 8, py + ny * L_ * 0.6 + ty * bend * 8, px + nx * L_ + tx * bend * 10, py + ny * L_ + ty * bend * 10); ctx.quadraticCurveTo(px + nx * L_ * 0.3, py + ny * L_ * 0.3, px + tx * w_ - nx * 6, py + ty * w_ - ny * 6); ctx.closePath(); ctx.fill(); } } }
    // loose locks over the forehead (tousled)
    if (P.hair === 'tousled') { ctx.lineCap = 'round';
        for (const [x0, y0, x1, y1, w] of [[-10, -200, 10, -132, 14], [30, -206, 52, -142, 12], [-50, -196, -40, -148, 10], [70, -200, 92, -152, 9]]) {
            const sw = fall * (x0 > 0 ? 1 : 0.7);
            // a lock = a few fine strands that thin out toward the tip (no solid wedge)
            const rr = rngFrom(Math.round(x0 * 7 + 400));
            for (let q = 0; q < 7; q++) { const o = (q / 6 - 0.5) * w * 1.4, ex_ = x1 + sw + fx(4) + (rr() - 0.5) * 8 - o * 0.25, ey_ = y1 - rr() * 14;
                ctx.globalAlpha = 0.8; ctx.strokeStyle = q % 3 ? shade(hc, 0.05 + rr() * 0.12) : tint(hc, 0.14); ctx.lineWidth = 2 + rr() * 2;
                ctx.beginPath(); ctx.moveTo(x0 + o + fx(-6), y0 - 6); ctx.quadraticCurveTo(x0 + o * 0.7 + fx(-2) + (x1 - x0) * 0.25, (y0 + y1) / 2, ex_, ey_); ctx.stroke(); }
            ctx.globalAlpha = 1; ctx.strokeStyle = col(key, 0.12); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0 + fx(-6), y0 + 10); ctx.quadraticCurveTo(x0 + fx(-2) + 2, (y0 + y1) / 2, x1 + sw + fx(4) - 2, y1 - 6); ctx.stroke(); } }
}
function ttBrow(ctx, P, e, sd, fx, w) {
    const up = e.browUp * 10 + e.browIn * 4 + e.browKick * 9, inn = e.browIn * 18 - e.browDown * 10, out = e.browDown * 4 - e.browUp * 2;
    const xi = sd * (26 - e.browIn * 4) + fx(40), xo = sd * 108 * w + fx(34), xm = sd * 70 * w + fx(38);
    const yi = -38 - inn - up + e.squint * 4, ym = -52 - up + e.browIn * 2 + e.squint * 5, yo = -36 - up + out + e.squint * 4;
    const bw = P.browW || 1, bc = P.hairCol ? ttHex(mix(P.hairCol, '#0c0806', P.female ? 0.25 : 0.4)) : '#140c0a';
    ctx.fillStyle = col(mix(bc, '#6a645c', (P.grey ?? 0) * 0.6));
    ctx.beginPath(); ctx.moveTo(xi, yi + 6 - 2 * (bw - 1)); ctx.quadraticCurveTo(xm, ym - 4 - 4 * (bw - 1), xo, yo); ctx.quadraticCurveTo(xm, ym + 6 + 3 * (bw - 1), xi, yi + 16 + 4 * (bw - 1)); ctx.closePath(); ctx.fill();
    // hair strokes
    ctx.strokeStyle = 'rgba(70,50,40,0.35)'; ctx.lineWidth = 1.2;
    for (let k = 0; k < 14; k++) { const u = k / 13, px = lerp(xi, xo, u), py = lerp(yi + 11, yo + 2, u) - Math.sin(u * Math.PI) * (yi - ym) * 0.8; ctx.beginPath(); ctx.moveTo(px, py + 3); ctx.lineTo(px + sd * 6, py - 2); ctx.stroke(); }
    // the grief/fear knot between the brows
    if (sd === 1 && e.browIn > 0.2) { ctx.strokeStyle = col(P.skin.dark, 0.5 * e.browIn); ctx.lineWidth = 3; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * 10 + fx(40), -60); ctx.quadraticCurveTo(k * 14 + fx(40), -44, k * 8 + fx(40), -30); ctx.stroke(); } }
}
function ttEye(ctx, P, e, sd, fx, Lt, t, w) {
    const S = P.skin, sz = P.eyeS;
    const cx = sd * 64 + fx(38), cy = -2 - 6 * e.cheek;
    const blink = clamp(e.blink);
    const sq = clamp(e.squint + e.cheek * 0.25 + e.smile * 0.1);   // BWCM V2: a smile lifts the cheeks, it does not shut the eyes
    let op = ((sd < 0 ? (e.openL ?? e.open) : (e.openR ?? e.open)) * (1 - 0.5 * sq) + e.wide * 0.55) * (1 - blink);
    const ew = 32 * sz * w, ih = -18.5 * sz * op, lo = (12.5 * op - sq * 11.5) * sz;   // BWCM V2: a more open, readable eye
    const xi = cx - sd * ew * 0.95, xo = cx + sd * ew;
    const upper = () => { ctx.moveTo(xi, cy + 2); ctx.bezierCurveTo(cx - sd * ew * 0.4, cy + ih * 1.25, cx + sd * ew * 0.45, cy + ih * 1.2, xo, cy - 2 + sq * 3); };
    const lower = () => { ctx.bezierCurveTo(cx + sd * ew * 0.4, cy + Math.max(lo, ih * 0.2 + 2) * 1.1, cx - sd * ew * 0.45, cy + Math.max(lo, ih * 0.2 + 2) * 1.05, xi, cy + 2); };
    // sclera
    ctx.save();
    ctx.beginPath(); upper(); lower(); ctx.closePath();
    ctx.fillStyle = '#d8ccc0'; ctx.fill(); ctx.clip();
    // red, wet eyes when crying
    { const red = clamp(e.tear * 0.25 + e.strain * 0.25 + e.spasm * 0.35 + e.flush * 0.15); if (red > 0.02) { ctx.fillStyle = `rgba(190,80,70,${red})`; ctx.fillRect(cx - 50, cy - 30, 100, 60);
        ctx.strokeStyle = `rgba(170,40,40,${red * 1.4})`; ctx.lineWidth = 0.9; const rr = rngFrom(sd * 7 + 3); for (let k = 0; k < 7; k++) { const a0 = rr() * TAU; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a0) * 30, cy + Math.sin(a0) * 14); ctx.quadraticCurveTo(cx + Math.cos(a0) * 22 + 3, cy + Math.sin(a0) * 9, cx + Math.cos(a0) * 16, cy + Math.sin(a0) * 6); ctx.stroke(); } } }
    ctx.fillStyle = lg(ctx, 0, cy - 20, 0, cy + 10, [[0, 'rgba(40,20,10,0.55)'], [1, 'rgba(40,20,10,0)']]); ctx.fillRect(cx - 50, cy - 30, 100, 60);
    // iris & pupil
    const ix = cx + e.lookX * 12 * w + fx(4), iy = cy + e.lookY * 6 + (ih + lo) * 0.12 + 3 * clamp(e.wide - 0.3);
    const pu = 0.42 - 0.16 * clamp(e.wide - 0.2);   // fear: the pupils contract, white shows above the iris
    ctx.fillStyle = rg(ctx, ix, iy, 2, 15 * sz, [[0, '#120804'], [pu, '#120804'], [pu + 0.08, P.iris], [0.9, shade(P.iris, -0.3)], [1, '#0a0604']]);
    ellipse(ctx, ix, iy, 15.6 * sz * Math.min(1, w + 0.1), 15.6 * sz); ctx.fill();
    ctx.fillStyle = rg(ctx, ix, iy - 9 * sz, 1, 12 * sz, [[0, 'rgba(0,0,0,0.28)'], [1, 'rgba(0,0,0,0)']]); ellipse(ctx, ix, iy - 7 * sz, 15 * sz, 9 * sz); ctx.fill();   // the upper lid's shadow on the iris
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
    // age: a hooded upper lid, bags under the eyes, fine lines at the corners even at rest
    const ag = P.age || 0, sag = clamp((ag - 0.35) / 0.65);
    if (sag > 0.02) { ctx.fillStyle = col(shade(S.base, 0.05), 0.9 * sag); ctx.beginPath(); ctx.moveTo(xi - sd * 4, cy - 4); ctx.bezierCurveTo(cx - sd * ew * 0.3, cy + ih * 1.3 - 18, cx + sd * ew * 0.6, cy + ih * 1.25 - 14 + sag * 10, xo + sd * 8, cy - 4 + sag * 6); ctx.bezierCurveTo(cx + sd * ew * 0.5, cy + ih * 1.2 - 4 + sag * 6, cx - sd * ew * 0.3, cy + ih * 1.25 - 8, xi - sd * 4, cy - 4); ctx.fill();
        ctx.strokeStyle = col(S.dark, 0.5 * sag); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(xi, cy - 6); ctx.bezierCurveTo(cx - sd * ew * 0.3, cy + ih * 1.25 - 6, cx + sd * ew * 0.6, cy + ih * 1.2 - 2 + sag * 8, xo + sd * 8, cy - 2 + sag * 6); ctx.stroke(); }
    if (ag > 0.3) { const a = clamp((ag - 0.3) / 0.7); ctx.strokeStyle = col(S.dark, 0.5 * a); ctx.lineWidth = 2.5; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(xi + sd * 4, cy + 18 + k * 12 + lo * 0.3); ctx.quadraticCurveTo(cx, cy + 34 + k * 14 + lo * 0.4, xo - sd * 4, cy + 14 + k * 10 + lo * 0.3); ctx.stroke(); } }
    // crow's feet when the cheeks squeeze the eyes (and at rest, with age)
    if ((sq > 0.25 || ag > 0.45) && !P.child) { ctx.strokeStyle = col(S.dark, 0.5 * Math.max(sq - 0.25, (ag - 0.45) * 0.8)); ctx.lineWidth = 2.2; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(xo + sd * 6, cy + k * 7); ctx.quadraticCurveTo(xo + sd * 16, cy + k * 9 - 2, xo + sd * 26, cy + k * 13); ctx.stroke(); } }
}
function ttNose(ctx, P, e, fx, Lt) {
    const S = P.skin, nw = P.noseW, lx = Lt.x ?? 0.5, nx = fx(54);
    // bridge: shadow on the side away from the key
    { const sd = lx > 0 ? -1 : 1; ctx.save(); ctx.translate(nx + sd * 16, 30); ctx.scale(0.3, 1); ctx.fillStyle = rg(ctx, 0, 0, 2, 62, [[0, col(S.dark, 0.26)], [0.6, col(S.dark, 0.1)], [1, col(S.dark, 0)]]); ellipse(ctx, 0, 0, 64, 64); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(nx - sd * 10, 20); ctx.scale(0.25, 1); ctx.fillStyle = rg(ctx, 0, 0, 2, 56, [[0, col(S.light, 0.22)], [1, col(S.light, 0)]]); ellipse(ctx, 0, 0, 58, 58); ctx.fill(); ctx.restore(); }
    // turned: the bridge's far edge and the near cheek's shadow show the nose's volume
    const ay = Math.abs(e.yaw);
    if (ay > 0.12) { const sd = e.yaw > 0 ? 1 : -1, k = clamp((ay - 0.12) * 3);
        ctx.strokeStyle = col(S.dark, 0.35 * k); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(nx - sd * 4, -30); ctx.quadraticCurveTo(nx + sd * 10, 30, nx + sd * 30 * nw, 62); ctx.stroke();
        ctx.fillStyle = rg(ctx, nx - sd * 34, 56, 4, 46, [[0, col(S.dark, 0.3 * k)], [1, col(S.dark, 0)]]); ellipse(ctx, nx - sd * 34, 56, 40, 40); ctx.fill(); }
    // alae (wings) and tip
    const fl = 1 + 0.22 * clamp(e.flare + e.jaw * 0.4 + e.smile * 0.2);
    for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, nx + sd * 30 * nw * fl, 74, 2, 22, [[0, shade(S.base, 0.05)], [1, shade(S.base, 0.3)]]); ellipse(ctx, nx + sd * 28 * nw * fl, 76, 17 * nw, 15); ctx.fill(); }
    ctx.fillStyle = rg(ctx, nx + lx * 6, 62, 2, 30, [[0, S.light], [0.6, S.base], [1, shade(S.base, 0.2)]]); ellipse(ctx, nx, 70, 24 * nw, 20); ctx.fill();
    ctx.fillStyle = `rgba(255,236,210,0.28)`; ellipse(ctx, nx + lx * 7, 62, 7, 5); ctx.fill();
    // nostrils
    for (const sd of [-1, 1]) { ctx.fillStyle = col(shade(S.dark, 0.35), 0.78); ellipse(ctx, nx + sd * 14 * nw * fl, 86, 6.4 * nw * fl, 3.6, sd * 0.35); ctx.fill(); }
    // alar crease
    ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 2.5; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(nx + sd * 28 * nw * fl, 76, 16 * nw, sd > 0 ? -1.2 : Math.PI + 1.2, sd > 0 ? 1.4 : Math.PI - 1.4, sd < 0); ctx.stroke(); }
    // philtrum shadow
    ctx.fillStyle = rg(ctx, nx * 0.8, 102, 2, 16, [[0, col(S.dark, 0.3)], [1, col(S.dark, 0)]]); ellipse(ctx, nx * 0.8, 102, 12, 14); ctx.fill();
}
// the mouth. Besides speech/smile/laugh shapes it draws the tetanus grin: lips retracted off clenched teeth (both
// rows meeting at the bite line), corners pulled out and up, lips thinned and trembling under strain.
function ttMouth(ctx, P, e, fx, Lt, t, j, sm) {
    if (clamp(e.risus) < 0.05 && clamp(e.clench) < 0.05 && clamp(e.teethOnly) < 0.05 && clamp(e.lock) < 0.5 && !(e.strain > 0.1)) return ltMouthN(ctx, P, e, fx, Lt, t, j, sm);
    const S = P.skin, mx = fx(46), lt = P.lipT, rs = clamp(e.risus), cl = clamp(e.clench);
    const ret = clamp(Math.max(cl * 0.8, rs * 0.95, e.teethOnly));            // lip retraction
    const trem = (e.strain * 0.9 + e.spasm * 1.2) * 1.6;                        // lip tremble (px)
    const tw = k => trem ? Math.sin(t * 37 + k * 1.9) * trem + Math.sin(t * 59 + k) * trem * 0.5 : 0;
    const cw = (46 + 22 * sm + 6 * j - 6 * e.press + 40 * rs + 6 * cl) * (P.child ? 0.92 : 1);
    const cy = 124 - 14 * sm - 24 * rs + 6 * j * (1 - sm) + 6 * e.frown;
    const yb = 122 - 4 * sm - 5 * rs;                                           // bite line (teeth meet)
    const upI = 119 - 7 * sm - 6 * j - 4 * e.teethOnly - 14 * ret + tw(1), loI = 125 + 62 * j + 3 * sm + 3 * e.teethOnly + 13 * ret + tw(2);
    const upO = Math.min(104 - 3 * sm - 4 * rs, upI - 15 * lt * (1 - 0.45 * ret)) + tw(3) * 0.5, loO = loI + (19 - 7 * j) * lt * (1 - 0.45 * ret);
    const dr_ = clamp(((P.age || 0) - 0.4) / 0.6) * 9 * (1 - sm) * (1 - rs);
    // involuntary grin: asymmetric. One corner is dragged wider and higher than the other (the cramp is never even),
    // the upper lip is lifted on that side, and the asymmetry flickers with the spasm.
    const aS = (P.asymSide ?? 1), rA = (rs * 0.9 + cl * 0.3) * (1 + 0.25 * Math.sin(t * 3.1 + 1)) + (e.lift || 0);
    const L_ = [mx - cw * (1 - 0.07 * rA * aS), cy + e.asym * 14 + dr_ + tw(4) + 6 * rA * aS], R_ = [mx + cw * (1 + 0.09 * rA * aS), cy - e.asym * 14 + dr_ + tw(5) - 7 * rA * aS];
    const open = Math.max(clamp((loI - upI - 9) / 20), ret > 0.05 ? 1 : 0);
    const flat = ret * 0.55 + rs * 0.45;                                                     // the grin's inner edges flatten (rectangular)
    const cav = () => { ctx.beginPath(); ctx.moveTo(L_[0], L_[1]); ctx.bezierCurveTo(mx - cw * (0.6 + flat * 0.3), upI - 2, mx + cw * (0.6 + flat * 0.3), upI - 2, R_[0], R_[1]); ctx.bezierCurveTo(mx + cw * (0.75 + flat * 0.2), loI + 2 + 10 * j, mx - cw * (0.75 + flat * 0.2), loI + 2 + 10 * j, L_[0], L_[1]); ctx.closePath(); };
    if (open > 0.01) {
        cav(); ctx.fillStyle = rg(ctx, mx, (upI + loI) / 2, 4, 70, [[0, '#4a1414'], [1, '#160404']]); ctx.fill();
        ctx.save(); cav(); ctx.clip();
        if (j > 0.12) { ctx.fillStyle = rg(ctx, mx, loI + 8, 4, cw * 0.8, [[0, '#a04848'], [1, '#5a1e1e']]); ellipse(ctx, mx, loI + 4 + 6 * j, cw * 0.62, 12 + 14 * j); ctx.fill(); }
        // gums show when the lip is drawn far up
        const gumH = clamp((yb - 20 - upI) / 10);
        if (gumH > 0) { ctx.fillStyle = col(S.gum || '#c87a78', 0.9); ctx.fillRect(mx - cw, upI - 12, cw * 2, yb - 18 - upI + 12); }
        // teeth: individual crowns along the dental arch, narrowing and darkening toward the corners
        const grind = e.strain * 1.5 * Math.sin(t * 41);
        const TEETH = [[0, 0.17, 1], [0.17, 0.15, 0.95], [0.32, 0.14, 0.9], [0.46, 0.12, 0.85], [0.58, 0.11, 0.8], [0.69, 0.1, 0.75], [0.79, 0.09, 0.7], [0.88, 0.08, 0.65]];
        const arch = u => (8 * sm + 12 * rs) * u * u;                         // the smile arc lifts the outer teeth
        const rows = (ret > 0.05 || j > 0.25) ? [0, 1] : [0];
        for (const row of rows) for (const sd of [-1, 1]) for (const [u0, wu, sh] of TEETH) {
            const u1 = u0 + wu, xa = mx + sd * u0 * cw * 0.98 + (row ? grind : 0), xb = mx + sd * u1 * cw * 0.98 + (row ? grind : 0);
            const um = (u0 + u1) / 2, dk = 1 - sh;
            const tk = (row * 31 + sd * 7 + Math.round(u0 * 100)), irr = (hash(tk + (P.seed || 1) * 3) - 0.5) * 3.2 * (P.teethIrr ?? 1);   // slightly uneven crowns
            const tilt_ = (sd > 0 ? -1 : 1) * 3 * rA * aS * um;                                                                      // the bite line tilts with the pulled corner
            const top = row ? yb + 62 * j - arch(um) * 0.6 + 1 + tilt_ : upI - 14, bot = row ? loI + 10 : yb - arch(um) + (sd * u0 < 0.01 && u0 === 0 ? 1 : 0) + irr + tilt_;
            const tipY = row ? top : bot, len = Math.abs(bot - top);
            if (len < 1) continue;
            ctx.fillStyle = lg(ctx, 0, top, 0, bot, row ? [[0, ttHex(mix('#efe6d4', '#3a2420', dk * 0.9))], [1, ttHex(mix('#cfc0a6', '#2a1410', dk))]] : [[0, ttHex(mix('#d6c8b0', '#2a1410', dk))], [1, ttHex(mix('#f4ecdc', '#3a2420', dk * 0.9))]]);
            ctx.beginPath(); const rr = Math.min(5, Math.abs(xb - xa) * 0.3);
            if (row) { ctx.moveTo(xa, bot); ctx.lineTo(xa, tipY + rr); ctx.quadraticCurveTo(xa, tipY, xa + (xb - xa) * 0.3, tipY); ctx.lineTo(xb - (xb - xa) * 0.3, tipY); ctx.quadraticCurveTo(xb, tipY, xb, tipY + rr); ctx.lineTo(xb, bot); }
            else { ctx.moveTo(xa, top); ctx.lineTo(xa, tipY - rr); ctx.quadraticCurveTo(xa, tipY, xa + (xb - xa) * 0.3, tipY); ctx.lineTo(xb - (xb - xa) * 0.3, tipY); ctx.quadraticCurveTo(xb, tipY, xb, tipY - rr); ctx.lineTo(xb, top); }
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = `rgba(90,60,50,${0.35 + dk * 0.3})`; ctx.lineWidth = 1.3; ctx.stroke();
            if (!row && u0 < 0.35) { ctx.fillStyle = 'rgba(255,255,250,0.35)'; ctx.fillRect(Math.min(xa, xb) + 2, top + 4, Math.abs(xb - xa) * 0.35, Math.max(0, bot - top - 10)); }
        }
        // the bite line, and the dark gap between the rows when the jaw manages to part
        ctx.strokeStyle = `rgba(40,16,12,${0.55})`; ctx.lineWidth = 1.6; ctx.beginPath();
        for (let k = 0; k <= 16; k++) { const u = -1 + k / 8, xx = mx + u * cw * 0.98, yy = yb - arch(Math.abs(u)) + 1 - u * 3 * rA * aS * Math.abs(u); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
        // shadow under the upper lip, and the dark buccal corridors at the corners
        ctx.fillStyle = lg(ctx, 0, upI - 4, 0, upI + 12, [[0, 'rgba(40,12,8,0.5)'], [1, 'rgba(40,12,8,0)']]); ctx.fillRect(mx - cw, upI - 6, cw * 2, 20);
        ctx.fillStyle = lg(ctx, mx - cw, 0, mx + cw, 0, [[0, 'rgba(20,6,6,0.85)'], [0.18, 'rgba(20,6,6,0.15)'], [0.82, 'rgba(20,6,6,0.15)'], [1, 'rgba(20,6,6,0.85)']]); ctx.fillRect(mx - cw, upI - 14, cw * 2, loI - upI + 30);
        ctx.restore();
    }
    // upper lip
    ctx.fillStyle = lg(ctx, 0, upO, 0, upI, [[0, S.lip], [1, shade(S.lip, 0.25)]]);
    ctx.beginPath(); ctx.moveTo(L_[0], L_[1]);
    ctx.bezierCurveTo(mx - cw * 0.65, upO + 8 + 4 * sm + 3 * rs, mx - 22, upO - 2, mx - 10, upO);
    ctx.quadraticCurveTo(mx, upO + 5 - 2 * ret, mx + 10, upO);
    ctx.bezierCurveTo(mx + 22, upO - 2 - 3 * rA * aS, mx + cw * 0.65, upO + 8 + 4 * sm + 3 * rs - 7 * rA * aS, R_[0], R_[1]);
    if (open > 0.01) ctx.bezierCurveTo(mx + cw * (0.6 + flat * 0.3), upI - 2, mx - cw * (0.6 + flat * 0.3), upI - 2, L_[0], L_[1]);
    else ctx.bezierCurveTo(mx + cw * 0.5, upI + 2 + 4 * sm, mx - cw * 0.5, upI + 2 + 4 * sm, L_[0], L_[1]);
    ctx.closePath(); ctx.fill();
    // lower lip
    ctx.fillStyle = lg(ctx, 0, loI, 0, loO, [[0, shade(S.lip, 0.15)], [0.5, S.lipL], [1, S.lip]]);
    ctx.beginPath(); ctx.moveTo(L_[0], L_[1]);
    if (open > 0.01) ctx.bezierCurveTo(mx - cw * (0.75 + flat * 0.2), loI + 2 + 10 * j, mx + cw * (0.75 + flat * 0.2), loI + 2 + 10 * j, R_[0], R_[1]);
    else ctx.bezierCurveTo(mx - cw * 0.5, upI + 2 + 4 * sm, mx + cw * 0.5, upI + 2 + 4 * sm, R_[0], R_[1]);
    ctx.bezierCurveTo(mx + cw * 0.7, loO + 4 + 8 * j, mx - cw * 0.7, loO + 4 + 8 * j, L_[0], L_[1]);
    ctx.closePath(); ctx.fill();
    // lip edge ink (thin) and the lower-lip highlight
    ctx.strokeStyle = col(shade(S.lip, 0.5), 0.3); ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = `rgba(255,220,200,${0.22 * (1 - 0.5 * ret)})`; ellipse(ctx, mx + (Lt.x ?? 0.5) * 8, (loI + loO) / 2 + 4 + 4 * j, cw * 0.35 * (1 - 0.3 * ret), 4 * (1 - 0.4 * ret)); ctx.fill();
    // corner creases; in the cramped grin the corners are hard, deep and drawn back
    ctx.strokeStyle = col(S.dark, 0.55 + 0.25 * rs); ctx.lineWidth = 3 + 1.5 * rs; ctx.lineCap = 'round';
    for (const [sd, p] of [[-1, L_], [1, R_]]) { ctx.beginPath(); ctx.moveTo(p[0] - sd * 2, p[1]); ctx.quadraticCurveTo(p[0] + sd * (8 + 6 * rs), p[1] - 4 * sm - 6 * rs, p[0] + sd * (10 + 8 * rs), p[1] - 12 * Math.max(sm, rs) + 2); ctx.stroke(); }
    if (!(open > 0.01)) { ctx.strokeStyle = col(shade(S.lip, 0.72)); ctx.lineWidth = 2.2 + 1.5 * e.press; ctx.beginPath(); ctx.moveTo(L_[0], L_[1]); ctx.bezierCurveTo(mx - cw * 0.5, upI + 2 + 4 * sm, mx + cw * 0.5, upI + 2 + 4 * sm, R_[0], R_[1]); ctx.stroke(); }
    // shadow under the lower lip (chin crease)
    ctx.fillStyle = rg(ctx, mx, loO + 14 + 8 * j, 2, 30, [[0, col(S.dark, 0.4)], [1, col(S.dark, 0)]]); ellipse(ctx, mx, loO + 14 + 8 * j, 34 + 20 * rs, 12); ctx.fill();
}
// facial hair: the doctor's grey moustache and side-whiskers (mutton chops), an old smith's moustache
function ttBeard(ctx, P, e, fx, chinY, jw) {
    const hc = P.hairCol || '#2a1a12', sm = clamp(e.smile), rs = clamp(e.risus);
    if (P.chops) for (const sd of [-1, 1]) {
        ctx.save(); ctx.globalAlpha = P.chops * 0.85;
        const pts = [[sd * 148, -40], [sd * 150, 40], [sd * 132 * jw, 112], [sd * 112 * jw, 146], [sd * 100 * jw, 132], [sd * 116 * jw, 92], [sd * 126, 20], [sd * 132, -36]].map(([x, y]) => [x + fx(sd * x > 0 ? -10 : 6), y]);
        smoothPath(ctx, pts, true, 0.7); ctx.fillStyle = rg(ctx, sd * 130, 40, 4, 120, [[0, tint(hc, 0.1)], [1, shade(hc, 0.4)]]); ctx.fill();
        ctx.save(); smoothPath(ctx, pts, true, 0.7); ctx.clip(); { const r = rngFrom(sd + 9); ctx.lineCap = 'round'; for (let k = 0; k < 70; k++) { const x0 = sd * (100 + r() * 54), y0 = -40 + r() * 190; ctx.strokeStyle = r() < 0.4 ? col(tint(hc, 0.3), 0.4) : col(shade(hc, 0.45), 0.4); ctx.lineWidth = 1.2 + r(); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 - sd * 6, y0 + 14, x0 - sd * 4, y0 + 30); ctx.stroke(); } } ctx.restore();
        { const r = rngFrom(sd + 19); ctx.fillStyle = col(shade(hc, 0.1), 0.6); for (let k = 0; k < 18; k++) { const u = k / 18, a = pts[3], b = pts[4]; const px = lerp(pts[2][0], pts[5][0], u), py = lerp(pts[2][1], pts[5][1], u) + r() * 30; ellipse(ctx, px - sd * r() * 6, py, 3, 6, sd * 0.4); ctx.fill(); } }
        ctx.restore();
    }
    if (P.moustache) {
        ctx.save(); ctx.globalAlpha = P.moustache; const mx = fx(46), w = 58 + 18 * sm + 26 * rs, y0 = 98 - 4 * rs;
        const pts = [[mx - w, 126 - 10 * sm - 18 * rs], [mx - w * 0.6, 100], [mx - 8, y0 - 6], [mx, y0 - 2], [mx + 8, y0 - 6], [mx + w * 0.6, 100], [mx + w, 126 - 10 * sm - 18 * rs], [mx + w * 0.5, 120 - 8 * rs], [mx, 112 - 6 * rs], [mx - w * 0.5, 120 - 8 * rs]];
        smoothPath(ctx, pts, true, 0.6); ctx.fillStyle = rg(ctx, mx, 100, 4, 70, [[0, tint(hc, 0.15)], [1, shade(hc, 0.35)]]); ctx.fill();
        ctx.save(); smoothPath(ctx, pts, true, 0.6); ctx.clip(); const pt = ctx.createPattern(ttStrandTile(hc), 'repeat'); if (pt.setTransform) pt.setTransform(new DOMMatrix().rotateSelf(80)); ctx.fillStyle = pt; ctx.fillRect(mx - 100, 80, 200, 60); ctx.restore();
        ctx.restore();
    }
}
// tears: welling on the lower lid, then running down the cheek along a fixed path; several drops at different times
function ttTears(ctx, P, e, fx, t) {
    for (const sd of [-1, 1]) {
        const cx = sd * 64 + fx(38), cy = -2 - 6 * e.cheek;
        const x0 = cx - sd * 14, y0 = cy + 12;
        // pooled tear on the lid
        if (e.tear > 0.05) { ctx.fillStyle = `rgba(230,240,255,${0.35 * e.tear})`; ellipse(ctx, cx - sd * 6, cy + 11 - e.squint * 8, 26, 4); ctx.fill(); ctx.fillStyle = `rgba(255,255,255,${0.7 * e.tear})`; ellipse(ctx, cx - sd * 12, cy + 9 - e.squint * 8, 5, 2); ctx.fill(); }
        if (e.stream <= 0.02) continue;
        // stream path down the cheek (bends around the cheek apple)
        const path = u => [x0 + sd * (8 + 26 * Math.sin(u * 2.2) + 10 * u), y0 + 4 + u * 170 + 12 * Math.sin(u * 5 + sd)];
        ctx.save(); ctx.lineCap = 'round';
        ctx.strokeStyle = lg(ctx, 0, y0, 0, y0 + 180, [[0, `rgba(220,235,255,${0.16 * e.stream})`], [1, 'rgba(220,235,255,0)']]); ctx.lineWidth = 9; ctx.beginPath();
        const len = clamp(e.stream * 1.1);
        for (let k = 0; k <= 20; k++) { const p = path(k / 20 * len); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
        ctx.strokeStyle = lg(ctx, 0, y0, 0, y0 + 180, [[0, `rgba(255,255,255,${0.35 * e.stream})`], [0.6, `rgba(255,255,255,${0.12 * e.stream})`], [1, 'rgba(255,255,255,0)']]); ctx.lineWidth = 1.6; ctx.beginPath();
        for (let k = 0; k <= 20; k++) { const p = path(k / 20 * len); k ? ctx.lineTo(p[0] - 1.5, p[1]) : ctx.moveTo(p[0] - 1.5, p[1]); } ctx.stroke();
        // drops sliding down
        for (let d = 0; d < 3; d++) {
            const ph = ((t * 0.55 + d * 0.37 + (sd > 0 ? 0.2 : 0)) % 1), u = easeIn(ph, 1.6) * len;
            const p = path(u), a = Math.sin(ph * Math.PI) * e.stream;
            ctx.fillStyle = `rgba(235,245,255,${0.3 * a})`; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 12); ctx.quadraticCurveTo(p[0] + 5.5, p[1] + 2, p[0], p[1] + 6); ctx.quadraticCurveTo(p[0] - 5.5, p[1] + 2, p[0], p[1] - 12); ctx.fill();
            ctx.fillStyle = `rgba(255,255,255,${0.7 * a})`; ellipse(ctx, p[0] - 2, p[1] - 1, 1.6, 2.4); ctx.fill();
        }
        ctx.restore();
    }
}
// ---------------------------------------------------------------- neck, shoulders, chest, clothing (behind the head)
// the neck shows the spasm: sternocleidomastoid cords, platysma bands, a working Adam's apple (men)
function ttBust(ctx, P, e, Lt, t, o) {
    const S = P.skin, nk = 68 * P.neck, sh = -e.shoulders * 34, br = e.breath * 16, lx = Lt.x ?? 0.5;
    const shW = (P.shW ?? (P.child ? 250 : 330)) * (P.female ? 0.95 : 1.1) * (1 - 0.1 * clamp(e.waste || 0)), top = 300 + sh - br, nc = clamp(e.neck);
    // neck
    ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, shade(S.base, 0.35)], [0.5 + lx * 0.2, S.base], [1, shade(S.base, 0.4)]]);
    ctx.beginPath(); ctx.moveTo(-nk, 120); ctx.lineTo(-nk - 6 - nc * 6, 300 + sh); ctx.lineTo(nk + 6 + nc * 6, 300 + sh); ctx.lineTo(nk, 120); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rg(ctx, 0, 200, 4, 110, [[0, col(S.dark, 0.6)], [1, col(S.dark, 0)]]); ellipse(ctx, 0, 210 + 40 * e.jaw, Math.min(90, nk * 0.98), 60); ctx.fill();
    if (nc > 0.03) {
        for (const sd of [-1, 1]) {   // the cords: highlight ridge + shadow groove, from behind the ear to the notch
            ctx.lineCap = 'round';
            ctx.strokeStyle = col(S.light, 0.4 * nc); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(sd * (nk - 4), 140); ctx.quadraticCurveTo(sd * (nk * 0.6), 230, sd * 20, top + 4); ctx.stroke();
            ctx.strokeStyle = col(S.dark, 0.45 * nc); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sd * (nk - 18), 150); ctx.quadraticCurveTo(sd * (nk * 0.4), 230, sd * 6, top - 4); ctx.stroke();
            ctx.strokeStyle = col(S.dark, 0.3 * nc); ctx.lineWidth = 3; for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(sd * (24 + k * 18), 196); ctx.lineTo(sd * (30 + k * 24), top + 10); ctx.stroke(); }   // platysma
        }
    }
    if (!P.female && !P.child) { ctx.fillStyle = rg(ctx, 4, 226 - nc * 6, 2, 20, [[0, col(S.light, 0.22 + 0.15 * nc)], [1, col(S.light, 0)]]); ellipse(ctx, 4, 228 - nc * 6, 14, 20); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.18); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(4, 234 - nc * 6, 12, 0.6, 2.5); ctx.stroke(); }
    if ((P.age || 0) > 0.4) { const a = clamp((P.age - 0.4) / 0.6); ctx.strokeStyle = col(S.dark, 0.35 * a); ctx.lineWidth = 3; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(-nk + 6, 236 + k * 30); ctx.quadraticCurveTo(0, 248 + k * 30, nk - 6, 236 + k * 30); ctx.stroke(); } }
    if (e.sweat > 0.2) { const r = rngFrom(3); for (let k = 0; k < 8; k++) { ctx.fillStyle = `rgba(255,244,228,${0.45 * e.sweat})`; ellipse(ctx, (r() - 0.5) * nk * 1.6, 150 + r() * 130, 2.4, 3.6); ctx.fill(); } }
    // shoulders + chest (skin) under the clothes
    const shoulders = (wid, lift = 0) => { ctx.beginPath(); ctx.moveTo(-nk - 4, 250 + sh * 0.6 - lift); ctx.quadraticCurveTo(-nk - 60, top + 10 - lift, -wid + 30, top + 40 - lift); ctx.quadraticCurveTo(-wid - 10, top + 70, -wid - 20, top + 220); ctx.lineTo(-wid - 20, 2600); ctx.lineTo(wid + 20, 2600); ctx.lineTo(wid + 20, top + 220); ctx.quadraticCurveTo(wid + 10, top + 70, wid - 30, top + 40 - lift); ctx.quadraticCurveTo(nk + 60, top + 10 - lift, nk + 4, 250 + sh * 0.6 - lift); ctx.closePath(); };
    ctx.fillStyle = lg(ctx, -shW, 0, shW, 0, [[0, shade(S.base, 0.5)], [0.5 + lx * 0.25, S.base], [1, shade(S.base, 0.55)]]); shoulders(shW); ctx.fill();
    const cloth = (c, lift = 0, wid = shW + 8) => { ctx.fillStyle = lg(ctx, -wid, 0, wid, 0, [[0, shade(c, 0.5)], [0.5 + lx * 0.25, c], [1, shade(c, 0.55)]]); shoulders(wid, lift); ctx.fill(); ctx.strokeStyle = col(shade(c, 0.7), 0.6); ctx.lineWidth = 2.5; ctx.stroke(); };
    const rim = (wid) => { ctx.strokeStyle = col(Lt.rim, 0.35 * (Lt.rimK ?? 0.6)); ctx.lineWidth = 6; ctx.beginPath(); const rsd = lx > 0 ? -1 : 1; ctx.moveTo(rsd * (nk + 4), 250 + sh * 0.6); ctx.quadraticCurveTo(rsd * (nk + 60), top + 10, rsd * (wid - 30), top + 40); ctx.quadraticCurveTo(rsd * (wid + 10), top + 70, rsd * (wid + 20), top + 220); ctx.stroke(); };
    const folds = (c, n, seed) => { const r = rngFrom(seed); ctx.strokeStyle = col(shade(c, 0.6), 0.35); ctx.lineWidth = 3; for (let k = 0; k < n; k++) { const sd = k % 2 ? 1 : -1, x0 = sd * (60 + r() * shW * 0.7); ctx.beginPath(); ctx.moveTo(x0, top + 60 + r() * 60); ctx.quadraticCurveTo(x0 + sd * 20, top + 220, x0 + sd * (10 + r() * 30), top + 420); ctx.stroke(); } };
    const who = P.name;
    // ---------------- BWCM 1920s wardrobe (Toronto, 1919-1922). Selected by o.wear or P.wear.
    const wear = o.wear || P.wear;
    if (wear) {
        const nkTop = top - 24;
        const collarPts = (c, spread = 70, len = 96) => { for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, sd * nk, top - 30, sd * (nk + spread), top + 60, [[0, sd * lx > 0 ? tint(c, 0.15) : c], [1, shade(c, 0.18)]]); ctx.beginPath(); ctx.moveTo(sd * 6, top - 34); ctx.lineTo(sd * (nk + 6), top - 46); ctx.quadraticCurveTo(sd * (nk + spread * 0.7), top - 10, sd * (nk + spread), top + 30); ctx.lineTo(sd * 22, top + len * 0.55); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col(shade(c, 0.6), 0.7); ctx.lineWidth = 2.5; ctx.stroke(); } };
        const tie = (c) => { ctx.fillStyle = shade(c, 0.1); ctx.beginPath(); ctx.moveTo(-16, top - 30); ctx.lineTo(16, top - 30); ctx.lineTo(12, top - 6); ctx.lineTo(-12, top - 6); ctx.closePath(); ctx.fill();
            ctx.fillStyle = lg(ctx, -30, 0, 30, 0, [[0, shade(c, 0.35)], [0.5, c], [1, shade(c, 0.4)]]); ctx.beginPath(); ctx.moveTo(-12, top - 8); ctx.lineTo(12, top - 8); ctx.lineTo(30, top + 300); ctx.lineTo(0, top + 340); ctx.lineTo(-30, top + 300); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = col(tint(c, 0.4), 0.35); ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-14 - k, top + 20 + k * 44); ctx.lineTo(14 + k, top + 2 + k * 44); ctx.stroke(); } };
        const shirtV = (c) => { ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, shade(c, 0.25)], [0.55, c], [1, shade(c, 0.3)]]); ctx.beginPath(); ctx.moveTo(-nk - 4, top - 40); ctx.lineTo(nk + 4, top - 40); ctx.lineTo(nk + 40, top + 400); ctx.lineTo(-nk - 40, top + 400); ctx.closePath(); ctx.fill(); };
        if (wear === 'sweater') {
            // Leonard, healthy: a cream shirt with a soft collar under a cable-knit wool sweater (crew neck), the shirt collar out
            const sw = P.sweater || '#6a4a3a'; cloth(sw, 0, shW + 14);
            ctx.save(); shoulders(shW + 14); ctx.clip();
            for (let k = -5; k <= 5; k++) { const x0 = k * 56; ctx.strokeStyle = col(shade(sw, 0.35), 0.5); ctx.lineWidth = 3; ctx.beginPath(); for (let y = top + 40; y < top + 900; y += 22) { const xx = x0 + Math.sin(y * 0.14) * 8; y === top + 40 ? ctx.moveTo(xx, y) : ctx.lineTo(xx, y); } ctx.stroke();
                ctx.strokeStyle = col(tint(sw, 0.25), 0.28); ctx.lineWidth = 2; ctx.beginPath(); for (let y = top + 40; y < top + 900; y += 22) { const xx = x0 + 6 - Math.sin(y * 0.14) * 8; y === top + 40 ? ctx.moveTo(xx, y) : ctx.lineTo(xx, y); } ctx.stroke(); }
            ctx.restore();
            ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, shade(sw, 0.4)], [0.5, tint(sw, 0.08)], [1, shade(sw, 0.45)]]); ctx.beginPath(); ctx.moveTo(-nk - 24, top - 36); ctx.quadraticCurveTo(0, top + 30, nk + 24, top - 36); ctx.lineTo(nk + 30, top - 6); ctx.quadraticCurveTo(0, top + 64, -nk - 30, top - 6); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = col(shade(sw, 0.5), 0.5); ctx.lineWidth = 2; for (let k = -9; k <= 9; k++) { ctx.beginPath(); ctx.moveTo(k * (nk + 24) / 9, top - 32 + (1 - Math.abs(k / 9)) * 62 * 0.95); ctx.lineTo(k * (nk + 30) / 9, top - 4 + (1 - Math.abs(k / 9)) * 62); ctx.stroke(); }
            ctx.fillStyle = S.base; ctx.beginPath(); ctx.moveTo(-nk + 2, top - 40); ctx.quadraticCurveTo(0, top + 10, nk - 2, top - 40); ctx.closePath(); ctx.fill();
            collarPts('#efe6d4', 54, 70);
            rim(shW + 14);
        } else if (wear === 'pj') {
            // the hospital: striped flannel pyjamas, a notched collar, loose on a thin body (waste widens the gap)
            const base = '#d8d4c8', stp = '#7a8aa8', loose = clamp(e.waste || 0); cloth(base, 0, shW + 8 + loose * 14);
            ctx.save(); shoulders(shW + 8 + loose * 14); ctx.clip();
            for (let x = -shW - 40; x < shW + 40; x += 34) { ctx.fillStyle = col(stp, 0.55); ctx.fillRect(x, top - 60, 7, 1200); ctx.fillStyle = col(stp, 0.25); ctx.fillRect(x + 12, top - 60, 3, 1200); }
            ctx.fillStyle = lg(ctx, 0, top + 40, 0, top + 700, [[0, 'rgba(20,24,40,0)'], [1, 'rgba(20,24,40,0.55)']]); ctx.fillRect(-600, top - 60, 1200, 1400);
            folds(base, 10 + Math.round(loose * 8), 12);
            ctx.restore();
            ctx.fillStyle = lg(ctx, 0, top - 20, 0, top + 200, [[0, S.base], [1, ttD(S.base, 0.5)]]); ctx.beginPath(); ctx.moveTo(-nk - 4, top - 30); ctx.lineTo(0, top + 170); ctx.lineTo(nk + 4, top - 30); ctx.closePath(); ctx.fill();
            if (loose > 0.2) { ctx.strokeStyle = col(S.dark, 0.4 * loose); ctx.lineWidth = 4; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 12, top + 4); ctx.quadraticCurveTo(sd * (nk * 0.8), top - 10, sd * (nk + 30), top - 4); ctx.stroke(); } }   // collarbones
            for (const sd of [-1, 1]) { ctx.fillStyle = sd * lx > 0 ? '#e8e4da' : '#aaa69c'; ctx.beginPath(); ctx.moveTo(sd * (nk + 2), top - 36); ctx.lineTo(sd * (nk + 64), top + 20); ctx.lineTo(sd * 46, top + 70); ctx.lineTo(sd * 70, top + 110); ctx.lineTo(sd * 6, top + 176); ctx.lineTo(sd * 4, top + 150); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(60,64,80,0.55)'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.strokeStyle = col(stp, 0.7); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sd * (nk + 10), top - 26); ctx.lineTo(sd * (nk + 56), top + 22); ctx.stroke(); }
            for (let k = 0; k < 3; k++) { ctx.fillStyle = '#efece4'; ellipse(ctx, 10, top + 230 + k * 110, 8, 8); ctx.fill(); ctx.strokeStyle = 'rgba(80,80,90,0.5)'; ctx.lineWidth = 1.5; ctx.stroke(); }
            rim(shW + 8);
        } else if (wear === 'labcoat' || wear === 'doctor') {
            // white coat (lab or ward), white shirt, dark tie; the doctor adds a stethoscope
            const coat = P.coatCol || '#eceae2'; cloth(coat, 0, shW + 16); folds(coat, 8, 21);
            shirtV('#f6f4ee'); collarPts('#ffffff', 40, 60); tie(P.tieCol || '#2a3448');
            for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, sd * 50, top, sd * (shW + 16), top, [[0, sd * lx > 0 ? '#fbfaf6' : '#d6d4cc'], [1, sd * lx > 0 ? '#dcdad2' : '#a8a69e']]); ctx.beginPath(); ctx.moveTo(sd * (nk + 8), top - 40); ctx.lineTo(sd * (nk + 70), top + 40); ctx.lineTo(sd * 70, top + 180); ctx.lineTo(sd * 96, 2600); ctx.lineTo(sd * (shW + 30), 2600); ctx.lineTo(sd * (shW + 10), top + 60); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(110,108,100,0.5)'; ctx.lineWidth = 2.5; ctx.stroke(); }
            ctx.strokeStyle = 'rgba(120,118,110,0.6)'; ctx.lineWidth = 3; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * (nk + 70), top + 40); ctx.lineTo(sd * (nk + 30), top + 70); ctx.lineTo(sd * 70, top + 180); ctx.stroke(); }
            if (wear === 'doctor') { ctx.strokeStyle = '#2a2624'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-nk - 20, top - 30); ctx.quadraticCurveTo(-nk - 50, top + 180, -40, top + 330); ctx.moveTo(nk + 20, top - 30); ctx.quadraticCurveTo(nk + 60, top + 160, 110, top + 300); ctx.stroke();
                ctx.fillStyle = '#b8bcc0'; ellipse(ctx, 110, top + 320, 26, 26); ctx.fill(); ctx.fillStyle = '#e8ecee'; ellipse(ctx, 104, top + 314, 10, 10); ctx.fill(); }
            ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-shW + 40, top + 380, 110, 8); ctx.fillStyle = '#3a5a8a'; ctx.fillRect(shW - 150, top + 330, 8, 60); ctx.fillStyle = '#c8a050'; ctx.fillRect(shW - 150, top + 326, 8, 10);   // pocket + pen
            rim(shW + 16);
        } else if (wear === 'nurse') {
            // Toronto General nurse, 1922: a white bib apron over a pale blue uniform with a starched white collar
            const blue = '#9fb6cc'; cloth(blue, 0, shW + 6); folds(blue, 6, 31);
            ctx.fillStyle = lg(ctx, -150, 0, 150, 0, [[0, '#d8d8d2'], [0.5 + lx * 0.2, '#fbfaf6'], [1, '#cfcfc8']]); ctx.beginPath(); ctx.moveTo(-130, top + 70); ctx.lineTo(130, top + 70); ctx.lineTo(150, 2600); ctx.lineTo(-150, 2600); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(120,120,120,0.45)'; ctx.lineWidth = 2; ctx.stroke();
            for (const sd of [-1, 1]) { ctx.strokeStyle = '#f4f4f0'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(sd * 120, top + 80); ctx.lineTo(sd * (nk + 50), top - 20); ctx.stroke(); }
            collarPts('#ffffff', 60, 70);
            rim(shW + 6);
        } else if (wear === 'vest') {
            // the father: white shirt with sleeve garters (out of frame), a dark wool waistcoat, a narrow tie
            cloth('#ece6d8', 0, shW + 8); folds('#ece6d8', 6, 41); collarPts('#f6f2e8', 44, 64); tie(P.tieCol || '#5a2a26');
            const v = P.vestCol || '#3a3e46';
            for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, sd * 30, top, sd * (shW - 40), top, [[0, sd * lx > 0 ? tint(v, 0.12) : v], [1, shade(v, 0.35)]]); ctx.beginPath(); ctx.moveTo(sd * (nk + 6), top - 30); ctx.quadraticCurveTo(sd * (shW * 0.62), top + 30, sd * (shW - 30), top + 120); ctx.lineTo(sd * (shW - 10), 2600); ctx.lineTo(sd * 4, 2600); ctx.lineTo(sd * 4, top + 330); ctx.lineTo(sd * 40, top + 120); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col(shade(v, 0.6), 0.7); ctx.lineWidth = 2.5; ctx.stroke(); }
            for (let k = 0; k < 4; k++) { ctx.fillStyle = '#1e1c1c'; ellipse(ctx, -8, top + 360 + k * 80, 7, 7); ctx.fill(); }
            ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-10, top + 450); ctx.quadraticCurveTo(-90, top + 520, -170, top + 470); ctx.stroke();
            rim(shW + 8);
        } else if (wear === 'cardigan') {
            // the mother: a 1920s blouse with a soft round collar, a long knitted cardigan, a string of beads
            const bl = P.blouse || '#e9e0d0', cg = P.cardigan || '#5e6e7e'; cloth(bl, 0, shW + 6); folds(bl, 5, 51);
            for (const sd of [-1, 1]) { ctx.fillStyle = '#f6f1e6'; ctx.beginPath(); ctx.moveTo(0, top - 8); ctx.quadraticCurveTo(sd * 40, top - 40, sd * (nk + 24), top - 26); ctx.quadraticCurveTo(sd * (nk + 40), top + 40, sd * 8, top + 44); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(120,100,80,0.4)'; ctx.lineWidth = 2; ctx.stroke(); }
            for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, sd * 60, top, sd * (shW + 30), top, [[0, sd * lx > 0 ? tint(cg, 0.1) : cg], [1, shade(cg, 0.45)]]); ctx.beginPath(); ctx.moveTo(sd * (nk + 22), top - 26); ctx.quadraticCurveTo(sd * (shW * 0.7), top - 6, sd * (shW + 26), top + 110); ctx.lineTo(sd * (shW + 26), 2600); ctx.lineTo(sd * 96, 2600); ctx.quadraticCurveTo(sd * 70, top + 300, sd * (nk + 30), top + 40); ctx.closePath(); ctx.fill();
                ctx.strokeStyle = col(shade(cg, 0.5), 0.45); ctx.lineWidth = 2; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(sd * (nk + 36 + k * 24), top + k * 14); ctx.lineTo(sd * (110 + k * 22), 2600); ctx.stroke(); } }
            const r_ = rngFrom(7); for (let k = 0; k < 26; k++) { const a = (k / 25 - 0.5) * 2.2, x = Math.sin(a) * (nk + 18), y = top + 20 + Math.cos(a) * 70 - 70 + 70; ctx.fillStyle = '#efe6dc'; ellipse(ctx, x, y + (1 - Math.abs(Math.sin(a))) * 40, 6, 6); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ellipse(ctx, x - 2, y - 2 + (1 - Math.abs(Math.sin(a))) * 40, 2, 2); ctx.fill(); }
            rim(shW + 26);
        }
    } else
    if (o.night) {   // the sickbed: a worn linen nightshirt, collar band open at the placket, damp with sweat, falling into shadow
        const ns = '#c9c1b0'; cloth(ns); folds(ns, 14, 6);
        // the light falls off down the chest (the candle is at face height)
        ctx.fillStyle = lg(ctx, 0, top + 60, 0, top + 620, [[0, 'rgba(10,12,28,0)'], [1, 'rgba(10,12,28,0.72)']]); shoulders(shW + 8); ctx.fill();
        // drape folds: soft bands of shade hanging from the collar points
        for (const sd of [-1, 1]) { ctx.fillStyle = 'rgba(40,36,48,0.22)'; ctx.beginPath(); ctx.moveTo(sd * (nk + 10), top - 4); ctx.quadraticCurveTo(sd * (nk + 70), top + 200, sd * (nk + 40), top + 520); ctx.lineTo(sd * (nk + 90), top + 520); ctx.quadraticCurveTo(sd * (nk + 110), top + 200, sd * (nk + 30), top - 10); ctx.closePath(); ctx.fill(); }
        // the open placket: skin in a narrow slit, the collar band folded back on both sides
        ctx.fillStyle = lg(ctx, 0, top, 0, top + 170, [[0, S.base], [1, ttD(S.base, 0.55)]]); ctx.beginPath(); ctx.moveTo(-nk + 18, top - 14); ctx.quadraticCurveTo(-14, top + 80, -6, top + 160); ctx.lineTo(6, top + 160); ctx.quadraticCurveTo(14, top + 80, nk - 18, top - 14); ctx.closePath(); ctx.fill();
        for (const sd of [-1, 1]) { ctx.fillStyle = sd * lx > 0 ? '#ddd6c6' : '#a69e8e'; ctx.beginPath(); ctx.moveTo(sd * (nk - 18), top - 14); ctx.quadraticCurveTo(sd * (nk + 30), top - 26, sd * (nk + 56), top + 6); ctx.quadraticCurveTo(sd * 40, top + 60, sd * 8, top + 160); ctx.quadraticCurveTo(sd * 16, top + 80, sd * (nk - 18), top - 14); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(60,50,46,0.55)'; ctx.lineWidth = 2.5; ctx.stroke(); }
        ctx.strokeStyle = 'rgba(70,60,54,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, top + 160); ctx.lineTo(0, top + 560); ctx.stroke();
        for (let k = 0; k < 3; k++) { ctx.fillStyle = '#9a9282'; ellipse(ctx, 12, top + 200 + k * 95, 7, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ellipse(ctx, 10, top + 198 + k * 95, 3, 3); ctx.fill(); }
        // sweat: the linen clings and darkens at the sternum and under the collar
        ctx.fillStyle = rg(ctx, 0, top + 120, 10, 160, [[0, 'rgba(90,80,70,0.28)'], [1, 'rgba(90,80,70,0)']]); ellipse(ctx, 0, top + 140, 150, 120); ctx.fill();
        rim(shW + 8);
    } else if (who === 'Emil' || P.smith) {
        // linen shirt, open at the throat, sleeves rolled (out of frame); leather bib apron with a neck strap; red neckerchief
        const shirt = '#d9ccb2'; cloth(shirt);
        folds(shirt, 8, 4);
        ctx.fillStyle = lg(ctx, 0, top, 0, top + 200, [[0, S.base], [1, shade(S.base, 0.3)]]);   // open placket (skin V)
        ctx.beginPath(); ctx.moveTo(-nk + 6, top - 20); ctx.lineTo(0, top + 190); ctx.lineTo(nk - 6, top - 20); ctx.closePath(); ctx.fill();
        if (nc > 0.03) { ctx.strokeStyle = col(S.light, 0.3 * nc); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-30, top + 30); ctx.lineTo(-4, top + 150); ctx.stroke(); }
        ctx.fillStyle = shade(shirt, 0.08);   // collar points
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * (nk - 4), top - 30); ctx.lineTo(sd * (nk + 70), top + 40); ctx.lineTo(sd * 30, top + 110); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col(shade(shirt, 0.55), 0.6); ctx.lineWidth = 2.5; ctx.stroke(); }
        // neckerchief: a loose band at the base of the neck, knotted to one side, two tails
        const sc = P.scarf || '#9a2a22';
        ctx.fillStyle = lg(ctx, -nk, top - 40, nk, top, [[0, shade(sc, 0.35)], [0.5, sc], [1, shade(sc, 0.45)]]);
        ctx.beginPath(); ctx.moveTo(-nk - 14, top - 40); ctx.quadraticCurveTo(0, top + 6, nk + 14, top - 40); ctx.lineTo(nk + 18, top - 14); ctx.quadraticCurveTo(0, top + 34, -nk - 18, top - 14); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.translate(40, top + 8); ctx.fillStyle = shade(sc, 0.15); ellipse(ctx, 0, 0, 22, 18, 0.3); ctx.fill();
        for (const [a, L_] of [[0.35, 110], [0.9, 90]]) { ctx.fillStyle = lg(ctx, 0, 0, Math.sin(a) * L_, Math.cos(a) * L_, [[0, sc], [1, shade(sc, 0.4)]]); ctx.beginPath(); ctx.moveTo(-10, 6); ctx.quadraticCurveTo(Math.sin(a) * L_ * 0.5 - 16, Math.cos(a) * L_ * 0.5, Math.sin(a) * L_ - 8, Math.cos(a) * L_); ctx.lineTo(Math.sin(a) * L_ + 14, Math.cos(a) * L_ - 6); ctx.quadraticCurveTo(Math.sin(a) * L_ * 0.5 + 14, Math.cos(a) * L_ * 0.5, 12, 4); ctx.closePath(); ctx.fill(); }
        ctx.restore();
        // leather apron bib + strap around the neck
        const lea = '#5a3a22';
        for (const sd of [-1, 1]) { ctx.strokeStyle = shade(lea, 0.15); ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(sd * (nk + 10), top - 20); ctx.quadraticCurveTo(sd * (nk + 50), top + 120, sd * 150, top + 330); ctx.stroke(); }
        ctx.fillStyle = lg(ctx, -200, 0, 200, 0, [[0, shade(lea, 0.45)], [0.5 + lx * 0.25, lea], [1, shade(lea, 0.5)]]);
        ctx.beginPath(); ctx.moveTo(-170, top + 320); ctx.lineTo(170, top + 320); ctx.lineTo(196, 2600); ctx.lineTo(-196, 2600); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(230,200,150,0.25)'; ctx.setLineDash([7, 7]); ctx.lineWidth = 2.5; ctx.strokeRect(-158, top + 334, 316, 600); ctx.setLineDash([]);
        const r = rngFrom(8); for (let k = 0; k < 10; k++) { ctx.fillStyle = `rgba(20,10,6,${0.15 + r() * 0.2})`; ellipse(ctx, -150 + r() * 300, top + 360 + r() * 200, 8 + r() * 30, 4 + r() * 10, r()); ctx.fill(); }
        // soot on the shirt
        for (let k = 0; k < 6; k++) { ctx.fillStyle = rg(ctx, -shW + r() * shW * 2, top + 60 + r() * 220, 2, 40, [[0, 'rgba(30,20,14,0.18)'], [1, 'rgba(30,20,14,0)']]); ctx.fillRect(-shW, top, shW * 2, 600); }
        rim(shW + 8);
    } else if (P.coat) {
        // the doctor: black frock coat, dark waistcoat, white shirt, wing collar, black cravat, a watch chain
        const coat = P.coat; cloth(coat);
        ctx.fillStyle = '#ece6da'; ctx.beginPath(); ctx.moveTo(-nk - 4, top - 24); ctx.lineTo(nk + 4, top - 24); ctx.lineTo(70, top + 250); ctx.lineTo(-70, top + 250); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#34302c'; ctx.beginPath(); ctx.moveTo(-96, top + 90); ctx.lineTo(-40, top + 250); ctx.lineTo(40, top + 250); ctx.lineTo(96, top + 90); ctx.lineTo(110, 2600); ctx.lineTo(-110, 2600); ctx.closePath(); ctx.fill();
        for (let k = 0; k < 3; k++) { ctx.fillStyle = '#1a1614'; ellipse(ctx, 0, top + 300 + k * 70, 7, 7); ctx.fill(); }
        ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-6, top + 330); ctx.quadraticCurveTo(-60, top + 400, -100, top + 360); ctx.stroke();
        for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, sd * 60, top, sd * 200, top, [[0, '#2a2628'], [1, '#121012']]); ctx.beginPath(); ctx.moveTo(sd * (nk + 6), top - 30); ctx.lineTo(sd * 96, top + 90); ctx.lineTo(sd * 60, top + 160); ctx.lineTo(sd * 120, 2600); ctx.lineTo(sd * (shW + 30), 2600); ctx.lineTo(sd * (shW - 20), top + 40); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(160,150,140,0.25)'; ctx.lineWidth = 2; ctx.stroke(); }
        ctx.fillStyle = '#f4f0e8'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 8, top - 40); ctx.lineTo(sd * (nk + 6), top - 64); ctx.lineTo(sd * 30, top - 6); ctx.closePath(); ctx.fill(); }
        ctx.fillStyle = '#0e0c0e'; ctx.beginPath(); ctx.moveTo(-34, top - 34); ctx.lineTo(34, top - 34); ctx.lineTo(18, top + 6); ctx.lineTo(-18, top + 6); ctx.closePath(); ctx.fill(); ellipse(ctx, 0, top - 14, 16, 16); ctx.fill();
        rim(shW + 8);
    } else if (P.scrubs || P.modern) {
        // V2: modern clothes for the TODAY scenes. Scrubs: a teal V-neck top and a lanyard badge; modern: a soft knit
        // or T-shirt with a ribbed crew neck (no 1880 collar, brooch or shawl)
        const c = P.collar || '#3a8a8a'; cloth(c, 0); folds(c, 6, 9);
        if (P.scrubs) { ctx.fillStyle = S.base; ctx.beginPath(); ctx.moveTo(-nk - 6, top - 26); ctx.lineTo(nk + 6, top - 26); ctx.lineTo(0, top + 120); ctx.closePath(); ctx.fill();
            ctx.fillStyle = col(S.dark, 0.35); ctx.beginPath(); ctx.moveTo(-nk + 4, top - 26); ctx.lineTo(nk - 4, top - 26); ctx.lineTo(0, top + 40); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = shade(c, 0.35); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-nk - 10, top - 30); ctx.lineTo(0, top + 124); ctx.lineTo(nk + 10, top - 30); ctx.stroke();
            ctx.strokeStyle = '#1e3a5a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-nk + 2, top - 30); ctx.quadraticCurveTo(-60, top + 200, -40, top + 320); ctx.moveTo(nk - 2, top - 30); ctx.quadraticCurveTo(10, top + 200, -20, top + 320); ctx.stroke();
            ctx.fillStyle = '#f4f6f6'; ctx.beginPath(); ctx.roundRect(-78, top + 316, 96, 120, 8); ctx.fill(); ctx.fillStyle = '#2a8a8a'; ctx.fillRect(-78, top + 316, 96, 22); ctx.fillStyle = '#9aa8ae'; ctx.fillRect(-64, top + 352, 40, 46); }
        else { ctx.strokeStyle = shade(c, 0.25); ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-nk - 10, top - 26); ctx.quadraticCurveTo(0, top + 26, nk + 10, top - 26); ctx.stroke();
            ctx.strokeStyle = col(shade(c, 0.45), 0.5); ctx.lineWidth = 2; for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(k * (nk / 4), top - 26 + Math.abs(k) * 0); ctx.lineTo(k * (nk / 4) * 1.05, top - 12 + (16 - Math.abs(k) * 3)); ctx.stroke(); } }
        rim(shW + 8);
    } else if (P.female) {
        const dress = P.collar || '#3e4a5e'; cloth(dress, 0);
        folds(dress, 6, 9);
        if (!P.child) {   // high collar with a thin lace edge, a brooch, and a knitted shawl over the shoulders
            ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, shade(dress, 0.45)], [0.5, dress], [1, shade(dress, 0.5)]]); ctx.beginPath(); ctx.moveTo(-nk - 4, 200); ctx.quadraticCurveTo(0, 214, nk + 4, 200); ctx.lineTo(nk + 8, top + 20); ctx.lineTo(-nk - 8, top + 20); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#efe8da'; ctx.lineWidth = 4; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(-nk - 4, 200); ctx.quadraticCurveTo(0, 214, nk + 4, 200); ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle = '#c8a050'; ellipse(ctx, 0, top + 40, 14, 17); ctx.fill(); ctx.fillStyle = '#6a2030'; ellipse(ctx, 0, top + 40, 8, 10); ctx.fill();
            const sw_ = P.shawl || '#7a5a4a';
            for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, sd * 60, 0, sd * shW, 0, [[0, sw_], [1, shade(sw_, 0.5)]]); ctx.beginPath(); ctx.moveTo(sd * (nk + 14), top - 10); ctx.quadraticCurveTo(sd * (shW * 0.7), top + 6, sd * (shW + 24), top + 120); ctx.lineTo(sd * (shW + 24), 2600); ctx.lineTo(sd * 130, 2600); ctx.quadraticCurveTo(sd * 70, top + 300, sd * (nk + 10), top + 40); ctx.closePath(); ctx.fill();
                ctx.strokeStyle = col(shade(sw_, 0.5), 0.5); ctx.lineWidth = 2; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(sd * (nk + 20 + k * 30), top + k * 18); ctx.lineTo(sd * (140 + k * 26), 2600); ctx.stroke(); } }
        } else {   // a child's round white collar
            ctx.fillStyle = '#f2ece0'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, top - 6); ctx.quadraticCurveTo(sd * 30, top - 24, sd * (nk + 30), top - 10); ctx.quadraticCurveTo(sd * (nk + 50), top + 50, sd * 10, top + 56); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(120,100,80,0.4)'; ctx.lineWidth = 2; ctx.stroke(); }
        }
        rim(shW + 8);
    } else { cloth(P.shirt || '#cfc4ae'); rim(shW + 8); }
    if (o.strap) { ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-shW * 0.7, top + 30); ctx.lineTo(shW * 0.3, 2600); ctx.stroke(); }
}
// ---------------------------------------------------------------- hands (palm towards camera or back of hand)
// curl 0 open .. 1 fist; spread; rot; side -1 left ttHand, 1 right
function ttHand(ctx, x, y, s, rot, side, S, Lt, o = {}) {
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

// ---------------------------------------------------------------- BWCM V2: the natural mouth (every non-tetanus face)
// A real smile: the corners rise more than they widen, the lip line curves (the centre stays low), the lips thin as
// they stretch and meet at the corners. Opened (talking, laughing) it becomes a soft D: the upper teeth show as one
// band under the upper lip, darkening toward the corners; the lower lip drops most at the centre; a tongue in a laugh.
function ltMouthN(ctx, P, e, fx, Lt, t, j, sm) {
    const S = P.skin, mx = fx(46), lt = P.lipT, ch = P.child ? 0.9 : 1, pr = clamp(e.press), fr = clamp(e.frown);
    const cw = (42 + 12 * sm + 6 * j - 5 * pr + 2 * fr) * ch;
    const asy = (e.asym || 0) * 12 + (e.lift || 0) * 6;
    const cyL = 122 - 11 * sm + 8 * fr + 3 * j + asy, cyR = 122 - 11 * sm + 8 * fr + 3 * j - asy;
    const L_ = [mx - cw, cyL], R_ = [mx + cw, cyR];
    const op = clamp((j - 0.025) / 0.07), gh = op * (5 + 150 * j);
    const uI = 120.5 - 1.5 * sm - 3 * j + 2 * fr, lI = uI + gh;                       // inner lip edges at the centre
    const uO = 105 - 1.5 * sm + 2 * fr - 14 * (lt - 1), uTh = (uI - uO);                     // upper lip outer (cupid's bow)
    const lOc = (op > 0.01 ? lI : uI + 1.5) + 18 * lt * (1 - 0.22 * sm) + 6 * j;            // lower lip outer at the centre
    const closedY = uI + 1.5 + 2.5 * sm - 2 * fr;                                              // the closed lip line's centre (smile: low)
    const ci = 0.84;                                                                            // where the opening starts (lips meet at the corners)
    const cL = [mx - cw * ci, lerp(cyL, closedY, 0.16) + 1], cR = [mx + cw * ci, lerp(cyR, closedY, 0.16) + 1];
    const upperInner = (rev) => { // from cL to cR along the upper inner edge (or reversed)
        const a = rev ? cR : cL, b = rev ? cL : cR, sg = rev ? -1 : 1;
        ctx.lineTo(a[0], a[1]); ctx.bezierCurveTo(mx - sg * cw * 0.45, uI - 1 - 4 * sm * 0.2, mx + sg * cw * 0.45, uI - 1, b[0], b[1]); };
    const lowerInner = (rev) => { const a = rev ? cR : cL, b = rev ? cL : cR, sg = rev ? -1 : 1;
        ctx.lineTo(a[0], a[1]); ctx.bezierCurveTo(mx - sg * cw * 0.55, lI + 4 + 2 * sm, mx + sg * cw * 0.55, lI + 4 + 2 * sm, b[0], b[1]); };
    if (op > 0.01) {
        const cav = () => { ctx.beginPath(); ctx.moveTo(cL[0], cL[1]); upperInner(false); lowerInner(true); ctx.closePath(); };
        cav(); ctx.fillStyle = rg(ctx, mx, (uI + lI) / 2, 3, 60, [[0, '#5a1c1c'], [1, '#200808']]); ctx.fill();
        ctx.save(); cav(); ctx.clip();
        // tongue
        if (gh > 14) { ctx.fillStyle = rg(ctx, mx, lI + 2, 3, cw * 0.7, [[0, '#d07070'], [0.7, '#a04a4a'], [1, '#6a2a2a']]); ellipse(ctx, mx + 2, lI + 6, cw * 0.55, 6 + gh * 0.32); ctx.fill(); }
        // the upper teeth: one band, gently arched with the smile, separations only at the front
        const tH = Math.min(gh * 0.6 + 2, 12 + 3 * sm);
        ctx.fillStyle = lg(ctx, mx - cw, 0, mx + cw, 0, [[0, '#5a4038'], [0.2, '#e6dccb'], [0.5, '#fbf6ea'], [0.8, '#e6dccb'], [1, '#5a4038']]);
        ctx.beginPath(); ctx.moveTo(cL[0], cL[1] - 8); upperInner(false); ctx.lineTo(cR[0], cR[1] - 8);
        ctx.bezierCurveTo(mx + cw * 0.45, uI - 8, mx - cw * 0.45, uI - 8, cL[0], cL[1] - 8); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(cL[0], cL[1]); ctx.bezierCurveTo(mx - cw * 0.5, uI - 1 + tH + 2 * sm, mx + cw * 0.5, uI - 1 + tH + 2 * sm, cR[0], cR[1]);
        ctx.lineTo(cR[0], cR[1] - 20); ctx.lineTo(cL[0], cL[1] - 20); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(150,120,100,0.35)'; ctx.lineWidth = 1.1;
        for (const k of [-2, -1, 0, 1, 2]) { const xx = mx + k * cw * 0.2, yb = uI - 1 + tH * (1 - 0.12 * Math.abs(k)) + 2 * sm * (1 - 0.3 * Math.abs(k)); ctx.beginPath(); ctx.moveTo(xx, uI); ctx.lineTo(xx, yb - 1); ctx.stroke(); }
        // lower teeth, only when the jaw is well open
        if (j > 0.2) { ctx.fillStyle = 'rgba(232,222,204,0.75)'; ctx.beginPath(); ctx.moveTo(cL[0] + 10, lI - 2); ctx.bezierCurveTo(mx - cw * 0.4, lI - 6, mx + cw * 0.4, lI - 6, cR[0] - 10, lI - 2); ctx.lineTo(cR[0] - 10, lI + 12); ctx.lineTo(cL[0] + 10, lI + 12); ctx.closePath(); ctx.fill(); }
        // the shadow under the upper lip
        ctx.fillStyle = lg(ctx, 0, uI - 3, 0, uI + 8, [[0, 'rgba(50,16,12,0.45)'], [1, 'rgba(50,16,12,0)']]); ctx.fillRect(mx - cw, uI - 4, cw * 2, 14);
        ctx.restore();
    }
    // upper lip
    ctx.fillStyle = lg(ctx, 0, uO, 0, uI, [[0, S.lip], [1, shade(S.lip, 0.22)]]);
    ctx.beginPath(); ctx.moveTo(L_[0], L_[1]);
    ctx.bezierCurveTo(mx - cw * 0.62, uO + 6 + 5 * sm + uTh * 0.15, mx - 22, uO - 1, mx - 10, uO);
    ctx.quadraticCurveTo(mx, uO + 4.5, mx + 10, uO);
    ctx.bezierCurveTo(mx + 22, uO - 1, mx + cw * 0.62, uO + 6 + 5 * sm + uTh * 0.15, R_[0], R_[1]);
    if (op > 0.01) { ctx.lineTo(cR[0], cR[1]); ctx.bezierCurveTo(mx + cw * 0.45, uI - 1, mx - cw * 0.45, uI - 1 - 0.8 * sm, cL[0], cL[1]); }
    else ctx.bezierCurveTo(mx + cw * 0.5, closedY, mx - cw * 0.5, closedY, L_[0], L_[1]);
    ctx.closePath(); ctx.fill();
    // lower lip
    ctx.fillStyle = lg(ctx, 0, (op > 0.01 ? lI : closedY), 0, lOc, [[0, shade(S.lip, 0.18)], [0.45, S.lipL], [1, S.lip]]);
    ctx.beginPath(); ctx.moveTo(L_[0], L_[1]);
    if (op > 0.01) { ctx.lineTo(cL[0], cL[1]); ctx.bezierCurveTo(mx - cw * 0.55, lI + 4 + 2 * sm, mx + cw * 0.55, lI + 4 + 2 * sm, cR[0], cR[1]); ctx.lineTo(R_[0], R_[1]); }
    else ctx.bezierCurveTo(mx - cw * 0.5, closedY, mx + cw * 0.5, closedY, R_[0], R_[1]);
    ctx.bezierCurveTo(mx + cw * 0.62, lOc + 1, mx - cw * 0.62, lOc + 1, L_[0], L_[1]);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(shade(S.lip, 0.5), 0.22); ctx.lineWidth = 1.1; ctx.stroke();
    // the lower-lip highlight
    ctx.fillStyle = 'rgba(255,226,206,0.26)'; ellipse(ctx, mx + (Lt.x ?? 0.5) * 8, lOc - 7, cw * 0.32, 3.6); ctx.fill();
    // the lip line when closed (soft, darkest at the centre and the corners)
    if (!(op > 0.01)) { ctx.strokeStyle = col(shade(S.lip, 0.7), 0.85); ctx.lineWidth = 2 + 1.2 * pr; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(L_[0] + 2, L_[1]); ctx.bezierCurveTo(mx - cw * 0.5, closedY, mx + cw * 0.5, closedY, R_[0] - 2, R_[1]); ctx.stroke(); }
    // the corners: a soft shadow, and in a smile the cheek pushes a small dimple above and outside each corner
    for (const [sd, p] of [[-1, L_], [1, R_]]) {
        ctx.fillStyle = rg(ctx, p[0], p[1], 1, 9, [[0, col(S.dark, 0.38)], [1, col(S.dark, 0)]]); ellipse(ctx, p[0], p[1], 9, 7); ctx.fill();
        if (sm > 0.2) { ctx.strokeStyle = col(S.dark, 0.22 * sm); ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p[0] + sd * 5, p[1] + 3); ctx.quadraticCurveTo(p[0] + sd * 10, p[1] - 2, p[0] + sd * 8, p[1] - 9 * sm); ctx.stroke(); }
        if (fr > 0.2) { ctx.strokeStyle = col(S.dark, 0.25 * fr); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p[0] + sd * 3, p[1] + 2); ctx.quadraticCurveTo(p[0] + sd * 8, p[1] + 10, p[0] + sd * 6, p[1] + 18 * fr); ctx.stroke(); }
    }
    // chin-crease shadow under the lower lip
    ctx.fillStyle = rg(ctx, mx, lOc + 12, 2, 28, [[0, col(S.dark, 0.32)], [1, col(S.dark, 0)]]); ellipse(ctx, mx, lOc + 12, 32, 10); ctx.fill();
}
