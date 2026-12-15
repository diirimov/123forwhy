// ============================================================================
// ALZHEIMER'S final · F3 + F4 (16.615 - 22.154) · the kitchen today: the same question twice, small things slipping.
//   F3a 16.615  Mom at the table asks her daughter (off right) "What day is it today?"; the clock behind her: 9:05
//   F3b 17.538  the clock: the minute hand leaps 9:05 -> 9:12 (the music's phrase stumbles and restarts here)
//   F3c 18.000  the SAME shot, the SAME words, the SAME gesture: she asks again (the clock behind her now says 9:12)
//   F3d 18.692  the daughter: the question lands; her eyes drop, she breathes, and answers with a patient smile
//   F3e 19.615  her finger taps the calendar, twice, on the beat: TUESDAY
//   F4a 20.308  the kettle left on, roaring, under the note that says KETTLE OFF!
//   F4b 20.769  from inside the fridge: the door opens; Mom looks in; her house keys lie on the shelf by the milk
//   F4c 21.462  Mom searches the kitchen for her glasses; they sit on top of her head (a glint on the snare fill)
// ============================================================================
'use strict';
const AZ_F3 = BM.bars[9], AZ_F3_CLK = 17.538, AZ_F3_C = 18.0, AZ_F3_D = 18.692, AZ_F3_E = 19.615, AZ_F4 = BM.bars[11];   // 16.615 ... 20.308
const AZ_F4_B = 20.769, AZ_F4_C = 21.462, AZ_F4_END = BM.bars[12];   // 22.154
const AZ_MOM_R = Object.assign({}, AZ_MOM, { glasses: 'readers' });   // today she wears her readers pushed up on her hair
// acted expression with blinks only where the shot places them (the rig's own random blink is switched off)
function azEx(keys, lt, blinks) { const e = azWithBlink(azAct(keys, lt), lt, blinks); if (e.blink === undefined) e.blink = 0; return e; }

// the kitchen behind a close-up: era 1, soft; (fx, fy) = where the kitchen point (kx, ky) lands in the frame
function azKitBg(ctx, cam, t, key, d, kx, ky, fx, fy, sc, o = {}) {
    soft(ctx, key, d, x => layer(x, cam, o.depth ?? 0.4, () => { x.save(); x.translate(fx, fy); x.scale(sc, sc); x.translate(-kx, -ky); azKitchen(x, t, Object.assign({ era: 1, h: 9, m: 5 }, o)); x.restore(); }));
}
// cold window light from the right with a soft blind pattern across the wall
function azBlindLight(ctx, t, x0, y0, a = 0.16, ang = -0.22) {
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(x0, y0); ctx.rotate(ang); ctx.filter = 'blur(14px)';
    for (let k = 0; k < 9; k++) { ctx.fillStyle = `rgba(226,236,248,${a * (1 - k * 0.08)})`; ctx.fillRect(-520, -420 + k * 92, 1100, 46); }
    ctx.restore();
}

// ---------------------------------------------------------------- F3a / F3c · the question (one performance, twice)
// lt = time since the shot began: the second ask replays the first exactly (the same words, the same lift of the brows)
const AZ_F3_ASK = [[0, { browUp: 0.3, browIn: 0.2, smile: 0.1, cheek: 0.08, open: 0.98, lookX: 0.48, lookY: -0.22, yaw: 0.2, roll: 0.03, pitch: -0.05 }],
    [0.2, { browUp: 0.46, browIn: 0.3, open: 1.02, lookX: 0.56, lookY: -0.3, yaw: 0.25, roll: 0.06, pitch: -0.08 }],
    [0.55, { browUp: 0.36, browIn: 0.18, smile: 0.2, cheek: 0.16, open: 1.0, lookX: 0.52, lookY: -0.28, roll: 0.08 }, { shape: 'settle' }],
    [0.92, { browUp: 0.34, smile: 0.22, cheek: 0.18, roll: 0.09 }]];
