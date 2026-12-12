// ============================================================================
// THE BLACK DEATH V2 · batch 4 · bars 42-50 (75.224 - 90.000)
//  R1 CLIMAX: Ragusa, 1377, golden hour: walls on the sea, a cog sailing in, gulls (place card from bd_main).
//  R2 The health officer's boat stops the arriving ship: he stands and raises his palm.
//  R3 At anchor by the island: a sailor scratches the days into the rail; on the strike: 30 DAYS (the trentino).
//  R4 The sea gate opens: a healthy sailor walks in from the light; his wife and daughter run to him.
//  L1 FINAL HOOK: match cut from scratches to a glass slide; a scientist at the microscope today.
//  L2 The petri dish: the antibiotic disc, the rods breaking apart on the beats.
//  L3 A clinic: the nurse hands the medicine to a recovered father; his daughter peeks over his shoulder.
//  E1 FINAL HIT: Messina harbour at night, the ship's lantern snuffs out on 87.761; the light falls to darkness,
//     and frame 0 (the sailor's face in lantern light) relights it: the loop.
// ============================================================================
'use strict';
function b4Gull(ctx, x, y, s, flap, dir = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); const f = Math.sin(flap);
    ctx.fillStyle = '#f4ede0'; ellipse(ctx, 0, 0, 24, 8); ctx.fill(); ellipse(ctx, 22, -3, 8, 7); ctx.fill(); ctx.fillStyle = '#e8a040'; ctx.beginPath(); ctx.moveTo(29, -3); ctx.lineTo(38, -1); ctx.lineTo(29, 1); ctx.fill();
    ctx.strokeStyle = '#e8e0d0'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-4, -2); ctx.quadraticCurveTo(-14, -20 * f - 6, -40, -34 * f); ctx.moveTo(4, -2); ctx.quadraticCurveTo(10, -24 * f - 6, 30, -40 * f); ctx.stroke();
    ctx.strokeStyle = '#3a3438'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-34, -30 * f); ctx.lineTo(-40, -34 * f); ctx.moveTo(26, -36 * f); ctx.lineTo(30, -40 * f); ctx.stroke(); ctx.restore(); }
function b4Boat(ctx, x, y, s, t) {   // a small rowing boat, side view, bow to the right
    ctx.save(); ctx.translate(x, y + Math.sin(t * 1.4) * 5); ctx.rotate(Math.sin(t * 1.1) * 0.02); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, 0, -80, 0, 70, [[0, '#8a6a44'], [0.4, '#5a3e24'], [1, '#22140a']]); ctx.beginPath(); ctx.moveTo(-380, -70); ctx.lineTo(400, -90); ctx.quadraticCurveTo(380, 10, 260, 60); ctx.lineTo(-320, 60); ctx.quadraticCurveTo(-390, 0, -380, -70); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1e120a'; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = 'rgba(20,10,4,0.5)'; ctx.lineWidth = 3; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-370, -70 + k * 32); ctx.quadraticCurveTo(0, -78 + k * 34, 380, -88 + k * 30); ctx.stroke(); }
    ctx.fillStyle = '#c89a5a'; ctx.fillRect(-380, -82, 780, 12); ctx.fillStyle = 'rgba(255,220,160,0.4)'; ctx.fillRect(-380, -82, 780, 4);
    ctx.restore(); }
