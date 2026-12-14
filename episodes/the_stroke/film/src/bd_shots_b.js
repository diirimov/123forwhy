// ============================================================================
// THE BLACK DEATH · shots S04-S16 (5.373 - 28.657 s): Central Asia, the caravan, the trade-route map, Caffa, the
// hold, the flea, Yersinia pestis, the family (fictional), the market, the father falls ill.
// ============================================================================
'use strict';
const PIERO = BD_PERS.piero, AGNESE = BD_PERS.agnese, BIANCA = BD_PERS.bianca;
// a townsperson walking across the frame on the beat (one step per beat), wrapping off-screen; o: seed, y, s, dir,
// x0, span, Lt, ex, sex
function bdWalker(ctx, t, o) {
    const cad = o.cad ?? 1 / (2 * BEAT), s = o.s, step = o.step ?? 210, dir = o.dir ?? 1, span = o.span ?? W + 700;
    const d = ttWalkDist(t, { cad, step }) * s, x = ((((o.x0 + dir * d + 350) % span) + span) % span) - 350;
    const P = o.P || bdTownsperson(o.seed, { sex: o.sex, adult: o.adult });
    ttFigure(ctx, x, o.y, s, P, ttWalkPose(t, { dir, cad, step, ph0: o.seed * 0.37, ex: o.ex || {}, turn: o.turn ?? 0.3, armK: 0.8 }), o.Lt, t);
    return x;
}
// a figure standing in place with idle life, facing dir
function bdStander(ctx, t, x, y, s, P, o = {}) {
    ttFigure(ctx, x, y, s, P, ttIdlePose(t + (o.seed || 0), { dir: o.dir ?? 1, turn: o.turn ?? 0.35, ex: o.ex || {}, handN: o.handN, handF: o.handF, seed: o.seed || 1, over: o.over }), o.Lt || BD_LT.dusk, t);
}
// the merchant leading the camel (a Central Asian trader: long robe; bare-headed per the user's note)
const BD_MERCHANT = Object.assign({}, bdTownsperson(77, { sex: 'm', adult: true }), { skin: BD_SKIN.asia, hairCol: '#1a120c', moustache: 0.8, outfit: 'dress', colors: { dress: '#6a2a2a', apron: '#6a2a2a', shawl: '#c8963e', boots: '#2a1a10' } });
const BD_MERCHANT2 = Object.assign({}, bdTownsperson(78, { sex: 'm', adult: true }), { skin: BD_SKIN.asia, hairCol: '#2a1a12', outfit: 'dress', colors: { dress: '#2a4a5a', apron: '#2a4a5a', shawl: '#a8783a', boots: '#2a1a10' } });

// ---------------------------------------------------------------- S04 · CENTRAL ASIA, WIDE (5.373 - 7.164)
// Snow peaks, a settlement of mud-brick houses and felt tents; a caravan winds along the road, steps on the beat.
shot(BAR_T(3), BAR_T(4), (ctx, lt, t, dur) => {
    const cam = { x: -60 + lt * 50, y: 0, z: 1.02, r: 0 };
    bdCentralAsia(ctx, t, cam, { horizon: 1000 });
    layer(ctx, cam, 1.0, () => {   // the caravan on the road (left to right), small, in a line
        const cad = 1 / (2 * BEAT);
        for (let k = 0; k < 5; k++) { const s = 0.36, ph = t * cad + k * 0.23, x = -260 + k * 250 + lt * 100 * cad * s / 0.6 * 1.7; bdCamel(ctx, x, 1560 - k * 6, s, ph, t, { dir: 1, c: ['#a8805a', '#b8906a', '#987050'][k % 3], bale: [['#8a3a2a', '#c8a050', '#3a5a6a'], ['#3a5a6a', '#8a6a3a', '#7a2a2a']][k % 2] }); }
        for (let k = 0; k < 2; k++) ttFigure(ctx, -150 + k * 500 + lt * 80, 1580, 0.3, k ? BD_MERCHANT2 : BD_MERCHANT, ttWalkPose(t, { dir: 1, cad, step: 160, ph0: k * 0.5, turn: 0.2 }), BD_LT.gold, t);
        ttMotes(ctx, t, -200, 1300, W + 400, 400, 40, '#ffe0b0', 0.4, 3);
    });
    layer(ctx, cam, 1.4, () => { const r = rngFrom(12); ctx.strokeStyle = '#6a5a2a'; ctx.lineWidth = 5; for (let k = 0; k < 60; k++) { const gx = r() * (W + 400) - 200, gy = 1880 + r() * 60, gh = 80 + r() * 120, sw = Math.sin(t * 2.2 + gx * 0.02) * 14; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + sw * 0.5, gy - gh * 0.5, gx + sw, gy - gh); ctx.stroke(); } });
}, { post: { grade: 'rgba(160,110,60,0.12)' }, name: 'S04 central asia' });

