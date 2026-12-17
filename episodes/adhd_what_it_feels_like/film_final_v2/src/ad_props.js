// ============================================================================
// WHAT ADHD FEELS LIKE · shared props (one drawing per object so it stays the same object in every shot)
//   adToothbrush(ctx, x, y, s, rot, o)   origin = middle of the handle grip; head toward -y. o: { foam 0..1, wet }
//   adPlanet(ctx, x, y, r, t, o)         "the planet": banded violet-orange gas giant with a tilted cyan ring
//   adNotebook(ctx, x, y, s, rot, o)     the open homework notebook (unit width 900 at s = 1); o: { glow, k (ink progress) }
//   adRoomBokeh(ctx, t, k)               Theo's room at night-ish, far out of focus (behind a face close-up)
// ============================================================================
'use strict';
const AD = { teal: '#4d918c', amber: '#ffb45a', violet: '#8a4dff', cyan: '#3fe0ff', orange: '#ff8a3c', deep: '#141a4a', brush: '#ff7a3c', brushD: '#b8431c' };

function adToothbrush(ctx, x, y, s, rot, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // handle: a slim orange body with a white rubber grip, tapering to the neck (total length ~ 330)
    const body = () => { ctx.beginPath(); ctx.moveTo(-11, 150); ctx.bezierCurveTo(-15, 80, -13, 10, -8, -60); ctx.bezierCurveTo(-5, -110, -4, -140, -5, -170); ctx.lineTo(5, -170); ctx.bezierCurveTo(4, -140, 5, -110, 8, -60); ctx.bezierCurveTo(13, 10, 15, 80, 11, 150); ctx.bezierCurveTo(8, 164, -8, 164, -11, 150); ctx.closePath(); };
    body(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = lgr(ctx, -14, 0, 14, 0, [[0, AD.brushD], [0.35, AD.brush], [0.7, '#ffb07a'], [1, AD.brush]]); ctx.fill();
    ctx.save(); body(); ctx.clip();
    ctx.fillStyle = '#f6f2ea'; ctx.beginPath(); ctx.moveTo(-16, 70); ctx.quadraticCurveTo(0, 50, 16, 70); ctx.lineTo(16, 0); ctx.quadraticCurveTo(0, 18, -16, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,110,100,0.5)'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-16, 16 + k * 13); ctx.quadraticCurveTo(0, 30 + k * 13, 16, 16 + k * 13); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(2, -170, 3.5, 320);
    ctx.restore();
    // head + bristles (bristles face the viewer's left side of the handle: -x)
    ctx.beginPath(); ctx.roundRect(-9, -236, 18, 70, 8); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = lgr(ctx, -9, 0, 9, 0, [[0, AD.brushD], [0.5, AD.brush], [1, '#ffb07a']]); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-30, -230, 22, 58, 5); ctx.strokeStyle = CS_INK; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = lgr(ctx, -30, 0, -8, 0, [[0, '#ffffff'], [1, '#cfe4ee']]); ctx.fill();
    ctx.strokeStyle = 'rgba(90,140,170,0.5)'; ctx.lineWidth = 1.6; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(-29, -225 + k * 7); ctx.lineTo(-9, -225 + k * 7); ctx.stroke(); }
    ctx.fillStyle = '#58c8e8'; ctx.fillRect(-30, -214, 21, 8); ctx.fillRect(-30, -196, 21, 8);
    const foam = o.foam || 0;
    if (foam > 0.02) { const r = rngFrom(71); for (let i = 0; i < 9; i++) { const fx = -30 - r() * 10 + r() * 14, fy = -232 + r() * 62, fr = (4 + r() * 8) * foam; ctx.fillStyle = 'rgba(255,255,255,0.95)'; ellipse(ctx, fx, fy, fr, fr * 0.9); ctx.fill(); ctx.strokeStyle = 'rgba(140,170,190,0.6)'; ctx.lineWidth = 1.4; ctx.stroke(); } }
    ctx.restore();
}

