// ============================================================================
// ALZHEIMER'S V2 · the dance, over his shoulder. The camera turns with the couple (the ballroom slides past behind
// her); he is the soft foreground (back of his head, his shoulders, his raised left arm out of frame), she faces us
// over his right shoulder, her left hand resting on his shoulder blade. This is the angle the porcelain couple turns
// to just before they come alive, so the two match.
// ============================================================================
'use strict';
// ---------------------------------------------------------------- his back (local units: the head is ~270 wide, its centre at 0,0)
// o = { x, y, s, rot, t, rim 0..1 }
function azHimBack(ctx, o) {
    const P = AZ_HIM, S = P.skin, suit = P.knit, hc = P.hairCol, INK = '#120c0a', rimK = o.rim ?? 1;
    const RIM = '#ffd49a';
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(o.s, o.s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // ---- the jacket: shoulders, his raised left arm leaving frame left, his right arm going forward round her
    const jacket = c => { c.beginPath(); c.moveTo(-100, 168);
        c.bezierCurveTo(-180, 190, -270, 214, -332, 262);
        c.bezierCurveTo(-430, 246, -580, 214, -800, 196); c.lineTo(-800, 430);
        c.bezierCurveTo(-620, 440, -480, 470, -400, 540); c.lineTo(-420, 1600); c.lineTo(450, 1600);
        c.bezierCurveTo(460, 1200, 470, 1000, 500, 860); c.bezierCurveTo(520, 700, 490, 470, 430, 360);
        c.bezierCurveTo(400, 300, 380, 280, 338, 262); c.bezierCurveTo(270, 214, 180, 190, 100, 168);
        c.bezierCurveTo(60, 158, -60, 158, -100, 168); c.closePath(); };
    jacket(ctx); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = lg(ctx, -420, 0, 500, 0, [[0, ttHex(mix(suit, '#000000', 0.55))], [0.45, ttHex(mix(suit, '#000000', 0.3))], [0.85, suit], [1, ttHex(mix(suit, RIM, 0.2))]]); ctx.fill();
    ctx.save(); jacket(ctx); ctx.clip();
    // shoulders catch the chandeliers; the back falls into shadow toward the waist
    ctx.fillStyle = lg(ctx, 0, 160, 0, 1300, [[0, 'rgba(255,214,160,0.16)'], [0.12, 'rgba(255,214,160,0.04)'], [0.5, 'rgba(0,0,0,0.12)'], [1, 'rgba(0,0,0,0.45)']]); ctx.fillRect(-900, 0, 1500, 1700);
    // the armhole seam of his right sleeve and the centre back seam
    ctx.strokeStyle = 'rgba(8,6,10,0.55)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(318, 272); ctx.bezierCurveTo(300, 380, 330, 520, 400, 640); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-318, 272); ctx.bezierCurveTo(-330, 380, -350, 460, -398, 540); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 196); ctx.lineTo(4, 1600); ctx.stroke();
    // tension folds: his right arm reaches forward round her (folds from the right shoulder blade down toward the centre),
    // his left arm is raised (folds fanning from the left armpit)
    const fold = (x0, y0, cx, cy, x1, y1, w, a) => { ctx.strokeStyle = `rgba(6,4,8,${a})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke();
        ctx.strokeStyle = `rgba(255,220,170,${a * 0.22})`; ctx.lineWidth = w * 0.5; ctx.beginPath(); ctx.moveTo(x0 + 6, y0 - 6); ctx.quadraticCurveTo(cx + 6, cy - 6, x1 + 6, y1 - 6); ctx.stroke(); };
    ctx.filter = 'blur(3px)';
    fold(250, 380, 170, 520, 60, 690, 14, 0.32); fold(300, 470, 220, 610, 110, 800, 12, 0.26); fold(330, 600, 270, 720, 190, 900, 10, 0.2);
    fold(-360, 520, -280, 560, -170, 600, 12, 0.3); fold(-370, 600, -270, 650, -150, 720, 10, 0.22);
    ctx.filter = 'none';
    // backlight: a warm rim down both outer edges
    ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(6px)'; ctx.lineWidth = 22;
    ctx.strokeStyle = `rgba(255,200,130,${0.4 * rimK})`; ctx.beginPath(); ctx.moveTo(338, 262); ctx.bezierCurveTo(400, 300, 520, 640, 500, 860); ctx.stroke();
    ctx.strokeStyle = `rgba(255,200,130,${0.22 * rimK})`; ctx.beginPath(); ctx.moveTo(-100, 168); ctx.bezierCurveTo(-180, 190, -270, 214, -332, 262); ctx.bezierCurveTo(-430, 246, -580, 214, -800, 196); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(100, 168); ctx.bezierCurveTo(180, 190, 270, 214, 338, 262); ctx.stroke();
    ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
    // ---- the neck, the shirt collar, the jacket's collar
    const neck = c => { c.beginPath(); c.moveTo(-66, 40); c.lineTo(-70, 150); c.lineTo(70, 150); c.lineTo(66, 40); c.closePath(); };
    neck(ctx); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = lg(ctx, -70, 0, 70, 0, [[0, ttHex(mix(S.base, S.dark, 0.55))], [0.6, ttHex(mix(S.base, S.dark, 0.25))], [1, S.base]]); ctx.fill();
    ctx.save(); neck(ctx); ctx.clip(); ctx.fillStyle = lg(ctx, 0, 40, 0, 110, [[0, 'rgba(40,20,12,0.55)'], [1, 'rgba(40,20,12,0)']]); ctx.fillRect(-80, 30, 160, 130);
    ctx.strokeStyle = col(S.dark, 0.25); ctx.lineWidth = 4; for (const d of [-24, 24]) { ctx.beginPath(); ctx.moveTo(d, 70); ctx.quadraticCurveTo(d * 1.1, 110, d * 1.25, 150); ctx.stroke(); } ctx.restore();
    const shirt = c => { c.beginPath(); c.moveTo(-82, 150); c.quadraticCurveTo(0, 116, 82, 150); c.lineTo(88, 182); c.quadraticCurveTo(0, 154, -88, 182); c.closePath(); };
    shirt(ctx); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = lg(ctx, -80, 0, 80, 0, [[0, '#a8a296'], [0.6, '#dcd6ca'], [1, P.shirt]]); ctx.fill();
    const coll = c => { c.beginPath(); c.moveTo(-96, 168); c.quadraticCurveTo(0, 140, 96, 168); c.lineTo(104, 206); c.quadraticCurveTo(0, 184, -104, 206); c.closePath(); };
    coll(ctx); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = lg(ctx, -100, 0, 100, 0, [[0, ttHex(mix(suit, '#000000', 0.5))], [0.7, ttHex(mix(suit, '#000000', 0.2))], [1, ttHex(mix(suit, RIM, 0.25))]]); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,170,0.22)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-90, 168); ctx.quadraticCurveTo(0, 142, 90, 168); ctx.stroke();
    // ---- ears (backs of the ears; the lit one glows warm where the light comes through)
    for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 128, -4); ctx.rotate(sd * 0.18);
        ctx.beginPath(); ctx.ellipse(sd * 8, 0, 24, 48, 0, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
        ctx.fillStyle = lg(ctx, -24 * sd, 0, 24 * sd, 0, [[0, ttHex(mix(S.base, S.dark, 0.5))], [1, sd > 0 ? ttHex(mix(S.base, '#ff9a70', 0.35)) : S.base]]); ctx.fill();
        ctx.strokeStyle = col(S.dark, 0.45); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sd * 2, 0, 30, -1.1, 1.1); ctx.stroke(); ctx.restore(); }
    // ---- the head: short back and sides, combed down from the crown, tapering into the nape
    const head = c => { c.beginPath(); c.ellipse(0, -24, 134, 160, 0, 0, TAU); };
    head(ctx); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.save(); head(ctx); ctx.clip();
    ctx.fillStyle = lg(ctx, -130, 0, 130, 0, [[0, ttHex(mix(S.base, S.dark, 0.5))], [1, S.base]]); ctx.fillRect(-140, -200, 280, 360);   // the nape's skin
    const hairShape = c => { c.beginPath(); c.moveTo(-140, -200); c.lineTo(140, -200); c.lineTo(140, 56); c.bezierCurveTo(100, 92, 60, 100, 0, 104); c.bezierCurveTo(-60, 100, -100, 92, -140, 56); c.closePath(); };
    hairShape(ctx); ctx.fillStyle = lg(ctx, -120, -150, 110, 80, [[0, ttHex(mix(hc, '#000000', 0.3))], [0.55, hc], [1, ttHex(mix(hc, '#000000', 0.45))]]); ctx.fill();
    // the taper: hair fading into the nape
    ctx.fillStyle = lg(ctx, 0, 70, 0, 128, [[0, col(hc, 0.75)], [1, col(hc, 0)]]); ctx.beginPath(); ctx.moveTo(-140, 50); ctx.bezierCurveTo(-100, 92, -60, 100, 0, 104); ctx.bezierCurveTo(60, 100, 100, 92, 140, 50); ctx.lineTo(140, 140); ctx.lineTo(-140, 140); ctx.closePath(); ctx.fill();
    // strands: from the crown whorl outward and down
    ctx.save(); hairShape(ctx); ctx.clip(); const r = rngFrom(919), cw = [18, -112];
    for (let i = 0; i < 150; i++) { const a = r() * TAU, L = 120 + r() * 150, sw = 0.9 + r() * 0.3, x0 = cw[0] + Math.cos(a) * 10, y0 = cw[1] + Math.sin(a) * 10;
        const mx = cw[0] + Math.cos(a + sw * 0.5) * L * 0.55, my = cw[1] + Math.sin(a + sw * 0.5) * L * 0.55 + L * 0.25, ex = cw[0] + Math.cos(a + sw * 0.8) * L, ey = cw[1] + Math.sin(a + sw * 0.8) * L + L * 0.55;
        ctx.strokeStyle = r() < 0.45 ? col(mix(hc, '#ffd8a8', 0.3), 0.07 + r() * 0.07) : col(mix(hc, '#000000', 0.5), 0.12 + r() * 0.12); ctx.lineWidth = 1.5 + r() * 2.5;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke(); }
    // sheen on the crown (the chandeliers), the backlit rim on her side
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 50, -120, 4, 90, [[0, 'rgba(255,214,160,0.3)'], [1, 'rgba(255,214,160,0)']]); ctx.fillRect(-140, -200, 280, 300); ctx.restore();
    ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(5px)'; ctx.strokeStyle = `rgba(255,200,130,${0.55 * rimK})`; ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(0, -24, 134, 160, 0, -1.6, 0.7); ctx.stroke();
    ctx.strokeStyle = `rgba(255,200,130,${0.25 * rimK})`; ctx.beginPath(); ctx.ellipse(0, -24, 134, 160, 0, 2.6, 4.2); ctx.stroke(); ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
    ctx.restore();
}
// his head and shoulders as a point list for the cast shadow of her hand (local units)
const AZ_HB_SHOULDER_R = [338, 262];

// ---------------------------------------------------------------- the over-the-shoulder dance
// o = { t, k (group scale), gx, gy (screen position of his head centre), ef (her face), sway, rise, hairLag, lt }
function azDanceOTS(ctx, o) {
    const t = o.t, k = o.k, sw = o.sway || 0, rs = o.rise || 0;
    // the composition at k = 1: his head centre at (0,0) of the group; her head centre at (+395, -10); he is nearer (bigger)
    const sHim = 1.5 * k, sHer = 1.2 * k;
    const G = (x, y) => [o.gx + x * k, o.gy + y * k];
    const hm = G(-14 * sw, -6 * rs), hf = G(395 + 10 * sw, -10 - 9 * rs);
    // her torso origin: the head sits ~300 units above it (ttFace's hx/hy, roll and yaw shift it a little)
    const ef = o.ef, her = { P: AZ_YOUNG, ex: Object.assign({}, ef, { hairLag: o.hairLag || 0 }), Lt: o.Lt || Object.assign({}, AZ_LT.goldL, { k: 0.86 }), t, s: sHer, twist: -0.16, lean: -0.03 + 0.012 * sw, armL: null };
    her.x = hf[0] - ((ef.roll || 0) * 70 + (ef.yaw || 0) * 40) * sHer; her.y = hf[1] + 300 * sHer;
    // her left hand on his right shoulder blade: a screen point on his jacket, converted to her torso units
    const hmS = (lx, ly) => [hm[0] + lx * sHim, hm[1] + ly * sHim];
    const hand = st2Inv(her, ...hmS(300, 292)), elbow = st2Inv(her, ...hmS(452, 436));
    // (the rig's armR is the screen-right arm: her left)
    her.armR = { hand, elbow, ang: 2.62, noCap: true, sleeve: AZ_YOUNG.sleeve, custom: (c, g) => {
        const s_ = 0.92, rot = g.ang + Math.PI / 2, ox = g.wx + Math.cos(g.ang) * 112 * s_, oy = g.wy + Math.sin(g.ang) * 112 * s_;
        // the shadow her hand casts on his jacket, then the hand (a left hand: the right hand mirrored)
        c.save(); c.translate(ox + 10, oy + 16); c.rotate(rot); c.scale(-s_, s_); c.filter = 'blur(7px)'; azHandBack(c, { x: 0, y: 0, s: 1, rot: 0, grip: 0.42, sil: 'rgba(10,6,4,0.5)', armLen: 150 }); c.filter = 'none'; c.restore();
        c.save(); c.translate(ox, oy); c.rotate(rot); c.scale(-s_, s_); azHandBack(c, { x: 0, y: 0, s: 1, rot: 0, grip: 0.42, spread: -0.3, skin: AZ_SKIN.young, young: true, lx: 0.6, armLen: 150, tcurl: 0.3, tang: 0.25, warm: 0.4, t }); c.restore(); } };
    // painter's order: her (body, head), his back (soft: he is nearer than the focus), her arm over his shoulder
    stFig(ctx, Object.assign({}, her, { pass: 'body' }));
    const blurD = o.blur ?? 3;
    soft(ctx, 'himBack', blurD, x => azHimBack(x, { x: hm[0], y: hm[1], s: sHim, rot: 0.05 + 0.02 * sw, t, rim: 1 }));
    stFig(ctx, Object.assign({}, her, { pass: 'arms' }));
    return { hm, hf, sHim, sHer };
}

// ---------------------------------------------------------------- Mom from behind (the over-the-shoulder shots on her daughter)
// silver hair drawn back into a low bun, the dusty-rose cardigan over a cream blouse. o = { x, y, s, rot, t, rim, Lt }
function azMomBack(ctx, o) {
    const P = AZ_MOM, S = P.skin, kn = P.knit, hc = P.hairCol, INK = '#16100e', rimC = o.rimC || '220,232,250', rimK = o.rim ?? 1;
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(o.s, o.s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // ---- the cardigan: narrow, soft, rounded shoulders
    const body = c => { c.beginPath(); c.moveTo(-86, 150); c.bezierCurveTo(-170, 170, -250, 200, -290, 260); c.bezierCurveTo(-330, 320, -340, 420, -350, 1600); c.lineTo(350, 1600);
        c.bezierCurveTo(340, 420, 330, 320, 290, 260); c.bezierCurveTo(250, 200, 170, 170, 86, 150); c.bezierCurveTo(50, 142, -50, 142, -86, 150); c.closePath(); };
    body(ctx); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = lg(ctx, -350, 0, 350, 0, [[0, ttHex(mix(kn, '#000000', 0.45))], [0.55, ttHex(mix(kn, '#000000', 0.22))], [1, ttHex(mix(kn, '#ffffff', 0.08))]]); ctx.fill();
    ctx.save(); body(ctx); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, 150, 0, 1300, [[0, 'rgba(230,236,250,0.12)'], [0.4, 'rgba(0,0,0,0.08)'], [1, 'rgba(0,0,0,0.42)']]); ctx.fillRect(-400, 100, 800, 1600);
    // knit: fine vertical ribs, a raglan seam from each side of the neck
    ctx.strokeStyle = 'rgba(40,20,24,0.12)'; ctx.lineWidth = 3; for (let x = -340; x < 350; x += 16) { ctx.beginPath(); ctx.moveTo(x, 160); ctx.quadraticCurveTo(x * 1.04, 700, x * 1.06, 1600); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(30,14,18,0.35)'; ctx.lineWidth = 4; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 80, 156); ctx.quadraticCurveTo(sd * 170, 260, sd * 280, 330); ctx.stroke(); }
    ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(6px)'; ctx.lineWidth = 20; ctx.strokeStyle = `rgba(${rimC},${0.32 * rimK})`;
    ctx.beginPath(); ctx.moveTo(86, 150); ctx.bezierCurveTo(170, 170, 250, 200, 290, 260); ctx.bezierCurveTo(330, 320, 340, 420, 345, 900); ctx.stroke(); ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
    // ---- neck and the blouse's collar
    const neck = c => { c.beginPath(); c.moveTo(-56, 40); c.lineTo(-60, 150); c.lineTo(60, 150); c.lineTo(56, 40); c.closePath(); };
    neck(ctx); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = lg(ctx, -60, 0, 60, 0, [[0, ttHex(mix(S.base, S.dark, 0.5))], [1, ttHex(mix(S.base, S.dark, 0.1))]]); ctx.fill();
    const coll = c => { c.beginPath(); c.moveTo(-84, 132); c.quadraticCurveTo(0, 108, 84, 132); c.lineTo(92, 166); c.quadraticCurveTo(0, 146, -92, 166); c.closePath(); };
    coll(ctx); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = lg(ctx, -90, 0, 90, 0, [[0, '#a8a090'], [0.6, '#d8d0c0'], [1, P.blouse || '#efe6d6']]); ctx.fill();
    // ---- the head: silver hair swept back into a bun; a little skin at the nape and the ears' rims
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 122, 14, 18, 36, sd * 0.2, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = ttHex(mix(S.base, S.dark, sd < 0 ? 0.45 : 0.15)); ctx.fill(); }
    const head = c => { c.beginPath(); c.ellipse(0, -30, 126, 150, 0, 0, TAU); };
    head(ctx); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.save(); head(ctx); ctx.clip();
    ctx.fillStyle = lg(ctx, -120, 0, 120, 0, [[0, ttHex(mix(S.base, S.dark, 0.5))], [1, S.base]]); ctx.fillRect(-140, -200, 280, 340);
    const hs = c => { c.beginPath(); c.moveTo(-140, -200); c.lineTo(140, -200); c.lineTo(140, 50); c.bezierCurveTo(100, 86, 50, 96, 0, 98); c.bezierCurveTo(-50, 96, -100, 86, -140, 50); c.closePath(); };
    hs(ctx); ctx.fillStyle = lg(ctx, -126, 0, 126, 0, [[0, '#6e6c74'], [0.35, '#9a98a0'], [0.75, '#bdbbc2'], [1, '#d2d0d6']]); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -180, 0, 100, [[0, 'rgba(255,255,255,0.08)'], [0.6, 'rgba(0,0,0,0)'], [1, 'rgba(20,18,24,0.3)']]); ctx.fill();
    // soft waves: from the crown down and in toward the low bun
    ctx.save(); hs(ctx); ctx.clip(); const r = rngFrom(921), bn = [4, 52];
    for (let i = 0; i < 120; i++) { const a = -Math.PI + 0.15 + r() * (Math.PI - 0.3), x0 = Math.cos(a) * 130, y0 = -30 + Math.sin(a) * 154, L = 90 + r() * 110;
        const ex = x0 * (0.55 + r() * 0.15), ey = y0 + L, mx = x0 * 0.96 + (r() - 0.5) * 10, my = y0 + L * 0.5;
        ctx.strokeStyle = r() < 0.5 ? `rgba(255,255,255,${0.05 + r() * 0.07})` : `rgba(50,48,56,${0.06 + r() * 0.08})`; ctx.lineWidth = 2 + r() * 3;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, 40, -120, 4, 120, [[0, 'rgba(240,246,255,0.18)'], [1, 'rgba(240,246,255,0)']]); ctx.fillRect(-140, -200, 280, 300);
    ctx.restore(); ctx.restore();
    // the bun: a low chignon of twisted hanks (strands follow each twist; no target-like rings)
    ctx.save(); ctx.translate(4, 52);
    ctx.save(); ctx.filter = 'blur(6px)'; ctx.fillStyle = 'rgba(24,20,28,0.32)'; ctx.beginPath(); ctx.ellipse(2, 12, 62, 44, 0, 0, TAU); ctx.fill(); ctx.restore();
    const bunP = c => { c.beginPath(); c.moveTo(-58, 2); c.bezierCurveTo(-60, -30, -30, -44, 2, -42); c.bezierCurveTo(36, -44, 60, -26, 58, 4); c.bezierCurveTo(56, 30, 30, 44, 0, 42); c.bezierCurveTo(-30, 44, -56, 30, -58, 2); c.closePath(); };
    bunP(ctx); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, -44, 0, 44, [[0, ttHex(mix(hc, '#ffffff', 0.12))], [0.5, ttHex(mix(hc, '#000000', 0.08))], [1, ttHex(mix(hc, '#000000', 0.4))]]); ctx.fill();
    ctx.save(); bunP(ctx); ctx.clip(); ctx.lineCap = 'round';
    const hanks = [[-20, -14, 40, 26, -0.35, -2.9, 0.1], [20, -10, 40, 26, 0.3, -0.1, 2.9], [-4, 18, 50, 22, -0.05, 0.1, 3.0]], rb = rngFrom(377);
    for (const [hx, hy, rx, ry, rot, a0, a1] of hanks) {
        ctx.save(); ctx.translate(hx, hy); ctx.rotate(rot);
        const arc = (dr, lw, ss) => { ctx.strokeStyle = ss; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(0, 0, Math.max(2, rx + dr), Math.max(2, ry + dr), 0, a0, a1, a1 < a0); ctx.stroke(); };
        arc(0, 24, lg(ctx, 0, -ry - 12, 0, ry + 12, [[0, ttHex(mix(hc, '#ffffff', 0.2))], [0.55, hc], [1, ttHex(mix(hc, '#000000', 0.3))]]));
        arc(-12, 2.4, 'rgba(36,32,40,0.35)'); arc(12, 2.4, 'rgba(36,32,40,0.3)');
        for (let k = 0; k < 12; k++) arc((rb() - 0.5) * 20, 1 + rb() * 1.6, rb() < 0.45 ? `rgba(255,255,255,${0.06 + rb() * 0.08})` : `rgba(40,36,46,${0.08 + rb() * 0.1})`);
        ctx.restore(); }
    ctx.fillStyle = rg(ctx, -16, -24, 2, 40, [[0, 'rgba(240,244,255,0.14)'], [1, 'rgba(240,244,255,0)']]); ctx.fillRect(-60, -50, 120, 100);
    ctx.restore();
    // two pins: a dark bobby pin and the gold-headed hairpin
    ctx.strokeStyle = 'rgba(40,36,40,0.7)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-44, -18); ctx.lineTo(-22, -30); ctx.stroke();
    ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.ellipse(38, -26, 6, 3.5, -0.6, 0, TAU); ctx.fill(); ctx.restore();   // a hairpin's gold head
    ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(5px)'; ctx.strokeStyle = `rgba(${rimC},${0.45 * rimK})`; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(0, -30, 126, 150, 0, -1.5, 0.8); ctx.stroke(); ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
}

// ---------------------------------------------------------------- the wedding portrait (the photograph on the sideboard comes alive)
function azBouquet2(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#4e6e34'; for (let k = 0; k < 11; k++) { const a = -Math.PI / 2 + (k - 5) * 0.3; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 100, 24 + Math.sin(a) * 62, 42, 14, a, 0, TAU); ctx.fill(); }
    const r = rngFrom(3); for (let k = 0; k < 15; k++) { const a = r() * TAU, R = r() * 84, px = Math.cos(a) * R, py = Math.sin(a) * R * 0.62 - 10, s_ = 24 + r() * 11, c = ['#ffffff', '#f8dce2', '#f0c4ce', '#fff4f0'][k % 4];
        ctx.fillStyle = 'rgba(60,30,30,0.25)'; ctx.beginPath(); ctx.ellipse(px + 3, py + 5, s_, s_ * 0.9, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(px, py, s_, s_ * 0.9, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(170,110,120,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, s_ * 0.55, 0.3, 4.6); ctx.stroke(); ctx.beginPath(); ctx.arc(px + 2, py, s_ * 0.25, 2, 6); ctx.stroke(); }
    ctx.restore();
}
// the portrait at frame size. tl: the scene's own clock (it stands still while it is a photograph); live 0..1
const AZ_WED_B = [[5.885, { smile: 0.5, cheek: 0.44, squint: 0.14, open: 0.9, browUp: 0.2, lookX: 0.04, lookY: 0, yaw: -0.08, roll: -0.09, shut: 1, jaw: 0 }],
    [6.2, { smile: 0.64, cheek: 0.58, squint: 0.3, shut: 0.55, jaw: 0.05, lookX: -0.42, lookY: -0.12, yaw: -0.26, roll: -0.12 }], [6.6, { smile: 0.6, jaw: 0.03 }], [7.4, {}]];
const AZ_WED_H = [[5.885, { smile: 0.46, cheek: 0.4, open: 0.88, browUp: 0.14, lookX: -0.04, yaw: 0.1, roll: 0.05, shut: 1, squint: 0.1 }],
    [6.12, {}], [6.42, { lookX: 0.46, yaw: 0.26, roll: 0.08, smile: 0.56, cheek: 0.5, squint: 0.24, browUp: 0.2 }], [7.4, {}]];
function azWeddingScene(x, tl, live) {
    soft(x, 'wedbg', 4, y => { y.save(); y.translate(540, 900); y.scale(1.1, 1.1); y.translate(-540, -900); azArch(y, tl, {}); y.restore(); });
    const eb = azWithBlink(azAct(AZ_WED_B, tl), tl, [6.02]), eh = azAct(AZ_WED_H, tl);
    const veil = 0.6 * live * Math.sin(tl * 2.3);
    // a head-and-shoulders portrait: he stands a little behind her shoulder, she holds the bouquet low in both hands
    stFig(x, { P: AZ_HIM, ex: eh, Lt: AZ_LT.rose, t: tl, x: 320, y: 1090, s: 1.36, twist: 0.24, lean: 0.03, armR: null });
    stFig(x, { P: AZ_BRIDE, ex: Object.assign({}, eb, { hairLag: veil }), Lt: AZ_LT.roseL, t: tl, x: 750, y: 1150, s: 1.28, twist: -0.2, lean: -0.04,
        armL: { hand: [-60, 470], elbow: [-250, 360], ang: 0.2, curl: [0.7, 0.75, 0.8, 0.8], tcurl: 0.6 }, armR: { hand: [60, 480], elbow: [240, 370], ang: Math.PI - 0.2, curl: [0.7, 0.75, 0.8, 0.8], tcurl: 0.6 } });
    azBouquet2(x, 750, 1150 + 1.28 * 470, 1.7);
    if (live > 0) { x.save(); x.globalAlpha = live; azPetals(x, tl, 36, 61, ['#ffd8e0', '#ffffff', '#f4b8c8', '#fff0f4'], [-100, -300, W + 200, H + 400], { fall: 170, drift: 34, size: 10, a: 0.9 }); x.restore(); }
    glow(x, 540, 300, 800, '#fff0e0', 0.14);
}
// a gilt frame (outer w x h around the photo), ornate corners, an inner dark slip
function azGiltFrame(ctx, x, y, w, h, b) {
    ctx.save(); ctx.translate(x, y);
    const o = [-w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b];
    ctx.fillStyle = 'rgba(10,8,6,0.45)'; ctx.filter = `blur(${b * 0.5}px)`; ctx.fillRect(o[0] + b * 0.3, o[1] + b * 0.5, o[2], o[3]); ctx.filter = 'none';
    ctx.beginPath(); ctx.rect(...o); ctx.rect(-w / 2, -h / 2, w, h); ctx.fillStyle = lg(ctx, o[0], o[1], o[0] + o[2], o[1] + o[3], [[0, '#f6dc8e'], [0.3, '#b8862c'], [0.55, '#e8c066'], [0.8, '#8a5e1a'], [1, '#d4a84a']]); ctx.fill('evenodd');
    // mouldings: bevel lines, a bead run, rosettes at the corners
    ctx.strokeStyle = 'rgba(90,56,12,0.7)'; ctx.lineWidth = 2; for (const k of [0.18, 0.55, 0.82]) { const d = b * k; ctx.strokeRect(-w / 2 - b + d, -h / 2 - b + d, w + 2 * (b - d), h + 2 * (b - d)); }
    ctx.strokeStyle = 'rgba(255,240,190,0.55)'; ctx.lineWidth = 1.4; { const d = b * 0.2; ctx.strokeRect(-w / 2 - b + d + 1.5, -h / 2 - b + d + 1.5, w + 2 * (b - d), h + 2 * (b - d)); }
    ctx.fillStyle = 'rgba(255,236,170,0.7)'; const bd = b * 0.68, n = Math.round((w + h) / 14);
    for (let i = 0; i < n; i++) { const u = i / n, per = 2 * (w + h + 4 * b - 4 * bd), s_ = u * per, W_ = w + 2 * (b - bd), H_ = h + 2 * (b - bd); let px, py;
        if (s_ < W_) { px = -W_ / 2 + s_; py = -H_ / 2; } else if (s_ < W_ + H_) { px = W_ / 2; py = -H_ / 2 + s_ - W_; } else if (s_ < 2 * W_ + H_) { px = W_ / 2 - (s_ - W_ - H_); py = H_ / 2; } else { px = -W_ / 2; py = H_ / 2 - (s_ - 2 * W_ - H_); }
        ctx.beginPath(); ctx.arc(px, py, b * 0.06, 0, TAU); ctx.fill(); }
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const cx = sx * (w / 2 + b * 0.5), cy = sy * (h / 2 + b * 0.5); ctx.fillStyle = rg(ctx, cx - b * 0.1, cy - b * 0.1, 1, b * 0.5, [[0, '#fff2c0'], [0.5, '#d8a848'], [1, '#7a5016']]);
        for (let k = 0; k < 6; k++) { const a = k * TAU / 6; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * b * 0.2, cy + Math.sin(a) * b * 0.2, b * 0.2, b * 0.11, a, 0, TAU); ctx.fill(); } ctx.fillStyle = '#fff0b8'; ctx.beginPath(); ctx.arc(cx, cy, b * 0.1, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#2a1c10'; ctx.beginPath(); ctx.rect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12); ctx.rect(-w / 2, -h / 2, w, h); ctx.fill('evenodd');
    ctx.restore();
}

// ---------------------------------------------------------------- the baby's hand closing round her finger (drawn in the finger's hand space)
// c: the context in her hand's local space; ch: her index finger's chain; gr 0..1 (open, reaching -> wrapped); anchor: the
// sleeve's opening at the swaddle (local); pass 'under' (forearm + palm, behind her finger) | 'over' (the little fingers)
function azBabyHand(c, ch, gr, anchor, pass) {
    const S = AZ_SKIN.baby, INK = 'rgba(110,60,50,0.85)', pip = ch[1], dip = ch[2], cx = lerp(pip[0], dip[0], 0.45), cy = lerp(pip[1], dip[1], 0.45);
    const d = azbNorm([dip[0] - pip[0], dip[1] - pip[1], 0]), n0 = [-d[1], d[0]], sgn = (anchor[0] - cx) * n0[0] + (anchor[1] - cy) * n0[1] > 0 ? 1 : -1, n = [n0[0] * sgn, n0[1] * sgn];
    // the palm sits under her finger (toward the swaddle), rising to it as the hand reaches
    const reach = clamp(gr * 2), pc = [cx + n[0] * lerp(70, 24, reach), cy + n[1] * lerp(70, 24, reach)];
    const skin = (x0, y0, r0, x1, y1, r1) => { c.fillStyle = INK; b5Cap(c, x0, y0, r0, x1, y1, r1, 2.2); c.fill(); c.fillStyle = lg(c, x0, y0, x1, y1, [[0, S.base], [1, S.light]]); b5Cap(c, x0, y0, r0, x1, y1, r1); c.fill(); };
    if (pass === 'under') {
        // the sleeve (soft pink knit) from the swaddle, the wrist, the palm
        const wr = [pc[0] + n[0] * 26, pc[1] + n[1] * 26];
        c.fillStyle = 'rgba(120,80,80,0.8)'; b5Cap(c, anchor[0], anchor[1], 22, wr[0] + n[0] * 8, wr[1] + n[1] * 8, 17, 2); c.fill();
        const se = [wr[0] + n[0] * 8, wr[1] + n[1] * 8], sl = Math.hypot(se[0] - anchor[0], se[1] - anchor[1]), sd = [(se[0] - anchor[0]) / sl, (se[1] - anchor[1]) / sl], sn = [-sd[1], sd[0]];
        c.fillStyle = lg(c, anchor[0] + sn[0] * 22, anchor[1] + sn[1] * 22, anchor[0] - sn[0] * 22, anchor[1] - sn[1] * 22, [[0, '#d6a2ae'], [0.45, '#f2ccd4'], [0.7, '#f8dce2'], [1, '#e2b4be']]); b5Cap(c, anchor[0], anchor[1], 22, se[0], se[1], 17); c.fill();
        // soft knit folds across the sleeve, and a ribbed cuff at the wrist
        c.save(); b5Cap(c, anchor[0], anchor[1], 22, se[0], se[1], 17); c.clip(); c.lineCap = 'round';
        for (const [u, k] of [[0.3, 1], [0.48, -1], [0.62, 1]]) { const px = lerp(anchor[0], se[0], u), py = lerp(anchor[1], se[1], u); c.strokeStyle = 'rgba(150,90,104,0.35)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(px + sn[0] * 20, py + sn[1] * 20); c.quadraticCurveTo(px + sd[0] * 7 * k, py + sd[1] * 7 * k, px - sn[0] * 14, py - sn[1] * 14); c.stroke(); }
        const cu0 = [lerp(anchor[0], se[0], 0.8), lerp(anchor[1], se[1], 0.8)];
        c.fillStyle = '#f6d6dc'; c.beginPath(); c.moveTo(cu0[0] + sn[0] * 30, cu0[1] + sn[1] * 30); c.lineTo(cu0[0] - sn[0] * 30, cu0[1] - sn[1] * 30); c.lineTo(se[0] - sn[0] * 30 + sd[0] * 30, se[1] - sn[1] * 30 + sd[1] * 30); c.lineTo(se[0] + sn[0] * 30 + sd[0] * 30, se[1] + sn[1] * 30 + sd[1] * 30); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(170,110,124,0.45)'; c.lineWidth = 1.6; for (let k = -3; k <= 3; k++) { const ox = sn[0] * k * 5.5, oy = sn[1] * k * 5.5; c.beginPath(); c.moveTo(cu0[0] + ox, cu0[1] + oy); c.lineTo(se[0] + sd[0] * 20 + ox, se[1] + sd[1] * 20 + oy); c.stroke(); }
        c.strokeStyle = 'rgba(150,90,104,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(cu0[0] + sn[0] * 30, cu0[1] + sn[1] * 30); c.lineTo(cu0[0] - sn[0] * 30, cu0[1] - sn[1] * 30); c.stroke();
        c.restore();
        skin(wr[0], wr[1], 13, pc[0], pc[1], 17);
        c.fillStyle = INK; c.beginPath(); c.ellipse(pc[0], pc[1], 23, 19, Math.atan2(d[1], d[0]), 0, TAU); c.fill();
        c.fillStyle = rg(c, pc[0] - 4, pc[1] - 4, 2, 24, [[0, S.light], [1, S.base]]); c.beginPath(); c.ellipse(pc[0], pc[1], 21, 17, Math.atan2(d[1], d[0]), 0, TAU); c.fill();
        // the thumb along the near side
        skin(pc[0] - d[0] * 16, pc[1] - d[1] * 16, 7, pc[0] - d[0] * 22 - n[0] * lerp(-4, 14, gr), pc[1] - d[1] * 22 - n[1] * lerp(-4, 14, gr), 6);
        return;
    }
    // four tiny fingers: splayed toward her finger while reaching, then curled over it (their tips past its far edge)
    for (let k = 0; k < 4; k++) { const off = (k - 1.5) * 10.5, bx = pc[0] + d[0] * off - n[0] * 12, by = pc[1] + d[1] * off - n[1] * 12;
        const openTip = [bx + d[0] * off * 0.5 - n[0] * 22, by + d[1] * off * 0.5 - n[1] * 22], wrapTip = [cx + d[0] * off - n[0] * (14 - Math.abs(k - 1.5) * 1.5), cy + d[1] * off - n[1] * (14 - Math.abs(k - 1.5) * 1.5)];
        const tip = [lerp(openTip[0], wrapTip[0], gr), lerp(openTip[1], wrapTip[1], gr)];
        skin(bx, by, 6.2, tip[0], tip[1], 5.4);
        if (gr > 0.6) { c.strokeStyle = col(S.dark, 0.3 * (gr - 0.6) / 0.4); c.lineWidth = 1.2; c.beginPath(); c.moveTo(lerp(bx, tip[0], 0.55) - d[0] * 4, lerp(by, tip[1], 0.55) - d[1] * 4); c.lineTo(lerp(bx, tip[0], 0.55) + d[0] * 4, lerp(by, tip[1], 0.55) + d[1] * 4); c.stroke(); }
        c.fillStyle = 'rgba(255,240,236,0.8)'; c.beginPath(); c.arc(tip[0] - n[0] * 1.5, tip[1] - n[1] * 1.5, 2, 0, TAU); c.fill(); }
}
