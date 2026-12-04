// ============================================================================
// PART B · 19.85 – 37.895 s : the first dancer, the musicians, the dance spreads from village to village.
// Music: the dead queen's waltz (shawm, woodblock 3-3-2, organ) 19.85 – 32.48, then DROP 2.
// ============================================================================
'use strict';

// ---------------------------------------------------------------- the Zoma-style market under the hill, golden hour
function marketSet(ctx, t, c, o = {}) {
    L(ctx, c, 0.25, () => skyMG(ctx, t, o.tod || 'gold', { sunX: o.sunX ?? 860, sunY: 760, nClouds: 5, cseed: 9 }));
    L(ctx, c, 0.45, () => { ridge(ctx, 1080, 190, 13, '#6a3a46'); rova(ctx, 300, 1060, 0.3, t, { lit: 0.2, fog: '#b07a6a', fogK: 0.45 }); ridge(ctx, 1150, 80, 14, '#4a2a34'); });
    L(ctx, c, 0.62, () => { village(ctx, t, 1200, [-60, 120, 820, 1000, 1160], 0.42, { lit: 0.3, fog: '#8a5050', fogK: 0.4, seed: 7 }); figTree(ctx, 640, 1210, 360, t, '#2a2418', 5, '#ffb070'); });
    L(ctx, c, 0.8, () => {
        groundMG(ctx, 1210, 1920, t, { top: '#8a5a38', bot: '#3a1e14', grass: '#5a5228', path: [540, 600] });
        // the white market parasols, stalls of baskets and cloth
        [[60, 1290, 0.75, '#ece2cc'], [260, 1270, 0.65, '#e4d8be'], [800, 1275, 0.68, '#ece2cc'], [1010, 1300, 0.78, '#e4d8be'], [470, 1250, 0.5, '#d8ccb0']].forEach(([x, y, s, cc], i) => {
            parasol(ctx, x, y, s, cc, i + 2);
            ctx.fillStyle = '#4a2a14'; ctx.fillRect(x - 90 * s, y + 30 * s, 180 * s, 60 * s);
            for (let k = 0; k < 4; k++) basketMG(ctx, x - 70 * s + k * 46 * s, y + 30 * s, 0.5 * s, ['#b08a4a', '#c8a060', '#9a6a3a', '#7a1e26'][(k + i) % 4]);
        });
        zebu(ctx, 940, 1390, 0.5, t, -1, 3);
        if (o.mid) o.mid();
    });
    L(ctx, c, 1.0, () => { if (o.front) o.front(); });
}
// the people of the market, still at first, watching (seeds fixed so the same faces return)
const MK = [mg(401, { male: false }), mg(402, { male: true }), mg(403, { male: false, age: 0.7 }), mg(404, { male: true, age: 0.6 }), mg(405, { male: false, age: 0.2 }), mg(406, { male: true, age: 0.3 })];

// Rasoa's pose: trembling -> feet -> arms -> possessed. k = how far the dance has taken her
function rasoaPose(x, y, s, lightL, phase) {
    // the arc on one face: confusion (her own hands won't stop) -> fear -> trance (the wings) -> frenzy
    const fns = {};
    const get = (mode) => fns[mode] || (fns[mode] = {});
    return tt => {
        const ph = phase(tt), key = ph.mode + ph.k.toFixed(2);
        let p;
        if (ph.mode === 'tremble') p = dz(500, { style: 'tremble', x, y, s, light: lightL, k: 0.4 + 0.6 * ph.k, emo: { a: 'confusion', b: 'fear', k: ph.k }, look: undefined,
            after: (q, t2) => { q.lookY = 0.55; q.pitch = (q.pitch || 0) + 0.18 * (1 - ph.k); q.lookX = Math.sin(t2 * 3) * 0.3; } })(tt);   // she stares down at her own hands
        else if (ph.mode === 'wings') p = dz(500, { style: 'wings', x, y, s, light: lightL, k: 0.35 + 0.65 * ph.k, emo: { a: 'fear', b: 'trance', k: ph.k }, turn: false })(tt);
        else p = dz(500, { styles: [[0, 'wings'], [B(13) + BAR * 0.5, 'possessed'], [B(14), 'whirl'], [B(14) + BAR, 'stamp']], x, y, s, light: lightL, k: ph.k, emo: 'frenzy' })(tt);
        return p;
    };
}