// ---------------------------------------------------------------- S05 · THE CARAVAN, MEDIUM (7.164 - 8.955)
// A merchant leads a laden camel past the camera; the neck bell swings on the stride; dust in the low sun.
shot(BAR_T(4), BAR_T(5), (ctx, lt, t, dur) => {
    const cam = { x: 40 - lt * 40, y: 0, z: 1, r: 0 }, cad = 1 / (2 * BEAT);
    layer(ctx, cam, 0.1, () => bdSky(ctx, t, { kind: 'gold', sun: [900, 620], y1: 1100, cy1: 500, cloudA: 0.3, cloud: '#fff0dc', seed: 9 }));
    layer(ctx, cam, 0.2, () => bdPeaks(ctx, t, 1000, { haze: '#f0c8a0', seed: 23 }));
    layer(ctx, cam, 0.45, () => { ctx.fillStyle = '#9a7a52'; ctx.beginPath(); ctx.moveTo(-600, 1400); for (let x = -600; x <= W + 600; x += 30) ctx.lineTo(x, 1060 - 60 * Math.sin(x * 0.005)); ctx.lineTo(W + 600, 1400); ctx.fill();
        for (let k = 0; k < 4; k++) bdCamel(ctx, -100 + ((k * 330 + lt * 60) % 1300), 1130, 0.3, t * cad + k * 0.3, t, { dir: 1, c: '#9a7656' });
        for (let k = 0; k < 6; k++) bdPoplar(ctx, 60 + k * 190, 1140, 220, t, k + 5); fogLayer(ctx, t, 1050, 160, 'rgb(250,210,170)', 0.25, 5, 4); });
    layer(ctx, cam, 1.0, () => {
        ctx.fillStyle = lg(ctx, 0, 1150, 0, 1920, [[0, '#a88a60'], [1, '#4a3420']]); ctx.fillRect(-600, 1150, W + 1600, 900);
        // the second camel behind, the lead camel, the merchant holding the halter rope
        const v = 100 * cad * 0.85 / 0.6, x1 = 120 + lt * v, x2 = x1 - 560;
        bdCamel(ctx, x2, 1580, 0.9, t * cad + 0.4, t, { dir: 1, c: '#987050', bale: ['#3a5a6a', '#8a6a3a', '#7a2a2a'] });
        bdCamel(ctx, x1, 1640, 1.05, t * cad, t, { dir: 1 });
        const mx = x1 + 400 + 30 * Math.sin(lt), ex = ttMix(TT_EX.content, { lookX: -0.4 }, 1);
        ttFigure(ctx, mx, 1790, 0.8, BD_MERCHANT, ttWalkPose(t, { dir: 1, cad, step: 160, turn: 0.15, ex, handF: [-160, 120] }), BD_LT.gold, t);
        ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x1 + 340 * 1.05, 1640 - 470 * 1.05); ctx.quadraticCurveTo(mx - 120, 1500, mx - 110, 1590); ctx.stroke();
        ttMotes(ctx, t, -100, 1300, W + 200, 600, 70, '#ffe0b0', 0.55, 7);
        ttSmoke(ctx, t, x1 - 100, 1760, '#c8a880', 0.2, 3, 6, 120, 1.4);   // dust behind the hooves
    });
}, { post: { grade: 'rgba(170,110,50,0.14)' }, name: 'S05 caravan' });

// ---------------------------------------------------------------- S06 · THE MAP (8.955 - 10.746)
// The route ink-draws from Central Asia across the steppe to Caffa on the Black Sea on the darbuka fill.
shot(BAR_T(5), BAR_T(6), (ctx, lt, t, dur) => {
    const u = lt / dur, route = easeInOut(clamp(u * 1.15), 2) * 0.32;
    bdMap(ctx, t, { sc: 1.75, cx: lerp(840, 760, easeInOut(u, 2)), cy: 420, route, labels: ['Sarai', 'Tana', 'Caffa', 'Constantinople'], hot: route > 0.27 ? ['Caffa'] : [], east: true });
}, { post: { grade: 'rgba(120,70,30,0.1)', vig: 0.7 }, name: 'S06 map route' });

