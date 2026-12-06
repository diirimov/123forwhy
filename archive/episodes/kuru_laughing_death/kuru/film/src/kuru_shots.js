// ============================================================================
// KURU — THE LAUGHING DEATH · shot list, part 1: opening (0 – 5.14) and the groove (5.14 – 17.14)
// Every cut lands on a bar or a beat; camera punches on impacts, zoom bumps on kicks, faces jolt on hook notes.
// ============================================================================
'use strict';
const HOOK_STEPS = [0, 2, 3, 5, 6, 8, 9, 10, 11, 12, 14];
const HOOK0 = [0, 1].flatMap(b => HOOK_STEPS.map(s => ST(b, s)));
const S16L = (() => { const L = []; for (let b = 0; b < 39; b++) for (let s = 0; s < 16; s++) L.push(ST(b, s)); return L; })();
const at1 = (ctx, cam, fn) => layer(ctx, cam, 1, fn);
// the "wrong laugh": a grin with frightened eyes, tears, tremor; laugh pulses on the given note list (or 16ths)
function wrongLaugh(t, k = 1, notes = S16L, o = {}) {
    const ac = clamp(accentList(notes, t, { antic: 0.04, decay: 0.08, dip: 0.15, wob: 0 }));
    const ha = Math.abs(Math.sin(t * Math.PI / S16 * 0.5));   // ha-ha-ha on the 8ths
    return Object.assign({ smile: 0.9 * k, open: (0.3 + 0.35 * ha + 0.35 * ac) * k, browUp: 1.15, browKnit: 0.45, wide: 0.55, tear: 0.9, cry: 0.7, tremor: 0.5 + 0.5 * ac, dart: 0.5, twitch: 0.7, sweat: 0.5, lookX: fbm(t * 2, 4) * 0.4 }, o);
}
const L_FIRE = { x: -0.75, key: '#ff9040', k: 1.1, rim: '#8fb4ff', rimK: 0.55, amb: '#18263a' };
const L_FIREr = { x: 0.75, key: '#ff9040', k: 1.1, rim: '#8fb4ff', rimK: 0.55, amb: '#18263a' };
const L_DUSK = { x: 0.6, key: '#ffb070', k: 0.85, rim: '#ffcf90', rimK: 0.7, amb: '#203040' };
const firePulse = t => flick(t, 5) * (1 + 0.15 * kickEnv(t, 0.1));
const withK = (L, t) => Object.assign({}, L, { k: (L.k ?? 1) * firePulse(t) });

// ------------------------------------------------------------------ S1 0.00–1.71  ECU: the laugh that is not a laugh
shot(0, B(1), (ctx, tl, t) => {
    const cam = bcam({ x: 0, y: 0, z: lerp(1.12, 1.0, easeOut(tl / B(1), 2)) }, t, { kick: 0.02, punch: 0.04 });
    hutInterior(ctx, t, cam, { fireX: 80, fireY: 1300, post: false });
    bokeh(ctx, t, 10, 0.4, 7);
    at1(ctx, cam, () => portrait(ctx, 560, 900, 2.55, 'yagi', wrongLaugh(t, 1, HOOK0), withK(L_FIRE, t), t));
    emberRise(ctx, t, 26, 0.6, 3, [0, 900, 500, 1100]);
    fogLayer(ctx, t, 1600, 500, '#3a2a22', 0.3, 20, 6, 1.2);
}, { post: { grade: 'rgba(90,40,20,0.2)', vig: 1 } });

