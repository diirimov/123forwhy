// ============================================================================
// COVID-19 · V4 full film, part A (14.545 – 25.455): the empty street, the window at night, the first symptoms, the
// loss of smell. Shared helpers for the later parts sit at the top (blur layers, the palm on glass, breath fog, the mug).
// ============================================================================
'use strict';
CV2_POSES.press = { f: [0.03, 0.03, 0.05, 0.07], sp: 0.3, th: { abd: 0.6, opp: 0.02, flex: 0.05 } };   // a palm flat on glass

// a layer drawn under the current transform and blurred by px (a rack focus; a continuous blur, unlike soft())
function cvBlurLayer(ctx, key, px, fn, alpha = 1) {
    if (px < 0.5) { fn(ctx); return; }
    const d = px > 10 ? 2 : 1, w = Math.ceil(W / d), h = Math.ceil(H / d), c = pooled('cvbl' + key, w, h), x = c.getContext('2d'), M = ctx.getTransform();
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.filter = 'none'; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    x.setTransform(M.a / d, M.b / d, M.c / d, M.d / d, M.e / d, M.f / d); fn(x);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha; ctx.filter = `blur(${px.toFixed(2)}px)`; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, 0, 0, w, h, 0, 0, W, H); ctx.restore();
}
// the music's stop: everything at and after t0 holds the frame at t0 (total stillness)
function cvHold(t, t0, t1) { return t >= t0 && t < t1 ? t0 : t; }
// a damped wobble after an event (a body's follow-through)
function cvKick(t, t0, f = 9, d = 0.16) { return t < t0 ? 0 : Math.exp(-(t - t0) / d) * Math.sin((t - t0) * f * TAU / 2.6); }
// a soft breath fog on glass: grows on the exhale, fades on the inhale
function cvFog(ctx, x, y, rx, ry, k, col_ = '#e8eef4') {
    if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
    ctx.fillStyle = rg(ctx, 0, 0, 2, rx, [[0, col(col_, 0.34 * k)], [0.55, col(col_, 0.2 * k)], [1, col(col_, 0)]]); ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill();
    // droplet speckle in the denser middle
    const r = rngFrom(Math.round(x * 3 + y)); ctx.fillStyle = col('#ffffff', 0.22 * k); for (let i = 0; i < 40; i++) { const a = r() * TAU, d = Math.sqrt(r()) * rx * 0.7; ellipse(ctx, Math.cos(a) * d, Math.sin(a) * d, 1.6, 1.6); ctx.fill(); }
    ctx.restore();
}
// a hand flat against glass, the palm toward the lens (the fingertips and the heel of the hand blanch where they press;
// a warm fog halo forms round it). Returns cvHand2's points.
function cvPalmGlass(ctx, x, y, s, rot, side, P, Lt, o = {}) {
    const press = o.press ?? 1, child = !!P.child;
    if (o.halo !== false) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = rg(ctx, 0, -110 * s, 10, 230 * s, [[0, col('#f4f0ea', 0.16 * press)], [0.7, col('#f4f0ea', 0.1 * press)], [1, col('#f4f0ea', 0)]]); ctx.beginPath(); ctx.ellipse(0, -110 * s, 190 * s, 250 * s, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    const pose = o.pose || { poseA: 'press', poseB: 'relaxed', k: o.curl ?? 0 };
    const h = cvHand2(ctx, x, y, s, rot, side, P.skin, Lt, Object.assign({ roll: Math.PI, child, size: o.size ?? 1 }, pose));
    // the pressed pads: pale, flattened ovals at each fingertip, the palm's heel and the thumb's ball
    if (press > 0.05 && h && h.tips) { ctx.save(); const pale = mix(P.skin.base, '#fff4ec', 0.5);
        for (const p of h.tips.concat([h.thumbTip])) { ctx.fillStyle = rg(ctx, p[0], p[1], 1, 22 * s, [[0, col(pale, 0.55 * press)], [1, col(pale, 0)]]); ellipse(ctx, p[0], p[1], 20 * s, 22 * s); ctx.fill(); }
        const pc = [x + Math.sin(rot) * 70 * s * side, y - Math.cos(rot) * 70 * s]; ctx.fillStyle = rg(ctx, pc[0], pc[1], 4, 70 * s, [[0, col(pale, 0.35 * press)], [1, col(pale, 0)]]); ellipse(ctx, pc[0], pc[1], 70 * s, 60 * s); ctx.fill(); ctx.restore(); }
    return h;
}
// a ceramic mug in place of the takeaway cup (cv2CupHold draws cv2Cup with o.cup): the same footprint, so a hand
// wraps it the same way; the handle on the far side, coffee inside, glaze highlights
{ const _cup0 = cv2Cup; cv2Cup = function (ctx, x, y, s, rot, Lt, o = {}) {
    if (!o.mug) return _cup0(ctx, x, y, s, rot, Lt, o);
    const lx = Lt.x ?? 0.5, w = 74 * s, h = 120 * s, tk = TT_INK, mc = o.mug === true ? '#c8603e' : o.mug, ry = w * 0.5 * (o.top ?? 0.22);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    // the handle (beyond the far side)
    ctx.strokeStyle = tk; ctx.lineWidth = 2 + h * 0.16; ctx.beginPath(); ctx.moveTo(w * 0.48, -h * 0.28); ctx.bezierCurveTo(w * 0.95, -h * 0.3, w * 0.95, h * 0.22, w * 0.46, h * 0.2); ctx.stroke();
    ctx.strokeStyle = col(_dk(mc, 0.18)); ctx.lineWidth = h * 0.16; ctx.stroke();
    ctx.strokeStyle = col(_lt(mc, 0.25), 0.5); ctx.lineWidth = h * 0.04; ctx.beginPath(); ctx.moveTo(w * 0.6, -h * 0.3); ctx.bezierCurveTo(w * 0.86, -h * 0.26, w * 0.88, h * 0.08, w * 0.7, h * 0.16); ctx.stroke();
    // the body
    const body = () => { ctx.beginPath(); ctx.moveTo(-w * 0.5, -h * 0.5); ctx.lineTo(w * 0.5, -h * 0.5); ctx.lineTo(w * 0.47, h * 0.44); ctx.quadraticCurveTo(w * 0.46, h * 0.5, w * 0.38, h * 0.5 + ry * 0.4); ctx.quadraticCurveTo(0, h * 0.5 + ry, -w * 0.38, h * 0.5 + ry * 0.4); ctx.quadraticCurveTo(-w * 0.46, h * 0.5, -w * 0.47, h * 0.44); ctx.closePath(); };
    body(); ctx.fillStyle = lg(ctx, -w * 0.5, 0, w * 0.5, 0, [[0, col(_dk(mc, 0.3))], [0.42 + lx * 0.2, col(_lt(mc, 0.12))], [0.62 + lx * 0.2, col(mc)], [1, col(_dk(mc, 0.36))]]); ctx.fill(); ctx.strokeStyle = tk; ctx.lineWidth = 2; ctx.stroke();
    ctx.save(); body(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-w * 0.34 + lx * w * 0.12, -h * 0.46, w * 0.07, h * 0.86); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-w * 0.2 + lx * w * 0.12, -h * 0.46, w * 0.03, h * 0.86);
      ctx.fillStyle = 'rgba(250,240,225,0.85)'; ctx.fillRect(-w, h * 0.4, w * 2, h * 0.2); ctx.restore();   // the unglazed foot
    // the rim and the coffee
    ctx.fillStyle = col(_lt(mc, 0.2)); ctx.beginPath(); ctx.ellipse(0, -h * 0.5, w * 0.5, ry, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = tk; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, -h * 0.5 - ry, 0, -h * 0.5 + ry, [[0, '#2a160a'], [1, '#5a341c']]); ctx.beginPath(); ctx.ellipse(0, -h * 0.5 + ry * 0.12, w * 0.43, ry * 0.8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(210,160,110,0.35)'; ctx.beginPath(); ctx.ellipse(-w * 0.08, -h * 0.5 + ry * 0.05, w * 0.2, ry * 0.28, 0, 0, TAU); ctx.fill();   // crema
    ctx.restore();
}; }

// ================================================================ 16 · the empty street (14.545 – 16.364)
// The match cut runs on to the end of the lockdown phrase: the camera creeps in a little; the traffic light changes for
// nobody, the newspaper tumbles on, a lone masked man with a shopping bag crosses far down the road and is gone.
{ const i = SHOTS.findIndex(s => Math.abs(s.a - 14.545) < 1e-3), f0 = SHOTS[i].fn, post = SHOTS[i].post;
  cvReshot(14.545, 16.364, (ctx, lt, t, d) => {
      const z = 1 + 0.035 * easeInOut(clamp(lt / 1.82), 2); ctx.save(); ctx.translate(560, 980); ctx.scale(z, z); ctx.translate(-560, -980);
      f0(ctx, Math.min(lt, 0.86) + Math.max(0, lt - 0.86) * 0.6, t, d); ctx.restore();
  }, { post, name: 'S16 empty street (match cut, extended)' }); }

// ================================================================ 17 · the window at night (16.364 – 18.182)
// From across the empty street, at night: the brick front of their flat and the one window lit warm. Lily stands at the
// glass in her pyjamas, her small hand flat on it, looking out at the street nobody walks down; her breath fogs the
// pane in front of her mouth and fades. Her mother stands behind her, a hand on her shoulder, tired, looking out too.
// A child's rainbow is taped inside the glass. On the tom run (17.73) Maya turns away and coughs into her fist -- a dry,
// hard cough that jerks her shoulders -- and a beat later Lily looks up at her. Street lamps and the lit windows
// opposite reflect in the glass.
const CV_S17 = { gx0: 150, gx1: 930, gy0: 300, gy1: 1560 };
function cvS17Outside(ctx, t, lt) {
    const G = CV_S17;
    // the brick front, cold in the moonlight, warmer under the window where its light falls on the sill
    ctx.fillStyle = '#3a2a2c'; ctx.fillRect(-60, -60, W + 120, H + 120);
    const bt = ttBrickTile('#6a4038'); ttFillTile(ctx, bt, -60, -60, W + 120, H + 120, 1.3, 7, 3);
    ctx.fillStyle = 'rgba(20,30,70,0.55)'; ctx.fillRect(-60, -60, W + 120, H + 120);
    glow(ctx, 540, 1700, 900, '#ffb870', 0.22); glow(ctx, -80, 200, 700, '#8aa4e0', 0.18);
    // the stone lintel and the projecting sill
    ctx.fillStyle = lg(ctx, 0, 250, 0, 330, [[0, '#8a8a94'], [1, '#4a4a58']]); ctx.fillRect(G.gx0 - 110, 250, G.gx1 - G.gx0 + 220, 70);
    // the window's deep reveal (the wall's thickness), its frame painted white
    ctx.fillStyle = '#2a1e22'; ctx.fillRect(G.gx0 - 70, G.gy0 - 60, G.gx1 - G.gx0 + 140, G.gy1 - G.gy0 + 80);
}
function cvS17Frame(ctx, t) {
    const G = CV_S17, fw = 44;
    // the white casement: outer frame, a transom near the top; the paint catches the room's warm light on its inner edge
    const bar = (x, y, w, h, lit) => { ctx.fillStyle = lg(ctx, x, y, x + w, y + h, [[0, lit ? '#e8e2d8' : '#9aa0b4'], [1, lit ? '#b8b0a8' : '#6a7088']]); ctx.fillRect(x, y, w, h); ctx.strokeStyle = 'rgba(20,16,24,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h); };
    bar(G.gx0 - fw, G.gy0 - fw, G.gx1 - G.gx0 + fw * 2, fw, false); bar(G.gx0 - fw, G.gy0, fw, G.gy1 - G.gy0, false); bar(G.gx1, G.gy0, fw, G.gy1 - G.gy0, true);
    bar(G.gx0, G.gy0 + 130, G.gx1 - G.gx0, 26, false);
    // the sill: stone, projecting toward us, its top lit warm from the window
    ctx.fillStyle = lg(ctx, 0, G.gy1, 0, G.gy1 + 110, [[0, '#d8c8b4'], [0.3, '#a89888'], [1, '#3a3038']]); ctx.beginPath(); ctx.moveTo(G.gx0 - 110, G.gy1 + 10); ctx.lineTo(G.gx1 + 110, G.gy1 + 10); ctx.lineTo(G.gx1 + 130, G.gy1 + 90); ctx.lineTo(G.gx0 - 130, G.gy1 + 90); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a2228'; ctx.fillRect(G.gx0 - 130, G.gy1 + 90, G.gx1 - G.gx0 + 260, 26);
    bar(G.gx0 - fw, G.gy1 - 10, G.gx1 - G.gx0 + fw * 2, 26, true);
    // a pot of geraniums on the outside sill, right (wind-stirred)
    { const px = G.gx1 + 20, py = G.gy1 + 30; ctx.fillStyle = '#8a4a34'; ctx.beginPath(); ctx.moveTo(px - 70, py - 90); ctx.lineTo(px + 70, py - 90); ctx.lineTo(px + 52, py); ctx.lineTo(px - 52, py); ctx.closePath(); ctx.fill();
      const r = rngFrom(171); for (let k = 0; k < 26; k++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.2 + Math.sin(t * 1.3 + k) * 0.04, L = 60 + r() * 90, x = px + Math.cos(a) * L, y = py - 90 + Math.sin(a) * L * 0.8;
          ctx.strokeStyle = '#2a4a2c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py - 90); ctx.lineTo(x, y); ctx.stroke(); ctx.fillStyle = r() < 0.3 ? '#c83a44' : (r() < 0.5 ? '#3a6a3c' : '#2a5a30'); ellipse(ctx, x, y, 18 + r() * 8, 14); ctx.fill(); } }
}
function cvS17Room(c, t) {
    // the living room behind them (out of focus): warm walls, a lamp to the right, shelves of books, a framed picture,
    // a curtain at each side of the window, a plant
    const G = CV_S17;
    c.fillStyle = lg(c, 0, 300, 0, 1600, [[0, '#7a4a30'], [0.5, '#b8784a'], [1, '#5a3424']]); c.fillRect(0, 0, W, H);
    glow(c, 900, 760, 700, '#ffd090', 0.75); glow(c, 900, 760, 240, '#fff0c8', 0.6);
    // the lamp: a pleated shade on a stand
    c.fillStyle = '#ffe8b0'; c.beginPath(); c.moveTo(830, 640); c.lineTo(970, 640); c.lineTo(1010, 790); c.lineTo(790, 790); c.closePath(); c.fill(); c.fillStyle = '#4a3020'; c.fillRect(895, 790, 12, 600);
    // shelves of books (left)
    for (let sy = 520; sy < 1500; sy += 230) { c.fillStyle = '#4a2c1c'; c.fillRect(180, sy, 330, 18); const r = rngFrom(sy); let x = 190;
        while (x < 500) { const bw = 18 + r() * 22, bh = 120 + r() * 70; c.fillStyle = ['#8a3a2a', '#2a4a6a', '#c8a050', '#3a5a3a', '#6a2a4a', '#d8c8a8'][Math.floor(r() * 6)]; c.fillRect(x, sy - bh, bw, bh); x += bw + 2; } }
    // a framed picture (a family photo: two warm blobs)
    c.fillStyle = '#2a1a10'; c.fillRect(560, 420, 200, 160); c.fillStyle = '#d8b888'; c.fillRect(574, 434, 172, 132); c.fillStyle = '#a86a4a'; ellipse(c, 630, 500, 26, 30); c.fill(); ellipse(c, 690, 516, 20, 24); c.fill();
    // the curtains inside the window (deep teal, falling in folds), a plant on the inner sill
    for (const [x0, sd] of [[G.gx0 - 40, 1], [G.gx1 + 40, -1]]) { const fw = 150; for (let k = 0; k < 5; k++) { const x = x0 + sd * k * fw / 5; c.fillStyle = lg(c, x, 0, x + sd * fw / 5, 0, [[0, '#1e4a4c'], [0.5, '#2e6a6a'], [1, '#163a3c']]); c.fillRect(Math.min(x, x + sd * fw / 5), 300, fw / 5 + 1, 1300); } }
    c.fillStyle = 'rgba(255,200,140,0.18)'; c.fillRect(0, 0, W, H);
}
function cvS17Glass(ctx, t, lt) {
    const G = CV_S17;
    ctx.save(); ctx.beginPath(); ctx.rect(G.gx0, G.gy0, G.gx1 - G.gx0, G.gy1 - G.gy0); ctx.clip(); ctx.globalCompositeOperation = 'screen';
    // the street behind the camera, faint in the glass: a street lamp, the lit windows of the house opposite, a car's
    // tail lights far off, the sky's glow at the top
    ctx.fillStyle = lg(ctx, 0, G.gy0, 0, G.gy0 + 500, [[0, 'rgba(70,90,150,0.3)'], [1, 'rgba(70,90,150,0)']]); ctx.fillRect(G.gx0, G.gy0, G.gx1 - G.gx0, 500);
    glow(ctx, 250 - lt * 20, 470, 230, '#ffc880', 0.5); glow(ctx, 250 - lt * 20, 470, 60, '#fff0d0', 0.7);
    ctx.filter = 'blur(6px)';
    for (const [x, y, w, h, a] of [[700, 420, 70, 90, 0.18], [800, 420, 70, 90, 0.12], [700, 560, 70, 90, 0.08], [820, 580, 60, 80, 0.16], [600, 640, 50, 70, 0.07]]) { ctx.fillStyle = `rgba(255,200,130,${a})`; ctx.fillRect(x - lt * 18, y, w, h); }
    ctx.fillStyle = 'rgba(150,170,220,0.1)'; ctx.beginPath(); ctx.moveTo(G.gx0, G.gy1); ctx.lineTo(G.gx0 + 260, G.gy0); ctx.lineTo(G.gx0 + 420, G.gy0); ctx.lineTo(G.gx0 + 160, G.gy1); ctx.closePath(); ctx.fill();   // a diagonal sheen
    ctx.filter = 'none'; ctx.restore();
}
// the rainbow drawing taped inside the glass, seen from outside: back-lit, its colours showing through the paper
function cvS17Rainbow(ctx, t) {
    const x = 812, y = 640, w = 200, h = 152; ctx.save(); ctx.translate(x, y); ctx.rotate(0.05); ctx.scale(-1, 1);
    ctx.fillStyle = 'rgba(255,240,215,0.62)'; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.lineCap = 'round'; ['#e84a3a', '#f2a030', '#f2d040', '#4ab04a', '#3a7ad8', '#8a4ac8'].forEach((c, i) => { ctx.strokeStyle = col(c, 0.55); ctx.lineWidth = 13; ctx.beginPath(); ctx.arc(0, h * 0.38, w * 0.4 - i * 13, Math.PI * 1.04, Math.PI * 1.96); ctx.stroke(); });
    for (const [cx, cy] of [[-w * 0.36, h * 0.36], [w * 0.36, h * 0.36]]) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 5; k++) { ellipse(ctx, cx + (k - 2) * 9, cy - Math.abs(k - 2) * 4, 13, 10); ctx.fill(); } }
    ctx.fillStyle = 'rgba(240,235,220,0.5)'; for (const [tx, ty] of [[-w / 2, -h / 2], [w / 2, -h / 2]]) { ctx.save(); ctx.translate(tx, ty); ctx.rotate(0.6); ctx.fillRect(-22, -8, 44, 16); ctx.restore(); }
    ctx.restore();
}
shot(16.364, 18.182, (ctx, lt, t) => {
    const G = CV_S17, push = easeInOut(clamp(lt / 1.818), 2), z = 1.02 + 0.035 * push;
    const coughT = 17.727, pre = smooth(span(t, coughT - 0.12, coughT - 0.02)) * (t < coughT + 0.05 ? 1 : 0), ck = t >= coughT ? Math.exp(-(t - coughT) / 0.22) : 0;
    const c1 = t >= coughT ? Math.exp(-(t - coughT) / 0.07) : 0, c2 = t >= coughT + 0.2 ? Math.exp(-(t - coughT - 0.2) / 0.07) : 0, jerk = c1 + 0.7 * c2;
    const away = smooth(span(t, coughT - 0.1, coughT + 0.02)) * (1 - smooth(span(t, coughT + 0.36, coughT + 0.46)));
    const hand = smooth(span(t, coughT - 0.2, coughT - 0.04)) * (1 - 0.6 * smooth(span(t, coughT + 0.32, coughT + 0.45)));
    const lookUp = smooth(span(t, coughT + 0.13, coughT + 0.3));
    ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-540 - 10 * push, -960);
    cvS17Outside(ctx, t, lt);
    // the room through the glass
    ctx.save(); ctx.beginPath(); ctx.rect(G.gx0, G.gy0, G.gx1 - G.gx0, G.gy1 - G.gy0); ctx.clip();
    soft(ctx, 's17room', 6, c => cvS17Room(c, t));
    const Lt = { x: 0.55, key: '#ffd8a8', amb: '#3a2430', rim: '#9ab4ff', rimK: 0.85, k: 1 };
    // ---- Maya, behind: tired, looking out; the cough turns her away, her fist up to her mouth
    const breathM = 0.35 + 0.25 * Math.sin(t * 2.1);
    const exM = Object.assign({}, CVX.smile, { smile: 0.22 * (1 - away), cheek: 0.2, squint: 0.1 + 0.4 * c1, shut: lerp(0.35, 1, Math.max(c1, 0.6 * away)), closed: 0.85 * Math.max(c1, 0.7 * c2), jaw: 0.02 + 0.28 * jerk + 0.06 * pre,
        browIn: 0.25 + 0.5 * away, browUp: 0.1, lookX: lerp(0.25, -0.6, away), lookY: lerp(0.35, 0.4, away), yaw: lerp(0.08, -0.36, away), pitch: 0.06 + 0.16 * jerk - 0.05 * pre, roll: lerp(0.04, -0.06, away) + 0.03 * jerk,
        lean: 0.15 + 0.25 * jerk, bodyYaw: lerp(0.05, -0.15, away), shoulders: 0.4 * pre + 0.5 * jerk, breath: breathM + 0.5 * pre - 0.4 * jerk, pallor: 0.15, blink: t < coughT - 0.3 ? hxBlink(t, 171, 3.2) : 0,
        hairLag: 0.18 * cvKick(t, coughT, 3.5, 0.3) });
    const xm = 340, ym = 720, sm = 0.8;
    const BMm = cv2Body(xm, ym, sm, CV_MAYA_K, exM, { Lt });
    // her fist to her mouth: from hanging (below the sill) up to the mouth (the head turns away, so the mouth moves left)
    const mouth = [xm - 52 * sm + 8 * jerk, ym + 128 * sm + 16 * jerk];
    const wF = [lerp(BMm.L[0] + 10, mouth[0] - 18 * sm, hand), lerp(BMm.L[1] + 820 * sm, mouth[1] + 118 * sm, hand)], eF = [lerp(BMm.L[0] - 20, BMm.L[0] + 10, hand), lerp(BMm.L[1] + 450 * sm, BMm.L[1] + 360 * sm, hand)];
    hvFace(ctx, xm, ym, sm, CV_MAYA_K, exM, Lt, t, { arms: { L: false, R: false } });
    // (her fist goes in front of her face: the arm after the head, the shoulder cap back over its root)
    cvArm2(ctx, BMm.L[0], BMm.L[1], wF[0], wF[1], sm, -1, CV_MAYA_K, Lt, { sleeve: 'knit', col: CV_MAYA_K.knit, gshade: BMm.gshade, elbow: eF, handRot: lerp(Math.PI + 0.1, 0.15, hand), hand: { poseA: 'relaxed', poseB: 'fist', k: hand, roll: lerp(1.0, 0.35, hand) } });
    cv2Caps(ctx, xm, ym, sm, CV_MAYA_K, exM, Lt, t, {}, [-1]);
    // ---- Lily at the glass
    const br = (t * 0.42) % 1, exh = br < 0.5 ? smooth(br / 0.5) : 1 - smooth((br - 0.5) / 0.5);   // her breathing (fogs the glass on each exhale)
    const exL = Object.assign({}, CVX.kid, { smile: 0.05, cheek: 0.15, browUp: lerp(0.25, 0.65, lookUp), browIn: lerp(0.1, 0.55, lookUp), wide: 0.1 * lookUp, open: 1.02,
        lookX: lerp(0.32 + 0.06 * Math.sin(t * 0.9), -0.62, lookUp), lookY: lerp(0.12, -0.75, lookUp), yaw: lerp(0.1, -0.24, lookUp), pitch: lerp(0.06, -0.16, lookUp), roll: lerp(-0.04, 0.05, lookUp),
        jaw: 0.03 + 0.03 * exh, pout: 0.25 * (1 - lookUp), breath: 0.3 + 0.35 * exh, blink: t < 17.6 ? hxBlink(t, 172, 2.6) : 0, hairSwing: 0.25 * cvKick(t, coughT + 0.13, 3, 0.35) });
    const xl = 655, yl = 1110, sl = 0.84;
    const BL = cv2Body(xl, yl, sl, CV.lily, exL, { Lt }), ks = sl / 0.8;
    // her right hand flat on the glass beside her face: the forearm comes toward us from a low elbow
    const hp = [470 + 4 * lookUp, 1222 + 6 * lookUp], wl = [hp[0] + 6, hp[1] + 92 * ks];
    hvFace(ctx, xl, yl, sl, CV.lily, exL, Lt, t, { arms: { L: { w: wl, elbow: [BL.L[0] - 40 * ks, BL.L[1] + 250 * ks], noHand: true }, R: false } });
    // ---- Maya's left hand on Lily's shoulder: the arm comes from behind Lily's head (cut round it), the hand rests on top
    { const sh = [BL.R[0] - 30 * ks, BL.R[1] - 18 * ks], wr = [sh[0] + 22 * ks, sh[1] - 100 * ks + 8 * jerk];
      ctx.save(); ctx.beginPath(); ctx.rect(-500, -500, W + 1000, H + 1000); ctx.ellipse(xl + 4, yl - 40 * sl, 250 * sl, 270 * sl, 0, 0, TAU); ctx.clip('evenodd');
      cvArm2(ctx, BMm.R[0], BMm.R[1], wr[0], wr[1], sm, 1, CV_MAYA_K, Lt, { sleeve: 'knit', col: CV_MAYA_K.knit, elbow: [BMm.R[0] + 120 * sm, BMm.R[1] + 300 * sm], handRot: Math.PI - 0.35, hand: { pose: 'drape', roll: 0.2, size: 0.86 } });
      ctx.restore(); }
    ctx.restore();   // (the glass clip)
    // the glass: reflections; the breath fog in front of her mouth; the warm halo round her palm; then her palm on it
    cvS17Glass(ctx, t, lt);
    cvS17Rainbow(ctx, t);
    cvPalmGlass(ctx, hp[0], hp[1], sl * 0.94, -0.08, 1, CV.lily, Lt, { press: 1 - 0.3 * lookUp, curl: 0.25 * lookUp });
    cvFog(ctx, xl - 6, yl + 175 * sl, 120 * (0.7 + 0.3 * exh), 80 * (0.7 + 0.3 * exh), (0.35 + 0.65 * exh) * (1 - 0.6 * lookUp));
    cvS17Frame(ctx, t);
    ctx.restore();
    // night air: a few motes in the lamp light, a cold vignette
    ttMotes(ctx, t, 0, 0, W, 600, 20, '#c8d4ff', 0.25, 17);
}, { post: { grade: 'rgba(30,40,100,0.18)', vig: 1.05 }, name: 'S17 the window at night, the first cough' });

// ================================================================ 18 · the grey morning (18.182 – 19.545)
// From straight above the bed, the camera turning a little: Maya on her back, her hair spread on the pillow, the duvet
// to her chest, the slats of the blind striping everything grey-white. She opens her eyes slowly (it hurts), screws them
// up at the light, and lifts her arm until the back of her wrist rests on her hot forehead; she lets her eyes close.
// On the bedside table: a glass of water, tissues, her phone, a strip of pills.
function cvBedTop(ctx, t, o = {}) {
    // the sheet, rumpled
    ctx.fillStyle = lg(ctx, 0, 0, W, H, [[0, '#d8dce4'], [1, '#a8b0bc']]); ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.strokeStyle = 'rgba(90,100,120,0.18)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    for (const [a, b, c2, d] of [[-100, 300, 300, 120], [700, 120, 1200, 380], [-100, 1300, 200, 1500], [900, 1400, 1250, 1200], [60, 120, 160, 520]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c2) / 2 + 40, (b + d) / 2 + 60, c2, d); ctx.stroke(); }
    // the bedside table (top right): wood, a glass of water (a ring of light), tissues, the phone (a message lit), pills
    { const x0 = 900, y0 = 120; ctx.fillStyle = '#6a4a34'; ctx.beginPath(); ctx.roundRect(x0, y0, 420, 560, 14); ctx.fill(); ctx.strokeStyle = 'rgba(30,18,10,0.5)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = 'rgba(40,24,14,0.25)'; ctx.lineWidth = 2; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(x0, y0 + 30 + k * 60); ctx.quadraticCurveTo(x0 + 200, y0 + 40 + k * 60 + 12 * Math.sin(k), x0 + 420, y0 + 30 + k * 60); ctx.stroke(); }
      ctx.fillStyle = 'rgba(30,20,12,0.35)'; ellipse(ctx, 1004, 238, 62, 62); ctx.fill(); ctx.fillStyle = 'rgba(220,235,245,0.55)'; ellipse(ctx, 996, 228, 56, 56); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(996, 228, 52, -2.6, -0.6); ctx.stroke();
      ctx.fillStyle = 'rgba(160,200,230,0.4)'; ellipse(ctx, 996, 228, 40, 40); ctx.fill();
      ctx.fillStyle = '#e8eef2'; ctx.save(); ctx.translate(1000, 430); ctx.rotate(0.2); ctx.fillRect(-60, -110, 120, 220); ctx.fillStyle = '#9ac0d8'; ctx.fillRect(-60, -110, 120, 30); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-26, -20); ctx.quadraticCurveTo(0, -60, 30, -22); ctx.quadraticCurveTo(40, 20, 0, 24); ctx.quadraticCurveTo(-40, 20, -26, -20); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(950, 610); ctx.rotate(-0.15); ctx.fillStyle = '#1a1c22'; ctx.beginPath(); ctx.roundRect(-46, -90, 92, 180, 14); ctx.fill(); ctx.fillStyle = lg(ctx, 0, -80, 0, 80, [[0, '#3a4a6a'], [1, '#1a2030']]); ctx.beginPath(); ctx.roundRect(-40, -82, 80, 164, 10); ctx.fill();
        ctx.fillStyle = 'rgba(240,244,255,0.85)'; ctx.beginPath(); ctx.roundRect(-34, -56, 68, 26, 6); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(1130, 600); ctx.rotate(0.4); ctx.fillStyle = '#c8ccd4'; ctx.fillRect(-60, -30, 120, 60); ctx.fillStyle = '#eef0f4'; for (let k = 0; k < 5; k++) for (let j = 0; j < 2; j++) { if (k + j * 5 < 3) continue; ellipse(ctx, -46 + k * 23, -12 + j * 24, 8, 8); ctx.fill(); } ctx.restore(); }
}
// long hair spread on a pillow round a head lying face up (seen from above): a soft dark mass behind the head and
// tapered wavy locks fanning out over the pillow, mostly to the sides and up; strand lines along each lock
function cvHairSpread(ctx, x, y, s, hc, seed, t) {
    // one soft mass with a wavy, lobed edge (wider at the sides, where the hair falls to the pillow), strands inside
    // running out from the head in gentle waves, lighter where they catch the window
    const r = rngFrom(seed), cy = y - 30 * s, ph = [r() * TAU, r() * TAU, r() * TAU];
    const R = a => { const side = Math.abs(Math.cos(a)), up = Math.max(0, -Math.sin(a)); return s * (215 + 95 * side + 35 * up + 22 * Math.sin(a * 5 + ph[0]) + 14 * Math.sin(a * 9 + ph[1]) + 8 * Math.sin(a * 14 + ph[2])); };
    const a0 = -Math.PI - 0.95, a1 = 0.95, n = 90, edge = [];
    for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); edge.push([x + Math.cos(a) * R(a), cy + Math.sin(a) * R(a) * 1.05]); }
    const path = () => { ctx.beginPath(); ctx.moveTo(x + Math.cos(a1) * 150 * s, cy + Math.sin(a1) * 150 * s + 120 * s); edge.slice().reverse().forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(x + Math.cos(a0) * 150 * s, cy + Math.sin(a0) * 150 * s + 120 * s); ctx.closePath(); };
    ctx.save(); ctx.filter = `blur(${10 * s}px)`; ctx.fillStyle = 'rgba(40,46,60,0.35)'; ctx.translate(10 * s, 14 * s); path(); ctx.fill(); ctx.restore();
    path(); ctx.fillStyle = rg(ctx, x, cy, 120 * s, 360 * s, [[0, col(_dk(hc, 0.15))], [0.7, col(hc)], [1, col(_lt(hc, 0.1))]]); ctx.fill();
    ctx.strokeStyle = col(_dk(hc, 0.4), 0.55); ctx.lineWidth = 2.2; ctx.stroke();
    ctx.save(); path(); ctx.clip(); ctx.lineCap = 'round';
    for (let k = 0; k < 120; k++) { const a = lerp(a0 + 0.05, a1 - 0.05, r()), L = R(a) * (0.75 + 0.3 * r()), w0 = 0.9 + r() * 2.2, wv = (r() - 0.5) * 40 * s, d0 = 150 * s;
        ctx.strokeStyle = col(r() < 0.45 ? _lt(hc, 0.28) : _dk(hc, 0.3), 0.28 + 0.2 * r()); ctx.lineWidth = w0 * s; ctx.beginPath();
        const P = u => { const d = lerp(d0, L, u), aa = a + Math.sin(u * 3.2 + k) * 0.06 + wv / Math.max(d, 1) * u; return [x + Math.cos(aa) * d, cy + Math.sin(aa) * d * 1.05]; };
        for (let i = 0; i <= 10; i++) { const p = P(i / 10); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); }
    ctx.fillStyle = rg(ctx, x + 160 * s, cy - 160 * s, 10, 260 * s, [[0, col('#ffffff', 0.12)], [1, col('#ffffff', 0)]]); ctx.fillRect(x - 600, cy - 600, 1200, 1200);
    ctx.restore();
}
function cvBlindStripes(ctx, ang, a, off = 0) {
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.translate(540, 960); ctx.rotate(ang);
    for (let k = -14; k < 14; k++) { const y = k * 120 + off; ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(-1600, y, 3200, 70); ctx.fillStyle = `rgba(20,30,50,${a * 0.6})`; ctx.fillRect(-1600, y + 70, 3200, 50); }
    ctx.restore();
}
shot(18.182, 19.545, (ctx, lt, t) => {
    const Lt = { x: 0.5, key: '#e8ecf4', amb: '#3a4252', rim: '#d0dcf0', rimK: 0.5, k: 0.95 };
    const rot = -0.1 + 0.035 * lt, z = 1.04 + 0.05 * easeInOut(clamp(lt / 1.364), 2);
    ctx.save(); ctx.translate(540, 900); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-540, -900);
    cvBedTop(ctx, t);
    const xm = 520, ym = 760, sm = 1.04;
    // the pillow, dented, and her hair spread over it
    ctx.fillStyle = 'rgba(40,50,70,0.25)'; ctx.beginPath(); ctx.roundRect(120, 370, 820, 560, 120); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, 360, 0, 920, [[0, '#f4f6f8'], [1, '#d4dae2']]); ctx.beginPath(); ctx.roundRect(110, 350, 820, 560, 120); ctx.fill(); ctx.strokeStyle = 'rgba(80,90,110,0.35)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = rg(ctx, xm, ym - 80, 40, 380, [[0, 'rgba(90,100,120,0.35)'], [1, 'rgba(90,100,120,0)']]); ellipse(ctx, xm, ym - 80, 380, 300); ctx.fill();
    cvHairSpread(ctx, xm, ym, sm, CV_MAYA_K.hairCol, 181, t);
    // ---- her face: eyes closed; they open slowly and screw up at the light; the arm comes up; she lets them close
    const open1 = smooth(span(t, 18.34, 18.56)), squintK = smooth(span(t, 18.52, 18.66)) * (1 - 0.5 * smooth(span(t, 19.0, 19.2))), close2 = smooth(span(t, 19.22, 19.42));
    const ex = Object.assign({}, CVX.smile, { smile: 0, cheek: 0, closed: 1 - open1 * 0.62 + 0.62 * close2 * open1, shut: 0.75, squint: 0.35 * squintK, browIn: 0.45 + 0.25 * squintK, fearBrow: 0.3, browUp: 0.15, jaw: 0.07 + 0.03 * Math.sin(t * 3.3), lookX: 0.15, lookY: -0.1,
        yaw: 0.1, roll: 0.14, pitch: -0.02, flush: 0.45, sweat: 0.35, pallor: 0.15, breath: 0.5 + 0.35 * Math.sin(t * 3.3), blink: 0 });
    const BMf = cv2Body(xm, ym, sm, CV_MAYA_K, ex, { Lt });
    hvFace(ctx, xm, ym, sm, CV_MAYA_K, ex, Lt, t, { arms: { L: false, R: false } });
    // the duvet over her from the chest down: a pale blue cover with a small print, its top turned back over the sheet
    { const top = ym + 470 * sm; ctx.fillStyle = 'rgba(30,40,60,0.3)'; ctx.beginPath(); ctx.moveTo(-200, top + 30); ctx.bezierCurveTo(300, top - 20, 700, top + 50, 1300, top); ctx.lineTo(1300, 2400); ctx.lineTo(-200, 2400); ctx.fill();
      const path = () => { ctx.beginPath(); ctx.moveTo(-200, top + 10); ctx.bezierCurveTo(250, top - 50, 700, top + 30, 1300, top - 20); ctx.lineTo(1300, 2400); ctx.lineTo(-200, 2400); ctx.closePath(); };
      path(); ctx.fillStyle = lg(ctx, 0, top, 0, top + 700, [[0, '#9ab0cc'], [1, '#7a90ac']]); ctx.fill();
      ctx.save(); path(); ctx.clip(); const r = rngFrom(182); ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (let k = 0; k < 260; k++) { ellipse(ctx, -200 + r() * 1500, top + r() * 1300, 5, 5); ctx.fill(); }
        ctx.strokeStyle = 'rgba(40,60,90,0.28)'; ctx.lineWidth = 26; for (const [a, b] of [[140, 0.3], [620, -0.2], [880, 0.15]]) { ctx.beginPath(); ctx.moveTo(a, top + 60); ctx.quadraticCurveTo(a + 80 * b * 10, top + 500, a + 40, top + 1100); ctx.stroke(); }
        ctx.fillStyle = lg(ctx, 0, top - 30, 0, top + 110, [[0, '#f4f6fa'], [1, '#d4dae4']]); ctx.beginPath(); ctx.moveTo(-200, top + 10); ctx.bezierCurveTo(250, top - 50, 700, top + 30, 1300, top - 20); ctx.lineTo(1300, top + 70);
        for (let i = 0; i <= 12; i++) { const xx = 1300 - i * 125, yy = top + 70 + 22 * Math.sin(i * 1.7) + (xx < 700 ? 20 : 0); ctx.quadraticCurveTo(xx + 60, yy + 18, xx, yy); } ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(90,100,130,0.25)'; ctx.lineWidth = 8; for (const xx of [180, 470, 760, 1010]) { ctx.beginPath(); ctx.moveTo(xx, top - 10); ctx.quadraticCurveTo(xx + 20, top + 30, xx - 10, top + 80); ctx.stroke(); } ctx.restore(); }
    // ---- her arms over the duvet: the left lying along her side; the right lifts and lays the back of its wrist on her forehead
    const LtA = Object.assign({}, Lt, { rimK: 0.3 });
    cvArm2(ctx, BMf.R[0], BMf.R[1], 930, 1690, sm, 1, CV_MAYA_K, LtA, { sleeve: 'knit', col: CV_MAYA_K.knit, gshade: BMf.gshade, elbow: [BMf.R[0] + 110, BMf.R[1] + 300], handRot: 0.15, hand: { pose: 'relaxed', roll: 0.3 } });
    const u = easeInOut(clamp((t - 18.6) / 0.42), 2.2) + 0.015 * Math.sin(t * 2.4) * smooth(span(t, 19.0, 19.2));
    const WP = [[150, 1700], [150, 1180], [330, 720], [xm + 30, ym - 172 * sm]], EP = [[90, 1440], [60, 1300], [120, 860], [BMf.L[0] - 150, ym - 150 * sm]], T = [0, 0.35, 0.75, 1];
    const wr = cvCR(WP, T, u), el = cvCR(EP, T, u), rotH = lerp(Math.PI + 0.1, Math.PI / 2 + 0.25, smooth(u)), rollH = lerp(0.3, Math.PI - 0.35, smooth((u - 0.3) / 0.6));
    cvArm2(ctx, BMf.L[0], BMf.L[1], wr[0], wr[1], sm, -1, CV_MAYA_K, LtA, { sleeve: 'knit', col: CV_MAYA_K.knit, gshade: BMf.gshade, elbow: el, handRot: rotH, hand: { pose: 'relaxed', roll: rollH } });
    cv2Caps(ctx, xm, ym, sm, CV_MAYA_K, ex, Lt, t, {}, [-1, 1]);
    // its shadow on her face once it is down
    if (u > 0.8) { ctx.save(); ctx.globalAlpha = smooth((u - 0.8) / 0.2) * 0.35; ctx.filter = 'blur(16px)'; ctx.fillStyle = '#2a2030'; ellipse(ctx, xm + 20, ym - 120 * sm, 170, 50, -0.05); ctx.fill(); ctx.restore(); }
    cvBlindStripes(ctx, 0.5, 0.22, lt * 6);
    ctx.restore();
}, { post: { grade: 'rgba(70,80,110,0.24)', vig: 1.0 }, name: 'S18 the grey morning in bed' });

