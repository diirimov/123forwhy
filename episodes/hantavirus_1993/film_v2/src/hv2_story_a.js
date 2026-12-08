// ============================================================================
// HANTAVIRUS 1993 · V2 · GROOVE A (7.059 – 21.176) and DUST DEVIL (21.176 – 28.235): the story, then inside him.
// Bars every 1.7647 s; kick on every beat; claps on 2 and 4. One shot per bar, an action inside each on the beat.
//  7.059  the runner on the red dirt road at sunrise, past the family hogan (stride on the kicks)
//  8.824  he jogs up to her at the hogan; she laughs, wipes the sweat from his brow (on the clap)
// 10.588  night: she is in bed with a fever, shivering; his hand on her forehead (on the kick)
// 12.353  the pickup racing down the night highway to the hospital
// 14.118  the ICU: she under the oxygen mask, the monitor alarming; he behind, holding on
// 15.882  his face as the alarm turns to one tone (16.765): it breaks
// 17.647  dusk: the pickup alone on the road to the funeral
// 19.412  in the cab: he coughs (clap), cannot get air, the truck drifts; white
// 21.176  into his chest: the lungs, the virus in the blood (A1); the air sacs leaking (A2); filling (A3)
// 26.471  he is in the ICU under the oxygen mask: the freeze lands on his face at 27.794
// ============================================================================
'use strict';
const HB_GRIEF = { browIn: 1, browUp: 0.9, fearBrow: 0.45, lookY: 0.3, tear: 0.8, stream: 1, jaw: 0.22, lid: 0.25, frown: 0.5, breath: 0.4 };
const RUN_TEE = Object.assign({}, HV.runner, { band: 0, top: 'tee', teeCol: '#3a4a5a' });
const RUN_SH = Object.assign({}, HV.runner, { band: 0, top: 'shirt' });
const RUN_GOWN = Object.assign({}, HV.runner, { band: 0, top: 'gown' });
const FIA_B = Object.assign({}, HV.fian, { top: 'denim' });
const LT_DAY = { x: 0.55, key: '#fff0d8', amb: '#3a3040', rim: '#ffe8c0', rimK: 0.8, k: 1 };
const LT_LAMP = { x: -0.7, key: '#ffc27a', amb: '#1a1430', rim: '#a9bcff', rimK: 0.9, k: 0.95 };
const LT_DUSK = { x: 0.7, key: '#ffa868', amb: '#2a1a30', rim: '#ffb060', rimK: 1.1, k: 0.95 };
const LT_NIGHT = { x: -0.4, key: '#a9bcff', amb: '#0b1230', rim: '#c8d8ff', rimK: 0.9, k: 0.7 };
// a dirt road crossing the frame (side view): red-brown, two tyre ruts, stones, a soft shoulder of sage
function hvDirtRoad(ctx, T, y0, y1, seed = 3) {
    ctx.fillStyle = vgr(ctx, y0, y1, [[0, col(mix(T.ground, '#b0603a', 0.45))], [1, col(mix(T.ground, '#8a4a30', 0.5))]]); ctx.fillRect(-2000, y0, 5200, y1 - y0);
    ctx.fillStyle = col(mix(T.ground, T.groundD, 0.4), 0.4); ctx.fillRect(-2000, y0 + (y1 - y0) * 0.25, 5200, 14); ctx.fillRect(-2000, y0 + (y1 - y0) * 0.72, 5200, 18);
    const r = rngFrom(seed); for (let k = 0; k < 300; k++) { const x = -2000 + r() * 5200, y = y0 + r() * (y1 - y0); hlPebble(ctx, x, y, 1.5 + r() * 4, T, r); }
    ctx.strokeStyle = col(T.shadow, 0.25); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-2000, y0); ctx.lineTo(3200, y0); ctx.stroke();
}
// an asphalt highway (side view) with the yellow centre line, at night or dusk
function hvHighway(ctx, T, y0, y1, night) {
    ctx.fillStyle = vgr(ctx, y0, y1, [[0, night ? '#20242e' : col(mix('#4a4448', T.key, 0.15))], [1, night ? '#10121a' : '#2a2628']]); ctx.fillRect(-3000, y0, 8000, y1 - y0);
    ctx.fillStyle = night ? 'rgba(220,190,90,0.7)' : '#d8b048'; for (let x = -3000; x < 5000; x += 220) ctx.fillRect(x, (y0 + y1) / 2 - 4, 120, 8);
    ctx.fillStyle = 'rgba(230,230,220,0.6)'; ctx.fillRect(-3000, y1 - 14, 8000, 5);
}
// ---------------------------------------------------------------- G1 · 7.059 the runner on the road at sunrise
shot(7.059, 8.824, (ctx, lt, t) => {
    const T = HV_TOD.dawn, s = 1.0, v = hbStride('run') * s / (2 * BM.beat);
    const cam = { x: -300 + lt * v, y: 0, z: 1, r: 0 };
    hvLand(ctx, t, cam, { tod: 'dawn', hz: 1040, sunX: 300, sunY: 1000, disc: true, sunA: 0.85, dustN: 60, seed: 5, clusters: 10, scatter: 24, devil: false, rays: true, rayK: 0.5,
        extra: [[1120, 820, 0.7, 'p', 3]] });
    L(ctx, cam, 0.62, () => { hvHogan(ctx, 1150, 1110, 0.55, T, t, { sunL: -1 }); hvRamada(ctx, 1500, 1110, 0.5, T, t); hvJuniper(ctx, 1700, 1105, 0.55, T, t, 4, { sunL: -1 }); hvHogan(ctx, 2400, 1080, 0.32, T, t, { sunL: -1, seed: 8, smoke: false }); });
    L(ctx, cam, 1, () => { hvDirtRoad(ctx, T, 1480, 1780, 7); for (let k = 0; k < 9; k++) { hvSage(ctx, -400 + k * 330 + hash(k) * 120, 1470, 0.7 + hash(k + 2) * 0.4, T, t, 20 + k, { sunL: -1 }); } });
    // he holds the centre of frame, stride on every kick (foot plant = kick), the dust kicking off his heels
    const x = 470 + 30 * Math.sin(lt * 1.2), y = 1690;
    hbFigF(ctx, x, y, s, RUNB, tt => hbRun(tt, { t0: 0, k: 1, turn: 0.32, over: { ex: { jaw: 0.3, squint: 0.35, smile: 0.25, breath: 0.4, sweat: 0.5, flare: 0.5, lookX: 0.2 } } }), Object.assign({}, LT_DAWN, { x: -0.6 }), t, { lag: 0.05 });
    for (const k of HK) { const d = t - k; if (d >= 0 && d < 0.5) { const n = Math.round(k / BM.beat); hvDustBurst(ctx, t, k, x + (n % 2 ? -40 : 30), y, 0.35, T, 6); } }
    L(ctx, { x: cam.x * 1.4, y: 0, z: 1, r: 0 }, 1.4, () => { hvSage(ctx, 200, 1960, 1.6, T, t, 33, { sunL: -1 }); hvTuft(ctx, 900, 1950, 1.6, T, t, 35, true); hvSage(ctx, 1500, 1960, 1.5, T, t, 37, { sunL: -1 }); });
}, { post: { grade: 'rgba(90,50,70,0.12)' }, name: 'G1 road run' });
// ---------------------------------------------------------------- G2 · 8.824 she meets him at the hogan
// Two-shot at the door of the hogan: he jogs in from the right, hands on hips, catching his breath, grinning; on the
// clap (9.265) she laughs; on the next clap (10.147) she reaches up and wipes the sweat from his brow.
shot(8.824, 10.588, (ctx, lt, t) => {
    const T = HV_TOD.day, cam = { x: -10 + lt * 16, y: 0, z: 1.02 + lt * 0.02, r: 0 };
    soft(ctx, 'g2bg', 5, c => { hvLand(c, t, cam, { tod: 'day', hz: 1150, sunX: 900, sunY: 300, seed: 6, clusters: 8, devil: false, rays: false, life: true, ravX: 700, ravY: 300 });
        L(c, cam, 0.85, () => { hvHogan(c, 330, 1250, 1.0, T, t, { sunL: 1, open: 0.4 }); hvJuniper(c, 900, 1230, 0.9, T, t, 6); }); });
    const arrive = easeOut(clamp((t - 8.824) / 0.35), 3), laugh = smooth(span(t, 9.2, 9.4)) * (1 - 0.5 * smooth(span(t, 9.9, 10.2))), wipe = smooth(span(t, 10.0, 10.2)) * (1 - smooth(span(t, 10.45, 10.588)));
    const kick = hvPls(HK, t, 0.1);
    // her bust (left), turned to him
    const fx = 290, fy = 940 + 4 * Math.sin(t * 2);
    hvFace(ctx, fx, fy, 0.95, FIA_B, { smile: 0.4 + 0.6 * laugh, jaw: 0.1 + 0.35 * laugh, squint: 0.4 * laugh, yaw: 0.32, lookX: 0.35, lookY: -0.05, browUp: 0.2 * laugh, roll: -0.04 - 0.05 * laugh }, LT_DAY, t);
    // his bust (right): breathing hard after the run, grinning, sweat; a small duck of the head when she wipes his brow
    const rx = lerp(1250, 800, arrive), ry = 840 + 6 * kick + 18 * wipe;
    hvFace(ctx, rx, ry, 1.0, Object.assign({}, HV.runner, { top: 'singlet' }), { smile: 0.55 + 0.25 * laugh, jaw: 0.25 + 0.1 * Math.sin(t * 8), breath: 0.6 + 0.3 * Math.sin(t * 8), sweat: 0.8, yaw: -0.3, lookX: -0.35, lookY: 0.04, squint: 0.3 + 0.4 * wipe, roll: 0.03 + 0.04 * wipe }, LT_DAY, t);
    // her hand to his brow
    if (wipe > 0.01) { const wx = lerp(470, rx - 150, wipe) + 10 * Math.sin(t * 7) * wipe, wy = lerp(1500, ry - 170, wipe); hvForearm(ctx, wx - 230, wy + 380, wx, wy, 0.75, FIA_B.skin, LT_DAY, { curl: 0.2, spread: 0.05, hs: 0.95, side: 1 }); }
}, { post: { grade: 'rgba(60,40,30,0.08)' }, name: 'G2 at the hogan' });
// ---------------------------------------------------------------- G3 · 10.588 the fever
shot(10.588, 12.353, (ctx, lt, t) => {
    const cam = { x: 0, y: -40 + lt * 30, z: 1.0 + lt * 0.05, r: 0.02 };
    const touch = easeOut(clamp((t - 11.03) / 0.3), 3), open = smooth(span(t, 11.5, 11.8));
    hvBedroom(ctx, t, cam, HV.fian, { sweat: 1, pallor: 0.3, browIn: 0.8, browUp: 0.5, fearBrow: 0.3, lid: 0.55 - 0.3 * open, jaw: 0.25 + 0.08 * Math.sin(t * 7), breath: 0.6, lookX: 0.25 * open, lookY: -0.1, yaw: 0.1, roll: 0.12, tear: 0.2 }, LT_LAMP, { shiver: 1, rate: 7.5 });
    // his hand comes in from the right and rests on her forehead; his worried face at the frame edge (bust, cut off)
    hvFace(ctx, 1000, 1500 - 30 * touch, 1.3, RUN_TEE, { browIn: 0.9, browUp: 0.6, fearBrow: 0.5, jaw: 0.1, lookX: -0.6, lookY: 0.5, yaw: -0.55, pitch: 0.2 }, LT_LAMP, t);
    if (touch > 0.01) ttHand(ctx, lerp(1250, 640, touch), lerp(560, 470, touch), 1.05, -1.75, -1, RUN.skin, LT_LAMP, { arm: true, armLen: 700, curl: 0.15, back: true, spread: 0.08 });
}, { post: { grade: 'rgba(60,40,90,0.16)' }, name: 'G3 fever' });
// ---------------------------------------------------------------- G4 · 12.353 the night highway
shot(12.353, 14.118, (ctx, lt, t) => {
    const T = HV_TOD.night, cam = { x: lt * 120, y: 0, z: 1, r: 0 };
    hvLand(ctx, t, cam, { tod: 'night', hz: 1150, moon: true, sunX: 800, sunY: 380, seed: 9, clusters: 6, scatter: 18, plants: true, life: false, rays: false, dustN: 30 });
    L(ctx, cam, 0.55, () => { for (let k = 0; k < 5; k++) { ctx.fillStyle = `rgba(255,${190 + k * 8},120,0.9)`; ellipse(ctx, 300 + k * 260 + hash(k) * 80, 1135 - hash(k + 3) * 10, 3, 3); ctx.fill(); glow(ctx, 300 + k * 260 + hash(k) * 80, 1135, 30, '#ffc070', 0.4); } });
    L(ctx, cam, 1, () => hvHighway(ctx, T, 1480, 1640, true));
    const px = lerp(-200, 1300, lt / 1.765), sp = 1;
    L(ctx, cam, 1, () => { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, px + 400, 0, px + 1400, 0, [[0, 'rgba(255,240,200,0.35)'], [1, 'rgba(255,240,200,0)']]); ctx.beginPath(); ctx.moveTo(px + 380, 1420); ctx.lineTo(px + 1500, 1300); ctx.lineTo(px + 1500, 1680); ctx.lineTo(px + 380, 1520); ctx.fill(); ctx.restore();
        hvPickup(ctx, px, 1560, 0.72, T, t, { speed: sp, lights: true, sunL: -1, driver: c => { hvFace(c, 60, -300, 0.24, RUN_TEE, { browIn: 0.9, fearBrow: 0.6, jaw: 0.2, yaw: 0.5, lookX: 0.6 }, LT_NIGHT, t, { bust: false, small: true }); } }); });
    // she is in the passenger seat? we stay outside: the speed is the story; a sign flashes past (the hospital ahead)
    L(ctx, { x: cam.x * 2.4, y: 0, z: 1, r: 0 }, 1, () => { const sx = 1700 - lt * 900; ctx.fillStyle = '#3a3a3e'; ctx.fillRect(sx, 1100, 14, 380); ctx.fillStyle = '#1a5a8a'; ctx.beginPath(); ctx.roundRect(sx - 160, 980, 330, 150, 10); ctx.fill(); ctx.strokeStyle = '#e8eef4'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(sx - 150, 990, 310, 130, 8); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = '800 76px Inter'; ctx.textAlign = 'center'; ctx.fillText('H', sx - 80, 1082); ctx.font = '800 30px Inter'; ctx.fillText('HOSPITAL', sx + 50, 1050); ctx.fillText('12 MI →', sx + 50, 1092); });
}, { post: { grade: 'rgba(20,30,80,0.22)' }, name: 'G4 night highway' });
// ---------------------------------------------------------------- G5 · 14.118 the ICU: she cannot breathe
shot(14.118, 15.882, (ctx, lt, t) => {
    const cam = { x: 0, y: 60 - lt * 20, z: 1.0 + lt * 0.04, r: 0 }, kick = hvPls(HK, t, 0.1);
    hvICUClose(ctx, t, cam, Object.assign({}, HV.fian, { top: 'gown' }), { pallor: 0.35, cyan: 0.5, browIn: 0.9, browUp: 0.6, fearBrow: 0.6, wide: 0.3, jaw: 0.45 + 0.1 * kick, breath: 0.8, neck: 0.7, lookX: 0.5, lookY: -0.2, yaw: 0.2, lid: 0.1, tear: 0.4, shoulders: 0.4 * kick, o2rate: 7 },
        { staff: false, hr: 148, spo2: 74, alarm: 1, far: (c, LTI) => { hvFace(c, 830, 640, 0.95, RUN_TEE, { browIn: 1, browUp: 0.8, fearBrow: 0.8, jaw: 0.25, lookX: -0.5, lookY: 0.3, yaw: -0.35, wide: 0.3 }, LTI, t); hvFace(c, 160, 1000, 0.8, HV.rn, { browIn: 0.6, browUp: 0.3, yaw: 0.25, lookX: 0.4, lookY: 0.3 }, LTI, t); } });
}, { post: { grade: 'rgba(20,50,70,0.16)' }, name: 'G5 ICU her' });
// ---------------------------------------------------------------- G6 · 15.882 the alarm becomes one tone
shot(15.882, 17.647, (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.05, r: 0 }, flat = smooth(span(t, 16.765, 16.9)), crumble = smooth(span(t, 16.9, 17.4));
    soft(ctx, 'g6bg', 7, c => hvICU(c, t, cam, {}));
    // the monitor's light on his face: green pulses on the beats, then a steady line (no pulse) and the red alarm
    const pulse = (1 - flat) * hvPls(HK, t, 0.1);
    const ex = Object.assign({}, { browIn: 0.9, browUp: 0.6, fearBrow: 0.7, jaw: 0.15, lookX: -0.15, lookY: -0.05, yaw: -0.12, wide: 0.3 }, flat > 0.5 ? {} : {});
    const e2 = hbLerp(ex, Object.assign({}, HB_GRIEF, { yaw: -0.1, lookX: 0, lookY: 0.45, pitch: 0.18 }), crumble);
    e2.wide = (e2.wide || 0) + 0.5 * flat * (1 - crumble); e2.jaw += 0.2 * flat * (1 - crumble);
    hvFace(ctx, 560, 820 + 30 * crumble, 1.72, RUN_TEE, e2, { x: -0.6, key: '#d8f0ff', amb: '#14202a', rim: flat > 0.5 ? '#ff7060' : '#60ffa0', rimK: 1.2, k: 0.9 }, t);
    glow(ctx, 0, 700, 700, flat > 0.5 ? '#ff4a3a' : '#40ff9a', 0.12 + 0.18 * pulse + 0.1 * flat * (0.5 + 0.5 * Math.sin(t * 12)), 'screen');
    // the nurse's hand on his shoulder (17.2)
    const hn = easeOut(clamp((t - 17.15) / 0.3), 3); if (hn > 0.01) hvForearm(ctx, lerp(-300, -80, hn), lerp(1000, 1060, hn), lerp(0, 250, hn), lerp(1250, 1330, hn), 1.1, HV.rn.skin, LT_ICU2, { curl: 0.4, spread: 0.05, hs: 1.0, side: 1 });
}, { post: { grade: 'rgba(20,40,60,0.2)' }, name: 'G6 flatline' });
const LT_ICU2 = { x: -0.55, key: '#e8f4ff', amb: '#1a2430', rim: '#a8e0c0', rimK: 0.9, k: 1 };
// ---------------------------------------------------------------- G7 · 17.647 the road to the funeral
shot(17.647, 19.412, (ctx, lt, t) => {
    const T = HV_TOD.dusk, cam = { x: -40 + lt * 50, y: 0, z: 1.02, r: 0 };
    hvLand(ctx, t, cam, { tod: 'dusk', hz: 1180, disc: true, sunX: 260, sunY: 1150, seed: 8, clusters: 10, scatter: 26, devil: false, rayK: 0.6 });
    L(ctx, cam, 0.7, () => { hvPowerPoles(ctx, T, 1160, t); });
    L(ctx, cam, 1, () => hvHighway(ctx, T, 1420, 1560, false));
    const px = lerp(1250, 300, lt / 1.765);
    L(ctx, cam, 1, () => hvPickup(ctx, px, 1500, 0.62, T, t, { speed: 0.6, dir: -1, sunL: 1, lights: true }));
}, { post: { grade: 'rgba(90,40,60,0.14)' }, name: 'G7 road to funeral' });
function hvPowerPoles(ctx, T, y, t) { for (let k = 0; k < 6; k++) { const x = -300 + k * 420, h = 360; ctx.strokeStyle = col(mix('#3a2a26', T.shadow, 0.3)); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.moveTo(x - 50, y - h + 20); ctx.lineTo(x + 50, y - h + 20); ctx.stroke(); }
    ctx.strokeStyle = col(T.shadow, 0.5); ctx.lineWidth = 2; for (let w = 0; w < 2; w++) { ctx.beginPath(); for (let k = 0; k < 5; k++) { const x0 = -300 + k * 420 + (w ? 45 : -45), x1 = x0 + 420, yy = y - 340; ctx.moveTo(x0, yy); ctx.quadraticCurveTo((x0 + x1) / 2, yy + 40, x1, yy); } ctx.stroke(); } }
