// ============================================================================
// COVID-19 · V4 full film, part D (40.0 – 47.273): the ward; the city at dusk, everyone apart; the video call -- Lily's
// palm on the screen, her mother's palm meeting it from the other side.
// ============================================================================
'use strict';
const CV_MAYA_G = Object.assign({}, CV_MAYA_K, { top: 'tee', topCol: '#9cbcd4', name: 'maya_gown' });   // a hospital gown
const CV_NURSE_G = Object.assign({}, CV_DOC1, { skin: CV_GLOVE });                                       // (her gloved arm)
// a nasal cannula (the clear tube under the nose, over the cheeks to the ears), in the face's own frame
function cvCannula(ctx, x, y, s, P, ex) {
    const e = Object.assign({}, TT_EX0, ex), yaw = clamp(e.yaw, -0.5, 0.5), fx = k => yaw * k * 3.0, pf = e.pitch * 34;
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.roll || 0); ctx.scale(s, s); ctx.translate(0, -e.pitch * 6 + (e.bob || 0) * 14 + pf * 0.8);
    const mx = fx(22), ny = 114; ctx.lineCap = 'round';
    for (const sd of [-1, 1]) { ctx.strokeStyle = 'rgba(190,215,228,0.75)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(mx + sd * 14, ny + 2); ctx.bezierCurveTo(mx + sd * 46, ny - 2, sd * 104 * P.w + fx(8), ny - 30, sd * 148 * P.w - fx(10), 22); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.6; ctx.stroke(); }
    ctx.strokeStyle = 'rgba(200,222,232,0.9)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(mx - 16, ny + 4); ctx.lineTo(mx + 16, ny + 4); ctx.stroke();
    ctx.restore();
}
// a 2020 bedside monitor: a black flat panel on an arm, three live traces and the numbers
function cvMon20(ctx, x, y, s, t, o = {}) {
    const hr = o.hr ?? 116, sp = o.spo2 ?? 88, rr = o.rr ?? 30, low = sp < 90;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#5a5e66'; ctx.fillRect(-16, -300, 32, 160); ctx.fillStyle = '#3a3e46'; ctx.fillRect(-40, -160, 80, 24);
    ctx.fillStyle = lg(ctx, -240, 0, 240, 0, [[0, '#24282e'], [0.45, '#4a4e58'], [1, '#1e2228']]); ctx.beginPath(); ctx.roundRect(-240, -150, 480, 330, 22); ctx.fill();
    ctx.fillStyle = '#04070a'; ctx.beginPath(); ctx.roundRect(-222, -132, 444, 284, 8); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.rect(-222, -132, 444, 284); ctx.clip();
    ctx.strokeStyle = 'rgba(60,80,90,0.25)'; ctx.lineWidth = 1; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(-214 + k * 38, -126); ctx.lineTo(-214 + k * 38, 146); ctx.stroke(); }
    const trace = (yb, f, c) => { ctx.strokeStyle = c; ctx.shadowColor = c; ctx.shadowBlur = 10; ctx.lineWidth = 3; ctx.beginPath(); for (let k = 0; k <= 150; k++) { const xx = -214 + k * 2.05; const yy = yb - f(k); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); };
    trace(-60, k => hvECG(t * hr / 60 - (150 - k) * 0.011) * 52, '#4af08a');
    trace(30, k => Math.max(0, Math.sin((((t * hr / 60 - (150 - k) * 0.011) + 0.85) % 1) * Math.PI * 1.4)) * (low ? 24 : 34), '#4ad8f0');
    trace(108, k => Math.sin((t * rr / 60 - (150 - k) * 0.004) * TAU) * 16, '#f0d84a');
    ctx.shadowBlur = 0; ctx.fillStyle = '#04070a'; const sw = ((t * 0.55) % 1) * 310 - 214; ctx.fillRect(sw, -132, 18, 284);
    ctx.textAlign = 'right'; ctx.shadowBlur = 8;
    const blink = low && Math.floor(t * 2.4) % 2 === 0;
    for (const [lab, v, c, yy] of [['HR', hr, '#4af08a', -70], ['SpO2 %', sp, blink ? '#ffb02a' : '#4ad8f0', 26], ['RR', rr, '#f0d84a', 116]]) { ctx.shadowColor = c; ctx.fillStyle = c; ctx.font = '700 15px Inter'; ctx.fillText(lab, 212, yy - 46); ctx.font = '800 50px Inter'; ctx.fillText(String(v), 212, yy); }
    if (low) { ctx.shadowBlur = 0; ctx.fillStyle = blink ? 'rgba(255,170,40,0.9)' : 'rgba(255,170,40,0.35)'; ctx.fillRect(-214, -132, 444, 18); ctx.fillStyle = '#1a0e04'; ctx.font = '800 13px Inter'; ctx.textAlign = 'left'; ctx.fillText('SpO2 LOW', -206, -119); }
    ctx.shadowBlur = 0; ctx.fillStyle = lg(ctx, -222, -132, 0, 80, [[0, 'rgba(255,255,255,0.1)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(-222, -132, 444, 284);
    ctx.restore();
    ctx.fillStyle = low ? (blink ? '#ffb02a' : '#5a3a10') : '#2a5a3a'; ctx.beginPath(); ctx.roundRect(150, 160, 60, 8, 4); ctx.fill();
    ctx.restore();
    glow(ctx, x, y, 420 * s, '#3ad8c0', 0.13);
}
// the ward behind (always drawn soft): pale walls, the headwall rail with the oxygen outlet, a window at dusk with
// blinds, the privacy curtain, a ceiling light
function cvWard(c, t, o = {}) {
    c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#a8b8c6'], [0.6, '#c4ced6'], [1, '#8a98a6']]); c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-100, 40, 1300, 40);
    const wx = o.wx ?? 640, wy = 180, ww = 420, wh = 560;
    c.fillStyle = '#e8ecef'; c.fillRect(wx - 26, wy - 26, ww + 52, wh + 52);
    c.fillStyle = lg(c, 0, wy, 0, wy + wh, [[0, '#3a3a6a'], [0.55, '#c86a6a'], [1, '#f0a868']]); c.fillRect(wx, wy, ww, wh);
    c.fillStyle = '#2a2a44'; for (let k = 0; k < 7; k++) { const bx = wx + k * 64, bh = 120 + hash(k + 41) * 200; c.fillRect(bx, wy + wh - bh, 56, bh); for (let j = 0; j < 8; j++) if (hash(k * 13 + j) > 0.5) { c.fillStyle = '#ffd890'; c.fillRect(bx + 8 + (j % 3) * 15, wy + wh - bh + 14 + Math.floor(j / 3) * 26, 8, 12); c.fillStyle = '#2a2a44'; } }
    for (let y = wy; y < wy + wh * 0.55; y += 26) { c.fillStyle = 'rgba(230,226,216,0.92)'; c.fillRect(wx, y, ww, 14); }
    c.fillStyle = lg(c, 0, 760, 0, 980, [[0, '#d8dce0'], [1, '#b8bec4']]); c.fillRect(-100, 780, 1300, 180);
    for (const [ox, cc] of [[120, '#2a8a4a'], [220, '#f0f0ec'], [320, '#1a1a1a']]) { c.fillStyle = '#8a9098'; c.fillRect(ox - 26, 830, 52, 70); c.fillStyle = cc; ellipse(c, ox, 865, 18, 18); c.fill(); }
    c.fillStyle = '#c8ccd0'; c.fillRect(100, 690, 44, 140); c.fillStyle = 'rgba(220,240,250,0.9)'; c.fillRect(108, 700, 28, 110); c.fillStyle = '#1a1a1a'; ellipse(c, 122, 726, 10, 6); c.fill();
    if (o.curtain !== false) hvPrivacyCurtain(c, -80, 170, 60, 1500, t, { dark: 0.2 });
    c.fillStyle = 'rgba(10,20,40,0.18)'; c.fillRect(0, 0, W, H);
}
// a crayon drawing taped to something: the two of them hand in hand under a rainbow, a heart, MOM
function cvDrawing(ctx, x, y, s, rot, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-150, -96, 310, 210);
    ctx.fillStyle = '#f6f2e8'; ctx.beginPath(); ctx.moveTo(-160, -110); ctx.lineTo(160, -104); ctx.lineTo(156, 110); ctx.lineTo(-156, 104); ctx.closePath(); ctx.fill();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const cr = (c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; };
    ['#e84a3a', '#f0a030', '#f0d840', '#5ab84a', '#4a8ae8', '#8a5ad8'].forEach((c, k) => { cr(c, 9); ctx.beginPath(); ctx.arc(0, 40, 130 - k * 10, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); });
    ctx.fillStyle = '#f0c040'; ellipse(ctx, 118, -78, 18, 18); ctx.fill();
    // the two figures (stick bodies, a triangle dress, round heads, hair scribbles), hands joined
    for (const [fx, sc, hc, dc] of [[-48, 1, '#3a2418', '#c8603e'], [36, 0.7, '#5a341e', '#9a7ae0']]) {
        cr('#2a2a2a', 4); ctx.beginPath(); ctx.arc(fx, 10 - 40 * sc, 16 * sc, 0, TAU); ctx.stroke(); cr(hc, 6); ctx.beginPath(); ctx.arc(fx, 6 - 40 * sc, 18 * sc, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
        ctx.fillStyle = dc; ctx.beginPath(); ctx.moveTo(fx, 26 - 24 * sc); ctx.lineTo(fx + 28 * sc, 70); ctx.lineTo(fx - 28 * sc, 70); ctx.closePath(); ctx.fill();
        cr('#2a2a2a', 4); ctx.beginPath(); ctx.moveTo(fx - 10 * sc, 70); ctx.lineTo(fx - 12 * sc, 96); ctx.moveTo(fx + 10 * sc, 70); ctx.lineTo(fx + 12 * sc, 96); ctx.stroke(); }
    cr('#2a2a2a', 4); ctx.beginPath(); ctx.moveTo(-30, 30); ctx.lineTo(-6, 44); ctx.lineTo(24, 40); ctx.stroke();
    ctx.fillStyle = '#e84a5a'; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.bezierCurveTo(-26, -20, -40, 8, -6, 26); ctx.bezierCurveTo(28, 8, 14, -20, -6, 0); ctx.fill();
    ctx.fillStyle = '#3a5ac8'; ctx.font = '800 30px Inter'; ctx.textAlign = 'left'; ctx.save(); ctx.translate(-140, -64); ctx.rotate(-0.08); ctx.fillText('MOM', 0, 0); ctx.restore();
    // tape
    ctx.fillStyle = 'rgba(240,236,210,0.7)'; for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 140, -104); ctx.rotate(sd * 0.5); ctx.fillRect(-36, -12, 72, 24); ctx.restore(); }
    ctx.restore();
}

