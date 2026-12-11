// ============================================================================
// THE BOY WHO CHANGED MEDICINE — 1922 · shots 25–38: the laboratory and the insulin, the parents' yes, the
// injection, insulin at work inside the body, Leonard's recovery, the stop-time montage and the final image.
// Helpers from lt_shots_a.js. The hope acts are golden: warm keys, warm light, warm faces.
// ============================================================================
'use strict';
const glockP = t => pls(K_GLOCK, t, 0.16);
// ============================================================================ INSULIN (41.194 – 48.358)
// 25 · the laboratory at night: Banting and Best; Best lifts the flask of extract to the lamp (41.194 – 42.985)
shot(41.194, 42.9851, (ctx, lt, t) => {
    const cam = { x: 30 - 40 * lt, y: -40, z: 1.12, r: 0 }, lift = smooth(span(t, 41.3, 41.9)), gp = glockP(t);
    bgSoft(ctx, 'lab1', 3, c => ltLab(c, t, cam, { lampFG: false, bench: true }));
    darken(ctx, 0.1, '#060818');
    // Banting (left), intent, watching the flask; Best (right) holds it up against the lamp
    ttFace(ctx, 280, 780, 0.92, BANT, X_(LT_EX.focus, { yaw: 0.32, lookX: 0.5, lookY: -0.2 * lift, blink: blinkK(t, 5), browUp: 0.25 * gp }), LT_LABL, t, {});
    ttFace(ctx, 800, 720, 0.86, BEST, X_(LT_EX.hope, { yaw: -0.25, lookX: -0.35, lookY: -0.35 * lift, blink: blinkK(t, 8) }), LT_LABL, t, {});
    const fx = 560, fy = lerp(1300, 1050, lift);
    glow(ctx, fx, fy - 80, 360, '#ffc060', 0.35 + 0.35 * gp);
    ltFlask(ctx, fx, fy, 1.6, '#f0c060', 0.55, t, {});
    for (const sd of [-1, 1]) ttHand(ctx, fx + sd * 100, fy - 30, 0.72, sd * 1.3, sd, BEST.skin, LT_LABL, { arm: false, curl: 0.55, spread: 0, back: true });
    // a sparkle in the extract on every glockenspiel note
    if (gp > 0.05) { const r = rngFrom(Math.floor(since([0], t) * 0) + K_GLOCK.findIndex(g => g > t)); for (let k = 0; k < 6; k++) glow(ctx, fx + (r() - 0.5) * 120, fy - 40 - r() * 100, 26, '#fff4c8', gp * 0.8); }
    ltDeskLamp(ctx, 120, 1500, 1.2, t, 1);
}, { post: { grade: 'rgba(60,50,40,0.18)' }, name: 'Banting and Best' });
// 26 · the extract drips through the filter: each drop on a glockenspiel note; the beaker glows brighter (42.985 – 44.776)
shot(42.9851, 44.7761, (ctx, lt, t) => {
    const z = 1.6 + 0.08 * lt, notes = K_GLOCK.filter(g => g >= 42.9 && g < 44.8), n = notes.filter(g => g <= t).length;
    ctx.fillStyle = '#120c08'; ctx.fillRect(0, 0, W, H);
    bgSoft(ctx, 'lab2', 6, c => ltLab(c, t, { x: -100, y: -300, z: 1.6, r: 0 }, { lampFG: false, bench: false }));
    ctx.save(); push(ctx, z, 540, 900);
    // the funnel and filter paper (large), the beaker below
    ctx.fillStyle = 'rgba(220,230,240,0.3)'; ctx.beginPath(); ctx.moveTo(360, 380); ctx.lineTo(720, 380); ctx.lineTo(568, 640); ctx.lineTo(568, 760); ctx.lineTo(512, 760); ctx.lineTo(512, 640); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(240,250,255,0.85)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#f2ecdc'; ctx.beginPath(); ctx.moveTo(380, 390); ctx.lineTo(700, 390); ctx.lineTo(540, 600); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(240,190,90,0.55)'; ctx.beginPath(); ctx.moveTo(450, 480); ctx.lineTo(630, 480); ctx.lineTo(540, 600); ctx.closePath(); ctx.fill();
    // the drops: each forms at the stem and falls to land exactly on its note
    for (const g of notes) { const d0 = g - 0.22, u = span(t, d0, g); if (t < d0 - 0.15 || t > g + 0.3) continue;
        const y = t < d0 ? 770 + 8 * span(t, d0 - 0.15, d0) : lerp(770, 1180, easeIn(u, 2)); if (t <= g) { glow(ctx, 540, y, 50, '#ffc860', 0.7); ctx.fillStyle = '#ffe2a0'; ellipse(ctx, 540, y, 9, 12); ctx.fill(); }
        else { const k = span(t, g, g + 0.3); ctx.strokeStyle = col('#fff0c0', 0.8 * (1 - k)); ctx.lineWidth = 4; ellipse(ctx, 540, 1190, 20 + 120 * k, 8 + 30 * k); ctx.stroke(); } }
    const lvl = 0.22 + 0.04 * n;
    ctx.fillStyle = col('#f0c060', 0.75); ctx.fillRect(400, 1400 - 260 * lvl * 2.2, 280, 260 * lvl * 2.2); glow(ctx, 540, 1300, 300, '#ffc860', 0.3 + 0.06 * n + 0.3 * glockP(t));
    ctx.strokeStyle = 'rgba(240,250,255,0.85)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(390, 1060); ctx.lineTo(400, 1400); ctx.lineTo(680, 1400); ctx.lineTo(690, 1060); ctx.stroke();
    ctx.restore();
    ttMedSpecks(ctx, t, 40, '#ffe0a0', 0.3, 7, 3, 10);
}, { post: { grade: 'rgba(90,60,30,0.16)' }, name: 'the extract' });
// 27 · the corridor at dawn: the doctor asks; the parents say yes; on the A-major turn the light rises (44.776 – 46.567)
shot(44.7761, 46.5672, (ctx, lt, t) => {
    const yes = smooth(span(t, 45.45, 45.75)), rise = smooth(span(t, 45.67, 46.4));
    bgSoft(ctx, 'corr2', 4, c => ltCorridor(c, t, { x: 0, y: -80, z: 1.2, r: 0 }, { mood: rise > 0.5 ? 'dawn' : 'winter' }));
    wash(ctx, 540, 640, 900, '#ffe0a0', 0.15 + 0.35 * rise);
    // the doctor (right) with the vial; the parents (left) close together, her hand on his arm
    ttFace(ctx, 840, 740, 0.88, DOCW, X_(LT_EX.grave, { yaw: -0.3, lookX: -0.45, lookY: 0.05, browUp: 0.3, blink: blinkK(t, 6), smile: 0.25 * rise }), LT_CLIN, t, {});
    ltVial(ctx, 800, 1240, 0.55, t, { level: 0.7, glow: 0.4 + 0.6 * rise });
    ttHand(ctx, 830, 1170, 0.62, -0.2, 1, DOCW.skin, LT_CLIN, { arm: false, curl: 0.6, spread: 0, back: true });
    ttFace(ctx, 330, 700, 0.88, DAD, X_(LT_EX.grave, { yaw: 0.3, lookX: 0.45, lookY: 0.05, blink: blinkK(t, 3), browUp: 0.4 * yes }), LT_CLIN, t, {});
    const nod = Math.sin(clamp((t - 45.45) / 0.5) * Math.PI * 2) * (t > 45.45 && t < 45.95 ? 1 : 0);
    ttFace(ctx, 200, 900, 0.86, MOM, ttMix(X_(LT_EX.worry, { yaw: 0.35, lookX: 0.5, lookY: 0.05, blink: 0 }), X_(LT_EX.hope, { yaw: 0.35, lookX: 0.5, pitch: 0.1 * nod, tear: 0.6 }), yes), LT_CLIN, t, {});
}, { post: { grade: 'rgba(80,80,110,0.14)' }, name: 'the parents say yes' });
// 28 · the syringe drawn up against the window light (46.567 – 47.910); the timpani roll swells
shot(46.5672, 47.9104, (ctx, lt, t) => {
    const fill = easeInOut(span(t, 46.65, 47.8), 2), z = 1 + 0.08 * lt;
    ctx.fillStyle = rg(ctx, 540, 700, 40, 1400, [[0, '#fff4d8'], [0.25, '#e8c890'], [0.6, '#6a4a30'], [1, '#140c08']]); ctx.fillRect(0, 0, W, H);
    // god rays from the window behind (the hospital window at dawn), dust in them
    for (let k = 0; k < 7; k++) { const a = -0.5 + k * 0.16 + Math.sin(t * 0.3 + k) * 0.02; ttShaft(ctx, [[540, 600], [540 + Math.cos(a + 1.3) * 2400, 600 + Math.sin(a + 1.3) * 2400], [540 + Math.cos(a + 1.38) * 2400, 600 + Math.sin(a + 1.38) * 2400]], '#fff0c8', 0.12); }
    ttMotes(ctx, t, 0, 0, W, H, 50, '#fff4d8', 0.5, 9);
    ctx.save(); push(ctx, z, 540, 900);
    // the vial upside down at the top; the syringe below it, the needle in the stopper; the plunger draws back
    ctx.save(); ctx.translate(540, 540); ctx.rotate(Math.PI); ltVial(ctx, 0, 0, 1.15, t, { level: 0.7 - 0.25 * fill, glow: 1, label: false }); ctx.restore();
    ltSyringe(ctx, 540, 1080 + 0, 1.5, -Math.PI / 2, 0.08 + 0.82 * fill, t, { needle: 190 });
    for (const sd of [-1, 1]) ttHand(ctx, 540 + sd * 70, 1240 + (sd > 0 ? 260 * fill : 0), 0.78, sd * 0.4, sd, NURSE.skin, LT_GOLDL, { arm: false, curl: 0.6, spread: 0, back: sd < 0 });
    ctx.restore();
    glow(ctx, 540, 900, 500, '#ffd890', 0.2 + 0.25 * pls(EV('timp'), t, 0.4));
}, { post: { grade: 'rgba(120,90,40,0.14)' }, name: 'the syringe' });
// 29 · the injection: the needle in his thin arm; the plunger rides the glissando (47.910 – 48.358)
shot(47.9104, 48.3582, (ctx, lt, t) => {
    const push_ = easeInOut(span(t, 47.93, 48.33), 2), m = LT_MOOD.dawn;
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#d8d2c6'], [1, '#8a8478']]); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#6e7280'; ctx.fillRect(0, 1250, W, 700); ctx.fillStyle = '#f2eee4'; ctx.fillRect(0, 1200, W, 80);
    // his forearm across the frame, the sleeve rolled to the elbow; skin pale and thin
    ltArmHand(ctx, 170, 930, 1.5, -Math.PI / 2 + 0.04, -1, leoSkin(t, 0.6), LT_GOLDL, { curl: 0.35, spread: 0.05, armLen: 680, thin: 0.72, back: false }, null, null);
    ctx.fillStyle = lg(ctx, 0, 830, 0, 1030, [[0, '#e2ded4'], [1, '#9a968e']]); ctx.beginPath(); ctx.roundRect(930, 830, 260, 200, 50); ctx.fill(); ctx.strokeStyle = 'rgba(122,138,168,0.6)'; ctx.lineWidth = 9; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(960 + k * 50, 830); ctx.lineTo(960 + k * 50, 1030); ctx.stroke(); }
    // the syringe comes in from the top at an angle; the needle tip just under the skin; the barrel empties
    ltSyringe(ctx, 520 + 260 * Math.cos(-2.3), 880 + 260 * Math.sin(-2.3) - 10, 1.2, 0.84, 0.85 * (1 - push_), t, { needle: 160, plunger: push_ * 0.85 + 0.15 });
    for (const sd of [-1, 1]) ttHand(ctx, 300 + sd * 40, 620 + sd * 50, 0.7, 0.8, 1, NURSE.skin, LT_GOLDL, { arm: false, curl: 0.6, spread: 0, back: true });
    glow(ctx, 520, 890, 220, '#ffd070', 0.3 + 0.5 * push_);
}, { post: { grade: 'rgba(120,90,50,0.12)' }, name: 'the injection' });

