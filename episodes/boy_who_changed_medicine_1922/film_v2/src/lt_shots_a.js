// ============================================================================
// THE BOY WHO CHANGED MEDICINE — 1922 · shots 1–13 (the hook, the title, the injection, before the illness, the
// thirst, the illness at home). shot(a, b, fn(ctx, lt, t, dur), {post}); lt = local time, t = film time.
// The approved soundtrack is the clock: every cut is on a bar or a beat of src/beat_map.js (see STORYBOARD.md).
// ============================================================================
'use strict';
// ---------------------------------------------------------------- music access
const EV = k => (BM.events[k] || []).map(e => e.t ?? e);
const K_KICK = EV('kick'), K_CLAP = EV('clap'), K_HEART = EV('heart'), K_GLOCK = EV('glock'), K_STAB = EV('stab'), K_PIZZ = EV('pizz'),
    K_ACC = EV('acc'), K_SNARE = EV('snare'), K_BEAT = EV('beat'), K_DOWN = EV('down'), K_MEL = EV('mel'), K_CHORD = EV('chord'), K_TAMB = EV('tamb');
function since(list, t) { let lo = 0, hi = list.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m] <= t + 1e-6) { r = m; lo = m + 1; } else hi = m - 1; } return r < 0 ? Infinity : t - list[r]; }
function pls(list, t, tau = 0.12) { const d = since(list, t); return d === Infinity ? 0 : Math.exp(-d / tau); }
function hit(list, t, att = 0.03, tau = 0.2) { const d = since(list, t); return d === Infinity ? 0 : (1 - Math.exp(-d / att)) * Math.exp(-d / tau); }
const heartP = t => pls(K_HEART, t, 0.13);
function blinkK(t, seed = 1, per = 3.3) { const ph = ((t + hash(seed) * per) % per); return ph < 0.14 ? Math.sin(ph / 0.14 * Math.PI) : 0; }
const X_ = (...o) => Object.assign({}, ...o);
// ---------------------------------------------------------------- lights
const LT_NIGHT = { x: -0.55, key: '#ffc890', amb: '#121830', rim: '#a9bcff', rimK: 0.85, k: 1 };
const LT_WINTER = { x: 0.55, key: '#e4ecff', amb: '#1e2634', rim: '#f0f4ff', rimK: 0.8, k: 0.95 };
const LT_SUN = { x: 0.6, key: '#ffe6b8', amb: '#3a2c26', rim: '#fff0c8', rimK: 0.9, k: 1.05 };
const LT_KIT = { x: 0.25, key: '#ffd49a', amb: '#2a1e1a', rim: '#ffe0b0', rimK: 0.7, k: 1 };
const LT_EVE = { x: -0.4, key: '#ffc488', amb: '#161a2a', rim: '#9fb4ff', rimK: 0.8, k: 0.95 };
const LT_LABL = { x: -0.6, key: '#ffbe78', amb: '#0e1222', rim: '#a9bcff', rimK: 0.85, k: 1 };
const LT_GOLDL = { x: 0.55, key: '#fff0d0', amb: '#3a3028', rim: '#fff6d8', rimK: 1, k: 1.05 };
const LT_CLIN = { x: 0.3, key: '#f4f6ff', amb: '#22283a', rim: '#ffffff', rimK: 0.7, k: 1 };
// sleeves for the arms of each costume
const SL_LEO = '#6e4c36', SL_PJ = '#cfcbc0', SL_MOM = '#5e6e7e', SL_DAD = '#ece6d8', SL_COAT = '#eeece4', SL_NURSE = '#9fb6cc';
// ---------------------------------------------------------------- arms on busts (2-bone IK from the bust's shoulder)
function ltShoulder(x, y, s, P, sd, waste = 0) { const shW = (P.shW ?? (P.child ? 250 : 330)) * (P.female ? 0.95 : 1.1) * (1 - 0.1 * waste); return [x + sd * 0.74 * shW * s, y + 395 * s]; }
function ltArmHand(ctx, x, y, s, rot, side, S, Lt, o, sleeve, cuff) { ttHand(ctx, x, y, s, rot, side, S, Lt, o); if (!sleeve) return;
    const L = (o.armLen ?? 420) * s, th = o.thin ?? 1; ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = lg(ctx, -60 * s, 0, 60 * s, 0, [[0, ttD(sleeve, 0.5)], [0.55, sleeve], [1, ttD(sleeve, 0.6)]]); tube(ctx, 0, 112 * s, 0, L + 40 * s, 56 * s * th, 66 * s * th, 6); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3 * s; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-40 * s, 112 * s + k * L * 0.22); ctx.quadraticCurveTo(0, 130 * s + k * L * 0.22, 44 * s, 104 * s + k * L * 0.22); ctx.stroke(); }
    if (o.stripes) { ctx.strokeStyle = 'rgba(122,138,168,0.55)'; ctx.lineWidth = 7 * s; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 22 * s, 120 * s); ctx.lineTo(k * 24 * s, L + 40 * s); ctx.stroke(); } }
    if (cuff) { ctx.fillStyle = cuff; ctx.beginPath(); ctx.roundRect(-58 * s, 100 * s, 116 * s, 30 * s, 6 * s); ctx.fill(); }
    ctx.restore(); }