// ================================================================ 31 · the ward (40.0 – 41.818)
// Night on the ward. Maya, in a gown, propped on the pillows with the oxygen mask on; the monitor above her still
// reads low. A nurse in full PPE -- exhausted, the goggles fogged at the edges -- checks the numbers, then turns to
// her and lays a gloved hand on her shoulder. Maya's eyes go from the nurse to the drawing taped to the bed rail.
shot(40.0, 41.818, (ctx, lt, t) => {
    const Lt = { x: -0.5, key: '#e8f2ff', amb: '#1a2430', rim: '#a8e0d0', rimK: 0.8, k: 0.95 };
    const z = 1.03 + 0.04 * easeInOut(lt / 1.82, 2); ctx.save(); ctx.translate(500, 900); ctx.scale(z, z); ctx.translate(-500, -900);
    soft(ctx, 's31bg', 6, c => cvWard(c, t, { wx: 600 }));
    cvMon20(ctx, 300, 330, 0.82, t, { hr: 114, spo2: 88, rr: 29 });
    // the nurse: from the monitor to her patient; the touch at 40.85
    const turn = smooth(span(t, 40.45, 40.85)), touch = easeInOut(clamp((t - 40.7) / 0.4), 2), xn = 900, yn = 600, sn = 0.92;
    const exN = { smile: 0, browIn: 0.35, browUp: 0.45, closed: 0.38 + 0.1 * turn, lookX: lerp(-0.9, -0.55, turn), lookY: lerp(-0.25, 0.65, turn), yaw: lerp(-0.34, -0.22, turn), pitch: lerp(-0.05, 0.16, turn), roll: lerp(0, 0.05, turn), breath: 0.4 + 0.2 * Math.sin(t * 1.7), blink: hxBlink(t, 311, 2.4) };
    const BN = cv2Body(xn, yn, sn, CV_DOC1, exN, { Lt });
    hvFace(ctx, xn, yn, sn, CV_DOC1, exN, Lt, t, { arms: { L: false, R: false } });
    // Maya on the pillows
    const xm = 400, ym = 930, sm = 1.08, rot = -0.08, look2 = smooth(span(t, 41.15, 41.45));
    const shM = [xm + 222 * sm, ym + 296 * sm], wN = [lerp(BN.L[0] + 10, shM[0] + 14, touch), lerp(BN.L[1] + 600, shM[1] - 50, touch)];
    ctx.save(); ctx.translate(xm + 8, ym + 60); ctx.rotate(-0.05); const pw = 300, ph = 260;
    ctx.beginPath(); ctx.moveTo(-pw, -ph + 40); ctx.bezierCurveTo(-pw * 0.4, -ph - 20, pw * 0.4, -ph + 10, pw, -ph + 50); ctx.bezierCurveTo(pw + 40, 0, pw + 30, ph * 0.6, pw - 10, ph); ctx.lineTo(-pw + 10, ph); ctx.bezierCurveTo(-pw - 30, ph * 0.5, -pw - 30, 0, -pw, -ph + 40); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, -ph, 0, ph, [[0, '#f2f5f7'], [0.55, '#dfe5ea'], [1, '#b8c2cc']]); ctx.fill(); ctx.strokeStyle = 'rgba(60,72,86,0.5)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    const exM = Object.assign({}, CVX.smile, { smile: 0, cheek: 0, o2: 1, o2rate: 3.8, shut: 0.8, closed: lerp(0.55, 0.3, turn) - 0.1 * look2, browIn: 0.5 + 0.2 * look2, browUp: 0.35 + 0.25 * look2, fearBrow: 0.2,
        lookX: lerp(lerp(0.1, 0.75, turn), 0.55, look2), lookY: lerp(lerp(0.2, -0.55, turn), 0.75, look2), yaw: 0.12 + 0.1 * turn, pitch: 0.05 + 0.1 * look2, roll: rot, sweat: 0.4, pallor: 0.3, breath: 0.5 + 0.25 * Math.sin(t * 3.8),
        tear: 0.3 + 0.6 * look2, stream: 0.7 * smooth(span(t, 41.35, 41.8)), blink: t < 40.6 ? hxBlink(t, 312, 2.2) : 0 });
    const BMg = cv2Body(xm, ym, sm, CV_MAYA_G, exM, { Lt });
    hvFace(ctx, xm, ym, sm, CV_MAYA_G, exM, Lt, t, { arms: { L: false, R: false } });
    // the blanket up to her chest, the bed rail across the bottom
    ctx.fillStyle = lg(ctx, 0, 1440, 0, 1920, [[0, '#9fb4c8'], [1, '#5a6e84']]); ctx.beginPath(); ctx.moveTo(-20, 1500); ctx.bezierCurveTo(300, 1430, 700, 1480, 1100, 1420); ctx.lineTo(1100, 1940); ctx.lineTo(-20, 1940); ctx.fill();
    ctx.strokeStyle = 'rgba(40,56,76,0.3)'; ctx.lineWidth = 6; for (const [x0, y0] of [[160, 1520], [520, 1500], [820, 1470]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + 40, y0 + 180, x0 - 20, y0 + 400); ctx.stroke(); }
    cv2Caps(ctx, xn, yn, sn, CV_DOC1, exN, Lt, t, {}, [-1]);
    // the gloved hand settles on her shoulder (fingers over the top of it, the cuff of the gown sleeve behind)
    cvArm2(ctx, BN.L[0], BN.L[1], wN[0], wN[1], sn, -1, CV_NURSE_G, Lt, { sleeve: 'ppe', col: '#c8d2da', elbow: [lerp(BN.L[0] + 20, BN.L[0] + 70, touch), (BN.L[1] + wN[1]) / 2 + 10], topLit: true, handRot: lerp(Math.PI * 0.95, Math.PI * 1.12, touch), hand: { pose: 'drape', roll: 0.12, size: 1.04 } });
    cv2Caps(ctx, xn, yn, sn, CV_DOC1, exN, Lt, t, {}, [-1]);
    ctx.fillStyle = lg(ctx, 0, 1790, 0, 1840, [[0, '#d8dde2'], [0.5, '#8a939c'], [1, '#3a4048']]); ctx.fillRect(0, 1800, 1080, 34);
    // Lily's drawing on the rail, close to the lens (soft)
    cvBlurLayer(ctx, 's31d', 5, c => cvDrawing(c, 820, 1690, 1.15, -0.06, t), 1);
    ctx.restore();
}, { post: { grade: 'rgba(30,60,90,0.16)', vig: 1.0 }, name: 'S31 the ward: the nurse, the drawing' });

