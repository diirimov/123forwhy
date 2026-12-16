// ============================================================================
// ALZHEIMER'S · hair styles for the cast, added to the tt_face rig without touching it: ttHair / ttHairBack are
// wrapped, so the rig's own styles still work. Face units: eye line y = 0, chin ~200, crown ~-260, ears x = +-150.
//   azSet   Mom at 80: short silver hair set in soft waves, side parting, volume above the ears, the nape covered
//   azLong  the daughter: loose shoulder-length chestnut hair, side parting, a swept fringe, locks framing the face
//   azRetro the young mother (1960s): smooth crown with lift, a ribbon band, the ends flipped out at the jaw
//   azGent  him: the rig's side parting (tidy, short)
// The veil (P.veil) is drawn here too: tulle behind the head and over the shoulders, a small flower comb on top.
// ============================================================================
'use strict';
const AZ_TT_HAIR = ttHair, AZ_TT_HAIRBACK = ttHairBack;
function azHairFill(ctx, P, Lt, path, o = {}) {
    const hc = P.hairCol, lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0';
    ctx.save(); path(); ctx.clip();
    ctx.fillStyle = rg(ctx, lx * 80 + (o.cx || 0), (o.cy ?? -230), 10, o.R || 300, [[0, ttHex(mix(hc, '#ffffff', 0.12))], [0.65, hc], [1, ttHex(mix(hc, '#000000', 0.45))]]);
    ctx.fillRect(-400, -420, 800, 1200);
    if (o.comb) o.comb();
    ctx.fillStyle = rg(ctx, lx * 70, (o.cy ?? -230) + 30, 4, 170, [[0, col(key, 0.14 * (Lt.k ?? 1))], [1, col(key, 0)]]); ctx.fillRect(-400, -420, 800, 1200);
    ctx.restore();
}
// fine strands along a family of curves: f(u, v) -> [x, y] for u (across) and v (along) in 0..1
function azStrands(ctx, hc, n, f, o = {}) {
    const r = rngFrom(o.seed || 5); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
        const u = r(), v0 = (o.v0 ?? 0) + r() * 0.15, v1 = Math.min(1, v0 + (o.len ?? 0.7) + r() * 0.3), light = r() < (o.lightK ?? 0.3);
        ctx.strokeStyle = light ? col(ttHex(mix(hc, '#ffffff', 0.3 + r() * 0.2)), (o.la ?? 0.2) * (0.6 + r() * 0.8)) : col(ttHex(mix(hc, '#000000', 0.3 + r() * 0.3)), (o.da ?? 0.28) * (0.6 + r() * 0.8));
        ctx.lineWidth = (o.w ?? 1) * (0.7 + r() * 1.1);
        ctx.beginPath(); const N = 8; for (let k = 0; k <= N; k++) { const p = f(u, lerp(v0, v1, k / N)); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
    }
}
function azSheen(ctx, curve, n, color, w, a, blur = 5) {
    ctx.save(); ctx.filter = `blur(${blur}px)`; ctx.strokeStyle = col(color, a); ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); for (let k = 0; k <= n; k++) { const p = curve(k / n); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); ctx.restore();
}
function azSoftEdge(ctx, hc, path, w = 5, a = 0.5) { ctx.save(); ctx.filter = 'blur(2.5px)'; ctx.strokeStyle = col(hc, a); ctx.lineWidth = w; path(); ctx.stroke(); ctx.restore(); }

