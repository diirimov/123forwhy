// ============================================================================
// HANTAVIRUS 1993 · V2 · the opening (0 – 7.059), second pass after the art-direction approval.
// Under the only spoken line "In 1993, people started drowning on dry land." (In 0.13 · 1993 0.43 · people 1.46 ·
// started 1.86 · drowning 2.21 · on 2.60 · dry 2.70 · land 2.95; voice 0.12–3.63). Kick on every beat from 0;
// claps from 3.971; tom fill 6.618–6.955 + riser into the GROOVE A crash at 7.059.
// "Drowning" is the metaphor for pulmonary oedema: no water, no bubbles. What we show is air hunger: a young man
// in dry, clear dawn air who cannot get enough of it (the frame closes in on each heartbeat, the colour drains).
// Full-body shots use the lit hbFig rig (no silhouettes). Old pass kept in hv2_shots_hook.js (not loaded).
// ============================================================================
'use strict';
const RUN = HV.runner, FIA = HV.fian, RUNB = Object.assign({}, HV.runner, { outfit: 'runner' });
const LT_DAWN = { x: 0.62, key: '#ffcf98', amb: '#2a2238', rim: '#ffd8a8', rimK: 0.95, k: 1 };
const HV_EV = k => (BM.events[k] || []).map(e => e.t ?? e);
const HK = HV_EV('kick'), HC = HV_EV('clap'), HT = HV_EV('tom'), HH = HV_EV('hook');
function hvSince(list, t) { let d = Infinity; for (const x of list) if (x <= t + 1e-6) d = t - x; return d; }
function hvPls(list, t, tau = 0.12) { const d = hvSince(list, t); return d === Infinity ? 0 : Math.exp(-d / tau); }
// air hunger: the edges of the frame close in and darken on every heartbeat (the kicks), the colour drains,
// a faint red-black at the rim (hypoxia); k = 0..1
function hvAirHunger(ctx, t, k, o = {}) {
    if (k <= 0.01) return;
    const hb = hvPls(HK, t, 0.09), cx = o.x ?? W / 2, cy = o.y ?? H * 0.42, r0 = lerp(H * 0.62, H * 0.3, k) * (1 - 0.06 * hb);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${0.45 * k})`; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    const g = ctx.createRadialGradient(cx, cy, r0 * 0.55, cx, cy, r0 * 1.25); g.addColorStop(0, 'rgba(10,2,6,0)'); g.addColorStop(0.6, `rgba(40,6,10,${0.45 * k})`); g.addColorStop(1, `rgba(6,0,2,${0.92 * k})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