function b4Gate(ctx, open, t) {   // the sea gate from inside: a thick stone wall, an arched opening onto the light, two door leaves
    const ax = 540, aw = 520, top = 560, base = 1340;
    ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, W + 800, H + 800); ctx.moveTo(ax + aw / 2, base); ctx.lineTo(ax + aw / 2, top); ctx.arc(ax, top, aw / 2, 0, Math.PI, true); ctx.lineTo(ax - aw / 2, base); ctx.closePath();
    ctx.fillStyle = '#6a5a48'; ctx.fill('evenodd'); ctx.clip('evenodd'); ttFillTile(ctx, ttStoneTile('#8a7458'), -400, -400, W + 800, H + 800, 0.95); ctx.fillStyle = 'rgba(20,12,8,0.35)'; ctx.fillRect(-400, -400, W + 800, H + 800);
    ctx.fillStyle = lg(ctx, ax - aw / 2 - 60, 0, ax - aw / 2, 0, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(255,200,140,0.35)']]); ctx.fillRect(ax - aw / 2 - 60, top - aw / 2, 60, base - top + aw / 2); ctx.restore();
    // voussoirs round the arch
    ctx.strokeStyle = 'rgba(30,20,12,0.6)'; ctx.lineWidth = 4; for (let k = 0; k <= 12; k++) { const a = Math.PI + k / 12 * Math.PI; ctx.beginPath(); ctx.moveTo(ax + Math.cos(a) * aw / 2, top + Math.sin(a) * aw / 2); ctx.lineTo(ax + Math.cos(a) * (aw / 2 + 70), top + Math.sin(a) * (aw / 2 + 70)); ctx.stroke(); }
    // the door leaves, hinged at the jambs, swinging toward us (foreshortened)
    for (const sd of [-1, 1]) { const hx = ax + sd * aw / 2, w = aw / 2 * lerp(1, 0.18, open), x0 = sd < 0 ? hx : hx - w;
        ctx.fillStyle = lg(ctx, x0, 0, x0 + w, 0, [[0, '#4a2e18'], [0.5, '#6a4426'], [1, '#3a2212']]); ctx.beginPath(); ctx.rect(x0 - (open > 0.5 ? sd * 30 * open : 0), top - aw / 2 * 0.7, w, base - top + aw / 2 * 0.7); ctx.fill();
        ctx.fillStyle = '#2a2420'; for (const yy of [top, top + 380, base - 120]) ctx.fillRect(x0, yy, w, 18); ctx.strokeStyle = 'rgba(20,10,4,0.5)'; ctx.lineWidth = 3; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(x0 + w * k / 5, top - aw / 2 * 0.6); ctx.lineTo(x0 + w * k / 5, base); ctx.stroke(); } }
    return { ax, aw, top, base }; }

// ---------------------------------------------------------------- R1 · RAGUSA, 1377 (75.224 - 77.015)  CLIMAX
shot(BAR_T(42), BAR_T(43), (ctx, lt, t, dur) => {
    const u = lt / dur;
    const cam = { x: 40 - 80 * u, y: 20 - 40 * u, z: 1.0 + 0.07 * easeOut(u, 2), r: 0 };
    soft(ctx, 'b4rag', 1.1, c => bdRagusa(c, t, cam, { sun: [240, 640] }));
    layer(ctx, cam, 0.7, () => {
        bdCog(ctx, lerp(900, 700, u), 1190, 0.85, t, { sail: 0.85, dir: -1, cross: true });
        for (let k = 0; k < 9; k++) { const r = rngFrom(900 + k), x = ((r() * 1400 + t * (50 + r() * 40) * (k % 2 ? 1 : -1)) % 1500 + 1500) % 1500 - 200, y = 300 + r() * 500 + Math.sin(t * 0.8 + k) * 30; b4Gull(ctx, x, y, 0.6 + r() * 0.5, t * (8 + r() * 4) + k, k % 2 ? 1 : -1); }
    });
    // the sail rim: a warm edge where the low sun grazes the canvas
    const sx = bd2Scr(cam, 0.7, lerp(900, 700, u), 1190);
    soft(ctx, 'b4mole', 4.5, c => layer(c, cam, 1.1, () => { c.fillStyle = lg(c, 0, 1520, 0, 1920, [[0, '#8a7458'], [1, '#3a2e22']]); c.fillRect(-300, 1520, 760, 500); c.fillStyle = '#4a3a2a'; c.fillRect(160, 1380, 90, 160); ellipse(c, 205, 1380, 50, 18); c.fill(); c.strokeStyle = '#c8a870'; c.lineWidth = 12; c.beginPath(); c.ellipse(205, 1500, 110, 34, 0, 0, TAU); c.stroke(); }));
    bd2Light(ctx, '#6a5a60', [{ x: 240, y: 640, r: 1600, c: '#ffd8a0', k: 1.0, bloom: 160 }, { x: sx[0] + 120, y: sx[1] - 300, r: 500, c: '#ffe0b0', k: 0.35 }]);
    ttMotes(ctx, t, 0, 300, W, 1000, 30, '#fff0d0', 0.3, 33);
}, { post: { grade: 'rgba(140,90,40,0.12)', vig: 1.0 }, name: 'R1 Ragusa 1377, golden hour' });

