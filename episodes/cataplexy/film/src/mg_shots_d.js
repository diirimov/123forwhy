// ============================================================================
// PART D · 55.94 – 64.962 s : THE FINALE (V2). Not a return to the opening: the whole capital dances.
//   55.94  overhead: the great square seen from above, a spiral of hundreds of dancers and torches turning
//          around a bonfire; on the B7 twist (56.84) the spiral reverses and every arm goes up
//   57.74  FINAL: low angle on the hill: the colossal queen rises behind the Rova, crowds stream up the paths,
//          smoke threads run from her fingers down into the crowd
//   59.55  street level: three rows dancing one routine in canon (the wave runs left to right, row by row)
//   61.35  crane: from the crowd up the queen's body to her hollow eyes; the title
//   63.16  stop-time: on each hit a different frozen tableau; on the last E the dancers drop, exhausted, and she fades
// ============================================================================
'use strict';
const HITS = EVT('acc_hit');
function hitIndex(t) { let k = -1; HITS.forEach((h, i) => { if (t >= h - 1e-6) k = i; }); return k; }
function frozen(t) { const k = hitIndex(t); return k < 0 ? t : HITS[k] + Math.min(t - HITS[k], 0.06); }   // freeze 60 ms after each hit

// ---------------------------------------------------------------- top-down dancer (overhead shot)
function topDancer(ctx, x, y, s, ang, t, o = {}) {
    // seen from high above and slightly behind: skirt disc, shoulders and lamba as a wide oval, arms swinging, the head forward
    const b = t / BEAT, k = o.k ?? 1, ph = o.ph || 0, up = o.up || 0;
    const flare = 1 + 0.2 * Math.abs(Math.sin(b * Math.PI + ph)) * k, sw = Math.sin(b * Math.PI + ph) * 0.7 * k;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ellipse(ctx, 14, 16, 50 * flare, 44 * flare); ctx.fill();
    ctx.fillStyle = o.dress || '#7a1e26'; ellipse(ctx, 0, 6, 40 * flare, 34 * flare); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + b; ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(Math.cos(a) * 38 * flare, 6 + Math.sin(a) * 32 * flare); ctx.stroke(); }
    const len = lerp(70, 34, up);
    ctx.lineCap = 'round';
    [-1, 1].forEach(sg => { const a = sg > 0 ? -0.3 + sw : Math.PI + 0.3 + sw; const ex = sg * 30 + Math.cos(a) * len * 0.55, ey = -6 + Math.sin(a) * len * 0.55 - up * 10, hx = sg * 30 + Math.cos(a + sg * 0.5) * len, hy = -6 + Math.sin(a + sg * 0.5) * len - up * 16;
        ctx.strokeStyle = '#1a0c0a'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(sg * 26, -6); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.strokeStyle = o.skin || '#7a4c32'; ctx.lineWidth = 11; ctx.stroke(); ctx.fillStyle = col(mix(o.skin || '#7a4c32', '#ffd0a0', 0.3)); ellipse(ctx, hx, hy, 8, 8); ctx.fill(); });
    ctx.fillStyle = o.lamba || '#efe6d2'; ctx.strokeStyle = '#1a0c0a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -6, 38, 17, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#120c0a'; ellipse(ctx, 0, -20, 14, 13); ctx.fill();
    if (o.knots) { [[-10, -26], [10, -26], [-12, -14], [12, -14], [0, -32]].forEach(([dx, dy]) => { ellipse(ctx, dx, dy, 5, 5); ctx.fill(); }); }
    if (o.hat) { ctx.fillStyle = '#c9a462'; ctx.beginPath(); ctx.ellipse(0, -20, 26, 22, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#9a7a40'; ellipse(ctx, 0, -20, 12, 11); ctx.fill(); }
    ctx.restore();
}
// 55.940 – 57.744  OVERHEAD: the spiral
shot(B(31), B(32), (ctx, tl, t) => {
    const u = span(t, B(31), B(32)), tw = 56.84, after = t >= tw;
    const z = lerp(1.25, 0.92, easeInOut(u, 2)) * (1 + decayFrom('acc_twist', t, 0.25) * 0.04), rot = lerp(-0.25, 0.25, easeInOut(u, 2));
    ctx.save(); fill(ctx, '#120a0a');
    ctx.translate(540, 960); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-540, -960);
    // the square: packed red earth, the shadows of houses at the edges (their roofs seen from above)
    ctx.fillStyle = rg(ctx, 540, 960, 0, 1200, [[0, '#5a2a18'], [0.6, '#3a1810'], [1, '#160806']]); ctx.fillRect(-800, -800, 2680, 3520);
    const r0 = rngFrom(311);
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, R = 1020 + r0() * 120, x = 540 + Math.cos(a) * R, y = 960 + Math.sin(a) * R * 1.15;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = '#1c0e0a'; ctx.fillRect(-110, -70, 220, 140); ctx.fillStyle = '#3a2214'; ctx.fillRect(-110, -6, 220, 12);
        ctx.fillStyle = 'rgba(255,170,80,0.5)'; ctx.fillRect(-20, 60, 40, 10); ctx.restore(); }
    // the bonfire in the middle
    glow(ctx, 540, 960, 520, '#ff8a30', 0.55 * flick(t, 2)); flame(ctx, 540, 990, 70, 150, t, 1.2, 4); glow(ctx, 540, 960, 160, '#fff0c0', 0.5);
    // the spiral: 4 arms, the formation turns; after the twist it turns the other way and all arms go up
    const spin = after ? (tw - B(31)) * 0.55 - (t - tw) * 0.9 : (t - B(31)) * 0.55;
    const upK = after ? easeOut(span(t, tw, tw + 0.25), 2) : 0;
    const R = rngFrom(377); const list = [];
    for (let arm_ = 0; arm_ < 4; arm_++) for (let i = 0; i < 34; i++) {
        const th = i * 0.2 + arm_ * TAU / 4 + spin, r = 170 + i * 26;
        const x = 540 + Math.cos(th) * r, y = 960 + Math.sin(th) * r;
        list.push({ x, y, ang: th + (after ? 0 : Math.PI), dress: MG_DRESS[Math.floor(R() * MG_DRESS.length)], skin: MG_SKIN[Math.floor(R() * MG_SKIN.length)], knots: R() < 0.55, hat: R() < 0.25, ph: R() * 3, torch: R() < 0.12 });
    }
    list.forEach((d, i) => {
        const lag = Math.hypot(d.x - 540, d.y - 960) / 900 * 0.25;     // the move ripples outward from the fire
        topDancer(ctx, d.x, d.y, 1.25, d.ang, t - lag, { dress: d.dress, skin: d.skin, knots: d.knots, hat: d.hat, ph: d.ph, up: upK, k: 1 });
        if (d.torch) { flame(ctx, d.x + 30, d.y - 10, 10, 26, t, 1, i); glow(ctx, d.x + 30, d.y - 10, 120, '#ff9a40', 0.35); }
    });
    // smoke from the fire drifts over the square
    smokeMG(ctx, t, 540, 860, 900, 700, 0.25, 33, '#6a4a5a');
    ctx.restore();
    airMotes(ctx, t, 50, '#ffb060', 0.5, 41);
    // the queen's shadow falls across the whole square (her silhouette laid on the ground, very faint, growing)
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.35 * easeInOut(span(t, B(31) + 0.6, B(32)), 2);
    ctx.fillStyle = '#2a1a40'; ctx.beginPath(); ctx.ellipse(540, 1700, 260, 900, 0, 0, TAU); ctx.fill(); ellipse(ctx, 540, 640, 130, 150); ctx.fill(); ctx.restore();
}, { post: { grade: GRADES.blood } });