// ================================================================ 19 · the thermometer (19.545 – 21.364)
// An insert: the digital thermometer in her hand, near the lens, its display 38.9 °C; on the two beeps the backlight
// flashes red. The focus pulls back to her: sitting up against the headboard, she reads it, swallows, and lets her head
// fall back against the cushion; the hand drops away.
function cvThermo(ctx, x, y, s, rot, t, o = {}) {
    const L = 560 * s, w = 96 * s, flash = o.flash || 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    // the probe (thin metal tip) then the body (white plastic), the display window, the button
    ctx.fillStyle = lg(ctx, 0, -w * 0.12, 0, w * 0.12, [[0, '#8a9098'], [0.5, '#e8eef2'], [1, '#6a7078']]); ctx.beginPath(); ctx.roundRect(L * 0.72, -w * 0.11, L * 0.3, w * 0.22, w * 0.1); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -w * 0.5, 0, w * 0.5, [[0, '#c8ced6'], [0.3, '#ffffff'], [0.75, '#e4e8ee'], [1, '#9aa2ae']]); ctx.beginPath(); ctx.moveTo(0, -w * 0.5); ctx.lineTo(L * 0.62, -w * 0.4); ctx.quadraticCurveTo(L * 0.76, -w * 0.22, L * 0.76, 0); ctx.quadraticCurveTo(L * 0.76, w * 0.22, L * 0.62, w * 0.4); ctx.lineTo(0, w * 0.5); ctx.quadraticCurveTo(-w * 0.35, w * 0.5, -w * 0.35, 0); ctx.quadraticCurveTo(-w * 0.35, -w * 0.5, 0, -w * 0.5); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(40,50,60,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#5a9ad8'; ctx.beginPath(); ctx.ellipse(L * 0.02, 0, w * 0.17, w * 0.17, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(L * 0.0, -w * 0.05, w * 0.08, w * 0.05, 0, 0, TAU); ctx.fill();
    // the LCD: back-lit pale green normally, red when it reads a fever; flashing on the beeps
    const dx = L * 0.14, dw = L * 0.4, dh = w * 0.66, red = o.red ?? 1;
    ctx.fillStyle = '#3a4048'; ctx.beginPath(); ctx.roundRect(dx - 4 * s, -dh / 2 - 4 * s, dw + 8 * s, dh + 8 * s, 10 * s); ctx.fill();
    const bl = mix(mix('#b8d8a8', '#ff7060', red), '#ffffff', 0.25 * flash);
    ctx.fillStyle = lg(ctx, dx, 0, dx + dw, 0, [[0, col(_dk(bl, 0.12))], [0.5, col(bl)], [1, col(_dk(bl, 0.15))]]); ctx.beginPath(); ctx.roundRect(dx, -dh / 2, dw, dh, 8 * s); ctx.fill();
    if (flash > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, dx + dw / 2, 0, dw * 1.1, '#ff5040', 0.5 * flash); ctx.restore(); }
    // the reading, upright to us (the display is read along the thermometer's length)
    ctx.save(); ctx.translate(dx + dw * 0.47, dh * 0.02); ctx.fillStyle = 'rgba(30,10,8,0.88)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `800 ${Math.round(dh * 0.78)}px Inter`; ctx.fillText(o.txt || '38.9', -dw * 0.06, 0); ctx.font = `800 ${Math.round(dh * 0.32)}px Inter`; ctx.fillText('°C', dw * 0.38, -dh * 0.18); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.roundRect(dx + 6 * s, -dh / 2 + 4 * s, dw - 12 * s, dh * 0.18, 6 * s); ctx.fill();
    ctx.restore();
    return { grip: [x + Math.cos(rot) * -0.05 * L, y + Math.sin(rot) * -0.05 * L] };
}
function cvBedHead(ctx, t, Lt, o = {}) {
    // a bedroom wall in the grey morning: an upholstered headboard, a pillow propped behind her, a framed print, the
    // window's light from the right with the blind's slats on the wall
    ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, '#7a8494'], [0.7, '#a8b2c0'], [1, '#c8d0dc']]); ctx.fillRect(-100, -100, W + 200, H + 200);
    ctx.fillStyle = '#3a2a24'; ctx.fillRect(140, 210, 260, 200); ctx.fillStyle = '#d8c8a8'; ctx.fillRect(156, 226, 228, 168); ctx.fillStyle = '#7a9a8a'; ctx.beginPath(); ctx.moveTo(156, 394); ctx.lineTo(240, 300); ctx.lineTo(300, 350); ctx.lineTo(384, 280); ctx.lineTo(384, 394); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, 520, 0, 1400, [[0, '#5a6a7e'], [1, '#3e4a5a']]); ctx.beginPath(); ctx.roundRect(40, 520, 1000, 1500, 60); ctx.fill();
    ctx.strokeStyle = 'rgba(20,30,40,0.35)'; ctx.lineWidth = 4; for (let x = 140; x < 1040; x += 150) { ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x, 1500); ctx.stroke(); }
    for (let x = 140; x < 1040; x += 150) for (let y = 640; y < 1500; y += 150) { ctx.fillStyle = 'rgba(20,30,40,0.4)'; ellipse(ctx, x, y, 7, 7); ctx.fill(); }
    ctx.fillStyle = lg(ctx, 0, 800, 0, 1500, [[0, '#eef2f6'], [1, '#c8d0dc']]); ctx.beginPath(); ctx.roundRect(150, 800, 780, 520, 140); ctx.fill();
    cvBlindStripes(ctx, -0.35, 0.18, 0);
}
shot(19.545, 21.364, (ctx, lt, t) => {
    const Lt = { x: 0.55, key: '#e8eef6', amb: '#3a4454', rim: '#dce6f4', rimK: 0.6, k: 0.95 };
    const pull = easeInOut(clamp((t - 20.05) / 0.32), 2), lower = easeInOut(clamp((t - 20.62) / 0.42), 2), back = smooth(span(t, 20.75, 21.15));
    const beep = Math.max(t >= 19.55 ? Math.exp(-(t - 19.55) / 0.09) : 0, t >= 19.77 ? Math.exp(-(t - 19.77) / 0.09) : 0);
    const z = 1.03 + 0.04 * lt / 1.82;
    ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900);
    // ---- her, propped up in bed (out of focus until the pull)
    const xm = 640, ym = 700 + 30 * back, sm = 0.98;
    cvBlurLayer(ctx, 's19bg', lerp(13, 0, pull), c => {
        cvBedHead(c, t, Lt);
        const swallow = Math.sin(clamp((t - 20.42) / 0.22) * Math.PI);
        const ex = Object.assign({}, CVX.smile, { smile: 0, cheek: 0, shut: lerp(0.62, 0.75, back), closed: 0.85 * back, squint: 0.15, browIn: 0.5 + 0.15 * pull, fearBrow: 0.35 + 0.15 * pull, browUp: 0.2 + 0.15 * pull * (1 - back),
            lookX: lerp(-0.45, -0.1, lower), lookY: lerp(0.55, 0.2, lower), yaw: -0.14, roll: 0.06 + 0.06 * back, pitch: lerp(0.1, -0.08, back) + 0.03 * swallow, jaw: 0.05 + 0.04 * swallow,
            flush: 0.45, sweat: 0.4, pallor: 0.12, breath: 0.45 + 0.3 * Math.sin(t * 3.2), blink: t < 20.3 ? hxBlink(t, 191, 2.4) : 0, shoulders: -0.1 * back });
        const BMb = cv2Body(xm, ym, sm, CV_MAYA_K, ex, { Lt });
        hvFace(c, xm, ym, sm, CV_MAYA_K, ex, Lt, t, { arms: { L: false, R: { w: [BMb.R[0] + 40, BMb.R[1] + 800 * sm], elbow: [BMb.R[0] + 70, BMb.R[1] + 420 * sm] } } });
        // the duvet across her lap
        c.fillStyle = lg(c, 0, 1450, 0, 1920, [[0, '#9ab0cc'], [1, '#6a809c']]); c.beginPath(); c.moveTo(-100, 1520); c.bezierCurveTo(300, 1430, 700, 1500, 1200, 1440); c.lineTo(1200, 2100); c.lineTo(-100, 2100); c.fill();
        // her right arm, in focus with her once the thermometer drops: it comes down to the duvet
        const wr = [lerp(BMb.L[0] + 120, BMb.L[0] + 60, lower), lerp(BMb.L[1] + 380, BMb.L[1] + 760, lower)];
        cvArm2(c, BMb.L[0], BMb.L[1], wr[0], wr[1], sm, -1, CV_MAYA_K, Lt, { sleeve: 'knit', col: CV_MAYA_K.knit, gshade: BMb.gshade, elbow: [BMb.L[0] - 60, BMb.L[1] + 330], handRot: lerp(-0.9, -0.2, lower), hand: { pose: 'pinch', roll: -0.6 } });
        cv2Caps(c, xm, ym, sm, CV_MAYA_K, ex, Lt, t, {}, [-1]);
    });
    // ---- the thermometer and her fingers, near the lens (sharp, then soft); it drops away as she lowers her hand
    const tx = 170 - 60 * lower, ty = 1420 + 820 * lower, trot = -0.6 + 0.25 * lower;
    cvBlurLayer(ctx, 's19fg', lerp(0, 9, pull), c => {
        const fd = trot, hs = 1.9, hr = fd + Math.PI / 2, hx = tx, hy = ty, ho = { pose: 'pinch', roll: 0.6 };
        const h = cvHand2(pooled('dry19', 8, 8).getContext('2d'), hx, hy, hs, hr, -1, CV_MAYA_K.skin, Lt, ho);
        cvThermo(c, h.pinch[0] - Math.cos(fd) * 34, h.pinch[1] - Math.sin(fd) * 34, 1.42, fd, t, { flash: beep });
        // her forearm into the corner
        c.fillStyle = col(CV_MAYA_K.knit); c.save(); c.translate(hx, hy); c.rotate(hr); c.beginPath(); c.roundRect(-78 * hs, 20 * hs, 156 * hs, 700, 50 * hs); c.fill(); c.restore();
        cvHand2(c, hx, hy, hs, hr, -1, CV_MAYA_K.skin, Lt, ho);
    });
    ctx.restore();
}, { post: { grade: 'rgba(70,80,110,0.22)', vig: 0.95 }, name: 'S19 the thermometer, 38.9' });

