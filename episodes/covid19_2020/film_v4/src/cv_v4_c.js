// ============================================================================
// COVID-19 · V4 full film, part C (32.727 – 40.0): she cannot breathe; Lily's tear and her grandmother's hands; the
// stretcher; Lily at the window in the ambulance's lights; the ambulance goes.
// ============================================================================
'use strict';
const CV_GRAN = Object.assign({}, cvPerson(907, { female: true, child: false, age: 0.9 }), { name: 'gran', hair: 'bun', hairCol: '#d4d0cc', grey: 1, facemask: 'cloth', maskCol: '#7a9ab8', top: 'cardigan', knit: '#5e7050', tee: '#e8e2d6', age: 0.9, v2: true, glasses: 'wire' });
const CV_GLOVE = { base: '#7a9ae0', dark: '#2a3a8a', light: '#b8ccf4', lip: '#7a9ae0', lipL: '#7a9ae0', gum: '#7a9ae0' };
const CV_MON = CV_EV('monitor');
function cvKitchenNight(c, t, C) {
    cvKitchen(c, t, C, { tv: 0, sun: 0, steam: 0 });
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(46,62,112,0.92)'; c.fillRect(0, 0, W, H); c.restore();
}
// ================================================================ 26 · she cannot breathe (32.727 – 34.545)
// The kitchen at night, only the moon through the window and the hall light behind. Maya leans on the table on both
// hands, head down, gasping; on each pair of monitor blips she heaves for air (shoulders up, head lifting, mouth open)
// and gets almost nothing. Behind her, in the doorway, Lily in her pyjamas clutches her bunny, afraid to come in.
shot(32.727, 34.545, (ctx, lt, t) => {
    const Lt = { x: -0.55, key: '#9ab4e8', amb: '#0a1226', rim: '#ffc890', rimK: 0.9, k: 0.78 };
    const z = 1.03 + 0.05 * easeInOut(lt / 1.82, 2); ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900);
    soft(ctx, 's26bg', 6, c => { const C = cvCam({ X: 0.4, Y: 1.3, hy: 640, f: 880 }); cvKitchenNight(c, t, C); glow(c, 260, 520, 600, '#7a9ad8', 0.22); });
    // the doorway to the hall (right): a white frame, the hall's warm night-light beyond
    const dx0 = 740, dx1 = 1010, dy0 = 380;
    ctx.fillStyle = lg(ctx, 0, dy0, 0, 1400, [[0, '#4a3020'], [1, '#2a1a12']]); ctx.fillRect(dx0, dy0, dx1 - dx0, 1100); glow(ctx, 900, 700, 400, '#ffb870', 0.45);
    ctx.fillStyle = '#3a4258'; ctx.fillRect(dx0 - 34, dy0 - 34, 34, 1100); ctx.fillRect(dx0 - 34, dy0 - 34, dx1 - dx0 + 68, 34); ctx.fillRect(dx1, dy0 - 34, 34, 1100);
    // Lily in the doorway, half behind the jamb, the bunny squeezed to her chest; her eyes on her mother
    { const gasp = hvPls(CV_MON, t, 0.25), exL = Object.assign({}, CVX.kid, { smile: 0, cheek: 0.1, browUp: 0.55, browIn: 0.55, fearBrow: 0.5, wide: 0.15 + 0.15 * gasp, lookX: -0.75, lookY: 0.35, yaw: -0.25, pitch: 0.06, roll: 0.06, pout: 0.4, tear: 0.4, breath: 0.4 + 0.2 * Math.sin(t * 3.5), blink: hxBlink(t, 261, 3.0), reflect: [{ x: 0.5, y: -0.3, col: '#ffd8a0', a: 0.4 }] });
      const xl = 860, yl = 770, sl = 0.5, BL = cv2Body(xl, yl, sl, CV.lily, exL, { Lt: Object.assign({}, Lt, { x: 0.6, key: '#ffd0a0', rim: '#ffd8a8' }) }), LtL = { x: 0.6, key: '#e8c8a8', amb: '#1a1422', rim: '#ffcf98', rimK: 1.1, k: 0.85 };
      ctx.save(); ctx.beginPath(); ctx.rect(dx0 - 34 + 0, 0, 2000, 2000); ctx.clip();
      const bx = xl - 10, by = yl + 330 * sl;
      hvFace(ctx, xl, yl, sl, CV.lily, exL, LtL, t, { arms: { L: { w: [bx - 60 * sl, by + 110 * sl], elbow: [BL.L[0] - 10, BL.L[1] + 230 * sl], noHand: true }, R: { w: [bx + 70 * sl, by + 120 * sl], elbow: [BL.R[0] + 10, BL.R[1] + 230 * sl], noHand: true } } });
      cvBunny(ctx, bx, by, 0.8 * sl, -0.1, t, { squeeze: 0.6, lx: 0.6 });
      for (const sd of [-1, 1]) cvHand2(ctx, bx + sd * 62 * sl, by + 70 * sl, sl, sd * 0.9, sd, CV.lily.skin, LtL, { pose: 'hold', roll: 0.3, child: true, size: 0.78 });
      ctx.restore();
      // the jamb in front of her near side
      ctx.fillStyle = lg(ctx, dx0 - 34, 0, dx0, 0, [[0, '#2a3044'], [1, '#4a5470']]); ctx.fillRect(dx0 - 34, dy0 - 34, 34, 1100); }
    // ---- Maya: leaning on the table, gasping; the heaves come on the monitor pairs
    const heave = hvPls(CV_MON, t, 0.16), fast = Math.sin(t * 9.5), xm = 400, ym = 640, sm = 0.95;
    const exM = Object.assign({}, CVX.smile, { smile: 0, cheek: 0, closed: 0.75 - 0.55 * heave, shut: 0, squint: 0.3, browIn: 0.75, fearBrow: 0.65, browUp: 0.3 + 0.35 * heave, jaw: 0.26 + 0.06 * fast + 0.4 * heave, wide: 0.25 * heave, flare: 0.5 + 0.4 * heave,
        lookX: -0.35, lookY: 0.75 - 0.6 * heave, yaw: -0.32, pitch: 0.3 - 0.26 * heave, roll: 0.07, lean: 0.7 - 0.2 * heave, shoulders: 0.25 + 0.15 * fast * 0.3 + 0.7 * heave, breath: 0.5 + 0.2 * fast + 0.6 * heave,
        sweat: 0.7, pallor: 0.4, flush: 0.1, blink: 0, hairLag: 0.2 * heave });
    const BM_ = cv2Body(xm, ym, sm, CV_MAYA_K, exM, { Lt });
    hvFace(ctx, xm, ym, sm, CV_MAYA_K, exM, Lt, t, { arms: { L: false, R: false } });
    cvTableTop(ctx, 1352, { c0: '#3a3a4e', c1: '#1a1a26' });
    // her hands on the table's edge: elbows out, the fingers curled over the edge, gripping on each heave
    for (const sd of [-1, 1]) { const sk = sd < 0 ? BM_.L : BM_.R, w = [xm + sd * (sd < 0 ? 330 : 270) * sm, 1306 - 6 * heave], el = [sk[0] + sd * 175 * sm, sk[1] + 235 * sm - 34 * heave];
        cvArm2(ctx, sk[0], sk[1], w[0], w[1], sm, sd, CV_MAYA_K, Lt, { sleeve: 'knit', col: CV_MAYA_K.knit, gshade: BM_.gshade, elbow: el, handRot: Math.PI + sd * 0.12, hand: { poseA: 'clasp', poseB: 'fist', k: 0.2 + 0.45 * heave, roll: -sd * 0.12, size: 0.9 } }); }
    cv2Caps(ctx, xm, ym, sm, CV_MAYA_K, exM, Lt, t, {}, [-1, 1]);
    // a glass of water knocked on its side on the table, a crumpled tissue
    ctx.fillStyle = 'rgba(180,200,240,0.4)'; ctx.save(); ctx.translate(850, 1560); ctx.rotate(1.3); ctx.beginPath(); ctx.roundRect(-50, -90, 100, 180, 10); ctx.fill(); ctx.restore();
    ctx.fillStyle = 'rgba(180,200,240,0.18)'; ctx.beginPath(); ctx.ellipse(760, 1640, 200, 40, -0.1, 0, TAU); ctx.fill();
    ctx.restore();
}, { post: { grade: 'rgba(20,30,90,0.26)', vig: 1.1 }, name: 'S26 night kitchen: she cannot breathe' });