// 57.744 – 59.549  FINAL: the colossal queen rises behind the Rova; the crowds climb the hill; smoke threads to the dancers
shot(B(32), B(33), (ctx, tl, t) => {
    const u = easeOut(span(t, B(32), B(32) + 1.4), 3);
    const c = { x: 0, y: lerp(-120, -40, u), z: lerp(1.12, 1.0, u) * (1 + decayFrom('impact', t, 0.4) * 0.03), r: 0 };
    L(ctx, c, 0.2, () => { skyMG(ctx, t, 'night', { moonX: 860, moonY: 260, moonR: 70, nClouds: 6, cy0: 140 }); glow(ctx, 540, 700, 1200, '#5a3ab0', 0.45); });
    L(ctx, c, 0.35, () => ghostQueen(ctx, t, 540, lerp(1850, 1500, u), 1.05, { a: 0.95, armUp: lerp(0.3, 0.75, u), reach: 0, lid: 0.55, eyes: 1.6, core: 0.85, pitch: 0.1, lookY: 0.6,
        strings: [[160, 1500], [380, 1620], [700, 1620], [930, 1500], [540, 1700], [260, 1750]], strA: 0.5 * u }));
    L(ctx, c, 0.6, () => { capitalHill(ctx, t, { x: 540, top: 1000, base: 1500, s: 1.05, lit: 1, rovaLit: 1, fog: '#1a1030', hill: '#120a1a' }); torchStreams(ctx, t, 540, 1000, 1500, 1.05, 34, 1.4); });
    L(ctx, c, 0.85, () => { groundMG(ctx, 1480, 1920, t, { top: '#24141e', bot: '#0c060a', n: 0 });
        crowdField(ctx, t, [{ y: 1530, s: 0.3, n: 36, fogK: 0.45, light: 0.6, mood: 'frenzy' }, { y: 1600, s: 0.38, n: 28, fogK: 0.3, light: 0.7, mood: 'frenzy' }], { fog: '#1a1030', seed: 211, k: 1.2 });
        crowdTorches(ctx, t, 12, 1520, 0.55, { seed: 63 }); });
    L(ctx, c, 1.0, () => {
        // low angle: the nearest dancers tower in silhouette against the light, arms thrown up
        crowdField(ctx, t, [{ y: 2080, s: 1.25, n: 5, sil: '#08030a', light: 1, mood: 'frenzy', style: 'possessed', jit: 0, k: 1.3 }], { seed: 213 });
    });
    impactBloom(ctx, t, B(32), '#c8b8ff', 0.3, 0.6);
    godRays(ctx, 540, 500, 14, 1500, t, '#c8b8ff', 0.08 + 0.06 * decayFrom('bell', t, 0.6), TAU, t * 0.05, 7);
    airMotes(ctx, t, 70, '#ffb060', 0.6, 21);
}, { post: { grade: GRADES.ghost } });

