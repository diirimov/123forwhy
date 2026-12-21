// ============================================================================
// THE MAD HATTERS · the poison inside, and the first symptoms (16.564 – 32.727 s)
//  C1 16.564 – 18.182 The factory, time-lapse: day after day the light sweeps over him at the bench while the vapour
//                     rises from the basin; he breathes it in on the beats; the camera rushes into his breath.
//  C2 18.182 – 20.000 Inside: silver vapour pours down the windpipe into the lungs, which breathe on the half bars.
//  C3 20.000 – 21.818 The bloodstream: silver particles ride among the red cells; the vessel pulses on the kicks.
//  C4 21.818 – 23.636 The translucent head: the particles climb the carotid and settle in the brain, which greys;
//                     misfires flicker on the claps.
//  C5 23.636 – 25.455 A nerve cell misfires: signals stutter down the axon and the muscle trembles.
//  D1 25.455 – 27.273 ECU: he tries to thread a needle; his hands shake and the thread misses the eye, twice.
//  D2 27.273 – 29.091 By the window, the seasons pass: the shears slip and fall (28.18); he stares at his hand.
//  D3 29.091 – 30.000 Night: the wall clock ticks (pendulum on the beats).
//  D4 30.000 – 30.909 His face on the pillow, eyes open in the moonlight; a lid twitch.
//  D5 30.909 – 32.727 Memory: his fingers at his temple, his daughter's face drifts by and dissolves; on the stop
//                     (32.27) he is utterly still, only the watch ticks.
// ============================================================================
'use strict';
const MH_LT_FAC = { x: -0.55, key: '#ffd8a0', amb: '#3a2a24', rim: '#ffe0b0', rimK: 0.75, k: 1 };
const MH_LT_MOON = { x: 0.6, key: '#a9bcff', amb: '#0b1230', rim: '#c8d4ff', rimK: 0.9, k: 1 };
const mhPulse = (k, t, a, b, tau = 0.18) => MH_EV(k).filter(e => e > a - 0.5 && e < b).reduce((s, e) => s + (t >= e ? Math.exp(-(t - e) / tau) * (1 - Math.exp(-(t - e) / 0.02)) : 0), 0);
// ---------------------------------------------------------------- C1 · day after day (16.564 – 18.182)
shot(MH_B(10) + 0.2, MH_B(11), (ctx, lt, t) => {
    const T0 = MH_B(10) + 0.2, u = clamp((t - T0) / (MH_B(11) - T0)), day = (t - T0) / 0.8;          // two "days" pass
    const sun = 0.5 - 0.5 * Math.cos(TAU * day), rush = easeIn(span(t, 17.86, 18.18), 3);
    const cam = { x: -60 * rush, y: 60 * rush, z: 1.0 + 0.08 * u + 2.2 * rush, r: 0 };
    soft(ctx, 'c1bg', 7, c => mhFactory(c, t, { x: -100 + 120 * u, y: 250, z: 1.35, r: 0 }, {}));
    ctx.save(); ctx.fillStyle = `rgba(10,14,30,${0.55 * (1 - sun)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    const inh = mhPulse('beat', t, T0, 18.2, 0.3);
    const Lt = Object.assign({}, MH_LT_FAC, { x: lerp(-0.8, 0.6, (day % 1)), key: sun > 0.4 ? '#ffd8a0' : '#c8b0ff' });
    layer(ctx, cam, 1, () => {
        mhBasin(ctx, 250, 1560, 0.9, t, { vapour: 0.9 });
        const ex = Object.assign({}, TT_EX.work, { yaw: -0.28, pitch: 0.24, lookY: 0.7, lookX: -0.3, breath: 0.45 * inh, flare: 0.55 * inh, jaw: 0.05 + 0.05 * inh, squint: 0.25 + 0.2 * inh, sweat: 0.3 + 0.3 * u });
        ttFace(ctx, 600, 760, 1.32, MH_H1, ex, Lt, t);
        mhVapour(ctx, 320, 1500, t, 0.7, 420, 900, 21, 80);
        // the vapour drawn into his nose on each breath
        for (let k = 0; k < 46; k++) { const r = rngFrom(900 + k), ph = (t * (0.45 + r() * 0.25) + r()) % 1, sx = 220 + r() * 220, sy = 1420 - r() * 100, ex2 = 520, ey2 = 820;
            const px = lerp(sx, ex2, easeIn(ph, 1.8)) + Math.sin(ph * 8 + k) * 40 * (1 - ph), py = lerp(sy, ey2, ph); mhHgDot(ctx, px, py, 2 + r() * 2.5, 0.75 * Math.sin(ph * Math.PI)); }
    });
    bd2Light(ctx, '#5a4440', [{ x: lerp(-100, 1100, day % 1), y: 400, r: 1500, c: sun > 0.4 ? '#ffe0b0' : '#b8c4ff', k: 0.35 + 0.45 * sun }, { x: 280, y: 1500, r: 700, c: '#ff9a40', k: 0.3 }]);
    if (rush > 0) flash(ctx, 0.9 * rush * rush, '225,232,245');
}, { post: { grade: 'rgba(110,70,30,0.2)', vig: 0.95 } });
// ---------------------------------------------------------------- C2 · into the lungs (18.182 – 20.0)
// One continuous camera move: from C1's rush into his breath we arrive at the top of the windpipe, ride the vapour
// down it as the camera pulls back to the whole chest (ribs rising, heart beating, lungs breathing on the half bars),
// then dive into the lower right lobe, towards an air sac and the capillary beside it (C3).
const mhAim = (px, py, z, r = 0) => ({ x: px - 540, y: py - 960, z, r });
shot(MH_B(11), MH_B(12), (ctx, lt, t) => {
    const b = 0.5 + 0.45 * Math.sin(TAU * (t - MH_B(11)) / (MH_BAR / 2) - Math.PI / 2), hb = mhPulse('kick', t, 18.1, 20.1, 0.16);
    const pull = easeInOut(span(t, 18.182, 19.1), 2), dive = easeIn(span(t, 19.45, 20.0), 2.4);
    let px = lerp(540, 540, pull), py = lerp(160, 860, pull), z = lerp(2.6, 1.0, pull);
    px = lerp(px, 790, dive); py = lerp(py, 1150, dive); z = z * (1 + 5.5 * dive * dive);
    const cam = mhAim(px, py, z, 0.03 * (1 - pull) - 0.05 * dive);
    layer(ctx, cam, 1, () => {
        mhThorax(ctx, t, { breath: b, hb, tox: 0.35 * clamp(lt / 1.8) });
        // the vapour breathed in on each inhale: down the windpipe, then along the branches to the air sacs
        for (let k = 0; k < 110; k++) { const r = rngFrom(300 + k), ph = (t * (0.42 + r() * 0.2) + r()) % 1, p = mhBronchPath(300 + k, ph, b);
            mhHgDot(ctx, p[0] + Math.sin(ph * 20 + k) * 4, p[1], 3 + r() * 3, 0.9 * Math.min(1, ph * 6, (1 - ph) * 4)); }
        // what stays behind: grey specks settling in the tissue
        const n = Math.floor(10 + 80 * clamp(lt / 1.6)); for (let k = 0; k < n; k++) { const r = rngFrom(700 + k), sd = r() < 0.5 ? -1 : 1; mhHgDot(ctx, 540 + sd * (100 + r() * 300), 560 + r() * 680, 2 + r() * 2, 0.55); }
    });
    ttMotes(ctx, t, 0, 0, 1080, 1920, 40, '#ffc0c0', 0.3, 41);
    if (lt < 0.2) flash(ctx, 0.6 * (1 - lt / 0.2), '225,232,245');
    if (dive > 0.6) { ctx.save(); ctx.fillStyle = `rgba(200,40,50,${0.9 * (dive - 0.6) / 0.4})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { grade: 'rgba(60,20,30,0.12)', vig: 1.0 } });