// ---------------------------------------------------------------- R2 · THE HEALTH OFFICER (77.015 - 78.806)
// Close on the water: the officer's rowing boat cuts across the bow of the arriving cog. He stands, plants his staff
// and raises his open palm (beat 1): no one comes ashore. Sailors look down from the rail.
shot(BAR_T(43), BAR_T(44), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(43), b = BM.beat;
    const cam = { x: 0, y: 0, z: 1.03 + 0.05 * u, r: 0.008 * Math.sin(t * 1.2) };
    soft(ctx, 'b4r2bg', 2.2, c => { layer(c, cam, 0.15, () => bdSky(c, t, { kind: 'gold', sun: [200, 700], y1: 940, cy0: 80, cy1: 600, cloudA: 0.35, cloud: '#ffe0c0', seed: 16 })); layer(c, cam, 0.4, () => { bdSea(c, t, 900, 2400, { streakX: 200, c0: '#8a8aa0', c1: '#1a2a40', hl: '#ffd8a0', foam: '230,235,245' }); bdCityWall(c, -300, 500, 920, 90, { step: 200 }); }); });
    layer(ctx, cam, 0.85, () => bdCog(ctx, 980, 1060, 1.35, t, { sail: 0.4, dir: -1, cross: true }));
    const raise = smooth(span(t, t0 + 0.1, t0 + 0.6 * b));
    layer(ctx, cam, 1, () => {
        const Po = Object.assign({}, bdTownsperson(1601, { sex: 'm', adult: true }), { age: 0.5, stubble: 0.3, colors: { tunic: true, shirt: '#7a1e1e', trousers: '#2a2420', boots: '#1a120c', belt: '#3a2416' } });
        const eo = ttMix(TT_EX.grave, { browDown: 0.4, press: 0.3 }, 0.7); eo.lookX = 0.6; eo.lookY = -0.3; eo.yaw = 0.3;
        b4Boat(ctx, 380, 1330, 0.92, t);
        const Pr = bdTownsperson(1607, { sex: 'm', adult: true }), row = Math.sin(TAU * t / (2 * b));
        ttFigure(ctx, 110, 1300, 0.66, Pr, ttIdlePose(t, { dir: 1, turn: 0.3, seed: 5, ex: TT_EX.work, handN: [150 + 60 * row, 170], handF: [120 + 60 * row, 190], over: { kneel: 1, lean: 0.12 + 0.08 * row } }), BD2_LT.dawn, t);
        const g = ttFigure(ctx, 420, 1300, 0.8, Po, ttIdlePose(t, { dir: 1, turn: 0.35, seed: 6, ex: eo, handN: [lerp(140, 190, raise), lerp(160, -150, raise)], handF: [-60, 120], over: { lean: -0.04 * raise } }), BD2_LT.dawn, t);
        ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(g.handF[0], g.handF[1] - 260); ctx.lineTo(g.handF[0] - 10, g.handF[1] + 180); ctx.stroke();
        ctx.strokeStyle = '#4a2e18'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(170, 1180); ctx.lineTo(-60 + 40 * row, 1420); ctx.stroke();
    });
    bd2Waves(ctx, t, 1380, 0.6, 4);
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,190,120,0.35)'; ctx.fillRect(0, 1380, W, 540); ctx.restore();
    bd2Light(ctx, '#6a5a64', [{ x: 160, y: 700, r: 1500, c: '#ffd8a0', k: 1.0, bloom: 130 }]);
}, { post: { grade: 'rgba(140,90,40,0.12)', vig: 1.05 }, name: 'R2 the health officer stops the ship' });