// 19.850 – 20.751  the deep bell: in the busy market a young woman stops; her hands shiver
shot(B(11), 20.7507, (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: 120, z: 1.35 }], [0.9, { x: 30, y: 170, z: 1.6 }]], tl, t, { kick: 0.003 });
    marketSet(ctx, t, c, {
        mid: () => {
            // market life keeps going around her: walkers cross, a seller weighs rice
            person(ctx, MK[2], Wk(411, tt => 120 + (tt - 19) * 70, 1520, 0.62, LT.gold, {}), t, { shA: 0.3 });
            person(ctx, MK[3], Wk(412, tt => 1000 - (tt - 19) * 60, 1540, 0.64, LT.gold, { flip: true }), t, { shA: 0.3 });
            crowdField(ctx, t, [{ y: 1450, s: 0.38, n: 14, fogK: 0.25 }], { fog: '#a06a5a', seed: 61, mood: 'still' });
        },
        front: () => {
            // her sister turns to her, worried, and reaches out a hand as the trembling grows
            person(ctx, MK[0], dz(413, { style: 'stand', x: 190, y: 1990, s: 1.2, light: LT.goldL, emo: tt => ({ a: 'confusion', b: 'worry', k: span(tt, 19.9, 20.5) }), look: 0.9,
                after: (q, tt) => { const r = easeInOut(span(tt, 20.1, 20.6), 2); q.yaw = 0.45; q.armR = A(lerp(100, 260, r), lerp(160, 10, r), 1); q.handR = r > 0.5 ? H_OPEN : H_REL; q.lean = 0.04 * r; } }), t);
            person(ctx, MGC.rasoa, rasoaPose(600, 1950, 1.3, LT.gold, tt => ({ mode: 'tremble', k: 0.4 + 0.6 * span(tt, B(11), 20.7) })), t);
            person(ctx, MK[1], dz(414, { style: 'stand', x: 960, y: 2010, s: 1.25, light: LT.gold, flip: true, emo: 'confusion', look: -0.8, after: q => { q.yaw = -0.4; } }), t);
        },
    });
    impactBloom(ctx, t, B(11), '#ffd8a0', 0.18, 0.5);
}, { post: { grade: GRADES.gold } });

