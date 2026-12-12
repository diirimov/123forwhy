// ============================================================================
// THE FAMILY THAT COULDN'T SLEEP · shots 14–25 (17.143 – 37.714): reality breaks, the family curse, the doctors.
// ============================================================================
'use strict';
const GHOST_LT = { x: 0.1, key: '#9ab8ff', amb: '#04061a', rim: '#e0e8ff', rimK: 1.2, k: 0.7 };
// draw a person as a ghost: into a buffer, then screened in blue with a soft edge glow
function ghost(ctx, key, a, fn) {
    if (a <= 0.01) return; const c = pooled('gh' + key, W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); fn(x);
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(70,100,220,0.55)'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a * 0.4; ctx.filter = 'blur(16px)'; ctx.globalCompositeOperation = 'screen'; ctx.drawImage(c, 0, 0);
    ctx.filter = 'blur(1px)'; ctx.globalAlpha = a * 0.7; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(c, 0, 0); ctx.globalAlpha = a * 0.35; ctx.globalCompositeOperation = 'screen'; ctx.drawImage(c, 0, 0); ctx.filter = 'none'; ctx.restore();
}
function melIn(a, b) { return MEL.filter(e => e.t >= a && e.t < b); }

// ---------------------------------------------------------------- 14 · THE WALLS BEND (17.143 – 18.857)
// Call & response begins. In the corridor he stops; on each mandolin call the walls swell and the doors stretch; he
// puts a hand to the wall to stay upright and turns his head toward the sound that isn't there.
shot(17.1429, 18.8571, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: 120, z: 1.12 + 0.05 * lt, r: 0.04 * Math.sin(lt * 1.5) }, { kick: 0.012 });
    ffHall(ctx, t, cam, { night: 1, dark: 0.45 });
    layer(ctx, cam, 1, () => {
        const pose = tt => { const p = ttIdlePose(tt, { turn: 0.2 + 0.25 * Math.sin(tt * 1.7), tremor: 0.6, ex: Object.assign(ffIll(0.55, tt, { dart: 2 }), { wide: 0.6, browUp: 0.7 }) }); p.handF = [-260, -20]; p.lean = -0.04 + ffSway(tt, 0.7).r; return p; };
        contactShadow(ctx, 520, 1930, 260, 0.6); figF(ctx, 520, 1930, 1.05, FATHER_DAY, pose, { x: 0.2, key: '#9ab0ff', amb: '#0a0c1a', rim: '#c8d4ff', rimK: 1, k: 0.85 }, t, {});
    });
}, { post: { post: { grade: 'rgba(40,50,140,0.3)' }, warp: (lt, t) => 0.35 + 0.45 * evPulse('mel', t, 0.25, 0.6) + 0.2 * lt, breathe: 1.5 }, name: 'walls bend' });