// ------------------------------------------------------------------ S2 1.71–3.43  reverse: frightened villagers pop in on beats
shot(B(1), B(2), (ctx, tl, t) => {
    const u = tl / (B(2) - B(1)), cam = bcam({ x: 0, y: lerp(40, -30, easeInOut(u, 2)), z: lerp(1.08, 1.0, u) + 0.05 * easeIn(span(t, 2.571, B(2)), 2) }, t);
    // village at dusk behind them
    vista(ctx, t, cam, { tod: 'dusk', yOff: -120 });
    village(ctx, t, cam, { tod: 'dusk', huts: [[200, 1560, 1.0, 0.9], [900, 1620, 1.2, 0.8]] });
    // three reaction faces, each arriving on a beat with a push
    const F = [[280, 980, 0.78, 'man', BT(1, 0), { browUp: 0.9, wide: 0.8, open: 0.25, lookX: 0.6, yaw: 0.25 }],
        [800, 900, 0.7, 'elder', BT(1, 1), { browUp: 1.1, wide: 0.5, open: 0.15, lookX: -0.5, yaw: -0.2, clay: 0 }],
        [560, 1240, 0.92, 'girl', BT(1, 2), { browUp: 1.2, wide: 0.9, open: 0.35, lookX: 0.2, tear: 0.6, cry: 0.4 }]];
    F.forEach(([x, y, s, who, t0, e], i) => {
        const a = easeOut(span(t, t0 - 0.02, t0 + 0.12), 3); if (a <= 0) return;
        at1(ctx, cam, () => { ctx.save(); ctx.globalAlpha = a; portrait(ctx, x, y + (1 - a) * 60, s * (0.94 + 0.06 * a), who, Object.assign({ tremor: 0.35 }, e), withK(L_DUSK, t), t + i); ctx.restore(); });
    });
    // her shoulder in the foreground (out of focus, dark)
    layer(ctx, cam, 1.3, () => { ctx.fillStyle = '#0a0604'; ctx.beginPath(); ctx.ellipse(-60, 1900, 520, 420, 0.2, 0, TAU); ctx.fill(); glow(ctx, 300, 1600, 300, '#ff8a3a', 0.25 * firePulse(t)); });
    fgFoliage(ctx, t, { y: 1450, side: 1, c: '#060c08' });
}, { post: { grade: 'rgba(90,50,30,0.18)' }, flash: 0.35 });

// ------------------------------------------------------------------ S3 3.43–5.14  DROP: the whole village, crane up from her by the fire
shot(B(2), B(3), (ctx, tl, t) => {
    const u = tl / (B(3) - B(2));
    const cam = bcam({ x: 0, y: lerp(320, 60, easeOut(u, 2)), z: lerp(1.5, 1.08, easeOut(u, 2.4)) }, t, { punch: 0.09, shake: 26 });
    vista(ctx, t, cam, { tod: 'dusk' });
    village(ctx, t, cam, { tod: 'dusk', huts: [[150, 1540, 0.95, 0.9], [960, 1580, 1.1, 0.8]] });
    at1(ctx, cam, () => {
        campfire(ctx, 610, 1740, 0.75, t, 1, 4);
        const cr = foreCrowd(7, 11), xs = [70, 230, 380, 800, 950, 1070, 690];
        cr.forEach((ch, i) => { const x = xs[i], y = 1690 + (i % 2) * 50 - (i === 6 ? 60 : 0); shadowEll(ctx, x, y, 80, 0.4);
            fig(ctx, ch, tt => scared(tt, per(20 + i), { x, y, s: i === 6 ? 0.55 : 0.64, light: x < 560 ? FIRE_R : FIRE_L, expr: i % 3 ? 'dread' : 'shock', pose: Object.assign(i % 3 === 0 ? ARMS.mouthCover() : i % 3 === 1 ? ARMS.recoil() : ARMS.clutch(), { lookX: x < 560 ? 0.8 : -0.8, yaw: x < 560 ? 0.35 : -0.35 }), shake: 0.8 }), t); });
        // Yagi kneeling by the fire, shaking with laughter
        const lp = tt => { const p = scared(tt, per(9), { x: 470, y: 1850, s: 0.78, light: FIRE_L, expr: 'shock', pose: Object.assign(ARMS.cover(), { kneel: 1, smile: 0.9, mouthOpen: 0.7 + 0.3 * Math.abs(Math.sin(tt * 18)), browIn: 1.6, lidL: 1.3, lidR: 1.3, tear: 1 }), shake: 1.6 }); return p; };
        shadowEll(ctx, 470, 1850, 100, 0.5); fig(ctx, FC.yagi, lp, t);
    });
    layer(ctx, cam, 1.25, () => { ctx.save(); ctx.translate(-200, 0); fgFoliage(ctx, t, { y: 1100, side: -1, c: '#050a06', s: 0.8 }); ctx.restore(); });
    emberRise(ctx, t, 30, 0.7, 5, [300, 900, 500, 900]);
}, { post: { grade: 'rgba(90,50,30,0.16)' }, flash: 0.6, flashCol: '255,200,140' });

