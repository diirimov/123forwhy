// ============================================================================
// THE FAMILY THAT COULDN'T SLEEP · shots 26–40 (37.714 – 65.0): the thalamus, the decline, the empty bed, the title.
// ============================================================================
'use strict';
const STABS_C = (BM.events.stab || []).map(e => e.t);
function lastBefore(arr, t) { let l = -1e9; for (const x of arr) if (x <= t) l = x; else break; return l; }

// a hand coming out of a sleeve (no bare forearm): the sleeve runs along the hand's local +y
function sleeveHand(ctx, x, y, s, rot, side, P, Lt, sc, len, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -50, 0, 50, 0, [[0, shade(sc, 0.5)], [0.55, sc], [1, shade(sc, 0.55)]]); ctx.beginPath(); ctx.moveTo(-40, 58); ctx.lineTo(40, 58); ctx.lineTo(52, len); ctx.lineTo(-52, len); ctx.closePath(); ctx.fill();
    if (o.stripe) { ctx.save(); ctx.clip(); ctx.strokeStyle = col(o.stripe, 0.7); ctx.lineWidth = 5; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 20, 58); ctx.lineTo(k * 24, len); ctx.stroke(); } ctx.restore(); }
    ctx.strokeStyle = 'rgba(20,12,10,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40, 58); ctx.lineTo(-52, len); ctx.moveTo(40, 58); ctx.lineTo(52, len); ctx.stroke();
    ctx.fillStyle = shade(sc, 0.3); ctx.beginPath(); ctx.ellipse(0, 62, 44, 12, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ttHand(ctx, x, y, s, rot, side, P.skin, Lt, Object.assign({ arm: false, back: true }, o.hand || {}));
}
// ---------------------------------------------------------------- 26 · THE CT FILMS (37.714 – 39.429)
// Spin section. The lightbox; the neurologist's finger goes to the middle of the brain. On each stab the thalamus
// lights up gold on every slice and the camera punches closer.
shot(37.7143, 39.4286, (ctx, lt, t) => {
    const ns = STABS_C.filter(s => s >= 37.7 && s <= t).length, cam = bc(t, { x: 0, y: -60, z: 1.0 + 0.07 * ns + 0.03 * lt }, { kick: 0.01 });
    layer(ctx, cam, 0.8, () => { ctx.fillStyle = '#141a1c'; ctx.fillRect(-600, -600, 2300, 3200); ffFill(ctx, ffHospTile('#2a3a34'), -600, 1300, 2300, 900, 1); });
    layer(ctx, cam, 1, () => { const hl = clamp(0.25 + 0.25 * ns + 0.6 * evPulse('stab', t, 0.2, 0.5)); ffLightbox(ctx, 540, 760, 1.05, t, { hl }); });
    layer(ctx, cam, 1.25, () => {
        // the neurologist in the left foreground, lit by the lightbox, turning from the films to us
        const ex = Object.assign({}, TT_EX.grave, { lookX: lt < 1.1 ? 0.7 : 0.1, yaw: lt < 1.1 ? 0.45 : 0.15, browIn: 0.6 });
        ttFace(ctx, 280, 1260, 0.85, DOC_A, ex, { x: 0.8, key: '#eef6ff', amb: '#10181c', rim: '#e8f4ff', rimK: 1.2, k: 1 }, t, {});
        const reach = easeOut(clamp(lt / 0.45), 2), fx = lerp(470, 548, reach), fy = lerp(1300, 830, reach);
        sleeveHand(ctx, fx, fy, 0.95, 0.05 + 0.14 * reach, 1, DOC_A, { x: 0.8, key: '#eef6ff', amb: '#10181c', rim: '#e8f4ff', rimK: 1, k: 1 }, '#eef0ec', 900, { hand: { curl: 0.55, spread: 0.0 } });
    });
}, { post: { post: { grade: 'rgba(40,70,90,0.18)' } }, name: 'CT films' });

// ---------------------------------------------------------------- 27 · THE GATE OF SLEEP (39.429 – 41.143)
// The Neapolitan turn: inside the glass head, the brain; at its centre the thalamus glows gold and sends light to the
// whole cortex. The camera tilts slowly around it.
shot(39.4286, 41.1429, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: -40, z: 0.98 + 0.1 * easeInOut(lt / 1.71, 2), r: -0.06 + 0.08 * lt / 1.71 }, { kick: 0.008 });
    ffBrain(ctx, t, cam, { k: 0, hl: 0.7 + 0.3 * smooth(lt / 0.6) });
}, { post: { post: { grade: 'rgba(30,30,90,0.16)' } }, name: 'the thalamus' });