// ================================================================ 32 · the city at dusk (41.818 – 43.636)
// A block of flats at dusk, every window lit and every household alone: a boy at an online class, a family at dinner,
// an old man waving down at someone in the street, a nurse asleep in her scrubs on the sofa, a couple on a balcony
// clapping for the carers, a rainbow taped to the glass. The camera drifts toward one window: Lily and her grandmother,
// the tablet ringing.
const CV_WIN = (() => { const a = [], cols = [70, 400, 730], rows = [150, 610, 1070, 1530];
    const kinds = ['class', 'dinner', 'rainbow', 'wave', 'dark', 'balcony', 'nurse', 'lily', 'plant', 'dark2', 'tv', 'curtain'];
    let k = 0; for (const y of rows) for (const x of cols) a.push({ x, y, w: 280, h: 360, kind: kinds[k++] }); return a; })();
function cvRoomBack(c, x, y, w, h, tint, seed) {
    c.fillStyle = lg(c, 0, y, 0, y + h, [[0, cvMixH(tint, '#000000', 0.25)], [1, cvMixH(tint, '#000000', 0.55)]]); c.fillRect(x, y, w, h);
    glow(c, x + w * (0.3 + 0.4 * hash(seed)), y + h * 0.25, h * 0.8, tint, 0.5);
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x + w * 0.62, y + h * 0.18, w * 0.24, h * 0.2); c.fillStyle = cvMixH(tint, '#ffffff', 0.3); c.fillRect(x + w * 0.64, y + h * 0.2, w * 0.2, h * 0.16);
}
function cvWindowCell(ctx, Wn, t, lt) {
    const { x, y, w, h, kind } = Wn, seed = x * 7 + y;
    const Lt = { x: 0.3, key: '#ffd8a8', amb: '#2a1a20', rim: '#ffc890', rimK: 0.6, k: 0.9 };
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    if (kind === 'dark' || kind === 'dark2') { ctx.fillStyle = '#141a2a'; ctx.fillRect(x, y, w, h); ctx.fillStyle = 'rgba(120,140,200,0.12)'; ctx.fillRect(x, y, w * 0.4, h); }
    else if (kind === 'class') { cvRoomBack(ctx, x, y, w, h, '#ffcf8a', seed); const P = cvPerson(321, { female: false, child: true }), ex = { smile: 0, browUp: 0.3, lookX: 0, lookY: 0.4, pitch: 0.1, blink: hxBlink(t, 321, 2.6), jaw: 0.02 + 0.03 * Math.max(0, Math.sin(t * 9)) };
        hvFace(ctx, x + w * 0.5, y + h * 0.5, 0.33, P, ex, Lt, t, { arms: { L: false, R: false } });
        ctx.fillStyle = '#3a3e46'; ctx.beginPath(); ctx.moveTo(x + 40, y + h - 40); ctx.lineTo(x + w - 40, y + h - 40); ctx.lineTo(x + w - 60, y + h); ctx.lineTo(x + 60, y + h); ctx.fill();
        ctx.fillStyle = lg(ctx, x + 70, 0, x + w - 70, 0, [[0, '#5a5e66'], [0.5, '#9aa0a8'], [1, '#4a4e56']]); ctx.beginPath(); ctx.roundRect(x + 70, y + h - 150, w - 140, 112, 8); ctx.fill(); ctx.strokeStyle = 'rgba(200,220,255,0.6)'; ctx.lineWidth = 3; ctx.stroke();
        glow(ctx, x + w * 0.5, y + h * 0.5, 120, '#8ab8ff', 0.3);
        glow(ctx, x + w * 0.5, y + h - 100, 200, '#8ab8ff', 0.35); }
    else if (kind === 'dinner') { cvRoomBack(ctx, x, y, w, h, '#ffc27a', seed); ctx.fillStyle = '#ffd890'; ellipse(ctx, x + w * 0.5, y + 30, 40, 20); ctx.fill(); glow(ctx, x + w * 0.5, y + 40, 200, '#ffd890', 0.4);
        for (const [px, py, sd, ps] of [[0.24, 0.56, 501, 0.24], [0.76, 0.55, 502, 0.24], [0.5, 0.64, 503, 0.2]]) { const P = cvPerson(sd, { child: sd === 503 }), ex = { smile: 0.4, cheek: 0.3, lookX: px < 0.5 ? 0.6 : -0.6, lookY: 0.2, yaw: px < 0.5 ? 0.3 : -0.3, blink: hxBlink(t, sd, 3), jaw: sd === 502 ? 0.06 * Math.max(0, Math.sin(t * 7)) : 0 }; hvFace(ctx, x + w * px, y + h * py, ps, P, ex, Lt, t, { arms: { L: false, R: false } }); }
        ctx.fillStyle = '#e8e0d0'; ctx.fillRect(x, y + h - 80, w, 80); ctx.fillStyle = '#c8603e'; ellipse(ctx, x + w * 0.5, y + h - 56, 40, 12); ctx.fill(); }
    else if (kind === 'rainbow') { cvRoomBack(ctx, x, y, w, h, '#ffe0b0', seed); cvDrawing(ctx, x + w * 0.5, y + h * 0.45, 0.72, 0.04, t); }
    else if (kind === 'wave') { cvRoomBack(ctx, x, y, w, h, '#ffd09a', seed); const P = Object.assign({}, cvPerson(611, { female: false, age: 0.92 }), { glasses: 'wire', beard: 0 }), wv = Math.sin(t * 9) * 0.35;
        const ex = { smile: 0.75, cheek: 0.6, squint: 0.3, lookX: 0.1, lookY: 0.75, pitch: 0.18, blink: 0 }, B = cv2Body(x + w * 0.45, y + h * 0.46, 0.36, P, ex, { Lt });
        hvFace(ctx, x + w * 0.45, y + h * 0.46, 0.36, P, ex, Lt, t, { arms: { L: false, R: false } });
        const wr = [B.R[0] + 40 + 14 * wv, B.R[1] - 60]; cvArm2(ctx, B.R[0], B.R[1], wr[0], wr[1], 0.36, 1, P, Lt, { sleeve: 'knit', col: '#6a7a8a', elbow: [B.R[0] + 70, B.R[1] + 150], handRot: 0.3 * wv - 0.1, hand: { pose: 'open', roll: Math.PI, size: 1.1 } }); }
    else if (kind === 'balcony') { ctx.fillStyle = lg(ctx, 0, y, 0, y + h, [[0, '#4a3a5a'], [1, '#6a4a5a']]); ctx.fillRect(x, y, w, h); cvRoomBack(ctx, x + 40, y + 20, w - 80, h - 120, '#ffc890', seed);
        const cl = hvPls(CV_CLAP, t, 0.08);
        for (const [px, sd, fem] of [[0.32, 701, true], [0.7, 702, false]]) { const P = cvPerson(sd, { female: fem }), ex = { smile: 0.7, cheek: 0.5, lookX: 0, lookY: 0.4, pitch: 0.1, blink: hxBlink(t, sd, 2.8) }, xx = x + w * px, yy = y + h * 0.3, s = 0.27, B = cv2Body(xx, yy, s, P, ex, { Lt }), hx = xx + 4, hy = yy + 330 * s, sp = 14 * (1 - cl);
            hvFace(ctx, xx, yy, s, P, ex, Lt, t, { arms: { L: false, R: false } });
            for (const q of [-1, 1]) { const sk = q < 0 ? B.L : B.R; cvArm2(ctx, sk[0], sk[1], hx + q * (sp + 8), hy + 70, s, q, P, Lt, { sleeve: 'knit', col: P.colors.top, elbow: [sk[0] + q * 30, sk[1] + 260 * s], handRot: q * -0.35, hand: { pose: 'flat', roll: q * 0.9, size: 1.1 } }); } }
        ctx.strokeStyle = '#1a1a22'; ctx.lineWidth = 6; ctx.strokeRect(x + 10, y + h - 84, w - 20, 74); for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(x + 20 + k * 22, y + h - 84); ctx.lineTo(x + 20 + k * 22, y + h); ctx.stroke(); } }
    else if (kind === 'nurse') { cvRoomBack(ctx, x, y, w, h, '#a8b8e8', seed); ctx.fillStyle = '#5a4a6a'; ctx.beginPath(); ctx.roundRect(x - 20, y + h * 0.52, w + 40, h * 0.6, 30); ctx.fill();
        const P = Object.assign({}, cvPerson(801, { female: true }), { top: 'tee', topCol: '#5a9aa8', v2: true }), ex = { smile: 0, closed: 1, lookY: 0.2, roll: 0.42, pitch: 0.15, yaw: 0.2, breath: 0.5 + 0.3 * Math.sin(t * 1.6), jaw: 0.03 };
        hvFace(ctx, x + w * 0.42, y + h * 0.5, 0.3, P, ex, Lt, t, { arms: { L: false, R: false } }); glow(ctx, x + w * 0.8, y + h * 0.3, 160, '#c8d8ff', 0.3); }
    else if (kind === 'lily') { cvRoomBack(ctx, x, y, w, h, '#ffcf98', seed); cvLilyWindow(ctx, x, y, w, h, t); }
    else if (kind === 'tv') { cvRoomBack(ctx, x, y, w, h, '#9ab0f0', seed); const fl = 0.7 + 0.3 * Math.sin(t * 13) * Math.sin(t * 5); glow(ctx, x + w * 0.5, y + h * 0.5, 260, '#8ab0ff', 0.5 * fl);
        const P = cvPerson(911, { female: true, age: 0.7 }), ex = { smile: 0, browIn: 0.3, lookX: -0.2, lookY: 0.1, blink: hxBlink(t, 911, 3.4) }; hvFace(ctx, x + w * 0.55, y + h * 0.52, 0.3, P, ex, Lt, t, { arms: { L: false, R: false } }); }
    else if (kind === 'plant' || kind === 'curtain') { cvRoomBack(ctx, x, y, w, h, kind === 'plant' ? '#ffe0a0' : '#ffb880', seed);
        if (kind === 'curtain') { ctx.fillStyle = 'rgba(200,120,80,0.75)'; ctx.fillRect(x, y, w * 0.4, h); ctx.fillRect(x + w * 0.62, y, w * 0.38, h); for (let k = 0; k < 6; k++) { ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x + k * 20, y, 6, h); ctx.fillRect(x + w * 0.62 + k * 20, y, 6, h); } }
        else { for (let k = 0; k < 7; k++) { ctx.fillStyle = k % 2 ? '#3a7a3a' : '#2a5a2a'; ellipse(ctx, x + w * 0.5 + Math.cos(k) * 50, y + h - 130 - k * 14, 46, 22, k); ctx.fill(); } ctx.fillStyle = '#a85a3a'; ctx.fillRect(x + w * 0.5 - 40, y + h - 100, 80, 70); } }
    // the glass: the sky's reflection, the frame, the mullion, the sill
    ctx.fillStyle = lg(ctx, x, y, x + w, y + h, [[0, 'rgba(200,170,220,0.16)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(120,140,200,0.1)']]); ctx.fillRect(x, y, w, h);
    ctx.restore();
    ctx.strokeStyle = '#e8e4dc'; ctx.lineWidth = 16; ctx.strokeRect(x - 8, y - 8, w + 16, h + 16); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, y + h * 0.3); ctx.lineTo(x + w, y + h * 0.3); ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, y + h + 8, 0, y + h + 40, [[0, '#d8d0c4'], [1, '#8a8278']]); ctx.fillRect(x - 24, y + h + 8, w + 48, 30);
}
// Lily's window: her grandmother holds up the tablet, Lily leans in, the call ringing (then answered)
function cvLilyWindow(ctx, x, y, w, h, t) {
    const Lt = { x: 0.4, key: '#ffd8a8', amb: '#2a1a20', rim: '#ffc890', rimK: 0.8, k: 0.95 }, ans = smooth(span(t, 43.1, 43.3));
    const exG = { smile: 0.3, cheek: 0.3, lookX: 0.4, lookY: 0.4, yaw: 0.2, pitch: 0.1, blink: hxBlink(t, 331, 2.7) };
    hvFace(ctx, x + w * 0.3, y + h * 0.42, 0.33, CV_GRAN, exG, Lt, t, { arms: { L: false, R: false } });
    const exL = Object.assign({}, CVX.kid, { smile: lerp(0.15, 0.7, ans), cheek: 0.4, browUp: 0.5, wide: 0.3 * ans, lookX: 0.35, lookY: 0.35, yaw: 0.15, pitch: 0.08, roll: -0.05, blink: hxBlink(t, 332, 2.4), tear: 0.4 });
    hvFace(ctx, x + w * 0.62, y + h * 0.58, 0.32, CV.lily, exL, Lt, t, { arms: { L: false, R: false } });
    // the tablet in her grandmother's hands, its screen lighting both faces
    const tx = x + w * 0.66, ty = y + h * 0.83; ctx.save(); ctx.translate(tx, ty); ctx.rotate(-0.12); ctx.fillStyle = '#1a1c22'; ctx.beginPath(); ctx.roundRect(-62, -44, 124, 88, 8); ctx.fill(); ctx.fillStyle = lerp(0, 1, ans) > 0.5 ? '#c8e0f8' : '#5ab86a'; ctx.fillRect(-56, -38, 112, 76); ctx.restore();
    glow(ctx, tx, ty - 40, 220, '#c8e0ff', 0.4 + 0.2 * Math.sin(t * 20) * (1 - ans));
    for (const sd of [-1, 1]) cvHand2(ctx, tx + sd * 64, ty + 10, 0.33, sd * 1.2, sd, CV_GRAN.skin, Lt, { pose: 'hold', roll: 0.4, size: 1 });
}
shot(41.818, 43.636, (ctx, lt, t) => {
    const Wl = CV_WIN.find(q => q.kind === 'lily'), fx0 = Wl.x + Wl.w / 2, fy0 = Wl.y + Wl.h / 2;
    const u = easeInOut(clamp(lt / 1.6), 2), fin = easeIn(clamp((lt - 1.45) / 0.37), 2.2), z = lerp(0.82, 1.18, u) + 2.2 * fin;
    const cx = lerp(540, fx0, 0.35 * u + 0.65 * fin), cy = lerp(1060, fy0, 0.4 * u + 0.6 * fin);
    ctx.fillStyle = '#1a1424'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-cx, -cy + 30 * (1 - u));
    // the dusk sky above the roofline, the neighbouring block's lit windows
    ctx.fillStyle = lg(ctx, 0, -900, 0, 120, [[0, '#2a2a5a'], [0.6, '#8a5a8a'], [1, '#f0a878']]); ctx.fillRect(-600, -900, 2300, 1020);
    ctx.fillStyle = '#3a2a3a'; ctx.fillRect(-600, -300, 300, 420); ctx.fillRect(1380, -400, 400, 520);
    for (let k = 0; k < 14; k++) { ctx.fillStyle = hash(k + 3) > 0.4 ? '#ffd890' : '#2a2030'; ctx.fillRect(-560 + (k % 4) * 64, -260 + Math.floor(k / 4) * 90, 34, 50); ctx.fillRect(1420 + (k % 4) * 80, -360 + Math.floor(k / 4) * 110, 40, 60); }
    // the facade: brick, cornices between floors
    ttFillTile(ctx, ttBrickTile('#7a4436'), -600, 60, 2300, 2400, 1.1, 3, 5);
    ctx.fillStyle = 'rgba(30,10,30,0.25)'; ctx.fillRect(-600, 60, 2300, 2400);
    ctx.fillStyle = lg(ctx, 0, 40, 0, 90, [[0, '#d8c8b8'], [1, '#6a5a50']]); ctx.fillRect(-600, 40, 2300, 50);
    for (const y of [560, 1020, 1480]) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-600, y + 4, 2300, 20); }
    for (const Wn of CV_WIN) cvWindowCell(ctx, Wn, t, lt);
    // a street lamp's glow from below, a few moths of light
    glow(ctx, 540, 2300, 900, '#ffb870', 0.25);
    ctx.restore();
}, { post: { grade: 'rgba(60,30,80,0.14)', vig: 1.0 }, name: 'S32 the city at dusk' });