// ------------------------------------------------------------------ S4 5.14–6.86  fly through the ranges (layers rush past on kicks)
shot(B(3), B(4), (ctx, tl, t) => {
    const u = tl / BAR;
    // forward flight: each ridge layer scales up and slides down past the camera; kicks give a surge
    const surge = (() => { let s = 0; evsIn('kick', B(3), t + 1e-6).forEach(e => s += 1 - Math.exp(-(t - e.t) / 0.12)); return s; })();
    const fly = u * 0.55 + surge * 0.03;
    skyFill(ctx, 'dusk', -200, 1000); skyGlow(ctx, 720, 560, 900, '#ff9a4a', 0.6);
    ctx.save(); ctx.globalAlpha = 0.35; clouds2(ctx, t, 160, '#e0a070'); ctx.restore();
    const R = [['#5a4e48', '#3e3836', 560], ['#3a3a34', '#2a2c28', 760], ['#26302a', '#18201a', 960], ['#142016', '#0a120c', 1180], ['#0c160e', '#050a06', 1420]];
    R.forEach(([c0, c1, y], i) => {
        const d = 0.25 + i * 0.22, z = 1 + fly * d * 2.2, cy = 600;
        ctx.save(); ctx.translate(W / 2, cy); ctx.scale(z, z); ctx.translate(-W / 2, -cy + fly * d * 380);
        ridge(ctx, y, 360 - i * 40, 11 + i * 12, c0, c1, { trees: i > 1 ? 10 : 0, treeK: 0.6 + i * 0.4, freq: 0.0012 + i * 0.0003, depth: 1400 });
        if (i >= 3) for (let k = 0; k < 8; k++) { const x = -300 + k * 240 + hash(k * 3 + i) * 90; (k % 2 ? pandanus : casuarina)(ctx, x, y + 40 + hash(k + i) * 40, 220 + hash(k * 5 + i) * 160, 300 + k + i * 9, { leaf: c0, trunk: c0 }, t); }
        mist(ctx, t, y + 30, 240, '#d8b898', 0.28, 30 + i * 12, 3 + i, 1.3);
        ctx.restore();
    });
    // birds lift off as we pass
    birds(ctx, t, { n: 9, y0: 520, speed: 120, s: 1.4, col: 'rgba(20,14,10,0.8)', seed: 4 });
    // near mist wipes past
    fogLayer(ctx, t * 3, 1300, 900, '#d8c0a0', 0.25 + 0.15 * kickEnv(t, 0.2), 120, 9, 2.2);
}, { post: { grade: 'rgba(90,60,30,0.15)' } });

// ------------------------------------------------------------------ S5 6.86–8.57  through the forest into the village: trunks whip past on the beats
shot(B(4), B(5), (ctx, tl, t) => {
    const u = tl / BAR;
    const cam = bcam({ x: lerp(-60, 40, u), y: lerp(-60, 0, u), z: lerp(1.25, 1.0, easeOut(u, 2)) }, t, { punch: 0.07 });
    vista(ctx, t, cam, { tod: 'dusk', yOff: -40 });
    village(ctx, t, cam, { tod: 'dusk' });
    at1(ctx, cam, () => {
        // villagers walking home with bilums (planted-feet walkers)
        [[foreCrowd(4, 41)[0], -1, 1680, 0.62, 0], [foreCrowd(4, 41)[1], 1, 1740, 0.7, 0.7], [FC.yagi, -1, 1880, 0.9, 0.3], [foreCrowd(4, 41)[2], 1, 1650, 0.55, 1.1]].forEach(([ch, dir, y, s, off], i) => {
            const X = tt => (dir > 0 ? 0 : 1080) + dir * (tt - B(4) + off) * 240;
            shadowEll(ctx, X(t), y, 60 * s / 0.5, 0.35);
            fig(ctx, ch, tt => walker(tt, per(60 + i), { X, y, s, light: DUSK_L, flip: dir < 0, step: BEAT, pose: { smile: 0.2 } }), t);
        });
        campfire(ctx, 820, 1700, 0.5, t, 0.8, 6);
    });
    // trunks + leaves rushing across the frame on each beat (depth 1.6+)
    const b = Math.floor((t - B(4)) / BEAT), ph = ((t - B(4)) / BEAT) % 1;
    for (let k = 0; k < 2; k++) {
        const bi = b - k, pp = ph + k; if (bi < 0) continue;
        const sx = lerp(bi % 2 ? -400 : 1500, bi % 2 ? 1500 : -400, easeInOut(clamp(pp / 1.2), 2));
        ctx.save(); ctx.fillStyle = '#040805'; ctx.fillRect(sx - 90, -100, 180, 2200);
        bananaLeaf(ctx, sx, 400 + bi * 180 % 900, bi % 2 ? 0.4 : Math.PI - 0.4, 700, '#050b06', rngFrom(bi), 'rgba(120,160,110,0.1)'); ctx.restore();
    }
    fogLayer(ctx, t, 1250, 500, '#c8b098', 0.2, 30, 12, 1.4);
}, { post: { grade: 'rgba(90,60,30,0.15)' }, flash: 0.25 });