// ================================================================ 27 · Lily's tear (34.545 – 36.364)
// Close on Lily: she holds the bunny under her chin; her lip trembles and a tear runs down. Her grandmother (masked,
// just arrived) comes in behind her, out of focus, and lays both hands on her shoulders; Lily shuts her eyes and leans
// back into her. Outside, the ambulance's lights begin to sweep the room.
shot(34.545, 36.364, (ctx, lt, t) => {
    const st = cvStrobe(t), strobeK = smooth(span(t, 35.6, 36.0));
    const Lt = { x: 0.45, key: '#d8c8b8', amb: '#141626', rim: st.r > st.b ? '#ff6a5a' : '#6a8aff', rimK: 0.4 + 0.9 * strobeK * Math.max(st.r, st.b), k: 0.85 };
    const z = 1.02 + 0.04 * lt / 1.82; ctx.save(); ctx.translate(540, 820); ctx.scale(z, z); ctx.translate(-540, -820);
    const comes = easeInOut(clamp((t - 35.15) / 0.45), 2), lean = smooth(span(t, 35.6, 36.0));
    soft(ctx, 's27bg', 7, c => { const C = cvCam({ X: 1.2, Y: 1.1, hy: 700, f: 900 }); cvKitchenNight(c, t, C); glow(c, 900, 500, 600, '#ffb070', 0.3); });
    cvStrobeWash(ctx, { r: st.r * strobeK, b: st.b * strobeK }, 1000, 400, 1400, 0.6);
    // the grandmother behind (soft): she steps in behind Lily and bends over her
    const gx = lerp(380, 540, comes), gy = lerp(420, 330, comes), exG = { smile: 0.25, cheek: 0.25, browUp: 0.4, browIn: 0.35, lookX: 0.05, lookY: 0.75, yaw: 0.05, pitch: 0.2, roll: 0.06 - 0.06 * comes, blink: 0 }, BG = cv2Body(gx, gy, 1.0, CV_GRAN, exG, { Lt });
    cvBlurLayer(ctx, 's27g', 9, c => hvFace(c, gx, gy, 1.0, CV_GRAN, exG, Lt, t, { arms: { L: false, R: false } }), comes);
    // Lily
    const trem = Math.sin(t * 31) * 0.5 + Math.sin(t * 19) * 0.5, xl = 560 - 20 * lean, yl = 900 - 10 * lean, sl = 1.32;
    const exL = Object.assign({}, CVX.kid, { smile: 0, cheek: 0.15, browUp: 0.6 - 0.2 * lean, browIn: 0.6, fearBrow: 0.6 - 0.3 * lean, open: 1.0, closed: 0.92 * lean, lookX: -0.15, lookY: 0.25, yaw: -0.12 + 0.06 * lean, pitch: 0.08 - 0.1 * lean, roll: 0.04 - 0.12 * lean,
        pout: 0.65, jaw: 0.03 + 0.025 * trem * (1 - lean), tear: 0.9, stream: smooth(span(t, 34.7, 35.5)), flush: 0.25, breath: 0.45 + 0.3 * Math.sin(t * 4.2), blink: t < 35.4 ? hxBlink(t, 271, 2.2) : 0,
        reflect: [{ x: 0.6, y: -0.3, col: st.r > st.b ? '#ff4a3a' : '#5a8aff', a: 0.5 * strobeK * Math.max(st.r, st.b) }] });
    const BL = cv2Body(xl, yl, sl, CV.lily, exL, { Lt }), bx = xl + 30, by = yl + 420 * sl;
    hvFace(ctx, xl, yl, sl, CV.lily, exL, Lt, t, { arms: { L: { w: [bx - 120 * sl, by + 150 * sl], elbow: [BL.L[0] + 10, BL.L[1] + 260 * sl], noHand: true }, R: { w: [bx + 120 * sl, by + 160 * sl], elbow: [BL.R[0] - 10, BL.R[1] + 260 * sl], noHand: true } } });
    cvBunny(ctx, bx, by, 0.95 * sl, 0.05, t, { squeeze: 0.7, lx: 0.45 });
    for (const sd of [-1, 1]) cvHand2(ctx, bx + sd * 115 * sl, by + 120 * sl, sl, sd * 0.75, sd, CV.lily.skin, Lt, { pose: 'hold', roll: 0.35, child: true, size: 0.78 });
    // her grandmother's arms come down over Lily's shoulders: upper arms from her own shoulders, elbows out, hands draped
    const down = easeInOut(clamp((t - 35.22) / 0.42), 2);
    if (down > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-500, -500, W + 1000, H + 1000); ctx.ellipse(xl + 2, yl - 70 * sl, 265 * sl, 300 * sl, 0, 0, TAU); ctx.clip('evenodd');
        for (const sd of [-1, 1]) { const sh = sd < 0 ? BL.L : BL.R, sk = sd < 0 ? BG.L : BG.R, w = [sh[0] - sd * 6 * sl, sh[1] - 168 * sl - 260 * (1 - down)], el = [sk[0] + sd * (150 + 40 * down), lerp(sk[1] + 120, (sk[1] + w[1]) / 2 + 70, down)];
            ctx.globalAlpha = clamp(down * 3); cvArm2(ctx, sk[0], sk[1], w[0], w[1], 1.0, sd, CV_GRAN, Lt, { sleeve: 'knit', col: CV_GRAN.knit, elbow: el, handRot: Math.PI - sd * 0.3, hand: { pose: 'drape', roll: sd * 0.12, size: 0.95 }, topLit: true }); }
        ctx.restore(); }
    ctx.restore();
}, { post: { grade: 'rgba(30,30,80,0.22)', vig: 1.05 }, name: "S27 Lily's tear, her grandmother's hands" });