// ---------------------------------------------------------------- 15 · THE CLOCKS MULTIPLY (18.857 – 20.571)
// A dark void around his face; every mandolin note brings one more clock out of the dark, all running at different
// speeds. His eyes follow them; the light of their dials falls on him.
shot(18.8571, 20.5714, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: 0, z: 1.0 + 0.08 * lt, r: -0.03 + 0.06 * lt / 1.7 }, { head: 0.02 });
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = '#04050e'; ctx.fillRect(-600, -600, 2300, 3200); stars(ctx, t * 0.3, 0.4, 5, 160, [-300, -300, 1700, 2500], '#a9bcff'); });
    const notes = melIn(18.857, t + 1e-6), r = rngFrom(41), cl = [];
    for (let i = 0; i < 22; i++) { const a = -1.9 + i * 2.39996, d = 400 + (i % 3) * 110 + r() * 40, dep = i % 4 === 3 ? 1.35 : 0.75 + r() * 0.2; cl.push({ x: 540 + Math.cos(a) * d * 0.95, y: 820 + Math.sin(a) * d * 1.25, dep, sp: (r() - 0.5) * 30, s: 0.5 + r() * 0.5, c: ['#8a1e1e', '#1e4a6a', '#6a5a1e', '#2a2a2a'][i % 4] }); }
    cl.slice(0, notes.length * 2).forEach((c, i) => { if (c.dep > 1) return; const nt = notes[i >> 1]; const age = t - nt.t, pop = backOut(clamp(age / 0.18), 2);
        layer(ctx, cam, c.dep, () => ffAlarmClock(ctx, c.x, c.y, c.s * pop * c.dep, (t * c.sp / 12) % 12, (t * c.sp * 5) % 60, t, { spin: Math.min(1, Math.abs(c.sp) / 15), color: c.c, glow: true, Lt: LT_GHOST, sec: (t * 60 * c.sp) % 60, rot: Math.sin(t + i) * 0.2 })); });
    layer(ctx, cam, 1, () => { const ex = ffIll(0.55, t, { dart: 0 }); const last = notes.length ? cl[(notes.length * 2 - 1) % cl.length] : { x: 540, y: 860 };
        ex.lookX = clamp((last.x - 540) / 500, -0.6, 0.6); ex.lookY = clamp((last.y - 860) / 900, -0.4, 0.4); ex.wide = 0.7; ex.browUp = 0.8; ex.jaw = 0.12; ex.yaw = ex.lookX * 0.3;
        glow(ctx, 540, 860, 600, '#6a8aff', 0.2); ttFace(ctx, 540, 860, 1.25, FATHER, ex, { x: ex.lookX, key: '#cfe0ff', amb: '#06081a', rim: '#a9bcff', rimK: 1.2, k: 0.8 }, t, {}); });
    cl.slice(0, notes.length * 2).forEach((c, i) => { if (c.dep <= 1) return; const nt = notes[i >> 1]; const age = t - nt.t, pop = backOut(clamp(age / 0.18), 2);
        layer(ctx, cam, c.dep, () => ffAlarmClock(ctx, c.x, c.y, c.s * pop * c.dep, (t * c.sp / 12) % 12, (t * c.sp * 5) % 60, t, { spin: 1, color: c.c, glow: true, Lt: LT_GHOST, rot: Math.sin(t + i) * 0.2 })); });
}, { post: { post: { grade: 'rgba(40,50,150,0.3)' }, dbl: (lt) => 0.15 + 0.15 * Math.sin(lt * 4) }, name: 'clocks multiply' });

// ---------------------------------------------------------------- 16 · THE FAMILY GHOSTS (20.571 – 22.286)
// V2 (user: "let the ghosts appear on the beat, and more of them"): eight of the family's dead, one per hit — every
// kick and every off-beat stab (20.571 … 22.071) — each popping in with a blue flash and a small scale punch, filling
// the room in two rows around the bed. Eight different faces (the five portrait-wall ancestors and three more), no
// clones. He sees them; his wife sleeps.
const GHOST_HITS = [...KICKS, ...STABS].filter(x => x >= 20.55 && x < 22.2).sort((p, q) => p - q);
const GHOST_CAST = [ANC[0], ANC[1], ANC[2], ANC[3], ANC[4],
    Object.assign({}, ANC[1], { name: 'an old woman', hair: 'bun', hairCol: '#cfc8bc', age: 0.75, seed: 91, jawW: 0.9, eyeS: 1.0 }),
    Object.assign({}, ANC[2], { name: 'a young man', hair: 'side', hairCol: '#1a120c', age: 0.12, moustache: 0, seed: 97, jawW: 0.98, chin: 1.1 }),
    Object.assign({}, ANC[3], { name: 'a sister', hair: 'long', hairCol: '#2a1a12', age: 0.1, seed: 101, eyeS: 1.14, jawW: 0.84 })];
// x, y, scale, which ghost; listed back row first (drawn first); 'ord' is the hit on which each one appears
const GHOST_SPOTS = [[215, 610, 0.4, 5, 4], [445, 545, 0.37, 0, 6], [655, 560, 0.37, 6, 7], [880, 615, 0.4, 1, 5],
    [300, 735, 0.5, 2, 2], [790, 730, 0.5, 7, 3], [110, 860, 0.62, 3, 0], [975, 865, 0.6, 4, 1]];