// ================================================================ the video call (43.636 – 47.273)
// the call's interface over a screen: status bar, the name and the timer, the other side in a picture-in-picture,
// the three round buttons (the interface fades as it does after a few seconds untouched)
function cvCallUI(ctx, x0, y0, w, h, t, o = {}) {
    const k = o.k ?? 1; if (k <= 0.01) return;
    ctx.save(); ctx.globalAlpha = k; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = lg(ctx, 0, y0, 0, y0 + 260, [[0, 'rgba(0,0,0,0.45)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(x0, y0, w, 260);
    ctx.fillStyle = lg(ctx, 0, y0 + h - 320, 0, y0 + h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.5)']]); ctx.fillRect(x0, y0 + h - 320, w, 320);
    ctx.fillStyle = '#ffffff'; ctx.font = '700 30px Inter'; ctx.textAlign = 'left'; ctx.fillText(o.clock || '21:04', x0 + 60, y0 + 62);
    ctx.textAlign = 'right'; ctx.fillRect(x0 + w - 110, y0 + 40, 54, 26); ctx.fillStyle = '#5ad86a'; ctx.fillRect(x0 + w - 106, y0 + 44, 34, 18); ctx.fillStyle = '#ffffff'; ctx.fillRect(x0 + w - 54, y0 + 47, 5, 12);
    for (let b = 0; b < 4; b++) ctx.fillRect(x0 + w - 190 + b * 14, y0 + 62 - 8 - b * 6, 9, 8 + b * 6);
    const sec = Math.floor((o.sec0 ?? 134) + (t - (o.t0 ?? 43.636)));
    ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 10; ctx.font = '800 50px Inter'; ctx.fillText(o.name || 'Lily', x0 + w / 2, y0 + 150);
    ctx.font = '600 30px Inter'; ctx.fillText(`${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`, x0 + w / 2, y0 + 196); ctx.shadowBlur = 0;
    if (o.pip) { const pw = o.pipW ?? 220, ph = o.pipH ?? 300, px = x0 + w - pw - 40, py = y0 + 240; ctx.globalAlpha = 1;
        ctx.save(); ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 26); ctx.clip(); o.pip(ctx, px, py, pw, ph); ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 26); ctx.stroke(); ctx.globalAlpha = k; }
    const by = y0 + h - 150;
    for (const [bx, c, ic] of [[x0 + w / 2 - 210, 'rgba(255,255,255,0.22)', 'mic'], [x0 + w / 2, 'rgba(255,255,255,0.22)', 'cam'], [x0 + w / 2 + 210, '#e8433a', 'end']]) {
        ctx.fillStyle = c; ellipse(ctx, bx, by, 64, 64); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.fillStyle = '#ffffff'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        if (ic === 'mic') { ctx.beginPath(); ctx.roundRect(bx - 12, by - 30, 24, 40, 12); ctx.fill(); ctx.beginPath(); ctx.arc(bx, by - 4, 22, 0.15, Math.PI - 0.15); ctx.stroke(); ctx.beginPath(); ctx.moveTo(bx, by + 18); ctx.lineTo(bx, by + 30); ctx.stroke(); }
        if (ic === 'cam') { ctx.beginPath(); ctx.roundRect(bx - 30, by - 18, 40, 36, 6); ctx.fill(); ctx.beginPath(); ctx.moveTo(bx + 12, by - 4); ctx.lineTo(bx + 30, by - 16); ctx.lineTo(bx + 30, by + 16); ctx.lineTo(bx + 12, by + 4); ctx.closePath(); ctx.fill(); }
        if (ic === 'end') { ctx.save(); ctx.translate(bx, by); ctx.rotate(2.35); ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 18, 30, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); ctx.restore(); } }
    ctx.restore();
}
// a little room behind each of them in the video (soft): her grandmother's living room, warm; the ward, cool
function cvGranRoom(c, t) {
    c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#c89068'], [1, '#6a4030']]); c.fillRect(0, 0, W, H);
    c.fillStyle = '#e8d0a8'; c.fillRect(640, 200, 300, 380); c.fillStyle = '#8a6a4a'; c.fillRect(660, 220, 260, 340); c.fillStyle = '#d8b888'; ellipse(c, 790, 360, 80, 100); c.fill();
    glow(c, 200, 300, 700, '#ffd8a0', 0.5); c.fillStyle = '#5a6a4a'; c.fillRect(0, 1100, W, 900); c.fillStyle = '#3a4a3a'; c.beginPath(); c.roundRect(-100, 1000, 700, 600, 60); c.fill();
    c.fillStyle = '#c84a3a'; c.beginPath(); c.roundRect(80, 1060, 200, 160, 30); c.fill();
}
function cvWardBlur(c, t) { cvWard(c, t, { wx: 560, curtain: true }); c.fillStyle = 'rgba(20,30,50,0.25)'; c.fillRect(0, 0, W, H); }