// ---------------------------------------------------------------- S07 · CAFFA HARBOUR (10.746 - 12.537)
// Porters carry grain sacks up the gangplank on the beat; rats run the other way along the plank and the mooring line.
shot(BAR_T(6), BAR_T(7), (ctx, lt, t, dur) => {
    const cam = { x: 30 * Math.sin(lt * 0.8), y: 0, z: 1.03, r: 0 }, cad = 1 / (2 * BEAT);
    bdHarbour(ctx, t, cam, { sky: 'gold', sun: [200, 520], horizon: 880, towerAt: 6 });
    layer(ctx, cam, 0.8, () => bdCog(ctx, 760, 1360, 1.15, t, { sail: 0.2, dir: -1, roll: 0.4, crew: false }));
    layer(ctx, cam, 1.0, () => {
        // the quay: stone blocks, bollards, sacks piled, the gangplank rising to the ship's rail
        ctx.fillStyle = lg(ctx, 0, 1380, 0, 1920, [[0, '#8a7a64'], [1, '#3a3024']]); ctx.fillRect(-600, 1380, W + 1200, 700); ttFillTile(ctx, ttStoneTile('#7a6a56'), -600, 1380, W + 1200, 700, 0.6); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-600, 1380, W + 1200, 700);
        ctx.fillStyle = '#5a3a22'; ctx.save(); ctx.translate(330, 1460); ctx.rotate(-0.42); ctx.fillRect(0, -16, 420, 32); ctx.strokeStyle = '#2a1a0e'; ctx.lineWidth = 3; ctx.strokeRect(0, -16, 420, 32); for (let k = 1; k < 9; k++) { ctx.beginPath(); ctx.moveTo(k * 46, -16); ctx.lineTo(k * 46, 16); ctx.stroke(); }
        // rats running down the plank toward the quay
        for (let k = 0; k < 3; k++) { const q = ((lt * 0.9 + k * 0.33) % 1); bdRat(ctx, 420 - q * 420, -20, 0.55, t, { dir: -1, seed: k, run: 1 }); } ctx.restore();
        for (let k = 0; k < 6; k++) ttSack(ctx, 60 + (k % 3) * 70, 1520 - Math.floor(k / 3) * 60, 0.9, '#9a8460', k);
        // porters: two climb the plank with sacks on the shoulder (steps on the beat), one waits with a sack
        for (let k = 0; k < 2; k++) { const q = clamp((lt + k * 0.75) / 1.6), px = lerp(260, 600, q), py = lerp(1500, 1330, q), P = bdTownsperson(300 + k, { sex: 'm', adult: true });
            ttFigure(ctx, px, py, 0.62, P, ttWalkPose(t, { dir: 1, cad, step: 150, ph0: k * 0.5, lean: 0.12, turn: 0.25, ex: TT_EX.work, handN: [40, -40], handF: [-30, -60] }), BD_LT.gold, t);
            ttSack(ctx, px + 4, py - 0.62 * 840, 0.75, '#a89068', k + 7); }
        bdStander(ctx, t, 140, 1640, 0.74, bdTownsperson(305, { sex: 'm', adult: true }), { dir: 1, ex: TT_EX.work, Lt: BD_LT.gold, seed: 3 });
        // foreground: a mooring bollard + rope; a rat sniffing on it
        ctx.fillStyle = '#2a2420'; ctx.fillRect(880, 1700, 90, 160); ctx.fillStyle = '#3a342e'; ellipse(ctx, 925, 1700, 60, 20); ctx.fill();
        ctx.strokeStyle = '#8a6a40'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(925, 1720); ctx.quadraticCurveTo(1000, 1500, 1200, 1200); ctx.stroke();
        bdRat(ctx, 925, 1690, 0.9, t, { dir: -1, seed: 9, run: 0, sniff: true });
    });
    fogLayer(ctx, t, 1300, 300, 'rgb(255,210,170)', 0.12, 10, 3);
}, { post: { grade: 'rgba(160,100,50,0.12)' }, name: 'S07 caffa' });

