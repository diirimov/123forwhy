// ============================================================================
// COVID-19 · V4 full film, part E (47.273 – 60.0): weeks later; the doorbell; Maya at the door; their real palms meet
// on the stop; the embrace; she can smell the coffee again; life returns; WE ALL REMEMBER 2020; the loop.
// ============================================================================
'use strict';
const CV_MAYA_C = Object.assign({}, CV_MAYA_K, { top: 'blazer', blazer: '#b8885a', shirtCol: '#efe6d6', w: 0.88, jawW: 0.83, cheekbone: 0.55, name: 'maya_coat' });   // home, thinner, in her coat
const CV_GRAN_H = Object.assign({}, CV_GRAN, { facemask: null });   // at home, unmasked
const LT_SUN = { x: -0.45, key: '#ffe8c8', amb: '#4a3a30', rim: '#ffe0b0', rimK: 1.1, k: 1 };
function cvCrayons(ctx, x, y, s, t) { const r = rngFrom(361); ['#e84a3a', '#3a7ad8', '#f2d040', '#4ab04a', '#8a4ad8'].forEach((c, k) => { ctx.save(); ctx.translate(x + (r() - 0.5) * 260 * s, y + (r() - 0.5) * 90 * s); ctx.rotate(r() * 3);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(-48 * s, 6 * s, 96 * s, 14 * s); ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(-48 * s, -7 * s, 84 * s, 14 * s, 3 * s); ctx.fill(); ctx.beginPath(); ctx.moveTo(36 * s, -7 * s); ctx.lineTo(50 * s, 0); ctx.lineTo(36 * s, 7 * s); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-30 * s, -6 * s, 40 * s, 3 * s); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-20 * s, -7 * s, 22 * s, 14 * s); ctx.restore(); }); }
// the front hall: warm walls, a coat hook, the open door with the bright street beyond (k: how far open)
function cvHall(c, t, k, o = {}) {
    c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#c8a888'], [1, '#8a6a50']]); c.fillRect(0, 0, W, H);
    c.fillStyle = '#e8d8c0'; c.fillRect(0, 1500, W, 420); c.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = 0; x < W; x += 140) c.fillRect(x, 1500, 4, 420);
    const dx0 = 250, dx1 = 830, dy0 = 160, dy1 = 1560;
    c.fillStyle = '#f4f0e8'; c.fillRect(dx0 - 50, dy0 - 50, dx1 - dx0 + 100, dy1 - dy0 + 50);
    // beyond the door: the street in the sun (overexposed)
    c.fillStyle = lg(c, 0, dy0, 0, dy1, [[0, '#fff6e4'], [0.6, '#ffe8c0'], [1, '#d8c8a8']]); c.fillRect(dx0, dy0, dx1 - dx0, dy1 - dy0);
    c.fillStyle = 'rgba(160,140,110,0.35)'; c.fillRect(dx0, dy0 + 700, 200, 400); c.fillRect(dx0 + 380, dy0 + 600, 200, 500); c.fillStyle = 'rgba(90,140,80,0.3)'; ellipse(c, dx0 + 300, dy0 + 650, 160, 140); c.fill();
    // the door leaf, swinging in to the left (k = 0 shut, 1 wide open)
    const w = (dx1 - dx0) * (1 - 0.86 * k), xL = dx0;
    c.fillStyle = lg(c, xL, 0, xL + w, 0, [[0, '#5a3a24'], [1, '#8a5a34']]); c.beginPath(); c.moveTo(xL, dy0); c.lineTo(xL + w, dy0 - 30 * k); c.lineTo(xL + w, dy1 + 30 * k); c.lineTo(xL, dy1); c.closePath(); c.fill();
    c.fillStyle = 'rgba(240,230,210,0.55)'; c.beginPath(); c.moveTo(xL + w * 0.2, dy0 + 120); c.lineTo(xL + w * 0.8, dy0 + 120 - 24 * k); c.lineTo(xL + w * 0.8, dy0 + 600 - 10 * k); c.lineTo(xL + w * 0.2, dy0 + 600); c.closePath(); c.fill();
    c.fillStyle = '#d8b860'; ellipse(c, xL + w * 0.88, dy0 + 760, 16, 16); c.fill();
    // a coat on the hook, a small table with keys and a bowl
    c.fillStyle = '#3a4a6a'; c.beginPath(); c.moveTo(930, 420); c.quadraticCurveTo(1010, 600, 990, 1040); c.lineTo(870, 1040); c.quadraticCurveTo(880, 600, 930, 420); c.fill();
    if (o.glow !== false) glow(c, (dx0 + dx1) / 2, 800, 900, '#fff0d8', 0.45 * (o.glowK ?? 1));
}

