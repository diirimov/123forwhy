// ============================================================================
// HYDROPHOBIA — the people of the village. Faces use the Kuru V3 face rig (k2_face.js, unchanged); this file
// adds Balinese identity on top of it: straight black hair (men: short with a side fringe; women: pulled back
// into a bun), the udeng head cloth, shirts, the kebaya, hospital scrubs and coats. Also: full-body villagers
// for wide shots, the hand that grips the glass, the bitten leg, a patient lying in bed.
// ============================================================================
'use strict';
// skins (warm Balinese browns) and the cast
const HSK = {
    made: { base: '#a8704a', dark: '#4a2818', light: '#d6a07a', lip: '#7a3a30', lipL: '#a45a4a' },
    sick: { base: '#9a7454', dark: '#3e2a1e', light: '#c8a482', lip: '#6a4038', lipL: '#8a5e50' },   // fever pallor
    wife: { base: '#b47c54', dark: '#52301e', light: '#e0ae86', lip: '#8a3a36', lipL: '#b05a52' },
    nurse: { base: '#a06a44', dark: '#462616', light: '#d09a72', lip: '#7a3832', lipL: '#a45648' },
    doc: { base: '#946040', dark: '#3e2214', light: '#c88e68', lip: '#6e342c', lipL: '#985040' },
    girl: { base: '#b07a50', dark: '#4e2e1a', light: '#dcaa80', lip: '#8a4036', lipL: '#b06050' },
};
// Made: the man we follow (a rice farmer, about 35): square jaw, thick brows, a thin moustache
const HP = {
    made: { skin: HSK.made, hair: 'bali_m', female: false, w: 1.02, jawW: 1.04, chin: 1.04, eyeS: 1.02, noseW: 1.08, lipT: 0.95, age: 0.32, neck: 1.05, beard: 0.15, iris: '#2a160c', shirt: '#e6dcc6', seed: 3 },
    wife: { skin: HSK.wife, hair: 'bali_f', female: true, w: 0.96, jawW: 0.86, chin: 0.94, eyeS: 1.08, noseW: 0.94, lipT: 1.02, age: 0.22, neck: 0.9, iris: '#2c180e', outfit: 'kebaya', kebaya: '#e8eef2', sash: '#c8502a', seed: 5 },
    nurse: { skin: HSK.nurse, hair: 'bali_f', female: true, w: 0.97, jawW: 0.88, chin: 0.95, eyeS: 1.04, noseW: 0.95, lipT: 0.98, age: 0.18, neck: 0.9, iris: '#2a160c', outfit: 'scrubs', scrub: '#5a9a9a', cap: true, seed: 7 },
    doc: { skin: HSK.doc, hair: 'bali_m', female: false, w: 1.0, jawW: 0.98, chin: 1.02, eyeS: 0.96, noseW: 1.04, lipT: 0.9, age: 0.48, neck: 1.0, iris: '#24140a', outfit: 'coat', shirt: '#9ab0c8', glasses: false, seed: 9 },
    girl: { skin: HSK.girl, hair: 'bali_f', female: true, w: 0.96, jawW: 0.86, chin: 0.9, eyeS: 1.12, noseW: 0.9, lipT: 0.95, age: 0, neck: 0.8, iris: '#2c180e', child: true, outfit: 'kebaya', kebaya: '#f2d8e0', sash: '#e8b030', seed: 11 },
};
function hpHex(a, b, k) { return '#' + mix(a, b, k).map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); }
function hpSick(u) {      // Made as the illness takes him: pallor, hollows, wet skin, darker under the eyes
    return Object.assign({}, HP.made, { skin: { base: hpHex(HSK.made.base, HSK.sick.base, u), dark: HSK.made.dark, light: hpHex(HSK.made.light, HSK.sick.light, u), lip: hpHex(HSK.made.lip, HSK.sick.lip, u), lipL: HSK.made.lipL }, age: 0.32 + 0.25 * u });
}
// ---------------------------------------------------------------- hair (overrides the rig's hair for Balinese personas)
const _hairK2 = hairCap;
hairCap = function (ctx, P, e, Lt, t, fx) {
    if (P.hair !== 'bali_m' && P.hair !== 'bali_f') return _hairK2(ctx, P, e, Lt, t, fx);
    const f = P.hair === 'bali_f', lx = Lt.x ?? 0.5, base = '#100a0a';
    const sh = (x, y) => [x + (y < -200 ? fx(-14) : fx(6)) + (Math.abs(x) > 100 && x * fx(1) < 0 ? fx(-16) * 1.3 : 0), y];
    // bun (women) peeking above the crown, behind
    if (f && !P.cap) { ctx.fillStyle = base; const [bx, by] = sh(30, -262); ellipse(ctx, bx, by, 78, 50, 0.15); ctx.fill(); ctx.fillStyle = 'rgba(255,240,220,0.08)'; ellipse(ctx, bx - 10, by - 18, 50, 18, 0.15); ctx.fill(); }
    const hl = f ? -150 : -128;
    const pts = f
        ? [[-150, -40], [-158, -150], [-110, -240], [0, -262], [110, -240], [158, -150], [150, -40], [138, -84], [120, -138], [70, hl + 6], [16, hl - 4], [0, hl + 4], [-16, hl - 4], [-70, hl + 6], [-120, -138], [-138, -84]]
        : [[-150, -20], [-160, -150], [-112, -246], [10, -276], [118, -246], [162, -156], [150, -20], [138, -26], [132, -92], [118, hl + 6], [84, hl - 8], [30, hl - 4], [-30, hl + 10], [-80, hl + 22], [-116, hl + 4], [-132, -92], [-138, -26]];
    const path = () => smoothPath(ctx, pts.map(([x, y]) => sh(x, y)), true, 0.85);
    path(); ctx.fillStyle = rg(ctx, lx * 80, -230, 10, 280, [[0, '#2a2020'], [0.5, base], [1, '#050303']]); ctx.fill();
    // strands and a sheen band (straight hair)
    ctx.save(); path(); ctx.clip();
    ctx.lineCap = 'round';
    const r = rngFrom(P.seed || 5);
    for (let k = 0; k < 60; k++) {
        const x0 = -150 + r() * 300, y0 = -268 + r() * 20;
        ctx.strokeStyle = `rgba(${r() < 0.5 ? '70,60,60' : '0,0,0'},${0.25 + r() * 0.25})`; ctx.lineWidth = 1.5 + r() * 2;
        ctx.beginPath(); ctx.moveTo(x0, y0);
        if (f) ctx.quadraticCurveTo(x0 * 1.05, y0 + 60, x0 * 1.1 + Math.sign(x0) * 10, y0 + 150);
        else ctx.quadraticCurveTo(x0 + 40, y0 + 60, x0 + 70 - Math.abs(x0) * 0.1, y0 + 150);
        ctx.stroke();
    }
    ctx.globalCompositeOperation = 'screen';
    ctx.strokeStyle = col(Lt.key || '#ffd8a0', 0.22 * (Lt.k ?? 1)); ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(lx * 40, -190, 120, 50, 0, Math.PI * 1.1, Math.PI * 1.75); ctx.stroke();
    ctx.restore();
    if (f) { ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 3; const [a, b] = sh(0, -262), [c2, d] = sh(0, hl); ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c2, d); ctx.stroke(); }
    // nurse cap
    if (P.cap) { ctx.fillStyle = '#f4f6f6'; const [cx, cy] = sh(0, -236); ctx.beginPath(); ctx.moveTo(cx - 120, cy + 34); ctx.quadraticCurveTo(cx, cy - 70, cx + 120, cy + 34); ctx.quadraticCurveTo(cx, cy + 4, cx - 120, cy + 34); ctx.fill(); ctx.strokeStyle = '#2a6a7a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx - 100, cy + 18); ctx.quadraticCurveTo(cx, cy - 10, cx + 100, cy + 18); ctx.stroke(); }
    // udeng: the Balinese head cloth, knotted into a peak at the front
    if (P.udeng) {
        const uc = P.udeng, [cx, cy] = sh(0, -200);
        ctx.fillStyle = uc; ctx.beginPath(); ctx.moveTo(cx - 164, cy + 70); ctx.quadraticCurveTo(cx - 170, cy - 60, cx - 40, cy - 80); ctx.lineTo(cx + 30, cy - 130); ctx.lineTo(cx + 50, cy - 70); ctx.quadraticCurveTo(cx + 168, cy - 50, cx + 164, cy + 70); ctx.quadraticCurveTo(cx, cy + 40, cx - 164, cy + 70); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.moveTo(cx - 160, cy + 64); ctx.quadraticCurveTo(cx, cy + 34, cx + 160, cy + 64); ctx.lineTo(cx + 162, cy + 40); ctx.quadraticCurveTo(cx, cy + 6, cx - 162, cy + 40); ctx.fill();
        ctx.strokeStyle = 'rgba(255,230,180,0.35)'; ctx.lineWidth = 3; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 40, cy + 30); ctx.lineTo(cx + k * 30 + 10, cy - 60); ctx.stroke(); }
    }
};
// ---------------------------------------------------------------- clothing (overrides the rig's bust for Balinese outfits)
const _bustK2 = bust;
// the torso silhouette: neck, sloping trapezius, round shoulders, arms hanging at the sides (armpit folds)
function hpTorsoPath(ctx, nk, top, shW, sh, inset = 0) {
    ctx.beginPath(); ctx.moveTo(-nk + inset, 110); ctx.lineTo(-nk - 4 + inset, 250 + sh * 0.6);
    ctx.bezierCurveTo(-nk - 40, top + 4 + inset, -shW + 90, top + 18 + inset, -shW + 40 + inset, top + 46 + inset);
    ctx.bezierCurveTo(-shW - 8 + inset, top + 70, -shW - 22 + inset, top + 150, -shW - 18 + inset, top + 260);
    ctx.lineTo(-shW + 6 + inset, 1700); ctx.lineTo(shW - 6 - inset, 1700); ctx.lineTo(shW + 18 - inset, top + 260);
    ctx.bezierCurveTo(shW + 22 - inset, top + 150, shW + 8 - inset, top + 70, shW - 40 - inset, top + 46 + inset);
    ctx.bezierCurveTo(shW - 90, top + 18 + inset, nk + 40, top + 4 + inset, nk + 4 - inset, 250 + sh * 0.6); ctx.lineTo(nk - inset, 110); ctx.closePath();
}
bust = function (ctx, P, e, Lt, t, o) {
    if (!(P.hair === 'bali_m' || P.hair === 'bali_f')) return _bustK2(ctx, P, e, Lt, t, o);
    const S = P.skin, nk = 64 * P.neck, sh = -e.shoulders * 34, br = e.breath * 16, top = 300 + sh - br, shW = (P.child ? 240 : P.female ? 290 : 320), lx = Lt.x ?? 0.5;
    const skinG = lg(ctx, -shW, 0, shW, 0, [[0, shade(S.base, 0.5)], [0.5 + lx * 0.22, S.base], [1, shade(S.base, 0.55)]]);
    // skin silhouette (neck + shoulders)
    hpTorsoPath(ctx, nk, top, shW, sh); ctx.fillStyle = skinG; ctx.fill();
    ctx.fillStyle = rg(ctx, 0, 200, 4, 110, [[0, col(S.dark, 0.55)], [1, col(S.dark, 0)]]); ellipse(ctx, 0, 205 + 40 * e.jaw, 92, 58); ctx.fill();
    // sterno-mastoid lines (the throat): they tighten with the swallow spasm (e.spasm)
    const sp = e.spasm || 0;
    ctx.strokeStyle = col(S.dark, 0.25 + 0.45 * sp); ctx.lineWidth = 4 + 3 * sp;
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * (nk - 10), 150); ctx.quadraticCurveTo(sd * (nk * 0.5 - 6 * sp), 220, sd * 14, top + 20); ctx.stroke(); }
    if (!P.female) { const ay = 215 - sp * 26 + (e.swallow || 0) * 30; ctx.fillStyle = col(S.light, 0.35); ellipse(ctx, 4, ay, 14, 20); ctx.fill(); ctx.fillStyle = col(S.dark, 0.3); ellipse(ctx, 4, ay + 18, 14, 6); ctx.fill(); }
    if (sp > 0.05) { ctx.strokeStyle = col(S.dark, 0.5 * sp); ctx.lineWidth = 2.5; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-40, 236 + k * 14); ctx.quadraticCurveTo(0, 244 + k * 14 - sp * 6, 40, 236 + k * 14); ctx.stroke(); } }
    const rimSide = lx > 0 ? -1 : 1;
    const outfit = P.outfit || (P.shirt ? 'shirt' : 'bare');
    const cloth = (c) => lg(ctx, -shW, 0, shW, 0, [[0, shade(c, 0.55)], [0.5 + lx * 0.2, c], [1, shade(c, 0.6)]]);
    const neckline = (depth, w) => { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.restore(); };
    if (outfit === 'bare') {
        ctx.strokeStyle = col(S.light, 0.3); ctx.lineWidth = 5; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 26, top + 40); ctx.quadraticCurveTo(sd * 120, top + 28, sd * (shW - 70), top + 40); ctx.stroke(); }
        ctx.strokeStyle = col(S.dark, 0.35); ctx.lineWidth = 4; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * (shW - 60), top + 130); ctx.quadraticCurveTo(sd * (shW - 50), top + 300, sd * (shW - 56), 1700); ctx.stroke(); }
        if (e.sweat > 0.05) { const r = rngFrom(31); for (let k = 0; k < 30; k++) { ctx.fillStyle = `rgba(255,245,230,${0.4 * e.sweat})`; ellipse(ctx, (r() - 0.5) * shW * 1.6, top + 20 + r() * 400, 3, 5); ctx.fill(); } }
    } else {
        const c0 = outfit === 'kebaya' ? P.kebaya : outfit === 'scrubs' ? P.scrub : outfit === 'coat' ? '#eef0ee' : P.shirt;
        // garment over the shoulders with a neckline (V for scrubs/kebaya, open collar for shirts)
        const vy = outfit === 'kebaya' ? top + 170 : outfit === 'scrubs' ? top + 130 : outfit === 'coat' ? top + 160 : top + 110;
        ctx.save(); hpTorsoPath(ctx, nk, top, shW, sh, -6); ctx.clip();
        ctx.fillStyle = cloth(c0); ctx.beginPath(); ctx.moveTo(-shW - 60, 240 + sh); ctx.lineTo(-nk - 4, 248 + sh * 0.6); ctx.quadraticCurveTo(-nk * 0.6, vy - 60, 0, vy); ctx.quadraticCurveTo(nk * 0.6, vy - 60, nk + 4, 248 + sh * 0.6); ctx.lineTo(shW + 60, 240 + sh); ctx.lineTo(shW + 60, 1720); ctx.lineTo(-shW - 60, 1720); ctx.closePath(); ctx.fill();
        // folds + sleeve seams
        ctx.strokeStyle = col(shade(c0, 0.5), 0.5); ctx.lineWidth = 4;
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * (shW - 70), top + 60); ctx.quadraticCurveTo(sd * (shW - 50), top + 200, sd * (shW - 60), 1700); ctx.stroke(); ctx.beginPath(); ctx.moveTo(sd * (shW - 110), top + 260); ctx.quadraticCurveTo(sd * (shW - 160), top + 330, sd * (shW - 120), top + 420); ctx.stroke(); }
        if (outfit === 'shirt' || outfit === 'coat') { ctx.fillStyle = shade(c0, 0.12); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * (nk + 2), 246 + sh * 0.6); ctx.lineTo(sd * (nk + 50), top + 40); ctx.lineTo(sd * 16, vy + 10); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col(shade(c0, 0.5), 0.6); ctx.lineWidth = 3; ctx.stroke(); } }
        if (outfit === 'shirt') { ctx.fillStyle = shade(c0, 0.35); for (let k = 0; k < 4; k++) { ellipse(ctx, 6, vy + 40 + k * 110, 7, 7); ctx.fill(); } }
        if (outfit === 'kebaya') {
            ctx.strokeStyle = shade(P.kebaya, 0.3); ctx.lineWidth = 3; for (const sd of [-1, 1]) { ctx.beginPath(); for (let k = 0; k <= 14; k++) { const u = k / 14; ctx.arc(lerp(sd * (nk + 4), 0, u), lerp(250 + sh * 0.6, vy, u) + 6, 6, 0, Math.PI); } ctx.stroke(); }
            const r = rngFrom(4); ctx.fillStyle = col(shade(P.kebaya, 0.2), 0.8); for (let k = 0; k < 46; k++) { const x = (r() - 0.5) * shW * 1.9, y = top + 50 + r() * 560; if (Math.abs(x) < 60 && y < vy) continue; for (let q = 0; q < 5; q++) { const a = q * TAU / 5; ellipse(ctx, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 3, 3); ctx.fill(); } }
            ctx.fillStyle = P.sash; ctx.fillRect(-shW - 40, top + 470, shW * 2 + 80, 64); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-shW - 40, top + 520, shW * 2 + 80, 14);
        }
        if (outfit === 'scrubs') { ctx.fillStyle = shade(P.scrub, 0.2); ctx.fillRect(shW * 0.3, top + 230, 90, 80); ctx.strokeStyle = '#e8e8e0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(shW * 0.38, top + 210); ctx.lineTo(shW * 0.38, top + 250); ctx.stroke(); }
        if (outfit === 'coat') {
            ctx.fillStyle = '#9ab0c8'; ctx.beginPath(); ctx.moveTo(-nk + 6, 250 + sh * 0.6); ctx.lineTo(0, vy); ctx.lineTo(nk - 6, 250 + sh * 0.6); ctx.lineTo(nk + 30, top + 40); ctx.lineTo(50, 1720); ctx.lineTo(-50, 1720); ctx.lineTo(-nk - 30, top + 40); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#1a1a1e'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-nk - 10, 262 + sh); ctx.quadraticCurveTo(-nk - 40, top + 200, -40, top + 270); ctx.moveTo(nk + 10, 262 + sh); ctx.quadraticCurveTo(nk + 40, top + 200, 40, top + 250); ctx.stroke(); ctx.fillStyle = '#9aa0a8'; ellipse(ctx, 40, top + 264, 18, 18); ctx.fill();
        }
        ctx.restore();
    }
    // rim light along the lit shoulder
    ctx.save(); hpTorsoPath(ctx, nk, top, shW, sh); ctx.clip(); ctx.globalCompositeOperation = 'screen';
    ctx.strokeStyle = col(Lt.rim || '#ffd8a0', 0.45 * (Lt.rimK ?? 0.6)); ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(rimSide * (nk + 4), 250 + sh * 0.6); ctx.bezierCurveTo(rimSide * (nk + 40), top + 4, rimSide * (shW - 90), top + 18, rimSide * (shW - 40), top + 46); ctx.bezierCurveTo(rimSide * (shW + 8), top + 70, rimSide * (shW + 22), top + 150, rimSide * (shW + 18), top + 260); ctx.stroke(); ctx.restore();
    hpTorsoPath(ctx, nk, top, shW, sh); ctx.strokeStyle = col(S.dark, 0.6); ctx.lineWidth = 3; ctx.stroke();
};
// a surgical mask over the lower face (drawn after face(); same transform)
function hpMask(ctx, x, y, s, e = {}, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.roll || 0); ctx.scale(s, s); ctx.translate(0, -(e.pitch || 0) * 6);
    const fx = k => (e.yaw || 0) * k * 3;
    ctx.fillStyle = o.c || '#bcd8e0'; ctx.beginPath(); ctx.moveTo(-140 + fx(20), 50); ctx.quadraticCurveTo(fx(50), 30, 140 + fx(20), 50); ctx.lineTo(118 + fx(20), 170); ctx.quadraticCurveTo(fx(40), 236, -118 + fx(20), 170); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,90,100,0.4)'; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-120 + fx(20), 90 + k * 30); ctx.quadraticCurveTo(fx(44), 80 + k * 34, 120 + fx(20), 90 + k * 30); ctx.stroke(); }
    ctx.strokeStyle = '#e8eef0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-140 + fx(20), 60); ctx.lineTo(-160, 10); ctx.moveTo(140 + fx(20), 60); ctx.lineTo(160, 10); ctx.stroke();
    ctx.restore();
}
// ---------------------------------------------------------------- a full-body villager for wide and medium shots
// o: {male, skin, top, sarong, udeng, bun, basket, dir (-1/1), walk (phase in steps), swing, look, lit (rim colour), sil}
function hpVillager(ctx, x, y, hgt, t, o = {}) {
    const s = hgt / 700, male = o.male ?? true, sil = o.sil, sk = sil || o.skin || '#a8704a', dir = o.dir ?? 1;
    const ph = o.walk ?? 0, st = Math.sin(ph * Math.PI), sw = (o.swing ?? 1) * Math.sin(ph * Math.PI);
    const bob = o.walk != null ? Math.abs(Math.cos(ph * Math.PI)) * 8 : Math.sin(t * 1.4 + (o.seed || 0)) * 2;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const ink = sil ? sil : HP_INK, lw = 4;
    const F = (c) => sil || c;
    // shadow
    if (!sil && o.shadow !== false) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, 0, 0, 120, 18); ctx.fill(); }
    ctx.translate(0, -bob);
    // legs (below the sarong): stride from the walk phase
    const legA = st * 0.35;
    for (const [sd, a] of [[-1, -legA], [1, legA]]) {
        ctx.save(); ctx.translate(sd * 22, -300); ctx.rotate(a);
        ctx.fillStyle = F(sk); ctx.strokeStyle = ink; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-30, 120, -17, 280); ctx.lineTo(17, 280); ctx.quadraticCurveTo(26, 120, 26, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-14, 288); ctx.lineTo(-16, 304); ctx.lineTo(40, 306); ctx.quadraticCurveTo(44, 292, 16, 286); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
    }
    // sarong (kamen): to mid-calf, wraps the hips, its hem swings with the stride
    const hem = sw * 16;
    ctx.fillStyle = F(o.sarong || '#3a2a4a'); ctx.strokeStyle = ink; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(-64, -440); ctx.lineTo(64, -440); ctx.quadraticCurveTo(78 + hem, -260, 70 + hem, -110); ctx.quadraticCurveTo(0 + hem, -98, -70 + hem, -110); ctx.quadraticCurveTo(-78 + hem, -260, -64, -440); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!sil) {
        if (o.pattern) { ctx.save(); ctx.clip(); ctx.fillStyle = hpPat(ctx, 'batik', 1.2); ctx.globalAlpha = 0.6; ctx.fillRect(-90, -440, 180, 340); ctx.restore(); }
        ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; for (const k of [-30, 10, 40]) { ctx.beginPath(); ctx.moveTo(k, -430); ctx.quadraticCurveTo(k + hem * 0.5, -260, k + hem, -112); ctx.stroke(); }
        if (male) { ctx.fillStyle = o.saput || '#e8dcc0'; ctx.beginPath(); ctx.moveTo(-66, -450); ctx.lineTo(66, -450); ctx.lineTo(58, -330); ctx.lineTo(0, -300); ctx.lineTo(-58, -330); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke(); }
        ctx.fillStyle = o.belt || '#c8a040'; ctx.fillRect(-66, -456, 132, 16);
    }
    // torso
    const top = o.top || (male ? '#e6dcc6' : '#e8eef2');
    ctx.fillStyle = F(top); ctx.strokeStyle = ink; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(-60, -450); ctx.quadraticCurveTo(-66, -540, -78, -612); ctx.quadraticCurveTo(-74, -652, -28, -666); ctx.lineTo(28, -666); ctx.quadraticCurveTo(74, -652, 78, -612); ctx.quadraticCurveTo(66, -540, 60, -450); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!sil) { ctx.save(); ctx.strokeStyle = 'rgba(40,20,12,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-24, -664); ctx.lineTo(0, male ? -616 : -596); ctx.lineTo(24, -664); ctx.stroke(); ctx.fillStyle = F(sk); ctx.beginPath(); ctx.moveTo(-22, -664); ctx.lineTo(0, male ? -620 : -600); ctx.lineTo(22, -664); ctx.closePath(); ctx.fill(); ctx.restore(); }
    if (!sil) { ctx.fillStyle = lg(ctx, -70, 0, 70, 0, [[0, 'rgba(0,0,0,0.28)'], [0.6, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.12)']]); ctx.fill(); if (o.lit) { ctx.strokeStyle = col(o.lit, 0.7); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(72, -636); ctx.lineTo(58, -456); ctx.stroke(); } }
    // arms: shoulder -> elbow -> wrist, the elbows bend, swinging against the stride (or raised to carry)
    for (const [sd, a] of [[-1, o.carry ? -2.6 : -0.04 + sw * 0.07], [1, o.carry ? -2.5 : 0.04 + sw * 0.07]]) {
        const sx = sd * 66, sy = -626, ua = sd * 0.1 + a, l1 = 118, l2 = 112;
        const ex = sx + Math.sin(ua) * l1 * -1 * -1, ey = sy + Math.cos(ua) * l1;
        const fa = ua + (o.carry ? -0.6 * sd : -sd * 0.04 + 0.14 * a);   // V4: forearms hang at the thighs, following the swing (no crossing in front of the body)
        const wx = ex + Math.sin(fa) * l2 * (o.carry ? 1 : 1) * (sd < 0 && !o.carry ? 1 : 1), wy = ey + Math.cos(fa) * l2;
        ctx.fillStyle = HP_INK; if (!sil) { tube(ctx, sx, sy, ex, ey, 25, 20); ctx.fill(); tube(ctx, ex, ey, wx, wy, 20, 15); ctx.fill(); }
        ctx.fillStyle = F(o.sleeve ? top : sk); tube(ctx, sx, sy, ex, ey, 21, 16); ctx.fill();
        ctx.fillStyle = F(sk); tube(ctx, ex, ey, wx, wy, 16, 12); ctx.fill(); ellipse(ctx, ex, ey, 16, 16); ctx.fill();
        if (!sil) { ctx.strokeStyle = col(hpSkinOf(sk).light, 0.35); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ex + 6, ey); ctx.lineTo(wx + 5, wy); ctx.stroke(); }
        // sleeve over the upper arm
        if (!sil) { // V4: a tapered short sleeve with a hem and two soft folds (was a balloon with a grey slot)
            const cx2 = sx + (ex - sx) * 0.78, cy2 = sy + (ey - sy) * 0.78, nx = -(ey - sy) / l1, ny = (ex - sx) / l1;
            ctx.fillStyle = top; ctx.beginPath(); ctx.moveTo(sx + nx * 26 + (ex - sx) * -0.18, sy + ny * 26 - 12); ctx.quadraticCurveTo(sx + (ex - sx) * 0.4 + nx * 28, sy + (ey - sy) * 0.4 + ny * 28, cx2 + nx * 24, cy2 + ny * 24);
            ctx.quadraticCurveTo(cx2 + (ex - sx) * 0.04, cy2 + (ey - sy) * 0.04, cx2 - nx * 24, cy2 - ny * 24); ctx.quadraticCurveTo(sx + (ex - sx) * 0.4 - nx * 28, sy + (ey - sy) * 0.4 - ny * 28, sx - nx * 26 + (ex - sx) * -0.18, sy - ny * 26 - 12); ctx.quadraticCurveTo(sx - (ex - sx) * 0.3, sy - 30, sx + nx * 26 + (ex - sx) * -0.18, sy + ny * 26 - 12); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = HP_INK; ctx.lineWidth = 3; ctx.stroke();
            ctx.save(); ctx.clip(); ctx.fillStyle = lg(ctx, sx - nx * 30 * sd, sy, sx + nx * 30 * sd, sy, [[0, 'rgba(0,0,0,0.22)'], [0.55, 'rgba(0,0,0,0)'], [1, 'rgba(255,255,255,0.08)']]); ctx.fillRect(sx - 60, sy - 40, 120, 160); ctx.restore();
            ctx.strokeStyle = 'rgba(40,20,12,0.28)'; ctx.lineWidth = 2.5; for (const k of [-0.35, 0.3]) { ctx.beginPath(); ctx.moveTo(sx + (ex - sx) * 0.3 + nx * 26 * k, sy + (ey - sy) * 0.3 + ny * 26 * k); ctx.quadraticCurveTo(sx + (ex - sx) * 0.55 + nx * 30 * k, sy + (ey - sy) * 0.55 + ny * 30 * k, cx2 + nx * 18 * k * 1.6, cy2 + ny * 18 * k * 1.6); ctx.stroke(); }
            ctx.strokeStyle = col(shade(top, 0.3), 0.6); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx2 + nx * 23 - (ex - sx) * 0.05, cy2 + ny * 23 - (ey - sy) * 0.05); ctx.lineTo(cx2 - nx * 23 - (ex - sx) * 0.05, cy2 - ny * 23 - (ey - sy) * 0.05); ctx.stroke(); }
        // hand: a mitten with a thumb
        ctx.save(); ctx.translate(wx, wy); ctx.rotate(-fa); ctx.scale(1.45, 1.45); ctx.fillStyle = F(sk); ctx.strokeStyle = ink; ctx.lineWidth = 2.2;
        // V4: a relaxed hand: palm, four fingers drawn together with the tips separated, a thumb in front, the knuckles catching light
        ctx.beginPath(); ctx.moveTo(-10, -2); ctx.quadraticCurveTo(-13, 12, -11, 22); ctx.lineTo(-10, 36); ctx.quadraticCurveTo(-8, 42, -4, 40); ctx.quadraticCurveTo(-1, 45, 3, 42); ctx.quadraticCurveTo(7, 44, 9, 38); ctx.quadraticCurveTo(13, 36, 12, 30); ctx.lineTo(11, 16); ctx.quadraticCurveTo(12, 6, 10, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (!sil) { ctx.strokeStyle = 'rgba(40,20,12,0.45)'; ctx.lineWidth = 1.3; for (const fx2 of [-4.5, 0.5, 5.5]) { ctx.beginPath(); ctx.moveTo(fx2, 26); ctx.lineTo(fx2 + 0.5, 39); ctx.stroke(); }
            ctx.strokeStyle = 'rgba(40,20,12,0.35)'; ctx.beginPath(); ctx.moveTo(-9, 21); ctx.quadraticCurveTo(0, 18, 11, 21); ctx.stroke();
            ctx.fillStyle = col(hpSkinOf(sk).light, 0.4); ellipse(ctx, 1, 20, 8, 3); ctx.fill(); }
        ctx.fillStyle = F(sk); ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-sd * 9, 4); ctx.quadraticCurveTo(-sd * 17, 12, -sd * 14, 26); ctx.quadraticCurveTo(-sd * 10, 29, -sd * 7, 22); ctx.lineTo(-sd * 5, 10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    // neck and head: a real rig face from about 300 px figure height, a simple one below
    ctx.fillStyle = F(sk); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-19, -712); ctx.lineTo(19, -712); ctx.quadraticCurveTo(20, -680, 26, -656); ctx.lineTo(-26, -656); ctx.quadraticCurveTo(-20, -680, -19, -712); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!sil) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-19, -712, 38, 14); }
    const big = !sil && hgt * (s > 0 ? 1 : 1) > 260 && o.rigFace !== false;
    if (big) {
        const P = { skin: hpSkinOf(sk), hair: male ? 'bali_m' : 'bali_f', female: !male, w: male ? 1.02 : 0.96, jawW: male ? 1.02 : 0.86, chin: 1, eyeS: 1.05, noseW: male ? 1.05 : 0.94, lipT: 1, age: (o.seed || 0) % 1 * 0.5, neck: 1, iris: '#24140a', udeng: o.udeng || null, seed: Math.floor(o.seed || 3) };
        const fs = 0.24; ctx.save(); ctx.scale(dir, 1);
        face(ctx, (o.look || 0) * 8 * dir, -740, fs, P, { lookX: (o.look || 0), browIn: (o.fear || 0), browUp: (o.fear || 0) * 0.6, wide: (o.fear || 0) * 0.6, blink: blinkAt(t, (o.seed || 1) * 3.1), yaw: (o.look || 0) * 0.3 }, { x: 0.5, key: '#ffd0a0', amb: '#1a0e10', rim: o.lit || '#ffd0a0', rimK: 0.7, k: 1 }, t, { bust: false, small: true });
        ctx.restore();
        if (o.basket) { ctx.fillStyle = '#8a6a3a'; ctx.fillRect(-46, -850, 92, 30); ctx.strokeStyle = ink; ctx.strokeRect(-46, -850, 92, 30); [['#e83a3a', -20], ['#f2c020', 4], ['#f2f0e8', 24], ['#4a8a3a', -4]].forEach(([c, px]) => { ctx.fillStyle = c; ellipse(ctx, px, -860, 14, 12); ctx.fill(); }); }
        if (o.bucket) { ctx.save(); ctx.translate(70, -400 + sw * 6); ctx.rotate(sw * 0.1); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(0, -50, 30, 0); ctx.stroke(); ctx.fillStyle = '#6a7a8a'; ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.lineTo(28, 70); ctx.lineTo(-28, 70); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
        ctx.restore(); return;
    }
    // head (small figures)
    ctx.fillStyle = F(sk); ctx.strokeStyle = ink; ctx.lineWidth = lw;
    ellipse(ctx, (o.look || 0) * 6, -746, 44, 54); ctx.fill(); ctx.stroke();
    if (!sil) {
        // face hint: eyes, brows (readable at small sizes)
        const lk = o.look || 0; ctx.fillStyle = '#140a08';
        ellipse(ctx, -14 + lk * 14, -748, 4.5, 5.5); ctx.fill(); ellipse(ctx, 16 + lk * 14, -748, 4.5, 5.5); ctx.fill();
        ctx.strokeStyle = '#140a08'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-24 + lk * 14, -762 - (o.fear || 0) * 4); ctx.lineTo(-6 + lk * 14, -760); ctx.moveTo(6 + lk * 14, -760); ctx.lineTo(24 + lk * 14, -762 - (o.fear || 0) * 4); ctx.stroke();
        ctx.strokeStyle = col(shade(sk, 0.4)); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-8 + lk * 14, -720); ctx.quadraticCurveTo(lk * 14, -716 + (o.fear || 0) * 6, 10 + lk * 14, -720); ctx.stroke();
        if (o.lit) { ctx.strokeStyle = col(o.lit, 0.8); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc((o.look || 0) * 6, -746, 44, -1.2, 0.9); ctx.stroke(); }
    }
    // hair / udeng / bun
    ctx.fillStyle = sil || '#100a0a';
    if (male) {
        if (o.udeng) { ctx.fillStyle = F(o.udeng); ctx.beginPath(); ctx.moveTo(-48, -770); ctx.quadraticCurveTo(-50, -808, -10, -812); ctx.lineTo(6, -838); ctx.lineTo(18, -810); ctx.quadraticCurveTo(50, -806, 48, -770); ctx.quadraticCurveTo(0, -782, -48, -770); ctx.fill(); ctx.strokeStyle = ink; ctx.stroke(); }
        else { ctx.beginPath(); ctx.moveTo(-46, -752); ctx.quadraticCurveTo(-50, -806, 0, -804); ctx.quadraticCurveTo(50, -804, 46, -752); ctx.quadraticCurveTo(20, -786, -46, -752); ctx.fill(); }
    } else {
        ctx.beginPath(); ctx.moveTo(-46, -746); ctx.quadraticCurveTo(-50, -806, 0, -804); ctx.quadraticCurveTo(50, -806, 46, -746); ctx.quadraticCurveTo(4, -786, -46, -746); ctx.fill();
        ellipse(ctx, -20 * dir, -790, 30, 22); ctx.fill();
    }
    // a basket of offerings carried on the head (women)
    if (o.basket) { ctx.fillStyle = F('#8a6a3a'); ctx.fillRect(-46, -830, 92, 30); ctx.strokeStyle = ink; ctx.strokeRect(-46, -830, 92, 30); if (!sil) [['#e83a3a', -20], ['#f2c020', 4], ['#f2f0e8', 24], ['#4a8a3a', -4]].forEach(([c, px]) => { ctx.fillStyle = c; ellipse(ctx, px, -840, 14, 12); ctx.fill(); }); }
    if (o.bucket) { ctx.save(); ctx.translate(70, -400 + sw * 6); ctx.rotate(sw * 0.1); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(0, -50, 30, 0); ctx.stroke(); ctx.fillStyle = F('#6a7a8a'); ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.lineTo(28, 70); ctx.lineTo(-28, 70); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.restore();
}
function hpSkinOf(c) { return { base: c, dark: hpHex(c, '#1a0a04', 0.6), light: hpHex(c, '#ffe0c0', 0.35), lip: hpHex(c, '#6a1a1a', 0.45), lipL: hpHex(c, '#b05a4a', 0.35) }; }
// a crowd of villagers placed along a band (both genders, varied colours), each with its own action
const HP_SARONG = ['#3a2a4a', '#5a2a22', '#2a3a4a', '#4a3a1a', '#2a4a3a', '#6a2a3a', '#3a3a5a'];
const HP_TOP = ['#e6dcc6', '#e8eef2', '#c86a3a', '#e8d8a0', '#f2d8e0', '#9ab0c8', '#e6e0d0', '#3a5a6a'];
const HP_SKINS = ['#a8704a', '#b47c54', '#9a6440', '#c08a60', '#8e5a3a', '#b0784c'];
function hpCrowd(ctx, t, n, y, hgt, x0, x1, seed = 1, o = {}) {
    const r = rngFrom(seed * 97 + 3);
    const list = [];
    for (let i = 0; i < n; i++) {
        const male = r() < 0.5, xx = lerp(x0, x1, (i + 0.5) / n) + (r() - 0.5) * (x1 - x0) / n * 0.6, yy = y + (r() - 0.5) * 30, hh = hgt * (0.9 + r() * 0.18) * (male ? 1 : 0.94);
        list.push({ male, x: xx, y: yy, h: hh, seed: r() * 100, top: HP_TOP[Math.floor(r() * HP_TOP.length)], sarong: HP_SARONG[Math.floor(r() * HP_SARONG.length)], skin: HP_SKINS[Math.floor(r() * HP_SKINS.length)], udeng: male && r() < 0.55 ? (r() < 0.5 ? '#e8e2d2' : '#7a2a2a') : null, basket: !male && r() < 0.4, dir: r() < 0.5 ? -1 : 1, speed: 0.7 + r() * 0.6 });
    }
    list.sort((a, b) => a.y - b.y).forEach(p => {
        const walk = o.walk ? (t / BEAT) * p.speed + p.seed : null, dx = o.walk ? ((t * 60 * p.speed * p.dir + p.seed * 40) % ((x1 - x0) + 200)) : 0;
        let xx = p.x + dx; if (o.walk) { xx = x0 - 100 + ((p.x - x0 + dx) % (x1 - x0 + 200) + (x1 - x0 + 200)) % (x1 - x0 + 200); }
        hpVillager(ctx, xx, p.y, p.h, t, Object.assign({ male: p.male, top: p.top, sarong: p.sarong, skin: p.skin, udeng: p.udeng, basket: p.basket, dir: p.dir, walk, seed: p.seed, look: o.look ?? 0, fear: o.fear, pattern: true }, o.fig || {}));
    });
}
// ---------------------------------------------------------------- the hand that grips the glass (side view)
// draws the thumb behind (call before the glass) or the fingers in front (after the glass); trem = tremor offset
function hpGripHand(ctx, cx, cy, w, s, S, Lt, part, o = {}) {
    const lx = Lt.x ?? -0.6;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s * (o.flip ? -1 : 1), s); if (o.armRot) ctx.rotate(o.armRot);
    if (part === 'back') {
        // forearm + back of the hand to the left of the glass
        ctx.fillStyle = lg(ctx, 0, -60, 0, 90, [[0, S.light], [0.5, S.base], [1, shade(S.base, 0.45)]]);
        ctx.beginPath(); ctx.moveTo(-w / 2 - 10, -70); ctx.quadraticCurveTo(-w / 2 - 120, -80, -w / 2 - 520, -40); ctx.lineTo(-w / 2 - 520, 120); ctx.quadraticCurveTo(-w / 2 - 130, 110, -w / 2 - 10, 90); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 3; ctx.stroke();
        // tendons and knuckle highlights
        ctx.strokeStyle = col(S.light, 0.35); ctx.lineWidth = 4; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-w / 2 - 150, -40 + k * 34); ctx.quadraticCurveTo(-w / 2 - 60, -50 + k * 36, -w / 2 - 14, -56 + k * 40); ctx.stroke(); }
        // thumb behind the glass (seen through it)
        ctx.globalAlpha = 0.75; ctx.fillStyle = shade(S.base, 0.2); ctx.beginPath(); ctx.moveTo(-w / 2, -80); ctx.quadraticCurveTo(0, -110, w * 0.18, -96); ctx.quadraticCurveTo(w * 0.26, -78, w * 0.1, -62); ctx.quadraticCurveTo(-w * 0.2, -56, -w / 2, -40); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1;
    } else {
        // four fingers wrapping the front of the glass, the tips catching the light, fingernails at the far edge
        const fy = [-50, -8, 34, 72], fh = [40, 42, 40, 34], reach = [0.78, 0.86, 0.8, 0.62];
        fy.forEach((yy, i) => {
            const wob = (o.wiggle ? o.wiggle[i] || 0 : 0) * 6, x1 = -w / 2 + w * reach[i];
            ctx.fillStyle = lg(ctx, 0, yy - fh[i] / 2, 0, yy + fh[i] / 2, [[0, S.light], [0.45, S.base], [1, shade(S.base, 0.5)]]);
            ctx.beginPath(); ctx.moveTo(-w / 2 - 40, yy - fh[i] / 2 + wob); ctx.quadraticCurveTo(0, yy - fh[i] / 2 - 8 + wob, x1, yy - fh[i] / 2 + 4 + wob);
            ctx.quadraticCurveTo(x1 + fh[i] * 0.55, yy + wob, x1, yy + fh[i] / 2 + wob); ctx.quadraticCurveTo(0, yy + fh[i] / 2 + 6 + wob, -w / 2 - 40, yy + fh[i] / 2 + wob); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = col(S.dark, 0.55); ctx.lineWidth = 2.5; ctx.stroke();
            ctx.fillStyle = 'rgba(230,200,180,0.7)'; ellipse(ctx, x1 - 4, yy + wob, 8, fh[i] * 0.3); ctx.fill();
            ctx.strokeStyle = col(S.dark, 0.35); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1 - w * 0.32, yy - fh[i] * 0.3 + wob); ctx.quadraticCurveTo(x1 - w * 0.3 - 6, yy + wob, x1 - w * 0.32, yy + fh[i] * 0.3 + wob); ctx.stroke();
        });
        // the rim light along the top finger
        ctx.strokeStyle = col(Lt.rim || '#ffd8a0', 0.5); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w / 2 - 30, -72); ctx.quadraticCurveTo(0, -80, w * 0.25, -66); ctx.stroke();
    }
    ctx.restore();
}
// a bare lower leg (calf, ankle, foot) seen from the side, with the bite marks appearing at tb
function hpLeg(ctx, x, y, s, S, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir ?? 1), s); ctx.rotate(o.rot || 0);
    ctx.fillStyle = lg(ctx, 0, -500, 0, 0, [[0, S.base], [0.5, S.light], [1, S.base]]);
    ctx.strokeStyle = HP_INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-60, -620); ctx.quadraticCurveTo(-96, -380, -40, -120); ctx.lineTo(-44, -40); ctx.quadraticCurveTo(-50, 0, -20, 4); ctx.lineTo(170, 10); ctx.quadraticCurveTo(200, 0, 180, -26); ctx.quadraticCurveTo(80, -52, 30, -90); ctx.lineTo(36, -150); ctx.quadraticCurveTo(60, -420, 54, -620); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = lg(ctx, -90, 0, 60, 0, [[0, 'rgba(0,0,0,0.3)'], [0.6, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.2)']]); ctx.fill();
    // the sarong hem
    if (o.sarong !== null) {
        const hm = o.hem || 0;
        ctx.fillStyle = o.sarong || '#3a2a4a'; ctx.beginPath(); ctx.moveTo(-190, -1600); ctx.lineTo(180, -1600); ctx.quadraticCurveTo(200, -900, 170 + hm, -540); ctx.quadraticCurveTo(60, -500 + hm * 0.5, -20, -520); ctx.quadraticCurveTo(-120, -540 - hm * 0.5, -180 + hm, -560); ctx.quadraticCurveTo(-200, -900, -190, -1600); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (o.pattern !== false) { ctx.save(); ctx.clip(); ctx.globalAlpha = 0.55; ctx.fillStyle = hpPat(ctx, 'batik', 2); ctx.fillRect(-220, -1620, 440, 1120); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.globalAlpha = 1; ctx.fillRect(-220, -1620, 70, 1120); ctx.restore(); }
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 5; for (const k of [-90, 10, 100]) { ctx.beginPath(); ctx.moveTo(k, -1500); ctx.quadraticCurveTo(k + 20, -900, k + hm * 0.6, -540); ctx.stroke(); }
    }
    // bite: two pairs of punctures + a red halo
    if (o.bite != null && t >= o.bite) {
        const u = clamp((t - o.bite) / 0.25), bx = -30, by = o.biteY ?? -300;
        ctx.fillStyle = `rgba(140,20,20,${0.35 * u})`; ellipse(ctx, bx, by, 60, 34); ctx.fill();
        ctx.fillStyle = `rgba(90,6,10,${u})`; [[-26, -14], [22, -16], [-22, 16], [24, 14]].forEach(([dx, dy]) => { ellipse(ctx, bx + dx, by + dy, 6, 5); ctx.fill(); });
        if (o.blood) { ctx.strokeStyle = `rgba(120,10,14,${0.8 * u})`; ctx.lineWidth = 4; [[-22, 16], [24, 14]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.moveTo(bx + dx, by + dy); ctx.lineTo(bx + dx + 2, by + dy + 20 + 30 * clamp((t - o.bite - 0.2) / 1.5)); ctx.stroke(); }); }
    }
    ctx.restore();
}
// a patient lying in bed (head on the pillow, the body a shape under the sheet); face from the rig, turned
function hpPatient(ctx, x, y, s, P, ex, Lt, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // pillow
    ctx.fillStyle = o.pillow || '#e8e6dc'; ellipse(ctx, -260, -30, 170, 70); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
    // head: the rig's face rotated so the body runs along the bed
    face(ctx, x - 250 * s, y - 70 * s, s * 0.62, P, Object.assign({ roll: -1.25 }, ex), Lt, t, { bust: false });
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // sheet over the body
    ctx.fillStyle = o.sheet || '#d8dcd4'; ctx.beginPath(); ctx.moveTo(-150, -110); ctx.quadraticCurveTo(0, -170 - (ex.breath || 0) * 10, 200, -130); ctx.quadraticCurveTo(420, -110, 620, -90); ctx.lineTo(640, 30); ctx.lineTo(-160, 40); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-100 + k * 140, -120 + k * 4); ctx.quadraticCurveTo(-60 + k * 140, -40, -90 + k * 140, 30); ctx.stroke(); }
    ctx.restore();
}