// ---------------------------------------------------------------- S08 · THE HOLD (12.537 - 14.328)
// Lantern light swinging over grain sacks; a rat in the foreground sniffs, then we push into its fur on the fill.
shot(BAR_T(7), BAR_T(8), (ctx, lt, t, dur) => {
    const push = easeIn(clamp((lt - 1.1) / 0.69), 3), cam = { x: 20 * push, y: 600 * push, z: 1 + 1.6 * push, r: Math.sin(t * 1.1) * 0.02 };
    const sw = Math.sin(t * 1.4) * 0.35, lx = 540 + Math.sin(sw) * 260;
    layer(ctx, cam, 0.7, () => {
        ctx.fillStyle = '#0c0806'; ctx.fillRect(-600, -600, W + 1200, H + 1200);
        // the hull ribs curving overhead, planking between
        ttFillTile(ctx, ttPlankTile('#3a2414'), -600, -200, W + 1200, 1700, 0.8); ctx.fillStyle = 'rgba(8,4,2,0.55)'; ctx.fillRect(-600, -600, W + 1200, H + 1200);
        for (let k = 0; k < 7; k++) { const x = -200 + k * 240; ctx.strokeStyle = '#1e120a'; ctx.lineWidth = 50; ctx.beginPath(); ctx.moveTo(x - 200, 1500); ctx.quadraticCurveTo(x - 60, 300, x + 120, -200); ctx.stroke(); ctx.strokeStyle = 'rgba(255,170,90,0.15)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 180, 1500); ctx.quadraticCurveTo(x - 40, 300, x + 140, -200); ctx.stroke(); }
        glow(ctx, lx, 420, 900, '#ff9a40', 0.32);
    });
    layer(ctx, cam, 0.9, () => {   // sacks piled to the beams, a barrel, ropes
        const r = rngFrom(81); for (let k = 0; k < 22; k++) { const row = Math.floor(r() * 4), sx = -120 + r() * 1300, sy = 1480 - row * 110 - Math.max(0, 300 - Math.abs(sx - 300)) * 0.5 * (row > 1 ? 1 : 0); ttSack(ctx, sx, sy, 1.1 + r() * 0.6, ['#8a7656', '#9a8462', '#7a6648', '#6a5a40'][Math.floor(r() * 4)], k); }
        ctx.strokeStyle = '#6a5030'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-100, 900); ctx.quadraticCurveTo(300, 1060, 700, 880); ctx.stroke(); ttCrate(ctx, 700, 1500, 260, 200, '#4a3020', 4);
        ttBarrel(ctx, 900, 1450, 1.3, '#4a3020', 0.4);
        ctx.fillStyle = `rgba(255,150,70,${0.12 + 0.05 * Math.sin(t * 9)})`; ctx.fillRect(-600, -600, W + 1200, H + 1200);
    });
    layer(ctx, cam, 1.3, () => { const px = 540, py = 300; ctx.save(); ctx.translate(px, py - 400); ctx.rotate(sw); ctx.strokeStyle = '#1a1008'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -400); ctx.lineTo(0, 400); ctx.stroke(); ttLantern(ctx, 0, 470, 1.5, t, 1); ctx.restore(); glow(ctx, lx, 500, 300, '#ffc070', 0.45); });
    layer(ctx, cam, 1.05, () => {   // the rat on the sacks, sniffing, whiskers in the light
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, 560, 1640, 260, 40); ctx.fill();
        bdRat(ctx, 560, 1630, 3.4, t, { dir: -1, seed: 4, run: 0, sniff: true, col: '#7a6656' }); glow(ctx, 600, 1500, 260, '#ffb060', 0.25);
    });
    fogLayer(ctx, t, 600, 900, 'rgb(120,70,40)', 0.18, 6, 9);
    ttMotes(ctx, t, 0, 200, W, 1300, 60, '#ffd8a0', 0.5, 4);
}, { post: { grade: 'rgba(120,60,20,0.18)', vig: 1.0 }, name: 'S08 hold rat' });

// ---------------------------------------------------------------- S09 · MACRO: THE FLEA (14.328 - 16.119)
// In the fur: the flea, its gut glowing with the bacteria; it crouches and jumps on the kick at 15.224.
shot(BAR_T(8), BAR_T(9), (ctx, lt, t, dur) => {
    const tj = BAR_T(8) + 2 * BEAT, j = t < tj - 0.25 ? 0 : t < tj ? (t - tj + 0.25) / 0.25 * 0.3 : 0.3 + clamp((t - tj) / 0.3) * 0.7;
    const cam = { x: 0, y: 0, z: 1.02 + lt * 0.02, r: 0 };
    layer(ctx, cam, 0.5, () => soft(ctx, 'fur9', 5, c => bdFur(c, t)));
    const fx = t < tj ? 520 : 520 + (t - tj) * 900, fy = t < tj ? 980 : 980 - Math.sin(clamp((t - tj) / 0.7) * Math.PI) * 500 - (t - tj) * 200;
    layer(ctx, cam, 1.0, () => { bdFlea(ctx, fx, fy, 1.7, t, { gut: clamp(lt / 0.6), jump: j }); });
    layer(ctx, cam, 1.4, () => { const r = rngFrom(99); ctx.strokeStyle = 'rgba(200,170,130,0.85)'; ctx.lineWidth = 16; ctx.lineCap = 'round'; for (let k = 0; k < 9; k++) { const x0 = r() * (W + 200) - 100, sw = Math.sin(t + k) * 20; ctx.beginPath(); ctx.moveTo(x0, H + 50); ctx.quadraticCurveTo(x0 + 60 + sw, 1500, x0 + 140 + sw * 2, 1150 + r() * 200); ctx.stroke(); } });
    ttMedSpecks(ctx, t, 40, '#ffd8b0', 0.3, 5, 3, 20);
}, { post: { grade: 'rgba(120,60,30,0.14)', vig: 1.0 }, name: 'S09 flea' });