// ------------------------------------------------------------------ S6 8.57–10.29  her hands around a bowl begin to tremble; the bowl slips on the tom fill
const BOWL_SLIP = 9.857, BOWL_HIT = B(6);
function bowl(ctx, x, y, s, rot, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const g = ctx.createLinearGradient(-200, 0, 200, 0); g.addColorStop(0, '#6a3a1c'); g.addColorStop(0.4, '#a8642e'); g.addColorStop(1, '#2a160a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-210, -20); ctx.bezierCurveTo(-200, 120, 200, 120, 210, -20); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#140a04'; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = '#3a2010'; ellipse(ctx, 0, -20, 210, 38); ctx.fill(); ctx.stroke();
    if (o.food !== false) { [[-80, -40, '#8a4a7a'], [10, -56, '#a85a8a'], [90, -38, '#7a3a6a'], [-20, -30, '#c8a050']].forEach(([px, py, c]) => { ctx.fillStyle = c; ellipse(ctx, px, py, 62, 32, 0.3); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3; ctx.stroke(); }); }
    ctx.strokeStyle = 'rgba(255,200,130,0.35)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, -20, 200, 32, 0, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
    ctx.restore();
}
shot(B(5), B(6), (ctx, tl, t) => {
    const u = tl / BAR, tr = 0.2 + easeIn(u, 2) * 1.4;   // tremor grows over the bar
    const cam = bcam({ x: 0, y: 0, z: lerp(1.0, 1.12, u) }, t, { kick: 0.015 });
    hutInterior(ctx, t, cam, { fireX: 900, fireY: 1500, post: false });
    bokeh(ctx, t, 12, 0.45, 3);
    const slip = easeIn(span(t, BOWL_SLIP, BOWL_HIT), 2);
    at1(ctx, cam, () => portrait(ctx, 540, 330, 1.45, 'yagi', { browUp: 0.6 + u * 0.7, browKnit: 0.5, lookY: 1, lid: 0.75, tremor: 0.2 + tr * 0.4, open: slip * 0.4, wide: slip * 0.8 }, withK(L_FIREr, t), t));
    at1(ctx, cam, () => {
        const sh = (k, s) => fbm(t * 17 + s, s) * 14 * tr * k;
        const by = 1020 + slip * 1100, br = slip * 0.9 + sh(0.02, 7);
        // hands under the bowl (palms up), they open as it slips
        bigHand(ctx, 250 + sh(1, 1), 1120 + sh(1, 2) + slip * 80, 1.25, -0.35 + slip * 0.5, { curl: 0.5 - slip * 0.4, tremor: tr }, withK(L_FIREr, t), t);
        bowl(ctx, 540 + sh(1, 3) + slip * 60, by + sh(1, 4), 1.35, br, t);
        bigHand(ctx, 830 + sh(1, 5), 1120 + sh(1, 6) + slip * 80, 1.25, Math.PI + 0.35 - slip * 0.5, { curl: 0.5 - slip * 0.4, tremor: tr, side: -1 }, withK(L_FIREr, t), t);
    });
    // tremor shake lines on the strongest kicks
    if (u > 0.5) speedLines(ctx, 540, 1060, 0.12 * kickEnv(t, 0.1) * u, t, '255,200,150', 30);
}, { post: { grade: 'rgba(90,50,30,0.18)' } });

// ------------------------------------------------------------------ S7a 10.29–11.14  the bowl hits the floor: low angle, food scatters
shot(B(6), BT(6, 2), (ctx, tl, t) => {
    const cam = bcam({ x: 0, y: 0, z: 1.05 - 0.05 * easeOut(tl / 0.86, 2) }, t, { punch: 0.12, shake: 34 });
    at1(ctx, cam, () => {
        ctx.fillStyle = '#0a0604'; ctx.fillRect(-300, -300, 1700, 2600);
        hutInterior(ctx, t, { x: 0, y: 300, z: 1 }, { fireX: 900, fireY: 1300, post: false });
        // floor plane seen from ground level
        ctx.fillStyle = vgr(ctx, 1150, 1920, [[0, '#3a2414'], [1, '#120a04']]); ctx.fillRect(-300, 1150, 1700, 1000);
        lightPool(ctx, 700, 1250, 900, '#ff8a3a', 0.5 * firePulse(t));
        // her silhouette above, out of focus
        ctx.save(); ctx.filter = 'blur(10px)'; ctx.fillStyle = '#100804'; ctx.beginPath(); ctx.moveTo(220, -100); ctx.lineTo(520, -100); ctx.lineTo(600, 1100); ctx.lineTo(160, 1100); ctx.closePath(); ctx.fill(); ctx.restore();
        const k = span(tl, 0, 0.5);
        bowl(ctx, 540 + tl * 160, 1330 - Math.abs(Math.sin(k * Math.PI * 2)) * 90 * (1 - k), 1.8, 0.5 + tl * 2.2, t, { food: false });
        // sweet potatoes rolling out
        [[-1, 0.9], [1, 1.2], [1, 0.7], [-1, 1.5]].forEach(([d, sp], i) => { const x = 560 + d * tl * 380 * sp, y = 1360 + i * 30 - Math.abs(Math.sin(tl * 9 + i)) * 50 * Math.exp(-tl * 3);
            ctx.save(); ctx.translate(x, y); ctx.rotate(tl * 8 * d); ctx.fillStyle = ['#8a4a7a', '#a85a8a', '#7a3a6a', '#c8a050'][i]; ellipse(ctx, 0, 0, 56, 30); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); });
        // dust burst
        for (let i = 0; i < 30; i++) { const a = -Math.PI * hash(i * 3.1), r = tl * (200 + hash(i) * 500), x = 540 + Math.cos(a) * r, y = 1360 + Math.sin(a) * r * 0.5;
            ctx.fillStyle = `rgba(190,150,110,${0.5 * Math.exp(-tl * 2.5) * hash(i * 7)})`; ellipse(ctx, x, y, 20 + tl * 60, 10 + tl * 30); ctx.fill(); }
    });
}, { post: { grade: 'rgba(90,50,30,0.18)' }, flash: 0.5, flashCol: '255,210,160' });