// the planet. The same body on the laptop, in the pupil and in the mind-world.
function adPlanet(ctx, x, y, r, t, o = {}) {
    const tilt = o.tilt ?? -0.42, a = o.alpha ?? 1, spin = t * (o.spin ?? 0.12);
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a;
    if (o.glow !== 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, 0, 0, r * 0.8, r * 2.3, [[0, 'rgba(150,90,255,0.42)'], [0.5, 'rgba(60,200,255,0.12)'], [1, 'rgba(60,200,255,0)']]); ctx.fillRect(-r * 2.4, -r * 2.4, r * 4.8, r * 4.8); ctx.restore(); }
    const ring = front => { ctx.save(); ctx.rotate(tilt); ctx.scale(1, 0.3);
        for (const [rr, w, c, al] of [[1.52, 0.2, '#7ff0ff', 0.9], [1.78, 0.14, '#ffd7a0', 0.7], [1.98, 0.07, '#c9a2ff', 0.75], [2.12, 0.03, '#7ff0ff', 0.5]]) { ctx.strokeStyle = col(c, al); ctx.lineWidth = r * w; ctx.beginPath(); ctx.arc(0, 0, r * rr, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.stroke(); }
        ctx.restore(); };
    ring(false);
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
    ctx.fillStyle = lgr(ctx, 0, -r, 0, r, [[0, '#ffb86a'], [0.22, '#ff8a4c'], [0.4, '#e2569a'], [0.58, '#8a4dff'], [0.8, '#4a34c8'], [1, '#1c1c78']]); ctx.fillRect(-r, -r, 2 * r, 2 * r);
    ctx.rotate(tilt * 0.5);
    const rn = rngFrom(404);
    for (let i = 0; i < 9; i++) { const by = -r + (i + 0.5) / 9 * 2 * r, bh = r * (0.03 + rn() * 0.07), ph = rn() * 9; ctx.fillStyle = i % 2 ? 'rgba(255,230,190,0.2)' : 'rgba(40,10,90,0.2)';
        ctx.beginPath(); ctx.moveTo(-r, by); for (let k = 0; k <= 16; k++) { const xx = -r + k / 16 * 2 * r; ctx.lineTo(xx, by + Math.sin(k * 0.9 + ph + spin * 5) * bh * 0.5); } for (let k = 16; k >= 0; k--) { const xx = -r + k / 16 * 2 * r; ctx.lineTo(xx, by + bh + Math.sin(k * 0.7 + ph + 2 + spin * 5) * bh * 0.5); } ctx.fill(); }
    const sx = ((spin * 0.6) % 1) * 2.6 * r - 1.3 * r; ctx.fillStyle = 'rgba(255,214,170,0.55)'; ellipse(ctx, sx, r * 0.24, r * 0.2, r * 0.085); ctx.fill(); ctx.fillStyle = 'rgba(255,120,90,0.5)'; ellipse(ctx, sx, r * 0.24, r * 0.11, r * 0.045); ctx.fill();
    ctx.rotate(-tilt * 0.5);
    ctx.fillStyle = rgr(ctx, -r * 0.45, -r * 0.5, r * 0.1, r * 1.5, [[0, 'rgba(255,250,230,0.55)'], [0.35, 'rgba(255,255,255,0)'], [0.72, 'rgba(10,6,50,0.4)'], [1, 'rgba(6,4,40,0.88)']]); ctx.fillRect(-r, -r, 2 * r, 2 * r);
    // the ring's shadow across the globe
    ctx.rotate(tilt); ctx.fillStyle = 'rgba(10,6,50,0.3)'; ctx.fillRect(-r, r * 0.1, 2 * r, r * 0.12); ctx.restore();
    ctx.strokeStyle = 'rgba(160,220,255,0.55)'; ctx.lineWidth = Math.max(1, r * 0.025); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    ring(true);
    if (o.moon !== 0) { const ma = spin * 6 + 1, mx = Math.cos(ma) * r * 2.5, my = Math.sin(ma) * r * 0.7 - r * 0.5 * Math.cos(ma); ctx.fillStyle = rgr(ctx, mx - r * 0.04, my - r * 0.04, 0, r * 0.14, [[0, '#fff2dc'], [0.7, '#c9b8e8'], [1, '#5a4aa0']]); ellipse(ctx, mx, my, r * 0.12, r * 0.12); ctx.fill(); }
    ctx.restore();
}