shot(20.5714, 22.2857, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: -40, z: 1.18 + 0.05 * lt }, { kick: 0.016 });
    ffBedroomBack(ctx, t, cam, { light: 'moon', dark: 0.55 }); ffBedHead(ctx, t, cam, { light: 'moon' });
    const popT = i => GHOST_HITS[i] ?? 99;
    ghost(ctx, 'all', 1, c => layer(c, cam, 0.95, () => GHOST_SPOTS.forEach(([x, y, s, gi, ord], i) => {
        const d = t - popT(ord); if (d < 0) return;
        const a = clamp(d / 0.05) * (0.8 + 0.2 * Math.sin(t * 3 + i)), pk = 1 + 0.16 * Math.exp(-d / 0.12), P = GHOST_CAST[gi];
        c.save(); c.globalAlpha = a; ttFace(c, x, y + Math.sin(t * 1.3 + i) * 10, s * pk, P, Object.assign(ffIll(0.6, t + i), { wide: 0.6, lookX: (540 - x) / 900, blink: 0, dart: 0 }), GHOST_LT, t, {}); c.restore(); })));
    // the flash of each arrival (screened over the room)
    layer(ctx, cam, 0.95, () => GHOST_SPOTS.forEach(([x, y, s, gi, ord]) => { const d = t - popT(ord); if (d >= 0 && d < 0.4) glow(ctx, x, y, 420 * s / 0.5, '#8aa8ff', 0.55 * Math.exp(-d / 0.1)); }));
    layer(ctx, cam, 1, () => { const nS = GHOST_HITS.filter(h => h <= t).length, jolt = Math.exp(-(t - lastBefore2(GHOST_HITS, t)) / 0.15);
        const ex = ffIll(0.6, t, { dart: 1.4 }); ex.wide = 0.7 + 0.25 * jolt; ex.browUp = 0.8; ex.jaw = 0.1 + 0.08 * jolt + 0.02 * nS; ex.lookX = Math.sin(nS * 2.1) * 0.35; bedPeople(ctx, t, { up: 1, ex, Lt: LT_MOON }); });
    ffDuvet(ctx, t, cam, { light: 'moon', dark: 0.5 });
}, { post: { post: { grade: 'rgba(40,50,150,0.32)' }, warp: 0.12, dbl: 0.18 }, name: 'family ghosts' });
function lastBefore2(arr, t) { let l = -1e9; for (const x of arr) if (x <= t) l = x; return l; }

// ---------------------------------------------------------------- 17 · DOUBLE VISION (22.286 – 24.0)
// The snare build: his face splits into two, then three images that drift apart on each roll; the riser pulls the
// camera into his eye and the frame whips sideways into the portrait wall.
shot(22.2857, 24.0, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: 0, z: 1.05 + 0.5 * easeIn(lt / 1.71, 3) }, { head: 0.02 });
    layer(ctx, cam, 0.7, () => { ctx.fillStyle = '#06081a'; ctx.fillRect(-600, -600, 2300, 3200); glow(ctx, 540, 860, 900, '#3a4aaa', 0.4); });
    layer(ctx, cam, 1, () => { const ex = ffIll(0.6, t, { dart: 2.5 }); ex.wide = 0.85; ex.browUp = 0.9; ex.browIn = 0.8; ex.jaw = 0.18; ex.flare = 0.5;
        ttFace(ctx, 540, 900, 1.5, FATHER, ex, { x: -0.4, key: '#cfe0ff', amb: '#06081a', rim: '#ffb070', rimK: 1.1, k: 0.9 }, t, {}); });
}, { post: { post: { grade: 'rgba(40,50,150,0.3)' }, dbl: (lt) => 0.35 + 0.65 * smooth(lt / 1.6), warp: (lt) => 0.1 + 0.4 * easeIn(lt / 1.71, 2),
    fx: (ctx, lt) => { const w = smooth(span(lt, 1.55, 1.71)); if (w > 0) { smear(ctx, ctx.canvas, 60 * w, 0, 6); flash(ctx, 0.25 * w, '200,210,255'); } } }, name: 'double vision' });