// ---------------------------------------------------------------- 28 · THE MISFOLDED PROTEIN (41.143 – 42.857)
// Red, wrongly folded chains crawl in from all sides and multiply on the kicks; closer and closer to the gold.
shot(41.1429, 42.8571, (ctx, lt, t) => {
    const u = lt / 1.71, cam = bc(t, { x: -40 * u, y: -20 + 60 * u, z: 1.15 + 0.45 * easeInOut(u, 2) }, { kick: 0.016 });
    ffBrain(ctx, t, cam, { k: 0.35 * u, pr: 0.15 + 0.85 * u });
}, { post: { post: { grade: 'rgba(90,20,30,0.16)' } }, name: 'prions' });

// ---------------------------------------------------------------- 29 · THE GATE GOES DARK (42.857 – 44.357)
// The thalamus fills with holes and its light drains; the pathways to the cortex go out one by one. The driver then
// freezes on the kick-drop (44.357).
shot(42.8571, 44.5714, (ctx, lt, t) => {
    const u = clamp(lt / 1.5), cam = bc(t, { x: -60, y: 40, z: 1.75 + 0.35 * easeIn(u, 2) }, { kick: 0.012 });
    ffBrain(ctx, t, cam, { k: 0.35 + 0.65 * easeInOut(u, 2), pr: 1 });
    ctx.save(); ctx.fillStyle = `rgba(0,0,0,${0.35 * easeIn(u, 2)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { post: { grade: 'rgba(60,20,40,0.2)' } }, name: 'gate goes dark' });

// ---------------------------------------------------------------- 30 · THE WARD (44.571 – 46.286)
// The final hook returns. Months later: he lies gaunt in the hospital bed, eyes still open, trembling; his wife sits
// beside him and holds his hand. The monitor's line beats with the kick.
function wardPatient(ctx, t, u, o = {}) {
    const ex = ffIll(u, t, { dart: 0.5 }); Object.assign(ex, o.ex || {});
    ttFace(ctx, o.x ?? 540, o.y ?? 1110, o.s ?? 0.62, FATHER, ex, o.Lt || LT_HOSP, t, {});
    ctx.fillStyle = lg(ctx, 0, 1260, 0, 1920, [[0, '#d8e0dc'], [1, '#8a9490']]); ctx.beginPath(); ctx.moveTo(60, 1360); ctx.quadraticCurveTo(540, 1290 + (o.blanket ?? 0), 1020, 1360); ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,100,96,0.4)'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(200 + k * 160, 1380); ctx.quadraticCurveTo(240 + k * 150, 1600, 180 + k * 170, 1920); ctx.stroke(); }
}
shot(44.5714, 46.2857, (ctx, lt, t) => {
    const cam = bc(t, { x: 40 - 30 * lt, y: 40, z: 1.08 + 0.04 * lt }, { kick: 0.012 });
    ffWard(ctx, t, cam, { hr: 124 });
    layer(ctx, cam, 1, () => { wardPatient(ctx, t, 0.82, { ex: { lookX: 0.45, wide: 0.2, yaw: 0.12 }, x: 470, y: 1060 });
        // his hand out on the blanket; hers over it
        const tr = tremor(t, 1, 3); sleeveHand(ctx, 640 + tr.x * 2, 1230 + tr.y * 2, 0.8, 0.95, 1, FATHER, LT_HOSP, '#d4dae4', 380, { stripe: '#3e5486', hand: { curl: 0.4, wiggle: [0.1 * Math.sin(t * 31), 0.08 * Math.sin(t * 27), 0.06 * Math.sin(t * 35), 0.08 * Math.sin(t * 23)] } });
    });
    layer(ctx, cam, 1.18, () => { const ex = ttMix(TT_EX.grief, TT_EX.neutral, 0.4); ex.lookX = -0.5; ex.yaw = -0.3; ex.tear = 0.4;
        ttFace(ctx, 900, 1010, 0.72, MOTHER, ex, LT_HOSP, t, {});
        sleeveHand(ctx, 700, 1215, 0.85, -0.95, -1, MOTHER, LT_HOSP, '#7e3040', 520, { hand: { curl: 0.45 } }); });
}, { post: { post: { grade: 'rgba(40,80,80,0.16)' } }, name: 'the ward' });

// ---------------------------------------------------------------- 31 · HE TRIES TO STAND (46.286 – 48.0)
// He pulls himself up on the rail; his arms shake; on the clap he gives way and falls back. The young doctor catches
// his shoulder.
shot(46.2857, 48.0, (ctx, lt, t) => {
    const up = smooth(span(lt, 0.05, 0.7)) * (1 - easeIn(clamp((lt - 1.05) / 0.25), 2)), cam = bc(t, { x: 0, y: 80, z: 1.25 }, { kick: 0.01 });
    const shake = tremor(t, 0.6 + 2.4 * up, 8);
    ffWard(ctx, t, cam, { hr: 140 });
    layer(ctx, cam, 1, () => {
        const ex = ffIll(0.85, t, { dart: 0.3 }); ex.strain = 0.6 * up; ex.clench = 0.5 * up; ex.browIn = clamp(ex.browIn + 0.5 * up); ex.jaw = lt > 1.1 ? 0.25 : 0.05; ex.yaw = -0.1; ex.lookY = -0.1;
        wardPatient(ctx, t, 0.85, { ex, y: 1110 - 220 * up + shake.y * 3, x: 540 + shake.x * 3, s: 0.66, blanket: 30 * up });
        // both hands gripping the rails, shaking
        sleeveHand(ctx, 250 + shake.x * 4, 1290 - 60 * up, 0.8, -0.6, -1, FATHER, LT_HOSP, '#d4dae4', 330, { stripe: '#3e5486', hand: { curl: 0.85 } });
        sleeveHand(ctx, 830 - shake.x * 4, 1290 - 60 * up, 0.8, 0.6, 1, FATHER, LT_HOSP, '#d4dae4', 330, { stripe: '#3e5486', hand: { curl: 0.85 } });
    });
    layer(ctx, cam, 1.15, () => { const k = smooth(span(lt, 0.9, 1.3)); if (k <= 0) return; const ex = Object.assign({}, TT_EX.unease, { lookX: -0.6, yaw: -0.35, browIn: 0.6 });
        ttFace(ctx, lerp(1250, 980, k), 1200, 0.95, DOC_B, ex, LT_HOSP, t, {});
        sleeveHand(ctx, lerp(1000, 720, k), 1060 - 160 * up, 0.85, -1.9, -1, DOC_B, LT_HOSP, '#eef0ec', 480, { hand: { curl: 0.45 } }); });
}, { post: { post: { grade: 'rgba(40,80,80,0.16)' }, breathe: 0.6 }, name: 'tries to stand' });

// ---------------------------------------------------------------- 32 · DISTANT EYES (48.0 – 49.714)
// Extreme close-up: pinpoint pupils, heavy lids that never close. Behind him, out of focus, his wife lowers her face.
shot(48.0, 49.7143, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: 0, z: 1.0 + 0.06 * lt }, { head: 0.012 });
    soft(ctx, 'wardB', 10, c => ffWard(c, t, { x: 0, y: -200, z: 1.6, r: 0 }, { hr: 132 }));
    layer(ctx, cam, 0.9, () => { const ex = ttMix(TT_EX.grief, TT_EX.neutral, 0.2); ex.lookY = lerp(0, 0.5, smooth(span(lt, 0.6, 1.2))); ex.tear = 0.7; ex.yaw = 0.2;
        ctx.save(); ctx.filter = 'blur(6px)'; ttFace(ctx, 860, 820, 0.9, MOTHER, ex, LT_HOSP, t, {}); ctx.filter = 'none'; ctx.restore(); });
    layer(ctx, cam, 1, () => { const ex = ffIll(0.95, t, { dart: 0.15 }); ex.lookX = -0.12; ex.lookY = 0.05; ex.wide = 0; ex.yaw = 0.12; ex.roll = 0.05;
        ttFace(ctx, 430, 980, 1.9, FATHER, ex, LT_HOSP, t, { bust: false }); sweatDrop(ctx, 430, 980, 1.9, t, 48.3, 1, 0.8); });
}, { post: { post: { grade: 'rgba(40,70,80,0.18)' } }, name: 'distant eyes' });

// ---------------------------------------------------------------- 33 · THE DOCTORS CAN ONLY WATCH (49.714 – 51.429)
// From behind the doctors at the foot of the bed: his wife and daughter on the far side; the wall clock races.
shot(49.7143, 51.4286, (ctx, lt, t) => {
    const cam = bc(t, { x: -30 + 40 * lt, y: 60, z: 1.0 }, { kick: 0.01 });
    ffWard(ctx, t, cam, { m: (t * 700) % 60, h: (t * 58) % 12, hr: 118, night: 1 });
    layer(ctx, cam, 1, () => {
        wardPatient(ctx, t, 0.9, { ex: { lookX: 0, wide: 0 }, s: 0.55, y: 1110 });
        ttFace(ctx, 820, 1010, 0.5, MOTHER, Object.assign(ttMix(TT_EX.grief, TT_EX.neutral, 0.3), { lookX: -0.6, lookY: 0.3, yaw: -0.3, tear: 0.5 }), LT_HOSP, t, {});
        ttFace(ctx, 960, 1060, 0.46, DAUGHTER, Object.assign(ttMix(TT_EX.fear, TT_EX.grief, 0.5), { lookX: -0.7, yaw: -0.4 }), LT_HOSP, t, {});
    });
    layer(ctx, cam, 1.3, () => { // the doctors' shoulders and heads, from behind, dark against the bed
        for (const [x, P, s] of [[200, DOC_A, 1.05], [880, DOC_B, 1.0]]) { ctx.fillStyle = '#e8ecea'; ctx.beginPath(); ctx.ellipse(x, 1820, 300 * s, 240 * s, 0, Math.PI, TAU); ctx.fill();
            ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(x + 60, 1840, 260 * s, 220 * s, 0, Math.PI, TAU); ctx.fill();
            ctx.fillStyle = P.hairCol; ctx.beginPath(); ctx.ellipse(x, 1560, 105 * s, 125 * s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = col(tint(P.hairCol, 0.4), 0.4); ctx.beginPath(); ctx.ellipse(x - 30, 1510, 50 * s, 60 * s, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = shade(P.skin.base, 0.3); ellipse(ctx, x - 100 * s, 1580, 16 * s, 30 * s); ctx.fill(); }
    });
}, { post: { post: { grade: 'rgba(30,60,80,0.2)' } }, name: 'doctors watch' });

// ---------------------------------------------------------------- 34 · THE MONTHS ON HIS FACE (51.429 – 53.143)
// Hook x2: on each head note the same portrait, later in the illness: rested → hollow → gaunt, eyes always open.
shot(51.4286, 53.1429, (ctx, lt, t) => {
    const hs = HEADS.filter(h => h >= 51.4 && h <= t).length, u = clamp(0.15 + hs * 0.14, 0, 1), pop = Math.exp(-(t - (lastBefore(HEADS, t))) / 0.12);
    const cam = bc(t, { x: 0, y: 0, z: 1.0 + 0.04 * lt + 0.03 * pop }, { head: 0 });
    layer(ctx, cam, 0.8, () => { ctx.fillStyle = '#0a0c10'; ctx.fillRect(-600, -600, 2300, 3200); glow(ctx, 540, 860, 800, mix('#ffc27a', '#7a9aff', u), 0.3); });
    layer(ctx, cam, 1, () => { const ex = ffIll(u, t, { dart: 0 }); ex.lookX = 0; ex.lookY = 0; ex.wide = 0.1;
        ttFace(ctx, 540, 900, 1.5, u < 0.5 ? FATHER_DAY : FATHER, ex, { x: -0.5, key: mix('#ffc27a', '#cfe0ff', u), amb: '#0a0a10', rim: '#a9bcff', rimK: 1, k: 1 }, t, {}); });
    flash(ctx, 0.25 * pop, '255,255,255');
}, { post: { post: { grade: 'rgba(40,40,60,0.15)' } }, name: 'months montage' });

// ---------------------------------------------------------------- 35 · HER HAND IN HIS (53.143 – 54.857)
// From above: his thin hand on the sheet, trembling; his daughter's hand closes over it and holds still.
shot(53.1429, 54.8571, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: 0, z: 1.05 + 0.08 * lt, r: 0.05 }, { kick: 0.008 });
    layer(ctx, cam, 0.9, () => { ctx.fillStyle = lg(ctx, 0, 0, 1080, 1920, [[0, '#e8ece6'], [1, '#a8b0aa']]); ctx.fillRect(-400, -400, 1900, 2800);
        ctx.strokeStyle = 'rgba(120,130,126,0.35)'; ctx.lineWidth = 6; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(-200 + k * 220, -200); ctx.bezierCurveTo(k * 200, 600, 100 + k * 180, 1200, -100 + k * 230, 2200); ctx.stroke(); }
        ffSlats(ctx, -200, -200, 1400, 2200, 900, 7, '#fff4e0', 0.12, 0.3); });
    layer(ctx, cam, 1, () => {
        const hold = smooth(span(lt, 0.4, 0.9)), tr = tremor(t, 1.2 * (1 - 0.8 * hold), 4);
        sleeveHand(ctx, 500 + tr.x * 3, 900 + tr.y * 3, 1.5, 0.55 + tr.r * 3, 1, FATHER, LT_DAY, '#d4dae4', 1300, { stripe: '#3e5486', hand: { curl: 0.35, spread: 0.1, wiggle: [0.1 * Math.sin(t * 31) * (1 - hold), 0.08 * Math.sin(t * 27) * (1 - hold), 0, 0] } });
        sleeveHand(ctx, lerp(920, 580, easeOut(hold, 2)), lerp(560, 860, easeOut(hold, 2)), 1.4, lerp(-2.2, -2.45, hold), -1, DAUGHTER, LT_DAY, '#3a5a8a', 1300, { hand: { curl: 0.3 + 0.35 * hold, spread: 0.05 } });
    });
}, { post: { post: { grade: 'rgba(80,70,50,0.12)' } }, name: 'hands held' });

// ---------------------------------------------------------------- 36 · THE EMPTY BED (54.857 – 56.571)
// The climax: the bedroom at home, the same moon slats — and his side of the bed empty, the pillow still dented. The
// camera pushes in; on the last kick of the phrase the lamp clicks off.
shot(54.8571, 56.5714, (ctx, lt, t) => {
    const cam = bc(t, { x: -120 + 30 * lt, y: 40, z: 1.08 + 0.12 * easeInOut(lt / 1.71, 2) }, { kick: 0.01 });
    const off = t >= 56.143 ? 1 : 0;
    ffBedroomBack(ctx, t, cam, { light: off ? 'moon' : 'lamp', dark: 0.35 + 0.2 * off }); ffBedHead(ctx, t, cam, { light: off ? 'moon' : 'lamp', clockS: 1.2 });
    layer(ctx, cam, 1, () => { ffSleeper(ctx, t, 745, 1175, 0.85);
        ctx.fillStyle = 'rgba(40,30,30,0.2)'; ctx.beginPath(); ctx.ellipse(350, 1180, 150, 40, -0.05, 0, TAU); ctx.fill(); });
    ffDuvet(ctx, t, cam, { light: off ? 'moon' : 'lamp', top: 1330 });
    if (off) { ctx.save(); ctx.fillStyle = `rgba(0,0,10,${0.35 * Math.exp(-(t - 56.143) / 0.3) + 0.15})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { post: { grade: 'rgba(40,40,90,0.2)' } }, name: 'empty bed' });