// ================================================================ 36 · weeks later (47.273 – 49.091)
// The kitchen in morning sun. Lily at the table, finishing a drawing (the two of them under a rainbow), her tongue
// at the corner of her mouth; her grandmother at the sink. On the snare (48.64) the doorbell: Lily's head snaps up.
shot(47.273, 49.091, (ctx, lt, t) => {
    const Lt = LT_SUN, ring = 48.64, up = smooth(span(t, ring, ring + 0.14)), z = 1.02 + 0.04 * lt / 1.82;
    ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900);
    soft(ctx, 's36bg', 7, c => { const C = cvCam({ X: 0.7, Y: 1.25, hy: 700, f: 950 }); cvKitchen(c, t, C, { tv: 0, sun: 1, steam: 0 }); });
    glow(ctx, 200, 360, 700, '#fff0d0', 0.35);
    cvBlurLayer(ctx, 's36g', 7, c => { const e = { smile: 0.3, cheek: 0.3, lookX: lerp(-0.6, 0.8, up), lookY: lerp(0.7, 0.1, up), yaw: lerp(-0.4, 0.3, up), pitch: 0.15, blink: hxBlink(t, 361, 3), glasses: 1 }; hvFace(c, 200, 560, 0.7, CV_GRAN_H, Object.assign({}, e), Lt, t, { arms: { L: false, R: false } }); }, 1);
    const draw = t < ring ? 1 : 1 - smooth(span(t, ring, ring + 0.1));
    const exL = Object.assign({}, CVX.kid, { smile: lerp(0.25, 0.05, up), cheek: 0.3, browUp: lerp(0.15, 0.75, up), browIn: lerp(0.25, 0.1, up), wide: 0.35 * up, open: 1.02 + 0.06 * up,
        lookX: lerp(-0.15 + 0.1 * Math.sin(t * 3), 0.8, up), lookY: lerp(0.85, -0.1, up), yaw: lerp(-0.08, 0.32, up), pitch: lerp(0.24, -0.04, up), roll: lerp(0.06, -0.02, up), jaw: 0.02 + 0.08 * smooth(span(t, 48.82, 48.95)),
        pout: 0.25 * (1 - up), breath: 0.35 + 0.2 * Math.sin(t * 3.2), blink: t < ring - 0.2 ? hxBlink(t, 362, 2.8) : 0, hairSwing: 0.4 * cvKick(t, ring + 0.02, 3, 0.4) });
    const xl = 560, yl = 760, sl = 1.02, BL = cv2Body(xl, yl, sl, CV.lily, exL, { Lt });
    hvFace(ctx, xl, yl, sl, CV.lily, exL, Lt, t, { arms: { L: false, R: false } });
    cvTableTop(ctx, 1290, { c0: '#c89a68', c1: '#8a5e3a' });
    cvDrawing(ctx, 560, 1560, 1.7, 0.06, t);
    cvCrayons(ctx, 300, 1420, 1.2, t); cvBunny(ctx, 930, 1300, 0.95, 0.08, t, { lx: -0.4 });
    // her drawing hand (crayon in a pinch) scribbles in small loops; her other hand holds the sheet flat
    const ph = [430 + 26 * Math.cos(t * 10) * draw, 1520 + 14 * Math.sin(t * 13) * draw - 40 * up];
    const rA = cvArm2(ctx, BL.L[0], BL.L[1], ph[0], ph[1] - 40, sl, -1, CV.lily, Lt, { sleeve: 'pj', col: CV.lily.pj, elbow: [BL.L[0] - 60, BL.L[1] + 330 * sl], topLit: true, handRot: Math.PI * 0.86, hand: { pose: 'pinch', roll: 0.6, child: true, size: 0.82 } });
    if (draw > 0.02 && rA && rA.hand && rA.hand.pinch) { const q = rA.hand.pinch, a = Math.atan2(q[1] - rA.wr[1], q[0] - rA.wr[0]); ctx.save(); ctx.globalAlpha = draw; ctx.translate(q[0], q[1]); ctx.rotate(a - 0.5);
        ctx.fillStyle = '#c83a2c'; ctx.beginPath(); ctx.roundRect(-70, -9, 96, 18, 4); ctx.fill(); ctx.beginPath(); ctx.moveTo(26, -9); ctx.lineTo(46, 0); ctx.lineTo(26, 9); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(-60, -7, 60, 3); ctx.restore(); }
    if (t > ring + 0.1) { const u = clamp((t - ring - 0.1) / 0.35); ctx.save(); ctx.translate(ph[0] - 40 * u, ph[1] + 60 + 140 * easeIn(u, 2)); ctx.rotate(0.5 + 2.4 * u); ctx.fillStyle = '#c83a2c'; ctx.beginPath(); ctx.roundRect(-50, -9, 96, 18, 4); ctx.fill(); ctx.restore(); }
    cvArm2(ctx, BL.R[0], BL.R[1], 730, 1500, sl, 1, CV.lily, Lt, { sleeve: 'pj', col: CV.lily.pj, elbow: [BL.R[0] + 70, BL.R[1] + 320 * sl], topLit: true, handRot: Math.PI * 1.2, hand: { pose: 'flat', roll: 0, child: true, size: 0.82 } });
    cv2Caps(ctx, xl, yl, sl, CV.lily, exL, Lt, t, {}, [-1, 1]);
    ctx.restore();
}, { post: { grade: 'rgba(110,80,40,0.14)', vig: 0.85 }, name: 'S36 weeks later: the doorbell' });