// ================================================================ 20 · the kitchen table (21.364 – 23.182)
// A grey morning (no sun now). Mother and daughter at breakfast, from the end of the table: Maya pale in her cardigan,
// tissues and a strip of pills by her mug; Lily small in her chair over her cereal. Maya turns away from her and coughs
// into her elbow -- on the accent (21.82) and again on the clap (22.27); Lily's spoon stops halfway to her mouth, she
// looks up at her mother, then lowers it, worried. Maya lowers her arm and gives her a small, tired "I'm fine" smile.
function cvKitchenGrey(c, t, C, k = 1) {
    cvKitchen(c, t, C, { tv: 0, sun: 0, steam: 0.4 });
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(150,166,192,${0.6 * k})`; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(110,126,152,${0.16 * k})`; c.fillRect(0, 0, W, H); c.restore();
}
function cvTableTop(ctx, y0, o = {}) {
    // the near tabletop: oak boards in perspective, its far edge at y0
    const path = () => { ctx.beginPath(); ctx.moveTo(-200, y0); ctx.lineTo(W + 200, y0); ctx.lineTo(W + 500, H + 300); ctx.lineTo(-500, H + 300); ctx.closePath(); };
    ctx.fillStyle = 'rgba(20,20,30,0.3)'; ctx.fillRect(-200, y0 - 14, W + 400, 20);
    path(); ctx.fillStyle = lg(ctx, 0, y0, 0, H, [[0, o.c0 || '#a88058'], [1, o.c1 || '#6a4a30']]); ctx.fill();
    ctx.save(); path(); ctx.clip(); ctx.strokeStyle = 'rgba(50,30,16,0.3)'; ctx.lineWidth = 2;
    for (let k = -8; k <= 8; k++) { ctx.beginPath(); ctx.moveTo(540 + k * 130, y0); ctx.lineTo(540 + k * 330, H + 300); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(-200, y0, W + 400, 30); ctx.restore();
    ctx.fillStyle = 'rgba(255,240,220,0.35)'; ctx.fillRect(-200, y0 - 2, W + 400, 4);
}
function cvCerealBowl(ctx, x, y, s) {
    ctx.fillStyle = 'rgba(30,20,10,0.3)'; ctx.beginPath(); ctx.ellipse(x + 8 * s, y + 70 * s, 170 * s, 40 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, x - 160 * s, 0, x + 160 * s, 0, [[0, '#3a6a8a'], [0.45, '#7ab0d0'], [1, '#2a4a6a']]); ctx.beginPath(); ctx.moveTo(x - 160 * s, y); ctx.quadraticCurveTo(x - 150 * s, y + 90 * s, x, y + 95 * s); ctx.quadraticCurveTo(x + 150 * s, y + 90 * s, x + 160 * s, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#eef0f2'; ctx.beginPath(); ctx.ellipse(x, y, 160 * s, 36 * s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#f4f0e6'; ctx.beginPath(); ctx.ellipse(x, y + 4 * s, 146 * s, 28 * s, 0, 0, TAU); ctx.fill();
    const r = rngFrom(201); for (let k = 0; k < 30; k++) { ctx.fillStyle = r() < 0.5 ? '#d8a050' : '#c88a3a'; ellipse(ctx, x + (r() - 0.5) * 250 * s, y + 4 * s + (r() - 0.5) * 40 * s, 13 * s, 9 * s, r() * 3); ctx.fill(); }
}
function cvSpoon(ctx, x, y, s, rot, full = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = lg(ctx, -8 * s, 0, 8 * s, 0, [[0, '#8a929c'], [0.5, '#eef2f6'], [1, '#6a727c']]); ctx.beginPath(); ctx.roundRect(-7 * s, -20 * s, 14 * s, 190 * s, 7 * s); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -60 * s, 30 * s, 46 * s, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,46,56,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    if (full > 0) { const r = rngFrom(203); for (let k = 0; k < 5; k++) { ctx.fillStyle = '#d8a050'; ellipse(ctx, (r() - 0.5) * 30 * s, -62 * s + (r() - 0.5) * 40 * s, 10 * s, 7 * s); ctx.fill(); } ctx.fillStyle = 'rgba(250,248,240,0.7)'; ellipse(ctx, 0, -56 * s, 20 * s, 30 * s); ctx.fill(); }
    ctx.restore();
}
function cvTissues(ctx, x, y, s, n = 3) {
    ctx.fillStyle = '#e8eef4'; ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(30,30,40,0.25)'; ctx.fillRect(-120 * s + 10, -40 * s + 14, 240 * s, 120 * s);
    ctx.fillStyle = lg(ctx, 0, -40 * s, 0, 80 * s, [[0, '#dfe8f0'], [1, '#a8b8c8']]); ctx.fillRect(-120 * s, -40 * s, 240 * s, 120 * s); ctx.fillStyle = '#7aa8c8'; ctx.fillRect(-120 * s, 0, 240 * s, 30 * s);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-40 * s, -40 * s); ctx.quadraticCurveTo(-20 * s, -120 * s, 10 * s, -90 * s); ctx.quadraticCurveTo(40 * s, -130 * s, 50 * s, -40 * s); ctx.closePath(); ctx.fill(); ctx.restore();
    const r = rngFrom(207); for (let k = 0; k < n; k++) { const cx = x + 180 * s + k * 90 * s, cy = y + 40 * s + (r() - 0.5) * 40 * s; ctx.fillStyle = '#f2f4f8'; ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, rr = (32 + r() * 18) * s; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.7); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(120,130,150,0.5)'; ctx.lineWidth = 1.5; ctx.stroke(); }
}
shot(21.364, 23.182, (ctx, lt, t) => {
    const Lt = { x: -0.5, key: '#e2e8f0', amb: '#3a4252', rim: '#c8d4e4', rimK: 0.6, k: 0.95 };
    const c1T = 21.818, c2T = 22.273, up = smooth(span(t, 21.6, 21.78)) * (1 - smooth(span(t, 22.52, 22.86)));
    const j1 = t >= c1T ? Math.exp(-(t - c1T) / 0.07) : 0, j2 = t >= c2T ? Math.exp(-(t - c2T) / 0.07) : 0, jerk = j1 + 0.85 * j2;
    const okSmile = smooth(span(t, 22.82, 23.05));
    const z = 1.03 + 0.03 * lt / 1.82; ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900);
    soft(ctx, 's20bg', 6, c => { const C = cvCam({ X: 0.35, Y: 1.3, hy: 690, f: 860 }); cvKitchenGrey(c, t, C); });
    // ---- Maya (left): pale; she turns away and coughs into the crook of her elbow
    const xm = 330, ym = 690, sm = 0.84;
    const exM = Object.assign({}, CVX.smile, { smile: 0.25 * okSmile, cheek: 0.15 * okSmile, shut: lerp(0.5, 0.85, up), closed: Math.min(1, up * 0.55 + 0.6 * jerk), squint: 0.35 * up, browIn: 0.35 + 0.35 * up - 0.1 * okSmile, fearBrow: 0.2 + 0.2 * okSmile, browUp: 0.15 + 0.15 * okSmile,
        lookX: lerp(lerp(0.3, 0.75, okSmile), -0.5, up), lookY: lerp(0.4, 0.35, up) - 0.2 * okSmile, yaw: lerp(lerp(0.16, 0.3, okSmile), -0.34, up), pitch: 0.05 + 0.1 * up + 0.08 * jerk, roll: lerp(0.03, -0.08, up) + 0.04 * jerk, lean: 0.2 + 0.2 * jerk,
        bodyYaw: lerp(0.12, -0.1, up), shoulders: 0.5 * jerk + 0.15 * up, jaw: 0.04 + 0.2 * jerk, pallor: 0.25, flush: 0.2, breath: 0.4 + 0.2 * Math.sin(t * 3) - 0.3 * jerk, blink: t < 21.55 ? hxBlink(t, 201, 2.8) : 0,
        hairLag: 0.25 * (cvKick(t, c1T, 3.2, 0.25) + 0.8 * cvKick(t, c2T, 3.2, 0.25)) });
    const BMm = cv2Body(xm, ym, sm, CV_MAYA_K, exM, { Lt });
    hvFace(ctx, xm, ym, sm, CV_MAYA_K, exM, Lt, t, { arms: { L: false, R: false } });
    // ---- Lily (right): her spoon; it stops halfway on the first cough; she looks up at her mother, then lowers it
    const look = smooth(span(t, 21.87, 22.02)), lowerS = smooth(span(t, 22.38, 22.8)), eatUp = t < 21.818 ? Math.sin(clamp((t - 21.37) / 0.42) * Math.PI) : 0;
    const xl = 790, yl = 965, sl = 0.7;
    const exL = Object.assign({}, CVX.kid, { smile: 0.15 * (1 - look), cheek: 0.2, open: 1 + 0.08 * look, wide: 0.15 * look, browUp: 0.2 + 0.45 * look, browIn: 0.15 + 0.45 * lowerS, fearBrow: 0.3 * lowerS, lookX: lerp(-0.1, -0.78, look), lookY: lerp(0.75, -0.15, look),
        yaw: lerp(-0.08, -0.3, look), pitch: lerp(0.12, -0.02, look), roll: lerp(0.0, 0.05, look), jaw: 0.08 * eatUp + 0.05 * look * (1 - lowerS), pout: 0.25 * lowerS, breath: 0.35 + 0.2 * Math.sin(t * 2.8), blink: t < 21.8 ? hxBlink(t, 202, 2.3) : 0,
        hairSwing: 0.3 * cvKick(t, 21.9, 3.2, 0.3) });
    const BL = cv2Body(xl, yl, sl, CV.lily, exL, { Lt });
    hvFace(ctx, xl, yl, sl, CV.lily, exL, Lt, t, { arms: { L: false, R: false } });
    // ---- the table and what is on it
    cvTableTop(ctx, 1355, { c0: '#9a8068', c1: '#5a4632' });
    cvTissues(ctx, 140, 1520, 0.9, 3);
    { const g = { x: 470, y: 1440 }; cv2Cup(ctx, g.x, g.y, 1.35, 0, Lt, { mug: '#c8603e' }); ttSmoke(ctx, t, g.x, g.y - 90, '#ffffff', 0.18, 21, 5, 160, 0.4); }
    { ctx.save(); ctx.translate(250, 1720); ctx.rotate(-0.2); ctx.fillStyle = '#c8ccd4'; ctx.fillRect(-70, -34, 140, 68); ctx.fillStyle = '#eef0f4'; for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) { if (k + j < 2) continue; ellipse(ctx, -48 + k * 32, -14 + j * 28, 10, 10); ctx.fill(); } ctx.restore(); }
    cvCerealBowl(ctx, 820, 1470, 0.85);
    { ctx.fillStyle = 'rgba(255,170,50,0.85)'; ctx.fillRect(990, 1320, 60, 130); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(992, 1322, 12, 126); }
    // ---- arms over the table. Lily: her spoon hand (left of her) and her other hand on the bowl's rim
    const sp = [lerp(lerp(705, 700, eatUp), 712, look) + 10 * lowerS, lerp(lerp(1330, 1190, eatUp), 1235, look * (1 - lowerS)) + 105 * lowerS * look];
    { const hand = { pose: 'hold', roll: 0.9 };
      cvArm2(ctx, BL.L[0], BL.L[1], sp[0], sp[1], sl, -1, CV.lily, Lt, { sleeve: 'pj', col: CV.lily.pj, gshade: BL.gshade, elbow: [BL.L[0] - 40, BL.L[1] + 230], handRot: -0.35, hand,
          handFn: (c, q) => { cvSpoon(c, q.wx + 34 * sl, q.wy - 90 * sl, 1.05, 0.35, 1 - lowerS); return cvHand2(c, q.wx, q.wy, sl, -0.35, -1, CV.lily.skin, Lt, Object.assign({ child: true, size: 0.78 }, hand)); } });
      cvArm2(ctx, BL.R[0], BL.R[1], 930, 1440, sl, 1, CV.lily, Lt, { sleeve: 'pj', col: CV.lily.pj, gshade: BL.gshade, elbow: [BL.R[0] + 60, BL.R[1] + 200], handRot: -0.6, hand: { pose: 'relaxed', roll: 0.4 } });
      cv2Caps(ctx, xl, yl, sl, CV.lily, exL, Lt, t, {}, [-1, 1]); }
    // Maya: her left arm resting on the table by her mug; her right comes up, its elbow in front of her mouth
    cvArm2(ctx, BMm.R[0], BMm.R[1], 560, 1470, sm, 1, CV_MAYA_K, Lt, { sleeve: 'knit', col: CV_MAYA_K.knit, gshade: BMm.gshade, elbow: [BMm.R[0] + 40, BMm.R[1] + 360], handRot: -1.3, hand: { pose: 'relaxed', roll: 0.2 } });
    // V5: a real cough into the elbow -- the arm folds, the point of the elbow comes up in front of her mouth and the
    // loosely closed hand goes back toward her other shoulder (V4 left the hand dangling out over Lily's head)
    const wrUp = [xm + 168 * sm, ym + 262 * sm + 8 * jerk], elUp = [xm - 52 * sm, ym + 150 * sm + 10 * jerk];
    const wr = [lerp(420, wrUp[0], up), lerp(1420, wrUp[1], up)], el = [lerp(BMm.L[0] - 30, elUp[0], up), lerp(1400, elUp[1], up)];
    cvArm2(ctx, BMm.L[0], BMm.L[1], wr[0], wr[1], sm, -1, CV_MAYA_K, Lt, { sleeve: 'knit', col: CV_MAYA_K.knit, gshade: BMm.gshade, elbow: el, handRot: lerp(4.68, 6.28 + 0.75, up), hand: { poseA: 'relaxed', poseB: 'fist', k: up, roll: lerp(0.3, 0.55, up), pitch: 0.85 * up } });
    cv2Caps(ctx, xm, ym, sm, CV_MAYA_K, exM, Lt, t, {}, [-1, 1]);
    ctx.restore();
}, { post: { grade: 'rgba(70,84,110,0.22)', vig: 0.95 }, name: 'S20 the kitchen table: the cough' });