function azF3Ask(ctx, t, lt, m) {
    const cam = { z: 1.0 + 0.025 * lt, x: 0, y: 0, r: 0 };
    azKitBg(ctx, cam, t, 'f3abg' + m, 5, 540, 330, 840, 380, 1.32, { m, depth: 0.35 });
    azBlindLight(ctx, t, 880, 760, 0.12);
    const ex = azEx(AZ_F3_ASK, lt, [0.68]);
    ex.jaw = (ex.jaw || 0) + stSpeak(lt, 0.04, 0.5, 0.07, 12.5);
    ex.breath = (ex.breath || 0) + 0.25 * Math.sin(lt * 4);
    stCU(ctx, cam, { P: AZ_MOM, ex, Lt: AZ_LT.day, t: lt + 3, cx: 470, cy: 820, s: 1.78, twist: 0.3, lean: 0.03, armL: null, armR: null });
    glow(ctx, 1080, 560, 700, '#dfe8f4', 0.18);
}
shot(AZ_F3, AZ_F3_CLK, (ctx, lt, t) => azF3Ask(ctx, t, lt, 5), { post: { grade: AZ_GR.cool, vig: 0.86, bloom: 0.05, grain: 0.07 }, name: 'F3a the question' });
shot(AZ_F3_C, AZ_F3_D, (ctx, lt, t) => azF3Ask(ctx, t, lt, 12), { post: { grade: AZ_GR.cool, vig: 0.86, bloom: 0.05, grain: 0.07 }, name: 'F3c the same question' });

// ---------------------------------------------------------------- F3b · the clock leaps seven minutes
shot(AZ_F3_CLK, AZ_F3_C, (ctx, lt, t) => {
    const C = azKC(1), z = 1 + 0.05 * lt, u = easeInOut(clamp((t - 17.6) / 0.22), 2.4), m = 5 + 7 * u;
    ctx.save(); ctx.translate(540, 820); ctx.scale(z, z); ctx.translate(-540, -820);
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, C.wall2], [1, C.wall]]); ctx.fillRect(-100, -100, W + 200, H + 200);
    ctx.save(); ctx.globalAlpha = 0.07; for (let x = -60; x < W + 60; x += 150) { ctx.fillStyle = C.paper; ctx.fillRect(x, -100, 14, H + 200); } ctx.restore();
    ttGrime(ctx, -100, -100, W + 200, H + 200, 0.08, 17, 1.2);
    azBlindLight(ctx, t, 760, 700, 0.2);
    const R = 330, cx = 540, cy = 820;
    azClock(ctx, cx, cy, R, 9, m, { rim: '#8a9096', rimL: '#e8ecee', sec: u > 0 && u < 1 ? null : (t < 17.6 ? 41 : 49) + Math.floor((t - AZ_F3_CLK) / BM.beat) });
    // the leap: a motion trail swept by the minute hand (and a whirl where the second hand spins)
    if (u > 0.01 && u < 0.99) { const a1 = m / 60 * TAU - Math.PI / 2, a0 = (5 + 7 * Math.max(0, u - 0.35)) / 60 * TAU - Math.PI / 2;
        ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = rg(ctx, 0, 0, R * 0.1, R * 0.8, [[0, 'rgba(30,22,16,0.0)'], [0.5, 'rgba(30,22,16,0.22)'], [1, 'rgba(30,22,16,0.05)']]);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R * 0.78, a0, a1); ctx.closePath(); ctx.fill();
        ctx.restore(); }
    ctx.restore();
    // a soft depth of field at the frame's edges
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rg(ctx, 540, 820, 380, 1200, [[0, '#ffffff'], [1, '#8a9098']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: AZ_GR.cool, vig: 0.8, bloom: 0.04, grain: 0.07 }, name: 'F3b the clock leaps' });