// ---------------------------------------------------------------- G8 · 19.412 in the cab: he cannot breathe
shot(19.412, 21.176, (ctx, lt, t) => {
    const T = HV_TOD.dusk, cough = hvPls([19.853, 20.735], t, 0.12), air = smooth(span(t, 20.1, 20.4)), drift = smooth(span(t, 20.5, 21.1));
    const sh = shake(t, 3 + 8 * cough + 6 * drift, 9, 11), cam = { x: sh.x, y: sh.y, z: 1.0 + lt * 0.03, r: -0.05 * drift + sh.r };
    hvCab(ctx, t, cam, c => { const c2 = { x: cam.x * 0.5 + 200 * drift, y: -350, z: 1, r: cam.r * 2 }; hvLand(c, t, c2, { tod: 'dusk', hz: 1250, disc: true, sunX: 520, sunY: 1180, seed: 8, clusters: 4, scatter: 10, devil: false, life: false });
        L(c, c2, 1, () => { ctx.save(); c.fillStyle = '#2a2628'; c.beginPath(); c.moveTo(300, 1250); c.lineTo(760, 1250); c.lineTo(1800, 2000); c.lineTo(-800, 2000); c.fill(); c.fillStyle = '#d8b048'; for (let k = 0; k < 6; k++) { const u = ((k / 6) + t * 1.6) % 1, yy = lerp(1252, 2000, u * u), w = lerp(4, 40, u * u); c.fillRect(530 - w / 2, yy, w, 30 * u * u + 3); } ctx.restore(); }); }, { T, paper: true });
    // him at the wheel (we are in the passenger seat): black shirt, no headband; the grief already on his face
    const ex = hbLerp(Object.assign({}, HB_GRIEF, { yaw: -0.3, lookX: 0.2, lookY: 0.05, pitch: 0, stream: 0.6 }), Object.assign({}, HB_AIR, { yaw: -0.25, lookX: 0.1, lookY: -0.1, pitch: -0.12 }), air);
    ex.jaw += 0.4 * cough; ex.squint = (ex.squint || 0) + 0.6 * cough; ex.shoulders = 0.8 * cough + 0.4 * air;
    hvFace(ctx, 330, 900 + 10 * cough, 1.25, RUN_SH, ex, { x: -0.8, key: '#ffa868', amb: '#1a1424', rim: '#ffb070', rimK: 1.2, k: 0.85 }, t);
    // the steering wheel and his hands: the near hand leaves the wheel for his chest as the breath fails
    ctx.save(); ctx.translate(440, 1760); ctx.rotate(-0.1 - 0.35 * drift); ctx.strokeStyle = '#1a1416'; ctx.lineWidth = 46; ellipse(ctx, 0, 0, 420, 300); ctx.stroke(); ctx.strokeStyle = 'rgba(255,170,110,0.25)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 0, 430, 312, 0, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke(); ctx.restore();
    ttHand(ctx, 120, 1640, 0.95, 0.4, -1, RUN.skin, LT_DUSK, { arm: true, armLen: 600, curl: 0.85, back: true });
    const hc = smooth(span(t, 20.2, 20.6)); ttHand(ctx, lerp(760, 470, hc), lerp(1560, 1330, hc), 0.95, lerp(-0.4, -1.2, hc), 1, RUN.skin, LT_DUSK, { arm: true, armLen: 700, curl: lerp(0.85, 0.7, hc), back: true });
    hvAirHunger(ctx, t, 0.15 + 0.5 * air, { x: 330, y: 900 });
    flash(ctx, 0.9 * smooth(span(t, 20.95, 21.176)), '255,246,236');
}, { post: { grade: 'rgba(90,40,60,0.12)' }, name: 'G8 cab' });
// ---------------------------------------------------------------- A1 · 21.176 into his chest: the virus in the blood
// The lungs, breathing (shallow, fast); glowing virus particles ride the blood into the lung vessels on the kicks.
shot(21.176, 22.941, (ctx, lt, t) => {
    const cam = { x: 0, y: -20 + lt * 30, z: 1.0 + lt * 0.12, r: 0 };
    hvLungsM(ctx, t, cam, { flood: 0.05 + 0.08 * lt / 1.765, hr: 120, rate: 5, air: true });
    L(ctx, cam, 1, () => { for (let k = 0; k < 14; k++) { const ph = ((t - 21.176) * 0.5 + hash(k)) % 1, sd = k % 2 ? 1 : -1, x = 540 + sd * (60 + ph * 280 + 30 * Math.sin(k + t * 3)), y = 760 + hash(k * 3) * 600 + Math.sin(ph * 6 + k) * 30;
        hvVirion(ctx, x, y, 9 + 4 * hvPls(HK, t, 0.12), t, k); } });
}, { post: { grade: 'rgba(30,40,100,0.18)' }, name: 'A1 lungs virus' });
// ---------------------------------------------------------------- A2 · 22.941 the air sacs: the vessels begin to leak
shot(22.941, 24.706, (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.06, r: 0 }, u = lt / 1.765;
    hvAlveoliM(ctx, t, cam, { leak: 0.15 + 0.75 * u, fill: 0.08 + 0.3 * u, virus: 0.3 + 0.7 * u });
    hvOxygen(ctx, t, cam, 0.25 * u);
}, { post: { grade: 'rgba(80,20,50,0.14)' }, name: 'A2 alveoli leak' });
// ---------------------------------------------------------------- A3 · 24.706 the sacs fill: the oxygen cannot get in
shot(24.706, 26.471, (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.08 + lt * 0.08, r: 0 }, u = lt / 1.765;
    hvAlveoliM(ctx, t, cam, { leak: 0.9, fill: 0.4 + 0.55 * u, virus: 1 });
    hvOxygen(ctx, t, cam, 0.4 + 0.6 * u);
}, { post: { grade: 'rgba(80,20,50,0.14)' }, name: 'A3 alveoli fill' });
// oxygen: pale blue motes streaming down the bronchiole toward the sacs; once the sacs are full they bounce off the
// fluid surface and drift back (blocked) instead of passing into the red capillaries
function hvOxygen(ctx, t, cam, blocked) {
    L(ctx, cam, 1, () => { for (let k = 0; k < 40; k++) { const ph = (t * 0.45 + hash(k * 5)) % 1, sx = 560 + (hash(k) - 0.5) * 60, tx = [540, 300, 790, 300, 800, 560, 540][k % 7], ty = [960, 760, 760, 1180, 1200, 560, 1420][k % 7];
        let x, y, a = 0.85; if (ph < 0.5) { const u = ph / 0.5; x = lerp(sx, tx, u) + Math.sin(u * 9 + k) * 12; y = lerp(-100, ty - 80, u); }
        else { const u = (ph - 0.5) / 0.5, b = hash(k * 11) < blocked; if (b) { x = tx + (hash(k * 2) - 0.5) * 300 * u; y = ty - 80 - 160 * u + 120 * u * u; a = 0.85 * (1 - u); } else { x = tx + Math.cos(k) * 60 * u; y = ty - 80 + 160 * u; a = 0.85 * (1 - u); } }
        glow(ctx, x, y, 22, '#bfe8ff', a * 0.6); ctx.fillStyle = `rgba(220,245,255,${a})`; ellipse(ctx, x, y, 6, 6); ctx.fill();
        if (k < 8 && blocked > 0.5) { ctx.fillStyle = `rgba(30,60,100,${a})`; ctx.font = '800 16px Inter'; ctx.textAlign = 'center'; ctx.fillText('O₂', x, y - 12); } } });
}
// ---------------------------------------------------------------- A4 · 26.471 he is in the ICU now (the freeze at 27.794)
shot(26.471, 28.235, (ctx, lt, t) => {
    const cam = { x: 0, y: 60, z: 1.04 + lt * 0.05, r: 0 }, kick = hvPls(HK, t, 0.1);
    hvICUClose(ctx, t, cam, RUN_GOWN, Object.assign({}, HB_AIR, { o2: 1, pallor: 0.35, cyan: 0.55, jaw: 0.5 + 0.15 * kick, wide: 0.4, lookX: 0.1, lookY: -0.25, yaw: 0.1, shoulders: 0.5 * kick, o2rate: 8 }), { staff: true, hr: 152, spo2: 71, alarm: 1 });
    hvAirHunger(ctx, t, 0.35, { x: 470, y: 1000 });
}, { post: { grade: 'rgba(20,50,70,0.16)' }, name: 'A4 ICU him' });