// ---------------------------------------------------------------- behind the head
ttHairBack = function (ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol || '#2a1a12', dk = ttHex(mix(hc, '#000000', 0.35));
    if (P.hair === 'azSet') {
        const pts = [[-170, -170], [-180, -70], [-166, 0], [-140, 24], [140, 24], [166, 0], [180, -70], [170, -170], [110, -276], [-110, -276]].map(([x, y]) => [x + fx(-10), y]);
        ctx.fillStyle = rg(ctx, 0, -120, 20, 240, [[0, hc], [1, dk]]); smoothPath(ctx, pts, true, 0.9); ctx.fill();
        return;
    }
    if (P.hair === 'azLong') {
        const pts = [[-176, -190], [-190, -40], [-186, 60], [186, 60], [190, -40], [176, -190], [100, -282], [-100, -282]].map(([x, y]) => [x + fx(-12), y]);
        ctx.fillStyle = rg(ctx, 0, -120, 20, 240, [[0, ttHex(mix(hc, '#000000', 0.15))], [1, dk]]); smoothPath(ctx, pts, true, 0.9); ctx.fill();
        return;
    }
    if (P.hair === 'azRetro') {
        const pts = [[-176, -200], [-186, -60], [-178, 90], [-150, 140], [150, 140], [178, 90], [186, -60], [176, -200], [100, -300], [-100, -300]].map(([x, y]) => [x + fx(-12), y]);
        ctx.fillStyle = rg(ctx, 0, -120, 20, 260, [[0, hc], [1, dk]]); smoothPath(ctx, pts, true, 0.9); ctx.fill();
        return;
    }
    if (P.hair === 'azGent') return AZ_TT_HAIRBACK(ctx, Object.assign({}, P, { hair: 'side' }), e, Lt, t, fx);
    return AZ_TT_HAIRBACK(ctx, P, e, Lt, t, fx);
};
// hair (and the veil) that hangs BEHIND the neck and shoulders: drawn by the stFig wrapper (az_body.js) before the
// torso, in the head's frame
function azHairBehind(ctx, P, e, Lt, t, fx) {
    if (P.veil) azVeilBack(ctx, P, e, Lt, t, fx);
    if (P.hair !== 'azLong') return;
    const hc = P.hairCol, dk = ttHex(mix(hc, '#000000', 0.35)), sw = fbm(t * 0.5, (P.seed || 1)) * 6 + (e.hairLag || 0) * 24;
    const pts = [[-182, -160], [-196, 0], [-200, 150], [-192, 250 + sw * 0.3], [-160, 296 + sw], [-110, 280], [-60, 296], [0, 284], [60, 296], [110, 280], [160, 296 - sw], [192, 250], [200, 150], [196, 0], [182, -160], [100, -270], [-100, -270]].map(([x, y]) => [x + fx(-12) + (y > 100 ? sw * 0.6 : 0), y]);
    const path = () => smoothPath(ctx, pts, true, 0.9);
    ctx.fillStyle = lg(ctx, -200, 0, 200, 0, [[0, dk], [0.5, ttHex(mix(hc, '#000000', 0.2))], [1, dk]]); path(); ctx.fill();
    ctx.save(); path(); ctx.clip(); azStrands(ctx, hc, 220, (u, v) => { const x0 = lerp(-196, 196, u); return [x0 * (0.92 + 0.08 * v) + Math.sin(v * 3 + u * 9) * 6, lerp(-200, 300, v)]; }, { seed: 31, len: 0.6, w: 1.2, la: 0.14, da: 0.18 }); ctx.restore();
}

// ---------------------------------------------------------------- the front
ttHair = function (ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol || '#2a1a12', lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0';
    if (P.hair === 'azGent') return AZ_TT_HAIR(ctx, Object.assign({}, P, { hair: 'side' }), e, Lt, t, fx);
    if (P.hair === 'azSet') { azHairSet(ctx, P, e, Lt, t, fx); if (P.veil) azVeilFront(ctx, P, e, Lt, t, fx); return; }
    if (P.hair === 'azLong') { azHairLong(ctx, P, e, Lt, t, fx); return; }
    if (P.hair === 'azRetro') { azHairRetro(ctx, P, e, Lt, t, fx); if (P.veil) azVeilFront(ctx, P, e, Lt, t, fx); return; }
    return AZ_TT_HAIR(ctx, P, e, Lt, t, fx);
};

