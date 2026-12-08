// ============================================================================
// STORY THREE — MANICHAEISM  (bars 20–27, 36.92–51.69 s): the DROP — the most spectacular section
// The cosmic battle and the light in matter are visualisations of the belief, not depicted events.
// ============================================================================
'use strict';
const ELECT = crowdOf('elect', 6, 501), HEAR = crowdOf('hearer', 8, 601);
const TRIP = [0, 1, 2, 3, 4, 5].map(j => SS(23, 12) + j * (BM.bars[1] / 4 * 2 / 6));

title(SB(20) + 0.06, SB(21) - 0.15, 'MANICHAEISM', 'PERSIA · 3rd CENTURY AD', { y: 350, col: '#ffe6a0' });
cap(SB(21) + 0.15, SB(22) - 0.05, ['They believed in', 'a cosmic struggle.'], ['cosmic', 'struggle']);
cap(SB(23) + 0.1, SB(24) - 0.1, ['LIGHT VS DARKNESS'], ['LIGHT'], { size: 92, font: 'Cinzel', weight: 700, hlCol: '#ffe6a0', pulse: 'kick', y: 1350 });
cap(SB(24) + 0.15, SB(25) + 0.9, ['Divine light was', 'trapped in matter.'], ['Divine', 'light', 'trapped']);
cap(SB(26) + 0.15, SB(27) - 0.05, ['Their mission', 'was to free it.'], ['free']);
cap(SB(27) + 0.12, SB(28) + 0.2, ['Once spread', 'across continents.'], ['continents']);

// ----------------------------------------------------------------------------- N1 (bar 20): the drop — light bursts, Mani teaching
function maniTeacher(t, o = {}) {
    const up = layerPulse('lead', t, { antic: 0.05, decay: 0.35, dip: 0.1 });
    const lc = leadC(t);
    return Object.assign({ halo: 1, pray: false, armL: arm(-50, 40, 1), armR: arm(70 + 30 * lc, lerp(-90, -250, lc) - 30 * up, -1), handR: { curl: [0, 0.05, 0.3, 0.7, 0.4], spread: 0.25 }, handL: H_REL,
        yaw: 0.15 * Math.sin(t * 0.8), head: -0.05 + 0.04 * Math.sin(t), mouthOpen: 0.12 + 0.18 * noteOn('lead', t, 0.12), lidL: 0.9, lidR: 0.9, browIn: 0.15, light: LMA }, o);
}
function listeners(ctx, t, rows, o = {}) {
    rows.forEach(([x, y, s, ch, i]) => {
        shadowEll(ctx, x, y, 130 * s, 0.3);
        fig(ctx, ch, tt => { const lk = noteOn('lead', tt - i * 0.04, 0.5); return P({ x, y, s, kneel: 0.6, light: LMA, pray: i % 3 === 1, armL: arm(-30, 30, 1), armR: arm(30, i % 2 ? -60 - 80 * lk : 30, -1), handR: H_OPEN, handL: H_REL,
            yaw: (540 - x) / 900, lookX: (540 - x) / 500, lookY: -0.3, lidL: 0.9 + 0.3 * lk, lidR: 0.9 + 0.3 * lk, smile: 0.2, head: 0.04 * Math.sin(tt + i), lean: (bassC(tt) - 0.5) * 0.06 }); }, t);
    });
}
shot(SB(20), SB(21), (ctx, lt, t) => {
    const ti = SB(20);
    const cam = { x: 0, y: lerp(-30, 30, lt / 1.85), z: lerp(1.12, 1.0, easeOut(lt / 1.85, 3)) };
    withCam(ctx, cam, 0.5, () => maniCourt(ctx, t));
    withCam(ctx, cam, 0.9, () => {
        fig(ctx, C2.mani, tt => P(Object.assign(maniTeacher(tt), { x: 540, y: 1650, s: 1.02 })), t);
        listeners(ctx, t, [[120, 1720, 0.72, HEAR[0], 0], [960, 1720, 0.72, ELECT[0], 1], [300, 1860, 0.85, ELECT[1], 2], [790, 1860, 0.85, HEAR[1], 3], [-20, 1990, 1.0, HEAR[2], 4], [1100, 1990, 1.0, ELECT[2], 5]]);
    });
    lightMotes(ctx, t, { n: 70, seed: 7, x: 540, y: 900, rx: 520, ry: 700, size: 3, color: '#ffe8a8', mode: 'rise', a: 0.7 });
    flash(ctx, Math.exp(-(t - ti) / 0.18), '255,248,225');
});