// ================================================================ 33 · Lily's palm (43.636 – 45.0)
// Maya's phone, filling the frame, in her hand on the blanket: Lily in the video, close to her grandmother's tablet,
// brave and wet-eyed; on the glass note she lifts her hand and presses her palm flat against the screen.
shot(43.636, 45.0, (ctx, lt, t) => {
    const Lt = { x: 0.45, key: '#ffe0b8', amb: '#3a2420', rim: '#c8e0ff', rimK: 0.9, k: 0.95 };
    // outside the phone: the blanket, Maya's other hand (soft)
    soft(ctx, 's33out', 6, c => { c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#6a7e94'], [1, '#3a4a5c']]); c.fillRect(0, 0, W, H); c.fillStyle = '#8aa4bc'; c.fillRect(0, 1300, W, 700); });
    const jx = 3 * Math.sin(t * 2.3), jy = 4 * Math.sin(t * 1.7 + 1), X0 = 66 + jx, Y0 = 36 + jy, PW = 948, PH = 1850;
    ctx.fillStyle = '#121418'; ctx.beginPath(); ctx.roundRect(X0 - 16, Y0 - 16, PW + 32, PH + 32, 120); ctx.fill(); ctx.strokeStyle = '#4a4e56'; ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.roundRect(X0, Y0, PW, PH, 104); ctx.clip();
    // ---- the video: Lily
    soft(ctx, 's33room', 7, c => cvGranRoom(c, t));
    const press = easeOut(clamp((t - 43.62) / 0.14), 2), up = easeInOut(clamp((t - 43.25) / 0.42), 2), after = t - 43.76;
    const exL = Object.assign({}, CVX.kid, { smile: lerp(0.2, 0.42, press) - 0.1 * Math.max(0, Math.sin(t * 4)), cheek: 0.35, browUp: 0.55, browIn: 0.35, open: 1.04, lookX: 0.05, lookY: 0.05, yaw: -0.06, pitch: 0.02, roll: 0.04,
        tear: 0.8, stream: 0.4 + 0.4 * press, pout: 0.2 * (1 - press), jaw: 0.02, breath: 0.4 + 0.25 * Math.sin(t * 4.4), blink: t < 43.5 ? hxBlink(t, 331, 2.2) : (after > 0.6 && after < 0.75 ? 1 : 0), flush: 0.25,
        reflect: [{ x: 0.5, y: -0.3, col: '#ffffff', a: 0.5 }] });
    const xl = 600, yl = 640, sl = 1.6, BL = cv2Body(xl, yl, sl, CV.lily, exL, { Lt });
    const hp = [lerp(370, 330, press), lerp(1900, 1420, up) + 10 * (1 - press)], hs = lerp(2.35, 2.1, press);
    hvFace(ctx, xl, yl, sl, CV.lily, exL, Lt, t, { arms: { L: false, R: false } });
    cvGownSleeve(ctx, hp[0] + 150, 2200, hp[0] + 16, hp[1] + 26, 300, 170, { col: CV.lily.pj, lit: 0.8, seed: 7 });
    if (press < 1) { ctx.save(); ctx.filter = `blur(${(1 - press) * 6}px)`; cvPalmGlass(ctx, hp[0], hp[1], hs, -0.06, 1, CV.lily, Lt, { press: 0, curl: 0.25, halo: false }); ctx.restore(); }
    else cvPalmGlass(ctx, hp[0], hp[1], hs, -0.06, 1, CV.lily, Lt, { press: 1, curl: 0.05 });
    // the screen's own glare and a soft vignette in the video
    ctx.fillStyle = lg(ctx, X0, Y0, X0 + PW, Y0 + PH, [[0, 'rgba(255,255,255,0.06)'], [0.4, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.2)']]); ctx.fillRect(X0, Y0, PW, PH);
    // the interface (fades once she presses)
    cvCallUI(ctx, X0, Y0, PW, PH, t, { name: 'Lily', k: 1 - 0.75 * smooth(span(t, 43.9, 44.4)), pip: (c, px, py, pw, ph) => { c.save(); c.translate(px, py); c.scale(pw / W * 1.5, pw / W * 1.5); c.translate(-180, -120);
        const LtP = { x: -0.4, key: '#e0ecff', amb: '#1a2430', rim: '#a8e0d0', rimK: 0.6, k: 0.9 }; c.fillStyle = '#8a9aaa'; c.fillRect(0, 0, W, H);
        const exP = { smile: 0.15, browUp: 0.5, browIn: 0.4, lookX: 0, lookY: 0.1, tear: 0.6, closed: 0.2, pallor: 0.3, blink: 0 }; hvFace(c, 540, 700, 1.0, CV_MAYA_G, exP, LtP, t, { arms: { L: false, R: false } }); cvCannula(c, 540, 700, 1.0, CV_MAYA_G, exP); c.restore(); } });
    ctx.restore();
}, { post: { grade: 'rgba(40,30,30,0.08)', vig: 0.9 }, name: "S33 the call: Lily's palm" });

// ================================================================ 34 · her mother's palm (45.0 – 46.364)
// Lily's side: her small hand flat on her grandmother's tablet, seen from behind; in the video her mother, on the
// ward, sees it, and -- on the monitor's answer -- lifts her own hand and presses it to her phone, palm to palm with
// Lily's through the two screens.
shot(45.0, 46.364, (ctx, lt, t) => {
    const LtM = { x: -0.4, key: '#e8f0ff', amb: '#1a2430', rim: '#a8e0d0', rimK: 0.7, k: 0.95 };
    ctx.fillStyle = '#1a1210'; ctx.fillRect(0, 0, W, H);
    const X0 = 40, Y0 = 60, PW = 1000, PH = 1800;
    ctx.fillStyle = '#16181c'; ctx.beginPath(); ctx.roundRect(X0 - 40, Y0 - 50, PW + 80, PH + 100, 60); ctx.fill(); ctx.fillStyle = '#2a2e34'; ellipse(ctx, 540, Y0 - 26, 8, 8); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.roundRect(X0, Y0, PW, PH, 20); ctx.clip();
    soft(ctx, 's34ward', 7, c => cvWardBlur(c, t));
    // ---- the video: Maya, holding her phone close
    const lift = easeInOut(clamp((t - 45.14) / 0.5), 2), press = easeOut(clamp((t - 45.6) / 0.14), 2), sees = smooth(span(t, 45.0, 45.25));
    const exM = Object.assign({}, CVX.smile, { smile: lerp(0.0, 0.3, press), cheek: 0.2 + 0.3 * press, shut: 0.85, browUp: 0.45 + 0.2 * sees, browIn: 0.45, fearBrow: 0.15, lookX: 0.0, lookY: lerp(0.1, 0.35, sees), yaw: 0.04, pitch: 0.04, roll: -0.05,
        tear: 0.9, stream: 0.5 + 0.5 * smooth(span(t, 45.3, 46.2)), closed: 0.15, pallor: 0.28, sweat: 0.2, breath: 0.4 + 0.25 * Math.sin(t * 3.4), jaw: 0.02 + 0.03 * Math.max(0, Math.sin(t * 11)) * (1 - press), blink: 0, flush: 0.15 });
    const xm = 560, ym = 560, sm = 1.32, BMg = cv2Body(xm, ym, sm, CV_MAYA_G, exM, { Lt: LtM });
    const mp = [lerp(600, 560, press), lerp(2300, 1500, lift) + 8 * (1 - press)], ms = lerp(2.6, 2.4, press);
    hvFace(ctx, xm, ym, sm, CV_MAYA_G, exM, LtM, t, { arms: { L: false, R: { w: [mp[0] + 20, mp[1] + 220], elbow: [BMg.R[0] + 160, BMg.R[1] + 520], noHand: true } } });
    cvCannula(ctx, xm, ym, sm, CV_MAYA_G, exM);
    if (lift > 0.02) { ctx.save(); if (press < 1) ctx.filter = `blur(${(1 - press) * 5}px)`;
        const h = cvPalmGlass(ctx, mp[0], mp[1], ms, 0.05, -1, CV_MAYA_G, LtM, { press, curl: 0.25 * (1 - press) });
        // the pulse oximeter on her index finger, its red light
        if (h && h.tips) { const q = h.tips[0]; ctx.fillStyle = '#eceef0'; ctx.beginPath(); ctx.roundRect(q[0] - 30, q[1] + 6, 60, 92, 14); ctx.fill(); ctx.strokeStyle = 'rgba(60,70,80,0.6)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#ff3a2a'; ellipse(ctx, q[0], q[1] + 50, 7, 7); ctx.fill(); glow(ctx, q[0], q[1] + 50, 70, '#ff3a2a', 0.45); }
        ctx.restore(); }
    cvCallUI(ctx, X0, Y0, PW, PH, t, { name: 'Mom', sec0: 136, t0: 45.0, k: 0.22, clock: '21:04' });
    // the warm reflection of the room in the glass
    ctx.fillStyle = lg(ctx, X0, Y0, X0 + PW, Y0 + PH, [[0, 'rgba(255,210,160,0.08)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(255,200,150,0.06)']]); ctx.fillRect(X0, Y0, PW, PH);
    ctx.restore();
    // ---- Lily's hand on the glass, from behind (rim-lit by the screen), the pyjama cuff, her forearm from below
    const LtL = { x: 0.1, key: '#a88470', amb: '#1a1010', rim: '#e0f0ff', rimK: 1.6, k: 0.62 }, lp = [556, 1560], ls = 2.15;
    cvGownSleeve(ctx, 980, 2160, lp[0] + 22, lp[1] + 20, 300, 190, { col: CV.lily.pj, lit: 0.6, seed: 5 });
    ctx.save(); ctx.shadowColor = 'rgba(10,6,8,0.65)'; ctx.shadowBlur = 26; cvHand2(ctx, lp[0], lp[1], ls, -0.04, 1, CV.lily.skin, LtL, { pose: 'press', roll: 0, child: true, size: 0.78 }); ctx.restore();
    cvHand2(ctx, lp[0], lp[1], ls, -0.04, 1, CV.lily.skin, LtL, { pose: 'press', roll: 0, child: true, size: 0.78 });
    glow(ctx, lp[0], lp[1] - 80, 400, '#d8ecff', 0.12);
}, { post: { grade: 'rgba(40,30,40,0.1)', vig: 1.0 }, name: "S34 the call: her mother's palm" });

// ================================================================ 35 · palm to palm (46.364 – 47.273)
// The two sides become one image: Lily's small palm laid over her mother's, fingertips short of her mother's, both
// pressed flat; their faces faint on either side; a warm light gathers where the hands meet, and opens into day.
shot(46.364, 47.273, (ctx, lt, t) => {
    const u = lt / 0.909, Lt = { x: 0.2, key: '#ffe8d0', amb: '#3a2a2a', rim: '#ffd8b0', rimK: 1, k: 1 };
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#2a1e2a'], [0.5, '#4a3030'], [1, '#1e1420']]); ctx.fillRect(0, 0, W, H);
    const z = 1 + 0.05 * u; ctx.save(); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000);
    // the faces, faint: Lily on the left, her mother on the right, each looking toward the hands
    cvBlurLayer(ctx, 's35l', 6, c => hvFace(c, 270, 520, 0.95, CV.lily, Object.assign({}, CVX.kid, { smile: 0.4, cheek: 0.4, lookX: 0.5, lookY: 0.6, yaw: 0.25, pitch: 0.1, tear: 0.8, stream: 0.6, blink: 0 }), Lt, t, { arms: { L: false, R: false } }), 0.45);
    cvBlurLayer(ctx, 's35m', 6, c => { const e = Object.assign({}, CVX.smile, { smile: 0.35, cheek: 0.3, shut: 0.9, lookX: -0.5, lookY: 0.6, yaw: -0.25, pitch: 0.1, tear: 0.9, stream: 0.8, pallor: 0.2, blink: 0 }); hvFace(c, 820, 470, 0.95, CV_MAYA_G, e, Lt, t, { arms: { L: false, R: false } }); cvCannula(c, 820, 470, 0.95, CV_MAYA_G, e); }, 0.45);
    // the mother's palm, then the child's over it, aligned at the heel
    cvPalmGlass(ctx, 545, 1330, 2.2, 0.03, -1, CV_MAYA_G, Lt, { press: 1, curl: 0, halo: false, size: 1.05 });
    ctx.save(); ctx.globalAlpha = 0.85; cvPalmGlass(ctx, 538, 1350, 2.2, -0.02, -1, CV.lily, Lt, { press: 1, curl: 0, halo: false, size: 0.7 }); ctx.restore();
    // the light where they meet
    const pulse = 0.5 + 0.5 * Math.sin(t * 5.5);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 540, 1060, 10, 520, [[0, col('#fff0d8', 0.35 + 0.1 * pulse + 0.4 * smooth(span(u, 0.55, 1)))], [1, col('#ffb070', 0)]]); ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.restore();
    flash(ctx, 0.85 * smooth(span(t, 47.05, 47.273)), [255, 244, 228]);
}, { post: { grade: 'rgba(60,30,20,0.08)', vig: 1.05 }, name: 'S35 palm to palm' });