// 20.751 – 21.654  insert: her bare feet find the woodblock pattern (3-3-2) in the dust
shot(20.7507, B(12), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: 0, z: 1.0 }], [0.9, { x: -20, y: 0, z: 1.06 }]], tl, t, { kick: 0.004 });
    L(ctx, c, 0.5, () => { fill(ctx, '#5a3420'); ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#7a4a2c'], [0.6, '#5a3420'], [1, '#2a140c']]); ctx.fillRect(-200, -200, 1480, 2400);
        const r = rngFrom(71); for (let i = 0; i < 160; i++) { ctx.fillStyle = `rgba(${r() < 0.5 ? '40,20,10' : '200,150,100'},${0.15 + r() * 0.2})`; ellipse(ctx, r() * 1200 - 60, r() * 2000, 3 + r() * 8, 2 + r() * 4); ctx.fill(); }
        // shadows of the watching crowd fall across the ground
        ctx.fillStyle = 'rgba(20,8,4,0.35)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(120 + i * 290, 300 + (i % 2) * 120, 90, 420, -0.5, 0, TAU); ctx.fill(); } });
    L(ctx, c, 1.0, () => {
        // two bare feet, large: each woodblock hit lands one foot (heel first), dust puffs
        const W8 = evsIn('wood', 20.7, B(12) + 0.01).map(e => e.t);
        const GY = 1120;
        const liftOf = side => { let lift = 0; W8.forEach((te, j) => { if ((j % 2 ? 1 : -1) !== side) return; const d = t - te; if (d > -0.16 && d < 0) lift = Math.max(lift, Math.sin((d + 0.16) / 0.16 * Math.PI / 2)); if (d >= 0 && d < 0.06) lift = Math.max(lift, 0.25 * (1 - d / 0.06)); }); return lift; };
        const foot = (side, X) => {
            const lift = liftOf(side), y = GY - lift * 200, rot = -lift * 0.22 * side;
            ctx.save(); ctx.translate(X, y); ctx.rotate(rot);
            ctx.fillStyle = lg(ctx, -70, 0, 70, 0, [[0, '#5a3420'], [0.5, '#a87048'], [1, '#4a2a18']]); ctx.beginPath(); ctx.moveTo(-56, -900); ctx.lineTo(56, -900); ctx.quadraticCurveTo(66, -500, 50, -40); ctx.lineTo(-50, -40); ctx.quadraticCurveTo(-60, -500, -56, -900); ctx.closePath(); ctx.fill(); ctx.strokeStyle = MGP.ink; ctx.lineWidth = 4; ctx.stroke();
            ctx.fillStyle = lg(ctx, 0, -60, 0, 60, [[0, '#c08860'], [1, '#6a3e24']]); ctx.beginPath(); ctx.moveTo(-62, -60); ctx.quadraticCurveTo(-100, 40, -56, 58); ctx.lineTo(side * 30 + 110, 60); ctx.quadraticCurveTo(side * 26 + 150, 40, side * 16 + 116, 4); ctx.quadraticCurveTo(56, -36, 48, -66); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#e2b450'; for (let k = -3; k <= 3; k++) { ellipse(ctx, k * 17, -100 + Math.abs(k) * 2, 9, 9); ctx.fill(); }
            ctx.restore();
            if (lift < 0.05) { const te = lastEv('wood', t); if (t - te < 0.3 && te > 20.7) smokeMG(ctx, t, X + side * 30, GY + 30, 260 * (0.5 + (t - te)), 80, 0.5 * (1 - (t - te) / 0.3), Math.floor(te * 10), '#c8946a'); }
        };
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, 540, GY + 60, 380, 40); ctx.fill();
        foot(-1, 400); foot(1, 690);
        // the dark-red dress swings over both knees, its hem flicks with each step
        const sw = Math.sin(t / BEAT * Math.PI) * 30 + (liftOf(1) - liftOf(-1)) * 40;
        ctx.fillStyle = lg(ctx, 0, -200, 0, 560, [[0, '#4a0c14'], [1, '#8a2230']]); ctx.beginPath(); ctx.moveTo(150, -300); ctx.lineTo(930, -300); ctx.quadraticCurveTo(960 + sw, 300, 900 + sw, 540);
        for (let k = 0; k <= 10; k++) ctx.quadraticCurveTo(900 + sw - k * 70 - 35, 600 + (k % 2) * 20 + Math.sin(t * 8 + k) * 8, 900 + sw - (k + 1) * 70 + sw * 0.1 * k / 10, 540 + (k % 2 ? 0 : 20));
        ctx.quadraticCurveTo(120 + sw, 300, 150, -300); ctx.closePath(); ctx.fill(); ctx.strokeStyle = MGP.ink; ctx.lineWidth = 4; ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 6; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(240 + k * 120, -300); ctx.quadraticCurveTo(250 + k * 120 + sw, 200, 220 + k * 125 + sw, 560); ctx.stroke(); }
        ctx.strokeStyle = '#e2b450'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(130 + sw, 520); ctx.quadraticCurveTo(540 + sw, 580, 920 + sw, 520); ctx.stroke();
    });
}, { post: { grade: GRADES.gold } });

