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
// V2: a dark reading room, the lightbox the only light. A 1984 CT film (TC encefalo), six real-looking axial slices.
// On the first stab the neurologist's red grease pencil circles the thalamus (no floating arm any more); on every
// stab the thalami light up gold and the camera punches closer. He turns from the film to us, the lightbox glowing
// in his glasses.
shot(37.7143, 39.4286, (ctx, lt, t) => {
    const ns = STABS_C.filter(s => s >= 37.7 && s <= t).length, cam = bc(t, { x: 0, y: -40, z: 1.0 + 0.06 * ns + 0.03 * lt }, { kick: 0.01 });
    const s1 = STABS_C.find(s => s >= 37.7) ?? 38.0;
    layer(ctx, cam, 0.75, () => { ctx.fillStyle = '#0a0e12'; ctx.fillRect(-600, -600, 2300, 3200);
        ctx.fillStyle = lg(ctx, 0, 1150, 0, 1700, [[0, '#1c2a2a'], [1, '#080c0e']]); ctx.fillRect(-600, 1150, 2300, 1400);
        glow(ctx, 540, 760, 1200, '#9ac8ff', 0.28); glow(ctx, 540, 1250, 700, '#bfe0ff', 0.12);
        // the light's reflection on the desk below the box
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, 1150, 0, 1400, [[0, 'rgba(180,215,255,0.25)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(60, 1150, 960, 260); ctx.restore(); });
    layer(ctx, cam, 1, () => { const hl = clamp(0.2 + 0.22 * ns + 0.55 * evPulse('stab', t, 0.2, 0.5)); ffLightbox2(ctx, 540, 740, 1.02, t, { hl, circle: clamp((t - s1 + 0.05) / 0.32) }); });
    { const dr = drift(t, 8, 4); ctx.save(); ctx.translate(dr.x, dr.y);
        const turn = smooth(span(lt, 1.0, 1.3)), ex = Object.assign({}, TT_EX.grave, { lookX: lerp(0.7, 0.05, turn), yaw: lerp(0.5, 0.12, turn), browIn: 0.6, lookY: lerp(-0.15, 0, turn) });
        const L = { x: 0.85, key: '#eef6ff', amb: '#0a1014', rim: '#dff0ff', rimK: 1.3, k: 1 };
        ctx.save(); ctx.filter = 'blur(1.2px)'; ttFace(ctx, 230, 1600, 0.9, DOC_A, ex, L, t, {}); ctx.restore();
        // the lightbox reflected in his lenses
        for (const sd of [-1, 1]) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(200,230,255,${0.28 - 0.12 * turn})`; ctx.fillRect(230 + sd * 34 * 0.9 - 16 + 20 * ex.yaw, 1600 - 30, 22, 14); ctx.restore(); }
    ctx.restore(); }
}, { post: { post: { grade: 'rgba(30,60,90,0.2)' } }, name: 'CT films' });

// ---------------------------------------------------------------- 27 · THE GATE OF SLEEP (39.429 – 41.143)
// The Neapolitan turn: inside the glass head, the brain; at its centre the thalamus glows gold and sends light to the
// whole cortex. The camera tilts slowly around it.
shot(39.4286, 41.1429, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: -40, z: 0.98 + 0.1 * easeInOut(lt / 1.71, 2), r: -0.06 + 0.08 * lt / 1.71 }, { kick: 0.008 });
    ffBrain2(ctx, t, cam, { k: 0, hl: 0.7 + 0.3 * smooth(lt / 0.6), label: smooth(span(lt, 0.25, 0.6)) });
}, { post: { post: { grade: 'rgba(30,30,90,0.16)' } }, name: 'the thalamus' });

// ---------------------------------------------------------------- 28 · THE MISFOLDED PROTEIN (41.143 – 42.857)
// Red, wrongly folded chains crawl in from all sides and multiply on the kicks; closer and closer to the gold.
shot(41.1429, 42.8571, (ctx, lt, t) => {
    const u = lt / 1.71, cam = bc(t, { x: -40 * u, y: -20 + 60 * u, z: 1.15 + 0.45 * easeInOut(u, 2) }, { kick: 0.016 });
    ffBrain2(ctx, t, cam, { k: 0.35 * u, pr: 0.15 + 0.85 * u });
}, { post: { post: { grade: 'rgba(90,20,30,0.16)' } }, name: 'prions' });

// ---------------------------------------------------------------- 29 · THE GATE GOES DARK (42.857 – 44.357)
// The thalamus fills with holes and its light drains; the pathways to the cortex go out one by one. The driver then
// freezes on the kick-drop (44.357).
shot(42.8571, 44.5714, (ctx, lt, t) => {
    const u = clamp(lt / 1.5), cam = bc(t, { x: -60, y: 40, z: 1.75 + 0.35 * easeIn(u, 2) }, { kick: 0.012 });
    ffBrain2(ctx, t, cam, { k: 0.35 + 0.65 * easeInOut(u, 2), pr: 1, hud: 0.5 });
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
        // V2: no detached hands (the user saw hands flying); the closeness is in her lean toward him
    });
    layer(ctx, cam, 1.18, () => { const ex = ttMix(TT_EX.grief, TT_EX.neutral, 0.4); ex.lookX = -0.5; ex.yaw = -0.3; ex.tear = 0.4;
        ex.roll = -0.12; ctx.save(); ctx.translate(880, 1700); ctx.rotate(-0.06); ctx.translate(-880, -1700); ttFace(ctx, 870, 1020, 0.72, MOTHER, ex, LT_HOSP, t, {}); ctx.restore(); });
}, { post: { post: { grade: 'rgba(40,80,80,0.16)' } }, name: 'the ward' });

// ---------------------------------------------------------------- 31 · HE TRIES TO STAND (46.286 – 48.0)
// V2 (user: "the hands fly around"): no detached hands any more. He heaves his whole upper body off the pillow — the
// shoulders hunch, the neck cords stand out, the face strains — he holds for a moment, shaking, and on the clap he
// gives way and drops back into the pillow (it gives under him). The young doctor leans in from the right, alarmed.
// The chrome side rail runs across the foreground.
shot(46.2857, 48.0, (ctx, lt, t) => {
    const up = smooth(span(lt, 0.05, 0.7)) * (1 - easeIn(clamp((lt - 1.05) / 0.22), 2)), cam = bc(t, { x: 0, y: 80, z: 1.22 }, { kick: 0.01 });
    const drop = lt > 1.27 ? Math.exp(-(lt - 1.27) / 0.12) * Math.sin((lt - 1.27) * 30) : 0;
    const shake = tremor(t, 0.6 + 2.4 * up, 8);
    ffWard(ctx, t, cam, { hr: 140 });
    layer(ctx, cam, 1, () => {
        const ex = ffIll(0.85, t, { dart: 0.3 }); ex.strain = 0.7 * up; ex.clench = 0.6 * up; ex.neck = 0.9 * up; ex.shoulders = 0.7 * up; ex.browIn = clamp(ex.browIn + 0.5 * up); ex.jaw = lt > 1.1 ? 0.3 : 0.05; ex.yaw = -0.1; ex.lookY = -0.15 * up;
        wardPatient(ctx, t, 0.85, { ex, y: 1110 - 200 * up + shake.y * 3 + 14 * drop, x: 540 + shake.x * 3, s: 0.66, blanket: 30 * up });
    });
    layer(ctx, cam, 1.08, () => { // the bed's side rail, chrome, across the foreground
        ctx.strokeStyle = lg(ctx, 0, 1430, 0, 1470, [[0, '#f0f4f4'], [0.5, '#9aa2a4'], [1, '#4a5052']]); ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-60, 1450); ctx.lineTo(1140, 1450); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-60, 1442); ctx.lineTo(1140, 1442); ctx.stroke();
        ctx.fillStyle = '#7a8284'; for (const x of [160, 920]) { ctx.fillRect(x - 10, 1450, 20, 600); } });
    layer(ctx, cam, 1.15, () => { const k = smooth(span(lt, 0.85, 1.25)); if (k <= 0) return; const ex = Object.assign({}, TT_EX.unease, { lookX: -0.6, yaw: -0.35, browIn: 0.7, browUp: 0.5 + 0.3 * smooth(span(lt, 1.2, 1.35)), jaw: 0.12 * smooth(span(lt, 1.2, 1.35)) });
        ttFace(ctx, lerp(1250, 960, k), 1180 + 20 * k, 0.95, DOC_B, ex, LT_HOSP, t, {}); });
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
// V2 (user: "unclear what is happening, what bed is this"): the same bedroom as the opening, so it reads at once: his
// wife sits up alone in their bed, in the lamp light, and looks at his side — his pillow is empty, his striped pyjamas
// lie folded on it. On his nightstand, in front of the lamp, his photograph with a black mourning ribbon and a votive
// candle. The camera pushes in on her; on the last kick of the phrase the lamp clicks off and only the candle and the
// moon are left.
function ffPyjamaFolded(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.04);
    ctx.fillStyle = 'rgba(40,30,40,0.25)'; ellipse(ctx, 6, 46, 170, 26); ctx.fill();
    for (const [dy, w] of [[20, 300], [-18, 290]]) { ctx.fillStyle = lg(ctx, 0, dy - 30, 0, dy + 30, [[0, '#e4e8ee'], [1, '#a8b0bc']]); ctx.beginPath(); ctx.roundRect(-w / 2, dy - 26, w, 52, 14); ctx.fill();
        ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(62,84,134,0.75)'; ctx.lineWidth = 6; for (let k = -8; k <= 8; k++) { ctx.beginPath(); ctx.moveTo(k * 20, dy - 30); ctx.lineTo(k * 20 + 4, dy + 30); ctx.stroke(); } ctx.restore();
        ctx.strokeStyle = 'rgba(40,40,60,0.45)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(-w / 2, dy - 26, w, 52, 14); ctx.stroke(); }
    // the collar and a button on the top fold
    ctx.fillStyle = '#eef0f4'; ctx.beginPath(); ctx.moveTo(-40, -44); ctx.lineTo(0, -10); ctx.lineTo(40, -44); ctx.lineTo(24, -44); ctx.lineTo(0, -24); ctx.lineTo(-24, -44); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(40,40,60,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#d8d0c0'; ellipse(ctx, 0, 6, 5, 5); ctx.fill();
    ctx.restore();
}
function ffMemorial(ctx, x, y, s, t, lampK) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // the photograph in a standing silver frame, a black ribbon across its corner
    ctx.save(); ctx.rotate(0.05); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-92, -110, 196, 240);
    ctx.fillStyle = lg(ctx, -100, 0, 100, 0, [[0, '#6a6a70'], [0.45, '#d8d8dc'], [1, '#5a5a60']]); ctx.fillRect(-100, -120, 200, 240);
    ctx.fillStyle = '#a49a88'; ctx.fillRect(-80, -100, 160, 200);
    ctx.save(); ctx.beginPath(); ctx.rect(-80, -100, 160, 200); ctx.clip(); ctx.filter = 'sepia(0.55) contrast(0.95)';
    ttFace(ctx, 0, -10, 0.36, FATHER_DAY, Object.assign({}, TT_EX.content, { lookX: 0 }), LT_DAY, 5, { small: true }); ctx.filter = 'none'; ctx.restore();
    ctx.fillStyle = '#0c0a0c'; ctx.beginPath(); ctx.moveTo(30, -120); ctx.lineTo(100, -120); ctx.lineTo(100, -50); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(-80, -100); ctx.lineTo(10, -100); ctx.lineTo(-80, 30); ctx.fill(); ctx.restore();
    // the votive candle in a red glass, its flame flickering (deterministic)
    const fx = -150, fy = 70, fl = 0.85 + 0.15 * fbm(t * 6, 9);
    ctx.fillStyle = 'rgba(160,30,30,0.85)'; ctx.beginPath(); ctx.roundRect(fx - 28, fy, 56, 70, 8); ctx.fill(); ctx.fillStyle = 'rgba(255,140,90,0.35)'; ctx.fillRect(fx - 20, fy + 6, 10, 56);
    ctx.fillStyle = `rgba(255,236,170,${fl})`; ctx.beginPath(); ctx.moveTo(fx, fy - 40 * fl); ctx.quadraticCurveTo(fx + 12, fy - 10, fx, fy + 4); ctx.quadraticCurveTo(fx - 12, fy - 10, fx, fy - 40 * fl); ctx.fill();
    glow(ctx, fx, fy - 14, 160, '#ffb060', 0.6 * fl); glow(ctx, fx, fy + 30, 90, '#ff5a3a', 0.3);
    ctx.restore();
}
shot(54.8571, 56.5714, (ctx, lt, t) => {
    const off = t >= 56.143 ? 1 : 0, u = easeInOut(lt / 1.71, 2);
    const cam = bc(t, { x: -70 - 30 * u, y: 20, z: 1.04 + 0.12 * u }, { kick: 0.008 });
    const light = off ? 'moon' : 'lamp';
    ffBedroomBack(ctx, t, cam, { light, dark: 0.3 + 0.25 * off }); ffBedHead(ctx, t, cam, { light, clockS: 0.52 });
    layer(ctx, cam, 1, () => {
        ffPyjamaFolded(ctx, 355, 1150, 0.82);
        ffMemorial(ctx, 130, 1000, 0.74, t, off ? 0 : 1);
        // she sits up on her side and looks across at his empty pillow
        const look = smooth(span(lt, 0.2, 0.6)), ex = ttMix(TT_EX.grief, TT_EX.neutral, 0.25); ex.lookX = -0.55 * look - 0.1; ex.yaw = -0.28 * look; ex.lookY = 0.25 * look; ex.tear = 0.5; ex.roll = -0.05 * look;
        ttFace(ctx, 760, 1030, 0.6, MOTHER, ex, off ? LT_MOON : LT_LAMP, t, {});
    });
    ffDuvet(ctx, t, cam, { light, top: 1330 });
    if (off) { ctx.save(); ctx.fillStyle = `rgba(0,0,10,${0.35 * Math.exp(-(t - 56.143) / 0.3) + 0.15})`; ctx.fillRect(0, 0, W, H); ctx.restore();
        layer(ctx, cam, 1, () => glow(ctx, 130 - 150 * 0.74, 1000 + 56 * 0.74, 300, '#ffb060', 0.35)); }
}, { post: { post: { grade: 'rgba(40,40,90,0.18)' } }, name: 'empty bed' });

// ---------------------------------------------------------------- 37 · THE CLOCK IN THE DARK (56.571 – 58.286)
shot(56.5714, 58.2857, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: 0, z: 1.0 + 0.1 * lt, r: 0.02 }, { kick: 0.01 });
    layer(ctx, cam, 0.7, () => { ctx.fillStyle = '#030408'; ctx.fillRect(-600, -600, 2300, 3200); ffSlats(ctx, -200, -200, 1400, 2200, 900, 9, '#a9bcff', 0.06, 0.35); });
    layer(ctx, cam, 0.85, () => { ctx.save(); ctx.filter = 'blur(8px)'; ctx.globalAlpha = 0.5; familyPhoto(ctx, 860, 700, 1.0, t); ctx.restore(); });
    layer(ctx, cam, 1, () => { const sec = (t - 56.5) * 60 / 1.0; glow(ctx, 520, 960, 520, '#7aff9a', 0.14); ffAlarmClock(ctx, 520, 960, 2.3, 4, 12 + (t - 56.5) * 0.2, t, { glow: true, Lt: LT_MOON, sec: (sec * 1) % 60 }); });
}, { post: { post: { grade: 'rgba(30,40,90,0.22)' } }, name: 'clock in the dark' });

// ---------------------------------------------------------------- 38 · HIS PORTRAIT ON THE WALL (58.286 – 60.0)
// The tag: the family wall again; in the bottom frame now hangs him, 1984, eyes open (V2: alone, without the 1955
// frame beside it). The lamp fades.
shot(58.2857, 60.0, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: lerp(380, 580, easeInOut(lt / 1.71, 2)), z: 1.05 + 0.15 * lt }, { kick: 0.008 });
    drawWall(ctx, t, cam, [1, 1, 1, 1, 1], { since: [9, 9, 9, 9, 9], lamp: 1 - 0.6 * smooth(lt / 1.71), skip: [4] });   // V2: the 1955 frame is left out, his 1984 portrait takes its place (user: two pictures side by side, keep one)
    layer(ctx, cam, 1, () => { const x = 540, y = 1560, w = 280, h = 340, a = smooth(span(lt, 0, 0.3));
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