// ---------------------------------------------------------------- S10 · YERSINIA PESTIS (16.119 - 17.910)
// Under the microscope: the rods divide on every beat; the eyepiece circle; a scale mark.
shot(BAR_T(9), BAR_T(10), (ctx, lt, t, dur) => {
    ctx.fillStyle = '#04060a'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.beginPath(); ctx.arc(540, 820, 520, 0, TAU); ctx.clip();
    ctx.fillStyle = rg(ctx, 540, 820, 40, 560, [[0, '#2a3a4a'], [1, '#0a1220']]); ctx.fillRect(0, 0, W, H);
    soft(ctx, 'ysp', 4, c => { const r = rngFrom(3); for (let k = 0; k < 30; k++) bdPestis(c, r() * W, 300 + r() * 1100, 0.9, r() * TAU, t, { a: 0.35 }); });
    const beats = [0, 1, 2, 3].map(k => k * BEAT + 0.02);
    bdPestisField(ctx, t, lt, beats, { n0: 5, cx: 540, cy: 820, rad: 300, s: 1.05, glow: 0.6, seed: 8 });
    ttMedSpecks(ctx, t, 30, '#d0e8ff', 0.25, 9, 3, 16);
    ctx.restore();
    ctx.strokeStyle = 'rgba(160,190,220,0.4)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(540, 820, 522, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#e8f0ff'; ctx.fillRect(760, 1190, 120, 6); ctx.font = '700 30px Inter'; ctx.textAlign = 'center'; ctx.fillText('1 µm', 820, 1170);
}, { post: { grade: 'rgba(30,50,90,0.12)', vig: 0.7 }, name: 'S10 y pestis' });

// ---------------------------------------------------------------- S11 · THE FAMILY (17.910 - 19.701)
// Outside the bakery: Bianca runs to Piero, he lifts her high on the hook; Agnese laughs in the doorway.
shot(BAR_T(10), BAR_T(11), (ctx, lt, t, dur) => {
    const cam = { x: 20, y: -40, z: 1.08, r: 0 };
    ttStreetW(ctx, t, cam, { time: 'dusk' });
    layer(ctx, cam, 0.96, () => {   // neighbours in the lane (background row)
        for (let k = 0; k < 4; k++) bdWalker(ctx, t, { seed: 400 + k, y: 1290 + (k % 2) * 20, s: 0.42, dir: k % 2 ? 1 : -1, x0: k * 300, Lt: BD_LT.dusk });
    });
    layer(ctx, cam, 1.0, () => {
        const tl = BAR_T(10) + 2 * BEAT, lift = easeOut(clamp((t - tl) / 0.35), 2) * (1 - 0.15 * easeInOut(clamp((t - tl - 0.6) / 0.8), 2)), run = clamp((t - BAR_T(10)) / (2 * BEAT));
        // Agnese at the door, laughing, hands together
        const exA = ttMix(TT_EX.laugh, { lookX: 0.5 }, 0.8); bdStander(ctx, t, 230, 1640, 0.82, AGNESE, { dir: 1, ex: exA, handN: [60, 120], handF: [40, 130], seed: 2 });
        // Piero
        const exP = ttMix(TT_EX.laugh, { lookY: -0.3 * lift, lookX: 0.3 }, 0.9), hy = -560 - 260 * lift;
        ttFigure(ctx, 620, 1700, 0.88, PIERO, ttIdlePose(t, { dir: 1, turn: 0.3, ex: exP, handN: [150, hy + 120], handF: [100, hy + 140], over: { lean: -0.05 * lift } }), BD_LT.dusk, t);
        // Bianca: runs in from the right, then lifted (her feet leave the ground)
        const bx = lerp(1050, 760, easeOut(run, 2)), by = 1700 - 0.88 * 420 * lift;
        const exB = ttMix(TT_EX.giggle, { lookX: -0.4 }, 1);
        if (lift < 0.05) ttFigure(ctx, bx, 1700, 0.62, BIANCA, ttWalkPose(t, { dir: -1, cad: 2.2, step: 160, ex: exB, armK: 1.3 }), BD_LT.dusk, t);
        else ttFigure(ctx, bx, by, 0.62, BIANCA, ttIdlePose(t, { dir: -1, turn: 0.3, ex: exB, handN: [-120, -380], handF: [-80, -360], over: { footN: [40, -30 * lift], footF: [-20, -50 * lift] } }), BD_LT.dusk, t);
        contactShadow(ctx, 620, 1700, 160, 0.4); contactShadow(ctx, 230, 1640, 140, 0.35);
    });
}, { post: { grade: 'rgba(170,100,60,0.1)' }, name: 'S11 family' });

