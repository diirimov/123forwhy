// ============================================================================
// WHAT ADHD FEELS LIKE · 56.471 - 62.0 · THE ENDING. Back to the opening close-up (same room, lens and light as shot 1).
// The thoughts are all still there, only now they keep their places and breathe together. On the last hit (60.0) they
// slip back behind his head one by one with the bell tag: "a struggle you can't always see". The last frame is the
// first frame of the film (same pose, camera, dust clock), so the short loops without a seam.
// ============================================================================
'use strict';
const EN = { a: 56.471, b: 62.0, out: [60.0, 60.12, 60.2206, 60.3397, 60.45, 60.5603, 60.6618, 60.8] };
// the opening's pose at time th (the same arithmetic as shot 1): used for th = 0, the frame the film loops to
function enHookEx(th) {
    const ex = hkActor(th), [gx, gy] = hkGaze(th);
    ex.lookX = gx * 0.78; ex.lookY = gy * 0.85; ex.yaw = (ex.yaw || 0) * 0.5 + gx * 0.17; ex.pitch = (ex.pitch || 0) + gy * 0.05;
    ex.pupil = 0.25 + 0.5 * pulse(BM.t.pluck_X, th, 0.2); ex.wind = 0.12 + 0.14 * pulse(BM.kicks, th, 0.2);
    ex.browIn = ex.browIn || 0; ex.browUp = ex.browUp || 0; ex.sad = 0; ex.browInL = ex.browInL || 0; ex.squintR = 0; ex.tense = 0; ex.shoulders = ex.shoulders || 0; ex.shrugL = 0; ex.jaw = ex.jaw || 0; ex.headDy = 0;
    return ex;
}
const enActor = csActor(csKeys([
    // the cut in: eyes still wet, on the notebook (upper left); the breath he has been holding
    [56.47, { yaw: -0.1, pitch: 0.05, roll: -0.03, lookX: -0.5, lookY: -0.22, browUp: 0.3, browIn: 0.22, sad: 0.3, wet: 0.55, smile: 0.06, lidLow: 0.3, shoulders: 0.16, jaw: 0.02, cheek: 0.05 }],
    [57.0, { shoulders: 0.3, pitch: -0.02, browUp: 0.42, jaw: 0.1, oh: 0.08 }, 'io'],                                            // in ...
    [57.75, { shoulders: -0.1, pitch: 0.06, jaw: 0.03, oh: 0, sad: 0.12, browIn: 0.08, smile: 0.26, cheek: 0.3, wet: 0.35, lidLow: 0.15 }, 'io'],   // ... and out: the shoulders finally drop
    [58.2, { lookX: -0.46, lookY: -0.2 }, 'l'],
    [58.34, { lookX: 0.5, lookY: -0.36, yaw: 0.07, roll: 0.02, browUp: 0.36, smile: 0.34 }, 'o'],                                // over to the planet: still his, still there
    [59.1, { lookX: 0.52, lookY: 0.1, yaw: 0.09, smile: 0.4, smileL: 0.1, cheek: 0.42 }, 'io'],                                  // down to the rocket
    [59.55, { lookX: 0.5, lookY: 0.1 }, 'l'],
    [59.72, { lookX: 0.0, lookY: -0.02, yaw: 0.0, roll: 0, pitch: 0.02, browUp: 0.22, browIn: 0, sad: 0.04, smile: 0.44, smileL: 0.12, cheek: 0.5, wet: 0.22, lidLow: 0.1 }, 'o'],   // and to us
    [60.3, { pitch: 0.05, smile: 0.46 }, 'io'], [60.75, { pitch: 0.0, yaw: -0.03 }, 'io'],                                       // the smallest nod
    [61.2, { yaw: -0.06, smile: 0.3, cheek: 0.3, wet: 0.1, shoulders: 0 }, 'io'], [62.0, { yaw: -0.08 }, 'io']]),
    { blinks: [[57.62, 0.2, 1], [58.3, 0.11, 0.8], [59.68, 0.12, 0.9], [60.02, 0.14, 1], [61.36, 0.16, 1]], breath: { rate: 15, amp: 1.5 }, drift: 0.006, lag: 1.2, seed: 9 });