// 59.549 – 61.353  street level: three rows, one routine, in canon (each row half a beat behind the one in front, a wave along each row)
shot(B(33), B(34), (ctx, tl, t) => {
    const c = cam([[0, { x: -40, y: 120, z: 1.12 }], [B(1), { x: 40, y: 80, z: 1.2 }]], tl, t, { kick: 0.004 });
    L(ctx, c, 0.3, () => { skyMG(ctx, t, 'night', { moonX: 200, moonY: 300, moonR: 60, nClouds: 5 }); ghostQueen(ctx, t, 540, 1700, 0.9, { a: 0.6, armUp: 0.9, lid: 0.5, eyes: 1.4, core: 0.6 }); });
    L(ctx, c, 0.5, () => { capitalHill(ctx, t, { x: 540, top: 980, base: 1250, s: 0.7, lit: 0.9, fog: '#1a1030' }); });
    L(ctx, c, 0.7, () => { village(ctx, t, 1300, [-60, 110, 280, 800, 970, 1140], 0.5, { lit: 0.9, fog: '#1a1030', fogK: 0.25, seed: 41 });
        groundMG(ctx, 1290, 1920, t, { top: '#2a1a22', bot: '#120a10', n: 0 }); crowdTorches(ctx, t, 10, 1300, 0.6, { seed: 71 });
        crowdField(ctx, t, [{ y: 1360, s: 0.3, n: 30, fogK: 0.4, light: 0.6, style: 'unison' }], { fog: '#1a1030', seed: 221 }); });
    L(ctx, c, 1.0, () => {
        const seq = ['stamp', 'wings', 'possessed', 'whirl'];
        [[1530, 0.5, 9, 2], [1700, 0.66, 7, 1], [1930, 0.9, 5, 0]].forEach(([y, s, n, row]) => {
            for (let i = 0; i < n; i++) {
                const x = lerp(80, 1000, (i + 0.5) / n), ch = mg(2300 + row * 20 + i, { male: (i + row) % 2 === 1 });
                const lag = row * BEAT * 0.5 + (x / 1080) * BEAT * 0.75;
                const pf = dz(2300 + row * 20 + i, { style: 'unison', seq, t0: B(33), x, y, s, light: x < 540 ? LT.torch : LT.torchR, emo: 'frenzy', k: 1.15 });
                person(ctx, ch, tt => { const p = pf(tt - lag); p.t = tt; return p; }, t, { shA: 0.4 });
            }
            if (row === 1) crowdTorches(ctx, t, 4, 1640, 0.8, { seed: 72 });
        });
    });
    airMotes(ctx, t, 50, '#ffb060', 0.5, 23);
}, { post: { grade: GRADES.ghost } });