// the homework notebook, open: left page a half-finished worksheet (equations stop mid-line), right page empty lines
// with a doodled rocket in the margin and an orange sticky note "DUE TODAY". Unit size 900 x 600, origin at the spine centre.
function adNotebook(ctx, x, y, s, rot, o = {}) {
    const k = o.k ?? 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (o.glow) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, 0, 0, 200, 760, [[0, col(o.glowCol || '#ffc878', 0.4 * o.glow)], [1, col(o.glowCol || '#ffc878', 0)]]); ctx.fillRect(-800, -700, 1600, 1400); ctx.restore(); }
    if (o.shadow !== 0) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-440, -280, 900, 600, 16); ctx.fill(); }
    // cover edge, then the two pages (slightly bowed toward the spine)
    ctx.beginPath(); ctx.roundRect(-458, -308, 916, 616, 14); ctx.fillStyle = '#2c4a8a'; ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke();
    for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(sd * 6, -296); ctx.lineTo(sd * 446, -292); ctx.lineTo(sd * 446, 292); ctx.lineTo(sd * 6, 296); ctx.closePath();
        ctx.fillStyle = lgr(ctx, 0, 0, sd * 446, 0, [[0, '#cfc6b4'], [0.1, '#f4eedf'], [1, '#fffaf0']]); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.7); ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = 'rgba(90,140,200,0.32)'; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { const yy = -236 + i * 44; ctx.beginPath(); ctx.moveTo(sd * 30, yy); ctx.lineTo(sd * 430, yy); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(230,90,90,0.4)'; ctx.beginPath(); ctx.moveTo(sd < 0 ? -380 : 70, -290); ctx.lineTo(sd < 0 ? -380 : 70, 290); ctx.stroke();
    }
    // spiral binding
    for (let i = 0; i < 15; i++) { const yy = -270 + i * 38.5; ctx.strokeStyle = '#5a6068'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, yy, 15, 9, 0, 0.2, Math.PI - 0.2, true); ctx.stroke(); ctx.strokeStyle = '#c8d0d8'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, yy - 1, 15, 9, 0, 0.5, Math.PI - 0.5, true); ctx.stroke(); }
    // left page: heading + equations in blue pen, the last one abandoned mid-line
    ctx.fillStyle = '#28324e'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = '800 38px Inter'; ctx.fillText('MATH \u00b7 HOMEWORK 7', -366, -246);
    ctx.strokeStyle = '#d8453a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-366, -234); ctx.lineTo(-40, -236); ctx.stroke();
    ctx.font = 'italic 600 34px Georgia'; ctx.fillStyle = '#2a4aa8';
    const eq = ['1)  3x + 7 = 22', '      x = 5  \u2713', '2)  2(y \u2212 4) = 10', '      2y \u2212 8 = 10', '3)  x\u00b2 \u2212 9 ='];
    eq.forEach((e, i) => { if (i / eq.length < k) ctx.fillText(e, -366, -168 + i * 44); });
    ctx.strokeStyle = '#2a4aa8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-148, 12); ctx.bezierCurveTo(-120, 6, -100, 22, -70, 10); ctx.stroke();    // the pen trailing off
    ctx.fillStyle = 'rgba(40,50,78,0.75)'; ctx.font = '600 30px Georgia'; ['4)', '5)', '6)'].forEach((e, i) => ctx.fillText(e, -366, 96 + i * 44 * 1.0 - 36));
    // right page: a doodled rocket and stars in the margin, an orange sticky note
    ctx.strokeStyle = '#2a4aa8'; ctx.lineWidth = 3.5; ctx.save(); ctx.translate(310, 150); ctx.rotate(-0.5);
    ctx.beginPath(); ctx.moveTo(0, -60); ctx.bezierCurveTo(26, -30, 26, 20, 18, 46); ctx.lineTo(-18, 46); ctx.bezierCurveTo(-26, 20, -26, -30, 0, -60); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -12, 9, 0, TAU); ctx.moveTo(-18, 20); ctx.lineTo(-36, 54); ctx.lineTo(-18, 46); ctx.moveTo(18, 20); ctx.lineTo(36, 54); ctx.lineTo(18, 46); ctx.moveTo(-8, 52); ctx.lineTo(0, 84); ctx.lineTo(8, 52); ctx.stroke(); ctx.restore();
    for (const [sx, sy, sr] of [[200, 60, 9], [380, 40, 7], [250, 230, 8], [400, 250, 6], [150, 180, 5]]) { ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; ctx.moveTo(sx - Math.cos(a) * sr, sy - Math.sin(a) * sr); ctx.lineTo(sx + Math.cos(a) * sr, sy + Math.sin(a) * sr); } ctx.lineWidth = 2.4; ctx.stroke(); }
    ctx.save(); ctx.translate(250, -150); ctx.rotate(0.07); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-112, -72, 236, 160); ctx.fillStyle = lgr(ctx, 0, -80, 0, 80, [[0, '#ffb04a'], [1, '#ff9a3c']]); ctx.fillRect(-120, -80, 236, 160);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-120, -80, 236, 22); ctx.fillStyle = '#3a1c0c'; ctx.textAlign = 'center'; ctx.font = '900 46px Inter'; ctx.fillText('DUE', -2, -4); ctx.fillText('TODAY', -2, 46); ctx.restore();
    ctx.restore();
}