function ltArm(ctx, sh, hx, hy, s, side, S, Lt, o, sleeve, cuff, bend = 1, Lu = 330, Lf = 390) {
    const [ex, ey, hx2, hy2] = ik(sh[0], sh[1], hx, hy, Lu * s, Lf * s, bend);
    const dx = ex - hx2, dy = ey - hy2, d = Math.hypot(dx, dy) || 1, rot = Math.atan2(-dx, dy), th = o.thin ?? 1;
    const ux = ex - sh[0], uy = ey - sh[1], ul = Math.hypot(ux, uy) || 1, nx = -uy / ul, ny = ux / ul;
    ctx.fillStyle = lg(ctx, sh[0] - nx * 74 * s, sh[1] - ny * 74 * s, sh[0] + nx * 74 * s, sh[1] + ny * 74 * s, [[0, ttD(sleeve, 0.55)], [0.5, sleeve], [1, ttD(sleeve, 0.45)]]);
    tube(ctx, sh[0], sh[1], ex, ey, 70 * s * th, 60 * s * th, 4); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = sleeve; ellipse(ctx, ex, ey, 62 * s * th, 62 * s * th); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 3 * s; for (let k = 0; k < 3; k++) { const f = 0.62 + k * 0.12; ctx.beginPath(); ctx.moveTo(sh[0] + ux * f - nx * 40 * s, sh[1] + uy * f - ny * 40 * s); ctx.quadraticCurveTo(sh[0] + ux * (f + 0.06), sh[1] + uy * (f + 0.06), sh[0] + ux * f + nx * 46 * s, sh[1] + uy * f + ny * 46 * s); ctx.stroke(); }
    ltArmHand(ctx, hx2, hy2, s, rot, side, S, Lt, Object.assign({}, o, { armLen: d / s - 20 }), sleeve, cuff);
    return { elbow: [ex, ey], hand: [hx2, hy2], rot };
}
// Leonard's skin as the illness takes him: paler, greyer, drier
function leoSkin(t, k = null) { const p = k ?? leoPale(t); if (p <= 0.01) return LEO.skin; const S = LEO.skin; return Object.assign({}, S, { base: ltHex(mix(S.base, '#d8ccc8', 0.5 * p)), light: ltHex(mix(S.light, '#ece6e6', 0.4 * p)), dark: ltHex(mix(S.dark, '#6a5a64', 0.4 * p)) }); }
// a camera push in screen space around a focus point
function push(ctx, z, fx = W / 2, fy = H * 0.45, dx = 0, dy = 0) { ctx.translate(fx + dx, fy + dy); ctx.scale(z, z); ctx.translate(-fx, -fy); }
// world point under a layer(cam, depth) → screen
function scr(cam, x, y, depth = 1) { const z = 1 + (cam.z - 1) * depth; return [W / 2 + (x - W / 2 - (cam.x || 0) * depth) * z, H / 2 + (y - H / 2 - (cam.y || 0) * depth) * z]; }
// softened set (depth of field) behind the actors
const bgSoft = (ctx, key, k, fn) => soft(ctx, key, k, c => fn(c));
// a lamp-warm wash on the frame (screen)
function wash(ctx, x, y, r, c, a) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, col(c, a)], [1, col(c, 0)]]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
function darken(ctx, a, c = '#05060e') { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = col(c, a); ctx.fillRect(0, 0, W, H); ctx.restore(); }