// ---------------------------------------------------------------- 37 · THE CLOCK IN THE DARK (56.571 – 58.286)
shot(56.5714, 58.2857, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: 0, z: 1.0 + 0.1 * lt, r: 0.02 }, { kick: 0.01 });
    layer(ctx, cam, 0.7, () => { ctx.fillStyle = '#030408'; ctx.fillRect(-600, -600, 2300, 3200); ffSlats(ctx, -200, -200, 1400, 2200, 900, 9, '#a9bcff', 0.06, 0.35); });
    layer(ctx, cam, 0.85, () => { ctx.save(); ctx.filter = 'blur(8px)'; ctx.globalAlpha = 0.5; familyPhoto(ctx, 860, 700, 1.0, t); ctx.restore(); });
    layer(ctx, cam, 1, () => { const sec = (t - 56.5) * 60 / 1.0; glow(ctx, 520, 960, 520, '#7aff9a', 0.14); ffAlarmClock(ctx, 520, 960, 2.3, 4, 12 + (t - 56.5) * 0.2, t, { glow: true, Lt: LT_MOON, sec: (sec * 1) % 60 }); });
}, { post: { post: { grade: 'rgba(30,40,90,0.22)' } }, name: 'clock in the dark' });

// ---------------------------------------------------------------- 38 · HIS PORTRAIT ON THE WALL (58.286 – 60.0)
// The tag: the family wall again, and a new frame below the others: him, 1984, eyes open. The lamp fades.
shot(58.2857, 60.0, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: lerp(260, 520, easeInOut(lt / 1.71, 2)), z: 1.05 + 0.15 * lt }, { kick: 0.008 });
    drawWall(ctx, t, cam, [1, 1, 1, 1, 1], { since: [9, 9, 9, 9, 9], lamp: 1 - 0.6 * smooth(lt / 1.71) });
    layer(ctx, cam, 1, () => { const x = 830, y = 1600, w = 250, h = 310, a = smooth(span(lt, 0, 0.3));
        ctx.save(); ctx.globalAlpha = a; ffFrame(ctx, x, y, w, h, { fw: 20, frame: '#2a2420', paint: (c, cx, cy, ww, hh) => ffPortrait(c, cx, cy, ww, hh, FATHER_DAY, Object.assign(ffIll(0.4, 3), { lookX: -0.15, wide: 0.2 }), t, { key: 'him', style: 'color' }) });
        ctx.fillStyle = '#d8c8a0'; ctx.font = '700 22px Cinzel'; ctx.textAlign = 'center'; ctx.fillText('1984', x, y + h / 2 + 50); ctx.restore(); });
    ctx.save(); ctx.fillStyle = `rgba(0,0,0,${0.45 * smooth(lt / 1.71)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { post: { grade: 'rgba(60,50,40,0.2)' } }, name: 'his portrait' });

// ---------------------------------------------------------------- 39 · THE PHOTO BY THE BED (60.0 – 61.714)
// The family photo on the nightstand beside the clock; the room light dies away to the moon.
shot(60.0, 61.7143, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: 0, z: 1.1 + 0.08 * lt }, { kick: 0.006 }), f = smooth(lt / 1.71);
    layer(ctx, cam, 0.8, () => { ctx.fillStyle = '#0a0a12'; ctx.fillRect(-600, -600, 2300, 3200); ffFill(ctx, ffDamask('#3a3428', '#2a2620'), -600, -600, 2300, 1900, 1.2);
        ffSlats(ctx, -200, -200, 1400, 2200, 900, 9, '#a9bcff', 0.1, 0.35); });
    layer(ctx, cam, 1, () => { ctx.fillStyle = lg(ctx, 0, 1300, 0, 1920, [[0, '#4a2e1c'], [1, '#22140c']]); ctx.fillRect(-300, 1300, 1700, 900);
        ctx.fillStyle = 'rgba(255,220,170,0.25)'; ctx.fillRect(-300, 1300, 1700, 8);
        familyPhoto(ctx, 560, 1000, 1.55, t, { rot: -0.03 });
        ffAlarmClock(ctx, 180, 1200, 1.0, 4, 30, t, { glow: true, Lt: LT_MOON });
        glow(ctx, 560, 950, 700, '#ffc27a', 0.3 * (1 - f)); });
    ctx.save(); ctx.fillStyle = `rgba(2,3,10,${0.55 * f})`; ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { post: { grade: 'rgba(40,40,80,0.2)' } }, name: 'photo by the bed' });

// ---------------------------------------------------------------- 40 · TITLE (61.714 – 65.0)
// In the dark, his eyes open (the frame 0 image, very dim) and the clock's green glow; the title slams in on the three
// tutti hits (driver), the subtitle on the final hit; the last second fades toward the pillow shot that opens the film.
shot(61.7143, 65.0, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: 0, z: 1.15 - 0.05 * lt / 3.3 }, { kick: 0.006 }), end = smooth(span(t, 64.0, 65.0));
    ffPillow(ctx, t, cam, { hx: 540, hy: 760, slide: t * 40, slatA: 0.2, duvetY: 1640, night: 0.8 - 0.25 * end, bars: 0.4, glowC: '#7aff9a', glowX: 900, glowY: 300, people: c => layer(c, cam, 1, () => {
        const ex = hookEx(0.02 + end * 0.0); ex.lookX = 0; ttFace(c, 540, 760, 2.25, FATHER, ex, LT_MOON, t, {}); }) });
    ctx.save(); ctx.fillStyle = `rgba(0,0,6,${0.62 * (1 - end)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { post: { grade: 'rgba(30,40,110,0.28)' } }, name: 'title' });
