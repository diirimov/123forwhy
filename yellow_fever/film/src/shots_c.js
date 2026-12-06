// ============================================================================
// SHOTS C — 41.14 to 60 s: the exodus, the dead carts, the empty city, the reveal, the final image.
// ============================================================================
'use strict';
const DUSK = { top: [40, 30, 22], mid: [150, 90, 40], hor: [230, 170, 70] };
// ---------------------------------------------------------------- S25 41.143–42.857: the city flees (dense crowd toward camera)
shot(41.1429, 42.8571, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.12, y: 40 }], [1.71, { z: 1.0, y: 0 }]], tl, t, { hand: 8, punch: 0.06 });
    layer(ctx, c, 1, () => {
        const { vx, vy } = streetCorridor(ctx, t, { lit: 0.9, key: 'd', skyTop: DUSK.top, skyMid: DUSK.mid, skyHor: DUSK.hor, hazeCol: '#e0a050' });
        const items = [], r = rngFrom(251);
        for (let i = 0; i < 22; i++) {
            const lane = (r() - 0.5) * 900, z0 = 0.15 + r() * 0.85, sp = 0.35 + r() * 0.3, z = z0 - ((t - 41.14) * sp) % 1, zz = z < 0.02 ? z + 1 : z;
            const P0 = zPlace(vx, vy, lane, zz, 1.5), ch = townie(260 + i), prop = [PROP.bundle('R'), PROP.bag('L'), PROP.sack('R'), null][i % 4];
            items.push({ y: P0.y, draw: (cx, tt) => fig(cx, ch, tt2 => { const p = walkPose(tt2, { X: () => P0.x, y: P0.y, s: P0.s, dir: lane > 0 ? -1 : 1, run: 1, step: BEAT / 2, ph: r() * 2, stride: 50, lift: 50 }); p.turn = 0.1; p.f = E(i % 3 ? 'fear' : 'terror'); p.prop = prop; p.look = [lane > 0 ? 0.6 : -0.6, 0]; return p; }, tt, LIGHT.dusk, { flat: zz > 0.45, noSecondary: true }) });
        }
        // a loaded cart crossing in the middle distance
        const P1 = zPlace(vx, vy, 0, 0.42, 1.5), dist = (t - 41.14) * 500;
        items.push({ y: P1.y, draw: (cx, tt) => { horse(cx, -200 + dist * P1.s, P1.y, P1.s * 0.95, tt, { col: '#4a2e1a', gallop: 1, rate: 2.6, harness: true }); cart(cx, -200 + dist * P1.s - 190 * P1.s * 0.95, P1.y, P1.s * 0.95, tt, { load: 'goods', dist }); } });
        drawCrowd(ctx, t, items);
        smokeColumn(ctx, vx - 300, vy - 200, t, { seed: 9, s: 1.6, a: 0.35, wind: 50 });
    });
    soft(ctx, 's25', 5, x2 => { puff(x2, 100, 1700, 500, 0.35, '#8a6a40'); puff(x2, 1000, 1800, 500, 0.35, '#8a6a40'); });
    flashIn(ctx, tl, 0.2, '#ffd080', 0.75);
}, { post: { grade: 'rgba(160,60,20,0.14)' } });
title(41.1429, 43.6, ['THE CITY WAS', 'TERRIFIED'], { y: 330, size: 98, spacing: 6 });
// ---------------------------------------------------------------- S26 42.857–44.571: horses and carts race past
shot(42.8571, 44.5714, (ctx, tl, t) => {
    const c = cam([[0, { x: 120, z: 1.04 }], [1.71, { x: -160, z: 1.0 }]], tl, t, { hand: 9, kick: 0.01 });
    layer(ctx, c, 0.2, () => sky(ctx, t, Object.assign({ sx: 200, sy: 420, y1: 980 }, DUSK)));
    layer(ctx, c, 0.45, () => { cobbles(ctx, -900, 1020, 2000, 1700, { seed: 3 }); houseRow(ctx, -900, 9, 1040, t, { seed: 51, h: 600, w: 300, lampK: 1, smokeP: 0.5 }); drawCrowd(ctx, t, row(261, 9, -700, 1700, 1080, 0.4, { each: i => ({ kind: 'run', dir: -1, speed: 260, t0: 42.86, flat: true, light: LIGHT.dusk }) })); fog(ctx, 0.12, '#c08040'); });
    layer(ctx, c, 1, () => {
        cobbles(ctx, -900, 1300, 2000, 2400, { seed: 5, col: '#6a5034' });
        const d1 = (t - 42.86) * 1500;
        horse(ctx, 1500 - d1, 1660, 1.15, t, { dir: -1, col: '#2a1a10', mane: '#0a0604', gallop: 1, rate: 3.4, harness: true });
        cart(ctx, 1500 - d1 + 230 * 1.15, 1660, 1.15, t, { dir: -1, load: 'goods', dist: d1 });
        drawCrowd(ctx, t, [
            { seed: 262, ch: CAST.boy, x: 300, y: 1960, s: 1.2, kind: 'run', dir: -1, speed: 520, t0: 42.86, emo: 'terror' },
            { seed: 263, ch: CAST.vendor, x: 700, y: 1990, s: 1.25, kind: 'run', dir: -1, speed: 480, t0: 42.86, emo: 'fear', prop: PROP.bundle('R') },
        ]);
        for (let i = 0; i < 8; i++) puff(ctx, 1500 - d1 + 500 + i * 70, 1640 - hash(i) * 120, 120 + i * 30, 0.4, '#b89a6a');
    });
    soft(ctx, 's26', 5, x2 => { for (let i = 0; i < 5; i++) puff(x2, ((i * 300 - (t - 42.86) * 2600) % 1800 + 1800) % 1800 - 300, 1900, 300, 0.4, '#9a7a50'); });
    whipIn(ctx, tl, 0.14, -1);
}, { post: { grade: 'rgba(160,60,20,0.12)' } });
cap(43.7, 46.25, ['20,000 people fled —', 'even President Washington.'], ['20,000', 'Washington']);
// ---------------------------------------------------------------- S27 44.571–46.286: the dead cart and its bell; the swarm follows
shot(44.5714, 46.2857, (ctx, tl, t) => {
    const c = cam([[0, { x: 0, z: 1.28, y: 330 }], [1.71, { x: 140, z: 1.36, y: 320 }]], tl, t, { hand: 4 });
    const swirl = span(t, 45.64, 46.29);
    layer(ctx, c, 0.2, () => sky(ctx, t, Object.assign({ sx: 820, sy: 640, y1: 1000 }, { top: [30, 24, 20], mid: [110, 70, 40], hor: [200, 140, 60] })));
    layer(ctx, c, 0.45, () => { cobbles(ctx, -900, 1040, 2000, 1700, { seed: 7, col: '#4a3a2a' }); houseRow(ctx, -700, 8, 1060, t, { seed: 61, h: 620, w: 300, lampK: 0.7, each: (i) => ({ shut: 1, crepe: i % 2 === 0, mark: i % 3 === 0 }) }); fog(ctx, 0.15, '#6a4a2a'); });
    layer(ctx, c, 1, () => {
        cobbles(ctx, -900, 1300, 2000, 2400, { seed: 8, col: '#4a3a2a' });
        const d = (t - 44.57) * 120;
        horse(ctx, 640 + d, 1700, 1.0, t, { col: '#3a3a36', mane: '#141414', gallop: 0, rate: 0.9, harness: true });
        cart(ctx, 640 + d - 200, 1700, 1.0, t, { load: 'coffins', n: 3, dist: d });
        const sh = { tint: 'rgba(20,12,8,0.35)' };
        drawCrowd(ctx, t, [
            { seed: 271, ch: CAST.carter, x: 980 + d, y: 1820, s: 1.1, dir: 1, light: LIGHT.dusk, pf: tt => { const p = walkPose(tt, { X: q => 980 + (q - 44.57) * 120, y: 1820, s: 1.1, dir: 1, step: BEAT * 2, stride: 50 }); p.f = E('stern', { eye: 0.6 }); p.prop = PROP.bell('R'); p.aR = [2.3 + Math.sin(tt * 7) * 0.25, 0.5]; p.hR = 'grip'; p.turn = -0.3; return p; } },
            ...[CAST.mother, CAST.girl, CAST.quaker, CAST.freeW].map((ch, i) => ({ seed: 272 + i, ch, x: 0, y: 1790 + i * 30, s: 0.95, dir: 1, light: LIGHT.dusk, tint: sh.tint, pf: tt => { const p = walkPose(tt, { X: q => 120 - i * 150 + (q - 44.57) * 120, y: 1790 + i * 30, s: 0.95, dir: 1, step: BEAT * 2, stride: 40 }); p.f = E('grief'); p.tears = 1; p.head = [0.25, 0]; p.lean = 0.1; if (i === 0) Object.assign(p, POSE.pray); return p; } })),
        ]);
        swarm(ctx, t, 500 + d + Math.cos(t * 3) * 200 * swirl, 1150 + Math.sin(t * 3) * 120 * swirl, 34, { spread: [260 + swirl * 120, 150], size: 1.3, seed: 71 });
        lantern(ctx, 1000 + d + 60, 1260, t, 1, 4);
    });
    soft(ctx, 's27', 5, x2 => { smokeColumn(x2, 200, 1900, t, { seed: 11, s: 2.4, a: 0.3, col: '#2a2018' }); });
    darkIn(ctx, tl, 0.1);
}, { post: { grade: 'rgba(60,40,60,0.16)', vig: 1 } });
// ---------------------------------------------------------------- S28 46.286–48.0: the haunted, empty street (still moving)
shot(46.2857, 48.0, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.0, y: 0 }], [1.71, { z: 1.12, y: 20 }]], tl, t, { hand: 3 });
    layer(ctx, c, 1, () => {
        const { vx, vy } = streetCorridor(ctx, t, { key: 'shut', lit: 0, each: (i) => ({ shut: 1, lamp: 0, crepe: i % 2 === 0, mark: i % 3 === 1, chimSmoke: false }), skyTop: [36, 34, 22], skyMid: [120, 110, 50], skyHor: [190, 180, 80], hazeCol: '#c8c060', ground: '#4a4434' });
        // loose papers tumbling down the street, a wheel rolling alone, smoke drifting, mosquitoes
        for (let i = 0; i < 9; i++) { const u = ((t * (0.12 + hash(i) * 0.1) + hash(i * 3)) % 1), z = 1 - u, P0 = zPlace(vx, vy, (hash(i * 7) - 0.5) * 900, z, 1); ctx.save(); ctx.translate(P0.x + Math.sin(t * 3 + i) * 30 * P0.s, P0.y - 20 * P0.s - Math.abs(Math.sin(t * 4 + i)) * 60 * P0.s); ctx.rotate(t * (2 + i) + i); ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-26 * P0.s, -18 * P0.s, 52 * P0.s, 36 * P0.s); ctx.restore(); }
        const wz = lerp(0.12, 0.6, span(t, 46.29, 48)), WP = zPlace(vx, vy, 120, wz, 1); wheel(ctx, WP.x, WP.y - 90 * WP.s, 90 * WP.s, -t * 3);
        smokeColumn(ctx, vx + 160, vy - 120, t, { seed: 13, s: 1.2, a: 0.3, wind: 40 });
        swarm(ctx, t, vx, vy + 160, 22, { spread: [260, 120], size: 1, seed: 81 });
    });
    soft(ctx, 's28', 5, x2 => { signBoard(x2, 860, 160, t, { kind: 'apoth', swing: 0.35, f: 1.6 }); });
    whipIn(ctx, tl, 0.1, 1);
}, { post: { yel: 0.75, grade: 'rgba(60,70,30,0.14)' } });
cap(46.4, 48.85, 'The streets fell silent.', ['silent']);
// ---------------------------------------------------------------- S29 48.0–49.714: overhead — the dying city at dusk
shot(48.0, 49.7143, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.15, r: -0.05 }], [1.71, { z: 1.0, r: 0.04 }]], tl, t, { hand: 2 });
    layer(ctx, c, 1, () => { ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-0.12); ctx.translate(-W / 2, -H / 2); overheadCity(ctx, t, { lit: 0.5, smoke: 9, people: 10 }); ctx.restore(); });
    layer(ctx, c, 1.6, () => birds(ctx, t, 8, [-200, 0, 1500, 1800], 91, 3, '#1a140c'));
    grade(ctx, '#3a2a40', 0.3, 'multiply');
    flashIn(ctx, tl, 0.12, '#f0d080', 0.3);
}, { post: { grade: 'rgba(90,60,30,0.16)' } });
cap(48.85, 51.4, ['Nearly 5,000 died.', 'One in ten people.'], ['5,000']);
// ---------------------------------------------------------------- S30 49.714–51.429: the graveyard; the swarm rises out of it
shot(49.7143, 51.4286, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.0, y: 60 }], [1.71, { z: 1.06, y: -100 }]], tl, t, { hand: 3 });
    const rise = span(t, 50.79, 51.43);
    layer(ctx, c, 0.2, () => { sky(ctx, t, { sx: 540, sy: 700, y1: 1000, top: [30, 22, 18], mid: [120, 70, 30], hor: [220, 150, 50] }); });
    layer(ctx, c, 0.4, () => { skyline(ctx, -600, 1000, 0.7, t, { col: '#2a1e16', church: 1300, state: 2300, smoke: 4, smokeCol: '#2a2018' }); });
    layer(ctx, c, 1, () => {
        ctx.fillStyle = vgr(ctx, 980, 2200, [[0, '#2a2216'], [1, '#14100a']]); ctx.fillRect(-500, 980, W + 1000, 1400);
        graves(ctx, t, 1020, { rows: 7, fresh: 0.8 });
        drawCrowd(ctx, t, row(301, 4, 120, 980, 1300, 0.5, { each: () => ({ kind: 'idle', emo: 'grief', light: LIGHT.dusk, tint: 'rgba(10,6,4,0.55)', over: pz(POSE.pray, { head: [0.3, 0] }) }) }));
        // gravedigger
        fig(ctx, CAST.freeM, KF([[49.71, { x: 860, y: 1750, s: 1.1, face: -1, turn: 0.2, lean: 0.4, crouch: 40, aL: [1.2, 0.4], aR: [1.0, 0.6], f: E('stern') }], [50.14, { x: 860, y: 1750, s: 1.1, face: -1, turn: 0.2, lean: 0.1, aL: [0.6, 1.4], aR: [0.4, 1.6], f: E('stern') }], [50.57, { x: 860, y: 1750, s: 1.1, face: -1, turn: 0.2, lean: 0.4, crouch: 40, aL: [1.2, 0.4], aR: [1.0, 0.6], f: E('stern') }], [51.0, { x: 860, y: 1750, s: 1.1, face: -1, turn: 0.2, lean: 0.1, aL: [0.6, 1.4], aR: [0.4, 1.6], f: E('stern') }]]), t, LIGHT.dusk, { slot: 'gd', tint: 'rgba(10,6,4,0.4)' });
        swarm(ctx, t, 540, lerp(1300, 600, span(t, 49.71, 51.43)), 30 + Math.floor(rise * 60), { spread: [360 + rise * 200, 200 + rise * 200], size: 1.3, seed: 101 });
    });
    darkIn(ctx, tl, 0.1);
}, { post: { grade: 'rgba(60,30,40,0.16)' } });
// ---------------------------------------------------------------- S31 51.429–53.143: REVEAL — the colossal mosquito over the city
shot(51.4286, 53.1429, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.2, y: 260 }], [1.71, { z: 1.0, y: -40 }, v => easeOut(v, 2.4)]], tl, t, { hand: 6, punch: 0.06 });
    const up = easeOut(span(t, 51.43, 52.6), 2.2);
    layer(ctx, c, 0.2, () => sky(ctx, t, { sx: 540, sy: 1150, y1: 1450, top: [50, 30, 20], mid: [190, 120, 30], hor: [255, 220, 90] }));
    layer(ctx, c, 0.55, () => {
        glow(ctx, 540, 900, 900, '#ffd060', 0.25 + 0.15 * hit('cannon', t, 0.4), 'screen');
        ctx.save(); ctx.globalAlpha = 0.96; mosquito(ctx, 560, lerp(1700, 760, up), 4.6, t, { beat: 1, ang: -0.18 + Math.sin(t * 1.4) * 0.05, ink: '#000', glowEye: 0.9, eyeCol: '#d8c030' }); ctx.restore();
        grade(ctx, '#2a1a08', 0.0);
    });
    layer(ctx, c, 0.8, () => { skyline(ctx, -700, 1460, 0.95, t, { col: '#140c08', church: 1290, state: 2000, smoke: 5, smokeCol: '#140c08' }); });
    layer(ctx, c, 1, () => { ctx.fillStyle = '#0c0806'; ctx.fillRect(-600, 1440, W + 1200, 1200); for (let i = 0; i < 20; i++) glow(ctx, hash(i) * W, 1480 + hash(i * 3) * 200, 30, '#ffb050', 0.6); drawCrowd(ctx, t, row(311, 6, -100, 1180, 1700, 0.55, { each: i => ({ kind: 'idle', react: [51.6 + i * 0.1, POSE.recoil, 'terror'], light: LIGHT.dusk, tint: 'rgba(6,4,2,0.75)', rim: true, dir: 1 }) })); });
    layer(ctx, c, 1.5, () => birds(ctx, t, 6, [-200, 400, 1500, 900], 311, 2.6, '#0a0806'));
    flashIn(ctx, tl, 0.25, '#fff0b0', 0.9);
}, { post: { yel: 1, grade: 'rgba(160,100,10,0.12)', vig: 1 } });
title(51.4286, 54.1, ['THE KILLER', 'WAS TINY'], { y: 330, size: 112, spacing: 6, c1: '#ffd84a' });
// ---------------------------------------------------------------- S32 53.143–54.857: beat cuts — mosquito / water / eye / city
shot(53.1429, 54.8571, (ctx, tl, t) => {
    const i = Math.min(3, Math.floor(tl / BEAT)), u = tl - i * BEAT, z = 1 + 0.12 * easeOut(u / BEAT, 2);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    if (i === 0) { bokeh(ctx, t, { c0: '#8a6a20', seed: 8 }); mosquito(ctx, 280, 980, 6.0, t, { beat: 1, glowEye: 0.6, eyeCol: '#c8b030' }); }
    else if (i === 1) { ctx.fillStyle = vgr(ctx, 0, H, [[0, '#6a6a2a'], [1, '#1a1a0a']]); ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(255,240,180,0.4)'; ctx.fillRect(0, 300, W, 8); wrigglers(ctx, t, 0, 304, W, 30, { depth: 400, s: 3.2, seed: 5 }); }
    else if (i === 2) { bigEye(ctx, 540, 900, 1.15, t, { sick: 1, open: 0.8, pupil: 0.25, sweat: 1, reflect: true, iris: '#5a6a4a' }); }
    else { sky(ctx, t, { sx: 540, sy: 900, y1: 1200, top: [40, 26, 16], mid: [170, 100, 30], hor: [250, 200, 80] }); skyline(ctx, -300, 1200, 1.1, t, { col: '#140c08', church: 760, smoke: 6, smokeCol: '#140c08' }); ctx.fillStyle = '#0c0806'; ctx.fillRect(0, 1190, W, H); graves(ctx, t, 1260, { rows: 5, seed: 3 }); swarm(ctx, t, 540, 700, 40, { spread: [500, 300], size: 1.6, seed: 5 }); }
    ctx.restore();
    flashIn(ctx, u, 0.08, '#f8e070', 0.7);
}, { post: { yel: 1, vig: 1 } });
// ---------------------------------------------------------------- S33 54.857–56.571: the feeding, macro
shot(54.8571, 56.5714, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.0 }], [1.71, { z: 1.15, x: 40, y: 30 }]], tl, t, { hand: 3 });
    layer(ctx, c, 1, () => {
        skinMacro(ctx, t, { sick: 0.6, welt: [640, 1180, 0.6 + tl * 0.3] });
        mosquito(ctx, 470, 1000, 3.1, t, { legs: 'land', beat: 0, pAng: 0.95, fed: 0.25 + span(tl, 0, 1.6) * 0.75, ang: 0.15 });
        glow(ctx, 330, 1020, 260, '#ff3020', 0.18 * span(tl, 0.4, 1.6));
    });
    whipIn(ctx, tl, 0.1, 1);
}, { post: { yel: 0.9 } });
cap(54.3, 57.5, ['No one suspected', 'the mosquito.'], ['mosquito']);
// ---------------------------------------------------------------- S34 56.571–57.643: the swarm erupts toward the lens
shot(56.5714, 57.6429, (ctx, tl, t) => {
    const k = span(tl, 0, 1.07);
    ctx.fillStyle = vgr(ctx, 0, H, [[0, '#c8a040'], [0.6, '#6a5a20'], [1, '#1a1808']]); ctx.fillRect(0, 0, W, H);
    skyline(ctx, -400, 1250, 0.9, t, { col: '#3a2a14', church: 1050, smoke: 3 });
    ctx.fillStyle = '#2a2810'; ctx.fillRect(0, 1250, W, H);
    const r = rngFrom(131);
    for (let i = 0; i < 70; i++) {
        const a = r() * TAU, d0 = r(), z = ((k * 1.4 + d0) % 1.2), s = 0.15 + z * z * 2.6, x = W / 2 + Math.cos(a) * z * 900, y = 1250 + Math.sin(a) * z * 900 - z * 300;
        mosquito(ctx, x, y, s, t + i, { beat: 1, flip: Math.cos(a) < 0, ang: Math.sin(a) * 0.4 });
    }
    flashIn(ctx, tl, 0.1, '#f0e070', 0.5);
}, { post: { yel: 1, vig: 1 } });
// ---------------------------------------------------------------- S35 57.643–60: the final image — the mosquito and the city it emptied
shot(57.6429, 60.0, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.08 }], [2.36, { z: 1.0, y: -20 }]], tl, t, { hand: 2 });
    const go = span(t, 59.571, 60.0);
    layer(ctx, c, 0.4, () => {
        soft(ctx, 's35', 3, x2 => { sky(x2, t, { sx: 640, sy: 980, y1: 1300, top: [40, 30, 20], mid: [180, 120, 30], hor: [255, 220, 100] }); skyline(x2, -500, 1300, 0.9, t, { col: '#2a1c10', church: 1140, state: 1900, smoke: 6, smokeCol: '#2a1c10' }); x2.fillStyle = '#1a120a'; x2.fillRect(0, 1290, W, H); });
    });
    layer(ctx, c, 1, () => {
        // windowsill + frame, candle stub gone cold
        ctx.fillStyle = lg(ctx, 0, 1660, 0, 1800, [[0, '#6a4a2a'], [1, '#2a1a0c']]); ctx.fillRect(-300, 1660, W + 600, 900); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-300, 1660); ctx.lineTo(W + 300, 1660); ctx.stroke();
        ctx.fillStyle = '#3a2614'; ctx.fillRect(-300, -300, 120, 2400); ctx.fillRect(W + 180 - 120, -300, 240, 2400);
        ctx.fillStyle = 'rgba(255,220,120,0.12)'; ctx.fillRect(-300, 1660, W + 600, 14);
        const mx = 560 + easeIn(go, 2) * 300, my = 1600 - easeIn(go, 2) * 800, ms = 2.1 + easeIn(go, 2) * 6;
        mosquito(ctx, mx, my, ms, t, { legs: go > 0.05 ? 'fly' : 'land', beat: go > 0.02 ? 1 : 0.15 + 0.15 * Math.sin(t * 9), fed: 0.85, glowEye: 0.5, eyeCol: '#d8c030', flip: false, ang: -go * 0.5 });
    });
    darkOut(ctx, tl, 2.357, 0.08);
}, { post: { yel: 1, vig: 1 } });
title(57.6429, 60.3, ['1 IN 10'], { y: 380, size: 190, spacing: 10, sub: 'PHILADELPHIANS DIED · 1793', subSize: 44, c1: '#ffd84a' });
cap(57.7, 60.3, 'All from one tiny mosquito.', ['mosquito']);
