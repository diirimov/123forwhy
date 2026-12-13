// ============================================================================
// THE BLACK DEATH V2 · batch 3 · bars 30-42 (53.731 - 75.224)
//  B1 BELLS: the belfry from below; the sexton hauls the rope, the great bell swings on every bell hit, crows burst.
//  B2 The procession in the night lane: a cross, candles, hooded penitents; townspeople kneel in the foreground.
//  B3 The church: candlelit rows of faces; Agnese and Bianca kneel in front and pray.
//  T1 Dawn at their door: two men, faces wrapped in cloth, carry the shroud to the cart; Agnese holds Bianca back.
//  T2 LIFT (major): Bianca lays her little plaited loaf on the shroud; Agnese's hand on her shoulder.
//  T3 Low on the street: the cart wheel rolls past and away; mother and daughter small in the lit doorway.
//  D1 The market street again (camera A of F3), devastated: shutters shut, bedding burning, a stray dog, crows.
//  D2 The cemetery outside the walls at dusk: rows of fresh graves; Agnese and Bianca plant a small cross.
//  D3 Crane over the rooftops: smoke columns, crows circling, the silent bell tower.
//  D4 The square: rows of townspeople; on the beats they fade to ash, a third, then half. Agnese and Bianca remain.
//  D5 The parchment map by candlelight: the darkness spreads from Messina -> FREEZE (74.776).
// ============================================================================
'use strict';
// ---------------------------------------------------------------- small props
function b3Crow(ctx, x, y, s, flap, dir = 1) {   // a crow in flight: body, head, wings at phase flap (radians)
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); const f = Math.sin(flap);
    ctx.fillStyle = '#0e0c12'; ellipse(ctx, 0, 0, 26, 10); ctx.fill(); ellipse(ctx, 26, -4, 10, 8); ctx.fill();
    ctx.beginPath(); ctx.moveTo(34, -4); ctx.lineTo(48, 0); ctx.lineTo(34, 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-24, -2); ctx.lineTo(-44, -10); ctx.lineTo(-44, 8); ctx.closePath(); ctx.fill();
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-4, -40 * f * sd - 10, -30, -70 * f * sd); ctx.quadraticCurveTo(4, -30 * f * sd, 14, 0); ctx.closePath(); ctx.globalAlpha = sd > 0 ? 1 : 0.8; ctx.fill(); }
    ctx.restore(); }
function b3CrowSit(ctx, x, y, s, t, seed) {      // a crow perched, pecking now and then
    const pk = Math.max(0, Math.sin(t * 2.2 + seed * 3)) ** 8; ctx.save(); ctx.translate(x, y); ctx.scale(s * (seed % 2 ? 1 : -1), s);
    ctx.fillStyle = '#100e14'; ellipse(ctx, 0, -20, 22, 16, -0.3); ctx.fill(); ellipse(ctx, 18, -36 + 10 * pk, 10, 9); ctx.fill();
    ctx.beginPath(); ctx.moveTo(26, -38 + 10 * pk); ctx.lineTo(40, -33 + 14 * pk); ctx.lineTo(26, -32 + 10 * pk); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-18, -16); ctx.lineTo(-40, -4); ctx.lineTo(-16, -8); ctx.fill(); ctx.strokeStyle = '#100e14'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-2, -6); ctx.lineTo(-4, 4); ctx.moveTo(6, -6); ctx.lineTo(6, 4); ctx.stroke(); ctx.restore(); }
function b3Wheel(ctx, x, y, R, rot, c = '#4a3020') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.strokeStyle = shade(c, 0.35); ctx.lineWidth = R * 0.16; ctx.beginPath(); ctx.arc(0, 0, R * 0.92, 0, TAU); ctx.stroke();
    ctx.strokeStyle = c; ctx.lineWidth = R * 0.1; ctx.beginPath(); ctx.arc(0, 0, R * 0.92, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,170,0.18)'; ctx.lineWidth = R * 0.02; ctx.beginPath(); ctx.arc(0, 0, R * 0.98, -2.4, -0.9); ctx.stroke();
    ctx.lineWidth = R * 0.06; ctx.strokeStyle = shade(c, 0.15); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * 0.14, Math.sin(a) * R * 0.14); ctx.lineTo(Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86); ctx.stroke(); }
    ctx.fillStyle = shade(c, 0.4); ellipse(ctx, 0, 0, R * 0.17, R * 0.17); ctx.fill(); ctx.fillStyle = '#2a2420'; ellipse(ctx, 0, 0, R * 0.07, R * 0.07); ctx.fill();
    ctx.fillStyle = 'rgba(90,60,30,0.6)'; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; ellipse(ctx, Math.cos(a) * R * 0.97, Math.sin(a) * R * 0.97, R * 0.03, R * 0.03); ctx.fill(); }   // the iron nails of the tyre
    ctx.restore(); }
// the dead-cart: a two-wheeled handcart, plank bed, straw, the shaft; o.shroud draws a wrapped body on the bed
function b3Cart(ctx, x, y, s, rot, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ellipse(ctx, 0, 10, 420, 34); ctx.fill();
    ctx.strokeStyle = '#2e1c10'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(300, -260); ctx.lineTo(620, -150); ctx.stroke();   // the shaft
    b3Wheel(ctx, -120, -200, 200, rot, '#3e2818');
    ctx.fillStyle = lg(ctx, 0, -470, 0, -300, [[0, '#7a5a3a'], [0.5, '#5a3e24'], [1, '#2e1e10']]); ctx.fillRect(-380, -440, 760, 130);
    ctx.strokeStyle = 'rgba(20,10,4,0.6)'; ctx.lineWidth = 3; for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-380, -440 + k * 43); ctx.lineTo(380, -440 + k * 43); ctx.stroke(); }
    ctx.fillStyle = '#c8a860'; for (let k = 0; k < 40; k++) { const r = rngFrom(k + 7), sx = -370 + r() * 740; ctx.save(); ctx.translate(sx, -440); ctx.rotate((r() - 0.5) * 1.4); ctx.fillRect(-2, -30 * r(), 4, 34); ctx.restore(); }
    if (o.shroud) bd2Shroud(ctx, 0, -446, 0.85, t);
    ctx.fillStyle = '#3a2616'; for (const px of [-360, 340]) ctx.fillRect(px - 10, -500, 20, 200);   // stakes
    b3Wheel(ctx, 140, -190, 210, rot + 0.3, '#4a3020');
    ctx.restore(); }
function b3Mask(ctx, hd, s, dir) {   // a cloth tied over nose and mouth (the carriers): drawn on the head point ttFigure returns
    ctx.save(); ctx.translate(hd[0] + dir * 6 * s, hd[1] + 70 * s); ctx.fillStyle = lg(ctx, 0, -40 * s, 0, 50 * s, [[0, '#d8ceb8'], [1, '#8a8270']]);
    ctx.beginPath(); ctx.moveTo(-62 * s, -26 * s); ctx.quadraticCurveTo(0, -46 * s, 62 * s, -26 * s); ctx.lineTo(54 * s, 30 * s); ctx.quadraticCurveTo(0, 62 * s, -54 * s, 30 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,50,40,0.6)'; ctx.lineWidth = 2.5 * s; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-40 * s, 6 * s); ctx.quadraticCurveTo(0, 16 * s, 40 * s, 6 * s); ctx.stroke(); ctx.restore(); }
function b3Mound(ctx, x, y, s, seed, fresh = 1) {   // a fresh grave: a long mound of turned earth and a rough wooden cross
    const r = rngFrom(seed); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(10,6,4,0.45)'; ellipse(ctx, 0, 6, 230, 40); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -60, 0, 20, [[0, fresh ? '#6a4a32' : '#4a4a30'], [1, '#2a1c12']]); ctx.beginPath(); ctx.moveTo(-220, 10); ctx.quadraticCurveTo(-200, -50, -60, -62); ctx.quadraticCurveTo(80, -70, 200, -40); ctx.quadraticCurveTo(240, -10, 220, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(30,20,10,0.5)'; for (let k = 0; k < 16; k++) { ellipse(ctx, -190 + r() * 380, -40 + r() * 44, 6 + r() * 10, 4 + r() * 5); ctx.fill(); }
    ctx.fillStyle = 'rgba(200,170,120,0.25)'; ctx.beginPath(); ctx.moveTo(-180, -34); ctx.quadraticCurveTo(-40, -66, 160, -44); ctx.quadraticCurveTo(-30, -52, -180, -28); ctx.fill();
    const cx = -170 + r() * 30, tilt = (r() - 0.5) * 0.25; ctx.save(); ctx.translate(cx, -10); ctx.rotate(tilt);
    ctx.fillStyle = '#7a5a38'; ctx.fillRect(-9, -190, 18, 200); ctx.fillRect(-56, -150, 112, 16); ctx.fillStyle = 'rgba(255,200,150,0.45)'; ctx.fillRect(-9, -190, 5, 200);
    ctx.strokeStyle = '#2a1a0e'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-10, -152); ctx.lineTo(10, -132); ctx.moveTo(10, -152); ctx.lineTo(-10, -132); ctx.stroke(); ctx.restore();
    ctx.restore(); }
