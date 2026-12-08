// ============================================================================
// HANTAVIRUS 1993 · V2 · DROP 1 (28.235 – 42.353) and DRY LAND (42.353 – 49.412): the hunt for the cause.
// 28.235 ICU: the doctor and the nurse rush to his bed (the drop)   30.000 the chest film: both lungs white
// 31.765 the corridor: families waiting                                33.529 the phone; pins on the map, one per kick
// 35.294 the CDC team arrives in the desert                            37.059 the lab: the microscope
// 38.824 the elder at her hogan: "wet years bring mice"                40.588 her hands: piñon nuts
// 42.353 snow, rain, green: the wet winter of 1992-93                  44.118 the piñon crop; the mice multiply
// 45.882 the deer mouse                                               47.647 into the shed
// ============================================================================
'use strict';
const DOC_B = Object.assign({}, HV.doc, { outfit: 'doc' }), RN_B = Object.assign({}, HV.rn, { outfit: 'rn' }), CDC_B = Object.assign({}, HV.cdc, { outfit: 'cdc' }), ELD_B = Object.assign({}, HV.elder, { outfit: 'elder' });
// two extra people for the corridor (individual faces, not clones)
const FAM1 = Object.assign({}, HV.fian, { name: 'mother', seed: 141, w: 0.96, jawW: 0.94, chin: 0.96, eyeS: 0.98, noseW: 1.06, age: 0.35, hair: 'bun', top: 'velvet', velvet: '#2a4a6a', skin: TT_SKIN.rn });
const FAM2 = Object.assign({}, HV.elder, { name: 'grandfather', female: false, seed: 151, hair: 'side', hairCol: '#3a3430', grey: 0.6, top: 'denim', denim: '#3a4a5a', age: 0.75, jawW: 1.06, chin: 1.04, stubble: 0.15 });
// ---------------------------------------------------------------- D1 · 28.235 the code: the team runs for his room
// The corridor under a flashing red alarm light: the doctor and the nurse sprint across the foreground (left to
// right), feet on the kicks; behind them the ICU doors swing; the camera whips with them.
shot(28.235, 30.0, (ctx, lt, t) => {
    const cam = { x: -40 + lt * 60, y: 0, z: 1.04, r: 0 }, LTR = { x: 0.3, key: '#f0f4ff', amb: '#2a1820', rim: '#ff8070', rimK: 1.0, k: 0.95 };
    const alarm = 0.5 + 0.5 * Math.sin((t - 28.235) * TAU * 2.27);
    soft(ctx, 'd1bg', 3, c => { hvCorridor(c, t, cam, {}); });
    glow(ctx, 540, 860, 900, "#ff3a2a", 0.2 + 0.3 * alarm, "screen");
    ctx.fillStyle = '#c82a1a'; ellipse(ctx, 540, 700, 22, 14); ctx.fill(); glow(ctx, 540, 700, 120, '#ff4a3a', 0.6 * alarm);
    const s = 0.92, v = hbStride('run') * s / (2 * BM.beat) * 0.85;
    for (const [i, P, x0, y0, sc] of [[1, RN_B, -150, 1780, s * 0.9], [0, DOC_B, 180, 1860, s]]) {
        const x = x0 + (t - 28.235) * v;
        hbFigF(ctx, x, y0, sc, P, tt => hbRun(tt + i * 0.11, { k: 0.95, turn: 0.32, over: { ex: { browIn: 0.9, fearBrow: 0.3, jaw: 0.3, lookX: 0.4, yaw: 0.3, breath: 0.6 } } }), LTR, t, { lag: 0.05 });
    }
}, { post: { grade: 'rgba(60,20,30,0.16)' }, name: 'D1 code run' });
// ---------------------------------------------------------------- D2 · 30.0 the chest film
shot(30.0, 31.765, (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.05, r: 0 }, clip = easeOut(clamp((t - 30.0) / 0.25), 3), wo = 0.35 + 0.45 * smooth(span(t, 30.2, 31.6));
    ctx.fillStyle = '#1a2026'; ctx.fillRect(0, 0, W, H);
    L(ctx, cam, 0.9, () => { ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#24303a'], [1, '#141a20']]); ctx.fillRect(-300, -300, 1700, 2500); hvXray(ctx, 470, 760 - 60 * (1 - clip), 0.95, t, { wo }); });
    // the doctor in the foreground, lit by the viewer: the face goes still as he reads it
    hvFace(ctx, 900, 1380, 1.15, HV.doc, { browIn: 0.9, frown: 0.7, browUp: 0.3 * smooth(span(t, 30.9, 31.2)), jaw: 0.15, lookX: -0.7, lookY: -0.35, yaw: -0.55, pitch: -0.08 }, { x: -0.9, key: '#e8f4ff', amb: '#10161e', rim: '#c8e4ff', rimK: 1.3, k: 0.9 }, t);
}, { post: { grade: 'rgba(20,40,70,0.18)' }, name: 'D2 x-ray' });
// ---------------------------------------------------------------- D3 · 31.765 the corridor: families waiting
shot(31.765, 33.529, (ctx, lt, t) => {
    const cam = { x: -20 + lt * 20, y: 0, z: 1.02, r: 0 }, LTC = { x: 0.2, key: '#e8f4ff', amb: '#1a2430', rim: '#c8e8d8', rimK: 0.8, k: 0.95 };
    soft(ctx, 'd3bg', 3, c => { hvCorridor(c, t, cam, {}); L(c, cam, 0.85, () => { hvChairs(c, -80, 1520, 0.8, 4); hvChairs(c, 760, 1500, 0.7, 3, '#6a4a3a');
        // the doctor walks away down the corridor toward the ICU doors
        hbFigF(c, 560 + 20 * lt, 1380 - 40 * lt, 0.42 - 0.04 * lt, DOC_B, tt => hbWalk(tt, { turn: 0.9, k: 0.8 }), LTC, t, { lag: 0.05 }); }); });
    // foreground: a mother holding her son's photo, a grandfather beside her (heads bowed, then lifting on the clap)
    const lift = smooth(span(t, 32.6, 32.9));
    hvFace(ctx, 300, 1150, 1.05, FAM1, { browIn: 0.9, browUp: 0.7, fearBrow: 0.4, lookY: 0.4 - 0.5 * lift, lookX: 0.5 * lift, yaw: 0.3, tear: 0.6, stream: 0.6, jaw: 0.1 }, LTC, t);
    hvFace(ctx, 820, 1250, 1.1, FAM2, { browIn: 0.7, browUp: 0.3, frown: 0.5, lookY: 0.3 - 0.4 * lift, lookX: -0.3, yaw: -0.25, jaw: 0.05, pitch: 0.12 - 0.12 * lift }, LTC, t);
    // the photograph in her hands (a young man in a graduation cap)
    ctx.save(); ctx.translate(380, 1760); ctx.rotate(-0.12); ctx.fillStyle = '#f2ece0'; ctx.fillRect(-110, -140, 220, 260); ctx.fillStyle = '#6a7a8a'; ctx.fillRect(-90, -120, 180, 180); hvFace(ctx, 0, -40, 0.18, Object.assign({}, HV.runner, { band: 0, seed: 77, top: 'tee', teeCol: '#2a2a3a' }), { smile: 0.6 }, LTC, t);
    ctx.restore(); ttHand(ctx, 250, 1820, 0.8, 0.5, 1, FAM1.skin, LTC, { arm: true, armLen: 400, curl: 0.6, back: true }); ttHand(ctx, 520, 1800, 0.8, -0.6, -1, FAM1.skin, LTC, { arm: true, armLen: 400, curl: 0.6, back: true });
}, { post: { grade: 'rgba(30,50,60,0.16)' }, name: 'D3 corridor' });
// ---------------------------------------------------------------- D4 · 33.529 the phone and the map
shot(33.529, 35.294, (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.04, r: 0 }, LTS = { x: 0.5, key: '#fff2dc', amb: '#20242e', rim: '#e8f0ff', rimK: 0.8, k: 1 };
    const pins = HK.filter(k => k >= 33.529 - 1e-6 && k <= t + 1e-6).length, last = hvSince(HK.filter(k => k >= 33.529 - 1e-6), t), pf = pins - 1 + clamp(last / 0.12);
    L(ctx, cam, 0.85, () => { ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#8a9a88'], [1, '#6a7868']]); ctx.fillRect(-300, -300, 1700, 2500); ttGrime(ctx, -300, -300, 1700, 2500, 0.5, 71, 1); hvMap(ctx, 540, 640, 0.98, t, { pins: Math.max(0, pins), pinsF: pf }); });
    // the doctor on a corded phone, the receiver at his ear, the curly cord; he turns to the map on each pin
    const turn = smooth(span(t, 34.2, 34.5));
    hvFace(ctx, 560, 1420, 1.1, HV.doc, { browIn: 0.8, frown: 0.5, jaw: 0.12 + 0.12 * Math.max(0, Math.sin(t * 13)), lookX: lerp(-0.2, 0.4, turn), lookY: lerp(0.1, -0.5, turn), yaw: lerp(-0.25, 0.1, turn), pitch: -0.12 * turn }, LTS, t);
    hvForearm(ctx, 160, 2050, 330, 1700, 1.0, HV.doc.skin, LTS, { curl: 0.85, spread: 0, hs: 1.0, side: 1 });
    ctx.save(); ctx.translate(345, 1520); ctx.rotate(0.15); ctx.fillStyle = lg(ctx, -40, 0, 40, 0, [[0, '#b8b09a'], [0.5, '#e8e0c8'], [1, '#a8a088']]); ctx.beginPath(); ctx.roundRect(-38, -150, 76, 300, 30); ctx.fill(); ctx.strokeStyle = 'rgba(60,50,40,0.5)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    ctx.strokeStyle = '#c8c0a8'; ctx.lineWidth = 6; ctx.beginPath(); let px = 330, py = 1660; ctx.moveTo(px, py); for (let k = 0; k < 40; k++) { const u = k / 40; ctx.lineTo(320 - u * 220 + Math.cos(k * 1.7) * 18, 1620 + u * 400 + Math.sin(k * 1.7) * 18); } ctx.stroke();
}, { post: { grade: 'rgba(40,50,40,0.12)' }, name: 'D4 phone map' });
// ---------------------------------------------------------------- D5 · 35.294 the CDC team arrives
shot(35.294, 37.059, (ctx, lt, t) => {
    const T = HV_TOD.day, cam = { x: -20 + lt * 40, y: 0, z: 1.0, r: 0 }, LTD = { x: 0.6, key: '#fff2d8', amb: '#3a3040', rim: '#fff0d0', rimK: 0.8, k: 1 };
    hvLand(ctx, t, cam, { tod: 'day', hz: 1020, sunX: 820, sunY: 260, seed: 4, clusters: 10, scatter: 24, devX: 860, ravX: 260, ravY: 420 });
    L(ctx, cam, 0.8, () => { hvHogan(ctx, 860, 1100, 0.42, T, t, { sunL: 1 }); hvRamada(ctx, 1080, 1100, 0.4, T, t); });
    L(ctx, cam, 1, () => { hvDirtRoad(ctx, T, 1320, 1460, 11); hvVan(ctx, 300, 1420, 0.62, T, t, {}); });
    // two field scientists in Tyvek walk from the van toward the homes, cases in hand, the wind pulling the suits
    L(ctx, cam, 1, () => { for (let i = 0; i < 2; i++) { const x0 = 560 + i * 190 + lt * 120, y0 = 1640 + i * 60;
        hbFigF(ctx, x0, y0, 0.58 + i * 0.04, Object.assign({}, CDC_B, { seed: 111 + i * 7, female: i === 0, skin: i ? TT_SKIN.medic : TT_SKIN.cdc }), tt => hbWalk(tt + i * 0.2, { turn: 0.35, over: { aF: { sh: 0.05, el: 0.15, curl: 0.9 }, ex: { mask: 1, browIn: 0.4, lookX: 0.3, yaw: 0.3 } } }), LTD, t, { lag: 0.05 });
        const hx = x0 - 36, hy = y0 - 440; ctx.fillStyle = '#c8c4b8'; ctx.beginPath(); ctx.roundRect(hx - 50, hy, 100, 70, 8); ctx.fill(); ctx.strokeStyle = 'rgba(40,40,40,0.5)'; ctx.lineWidth = 2; ctx.stroke(); } });
    hlGust(ctx, t, 35.5, 1500, T, 1, 1);
}, { post: { grade: 'rgba(60,50,40,0.08)' }, name: 'D5 CDC arrive' });
// ---------------------------------------------------------------- D6 · 37.059 the lab
shot(37.059, 38.824, (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.04, r: 0 }, LTL = { x: 0.7, key: '#e8f6ff', amb: '#14202c', rim: '#bfe4ff', rimK: 1.0, k: 0.95 }, up = smooth(span(t, 38.15, 38.4));
    soft(ctx, 'd6bg', 4, c => hvLab(c, t, cam));
    L(ctx, cam, 1, () => hvMicroscope(ctx, 760, 1210, 1.1, LTL));
    // the scientist (hood down, hair tied back) bends to the eyepiece, then lifts her head: she has found something
    hvFace(ctx, 420, lerp(960, 900, up), 1.05, Object.assign({}, HV.cdc, { hair: 'bun', top: 'whitecoat', mask: 0 }), { browIn: 0.6 * (1 - up), squint: 0.5 * (1 - up), wide: 0.5 * up, browUp: 0.6 * up, jaw: 0.2 * up, lookX: lerp(0.6, 0.1, up), lookY: lerp(0.3, -0.05, up), yaw: lerp(0.45, 0.15, up), pitch: lerp(0.22, 0, up) }, LTL, t);
    // the view in the eyepiece (a circle, insert): stained tissue, cells
    if (t < 38.2) { const a = smooth(span(t, 37.3, 37.45)) * (1 - smooth(span(t, 38.05, 38.2))); if (a > 0.01) { ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(760, 520, 260, 0, TAU); ctx.fillStyle = '#000'; ctx.fill(); ctx.clip(); ctx.fillStyle = rg(ctx, 760, 520, 20, 260, [[0, '#f4d8e8'], [1, '#8a4a7a']]); ctx.fillRect(500, 260, 520, 520);
        const r = rngFrom(3); for (let k = 0; k < 40; k++) { const x = 520 + r() * 480, y = 280 + r() * 480; ctx.fillStyle = `rgba(${120 + r() * 60},40,110,0.5)`; ellipse(ctx, x, y, 18 + r() * 20, 12 + r() * 14, r() * 3); ctx.fill(); ctx.fillStyle = 'rgba(60,20,80,0.6)'; ellipse(ctx, x, y, 6, 6); ctx.fill(); }
        ctx.restore(); ctx.strokeStyle = '#1a1a1e'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(760, 520, 262, 0, TAU); ctx.stroke(); ctx.restore(); } }
}, { post: { grade: 'rgba(20,40,70,0.16)' }, name: 'D6 lab' });
// ---------------------------------------------------------------- D7 · 38.824 the elder at her hogan
shot(38.824, 40.588, (ctx, lt, t) => {
    const T = HV_TOD.day, cam = { x: 10 - lt * 20, y: 0, z: 1.02, r: 0 }, LTE = { x: -0.5, key: '#fff0d8', amb: '#3a2a30', rim: '#ffe0b8', rimK: 0.9, k: 1 };
    soft(ctx, 'd7bg', 5, c => { hvLand(c, t, cam, { tod: 'day', hz: 1250, sunX: 200, sunY: 300, seed: 12, clusters: 8, devil: false, rays: false }); L(c, cam, 0.85, () => { hvHogan(c, 640, 1320, 0.95, T, t, { sunL: -1 }); hvJuniper(c, 140, 1300, 0.8, T, t, 9, { sunL: -1 }); }); });
    // she speaks (jaw on the hook phrase), lifts her chin toward the hills; the doctor listens, nodding on the clap
    const talk = Math.max(0, Math.sin(t * 11)) * 0.25 * (t < 40.2 ? 1 : 0.3), nod = hvPls(HC, t, 0.18);
    hvFace(ctx, 330, 1000, 1.15, HV.elder, { jaw: 0.08 + talk, smile: 0.15, browIn: 0.3, browUp: 0.2, lookX: 0.45, lookY: -0.1, yaw: 0.4, pitch: -0.05, grave: 0.5 }, LTE, t);
    hvFace(ctx, 850, 1180, 1.0, HV.doc, { browIn: 0.5, browUp: 0.3, lookX: -0.5, lookY: 0.05, yaw: -0.45, pitch: 0.1 * nod, jaw: 0.05 }, LTE, t);
}, { post: { grade: 'rgba(60,40,30,0.08)' }, name: 'D7 elder' });
// ---------------------------------------------------------------- D8 · 40.588 piñon nuts in her hands
shot(40.588, 42.353, (ctx, lt, t) => {
    const T = HV_TOD.day, cam = { x: 0, y: 0, z: 1.0 + lt * 0.06, r: 0 }, LTE = { x: -0.5, key: '#fff0d8', amb: '#3a2a30', rim: '#ffe0b8', rimK: 0.9, k: 1 }, open = easeOut(clamp((t - 40.95) / 0.3), 3);
    soft(ctx, 'd8bg', 6, c => { hvLand(c, t, cam, { tod: 'day', hz: 1000, sunX: 200, sunY: 300, seed: 12, clusters: 4, devil: false, rays: false }); L(c, cam, 0.9, () => { hlPinon(c, 820, 1250, 1.3, T, t, 5, { sunL: -1 }); }); });
    // the velvet sleeves and her two hands cupped together, opening to show the nuts (on the kick at 40.588 + 1 beat)
    for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, 0, 1300, 0, 1920, [[0, '#6a2a5a'], [1, '#3a0e2e']]); tube(ctx, 540 + sd * 420, 2100, 540 + sd * 150, 1420, 120, 90); ctx.fill(); }
    for (const sd of [-1, 1]) ttHand(ctx, 540 + sd * (90 + 60 * open), 1340 - 20 * open, 1.3, sd * (0.15 + 0.5 * open), sd, HV.elder.skin, LTE, { arm: false, curl: 0.55 - 0.25 * open, back: false, spread: 0.02 });
    const r = rngFrom(41); for (let k = 0; k < 22; k++) { const a = r() * TAU, d = r() * 90 * (0.4 + open), x = 540 + Math.cos(a) * d * 1.4, y = 1300 + Math.sin(a) * d * 0.5 - 10; ctx.fillStyle = lg(ctx, x - 14, y - 10, x + 14, y + 10, [[0, '#a87a4a'], [1, '#5a3a20']]); ellipse(ctx, x, y, 16, 11, r() * 3); ctx.fill(); ctx.fillStyle = 'rgba(255,230,190,0.35)'; ellipse(ctx, x - 4, y - 4, 5, 3, r()); ctx.fill(); }
}, { post: { grade: 'rgba(60,40,30,0.08)' }, name: 'D8 pinon' });
// ---------------------------------------------------------------- Y1 · 42.353 snow, rain, then green
shot(42.353, 44.118, (ctx, lt, t) => {
    const T = HV_TOD.day, cam = { x: 0, y: -30 + lt * 20, z: 1.0 + lt * 0.03, r: 0 }, snow = 1 - smooth(span(t, 42.9, 43.25)), rain = smooth(span(t, 42.95, 43.2)) * (1 - smooth(span(t, 43.6, 43.85))), green = smooth(span(t, 43.6, 44.0));
    hvLand(ctx, t, cam, { tod: 'day', hz: 1080, sunX: 700, sunY: 320, seed: 15, clusters: 14, scatter: 40, devil: false, rays: green > 0.5, life: green > 0.5 });
    // snow: a white mantle on the land (multiply-lightened), falling flakes, a cold grey sky
    if (snow > 0.01) { ctx.save(); ctx.globalAlpha = snow; ctx.fillStyle = 'rgba(200,210,225,0.55)'; ctx.fillRect(0, 0, W, 1080); ctx.fillStyle = 'rgba(244,248,252,0.72)'; ctx.fillRect(0, 1080, W, 840);
        ctx.fillStyle = '#ffffff'; for (let k = 0; k < 220; k++) { const x = (hash(k) * 1200 + Math.sin(t * 1.2 + k) * 30) % 1180 - 50, y = ((hash(k * 3) * 2000 + t * (90 + 60 * hash(k * 5))) % 2000) - 40, rr = 2 + 4 * hash(k * 7); ellipse(ctx, x, y, rr, rr); ctx.fill(); } ctx.restore(); }
    // rain: dark grade, streaks, splashes on the ground
    if (rain > 0.01) { ctx.save(); ctx.globalAlpha = rain; ctx.fillStyle = 'rgba(40,50,70,0.4)'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = 'rgba(200,214,235,0.5)'; ctx.lineWidth = 2;
        for (let k = 0; k < 260; k++) { const x = hash(k) * 1200 - 60, y = ((hash(k * 3) * 2200 + t * 1800) % 2200) - 100; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 12, y + 60); ctx.stroke(); } ctx.restore(); }
    // green: new grass and flowers flush the ground
    if (green > 0.01) { ctx.save(); ctx.globalAlpha = green; ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(80,140,40,0.6)'; ctx.fillRect(0, 1080, W, 840); ctx.restore();
        ctx.save(); ctx.globalAlpha = green; for (let k = 0; k < 40; k++) { const u = hash(k * 9), x = hash(k * 4) * 1100, y = 1100 + u * 800; hvTuft(ctx, x, y, 0.3 + u * 0.9, T, t, 50 + k, k % 3 === 0); } ctx.restore(); }
}, { post: { grade: 'rgba(50,60,70,0.08)' }, name: 'Y1 seasons' });
// ---------------------------------------------------------------- Y2 · 44.118 the piñon crop, then the mice multiply
shot(44.118, 45.882, (ctx, lt, t) => {
    const T = HV_TOD.night, cam = { x: 0, y: 0, z: 1.02 + lt * 0.03, r: 0 };
    hvLand(ctx, t, cam, { tod: 'night', hz: 1100, moon: true, sunX: 760, sunY: 360, seed: 16, clusters: 10, scatter: 30, life: false, rays: false, dustN: 20 });
    // tall new grass at night; mice pop up out of it on every kick: 1, 2, 4, 8 ... (the population explodes)
    const n = HK.filter(k => k >= 44.118 - 1e-6 && k <= t + 1e-6).length, count = Math.min(60, Math.round(Math.pow(2, n + 0.5)));
    L(ctx, cam, 1, () => { const r = rngFrom(5); for (let k = 0; k < 900; k++) { const x = -100 + r() * 1300, y = 1150 + Math.pow(r(), 0.7) * 800, h = 40 + 120 * (y - 1100) / 800 * (0.5 + r()), sw = Math.sin(t * 1.5 + x * 0.01) * 0.1;
            ctx.strokeStyle = col(mix('#2a3a30', '#5a7a68', r() * 0.6)); ctx.lineWidth = 1 + (y - 1100) / 400; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + h * sw, y - h * 0.6, x + h * (sw * 2 + (r() - 0.5) * 0.3), y - h); ctx.stroke(); }
        for (let k = 0; k < count; k++) { const u = hash(k * 13 + 1), x = 40 + hash(k * 7 + 2) * 1000, y = 1180 + u * 640, s = 0.12 + u * 0.4, born = hvSince(HK, t);
            hvMouse(ctx, x, y, s, t, { dir: hash(k) < 0.5 ? 1 : -1, up: hash(k * 3) < 0.5 ? 0.6 : 0, sniff: true, seed: k, Lt: { key: '#a9bcff', rim: '#c8d8ff' } });
            glow(ctx, x + (hash(k) < 0.5 ? 1 : -1) * 34 * s * 3, y - 80 * s, 14 * s * 4, '#ffe8a0', 0.5); } });
}, { post: { grade: 'rgba(10,20,60,0.22)' }, name: 'Y2 mice multiply' });
// ---------------------------------------------------------------- Y3 · 45.882 the deer mouse
shot(45.882, 47.647, (ctx, lt, t) => {
    const T = HV_TOD.dusk, cam = { x: 0, y: 0, z: 1.0 + lt * 0.04, r: 0 }, look = smooth(span(t, 46.7, 46.9));
    soft(ctx, 'y3bg', 7, c => hvLand(c, t, cam, { tod: 'dusk', hz: 1150, disc: true, sunX: 300, sunY: 1100, seed: 18, clusters: 10, devil: false }));
    L(ctx, cam, 1, () => { ctx.fillStyle = lg(ctx, 0, 1300, 0, 1920, [[0, col(mix(T.ground, T.groundD, 0.3))], [1, col(T.groundD)]]); ctx.fillRect(-200, 1300, 1500, 700); hvPebbles(ctx, T, -100, 1200, 1300, 1900, 120, 21);
        for (let k = 0; k < 6; k++) hvTuft(ctx, 60 + k * 200, 1360 + (k % 2) * 300, 1.2, T, t, 60 + k, false);
        hvMouse(ctx, 520, 1420, 2.4, t, { dir: -1, sniff: true, up: 0.3 * Math.max(0, Math.sin((t - 45.882) * 2)), look, Lt: { key: '#ffa868', rim: '#ffc890' } }); });
}, { post: { grade: 'rgba(80,40,40,0.12)' }, name: 'Y3 deer mouse' });
// ---------------------------------------------------------------- Y4 · 47.647 into the shed
shot(47.647, 49.412, (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.05, r: 0 };
    hvShed(ctx, t, cam, { dust: 0.15 });
    // a mouse scurries along the floor under the shelf and into a sack; droppings where it has been
    L(ctx, cam, 1, () => { const x = lerp(-150, 980, clamp((t - 47.647) / 1.4)); if (t < 49.05) hvMouse(ctx, x, 1600, 0.8, t, { dir: 1, run: (t - 47.647) / BM.beat * 1.0, Lt: { key: '#ffd8a0', rim: '#ffe0b0' } });
        const r = rngFrom(33); for (let k = 0; k < 40; k++) { const px = -100 + r() * 1100, py = 1600 + r() * 260; if (px > x) continue; ctx.fillStyle = 'rgba(20,12,8,0.85)'; ellipse(ctx, px, py, 5, 2.5, r()); ctx.fill(); } });
}, { post: { grade: 'rgba(60,40,20,0.12)' }, name: 'Y4 shed mouse' });