// ============================================================================ THE HOOK (0 – 3.582)
// 1 · ECU: Leonard dying on the pillow, the night ward; his mother's hand strokes his hair on the beats (0 – 1.791)
function dyingECU(ctx, t, lt, o = {}) {
    const z = 1 + 0.05 * lt / 1.8, br = Math.sin(t * 3.2) * 0.5 + 0.5;
    bgSoft(ctx, 'hookW', 6, c => ltWard(c, t, { x: 40, y: -260, z: 1.5, r: 0 }, { mood: 'night', otherBeds: true }));
    ctx.save(); push(ctx, z, 560, 820);
    ltPillows(ctx, 600, 900, 1.65, LT_MOOD.night);
    const ex = leoEx(LT_EX.dying, t, { over: { roll: -0.14, yaw: -0.12, lookX: -0.35, lookY: 0.12, open: 0.36 + 0.08 * Math.sin(t * 0.9), blink: Math.max(blinkK(t, 3, 2.6), smooth(span(t, 1.15, 1.3)) * (1 - smooth(span(t, 1.42, 1.6)))), breath: 0.25 * br, press: 0.1 } });
    ttFace(ctx, 580, 760, 1.55, LEO, ex, LT_NIGHT, t, { wear: 'pj' });
    ltBedFront(ctx, t, 600, 1420, 1.7, LT_MOOD.night, { breath: br * 0.6, lift: 20 });
    // the mother's hand on his hair: strokes on the beats (down the side of his head)
    const st = (t % 0.8955) / 0.8955, sw = easeInOut(st, 2);
    ltArm(ctx, [-260, 260], 330 + 40 * sw, 520 + 70 * sw, 1.15, -1, MOM.skin, LT_NIGHT, { curl: 0.25, spread: 0.05 }, SL_MOM, '#ebe2d2', 1);
    ctx.restore();
    wash(ctx, 160, 520, 900, '#ffb870', 0.16);
}
shot(0, 1.7910, (ctx, lt, t) => dyingECU(ctx, t, lt), { post: { grade: 'rgba(40,60,120,0.3)', vig: 1 }, name: 'dying ECU' });
// 2 · insert: his thin hand on the blanket; hers closes over it on the beat (1.791 – 2.687)
shot(1.7910, 2.6866, (ctx, lt, t) => {
    const m = LT_MOOD.night, cl = easeOut(span(t, 2.13, 2.36), 3), grip = smooth(span(t, 2.4, 2.65));
    ctx.save(); push(ctx, 1 + 0.04 * lt, 540, 1000);
    // the grey wool blanket with its red stripe, very close; the turned sheet at the top
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#5e626e'], [1, '#2e3038']]); ctx.fillRect(-100, -100, W + 200, H + 200);
    const r = rngFrom(5); ctx.strokeStyle = 'rgba(20,20,30,0.35)'; ctx.lineWidth = 5; for (let k = 0; k < 14; k++) { const x0 = r() * W; ctx.beginPath(); ctx.moveTo(x0, -50); ctx.quadraticCurveTo(x0 + (r() - 0.5) * 200, 900, x0 + (r() - 0.5) * 300, 2000); ctx.stroke(); }
    ctx.globalAlpha = 0.2; for (let y = 0; y < H; y += 6) { ctx.fillStyle = y % 12 ? '#8a8e9a' : '#22242c'; ctx.fillRect(0, y, W, 2); } ctx.globalAlpha = 1;
    ctx.fillStyle = '#8a2a2a'; ctx.beginPath(); ctx.moveTo(-50, 1280); ctx.quadraticCurveTo(540, 1200, 1130, 1300); ctx.lineTo(1130, 1400); ctx.quadraticCurveTo(540, 1300, -50, 1380); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, 220, 0, 420, [[0, '#e8e4da'], [1, '#a8a49a']]); ctx.beginPath(); ctx.moveTo(-50, 200); ctx.quadraticCurveTo(540, 300, 1130, 220); ctx.lineTo(1130, 420); ctx.quadraticCurveTo(540, 480, -50, 400); ctx.closePath(); ctx.fill();
    // his hand: thin, pale, palm down; the fingers curl a little as she takes it
    const S = leoSkin(t, 0.6);
    ltArmHand(ctx, 520, 960, 1.35, Math.PI / 2 + 0.12, 1, S, LT_NIGHT, { curl: 0.2 + 0.35 * grip, spread: 0.05, armLen: 640, thin: 0.78, stripes: true }, SL_PJ, null);
    // her hand: enters from the right and closes over his
    const hx = lerp(1350, 690, cl), hy = lerp(820, 900, cl);
    ltArmHand(ctx, hx, hy, 1.4, -Math.PI / 2 - 0.25 + 0.1 * grip, -1, MOM.skin, LT_NIGHT, { curl: 0.3 + 0.3 * grip, spread: 0, armLen: 700, back: true }, SL_MOM, '#ebe2d2');
    ctx.restore();
    wash(ctx, 300, 600, 1000, '#ffc080', 0.22);
    glow(ctx, 640, 960, 260, '#ffd8a0', 0.12 * cl);
}, { post: { grade: 'rgba(40,60,120,0.26)' }, name: 'hands' });
// 3 · the parents at the bedside, the night ward (2.687 – 3.582)
shot(2.6866, 3.5821, (ctx, lt, t) => {
    const cam = { x: 0, y: -120 - 30 * lt, z: 1.18 + 0.05 * lt, r: 0 }, m = LT_MOOD.night;
    ltWard(ctx, t, cam, { mood: 'night', otherBeds: true });
    layer(ctx, cam, 1, () => {
        ltIronBed(ctx, t, 560, 1330, 0.85, m);
        ltPillows(ctx, 560, 1080, 0.85, m);
        ltCabinet(ctx, t, 940, 1330, 0.7, m);
    });
    // the father stands behind the bed (right, further back); the boy propped on the pillows; the mother sits at the left
    const exD = X_(LT_EX.grave, { yaw: -0.3, lookX: -0.45, lookY: 0.4, pitch: 0.08, blink: blinkK(t, 8) });
    soft(ctx, 'dadbk', 2, c => ttFace(c, 900, 640, 0.62, DAD, exD, LT_NIGHT, t, {}));
    layer(ctx, cam, 1, () => {
        ttFace(ctx, 560, 990, 0.72, LEO, leoEx(LT_EX.dying, t, { over: { roll: -0.12, yaw: -0.18, lookX: -0.3, open: 0.32, blink: 0 } }), LT_NIGHT, t, { wear: 'pj' });
        ltBedFront(ctx, t, 560, 1290, 0.85, m, {});
        glow(ctx, 900, 980, 400, '#ffc070', 0.3);
    });
    const exM = X_(LT_EX.worry, { yaw: 0.35, lookX: 0.45, lookY: 0.2, tear: 0.7, stream: 0.3, blink: 0 });
    ttFace(ctx, 150, 1000, 0.85, MOM, exM, LT_NIGHT, t, {});
    wash(ctx, 900, 900, 700, '#ffb870', 0.14);
}, { post: { grade: 'rgba(40,60,120,0.28)' }, name: 'bedside' });