function b3Ash(ctx, x, y, s, u, seed) {   // a figure-sized puff of pale ash lifting away (u 0..1)
    if (u <= 0 || u >= 1) return; const r = rngFrom(seed); ctx.save();
    for (let k = 0; k < 26; k++) { const px = x + (r() - 0.5) * 220 * s + (r() - 0.3) * 160 * s * u, py = y - r() * 900 * s - u * (200 + r() * 300) * s, a = (1 - u) * (0.35 + r() * 0.4);
        ctx.fillStyle = `rgba(220,214,206,${a})`; ellipse(ctx, px, py, (4 + r() * 8) * s, (3 + r() * 6) * s, r() * 3); ctx.fill(); }
    ctx.restore(); }
function b3Text(ctx, txt, y, sz, c, a = 1, sc = 1) {
    if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.translate(W / 2, y); ctx.scale(sc, sc); ctx.textAlign = 'center'; ctx.font = `700 ${sz}px Cinzel`; ctx.lineJoin = 'round';
    ctx.lineWidth = sz * 0.11; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = c; ctx.fillText(txt, 0, 0); ctx.restore(); }
// V3: an engraved plate (dark, gold hairlines, corner fleurons) for the figures
function b3Plate(ctx, cx, cy, w, h, a) {
    if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(10,6,8,0.72)'; ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(242,192,99,0.85)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(cx - w / 2 + 10, cy - h / 2 + 10, w - 20, h - 20, 8); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(cx - w / 2 + 18, cy - h / 2 + 18, w - 36, h - 36, 6); ctx.stroke();
    ctx.fillStyle = 'rgba(242,192,99,0.9)'; for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.save(); ctx.translate(cx + dx * (w / 2 - 10), cy + dy * (h / 2 - 10)); ctx.rotate(Math.PI / 4); ctx.fillRect(-7, -7, 14, 14); ctx.restore(); }
    ctx.restore();
}
function b3Frac(ctx, x, y, num, den, sz, a, numC = '#ff5a46', sc = 1) {   // a stacked fraction: numerator, a gold bar, denominator
    if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(sc, sc); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = `700 ${sz}px Cinzel`; ctx.lineWidth = sz * 0.1; ctx.strokeStyle = 'rgba(0,0,0,0.9)';
    ctx.strokeText(num, 0, -sz * 0.52); ctx.fillStyle = numC; ctx.fillText(num, 0, -sz * 0.52);
    const g = ctx.createLinearGradient(-sz * 0.5, 0, sz * 0.5, 0); g.addColorStop(0, 'rgba(242,192,99,0)'); g.addColorStop(0.2, '#f2c063'); g.addColorStop(0.8, '#f2c063'); g.addColorStop(1, 'rgba(242,192,99,0)'); ctx.fillStyle = g; ctx.fillRect(-sz * 0.55, -3, sz * 1.1, 6);
    ctx.strokeText(den, 0, sz * 0.56); ctx.fillStyle = '#f6ead0'; ctx.fillText(den, 0, sz * 0.56); ctx.restore();
}
const B3_BELL = tt => { let a = 0; for (const b of BELLS) if (tt >= b - 0.25) { const d = tt - b + 0.25; a += Math.sin(d * 3.4) * Math.exp(-d * 0.8) * 0.42; } return a; };

// ---------------------------------------------------------------- B1 · THE BELLS (53.731 - 55.522)
// From below, in the belfry. The great bell fills the top of frame and swings on every bell hit (one each half bar);
// the sexton, bare-headed, hauls the rope with his whole weight, face lifted. On the first hit a cloud of crows bursts
// out of the arch into the dusk. Rings of sound pulse out on each hit.
shot(BAR_T(30), BAR_T(31), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(30);
    const cam = { x: 0, y: 40 - 60 * u, z: 1.04 + 0.05 * u, r: -0.015 };
    soft(ctx, 'b3tower', 1.4, c => bdBellTower(c, t, { x: cam.x, y: cam.y * 0.5, z: 1, r: 0 }, { sky: 'storm' }));
    const a = B3_BELL(t), lastB = since(BELLS, t), pull = Math.max(0, Math.sin(clamp(lastB / 0.8) * Math.PI));
    layer(ctx, cam, 0.5, () => {   // the crows bursting out of the right arch on the first hit, then circling
        const age = t - t0; if (age > 0) for (let k = 0; k < 16; k++) { const r = rngFrom(300 + k), sp = 260 + r() * 380, ang = -0.4 - r() * 1.4, x = 900 + Math.cos(ang) * sp * age * (k % 2 ? 1 : -0.6) + (r() - 0.5) * 80, y = 640 + Math.sin(ang) * sp * age * 0.7 + 40 * Math.sin(age * 3 + k);
            b3Crow(ctx, x, y, 0.75 + r() * 0.5, t * (14 + r() * 6) + k, Math.cos(ang) * (k % 2 ? 1 : -1) > 0 ? 1 : -1); }
    });
    let hands = null;
    layer(ctx, cam, 1, () => {
        // the bells: two small ones in the arches, the great bell at the top
        bdBell(ctx, 170, 560, 0.75, -B3_BELL(t - 0.2) * 0.8); bdBell(ctx, 930, 600, 0.7, B3_BELL(t - 0.35) * 0.9);
        ctx.fillStyle = '#24160c'; ctx.fillRect(-200, 120, W + 400, 70);   // the headstock beam
        bdBell(ctx, 560, 170, 2.0, a);
        // the sexton: full figure, from below, arms up on the rope
        const P = Object.assign({}, bdTownsperson(801, { sex: 'm', adult: true }), { stubble: 0.7, age: 0.35 });
        const ex = ttMix(TT_EX.work, TT_EX.dread, 0.35); ex.pitch = -0.3 + 0.18 * pull; ex.lookY = -0.75 + 0.35 * pull; ex.lookX = 0.15; ex.jaw = 0.12 + 0.2 * pull; ex.squint = 0.3 * pull;
        // V5: a natural ringer's pull: both fists one above the other on the rope in front of his face, elbows bent; on each
        // bell he hauls down to the chest, knees giving, back rounding, head following the hands; the rope lifts him back
        const up = 1 - pull;
        const g = ttFigure(ctx, 560, 1960 + 50 * pull, 1.12, P, ttIdlePose(t, { dir: -1, turn: 0.8, seed: 4, ex, handN: [-150 + 30 * pull, -200 + 220 * pull], handF: [-150 + 40 * pull, -110 + 210 * pull], over: { lean: 0.03 + 0.14 * pull, bend: 0.12 * pull, kneel: 0.1 * pull, hy: 10 * pull, tilt: -0.04 * up } }), BD2_LT.dawn, t);
        hands = [g.hand, g.handF];
        // the rope: from the wheel of the great bell through both fists, then hanging slack below
        const top = [560 + Math.sin(a) * 160, 220], h1 = g.hand, h2 = g.handF;   // the rope runs through both fists
        ctx.strokeStyle = '#b89868'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(h1[0], h1[1] - 10); ctx.lineTo(h2[0], h2[1]); ctx.quadraticCurveTo(h2[0] + 30, h2[1] + 260, h2[0] - 20 + 20 * Math.sin(t * 2), h2[1] + 520); ctx.stroke();
        ctx.strokeStyle = 'rgba(60,40,20,0.6)'; ctx.lineWidth = 3; ctx.setLineDash([6, 10]); ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(h1[0], h1[1] - 10); ctx.stroke(); ctx.setLineDash([]);
    });
    for (const b of BELLS) if (t >= b && t < b + 0.7) { const q = (t - b) / 0.7; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = `rgba(255,214,160,${0.3 * (1 - q)})`; ctx.lineWidth = 8 * (1 - q) + 2; ctx.beginPath(); ctx.arc(560, 380, 240 + q * 900, 0, TAU); ctx.stroke(); ctx.restore(); }
    bd2Light(ctx, '#3a3048', [{ x: 960, y: 640, r: 1000, c: '#e8a070', k: 0.95, bloom: 120 }, { x: 140, y: 640, r: 800, c: '#c88a70', k: 0.6 }, { x: 560, y: 380, r: 600, c: '#ffd890', k: 0.5 * b1Hit(t, lastB > 0 ? t - lastB : t0, 0.03, 0.5) + 0.25 }]);
    bd2Specks(ctx, t, 30, '#e8d0b0', 0.3, 31, -20, 2.4);
}, { post: { grade: 'rgba(60,40,90,0.18)', vig: 1.1 }, name: 'B1 belfry: the bells, the sexton, crows' });