// ---------------------------------------------------------------- the portrait wall: layout shared by shots 18–21
const WALL = [ // x, y, w, h, ancestor index, oval
    [250, 560, 330, 420, 0, false], [790, 520, 300, 380, 1, true], [300, 1120, 300, 380, 2, false], [790, 1080, 280, 360, 3, true], [540, 1560, 280, 340, 4, false]];
function drawWall(ctx, t, cam, opens, o = {}) {
    ffWallDark(ctx, cam, 0.9);
    layer(ctx, cam, 1, () => {
        WALL.forEach(([x, y, w, h, ai, oval], i) => { if (o.skip && o.skip.includes(i)) return; const P = ANC[ai], op = opens[i] ?? 0;
            const ex = Object.assign(ffIll(0.55, t + i, { dart: 0.4, tremor: 0 }), { blink: 1 - op, wide: 0.25 + 0.5 * Math.exp(-Math.max(0, o.since?.[i] ?? 9) / 0.3) * op, lookX: (540 - x) / 1400, pitch: 0 });
            ffFrame(ctx, x, y, w, h, { oval, fw: 24, frame: i === 0 ? '#8a6a2a' : i < 2 ? '#7a5a30' : '#3a2a1a', paint: (c, cx, cy, ww, hh) => ffPortrait(c, cx, cy, ww, hh, P, ex, t, { key: 'w' + i }) });
            ctx.save(); ctx.fillStyle = '#d8c8a0'; ctx.font = '700 22px Cinzel'; ctx.textAlign = 'center'; ctx.fillText(P.yr, x, y + h / 2 + 52); ctx.restore(); });
        // the lamp's pool on the wall, flickering
        const fl = 0.9 + 0.1 * fbm(t * 5, 2); glow(ctx, 540, 820, 900, '#ffc27a', 0.22 * fl * (o.lamp ?? 1));
    });
}
function opensAt(t, t0, step, n = 5) { return Array.from({ length: n }, (_, i) => smooth(clamp((t - (t0 + i * step)) / 0.08))); }
// ---------------------------------------------------------------- 18 · SIGNATURE DROP: THE PORTRAIT WALL (24.0 – 25.714)
// The family's portraits, two centuries of them, eyes closed. On the see-saw riff they open, one per beat.
shot(24.0, 25.7143, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: 40 - lt * 30, z: 0.96 + 0.06 * lt }, { kick: 0.018 }), st = 24.0 + 0.0, step = 0.4286 * 0.75;
    const opens = opensAt(t, st + 0.21, step), since = opens.map((_, i) => t - (st + 0.21 + i * step));
    drawWall(ctx, t, cam, opens, { since });
}, { post: { post: { grade: 'rgba(80,60,40,0.2)' } }, name: 'portrait wall' });

// ---------------------------------------------------------------- 19 · 1765 · 1830 (25.714 – 27.429)
// A slow dolly across the oldest portraits: the Venetian doctor (oil), his daughter (oil). Bruised, open, sleepless.
shot(25.7143, 27.4286, (ctx, lt, t) => {
    const cam = bc(t, { x: lerp(-400, 260, easeInOut(lt / 1.71, 2)), y: -330, z: 1.85 }, { kick: 0.012 });
    drawWall(ctx, t, cam, [1, 1, 0, 0, 0], { since: [9, 9, 9, 9, 9] });
}, { post: { post: { grade: 'rgba(90,60,30,0.2)' } }, name: 'oldest portraits' });