// ============================================================================ INSULIN AT WORK (48.358 – 53.731)
// 30 · the bloodstream fills with keys; the light turns warm (48.358 – 50.149)
shot(48.3582, 50.1493, (ctx, lt, t) => {
    const u = lt / 1.791, cam = { x: Math.sin(t * 0.7) * 20, y: 0, z: 1 + 0.08 * u, r: -0.02 * Math.sin(t * 0.5) };
    ltBloodM(ctx, t, cam, { sugar: lerp(0.9, 0.55, u), ins: lerp(0.3, 1, easeOut(u, 2)), cool: lerp(0.3, 0, u), flow: 1.2, heart: heartP(t) });
    ltLabel(ctx, 540, 470, 540, 300, 'INSULIN', smooth(span(t, 48.6, 48.85)), '#9ff4ff', 64);
}, { post: { grade: 'rgba(120,80,40,0.14)' }, name: 'blood: insulin' });
// 31 · THE CELL, UNLOCKED: the keys dock on the beats, the doors slide open, sugar pours in, the cell ignites (50.149 – 51.940)
shot(50.1493, 51.9403, (ctx, lt, t) => {
    const u = lt / 1.791, cam = { x: 0, y: lerp(-40, 40, u), z: lerp(1.15, 1.05, u), r: 0 };
    const D = [50.3731, 50.8209, 51.2687].map(d => clamp((t - (d - 0.38)) / 0.38));   // each key arrives ON its beat
    const O = [50.3731, 50.8209, 51.2687].map(d => easeOut(span(t, d, d + 0.3), 2));
    const en = smooth(span(t, 50.5, 51.8));
    ltCellM(ctx, t, cam, { cool: lerp(0.5, 0.05, u), energy: en, sugarOut: lerp(1, 0.45, u), dock: D, open: O, inflow: 1, bounce: 1 - O[0] });
    ltLabel(ctx, 540, 470, 540, 300, 'THE DOORS OPEN', smooth(span(t, 50.45, 50.7)), '#ffe0a0', 58);
}, { post: { grade: 'rgba(120,80,40,0.14)' }, name: 'cell: unlocked' });
// 32 · the tissue lights up in a wave from the vessel (51.940 – 52.836)
shot(51.9403, 52.8358, (ctx, lt, t) => {
    const u = lt / 0.896, cam = { x: 0, y: 0, z: lerp(1.0, 1.12, u), r: 0 };
    ltTissueM(ctx, t, cam, { wave: easeOut(lerp(0.05, 1, u), 1.6), cool: lerp(0.6, 0.2, u), heart: heartP(t) });
}, { post: { grade: 'rgba(120,80,40,0.12)' }, name: 'tissue: light' });
// 33 · the whole body warms: energy returns to every muscle (52.836 – 53.731)
shot(52.8358, 53.7313, (ctx, lt, t) => {
    const u = lt / 0.896, cam = { x: 0, y: 60, z: lerp(1.08, 1.0, u), r: 0 };
    ltBodyM(ctx, t, cam, { sugar: 0.35, energy: lerp(0.3, 1, easeOut(u, 2)), thin: lerp(0.75, 0.6, u), ins: 1, islets: 0, cool: lerp(0.45, 0, u), heart: heartP(t) });
    const [x, y] = scr(cam, 540 + 70, 1300); ltLabel(ctx, x, y, 820, y - 220, 'ENERGY', smooth(span(t, 52.95, 53.15)), '#ffcf80', 56);
}, { post: { grade: 'rgba(120,80,40,0.12)' }, name: 'body: warm' });