// 21.654 – 23.459  the arms rise like wings; the market turns to stare
shot(B(12), B(13), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: 170, z: 1.6 }], [B(1), { x: 0, y: 110, z: 1.35 }]], tl, t, { kick: 0.004 });
    const rise = easeInOut(span(t, B(12), B(12) + 0.9), 2);
    marketSet(ctx, t, c, {
        mid: () => crowdField(ctx, t, [{ y: 1440, s: 0.4, n: 16, fogK: 0.22 }, { y: 1530, s: 0.48, n: 12, fogK: 0.1 }], { fog: '#a06a5a', seed: 62, mood: 'still' }),
        front: () => {
            // the watchers lean away, one covers her mouth on the recorder's echo (23.01 s)
            person(ctx, MK[4], dz(421, { style: 'stand', x: 140, y: 1960, s: 1.15, light: LT.goldL, emo: tt => tt > 23.0 ? 'terror' : 'fear', look: 0.9,
                after: (q, tt) => { const r = easeOut(span(tt, 22.95, 23.15), 2); q.yaw = 0.5; q.lean = -0.06; q.armR = A(lerp(100, 30, r), lerp(165, -150, r), 1); q.handR = r > 0.5 ? H_OPEN : H_REL; } }), t);
            person(ctx, MK[5], dz(422, { style: 'stand', x: 940, y: 1980, s: 1.2, light: LT.gold, flip: true, emo: { a: 'anger', b: 'fear', k: 0.5 }, look: -0.9,
                after: (q, tt) => { q.yaw = -0.5; q.lean = 0.05; const r = easeInOut(span(tt, 22.2, 22.6), 2); q.armL = A(lerp(-100, -230, r), lerp(165, -40, r), -1); q.handL = r > 0.5 ? H_POINT : H_REL; } }), t);
            person(ctx, MGC.rasoa, rasoaPose(560, 1930, 1.35, LT.gold, tt => ({ mode: 'wings', k: rise })), t);
        },
    });
    // the lamba lifting throws dust motes up into the sun
    airMotes(ctx, t, 60, '#ffe0a0', 0.7 * rise, 31, [200, 700, 700, 900], 0.6);
}, { post: { grade: GRADES.gold } });
// 22.557 – 22.900  reaction close-up (one woodblock group) — overlaid as its own shot
shot(22.5571, 22.9003, (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: 340, z: 2.4 }], [0.34, { x: 0, y: 340, z: 2.5 }]], tl, t, { kick: 0 });
    marketSet(ctx, t, c, { front: () => person(ctx, MK[2], tt => { const p = P_({ x: 540, y: 1980, s: 1.0, yaw: -0.25, pitch: -0.05, browIn: 0.9, browOut: 0.8, lidL: 1.35, lidR: 1.35, lookX: -0.6, mouthOpen: 0.25, armL: arm(-40, 60, -1), armR: arm(40, 60, 1), handL: H_REL, handR: H_REL, light: LT.gold }); return life(p, tt, pers(431), {}); }, t, { shadow: false }) });
}, { post: { grade: GRADES.gold } });
// re-open the arms shot after the insert
shot(22.9003, B(13), (ctx, tl, t) => findShotAt(B(12)).fn(ctx, t - B(12), t), { post: { grade: GRADES.gold } });

// 23.459 – 25.263  the deep bell: others catch it, one after another, in a wave across the market
shot(B(13), B(14), (ctx, tl, t) => {
    const c = cam([[0, { x: -40, y: 90, z: 1.25 }], [B(1), { x: 40, y: 40, z: 1.12 }]], tl, t, { kick: 0.005 });
    // each joins on a woodblock hit, left to right
    const W8 = evsIn('wood', B(13) - 0.01, B(14)).map(e => e.t);
    const joinK = i => clamp((t - (W8[Math.min(i, W8.length - 1)] || B(13))) / 0.5);
    marketSet(ctx, t, c, {
        mid: () => crowdField(ctx, t, [{ y: 1440, s: 0.4, n: 18, fogK: 0.22, k: 0.3 + 0.6 * span(t, B(13), B(14)) }, { y: 1520, s: 0.48, n: 14, fogK: 0.12, k: 0.5 * span(t, B(13) + 0.5, B(14)) }], { fog: '#a06a5a', seed: 63 }),
        front: () => {
            const xs = [90, 300, 540, 780, 990], ys = [1880, 1960, 1900, 1970, 1890];
            [MK[0], MK[1], MGC.rasoa, MK[4], MK[5]].forEach((ch, i) => {
                if (ch === MGC.rasoa) { person(ctx, ch, rasoaPose(xs[i], ys[i], 1.05, LT.gold, () => ({ mode: 'free', k: 1 })), t); return; }
                const j = [0, 1, -1, 2, 3][i] * 2 + 1, k = joinK(j);
                const tj = W8[Math.min(j, W8.length - 1)] || B(13), st = ['tremble', 'wings', 'stamp', 'possessed'][i % 4];
                person(ctx, ch, dz(440 + i, { styles: [[0, 'stand'], [tj, 'tremble'], [tj + 0.45, st]], blend: 0.25, x: xs[i], y: ys[i], s: 1.0, light: LT.gold, flip: i > 2, k: 0.4 + 0.6 * k,
                    emo: tt => tt < tj ? 'fear' : tt < tj + 0.45 ? 'terror' : { a: 'trance', b: 'frenzy', k: clamp((tt - tj - 0.45) / 1.2) },
                    look: t < tj ? (i > 2 ? -0.8 : 0.8) : undefined }), t);
            });
        },
    });
}, { post: { grade: GRADES.gold } });

