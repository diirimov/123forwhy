// ============================================================================
// COVID-19 · THE YEAR THE WORLD STOPPED · the opening (0 – 15.0 s)
// Narration (bm_george, 0.05 – 3.31): "In 2020, a deadly virus swept across the world."
//   In 0.05 · 2020 0.30–0.91 · a 1.09 · deadly 1.20 · virus 1.62 · swept 2.19 · across 2.37 · the 2.71 · world 2.85
// Music (LOCKDOWN GROOVE, 132 BPM, F minor): kick every beat; claps 0.455 1.364 2.275 …; monitor blips 0.682 1.591
// 2.500 3.182; the flatline stop 3.182–3.636; TITLE impact 3.636; the monitor answers the riff 6.939; clap-roll stop
// 10.455–10.909; THE WORLD STOPS 10.909 (montage on the beat); the shutter stop 14.091; MATCH CUT 14.545.
// One shot per cut; every frame a pure function of t.
// ============================================================================
'use strict';
const CVE = k => (BM.events[k] || []).map(e => e.t ?? e);
const CV_K = CVE('kick'), CV_C = CVE('clap'), CV_OH = CVE('ohat'), CV_HAT = CVE('hat');
function cvHex(a) { return '#' + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join(''); }
function cvMixH(a, b, k) { return cvHex(mix(a, b, clamp(k))); }
// the ambulance light bar: red and blue alternating on the 16ths, each flash a quick attack and a short decay
function cvStrobe(t, ph = 0) { const q = (t + ph) / BM.s16, i = Math.floor(q), u = q - i, e = 0.3 + 0.7 * Math.exp(-u * 2.4); return i % 2 ? { r: 0.18 * e, b: e } : { r: e, b: 0.18 * e }; }
// soft out-of-focus discs (bokeh) at fixed points, each a filled circle with a brighter rim
function cvBokeh(ctx, pts, a = 1) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const [x, y, r, c, k] of pts) { if (k * a < 0.01) continue; ctx.globalAlpha = clamp(k * a);
        ctx.fillStyle = rg(ctx, x, y, r * 0.1, r, [[0, col(c, 0.32)], [0.82, col(c, 0.42)], [0.94, col(c, 0.6)], [1, col(c, 0)]]); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// drizzle: short streaks falling at a slant, lit by whatever light is near (colour per call)
function cvRain(ctx, t, n, c, a, seed = 3, len = 60, slant = 0.18, sp = 1900, w = 1.6) {
    const r = rngFrom(seed); ctx.save(); ctx.lineCap = 'round';
    for (let k = 0; k < n; k++) { const x0 = r() * (W + 300) - 150, ph = r(), z = 0.4 + r() * 0.9, y = ((ph * (H + 200) + t * sp * z) % (H + 200)) - 100, x = x0 + slant * y * 0.3;
        ctx.strokeStyle = col(c, a * (0.35 + 0.65 * r()) * z); ctx.lineWidth = w * z; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - slant * len * z, y - len * z); ctx.stroke(); }
    ctx.restore();
}
// screen positions of the two eye centres of a head drawn with hvFace(x, y, s, P, ex) (iris offset included)
function cvEyes(x, y, s, P, ex) {
    const yaw = ex.yaw || 0, w = P.w || 1;
    return [-1, 1].map(sd => [x + s * (sd * 64 * w + yaw * 114 + (ex.lookX || 0) * 12), y + s * (-2 + (ex.lookY || 0) * 6)]);
}
// catchlights: the light bar mirrored in the wet cornea: a red and a blue sliver, alternating with the strobe
function cvCatch(ctx, eyes, s, st, o = {}) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [ex_, ey_] of eyes) { const cx = ex_ + s * (o.dx ?? 5), cy = ey_ - s * (o.dy ?? 6);
        ctx.fillStyle = col('#ff4a3a', 0.3 + 0.7 * st.r); ctx.beginPath(); ctx.ellipse(cx - s * 5.2, cy, s * 4.6, s * 2.3, -0.12, 0, TAU); ctx.fill();
        ctx.fillStyle = col('#5a8aff', 0.3 + 0.7 * st.b); ctx.beginPath(); ctx.ellipse(cx + s * 4.4, cy - s * 0.8, s * 4.6, s * 2.3, -0.12, 0, TAU); ctx.fill();
        ctx.fillStyle = col('#ffffff', 0.9); ctx.beginPath(); ctx.ellipse(cx + s * (st.r > st.b ? -5.2 : 4.4), cy - s * 0.5, s * 2.2, s * 1.2, -0.12, 0, TAU); ctx.fill();
        // the coloured wash over the lower iris (the light entering the eye)
        ctx.fillStyle = rg(ctx, ex_, ey_ + s * 3, 0, s * 13, [[0, col(st.r > st.b ? '#ff3a30' : '#3a6aff', 0.22)], [1, col('#000000', 0)]]); ctx.beginPath(); ctx.arc(ex_, ey_ + s * 3, s * 13, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// the red / blue light washing a frame from one side (screen), plus its dark counter-side
function cvStrobeWash(ctx, st, x, y, r, k = 1) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = rg(ctx, x, y, 20, r, [[0, col('#ff2a20', 0.5 * st.r * k)], [0.5, col('#ff2a20', 0.16 * st.r * k)], [1, col('#ff2a20', 0)]]); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = rg(ctx, x - 80, y - 120, 20, r, [[0, col('#2a5aff', 0.55 * st.b * k)], [0.5, col('#2a5aff', 0.18 * st.b * k)], [1, col('#2a5aff', 0)]]); ctx.fillRect(0, 0, W, H);
    ctx.restore();
}

// ---------------------------------------------------------------- 1 · "In 2020" (0 – 0.909): her eyes
// Frame 0 is already inside the story: an ECU of a woman in a surgical mask on a wet night street. An ambulance has
// stopped somewhere off her right shoulder; its light bar sweeps her face red, blue, red. Her eyes are on the light;
// on the clap (0.455) they snap to us. Drizzle in the light, her breath pulling the mask in and out.
shot(0, 0.909, (ctx, lt, t) => {
    const st = cvStrobe(t), hd = { x: fbm(t * 1.4, 4) * 9, y: fbm(t * 1.2, 9) * 7 };
    soft(ctx, 's01bg', 9, c => { const C = cvCam({ X: 4.2, Y: 1.7, hy: 760, f: 720 });
        cvStreet(c, t, C, { mood: 'night', light: 0, zNear: 4, wind: 1.4 });
        const L = cvCar(c, C, CV_MOOD.night, { X: 6.5, Z: 10, ax: 'x', dir: -1, kind: 'amb', t, dist: 0, lightsOn: true }); });
    cvBokeh(ctx, [[930, 520, 70, '#ff3a2a', st.r], [1010, 640, 46, '#3a6aff', st.b], [120, 380, 54, '#ffcf8a', 0.7], [260, 250, 36, '#ffd8a0', 0.5], [60, 760, 80, '#ffc070', 0.45], [840, 300, 40, '#ffe0b0', 0.4], [700, 180, 30, '#a8c0ff', 0.5]]);
    cvStrobeWash(ctx, st, 1060, 560, 1300, 0.9);
    // her head: a slow push in, a handheld drift
    const s = 1.78 + 0.07 * lt, x = 530 + hd.x, y = 820 + hd.y;
    const snap = easeOut(clamp((t - 0.43) / 0.1), 3), wid = hvPls(CV_C, t, 0.25);
    const ex = Object.assign({}, CVX.maskFear, {
        lookX: lerp(0.62, 0.0, snap), lookY: lerp(-0.12, 0.02, snap), yaw: lerp(0.16, 0.05, snap), roll: lerp(0.03, -0.01, snap),
        browUp: 0.62 + 0.25 * wid, browIn: 0.85, wide: 0.5 + 0.28 * wid, breath: 0.55 + 0.45 * Math.sin(t * 15), pitch: -0.02 * snap });
    const M = Object.assign({}, CV.maya, { facemask: 'surgical', top: 'parka', maskCol: '#a8cce4', foreheadK: 0.08 });
    const key = cvMixH('#a8b8e8', st.r > st.b ? '#ff8a80' : '#8aa8ff', 0.55 * Math.max(st.r, st.b));
    const Lt = { x: 0.62, key, amb: '#0c0e1c', rim: st.r > st.b ? '#ff5040' : '#5a80ff', rimK: 0.7 + 0.8 * Math.max(st.r, st.b), k: 0.82 };
    hvFace(ctx, x, y, s, M, ex, Lt, t);
    cvCatch(ctx, cvEyes(x, y, s, M, ex), s, st);
    // the light falls harder on her right cheek (screen right): a coloured soft-light pass over the head
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lg(ctx, x - 200, 0, x + 420, 0, [[0, 'rgba(0,0,0,0)'], [1, st.r > st.b ? col('#ff3020', 0.5 * st.r) : col('#3060ff', 0.5 * st.b)]]); ctx.fillRect(0, 0, W, H); ctx.restore();
    // drizzle catching the light, near and far
    cvRain(ctx, t, 70, st.r > st.b ? '#ffb0a8' : '#b8c8ff', 0.22, 5, 70, 0.22, 2200, 1.4);
    soft(ctx, 's01rain', 3, c => cvRain(c, t, 14, '#e8ecff', 0.5, 9, 160, 0.22, 2600, 3), 0.8);
}, { post: { grade: 'rgba(20,30,90,0.3)', vig: 1.0 }, name: 'S01 masked ECU, strobes' });

// ---------------------------------------------------------------- 2 · "a deadly" (0.909 – 1.818): the street empties
// A high view down a busy avenue at dusk: crowds on both pavements, people crossing on the zebra, cars and a bus.
// On the kick + clap at 1.364 the street empties in one beat: the people thin to ghosts and are gone, the cars are
// gone, the lights go grey and wet; only a sheet of newspaper is left tumbling across the crossing.
const CV_S2W = cvWalkersList(31, 46, { z0: 12, z1: 80, kids: 0.12 });
const CV_S2X = (() => { const r = rngFrom(77), L = []; for (let i = 0; i < 13; i++) { const d = r() < 0.5 ? -1 : 1; L.push({ dir: d, X0: -5.5 + r() * 11, Z: 4.9 + r() * 2.3, P: cvPerson(700 + i * 3, { child: r() < 0.15 }), ph: r() }); } return L; })();
function cvCrosser(ctx, C, c, t, M, Lt, k = 1) {   // a pedestrian on the zebra, walking across the street (side view), feet planted
    const v = 0.52 * 1.05, X = c.X0 + c.dir * v * t, [x, y] = cvP(C, X, 0, c.Z), s = (c.P.child ? 1.25 : 1.72) * C.f / c.Z / 1030;
    const pose = hbWalk(t, { t0: c.ph * BM.beat * 2, turn: 0.72, k: 1.05, over: { dir: c.dir, ex: Object.assign({}, CVX.smile, { blink: hxBlink(t, c.ph * 99) }) } });
    contactShadow(ctx, x, y, s * 240, 0.3 * k); hbFig(ctx, x, y, s, c.P, pose, Lt, t);
}
shot(0.909, 1.818, (ctx, lt, t) => {
    const gone = t >= 1.364, u = clamp((t - 1.364) / 0.16), C = cvCam({ X: 1.2 - lt * 0.5, Y: 3.0, hy: 740, f: 980 });
    const mood = gone ? 'empty' : 'dusk', M = CV_MOOD[mood], Lt = gone ? { x: 0.3, key: '#dfe6ee', amb: '#3a4050', rim: '#c8d0dc', rimK: 0.5, k: 0.9 } : { x: -0.5, key: '#ffd0a0', amb: '#3a2a40', rim: '#ffb27a', rimK: 1.0, k: 0.95 };
    const o = { mood, light: gone ? 0 : 2, wind: gone ? 2.2 : 1, extra: [], skySeed: 7, zebra: 4.6, zNear: 2.4 };
    // the cars and the bus (only before)
    if (!gone) {
        o.extra.push({ z: 26, f: () => cvCar(ctx, C, M, { X: -3.4, Z: 26 - t * 6, dir: -1, col: '#2a5a8a', t, dist: t * 6, lightsOn: true }) },
            { z: 18, f: () => cvCar(ctx, C, M, { X: 3.3, Z: 18 + t * 5, dir: 1, col: '#e8e4dc', kind: 'hatch', t, dist: t * 5, lightsOn: true }) },
            { z: 40, f: () => cvCar(ctx, C, M, { X: 3.3, Z: 40 + t * 5, dir: 1, col: '#c8a84a', kind: 'taxi', t, dist: t * 5, lightsOn: true }) },
            { z: 52, f: () => cvCar(ctx, C, M, { X: -3.4, Z: 52 - t * 6, dir: -1, col: '#c8c0b8', kind: 'bus', t, dist: t * 6, seed: 5, lightsOn: true }) },
            { z: 34, f: () => cvCar(ctx, C, M, { X: -3.4, Z: 34 - t * 6, dir: -1, col: '#7a2a24', t, dist: t * 6, lightsOn: true }) },
            { z: 68, f: () => cvCar(ctx, C, M, { X: 3.3, Z: 68 + t * 5, dir: 1, col: '#3a3a40', kind: 'hatch', t, dist: t * 5, lightsOn: true }) });
        for (const w of CV_S2W) o.extra.push({ z: 12 + ((((w.Z0 - 12) + w.v * t) % 68) + 68) % 68, f: () => cvWalker(ctx, C, w, t, M, Lt, { z0: 12, z1: 80 }) });
        for (const c of CV_S2X) o.extra.push({ z: c.Z, f: () => cvCrosser(ctx, C, c, t, M, Lt) });
    }
    cvStreet(ctx, t, C, o);
    // the ghosts: for a few frames after the cut the crowd is still there, thinning, cold and transparent
    if (gone && u < 1) { const g = pooled('s2ghost', W, H), gx = g.getContext('2d'); gx.setTransform(1, 0, 0, 1, 0, 0); gx.clearRect(0, 0, W, H);
        const tg = 1.364 - 1 / 60, M0 = CV_MOOD.dusk, its = [];
        for (const w of CV_S2W) its.push({ z: 12 + ((((w.Z0 - 12) + w.v * tg) % 68) + 68) % 68, f: () => cvWalker(gx, C, w, tg, M0, Lt, { z0: 12, z1: 80 }) });
        for (const c of CV_S2X) its.push({ z: c.Z, f: () => cvCrosser(gx, C, c, tg, M0, Lt, 0) });
        its.sort((a, b) => b.z - a.z); for (const it of its) it.f();
        gx.globalCompositeOperation = 'source-atop'; gx.fillStyle = 'rgba(200,214,230,0.55)'; gx.fillRect(0, 0, W, H); gx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.globalAlpha = 0.75 * Math.pow(1 - u, 1.6); ctx.drawImage(g, 0, -12 * u); ctx.restore(); }
    // after: a newspaper tumbles across the crossing, and a plastic bag lifts off the kerb
    if (gone) { const d = t - 1.364, p = cvP(C, -3.5 + d * 7.5, 0.25 + Math.abs(Math.sin(d * 5)) * 0.5, 5.6), q = C.f / 5.6;
        cvPaper(ctx, p[0], p[1], q * 0.0016, t, 3); const b = cvP(C, 6.4 - d * 3, 0.4 + d * 1.2, 12); cvBag(ctx, b[0], b[1], C.f / 12 * 0.002, t, 5); }
}, { post: { grade: 'rgba(60,50,100,0.18)' }, name: 'S02 crowd -> empty' });

// ---------------------------------------------------------------- 3 · "virus" (1.818 – 2.500): the doctors
// Cold cyan. A hospital corridor rushes past behind them: a doctor in full PPE (hood, N95, goggles) strides at the lens,
// eyes hard above the mask; a second behind her, out of focus, pushes a trolley. The ceiling lights slide over them.
const CV_DOC1 = Object.assign({}, cvPerson(5, { female: true, child: false }), { hair: 'hood', facemask: 'n95', goggles: true, top: 'ppe', name: 'doc1', iris: '#3a2010' });
const CV_DOC2 = Object.assign({}, cvPerson(9, { female: false, child: false }), { hair: 'hood', facemask: 'surgical', goggles: true, top: 'ppe', name: 'doc2', outfit: 'ppe', maskCol: '#9cc8e4', bag: null, phone: false,
    colors: { top: '#dce8ee', legs: '#dce8ee', under: '#dce8ee', shoeCol: '#c8d8e0', sleeve: 'long' } });
const LT_ICU = { x: -0.35, key: '#bfe2ee', amb: '#06202a', rim: '#7ae8ff', rimK: 1.3, k: 0.82 };
shot(1.818, 2.5, (ctx, lt, t) => {
    const cam = { x: 0, y: -40 + lt * 30, z: 1.25 + lt * 0.18, r: 0 }, kick = hvPls(CV_K, t, 0.1);
    soft(ctx, 's03bg', 7, c => { hvCorridor(c, t, cam, {}); });
    // ceiling lights sliding past overhead (the camera backs down the corridor ahead of them)
    for (let k = 0; k < 4; k++) { const u = ((lt * 1.4 + k * 0.25) % 1), y = lerp(560, -260, Math.pow(u, 1.5)), w = lerp(260, 1100, Math.pow(u, 1.5));
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = col('#e8fbff', 0.5 * (1 - u)); ctx.filter = 'blur(6px)'; ctx.fillRect(540 - w / 2, y, w, 30 + 60 * u); ctx.filter = 'none'; ctx.restore(); }
    // the second doctor behind, soft
    soft(ctx, 's03d2', 4, c => { hbFig(c, 250, 1640, 0.92, Object.assign({}, CV_DOC2, { outfit: 'ppe' }), hbWalk(t, { turn: 0.22, k: 1.1, over: { dir: 1, ex: Object.assign({}, hx('focus'), { blink: 0 }), aN: { to: [260, -560] }, aF: { to: [300, -520] } } }), LT_ICU, t);
        // the trolley he pushes: a steel frame, a folded blanket, an oxygen bottle
        c.fillStyle = '#9ab0b8'; c.fillRect(420, 1160, 420, 22); c.fillStyle = '#c8e0e8'; c.fillRect(430, 1110, 400, 50); c.fillStyle = '#5a7a8a'; c.fillRect(440, 1182, 14, 380); c.fillRect(806, 1182, 14, 380);
        c.fillStyle = '#2a8a5a'; c.beginPath(); c.roundRect(700, 960, 56, 160, 20); c.fill(); });
    // the lead doctor, MCU, striding at the lens: the head bobs on the kicks, the eyes hard and steady
    const bob = Math.abs(Math.sin((t / BM.beat) * Math.PI)) * 10, x = 620 + Math.sin(t * 6) * 6, y = 760 + bob, s = 1.32 + 0.05 * lt;
    const ex = Object.assign({}, hx('focus'), { lookX: -0.18, lookY: 0.04, yaw: -0.12, browIn: 0.55, browDown: 0.2, breath: 0.6 + 0.4 * Math.sin(t * 12), blink: 0, sweat: 0 });
    hvFace(ctx, x, y, s, CV_DOC1, ex, LT_ICU, t);
    // the overhead light passing over her hood on each step (a sheen sliding down)
    glow(ctx, x - 60, y - 300 + (lt * 900) % 500, 260, '#e8fbff', 0.25 + 0.15 * kick);
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, 'rgba(60,140,170,1)'], [0.5, 'rgba(150,210,225,1)'], [1, 'rgba(40,90,120,1)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: 'rgba(0,100,130,0.3)', vig: 1.0 }, name: 'S03 PPE doctors' });

// ---------------------------------------------------------------- 4 · "swept across the world" (2.500 – 3.182): the ambulance
// Night. An empty avenue, wet; low camera at the kerb. The ambulance tears across the frame from the left, its bar
// throwing red and blue up the shuttered fronts and smeared in the wet road. The camera pans a little with it.
function cvMoon(ctx, x, y, r, t) {   // a full moon with a soft halo, maria, and moonlit cloud wisps drifting across it
    glow(ctx, x, y, r * 7, '#9ab4ff', 0.22); glow(ctx, x, y, r * 2.6, '#dfe8ff', 0.35);
    ctx.fillStyle = rg(ctx, x - r * 0.3, y - r * 0.3, r * 0.1, r * 1.1, [[0, '#fbfcff'], [0.7, '#dfe6f6'], [1, '#b8c4dc']]); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(120,135,170,0.28)'; for (const [dx, dy, rr] of [[-0.3, -0.2, 0.3], [0.2, 0.15, 0.22], [0.05, -0.38, 0.14], [-0.2, 0.35, 0.18], [0.38, -0.12, 0.12]]) { ctx.beginPath(); ctx.ellipse(x + dx * r, y + dy * r, rr * r, rr * r * 0.8, 0.4, 0, TAU); ctx.fill(); }
    for (let k = 0; k < 3; k++) { const cx = x - r * 3 + ((t * 40 + k * 230) % (r * 7)), cy = y + (k - 1) * r * 0.55, w = r * (1.6 + k * 0.5);
        ctx.fillStyle = lg(ctx, cx, cy - r * 0.2, cx, cy + r * 0.25, [[0, 'rgba(170,185,225,0.55)'], [1, 'rgba(40,52,90,0.75)']]); ctx.beginPath(); ctx.ellipse(cx, cy, w, r * 0.16, -0.05, 0, TAU); ctx.fill(); }
}
shot(2.5, 3.182, (ctx, lt, t) => {
    // the ambulance crosses the avenue on the crossing, close (Z 9), the camera panning with it; a moon over the street
    const C = cvCam({ X: -1.2 + lt * 3.2, Y: 0.75, hy: 1010, f: 900 }), M = CV_MOOD.night, st = cvStrobe(t);
    const ax = -0.11 + 13 * (lt - 0.36), o = { mood: 'night', light: 0, wind: 1.6, shutters: 1, extra: [], zNear: 2, zebra: 7.6,
        sky: (c) => cvMoon(c, 640 - lt * 60, 250, 58, t) };
    let lamps = [];
    o.extra.push({ z: 9, f: () => { lamps = cvCar(ctx, C, M, { X: ax, Z: 9, ax: 'x', dir: 1, kind: 'amb', t, dist: lt * 13, lightsOn: true }); } });
    cvStreet(ctx, t, C, o);
    // the light bar on the facades and in the wet road
    for (const L_ of lamps) { glow(ctx, L_.x, L_.y, 640, L_.c, 0.16); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(12px)'; ctx.fillStyle = lg(ctx, 0, 1060, 0, 1900, [[0, col(L_.c, 0.2)], [1, col(L_.c, 0)]]); ctx.fillRect(L_.x - 70, 1060, 140, 840); ctx.restore(); }
    cvStrobeWash(ctx, st, cvP(C, ax, 2, 9)[0], 860, 1300, 0.45);
    cvRain(ctx, t, 60, '#c8d4ff', 0.18, 11, 60, 0.15, 2100, 1.3);
}, { post: { grade: 'rgba(20,30,100,0.3)', vig: 1.0 }, name: 'S04 ambulance night' });

// ---------------------------------------------------------------- 5 · the stop and the TITLE (3.182 – 5.909): the virus
// The band stops on the flatline (3.182): silence, and out of the dark a single particle turns, dim. On the impact
// (3.636) it flares red, the spikes catch the light, the camera kicks in, and COVID-19 slams onto the frame above it.
shot(3.182, 5.909, (ctx, lt, t) => {
    const hit = t >= 3.6364, u = clamp((t - 3.6364) / 2.2), pk = hit ? Math.exp(-(t - 3.6364) / 0.16) : 0, kick = hit ? hvPls(CV_K, t, 0.12) : 0;
    const R = lerp(300, 380, easeOut(u, 2)) * (1 + 0.04 * pk), y = 1080 - 40 * easeOut(u, 2);
    cvVirusField(ctx, t, { x: 540, y, R, rot: 0.6 + t * 0.22, tilt: 0.3, pulse: 0.3 * kick + pk, glowK: hit ? 0.8 + 0.6 * pk : 0.25 });
    if (!hit) { ctx.fillStyle = `rgba(0,0,0,${0.55 - 0.2 * clamp((t - 3.182) / 0.45)})`; ctx.fillRect(0, 0, W, H); }
    else glow(ctx, 540, y, 900, '#ff3a3a', 0.25 * pk);
}, { post: { grade: 'rgba(80,20,40,0.2)', vig: 1.0 }, name: 'S05 virion + title' });

// ================================================================ BEFORE: everything was normal (5.909 – 10.909)
// a chalk hopscotch on the pavement (the school run passes it; it is still there, washed out, in the empty street)
function cvHopscotch(ctx, C, X0, Z0, M, fade = 1, wet = 0) {
    const Y = 0.151, q = 0.5, w = 0.56, rows = [[1], [2], [3], [4, 5], [6], [7, 8], [9]], fills = ['#f2a0b8', '#f6e08a', '#9ac8f0', '#a8e0a0', '#f2b890'];
    const quad = (x0, x1, z0, z1) => cvQuad(ctx, C, [[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]]);
    const chalk = '#f6f2ea'; ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    rows.forEach((row, i) => { const z0 = Z0 + i * q, z1 = z0 + q, n = row.length;
        row.forEach((num, j) => { const x0 = X0 - (n * w) / 2 + j * w, x1 = x0 + w, zc = (z0 + z1) / 2, lw = Math.max(1, C.f * 0.03 / zc);
            if ((num * 7) % 3 !== 0) { quad(x0 + 0.04, x1 - 0.04, z0 + 0.04, z1 - 0.04); ctx.fillStyle = col(fills[num % fills.length], 0.3 * fade); ctx.fill(); }
            for (const [dx, a] of [[0, 0.8], [0.012, 0.35]]) { quad(x0 + dx, x1 + dx, z0 + dx, z1 - dx); ctx.strokeStyle = col(chalk, a * fade); ctx.lineWidth = lw * (dx ? 0.6 : 1); ctx.stroke(); }
            const p = cvP(C, (x0 + x1) / 2, Y, zc), sc = C.f / zc; ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, (C.Y - Y) / zc * 1.6); ctx.fillStyle = col(chalk, 0.75 * fade); ctx.font = `800 ${Math.round(sc * 0.3)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(num), 0, 0); ctx.restore(); }); });
    { const z0 = Z0 + rows.length * q, zc = z0 + 0.3, p = cvP(C, X0, Y, zc), a = cvP(C, X0 - w * 0.9, Y, z0), b = cvP(C, X0 + w * 0.9, Y, z0), top = cvP(C, X0, Y, z0 + 0.6);   // the HOME half-circle
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.bezierCurveTo(a[0], top[1], b[0], top[1], b[0], b[1]); ctx.strokeStyle = col(chalk, 0.75 * fade); ctx.lineWidth = Math.max(1, C.f * 0.03 / zc); ctx.stroke();
      ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, (C.Y - Y) / zc * 1.6); ctx.fillStyle = col('#f6e08a', 0.8 * fade); ctx.font = `800 ${Math.round(C.f / zc * 0.18)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('HOME', 0, 0); ctx.restore(); }
    // a chalk sun and a heart beside it
    { const zc = Z0 + 1.6, p = cvP(C, X0 - 1.05, Y, zc), sc = C.f / zc, k = (C.Y - Y) / zc * 1.6; ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, k);
      ctx.fillStyle = col('#f6d860', 0.5 * fade); ctx.beginPath(); ctx.arc(0, 0, sc * 0.16, 0, TAU); ctx.fill(); ctx.strokeStyle = col('#f6d860', 0.7 * fade); ctx.lineWidth = Math.max(1, sc * 0.025);
      for (let r = 0; r < 10; r++) { const an = r / 10 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(an) * sc * 0.21, Math.sin(an) * sc * 0.21); ctx.lineTo(Math.cos(an) * sc * 0.31, Math.sin(an) * sc * 0.31); ctx.stroke(); }
      ctx.translate(sc * 0.02, sc * 0.62); ctx.fillStyle = col('#f2809a', 0.55 * fade); ctx.beginPath(); ctx.moveTo(0, sc * 0.08); ctx.bezierCurveTo(-sc * 0.2, -sc * 0.06, -sc * 0.08, -sc * 0.18, 0, -sc * 0.06); ctx.bezierCurveTo(sc * 0.08, -sc * 0.18, sc * 0.2, -sc * 0.06, 0, sc * 0.08); ctx.fill(); ctx.restore(); }
    if (wet > 0) { const a = cvP(C, X0 - 0.5, Y, Z0 + 0.7), b = cvP(C, X0 + 0.9, Y, Z0 + 1.9); ctx.fillStyle = lg(ctx, 0, b[1], 0, a[1], [[0, col(M.sky[1], 0.3 * wet)], [1, col(M.sky[0], 0.4 * wet)]]); ctx.beginPath(); ctx.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) * 0.6, Math.abs(a[1] - b[1]) * 0.5, -0.05, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// ---------------------------------------------------------------- 6 · the busy street, morning (5.909 – 6.818)
// The sidewalk camera (the same set-up returns, emptied, at 14.545): open shops, awnings, a bus pulling away, cars,
// people on both pavements, and two children with backpacks walking to school toward the lens, chatting.
const CV_CAM6 = { X: 8.2, Y: 1.55, hy: 900, f: 1000 };
const CV_S6W = cvWalkersList(61, 30, { z0: 9, z1: 70, kids: 0.15 });
const CV_KIDS = [Object.assign(cvPerson(612, { child: true, female: true }), { bag: 'backpack', bagCol: '#d0503a', hair: 'bunches', hairCol: '#6a3a1e', colors: { top: '#f2c040', legs: '#2e3e5a', under: '#ece4d4', shoeCol: '#e8e4dc', sleeve: 'long' } }),
    Object.assign(cvPerson(615, { child: true, female: false }), { bag: 'backpack', bagCol: '#2a5a8a', hair: 'curly', colors: { top: '#3a8a5a', legs: '#3a3a40', under: '#ece4d4', shoeCol: '#c8342c', sleeve: 'long' } }),
    Object.assign(cvPerson(618, { child: false, female: true }), { bag: 'tote', bagCol: '#c8a050', hair: 'bun', outfit: 'coat', colors: { top: '#8a3a4a', legs: '#2a2a30', under: '#e8e2d6', shoeCol: '#2a2a30', sleeve: 'long' } })];
function cvKidWalk(ctx, C, P, X, Z, t, M, Lt, o = {}) {   // a walker toward the lens at (X, Z) with its own expression and head turn
    const [x, y] = cvP(C, X, 0, Z), s = (P.child ? 1.28 : 1.68) * C.f / Z / 1030;
    contactShadow(ctx, x, y, s * 280, 0.35);
    hbFig(ctx, x, y, s, P, hbWalk(t, { t0: o.t0 ?? 0, turn: o.turn ?? 0.16, k: 1.05, over: { dir: o.dir ?? -1, headTurn: o.head, ex: o.ex || {} } }), Lt, t);
}
shot(5.909, 6.818, (ctx, lt, t) => {
    const C = cvCam(CV_CAM6), M = CV_MOOD.day, Lt = { x: -0.5, key: '#ffe6c4', amb: '#4a4a5a', rim: '#ffe2b0', rimK: 1.0, k: 1 }, o = { mood: 'day', light: 2, wind: 1, extra: [], zNear: 1.2, ground: (c) => cvHopscotch(c, C, 7.95, 1.7, M, 1) };
    o.extra.push({ z: 15 + lt * 4, f: () => cvCar(ctx, C, M, { X: 3.3, Z: 15 + lt * 4, dir: 1, col: '#c8b048', kind: 'bus', t, dist: lt * 4, seed: 3 }) },
        { z: 34 - lt * 9, f: () => cvCar(ctx, C, M, { X: -3.4, Z: 34 - lt * 9, dir: -1, col: '#2a5a8a', t, dist: lt * 9 }) },
        { z: 52 - lt * 9, f: () => cvCar(ctx, C, M, { X: -3.4, Z: 52 - lt * 9, dir: -1, col: '#e8e4dc', kind: 'taxi', t, dist: lt * 9 }) },
        { z: 30 + lt * 7, f: () => cvCar(ctx, C, M, { X: 3.3, Z: 30 + lt * 7, dir: 1, col: '#7a2a24', kind: 'hatch', t, dist: lt * 7 }) },
        { z: 70 - lt * 9, f: () => cvCar(ctx, C, M, { X: -3.4, Z: 70 - lt * 9, dir: -1, col: '#3a3a40', t, dist: lt * 9 }) });
    for (const w of CV_S6W) o.extra.push({ z: 9 + ((((w.Z0 - 9) + w.v * t) % 61) + 61) % 61, f: () => cvWalker(ctx, C, w, t, M, Lt, { z0: 9, z1: 70 }) });
    // the school run: two kids chatting (heads to each other on the claps), their mother a step behind on her phone
    const zk = 4.55 - lt * 0.56, chat = Math.sin((t - 5.909) * 6.9) * 0.5 + 0.5;
    o.extra.push({ z: zk + 1.8, f: () => cvKidWalk(ctx, C, CV_KIDS[2], 9.7, zk + 1.8, t, M, Lt, { t0: 0.2, ex: Object.assign({}, CVX.smile, { lookY: 0.2, blink: hxBlink(t, 61) }) }) },
        { z: zk, f: () => cvKidWalk(ctx, C, CV_KIDS[0], 8.55, zk, t, M, Lt, { t0: 0.0, head: 0.05 - 0.3 * chat, ex: Object.assign({}, CVX.kid, { smile: 0.95, lookX: 0.5 * chat, blink: hxBlink(t, 62) }) }) },
        { z: zk + 0.25, f: () => cvKidWalk(ctx, C, CV_KIDS[1], 9.1, zk + 0.25, t, M, Lt, { t0: BM.beat, head: 0.2, ex: Object.assign({}, CVX.kid, { lookX: -0.5, blink: hxBlink(t, 63) }) }) });
    cvStreet(ctx, t, C, o);
}, { post: { grade: 'rgba(110,80,40,0.14)', vig: 0.8 }, name: 'S06 busy street' });

// ---------------------------------------------------------------- 7 · the café (6.818 – 7.727): people greeting
// Warm, busy: the barista at the machine (the monitor-like beep answer at 6.939 is the till), a customer ordering, two
// friends at a high table laughing over cups, and in the foreground two old friends meeting: a handshake that turns
// into a laugh. Faces kept apart (a handshake, not a hug).
function cvHighTable(ctx, C, X, Z, t, n = 2) {
    const top = cvP(C, X, 1.06, Z), base = cvP(C, X, 0, Z), s = C.f / Z;
    contactShadow(ctx, base[0], base[1], s * 0.4, 0.3);
    ctx.fillStyle = '#2a2420'; ctx.fillRect(top[0] - s * 0.025, top[1], s * 0.05, base[1] - top[1]); ctx.fillRect(base[0] - s * 0.22, base[1] - s * 0.03, s * 0.44, s * 0.03);
    ctx.fillStyle = lg(ctx, top[0] - s * 0.38, 0, top[0] + s * 0.38, 0, [[0, '#6a4a30'], [0.5, '#a8784a'], [1, '#5a3a24']]); ctx.beginPath(); ctx.ellipse(top[0], top[1], s * 0.38, s * 0.07, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4a3020'; ctx.fillRect(top[0] - s * 0.38, top[1], s * 0.76, s * 0.03);
    for (let k = 0; k < n; k++) { const cx = top[0] + (k - (n - 1) / 2) * s * 0.3, cy = top[1] - s * 0.01; ctx.fillStyle = '#f2ece2'; ctx.beginPath(); ctx.roundRect(cx - s * 0.04, cy - s * 0.09, s * 0.08, s * 0.09, s * 0.015); ctx.fill(); ctx.fillStyle = '#8a5a3a'; ctx.beginPath(); ctx.ellipse(cx, cy - s * 0.088, s * 0.034, s * 0.009, 0, 0, TAU); ctx.fill();
        ttSmoke(ctx, t, cx, cy - s * 0.1, '#ffffff', 0.16, 30 + k, 4, s * 0.25, 0.3); }
}
// a person at (X, Z) in the café: standing, a pose function in figure units, facing dir
function cvStand(ctx, C, P, X, Z, pose, Lt, t, sh = 0.35) { const [x, y] = cvP(C, X, 0, Z), s = (P.child ? 1.28 : 1.70) * C.f / Z / 1030; contactShadow(ctx, x, y, s * 260, sh); return hbFig(ctx, x, y, s, P, pose, Lt, t); }
const CV_CAFE_P = [Object.assign(cvPerson(701, { female: true, child: false }), { hair: 'curly', bag: null, phone: false, outfit: 'casual', colors: { top: '#2a6a6a', legs: '#2e3e5a', under: '#e8e2d6', shoeCol: '#e8e4dc', sleeve: 'long' } }),
    Object.assign(cvPerson(703, { female: false, child: false }), { hair: 'side', bag: 'shoulder', bagCol: '#5a3a24', phone: false, outfit: 'coat', colors: { top: '#4a4a52', legs: '#2a2a30', under: '#e8e2d6', shoeCol: '#2a2a30', sleeve: 'long' } }),
    Object.assign(cvPerson(707, { female: true, child: false }), { bag: null, phone: false }), Object.assign(cvPerson(711, { female: false, child: false }), { bag: null, phone: false }),
    Object.assign(cvPerson(713, { female: true, child: false }), { bag: 'tote', phone: true })];
// two friends meeting for coffee, close: busts (the faces carry it), paper cups raised and clinked on the kick
const CV_FR_A = Object.assign(cvPerson(701, { female: true, child: false }), { hair: 'curly', hairCol: '#2a1a12', top: 'hoodie', hoodCol: '#c8843a', age: 0.15, grey: 0, glasses: undefined, foreheadK: 0.12, stubble: 0, beard: 0 });
const CV_FR_B = Object.assign(cvPerson(703, { female: false, child: false }), { hair: 'side', top: 'blazer', blazer: '#3e4a5e', shirtCol: '#e8eef4', age: 0.25, grey: 0, glasses: 'wire', foreheadK: 0.2, beard: 0, stubble: 0 });
function cvCupGrip(ctx, x, y, s, side, P, Lt, o = {}) {
    // a takeaway cup held round its middle: the cup, the back of the hand on the near side, four fingers wrapping across
    // its front (side = the side of the cup the hand is on: -1 left, +1 right); o.rot tilts the cup
    const S = P.skin, lx = Lt.x ?? 0.5, w = 74 * s, h = 120 * s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
    ctx.fillStyle = lg(ctx, -w * 0.5, 0, w * 0.5, 0, [[0, '#c8c4bc'], [0.45 + lx * 0.2, '#fbf9f4'], [1, '#bdb8ae']]); ctx.beginPath(); ctx.moveTo(-w * 0.5, -h * 0.5); ctx.lineTo(w * 0.5, -h * 0.5); ctx.lineTo(w * 0.38, h * 0.5); ctx.lineTo(-w * 0.38, h * 0.5); ctx.closePath(); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = lg(ctx, -w * 0.5, 0, w * 0.5, 0, [[0, '#8a6038'], [0.5, '#c0905a'], [1, '#7a5230']]); ctx.beginPath(); ctx.moveTo(-w * 0.47, -h * 0.18); ctx.lineTo(w * 0.47, -h * 0.18); ctx.lineTo(w * 0.42, h * 0.22); ctx.lineTo(-w * 0.42, h * 0.22); ctx.closePath(); ctx.fill();   // the kraft sleeve
    ctx.fillStyle = '#f4f2ee'; ctx.beginPath(); ctx.roundRect(-w * 0.56, -h * 0.62, w * 1.12, h * 0.14, 5 * s); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke();   // the lid
    ctx.fillStyle = '#e8e6e0'; ctx.beginPath(); ctx.roundRect(-w * 0.4, -h * 0.7, w * 0.8, h * 0.1, 4 * s); ctx.fill(); ctx.stroke();
    // the back of the hand on its side of the cup, then the fingers across the front
    const sd = side, base = lg(ctx, sd * w * 0.9, 0, -sd * w * 0.4, 0, [[0, shade(S.base, 0.3)], [0.5, S.base], [1, tint(S.base, 0.12)]]);
    ctx.fillStyle = base; ctx.beginPath(); ctx.ellipse(sd * w * 0.52, h * 0.02, w * 0.3, h * 0.27, sd * 0.15, 0, TAU); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.7); ctx.lineWidth = 2; ctx.stroke();
    for (let k = 0; k < 4; k++) { const fy = -h * 0.14 + k * h * 0.1, len = w * (0.78 - k * 0.1), fw = h * 0.095 * (1 - k * 0.08);
        ctx.fillStyle = lg(ctx, 0, fy - fw / 2, 0, fy + fw / 2, [[0, tint(S.base, 0.12)], [0.6, S.base], [1, shade(S.base, 0.25)]]);
        ctx.beginPath(); ctx.roundRect(sd > 0 ? w * 0.42 - len : -w * 0.42, fy - fw / 2, len, fw, fw / 2); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.6); ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = col(S.light, 0.6); ctx.beginPath(); ctx.ellipse(sd > 0 ? w * 0.42 - len + fw * 0.55 : -w * 0.42 + len - fw * 0.55, fy - fw * 0.05, fw * 0.28, fw * 0.2, 0, 0, TAU); ctx.fill(); }   // a nail
    ctx.restore();
}
shot(6.818, 7.727, (ctx, lt, t) => {
    const C = cvCam({ X: 0.1 - lt * 0.15, Y: 1.45, hy: 760, f: 1000 }), LtC = { x: -0.45, key: '#ffe2bc', amb: '#4a3428', rim: '#ffd8a0', rimK: 1.1, k: 1 };
    // the busy café behind them, out of focus: the barista, a woman ordering, friends at a high table, a queue
    soft(ctx, 's7bg', 7, c => { cvCafe(c, t, C, {});
        cvStand(c, C, CV_CAFE_P[4], 0.4, 5.2, hbPose({ turn: 0.4, dir: -1, ex: Object.assign({}, CVX.smile, { lookX: 0.3, lookY: -0.2 }) }), LtC, t, 0.25);
        cvStand(c, C, CV_CAFE_P[3], -0.6, 5.6, hbPose({ turn: 0.3, dir: 1, ex: CVX.smile }), LtC, t, 0.25);
        cvHighTable(c, C, 1.9, 4.1, t, 2);
        cvStand(c, C, CV_CAFE_P[2], 1.45, 4.15, hbPose({ turn: 0.45, dir: 1, ex: hx('laughing'), aN: { to: [250, -620], curl: 0.75 } }), LtC, t, 0.3);
        cvStand(c, C, CV_CAFE_P[1], 2.35, 4.2, hbPose({ turn: 0.45, dir: -1, ex: CVX.beam, aN: { to: [230, -640], curl: 0.75 } }), LtC, t, 0.3);
        cvStand(c, C, CV_CAFE_P[0], -1.7, 4.4, hbPose({ turn: 0.5, dir: 1, ex: CVX.smile, aN: { to: [200, -600], curl: 0.7 } }), LtC, t, 0.3); });
    glow(ctx, 160, 420, 700, '#fff0d0', 0.25);
    // the raise (7.0 -> the clink on the kick 7.273), the knock back, the laugh
    const clinkT = 7.273, up = easeOut(clamp((t - 6.98) / (clinkT - 6.98)), 2.2), knock = t >= clinkT ? Math.exp(-(t - clinkT) / 0.08) : 0, laugh = smooth(span(t, clinkT + 0.04, clinkT + 0.25)), bob = Math.abs(Math.sin((t - clinkT) / BM.beat * Math.PI)) * laugh;
    const xa = 262, ya = 830, sa = 0.88, xb = 832, yb = 842, sb = 0.92;
    const exA = Object.assign({}, hx('laughing'), { jaw: 0.06 + 0.12 * laugh + 0.05 * bob, smile: 0.9, cheek: 0.7, squint: 0.25 + 0.3 * laugh, yaw: 0.18, lookX: lerp(0.55, 0.3, up) + 0.2 * laugh, lookY: lerp(0, 0.3, up * (1 - laugh)), pitch: -0.05 * laugh - 0.03 * bob, roll: 0.04 * laugh, blink: t < 7.0 ? hxBlink(t, 74) : 0, breath: 0.3 + 0.3 * bob, hairLag: 0.3 * bob });
    const talk = t < 7.0 ? Math.abs(Math.sin((t - 6.818) * 19)) : 0;
    const exB = Object.assign({}, CVX.beam, { jaw: 0.1 * talk + 0.14 * laugh + 0.04 * bob, shut: t < 7.0 ? 0.4 : 0.2, yaw: -0.2, lookX: lerp(-0.5, -0.3, up), lookY: lerp(0, 0.3, up * (1 - laugh)), pitch: -0.04 * laugh, roll: -0.03 * laugh, blink: t < 7.0 ? hxBlink(t, 75) : 0, breath: 0.3 + 0.3 * bob });
    hvFace(ctx, xa, ya + 6 * bob, sa, CV_FR_A, exA, LtC, t);
    hvFace(ctx, xb, yb + 5 * bob, sb, CV_FR_B, exB, LtC, t);
    // their cup arms: from chest height up to the clink between them
    const ca = [lerp(440, 506, up) - 8 * knock, lerp(1230, 960, up) + 6 * bob], cb = [lerp(650, 580, up) + 8 * knock, lerp(1250, 970, up) + 5 * bob];
    // explicit elbows: low by the waist, the forearm rising to the cup (the IK arm folds up when the hand is this close)
    const ea = [lerp(395, 330, up), lerp(1480, 1400, up)], eb = [lerp(705, 760, up), lerp(1490, 1425, up)];
    hvArm(ctx, xa + 228 * sa, ya + 392 * sa, ea[0], ea[1], ca[0] - 34, ca[1] + 30, sa * 0.92, CV_FR_A, LtC, { sleeve: { col: '#c8843a', len: 1.0 }, hs: 0.01 });
    hvArm(ctx, xb - 232 * sb, yb + 392 * sb, eb[0], eb[1], cb[0] + 34, cb[1] + 32, sb * 0.92, CV_FR_B, LtC, { sleeve: { col: '#3e4a5e', len: 1.0 }, hs: 0.01 });
    cvCupGrip(ctx, ca[0], ca[1], 1.0, -1, CV_FR_A, LtC, { rot: 0.12 - 0.1 * up + 0.08 * knock });
    cvCupGrip(ctx, cb[0], cb[1], 1.0, 1, CV_FR_B, LtC, { rot: -0.1 + 0.08 * up - 0.08 * knock });
    if (t >= clinkT && t < clinkT + 0.3) { const d = t - clinkT, r = rngFrom(17), mx = (ca[0] + cb[0]) / 2, my = Math.min(ca[1], cb[1]) - 70;
        glow(ctx, mx, my, 120, '#fff6e0', 0.5 * (1 - d / 0.3)); for (let k = 0; k < 8; k++) { const a = -Math.PI * (0.15 + 0.7 * r()), v = 220 + r() * 200; ctx.fillStyle = `rgba(150,100,60,${0.7 * (1 - d / 0.3)})`; ellipse(ctx, mx + Math.cos(a) * v * d, my + Math.sin(a) * v * d + 700 * d * d, 4, 4); ctx.fill(); } }
    ttMotes(ctx, t, 0, 300, W, 900, 40, '#ffe8c0', 0.3, 7);
}, { post: { grade: 'rgba(120,80,40,0.16)', vig: 0.85 }, name: 'S07 cafe: two friends, the clink' });

// ---------------------------------------------------------------- 8a · the kitchen (7.727 – 9.091): the pancake and the hug
// Medium across the hob, morning sun through the window behind. Maya cooks breakfast: the pan in her left hand, a
// pancake sizzling. She jiggles the pan on the beats, and on the kick at 8.182 she FLIPS it: it turns over in the air
// (her eyes follow it up and down) and lands back in the pan on the clap 8.636 -- the very moment Lily, who has run in
// from the right in her pyjamas, hugs her from behind, cheek pressed to her side, an arm round her waist. Maya startles,
// looks down at her and beams (her hand reaches Lily's head in the close-up that follows).
const LT_KIT2 = { x: 0.5, key: '#ffe6c4', amb: '#4a3a30', rim: '#ffe0b0', rimK: 1.15, k: 1 };
const CV_MAYA_K = Object.assign({}, CV.maya);
const CV_FLIP = { up: 8.182, land: 8.636, H: 430 };
function cvPancake(ctx, x, y, s, phi, t, o = {}) {   // phi = rotation about its horizontal axis (0 raw side up, PI cooked side up)
    // seen from ~21 deg above: the disc opens toward the lens as it turns over (face-on near the top of the flip), goes
    // edge-on just before it lands, and shows its other side after
    const el = 0.365, v = Math.sin(el + phi), top = v >= 0, sq = o.squash || 0;
    const rx = 112 * s * (1 + 0.1 * sq), ry = rx * Math.max(0.06, Math.abs(v)) * (1 - 0.22 * sq), th = (3 + 9 * Math.abs(Math.cos(el + phi))) * s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
    ctx.fillStyle = '#9a5a20'; ctx.beginPath(); ctx.ellipse(0, th * 0.5, rx, ry, 0, 0, TAU); ctx.fill();   // its edge (thickness)
    ctx.fillStyle = rg(ctx, -rx * 0.2, -ry * 0.4, rx * 0.1, rx * 1.1, top ? [[0, '#f8dca0'], [0.7, '#eab868'], [1, '#c88a3a']] : [[0, '#e0a050'], [0.6, '#c07a30'], [1, '#8a4a18']]);
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(90,40,10,0.55)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.clip(); const r = rngFrom(top ? 3 : 4);
    if (top) for (let k = 0; k < 18; k++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.82, bx = Math.cos(a) * d * rx, by = Math.sin(a) * d * ry, pr = (2 + r() * 4) * s, pop = 0.5 + 0.5 * Math.sin(t * (6 + r() * 5) + k);
        ctx.fillStyle = `rgba(150,90,30,${0.25 + 0.3 * pop})`; ellipse(ctx, bx, by, pr, pr * Math.max(0.3, Math.abs(v) * 2.8)); ctx.fill(); }   // bubbles in the raw batter
    else for (let k = 0; k < 26; k++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.9; ctx.fillStyle = `rgba(110,50,10,${0.18 + r() * 0.25})`; ellipse(ctx, Math.cos(a) * d * rx, Math.sin(a) * d * ry, (6 + r() * 14) * s, (4 + r() * 8) * s * Math.max(0.2, Math.abs(v) * 2.8), r() * 3); ctx.fill(); }   // the browned lace
    ctx.fillStyle = 'rgba(255,250,230,0.35)'; ctx.beginPath(); ctx.ellipse(-rx * 0.25, -ry * 0.35, rx * 0.45, ry * 0.25, -0.1, 0, TAU); ctx.fill();
    ctx.restore(); ctx.restore();
}
function cvPan(ctx, hx, hy, ang, s, t, o = {}) {   // a cast-iron frying pan held by its handle at (hx, hy); ang = handle direction toward the pan
    const L = 215 * s, rx = 168 * s, ry = 64 * s, ca = Math.cos(ang), sa = Math.sin(ang), px = hx + ca * (L + rx * 0.95), py = hy + sa * (L + rx * 0.25) + 6 * s;
    // the handle: a riveted iron bar with a hanging hole, ending inside the fist
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang); ctx.fillStyle = lg(ctx, 0, -14 * s, 0, 14 * s, [[0, '#5a5a60'], [0.4, '#2a2a30'], [1, '#141418']]);
    ctx.beginPath(); ctx.roundRect(-46 * s, -12 * s, L + 40 * s, 24 * s, 10 * s); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#0a0a0c'; ctx.beginPath(); ctx.ellipse(-26 * s, 0, 8 * s, 5 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
    // the pan: outer wall (seen from slightly above), inner floor, the rim's highlight
    ctx.fillStyle = lg(ctx, px - rx, 0, px + rx, 0, [[0, '#1a1a1e'], [0.45, '#3e3e44'], [1, '#141418']]); ctx.beginPath(); ctx.ellipse(px, py + 20 * s, rx * 0.97, ry * 0.95, 0, 0, Math.PI); ctx.lineTo(px - rx, py); ctx.ellipse(px, py, rx, ry, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#26262a'; ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = rg(ctx, px - rx * 0.2, py - ry * 0.3, 4, rx, [[0, '#4a4a52'], [1, '#18181c']]); ctx.beginPath(); ctx.ellipse(px, py + 3 * s, rx * 0.86, ry * 0.8, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,220,0.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(px, py, rx - 2, ry - 2, 0, Math.PI * 1.05, Math.PI * 1.7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,190,120,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(px, py + 20 * s, rx * 0.97, ry * 0.95, 0, 0.2, Math.PI - 0.2); ctx.stroke();   // the flame's glow on the underside
    return [px, py];
}
function cvHob(ctx, y, t, bx) {   // the near edge of the cooker: black glass, a cast-iron pan support, a ring of blue gas flames at bx
    ctx.fillStyle = lg(ctx, 0, y, 0, H, [[0, '#2a2a30'], [1, '#0e0e12']]); ctx.beginPath(); ctx.moveTo(-20, y + 30); ctx.lineTo(W + 20, y); ctx.lineTo(W + 20, H); ctx.lineTo(-20, H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,220,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-20, y + 30); ctx.lineTo(W + 20, y); ctx.stroke();
    ctx.fillStyle = 'rgba(255,230,200,0.08)'; ctx.beginPath(); ctx.ellipse(780, y + 70, 260, 26, -0.02, 0, TAU); ctx.fill();   // the window's reflection in the glass
    const fy = y + 72; ctx.fillStyle = '#18181c'; ctx.beginPath(); ctx.ellipse(bx, fy + 8, 120, 26, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 22; k++) { const a = k / 22 * TAU, fx = bx + Math.cos(a) * 92, fz = fy + Math.sin(a) * 20, fl = 0.75 + 0.25 * Math.sin(t * 31 + k * 2.3) * Math.sin(t * 13 + k), hgt = 26 * fl;
        ctx.fillStyle = lg(ctx, 0, fz, 0, fz - hgt, [[0, 'rgba(90,140,255,0.85)'], [0.6, 'rgba(120,170,255,0.4)'], [1, 'rgba(160,200,255,0)']]);
        ctx.beginPath(); ctx.moveTo(fx - 7, fz); ctx.quadraticCurveTo(fx - 4, fz - hgt * 0.6, fx + Math.sin(t * 20 + k) * 3, fz - hgt); ctx.quadraticCurveTo(fx + 4, fz - hgt * 0.6, fx + 7, fz); ctx.closePath(); ctx.fill(); }
    glow(ctx, bx, fy - 6, 160, '#6a9aff', 0.28); ctx.restore();
    ctx.strokeStyle = '#26262c'; ctx.lineWidth = 12; ctx.lineCap = 'round'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(bx + sd * 60, fy - 2); ctx.lineTo(bx + sd * 190, fy - 10); ctx.stroke(); }
}
shot(7.727, 9.091, (ctx, lt, t) => {
    const hugT = CV_FLIP.land, hug = easeOut(clamp((t - hugT + 0.03) / 0.12), 2), startle = Math.exp(-Math.max(0, t - hugT) / 0.12) * (t >= hugT - 0.02 ? 1 : 0), look = smooth(span(t, 8.7, 8.92)), drift = lt / 1.364, push = 1 + 0.045 * easeInOut(drift, 2);
    soft(ctx, 's8abg', 5, c => { const C = cvCam({ X: -0.4 + drift * 0.06, Y: 1.5, hy: 820, f: 1100 }); cvKitchen(c, t, C, { tv: 0, sun: 1, steam: 1 }); });
    glow(ctx, 780, 520, 760, '#fff0d0', 0.24);
    ctx.save(); ctx.translate(560, 900); ctx.scale(push, push); ctx.translate(-560, -900);
    // ---- the flip: anticipation dip, the toss on the kick, the flight (one half turn), the catch on the clap
    const u = clamp((t - CV_FLIP.up) / (CV_FLIP.land - CV_FLIP.up)), flying = t >= CV_FLIP.up && t < CV_FLIP.land;
    const dip = smooth(span(t, 8.02, 8.16)) * (1 - smooth(span(t, 8.16, 8.2))), toss = Math.exp(-Math.max(0, t - CV_FLIP.up) / 0.07) * (t >= CV_FLIP.up - 0.04 ? smooth(span(t, CV_FLIP.up - 0.04, CV_FLIP.up)) : 0), catchK = t >= hugT ? Math.exp(-(t - hugT) / 0.09) : 0;
    const jig = t < 8.0 ? Math.sin((t - 7.727) / BM.beat * Math.PI * 2) * 12 : 0;   // a little shake of the pan on the beats
    const hx = 300 + jig, hy = 1500 + 26 * dip - 70 * toss + 24 * catchK + 8 * startle, ang = 0.34 - 0.08 * dip + 0.2 * toss - 0.05 * catchK;
    // ---- Lily: runs in from the right behind her mother (two steps a beat: the head bobs, the bunches swing), into the hug
    const ru = clamp((t - 7.85) / (hugT - 7.85)), xl = lerp(1330, 858, 1 - Math.pow(1 - ru, 1.8)), bob = (1 - hug) * Math.abs(Math.sin((t - 7.85) / (BM.beat / 2) * Math.PI)) * 24;
    const yl = 1175 - bob + 14 * hug, sl = 0.76;
    if (t > 7.85) { const exL = t < hugT - 0.03 ? Object.assign({}, CVX.kidJoy, { jaw: 0.06, shut: 0.6, yaw: -0.2, lookX: -0.6, lookY: -0.3, roll: -0.05, hairLag: 0.7 * Math.sin((t - 7.85) * 14), blink: 0 })
            : Object.assign({}, CVX.kidHug, { squint: 0.75, open: 0.05, yaw: -0.22, roll: -0.16 * hug, cheek: 0.8, hairLag: 0.35 * Math.exp(-(t - hugT) * 6) * Math.sin((t - hugT) * 20) });
        hvFace(ctx, xl, yl, sl, CV.lily, exL, LT_KIT2, t); }
    // ---- Maya: eyes on the pan, humming (a small nod on the beats); she follows the pancake up and down; startles; looks to Lily and beams
    const xm = 470, ym = 600, sm = 0.86, fy = u < 1 && flying ? 4 * CV_FLIP.H * u * (1 - u) : 0;
    const nod = Math.sin((t - 7.727) / BM.beat * Math.PI * 2) * 0.03 * (1 - look);
    const follow = flying ? clamp(fy / CV_FLIP.H) : 0;
    const exM = Object.assign({}, CVX.busy, { smile: lerp(0.3, 0.92, look) + 0.15 * follow * (1 - look), cheek: lerp(0.2, 0.72, look), squint: 0.32 * look, shut: 1,
        browUp: 0.15 + 0.25 * follow + 0.6 * startle, wide: 0.45 * startle, yaw: lerp(-0.1, 0.16, look), lookX: lerp(0.05, 0.75, look), lookY: lerp(0.62 - 0.85 * follow, 0.55, look),
        pitch: 0.06 + nod - 0.06 * follow, roll: lerp(0, -0.05, look), shoulders: 0.6 * startle, blink: t < 8.0 ? hxBlink(t, 81) : 0, breath: 0.3 + 0.2 * Math.sin(t * 2.6), hairLag: 0.5 * startle * Math.sin((t - hugT) * 18) });
    hvFace(ctx, xm, ym, sm, CV_MAYA_K, exM, LT_KIT2, t);
    const shL = [xm - 255 * sm, ym + 395 * sm - 20 * startle], shR = [xm + 255 * sm, ym + 395 * sm - 20 * startle], edgeR = xm + 333 * sm;
    // Lily's arm round Maya's waist: it comes round from behind her (clipped to Maya's front), the small hand flat on her tummy
    if (t >= hugT - 0.03) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, edgeR - 4, H); ctx.clip();
        cvArm(ctx, 1010, 1478, lerp(edgeR - 10, 612, hug), 1462 - 6 * hug, sl * 0.92, -1, CV.lily, LT_KIT2, { sleeve: '#b9a2e0', hs: 0.8, bend: 1, curl: 0.3, spread: 0, wrist: 0.05, l1: 260, l2: 250 }); ctx.restore(); }
    // her free (right) arm hangs relaxed at her side (a little sway with the startle); the touch comes in the close-up
    cvArm(ctx, shR[0], shR[1], edgeR + 34 + 10 * startle, 2010, sm, 1, CV_MAYA_K, LT_KIT2, { sleeve: '#b8603e', hs: 1.0, bend: -1, curl: 0.3, spread: 0.02, cap: -1, knit: true });
    // the cooker, the pan and the pancake, her pan hand
    cvHob(ctx, 1770, t, 560);
    ttSmoke(ctx, t, 560, 1560, '#ffffff', 0.16, 9, 6, 260, 0.6);
    const [px, py] = cvPan(ctx, hx, hy, ang, 1, t);
    if (!flying) { const done = t >= CV_FLIP.land, sq = done ? Math.exp(-(t - hugT) / 0.08) : 0; cvPancake(ctx, px + (done ? 0 : jig * 0.6), py - 4 - 10 * sq, 1, done ? Math.PI : 0, t, { squash: sq, tilt: ang * 0.12 }); }
    cvArm(ctx, shL[0], shL[1], hx, hy, sm, -1, CV_MAYA_K, LT_KIT2, { sleeve: '#b8603e', hs: 1.0, bend: 1, curl: 0.88, spread: 0, wrist: -0.25, cap: 1, knit: true });
    if (flying) cvPancake(ctx, lerp(px, px + 10, u), py - 4 - fy, 1, Math.PI * easeInOut(u, 1.6), t, { tilt: 0.25 * Math.sin(u * Math.PI) });
    if (t >= hugT && t < hugT + 0.35) { const d = t - hugT, r = rngFrom(31); for (let k = 0; k < 9; k++) { const a = -Math.PI * (0.1 + 0.8 * r()), v = 260 + r() * 260; ctx.fillStyle = `rgba(255,240,210,${0.6 * (1 - d / 0.35)})`; ellipse(ctx, px + Math.cos(a) * v * d, py - 10 + Math.sin(a) * v * d + 900 * d * d, 4, 4); ctx.fill(); } }
    ctx.restore();
    ttMotes(ctx, t, 0, 200, W, 900, 30, '#ffe8c0', 0.3, 8);
}, { post: { grade: 'rgba(120,80,40,0.14)', vig: 0.85 }, name: 'S08a kitchen: pancake flip and the hug' });

// Maya's forearm in her knit cardigan, reaching in from above the frame: the sleeve widens toward the camera (the
// elbow is nearer the lens than the hand), knit ribs follow the arm, a stitch texture, two soft twist folds, the
// sleeve bunching above a ribbed cuff, the lit edge catching the key. (ax,ay) = elbow (off frame), (bx,by) = cuff.
function cvKnitSleeve(ctx, ax, ay, bx, by, s, kn, Lt, t) {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, lx = Lt.x ?? 0.5;
    const w0 = 74 * s, w1 = 42 * s, cuffL = 40 * s, u0 = -60 * s;
    const P = (u, v) => [ax + ux * u + nx * v, ay + uy * u + ny * v];              // u along the arm, v across it
    const W = u => lerp(w0, w1, Math.pow(clamp(u / L), 0.8));
    const uE = L - cuffL + 4 * s, uC0 = uE - 14 * s, uC1 = L + 5 * s, cw = w1 * 0.9;  // sleeve end; cuff from uC0 to uC1
    const lit = nx * (lx - 0.1) < 0 ? 1 : -1;
    const [g0x, g0y] = P(L * 0.6, -W(L * 0.6) * lit), [g1x, g1y] = P(L * 0.6, W(L * 0.6) * lit);
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // the ribbed cuff first: the sleeve's soft edge overlaps its top
    const cuff = () => { ctx.beginPath(); { const [x, y] = P(uC0, -cw); ctx.moveTo(x, y); } { const [x, y] = P(uC1 - 6 * s, -cw * 0.97); ctx.lineTo(x, y); }
        { const [cx, cy] = P(uC1 + 2 * s, -cw * 0.97), [x, y] = P(uC1 + 2 * s, 0); ctx.quadraticCurveTo(cx, cy, x, y); } { const [cx, cy] = P(uC1 + 2 * s, cw * 0.97), [x, y] = P(uC1 - 6 * s, cw * 0.97); ctx.quadraticCurveTo(cx, cy, x, y); }
        { const [x, y] = P(uC0, cw); ctx.lineTo(x, y); } ctx.closePath(); };
    cuff(); ctx.fillStyle = lg(ctx, g0x, g0y, g1x, g1y, [[0, tint(kn, 0.04)], [0.5, shade(kn, 0.14)], [1, shade(kn, 0.55)]]); ctx.fill();
    ctx.save(); cuff(); ctx.clip(); ctx.strokeStyle = col(shade(kn, 0.5), 0.45); ctx.lineWidth = 2.6 * s;
    for (let k = -8; k <= 8; k++) { const [x0, y0] = P(uC0, k / 8.5 * cw), [x1, y1] = P(uC1 + 4 * s, k / 8.5 * cw); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
    ctx.restore(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.2; cuff(); ctx.stroke();
    // the sleeve: tapered, ending in a rounded, slightly bunched edge over the cuff
    const outline = () => { ctx.beginPath(); const N = 24; for (let i = 0; i <= N; i++) { const u = lerp(u0, uE, i / N), [x, y] = P(u, W(u)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        { const w = W(uE), [c1x, c1y] = P(uE + 13 * s, w * 0.96), [m1x, m1y] = P(uE + 13 * s, 0), [c2x, c2y] = P(uE + 13 * s, -w * 0.96), [e2x, e2y] = P(uE, -w); ctx.quadraticCurveTo(c1x, c1y, m1x, m1y); ctx.quadraticCurveTo(c2x, c2y, e2x, e2y); }
        for (let i = N; i >= 0; i--) { const u = lerp(u0, uE, i / N), [x, y] = P(u, -W(u)); ctx.lineTo(x, y); } ctx.closePath(); };
    outline(); ctx.fillStyle = lg(ctx, g0x, g0y, g1x, g1y, [[0, tint(kn, 0.16)], [0.45, kn], [1, shade(kn, 0.5)]]); ctx.fill();
    ctx.save(); outline(); ctx.clip();
    // knit ribs (wales) along the arm, converging with the taper; light and dark pairs
    for (let k = -9; k <= 9; k++) { const f = k / 9.5;
        for (const [cc, a, lw, df] of [[shade(kn, 0.45), 0.3, 3.2 * s, 0], [tint(kn, 0.3), 0.16, 1.6 * s, 0.045]]) {
            ctx.strokeStyle = col(cc, a); ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const u = lerp(u0, uE + 14 * s, i / 12), [x, y] = P(u, (f + df) * W(u)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); } }
    // the stitch texture: small V's between the ribs
    { const r = rngFrom(807); ctx.strokeStyle = col(shade(kn, 0.35), 0.22); ctx.lineWidth = 1.4 * s; for (let k = 0; k < 260; k++) { const u = lerp(u0 + 20 * s, uE, r()), v = (r() * 2 - 1) * W(u) * 0.95, [x, y] = P(u, v), a = 4 * s;
        ctx.beginPath(); ctx.moveTo(x - nx * a - ux * a, y - ny * a - uy * a); ctx.lineTo(x, y); ctx.lineTo(x + nx * a - ux * a, y + ny * a - uy * a); ctx.stroke(); } }
    // two soft twist folds across the forearm; the knit bunching in soft curves toward the cuff
    for (const [u, v0, v1, a] of [[L * 0.38, -0.8, 0.6, 0.3], [L * 0.62, -0.5, 0.9, 0.26]]) { const [x0, y0] = P(u, v0 * W(u)), [x1, y1] = P(u + 60 * s, v1 * W(u)), [cx, cy] = P(u + 10 * s, 0.1 * W(u));
        ctx.strokeStyle = col(shade(kn, 0.6), a); ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke();
        ctx.strokeStyle = col(tint(kn, 0.35), a * 0.6); ctx.lineWidth = 2.5 * s; ctx.beginPath(); ctx.moveTo(x0 + ux * 7 * s, y0 + uy * 7 * s); ctx.quadraticCurveTo(cx + ux * 7 * s, cy + uy * 7 * s, x1 + ux * 7 * s, y1 + uy * 7 * s); ctx.stroke(); }
    for (let k = 0; k < 2; k++) { const u = uE - 16 * s - k * 22 * s, w = W(u), [x0, y0] = P(u - 4 * s, -w * (0.75 - k * 0.2)), [x1, y1] = P(u - 2 * s, w * (0.55 + k * 0.25)), [cx, cy] = P(u + 10 * s, 0);
        ctx.strokeStyle = col(shade(kn, 0.6), 0.26); ctx.lineWidth = 3.6 * s; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke(); }
    // shadow on the underside
    { const [a0, b0] = P(0, -W(0) * lit), [a1, b1] = P(0, W(0) * lit); ctx.fillStyle = lg(ctx, a0, b0, a1, b1, [[0, 'rgba(0,0,0,0)'], [0.7, 'rgba(0,0,0,0)'], [1, 'rgba(20,6,2,0.3)']]); ctx.fillRect(Math.min(ax, bx) - 200 * s, Math.min(ay, by) - 200 * s, Math.abs(bx - ax) + 400 * s, Math.abs(by - ay) + 400 * s); }
    ctx.restore();
    ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.4; outline(); ctx.stroke();
    // the rim on the lit edge
    ctx.strokeStyle = col(Lt.rim || '#ffe0b0', 0.4 * Math.min(1.4, Lt.rimK ?? 0.6)); ctx.lineWidth = 5 * s; ctx.beginPath(); for (let i = 0; i <= 16; i++) { const u = lerp(u0, uE - 4 * s, i / 16), [x, y] = P(u, -lit * (W(u) - 4 * s)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    ctx.restore();
}
// ---------------------------------------------------------------- 8b · Lily (9.091 – 10.909): the hand on her head
// Close on Lily, hugging her bunny, beaming up at her mother (off frame left). Maya's
// hand lands on her hair (continuing the reach from the previous shot) and strokes it. On the clap-roll stop (10.455)
// the TV comes on off to the right: blue light flickers over her face, she turns toward it, and the smile goes.
shot(9.091, 10.909, (ctx, lt, t) => {
    const tv = smooth(span(t, 10.36, 10.5)), turnK = smooth(span(t, 10.47, 10.78)), push = easeInOut(clamp(lt / 1.818), 2), fl = tv * (0.75 + 0.25 * Math.sin(t * 37) * Math.sin(t * 11));
    soft(ctx, 's8bbg', 9, c => { const C = cvCam({ X: 0.6, Y: 1.15, hy: 980, f: 900 }); cvKitchen(c, t, C, { tv: tv, sun: 1, steam: 1 }); });
    glow(ctx, 760, 420, 700, '#fff0d0', 0.2 * (1 - tv));
    ctx.save(); ctx.translate(540, 900); ctx.scale(1 + 0.04 * push, 1 + 0.04 * push); ctx.translate(-540, -900);
    // Maya beside her, out of focus at the frame edge (her cardigan and tee)
    const Lt = { x: lerp(-0.45, 0.65, tv * 0.8), key: cvMixH('#ffe6c4', '#b8d0ff', tv * 0.65), amb: '#4a3a30', rim: cvMixH('#ffe0b0', '#7aa8ff', tv), rimK: 1.0 + 0.5 * fl, k: 1 };
    const x = 600, y = 860, s = 1.28, crown = y - 280 * s;
    const exL = Object.assign({}, CVX.kid, { smile: lerp(0.95, 0.05, turnK), cheek: lerp(0.6, 0, turnK), squint: lerp(0.12, 0, turnK), wide: 0.12 * (1 - turnK), shut: 1, flush: 0.25,
        browUp: lerp(0.3, 0.6, turnK), browIn: 0.45 * turnK, yaw: lerp(-0.14, 0.16, turnK), lookX: lerp(-0.55, 0.75, turnK), lookY: lerp(-0.7, -0.05, turnK), pitch: lerp(-0.06, 0, turnK),
        blink: lt > 0.5 && lt < 0.6 ? Math.sin((lt - 0.5) / 0.1 * Math.PI) : 0, breath: 0.3 + 0.2 * Math.sin(t * 3), hairLag: 0.15 * Math.sin(t * 2) });
    hvFace(ctx, x, y, s, CV.lily, exL, Lt, t);
    cvBunny(ctx, x - 150, y + 610, 1.55, 0.18, t, { squeeze: 0.4 + 0.25 * Math.sin(t * 2.6), lx: Lt.x });
    // the hand: arrives from the top left (the reach from the shot before), settles on her crown, strokes slowly
    const land = easeOut(clamp((t - 9.091) / 0.22), 3), stroke = Math.sin((t - 9.3) * 3.6) * (1 - turnK) * clamp((t - 9.3) * 3), grip = turnK;
    const hx_ = lerp(470, x - 70 + 34 * stroke, land), hy_ = lerp(120, crown + 70, land);
    const armO = { sleeve: '#b8603e', hs: 1.05, bend: 1, curl: lerp(0.45, 0.65, grip), wrist: 0.3, spread: 0.02, l1: 520, l2: 500 };
    const A = cvArm(ctx, 400, -820, hx_, hy_, s * 0.95, -1, CV.maya, Lt, armO);
    // her cardigan sleeve, painted over the plain IK sleeve: knit, tapering toward the camera, a ribbed cuff; then the
    // hand again on top (the same call cvArm makes, so the hand itself is unchanged)
    cvKnitSleeve(ctx, A.el[0], A.el[1], A.wrist[0], A.wrist[1], s * 0.95, '#b8603e', Lt, t);
    { const ux = A.el[0] - A.hand[0], uy = A.el[1] - A.hand[1], L = Math.hypot(ux, uy) || 1;
      ttHand(ctx, A.hand[0], A.hand[1], s * 0.95 * armO.hs, Math.atan2(-ux / L, uy / L) + armO.wrist * -1, -1, CV.maya.skin, Lt, { curl: armO.curl, spread: armO.spread, back: true, arm: false }); }
    ctx.restore();
    if (tv > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, W, 0, 260, 0, [[0, col('#6a9aff', 0.42 * fl)], [1, col('#6a9aff', 0)]]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { grade: 'rgba(120,80,40,0.12)', vig: 0.9 }, name: 'S08b Lily close, hand on her head' });

// ================================================================ THE WORLD STOPS (10.909 – 14.545): the montage
// over their shoulders: Maya and Lily, backs to us, dark against the set, the TV's blue light on their hair
function cvWatchers(ctx, t, fl, look) {
    const rimC = `rgba(150,195,255,${0.28 + 0.18 * fl})`, rim = (path, w) => { ctx.save(); path(); ctx.clip(); ctx.strokeStyle = rimC; ctx.lineWidth = w; ctx.filter = 'blur(6px)'; path(); ctx.stroke(); ctx.restore(); };
    // Maya (left): the cardigan's shoulders, her wavy hair falling over them, the head turned a touch toward Lily
    ctx.save(); ctx.translate(300 + 10 * look, 1560); ctx.rotate(0.04 * look);
    const shM = () => { ctx.beginPath(); ctx.moveTo(-420, 420); ctx.quadraticCurveTo(-400, 60, -160, 10); ctx.lineTo(160, 10); ctx.quadraticCurveTo(400, 60, 420, 420); ctx.closePath(); };
    shM(); ctx.fillStyle = lg(ctx, 0, 0, 0, 400, [[0, '#2a1610'], [1, '#120806']]); ctx.fill(); rim(shM, 12);
    const hdM = () => { ctx.beginPath(); ctx.moveTo(-150, 120); ctx.bezierCurveTo(-200, -20, -190, -230, -120, -300); ctx.bezierCurveTo(-60, -360, 70, -360, 130, -300); ctx.bezierCurveTo(200, -230, 210, -20, 160, 120);
        for (let k = 0; k <= 8; k++) { const x = 160 - k * 38.75; ctx.quadraticCurveTo(x + 10, 170 + (k % 2) * 26, x - 19, 140 + ((k + 1) % 2) * 20); } ctx.closePath(); };
    hdM(); ctx.fillStyle = lg(ctx, 0, -340, 0, 160, [[0, '#24140c'], [1, '#100604']]); ctx.fill(); rim(hdM, 14);
    ctx.strokeStyle = 'rgba(120,160,220,0.18)'; ctx.lineWidth = 3; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(-110 + k * 26, -300); ctx.bezierCurveTo(-140 + k * 30, -120, -100 + k * 26, 0, -130 + k * 32, 140); ctx.stroke(); }
    ctx.restore();
    // Lily (right, lower): her pyjama shoulders, the bunches sticking out, the bunny's ear up by her cheek
    ctx.save(); ctx.translate(770, 1660 - 8 * look); ctx.rotate(-0.05 * look);
    const shL = () => { ctx.beginPath(); ctx.moveTo(-330, 320); ctx.quadraticCurveTo(-300, 40, -120, 0); ctx.lineTo(120, 0); ctx.quadraticCurveTo(300, 40, 330, 320); ctx.closePath(); };
    shL(); ctx.fillStyle = lg(ctx, 0, 0, 0, 300, [[0, '#2a2240'], [1, '#100c1c']]); ctx.fill(); rim(shL, 11);
    const hdL = () => { ctx.beginPath(); ctx.ellipse(0, -150, 150, 165, 0, 0, TAU); };
    for (const sd of [-1, 1]) { const bn = () => { ctx.beginPath(); ctx.ellipse(sd * 170, -150 + Math.sin(t * 3 + sd) * 4, 70, 46, sd * 0.5, 0, TAU); }; bn(); ctx.fillStyle = '#1a0e08'; ctx.fill(); rim(bn, 9); ctx.fillStyle = 'rgba(240,200,60,0.55)'; ellipse(ctx, sd * 118, -168, 16, 16); ctx.fill(); }
    hdL(); ctx.fillStyle = lg(ctx, 0, -320, 0, 20, [[0, '#24140c'], [1, '#120806']]); ctx.fill(); rim(hdL, 12);
    const ear = () => { ctx.beginPath(); ctx.ellipse(-200, -40, 26, 80, -0.25, 0, TAU); }; ear(); ctx.fillStyle = '#3a2a18'; ctx.fill(); rim(ear, 7);
    ctx.restore();
}
shot(10.909, 11.818, (ctx, lt, t) => {
    // the news on the kitchen TV, pushing in over Maya's and Lily's shoulders; on the second beat Maya turns to Lily
    const push = 1 + 0.07 * easeInOut(lt / 0.909, 2), fl = 0.6 + 0.4 * Math.sin(t * 23) * Math.sin(t * 7), look = smooth(span(t, 11.36, 11.6));
    ctx.save(); ctx.translate(540, 870); ctx.scale(push, push); ctx.translate(-540, -870);
    cvNewsTV(ctx, t, { headline: 'GLOBAL PANDEMIC DECLARED', tl: lt });
    soft(ctx, 's9wall', 6, c => {   // on the wall above the set: a clock (its second hand ticks on the beat) and a framed photo of the two of them
        c.fillStyle = '#f4ece0'; c.beginPath(); c.arc(820, 330, 92, 0, TAU); c.fill(); c.strokeStyle = '#3a2a20'; c.lineWidth = 12; c.stroke(); c.strokeStyle = '#3a2a20'; c.lineWidth = 7; c.lineCap = 'round';
        c.beginPath(); c.moveTo(820, 330); c.lineTo(820 - 40, 330 - 30); c.moveTo(820, 330); c.lineTo(820 + 8, 330 - 66); c.stroke(); const sa = Math.floor((t - 10.909) / BM.beat) * 0.105 + 1.2; c.strokeStyle = '#c8342c'; c.lineWidth = 3; c.beginPath(); c.moveTo(820, 330); c.lineTo(820 + Math.sin(sa) * 76, 330 - Math.cos(sa) * 76); c.stroke();
        c.fillStyle = '#5a3a24'; c.fillRect(150, 230, 230, 290); c.fillStyle = '#f2e6d0'; c.fillRect(168, 248, 194, 254); c.fillStyle = '#8ab8d8'; c.fillRect(180, 260, 170, 160); c.fillStyle = '#7aa05a'; c.fillRect(180, 400, 170, 90);
        c.fillStyle = '#3a2418'; ellipse(c, 238, 370, 30, 34); c.fill(); ellipse(c, 298, 392, 22, 24); c.fill(); c.fillStyle = '#e0a888'; ellipse(c, 238, 376, 20, 24); c.fill(); ellipse(c, 298, 396, 15, 17); c.fill(); c.fillStyle = '#b8603e'; c.fillRect(214, 402, 48, 88); c.fillStyle = '#b9a2e0'; c.fillRect(282, 412, 34, 78); });
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 540, 870, 100, 900, [[0, `rgba(60,110,220,${0.18 * fl})`], [1, 'rgba(60,110,220,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    soft(ctx, 's9fg', 3, c => cvWatchers(c, t, fl, look));
}, { post: { grade: 'rgba(30,60,140,0.2)', vig: 0.9 }, name: 'S09 breaking news' });
shot(11.818, 12.273, (ctx, lt, t) => {
    cvGlobe(ctx, lt, { x: 540, y: 820, R: 430, lon0: 60, spin: 34, lat0: 20, spread: clamp(0.25 + lt / 0.4) });
}, { post: { grade: 'rgba(30,40,120,0.2)', vig: 1.0 }, name: 'S10 globe' });
shot(12.273, 12.727, (ctx, lt, t) => {
    cvSchool(ctx, t, { camX: 0.15 - lt * 0.3, wind: 1.6 });
}, { post: { grade: 'rgba(60,70,110,0.2)', vig: 0.9 }, name: 'S11 school closed' });
shot(12.727, 13.182, (ctx, lt, t) => {
    cvShelves(ctx, t, { camX: 0.1 + lt * 0.35, seed: 3 });
}, { post: { grade: 'rgba(60,80,110,0.18)', vig: 0.9 }, name: 'S12 empty shelves' });
// 13 · a young woman pulls on a mask (13.182 – 13.636): the loops go back over her ears on the beat. Her hands reach
// BEHIND the ears (drawn under the head, so the fingers hooking the loops are hidden), the forearms in front of her
// hoodie (the same arms redrawn with the head masked out).
const CV_MASKMAN = Object.assign(cvPerson(816, { female: true, child: false }), { facemask: 'surgical', maskCol: '#9cc8e4', top: 'hoodie', hoodCol: '#2f5a6a', hair: 'pony', hairCol: '#2e1c12', age: 0.2, grey: 0, glasses: undefined, foreheadK: 0.15 });
shot(13.182, 13.636, (ctx, lt, t) => {
    soft(ctx, 's13bg', 8, c => { const C = cvCam({ X: 5.5, Y: 1.6, hy: 860, f: 800 }); cvStreet(c, t, C, { mood: 'empty', light: 0, zNear: 5, shutters: 0.5 }); });
    const on = easeOut(clamp(lt / 0.3), 2), x = 540, y = 800, s = 1.3, Lt = { x: 0.4, key: '#e4ecf4', amb: '#2a3040', rim: '#c8d8ea', rimK: 0.9, k: 0.95 };
    const ex = Object.assign({}, hx('concern'), { maskOn: on, lookX: -0.1, lookY: 0.15 * (1 - on), browIn: 0.45, browUp: 0.3, blink: 0, yaw: 0.05, pitch: 0.03 * (1 - on) });
    const P = Object.assign({}, CV_MASKMAN, { sleeveCol: '#2f5a6a' });
    const arms = () => { for (const sd of [-1, 1]) { const hx2 = x + sd * s * lerp(142, 160, on), hy2 = y + s * lerp(170, 24, on);
        cvArm(ctx, x + sd * 400, y + 560, hx2, hy2, s * 0.9, sd, P, Lt, { sleeve: '#2f5a6a', hs: 0.85, bend: -sd, wrist: -1.0, curl: 0.85, spread: 0.0, back: true }); } };
    arms();   // under the head: the hands behind the ears
    hvFace(ctx, x, y, s, CV_MASKMAN, ex, Lt, t);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.ellipse(x, y - 40 * s, 228 * s, 330 * s, 0, 0, TAU); ctx.clip('evenodd'); arms(); ctx.restore();   // the forearms in front of the body
}, { post: { grade: 'rgba(60,70,110,0.22)', vig: 0.95 }, name: 'S13 mask on' });
shot(13.636, 14.091, (ctx, lt, t) => {
    cvAirport(ctx, lt, { flipT: [0.0, 0.11, 0.23, 0.34, 0.06, 0.17] });
}, { post: { grade: 'rgba(40,60,110,0.22)', vig: 0.95 }, name: 'S14 airport' });
shot(14.091, 14.545, (ctx, lt, t) => {
    cvShutter(ctx, lt, { shut: easeIn(clamp(lt / 0.07), 2), notice: smooth(span(lt, 0.12, 0.2)), dust: lt });
}, { post: { grade: 'rgba(60,60,90,0.2)', vig: 0.95 }, name: 'S15 shutter slams' });

// ================================================================ 16 · LOCKDOWN (14.545 – ): the match cut
// The same sidewalk camera as shot 6, the same morning: nobody. Shutters down, a sheet of newspaper tumbling down the
// pavement, a bag lifting, pigeons where the children walked; the light changes for no one; the road wet and grey.
shot(14.545, 15.4, (ctx, lt, t) => {
    const C = cvCam(CV_CAM6), M = CV_MOOD.empty, Lt = { x: 0.3, key: '#dfe6ee', amb: '#3a4050', rim: '#c8d0dc', rimK: 0.5, k: 0.9 };
    const o = { mood: 'empty', light: lt < 0.25 ? 2 : lt < 0.32 ? 1 : 0, wind: 2.2, shutters: 1, extra: [] };
    // the same chalk hopscotch, washed out by rain, a puddle on it; pigeons where the children walked; a newspaper
    // sheet tumbling toward the lens; a plastic bag lifting off the kerb
    o.zNear = 1.2; o.ground = (c) => cvHopscotch(c, C, 7.95, 1.7, M, 0.5, 1);
    for (const [X, Z, sd] of [[8.3, 3.7, 3], [7.75, 4.2, 10], [8.65, 4.7, 17], [9.15, 5.5, 24], [7.6, 6.2, 31]]) o.extra.push({ z: Z, f: () => { const p = cvP(C, X, 0.15, Z); contactShadow(ctx, p[0], p[1], C.f / Z * 0.12, 0.25); cvPigeon(ctx, p[0], p[1], C.f / Z * 0.0068, t, sd, M); } });
    o.extra.push({ z: 4.4 - lt * 0.9, f: () => { const Z = 4.4 - lt * 0.9, p = cvP(C, 7.0 + lt * 2.0, 0.7 + Math.abs(Math.sin(lt * 6)) * 0.6, Z); cvPaper(ctx, p[0], p[1], C.f / Z * 0.0052, t, 7); } });
    o.extra.push({ z: 6, f: () => { const p = cvP(C, 7.45, 0.35 + lt * 0.5, 6 - lt * 0.8); cvBag(ctx, p[0], p[1], C.f / 6 * 0.0048, t, 9); } });
    cvStreet(ctx, t, C, o);
}, { post: { grade: 'rgba(50,70,110,0.26)', vig: 0.95 }, name: 'S16 empty street (match cut)' });
