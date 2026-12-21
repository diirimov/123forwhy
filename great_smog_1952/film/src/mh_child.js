// ============================================================================
// THE MAD HATTERS V2 · the daughter, redesigned as a 6-8-year-old child
// The adult face rig (ttFace) made her read as a small woman: a long lower face, a defined adult mouth, high
// cheekbones, a long neck. This module draws her with a child's anatomy instead, in the same inked, cel-shaded,
// rim-lit house style:
//   · a large round cranium and a short, round lower face: the eyes sit on the head's vertical middle, the
//     chin is close under a small mouth; full round cheeks; a soft jaw with no angle
//   · large eyes (big irises, two catchlights), soft high brows, a tiny button nose, a small mouth (closed smile
//     or a small open "D" laugh, a hint of upper teeth, never an adult lip line)
//   · a straight fringe and two plaits tied with small red bows (they swing: hairLag), the red-ribbon felt hat
//   · a short neck, narrow shoulders, puff sleeves, a white round collar, a cream pinafore over the green dress
//   · a full figure of about 4.6 heads with short limbs, solved by IK with constant limb lengths; the body turns
//     by yaw (front, 3/4) with its width kept (never squashed towards a line)
// Expression channels (e): yaw, pitch, roll, lookX, lookY, blink, squint (happy eyes), smile, open (mouth),
// browUp, cheek, breath, hairLag, hat (0..1 lowered onto the head), hatTilt, tear.
// ============================================================================
'use strict';
const MH_KID = { skin: MH_SKIN.girl, hair: '#7a4220', iris: '#6b3d1c', dress: '#4e6a4a', pinafore: '#ece2cc', collar: '#f6f1e6', stock: '#4a3a34', boot: '#22160e', red: '#c8202c' };
const MH_KID_E0 = { yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, blink: 0, squint: 0, smile: 0.4, open: 0, browUp: 0.2, cheek: 0.4, breath: 0, hairLag: 0, hat: 1, hatTilt: 0, tear: 0, sad: 0 };
// her autonomous life: blinks and small saccades (pure functions of t), unless a shot sets them
function mhKidLife(e, t) {
    const per = 3.1, ph = (t + 0.7) % per, bl = ph < 0.13 ? Math.sin(ph / 0.13 * Math.PI) : 0;
    if (e.blinkSet === undefined) e.blink = Math.max(e.blink, bl);
    const q = Math.floor((t + 0.3) / 0.83), sw = clamp(((t + 0.3) % 0.83) / 0.05);
    e.lookX += lerp((hash(q - 1 + 50) - 0.5) * 0.12, (hash(q + 50) - 0.5) * 0.12, sw); e.lookY += lerp((hash(q - 1 + 80) - 0.5) * 0.08, (hash(q + 80) - 0.5) * 0.08, sw);
    e.breath += 0.5 + 0.5 * Math.sin(t * 2.6);
    return e;
}
// ---------------------------------------------------------------- the head (eye line at y = 0; crown -255, chin +192)
function mhKidHead(ctx, x, y, s, ex, Lt, t, o = {}) {
    const e = mhKidLife(Object.assign({}, MH_KID_E0, ex), t), S = MH_KID.skin, hc = MH_KID.hair, lx = Lt.x ?? 0.5;
    const yaw = clamp(e.yaw, -0.6, 0.6), f = yaw >= 0 ? 1 : -1, ay = Math.abs(yaw), fx = k => yaw * k;
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.roll); ctx.scale(s, s); ctx.translate(0, e.pitch * 10);
    // the head outline: the far side (the side she turns towards) flattens a little, the near cheek rounds out
    const base = [[0, -255], [112, -234], [160, -152], [172, -52], [170, 22], [162, 76], [138, 130], [96, 170], [44, 190], [0, 194]];
    const pts = []; for (const [px, py] of base) pts.push([px, py]); for (let i = base.length - 2; i >= 1; i--) pts.push([-base[i][0], base[i][1]]);
    const H = pts.map(([px, py]) => { const far_ = px * f > 0; return [px * (far_ ? 1 - 0.16 * ay : 1 + 0.03 * ay) + fx(26) * (1 - Math.abs(py) / 300), py]; });
    const head = () => smoothPath(ctx, H, true, 0.95);
    // back hair: a soft mass behind the head (the plaits start behind the ears)
    if (o.back !== false) mhKidHairBack(ctx, e, Lt, t, fx, f, ay);
    // ears (the far one hides as she turns)
    for (const sd of [-1, 1]) { if (sd === f && ay > 0.3) continue; const ex_ = sd * (166 - (sd === f ? 18 * ay : -6 * ay)) + fx(-14), w_ = sd === f ? 1 - 0.5 * ay : 1;
        ctx.fillStyle = lg(ctx, ex_ - 20, 0, ex_ + 20, 0, [[0, shade(S.base, 0.28)], [0.5, shade(S.base, 0.08)], [1, shade(S.base, 0.3)]]); ellipse(ctx, ex_, 16, 24 * w_, 40); ctx.fill();
        ctx.strokeStyle = shade(S.base, 0.42); ctx.lineWidth = 2.6; ellipse(ctx, ex_ + sd * 3, 16, 12 * w_, 26); ctx.stroke(); }
    // skin: a soft radial key, the far side in a gentle shade (never a hard split)
    head(); ctx.fillStyle = rg(ctx, lx * 80 + fx(30), -40, 30, 330, [[0, S.light], [0.5, S.base], [1, shade(S.base, 0.22)]]); ctx.fill();
    ctx.save(); head(); ctx.clip();
    { const sg = lx >= 0 ? 1 : -1; ctx.fillStyle = lg(ctx, sg * 170, 0, -sg * 180, 0, [[0, 'rgba(0,0,0,0)'], [0.55, 'rgba(0,0,0,0)'], [1, col(Lt.amb || '#3a2a24', 0.42)]]); ctx.fillRect(-300, -300, 600, 600); }
    // the shadow the fringe casts on the forehead; a soft occlusion under the jaw
    ctx.fillStyle = lg(ctx, 0, -110, 0, -40, [[0, col(S.dark, 0.32)], [1, col(S.dark, 0)]]); ctx.fillRect(-300, -120, 600, 90);
    ctx.fillStyle = rg(ctx, fx(20), 200, 10, 120, [[0, col(S.dark, 0.25)], [1, col(S.dark, 0)]]); ctx.fillRect(-300, 80, 600, 200);
    // round cheeks: warm blush and a highlight on the near cheek apple
    for (const sd of [-1, 1]) { const cx = sd * (96 + 6 * e.cheek) + fx(sd === f ? 22 : 34), cy = 62 - 10 * e.smile, k = sd === f ? 1 - 0.4 * ay : 1;
        ctx.fillStyle = rg(ctx, cx, cy, 2, 62 * k, [[0, col('#e0605a', (0.26 + 0.16 * e.cheek) * k)], [1, col('#e0605a', 0)]]); ctx.fillRect(-300, -300, 600, 600);
        ctx.fillStyle = rg(ctx, cx - 6 + lx * 8, cy - 12, 2, 28 * k, [[0, col('#fff2e6', 0.35 * k * (sd * lx > 0 ? 1 : 0.5))], [1, col('#fff2e6', 0)]]); ctx.fillRect(-300, -300, 600, 600); }
    // a few faint freckles over the nose
    { const r = rngFrom(233); ctx.fillStyle = col(S.dark, 0.2); for (let k = 0; k < 16; k++) { const sd = k % 2 ? 1 : -1; ellipse(ctx, sd * (24 + r() * 50) + fx(52), 40 + r() * 26, 2, 1.8); ctx.fill(); } }
    // chin + forehead highlights
    ctx.fillStyle = rg(ctx, fx(44) + lx * 10, 160, 2, 34, [[0, col(S.light, 0.35)], [1, col(S.light, 0)]]); ctx.fillRect(-300, -300, 600, 600);
    ctx.restore();
    // rim light on the side away from the key, and the ink line
    { const rs_ = lx >= 0 ? -1 : 1; ctx.save(); head(); ctx.clip(); ctx.beginPath(); ctx.rect(rs_ > 0 ? 40 : -400, -400, 360, 800); ctx.clip(); ctx.globalCompositeOperation = 'screen';
      for (const [lw, a_] of [[40, 0.1], [18, 0.16], [7, 0.26]]) { ctx.lineWidth = lw; ctx.strokeStyle = col(Lt.rim || '#ffe0b0', a_ * (Lt.rimK ?? 0.7)); head(); ctx.stroke(); } ctx.restore(); }
    ctx.strokeStyle = col(shade(S.dark, 0.4), 0.55); ctx.lineWidth = 2.4; head(); ctx.stroke();
    // features
    for (const sd of [-1, 1]) mhKidBrow(ctx, e, sd, fx, f, ay);
    for (const sd of [-1, 1]) mhKidEye(ctx, e, sd, fx, f, ay, Lt);
    mhKidNose(ctx, e, fx, Lt); mhKidMouth(ctx, e, fx, f, ay, t);
    if (e.tear > 0.02) for (const sd of [-1, 1]) { ctx.fillStyle = `rgba(255,252,246,${0.8 * e.tear})`; ellipse(ctx, sd * 66 + fx(46) + sd * 18, 34, 5, 7); ctx.fill(); }
    mhKidHairFront(ctx, e, Lt, t, fx, f, ay);
    if (o.plaits !== false) mhKidPlaits(ctx, e, Lt, t, fx, f, ay, o.plaitLen || 1);
    if (e.hat > 0.005 && o.hat !== false) { ctx.save(); ctx.translate(fx(10) - 8, -196 - (1 - clamp(e.hat)) * 260); ctx.rotate(-0.07 + e.hatTilt);
        ctx.fillStyle = 'rgba(0,0,0,0.22)'; ellipse(ctx, 0, 36, 150, 24); ctx.fill(); mhGirlHat(ctx, 0.9, Lt, t, { lag: e.hairLag, tails: false }); ctx.restore(); }
    ctx.restore();
}
function mhKidBrow(ctx, e, sd, fx, f, ay) {
    const far_ = sd === f, k = far_ ? 1 - 0.35 * ay : 1, cx = sd * 66 + fx(far_ ? 34 : 46), cy = -78 - 14 * e.browUp + 6 * e.sad * 0;
    ctx.strokeStyle = col(shade(MH_KID.hair, 0.2), 0.85); ctx.lineCap = 'round'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(cx - sd * 34 * k, cy + 8 - 10 * e.sad); ctx.quadraticCurveTo(cx, cy - 10, cx + sd * 36 * k, cy + 6 + 4 * e.sad); ctx.stroke();
}
function mhKidEye(ctx, e, sd, fx, f, ay, Lt) {
    const far_ = sd === f, k = far_ ? 1 - 0.42 * ay : 1 + 0.04 * ay, cx = sd * 68 + fx(far_ ? 34 : 48), cy = 2 - 4 * e.cheek;
    const ew = 44 * k, sq = clamp(e.squint + 0.25 * e.smile * e.cheek), op = (1 - clamp(e.blink)) * (1 - 0.75 * sq), up = 34 * op + 2, lo = 26 * op;
    if (op < 0.12) {   // closed: a happy upward arc (squint) or a soft lid line (blink)
        ctx.strokeStyle = '#1a0c08'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
        if (sq > 0.5) { ctx.moveTo(cx - ew, cy + 6); ctx.quadraticCurveTo(cx, cy - 22, cx + ew, cy + 6); } else { ctx.moveTo(cx - ew, cy); ctx.quadraticCurveTo(cx, cy + 14, cx + ew, cy); }
        ctx.stroke(); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(cx + sd * ew, cy + (sq > 0.5 ? 6 : 0)); ctx.lineTo(cx + sd * (ew + 8), cy - 6); ctx.stroke(); return;
    }
    const shape = () => { ctx.beginPath(); ctx.moveTo(cx - ew, cy + 2); ctx.bezierCurveTo(cx - ew * 0.6, cy - up * 1.25, cx + ew * 0.6, cy - up * 1.25, cx + ew, cy + 2);
        ctx.bezierCurveTo(cx + ew * 0.6, cy + lo * 1.2, cx - ew * 0.6, cy + lo * 1.2, cx - ew, cy + 2); ctx.closePath(); };
    shape(); ctx.fillStyle = '#fbf6f0'; ctx.fill();
    ctx.save(); shape(); ctx.clip();
    const ir = 27 * Math.min(1, 0.85 + 0.15 * k), ix = cx + e.lookX * 16 + fx(4), iy = cy + e.lookY * 10 - 2;
    ctx.fillStyle = rg(ctx, ix, iy + 6, 2, ir, [[0, tint(MH_KID.iris, 0.25)], [0.65, MH_KID.iris], [1, shade(MH_KID.iris, 0.5)]]); ellipse(ctx, ix, iy, ir * k, ir); ctx.fill();
    ctx.fillStyle = '#120806'; ellipse(ctx, ix, iy, 12 * k, 12); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, cy - up, 0, cy, [[0, 'rgba(60,30,20,0.35)'], [1, 'rgba(60,30,20,0)']]); ctx.fillRect(cx - ew, cy - up * 1.3, ew * 2, up * 1.3);   // the upper lid's shadow on the eye
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ellipse(ctx, ix - 8 - (Lt.x ?? 0.5) * 3, iy - 10, 7, 6.5); ctx.fill(); ellipse(ctx, ix + 9, iy + 8, 3.2, 3); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#1a0c08'; ctx.lineWidth = 5.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - ew, cy + 2); ctx.bezierCurveTo(cx - ew * 0.6, cy - up * 1.25, cx + ew * 0.6, cy - up * 1.25, cx + ew, cy + 2); ctx.stroke();
    ctx.lineWidth = 2.4; for (let q = 0; q < 3; q++) { const u = 0.62 + q * 0.16, px = cx + sd * ew * u, py = cy + 2 - up * 1.0 * Math.sin(Math.acos(u)) * 0.9; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + sd * 7, py - 8); ctx.stroke(); }
    ctx.strokeStyle = col('#8a5442', 0.45); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - ew * 0.8, cy + lo * 0.8); ctx.quadraticCurveTo(cx, cy + lo * 1.25, cx + ew * 0.8, cy + lo * 0.8); ctx.stroke();
    ctx.strokeStyle = col('#8a5442', 0.25); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - ew * 0.7, cy - up * 1.1 - 10); ctx.quadraticCurveTo(cx, cy - up * 1.5 - 12, cx + ew * 0.7, cy - up * 1.1 - 10); ctx.stroke();   // lid crease
}
function mhKidNose(ctx, e, fx, Lt) {
    const nx = fx(62), lx = Lt.x ?? 0.5, S = MH_KID.skin;
    ctx.fillStyle = rg(ctx, nx - lx * 4, 70, 2, 22, [[0, col(S.dark, 0.32)], [1, col(S.dark, 0)]]); ellipse(ctx, nx, 72, 22, 14); ctx.fill();
    ctx.fillStyle = col(S.dark, 0.45); ellipse(ctx, nx - 9, 74, 4.5, 3); ctx.fill(); ellipse(ctx, nx + 9, 74, 4.5, 3); ctx.fill();
    ctx.fillStyle = col(S.light, 0.7); ellipse(ctx, nx + lx * 4, 60, 6, 5); ctx.fill();
}
function mhKidMouth(ctx, e, fx, f, ay, t) {
    const mx = fx(54), my = 116, sm = clamp(e.smile), op = clamp(e.open), w = 32 + 12 * sm - 4 * e.sad, cu = 12 * sm - 8 * e.sad;
    if (op < 0.06) {   // a closed smile: a soft line with dimpled corners and a little lower lip
        ctx.strokeStyle = '#5a2420'; ctx.lineWidth = 4.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(mx - w, my - cu); ctx.quadraticCurveTo(mx, my + 8 + cu * 0.4, mx + w, my - cu); ctx.stroke();
        ctx.fillStyle = col('#e48a80', 0.55); ellipse(ctx, mx, my + 14 + cu * 0.2, w * 0.45, 6); ctx.fill();
        return;
    }
    const h = 10 + 30 * op;
    ctx.beginPath(); ctx.moveTo(mx - w, my - cu); ctx.quadraticCurveTo(mx, my - cu * 0.2 + 2, mx + w, my - cu); ctx.quadraticCurveTo(mx + w * 0.6, my + h, mx, my + h + 2); ctx.quadraticCurveTo(mx - w * 0.6, my + h, mx - w, my - cu); ctx.closePath();
    ctx.fillStyle = '#6a1e1e'; ctx.fill(); ctx.save(); ctx.clip();
    ctx.fillStyle = '#f6f0e8'; ellipse(ctx, mx, my - cu * 0.5 - 1, w * 0.62, 5); ctx.fill();   // a hint of upper teeth
    ctx.fillStyle = '#d86a6a'; ellipse(ctx, mx, my + h, w * 0.7, h * 0.5); ctx.fill(); ctx.restore();
    ctx.strokeStyle = '#4a1816'; ctx.lineWidth = 3.2; ctx.stroke();
}
// ---------------------------------------------------------------- hair: the cap and the straight fringe; the plaits
function mhKidHairBack(ctx, e, Lt, t, fx, f, ay) {
    const hc = MH_KID.hair; ctx.fillStyle = shade(hc, 0.35);
    smoothPath(ctx, [[0, -268], [130, -246], [184, -150], [190, -30], [168, 40], [-168, 40], [-190, -30], [-184, -150], [-130, -246]], true, 0.9); ctx.fill();
}
function mhKidHairFront(ctx, e, Lt, t, fx, f, ay) {
    const hc = MH_KID.hair, lx = Lt.x ?? 0.5, sw = (e.hairLag || 0) * 10;
    // the cap of hair over the crown, down the temples in front of the ears
    const cap = [[0 + fx(10), -272], [128 + fx(4), -250], [184, -156], [190, -50], [176, 10], [158, -40], [150, -110], [fx(30), -112], [-150, -110], [-158, -40], [-176, 10], [-190, -50], [-184, -156], [-128 + fx(4), -250]];
    const capP = () => smoothPath(ctx, cap.map(([x, y]) => [x * (x * f > 0 ? 1 - 0.1 * ay : 1) + fx(18) * (1 - Math.abs(y) / 400), y]), true, 0.85);
    capP(); ctx.fillStyle = lg(ctx, -190, -260, 190, 0, [[0, lx < 0 ? tint(hc, 0.12) : shade(hc, 0.3)], [0.5, hc], [1, lx > 0 ? tint(hc, 0.12) : shade(hc, 0.3)]]); ctx.fill();
    // the fringe: straight-cut with soft scalloped tips, just above the brows
    const fr = []; const n = 9; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(-150, 150, u) + fx(30), yb = -92 + Math.sin(u * Math.PI) * 6 + sw * Math.sin(u * 5 + t * 6) * 0.4; fr.push([x, yb + (i % 2 ? 8 : 0)]); }
    ctx.beginPath(); ctx.moveTo(-156 + fx(20), -150); fr.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(156 + fx(20), -150); ctx.quadraticCurveTo(fx(24), -235, -156 + fx(20), -150); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, -230, 0, -88, [[0, hc], [1, shade(hc, 0.18)]]); ctx.fill();
    ctx.save(); capP(); ctx.clip(); const r = rngFrom(71); ctx.lineCap = 'round';
    for (let k = 0; k < 70; k++) { const x0 = (r() - 0.5) * 330 + fx(20), y0 = -262 + r() * 20; ctx.strokeStyle = r() < 0.4 ? col(tint(hc, 0.32), 0.35) : col(shade(hc, 0.45), 0.35); ctx.lineWidth = 1.2 + r() * 1.6;
        ctx.beginPath(); ctx.moveTo(x0 * 0.3, y0); ctx.quadraticCurveTo(x0 * 0.9, -180, x0 * 1.02, -96 - r() * 30); ctx.stroke(); }
    ctx.restore();
    // a sheen band across the crown
    ctx.save(); capP(); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = col('#ffd8a8', 0.22); ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(fx(16) + lx * 30, -150, 140, 60, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = col(shade(hc, 0.6), 0.6); ctx.lineWidth = 2.2; capP(); ctx.stroke();
}
function mhKidPlaits(ctx, e, Lt, t, fx, f, ay, L = 1) {
    const hc = MH_KID.hair, sw = (e.hairLag || 0) * 40 + Math.sin(t * 2.2) * 3;
    for (const sd of [-1, 1]) {
        if (sd === f && ay > 0.45) continue;
        const x0 = sd * (162 - (sd === f ? 20 * ay : 0)) + fx(-6), y0 = 30, nSeg = 7, segL = 46 * L;
        let px = x0, py = y0; const lobes = [];
        for (let i = 0; i < nSeg; i++) { const u = (i + 1) / nSeg; const nx = x0 + sd * 10 * u + sw * u * u, ny = y0 + segL * (i + 1); lobes.push([(px + nx) / 2, (py + ny) / 2, i]); px = nx; py = ny; }
        for (const [lx_, ly_, i] of lobes) { const w = 30 - i * 2; ctx.fillStyle = lg(ctx, lx_ - w, 0, lx_ + w, 0, [[0, shade(hc, 0.42)], [0.5, tint(hc, 0.08)], [1, shade(hc, 0.4)]]);
            ellipse(ctx, lx_ + (i % 2 ? 4 : -4), ly_, w, segL * 0.62, (i % 2 ? 0.3 : -0.3)); ctx.fill(); ctx.strokeStyle = col(shade(hc, 0.6), 0.55); ctx.lineWidth = 2; ctx.stroke(); }
        // the tuft and the little red bow
        ctx.fillStyle = shade(hc, 0.15); ctx.beginPath(); ctx.moveTo(px - 14, py - 6); ctx.quadraticCurveTo(px - 18 + sw * 0.1, py + 40, px + 2, py + 52); ctx.quadraticCurveTo(px + 20, py + 38, px + 14, py - 6); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.translate(px, py - 6); ctx.fillStyle = MH_KID.red; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s2 * 24, -16, s2 * 26, 4); ctx.quadraticCurveTo(s2 * 16, 10, 0, 0); ctx.fill(); }
        ellipse(ctx, 0, 0, 7, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,200,190,0.5)'; ellipse(ctx, -12, -4, 6, 3); ctx.fill(); ctx.restore();
    }
}
// ---------------------------------------------------------------- the bust (close-ups): short neck, narrow shoulders, puff sleeves, collar, pinafore
function mhKidBust(ctx, x, y, s, ex, Lt, t, o = {}) {
    const e = Object.assign({}, MH_KID_E0, ex), S = MH_KID.skin, D = MH_KID.dress, lx = Lt.x ?? 0.5, br = (0.5 + 0.5 * Math.sin(t * 2.6)) * 6 + (e.breath || 0) * 4;
    const yaw = clamp(e.yaw, -0.6, 0.6), sx = yaw * 30;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // neck (short)
    ctx.fillStyle = lg(ctx, -52, 0, 52, 0, [[0, shade(S.base, 0.3)], [0.5 + lx * 0.2, S.base], [1, shade(S.base, 0.35)]]); ctx.fillRect(-50 + sx * 0.5, 150, 100, 120);
    ctx.fillStyle = rg(ctx, sx * 0.5, 190, 4, 70, [[0, col(S.dark, 0.4)], [1, col(S.dark, 0)]]); ctx.fillRect(-60, 150, 120, 70);
    // dress: narrow sloping shoulders with puff sleeves
    const top = 226 - br, shW = 232 * (1 - 0.12 * Math.abs(yaw));
    const body = () => { ctx.beginPath(); ctx.moveTo(-54 + sx, top - 6); ctx.quadraticCurveTo(-shW * 0.7 + sx, top, -shW + sx, top + 70); ctx.lineTo(-shW - 30 + sx, 2400); ctx.lineTo(shW + 30 + sx, 2400); ctx.lineTo(shW + sx, top + 70); ctx.quadraticCurveTo(shW * 0.7 + sx, top, 54 + sx, top - 6); ctx.closePath(); };
    body(); ctx.fillStyle = lg(ctx, -shW, 0, shW, 0, [[0, shade(D, 0.45)], [0.5 + lx * 0.25, tint(D, 0.06)], [1, shade(D, 0.5)]]); ctx.fill(); ctx.strokeStyle = col(shade(D, 0.7), 0.6); ctx.lineWidth = 2.5; ctx.stroke();
    for (const sd of [-1, 1]) { const px = sd * (shW - 34) + sx, py = top + 52; ctx.fillStyle = rg(ctx, px - sd * 10 + lx * 12, py - 18, 4, 80, [[0, tint(D, 0.12)], [0.7, D], [1, shade(D, 0.4)]]); ellipse(ctx, px, py, 58, 52); ctx.fill(); ctx.strokeStyle = col(shade(D, 0.7), 0.6); ctx.stroke();
        ctx.strokeStyle = col(shade(D, 0.6), 0.4); ctx.lineWidth = 2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(px + k * 14, py - 56); ctx.quadraticCurveTo(px + k * 18, py, px + k * 12, py + 56); ctx.stroke(); } }
    // pinafore straps and bib (cream), with a small frill
    const P_ = MH_KID.pinafore;
    for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, sd * 120 + sx, top, sd * 160 + sx, top, [[0, P_], [1, shade(P_, 0.2)]]); ctx.beginPath(); ctx.moveTo(sd * 90 + sx, top + 4); ctx.lineTo(sd * 150 + sx, top + 20); ctx.lineTo(sd * 132 + sx, 2400); ctx.lineTo(sd * 84 + sx, 2400); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col('#ffffff', 0.5); ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(sd * 152 + sx, top + 40 + k * 26, 7, -Math.PI / 2, Math.PI / 2, sd < 0); ctx.stroke(); } }
    ctx.fillStyle = lg(ctx, -90, 0, 90, 0, [[0, shade(P_, 0.15)], [0.5, P_], [1, shade(P_, 0.2)]]); ctx.beginPath(); ctx.moveTo(-84 + sx, 2400); ctx.lineTo(-84 + sx, top + 190); ctx.quadraticCurveTo(sx, top + 160, 84 + sx, top + 190); ctx.lineTo(84 + sx, 2400); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col('#8a7a60', 0.4); ctx.lineWidth = 2; ctx.stroke();
    // the round white collar (two lobes) and a tiny red bow at the throat
    const C = MH_KID.collar;
    for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, 0, top - 10, 0, top + 70, [[0, C], [1, shade(C, 0.12)]]); ctx.beginPath(); ctx.moveTo(sx, top - 4); ctx.quadraticCurveTo(sd * 60 + sx, top - 12, sd * 118 + sx, top + 10); ctx.quadraticCurveTo(sd * 126 + sx, top + 62, sd * 62 + sx, top + 70); ctx.quadraticCurveTo(sd * 18 + sx, top + 64, sx, top + 30); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col('#8a7a60', 0.5); ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = MH_KID.red; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx, top + 28); ctx.quadraticCurveTo(sd * 22 + sx, top + 14, sd * 24 + sx, top + 36); ctx.quadraticCurveTo(sd * 12 + sx, top + 40, sx, top + 28); ctx.fill(); } ellipse(ctx, sx, top + 28, 6, 6); ctx.fill();
    // a soft rim on the shoulders
    { const rs = lx >= 0 ? -1 : 1; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = col(Lt.rim || '#ffe0b0', 0.25 * (Lt.rimK ?? 0.7)); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(rs * 60 + sx, top); ctx.quadraticCurveTo(rs * shW * 0.7 + sx, top + 4, rs * (shW + 40) + sx, top + 80); ctx.stroke(); ctx.restore(); }
    ctx.restore();
    if (o.head !== false) mhKidHead(ctx, x + yaw * 10 * s, y, s, e, Lt, t, o);
}
// ---------------------------------------------------------------- limbs with constant lengths
function mhLimb(ctx, a, b, l1, l2, bend, r0, r1, r2, colr, Lt) {   // returns the joint; draws a tapered two-segment limb
    // bend: +1/-1 picks the IK solution; 'low' picks the one whose joint hangs lower (elbows down), 'fwd' the knee towards +x
    let j; if (bend === 'low') { const j1 = ttIk2(a[0], a[1], b[0], b[1], l1, l2, 1), j2 = ttIk2(a[0], a[1], b[0], b[1], l1, l2, -1); j = j1[1] >= j2[1] ? j1 : j2; } else j = ttIk2(a[0], a[1], b[0], b[1], l1, l2, bend);
    const lx = Lt.x ?? 0.5;
    const seg = (p, q, ra, rb) => { const ang = Math.atan2(q[1] - p[1], q[0] - p[0]); ctx.fillStyle = lg(ctx, p[0] - Math.sin(ang) * ra, p[1] + Math.cos(ang) * ra, p[0] + Math.sin(ang) * ra, p[1] - Math.cos(ang) * ra, [[0, shade(colr, 0.4)], [0.5 + lx * 0.2, colr], [1, shade(colr, 0.45)]]);
        b5Cap(ctx, p[0], p[1], ra, q[0], q[1], rb); ctx.fill(); ctx.strokeStyle = col(shade(colr, 0.7), 0.55); ctx.lineWidth = 2; ctx.stroke(); };
    seg(a, [j[0], j[1]], r0, r1); seg([j[0], j[1]], [j[2], j[3]], r1, r2);
    return j;
}
// ---------------------------------------------------------------- the full figure (feet at y = 0, crown at -1000 for s = 1)
// pose: yaw (-0.6..0.6 the body; the head turns by ex.yaw), hop (lift), lean, handN/handF ([x, y] from the shoulder),
//       footN/footF ([x, lift]), skirtV (flare -1..1), ex (the face)
function mhKidFigure(ctx, x, y, s, pose, Lt, t) {
    const p = Object.assign({ yaw: 0, hop: 0, lean: 0, handN: null, handF: null, footN: [46, 0], footF: [-46, 0], skirtV: 0, ex: {}, sq: 0 }, pose);
    const yaw = clamp(p.yaw, -0.6, 0.6), f = yaw >= 0 ? 1 : -1, ay = Math.abs(yaw), D = MH_KID.dress, S = MH_KID.skin, lx = Lt.x ?? 0.5;
    const breath = Math.sin(t * 2.6) * 3, sq = p.sq * 55;   // sq: a crouch before / after a hop (knees bend)
    ctx.save(); ctx.translate(x, y - p.hop); ctx.scale(s, s);
    // V3: weight transfer (hipX moves the pelvis over the planted feet), shoulders (shrug: both up; shTilt: one up,
    // one down) and the upper body leaning out over the hips (lean). Feet stay where they are.
    const hipX = p.hipX || 0, shrug = (p.shrug || 0) * 16, shT = (p.shTilt || 0) * 14;
    const hipY = -500 + sq, waistY = -575 + sq, shY = -752 + sq + breath * 0.3 - shrug, cx = yaw * 18 + p.lean * 120 + hipX;
    const shW = 92 * (1 - 0.22 * ay), hipW = 50 * (1 - 0.15 * ay);
    const sh = { N: [cx - f * shW, shY + shT], F: [cx + f * shW, shY - shT] };   // N: the near side (away from the way she faces)
    const legL1 = 236, legL2 = 222, arm1 = 150, arm2 = 132;
    const footPos = k => { const fp = k === 'N' ? p.footN : p.footF; return [fp[0], -(fp[1] || 0) + p.hop / s * 0]; };
    const drawLeg = k => { const hx = cx * 0.6 + (k === 'N' ? -f : f) * hipW, fp = footPos(k), ank = [fp[0], fp[1] - 40];
        mhLimb(ctx, [hx, hipY], ank, legL1, legL2, k === 'N' ? 1 : 1, 30, 24, 18, MH_KID.stock, Lt);
        // the boot (points the way she faces; front-ish = a rounded toe)
        const tx = ank[0] + f * (18 + 34 * ay), ty = fp[1] - 4; ctx.fillStyle = lg(ctx, 0, ank[1] - 10, 0, ty + 6, [[0, tint(MH_KID.boot, 0.15)], [1, MH_KID.boot]]);
        ctx.beginPath(); ctx.moveTo(ank[0] - 20, ank[1] - 14); ctx.lineTo(ank[0] + 20, ank[1] - 14); ctx.quadraticCurveTo(tx + f * 34, ty - 22, tx + f * 30, ty); ctx.lineTo(ank[0] - f * 26, ty); ctx.closePath(); ctx.fill();
        ctx.fillStyle = col('#fff0d8', 0.25); ellipse(ctx, tx + f * 12, ty - 16, 12, 5); ctx.fill(); };
    const drawArm = k => { const hnd = (k === 'N' ? p.handN : p.handF) || [(k === 'N' ? -f : f) * 30, 270], a = sh[k], b = [a[0] + hnd[0], a[1] + hnd[1]];
        const j = mhLimb(ctx, a, b, arm1, arm2, 'low', 30, 22, 18, D, Lt);
        ctx.fillStyle = MH_KID.collar; const ang = Math.atan2(j[3] - j[1], j[2] - j[0]); ellipse(ctx, j[2], j[3], 18, 12, ang + Math.PI / 2); ctx.fill();   // the cuff
        b5Hand(ctx, { x: j[2], y: j[3], ang, s: 0.3, flip: (k === 'N' ? -f : f) < 0, skin: S, curl: [0.35, 0.4, 0.45, 0.5], tcurl: 0.25, tang: 0.4, spread: 0.1 });
        // the puff sleeve at the shoulder
        ctx.fillStyle = rg(ctx, a[0] + lx * 10, a[1] - 8, 4, 50, [[0, tint(D, 0.12)], [0.7, D], [1, shade(D, 0.4)]]); ellipse(ctx, a[0], a[1] + 14, 42, 38); ctx.fill(); ctx.strokeStyle = col(shade(D, 0.7), 0.5); ctx.lineWidth = 2; ctx.stroke(); };
    // far leg, far arm behind the body
    drawLeg('F'); if (ay > 0.12) drawArm('F');
    drawLeg('N');
    // the petticoat and skirt: a bell from the waist to below the knee, flaring and swinging
    const fl = p.skirtV, hemY = -260 + sq * 0.6 - Math.abs(fl) * 40, hw = 150 + Math.abs(fl) * 70, swg = fl * 30;
    const hemPts = []; for (let i = 0; i <= 12; i++) { const u = i / 12, xx = cx + lerp(-hw, hw, u) + swg * Math.sin(u * Math.PI), yy = hemY + Math.sin(u * TAU * 3 + t * 6 * Math.abs(fl)) * 8 * (0.3 + Math.abs(fl)); hemPts.push([xx, yy]); }
    ctx.fillStyle = '#f2ece0'; ctx.beginPath(); ctx.moveTo(cx - 70, waistY); hemPts.forEach(([a, b]) => ctx.lineTo(a, b + 16)); ctx.lineTo(cx + 70, waistY); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - 72, waistY); hemPts.forEach(([a, b]) => ctx.lineTo(a, b)); ctx.lineTo(cx + 72, waistY); ctx.closePath();
    ctx.fillStyle = lg(ctx, cx - hw, 0, cx + hw, 0, [[0, shade(D, 0.45)], [0.5 + lx * 0.25, tint(D, 0.06)], [1, shade(D, 0.5)]]); ctx.fill(); ctx.strokeStyle = col(shade(D, 0.7), 0.6); ctx.lineWidth = 2.5; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = col(shade(D, 0.6), 0.45); ctx.lineWidth = 3; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 18, waistY + 20); ctx.quadraticCurveTo(cx + k * 40 + swg * 0.4, hemY - 100, cx + k * (hw / 3.2) + swg, hemY); ctx.stroke(); } ctx.restore();
    // the pinafore over the skirt (front panel turns with her)
    const pf = cx - yaw * 34; ctx.fillStyle = lg(ctx, pf - 60, 0, pf + 60, 0, [[0, shade(MH_KID.pinafore, 0.2)], [0.5, MH_KID.pinafore], [1, shade(MH_KID.pinafore, 0.25)]]);
    ctx.beginPath(); ctx.moveTo(pf - 58 * (1 - 0.3 * ay), waistY + 4); ctx.lineTo(pf + 58 * (1 - 0.3 * ay), waistY + 4); ctx.lineTo(pf + (90 + 30 * Math.abs(fl)) * (1 - 0.3 * ay) + swg * 0.8, hemY - 26); ctx.lineTo(pf - (90 + 30 * Math.abs(fl)) * (1 - 0.3 * ay) + swg * 0.8, hemY - 26); ctx.closePath(); ctx.fill();
    // bodice
    ctx.beginPath(); ctx.moveTo(sh.N[0], shY + 10); ctx.quadraticCurveTo(cx - f * shW * 1.05, waistY - 80, cx - f * 70, waistY + 6); ctx.lineTo(cx + f * 70, waistY + 6); ctx.quadraticCurveTo(cx + f * shW * 1.05, waistY - 80, sh.F[0], shY + 10); ctx.quadraticCurveTo(cx, shY - 22, sh.N[0], shY + 10); ctx.closePath();
    ctx.fillStyle = lg(ctx, cx - shW, 0, cx + shW, 0, [[0, shade(D, 0.4)], [0.5 + lx * 0.25, tint(D, 0.08)], [1, shade(D, 0.45)]]); ctx.fill(); ctx.strokeStyle = col(shade(D, 0.7), 0.6); ctx.stroke();
    ctx.fillStyle = MH_KID.pinafore; ctx.beginPath(); ctx.moveTo(pf - 46, shY + 60); ctx.lineTo(pf + 46, shY + 60); ctx.lineTo(pf + 52, waistY + 6); ctx.lineTo(pf - 52, waistY + 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = MH_KID.collar; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(pf, shY - 6); ctx.quadraticCurveTo(pf + sd * 40, shY - 10, pf + sd * 62, shY + 6); ctx.quadraticCurveTo(pf + sd * 60, shY + 36, pf + sd * 26, shY + 36); ctx.closePath(); ctx.fill(); }
    // near arm (or both when she faces front) in front of the body
    if (ay <= 0.12) drawArm('F'); drawArm('N');
    // the head on a short neck
    ctx.fillStyle = S.base; ctx.fillRect(cx - 18 - yaw * 6, shY - 40, 36, 40);
    mhKidHead(ctx, cx + yaw * 8 + (p.headX || 0), shY - 128 + shrug * 0.4, 0.485, Object.assign({ yaw: yaw * 0.9 }, p.ex), Lt, t, { plaitLen: 0.9 });
    ctx.restore();
}
// one tapered limb segment (for arms drawn in two passes: a forearm behind another body, the upper arm in front)
function mhSeg(ctx, p, q, ra, rb, colr, Lt) { const lx = Lt.x ?? 0.5, ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
    ctx.fillStyle = lg(ctx, p[0] - Math.sin(ang) * ra, p[1] + Math.cos(ang) * ra, p[0] + Math.sin(ang) * ra, p[1] - Math.cos(ang) * ra, [[0, shade(colr, 0.4)], [0.5 + lx * 0.2, colr], [1, shade(colr, 0.45)]]);
    b5Cap(ctx, p[0], p[1], ra, q[0], q[1], rb); ctx.fill(); ctx.strokeStyle = col(shade(colr, 0.7), 0.55); ctx.lineWidth = 2; ctx.stroke(); }