// ---------------------------------------------------------------- B2 · THE PROCESSION (55.522 - 57.313)
// Night lane. A procession in half time from the right: a gilt cross, a red banner, hooded penitents each holding a
// candle; their light moves along the gables. In the soft foreground two townspeople sink to their knees as it passes.
shot(BAR_T(31), BAR_T(32), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(31), cad = 1 / (4 * BM.beat);
    const cam = { x: 40 - 80 * u, y: 0, z: 1.08, r: 0 };
    soft(ctx, 'b3lane', 1.8, c => bd2Street(c, t, cam, { time: 'night', hz: 1000, churchX: 560 }));
    const lights = [];
    layer(ctx, cam, 0.92, () => {
        // V3: seven individuals, not clones: height, build, age, habit colour (black, grey, undyed, brown), cowl / hood /
        // bare head, their own stride (step and phase; x follows each one's own stride so the feet stay planted), and
        // their own inner state: one chants, one weeps, one prays eyes shut, one stares up at the banner, one stumbles
        const M = [   // [scale, w, age, headKind, habit, step, phase, mood, candle hand height, seed]
            [0.64, 1.00, 0.55, 'cowl', '#2a2622', 150, 0.0, 'chant', 0, 820], [0.58, 0.92, 0.2, 'hood', '#5a5248', 138, 0.31, 'up', 40, 833],
            [0.69, 1.18, 0.7, 'cowl', '#3e342a', 160, 0.12, 'shut', 0, 822], [0.61, 1.05, 0.85, 'none', '#8a7e6a', 126, 0.55, 'weep', 70, 841],
            [0.66, 0.95, 0.35, 'cowl', '#4a3a2a', 152, 0.8, 'chant', 20, 825], [0.6, 1.1, 0.5, 'hood', '#2e2a2c', 144, 0.42, 'shut', 55, 847], [0.7, 0.98, 0.6, 'cowl', '#6a6050', 158, 0.66, 'stare', 10, 829]];
        for (let k = 0; k < M.length; k++) { const [s, bw, age, hk, hab, step, ph, mood, hh, sd] = M[k];
            const P = Object.assign({}, bdTownsperson(sd, { sex: 'm', adult: true }), { head: hk, headCol: hab, w: bw, age, hairCol: age > 0.7 ? '#b8b0a4' : undefined, colors: { tunic: true, shirt: hab, trousers: '#2a2420', boots: '#1a120c' } });
            const x = 220 + k * 165 - ttWalkDist(lt, { cad, step }) * s * 0.8 - 60 * u, y = 1350 + (k % 3) * 22 + k * 8;
            const ex = ttMix(TT_EX.pray, TT_EX.grave, 0.4); ex.lookY = 0.35; ex.blink = blinkAt(t, k + 3) * 0.8;
            if (mood === 'chant') { ex.jaw = 0.05 + 0.06 * Math.abs(Math.sin(t * 5.2 + k)); ex.lookY = 0.2; }
            else if (mood === 'weep') { ex.tear = 0.8; ex.stream = 0.5; ex.browIn = 1; ex.browUp = 0.6; ex.pitch = 0.12; }
            else if (mood === 'shut') { ex.blink = 1; ex.pitch = 0.1; ex.press = 0.4; }
            else if (mood === 'up') { ex.lookY = -0.6; ex.pitch = -0.1; ex.browUp = 0.5; }
            else if (mood === 'stare') { ex.lookX = 0.3; ex.lookY = 0; ex.squint = 0.2; }
            const g = ttFigure(ctx, x, y, s, P, ttWalkPose(t - t0 + ph * 2, { dir: -1, cad: cad * (0.95 + 0.1 * ((k * 7) % 3) / 2), step, seed: k, ex, handN: [100, 60 - hh], handF: [70, 140], turn: 0.24 + 0.05 * (k % 3), armK: 0, lean: mood === 'weep' ? 0.1 : 0.02 }), BD2_LT.candle, t);
            if (k === 0) { const cx = g.hand[0], cy = g.hand[1]; ctx.strokeStyle = '#a07a30'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx, cy + 120); ctx.lineTo(cx, cy - 560); ctx.moveTo(cx - 70, cy - 430); ctx.lineTo(cx + 70, cy - 430); ctx.stroke(); ctx.strokeStyle = 'rgba(255,230,160,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 3, cy - 560); ctx.lineTo(cx - 3, cy + 100); ctx.stroke(); glow(ctx, cx, cy - 450, 110, '#ffd080', 0.35); }
            else if (k === 2) { const cx = g.hand[0], cy = g.hand[1], fl = Math.sin(t * 3) * 14; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx, cy + 100); ctx.lineTo(cx, cy - 560); ctx.stroke(); ctx.fillStyle = lg(ctx, cx, 0, cx + 170, 0, [[0, '#7a141c'], [1, '#a82a2a']]); ctx.beginPath(); ctx.moveTo(cx, cy - 550); ctx.lineTo(cx + 170, cy - 540 + fl); ctx.lineTo(cx + 160, cy - 330 + fl * 1.4); ctx.lineTo(cx + 85, cy - 370 + fl); ctx.lineTo(cx, cy - 330); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#d8a840'; ctx.fillRect(cx + 70, cy - 500 + fl * 0.5, 16, 90); ctx.fillRect(cx + 40, cy - 470 + fl * 0.5, 76, 14); }
            else { const cx = g.hand[0], cy = g.hand[1], ch = 60 + (k * 13) % 40; ctx.fillStyle = '#efe6d0'; ctx.fillRect(cx - 7, cy - ch, 14, ch + 4); ctx.fillStyle = 'rgba(255,250,230,0.8)'; ctx.fillRect(cx - 7, cy - ch, 4, ch * 0.6);
                bdFlame(ctx, cx, cy - ch - 2, 1.4, t, k * 5); ttSmoke(ctx, t, cx, cy - ch - 40, '#9a9088', 0.18, k + 3, 4, 140, 0.5); lights.push([cx, cy - ch - 20]); }
        }
    });
    // kneeling townspeople, near and out of focus
    soft(ctx, 'b3kneel', 3.2, c => layer(c, cam, 1.08, () => {
        for (const [x, sd, dl, dir] of [[110, 840, 0.1, 1], [990, 843, 0.45, -1]]) { const q = easeOut(clamp((lt - dl) / 0.7), 2), P = bdTownsperson(sd, { adult: true }), ex = ttMix(TT_EX.pray, TT_EX.dread, 0.3); ex.lookY = 0.3;
            ttFigure(c, x, 2060, 1.05, P, ttIdlePose(t, { dir, turn: 0.45, seed: sd, ex, handN: [110, 100], handF: [90, 130], over: { kneel: q, lean: 0.06 * q } }), BD2_LT.candle, t); }
    }));
    const L = lights.map(([x, y], i) => { const p = bd2Scr(cam, 0.92, x, y); return { x: p[0], y: p[1], r: 650, c: '#ffbe78', k: 0.8 * bd2Flick(t, i + 2), bloom: 60 }; });
    bd2Light(ctx, '#262a48', L.concat([{ x: 760, y: 300, r: 900, c: '#4a5a98', k: 0.45 }]));
    bd2Fog(ctx, t, 1240, 420, 'rgb(80,90,130)', 0.12, 12, 6, 1.4);
    ttMotes(ctx, t, 0, 700, W, 800, 30, '#ffc880', 0.4, 13);
}, { post: { grade: 'rgba(30,30,90,0.24)', vig: 1.12 }, name: 'B2 procession: cross, banner, candles, kneeling' });