// ----------------------------------------------------------------------------- N2 (bar 21): his words become particles; the world lifts into the sky
shot(SB(21), SB(22), (ctx, lt, t) => {
    const u = easeInOut(span(t, SB(21), SB(22)), 2);
    const cam = { x: 0, y: lerp(0, 700, easeIn(u, 2)), z: lerp(1.0, 0.85, u) };
    withCam(ctx, { x: 0, y: 0, z: 1 }, 1, () => { cosmosSplit(ctx, t, 0); });
    withCam(ctx, cam, 1, () => {
        ctx.globalAlpha = 1 - easeIn(span(t, SS(21, 8), SB(22)), 2);
        maniCourt(ctx, t);
        fig(ctx, C2.mani, tt => P(Object.assign(maniTeacher(tt), { x: 540, y: 1650, s: 1.02 })), t);
        ctx.globalAlpha = 1;
    });
    // each call note releases a burst of golden particles from his raised hand
    evTimes('lead').filter(te => te >= SB(21) && te < SB(22)).forEach((te, i) => lightMotes(ctx, t, { n: 26, seed: 100 + i, x: 640, y: 760 + cam.y * 0.3, rx: 520, ry: 600, size: 3.5, color: '#ffe6a0', mode: 'burst', t0: te, speed: 1.4, a: 1 }));
    lightMotes(ctx, t, { n: 90, seed: 9, x: 540, y: 600, rx: 600, ry: 900, size: 2.6, color: '#ffe8b0', mode: 'rise', speed: 2.2, a: 0.8 });
});

// ----------------------------------------------------------------------------- N3 (bar 22): the universe splits into light and darkness
shot(SB(22), SB(23), (ctx, lt, t) => {
    const k = easeOut(span(t, SB(22), SB(22) + 0.5), 3);
    const cam = { x: 0, y: 0, z: 1 + 0.05 * lt, r: 0.02 * Math.sin(lt * 2) };
    withCam(ctx, cam, 1, () => cosmosSplit(ctx, t, k));
    // the echo pushes the halves apart, the call pulls light across the seam
    lightMotes(ctx, t, { n: 120, seed: 13, x: 400, y: 700, rx: 600, ry: 600, size: 3, color: '#ffe6a0', mode: 'orbit', speed: 0.8, a: 0.8 * k, pulseL: 'lead' });
    lightMotes(ctx, t, { n: 90, seed: 17, x: 700, y: 1300, rx: 600, ry: 600, size: 3, color: '#a070ff', mode: 'orbit', speed: 0.6, a: 0.7 * k, pulseL: 'bass' });
    flash(ctx, 0.7 * Math.exp(-(t - SB(22)) / 0.15), '255,250,235');
});

// ----------------------------------------------------------------------------- N4 (bar 23): the two powers confront; collisions on the triplet fill
shot(SB(23), SB(24), (ctx, lt, t) => {
    const reach = easeInOut(span(t, SB(23), SS(23, 12)), 2);
    const sh = shake(t, 16 * TRIP.reduce((a, te) => a + (t >= te ? Math.exp(-(t - te) / 0.12) : 0), 0), 5);
    withCam(ctx, { x: sh.x, y: sh.y, z: 1.0, r: sh.r }, 1, () => {
        cosmosSplit(ctx, t, 1);
        powerOfLight(ctx, 230 - 30 * reach, 1300, 0.75, t, 1, reach);
        powerOfDark(ctx, 850 + 30 * reach, 1500, 0.75, t, 1, reach);
    });
    // collisions: a burst on each triplet stroke
    TRIP.forEach((te, j) => { if (t >= te && t < te + 0.6) { const d = t - te; glow(ctx, 540, 1080, 500 * (1 + d), j % 2 ? '#c890ff' : '#fff0c0', 0.9 * Math.exp(-d / 0.15)); lightMotes(ctx, t, { n: 40, seed: 300 + j, x: 540, y: 1080, rx: 520, ry: 520, size: 3.5, color: j % 2 ? '#c890ff' : '#ffe6a0', mode: 'burst', t0: te, speed: 1.6 }); } });
    flash(ctx, TRIP.reduce((a, te) => a + (t >= te ? 0.5 * Math.exp(-(t - te) / 0.06) : 0), 0), '255,245,230');
});

// ----------------------------------------------------------------------------- N5 (bar 24): IMPACT — the light shatters and falls into matter
shot(SB(24), SB(25), (ctx, lt, t) => {
    const ti = SB(24);
    const fall = easeOut(span(t, ti, ti + 1.4), 2);
    const cam = { x: 0, y: lerp(-500, 0, easeOut(span(t, ti, ti + 1.6), 3)), z: 1.0 };
    withCam(ctx, cam, 1, () => trappedWorld(ctx, t, fall));
    lightMotes(ctx, t, { n: 160, seed: 23, x: 540, y: 600, rx: 620, ry: 700, size: 3.5, color: '#ffe6a0', mode: 'fall', speed: 3, a: 1 - 0.5 * fall });
    lightMotes(ctx, t, { n: 60, seed: 29, x: 540, y: 400, rx: 520, ry: 520, size: 4, color: '#fff2c8', mode: 'burst', t0: ti, speed: 1.2 });
    // late triplet strokes land as sparks on the ground
    TRIP.slice(3).forEach((te, j) => { if (t >= te && t < te + 0.4) glow(ctx, 300 + j * 240, 1500, 200, '#ffd88a', 0.6 * Math.exp(-(t - te) / 0.1)); });
    flash(ctx, 0.75 * Math.exp(-(t - ti) / 0.13), '255,240,210');
});

