// ============================================================================
// STOCKHOLM SYNDROME — 1973 · full film V3, section J (52.727 – 60.000): the ending and the loop
//   J1 52.727 – 53.182  her face outside, after the release: late-afternoon sun on Norrmalmstorg, a grey blanket
//                       round her shoulders, the press's flashbulbs popping (the first on the ring of the downbeat);
//                       she barely reacts: her eyes are on something off to the left (where they took the men)
//   M1 53.182 – 53.636  memory: the vault (the real S03 shot, slowed, faded) — on the clap and the lead's long note
//   J3 53.636 – 54.091  her face, closer: her eyes close slowly on the lead's long note, a breath
//   M2 54.091 – 54.545  memory: the jacket (section F's shot) — on the clap
//   J5 54.545 – 55.000  her face, three-quarter: the eyes open wet, down; the lower lip goes (bar 31, Am9)
//   M3 55.000 – 55.227  memory: the telephone (section H's shot) — on the kick
//   M4 55.227 – 55.455  memory: the police lights — a patrol car's blue beacon at night, close, sweeping past the lens
//                       (on the lead's long note; the beam leads straight into the beacon on her face in J7)
//   J7 55.455 – 60.000  her face, held: a police car's blue beacon starts to sweep across it (the police lights,
//                       now in the present); on the stop (55.909) total stillness, the quote enters (55.93); on the
//                       final hit (56.364) a tear runs, she lets the breath go and closes her eyes; the camera eases in
//                       to the opening's framing; when the bed re-enters (58.182) she opens her eyes — into the vault:
//                       a match dissolve (same face, same place) from the warm day into the blue night of S01, which
//                       plays on at t − 60, so frame 3599 flows straight into frame 0 (the ring at 59.545 → 0.000)
// The memories are the other sections' real shots rendered at their own times (looked up at run time, so they follow
// those sections' final versions), slowed, desaturated, softened and pushed in. No text of its own, no memory sounds.
// ============================================================================
'use strict';
ssSection(52.7273, 60.0, 'J');
const sJ_T = { in: 52.7273, m1: 53.1818, f3: 53.6364, m2: 54.0909, f5: 54.5455, m3: 55.0, m4: 55.2273, f7: 55.4545, stop: 55.9091, hit: 56.3636, bed: 58.1818, ring: 59.5455 };
// the memories: [film time of the source frame, slow-motion rate, the memory's tint, fallback times (used only while
// the source section has no shot at that time)]
const sJ_MEM = { vault: [4.62, 0.45, '#6a86d8', [4.62]], jacket: [25.55, 0.5, '#e0a060', [23.2, 4.62]], phone: [41.3, 0.5, '#7a9ae8', [12.5, 4.62]],
    lights: [36.2727 - 0.11, 1.0, '#5a7ae8', []] };   // lights: the beam passes the lens 0.11 s in (its own drawing, below)
const sJ_POST = { grade: 'rgba(40,60,130,0.2)', vig: 1.0 };   // S01's post: every J shot carries it, so the loop seam is clean
// ---------------------------------------------------------------- the light outside
// the press's flashbulbs: [time, strength, side (-1 left of the lens .. 1 right)]; each pops in 15 ms and decays
const sJ_POPS = [[52.716, 1.0, -0.55], [52.962, 0.42, 0.7], [53.862, 0.55, -0.25], [54.705, 0.4, 0.6]];
// pops among the photographers and the crowd behind her (bokeh only): [time, X, Z, size]
const sJ_BGPOPS = [[52.80, -1.75, 6.0, 1.1], [53.02, 4.05, 6.2, 0.9], [53.70, -0.75, 6.8, 1.0], [53.97, -1.75, 6.0, 1.2], [54.60, 4.05, 6.2, 0.9], [54.86, -6.0, 10.6, 0.7], [55.52, -0.75, 6.8, 0.8]];
function sJPop(t, t0, a) { const d = t - t0; return d < 0 ? 0 : d < 0.015 ? a * d / 0.015 : a * Math.exp(-(d - 0.015) / 0.11); }
function sJFlash(t) { let a = 0, x = 0; for (const [t0, k, sd] of sJ_POPS) { const p = sJPop(t, t0, k); a += p; x += p * sd; } return { a, x: a > 0.001 ? x / a : 0 }; }
// the warm daylight on her face (late afternoon, low from the right), the flash from the lens side, the police car's
// beacon from the left (it grows into the vault's blue at the dissolve)
function sJDayLight(t, beacon) {
    const F = sJFlash(t), b = beacon.b * beacon.k;
    return { Lt: { x: lerp(0.55, -0.2, clamp(F.a)) - 0.25 * b, key: col(mix(mix('#ffdcb0', '#ffffff', clamp(F.a)), '#b8c8ff', clamp(b * 0.6))), amb: '#3a3038', rim: '#ffd29a', rimK: 0.9, k: 0.92 + 0.25 * clamp(F.a) },
        F, b };
}
// ---------------------------------------------------------------- the background: Norrmalmstorg after the siege
// the bank across the square, the crowd behind the police barrier, a police car with its beacon turning, two
// photographers in front of the crowd; all far out of focus (it is a long lens on her face)
const sJ_CROWD = (() => { const r = rngFrom(9301), L = [];
    for (let i = 0; i < 16; i++) L.push({ X: -7.2 + i * 0.95 + (r() - 0.5) * 0.4, Z: 10.4 + (i % 3) * 0.55 + r() * 0.3, P: ssPerson70(9310 + i), yaw: (r() - 0.5) * 0.8, look: (r() - 0.5) * 0.6 });
    return L; })();
