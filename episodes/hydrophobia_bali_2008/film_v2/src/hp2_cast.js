// ============================================================================
// HYDROPHOBIA V2 — cast: Bali, 2008. Illustrated house style (the Dead Queen V2 body rig + the house face rig).
// Everyday and ceremonial Balinese dress: men in a shirt or T-shirt, kamen (wrapped cloth) and often a saput and
// an udeng headcloth; women in a kebaya blouse, kamen and a sash, hair in a bun with a frangipani flower.
// The lead, Made, and his family are fictional: a human face for a documented outbreak.
// ============================================================================
'use strict';
// ---------------------------------------------------------------- costume colours (extends the rig's table)
const _ccol = costumeColors;
costumeColors = function (ch) {
    if (ch.costume === 'bali') return { robe: ch.kamen || '#3a2a4a', top: ch.top || '#efe8da', white: '#f4ecda', lamba: '#f1e9d6' };
    if (ch.costume === 'scrubs' || ch.costume === 'coat') return { robe: ch.coat, white: '#f2f4f2', trim: '#d0d8d8' };
    return _ccol(ch);
};
// ---------------------------------------------------------------- head extras: udeng headcloth, frangipani, nurse cap
const _dha = drawHeadAt;
drawHeadAt = function (ctx, ch, p, headC, headA, C, L, sil, ink, lw, veiled) {
    _dha(ctx, ch, p, headC, headA, C, L, sil, ink, lw, veiled);
    const hat = p.hat ?? ch.hat;
    ctx.save(); ctx.translate(headC[0], headC[1]); ctx.rotate(headA);
    const cx = (p.yaw || 0) * 10;
    if (hat === 'udeng') {   // a cloth band tied round the head, the knot rising as a pointed fold at the front
        const uc = sil || ch.udeng || '#efe8d8';
        const band = () => { ctx.beginPath(); ctx.moveTo(cx - 60, -22); ctx.bezierCurveTo(cx - 72, -84, cx + 72, -86, cx + 60, -22); ctx.quadraticCurveTo(cx + 40, -44, cx, -46); ctx.quadraticCurveTo(cx - 40, -44, cx - 60, -22); ctx.closePath(); };
        inked(ctx, band, uc, ink({ shade: sil ? null : shadeGrad(ctx, L, -70, -100, 70, -22, 0.5), rimA: 0.45 }));
        const kx = cx + 14 + (p.yaw || 0) * 12;
        const knot = () => { ctx.beginPath(); ctx.moveTo(kx - 6, -58); ctx.quadraticCurveTo(kx - 30, -66, kx - 34, -84); ctx.quadraticCurveTo(kx - 14, -84, kx, -66); ctx.quadraticCurveTo(kx + 12, -88, kx + 30, -90); ctx.quadraticCurveTo(kx + 30, -66, kx + 8, -56); ctx.closePath(); };
        inked(ctx, knot, uc, ink({ shade: sil ? null : shadeGrad(ctx, L, kx - 34, -92, kx + 30, -54, 0.55), rimA: 0.5 }));
        if (!sil) { ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2.2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(cx - 58, -34 - k * 13); ctx.quadraticCurveTo(cx, -58 - k * 14, cx + 58, -34 - k * 13); ctx.stroke(); }
            ctx.beginPath(); ctx.moveTo(kx - 4, -62); ctx.quadraticCurveTo(kx - 20, -70, kx - 28, -80); ctx.moveTo(kx + 4, -62); ctx.quadraticCurveTo(kx + 16, -76, kx + 24, -84); ctx.stroke();
            if (ch.udengMotif) { ctx.fillStyle = ch.udengMotif; for (let i = 0; i < 7; i++) { ellipse(ctx, cx - 46 + i * 15, -50 - Math.sin(i / 6 * Math.PI) * 14, 3, 3); ctx.fill(); } } }
    } else if (hat === 'cap') {   // nurse's cap
        const cp = () => { ctx.beginPath(); ctx.moveTo(cx - 44, -62); ctx.lineTo(cx - 36, -100); ctx.quadraticCurveTo(cx, -110, cx + 36, -100); ctx.lineTo(cx + 44, -62); ctx.quadraticCurveTo(cx, -74, cx - 44, -62); ctx.closePath(); };
        inked(ctx, cp, sil || '#f4f6f4', ink({ rimA: 0.3 })); if (!sil) { ctx.fillStyle = '#4a9a9a'; ctx.fillRect(cx - 38, -84, 76, 6); }
    }
    if (ch.flower && !sil) {   // a frangipani behind the ear
        const fx = cx + 46 * (ch.flowerSide || 1), fy = -26;
        for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + 0.3; ctx.fillStyle = k % 2 ? '#fff8ec' : '#fff2dc'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(fx + Math.cos(a) * 9, fy + Math.sin(a) * 9, 9, 5.5, a, 0, TAU); ctx.fill(); ctx.stroke(); }
        ctx.fillStyle = '#f2c040'; ellipse(ctx, fx, fy, 5, 5); ctx.fill();
    }
    ctx.restore();
};
// ---------------------------------------------------------------- face extras: sickness, sweat, wet lips, the throat spasm, a mask
const _dfc = drawFace;
drawFace = function (ctx, ch, p, L, scale) {
    _dfc(ctx, ch, p, L, scale);
    if (p.sil) return;
    const F = ch.face, t = p.t || 0, fw = 40 * F.w, yaw = clamp(p.yaw || 0, -0.85, 0.85), fx = yaw * 13, ey = -6 + clamp(p.pitch || 0, -1, 1) * 7;
    const sick = p.sick || 0;
    if (sick > 0) {   // pallor (grey-green) and hollow eyes
        ctx.save(); ctx.beginPath(); ctx.ellipse(fx * 0.4, -6, fw * 1.02, 62, 0, 0, TAU); ctx.clip();
        ctx.globalCompositeOperation = 'color'; ctx.fillStyle = `rgba(150,160,120,${0.32 * sick})`; ctx.fillRect(-90, -90, 180, 180);
        ctx.globalCompositeOperation = 'source-over';
        [-1, 1].forEach(s => { ctx.fillStyle = `rgba(60,30,50,${0.28 * sick})`; ctx.beginPath(); ctx.ellipse(fx + s * 18.5 * F.eyeSp, ey + 9, 13, 6, 0, 0, TAU); ctx.fill(); });
        ctx.restore();
    }
    if (p.sweat > 0) {   // glossy beads on the brow and temples; a few run down the face and fall away
        const r = rngFrom(17 + (ch.name || '').length);
        for (let i = 0; i < 14; i++) {
            const bx = fx * 0.4 + (r() - 0.5) * fw * 1.6, by0 = -58 + r() * 36, run = r() < 0.4, per = 1.6 + r() * 1.8, ph = r();
            const u = run ? ((t / per + ph) % 1) : 0, by = by0 + (run ? u * u * 70 : 0), rr = (2.2 + r() * 2.2) * (run ? 1 + u * 0.4 : 1);
            if (by > 50) continue;
            const a = p.sweat * (run ? 1 - u * 0.5 : 1);
            if (run && u > 0.05) { ctx.strokeStyle = `rgba(255,255,255,${0.16 * a})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(bx, by0); ctx.lineTo(bx + 0.5, by - rr); ctx.stroke(); }
            ctx.fillStyle = `rgba(255,244,230,${0.22 * a})`; ctx.beginPath(); ctx.ellipse(bx, by, rr * 0.8, rr, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = `rgba(40,20,10,${0.25 * a})`; ctx.beginPath(); ctx.ellipse(bx + rr * 0.2, by + rr * 0.55, rr * 0.6, rr * 0.3, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = `rgba(255,255,255,${0.95 * a})`; ellipse(ctx, bx - rr * 0.3, by - rr * 0.35, rr * 0.3, rr * 0.35); ctx.fill();
        }
        ctx.fillStyle = `rgba(255,250,240,${0.18 * p.sweat})`; ctx.beginPath(); ctx.ellipse(fx * 0.4 - 6, -44, fw * 0.55, 8, -0.1, 0, TAU); ctx.fill();   // shine on the brow
    }
    if (p.wet > 0) { const my = ey + 22 * F.nose + 17; ctx.fillStyle = `rgba(255,255,255,${0.5 * p.wet})`; ellipse(ctx, fx + yaw * 8 + 4, my + 3, 7, 1.4); ctx.fill(); }
    if (p.mask) {   // surgical mask over nose and mouth with ear loops and pleats
        const mt = ey + 10;
        const mk = () => { ctx.beginPath(); ctx.moveTo(fx - fw * 0.98, mt + 4); ctx.quadraticCurveTo(fx, mt - 10, fx + fw * 0.98, mt + 4); ctx.lineTo(fx + fw * 0.8, mt + 50); ctx.quadraticCurveTo(fx, mt + 72, fx - fw * 0.8, mt + 50); ctx.closePath(); };
        inked(ctx, mk, p.mask === true ? '#cfe4ea' : p.mask, { lw: 1.6, rim: L.rim, rimA: 0.3 });
        ctx.strokeStyle = 'rgba(60,100,110,0.35)'; ctx.lineWidth = 1.4; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(fx - fw * 0.9, mt + 16 + k * 11); ctx.quadraticCurveTo(fx, mt + 8 + k * 12, fx + fw * 0.9, mt + 16 + k * 11); ctx.stroke(); }
        ctx.strokeStyle = '#e8f0f2'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx - fw * 0.98, mt + 6); ctx.lineTo(-44, -2); ctx.moveTo(fx + fw * 0.98, mt + 6); ctx.lineTo(44, -2); ctx.stroke();
    }
    // the throat: tendons stand out in a spasm; the larynx jerks up on every attempt to swallow
    const sw = p.swallow || 0, sp = p.spasm || 0;
    if (sw > 0.01 || sp > 0.01) {
        ctx.save(); ctx.lineCap = 'round';
        const dk = col(mix(F.skin, '#1a0a08', 0.55));
        [-1, 1].forEach(s => { ctx.strokeStyle = col(dk, 0.25 + 0.5 * sp); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(s * 10 + fx * 0.3, 58); ctx.quadraticCurveTo(s * (16 + sp * 4), 76, s * 24, 98); ctx.stroke(); });
        const ly = 80 - sw * 16 + sp * Math.sin(t * 40) * 2;
        ctx.fillStyle = col(mix(F.skin, '#fff2dc', 0.2), 0.7); ctx.beginPath(); ctx.ellipse(fx * 0.3, ly, 7, 9, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = col(dk, 0.45); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(fx * 0.3, ly + 2, 8, 0.2, Math.PI - 0.2); ctx.stroke();
        ctx.restore();
    }
};
// ---------------------------------------------------------------- the crowd generator
const BA_SKIN = ['#b07a50', '#a06c46', '#c08a5e', '#93603e', '#b98256', '#8a5838', '#c69468', '#7e5034'];
const BA_KAMEN = ['#5a2a2a', '#2e3a5a', '#3a4a2e', '#6a4a22', '#4a2a4a', '#2a2a2e', '#7a3a1e', '#3a2e24', '#e8e0d0', '#24364a'];
const BA_TOP_M = ['#f2ece0', '#e8e2d4', '#2a2a30', '#5a6a7a', '#7a2a24', '#e2d6bc', '#3a5a4a', '#d8c8a0'];
const BA_TOP_F = ['#f4eee4', '#f0d8e0', '#e8e0f4', '#f6e8c8', '#d8ecf0', '#f2c8b8', '#e6f0d8'];
const BA_SASH = ['#e8b030', '#c82a2a', '#e86a20', '#7a2a8a', '#2a8a5a', '#f0e8d8', '#d84a6a'];
function bali(seed, o = {}) {
    const r = rngFrom(seed * 7919 + 77); r(); r();
    const male = o.male ?? (r() < 0.5);
    const age = o.age ?? (r() < 0.2 ? 0.6 + r() * 0.35 : r() * 0.45);
    const skin = BA_SKIN[Math.floor(r() * BA_SKIN.length)];
    const ch = {
        name: 'ba' + seed, costume: 'bali', male, h: (male ? 0.99 : 0.93) + r() * 0.08,
        kamen: BA_KAMEN[Math.floor(r() * BA_KAMEN.length)], top: male ? BA_TOP_M[Math.floor(r() * BA_TOP_M.length)] : BA_TOP_F[Math.floor(r() * BA_TOP_F.length)],
        sash: male ? (r() < 0.5 ? '#f0e8d8' : BA_SASH[Math.floor(r() * BA_SASH.length)]) : BA_SASH[Math.floor(r() * BA_SASH.length)],
        saput: male && r() < 0.55 ? ['#f0e8d8', '#e8c030', '#f2ece2', '#c8a040'][Math.floor(r() * 4)] : null, poleng: false,
        hair: male ? 'crop' : 'bun', hairCol: age > 0.7 ? '#8a847c' : '#120c0a', short: false,
        hat: male && r() < 0.6 ? 'udeng' : null, udeng: ['#f2ece0', '#e8e2d2', '#c8a868', '#6a4a2a', '#2a2a2e'][Math.floor(r() * 5)],
        flower: !male && r() < 0.6, flowerSide: r() < 0.5 ? -1 : 1, plain: r() < 0.3, earrings: !male,
        face: { w: 0.94 + r() * 0.18, jaw: male ? 0.45 + r() * 0.45 : r() * 0.3, chin: 0.9 + r() * 0.2, cheek: 1 + r() * 0.3, eye: 1.0 + r() * 0.28, eyeSp: 0.98 + r() * 0.1,
            tilt: (r() - 0.3) * 0.3, lid: r() * 0.45, brow: male ? 1.1 + r() * 0.5 : 0.7 + r() * 0.4, arch: 0.7 + r() * 0.6, nose: 0.85 + r() * 0.25, noseW: 1.1 + r() * 0.3, hook: 0,
            mouthW: 0.9 + r() * 0.25, lip: 1.05 + r() * 0.35, age, freckle: 0, skin, dark: true, iris: '#20140e',
            beard: male && age > 0.5 && r() < 0.3 ? 'moustache' : null, beardCol: age > 0.7 ? '#8a847a' : '#1a120e' },
    };
    if (o.child) { ch.h = 0.62; ch.hat = null; ch.saput = null; ch.face.age = 0; ch.face.eye *= 1.15; ch.face.jaw *= 0.3; }
    return Object.assign(ch, o.over || {});
}
// ---------------------------------------------------------------- the leads
const HPC = {
    // Made: a rice farmer, about 35. White udeng, a faded blue shirt, a dark batik kamen. A thin moustache; a scar on the brow.
    made: { name: 'Made', costume: 'bali', male: true, h: 1.0, kamen: '#2e2a3a', kamenTrim: '#c8a050', top: '#4e6e8a', sash: '#e8e2d0', saput: null, short: false,
        hair: 'crop', hairCol: '#0e0908', hat: 'udeng', udeng: '#f2ece0',
        face: { w: 1.0, jaw: 0.75, chin: 1.04, cheek: 1.05, eye: 1.12, eyeSp: 1.0, tilt: 0.05, lid: 0.2, brow: 1.5, arch: 0.8, nose: 1.0, noseW: 1.25, hook: 0, mouthW: 1.0, lip: 1.15, age: 0.3, freckle: 0, skin: '#a8724a', dark: true, iris: '#24160e', beard: 'moustache', beardCol: '#140c08' } },
    // Ayu: his wife. Rose kebaya, saffron sash, a red-brown kamen, frangipani in her hair.
    ayu: { name: 'Ayu', costume: 'bali', male: false, h: 0.94, kamen: '#6a2a22', kamenTrim: '#e2b450', top: '#f4dce0', inner: '#c84a4a', sash: '#e8a020', hair: 'bun', hairCol: '#0e0908', flower: true, flowerSide: 1,
        face: { w: 0.94, jaw: 0.12, chin: 0.98, cheek: 1.2, eye: 1.25, eyeSp: 1.02, tilt: 0.12, lid: 0.05, brow: 0.85, arch: 1.15, nose: 0.9, noseW: 1.2, hook: 0, mouthW: 0.95, lip: 1.3, age: 0.1, freckle: 0, skin: '#b47c54', dark: true, iris: '#22140c' } },
    // Putu: their daughter, about 8.
    putu: { name: 'Putu', costume: 'bali', male: false, h: 0.62, kamen: '#2a4a6a', top: '#f6e8c8', sash: '#c82a2a', hair: 'bun', hairCol: '#0e0908', flower: true, flowerSide: -1, plain: true,
        face: { w: 1.0, jaw: 0.0, chin: 0.86, cheek: 1.3, eye: 1.45, eyeSp: 1.04, tilt: 0.05, lid: 0, brow: 0.7, arch: 1.2, nose: 0.75, noseW: 1.1, hook: 0, mouthW: 0.85, lip: 1.1, age: 0, freckle: 0, skin: '#b07a50', dark: true, iris: '#22140c' } },
    // Wayan: the neighbour, older; checked poleng saput
    wayan: { name: 'Wayan', costume: 'bali', male: true, h: 0.97, kamen: '#3a2e24', top: '#f2ece0', saput: '#f2ece0', poleng: true, sash: '#e8c030', hair: 'crop', hairCol: '#6a6460', hat: 'udeng', udeng: '#2a2a2e', udengMotif: '#c8a040',
        face: { w: 1.04, jaw: 0.6, chin: 1.0, cheek: 0.95, eye: 0.95, eyeSp: 1.02, tilt: -0.15, lid: 0.55, brow: 1.4, arch: 0.6, nose: 1.0, noseW: 1.35, hook: 0, mouthW: 1.0, lip: 0.95, age: 0.75, freckle: 0, skin: '#93603e', dark: true, iris: '#1a100a', beard: 'moustache', beardCol: '#8a847a' } },
    nurse: { name: 'Nurse Komang', costume: 'bali', male: false, h: 0.94, kamen: '#eef2f0', top: '#f6f8f6', inner: '#f6f8f6', sash: '#5aa0a0', plain: true, kamenTrim: '#5aa0a0', hair: 'bun', hairCol: '#0e0908', hat: 'cap', short: false, earrings: false,
        face: { w: 0.96, jaw: 0.2, chin: 1.0, cheek: 1.1, eye: 1.18, eyeSp: 1.0, tilt: 0.0, lid: 0.15, brow: 0.9, arch: 1.0, nose: 0.92, noseW: 1.2, hook: 0, mouthW: 0.95, lip: 1.2, age: 0.25, freckle: 0, skin: '#a87048', dark: true, iris: '#22140c' } },
    doctor: { name: 'Doctor', costume: 'coat', male: true, h: 1.0, coat: '#f4f6f6', legCol: '#3a3e48', shoeCol: '#141214', hair: 'short', hairCol: '#140e0c',
        face: { w: 1.0, jaw: 0.6, chin: 1.02, cheek: 1.0, eye: 1.0, eyeSp: 1.0, tilt: -0.05, lid: 0.35, brow: 1.3, arch: 0.7, nose: 1.0, noseW: 1.25, hook: 0, mouthW: 1.0, lip: 1.0, age: 0.45, freckle: 0, skin: '#9a6844', dark: true, iris: '#1a100a' } },
    vacc: { name: 'Vaccinator', costume: 'bali', male: true, h: 1.0, kamen: '#2a2a30', top: '#2a6a8a', sash: '#f0e8d8', short: false, hair: 'crop', hairCol: '#0e0908', hat: null, collar: true,
        face: { w: 0.98, jaw: 0.55, chin: 1.0, cheek: 1.05, eye: 1.05, eyeSp: 1.0, tilt: 0.05, lid: 0.25, brow: 1.3, arch: 0.8, nose: 0.95, noseW: 1.25, hook: 0, mouthW: 1.0, lip: 1.1, age: 0.2, freckle: 0, skin: '#a06c46', dark: true, iris: '#22140c' } },
};
// lights for the rig (warm lamp, moon, dusk, clinic fluorescent, day, fever)
Object.assign(LT, {
    lamp: { x: -0.6, warm: '#ffb868', rim: '#ffd090', k: 1.0, cool: '#160a10' },
    lampR: { x: 0.6, warm: '#ffb868', rim: '#ffd090', k: 1.0, cool: '#160a10' },
    duskB: { x: 0.65, warm: '#ffa070', rim: '#ffc090', k: 1.0, cool: '#1c0e22' },
    nightB: { x: 0.55, warm: '#9ab0e8', rim: '#c0d0ff', k: 0.8, cool: '#060a1a' },
    clinic: { x: 0.2, warm: '#e8fff4', rim: '#f0fff8', k: 0.85, cool: '#1a2a2a' },
    day: { x: 0.55, warm: '#ffeccc', rim: '#fff4d8', k: 1.0, cool: '#2a3028' },
    storm: { x: 0.7, warm: '#b8c8ff', rim: '#e0e8ff', k: 1.0, cool: '#04060e' },
});
// a pose function for a lead: base style from the dance library + face overrides per time
function HPOSE(seed, o = {}) { return dz(seed, Object.assign({ style: 'stand' }, o)); }
// draw a figure: mgPerson with an optional per-frame override
function hpFig(ctx, ch, poseFn, t, o = {}) { return mgPerson(ctx, ch, o.over ? (tt => Object.assign(poseFn(tt), typeof o.over === 'function' ? o.over(tt) : o.over)) : poseFn, t, o); }
// ---------------------------------------------------------------- props held in the rig's hands (drawn under the fingers)
// glass: p.glassLevel, p.glassTilt (radians, + toward the face), p.glassTremble; bowl: a coconut-shell water bowl;
// oillamp: a small hand lamp (tin, wick flame); syringe; incense (three sticks, smoke); cloth (a damp folded cloth)
const _hpPropBase = drawPropInHand;
drawPropInHand = function (ctx, prop, side, p) {
    const upright = () => { const m = ctx.getTransform(); const det = m.a * m.d - m.b * m.c; ctx.rotate(-Math.atan2(m.b, m.a) * (det < 0 ? -1 : 1)); };
    const tt = p.t || 0;
    if (prop === 'glass') {
        ctx.save(); ctx.translate(30, 0); upright(); ctx.rotate(p.glassTilt || 0);
        hpGlass(ctx, 0, 52, 66, 112, { level: p.glassLevel ?? 0.7, t: tt, tremble: p.glassTremble ?? 1, tilt: -(p.glassTilt || 0), lx: -1, slosh: p.glassSlosh || 0 });
        ctx.restore(); return;
    }
    if (prop === 'bowl') {
        ctx.save(); ctx.translate(34, -4); upright(); ctx.rotate(p.bowlTilt || 0);
        inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-46, -14); ctx.quadraticCurveTo(-44, 30, 0, 32); ctx.quadraticCurveTo(44, 30, 46, -14); ctx.closePath(); }, '#5a3418', { lw: 2 });
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.moveTo(-46, -14); ctx.quadraticCurveTo(-44, 30, 0, 32); ctx.lineTo(0, -14); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(140,190,215,0.85)'; ellipse(ctx, 0, -14, 44, 9); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ellipse(ctx, 0, -14, 44, 9); ctx.stroke();
        for (const e of evsIn('water', tt - 1, tt + 0.01)) { const u = (tt - e.t) / 1; ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - u)})`; ellipse(ctx, 0, -14, 40 * u, 8 * u); ctx.stroke(); }
        ctx.restore(); return;
    }
    if (prop === 'oillamp') {
        ctx.save(); ctx.translate(26, -10); upright();
        inked(ctx, () => { ctx.beginPath(); ctx.rect(-18, -40, 36, 40); }, '#6a6a62', { lw: 2 }); ctx.fillStyle = '#3a3a34'; ctx.fillRect(-4, -52, 8, 12);
        if (!p.sil) { const fl = 0.9 + 0.1 * Math.sin(tt * 21 + side); glow(ctx, 0, -70, 240, '#ffa040', 0.4 * fl); flame(ctx, 0, -52, 9, 30 * fl, tt, 1, 5); }
        ctx.restore(); return;
    }
    if (prop === 'syringe') {
        ctx.save(); ctx.translate(26, 0); ctx.rotate(p.syrRot || -Math.PI / 2 * side);
        ctx.fillStyle = 'rgba(230,240,245,0.9)'; ctx.fillRect(-10, -60, 20, 90); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-10, -60, 20, 90);
        ctx.fillStyle = 'rgba(160,210,240,0.7)'; ctx.fillRect(-8, -10, 16, 38); ctx.fillStyle = '#2a6ab0'; ctx.fillRect(-14, 30, 28, 6); ctx.fillRect(-3, 36, 6, 30); ctx.fillRect(-12, 64, 24, 5);
        ctx.strokeStyle = '#c8d0d8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, -98); ctx.stroke();
        ctx.restore(); return;
    }
    if (prop === 'incense') {
        ctx.save(); ctx.translate(26, 0); upright();
        for (let k = -1; k <= 1; k++) { ctx.strokeStyle = '#7a2a1a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(k * 4, 10); ctx.lineTo(k * 9, -110); ctx.stroke(); glow(ctx, k * 9, -110, 14, '#ff6020', 0.8); }
        hpSmoke(ctx, 0, -110, tt, 0.4, 7, 220);
        ctx.restore(); return;
    }
    if (prop === 'cloth') {
        ctx.save(); ctx.translate(24, 0); upright();
        inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-26, -20); ctx.quadraticCurveTo(0, -30, 26, -18); ctx.lineTo(30, 40 + Math.sin(tt * 4) * 4); ctx.quadraticCurveTo(0, 46, -22, 36); ctx.closePath(); }, '#e8e4d8', { lw: 2 });
        ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-18 + k * 14, -18); ctx.lineTo(-14 + k * 16, 36); ctx.stroke(); }
        ctx.restore(); return;
    }
    return _hpPropBase(ctx, prop, side, p);
};
