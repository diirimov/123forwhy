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
// 26 · the corridor: the doctor explains the experiment; the parents look at each other; she nods first on the
//      downbeat 43.88 and lays her hand on her heart; he follows (42.985 – 44.776)
shot(42.9851, 44.7761, (ctx, lt, t) => {
    const ask = smooth(span(t, 43.05, 43.45)), yes = smooth(span(t, 43.84, 44.1)), look = smooth(span(t, 43.4, 43.7)) * (1 - smooth(span(t, 44.2, 44.5)));
    const cam = { x: 20 - 30 * lt, y: -80, z: 1.2 + 0.03 * lt, r: 0 };
    bgSoft(ctx, 'corrY', 4, c => ltCorridor(c, t, cam, { mood: 'winter' }));
    wash(ctx, 560, 420, 900, '#e8eeff', 0.14);
    // the doctor (right): talks (the jaw moves with the glockenspiel line), the vial held up between them
    const talk = (t < 43.8 ? 1 : 0) * 0.07 * (0.5 + 0.5 * Math.sin(t * 19));
    ttFace(ctx, 870, 720, 0.9, DOCW, X_(LT_EX.grave, { yaw: -0.34, lookX: -0.5 + 0.2 * look, lookY: 0.05, browUp: 0.3 * ask, jaw: talk, smile: 0.25 * yes, blink: blinkK(t, 6) }), LT_CLIN, t, {});
    ltVial(ctx, 790, 1225, 0.55, t, { level: 0.7, glow: 0.3 + 0.3 * yes });
    ttHand(ctx, 815, 1160, 0.62, -0.2, 1, DOCW.skin, LT_CLIN, { arm: false, curl: 0.6, spread: 0, back: true });
    // the father (back left): jaw set; turns to his wife, then nods after her
    const nodD = Math.sin(clamp((t - 44.1) / 0.45) * Math.PI * 2) * (t > 44.1 && t < 44.55 ? 1 : 0);
    ttFace(ctx, 380, 680, 0.86, DAD, X_(LT_EX.grave, { yaw: 0.32 - 0.5 * look, lookX: 0.45 - 0.9 * look, lookY: 0.1, browIn: 0.55, browUp: 0.3 * ask, pitch: 0.07 * nodD, blink: blinkK(t, 3) }), LT_CLIN, t, {});
    // the mother (front left): looks to her husband, back to the doctor, and nods; her hand goes to her heart
    const nod = Math.sin(clamp((t - 43.84) / 0.45) * Math.PI * 2) * (t > 43.84 && t < 44.29 ? 1 : 0);
    ttFace(ctx, 200, 900, 0.88, MOM, ttMix(X_(LT_EX.worry, { yaw: 0.35 - 0.6 * look, lookX: 0.5 - 0.9 * look, lookY: 0.05 }), X_(LT_EX.hope, { yaw: 0.35, lookX: 0.5, pitch: 0.12 * nod, tear: 0.6 }), yes), LT_CLIN, t, {});
    const hh = easeOut(span(t, 43.9, 44.25), 3);
    if (hh > 0) ttHand(ctx, 250, lerp(1520, 1290, hh), 0.66, 0.55, 1, MOM.skin, LT_CLIN, { arm: false, curl: 0.3, spread: 0, back: true });
}, { post: { grade: 'rgba(70,80,120,0.16)' }, name: 'the parents say yes' });
// 27a · 11 JANUARY 1922, the first injection: a close insert; the extract is murky brown (44.776 – 45.224)
shot(44.7761, 45.2239, (ctx, lt, t) => {
    injectionCU(ctx, t, easeInOut(span(t, 44.8, 45.18), 2), { murky: true, lt: LT_WINTER, bg: ['#b8bcc6', '#6e727e'], date: 11 });
}, { post: { grade: 'rgba(60,80,130,0.26)' }, name: '11 January: the injection' });
// 27b · he waits; nothing changes: on the chart the pen draws a line that stays in the danger zone (45.224 – 45.672)
shot(45.2239, 45.6716, (ctx, lt, t) => {
    const m = LT_MOOD.winter, chartK = easeInOut(span(t, 45.24, 45.62), 2), cam = { x: 0, y: -140, z: 1.3, r: 0 };
    bgSoft(ctx, 'wardJ11', 5, c => ltWard(c, t, cam, { mood: 'winter', otherBeds: true, hh: 9, mm: 40, lamps: false }));
    darken(ctx, 0.18, '#0a1022');
    ltPillows(ctx, 380, 1010, 1.05, m);
    ttFace(ctx, 380, 900, 1.0, LEO, leoEx(LT_EX.weary, t, { over: { yaw: 0.28, lookX: 0.5, lookY: 0.05, browIn: 0.6, browUp: 0.35, press: 0.4, open: 0.55, blink: blinkK(t, 4) } }), LT_WINTER, t, { wear: 'pj' });
    ltBedFront(ctx, t, 380, 1340, 1.1, m, {});
    ltCalendar(ctx, 170, 330, 0.7, 11, {});
    ltChart(ctx, 800, 760, 0.95, [[0, 0.86], [0.2, 0.88], [0.4, 0.82], [0.55, 0.8], [0.7, 0.83], [0.85, 0.85], [1, 0.84]], chartK, { rot: 0.05, note: chartK > 0.8 ? '11 Jan: little effect' : '' });
}, { post: { grade: 'rgba(60,80,130,0.24)' }, name: '11 January: little effect' });
// 28 · THE BREAKTHROUGH (the crash and the A-major turn): James Collip purifies the extract; the murk clears to a
//      golden, crystal-clear liquid in one sweep of light; a sparkle on every glockenspiel note (45.672 – 46.567)
shot(45.6716, 46.5672, (ctx, lt, t) => {
    const clear = easeOut(span(t, 45.672, 46.2), 2.2), gp = glockP(t), z = 1.04 + 0.05 * lt;
    bgSoft(ctx, 'labC', 5, c => ltLab(c, t, { x: 120, y: -220, z: 1.3, r: 0 }, { lampFG: false, bench: false }));
    wash(ctx, 540, 520, 1200, '#ffe8b0', 0.12 + 0.4 * clear);
    for (let k = 0; k < 6; k++) { const a = -0.55 + k * 0.2 + Math.sin(t * 0.4 + k) * 0.02; ttShaft(ctx, [[560, 520], [560 + Math.cos(a + 1.3) * 2400, 520 + Math.sin(a + 1.3) * 2400], [560 + Math.cos(a + 1.37) * 2400, 520 + Math.sin(a + 1.37) * 2400]], '#fff0c8', 0.1 * clear); }
    ctx.save(); push(ctx, z, 540, 900);
    soft(ctx, 'collip', 3, c => ttFace(c, 560, 470, 0.72, COLLIP, X_(LT_EX.wonder, { lookY: 0.55, lookX: -0.05, yaw: 0.08, smile: 0.45 * clear, blink: 0 }), LT_GOLDL, t, {}));
    ltExtract(ctx, 540, 1010, 1.25, clear, t, { glow: 1 + gp });
    for (const sd of [-1, 1]) ttHand(ctx, 540 + sd * 250, 1060, 0.78, sd * 1.25, sd, COLLIP.skin, LT_GOLDL, { arm: false, curl: 0.6, spread: 0, back: true });
    ctx.restore();
    // the sweep of light that clears it, crossing on the crash
    const sw = span(t, 45.672, 46.15); if (sw > 0 && sw < 1) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, lerp(1400, 500, sw) - 160, 0, lerp(1400, 500, sw) + 160, [[0, 'rgba(255,240,200,0)'], [0.5, 'rgba(255,240,200,0.5)'], [1, 'rgba(255,240,200,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    // the name, small and quiet at the top (not a caption: a label of who did it)
    const nm = smooth(span(t, 45.85, 46.1)); if (nm > 0) { ctx.save(); ctx.globalAlpha = nm; ctx.textAlign = 'center'; ctx.font = '700 46px Cinzel'; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(20,10,4,0.75)'; ctx.strokeText('J. B. COLLIP', 540, 200); ctx.fillStyle = '#f6d890'; ctx.fillText('J. B. COLLIP', 540, 200);
        ctx.font = '700 32px Inter'; ctx.lineWidth = 8; ctx.strokeText('purifies the extract', 540, 252); ctx.fillStyle = '#fff4dc'; ctx.fillText('purifies the extract', 540, 252); ctx.restore(); }
    ttMedSpecks(ctx, t, 40, '#fff0c0', 0.25 + 0.3 * clear, 7, 3, 10);
}, { post: { grade: 'rgba(120,90,40,0.14)' }, name: 'Collip purifies' });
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
    // the calendar flutters from the 11th to the 23rd, one page on each stroke of the timpani roll
    const rolls = EV('roll').filter(r => r >= 46.56 && r <= t + 1e-6), n = Math.min(12, rolls.length), last = rolls.length ? rolls[Math.min(rolls.length, 12) - 1] : 46.56;
    ltCalendar(ctx, 190, 300, 0.72, 11 + n, { prev: 11 + Math.max(0, n - 1), flip: n > 0 && n <= 12 ? clamp((t - last) / 0.1) : 0 });
}, { post: { grade: 'rgba(120,90,40,0.14)' }, name: '23 January: the syringe' });
// the injection, close: his forearm across the frame, the sleeve rolled; the syringe comes in from the top at an angle;
// the barrel empties as the plunger goes down (push 0..1). o.murky: the impure extract of 11 January
function injectionCU(ctx, t, push_, o = {}) {
    const L = o.lt || LT_GOLDL, bg = o.bg || ['#d8d2c6', '#8a8478'];
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, bg[0]], [1, bg[1]]]); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#6e7280'; ctx.fillRect(0, 1250, W, 700); ctx.fillStyle = '#f2eee4'; ctx.fillRect(0, 1200, W, 80);
    ltArmHand(ctx, 170, 930, 1.5, -Math.PI / 2 + 0.04, -1, leoSkin(t, o.murky ? 0.6 : 0.5), L, { curl: 0.35 + (o.murky ? 0.2 * hit([44.98], t, 0.04, 0.4) : 0), spread: 0.05, armLen: 680, thin: 0.72, back: false }, null, null);
    ctx.fillStyle = lg(ctx, 0, 830, 0, 1030, [[0, '#e2ded4'], [1, '#9a968e']]); ctx.beginPath(); ctx.roundRect(930, 830, 260, 200, 50); ctx.fill(); ctx.strokeStyle = 'rgba(122,138,168,0.6)'; ctx.lineWidth = 9; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(960 + k * 50, 830); ctx.lineTo(960 + k * 50, 1030); ctx.stroke(); }
    ltSyringe(ctx, 520 + 260 * Math.cos(-2.3), 880 + 260 * Math.sin(-2.3) - 10, 1.2, 0.84, 0.85 * (1 - push_), t, { needle: 160, plunger: push_ * 0.85 + 0.15, murky: o.murky });
    for (const sd of [-1, 1]) ttHand(ctx, 300 + sd * 40, 620 + sd * 50, 0.7, 0.8, 1, (o.murky ? DOCW : NURSE).skin, L, { arm: false, curl: 0.6, spread: 0, back: true });
    if (!o.murky) glow(ctx, 520, 890, 220, '#ffd070', 0.3 + 0.5 * push_);
    if (o.date) ltCalendar(ctx, 880, 330, 0.62, o.date, {});
}
// 29 · 23 JANUARY: the injection of the purified insulin; the plunger rides the glissando (47.910 – 48.358)
shot(47.9104, 48.3582, (ctx, lt, t) => {
    injectionCU(ctx, t, easeInOut(span(t, 47.93, 48.33), 2), { date: 23 });
}, { post: { grade: 'rgba(120,90,50,0.12)' }, name: '23 January: the injection' });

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
// 34a · morning sun on his face: the colour comes back; he opens his eyes and smiles (53.731 – 54.627)
shot(53.7313, 54.6269, (ctx, lt, t) => {
    const cam = { x: 0, y: -160, z: 1.3, r: 0 }, op = smooth(span(t, 53.76, 54.15)), sm = smooth(span(t, 54.12, 54.55));
    bgSoft(ctx, 'ward4', 6, c => ltWard(c, t, cam, { mood: 'dawn', otherBeds: true, lamps: false }));
    ctx.save(); push(ctx, 1 + 0.06 * lt, 560, 800);
    ltPillows(ctx, 600, 960, 1.6, LT_MOOD.dawn);
    const ex = leoEx(ttMix(LT_EX.weary, LT_EX.tender, op), t, { over: { roll: -0.1 + 0.06 * op, yaw: 0.2 * op, lookX: 0.4 * op, lookY: -0.1, open: lerp(0.0, 1.0, op), blink: op < 0.2 ? 1 : 0, smile: 0.55 * sm, cheek: 0.35 * sm, flush: 0.18 * sm } });
    ttFace(ctx, 580, 790, 1.5, LEO, ex, LT_GOLDL, t, { wear: 'pj' });
    ltBedFront(ctx, t, 600, 1340, 1.6, LT_MOOD.dawn, { lift: 20 });
    ctx.restore();
    ttShaft(ctx, [[1100, -200], [1400, 300], [lerp(400, 0, op), 1600], [lerp(-100, -500, op), 1300]], '#ffe8b0', 0.25 + 0.25 * op);
    wash(ctx, 900, 400, 1000, '#ffe0a0', 0.25);
}, { post: { grade: 'rgba(130,90,40,0.14)' }, name: 'the colour returns' });
// 34b · strength: his hand reaches up and closes round the iron rail on the clap (55.07); he pulls (54.627 – 55.522)
shot(54.6269, 55.5224, (ctx, lt, t) => {
    const m = LT_MOOD.gold, reach = easeOut(span(t, 54.65, 55.02), 2.5), grip = easeOut(span(t, 55.02, 55.12), 2), pull = easeInOut(span(t, 55.18, 55.5), 2);
    bgSoft(ctx, 'ward9', 7, c => ltWard(c, t, { x: -120, y: -320, z: 1.6, r: 0 }, { mood: 'gold', otherBeds: true, lamps: false }));
    wash(ctx, 820, 300, 1000, '#fff0c8', 0.35);
    ctx.save(); push(ctx, 1.02 + 0.03 * lt, 540, 820, 0, 40 * pull);
    ltRailCU(ctx, -60, 1140, 760, 1.6, m);
    // the forearm rises from below; the fingers wrap over the bar (we see the back of the hand, the knuckles whiten)
    const hx = 520, hy = lerp(1200, 820, reach) - 18 * grip;
    ltArmHand(ctx, hx, hy, 1.25, 0.12, 1, leoSkin(t), LT_GOLDL, { curl: lerp(0.15, 0.9, grip), spread: lerp(0.12, 0, grip), armLen: 620, thin: 0.8, back: true, stripes: true }, SL_PJ, null);
    if (grip > 0.5) for (let k = 0; k < 4; k++) glow(ctx, hx - 60 + k * 40, hy - 70, 22, '#fff4e0', 0.25 * grip);
    ctx.restore();
    ttShaft(ctx, [[1080, -100], [1300, 100], [300, 1900], [0, 1700]], '#fff0c8', 0.18);
}, { post: { grade: 'rgba(130,90,40,0.12)' }, name: 'the grip' });
// 35a · THE FIRST STEPS (the crash): floor level, morning sun on the boards; his bare feet come down from the bed,
//       the near foot lands on 55.97, the far foot on 56.30; his slippers lie forgotten (55.522 – 56.418)
function firstStepsFloor(ctx, t, o = {}) {
    const m = LT_MOOD.gold, sh = hit([55.97, 56.30], t, 0.02, 0.18);
    ctx.fillStyle = lg(ctx, 0, 0, 0, 1100, [[0, ltWallC('#d8cfb8', m)], [1, ltWallC('#b8ae96', m)]]); ctx.fillRect(0, 0, W, 1100);
    bgSoft(ctx, 'floorBg', 6, c => { ltWard(c, t, { x: 200, y: 520, z: 1.0, r: 0 }, { mood: 'gold', otherBeds: true, lamps: false });
        // at the far end, by the door: the mother's skirt hem and shoes, the father's trousers (they have come to see)
        c.fillStyle = '#4a5a6a'; c.beginPath(); c.moveTo(760, 820); c.lineTo(900, 820); c.lineTo(930, 1010); c.lineTo(730, 1010); c.closePath(); c.fill(); c.fillStyle = '#1a1410'; ellipse(c, 790, 1015, 30, 12); c.fill(); ellipse(c, 870, 1015, 30, 12); c.fill();
        c.fillStyle = '#2e3238'; c.fillRect(950, 760, 50, 250); c.fillRect(1010, 760, 50, 250); c.fillStyle = '#120e0c'; ellipse(c, 975, 1015, 34, 12); c.fill(); ellipse(c, 1035, 1015, 34, 12); c.fill(); });
    ltBoardsLow(ctx, 1040, m, t, { vx: 600 });
    // sun shafts across the boards from the window (left)
    for (let k = 0; k < 4; k++) ttShaft(ctx, [[-200, 1040 + k * 90], [-200, 1100 + k * 90], [1300, 1300 + k * 160], [1300, 1180 + k * 160]], '#fff0c8', 0.12);
    // the bed: the iron leg and the hanging blanket (top left)
    ctx.fillStyle = lg(ctx, 0, 0, 0, 900, [[0, '#7a7e8a'], [1, '#4a4e5a']]); ctx.beginPath(); ctx.moveTo(-50, -50); ctx.lineTo(620, -50); ctx.quadraticCurveTo(600, 420, 520, 720); ctx.lineTo(-50, 860); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#a03030'; ctx.beginPath(); ctx.moveTo(-50, 620); ctx.quadraticCurveTo(300, 560, 560, 560); ctx.lineTo(545, 620); ctx.quadraticCurveTo(300, 620, -50, 690); ctx.closePath(); ctx.fill();
    ltRailCU(ctx, 60, 140, 980, 1.2, m);
    // the slippers, forgotten
    for (const [x, r] of [[860, 0.2], [990, -0.1]]) { ctx.save(); ctx.translate(x, 1600); ctx.rotate(r); ctx.fillStyle = lg(ctx, -60, -30, 60, 30, [[0, '#8a2e2a'], [1, '#4a1612']]); ellipse(ctx, 0, 0, 70, 30); ctx.fill(); ctx.fillStyle = '#2a0e0a'; ellipse(ctx, -10, -4, 40, 16); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.translate(0, 10 * sh);
    const dN = o.step != null ? 1 : easeIn(span(t, 55.56, 55.97), 2.2), dF = o.step != null ? 1 : easeIn(span(t, 55.9, 56.30), 2.2), S = leoSkin(t, 0.15);
    const st = o.step ?? 0, lift = Math.sin(clamp(st) * Math.PI), fwd = easeInOut(clamp(st), 2) * 150;
    for (const [x, y, k, w] of [[300, 1500, dF, 150], [520 + fwd, 1580 + fwd * 0.3, dN * (1 - 0.6 * lift), 180]]) { ctx.fillStyle = rg(ctx, x - 20, y + 6, 4, w, [[0, col('#140e08', 0.42 * k)], [1, 'rgba(20,14,8,0)']]); ellipse(ctx, x - 20, y + 8, w, 30); ctx.fill(); }
    ltLegFoot(ctx, 300, lerp(1220, 1500, dF), 0.62, 0, -1, S, LT_GOLDL, t, { lean: -0.05, noShadow: true });
    ltLegFoot(ctx, 520 + fwd, lerp(1150, 1580, dN) + fwd * 0.3, 0.72 + 0.05 * clamp(st), lift, 1, S, LT_GOLDL, t, { lean: 0.02, noShadow: true });
    ctx.restore();
    // dust lifts where each foot lands
    for (const [tt, x, y] of [[55.97, 560, 1580], [56.30, 340, 1500]]) { const u = span(t, tt, tt + 0.6); if (u > 0 && u < 1) ttMotes(ctx, t, x - 200, y - 120 - 80 * u, 400, 140, 16, '#fff4d8', 0.6 * (1 - u), 31); }
}
// 35a' · V2 fix: the whole boy, sitting on the edge of his bed (3/4, waist-height camera). He grips the mattress,
//        looks down, and lowers his bare feet to the floorboards: the near foot touches on 55.97, the far one on 56.30.
//        Then he looks up at his mother (right) and the effort becomes a small proud smile. Slippers by the bed.
function bedEdgeSit(ctx, t) {
    const m = LT_MOOD.gold, dN = easeInOut(span(t, 55.56, 55.97), 2), dF = easeInOut(span(t, 55.85, 56.30), 2), up = smooth(span(t, 56.3, 56.6));
    const touch = hit([55.97, 56.30], t, 0.02, 0.2), S = leoSkin(t, 0.15);
    bgSoft(ctx, 'edgeBg', 5, c => ltWard(c, t, { x: 120, y: -40, z: 1.0, r: 0 }, { mood: 'gold', otherBeds: true, lamps: false }));
    ltBoardsLow(ctx, 1200, m, t, { vx: 560 });
    for (let k = 0; k < 3; k++) ttShaft(ctx, [[-200, 1150 + k * 110], [-200, 1210 + k * 110], [1300, 1420 + k * 170], [1300, 1300 + k * 170]], '#fff0c8', 0.1);
    // his mother, at the right, standing behind the bed, watching (soft so he stays the subject)
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 850); ctx.clip();
    soft(ctx, 'momEdge', 2, c => ttFace(c, 860, 520, 0.62, MOM, X_(ttMix(LT_EX.worry, LT_EX.relief, up), { yaw: -0.4, lookX: -0.6, lookY: lerp(0.5, 0.1, up), blink: blinkK(t, 7) }), LT_GOLDL, t, {}));
    ctx.restore();
    // the bed, side on: headboard bars, mattress, enamel frame, legs with casters
    const E = ltWallC('#e8e4d8', m);
    ctx.strokeStyle = E; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(30, 1225); ctx.lineTo(30, 470); ctx.moveTo(140, 1000); ctx.lineTo(140, 520); ctx.stroke(); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(30, 520); ctx.quadraticCurveTo(85, 470, 140, 520); ctx.stroke(); for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(58 + k * 28, 540); ctx.lineTo(58 + k * 28, 960); ctx.stroke(); }
    ctx.fillStyle = ltWallC('#c8c4b8', m); ctx.beginPath(); ctx.roundRect(60, 800, 1100, 60, 20); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, 840, 0, 970, [[0, ltWallC('#8e9098', m)], [1, ltWallC('#5a5c66', m)]]); ctx.beginPath(); ctx.moveTo(60, 840); ctx.lineTo(1140, 840); ctx.lineTo(1140, 985); ctx.quadraticCurveTo(600, 1000, 56, 985); ctx.closePath(); ctx.fill();
    ctx.fillStyle = ltWallC('#a83a32', m); ctx.fillRect(60, 905, 1100, 22);
    ctx.strokeStyle = E; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(40, 995); ctx.lineTo(1140, 995); ctx.stroke(); ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(1000, 995); ctx.lineTo(1000, 1222); ctx.stroke();
    ctx.fillStyle = '#2a2420'; for (const x of [30, 1000]) { ellipse(ctx, x, 1232, 22, 14); ctx.fill(); }
    ctx.fillStyle = rg(ctx, 470, 1175, 10, 520, [[0, 'rgba(20,14,8,0.35)'], [1, 'rgba(20,14,8,0)']]); ellipse(ctx, 470, 1236, 520, 50); ctx.fill();
    // slippers, forgotten
    for (const [x, r] of [[700, 0.15], [790, -0.08]]) { ctx.save(); ctx.translate(x, 1246); ctx.rotate(r); ctx.fillStyle = lg(ctx, -40, -20, 40, 20, [[0, '#8a2e2a'], [1, '#4a1612']]); ellipse(ctx, 0, 0, 46, 20); ctx.fill(); ctx.fillStyle = '#2a0e0a'; ellipse(ctx, -6, -3, 26, 10); ctx.fill(); ctx.restore(); }
    // the boy: face and shoulders; he leans forward a little as the feet go down
    const lean = 8 * dN - 10 * up, fx = 450 + lean, fy = 470 + 6 * touch;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 850); ctx.clip();
    ttFace(ctx, fx, fy, 0.6, LEO, leoEx(ttMix(LT_EX.effort, LT_EX.proud, up), t, { pale: 0.15, waste: 0.6, over: { yaw: 0.22, lookX: lerp(0.1, 0.55, up), lookY: lerp(0.85, 0.05, up), blink: blinkK(t, 3), roll: 0.03 } }), LT_GOLDL, t, { wear: 'pj' });
    ctx.restore();
    // shins and bare feet below the blanket, coming down to the boards
    ltLegFoot(ctx, 545, lerp(1150, 1232, dF), 0.27, (1 - dF) * 0.9, -1, S, LT_GOLDL, t, { lean: -0.04, noShadow: true });
    ltLegFoot(ctx, 420, lerp(1160, 1244, dN), 0.28, (1 - dN) * 0.9, 1, S, LT_GOLDL, t, { lean: -0.02, noShadow: true });
    for (const [x, y, k] of [[405, 1248, dN], [530, 1236, dF]]) { ctx.fillStyle = rg(ctx, x, y, 2, 70, [[0, col('#140e08', 0.4 * k)], [1, 'rgba(20,14,8,0)']]); ellipse(ctx, x, y, 70, 12); ctx.fill(); }
    // the blanket over his lap, falling over the edge of the mattress (hides hips and knees)
    ctx.fillStyle = lg(ctx, 0, 780, 0, 1040, [[0, ltWallC('#9a9ca4', m)], [1, ltWallC('#62646e', m)]]);
    ctx.beginPath(); ctx.moveTo(260, 820); ctx.quadraticCurveTo(450, 770, 650, 815); ctx.lineTo(670, 1010); ctx.quadraticCurveTo(620, 1040, 560, 1012); ctx.quadraticCurveTo(500, 1050, 440, 1016); ctx.quadraticCurveTo(360, 1045, 300, 1010); ctx.quadraticCurveTo(270, 1030, 240, 1000); ctx.closePath(); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(30,30,40,0.3)'; ctx.lineWidth = 3; for (const x of [330, 450, 560]) { ctx.beginPath(); ctx.moveTo(x, 830); ctx.quadraticCurveTo(x - 10, 920, x + 6, 1015); ctx.stroke(); }
    ctx.fillStyle = ltWallC('#a83a32', m); ctx.beginPath(); ctx.moveTo(256, 930); ctx.quadraticCurveTo(450, 900, 662, 930); ctx.lineTo(664, 955); ctx.quadraticCurveTo(450, 925, 254, 955); ctx.closePath(); ctx.fill();
    // his hands grip the mattress at his sides
    for (const sd of [-1, 1]) ltArmHand(ctx, fx + sd * 200, 860, 0.5, Math.PI - sd * 0.06, -sd, S, LT_GOLDL, { curl: 0.55 + 0.15 * dN, spread: 0, armLen: 300, thin: 0.9, back: true }, '#cfd3dc', '#eef0f4');
    // dust where each foot touches
    for (const [tt, x, y] of [[55.97, 440, 1244], [56.30, 560, 1232]]) { const u = span(t, tt, tt + 0.6); if (u > 0 && u < 1) ttMotes(ctx, t, x - 120, y - 80 - 60 * u, 240, 90, 12, '#fff4d8', 0.6 * (1 - u), 31); }
}
shot(55.5224, 56.4179, (ctx, lt, t) => {
    ctx.save(); push(ctx, 1.06 - 0.05 * easeOut(lt / 0.9, 2), 480, 900); bedEdgeSit(ctx, t); ctx.restore();
    ttShaft(ctx, [[1080, -100], [1300, 100], [300, 1900], [0, 1700]], '#fff0c8', 0.14);
}, { post: { grade: 'rgba(130,90,40,0.12)' }, name: 'the first steps: feet to the floor' });
// 35b · he stands: the camera rises with him (low angle); effort, then he lets go of the rail on the clap (56.87) and
//       stands alone; the nurse beside him, ready to catch him, smiles (56.418 – 57.313)
shot(56.4179, 57.3134, (ctx, lt, t) => {
    const m = LT_MOOD.gold, rise = easeOut(span(t, 56.42, 56.84), 2.4), free = easeOut(span(t, 56.87, 57.1), 3), proud = smooth(span(t, 56.9, 57.25));
    const cam = { x: -40 + 40 * lt, y: -360 - 120 * rise, z: 1.25, r: 0 };
    bgSoft(ctx, 'wardUp', 5, c => ltWard(c, t, cam, { mood: 'gold', otherBeds: true, lamps: false }));
    wash(ctx, 900, 300, 1100, '#fff0c8', 0.3);
    soft(ctx, 'nurseUp', 2, c => ttFace(c, 900, 760, 0.82, NURSE, X_(LT_EX.tender, { yaw: -0.35, lookX: -0.45, lookY: -0.1, smile: 0.5 + 0.3 * proud, blink: blinkK(t, 5) }), LT_GOLDL, t, {}));
    const fy = lerp(1080, 820, rise), wob = Math.sin(t * 9) * 5 * (1 - free) * rise;
    ttFace(ctx, 470 + wob, fy, 1.05, LEO, leoEx(ttMix(LT_EX.effort, LT_EX.proud, proud), t, { pale: 0.15, waste: 0.6, over: { yaw: 0.15, lookX: lerp(0.3, -0.1, proud), lookY: lerp(0.4, -0.05, proud), blink: blinkK(t, 3), roll: 0.04 * wob / 5 } }), LT_GOLDL, t, { wear: 'pj' });
    // a breath out when he stands alone: the shoulders settle (no arms: the camera and his face tell it)
}, { post: { grade: 'rgba(130,90,40,0.12)' }, name: 'the first steps: standing' });
// 36a · the reunion: his mother at the ward door; she sees him standing; her hands come up to her mouth on the clap
//       (57.76); the gasp turns into tears of joy. His father behind her (57.313 – 58.209)
shot(57.3134, 58.2090, (ctx, lt, t) => {
    const see = smooth(span(t, 57.34, 57.6)), hands = easeOut(span(t, 57.62, 57.8), 3), joy = smooth(span(t, 57.8, 58.15));
    ctx.save(); push(ctx, 1.0 + 0.06 * lt, 540, 820);
    // the corridor behind her, flooded with morning light; the dark door frame
    bgSoft(ctx, 'corrDoor', 6, c => ltCorridor(c, t, { x: 0, y: -100, z: 1.25, r: 0 }, { mood: 'dawn' }));
    wash(ctx, 540, 500, 1100, '#fff2d0', 0.45);
    ctx.fillStyle = lg(ctx, 0, 0, 200, 0, [[0, '#2a1c14'], [1, '#5a3e28']]); ctx.fillRect(-100, -100, 230, H + 200); ctx.fillStyle = lg(ctx, 950, 0, 1180, 0, [[0, '#5a3e28'], [1, '#2a1c14']]); ctx.fillRect(950, -100, 230, H + 200);
    soft(ctx, 'dadDoor', 2, c => ttFace(c, 820, 600, 0.78, DAD, X_(LT_EX.wonder, { yaw: -0.2, lookX: -0.2, lookY: 0.25, smile: 0.5 * joy, tear: 0.5 * joy, blink: blinkK(t, 7) }), LT_GOLDL, t, {}));
    const ex = ttMix(ttMix(X_(LT_EX.worry, { lookY: 0.3 }), LT_EX.gasp, see), LT_EX.relief, joy);
    ttFace(ctx, 500, 780, 1.12, MOM, X_(ex, { yaw: 0.12, lookX: 0.05, lookY: 0.3, blink: joy > 0.9 ? blinkK(t, 2) : 0, tear: 0.4 + 0.6 * joy, stream: 0.6 * joy }), LT_GOLDL, t, {});
    // both hands over her mouth, fingers together
    if (hands > 0) { const hy = lerp(1350, 1035, hands);
        ttHand(ctx, 462, hy, 0.82, 0.3, 1, MOM.skin, LT_GOLDL, { arm: false, curl: 0.18, spread: 0, back: true });
        ttHand(ctx, 545, hy + 8, 0.82, -0.25, -1, MOM.skin, LT_GOLDL, { arm: false, curl: 0.18, spread: 0, back: true }); }
    ctx.restore();
    ttMotes(ctx, t, 0, 0, W, H, 40, '#fff4d8', 0.45, 17);
}, { post: { grade: 'rgba(130,90,40,0.12)' }, name: 'the reunion: his mother' });
// 36b · the embrace: he walks into her arms; she holds the back of his head; both eyes closed; she laughs and cries;
//       the hug lands on the downbeat (58.21) and squeezes on the clap (58.66) (58.209 – 59.105)
shot(58.2090, 59.1045, (ctx, lt, t) => {
    const land = easeOut(span(t, 58.21, 58.4), 3), sq = hit([58.66], t, 0.04, 0.35), m = LT_MOOD.gold;
    bgSoft(ctx, 'wardHug', 6, c => ltWard(c, t, { x: 60, y: -260, z: 1.35, r: 0 }, { mood: 'gold', otherBeds: true, lamps: false }));
    wash(ctx, 760, 360, 1200, '#fff0c8', 0.4);
    for (let k = 0; k < 5; k++) ttShaft(ctx, [[600 + k * 120, -100], [700 + k * 120, -100], [300 + k * 90, 1900], [200 + k * 90, 1900]], '#fff0c8', 0.06);
    ctx.save(); push(ctx, 1.0 + 0.05 * lt, 540, 860, 0, 40 * (1 - land));
    // over his shoulder: her face above his head, eyes closed, laughing and crying, cheek tilted down onto his hair
    ttFace(ctx, 600, 600 + 6 * sq, 1.08, MOM, X_(LT_EX.relief, { yaw: -0.12, roll: 0.1, lookX: -0.1, lookY: 0.4, open: 0.15, blink: 1, tear: 1, stream: 0.8, jaw: 0.07 + 0.04 * sq, pitch: 0.08, life: 0.6 }), LT_GOLDL, t, {});
    // Leonard from behind: pyjama shoulders, neck, the back of his head (soft focus: nearest the lens)
    soft(ctx, 'leoBack', 2.5, c => ltBackOfHead(c, 440, 1060 + 10 * sq, 1.0, LEO, LT_GOLDL, t));
    // her hands on his back, pulling him close on the clap
    ttHand(ctx, 190 + 12 * sq, 1215, 0.86, 1.62, 1, MOM.skin, LT_GOLDL, { arm: false, curl: 0.12 + 0.12 * sq, spread: 0.03, back: true });
    ttHand(ctx, 735 - 12 * sq, 1195, 0.86, -1.55, -1, MOM.skin, LT_GOLDL, { arm: false, curl: 0.12 + 0.12 * sq, spread: 0.03, back: true });
    ctx.restore();
    ttMotes(ctx, t, 0, 0, W, H, 50, '#fff4d8', 0.5, 19);
    glow(ctx, 540, 760, 500, '#fff0c8', 0.18 * sq);
}, { post: { grade: 'rgba(130,90,40,0.12)' }, name: 'the reunion: the embrace' });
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
        // the first steps again: his feet on the sunlit boards (a callback)
        bedEdgeSit(ctx, 55.85 + lt2 * 0.7);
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
