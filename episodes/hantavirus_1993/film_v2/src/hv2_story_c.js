// ============================================================================
// HANTAVIRUS 1993 · V2 · FINAL DROP (49.412 – 63.529) and FINAL HIT (63.529 – 64.779): how it reaches people, what
// it was named, and what it cost; the loop back to the dawn playa.
// 49.412 a man sweeps a dusty shed: a cloud rises on every stroke (kicks)   51.176 he breathes it in
// 52.941 the virus under the microscope; the tube: SIN NOMBRE              54.706 the field team sets traps at dusk
// 56.471 the roadside memorial at sunset                                   58.235 the elder at her door, the hills
// 60.000 wet it down: the safe way to clean (spray, gloves, door open)      61.765 the playa where he fell: wind
// 63.529 the final hit: the dust blows across the lens into the dark that opens frame 0
// ============================================================================
'use strict';
const FAM3 = Object.assign({}, HV.runner, { name: 'rancher', band: 0, seed: 161, hair: 'side', hairCol: '#1a1410', age: 0.4, jawW: 1.1, chin: 1.02, noseW: 1.12, eyeS: 0.94, stubble: 0.3, skin: TT_SKIN.elder, outfit: 'flannel', top: 'tee', teeCol: '#7a2a24' });
// ---------------------------------------------------------------- F1 · 49.412 sweeping the shed
shot(49.412, 51.176, (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.04, r: 0 }, LTS = { x: -0.7, key: '#ffd8a0', amb: '#1a120e', rim: '#ffe0b0', rimK: 1.2, k: 0.9 };
    const strokes = HK.filter(k => k >= 49.412 - 1e-6 && k <= t + 1e-6), dust = clamp(0.2 + strokes.length * 0.18);
    hvShed(ctx, t, cam, { dust });
    // the broom swings on each beat: back on the off-beat, a hard push forward on the kick
    const d = hvSince(HK, t), ph = clamp(d / BM.beat), push = 1 - Math.pow(1 - clamp(ph / 0.3), 2), back = smooth(span(ph, 0.5, 1));
    const sw = push - back;   // +1 forward, 0 back
    const pose = hbPose({ turn: 0.38, sp: 0.26 + 0.06 * sw, ch: 0.06, nk: -0.12, lN: { th: 0.35, kn: 0.4, fa: -0.1 }, lF: { th: -0.3, kn: 0.25 }, aN: { sh: 0.35 + 0.5 * sw, el: 0.4, curl: 0.85 }, aF: { sh: 0.75 + 0.45 * sw, el: 0.55, curl: 0.85 }, ex: { browIn: 0.3, squint: 0.4, jaw: 0.1, lookX: 0.4, lookY: 0.5, yaw: 0.35, pitch: 0.15 },
        hold: (c, AN, AF, J) => { // the broom: the handle runs through both fists down to the head on the floor ahead
            const fx = (AN.W[0] + AF.W[0]) / 2 + 330 + 140 * sw, fy = -J.dy, mx = (AN.W[0] + AF.W[0]) / 2, my = (AN.W[1] + AF.W[1]) / 2, dx = mx - fx, dy = my - fy, L_ = Math.hypot(dx, dy), tx = mx + dx / L_ * 200, ty = my + dy / L_ * 200;
            c.strokeStyle = lg(c, tx, ty, fx, fy, [[0, '#a8804a'], [1, '#6a4a2a']]); c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(tx, ty); c.lineTo(fx, fy - 50); c.stroke();
            c.fillStyle = '#c8a050'; c.beginPath(); c.moveTo(fx - 30, fy - 70); c.lineTo(fx + 40, fy - 70); c.lineTo(fx + 95, fy + 4); c.lineTo(fx - 75, fy + 4); c.closePath(); c.fill(); c.strokeStyle = 'rgba(80,50,20,0.6)'; c.lineWidth = 2; for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(fx - 25 + k * 7, fy - 62); c.lineTo(fx - 64 + k * 18, fy + 2); c.stroke(); } } });
    L(ctx, cam, 1, () => { const F = hbFig(ctx, 330, 1840, 0.9, FAM3, pose, LTS, t);
        // the cloud kicked up by each stroke, rising into the light blades
        for (const k of strokes) { const dd = t - k; if (dd > 1.6) continue; const r = rngFrom(Math.round(k * 100)); for (let q = 0; q < 16; q++) { const px = 760 + r() * 260 + dd * 120 * r(), py = 1740 - dd * (120 + 200 * r()) - r() * 60, rr = (40 + 90 * r()) * (0.6 + dd);
            ctx.fillStyle = rg(ctx, px, py, 1, rr, [[0, `rgba(210,180,140,${0.28 * (1 - dd / 1.6)})`], [1, 'rgba(210,180,140,0)']]); ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2); } } });
}, { post: { grade: 'rgba(60,40,20,0.12)' }, name: 'F1 sweeping' });
// ---------------------------------------------------------------- F2 · 51.176 he breathes it in
// ECU in the light blade: the dust hangs around his face; on each inhale (the beats) the motes stream into his nose
// and mouth; a few of them glow: virus particles riding the dust. A small cough on the clap.
shot(51.176, 52.941, (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.05, r: 0 }, LTS = { x: -0.75, key: '#ffd8a0', amb: '#1a120e', rim: '#ffe0b0', rimK: 1.3, k: 0.9 };
    soft(ctx, 'f2bg', 6, c => hvShed(c, t, cam, { dust: 0.8 }));
    const inh = 0.5 + 0.5 * Math.sin((t - 51.176) / BM.beat * Math.PI), cough = hvPls([52.06], t, 0.12);
    const fx = 540, fy = 860;
    hvFace(ctx, fx, fy, 1.7, FAM3, { breath: inh, jaw: 0.12 + 0.1 * inh + 0.5 * cough, squint: 0.3 + 0.6 * cough, browIn: 0.3 + 0.4 * cough, nostril: inh, lookX: 0.2, lookY: 0.2, yaw: 0.25, sweat: 0.3 }, LTS, t);
    // motes drawn toward the nose (the inhale) and blown out on the cough
    const nx = fx + 30, ny = fy + 70 * 1.7;
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let k = 0; k < 160; k++) { const h1 = hash(k * 1.3), h2 = hash(k * 2.9), a = h1 * TAU, R0 = 120 + 520 * h2, ph = ((t - 51.176) * (0.35 + 0.3 * h1) + h2) % 1, pull = inh * ph;
        const R = R0 * (1 - pull * 0.9) + cough * 300 * h2, x = nx + Math.cos(a) * R, y = ny + Math.sin(a) * R * 0.8 - (1 - pull) * 30, vir = k % 9 === 0;
        if (vir) { glow(ctx, x, y, 26, '#ffcf60', 0.5); ctx.fillStyle = 'rgba(255,220,120,0.95)'; ellipse(ctx, x, y, 5, 5); ctx.fill(); }
        else { ctx.fillStyle = `rgba(255,228,180,${0.35 + 0.45 * hash(k * 5)})`; ellipse(ctx, x, y, 1.5 + 2.5 * h1, 1.5 + 2.5 * h1); ctx.fill(); } }
    ctx.restore();
}, { post: { grade: 'rgba(60,40,20,0.14)' }, name: 'F2 breathe in' });
// ---------------------------------------------------------------- F3 · 52.941 SIN NOMBRE
shot(52.941, 54.706, (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.05, r: 0 }, LTL = { x: 0.6, key: '#e8f6ff', amb: '#14202c', rim: '#bfe4ff', rimK: 1.0, k: 0.95 };
    soft(ctx, 'f3bg', 6, c => hvLab(c, t, cam));
    // the electron-micrograph view (a big round field): grey-green, round virions with a fuzzy spike layer, assembling
    // into view one per kick
    const n = HK.filter(k => k >= 52.941 - 1e-6 && k <= t + 1e-6).length;
    ctx.save(); ctx.beginPath(); ctx.arc(540, 720, 430, 0, TAU); ctx.fillStyle = '#0c1210'; ctx.fill(); ctx.clip();
    ctx.fillStyle = rg(ctx, 540, 720, 40, 430, [[0, '#5a6a5e'], [1, '#1e2a24']]); ctx.fillRect(100, 280, 880, 880);
    const r = rngFrom(8); for (let k = 0; k < 200; k++) { ctx.fillStyle = `rgba(${r() < 0.5 ? '20,30,26' : '160,180,170'},0.2)`; ellipse(ctx, 120 + r() * 840, 300 + r() * 840, 4 + r() * 20, 3 + r() * 12, r() * 3); ctx.fill(); }
    const V = [[540, 700, 90], [330, 560, 70], [760, 540, 74], [380, 900, 80], [720, 920, 66], [560, 440, 58], [230, 760, 54], [860, 760, 60]];
    V.forEach(([x, y, rr], i) => { const a = clamp(n - i + 0.6 + 0 * i); if (i > n + 1) return; const k = clamp((t - 52.941 - i * BM.beat) / 0.25); if (k <= 0) return;
        ctx.save(); ctx.globalAlpha = k; ctx.translate(x + Math.sin(t + i) * 6, y + Math.cos(t * 0.8 + i) * 6);
        for (let q = 0; q < 46; q++) { const aa = q / 46 * TAU; ctx.strokeStyle = 'rgba(200,220,210,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr); ctx.lineTo(Math.cos(aa) * (rr + 12), Math.sin(aa) * (rr + 12)); ctx.stroke(); }
        ctx.fillStyle = rg(ctx, -rr * 0.3, -rr * 0.3, 2, rr, [[0, '#c8d8d0'], [0.7, '#7a8a82'], [1, '#3a4a44']]); ellipse(ctx, 0, 0, rr, rr); ctx.fill(); ctx.strokeStyle = 'rgba(30,40,36,0.6)'; ctx.lineWidth = 6; ellipse(ctx, 0, 0, rr * 0.72, rr * 0.72); ctx.stroke();
        ctx.restore(); });
    ctx.restore(); ctx.strokeStyle = '#1a1e22'; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(540, 720, 440, 0, TAU); ctx.stroke(); ctx.fillStyle = 'rgba(200,220,210,0.8)'; ctx.font = '700 22px Inter'; ctx.textAlign = 'left'; ctx.fillText('100 nm', 700, 1110); ctx.fillRect(700, 1120, 120, 5);
    // a gloved hand raises the sample tube into the light: the label reads SIN NOMBRE
    const up = easeOut(clamp((t - 53.3) / 0.4), 3);
    ctx.save(); ctx.translate(770, lerp(2100, 1560, up)); ctx.rotate(-0.12);
    ctx.fillStyle = 'rgba(220,235,245,0.5)'; ctx.beginPath(); ctx.roundRect(-46, -300, 92, 400, 40); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#c83a2a'; ctx.fillRect(-52, -340, 104, 60); ctx.fillStyle = '#f4f0e6'; ctx.fillRect(-44, -220, 88, 190); ctx.save(); ctx.translate(0, -125); ctx.rotate(-Math.PI / 2); ctx.fillStyle = '#1a1614'; ctx.font = '900 28px Inter'; ctx.textAlign = 'center'; ctx.fillText('SIN NOMBRE', 0, 10); ctx.restore();
    ctx.fillStyle = 'rgba(240,200,140,0.75)'; ctx.fillRect(-40, 20, 80, 70);
    ctx.restore();
    ttHand(ctx, 700, lerp(2200, 1700, up), 1.3, -0.15, 1, { base: '#6a8ac8', dark: '#2a3a6a', light: '#a8c0f0', lip: '#6a8ac8', lipL: '#6a8ac8', gum: '#6a8ac8' }, LTL, { arm: true, armLen: 700, curl: 0.8, back: true });
}, { post: { grade: 'rgba(20,40,50,0.16)' }, name: 'F3 sin nombre' });
// ---------------------------------------------------------------- F4 · 54.706 traps at dusk
shot(54.706, 56.471, (ctx, lt, t) => {
    const T = HV_TOD.dusk, cam = { x: 20 - lt * 30, y: 0, z: 1.0 + lt * 0.02, r: 0 }, LTD = { x: -0.7, key: '#ffa868', amb: '#2a1a30', rim: '#ffb060', rimK: 1.1, k: 0.95 };
    hvLand(ctx, t, cam, { tod: 'dusk', hz: 1100, disc: true, sunX: 200, sunY: 1070, seed: 20, clusters: 10, scatter: 26, devil: false, clear: [250, 1050, 1300] });
    L(ctx, cam, 1, () => {
        // a line of aluminium live-traps in the grass, each with a flag; one scientist kneels setting one, one walks the line
        for (let k = 0; k < 5; k++) { const x = 980 - k * 170, y = 1560 - k * 70, s = 1 - k * 0.12; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); contactShadow(ctx, 0, 0, 90, 0.4); ctx.fillStyle = lg(ctx, -60, 0, 60, 0, [[0, '#8a8e94'], [0.5, '#e8ecf0'], [1, '#6a6e74']]); ctx.fillRect(-70, -50, 140, 50); ctx.strokeStyle = '#4a4e54'; ctx.lineWidth = 2; ctx.strokeRect(-70, -50, 140, 50);
            ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(70, -150); ctx.stroke(); ctx.fillStyle = '#ff6a2a'; ctx.beginPath(); ctx.moveTo(70, -150); ctx.lineTo(120, -138 + Math.sin(t * 6 + k) * 6); ctx.lineTo(70, -122); ctx.fill(); ctx.restore(); }
        hbFig(ctx, 640, 1700, 0.64, Object.assign({}, CDC_B, { seed: 117 }), hbPose({ turn: 0.4, sp: 0.55, nk: 0.2, lN: { th: 1.2, kn: 2.0, fa: 0 }, lF: { th: 0.05, kn: 1.8, fa: 1.4 }, aN: { to: [250, -30], curl: 0.5 }, aF: { to: [200, -40], curl: 0.6 }, ex: { mask: 1, browIn: 0.4, lookX: 0.4, lookY: 0.5, yaw: 0.3 } }), LTD, t);
        hbFigF(ctx, 260 + lt * 60, 1500, 0.5, Object.assign({}, CDC_B, { seed: 121, female: false, skin: TT_SKIN.medic }), tt => hbWalk(tt, { turn: 0.35, over: { ex: { mask: 1, lookX: 0.3, yaw: 0.3 } } }), LTD, t, { lag: 0.05 });
        // a deer mouse watching from under a sage in the foreground
        hvSage(ctx, 140, 1880, 1.6, T, t, 71, { sunL: -1 }); hvMouse(ctx, 260, 1880, 0.7, t, { dir: 1, sniff: true, up: 0.4, Lt: { key: '#ffa868', rim: '#ffc890' } });
    });
}, { post: { grade: 'rgba(90,40,60,0.14)' }, name: 'F4 traps' });
// ---------------------------------------------------------------- F5 · 56.471 the roadside memorial
shot(56.471, 58.235, (ctx, lt, t) => {
    const T = HV_TOD.dusk, cam = { x: 0, y: -20 + lt * 30, z: 1.02 + lt * 0.04, r: 0 }, LTD = { x: -0.7, key: '#ffa868', amb: '#2a1a30', rim: '#ffb060', rimK: 1.1, k: 0.95 };
    soft(ctx, 'f5bg', 4, c => { hvLand(c, t, cam, { tod: 'dusk', hz: 1180, disc: true, sunX: 260, sunY: 1150, seed: 8, clusters: 8, devil: false }); L(c, cam, 0.8, () => hvHighway(c, T, 1300, 1400, false)); });
    L(ctx, cam, 1, () => {
        // a white wooden cross in the red earth, plastic flowers, the race bib and the red headband tied to it
        ctx.save(); ctx.translate(560, 1890); contactShadow(ctx, 60, 0, 260, 0.5);
        ctx.fillStyle = lg(ctx, -30, 0, 30, 0, [[0, '#c8c0b8'], [0.4, '#fff8ee'], [1, '#a8a098']]); ctx.fillRect(-26, -720, 52, 720); ctx.fillRect(-200, -560, 400, 48);
        ctx.strokeStyle = 'rgba(60,40,30,0.4)'; ctx.lineWidth = 2; ctx.strokeRect(-26, -720, 52, 720); ctx.strokeRect(-200, -560, 400, 48);
        // the headband knotted around the crossing, its ends lifting in the wind
        const wv = Math.sin(t * 5) * 10; ctx.fillStyle = '#b0242a'; ctx.fillRect(-32, -200, 64, 40); ctx.beginPath(); ctx.moveTo(28, -186); ctx.quadraticCurveTo(110, -170 + wv, 190, -150 + wv * 1.5); ctx.lineTo(186, -134 + wv * 1.5); ctx.quadraticCurveTo(110, -150 + wv, 28, -166); ctx.fill();
        ctx.save(); ctx.translate(0, -300); ctx.rotate(0.06 + Math.sin(t * 2) * 0.03); ctx.fillStyle = '#f4f0e8'; ctx.fillRect(-110, -70, 220, 160); ctx.fillStyle = '#b0242a'; ctx.fillRect(-110, -70, 220, 34); ctx.fillStyle = '#fff'; ctx.font = '800 20px Inter'; ctx.textAlign = 'center'; ctx.fillText('MAY 1993 10K', 0, -46); ctx.fillStyle = '#1a1614'; ctx.font = '900 90px Inter'; ctx.fillText('214', 0, 60); ctx.restore();
        const r = rngFrom(4); for (let k = 0; k < 14; k++) { const fx = -150 + r() * 300, fy = -20 - r() * 120; ctx.strokeStyle = '#3a6a3a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(fx * 0.3, 0); ctx.lineTo(fx, fy); ctx.stroke(); ctx.fillStyle = ['#e84a5a', '#f2c063', '#ffffff', '#c86ad8'][k % 4]; for (let q = 0; q < 5; q++) { ellipse(ctx, fx + Math.cos(q * 1.26) * 14, fy + Math.sin(q * 1.26) * 14, 10, 7, q); ctx.fill(); } ctx.fillStyle = '#f2c063'; ellipse(ctx, fx, fy, 6, 6); ctx.fill(); }
        ctx.restore();
        for (let k = 0; k < 4; k++) hvTuft(ctx, 120 + k * 280, 1800 + (k % 2) * 60, 1.2, T, t, 80 + k, k % 2 === 0);
    });
    glow(ctx, 260, 1150, 700, '#ffb060', 0.25, 'screen');
}, { post: { grade: 'rgba(90,40,60,0.14)' }, name: 'F5 memorial' });
// ---------------------------------------------------------------- F6 · 58.235 the elder at her door at dusk
shot(58.235, 60.0, (ctx, lt, t) => {
    const T = HV_TOD.dusk, cam = { x: -30 + lt * 30, y: 0, z: 1.0 + lt * 0.03, r: 0 }, LTD = { x: 0.7, key: '#ffa868', amb: '#2a1a30', rim: '#ffb060', rimK: 1.1, k: 0.95 };
    hvLand(ctx, t, cam, { tod: 'dusk', hz: 1140, disc: true, sunX: 880, sunY: 1110, seed: 12, clusters: 8, scatter: 20, devil: false, clear: [100, 900, 1300] });
    L(ctx, cam, 1, () => { hvHogan(ctx, 420, 1520, 1.05, T, t, { sunL: 1, open: 0.8 }); hvJuniper(ctx, 960, 1500, 0.9, T, t, 6, { sunL: 1 });
        // she stands by the door, wrapped in a shawl, looking out to the hills; then turns her head to us on the clap
        const turn = smooth(span(t, 59.1, 59.5));
        hbFig(ctx, 760, 1760, 0.66, ELD_B, hbPose({ turn: lerp(0.55, 0.2, turn), headTurn: lerp(0.6, 0.05, turn), lN: { th: 0.05, kn: 0.05 }, lF: { th: -0.08, kn: 0.08 }, aN: { sh: 0.3, el: 1.6, curl: 0.7 }, aF: { sh: 0.25, el: 1.5, curl: 0.7 }, ex: { grave: 0.8, browIn: 0.4, browUp: 0.3, lookX: lerp(0.6, 0, turn), lookY: 0, jaw: 0.04 } }), LTD, t);
        for (let k = 0; k < 4; k++) hvTuft(ctx, 80 + k * 300, 1840 + (k % 2) * 50, 1.3, T, t, 90 + k, true); });
}, { post: { grade: 'rgba(90,40,60,0.14)' }, name: 'F6 elder dusk' });
// ---------------------------------------------------------------- F7 · 60.0 wet it down
// From inside the shed toward the open door and the bright morning: a woman in gloves and a mask sprays the floor with
// a bleach mix before cleaning (no sweeping); the mist catches the light on each kick; the door stays open.
shot(60.0, 61.765, (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.04, r: 0 }, LTS = { x: -0.6, key: '#fff0d8', amb: '#1a120e', rim: '#fff4e0', rimK: 1.3, k: 0.95 };
    hvShed(ctx, t, cam, { dust: 0.05, sunA: 1.2 });
    L(ctx, cam, 0.8, () => { ctx.fillStyle = rg(ctx, 120, 900, 50, 600, [[0, '#fff8e8'], [1, 'rgba(255,240,210,0)']]); ctx.fillRect(-300, 200, 900, 1400); ctx.fillStyle = '#fff6e0'; ctx.fillRect(-120, 300, 360, 1150); });   // the open door
    const sq = hvPls(HK, t, 0.15);
    hvFace(ctx, 560, 900, 1.25, Object.assign({}, FAM1, { mask: 1, top: 'denim' }), { browIn: 0.3, lookX: 0.4, lookY: 0.45, yaw: 0.3, pitch: 0.15, mask: 1 }, LTS, t);
    // the spray bottle in a yellow-gloved hand; the mist cone on each squeeze
    const G = { base: '#e8c040', dark: '#8a6a10', light: '#fff0a0', lip: '#e8c040', lipL: '#e8c040', gum: '#e8c040' };
    ctx.save(); ctx.translate(820, 1500); ctx.rotate(-0.5); ctx.fillStyle = '#f4f4f0'; ctx.beginPath(); ctx.roundRect(-50, -40, 100, 200, 20); ctx.fill(); ctx.fillStyle = '#3a7ac8'; ctx.fillRect(-36, -110, 72, 74); ctx.fillRect(20, -110, 70, 26); ctx.restore();
    ttHand(ctx, 830, 1560, 0.8, -0.5, 1, G, LTS, { arm: true, armLen: 700, curl: 0.75 - 0.2 * sq, back: true });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let k = 0; k < 90; k++) { const d = hvSince(HK, t), h1 = hash(k), h2 = hash(k * 3), L_ = d * (600 + 400 * h1), a = -2.3 + (h2 - 0.5) * 0.5; if (d > 0.9) continue; const x = 870 + Math.cos(a) * L_ * 0.7 + Math.cos(a) * 60, y = 1400 + Math.sin(a) * -L_ * 0.3 + d * d * 300;
        ctx.fillStyle = `rgba(230,240,255,${0.5 * (1 - d / 0.9)})`; ellipse(ctx, x - L_ * 0.5, y + L_ * 0.4, 2 + 3 * h1, 2 + 3 * h1); ctx.fill(); } ctx.restore();
}, { post: { grade: 'rgba(60,50,30,0.08)' }, name: 'F7 wet it down' });
// the payoff object: his red race headband lying in the sand where he fell, a loose end lifting in the wind,
// slowly drifted over by dust (bury 0..1)
function hvLoneBand(ctx, x, y, s, t, T, bury) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    contactShadow(ctx, 0, 6, 190, 0.45);
    const wv = Math.sin(t * 4.2) * 8 + Math.sin(t * 7.1) * 3;
    // the loop of the band, lying flat (an ellipse in perspective), twisted once
    // the race bib beside it, half under the sand, flat in perspective
    ctx.save(); ctx.translate(-250, 20); ctx.transform(1, 0, -0.5, 0.36, 0, 0); ctx.rotate(-0.12); ctx.fillStyle = '#e8e2d6'; ctx.fillRect(-90, -70, 180, 140); ctx.fillStyle = '#b0242a'; ctx.fillRect(-90, -70, 180, 30);
    ctx.fillStyle = '#1a1614'; ctx.font = '900 80px Inter'; ctx.textAlign = 'center'; ctx.fillText('214', 0, 58); ctx.restore();
    ctx.lineCap = 'round'; ctx.lineWidth = 40; ctx.strokeStyle = '#7a1418'; ctx.beginPath(); ctx.ellipse(0, 0, 150, 34, -0.06, 0.15 * Math.PI, 1.05 * Math.PI); ctx.stroke();
    ctx.lineWidth = 36; ctx.strokeStyle = '#b8262c'; ctx.beginPath(); ctx.ellipse(0, -4, 150, 34, -0.06, 1.05 * Math.PI, 2.15 * Math.PI); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(70,10,14,0.35)'; for (const yy of [-14, 6]) { ctx.beginPath(); ctx.ellipse(0, yy, 150, 34, -0.06, 1.1 * Math.PI, 1.95 * Math.PI); ctx.stroke(); }
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,170,150,0.55)'; ctx.beginPath(); ctx.ellipse(0, -10, 146, 30, -0.06, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(0, -4, 150, 34, -0.06, 1.35 * Math.PI, 1.55 * Math.PI); ctx.stroke();
    // the knot and the two loose tails; one lies, one lifts with the wind
    ctx.fillStyle = '#9a1c22'; ctx.beginPath(); ctx.ellipse(140, 6, 20, 14, 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#b8262c'; ctx.beginPath(); ctx.moveTo(150, 4); ctx.quadraticCurveTo(220, 30, 290, 22); ctx.lineTo(292, 38); ctx.quadraticCurveTo(220, 46, 146, 18); ctx.fill();
    ctx.beginPath(); ctx.moveTo(152, -2); ctx.quadraticCurveTo(220, -20 + wv, 280, -40 + wv * 1.6); ctx.lineTo(286, -26 + wv * 1.6); ctx.quadraticCurveTo(222, -6 + wv, 150, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(40,10,12,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    // dust settling over it: a drift of ground colour from the windward side
    if (bury > 0.01) { ctx.fillStyle = rg(ctx, -60, 10, 1, 260, [[0, col(T.ground, 0.85 * bury)], [0.6, col(T.ground, 0.5 * bury)], [1, col(T.ground, 0)]]); ctx.fillRect(-420, -120, 660, 220); }
    ctx.restore();
}
// ---------------------------------------------------------------- F8 · 61.765 the playa where he fell
// The same lakebed as the opening, at the same dawn: empty now. The wind lifts a dust devil that crosses where he
// knelt; the camera cranes up as it passes; the dust thickens toward the final hit.
shot(61.765, 63.529, (ctx, lt, t) => {
    const T = HV_TOD.dawn, cam = { x: -20 + lt * 30, y: 60 - lt * 80, z: 1.0 + lt * 0.05, r: 0 };
    hvLand(ctx, t, cam, { tod: 'dawn', hz: 1000, sunX: 860, sunY: 985, disc: true, sunA: 0.85, rayK: 0.7, dustN: 120, seed: 1, clear: [200, 900, 1150], devX: lerp(1100, 300, lt / 1.765), devil: true });
    L(ctx, cam, 1, () => { hlDustDevil(ctx, t, lerp(1000, 380, lt / 1.765), 1300, 900, T, 3.2); hvDustBurst(ctx, t, 62.2, 560, 1250, 1.2, T, 20);
        hvLoneBand(ctx, 470, 1640, 1.15, t, T, 0.1 * lt); for (let k = 0; k < 3; k++) hvTuft(ctx, 140 + k * 420, 1760 + (k % 2) * 70, 1.1, T, t, 90 + k, k === 1); });
    glow(ctx, 860, 985, 300, '#fff0d0', 0.3, 'screen');
}, { post: { grade: 'rgba(80,40,90,0.14)' }, name: 'F8 playa empty' });
// ---------------------------------------------------------------- END · 63.529 the final hit, and the loop
shot(63.529, 64.78, (ctx, lt, t) => {
    const T = HV_TOD.dawn, cam = { x: 10, y: -20, z: 1.05 + lt * 0.08, r: 0 }, out = smooth(span(t, 64.0, 64.75));
    hvLand(ctx, t, cam, { tod: 'dawn', hz: 1060, sunX: 840, sunY: 1030, disc: true, dustN: 200, seed: 1, devil: false });
    L(ctx, cam, 1.15, () => hvLoneBand(ctx, 640, 1560, 1.6, t, T, 0.25 + 0.6 * smooth(span(t, 63.6, 64.6))));
    // the dust blows across the lens (right to left), thickening; the light goes down to the darkness frame 0 rises from
    for (let k = 0; k < 40; k++) { const h1 = hash(k * 2.3), px = 1300 - ((t - 63.529) * (900 + 600 * h1) + h1 * 1400) % 2000, py = 200 + hash(k * 4.1) * 1600, rr = 200 + 300 * h1;
        ctx.fillStyle = rg(ctx, px, py, 1, rr, [[0, `rgba(220,180,140,${0.3 + 0.2 * out})`], [1, 'rgba(220,180,140,0)']]); ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
    ctx.fillStyle = `rgba(0,0,0,${0.5 * out})`; ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(80,40,90,0.14)' }, name: 'END loop' });