// ---------------------------------------------------------------- 25.263 – 28.872  the musicians, close (one insert per half bar)
function musInsert(ctx, t, ch, move, seed, o = {}) {
    const P0 = pers(seed, { moveset: 'possess' });
    // behind each musician: the village at dusk, a fire, the circle of dancers they play for
    L(ctx, o.cam, 0.3, () => { skyMG(ctx, t, 'dusk', { sunX: 300, sunY: 980, nClouds: 4, cseed: seed }); ridge(ctx, 1050, 120, seed, '#3a1a26'); });
    L(ctx, o.cam, 0.45, () => { village(ctx, t, 1180, [-40, 160, 380, 700, 920, 1120], 0.5, { lit: 0.9, fog: '#3a1a20', fogK: 0.3, seed: seed });
        groundMG(ctx, 1170, 1920, t, { top: '#4a2416', bot: '#1a0a06', n: 0 }); glow(ctx, o.gx ?? 300, 1250, 700, o.glowC || '#ff9a40', 0.45 * flick(t, seed));
        crowdTorches(ctx, t, 6, 1180, 0.5, { seed: seed + 1 });
        crowdField(ctx, t, [{ y: 1260, s: 0.32, n: 18, fogK: 0.35, light: 0.6 }, { y: 1380, s: 0.42, n: 12, fogK: 0.15, light: 0.7 }], { fog: '#3a1a20', seed: seed + 3 });
        smokeMG(ctx, t, 540, 1000, 1200, 800, 0.25, seed, '#8a5a4a'); });
    L(ctx, o.cam, 1.0, () => person(ctx, ch, tt => { const p = dancer(tt, P0, { x: o.x ?? 540, y: o.y ?? 1950, s: o.s ?? 1.0, light: LT.torch, move, k: 0.5, grooveK: 0.3 }); if (o.over) Object.assign(p, o.over); return p; }, t, { shadow: false }));
}
// 25.263 the hazolahy drum, hands strike on kick and tabor
shot(B(14), HB(14, 1), (ctx, tl, t) => musInsert(ctx, t, MUS.drum, 'hazo', 601, { cam: cam([[0, { x: 0, y: 380, z: 1.9 }], [0.9, { x: 0, y: 395, z: 2.0 }]], tl, t, { kick: 0.008 }), x: 540, y: 1700 }), { post: { grade: GRADES.torch } });
// 26.165 the sodina: fingers lift on the recorder notes (the tom roll at 26.6 shakes the light)
shot(HB(14, 1), B(15), (ctx, tl, t) => musInsert(ctx, t, MUS.sodina, 'sodina', 602, { cam: cam([[0, { x: -40, y: 431, z: 2.2 }], [0.9, { x: -30, y: 436, z: 2.32 }]], tl, t, {}), x: 480, y: 2000, gx: 800, glowC: '#ffb060' }), { post: { grade: GRADES.torch } });
// 27.068 the deep bell — the valiha, plucked on the lute notes
shot(B(15), HB(15, 1), (ctx, tl, t) => musInsert(ctx, t, MUS.valiha, 'valiha', 603, { cam: cam([[0, { x: 20, y: 465, z: 1.8 }], [0.9, { x: 30, y: 472, z: 1.88 }]], tl, t, {}), x: 560, y: 1960, glowC: '#ffd08a', bg: '#1e1418' }), { post: { grade: GRADES.torch } });
// 27.970 the kaiamba rattle on the shaker 16ths
shot(HB(15, 1), B(16), (ctx, tl, t) => musInsert(ctx, t, MUS.rattle, 'kaiamba', 604, { cam: cam([[0, { x: 0, y: 425, z: 2.2 }], [0.9, { x: 0, y: 430, z: 2.3 }]], tl, t, { kick: 0.006 }), x: 540, y: 1950, gx: 760 }), { post: { grade: GRADES.torch } });