// ---------------------------------------------------------------- B3 · THE CHURCH (57.313 - 59.105)
// Inside the nave: the stained glass glows blue over rows of frightened faces lit by votives. In front, Agnese kneels,
// hands pressed together, eyes on the altar, lips moving; Bianca beside her has closed her eyes. A slow push.
shot(BAR_T(32), BAR_T(33), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(32);
    const cam = { x: 0, y: -20 * u, z: 1.02 + 0.06 * u, r: 0 };
    soft(ctx, 'b3nave', 2.0, c => bdChurchIn(c, t, { x: 0, y: 0, z: 1 + 0.03 * u, r: 0 }, {}));
    soft(ctx, 'b3rows', 1.6, c => layer(c, cam, 0.9, () => { for (let k = 0; k < 6; k++) { const P = bdTownsperson(860 + k, { adult: true }), ex = ttMix(k % 2 ? TT_EX.pray : TT_EX.dread, {}, 0.9); ex.lookY = -0.4; ex.yaw = (k - 2.5) * 0.06; ex.blink = blinkAt(t, k);
        ttFace(c, 70 + k * 190, 900 + (k % 2) * 40, 0.34, P, ex, Object.assign({}, BD2_LT.candle, { x: -0.6 }), t); } }));
    const Lt = Object.assign({}, BD2_LT.candle, { x: -0.5, k: 1 });
    layer(ctx, cam, 1, () => {
        // Bianca (right, a little behind), eyes shut, lips moving
        const bx = 760, by = 960, bs = 0.5, eb = ttMix(TT_EX.pray, TT_EX.worry || TT_EX.unease, 0.3); eb.blink = 1; eb.yaw = -0.2; eb.pitch = 0.1; eb.jaw = 0.04 + 0.04 * Math.max(0, Math.sin(t * 9));
        ttFace(ctx, bx, by, bs, BIANCA, eb, Lt, t);
        for (const sd of [-1, 1]) b1Arm2(ctx, bx + sd * 120, by + 300 * bs, bx - 10 + sd * 12, by + 330, bs, sd, BIANCA, Lt, { bend: sd > 0 ? -1 : 1, curl: 0.1, spread: 0, l1: 260, l2: 240 });
        // Agnese (left), praying, eyes lifted to the altar
        const ax = 380, ay = 820, as = 0.62, ea = ttMix(TT_EX.pray, TT_EX.dread, 0.35); ea.yaw = 0.28; ea.lookX = 0.3; ea.lookY = -0.5; ea.pitch = -0.1; ea.tear = 0.4; ea.jaw = 0.05 + 0.05 * Math.max(0, Math.sin(t * 7 + 1)); ea.blink = blinkAt(t, 21, 3.6);
        ttFace(ctx, ax, ay, as, AGNESE, ea, Lt, t);
        for (const sd of [-1, 1]) b1Arm2(ctx, ax + sd * 140, ay + 300 * as, ax + 20 + sd * 14, ay + 400, as, sd, AGNESE, Lt, { bend: sd > 0 ? -1 : 1, curl: 0.1, spread: 0, l1: 280, l2: 260 });
    });
    bd2Light(ctx, '#20203a', [{ x: 200, y: 1100, r: 1000, c: '#ffb468', k: 0.9 * bd2Flick(t, 4), bloom: 90 }, { x: 540, y: 300, r: 900, c: '#8aa0ff', k: 0.55 }, { x: 900, y: 900, r: 500, c: '#ffc890', k: 0.3 }]);
    ttMotes(ctx, t, 300, 200, 500, 900, 30, '#c8d4ff', 0.35, 9);
}, { post: { grade: 'rgba(30,30,90,0.2)', vig: 1.1 }, name: 'B3 church: Agnese and Bianca pray' });

// ---------------------------------------------------------------- T1 · THE SHROUD (59.105 - 60.895)
// Grey dawn at their door. Two men, cloths tied over nose and mouth, carry the shroud out between them toward the
// cart; in the doorway Agnese holds Bianca back by the shoulders - the girl strains toward the cart (beat 3).
shot(BAR_T(33), BAR_T(34), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(33), b = BM.beat;
    const cam = { x: -20 + 30 * u, y: 0, z: 1.03 + 0.03 * u, r: 0 };
    soft(ctx, 'b3t1st', 1.6, c => bd2Street(c, t, cam, { time: 'dawn', hz: 1000, churchX: 700 }));
    const strain = smooth(span(t, t0 + 2 * b, t0 + 2.6 * b));
    layer(ctx, cam, 0.9, () => {
        b3Cart(ctx, 900, 1320, 0.62, 0, t, {});
        const cad = 0.62, prog = ttWalkDist(t - t0, { cad, step: 160 }) * 0.6, x0 = 330 + prog * 0.6;
        const P1 = bdTownsperson(1401, { sex: 'm', adult: true }), P2 = bdTownsperson(1404, { sex: 'm', adult: true });
        const g2 = ttFigure(ctx, x0, 1330, 0.6, P2, ttWalkPose(t, { dir: 1, cad, step: 160, seed: 2, ex: TT_EX.grave, handN: [150, 230], handF: [130, 240], turn: 0.4 }), BD2_LT.dawn, t);
        b3Mask(ctx, g2.head, 0.6, 1);
        const sx = x0 + 230;
        bd2Shroud(ctx, sx, g2.hand[1] + 20, 0.5, t);
        const g1 = ttFigure(ctx, x0 + 460, 1340, 0.6, P1, ttWalkPose(t + 0.3, { dir: 1, cad, step: 160, seed: 3, ex: TT_EX.grave, handN: [-90, 240], handF: [-70, 250], turn: -0.2 }), BD2_LT.dawn, t);
        b3Mask(ctx, g1.head, 0.6, 1);
    });
    // the doorway (foreground left): timber frame, warm room behind, Agnese holding Bianca
    layer(ctx, cam, 1.04, () => {
        ctx.fillStyle = lg(ctx, 0, 380, 0, 1600, [[0, '#2a1a10'], [1, '#4a2e18']]); ctx.fillRect(-300, 300, 260, 1500); ctx.fillRect(470, 300, 120, 1500); ctx.fillRect(-300, 300, 890, 110);
        ctx.fillStyle = 'rgba(255,220,170,0.15)'; ctx.fillRect(460, 410, 10, 1400);
        const eA = ttMix(TT_EX.grief, TT_EX.fear, 0.3 * strain); eA.lookX = 0.6; eA.yaw = 0.25; eA.tear = 0.6;
        ttFigure(ctx, 170, 1620, 0.86, AGNESE, ttIdlePose(t, { dir: 1, turn: 0.35, seed: 6, ex: eA, handN: [lerp(170, 220, strain), lerp(170, 190, strain)], handF: [lerp(150, 200, strain), lerp(150, 170, strain)], over: { lean: 0.05 + 0.06 * strain } }), BD2_LT.dawn, t);
        const eB = ttMix(TT_EX.grief, TT_EX.fear, 0.5); eB.lookX = 0.7; eB.yaw = 0.3; eB.tear = 0.7; eB.jaw = 0.1 + 0.15 * strain;
        ttFigure(ctx, 360 + 30 * strain, 1640, 0.86, BIANCA, ttIdlePose(t, { dir: 1, turn: 0.3, seed: 7, ex: eB, handN: [lerp(120, 260, strain), lerp(220, 40, strain)], handF: [80, 260], over: { lean: 0.05 + 0.18 * strain } }), BD2_LT.dawn, t);
    });
    bd2Light(ctx, '#5a5a70', [{ x: 860, y: 700, r: 1300, c: '#ffd8b0', k: 0.85, bloom: 110 }, { x: 200, y: 1100, r: 700, c: '#ffb070', k: 0.45 }]);
    bd2Fog(ctx, t, 1150, 500, 'rgb(200,180,170)', 0.12, 10, 7, 1.3);
}, { post: { grade: 'rgba(90,80,110,0.14)', vig: 1.05 }, name: 'T1 dawn: the shroud to the cart' });