// ================================================================ 37 · the door opens (49.091 – 50.909)
// From the hall at a child's height: her grandmother pulls the door open and the sun floods in; Maya on the step --
// thinner, in her coat -- looking down at the child we cannot see yet; her lips press together, her eyes fill; her
// hand goes to her heart.
shot(49.091, 50.909, (ctx, lt, t) => {
    const open = easeInOut(clamp((t - 49.15) / 0.5), 2), see = smooth(span(t, 49.6, 49.9)), heart = easeInOut(clamp((t - 50.15) / 0.4), 2), z = 1.0 + 0.05 * lt / 1.82;
    ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900);
    soft(ctx, 's37hall', 4, c => cvHall(c, t, 1, { glow: false }));
    const Lt = { x: 0.2, key: '#f4dcc4', amb: '#5a4434', rim: '#fff4dc', rimK: 1.8, k: 0.92 };
    // Maya in the doorway, backlit
    const exM = Object.assign({}, CVX.smile, { smile: lerp(0.0, 0.45, see), cheek: 0.2 + 0.3 * see, shut: 1, press: 0.4 * (1 - see), browUp: 0.35 + 0.25 * see, browIn: 0.45, fearBrow: 0.25 * see, lookX: 0.05, lookY: 0.55, yaw: -0.05, pitch: 0.16, roll: 0.03,
        tear: 0.5 + 0.5 * see, stream: smooth(span(t, 50.0, 50.8)), breath: 0.4 + 0.3 * Math.sin(t * 3), blink: t < 49.6 ? hxBlink(t, 371, 2.4) : 0, flush: 0.15 });
    const xm = 540, ym = 640, sm = 1.0, BMc = cv2Body(xm, ym, sm, CV_MAYA_C, exM, { Lt });
    hvFace(ctx, xm, ym, sm, CV_MAYA_C, exM, Lt, t, { arms: { L: false, R: false } });
    // her right hand comes up to her chest
    const hw = [lerp(BMc.L[0] - 20, xm - 30, heart), lerp(BMc.L[1] + 620, ym + 640, heart)];
    cvArm2(ctx, BMc.L[0], BMc.L[1], hw[0], hw[1], sm, -1, CV_MAYA_C, Lt, { sleeve: 'blazer', col: CV_MAYA_C.blazer, elbow: [BMc.L[0] - 30 + 20 * heart, BMc.L[1] + 400], topLit: true, handRot: lerp(Math.PI, 0.75, heart), hand: { pose: heart > 0.5 ? 'drape' : 'relaxed', roll: lerp(1.2, 0.05, heart), size: 1 } });
    cv2Caps(ctx, xm, ym, sm, CV_MAYA_C, exM, Lt, t, {}, [-1]);
    // the sun round her, the door swinging open in front of her (it uncovers her)
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 540, 500, 40, 900, [[0, 'rgba(255,240,210,0.35)'], [1, 'rgba(255,240,210,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    { const dx0 = 250, dx1 = 830, dy0 = 160, dy1 = 1560, w = (dx1 - dx0) * (1 - 0.86 * open), xL = dx0;
      ctx.fillStyle = '#c8a888'; ctx.fillRect(0, 0, dx0 - 50, H); ctx.fillRect(dx1 + 50, 0, W, H); ctx.fillRect(0, 0, W, dy0 - 50); ctx.fillStyle = '#e8d8c0'; ctx.fillRect(0, dy1, W, H);
      ctx.fillStyle = '#f4f0e8'; ctx.fillRect(dx0 - 50, dy0 - 50, 50, dy1 - dy0 + 50); ctx.fillRect(dx1, dy0 - 50, 50, dy1 - dy0 + 50); ctx.fillRect(dx0 - 50, dy0 - 50, dx1 - dx0 + 100, 50);
      ctx.fillStyle = lg(ctx, xL, 0, xL + w, 0, [[0, '#4a2e1c'], [1, '#7a4e2e']]); ctx.beginPath(); ctx.moveTo(xL, dy0); ctx.lineTo(xL + w, dy0 - 30 * open); ctx.lineTo(xL + w, dy1 + 30 * open); ctx.lineTo(xL, dy1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,210,0.5)'; ctx.beginPath(); ctx.moveTo(xL + w * 0.2, dy0 + 120); ctx.lineTo(xL + w * 0.8, dy0 + 120 - 24 * open); ctx.lineTo(xL + w * 0.8, dy0 + 600 - 10 * open); ctx.lineTo(xL + w * 0.2, dy0 + 600); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d8b860'; ellipse(ctx, xL + w * 0.88, dy0 + 760, 16, 16); ctx.fill();
      // her grandmother's hand on the door's edge, pulling it
      const off = smooth(span(t, 49.5, 49.75)); if (off < 1) cvArm2(ctx, -200, 1500, lerp(xL + w - 30, -120, off), dy0 + 800 + 120 * off, 1.0, -1, CV_GRAN, Lt, { sleeve: 'knit', col: CV_GRAN.knit, elbow: [-60, 1160], handRot: Math.PI * 0.5, hand: { pose: 'clasp', roll: 0.2, size: 0.85 } });
      // light pouring across the floor
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,236,200,${0.35 * open})`; ctx.beginPath(); ctx.moveTo(dx0 + w, dy1); ctx.lineTo(dx1, dy1); ctx.lineTo(dx1 + 260, H); ctx.lineTo(dx0 + w - 200, H); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.restore();
    flash(ctx, 0.35 * Math.sin(clamp((t - 49.2) / 0.4) * Math.PI), [255, 244, 224]);
}, { post: { grade: 'rgba(110,80,40,0.12)', vig: 0.85 }, name: 'S37 the door opens: Maya' });

// ================================================================ the backs (for the over-the-shoulder embrace)
// Maya from behind: the back of her head, her long dark hair over the camel coat. (x, y) = the centre of the head.
const _dkC = (c, k) => col(_dk(c, k)), _ltC = (c, k) => col(_lt(c, k));
function cvMayaBack(ctx, x, y, s, t, Lt, o = {}) {
    const hc = CV_MAYA_K.hairCol || '#3a2418', coat = CV_MAYA_C.blazer, sq = o.squeeze || 0, lx = Lt.x ?? 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // the coat: shoulders sloping out from the collar, a centre seam, folds pulled toward the child's hands
    ctx.fillStyle = lg(ctx, -460, 0, 460, 0, [[0, _dkC(coat, 0.28)], [0.45, coat], [1, _dkC(coat, 0.15)]]);
    ctx.beginPath(); ctx.moveTo(-95, 250); ctx.bezierCurveTo(-200, 262, -360, 300, -430, 380); ctx.quadraticCurveTo(-480, 440, -490, 560); ctx.lineTo(-520, 1500); ctx.lineTo(520, 1500); ctx.lineTo(490, 560);
    ctx.quadraticCurveTo(480, 440, 430, 380); ctx.bezierCurveTo(360, 300, 200, 262, 95, 250); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(40,20,10,0.5)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgba(60,34,16,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(0, 1500); ctx.stroke();
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 300, 330); ctx.quadraticCurveTo(sd * 340, 520, sd * 330, 700); ctx.stroke(); }
    ctx.strokeStyle = `rgba(70,40,18,${0.22 + 0.2 * sq})`; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const [a, b, c2, d] of [[-360, 640, -230, 560], [-380, 760, -240, 640], [300, 600, 190, 540], [330, 720, 200, 620], [-120, 980, 0, 900], [120, 990, 10, 910]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c2) / 2, (b + d) / 2 - 30, c2, d); ctx.stroke(); }
    // the collar band round the neck
    ctx.fillStyle = _dkC(coat, 0.20); ctx.beginPath(); ctx.moveTo(-130, 232); ctx.quadraticCurveTo(0, 300, 130, 232); ctx.lineTo(118, 290); ctx.quadraticCurveTo(0, 350, -118, 290); ctx.closePath(); ctx.fill();
    // the neck (in her hair's shadow)
    ctx.fillStyle = _dkC(CV_MAYA_K.skin.base || '#e8b898', 0.38); ctx.fillRect(-62, 120, 124, 150);
    // the hair: the round back of the head, then the fall to just past her shoulders, wavy at the ends
    const sw = Math.sin(t * 1.6) * 5;
    ctx.fillStyle = lg(ctx, 0, -210, 0, 480, [[0, _ltC(hc, 0.16)], [0.4, col(hc)], [1, _dkC(hc, 0.2)]]);
    const hairPath = () => { ctx.beginPath(); ctx.moveTo(-176, 0); ctx.bezierCurveTo(-190, -130, -110, -214, 0, -214); ctx.bezierCurveTo(110, -214, 190, -130, 176, 0);
        ctx.bezierCurveTo(176, 120, 200, 260, 232 + sw, 380); ctx.quadraticCurveTo(236, 430, 196, 446); ctx.quadraticCurveTo(160, 420, 128, 452); ctx.quadraticCurveTo(80, 478, 40, 446);
        ctx.quadraticCurveTo(0, 474, -44, 448); ctx.quadraticCurveTo(-96, 476, -134, 446); ctx.quadraticCurveTo(-176, 424, -204, 440); ctx.quadraticCurveTo(-236, 420, -226 + sw, 372); ctx.bezierCurveTo(-196, 250, -176, 120, -176, 0); ctx.closePath(); };
    hairPath(); ctx.fill(); ctx.strokeStyle = 'rgba(20,10,6,0.45)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); hairPath(); ctx.clip();
    const r = rngFrom(4021); ctx.lineCap = 'round';
    for (let k = 0; k < 40; k++) { const x0 = (r() - 0.5) * 340, w2 = (r() - 0.5) * 50; ctx.strokeStyle = r() < 0.5 ? `rgba(255,220,180,${0.05 + r() * 0.07})` : `rgba(0,0,0,${0.08 + r() * 0.1})`; ctx.lineWidth = 2 + r() * 4;
        ctx.beginPath(); ctx.moveTo(x0 * 0.25, -205); ctx.bezierCurveTo(x0 * 1.0, -60, x0 * 1.1 + w2, 200, x0 * 1.2 + w2 + sw, 470); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,228,196,0.22)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, -40, 150, -Math.PI * 0.85, -Math.PI * 0.45); ctx.stroke();   // the sheen on the crown
    ctx.restore();
    // the rim along her hair on the lit side
    ctx.strokeStyle = col(Lt.rim || '#fff0d0', 0.4 * (Lt.rimK ?? 1)); ctx.lineWidth = 6; ctx.beginPath(); if (lx < 0) { ctx.moveTo(-176, 0); ctx.bezierCurveTo(-190, -130, -110, -214, 0, -214); } else { ctx.moveTo(176, 0); ctx.bezierCurveTo(190, -130, 110, -214, 0, -214); } ctx.stroke();
    ctx.restore();
}
// Lily from behind: her parting, the two bunches with their yellow bobbles, the pyjama collar and back.
function cvLilyBack(ctx, x, y, s, t, Lt, o = {}) {
    const hc = CV.lily.hairCol || '#5a341e', pj = CV.lily.pj || '#b9a2e0', lx = Lt.x ?? 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // the pyjama back
    ctx.fillStyle = lg(ctx, -340, 0, 340, 0, [[0, _dkC(pj, 0.20)], [0.5, pj], [1, _dkC(pj, 0.14)]]);
    ctx.beginPath(); ctx.moveTo(-75, 225); ctx.bezierCurveTo(-170, 240, -270, 270, -310, 340); ctx.quadraticCurveTo(-345, 420, -350, 560); ctx.lineTo(-370, 1400); ctx.lineTo(370, 1400); ctx.lineTo(350, 560);
    ctx.quadraticCurveTo(345, 420, 310, 340); ctx.bezierCurveTo(270, 270, 170, 240, 75, 225); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(50,30,70,0.45)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); ctx.clip(); const r = rngFrom(4031);
    for (let k = 0; k < 46; k++) { const px = (r() - 0.5) * 700, py = 260 + r() * 1100, a = r() * TAU; ctx.fillStyle = 'rgba(255,250,240,0.55)'; ctx.save(); ctx.translate(px, py); ctx.rotate(a);
        if (k % 2) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? 6 : 14, an = i * Math.PI / 5; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); }
        else { ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.arc(5, -3, 11, 0, TAU, true); ctx.fill('evenodd'); } ctx.restore(); }
    ctx.strokeStyle = 'rgba(80,50,110,0.22)'; ctx.lineWidth = 5; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 230, 300); ctx.quadraticCurveTo(sd * 250, 600, sd * 220, 900); ctx.stroke(); }
    ctx.restore();
    // the neck, the white collar round it
    ctx.fillStyle = _dkC(CV.lily.skin.base || '#f0c4a8', 0.28); ctx.fillRect(-46, 130, 92, 120);
    ctx.fillStyle = '#f4f0f8'; ctx.beginPath(); ctx.moveTo(-120, 214); ctx.quadraticCurveTo(0, 262, 120, 214); ctx.quadraticCurveTo(130, 262, 96, 286); ctx.quadraticCurveTo(0, 318, -96, 286); ctx.quadraticCurveTo(-130, 262, -120, 214); ctx.fill();
    ctx.strokeStyle = 'rgba(110,80,150,0.6)'; ctx.lineWidth = 4; ctx.stroke();
    // the ears (half under the hair)
    for (const sd of [-1, 1]) { ctx.fillStyle = _dkC(CV.lily.skin.base || '#f0c4a8', 0.12); ellipse(ctx, sd * 160, 42, 24, 36, sd * 0.2); ctx.fill(); }
    // the head: parted down the middle, combed to the bunches
    ctx.fillStyle = lg(ctx, 0, -190, 0, 190, [[0, _ltC(hc, 0.18)], [0.5, hc], [1, _dkC(hc, 0.18)]]); ellipse(ctx, 0, 0, 160, 186); ctx.fill();
    ctx.fillStyle = _dkC(hc, 0.15); ctx.beginPath(); ctx.moveTo(-150, 60); ctx.quadraticCurveTo(0, 230, 150, 60); ctx.lineTo(120, 120); ctx.quadraticCurveTo(0, 210, -120, 120); ctx.closePath(); ctx.fill();
    ctx.save(); ellipse(ctx, 0, 0, 160, 186); ctx.clip(); ctx.lineCap = 'round';
    for (let k = 0; k < 16; k++) { const v = (k + 0.5) / 16, y0 = -180 + v * 340; for (const sd of [-1, 1]) { ctx.strokeStyle = k % 3 ? 'rgba(0,0,0,0.12)' : 'rgba(255,220,190,0.14)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(sd * 3, y0); ctx.quadraticCurveTo(sd * 90, y0 * 0.6 - 30, sd * 150, -36); ctx.stroke(); } }
    ctx.strokeStyle = _ltC(CV.lily.skin.base || '#f0c4a8', 0.25); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -184); ctx.lineTo(0, 150); ctx.stroke();   // the parting
    ctx.fillStyle = 'rgba(255,230,200,0.14)'; ctx.beginPath(); ctx.ellipse(lx < 0 ? -50 : 50, -110, 90, 40, 0, 0, TAU); ctx.fill();
    ctx.restore();
    // the bunches, swinging, and their bobbles
    for (const sd of [-1, 1]) { const sw = Math.sin(t * 5.2 + sd) * 10 + (o.swing || 0) * sd, len = sd > 0 ? (o.squashR ?? 1) : 1;
        ctx.fillStyle = lg(ctx, sd * 150, -40, sd * 300, 200, [[0, hc], [1, _dkC(hc, 0.22)]]); ctx.beginPath(); ctx.moveTo(sd * 140, -70);
        ctx.bezierCurveTo(sd * 250, -110, sd * (310 + sw * 0.5), -10, sd * (290 + sw) * len, 120 * len + 40); ctx.quadraticCurveTo(sd * (265 + sw) * len, 210 * len, sd * (232 + sw) * len, 170 * len + 30);
        ctx.bezierCurveTo(sd * 250, 60, sd * 200, -10, sd * 140, -10); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,10,0.4)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#f2c63a'; ellipse(ctx, sd * 148, -42, 26, 26); ctx.fill(); ctx.fillStyle = '#ffe48a'; ellipse(ctx, sd * 142, -50, 10, 9); ctx.fill(); ctx.strokeStyle = '#b8901a'; ctx.lineWidth = 2; ellipse(ctx, sd * 148, -42, 26, 26); ctx.stroke(); }
    // the warm rim from the doorway along her outline
    ctx.strokeStyle = col(Lt.rim || '#fff0d0', 0.35 * (Lt.rimK ?? 1)); ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(0, 0, 160, 186, 0, lx < 0 ? Math.PI * 1.05 : -Math.PI * 0.45, lx < 0 ? Math.PI * 1.45 : -Math.PI * 0.05); ctx.stroke();
    ctx.restore();
}

// ================================================================ 38 · Lily: "Mom!" (50.909 – 52.273)
// Lily in the kitchen doorway, in the sunlight from the hall: for a moment she cannot believe it; then her face breaks
// into joy and tears, and she runs to her (the camera backs away ahead of her), her hand already reaching out.
shot(50.909, 52.273, (ctx, lt, t) => {
    const Lt = { x: 0.1, key: '#fff0dc', amb: '#5a4434', rim: '#ffe8c8', rimK: 1.2, k: 1 };
    const joy = smooth(span(t, 51.18, 51.42)), run = clamp((t - 51.55) / 0.72), rk = easeIn(run, 1.6), step = Math.sin((t - 51.55) * 14) * (run > 0 ? 1 : 0);
    soft(ctx, 's38bg', 8, c => { const C = cvCam({ X: 0.8, Y: 1.0, hy: 720, f: 900 }); cvKitchen(c, t, C, { tv: 0, sun: 1, steam: 0 }); });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 540, 600, 40, 1100, [[0, 'rgba(255,236,200,0.4)'], [1, 'rgba(255,236,200,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    const exL = Object.assign({}, CVX.kid, { smile: lerp(0, 1, joy), cheek: lerp(0.1, 0.85, joy), squint: 0.3 * joy, browUp: lerp(0.85, 0.45, joy), browIn: lerp(0.1, 0.3, joy), wide: lerp(0.35, 0, joy), open: lerp(1.1, 1, joy),
        jaw: lerp(0.14, 0.2, joy) + 0.05 * Math.abs(step), lookX: 0.0, lookY: lerp(-0.15, 0.0, joy), yaw: 0.02, pitch: -0.05 + 0.04 * step, roll: 0.04 * step, tear: 0.4 + 0.6 * joy, stream: 0.8 * joy, flush: 0.35 * joy,
        breath: 0.5 + 0.3 * Math.sin(t * 5), blink: 0, hairSwing: 0.6 * step + 0.2 * rk, shoulders: 0.2 * (1 - joy) });
    const sl = 1.18 + 0.3 * rk, xl = 540 + 10 * step, yl = 800 + 40 * Math.abs(step) + 50 * rk, BL = cv2Body(xl, yl, sl, CV.lily, exL, { Lt });
    // her right hand (screen-left) comes up and forward, palm out, toward her mother; the other arm swings with the run
    const reach = smooth(span(t, 51.62, 52.0));
    const arms = { L: reach > 0 ? { w: [lerp(BL.L[0] - 20, xl - 120 * sl, reach), lerp(BL.L[1] + 560 * sl, BL.L[1] + 430 * sl, reach)], elbow: [BL.L[0] - 30 + 30 * reach, BL.L[1] + 300 * sl], hand: { pose: 'flat', roll: lerp(1.35, Math.PI, reach), child: true, size: lerp(0.78, 0.98, reach) }, handRot: lerp(Math.PI, 0.15, reach) } : { swing: 0.02 },
        R: { swing: -0.18 * step - 0.04 } };
    if (run > 0) { ctx.save(); ctx.filter = `blur(${2 * rk}px)`; }
    hvFace(ctx, xl, yl, sl, CV.lily, exL, Lt, t, { arms });
    if (run > 0) ctx.restore();
}, { post: { grade: 'rgba(110,80,40,0.1)', vig: 0.8 }, name: 'S38 Lily: Mom!' });

// ================================================================ 39 · the stop: their real palms (52.273 – 52.727)
// The rhyme of the video call: the same framing, but no glass and no screen. Maya, kneeling, raises her hand, and
// Lily's small hand meets it, palm to palm, for real. Everything holds still on the stop.
shot(52.273, 52.727, (ctx, lt, t) => {
    const Lt = { x: -0.3, key: '#ffe4c8', amb: '#4a3428', rim: '#fff0d0', rimK: 1.6, k: 0.95 }, z = 1.0 + 0.03 * smooth(lt / 0.45);
    ctx.save(); ctx.translate(556, 1500); ctx.scale(z, z); ctx.translate(-556, -1500);
    soft(ctx, 's39bg', 8, c => cvHall(c, t, 1, { glowK: 1.4 }));
    const exM = Object.assign({}, CVX.smile, { smile: 0.45, cheek: 0.5, shut: 0.9, browUp: 0.5, browIn: 0.4, fearBrow: 0.2, lookX: 0.0, lookY: 0.45, yaw: 0.04, pitch: 0.06, roll: -0.04, tear: 1, stream: 1, flush: 0.2, blink: 0, breath: 0.5 });
    const xm = 560, ym = 500, sm = 1.3, BMc = cv2Body(xm, ym, sm, CV_MAYA_C, exM, { Lt });
    const mp = [560, 1650], ms = 2.15;
    hvFace(ctx, xm, ym, sm, CV_MAYA_C, exM, Lt, t, { arms: { L: false, R: { w: [mp[0] + 20, mp[1] + 200], elbow: [BMc.R[0] + 160, BMc.R[1] + 520], noHand: true } } });
    cvPalmGlass(ctx, mp[0], mp[1], ms, 0.04, -1, CV_MAYA_C, Lt, { press: 0.5, curl: 0.08, halo: false });
    const LtL = { x: 0.1, key: '#d8b8a0', amb: '#3a2a22', rim: '#fff0d8', rimK: 1.6, k: 0.8 }, lp = [552, 1700], ls = 1.95;
    cvGownSleeve(ctx, 980, 2240, lp[0] + 20, lp[1] + 18, 280, 176, { col: CV.lily.pj, lit: 0.8, seed: 5 });
    ctx.save(); ctx.shadowColor = 'rgba(40,20,10,0.45)'; ctx.shadowBlur = 22; cvHand2(ctx, lp[0], lp[1], ls, -0.03, 1, CV.lily.skin, LtL, { pose: 'press', roll: 0, child: true, size: 0.78 }); ctx.restore();
    cvHand2(ctx, lp[0], lp[1], ls, -0.03, 1, CV.lily.skin, LtL, { pose: 'press', roll: 0, child: true, size: 0.78 });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 560, 1300, 10, 420, [[0, 'rgba(255,236,200,0.3)'], [1, 'rgba(255,236,200,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.restore();
}, { post: { grade: 'rgba(110,80,40,0.1)', vig: 0.9 }, name: 'S39 the stop: their real palms' });

// ================================================================ 40 · the embrace (52.727 – 54.545), two halves
// a) On the major-key uplift, over Maya's shoulder: Lily's face on her mother's shoulder, eyes shut, crying and
//    smiling; her small hands clutch the back of the coat (they squeeze on the clap). The camera drifts in.
shot(52.727, 53.636, (ctx, lt, t) => {
    const Lt = { x: -0.35, key: '#ffe4c4', amb: '#5a3e2c', rim: '#fff0c8', rimK: 1.4, k: 1 };
    const rock = Math.sin((t - 52.727) * 3.4), sq = hvPls(CV_CLAP, t, 0.22), z = 1.0 + 0.05 * easeInOut(lt / 0.91, 2);
    ctx.save(); ctx.translate(560, 1000); ctx.scale(z, z); ctx.rotate(0.012 * rock); ctx.translate(-560, -1000);
    soft(ctx, 's40aBg', 9, c => { const C = cvCam({ X: 0.4, Y: 1.1, hy: 760, f: 950 }); cvKitchen(c, t, C, { tv: 0, sun: 1, steam: 0 }); });
    glow(ctx, 300, 500, 700, '#fff0d0', 0.3); ttMotes(ctx, t, 0, 0, W, 1300, 22, '#fff0c8', 0.45, 401);
    const exL = Object.assign({}, CVX.laugh, { smile: 0.9 + 0.1 * sq, cheek: 0.9, squint: 0.55, closed: 1, jaw: 0.06 + 0.06 * sq, lookX: 0.3, yaw: 0.22, roll: 0.16 + 0.02 * rock, pitch: 0.05, tear: 1, stream: 1, flush: 0.45, blink: 0, breath: 0.5 + 0.3 * Math.sin(t * 4.5), shoulders: 0.35 });
    const xl = 395 + 6 * rock, yl = 690, sl = 1.1, BL = cv2Body(xl, yl, sl, CV.lily, exL, { Lt });
    hvFace(ctx, xl, yl, sl, CV.lily, exL, Lt, t, { arms: { L: false, R: false } });
    cvMayaBack(ctx, 745 + 4 * rock, 650, 1.28, t, { x: 0.3, rim: '#fff0c8', rimK: 1.2 }, { squeeze: sq });
    // her arms over her mother's shoulders: the right one round the near shoulder, the left round the neck (over the hair)
    const g = 10 * sq;
    cvArm2(ctx, BL.L[0] + 20, BL.L[1] - 10, 410 + g * 0.3, 1330 - g, sl, -1, CV.lily, Lt, { sleeve: 'pj', col: CV.lily.pj, elbow: [250, 1190], topLit: true, shadowK: 1.3, handRot: Math.PI * 0.92, hand: { pose: 'clasp', roll: 0.05, child: true, size: 0.82 } });
    cvArm2(ctx, BL.R[0] - 30, BL.R[1] - 20, 965 - g, 1170 - g * 0.5, sl, 1, CV.lily, Lt, { sleeve: 'pj', col: CV.lily.pj, elbow: [700, 1050], topLit: true, shadowK: 1.3, handRot: Math.PI * 0.7, hand: { pose: 'clasp', roll: 0.05, child: true, size: 0.82 } });
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 180, 260, 20, 900, [[0, 'rgba(255,230,180,0.35)'], [1, 'rgba(255,230,180,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: 'rgba(130,90,30,0.14)', vig: 0.85 }, name: 'S40a the embrace: Lily over her shoulder' });
// b) The reverse, over Lily's shoulder, the sunlit door behind: Maya, kneeling, her cheek against Lily's hair, eyes shut,
//    laughing through tears; one hand cradles the back of Lily's head, the other holds her back.
shot(53.636, 54.545, (ctx, lt, t) => {
    const Lt = { x: 0.3, key: '#f2d8bc', amb: '#5a4030', rim: '#fff2d0', rimK: 2.0, k: 0.95 };
    const rock = Math.sin((t - 52.727) * 3.4), sq = hvPls(CV_CLAP, t, 0.22), z = 1.02 + 0.04 * easeInOut(lt / 0.91, 2);
    ctx.save(); ctx.translate(560, 1000); ctx.scale(z, z); ctx.rotate(-0.01 * rock); ctx.translate(-560, -1000);
    soft(ctx, 's40bBg', 9, c => cvHall(c, t, 1, { glowK: 1.7 }));
    ttMotes(ctx, t, 0, 0, W, 1300, 26, '#fff0c8', 0.5, 402);
    const exM = Object.assign({}, CVX.laugh, { smile: 0.85, cheek: 0.85, squint: 0.5, closed: 1, jaw: 0.08 + 0.08 * sq, lookX: -0.4, yaw: -0.2, roll: -0.15 + 0.02 * rock, pitch: 0.06, tear: 1, stream: 1, flush: 0.3, blink: 0, breath: 0.5 + 0.3 * Math.sin(t * 4) });
    const xm = 760 + 5 * rock, ym = 730, sm = 1.15, BMc = cv2Body(xm, ym, sm, CV_MAYA_C, exM, { Lt });
    hvFace(ctx, xm, ym, sm, CV_MAYA_C, exM, Lt, t, { arms: { L: false, R: false } });
    const xl = 420 + 4 * rock, yl = 960;
    cvLilyBack(ctx, xl, yl, 1.25, t, Lt, { squashR: 0.85 });
    // her right hand round Lily's left side, flat on her back
    { const hx = 250 + 8 * sq, hy = 1500; cvGownSleeve(ctx, -120, 1640, hx - 6, hy + 10, 150, 112, { col: CV_MAYA_C.blazer, lit: 0.75, seed: 11 });
      cvHand2(ctx, hx, hy, 1.15, Math.PI * 0.52, 1, CV_MAYA_C.skin, Lt, { pose: 'drape', roll: 0, size: 1 }); }
    // her left arm up across Lily's shoulder, the hand on the back of her head; it strokes gently
    { const stroke = Math.sin((t - 53.636) * 5) * 10; cvArm2(ctx, BMc.R[0], BMc.R[1], 560 + stroke, 1000 + 0.5 * stroke, sm, 1, CV_MAYA_C, Lt, { sleeve: 'blazer', col: CV_MAYA_C.blazer, elbow: [900, 1360], topLit: true, shadowK: 1.4, handRot: -Math.PI * 0.32, hand: { pose: 'drape', roll: 0.05, size: 1 } }); }
    ctx.restore();
}, { post: { grade: 'rgba(130,90,30,0.14)', vig: 0.85 }, name: 'S40b the embrace: Maya over her shoulder' });

// ================================================================ 41 · she can smell it (54.545 – 56.364)
// The kitchen of the loss of smell, in the sun now: Lily has brought her a coffee; Maya lifts the mug, breathes in --
// and her eyes open wide; she laughs, crying, and turns to Lily.
shot(54.545, 56.364, (ctx, lt, t) => {
    cvS21(ctx, lt, t, { back: 1,
        lift: t => smooth(span(t, 54.62, 54.9)),
        cup: t => { const l = smooth(span(t, 54.62, 54.9)), dn = smooth(span(t, 55.7, 56.0)); return [lerp(560, 512, l) + 30 * dn, lerp(1290, 1010, l) + 120 * dn, lerp(0.08, -0.02, l)]; },
        ex: t => { const l = smooth(span(t, 54.62, 54.9)), inh = smooth(span(t, 54.92, 55.12)) * (1 - smooth(span(t, 55.2, 55.3))), smell = smooth(span(t, 55.22, 55.4)), turn = smooth(span(t, 55.6, 55.9)), laugh = smooth(span(t, 55.45, 55.7));
            return Object.assign({}, CVX.smile, { smile: lerp(0.3, 0.95, smell), cheek: lerp(0.25, 0.85, smell), squint: 0.4 * laugh, shut: lerp(0.9, 0.4, laugh), closed: Math.max(0.9 * l * (1 - smell), 0), wide: 0.35 * smell * (1 - laugh),
                flare: 0.7 * inh, browUp: 0.2 + 0.45 * smell, browIn: 0.1 + 0.15 * smell, lookX: lerp(0.1, 0.85, turn), lookY: lerp(0.3, 0.05, smell), yaw: lerp(0.04, 0.26, turn), pitch: 0.04 - 0.05 * inh, roll: 0.03,
                shoulders: 0.35 * inh, breath: 0.35 + 0.6 * inh, jaw: 0.04 + 0.16 * laugh, tear: 0.4 + 0.6 * smell, stream: 0.7 * smell, flush: 0.2 + 0.15 * laugh, blink: t < 54.6 ? hxBlink(t, 411, 2.6) : 0, lean: 0.1 * l }); },
        lily: t => Object.assign({}, CVX.kid, { yaw: -0.45, lookX: -0.85, lookY: -0.3, pitch: -0.05, smile: lerp(0.55, 1, smooth(span(t, 55.3, 55.6))), cheek: 0.8, squint: 0.3, browUp: 0.35, blink: 0, jaw: 0.1 * smooth(span(t, 55.45, 55.7)) }) });
}, { post: { grade: 'rgba(120,84,40,0.12)', vig: 0.85 }, name: 'S41 she can smell it again' });

// ================================================================ 42 · life returns (56.364 – 58.182): the lockdown in reverse, on the beats
shot(56.364, 56.818, (ctx, lt, t) => {
    cvShutter(ctx, lt, { shut: 1 - easeOut(clamp(lt / 0.3), 2) });
    // an OPEN sign swinging in the window
    { const sw = Math.sin(t * 7) * 0.08 * Math.exp(-lt * 2), x = 560, y = 1080; ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-60, -120); ctx.lineTo(0, -60); ctx.lineTo(60, -120); ctx.stroke();
      ctx.fillStyle = '#2f6a5a'; ctx.beginPath(); ctx.roundRect(-130, -60, 260, 100, 14); ctx.fill(); ctx.fillStyle = '#fff4d8'; ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('OPEN', 0, -8); ctx.restore(); }
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 900, 200, 20, 1200, [[0, 'rgba(255,230,180,0.4)'], [1, 'rgba(255,230,180,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: 'rgba(130,90,40,0.12)', vig: 0.8 }, name: 'S42a the shutter goes up' });
shot(56.818, 57.273, (ctx, lt, t) => {
    cvAirport(ctx, lt, { flipT: [0.0, 0.07, 0.14, 0.21, 0.04, 0.11], noTraveller: true, rev: 1 });
    // a family hurrying for their flight, unmasked, the child pulling the little case
    const Lt = { x: -0.35, key: '#fff0dc', amb: '#3a3630', rim: '#ffe0b0', rimK: 1, k: 1 }, C = cvCam({ X: 0, Y: 1.5, hy: 1100, f: 1000 });
    const Pd = Object.assign({}, cvPerson(951, { female: false }), { bag: 'shoulder', outfit: 'coat' }), Pm = Object.assign({}, cvPerson(953, { female: true }), { bag: 'tote' }), Pk = Object.assign({}, cvPerson(955, { child: true, female: true }), { bag: 'backpack', bagCol: '#e8a030' });
    for (const [P, X, Z, t0] of [[Pm, -1.0, 4.4, 0.1], [Pk, -0.25, 4.0, 0.3], [Pd, 0.7, 4.6, 0.0]]) cvKidWalk(ctx, C, P, X + lt * 1.2, Z, t, CV_MOOD.day, Lt, { t0, dir: 1, turn: 0.55, ex: Object.assign({}, P.child ? CVX.kid : CVX.smile, { lookY: -0.4, smile: 0.7, blink: 0 }) });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(255,220,170,0.08)'; ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: 'rgba(110,90,50,0.12)', vig: 0.85 }, name: 'S42b the board: ON TIME' });
shot(57.273, 58.182, (ctx, lt, t) => {
    cvSchool(ctx, t, { camX: -0.1 + lt * 0.2, wind: 0.6, open: easeOut(clamp(lt / 0.3), 2) });
    // children running in through the open gate, bags bouncing; a mother waving from the pavement
    const Lt = { x: -0.5, key: '#ffe6c4', amb: '#4a4a5a', rim: '#ffe2b0', rimK: 1.0, k: 1 }, C = cvCam({ f: 1300, hy: 760, Y: 1.2, X: -0.1 + lt * 0.2 });
    const kids = [[CV_KIDS[0], -0.5, 5.2 + lt * 2.2, 0.0], [CV_KIDS[1], 0.45, 6.0 + lt * 2.0, 0.2]];
    for (const [P, X, Z, t0] of kids.sort((a, b) => b[2] - a[2])) cvKidWalk(ctx, C, P, X, Z, t * 1.4, CV_MOOD.day, Lt, { t0, dir: 1, turn: 2.9, ex: Object.assign({}, CVX.kid, { blink: 0 }) });
}, { post: { grade: 'rgba(120,90,40,0.12)', vig: 0.8 }, name: 'S42c the school gates open' });

// ================================================================ 43 · WE ALL REMEMBER 2020 (58.182 – 60.0)
// The street of the opening, alive: the bus, the school run, people in the sun. The camera rises; the title holds;
// in the last half-second the light falls toward the night of the first frame, and the two monitor blips lead back in.
shot(58.182, 60.0, (ctx, lt, t) => {
    const rise = easeInOut(clamp(lt / 1.8), 2), C = cvCam({ X: 8.2 - 0.4 * rise, Y: 1.55 + 1.4 * rise, hy: 900 + 140 * rise, f: 1000 - 120 * rise }), M = CV_MOOD.day;
    const Lt = { x: -0.5, key: '#ffe6c4', amb: '#4a4a5a', rim: '#ffe2b0', rimK: 1.0, k: 1 }, o = { mood: 'day', light: 2, wind: 1, extra: [], zNear: 1.2, ground: (c) => cvHopscotch(c, C, 7.95, 1.7, M, 1, 0) };
    o.extra.push({ z: 18 - lt * 3, f: () => cvCar(ctx, C, M, { X: 3.3, Z: 18 - lt * 3, dir: -1, col: '#c8b048', kind: 'bus', t, dist: lt * 3, seed: 5 }) },
        { z: 40 - lt * 9, f: () => cvCar(ctx, C, M, { X: -3.4, Z: 40 - lt * 9, dir: -1, col: '#7a2a24', kind: 'hatch', t, dist: lt * 9 }) },
        { z: 26 + lt * 7, f: () => cvCar(ctx, C, M, { X: 3.3, Z: 26 + lt * 7, dir: 1, col: '#2a5a8a', t, dist: lt * 7 }) });
    for (const w of CV_S6W) o.extra.push({ z: 9 + ((((w.Z0 - 9) + w.v * (t + 3.1)) % 61) + 61) % 61, f: () => cvWalker(ctx, C, w, t + 3.1, M, Lt, { z0: 9, z1: 70 }) });
    const zk = 5.4 - lt * 0.5;
    o.extra.push({ z: zk + 1.2, f: () => cvKidWalk(ctx, C, CV_KIDS[2], 9.6, zk + 1.2, t, M, Lt, { t0: 0.3, ex: Object.assign({}, CVX.smile, { lookY: 0.2, blink: 0 }) }) },
        { z: zk, f: () => cvKidWalk(ctx, C, CV_KIDS[1], 8.7, zk, t, M, Lt, { t0: 0.1, head: -0.2, ex: Object.assign({}, CVX.kid, { smile: 0.95, lookX: -0.5, blink: 0 }) }) });
    cvStreet(ctx, t, C, o);
    // the last half-second: down toward the opening's night (the strobe answers the second blip)
    const night = smooth(span(t, 59.45, 59.98));
    if (night > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(${Math.round(lerp(255, 40, night))},${Math.round(lerp(255, 46, night))},${Math.round(lerp(255, 90, night))},1)`; ctx.fillRect(0, 0, W, H); ctx.restore();
        const st = cvStrobe(t); cvStrobeWash(ctx, { r: st.r * night, b: st.b * night }, 1060, 560, 1300, 0.6 * night); }
}, { post: { grade: 'rgba(110,80,40,0.12)', vig: 0.85 }, name: 'S43 WE ALL REMEMBER 2020' });