// ---------------------------------------------------------------- S12 · BREAD, CLOSE (19.701 - 21.492)
// A warm two-shot: father and daughter share a loaf; the mother's hand settles on his shoulder.
shot(BAR_T(11), BAR_T(12), (ctx, lt, t, dur) => {
    const cam = { x: -20 + lt * 20, y: 0, z: 1, r: 0 };
    layer(ctx, cam, 0.5, () => soft(ctx, 'bakery12', 6, c => { c.fillStyle = '#2a1a10'; c.fillRect(0, 0, W, H); ttFillTile(c, ttBrickTile('#7a4a2a'), 0, 0, W, 1300, 0.8);
        c.fillStyle = rg(c, 840, 900, 30, 520, [[0, 'rgba(255,170,80,0.85)'], [1, 'rgba(255,120,40,0)']]); c.fillRect(0, 0, W, H);   // the oven glow behind
        c.fillStyle = '#1a0e08'; c.beginPath(); c.arc(840, 980, 200, Math.PI, 0); c.lineTo(1040, 1200); c.lineTo(640, 1200); c.fill(); c.fillStyle = '#ff9a40'; c.beginPath(); c.arc(840, 1020, 140, Math.PI, 0); c.fill();
        for (let k = 0; k < 6; k++) { c.fillStyle = '#c88a3a'; ellipse(c, 120 + k * 60, 620, 26, 16); c.fill(); } c.fillStyle = '#4a2a14'; c.fillRect(80, 640, 400, 14); }));
    layer(ctx, cam, 1.0, () => {
        const bite = clamp((lt - 2 * BEAT) / 0.3), chew = lt > 2 * BEAT + 0.3 ? Math.abs(Math.sin((lt - 2 * BEAT) * 9)) * 0.3 : 0;
        const exP = ttMix(TT_EX.content, { smile: 0.8, lookX: 0.5, lookY: 0.2 }, 1); exP.yaw = 0.3;
        ttFace(ctx, 380, 860, 0.95, PIERO, exP, BD_LT.candle, t);
        const exB = ttMix(TT_EX.giggle, { lookX: -0.4, jaw: chew }, 1); exB.yaw = -0.3; exB.blink = blinkAt(t, 3);
        ttFace(ctx, 760, 1010, 0.78, BIANCA, exB, BD_LT.candle, t);
        // the loaf between them: torn, steam rising
        const lx = 590, ly = 1180 - 40 * bite; ctx.fillStyle = lg(ctx, 0, ly - 50, 0, ly + 50, [[0, '#e8a050'], [1, '#8a4a1a']]); ellipse(ctx, lx, ly, 110, 54, -0.15); ctx.fill(); ctx.strokeStyle = '#5a2a0e'; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = '#f4e0b8'; ellipse(ctx, lx + 96, ly - 14, 22, 40, -0.15); ctx.fill();
        ttSmoke(ctx, t, lx + 90, ly - 40, '#fff4e0', 0.25, 5, 5, 140, 0.4);
        ttHand(ctx, lx - 110, ly + 40, 0.5, -1.2, 1, PIERO.skin, BD_LT.candle, { arm: false, curl: 0.7 });
        ttHand(ctx, lx + 110, ly + 30, 0.42, 1.1, -1, BIANCA.skin, BD_LT.candle, { arm: false, curl: 0.7 });
        // Agnese's hand settles on his shoulder (enters on beat 3)
        const hq = easeOut(clamp((lt - 3 * BEAT) / 0.35), 2); if (hq > 0) armHand(ctx, 160 - 60 * (1 - hq), 1180 + 200 * (1 - hq), 0.75, 2.6, 1, AGNESE.skin, BD_LT.candle, { curl: 0.35, spread: 0.05, armLen: 380 }, '#3e5a5e', null);
    });
    ttMotes(ctx, t, 0, 300, W, 1200, 40, '#ffd8a0', 0.45, 6);
}, { post: { grade: 'rgba(170,90,40,0.12)', vig: 0.9 }, name: 'S12 bread' });