// ---------------------------------------------------------------- F3d · the daughter: hurt, swallowed; a patient smile
const AZ_F3_DTR = [[0, { smile: 0.16, cheek: 0.12, browUp: 0.22, browIn: 0.1, lookX: -0.52, lookY: 0.2, yaw: -0.22, roll: -0.03, pitch: 0.02 }],
    [0.16, { smile: 0.0, cheek: 0.0, browUp: 0.4, browIn: 0.3, press: 0.16, lookX: -0.34, lookY: 0.3, yaw: -0.18, pitch: 0.04, roll: -0.05 }],
    [0.42, { press: 0.2, browIn: 0.34, browUp: 0.42, lookX: -0.26, lookY: 0.32, shoulders: 0.25, tear: 0.1 }, { shape: 'settle' }],
    [0.66, { smile: 0.44, cheek: 0.36, shut: 0.9, press: 0.04, browIn: 0.24, browUp: 0.32, lookX: -0.52, lookY: 0.2, pitch: 0.0, roll: -0.08, shoulders: 0.05, tear: 0.14 }, { shape: 'settle' }],
    [0.92, { smile: 0.48, cheek: 0.4, roll: -0.09 }]];
shot(AZ_F3_D, AZ_F3_E, (ctx, lt, t) => {
    const cam = { z: 1.0 + 0.03 * lt, x: 0, y: 0, r: 0 };
    azKitBg(ctx, cam, t, 'f3dbg', 5, 60, 360, 300, 420, 1.3, { depth: 0.35 });
    const ex = azEx(AZ_F3_DTR, lt, [0.13]);
    ex.breath = (ex.breath || 0) + 0.5 * Math.sin(clamp((lt - 0.35) / 0.4) * Math.PI);
    stCU(ctx, cam, { P: AZ_DTR, ex, Lt: AZ_LT.dayL, t: lt + 7, cx: 590, cy: 800, s: 1.9, twist: -0.3, lean: -0.03, armL: null, armR: null, breathK: 1.4 });
    glow(ctx, 0, 520, 720, '#dfe8f4', 0.2);
}, { post: { grade: AZ_GR.cool, vig: 0.86, bloom: 0.05, grain: 0.07 }, name: 'F3d the daughter' });

// ---------------------------------------------------------------- F3e · her finger on the calendar: TUESDAY (tap, tap)
function azPointHand(o) { return Object.assign({ grips: [0.02, 0.86, 0.9, 0.94], tang: 0.55, tcurl: 1.1, skin: AZ_SKIN.dtr, young: true, cuff: AZ_DTR.knit, armLen: 430 }, o); }
shot(AZ_F3_E, AZ_F4, (ctx, lt, t) => {
    const C = azKC(1), z = 1.02 + 0.03 * lt;
    ctx.save(); ctx.translate(540, 800); ctx.scale(z, z); ctx.translate(-540, -800);
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, C.wall2], [1, C.wall]]); ctx.fillRect(-100, -100, W + 200, H + 200); ttGrime(ctx, -100, -100, W + 200, H + 200, 0.08, 23, 1.2);
    azBlindLight(ctx, t, 640, 640, 0.16);
    const cs = 4.3, cx = 520, cy = 720; azCalendar(ctx, cx, cy, cs, { back: '#3a4a5a' });
    // the hand: from the lower right, the index finger reaching to TUESDAY; two taps on the beats (19.846, 20.077)
    const tap = Math.max(...[19.846, 20.077].map(tt => { const d = t - tt; return d < -0.07 || d > 0.12 ? 0 : d < 0 ? easeIn(1 + d / 0.07, 2) : 1 - easeOut(d / 0.12, 2); }));
    const enter = easeOut(clamp(lt / 0.2), 2.5), tgt = [cx - 4, cy - 27 * cs], rot = -0.62, s = 3.1;
    const H0 = azPointHand({ x: 0, y: 0, s: 1, rot: 0, t }), tip = azhTip(H0, 0), back = 46 * (1 - tap);
    const dir = [Math.sin(-rot), Math.cos(-rot)];   // the finger points along -y rotated: the "away" direction is +y rotated
    const ox = tgt[0] - (Math.cos(rot) * tip[0] - Math.sin(rot) * tip[1]) * s + (1 - enter) * 520, oy = tgt[1] - (Math.sin(rot) * tip[0] + Math.cos(rot) * tip[1]) * s + (1 - enter) * 640;
    const ux = -Math.sin(rot), uy = Math.cos(rot);   // hand-local +y (toward the wrist) in the frame
    const ho = azPointHand({ x: ox + ux * back * s * 0.5, y: oy + uy * back * s * 0.5, s, rot, t });
    // the contact: the page dimples under the fingertip; the hand's shadow on the wall
    if (tap > 0.05) { ctx.fillStyle = rg(ctx, tgt[0], tgt[1] + 6, 2, 40, [[0, `rgba(40,30,30,${0.28 * tap})`], [1, 'rgba(40,30,30,0)']]); ctx.beginPath(); ctx.arc(tgt[0], tgt[1] + 6, 40, 0, TAU); ctx.fill(); }
    azHandShadow(ctx, ho, -38 - 30 * (1 - tap), 46 + 30 * (1 - tap), 16 + 10 * (1 - tap), 0.3);
    azHandBack(ctx, ho);
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rg(ctx, 540, 760, 420, 1250, [[0, '#ffffff'], [1, '#8a9098']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: AZ_GR.cool, vig: 0.82, bloom: 0.04, grain: 0.07 }, name: 'F3e the calendar' });