// ------------------------------------------------------------------ S7b 11.14–12.00  her face: she looks down at her own shaking hands
shot(BT(6, 2), B(7), (ctx, tl, t) => {
    const cam = bcam({ x: 0, y: 0, z: lerp(1.0, 1.1, tl / 0.86) }, t);
    hutInterior(ctx, t, cam, { fireX: 100, fireY: 1400 });
    bokeh(ctx, t, 8, 0.3, 11);
    at1(ctx, cam, () => {
        portrait(ctx, 560, 860, 1.85, 'yagi', { browUp: 1.2, browKnit: 0.7, wide: 0.7, open: 0.18, lookY: 0.9, lookX: 0.1, tremor: 0.6, tilt: 0.08, sweat: 0.4 }, withK(L_FIRE, t), t);
    });
}, { post: { grade: 'rgba(90,50,30,0.18)' } });

// close-up of trembling knees under the grass skirt
function knees(ctx, t, L) {
    const S = SK.yagi, sh = (k, sd) => fbm(t * 21 + sd, sd) * 16 * k;
    ctx.fillStyle = vgr(ctx, 1500, 1920, [[0, '#3a2414'], [1, '#120a04']]); ctx.fillRect(-200, 1500, 1500, 600);
    lightPool(ctx, 700, 1620, 700, '#ff8a3a', 0.45 * L.k);
    [[-1, 360], [1, 720]].forEach(([sd, x0]) => {
        const kx = x0 + sh(1, sd + 3), ky = 980 + sh(0.6, sd + 7), fx = x0 + sd * 30 + sh(0.4, sd + 9);
        const g = ctx.createLinearGradient(x0 - 140, 0, x0 + 140, 0); g.addColorStop(sd < 0 ? 0 : 1, skinMix(S.skin, L.key, 0.35 * L.k)); g.addColorStop(0.5, S.skin); g.addColorStop(sd < 0 ? 1 : 0, S.dark);
        ctx.fillStyle = g; ctx.strokeStyle = 'rgba(8,3,2,0.85)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x0 - 150, 300); ctx.bezierCurveTo(x0 - 160, 700, kx - 150, 860, kx - 128, ky); ctx.bezierCurveTo(kx - 120, 1150, fx - 90, 1350, fx - 80, 1580);
        ctx.lineTo(fx + 80, 1580); ctx.bezierCurveTo(fx + 90, 1350, kx + 120, 1150, kx + 128, ky); ctx.bezierCurveTo(kx + 150, 860, x0 + 160, 700, x0 + 150, 300); ctx.closePath(); ctx.fill(); ctx.stroke();
        sheen(ctx, kx - sd * 20, ky - 10, 90, 60, L.key, 0.35 * L.k);
        ctx.strokeStyle = 'rgba(10,4,2,0.45)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(kx, ky + 40, 70, 0.3, Math.PI - 0.3); ctx.stroke();
        // foot
        ctx.fillStyle = skinMix(S.skin, S.dark, 0.3); ellipse(ctx, fx + sd * 40, 1600, 150, 54); ctx.fill(); ctx.stroke();
    });
    // grass skirt hem across the top, swaying with the shaking
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 90; i++) { const x = -60 + i * 14, len = 420 + hash(i) * 140, sw = sh(1.2, i % 7) * 1.5;
        ctx.strokeStyle = i % 3 ? '#8a6a36' : '#c8a060'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x, -50); ctx.quadraticCurveTo(x + sw * 0.5, len * 0.5, x + sw, len); ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.restore();
}
// ------------------------------------------------------------------ S8 12.00–13.71  "It began with shaking": a tremor close-up on every beat, then the drums stop on her eyes
shot(B(7), B(8), (ctx, tl, t) => {
    const b = clamp(Math.floor(tl / BEAT), 0, 3), lt = tl - b * BEAT;
    const cam = bcam({ x: 0, y: 0, z: 1.06 - 0.05 * easeOut(lt / BEAT, 2) }, t, { kick: 0.03, punch: 0.05 });
    const L = withK(L_FIRE, t);
    if (b === 0) {        // hands
        hutInterior(ctx, t, cam, { fireX: 200, fireY: 1500 });
        at1(ctx, cam, () => { bigHand(ctx, 180, 900, 1.5, -0.25, { curl: 0.3, tremor: 2.2, spread: 1.2 }, L, t); bigHand(ctx, 900, 1120, 1.5, Math.PI + 0.2, { curl: 0.35, tremor: 2.2, side: -1, spread: 1.2 }, L, t); });
    } else if (b === 1) { // knees (rig legs, close)
        hutInterior(ctx, t, cam, { fireX: 900, fireY: 1600 });
        at1(ctx, cam, () => knees(ctx, t, withK(L_FIREr, t)));
    } else if (b === 2) { // shoulders + back (rig, upper body)
        hutInterior(ctx, t, cam, { fireX: 100, fireY: 1300 });
        at1(ctx, cam, () => fig(ctx, FC.yagi, tt => scared(tt, per(9), { x: 560, y: 3150, s: 3.0, light: FIRE_L, expr: 'terror', pose: Object.assign(ARMS.clutch(), { shL: 0.6 + fbm(tt * 22, 4) * 0.6, shR: 0.6 + fbm(tt * 22, 8) * 0.6, yaw: -0.3, lookX: -0.6 }), shake: 3.2 }), t));
    } else {              // the stop: her eyes, held in silence
        ctx.fillStyle = '#050302'; ctx.fillRect(0, 0, W, H);
        const z = 1 + 0.04 * easeOut(span(t, 13.286, B(8)), 2);
        at1(ctx, { x: 0, y: 0, z }, () => portrait(ctx, 540 + 0, 980 + 32 * 4.2, 4.2, 'yagi', { browUp: 1.3, browKnit: 0.8, wide: 1, open: 0.1, tear: 0.6, cry: 0.5, tremor: t > 13.286 ? 0.15 : 0.6, pupil: 0.55, lookX: 0.05 }, withK(L_FIRE, t), t));
    }
    if (b < 3) cutFlash(ctx, lt, 0.25);
}, { post: { grade: 'rgba(90,50,30,0.18)' } });