// ================================================================ 21 · the coffee (23.182 – 25.455): loss of smell
// Close on Maya. Lily has just brought her a coffee (her small hands let go of the mug and leave the frame; she stays
// at the edge, out of focus, watching). Maya lifts it under her nose with a tired smile, closes her eyes and breathes in
// on the accent (23.64): nothing. Her eyes open; she looks into the cup, puzzled, and sniffs again, twice (24.45):
// nothing. Her eyes widen; she looks up to Lily. On the one-beat stop (25.0) everything holds, perfectly still.
function cvS21(ctx, lt, t0, o = {}) {
    const t = cvHold(t0, 25.0, 25.455), back = o.back || 0;   // back: the reprise at 54.5 (warm, she can smell it)
    const Lt = back ? { x: -0.5, key: '#ffe6c4', amb: '#4a3a30', rim: '#ffe0b0', rimK: 0.9, k: 1 } : { x: -0.5, key: '#e2e8f0', amb: '#3a4252', rim: '#c8d4e4', rimK: 0.6, k: 0.95 };
    const z = 1.02 + 0.03 * clamp(lt / 2.27) + (back ? 0 : 0.035 * smooth(span(t0, 25.0, 25.12)));
    ctx.save(); ctx.translate(520, 860); ctx.scale(z, z); ctx.translate(-520, -860);
    soft(ctx, back ? 's21bgB' : 's21bg', 8, c => { const C = cvCam({ X: -0.2, Y: 1.4, hy: 760, f: 1050 }); if (back) cvKitchen(c, t, C, { tv: 0, sun: 1, steam: 1 }); else cvKitchenGrey(c, t, C); });
    if (back) glow(ctx, 760, 400, 760, '#fff0d0', 0.25);
    const k = o.k;   // the acting keys
    const xm = 470, ym = 720, sm = 1.15;
    const ex = o.ex(t);
    const BMm = cv2Body(xm, ym, sm, CV_MAYA_K, ex, { Lt });
    const cup = o.cup(t), cupS = 2.0, elA = [BMm.L[0] + 30, BMm.L[1] + 430 * sm - 120 * o.lift(t)];
    const gA = cv2CupHold(null, cup[0], cup[1], cupS, cup[2], -1, CV_MAYA_K, Lt, { elbow: elA, geom: true, cup: { mug: '#3a6a8a' } });
    const holdA = c => { c.save(); c.setTransform(CV2_BASE); cv2CupHold(c, cup[0], cup[1], cupS, cup[2], -1, CV_MAYA_K, Lt, { elbow: elA, squeeze: 0.3, cup: { mug: '#3a6a8a' } }); c.restore(); };
    hvFace(ctx, xm, ym, sm, CV_MAYA_K, ex, Lt, t, { arms: { L: { w: gA.wrist, elbow: elA, handFn: holdA, shadow: true, shadowK: 1.5, gshade: null, topLit: true }, R: { behind: true, swing: 0.03 } } });
    cv2CupHold(ctx, cup[0], cup[1], cupS, cup[2], -1, CV_MAYA_K, Lt, { elbow: elA, squeeze: 0.3, over: true, cup: { mug: '#3a6a8a' } });
    // the steam: past her nose (frozen with everything on the stop)
    ttSmoke(ctx, t, cup[0], cup[1] - 120 * cupS / 2 - 10, '#ffffff', back ? 0.3 : 0.24, 211, 6, 300, 0.55);
    if (o.after) o.after(ctx, t, Lt);
    // Lily at the right edge, near the lens, out of focus, watching her mother
    cvBlurLayer(ctx, back ? 's21lB' : 's21l', 9, c => { const ex2 = o.lily(t); hvFace(c, 1130, 1210, 1.2, CV.lily, ex2, Lt, t, { arms: { L: false, R: false } }); });
    // her small hands leaving the mug at the start (out of focus, sliding out to the right)
    if (o.hands) { const u = clamp((t - 23.182) / 0.3); if (u < 1) cvBlurLayer(ctx, 's21h', 7, c => { for (const dy of [0, 70]) cvHand2(c, lerp(cup[0] + 110, 1250, easeIn(u, 2)), cup[1] - 30 + dy, 0.95, -Math.PI / 2 - 0.2, 1, CV.lily.skin, Lt, { pose: 'cup', roll: -0.6, child: true, size: 0.78 }); }); }
    ctx.restore();
    if (!back && t0 >= 25.0) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${0.55 * smooth(span(t0, 25.0, 25.1))})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
