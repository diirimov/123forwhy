// shots.js — the film, shot by shot, locked to the soundtrack (times in seconds; see BM / beat map)
// The Wrens (a fictional composite family): Thomas the cooper, his wife Hannah, their daughter Mary.
const T = CAST.thomas, HN = CAST.hannah, MY = CAST.mary, DR = CAST.doctor, AB = CAST.absalom, SA = CAST.sarah;
const LT = {
    day: mkLight({ dx: -0.6, dy: -0.75, rimA: 0.35, rim: '#ffe6b0' }),
    dayR: mkLight({ dx: 0.6, dy: -0.75, rimA: 0.3, rim: '#ffe6b0' }),
    candle: mkLight({ dx: 0.7, dy: -0.4, key: '#ffcf8a', keyA: 0.3, rimA: 0.55, rim: '#ffb060', shadow: '#1a1430' }),
    candleL: mkLight({ dx: -0.7, dy: -0.4, key: '#ffcf8a', keyA: 0.3, rimA: 0.55, rim: '#ffb060', shadow: '#1a1430' }),
    night: mkLight({ dx: -0.5, dy: -0.6, key: '#b8c8e8', rimA: 0.4, rim: '#8ab0e0', shadow: '#141a30' }),
    cold: mkLight({ dx: -0.5, dy: -0.7, key: '#c8d8e8', rimA: 0.35, rim: '#a0c0e0', shadow: '#1a2030' }),
    morning: mkLight({ dx: 0.75, dy: -0.55, key: '#ffe2b0', keyA: 0.32, rimA: 0.75, rim: '#ffd890' }),
    dusk: mkLight({ dx: 0.6, dy: -0.5, key: '#ffb070', keyA: 0.3, rimA: 0.6, rim: '#ff9040', shadow: '#2a1830' }),
};
// frame an actor standing at (X, Z): the figure is hf of the frame tall with the feet at yf; dx shifts the subject on screen
function frameOn(set, X, Z, hf, yf, C = T, dx = 0) {
    const cam = META[set].cam, p = P3(cam, X, 0, Z), figH = cam.f / Z / FIG_PPM * C.h;
    const z = hf * H / figH; return V(p[0] - dx / z, p[1] - (yf * H - H / 2) / z, z);
}
const ease = easeInOut;
const towns = Array.from({ length: 24 }, (_, i) => townie(300 + i * 7));
// a figure placed by screen composition: feet at (x, y), height hpx on screen
function fig(ctx, C, pose, x, y, hpx, L, t, o) { return figure(ctx, C, mergeP(pose, { x, y, s: hpx / C.h }), L, t, o); }
// the doctor's bag
const bag = (c, w) => { c.fillStyle = '#2a1a12'; c.beginPath(); c.roundRect(w[0] - 60, w[1] + 14, 120, 80, 12); c.fill(); c.fillStyle = '#4a3020'; c.fillRect(w[0] - 60, w[1] + 14, 120, 14); c.fillStyle = '#b89a5a'; c.fillRect(w[0] - 8, w[1] + 24, 16, 10); c.strokeStyle = '#1a0e08'; c.lineWidth = 6; c.beginPath(); c.arc(w[0], w[1] + 14, 22, Math.PI, 0); c.stroke(); };
// a basin with water / blood
function basin(ctx, x, y, s, fill = '#5a6a70') {
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(x + 10 * s, y + 30 * s, 330 * s, 70 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, x - 300 * s, 0, x + 300 * s, 0, [[0, '#6a6458'], [0.35, '#c8c0b0'], [0.6, '#9a9284'], [1, '#4a443a']]);
    ctx.beginPath(); ctx.ellipse(x, y, 300 * s, 80 * s, 0, 0, Math.PI); ctx.lineTo(x - 300 * s, y); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y, 300 * s, 80 * s, 0, 0, TAU); ctx.fillStyle = '#d8d0c0'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y + 4 * s, 262 * s, 62 * s, 0, 0, TAU); ctx.fillStyle = fill; ctx.fill();
    ctx.fillStyle = 'rgba(255,240,220,0.35)'; ctx.beginPath(); ctx.ellipse(x - 90 * s, y - 14 * s, 110 * s, 14 * s, -0.05, 0, TAU); ctx.fill(); ctx.restore();
}
// a painted wooden shutter pair (for the slamming shutters)
function shutter(ctx, x, y, w, h, open, color, seed) {
    for (const s of [-1, 1]) {
        const ang = open * 1.35, sx = s < 0 ? x : x + w, ww = w / 2;
        ctx.save(); ctx.translate(sx, y); ctx.transform(Math.cos(ang), s * Math.sin(ang) * 0.18, 0, 1, 0, 0);
        const x0 = s < 0 ? 0 : -ww;
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x0 + 10, 10, ww, h);
        ctx.fillStyle = col(color); ctx.fillRect(x0, 0, ww, h);
        ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, ww, h); ctx.clip(); mottleArea(ctx, x0, 0, ww, h, 0.45, 'multiply', 'mottle', 0.6); streaks(ctx, x0, 0, ww, h, 18, shade(color, -0.3), 0.25, R(seed + s), 0.95); ctx.restore();
        for (let p = 0; p < 3; p++) { const py = 22 + p * (h - 30) / 3, ph = (h - 30) / 3 - 22; ctx.fillStyle = col(shade(color, -0.22)); ctx.fillRect(x0 + 18, py, ww - 36, ph); ctx.fillStyle = col(shade(color, 0.18)); ctx.fillRect(x0 + 18, py, ww - 36, 5); ctx.fillRect(x0 + 18, py, 5, ph); ctx.fillStyle = col(shade(color, -0.45)); ctx.fillRect(x0 + 18, py + ph - 5, ww - 36, 5); }
        ctx.fillStyle = '#1a1614'; for (const hy of [40, h - 60]) { ctx.fillRect(s < 0 ? x0 - 6 : x0 + ww - 60, hy, 66, 14); ctx.beginPath(); ctx.arc(s < 0 ? x0 : x0 + ww, hy + 7, 9, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = 'rgba(20,14,10,0.9)'; ctx.lineWidth = 4; ctx.strokeRect(x0 + 2, 2, ww - 4, h - 4);
        ctx.restore();
    }
}
// a forearm seen as a warm skin landscape for the macro (lit from the candle above)
function macroArm(ctx, t, y0, light = 1) {
    const top = (x) => y0 + Math.pow((x - 560) / 900, 2) * 160 - (x - 540) * 0.07;
    ctx.save();
    // the quilt below, deep out of focus
    blurDraw(ctx, 10, (c) => { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { c.fillStyle = ['#5a1e18', '#3a2a24', '#6a4a24', '#2a1a14'][(i + j) % 4]; c.fillRect(-60 + i * 220, y0 + 380 + j * 200, 220, 200); } }, [0, y0 + 300, W, H - y0 - 300 + 40]);
    // the arm: a cylinder crossing the frame
    ctx.beginPath(); ctx.moveTo(-60, top(-60)); for (let x = -60; x <= 1140; x += 30) ctx.lineTo(x, top(x)); ctx.lineTo(1140, y0 + 380); ctx.bezierCurveTo(700, y0 + 470, 300, y0 + 470, -60, y0 + 430); ctx.closePath();
    ctx.save(); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, y0 - 60, 0, y0 + 470, [[0, '#ffdcb0'], [0.1, '#eeac78'], [0.35, '#cc8458'], [0.7, '#8a4630'], [1, '#2e140c']]); ctx.fillRect(-60, y0 - 200, 1200, 1000);
    for (let i = 0; i < 9; i++) soft(ctx, hash(i * 4.1) * 1100, y0 + 60 + hash(i * 2.3) * 260, 160 + hash(i) * 120, 70, i % 2 ? '#c05a48' : '#e8b088', 0.12, 'source-over');
    mottleArea(ctx, -60, y0 - 200, 1200, 1000, 0.3 * light, 'multiply', 'mottle', 1.4);
    // veins under the skin
    ctx.strokeStyle = 'rgba(70,90,110,0.16)'; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { ctx.lineWidth = 12 - i * 3; ctx.beginPath(); ctx.moveTo(-60, y0 + 150 + i * 60); ctx.bezierCurveTo(300, y0 + 110 + i * 70, 600, y0 + 200 + i * 30, 1140, y0 + 130 + i * 60); ctx.stroke(); }
    // pores, freckles
    for (let i = 0; i < 260; i++) { const hx = hash(i * 1.7) * 1200 - 60, hy = top(hx) + 10 + hash(i * 3.9) * 380; ctx.fillStyle = `rgba(110,50,30,${0.12 + hash(i * 5) * 0.2})`; ctx.beginPath(); ctx.arc(hx, hy, 1.2 + hash(i) * 2.2, 0, TAU); ctx.fill(); }
    // the candle's specular sheen along the top of the arm
    ctx.fillStyle = rg(ctx, 760, y0 + 30, 0, 520, [[0, 'rgba(255,236,200,0.45)'], [1, 'rgba(255,236,200,0)']]); ctx.fillRect(-60, y0 - 100, 1200, 400);
    ctx.restore();
    // fine hairs along the silhouette, lit
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 120; i++) { const hx = hash(i * 9.1) * 1200 - 60, hy = top(hx) + 4 + hash(i * 4.4) * 60, l = 18 + hash(i) * 26; ctx.strokeStyle = hy - top(hx) < 14 ? 'rgba(255,220,170,0.75)' : 'rgba(80,40,24,0.45)'; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(hx + l * 0.5, hy - l * 0.5, hx + l, hy - l * 0.6 - hash(i * 2) * 10); ctx.stroke(); }
    // the nightshirt sleeve, right edge (out of focus, nearer the lens)
    blurDraw(ctx, 7, (c) => {
    c.fillStyle = '#e8dcc4'; c.beginPath(); c.moveTo(900, top(900) - 40); c.bezierCurveTo(960, top(900) - 70, 1080, top(1000) - 80, 1140, top(1100) - 90); c.lineTo(1140, y0 + 520); c.bezierCurveTo(1060, y0 + 470, 990, y0 + 420, 960, y0 + 380); c.bezierCurveTo(930, y0 + 250, 880, y0 + 100, 900, top(900) - 40); c.fill();
    c.save(); c.clip(); mottleArea(c, 880, y0 - 200, 300, 1000, 0.35, 'multiply', 'weave'); for (let i = 0; i < 5; i++) taperCurve(c, [930 + i * 40, top(900) - 30], [950 + i * 30, y0 + 150], [990 + i * 30, y0 + 420], 14, 4, '#8a7458', 0.45); c.fillStyle = lg(c, 880, 0, 1140, 0, [[0, 'rgba(255,220,170,0.4)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(40,20,10,0.5)']]); c.fillRect(860, y0 - 300, 300, 900); c.restore();
    }, [820, 0, 260, H]);
    ctx.restore();
    return top;
}
// --------------------------------------------------------------------------------------------- the shots
const SHOTS = [];
const shot = (t0, t1, look, f) => SHOTS.push({ t0, t1, look, f });