// ---------------------------------------------------------------- S13 · THE MARKET, WIDE AND LIVELY (21.492 - 23.284)
// The square: stalls, awnings, a crowd in three rows walking on the beat, chickens; Piero at his bread stall.
function bdMarketCrowd(ctx, t, cam, o = {}) {
    layer(ctx, cam, 0.93, () => { for (let k = 0; k < 7; k++) bdWalker(ctx, t, { seed: 500 + k, y: 1300 + (k % 3) * 12, s: 0.4, dir: k % 2 ? 1 : -1, x0: k * 190, Lt: BD_LT.dusk, ex: o.ex }); });
    layer(ctx, cam, 0.97, () => { for (let k = 0; k < 5; k++) bdWalker(ctx, t, { seed: 520 + k, y: 1420 + (k % 2) * 20, s: 0.52, dir: k % 2 ? -1 : 1, x0: 100 + k * 260, Lt: BD_LT.dusk, ex: o.ex }); });
}
shot(BAR_T(12), BAR_T(13), (ctx, lt, t, dur) => {
    const cam = { x: -40 + lt * 40, y: -20, z: 1.0, r: 0 };
    bdMarket(ctx, t, cam, { crowd: c => {
        bdMarketCrowd(c, t, cam);
        layer(c, cam, 0.92, () => { const exP = ttMix(TT_EX.content, { smile: 0.6, lookX: -0.3 }, 1); bdStander(c, t, 930, 1255, 0.44, PIERO, { dir: -1, ex: exP, handN: [80, 100], handF: [60, 140], seed: 5 }); });
    } });
    layer(ctx, cam, 1.0, () => {   // front row: a juggler and passers-by close to camera
        const jx = 300, jy = 1800, jt = t * 2.2;
        ttFigure(ctx, jx, jy, 0.82, bdTownsperson(560, { sex: 'm', adult: true }), ttIdlePose(t, { dir: 1, turn: 0.2, ex: TT_EX.laugh, handN: [140, -260 + Math.sin(jt * TAU) * 60], handF: [-120, -260 - Math.sin(jt * TAU) * 60] }), BD_LT.dusk, t);
        for (let k = 0; k < 3; k++) { const ph = (jt + k / 3) % 1, bx = jx + lerp(-110, 130, ph) * 0.82, by = jy - 0.82 * (1080 + Math.sin(ph * Math.PI) * 360); ctx.fillStyle = ['#c83a2a', '#e8c040', '#3a6aa8'][k]; ellipse(ctx, bx, by, 18, 18); ctx.fill(); ctx.strokeStyle = BD_INK; ctx.lineWidth = 3; ctx.stroke(); }
        bdWalker(ctx, t, { seed: 570, y: 1880, s: 0.92, dir: -1, x0: 900, Lt: BD_LT.dusk, P: bdTownsperson(571, { sex: 'f', adult: true }) });
    });
}, { post: { grade: 'rgba(170,100,60,0.08)' }, name: 'S13 market' });

// ---------------------------------------------------------------- S14 · THE FIRST SHIVER (23.284 - 25.075)
// Medium at the stall: Piero hands a loaf to a customer, then a chill runs through him; he wipes the sweat.
shot(BAR_T(13), BAR_T(14), (ctx, lt, t, dur) => {
    const cam = { x: 220, y: 274, z: 1.6, r: 0 };
    bdMarket(ctx, t, cam, { crowd: c => layer(c, cam, 0.93, () => { for (let k = 0; k < 5; k++) bdWalker(c, t, { seed: 600 + k, y: 1300, s: 0.4, dir: k % 2 ? 1 : -1, x0: k * 260, Lt: BD_LT.dusk }); }) });
    layer(ctx, cam, 1.0, () => {
        const sh = clamp((lt - 4 * BEAT) / 0.2), wipe = easeInOut(clamp((lt - 6 * BEAT) / 0.5), 2) * (1 - easeInOut(clamp((lt - 7 * BEAT - 0.1) / 0.4), 2));
        const ex = ttMix(ttMix(TT_EX.content, { smile: 0.6, lookX: 0.5 }, 1), ttMix(TT_EX.chills, { lookY: 0.3 }, 1), sh);
        bdStander(ctx, t, 760, 1290, 0.44, PIERO, { dir: -1, turn: 0.25, ex, handN: wipe > 0 ? [-30, -200 - 60 * wipe] : [-130 * (1 - sh), 40], handF: [40, 140], seed: 5, over: { tremor: 0.8 * sh } });
        // the customer (left) takes the loaf
        const exC = ttMix(TT_EX.content, { lookX: 0.4, smile: 0.4 * (1 - sh) }, 1); if (sh > 0.5) Object.assign(exC, TT_EX.unease, { lookX: 0.5 });
        bdStander(ctx, t, 560, 1310, 0.45, bdTownsperson(611, { sex: 'f', adult: true }), { dir: 1, ex: exC, handN: [120, 20], handF: [30, 140], seed: 6 });
        const gx = lerp(700, 640, clamp(lt / 0.6)); ctx.fillStyle = '#c88a3a'; ellipse(ctx, gx, 1305 - 0.45 * 560, 22, 13); ctx.fill(); ctx.strokeStyle = '#5a2a0e'; ctx.lineWidth = 2; ctx.stroke();
    });
}, { post: { grade: 'rgba(170,100,60,0.1)' }, name: 'S14 shiver' });