// heat shimmer band over the horizon: dry air, visibly
function hvHeat(ctx, t, y0, y1, a = 0.15) { ctx.save(); ctx.globalAlpha = a; for (let y = y0; y < y1; y += 6) { const dx = Math.sin(y * 0.09 + t * 7) * 3; ctx.drawImage(ctx.canvas, 0, y, W, 6, dx, y, W, 6); } ctx.restore(); }
// ---------------------------------------------------------------- the runner, bust, running at the camera
// the stride locks to the kicks: the foot lands on each kick (the body at its lowest), the shoulders rotate
// against the stride, the arms pump into frame (near and far hand alternate on each beat).
// a forearm with real form: tapered from the elbow to the wrist, shaded across its axis, the brachioradialis swell,
// the ulna ridge, a few veins; then the hand at the wrist (ttHand without its own tube)
function hvForearm(ctx, ex, ey, wx, wy, s, S, Lt, ho = {}) {
    const lx = Lt.x ?? 0.5, a = Math.atan2(wy - ey, wx - ex), L_ = Math.hypot(wx - ex, wy - ey), nx = -Math.sin(a), ny = Math.cos(a), w0 = 58 * s, w1 = 34 * s;
    const P = [[ex + nx * w0, ey + ny * w0], [lerp(ex, wx, 0.3) + nx * w0 * 1.08, lerp(ey, wy, 0.3) + ny * w0 * 1.08], [wx + nx * w1, wy + ny * w1], [wx - nx * w1 * 0.9, wy - ny * w1 * 0.9], [lerp(ex, wx, 0.4) - nx * w0 * 0.92, lerp(ey, wy, 0.4) - ny * w0 * 0.92], [ex - nx * w0 * 0.95, ey - ny * w0 * 0.95]];
    smoothPath(ctx, P, true, 0.4); ctx.fillStyle = ttLimbG(ctx, ex, ey, wx, wy, w0, S.base, 0, lx); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 2.4; ctx.stroke();
    ctx.save(); smoothPath(ctx, P, true, 0.4); ctx.clip();
    ctx.strokeStyle = col(S.light, 0.35); ctx.lineWidth = 10 * s; ctx.beginPath(); ctx.moveTo(lerp(ex, wx, 0.1) + nx * w0 * 0.5, lerp(ey, wy, 0.1) + ny * w0 * 0.5); ctx.quadraticCurveTo(lerp(ex, wx, 0.4) + nx * w0 * 0.75, lerp(ey, wy, 0.4) + ny * w0 * 0.75, wx + nx * w1 * 0.4, wy + ny * w1 * 0.4); ctx.stroke();
    ctx.strokeStyle = col(S.dark, 0.25); ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(lerp(ex, wx, 0.15) - nx * w0 * 0.3, lerp(ey, wy, 0.15) - ny * w0 * 0.3); ctx.quadraticCurveTo(lerp(ex, wx, 0.6) - nx * w0 * 0.1, lerp(ey, wy, 0.6) - ny * w0 * 0.1, wx - nx * w1 * 0.2, wy - ny * w1 * 0.2); ctx.stroke();
    ctx.strokeStyle = col('#4a5a8a', 0.18); ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(lerp(ex, wx, 0.5) + nx * w0 * 0.2, lerp(ey, wy, 0.5) + ny * w0 * 0.2); ctx.quadraticCurveTo(lerp(ex, wx, 0.75) + nx * w0 * 0.05, lerp(ey, wy, 0.75), wx + nx * w1 * 0.1, wy + ny * w1 * 0.1); ctx.stroke();
    const r = rngFrom(4); for (let k = 0; k < 14; k++) { const u = r(), v = (r() - 0.5) * 1.4; ctx.fillStyle = `rgba(255,246,232,${0.25 + r() * 0.3})`; ellipse(ctx, lerp(ex, wx, u) + nx * w0 * v * (1 - u * 0.4), lerp(ey, wy, u) + ny * w0 * v * (1 - u * 0.4), 2 * s, 3 * s); ctx.fill(); }   // sweat
    ctx.restore();
    ttHand(ctx, wx + Math.cos(a) * 20 * s, wy + Math.sin(a) * 20 * s, (ho.hs ?? 0.9) * s, a + Math.PI / 2, ho.side ?? 1, S, Lt, Object.assign({ arm: false, back: true }, ho));
}
function hvRunBob(t) { const d = hvSince(HK, t), ph = clamp(d / BM.beat), side = Math.round((t - (t - d)) / BM.beat) % 2;
    const n = HK.filter(x => x <= t + 1e-6).length; return { y: -Math.sin(ph * Math.PI) * 22 + 8 * Math.exp(-d / 0.05), roll: (n % 2 ? 1 : -1) * 0.035 * Math.cos(ph * Math.PI), side: n % 2 ? 1 : -1, ph }; }
