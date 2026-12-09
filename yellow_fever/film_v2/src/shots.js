// shots.js — the film, shot by shot, locked to the soundtrack (times in seconds; see BM / beat map)
const T = CAST.thomas, HN = CAST.hannah, MY = CAST.mary, DR = CAST.doctor, AB = CAST.absalom, SA = CAST.sarah;
const LT = {
    day: mkLight({ dx: -0.6, dy: -0.75, rimA: 0.35, rim: '#ffe6b0' }),
    dayR: mkLight({ dx: 0.6, dy: -0.75, rimA: 0.3, rim: '#ffe6b0' }),
    candle: mkLight({ dx: 0.7, dy: -0.4, key: '#ffcf8a', keyA: 0.3, rimA: 0.55, rim: '#ffb060', shadow: '#1a1430' }),
    night: mkLight({ dx: -0.5, dy: -0.6, key: '#b8c8e8', rimA: 0.4, rim: '#8ab0e0', shadow: '#141a30' }),
    gold: mkLight({ dx: 0.3, dy: -0.8, key: '#ffd890', keyA: 0.3, rimA: 0.7, rim: '#ffc060', shadow: '#2a1420' }),
    cold: mkLight({ dx: -0.5, dy: -0.7, key: '#c8d8e8', rimA: 0.35, rim: '#a0c0e0', shadow: '#1a2030' }),
    morning: mkLight({ dx: 0.75, dy: -0.55, key: '#ffe2b0', keyA: 0.32, rimA: 0.75, rim: '#ffd890' }),
    dusk: mkLight({ dx: 0.6, dy: -0.5, key: '#ffb070', keyA: 0.3, rimA: 0.6, rim: '#ff9040', shadow: '#2a1830' }),
};
// frame an actor standing at (X, Z) so the figure is hf of the frame tall with the feet at yf
function frameOn(set, X, Z, hf, yf, C = T, dx = 0) {
    const cam = META[set].cam, p = P3(cam, X, 0, Z), figH = cam.f / Z / FIG_PPM * C.h;
    const z = hf * H / figH; return V(p[0] - dx / z, p[1] - (yf * H - H / 2) / z, z);
}
const ease = easeInOut;
const towns = Array.from({ length: 24 }, (_, i) => townie(300 + i * 7));
// --------------------------------------------------------------------------------------------- the shots
const SHOTS = [];
const shot = (t0, t1, look, f) => SHOTS.push({ t0, t1, look, f });