// 61.353 – 63.158  crane: from the dancers up her body to her hollow eyes; the title arrives
shot(B(34), B(35), (ctx, tl, t) => {
    const u = easeInOut(span(t, B(34), B(35) - 0.1), 2);
    // the queen is huge in the world (s 2.4): her face sits about 3.5 k px above the ground; the camera rises to it
    const c = { x: 0, y: lerp(260, -2950, u), z: lerp(1.0, 1.45, u), r: 0 };
    L(ctx, c, 0.6, () => { fill(ctx, '#0c0616'); ctx.fillStyle = lg(ctx, 0, -3600, 0, 1920, [[0, '#04020a'], [0.6, '#1a0e34'], [1, '#2a1630']]); ctx.fillRect(-1500, -4200, 4080, 6600);
        glow(ctx, 540, -1400, 1800, '#5a3ab0', 0.5); });
    L(ctx, c, 0.8, () => ghostQueen(ctx, t, 540, 1950, 2.4, { a: 0.95, armUp: 0.95, lid: lerp(0.6, 0.3, u), eyes: 1.4 + 1.5 * u, core: 0.8, pitch: 0.16, lookY: 0.9, glitch: 0.25 * decayFrom('kick', t, 0.12) }));
    L(ctx, c, 1.0, () => { groundMG(ctx, 1500, 2400, t, { top: '#24141e', bot: '#0c060a', n: 0 });
        crowdField(ctx, t, [{ y: 1620, s: 0.45, n: 26, fogK: 0.2, light: 0.6, mood: 'frenzy' }, { y: 1860, s: 0.7, n: 12, light: 0.8, mood: 'frenzy' }], { fog: '#1a1030', seed: 231, k: 1.3 });
        crowdTorches(ctx, t, 10, 1560, 0.7, { seed: 81 }); smokeMG(ctx, t, 540, 1200, 1400, 900, 0.35, 5, '#6a5a8a'); });
    airMotes(ctx, t, 60, '#c8b8ff', 0.5, 25);
}, { post: { grade: GRADES.ghost } });