shot(23.182, 25.455, (ctx, lt, t) => {
    cvS21(ctx, lt, t, {
        lift: t => smooth(span(t, 23.3, 23.58)),
        cup: t => { const l = smooth(span(t, 23.3, 23.58)), sn = t >= 24.45 ? Math.exp(-(t - 24.45) / 0.06) + (t >= 24.6 ? Math.exp(-(t - 24.6) / 0.06) : 0) : 0, lw = smooth(span(t, 24.68, 24.92));
            return [lerp(560, 512, l) + 4 * sn, lerp(1290, 1010, l) - 6 * sn + 40 * lw, lerp(0.08, -0.02, l)]; },
        ex: t => { const l = smooth(span(t, 23.3, 23.58)), inh = smooth(span(t, 23.6, 23.75)) * (1 - smooth(span(t, 24.0, 24.12))), open2 = smooth(span(t, 24.02, 24.14)), puzzled = smooth(span(t, 24.1, 24.3));
            const sn = (t >= 24.45 ? Math.exp(-(t - 24.45) / 0.06) : 0) + (t >= 24.6 ? Math.exp(-(t - 24.6) / 0.06) : 0), real = smooth(span(t, 24.7, 24.9));
            return Object.assign({}, CVX.smile, { smile: lerp(0.35, 0.5, l) * (1 - puzzled), cheek: 0.3 * (1 - puzzled), closed: Math.max(0, l * smooth(span(t, 23.48, 23.6)) - open2) * 0.95, shut: lerp(0.55, 0.3, real), wide: 0.35 * real,
                squint: 0.25 * sn, flare: 0.6 * inh + 0.7 * sn, browIn: 0.15 + 0.45 * puzzled - 0.1 * real, browUp: 0.15 + 0.15 * puzzled + 0.4 * real, fearBrow: 0.45 * real,
                lookX: lerp(lerp(0.15, 0.05, puzzled), 0.8, real), lookY: lerp(lerp(0.3, 0.7, puzzled), 0.05, real), yaw: lerp(0.05, 0.22, real), pitch: lerp(0.02, 0.1, l) + 0.06 * puzzled * (1 - real) - 0.06 * inh + 0.04 * sn, roll: 0.03 + 0.03 * puzzled,
                shoulders: 0.35 * inh, breath: 0.3 + 0.6 * inh + 0.2 * sn, jaw: 0.03 + 0.06 * real, pallor: 0.22, flush: 0.12, blink: t < 23.3 ? hxBlink(t, 211, 2.6) : 0, lean: 0.12 * l }); },
        lily: t => Object.assign({}, CVX.kid, { yaw: -0.45, lookX: -0.85, lookY: -0.3, pitch: -0.05, smile: lerp(0.45, 0, smooth(span(t, 24.2, 24.6))), browUp: lerp(0.3, 0.6, smooth(span(t, 24.6, 24.9))), browIn: 0.35 * smooth(span(t, 24.6, 24.9)), blink: 0 }) });
}, { post: { grade: 'rgba(70,84,110,0.2)', vig: 0.95 }, name: 'S21 the coffee: loss of smell (the stop)' });