// Mom: a soft silver set. Side parting on her right (screen left); the waves sweep from the parting over the crown
// and down over the tops of the ears, where the set turns under in a soft roll.
function azHairSet(ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol, B = (x, y) => [x + fx(y < -200 ? -14 : 6), y];
    const pts = [[-140, 24], [-166, -24], [-180, -128], [-162, -226], [-96, -280], [10, -292], [110, -274], [166, -220], [184, -128], [174, -24], [148, 24],
        [146, 6], [142, -46], [134, -100], [112, -144], [72, -158], [30, -146], [-10, -156], [-52, -168], [-94, -164], [-126, -140], [-142, -90], [-146, -30], [-142, 10]].map(([x, y]) => B(x, y));
    const path = () => smoothPath(ctx, pts, true, 0.8);
    const PX = -64 + fx(-12), PY = -292;
    ctx.save(); ctx.beginPath(); ctx.rect(-200, -200, 400, 120); ctx.clip(); ctx.translate(0, 12); ctx.globalAlpha = 0.25; ctx.filter = 'blur(6px)'; path(); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();
    azHairFill(ctx, P, Lt, path, { cy: -230, R: 330, comb: () => {
        // the waves: soft ridges of light and troughs of blue-grey shade, then fine light strands along them
        const wave = (R, u, dy = 0) => { const a = lerp(-Math.PI * 0.98, -Math.PI * 0.02, u), Rx = R * (u > 0.3 ? 1.25 : 0.8);
            return [PX + Math.cos(a) * Rx, PY + Math.sin(a) * R * 0.2 + R * 0.55 + Math.max(0, Math.abs(Math.cos(a)) * Rx - 90) * 0.55 + Math.sin(u * 8 + R * 0.03) * 8 + dy]; };
        for (let k = 0; k < 6; k++) { const R = 40 + k * 40;
            azSheen(ctx, u => wave(R, u, 18), 30, '#3e3c48', 22, 0.2, 7);
            azSheen(ctx, u => wave(R, u, 0), 30, '#ffffff', 16, 0.3, 6);
            azSheen(ctx, u => wave(R, u, -3), 30, '#ffffff', 4, 0.35, 1.5); }
        azStrands(ctx, hc, 700, (u, v) => wave(lerp(20, 260, v), u, 0), { seed: 71, len: 0.12, w: 0.9, la: 0.18, da: 0.06, lightK: 0.6 });
        ctx.strokeStyle = col('#6a6058', 0.4); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(PX, PY - 4); ctx.quadraticCurveTo(PX - 6, PY + 60, PX + 4, -172); ctx.stroke();
    } });
    azSoftEdge(ctx, hc, path, 4, 0.3);
}

// the daughter: side parting at x = -50, a fringe swept to her left (screen right), locks down to the collarbones
function azHairLong(ctx, P, e, Lt, t, fx) {
    const hc = P.hairCol, sw = fbm(t * 0.5, (P.seed || 1)) * 4 + (e.hairLag || 0) * 18, B = (x, y) => [x + fx(y < -200 ? -14 : 6), y];
    const pts = [[-152, -50], [-166, -150], [-128, -246], [-30, -282], [90, -266], [156, -200], [170, -110], [160, -40], [144, -60], [126, -112], [88, -140], [40, -136], [-4, -150], [-40, -166], [-78, -168], [-112, -150], [-136, -110]].map(([x, y]) => B(x, y));
    const path = () => smoothPath(ctx, pts, true, 0.85);
    ctx.save(); ctx.beginPath(); ctx.rect(-200, -200, 400, 120); ctx.clip(); ctx.translate(0, 12); ctx.globalAlpha = 0.3; ctx.filter = 'blur(6px)'; path(); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();
    azHairFill(ctx, P, Lt, path, { cy: -230, R: 300, comb: () => {
        azStrands(ctx, hc, 800, (u, v) => { const sd = u < 0.3 ? -1 : 1, ang = sd < 0 ? lerp(-2.0, -2.9, u / 0.3) : lerp(-1.3, 0.1, (u - 0.3) / 0.7), R = lerp(10, 190, v); return [-50 + fx(-10) + Math.cos(ang) * R * (sd < 0 ? 0.8 : 1.15), -276 + Math.sin(ang) * R * 0.4 + R * 0.62 + (sd > 0 ? R * 0.1 : 0)]; }, { seed: 41, len: 0.7, w: 0.9, da: 0.07, la: 0.1, lightK: 0.35 });
        for (const [a0, a1, R0, R1, c_, w_, al] of [[-1.25, 0.05, 60, 190, '#ffffff', 26, 0.16], [-1.15, 0.0, 110, 230, '#000000', 22, 0.14], [-2.1, -2.8, 60, 150, '#ffffff', 18, 0.12]])
            azSheen(ctx, u => { const ang = lerp(a0, a1, u), R = lerp(R0, R1, u); return [-50 + fx(-10) + Math.cos(ang) * R * (a0 < -1.6 ? 0.8 : 1.15), -276 + Math.sin(ang) * R * 0.4 + R * 0.62]; }, 20, c_, w_, al, 6);
        ctx.strokeStyle = col(ttHex(mix(hc, '#000000', 0.6)), 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-50 + fx(-12), -280); ctx.lineTo(-46 + fx(-6), -172); ctx.stroke();
    } });
    azSoftEdge(ctx, hc, path, 5, 0.5);
    // the locks that frame the face: in front of the ears, down past the jaw to the collarbones
    for (const sd of [-1, 1]) {
        const s2 = sw * (sd > 0 ? 1 : 0.7), L = [[sd * 116, -150], [sd * 150, -96], [sd * 168, 0], [sd * 176, 110], [sd * 170 + s2 * 0.6, 200], [sd * 150 + s2, 262], [sd * 140 + s2, 258], [sd * 146 + s2 * 0.5, 196], [sd * 146, 110], [sd * 138, 10], [sd * 128, -80]].map(([x, y]) => [x + fx(y < -60 ? -4 : -10), y]);
        const lp = () => smoothPath(ctx, L, true, 0.8);
        ctx.save(); ctx.globalAlpha = 0.25; ctx.filter = 'blur(5px)'; ctx.translate(-sd * 8, 4); lp(); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();
        azHairFill(ctx, P, Lt, lp, { cx: sd * 150, cy: -60, R: 360, comb: () => { azStrands(ctx, hc, 260, (u, v) => [sd * lerp(130, 174, u) + Math.sin(v * 4 + u * 5) * 4 + s2 * v + fx(-8), lerp(-140, 262, v)], { seed: 51 + sd, len: 0.75, w: 0.9, da: 0.08, la: 0.1 }); azSheen(ctx, v => [sd * (150 - 8 * Math.sin(v * 3)) + s2 * v + fx(-8), lerp(-120, 250, v)], 20, '#ffffff', 14, 0.14, 5); } });
        azSoftEdge(ctx, hc, lp, 4, 0.45);
    }
}