// ---------------------------------------------------------------- F4a · the kettle left on, under the note
shot(AZ_F4, AZ_F4_B, (ctx, lt, t) => {
    const cam = { z: 1.0 + 0.06 * lt, x: 0, y: 0, r: 0 };
    azKitBg(ctx, cam, t, 'f4abg', 4, 960, 960, 600, 880, 2.3, { kettle: false, notes: false, depth: 0.5 });
    layer(ctx, cam, 1, () => {
        // the note on the tiles behind it, sharp: the irony
        azSticky(ctx, 300, 560, 2.1, 'KETTLE\nOFF!', { rot: -0.07, col: '#f7b6c2', fs: 24 });
        // the hob: a dark enamel top, the burner ring glowing; the kettle roaring
        const hy = 1210; ctx.fillStyle = lg(ctx, 0, hy - 30, 0, hy + 120, [[0, '#2a2e34'], [1, '#121418']]); ctx.beginPath(); ctx.moveTo(-60, hy + 120); ctx.lineTo(80, hy - 40); ctx.lineTo(1000, hy - 40); ctx.lineTo(1140, hy + 120); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(80, hy - 40, 920, 4);
        const fl = 0.85 + 0.15 * Math.sin(t * 37) * Math.sin(t * 23);
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 600, hy + 10, 10, 360, [[0, `rgba(255,110,40,${0.75 * fl})`], [0.4, `rgba(255,70,20,${0.3 * fl})`], [1, 'rgba(255,60,20,0)']]); ctx.beginPath(); ctx.ellipse(600, hy + 10, 380, 90, 0, 0, TAU); ctx.fill(); ctx.restore();
        azKettle(ctx, 600, hy, 2.4, t * 1.6, { col: '#6a8aa0', steam: 1, glow: fl });
        // the plume, thick and fast, curling up past the note
        for (let k = 0; k < 18; k++) { const ph = (t * 1.3 + k / 18) % 1, px = 600 + 2.4 * (160 + 50 * ph) + 60 * Math.sin(t * 2.6 + k * 1.9) * ph, py = hy - 2.4 * 130 - 900 * ph, r = 40 + 170 * ph;
            ctx.fillStyle = `rgba(240,244,248,${0.4 * Math.sin(Math.PI * ph)})`; ctx.filter = 'blur(20px)'; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill(); ctx.filter = 'none'; }
    });
    glow(ctx, 600, 1210, 520, '#ff7a3a', 0.18);
}, { post: { grade: AZ_GR.cool, vig: 0.84, bloom: 0.12, grain: 0.07 }, name: 'F4a the kettle' });

