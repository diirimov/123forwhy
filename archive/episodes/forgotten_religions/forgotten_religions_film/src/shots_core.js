// ============================================================================
// SHOTS core — shot list, figure helpers, choreography vocabularies, captions, titles.
// Sync grammar: the lead CALL moves faces and hands, the bass ECHO moves bodies and the ground,
// KICKS are footfalls / drum strokes, CLAPS are head snaps / cymbals, HATS are flames / dust / fingers.
// ============================================================================
'use strict';
const SHOTS = [];
function shot(a, b, fn, o = {}) { SHOTS.push(Object.assign({ a, b, fn }, o)); }
const SB = i => BM.bars[i];
const S16 = BM.s16;
const SS = (bar, s) => BM.bars[bar] + s * BM.s16;   // straight 16th (kick / lead / bass grid)
function fig(ctx, ch, pf, t) { drawChar(ctx, ch, withSecondary(pf, t)); }
function shadowEll(ctx, x, y, w, a = 0.45) { ctx.fillStyle = `rgba(0,0,0,${a})`; ellipse(ctx, x, y, w, w * 0.16); ctx.fill(); }
function fill(ctx, c) { ctx.fillStyle = c; ctx.fillRect(-3000, -3000, 7000, 8000); }
function flash(ctx, a, c = '255,236,200') { if (a > 0.004) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(${c},${clamp(a)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
function letterbox(ctx, a) { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 120 * a); ctx.fillRect(0, H - 120 * a, W, 120 * a); ctx.restore(); }

// lead contour (0..1) and echo contour, from the measured pitched events
const leadC = (t, lag = 0) => contour('lead', t - lag, 65, 90, 0.07);
const bassC = (t, lag = 0) => contour('bass', t - lag, 36, 58, 0.06);
const kickP = (t, o = {}) => layerPulse('kick', t, Object.assign({ antic: 0.06, decay: 0.2, dip: 0.15 }, o));
const clapP = (t, o = {}) => layerPulse('clap', t, Object.assign({ antic: 0.05, decay: 0.18, dip: 0.2 }, o));
const leadP = (t, o = {}) => layerPulse('lead', t, Object.assign({ antic: 0.04, decay: 0.16, dip: 0.1 }, o));
const bassP = (t, o = {}) => layerPulse('bass', t, Object.assign({ antic: 0.04, decay: 0.16, dip: 0.1 }, o));
const hatP = (t) => noteOn('hat', t, 0.07);

// ---------------------------------------------------------------- arms
const arm = (x, y, bend) => ({ ik: [x, y], bend });
const H_OPEN = { curl: [0.05, 0.05, 0.1, 0.15, 0.1], spread: 0.35 };
const H_REL = { curl: [0.3, 0.35, 0.4, 0.45, 0.3], spread: 0.1 };
const H_FIST = { curl: [0.95, 1, 1, 1, 0.8], spread: 0 };
const H_GRIP = { curl: [0.75, 0.8, 0.85, 0.85, 0.6], spread: 0 };

// ---------------------------------------------------------------- CYBELE dance vocabulary (ecstatic)
// i: dancer index (canon delay), k: intensity 0..1, style 0..3 gives each dancer a personal move
function cyDance(t, i, k, style = 0, base = {}) {
    const d = (i % 5) * 0.035;                     // canon: each dancer slightly behind the previous
    const tt = t - d;
    const kp = kickP(tt), cp = clapP(tt), lc = leadC(tt), bp = bassP(tt), bc = bassC(tt);
    const raise = clamp(0.25 + lc * 0.9) * k;       // arms follow the lead melody upward
    const sway = Math.sin(TAU * (tt / (BM.bars[1] / 2)) + i) * (0.06 + 0.1 * k);   // half-bar sway
    const hipX = Math.sin(TAU * tt / (BM.bars[1] / 2) + i) * 22 * k + bp * 14 * (i % 2 ? 1 : -1);
    const snap = (layerCount('clap', tt) + i) % 2 ? 1 : -1;
    let armL, armR, head = sway * 0.6 + cp * 0.25 * snap * k, yaw = 0, handL = H_OPEN, handR = H_OPEN;
    const hi = lerp(40, -300, clamp(0.45 + 0.55 * raise));     // hand height: high V when the melody climbs
    if (style === 0) {        // high V, wrists rolling with the melody, elbows soft
        const roll = Math.sin(TAU * tt / (BM.bars[1] / 4) + i) * 18;
        armL = arm(-100 - 20 * raise + roll, hi + bp * 18, -1); armR = arm(100 + 20 * raise - roll, hi - bp * 18, 1);
    } else if (style === 1) { // alternating fist pumps on the kicks (one arm high, the other at the hip)
        const al = (layerCount('kick', tt) + i) % 2, pump = kp * 40;
        armL = al ? arm(-70, lerp(40, -290, k) - pump, -1) : arm(-90, 90, 1); armR = al ? arm(90, 90, -1) : arm(70, lerp(40, -290, k) - pump, 1);
        handL = al ? H_FIST : H_REL; handR = al ? H_REL : H_FIST;
    } else if (style === 2) { // clap overhead on the claps
        const c = clamp(hitPulse(tt, prevEv('clap', tt), { antic: 0.1, decay: 0.16, dip: 0 }));
        armL = arm(lerp(-110, -18, c), lerp(-60, -250, k), -1); armR = arm(lerp(110, 18, c), lerp(-60, -250, k), 1);
        handL = H_REL; handR = H_REL;
    } else {                  // swirling: one arm sweeps high, the other low, swapping on each echo
        const sw = (layerCount('echo', tt) + i) % 2 ? 1 : -1, u = easeInOut(clamp((tt - prevEv('echo', tt)) / 0.35), 2);
        const a1 = lerp(sw > 0 ? 90 : -280 * k, sw > 0 ? -280 * k : 90, u);
        armL = arm(-130, a1, -1); armR = arm(130, lerp(-280 * k, 90, 0) + (sw > 0 ? 0 : 0) + (a1 < 0 ? 90 + a1 * 0 : -280 * k) * 0, 1);
        armR = arm(130, sw > 0 ? lerp(-280 * k, 90, u) : lerp(90, -280 * k, u), 1);
        yaw = sw * 0.35 * k;
    }
    return Object.assign({ pray: false, armL, armR, handL, handR, bob: -kp * 16 * (0.4 + k), hipX, lean: sway * 0.5, head, yaw,
        pitch: -0.15 * raise, lidL: 1 - 0.35 * k, lidR: 1 - 0.35 * k, smile: 0.35 * k, mouthOpen: 0.15 * k + 0.25 * cp * k,
        stepL: Math.sin(TAU * tt / (BM.bars[1] / 4)) * 0.25 * k, stepR: -Math.sin(TAU * tt / (BM.bars[1] / 4)) * 0.25 * k }, base);
}
function prevEv(name, t) { const L = evTimes(name); const i = prevIdx(L, t + 0.08); return i < 0 ? -10 : L[i]; }
function nextEv(name, t) { const L = evTimes(name); const i = prevIdx(L, t); return i + 1 < L.length ? L[i + 1] : 1e9; }

// a gallus drumming: drum raised in the left hand, the right hand strikes on every kick
function drummerPose(t, i, base = {}) {
    const tt = t - (i % 3) * 0.012;
    const kt = prevEv('kick', tt), hit = hitPulse(tt, kt, { antic: 0.1, decay: 0.12, dip: 0.6 });
    return Object.assign({ pray: false, armL: arm(-150, -250, 1), armR: arm(lerp(150, 20, clamp(hit)), lerp(-60, -230, clamp(hit)), -1),
        handL: Object.assign({}, H_GRIP, { prop: 'tympanum' }), handR: H_OPEN, drumHit: Math.exp(-(tt - kt) / 0.12) * (tt >= kt ? 1 : 0), drumTilt: 0.2,
        bob: -kickP(tt) * 12, head: 0.12 * Math.sin(TAU * tt / BM.bars[1] + i), lidL: 0.6, lidR: 0.6, mouthOpen: 0.2 }, base);
}
// a gallus with cymbals: they come together on every clap
function cymbalPose(t, i, base = {}) {
    const ct = prevEv('clap', t), nt = nextEv('clap', t);
    const close = Math.max(hitPulse(t, ct, { antic: 0.12, decay: 0.09, dip: 0 }), clamp(1 - (nt - t) / 0.12) * 0.6);
    const flashK = t >= ct ? Math.exp(-(t - ct) / 0.08) : 0;
    const sp = lerp(170, 34, clamp(close));
    return Object.assign({ pray: false, armL: arm(-sp, -30, 1), armR: arm(sp, -30, -1), handL: Object.assign({}, H_GRIP, { prop: 'cymbal' }), handR: Object.assign({}, H_GRIP, { prop: 'cymbal' }),
        cymTilt: 0.3, cymFlash: flashK, bob: -kickP(t) * 10, head: -0.1 + 0.15 * flashK, lidL: 0.7, lidR: 0.7, mouthOpen: 0.25 * flashK }, base);
}

// ---------------------------------------------------------------- captions (Inter 800, gold key word, dark band)
const CAPS = [];
function cap(t0, t1, lines, hl = [], o = {}) { CAPS.push(Object.assign({ t0, t1, lines, hl }, o)); }
function drawCaption(ctx, t, c) {
    if (t < c.t0 - 0.05 || t > c.t1 + 0.4) return;
    const inA = easeOut(span(t, c.t0, c.t0 + 0.2), 3), outA = easeIn(span(t, c.t1, c.t1 + 0.3), 2);
    const a = inA * (1 - outA); if (a <= 0.003) return;
    const size = c.size || 74, lh = size * 1.18, y0 = (c.y || 1300) - (c.lines.length - 1) * lh / 2;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `${c.weight || 800} ${size}px ${c.font || 'Inter'}`;
    const sc = 1 + 0.08 * (1 - inA) + (c.pulse ? 0.05 * layerPulse(c.pulse, t, { decay: 0.2, dip: 0 }) : 0);
    ctx.translate(W / 2, y0 + lh * (c.lines.length - 1) / 2); ctx.scale(sc, sc); ctx.translate(-W / 2, -(y0 + lh * (c.lines.length - 1) / 2));
    const bh = lh * c.lines.length + 70, by = y0 - lh / 2 - 35, g = ctx.createLinearGradient(0, by, 0, by + bh);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.22, `rgba(0,0,0,${0.5 * a})`); g.addColorStop(0.78, `rgba(0,0,0,${0.5 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, by, W, bh);
    c.lines.forEach((ln, li) => {
        const words = ln.split(' '), sp = ctx.measureText(' ').width, ws = words.map(w => ctx.measureText(w).width), tot = ws.reduce((x, y) => x + y, 0) + sp * (words.length - 1);
        let x = W / 2 - tot / 2; const y = y0 + li * lh;
        words.forEach((w, wi) => {
            const cx = x + ws[wi] / 2, hl = c.hl.includes(w.replace(/[.,…!?]/g, '')) || c.allHl;
            const wa = c.wordTimes ? easeOut(span(t, c.wordTimes[li][wi], c.wordTimes[li][wi] + 0.12), 2) : 1;
            ctx.globalAlpha = a * wa;
            ctx.lineJoin = 'round'; ctx.lineWidth = 13; ctx.strokeStyle = 'rgba(0,0,0,0.92)'; ctx.strokeText(w, cx, y);
            ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
            ctx.fillStyle = hl ? (c.hlCol || '#f2c063') : '#ffffff'; ctx.fillText(w, cx, y);
            ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
            x += ws[wi] + sp;
        });
    });
    ctx.restore();
}
// chapter title: Cinzel, ornament rules, gold; enters on a downbeat with a punch
const TITLES = [];
function title(t0, t1, main, sub, o = {}) { TITLES.push(Object.assign({ t0, t1, main, sub }, o)); }
function drawTitle(ctx, t, T) {
    if (t < T.t0 - 0.02 || t > T.t1 + 0.4) return;
    const inA = easeOut(span(t, T.t0, T.t0 + 0.16), 3), outA = easeIn(span(t, T.t1, T.t1 + 0.35), 2), a = inA * (1 - outA);
    if (a <= 0.003) return;
    const y = T.y ?? 430, sc = 1 + 0.18 * (1 - easeOut(span(t, T.t0, T.t0 + 0.35), 3));
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(sc, sc); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const g = ctx.createLinearGradient(0, -170, 0, 170); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, 'rgba(0,0,0,0.5)'); g.addColorStop(0.7, 'rgba(0,0,0,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(-W / 2, -170, W, 340);
    const size = T.size || 92;
    ctx.font = `700 ${size}px Cinzel`;
    const lines = Array.isArray(T.main) ? T.main : [T.main];
    lines.forEach((ln, i) => {
        const yy = (i - (lines.length - 1) / 2) * size * 1.1;
        ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(ln, 0, yy);
        const gg = ctx.createLinearGradient(0, yy - size / 2, 0, yy + size / 2); gg.addColorStop(0, '#fff2c8'); gg.addColorStop(0.5, T.col || '#f2c063'); gg.addColorStop(1, '#a86a20');
        ctx.fillStyle = gg; ctx.fillText(ln, 0, yy);
    });
    const ry = (lines.length) * size * 0.55 + 18, rw = 300 * easeOut(span(t, T.t0 + 0.08, T.t0 + 0.5), 3);
    ctx.strokeStyle = T.col || '#f2c063'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-rw, ry); ctx.lineTo(rw, ry); ctx.moveTo(-rw, -ry); ctx.lineTo(rw, -ry); ctx.stroke();
    ctx.fillStyle = T.col || '#f2c063'; [[-rw, ry], [rw, ry], [-rw, -ry], [rw, -ry]].forEach(([x, yy]) => { ctx.save(); ctx.translate(x, yy); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12); ctx.restore(); });
    if (T.sub) { ctx.font = '700 40px Inter'; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(T.sub, 0, ry + 52); ctx.fillStyle = '#f3e6cc'; ctx.fillText(T.sub, 0, ry + 52); }
    ctx.restore();
}