// ---------------------------------------------------------------- 63.158 – end  stop-time tableaux (one per hit), then the fall
// tableaux: 0 Rasoa frozen mid-spin with the crowd behind; 1 a family (mother, father, child) frozen together; 2 overhead ring;
// 3 the empty throne with her reflection in the floor; 4 a close shot of the queen's hollow eye; 5 the whole square, every arm up;
// 6 (final E) the dancers fall to the ground, spent, and her light goes out
function tabRasoa(ctx, t, tf) {
    plazaWorld(ctx, tf, { x: 0, y: 60, z: 1.1, r: 0 }, { gy: 1500, gs: 0.9, ghost: { a: 0.8, armUp: 1, lid: 0.5, eyes: 2 }, k: 1.2,
        leads: [{ ch: MGC.rasoa, pose: dz(11, { style: 'whirl', x: 540, y: 2050, s: 1.4, light: LT.torch, emo: 'ecstasy', t0: 60 }) }] });
}
function tabFamily(ctx, t, tf) {
    // a family caught together: father stamping, mother with the lamba spread, their small daughter with her arms flung up
    plazaWorld(ctx, tf, { x: 0, y: 140, z: 1.15, r: 0 }, { ghost: { a: 0.7, armUp: 1, lid: 0.5, eyes: 2 }, gy: 1500, gs: 0.9, k: 1.3,
        leads: [
            { ch: mg(2401, { male: true }), pose: dz(2401, { style: 'stamp', x: 230, y: 2020, s: 1.2, light: LT.torch, emo: 'frenzy' }) },
            { ch: mg(2403, { male: false, age: 0.0, over: { h: 0.62 } }), pose: dz(2403, { style: 'possessed', x: 540, y: 2060, s: 1.2, light: LT.torchR, emo: 'frenzy' }) },
            { ch: mg(2402, { male: false, age: 0.4 }), pose: dz(2402, { style: 'wings', x: 850, y: 2030, s: 1.2, light: LT.torchR, emo: 'trance', turn: false }) },
        ] });
}
function tabOverhead(ctx, t, tf) { findShotAt(B(31)).fn(ctx, tf - B(31), tf); }
function tabThrone(ctx, t, tf) {
    palaceInterior(ctx, tf, { pillars: [120, 960] });
    // the empty throne, lit by one lamp; her pale reflection stands in it
    ctx.fillStyle = '#5a1018'; ctx.strokeStyle = MGP.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(360, 1600); ctx.lineTo(360, 900); ctx.quadraticCurveTo(540, 700, 720, 900); ctx.lineTo(720, 1600); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = MGP.gold; ctx.lineWidth = 12; ctx.stroke(); ctx.fillStyle = '#7a1420'; ctx.fillRect(330, 1380, 420, 80);
    ghostQueen(ctx, tf, 540, 1640, 0.55, { a: 0.55, armUp: 0.2, lid: 0.4, eyes: 2, core: 0.6 });
    crowdField(ctx, tf, [{ y: 1400, s: 1.3, n: 5, sil: 'rgba(0,0,0,0.4)', jit: 0, mood: 'frenzy' }], { seed: 251 });
}
function tabEye(ctx, t, tf) { ghostQueen(ctx, tf, 540, 1950 + 1500 * 1.0 * 4.2 - 900, 4.2, { a: 1, armUp: 0.6, lid: 0.45, eyes: 3, core: 0.9, pitch: 0.1, lookY: 0.9, glitch: 0.6 }); }
function tabSquare(ctx, t, tf) {
    plazaWorld(ctx, tf, { x: 0, y: -100, z: 1.0, r: 0 }, { gy: 1450, gs: 1.0, ghost: { a: 0.95, armUp: 1, lid: 0.55, eyes: 2.5, core: 0.8 }, k: 1.4 });
    crowdField(ctx, tf, [{ y: 2020, s: 1.1, n: 6, sil: '#08030a', light: 1, style: 'possessed', jit: 0, k: 1.4, arch: 1 }], { seed: 261 });
}
function tabFall(ctx, t, tf) {
    // the last E: the music lets go and so do they. They sink to the ground, spent; the queen's light goes out; the first grey of dawn.
    const u = easeOut(span(t, 64.51, 64.8), 2), dawn = span(t, 64.51, 64.96);
    const sink = (q, k, sgn) => { q.bob = 40 + 200 * u * k; q.pitch = 0.15 + 0.45 * u; q.lean = sgn * 0.12 * u; q.chestY = 40 * u; q.footL = [-80, 0]; q.footR = [80, 0]; q.heelL = 0.6 * u; q.heelR = 0.6 * u;
        q.armL = A(lerp(-120, -170, u), lerp(140, 330, u), -1); q.armR = A(lerp(120, 170, u), lerp(140, 330, u), 1); q.handL = H_OPEN; q.handR = H_OPEN; q.noSec = true; };
    plazaWorld(ctx, 64.51 + u * 0.01, { x: 0, y: 40, z: 1.08, r: 0 }, { gy: 1500, gs: 0.9, ghost: { a: 0.9 * (1 - dawn), armUp: lerp(1, 0.1, u), lid: lerp(0.5, 0.1, u), eyes: 2 * (1 - u), core: 0.8 }, k: 0.5, crowdStyles: ['exhausted'],
        leads: [
            { ch: MGC.rasoa, pose: dz(11, { style: 'exhausted', x: 380, y: 2010, s: 1.35, light: LT.torch, emo: 'exhaustion', after: q => sink(q, 1, -1) }) },
            { ch: mg(21, { male: true }), pose: dz(12, { style: 'exhausted', x: 820, y: 2030, s: 1.3, light: LT.torchR, emo: 'exhaustion', flip: true, after: q => sink(q, 1.1, 1) }) },
        ] });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(120,140,190,${0.5 * dawn})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(0,0,0,${0.55 * span(t, 64.7, 64.96)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
}
const TABS = [tabRasoa, tabFamily, tabOverhead, tabThrone, tabEye, tabSquare, tabFall];
shot(B(35), BM.duration + 1, (ctx, tl, t) => {
    const k = Math.max(0, hitIndex(t)), tf = frozen(t);
    ctx.save(); TABS[Math.min(k, TABS.length - 1)](ctx, t, tf); ctx.restore();
    const h = decayFrom('acc_hit', t, 0.1); if (h > 0.02 && k < 6) impactBloom(ctx, t, lastEv('acc_hit', t), '#ffcf90', 0.12, 0.12);
}, { post: { grade: GRADES.ghost } });