// ---------------------------------------------------------------- R3 · THIRTY DAYS (78.806 - 80.597)
// At anchor by the island, sunset. Close on the ship's rail: 25 marks already cut in fives; the sailor's knife adds
// one on each beat and strikes the sixth group through on the last 8th: "30 DAYS" (Ragusa's trentino, 1377).
shot(BAR_T(44), BAR_T(45), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(44), b = BM.beat;
    const cam = { x: 0, y: 0, z: 1.03 + 0.04 * u, r: 0 };
    soft(ctx, 'b4r3bg', 3.2, c => layer(c, cam, 0.3, () => { bdSky(c, t, { kind: 'gold', sun: [700, 760], y1: 880, cy0: 80, cy1: 600, cloudA: 0.4, cloud: '#ffc8a0', seed: 18 }); bdSea(c, t, 860, 2400, { streakX: 700, c0: '#a87a7a', c1: '#2a2440', hl: '#ffd0a0', foam: '230,220,230' });
        c.fillStyle = '#4a4050'; c.beginPath(); c.moveTo(-200, 870); c.quadraticCurveTo(200, 700, 480, 860); c.closePath(); c.fill(); for (const [x, s] of [[620, 0.35], [880, 0.45], [300, 0.3]]) bdCog(c, x, 880, s, t, { sail: 0, dir: x > 500 ? -1 : 1 }); }));
    // the sailor (behind the rail), looking toward the city
    layer(ctx, cam, 0.95, () => { const P = Object.assign({}, bdTownsperson(1611, { sex: 'm', adult: true }), { stubble: 0.8 }), e = ttMix(TT_EX.hope, TT_EX.grave, 0.5); e.yaw = -0.45; e.lookX = -0.6; e.lookY = -0.05; e.blink = blinkAt(t, 61);
        ttFace(ctx, 820, 560, 0.5, P, e, Object.assign({}, BD2_LT.dawn, { x: -0.3 }), t); });
    const cuts = [0, 1, 2, 3].map(k => t0 + k * b + 0.03), strikeT = t0 + 3.5 * b, nNew = cuts.filter(c => t >= c).length, strike = t >= strikeT;
    layer(ctx, cam, 1, () => {
        // the rail
        ctx.fillStyle = '#5a3e24'; ctx.fillRect(-200, 880, W + 400, 220); ttFillTile(ctx, bd2WoodTile('#6a4a2c', 4), -200, 880, W + 400, 220, 0.9);
        ctx.fillStyle = 'rgba(255,210,150,0.35)'; ctx.fillRect(-200, 880, W + 400, 10); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-200, 1090, W + 400, 30); ctx.fillStyle = '#2a1a0e'; ctx.fillRect(-200, 1120, W + 400, 800);
        const mark = (x, y0, y1, tc) => { const q = clamp((t - tc) / 0.08); if (q <= 0) return; const ye = lerp(y0, y1, q); ctx.strokeStyle = '#1e1008'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + (y1 - y0) * 0.05 * q, ye); ctx.stroke(); ctx.strokeStyle = 'rgba(240,200,140,0.6)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + 4, y0); ctx.lineTo(x + 4 + (y1 - y0) * 0.05 * q, ye); ctx.stroke(); };
        for (let g = 0; g < 6; g++) { const gx = 60 + g * 165; for (let k = 0; k < 4; k++) { const idx = g * 5 + k, tc = idx < 25 ? -1 : cuts[k]; if (g < 5 || k < nNew) mark(gx + k * 26, 930, 1050, g < 5 ? -1 : tc); }
            if (g < 5) mark(gx - 14, 1030, 950, -1); }
        if (strike) { const q = clamp((t - strikeT) / 0.08); ctx.save(); ctx.strokeStyle = '#1e1008'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(60 + 5 * 165 - 14, 1030); ctx.lineTo(lerp(60 + 5 * 165 - 14, 60 + 5 * 165 + 94, q), lerp(1030, 950, q)); ctx.stroke(); ctx.restore(); }
        // the hand with the knife: travels to the next mark, scratches down on the beat
        const nxt = strike ? 4 : Math.min(3, nNew), tc = strike ? strikeT : cuts[Math.min(3, nNew)] ?? strikeT, ph = clamp((t - (tc - 0.2)) / 0.28);
        const kx = 60 + 5 * 165 + (strike ? 40 : nxt * 26) + 30, ky = lerp(900, 1050, ph < 0.7 ? 0 : (ph - 0.7) / 0.3);
        ctx.save(); ctx.translate(kx - 10, ky - 10); ctx.rotate(0.35); ctx.fillStyle = lg(ctx, -6, 0, 6, 0, [[0, '#8a9098'], [0.5, '#e8ecf0'], [1, '#6a7078']]); ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(0, 90); ctx.lineTo(6, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#3a2414'; ctx.fillRect(-9, -80, 18, 80); ctx.restore();
        armHand(ctx, kx + 10, ky - 70, 0.9, -0.5, 1, TT_SKIN.smith || BD_SKIN.piero, BD2_LT.dawn, { curl: 0.85, spread: 0, armLen: 700 }, '#5a4a3a', '#4a3a2c');
    });
    bd2Light(ctx, '#6a5060', [{ x: 700, y: 700, r: 1500, c: '#ffc890', k: 0.95, bloom: 130 }]);
    if (strike) b3Text(ctx, '30 DAYS', 330, 130, '#f2c063', easeOut(clamp((t - strikeT) / 0.25), 2), lerp(1.15, 1, easeOut(clamp((t - strikeT) / 0.25), 2)));
}, { post: { grade: 'rgba(140,80,50,0.12)', vig: 1.05 }, name: 'R3 thirty days on the rail' });