// ---------------------------------------------------------------- C3 · the bloodstream (20.0 – 21.818)
// Out of the red of the air sac into a vessel: we fly with the stream among tumbling red cells; quicksilver beads ride
// along; the wall swells on each heartbeat (kick). The vessel turns upward (towards the head) and we accelerate (C4).
shot(MH_B(12), MH_B(13), (ctx, lt, t) => {
    const kick = mhPulse('kick', t, 20, 21.9, 0.12), turn = easeInOut(span(t, 21.0, 21.818), 2);
    const vp = [540 + 60 * Math.sin(t * 1.1), lerp(820, 420, turn)];
    const sk = { x: 4 * kick * Math.sin(t * 60), y: 0 };
    ctx.save(); ctx.translate(sk.x, 0);
    mhVesselFlight(ctx, t, { vp, pulse: kick, fly: 2.0 + 1.6 * turn, hg: 0.5 + 0.4 * clamp(lt / 1.8) });
    ctx.restore();
    if (lt < 0.18) { ctx.save(); ctx.fillStyle = `rgba(200,40,50,${0.9 * (1 - lt / 0.18)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (turn > 0.75) flash(ctx, 0.5 * (turn - 0.75) / 0.25, '210,225,255');
}, { post: { grade: 'rgba(80,20,30,0.12)', vig: 1.0 } });
// ---------------------------------------------------------------- C4 · into the brain (21.818 – 23.636)
// The camera follows the particles up the carotid in the neck of a glassy head, cranes up and pulls back to reveal the
// brain as it greys; misfires crackle along the folds on the claps; then we push into the cortex (C5).
shot(MH_B(13), MH_B(14), (ctx, lt, t) => {
    const u = clamp(lt / 1.818), kick = mhPulse('kick', t, 21.8, 23.7, 0.14), clap = mhPulse('clap', t, 21.8, 23.7, 0.12);
    const X = 520, Y = 900, S = 1.05, hp = (x, y) => [X + x * S, Y + y * S];
    const up = easeInOut(span(t, 21.818, 22.75), 2), push = easeIn(span(t, 23.05, 23.636), 2.4);
    const n0 = hp(40, 520), b0 = hp(-40, -150), tg = hp(60, -230);
    let px = lerp(n0[0], b0[0], up), py = lerp(n0[1], b0[1] + 120, up), z = lerp(2.2, 1.05, up);
    px = lerp(px, tg[0], push); py = lerp(py, tg[1], push); z = z * (1 + 4.5 * push * push);
    const cam = mhAim(px, py, z, 0);
    layer(ctx, cam, 0.35, () => { ctx.fillStyle = lg(ctx, 0, -400, 0, 2300, [[0, '#0a0e22'], [0.5, '#141a36'], [1, '#08091a']]); ctx.fillRect(-900, -900, 2900, 3800); ttMedSpecks(ctx, t, 70, '#8aa0ff', 0.3, 4); });
    layer(ctx, cam, 1, () => {
        mhGlassHead(ctx, X, Y, S, t, { tox: 0.1 + 0.7 * u, fire: clamp(clap) * (0.3 + 0.7 * u), pulse: kick });
        // particles up the carotid, then spreading through the brain
        for (let k = 0; k < 60; k++) { const r = rngFrom(1700 + k), ph = (t * (0.5 + r() * 0.25) + r()) % 1, q = ph / 0.55;
            let p; if (ph < 0.55) { const a = [40, 560], b = [50, 420], c = [20, 250], d = [-40, 60], m = 1 - q; p = [m * m * m * a[0] + 3 * m * m * q * b[0] + 3 * m * q * q * c[0] + q * q * q * d[0], m * m * m * a[1] + 3 * m * m * q * b[1] + 3 * m * q * q * c[1] + q * q * q * d[1]]; }
            else { const ang = r() * TAU, dd = Math.sqrt(r()) * easeOut((ph - 0.55) / 0.45, 2); p = [-40 + Math.cos(ang) * 300 * dd, -100 + (-60 + Math.sin(ang) * 170) * dd]; }
            const w = hp(p[0], p[1]); mhHgDot(ctx, w[0], w[1], 3 + r() * 3, 0.9 * Math.min(1, ph * 8, (1 - ph) * 5)); }
    });
    if (lt < 0.2) flash(ctx, 0.5 * (1 - lt / 0.2), '210,225,255');
    if (push > 0.7) { ctx.save(); ctx.fillStyle = `rgba(40,20,60,${0.85 * (push - 0.7) / 0.3})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { grade: 'rgba(20,30,70,0.16)', vig: 1.0 } });
// ---------------------------------------------------------------- C5 · the nerves misfire (23.636 – 25.455)
// Inside the cortex: a field of neurons in depth. We arrive close on one cell and drift back; signals run down its
// axon on the beats, cleanly at first, then stuttering, red and doubled on the claps as the quicksilver builds up; we
// finish travelling down the axon towards the muscle (D1, his hands).
shot(MH_B(14), MH_B(15), (ctx, lt, t) => {
    const u = clamp(lt / 1.818), clap = mhPulse('clap', t, 23.6, 25.5, 0.1), down = easeIn(span(t, 24.95, 25.455), 2.2);
    const back = easeOut(clamp(lt / 0.9), 2);
    const cam = mhAim(lerp(520, 560, back) + 300 * down, lerp(760, 900, back) + 600 * down, lerp(1.9, 1.0, back) * (1 + 1.2 * down), 0);
    layer(ctx, cam, 0.3, () => { ctx.fillStyle = rg(ctx, 540, 900, 100, 1600, [[0, '#2a1440'], [0.6, '#120822'], [1, '#06030c']]); ctx.fillRect(-900, -900, 2900, 3800); ttMedSpecks(ctx, t, 90, '#c8a0ff', 0.3, 6); });
    // far neurons, soft (out of focus), a fog of glia between the layers
    layer(ctx, cam, 0.55, () => soft(ctx, 'c5far', 4, c => { mhNeuron(c, 150, 400, 0.55, t, 61, { rot: 0.6, hue: ['#a8b8ff', '#5a68b0', '#1a2050'] }); mhNeuron(c, 900, 1300, 0.6, t, 67, { rot: -2.2, hue: ['#a8b8ff', '#5a68b0', '#1a2050'] }); mhNeuron(c, 960, 300, 0.45, t, 71, { rot: 2.4, hue: ['#c0a8ff', '#6a58b0', '#20184a'] }); }));
    bd2Fog(ctx, t, 900, 1400, '#a080d0', 0.08, 12, 5, 1.3);
    layer(ctx, cam, 1, () => {
        const beats = MH_EV('beat').filter(e => e > 23.5 && e < 25.5), last = beats.filter(e => e <= t).pop();
        const sig = last != null ? (t - last) / 0.42 : -1, mis = clamp(clap) * (0.25 + 0.75 * u), stut = u > 0.45 ? 0.08 * Math.sin(t * 70) * u : 0;
        mhNeuron(ctx, 520, 760, 1.0, t, 53, { sig: sig + stut, mis, hg: u });
        mhNeuron(ctx, 210, 1250, 0.7, t, 57, { rot: -0.8, sig: last != null ? (t - last - 0.12) / 0.42 : -1, mis: mis * 0.6, hg: u * 0.8, hue: ['#ffb0d8', '#c05090', '#40102c'] });
    });
    layer(ctx, { x: cam.x * 1.4, y: cam.y * 1.4, z: cam.z, r: 0 }, 1.4, () => soft(ctx, 'c5near', 6, c => mhNeuron(c, 980, 1700, 1.3, t, 79, { rot: 2.8, hue: ['#d8b0ff', '#8050b0', '#2a1050'] })));
}, { post: { grade: 'rgba(30,20,60,0.14)', vig: 1.0 } });
// ---------------------------------------------------------------- D1 · threading the needle (25.455 – 27.273)
shot(MH_B(15), MH_B(16), (ctx, lt, t) => {
    const S = MH_SKIN.hatter, cam = { x: 0, y: 0, z: 1.0 + 0.06 * clamp(lt / 1.8), r: 0 };
    soft(ctx, 'd1bg', 8, c => mhDayShop(c, t, { x: 100, y: 200, z: 1.5, r: 0 }, {}));
    // three attempts (approach, miss, pull back), each a little worse; then he gives up and lowers the hands (27.0)
    const att = (a, b, c) => t < a ? 0 : t < b ? easeInOut((t - a) / (b - a), 2) : t < c ? 1 - easeInOut((t - b) / (c - b), 2) * 0.8 : 0.2;
    const ai = t < 26.02 ? 0 : t < 26.52 ? 1 : 2, A = [[25.48, 25.8, 26.0], [26.04, 26.34, 26.5], [26.54, 26.82, 26.98]][ai];
    const reach = att(A[0], A[1], A[2]), giveUp = easeInOut(span(t, 26.98, 27.27), 2);
    const trR = mhTremor(t, 0.55 + 0.15 * ai, reach, 3), trL = mhTremor(t, 0.45 + 0.12 * ai, reach * 0.8, 7), clap = mhPulse('clap', t, 25.4, 27.3, 0.08);
    // every finger trembles on its own: a slow irregular drift plus sudden small jerks at seeded moments
    const jit = (i, sd, k) => { let j = 0.09 * fbm(t * 7.3 + i * 3.7, sd + i * 5); for (let n = 0; n < 9; n++) { const r = rngFrom(sd * 31 + i * 13 + n), t0 = 25.45 + r() * 1.8, x = t - t0; if (x > 0 && x < 0.2) j += (r() < 0.5 ? -1 : 1) * 0.22 * Math.exp(-x / 0.05) * Math.sin(x * 90); } return j * k; };
    const kj = 0.5 + 0.8 * reach + 0.3 * ai;
    // the needle hand (left, fingers up), the needle's eye at the top
    const L = Object.assign({ x: 330 + trL.wristY * 2, y: 1250 + trL.wristY * 3 + 120 * giveUp, ang: -1.35 + trL.wrist, s: 2.1, flip: false, skin: S }, MH_PINCH);
    L.curl = MH_PINCH.curl.map((c, i) => c + (i === 0 ? 0.25 * jit(i, 11, kj) : jit(i, 11, kj))); L.tcurl = MH_PINCH.tcurl + 0.3 * jit(4, 11, kj);
    const tl = mhHandTips(L), eye = [tl.pinch[0] + 6, tl.pinch[1] - 250];
    // the thread hand (right) aims the stiff thread end at the eye; it lands beside it (high, low, then just short)
    const miss = [[26, -34], [-40, 30], [34, 18]][ai], tgt = [eye[0] + 70 + miss[0] * reach, eye[1] + 2 + miss[1] * reach];
    const far = [tgt[0] + 260, tgt[1] + 160], P = [lerp(far[0], tgt[0], reach) + trR.wristY * 4 + 12 * clap, lerp(far[1], tgt[1], reach) + trR.wristY * 3 + 200 * giveUp];
    const R0 = Object.assign({ x: 0, y: 0, ang: Math.PI + 0.3 + trR.wrist * 1.5, s: 2.1, flip: true, skin: S }, MH_PINCH);
    R0.curl = MH_PINCH.curl.map((c, i) => c + (i === 0 ? 0.2 : 1) * jit(i, 23, kj)); R0.tcurl = MH_PINCH.tcurl + 0.2 * jit(4, 23, kj);
    const p0 = mhHandTips(R0).pinch, R = Object.assign({}, R0, { x: P[0] - p0[0], y: P[1] - p0[1] });
    layer(ctx, cam, 1, () => {
        MH_ARM(ctx, L.x, L.y, L.ang, 380, S); MH_ARM(ctx, R.x, R.y, R.ang, 380, S);
        b5Hand(ctx, Object.assign({}, L, { only: 'body' }));
        // the needle: steel, a long eye near the top, a glint
        ctx.save(); ctx.translate(tl.pinch[0], tl.pinch[1]); ctx.rotate(L.ang + 1.35 - 0.02); ctx.fillStyle = lg(ctx, -5, 0, 5, 0, [[0, '#606068'], [0.5, '#f0f0f8'], [1, '#70707a']]);
        ctx.beginPath(); ctx.moveTo(-5, 60); ctx.lineTo(-5, -250); ctx.quadraticCurveTo(0, -262, 5, -250); ctx.lineTo(5, 60); ctx.lineTo(0, 90); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#3a3028'; ellipse(ctx, 0, -228, 1.8, 14); ctx.fill(); ctx.restore();
        b5Hand(ctx, Object.assign({}, L, { only: 'thumb' }));
        // the thread: a stiff licked end beyond the fingers, the rest hanging down out of frame
        const tp = mhHandTips(R).pinch, dx = Math.cos(R.ang), dy = Math.sin(R.ang), tip = [tp[0] + dx * 70, tp[1] + dy * 70];
        ctx.strokeStyle = '#c8202c'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tp[0], tp[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
        ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(tp[0], tp[1]); ctx.bezierCurveTo(tp[0] + 60, tp[1] + 200, tp[0] - 40 + 20 * Math.sin(t * 3), tp[1] + 500, tp[0] + 30, tp[1] + 900); ctx.stroke();
        b5Hand(ctx, R);
    });
    bd2Light(ctx, '#b08868', [{ x: 900, y: 300, r: 1500, c: '#fff0d0', k: 0.75 }]);
}, { post: { grade: 'rgba(120,80,40,0.18)', vig: 0.85 } });
// ---------------------------------------------------------------- D2 · the seasons pass; the shears fall (27.273 – 29.091)
shot(MH_B(16), MH_B(17), (ctx, lt, t) => {
    const S = MH_SKIN.hatter, u = clamp(lt / 1.818), slip = 28.18, fall = clamp((t - slip) / 0.3), look = easeInOut(span(t, 28.35, 28.75), 2);
    const cam = { x: 20 * u, y: -20 * u, z: 1.02 + 0.06 * u + 0.05 * look, r: 0 };
    const tw = mhLidTwitch(t, 0.4, [27.73, 28.64], 1), tr = mhTremor(t, 0.6, 0.4 + 0.6 * look, 11);
    layer(ctx, cam, 0.85, () => {
        ctx.fillStyle = lg(ctx, 0, 0, 0, 1920, [[0, '#4a3020'], [1, '#2a180c']]); ctx.fillRect(-300, -300, 1700, 2600); mhPanel(ctx, -300, 1000, 1700, 600, undefined, 4);
        mhSeasonWindow(ctx, 540, 180, 480, 720, lerp(0.15, 0.98, u), t);
        mhHatShelf(ctx, -60, 560, 520, 0.8, 9, -0.5);
    });
    layer(ctx, cam, 1, () => {
        const ex = Object.assign({}, TT_EX.focus, { yaw: 0.24 - 0.18 * look, pitch: 0.28 - 0.18 * look, lookY: lerp(0.7, 0.35, look), lookX: lerp(0.5, 0.15, look), browIn: 0.35 + 0.5 * look, browUp: 0.4 * look, open: 1 + 0.15 * look, press: 0.3,
            openR: 1 - 0.85 * tw, squint: 0.15, sweat: 0.2 });
        ttFace(ctx, 380, 820, 1.22, MH_H2, ex, Object.assign({}, MH_LT_DAY, { x: 0.6 }), t);
        // the bench in front
        ctx.fillStyle = lg(ctx, 0, 1420, 0, 1920, [[0, '#8a5a32'], [0.08, '#5a3820'], [1, '#22140a']]); ctx.fillRect(-200, 1420, 1500, 600); ttGrime(ctx, -200, 1420, 1500, 500, 0.3, 6);
        ctx.save(); ctx.translate(180, 1500); mhHatSide(ctx, 'bowler', 1.4, '#4a3a30', 0.6); ctx.restore();
        // his right hand: working the shears at the bench, the shears slip out, the hand comes up and he looks at it
        const lift = easeInOut(span(t, 28.3, 28.8), 2), hx = lerp(700, 770, lift) + tr.wristY * (1 + 2 * lift), hy = lerp(1500, 1250, lift) + tr.wristY * 2, cut = t < slip ? Math.sin(t * 14) * 0.08 : 0;
        const ang = lerp(-0.35, -1.75, lift) + tr.wrist * 2;
        MH_ARM(ctx, hx, hy, ang, 360, S, 900);
        if (t < slip + 0.35) { const sx = hx + 150 + 300 * fall * fall * 0.2, sy = hy + 30 + 700 * fall * fall, rot = 0.2 + 2.5 * fall;
            if (fall < 1) mhShears(ctx, sx, sy, 1.0, rot, 0.2 + cut); }
        b5Hand(ctx, { x: hx, y: hy, ang, s: 1.5, flip: true, skin: S, curl: (t < slip ? [1.2, 1.3, 1.3, 1.2] : [0.5, 0.45, 0.4, 0.35]).map((c, i) => c + tr.fingers[i] * 2), tcurl: t < slip ? 0.6 : 0.2, tang: t < slip ? -0.2 : 0.5, spread: t < slip ? 0 : 0.15 });
    });
    bd2Light(ctx, '#8a6a54', [{ x: 800, y: 500, r: 1400, c: '#fff0d8', k: 0.6 }, { x: 200, y: 1600, r: 700, c: '#ffd8a0', k: 0.2 }]);
}, { post: { grade: 'rgba(90,70,50,0.18)', vig: 0.9 } });
// ---------------------------------------------------------------- D3 · he can't sleep (29.091 – 30.909)
// One shot in the bedroom at night, from high above the bed: the wall clock ticking over the headboard (pendulum on
// the beats), moonlight through the window; he lies on his back staring at the ceiling (at us). His eyes slide to the
// clock and back; the camera creeps down to his face; a lid twitch; his fingers worry the edge of the quilt.
shot(MH_B(17), MH_B(18), (ctx, lt, t) => {
    const u = clamp(lt / 1.818), push = easeInOut(span(t, 29.6, 30.909), 2);
    const cam = { x: lerp(0, -10, push), y: lerp(-200, -120, push), z: lerp(0.98, 1.3, push), r: 0 };
    const glance = smooth(span(t, 29.62, 29.78)) * (1 - smooth(span(t, 30.12, 30.3))), tw = mhLidTwitch(t, 0.5, [30.5], -1);
    const breath = 0.5 + 0.5 * Math.sin((t - 29) * TAU / 3.4);
    layer(ctx, cam, 1, () => {
        // the wall: dark striped paper, the window with the moon (curtain moving in a draught), the clock
        ctx.fillStyle = lg(ctx, 0, -300, 0, 520, [[0, '#141a34'], [1, '#202848']]); ctx.fillRect(-300, -400, 1700, 900);
        ctx.strokeStyle = 'rgba(120,130,180,0.12)'; ctx.lineWidth = 10; for (let x = -280; x < 1400; x += 46) { ctx.beginPath(); ctx.moveTo(x, -400); ctx.lineTo(x, 500); ctx.stroke(); }
        mhNightSky(ctx, 60, -120, 320, 380, t, {});
        ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 16; ctx.strokeRect(60, -120, 320, 380); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(220, -120); ctx.lineTo(220, 260); ctx.moveTo(60, 70); ctx.lineTo(380, 70); ctx.stroke();
        for (const [cx, d] of [[50, 1], [390, -1]]) { const sw = 10 * Math.sin(t * 0.9 + cx) * d; ctx.fillStyle = lg(ctx, cx - 60, 0, cx + 60, 0, [[0, '#2a2240'], [0.5, '#4a3a64'], [1, '#2a2240']]); ctx.beginPath(); ctx.moveTo(cx - 60, -150); ctx.lineTo(cx + 60, -150); ctx.quadraticCurveTo(cx + 40 + sw, 120, cx + 70 * d + sw * 2, 300); ctx.lineTo(cx - 50 * d + sw, 300); ctx.quadraticCurveTo(cx - 40, 120, cx - 60, -150); ctx.fill(); }
        mhWallClock(ctx, 800, 20, 0.62, t, { hours: 3, mins: 7 });
        // the headboard and the bed frame
        ctx.fillStyle = lg(ctx, 0, 380, 0, 500, [[0, '#5a3820'], [0.5, '#3a2210'], [1, '#22140a']]); ctx.beginPath(); ctx.roundRect(110, 380, 860, 110, 18); ctx.fill(); ctx.strokeStyle = '#8a6040'; ctx.lineWidth = 4; ctx.stroke();
        for (const x of [110, 970]) { ctx.fillStyle = lg(ctx, x - 26, 0, x + 26, 0, [[0, '#2a1608'], [0.5, '#7a5030'], [1, '#2a1608']]); ctx.beginPath(); ctx.roundRect(x - 26, 330, 52, 1700, 10); ctx.fill(); ctx.fillStyle = '#8a6040'; ellipse(ctx, x, 330, 32, 24); ctx.fill(); }
        // floorboards beside the bed, a nightstand with a snuffed candle and his pocket watch
        ctx.fillStyle = '#16121e'; ctx.fillRect(-300, 490, 384, 1600); ctx.fillRect(996, 490, 400, 1600);
        ctx.fillStyle = lg(ctx, 0, 600, 0, 900, [[0, '#4a2e1a'], [1, '#2a180c']]); ctx.fillRect(-140, 620, 230, 280);
        ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-60, 520, 34, 100); ctx.strokeStyle = 'rgba(200,200,220,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-43, 520); ctx.bezierCurveTo(-30 + 10 * Math.sin(t * 2), 470, -60, 430, -40 + 14 * Math.sin(t * 1.4), 360); ctx.stroke();
        // the sheet and the pillow
        ctx.fillStyle = '#3a4060'; ctx.fillRect(136, 490, 808, 1600);
        // the pillow: a soft bag, plumped up at both sides of his head and sunk where the head presses it
        const pil = () => { ctx.beginPath(); ctx.moveTo(190, 560); ctx.bezierCurveTo(200, 500, 330, 520, 540, 512); ctx.bezierCurveTo(750, 520, 880, 500, 892, 560); ctx.bezierCurveTo(930, 700, 920, 860, 890, 960);
            ctx.bezierCurveTo(700, 990, 380, 990, 190, 960); ctx.bezierCurveTo(160, 860, 150, 700, 190, 560); ctx.closePath(); };
        pil(); ctx.fillStyle = rg(ctx, 520, 700, 40, 520, [[0, '#c8cee0'], [0.6, '#8a92ae'], [1, '#3a405a']]); ctx.fill(); ctx.strokeStyle = 'rgba(30,34,60,0.6)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.save(); pil(); ctx.clip();
        ctx.fillStyle = rg(ctx, 545, 790, 60, 300, [[0, 'rgba(20,24,50,0.55)'], [0.55, 'rgba(20,24,50,0.28)'], [1, 'rgba(20,24,50,0)']]); ellipse(ctx, 545, 800, 300, 230); ctx.fill();   // the hollow under the head
        for (const [x, y] of [[270, 700], [820, 700]]) { ctx.fillStyle = rg(ctx, x - 20, y - 30, 10, 170, [[0, 'rgba(235,240,255,0.55)'], [1, 'rgba(235,240,255,0)']]); ellipse(ctx, x, y, 150, 190); ctx.fill(); }   // the plumped sides
        ctx.strokeStyle = 'rgba(40,46,80,0.35)'; ctx.lineWidth = 3; for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(545 + sd * (210 + k * 26), 600 + k * 40); ctx.quadraticCurveTo(545 + sd * (250 + k * 20), 760, 545 + sd * (205 + k * 30), 900 - k * 20); ctx.stroke(); }   // creases radiating round the hollow
        ctx.restore();
        ctx.strokeStyle = 'rgba(60,70,100,0.45)'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(220 + k * 26, 580 + k * 50); ctx.quadraticCurveTo(320, 640 + k * 60, 400 + k * 14, 660 + k * 60); ctx.stroke(); }
        // he lies on his back staring up; the eyes slide to the clock and back
        const ex = Object.assign({}, TT_EX.tired, { yaw: 0.04 + 0.1 * glance, roll: -0.06, lookX: lerp(0.02, 0.65, glance), lookY: lerp(-0.25, -0.75, glance), open: 1.08, wide: 0.2, browIn: 0.55, browUp: 0.35 + 0.15 * glance, openL: 1.08 - 0.9 * tw, press: 0.25, breath: 0.25 * breath });
        const qy = 1000 - 8 * breath;
        // his neck and shoulders in the nightshirt, under the quilt: the body is there, the head rests on it
        ctx.fillStyle = lg(ctx, 400, 0, 690, 0, [[0, '#6a6478'], [0.5, '#9a94aa'], [1, '#5a5468']]); ctx.beginPath(); ctx.moveTo(470, 870); ctx.lineTo(610, 870); ctx.lineTo(640, 1010); ctx.lineTo(440, 1010); ctx.closePath(); ctx.fill();
        ctx.fillStyle = lg(ctx, 0, 940 - 6 * breath, 0, 1100, [[0, '#d0cce0'], [1, '#8a86a0']]); ctx.beginPath(); ctx.moveTo(250, 1100); ctx.bezierCurveTo(260, 990 - 6 * breath, 390, 950 - 6 * breath, 470, 940 - 6 * breath); ctx.quadraticCurveTo(540, 985, 610, 940 - 6 * breath);
        ctx.bezierCurveTo(690, 950 - 6 * breath, 820, 990 - 6 * breath, 830, 1100); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(40,36,60,0.6)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = 'rgba(70,64,96,0.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(470, 942 - 6 * breath); ctx.quadraticCurveTo(540, 1010, 610, 942 - 6 * breath); ctx.stroke();   // the collar's V
        const exhausted = Object.assign({}, MH_H2, { eyeBag: 0.95, lidHood: 0.3 });
        ttFace(ctx, 540, 770 - 2 * breath, 0.92, exhausted, Object.assign(ex, { pallor: 0.25, open: 0.92 + 0.08 * glance }), Object.assign({}, MH_LT_MOON, { key: '#dfe6ff', amb: '#2a3050', x: -0.5 }), t, { bust: false });
        // the quilt: thick, lying over his shoulders and chest in two soft humps, rising and falling with the breath
        ctx.fillStyle = lg(ctx, 0, qy, 0, 1920, [[0, '#6a5a80'], [0.5, '#4a3c60'], [1, '#2a2238']]); const quilt = () => { ctx.beginPath(); ctx.moveTo(130, qy + 70); ctx.bezierCurveTo(200, qy + 20, 300, qy + 10, 360, qy + 30); ctx.quadraticCurveTo(540, qy + 70 - 10 * breath, 720, qy + 30);
            ctx.bezierCurveTo(800, qy + 12, 900, qy + 30, 950, qy + 80); ctx.lineTo(950, 2100); ctx.lineTo(130, 2100); ctx.closePath(); };
        quilt(); ctx.fill();
        ctx.save(); ctx.translate(0, 10); ctx.strokeStyle = 'rgba(200,190,230,0.3)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(140, qy + 66); ctx.bezierCurveTo(200, qy + 18, 300, qy + 8, 360, qy + 28); ctx.quadraticCurveTo(540, qy + 68 - 10 * breath, 720, qy + 28); ctx.bezierCurveTo(800, qy + 10, 900, qy + 28, 945, qy + 76); ctx.stroke(); ctx.restore();   // the turned-down sheet edge
        ctx.save(); quilt(); ctx.clip(); for (const x of [330, 750]) { ctx.fillStyle = rg(ctx, x - 40, qy + 80, 20, 300, [[0, 'rgba(210,200,240,0.22)'], [1, 'rgba(0,0,0,0)']]); ellipse(ctx, x, qy + 160, 260, 220); ctx.fill(); }
          ctx.fillStyle = lg(ctx, 0, qy + 40, 0, qy + 260, [[0, 'rgba(10,8,24,0.35)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(130, qy, 820, 260); ctx.restore();   // the volume over each shoulder, the shadow of the fold
        { const r = rngFrom(88); ctx.save(); ctx.beginPath(); ctx.moveTo(130, qy + 40); ctx.bezierCurveTo(330, qy - 30, 760, qy - 20, 950, qy + 50); ctx.lineTo(950, 2100); ctx.lineTo(130, 2100); ctx.closePath(); ctx.clip();
          for (let gy = 0; gy < 9; gy++) for (let gx = 0; gx < 6; gx++) { const x0 = 130 + gx * 140 + (gy % 2) * 30, y0 = qy + 60 + gy * 120; ctx.fillStyle = ['rgba(150,110,140,0.22)', 'rgba(90,110,160,0.2)', 'rgba(170,150,110,0.16)', 'rgba(0,0,0,0)'][Math.floor(r() * 4)]; ctx.fillRect(x0, y0, 136, 116); ctx.strokeStyle = 'rgba(230,220,250,0.12)'; ctx.setLineDash([8, 8]); ctx.strokeRect(x0 + 4, y0 + 4, 128, 108); ctx.setLineDash([]); } ctx.restore(); }
        ctx.strokeStyle = 'rgba(30,24,44,0.5)'; ctx.lineWidth = 4; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(200 + k * 180, qy + 120); ctx.quadraticCurveTo(260 + k * 180, qy + 500, 220 + k * 190, qy + 900); ctx.stroke(); }
        // his hand on the quilt's edge, the fingers worrying it, twitching
        const tr = mhTremor(t, 0.5, 0.3, 5), fid = 0.12 * Math.sin(t * 5.3) + 0.08 * Math.sin(t * 8.1);
        // the nightshirt cuff comes out from under the quilt's fold; the hand lies on the quilt, fingers worrying it
        ctx.fillStyle = lg(ctx, 600, 0, 700, 0, [[0, '#7a7690'], [0.5, '#b8b4c8'], [1, '#6a6680']]); ctx.beginPath(); ctx.ellipse(650, qy + 120, 48, 30, -0.3, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,36,60,0.6)'; ctx.lineWidth = 2; ctx.stroke();
        b5Hand(ctx, { x: 668, y: qy + 128, ang: 0.55 + tr.wrist, s: 0.95, flip: false, skin: MH_SKIN.hatter, curl: [0.45, 0.4, 0.45, 0.5].map((c, i) => c + tr.fingers[i] * 2.5 + (i % 2 ? fid : -fid)), tcurl: 0.25, tang: 0.3, spread: 0.04 });
    });
    // moonlight from the window, falling across the bed and his eyes
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 100, 200, 900, 1300, [[0, 'rgba(169,188,255,0.0)'], [0.45, 'rgba(169,188,255,0.22)'], [0.7, 'rgba(169,188,255,0.06)'], [1, 'rgba(169,188,255,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    bd2Light(ctx, '#1a2240', [{ x: 300, y: 300, r: 1300, c: '#c8d4ff', k: 0.8 }, { x: 560, y: 760, r: 600, c: '#dfe6ff', k: 0.35 }]);
    // a slanted bar of moonlight from the window lies across his eyes; the curtain's sway moves its edge
    { const z = cam.z, X = v => (v - 540 + cam.x) * z + 540, Y = v => (v - 960 + cam.y) * z + 960, sw = 14 * Math.sin(t * 0.9 + 50);
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.beginPath(); ctx.moveTo(X(120 + sw), Y(610)); ctx.lineTo(X(980 + sw), Y(660)); ctx.lineTo(X(980 + sw), Y(790)); ctx.lineTo(X(120 + sw), Y(740)); ctx.closePath();
      ctx.filter = 'blur(10px)'; ctx.fillStyle = 'rgba(160,180,255,0.2)'; ctx.fill(); ctx.restore(); }
}, { post: { grade: 'rgba(20,30,80,0.2)', vig: 1.0 } });
// ---------------------------------------------------------------- D5 · the memory fades (30.909 – 32.727)
// At the bench he is brushing the felt on a hat block; mid-stroke he stops. He lifts the brush and turns it in his
// hand as if it were a strange object, looks back at the half-finished hat, then along the tools on the bench, lost:
// he has forgotten the next step. No freeze on the musical stop (32.27): he stays live, breathing, eyes searching.
shot(MH_B(18), MH_B(19), (ctx, lt, t) => {
    const S = MH_SKIN.hatter, u = clamp(lt / 1.818);
    const stop = easeInOut(span(t, 31.22, 31.42), 2), insp = easeInOut(span(t, 31.42, 31.85), 2), toHat = smooth(span(t, 31.95, 32.15)), toTools = smooth(span(t, 32.3, 32.5));
    const cam = { x: lerp(-30, 10, u), y: lerp(0, -30, u), z: 1.02 + 0.08 * u, r: 0 };
    soft(ctx, 'd5bg', 6, c => mhDayShop(c, t, { x: -120, y: 100, z: 1.35, r: 0 }, {}));
    const tr = mhTremor(t, 0.55, 0.3 + 0.5 * insp, 9), ws = (t - 30.909) * TAU / (BM.beat * 1.0);
    layer(ctx, cam, 1, () => {
        // the brush in his fist: brushing strokes on the felt, the stop, then held up and turned over
        const strokeX = 60 * Math.sin(ws) * (1 - stop);
        const wx = lerp(660 + strokeX, 640, insp) + tr.wristY, wy = lerp(1010, 930, insp) + tr.wristY * 0.8;
        const elx = 640 + 0.25 * (wx - 640), fdir = Math.atan2(wy - 1262, wx - elx);
        const a = fdir + lerp(0.55, 0.25, insp) + 0.3 * insp * Math.sin((t - 31.42) * 4.2) + tr.wrist;   // the wrist bends with the stroke, then turns the brush over
        const br = a + Math.PI / 2, d = [Math.cos(br), Math.sin(br)], hs = 1.25, o = [Math.cos(a) * 150 * hs - Math.sin(a) * 35 * hs, Math.sin(a) * 150 * hs + Math.cos(a) * 35 * hs];
        const g = [wx + o[0], wy + o[1]], bx = g[0] - d[0] * 30, by = g[1] - d[1] * 30;
        // him, three-quarters to the bench; the expression goes from work to a frozen, searching confusion
        const look = [lerp(0.45, 0.9, insp), lerp(0.55, 0.15, insp)];
        const lx = lerp(lerp(look[0], 0.75, toHat), 0.35, toTools), ly = lerp(lerp(look[1], 0.7, toHat), 0.85, toTools);
        const ex = Object.assign({}, TT_EX.focus, { yaw: 0.3 + 0.08 * toHat - 0.1 * toTools, pitch: 0.12 + 0.12 * toHat + 0.08 * toTools, roll: 0.05 * insp - 0.04 * toTools, lookX: lx, lookY: ly,
            browIn: 0.25 + 0.5 * stop, browUp: 0.15 + 0.55 * insp, browAsym: 0.25 * insp, asym: 0.2 * insp, press: 0.15 + 0.2 * stop, jaw: 0.07 * toTools, open: 1 + 0.1 * insp, sweat: 0.25,
            blink: 0.9 * smooth(span(t, 31.88, 31.94)) * (1 - smooth(span(t, 31.98, 32.04))), breath: 0.2 * Math.sin(t * 2.6) , down: 0.3 * insp, smile: 0 });
        ttFace(ctx, 330, 740, 1.15, MH_H2, ex, Object.assign({}, MH_LT_DAY, { x: 0.6 }), t);
        // the bench: the felt on its block (half finished: the brim still raw), the tools laid out in a row
        ctx.fillStyle = lg(ctx, 0, 1200, 0, 1920, [[0, '#8a5a32'], [0.06, '#5a3820'], [1, '#22140a']]); ctx.fillRect(-200, 1180, 1500, 800); ttGrime(ctx, -200, 1180, 1500, 700, 0.3, 6); ctx.fillStyle = '#9a6a3e'; ctx.fillRect(-200, 1172, 1500, 10);
        mhHatBlock(ctx, 830, 1250, 1.3, { felt: '#4a3a32', lx: 0.3 });
        ctx.fillStyle = '#4a3a32'; ctx.beginPath(); ctx.ellipse(830, 1252, 180, 32, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(30,20,14,0.7)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.stroke(); ctx.setLineDash([]);
        mhShears(ctx, 200, 1420, 1.0, 0.15, 0.12);
        ctx.save(); ctx.translate(470, 1470); ctx.fillStyle = lg(ctx, -70, -40, 70, 20, [[0, '#2a2a30'], [0.5, '#6a6a74'], [1, '#1a1a20']]); ctx.beginPath(); ctx.moveTo(-80, 20); ctx.lineTo(-60, -30); ctx.lineTo(70, -30); ctx.quadraticCurveTo(100, -10, 90, 20); ctx.closePath(); ctx.fill();   // the hatter's iron
        ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-40, -36); ctx.quadraticCurveTo(0, -90, 50, -36); ctx.stroke(); ctx.restore();
        ctx.fillStyle = '#c8b898'; ctx.beginPath(); ctx.roundRect(620, 1530, 260, 18, 6); ctx.fill(); ctx.fillStyle = '#2a2018'; for (let k = 0; k < 12; k++) ctx.fillRect(630 + k * 21, 1530, 2, 10);   // a ruler
        mhBasin(ctx, 1040, 1520, 0.4, t, { vapour: 0.4 });
        // his arm: one continuous shape from the shoulder, the elbow resting on the bench top, the sleeve rolled up
        // past the elbow, the bare forearm rising to the wrist; the hand follows the forearm's line
        const sh = [570, 1055], el = [640 + 0.25 * (wx - 640) + tr.wristY * 0.3, 1262], fa = mhArm(ctx, sh, el, [wx, wy], { r0: 54, r1: 40, r2: 29, skin: S, sleeve: '#ece6d8', rolled: 0.22, Lt: MH_LT_DAY });
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, el[0] + 10, el[1] + 38, 60, 14); ctx.fill();   // the elbow's contact shadow on the bench
        mhBrush(ctx, bx, by, 1.1, br, 0.4);
        b5Hand(ctx, { x: wx, y: wy, ang: a, s: hs, flip: false, skin: S, curl: [1.4, 1.5, 1.5, 1.4].map((c, i) => c + tr.fingers[i]), tcurl: 0.65, tang: -0.2, spread: 0 });
    });
    bd2Light(ctx, '#a08070', [{ x: 900, y: 400, r: 1500, c: '#fff0d8', k: 0.65 }, { x: 600, y: 1300, r: 700, c: '#ffe0b0', k: 0.2 }]);
}, { post: { grade: 'rgba(100,90,80,0.18)', vig: 0.9 } });