// ---------------------------------------------------------------- F4b · from inside the fridge: the keys
function azFridgeKeys(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(30,40,60,0.35)'; ctx.filter = 'blur(6px)'; ctx.beginPath(); ctx.ellipse(10, 14, 150, 16, 0, 0, TAU); ctx.fill(); ctx.filter = 'none';
    // the ring (seen low, an ellipse), two keys and a red fob lying on the glass
    ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(0, 0, 40, 13, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = lg(ctx, -40, -10, 40, 10, [[0, '#f2f4f8'], [0.4, '#8a909a'], [0.7, '#e8ecf2'], [1, '#6a707a']]); ctx.lineWidth = 5; ctx.stroke();
    const key = (ang, L, c0, c1, dx) => { ctx.save(); ctx.translate(dx, 4); ctx.rotate(ang);
        ctx.fillStyle = '#1e1a16'; ctx.beginPath(); ctx.ellipse(0, 0, 30, 15, 0, 0, TAU); ctx.fill(); ctx.fillRect(0, -9, L + 4, 18);
        ctx.fillStyle = lg(ctx, 0, -14, 0, 14, [[0, c0], [0.5, c1], [1, c0]]); ctx.beginPath(); ctx.ellipse(0, 0, 27, 12, 0, 0, TAU); ctx.fill(); ctx.fillRect(0, -6, L, 12);
        ctx.beginPath(); for (let k = 0; k < 5; k++) ctx.rect(L * 0.45 + k * L * 0.1, 5, L * 0.06, 5 + (k % 2) * 4); ctx.fill();
        ctx.fillStyle = '#1e1a16'; ctx.beginPath(); ctx.ellipse(-8, 0, 7, 4, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(6, -5, L * 0.8, 2.5); ctx.restore(); };
    key(0.12, 120, '#b88a2a', '#f2d47a', 30); key(-0.18, 104, '#8a909a', '#eef2f6', 26);
    ctx.save(); ctx.translate(-46, 8); ctx.rotate(-0.3); ctx.fillStyle = '#1e1a16'; ctx.beginPath(); ctx.roundRect(-74, -18, 78, 36, 10); ctx.fill(); ctx.fillStyle = lg(ctx, 0, -16, 0, 16, [[0, '#e04a3a'], [1, '#8a1e18']]); ctx.beginPath(); ctx.roundRect(-71, -15, 72, 30, 8); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 13px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('HOME', -35, 1); ctx.restore();
    // frost: a cold rim and a few droplets
    ctx.fillStyle = 'rgba(230,244,255,0.5)'; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.arc(-120 + k * 38, 18 + (k % 3) * 3, 2.4, 0, TAU); ctx.fill(); }
    ctx.restore();
}
function azMilk(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -70, 0, 70, 0, [[0, '#b8c4d0'], [0.35, '#ffffff'], [0.6, '#eef2f6'], [1, '#9aa6b4']]); ctx.beginPath(); ctx.moveTo(-66, 0); ctx.lineTo(-66, -300); ctx.quadraticCurveTo(-60, -380, -26, -420); ctx.lineTo(-26, -470); ctx.lineTo(26, -470); ctx.lineTo(26, -420); ctx.quadraticCurveTo(60, -380, 66, -300); ctx.lineTo(66, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a6ab0'; ctx.fillRect(-66, -250, 132, 120); ctx.fillStyle = '#fff'; ctx.font = '800 34px Inter'; ctx.textAlign = 'center'; ctx.fillText('MILK', 0, -178);
    ctx.fillStyle = '#2a4a8a'; ctx.fillRect(-28, -490, 56, 26); ctx.restore();
}
const AZ_F4_MOM = [[0, { browUp: 0.24, browIn: 0.1, open: 1.02, lookX: -0.35, lookY: 0.3, yaw: -0.08, pitch: 0.08, roll: 0.02 }],
    [0.2, { lookX: 0.3, lookY: 0.32, yaw: 0.04 }],
    [0.32, { lookX: 0.2, lookY: 0.34, browIn: 0.48, browUp: 0.46, open: 1.08, wide: 0.08, jaw: 0.03, roll: -0.08, pitch: 0.1, yaw: 0.04 }, { shape: 'settle' }],
    [0.69, { browIn: 0.52, browUp: 0.44, roll: -0.1, jaw: 0.025 }]];
shot(AZ_F4_B, AZ_F4_C, (ctx, lt, t) => {
    const door = easeOut(clamp(lt / 0.16), 2.2), cam = { z: 1.0 + 0.04 * lt, x: 0, y: 0, r: 0 };
    // the room beyond (dim), then Mom leaning in, lit by the fridge
    ctx.fillStyle = '#1a1e26'; ctx.fillRect(0, 0, W, H);
    azKitBg(ctx, cam, t, 'f4bbg', 6, 742, 600, 380, 300, 1.1, { depth: 0.3, notes: false });
    ctx.fillStyle = 'rgba(14,18,28,0.55)'; ctx.fillRect(0, 0, W, H);
    const ex = azEx(AZ_F4_MOM, lt, [0.5]);
    stCU(ctx, cam, { P: AZ_MOM, ex, Lt: { x: 0.1, key: '#f2f8ff', amb: '#202838', rim: '#dce8ff', rimK: 0.5, k: 1.0 }, t: lt + 11, cx: 560, cy: 700, s: 1.6, twist: 0.04, lean: 0.06, armL: null, armR: null });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 560, 1200, 40, 1000, [[0, 'rgba(220,236,255,0.32)'], [1, 'rgba(220,236,255,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    // the fridge's own interior frames the picture: the walls, the upper shelf edge, the glass shelf, the crisper
    layer(ctx, cam, 1.15, () => {
        ctx.fillStyle = lg(ctx, 0, 0, 150, 0, [[0, '#d8e2ec'], [1, '#aebccc']]); ctx.beginPath(); ctx.moveTo(-100, -100); ctx.lineTo(120, 120); ctx.lineTo(120, 1300); ctx.lineTo(-100, 1500); ctx.closePath(); ctx.fill();
        ctx.fillStyle = lg(ctx, W, 0, W - 150, 0, [[0, '#c8d4e2'], [1, '#9aaabc']]); ctx.beginPath(); ctx.moveTo(W + 100, -100); ctx.lineTo(W - 120, 120); ctx.lineTo(W - 120, 1300); ctx.lineTo(W + 100, 1500); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(120,140,160,0.35)'; ctx.lineWidth = 4; for (let k = 0; k < 6; k++) { const y = 260 + k * 170; ctx.beginPath(); ctx.moveTo(0, y + 40); ctx.lineTo(120, y); ctx.moveTo(W, y + 40); ctx.lineTo(W - 120, y); ctx.stroke(); }
        ctx.fillStyle = lg(ctx, 0, -100, 0, 140, [[0, '#e8f0f8'], [1, '#c0ccd8']]); ctx.beginPath(); ctx.moveTo(-100, -100); ctx.lineTo(W + 100, -100); ctx.lineTo(W - 120, 120); ctx.lineTo(120, 120); ctx.closePath(); ctx.fill();
        glow(ctx, 230, 60, 260, '#ffffff', 0.9);
        // the upper shelf's front edge (glass), soft jars above it
        ctx.fillStyle = 'rgba(200,230,240,0.55)'; ctx.fillRect(120, 150, W - 240, 18); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(120, 150, W - 240, 3);
        // the glass shelf the keys lie on (its front edge low in the frame), the crisper below
        const sy = 1235; ctx.fillStyle = 'rgba(210,236,244,0.28)'; ctx.beginPath(); ctx.moveTo(120, sy - 120); ctx.lineTo(W - 120, sy - 120); ctx.lineTo(W + 60, sy); ctx.lineTo(-60, sy); ctx.closePath(); ctx.fill();
        ctx.fillStyle = lg(ctx, 0, sy, 0, sy + 34, [[0, 'rgba(190,240,240,0.9)'], [1, 'rgba(90,150,160,0.8)']]); ctx.fillRect(-60, sy, W + 120, 34); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(-60, sy, W + 120, 3);
        ctx.fillStyle = lg(ctx, 0, sy + 34, 0, H, [[0, '#c4d2de'], [1, '#8a98a8']]); ctx.fillRect(-60, sy + 34, W + 120, H);
        ctx.save(); ctx.filter = 'blur(14px)'; for (const [x, y, r, c] of [[200, 1500, 110, '#5a8a3a'], [420, 1540, 90, '#d8742a'], [700, 1510, 120, '#7aa04a'], [900, 1560, 80, '#c84a3a']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); } ctx.restore();
        ctx.fillStyle = 'rgba(235,242,248,0.55)'; ctx.fillRect(-60, sy + 120, W + 120, H);
        // on the shelf: the milk (near, soft), a jar (soft), the keys (sharp)
        ctx.save(); ctx.filter = 'blur(7px)'; azMilk(ctx, 170, sy + 6, 1.6); ctx.fillStyle = lg(ctx, 860, 0, 1060, 0, [[0, 'rgba(160,40,60,0.85)'], [0.5, 'rgba(220,90,110,0.9)'], [1, 'rgba(140,30,50,0.85)']]); ctx.fillRect(850, sy - 300, 210, 300); ctx.fillStyle = '#e8e0d0'; ctx.fillRect(840, sy - 340, 230, 60); ctx.restore();
        azFridgeKeys(ctx, 640, sy - 46, 2.1, t);
    });
    // the door: the dark edge sweeping away as it opens; the light comes on
    if (door < 1) { ctx.fillStyle = `rgba(8,10,14,${0.96})`; ctx.fillRect(W * door * 1.05, 0, W, H); ctx.fillStyle = `rgba(8,10,14,${0.7 * (1 - door)})`; ctx.fillRect(0, 0, W, H); }
}, { post: { grade: 'rgba(120,160,210,0.22)', vig: 0.8, bloom: 0.1, grain: 0.07 }, name: 'F4b the keys in the fridge' });

// ---------------------------------------------------------------- F4c · searching for the glasses on her head
const AZ_F4_GL = [[0, { browIn: 0.4, browUp: 0.3, press: 0.18, lookX: -0.5, lookY: 0.55, yaw: -0.2, pitch: 0.14, roll: -0.04 }],
    [0.3, { lookX: 0.5, lookY: 0.5, yaw: 0.18, roll: 0.05, pitch: 0.12, browIn: 0.46 }, { shape: 'settle' }],
    [0.69, { lookX: 0.3, lookY: 0.2, yaw: 0.1, pitch: 0.04, browIn: 0.5, browUp: 0.38, press: 0.24 }]];
shot(AZ_F4_C, AZ_F4_END, (ctx, lt, t) => {
    const cam = { z: 1.0 + 0.05 * lt, x: 0, y: 0, r: 0 };
    azKitBg(ctx, cam, t, 'f4cbg', 5, 742, 600, 760, 760, 1.25, { depth: 0.35 });
    const ex = azEx(AZ_F4_GL, lt, [0.5]);
    stCU(ctx, cam, { P: AZ_MOM_R, ex, Lt: AZ_LT.day, t: lt + 13, cx: 520, cy: 860, s: 1.7, twist: 0.12, lean: 0.04, armL: null, armR: null });
    // the glint on her readers on the snare fill
    const g = pls([21.69], t, 0.16); if (g > 0.01) { glow(ctx, 470, 470, 120, '#ffffff', 0.7 * g); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = `rgba(255,255,255,${0.8 * g})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(470 - 70 * g, 470); ctx.lineTo(470 + 70 * g, 470); ctx.moveTo(470, 470 - 50 * g); ctx.lineTo(470, 470 + 50 * g); ctx.stroke(); ctx.restore(); }
    glow(ctx, 1080, 600, 700, '#dfe8f4', 0.2);
}, { post: { grade: AZ_GR.cool, vig: 0.86, bloom: 0.06, grain: 0.07 }, name: 'F4c the glasses' });