// ---------------------------------------------------------------- R4 · THE GATE OPENS (80.597 - 82.388)
// Inside the city, the sea gate: the doors swing open on beat 1, gold light floods the stones; a sailor stands in the
// opening; his wife and daughter run to him and they hold each other (beat 3).
shot(BAR_T(45), BAR_T(46), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(45), b = BM.beat;
    const cam = { x: 0, y: 0, z: 1.02 + 0.06 * u, r: 0 };
    const open = easeInOut(clamp((t - t0) / (1.1 * b)), 2), run = easeInOut(clamp((t - t0 - 0.9 * b) / (1.6 * b)), 1.6), hug = smooth(span(t, t0 + 2.3 * b, t0 + 2.8 * b));
    // outside: the bright harbour through the arch
    soft(ctx, 'b4r4out', 3, c => { c.fillStyle = lg(c, 0, 300, 0, 1340, [[0, '#ffe0b0'], [0.6, '#f8c890'], [1, '#c89060']]); c.fillRect(0, 0, W, H); glow(c, 540, 900, 500, '#fff4d8', 0.8); c.fillStyle = 'rgba(120,130,160,0.5)'; c.fillRect(0, 1000, W, 340); bdCog(c, 700, 1060, 0.4, t, { sail: 0, dir: -1 }); });
    layer(ctx, cam, 1, () => {
        // the paving inside, catching the light
        ctx.fillStyle = lg(ctx, 0, 1340, 0, 1920, [[0, '#8a7458'], [1, '#2a2018']]); ctx.fillRect(-300, 1340, W + 600, 700); ttFillTile(ctx, ttStoneTile('#7a6650'), -300, 1340, W + 600, 700, 0.6);
        ctx.fillStyle = `rgba(255,214,150,${0.45 * open})`; ctx.beginPath(); ctx.moveTo(280, 1340); ctx.lineTo(800, 1340); ctx.lineTo(1100, 1920); ctx.lineTo(-20, 1920); ctx.closePath(); ctx.fill();
        // the sailor in the gate (rim lit), stepping in
        const sP = Object.assign({}, bdTownsperson(1621, { sex: 'm', adult: true }), { stubble: 0.7 });
        const es = ttMix(TT_EX.hope, TT_EX.laugh, 0.5 * hug); es.lookX = -0.6; es.yaw = -0.3; es.tear = 0.3 * hug;
        b4Gate(ctx, open, t);
        const sx = lerp(600, 580, hug);
        if (open > 0.3) ttFigure(ctx, sx, 1420, 0.74, sP, ttIdlePose(t, { dir: -1, turn: 0.35, seed: 3, ex: es, handN: [lerp(80, 170, hug), lerp(280, 60, hug)], handF: [lerp(60, 160, hug), lerp(290, 80, hug)] }), Object.assign({}, BD2_LT.dawn, { x: 0.3, rimK: 1.1 }), t);
        // wife and daughter running in from the left
        const wP = bdTownsperson(1626, { sex: 'f', adult: true }), cP = Object.assign({}, bdTownsperson(1629, { sex: 'f' }), { child: true, hair: 'braids', outfit: 'child', colors: { dress: '#6a3a5a', apron: '#e0d6c2', stockings: '#5a4a44', boots: '#22160e' } });
        const wx = lerp(-120, 440, run), cx = lerp(-260, 500, run);
        const ew = ttMix(TT_EX.hope, TT_EX.laugh, 0.6); ew.lookX = 0.6; ew.tear = 0.5;
        ttFigure(ctx, wx, 1460, 0.76, wP, run < 1 && hug < 0.5 ? ttWalkPose(t, { dir: 1, cad: 1.6, step: 260, seed: 4, ex: ew }) : ttIdlePose(t, { dir: 1, turn: 0.35, seed: 4, ex: ew, handN: [180, 60], handF: [160, 80], over: { lean: 0.1 } }), BD2_LT.dawn, t);
        ttFigure(ctx, cx, 1500, 0.76, cP, run < 1 && hug < 0.5 ? ttWalkPose(t + 0.2, { dir: 1, cad: 1.9, step: 230, seed: 5, ex: ew }) : ttIdlePose(t, { dir: 1, turn: 0.3, seed: 5, ex: ew, handN: [140, 160], handF: [120, 200], over: { lean: 0.12 } }), BD2_LT.dawn, t);
    });
    bd2Light(ctx, '#5a4a48', [{ x: 540, y: 900, r: 1300, c: '#ffe0b0', k: 0.6 + 0.6 * open, bloom: 160 }]);
    b1Shaft(ctx, t, 540, 600, 540, 1900, 420, 900, '#ffe8c0', 0.12 * open, 41);
    ttMotes(ctx, t, 200, 500, 700, 1200, 40, '#fff0d0', 0.4 * open, 35);
}, { post: { grade: 'rgba(140,90,40,0.1)', vig: 1.05 }, name: 'R4 the sea gate opens, the family runs to him' });

