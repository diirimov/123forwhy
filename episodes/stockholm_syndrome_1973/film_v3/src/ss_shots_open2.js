// ============================================================================
// STOCKHOLM SYNDROME — 1973 · the opening, part 2: the morning at the counter and the robbery (9.091 – 15.0)
// ============================================================================
'use strict';
// ---------------------------------------------------------------- the back office, seen across Karin's window
// Local coordinates: the camera stands on the customers' side looking through the window toward the back wall
// (X right, Y up, Z away). The back wall at Z = 3.4: olive filing cabinets, a teak band, the clock, the SPARA
// poster; a desk at Z 2.3 with a typewriter and a rotary phone, Sven at it; frosted glass partitions left and right.
function ssBackOffice(ctx, t, C, o = {}) {
    const P = (X, Y, Z) => cvP(C, X, Y, Z), Q = pts => cvQuad(ctx, C, pts), ZB = 3.4, Hh = 3.2;
    // the back wall: plaster above, the filing wall below
    Q([[-3, 0, ZB], [3, 0, ZB], [3, Hh, ZB], [-3, Hh, ZB]]); ctx.fillStyle = '#c8b494'; ctx.fill();
    Q([[-3, 0, ZB], [3, 0, ZB], [3, 1.9, ZB], [-3, 1.9, ZB]]); ctx.fillStyle = '#6a6a40'; ctx.fill();
    ctx.strokeStyle = 'rgba(30,30,10,0.55)'; ctx.lineWidth = 2; for (let x = -3; x <= 3; x += 0.48) { const a = P(x, 0, ZB), b = P(x, 1.9, ZB); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (let y = 0.38; y < 1.9; y += 0.38) { const a = P(-3, y, ZB), b = P(3, y, ZB); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    ctx.fillStyle = '#d8c890'; for (let x = -3; x < 3; x += 0.48) for (let y = 0.19; y < 1.9; y += 0.38) { const p = P(x + 0.24, y + 0.06, ZB); ctx.fillRect(p[0] - 8, p[1] - 3, 16, 6); }
    Q([[-3, 1.9, ZB], [3, 1.9, ZB], [3, 2.2, ZB], [-3, 2.2, ZB]]); ctx.fillStyle = '#6a3e1e'; ctx.fill();
    { const p = P(0.9, 2.65, ZB), r = C.f * 0.18 / ZB; ssClock(ctx, p[0], p[1], r, 10.25 + (t - 5.4) / 3600, { x: -0.5 }, { sec: (t + 12) % 60 }); }
    { const a = P(-1.9, 2.9, ZB), b = P(-1.0, 2.3, ZB); ctx.fillStyle = '#d8a038'; ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.fillStyle = '#b8301e'; ctx.fillRect(a[0] + (b[0] - a[0]) * 0.55, a[1] + 10, (b[0] - a[0]) * 0.35, (b[1] - a[1]) * 0.6);
      ctx.fillStyle = '#2a1a0e'; ctx.font = `800 ${(b[1] - a[1]) * 0.28}px Inter`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('SPARA', a[0] + 10, (a[1] + b[1]) / 2); }
    // the ceiling light: a long fluorescent fitting, the glow on the wall above the cabinets
    ctx.save(); ctx.globalCompositeOperation = 'screen'; { const p = P(0, 2.4, ZB); ctx.fillStyle = rg(ctx, p[0], p[1], 0, 700, [[0, 'rgba(255,240,210,0.35)'], [1, 'rgba(255,240,210,0)']]); ctx.fillRect(0, 0, W, H); } ctx.restore();
    // the floor (lino) and the desk
    Q([[-3, 0, 0.6], [3, 0, 0.6], [3, 0, ZB], [-3, 0, ZB]]); ctx.fillStyle = '#7a5a3a'; ctx.fill();
    const dz = 2.3, dy = 0.74;
    Q([[-1.9, dy, dz - 0.4], [0.2, dy, dz - 0.4], [0.2, dy, dz + 0.4], [-1.9, dy, dz + 0.4]]); ctx.fillStyle = '#8a5228'; ctx.fill();
    Q([[-1.9, 0, dz - 0.4], [0.2, 0, dz - 0.4], [0.2, dy, dz - 0.4], [-1.9, dy, dz - 0.4]]); ctx.fillStyle = '#5a3418'; ctx.fill();
    // Sven at the desk, typing: his hands on the keys in time with the hats
    if (o.sven !== false) { const A = ssAt(C, -0.85, 1.2, dz + 0.45); hvFace(ctx, A.x, A.y, A.s, SS.sven, { yaw: 0.15, lookY: 0.55, lookX: 0.2, pitch: 0.12, blink: hxBlink(t, 77, 3.4) }, { x: -0.4, key: '#fff0dc', amb: '#6a5040', rim: '#ffe2b0', rimK: 0.6, k: 1 }, t, { arms: { L: false, R: false } }); }
    { const p = P(-0.85, dy, dz - 0.15), s = C.f / (dz - 0.15) * 0.0016; ssTypewriter(ctx, p[0], p[1], s, { x: -0.4, key: '#fff0dc', amb: '#6a5040' }, t, {}); }
    { const p = P(0.0, dy, dz - 0.1), s = C.f / (dz - 0.1) * 0.0011; ssRotary(ctx, p[0], p[1], s, { x: -0.4, key: '#fff0dc', amb: '#6a5040' }, { col: '#c8902c' }); }
    // frosted glass partitions at the sides, with the hall's light behind them
    for (const sd of [-1, 1]) { Q([[sd * 1.6, 0.9, 1.0], [sd * 3, 0.9, 1.0], [sd * 3, 2.3, 1.0], [sd * 1.6, 2.3, 1.0]]); ctx.fillStyle = 'rgba(236,228,210,0.55)'; ctx.fill(); }
}
// teak grain, straight and fine (planks running away from her), built once
let _ssTeak = null;
function ssTeakGrain() {
    if (_ssTeak) return _ssTeak; const c = document.createElement('canvas'); c.width = W + 400; c.height = H + 400; const g = c.getContext('2d'), r = rngFrom(4401);
    g.fillStyle = '#7a4622'; g.fillRect(0, 0, c.width, c.height);
    for (let p = 0; p < 7; p++) { const x0 = p * 230 - 20; g.fillStyle = `rgba(${r() < 0.5 ? '40,20,8' : '255,210,150'},${0.04 + r() * 0.06})`; g.fillRect(x0, 0, 230, c.height); g.fillStyle = 'rgba(30,14,4,0.5)'; g.fillRect(x0, 0, 3, c.height); }
    for (let k = 0; k < 420; k++) { const x = r() * c.width, a = 0.05 + r() * 0.14, w = 0.6 + r() * 2.4, ph = r() * 10, amp = 2 + r() * 8, dark = r() < 0.7;
        g.strokeStyle = dark ? `rgba(40,18,6,${a})` : `rgba(255,214,160,${a * 0.7})`; g.lineWidth = w; g.beginPath();
        for (let y = -20; y <= c.height + 20; y += 40) { const xx = x + Math.sin(y * 0.004 + ph) * amp + Math.sin(y * 0.013 + ph * 2) * amp * 0.3; y < 0 ? g.moveTo(xx, y) : g.lineTo(xx, y); } g.stroke(); }
    // a few long cathedral figures
    for (let k = 0; k < 9; k++) { const x = r() * c.width, y = r() * c.height; for (let j = 0; j < 6; j++) { g.strokeStyle = `rgba(40,18,6,${0.08 + j * 0.015})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, 10 + j * 9, 140 + j * 70, 0, 0, TAU); g.stroke(); } }
    g.fillStyle = 'rgba(255,230,190,0.06)'; for (let k = 0; k < 4; k++) g.fillRect(0, r() * c.height, c.width, 200);
    _ssTeak = c; return c;
}
// her desk from above (S06a, S09a): teak, a rubber stamp and its pad, a receipt pad, a pen, her coffee cup at the
// back right; x/y offset the whole desk (the camera's drift)
const SS_DESK_LT = { x: -0.5, key: '#fff0dc', amb: '#6a4838', rim: '#ffe2b0', rimK: 0.8, k: 1 };
function ssDeskTop(ctx, t, dx, dy, o = {}) {
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#6a3c1c'], [0.5, '#8a5228'], [1, '#5a3218']]); ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(dx, dy); ctx.rotate(-0.06);
    ctx.drawImage(ssTeakGrain(), -200, -200);
    // the receipt pad (KVITTO), a pen across it
    ctx.save(); ctx.translate(250, 520); ctx.rotate(-0.12); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-150, -96, 312, 214); ctx.fillStyle = '#f4ecd8'; ctx.fillRect(-160, -110, 310, 210);
    ctx.fillStyle = '#8a2a1a'; ctx.font = '800 30px Inter'; ctx.textAlign = 'left'; ctx.fillText('KVITTO', -140, -70); ctx.strokeStyle = 'rgba(60,40,30,0.35)'; ctx.lineWidth = 2; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-140, -30 + k * 26); ctx.lineTo(130, -30 + k * 26); ctx.stroke(); }
    ctx.fillStyle = 'rgba(30,30,80,0.6)'; ctx.font = 'italic 600 22px Inter'; ctx.fillText('2 500:-', -130, -8); ctx.restore();
    ctx.save(); ctx.translate(330, 600); ctx.rotate(0.5); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-150, 6, 300, 18); ctx.fillStyle = lg(ctx, 0, -10, 0, 10, [[0, '#3a3a40'], [0.4, '#8a8a90'], [1, '#2a2a30']]); ctx.beginPath(); ctx.roundRect(-150, -9, 290, 18, 9); ctx.fill(); ctx.fillStyle = '#c8a050'; ctx.fillRect(60, -10, 40, 20); ctx.restore();
    // the stamp and its ink pad
    ctx.save(); ctx.translate(820, 380); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-104, -54, 220, 124, 12); ctx.fill(); ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.roundRect(-110, -64, 220, 124, 12); ctx.fill(); ctx.fillStyle = '#4a1a2a'; ctx.fillRect(-94, -50, 188, 96);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(190, 20, 52, 0, TAU); ctx.fill(); ctx.fillStyle = lg(ctx, 140, 0, 230, 0, [[0, '#5a3418'], [0.5, '#a86a34'], [1, '#4a2a12']]); ctx.beginPath(); ctx.arc(180, 6, 50, 0, TAU); ctx.fill(); ctx.fillStyle = '#c87a3a'; ctx.beginPath(); ctx.arc(170, -6, 22, 0, TAU); ctx.fill(); ctx.restore();
    // her coffee (the cup that will fall): cream porcelain, a brown rim line, steam
    if (o.cup !== false) { ssCup(ctx, 860, 760, 1.25, 0, SS_DESK_LT, {}); ctx.save(); ctx.strokeStyle = 'rgba(255,250,240,0.18)'; ctx.lineWidth = 6; ctx.filter = 'blur(3px)'; for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20, x = 860 + k * 24 - 12 + Math.sin(u * 6 + t * 3 + k * 2) * 14 * u, y = 680 - u * 220; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); } ctx.restore(); }
    ctx.restore();
}
// a cream blouse cuff and forearm entering the frame toward the wrist (x, y) from (bx, by)
function ssCuffArm(ctx, bx, by, x, y, w, Lt) {
    const a = Math.atan2(y - by, x - bx), L = Math.hypot(x - bx, y - by), nx = -Math.sin(a), ny = Math.cos(a);
    ctx.fillStyle = lg(ctx, bx + nx * w, by + ny * w, bx - nx * w, by - ny * w, [[0, '#a8987a'], [0.35, '#f4ead2'], [0.7, '#e8dcc0'], [1, '#9a8a6c']]);
    ctx.beginPath(); ctx.moveTo(bx + nx * w * 1.15, by + ny * w * 1.15); ctx.lineTo(x + nx * w * 0.78 - Math.cos(a) * 30, y + ny * w * 0.78 - Math.sin(a) * 30); ctx.lineTo(x - nx * w * 0.78 - Math.cos(a) * 30, y - ny * w * 0.78 - Math.sin(a) * 30); ctx.lineTo(bx - nx * w * 1.15, by - ny * w * 1.15); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,50,0.35)'; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { const u = 0.3 + k * 0.2; ctx.beginPath(); ctx.moveTo(lerp(bx, x, u) + nx * w * 0.6, lerp(by, y, u) + ny * w * 0.6); ctx.quadraticCurveTo(lerp(bx, x, u + 0.05), lerp(by, y, u + 0.05), lerp(bx, x, u + 0.1) - nx * w * 0.5, lerp(by, y, u + 0.1) - ny * w * 0.5); ctx.stroke(); }
    // the cuff: a band with a button
    const cx = x - Math.cos(a) * 60, cy = y - Math.sin(a) * 60; ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.fillStyle = '#f8f0dc'; ctx.beginPath(); ctx.roundRect(-34, -w * 0.82, 68, w * 1.64, 10); ctx.fill(); ctx.strokeStyle = 'rgba(90,70,50,0.45)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#d8c8a0'; ctx.beginPath(); ctx.arc(0, w * 0.5, 7, 0, TAU); ctx.fill(); ctx.restore();
}
// ---------------------------------------------------------------- S06a · her hands, counting (9.091 – 9.545)
// From above her desk: a bundle of hundred-kronor notes in her left hand, her right thumb peels them off one per
// 8th and lays them on the pile; the cup of coffee steams at the back.
shot(9.0909, 9.5455, (ctx, lt, t) => {
    const hh = ssHand(t, 2, 57), dx = hh.x - lt * 30, dy = hh.y + lt * 16; ssDeskTop(ctx, t, dx, dy);
    ctx.save(); ctx.translate(dx, dy);
    const per = BM.beat / 2, k = (t - 9.0909) / per, n = Math.floor(k), u = k - n, f = smooth(clamp(u / 0.6)), lift = Math.sin(clamp(u / 0.6) * Math.PI);
    const stack = [470, 1100], pile = [760, 1000], Lt = SS_DESK_LT;
    // the pile on the right
    for (let i = 0; i < n + 4; i++) ssNote(ctx, pile[0] + (i % 3 - 1) * 6, pile[1] - i * 3, 2.3, 0.3 + (i % 2) * 0.05, Lt, { col: '#aebd9a' });
    // the left hand's bundle (notes fanned a little), then the hand round it
    for (let i = 0; i < 9; i++) ssNote(ctx, stack[0] - i * 3, stack[1] - i * 3.5, 2.3, -0.32 + i * 0.012, Lt, { col: i % 2 ? '#b8c4a0' : '#aebd9a', bend: 0.25 });
    ssCuffArm(ctx, 120, 1980, 300, 1330, 95, Lt);
    cvHand2(ctx, 300, 1330, 1.3, 0.55, -1, SS.karin.skin, Lt, { pose: 'hold', roll: 0.6 });
    // the note in flight, then the right hand (its pinch rides with the note)
    const nx = lerp(stack[0] + 60, pile[0], f), ny = lerp(stack[1] - 40, pile[1] - (n + 4) * 3, f) - lift * 90;
    ssNote(ctx, nx, ny, 2.3, lerp(-0.3, 0.3, f), Lt, { col: '#b8c4a0', bend: 0.7 * lift, sy: 1 - 0.35 * lift });
    const wx = nx + 170, wy = ny + 300; ssCuffArm(ctx, 1000, 1990, wx, wy, 95, Lt);
    cvHand2(ctx, wx, wy, 1.3, -0.55, 1, SS.karin.skin, Lt, { pose: 'pinch', roll: 1.2 });
    ctx.restore();
    ssLightPass(ctx, '#d0b8a0', [{ x: 300, y: 500, r: 1100, c: '#fff4e0', a: 0.55 }, { x: 900, y: 1500, r: 700, c: '#ffe0b8', a: 0.3 }]);
}, { post: { grade: 'rgba(160,110,60,0.12)', vig: 0.9 }, name: 'S06a her hands: counting the notes on the 8ths' });
// Karin at her window: the bust with both arms on the desk; o.count drives the counting (a note per hat), o.look and
// o.smile her face. Returns the screen positions of her hands.
function ssKarinCounter(ctx, t, C, o = {}) {
    const A = ssAt(C, 0.02, 1.25, 0.85), s = A.s, Lt = o.Lt || { x: -0.6, key: '#fff0dc', amb: '#6a4838', rim: '#ffe2b0', rimK: 0.9, k: 1 };
    const deskY = cvP(C, 0, 1.06, 0.6)[1], hL = [A.x - 150 * s, deskY - 40 * s], hR = [A.x + 200 * s, deskY - 30 * s];
    // the counting: one note per 8th, peeled off the stack in her left hand by the right thumb and laid on the pile
    const per = BM.beat / 2, k = (t - (o.c0 ?? 9.0909)) / per, n = Math.max(0, Math.floor(k)), u = k - n, flick = o.count ? smooth(clamp(u / 0.55)) : 0;
    const lift = o.count ? Math.sin(Math.min(1, u / 0.55) * Math.PI) : 0;
    const notesL = (c, q) => { const M = c.getTransform(); c.setTransform(CV2_BASE);
        for (let i = 0; i < 7; i++) ssNote(c, hL[0] + 70 * s + i * 4 * s, hL[1] - 6 * s - i * 2.5 * s, s * 1.5, -0.18 + i * 0.03, Lt, { col: i % 2 ? '#b8c4a0' : '#aebd9a', bend: 0.3 });
        c.setTransform(M); return cvHand2(c, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, -1, SS.karin.skin, Lt, { pose: 'hold', roll: 0.6, size: 1.0 }); };
    const notesR = (c, q) => { const M = c.getTransform(); c.setTransform(CV2_BASE);
        // the pile on the right: n notes laid (capped), squared up
        for (let i = 0; i < Math.min(8, n + 3); i++) ssNote(c, hR[0] + 40 * s + (i % 3) * 3 * s, hR[1] + 40 * s - i * 2.2 * s, s * 1.5, 0.12 - (i % 2) * 0.05, Lt, { col: '#aebd9a' });
        // the note in flight: from the stack to the pile
        if (o.count) { const x = lerp(hL[0] + 90 * s, hR[0] + 40 * s, flick), y = lerp(hL[1] - 30 * s, hR[1] + 20 * s, flick) - lift * 60 * s; ssNote(c, x, y, s * 1.5, lerp(-0.1, 0.12, flick), Lt, { col: '#b8c4a0', bend: 0.6 * lift, sy: 1 - 0.3 * lift }); }
        c.setTransform(M); return cvHand2(c, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, 1, SS.karin.skin, Lt, { pose: 'pinch', roll: 0.5, size: 1.0 }); };
    const rx = o.count ? lerp(hL[0] + 110 * s, hR[0], flick) : hR[0], ry = (o.count ? lerp(hL[1] - 10 * s, hR[1], flick) - lift * 50 * s : hR[1]);
    const arms = { L: { w: hL, elbow: [A.x - 330 * s, A.y + 560 * s], handFn: notesL }, R: { w: [rx, ry], elbow: [A.x + 340 * s, A.y + 560 * s], handFn: notesR } };
    hvFace(ctx, A.x, A.y, s, SS.karin, Object.assign({ blink: hxBlink(t, 61, 3.0), breath: 0.35 + 0.15 * Math.sin(t * 2.2) }, o.ex || {}), Lt, t, { arms });
    return { A, s, hL, hR };
}
// ---------------------------------------------------------------- S06b · Karin at her window (9.545 – 10.455)
// Through the glass of KASSA 1, from the customer's side: she lifts her eyes from the notes to the customer and
// smiles (on the beat at 9.545); on 10.0 a small nod; on 10.33 her eyes flick past the customer toward the doors.
shot(9.5455, 10.4545, (ctx, lt, t) => {
    const hh = ssHand(t, 2.5, 51), push = easeInOut(clamp(lt / 0.91), 2), C = { f: 1500, cx: 600 + hh.x, hy: 560 + hh.y, X: 0.05, Y: 1.34 };
    cvBlurLayer(ctx, 's06bg', 10, c => ssBackOffice(c, t, Object.assign({}, C, { cx: C.cx - 260 }), {}));
    const up = smooth(span(t, 9.55, 9.68)), sm = smooth(span(t, 9.62, 9.82)), nod = Math.exp(-Math.max(0, t - 10.0) / 0.14) * (t >= 10.0 ? 1 : 0) * Math.min(1, (t - 10.0) / 0.05 + 0.001), dr = smooth(span(t, 10.3, 10.4));
    const ex = Object.assign({}, CVX.busy, { yaw: -0.26, bodyYaw: -0.22, lookY: lerp(0.6, -0.02, up), lookX: lerp(0.0, -0.45, up) + 0.75 * dr, pitch: lerp(0.15, 0.0, up) + 0.07 * nod, blink: hxBlink(t, 61, 3.0) * (1 - dr) * (1 - span(t, 9.6, 9.62) + span(t, 10.0, 10.02)), breath: 0.4 + 0.15 * Math.sin(t * 2.2) });
    Object.assign(ex, { smile: lerp(0.2, 0.66, sm), cheek: lerp(0.15, 0.38, sm), squint: 0.06 * sm, browUp: 0.24 * sm + 0.15 * dr, shut: lerp(0.9, 0.72, sm), roll: 0.05 * sm });
    const s = 1.18 + 0.06 * push, fx = 600 + hh.x, fy = 700 + hh.y;
    const Lt = { x: -0.6, key: '#fff0dc', amb: '#6a4838', rim: '#ffe2b0', rimK: 0.9, k: 1 };
    hvFace(ctx, fx, fy, s, SS.karin, ex, Lt, t, {});
    // the window's lower frame and the money tray hide her hands; the glass and its reflections over everything
    const FB = 1430; ctx.fillStyle = lg(ctx, 0, FB, 0, FB + 56, [[0, '#f0c878'], [0.5, '#c8963a'], [1, '#5a3a12']]); ctx.fillRect(0, FB, W, 56);
    ctx.fillStyle = lg(ctx, 0, FB + 56, 0, H, [[0, '#9a5a2a'], [1, '#4a2a14']]); ctx.fillRect(0, FB + 56, W, H - FB - 56);
    ctx.strokeStyle = 'rgba(30,14,4,0.45)'; ctx.lineWidth = 3; for (let x = 20; x < W; x += 54) { ctx.beginPath(); ctx.moveTo(x, FB + 70); ctx.lineTo(x, H); ctx.stroke(); }
    // the brass money tray sunk under the glass, a pen on its chain
    ctx.fillStyle = lg(ctx, 420, 0, 820, 0, [[0, '#6a4416'], [0.5, '#e8c070'], [1, '#6a4416']]); ctx.beginPath(); ctx.ellipse(620, FB + 6, 200, 30, 0, 0, Math.PI); ctx.fill(); ctx.fillStyle = 'rgba(30,20,8,0.6)'; ctx.beginPath(); ctx.ellipse(620, FB + 2, 176, 18, 0, 0, Math.PI); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const [x0, w0, a] of [[-160, 180, 0.15], [300, 70, 0.09], [860, 240, 0.11]]) { const x = x0 + lt * 60; ctx.fillStyle = lg(ctx, x, 0, x + w0, 0, [[0, 'rgba(255,246,226,0)'], [0.5, `rgba(255,246,226,${a})`], [1, 'rgba(255,246,226,0)']]); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w0, 0); ctx.lineTo(x + w0 - 360, 1430); ctx.lineTo(x - 360, 1430); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = lg(ctx, W - 64, 0, W, 0, [[0, '#8a6024'], [0.5, '#f0c878'], [1, '#5a3a12']]); ctx.fillRect(W - 64, 0, 64, 1430);
    ctx.fillStyle = '#1e140e'; ctx.fillRect(560, 60, 420, 96); ctx.strokeStyle = '#c89a4a'; ctx.lineWidth = 4; ctx.strokeRect(566, 66, 408, 84); ctx.fillStyle = '#f2e6c8'; ctx.font = '800 58px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('KASSA 1', 770, 110);
    // the customer's shoulder and the back of her head, soft, at the left edge
    cvBlurLayer(ctx, 's06fg', 14, c => { c.fillStyle = '#3a2416'; c.beginPath(); c.ellipse(-60, 640, 150, 210, 0.1, 0, TAU); c.fill(); c.fillStyle = 'rgba(200,150,100,0.5)'; c.beginPath(); c.ellipse(40, 700, 26, 70, 0.1, 0, TAU); c.fill();
        c.fillStyle = '#b8802a'; c.beginPath(); c.moveTo(-100, 940); c.quadraticCurveTo(10, 860, 150, 930); c.lineTo(200, H); c.lineTo(-100, H); c.closePath(); c.fill(); });
    ssLightPass(ctx, '#d8c0a8', [{ x: 260, y: 600, r: 900, c: '#fff4e0', a: 0.45 }]);
}, { post: { grade: 'rgba(160,110,60,0.12)', vig: 0.85 }, name: 'S06b Karin at KASSA 1: the smile' });
// ---------------------------------------------------------------- the robbery: the gunman (the disguise: the aviators)
const SS_LT_BACK = { x: 0.15, key: '#5a4a44', amb: '#140c0a', rim: '#fff0cc', rimK: 3.0, k: 0.35 };   // against the doorway
// the street light pouring in through the open doors: a bright trapezoid on the floor toward the lens, his shadow in it
function ssDoorSpill(ctx, t, C, open, o = {}) {
    const V = SS_HALL, D = V.door, zN = (C.Z0 || 0) + 0.35, P = (X, Y, Z) => ssHP(C, X, Y, Z), k = clamp(open);
    if (k < 0.02) return; const zf = Math.max(zN, V.Z1 - 7);
    const q = [P(D.x - D.w / 2, 0, V.Z1), P(D.x + D.w / 2, 0, V.Z1), P(D.x + D.w * 0.9, 0, zf), P(D.x - D.w * 0.9, 0, zf)];
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(10px)';
    ctx.fillStyle = lg(ctx, 0, q[0][1], 0, q[2][1], [[0, `rgba(255,236,200,${0.6 * k})`], [1, 'rgba(255,236,200,0)']]); ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); ctx.restore();
    if (o.shadowX !== undefined) { const a = P(o.shadowX - 0.25, 0, o.shadowZ), b = P(o.shadowX + 0.25, 0, o.shadowZ), c = P(o.shadowX + 0.5, 0, zf + 0.5), d = P(o.shadowX - 0.5, 0, zf + 0.5);
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.filter = 'blur(8px)'; ctx.fillStyle = lg(ctx, 0, a[1], 0, c[1], [[0, `rgba(60,36,24,${0.85 * k})`], [1, 'rgba(60,36,24,0)']]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill(); ctx.restore(); }
}
// the door swing: thrown open on the stop at 10.454 (fast, overshoot, a small bounce back)
function ssDoorOpen(t) { const u = t - 10.4545; if (u < 0) return 0; return Math.min(1, u / 0.12) * (1 + 0.08 * Math.exp(-u / 0.25) * Math.sin(u * 30)); }
// ---------------------------------------------------------------- S07 · the doors (10.455 – 10.909)
// On the stop the doors fly open; the Syndrum fill rolls; he stands in the doorway against the white street, the
// aviators catching the light, the gun under his arm; one step in on the fill, his shadow thrown down the hall at us.
shot(10.4545, 10.9091, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 61), push = easeInOut(clamp(lt / 0.4545), 2), open = ssDoorOpen(t), sh = Math.exp(-Math.max(0, t - 10.4545) / 0.1) * 6;
    const C = { f: 900, cx: 540 + hh.x + Math.sin(t * 60) * sh, hy: 1180 + hh.y, X: -0.1, Y: 0.8, Z0: lerp(16.55, 16.8, push) };
    ssHall(ctx, t, C, { doorOpen: open });
    const step = smooth(span(t, 10.55, 10.85)), Z = lerp(19.15, 18.65, step);
    ssDoorSpill(ctx, t, C, open, { shadowX: -0.15, shadowZ: Z });
    const lean = 0.06 * step, ex = { yaw: 0.05, lookX: -0.05, browDown: 0.55, browIn: 0.3, press: 0.3, blink: 0 };
    ssGunmanFig(ctx, C, -0.15, Z, SS_LT_BACK, t, { P: SS.gunman, yaw: 0.05, aim: 0.0, ex, legs: { L: { th: lerp(0.0, 0.22, step), kn: lerp(0.04, 0.3, Math.sin(step * Math.PI)), ab: 0.06, fd: -0.3 }, R: { th: lerp(0.15, -0.12, step), kn: 0.12, ab: 0.04, fa: 0.06, fd: 0.3 } } });
    // the backlight wraps him: a bloom round the silhouette
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const dp = ssHP(C, -0.2, 1.3, SS_HALL.Z1); glow(ctx, dp[0], dp[1], 700, '#fff0d0', 0.35 * open); ctx.restore();
    ssMotes(ctx, t, 0, 300, W, 1300, 80, '#fff2d8', 0.5 * open, 93, { rise: 0.1 });
    vignette(ctx, 0.5);
}, { post: { grade: 'rgba(150,110,60,0.12)', vig: 1.0 }, name: 'S07 the doors fly open: the gunman in the doorway' });
// plaster falling from where the bullets hit the ceiling: chunks and dust, from (x, y) at t0
function ssPlaster(ctx, x, y, t, t0, s, seed, o = {}) {
    const d = t - t0; if (d < 0) return; const r = rngFrom(seed), g = 2600 * s;
    ctx.save(); ctx.filter = `blur(${Math.max(2, 18 * s)}px)`; for (let k = 0; k < 6; k++) { const a = r() * TAU, rr = (80 + r() * 160) * s * Math.min(1, d * 3 + 0.2), yy = y + d * d * 300 * s + k * 20 * s; ctx.fillStyle = `rgba(236,226,206,${0.5 * Math.exp(-d / 0.9)})`; ctx.beginPath(); ctx.arc(x + Math.cos(a) * rr * 0.8, yy + Math.sin(a) * rr * 0.4, rr * 0.7, 0, TAU); ctx.fill(); } ctx.restore();
    for (let k = 0; k < (o.n || 26); k++) { const vx = (r() - 0.5) * 900 * s, vy = -r() * 300 * s, sz = (3 + r() * 11) * s, dt = Math.max(0, d - r() * 0.12), px = x + vx * dt, py = y + vy * dt + 0.5 * g * dt * dt;
        if (py > H + 40) continue; ctx.fillStyle = r() < 0.5 ? '#e8dcc4' : '#b8a888'; ctx.save(); ctx.translate(px, py); ctx.rotate(dt * 9 + k); ctx.fillRect(-sz / 2, -sz / 2, sz, sz * 0.7); ctx.restore(); }
}
// ---------------------------------------------------------------- S08a · the shot into the ceiling (10.909 – 11.364)
// Low and close on him a step inside the doors, the stone wall beside the doorway dim behind him: on the gunshot
// (10.909) the burst into the ceiling, three rounds on the 16ths; the flash lights him; plaster rains into the frame.
shot(10.9091, 11.3636, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 67), kick = (t0) => Math.exp(-Math.max(0, t - t0) / 0.045) * (t >= t0 ? 1 : 0), rounds = [10.9091, 10.9659, 11.0227];
    const fl = Math.max(...rounds.map(kick)), sh = fl * 12;
    const C = { f: 1300, cx: 560 + hh.x + Math.sin(t * 73) * sh, hy: 1230 + hh.y + Math.cos(t * 61) * sh, X: 1.8, Y: 0.72, Z0: 15.9 + lt * 0.2 };   // low, looking up at him
    ssHall(ctx, t, C, { doorOpen: 1 });
    ssDoorSpill(ctx, t, C, 1, {});
    const ex = { yaw: 0.28, lookX: 0.35, lookY: -0.75, pitch: -0.3, browDown: 0.6, browIn: 0.35, press: 0.2, jaw: 0.1 + 0.18 * fl, blink: 0 };
    const Lt = { x: 0.55, key: '#ffe6b0', amb: '#1e140e', rim: '#fff0cc', rimK: 2.6, k: 0.45 + 0.9 * fl };
    const G = ssGunmanFig(ctx, C, 1.95, 18.1, Lt, t, { P: SS.gunman, yaw: 0.22, gunAt: [40, 460 - 30 * fl], gunRotAbs: -2.2 - 0.08 * fl, gunScale: 15, supAt: 24, supHand: { pose: 'hold', roll: 2.4 }, flash: fl * 1.2, seed: Math.floor(t * 60), ex, legs: { L: { th: 0.12, kn: 0.1, ab: 0.08, fd: -0.4 }, R: { th: -0.12, kn: 0.2, ab: 0.05, fa: 0.08, fd: 0.35 } } });
    const mz = G.mz;
    // the room is dim against the doorway; each round lights it from the muzzle for a frame or two
    const dp = ssHP(C, SS_HALL.door.x, 1.4, SS_HALL.Z1 - 0.5);
    ssLightPass(ctx, '#4a382c', [{ x: dp[0], y: dp[1], r: 1100, c: '#fff0d0', a: 0.75 }, { x: mz[0], y: mz[1], r: 1300, c: '#ffd890', a: 1.0 * fl, core: 0.2 }]);
    if (fl > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, mz[0], mz[1], 520, '#ffc860', 0.8 * fl); ctx.restore(); ssMuzzleFlash(ctx, mz[0], mz[1], G.grot, G.gs * 1.6, fl, Math.floor(t * 60)); }
    // the plaster: bursts out of the ceiling above the frame and rains down past him
    rounds.forEach((r0, i) => ssPlaster(ctx, mz[0] - 160 + i * 90, -60, t, r0 + 0.05, 1.6, 211 + i * 7, { n: 34 }));
    // the spent casings flicking out to his right
    rounds.forEach((r0, i) => { const d = t - r0; if (d < 0 || d > 0.6) return; const x = G.gx + 60 + 760 * d, y = G.gy - 200 - 560 * d + 3000 * d * d; ctx.save(); ctx.translate(x, y); ctx.rotate(d * 40 + i); ctx.fillStyle = '#e8b048'; ctx.fillRect(-10, -4, 20, 8); ctx.restore(); });
    ssMotes(ctx, t, 0, 0, W, 1600, 70, '#fff2d8', 0.45, 97, { rise: -0.4 });
}, { post: { grade: 'rgba(160,110,60,0.12)', vig: 1.0 }, name: 'S08a the burst into the ceiling' });
// papers flying off the counter: sheets lifting and tumbling down through the air from (x0, y0) after t0
function ssFlyingPapers(ctx, t, t0, pts, Lt) {
    pts.forEach(([x0, y0, vx, vy, w, sd], i) => { const d = t - t0; if (d < 0) return; const fall = Math.min(d, 2.5), x = x0 + vx * fall + Math.sin(d * 4 + sd) * 40 * Math.min(1, d * 2), y = y0 + vy * fall + 160 * fall * fall;
        ssPaper(ctx, x, y, w, w * 1.3, sd + d * (1.5 + (i % 3)), Math.cos(d * (5 + i % 4) + sd), Lt, { seed: i + 3 }); });
}
// ---------------------------------------------------------------- S08b · everyone down (11.364 – 12.727)
// The hall from the middle of the queue toward the doors: on the clap (11.364) the customers drop, hands over their
// heads; the tellers sink behind the counter; papers slide off the counter and flutter down through the sun; plaster
// dust still drifting in the far shafts; he stands in the bright doorway, the gun up.
shot(11.3636, 12.7273, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 71), push = easeInOut(clamp(lt / 1.36), 2);
    const C = { f: 760, cx: 430 + hh.x, hy: 1020 + hh.y, X: lerp(0.1, -0.05, push), Y: 0.95, Z0: lerp(7.55, 7.8, push) };
    const dk = z => smooth(clamp((t - 11.364 - (z - 9) * 0.03) / 0.22));
    ssHallScene(ctx, t, C, { doorOpen: 1, duck: dk, tellerDuck: z => 0.62 * smooth(clamp((t - 11.4) / 0.25)), tellerEx: z => ({ wide: 0.6, browUp: 0.7, fearBrow: 0.5, lookX: -0.6, jaw: 0.12 }) });
    ssDoorSpill(ctx, t, C, 1, { shadowX: -0.35, shadowZ: 17.6 });
    ssGunmanFig(ctx, C, -0.35, 17.6, SS_LT_BACK, t, { P: SS.gunman, yaw: 0.25, aim: 0.55, gunRot: -0.35, ex: { yaw: 0.3, lookX: 0.5, browDown: 0.5 } });
    { const p = ssHP(C, 0.8, SS_HALL.H, 17.0); ssPlaster(ctx, p[0], p[1], t, 10.95, 0.35, 233, { n: 10 }); }
    ssFlyingPapers(ctx, t, 11.42, [[720, 860, -160, -120, 70, 0.3], [760, 900, -90, -60, 60, 1.7], [700, 880, -220, -40, 80, 2.9], [800, 840, -60, -150, 55, 4.1], [650, 930, -260, 20, 90, 5.3]], SS_LT_DAY);
    ssHallFinish(ctx, t, C, {});
}, { post: { grade: 'rgba(160,100,60,0.14)', vig: 0.95 }, name: 'S08b everyone down' });
// ---------------------------------------------------------------- S09a · the cup (12.727 – 13.636)
// From her chair's side of the desk: the desk jolts as she drops behind the counter; her coffee cup slides over the
// edge (12.8) and the camera rides down with it, a few frames late, to the floor, where it shatters exactly on the
// clap (13.18); the shards skate, the coffee spreads; two banknotes see-saw down; her crouched feet jerk back.
const SS_CUP_T0 = 12.79, SS_CUP_HIT = 13.1818;
function ssShards(ctx, C, t, X0, Z0, seed) {
    const d = t - SS_CUP_HIT; if (d < 0) return; const r = rngFrom(seed);
    // the coffee: a splash crown for a few frames, then a puddle spreading
    const pd = cvP(C, X0, 0, Z0), q = C.f / Z0, pr = q * 0.16 * (1 - Math.exp(-d / 0.18));
    ctx.fillStyle = 'rgba(52,26,10,0.85)'; ctx.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * TAU, rr = pr * (1 + 0.25 * Math.sin(a * 5 + seed) + 0.1 * Math.sin(a * 11)); const x = pd[0] + Math.cos(a) * rr * 1.4, y = pd[1] + Math.sin(a) * rr * 0.32; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,180,0.25)'; ctx.beginPath(); ctx.ellipse(pd[0] - pr * 0.4, pd[1] - pr * 0.08, pr * 0.5, pr * 0.07, 0, 0, TAU); ctx.fill();
    for (let k = 0; k < 16; k++) { const vx = (r() - 0.5) * 2.2, vy = 0.6 + r() * 1.6, vz = (r() - 0.5) * 0.6, dd = Math.min(d, 0.5), X = X0 + vx * dd, Y = Math.max(0, vy * dd - 4.9 * dd * dd), Z = Z0 + vz * dd; if (d > 0.5) continue;
        const p = cvP(C, X, Y, Z); ctx.fillStyle = 'rgba(70,36,14,0.85)'; ctx.beginPath(); ctx.arc(p[0], p[1], q * (0.006 + r() * 0.006), 0, TAU); ctx.fill(); }
    // the shards of porcelain: skating out over the floor, spinning, slowing
    for (let k = 0; k < 11; k++) { const a = r() * TAU, v = 0.5 + r() * 1.4, dd = (1 - Math.exp(-d * 2.6)) / 2.6, X = X0 + Math.cos(a) * v * dd, Z = Z0 + Math.sin(a) * v * dd * 0.6, hop = Math.max(0, (0.25 + r() * 0.3) * d - 4.9 * d * d) * (k < 5 ? 1 : 0);
        const p = cvP(C, X, hop, Z), qq = C.f / Z, sz = qq * (0.012 + r() * 0.03), rot = a + d * (6 + r() * 8) * Math.exp(-d * 2);
        ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(rot); ctx.fillStyle = k === 0 ? '#f2ead8' : (r() < 0.5 ? '#f6eedc' : '#d8ccb4'); ctx.beginPath(); ctx.moveTo(-sz, -sz * 0.3); ctx.lineTo(sz * 0.6, -sz * 0.6); ctx.lineTo(sz, sz * 0.4); ctx.lineTo(-sz * 0.3, sz * 0.5); ctx.closePath(); ctx.fill();
        if (r() < 0.4) { ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = Math.max(1, sz * 0.12); ctx.beginPath(); ctx.moveTo(-sz, -sz * 0.3); ctx.lineTo(sz * 0.6, -sz * 0.6); ctx.stroke(); } ctx.restore(); }
    // the handle, whole, spinning away on its own
    { const dd = (1 - Math.exp(-d * 2)) / 2, p = cvP(C, X0 - 0.5 * dd, 0, Z0 + 0.15 * dd), qq = C.f / Z0; ctx.save(); ctx.translate(p[0], p[1] - qq * 0.012); ctx.rotate(d * 9 * Math.exp(-d)); ctx.strokeStyle = '#f2ead8'; ctx.lineWidth = qq * 0.008; ctx.beginPath(); ctx.ellipse(0, 0, qq * 0.014, qq * 0.016, 0, -1.7, 1.7); ctx.stroke(); ctx.restore(); }
}
// the cup's path (metres, camera space): sliding to the desk's near edge as the desk jolts, tipping over it, then free fall
const SS_CUP = { X: 0.04, Zd: 0.74, Ze: 0.61, top: 0.79, tip: 12.8 };
function ssCupPath(t) {
    const P = SS_CUP; if (t < P.tip) { const u = clamp((t - 12.7273) / (P.tip - 12.7273)); return { X: P.X, Y: P.top, Z: lerp(P.Zd, P.Ze, 1 - (1 - u) * (1 - u)), tilt: -0.35 * u * u }; }
    const d = Math.min(t, SS_CUP_HIT) - P.tip, g = 2 * P.top / ((SS_CUP_HIT - P.tip) ** 2);
    return { X: P.X - 0.06 * d, Y: Math.max(0, P.top - 0.5 * g * d * d), Z: P.Ze - 0.16 * d, tilt: -0.35 - 7.2 * d };
}
// Karin's desk from the chair side: the near edge, the drawer pedestal, the knee space and its back panel; behind and
// above it the counter ledge and the glass with the hall beyond (bright, soft)
function ssDeskSide(ctx, C, t, dj) {
    const Q = (pts, c) => { cvQuad(ctx, C, pts); ctx.fillStyle = c; ctx.fill(); }, top = SS_CUP.top + dj;
    // the hall beyond the glass, soft and bright; the counter ledge; the glass's frame
    cvBlurLayer(ctx, 's09hall', 7, c => { const a = cvP(C, 0, 1.1, 1.5); c.fillStyle = lg(c, 0, 0, 0, a[1], [[0, '#e8dcc4'], [0.6, '#d8c4a0'], [1, '#b89a70']]); c.fillRect(0, 0, W, a[1] + 10);
        for (const [X, h] of [[-0.9, 1.1], [0.2, 0.8], [1.0, 1.2]]) { const p = cvP(C, X, h, 6), q = C.f / 6; c.fillStyle = 'rgba(70,50,36,0.5)'; c.beginPath(); c.ellipse(p[0], p[1], q * 0.3, q * 0.42, 0, 0, TAU); c.fill(); }
        const L = cvP(C, -0.6, 2.3, 5); c.fillStyle = 'rgba(255,244,220,0.9)'; c.beginPath(); c.arc(L[0], L[1], 60, 0, TAU); c.fill(); });
    Q([[-1.4, 0.79, 1.5], [1.6, 0.79, 1.5], [1.6, 1.1, 1.5], [-1.4, 1.1, 1.5]], '#7a4824'); ssTexZ(ctx, C, 1.5, -1.4, 1.6, 0.79, 1.1, 'wood', 1.0, 'overlay', 0.5);
    Q([[-1.4, 1.1, 1.45], [1.6, 1.1, 1.45], [1.6, 1.14, 1.45], [-1.4, 1.14, 1.45]], '#c8944e');
    for (const X of [-0.55, 0.95]) { const a = cvP(C, X - 0.025, 2.4, 1.45), b = cvP(C, X + 0.025, 1.14, 1.45); ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, '#8a6a2a'], [0.5, '#e8c878'], [1, '#7a5a20']]); ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
    { const a = cvP(C, -0.5, 2.4, 1.45), b = cvP(C, 0.9, 1.14, 1.45); ctx.fillStyle = 'rgba(220,236,240,0.12)'; ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(a[0] + 80, b[1] - 20); ctx.lineTo(a[0] + 300, a[1] + 40); ctx.stroke(); }
    // the knee space: its back panel, dark; the floor (terrazzo, polished) running under it
    Q([[-1.4, 0, 0.2], [1.6, 0, 0.2], [1.6, 0, 2.6], [-1.4, 0, 2.6]], '#8a7a66'); ssTexY(ctx, C, 0, -1.4, 1.6, 0.2, 2.6, 'terrazzo', 0.7, 'overlay', 0.7);
    { const a = cvP(C, -1.4, 0, 1.3), b = cvP(C, 1.6, 0, 0.2); ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, 'rgba(255,236,210,0.0)'], [0.4, 'rgba(255,236,210,0.16)'], [1, 'rgba(255,236,210,0.04)']]); ctx.fillRect(0, a[1], W, b[1] - a[1]); }
    Q([[-0.14, 0.1, 1.3], [1.6, 0.1, 1.3], [1.6, top, 1.3], [-0.14, top, 1.3]], '#3a2212'); ssTexZ(ctx, C, 1.3, -0.14, 1.6, 0.1, top, 'wood', 0.45, 'overlay', 0.22);
    Q([[-0.14, 0, 1.3], [1.6, 0, 1.3], [1.6, 0.1, 1.3], [-0.14, 0.1, 1.3]], '#1e120a');
    // the waste basket (wicker) in the knee space
    { const a = cvP(C, -0.06, 0.34, 1.2), b = cvP(C, 0.18, 0, 1.2), q = C.f / 1.2; ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, '#4a3218'], [0.6, '#7a5a30'], [1, '#5a3c1c']]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], a[1]); ctx.lineTo(b[0] - q * 0.03, b[1]); ctx.lineTo(a[0] + q * 0.03, b[1]); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(60,36,14,0.5)'; ctx.lineWidth = 2; for (let k = 1; k < 7; k++) { const y = lerp(a[1], b[1], k / 7); ctx.beginPath(); ctx.moveTo(a[0], y); ctx.lineTo(b[0], y); ctx.stroke(); } ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.moveTo(a[0] + q * 0.04, a[1]); ctx.lineTo(a[0] + q * 0.1, a[1] - q * 0.05); ctx.lineTo(a[0] + q * 0.17, a[1]); ctx.fill(); }
    // the desk: underside, the top's near edge band, the drawer pedestal on the left (its front at the near edge)
    Q([[-1.4, top - 0.035, 0.6], [1.6, top - 0.035, 0.6], [1.6, top - 0.035, 1.3], [-1.4, top - 0.035, 1.3]], '#24140a');
    if (C.Y > top) { Q([[-1.4, top, 0.6], [1.6, top, 0.6], [1.6, top, 1.45], [-1.4, top, 1.45]], '#8a5228'); ssTexY(ctx, C, top, -1.4, 1.6, 0.6, 1.45, 'wood', 0.9, 'overlay', 0.6);
        // on the top: the receipt pad, a pen, the rubber stamp; the saucer left at the edge
        { cvQuad(ctx, C, [[-0.42, top + 0.002, 0.8], [-0.2, top + 0.002, 0.78], [-0.19, top + 0.002, 0.98], [-0.42, top + 0.002, 1.0]]); ctx.fillStyle = '#f2ecdc'; ctx.fill(); const p = cvP(C, -0.31, top, 0.88); ctx.fillStyle = 'rgba(160,40,30,0.7)'; ctx.font = `800 ${C.f / 0.88 * 0.02}px Inter`; ctx.textAlign = 'center'; ctx.fillText('KVITTO', p[0], p[1] - 6); }
        { const a = cvP(C, -0.15, top + 0.008, 0.72), b = cvP(C, 0.0, top + 0.008, 0.9); ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = C.f / 0.8 * 0.008; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        { const p = cvP(C, 0.34, top, 1.0), q = C.f / 1.0; ctx.fillStyle = '#1e1a16'; ctx.fillRect(p[0] - q * 0.035, p[1] - q * 0.03, q * 0.07, q * 0.03); ctx.fillStyle = '#7a4a22'; ctx.beginPath(); ctx.roundRect(p[0] - q * 0.015, p[1] - q * 0.11, q * 0.03, q * 0.08, q * 0.01); ctx.fill(); ctx.beginPath(); ctx.arc(p[0], p[1] - q * 0.115, q * 0.022, 0, TAU); ctx.fill(); }
        { const p = cvP(C, SS_CUP.X + 0.06, top, 0.7); ssCup(ctx, p[0], p[1], C.f / 0.7 * 0.0011, 0, SS_DESK_LT, { cup: false }); } }
    { const a = cvP(C, -1.4, top, 0.6), b = cvP(C, 1.6, top - 0.035, 0.6); ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#d8a060'], [1, '#7a4420']]); ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
    Q([[-0.14, 0, 0.62], [-0.14, 0, 1.3], [-0.14, top - 0.035, 1.3], [-0.14, top - 0.035, 0.62]], '#3a2010');
    Q([[-1.4, 0, 0.62], [-0.14, 0, 0.62], [-0.14, top - 0.035, 0.62], [-1.4, top - 0.035, 0.62]], '#6a3c1c'); ssTexZ(ctx, C, 0.62, -1.4, -0.14, 0, top, 'wood', 0.5, 'overlay', 0.4);
    for (let k = 0; k < 3; k++) { const y0 = 0.08 + k * 0.24, a = cvP(C, -0.66, y0 + 0.22, 0.615), b = cvP(C, -0.18, y0, 0.615); ctx.strokeStyle = 'rgba(30,16,6,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
        const h = cvP(C, -0.42, y0 + 0.13, 0.612), q = C.f / 0.61; ctx.fillStyle = lg(ctx, 0, h[1] - q * 0.012, 0, h[1] + q * 0.012, [[0, '#f0d890'], [1, '#8a6a2a']]); ctx.beginPath(); ctx.roundRect(h[0] - q * 0.06, h[1] - q * 0.01, q * 0.12, q * 0.02, q * 0.01); ctx.fill(); }
}
shot(12.7273, 13.6364, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 81), hit = t >= SS_CUP_HIT ? Math.exp(-(t - SS_CUP_HIT) / 0.08) : 0, jolt = t >= 12.74 ? Math.exp(-(t - 12.74) / 0.07) : 0;
    const dj = jolt * 0.01 * Math.sin((t - 12.74) * 70), cp = ssCupPath(t);
    // the camera rides down with the cup, a few frames late, and lands at floor level for the impact on the clap
    const lagY = ssCupPath(t - 0.045).Y, camY = Math.max(0.16, lagY + 0.17) + hit * 0.012 * Math.sin(t * 90);
    const C = { f: 1400, cx: 540 + hh.x + Math.sin(t * 80) * hit * 10, hy: 700 + hh.y, X: 0.02, Y: camY };
    ctx.fillStyle = '#2a1a10'; ctx.fillRect(0, 0, W, H);
    ssDeskSide(ctx, C, t, dj);
    // the chair's chrome star base and a castor (right, soft), her shoes stepping back as the cup breaks
    // her feet behind the pedestal (soft): she has dropped to a crouch, the heels lifted; on the crash they jerk back
    cvBlurLayer(ctx, 's09feet', 5, c => { const back = smooth(span(t, SS_CUP_HIT, SS_CUP_HIT + 0.12)) * 0.08;
        for (const [X, Z, k] of [[0.36, 1.2, 0], [0.56, 1.24, 1]]) { const p = cvP(C, X + back, 0, Z + back * 0.5), q = C.f / Z;
            c.fillStyle = lg(c, p[0] - q * 0.05, 0, p[0] + q * 0.05, 0, [[0, '#a87a60'], [0.5, '#d8aa88'], [1, '#9a6c52']]); c.beginPath(); c.moveTo(p[0] - q * 0.04, p[1] - q * 0.1); c.quadraticCurveTo(p[0] - q * 0.07, p[1] - q * 0.3, p[0] - q * 0.05, p[1] - q * 0.42); c.lineTo(p[0] + q * 0.06, p[1] - q * 0.42); c.quadraticCurveTo(p[0] + q * 0.08, p[1] - q * 0.28, p[0] + q * 0.04, p[1] - q * 0.1); c.closePath(); c.fill();
            c.fillStyle = '#5a1418'; c.beginPath(); c.moveTo(p[0] - q * 0.05, p[1] - q * 0.12); c.quadraticCurveTo(p[0] + q * 0.02, p[1] - q * 0.08, p[0] + q * 0.16, p[1] - q * 0.01); c.lineTo(p[0] + q * 0.16, p[1]); c.lineTo(p[0] - q * 0.02, p[1]); c.lineTo(p[0] - q * 0.05, p[1] - q * 0.06); c.closePath(); c.fill();
            c.fillRect(p[0] - q * 0.05, p[1] - q * 0.06, q * 0.02, q * 0.06); } });
    // the cup: sliding, tipping, falling with the coffee leaving it in drops; then the shards on the clap
    const sc = (Z) => C.f / Z * 0.0011;
    if (t < SS_CUP_HIT) { const p = cvP(C, cp.X, cp.Y + (t < SS_CUP.tip ? dj : 0), cp.Z); ssCup(ctx, p[0], p[1], sc(cp.Z), cp.tilt, SS_DESK_LT, { saucer: false });
        if (t > SS_CUP.tip) { const d = t - SS_CUP.tip, r = rngFrom(77), q = C.f / cp.Z;
            for (let k = 0; k < 9; k++) { const lag = r() * 0.06 + 0.01, pp = ssCupPath(t - lag), sp = (r() - 0.3) * 0.08 * Math.min(1, d * 6), P = cvP(C, pp.X + sp + 0.035, pp.Y + 0.07 + r() * 0.02, pp.Z - 0.01);
                ctx.fillStyle = 'rgba(58,28,10,0.9)'; ctx.beginPath(); ctx.ellipse(P[0], P[1], q * (0.006 + r() * 0.008), q * (0.01 + r() * 0.012), 0, 0, TAU); ctx.fill(); } } }
    else ssShards(ctx, C, t, cp.X, cp.Z, 41);
    // two notes see-saw down off the desk after it
    for (let k = 0; k < 2; k++) { const d = t - 12.95 - k * 0.16; if (d < 0) continue; const Y = Math.max(0.005, 0.85 - d * 0.9), sw = Math.sin(d * 6 + k * 2), Z = 0.75 + k * 0.25, p = cvP(C, -0.18 + k * 0.42 + sw * 0.06, Y, Z);
        ssNote(ctx, p[0], p[1], C.f / Z * 0.0011, sw * 0.6, SS_DESK_LT, { col: '#aebd9a', sy: Y < 0.01 ? 0.25 : 0.4 + 0.5 * Math.abs(sw), bend: 0.4 }); }
    // her handbag, knocked over on the floor close to the lens (soft)
    cvBlurLayer(ctx, 's09bag', 12, c => { const p = cvP(C, -0.2, 0, 0.32), q = C.f / 0.32; c.fillStyle = '#5a2a16'; c.beginPath(); c.roundRect(p[0] - q * 0.12, p[1] - q * 0.13, q * 0.24, q * 0.13, q * 0.03); c.fill(); c.fillStyle = '#c8a050'; c.fillRect(p[0] - q * 0.015, p[1] - q * 0.12, q * 0.03, q * 0.014); });
    ssLightPass(ctx, '#4a3428', [{ x: 520, y: 200, r: 1100, c: '#ffe8c8', a: 0.8 }, { x: 560, y: 1150, r: 700, c: '#ffd8b0', a: 0.45 }]);
    flash(ctx, 0.25 * hit, '255,240,220');
}, { post: { grade: 'rgba(150,90,50,0.12)', vig: 1.0 }, name: 'S09a the cup falls and shatters on the clap' });
// ---------------------------------------------------------------- S09b · Karin, frozen (13.636 – 14.545)
// Crouched behind the counter: her face in close-up, warm light from above, the hall's sounds beyond the wood. Not a
// muscle moves except the breath she cannot let out; on the beat at 14.091 a tremor runs through her (the lip, the
// lids), her eyes slide toward the doors; a banknote slips out of her fingers past the lens.
shot(13.6364, 14.5455, (ctx, lt, t) => {
    const hh = ssHand(t, 1.5, 85), push = easeInOut(clamp(lt / 0.91), 2), trem = ssGasp(t, 14.091, 0.04, 0.4), s = lerp(2.05, 2.2, push), fx = 540 + hh.x, fy = 760 + hh.y;
    // the counter's inside behind her: teak panelling, the hall's light above, soft
    cvBlurLayer(ctx, 's09bbg', 14, c => { c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#d8b890'], [0.32, '#a87850'], [0.36, '#5a3418'], [1, '#3a2010']]); c.fillRect(0, 0, W, H);
        c.strokeStyle = 'rgba(30,14,4,0.5)'; c.lineWidth = 10; for (let x = 40; x < W; x += 120) { c.beginPath(); c.moveTo(x, 700); c.lineTo(x, H); c.stroke(); }
        c.fillStyle = 'rgba(255,240,210,0.6)'; c.beginPath(); c.arc(820, 160, 120, 0, TAU); c.fill(); });
    const j = 0.03 * noise1(t * 37, 9) * (0.4 + trem);
    const ex = { fearBrow: 0.75, browIn: 0.6, browUp: 0.55 + 0.2 * trem, wide: 0.75 + 0.1 * trem, jaw: 0.1 + 0.03 * Math.sin(t * 40) * trem, press: 0.05, asym: 0.15, sad: 0.2,
        lookX: -0.15 - 0.45 * smooth(span(t, 14.1, 14.3)) + j, lookY: 0.05 + j, yaw: -0.08, pitch: 0.04, shoulders: 0.6 + 0.15 * trem, breath: 0.1, blink: t > 14.11 && t < 14.2 ? Math.sin((t - 14.11) / 0.09 * Math.PI) * 0.7 : 0, tear: 0.2 };
    const Lt = { x: 0.3, key: '#ffd8a8', amb: '#2a1a14', rim: '#ffe8c0', rimK: 0.8, k: 0.95 };
    hvFace(ctx, fx + Math.sin(t * 50) * 2 * trem, fy, s, SS.karin, ex, Lt, t, {});
    // the note slipping out of her fingers, falling past the lens (big, soft)
    { const d = t - 14.12; if (d > 0) cvBlurLayer(ctx, 's09bnote', 6, c => ssNote(c, 820 - d * 120, 1300 + d * d * 2400 + d * 300, 3.4, 0.4 + d * 2, Lt, { col: '#aebd9a', bend: 0.5 })); }
    ssLightPass(ctx, '#3a2a24', [{ x: fx + 120, y: fy - 420, r: 1000, c: '#ffe4c0', a: 0.9 }]);
    ssCatch(ctx, cvEyes(fx, fy, s, SS.karin, ex), s, '#fff0d8', 0.55);
}, { post: { grade: 'rgba(150,90,50,0.12)', vig: 1.1 }, name: 'S09b Karin frozen' });
// ---------------------------------------------------------------- S10 · the alarm (14.545 – 15.0)
// On the drop the alarm bell on the wall above the counter rings: the hammer a blur, its conduit up the plaster, the
// office clock at 10:16 beside it; the red of the alarm lamp floods the frame in pulses.
shot(14.5455, 15.0, (ctx, lt, t) => {
    const hh = ssHand(t, 4, 91), sh = 6 * Math.exp(-lt / 0.2), pulse = 0.5 + 0.5 * Math.sin(lt * 2 * Math.PI * 4.4);
    ctx.save(); ctx.translate(hh.x + Math.sin(t * 90) * sh, hh.y + Math.cos(t * 77) * sh);
    const C = { f: 1000, cx: 540, hy: 900, X: 0, Y: 2.4 };
    // the wall: plaster above, the teak band, the olive filing below
    ctx.fillStyle = lg(ctx, 0, 0, 0, 1180, [[0, '#b8a284'], [1, '#c8b494']]); ctx.fillRect(-40, -40, W + 80, 1240); ssTexZ(ctx, C, 1.2, -2, 2, 1.4, 5, 'plaster', 1.6, 'overlay', 0.6);
    ctx.fillStyle = '#6a3e1e'; ctx.fillRect(-40, 1180, W + 80, 150); ssTexZ(ctx, C, 1.2, -2, 2, 1.2, 1.4, 'wood', 1.0, 'overlay', 0.5); ctx.fillStyle = '#d8a858'; ctx.fillRect(-40, 1180, W + 80, 10);
    ctx.fillStyle = '#6a6a40'; ctx.fillRect(-40, 1330, W + 80, H); ctx.strokeStyle = 'rgba(30,30,10,0.5)'; ctx.lineWidth = 3; for (let x = 0; x < W; x += 180) { ctx.strokeRect(x + 10, 1350, 160, 180); ctx.strokeRect(x + 10, 1550, 160, 180); } ctx.fillStyle = '#d8c890'; for (let x = 0; x < W; x += 180) { ctx.fillRect(x + 70, 1430, 40, 12); ctx.fillRect(x + 70, 1630, 40, 12); }
    // the conduit from the ceiling to the bell, clipped to the wall
    ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(470, -40); ctx.lineTo(470, 360); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(464, -40); ctx.lineTo(464, 360); ctx.stroke();
    ctx.fillStyle = '#5a5a5a'; for (const y of [60, 240]) ctx.fillRect(448, y, 44, 16);
    ssClock(ctx, 900, 330, 150, 10.27 + (t - 5.4) / 3600, { x: -0.4 }, { sec: (t + 12) % 60 });
    ctx.fillStyle = '#1e140e'; ctx.fillRect(70, 1020, 360, 90); ctx.strokeStyle = '#c89a4a'; ctx.lineWidth = 4; ctx.strokeRect(76, 1026, 348, 78); ctx.fillStyle = '#f2e6c8'; ctx.font = '800 52px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('KASSA 2', 250, 1066);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(500, 700, 250, 250, 0, 0, TAU); ctx.filter = 'blur(20px)'; ctx.fill(); ctx.filter = 'none';
    ssAlarmBell(ctx, 470, 660, 230, t, 1, { x: -0.4, key: '#ffe0c0', amb: '#2a1010' });
    ctx.restore();
    // the red: the alarm lamp's light pulsing over the whole frame
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(255,${(120 + 60 * (1 - pulse)) | 0},${(100 + 50 * (1 - pulse)) | 0})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 470, 660, 800, '#ff3a1a', 0.25 + 0.25 * pulse); ctx.restore();
    flash(ctx, 0.55 * Math.exp(-lt / 0.07), '255,90,60');
}, { post: { grade: 'rgba(200,40,20,0.1)', vig: 1.1 }, name: 'S10 the alarm bell: the drop' });