// ---------------------------------------------------------------- 20 · 1890 · 1925 (27.429 – 29.143)
shot(27.4286, 29.1429, (ctx, lt, t) => {
    const cam = bc(t, { x: lerp(-260, 260, easeInOut(lt / 1.71, 2)), y: 230, z: 1.9 }, { kick: 0.012 });
    const o2 = smooth(clamp((t - 27.66) / 0.08)), o3 = smooth(clamp((t - 28.52) / 0.08));
    drawWall(ctx, t, cam, [1, 1, o2, o3, 0], { since: [9, 9, t - 27.66, t - 28.52, 9] });
}, { post: { post: { grade: 'rgba(90,70,40,0.18)' } }, name: '1890 1925' });

// ---------------------------------------------------------------- 21 · HIS FATHER, AND HIM (29.143 – 30.857)
// The 1955 portrait of his father, close. In its glass, his own face appears over it: the same eyes.
shot(29.1429, 30.8571, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: 700, z: 2.6 + 0.2 * lt }, { head: 0.02 });
    drawWall(ctx, t, cam, [1, 1, 1, 1, smooth(clamp((t - 29.2) / 0.1))], { since: [9, 9, 9, 9, t - 29.2] });
    const a = smooth(span(lt, 0.5, 1.2));
    ctx.save(); ctx.globalAlpha = 0.45 * a; ctx.globalCompositeOperation = 'screen'; layer(ctx, cam, 1, () => { ctx.beginPath(); ctx.rect(400, 1390, 280, 340); ctx.clip();
        ttFace(ctx, 540, 1560 - 340 * 0.07, 280 / 470, FATHER_DAY, Object.assign(ffIll(0.6, t), { wide: 0.5, lookX: 0 }), { x: 0.3, key: '#ffc27a', amb: '#100c08', rim: '#ffe0b0', rimK: 0.8, k: 1 }, t, {}); }); ctx.restore();
}, { post: { post: { grade: 'rgba(90,70,40,0.18)' } }, name: 'his father, him' });

// ---------------------------------------------------------------- 22 · THE FAMILY TREE (30.857 – 32.571)
// Signature x2: gold lines grow from the Venetian doctor down the generations; at each split, one branch lights red
// (it carries the mutation), one stays gold. The tree ends at him — and his children.
const TREE = (() => { const n = []; const r = rngFrom(5);
    n.push({ id: 0, x: 540, y: 260, g: 0, red: 1, P: ANC[0] });
    const gen = (parent, g, xs) => xs.map((x, i) => { const red = parent.red && (i === 0 ? 1 : (r() < 0.5 ? 1 : 0)); const nd = { id: n.length, x, y: 260 + g * 300, g, red, par: parent.id }; n.push(nd); return nd; });
    const g1 = gen(n[0], 1, [300, 780]); const g2 = gen(g1[0], 2, [160, 420]).concat(gen(g1[1], 2, [700, 920]));
    const g3 = gen(g2[0], 3, [100, 250]).concat(gen(g2[1], 3, [400, 520])).concat(gen(g2[2], 3, [660, 820])).concat(gen(g2[3], 3, [960]));
    const him = n.find(q => q.g === 3 && q.red && q.x === 400) || g3[2]; him.red = 1; him.him = true;
    const g4 = gen(him, 4, [300, 520, 740]); g4[0].red = 1; g4[1].red = 0; g4[2].red = -1; g4[2].girl = true;   // -1: unknown (the daughter)
    return n; })();