// ---------------------------------------------------------------- L1 · THE LAB TODAY (82.388 - 84.179)  FINAL HOOK
// The first beat holds a macro of a glass slide - stained streaks like the scratches on the rail (the match cut) -
// then the camera snaps back to the bench: a scientist bent to the microscope turns the focus; the screen shows rods.
shot(BAR_T(46), BAR_T(47), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(46), b = BM.beat;
    const back = easeInOut(clamp((t - t0 - 0.8 * b) / (0.7 * b)), 3);
    const cam = { x: 40 - 60 * u, y: 0, z: lerp(3.2, 1.03, back) + 0.03 * u, r: 0 };
    soft(ctx, 'b4lab', lerp(6, 2, back), c => bdLab(c, t, { x: cam.x * 0.5, y: 0, z: 1 + (cam.z - 1) * 0.4, r: 0 }, { scope: false }));
    const Lt = Object.assign({}, BD_LT.lab, { x: 0.45 });
    layer(ctx, cam, 1, () => {
        // the monitor (right, behind): rods on the screen
        ctx.fillStyle = '#1a2028'; ctx.beginPath(); ctx.roundRect(800, 760, 300, 220, 10); ctx.fill(); ctx.fillStyle = '#0c1a24'; ctx.fillRect(816, 776, 268, 188); bdPestisField(ctx, t, 9, [], { n0: 18, seed: 3, cx: 950, cy: 870, rad: 110, s: 0.3 });
        ctx.fillStyle = '#2a3038'; ctx.fillRect(940, 980, 20, 60); ctx.fillRect(900, 1040, 100, 14);
        // the bench top
        ctx.fillStyle = lg(ctx, 0, 1240, 0, 1290, [[0, '#ffffff'], [1, '#c8d0d6']]); ctx.fillRect(-300, 1240, W + 600, 60); ctx.fillStyle = '#7a8690'; ctx.fillRect(-300, 1300, W + 600, 700);
        bdMicroscope(ctx, 640, 1245, 1.25, t);
        // the slide on the stage, the match-cut streaks
        ctx.fillStyle = 'rgba(210,235,250,0.85)'; ctx.fillRect(500, 1022, 130, 16); ctx.strokeStyle = 'rgba(160,40,90,0.8)'; ctx.lineWidth = 2; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(530 + k * 14, 1024); ctx.lineTo(534 + k * 14, 1036); ctx.stroke(); }
        const ex = ttMix(TT_EX.content, TT_EX.work, 0.6); ex.yaw = 0.35; ex.lookX = 0.5; ex.lookY = 0.55; ex.pitch = 0.18; ex.blink = blinkAt(t, 13);
        bdModernBust(ctx, 300, 900, 0.95, BD_PERS.scientist, ex, Lt, t, 'coat');
        const turn = Math.sin((t - t0) * 4) * 0.15;
        armHand(ctx, 690, 1150 + 6 * turn, 0.66, -1.3 + turn, -1, BD_PERS.scientist.skin, Lt, { curl: 0.55, spread: 0, armLen: 520 }, '#f2f4f6', '#dde2e6');
    });
    if (back < 1) { ctx.save(); ctx.globalAlpha = 1 - back; ctx.fillStyle = '#e8f0f6'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(200,225,245,0.9)'; ctx.fillRect(0, 700, W, 520); ctx.strokeStyle = 'rgba(150,40,90,0.75)'; ctx.lineWidth = 14; ctx.lineCap = 'round';
        for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(240 + k * 140, 760); ctx.lineTo(262 + k * 140, 1160); ctx.stroke(); } bdPestisField(ctx, t, 9, [], { n0: 22, seed: 5, cx: 540, cy: 960, rad: 360, s: 0.9 }); ctx.restore(); }
    bd2Light(ctx, '#9aa4b0', [{ x: 880, y: 500, r: 1500, c: '#ffffff', k: 0.7, bloom: 110 }], { bloom: true });
}, { post: { grade: 'rgba(200,220,240,0.06)', vig: 0.7 }, name: 'L1 the lab today: slide match cut, microscope' });