// the room behind a close-up: nothing sharp, only light. Amber lamp bokeh screen right, cool window screen left.
function adRoomBokeh(ctx, t, k = 1) {
    ctx.fillStyle = lgr(ctx, 0, 0, W, H, [[0, '#16223c'], [0.5, '#1c2038'], [1, '#2a1c2c']]); ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = rgr(ctx, 1000, 420, 20, 760, [[0, 'rgba(255,176,90,0.5)'], [1, 'rgba(255,176,90,0)']]); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = rgr(ctx, 60, 300, 20, 700, [[0, 'rgba(70,170,200,0.34)'], [1, 'rgba(70,170,200,0)']]); ctx.fillRect(0, 0, W, H);
    const r = rngFrom(88);
    for (let i = 0; i < 26; i++) { const bx = r() * W, by = r() * H * 0.9, br = 30 + r() * 70, warm = bx > 520, ph = r() * 9;
        ctx.fillStyle = col(warm ? '#ffb45a' : '#58c8e0', (0.05 + 0.07 * r()) * k * (0.8 + 0.2 * Math.sin(t * 0.9 + ph)));
        ellipse(ctx, bx + Math.sin(t * 0.3 + ph) * 8, by, br, br); ctx.fill(); }
    ctx.restore();
}

// ---------------------------------------------------------------- a fist closed round a handle (the toothbrush grip)
// Local frame: the handle runs along x through the origin; the wrist leaves toward +y. Draw adFist(..., 'back') first,
// then the object, then adFist(..., 'front') (the four fingers and the thumb, which lie over the handle).
// o: { skin, lx (light side -1/1), flip (mirror in x: thumb toward -x) }. Units: the hand is ~104 wide.
function adFist(ctx, x, y, s, rot, part, o = {}) {
    const S = o.skin || CS_SKIN.theo, gx = (o.lx ?? 0.6) < 0 ? -1 : 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const skin = lgr(ctx, -60 * gx, -40, 60 * gx, 120, [[0, S.light], [0.5, S.base], [1, csMix(S.base, S.dark, 0.4)]]);
    if (part === 'back') {
        // the back of the hand and the wrist
        const p = () => { ctx.beginPath(); ctx.moveTo(-52, -6); ctx.bezierCurveTo(-58, 30, -50, 74, -38, 132); ctx.lineTo(40, 132); ctx.bezierCurveTo(52, 80, 58, 34, 52, -6); ctx.bezierCurveTo(30, -22, -30, -22, -52, -6); ctx.closePath(); };
        p(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = skin; ctx.fill();
        ctx.save(); p(); ctx.clip(); ctx.fillStyle = lgr(ctx, 0, 60, 0, 132, [[0, csA(S.shadow, 0)], [1, csA(S.shadow, 0.4)]]); ctx.fillRect(-70, 40, 140, 100);
        ctx.strokeStyle = csA(S.dark, 0.16); ctx.lineWidth = 2.5; for (const tx of [-28, -9, 10, 28]) { ctx.beginPath(); ctx.moveTo(tx * 0.5, 120); ctx.quadraticCurveTo(tx * 0.9, 60, tx, 14); ctx.stroke(); } ctx.restore();
    } else {
        // thumb: lies along the handle under the fingers, its tip showing on the thumb side
        const th = () => { ctx.beginPath(); ctx.moveTo(-50, 40); ctx.bezierCurveTo(-64, 36, -72, 22, -72, 8); ctx.bezierCurveTo(-72, -8, -58, -12, -50, -4); ctx.bezierCurveTo(-44, 2, -38, 8, -30, 12); ctx.lineTo(-28, 42); ctx.closePath(); };
        th(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = skin; ctx.fill();
        ctx.beginPath(); ctx.ellipse(-62, 4, 6.5, 8, 0.1, 0, TAU); ctx.fillStyle = '#f8ddd0'; ctx.fill(); ctx.strokeStyle = csA(S.dark, 0.55); ctx.lineWidth = 1.6; ctx.stroke();
        // four fingers curled over the handle: knuckle at the top, the tip tucked under
        [[-36, 25, 58, -0.07], [-12, 26, 64, -0.02], [13, 25, 60, 0.03], [36, 22, 50, 0.09]].forEach(([fx, w, L, a], i) => {
            ctx.save(); ctx.translate(fx, -26 + Math.abs(i - 1.5) * 3); ctx.rotate(a);
            ctx.beginPath(); ctx.roundRect(-w / 2, 0, w, L, w / 2); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = lgr(ctx, -w / 2 * gx, 0, w / 2 * gx, 0, [[0, S.light], [0.55, S.base], [1, csMix(S.base, S.dark, 0.35)]]); ctx.fill();
            ctx.fillStyle = csA(S.light, 0.6); ctx.beginPath(); ctx.ellipse(-1, 9, w * 0.3, 6, 0, 0, TAU); ctx.fill();                       // knuckle
            ctx.strokeStyle = csA(S.dark, 0.35); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-w * 0.32, L * 0.5); ctx.quadraticCurveTo(0, L * 0.5 + 4, w * 0.32, L * 0.5); ctx.stroke();   // the fold of the middle joint
            ctx.fillStyle = csA(S.shadow, 0.35); ctx.beginPath(); ctx.roundRect(-w / 2 + 2, L * 0.72, w - 4, L * 0.26, 8); ctx.fill();
            ctx.restore(); });
    }
    ctx.restore();
}
// csArm hand record for a sleeve that ends at the fist's wrist (use with { noHand: true })
function adFistArmH(x, y, s, rot) { const c = Math.cos(rot), sn = Math.sin(rot), cx = x - sn * 150 * s, cy = y + c * 150 * s; return { x: cx - (12 * s * c - 196 * s * sn), y: cy - (12 * s * sn + 196 * s * c), rot, s }; }

// ---------------------------------------------------------------- the classroom chalkboard (shared by the mind world and the real classroom)
// adChalkBoard(ctx, bx, by, bs, o): a landscape board, logical size 2600 x 1400, top-left at (bx, by), scale bs. The equation
// block sits at logical x 960..1560, y 380..1000. o.frame (default 1) draws the wooden frame + chalk tray outside the board.
// adChalkFrame(ctx): THE MATCH FRAME of the cut at 22.059 s - the board filling the whole 1080x1920 frame
//   (= adChalkBoard(ctx, -1300, -90, 1.5)). The mind section ends exactly on it; the classroom section starts exactly on it.
let _adBoard = null;
function adChalkBoard(ctx, bx, by, bs, o = {}) {
    if (!_adBoard) { _adBoard = mkCanvas(2600, 1400); const g = _adBoard.getContext('2d'), r = rngFrom(404);
        g.fillStyle = lgr(g, 0, 0, 2600, 1400, [[0, '#2f6a52'], [1, '#1f4a3c']]); g.fillRect(0, 0, 2600, 1400);
        for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,255,255,${0.02 + 0.035 * r()})`; g.beginPath(); g.ellipse(r() * 2600, r() * 1400, 140 + r() * 320, 40 + r() * 90, -0.3 + r() * 0.5, 0, TAU); g.fill(); }   // old wiped chalk
        for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(255,255,255,${0.03 + 0.07 * r()})`; g.fillRect(r() * 2600, r() * 1400, 1 + r() * 2, 1 + r() * 2); }
        g.fillStyle = 'rgba(255,255,250,0.93)'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
        g.font = '700 104px Inter'; g.fillText('3x + 7 = 22', 960, 520); g.fillText('3x = 15', 960, 730); g.font = '700 116px Inter'; g.fillText('x = ?', 960, 950);
        g.strokeStyle = 'rgba(255,255,250,0.8)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(950, 990); g.quadraticCurveTo(1100, 1004, 1262, 988); g.stroke();
        g.fillStyle = 'rgba(255,255,250,0.5)'; g.font = '600 54px Inter'; g.fillText('Math \u00b7 Thursday', 150, 170); g.fillText('Homework 7 \u2014 due today', 1720, 1290);
        g.strokeStyle = 'rgba(255,255,250,0.45)'; g.lineWidth = 5; g.beginPath(); g.moveTo(140, 196); g.lineTo(660, 190); g.stroke();
        g.strokeStyle = 'rgba(255,240,170,0.6)'; g.lineWidth = 6; g.beginPath(); g.arc(380, 800, 170, 0, TAU); g.moveTo(210, 800); g.lineTo(550, 800); g.moveTo(380, 630); g.lineTo(380, 970); g.stroke();   // a leftover circle diagram
        g.fillStyle = 'rgba(160,220,255,0.6)'; g.font = '600 60px Inter'; g.fillText('a\u00b2 + b\u00b2 = c\u00b2', 1900, 360); }
    ctx.save(); ctx.translate(bx, by); ctx.scale(bs, bs);
    if (o.frame !== 0) { ctx.fillStyle = '#8a5a3a'; ctx.strokeStyle = CS_INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-46, -46, 2692, 1492, 16); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#a87850'; ctx.beginPath(); ctx.roundRect(-70, 1420, 2740, 60, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(900, 1396, 120, 30, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffb45a'; ctx.beginPath(); ctx.roundRect(1080, 1396, 90, 30, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5a5a6a'; ctx.beginPath(); ctx.roundRect(1900, 1380, 200, 46, 10); ctx.fill(); ctx.stroke(); }
    ctx.drawImage(_adBoard, 0, 0); ctx.restore();
}
function adChalkFrame(ctx) { adChalkBoard(ctx, -1300, -90, 1.5, { frame: 0 }); }
