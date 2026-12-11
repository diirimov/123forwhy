// ============================================================================
// THE BOY WHO CHANGED MEDICINE — 1922 · shots 14–24: inside the body (what diabetes does), then the starvation
// ward at Toronto General Hospital (the decline). Helpers from lt_shots_a.js.
// ============================================================================
'use strict';
// ============================================================================ INSIDE THE BODY: THE DISEASE (21.493 – 30.448)
// 14 · the glowing body: he eats; food becomes sugar in the blood; the pancreas makes no insulin (21.493 – 23.284)
shot(21.4925, 23.2836, (ctx, lt, t) => {
    const u = lt / 1.791, z = lerp(1.0, 1.75, easeInOut(span(u, 0.45, 1), 2));
    const cam = { x: lerp(0, 60, smooth(span(u, 0.45, 1))), y: lerp(40, 80, smooth(span(u, 0.45, 1))), z, r: 0 };
    const lab = smooth(span(t, 22.25, 22.55)), lab2 = smooth(span(t, 22.75, 23.0));
    ltBodyM(ctx, t, cam, { u, food: smooth(span(u, 0, 0.35)), sugar: lerp(0.15, 0.7, smooth(span(u, 0.2, 0.9))), pile: 0.1 * u, energy: 0.35, thin: 0.25, islets: 0, cool: 0.55, heart: heartP(t) });
    // callouts in screen space (the camera zooms toward the pancreas)
    const S_ = (bx, by) => scr(cam, 540 + bx, by);
    const [sx, sy] = S_(70, 860); ltLabel(ctx, sx, sy, 760, sy - 160, 'SUGAR', lab, '#ffd27a', 52);
    const [px, py] = S_(20, 950); ltLabel(ctx, px, py, 700, py + 190, 'PANCREAS', lab2, '#ffffff', 52);
    if (lab2 > 0) { ctx.save(); ctx.globalAlpha = lab2; ctx.font = '800 42px Inter'; ctx.textAlign = 'left'; ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(8,10,20,0.85)'; ctx.strokeText('makes no insulin', 714, py + 250); ctx.fillStyle = '#9fe8ff'; ctx.fillText('makes no insulin', 714, py + 250); ctx.restore(); }
}, { post: { grade: 'rgba(40,50,110,0.2)', vig: 0.9 }, name: 'body: food to sugar' });
// 15 · the bloodstream: sugar floods in and has nowhere to go (23.284 – 25.075)
shot(23.2836, 25.0746, (ctx, lt, t) => {
    const u = lt / 1.791, cam = { x: Math.sin(t * 0.8) * 20, y: 0, z: 1 + 0.06 * u, r: 0.03 * Math.sin(t * 0.6) };
    ltBloodM(ctx, t, cam, { sugar: lerp(0.35, 1.0, smooth(u)), ins: 0, cool: 0.3 + 0.3 * u, flow: lerp(1, 0.55, u), heart: heartP(t) });
    // the pressure of it: a pulse on every heartbeat
    vignette(ctx, 0.25 * heartP(t), '120,60,0');
}, { post: { grade: 'rgba(90,50,40,0.18)' }, name: 'blood: sugar flood' });
// 16 · THE CELL, LOCKED: sugar beats against closed doors; inside, the mitochondria starve (25.075 – 26.866)
shot(25.0746, 26.8657, (ctx, lt, t) => {
    const u = lt / 1.791, cam = { x: 0, y: lerp(-60, 20, u), z: lerp(1.08, 1.18, u), r: 0 };
    ltCellM(ctx, t, cam, { cool: 0.65, energy: lerp(0.25, 0.04, smooth(u)), sugarOut: 1.0, bounce: 1, dim: 0.2 * u });
    // the locks: a small padlock flash on each door on the claps (the cells cannot open)
    const lk = pls(K_CLAP, t, 0.16);
    layer(ctx, cam, 1, () => { for (const dx of LT_DOORS) { const y = ltMembraneY(dx) + 4; ctx.save(); ctx.translate(dx, y); ctx.globalAlpha = 0.45 + 0.55 * lk; ctx.strokeStyle = '#ffd0d0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -8, 16, Math.PI, 0); ctx.stroke(); ctx.fillStyle = '#c8283a'; ctx.beginPath(); ctx.roundRect(-22, -8, 44, 34, 6); ctx.fill(); ctx.fillStyle = '#ffe0e0'; ellipse(ctx, 0, 6, 5, 5); ctx.fill(); ctx.restore(); } });
    const a = smooth(span(t, 25.35, 25.6));
    ltLabel(ctx, 540, 470, 540, 300, 'SUGAR CAN’T GET IN', a, '#ffd27a', 56);
}, { post: { grade: 'rgba(50,50,110,0.2)' }, name: 'cell: locked' });
// 17 · the tissue goes dark, cell by cell, as the heart races (26.866 – 28.657)
shot(26.8657, 28.6567, (ctx, lt, t) => {
    const u = lt / 1.791, cam = { x: 0, y: -lt * 40, z: lerp(1.25, 1.0, easeOut(u, 2)), r: 0.02 * lt };
    ltTissueM(ctx, t, cam, { dark: lerp(0.15, 1, smooth(u)), cool: 0.75, heart: heartP(t) });
    vignette(ctx, 0.2 + 0.35 * heartP(t), '30,0,20');
    ltLabel(ctx, 540, 560, 540, 380, 'CELLS STARVE', smooth(span(t, 27.2, 27.45)), '#ff8a7a', 60);
}, { post: { grade: 'rgba(30,40,110,0.28)' }, name: 'tissue: darkness' });
// 18 · the body burns its own fat and muscle (28.657 – 30.448); the timpani hit starts it
shot(28.6567, 30.4478, (ctx, lt, t) => {
    const u = lt / 1.791, split = smooth(span(t, 29.55, 29.85));
    const cam = { x: 0, y: 0, z: 1 + 0.05 * u, r: 0 };
    ltWasteM(ctx, t, cam, { u: lerp(0.15, 1, u), cool: 0.55 });
    ltLabel(ctx, 560, 560, 800, 480, 'FAT', smooth(span(t, 28.85, 29.05)) * (1 - split), '#ffd27a', 58);
    ltLabel(ctx, 600, 1110, 300, 990, 'MUSCLE', smooth(span(t, 29.1, 29.3)) * (1 - split), '#ff9aa0', 58);
    // on the fill: the body silhouette, thinning, fades up over it (the result we see on him)
    if (split > 0) { ctx.save(); ctx.globalAlpha = 0.85 * split; ltBodyM(ctx, t, { x: -160, y: 80, z: 0.62, r: 0 }, { sugar: 0.8, pile: 0.8, energy: 0.05, thin: lerp(0.5, 1, u), islets: 0, cool: 0.8, heart: heartP(t) }); ctx.restore(); }
}, { post: { grade: 'rgba(50,40,90,0.22)' }, name: 'wasting' });

// ============================================================================ THE STARVATION WARD (30.448 – 41.194)
// 19 · the ward (the drop): the nurse at his bedside takes his pulse. She holds his thin wrist with two fingers and
//      reads her fob watch; the second hand ticks on every kick. He watches her face for good news; she does not
//      smile, and on the last kick she glances at him and writes nothing (30.448 – 32.239)
shot(30.4478, 32.2388, (ctx, lt, t) => {
    const cam = { x: 60 - 40 * lt, y: -120, z: 1.18 + 0.04 * lt, r: 0 }, m = LT_MOOD.winter, glance = smooth(span(t, 31.75, 32.0));
    bgSoft(ctx, 'wardP', 4, c => ltWard(c, t, cam, { mood: 'winter', otherBeds: true, hh: 3, mm: 40 }));
    ctx.save(); push(ctx, 1 + 0.03 * lt, 540, 900);
    // the nurse stands on the far side of his bed, leaning over it; the blanket hides her below the waist
    const nX = 280, nY = 600, nS = 0.8;
    ttFace(ctx, nX, nY, nS, NURSE, X_(LT_EX.calm, { yaw: 0.36, lookX: lerp(0.2, 0.6, glance), lookY: lerp(0.8, 0.15, glance), browIn: 0.35, press: 0.35, blink: blinkK(t, 6), life: 0.5 }), LT_WINTER, t, {});
    // him, propped on the pillows on the right, turned toward her
    ltPillows(ctx, 780, 880, 1.0, m);
    ttFace(ctx, 780, 790, 0.88, LEO, leoEx(LT_EX.weary, t, { over: { roll: 0.05, yaw: -0.32, lookX: -0.55, lookY: 0.1, open: 0.62, browUp: 0.45, browIn: 0.45, blink: blinkK(t, 11, 2.4) } }), LT_WINTER, t, { wear: 'pj' });
    ltBedFront(ctx, t, 560, 1190, 1.0, m, { footRail: false, w: 1300 });
    // his thin arm on top of the blanket toward her, palm up
    ltArmHand(ctx, 600, 1150, 0.7, -Math.PI / 2 + 0.1, -1, leoSkin(t), LT_WINTER, { curl: 0.35, spread: 0.04, armLen: 480, thin: 0.9, back: false }, '#c8ccd6', '#eef0f4');
    // her right hand: two fingers on his wrist
    ltArm(ctx, ltShoulder(nX, nY, nS, NURSE, 1), 640, 1120, 0.64, 1, NURSE.skin, LT_WINTER, { curl: 0.4, spread: 0, back: true, thin: 0.8 }, SL_NURSE, '#f6f6f2', 1);
    // her left hand holds the open fob watch low over the blanket, where she can read it
    const wx = 330, wy = 1080;
    ltArm(ctx, ltShoulder(nX, nY, nS, NURSE, -1), wx - 30, wy + 60, 0.64, -1, NURSE.skin, LT_WINTER, { curl: 0.6, spread: 0, back: false, thin: 0.8 }, SL_NURSE, '#f6f6f2', 1);
    const ticks = K_KICK.filter(k => k >= 30.44 && k <= t + 1e-6).length, wa = (ticks * 6 + 14) / 60 * TAU;
    ctx.save(); ctx.translate(wx, wy); ctx.rotate(0.15); ctx.fillStyle = rg(ctx, -10, -10, 4, 70, [[0, '#fff6d8'], [0.6, '#c8a050'], [1, '#6a4a1a']]); ellipse(ctx, 0, 0, 62, 62); ctx.fill(); ctx.fillStyle = '#f6f2e8'; ellipse(ctx, 0, 0, 52, 52); ctx.fill();
    ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 2.5; for (let k = 0; k < 12; k++) { const a0 = k / 12 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a0) * 43, Math.sin(a0) * 43); ctx.lineTo(Math.cos(a0) * 50, Math.sin(a0) * 50); ctx.stroke(); }
    ctx.strokeStyle = '#a02a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(wa) * 44, -Math.cos(wa) * 44); ctx.stroke(); ctx.fillStyle = '#2a2420'; ellipse(ctx, 0, 0, 5, 5); ctx.fill();
    ctx.fillStyle = '#c8a050'; ellipse(ctx, 0, -70, 11, 11); ctx.fill(); ctx.restore();
    glow(ctx, wx, wy, 120, '#fff0c8', 0.12 * pls(K_KICK, t, 0.1));
    ctx.restore();
}, { post: { grade: 'rgba(60,80,140,0.26)' }, name: 'the ward: the pulse' });
// 20 · the starvation diet: the tray arrives; three mouthfuls on a big plate (32.239 – 34.030); items appear on the accents
shot(32.2388, 34.0299, (ctx, lt, t) => {
    const m = LT_MOOD.winter, n = K_ACC.filter(a => a >= 32.2 && a <= t + 1e-6).length, show = clamp(n / 5), land = easeOut(span(t, 32.24, 32.6), 3);
    ctx.save(); push(ctx, 1.3 - 0.05 * lt, 540, 760);
    // the bed table from above: white enamel, the blanket edge
    ctx.fillStyle = '#e4e2dc'; ctx.fillRect(-100, -100, W + 200, H + 200); ttGrime(ctx, -100, -100, W + 200, H + 200, 0.35, 91, 1.2);
    ctx.fillStyle = '#6e7280'; ctx.fillRect(-100, 1480, W + 200, 600); ctx.fillStyle = '#a03030'; ctx.fillRect(-100, 1560, W + 200, 30);
    // the rest of the bed table: a glass of water, a medicine bottle, the diet chart
    ltGlass(ctx, 260, 420, 1.6, 0.35, m, t); ltBeaker(ctx, 830, 430, 1.0, '#c8d8e0', 0.5, t);
    ctx.save(); ctx.translate(560, 330); ctx.rotate(0.06); ctx.fillStyle = '#f4efe2'; ctx.fillRect(-120, -110, 240, 200); ctx.fillStyle = '#3a2a22'; ctx.font = '800 26px Inter'; ctx.textAlign = 'center'; ctx.fillText('ALLEN DIET', 0, -66); ctx.fillStyle = 'rgba(40,30,30,0.5)'; for (let k = 0; k < 5; k++) ctx.fillRect(-90, -40 + k * 24, 180 - k * 20, 6); ctx.restore();
    ltTray(ctx, t, 540, lerp(500, 820, land), 1.15, m, { show });
    // the nurse's hands set it down
    if (lt < 0.9) { const k = 1 - smooth(span(t, 32.7, 33.1)); for (const sd of [-1, 1]) ttHand(ctx, 540 + sd * 470, lerp(500, 820, land) - 60 - 300 * (1 - k), 0.9, sd * 1.4, sd, NURSE.skin, LT_WINTER, { arm: false, curl: 0.55, spread: 0, back: true }); }
    ctx.restore();
    darken(ctx, 0.08, '#0a1022');
}, { post: { grade: 'rgba(60,80,140,0.2)' }, name: 'the tiny tray' });
// 21 · a spoonful: he is too weak to hold it; his mother feeds him. A tight 3/4 close-up from her side; the spoon
//      arrives on the kick (34.48); he swallows; she watches him with her lips pressed (34.030 – 35.821)
shot(34.0299, 35.8209, (ctx, lt, t) => {
    const cam = { x: -60, y: -60, z: 1.4, r: 0 }, sp = easeOut(span(t, 34.1, 34.48), 2.5) * (1 - smooth(span(t, 35.1, 35.5))), take = hit([34.48], t, 0.05, 0.6);
    bgSoft(ctx, 'ward2', 6, c => ltWard(c, t, cam, { mood: 'winter', otherBeds: true }));
    soft(ctx, 'momspoon', 3, c => ttFace(c, 140, 640, 0.9, MOM, X_(LT_EX.worry, { yaw: 0.42, lookX: 0.55, lookY: 0.25, press: 0.6, tear: 0.45, blink: blinkK(t, 9) }), LT_WINTER, t, {}));
    ctx.save(); push(ctx, 1 + 0.04 * lt, 620, 800);
    ltPillows(ctx, 700, 940, 1.35, LT_MOOD.winter);
    const ex = leoEx(LT_EX.weary, t, { over: { yaw: -0.36, lookX: -0.35, lookY: 0.35 - 0.25 * sp, jaw: 0.1 * sp * (1 - take) + 0.02, press: 0.25 * take, open: 0.62 - 0.2 * take, blink: blinkK(t, 13, 2.2), roll: 0.04 } });
    ttFace(ctx, 690, 820, 1.32, LEO, ex, LT_WINTER, t, { wear: 'pj' });
    ctx.restore();
    // her hand brings the spoon (from the left, low); the tiny portion on it
    const hx = lerp(80, 470, sp), hy = lerp(1300, 1060, sp);
    ctx.strokeStyle = lg(ctx, hx, hy, hx + 180, hy - 60, [[0, '#8a8e96'], [1, '#e8ecf2']]); ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx + 20, hy - 10); ctx.lineTo(hx + 190, hy - 70); ctx.stroke();
    ctx.fillStyle = '#d8dce2'; ellipse(ctx, hx + 214, hy - 78, 34, 20, -0.35); ctx.fill(); ctx.fillStyle = '#6a8a3a'; ellipse(ctx, hx + 214, hy - 84, 12, 6, -0.35); ctx.fill();
    ltArmHand(ctx, hx, hy, 0.86, Math.PI / 2 - 0.3, 1, MOM.skin, LT_WINTER, { curl: 0.55, spread: 0, armLen: 520, back: true }, SL_MOM, '#ebe2d2');
}, { post: { grade: 'rgba(60,80,140,0.24)' }, name: 'the spoonful' });
// 22 · the scale: the weight slides down to 65 lb (35.821 – 37.612); the doctor reads it
shot(35.8209, 37.6119, (ctx, lt, t) => {
    const m = LT_MOOD.winter, w = lerp(0.62, 0.28, easeInOut(span(t, 35.95, 36.75), 2)), settle = Math.sin(t * 9) * 0.06 * Math.exp(-(t - 36.75) * 3) * (t > 36.75 ? 1 : 0);
    bgSoft(ctx, 'corr1', 6, c => ltCorridor(c, t, { x: 0, y: -100, z: 1.2, r: 0 }, { mood: 'winter' }));
    darken(ctx, 0.15, '#0a1022');
    soft(ctx, 'docscale', 3, c => ttFace(c, 300, 560, 0.75, DOCW, X_(LT_EX.grave, { yaw: 0.3, lookX: 0.45, lookY: 0.35, blink: blinkK(t, 6) }), LT_CLIN, t, {}));
    // the beam, close: the poise slides, the pointer settles
    ctx.save(); ctx.translate(540, 980);
    ctx.fillStyle = lg(ctx, 0, -40, 0, 40, [[0, '#e0b860'], [0.5, '#c8a050'], [1, '#8a6a2a']]); ctx.fillRect(-470, -36, 940, 72);
    ctx.fillStyle = '#2a2a2e'; ctx.font = '700 30px Inter'; ctx.textAlign = 'center';
    for (let k = 0; k <= 20; k++) { const x = -440 + k * 44; ctx.fillRect(x - 1.5, -36, 3, k % 2 ? 18 : 30); if (k % 2 === 0) ctx.fillText(String(k * 10), x, 74); }
    const px = -440 + w * 880 * 1.0, wob = Math.sin(t * 7) * 4 * (1 - span(t, 35.95, 36.75));
    ctx.fillStyle = lg(ctx, px - 50, 0, px + 50, 0, [[0, '#3a3a40'], [0.5, '#7a7a84'], [1, '#2a2a30']]); ctx.beginPath(); ctx.roundRect(px - 46 + wob, -70, 92, 140, 12); ctx.fill(); ctx.fillStyle = '#c8ccd2'; ctx.fillRect(px - 4 + wob, -70, 8, 140);
    ctx.save(); ctx.translate(500, 0); ctx.rotate(settle); ctx.fillStyle = '#c8a050'; ctx.fillRect(0, -10, 120, 20); ctx.restore();
    ctx.restore();
    // the doctor's fingers on the poise
    ttHand(ctx, 540 - 440 + w * 880 + 10, 890, 0.85, 0.2, 1, DOCW.skin, LT_CLIN, { arm: false, curl: 0.55, spread: 0, back: true });
    const big = smooth(span(t, 36.75, 37.0));
    if (big > 0) { ctx.save(); ctx.globalAlpha = big; ctx.textAlign = 'center'; ctx.font = '800 150px Inter'; ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; const sc = 1 + 0.1 * (1 - big); ctx.translate(540, 1210); ctx.scale(sc, sc); ctx.strokeText('65 lb', 0, 0); ctx.fillStyle = '#ff5a46'; ctx.fillText('65 lb', 0, 0); ctx.font = '700 40px Inter'; ctx.lineWidth = 8; ctx.strokeText('(29 kg)', 0, 70); ctx.fillStyle = '#ffe0d8'; ctx.fillText('(29 kg)', 0, 70); ctx.restore(); }
}, { post: { grade: 'rgba(60,80,140,0.22)' }, name: 'the scale' });
// 23 · night: she has fallen asleep at his bedside, her head on the blanket beside his hand, still holding it. He is
//      awake and watches her; his thumb strokes her fingers (on the heartbeats). The night lamp (37.612 – 39.403)
shot(37.6119, 39.403, (ctx, lt, t) => {
    const cam = { x: -20 + 30 * lt, y: -140, z: 1.3, r: 0 }, m = LT_MOOD.night, hb = heartP(t);
    bgSoft(ctx, 'ward3', 6, c => ltWard(c, t, cam, { mood: 'night', otherBeds: true }));
    ctx.save(); push(ctx, 1 + 0.04 * lt, 540, 900);
    // him, propped on the pillows (upper right), awake, looking down at her
    ltPillows(ctx, 760, 760, 1.0, m);
    ttFace(ctx, 760, 680, 0.86, LEO, leoEx(LT_EX.tender, t, { over: { yaw: -0.3, lookX: -0.45, lookY: 0.65, smile: 0.25, open: 0.55, roll: 0.06, blink: blinkK(t, 13, 2.6), life: 0.4 } }), LT_NIGHT, t, { wear: 'pj' });
    // the blanket across the lower frame
    ctx.fillStyle = lg(ctx, 0, 980, 0, H, [[0, '#5a5e6a'], [1, '#2a2c34']]); ctx.beginPath(); ctx.moveTo(-100, 1060); ctx.quadraticCurveTo(540, 960, 1180, 1000); ctx.lineTo(1180, H + 100); ctx.lineTo(-100, H + 100); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a2626'; ctx.beginPath(); ctx.moveTo(-100, 1260); ctx.quadraticCurveTo(540, 1180, 1180, 1220); ctx.lineTo(1180, 1270); ctx.quadraticCurveTo(540, 1230, -100, 1310); ctx.closePath(); ctx.fill();
    // she sits on a chair at his bedside and has fallen asleep forward: her arms folded on the edge of the bed, her
    // cheek on her forearm, her other hand still holding his. Chair back, her shoulders and back, the arms, then the head
    ctx.fillStyle = lg(ctx, 0, 1150, 0, 1700, [[0, '#6a4a30'], [1, '#3a2618']]); ctx.beginPath(); ctx.roundRect(-40, 1180, 70, 600, 14); ctx.fill(); ctx.beginPath(); ctx.roundRect(-60, 1170, 360, 56, 18); ctx.fill();
    const br = 1 + 0.012 * Math.sin(t * 2.2);
    ctx.save(); ctx.translate(140, 1180); ctx.scale(1, br);
    ctx.fillStyle = lg(ctx, -200, -200, 260, 200, [[0, '#3c4a58'], [0.5, '#5e6e7e'], [1, '#2c3642']]);
    ctx.beginPath(); ctx.moveTo(-260, 520); ctx.quadraticCurveTo(-250, 40, -40, -110); ctx.quadraticCurveTo(120, -190, 250, -110); ctx.quadraticCurveTo(330, -40, 300, 120); ctx.lineTo(240, 520); ctx.closePath(); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(20,24,32,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(30, -150); ctx.quadraticCurveTo(10, 150, 40, 500); ctx.stroke();
    ctx.restore();
    // the folded forearm on the blanket, under her cheek (sleeve and a cuff)
    ctx.fillStyle = lg(ctx, 0, 1040, 0, 1140, [[0, '#7a8a9a'], [0.5, '#5e6e7e'], [1, '#3a4652']]); ctx.beginPath(); ctx.moveTo(60, 1150); ctx.quadraticCurveTo(60, 1050, 160, 1048); ctx.lineTo(420, 1060); ctx.quadraticCurveTo(450, 1100, 420, 1140); ctx.lineTo(140, 1150); ctx.closePath(); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#ebe2d2'; ctx.beginPath(); ctx.roundRect(400, 1056, 30, 86, 8); ctx.fill();
    // her head resting on the forearm, turned toward him, eyes closed, a dried tear
    ttFace(ctx, 250, 960, 0.7, MOM, X_(LT_EX.calm, { roll: -0.95, yaw: 0.25, blink: 1, smile: 0.06, tear: 0.35, life: 0.2 }), LT_NIGHT, t, { bust: false });
    // his hand on the blanket; her other hand over it; his fingers move on the heartbeat
    ltArmHand(ctx, 590, 1110, 0.8, -Math.PI / 2 - 0.5, -1, leoSkin(t), LT_NIGHT, { curl: 0.3 + 0.12 * hb, spread: 0.03, armLen: 460, thin: 0.88, back: true }, '#b8bccc', '#e6e8ee');
    ttHand(ctx, 500, 1104, 0.68, 1.5, 1, MOM.skin, LT_NIGHT, { arm: false, curl: 0.4, spread: 0, back: true });
    ctx.restore();
    // the night lamp on the cabinet (left, out of frame): a warm pool on them both
    wash(ctx, 120, 760, 900, '#ffb870', 0.24);
    glow(ctx, 540, 1100, 300, '#ffd8a0', 0.04 + 0.03 * hb);
}, { post: { grade: 'rgba(40,60,130,0.3)', vig: 1 }, name: 'the vigil' });
// 24 · ECU: his eyes close; the heartbeat slows; the kick stops (40.746) and the dark closes in (39.403 – 41.194)
shot(39.403, 41.194, (ctx, lt, t) => {
    const close = smooth(span(t, 39.6, 40.7)), z = 1.0 + 0.12 * easeInOut(lt / 1.791, 2);
    bgSoft(ctx, 'hook2', 7, c => ltWard(c, t, { x: 40, y: -260, z: 1.5, r: 0 }, { mood: 'night', otherBeds: true }));
    ctx.save(); push(ctx, z, 560, 760);
    ltPillows(ctx, 600, 960, 1.9, LT_MOOD.night);
    const ex = leoEx(LT_EX.dying, t, { over: { roll: -0.16, yaw: -0.08, lookX: -0.1, lookY: 0.2, open: 0.4 * (1 - close), blink: close > 0.98 ? 1 : 0, breath: 0.2 * (1 - close) * (Math.sin(t * 2) * 0.5 + 0.5) } });
    ttFace(ctx, 570, 800, 1.85, LEO, ex, LT_NIGHT, t, { wear: 'pj' });
    ctx.restore();
    // the dark closes in from the edges; after the kick stops the light shrinks to his face
    const dk = smooth(span(t, 40.0, 41.15)); ctx.fillStyle = rg(ctx, 560, 720, lerp(700, 180, dk), lerp(1400, 560, dk), [[0, 'rgba(2,3,10,0)'], [1, 'rgba(2,3,10,0.96)']]); ctx.fillRect(0, 0, W, H);
    vignette(ctx, 0.2 + 0.25 * heartP(t), '0,0,0');
}, { post: { grade: 'rgba(30,50,130,0.32)', vig: 1 }, name: 'slipping away' });