// ---------------------------------------------------------------- T2 · THE LITTLE LOAF (60.895 - 62.687)  · the LIFT
// The music turns major. Close on the cart: the shroud fills the bottom of frame. Bianca, eyes wet, lowers her little
// plaited loaf - the one she made that morning - and sets it on the shroud (beat 2); Agnese, behind her, rests a hand
// on her shoulder. Low sun breaks through the mist behind them.
shot(BAR_T(34), BAR_T(35), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(34), b = BM.beat;
    const cam = { x: 0, y: -10 * u, z: 1.04 + 0.05 * u, r: 0 };
    soft(ctx, 'b3t2st', 3.4, c => { bd2Street(c, t, { x: 120, y: -80, z: 1.25, r: 0 }, { time: 'dawn', hz: 1100, churchX: 520 }); glow(c, 760, 560, 700, '#ffc888', 0.5); });
    // V3: down (0.2-1.6) -> her fingers stay on the loaf, trembling (1.6-2.75: the hesitation) -> they slide off
    // slowly (2.75-3.2) -> the hand withdraws to her chest (3.2-4); her lower lip trembles, the tears spill once she
    // lets go; Agnese's hand tightens on her shoulder at the moment she lets go and her head tilts toward her
    const tb = (t - t0) / b, down = easeInOut(clamp((tb - 0.2) / 1.4), 2), let_ = smooth(span(tb, 2.75, 3.2)), back = smooth(span(tb, 3.15, 4.0)), hes = smooth(span(tb, 1.55, 1.75)) * (1 - let_), sq = smooth(span(tb, 2.7, 3.0));
    const LtW = Object.assign({}, BD2_LT.dawn, { x: 0.55, k: 0.78 });
    layer(ctx, cam, 1, () => {
        // Agnese behind (right)
        const ax = 800, ay = 560, as = 0.5, ea = ttMix(TT_EX.grief, TT_EX.sweet || TT_EX.hope, 0.3); ea.yaw = -0.3; ea.lookX = -0.5; ea.lookY = 0.6; ea.pitch = 0.15; ea.tear = 0.7; ea.stream = 0.4; ea.blink = blinkAt(t, 33, 3.4); ea.roll = -0.1 * sq; ea.press = 0.3 * sq;
        ttFace(ctx, ax, ay, as, AGNESE, ea, LtW, t);
        // Bianca (left of centre), looking down at the shroud
        const lipT = Math.sin(t * 31) * 0.5 + Math.sin(t * 19.7) * 0.5;
        const bx = 480, by = 700, bs = 0.62, eb = ttMix(TT_EX.grief, TT_EX.sweet || TT_EX.hope, 0.35 * back); eb.yaw = 0.15; eb.lookX = 0.1; eb.lookY = 0.75; eb.pitch = 0.2 + 0.04 * hes; eb.tear = 0.6 + 0.4 * hes; eb.stream = 0.65 * smooth(span(tb, 2.9, 3.8)); eb.jaw = 0.05 + 0.025 * lipT * (0.4 + hes); eb.press = 0.25 * hes; eb.browIn = 1; eb.browUp = 0.5 + 0.2 * hes; eb.breath = 0.3 * Math.max(0, Math.sin(t * 4.1)) * hes;
        ttFace(ctx, bx, by, bs, BIANCA, eb, LtW, t);
        b1Arm2(ctx, ax - 108, ay + 300 * as - 8, bx + 150 - 6 * sq, by + 196 + 4 * sq, as, -1, AGNESE, LtW, { cap: 1, bend: -1, curl: 0.45 + 0.25 * sq, spread: 0.04, l1: 330, l2: 300, back: true });
        // the cart bed and the shroud along the bottom
        ctx.fillStyle = lg(ctx, 0, 1150, 0, 1500, [[0, '#6a4a2e'], [1, '#2a1a0e']]); ctx.fillRect(-200, 1180, W + 400, 700);
        ctx.fillStyle = '#c8a860'; for (let k = 0; k < 60; k++) { const r = rngFrom(k + 70), sx = -100 + r() * (W + 200); ctx.save(); ctx.translate(sx, 1190); ctx.rotate((r() - 0.5) * 1.6); ctx.fillRect(-2.5, -40 * r(), 5, 46); ctx.restore(); }
        bd2Shroud(ctx, 560, 1190, 1.45, t);
        ctx.strokeStyle = 'rgba(60,50,36,0.5)'; ctx.lineWidth = 6; for (const x of [140, 420, 760]) { ctx.beginPath(); ctx.moveTo(x, 1060); ctx.quadraticCurveTo(x + 20, 1120, x - 10, 1190); ctx.stroke(); }   // the binding cords
        // her hand bringing the loaf down, letting go, withdrawing
        // the loaf: HER plaited loaf from the morning (same braid, now baked), large and clear on the white shroud
        const lx = lerp(520, 600, down), ly = lerp(930, 1075, down), tr = hes * 2.2;
        const hx = lerp(lx + 6 + 40 * let_ + Math.sin(t * 29) * tr, lx - 90, back), hy = lerp(ly - 40 - 26 * let_ + Math.cos(t * 23) * tr, 960, back);
        if (down >= 1) { ctx.fillStyle = 'rgba(80,70,56,0.3)'; ellipse(ctx, lx + 6, ly + 34, 120, 16); ctx.fill(); }
        b1Plait(ctx, lx, ly, 1.5, 0.12 * (1 - down));
        b1Arm2(ctx, bx + 116, by + 300 * bs - 8, hx, hy, bs, 1, BIANCA, LtW, { cap: -1, bend: -1, curl: lerp(0.5, 0.2, let_) + 0.06 * Math.sin(t * 17) * hes, spread: 0.03, l1: 215, l2: 200, wrist: lerp(0.35, 0.1, let_), wiggle: [0.08 * Math.sin(t * 21) * hes, 0.06 * Math.sin(t * 26) * hes, 0, 0] });
    });
    bd2Light(ctx, '#6a5a60', [{ x: 600, y: 300, r: 1300, c: '#ffd8a8', k: 0.75, bloom: 90 }, { x: 600, y: 1100, r: 600, c: '#ffe0b8', k: 0.4 }]);
    b1Shaft(ctx, t, 760, 400, 420, 1500, 120, 420, '#ffe0b0', 0.1, 31);
    ttMotes(ctx, t, 200, 300, 800, 900, 34, '#fff0d0', 0.35, 21);
}, { post: { grade: 'rgba(120,80,40,0.1)', vig: 1.0 }, name: 'T2 lift: Bianca lays her loaf on the shroud' });

// ---------------------------------------------------------------- T3 · THE CART GOES (62.687 - 64.478)
// Low on the street. The cart's wheel rolls through the foreground and out of frame left, revealing the house: in
// the bright doorway mother and daughter stand small, holding each other. Mist rolls across.
shot(BAR_T(35), BAR_T(36), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(35);
    const cam = { x: 0, y: 0, z: 1.02 + 0.04 * u, r: 0 };
    soft(ctx, 'b3t3', 1.4, c => layer(c, cam, 0.7, () => {
        bd2TownSky(c, t, 820, 'dawn');
        for (const [x, sd, w] of [[90, 501, 520], [600, 502, 560], [1110, 503, 520]]) { c.save(); c.translate(x, 1260); bd2Gable(c, 0, 0, w, 1150, { seed: sd, night: 0, t }); c.restore(); }
        // the open door of their house (centre): warm light inside, the two of them in it
        c.fillStyle = '#2a1a0e'; c.fillRect(470, 820, 260, 440); c.fillStyle = rg(c, 600, 1000, 20, 300, [[0, '#ffe0b0'], [0.6, '#ffa860'], [1, '#7a4020']]); c.fillRect(490, 840, 220, 420);
        bd2Silhouette(c, 'b3t3fam', '#1a1210', 'rgba(255,210,150,0.8)', 3, { glow: 'rgba(255,190,120,0.4)' }, cc => {
            // V3: as the cart pulls away Bianca takes a half step after it and reaches out (beats 1-2), then her arm sinks;
            // her mother draws her back against her
            const tb3 = (t - t0) / BM.beat, reach = smooth(span(tb3, 2.4, 2.95)) * (1 - smooth(span(tb3, 3.45, 3.95))), hold = smooth(span(tb3, 3.25, 3.9));
            ttFigure(cc, 640, 1262, 0.4, AGNESE, ttIdlePose(t, { dir: -1, turn: 0.15, seed: 2, ex: TT_EX.grief, handN: [lerp(120, 190, hold), lerp(170, 110, hold)], handF: [60, 300], over: { lean: 0.08 * hold } }), BD2_LT.dawn, t);
            ttFigure(cc, 548 - 18 * reach + 14 * hold, 1262, 0.4, BIANCA, ttIdlePose(t, { dir: -1, turn: 0.1, seed: 3, ex: TT_EX.grief, handN: [lerp(60, 260, reach), lerp(200, -10, reach)], handF: [40, 290], over: { lean: 0.2 * reach } }), BD2_LT.dawn, t); });
        c.fillStyle = lg(c, 0, 1260, 0, 1700, [[0, '#5a4636'], [1, '#2a1e14']]); c.fillRect(-300, 1260, W + 600, 700);
        c.fillStyle = 'rgba(255,200,140,0.25)'; c.beginPath(); c.moveTo(490, 1262); c.lineTo(710, 1262); c.lineTo(860, 1700); c.lineTo(340, 1700); c.closePath(); c.fill();   // the doorway light on the street
    }));
    bd2Fog(ctx, t, 1160, 500, 'rgb(210,190,180)', 0.22, 18, 8, 1.4);
    // the wheel and the cart bed, close and soft, rolling out of frame left
    const q = easeIn(clamp(u * 1.15), 1.6), wx = lerp(560, -620, q), rot = -(wx - 560) / 430;
    soft(ctx, 'b3t3w', 4, c => { b3Wheel(c, wx, 1500, 430, rot, '#3a2414'); c.fillStyle = lg(c, 0, 900, 0, 1100, [[0, '#4a3020'], [1, '#22140a']]); c.fillRect(wx - 900, 880, 1500, 200); });
    bd2Light(ctx, '#5a5a6a', [{ x: 600, y: 1000, r: 900, c: '#ffd0a0', k: 0.9, bloom: 120 }, { x: 600, y: 300, r: 1100, c: '#e8d8c8', k: 0.5 }]);
}, { post: { grade: 'rgba(90,80,110,0.14)', vig: 1.1 }, name: 'T3 the cart rolls away, the lit doorway' });