// ---------------------------------------------------------------- S15 · FEVER, EXTREME CLOSE (25.075 - 26.866)
// His face fills the frame: sweat, chattering teeth, eyes losing focus; the market swims behind in heat shimmer.
shot(BAR_T(14), BAR_T(15), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1, r: Math.sin(t * 1.3) * 0.015 };
    layer(ctx, cam, 0.5, () => soft(ctx, 'mk15', 8, c => { bdMarket(c, t, { x: -100, y: -500, z: 1.8, r: 0 }, {}); }));
    ctx.fillStyle = 'rgba(255,90,40,0.12)'; ctx.fillRect(0, 0, W, H);
    layer(ctx, cam, 1.0, () => {
        const ch = Math.sin(t * 38) * 0.06 + 0.06, ex = ttMix(TT_EX.fever, TT_EX.chills, 0.5 + 0.3 * Math.sin(t * 2));
        ex.jaw = ch; ex.lookX = Math.sin(t * 1.7) * 0.25; ex.lookY = 0.2; ex.blink = Math.max(blinkAt(t, 9), lt > 1.2 ? clamp((lt - 1.2) / 0.3) * 0.5 : 0); ex.yaw = -0.12; ex.roll = 0.05 * Math.sin(t * 1.1);
        const jx = Math.sin(t * 41) * 2;
        ttFace(ctx, 540 + jx, 960, 1.75, PIERO, ex, Object.assign({}, BD_LT.dusk, { x: 0.3 }), t);
    });
    // heat shimmer: translucent warped bands drifting up
    ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let k = 0; k < 6; k++) { const y = ((k * 360 - t * 140) % 2200 + 2200) % 2200 - 140; ctx.fillStyle = lg(ctx, 0, y - 60, 0, y + 60, [[0, 'rgba(255,140,80,0)'], [0.5, 'rgba(255,140,80,0.07)'], [1, 'rgba(255,140,80,0)']]); ctx.fillRect(0, y - 60, W, 120); } ctx.restore();
}, { post: { grade: 'rgba(200,80,30,0.16)', vig: 1.0 }, name: 'S15 fever ecu' });

// ---------------------------------------------------------------- S16 · HE FALLS (26.866 - 28.657)
// The basket slips, loaves bounce on the stones; he grips his side and sinks to one knee; Agnese runs in on the roll.
shot(BAR_T(15), BAR_T(16), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 60, z: 1.35, r: 0 };
    bdMarket(ctx, t, cam, { crowd: c => bdMarketCrowd(c, t, cam, { ex: TT_EX.unease }) });
    layer(ctx, cam, 1.0, () => {
        const drop = BAR_T(15) + 1 * BEAT, k = easeInOut(clamp((t - drop) / 0.6), 2), roll = BAR_T(15) + 2.5 * BEAT;
        const ex = ttMix(TT_EX.chills, TT_EX.pain, k); ex.lookY = 0.4;
        ttFigure(ctx, 520, 1640, 0.74, PIERO, ttIdlePose(t, { dir: 1, turn: 0.3, ex, handN: t < drop ? [120, 60] : [20, 80], handF: [-40, 140 + 60 * k], over: { kneel: 0.8 * k, lean: 0.25 * k, tremor: 0.6 } }), BD_LT.dusk, t);
        // the basket + loaves: held, then falling and bouncing (stateless ballistic per loaf)
        if (t < drop) { ctx.fillStyle = '#8a6a3a'; ctx.beginPath(); ctx.ellipse(610, 1640 - 0.74 * 520, 90, 40, 0, 0, Math.PI); ctx.fill(); }
        else { const u = t - drop; ctx.save(); ctx.translate(610, Math.min(1640, 1640 - 0.74 * 520 + 0.5 * 2600 * u * u)); ctx.rotate(Math.min(1.4, u * 4)); ctx.fillStyle = '#8a6a3a'; ctx.beginPath(); ctx.ellipse(0, 0, 90, 40, 0, 0, Math.PI); ctx.fill(); ctx.restore();
            for (let i = 0; i < 6; i++) { const vx = (i - 2.5) * 140, vy = -300 - i * 40, g = 2600; let tt = u, y0 = 1640 - 0.74 * 560, y = y0 + vy * tt + 0.5 * g * tt * tt, x = 610 + vx * tt;
                const tHit = (-vy + Math.sqrt(vy * vy + 2 * g * (1660 - y0))) / g; if (tt > tHit) { const tb = tt - tHit; y = 1660 - Math.max(0, (-vy * 0.35) * tb - 0.5 * g * tb * tb); x = 610 + vx * tHit + vx * 0.3 * Math.min(tb, 0.5); }
                ctx.fillStyle = '#c88a3a'; ellipse(ctx, x, y, 28, 17, tt * 6 * (i % 2 ? 1 : -1)); ctx.fill(); ctx.strokeStyle = '#5a2a0e'; ctx.lineWidth = 2; ctx.stroke(); } }
        // Agnese runs in from the right on the roll
        if (t > roll - 0.1) { const q = clamp((t - roll + 0.1) / 0.75), ax = lerp(1250, 760, easeOut(q, 2)), exA = ttMix(TT_EX.dread, { lookX: -0.6 }, 1);
            ttFigure(ctx, ax, 1660, 0.76, AGNESE, q < 1 ? ttWalkPose(t, { dir: -1, cad: 2.4, step: 260, ex: exA, armK: 1.5, lean: 0.12 }) : ttIdlePose(t, { dir: -1, ex: exA, handN: [-150, 40], handF: [-120, 60] }), BD_LT.dusk, t); }
        contactShadow(ctx, 520, 1640, 160, 0.4);
    });
}, { post: { grade: 'rgba(180,80,50,0.12)' }, name: 'S16 falls' });
