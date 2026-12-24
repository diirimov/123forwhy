// ============================================================================
// JACK THE RIPPER · shots 13 (13.100-13.780, the locked door) and 15 (14.328-15.000, the shape behind the window)
// ============================================================================
'use strict';
const PN_KNOB = { c: [[0.70, 1.05], [0.80, 1.15], [0.95, 1.25], [1.05, 1.3]], sp: 0.0, th: [0.42, 0.85, 0.25, 0.4] };
const PN_K = 0.92;                                                        // her height against the figure's 175 cm
// ---------------------------------------------------------------- 13 · slam (13.10), key (13.33), bolt (13.55), and she listens
const PNF = {                                                                // her face, moment by moment
    push: { open: 0.16, wide: 0.5, press: 0.2, nose: 0.6, upper: 0.4, lidU: 0.55, lidL: 0.6, browPinch: 1.0, browIn: 0.1, cheek: 0.35, lookX: 0.6, lookY: 0.2, wet: 0.5 },
    hit: { press: 0.8, sad: 0.4, nose: 0.5, lidU: 0.4, lidL: 0.7, browPinch: 1.1, browIn: 0.3, cheek: 0.4, blink: 0.95, wet: 0.5 },
    key: { open: 0.12, sad: 0.4, lidU: 1.26, lidL: 0.1, browIn: 0.9, browPinch: 0.7, pupil: 0.6, wet: 0.8, lookX: 0.70, lookY: 0.62, nose: 0.2, tremble: 0.15 },
    turn: { press: 0.65, sad: 0.35, lidU: 1.12, lidL: 0.3, browIn: 0.7, browPinch: 0.95, pupil: 0.6, wet: 0.8, lookX: 0.72, lookY: 0.62, nose: 0.3 },
    bolt: { open: 0.10, wide: 0.3, sad: 0.35, lidU: 1.05, lidL: 0.35, browIn: 0.6, browPinch: 1.0, pupil: 0.6, wet: 0.9, lookX: 0.80, lookY: 0.12, nose: 0.4, cheek: 0.2 },
    hear: { open: 0.26, sad: 0.5, lidU: 1.46, browIn: 1.15, browPinch: 0.5, pupil: 0.45, wet: 1.0, lookX: 0.95, lookY: -0.42, nose: 0.25, tremble: 0.25 },
};
// the candle: whipped flat by the slam, almost out, back again
const pnCandle = u => clamp(track(u, [[0, 0.72], [0.045, 0.62], [0.085, 0.42], [0.125, 0.36], [0.19, 0.70, eIO], [0.29, 1.12], [0.37, 0.92], [0.445, 1.02], [0.49, 0.84], [0.56, 1.0]]), 0, 1.2);
const pnLean = u => track(u, [[0, -0.9], [0.045, -0.5], [0.075, 1.7], [0.125, 1.1], [0.18, -0.8], [0.24, 0.55], [0.31, -0.3], [0.38, 0.12], [0.485, 0.0], [0.51, 0.35], [0.57, -0.12], [0.64, 0.02]]);
function pn13(ctx, t, u) {
    const th = 0.46 * (1 - easeIn(span(u, -0.03, 0.046), 1.6)) + (u > 0.046 ? 0.010 * Math.exp(-(u - 0.046) / 0.05) * Math.abs(Math.sin((u - 0.046) * 70)) : 0), bolt = easeOut(span(u, 0.447, 0.485), 2.4), turn = smooth(span(u, 0.225, 0.300)), K = pnCandle(u), T0 = 13.146;
    const hit = damp(t, T0, 1, 13, 9), hk = damp(t, 13.30, 1, 15, 16), hb = damp(t, 13.583, 1, 15, 12), push = smooth(span(u, 0.0, 0.68));
    const cam = { x: lerp(8.6, 8.0, push) + 0.35 * hit, y: 125 + 0.9 * hit + 0.15 * hk - 0.35 * hb, z: lerp(158, 146, push), f: 1560, hy: 850, r: 0.006 * hit - 0.0025 * hb };
    const L = pnPassage(ctx, cam, t, { th, bolt, chain: 0.5 * damp(t, T0, 1, 3.1, 2.6) + 0.12 * hb, coat: 0.10 * damp(t, T0 + 0.01, 1, 2.3, 3) - 0.10 * (1 - smooth(span(u, 0, 0.05))), fan: span(u, 0.50, 0.80) });
    pnKey(ctx, L.D, turn, 0.15 * hk);
    const s = 1;
    // where she stands along the wall, how she leans on it
    const at = track(u, [[-0.03, [-8, 40]], [0.046, [-2.5, 24.5], easeIn], [0.078, [-0.5, 21.4]], [0.15, [4.6, 24.4]], [0.30, [12, 24.4]], [0.42, [10.6, 25.6]], [0.485, [12.2, 22.6]], [0.56, [12.4, 22.4]], [0.70, [13.4, 22.0]]]), c = pnHw(at[0], at[1]);
    const br = Math.sin((u - 0.05) * 15), hv = smooth(span(u, 0.08, 0.16));
    const p = PZ({ pel: [0, track(u, [[0, 83], [0.05, 85], [0.09, 82.5], [0.2, 87], [0.42, 88], [0.485, 85], [0.62, 87]]), 0], lean: track(u, [[0, [0.44, 0.20]], [0.05, [0.33, 0.30], easeIn], [0.085, [0.30, 0.38]], [0.17, [0.20, 0.22]], [0.42, [0.12, 0.18]], [0.485, [0.13, 0.32]], [0.60, [0.10, 0.30]], [0.70, [0.09, 0.31]]]), bend: track(u, [[0, 0.30], [0.085, 0.42], [0.2, 0.30], [0.42, 0.24], [0.485, 0.30], [0.62, 0.20]]), cyaw: track(u, [[0, 0.22], [0.09, 0.10], [0.2, 0.0], [0.42, -0.08], [0.485, 0.14], [0.64, -0.04]]),
        hyaw: track(u, [[0, -0.42], [0.05, -0.50], [0.14, -0.52], [0.30, -0.42], [0.42, -0.40], [0.485, -0.52], [0.58, -0.84], [0.70, -0.92]]), hpit: track(u, [[0, 0.10], [0.05, 0.10], [0.09, 0.30], [0.17, 0.24], [0.30, 0.26], [0.42, 0.06], [0.49, 0.14], [0.60, -0.12], [0.70, -0.10]]), hrol: track(u, [[0, 0.02], [0.05, 0.05], [0.09, 0.16], [0.2, 0.02], [0.42, 0.0], [0.49, 0.10], [0.62, 0.12]]),
        shr: track(u, [[0, [3, 5]], [0.06, [5, 7]], [0.2, [3, 3]], [0.42, [2, 4]], [0.485, [4, 6]], [0.62, [4.0, 5.2]]]).map(q => q + 1.3 * br * hv), br: 2.2 * br * hv, nk: 0,
        R: { el: [-0.5, -1, -0.25] }, L: { el: [0.2, -0.9, -0.5] } });
    const F = { id: 'wife', x: c[0], z: c[1], yaw: track(u, [[0, 1.30], [0.09, 1.22], [0.2, 1.12], [0.42, 1.08], [0.485, 1.18], [0.62, 1.04]]), Lt: Object.assign({}, LT.hall, { x: 0.45 }), pose: p };
    // hands: flat on the boards for the slam, then one to the key, the other to the bolt
    const w = (a, y, b) => { const q = pnDw(a, b, th); return [q[0], y, q[1]]; }, G = Object.assign({ k: PN_K }, F), kr = track(u, [[0.075, 0], [0.175, 1, smoother]]), kl = track(u, [[0.27, 0], [0.385, 1, smoother]]), HC_ = 19.6 * PN_K * (0.6 + 0.4 * 1.02);
    const twist = track(u, [[0.17, 0], [0.222, -0.18], [0.30, 1, easeOut], [0.40, 0.86]]), wind_ = track(u, [[0.385, 0], [0.445, 1]]) * (1 - bolt);
    const gR = { ang: -0.16 - 0.06 * twist, roll: -0.75 + 1.05 * twist, pitch: -0.10, side: 1 }, gL = { ang: -0.70 + 0.12 * bolt, roll: 0.35, pitch: -0.05, side: -1 }, bow = w(57.4, 105.2 + 0.15 * hk, 10.2), knob = w(PN_BK + 9 * bolt, 131.6, 5.6);
    const RH = V.mix(w(46, 96.5, 3.8), pnGrasp(bow, 'pinch', gR, [0, 3], [4, 3], HC_), kr), LH = V.mix(w(57, 136, 3.6), pnGrasp(knob, PN_KNOB, gL, [0, 2], [4, 3], HC_), kl); RH[2] += Math.sin(kr * Math.PI) * 5; LH[2] += Math.sin(kl * Math.PI) * 4; LH[0] -= 0.7 * wind_;
    Object.assign(p.arms[0], { pose: kr < 0.02 ? 'open' : gsPoseMix('open', 'pinch', kr), ang: lerp(-0.85, gR.ang, kr), roll: lerp(0.05, gR.roll, kr), pitch: lerp(0, gR.pitch, kr), toward: false }); Object.assign(p.arms[1], { pose: kl < 0.02 ? 'open' : gsPoseMix('open', PN_KNOB, kl), ang: lerp(-1.20, gL.ang, kl), roll: lerp(0.0, gL.roll, kl), pitch: lerp(0, gL.pitch, kl), toward: false });
    reachTo(G, p, 0, RH); reachTo(G, p, 1, LH);
    F.face = jrAlive(track(u, [[0, PNF.push], [0.046, PNF.push], [0.066, PNF.hit], [0.10, PNF.hit], [0.17, PNF.key], [0.222, PNF.turn], [0.31, PNF.turn], [0.38, PNF.key], [0.43, PNF.bolt], [0.50, PNF.bolt], [0.575, PNF.hear]]), t, 5, { sacc: u > 0.55 ? 0.05 : 0.02, blink: 0 });
    F.sway = [track(u, [[0, -34], [0.05, -46], [0.10, 52], [0.18, 26], [0.27, -14], [0.36, 5], [0.445, -6], [0.50, 26], [0.58, -10], [0.66, 0]]), track(u, [[0, 6], [0.07, -26], [0.13, 22], [0.22, -6], [0.32, 0]])];
    // light: the candle in front of her; the last of the street on her face while the door still stands open
    const st_ = 1 - smooth(span(u, 0.012, 0.050)), lk = 0.36 + 0.66 * K, hp = headW(G, p), hs = L.pr(...hp);
    if (st_ > 0.01) { const q = st_, z = 1 / 12, B = pooled('pnWedge', W / 12, H / 12), g = B.getContext('2d'), a = L.P(71, 176), b = L.P(71, 0); g.scale(z, z); poly(g, [[a[0] - 4, a[1] - 60], [hs[0] - 420, hs[1] - 330 + 120 * (1 - q)], [hs[0] - 520, hs[1] + 520 - 160 * (1 - q)], [b[0] - 4, H + 60]]); g.fillStyle = lg(g, a[0], 0, hs[0] - 420, 0, [[0, `rgba(150,190,255,${0.46 * q})`], [0.6, `rgba(130,170,250,${0.22 * q})`], [1, 'rgba(110,150,240,0)']]); g.fill(); const B2 = pooled('pnWedge2', W / 12, H / 12), g2 = B2.getContext('2d'); g2.filter = 'blur(4px)'; g2.drawImage(B, 0, 0); g2.filter = 'none'; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(B2, 0, 0, W / 12, H / 12, 0, 0, W, H); ctx.restore(); }
    // her shadow on the boards, then she herself
    const C = pooled('pnWife', W, H), cx = C.getContext('2d'); litLayer(cx, g => { jrFig(g, cam, F, t); }, LIGHT.hall(t, { mul: cm('#50588c', '#5c5068', clamp(lk)), x: hs[0] + 240, y: hs[1] + 170, r: 900, k: lk, x2: 420, y2: 1500, r2: 760, c2: '#a87a5c', k2: 1.3, warm: [[hs[0] + 60, hs[1] + 20, 330, '#ffd9a8', 0.62 * lk], [hs[0] + 130, hs[1] - 20, 560, '#8cb8ff', 0.95 * st_]], rims: [[-5, 3, cm('#ffcf8a', '#c4dcff', st_), 0.64 * lk + 0.3 * st_, 1.0], [5, 1, '#6f90d8', 0.42, 1.3]] }));
    { const S = pooled('pnShd', W / 6, H / 6), x = S.getContext('2d'); x.drawImage(C, 0, 0, W / 6, H / 6); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#06040c'; x.fillRect(0, 0, W / 6, H / 6); ctx.save(); ctx.globalAlpha = 0.34 + 0.2 * K; ctx.imageSmoothingQuality = 'high'; const m = 1 + 0.02 * noise1(t * 8, 4); ctx.drawImage(S, 0, 0, W / 6, H / 6, -58 - 60 * (m - 1), -26, W * 1.02 * m, H * 1.03); ctx.restore(); }
    ctx.drawImage(C, 0, 0);
    // the room darkens with the flame
    if (K < 1) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.52 * (1 - K); ctx.fillStyle = '#6a70a8'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    // dust shaken from the lintel
    { const A = pnHw(2, 3), B = pnHw(70, 3); pnDust(ctx, L.pr, [A[0], 180, A[1]], [B[0], 180, B[1]], u - 0.046); }
    // her breath in the cold passage: knocked out of her, then held, then let go
    breath(ctx, hs[0] + 74, hs[1] + 118, 46, span(u, 0.06, 0.40), 3, 1, 0.24, 0.5); breath(ctx, hs[0] + 58, hs[1] + 124, 62, span(u, 0.49, 0.95), 5, 1, 0.15, 0.3);
    const N = pnHw(95, 35), n = L.pr(N[0], 116, N[1]); pnPut(ctx, pnNewelArt(), n); pnFlame(ctx, n[0], n[1] - 0.7 * n[2], 5 * n[2], t, K, pnLean(u)); glow(ctx, n[0], n[1] - 40, 620, '#ff9e48', 0.20 * K, 'screen');
}
sh(13.100, 13.780, pn13, { vig: 0.42, grade: 'hall' });
// ---------------------------------------------------------------- 15 · he passes behind the curtain, stops (14.62), looks at us (14.72-14.90), and the lamp goes down (14.90-15.00)
const pnLamp15 = (u, t) => track(u, [[0, 1.0], [0.27, 0.97], [0.40, 1.0], [0.555, 1.02], [0.585, 1.10], [0.62, 0.52, eIO], [0.655, 0.13], [0.672, 0.07]]) * (0.97 + 0.03 * noise1(t * 13, 8));
function pn15(ctx, t, u) {
    const L = pnLamp15(u, t), go = track(u, [[0, -37], [0.292, 1.2, v => easeOut(v, 1.25)], [0.37, -0.4], [0.60, 0.2]]), step = clamp(1 - span(u, 0.20, 0.33)), ph = u * 9.6;
    const near = smooth(span(u, 0.36, 0.57)), th = lerp(Math.PI / 2, 0.02, smooth(span(u, 0.372, 0.566))), tb = lerp(Math.PI / 2 - 0.12, 0.16, smooth(span(u, 0.415, 0.605)));
    const o = { L, px: go, py: -36 + 1.1 * Math.sin(ph * 2) * step + 0.4 * near - 1.4 * damp(t, 14.62, 1, 3.2, 0.10), s: lerp(0.94, 1.17, near), near: 0.12 + 0.88 * near, th, tb, tilt: 0.05 * step + 0.035 * Math.sin(span(u, 0.36, 0.60) * Math.PI) - 0.02 * near, gait: 1.6 * Math.sin(ph) * step, push: 6.2 * step - 5.0 * damp(t, 14.62, 1, 2.6, 0.16) + 1.2 * near, lamp: [lerp(6, 1, near), lerp(-18, -30, near)] };
    const win = pnWindowLive(t, o);
    // the camera: a push that leans in when the head begins to turn
    const hit = damp(t, 14.328, 1, 12, 0.07) + (u < 0.02 ? 0.4 : 0), z = lerp(1.02, 1.075, smooth(span(u, 0, 0.45))) + 0.115 * smoother(span(u, 0.34, 0.67)), fx = lerp(560, 522, smooth(span(u, 0, 0.6))), fy = lerp(960, 850, smooth(span(u, 0, 0.67))), rot = lerp(-0.026, -0.010, smooth(span(u, 0, 0.67))) + 0.004 * hit;
    const view = (d, fn) => { const zz = 1 + (z - 1) * d; ctx.save(); ctx.translate(540 + 5 * hit * d, lerp(960, 900, smooth(span(u, 0.1, 0.67))) + 13 * hit * d); ctx.rotate(rot); ctx.scale(zz, zz); ctx.translate(-lerp(540, fx, d), -lerp(960, fy, d)); fn(ctx); ctx.restore(); };
    ctx.imageSmoothingQuality = 'high';
    view(0.35, c => { c.drawImage(pnSkyArt(), -300, -180); for (const [i, p] of (PN.pots || []).entries()) { if (i % 3 === 1) continue; for (let j = 0; j < 7; j++) { const q = ((t * 0.32 + j / 7 + hash(i)) % 1), e = q * 190 * p[2]; vapour(c, p[0] - 300 - e * 0.8 - 14 * Math.sin(q * 4 + i), p[1] - 180 - 14 * p[2] - e * 1.2, (70 + 190 * q) * p[2], (60 + 130 * q) * p[2], -0.7, i + j, 0.05 + 0.7 * q, 0.55 * smooth(q / 0.08) * (1 - q) ** 1.3); } } });
    view(1, c => {
        // the lit cloth, laid into the wall row by row, then the wall over it
        pnKey1(c, win, -PN_W.gw, PN_W.gw, PN_W.gh, -PN_W.gh); c.drawImage(pnPlate(0), -PN_W.ox, -PN_W.oy); c.globalAlpha = clamp(L); c.drawImage(pnPlate(1), -PN_W.ox, -PN_W.oy); c.globalAlpha = 1;
        // the glow of the window in the wet air
        const m = pnPw(0, 6); glow(c, m[0], m[1], 620, '#ff9a3c', 0.13 * L, 'screen'); glow(c, m[0], m[1] - 60, 330, '#ffc878', 0.05 * L, 'screen');
        // water that runs down the bricks and catches the light
        c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; for (let i = 0; i < 46; i++) { const sd = i % 2 ? 1 : -1, X = sd > 0 ? lerp(54, 66, hash(i * 3.1)) : lerp(-110, -54, hash(i * 3.1)), sp = 60 + 120 * hash(i * 7), Y = 120 - ((hash(i * 1.7) * 300 + t * sp) % 300), a = pnPw(X + Math.sin(Y * 0.3 + i), Y), b = pnPw(X + Math.sin((Y + 4) * 0.3 + i), Y + 3 + 5 * hash(i)), d = Math.exp(-(((Math.abs(X) - 50) / 26) ** 2)) * L; c.strokeStyle = `rgba(${d > 0.35 ? '255,206,140' : '160,190,250'},${0.16 + 0.4 * d})`; c.lineWidth = 1.4 + 1.2 * hash(i * 2); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
        // drops from the arch, the gutter and the sill; splashes on the sill
        for (let i = 0; i < 15; i++) { const X = i < 6 ? -40 + 16 * i + 5 * hash(i) : i < 10 ? -56 + 34 * (i - 6) + 8 * hash(i) : -110 + 40 * (i - 10), Y0 = i < 6 ? 86 : i < 10 ? -98 : 124, T = 0.42 + 0.3 * hash(i * 3), v = ((t / T + hash(i * 5)) % 1), Y = Y0 - 330 * v * v, a = pnPw(X, Y), b = pnPw(X, Y + 1.5 + 9 * v); if (i < 6 && Y < -87) continue; c.strokeStyle = `rgba(${i < 6 && L > 0.3 ? '255,232,184' : '190,212,255'},0.75)`; c.lineWidth = 2.6; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
        for (let i = 0; i < 26; i++) { const T = 0.22 + 0.16 * hash(i), n = Math.floor(t / T + hash(i * 7)), v = (t / T + hash(i * 7)) % 1, X = lerp(-56, 56, hash(n * 3.3 + i)), a = pnPw(X, -88.4), r = (3 + 15 * v), al = (1 - v) ** 1.4; c.strokeStyle = `rgba(${L > 0.3 && Math.abs(X) < 44 ? '255,226,170' : '190,212,255'},${0.8 * al})`; c.lineWidth = 1.6; for (const d of [-1, -0.4, 0.4, 1]) { c.beginPath(); c.moveTo(a[0] + d * r * 0.5, a[1] - r * 0.5 * Math.sin(v * 2.6)); c.lineTo(a[0] + d * r, a[1] - r * 1.1 * Math.sin(v * 2.9) - 2); c.stroke(); } } c.restore();
    });
    // rain, seen where the window lights it; mist at the foot of the wall; the railing close to us
    fogBank(ctx, t, 1940, 0.22, { n: 5, w: 900, h: 300, speed: -40, seed: 5 });
    rainFall(ctx, t, { n: 210, a: 0.13, slant: 0.09, lights: [[520, 860, 760, 0.42 * L]] });
    view(2.1, c => { const w = 26 * (1 - smooth(span(u, 0, 0.67))); c.drawImage(pnRailArt(), -110 - w, 1735 + 20 * smooth(span(u, 0, 0.67))); });
}
sh(14.328, 15.224, (ctx, t, u) => pn15(ctx, 14.328 + u * 0.75, u * 0.75), { vig: 0.42, grade: 'gas' });          // the whole film: the same picture, three quarters of the speed, on to the third beat
function pnInit() { pnWallArt(); pnLeafArt(); pnStreetArt(); pnCoatArt(); pnNewelArt(); pnPlate(0); pnPlate(1); pnSkyArt(); pnBeads(); pnReflect(); pnRailArt(); PN.c.wflat = 1; }
