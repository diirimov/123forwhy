// ============================================================================
// THE DANCING CATS · V2 · INTENSIFY: the "dancing", then the people, then the years
// 35.333  I1  a night lane: three cats: one spins, one convulses on the stones, one staggers; lanterns swing
// 37.100  I2  the end of the pier, side on: a cat walks off the edge as if it were not there; the splash
// 38.867  I3  the father in the hospital bed, convulsing; his wife holding him down, crying his name
// 40.633  I4  the girl on her futon, eyes open, not there; her mother, pregnant, a hand on the belly; the grandmother prays
// 42.400  I5  the outfall in daylight, still pouring; the years turn over on the beats: 1956 … 1968; the shore fills with dead fish
// 44.167  I6  the factory gate, from inside: the fishermen's banners and shouting behind the bars; the gate stays shut
// 45.933  I7  four beats: trembling old hands; faces; then the wall of portraits multiplying
// 47.700  I8  the girl finds the calico on the planks (top-down); 48.58 her face, pushing in as the roll builds to the silence
// ============================================================================
'use strict';
const LT_MOON = { x: 0.5, key: '#b8c8ff', amb: '#0a0e22', rim: '#d0dcff', rimK: 1.3, k: 0.75 };
// a dead cat seen from above: on its side, legs stiff
function dcDeadCat(ctx, x, y, s, C, Lt, t, rot = 0) {
    const p = catPose({ sx: 120, sy: -200, hx: -140, hy: -200, arch: -0.2, neck: -0.05, headX: 30, headY: 10, claw: 0.6,
        feet: { FN: [250, -40], FF: [230, -10], HN: [-260, -30], HF: [-230, 0] }, tail: { a: -3.0, curl: 0.05, wag: 0 }, head: { open: 0.12, mouth: 0.12, yaw: 0.3, pupil: 0.9, ears: 0.4, whisk: 0.1 } });
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); catFig(ctx, 0, 0, s, C, p, Lt, t, { dir: 1, shadow: false, life: false }); ctx.restore();
}
// ---------------------------------------------------------------- I1 · 35.333 the lane at night
shot(35.333, 37.1, (ctx, lt, t, dur) => {
    const T = DC_TOD.night, u = lt / dur, cam = { x: 30 - 60 * u, y: 0, z: 1.0 + 0.05 * u, r: 0 }, hit = decayFrom('odaiko', t, 0.5);
    L(ctx, cam, 0.15, () => { dcSky(ctx, T, -300, 700, 700, 260, t); glow(ctx, 700, 260, 60, '#f0f4ff', 0.9); stars(ctx, t, 0.5, 13, 120, [-100, -100, 1300, 700]); });
    // the houses either side of the lane, receding to a vanishing point
    L(ctx, cam, 0.5, () => {
        dcHouse(ctx, -80, 1150, 520, 640, T, t, { seed: 4 }); dcHouse(ctx, 1160, 1150, 520, 640, T, t, { seed: 5 });
        dcHouse(ctx, 300, 1000, 260, 340, T, t, { seed: 6 }); dcHouse(ctx, 780, 1000, 260, 340, T, t, { seed: 7 });
        ctx.fillStyle = lg(ctx, 0, 990, 0, 1920, [[0, '#141826'], [1, '#05060c']]); ctx.beginPath(); ctx.moveTo(470, 990); ctx.lineTo(610, 990); ctx.lineTo(1500, 2000); ctx.lineTo(-420, 2000); ctx.fill();
        // wet stones: a cobble pattern and the lanterns' reflections
        const r = rngFrom(3); ctx.strokeStyle = 'rgba(120,140,190,0.12)'; ctx.lineWidth = 2; for (let k = 0; k < 140; k++) { const v = r(), y = 1000 + v * v * 920, x = 540 + (r() - 0.5) * (140 + v * v * 1900); ctx.beginPath(); ctx.ellipse(x, y, 10 + v * 50, 4 + v * 16, 0, 0, TAU); ctx.stroke(); }
        for (const [lx, ly, ls] of [[260, 760, 1.1], [820, 760, 1.1], [430, 890, 0.6], [650, 890, 0.6]]) { dcChochin(ctx, lx, ly, ls, t, 1); ctx.fillStyle = rg(ctx, lx, 1900 - (ly - 600) * 0.6, 4, 120 * ls, [[0, 'rgba(255,150,80,0.35)'], [1, 'rgba(255,150,80,0)']]); ellipse(ctx, lx, 1900 - (ly - 600) * 0.6, 50 * ls, 160 * ls); ctx.fill(); }
    });
    // the cats: the grey one at the back staggering, the black one spinning in the middle, the tabby convulsing in front
    L(ctx, cam, 0.8, () => { const p = catAtaxia(t, 1.2); catFig(ctx, 720, 1180, 0.5, CATS.saba, p, LT_MOON, t, { dir: -1 }); });
    L(ctx, cam, 0.9, () => { const sp = catSpin(t, 1.6, 1); catFig(ctx, 420, 1260, 0.8, CATS.kuro, sp.p, LT_MOON, t, { dir: sp.dir, sq: sp.sq }); });
    L(ctx, cam, 1, () => { const p = catSeize(t, 1); catFig(ctx, 700, 1800, 1.25, CATS.tora, p, LT_MOON, t, { dir: -1 });
        // its claws scraping the stone: small bright scratches
        dcScratch(ctx, 560, 1800, 1.4, smooth(span(t, 35.4, 36.6)), 4); });
    glow(ctx, 540, 1500, 700, '#ff8a40', 0.06 + 0.12 * hit);
    ctx.fillStyle = rg(ctx, 540, 1300, 400, 1300, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,8,0.55)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(30,40,90,0.15)', vig: 1.0 }, name: 'I1 lane' });
// ---------------------------------------------------------------- I2 · 37.100 the pier's end
shot(37.1, 38.867, (ctx, lt, t, dur) => {
    const T = DC_TOD.dawn, u = lt / dur, cam = { x: 0, y: 0, z: 1.0 + 0.04 * u, r: 0 };
    const edge = 760, walk = clamp((t - 37.1) / 0.95), cx = lerp(380, edge + 10, walk), fall = Math.max(0, t - 38.05), sp = 38.05 + Math.sqrt(820 / 1600);
    L(ctx, cam, 0.1, () => { dcSky(ctx, T, -300, 900, 760, 880, t); });
    L(ctx, cam, 0.25, () => { dcIslands(ctx, 900, T, 3, 3); dcFactoryFar(ctx, 220, 880, 0.45, t, T); });
    L(ctx, cam, 0.6, () => { dcSea(ctx, t, 896, 2000, T, 760); });
    L(ctx, cam, 1, () => {
        // the pier, side on: deck, beams, piles going down into the water
        ctx.fillStyle = '#2a1e18'; ctx.fillRect(-100, 1180, edge + 100, 46); ctx.fillStyle = col(T.key, 0.5); ctx.fillRect(-100, 1176, edge + 100, 6);
        for (const px of [60, 340, edge - 40]) { ctx.fillStyle = lg(ctx, px - 22, 0, px + 22, 0, [[0, '#120c0a'], [0.5, '#3a2a20'], [1, '#120c0a']]); ctx.fillRect(px - 22, 1220, 44, 800); }
        ctx.strokeStyle = '#1e1612'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(60, 1240); ctx.lineTo(340, 1600); ctx.moveTo(340, 1240); ctx.lineTo(edge - 40, 1600); ctx.stroke();
        // the cat: staggering to the edge, the forefeet step onto nothing, it pitches over and drops
        if (t < 38.05) { const p = catAtaxia(t, 1.3); catFig(ctx, cx, 1180, 0.8, CATS.saba, p, LT_DAWNF, t, { dir: 1 }); }
        else if (t < sp) { const y = 1180 + 1600 * fall * fall, rot = Math.min(2.4, fall * 6); ctx.save(); ctx.translate(edge + 60 + fall * 120, y - 120); ctx.rotate(rot); const p = catSeize(t, 0.6); catFig(ctx, 0, 120, 0.8, CATS.saba, p, LT_DAWNF, t, { dir: 1, shadow: false }); ctx.restore(); }
        // the splash: a crown of water, rings, then nothing
        if (t >= sp) { const d = t - sp, sx = edge + 60 + (sp - 38.05) * 120, wy = 2000;
            ctx.fillStyle = `rgba(240,230,220,${0.9 * Math.exp(-d / 0.3)})`; for (let k = 0; k < 16; k++) { const a = -Math.PI / 2 + (k / 15 - 0.5) * 2.2, v = 300 + hash(k) * 300, xx = sx + Math.cos(a) * v * d, yy = wy - 40 + Math.sin(a) * v * d + 900 * d * d; ctx.beginPath(); ctx.arc(xx, Math.min(yy, wy), 7 + hash(k + 5) * 6, 0, TAU); ctx.fill(); }
            for (let q = 0; q < 3; q++) { const rr = (d - q * 0.12) * 380; if (rr > 0) { ctx.strokeStyle = `rgba(255,230,200,${0.5 * Math.exp(-d / 0.6)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(sx, 1950, rr, rr * 0.15, 0, 0, TAU); ctx.stroke(); } } }
    });
    ctx.fillStyle = rg(ctx, 600, 1200, 400, 1300, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(10,6,14,0.5)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(70,50,90,0.14)', vig: 0.95 }, name: 'I2 the edge' });
// ---------------------------------------------------------------- I3 · 38.867 the father convulsing
shot(38.867, 40.633, (ctx, lt, t, dur) => {
    const Lt = LT_WARD, P = DC_FATHER_PAT, M = DC_MOTHER_HOME, u = lt / dur, hit = decayFrom('odaiko', t, 0.4), jerk = Math.sin(t * 19) * 0.6 + Math.sin(t * 11.3) * 0.4;
    const cam = { x: jerk * 5 * (1 + hit), y: 0, z: 1.03 + 0.05 * u, r: 0.006 * jerk };
    soft(ctx, 'i3bg', 5, c => dcWard(c, t, { x: -100, y: -200, z: 1.3, r: 0 }, { floor: 1500, winX: 600, cabX: 0 }));
    ctx.fillStyle = 'rgba(14,20,28,0.45)'; ctx.fillRect(0, 0, W, H);
    const M_ = DC_MOTHER_HOME, cry = 0.1 + 0.2 * Math.abs(Math.sin(t * 5.5));
    L(ctx, cam, 0.97, () => hvFace(ctx, 800, 500, 0.85, M_, hx('panic', 'sob', 0.6, { lookX: -0.45, lookY: 0.6, yaw: -0.3, pitch: 0.22, jaw: cry, tear: 0.8, stream: 0.6, roll: -0.12 }), Lt, t));
    L(ctx, cam, 1, () => {
        // the pillow, the head on it, arched back; eyes rolled up, the jaw locked, sweat
        ctx.fillStyle = rg(ctx, 420, 1260, 20, 420, [[0, '#ffffff'], [1, '#a8acb4']]); ellipse(ctx, 460, 1440, 460, 180, -0.1); ctx.fill();
        ctx.save(); ctx.translate(520, 1330); ctx.rotate(-1.3 + 0.08 * jerk);
        hvFace(ctx, 0, 0, 1.1, P, hx('effort', 'panic', 0.8, { lookY: -0.9, lookX: 0.1, teethOnly: 0.8, jaw: 0.08, sweat: 0.8, pallor: 0.3, neck: 1, roll: 0.1 * jerk, still: 1, blink: 0 }), Lt, t);
        ctx.restore();
        // the blanket over his body (to the right), heaving in spasms
        ctx.fillStyle = lg(ctx, 0, 1300, 0, 1920, [[0, '#e6e2d8'], [1, '#8a887e']]); ctx.beginPath(); ctx.moveTo(700, 1320 + jerk * 10); ctx.quadraticCurveTo(950, 1260 + jerk * 20, 1200, 1330); ctx.lineTo(1200, 2000); ctx.lineTo(560, 2000); ctx.quadraticCurveTo(630, 1640, 700, 1320 + jerk * 10); ctx.fill();
        ctx.strokeStyle = 'rgba(100,96,88,0.4)'; ctx.lineWidth = 5; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(720 + k * 90, 1380 + jerk * 8); ctx.quadraticCurveTo(780 + k * 100, 1600, 740 + k * 110, 1950); ctx.stroke(); }
        // his rigid hand out of the blanket, clawed, shaking
        const tr = catTrem(t, 1.6, 5); dcHand(ctx, 960 + tr[0] * 3, 1700 + tr[1] * 3, 1.2, -0.5, 1, P.skin, Lt, { curl: 0.95, spread: 0.3, armLen: 300, sleeve: '#dcd8ce' });
        // the mother over him from the top right, crying his name; her hands on his shoulder and his chest
        const [ls, lsy] = hvShoulder(800, 500, 0.85, M, -1), [rs, rsy] = hvShoulder(800, 500, 0.85, M, 1);
        hvArm(ctx, ls + 40, lsy, 480, 1060, 650, 1220, 0.85, M, Lt, { soft: true, sleeve: { col: '#9a9aa0', len: 0.8 }, hand: { curl: 0.35, side: -1, back: true } });
        hvArm(ctx, rs - 60, rsy + 20, 980, 1150, 860, 1420, 0.85, M, Lt, { soft: true, sleeve: { col: '#9a9aa0', len: 0.8 }, hand: { curl: 0.3, side: -1, back: true } });
    });
    ctx.fillStyle = `rgba(255,255,255,${0.12 * hit})`; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = rg(ctx, 600, 1100, 400, 1300, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(6,10,16,0.55)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(60,90,100,0.14)', vig: 1.0 }, name: 'I3 the father' });
// ---------------------------------------------------------------- I4 · 40.633 the girl, the unborn child
shot(40.633, 42.4, (ctx, lt, t, dur) => {
    const Lt = LT_LAMP_D, u = lt / dur, cam = { x: 20 - 30 * u, y: 0, z: 1.02 + 0.04 * u, r: 0 }, touch = smooth(span(t, 41.1, 41.6));
    soft(ctx, 'i4bg', 4, c => dcHome(c, t, { x: -80, y: 60, z: 1.2, r: 0 }, { lampX: 300, lampY: 200, flicker: 1 }));
    ctx.fillStyle = 'rgba(18,8,12,0.45)'; ctx.fillRect(0, 0, W, H);
    // the grandmother at the back, soft: eyes closed, hands together, lips moving
    softA(ctx, 'i4gm', 3, c => L(c, cam, 0.85, () => { hvFace(c, 300, 560, 0.62, DC.grand, hx('sorrow', 'numb', 0.4, { blink: 1, jaw: 0.04 + 0.06 * Math.abs(Math.sin(t * 6)), pitch: 0.15, still: 0.5 }), Lt, t);
        dcHand(c, 285, 960, 0.9, 0.1, 1, DC.grand.skin, Lt, { curl: 0.05, spread: 0, armLen: 200, sleeve: '#3a3436', cuff: 110 }); dcHand(c, 335, 965, 0.9, -0.1, -1, DC.grand.skin, Lt, { curl: 0.05, spread: 0, armLen: 200, sleeve: '#3a3436', cuff: 110 }); }));
    L(ctx, cam, 1, () => {
        // the mother (right), kneeling: she looks from her daughter down to her own belly and covers it with her hand
        const M = DC_MOTHER_HOME;
        hvFace(ctx, 800, 640, 0.86, M, hx('sorrow', 'worry', 0.6, { lookX: -0.5 + 0.3 * touch, lookY: 0.4 + 0.4 * touch, yaw: -0.3, pitch: 0.12 + 0.1 * touch, tear: 0.4, still: 0.3 }), Lt, t);
        ctx.fillStyle = lg(ctx, 600, 0, 1080, 0, [[0, '#8a8a8e'], [0.5, '#c8c6c0'], [1, '#6a6a6e']]); ellipse(ctx, 820, 1300, 240, 210); ctx.fill(); ctx.strokeStyle = 'rgba(60,60,70,0.4)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(820, 1300, 200, -2.4, -0.6); ctx.stroke();
        dcHand(ctx, lerp(1000, 840, touch), lerp(1600, 1300, touch), 1.4, -0.5 - 0.6 * touch, -1, M.skin, Lt, { curl: 0.15, spread: 0.12, armLen: 500, sleeve: '#b8b6b0' });
        // the futon in front: the girl lying, head on a small pillow, eyes open, still; the quilt over her
        ctx.fillStyle = '#d8d0c0'; ellipse(ctx, 300, 1520, 260, 90, -0.05); ctx.fill();
        ctx.save(); ctx.translate(330, 1440); ctx.rotate(-1.45); hvFace(ctx, 0, 0, 0.8, DC_GIRL_PAT, hx('numb', 'exhausted', 0.6, { lookY: -0.2, lookX: 0.3, pallor: 0.35, jaw: 0.04, still: 0.9, blink: hxBlink(t, 61, 5) }), Lt, t); ctx.restore();
        ctx.fillStyle = lg(ctx, 0, 1500, 0, 1920, [[0, '#7a2a2a'], [1, '#3a1010']]); ctx.beginPath(); ctx.moveTo(580, 1430); ctx.quadraticCurveTo(850, 1420, 1200, 1500); ctx.lineTo(1200, 2000); ctx.lineTo(420, 2000); ctx.quadraticCurveTo(500, 1600, 580, 1430); ctx.fill();
        const r = rngFrom(8); ctx.fillStyle = 'rgba(240,200,140,0.35)'; for (let k = 0; k < 40; k++) { const x = 500 + r() * 700, y = 1520 + r() * 400; ctx.beginPath(); ctx.arc(x, y, 6 + r() * 10, 0, TAU); ctx.fill(); }
    });
    glow(ctx, 300, 300, 600, '#ffb860', 0.15);
    ctx.fillStyle = rg(ctx, 600, 1100, 380, 1250, [[0, 'rgba(8,4,8,0)'], [1, 'rgba(8,4,8,0.6)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(90,50,40,0.12)', vig: 1.0 }, name: 'I4 unborn' });
// ---------------------------------------------------------------- I5 · 42.400 the years
shot(42.4, 44.167, (ctx, lt, t, dur) => {
    const T = DC_TOD.day, u = lt / dur, yr = 1956 + Math.min(12, Math.floor(lt / (dur / 12.5))), cam = { x: 0, y: 0, z: 1.0 + 0.06 * u, r: 0 };
    L(ctx, cam, 0.1, () => { dcSky(ctx, T, -300, 820, 800, 760, t); ctx.fillStyle = `rgba(120,110,100,${0.15 + 0.35 * u})`; ctx.fillRect(-200, -400, 1500, 1300); });
    L(ctx, cam, 0.3, () => { dcIslands(ctx, 820, T, 3, 2); dcFactoryFar(ctx, 700, 820, 1.2, t, T, { smoke: '#6a6662' }); ttSmoke(ctx, t * 2, 700, 500, '#5a5650', 0.25, 9, 10, 400, 2.2); });
    L(ctx, cam, 0.6, () => { dcSea(ctx, t, 816, 1400, T, 800); ctx.fillStyle = `rgba(80,90,70,${0.3 * u})`; ctx.fillRect(-200, 816, 1500, 600); });
    L(ctx, cam, 1, () => {
        // the shore: stones, and dead fish washing up, more every year
        ctx.fillStyle = lg(ctx, 0, 1380, 0, 1920, [[0, '#6a6458'], [1, '#2a2620']]); ctx.beginPath(); ctx.moveTo(-200, 1420); ctx.quadraticCurveTo(540, 1360, 1300, 1440); ctx.lineTo(1300, 2000); ctx.lineTo(-200, 2000); ctx.fill();
        const n = Math.floor(3 + (yr - 1956) * 3); for (let k = 0; k < n; k++) { const x = hash(k * 3.1) * 1200 - 60, y = 1450 + hash(k * 7.7) * 440; dcFish(ctx, x, y, 0.45 + hash(k) * 0.4, hash(k + 9) * 6, 1, { col: '#a8aca8' }); }
        // the outfall, closer, on the left, pouring
        ctx.fillStyle = '#3a3a40'; ctx.fillRect(-100, 1100, 260, 260); ctx.fillStyle = '#4a4a50'; ellipse(ctx, 160, 1230, 70, 120); ctx.fill(); ctx.fillStyle = '#08080a'; ellipse(ctx, 166, 1230, 50, 96); ctx.fill();
        for (let k = 0; k < 14; k++) { const v = k / 13, ph = t * 12 + k; ctx.strokeStyle = k % 3 ? 'rgba(70,72,66,0.8)' : `rgba(220,225,230,${0.4 + 0.3 * Math.sin(ph)})`; ctx.lineWidth = k % 3 ? 9 : 3; ctx.beginPath(); ctx.moveTo(180, 1150 + v * 160); ctx.quadraticCurveTo(300, 1140 + v * 160, 330 + v * 30, 1420); ctx.stroke(); }
    });
    // the year, big, turning over on each step: a flip with a small motion blur
    const st = lt % (dur / 12.5), fk = clamp(st / 0.06);
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 240px Cinzel'; ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    const g = ctx.createLinearGradient(0, 420, 0, 640); g.addColorStop(0, '#fff2c8'); g.addColorStop(0.5, '#f2c063'); g.addColorStop(1, '#a8681e'); ctx.fillStyle = g;
    ctx.translate(540, 540); ctx.scale(1, 0.6 + 0.4 * fk); ctx.strokeText(String(yr), 0, 0); ctx.fillText(String(yr), 0, 0); ctx.restore();
    ctx.fillStyle = rg(ctx, 540, 1000, 400, 1300, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(10,10,8,0.5)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(80,80,60,0.14)', vig: 0.95 }, name: 'I5 years' });
// ---------------------------------------------------------------- I6 · 44.167 the gate
shot(44.167, 45.933, (ctx, lt, t, dur) => {
    const T = DC_TOD.day, Lt = LT_DAY_DC, u = lt / dur, cam = { x: 20 - 40 * u, y: 0, z: 1.0 + 0.04 * u, r: 0 }, shout = k => 0.06 + 0.3 * Math.max(0, Math.sin(t * TAU / 0.8833 + k));
    soft(ctx, 'i6bg', 4, c => { dcSky(c, T, -300, 900, 600, 800, t); dcHouse(c, -60, 900, 500, 500, T, t, { seed: 9 }); dcHouse(c, 1140, 900, 500, 500, T, t, { seed: 10 }); c.fillStyle = '#8a8478'; c.fillRect(-100, 880, 1300, 1100); });
    // the crowd: rows of fishermen in headbands, shouting on the claps; banners above them
    const men = [[160, 760, 0.5, 301], [420, 740, 0.5, 302], [680, 760, 0.5, 303], [930, 740, 0.5, 304], [60, 960, 0.72, 305], [330, 950, 0.75, 306], [620, 980, 0.78, 307], [900, 960, 0.74, 308]];
    L(ctx, cam, 0.9, () => {
        for (const [bx, by, h] of [[260, 420, 1], [780, 400, -1]]) { ctx.strokeStyle = '#4a3828'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(bx - 200, by + 500); ctx.lineTo(bx - 200, by - 40); ctx.moveTo(bx + 200, by + 500); ctx.lineTo(bx + 200, by - 40); ctx.stroke();
            const wv = Math.sin(t * 3 + bx) * 10; ctx.fillStyle = '#f2ece0'; ctx.beginPath(); ctx.moveTo(bx - 200, by); ctx.quadraticCurveTo(bx, by + wv, bx + 200, by); ctx.lineTo(bx + 200, by + 220); ctx.quadraticCurveTo(bx, by + 220 - wv, bx - 200, by + 220); ctx.fill();
            ctx.save(); ctx.fillStyle = '#141010'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 62px IPAGothic'; ctx.translate(bx, by + 110); ctx.rotate(wv * 0.002); ctx.fillText(h > 0 ? '排水を止めろ' : '漁民の命を守れ', 0, 0, 370); ctx.restore(); ctx.fillStyle = '#c83a2a'; ctx.beginPath(); ctx.arc(bx + 160, by + 180, 18, 0, TAU); ctx.fill(); }
        for (const [x, y, s, sd] of men) { const P = Object.assign({}, sd % 2 ? DC.father : DC.neigh, { seed: sd, band: 'tenugui', age: 0.2 + hash(sd) * 0.7 }), k = shout(sd);
            hvFace(ctx, x, y, s, P, hx('determined', 'panic', 0.3, { jaw: k, lookX: (540 - x) / 1400 + (hash(sd) - 0.5) * 0.4, lookY: -0.45, pitch: -0.14, browDown: 0.5 }), Lt, t); }
        // raised fists on the clap
        for (const [x, y, s, sd] of men.slice(4)) { const up = Math.max(0, Math.sin(t * TAU / 0.8833 + sd)); dcHand(ctx, x + 150 * s, y - 60 * s - 120 * up, 1.0 * s, -0.2, 1, DC.father.skin, Lt, { curl: 1, spread: 0, armLen: 420, sleeve: '#2a3a5a', cuff: 110 }); }
    });
    // the gate in front: iron bars, a chain and padlock; a guard's shoulder in the left foreground
    L(ctx, cam, 1, () => { for (let k = 0; k < 12; k++) { const x = -40 + k * 100; ctx.fillStyle = lg(ctx, x - 14, 0, x + 14, 0, [[0, '#0c0c10'], [0.5, '#3a3a42'], [1, '#0c0c10']]); ctx.fillRect(x - 14, -100, 28, 2200); ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.moveTo(x - 18, -60); ctx.lineTo(x, -110); ctx.lineTo(x + 18, -60); ctx.fill(); }
        ctx.fillStyle = '#1a1a20'; ctx.fillRect(-100, 1320, 1300, 40); ctx.fillRect(-100, 260, 1300, 30);
        ctx.strokeStyle = '#4a4a50'; ctx.lineWidth = 14; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.ellipse(480 + k * 22, 1420 + Math.sin(k) * 6, 18, 12, k % 2 ? 0 : 1.2, 0, TAU); ctx.stroke(); } ctx.fillStyle = '#5a5040'; ctx.fillRect(620, 1440, 80, 90); ctx.strokeStyle = '#5a5040'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(660, 1440, 26, Math.PI, 0); ctx.stroke(); });
    softA(ctx, 'i6guard', 5, c => { c.fillStyle = '#1a2030'; c.beginPath(); c.ellipse(60, 1900, 360, 520, 0.1, 0, TAU); c.fill(); c.fillStyle = '#0c1018'; c.beginPath(); c.ellipse(80, 1340, 140, 120, 0, 0, TAU); c.fill(); });
    ctx.fillStyle = rg(ctx, 540, 900, 400, 1300, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(10,10,14,0.5)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(70,70,80,0.18)', vig: 0.95 }, name: 'I6 the gate' });
// ---------------------------------------------------------------- I7 · 45.933 hands, faces, the wall of portraits
shot(45.933, 47.7, (ctx, lt, t, dur) => {
    const B = 0.441667, k = Math.min(3, Math.floor(lt / B)), st = lt - k * B, Lt = LT_LAMP_D;
    ctx.fillStyle = '#140c0c'; ctx.fillRect(0, 0, W, H); glow(ctx, 540, 600, 900, '#ffb870', 0.18);
    if (k === 0) { const tr = catTrem(t, 1.6, 2), S = DC.grand.skin; dcHand(ctx, 420 + tr[0] * 3, 1000 + tr[1] * 3, 2.6, 0.5, 1, S, Lt, { curl: 0.6, spread: 0.3, armLen: 700, sleeve: '#4a4038' }); dcHand(ctx, 700 - tr[1] * 3, 1100 + tr[0] * 3, 2.6, -0.4, -1, S, Lt, { curl: 0.75, spread: 0.2, armLen: 700, sleeve: '#4a4038' }); }
    else if (k === 1) { hvFace(ctx, 540, 820, 1.3, DC.neigh, hx('numb', 'effort', 0.5, { asym: 0.8, jaw: 0.1, lookX: 0.3, lookY: 0.1, pallor: 0.2 }), Lt, t); }
    else if (k === 2) { hvFace(ctx, 540, 820, 1.3, DC.grand, hx('sorrow', 'numb', 0.6, { lookX: -0.2, lookY: 0.3, tear: 0.5 }), Lt, t); }
    else { // the wall: sepia portraits, 3 × 4, multiplying from the centre
        const g = easeOut(clamp(st / 0.35), 2), Ps = [DC.father, DC.mother, DC.girl, DC.grand, DC.neigh, DC.nurse, DC_FATHER_PAT, DC_GIRL_PAT, DC.father, DC.neigh, DC.mother, DC.grand];
        ctx.save(); ctx.translate(540, 960); ctx.scale(1.6 - 0.6 * g, 1.6 - 0.6 * g); ctx.translate(-540, -960);
        for (let q = 0; q < 12; q++) { const cx = 190 + (q % 3) * 350, cy = 330 + Math.floor(q / 3) * 430; ctx.fillStyle = '#2a1e16'; ctx.fillRect(cx - 160, cy - 200, 320, 410); ctx.fillStyle = '#d8c8a8'; ctx.fillRect(cx - 140, cy - 180, 280, 370);
            ctx.save(); ctx.beginPath(); ctx.rect(cx - 140, cy - 180, 280, 370); ctx.clip(); hvFace(ctx, cx, cy - 20, 0.36, Object.assign({}, Ps[q], { seed: 400 + q }), hx('numb', 'sorrow', hash(q) * 0.6, { asym: hash(q + 2) * 0.6, still: 0.6 }), { x: 0.2, key: '#f0e0c0', amb: '#3a2a20', rim: '#f0e0c0', rimK: 0.6, k: 1 }, t); ctx.restore();
            ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = 'rgba(150,110,70,0.85)'; ctx.fillRect(cx - 140, cy - 180, 280, 370); ctx.restore(); }
        ctx.restore(); }
    if (st < 0.05) { ctx.fillStyle = `rgba(255,240,230,${0.4 * (1 - st / 0.05)})`; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = rg(ctx, 540, 900, 400, 1300, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(8,4,4,0.6)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(90,60,40,0.14)', vig: 1.0 }, name: 'I7 thousands' });
// ---------------------------------------------------------------- I8 · 47.700 the girl finds the cat
shot(47.7, 49.467, (ctx, lt, t, dur) => {
    const T = DC_TOD.dawn;
    if (t < 48.58) { // top-down: the planks, the calico on its side, her hand reaching, not quite touching
        const u = (t - 47.7) / 0.88, cam = { x: 0, y: 0, z: 1.02 + 0.04 * u, r: 0.02 };
        L(ctx, cam, 1, () => { ctx.save(); ctx.translate(540, 960); ctx.rotate(Math.PI / 2); ctx.translate(-960, -540); ttFillTile(ctx, dcPlankTile(), -400, -800, 2800, 2600, 1.4); ctx.restore();
            ctx.fillStyle = 'rgba(30,20,30,0.35)'; ctx.fillRect(-200, -200, 1500, 2400);
            ctx.strokeStyle = 'rgba(10,6,8,0.7)'; ctx.lineWidth = 8; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(k * 160 - 40, -100); ctx.lineTo(k * 160 - 40, 2100); ctx.stroke(); }
            ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(ctx, 540, 1180, 420, 160); ctx.fill();
            dcDeadCat(ctx, 540, 1250, 1.7, CATS.mike, LT_DAWNF, t, 0);
            const reach = easeOut(span(t, 47.75, 48.45), 2); dcHand(ctx, lerp(1300, 900, reach), lerp(400, 760, reach), 1.7, -2.3, -1, DC.girl.skin, LT_DAWNF, { curl: 0.2 + 0.2 * reach, spread: 0.2, armLen: 800, sleeve: '#a8302c' });
            ctx.fillStyle = 'rgba(30,20,40,0.35)'; ctx.beginPath(); ctx.ellipse(900, 300, 420, 700, -0.5, 0, TAU); ctx.fill(); });
        ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 1000, 200, 900, '#ffb880', 0.2); ctx.restore();
    } else { // her face, pushing in faster and faster with the roll; the tear; she cannot cry out either
        const u = clamp((t - 48.58) / 0.67), z = 1 + 0.35 * easeIn(u, 3), roll = noteOn('hyoshigi', t, 0.05);
        dcPlankBG(ctx, t, { x: 0, y: -200, z: 1, r: 0 }, 'i8bg', 920, 8);
        ctx.save(); ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-540, -760);
        hvFace(ctx, 540 + roll * 3, 860, 1.25, DC.girl, hx('shock', 'sob', 0.3 + 0.6 * u, { lookX: 0.05, lookY: 0.65, pitch: 0.2, tear: 0.6 + 0.4 * u, stream: 0.4 * u, jaw: 0.08 + 0.08 * u, asym: 0.4, still: 0.8, blink: 0 }), LT_DAWNF, t);
        ctx.restore();
    }
    ctx.fillStyle = rg(ctx, 540, 900, 380, 1250, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(12,6,14,0.55)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(80,60,90,0.12)', vig: 1.05 }, name: 'I8 the cat' });