// the young mother: lift at the crown, a ribbon band, the ends flipped out at the jaw (1960s)
function azHairRetro(ctx, P, e, Lt, t, fx) {
    const lx = Lt.x ?? 0.5, hc = P.hairCol, sw = fbm(t * 0.6, (P.seed || 1)) * 4 + (e.hairLag || 0) * 26, B = (x, y) => [x + fx(y < -200 ? -16 : 6), y];
    const pts = [[-154, -30], [-172, -150], [-150, -262], [-60, -316], [60, -318], [150, -264], [174, -150], [158, -30], [142, -64], [132, -118], [104, -152], [60, -166], [12, -160], [-30, -168], [-78, -166], [-116, -148], [-138, -100]].map(([x, y]) => B(x, y));
    const path = () => smoothPath(ctx, pts, true, 0.85);
    ctx.save(); ctx.beginPath(); ctx.rect(-200, -200, 400, 120); ctx.clip(); ctx.translate(0, 12); ctx.globalAlpha = 0.3; ctx.filter = 'blur(6px)'; path(); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();
    azHairFill(ctx, P, Lt, path, { cy: -250, R: 320, comb: () => {
        azStrands(ctx, hc, 800, (u, v) => { const a = lerp(-Math.PI * 0.95, -Math.PI * 0.05, u), R = lerp(40, 200, v); return [-30 + fx(-12) + Math.cos(a) * R * 0.95, -170 + Math.sin(a) * R * 0.78 + v * 30]; }, { seed: 61, len: 0.7, w: 0.9, lightK: 0.35, da: 0.07, la: 0.1 });
        ctx.strokeStyle = col(ttHex(mix(hc, '#000000', 0.6)), 0.6); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-60 + fx(-12), -300); ctx.quadraticCurveTo(-66 + fx(-8), -230, -58 + fx(-4), -168); ctx.stroke();
    } });
    azSoftEdge(ctx, hc, path, 5, 0.5);
    // the ribbon band over the crown
    if (P.ribbon) { const rc = P.ribbon; ctx.save(); ctx.lineCap = 'round';
        const band = () => { ctx.beginPath(); ctx.moveTo(-158 + fx(-10), -150); ctx.bezierCurveTo(-130 + fx(-14), -268, 130 + fx(-14), -268, 160 + fx(-10), -150); };
        band(); ctx.strokeStyle = ttHex(mix(rc, '#000000', 0.45)); ctx.lineWidth = 26; ctx.stroke(); band(); ctx.strokeStyle = lg(ctx, -160, 0, 160, 0, [[0, ttHex(mix(rc, '#000000', 0.25))], [0.5 + lx * 0.25, ttHex(mix(rc, '#ffffff', 0.15))], [1, ttHex(mix(rc, '#000000', 0.3))]]); ctx.lineWidth = 20; ctx.stroke();
        band(); ctx.strokeStyle = col('#ffffff', 0.25); ctx.lineWidth = 3; ctx.stroke();
        // a small bow on her left (screen right)
        ctx.translate(132 + fx(-10), -212); ctx.rotate(0.5); ctx.fillStyle = rc; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sd * 40, -26, sd * 44, 0); ctx.quadraticCurveTo(sd * 40, 26, 0, 0); ctx.fill(); ctx.strokeStyle = ttHex(mix(rc, '#000000', 0.5)); ctx.lineWidth = 2; ctx.stroke(); }
        ctx.fillStyle = ttHex(mix(rc, '#000000', 0.2)); ellipse(ctx, 0, 0, 9, 11); ctx.fill(); ctx.restore(); }
    // the flipped ends beside the jaw
    for (const sd of [-1, 1]) {
        const s2 = sw * (sd > 0 ? 1 : 0.8), L = [[sd * 138, -100], [sd * 168, -20], [sd * 176, 70], [sd * 188 + s2 * 0.5, 120], [sd * 226 + s2, 128], [sd * 230 + s2, 150], [sd * 190 + s2 * 0.5, 156], [sd * 150, 120], [sd * 140, 40], [sd * 132, -40]].map(([x, y]) => [x + fx(-8), y]);
        const lp = () => smoothPath(ctx, L, true, 0.8);
        azHairFill(ctx, P, Lt, lp, { cx: sd * 160, cy: -40, R: 260, comb: () => azStrands(ctx, hc, 200, (u, v) => [sd * (lerp(134, 170, u) + (v > 0.75 ? (v - 0.75) * 200 : 0)) + s2 * v + fx(-8), lerp(-90, 150, v) - (v > 0.8 ? (v - 0.8) * 80 : 0)], { seed: 81 + sd, len: 0.8, w: 0.9, da: 0.08, la: 0.1 }) });
        azSoftEdge(ctx, hc, lp, 4, 0.45);
    }
}