// 28.872 – 30.677  wide: the ring of musicians, the dancers turning inside it, dusk
function ringCrowd(ctx, t, cx, cy, rx, ry, n, s, dir, seed, o = {}) {
    // figures on an ellipse (far side first), the ring turning: each figure is a one-dancer crowdField row
    const items = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + dir * t * (o.speed ?? 0.35); items.push({ a, x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, i }); }
    items.sort((p, q) => p.y - q.y);
    items.forEach(it => { const d = (it.y - (cy - ry)) / (2 * ry), sc = s * (0.78 + 0.32 * d);
        crowdField(ctx, t, [{ y: it.y, s: sc, n: 1, x0: it.x, x1: it.x, fogK: (1 - d) * (o.fogK ?? 0.3), light: o.light ?? 0.6, jit: 0 }], { seed: seed + it.i, fog: o.fog || '#2a1020', k: o.k ?? 1 });
        if (o.mid && it.i === 0) o.mid(); });
}
shot(B(16), B(17), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: 160, z: 1.3 }], [B(1), { x: 0, y: 80, z: 1.12 }]], tl, t, {});
    L(ctx, c, 0.25, () => skyMG(ctx, t, 'dusk', { sunX: 200, sunY: 1050, nClouds: 5, cseed: 12 }));
    L(ctx, c, 0.5, () => { ridge(ctx, 1150, 220, 15, '#3a1630'); village(ctx, t, 1200, [80, 260, 860, 1040], 0.4, { lit: 0.6, fog: '#3a1630', fogK: 0.4, seed: 9 }); });
    L(ctx, c, 0.8, () => {
        groundMG(ctx, 1230, 1920, t, { top: '#4a2026', bot: '#1a080c', grass: '#2a2a1a' });
        torchPole(ctx, 130, 1420, 300, t, 0.9, 3); torchPole(ctx, 950, 1430, 300, t, 0.9, 6);
        ringCrowd(ctx, t, 540, 1460, 400, 90, 18, 0.42, 1, 700, { light: 0.6, fog: '#3a1630' });
        firePit(ctx, 540, 1470, 1.0, t, 1.0, 2); glow(ctx, 540, 1430, 400, '#ff8a30', 0.45 * flick(t, 4));
    });
    L(ctx, c, 1.0, () => {
        // the musicians in the foreground, seated / standing on the ring's near edge
        person(ctx, MUS.drum, D(611, 160, 1900, 0.82, LT.torchR, { move: 'hazo', k: 0.5 }), t);
        person(ctx, MUS.sodina, D(612, 380, 1950, 0.85, LT.torchR, { move: 'sodina', k: 0.5 }), t);
        person(ctx, MUS.valiha, D(613, 700, 1950, 0.85, LT.torch, { move: 'valiha', k: 0.5 }), t);
        person(ctx, MUS.rattle, D(614, 920, 1900, 0.82, LT.torch, { move: 'kaiamba', k: 0.5 }), t);
    });
}, { post: { grade: GRADES.blood } });

// ---------------------------------------------------------------- 30.677 – 32.481  the dance travels: whip-pans between villages on the build
function villageDance(ctx, t, c, o) {
    L(ctx, c, 0.25, () => skyMG(ctx, t, o.tod, { sunX: o.sunX, sunY: o.sunY, moonX: o.moonX, moonY: 300, moonR: 56, nClouds: 4, cseed: o.seed }));
    L(ctx, c, 0.5, () => { ridge(ctx, 1150, 200, o.seed, o.ridge); if (o.terr) terraces(ctx, -200, 1280, 1180, 1300, 4, t, { sky: o.sky || '#7a4a6a', soil: '#2a1a14', edge: '#4a3020' }); });
    L(ctx, c, 0.7, () => village(ctx, t, 1310, o.houses, 0.55, { lit: o.lit ?? 0.7, fog: o.fog, fogK: 0.25, seed: o.seed }));
    L(ctx, c, 0.85, () => { groundMG(ctx, 1320, 1920, t, { top: o.g0, bot: o.g1 }); crowdField(ctx, t, [{ y: 1420, s: 0.42, n: 22, fogK: 0.2, light: o.cl ?? 0.4 }, { y: 1540, s: 0.52, n: 16, light: o.cl ?? 0.4 }], { fog: o.fog, seed: o.seed }); if (o.torches) crowdTorches(ctx, t, 6, 1380, 0.6, { seed: o.seed }); });
    L(ctx, c, 1.0, () => { crowdField(ctx, t, [{ y: 1760, s: 0.72, n: 8, light: o.cl ?? 0.5 }], { seed: o.seed + 5 }); (o.leads || []).forEach(f => person(ctx, f.ch, f.pose, t)); });
}
const VILLAGES = [
    { tod: 'dusk', sunX: 900, sunY: 1080, seed: 21, ridge: '#4a1a34', houses: [60, 250, 800, 1000], fog: '#4a2034', g0: '#5a2a26', g1: '#1e0c0c', terr: true, sky: '#8a4a5a' },
    { tod: 'night', moonX: 820, seed: 22, ridge: '#1e1638', houses: [100, 300, 760, 960], fog: '#1e1638', g0: '#2a1a22', g1: '#0e080c', torches: true, cl: 0.7 },
    { tod: 'blood', moonX: 260, seed: 23, ridge: '#2a0c18', houses: [40, 220, 860, 1060], fog: '#3a1020', g0: '#3a1418', g1: '#12060a', torches: true, cl: 0.7, terr: true, sky: '#6a2a3a' },
];
[[B(17), 31.5789, 0], [31.5789, 32.0301, 1], [32.0301, B(18), 2]].forEach(([a, b, vi], n) => shot(a, b, (ctx, tl, t) => {
    const V0 = VILLAGES[vi], dir = n % 2 ? -1 : 1;
    const c = cam([[0, { x: -dir * 80, y: -40, z: 1.08 + n * 0.04 }], [b - a, { x: dir * 80, y: -60, z: 1.14 + n * 0.06 }]], tl, t, { kick: 0.006 });
    villageDance(ctx, t, c, Object.assign({}, V0, { leads: [
        { ch: mg(720 + n * 3, { male: false }), pose: D(720 + n * 3, 250, 1960, 1.0, vi === 0 ? LT.dusk : LT.torch, { moveset: 'possess', k: 0.8 + n * 0.1 }) },
        { ch: mg(721 + n * 3, { male: true }), pose: D(721 + n * 3, 820, 1990, 1.05, vi === 0 ? LT.dusk : LT.torchR, { move: 'stamp', k: 0.9 }) },
    ] }));
    whipIn(ctx, tl, 0.1, dir);
}, { post: { grade: [GRADES.blood, GRADES.night, GRADES.blood][vi] } }));