// ---------------------------------------------------------------- D1 · THE MARKET, AFTER (64.478 - 66.269)
// Camera A again, exactly the framing of F3, now under an ash sky: no people, shutters shut, Piero's stall stripped,
// bedding burning in the street, a stray dog trotting through, crows on the gables lifting on the kicks.
shot(BAR_T(36), BAR_T(37), (ctx, lt, t, dur) => {
    const cam = B1_CAMA(lt, dur), t0 = BAR_T(36);
    b1MarketA(ctx, t, cam, 1, false);
    b1Stalls(ctx, t, cam, 1);
    const kk = pls(KICKS, t, 0.18);
    layer(ctx, cam, 0.85, () => {
        // the bonfire of bedding (left mid)
        const fx = 330, fy = 1270; ctx.fillStyle = '#4a3a2a'; ellipse(ctx, fx, fy, 160, 34); ctx.fill(); ctx.fillStyle = '#8a7a5a'; ctx.beginPath(); ctx.moveTo(fx - 140, fy); ctx.quadraticCurveTo(fx - 60, fy - 90, fx + 20, fy - 60); ctx.quadraticCurveTo(fx + 110, fy - 80, fx + 150, fy); ctx.fill();
        for (let k = 0; k < 6; k++) bdFlame(ctx, fx - 100 + k * 40, fy - 40 - (k % 2) * 20, 2.6, t, k + 11);
        ttSmoke(ctx, t, fx, fy - 100, '#3a3434', 0.45, 51, 9, 700, 1.6);
        // the dog (crossing right)
        const dq = clamp((t - t0 - 0.2) / (dur - 0.2)); bdDog(ctx, lerp(-150, 1100, dq), 1330, 1.0, t, { dir: 1, speed: 3.2 });
    });
    layer(ctx, cam, 0.6, () => { for (let k = 0; k < 7; k++) { const x = 120 + k * 150, y = 560 + (k % 3) * 40; if (k % 3 === 1 && t > BAR_T(36) + 0.9 + k * 0.1) { const a = t - BAR_T(36) - 0.9 - k * 0.1; b3Crow(ctx, x + a * 300, y - a * 240, 0.7, t * 16 + k, 1); } else b3CrowSit(ctx, x, y - 30 * kk * (k % 2), 0.7, t, k); } });
    // V3: the wind is the only thing alive: a loose shutter swings and bangs on the kicks, a torn awning strip flaps,
    // a linen sheet tumbles across the street, dust devils lift; abandoned market goods lie where they were dropped
    const gust = 0.5 + 0.5 * Math.sin(t * 1.3) + 0.3 * pls(KICKS, t, 0.25);
    layer(ctx, cam, 0.85, () => {
        { const hx = 862, hy = 560, bang = pls(KICKS, t, 0.12), ang = -0.2 - 1.0 * (0.5 + 0.5 * Math.sin(t * 2.2)) * (1 - bang * 0.9);   // hinge on the left of a first-floor window
          ctx.save(); ctx.translate(hx, hy); ctx.transform(Math.cos(ang), 0, 0, 1, 0, 0); ctx.fillStyle = '#5a4430'; ctx.fillRect(0, 0, 70, 104); ctx.strokeStyle = '#2a1c10'; ctx.lineWidth = 3; ctx.strokeRect(0, 0, 70, 104); for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(0, k * 26); ctx.lineTo(70, k * 26); ctx.stroke(); } ctx.restore();
          if (bang > 0.3) { ctx.fillStyle = `rgba(200,190,170,${0.3 * bang})`; ellipse(ctx, hx + 20, hy + 50, 40, 60); ctx.fill(); } }
        // a torn strip of the awning (left stall) flapping in the gusts
        { const ax0 = 60, ay0 = 1000; ctx.fillStyle = '#c8b898'; ctx.beginPath(); ctx.moveTo(ax0, ay0); for (let q = 0; q <= 1.001; q += 0.1) ctx.lineTo(ax0 + q * 170 * (0.6 + 0.4 * gust), ay0 + 20 * Math.sin(t * 9 + q * 6) * q + 50 * q * (1 - gust)); for (let q = 1; q >= 0; q -= 0.1) ctx.lineTo(ax0 + q * 170 * (0.6 + 0.4 * gust), ay0 + 26 + 20 * Math.sin(t * 9 + q * 6 + 0.5) * q + 50 * q * (1 - gust)); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#9a3a2a'; ctx.fillRect(ax0, ay0, 40, 26); }
    });
    bd2StreetNear(ctx, t, cam, { hz: 980, houses: [[-330, 301, 560]], depth: 1.05, devast: 1 });
    layer(ctx, cam, 1.08, () => {
        // abandoned goods: an overturned basket and its onions, a dropped bowl, a single shoe, a broken jug
        b1Basket(ctx, 760, 1600, 0.7, 1.45, 0); const r = rngFrom(66); for (let k = 0; k < 7; k++) { const ox = 800 + k * 34 + r() * 30, oy = 1640 + r() * 40; ctx.fillStyle = '#b89a5a'; ellipse(ctx, ox, oy, 15, 13); ctx.fill(); ctx.strokeStyle = 'rgba(80,60,30,0.6)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#5a7a3a'; ctx.fillRect(ox - 2, oy - 22, 4, 10); }
        bdBowl(ctx, 230, 1700, 0.8); ctx.fillStyle = '#3a2618'; ctx.beginPath(); ctx.ellipse(470, 1760, 50, 18, -0.2, 0, TAU); ctx.fill(); ctx.fillRect(430, 1730, 30, 30);   // the shoe
        ctx.fillStyle = '#8a5a3a'; ctx.beginPath(); ctx.moveTo(960, 1780); ctx.quadraticCurveTo(1000, 1700, 1060, 1760); ctx.lineTo(1040, 1800); ctx.closePath(); ctx.fill();   // jug shard
        // the sheet blowing across, tumbling and billowing
        { const q = ((t - BAR_T(36)) / 3.2 + 0.05) % 1, sx = lerp(-300, 1300, q), sy = 1520 - 160 * Math.abs(Math.sin(q * 7)) * gust, bil = Math.sin(t * 6.5);
          ctx.save(); ctx.translate(sx, sy); ctx.rotate(0.3 * Math.sin(t * 2.7)); ctx.fillStyle = 'rgba(226,216,196,0.92)'; ctx.beginPath(); ctx.moveTo(-120, 0); ctx.quadraticCurveTo(-40, -60 - 30 * bil, 60, -20); ctx.quadraticCurveTo(140, 0 + 30 * bil, 110, 60); ctx.quadraticCurveTo(0, 80 + 20 * bil, -100, 50); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(120,110,90,0.5)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
    });
    // dust devils lifting off the street with the gusts
    for (let k = 0; k < 2; k++) { const dx = [520, 300][k] + 60 * Math.sin(t * 0.8 + k), dy = 1420; ctx.save(); ctx.globalAlpha = 0.25 * gust; for (let i = 0; i < 22; i++) { const a = t * 6 + i * 0.9 + k, rr = 20 + i * 5; ctx.fillStyle = 'rgba(190,178,160,0.6)'; ellipse(ctx, dx + Math.cos(a) * rr, dy - i * 12, 5, 3); ctx.fill(); } ctx.restore(); }
    bd2Light(ctx, '#5a5658', [{ x: 640, y: 560, r: 1400, c: '#d8d0c4', k: 0.75 }, { x: bd2Scr(cam, 0.85, 330, 1200)[0], y: bd2Scr(cam, 0.85, 330, 1200)[1], r: 600, c: '#ff9a50', k: 0.8 * bd2Flick(t, 8), bloom: 80 }], { bloom: false });
    bd2Haze(ctx, 800, 1300, '#9a9088', 0.18);
    bd2Specks(ctx, t, 50, '#c8c0b8', 0.35, 41, 50, 2.6);
}, { post: { grade: 'rgba(70,70,80,0.22)', vig: 1.08 }, name: 'D1 the market after: ash, fire, the dog, crows' });

// ---------------------------------------------------------------- D2 · THE CEMETERY (66.269 - 68.060)
// Dusk outside the town wall: row after row of fresh graves under wooden crosses, the wall and towers dark against a
// red sky. Agnese kneels at a new mound in the foreground; Bianca pushes a small cross into the earth (beat 3).
shot(BAR_T(37), BAR_T(38), (ctx, lt, t, dur) => {
    const u = lt / dur, t0 = BAR_T(37), b = BM.beat;
    const cam = { x: 60 - 100 * u, y: 0, z: 1.02 + 0.04 * u, r: 0 };
    soft(ctx, 'b3cem', 1.5, c => {
        layer(c, cam, 0.1, () => bd2TownSky(c, t, 980, 'dusk'));
        layer(c, cam, 0.3, () => { glow(c, 300, 900, 520, '#ff9a60', 0.5); bdCityWall(c, -400, W + 400, 990, 170, { stone: '#6a5a58', step: 300 }); ttChurch(c, 720, 830, 0.7, { lit: 0.1 }); c.fillStyle = 'rgba(90,60,70,0.35)'; c.fillRect(-400, 600, W + 800, 400); });
        layer(c, cam, 0.55, () => { c.fillStyle = lg(c, 0, 980, 0, 1920, [[0, '#4a3a34'], [1, '#1e1612']]); c.fillRect(-500, 980, W + 1000, 1000);
            for (let row = 0; row < 5; row++) { const y = 1030 + row * row * 26 + row * 50, s = 0.36 + row * 0.13; for (let k = 0; k < 8 - row; k++) { const x = -260 + (k + 0.5 + (row % 2) * 0.5) * (W + 520) / (8 - row); b3Mound(c, x, y, s, row * 20 + k + 5); } } });
    });
    const push = easeOut(clamp((t - t0 - 2 * b) / (0.3 * b)), 2), lift = smooth(span(t, t0 + 1.2 * b, t0 + 2 * b)) * (1 - push);
    layer(ctx, cam, 1, () => {
        b3Mound(ctx, 520, 1560, 1.25, 77);
        const eA = ttMix(TT_EX.grief, TT_EX.pray, 0.3); eA.lookY = 0.6; eA.lookX = 0.3; eA.yaw = 0.2; eA.tear = 0.6;
        ttFigure(ctx, 230, 1660, 0.82, AGNESE, ttIdlePose(t, { dir: 1, turn: 0.4, seed: 8, ex: eA, handN: [170, 210], handF: [140, 230], over: { kneel: 1, lean: 0.12 } }), BD2_LT.torch, t);
        const eB = ttMix(TT_EX.grief, TT_EX.work, 0.3); eB.lookY = 0.6; eB.lookX = -0.2; eB.yaw = -0.2; eB.tear = 0.5;
        const gB = ttFigure(ctx, 820, 1620, 0.82, BIANCA, ttIdlePose(t, { dir: -1, turn: 0.35, seed: 9, ex: eB, handN: [150, lerp(120, 20, lift) + 140 * push], handF: [130, lerp(130, 30, lift) + 140 * push], over: { lean: 0.1 + 0.1 * push } }), BD2_LT.torch, t);
        const cx = gB.hand[0] - 10, cy = gB.hand[1] + 50; ctx.save(); ctx.translate(cx, cy); ctx.rotate(0.06); ctx.fillStyle = '#6a4a2c'; ctx.fillRect(-7, -80, 14, 190); ctx.fillRect(-40, -50, 80, 12); ctx.fillStyle = 'rgba(255,200,140,0.3)'; ctx.fillRect(-7, -80, 4, 190); ctx.restore();
        if (push > 0 && push < 1) for (let k = 0; k < 8; k++) { const r = rngFrom(k + 9); ctx.fillStyle = 'rgba(60,40,26,0.8)'; ellipse(ctx, cx + (r() - 0.5) * 80 * push * 2, cy + 110 - 60 * push * r(), 5, 4); ctx.fill(); }
    });
    bd2Light(ctx, '#3a2a34', [{ x: 260, y: 900, r: 1400, c: '#ff9a68', k: 0.95, bloom: 130 }, { x: 900, y: 400, r: 900, c: '#6a6aa8', k: 0.35 }]);
    bd2Fog(ctx, t, 1180, 400, 'rgb(150,110,110)', 0.12, 8, 9, 1.3);
}, { post: { grade: 'rgba(90,40,50,0.16)', vig: 1.1 }, name: 'D2 cemetery at dusk: the small cross' });

// ---------------------------------------------------------------- D3 · OVER THE ROOFTOPS (68.060 - 69.851)
// The camera cranes up over the roofs at dusk: smoke columns climbing from the town, crows wheeling, the bell tower
// silent against the red sky. The organ enters (build 2).
shot(BAR_T(38), BAR_T(39), (ctx, lt, t, dur) => {
    const u = lt / dur, cy = lerp(-260, 220, easeInOut(u, 2));
    const cam = { x: 0, y: cy, z: 1.05 - 0.04 * u, r: 0.01 * Math.sin(t * 0.6) };
    const hz = 900;
    soft(ctx, 'b3roofsky', 2, c => layer(c, cam, 0.06, () => { bd2TownSky(c, t, hz, 'dusk'); glow(c, 540, hz - 120, 600, '#ff8a50', 0.4); }));
    soft(ctx, 'b3tower2', 1.2, c => layer(c, cam, 0.25, () => { ttChurch(c, 560, hz + 120, 1.15, { lit: 0 }); c.fillStyle = 'rgba(120,70,70,0.3)'; c.fillRect(-500, hz - 900, W + 1000, 1100); }));
    const smokes = [];
    [[0.4, 0.5, hz + 260, 7, 1.6], [0.6, 0.72, hz + 480, 6, 1.0], [0.85, 1.0, hz + 760, 5, 0.4]].forEach(([d, s, y, n, bl], ri) => soft(ctx, 'b3roof' + ri, bl, c => layer(c, cam, d, () => {
        const r = rngFrom(600 + ri * 11); for (let k = 0; k < n; k++) { const x = -360 + k * (W + 720) / (n - 1) + (r() - 0.5) * 60; c.save(); c.translate(x, y); c.scale(s, s); bd2Gable(c, 0, 0, 380 + r() * 80, 700 + r() * 220, { seed: 640 + ri * 10 + k, devast: 0.7, t }); c.restore(); if (r() < 0.45) smokes.push([x, y - (700 + r() * 200) * s, d, s]); }
        c.fillStyle = `rgba(90,50,60,${0.35 - ri * 0.12})`; c.fillRect(-600, y - 1200, W + 1200, 1400);
    })));
    for (const [x, y, d, s] of smokes) layer(ctx, cam, d, () => ttSmoke(ctx, t, x, y, '#2e2626', 0.4, Math.round(x + y), 8, 900 * s, 1.4));
    layer(ctx, cam, 0.5, () => { for (let k = 0; k < 14; k++) { const r = rngFrom(700 + k), R = 180 + r() * 260, ph = t * (0.5 + r() * 0.4) + k, x = 560 + Math.cos(ph) * R, y = hz - 380 + Math.sin(ph) * R * 0.35 + (r() - 0.5) * 200; b3Crow(ctx, x, y, 0.45 + r() * 0.3, t * 13 + k, -Math.sin(ph) > 0 ? 1 : -1); } });
    bd2Light(ctx, '#3a2a3a', [{ x: 540, y: 780, r: 1400, c: '#ff9a68', k: 0.85, bloom: 120 }]);
    bd2Specks(ctx, t, 40, '#c8b8b0', 0.3, 43, -10, 2.4);
}, { post: { grade: 'rgba(90,40,60,0.18)', vig: 1.12 }, name: 'D3 crane over the rooftops, smoke, crows' });

// ---------------------------------------------------------------- D4 · A THIRD, THEN HALF (69.851 - 73.433)
// The square at dusk. Townspeople stand facing us, row behind row, still. On every beat a scatter of them crumbles to
// pale ash that lifts away, until one in three, then one in two, are gone. Agnese and Bianca stand in the front row.
const B3_FIELD = (() => { const out = [], R = rngFrom(911); for (let row = 0; row < 6; row++) for (let k = 0; k < 6 + row; k++) { const s = 0.6 - row * 0.065, y = 1720 - row * 105, x = (k + 0.5) / (6 + row) * (W + 140) - 70 + (R() - 0.5) * 50;
    if (row === 0 && (k === 2 || k === 3)) continue; out.push({ x, y, s, seed: 1500 + row * 20 + k, ord: R(), dir: R() < 0.5 ? 1 : -1, cl: Math.min(3, Math.floor((x + 70) / 300)) + 4 * Math.floor(row / 2) }); }
    // V3: whole GROUPS go together (12 clusters in a shuffled order): families, neighbours; the order is fixed by seed
    const ordC = [5, 9, 2, 7, 0, 11, 4, 10, 1, 8, 3, 6]; for (const p of out) p.ord = (ordC.indexOf(p.cl) + 0.15 + R() * 0.7) / 12;
    return out.sort((a, b) => a.y - b.y); })();
shot(BAR_T(39), BAR_T(41), (ctx, lt, t, dur) => {
    const u = lt / dur, b = BM.beat;
    const cam = { x: 0, y: -30 * u, z: 1.0 + 0.05 * u, r: 0 };
    soft(ctx, 'b3sq', 2.0, c => bd2Street(c, t, cam, { time: 'dusk', hz: 940, churchX: 540, devast: 0.6 }));
    // groups vanish on the beats: one cluster per beat for 4 beats (= a third), then more until half are gone (beat 7)
    const nb = Math.floor(lt / b), target = nb < 4 ? (nb + 1) / 12 : Math.min(6, nb + 1 - 0) / 12, pulse = b1Hit(t, BAR_T(39) + nb * b, 0.03, 0.3);
    layer(ctx, cam, 0.96, () => {
        for (const p of B3_FIELD) { const P = bdTownsperson(p.seed, { adult: p.seed % 5 !== 0 }), gone = p.ord < target;
            const fb = Math.floor(p.ord * 12), ft = fb * b, q = gone ? clamp((lt - ft) / 0.42) : 0;
            // the ones left look round at the gaps, then lower their heads
            const lk = smooth(span(lt, 2 * b + (p.seed % 7) * 0.05, 2.6 * b + (p.seed % 7) * 0.05)), dn = smooth(span(lt, 5 * b, 6.5 * b));
            const ex = ttMix(TT_EX.grave, TT_EX.dread, 0.3 + 0.4 * lk); ex.lookX = lerp((540 - p.x) / 1600, (p.seed % 2 ? 0.7 : -0.7), lk * (1 - dn)); ex.lookY = 0.5 * dn; ex.pitch = 0.12 * dn; ex.blink = blinkAt(t, p.seed);
            if (q < 1) { ctx.save(); ctx.globalAlpha = 1 - easeIn(q, 1.5); ttFigure(ctx, p.x, p.y, p.s, P, ttIdlePose(t, { dir: p.dir, turn: 0.1, ex, seed: p.seed, handN: [30, 290], handF: [20, 300] }), BD2_LT.torch, t); ctx.restore(); }
            b3Ash(ctx, p.x, p.y, p.s, q, p.seed);
        }
        // the family, front and centre, survivors
        const eA = ttMix(TT_EX.grief, TT_EX.grave, 0.5); eA.lookX = 0.05; eA.tear = 0.4; eA.blink = blinkAt(t, 51);
        ttFigure(ctx, 470, 1760, 0.62, AGNESE, ttIdlePose(t, { dir: 1, turn: 0.1, seed: 2, ex: eA, handN: [150, 230], handF: [30, 300] }), BD2_LT.torch, t);
        const eB = ttMix(TT_EX.grief, TT_EX.unease, 0.4); eB.lookX = -0.05; eB.blink = blinkAt(t, 52);
        ttFigure(ctx, 620, 1770, 0.62, BIANCA, ttIdlePose(t, { dir: -1, turn: 0.1, seed: 3, ex: eB, handN: [140, 200], handF: [30, 290] }), BD2_LT.torch, t);
    });
    // the figures on an engraved plate: "1/3" lands with the first group; on beat 5 it slides left and "– 1/2" joins it
    const tq = easeOut(clamp(lt / 0.3), 2), sl = easeInOut(clamp((lt - 4 * b) / 0.35), 2), hq = easeOut(clamp((lt - 4 * b - 0.1) / 0.3), 2);
    b3Plate(ctx, W / 2, 300, lerp(330, 720, sl), 330, tq);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = tq; ctx.textAlign = 'center'; ctx.font = '800 34px Inter'; ctx.fillStyle = '#e8d6b0'; ctx.fillText('E U R O P E   ·   1 3 4 7 – 1 3 5 1', W / 2, 172); ctx.restore();
    b3Frac(ctx, W / 2 - 180 * sl, 318, '1', '3', 118, tq, '#ff5a46', lerp(1.1, 1, tq) + 0.04 * pulse * (nb < 4 ? 1 : 0));
    if (hq > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = hq; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 90px Cinzel'; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText('–', W / 2, 318); ctx.fillStyle = '#f2c063'; ctx.fillText('–', W / 2, 318); ctx.restore();
        b3Frac(ctx, W / 2 + 180, 318, '1', '2', 118, hq, '#ff5a46', lerp(1.15, 1, hq) + 0.04 * pulse); }
    bd2Light(ctx, '#3a2a3a', [{ x: 300, y: 700, r: 1500, c: '#ff9a68', k: 0.85, bloom: 110 }, { x: 900, y: 400, r: 900, c: '#6a6aa8', k: 0.35 }]);
    bd2Specks(ctx, t, 60, '#d8d0c8', 0.3, 47, -30, 2.4);
}, { post: { grade: 'rgba(70,40,60,0.18)', vig: 1.1 }, name: 'D4 the square: a third, then half' });

// ---------------------------------------------------------------- D5 · THE MAP (73.433 - 75.224; freeze 74.776)
// A parchment map on a table, by candlelight: from Messina the darkness spreads across Europe as the year climbs from
// 1347 to 1351; the candle in the corner flickers. The film freezes on the darkened map at 74.776.
shot(BAR_T(41), BAR_T(42), (ctx, lt, t, dur) => {
    const uu = clamp(lt / (BM.freezes[2].t0 - BAR_T(41))), dark = easeInOut(uu, 2) * 0.92, yr = 1347 + Math.min(4, Math.floor(uu * 4.99));
    ctx.save(); const z = 1.0 + 0.06 * uu; ctx.translate(W / 2, H * 0.45); ctx.scale(z, z); ctx.rotate(-0.02); ctx.translate(-W / 2, -H * 0.45);
    bdMap(ctx, t, { sc: 1.15, cx: 420, cy: 400, dark, labels: ['Messina', 'Genoa', 'Venice', 'Marseille', 'Paris', 'London', 'Constantinople'], hot: ['Messina'],
        lab: { Genoa: [14, 46, 'left'], Venice: [16, -26, 'left'], Marseille: [-18, -22, 'right'], Paris: [16, 0, 'left'], London: [16, -18, 'left'], Constantinople: [-50, 52, 'center'], Messina: [0, 40, 'center'] } });
    ctx.restore();
    soft(ctx, 'b3mapc', 3.5, c => { b2Candle(c, 960, 1720, 1.3, t); c.fillStyle = 'rgba(30,20,12,0.85)'; ellipse(c, 120, 1700, 220, 90); c.fill(); });
    // V3: the year on a plate, the old year sliding up out as the new one rises in on each step, and five ticks below
    { const step = (BM.freezes[2].t0 - BAR_T(41)) / 5, k = Math.min(4, Math.floor(uu * 4.99)), tk = BAR_T(41) + k * step, tr = k > 0 ? easeInOut(clamp((t - tk) / 0.22), 2) : 1;
      b3Plate(ctx, W / 2, 230, 520, 250, 1);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.rect(W / 2 - 240, 130, 480, 170); ctx.clip(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 132px Cinzel'; ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(0,0,0,0.9)';
      const draw = (y, a, txt) => { ctx.globalAlpha = a; ctx.strokeText(txt, W / 2, y); const g = ctx.createLinearGradient(0, y - 60, 0, y + 60); g.addColorStop(0, '#fff2c8'); g.addColorStop(0.5, '#f2c063'); g.addColorStop(1, '#a86a20'); ctx.fillStyle = g; ctx.fillText(txt, W / 2, y); };
      if (tr < 1) draw(215 - 150 * tr, 1 - tr, String(yr - 1)); draw(215 + 150 * (1 - tr), tr, String(yr)); ctx.restore();
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 5; i++) { ctx.fillStyle = i <= k ? '#ff5a46' : 'rgba(242,230,200,0.35)'; ellipse(ctx, W / 2 - 120 + i * 60, 322, 9, 9); ctx.fill(); } ctx.restore(); }
    bd2Light(ctx, '#4a3a30', [{ x: 960, y: 1500, r: 1500, c: '#ffbe78', k: 1.0 * bd2Flick(t, 12), bloom: 110 }, { x: 400, y: 600, r: 900, c: '#e8d8c0', k: 0.35 }]);
}, { post: { grade: 'rgba(110,60,30,0.14)', vig: 1.15 }, name: 'D5 the map darkens -> freeze' });
BD2_COVER = Math.max(BD2_COVER, BAR_T(42));