// ------------------------------------------------------------------ S9 13.71–15.43  she tries to walk, with a stick; the village watches
shot(B(8), B(9), (ctx, tl, t) => {
    const u = tl / BAR;
    const cam = bcam({ x: lerp(-60, 60, u), y: 60, z: 1.1 }, t);
    vista(ctx, t, cam, { tod: 'dusk', yOff: 40 });
    village(ctx, t, cam, { tod: 'dusk', huts: [[120, 1560, 1.0, 0.8], [1000, 1600, 1.1, 0.7]] });
    at1(ctx, cam, () => {
        // watchers
        foreCrowd(4, 71).forEach((ch, i) => { const x = [40, 220, 880, 1060][i], y = 1680 + (i % 2) * 40; shadowEll(ctx, x, y, 70, 0.35);
            fig(ctx, ch, tt => scared(tt, per(80 + i), { x, y, s: 0.6, light: DUSK_L, expr: 'dread', pose: Object.assign(i % 2 ? ARMS.clutch() : ARMS.mouthCover(), { lookX: x < 540 ? 0.7 : -0.7, yaw: x < 540 ? 0.3 : -0.3 }) }), t); });
        // Yagi: unsteady planted-feet walk with a stick, lurching on the claps
        const X = tt => 400 + (tt - B(8)) * 110;
        shadowEll(ctx, X(t), 1900, 120, 0.45);
        fig(ctx, FC.yagi, tt => { const p = walker(tt, per(9), { X, y: 1900, s: 1.02, light: DUSK_L, step: BEAT * 1.0, bounce: 1.6, pose: { smile: 0.5, mouthOpen: 0.3, browIn: 1.5, lidL: 1.25, lidR: 1.25 } });
            const lurch = clamp(accentList(EVT('clap'), tt, { antic: 0.08, decay: 0.18, dip: 0.3 }));
            p.lean = (p.lean || 0) + 0.12 * lurch + fbm(tt * 3, 7) * 0.08; p.head = (p.head || 0) + fbm(tt * 14, 2) * 0.12; p.chestX = (p.chestX || 0) + fbm(tt * 16, 3) * 10;
            p.armR = arm(150, 150, 1); p.handR = { ...H_GRIP, prop: 'staff', rot: -0.1 }; return p; }, t);
    });
    layer(ctx, cam, 1.3, () => fgFoliage(ctx, t, { y: 1300, side: -1, c: '#050a06', s: 0.8 }));
}, { post: { grade: 'rgba(90,60,30,0.15)' }, flash: 0.3 });