// ---------------------------------------------------------------- L2 · ANTIBIOTICS (84.179 - 85.970)
// Macro over the petri dish: a pipette drops on the first beat; then the rods break apart beat by beat around the disc.
shot(BAR_T(47), BAR_T(48), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(47), b = BM.beat;
    const nb = Math.min(4, Math.floor((t - t0) / b)), kill = clamp((nb + easeOut(clamp(((t - t0) % b) / 0.25), 2)) / 4.2) * smooth(span(t, t0 + 0.4 * b, t0 + 0.6 * b) + 0.0001);
    const cam = { x: 0, y: 0, z: 1.02 + 0.08 * u, r: 0.04 * u };
    soft(ctx, 'b4petbg', 6, c => { c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#e8eef2'], [1, '#b8c4cc']]); c.fillRect(0, 0, W, H); c.fillStyle = '#8a96a0'; c.fillRect(0, 1500, W, 420); glow(c, 900, 300, 600, '#ffffff', 0.6); });
    layer(ctx, cam, 1, () => {
        bdPetri(ctx, t, 540, 840, 440, { kill });
        const dq = clamp((t - t0) / (0.5 * b)); if (dq < 1) { const py = lerp(-200, 420, easeOut(dq, 2)); ctx.fillStyle = 'rgba(220,230,240,0.9)'; ctx.fillRect(520, py - 600, 40, 600); ctx.fillStyle = '#e8ecf0'; ctx.beginPath(); ctx.moveTo(520, py); ctx.lineTo(560, py); ctx.lineTo(544, py + 60); ctx.lineTo(536, py + 60); ctx.closePath(); ctx.fill(); }
        const dr = clamp((t - t0 - 0.5 * b) / (0.35 * b)); if (dr > 0 && dr < 1) { ctx.fillStyle = 'rgba(190,220,250,0.7)'; ellipse(ctx, 540, lerp(500, 820, easeIn(dr, 2)), 16, 20); ctx.fill(); }
        for (let k = 0; k < 3; k++) { const rq = clamp((t - t0 - 0.85 * b - k * 0.12) / 0.8); if (rq > 0 && rq < 1) { ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - rq)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(540, 840, 40 + rq * 380, 0, TAU); ctx.stroke(); } }
    });
    bd2Light(ctx, '#a0aab4', [{ x: 760, y: 400, r: 1500, c: '#ffffff', k: 0.6, bloom: 90 }]);
}, { post: { grade: 'rgba(200,220,240,0.05)', vig: 0.7 }, name: 'L2 petri: the rods break apart on the beats' });

// ---------------------------------------------------------------- L3 · RECOVERY (85.970 - 87.160)
// A bright clinic room. A nurse hands a box of medicine across (beat 2) to a recovered father in a gown; his little
// daughter peeks over his shoulder and grins - an echo of Piero and Bianca, with a different ending.
shot(BAR_T(48), BAR_T(49) - 0.6, (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(48), b = BM.beat;
    const cam = { x: 0, y: 0, z: 1.02 + 0.05 * u, r: 0 };
    soft(ctx, 'b4clin', 4, c => bdLab(c, t, { x: -200, y: -150, z: 1.2, r: 0 }, { scope: false }));
    const give = easeInOut(clamp((t - t0 - 0.6 * b) / (1.0 * b)), 2);
    const Lt = Object.assign({}, BD_LT.lab, { x: -0.3 });
    layer(ctx, cam, 1, () => {
        const Pd = Object.assign({}, bdTownsperson(1641, { sex: 'f' }), { child: true, hair: 'braids', outfit: 'child', medieval: false, head: 'none', age: 0, hairCol: '#6a3a1e', skin: BD_SKIN.agnese, jawW: 0.82, chin: 0.84, eyeS: 1.16 });
        const ed = ttMix(TT_EX.giggle || TT_EX.laugh, TT_EX.sweet || TT_EX.hope, 0.4); ed.yaw = -0.3; ed.lookX = -0.5; ed.roll = 0.12; ed.blink = blinkAt(t, 71);
        ttFace(ctx, 975, 720, 0.46, Object.assign(Pd, { colors: { dress: '#d86a7a', apron: '#d86a7a', stockings: '#5a4a44', boots: '#22160e' } }), ed, Lt, t);
        const Pf = Object.assign({}, bdTownsperson(1643, { sex: 'm', adult: true }), { medieval: false, head: 'none', stubble: 0.5 });
        const ef = ttMix(TT_EX.hope, TT_EX.content, 0.6); ef.yaw = -0.3; ef.lookX = -0.5; ef.smile = 0.6 + 0.2 * give; ef.blink = blinkAt(t, 72);
        bdModernBust(ctx, 730, 910, 0.9, Pf, ef, Lt, t, 'gown');
        const en = ttMix(TT_EX.content, TT_EX.sweet || TT_EX.hope, 0.5); en.yaw = 0.3; en.lookX = 0.5; en.blink = blinkAt(t, 73);
        bdModernBust(ctx, 270, 960, 0.95, BD_PERS.clinician, en, Lt, t, 'scrubs');
        // the box passing from her hand to his
        const bx = lerp(470, 600, give), by = lerp(1190, 1150, give);
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(bx - 60, by - 50, 120, 90, 10); ctx.fill(); ctx.fillStyle = '#3a8ac8'; ctx.fillRect(bx - 60, by - 50, 120, 24); ctx.strokeStyle = '#9aa4ae'; ctx.lineWidth = 3; ctx.stroke();
        ttHand(ctx, bx - 50, by + 50, 0.6, -1.25, 1, BD_PERS.clinician.skin, Lt, { arm: false, curl: 0.6 });
        if (give > 0.5) ttHand(ctx, bx + 60, by + 46, 0.62, 1.2, -1, Pf.skin, Lt, { arm: false, curl: 0.6 });
    });
    bd2Light(ctx, '#a8a8b0', [{ x: 760, y: 400, r: 1500, c: '#fff4e0', k: 0.6, bloom: 100 }]);
}, { post: { grade: 'rgba(220,200,170,0.06)', vig: 0.75 }, name: 'L3 recovery: the medicine, father and daughter' });

