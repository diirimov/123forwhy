// ============================================================================
// KURU V2 film · shots, part C (34.286 – 48.0 s): night — the 1957 investigation; the funeral.
// Night (bars 21–24, Phrygian, no flute): a giggle far away 36.972, the tired haa.. haa.. 39.64 / 40.07 / 40.50 / 40.93.
// Funeral (bars 25–28, the flute returns 41.14): gig answer 42.43, d5 answer 44.14, the wheeze 44.571, falling hysteria
// 46.93–47.74, then the bar-29 impact at 48.0.
// The funeral is shown with restraint: mourners, a body wrapped in bark cloth and leaves, hands, smoke; nothing graphic.
// ============================================================================
'use strict';
// ---------------------------------------------------------------- props: hurricane lamp, microscope, notebook
function hurricaneLamp(ctx, x, y, s, t, k = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    glow(ctx, 0, -120, 700, '#ffb050', 0.4 * k * flick(t, 4), 'lighter');
    ctx.fillStyle = '#2a2018'; ctx.fillRect(-70, -20, 140, 26); ctx.fillRect(-50, -250, 100, 18);
    ctx.strokeStyle = '#3a3028'; ctx.lineWidth = 6; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 66, -10); ctx.lineTo(sd * 52, -240); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, -280, 40, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = rg(ctx, 0, -120, 10, 90, [[0, `rgba(255,240,200,${0.9 * k})`], [0.5, `rgba(255,190,100,${0.35 * k})`], [1, 'rgba(255,190,100,0.08)']]); ctx.beginPath(); ctx.ellipse(0, -120, 62, 100, 0, 0, TAU); ctx.fill();
    flame(ctx, 0, -84, 16, 70 * flick(t, 2), t, k, 3);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(-24, -130, 12, 60, 0, 0, TAU); ctx.stroke();
    ctx.restore();
}
function microscope(ctx, x, y, s, lx = -0.6) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const metal = (a, b) => lg(ctx, a, 0, b, 0, [[0, '#0c0c0e'], [0.35 + lx * -0.2, '#5a5a62'], [0.5, '#1a1a20'], [1, '#08080a']]);
    ctx.fillStyle = metal(-150, 150); ctx.beginPath(); ctx.moveTo(-150, 0); ctx.lineTo(150, 0); ctx.lineTo(120, -50); ctx.lineTo(-120, -50); ctx.closePath(); ctx.fill();
    ctx.fillStyle = metal(20, 90); ctx.beginPath(); ctx.moveTo(30, -50); ctx.quadraticCurveTo(120, -200, 60, -360); ctx.lineTo(20, -340); ctx.quadraticCurveTo(70, -200, -10, -50); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#121216'; ctx.fillRect(-100, -170, 160, 20);   // stage
    ctx.fillStyle = 'rgba(200,220,255,0.5)'; ctx.fillRect(-70, -176, 90, 6);   // slide
    ctx.save(); ctx.translate(-10, -330); ctx.rotate(-0.35); ctx.fillStyle = metal(-30, 30); ctx.fillRect(-28, -120, 56, 240); ctx.fillStyle = '#c0a060'; ctx.fillRect(-30, -40, 60, 10); ctx.fillStyle = metal(-20, 20); ctx.fillRect(-20, -190, 40, 80); ctx.restore();
    ctx.fillStyle = '#2a2a30'; ellipse(ctx, 40, -250, 26, 26); ctx.fill(); ctx.fillStyle = '#c0a060'; ellipse(ctx, 40, -250, 10, 10); ctx.fill();
    ctx.restore();
}
// open notebook with handwritten lines; o.q (0..1) a question mark being written
function notebook(ctx, x, y, s, rot, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-410, -270, 840, 560);
    for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, sd * 400, 0, 0, 0, [[0, '#d8ccac'], [0.85, '#efe6cc'], [1, '#b8a882']]); ctx.fillRect(sd > 0 ? 0 : -400, -280, 400, 560); }
    ctx.strokeStyle = 'rgba(80,110,160,0.25)'; ctx.lineWidth = 1.5; for (let k = 0; k < 15; k++) { ctx.beginPath(); ctx.moveTo(-390, -220 + k * 34); ctx.lineTo(390, -220 + k * 34); ctx.stroke(); }
    const lines = o.lines ?? 14; scribbles(ctx, -370, -226, 330, Math.min(15, lines), 7, 'rgba(25,25,70,0.8)', 34); scribbles(ctx, 30, -226, 330, Math.max(0, lines - 7), 8, 'rgba(25,25,70,0.8)', 34);
    ctx.fillStyle = 'rgba(25,25,70,0.85)'; ctx.font = 'italic 600 40px "Cormorant Garamond"'; ctx.textAlign = 'left'; ctx.fillText(o.head || 'Kuru — Okapa, 1957', -370, -246);
    if (o.q) { const q = clamp(o.q); ctx.save(); ctx.strokeStyle = 'rgba(25,25,70,0.9)'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); const N = Math.floor(40 * q);
        for (let i = 0; i <= N; i++) { const u = i / 40, a = -Math.PI * 0.9 + u * Math.PI * 1.6; const px = 200 + (u < 0.62 ? Math.cos(a) * 70 : 0), py = (u < 0.62 ? -40 + Math.sin(a) * 70 : -40 + 70 + (u - 0.62) * 160); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
        if (q > 0.95) { ctx.fillStyle = 'rgba(25,25,70,0.9)'; ellipse(ctx, 200, 150, 9, 9); ctx.fill(); } ctx.restore(); }
    ctx.restore();
}
// ---------------------------------------------------------------- 34.286 – 36.0: night falls on the hamlet; a field lamp in a tent
shot(34.286, 36.0, (ctx, tl, t, d) => {
    const u = easeInOut(span(tl, 0, d), 2), cam = { x: 40, y: lerp(-160, 40, u), z: lerp(1.0, 1.12, u), r: 0 }, Lt = LIGHTS.night;
    villageSet(ctx, t, cam, { tod: 'night', mist: 1.3, smoke: 0.35, fires: [[300, 1600, 0.5]], mid: (c) => {
        // the patrol post tent: canvas lit from inside by a hurricane lamp, a figure's silhouette writing
        c.save(); c.translate(760, 1600); c.fillStyle = lg(c, -170, 0, 170, 0, [[0, '#3a2c1c'], [0.5, '#c89a5a'], [1, '#3a2c1c']]); c.beginPath(); c.moveTo(-180, 0); c.lineTo(0, -240); c.lineTo(180, 0); c.closePath(); c.fill();
        glow(c, 0, -80, 380, '#ffb050', 0.4 * flick(t, 6), 'lighter'); c.fillStyle = 'rgba(30,20,10,0.65)'; ellipse(c, 30, -80, 26, 32); c.fill(); c.fillRect(10, -50, 50, 60); c.restore();
        figure(c, 380, 1640, 0.5, Object.assign({ seed: 3 }, PERS.m1), idlePose(t, { dir: 1, over: { sit: 1, hy: -30, turn: 0.5 } }), LIGHTS.fire, t);
        figure(c, 220, 1640, 0.46, Object.assign({ seed: 6 }, PERS.e1), idlePose(t, { dir: 1, over: { sit: 1, hy: -30, turn: 0.6 } }), LIGHTS.fireR, t);
    } });
    stamp(ctx, t, 34.45, 35.95, 'Okapa, Eastern Highlands · 1957', { y: 250, size: 44 });
}, { post: { grade: 'rgba(20,30,70,0.24)' } });
// 36.0 – 37.714: the interview by the fire. The researcher writes, an elder explains; behind them a sick girl lies by
// her mother — on the far-away giggle (36.97) she laughs, and everyone turns
shot(36.0, 37.714, (ctx, tl, t, d) => {
    const u = easeInOut(span(tl, 0, d), 2), cam = { x: lerp(-20, 40, u), y: 200, z: lerp(1.38, 1.46, u), r: 0 }, g = pulses([36.972], t, 0.4), look = easeInOut(span(t, 37.05, 37.35), 2);
    hutInterior(ctx, t, cam, { fx: 540, fy: 1700, fs: 1.0 });
    L(ctx, cam, 0.85, () => {   // the girl and her mother at the back, wrapped against the cold
        figure(ctx, 760, 1560, 0.62, Object.assign({ seed: 5 }, PERS.w2), idlePose(t, { dir: -1, over: { sit: 1, hy: -20, turn: 0.4, handN: [-120, 60], ex: { browIn: 0.9, tear: 0.4, lookX: -0.4 } } }), LIGHTS.fire, t);
        figure(ctx, 900, 1580, 0.5, SUFF.g, idlePose(t, { dir: -1, over: { kneel: 1, lean: 0.25, tremor: 0.8, turn: 0.2, ex: Object.assign(laughEx(t, 'lf', { fear: 1, tear: 1, gain: 1.4 }), { jaw: 0.4 * g }) } }), LIGHTS.fire, t);
    });
    L(ctx, cam, 1, () => {
        figure(ctx, 300, 1800, 0.9, Object.assign({ seed: 7 }, PERS.r1), idlePose(t, { dir: 1, over: { sit: 1, hy: -40, lean: 0.15, turn: lerp(0.45, 0.2, look), handN: [170, 120], handF: [140, 140],
            hold: (c, hN) => { c.save(); c.translate(hN[0] - 30, hN[1] - 10); c.rotate(0.3); c.fillStyle = '#e8dcbc'; c.fillRect(-60, -40, 120, 80); scribbles(c, -54, -26, 100, 4, 3, 'rgba(30,30,70,0.7)', 16); c.restore(); },
            ex: { lookY: lerp(0.5, 0, look), lookX: lerp(0.2, 0.6, look), browIn: 0.3 + 0.4 * look } } }), LIGHTS.fireR, t);
        figure(ctx, 790, 1820, 0.92, Object.assign({ seed: 3 }, PERS.m1), idlePose(t, { dir: -1, over: { sit: 1, hy: -40, turn: lerp(0.4, 0.1, look), handN: [-60 + 30 * Math.sin(t * 3) * (1 - look), -40], handF: [-40, 80], ex: { jaw: 0.15 * Math.abs(Math.sin(t * 7)) * (1 - look), browIn: 0.5 + 0.4 * look, lookX: lerp(-0.5, 0.4, look) } } }), LIGHTS.fire, t);
    });
    edgeDark(ctx, 0.45, 0.5);
}, { post: { grade: 'rgba(90,40,20,0.22)' } });
// 37.714 – 39.429: the field desk — the map of New Guinea, the cases marked one by one on the percussion; photographs
// of the sick (mostly women and children); notes; the microscope
shot(37.714, 39.429, (ctx, tl, t, d) => {
    const u = easeInOut(span(tl, 0, d), 2), cam = { x: lerp(-60, 30, u), y: lerp(60, -20, u), z: lerp(1.05, 1.16, u), r: lerp(-0.03, 0.01, u) };
    L(ctx, cam, 0.9, () => {
        desk(ctx, t, { lampX: 220, lampY: 300 });
        const M = { x: 150, y: 520, k: 48, lon0: 141, lat0: -2 };
        paper(ctx, 560, 820, 900, 640, -0.04, { seed: 4, draw: (c, w, h) => { c.save(); c.translate(-w / 2, -h / 2); const marks = (i) => { const tm = 37.8 + i * 0.055; return easeOut(clamp((t - tm) / 0.1)); }; ngMap(c, { x: 40, y: 60, k: 50, lon0: 141, lat0: -2 }, { marks, foreGlow: easeOut(span(t, 38.2, 38.8)) }); c.restore(); } });
        // photographs of patients (women and children), pinned
        const ph = (x, y, rot, P, ex, cap, pin) => photo(ctx, x, y, 250, 300, rot, (c, w, h) => { c.fillStyle = '#6a6a60'; c.fillRect(0, 0, w, h); face(c, w / 2, h * 0.46, 0.36, P, ex, LIGHTS.sun, t, {}); }, { caption: cap, pin });
        ph(220, 1290, -0.12, SUFF.g, { browIn: 0.8, smile: 0.3, wide: 0.3, lookX: 0.1 }, 'girl, 9', true);
        ph(520, 1340, 0.06, OPEN.P, { browIn: 0.9, smile: 0.4, tear: 0.4 }, 'woman, 30', true);
        ph(820, 1270, 0.1, Object.assign({ seed: 5 }, PERS.w2), { browIn: 0.8, smile: 0.25, lookX: -0.2 }, 'woman, 24', true);
        notebook(ctx, 560, 1760, 0.8, 0.04, t, { lines: 10 + Math.floor(u * 6) });
        microscope(ctx, 930, 1680, 0.9);
        hurricaneLamp(ctx, 140, 640, 0.9, t);
    });
}, { post: { grade: 'rgba(90,50,20,0.2)' } });
// 39.429 – 40.5: the notebook — under the case notes, a question mark is written on the first tired 'haa'
shot(39.429, 40.5, (ctx, tl, t, d) => {
    const u = easeInOut(span(tl, 0, d), 2), nud = pulses([39.643, 40.071], t, 0.25), cam = { x: 40, y: 380 + 30 * u, z: lerp(1.7, 1.95, u) * (1 + 0.015 * nud), r: -0.02 };
    L(ctx, cam, 1, () => { desk(ctx, t, { lampX: 120, lampY: 700 }); notebook(ctx, 560, 1000, 1.05, -0.03, t, { lines: 13, q: easeInOut(span(t, 39.64, 40.2), 2), head: 'Cause? — Okapa, 1957' }); hurricaneLamp(ctx, 60, 760, 1.0, t, 0.9 + 0.2 * nud); });
}, { post: { grade: 'rgba(90,50,20,0.22)' } });
// 40.5 – 41.143: the researcher by the lamp; on each distant 'haa' he lifts his eyes toward the dark doorway
shot(40.5, 41.143, (ctx, tl, t) => {
    const P = Object.assign({ seed: 7 }, PERS.r1), h = pulses([40.5, 40.929], t, 0.3);
    const ex = { lookX: -0.4 * h, lookY: 0.4 * (1 - h), browIn: 0.5 + 0.3 * h, browUp: 0.3 * h, press: 0.3, frown: 0.2 };
    cuFace(ctx, t, P, ex, LIGHTS.lamp, { s: 1.9, x: 600, y: 860, key: 'res', bgo: { tod: 'night', blur: 14, house: false, fire: true, fireX: 160 } });
    edgeDark(ctx, 0.45, 0.5);
}, { post: { grade: 'rgba(90,50,20,0.22)' } });
// ---------------------------------------------------------------- the funeral (41.143 – 48.0)
// mourners in a ring around a body wrapped in bark cloth and leaves on a low bier, smoke, evening light
function funeralSet(ctx, t, cam, o = {}) {
    const Lt = LIGHTS.dusk;
    villageSet(ctx, t, cam, { tod: 'dusk', sunX: 220, sunY: 700, sunA: 0.6, dof: o.dof ?? 2.5, mist: 1.4, smoke: 0.6, noFg: o.noFg, mid: (c) => {
        // men standing at the back of the circle, heads bowed
        [[330, 1470, 0.44, 3, 1], [470, 1455, 0.42, 13, 1], [680, 1455, 0.42, 14, -1], [820, 1470, 0.44, 15, -1]].forEach(([x, y, s, sd, dir], i) =>
            figure(c, x, y, s, Object.assign({ seed: sd }, i === 1 ? PERS.e1 : PERS.m1), idlePose(t + i, { dir, over: { turn: 0.15, lean: 0.12, ex: { lookY: 0.8, browIn: 0.6, press: 0.3 } } }), Lt, t));
    }, near: (c) => {
        lightPool(c, 560, 1700, 720, '#ffb070', 0.3);
        // the women kneel close around the bier
        [[170, 1770, 0.62, 'w2', 1, 20], [330, 1700, 0.56, 'e1', 1, 21], [800, 1700, 0.56, 'w1', -1, 22], [950, 1770, 0.62, 'w2', -1, 23]].forEach(([x, y, s, p, dir, sd], i) =>
            figure(c, x, y, s, Object.assign({ seed: sd }, PERS[p]), idlePose(t + i, { dir, over: { kneel: 1, turn: 0.35, lean: 0.25, handN: [170, 60], handF: [120, 90], ex: { lookY: 0.8, lookX: dir * 0.3, browIn: 0.85, tear: 0.6, stream: 0.4, press: 0.35 } } }), Lt, t));
        // the bier: poles on forked stakes; the body wrapped in bark cloth, cordyline leaves laid on it
        c.save(); c.translate(560, 1860);
        c.strokeStyle = '#2a1a0e'; c.lineWidth = 16; c.lineCap = 'round';
        for (const x of [-230, 230]) { c.beginPath(); c.moveTo(x, 70); c.lineTo(x, -10); c.moveTo(x, -10); c.lineTo(x - 18, -34); c.moveTo(x, -10); c.lineTo(x + 18, -34); c.stroke(); }
        c.lineWidth = 12; for (const y of [-26, 6]) { c.beginPath(); c.moveTo(-290, y); c.lineTo(290, y); c.stroke(); }
        c.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(c, 0, 70, 300, 24); c.fill();
        c.fillStyle = lg(c, 0, -110, 0, 0, [[0, '#b08a5a'], [0.6, '#7a5634'], [1, '#3a2614']]); c.beginPath(); c.roundRect(-250, -110, 500, 96, 48); c.fill();
        c.strokeStyle = 'rgba(40,20,8,0.45)'; c.lineWidth = 3; for (let k = 0; k < 11; k++) { c.beginPath(); c.moveTo(-220 + k * 44, -106); c.quadraticCurveTo(-210 + k * 44, -60, -216 + k * 44, -16); c.stroke(); }
        c.strokeStyle = '#3a2410'; c.lineWidth = 7; for (const x of [-150, 10, 160]) { c.beginPath(); c.moveTo(x, -110); c.lineTo(x + 6, -14); c.stroke(); }
        for (let k = 0; k < 6; k++) { c.save(); c.translate(-190 + k * 76, -112); c.rotate(-0.35 + k * 0.14); c.fillStyle = k % 2 ? '#8a1a2a' : '#3e6a26'; c.beginPath(); c.ellipse(0, 0, 56, 12, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,220,200,0.3)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-50, 0); c.lineTo(50, 0); c.stroke(); c.restore(); }
        c.restore();
        if (o.extra) o.extra(c);
    } });
}
// 41.143 – 42.399: "It was a funeral tradition." — crane over the mourners at dusk (the flute flows again)
shot(41.143, 42.399, (ctx, tl, t, d) => {
    const u = easeInOut(span(tl, 0, d), 2), cam = { x: lerp(-40, 40, u) + 20, y: lerp(260, 340, u), z: lerp(1.3, 1.42, u), r: 0 };
    funeralSet(ctx, t, cam);
}, { post: { grade: 'rgba(90,50,40,0.2)' } });
// 42.399 – 42.857: a mourner's face — on the gig answer, an involuntary spasm of laughter breaks into her grief
shot(42.399, 42.857, (ctx, tl, t) => {
    const P = Object.assign({ seed: 22 }, PERS.w1), sp = sylls('lf', 42.3, 42.9);
    const e = suppressedEx(t, sp.map(x => x.t ?? x), { fear: 1, tear: 1, stream: 1 }); e.lookY = 0.3;
    cuFace(ctx, t, P, e, LIGHTS.dusk, { s: 2.1, y: 880, tremor: 0.8, key: 'mourn', bgo: { tod: 'dusk', blur: 14, houseX: 860, sunX: 200 } });
    edgeDark(ctx, 0.35, 0.45);
}, { post: { grade: 'rgba(90,50,40,0.22)' } });
// 42.857 – 44.143: "A final act of respect." — hands resting on the wrapped body, an old hand laying cordyline leaves
shot(42.857, 44.143, (ctx, tl, t, d) => {
    const u = easeInOut(span(tl, 0, d), 2), Lt = LIGHTS.dusk;
    cuBackdrop(ctx, t, { tod: 'dusk', key: 'resp', blur: 12, houseX: 900, sunX: 200 });
    ctx.save(); ctx.translate(0, 40 * (1 - u)); const z = 1 + 0.05 * u; ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100);
    // the bark cloth bundle across the frame
    ctx.fillStyle = lg(ctx, 0, 980, 0, 1500, [[0, '#a07a4e'], [0.5, '#6a4a2c'], [1, '#2a1a0e']]); ctx.beginPath(); ctx.moveTo(-100, 1060); ctx.bezierCurveTo(300, 960, 800, 980, 1200, 1060); ctx.lineTo(1200, 1600); ctx.lineTo(-100, 1600); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(40,20,8,0.4)'; ctx.lineWidth = 3; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.moveTo(-100 + k * 100, 1030); ctx.quadraticCurveTo(-60 + k * 100, 1300, -80 + k * 100, 1600); ctx.stroke(); }
    ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 8; for (const x of [200, 760]) { ctx.beginPath(); ctx.moveTo(x - 20, 990); ctx.quadraticCurveTo(x + 10, 1300, x - 10, 1600); ctx.stroke(); }   // binding cords
    // leaves laid down one by one (on the flute)
    const lay = easeOut(span(tl, 0.1, 0.9), 2);
    for (let k = 0; k < 4; k++) { const a = easeOut(clamp((tl - 0.1 - k * 0.22) / 0.3), 2); if (a <= 0) continue; ctx.save(); ctx.globalAlpha = a; ctx.translate(320 + k * 130, 1020 - 40 * (1 - a)); ctx.rotate(-0.5 + k * 0.3); ctx.fillStyle = k % 2 ? '#9a1a2a' : '#3e6a26'; ctx.beginPath(); ctx.ellipse(0, 0, 130, 26, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,220,200,0.3)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(120, 0); ctx.stroke(); ctx.restore(); }
    // hands: a young woman's resting, an elder's placing leaves
    hand(ctx, 230, 1120, 1.3, 1.25, 1, SKIN.w1, Lt, { curl: 0.2, back: true, armLen: 600 });
    hand(ctx, 860 - 60 * (1 - lay), 1060, 1.25, -1.0, -1, SKIN.e1, Lt, { curl: 0.35, back: true, armLen: 600 });
    hand(ctx, 600, 1180, 1.2, 1.6, 1, SKIN.g1, Lt, { curl: 0.15, back: true, armLen: 600 });
    ctx.restore();
    shafts(ctx, t, { x: 200, y: -200, ang: 0.3, n: 5, a: 0.18, w: 90, c: '#ffc890' });
    edgeDark(ctx, 0.35, 0.45);
}, { post: { grade: 'rgba(90,50,40,0.2)' } });
// 44.143 – 44.571: wide again, the fire lit, smoke rising into the dusk (d5 answer: a woman in the ring shakes)
shot(44.143, 44.571, (ctx, tl, t) => {
    const cam = { x: 20, y: 300, z: 1.2 + 0.03 * tl, r: 0 };
    funeralSet(ctx, t, cam, { extra: (c) => { firePit(c, 930, 1990, 0.6, t, 1, 4); } });
}, { post: { grade: 'rgba(90,50,40,0.2)' } });
// 44.571 – 46.286: "But infected tissue carried prions." — a lens passes over the bundle: inside it, the misfolded
// proteins glow, unseen by anyone (the wheeze 44.571 opens the lens)
shot(44.571, 46.286, (ctx, tl, t, d) => {
    const u = easeInOut(span(tl, 0, d), 2), open = easeOut(span(tl, 0, 0.35), 3), cam = { x: 20, y: 330, z: 1.35 + 0.08 * u, r: 0 };
    soft(ctx, 'funlens', 2, x => funeralSet(x, t, cam, { dof: 0, noFg: true }));
    grade(ctx, '#200a10', 0.35 * open, 'multiply');
    // the lens follows the bundle
    const lx = lerp(420, 660, u), ly = 1580 + Math.sin(tl * 2) * 20, R = 300 * open;
    if (R > 2) {
        ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, R, 0, TAU); ctx.clip();
        tissueBg(ctx, t, { red: 0.7, k: 0.9, motes: 40 });
        ctx.translate(lx, ly);
        for (let i = 0; i < 7; i++) { const r = rngFrom(i + 70), px = (r() - 0.5) * 420, py = (r() - 0.5) * 420; prp(ctx, px, py, 0.32, r() * 6 + t * 0.2, 1, t, i, { fresh: 0.3 * evPulse('kick', t, 0.12) }); }
        fibril(ctx, -200, 120, 160, 60, t, { w: 30, pitch: 13 }); plaque(ctx, 120, -110, 0.45, t, 1, 7);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,200,160,0.85)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(lx, ly, R, 0, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,120,80,0.4)'; ctx.lineWidth = 30; ctx.stroke();
        glow(ctx, lx, ly, R * 1.6, '#ff3a1a', 0.25, 'lighter');
    }
}, { post: { grade: 'rgba(90,30,40,0.22)' } });
// 46.286 – 46.929: a breath of stillness: the mourners at the fire, the smoke climbing
shot(46.286, 46.929, (ctx, tl, t) => {
    const cam = { x: 20, y: 240, z: 1.1 + 0.04 * tl, r: 0 };
    funeralSet(ctx, t, cam, { extra: (c) => firePit(c, 930, 1990, 0.6, t, 1, 4) });
}, { post: { grade: 'rgba(80,40,50,0.24)' } });
// 46.929 – 48.0: falling hysteria — cuts on every syllable through the faces we know, each one laughing and afraid
const FALL = [46.929, 47.093, 47.258, 47.414, 47.571, 47.736];
shot(46.929, 48.0, (ctx, tl, t) => {
    let i = 0; for (let k = 0; k < FALL.length; k++) if (t >= FALL[k] - 0.01) i = k;
    const who = ['w', 'g', 'e', 'w', 'g', 'e'][i], tc = t - FALL[i], bg = who === 'e' ? { tod: 'night', blur: 14, house: false, fire: true, fireX: 200 } : { tod: 'dusk', blur: 14, houseX: 860, sunX: 200 };
    const fall = span(t, 46.93, 48.0);   // the frame tilts and the colour drains toward red as it falls
    ctx.save(); ctx.translate(540, 960); ctx.rotate((i % 2 ? 1 : -1) * 0.04 * fall); ctx.translate(-540, -960);
    cuFace(ctx, t, SUFF[who], sufEx(t, 1.1, { yaw: i % 2 ? 0.14 : -0.12 }), who === 'e' ? LIGHTS.fire : LIGHTS.dusk, { s: (2.0 + 0.1 * i) * (1 + 0.06 * Math.exp(-tc / 0.08)), x: 540 + (i % 2 ? 40 : -40), y: 880, voice: 'lf', tremor: 1.3, key: 'f' + who, bgo: bg });
    ctx.restore();
    grade(ctx, '#ff2a1a', 0.12 + 0.25 * fall, 'soft-light');
    edgeDark(ctx, 0.35, 0.45);
    if (tc < 0.04) flash(ctx, (1 - tc / 0.04) * 0.22, '255,230,220');
}, { post: { grade: 'rgba(90,30,40,0.2)' } });