function enMix(a, b, w) { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k], y = b[k]; o[k] = (typeof x === 'number' || typeof y === 'number') ? lerp(typeof x === 'number' ? x : 0, typeof y === 'number' ? y : 0, w) : (w < 0.5 ? x : y) ?? x ?? y; } return o; }
// the calm ring: every thought at its home, bobbing in one slow wave that travels round them; gone = 0..1 as it tucks away
function enThoughtPos(i, t) {
    const [kind, , hx, hy] = HK_TH[i], ph = i / 8 * TAU, a = Math.atan2(hy - (HK.y - 200), hx - HK.x);
    const sx = HK.x + Math.cos(a) * 120, sy = HK.y - 260 + Math.sin(a) * 120;
    const settle = 1 - easeOut(span(t, EN.a + i * 0.04, EN.a + 0.7 + i * 0.04), 3), go = easeInOut(span(t, EN.out[i], EN.out[i] + 0.5), 2);
    let x = hx + Math.cos(a) * 46 * settle, y = hy + Math.sin(a) * 46 * settle + Math.sin(t * 1.15 - ph) * 9, z = 0.3 + 0.3 * Math.sin(t * 0.62 - ph);
    if (kind === 'plane') y -= 30; if (kind === 'staff') y -= 40;
    x = lerp(x, sx, go); y = lerp(y, sy, go) - Math.sin(go * Math.PI) * 50; z = lerp(z, -1, go);
    return { x, y, z, a, go, k: 1 - go, sc: (1 + 0.3 * z) * (1 + 0.1 * settle), rot: 0.03 * Math.sin(t * 0.9 - ph) + (kind === 'plane' ? -0.12 : 0), alpha: clamp((t - EN.a) / 0.1 + 0.6) * (1 - smoother(span(go, 0.55, 1))) };
}
const EN_INST = ['pluck_X', 'chip_Z', 'whistle_W', 'chip_Z', 'bell_Y', 'whistle_W', 'bell_Y', 'pluck_X'];
function enThought(ctx, i, t, p) {
    if (p.alpha < 0.01) return; const [kind, , , , sz] = HK_TH[i];
    const ping = Math.max(0.5 * pulse(BM.t[EN_INST[i]], t, 0.16), pulseAt([EN.out[i]], t, 0.18)), s = sz * lerp(0.25, 1, p.k) * (1 + 0.08 * ping) * p.sc, gc = HK_GC[i];
    const body = c => { c.save(); c.translate(p.x, p.y); c.globalAlpha = p.alpha;
        c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgr(c, 0, 0, 30, 230 * s, [[0, col(gc, (0.26 + 0.3 * ping) * p.alpha)], [1, col(gc, 0)]]); c.fillRect(-300, -300, 600, 600); c.restore();
        c.rotate(p.rot); c.scale(s, s);
        if (kind === 'notebook') { adNotebook(c, 0, 0, 0.36, 0, { shadow: 0 });
            // question 1: done. A small green tick pinned to the page
            const k = backOut(clamp((t - EN.a - 0.5) / 0.3), 2.2); if (k > 0) { c.save(); c.translate(96, -78); c.scale(k, k); c.fillStyle = '#2fb872'; c.strokeStyle = CS_INK; c.lineWidth = 5; ellipse(c, 0, 0, 30, 30); c.fill(); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-13, 1); c.lineTo(-4, 11); c.lineTo(14, -10); c.stroke(); c.restore(); } }
        else if (kind === 'planet') adPlanet(c, 0, 0, 76, t, { glow: 0, spin: 0.5 });
        else if (kind === 'photo') hkPhoto(c, t); else if (kind === 'staff') hkStaff(c, t, ping);
        else if (kind === 'rocket') hkRocket(c, t); else if (kind === 'plane') hkPlane(c, t); else if (kind === 'door') hkDoor(c, t); else hkFish(c, t);
        c.restore(); };
    const bl = (p.z < -0.3 ? 2.2 : 0) + clamp((p.z - 0.72) * 5, 0, 1.6);
    if (bl > 0.4) csAlphaGroup(ctx, 'enT' + i, 1, body, `blur(${bl.toFixed(1)}px)`); else body(ctx);
}
function enThread(ctx, i, t, p) {   // steady, gentle threads: the thoughts are held, not pulling
    const sx = HK.x + Math.cos(p.a) * 300, sy = HK.y - 300 + Math.sin(p.a) * 330, a = 0.2 * p.alpha * (1 - p.go), mx = (sx + p.x) / 2 + Math.sin(t * 0.9 + i) * 12, my = (sy + p.y) / 2 - 50;
    if (a < 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (const [w, k] of [[9, 0.25], [2.6, 1]]) { ctx.strokeStyle = col(HK_GC[i], a * k); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, p.x, p.y); ctx.stroke(); }
    ctx.restore();
}
shot(EN.a, EN.b, (ctx, u, t) => {
    const tl = t - EN.b, w = smoother(span(t, 61.25, 61.97));                  // tl: the opening's clock, arriving at 0 on the last frame
    const pull = 1 - smoother(span(t, EN.a, 61.9)), cam = { x: Math.sin(tl * 0.8) * 5, y: -14 * pull, z: 1 + 0.085 * pull, r: Math.sin(tl * 0.7) * 0.004 };
    const exA = enActor(t); exA.yaw = (exA.yaw || 0) + (exA.lookX || 0) * 0.12; exA.pitch = (exA.pitch || 0) + (exA.lookY || 0) * 0.05;
    exA.pupil = 0.3 + 0.2 * pulse(BM.t.pluck_X, t, 0.2); exA.wind = 0.1 + 0.08 * pulse(BM.kicks, t, 0.2);
    exA.trem = 0.25 * (1 - smoother(span(t, EN.a, 57.6)));                    // the last of the crying leaves with the breath out
    const ex = enMix(exA, enHookEx(0), w);
    ex.lean = ex.yaw * 0.07; ex.bodyDx = ex.yaw * 26; ex.bodyDy = 6 * (ex.shoulders || 0) * (1 - w); ex.squash = 0;
    const B = adBody(HK.x, HK.y, HK.s, ex);
    layer(ctx, cam, 0.35, () => { ctx.drawImage(hkRoom(), -60, -60, W + 120, H + 120);
        csShafts(ctx, tl, [{ x0: 1100, y0: 200, x1: 160, y1: 1500, w0: 90, w1: 330, a: 0.34, col: '#ffd9a0' }, { x0: 1120, y0: 520, x1: 300, y1: 1900, w0: 70, w1: 280, a: 0.22, col: '#ffc88a', ph: 2 }]);
        csDust(ctx, tl, { x: 0, y: 200, w: W, h: 1500, n: 70, seed: 3, a: 0.5, size: 2.6, lit: (x, y) => clamp(1.2 - Math.abs((x - 1100) * 0.8 + (y - 200) * 0.58) / 420) }); });
    const P = HK_TH.map((th, i) => enThoughtPos(i, t)), order = HK_TH.map((th, i) => i).sort((a, b) => P[a].z - P[b].z);
    layer(ctx, cam, 0.9, () => { P.forEach((p, i) => { if (HK_TH[i][0] !== 'plane') enThread(ctx, i, t, p); }); order.forEach(i => { if (P[i].z < 0) enThought(ctx, i, t, P[i]); }); });
    layer(ctx, cam, 1, () => {
        csAlphaGroup(ctx, 'hkFig', 1, c => {
            window.AD_REFL = hkRefl(0);
            c.save(); B.apply(c); csFig(c, HK.x, HK.y, HK.s, CS_PERS.theo, ex, CS_LT.amber, tl, { outfit: 'hoodie', t: tl });   // tl: hair and cloth arrive in the opening's phase c.restore();
            window.AD_REFL = null;
            c.save(); c.globalCompositeOperation = 'source-atop';
            P.forEach((p, i) => { const k = 0.085 * p.alpha * (1 + 0.6 * pulse(BM.t[EN_INST[i]], t, 0.16)) * clamp(0.6 + 0.5 * p.z, 0.25, 1.2); if (k < 0.004) return; c.fillStyle = rgr(c, p.x, p.y, 30, 600, [[0, col(HK_GC[i], k)], [1, col(HK_GC[i], 0)]]); c.fillRect(p.x - 600, p.y - 600, 1200, 1200); });
            c.restore();
        }, 'blur(0px)');
    });
    layer(ctx, cam, 1.12, () => { order.forEach(i => { if (P[i].z >= 0 && P[i].z < 0.6) enThought(ctx, i, t, P[i]); }); });
    layer(ctx, cam, 1.25, () => { order.forEach(i => { if (P[i].z >= 0.6) enThought(ctx, i, t, P[i]); }); });
    layer(ctx, cam, 1.5, () => csBokeh(ctx, tl, { x: -100, y: 1250, w: W + 200, h: 700, n: 9, r: 90, a: 0.16, cols: ['#ffc878', '#7fe0e8', '#ffb45a'], seed: 21 }));
    // the loop: over the last half second the picture settles exactly onto the film's first frame (drawn by shot 1 itself)
    const sp = smoother(span(t, 61.45, 61.985));
    if (sp > 0.001) { if (!EN.c0) EN.c0 = mkCanvas(W, H); const cc = EN.c0.getContext('2d'); csReset(cc); cc.save(); SHOTS[0].fn(cc, 0, 0, SHOTS[0].b - SHOTS[0].a); cc.restore(); csReset(cc);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = sp; ctx.drawImage(EN.c0, 0, 0); ctx.restore(); }
}, { post: { bloom: t => 0.3 + 0.1 * pulse(BM.kicks, t, 0.18), grade: 'rgba(255,186,120,0.10)', vig: 0.62, grain: 0.05 } });