// ============================================================================ THE TITLE (3.582 – 5.373): the vial
function vialMacro(ctx, t, lt, o = {}) {
    const z = 1 + 0.06 * lt;
    ctx.fillStyle = rg(ctx, 540, 1000, 40, 1300, [[0, '#4a2a14'], [0.5, '#1a0e08'], [1, '#050302']]); ctx.fillRect(0, 0, W, H);
    ltBokeh(ctx, t, 30, '#ffc070', 0.12, 3, 30, 120, 10);
    // the shelf of the 1922 lab, very soft: a lamp, bottles
    soft(ctx, 'vialbg', 7, c => { c.fillStyle = 'rgba(0,0,0,0)'; for (let k = 0; k < 7; k++) { const x = 80 + k * 150, h = 160 + (k * 53 % 90); c.fillStyle = ['#6a3a14', '#2a4a34', '#8a6a3a'][k % 3]; c.fillRect(x, 1300 - h, 70, h); } glow(c, 900, 700, 400, '#ffb060', 0.5); });
    ctx.save(); push(ctx, z, 540, 1000);
    ltVial(ctx, 540, 1260, 2.0, t, { level: 0.72, glow: 1 });
    // the shine sweeping across the glass on the downbeat
    const sw = span(t, 3.62, 4.3); if (sw > 0 && sw < 1) { ctx.save(); ctx.beginPath(); ctx.roundRect(540 - 140, 1260 - 520, 280, 520, 30); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 300 + sw * 600, 0, 380 + sw * 600, 0, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,0.6)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    // the needle comes down into the rubber stopper (the syringe drawing the first dose)
    const nd = easeInOut(span(t, 4.75, 5.3), 2);
    if (nd > 0) ltSyringe(ctx, 540 + 10, 1260 - 640 - 520 + 160 * nd - 260, 1.4, Math.PI / 2, 0.15 * nd, t, { needle: 200 });
    ctx.restore();
    ttMedSpecks(ctx, t, 40, '#ffe0a0', 0.35, 4, 3, 12);
}
shot(3.5821, 5.3731, (ctx, lt, t) => vialMacro(ctx, t, lt), { post: { grade: 'rgba(110,70,30,0.18)' }, name: 'title vial' });
// 5 · ONE INJECTION: a single golden drop falls from the needle; where it lands, the blood lights up (5.373 – 7.164)
shot(5.3731, 7.1642, (ctx, lt, t, dur) => {
    const land = 5.82, fall = easeIn(span(t, 5.42, land), 2), open = easeOut(span(t, land, land + 0.9), 3);
    const cam = { x: 0, y: 0, z: 1 + 0.08 * lt, r: 0.02 * Math.sin(t) };
    ltBloodM(ctx, t, cam, { sugar: 0.35, ins: 0.15 + 0.85 * open, cool: 0.35 * (1 - open), flow: 0.6 + 0.6 * open, heart: heartP(t) });
    // the dark of the moment before: a hole of light opens from the landing point
    const R = 60 + open * 1700; ctx.save(); ctx.fillStyle = rg(ctx, 540, 820, R * 0.6, R, [[0, 'rgba(4,2,6,0)'], [1, 'rgba(4,2,6,0.97)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    if (t < land + 0.05) {
        // the needle tip at the top and the drop forming, then falling
        ltSyringe(ctx, 540, -40, 1.6, Math.PI / 2, 0.6, t, { needle: 220 });
        const dy = lerp(470, 820, fall), sz = 16 + 8 * smooth(span(t, 5.37, 5.42));
        glow(ctx, 540, dy, 120, '#ffc860', 0.6); ctx.fillStyle = rg(ctx, 534, dy - 6, 2, sz, [[0, '#fff8d8'], [0.6, '#ffc860'], [1, '#c87a20']]); ctx.beginPath(); ctx.moveTo(540, dy - sz * 1.8); ctx.quadraticCurveTo(540 + sz, dy - sz * 0.2, 540, dy + sz); ctx.quadraticCurveTo(540 - sz, dy - sz * 0.2, 540, dy - sz * 1.8); ctx.fill();
    }
    // the splash ring of light where it lands
    const rp = span(t, land, land + 0.7); if (rp > 0 && rp < 1) { ctx.strokeStyle = col('#fff0c0', 0.8 * (1 - rp)); ctx.lineWidth = 10 * (1 - rp) + 2; ellipse(ctx, 540, 820, 40 + rp * 600, 40 + rp * 600); ctx.stroke(); glow(ctx, 540, 820, 300, '#ffd890', 0.6 * (1 - rp)); }
}, { post: { grade: 'rgba(110,60,40,0.16)' }, name: 'the drop' });

// ============================================================================ BEFORE THE ILLNESS (7.164 – 14.328): summer 1919
// 6 · the street: Leonard catches the ball his father throws (7.164 – 8.955); the catch lands on the downbeat 8.06
shot(7.1642, 8.9552, (ctx, lt, t) => {
    const cam = { x: -40 + 30 * lt, y: -80, z: 1.1, r: 0 }, cT = 8.0597, catchK = easeOut(span(t, cT - 0.05, cT + 0.12), 3), reach = smooth(span(t, 7.45, cT));
    bgSoft(ctx, 'street1', 4, c => ltStreet(c, t, cam, { mood: 'warm' }));
    wash(ctx, 900, 200, 1100, '#fff0c0', 0.25);
    // the ball: an arc from the upper right into his hands
    const bu = span(t, 7.35, cT), bx = lerp(1250, 560, bu), by = lerp(260, 600, bu) - Math.sin(bu * Math.PI) * 260, after = clamp((t - cT) / 0.3);
    const hy = lerp(1250, 660, reach) + 40 * hit([cT], t, 0.02, 0.25), hxR = lerp(840, 860, catchK);
    const ex = leoEx(t < cT ? X_(LT_EX.happy, { lookX: 0.45 - 0.4 * bu, lookY: -0.55 + 0.3 * bu, jaw: 0.1 }) : LT_EX.laugh, t, { over: { yaw: 0.12 - 0.1 * catchK, pitch: -0.1 * (1 - catchK), blink: blinkK(t, 2), bob: 0.4 * hit([cT], t, 0.02, 0.2) } });
    ttFace(ctx, 560, 930 + 20 * hit([cT], t, 0.02, 0.25), 1.05, LEO, ex, LT_SUN, t, {});
    const sR = ltShoulder(560, 930, 1.05, LEO, 1);
    const arm = ltArm(ctx, sR, hxR, hy, 1.0, 1, LEO.skin, LT_SUN, { curl: 0.2, spread: 0.2 }, SL_LEO, '#efe6d4', 1);
    // the fielder's mitt (1919: a round, padded leather glove) over his hand
    ctx.save(); ctx.translate(hxR, hy - 60); ctx.rotate(arm.rot * 0.3); ctx.fillStyle = rg(ctx, -20, -30, 10, 120, [[0, '#c88a4a'], [0.7, '#8a5226'], [1, '#4a2a12']]); ellipse(ctx, 0, 0, 110, 120); ctx.fill();
    ctx.strokeStyle = '#3a200e'; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#6a3a18'; ellipse(ctx, 0, 6, 60, 66); ctx.fill(); ctx.strokeStyle = 'rgba(255,220,170,0.5)'; ctx.lineWidth = 3; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 34, -110); ctx.lineTo(k * 30, -70); ctx.stroke(); } ctx.restore();
    const bX = t < cT ? bx : hxR, bY = t < cT ? by : hy - 50;
    ctx.save(); ctx.translate(bX, bY); ctx.rotate(t * 8 * (t < cT ? 1 : 0)); ctx.fillStyle = rg(ctx, -14, -16, 4, 70, [[0, '#fffaf0'], [0.7, '#e8e0cc'], [1, '#a89c84']]); ellipse(ctx, 0, 0, 62, 62); ctx.fill();
    ctx.strokeStyle = '#b02a22'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-70, 0, 60, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(70, 0, 60, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke(); ctx.restore();
    if (t < cT) { ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.beginPath(); const b2 = Math.max(0, bu - 0.08); ctx.moveTo(lerp(1250, 560, b2), lerp(260, 600, b2) - Math.sin(b2 * Math.PI) * 260); ctx.lineTo(bx, by); ctx.stroke(); }
    // his hands in front of the ball
    glow(ctx, hxR, hy - 50, 200, '#fff0c0', 0.4 * hit([cT], t, 0.02, 0.3));
}, { post: { grade: 'rgba(120,80,30,0.12)' }, name: 'the catch' });
// 7 · father and son: he ruffles the boy's hair on the beats; both laugh (8.955 – 10.746)
shot(8.9552, 10.7463, (ctx, lt, t) => {
    const cam = { x: 30 - 30 * lt, y: -60, z: 1.15, r: 0 };
    bgSoft(ctx, 'street2', 5, c => ltStreet(c, t, cam, { mood: 'warm', seed: 2, carX: -200 }));
    wash(ctx, 1000, 300, 1100, '#fff0c0', 0.3);
    const rf = Math.sin(t * Math.PI * 2 / 0.4478) * 0.5 + 0.5, lean = smooth(span(t, 9.0, 9.4));
    const exD = X_(LT_EX.laugh, { yaw: -0.32, lookX: -0.5, lookY: 0.3, jaw: 0.12, blink: blinkK(t, 6) });
    ttFace(ctx, 760, 760, 1.0, DAD, exD, LT_SUN, t, {});
    const exL = leoEx(LT_EX.laugh, t, { over: { yaw: 0.3, lookX: 0.35, lookY: -0.3, squint: 0.2, roll: 0.06 * rf - 0.03, jaw: 0.16, blink: 0 } });
    ttFace(ctx, 400, 920 + 6 * rf, 0.9, LEO, exL, LT_SUN, t, {});
    // the father's arm around him: his hand on the boy's far shoulder, patting on the beats
    const pat = hit(K_KICK, t, 0.02, 0.15) * lean;
    ctx.fillStyle = lg(ctx, 540, 1180, 640, 1330, [[0, SL_DAD], [1, ttD(SL_DAD, 0.35)]]); ctx.beginPath(); ctx.roundRect(520, 1190 - 14 * pat, 150, 120, 50); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; ctx.stroke();
    ttHand(ctx, 545, 1200 - 14 * pat, 0.82, -1.9, -1, DAD.skin, LT_SUN, { arm: false, curl: 0.45, spread: 0.05, back: true });
}, { post: { grade: 'rgba(120,80,30,0.12)' }, name: 'father and son' });
// 8 · the family supper: the pie arrives on the downbeat; laughter around the table (10.746 – 12.537)
shot(10.7463, 12.5373, (ctx, lt, t) => {
    const cam = { x: 0, y: -80, z: 1.12 + 0.03 * lt, r: 0 }, m = LT_MOOD.warm, put = easeOut(span(t, 11.2, 11.64), 3);
    bgSoft(ctx, 'kit1', 4, c => ltKitchen(c, t, cam, { mood: 'warm', lamp: 0.9 }));
    wash(ctx, 540, 300, 900, '#ffcf8a', 0.18);
    ttFace(ctx, 190, 900, 1.0, DAD, X_(LT_EX.laugh, { yaw: 0.35, lookX: 0.4, lookY: 0.2, jaw: 0.1, blink: blinkK(t, 9) }), LT_KIT, t, {});
    ttFace(ctx, 530, 860, 0.84, LEO, leoEx(LT_EX.laugh, t, { over: { yaw: 0.08 - 0.2 * put, lookX: -0.1 + 0.4 * put, lookY: 0.3 * put, jaw: 0.12, blink: blinkK(t, 3) } }), LT_KIT, t, {});
    ttFace(ctx, 880, 770, 0.8, MOM, X_(LT_EX.kind, { yaw: -0.3, lookX: -0.4, lookY: 0.3, smile: 0.7, cheek: 0.45, blink: blinkK(t, 4) }), LT_KIT, t, {});
    // the table across the bottom; the mother's arm sets the pie down
    ltTable(ctx, t, 540, 1360, 1180, m);
    const px = lerp(840, 700, put), py = lerp(1150, 1290, put);
    ltSupper(ctx, t, px, py, 0.95, m, {});
    for (const sd of [-1, 1]) ttHand(ctx, px + sd * 128, py + 18, 0.62, sd * 1.5, sd, MOM.skin, LT_KIT, { arm: false, curl: 0.55, spread: 0, back: true });
    ltGlass(ctx, 360, 1300, 1.0, 0.75, m, t);
    glow(ctx, 600, 1240, 300, '#ffc070', 0.15);
}, { post: { grade: 'rgba(120,70,30,0.14)' }, name: 'supper' });
// 9 · the first thirst: he drains a glass, and another; the smile fades; his mother notices (12.537 – 14.328)
shot(12.5373, 14.3284, (ctx, lt, t) => {
    const cam = { x: 0, y: -60, z: 1.25, r: 0 }, m = LT_MOOD.warm;
    const up = smooth(span(t, 12.6, 12.95)) * (1 - smooth(span(t, 13.35, 13.6))), up2 = smooth(span(t, 13.75, 14.0));
    const drink = Math.max(up, up2), lvl = t < 13.6 ? 1 - smooth(span(t, 12.95, 13.35)) : 1 - smooth(span(t, 14.0, 14.3)) * 0.9;
    bgSoft(ctx, 'kit2', 5, c => ltKitchen(c, t, cam, { mood: 'warm', lamp: 0.7 }));
    // the mother behind him (soft), watching
    soft(ctx, 'momw', 3, c => ttFace(c, 230, 690, 0.62, MOM, X_(LT_EX.worry, { yaw: 0.3, lookX: 0.4, lookY: 0.1, blink: blinkK(t, 4) }), LT_KIT, t, {}));
    const fade = smooth(span(t, 13.3, 13.8));
    const ex = leoEx(ttMix(LT_EX.calm, LT_EX.thirst, fade), t, { over: { pitch: -0.18 * drink, lookY: -0.4 * drink, blink: drink > 0.5 ? 0.7 : blinkK(t, 5), yaw: 0.05, jaw: drink > 0.5 ? 0.18 : 0.06 } });
    ttFace(ctx, 560, 860, 1.25, LEO, ex, LT_KIT, t, {});
    const gx = lerp(700, 610, drink), gy = lerp(1380, 1080, drink);
    ltGlass(ctx, gx, gy, 1.5 + 0.2 * drink, lvl * 0.9, m, t, { slosh: drink });
    ltArm(ctx, ltShoulder(560, 860, 1.25, LEO, 1), gx + 40, gy + 30, 1.05, 1, LEO.skin, LT_KIT, { curl: 0.55, spread: 0 }, SL_LEO, '#efe6d4', 1);
    // gulps: the throat moves on the pizzicato
    if (drink > 0.5) glow(ctx, 560, 1080, 80, '#ffffff', 0.05 * pls(K_PIZZ, t, 0.08));
}, { post: { grade: 'rgba(110,70,40,0.12)' }, name: 'the first thirst' });

// ============================================================================ THE THIRST (14.328 – 16.119): three glasses, then the freeze
shot(14.3284, 16.1194, (ctx, lt, t) => {
    const stabs = [14.3284, 14.6716, 15.0], gx = [290, 540, 790], cool = smooth(span(t, 15.6, 16.1));
    // seen from above: the checked tablecloth fills the frame, the lamp's pool on it
    ctx.save(); push(ctx, 1 + 0.05 * lt - 0.08 * cool, 540, 900);
    ctx.fillStyle = '#efe6d4'; ctx.fillRect(-200, -200, W + 400, H + 400);
    ctx.fillStyle = 'rgba(196,96,82,0.32)'; for (let x = -200; x < W + 200; x += 80) ctx.fillRect(x, -200, 36, H + 400); for (let y = -200; y < H + 200; y += 80) ctx.fillRect(-200, y, W + 400, 36);
    ttGrime(ctx, -200, -200, W + 400, H + 400, 0.25, 33, 1.5);
    ctx.fillStyle = rg(ctx, 540, 820, 60, 1100, [[0, 'rgba(255,220,160,0.0)'], [1, 'rgba(30,14,8,0.75)']]); ctx.fillRect(-200, -200, W + 400, H + 400);
    // the jug, poured out, lying on its side at the top
    ctx.save(); ctx.translate(820, 380); ctx.rotate(-0.4); ctx.fillStyle = lg(ctx, -90, 0, 90, 0, [[0, '#b8b4ac'], [0.5, '#ffffff'], [1, '#a8a49c']]); ctx.beginPath(); ctx.roundRect(-90, -120, 180, 240, 40); ctx.fill(); ctx.strokeStyle = '#3a5a8a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(90, 0); ctx.stroke(); ctx.restore();
    // the glasses (top view: rims as rings), each slammed down on a stab: drop, impact ring, the water shivers
    stabs.forEach((s, i) => {
        if (t < s - 0.06) return;
        const d = easeIn(span(t, s - 0.06, s), 2), imp = hit([s], t, 0.01, 0.16), x = gx[i] + (i - 1) * 10, y = 1010 + (i % 2) * 60;
        const sc = lerp(1.6, 1, d) * (1 - 0.04 * imp);
        ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(ctx, 14, 18, 92, 92); ctx.fill();
        ctx.fillStyle = 'rgba(200,220,240,0.35)'; ellipse(ctx, 0, 0, 84, 84); ctx.fill(); ctx.strokeStyle = 'rgba(240,250,255,0.95)'; ctx.lineWidth = 7; ctx.stroke(); ctx.lineWidth = 3; ellipse(ctx, 0, 0, 62, 62); ctx.stroke();
        ctx.fillStyle = 'rgba(150,190,230,0.35)'; ellipse(ctx, 0, 0, 30 + 6 * Math.sin(t * 20 + i) * imp, 30); ctx.fill();   // a last drop at the bottom
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ellipse(ctx, -30, -34, 20, 8, -0.7); ctx.fill();
        ctx.restore();
        if (imp > 0.02) { ctx.strokeStyle = col('#ffffff', 0.7 * imp); ctx.lineWidth = 4; ellipse(ctx, x, y, 100 + 80 * (1 - imp), 100 + 80 * (1 - imp)); ctx.stroke(); }
    });
    // his hand sets down the third glass (from the bottom); a thinner wrist than before
    const h3 = easeOut(span(t, 14.85, 15.0), 2) * (1 - smooth(span(t, 15.75, 16.1)));
    if (h3 > 0) ltArmHand(ctx, 830, lerp(1700, 1120, h3), 1.0, -0.15, 1, leoSkin(t, 0.25), LT_KIT, { curl: 0.55, spread: 0, armLen: 700, thin: 0.9 }, SL_LEO, '#efe6d4');
    ctx.restore();
    // the cold creeps in with the glissando (into the illness)
    darken(ctx, 0.3 * cool, '#0a1430');
}, { post: { grade: 'rgba(90,70,60,0.14)' }, name: 'three glasses' });

// ============================================================================ THE ILLNESS AT HOME (16.119 – 21.493)
// 11 · the mirror: he sees how thin he has become; his fingertips on his cheek (16.119 – 17.910)
shot(16.1194, 17.9104, (ctx, lt, t) => {
    const z = 1 + 0.06 * lt, touch = smooth(span(t, 16.55, 17.0));
    ctx.save(); push(ctx, z, 540, 820);
    // the bedroom wall: faded striped wallpaper in the evening, a wash-stand below, a cool window light from the left
    ctx.fillStyle = '#6a6a74'; ctx.fillRect(-100, -100, W + 200, H + 200);
    for (let x = -100; x < W + 100; x += 70) { ctx.fillStyle = 'rgba(160,150,140,0.35)'; ctx.fillRect(x, -100, 30, H + 200); ctx.fillStyle = 'rgba(120,90,90,0.25)'; ctx.fillRect(x + 40, -100, 6, H + 200); }
    ttGrime(ctx, -100, -100, W + 200, H + 200, 0.4, 66, 1.4);
    ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, 'rgba(160,190,255,0.25)'], [1, 'rgba(10,12,30,0.5)']]); ctx.fillRect(-100, -100, W + 200, H + 200);
    // the oval mirror: carved frame, silvered glass with the reflection
    const mx = 540, my = 800, rx = 330, ry = 450;
    ctx.fillStyle = lg(ctx, mx - rx, 0, mx + rx, 0, [[0, '#3a2414'], [0.3, '#8a6a3a'], [0.6, '#5a3a20'], [1, '#2a1a0e']]); ellipse(ctx, mx, my, rx + 44, ry + 44); ctx.fill();
    ctx.strokeStyle = '#c8a060'; ctx.lineWidth = 4; ellipse(ctx, mx, my, rx + 30, ry + 30); ctx.stroke();
    ctx.save(); ellipse(ctx, mx, my, rx, ry); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, my - ry, 0, my + ry, [[0, '#4a5266'], [1, '#22242e']]); ctx.fillRect(mx - rx, my - ry, rx * 2, ry * 2);
    ctx.fillStyle = 'rgba(200,210,230,0.12)'; ctx.fillRect(mx - rx, my - ry, rx * 0.5, ry * 2);   // the window behind him, reflected
    const ex = leoEx(LT_EX.weary, t, { over: { yaw: -0.08, lookX: 0.0, lookY: -0.05, open: 0.85, browUp: 0.55, browIn: 0.6, press: 0.35, blink: blinkK(t, 7, 2.2) } });
    ttFace(ctx, mx + 10, my - 40, 1.05, LEO, ex, LT_EVE, t, { wear: 'sweater' });
    // his fingertips touch the hollow of his cheek
    ltArm(ctx, ltShoulder(mx + 10, my - 40, 1.05, LEO, 1, leoWaste(t)), mx + 140 - 20 * touch, my + 140 - 40 * touch, 0.95, 1, leoSkin(t), LT_EVE, { curl: 0.3, spread: 0, thin: 0.9 }, SL_LEO, '#efe6d4', 1);
    // silvering spots, the glass sheen
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, mx - rx, my - ry, mx + rx, my + ry, [[0, 'rgba(255,255,255,0.0)'], [0.42, 'rgba(255,255,255,0.12)'], [0.5, 'rgba(255,255,255,0.0)']]); ctx.fillRect(mx - rx, my - ry, rx * 2, ry * 2); ctx.globalCompositeOperation = 'source-over';
    const r = rngFrom(8); ctx.fillStyle = 'rgba(30,30,30,0.25)'; for (let k = 0; k < 18; k++) { const a = r() * TAU, d = 0.85 + r() * 0.15; ellipse(ctx, mx + Math.cos(a) * rx * d, my + Math.sin(a) * ry * d, 6 + r() * 12, 4 + r() * 8); ctx.fill(); }
    ctx.restore();
    // the wash-stand: marble top, a basin and jug, a folded towel
    ctx.fillStyle = '#d8d2c6'; ctx.fillRect(80, 1330, 920, 40); ctx.fillStyle = '#4a3020'; ctx.fillRect(100, 1370, 880, 700);
    ctx.fillStyle = lg(ctx, 0, 1250, 0, 1340, [[0, '#ffffff'], [1, '#b8b4ac']]); ctx.beginPath(); ctx.ellipse(400, 1300, 190, 46, 0, 0, Math.PI); ctx.lineTo(210, 1290); ctx.fill(); ctx.strokeStyle = '#3a5a8a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(400, 1296, 190, 30, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = lg(ctx, 700, 0, 840, 0, [[0, '#b8b4ac'], [0.5, '#ffffff'], [1, '#9a968e']]); ctx.beginPath(); ctx.moveTo(710, 1330); ctx.quadraticCurveTo(690, 1210, 730, 1160); ctx.lineTo(820, 1160); ctx.lineTo(850, 1130); ctx.lineTo(840, 1180); ctx.quadraticCurveTo(870, 1250, 840, 1330); ctx.closePath(); ctx.fill();
    ctx.restore();
}, { post: { grade: 'rgba(50,70,120,0.26)' }, name: 'the mirror' });
// 12 · exhausted at the table; his mother's hand on his forehead (17.910 – 19.701)
shot(17.9104, 19.7015, (ctx, lt, t) => {
    const cam = { x: -20 + 20 * lt, y: -40, z: 1.2, r: 0 }, m = LT_MOOD.winter, hand = smooth(span(t, 18.2, 18.7)), nod = Math.sin(t * 1.4) * 0.5 + 0.5;
    bgSoft(ctx, 'kit3', 5, c => ltKitchen(c, t, cam, { mood: 'winter', lamp: 1 }));
    darken(ctx, 0.18, '#0a1022');
    // the mother stands behind him (right); her near hand on his forehead
    const exM = X_(LT_EX.worry, { yaw: -0.25, lookX: -0.35, lookY: 0.5, pitch: 0.1, blink: blinkK(t, 4) });
    ttFace(ctx, 800, 600, 0.82, MOM, exM, LT_EVE, t, {});
    // Leonard: his head heavy on his hand, eyes nearly closing
    const ex = leoEx(LT_EX.weary, t, { over: { roll: 0.16, yaw: 0.18, lookX: 0.1, lookY: 0.35, open: 0.45 - 0.1 * nod, blink: blinkK(t, 9, 2.4), pitch: 0.08 } });
    ttFace(ctx, 440, 860, 1.0, LEO, ex, LT_EVE, t, {});
    // her hand comes over his head and rests on his forehead (the arm runs up out of frame, behind his head)
    const sq = hand * (0.6 + 0.4 * pls(K_HEART, t, 0.2));
    ctx.fillStyle = lg(ctx, 600, 1120, 720, 1260, [[0, SL_MOM], [1, ttD(SL_MOM, 0.35)]]); ctx.beginPath(); ctx.roundRect(610, 1110 - 8 * sq, 170, 120, 50); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; ctx.stroke();
    ttHand(ctx, 630, 1125 - 8 * sq, 0.8, -1.95, -1, MOM.skin, LT_EVE, { arm: false, curl: 0.35 + 0.2 * sq, spread: 0.04, back: true });
    ltTable(ctx, t, 540, 1400, 1300, m);
    ltGlass(ctx, 860, 1330, 1.2, 0.1, m, t);
    wash(ctx, 300, 500, 800, '#ffc488', 0.12);
}, { post: { grade: 'rgba(40,60,110,0.26)' }, name: 'exhausted' });
// 13 · the doctor's test: Benedict's reagent turns from blue to brick red; behind it, the faces (19.701 – 21.493)
shot(19.7015, 21.4925, (ctx, lt, t) => {
    const k = smooth(span(t, 19.95, 20.85)), cam = { x: 0, y: 0, z: 1, r: 0 };
    bgSoft(ctx, 'kit4', 7, c => ltKitchen(c, t, { x: 120, y: -200, z: 1.3, r: 0 }, { mood: 'winter', lamp: 1 }));
    darken(ctx, 0.25, '#0a1022');
    soft(ctx, 'docfaces', 3, c => {
        ttFace(c, 250, 780, 0.75, MOM, X_(LT_EX.worry, { yaw: 0.2, lookX: 0.35, lookY: 0.2, blink: 0 }), LT_EVE, t, {});
        ltArm(c, ltShoulder(250, 780, 0.75, MOM, 1), 270, 960, 0.7, 1, MOM.skin, LT_EVE, { curl: 0.2, spread: 0 }, SL_MOM, '#ebe2d2', 1);   // a hand at her mouth
    });
    const exD = X_(LT_EX.grave, { yaw: -0.15, lookX: -0.3, lookY: 0.25 - 0.2 * k, blink: blinkK(t, 6), browIn: 0.5 + 0.3 * k });
    ttFace(ctx, 780, 720, 0.95, DOCW, exD, LT_EVE, t, {});
    // the spirit lamp under the tube, the tube in the doctor's fingers
    const fl = 1 + 0.1 * Math.sin(t * 19);
    ctx.fillStyle = '#c8ccd2'; ctx.beginPath(); ctx.ellipse(470, 1460, 90, 28, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(200,220,240,0.35)'; ctx.beginPath(); ctx.ellipse(470, 1390, 80, 80, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(100,150,255,0.75)'; ctx.beginPath(); ctx.moveTo(452, 1330); ctx.quadraticCurveTo(470, 1330 - 70 * fl, 488, 1330); ctx.fill(); glow(ctx, 470, 1300, 120, '#7aa0ff', 0.4);
    ltTestTube(ctx, 470, 1260, 1.5, k, t);
    ttHand(ctx, 500, 870, 0.8, -0.35, 1, DOCW.skin, LT_EVE, { arm: false, curl: 0.6, spread: 0, back: true });
    glow(ctx, 470, 1100, 280, k < 0.5 ? '#3a7ad8' : '#e0602a', 0.3);
}, { post: { grade: 'rgba(60,60,100,0.22)' }, name: "Benedict's test" });