// ---------------------------------------------------------------- 32.481 – 34.286  DROP 2: a street packed with hundreds, crane down from the roofs
shot(B(18), B(19), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: -620, z: 1.25 }], [1.1, { x: 0, y: -60, z: 1.0 }, u => easeOut(u, 3)], [B(1), { x: 0, y: -40, z: 1.04 }]], tl, t, { punch: 0.025 });
    L(ctx, c, 0.2, () => skyMG(ctx, t, 'night', { moonX: 540, moonY: 360, moonR: 80, nClouds: 6, cseed: 17 }));
    L(ctx, c, 0.45, () => { ridge(ctx, 1040, 160, 19, '#1c1434'); rova(ctx, 540, 1000, 0.32, t, { lit: 0.8, fog: '#261c44', fogK: 0.45 }); });
    L(ctx, c, 0.65, () => {
        // the street: two rows of tall houses running into depth
        [[-1, 0], [1, 0]].forEach(([sd]) => { for (let k = 4; k >= 0; k--) { const s = 0.35 + k * 0.1, x = 540 + sd * (170 + k * 90), y = 1160 + k * 70; merinaHouse(ctx, x, y, s, { t, seed: 40 + k * 2 + (sd > 0), side: -sd, lit: 1, fog: '#22183c', fogK: 0.3 - k * 0.05, rich: k % 2 === 0 }); } });
        crowdTorches(ctx, t, 7, 1170, 0.5, { seed: 23, x0: 300, x1: 780 });
        groundMG(ctx, 1200, 1920, t, { top: '#2a1a22', bot: '#120a10', n: 0 });
        crowdField(ctx, t, [{ y: 1240, s: 0.26, n: 30, x0: 260, x1: 820, fogK: 0.45, light: 0.5 }, { y: 1300, s: 0.32, n: 30, x0: 180, x1: 900, fogK: 0.32, light: 0.55 }, { y: 1380, s: 0.4, n: 26, x0: 60, x1: 1020, fogK: 0.2, light: 0.6 }], { fog: '#1e1634', seed: 81 });
    });
    L(ctx, c, 0.9, () => { crowdField(ctx, t, [{ y: 1520, s: 0.52, n: 20, fogK: 0.08, light: 0.65 }, { y: 1680, s: 0.66, n: 14, light: 0.7 }], { fog: '#1e1634', seed: 82 }); crowdTorches(ctx, t, 6, 1450, 0.8, { seed: 24 }); });
    L(ctx, c, 1.1, () => {
        crowdField(ctx, t, [{ y: 1900, s: 0.9, n: 7, light: 0.8 }], { seed: 83 });
        person(ctx, mg(731, { male: false }), D(731, 230, 2080, 1.25, LT.torch, { move: 'wings', k: 1 }), t);
        person(ctx, mg(732, { male: true }), D(732, 860, 2100, 1.25, LT.torchR, { move: 'stamp', k: 1 }), t);
    });
    impactBloom(ctx, t, B(18), '#c8b0ff', 0.3, 0.5);
    airMotes(ctx, t, 70, '#ffb060', 0.6, 9, [0, 700, W, 1200]);
}, { post: { grade: GRADES.night } });