// the closing statement: "We all remember" (from 57.27, over the school gates), "2020." slams on the final hit
function cvEndTitle(ctx, t) {
    if (t < 57.3) return;
    const a1 = easeOut(clamp((t - 57.32) / 0.25), 2), hit = 58.1818, q = easeOut(clamp((t - hit) / 0.16), 3), fade = 1 - smooth(span(t, 59.55, 59.95)), y = 620;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    const g = ctx.createLinearGradient(0, y - 260, 0, y + 330); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.35, `rgba(10,6,4,${0.45 * a1 * fade})`); g.addColorStop(0.7, `rgba(10,6,4,${0.45 * a1 * fade})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - 260, W, 590);
    ctx.globalAlpha = a1 * fade; ctx.font = '800 72px Inter'; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
    ctx.save(); ctx.translate(W / 2, y - 60 + 16 * (1 - a1)); ctx.strokeText('We all remember', 0, 0); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.fillStyle = '#ffffff'; ctx.fillText('We all remember', 0, 0); ctx.restore();
    if (q > 0) { const sc = lerp(1.8, 1, q) * (1 + 0.05 * Math.exp(-Math.max(0, t - hit - 0.16) / 0.12)); ctx.save(); ctx.globalAlpha = clamp(q * 1.6) * fade; ctx.translate(W / 2, y + 170); ctx.scale(sc, sc);
        ctx.font = '900 220px Inter'; ctx.shadowColor = 'rgba(255,190,90,0.55)'; ctx.shadowBlur = 40; ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText('2020.', 0, 0); ctx.shadowBlur = 0;
        const gg = ctx.createLinearGradient(0, -170, 0, 10); gg.addColorStop(0, '#ffe6a0'); gg.addColorStop(0.6, '#f2c063'); gg.addColorStop(1, '#c8903a'); ctx.fillStyle = gg; ctx.fillText('2020.', 0, 0); ctx.restore();
        const rw = 300 * easeOut(clamp((t - hit - 0.2) / 0.3), 3) * fade; ctx.fillStyle = '#f2c063'; ctx.globalAlpha = fade; ctx.fillRect(W / 2 - rw, y + 220, rw * 2, 7); }
    ctx.restore();
}