// ------------------------------------------------------------------ S10 15.43–17.14  "Then they lost control": she staggers, arms flail, the fill tips her over
shot(B(9), B(10), (ctx, tl, t) => {
    const u = tl / BAR, fall = easeIn(span(t, 16.714, B(10)), 2);
    const cam = bcam({ x: 0, y: 80 - 20 * fall, z: 1.05 + 0.2 * fall, r: -0.05 * fall }, t, { shake: 26 });
    vista(ctx, t, cam, { tod: 'dusk', yOff: 20 });
    village(ctx, t, cam, { tod: 'dusk', huts: [[220, 1560, 1.0, 0.8], [920, 1600, 1.1, 0.7]] });
    at1(ctx, cam, () => {
        const x0 = 520 + Math.sin(tl * 5) * 40 + fall * 120;
        shadowEll(ctx, x0, 1900, 130, 0.5);
        fig(ctx, FC.yagi, tt => { const lu = (tt - B(9)) / BAR, ff = easeIn(span(tt, 16.714, B(10)), 2);
            const p = scared(tt, per(9), { x: 520 + Math.sin(lu * BAR * 5) * 40 + ff * 120, y: 1900, s: 1.05, light: DUSK_L, expr: 'terror', shake: 2.4,
                pose: { armL: arm(-220 + Math.sin(tt * 9) * 60, -120 + Math.cos(tt * 7) * 90, -1), armR: arm(230 + Math.sin(tt * 8) * 60, -60 + Math.sin(tt * 11) * 90, 1), handL: H_OPEN, handR: H_OPEN, smile: 0.7, mouthOpen: 0.8 } });
            const st = Math.sin(tt * 6.3) * 0.18 * lu; p.footL = [-50 + st * 200, 0]; p.footR = [70 - st * 160, -Math.max(0, Math.sin(tt * 6.3)) * 40];
            p.lean = (p.lean || 0) + Math.sin(tt * 4.4) * 0.14 + ff * 0.3; p.tilt = ff * 1.25; p.y += ff * 40; return p; }, t);
    });
    layer(ctx, cam, 1.3, () => fgFoliage(ctx, t, { y: 1250, side: -1, c: '#050a06', s: 0.8 }));
}, { post: { grade: 'rgba(90,60,30,0.15)' } });