// 34.286 – 36.090  high angle: rings of dancers turning in opposite directions around a great fire
shot(B(19), B(20), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: 0, z: 1.12, r: -0.04 }], [B(1), { x: 0, y: 0, z: 1.2, r: 0.04 }]], tl, t, { kick: 0.004 });
    L(ctx, c, 0.6, () => { fill(ctx, '#140a10'); ctx.fillStyle = rg(ctx, 540, 1000, 0, 1100, [[0, '#5a2a1a'], [0.5, '#2a1414'], [1, '#0c0608']]); ctx.fillRect(-400, -400, 1880, 2800);
        // house roofs at the corners (seen from above), smoke
        [[60, 260], [1020, 300], [80, 1760], [1000, 1720]].forEach(([x, y], i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(i * 0.7); ctx.fillStyle = '#3a2a1a'; ctx.fillRect(-170, -110, 340, 220); ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-170, 0); ctx.lineTo(170, 0); ctx.stroke(); for (let k = -160; k < 170; k += 24) { ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(k, -110); ctx.lineTo(k, 110); ctx.stroke(); } ctx.restore(); });
    });
    L(ctx, c, 1.0, () => {
        ringCrowd(ctx, t, 540, 1080, 470, 330, 30, 0.38, 1, 800, { speed: 0.3, light: 0.4, fogK: 0.2 });
        ringCrowd(ctx, t, 540, 1050, 300, 210, 20, 0.36, -1, 850, { speed: 0.5, light: 0.7, fogK: 0.1 });
        firePit(ctx, 540, 1000, 1.8, t, 1.3, 5); glow(ctx, 540, 940, 700, '#ff8a30', 0.55 * flick(t, 8));
        embersUp(ctx, 540, 900, 300, 700, t, 1.4, 40, 6);
        ringCrowd(ctx, t, 540, 1020, 150, 100, 10, 0.34, 1, 870, { speed: 0.8, light: 1.0, fogK: 0 });
    });
}, { post: { grade: GRADES.torch } });

// 36.090 – 37.895  dusk over the rice terraces: long lines of dancers on the dykes
shot(B(20), B(21), (ctx, tl, t) => {
    const c = cam([[0, { x: 60, y: -60, z: 1.0 }], [B(1), { x: -60, y: -100, z: 1.08 }]], tl, t, {});
    L(ctx, c, 0.25, () => skyMG(ctx, t, 'dusk', { sunX: 760, sunY: 980, nClouds: 5, cseed: 20 }));
    L(ctx, c, 0.45, () => { ridge(ctx, 1000, 220, 25, '#4a1a3a'); village(ctx, t, 1020, [700, 820, 930], 0.26, { lit: 0.6, fog: '#6a2a4a', fogK: 0.5, seed: 11 }); });
    L(ctx, c, 0.7, () => {
        terraces(ctx, -300, 1380, 1080, 1700, 6, t, { sky: '#c86a5a', soil: '#2a1a1a', edge: '#5a3020' });
        // a line of dancers on each dyke (smaller with depth), the lines advance toward the camera
        [[1130, 0.22, 26], [1230, 0.27, 22], [1350, 0.33, 18], [1490, 0.4, 14]].forEach(([y, s, n], i) => crowdField(ctx, t, [{ y, s, n, fogK: 0.35 - i * 0.08, light: 0.5, lag: 0.25 * (i % 2 ? -1 : 1) }], { fog: '#6a2a4a', seed: 90 + i, lamba: i % 2 ? '#e8dcc4' : '#f2ece0' }));
    });
    L(ctx, c, 1.0, () => { groundMG(ctx, 1700, 1920, t, { top: '#2a1414', bot: '#120808' }); crowdField(ctx, t, [{ y: 1880, s: 0.8, n: 6, light: 0.7, lag: 0.3 }], { seed: 95 }); });
}, { post: { grade: GRADES.blood } });