// ================================================================ 28 · the stretcher (36.364 – 38.182)
// From straight above, moving with them: Maya on the stretcher under a grey blanket, strapped in, an oxygen mask on;
// the paramedics' blue gloves on the head bar and the side rail; the wet pavement slides away beneath, washed red and
// blue. Her eyes are half open on the sky; then they move to the side -- toward the house, toward Lily. At the end the
// ambulance's roof slides over the top of the frame as they load her in.
function cvGownSleeve(ctx, x0, y0, x1, y1, w0, w1, o = {}) {
    const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, nx = -uy, ny = ux, base = o.col || '#2f5a4a', lit = o.lit ?? 1;
    const P = (u, v, w) => [x0 + dx * u + nx * v * w, y0 + dy * u + ny * v * w];
    ctx.save(); ctx.lineJoin = 'round';
    ctx.beginPath(); const W_ = u => lerp(w0, w1, u) * (1 + 0.06 * Math.sin(u * 9 + (o.seed || 0)));
    for (let k = 0; k <= 12; k++) { const u = k / 12, q = P(u, -0.5, W_(u)); k ? ctx.lineTo(...q) : ctx.moveTo(...q); }
    for (let k = 12; k >= 0; k--) { const u = k / 12, q = P(u, 0.5, W_(u)); ctx.lineTo(...q); } ctx.closePath();
    const g = ctx.createLinearGradient(...P(0.5, -0.5, w0), ...P(0.5, 0.5, w0)); g.addColorStop(0, cvMixH(base, '#000000', 0.45 - 0.2 * lit)); g.addColorStop(0.45 + 0.1 * lit, cvMixH(base, '#ffffff', 0.18 * lit)); g.addColorStop(1, cvMixH(base, '#000000', 0.3)); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(8,14,12,0.7)'; ctx.lineWidth = 3; ctx.stroke();
    // a reflective band, folds, the cuff
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(220,230,235,0.8)'; ctx.lineWidth = w0 * 0.12; const r0 = P(0.42, -0.6, w0), r1 = P(0.42, 0.6, w0); ctx.beginPath(); ctx.moveTo(...r0); ctx.lineTo(...r1); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4; for (const [u, v] of [[0.6, -0.2], [0.72, 0.15], [0.8, -0.1]]) { const q0 = P(u, v - 0.25, w1), q1 = P(u + 0.06, v + 0.2, w1); ctx.beginPath(); ctx.moveTo(...q0); ctx.quadraticCurveTo(...P(u + 0.05, v, w1), ...q1); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = cvMixH(base, '#000000', 0.35); const c0 = P(0.94, -0.52, w1), c1 = P(0.94, 0.52, w1), c2 = P(1.0, 0.46, w1), c3 = P(1.0, -0.46, w1); ctx.beginPath(); ctx.moveTo(...c0); ctx.lineTo(...c1); ctx.lineTo(...c2); ctx.lineTo(...c3); ctx.closePath(); ctx.fill();
    ctx.restore();
}
shot(36.364, 38.182, (ctx, lt, t) => {
    const st = cvStrobe(t), Lt = { x: st.r > st.b ? -0.5 : 0.5, key: cvMixH('#c8d4f0', st.r > st.b ? '#ffb0a8' : '#a8c0ff', 0.4 * Math.max(st.r, st.b)), amb: '#0e1424', rim: st.r > st.b ? '#ff5a4a' : '#6a8aff', rimK: 0.9, k: 0.8 };
    const scroll = lt * 620, sway = 0.012 * Math.sin(t * 5.5), z = 1.2 + 0.04 * lt / 1.82;
    // the ground: pavement slabs, the wet road, puddles with the lights in them, leaves
    ctx.fillStyle = '#1c2230'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(0, scroll % 240); ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 4; for (let y = -480; y < H + 240; y += 240) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } for (let x = 60; x < W; x += 300) { ctx.beginPath(); ctx.moveTo(x, -480); ctx.lineTo(x, H + 240); ctx.stroke(); } ctx.restore();
    { const r = rngFrom(281); for (let k = 0; k < 7; k++) { const px = r() * W, py = ((r() * 2400 + scroll) % 2400) - 240, rx = 90 + r() * 160; ctx.fillStyle = col(st.r > st.b ? '#ff4a3a' : '#4a6aff', 0.12 + 0.18 * Math.max(st.r, st.b)); ctx.beginPath(); ctx.ellipse(px, py, rx, rx * 0.5, 0.3, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(160,180,220,0.1)'; ctx.beginPath(); ctx.ellipse(px, py, rx * 0.8, rx * 0.35, 0.3, 0, TAU); ctx.fill(); }
      for (let k = 0; k < 10; k++) { const px = r() * W, py = ((r() * 2400 + scroll) % 2400) - 240; ctx.fillStyle = ['#8a6a2a', '#6a4a20', '#9a7a3a'][k % 3]; ellipse(ctx, px, py, 16, 9, r() * 3); ctx.fill(); } }
    ctx.save(); ctx.translate(540, 600); ctx.scale(z, z); ctx.translate(-540, -600); ctx.translate(540, 960); ctx.rotate(sway); ctx.translate(-540, -960);
    // the stretcher: shadow, frame, the head bar, mattress, pillow
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.roundRect(300, 300, 520, 1800, 60); ctx.fill();
    ctx.fillStyle = lg(ctx, 280, 0, 800, 0, [[0, '#8a929e'], [0.5, '#d8dee6'], [1, '#6a727e']]); ctx.beginPath(); ctx.roundRect(268, 230, 544, 1800, 40); ctx.fill();
    ctx.fillStyle = '#2a3440'; ctx.beginPath(); ctx.roundRect(296, 256, 488, 1800, 34); ctx.fill();
    ctx.fillStyle = lg(ctx, 300, 0, 780, 0, [[0, '#c8d0dc'], [0.5, '#f2f4f8'], [1, '#b8c0cc']]); ctx.beginPath(); ctx.roundRect(304, 264, 472, 1800, 30); ctx.fill();
    ctx.lineCap = 'round'; ctx.strokeStyle = '#3a424e'; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(300, 196); ctx.lineTo(780, 196); ctx.stroke(); ctx.strokeStyle = lg(ctx, 0, 182, 0, 210, [[0, '#f2f6fa'], [0.5, '#aab2bc'], [1, '#5a626e']]); ctx.lineWidth = 22; ctx.stroke();
    for (const x of [300, 780]) { ctx.strokeStyle = '#8a929e'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(x, 196); ctx.lineTo(x, 262); ctx.stroke(); }
    ctx.fillStyle = '#eef0f4'; ctx.beginPath(); ctx.roundRect(330, 290, 420, 300, 60); ctx.fill(); ctx.strokeStyle = 'rgba(80,90,110,0.3)'; ctx.lineWidth = 3; ctx.stroke();
    cvHairSpread(ctx, 540, 520, 0.72, CV_MAYA_K.hairCol, 282, t);
    const side = smooth(span(t, 37.3, 37.7)), ex = Object.assign({}, CVX.smile, { smile: 0, cheek: 0, o2: 1, o2rate: 5, shut: 0.78, closed: 0.25 + 0.2 * Math.sin(t * 1.3) ** 2, browIn: 0.55, fearBrow: 0.45 + 0.2 * side, browUp: 0.25 + 0.2 * side,
        lookX: lerp(0.0, 0.85, side), lookY: lerp(-0.6, -0.2, side), yaw: 0.05 + 0.12 * side, roll: 0.06, pitch: 0, jaw: 0.18, sweat: 0.7, pallor: 0.42, breath: 0.6 + 0.3 * Math.sin(t * 7), blink: 0, tear: 0.4 * side });
    hvFace(ctx, 540, 520, 0.72, CV_MAYA_K, ex, Lt, t, { arms: { L: false, R: false } });
    // the grey blanket over her body: the chest, the hips and legs raise it along the middle, it falls to the rails
    { const top = 520 + 372 * 0.72, br = 0.5 + 0.5 * Math.sin(t * 7);
      ctx.fillStyle = lg(ctx, 296, 0, 784, 0, [[0, '#4a5262'], [0.25, '#6a7384'], [0.5, '#747e90'], [0.75, '#6a7384'], [1, '#465060']]);
      ctx.beginPath(); ctx.moveTo(300, top + 40); ctx.bezierCurveTo(360, top - 10 - 6 * br, 720, top - 10 - 6 * br, 780, top + 40); ctx.lineTo(790, H + 300); ctx.lineTo(290, H + 300); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip();
      // the body's ridge (chest, belly, the two legs) as soft highlights; the fold-down to each side as soft shade
      const softE = (x, y, rx, ry, c, a) => { ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.fillStyle = rg(ctx, 0, 0, 0, rx, [[0, col(c, a)], [1, col(c, 0)]]); ctx.fillRect(-rx, -rx, 2 * rx, 2 * rx); ctx.restore(); };
      softE(540, top + 170, 230, 150 + 6 * br, '#d8e0ee', 0.32); softE(540, top + 540, 200, 200, '#d8e0ee', 0.22);
      for (const sd of [-1, 1]) { softE(540 + sd * 72, top + 1000, 90, 380, '#d8e0ee', 0.22); softE(540 + sd * 225, top + 600, 70, 800, '#0a0e18', 0.35); }
      softE(540, top + 1040, 26, 320, '#0a0e18', 0.3);
      ctx.strokeStyle = 'rgba(20,26,38,0.22)'; ctx.lineWidth = 4; for (const [x, y, c] of [[380, top + 180, 40], [690, top + 220, -40], [430, top + 700, 30], [650, top + 760, -30], [470, top + 380, 18], [610, top + 420, -22]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + c, y + 90, x + c * 0.4, y + 200); ctx.stroke(); }
      { const r = rngFrom(283); ctx.fillStyle = 'rgba(255,255,255,0.05)'; for (let k = 0; k < 500; k++) ctx.fillRect(300 + r() * 480, top + r() * 1500, 3, 3); }
      ctx.restore();
      // the folded top edge of the blanket under her chin
      ctx.strokeStyle = '#9aa4b6'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(310, top + 48); ctx.bezierCurveTo(370, top + 4 - 6 * br, 710, top + 4 - 6 * br, 770, top + 48); ctx.stroke();
      for (const y of [top + 250, top + 800]) { ctx.fillStyle = '#16181e'; ctx.beginPath(); ctx.moveTo(268, y); ctx.bezierCurveTo(400, y - 20, 680, y - 20, 812, y); ctx.lineTo(812, y + 46); ctx.bezierCurveTo(680, y + 26, 400, y + 26, 268, y + 46); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#c8b040'; ctx.fillRect(500, y - 12, 80, 40); ctx.fillStyle = '#3a3c44'; ctx.fillRect(516, y - 4, 48, 22); } }
    // her arms lie on the blanket, the hands folded on her belly; the oximeter's red light on her finger
    { const br = Math.sin(t * 7) * 3, LtA = Object.assign({}, Lt, { x: -0.2 });
      for (const sd of [-1, 1]) { const sh = [540 + sd * 165, 812 + br], wr = [540 + sd * 52, 1118 + br + sd * 22], el = [540 + sd * 215, 1010 + br];
        cvArm2(ctx, sh[0], sh[1], wr[0], wr[1], 0.72, sd, CV_MAYA_K, LtA, { sleeve: 'knit', col: CV_MAYA_K.knit, elbow: el, topLit: true, shadowK: 1.4, handRot: (sd < 0 ? 0.35 : Math.PI - 0.35) + Math.PI / 2, hand: { pose: 'relaxed', roll: 0, size: 1 } }); }
    }
    // the oxygen bottle and its tube by her legs
    ctx.fillStyle = lg(ctx, 640, 0, 760, 0, [[0, '#2a6a3a'], [0.5, '#4aa85a'], [1, '#1a4a2a']]); ctx.beginPath(); ctx.roundRect(640, 1500, 110, 420, 50); ctx.fill(); ctx.fillStyle = '#d8dce0'; ctx.fillRect(668, 1470, 54, 40);
    ctx.strokeStyle = 'rgba(120,210,160,0.8)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(695, 1480); ctx.bezierCurveTo(760, 1200, 700, 900, 600, 720); ctx.stroke();
    // the paramedics: two at the head end pulling (their green sleeves from above), one walking alongside with a hand on the rail
    const pull = 0.5 + 0.5 * Math.sin(t * 5.5 + 1);
    for (const [x, y, rot, sd, sx, sy, w0, w1] of [[372, 120, Math.PI * 0.99, -1, 300, -260, 150, 96], [708, 118, Math.PI * 1.01, 1, 780, -260, 150, 96], [868, 1420, Math.PI * 1.5, 1, 1300, 1460, 160, 100]]) {
        const yy = y - (sd < 0 && y < 200 ? 4 * pull : 0);
        cvGownSleeve(ctx, sx, sy, x + (y < 200 ? 0 : 40), yy - (y < 200 ? 30 : 0), w0, w1, { seed: x, lit: Lt.x * sd > 0 ? 1 : 0.4 });
        cvHand2(ctx, x, yy + (y < 200 ? 22 : 0), y < 200 ? 0.92 : 1.0, rot, sd, CV_GLOVE, Lt, { pose: 'clasp', roll: y < 200 ? 0.3 * -sd + 0.25 : 0.35 }); }
    // the ambulance's roof slides over the head end as they load her in
    const amb = easeInOut(clamp((t - 37.48) / 0.62), 2);
    if (amb > 0) { const y1 = lerp(-260, 250, amb);
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(130, y1, 820, 70);
        for (const sd of [-1, 1]) { const x = 540 + sd * 400; ctx.fillStyle = '#dfe4ea'; ctx.fillRect(x - 12, y1, 24, 330); ctx.fillStyle = '#c0362c'; ctx.fillRect(x - 12, y1 + 120, 24, 50); }
        ctx.fillStyle = lg(ctx, 130, 0, 950, 0, [[0, '#b8c0ca'], [0.15, '#eef2f6'], [0.85, '#e6eaf0'], [1, '#a8b0ba']]); ctx.beginPath(); ctx.roundRect(130, y1 - 1400, 820, 1400, 30); ctx.fill();
        ctx.fillStyle = '#c0362c'; ctx.fillRect(130, y1 - 40, 820, 22); ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let k = 0; k < 4; k++) ctx.fillRect(220 + k * 180, y1 - 700, 120, 520);
        // the light bar on the roof's rear edge
        const ly = y1 - 110; ctx.fillStyle = '#2a2e36'; ctx.beginPath(); ctx.roundRect(260, ly - 30, 560, 60, 20); ctx.fill();
        for (let k = 0; k < 6; k++) { const red = k < 3, a = red ? st.r : st.b, cx = 300 + k * 96; ctx.fillStyle = red ? cvMixH('#6a1a1a', '#ff6a5a', a) : cvMixH('#1a2a6a', '#7aa0ff', a); ctx.beginPath(); ctx.roundRect(cx - 38, ly - 20, 76, 40, 10); ctx.fill(); glow(ctx, cx, ly, 160, red ? '#ff3a2a' : '#3a6aff', 0.6 * a); } }
    ctx.restore();
    cvStrobeWash(ctx, st, st.r > st.b ? 0 : W, 600, 1500, 0.55);
}, { post: { grade: 'rgba(20,24,70,0.22)', vig: 1.05 }, name: 'S28 the stretcher, from above' });

// ================================================================ 29 · Lily at the window, the lights (38.182 – 39.091)
// The window from the opening of the lockdown, again: now the red and blue lights sweep the brick and the glass. Lily's
// palm is on the pane, her face wet, her eyes following the ambulance down in the street; her grandmother behind her,
// her hands on Lily's shoulders.
shot(38.182, 39.091, (ctx, lt, t) => {
    const G = CV_S17, st = cvStrobe(t), z = 1.12 + 0.06 * lt / 0.909;
    ctx.save(); ctx.translate(560, 1100); ctx.scale(z, z); ctx.translate(-560, -1100);
    cvS17Outside(ctx, t, lt);
    ctx.save(); ctx.beginPath(); ctx.rect(G.gx0, G.gy0, G.gx1 - G.gx0, G.gy1 - G.gy0); ctx.clip();
    soft(ctx, 's17room', 6, c => cvS17Room(c, t));
    const Lt = { x: 0.55, key: '#ffd8a8', amb: '#2a1a26', rim: st.r > st.b ? '#ff5a4a' : '#5a7aff', rimK: 0.6 + 0.9 * Math.max(st.r, st.b), k: 0.9 };
    // the grandmother behind (taller, to the left)
    const exG = { smile: 0, browUp: 0.4, browIn: 0.5, fearBrow: 0.3, lookX: 0.4, lookY: 0.55, yaw: 0.1, pitch: 0.08, blink: hxBlink(t, 291, 2.8), reflect: [{ x: 0.5, y: -0.3, col: st.r > st.b ? '#ff4a3a' : '#5a8aff', a: 0.5 * Math.max(st.r, st.b) }] };
    hvFace(ctx, 360, 700, 0.8, CV_GRAN, exG, Lt, t, { arms: { L: false, R: false } });
    const exL = Object.assign({}, CVX.kid, { smile: 0, cheek: 0.1, browUp: 0.55, browIn: 0.6, fearBrow: 0.55, lookX: 0.25 + 0.15 * lt, lookY: 0.75, yaw: 0.1, pitch: 0.12, roll: -0.04, pout: 0.6, tear: 1, stream: 1, jaw: 0.03, breath: 0.5 + 0.3 * Math.sin(t * 4.4), blink: 0,
        reflect: [{ x: 0.42, y: -0.32, col: '#ff4a3a', a: 0.3 + 0.6 * st.r }, { x: 0.78, y: -0.2, col: '#5a8aff', a: 0.3 + 0.6 * st.b }] });
    const xl = 655, yl = 1110, sl = 0.84, BL = cv2Body(xl, yl, sl, CV.lily, exL, { Lt }), ks = sl / 0.8, hp = [470, 1222], wl = [hp[0] + 6, hp[1] + 92 * ks];
    hvFace(ctx, xl, yl, sl, CV.lily, exL, Lt, t, { arms: { L: { w: wl, elbow: [BL.L[0] - 40 * ks, BL.L[1] + 250 * ks], noHand: true }, R: false } });
    // her grandmother's hands on her shoulders
    for (const sd of [-1, 1]) { const sh = sd < 0 ? BL.L : BL.R, w = [sh[0] - sd * 6, sh[1] - 100 * ks];
        ctx.save(); ctx.beginPath(); ctx.rect(-500, -500, W + 1000, H + 1000); ctx.ellipse(xl + 4, yl - 40 * sl, 250 * sl, 270 * sl, 0, 0, TAU); ctx.clip('evenodd');
        cvArm2(ctx, 360 + sd * 230, 980, w[0], w[1], 0.8, sd, CV_GRAN, Lt, { sleeve: 'knit', col: CV_GRAN.knit, elbow: [w[0] + sd * 40, w[1] + 60], handRot: Math.PI - sd * 0.3, hand: { pose: 'drape', roll: sd * 0.2, size: 0.82 } }); ctx.restore(); }
    ctx.restore();
    cvS17Glass(ctx, t, lt); cvS17Rainbow(ctx, t);
    cvPalmGlass(ctx, hp[0], hp[1], sl * 0.94, -0.08, 1, CV.lily, Lt, { press: 1, curl: 0.15 });
    cvFog(ctx, xl - 6, yl + 175 * sl, 110, 72, 0.6 + 0.3 * Math.sin(t * 4.4));
    cvS17Frame(ctx, t);
    ctx.restore();
    cvStrobeWash(ctx, st, st.r > st.b ? -100 : W + 100, 1300, 1700, 1.5);
    cvStrobeWash(ctx, st, 540, 2100, 900, 0.8);
}, { post: { grade: 'rgba(30,30,100,0.2)', vig: 1.05 }, name: 'S29 Lily at the window in the lights' });

// ================================================================ 30 · the ambulance goes (39.091 – 40.0)
// On the snare roll: the empty night street from the kerb; the ambulance pulls out past the lens, light bar strobing,
// and races away; its lights streak on the wet road, then only their glow on the facades.
shot(39.091, 40.0, (ctx, lt, t) => {
    const st = cvStrobe(t), u = easeIn(clamp((lt + 0.12) / 1.02), 1.5), X = lerp(-4.2, 8.5, u), Z = 5.6 + 2.2 * u;
    const C = cvCam({ X: 0.6, Y: 0.75, hy: 1040, f: 900 }), o = { mood: 'night', light: 0, wind: 1.4, shutters: 1, zNear: 2, extra: [] };
    let lamps = [];
    o.extra.push({ z: Z, f: () => { const k = 3; for (let i = k; i >= 0; i--) { ctx.save(); ctx.globalAlpha = i === 0 ? 1 : 0.16; lamps = cvAmb2(ctx, C, { X: X - i * 0.22 * (lt + 0.2), Z, yaw: Math.PI / 2, t, dist: X * 3, st, roll: -0.01, heave: 0.01 * Math.sin(t * 30), wet: 0.4 }); ctx.restore(); } } });
    cvStreet(ctx, t, C, o);
    for (const L_ of lamps) glow(ctx, L_.x, L_.y, 700, L_.c, 0.14 * L_.k);
    cvStrobeWash(ctx, st, cvP(C, X, 2, Z)[0], 900, 1400, 0.5);
    cvRain(ctx, t, 40, '#c8d4ff', 0.15, 39, 60, 0.15, 2100, 1.3);
}, { post: { grade: 'rgba(20,30,100,0.26)', vig: 1.0 }, name: 'S30 the ambulance goes' });