const sJ_CAR = { X: -3.4, Z: 12.6 };
const sJ_PRESS = [{ X: -1.9, Z: 6.0, P: ssPerson70(9341, { female: false, over: { top: 'blazer', blazer: '#4a4a52', legs: '#2a2a30' } }), sd: 1 },
    { X: -0.9, Z: 6.8, P: ssPerson70(9343, { female: false, over: { top: 'knit70', knitCol: '#6a5a3a', legs: '#3a2a1e' } }), sd: -1 },
    { X: 3.9, Z: 6.2, P: ssPerson70(9345, { female: true, over: { top: 'blouse70', blouse: '#c8a878', legs: '#4a3424' } }), sd: -1 }];
const sJ_COP = ssPerson70(9351, { female: false, over: { top: 'blazer', blazer: '#1e2838', tie: '#1a1a22', legs: '#1e2838' } });
function sJBarrier(ctx, C, X0, X1, Z) {   // a wooden police barrier on trestles, white with red bands
    const a = cvP(C, X0, 1.0, Z), b = cvP(C, X1, 1.0, Z), q = C.f / Z, h = 0.18 * q;
    ctx.fillStyle = '#e8e2d4'; ctx.fillRect(a[0], a[1], b[0] - a[0], h); ctx.fillStyle = '#b8302a'; for (let x = a[0]; x < b[0]; x += q * 0.8) ctx.fillRect(x, a[1], q * 0.4, h);
    ctx.fillStyle = '#5a4a3a'; for (let X = X0 + 0.3; X < X1; X += 2.4) { const p = cvP(C, X, 0, Z), u = cvP(C, X, 1.0, Z); ctx.fillRect(p[0] - q * 0.03, u[1], q * 0.06, p[1] - u[1]); }
}
function sJPoliceCar(ctx, C, X, Z, t, beacon) {
    sBCar70(ctx, C, { X, Z, dir: -1, col: '#1c1e24', dist: 0, seed: 7, ax: 'x' });
    const p = cvP(C, X + 0.2, 1.52, Z), q = C.f / Z, door = cvP(C, X + 0.4, 0.75, Z);
    ctx.fillStyle = '#f2f0ea'; ctx.fillRect(door[0] - q * 0.55, door[1] - q * 0.28, q * 1.3, q * 0.4);   // the white door panel
    ctx.fillStyle = '#1c1e24'; ctx.font = `800 ${Math.max(6, q * 0.22)}px Inter`; ctx.textAlign = 'center'; ctx.fillText('POLIS', door[0] + q * 0.1, door[1] + q * 0.02);
    ctx.fillStyle = '#2a50d8'; ctx.fillRect(p[0] - q * 0.09, p[1] - q * 0.12, q * 0.18, q * 0.12);
    const k = 0.35 + 0.65 * beacon.b; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, p[0], p[1] - q * 0.06, 0, q * 1.4, [[0, col('#9ab4ff', 0.9 * k)], [0.25, col('#4a70ff', 0.4 * k)], [1, col('#2a40ff', 0)]]);
    ctx.beginPath(); ctx.arc(p[0], p[1] - q * 0.06, q * 1.4, 0, TAU); ctx.fill(); ctx.restore();
}
function sJSquareBG(c, t, C) {
    const Lt = { x: 0.6, key: '#ffe0b8', amb: '#6a5a68', rim: '#ffd8a0', rimK: 1.0, k: 1 }, ex = [], off = { b: 0, k: 0 };
    ex.push({ z: sJ_CAR.Z, f: () => sJPoliceCar(c, C, sJ_CAR.X, sJ_CAR.Z, t, off) });
    for (const [X, Z, yw] of [[-1.0, 11.6, 0.5], [-4.8, 12.4, -0.3]]) ex.push({ z: Z, f: () => sBStand(c, C, X, Z, sJ_COP, Lt, t, { yaw: yw, ex: { lookX: yw } }) });
    ex.push({ z: 9.9, f: () => sJBarrier(c, C, -9, 9, 9.9) });
    for (const m of sJ_CROWD) ex.push({ z: m.Z, f: () => sBStand(c, C, m.X, m.Z, m.P, Lt, t, { yaw: m.yaw, ex: { lookX: m.look, yaw: m.yaw * 0.8 } }) });
    for (const m of sJ_PRESS) ex.push({ z: m.Z, f: () => sBStand(c, C, m.X, m.Z, m.P, Lt, t, { yaw: -m.sd * 0.25, ex: { lookX: -m.sd * 0.3, yaw: -m.sd * 0.2 },
        arms: (sL, sR, s) => ({ L: { w: [sL[0] + 130 * s, sL[1] - 60 * s], elbow: [sL[0] - 40 * s, sL[1] + 260 * s], hand: { pose: 'hold', roll: 0.6 } }, R: { w: [sR[0] - 110 * s, sR[1] - 70 * s], elbow: [sR[0] + 60 * s, sR[1] + 240 * s], hand: { pose: 'hold', roll: -0.6 } } }),
        after: (sL, sR, s) => { const cx = (sL[0] + sR[0]) / 2, cy = sL[1] - 90 * s; c.fillStyle = '#1a1a1c'; c.fillRect(cx - 70 * s, cy - 40 * s, 140 * s, 80 * s); c.fillStyle = '#c8ccd0'; c.beginPath(); c.arc(cx + 50 * s, cy - 120 * s, 46 * s, 0, TAU); c.fill(); } }) });
    sBSquare(c, t, C, { extra: ex });
}
// The background is far out of focus and almost still: it is rendered once per framing (at a fixed moment, so the
// result never depends on the order frames are rendered in), blurred once, and cached; each frame draws it with a
// slow drift, then the live light on top (the beacon on the car, the flashbulbs in the crowd).
const sJ_BGC = {};
function sJBackground(ctx, t, G) {
    const C = cvCam({ f: G.bf ?? 1000, cx: G.bcx ?? 540, hy: G.bhy ?? 640, X: G.bX ?? 1.0, Y: 1.62 }), key = [C.f, C.cx, C.hy, C.X, G.blur ?? 14].join('_');
    let cv = sJ_BGC[key];
    if (!cv) { const h = mkCanvas(W / 2, H / 2), hc = h.getContext('2d'); hc.setTransform(0.5, 0, 0, 0.5, 0, 0); sJSquareBG(hc, 52.9, C);
        cv = sJ_BGC[key] = mkCanvas(W, H); const c2 = cv.getContext('2d'); c2.fillStyle = '#8a7a70'; c2.fillRect(0, 0, W, H); c2.filter = `blur(${G.blur ?? 14}px)`; c2.imageSmoothingQuality = 'high'; c2.drawImage(h, -20, -20, W + 40, H + 40); c2.filter = 'none'; }
    const dr = G.drift || [0, 0], z = 1.04 + (G.zoom || 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(W / 2 + dr[0], H * 0.4 + dr[1]); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.4); ctx.drawImage(cv, 0, 0); ctx.restore();
    return C;
}
// bokeh discs of the crowd's flashbulbs and the car's beacon, placed through the background camera
function sJBokeh(ctx, t, C, G, beacon, k = 1) {
    const z = 1.04 + (G.zoom || 0), dr = G.drift || [0, 0], P = (X, Y, Z) => { const p = cvP(C, X, Y, Z); return [W / 2 + dr[0] + (p[0] - W / 2) * z, H * 0.4 + dr[1] + (p[1] - H * 0.4) * z]; };
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [t0, X, Z, sz] of sJ_BGPOPS) { const a = sJPop(t, t0, 1) * k; if (a < 0.01) continue; const [x, y] = P(X + 0.15, 1.95, Z), r = 46 * sz * 6 / Z * (C.f / 1000);
        ctx.fillStyle = rg(ctx, x, y, 0, r * 2.6, [[0, `rgba(255,255,255,${0.85 * a})`], [0.28, `rgba(240,244,255,${0.4 * a})`], [1, 'rgba(220,230,255,0)']]); ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, TAU); ctx.fill(); }
    const bb = (0.25 + 0.75 * beacon.b) * (beacon.k ?? 1) * clamp(k + 0.6); { const [x, y] = P(sJ_CAR.X + 0.2, 1.46, sJ_CAR.Z), r = 120 * (C.f / 1000) * 12.6 / sJ_CAR.Z;
        ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, `rgba(150,175,255,${0.7 * bb})`], [0.3, `rgba(80,110,255,${0.32 * bb})`], [1, 'rgba(60,90,255,0)']]); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// ---------------------------------------------------------------- Karin after six days