// 0.00 — 2.57 : GOLD MACRO. A mosquito lands on a sleeping arm by candlelight and bites on the knocks.
shot(0, 2.571, 'opening', (ctx, t) => {
    const u = t;
    ctx.fillStyle = '#120a06'; ctx.fillRect(0, 0, W, H);
    // the room behind, deep out of focus (home night), candle bokeh
    drawSet(ctx, 'home_night', V(980 + u * 20, 1000, 2.2), { blurAll: 26, skip: [] });
    overlay(ctx, '#2a1408', 0.45, 'multiply');
    for (let i = 0; i < 7; i++) { const bx = 120 + i * 150 + Math.sin(i * 3) * 60, by = 380 + Math.cos(i * 2.3) * 200; glow(ctx, bx - u * 14, by, 70 + i * 9, i % 2 ? '#ffb050' : '#ff8a30', 0.22); }
    candle(ctx, 860 - u * 10, 760, 3.2, t, { glow: 1.6, ga: 0.9 });
    // the arm: warm skin landscape, slanted, with fine hairs and pores
    const sy = 1270 + Math.sin(u * 1.3) * 6;
    ctx.save(); ctx.translate(0, sy); ctx.rotate(-0.06);
    ctx.fillStyle = lg(ctx, 0, -40, 0, 700, [[0, '#f0b882'], [0.12, '#d8946a'], [0.6, '#a8603e'], [1, '#4a2216']]); ctx.beginPath(); ctx.moveTo(-100, 0); ctx.bezierCurveTo(300, -40, 700, -30, 1200, 10); ctx.lineTo(1200, 800); ctx.lineTo(-100, 800); ctx.fill();
    ctx.save(); ctx.clip(); mottleArea(ctx, -100, -60, 1300, 900, 0.25, 'multiply', 'mottle', 1.5);
    for (let i = 0; i < 160; i++) { const hx = hash(i * 1.7) * 1300 - 100, hy = hash(i * 3.9) * 600; ctx.fillStyle = 'rgba(110,50,30,0.25)'; ctx.beginPath(); ctx.arc(hx, hy, 1.5 + hash(i) * 1.5, 0, TAU); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(70,35,20,0.5)'; ctx.lineWidth = 2; for (let i = 0; i < 40; i++) { const hx = hash(i * 9.1) * 1200, hy = -20 + hash(i * 4.4) * 30; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(hx + 20, hy - 30, hx + 46, hy - 40 - hash(i) * 20); ctx.stroke(); }
    // rim of candlelight on the skin's edge
    ctx.strokeStyle = 'rgba(255,210,150,0.6)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-100, 0); ctx.bezierCurveTo(300, -40, 700, -30, 1200, 10); ctx.stroke();
    ctx.restore();
    // landing: descends 0 → 0.9, legs touch, then bites on the knocks (1.5, 1.61), feeds until 2.57
    const land = easeOut(span(u, 0.0, 0.95), 3), k1 = hit('knock', t, 0.1);
    const mx = 520 + (1 - land) * 260, my = lerp(380, 1105, land) + Math.sin(u * 30) * (1 - land) * 10 + k1 * 14;
    const biting = u > 1.45;
    const blood = smooth(span(u, 1.6, 2.5)) * 0.85;
    const res = mosquito(ctx, mx, my, 760, { t, pose: biting ? 'bite' : land < 0.98 ? 'fly' : 'stand', blood, tilt: biting ? 0.22 + k1 * 0.05 : 0.08, rim: '#ffd890', groundY: biting ? 36 : 40, pierce: span(u, 1.5, 1.7), detail: 1, dir: 1 });
    // tiny swelling and a bead of light at the bite
    if (biting) glow(ctx, res.tip[0], res.tip[1], 70, '#ff6040', 0.25 * span(u, 1.55, 1.9));
    // a breath of the sleeper: the arm's dust motes
    dust(ctx, t, 30, '255,220,170', 0.5);
    caption(ctx, ['1793.'], t, 0.1, 1.28, { fs: 76, y: 1650 });
    caption(ctx, ['A tiny mosquito', 'terrorized an entire city.'], t, 1.56, 4.28, { fs: 64, y: 1640 });
});
// 2.57 — 3.43 : it lifts off (beat) — the camera rises with it toward the window
shot(2.571, 3.429, 'opening', (ctx, t) => {
    const u = t - 2.571, k = easeIn(span(u, 0, 0.86), 2);
    drawSet(ctx, 'home_night', V(1170, lerp(1050, 760, k), lerp(2.6, 3.2, k)), { blurAll: lerp(10, 22, k) });
    overlay(ctx, '#2a1408', 0.35, 'multiply');
    candle(ctx, 300, 1400 + k * 500, 3.6, t, { glow: 1.5 });
    const y = lerp(1300, 600, k), x = 520 + Math.sin(u * 8) * 40 + k * 160;
    mosquito(ctx, x, y, lerp(640, 520, k), { t, pose: 'fly', blood: 0.85, tilt: -0.35, rim: '#ffd890', dir: 1, detail: 1 });
    caption(ctx, ['A tiny mosquito', 'terrorized an entire city.'], t, 1.56, 4.28, { fs: 64, y: 1640 });
    flash(ctx, span(u, 0.7, 0.86) * 0.7, '#ffd080');
});
// 3.43 — 5.14 : CANNON DROP — the city reveal in gold; the mosquito crosses big, then the city below
shot(3.429, 5.143, 'opening', (ctx, t) => {
    const u = t - 3.429, k = easeOut(span(u, 0, 1.7), 2);
    const v = shakeV(V(675, lerp(1250, 1180, k), lerp(1.35, 1.2, k)), hit('kick', t, 0.12) * 10 + hit('cannon', t, 0.3) * 26, t);
    drawSet(ctx, 'skyline_gold', v);
    // chimney smoke and gulls
    for (let i = 0; i < 4; i++) smoke(ctx, 180 + i * 260, 1000 - (i % 2) * 40, t + i, { s: 0.6, n: 7, color: '#5a3a2a', a: 0.25, rise: 300 });
    const fx = lerp(-200, 1400, span(u, 0.0, 1.5));
    mosquito(ctx, fx, 520 + Math.sin(u * 5) * 30, lerp(900, 1100, span(u, 0, 1.5)), { t, pose: 'fly', dir: 1, tilt: -0.1, blood: 0.85, rim: '#ffc060' });
    title(ctx, 'PHILADELPHIA · 1793', t, 3.6, 5.0, { fs: 52, y: 330, color: '#ffe2a0', spacing: 6 });
    caption(ctx, ['A tiny mosquito', 'terrorized an entire city.'], t, 1.56, 4.28, { fs: 64, y: 1640 });
    flash(ctx, hit('cannon', t, 0.25) * 0.8, '#ffd080');
});
// 5.14 — 6.86 : THE WHARF — Thomas rolls a barrel down the planks; Mary comes running with his lunch
shot(5.143, 6.857, 'day', (ctx, t) => {
    const u = t - 5.143, set = 'wharf_day';
    const v = lerpV(frameOn(set, -1.0, 5.2, 0.5, 0.86, T, -60), frameOn(set, -0.4, 5.2, 0.56, 0.86, T, -40), ease(span(u, 0, 1.7)));
    drawSet(ctx, set, v, { blur: { far: 3 }, between: { wharf: () => {
        // background bustle: dock workers carrying sacks far down the wharf
        for (let i = 0; i < 4; i++) { const C = towns[i]; actor(ctx, set, v, C, mergeP(walk(C, t + i, { dir: i % 2 ? 1 : -1, stride: 0.3 }), {}), -3 + i * 1.3 + (i % 2 ? 1 : -1) * u * 0.9, 16 + i * 4, LT.day, t, { blur: 1.5, contactA: 0.3 }); }
        // Mary runs in from the left, waving, a basket on her arm
        const mx = lerp(-4.2, -2.1, ease(span(u, 0.2, 1.5)));
        actor(ctx, set, v, MY, mergeP(walk(MY, t, { dir: 1, stride: 0.45, per: BEAT, urgency: 1.6 }), { b: 0.7, armR: { hand: [40, -280 + Math.sin(t * 12) * 30], pose: 'open' }, armL: { hand: [30, 120], prop: (c, w) => basket(c, w[0], w[1] + 70, 0.8, { goods: 'bread', seed: 4 }) }, head: { ex: E('joy') } }), mx, 6.4, LT.day, t);
        // Thomas: bent over, both hands on the rolling barrel, a step on every beat
        const tx = lerp(-1.6, -0.2, ease(span(u, 0, 1.7)));
        const bp = P3(META[set].cam, tx + 0.95, 0, 5.0), bs = toScreen(v, bp);
        const look = u > 1.0 ? smooth(span(u, 1.0, 1.4)) : 0;
        actor(ctx, set, v, T, mergeP(walk(T, t, { dir: 1, stride: 0.3 }), { lean: 0.32, armL: { hand: [190, 200], pose: 'flat' }, armR: { hand: [230, 170], pose: 'flat' }, head: { ex: E(look > 0.5 ? 'smile' : 'determined'), yaw: lerp(0.4, -0.5, look) } }), tx, 5.2, LT.day, t);
        barrel(ctx, bs[0], bs[1], bs[2] * 1100 / 5.0 / 84 * 0.9, { lying: true, rot: 0, seed: 12, color: '#8a5a32' });
    } } });
    caption(ctx, ['The busiest port in America.'], t, 5.3, 8.4);
});
// 6.86 — 8.57 : THE MARKET — Hannah buys apples, laughing with the market woman
shot(6.857, 8.571, 'day', (ctx, t) => {
    const u = t - 6.857, set = 'market_day';
    const v = lerpV(frameOn(set, -1.0, 4.2, 0.62, 0.95, HN, 120), frameOn(set, -1.1, 4.2, 0.7, 0.98, HN, 140), ease(span(u, 0, 1.7)));
    drawSet(ctx, set, v, { blur: { far: 4 }, between: { shed: () => {
        for (let i = 0; i < 6; i++) { const C = towns[4 + i]; const dir = i % 2 ? 1 : -1; actor(ctx, set, v, C, walk(C, t + i * 0.7, { dir: 0, b: dir * 0.1, stride: 0.25 }), (i % 3 - 1) * 1.2, 9 + i * 3 - u * dir * 1.2, LT.day, t, { blur: 2.5 }); }
        // the market woman behind the stall (right), offering apples
        const mw = towns[14];
        actor(ctx, set, v, mw, mergeP(idle(mw, t), { b: -0.6, armR: { hand: [-150, -40 - Math.sin(u * 3) * 20], pose: 'cup', front: true }, head: { ex: E('laugh'), yaw: -0.4 } }), 1.6, 5.4, LT.day, t);
        // Hannah: hands an coin across at the knock (8.36), takes the apple
        const give = hit('knock', t, 0.2);
        actor(ctx, set, v, HN, mergeP(idle(HN, t), { b: 0.55, armR: { hand: [200 + give * 40, -60], pose: 'open', front: true }, armL: { hand: [60, 110], prop: (c, w) => basket(c, w[0] + 10, w[1] + 80, 0.9, { goods: 'apples', seed: 7 }) }, head: { ex: E(u > 0.9 ? 'laugh' : 'smile'), yaw: 0.35, nod: Math.sin(u * 6) * 0.03 } }), -1.0, 4.2, LT.day, t);
    } } });
    caption(ctx, ['The busiest port in America.'], t, 5.3, 8.4);
});
// 8.57 — 10.29 : THE RAIN BARREL — larvae wriggle; a mosquito hatches from the water (motif 9.86)
shot(8.571, 10.286, 'day', (ctx, t) => {
    const u = t - 8.571;
    drawSet(ctx, 'street_day', V(lerp(380, 400, u / 1.7), 1960, 3.4), { blurAll: 18 });
    // the water surface (top-down ellipse filling the frame), wood rim
    const cx = W / 2, cy = 1050, rx = 640, ry = 520;
    ctx.save(); ctx.fillStyle = '#4a3020'; ctx.beginPath(); ctx.ellipse(cx, cy, rx + 60, ry + 60, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; ctx.strokeStyle = i % 2 ? '#3a2418' : '#5a3a26'; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(cx, cy, rx + 30, ry + 30, 0, a, a + TAU / 40); ctx.stroke(); }
    ctx.fillStyle = '#16201e'; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.fill(); ctx.clip();
    ctx.fillStyle = rg(ctx, cx - 200, cy - 250, 10, 700, [[0, 'rgba(160,190,200,0.45)'], [0.5, 'rgba(60,90,90,0.2)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H);
    // sky reflection with clouds drifting
    for (let i = 0; i < 4; i++) soft(ctx, cx - 300 + i * 200 + u * 20, cy - 200 + i * 90, 160, 60, '#c8d4d8', 0.18, 'screen');
    // larvae: comma shapes hanging from the surface, wriggling
    for (let i = 0; i < 18; i++) {
        const lx = cx + (hash(i * 3.3) - 0.5) * rx * 1.6, ly = cy + (hash(i * 7.1) - 0.5) * ry * 1.5, ph = t * 9 + i, s = 1 + hash(i) * 0.6;
        ctx.save(); ctx.translate(lx, ly + Math.sin(ph * 0.3) * 10); ctx.rotate(Math.sin(ph) * 0.5 + i);
        ctx.strokeStyle = 'rgba(30,30,28,0.85)'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14 * s * Math.sin(ph), 26 * s, 0, 50 * s); ctx.stroke();
        ctx.fillStyle = 'rgba(40,38,34,0.95)'; ctx.beginPath(); ctx.ellipse(0, 54 * s, 8 * s, 7 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
    // ripples from each knock and the hatch
    for (const e of [8.36, 9.86]) { const d = t - e; if (d > 0 && d < 1.5) { ctx.strokeStyle = `rgba(220,230,235,${0.5 * (1 - d / 1.5)})`; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(cx + 80, cy + 60, (d * 300 - k * 40), (d * 300 - k * 40) * 0.8, 0, 0, TAU); ctx.stroke(); } } }
    ctx.restore();
    // the hatching adult: emerges from its pupal case on the motif and rises toward camera
    const e = span(u, 1.2, 1.7);
    if (u > 1.0) { const s = lerp(120, 560, easeIn(e, 2)); mosquito(ctx, cx + 80 + e * 120, cy + 60 - easeIn(e, 2) * 600, s, { t, pose: e > 0.05 ? 'fly' : 'stand', dir: -1, tilt: -0.3, detail: 1, rim: '#e0f0ff' }); }
    vignette(ctx, 0.5);
    caption(ctx, ['Ships brought a hidden passenger.'], t, 8.62, 11.5);
});
// 10.29 — 12.0 : LAYERS — the swarm finds the street; Thomas slaps his neck on the clap
shot(10.286, 12.0, 'day', (ctx, t) => {
    const u = t - 10.286, set = 'street_day';
    const v = lerpV(frameOn(set, -1.2, 4.6, 0.55, 0.9, T, 60), frameOn(set, -1.2, 4.6, 0.66, 0.97, T, 60), ease(span(u, 0, 1.7)));
    const sl = hit('clap', t, 0.18);
    drawSet(ctx, set, v, { blur: { far: 2, street: 1.2 }, between: { street: () => {
        for (let i = 0; i < 3; i++) { const C = towns[10 + i]; actor(ctx, set, v, C, mergeP(walk(C, t + i, { dir: i % 2 ? 1 : -1, stride: 0.3 }), { armR: { hand: [60 + Math.sin(t * 14 + i) * 40, -200], pose: 'open' } }), 1.5 + i * 1.2 + (i % 2 ? 1 : -1) * u, 10 + i * 4, LT.day, t, { blur: 2 }); }
        actor(ctx, set, v, T, mergeP(idle(T, t), { b: 0.35, armR: { hand: sl > 0.05 || u > 1.1 ? [-30, -250] : [60, 120], pose: 'flat', front: true }, armL: { hand: [-40 + Math.sin(t * 16) * 30, -160 + Math.cos(t * 17) * 20], pose: 'open' }, head: { ex: E(sl > 0.3 ? 'pain' : 'doubt'), yaw: 0.3 + sl * 0.3, roll: sl * 0.15 } }), -1.2, 4.6, LT.day, t);
    } } });
    swarm(ctx, 520, 760, 22, 320, 7, t, { seed: 3 });
    if (sl > 0.02) { ctx.save(); ctx.globalAlpha = sl; ctx.strokeStyle = '#fff8e0'; ctx.lineWidth = 4; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * 60, 720 + Math.sin(a) * 60); ctx.lineTo(540 + Math.cos(a) * 110, 720 + Math.sin(a) * 110); ctx.stroke(); } ctx.restore(); }
    caption(ctx, ['Ships brought a hidden passenger.'], t, 8.62, 11.5);
});
// 12.0 — 13.71 : FIRST SYMPTOMS — at his shop door, Thomas wipes his brow; the street swims
shot(12.0, 13.714, 'sick', (ctx, t) => {
    const u = t - 12.0, set = 'street_day';
    const sway = Math.sin(u * 2.2) * 0.04;
    const v = lerpV(frameOn(set, -3.9, 2.6, 1.3, 1.45, T, 20), frameOn(set, -3.9, 2.6, 1.45, 1.55, T, 10), ease(span(u, 0, 1.7)));
    v.r = sway * 0.4;
    drawSet(ctx, set, v, { blur: { far: 5, street: 4 + Math.sin(u * 3) * 2, near: 6 }, between: { street: () => {
        actor(ctx, set, v, T, mergeP(idle(T, t, { rate: 1.6 }), { b: 0.15, lean: sway, armR: { hand: [-40 + span(u, 0.3, 0.9) * 40, -330 + Math.sin(u * 3) * 10], pose: 'flat', front: true }, head: { ex: E('exhausted', { sick: 0.25, sweat: 0.9, flush: 0.5 }), yaw: 0.1, pitch: 0.08, roll: sway } }), -3.9, 2.6, LT.day, t);
    } } });
    // heat shimmer: a soft yellow-green bloom pulsing on the kicks
    flash(ctx, 0.05 + hit('kick', t, 0.2) * 0.06, '#d8d070');
    caption(ctx, ['Then the fever began.'], t, 12.05, 15.0);
});
// 13.71 — 15.43 : SUPPER — the family at table; Thomas's spoon falls (knock 15.0); his hand trembles
shot(13.714, 15.429, 'sick', (ctx, t) => {
    const u = t - 13.714, set = 'home_day';
    if (u < 1.0) {
        const v = lerpV(V(820, 1080, 1.55), V(840, 1060, 1.65), ease(span(u, 0, 1)));
        drawSet(ctx, set, v, { between: { room: () => {
            actor(ctx, set, v, MY, mergeP(idle(MY, t), { sit: 1, b: 0.2, armR: { hand: [120, -10], pose: 'grip' }, head: { ex: E('smile'), yaw: 0.4 } }), 0.25, 4.25, LT.day, t);
            actor(ctx, set, v, HN, mergeP(idle(HN, t), { sit: 1, b: -0.15, armL: { hand: [-80, 20], pose: 'relax' }, head: { ex: E('worry'), yaw: 0.5 } }), 1.25, 4.75, LT.day, t);
            actor(ctx, set, v, T, mergeP(idle(T, t, { rate: 1.5 }), { sit: 1, b: -0.6, lean: 0.12, armL: { hand: [-150, 40 + Math.sin(t * 30) * 6], pose: 'grip' }, head: { ex: E('exhausted', { sick: 0.35, sweat: 0.8 }), yaw: -0.4, pitch: 0.15 } }), 2.25, 3.95, LT.day, t);
        } } });
    } else {
        // ECU: the trembling hand, the spoon slipping and falling on the knock
        drawSet(ctx, set, V(1020, 1080, 5.0), { blurAll: 22 });
        overlay(ctx, '#3a2a1a', 0.25, 'multiply');
        ctx.fillStyle = '#d8ccb4'; ctx.fillRect(0, 1180, W, 800); mottleArea(ctx, 0, 1180, W, 800, 0.3, 'multiply', 'weave');
        ctx.fillStyle = '#e8e0d0'; ctx.beginPath(); ctx.ellipse(380, 1330, 260, 70, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#8a5a2a'; ctx.beginPath(); ctx.ellipse(380, 1320, 190, 45, 0, 0, TAU); ctx.fill();
        const tr = Math.sin(t * 40) * 6 + Math.sin(t * 27) * 4;
        const drop = span(t, 15.0, 15.35);
        const hx = 640 + tr, hy = 1030 + tr * 0.5;
        // spoon: in the fingers, then falls and clatters
        const spx = hx - 90 + drop * 40, spy = hy + 60 + easeIn(drop, 2) * 280, sa = -0.6 + drop * 1.8;
        ctx.save(); ctx.translate(spx, spy); ctx.rotate(sa); ctx.fillStyle = '#b8b0a0'; ctx.fillRect(-160, -6, 160, 12); ctx.beginPath(); ctx.ellipse(-180, 0, 34, 22, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-150, -4, 120, 3); ctx.restore();
        bigHand(ctx, hx, hy, Math.PI * 0.82, 230, drop > 0.1 ? 'open' : 'grip', T, LT.day, t, { sick: 0.35, sleeve: '#ece3d0', tremble: 1, mirror: 1 });
        if (drop > 0.95) { const d = t - 15.35; ctx.strokeStyle = `rgba(255,240,200,${0.6 * Math.exp(-d * 5)})`; ctx.lineWidth = 4; for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.2 + i * 0.12); ctx.beginPath(); ctx.moveTo(500 + Math.cos(a) * 40, 1380 + Math.sin(a) * 40); ctx.lineTo(500 + Math.cos(a) * 90, 1380 + Math.sin(a) * 90); ctx.stroke(); } }
    }
    caption(ctx, ['Then the fever began.'], t, 12.05, 15.0);
});
// 15.43 — 17.14 : THE BEDSIDE — night; Thomas's eyes have turned yellow; Hannah's hand on his brow
shot(15.429, 17.143, 'sick', (ctx, t) => {
    const u = t - 15.429;
    drawSet(ctx, 'home_night', V(700, 1100, 3.0 + u * 0.12), { blurAll: 14 });
    candle(ctx, 920, 1380, 3.0, t, { glow: 1.4 });
    const s = 700 + u * 50, hx = 470, hy = 900;
    bedPatient(ctx, hx, hy, s, T, E('fever', { sick: 0.85, sweat: 1, lid: 0.45, gx: 0.3, gy: -0.2 }), LT.candle, t, { dir: 1, roll: -1.35, breathRate: 4 });
    // Hannah's hand comes in from the top and rests on his brow (on the beat)
    const k = easeOut(span(u, 0.25, 0.9), 3);
    bigHand(ctx, lerp(900, 560, k), lerp(-100, 560, k), Math.PI * 0.72, 210, 'relax', HN, LT.candle, t, { sleeve: '#3e5e8e', view: 'back' });
    caption(ctx, ['Skin and eyes turned yellow.'], t, 15.5, 18.5);
});
// 17.14 — 19.0 : THE JIG — Mary runs down the street for the doctor; he strides back with his bag
shot(17.143, 19.0, 'day', (ctx, t) => {
    const u = t - 17.143, set = 'street_day';
    const v = lerpV(frameOn(set, 0.4, 7.5, 0.4, 0.82, DR, -120), frameOn(set, 0.0, 6.2, 0.48, 0.86, DR, -80), ease(span(u, 0, 1.86)));
    drawSet(ctx, set, v, { blur: { far: 2 }, between: { street: () => {
        for (let i = 0; i < 4; i++) { const C = towns[15 + i]; actor(ctx, set, v, C, mergeP(idle(C, t + i), { b: (i % 2 ? 1 : -1) * 0.5, head: { ex: E('worry'), yaw: -0.4 } }), -3.6 + (i % 2) * 0.4, 9 + i * 3, LT.day, t, { blur: 1.5 }); }
        actor(ctx, set, v, DR, mergeP(walk(DR, t, { dir: -1, stride: 0.42, urgency: 1.4 }), { b: -0.3, armR: { prop: (c, w) => { c.fillStyle = '#2a1a12'; c.beginPath(); c.roundRect(w[0] - 70, w[1] + 10, 140, 90, 12); c.fill(); c.fillStyle = '#8a7a5a'; c.fillRect(w[0] - 70, w[1] + 30, 140, 6); } }, head: { ex: E('determined'), yaw: -0.2 } }), lerp(1.4, 0.2, u / 1.86), lerp(9, 6.6, u / 1.86), LT.day, t);
        actor(ctx, set, v, MY, mergeP(walk(MY, t, { dir: -1, stride: 0.5, per: BEAT, urgency: 2 }), { b: -0.5, armL: { hand: [-140, -260], pose: 'point' }, head: { ex: E('fear'), yaw: 0.6 } }), lerp(0.0, -1.4, u / 1.86), lerp(6.3, 5.3, u / 1.86), LT.day, t);
    } } });
    caption(ctx, ['Doctors rushed from house to house.'], t, 18.5, 21.0);
});
// 19.0 — 20.57 : OVER THE SHOULDER — the doctor examines Thomas; Hannah clutches her apron
shot(19.0, 20.571, 'sick', (ctx, t) => {
    const u = t - 19.0, set = 'home_night';
    drawSet(ctx, set, V(560, 1180, 2.4 + u * 0.08), { blurAll: 10 });
    candle(ctx, 1000, 1500, 2.6, t, { glow: 1.3 });
    bedPatient(ctx, 420, 1180, 420, T, E('fever', { sick: 0.85, lid: 0.6, sweat: 1 }), LT.candle, t, { dir: 1, roll: -1.35, breathRate: 4.5 });
    // Hannah behind, frightened
    figure(ctx, HN, mergeP(idle(HN, t, { rate: 1.6 }), { x: 860, y: 2050, s: 1.25, b: -0.4, armR: { hand: [-60, 80], pose: 'fist', front: true }, armL: { hand: [60, 60], pose: 'grip', front: true }, head: { ex: E('fear'), yaw: -0.5 } }), LT.candle, t, { blur: 2.5 });
    // the doctor's back/shoulder in the foreground (OTS), reaching with a hand to the wrist
    figure(ctx, DR, mergeP(idle(DR, t), { x: 180, y: 2900, s: 2.4, b: 0.85, lean: 0.12, armR: { hand: [420, 40], pose: 'grip', front: true }, head: { ex: E('stern'), yaw: 0.9, pitch: 0.2 } }), LT.candle, t);
    caption(ctx, ['Doctors rushed from house to house.'], t, 18.5, 21.0);
});
// 20.57 — 22.07 : CANNON — tar fires and a cannon shot in the dusk street
shot(20.571, 22.071, 'sick', (ctx, t) => {
    const u = t - 20.571, set = 'street_dusk';
    const v = shakeV(lerpV(V(700, 1450, 1.2), V(690, 1430, 1.3), ease(span(u, 0, 1.5))), hit('cannon', t, 0.4) * 34 + hit('kick', t, 0.1) * 6, t, 4);
    drawSet(ctx, set, v, { between: { street: () => {
        for (const [X, Z, sd] of [[-2.8, 6, 1], [3.5, 10, 2], [-2.6, 16, 3], [3.2, 26, 4]]) { const p = toScreen(v, P3(META[set].cam, X, 0, Z)); const s = p[2] * 1100 / Z / 180; barrel(ctx, p[0], p[1], s * 1.2, { seed: sd, color: '#3a2418' }); fire(ctx, p[0], p[1] - 84 * s * 1.2, s * 1.4, t, { seed: sd }); }
        for (let i = 0; i < 3; i++) { const C = towns[19 + i]; actor(ctx, set, v, C, mergeP(walk(C, t + i, { dir: i % 2 ? 1 : -1 }), { head: { ex: E('fear') }, armR: { hand: [40, -230], pose: 'flat' } }), -1 + i * 1.4 + (i % 2 ? u : -u) * 0.8, 8 + i * 2, LT.dusk, t, { blur: 1 }); }
    } } });
    // the cannon's muzzle flash + smoke burst at the far end of the street
    const c = since('cannon', t);
    if (c < 1.2) { const p = toScreen(v, P3(META[set].cam, 1, 1, 30)); glow(ctx, p[0], p[1], 600 * Math.exp(-c * 3), '#ffe0a0', 0.9 * Math.exp(-c * 4)); smoke(ctx, p[0], p[1], t, { s: 2 + c * 2, n: 12, color: '#8a7a70', a: 0.6 * (1 - c / 1.2), rise: 200 }); }
    flash(ctx, hit('cannon', t, 0.18) * 0.7, '#ffd890');
    caption(ctx, ['Cannons were fired to “clean” the air.'], t, 21.1, 24.0, { fs: 56 });
});
// 22.07 — 24.0 : BLOODLETTING — the lancet on the knock; Hannah turns away
shot(22.071, 24.0, 'sick', (ctx, t) => {
    const u = t - 22.071;
    if (u < 1.05) {
        drawSet(ctx, 'home_night', V(400, 1500, 4.2), { blurAll: 20 });
        candle(ctx, 880, 300, 3.4, t, { glow: 1.8 });
        // Thomas's forearm on the quilt, the doctor's hand with the lancet, the basin below
        ctx.fillStyle = '#7a2a24'; ctx.fillRect(0, 1250, W, 700); mottleArea(ctx, 0, 1250, W, 700, 0.3, 'multiply', 'weave');
        bigHand(ctx, 860, 1180, Math.PI * 0.08, 260, 'relax', T, LT.candle, t, { sick: 0.85, view: 'palm', mirror: -1 });
        const k = easeOut(span(u, 0, 0.6), 3), cut = t > 22.07 + 0.55;
        bigHand(ctx, lerp(900, 560, k), lerp(500, 900, k), Math.PI * 0.62, 220, 'grip', DR, LT.candle, t, { sleeve: '#22201f', prop: null });
        ctx.save(); ctx.translate(lerp(900, 560, k) - 60, lerp(500, 900, k) + 120); ctx.rotate(0.5); ctx.fillStyle = '#d8d8e0'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, 0); ctx.lineTo(8, 90); ctx.fill(); ctx.restore();
        if (cut) { const d = t - 22.62; ctx.strokeStyle = '#8a0a08'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(520, 1180); ctx.quadraticCurveTo(500, 1240 + d * 60, 470, 1260 + d * 260); ctx.stroke(); }
        ctx.fillStyle = '#b8b4a8'; ctx.beginPath(); ctx.ellipse(420, 1800, 300, 80, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#5a0a0a'; ctx.beginPath(); ctx.ellipse(420, 1800, 220, 50, 0, 0, TAU); ctx.fill();
    } else {
        drawSet(ctx, 'home_night', V(1000, 1000, 2.6), { blurAll: 12 });
        candle(ctx, 300, 1500, 3, t, { glow: 1.5 });
        figure(ctx, HN, mergeP(idle(HN, t, { rate: 2 }), { x: 560, y: 2700, s: 2.3, b: 0.5, armL: { hand: [200, -380], pose: 'flat', front: true }, armR: { hand: [160, -300], pose: 'relax', front: true }, head: { ex: E('grief'), yaw: 0.7, pitch: 0.2 } }), LT.candle, t);
    }
    caption(ctx, ['Cannons were fired to “clean” the air.'], t, 21.1, 24.0, { fs: 56 });
});
// 24.0 — 27.43 : NO ONE KNEW — the doctor at the table by one candle, doubting; rack focus to the mosquito on the candlestick
shot(24.0, 27.429, 'hospital', (ctx, t) => {
    const u = t - 24.0, rack = smooth(span(u, 1.8, 2.6));
    drawSet(ctx, 'home_night', V(930, 1040, 2.8), { blurAll: 16 });
    overlay(ctx, '#0a0a18', 0.35, 'multiply');
    // the doctor, mid-shot, with a book of notes
    figure(ctx, DR, mergeP(idle(DR, t, { rate: 0.7 }), { x: 640, y: 2450, s: 2.05, b: -0.25, sit: 1, armR: { hand: [-120, -330 + Math.sin(u) * 10], pose: 'relax', front: true }, head: { ex: E('doubt'), yaw: -0.25, pitch: 0.1, roll: -0.08 + Math.sin(u * 0.8) * 0.04 } }), LT.candle, t, { blur: rack * 9 });
    // foreground candlestick + candle (left), mosquito resting on the brass (motif 27.0 makes it twitch)
    ctx.save(); if (rack < 0.5) ctx.filter = `blur(${(1 - rack * 2) * 8}px)`;
    ctx.fillStyle = lg(ctx, 120, 0, 300, 0, [[0, '#8a6a2a'], [0.4, '#e8c070'], [1, '#5a3a10']]); ctx.fillRect(170, 980, 80, 1000); ctx.beginPath(); ctx.ellipse(210, 1980, 200, 50, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(210, 990, 110, 24, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#efe6cc'; ctx.fillRect(176, 620, 68, 370);
    ctx.restore();
    candle(ctx, 210, 622, 4.0, t, { glow: 1.6 });
    ctx.save(); if (rack < 0.5) ctx.filter = `blur(${(1 - rack * 2) * 6}px)`; mosquito(ctx, 290, 1300 + hit('mosquito', t, 0.15) * -10, 260, { t, pose: 'stand', dir: 1, tilt: -1.45, blood: 0.6, rim: '#ffc070', groundY: 30 }); ctx.restore();
    caption(ctx, ['No one knew what caused it.'], t, 24.3, 27.3);
});
// 27.43 — 30.21 : BUSH HILL — the fever hospital; nurses move between the beds
shot(27.429, 30.214, 'hospital', (ctx, t) => {
    const u = t - 27.429, set = 'ward_night';
    const v = lerpV(V(675, 1240, 1.15), V(675, 1210, 1.35), ease(span(u, 0, 2.8)));
    drawSet(ctx, set, v, { between: { ward: () => {
        actor(ctx, set, v, AB, mergeP(walk(AB, t, { dir: 0, b: 0.05, stride: 0.3 }), { armR: { hand: [60, 40], prop: (c, w) => { c.fillStyle = '#b8b4a8'; c.beginPath(); c.ellipse(w[0] - 40, w[1] + 20, 80, 22, 0, 0, TAU); c.fill(); } }, armL: { hand: [-60, 40], pose: 'grip' }, head: { ex: E('exhausted'), yaw: 0.05 } }), 0.4, lerp(9, 7.2, u / 2.8), LT.candle, t);
        actor(ctx, set, v, SA, mergeP(idle(SA, t), { b: -0.6, lean: 0.25, armR: { hand: [-200, 160], pose: 'open' }, head: { ex: E('worry'), yaw: -0.4, pitch: 0.2 } }), -1.6, 5.2, LT.candle, t);
    } } });
    for (const z of META[set].candles) { const p = toScreen(v, P3(META[set].cam, 0, 1.38, z)); candle(ctx, p[0], p[1], p[2] * 1250 / z * 0.004, t, { seed: z, glow: 1.2 }); }
    caption(ctx, ['Hospitals overflowed with the dying.'], t, 27.6, 30.6);
});
// 30.21 — 30.86 : SWARM AT THE WINDOW
shot(30.214, 30.857, 'hospital', (ctx, t) => {
    const u = t - 30.214;
    drawSet(ctx, 'home_night', V(1120, 640, 3.6 + u * 0.4), { blurAll: 2 });
    swarm(ctx, 560, 900, 60, 520, 9 + u * 6, t, { seed: 8 });
    caption(ctx, ['Hospitals overflowed with the dying.'], t, 27.6, 30.6);
});
// 30.86 — 34.29 : THE FEVER BREAKS — close on Thomas; the sweat cools; his eyes open; FREEZE at 33.857
shot(30.857, 34.286, 'hospital', (ctx, t) => {
    const tt = t > 33.857 && t < 34.286 ? 33.857 : t, u = tt - 30.857;
    const k = smooth(span(u, 0.4, 2.6));
    drawSet(ctx, 'home_night', V(700, 1100, 3.2 + u * 0.1), { blurAll: 16 });
    candle(ctx, 920, 1380, 3.0, tt, { glow: 1.4 });
    bedPatient(ctx, 470, 920, 760, T, E(k > 0.6 ? 'hope' : 'exhausted', { sick: lerp(0.8, 0.45, k), sweat: lerp(1, 0.2, k), lid: lerp(1, 0.3, k), blink: u < 1.5 ? 1 : 0 }), LT.candle, tt, { dir: 1, roll: -1.35, breathRate: lerp(4, 1.8, k) });
    // Hannah's face leans in from the right, relief
    if (u > 1.6) { const kk = easeOut(span(u, 1.6, 2.4)); head(ctx, lerp(1300, 900, kk), 560, 620, HN, E('hope', { yaw: -0.5, tear: 0.6 }), LT.candle, { t: tt, detail: 1 }); }
    if (t > 33.857 && t < 34.286) { flash(ctx, 0.08, '#ffffff'); }
    caption(ctx, ['Some seemed to recover…'], t, 31.0, 34.0);
});
// 34.29 — 36.86 : MORNING (B♭ major) — he sits up in the sun; Mary runs in and hugs him
shot(34.286, 36.857, 'hope', (ctx, t) => {
    const u = t - 34.286, set = 'home_morning';
    const v = lerpV(V(560, 1150, 1.7), V(520, 1180, 1.95), ease(span(u, 0, 2.57)));
    drawSet(ctx, set, v, { between: { furn: () => {
        const bed = META[set].bed, p = toScreen(v, P3(META[set].cam, bed.x0 + 0.45, bed.top + 0.05, (bed.z0 + bed.z1) / 2 + 0.6));
        const sitk = easeOut(span(u, 0.1, 1.0));
        figure(ctx, T, mergeP(idle(T, t), { x: p[0] + 40, y: p[1] + 120 * p[2], s: p[2] * 0.62, b: 0.5, sit: 1, hideLegs: true, lean: lerp(-0.6, 0.0, sitk), armR: { hand: u > 1.2 ? [200, -40] : [120, 160], pose: 'open', front: true }, armL: { hand: [-100, 150], pose: 'flat' }, head: { ex: E(u > 1.0 ? 'joy' : 'hope', { sick: 0.3 }), yaw: 0.4 } }), LT.morning, t);
        const mk = easeOut(span(u, 0.8, 1.6));
        if (u > 0.8) figure(ctx, MY, mergeP(walk(MY, t, { dir: -1, stride: 0.5 }), { x: lerp(1200, p[0] + 260, mk), y: p[1] + 300 * p[2], s: p[2] * 0.6, b: -0.6, armR: { hand: [-220, -200], pose: 'open' }, armL: { hand: [-240, -150], pose: 'open' }, head: { ex: E('joy'), yaw: -0.5 } }), LT.morning, t);
    } } });
    dust(ctx, t, 50, '255,230,180', 0.6, [300, 200, 800, 1300]);
    caption(ctx, ['The fever broke. Hope returned.'], t, 34.4, 37.4);
});
// 36.86 — 37.71 : the window: mosquitoes gather on the sill; his smile fades (CU)
shot(36.857, 37.714, 'hope', (ctx, t) => {
    const u = t - 36.857;
    if (u < 0.43) { drawSet(ctx, 'home_morning', V(1140, 700, 4.2), { blurAll: 3 }); for (let i = 0; i < 4; i++) mosquito(ctx, 300 + i * 180, 1120 + (i % 2) * 30, 220, { t: t + i, pose: 'stand', dir: i % 2 ? 1 : -1, groundY: 40, rim: '#ffe0b0' }); }
    else { drawSet(ctx, 'home_morning', V(600, 1000, 3.0), { blurAll: 16 }); head(ctx, 540, 920, 900, T, E('doubt', { sick: 0.35, smile: lerp(0.6, 0, span(u, 0.43, 0.85)), gx: 0.5 }), LT.morning, { t, detail: 1 }); }
    caption(ctx, ['The fever broke. Hope returned.'], t, 34.4, 37.4);
});
// 37.71 — 39.4 : RELAPSE — he falls back convulsing; Hannah screams; yellow highlights
shot(37.714, 39.4, 'relapse', (ctx, t) => {
    const u = t - 37.714, k = hit('kick', t, 0.12);
    const v = shakeV(V(640, 1150, 2.6 + u * 0.3), 6 + k * 18, t, 7);
    drawSet(ctx, 'home_relapse', v, { blurAll: 10 });
    candle(ctx, 960, 1420, 3, t, { glow: 1.6 });
    const shake = Math.sin(t * 38) * 10 * (0.5 + k);
    bedPatient(ctx, 440 + shake, 900, 720, T, E('pain', { sick: 1, sweat: 1, lid: 0.3, gy: -0.6, open: 0.5 }), LT.candle, t, { dir: 1, roll: -1.35 + Math.sin(t * 30) * 0.06, breathRate: 9, breath: 2 });
    if (u > 0.5) { const kk = easeOut(span(u, 0.5, 0.9)); head(ctx, lerp(1400, 860, kk), 1380, 620, HN, E('terror', { yaw: -0.6 }), LT.candle, { t, detail: 1 }); }
    flash(ctx, k * 0.25, '#e8d040');
    caption(ctx, ['Then it came back — worse.'], t, 37.8, 40.8);
});
// 39.4 — 41.14 : DOORS SLAM — shutters bang shut on the kicks down the empty street
shot(39.4, 41.143, 'empty', (ctx, t) => {
    const u = t - 39.4, set = 'street_empty';
    const v = lerpV(V(520, 1150, 1.6), V(600, 1250, 1.35), ease(span(u, 0, 1.74)));
    drawSet(ctx, set, v, { between: { street: () => {
        // neighbours hurry inside
        for (let i = 0; i < 3; i++) { const C = towns[2 + i * 3]; const out = span(u, i * 0.4, i * 0.4 + 0.8); if (out < 1) actor(ctx, set, v, C, mergeP(walk(C, t, { dir: -1, stride: 0.4, urgency: 1.6 }), { head: { ex: E('fear') } }), -2.6 - out * 1.5, 7 + i * 3, LT.cold, t, { alpha: 1 - out }); }
    } } });
    // big foreground shutters slam closed on each kick (three windows, staggered)
    const kicks = BM.ev.kick.filter(k2 => k2 >= 39.4 && k2 < 41.14);
    kicks.slice(0, 4).forEach((kt, i) => {
        const cl = easeIn(span(t, kt - 0.12, kt), 2), x = [80, 700, 160, 760][i], y = [300, 520, 1180, 1300][i], w = 300, h = 420;
        ctx.save(); ctx.globalAlpha = 0.95;
        for (const s of [-1, 1]) { const ang = (1 - cl) * 1.35 * s; ctx.save(); ctx.translate(x + (s < 0 ? 0 : w), y); ctx.transform(Math.cos(ang), 0, 0, 1, 0, 0); ctx.fillStyle = ['#2a3a2e', '#3a2a24'][i % 2]; ctx.fillRect(s < 0 ? 0 : -w / 2, 0, w / 2, h); ctx.fillStyle = 'rgba(0,0,0,0.3)'; for (let p = 0; p < 3; p++) ctx.fillRect((s < 0 ? 0 : -w / 2) + 16, 20 + p * h / 3, w / 2 - 32, h / 3 - 36); ctx.restore(); }
        ctx.restore();
        if (t > kt && t < kt + 0.25) flash(ctx, (1 - (t - kt) / 0.25) * 0.15, '#c8e0e0');
    });
    caption(ctx, ['Then it came back — worse.'], t, 37.8, 40.8);
});
// 41.14 — 45.64 : EXODUS — THE CITY WAS TERRIFIED. Families flee with carts and bundles.
shot(41.143, 45.643, 'empty', (ctx, t) => {
    const u = t - 41.143, set = 'street_dusk';
    const v = lerpV(V(700, 1350, 1.15), V(760, 1400, 1.4), ease(span(u, 0, 4.5)));
    drawSet(ctx, set, v, { between: { street: () => {
        const crowd = [];
        for (let i = 0; i < 14; i++) crowd.push([4 + ((i * 2.7 + u * (1.4 + (i % 3) * 0.3)) % 26), -2.6 + (i % 5) * 1.25, i]);
        crowd.sort((a, b) => b[0] - a[0]);
        for (const [Z, X, i] of crowd) { const C = towns[i % towns.length]; actor(ctx, set, v, C, mergeP(walk(C, t + i * 0.3, { dir: 0, b: 0.0, stride: 0.34, urgency: 1.4 }), { b: Math.PI, armR: { hand: [40, -40], prop: i % 3 === 0 ? (c, w) => sack(c, w[0], w[1] + 60, 0.7, { seed: i }) : null }, head: { ex: E('fear'), yaw: 0 } }), X, 30 - Z, LT.dusk, t, { blur: Z > 18 ? 2 : 0 }); }
        // the Wrens' neighbours' cart loaded with furniture rolls away
        const p = toScreen(v, P3(META[set].cam, 2.6, 0, lerp(7, 14, u / 4.5))); cart(ctx, p[0], p[1], p[2] * 0.7 * 7 / lerp(7, 14, u / 4.5), { seed: 4, rot: -u * 3, load: (c, x, y, s) => { c.fillStyle = '#5a3a24'; c.fillRect(x - 90 * s, y - 90 * s, 120 * s, 90 * s); c.fillStyle = '#8a6a48'; c.fillRect(x + 40 * s, y - 60 * s, 60 * s, 60 * s); c.fillStyle = '#c8b898'; c.beginPath(); c.ellipse(x - 20 * s, y - 100 * s, 70 * s, 30 * s, 0, 0, TAU); c.fill(); } });
    } } });
    title(ctx, 'THE CITY\nWAS TERRIFIED', t, 41.14, 42.95, { fs: 92, y: 560, color: '#f6e0b0' });
    caption(ctx, ['20,000 people fled —', 'even President Washington.'], t, 43.0, 45.6);
});
// 45.64 — 48.86 : SILENCE — the dead cart stops at the Wren door; Mary watches from the window; Hannah in black
shot(45.643, 48.857, 'empty', (ctx, t) => {
    const u = t - 45.643, set = 'street_empty';
    if (u < 1.6) {
        const v = lerpV(V(400, 1500, 1.35), V(430, 1520, 1.5), ease(span(u, 0, 1.6)));
        drawSet(ctx, set, v, { between: { street: () => {
            const p = toScreen(v, P3(META[set].cam, -1.2, 0, lerp(13, 8.5, easeOut(span(u, 0, 1.4)))));
            cart(ctx, p[0], p[1], p[2] * 0.85 * 8 / lerp(13, 8.5, easeOut(span(u, 0, 1.4))), { seed: 9, rot: -u * 2, color: '#2a2420', load: (c, x, y, s) => { for (let i = 0; i < 3; i++) { c.fillStyle = ['#3a2a1e', '#4a3424', '#2e2218'][i]; c.beginPath(); c.moveTo(x - 140 * s, y - i * 30 * s); c.lineTo(x + 110 * s, y - i * 30 * s); c.lineTo(x + 100 * s, y - 28 * s - i * 30 * s); c.lineTo(x - 120 * s, y - 30 * s - i * 30 * s); c.fill(); } } });
            actor(ctx, set, v, AB, mergeP(walk(AB, t, { dir: 0, stride: 0.25 }), { b: 0.3, armR: { hand: [80, -40], pose: 'grip' }, head: { ex: E('grief') } }), 0.4, lerp(13.5, 9.5, easeOut(span(u, 0, 1.4))), LT.cold, t);
        } } });
    } else {
        // Mary at the upstairs window, palm on the glass
        drawSet(ctx, set, V(300, 700, 3.6), { blurAll: 1 });
        ctx.save(); ctx.fillStyle = 'rgba(10,14,20,0.82)'; ctx.fillRect(170, 420, 740, 1060); ctx.restore();
        head(ctx, 540, 900, 560, MY, E('grief', { tear: 1, gy: 0.4 }), LT.cold, { t, detail: 1 });
        bigHand(ctx, 760, 1180, -Math.PI / 2, 170, 'open', MY, LT.cold, t, { view: 'palm', sleeve: '#c0645e' });
        // glass and muntins over her
        ctx.fillStyle = 'rgba(180,200,210,0.12)'; ctx.fillRect(170, 420, 740, 1060);
        ctx.fillStyle = '#d8d4c8'; for (let i = 0; i <= 3; i++) ctx.fillRect(160 + i * 247, 410, 16, 1080); for (let j = 0; j <= 4; j++) ctx.fillRect(160, 410 + j * 268, 760, 16);
        streaks(ctx, 170, 420, 740, 1060, 10, '#a8b8c0', 0.12, R(3), 0.9);
    }
    caption(ctx, ['The streets fell silent.'], t, 45.7, 48.7);
});
// 48.86 — 51.43 : THE GRAVE — Hannah and Mary at the fresh mound at dusk
shot(48.857, 51.429, 'empty', (ctx, t) => {
    const u = t - 48.857, set = 'grave_dusk';
    const v = lerpV(frameOn(set, 0.2, 4.0, 0.42, 0.86, HN, 0), frameOn(set, 0.2, 4.0, 0.5, 0.88, HN, 0), ease(span(u, 0, 2.57)));
    drawSet(ctx, set, v, { between: { ground: () => {
        actor(ctx, set, v, HN, mergeP(idle(HN, t, { rate: 0.6 }), { b: -0.85, lean: 0.08, armR: { hand: [-60, 120], pose: 'relax' }, head: { ex: E('grief'), yaw: -0.5, pitch: 0.25 } }), -0.6, 4.2, LT.dusk, t, { tint: ['#141418', 0.35] });
        actor(ctx, set, v, MY, mergeP(idle(MY, t, { rate: 0.7 }), { b: -0.8, armL: { hand: [-40, 80], pose: 'grip' }, head: { ex: E('sob'), yaw: -0.4, pitch: 0.2 } }), -0.1, 4.0, LT.dusk, t);
    } } });
    caption(ctx, ['Nearly 5,000 died.', 'One in ten people.'], t, 48.9, 51.4);
});
// 51.43 — 54.29 : THE KILLER WAS TINY — gold & black; the mosquito towers over the skyline; beat-cut montage
shot(51.429, 54.286, 'finale', (ctx, t) => {
    const u = t - 51.429, n = stepIdx('kick', t), seg = Math.max(0, n) % 4;
    const v = shakeV(V(675, 1240, 1.25 + u * 0.05), hit('kick', t, 0.1) * 12 + hit('cannon', t, 0.3) * 30, t, 2);
    drawSet(ctx, 'skyline_black', v);
    const s = lerp(1500, 1700, u / 2.86);
    mosquito(ctx, 540, 820 + Math.sin(u * 2) * 20, s, { t, pose: 'fly', dir: seg % 2 ? -1 : 1, blood: 0.9, rim: '#ffc040', tilt: -0.15, detail: 1 });
    // gold edge glow pulse on the kicks
    flash(ctx, hit('kick', t, 0.1) * 0.12, '#ffb030');
    title(ctx, 'THE KILLER\nWAS TINY', t, 51.43, 54.0, { fs: 100, y: 1500, color: '#ffcf60', glow: 'rgba(255,170,40,0.6)' });
    flash(ctx, hit('cannon', t, 0.2) * 0.7, '#ffd080');
});
// 54.29 — 57.64 : the windowsill — the mosquito rests in the gold light; the city beyond
shot(54.286, 57.643, 'finale', (ctx, t) => {
    const u = t - 54.286;
    drawSet(ctx, 'skyline_gold', V(675, 1180 - u * 10, 1.3 + u * 0.05), { blurAll: 10 });
    // the sill (painted wood, worn) across the lower frame
    ctx.fillStyle = lg(ctx, 0, 1300, 0, 1920, [[0, '#6a4a2a'], [0.1, '#3a2614'], [1, '#120a06']]); ctx.fillRect(0, 1330, W, 600);
    ctx.fillStyle = 'rgba(255,200,120,0.5)'; ctx.fillRect(0, 1330, W, 6); mottleArea(ctx, 0, 1330, W, 600, 0.4);
    mosquito(ctx, 560, 1110 + hit('mosquito', t, 0.15) * -8, 920 + u * 30, { t, pose: 'stand', dir: -1, blood: 0.8, rim: '#ffc060', groundY: 26, detail: 1 });
    caption(ctx, ['No one suspected the mosquito.'], t, 54.35, 57.4);
});
// 57.64 — 60 : FINALE — gold and black; the toll; loops back to the opening macro
shot(57.643, 60.01, 'finale', (ctx, t) => {
    const u = t - 57.643;
    ctx.fillStyle = '#050304'; ctx.fillRect(0, 0, W, H);
    drawSet(ctx, 'skyline_black', V(675, 1300, 1.2), { alpha: { sky: 1, city: 1, water: 1 } });
    glow(ctx, 540, 860, 700, '#ffb030', 0.35);
    mosquito(ctx, 540, 820, lerp(700, 560, easeOut(span(u, 0, 2.3))), { t, pose: 'stand', dir: 1, blood: 0.9, rim: '#ffd070', groundY: 36, detail: 1 });
    title(ctx, '1 IN 10\nPHILADELPHIANS DIED', t, 57.64, 60.5, { fs: 74, y: 300, color: '#ffd780' });
    title(ctx, '1793', t, 58.0, 60.5, { fs: 64, y: 1380, color: '#f2d48a', spacing: 10 });
    caption(ctx, ['All from one tiny mosquito.'], t, 57.7, 60.1, { y: 1640 });
    flash(ctx, hit('cannon', t, 0.2) * 0.6, '#ffd080');
});
