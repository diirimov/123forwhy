// ============================================================================
// THE BOY WHO CHANGED MEDICINE — 1922 · V2 additions (loaded after lt_med.js, before the shots).
//  * life: every face breathes, sways and moves its eyes (saccades) by itself: no more frozen masks. Pure function
//    of t and the persona's seed; `ex.life` scales it (0 = still: the dying boy, the frozen frame).
//  * props for the new shots: the ward calendar, the blood-sugar chart, the cloudy and the purified extract,
//    Leonard's bare feet on the boards (the first steps), the iron bed rail at close range.
// ============================================================================
'use strict';
// ---------------------------------------------------------------- life layer over ttFace
const ttFaceBase = ttFace;
// eslint-disable-next-line no-global-assign
ttFace = function (ctx, x, y, s, P, ex, Lt, t = 0, o = {}) {
    const amp = ex ? (ex.life ?? 1) : 1;
    if (!ex || amp <= 0 || o.still) return ttFaceBase(ctx, x, y, s, P, ex, Lt, t, o);
    const sd = (P.seed || 1) * 1.37, e = Object.assign({}, ex);
    e.roll = (e.roll || 0) + amp * (0.02 * Math.sin(t * 0.83 + sd) + 0.009 * Math.sin(t * 1.93 + sd * 2));
    e.yaw = (e.yaw || 0) + amp * 0.03 * Math.sin(t * 0.57 + sd * 3);
    e.pitch = (e.pitch || 0) + amp * 0.018 * Math.sin(t * 1.21 + sd);
    e.bob = (e.bob || 0) + amp * 0.1 * Math.sin(t * 2.1 + sd);
    // saccades: the gaze holds, then jumps (in 50 ms) to a nearby point; a held look never looks painted on
    const per = 0.75 + 0.6 * hash(sd * 3 + 1), ph = t + hash(sd + 1) * per, k = Math.floor(ph / per), u = smooth(clamp((ph - k * per) / 0.05));
    const off = (n, m) => (hash(n * 7.13 + sd * m) - 0.5) * 2;
    e.lookX = (e.lookX || 0) + amp * 0.08 * lerp(off(k - 1, 1), off(k, 1), u);
    e.lookY = (e.lookY || 0) + amp * 0.05 * lerp(off(k - 1, 2), off(k, 2), u);
    return ttFaceBase(ctx, x, y, s, P, e, Lt, t, o);
};
// ---------------------------------------------------------------- the ward calendar (a tear-off page: JANUARY / 11)
function ltCalendar(ctx, x, y, s, day, o = {}) {
    const flip = o.flip ?? 0, prev = o.prev ?? day;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-118, -146, 244, 304);
    ctx.fillStyle = '#5a3a28'; ctx.fillRect(-124, -156, 248, 40); ctx.fillStyle = '#c8a050'; ellipse(ctx, 0, -168, 10, 10); ctx.fill();
    const page = d => { ctx.fillStyle = '#f4efe2'; ctx.fillRect(-118, -116, 236, 260); ctx.fillStyle = '#a02a2a'; ctx.fillRect(-118, -116, 236, 56);
        ctx.fillStyle = '#fff4e8'; ctx.font = '800 30px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('JANUARY', 0, -88);
        ctx.fillStyle = '#1e1a1a'; ctx.font = '700 150px Cinzel'; ctx.fillText(String(d), 0, 38); ctx.font = '700 26px Inter'; ctx.fillStyle = '#5a4a40'; ctx.fillText('1922', 0, 122); };
    page(flip > 0 ? day : prev);
    if (flip > 0 && flip < 1) {   // the old page tears upward and flies off, revealing the new date
        ctx.save(); ctx.translate(0, -116); ctx.rotate(-0.7 * flip); ctx.translate(60 * flip, -300 * easeIn(flip, 2)); ctx.globalAlpha = 1 - flip * flip; ctx.translate(0, 116); page(prev); ctx.restore(); }
    ctx.restore();
}
// ---------------------------------------------------------------- the blood-sugar chart (the doctor's sheet)
// pts: [[u, v]] (u 0..1 along the days, v 0..1 the level); k: how much of the line is drawn
function ltChart(ctx, x, y, s, pts, k, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-206, -246, 420, 500);
    ctx.fillStyle = '#f2ecdc'; ctx.fillRect(-210, -250, 420, 500); ttGrime(ctx, -210, -250, 420, 500, 0.25, 33, 0.8);
    ctx.fillStyle = '#2a2420'; ctx.font = '800 26px Inter'; ctx.textAlign = 'left'; ctx.fillText(o.title || 'BLOOD SUGAR', -186, -206);
    ctx.font = '600 18px Inter'; ctx.fillStyle = '#5a5048'; ctx.fillText(o.sub || 'L. Thompson · Ward H', -186, -178);
    ctx.strokeStyle = 'rgba(80,110,150,0.35)'; ctx.lineWidth = 1.5; for (let i = 0; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(-186, -150 + i * 44); ctx.lineTo(186, -150 + i * 44); ctx.stroke(); } for (let i = 0; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(-186 + i * 46.5, -150); ctx.lineTo(-186 + i * 46.5, 202); ctx.stroke(); }
    // the danger band at the top
    ctx.fillStyle = 'rgba(200,60,50,0.12)'; ctx.fillRect(-186, -150, 372, 110);
    // the line, drawn up to k (pen-like)
    const P_ = pts.map(([u, v]) => [-186 + u * 372, 202 - v * 352]), n = P_.length - 1, end = k * n;
    ctx.strokeStyle = o.col || '#b02a22'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let i = 0; i <= Math.min(n, Math.ceil(end)); i++) { const f = Math.min(1, end - i + 1), p = i === 0 ? P_[0] : [lerp(P_[i - 1][0], P_[i][0], f), lerp(P_[i - 1][1], P_[i][1], f)]; i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); if (f < 1) break; }
    ctx.stroke();
    if (o.note) { ctx.fillStyle = o.noteCol || '#1e2a5a'; ctx.font = 'italic 600 24px Inter'; ctx.fillText(o.note, -170, 236); }
    ctx.restore();
}
// ---------------------------------------------------------------- an extract in a flask: cloudy (11 Jan) → clear (23 Jan)
function ltExtract(ctx, x, y, s, clear, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const body = () => { ctx.beginPath(); ctx.moveTo(-40, -300); ctx.lineTo(-40, -150); ctx.quadraticCurveTo(-190, -40, -190, 60); ctx.quadraticCurveTo(-190, 160, 0, 160); ctx.quadraticCurveTo(190, 160, 190, 60); ctx.quadraticCurveTo(190, -40, 40, -150); ctx.lineTo(40, -300); ctx.closePath(); };
    glow(ctx, 0, 40, 380, clear > 0.5 ? '#ffe090' : '#c89060', 0.25 + 0.45 * clear * (o.glow ?? 1));
    ctx.save(); body(); ctx.clip();
    const lv = -40, c0 = ttHex(mix('#6a4a26', '#f4d070', clear)), c1 = ttHex(mix('#3a2410', '#e0a840', clear));
    ctx.fillStyle = lg(ctx, 0, lv, 0, 160, [[0, c0], [1, c1]]); ctx.fillRect(-200, lv, 400, 220);
    // murk: drifting brown flocs that dissolve as it clears; sparkle when clear
    const r = rngFrom(17); for (let k = 0; k < 40; k++) { const px = (r() - 0.5) * 340, py = lv + 10 + r() * 140 + Math.sin(t * 1.3 + k) * 6, a = (1 - clear) * (0.25 + r() * 0.35); if (a < 0.02) { r(); continue; } ctx.fillStyle = col('#2a1a0a', a); ellipse(ctx, px, py, 10 + r() * 16, 6 + r() * 8, r() * 3); ctx.fill(); }
    if (clear > 0.3) { const r2 = rngFrom(23); for (let k = 0; k < 24; k++) { const px = (r2() - 0.5) * 320, py = lv + 20 + r2() * 120, tw = 0.5 + 0.5 * Math.sin(t * 6 + k * 1.7); glow(ctx, px, py, 18, '#fff8d8', (clear - 0.3) * 0.9 * tw); } }
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-200, lv - 2, 400, 5);
    ctx.restore();
    // the glass
    body(); ctx.strokeStyle = 'rgba(235,245,255,0.85)'; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-150, -10); ctx.quadraticCurveTo(-170, 60, -130, 120); ctx.stroke();
    ctx.fillStyle = 'rgba(235,245,255,0.85)'; ctx.fillRect(-52, -312, 104, 18);
    if (o.label) { ctx.fillStyle = '#f4efe2'; ctx.fillRect(-90, 30, 180, 70); ctx.fillStyle = '#2a2420'; ctx.font = '800 22px Inter'; ctx.textAlign = 'center'; ctx.fillText(o.label, 0, 62); ctx.font = '600 16px Inter'; ctx.fillText(o.label2 || '', 0, 86); }
    ctx.restore();
}
// ---------------------------------------------------------------- Leonard's legs from the knee down, barefoot, close
// (the first steps). x,y = the ball of the foot on the floor; lift 0..1 lifts the heel/foot (a step), s scale.
// side: 1 = the near foot (right), -1 = the far foot. Thin calves (he is still recovering), striped pyjama hem.
function ltLegFoot(ctx, x, y, s, lift, side, S, Lt, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const hl = lift * 70, toe = lift * 0.35;   // heel rises first, the foot leaves the floor at lift > 0.5
    const up = Math.max(0, lift - 0.5) * 2 * 90;
    ctx.translate(0, -up);
    // shadow on the boards (smaller when lifted)
    if (!o.noShadow) { ctx.save(); ctx.translate(0, up); ctx.fillStyle = rg(ctx, -40, 8, 4, 190, [[0, `rgba(10,8,6,${0.45 - 0.25 * lift})`], [1, 'rgba(10,8,6,0)']]); ellipse(ctx, -40, 10, 190, 34); ctx.fill(); ctx.restore(); }
    // shin (thin), rising out of the frame; a slight forward lean when stepping
    const lean = (o.lean ?? 0) + lift * 0.12;
    ctx.save(); ctx.rotate(lean);
    const shin = () => { ctx.beginPath(); ctx.moveTo(-150, -110 - hl); ctx.quadraticCurveTo(-176, -500, -150, -1100); ctx.lineTo(-20, -1100); ctx.quadraticCurveTo(-6, -500, -40, -120 - hl * 0.6); ctx.closePath(); };
    shin(); ctx.fillStyle = lg(ctx, -180, 0, 0, 0, [[0, shade(S.base, 0.35)], [0.55, S.base], [1, shade(S.base, 0.25)]]); ctx.fill(); ctx.strokeStyle = col(shade(S.dark, 0.3), 0.7); ctx.lineWidth = 3; ctx.stroke();
    // the pyjama hem (blue stripes), rolled once, at mid-calf
    ctx.fillStyle = lg(ctx, -220, 0, 40, 0, [[0, '#9aa2b4'], [0.5, '#e2e6ee'], [1, '#8a92a4']]); ctx.beginPath(); ctx.moveTo(-200, -1200); ctx.lineTo(-210, -560); ctx.quadraticCurveTo(-90, -520, 30, -560); ctx.lineTo(40, -1200); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(100,118,160,0.6)'; ctx.lineWidth = 9; for (let k = -6; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(k * 36 - 80, -1200); ctx.lineTo(k * 38 - 80, -500); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = TT_INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#d8dce6'; ctx.beginPath(); ctx.moveTo(-212, -600); ctx.quadraticCurveTo(-90, -560, 32, -600); ctx.lineTo(30, -548); ctx.quadraticCurveTo(-90, -510, -210, -548); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    // the foot: heel, arch, the ball, five toes; the heel lifts with `lift`
    ctx.save(); ctx.rotate(lean * 0.4 - toe);
    const foot = () => { ctx.beginPath(); ctx.moveTo(-160, -120 - hl); ctx.quadraticCurveTo(-200, -60 - hl * 0.6, -190, -20 - hl * 0.3); ctx.quadraticCurveTo(-170, 6, -110, 4); ctx.lineTo(120, 8); ctx.quadraticCurveTo(200, 10, 224, -12); ctx.quadraticCurveTo(232, -40, 196, -54); ctx.quadraticCurveTo(110, -70, 40, -96); ctx.quadraticCurveTo(-30, -126, -50, -150 - hl * 0.5); ctx.closePath(); };
    foot(); ctx.fillStyle = lg(ctx, 0, -150, 0, 10, [[0, S.light], [0.5, S.base], [1, shade(S.base, 0.3)]]); ctx.fill(); ctx.strokeStyle = col(shade(S.dark, 0.3), 0.75); ctx.lineWidth = 3; ctx.stroke();
    // toes
    for (let k = 0; k < 5; k++) { const tx = 206 - k * 30 - (k ? 6 : 0), ty = -22 + k * 3, r = k ? 15 - k * 1.5 : 21; ctx.fillStyle = lg(ctx, tx, ty - r, tx, ty + r, [[0, S.light], [1, shade(S.base, 0.2)]]); ellipse(ctx, tx, ty, r * 1.1, r); ctx.fill(); ctx.strokeStyle = col(shade(S.dark, 0.3), 0.5); ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = 'rgba(255,240,230,0.45)'; ellipse(ctx, tx + 4, ty - r * 0.35, r * 0.45, r * 0.3); ctx.fill(); }
    // ankle bone and the tendons of a thin foot
    ctx.fillStyle = col(S.light, 0.35); ellipse(ctx, -120, -110 - hl * 0.8, 22, 18); ctx.fill();
    ctx.strokeStyle = col(S.dark, 0.25); ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-20 + k * 24, -100 + k * 6); ctx.quadraticCurveTo(80 + k * 24, -60 + k * 4, 150 + k * 10, -34); ctx.stroke(); }
    ctx.restore();
    ctx.restore();
}
// ---------------------------------------------------------------- the iron bed rail, very close (enamel, a brass knob)
function ltRailCU(ctx, x0, x1, y, s, m) {
    const c = ltWallC('#e8e4da', m);
    ctx.fillStyle = lg(ctx, 0, y - 18 * s, 0, y + 18 * s, [[0, shade(c, 0.4)], [0.4, c], [1, shade(c, 0.45)]]); ctx.beginPath(); ctx.roundRect(x0, y - 18 * s, x1 - x0, 36 * s, 18 * s); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; ctx.stroke();
    for (const px of [x0 + 40 * s, x1 - 40 * s]) { ctx.fillStyle = lg(ctx, 0, y, 0, H, [[0, c], [1, shade(c, 0.5)]]); ctx.fillRect(px - 14 * s, y, 28 * s, H); ctx.strokeRect(px - 14 * s, y, 28 * s, H); }
    ctx.fillStyle = rg(ctx, x1 - 40 * s - 8 * s, y - 30 * s, 2, 34 * s, [[0, '#fff2c0'], [0.5, '#c8a050'], [1, '#6a4a1a']]); ellipse(ctx, x1 - 40 * s, y - 26 * s, 30 * s, 30 * s); ctx.fill();
}
// ---------------------------------------------------------------- a floor of scrubbed boards in perspective (low angle)
function ltBoardsLow(ctx, y0, m, t, o = {}) {
    const h = H - y0, vx = o.vx ?? 540;
    ctx.fillStyle = lg(ctx, 0, y0, 0, H, [[0, ltWallC('#7a6e5a', m)], [1, ltWallC('#a89a80', m)]]); ctx.fillRect(0, y0, W, h);
    ctx.strokeStyle = ltWallC('#4a4234', m); ctx.lineWidth = 3;
    for (let k = -14; k <= 14; k++) { ctx.beginPath(); ctx.moveTo(vx + k * 24, y0); ctx.lineTo(vx + k * 260, H + 40); ctx.stroke(); }
    for (let i = 1; i < 7; i++) { const yy = y0 + h * Math.pow(i / 7, 1.8); ctx.strokeStyle = col(ltWallC('#4a4234', m), 0.3); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); }
    ttGrime(ctx, 0, y0, W, h, 0.25, 71, 1.3);
}