// ---------------------------------------------------------------- the girl seen from BEHIND (head and upper body)
// Same scale and origin as mhKidBust (eye line at 0, crown about -255). The back of the head (hair with a centre
// parting, the little ears peeping out), two plaits down her back with red bows, the red-ribbon hat (its tails at the
// back), the dress back with the pinafore straps crossing, puff sleeves. o: { roll, lift (head tipped back 0..1 to look
// up), hairLag, hatTilt, br (breath) }. Arms are drawn by the shot.
function mhKidBack(ctx, x, y, s, o, Lt, t) {
    const S = MH_KID.skin, D = MH_KID.dress, H = MH_KID.hair, lx = Lt.x ?? 0.5, br = (0.5 + 0.5 * Math.sin(t * 2.6)) * 6 + (o.br || 0);
    const lift = o.lift || 0, lag = o.hairLag || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // dress back: sloping shoulders, puff sleeves, a centre-back seam with buttons, the pinafore straps crossing in an X
    const top = 226 - br, shW = 232;
    const body = () => { ctx.beginPath(); ctx.moveTo(-60, top - 8); ctx.quadraticCurveTo(-shW * 0.7, top, -shW, top + 70); ctx.lineTo(-shW - 30, 2400); ctx.lineTo(shW + 30, 2400); ctx.lineTo(shW, top + 70); ctx.quadraticCurveTo(shW * 0.7, top, 60, top - 8); ctx.closePath(); };
    body(); ctx.fillStyle = lg(ctx, -shW, 0, shW, 0, [[0, shade(D, 0.45)], [0.5 + lx * 0.25, tint(D, 0.05)], [1, shade(D, 0.5)]]); ctx.fill(); ctx.strokeStyle = col(shade(D, 0.7), 0.6); ctx.lineWidth = 2.5; ctx.stroke();
    ctx.save(); body(); ctx.clip();
    ctx.strokeStyle = col(shade(D, 0.65), 0.6); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(0, 1400); ctx.stroke();
    for (let k = 0; k < 6; k++) { ctx.fillStyle = '#e8dcc4'; ellipse(ctx, 0, top + 40 + k * 56, 7, 7); ctx.fill(); }
    const pf = MH_KID.pinafore;
    for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, -120, 0, 120, 0, [[0, shade(pf, 0.25)], [0.5, pf], [1, shade(pf, 0.25)]]); ctx.beginPath(); ctx.moveTo(sd * 150, top + 30); ctx.lineTo(sd * 196, top + 46); ctx.lineTo(-sd * 70, top + 520); ctx.lineTo(-sd * 116, top + 504); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col(shade(pf, 0.5), 0.5); ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = col('#ffffff', 0.5); ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(sd * 162, top + 44); ctx.lineTo(-sd * 84, top + 500); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
    for (const sd of [-1, 1]) { const px = sd * (shW - 34), py = top + 52; ctx.fillStyle = rg(ctx, px - sd * 10 + lx * 12, py - 18, 4, 80, [[0, tint(D, 0.12)], [0.7, D], [1, shade(D, 0.4)]]); ellipse(ctx, px, py, 58, 52); ctx.fill(); ctx.strokeStyle = col(shade(D, 0.7), 0.5); ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = col(shade(D, 0.6), 0.4); for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(px + k * 14, py - 50); ctx.quadraticCurveTo(px + k * 18, py, px + k * 12, py + 50); ctx.stroke(); } }
    // the round white collar seen from behind
    ctx.fillStyle = MH_KID.collar; ctx.beginPath(); ctx.ellipse(0, top + 6, 112, 34, 0, 0, Math.PI); ctx.fill(); ctx.strokeStyle = col('#8a7a60', 0.5); ctx.lineWidth = 2; ctx.stroke();
    // neck (a little shows between the plaits)
    ctx.fillStyle = shade(S.base, 0.25); ctx.fillRect(-46, 120, 92, top - 110);
    // the head, tipped back by lift, rolled by o.roll
    ctx.save(); ctx.translate(0, 150); ctx.rotate(o.roll || 0); ctx.translate(0, -150 - lift * 20); ctx.scale(1, 1 - 0.08 * lift);
    // ears peeping out at the sides
    for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, sd * 190, 0, sd * 230, 0, [[0, shade(S.base, 0.3)], [1, S.base]]); ellipse(ctx, sd * 202, 10, 30, 46); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 2; ctx.stroke(); }
    // hair mass: the back of a round head, a centre parting from the crown to the nape, strands combed to the plaits
    const hp = () => { ctx.beginPath(); ctx.ellipse(0, -30, 208, 236, 0, 0, TAU); };
    hp(); ctx.fillStyle = rg(ctx, -lx * 60, -120, 20, 300, [[0, tint(H, 0.22)], [0.6, H], [1, shade(H, 0.45)]]); ctx.fill(); ctx.strokeStyle = col(shade(H, 0.7), 0.7); ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); hp(); ctx.clip(); ctx.lineCap = 'round';
    for (let k = 0; k < 26; k++) { const sd = k % 2 ? 1 : -1, j = Math.floor(k / 2), a = 0.15 + j * 0.11; ctx.strokeStyle = k % 3 ? col(shade(H, 0.35), 0.45) : col(tint(H, 0.3), 0.35); ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(sd * 4, -250 + j * 6); ctx.quadraticCurveTo(sd * (40 + 200 * Math.sin(a)), -60 + j * 4, sd * 150, 150); ctx.stroke(); }
    ctx.strokeStyle = col(shade(H, 0.75), 0.8); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -260); ctx.lineTo(0, 190); ctx.stroke();   // the parting
    ctx.fillStyle = col(Lt.key || '#ffe0b0', 0.12); ellipse(ctx, -lx * 50, -130, 90, 50); ctx.fill();
    ctx.restore();
    // the hat (seen from behind: the ribbon tails hang at the back)
    ctx.save(); ctx.translate(0, -214); ctx.rotate(-0.04 + (o.hatTilt || 0)); mhGirlHat(ctx, 0.9, Lt, t, { lag: lag * 0.5 }); ctx.restore();
    ctx.restore();
    // the plaits down her back (from behind the ears), swinging with lag, red bows at the ends
    for (const sd of [-1, 1]) { let px = sd * 150, py = 130; const n = 9;
        for (let k = 0; k < n; k++) { const sw = (lag * 14 + Math.sin(t * 2.2 + sd) * 2) * (k / n), qx = px + sd * (k < 3 ? -10 : -2) + sw, qy = py + 44;
            ctx.fillStyle = rg(ctx, px - 6, py - 6, 2, 30, [[0, tint(H, 0.2)], [1, shade(H, 0.35)]]); ctx.beginPath(); ctx.ellipse((px + qx) / 2, (py + qy) / 2, 30 - k * 1.2, 27, (k % 2 ? 0.4 : -0.4), 0, TAU); ctx.fill(); ctx.strokeStyle = col(shade(H, 0.7), 0.6); ctx.lineWidth = 2; ctx.stroke(); px = qx; py = qy; }
        ctx.fillStyle = MH_KID.red; for (const a of [-1, 1]) { ctx.beginPath(); ctx.moveTo(px, py + 4); ctx.quadraticCurveTo(px + a * 30, py - 18, px + a * 34, py + 10); ctx.quadraticCurveTo(px + a * 22, py + 22, px, py + 4); ctx.fill(); } ellipse(ctx, px, py + 4, 8, 8); ctx.fill(); }
    ctx.restore();
}