function hvRunArms(ctx, t, x, y, s, P, Lt, k = 1, o = {}) {
    // two forearms swinging up from the bottom edge: the hand (a loose fist) rises to chest height on its beat
    const n = HK.filter(q => q <= t + 1e-6).length, d = hvSince(HK, t), ph = clamp(d / BM.beat);
    for (const sd of [-1, 1]) { const mine = (n % 2 ? 1 : -1) === sd, u = mine ? Math.sin(ph * Math.PI * 0.5 + Math.PI * 0.5) : Math.sin(ph * Math.PI * 0.5);   // up then down
        const lift = (mine ? 1 - ph : ph) * k, hx = x + sd * (310 - 30 * lift) * s, hy = y + (600 - 220 * lift) * s + (o.drop || 0);
        ttHand(ctx, hx, hy, 0.95 * s, sd * (0.35 - 0.25 * lift), sd, P.skin, Lt, { arm: true, armLen: 520, curl: 0.72, back: true, spread: 0.05 }); }
}
function hvRunnerBust(ctx, t, x, y, s, ex, Lt, o = {}) {
    const b = hvRunBob(t);
    ctx.save(); ctx.translate(x, y + b.y * s); ctx.rotate(b.roll);
    hvFace(ctx, 0, 0, s, RUN, Object.assign({ sweat: 0.7, roll: b.roll * 0.6 }, ex), Lt, t);
    ctx.restore();
    if (o.arms !== false) hvRunArms(ctx, t, x, y + b.y * s, s, RUN, Lt, o.armK ?? 1, o);
    return b;
}
function hvDustBurst(ctx, t, t0, x, y, s, T, n = 30) {
    const d = t - t0; if (d < 0 || d > 2.2) return; const r = rngFrom(Math.round(t0 * 100));
    for (let k = 0; k < n; k++) { const a = Math.PI + r() * Math.PI, sp = (120 + r() * 380) * s, px = x + Math.cos(a) * sp * (1 - Math.exp(-d * 3)) * 1.4, py = y + Math.sin(a) * sp * 0.35 * (1 - Math.exp(-d * 3)) - d * 40 * s, rr = (30 + r() * 70) * s * (0.5 + d);
        ctx.fillStyle = rg(ctx, px, py, 1, rr, [[0, col(mix(T.ground, T.key, 0.3), 0.35 * (1 - d / 2.2))], [1, col(T.ground, 0)]]); ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
}
// ---------------------------------------------------------------- 1 · "In 1993," (0 – 1.46): the runner at dawn
// MCU, slight low angle, the camera retreating ahead of him. He runs hard on the kicks, focused; on "1993" (0.43) the
// first hitch: the breath catches, his brows knit, a hand flicks to his sternum and away; the frame starts to close.
shot(0, 1.46, (ctx, lt, t) => {
    const cam = { x: 40 - lt * 30, y: -30, z: 1.0 + lt * 0.02, r: 0 };
    soft(ctx, 'h1bg', 4, c => hvLand(c, t, cam, { tod: 'dawn', hz: 1120, sunX: 840, sunY: 1050, disc: true, dustN: 60, seed: 1, clusters: 10, devil: false }));
    glow(ctx, 840, 1050, 520, '#ffcf98', 0.35, 'screen');
    // acting: running hard and focused (jaw set, breathing through the teeth on the stride); on "1993" (0.43) the breath
    // catches: a flicker of worry, the eyes drop to his own chest; then effort, the lips pulling back off the teeth
    const hitch = smooth(span(t, 0.43, 0.6)) * (1 - 0.5 * smooth(span(t, 0.75, 1.1))), worry = smooth(span(t, 0.5, 0.9)), eff = smooth(span(t, 0.95, 1.46));
    const bob = hvPls(HK, t, 0.12);
    let ex = hx('determined', 'worry', 0.8 * hitch + 0.25 * worry * (1 - eff));
    ex = hx(ex, 'effort', eff * 0.85);
    Object.assign(ex, { teethOnly: Math.max(ex.teethOnly || 0, 0.3 + 0.2 * bob), nostril: 0.5 + 0.4 * bob, flare: 0.5 + 0.3 * bob, sweat: 0.75, breath: 0.4 + 0.4 * bob, yaw: 0.08,
        lookY: -0.04 + 0.35 * hitch, lookX: 0.04 - 0.08 * hitch, jaw: 0.04 + 0.16 * hitch + 0.08 * eff, shoulders: 0.3 * hitch + 0.2 * eff, neck: 0.3 * hitch + 0.5 * eff, blink: hxBlink(t, 3, 2.2) });
    hvRunnerBust(ctx, t, 520, 740, 1.72, ex, LT_DAWN, { arms: false });
    hvAirHunger(ctx, t, 0.25 * smooth(span(t, 0.43, 1.4)));
}, { post: { grade: 'rgba(80,40,90,0.14)' }, name: 'hook runner MCU' });
// ---------------------------------------------------------------- 2 · "people started" (1.46 – 2.21): ECU, the gasp
// Closer, he slows; the breath will not come. On "started" (1.86) the mouth drags open and nothing goes in; his hand
// clutches at the base of his throat (fingers together); the frame closes on the heartbeat, the dawn drains grey.
shot(1.46, 2.206, (ctx, lt, t) => {
    const cam = { x: 60, y: 0, z: 1.06 + lt * 0.05, r: 0 };
    const gasp = smooth(span(t, 1.78, 1.95)), dr = smooth(span(t, 1.5, 2.2));
    soft(ctx, 'h2bg', 7, c => hvLand(c, t, cam, { tod: 'dawn', hz: 1260, sunX: 900, sunY: 1180, disc: true, dustN: 30, seed: 1, devil: false }));
    glow(ctx, 900, 1180, 500, '#ffcf98', 0.3 * (1 - dr * 0.5), 'screen');
    const kick = hvPls(HK, t, 0.08), sh = shake(t, 2 + 6 * gasp + 3 * kick, 4, 12);
    // acting: teeth clenched against the tightness (1.46) -> on "started" (1.86) the jaw drags open, eyes squeezed shut,
    // head thrown back: nothing goes in -> the eyes fly open in panic (2.05)
    const pan = smooth(span(t, 2.0, 2.15));
    let ex = hx('effort', 'gasp', gasp); ex = hx(ex, 'panic', pan * 0.8);
    Object.assign(ex, { jaw: (ex.jaw || 0) + 0.04 * Math.sin(t * 30) * gasp, breath: 0.4 + 0.8 * gasp, shoulders: 0.2 + 0.6 * gasp, lookX: 0.03, lookY: -0.12 * pan, cyan: 0.15 + 0.2 * dr, pallor: 0.1 * dr, yaw: 0.05, tear: 0.35 * pan, sweat: 0.9 });
    const x = 540 + sh.x, y = 640 + sh.y, s = 1.92 + 0.06 * lt;
    ctx.save(); ctx.rotate(sh.r); hvFace(ctx, x, y, s, RUN, ex, LT_DAWN, t); ctx.restore();
    const hu = easeOut(clamp((t - 1.62) / 0.3), 3);
    if (hu > 0) { const wy = lerp(2300, y + 390 * s, hu), wx = x - 60; hvForearm(ctx, wx - 380, wy + 420, wx, wy, 1.9, RUN.skin, LT_DAWN, { curl: 0.55 + 0.3 * gasp, spread: 0.0, hs: 1.05, side: -1 }); }
    hvAirHunger(ctx, t, 0.3 + 0.45 * dr, { y: y + 60 });
}, { post: { grade: 'rgba(60,40,80,0.16)' }, name: 'hook gasp ECU' });
// ---------------------------------------------------------------- 3 · "drowning" (2.206 – 2.95): through the chest
// Cut on the kick at "drowning": his chest, the lungs. Fluid seeps up from the lowest lobes while we watch (0.1 ->
// 0.7); on each kick it creeps higher; the breathing slows as the fluid rises. No water from outside, no bubbles.
shot(2.206, 2.95, (ctx, lt, t) => {
    const cam = { x: 0, y: 40 - lt * 40, z: 1.08 + lt * 0.08, r: 0 }, kick = hvPls(HK, t, 0.1);
    const fl = 0.12 + 0.58 * easeInOut(clamp(lt / 0.72), 2) + 0.03 * kick;
    hvLungsM(ctx, t, cam, { flood: fl, hr: 138, rate: 6, air: false });
    hvAirHunger(ctx, t, 0.35);
}, { post: { grade: 'rgba(30,60,120,0.18)' }, name: 'hook lungs flood' });
// ---------------------------------------------------------------- 4 · "on dry land" (2.95 – 3.529): he goes down
// Wide, low, lit by the rising sun: his stride breaks (2.95), the knee buckles (3.02), both knees hit the clay on the
// kick at 3.088 (dust bursts, the camera jolts), his torso pitches on, the far hand slams down at 3.45 and locks.
shot(2.95, 3.529, (ctx, lt, t) => {
    const T = HV_TOD.dawn, kneelT = 3.088, jolt = hvPls([kneelT], t, 0.08), sh = shake(t, 9 * jolt, 7, 14);
    const cam = { x: -20 + lt * 30 + sh.x, y: 60 + sh.y, z: 1.0 + lt * 0.04, r: -0.01 };
    hvLand(ctx, t, cam, { tod: 'dawn', hz: 1000, sunX: 860, sunY: 985, disc: true, sunA: 0.85, rayK: 0.7, dustN: 70, seed: 1, clear: [200, 900, 1150], devX: 220 });
    // momentum: he travels right while running, decelerating into the fall
    const tr = d => 300 * clamp(d) - 150 * clamp(d) * clamp(d);
    const fx = 420 + tr((t - 2.95) / 0.5);
    layer(ctx, cam, 1, () => {
        hbFigF(ctx, fx, 1250, 0.66, RUNB, hvCollapse, LT_DAWN, t, { lag: 0.05 });
        hvDustBurst(ctx, t, kneelT, fx + 40, 1250, 0.85, T, 26);
        if (t > 3.45) hvDustBurst(ctx, t, 3.45, fx + 200, 1250, 0.45, T, 12);
    });
    glow(ctx, 860, 985, 300, '#fff0d0', 0.3, 'screen');
    hvAirHunger(ctx, t, 0.2);
}, { post: { grade: 'rgba(80,40,90,0.14)' }, name: 'hook knees wide' });
// ---------------------------------------------------------------- 5 · title (3.529 – 5.294): FOUR CORNERS, USA · 1993
// Closer, side-on, the sun raking across him from the front: on all fours, the back heaving on the clap (3.971);
// on the kick at 4.412 he plants a foot and tries to get up, face lifted, mouth wide for air that will not come;
// on the clap at 4.853 the breath fails and he folds back down, lower. The title condenses from blowing dust above.
shot(3.529, 5.294, (ctx, lt, t) => {
    const cam = { x: 30 - lt * 20, y: -10 + lt * 6, z: 1.04 + lt * 0.03, r: 0 }, T = HV_TOD.dawn;
    hvLand(ctx, t, cam, { tod: 'dawn', hz: 1130, sunX: 900, sunY: 1100, disc: true, sunA: 0.75, rayK: 0.8, dustN: 110, seed: 2, clear: [60, 1020, 1200], clusters: 8, devX: 160 });
    layer(ctx, cam, 1, () => {
        hbFigF(ctx, 300, 1760, 1.02, RUNB, hvCollapse, Object.assign({}, LT_DAWN, { rimK: 1.2 }), t, { lag: 0.05 });
        hvDustBurst(ctx, t, 4.412, 520, 1760, 0.7, T, 14);
        hvSage(ctx, 960, 1800, 1.2, T, t, 4, { sunL: 1 }); hvTuft(ctx, 70, 1830, 1.1, T, t, 7, true);
    });
    glow(ctx, 900, 1100, 600, '#ffc890', 0.22 + 0.08 * hvPls(HC, t, 0.16), 'screen');
    hvAirHunger(ctx, t, 0.25 + 0.15 * smooth(span(t, 4.85, 5.29)), { y: 1150 });
}, { post: { grade: 'rgba(90,40,60,0.15)' }, name: 'title kneel' });
// ---------------------------------------------------------------- 6 · (5.294 – 6.618): he looks up
// MCU from low in front, the sun behind his shoulder: head hanging, fighting for each breath on the kicks; on the
// clap at 5.735 the shoulders heave; at 6.0 he lifts his face into the lens: terrified, pleading, a tear running.
shot(5.294, 6.618, (ctx, lt, t) => {
    const cam = { x: -20 + lt * 14, y: 0, z: 1.02 + lt * 0.03, r: 0.015 };
    soft(ctx, 'h6bg', 5, c => hvLand(c, t, cam, { tod: 'dawn', hz: 1240, sunX: 640, sunY: 1150, disc: true, sunA: 0.8, dustN: 80, seed: 2, devil: false }));
    const kick = hvPls(HK, t, 0.1), clap = hvPls(HC, t, 0.16), up = smooth(span(t, 6.0, 6.35));
    // acting: spent, head hanging, each breath a heave on the kicks (exhausted) -> the clap at 5.735 shakes him ->
    // at 6.0 he lifts his face into the lens: pleading, tears, lips trembling apart (not a shout)
    let ex = hx('exhausted', 'pleading', up);
    Object.assign(ex, { pitch: lerp(0.32, -0.04, up), lookY: lerp(0.4, -0.06, up), lookX: 0.02, jaw: (ex.jaw || 0) + 0.12 * kick + 0.08 * clap, breath: 0.5 + 0.5 * kick, shoulders: 0.35 + 0.5 * clap + 0.25 * kick,
        strain: 0.25 + 0.2 * up, frown: 0.3 + 0.3 * up, nostril: 0.6 + 0.3 * kick, neck: 0.5, cyan: 0.35, pallor: 0.2, yaw: -0.06, sweat: 0.9, stream: up });
    const LB = { x: 0.3, key: '#e8c8b8', amb: '#2a1a30', rim: '#ffd29a', rimK: 1.5, k: 0.9 };
    const y = 760 + 40 * (1 - up) + 10 * kick;
    hvFace(ctx, 540, y, 1.78, RUN, ex, LB, t);
    glow(ctx, 640, 1150, 620, '#ffcf98', 0.26 + 0.08 * kick, 'screen');
    hvAirHunger(ctx, t, 0.35 + 0.2 * up, { y: y + 40 });
}, { post: { grade: 'rgba(70,40,90,0.16)' }, name: 'he looks up' });
// ---------------------------------------------------------------- 7 · tom fill (6.618 – 7.059): three inserts
// 6.618 (tom) his fingers dig into the dry clay and close; 6.78 (tom) ECU of his eye, the pupil blown wide;
// 6.90 (tom) the sun through his fingers, then the riser pulls everything up into white for the crash at 7.059.
shot(6.618, 7.059, (ctx, lt, t) => {
    const T = HV_TOD.dawn, i = t < 6.78 ? 0 : t < 6.9 ? 1 : 2;
    if (i === 0) { const cam = { x: 0, y: 0, z: 1.1 + (t - 6.618) * 0.6, r: 0 };
        soft(ctx, 'h7bg', 6, c => hvLand(c, t, cam, { tod: 'dawn', hz: 700, sunX: 820, sunY: 690, dustN: 40, seed: 3, plants: false, life: false }));
        layer(ctx, cam, 1, () => { const u = easeOut(clamp((t - 6.618) / 0.14), 3);
            ctx.fillStyle = col(mix(T.ground, T.groundD, 0.3)); ctx.fillRect(-200, 1250, 1500, 900);
            hvPebbles(ctx, T, -100, 1200, 1260, 2000, 160, 9);
            hvForearm(ctx, 120, 2100, 560, 1420, 1.6, RUN.skin, LT_DAWN, { curl: 0.3 + 0.6 * u, spread: 0.2 * (1 - u), hs: 1.15, side: 1 });
            hvDustBurst(ctx, t, 6.64, 640, 1450, 0.8, T, 14); }); }
    else if (i === 1) { const e = smooth(span(t, 6.78, 6.9)), ex = Object.assign({}, HB_AIR, { wide: 0.8, fearBrow: 1, browUp: 0.6, squint: 0, lookX: 0.02, lookY: -0.02, tear: 0.8, stream: 1 });
        ctx.fillStyle = '#1a1018'; ctx.fillRect(0, 0, W, H); hvFace(ctx, 560, 1240 + 30 * e, 5.6 + 0.4 * e, RUN, ex, LT_DAWN, t); }
    else { const cam = { x: 0, y: 0, z: 1.0, r: 0 }; soft(ctx, 'h7c', 8, c => hvLand(c, t, cam, { tod: 'dawn', hz: 1100, sunX: 540, sunY: 900, disc: true, dustN: 60, seed: 3, life: false }));
        glow(ctx, 540, 900, 700, '#fff0d0', 0.5 + 0.5 * smooth(span(t, 6.9, 7.06)), 'screen');
        hvForearm(ctx, 760, 2200, 600, 1100, 1.7, RUN.skin, { x: 0.2, key: '#ffcf98', amb: '#2a1a30', rim: '#ffe8c0', rimK: 1.6, k: 0.5 }, { curl: 0.15, spread: 0.45, hs: 1.2, side: -1 }); }
    flash(ctx, 0.5 * smooth(span(t, 6.97, 7.059)), '255,244,230');
    hvAirHunger(ctx, t, i === 1 ? 0.25 : 0.4);
}, { post: { grade: 'rgba(80,40,80,0.14)' }, name: 'tom inserts' });