// ---------------------------------------------------------------- a head and shoulders seen from behind (embraces, OTS)
// x,y = the centre of the head; the pyjama shoulders below; hair from the persona; ears at the sides
function ltBackOfHead(ctx, x, y, s, P, Lt, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const top = o.top || null;
    // shoulders (striped pyjama jacket), wide, cropped by the frame
    ctx.fillStyle = top ? lg(ctx, -500, 0, 500, 0, [[0, shade(top, 0.4)], [0.45, top], [1, shade(top, 0.35)]]) : lg(ctx, -500, 0, 500, 0, [[0, '#9ea6b6'], [0.45, '#e4e8f0'], [1, '#a8b0c0']]); ctx.beginPath(); ctx.moveTo(-560, 900); ctx.lineTo(-540, 330); ctx.quadraticCurveTo(-420, 190, -120, 170); ctx.lineTo(120, 170); ctx.quadraticCurveTo(440, 190, 560, 330); ctx.lineTo(580, 900); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = top ? 'rgba(0,0,0,0)' : 'rgba(100,118,160,0.55)'; ctx.lineWidth = 12; for (let k = -12; k <= 12; k++) { ctx.beginPath(); ctx.moveTo(k * 48, 160); ctx.quadraticCurveTo(k * 50, 500, k * 54, 900); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(60,70,90,0.25)'; ctx.lineWidth = 5; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-300 + k * 180, 260); ctx.quadraticCurveTo(-250 + k * 180, 420, -320 + k * 190, 700); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = TT_INK; ctx.lineWidth = 3; ctx.stroke();
    // collar band and neck
    ctx.fillStyle = shade(P.skin.base, 0.15); ctx.beginPath(); ctx.moveTo(-80, 60); ctx.lineTo(-90, 200); ctx.lineTo(90, 200); ctx.lineTo(80, 60); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rg(ctx, 0, 120, 4, 90, [[0, col(P.skin.dark, 0.3)], [1, col(P.skin.dark, 0)]]); ctx.fillRect(-90, 60, 180, 140);
    ctx.fillStyle = o.collar || '#d8dce6'; ctx.beginPath(); ctx.moveTo(-130, 190); ctx.quadraticCurveTo(0, 150, 130, 190); ctx.lineTo(140, 230); ctx.quadraticCurveTo(0, 196, -140, 230); ctx.closePath(); ctx.fill(); ctx.stroke();
    // ears
    for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, sd * 180, 0, sd * 220, 0, [[0, shade(P.skin.base, 0.25)], [1, P.skin.base]]); ellipse(ctx, sd * 196, -10, 32, 58); ctx.fill(); ctx.strokeStyle = col(P.skin.dark, 0.5); ctx.lineWidth = 2.5; ctx.stroke(); }
    // the back of the head: hair (strands), the crown whorl, the short-cut nape
    ctx.save(); ctx.translate(0, -20); ctx.scale(1.32, 1.32);
    const hp = () => { ctx.beginPath(); ctx.moveTo(-150, 40); ctx.bezierCurveTo(-170, -120, -110, -220, 0, -225); ctx.bezierCurveTo(110, -220, 170, -120, 150, 40); ctx.quadraticCurveTo(140, 90, 90, 100); ctx.quadraticCurveTo(0, 86, -90, 100); ctx.quadraticCurveTo(-140, 90, -150, 40); ctx.closePath(); };
    hp(); ctx.fillStyle = rg(ctx, (Lt.x ?? 0.5) * 60, -120, 10, 260, [[0, tint(P.hairCol, 0.25)], [0.6, P.hairCol], [1, shade(P.hairCol, 0.5)]]); ctx.fill();
    ctx.save(); hp(); ctx.clip(); ctx.globalAlpha = 0.8; ctx.fillStyle = ctx.createPattern(ttStrandTile(P.hairCol), 'repeat'); ctx.fillRect(-200, -260, 400, 380); ctx.globalAlpha = 1;
    ctx.strokeStyle = col(shade(P.hairCol, 0.5), 0.5); ctx.lineWidth = 2.5; for (let k = 0; k < 9; k++) { const a0 = k * 0.7; ctx.beginPath(); ctx.moveTo(10, -140); ctx.quadraticCurveTo(10 + Math.cos(a0) * 90, -140 + Math.sin(a0) * 60, Math.cos(a0 + 0.8) * 170, -40 + Math.sin(a0 + 0.8) * 140); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, (Lt.x ?? 0.5) * 80, -170, 4, 120, [[0, col(Lt.rim || '#fff0d0', 0.35)], [1, 'rgba(255,240,208,0)']]); ctx.fillRect(-200, -260, 400, 300); ctx.restore();
    hp(); ctx.strokeStyle = col(shade(P.hairCol, 0.6), 0.7); ctx.lineWidth = 3; ctx.stroke();
    if (o.bun) { ctx.fillStyle = rg(ctx, 10, -10, 4, 80, [[0, tint(P.hairCol, 0.2)], [1, shade(P.hairCol, 0.45)]]); ellipse(ctx, 0, -6, 78, 62); ctx.fill(); ctx.strokeStyle = col(shade(P.hairCol, 0.6), 0.6); ctx.lineWidth = 2.5; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(0, -6, 20 + k * 9, -2.6 + k * 0.3, 0.4 + k * 0.3); ctx.stroke(); } }
    if (o.cap) { ctx.fillStyle = lg(ctx, -130, 0, 130, 0, [[0, '#cfcfca'], [0.5, '#ffffff'], [1, '#c4c4c0']]); ctx.beginPath(); ctx.moveTo(-140, -150); ctx.quadraticCurveTo(0, -250, 140, -150); ctx.lineTo(120, -90); ctx.quadraticCurveTo(0, -150, -120, -90); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(110,110,120,0.5)'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.fillStyle = '#1a1a22'; ctx.beginPath(); ctx.moveTo(-124, -98); ctx.quadraticCurveTo(0, -158, 124, -98); ctx.lineTo(120, -84); ctx.quadraticCurveTo(0, -142, -120, -84); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.restore();
}
// ---------------------------------------------------------------- V2.1: Leonard, full figure, 3/4 side view (facing right)
// Proportions: 6.5 heads (H = 447·s, the face rig's crown-to-chin). Thin teenage limbs, striped pyjamas, bare feet.
// o: { hip:[x,y] (hip joint), ankle:[x,y] (near ankle; far ankle = o.ankle2), lean (torso angle, + = forward),
//      hands:[[x,y],[x,y]] (far, near targets), s, ex, t, Lt, S (skin) }
function leoFigure(ctx, o) {
    const s = o.s, Hh = 447 * s, Lt = o.Lt, S = o.S, t = o.t;
    const L1 = 1.6 * Hh, L2 = 1.45 * Hh, UA = 1.25 * Hh, FA = 1.1 * Hh;
    const PJ = '#d6d9e2', PJs = 'rgba(96,112,150,0.55)', INK = TT_INK;
    const lean = o.lean || 0, [hx, hy] = o.hip;
    const rot = (p, a, c) => { const dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)]; };
    // torso frame: from the hip joint up 1.95 H to the shoulder line, rotated forward by lean
    const up = (dx, dy) => rot([hx + dx, hy - dy], lean, [hx, hy]);
    const shN = up(0.34 * Hh, 1.9 * Hh), shF = up(-0.3 * Hh, 1.86 * Hh), neck = up(0.06 * Hh, 2.08 * Hh);
    const tube = (a, b, w0, w1, fill) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, an = Math.atan2(ny, nx);
        ctx.beginPath(); ctx.moveTo(a[0] + nx * w0, a[1] + ny * w0); ctx.lineTo(b[0] + nx * w1, b[1] + ny * w1); ctx.arc(b[0], b[1], w1, an, an + Math.PI, false); ctx.lineTo(a[0] - nx * w0, a[1] - ny * w0); ctx.arc(a[0], a[1], w0, an + Math.PI, an + 2 * Math.PI, false); ctx.closePath();
        ctx.fillStyle = fill; ctx.fill();
        // outline the two sides only: joints stay seamless (no circles at knees and elbows)
        ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(a[0] + nx * w0, a[1] + ny * w0); ctx.lineTo(b[0] + nx * w1, b[1] + ny * w1); ctx.moveTo(a[0] - nx * w0, a[1] - ny * w0); ctx.lineTo(b[0] - nx * w1, b[1] - ny * w1); ctx.stroke(); };
    const stripes = (a, b, w, n) => { ctx.save(); ctx.clip(); const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d; ctx.strokeStyle = PJs; ctx.lineWidth = Math.max(2, w * 0.14); for (let k = -n; k <= n; k++) { const f = k / n * w; ctx.beginPath(); ctx.moveTo(a[0] + nx * f - dx * 0.2, a[1] + ny * f - dy * 0.2); ctx.lineTo(b[0] + nx * f + dx * 0.2, b[1] + ny * f + dy * 0.2); ctx.stroke(); } ctx.restore(); };
    const lin = (a, b, c0, c1) => { const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; };
    const foot = (an, dark) => { ctx.save(); ctx.translate(an[0], an[1]); const f = Hh / 447;
        ctx.beginPath(); ctx.moveTo(-0.13 * Hh, -0.05 * Hh); ctx.quadraticCurveTo(-0.17 * Hh, 0.14 * Hh, -0.08 * Hh, 0.17 * Hh); ctx.lineTo(0.5 * Hh, 0.18 * Hh); ctx.quadraticCurveTo(0.6 * Hh, 0.17 * Hh, 0.58 * Hh, 0.1 * Hh); ctx.quadraticCurveTo(0.4 * Hh, 0.05 * Hh, 0.12 * Hh, -0.06 * Hh); ctx.closePath();
        ctx.fillStyle = lin([0, -0.06 * Hh], [0, 0.18 * Hh], dark ? shade(S.base, 0.3) : S.light, dark ? shade(S.base, 0.45) : shade(S.base, 0.2)); ctx.fill(); ctx.strokeStyle = col(shade(S.dark, 0.3), 0.8); ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = col(shade(S.dark, 0.3), 0.45); ctx.lineWidth = 1.5; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo((0.5 - k * 0.04) * Hh, 0.18 * Hh); ctx.lineTo((0.49 - k * 0.04) * Hh, 0.13 * Hh); ctx.stroke(); }
        ctx.restore(); };
    const leg = (hip, an, dark) => {
        const [kx, ky] = ik(hip[0], hip[1], an[0], an[1], L1, L2, -1), kn = [kx, ky];
        const hem = [lerp(kx, an[0], 0.62), lerp(ky, an[1], 0.62)];
        // bare shin below the rolled hem, the foot
        tube(hem, an, 0.085 * Hh, 0.065 * Hh, lin(hem, an, dark ? shade(S.base, 0.35) : S.base, dark ? shade(S.base, 0.45) : shade(S.base, 0.15)));
        foot(an, dark);
        // trousers: thigh and upper shin
        const c0 = dark ? shade(PJ, 0.3) : PJ, c1 = dark ? shade(PJ, 0.42) : shade(PJ, 0.12);
        tube(hip, kn, 0.2 * Hh, 0.15 * Hh, lin(hip, kn, c0, c1)); stripes(hip, kn, 0.2 * Hh, 3);
        tube(kn, hem, 0.15 * Hh, 0.13 * Hh, lin(kn, hem, c0, c1)); stripes(kn, hem, 0.15 * Hh, 2);
        // the rolled cuff
        tube([lerp(kn[0], hem[0], 0.9), lerp(kn[1], hem[1], 0.9)], hem, 0.15 * Hh, 0.145 * Hh, dark ? shade('#eef0f4', 0.3) : '#eef0f4');
    };
    const arm = (sh, tgt, dark, side) => {
        const [ex, ey, wx, wy] = ik(sh[0], sh[1], tgt[0], tgt[1], UA, FA, 1), el = [ex, ey], wr = [wx, wy];
        const c0 = dark ? shade(PJ, 0.32) : PJ, c1 = dark ? shade(PJ, 0.45) : shade(PJ, 0.15);
        tube(sh, el, 0.13 * Hh, 0.1 * Hh, lin(sh, el, c0, c1)); stripes(sh, el, 0.13 * Hh, 2);
        tube(el, wr, 0.1 * Hh, 0.085 * Hh, lin(el, wr, c0, c1)); stripes(el, wr, 0.1 * Hh, 2);
        const a = Math.atan2(wy - ey, wx - ex) - Math.PI / 2;
        ttHand(ctx, wx + Math.cos(a + Math.PI / 2) * 0.05 * Hh, wy + Math.sin(a + Math.PI / 2) * 0.05 * Hh, 0.3 * Hh / 100, a + Math.PI, side, S, Lt, { arm: false, curl: o.curl ?? 0.35, spread: 0.02, back: side < 0 });
    };
    const hipF = up(-0.16 * Hh, 0.02 * Hh), hipN = up(0.14 * Hh, -0.02 * Hh);
    // far side: arm and leg (darker), then the torso, then near leg and arm, then the head
    arm(shF, o.hands[0], true, -1);
    leg(hipF, o.ankle2 || [o.ankle[0] - 0.3 * Hh, o.ankle[1] - 0.04 * Hh], true);
    // torso (striped shirt): pelvis → waist → chest → shoulders, a V collar and buttons
    const P = [up(-0.38 * Hh, -0.12 * Hh), up(0.4 * Hh, -0.12 * Hh), up(0.34 * Hh, 0.8 * Hh), up(0.44 * Hh, 1.6 * Hh), up(0.4 * Hh, 1.9 * Hh), up(0.06 * Hh, 2.0 * Hh), up(-0.36 * Hh, 1.86 * Hh), up(-0.4 * Hh, 1.55 * Hh), up(-0.32 * Hh, 0.8 * Hh)];
    ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath();
    ctx.fillStyle = lin(up(-0.5 * Hh, 1), up(0.55 * Hh, 1), shade(PJ, 0.3), PJ); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = PJs; ctx.lineWidth = 0.03 * Hh; for (let k = -6; k <= 6; k++) { const a0 = up(k * 0.09 * Hh, -0.3 * Hh), a1 = up(k * 0.09 * Hh, 2.2 * Hh); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); ctx.stroke(); } ctx.restore();
    // collar and placket
    const c1 = up(-0.12 * Hh, 2.0 * Hh), c2 = up(0.22 * Hh, 2.0 * Hh), cv = up(0.08 * Hh, 1.62 * Hh);
    ctx.fillStyle = S.base; ctx.beginPath(); ctx.moveTo(c1[0], c1[1]); ctx.lineTo(cv[0], cv[1]); ctx.lineTo(c2[0], c2[1]); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#eef0f4'; for (const [a, b] of [[c1, up(-0.04 * Hh, 1.72 * Hh)], [c2, up(0.2 * Hh, 1.72 * Hh)]]) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(cv[0], cv[1]); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke(); }
    ctx.fillStyle = '#f6f6f2'; for (let k = 0; k < 4; k++) { const b = up(0.1 * Hh, (1.5 - k * 0.38) * Hh); ellipse(ctx, b[0], b[1], 0.03 * Hh, 0.03 * Hh); ctx.fill(); }
    // the waistband of the trousers peeks under the shirt hem
    leg(hipN, o.ankle, false);
    arm(shN, o.hands[1], false, 1);
    // neck and head (the face rig, no bust); the head tilts with the lean
    const nb = up(0.06 * Hh, 1.92 * Hh), nt = [neck[0] + Math.sin(lean) * 0.1 * Hh, neck[1] - 0.06 * Hh];
    tube(nb, nt, 0.17 * Hh, 0.15 * Hh, lin(nb, nt, shade(S.base, 0.25), S.base));
    const ex = X_(o.ex, { roll: (o.ex.roll || 0) + lean * 0.5, life: o.ex.life ?? 0.5 });
    ttFace(ctx, nt[0] + 0.02 * Hh, nt[1] - 172 * s + 0.12 * Hh, s * 1.05, LEO, ex, Lt, t, { bust: false });
}