// exhausted, emptied, not relieved: heavy lids, the brows drawn a little together and up in the middle, the mouth
// soft and slightly open, a slow deep breath; the eyes wet. sJKarin(t, o) returns the expression for the day shots.
function sJKarin(t, o = {}) {
    const br = 0.5 + 0.5 * Math.sin(TAU * (t - 52.6) / 3.4 + 0.4 * fbm(t * 0.4, 5)), d = ssDart(t, 91, 0.025, 1.4);
    return { open: 0.74, sad: 0.36, browIn: 0.3, browUp: 0.14, fearBrow: 0.12, tear: 0.42, press: 0.04, jaw: 0.04 + 0.02 * br, breath: 0.25 + 0.35 * br, shoulders: 0.12 + 0.06 * br,
        lookX: (o.lookX ?? -0.55) + d.x, lookY: (o.lookY ?? 0.12) + d.y, yaw: o.yaw ?? -0.18, pitch: o.pitch ?? 0.04, roll: o.roll ?? 0.02, browAsym: 0.1, lipQ: o.lipQ ?? 0.12,
        blink: hxBlink(t, o.seed ?? 77, 4.2), still: true, pallor: 0.12 };
}
// the eyes of six sleepless days: a faint violet shadow under each, and the lids' red rims
function sJBags(ctx, eyes, s, k, ex) {
    if (k < 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.filter = `blur(${(5 * s).toFixed(1)}px)`;
    for (const [x, y] of eyes) { ctx.fillStyle = `rgba(150,110,140,${0.22 * k})`; ctx.beginPath(); ctx.ellipse(x - s * (ex.lookX || 0) * 8, y + s * 22, s * 30, s * 9, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// a face shot outside: the background, then her (lit in her own layer, as in the opening), then the flash's catchlights
function sJDayFace(ctx, t, G, ex, o = {}) {
    const beacon = o.beacon || { b: 0, k: 0 }, L = sJDayLight(t, beacon), Lt = L.Lt, s = G.s, fx = G.fx, fy = G.fy;
    if (!o.noBG) {
        const C = sJBackground(ctx, t, G), bgB = sABeam(t, 0.1);
        sJBokeh(ctx, t, C, G, { b: bgB.b, k: 1 }, G.bokeh ?? 1);
        // the sun's haze over the far square (warm), the cool shadow side
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W + 100, 260, 0, 900, [[0, 'rgba(255,214,160,0.42)'], [1, 'rgba(255,200,140,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    const F = L.F, fl = clamp(F.a), bl = L.b;
    sALit(ctx, 'sJk', c => { c.save(); c.beginPath(); c.rect(-200, -200, W + 400, fy + 900 * s); c.clip(); hvFace(c, fx, fy, s, SS.karin, ex, Lt, t, { arms: { L: false, R: false } }); c.restore();
            ssBlanket(c, fx + 10, fy + 296 * s - ex.shoulders * 30 * s, 3000, 345 * s, Lt, t, { col: '#585c66', stripe: null, seed: 9, kx: 0.4, rim: '#ffd29a', rimK: 0.22, breath: ex.breath }); },
        { shade: ['#5c5a64', [{ x: fx + 300 * s, y: fy - 60 * s, r: 520 * s, c: '#fff0dc', a: 0.85, core: 0.3 }, { x: fx - 120 * s, y: fy + 40 * s, r: 380 * s, c: '#b4b2b4', a: 0.45 },
                  { x: fx + F.x * 260 * s, y: fy - 20 * s, r: 620 * s, c: '#ffffff', a: 0.9 * fl }, { x: fx - 300 * s, y: fy - 40 * s, r: 440 * s, c: '#a8b8ff', a: 0.85 * bl }, { x: fx, y: fy + 560 * s, r: 520 * s, c: '#bcae9e', a: 0.4 }, { x: fx + 260 * s, y: fy + 720 * s, r: 820 * s, c: '#e0dcd4', a: 0.7 }, { x: fx - 380 * s, y: fy + 600 * s, r: 520 * s, c: '#a8b8ff', a: 0.4 * bl }]],
          pools: [{ x: fx - 240 * s, y: fy - 30 * s, r: 300 * s, c: SA_BLUE, a: 0.3 * bl, sx: 0.8, sy: 1.3 }, { x: fx + F.x * 200 * s, y: fy, r: 420 * s, c: '#ffffff', a: 0.25 * fl }],
          rims: [{ dx: -Math.round(7 * s), dy: Math.round(2 * s), c: '#ffd29a', a: 0.42, blur: 3 * s }, { dx: Math.round(8 * s), dy: Math.round(2 * s), c: SA_BLUE2, a: 0.5 * bl, blur: 3.2 * s }] });
    const eyes = cvEyes(fx, fy, s, SS.karin, ex), open = 1 - clamp(Math.max(ex.blink || 0, ex.closed || 0));
    sJBags(ctx, eyes, s, (o.bags ?? 1) * open, ex);
    ssCatch(ctx, eyes, s, '#fff0d8', 0.32, { dx: 5, dy: 6, open });
    ssCatch(ctx, eyes, s, '#ffffff', 0.9 * fl, { dx: -3 + F.x * 5, dy: 4, open });
    ssCatch(ctx, eyes, s, '#cfe0ff', 0.8 * bl, { dx: -4, dy: 6, open });
    return { eyes, Lt };
}
// ---------------------------------------------------------------- a memory: another section's real frame
// the source frame plays in slow motion from its own time; faded, desaturated toward the memory's tint, soft, pushed in,
// a white bloom as it arrives (the flashbulb that brought it back) and a burn at the edges
function sJMemory(ctx, t, t0, mem, o = {}) {
    const [T0, rate, tint, fb] = mem, k = t - t0, T = T0 + k * rate, dur = o.dur ?? 0.4545;
    const M = pooled('sJmem', W, H), mc = M.getContext('2d');
    if (o.draw) o.draw(mc, T);
    else { const has = x => { const q = ssFindShot(x); return q && x < q.b - 1e-6 && q.a < 52.7 ? q : null; };
        let sh = has(T), TT = T; for (const f of fb || []) { if (sh) break; sh = has(f + k * rate); TT = f + k * rate; }
        if (!sh) { sh = ssFindShot(4.62); TT = 4.62; } ssDrawShot(mc, sh, TT); }
    const u = clamp(k / dur), z = 1.03 + 0.06 * easeOut(u, 2), ox = (o.dx ?? 0) * u;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#0c0a10'; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2 + ox, H * 0.44); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.44);
    ctx.filter = `saturate(${o.sat ?? 0.42}) sepia(0.2) contrast(0.9) brightness(1.06) blur(1.4px)`; ctx.drawImage(M, 0, 0); ctx.filter = 'none';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = col(tint, 0.55); ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(60,50,60,0.18)'; ctx.fillRect(0, 0, W, H);   // lifted blacks: a memory, not the present
    // a light leak drifting across one corner
    ctx.fillStyle = rg(ctx, o.leakX ?? 980, o.leakY ?? 260, 0, 760, [[0, `rgba(255,190,130,${0.34 * (0.7 + 0.3 * Math.sin(k * 5))})`], [1, 'rgba(255,160,90,0)']]); ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = rg(ctx, W / 2, H * 0.44, H * 0.22, H * 0.72, [[0, 'rgba(8,6,10,0)'], [1, 'rgba(8,6,10,0.72)']]); ctx.fillRect(0, 0, W, H);
    // the arrival: a soft white bloom (60 ms up, 160 ms down) and the departure: a slight fade toward dark
    const inA = k < 0.05 ? k / 0.05 : Math.exp(-(k - 0.05) / 0.09), outA = clamp((k - (dur - 0.07)) / 0.07);
    if (inA > 0.01) { ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,250,240,${0.5 * inA})`; ctx.fillRect(0, 0, W, H); }
    if (outA > 0.01) { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(6,4,8,${0.35 * outA})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
}
// ---------------------------------------------------------------- the police lights (M4): its own drawing
// a night of the siege on Norrmalmstorg: the patrol car's roof close to the lens, the rotating blue beacon on it; the
// bank's lit windows far behind, out of focus, in the haze; the beam sweeps through the haze and past the lens once
const sJ_WIN = (() => { const r = rngFrom(9371), L = []; for (let row = 0; row < 6; row++) for (let i = 0; i < 9; i++) L.push([60 + i * 122 + (r() - 0.5) * 10, 380 + row * 118, r() < 0.4 ? 0.5 + 0.5 * r() : 0.06 * r(), 0.8 + 0.4 * r()]); return L; })();
function sJNightBeacon(c, T) {
    const bc = sABeam(T, 0.1), sw = Math.sin(bc.ang), fw = Math.max(0, Math.cos(bc.ang)), b = bc.b;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#070c22'], [0.5, '#121c3e'], [0.72, '#1a2446'], [1, '#0a0c14']]); c.fillRect(0, 0, W, H);
    // the bank behind, out of focus: a dark stone mass with its lit office windows
    c.save(); c.filter = 'blur(14px)'; c.fillStyle = '#1c2034'; c.beginPath(); c.moveTo(-40, 1100); c.lineTo(-40, 300); c.lineTo(420, 300); c.lineTo(440, 250); c.lineTo(760, 250); c.lineTo(780, 300); c.lineTo(W + 40, 300); c.lineTo(W + 40, 1100); c.fill();
    c.fillStyle = '#272c44'; for (let y = 330; y < 1100; y += 118) c.fillRect(-40, y - 8, W + 80, 10);   // the floors' stone bands
    for (const [x, y, k, w] of sJ_WIN) { c.fillStyle = k > 0.3 ? `rgba(255,196,130,${0.5 * k})` : `rgba(110,130,190,${0.2 + k})`; c.fillRect(x - 30 * w, y - 40, 60 * w, 80); }
    for (const x of [40, 1040]) { c.fillStyle = 'rgba(255,214,150,0.75)'; c.beginPath(); c.arc(x, 760, 34, 0, TAU); c.fill(); c.fillStyle = '#141826'; c.fillRect(x - 4, 790, 8, 400); }   // street lamps
    c.fillStyle = `rgba(90,120,255,${0.16 + 0.3 * b})`; c.fillRect(-40, 0, W + 80, 1100); c.filter = 'none'; c.restore();
    // haze, lit blue when the beam faces this way
    c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = lg(c, 0, 700, 0, 1350, [[0, 'rgba(60,80,150,0)'], [0.6, `rgba(70,95,190,${0.16 + 0.22 * b})`], [1, 'rgba(60,80,150,0)']]); c.fillRect(0, 0, W, H);
    // the beam itself in the haze: a wedge from the lamp toward the side it points to (long when it runs across the frame)
    const lx = 560, ly = 1115, len = 1500 * Math.abs(sw) + 200, dir = Math.sign(sw) || 1, half = 0.16 + 0.5 * fw;
    if (Math.abs(sw) > 0.05) { c.save(); c.translate(lx, ly); c.scale(dir, 1);
        c.fillStyle = lg(c, 0, 0, len, 0, [[0, `rgba(150,175,255,${0.55 * (1 - fw * 0.5)})`], [1, 'rgba(90,120,255,0)']]);
        c.beginPath(); c.moveTo(0, -18); c.lineTo(len, -len * half * 0.35 - 30); c.lineTo(len, len * half * 0.2 + 30); c.lineTo(0, 18); c.closePath(); c.fill(); c.restore(); }
    c.restore();
    // the car roof, close: a dark curved panel, its top edge catching the blue; the windscreen below it
    c.fillStyle = '#0e1016'; c.beginPath(); c.moveTo(-60, 1270); c.bezierCurveTo(200, 1196, 900, 1196, 1140, 1270); c.lineTo(1140, H); c.lineTo(-60, H); c.closePath(); c.fill();
    c.strokeStyle = `rgba(150,175,255,${0.35 + 0.5 * b})`; c.lineWidth = 5; c.beginPath(); c.moveTo(-60, 1270); c.bezierCurveTo(200, 1196, 900, 1196, 1140, 1270); c.stroke();
    c.fillStyle = lg(c, 0, 1300, 0, 1560, [[0, `rgba(70,95,180,${0.25 + 0.35 * b})`], [1, 'rgba(10,12,20,0)']]); c.beginPath(); c.moveTo(-60, 1300); c.bezierCurveTo(200, 1236, 900, 1236, 1140, 1300); c.lineTo(1140, 1560); c.lineTo(-60, 1560); c.closePath(); c.fill();
    // the beacon's reflection in the roof's gloss, and the windscreen's chrome trim, the glass below it
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, lx, 1250, 0, 190, [[0, `rgba(150,175,255,${0.18 + 0.5 * b})`], [1, 'rgba(80,110,255,0)']]);
    c.save(); c.translate(lx, 1250); c.scale(0.55, 1.5); c.beginPath(); c.arc(0, 0, 190, 0, TAU); c.restore(); c.fill(); c.restore();
    c.strokeStyle = `rgba(170,185,220,${0.35 + 0.3 * b})`; c.lineWidth = 6; c.beginPath(); c.moveTo(-60, 1592); c.bezierCurveTo(300, 1542, 800, 1542, 1140, 1592); c.stroke();
    c.fillStyle = '#06070c'; c.beginPath(); c.moveTo(-60, 1598); c.bezierCurveTo(300, 1548, 800, 1548, 1140, 1598); c.lineTo(1140, H); c.lineTo(-60, H); c.closePath(); c.fill();   // the windscreen
    c.fillStyle = lg(c, 0, 1600, 0, H, [[0, `rgba(90,115,200,${0.1 + 0.25 * b})`], [1, 'rgba(20,25,50,0)']]); c.fillRect(-60, 1560, W + 120, 360);
    // the beacon: chrome base, the blue glass dome, the reflector turning inside it
    c.fillStyle = '#3a3e4a'; c.beginPath(); c.ellipse(lx, 1205, 118, 26, 0, 0, TAU); c.fill(); c.fillStyle = '#9098a8'; c.fillRect(lx - 104, 1176, 208, 26); c.beginPath(); c.ellipse(lx, 1176, 104, 22, 0, 0, TAU); c.fill();
    c.fillStyle = lg(c, lx - 90, 0, lx + 90, 0, [[0, '#1a2a80'], [0.5, col(mix('#2c48c8', '#dfe8ff', b))], [1, '#1a2a80']]);
    c.beginPath(); c.moveTo(lx - 90, 1176); c.lineTo(lx - 90, 1040); c.bezierCurveTo(lx - 90, 960, lx + 90, 960, lx + 90, 1040); c.lineTo(lx + 90, 1176); c.closePath(); c.fill();
    const rx = lx + 70 * sw; c.fillStyle = `rgba(230,240,255,${0.35 + 0.65 * fw})`; c.beginPath(); c.ellipse(rx, 1090, 30 + 40 * fw, 58, 0, 0, TAU); c.fill();   // the bulb and its mirror
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(lx - 70, 1000, 12, 160);   // the glass's highlight
    // the glare when the beam faces the lens: a bloom, a horizontal streak
    c.save(); c.globalCompositeOperation = 'lighter';
    c.fillStyle = rg(c, lx, 1090, 0, 260 + 520 * b, [[0, `rgba(220,232,255,${0.9 * b})`], [0.25, `rgba(110,140,255,${0.45 * b + 0.12})`], [1, 'rgba(60,90,255,0)']]); c.fillRect(0, 0, W, H);
    c.fillStyle = lg(c, 0, 0, W, 0, [[0, 'rgba(90,120,255,0)'], [0.5, `rgba(170,195,255,${0.55 * b})`], [1, 'rgba(90,120,255,0)']]); c.fillRect(0, 1078, W, 24);
    c.restore();
}
// ---------------------------------------------------------------- the shots
// the frames of the face shots (geometry): s scale, fx, fy the face; the background camera
const sJ_G1 = { s: 1.74, fx: 655, fy: 690, bcx: 540, bX: 1.0, blur: 11 };
shot2(sJ_T.in, sJ_T.m1, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 61), G = Object.assign({}, sJ_G1, { s: sJ_G1.s * (1 + 0.03 * lt), fx: sJ_G1.fx + 5 * lt, drift: [-10 * lt, 0], zoom: 0.01 * lt });
    const pop = sJPop(t, 52.716, 1);   // the first flash: a small involuntary narrowing, nothing more
    const ex = Object.assign(sJKarin(t, { lookX: -0.62, lookY: 0.1, yaw: -0.2 }), { squint: 0.35 * pop, open: 0.74 - 0.12 * pop, blink: 0 });
    ctx.save(); ctx.translate(hh.x, hh.y); ctx.rotate(hh.r * 0.6);
    sJDayFace(ctx, t, G, ex); ctx.restore();
    const wb = 0.85 * Math.exp(-lt / 0.05);   // I7's last flash, still white on the cut, falls away off her face
    if (wb > 0.01) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,252,246,${wb})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: sJ_POST, name: 'J1 her face outside, after the release: the flashbulbs, her eyes elsewhere' });
shot2(sJ_T.m1, sJ_T.f3, (ctx, lt, t) => sJMemory(ctx, t, sJ_T.m1, sJ_MEM.vault, { leakX: 980, leakY: 300 }),
    { post: sJ_POST, name: 'M1 memory: the vault' });
shot2(sJ_T.f3, sJ_T.m2, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 63), cl = smooth(span(t, 53.66, 54.02));   // the eyes close on the lead's long note
    const G = { s: 2.36 + 0.04 * lt, fx: 560, fy: 690, bcx: 520, bX: 0.6, blur: 17, bokeh: 0.8, drift: [0, -6 * lt] };
    const ex = Object.assign(sJKarin(t, { lookX: -0.3, lookY: 0.25, yaw: -0.08, pitch: 0.06, seed: 79 }), { closed: 0.92 * cl, blink: 0, browIn: 0.3 + 0.18 * cl, sad: 0.36 + 0.12 * cl, press: 0.1 * cl, breath: 0.4 + 0.3 * cl });
    ctx.save(); ctx.translate(hh.x, hh.y); ctx.rotate(hh.r * 0.6); sJDayFace(ctx, t, G, ex); ctx.restore();
}, { post: sJ_POST, name: 'J3 her eyes close' });
shot2(sJ_T.m2, sJ_T.f5, (ctx, lt, t) => sJMemory(ctx, t, sJ_T.m2, sJ_MEM.jacket, { leakX: 120, leakY: 420, dx: -14 }),
    { post: sJ_POST, name: 'M2 memory: the jacket' });
shot2(sJ_T.f5, sJ_T.m3, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 65), op = smooth(span(t, 54.56, 54.78)), q = smooth(span(t, 54.62, 54.9));
    const G = { s: 2.1, fx: 500, fy: 700, bcx: 300, bX: -0.4, blur: 14, drift: [8 * lt, 0] };
    const ex = Object.assign(sJKarin(t, { lookX: 0.28, lookY: 0.45, yaw: 0.26, pitch: 0.1, roll: -0.03, seed: 81 }), { closed: 0.9 * (1 - op), blink: 0, tear: 0.62, lipQ: 0.35 * q, sad: 0.46, browIn: 0.42, jaw: 0.05 + 0.03 * q });
    ctx.save(); ctx.translate(hh.x, hh.y); ctx.rotate(hh.r * 0.6); sJDayFace(ctx, t, G, ex); ctx.restore();
}, { post: sJ_POST, name: 'J5 her eyes open, wet; the lip goes' });
shot2(sJ_T.m3, sJ_T.m4, (ctx, lt, t) => sJMemory(ctx, t, sJ_T.m3, sJ_MEM.phone, { leakX: 900, leakY: 1500, dx: 12, dur: 0.2273 }),
    { post: sJ_POST, name: 'M3 memory: the telephone' });
shot2(sJ_T.m4, sJ_T.f7, (ctx, lt, t) => sJMemory(ctx, t, sJ_T.m4, sJ_MEM.lights, { leakX: 120, leakY: 300, dx: -10, dur: 0.2273, sat: 0.8, draw: sJNightBeacon }),
    { post: sJ_POST, name: 'M4 memory: the police lights' });
// ---------------------------------------------------------------- J7: the hold, the quote, the dissolve, the loop
// S01's state at film time tp < 0 (the frame-0 framing and her fear face, frozen in the shot's pre-roll): the same
// numbers S01 computes, so the day face can be morphed onto it before the dissolve
function sJS01Ex(tp) {
    const F = sAKarinFear(tp, { seed: 11, rate: 1.6, hold: 0, lipQ: 0.5 });
    return sAMerge(F.e, { yaw: 0.05, pitch: 0, roll: 0.03, wide: 0.3, browUp: 0.24, shoulders: F.e.shoulders, lookX: 0.12 + F.dart[0], lookY: 0.04 + F.dart[1], hairLag: 0, blink: 0, still: true });
}
function sJBlendEx(a, b, u) { const e = Object.assign({}, a); for (const k in b) { const x = a[k] ?? 0, y = b[k]; e[k] = (typeof y === 'number' && typeof x === 'number') ? lerp(x, y, u) : (u < 0.5 ? (a[k] ?? y) : y); } return e; }
const sJ_S01G = { s: 2.62, fx: 650, fy: 760 };
shot2(sJ_T.f7, 60.0, (ctx, lt, t) => {
    const tp = t - 60, hh = ssHand(tp, 3, 11);   // S01's handheld drift, continued backwards from frame 0
    const ease = easeInOut(clamp((t - 56.6) / 2.2), 2);   // the camera eases into the opening's framing by 58.8
    const dz = smooth(span(t, 58.20, 59.30));            // the match dissolve: the day overlay fades out over S01
    const mz = smooth(span(t, 58.18, 58.95));            // her face becomes the frame-0 face (before the overlay is gone)
    const G = { s: lerp(2.2, sJ_S01G.s, ease), fx: lerp(615, sJ_S01G.fx, ease), fy: lerp(712, sJ_S01G.fy, ease), bcx: 560, bX: 0.9, blur: 16, bokeh: 1 - ease, zoom: 0.05 * ease, drift: [-20 * ease, 0] };
    // the police car's beacon: S01's own phase (2 beats; 60 s is a whole number of turns), weak in the daylight at
    // first, stronger as the day falls away into the vault
    const BB = sABeam(t, 0.1), beacon = { b: BB.b, k: lerp(smooth(span(t, 55.46, 55.8)) * 0.6, 1, dz) };
    // the acting
    const look = smooth(span(t, 55.5, 55.78));                         // her eyes go up to the blue, a flicker of the old fear
    const still = smooth(span(t, 55.909, 55.95));                      // the stop: nothing moves, the breath held
    const hit = smooth(span(t, 56.364, 56.5)), tearU = clamp((t - 56.38) / 0.9), close = smooth(span(t, 56.55, 57.15)) * (1 - smooth(span(t, 58.19, 58.42)));
    const base = sJKarin(t, { lookX: lerp(-0.25, -0.55, look), lookY: lerp(0.18, -0.12, look), yaw: lerp(-0.12, 0.05, ease), pitch: lerp(0.05, 0.0, ease), roll: lerp(0.0, 0.03, ease), seed: 83 });
    const brHeld = 0.62;
    let ex = Object.assign(base, { breath: lerp(lerp(base.breath, brHeld, still), 0.2, hit * 0.8), shoulders: lerp(base.shoulders + 0.1 * look, 0.06, hit), browIn: 0.3 + 0.2 * look - 0.1 * hit, fearBrow: 0.12 + 0.3 * look * (1 - hit),
        tear: lerp(0.5, 0.85, look), stream: 0.85 * easeOut(tearU, 2), closed: 0.9 * close, blink: t > 55.9 ? 0 : base.blink, lipQ: 0.18 * (1 - still) + 0.3 * hit * (1 - close), sad: 0.38 + 0.12 * hit });
    if (still > 0 && hit < 1) { ex.lookX = lerp(ex.lookX, -0.55 + 0.0, still); }
    // into the frame-0 face
    if (mz > 0) ex = sJBlendEx(ex, sJS01Ex(tp), mz);
    // the base: S01 at tp, once the dissolve begins
    if (dz > 0) { const s01 = SHOTS.find(s => s.v2 && Math.abs(s.a) < 1e-6); if (s01) { ctx.save(); s01.fn(ctx, tp, tp, s01.b - s01.a); ctx.restore(); } }
    if (dz < 1) {
        const Ly = pooled('sJday', W, H), lc = Ly.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalAlpha = 1; lc.globalCompositeOperation = 'source-over'; lc.filter = 'none'; lc.clearRect(0, 0, W, H);
        lc.save(); lc.translate(hh.x, hh.y); lc.rotate(hh.r); sJDayFace(lc, t, G, ex, { beacon, bags: 1 - mz }); lc.restore();
                        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - dz; ctx.drawImage(Ly, 0, 0); ctx.restore();
    }
}, { post: sJ_POST, name: 'J7 the beacon, the stop, the quote, the final hit, the match dissolve into frame 0' });
