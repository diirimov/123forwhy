// ============================================================================
// SHOTS A — 0 to 20.57 s: the bite, the eye, the city, the stagnant water, the first fevers, the doctors.
// ============================================================================
'use strict';
// bokeh background (candle-lit room out of focus)
function bokeh(ctx, t, o = {}) {
    ctx.fillStyle = rg(ctx, W * 0.5, H * 0.45, 40, H * 0.85, [[0, o.c0 || '#7a5a2a'], [0.5, o.c1 || '#3a2610'], [1, o.c2 || '#0e0804']]); ctx.fillRect(-500, -500, W + 1000, H + 1000);
    const r = rngFrom(o.seed || 21);
    for (let i = 0; i < (o.n || 26); i++) {
        const x = r() * W * 1.3 - 140 + Math.sin(t * 0.3 + i) * 12, y = r() * H, rad = 30 + r() * 110, a = 0.08 + r() * 0.22;
        const c = ['#ffb860', '#ffd890', '#e8a040', '#fff0c0'][i % 4];
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * (0.8 + 0.2 * Math.sin(t * 3 + i)); ctx.fillStyle = rg(ctx, x, y, rad * 0.6, rad, [[0, c], [0.85, c], [1, col(c, 0)]]); ellipse(ctx, x, y, rad, rad); ctx.fill(); ctx.restore();
    }
}
// ---------------------------------------------------------------- S01 0–1.5: macro flight + 1793
shot(0, 1.5, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.0 }], [1.5, { z: 1.12, x: 10 }]], tl, t, { hand: 3 });
    layer(ctx, c, 0.3, () => bokeh(ctx, t, {}));
    // the mosquito darts on each hook note
    const notes = BM.melody.filter(m => m.t < 1.5);
    let dx = 0, dy = 0; notes.forEach((m, i) => { const k = easeOut(span(t, m.t, m.t + 0.12), 3); dx += (i % 2 ? -18 : 26) * k; dy += (i % 3 - 1) * 14 * k; });
    const x = lerp(-120, 520, easeOut(span(tl, 0, 0.9), 2.4)) + dx + fbm(t * 3, 4) * 14, y = 900 + dy + Math.sin(t * 5) * 14 + fbm(t * 2.5, 7) * 20;
    layer(ctx, c, 1, () => {
        glow(ctx, x - 40, y - 40, 420, '#ffcc80', 0.18);
        mosquito(ctx, x, y, 2.9, t, { ang: -0.12 + Math.sin(t * 4) * 0.05, beat: 1, glowEye: 0.15 });
    });
    soft(ctx, 'm1', 6, x2 => { motes(x2, t, 40, [0, 0, W, H], { a: 0.6, s: 3, col: '#ffe0a0' }); });
    darkIn(ctx, tl, 0.12);
});
title(0.1, 1.42, '1793', { y: 1300, size: 190, spacing: 18, per: 0.06, rules: true, sub: null });
// ---------------------------------------------------------------- S02 1.5–2.143: lands on skin, bites on the second knock
shot(1.5, 2.1429, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.0 }], [0.64, { z: 1.18, y: 40 }]], tl, t, { hand: 3 });
    const land = easeOut(span(t, 1.5, 1.58), 3), bite = span(t, 1.607, 1.75), feed = span(t, 1.7, 2.14);
    layer(ctx, c, 1, () => {
        skinMacro(ctx, t, { welt: [600, 1180, 0.4 + feed * 0.8] });
        ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, 600, 1190, 260 * land, 40 * land); ctx.fill(); ctx.restore();
        const y = lerp(820, 1000, land) + hit('knock', t, 0.06) * 8;
        mosquito(ctx, 470, y, 2.5, t, { ang: 0.08 + bite * 0.12, beat: 1 - land, legs: land > 0.5 ? 'land' : 'fly', pAng: 0.35 + bite * 0.55, fed: feed * 0.9 });
    });
    zoomBlur(ctx, hit('knock', t, 0.08) * 0.8, 600, 1100);
    whipIn(ctx, tl, 0.08, 1);
});
// ---------------------------------------------------------------- S03 2.143–2.571: the eye snaps open, floods yellow
shot(2.1429, 2.5714, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.25 }], [0.43, { z: 1.0 }]], tl, t, { hand: 4 });
    const k = easeOut(span(tl, 0.02, 0.4), 2);
    layer(ctx, c, 1, () => bigEye(ctx, 540, 900, 1.05, t, { sick: 0.25 + k * 0.75, open: lerp(0.15, 1.05, easeOut(span(tl, 0, 0.1), 3)), pupil: lerp(0.55, 0.3, k), sweat: 1, reflect: true, iris: '#5a6a4a', browUp: k }));
    flashIn(ctx, tl, 0.1, '#f5e080', 0.6);
});
// ---------------------------------------------------------------- S04 2.571–3.429: the sick face on the pillow (beat lands)
shot(2.5714, 3.4286, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.0, x: -20 }], [0.86, { z: 1.12, x: 10, y: -20 }]], tl, t, { hand: 6, kick: 0.012 });
    layer(ctx, c, 0.4, () => { bokeh(ctx, t, { c0: '#6a4a20', c1: '#2a1a0a', seed: 5, n: 18 }); });
    layer(ctx, c, 1, () => {
        candle(ctx, 960, 1500, 1.3, t, { seed: 3 });
        ctx.save(); ctx.translate(540, 820); ctx.scale(2.6, 2.6); ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.fillStyle = lg(ctx, -200, -200, 200, 200, [[0, '#f2ece0'], [1, '#a8a090']]); rr(ctx, -230, -170, 460, 330, 90); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.15)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-200 + i * 70, -150); ctx.quadraticCurveTo(-180 + i * 70, 0, -210 + i * 70, 150); ctx.stroke(); } ctx.restore();
        ctx.save(); ctx.translate(540 + Math.sin(t * 38) * 3, 860); ctx.rotate(-0.22 + Math.sin(t * 1.7) * 0.06); ctx.scale(6.2, 6.2); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.lineJoin = 'round';
        drawHead(ctx, CAST.father, { turn: -0.15 + fbm(t, 3) * 0.2, f: E('pain', { open: 0.3 + kick(t, 0.15) * 0.45, eye: 0.55 }), look: [fbm(t * 3, 2), -0.7], sick: 0.95, sweat: 1, t });
        ctx.restore();
        ctx.save(); ctx.translate(540, 1720); ctx.scale(2.4, 2.4); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillStyle = lg(ctx, 0, -120, 0, 120, [[0, '#e8e0cc'], [1, '#8a8270']]);
        ctx.beginPath(); ctx.moveTo(-300, -60 + Math.sin(t * 40) * 2); ctx.quadraticCurveTo(0, -130 - Math.sin(t * 3) * 8, 300, -60); ctx.lineTo(300, 200); ctx.lineTo(-300, 200); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    });
    zoomBlur(ctx, kick(t, 0.07) * 0.6);
    flashIn(ctx, tl, 0.12, '#fff0c0', 0.5);
}, { post: { vig: 1 } });
cap(1.56, 4.35, ['A tiny mosquito', 'terrorized an entire city.'], ['mosquito', 'city'], { wt: [0, 0.2, 0.42, 1.05, 1.5, 1.72, 2.02] });
// ---------------------------------------------------------------- S05 3.429–6.857: PHILADELPHIA — the port
shot(3.4286, 6.8571, (ctx, tl, t, dur) => {
    const c = cam([[0, { y: -820, z: 1.15 }], [2.2, { y: -120, z: 1.0 }, v => easeInOut(v, 3)], [3.43, { y: -40, z: 1.04, x: 40 }]], tl, t, { hand: 4 });
    layer(ctx, c, 0.15, () => { sky(ctx, t, { sx: 300, sy: 160, y0: -1400, y1: 760 }); birds(ctx, t, 14, [-200, -900, 1500, 700], 3, 1.6); });
    layer(ctx, c, 0.35, () => { skyline(ctx, -400, 760, 0.62, t, { col: '#7a6448', church: 1500, state: 2300, smoke: 5, smokeCol: '#5a4a3a' }); haze(ctx, t, 740, 80, 0.4); });
    layer(ctx, c, 0.6, () => { water(ctx, 760, 1400, t, { sunX: 300 }); ship(ctx, 1100, 1020, 0.62, t, { seed: 2, flip: true, flag: '#2a4a8a' }); });
    layer(ctx, c, 0.8, () => { ship(ctx, 150, 1180, 0.95, t, { seed: 5, lit: 0.2 }); fog(ctx, 0.06, '#e8d8a0'); });
    layer(ctx, c, 1, () => {
        wharf(ctx, -400, 1500, 1440, t);
        ctx.fillStyle = vgr(ctx, 1380, 2100, [[0, '#6a5034'], [1, '#3a2a1a']]); ctx.fillRect(-500, 1380, 2100, 900);
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; for (let yy = 1420; yy < 2100; yy += 46 + (yy - 1400) * 0.06) { ctx.beginPath(); ctx.moveTo(-500, yy); ctx.lineTo(1600, yy); ctx.stroke(); }
        sacks(ctx, 640, 1500, 7, 0.9); barrel(ctx, 980, 1560, 0.9); barrel(ctx, 1060, 1590, 0.8); crate(ctx, -40, 1560, 150, 120, { label: 'PHILA' });
        const dist = (tl + 3) * 130;
        drawCrowd(ctx, t, [
            ...row(51, 5, -80, 1160, 1600, 0.5, { each: (i) => ({ kind: i % 2 ? 'walk' : 'idle', dir: i % 2 ? 1 : -1, speed: 90, t0: 3.43, prop: i === 1 ? PROP.sack() : null }) }),
            { draw: (cx, tt) => { horse(cx, 200 + dist * 0.9, 1790, 0.62, tt, { col: '#6a4a2a', gallop: 0.15, rate: 1.4, harness: true }); cart(cx, 200 + dist * 0.9 - 200, 1790, 0.62, tt, { load: 'goods', dist }); }, y: 1790 },
            { seed: 7, ch: CAST.sailor, x: 860, y: 1840, s: 0.95, dir: -1, emo: 'happy', over: (tt, p) => ({ aR: [1.4 + Math.sin(tt * 5) * 0.4, 0.6], hR: 'open', f: E('laugh'), turn: -0.3 }) },
            { seed: 8, ch: CAST.freeM, x: 560, y: 1880, s: 0.98, kind: 'walk', dir: -1, speed: 80, t0: 3.43, prop: PROP.sack() },
        ]);
    });
    // gulls crossing close
    layer(ctx, c, 1.5, () => birds(ctx, t, 3, [-300, -600, 1600, 500], 77, 3.4, '#3a2a1a'));
    flashIn(ctx, tl, 0.25, '#fff4d0', 0.75);
});
title(3.4286, 6.2, 'PHILADELPHIA', { y: 320, size: 104, spacing: 8, sub: "AMERICA'S CAPITAL · SUMMER 1793", subSize: 40 });
// ---------------------------------------------------------------- S06 6.857–8.571: market street (normal life, warm but ominous)
shot(6.8571, 8.5714, (ctx, tl, t) => {
    const c = cam([[0, { x: -60, z: 1.06 }], [1.71, { x: 90, z: 1.0 }]], tl, t, { hand: 5 });
    layer(ctx, c, 0.2, () => sky(ctx, t, { sx: 860, sy: 300, y1: 700 }));
    layer(ctx, c, 0.45, () => { cobbles(ctx, -400, 890, 1500, 1500, { seed: 2 }); houseRow(ctx, -400, 7, 900, t, { seed: 12, h: 560, w: 280, smokeP: 0.4 }); haze(ctx, t, 880, 60, 0.3); });
    layer(ctx, c, 0.7, () => { shambles(ctx, -300, 1400, 1240, t, { h: 420, seed: 4 }); drawCrowd(ctx, t, row(61, 8, -200, 1300, 1250, 0.42, { each: i => ({ kind: i % 3 ? 'idle' : 'walk', speed: 70, t0: 6.86, flat: true }) })); fog(ctx, 0.08, '#e8d090'); });
    layer(ctx, c, 1, () => {
        cobbles(ctx, -400, 1250, 1500, 2100, { seed: 4 });
        puddle(ctx, 820, 1720, 170, 40, t);
        swarm(ctx, t, 820, 1640, 14, { spread: [140, 60], size: 1.1, seed: 9 });
        const dist = (t - 6.86) * 220;
        drawCrowd(ctx, t, [
            ...row(62, 5, -100, 1180, 1420, 0.62, { each: (i) => ({ kind: i % 2 ? 'walk' : 'idle', dir: i % 2 ? -1 : 1, speed: 100, t0: 6.86 }) }),
            { draw: (cx, tt) => { horse(cx, -260 + dist, 1560, 0.6, tt, { col: '#3a2a1a', gallop: 0.2, rate: 1.6, harness: true }); cart(cx, -460 + dist, 1560, 0.6, tt, { load: 'goods', dist }); }, y: 1560 },
            { seed: 3, ch: CAST.vendor, x: 300, y: 1880, s: 1.05, dir: 1, emo: 'laugh', over: (tt) => ({ aR: [1.2 + Math.sin(tt * 6) * 0.2, 1.2], hR: 'open', turn: 0.35, crouch: Math.abs(Math.sin(tt * 7)) * 6 }) },
            { seed: 4, ch: CAST.boy, x: 900 - (t - 6.86) * 320, y: 1900, s: 1.0, kind: 'run', dir: -1, speed: 0, emo: 'laugh', over: (tt, p) => ({ x: 980 - (tt - 6.86) * 330 }) },
            { seed: 5, ch: CAST.quaker, x: 740, y: 1840, s: 1.0, dir: -1, emo: 'neutral', over: (tt) => ({ aR: [0.9, 1.4], hR: 'grip', turn: -0.4 }) },
        ]);
    });
    whipIn(ctx, tl, 0.12, -1);
});
// ---------------------------------------------------------------- S07 8.571–10.286: stagnant water — the hidden passenger
shot(8.5714, 10.2857, (ctx, tl, t) => {
    const rise = span(t, 9.857, 10.29);
    const c = cam([[0, { y: 120, z: 1.12 }], [1.28, { y: 60, z: 1.0 }], [1.72, { y: -240, z: 1.04 }]], tl, t, { hand: 3 });
    const WL = 1560;
    layer(ctx, c, 0.3, () => { sky(ctx, t, { sx: 200, sy: 300, y1: WL }); ship(ctx, 700, WL - 140, 1.0, t, { seed: 4, flag: '#8a1a14' }); water(ctx, WL - 160, WL, t, {}); fog(ctx, 0.12, '#d8c890'); });
    layer(ctx, c, 1, () => {
        // the barrel cross-section: wood walls left/right, water inside, surface line at WL
        ctx.fillStyle = vgr(ctx, WL, H + 300, [[0, col(mix('#5a5a2a', '#6a6a1a', YEL(t)))], [0.5, '#2a2a14'], [1, '#0c0c06']]); ctx.fillRect(-300, WL, W + 600, H);
        ctx.fillStyle = 'rgba(120,130,50,0.25)'; for (let i = 0; i < 40; i++) { ellipse(ctx, hash(i) * W, WL + 40 + hash(i * 3) * 900, 3 + hash(i * 5) * 5, 3); ctx.fill(); }
        ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 6; i++) { const x = 100 + i * 180 + Math.sin(t + i) * 20; ctx.fillStyle = lg(ctx, x, WL, x + 120, WL + 800, [[0, 'rgba(220,210,120,0.22)'], [1, 'rgba(220,210,120,0)']]); poly(ctx, [[x, WL], [x + 50, WL], [x + 200, WL + 800], [x + 90, WL + 800]]); ctx.fill(); } ctx.restore();
        wrigglers(ctx, t, 60, WL, 960, 26, { depth: 160, s: 2.0 }); wrigglers(ctx, t, 60, WL + 250, 960, 14, { depth: 120, s: 1.4, seed: 7, col: 'rgba(30,26,16,0.5)' });
        // surface: meniscus + reflections + floating debris
        ctx.fillStyle = 'rgba(255,240,180,0.35)'; ctx.fillRect(-300, WL - 3, W + 600, 6);
        ctx.fillStyle = '#4a3a1a'; for (let i = 0; i < 5; i++) { ellipse(ctx, hash(i * 9) * W, WL - 2, 24, 5, 0.2); ctx.fill(); }
        // pupae hatching: adults climb out as the motif plays, then lift off
        for (let i = 0; i < 7; i++) {
            const t0 = 9.4 + i * 0.12, k = span(t, t0, t0 + 0.4), x = 140 + i * 130 + hash(i) * 40;
            if (k <= 0) continue;
            const fly = span(t, 9.857 + i * 0.03, 10.29), y = WL - 20 - k * 30 - easeIn(fly, 2) * (600 + i * 60);
            mosquito(ctx, x + Math.sin(t * 5 + i) * 20 * fly, y, 0.85, t, { ang: -0.2 - fly * 0.4, beat: fly > 0 ? 1 : 0.3, legs: fly > 0.1 ? 'fly' : 'land' });
        }
        swarm(ctx, t, 540, WL - 300 - rise * 500, Math.floor(rise * 40), { spread: [400, 200], size: 1.4, seed: 4 });
        // barrel staves framing the shot
        for (const sx of [-1, 1]) { ctx.fillStyle = lg(ctx, sx < 0 ? 0 : W, 0, sx < 0 ? 120 : W - 120, 0, [[0, '#1a0e06'], [1, '#5a3a20']]); ctx.fillRect(sx < 0 ? -300 : W - 110, -2000, 410, 5000); ctx.fillStyle = '#2a2a26'; ctx.fillRect(sx < 0 ? 60 : W - 110, -2000, 50, 5000); }
    });
    glow(ctx, 540, WL - 300, 500, '#f0e070', 0.15 + 0.2 * rise);
    flashIn(ctx, tl, 0.1, '#e8e080', 0.4);
});
cap(8.7, 11.3, ['Ships brought a', 'hidden passenger.'], ['hidden', 'passenger']);
// ---------------------------------------------------------------- S08 10.286–12.0: the swarm over the crowd; a slap on the clap
shot(10.2857, 12.0, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.12, y: 40 }], [1.71, { z: 1.0, y: -20 }]], tl, t, { hand: 5 });
    layer(ctx, c, 0.2, () => sky(ctx, t, { sx: 600, sy: 200, y1: 800 }));
    layer(ctx, c, 0.5, () => { cobbles(ctx, -400, 1040, 1500, 1800, { seed: 5 }); houseRow(ctx, -300, 6, 1050, t, { seed: 17, h: 640, w: 300, lampK: 0.5 }); haze(ctx, t, 1000, 80, 0.3); });
    layer(ctx, c, 0.8, () => { drawCrowd(ctx, t, row(81, 7, -160, 1260, 1260, 0.55, { each: i => ({ kind: 'idle', react: [10.714 + (i % 3) * 0.86, i % 2 ? POSE.slapNeck : POSE.wipeBrow] }) })); });
    layer(ctx, c, 0.8, () => swarm(ctx, t, 540 + Math.sin(t) * 120, 700, 70, { spread: [520, 240], size: 1.5, seed: 12 }));
    layer(ctx, c, 1, () => {
        cobbles(ctx, -400, 1300, 1500, 2200, { seed: 8 });
        drawCrowd(ctx, t, [
            { seed: 11, ch: CAST.merchant, x: 320, y: 1880, s: 1.15, dir: 1, emo: 'neutral', pf: KF([[10.29, pz(idlePose(10.29, { x: 320, y: 1880, s: 1.15, seed: 2 }), { f: E('neutral'), turn: 0.3 })], [10.65, { x: 320, y: 1880, s: 1.15, turn: 0.2, f: E('worry'), look: [-1, -0.5] }], [10.714, pz({ x: 320, y: 1880, s: 1.15, turn: -0.2, head: [-0.2, 0], f: E('shout', { open: 0.6 }), sweat: 0.4, sick: 0.15 }, POSE.slapNeck)], [11.3, pz({ x: 320, y: 1880, s: 1.15, turn: 0.4, f: E('worry'), sick: 0.2, sweat: 0.6 }, { ikR: [-10, -215] })], [12, { x: 320, y: 1880, s: 1.15, turn: 0.5, f: E('worry'), sick: 0.25, sweat: 0.7, aR: [0.6, 1.8] }]]) },
            { seed: 12, ch: CAST.lady, x: 790, y: 1840, s: 1.05, dir: -1, pf: KF([[10.29, { x: 790, y: 1840, s: 1.05, face: -1, turn: 0.3, f: E('happy'), prop: PROP.fan() , aR: [0.8, 2.0] }], [11.5, { x: 790, y: 1840, s: 1.05, face: -1, turn: 0.3, f: E('happy'), prop: PROP.fan(), aR: [0.8, 2.0] }], [11.571, pz({ x: 790, y: 1840, s: 1.05, face: -1, turn: -0.3, f: E('fear'), prop: PROP.fan(), lean: -0.08 }, { aR: [2.4, 0.6], aL: [-0.4, 1.8] })], [12, pz({ x: 790, y: 1840, s: 1.05, face: -1, turn: -0.2, f: E('worry'), prop: PROP.fan() }, { aR: [1.9, 0.8], aL: [-0.4, 1.9] })]]) },
        ]);
    });
    // a big soft mosquito crossing the lens
    soft(ctx, 'm8', 4, x2 => { mosquito(x2, lerp(1300, -300, span(tl, 0.2, 1.6)), 760 + Math.sin(t * 4) * 40, 2.8, t, { flip: true, beat: 1 }); });
    zoomBlur(ctx, clap(t, 0.08) * 0.5, 400, 1300);
});
// ---------------------------------------------------------------- S09 12.0–13.714: the vendor's fever (sweat, fanning, sway)
shot(12.0, 13.7143, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.0, x: 20 }], [1.71, { z: 1.12, x: -10, y: -40 }]], tl, t, { hand: 5, kick: 0.004 });
    soft(ctx, 's9', 5, x2 => { sky(x2, t, { sx: 300, sy: 500, y1: 1000 }); shambles(x2, -200, 1300, 1500, t, { h: 700, seed: 6 }); drawCrowd(x2, t, row(91, 5, -100, 1200, 1500, 0.6, { each: i => ({ kind: 'walk', speed: 90, t0: 12, flat: true }) })); });
    fog(ctx, 0.1, '#e0d070');
    layer(ctx, c, 1, () => {
        const sick = lerp(0.3, 0.6, tl / 1.71), sway = Math.sin(t * 2.2) * 0.05;
        fig(ctx, CAST.vendor, KF([
            [12.0, { x: 540, y: 2060, s: 2.3, turn: 0.15, f: E('sick', { eye: 0.75 }), sick, sweat: 1, lean: sway, prop: PROP.fan(), aR: [0.9, 2.1], aL: [-0.15, 0.2] }],
            [12.43, pz({ x: 540, y: 2060, s: 2.3, turn: 0.05, f: E('pain', { eye: 0.4 }), sick, sweat: 1, lean: -0.06, prop: PROP.fan('L') }, { aR: [2.3, 1.9], hR: 'flat' }, { aL: [-0.6, 1.9] })],
            [12.86, pz({ x: 540, y: 2060, s: 2.3, turn: 0.1, f: E('sick', { eye: 0.55 }), sick, sweat: 1, lean: 0.05, prop: PROP.fan('L') }, { aR: [2.25, 1.95], hR: 'flat' }, { aL: [-0.6, 2.1] })],
            [13.3, { x: 540, y: 2060, s: 2.3, turn: 0.25, f: E('dying', { eye: 0.35 }), sick, sweat: 1, lean: 0.1, head: [0.15, 0], prop: PROP.fan('L'), aR: [0.3, 0.6], aL: [-0.5, 2.1] }],
            [13.72, { x: 560, y: 2060, s: 2.3, turn: 0.25, f: E('dying', { eye: 0.25 }), sick, sweat: 1, lean: 0.16, head: [0.25, 0], prop: PROP.fan('L'), aR: [0.2, 0.3], aL: [-0.3, 1.2] }],
        ], (tt, p) => ({ blink: blinkAt(tt, 4) })), t, LIGHT.sick, { slot: 'v' });
        flies(ctx, t, 640, 900, 4, 120);
    });
    haze(ctx, t, 900, 500, 0.08 + 0.05 * Math.sin(t * 3), '#f0e080');
    whipIn(ctx, tl, 0.1, 1);
});
cap(12.05, 14.6, 'Then the fever began.', ['fever']);
// ---------------------------------------------------------------- S10 13.714–15.429: a man collapses; the street recoils
shot(13.7143, 15.4286, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.0, x: -40 }], [1.2, { z: 1.08, x: 20, y: 40 }], [1.71, { z: 1.16, x: 30, y: 80 }]], tl, t, { hand: 6 });
    layer(ctx, c, 0.25, () => sky(ctx, t, { sx: 800, sy: 260, y1: 760 }));
    layer(ctx, c, 0.5, () => { cobbles(ctx, -500, 1050, 1600, 1800, { seed: 6 }); houseRow(ctx, -500, 7, 1060, t, { seed: 22, h: 640, w: 300, signP: 0.7 }); haze(ctx, t, 1000, 70, 0.3); });
    layer(ctx, c, 1, () => {
        cobbles(ctx, -500, 1060, 1600, 2200, { seed: 22 });
        puddle(ctx, 300, 1500, 140, 30, t);
        const fallT = 15.0, rc = 14.95;
        drawCrowd(ctx, t, [
            ...row(101, 6, -260, 1340, 1220, 0.62, { each: (i, r) => ({ kind: 'idle', dir: i < 3 ? 1 : -1, react: [rc + (i % 3) * 0.08, i % 2 ? POSE.recoil : POSE.coverMouth, 'fear'] }) }),
            ...row(102, 3, -100, 1200, 1420, 0.78, { each: (i) => ({ kind: 'idle', dir: i === 0 ? 1 : -1, react: [rc + 0.05 + i * 0.07, i === 1 ? POSE.point : POSE.recoil, 'terror'] }) }),
            { y: 1720, draw: (cx, tt) => fig(cx, CAST.merchant, KF([
                [13.71, { x: 140, y: 1720, s: 1.0, face: 1, turn: 0.5, f: E('sick'), sick: 0.55, sweat: 1, fL: [-30, 252], fR: [40, 240], lean: 0.05 }],
                [14.14, { x: 260, y: 1720, s: 1.0, face: 1, turn: 0.4, f: E('pain'), sick: 0.6, sweat: 1, lean: -0.12, fL: [10, 252], fR: [-40, 252], aL: [-1.2, 1.0], aR: [1.0, 0.8], head: [-0.25, 0] }],
                [14.57, { x: 330, y: 1720, s: 1.0, face: 1, turn: 0.2, f: E('dying', { open: 0.6 }), sick: 0.65, sweat: 1, lean: 0.15, crouch: 40, fL: [-30, 240], fR: [40, 252], aL: [0.4, 0.6], aR: [0.9, 0.4], head: [0.2, 0], hatOff: 0.3, rot: 0.15 }],
                [15.0, { x: 360, y: 1720, s: 1.0, face: 1, turn: 0.1, f: E('dying', { eye: 0.1, open: 0.5 }), sick: 0.7, sweat: 1, lean: 0.1, crouch: 30, fL: [-50, 240], fR: [30, 252], aL: [2.4, 0.3], aR: [2.2, 0.4], head: [0.3, 0], hatOff: 1, rot: 1.45 }, v => easeIn(v, 2.2)],
                [15.12, { x: 360, y: 1720, s: 1.0, face: 1, turn: 0.1, f: E('dying', { eye: 0, open: 0.4 }), sick: 0.7, sweat: 1, lean: 0.12, crouch: 30, fL: [-50, 240], fR: [30, 252], aL: [2.6, 0.2], aR: [2.3, 0.3], head: [0.4, 0], hatOff: 1, rot: 1.38 }],
                [15.43, { x: 360, y: 1720, s: 1.0, face: 1, turn: 0.1, f: E('dying', { eye: 0, open: 0.4 }), sick: 0.7, sweat: 1, lean: 0.12, crouch: 30, fL: [-50, 240], fR: [30, 252], aL: [2.6, 0.2], aR: [2.3, 0.3], head: [0.4, 0], hatOff: 1, rot: 1.42 }],
]), tt, LIGHT.sun, { slot: 'mc' }) },
        ]);
    });
    zoomBlur(ctx, hit([15.0], t, 0.1) * 1, 420, 1600);
    if (t > 15.0) { const k = hitAt([15.0], t, 0.12); grade(ctx, '#000', 0.15 * k, 'source-over'); }
});
// ---------------------------------------------------------------- S11 15.429–17.143: yellow faces appear at the windows, one per beat
shot(15.4286, 17.1429, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.12, y: -60, x: -40 }], [1.71, { z: 1.0, y: 40, x: 60 }]], tl, t, { hand: 4 });
    const beats = [15.4286, 15.857, 16.2857, 16.714];
    const faceAt = (i) => (cx, x, y, ww, wh, tt) => {
        const k = easeOut(span(tt, beats[i], beats[i] + 0.15), 3); if (k <= 0) return;
        const ch = [CAST.quaker, CAST.freeW, CAST.boy, CAST.lady][i];
        cx.save(); cx.beginPath(); cx.rect(x - ww / 2, y - wh / 2, ww, wh); cx.clip(); cx.translate(x, y + wh * 0.3 + (1 - k) * 100); cx.scale(0.8, 0.8); cx.strokeStyle = INK; cx.lineWidth = 3;
        cx.fillStyle = col(ch.coat || ch.gown); ellipse(cx, 0, 110, 70, 60); cx.fill(); cx.stroke();
        drawHead(cx, ch, { turn: [0.2, -0.3, 0.1, -0.2][i], f: E(['sick', 'pain', 'dying', 'sick'][i]), sick: 1, sweat: 1, t: tt, look: [0, -0.3] }); cx.restore();
    };
    layer(ctx, c, 0.6, () => { sky(ctx, t, { sx: 900, sy: 200, y1: 600 }); });
    layer(ctx, c, 1, () => {
        ctx.save(); ctx.translate(540, 1000); ctx.scale(1.75, 1.75); ctx.translate(-560, -1000);
        house(ctx, 40, 1900, 560, 1300, t, { seed: 41, floors: 3, bays: 2, doorBay: 0, brick: '#8a4430', faces: [faceAt(0), faceAt(1), faceAt(2), faceAt(3)], lit: 0.2, shut: 0 });
        house(ctx, 600, 1900, 560, 1240, t, { seed: 42, floors: 3, bays: 2, doorBay: 1, brick: '#7a3a2a', shut: 0.8, sign: { kind: 'apoth', swing: 0.15 } });
        ctx.restore();
        swarm(ctx, t, 560, 900, 30, { spread: [400, 300], size: 1.4, seed: 21 });
    });
    for (const b of beats) zoomBlur(ctx, hitAt([b], t, 0.07) * 0.5);
    flashIn(ctx, tl, 0.1, '#f0e070', 0.35);
});
cap(15.5, 18.1, ['Skin and eyes', 'turned yellow.'], ['yellow']);
// ---------------------------------------------------------------- S12 17.143–18.857: the family at the bedside (the jig)
function bedroomFamily(ctx, t, o) {
    sickroom(ctx, t, { day: o.day || 0, wx: 720, wy: 260, view: (cx, x, y, w, h, tt) => { cx.save(); cx.beginPath(); cx.rect(x, y, w, h); cx.clip(); sky(cx, tt, { y0: y - 100, y1: y + h, sx: x + w * 0.6, sy: y + 100 }); skyline(cx, x - 200, y + h, 0.35, tt, { col: '#6a5a40', church: 360 }); cx.restore(); } });
    candle(ctx, 140, 1320, 1.25, t, { seed: 5, k: o.candle ?? 1, gust: o.gust || 0 });
    bed(ctx, 560, 1700, 1.15, t);
}
shot(17.1429, 18.8571, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.22, x: 40, y: 640 }], [1.71, { z: 1.3, x: -20, y: 680 }]], tl, t, { hand: 4 });
    layer(ctx, c, 1, () => {
        bedroomFamily(ctx, t, {});
        patient(ctx, CAST.father, 250, 1460, 1.45, t, { sick: 0.75, f: E('sick', { eye: 0.4 }), sweat: 1, look: [0.6, 0], rot: -1.4 });
        sheet(ctx, 600, 1640, 1.15, t, { breath: 3 });
        // mother kneels at the bedside holding his hand; the girl clings to her and cries
        fig(ctx, CAST.mother, KF([[17.14, { x: 560, y: 1980, s: 1.45, face: -1, turn: 0.5, crouch: 150, lean: 0.25, f: E('worry'), tears: 0.4, ikR: [150, -150], ikL: [120, -120], fL: [-60, 200], fR: [40, 252] }],
            [18.0, { x: 560, y: 1980, s: 1.45, face: -1, turn: 0.6, crouch: 160, lean: 0.32, f: E('grief'), tears: 1, ikR: [160, -160], ikL: [130, -110], head: [0.12, 0], fL: [-60, 200], fR: [40, 252] }],
            [18.86, { x: 560, y: 1980, s: 1.45, face: -1, turn: 0.6, crouch: 160, lean: 0.3, f: E('grief'), tears: 1, ikR: [160, -160], ikL: [130, -120], head: [0.18, 0], fL: [-60, 200], fR: [40, 252] }]],
            (tt, p) => ({ crouch: p.crouch + Math.sin(tt * 9) * 3 })), t, LIGHT.candle, { slot: 'mo' });
        fig(ctx, CAST.girl, KF([[17.14, pz({ x: 820, y: 1990, s: 1.5, face: -1, turn: 0.4, f: E('fear'), tears: 0.5 }, { ikL: [70, -140], ikR: [80, -120] })], [17.57, pz({ x: 800, y: 1990, s: 1.5, face: -1, turn: 0.1, f: E('grief'), tears: 1, head: [-0.15, 0] }, { ikL: [70, -140], ikR: [80, -120] })], [18.86, pz({ x: 800, y: 1990, s: 1.5, face: -1, turn: -0.2, f: E('grief'), tears: 1, head: [0.1, 0] }, { ikL: [60, -150], ikR: [70, -130] })]],
            (tt, p) => ({ crouch: Math.abs(Math.sin(tt * 7)) * 5 })), t, LIGHT.candle, { slot: 'gi' });
    });
    motes(ctx, t, 30, [0, 0, W, H], { a: 0.3, col: '#ffc080' });
    flashIn(ctx, tl, 0.12, '#ffc070', 0.35);
}, { post: { grade: 'rgba(120,60,20,0.12)' } });
// ---------------------------------------------------------------- S13 18.857–20.571: doctors rush through the street (toward camera)
function streetCorridor(ctx, t, o = {}) {
    const vx = W / 2 + (o.vpx || 0), vy = o.vpy ?? 860;
    sky(ctx, t, { sx: vx, sy: vy - 120, y1: vy + 40, top: o.skyTop, mid: o.skyMid, hor: o.skyHor });
    if (o.skyline !== false) skyline(ctx, vx - 600, vy + 10, 0.32, t, { col: '#6a5a44', church: 1900, w: 3800 });
    const L = facadeTex('L' + (o.key || ''), 9, { seed: 3, lampK: o.lit ?? 0.6, each: o.each }), R = facadeTex('R' + (o.key || ''), 9, { seed: 7, lampK: o.lit ?? 0.6, each: o.each });
    cobbles(ctx, -600, vy, W + 600, H + 300, { pow: 2.4, rows: 34, seed: 31, col: o.ground || '#6a5a44' });
    perspWall(ctx, L, -620, -600, H + 420, vx - 70, vy - 230, vy + 18, { shade: '#2a2014', farA: 0.5, nearA: 0.05, zr: 10 });
    perspWall(ctx, R, W + 620, -600, H + 420, vx + 70, vy - 230, vy + 18, { shade: '#2a2014', farA: 0.5, nearA: 0.05, zr: 10 });
    haze(ctx, t, vy - 40, 90, 0.35, o.hazeCol || '#f0d890');
    return { vx, vy };
}
// a figure placed at depth z (0 near .. 1 far) on the corridor floor
function zPlace(vx, vy, xOff, z, s0 = 1.3) { const k = 1 / (1 + z * 9); return { x: vx + xOff * k, y: vy + (H + 140 - vy) * k, s: s0 * k }; }
shot(18.8571, 20.5714, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.0 }], [1.71, { z: 1.1, y: 30 }]], tl, t, { hand: 7 });
    layer(ctx, c, 1, () => {
        const { vx, vy } = streetCorridor(ctx, t, { lit: 0.8 });
        const items = [];
        // townsfolk at the sides watching, pointing; doors open
        for (let i = 0; i < 8; i++) { const z = 0.15 + i * 0.12, side = i % 2 ? 1 : -1, P0 = zPlace(vx, vy, side * 640, z); items.push({ seed: 130 + i, x: P0.x, y: P0.y, s: P0.s, dir: -side, kind: 'idle', react: [19.29 + (i % 4) * 0.43, i % 2 ? POSE.point : POSE.coverMouth, 'worry'], flat: z > 0.5 }); }
        // the doctors run toward the camera; z shrinks with time
        [[CAST.drRush, -320, 0], [CAST.drB, 340, 0.18]].forEach(([ch, xo, lag], k) => {
            const z = lerp(0.5, 0.0, span(t, 18.86 + lag * 0.4, 20.57)), P0 = zPlace(vx, vy, xo, z, 1.25);
            items.push({ y: P0.y, draw: (cx, tt) => fig(cx, ch, tt2 => { const p = walkPose(tt2, { X: () => P0.x, y: P0.y, s: P0.s, dir: k ? -1 : 1, run: 1, step: BEAT / 2, stride: 60, lift: 60, turn: 0.15 }); p.turn = k ? 0.2 : -0.2; p.f = E('stern', { open: 0.3 }); p.sweat = 0.6; p.prop = PROP.bag(k ? 'R' : 'L'); if (k) p.aR = [-0.1, 0.4]; else p.aL = [0.1, 0.3]; p.flare = 0.8; return p; }, tt, LIGHT.dusk, { slot: 'dr' + k, noSecondary: true }) });
        });
        drawCrowd(ctx, t, items);
        swarm(ctx, t, vx, vy - 200, 26, { spread: [300, 120], size: 1, seed: 33 });
    });
    soft(ctx, 's13', 5, x2 => { lantern(x2, 980, 260, t, 1, 3); smokeColumn(x2, 100, 1700, t, { seed: 4, s: 2, a: 0.25 }); });
    whipIn(ctx, tl, 0.14, -1);
}, { post: { grade: 'rgba(140,60,20,0.1)' } });
cap(18.9, 21.45, ['Doctors rushed', 'from house to house.'], ['Doctors']);