// ----------------------------------------------------------------------------- N6 (bar 25): zoom into a human figure full of trapped light
shot(SB(25), SB(26), (ctx, lt, t) => {
    const u = easeInOut(lt / 1.85, 2);
    trappedWorld(ctx, t, 1, 0.6);
    ctx.fillStyle = `rgba(6,2,14,${0.5 * u})`; ctx.fillRect(0, 0, W, H);
    const throwP = evTimes('throw').reduce((a, te) => a + (t >= te ? Math.exp(-(t - te) / 0.18) * 0.8 : 0), 0) + 0.5 * noteOn('lead', t, 0.15);
    luminousHuman(ctx, 540, lerp(1700, 1500, u), lerp(1.2, 2.1, u), t, 1, throwP);
    lightMotes(ctx, t, { n: 40, seed: 41, x: 540, y: 900, rx: 500, ry: 800, size: 2.2, color: '#c8a0ff', mode: 'still', a: 0.5 });
});

// ----------------------------------------------------------------------------- N7 (bar 26): the Elect pray; light rises to the moon and the sun
shot(SB(26), SB(27), (ctx, lt, t) => {
    const u = lt / 1.85;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0620'); g.addColorStop(0.6, '#3a1a5a'); g.addColorStop(1, '#f2c880');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    stars(ctx, t, 1, 71, 200, [0, 0, W, 1000]);
    moonVessel(ctx, 300, 330, 110, clamp(0.15 + 0.85 * u), t);
    glow(ctx, 860, 380, 400, '#ffd27a', 0.6); ctx.fillStyle = '#fff0c0'; ellipse(ctx, 860, 380, 70, 70); ctx.fill();
    // a column of light from each praying Elect up to the moon, pulsing on each call note
    const elect = [[180, 1660, 0.78, ELECT[0]], [420, 1600, 0.72, ELECT[1]], [660, 1600, 0.72, ELECT[2]], [900, 1660, 0.78, ELECT[3]], [300, 1880, 0.95, ELECT[4]], [780, 1880, 0.95, ELECT[5]]];
    elect.forEach(([x, y, s], i) => { const p = 0.4 + 0.6 * noteOn('lead', t - i * 0.03, 0.25); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gg = ctx.createLinearGradient(x, y - 600 * s, 300, 330); gg.addColorStop(0, `rgba(255,230,170,${0.25 * p})`); gg.addColorStop(1, 'rgba(255,230,170,0)'); ctx.strokeStyle = gg; ctx.lineWidth = 26 * s; ctx.beginPath(); ctx.moveTo(x, y - 600 * s); ctx.quadraticCurveTo((x + 300) / 2, 900, 300, 380); ctx.stroke(); ctx.restore(); });
    elect.forEach(([x, y, s, ch], i) => fig(ctx, ch, tt => P({ x, y, s, kneel: 1, pray: true, light: { x: 0, warm: '#ffe2a8', rim: '#fff0c8', k: 1.2 }, pitch: -0.4, head: 0.03 * Math.sin(tt * 2 + i), lidL: 0.1 + 0.5 * noteOn('call', tt, 0.6), lidR: 0.1 + 0.5 * noteOn('call', tt, 0.6) }), t));
    lightMotes(ctx, t, { n: 110, seed: 53, x: 540, y: 1100, rx: 450, ry: 600, size: 3, color: '#ffe6a0', mode: 'rise', speed: 2.5, a: 0.9, pulseL: 'lead' });
});

// ----------------------------------------------------------------------------- N8 (bar 27): the map — routes draw on the echo notes
const CITY_ON = { ctes: SB(27), alex: SS(27, 2), merv: SS(27, 3), hippo: SS(27, 5), samar: SS(27, 6), rome: SS(27, 8), turfan: SS(27, 10), changan: SS(27, 11), quanzhou: SS(27, 13) };
shot(SB(27), SB(28), (ctx, lt, t) => {
    const cities = {}; Object.entries(CITY_ON).forEach(([k, te]) => cities[k] = easeOut(clamp((t - te) / 0.15), 2));
    const routes = ROUTES.map(([a, b]) => clamp((t - CITY_ON[b] + 0.25) / 0.25));
    const cam = { x: 0, y: 0, z: 1 + 0.03 * lt };
    withCam(ctx, cam, 1, () => historicalMap(ctx, t, { cities, routes }));
    ctx.save(); ctx.fillStyle = '#f3e6cc'; ctx.font = '700 40px Cinzel'; ctx.textAlign = 'center'; ctx.globalAlpha = easeOut(span(t, SB(27), SB(27) + 0.3), 2); ctx.fillText('FROM PERSIA TO ROME AND CHINA', 540, 300); ctx.restore();
    lightMotes(ctx, t, { n: 50, seed: 61, x: 540, y: 940, rx: 520, ry: 400, size: 2, color: '#ffd27a', mode: 'still', a: 0.5 });
});