// ------------------------------------------------------------------ S11 17.14–18.86  IMPACT: she hits the ground; her family rushes in
shot(B(10), B(11), (ctx, tl, t) => {
    const cam = bcam({ x: 0, y: 140, z: lerp(1.25, 1.1, easeOut(tl / BAR, 2)) }, t, { punch: 0.12, shake: 40 });
    vista(ctx, t, cam, { tod: 'dusk', yOff: 120 });
    village(ctx, t, cam, { tod: 'dusk', huts: [[150, 1560, 1.0, 0.8], [980, 1600, 1.1, 0.7]] });
    at1(ctx, cam, () => {
        // dust burst
        for (let i = 0; i < 26; i++) { const a = -Math.PI * hash(i * 5.1), r = tl * (240 + hash(i) * 520); ctx.fillStyle = `rgba(180,140,100,${0.45 * Math.exp(-tl * 2) * hash(i * 3)})`; ellipse(ctx, 540 + Math.cos(a) * r, 1780 + Math.sin(a) * r * 0.4, 30 + tl * 70, 14 + tl * 30); ctx.fill(); }
        // husband + daughter + an elder run in and drop to their knees
        [[FC.husband, -1, 1300, 780, 0.85], [FC.girl, 1, -200, 360, 0.72], [FC.elder, 1, -300, 130, 0.8]].forEach(([ch, dir, x0, x1, s], i) => {
            const arrive = B(10) + 0.55 + i * 0.2, X = tt => lerp(x0, x1, easeOut(clamp((tt - B(10)) / (arrive - B(10))), 2));
            shadowEll(ctx, X(t), 1740, 90, 0.4);
            fig(ctx, ch, tt => { const kneel = easeOut(span(tt, arrive - 0.1, arrive + 0.25), 2);
                const p = tt < arrive ? walker(tt, per(90 + i), { X, y: 1740, s, light: DUSK_L, flip: dir < 0, step: BEAT / 2, leanK: 3, pose: Object.assign({}, EXPR.terror) }) : scared(tt, per(90 + i), { x: X(tt), y: 1740, s, light: DUSK_L, expr: 'terror', flip: dir < 0, pose: { kneel, armL: arm(dir * -40 - 160, 60, -1), armR: arm(dir * -40 + 40, 80, 1), handL: H_OPEN, handR: H_OPEN, lookY: 0.8, lookX: -dir * 0.6 } });
                return p; }, t);
        });
        // she lies on her side, still shaking
        shadowEll(ctx, 620, 1840, 300, 0.5);
        fig(ctx, FC.yagi, tt => { const p = scared(tt, per(9), { x: 300, y: 1790, s: 0.95, light: DUSK_L, expr: 'terror', shake: 2.2, pose: { armL: arm(-160, -60, -1), armR: arm(200, -40, 1), handL: H_OPEN, handR: H_OPEN, smile: 0.9, mouthOpen: 0.6 + 0.3 * Math.abs(Math.sin(tt * 20)), tear: 1 } });
            p.tilt = -Math.PI / 2 + 0.06; p.x = 900; p.y = 1830; return p; }, t);
    });
    }, { post: { grade: 'rgba(90,60,30,0.15)' }, flash: 0.55 });
