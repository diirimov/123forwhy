// ============================================================================
// HANTAVIRUS 1993 · V2 cast. Built ON the Tetanus face/bust/figure system (tt_face.js, tt_body.js), not beside it:
// the same modelled heads, eyes, mouths, rim light and strand hair, given 1993 Southwest people and clothes.
//   * Diné (Navajo) skin palettes, straight black hair: 'long' (centre part, falling past the shoulders),
//     'pony' (pulled back under a folded bandana headband), 'tsiiyeel' (the elder's traditional bun wrapped in
//     white yarn), 'crop' (short, side-parted), and a Tyvek 'hood'.
//   * Bust tops (P.top): singlet + race bib, tee, denim jacket, velvet blouse + squash-blossom necklace,
//     white coat + stethoscope, Tyvek + half-face respirator, hospital gown + ECG leads.
//   * Full-body outfit 'runner' (singlet, shorts, bare arms and legs, running shoes) and 'jeans' (tee/denim, jeans,
//     boots) for ttFigure.
// Everything wraps the Tetanus functions (calls the original for every other case), so the Tetanus look is intact.
// ============================================================================
'use strict';
Object.assign(TT_SKIN, {
    runner: { base: '#b27a50', dark: '#4a2614', light: '#e0a676', lip: '#8a4a3a', lipL: '#a8665a', gum: '#b06a66' },
    fian:   { base: '#bb8460', dark: '#552e1c', light: '#e6b08a', lip: '#94483e', lipL: '#b46a60', gum: '#b87070' },
    elder:  { base: '#9a6646', dark: '#40220f', light: '#c8906a', lip: '#7a4234', lipL: '#94584a', gum: '#a86060' },
    medic:  { base: '#e0b294', dark: '#74483a', light: '#f8d8c0', lip: '#b0685e', lipL: '#cc8a7e', gum: '#d08886' },
    cdc:    { base: '#8a5a3e', dark: '#38200f', light: '#ba8660', lip: '#6e3a30', lipL: '#8c5448', gum: '#a06060' },
    rn:     { base: '#a8724c', dark: '#462412', light: '#d49c72', lip: '#7e4234', lipL: '#9c5e50', gum: '#a86060' },
});
// identity markers: the runner = red bandana headband + ponytail, dark amber eyes, a strong jaw; his fiancée =
// long centre-parted hair, turquoise drop earrings; the elder = grey-streaked yarn bun, squash-blossom necklace,
// deep smile lines; the doctor = glasses, sandy crop, white coat; the CDC scientist = Tyvek hood + respirator.
const HV = {
    runner: { name: 'runner', skin: TT_SKIN.runner, hair: 'pony', hairCol: '#16100c', female: false, w: 0.95, jawW: 1.06, chin: 1.08, eyeS: 0.98, noseW: 1.08, lipT: 0.95, age: 0.04, neck: 1.0, iris: '#3a2010', browW: 1.2, seed: 71, asymSide: 1, top: 'singlet', band: '#b0242a', stubble: 0.08, cheekbone: 0.8 },
    fian:   { name: 'fiancee', skin: TT_SKIN.fian, hair: 'long', hairCol: '#120c0a', female: true, w: 0.9, jawW: 0.88, chin: 1.0, eyeS: 1.06, noseW: 0.98, lipT: 1.12, age: 0.08, neck: 0.9, iris: '#2c160c', seed: 81, top: 'denim', ear: 'turq', cheekbone: 0.7 },
    elder:  { name: 'elder', skin: TT_SKIN.elder, hair: 'tsiiyeel', hairCol: '#2a2420', grey: 0.55, female: true, w: 0.96, jawW: 0.96, chin: 0.98, eyeS: 0.9, noseW: 1.12, lipT: 0.85, age: 0.85, neck: 0.95, iris: '#24140a', seed: 91, top: 'velvet', velvet: '#5a1e4a', ear: 'turq', cheekbone: 0.9 },
    doc:    { name: 'doctor', skin: TT_SKIN.medic, hair: 'side', hairCol: '#8a6a44', female: false, w: 1.0, jawW: 1.02, chin: 1.04, eyeS: 0.94, noseW: 1.02, lipT: 0.8, age: 0.45, neck: 1.02, iris: '#4a6a7a', seed: 101, top: 'whitecoat', glasses: 'wire', stubble: 0.2 },
    cdc:    { name: 'scientist', skin: TT_SKIN.cdc, hair: 'hood', hairCol: '#140c08', female: true, w: 0.92, jawW: 0.9, chin: 0.98, eyeS: 1.04, noseW: 1.0, lipT: 1.05, age: 0.25, neck: 0.92, iris: '#2a160c', seed: 111, top: 'tyvek', mask: 1 },
    rn:     { name: 'nurse', skin: TT_SKIN.rn, hair: 'bun', hairCol: '#140c08', female: true, w: 0.94, jawW: 0.92, chin: 0.98, eyeS: 1.02, noseW: 1.04, lipT: 1.06, age: 0.3, neck: 0.92, iris: '#2a160c', seed: 121, scrubs: true, collar: '#3a7a8a', ear: 'stud' },
};
// a hair-mass tile of long straight strands (vertical), one per colour
const HV_LONG = {};
function hvLongTile(hc) {
    if (HV_LONG[hc]) return HV_LONG[hc];
    const w = 96, h = 256, c = mkCanvas(w, h), x = c.getContext('2d'), r = rngFrom(57);
    x.fillStyle = hc; x.fillRect(0, 0, w, h); x.lineCap = 'round';
    for (let i = 0; i < 340; i++) { const px = r() * w, py = r() * h, len = 60 + r() * 160, b = (r() - 0.5) * 6, light = r() < 0.3;
        x.strokeStyle = light ? col(tint(hc, 0.22 + r() * 0.2), 0.16 + r() * 0.16) : col(shade(hc, 0.4 + r() * 0.3), 0.4); x.lineWidth = 0.7 + r() * 1.3;
        for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { x.beginPath(); x.moveTo(px + ox, py + oy); x.quadraticCurveTo(px + ox + b, py + oy + len * 0.5, px + ox + b * 0.4, py + oy + len); x.stroke(); } }
    return HV_LONG[hc] = c;
}
// a curtain of straight hair between two curves (inner edge, outer edge), y from y0 to y1; light from lx
function hvCurtain(ctx, P, pts, lx, key, sd, t, lagK = 1) {
    const hc = P.hairCol, path = () => smoothPath(ctx, pts, true, 0.6);
    ctx.save(); path(); ctx.clip();
    ctx.fillStyle = lg(ctx, sd * 120, 0, sd * 200, 0, [[0, tint(hc, 0.06)], [1, shade(hc, 0.4)]]); ctx.fillRect(-400, -400, 800, 1400);
    const pat = ctx.createPattern(hvLongTile(hc), 'repeat'); ctx.globalAlpha = 0.9; ctx.fillStyle = pat; ctx.fillRect(-400, -400, 800, 1400); ctx.globalAlpha = 1;
    // sheen: a soft band where the key catches the fall of the hair
    ctx.fillStyle = lg(ctx, 0, -120, 0, 400, [[0, col(key, 0)], [0.25, col(key, (sd * lx > 0 ? 0.16 : 0.06))], [0.45, col(key, 0)], [1, col(key, 0)]]); ctx.fillRect(-400, -400, 800, 1400);
    ctx.restore();
    ctx.save(); ctx.filter = 'blur(1.6px)'; ctx.strokeStyle = col(hc, 0.5); ctx.lineWidth = 3; path(); ctx.stroke(); ctx.restore();
    // stray strands at the outer edge
    const r = rngFrom((P.seed || 1) + (sd > 0 ? 7 : 3)); ctx.strokeStyle = col(tint(hc, 0.1), 0.45); ctx.lineWidth = 1.1;
    for (let k = 0; k < 9; k++) { const q = pts[Math.floor(r() * (pts.length / 2))], sw = fbm(t * 0.7 + k, k + 3) * 8 * lagK; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(q[0] + sd * (10 + r() * 14), q[1] + 50, q[0] + sd * (6 + r() * 10) + sw, q[1] + 90 + r() * 60); ctx.stroke(); }
}
// ---------------------------------------------------------------- hair (wrapping Tetanus)
const _ttHairBack0 = ttHairBack, _ttHair0 = ttHair, _ttBust0 = ttBust;
ttHairBack = function (ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol || '#120c0a', lx = Lt.x ?? 0.5;
    if (P.hair === 'long') return;   // drawn by hvLongBack, behind the shoulders
    if (P.hair === 'pony') {   // the tail is behind the head: only a lock shows at the nape on a turn
        const yaw = clamp(e.yaw || 0, -0.5, 0.5);
        if (Math.abs(yaw) > 0.12) { const sd = yaw > 0 ? -1 : 1, sw = fbm(t * 0.9, 5) * 10 + (e.hairLag || 0) * 40;
            ctx.fillStyle = lg(ctx, sd * 150, 0, sd * 220, 0, [[0, tint(hc, 0.08)], [1, shade(hc, 0.4)]]); ctx.beginPath(); ctx.moveTo(sd * 120, -120); ctx.quadraticCurveTo(sd * 230, -40, sd * 200 + sw, 200); ctx.quadraticCurveTo(sd * 180 + sw, 250, sd * 150 + sw * 0.6, 230); ctx.quadraticCurveTo(sd * 170, 40, sd * 100, -60); ctx.closePath(); ctx.fill(); }
        return;
    }
    if (P.hair === 'tsiiyeel') {   // the bun at the nape, seen as a mass behind the head, a white yarn wrap across it
        const bx = fx(-30) * 1.5, by = -40;
        ctx.fillStyle = rg(ctx, bx, by - 20, 4, 120, [[0, tint(hc, 0.1)], [1, shade(hc, 0.5)]]); ellipse(ctx, bx, by, 150, 110); ctx.fill();
        return;
    }
    if (P.hair === 'hood') {   // the Tyvek hood's back: a white shell around the head
        ctx.fillStyle = lg(ctx, -220, 0, 220, 0, [[0, '#9aa2a8'], [0.5 + lx * 0.25, '#eef2f4'], [1, '#8a9298']]);
        smoothPath(ctx, [[-196, 260], [-214, 40], [-196, -170], [-120, -286], [0, -312], [120, -286], [196, -170], [214, 40], [196, 260]], true, 0.8); ctx.fill();
        ctx.strokeStyle = 'rgba(90,100,110,0.35)'; ctx.lineWidth = 2.5; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-180 + k * 70, -240 + Math.abs(k - 2.5) * 30); ctx.quadraticCurveTo(-160 + k * 66, -60, -190 + k * 76, 200); ctx.stroke(); }
        return;
    }
    return _ttHairBack0(ctx, P, e, Lt, t, fx);
};
ttHair = function (ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol || '#120c0a', lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0', yaw = clamp(e.yaw || 0, -0.5, 0.5);
    // earrings first (the hair falls over them)
    if (P.ear) for (const sd of [-1, 1]) { if (sd === (yaw > 0 ? -1 : 1) && Math.abs(yaw) > 0.3) continue;
        const ex_ = sd * 150 * P.w - fx(sd === (yaw > 0 ? -1 : 1) ? 30 : 10), sw = fbm(t * 1.3, sd + 9) * 0.12 + (e.hairLag || 0) * 0.3;
        ctx.save(); ctx.translate(ex_, 60); ctx.rotate(sw);
        if (P.ear === 'turq') { ctx.strokeStyle = '#c8ccd0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 22); ctx.stroke();
            ctx.fillStyle = rg(ctx, -3, 34, 2, 16, [[0, '#7ee0d0'], [0.6, '#2aa898'], [1, '#14685e']]); ellipse(ctx, 0, 38, 11, 16); ctx.fill(); ctx.strokeStyle = '#d8dce0'; ctx.lineWidth = 2.5; ctx.stroke();
            ctx.fillStyle = 'rgba(30,40,40,0.35)'; ctx.fillRect(-3, 30, 6, 1.5); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ellipse(ctx, -4, 32, 3, 4); ctx.fill(); }
        else { ctx.fillStyle = '#2aa898'; ellipse(ctx, 0, 4, 6, 6); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(ctx, -2, 2, 2, 2); ctx.fill(); }
        ctx.restore(); }
    if (P.hair === 'long' || P.hair === 'pony' || P.hair === 'tsiiyeel') {
        // the cap: Tetanus's centre-parted cap (strands combed from the part)
        _ttHair0(ctx, Object.assign({}, P, { hair: 'bun' }), e, Lt, t, fx);
        if (P.hair === 'long') {   // side curtains framing the face, falling in front of the shoulders
            const sw = fbm(t * 0.5, (P.seed || 1) * 2) * 8 + (e.hairLag || 0) * 26;
            for (const sd of [-1, 1]) { const far = sd === (yaw > 0 ? -1 : 1), k = far ? 1 - Math.abs(yaw) : 1;
                const o = fx(-10);
                const pts = [[sd * 112 + o, -190], [sd * 146 + o, -70], [sd * 150 + o, 60], [sd * (146 + 6 * k) + o, 200], [sd * 162 + sw, 330], [sd * 178 + sw * 1.2, 430],
                    [sd * 206 + sw, 360], [sd * 210 + sw * 0.6, 240], [sd * 196 + o, 100], [sd * 180 + o, -40], [sd * 166 + o, -160], [sd * 120 + o, -236]];
                hvCurtain(ctx, P, pts, lx, key, sd, t); }
        }
        if (P.hair === 'pony' && P.band) {   // hair combed back tight, a folded bandana headband across the forehead, knotted behind
            const bc = P.band, by = -158;
            ctx.save(); ctx.fillStyle = lg(ctx, 0, by - 26, 0, by + 26, [[0, tint(bc, 0.12)], [0.5, bc], [1, shade(bc, 0.45)]]);
            ctx.beginPath(); ctx.moveTo(-158 + fx(-10), by + 6); ctx.quadraticCurveTo(fx(6), by - 46, 158 + fx(-10), by + 6); ctx.lineTo(160 + fx(-10), by + 46); ctx.quadraticCurveTo(fx(6), by - 6, -160 + fx(-10), by + 46); ctx.closePath(); ctx.fill();
            ctx.save(); ctx.clip(); ctx.strokeStyle = col(shade(bc, 0.5), 0.45); ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-160, by + 8 + k * 9); ctx.quadraticCurveTo(fx(6), by - 40 + k * 10, 160, by + 8 + k * 9); ctx.stroke(); }
            // a paisley hint printed on the bandana
            const r = rngFrom(3); ctx.fillStyle = 'rgba(250,236,220,0.5)'; for (let k = 0; k < 16; k++) { const u = r(), px = lerp(-150, 150, u), py = by + 18 - Math.sin(u * Math.PI) * 40 + (r() - 0.5) * 14; ellipse(ctx, px, py, 3.5, 2, r() * 3); ctx.fill(); }
            ctx.restore(); ctx.strokeStyle = col(shade(bc, 0.7), 0.6); ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
            // sweat darkens the band's lower edge
            ctx.strokeStyle = col(shade(bc, 0.6), 0.35); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-150 + fx(-10), by + 42); ctx.quadraticCurveTo(fx(6), by - 2, 150 + fx(-10), by + 42); ctx.stroke();
            // a few loose strands escaping at the temples
            ctx.strokeStyle = col(tint(hc, 0.05), 0.6); ctx.lineWidth = 1.4; for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(sd * (136 + k * 4) + fx(-10), -150); ctx.quadraticCurveTo(sd * (150 + k * 6), -90, sd * (144 + k * 8) + fbm(t + k, 4) * 6, -40 + k * 14); ctx.stroke(); }
        }
        return;
    }
    if (P.hair === 'hood') {   // the hood's front edge (elastic), framing the face tightly
        ctx.save(); ctx.strokeStyle = lg(ctx, -200, 0, 200, 0, [[0, '#a8b0b6'], [0.5 + lx * 0.25, '#f4f8fa'], [1, '#98a0a6']]); ctx.lineWidth = 44;
        smoothPath(ctx, [[-160, 220], [-166, 20], [-152, -130], [-90, -196], [0, -212], [90, -196], [152, -130], [166, 20], [160, 220]], false, 0.8); ctx.stroke();
        ctx.strokeStyle = 'rgba(110,120,130,0.45)'; ctx.lineWidth = 3; for (const o of [-18, 16]) { ctx.save(); ctx.translate(0, o * 0.3); ctx.scale(1 + o / 400, 1 + o / 400); smoothPath(ctx, [[-160, 220], [-166, 20], [-152, -130], [-90, -196], [0, -212], [90, -196], [152, -130], [166, 20], [160, 220]], false, 0.8); ctx.stroke(); ctx.restore(); }
        ctx.restore();
        return;
    }
    return _ttHair0(ctx, P, e, Lt, t, fx);
};
// face accessories drawn after the face: wire glasses, the respirator, the runner's sweat sheen
function hvFaceFront(ctx, x, y, s, P, ex, Lt, t) {
    const e = Object.assign({}, TT_EX0, ex), yaw = clamp(e.yaw, -0.5, 0.5), fx = k => yaw * k * 3.0, pf = e.pitch * 34;
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.roll || 0); ctx.scale(s, s); ctx.translate(0, -e.pitch * 6 + (e.bob || 0) * 14 + pf * 0.8);
    if (P.glasses === 'wire') {
        ctx.strokeStyle = '#6a5a48'; ctx.lineWidth = 3.2;
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.roundRect(sd * 60 + fx(38) - 44, -30, 88, 62, 22); ctx.stroke(); ctx.fillStyle = 'rgba(210,230,255,0.08)'; ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sd * 60 + fx(38) - 26, -18); ctx.lineTo(sd * 60 + fx(38) - 6, -24); ctx.stroke(); ctx.strokeStyle = '#6a5a48'; ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.moveTo(sd * 104 + fx(38), -14); ctx.lineTo(sd * 150 * P.w - fx(10), -6); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(-16 + fx(38), -8); ctx.quadraticCurveTo(fx(40), -20, 16 + fx(38), -8); ctx.stroke();
    }
    if (e.o2) {   // a clear oxygen mask over nose and mouth: soft plastic, condensation fogging with each breath, green tubing
        const mx = fx(18), fog = 0.5 + 0.5 * Math.sin(t * (e.o2rate ?? 3.4));
        const m = () => smoothPath(ctx, [[mx, -24], [mx + 60, 20], [mx + 112, 130], [mx + 96, 220], [mx, 246], [mx - 96, 220], [mx - 112, 130], [mx - 60, 20]], true, 0.8);
        m(); ctx.fillStyle = `rgba(225,240,242,${0.16 + 0.22 * fog})`; ctx.fill(); ctx.strokeStyle = 'rgba(240,250,250,0.75)'; ctx.lineWidth = 4; ctx.stroke();
        ctx.save(); m(); ctx.clip(); ctx.fillStyle = rg(ctx, mx, 160, 4, 90, [[0, `rgba(255,255,255,${0.35 * fog})`], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(mx - 120, 40, 240, 220); ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx - 70, 40); ctx.quadraticCurveTo(mx - 100, 120, mx - 80, 200); ctx.stroke();
        ctx.fillStyle = 'rgba(200,230,220,0.7)'; ctx.beginPath(); ctx.roundRect(mx - 24, 214, 48, 46, 8); ctx.fill();
        ctx.strokeStyle = 'rgba(90,190,140,0.85)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(mx, 256); ctx.quadraticCurveTo(mx + 20, 420, mx + 160, 560); ctx.stroke();
        ctx.strokeStyle = 'rgba(80,170,120,0.9)'; ctx.lineWidth = 5; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(mx + sd * 108, 120); ctx.lineTo(sd * 158 * P.w, 40); ctx.stroke(); }
    }
    if (P.mask) {   // a grey elastomer half-face respirator with two pink filter cartridges
        const mx = fx(18), my = 118;
        ctx.fillStyle = lg(ctx, -120, 0, 120, 0, [[0, '#3a3e44'], [0.5 + (Lt.x ?? 0.5) * 0.2, '#6a7078'], [1, '#2a2e34']]);
        smoothPath(ctx, [[mx - 40, 34], [mx + 40, 34], [mx + 108, 96], [mx + 112, 176], [mx + 40, 236], [mx - 40, 236], [mx - 112, 176], [mx - 108, 96]], true, 0.7); ctx.fill();
        ctx.strokeStyle = 'rgba(20,22,26,0.7)'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.strokeStyle = '#2a2c30'; ctx.lineWidth = 10; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(mx + sd * 108, 110); ctx.lineTo(sd * 176, 40); ctx.stroke(); ctx.beginPath(); ctx.moveTo(mx + sd * 100, 190); ctx.lineTo(sd * 176, 230); ctx.stroke(); }
        for (const sd of [-1, 1]) { const cx = mx + sd * 108, cy = 176; ctx.fillStyle = rg(ctx, cx - 10, cy - 14, 4, 56, [[0, '#f0a0b8'], [0.7, '#c45a7a'], [1, '#7a2a44']]); ellipse(ctx, cx, cy, 40, 40); ctx.fill(); ctx.strokeStyle = 'rgba(60,20,30,0.6)'; ctx.lineWidth = 3; ctx.stroke();
            ctx.strokeStyle = 'rgba(80,30,40,0.35)'; ctx.lineWidth = 2; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(cx - 36 + k * 12, cy - 30); ctx.lineTo(cx - 36 + k * 12, cy + 30); ctx.stroke(); }
            ctx.fillStyle = 'rgba(255,255,255,0.35)'; ellipse(ctx, cx - 16, cy - 20, 14, 8, -0.5); ctx.fill(); }
        ctx.fillStyle = '#24272c'; ellipse(ctx, mx, 200, 30, 24); ctx.fill(); ctx.strokeStyle = 'rgba(160,170,180,0.4)'; ctx.lineWidth = 2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(mx - 20, 200 + k * 6); ctx.lineTo(mx + 20, 200 + k * 6); ctx.stroke(); }
    }
    ctx.restore();
}
function hvLongBack(ctx, P, e, Lt, t) {   // the back sheet of long hair: behind the neck and shoulders (drawn before the bust)
    const hc = P.hairCol || '#120c0a', fx = k => clamp(e.yaw || 0, -0.5, 0.5) * k * 3.0;
    const sw = fbm(t * 0.5, (P.seed || 1) * 2) * 10 + (e.hairLag || 0) * 30;
    const pts = [[-150 + fx(-10), -150], [-180 + fx(-8), 40], [-200 + sw * 0.5, 260], [-214 + sw, 520], [214 + sw, 520], [200 + sw * 0.5, 260], [180 + fx(-8), 40], [150 + fx(-10), -150], [0, -250]];
    ctx.save(); smoothPath(ctx, pts, true, 0.7); ctx.clip();
    ctx.fillStyle = shade(hc, 0.25); ctx.fillRect(-300, -300, 600, 900);
    ctx.globalAlpha = 0.85; ctx.fillStyle = ctx.createPattern(hvLongTile(hc), 'repeat'); ctx.fillRect(-300, -300, 600, 900); ctx.globalAlpha = 1;
    ctx.fillStyle = rg(ctx, 0, 140, 40, 240, [[0, 'rgba(0,0,0,0.55)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-300, -300, 600, 900);
    ctx.restore();
}
function hvFace(ctx, x, y, s, P, ex, Lt, t, o = {}) { ttFace(ctx, x, y, s, P, ex, Lt, t, o); hvFaceFront(ctx, x, y, s, P, ex, Lt, t); }
// ---------------------------------------------------------------- busts (clothes), wrapping Tetanus
ttBust = function (ctx, P, e, Lt, t, o) {
    if (P.hair === 'long') hvLongBack(ctx, P, e, Lt, t);
    if (!P.top || o.night) return _ttBust0(ctx, P, e, Lt, t, o);
    const S = P.skin, nk = 68 * P.neck, sh = -e.shoulders * 34, br = e.breath * 16, lx = Lt.x ?? 0.5;
    const shW = 330 * (P.female ? 0.95 : 1.1), top = 300 + sh - br, nc = clamp(e.neck);
    // the neck and its shadow under the jaw (as Tetanus)
    ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, shade(S.base, 0.35)], [0.5 + lx * 0.2, S.base], [1, shade(S.base, 0.4)]]);
    ctx.beginPath(); ctx.moveTo(-nk, 120); ctx.lineTo(-nk - 6 - nc * 6, 300 + sh); ctx.lineTo(nk + 6 + nc * 6, 300 + sh); ctx.lineTo(nk, 120); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rg(ctx, 0, 200, 4, 110, [[0, col(S.dark, 0.6)], [1, col(S.dark, 0)]]); ellipse(ctx, 0, 210 + 40 * e.jaw, 90, 60); ctx.fill();
    if (nc > 0.03) for (const sd of [-1, 1]) { ctx.lineCap = 'round'; ctx.strokeStyle = col(S.light, 0.4 * nc); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(sd * (nk - 4), 140); ctx.quadraticCurveTo(sd * (nk * 0.6), 230, sd * 20, top + 4); ctx.stroke();
        ctx.strokeStyle = col(S.dark, 0.45 * nc); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sd * (nk - 18), 150); ctx.quadraticCurveTo(sd * (nk * 0.4), 230, sd * 6, top - 4); ctx.stroke(); }
    if (!P.female) { ctx.fillStyle = rg(ctx, 4, 226 - nc * 6, 2, 20, [[0, col(S.light, 0.22 + 0.15 * nc)], [1, col(S.light, 0)]]); ellipse(ctx, 4, 228 - nc * 6, 14, 20); ctx.fill(); }
    if ((P.age || 0) > 0.4) { const a = clamp((P.age - 0.4) / 0.6); ctx.strokeStyle = col(S.dark, 0.35 * a); ctx.lineWidth = 3; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(-nk + 6, 236 + k * 30); ctx.quadraticCurveTo(0, 248 + k * 30, nk - 6, 236 + k * 30); ctx.stroke(); } }
    if (e.sweat > 0.2) { const r = rngFrom(3); for (let k = 0; k < 10; k++) { ctx.fillStyle = `rgba(255,244,228,${0.5 * e.sweat})`; ellipse(ctx, (r() - 0.5) * nk * 1.6, 150 + r() * 130, 2.4, 3.6); ctx.fill(); } }
    const shoulders = (wid, lift = 0) => { ctx.beginPath(); ctx.moveTo(-nk - 4, 250 + sh * 0.6 - lift); ctx.quadraticCurveTo(-nk - 60, top + 10 - lift, -wid + 30, top + 40 - lift); ctx.quadraticCurveTo(-wid - 10, top + 70, -wid - 20, top + 220); ctx.lineTo(-wid - 20, 2600); ctx.lineTo(wid + 20, 2600); ctx.lineTo(wid + 20, top + 220); ctx.quadraticCurveTo(wid + 10, top + 70, wid - 30, top + 40 - lift); ctx.quadraticCurveTo(nk + 60, top + 10 - lift, nk + 4, 250 + sh * 0.6 - lift); ctx.closePath(); };
    const skinG = () => lg(ctx, -shW, 0, shW, 0, [[0, shade(S.base, 0.5)], [0.5 + lx * 0.25, S.base], [1, shade(S.base, 0.55)]]);
    ctx.fillStyle = skinG(); shoulders(shW); ctx.fill();
    const cloth = (c, lift = 0, wid = shW + 8) => { ctx.fillStyle = lg(ctx, -wid, 0, wid, 0, [[0, shade(c, 0.5)], [0.5 + lx * 0.25, c], [1, shade(c, 0.55)]]); shoulders(wid, lift); ctx.fill(); ctx.strokeStyle = col(shade(c, 0.7), 0.6); ctx.lineWidth = 2.5; ctx.stroke(); };
    const rim = (wid) => { ctx.strokeStyle = col(Lt.rim, 0.35 * (Lt.rimK ?? 0.6)); ctx.lineWidth = 6; ctx.beginPath(); const rsd = lx > 0 ? -1 : 1; ctx.moveTo(rsd * (nk + 4), 250 + sh * 0.6); ctx.quadraticCurveTo(rsd * (nk + 60), top + 10, rsd * (wid - 30), top + 40); ctx.quadraticCurveTo(rsd * (wid + 10), top + 70, rsd * (wid + 20), top + 220); ctx.stroke(); };
    const folds = (c, n, seed, a = 0.35) => { const r = rngFrom(seed); ctx.strokeStyle = col(shade(c, 0.6), a); ctx.lineWidth = 3; for (let k = 0; k < n; k++) { const sd = k % 2 ? 1 : -1, x0 = sd * (60 + r() * shW * 0.7); ctx.beginPath(); ctx.moveTo(x0, top + 60 + r() * 60); ctx.quadraticCurveTo(x0 + sd * 20, top + 220, x0 + sd * (10 + r() * 30), top + 420); ctx.stroke(); } };
    const crew = (c, w = 14) => { ctx.strokeStyle = shade(c, 0.25); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-nk - 10, top - 26); ctx.quadraticCurveTo(0, top + 26, nk + 10, top - 26); ctx.stroke(); };
    const T = P.top;
    if (T === 'singlet') {
        // bare shoulders: collarbones, the trapezius slope, deltoid caps, the sternal notch; a sweat sheen
        ctx.save(); shoulders(shW); ctx.clip();
        for (const sd of [-1, 1]) {
            ctx.strokeStyle = col(S.light, 0.35); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(sd * 22, top + 6); ctx.quadraticCurveTo(sd * 120, top - 8, sd * (shW - 70), top + 26); ctx.stroke();
            ctx.strokeStyle = col(S.dark, 0.3); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sd * 26, top + 22); ctx.quadraticCurveTo(sd * 120, top + 12, sd * (shW - 76), top + 44); ctx.stroke();
            ctx.fillStyle = rg(ctx, sd * (shW - 40), top + 110, 6, 120, [[0, col(sd * lx > 0 ? S.light : S.base, 0.5)], [1, col(S.base, 0)]]); ellipse(ctx, sd * (shW - 40), top + 110, 110, 120); ctx.fill();
            ctx.strokeStyle = col(S.dark, 0.35); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sd * (shW - 120), top + 120); ctx.quadraticCurveTo(sd * (shW - 100), top + 230, sd * (shW - 60), top + 300); ctx.stroke();
        }
        ctx.fillStyle = col(S.dark, 0.4); ellipse(ctx, 0, top + 4, 18, 12); ctx.fill();
        // sweat: glints on the shoulders and the chest
        const r = rngFrom(17); for (let k = 0; k < 26; k++) { const sd = r() < 0.5 ? -1 : 1, px = sd * (40 + r() * (shW - 60)), py = top + r() * 220; ctx.fillStyle = `rgba(255,246,232,${(0.25 + r() * 0.35) * (0.4 + e.sweat)})`; ellipse(ctx, px, py, 2 + r() * 2.5, 3 + r() * 3.5); ctx.fill(); }
        ctx.fillStyle = rg(ctx, lx * shW * 0.6, top + 40, 6, 200, [[0, col('#fff2dc', 0.14)], [1, col('#fff2dc', 0)]]); ctx.fillRect(-shW, top - 40, shW * 2, 400);
        ctx.restore();
        // the singlet: narrow straps, deep armholes, scooped neck; a contrasting trim
        const sc = P.shirtCol || '#e8e2d6', trim = P.trim || '#1e4a8a';
        const body = () => { ctx.beginPath(); ctx.moveTo(-nk - 40, top - 10); ctx.lineTo(-nk - 108, top + 2); ctx.quadraticCurveTo(-nk - 116, top + 200, -shW + 40, top + 330); ctx.lineTo(-shW + 10, 2600); ctx.lineTo(shW - 10, 2600); ctx.lineTo(shW - 40, top + 330); ctx.quadraticCurveTo(nk + 116, top + 200, nk + 108, top + 2); ctx.lineTo(nk + 40, top - 10); ctx.quadraticCurveTo(nk + 30, top + 150, 0, top + 170); ctx.quadraticCurveTo(-nk - 30, top + 150, -nk - 40, top - 10); ctx.closePath(); };
        body(); ctx.fillStyle = lg(ctx, -shW, 0, shW, 0, [[0, shade(sc, 0.5)], [0.5 + lx * 0.25, sc], [1, shade(sc, 0.55)]]); ctx.fill();
        ctx.save(); body(); ctx.clip();
        ctx.fillStyle = rg(ctx, 0, top + 220, 10, 220, [[0, 'rgba(120,100,80,0.22)'], [1, 'rgba(120,100,80,0)']]); ctx.fillRect(-shW, top, shW * 2, 600);   // sweat soaks the chest
        folds(sc, 8, 5, 0.28);
        ctx.restore();
        ctx.strokeStyle = trim; ctx.lineWidth = 9; body(); ctx.stroke();
        // the race bib: paper, four safety pins, curved over the chest, the number in heavy print
        ctx.save(); ctx.translate(lx * 10, top + 380); ctx.rotate(-0.03);
        ctx.fillStyle = lg(ctx, -170, 0, 170, 0, [[0, '#cfc8bc'], [0.5 + lx * 0.2, '#f6f2ea'], [1, '#c4bcae']]); ctx.beginPath(); ctx.moveTo(-170, -110); ctx.quadraticCurveTo(0, -122, 170, -110); ctx.lineTo(176, 140); ctx.quadraticCurveTo(0, 128, -176, 140); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(90,80,70,0.4)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#b0242a'; ctx.beginPath(); ctx.moveTo(-170, -110); ctx.quadraticCurveTo(0, -122, 170, -110); ctx.lineTo(171, -66); ctx.quadraticCurveTo(0, -78, -171, -66); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff4e8'; ctx.font = '800 30px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MAY 1993  10K', 0, -90);
        ctx.fillStyle = '#1a1614'; ctx.font = '900 150px Inter'; ctx.fillText('214', 0, 38);
        ctx.strokeStyle = 'rgba(80,70,60,0.25)'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-150 + k * 120, -40); ctx.quadraticCurveTo(-110 + k * 120, 40, -140 + k * 130, 120); ctx.stroke(); }
        for (const [px, py] of [[-150, -50], [150, -50], [-150, 118], [150, 118]]) { ctx.strokeStyle = '#c8ccd0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px - 14, py); ctx.lineTo(px + 14, py - 3); ctx.stroke(); ctx.fillStyle = '#9aa0a6'; ellipse(ctx, px + 16, py - 3, 5, 4); ctx.fill(); }
        ctx.restore();
        rim(shW + 8);
    } else if (T === 'denim') {
        // a T-shirt (ribbed crew) under an open denim jacket: collar, yoke seams, chest pockets, copper buttons, stitching
        const tee = P.teeCol || '#c8b8a2', den = P.denim || '#4a6484';
        cloth(tee); crew(tee);
        for (const sd of [-1, 1]) {
            const jk = () => { ctx.beginPath(); ctx.moveTo(sd * (nk + 6), top - 34); ctx.quadraticCurveTo(sd * (nk + 60), top - 6, sd * (shW - 30), top + 34); ctx.quadraticCurveTo(sd * (shW + 10), top + 70, sd * (shW + 22), top + 220); ctx.lineTo(sd * (shW + 22), 2600); ctx.lineTo(sd * 96, 2600); ctx.lineTo(sd * 92, top + 260); ctx.quadraticCurveTo(sd * 70, top + 120, sd * (nk + 10), top + 20); ctx.closePath(); };
            jk(); ctx.fillStyle = lg(ctx, sd * 60, 0, sd * shW, 0, [[0, sd * lx > 0 ? tint(den, 0.12) : den], [1, shade(den, 0.5)]]); ctx.fill();
            ctx.save(); jk(); ctx.clip();
            const r = rngFrom(sd > 0 ? 7 : 8); for (let k = 0; k < 900; k++) { ctx.fillStyle = r() < 0.5 ? 'rgba(230,236,245,0.07)' : 'rgba(10,20,40,0.08)'; ctx.fillRect(sd * (80 + r() * (shW - 40)), top - 40 + r() * 900, 3, 1.2); }   // twill
            ctx.strokeStyle = 'rgba(214,160,80,0.75)'; ctx.setLineDash([6, 5]); ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(sd * (nk + 30), top + 70); ctx.quadraticCurveTo(sd * 200, top + 96, sd * (shW + 10), top + 90); ctx.stroke();   // yoke
            ctx.beginPath(); ctx.moveTo(sd * 104, top + 260); ctx.lineTo(sd * 104, 1400); ctx.stroke();
            ctx.strokeRect(sd > 0 ? 130 : -250, top + 150, 120, 110); ctx.beginPath(); ctx.moveTo(sd > 0 ? 130 : -250, top + 186); ctx.lineTo(sd > 0 ? 250 : -130, top + 186); ctx.stroke();   // pocket + flap
            ctx.setLineDash([]); ctx.fillStyle = '#b87a3a'; ellipse(ctx, sd * 190, top + 176, 9, 9); ctx.fill(); ctx.fillStyle = 'rgba(255,230,190,0.6)'; ellipse(ctx, sd * 188, top + 173, 3, 3); ctx.fill();
            for (let k = 0; k < 3; k++) { ctx.fillStyle = '#9a6a34'; ellipse(ctx, sd * 116, top + 320 + k * 150, 10, 10); ctx.fill(); }
            ctx.fillStyle = 'rgba(10,20,40,0.25)'; ctx.fillRect(sd > 0 ? 92 : -112, top + 200, 20, 1200);
            ctx.restore();
            // collar: folded points
            ctx.fillStyle = sd * lx > 0 ? tint(den, 0.15) : shade(den, 0.2); ctx.beginPath(); ctx.moveTo(sd * (nk - 6), top - 60); ctx.quadraticCurveTo(sd * (nk + 50), top - 50, sd * (nk + 120), top + 10); ctx.lineTo(sd * (nk + 40), top + 110); ctx.quadraticCurveTo(sd * (nk + 10), top + 30, sd * (nk - 6), top - 60); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(214,160,80,0.7)'; ctx.setLineDash([5, 5]); ctx.lineWidth = 1.8; ctx.stroke(); ctx.setLineDash([]);
        }
        rim(shW + 8);
    } else if (T === 'velvet') {
        // the elder: a velvet blouse (deep plum), the sheen of the pile, silver buttons; a squash-blossom necklace
        const v = P.velvet || '#5a1e4a'; cloth(v); folds(v, 10, 11, 0.4);
        ctx.save(); shoulders(shW + 8); ctx.clip();
        for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, sd * (shW * 0.5), top + 160, 8, 220, [[0, col(tint(v, 0.45), sd * lx > 0 ? 0.42 : 0.16)], [1, col(v, 0)]]); ctx.fillRect(-shW - 30, top - 40, shW * 2 + 60, 800); }   // velvet sheen
        ctx.restore();
        ctx.fillStyle = shade(v, 0.25); ctx.beginPath(); ctx.moveTo(-nk - 14, top - 30); ctx.quadraticCurveTo(0, top + 10, nk + 14, top - 30); ctx.lineTo(nk + 18, top - 4); ctx.quadraticCurveTo(0, top + 40, -nk - 18, top - 4); ctx.closePath(); ctx.fill();
        for (let k = 0; k < 4; k++) { ctx.fillStyle = rg(ctx, -2, top + 60 + k * 70, 1, 10, [[0, '#f4f4f0'], [1, '#8a8e94']]); ellipse(ctx, 0, top + 62 + k * 70, 10, 10); ctx.fill(); }
        hvSquash(ctx, top, nk, t);
        rim(shW + 8);
    } else if (T === 'whitecoat') {
        // the doctor: pale blue oxford shirt, a dark tie, a white lab coat with notched lapels, stethoscope, ID badge
        const sh_ = '#b8c8dc'; cloth(sh_); folds(sh_, 4, 3, 0.25);
        ctx.fillStyle = '#7a2a30'; ctx.beginPath(); ctx.moveTo(-20, top - 20); ctx.lineTo(20, top - 20); ctx.lineTo(32, top + 520); ctx.lineTo(0, top + 560); ctx.lineTo(-32, top + 520); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(30,10,10,0.35)'; ctx.lineWidth = 3; for (let k = 0; k < 10; k++) { ctx.beginPath(); ctx.moveTo(-26, top + 20 + k * 52); ctx.lineTo(26, top + 50 + k * 52); ctx.stroke(); }
        ctx.fillStyle = '#5a1a20'; ctx.beginPath(); ctx.moveTo(-24, top - 34); ctx.lineTo(24, top - 34); ctx.lineTo(16, top + 6); ctx.lineTo(-16, top + 6); ctx.closePath(); ctx.fill();
        for (const sd of [-1, 1]) { ctx.fillStyle = sd * lx > 0 ? '#dce6f0' : '#a8b8ca'; ctx.beginPath(); ctx.moveTo(sd * 8, top - 40); ctx.lineTo(sd * (nk + 10), top - 60); ctx.lineTo(sd * 40, top + 10); ctx.closePath(); ctx.fill(); }
        const wc = '#f2f2ee';
        for (const sd of [-1, 1]) {
            const coat = () => { ctx.beginPath(); ctx.moveTo(sd * (nk + 8), top - 40); ctx.quadraticCurveTo(sd * (nk + 60), top - 10, sd * (shW - 30), top + 36); ctx.quadraticCurveTo(sd * (shW + 12), top + 70, sd * (shW + 24), top + 220); ctx.lineTo(sd * (shW + 24), 2600); ctx.lineTo(sd * 70, 2600); ctx.lineTo(sd * 76, top + 330); ctx.lineTo(sd * 120, top + 150); ctx.lineTo(sd * (nk + 16), top + 10); ctx.closePath(); };
            coat(); ctx.fillStyle = lg(ctx, sd * 60, 0, sd * shW, 0, [[0, sd * lx > 0 ? '#ffffff' : '#c8ccd0'], [1, sd * lx > 0 ? '#c8ccd2' : '#8a9098']]); ctx.fill(); ctx.strokeStyle = 'rgba(90,96,104,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
            ctx.strokeStyle = 'rgba(120,126,134,0.45)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(sd * (nk + 16), top + 10); ctx.lineTo(sd * 168, top + 70); ctx.lineTo(sd * 122, top + 150); ctx.stroke();   // lapel notch
            ctx.beginPath(); ctx.moveTo(sd * 140, top + 400); ctx.quadraticCurveTo(sd * 200, top + 420, sd * 250, top + 400); ctx.stroke();
        }
        // stethoscope: tubing around the neck, hanging down both lapels, the chest piece on one side
        ctx.strokeStyle = '#1e1e22'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-nk - 30, top + 380); ctx.quadraticCurveTo(-nk - 30, top - 40, -nk + 10, top - 46); ctx.quadraticCurveTo(0, top - 54, nk - 10, top - 46); ctx.quadraticCurveTo(nk + 36, top - 40, nk + 40, top + 300); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-nk - 34, top + 300); ctx.quadraticCurveTo(-nk - 34, top - 30, -nk + 10, top - 50); ctx.stroke();
        ctx.fillStyle = rg(ctx, nk + 34, top + 316, 2, 30, [[0, '#f4f6f8'], [1, '#7a8088']]); ellipse(ctx, nk + 40, top + 320, 26, 26); ctx.fill();
        ctx.fillStyle = '#c8ccd0'; ctx.beginPath(); ctx.roundRect(-268, top + 280, 104, 136, 8); ctx.fill(); ctx.fillStyle = '#2a4a7a'; ctx.fillRect(-268, top + 280, 104, 26); ctx.fillStyle = '#9aa2aa'; ctx.fillRect(-254, top + 318, 40, 50); ctx.fillStyle = '#3a3e44'; for (let k = 0; k < 3; k++) ctx.fillRect(-206, top + 322 + k * 16, 30, 5);
        ctx.fillStyle = '#2a4a7a'; ctx.fillRect(200, top + 360, 8, 70); ctx.fillStyle = '#c8a040'; ctx.fillRect(220, top + 356, 6, 64);   // pens in the breast pocket
        rim(shW + 8);
    } else if (T === 'tyvek') {
        const tv = '#e8ecee'; cloth(tv); folds(tv, 12, 21, 0.45);
        ctx.fillStyle = '#c8ced2'; ctx.fillRect(-14, top - 20, 28, 1200); ctx.strokeStyle = 'rgba(100,110,120,0.6)'; ctx.lineWidth = 2; for (let k = 0; k < 40; k++) { ctx.beginPath(); ctx.moveTo(-10, top - 14 + k * 26); ctx.lineTo(10, top - 14 + k * 26); ctx.stroke(); }   // zipper
        ctx.fillStyle = 'rgba(40,90,160,0.85)'; ctx.font = '800 34px Inter'; ctx.textAlign = 'center'; ctx.fillText('TYVEK', -170, top + 260);
        rim(shW + 8);
    } else if (T === 'gown') {
        const gc = '#a8c0d0'; cloth(gc); folds(gc, 8, 13, 0.3);
        ctx.save(); shoulders(shW + 8); ctx.clip(); const r = rngFrom(4); ctx.fillStyle = 'rgba(40,70,110,0.35)'; for (let k = 0; k < 160; k++) { ellipse(ctx, -shW + r() * shW * 2, top - 20 + r() * 900, 4, 4); ctx.fill(); } ctx.restore();
        ctx.fillStyle = S.base; ctx.beginPath(); ctx.moveTo(-nk - 30, top - 34); ctx.quadraticCurveTo(0, top + 70, nk + 30, top - 34); ctx.closePath(); ctx.fill();
        // ECG electrodes peeking above the neckline, wires running down under the gown
        for (const [px, c] of [[-90, '#d8d8d8'], [90, '#d8d8d8']]) { ctx.fillStyle = c; ellipse(ctx, px, top + 6, 18, 18); ctx.fill(); ctx.fillStyle = '#9a9a9a'; ellipse(ctx, px, top + 6, 6, 6); ctx.fill(); }
        ctx.strokeStyle = '#e04a3a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-90, top + 10); ctx.quadraticCurveTo(-120, top + 120, -60, top + 260); ctx.stroke(); ctx.strokeStyle = '#3a8ae0'; ctx.beginPath(); ctx.moveTo(90, top + 10); ctx.quadraticCurveTo(130, top + 120, 80, top + 260); ctx.stroke();
        rim(shW + 8);
    } else if (T === 'shirt') {
        // a dark, pressed button-down shirt (funeral clothes): pointed collar, the placket and buttons, a bolo tie
        const c = P.shirtCol || '#24242c'; cloth(c); folds(c, 7, 31, 0.35);
        ctx.fillStyle = shade(c, 0.35); ctx.fillRect(-16, top - 10, 32, 1400);
        for (let k = 0; k < 4; k++) { ctx.fillStyle = '#c8c8cc'; ellipse(ctx, 0, top + 70 + k * 120, 6, 6); ctx.fill(); }
        for (const sd of [-1, 1]) { ctx.fillStyle = sd * lx > 0 ? tint(c, 0.18) : shade(c, 0.2); ctx.beginPath(); ctx.moveTo(sd * 4, top - 6); ctx.lineTo(sd * (nk + 14), top - 66); ctx.lineTo(sd * (nk + 46), top - 20); ctx.lineTo(sd * 70, top + 60); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2; ctx.stroke(); }
        if (P.bolo !== false) { ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-22, top - 20); ctx.lineTo(-6, top + 200); ctx.moveTo(22, top - 20); ctx.lineTo(6, top + 200); ctx.stroke();
            ctx.fillStyle = rg(ctx, -4, top + 26, 2, 30, [[0, '#f4f4f0'], [1, '#8a8e94']]); ellipse(ctx, 0, top + 30, 30, 34); ctx.fill(); ctx.fillStyle = '#3aa8a0'; ellipse(ctx, 0, top + 30, 16, 20); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(ctx, -5, top + 22, 5, 6); ctx.fill(); }
        rim(shW + 8);
    } else { const c = P.teeCol || '#7a2a2a'; cloth(c); folds(c, 6, 9); crew(c); rim(shW + 8); }
};
// the squash-blossom necklace: silver beads, crescent naja pendant, turquoise blossoms along both sides
function hvSquash(ctx, top, nk, t) {
    const pts = []; for (let k = 0; k <= 18; k++) { const u = k / 18, a = Math.PI * (0.06 + 0.88 * u); pts.push([Math.cos(a) * (nk + 120), top - 30 + Math.sin(a) * 260]); }
    pts.forEach(([x, y], i) => { ctx.fillStyle = rg(ctx, x - 3, y - 3, 1, 10, [[0, '#fafafa'], [1, '#7a7e86']]); ellipse(ctx, x, y, 9, 9); ctx.fill();
        if (i % 3 === 1 && i > 1 && i < 17) { ctx.save(); ctx.translate(x, y + 18); ctx.fillStyle = '#c8ccd2'; ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(10, -10); ctx.lineTo(6, 6); ctx.lineTo(-6, 6); ctx.closePath(); ctx.fill();
            ctx.fillStyle = rg(ctx, -3, 14, 2, 14, [[0, '#8ae8d8'], [0.7, '#2aa898'], [1, '#14685e']]); ellipse(ctx, 0, 18, 11, 15); ctx.fill(); ctx.strokeStyle = '#d0d4da'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore(); } });
    const [nx, ny] = [0, top + 236]; ctx.save(); ctx.translate(nx, ny);
    ctx.strokeStyle = lg(ctx, -60, 0, 60, 0, [[0, '#8a8e96'], [0.5, '#f4f4f6'], [1, '#7a7e86']]); ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(0, 30, 54, Math.PI * 1.05, Math.PI * 1.95, true); ctx.stroke();
    ctx.fillStyle = rg(ctx, -4, 64, 2, 22, [[0, '#8ae8d8'], [0.7, '#2aa898'], [1, '#14685e']]); ellipse(ctx, 0, 84, 20, 26); ctx.fill(); ctx.strokeStyle = '#d0d4da'; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = 'rgba(30,40,40,0.4)'; ctx.fillRect(-10, 80, 14, 2); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ellipse(ctx, -6, 74, 5, 7); ctx.fill();
    ctx.restore();
}
// ---------------------------------------------------------------- full-body outfits: 'runner', 'jeans'
Object.assign(TT_OUTFIT, {
    runner: { dress: '#e8e2d6', trousers: '#1e3a6a', boots: '#e8e8ea', skinLegs: true },
    jeans: { dress: '#7a2a2a', trousers: '#3e5474', boots: '#4a2e1a' },
    gown: { dress: '#a8c0d0', trousers: '#a8c0d0', boots: '#d8d8d8' },
});
const _ttLeg0 = ttLeg, _ttArm0 = ttArm, _ttTorso0 = ttTorsoClothes;
ttLeg = function (ctx, L_, S, k, lx, P, O, W_) {
    if (P.outfit !== 'runner') return _ttLeg0(ctx, L_, S, k, lx, P, O, W_);
    const [hx, hy] = L_.hip, [kx, ky] = L_.knee, [ax, ay] = L_.ank;
    ctx.strokeStyle = col(S.dark, 0.55); ctx.lineWidth = 2.4;
    // bare thigh (muscled: quad bulge) and shin (calf bulge behind)
    ctx.fillStyle = ttLimbG(ctx, hx, hy, kx, ky, 44, S.base, k, lx); tube(ctx, hx, hy, kx, ky, 44, 27, 9, 1); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ttLimbG(ctx, kx, ky, ax, ay, 28, S.base, k, lx); tube(ctx, kx, ky, ax, ay, 28, 15, 10, -1); ctx.fill(); ctx.stroke();
    ctx.fillStyle = col(S.light, 0.25 * (1 - k)); ellipse(ctx, kx + 4, ky + 2, 14, 11); ctx.fill();   // kneecap highlight
    ctx.strokeStyle = col(S.light, 0.3 * (1 - k)); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(lerp(kx, ax, 0.15) + 12, lerp(ky, ay, 0.15)); ctx.lineTo(lerp(kx, ax, 0.8) + 8, lerp(ky, ay, 0.8)); ctx.stroke();   // shin bone ridge
    // running shorts over the upper thigh (split hem)
    const u = 0.42, sx = lerp(hx, kx, u), sy = lerp(hy, ky, u);
    ctx.fillStyle = ttLimbG(ctx, hx, hy, sx, sy, 56, O.trousers, k, lx); tube(ctx, hx, hy - 20, sx, sy, 50, 45, 1, 1); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.stroke();
    ctx.strokeStyle = col('#f4f0e8', 0.8); ctx.lineWidth = 5; { const a = Math.atan2(sy - hy, sx - hx) + Math.PI / 2; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 52, sy + Math.sin(a) * 52); ctx.lineTo(sx - Math.cos(a) * 52, sy - Math.sin(a) * 52); ctx.stroke(); }
    // a white sock and a 1990s running shoe (white, grey suede overlays, a coloured swoosh-free stripe, thick sole)
    const fa = L_.back ? 1.45 : -L_.heel * 0.9 * (1 - L_.flat);
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(fa); if (L_.back) ctx.scale(-1, 1);
    ctx.fillStyle = '#ecebe6'; ctx.fillRect(-18, -46, 36, 30);
    ctx.fillStyle = lg(ctx, -30, -40, 70, 40, [[0, shade('#e8e8ea', 0.15 + k * 0.5)], [0.5, '#fafafa'], [1, shade('#e8e8ea', 0.4 + k * 0.5)]]);
    ctx.beginPath(); ctx.moveTo(-26, -22); ctx.lineTo(18, -26); ctx.quadraticCurveTo(58, -8, 82, 16); ctx.lineTo(84, 34); ctx.lineTo(-30, 36); ctx.quadraticCurveTo(-34, 10, -26, -22); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(40,40,50,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#9aa0a8'; ctx.beginPath(); ctx.moveTo(-26, 8); ctx.quadraticCurveTo(20, -4, 70, 12); ctx.lineTo(76, 24); ctx.quadraticCurveTo(20, 14, -28, 26); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.band || '#b0242a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-6, 18); ctx.quadraticCurveTo(24, -4, 52, 2); ctx.stroke();
    ctx.fillStyle = '#4a4a50'; ctx.fillRect(-32, 32, 120, 10); ctx.fillStyle = '#f4f4f0'; ctx.fillRect(-32, 26, 118, 7);
    ctx.restore();
};
ttArm = function (ctx, A, S, k, lx, P, p, near, O) {
    if (P.outfit !== 'runner') return _ttArm0(ctx, A, S, k, lx, P, p, near, O);
    // bare arms: a skin-coloured outfit for the original routine (its sleeve tube becomes the arm), then muscle form
    const O2 = Object.assign({}, O, { dress: S.base });
    _ttArm0(ctx, A, S, k, lx, Object.assign({}, P, { outfit: 'bare' }), p, near, O2);
    const [sx, sy] = A.sh, [ex, ey] = A.el;
    ctx.strokeStyle = col(S.light, 0.28 * (1 - k)); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lerp(sx, ex, 0.25) + 10, lerp(sy, ey, 0.25)); ctx.quadraticCurveTo(lerp(sx, ex, 0.55) + 18, lerp(sy, ey, 0.55), lerp(sx, ex, 0.85) + 8, lerp(sy, ey, 0.85)); ctx.stroke();
};
ttTorsoClothes = function (ctx, W_) {
    const { P } = W_;
    if (P.outfit !== 'runner') return _ttTorso0(ctx, W_);
    const { shX, shY, chX, chY, hipX, hipY, sw, hw, lx, O, S } = W_;
    // the singlet's armholes reveal the shoulders; the bib on the chest; the shorts' waistband at the hips
    ctx.fillStyle = S.base; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(shX + sd * sw * 0.22, shY - 4); ctx.quadraticCurveTo(shX + sd * sw * 0.6, shY - 6, shX + sd * sw * 0.58, shY + 40); ctx.quadraticCurveTo(chX + sd * sw * 0.5, chY - 10, chX + sd * sw * 0.42, chY + 20); ctx.lineTo(shX + sd * sw * 0.7, chY + 30); ctx.lineTo(shX + sd * sw * 0.8, shY - 30); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = P.trim || '#1e4a8a'; ctx.lineWidth = 5; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(shX + sd * sw * 0.22, shY - 4); ctx.quadraticCurveTo(shX + sd * sw * 0.6, shY - 6, shX + sd * sw * 0.58, shY + 40); ctx.quadraticCurveTo(chX + sd * sw * 0.5, chY - 10, chX + sd * sw * 0.42, chY + 20); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(shX - sw * 0.22, shY - 4); ctx.quadraticCurveTo(shX, shY + 50, shX + sw * 0.22, shY - 4); ctx.stroke();
    ctx.fillStyle = S.base; ctx.beginPath(); ctx.moveTo(shX - sw * 0.2, shY - 6); ctx.quadraticCurveTo(shX, shY + 44, shX + sw * 0.2, shY - 6); ctx.closePath(); ctx.fill();
    // the bib
    const bx = lerp(chX, hipX, 0.25) + 6, by = lerp(chY, hipY, 0.25); ctx.save(); ctx.translate(bx, by); ctx.rotate(W_.p.lean * 0.5);
    ctx.fillStyle = '#f4f0e8'; ctx.fillRect(-46, -36, 92, 72); ctx.fillStyle = '#b0242a'; ctx.fillRect(-46, -36, 92, 14); ctx.fillStyle = '#1a1614'; ctx.font = '900 40px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('214', 0, 10); ctx.restore();
    // shorts waistband
    ctx.fillStyle = O.trousers; ctx.beginPath(); ctx.moveTo(hipX - hw * 0.72, hipY - 20); ctx.lineTo(hipX + hw * 0.64, hipY - 24); ctx.lineTo(hipX + hw * 0.62, hipY + 60); ctx.lineTo(hipX - hw * 0.55, hipY + 100); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(120,100,80,0.2)'; ellipse(ctx, chX, chY + 20, sw * 0.4, 80); ctx.fill();   // sweat
};