function drawTree(ctx, t, cam, u, o = {}) {
    layer(ctx, cam, 0.7, () => { ctx.fillStyle = '#0a0806'; ctx.fillRect(-900, -900, 2900, 3800); ffFill(ctx, ffDamask('#1e1a14', '#16120e'), -900, -900, 2900, 3800, 1.3); });
    layer(ctx, cam, 1, () => {
        TREE.forEach(nd => { if (nd.par == null) return; const p = TREE[nd.par], gu = clamp(u * 4.2 - (nd.g - 1)); if (gu <= 0) return;
            const c = nd.red === 1 ? '#ff5a46' : nd.red === -1 ? '#f2c063' : '#c8a050', mx = p.x, my = (p.y + nd.y) / 2 + 30;
            ctx.strokeStyle = col(c, 0.85); ctx.lineWidth = nd.red === 1 ? 6 : 4; ctx.shadowColor = c; ctx.shadowBlur = nd.red === 1 ? 18 : 6; ctx.beginPath(); ctx.moveTo(p.x, p.y + 50);
            const L1 = easeOut(clamp(gu * 2), 2), L2 = easeOut(clamp(gu * 2 - 1), 2); ctx.lineTo(p.x, lerp(p.y + 50, my, L1)); if (L2 > 0) { ctx.lineTo(lerp(mx, nd.x, L2), my); if (L2 >= 1) ctx.lineTo(nd.x, nd.y - 50); } ctx.stroke(); ctx.shadowBlur = 0; });
        TREE.forEach(nd => { const gu = clamp(u * 4.2 - nd.g + 0.1); if (gu <= 0 && nd.g > 0) return; const s = easeOut(clamp(gu * 2), 3) || (nd.g === 0 ? 1 : 0), rad = nd.him ? 70 : 52;
            const c = nd.red === 1 ? '#ff5a46' : nd.red === -1 ? '#f2c063' : '#c8a050'; glow(ctx, nd.x, nd.y, rad * 2.6, c, (nd.red === 1 ? 0.35 : 0.15) * s * (nd.red === -1 ? 0.6 + 0.4 * Math.sin(t * 9) : 1));
            ctx.save(); ctx.translate(nd.x, nd.y); ctx.scale(s, s); ctx.fillStyle = '#1a140e'; ellipse(ctx, 0, 0, rad + 8, rad + 8); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.stroke();
            ctx.beginPath(); ctx.arc(0, 0, rad, 0, TAU); ctx.clip();
            const P = nd.him ? FATHER_DAY : nd.girl ? DAUGHTER : nd.P || ANC[(nd.id * 3) % ANC.length], ex = nd.red === 1 ? Object.assign(ffIll(0.5, t + nd.id), { wide: 0.4 }) : TT_EX.neutral;
            ctx.filter = nd.g < 3 ? 'sepia(0.8)' : nd.g === 3 ? 'grayscale(0.6)' : 'none'; ttFace(ctx, 0, -6, rad / 175, P, ex, LT_DAY, t, { small: true }); ctx.filter = 'none'; ctx.restore();
            if (nd.him || nd.girl) { ctx.fillStyle = '#fff'; ctx.font = '800 26px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; const lb = nd.him ? 'HIM' : 'HIS DAUGHTER'; ctx.strokeText(lb, nd.x, nd.y + rad + 40); ctx.fillText(lb, nd.x, nd.y + rad + 40); } });
    });
}
shot(30.8571, 32.5714, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: lerp(-80, 260, easeInOut(lt / 1.71, 2)), z: 0.92 }, { kick: 0.01 });
    drawTree(ctx, t, cam, clamp(lt / 1.55));
}, { post: { post: { grade: 'rgba(80,60,30,0.18)' } }, name: 'family tree' });

// ---------------------------------------------------------------- 23 · HIS DAUGHTER'S EYES (32.571 – 34.286)
// Her medallion flickers gold and red (not yet known); we push through it into her face: the same brown eyes.
shot(32.5714, 34.2857, (ctx, lt, t) => {
    const k = easeInOut(clamp(lt / 0.7), 3), cam = bc(t, { x: lerp(200, 0, k), y: lerp(1040, 0, k), z: lerp(2.4, 1, k) }, { head: 0.02 });
    if (k < 1) { drawTree(ctx, t, { x: 200 * (1 - k) + 0, y: lerp(1040, 1100, k), z: lerp(2.4, 9, k), r: 0 }, 1); }
    const a = smooth(span(lt, 0.45, 0.75));
    if (a > 0) { ctx.save(); ctx.globalAlpha = a; soft(ctx, 'dkit', 6, c => ffKitchenBack(c, t, { x: 300, y: 100, z: 1.4, r: 0 }, { dark: 0.4 }));
        layer(ctx, cam, 1, () => { const ex = ttMix(TT_EX.fear, TT_EX.grief, 0.3); ex.lookX = 0.05; ex.wide = 0.3; ex.tear = 0.6; ex.yaw = -0.08; ttFace(ctx, 540, 860, 1.7, DAUGHTER, ex, LT_LAMP, t, {}); });
        ctx.restore(); }
}, { post: { post: { grade: 'rgba(80,60,40,0.16)' } }, name: "daughter's eyes" });