// ---------------------------------------------------------------- E1 · THE LANTERN (87.160 - 90.000)  FINAL HIT 87.761
// Back where it began: Messina harbour at night, the cog moored and still, its lantern swinging from the yard in the
// foreground. On the final hit it snuffs out - a thread of smoke - and the light falls away to darkness, until frame 0
// lights the sailor's face again: the loop.
shot(BAR_T(49) - 0.6, BM.duration + 0.1, (ctx, lt, t, dur) => {
    const hit = BAR_T(49), out = t >= hit, after = Math.max(0, t - hit);
    const cam = { x: 30 * clamp(lt / 0.6), y: 0, z: 1.08 + 0.06 * clamp(lt / 0.6) - 0.08 * easeInOut(clamp(after / 2.2), 2), r: 0.01 * Math.sin(t * 0.9) };
    soft(ctx, 'b4e1far', 2.2, c => layer(c, cam, 0.35, () => { bd2NightSea(c, t, 980, 2600, { moonX: 820 }); bd2NightTown(c, t, 990, { moonX: 820, moonY: 320 }); }));
    layer(ctx, cam, 0.7, () => bdCog(ctx, 520, 1240, 1.0, t, { sail: 0, dir: -1, roll: 0.4, cross: false }));
    bd2Fog(ctx, t, 1150, 420, 'rgb(110,120,160)', 0.18, 12, 4, 1.4);
    const sw = bd2Swing(t, 0.22 * Math.exp(-after * 0.6), BAR_T(1), 0.4);
    let lan = [0, 0];
    layer(ctx, cam, 1, () => { ctx.strokeStyle = '#120a06'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(1200, 260); ctx.lineTo(380, 330); ctx.stroke(); ctx.strokeStyle = 'rgba(255,190,120,0.25)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(1200, 248); ctx.lineTo(380, 318); ctx.stroke();
        lan = bd2HangLantern(ctx, 700, 300, 340, sw, 1.5, t, out ? 0 : 1);
        if (out) ttSmoke(ctx, after, lan[0], lan[1] - 40, '#b8b4c0', 0.4 * Math.exp(-after / 1.6), 5, 7, 340, 0.35); });
    const ls = bd2Scr(cam, 1, lan[0], lan[1]), lk = out ? 1.3 * Math.exp(-after / 0.12) : 1.3 * bd2Flick(t, 5, 0.8);
    bd2Light(ctx, '#283148', [{ x: ls[0], y: ls[1], r: 1100, c: '#ffbe78', k: lk, bloom: 140 }, { x: 820, y: 320, r: 1000, c: '#7a8ad8', k: 0.5 }]);
    if (out && after < 0.12) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; glow(ctx, ls[0], ls[1], 300, '#ffd8a0', 0.6 * (1 - after / 0.12)); ctx.restore(); }
    const fall = clamp((t - 88.6) / 1.35); if (fall > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(4,6,12,${0.88 * easeIn(fall, 1.6)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { grade: 'rgba(20,40,80,0.28)', vig: 1.1 }, name: 'E1 the lantern goes out on the final hit -> loop' });
BD2_COVER = Math.max(BD2_COVER, BM.duration + 1);