// 0.00 — 2.57 : GOLD MACRO. A mosquito lands on a sleeping arm by candlelight and bites on the knocks.
shot(0, 2.571, 'opening', (ctx, t) => {
    const u = t, push = ease(span(u, 0, 2.57));
    ctx.fillStyle = '#120a06'; ctx.fillRect(0, 0, W, H);
    drawSet(ctx, 'home_night', V(980 + u * 20, 1000, 2.2), { blurAll: 26 });
    overlay(ctx, '#2a1408', 0.45, 'multiply');
    for (let i = 0; i < 8; i++) { const bx = 120 + i * 140 + Math.sin(i * 3) * 60, by = 330 + Math.cos(i * 2.3) * 220; glow(ctx, bx - u * 14, by, 60 + i * 9, i % 2 ? '#ffb050' : '#ff8a30', 0.2); }
    candle(ctx, 860 - u * 10, 740, 3.2, t, { glow: 1.6, ga: 0.9 });
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(1 + push * 0.08, 1 + push * 0.08); ctx.translate(-W / 2, -H / 2);
    const top = macroArm(ctx, t, 1180 + Math.sin(u * 1.3) * 4);
    // landing: descends 0 → 0.95, legs touch, then bites on the knocks (1.5, 1.61), feeds until 2.57
    const land = easeOut(span(u, 0.0, 0.95), 3), k1 = hit('knock', t, 0.1);
    const mx = 640 + (1 - land) * 220, gy = top(600), my = lerp(380, gy - 66, land) + Math.sin(u * 30) * (1 - land) * 10 + k1 * 10;
    const biting = u > 1.45, blood = smooth(span(u, 1.6, 2.5)) * 0.85;
    ctx.save(); ctx.filter = 'blur(14px)'; ctx.fillStyle = `rgba(60,20,8,${0.45 * land})`; ctx.beginPath(); ctx.ellipse(mx - 120, gy + 30, 300, 34, -0.05, 0, TAU); ctx.fill(); ctx.restore();
    const res = mosquito(ctx, mx, my, 680, { t, pose: biting ? 'bite' : land < 0.98 ? 'fly' : 'stand', blood, tilt: biting ? 0.2 + k1 * 0.05 : 0.06, rim: '#ffd890', groundY: biting ? 36 : 40, pierce: span(u, 1.5, 1.7), detail: 1, dir: 1 });
    if (biting && res && res.tip) glow(ctx, res.tip[0], res.tip[1], 70, '#ff6040', 0.25 * span(u, 1.55, 1.9));
    ctx.restore();
    dust(ctx, t, 30, '255,220,170', 0.5);
    caption(ctx, ['1793.'], t, 0.1, 1.28, { fs: 80, y: 1700 });
    caption(ctx, ['A tiny mosquito', 'terrorized an entire city.'], t, 1.56, 4.28, { fs: 64, y: 1660 });
});
// 2.57 — 3.43 : it lifts off (beat), heavy with blood — the camera rises with it into the dark
shot(2.571, 3.429, 'opening', (ctx, t) => {
    const u = t - 2.571, k = easeIn(span(u, 0, 0.86), 2);
    drawSet(ctx, 'home_night', V(1170, lerp(1050, 760, k), lerp(2.6, 3.2, k)), { blurAll: lerp(10, 22, k) });
    overlay(ctx, '#2a1408', 0.35, 'multiply');
    candle(ctx, 300, 1400 + k * 500, 3.6, t, { glow: 1.5 });
    const y = lerp(1250, 620, k), x = 520 + Math.sin(u * 8) * 40 + k * 120;
    mosquito(ctx, x, y, lerp(700, 560, k), { t, pose: 'fly', blood: 0.85, tilt: -0.35, rim: '#ffd890', dir: 1, detail: 1 });
    caption(ctx, ['A tiny mosquito', 'terrorized an entire city.'], t, 1.56, 4.28, { fs: 64, y: 1660 });
    flash(ctx, span(u, 0.7, 0.86) * 0.7, '#ffd080');
});
// 3.43 — 5.14 : CANNON DROP — the city reveal in gold; the mosquito crosses big, then the city below
shot(3.429, 5.143, 'opening', (ctx, t) => {
    const u = t - 3.429, k = easeOut(span(u, 0, 1.7), 2);
    const v = shakeV(V(675, lerp(1250, 1180, k), lerp(1.35, 1.2, k)), hit('kick', t, 0.12) * 10 + hit('cannon', t, 0.3) * 26, t);
    drawSet(ctx, 'skyline_gold', v);
    for (let i = 0; i < 4; i++) smoke(ctx, 180 + i * 260, 1000 - (i % 2) * 40, t + i, { s: 0.6, n: 7, color: '#5a3a2a', a: 0.25, rise: 300 });
    // gulls over the river
    for (let i = 0; i < 5; i++) { const gx = (200 + i * 190 + u * (40 + i * 10)) % 1200, gy = 760 + Math.sin(i * 2) * 120, f = Math.sin(t * 7 + i) * 14; ctx.strokeStyle = 'rgba(40,24,16,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(gx - 26, gy - f); ctx.quadraticCurveTo(gx - 10, gy - 10, gx, gy); ctx.quadraticCurveTo(gx + 10, gy - 10, gx + 26, gy - f); ctx.stroke(); }
    const fx = lerp(-260, 1400, span(u, 0.0, 1.5));
    blurDraw(ctx, 1.5, (c) => mosquito(c, fx, 520 + Math.sin(u * 5) * 30, lerp(900, 1100, span(u, 0, 1.5)), { t, pose: 'fly', dir: 1, tilt: -0.1, blood: 0.85, rim: '#ffc060' }), [0, 0, W, 1100]);
    title(ctx, 'PHILADELPHIA · 1793', t, 3.6, 5.0, { fs: 52, y: 330, color: '#ffe2a0', spacing: 6 });
    caption(ctx, ['A tiny mosquito', 'terrorized an entire city.'], t, 1.56, 4.28, { fs: 64, y: 1660 });
    flash(ctx, hit('cannon', t, 0.25) * 0.8, '#ffd080');
});
// 5.14 — 6.86 : THE WHARF — Thomas rolls a barrel off the ship; Mary runs down the planks with his lunch
shot(5.143, 6.857, 'day', (ctx, t) => {
    const u = t - 5.143, set = 'wharf_day', cam = META[set].cam;
    const v = lerpV(V(640, 1420, 2.0), V(600, 1440, 2.2), ease(span(u, 0, 1.7)));
    drawSet(ctx, set, v, { blur: { far: 1 }, between: { wharf: () => {
        // dockhands far down the wharf carrying sacks
        for (let i = 0; i < 4; i++) { const C = towns[i], Z = 13 + i * 4, X = Xat(set, v, 0.18 + i * 0.16, Z) + (i % 2 ? 1 : -1) * u * 0.6; actor(ctx, set, v, C, mergeP(walk(C, t + i, { dir: i % 2 ? 1 : -1, stride: 0.3 }), { armR: { hand: [-30, -150], prop: i % 2 ? (c, w) => sack(c, w[0], w[1] + 40, 1.6, { seed: i }) : null } }), X, Z, LT.day, t, { blur: 1.2, contactA: 0.3 }); }
        // Mary runs toward her father from the warehouses, waving, basket on her arm
        const mz = lerp(10.5, 7.6, ease(span(u, 0.0, 1.7))), mx = Xat(set, v, lerp(0.16, 0.24, span(u, 0, 1.7)), mz);
        actor(ctx, set, v, MY, mergeP(walk(MY, t, { dir: 0, b: 0.25, stride: 0.45, per: BEAT, urgency: 1.6 }), { armR: { hand: [70, -230 + Math.sin(t * 12) * 26], pose: 'open' }, armL: { hand: [-20, 170], prop: (c, w) => basket(c, w[0], w[1] + 46, 1.5, { goods: 'bread', seed: 4 }) }, head: { ex: E('joy'), yaw: 0.2 } }), mx, mz, LT.day, t);
        // Thomas: bent, both hands on the rolling barrel; turns his head to her on the last beat
        const Z = 5.4, tx = Xat(set, v, lerp(0.36, 0.44, ease(span(u, 0, 1.7))), Z);
        const look = smooth(span(u, 1.0, 1.4)), D = dims(T), s = ppm(set, v, Z) / FIG_PPM;
        const rad = 0.31, bx = tx + 0.62, roll = -(tx / rad);
        const bp = wp(set, v, bx, 0, Z), bs = ppm(set, v, Z) * rad * 2 / 58;
        actor(ctx, set, v, T, mergeP(walk(T, t, { dir: 1, stride: 0.28 }), { lean: 0.42, armL: { hand: [180, 245], pose: 'flat' }, armR: { hand: [215, 215], pose: 'flat' }, head: { ex: E(look > 0.5 ? 'smile' : 'determined'), yaw: lerp(0.4, -0.6, look), pitch: lerp(0.2, 0, look) } }), tx, Z, LT.day, t);
        barrel(ctx, bp[0], bp[1], bs, { lying: true, rot: roll, seed: 12, color: '#8a5a32' });
    } } });
    caption(ctx, ['The busiest port in America.'], t, 5.3, 8.4);
});
// 6.86 — 8.57 : THE MARKET — Hannah buys apples, laughing with the market woman across her stall
shot(6.857, 8.571, 'day', (ctx, t) => {
    const u = t - 6.857, set = 'market_day';
    const v = lerpV(V(470, 1430, 2.15), V(480, 1445, 2.35), ease(span(u, 0, 1.7)));
    drawSet(ctx, set, v, { blur: { far: 4, near: 7 }, between: { shed: () => {
        // shoppers further down the hall
        for (let i = 0; i < 5; i++) { const C = towns[4 + i], dir = i % 2 ? 1 : -1, Z = 9 + i * 3; actor(ctx, set, v, C, walk(C, t + i * 0.7, { dir: 0, b: dir * 0.2, stride: 0.25 }), Xat(set, v, 0.45 + (i % 3 - 1) * 0.18, Z) + dir * u * 0.4, Z, LT.day, t, { blur: 2.5 }); }
        // the market woman behind the left stall, offering an apple
        const mw = towns[14], Zm = 4.9, give = hit('knock', t, 0.25);
        actor(ctx, set, v, mw, mergeP(idle(mw, t), { b: 0.6, armR: { hand: [150 - give * 20, -70], pose: 'cup', front: true }, armL: { hand: [60, 60], pose: 'relax' }, head: { ex: E('laugh'), yaw: 0.45 } }), Xat(set, v, 0.14, Zm), Zm, LT.day, t, { blur: 0.8 });
        // Hannah: hands a coin across on the knock (8.36), basket on her arm
        const Z = 4.2;
        actor(ctx, set, v, HN, mergeP(idle(HN, t), { b: -0.6, armR: { hand: [-150 - give * 30, -40], pose: 'open', front: true }, armL: { hand: [-20, 160], prop: (c, w) => basket(c, w[0] - 10, w[1] + 50, 1.8, { goods: 'apples', seed: 7 }) }, head: { ex: E(u > 0.9 ? 'laugh' : 'smile'), yaw: -0.4, nod: Math.sin(u * 6) * 0.03 } }), Xat(set, v, 0.62, Z), Z, LT.dayR, t);
    } } });
    caption(ctx, ['The busiest port in America.'], t, 5.3, 8.4);
});
// 8.57 — 10.29 : THE RAIN BARREL — larvae wriggle; an adult hatches from the water and rises (motif 9.86)
shot(8.571, 10.286, 'day', (ctx, t) => {
    const u = t - 8.571;
    drawSet(ctx, 'street_day', V(lerp(380, 400, u / 1.7), 1960, 3.4), { blurAll: 18 });
    const cx = W / 2, cy = 1050, rx = 640, ry = 520;
    ctx.save(); ctx.fillStyle = '#4a3020'; ctx.beginPath(); ctx.ellipse(cx, cy, rx + 60, ry + 60, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; ctx.strokeStyle = i % 2 ? '#3a2418' : '#5a3a26'; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(cx, cy, rx + 30, ry + 30, 0, a, a + TAU / 40); ctx.stroke(); }
    ctx.strokeStyle = '#1e1a18'; ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(cx, cy, rx + 58, ry + 58, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#16201e'; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.fill(); ctx.clip();
    ctx.fillStyle = rg(ctx, cx - 200, cy - 250, 10, 700, [[0, 'rgba(160,190,200,0.45)'], [0.5, 'rgba(60,90,90,0.2)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) soft(ctx, cx - 300 + i * 200 + u * 20, cy - 200 + i * 90, 160, 60, '#c8d4d8', 0.18, 'screen');
    // a few leaves and a drowned fly on the surface
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(cx - 380 + i * 330, cy - 280 + i * 230); ctx.rotate(i * 1.7 + u * 0.05); ctx.fillStyle = ['#6a5a2a', '#8a6a2a', '#4a5a2a'][i]; ctx.beginPath(); ctx.ellipse(0, 0, 70, 26, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(30,20,10,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(70, 0); ctx.stroke(); ctx.restore(); }
    // larvae: comma shapes hanging from the surface, wriggling
    for (let i = 0; i < 22; i++) {
        const lx = cx + (hash(i * 3.3) - 0.5) * rx * 1.6, ly = cy + (hash(i * 7.1) - 0.5) * ry * 1.5, ph = t * 9 + i, s = 1.1 + hash(i) * 0.7;
        ctx.save(); ctx.translate(lx, ly + Math.sin(ph * 0.3) * 10); ctx.rotate(Math.sin(ph) * 0.5 + i);
        ctx.strokeStyle = 'rgba(24,26,24,0.9)'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14 * s * Math.sin(ph), 26 * s, 0, 50 * s); ctx.stroke();
        ctx.strokeStyle = 'rgba(200,210,200,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-3, 4); ctx.quadraticCurveTo(14 * s * Math.sin(ph) - 3, 26 * s, -3, 46 * s); ctx.stroke();
        ctx.fillStyle = 'rgba(34,32,30,0.95)'; ctx.beginPath(); ctx.ellipse(0, 54 * s, 9 * s, 8 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
    for (const e of [8.36, 9.86]) { const d = t - e; if (d > 0 && d < 1.5) { ctx.strokeStyle = `rgba(220,230,235,${0.5 * (1 - d / 1.5)})`; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { const r = Math.max(1, d * 300 - k * 40); ctx.beginPath(); ctx.ellipse(cx + 80, cy + 60, r, r * 0.8, 0, 0, TAU); ctx.stroke(); } } }
    ctx.restore();
    const e = span(u, 1.2, 1.7);
    if (u > 1.0) { const s = lerp(140, 620, easeIn(e, 2)); mosquito(ctx, cx + 80 + e * 120, cy + 60 - easeIn(e, 2) * 640, s, { t, pose: e > 0.05 ? 'fly' : 'stand', dir: -1, tilt: -0.3, detail: 1, rim: '#e0f0ff' }); }
    vignette(ctx, 0.5);
    caption(ctx, ['Ships brought a hidden passenger.'], t, 8.62, 11.5);
});
// 10.29 — 12.0 : LAYERS — the swarm finds the street; Thomas slaps his neck on the clap
shot(10.286, 12.0, 'day', (ctx, t) => {
    const u = t - 10.286, set = 'street_day';
    const v = lerpV(frameOn(set, -1.2, 3.6, 0.62, 0.95, T, 140), frameOn(set, -1.2, 3.6, 0.72, 1.0, T, 140), ease(span(u, 0, 1.7)));
    // the slap lands on the clap at 10.714; a swat with the other hand on the clap at 11.571
    const up = smooth(span(t, 10.6, 10.714)) * (1 - smooth(span(t, 11.05, 11.35))), sl = t >= 10.714 ? Math.exp(-(t - 10.714) / 0.18) : 0, after = t > 10.714 && t < 11.4;
    const sw = t >= 11.46 ? Math.sin(Math.PI * clamp((t - 11.46) / 0.24, 0, 1)) : 0;
    drawSet(ctx, set, v, { blur: { far: 3, street: 1.5, near: 2 }, between: { street: () => {
        for (let i = 0; i < 3; i++) { const C = towns[10 + i], Z = 9 + i * 4; actor(ctx, set, v, C, mergeP(walk(C, t + i, { dir: i % 2 ? 1 : -1, stride: 0.3 }), { armR: { hand: [60 + Math.sin(t * 14 + i) * 40, -200], pose: 'open' } }), Xat(set, v, 0.6 + i * 0.12, Z) + (i % 2 ? 1 : -1) * u * 0.6, Z, LT.day, t, { blur: 2.5 }); }
        actor(ctx, set, v, T, mergeP(idle(T, t), { b: 0.35, armR: { hand: [lerp(40, -90, up), lerp(200, -95, up)], pose: 'flat', front: up > 0.4 }, armL: { hand: t < 10.6 ? [-90 + Math.sin(t * 16) * 30, -60 + Math.cos(t * 17) * 25] : [lerp(-50, -220, sw), lerp(170, -120, sw)], pose: 'open' }, head: { ex: E(sl > 0.3 ? 'pain' : after ? 'doubt' : 'confused'), yaw: 0.2 + sl * 0.3, roll: sl * 0.15 + (after ? 0.08 : 0) } }), -1.2, 3.6, LT.day, t);
    } } });
    swarm(ctx, 560, 640, 26, 330, 7, t, { seed: 3 });
    for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2; mosquito(ctx, 560 + Math.cos(a) * 160, 600 + Math.sin(a * 1.3) * 90, 90, { t: t + i, pose: 'fly', dir: Math.cos(a) > 0 ? -1 : 1, detail: 0.4 }); }
    if (sl > 0.02) { ctx.save(); ctx.globalAlpha = sl; ctx.strokeStyle = '#fff8e0'; ctx.lineWidth = 4; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ctx.beginPath(); ctx.moveTo(470 + Math.cos(a) * 50, 760 + Math.sin(a) * 50); ctx.lineTo(470 + Math.cos(a) * 100, 760 + Math.sin(a) * 100); ctx.stroke(); } ctx.restore(); }
    caption(ctx, ['Ships brought a hidden passenger.'], t, 8.62, 11.5);
});
// 12.0 — 13.71 : FIRST SYMPTOMS — at his shop door, Thomas wipes his brow; the street swims
shot(12.0, 13.714, 'sick', (ctx, t) => {
    const u = t - 12.0, set = 'street_day';
    const sway = Math.sin(u * 2.2) * 0.04;
    const v = lerpV(frameOn(set, -1.1, 2.6, 1.0, 1.2, T, 20), frameOn(set, -1.1, 2.6, 1.1, 1.27, T, 10), ease(span(u, 0, 1.7)));
    v.r = sway * 0.4;
    const wipe = smooth(span(u, 0.25, 0.7)) * (1 - smooth(span(u, 1.3, 1.65))), slide = Math.sin(span(u, 0.7, 1.3) * Math.PI) * 40;
    drawSet(ctx, set, v, { skip: ['near'], blur: { far: 5, street: 4 + Math.sin(u * 3) * 2 }, between: { street: () => {
        actor(ctx, set, v, T, mergeP(idle(T, t, { rate: 1.6 }), { b: 0.15, lean: sway, armR: { hand: [lerp(30, -70 - slide * 1.5, wipe), lerp(200, -138, wipe)], pose: 'flat', front: wipe > 0.4, wrist: -1.4 }, head: { ex: E('exhausted', { sick: 0.25, sweat: 0.9, flush: 0.5 }), yaw: 0.1, pitch: 0.08, roll: sway } }), -1.1, 2.6, LT.day, t);
    } } });
    flash(ctx, 0.05 + hit('kick', t, 0.2) * 0.06, '#d8d070');
    caption(ctx, ['Then the fever began.'], t, 12.05, 15.0);
});
// 13.71 — 15.43 : SUPPER — the family at table; Thomas's spoon falls (knock 15.0); his hand trembles
shot(13.714, 15.429, 'sick', (ctx, t) => {
    const u = t - 13.714, set = 'home_day';
    if (u < 1.0) {
        const v = lerpV(V(960, 1150, 2.0), V(975, 1140, 2.12), ease(span(u, 0, 1)));
        drawSet(ctx, set, v, { between: { room: () => {
            // Hannah by the hearth, ladle in hand, watching him with worry
            actor(ctx, set, v, HN, mergeP(idle(HN, t), { b: 0.45, armR: { hand: [60, 150], pose: 'grip', front: true }, armL: { hand: [90, 120], pose: 'grip', front: true }, head: { ex: E('worry'), yaw: 0.5, pitch: 0.1 } }), 0.05, 5.15, LT.day, t);
            // Thomas behind the table, slumped, sweating, his spoon hand shaking
            actor(ctx, set, v, T, mergeP(idle(T, t, { rate: 1.5 }), { sit: 1, b: -0.1, lean: 0.16, armL: { hand: [60, 150 + Math.sin(t * 30) * 5], pose: 'grip', front: true }, armR: { hand: [-40, 140], pose: 'relax', front: true }, head: { ex: E('exhausted', { sick: 0.35, sweat: 0.9 }), yaw: -0.1, pitch: 0.22, roll: 0.06 } }), 1.05, 4.75, LT.day, t);
        }, furn: () => {
            actor(ctx, set, v, MY, mergeP(idle(MY, t), { sit: 1, b: 0.6, armR: { hand: [130, 40], pose: 'grip', front: true }, head: { ex: E(u > 0.5 ? 'worry' : 'smile'), yaw: 0.55 } }), 0.22, 4.2, LT.day, t);
        } } });
    } else {
        // ECU: the trembling hand, the spoon slipping and falling on the knock
        drawSet(ctx, set, V(1020, 1080, 5.0), { blurAll: 22 });
        overlay(ctx, '#3a2a1a', 0.25, 'multiply');
        ctx.fillStyle = '#d8ccb4'; ctx.fillRect(0, 1180, W, 800); mottleArea(ctx, 0, 1180, W, 800, 0.3, 'multiply', 'weave');
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 1180, W, 30);
        // a pewter bowl of stew and a heel of bread
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(400, 1360, 280, 70, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = lg(ctx, 120, 0, 660, 0, [[0, '#6a6a66'], [0.4, '#c8c8c0'], [1, '#5a5a56']]); ctx.beginPath(); ctx.ellipse(380, 1330, 260, 72, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#7a4a22'; ctx.beginPath(); ctx.ellipse(380, 1322, 200, 48, 0, 0, TAU); ctx.fill(); for (let i = 0; i < 7; i++) { ctx.fillStyle = ['#c8762a', '#8a5a2a', '#e0a050'][i % 3]; ctx.beginPath(); ctx.ellipse(300 + i * 26, 1312 + (i % 3) * 10, 16, 9, i, 0, TAU); ctx.fill(); }
        ctx.fillStyle = '#b8823a'; ctx.beginPath(); ctx.ellipse(860, 1450, 150, 80, -0.2, 0, TAU); ctx.fill(); ctx.fillStyle = '#e8cc90'; ctx.beginPath(); ctx.ellipse(800, 1440, 70, 60, -0.2, 0, TAU); ctx.fill();
        const tr = Math.sin(t * 40) * 6 + Math.sin(t * 27) * 4, drop = span(t, 15.0, 15.35);
        const hx = 640 + tr, hy = 1000 + tr * 0.5;
        const spx = hx - 70 + drop * 40, spy = hy + 80 + easeIn(drop, 2) * 300, sa = -0.5 + drop * 1.8;
        ctx.save(); ctx.translate(spx, spy); ctx.rotate(sa); ctx.fillStyle = '#a8a090'; ctx.beginPath(); ctx.roundRect(-170, -7, 170, 14, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(-195, 0, 36, 24, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-150, -4, 120, 3); ctx.beginPath(); ctx.ellipse(-200, -6, 18, 8, 0, 0, TAU); ctx.fill(); ctx.restore();
        bigHand(ctx, hx, hy, Math.PI * 0.8, 230, drop > 0.1 ? 'open' : 'grip', T, LT.day, t, { sick: 0.35, sleeve: '#ece3d0', tremble: 1, mirror: 1 });
        if (drop > 0.95) { const d = t - 15.35; ctx.strokeStyle = `rgba(255,240,200,${0.6 * Math.exp(-d * 5)})`; ctx.lineWidth = 4; for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.2 + i * 0.12); ctx.beginPath(); ctx.moveTo(520 + Math.cos(a) * 40, 1400 + Math.sin(a) * 40); ctx.lineTo(520 + Math.cos(a) * 90, 1400 + Math.sin(a) * 90); ctx.stroke(); } }
    }
    caption(ctx, ['Then the fever began.'], t, 12.05, 15.0);
});
// 15.43 — 17.14 : THE BEDSIDE — night; Thomas's eyes have turned yellow; Hannah's hand on his brow
shot(15.429, 17.143, 'sick', (ctx, t) => {
    const u = t - 15.429;
    drawSet(ctx, 'home_night', V(700, 1100, 3.0 + u * 0.12), { blurAll: 14 });
    candle(ctx, 920, 1380, 3.0, t, { glow: 1.4 });
    const s = 700 + u * 50;
    bedPatient(ctx, 470, 900, s, T, E('fever', { sick: 0.85, sweat: 1, lid: 0.45, gx: 0.3, gy: -0.2 }), LT.candle, t, { dir: 1, roll: -1.35, breathRate: 4 });
    const k = easeOut(span(u, 0.25, 0.9), 3);
    bigHand(ctx, lerp(900, 560, k), lerp(-100, 560, k), Math.PI * 0.72, 210, 'relax', HN, LT.candle, t, { sleeve: '#3e5e8e', view: 'back' });
    caption(ctx, ['Skin and eyes turned yellow.'], t, 15.5, 18.5);
});
// 17.14 — 19.0 : THE JIG — Mary runs down the street for the doctor; he strides back with his bag
shot(17.143, 19.0, 'day', (ctx, t) => {
    const u = t - 17.143, set = 'street_day';
    const v = lerpV(V(820, 1430, 1.75), V(800, 1450, 1.95), ease(span(u, 0, 1.86)));
    drawSet(ctx, set, v, { blur: { far: 2 }, between: { street: () => {
        for (let i = 0; i < 4; i++) { const C = towns[15 + i], Z = 10 + i * 3; actor(ctx, set, v, C, mergeP(idle(C, t + i), { b: (i % 2 ? 1 : -1) * 0.5, head: { ex: E('worry'), yaw: -0.4 } }), Xat(set, v, i % 2 ? 0.08 : 0.9, Z), Z, LT.day, t, { blur: 1.5 }); }
        const Zd = lerp(9, 6.2, u / 1.86), Zm = lerp(7.4, 5.0, u / 1.86);
        actor(ctx, set, v, DR, mergeP(walk(DR, t, { dir: 0, b: -0.15, stride: 0.42, urgency: 1.4 }), { armR: { prop: bag }, head: { ex: E('determined'), yaw: -0.1 } }), Xat(set, v, 0.55, Zd), Zd, LT.day, t);
        actor(ctx, set, v, MY, mergeP(walk(MY, t, { dir: 0, b: 0.35, stride: 0.5, per: BEAT, urgency: 2 }), { armL: { hand: [-130, -200], pose: 'point' }, head: { ex: E('fear'), yaw: 0.6 } }), Xat(set, v, 0.32, Zm), Zm, LT.day, t);
    } } });
    caption(ctx, ['Doctors rushed from house to house.'], t, 18.5, 21.0);
});
// 19.0 — 20.57 : OVER THE SHOULDER — the doctor takes Thomas's pulse; Hannah watches with the candle
shot(19.0, 20.571, 'sick', (ctx, t) => {
    const u = t - 19.0;
    drawSet(ctx, 'home_night', V(560, 1180, 2.4 + u * 0.08), { blurAll: 10 });
    // Hannah behind, frightened, holding the candle
    const hp = fig(ctx, HN, mergeP(idle(HN, t, { rate: 1.6 }), { b: -0.3, armR: { hand: [-90, 100], pose: 'grip', front: true }, armL: { hand: [40, 60], pose: 'fist', front: true }, head: { ex: E('fear'), yaw: -0.5 } }), 820, 1980, 1500, LT.candleL, t, { blur: 3 });
    candle(ctx, 760, 1330, 2.4, t, { glow: 1.4 });
    bedPatient(ctx, 340, 1150, 400, T, E('fever', { sick: 0.85, lid: 0.6, sweat: 1, gx: 0.5 }), LT.candle, t, { dir: 1, roll: -1.35, breathRate: 4.5 });
    // the doctor's head & shoulder, out of focus in the foreground right (OTS)
    blurDraw(ctx, 5, (c) => {
        c.fillStyle = '#1a1614'; c.beginPath(); c.ellipse(1040, 1650, 360, 460, -0.2, 0, TAU); c.fill();
        head(c, 980, 1020, 560, DR, E('stern', { yaw: -0.85, pitch: 0.25 }), LT.candle, { t, detail: 0.6 });
    }, [540, 560, 540, 1360]);
    // his hand on Thomas's wrist (sharp)
    bigHand(ctx, 610, 1420, Math.PI * 1.05, 120, 'grip', DR, LT.candle, t, { sleeve: '#22201f', mirror: -1 });
    caption(ctx, ['Doctors rushed from house to house.'], t, 18.5, 21.0);
});
// 20.57 — 22.07 : CANNON — tar fires and a cannon shot in the dusk street
shot(20.571, 22.071, 'sick', (ctx, t) => {
    const u = t - 20.571, set = 'street_dusk';
    const v = shakeV(lerpV(V(700, 1450, 1.2), V(690, 1430, 1.3), ease(span(u, 0, 1.5))), hit('cannon', t, 0.4) * 34 + hit('kick', t, 0.1) * 6, t, 4);
    drawSet(ctx, set, v, { between: { street: () => {
        for (const [X, Z, sd] of [[-2.8, 6, 1], [3.5, 10, 2], [-2.6, 16, 3], [3.2, 26, 4]]) { const p = wp(set, v, X, 0, Z), s = ppm(set, v, Z) * 0.8 / 84; barrel(ctx, p[0], p[1], s, { seed: sd, color: '#3a2418' }); fire(ctx, p[0], p[1] - 84 * s, s * 1.3, t, { seed: sd }); }
        for (let i = 0; i < 3; i++) { const C = towns[19 + i]; actor(ctx, set, v, C, mergeP(walk(C, t + i, { dir: i % 2 ? 1 : -1 }), { head: { ex: E('fear') }, armR: { hand: [-60, -110], pose: 'flat', front: true } }), -1 + i * 1.4 + (i % 2 ? u : -u) * 0.8, 8 + i * 2, LT.dusk, t, { blur: 1 }); }
    } } });
    const c = since('cannon', t);
    if (c < 1.2) { const p = wp(set, v, 1, 1, 30); glow(ctx, p[0], p[1], 600 * Math.exp(-c * 3), '#ffe0a0', 0.9 * Math.exp(-c * 4)); smoke(ctx, p[0], p[1], t, { s: 2 + c * 2, n: 12, color: '#8a7a70', a: 0.6 * (1 - c / 1.2), rise: 200 }); }
    flash(ctx, hit('cannon', t, 0.18) * 0.7, '#ffd890');
    caption(ctx, ['Cannons were fired to “clean” the air.'], t, 21.1, 24.0, { fs: 56 });
});
// 22.07 — 24.0 : BLOODLETTING — the lancet on the knock; Hannah turns away, hand over her mouth
shot(22.071, 24.0, 'sick', (ctx, t) => {
    const u = t - 22.071;
    if (u < 1.05) {
        drawSet(ctx, 'home_night', V(400, 1500, 4.2), { blurAll: 20 });
        candle(ctx, 880, 300, 3.4, t, { glow: 1.8 });
        // the quilt, then the basin, then Thomas's forearm laid across, palm up
        ctx.fillStyle = '#5a201c'; ctx.fillRect(0, 1100, W, 820); mottleArea(ctx, 0, 1100, W, 820, 0.35, 'multiply', 'weave');
        for (let i = 0; i < 4; i++) taperCurve(ctx, [0, 1180 + i * 160], [540, 1150 + i * 170], [1080, 1200 + i * 150], 6, 3, '#2a0c0a', 0.4);
        basin(ctx, 420, 1640, 1.0, '#4a1010');
        bigHand(ctx, 260, 1270, Math.PI * 0.97, 200, 'relax', T, LT.candle, t, { sick: 0.85, view: 'palm', mirror: 1, sleeve: '#e8dcc4' });
        const k = easeOut(span(u, 0, 0.55), 3), cut = t > 22.62;
        const dx = lerp(980, 640, k), dy = lerp(700, 1080, k);
        bigHand(ctx, dx, dy, Math.PI * 0.72, 150, 'grip', DR, LT.candle, t, { sleeve: '#22201f' });
        ctx.save(); ctx.translate(dx - 50, dy + 60); ctx.rotate(0.62); ctx.fillStyle = '#e8e8f0'; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(10, 0); ctx.lineTo(2, 110); ctx.fill(); ctx.fillStyle = '#c8b898'; ctx.fillRect(-9, -50, 22, 52); ctx.restore();
        if (cut) { const d = t - 22.62; ctx.strokeStyle = '#7a0806'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(560, 1250); ctx.quadraticCurveTo(540, 1320 + d * 60, 500, 1350 + Math.min(1, d * 2) * 280); ctx.stroke(); for (let i = 0; i < 3; i++) { const dd = (d * 1.6 + i * 0.33) % 1; ctx.fillStyle = '#7a0806'; ctx.beginPath(); ctx.ellipse(498, 1400 + dd * 220, 7, 11, 0, 0, TAU); ctx.fill(); } }
    } else {
        drawSet(ctx, 'home_night', V(1000, 1000, 2.6), { blurAll: 14 });
        candle(ctx, 240, 1500, 3, t, { glow: 1.5 });
        // Hannah: head turned away, hand over her mouth
        ctx.fillStyle = '#3e5e8e'; ctx.beginPath(); ctx.ellipse(560, 1900, 520, 520, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#f2ede4'; ctx.beginPath(); ctx.moveTo(320, 1500); ctx.quadraticCurveTo(560, 1700, 800, 1500); ctx.lineTo(760, 1920); ctx.lineTo(360, 1920); ctx.fill();
        const k = easeOut(span(u, 1.05, 1.5));
        head(ctx, 560, 980, 760, HN, E('grief', { yaw: lerp(-0.2, 0.75, k), pitch: 0.15, tear: 0.8, lid: 0.5 }), LT.candleL, { t, detail: 1 });
        bigHand(ctx, lerp(420, 520, k), lerp(1500, 1180, k), -Math.PI * 0.42, 210, 'relax', HN, LT.candleL, t, { sleeve: '#3e5e8e', view: 'back', mirror: 1 });
    }
    caption(ctx, ['Cannons were fired to “clean” the air.'], t, 21.1, 24.0, { fs: 56 });
});
// 24.0 — 27.43 : NO ONE KNEW — the doctor by one candle, doubting; rack focus to the mosquito on the candlestick
shot(24.0, 27.429, 'hospital', (ctx, t) => {
    const u = t - 24.0, rack = smooth(span(u, 1.8, 2.6));
    drawSet(ctx, 'home_night', V(930, 1040, 2.8), { blurAll: 16 });
    overlay(ctx, '#0a0a18', 0.35, 'multiply');
    // the doctor, medium shot, hand to his chin, notes before him
    fig(ctx, DR, mergeP(idle(DR, t, { rate: 0.7 }), { b: -0.2, armR: { hand: [-75, -40], pose: 'fist', front: true }, armL: { hand: [80, 200], pose: 'relax', front: true }, head: { ex: E('doubt'), yaw: -0.3, pitch: 0.12, roll: -0.08 + Math.sin(u * 0.8) * 0.04 } }), 700, 2700, 2050, LT.candleL, t, { blur: rack * 9 });
    // the candlestick in the foreground left with the mosquito resting on the brass
    blurDraw(ctx, rack < 0.5 ? (1 - rack * 2) * 8 : 0, (c) => {
        c.fillStyle = lg(c, 150, 0, 290, 0, [[0, '#5a3a10'], [0.35, '#e8c070'], [0.55, '#fff0b0'], [1, '#5a3a10']]); c.fillRect(180, 980, 60, 1000); c.beginPath(); c.ellipse(210, 1980, 200, 50, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(210, 990, 100, 22, 0, 0, TAU); c.fill();
        c.fillStyle = '#efe6cc'; c.fillRect(180, 620, 60, 370); c.fillStyle = 'rgba(255,250,230,0.6)'; c.fillRect(186, 640, 10, 340);
        c.fillStyle = '#efe6cc'; c.beginPath(); c.ellipse(236, 700, 9, 40, 0, 0, TAU); c.fill();
    }, [0, 580, 440, 1340]);
    candle(ctx, 210, 622, 4.0, t, { glow: 1.6 });
    blurDraw(ctx, rack < 0.5 ? (1 - rack * 2) * 6 : 0, (c) => mosquito(c, 300, 1300 + hit('mosquito', t, 0.15) * -10, 260, { t, pose: 'stand', dir: 1, tilt: -1.45, blood: 0.6, rim: '#ffc070', groundY: 30 }), [0, 900, 700, 800]);
    caption(ctx, ['No one knew what caused it.'], t, 24.3, 27.3);
});
// 27.43 — 30.21 : BUSH HILL — the fever hospital; Sarah tends a patient, Absalom carries water down the aisle
shot(27.429, 30.214, 'hospital', (ctx, t) => {
    const u = t - 27.429, set = 'ward_night';
    const v = lerpV(V(675, 1300, 1.25), V(675, 1280, 1.4), ease(span(u, 0, 2.8)));
    drawSet(ctx, set, v, { between: { ward: () => {
        for (const z of META[set].candles) { const p = wp(set, v, 0, 1.25, z); candle(ctx, p[0], p[1], ppm(set, v, z) * 0.0025, t, { seed: z, glow: 0.6, ga: 0.7 }); }
        actor(ctx, set, v, AB, mergeP(walk(AB, t, { dir: 0, b: 0.05, stride: 0.3 }), { armR: { hand: [-40, 150], pose: 'grip', front: true }, armL: { hand: [40, 150], pose: 'grip', front: true, prop: (c, w) => { c.fillStyle = '#8a8478'; c.beginPath(); c.ellipse(w[0] - 40, w[1] + 18, 80, 22, 0, 0, TAU); c.fill(); c.fillStyle = '#4a5a60'; c.beginPath(); c.ellipse(w[0] - 40, w[1] + 14, 64, 14, 0, 0, TAU); c.fill(); } }, head: { ex: E('exhausted'), yaw: 0.05 } }), 0.3, lerp(10, 7.6, u / 2.8), LT.candle, t);
    } } });
    // foreground cot (left) with a patient, out of the bake: drawn live
    ctx.save(); ctx.fillStyle = '#2a201a'; ctx.fillRect(-20, 1480, 560, 70); ctx.fillStyle = '#c8c4b8'; ctx.beginPath(); ctx.moveTo(-20, 1380); ctx.lineTo(520, 1400); ctx.lineTo(540, 1500); ctx.lineTo(-20, 1500); ctx.fill(); ctx.restore();
    bedPatient(ctx, 130, 1270, 230, towns[6], E('fever', { sick: 0.9, lid: 0.7, sweat: 1 }), LT.candle, t, { dir: 1, roll: -1.3, quilt: '#a8a498', breathRate: 5 });
    // Sarah leans over him with a wet cloth
    fig(ctx, SA, mergeP(idle(SA, t), { b: -0.55, lean: 0.35, armR: { hand: [-190, 150], pose: 'open', front: true }, armL: { hand: [-120, 190], pose: 'grip', front: true }, head: { ex: E('worry'), yaw: -0.5, pitch: 0.25 } }), 640, 1840, 1050, LT.candle, t);
    caption(ctx, ['Hospitals overflowed with the dying.'], t, 27.6, 30.6);
});
// 30.21 — 30.86 : SWARM AT THE WINDOW
shot(30.214, 30.857, 'hospital', (ctx, t) => {
    const u = t - 30.214;
    drawSet(ctx, 'home_night', V(1120, 640, 3.6 + u * 0.4), { blurAll: 2 });
    swarm(ctx, 560, 900, 70, 520, 9 + u * 6, t, { seed: 8 });
    for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.6; mosquito(ctx, 560 + Math.cos(a) * 300, 900 + Math.sin(a * 1.3) * 300, 160 + i * 40, { t: t + i, pose: 'fly', dir: Math.cos(a) > 0 ? -1 : 1, detail: 0.6, rim: '#8ab0e0' }); }
    caption(ctx, ['Hospitals overflowed with the dying.'], t, 27.6, 30.6);
});
// 30.86 — 34.29 : THE FEVER BREAKS — close on Thomas; the sweat cools; his eyes open; FREEZE at 33.857
shot(30.857, 34.286, 'hospital', (ctx, t) => {
    const tt = t > 33.857 && t < 34.286 ? 33.857 : t, u = tt - 30.857;
    const k = smooth(span(u, 0.4, 2.6));
    drawSet(ctx, 'home_night', V(700, 1100, 3.2 + u * 0.1), { blurAll: 16 });
    candle(ctx, 920, 1380, 3.0, tt, { glow: 1.4 });
    bedPatient(ctx, 470, 920, 760, T, E(k > 0.6 ? 'hope' : 'exhausted', { sick: lerp(0.8, 0.45, k), sweat: lerp(1, 0.2, k), lid: lerp(1, 0.3, k), blink: u < 1.5 ? 1 : 0 }), LT.candle, tt, { dir: 1, roll: -1.35, breathRate: lerp(4, 1.8, k) });
    if (u > 1.6) { const kk = easeOut(span(u, 1.6, 2.4)); head(ctx, lerp(1300, 900, kk), 560, 620, HN, E('hope', { yaw: -0.5, tear: 0.6 }), LT.candle, { t: tt, detail: 1 }); }
    if (t > 33.857 && t < 34.286) flash(ctx, 0.08, '#ffffff');
    caption(ctx, ['Some seemed to recover…'], t, 31.0, 34.0);
});
// 34.29 — 36.86 : MORNING (B♭ major) — he sits up in the sun; Mary runs in and hugs him
shot(34.286, 36.857, 'hope', (ctx, t) => {
    const u = t - 34.286;
    drawSet(ctx, 'home_morning', V(lerp(900, 870, u / 2.57), 1050, 2.4), { blurAll: 12 });
    glow(ctx, 900, 300, 700, '#ffe8c0', 0.25);
    // pillows and the quilt
    ctx.fillStyle = '#ece6d8'; ctx.beginPath(); ctx.ellipse(380, 1240, 420, 160, -0.1, 0, TAU); ctx.fill();
    const sitk = easeOut(span(u, 0.0, 0.9));
    // Thomas sitting up against the pillows (waist-up), arms opening to her
    const open = smooth(span(u, 0.9, 1.4));
    fig(ctx, T, mergeP(idle(T, t), { b: 0.35, hideLegs: true, lean: lerp(-0.35, 0.05, sitk), armR: { hand: [30, 230], pose: 'relax', behind: true }, armL: { hand: [-30, 230], pose: 'flat', behind: true }, head: { ex: E(u > 1.2 ? 'joy' : 'hope', { sick: 0.3 }), yaw: lerp(0.1, 0.45, open) } }), 420, 2350, 2050, LT.morning, t);
    ctx.fillStyle = '#9a4a3a'; ctx.beginPath(); ctx.moveTo(-40, 1560); ctx.bezierCurveTo(300, 1500, 700, 1540, 1120, 1600); ctx.lineTo(1120, 1960); ctx.lineTo(-40, 1960); ctx.fill();
    ctx.save(); ctx.clip(); for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) { ctx.fillStyle = ['#c8a868', '#4a5a6a', '#e0d4bc', '#6a3a2a'][(i + j * 2) % 4]; ctx.globalAlpha = 0.85; ctx.fillRect(-40 + i * 150, 1540 + j * 150, 150, 150); } ctx.restore();
    // Mary rushes in from the right and throws her arms around his neck; his hand comes up onto her back
    if (u > 0.85) {
        const mk = easeOut(span(u, 0.85, 1.45), 3), x = lerp(1300, 760, mk);
        fig(ctx, MY, mergeP(idle(MY, t), { b: -0.6, lean: lerp(0, -0.22, mk), armR: { hand: [-110, 30], pose: 'open', front: true, bend: 1 }, armL: { hand: [-60, 150], behind: true, noHand: true }, head: { ex: E('joy', { tear: 0.5, lid: 0.7 }), yaw: -0.55, roll: -0.12 * mk } }), x, 2200, 1650, LT.morning, t);
    }
    dust(ctx, t, 50, '255,230,180', 0.6, [300, 100, 800, 1300]);
    caption(ctx, ['The fever broke. Hope returned.'], t, 34.4, 37.4);
});
// 36.86 — 37.71 : the window: mosquitoes gather on the sill; his smile fades (CU)
shot(36.857, 37.714, 'hope', (ctx, t) => {
    const u = t - 36.857;
    if (u < 0.43) { drawSet(ctx, 'home_morning', V(1140, 700, 4.2), { blurAll: 3 }); for (let i = 0; i < 4; i++) mosquito(ctx, 260 + i * 190, 1120 + (i % 2) * 30 - hit('mosquito', t, 0.1) * 8, 230, { t: t + i, pose: 'stand', dir: i % 2 ? 1 : -1, groundY: 40, rim: '#ffe0b0' }); }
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
// 39.4 — 41.14 : DOORS SLAM — neighbours bolt their shutters on the kicks
shot(39.4, 41.143, 'empty', (ctx, t) => {
    const u = t - 39.4, set = 'street_empty';
    const v = lerpV(V(520, 1150, 1.6), V(600, 1250, 1.35), ease(span(u, 0, 1.74)));
    drawSet(ctx, set, v, { blur: { far: 2, street: 2.5, near: 3 }, between: { street: () => {
        for (let i = 0; i < 3; i++) { const C = towns[2 + i * 3]; const out = span(u, i * 0.4, i * 0.4 + 0.8); if (out < 1) actor(ctx, set, v, C, mergeP(walk(C, t, { dir: -1, stride: 0.4, urgency: 1.6 }), { head: { ex: E('fear') } }), -2.6 - out * 1.5, 7 + i * 3, LT.cold, t, { alpha: 1 - out }); }
    } } });
    // foreground shutters slam closed on each kick (wall framing in between)
    ctx.fillStyle = '#3a2a24'; ctx.fillRect(0, 0, 80, H); ctx.fillRect(1000, 0, 80, H);
    const kicks = BM.ev.kick.filter(k2 => k2 >= 39.4 && k2 < 41.14);
    const wins = [[90, 160, 420, 640, '#2e4a3a'], [570, 360, 420, 640, '#4a2e28'], [90, 1060, 420, 640, '#3a3a46'], [570, 1180, 420, 640, '#2e4a3a']];
    wins.forEach(([x, y, w, h, c], i) => {
        const kt = kicks[i] ?? 99, cl = easeIn(span(t, kt - 0.12, kt), 2);
        // the dark window behind (a face in it until it shuts)
        ctx.fillStyle = '#0c0e12'; ctx.fillRect(x, y, w, h);
        if (cl < 1) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); head(ctx, x + w / 2, y + h * 0.5, 200, towns[(i * 5) % 24], E('fear', { yaw: 0.2 * (i % 2 ? 1 : -1) }), LT.cold, { t, detail: 0.5 }); ctx.restore(); }
        shutter(ctx, x, y, w, h, 1 - cl, c, i * 7);
        if (t > kt && t < kt + 0.3) { const d = (t - kt) / 0.3; for (let j = 0; j < 8; j++) { ctx.fillStyle = `rgba(200,190,170,${0.5 * (1 - d)})`; ctx.beginPath(); ctx.arc(x + w / 2 + (hash(j + i) - 0.5) * w, y + h + d * 40 - hash(j * 3) * 30, 6 + d * 18, 0, TAU); ctx.fill(); } }
    });
    flash(ctx, hit('kick', t, 0.08) * 0.12, '#c8e0e0');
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
        for (const [Z, X, i] of crowd) { const C = towns[i % towns.length]; actor(ctx, set, v, C, mergeP(walk(C, t + i * 0.3, { dir: 0, b: 0.0, stride: 0.34, urgency: 1.4 }), { b: Math.PI, armR: { hand: [40, -40], prop: i % 3 === 0 ? (c, w) => sack(c, w[0], w[1] + 60, 1.4, { seed: i }) : null }, head: { ex: E('fear'), yaw: 0 } }), X, 30 - Z, LT.dusk, t, { blur: Z > 18 ? 2 : 0 }); }
        const Zc = lerp(7, 14, u / 4.5), p = wp(set, v, 2.6, 0, Zc); cart(ctx, p[0], p[1], ppm(set, v, Zc) / 260, { seed: 4, rot: -u * 3, load: (c, x, y, s) => { c.fillStyle = '#5a3a24'; c.fillRect(x - 90 * s, y - 90 * s, 120 * s, 90 * s); c.fillStyle = '#8a6a48'; c.fillRect(x + 40 * s, y - 60 * s, 60 * s, 60 * s); c.fillStyle = '#c8b898'; c.beginPath(); c.ellipse(x - 20 * s, y - 100 * s, 70 * s, 30 * s, 0, 0, TAU); c.fill(); } });
    } } });
    title(ctx, 'THE CITY\nWAS TERRIFIED', t, 41.14, 42.95, { fs: 92, y: 560, color: '#f6e0b0' });
    caption(ctx, ['20,000 people fled —', 'even President Washington.'], t, 43.0, 45.6);
});
// 45.64 — 48.86 : SILENCE — the dead cart creaks down the empty street; Mary watches from the window
shot(45.643, 48.857, 'empty', (ctx, t) => {
    const u = t - 45.643, set = 'street_empty';
    if (u < 1.6) {
        const v = lerpV(V(560, 1540, 1.7), V(580, 1550, 1.85), ease(span(u, 0, 1.6)));
        drawSet(ctx, set, v, { blur: { far: 2 }, between: { street: () => {
            const Z = lerp(9, 5.6, easeOut(span(u, 0, 1.5))), X = Xat(set, v, 0.4, Z);
            // Absalom pulls the cart by its shafts, a bell on the rail
            actor(ctx, set, v, AB, mergeP(walk(AB, t, { dir: 0, b: 0.25, stride: 0.22, per: BEAT * 2 }), { lean: 0.15, armR: { hand: [40, 150], pose: 'grip', front: true }, armL: { hand: [-40, 150], pose: 'grip', front: true }, head: { ex: E('grief'), pitch: 0.2 } }), X + 0.9, Z - 0.6, LT.cold, t);
            const p = wp(set, v, X, 0, Z), s = ppm(set, v, Z) / 230;
            cart(ctx, p[0], p[1], s, { seed: 9, rot: -u * 2, color: '#2a2420', load: (c, x, y, ss) => { for (let i = 0; i < 3; i++) { c.fillStyle = ['#d8d0c0', '#c8c0b0', '#bab2a2'][i]; c.beginPath(); c.moveTo(x - 140 * ss, y - i * 26 * ss); c.quadraticCurveTo(x - 20 * ss, y - 40 * ss - i * 26 * ss, x + 110 * ss, y - i * 26 * ss); c.lineTo(x + 100 * ss, y - 30 * ss - i * 26 * ss); c.quadraticCurveTo(x - 20 * ss, y - 64 * ss - i * 26 * ss, x - 120 * ss, y - 30 * ss - i * 26 * ss); c.fill(); } } });
        } } });
        dust(ctx, t, 30, '200,210,200', 0.25);
    } else {
        // Mary at the upstairs window, palm on the glass
        drawSet(ctx, set, V(300, 700, 3.6), { blurAll: 1 });
        ctx.save(); ctx.fillStyle = 'rgba(8,10,14,0.88)'; ctx.fillRect(170, 420, 740, 1060); ctx.restore();
        ctx.save(); ctx.beginPath(); ctx.rect(170, 420, 740, 1060); ctx.clip();
        candle(ctx, 820, 1300, 2.2, t, { glow: 1.0, ga: 0.6 });
        head(ctx, 520, 900, 560, MY, E('grief', { tear: 1, gy: 0.4, gx: -0.2 }), LT.candle, { t, detail: 1 });
        ctx.fillStyle = '#c0645e'; ctx.beginPath(); ctx.ellipse(520, 1420, 330, 200, 0, 0, TAU); ctx.fill();
        bigHand(ctx, 700, 1000, -Math.PI / 2, 150, 'open', MY, LT.candle, t, { view: 'palm' });
        ctx.restore();
        ctx.fillStyle = 'rgba(160,190,200,0.14)'; ctx.fillRect(170, 420, 740, 1060);
        streaks(ctx, 170, 420, 740, 1060, 10, '#a8b8c0', 0.12, R(3), 0.9);
        ctx.fillStyle = '#5a5a52'; for (let i = 0; i <= 3; i++) ctx.fillRect(164 + i * 246, 414, 12, 1072); for (let j = 0; j <= 4; j++) ctx.fillRect(164, 414 + j * 266, 752, 12);
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(200, 440); ctx.lineTo(320, 440); ctx.lineTo(180, 700); ctx.lineTo(180, 520); ctx.fill();
    }
    caption(ctx, ['The streets fell silent.'], t, 45.7, 48.7);
});
// 48.86 — 51.43 : THE GRAVE — Hannah and Mary at the fresh mound at dusk
shot(48.857, 51.429, 'empty', (ctx, t) => {
    const u = t - 48.857, set = 'grave_dusk', wr = META[set].wren || [1.2, 5.2];
    const v = lerpV(frameOn(set, 0.4, 4.2, 0.5, 0.78, HN, -60), frameOn(set, 0.4, 4.2, 0.56, 0.8, HN, -60), ease(span(u, 0, 2.57)));
    drawSet(ctx, set, v, { blur: { far: 4 }, between: { ground: () => {
        // the Wren grave: a raw mound with a wooden marker and wildflowers
        const g = wp(set, v, wr[0], 0, wr[1]), s = ppm(set, v, wr[1]);
        ctx.fillStyle = '#3a2a1e'; ctx.beginPath(); ctx.ellipse(g[0], g[1], s * 0.6, s * 0.16, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#5a4030'; ctx.beginPath(); ctx.ellipse(g[0], g[1] - s * 0.02, s * 0.55, s * 0.13, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#6a5038'; ctx.fillRect(g[0] - s * 0.03, g[1] - s * 0.75, s * 0.06, s * 0.7); ctx.fillRect(g[0] - s * 0.17, g[1] - s * 0.6, s * 0.34, s * 0.06);
        ctx.fillStyle = '#e8e0c8'; ctx.font = `600 ${s * 0.05}px "Cormorant Garamond"`; ctx.textAlign = 'center'; ctx.fillText('T. W.', g[0], g[1] - s * 0.45);
        for (let i = 0; i < 6; i++) { ctx.fillStyle = ['#e8d070', '#f0f0e0', '#c86a6a'][i % 3]; ctx.beginPath(); ctx.arc(g[0] - s * 0.3 + i * s * 0.1, g[1] - s * 0.1 - (i % 2) * s * 0.03, s * 0.015, 0, TAU); ctx.fill(); }
        actor(ctx, set, v, HN, mergeP(idle(HN, t, { rate: 0.6 }), { b: 0.55, lean: 0.06, armR: { hand: [-40, 130], pose: 'relax', front: true }, armL: { hand: [60, 140], pose: 'relax', front: true }, head: { ex: E('grief'), yaw: 0.5, pitch: 0.25 } }), Xat(set, v, 0.5, 4.2), 4.2, LT.dusk, t, { tint: ['#141418', 0.35] });
        actor(ctx, set, v, MY, mergeP(idle(MY, t, { rate: 0.7 }), { b: 0.5, armL: { hand: [60, 60], pose: 'grip', front: true }, head: { ex: E('sob'), yaw: 0.4, pitch: 0.2 } }), Xat(set, v, 0.24, 3.8), 3.8, LT.dusk, t);
    } } });
    caption(ctx, ['Nearly 5,000 died.', 'One in ten people.'], t, 48.9, 51.4);
});
// 51.43 — 54.29 : THE KILLER WAS TINY — gold & black; the mosquito towers over the skyline
shot(51.429, 54.286, 'finale', (ctx, t) => {
    const u = t - 51.429, n = stepIdx('kick', t), seg = Math.max(0, n) % 4;
    const v = shakeV(V(675, 1240, 1.25 + u * 0.05), hit('kick', t, 0.1) * 12 + hit('cannon', t, 0.3) * 30, t, 2);
    drawSet(ctx, 'skyline_black', v);
    const s = lerp(640, 720, u / 2.86);
    mosquito(ctx, 600, 800 + Math.sin(u * 2) * 20, s, { t, pose: 'fly', dir: seg % 2 ? -1 : 1, blood: 0.9, rim: '#ffc040', tilt: -0.12, detail: 1 });
    flash(ctx, hit('kick', t, 0.1) * 0.12, '#ffb030');
    title(ctx, 'THE KILLER\nWAS TINY', t, 51.43, 54.0, { fs: 100, y: 1500, color: '#ffcf60', glow: 'rgba(255,170,40,0.6)' });
    flash(ctx, hit('cannon', t, 0.2) * 0.7, '#ffd080');
});
// 54.29 — 57.64 : the windowsill — the mosquito rests in the gold light; the city beyond
shot(54.286, 57.643, 'finale', (ctx, t) => {
    const u = t - 54.286;
    drawSet(ctx, 'skyline_gold', V(675, 1180 - u * 10, 1.3 + u * 0.05), { blurAll: 10 });
    ctx.fillStyle = lg(ctx, 0, 1300, 0, 1920, [[0, '#6a4a2a'], [0.1, '#3a2614'], [1, '#120a06']]); ctx.fillRect(0, 1330, W, 600);
    ctx.fillStyle = 'rgba(255,200,120,0.5)'; ctx.fillRect(0, 1330, W, 6); mottleArea(ctx, 0, 1330, W, 600, 0.4);
    mosquito(ctx, 560, 1110 + hit('mosquito', t, 0.15) * -8, 920 + u * 30, { t, pose: 'stand', dir: -1, blood: 0.8, rim: '#ffc060', groundY: 26, detail: 1 });
    caption(ctx, ['No one suspected the mosquito.'], t, 54.35, 57.4);
});
// 57.64 — 60 : FINALE — gold and black; the toll; loops back to the opening macro
shot(57.643, 60.01, 'finale', (ctx, t) => {
    const u = t - 57.643;
    ctx.fillStyle = '#050304'; ctx.fillRect(0, 0, W, H);
    drawSet(ctx, 'skyline_black', V(675, 1300, 1.2));
    glow(ctx, 540, 860, 700, '#ffb030', 0.35);
    mosquito(ctx, 540, 820, lerp(700, 560, easeOut(span(u, 0, 2.3))), { t, pose: 'stand', dir: 1, blood: 0.9, rim: '#ffd070', groundY: 36, detail: 1 });
    title(ctx, '1 IN 10\nPHILADELPHIANS DIED', t, 57.64, 60.5, { fs: 74, y: 300, color: '#ffd780' });
    title(ctx, '1793', t, 58.0, 60.5, { fs: 64, y: 1380, color: '#f2d48a', spacing: 10 });
    caption(ctx, ['All from one tiny mosquito.'], t, 57.7, 60.1, { y: 1640 });
    flash(ctx, hit('cannon', t, 0.2) * 0.6, '#ffd080');
});