// ---------------------------------------------------------------- 24 · THE HOSPITAL (34.286 – 36.0)
// V2 (user: the medical scenes look cheap; the doctors were small, with tube sleeves): Bologna, a 1980s neurology
// corridor, a steadicam backing away in front of the two doctors, waist up, big in frame. They walk in step with the
// beat (one step per beat, their heads bob in counter-phase); the neurologist reads the file in his hand-held folder
// (seen as the folder edge rising into frame), the young doctor glances at him. A fluorescent tube flickers on the
// kicks; out-of-focus door frames slide past in the foreground.
shot(34.2857, 36.0, (ctx, lt, t) => {
    const beat = 0.42857, ph = (t - 34.2857) / beat, stepU = ph % 1, side = Math.floor(ph) % 2 ? 1 : -1, land = Math.exp(-stepU / 0.2);
    const cam = bc(t, { x: 0, y: -20, z: 0.95 - 0.04 * lt }, { kick: 0.008 });
    ffHospital(ctx, t, cam, { flicker: 1, dark: 0.18 });
    layer(ctx, cam, 1, () => {
        const doc = (P, x, y, s, ex, ph2) => { const bob = 16 * Math.exp(-((ph + ph2) % 1) / 0.2) - 6, sw = (Math.floor(ph + ph2) % 2 ? 1 : -1) * 10;
            glow(ctx, x + sw, y + 520 * s, 420 * s, '#000000', 0.3);
            ctx.save(); ctx.translate(x + sw, y + 900 * s); ctx.rotate(sw * 0.0018); ctx.translate(-(x + sw), -(y + 900 * s));
            ttFace(ctx, x + sw, y + bob, s, P, ex, LT_HOSP, t, {}); ctx.restore(); };
        const glance = smooth(span(lt, 0.75, 1.0)) * (1 - smooth(span(lt, 1.35, 1.6)));
        doc(DOC_B, 790, 1000, 0.86, Object.assign({}, TT_EX.unease, { lookX: -0.25 - 0.4 * glance, yaw: -0.12 - 0.2 * glance, browIn: 0.5 }), 0.5);
        doc(DOC_A, 330, 1050, 0.95, Object.assign({}, TT_EX.grave, { lookY: lerp(0.45, 0.05, smooth(span(lt, 1.1, 1.35))), lookX: 0.05, yaw: 0.08, browIn: 0.55 }), 0);
        // the folder in the neurologist's hands, its top edge in frame: a buff 1980s file with a red clinical label
        const fy = 1640 + 10 * land; ctx.save(); ctx.translate(360, fy); ctx.rotate(-0.06);
        ctx.fillStyle = lg(ctx, 0, -40, 0, 300, [[0, '#d8c08a'], [1, '#a88a58']]); ctx.beginPath(); ctx.roundRect(-190, -10, 380, 400, 8); ctx.fill(); ctx.strokeStyle = 'rgba(60,40,20,0.5)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#f4f0e6'; ctx.fillRect(-170, -26, 330, 30); ctx.fillStyle = '#b8342a'; ctx.fillRect(60, 30, 110, 26); ctx.fillStyle = '#2a2018'; ctx.font = '700 18px Inter'; ctx.fillText('NEUROLOGIA', -160, 52); ctx.restore();
    });
    // foreground: an out-of-focus door frame sliding past on the left, then the right
    layer(ctx, cam, 1.4, () => { ctx.save(); ctx.filter = 'blur(14px)'; const u = (lt / 1.714);
        ctx.globalAlpha = 0.55; ctx.fillStyle = '#3e5a66'; ctx.fillRect(-300 + 260 * u, -200, 110, 2400); ctx.restore(); });
}, { post: { post: { grade: 'rgba(40,90,80,0.14)' } }, name: 'hospital corridor' });