// ---------------------------------------------------------------- the veil (wedding)
function azVeilBack(ctx, P, e, Lt, t, fx) {
    const sw = fbm(t * 0.7, 9) * 10 + (e.hairLag || 0) * 30;
    ctx.save(); ctx.globalAlpha = 0.55;
    const pts = [[-120 + fx(-10), -250], [-260 + sw, 200], [-360 + sw * 1.6, 760], [360 + sw * 1.6, 760], [260 + sw, 200], [120 + fx(-10), -250]];
    ctx.fillStyle = lg(ctx, 0, -250, 0, 760, [[0, 'rgba(255,255,255,0.55)'], [0.6, 'rgba(250,248,244,0.35)'], [1, 'rgba(250,248,244,0)']]); smoothPath(ctx, pts, true, 0.6); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 3; for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(k * 22 + fx(-10), -230); ctx.quadraticCurveTo(k * 50 + sw, 300, k * 82 + sw * 1.4, 740); ctx.stroke(); }
    ctx.restore();
}
function azVeilFront(ctx, P, e, Lt, t, fx) {
    // a comb of small white flowers and pearls over the crown, a sheer edge of tulle over the hair
    ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-150 + fx(-12), -170); ctx.bezierCurveTo(-120 + fx(-14), -300, 120 + fx(-14), -300, 150 + fx(-12), -170); ctx.bezierCurveTo(100 + fx(-14), -250, -100 + fx(-14), -250, -150 + fx(-12), -170); ctx.fill(); ctx.restore();
    const rr = rngFrom(17);
    for (let k = 0; k < 9; k++) { const u = k / 8, x = lerp(-110, 110, u) + fx(-14), y = -262 - Math.sin(u * Math.PI) * 26 + rr() * 6;
        if (k % 2 === 0) { for (let q = 0; q < 5; q++) { const a = q / 5 * TAU; ctx.fillStyle = '#fbf8f0'; ellipse(ctx, x + Math.cos(a) * 9, y + Math.sin(a) * 9, 8, 6, a); ctx.fill(); ctx.strokeStyle = 'rgba(160,140,120,0.5)'; ctx.lineWidth = 1; ctx.stroke(); } ctx.fillStyle = '#e8c870'; ellipse(ctx, x, y, 5, 5); ctx.fill(); }
        else { ctx.fillStyle = rg(ctx, x - 2, y - 2, 1, 8, [[0, '#ffffff'], [1, '#d8d0c4']]); ellipse(ctx, x, y, 6, 6); ctx.fill(); } }
}