// ============================================================================ HE CAME BACK TO LIFE (53.731 – 62.687)
// 34 · morning sun on his face: the colour comes back; he opens his eyes and smiles (53.731 – 55.522)
shot(53.7313, 55.5224, (ctx, lt, t) => {
    const cam = { x: 0, y: -160, z: 1.3, r: 0 }, op = smooth(span(t, 53.9, 54.5)), sm = smooth(span(t, 54.5, 55.3));
    bgSoft(ctx, 'ward4', 6, c => ltWard(c, t, cam, { mood: 'dawn', otherBeds: true, lamps: false }));
    ctx.save(); push(ctx, 1 + 0.05 * lt, 560, 800);
    ltPillows(ctx, 600, 960, 1.6, LT_MOOD.dawn);
    const ex = leoEx(ttMix(LT_EX.weary, LT_EX.hope, op), t, { over: { roll: -0.1 + 0.06 * op, yaw: 0.2 * op, lookX: 0.4 * op, lookY: -0.1, open: lerp(0.0, 1.0, op), blink: op < 0.2 ? 1 : blinkK(t, 4), smile: 0.6 * sm, cheek: 0.4 * sm, flush: 0.15 * sm } });
    ttFace(ctx, 580, 790, 1.5, LEO, ex, LT_GOLDL, t, { wear: 'pj' });
    ltBedFront(ctx, t, 600, 1340, 1.6, LT_MOOD.dawn, { lift: 20 });
    ctx.restore();
    // a band of sunlight sweeps across the pillow and his face
    ttShaft(ctx, [[1100, -200], [1400, 300], [lerp(400, 0, op), 1600], [lerp(-100, -500, op), 1300]], '#ffe8b0', 0.25 + 0.25 * op);
    wash(ctx, 900, 400, 1000, '#ffe0a0', 0.25);
}, { post: { grade: 'rgba(130,90,40,0.14)' }, name: 'the colour returns' });
// 35 · sitting up, eating; his mother hugs him, laughing through tears (55.522 – 57.313)
shot(55.5224, 57.3134, (ctx, lt, t) => {
    const cam = { x: -30 + 30 * lt, y: -120, z: 1.22, r: 0 }, bite = Math.sin(clamp((t - 56.2) / 0.5) * Math.PI) * (t > 56.2 && t < 56.7 ? 1 : 0), hug = smooth(span(t, 55.55, 55.9));
    bgSoft(ctx, 'ward5', 5, c => ltWard(c, t, cam, { mood: 'gold', otherBeds: true, lamps: false }));
    wash(ctx, 900, 300, 1100, '#fff0c8', 0.3);
    ltPillows(ctx, 650, 1000, 1.1, LT_MOOD.gold);
    ttFace(ctx, 660, 880, 1.0, LEO, leoEx(LT_EX.laugh, t, { over: { yaw: -0.15, lookX: -0.3, lookY: 0.1, jaw: 0.08 + 0.1 * bite, blink: blinkK(t, 6), flush: 0.2 } }), LT_GOLDL, t, { wear: 'pj' });
    // the mother leans in from the left, her cheek near his hair
    ttFace(ctx, lerp(200, 330, hug), 820, 0.95, MOM, X_(LT_EX.joyTears, { yaw: 0.32, lookX: 0.25, lookY: 0.2, roll: 0.12 * hug, blink: 0 }), LT_GOLDL, t, {});
    // a thick slice of bread in his hand (a real meal), her hand on his far shoulder
    const hx = 860, hy = lerp(1300, 1180, bite);
    ctx.save(); ctx.translate(hx - 40, hy - 150); ctx.rotate(-0.3); ctx.fillStyle = lg(ctx, 0, -60, 0, 60, [[0, '#e0a050'], [1, '#8a4a1a']]); ctx.beginPath(); ctx.roundRect(-80, -70, 160, 140, 40); ctx.fill(); ctx.fillStyle = '#f4e2b8'; ctx.beginPath(); ctx.roundRect(-64, -54, 128, 108, 30); ctx.fill(); ctx.restore();
    ttHand(ctx, hx, hy, 0.82, -0.5, 1, leoSkin(t), LT_GOLDL, { arm: false, curl: 0.55, spread: 0, back: true });
    ttHand(ctx, 840, 1170, 0.78, -1.9, -1, MOM.skin, LT_GOLDL, { arm: false, curl: 0.45, spread: 0.04, back: true });
    ltBedFront(ctx, t, 650, 1330, 1.15, LT_MOOD.gold, {});
}, { post: { grade: 'rgba(130,90,40,0.12)' }, name: 'the hug' });
// 36 · his father's tears of joy; Banting watches from the door (57.313 – 59.104)
shot(57.3134, 59.1045, (ctx, lt, t) => {
    const cam = { x: 40 - 40 * lt, y: -80, z: 1.2, r: 0 };
    bgSoft(ctx, 'ward6', 5, c => ltWard(c, t, cam, { mood: 'gold', otherBeds: true, lamps: false }));
    wash(ctx, 200, 300, 1100, '#fff0c8', 0.28);
    soft(ctx, 'bantdoor', 3, c => ttFace(c, 230, 620, 0.62, BANT, X_(LT_EX.kind, { yaw: 0.3, lookX: 0.45, lookY: 0.2, smile: 0.55, blink: blinkK(t, 2) }), LT_GOLDL, t, {}));
    soft(ctx, 'nursejoy', 2, c => ttFace(c, 960, 700, 0.6, NURSE, X_(LT_EX.kind, { yaw: -0.35, lookX: -0.4, lookY: 0.3, smile: 0.7, blink: blinkK(t, 5) }), LT_GOLDL, t, {}));
    const laugh = pls(K_CLAP, t, 0.25);
    ttFace(ctx, 640, 820, 1.08, DAD, X_(LT_EX.joyTears, { yaw: -0.2, lookX: -0.35, lookY: 0.25, jaw: 0.08 + 0.06 * laugh, blink: blinkK(t, 9) }), LT_GOLDL, t, {});
    // his hand wipes a tear with a knuckle (rises on the downbeat)
}, { post: { grade: 'rgba(130,90,40,0.12)' }, name: "the father's tears" });
// 37 · the unison stop-time: four images cut on the band's hits (59.104 – 60.896)
const STOP_CUTS = [59.1045, 59.5522, 60.0, 60.4478];
shot(59.1045, 60.8955, (ctx, lt, t) => {
    let i = 0; for (let k = 0; k < STOP_CUTS.length; k++) if (t >= STOP_CUTS[k] - 1e-6) i = k;
    const lt2 = t - STOP_CUTS[i], z = 1.08 - 0.08 * easeOut(clamp(lt2 / 0.3), 3);
    ctx.save(); push(ctx, z, 540, 820);
    if (i === 0) { vialMacro(ctx, t, 1.0); }
    else if (i === 1) { ltCellM(ctx, t, { x: 0, y: 0, z: 1.1, r: 0 }, { cool: 0, energy: 1, sugarOut: 0.4, dock: [1, 1, 1], open: [1, 1, 1], inflow: 1, bounce: 0 }); }
    else if (i === 2) {
        bgSoft(ctx, 'ward7', 6, c => ltWard(c, t, { x: 0, y: -200, z: 1.4, r: 0 }, { mood: 'gold', lamps: false }));
        ttFace(ctx, 540, 800, 1.55, LEO, leoEx(LT_EX.laugh, t, { over: { yaw: 0.1, lookX: 0.2, jaw: 0.14, squint: 0.4, flush: 0.25, blink: 0 } }), LT_GOLDL, t, { wear: 'pj' });
    } else {
        // the father's big hand around the boy's, on the sunlit blanket
        ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#a8a8b0'], [1, '#6a6c78']]); ctx.fillRect(-100, -100, W + 200, H + 200); ctx.fillStyle = '#b84040'; ctx.fillRect(-100, 1260, W + 200, 60);
        ttShaft(ctx, [[1200, -200], [1400, 0], [200, 1800], [-200, 1600]], '#fff0c8', 0.35);
        ltArmHand(ctx, 480, 960, 1.35, Math.PI / 2 + 0.1, 1, leoSkin(t), LT_GOLDL, { curl: 0.45, spread: 0, armLen: 640, thin: 0.8, stripes: true }, SL_PJ, null);
        ltArmHand(ctx, 640, 920, 1.5, -Math.PI / 2 - 0.2, -1, DAD.skin, LT_GOLDL, { curl: 0.55, spread: 0, armLen: 700, back: true }, SL_DAD, '#f6f2e8');
    }
    ctx.restore();
    flash(ctx, 0.45 * Math.exp(-lt2 / 0.06), '255,244,220');
}, { post: { grade: 'rgba(130,90,40,0.12)' }, name: 'stop-time montage' });
// 38 · the final image: the family together at the sunlit window; they turn to us on the final A (60.896 – 62.687)
shot(60.8955, 62.6866, (ctx, lt, t) => {
    const cam = { x: 0, y: -260, z: 1.15 + 0.04 * lt, r: 0 }, turn = smooth(span(t, 60.9, 61.4));
    bgSoft(ctx, 'ward8', 3, c => ltWard(c, t, cam, { mood: 'gold', otherBeds: false, lamps: false }));
    wash(ctx, 540, 300, 1200, '#fff2cc', 0.4);
    for (let k = 0; k < 5; k++) ttShaft(ctx, [[140 + k * 160, -100], [260 + k * 160, -100], [460 + k * 120, 1900], [300 + k * 120, 1900]], '#fff0c8', 0.06);
    ttMotes(ctx, t, 0, 0, W, H, 40, '#fff4d8', 0.5, 13);
    ttFace(ctx, 220, 780, 0.86, MOM, X_(LT_EX.joyTears, { yaw: lerp(0.35, 0.12, turn), lookX: lerp(0.45, 0.05, turn), lookY: 0.05, blink: blinkK(t, 4), tear: 0.5 }), LT_GOLDL, t, {});
    ttFace(ctx, 860, 740, 0.9, DAD, X_(LT_EX.laugh, { yaw: lerp(-0.35, -0.12, turn), lookX: lerp(-0.45, -0.05, turn), jaw: 0.08, blink: blinkK(t, 7) }), LT_GOLDL, t, {});
    ttFace(ctx, 540, 860, 0.92, LEO, leoEx(LT_EX.laugh, t, { pale: 0, waste: 0.45, over: { yaw: lerp(0.3, 0, turn), lookX: lerp(0.4, 0, turn), lookY: lerp(-0.3, 0, turn), jaw: 0.12, flush: 0.25, blink: blinkK(t, 2) } }), LT_GOLDL, t, { wear: 'sweater' });
    // both parents' hands on his shoulders
    ttHand(ctx, 370, 1200, 0.72, 1.9, 1, MOM.skin, LT_GOLDL, { arm: false, curl: 0.4, spread: 0.04, back: true });
    ttHand(ctx, 720, 1190, 0.76, -1.9, -1, DAD.skin, LT_GOLDL, { arm: false, curl: 0.4, spread: 0.04, back: true });
    glow(ctx, 540, 500, 700, '#fff0c8', 0.25 * pls([60.8955], t, 0.6));
}, { post: { grade: 'rgba(130,90,40,0.12)' }, name: 'the family' });