// ---------------------------------------------------------------- 25 · THE SLEEP LAB (36.0 – 37.714)
// He lies wired with EEG electrodes; in front of us the pen recorder scrolls: only the fast, flat line of waking —
// none of the slow waves of sleep. The neurologist watches the paper, then looks up at him.
shot(36.0, 37.7143, (ctx, lt, t) => {
    const cam = bc(t, { x: 0, y: 0, z: 1.0 + 0.05 * lt }, { kick: 0.01 });
    ffWard(ctx, t, cam, { night: 1, dark: 0.62 });
    layer(ctx, cam, 0.9, () => { glow(ctx, 540, 1080, 700, '#ffe2b8', 0.2); glow(ctx, 930, 880, 360, '#5aff9a', 0.12); });
    layer(ctx, cam, 1, () => {
        const ex = ffIll(0.6, t); ex.wide = 0.3; ex.lookX = -0.2;
        ttFace(ctx, 540, 1080, 0.62, FATHER, ex, LT_HOSP, t, {});
        // V2: electrodes as glossy silver cups under gauze dabs, their leads gathered into one braided harness that
        // sweeps off to the recorder (instead of rainbow strings)
        const r = rngFrom(12), pts = [];
        for (let k = 0; k < 11; k++) { const a = -2.85 + k * 0.255, ex_ = 540 + Math.cos(a) * 96, ey = 1050 + Math.sin(a) * 104; pts.push([ex_, ey]); }
        ctx.lineCap = 'round';
        pts.forEach(([x, y], k) => { const hx = 760 + k * 4, hy = 870 + k * 3; ctx.strokeStyle = 'rgba(20,22,26,0.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo((x + hx) / 2, Math.min(y, hy) - 60 - r() * 30, hx, hy); ctx.stroke();
            ctx.strokeStyle = 'rgba(200,220,230,0.35)'; ctx.lineWidth = 1.2; ctx.stroke(); });
        ctx.strokeStyle = '#1a1c20'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(780, 885); ctx.bezierCurveTo(900, 860, 980, 760, 1120, 720); ctx.stroke();
        ctx.strokeStyle = 'rgba(190,210,225,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(780, 878); ctx.bezierCurveTo(900, 852, 980, 752, 1120, 712); ctx.stroke();
        pts.forEach(([x, y]) => { ctx.fillStyle = 'rgba(240,238,228,0.9)'; ellipse(ctx, x, y + 2, 15, 11); ctx.fill();
            const g = ctx.createRadialGradient(x - 3, y - 3, 1, x, y, 9); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#b8c0c8'); g.addColorStop(1, '#4a5058'); ctx.fillStyle = g; ellipse(ctx, x, y, 8, 8); ctx.fill(); });
        // the blanket
        ctx.fillStyle = lg(ctx, 0, 1280, 0, 1920, [[0, '#c8d0cc'], [1, '#7a8480']]); ctx.beginPath(); ctx.moveTo(100, 1340); ctx.quadraticCurveTo(540, 1270, 980, 1340); ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.closePath(); ctx.fill();
    });
    layer(ctx, cam, 1.2, () => { ffEEG(ctx, 140, 1420, 800, 420, t, { sleep: 0.05, agit: true }); glow(ctx, 600, 1560, 520, '#ffd9a0', 0.22);
        const ex = ttMix(TT_EX.grave, { lookY: 0.5, lookX: 0.3 }, 1 - smooth(span(lt, 1.0, 1.3))); ex.lookY = lerp(0.6, -0.1, smooth(span(lt, 1.0, 1.3))); ex.yaw = 0.35;
        ttFace(ctx, 120, 1180, 0.72, DOC_A, ex, LT_HOSP, t, {}); });
}, { post: { post: { grade: 'rgba(30,60,90,0.26)' } }, name: 'sleep lab' });
