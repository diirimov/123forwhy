// ============================================================================
// THE DANCING CATS · V2 · THE MERCURY (DARK VARIATION: an odaiko on every bar line, each a cut)
// 24.733  M1  the chemical factory at night across the bay: lit windows, chimneys, the steam lit from below; its pipe
// 26.500  M2  the outfall: waste pours from the pipe mouth into the bay; a silver sheen spreads; a cat on the wall mews (27.88)
// 28.267  M3  under the water: silver droplets sink; plankton take them in, small fish eat plankton, a big fish eats them
// 30.033  M4  match cuts on the beats: the fish in the net, on the grill, in the cat's jaws (mew 30.92), at the chopsticks
// 31.800  M5  the nerves: neurons firing; mercury reaches them; they flare and break
// 33.567  M6  the cat's eyes again: nystagmus, the pupils blown, the red of the damage behind them
// ============================================================================
'use strict';
// the toxin inside things: red specks, more of them the higher up the food chain (n), pulsing
function dcHgSpecks(ctx, x, y, rx, ry, n, t, seed = 1, a = 1) {
    const r = rngFrom(seed); for (let k = 0; k < n; k++) { const ang = r() * TAU, d = Math.sqrt(r()), px = x + Math.cos(ang) * rx * d, py = y + Math.sin(ang) * ry * d, pu = 0.6 + 0.4 * Math.sin(t * 6 + k);
        ctx.fillStyle = `rgba(255,${60 + r() * 60 | 0},40,${0.75 * a * pu})`; ctx.beginPath(); ctx.arc(px, py, 2.5 + r() * 3, 0, TAU); ctx.fill(); }
    glow(ctx, x, y, Math.max(rx, ry) * 1.3, '#ff3020', 0.06 * a * Math.min(n, 60) / 20);
}
// a mercury droplet: a silver sphere with a sharp highlight
function dcHgDrop(ctx, x, y, r) {
    ctx.fillStyle = rg(ctx, x - r * 0.35, y - r * 0.4, r * 0.1, r * 1.1, [[0, '#ffffff'], [0.3, '#c8d0d8'], [0.75, '#5a6470'], [1, '#2a3038']]); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ellipse(ctx, x - r * 0.35, y - r * 0.4, r * 0.22, r * 0.14, -0.6); ctx.fill();
}
// the factory at night: halls with sawtooth roofs, a grid of lit windows, tanks, chimneys with lit steam, the pipe
function dcFactoryNight(ctx, t, x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const r = rngFrom(o.seed || 21);
    // steam and smoke first (behind), lit orange from below
    for (let k = 0; k < 4; k++) { const cx = -380 + k * 230, h = 520 + (k % 2) * 140; ttSmoke(ctx, t, cx, -h, '#8a5a4a', 0.22, 60 + k, 10, 260, 1.8); }
    glow(ctx, 0, -300, 900, '#ff8a40', 0.14);
    for (let k = 0; k < 4; k++) { const cx = -380 + k * 230, h = 520 + (k % 2) * 140;
        ctx.fillStyle = lg(ctx, cx - 24, 0, cx + 24, 0, [[0, '#0c0c12'], [0.6, '#24222a'], [1, '#08080c']]); ctx.beginPath(); ctx.moveTo(cx - 28, 0); ctx.lineTo(cx - 20, -h); ctx.lineTo(cx + 20, -h); ctx.lineTo(cx + 28, 0); ctx.fill();
        ctx.fillStyle = 'rgba(255,150,90,0.25)'; ctx.fillRect(cx - 20, -h, 40, 10); const bl = Math.sin(t * 3 + k * 1.7) > 0.3; if (bl) glow(ctx, cx, -h - 10, 30, '#ff2a1a', 0.9); }
    // the halls
    const halls = [[-560, -260, 360, 260], [-200, -340, 420, 340], [220, -230, 380, 230], [-640, -150, 1300, 150]];
    for (const [hx0, hy, w, h] of halls) { ctx.fillStyle = '#0e0e16'; ctx.fillRect(hx0, hy, w, h + 2);
        ctx.beginPath(); for (let q = 0; q < w / 70; q++) { ctx.moveTo(hx0 + q * 70, hy); ctx.lineTo(hx0 + q * 70 + 60, hy - 40); ctx.lineTo(hx0 + q * 70 + 60, hy); } ctx.fill();
        for (let wy = hy + 30; wy < hy + h - 20; wy += 46) for (let wx = hx0 + 20; wx < hx0 + w - 30; wx += 38) { const on = r() < 0.55, fl = 0.8 + 0.2 * Math.sin(t * 9 + wx * wy); if (on) { ctx.fillStyle = `rgba(255,${190 + r() * 40 | 0},${110 + r() * 40 | 0},${0.75 * fl})`; ctx.fillRect(wx, wy, 20, 26); } else r(); } }
    // tanks
    for (const [tx, tr] of [[520, 90], [700, 70]]) { ctx.fillStyle = lg(ctx, tx - tr, 0, tx + tr, 0, [[0, '#08080c'], [0.4, '#2a2830'], [1, '#08080c']]); ctx.fillRect(tx - tr, -200, tr * 2, 200); ellipse(ctx, tx, -200, tr, tr * 0.25); ctx.fill(); }
    // the effluent pipe: from the hall down the shore into the water (towards the viewer, right)
    ctx.strokeStyle = '#1a1a22'; ctx.lineWidth = 34; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(300, -40); ctx.lineTo(420, 10); ctx.lineTo(760, 60); ctx.stroke(); ctx.strokeStyle = 'rgba(255,170,110,0.3)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(300, -56); ctx.lineTo(420, -6); ctx.lineTo(760, 44); ctx.stroke();
    ctx.restore();
}
// ---------------------------------------------------------------- M1 · 24.733 the factory at night
shot(24.733, 26.5, (ctx, lt, t, dur) => {
    const T = DC_TOD.night, u = lt / dur, cam = { x: 0, y: 0, z: 1.0 + 0.08 * easeInOut(u, 2), r: 0 }, hit = decayFrom('odaiko', t, 0.6);
    L(ctx, cam, 0.1, () => { dcSky(ctx, T, -300, 1000, 860, 420, t); stars(ctx, t, 0.6, 11, 160, [-100, -100, 1300, 900], '#e8eeff'); glow(ctx, 860, 420, 60, '#f0f4ff', 0.9); });
    L(ctx, cam, 0.25, () => dcIslands(ctx, 990, T, 5, 2));
    // the factory and its reflection, broken into slices by the swell
    const fx = 520, fy = 1000;
    L(ctx, cam, 0.5, () => {
        ctx.fillStyle = lg(ctx, 0, 990, 0, 1920, [[0, '#0e1630'], [1, '#04060e']]); ctx.fillRect(-200, 990, 1500, 1000);
        ctx.save(); for (let k = 0; k < 40; k++) { const y0 = fy + k * 18, off = Math.sin(t * 2 + k * 0.9) * (4 + k * 0.6); ctx.save(); ctx.beginPath(); ctx.rect(-200, y0, 1500, 18); ctx.clip(); ctx.translate(off, fy * 2 + k * 2); ctx.scale(1, -1); ctx.globalAlpha = 0.45 * (1 - k / 40); dcFactoryNight(ctx, t, fx, fy, 1.05); ctx.restore(); } ctx.restore();
        dcFactoryNight(ctx, t, fx, fy, 1.05);
        // a slick under the pipe's mouth, catching the lights
        ctx.fillStyle = rg(ctx, 1240, 1080, 10, 360, [[0, 'rgba(160,170,190,0.25)'], [1, 'rgba(160,170,190,0)']]); ellipse(ctx, 1240, 1090, 420, 60); ctx.fill();
    });
    // the shore in front: a black bank of reeds and the sea wall, wind in the reeds
    L(ctx, cam, 1, () => { ctx.fillStyle = '#04050a'; ctx.beginPath(); ctx.moveTo(-200, 1700); ctx.quadraticCurveTo(400, 1640, 1300, 1720); ctx.lineTo(1300, 2000); ctx.lineTo(-200, 2000); ctx.fill();
        ctx.strokeStyle = '#06070c'; ctx.lineCap = 'round'; const r = rngFrom(8); for (let k = 0; k < 120; k++) { const x = r() * 1300 - 100, h = 80 + r() * 260, sw = Math.sin(t * 1.6 + x * 0.01) * 20 + fbm(t * 0.8, k) * 20; ctx.lineWidth = 3 + r() * 4; ctx.beginPath(); ctx.moveTo(x, 1760); ctx.quadraticCurveTo(x + sw * 0.4, 1760 - h * 0.5, x + sw, 1760 - h); ctx.stroke(); } });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 520, 760, 900, '#ff7a30', 0.12 + 0.18 * hit); ctx.restore();
}, { post: { grade: 'rgba(30,40,90,0.18)', vig: 1.0 }, name: 'M1 factory' });
// ---------------------------------------------------------------- M2 · 26.500 the outfall
shot(26.5, 28.267, (ctx, lt, t, dur) => {
    const T = DC_TOD.night, u = lt / dur, cam = { x: -20 + 40 * u, y: 0, z: 1.02 + 0.05 * u, r: 0 }, mew = decayFrom('mew', t, 0.5) * (t > 27.8 ? 1 : 0), spread = easeOut(span(t, 26.5, 28.2), 2);
    L(ctx, cam, 0.15, () => { dcSky(ctx, T, -300, 700, 300, 500, t); glow(ctx, 300, 300, 60, '#f0f4ff', 0.8); dcIslands(ctx, 700, T, 6, 2); });
    L(ctx, cam, 0.3, () => dcFactoryNight(ctx, t, 640, 700, 0.5, { seed: 22 }));
    // the bay, black, with the sheen spreading over it from the outfall: rainbow oil-film banding, silver
    L(ctx, cam, 0.7, () => {
        ctx.fillStyle = lg(ctx, 0, 700, 0, 1920, [[0, '#0e1630'], [1, '#03050a']]); ctx.fillRect(-200, 700, 1500, 1300);
        const cx = 360, cy = 1380; ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.32);
        for (let k = 0; k < 14; k++) { const rr = (120 + k * 70) * spread, hue = (k * 37 + t * 30) % 360; ctx.strokeStyle = `hsla(${hue},55%,${55 + k % 3 * 8}%,${0.22 * (1 - k / 14)})`; ctx.lineWidth = 30; ctx.beginPath(); for (let a = 0; a <= TAU + 0.01; a += 0.2) { const w = rr + fbm(a * 2 + t * 0.4, k) * 60; a ? ctx.lineTo(Math.cos(a) * w, Math.sin(a) * w) : ctx.moveTo(w, 0); } ctx.stroke(); }
        ctx.fillStyle = rg(ctx, 0, 0, 10, 900 * spread, [[0, 'rgba(200,210,225,0.35)'], [1, 'rgba(200,210,225,0)']]); ctx.beginPath(); ctx.arc(0, 0, 900 * spread + 1, 0, TAU); ctx.fill(); ctx.restore();
        ctx.strokeStyle = 'rgba(200,210,230,0.18)'; ctx.lineWidth = 2; const r = rngFrom(4); for (let k = 0; k < 60; k++) { const y = 760 + r() * 1100, x = r() * 1300 - 100; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40 + r() * 80, y); ctx.stroke(); }
    });
    // the pipe mouth: concrete, stained, the effluent falling from it, foaming where it hits
    L(ctx, cam, 1, () => {
        ctx.fillStyle = lg(ctx, 0, 900, 0, 1500, [[0, '#2a2a30'], [1, '#0c0c10']]); ctx.beginPath(); ctx.moveTo(-200, 860); ctx.lineTo(260, 980); ctx.lineTo(300, 1500); ctx.lineTo(-200, 1560); ctx.fill();
        ttGrime(ctx, -200, 860, 500, 700, 0.6, 9, 1);
        ctx.fillStyle = '#4a4a52'; ellipse(ctx, 250, 1180, 90, 170, 0.08); ctx.fill(); ctx.fillStyle = '#050508'; ellipse(ctx, 258, 1180, 66, 140, 0.08); ctx.fill();
        // the stream: a curtain of dark water with silvery threads, falling in an arc
        for (let k = 0; k < 26; k++) { const v = k / 25, y0 = 1080 + v * 200, ph = t * 12 + k; ctx.strokeStyle = k % 4 ? `rgba(60,64,70,0.7)` : `rgba(220,228,240,${0.5 + 0.3 * Math.sin(ph)})`; ctx.lineWidth = k % 4 ? 10 : 3;
            ctx.beginPath(); ctx.moveTo(270, y0); ctx.quadraticCurveTo(400 + v * 30, y0 - 20, 430 + v * 40 + Math.sin(ph) * 4, 1380); ctx.stroke(); }
        const r = rngFrom(6); for (let k = 0; k < 70; k++) { const a = r() * Math.PI, d = r() * 110, life = (t * 2 + r()) % 1; ctx.fillStyle = `rgba(230,235,240,${0.5 * (1 - life)})`; ctx.beginPath(); ctx.arc(450 + Math.cos(a) * d * (0.5 + life), 1385 - Math.sin(a) * 40 * life, 4 + r() * 6, 0, TAU); ctx.fill(); }
        ctx.fillStyle = 'rgba(230,235,240,0.5)'; ellipse(ctx, 450, 1390, 130, 24); ctx.fill();
        // the sea wall top right, and a cat on it: thin, its head up, mewing on the 27.88 hit
        ctx.fillStyle = '#16161e'; ctx.fillRect(560, 960, 800, 60); ctx.fillStyle = 'rgba(160,180,220,0.3)'; ctx.fillRect(560, 958, 800, 4);
        const p = catTrembleStand(t, 0.6, { head: { mouth: 0.05 + 0.75 * mew, yaw: -0.25, pitch: -0.3 * mew, squint: 0.4 * mew, ears: -0.3 * mew } }); p.neck = -0.6 - 0.3 * mew;
        catFig(ctx, 860, 962, 0.72, CATS.kuro, p, LT_NIGHT, t, { dir: -1 });
    });
    ctx.fillStyle = rg(ctx, 520, 1100, 400, 1300, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,6,0.55)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(30,40,90,0.18)', vig: 1.0 }, name: 'M2 outfall' });
// ---------------------------------------------------------------- M3 · 28.267 the food chain under the water
shot(28.267, 30.033, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: 0, y: -160 * easeInOut(u, 2), z: 1.0 + 0.06 * u, r: 0 }, eat = noteOn('hyoshigi', t, 0.2);
    L(ctx, cam, 0.2, () => { ctx.fillStyle = lg(ctx, 0, -400, 0, 2300, [[0, '#2a6a6a'], [0.3, '#0e3a44'], [1, '#02080e']]); ctx.fillRect(-300, -400, 1700, 2800);
        ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let k = 0; k < 7; k++) { const x = 100 + k * 150 + Math.sin(t * 0.7 + k) * 30; ctx.fillStyle = lg(ctx, 0, -300, 0, 1500, [[0, 'rgba(160,230,210,0.16)'], [1, 'rgba(160,230,210,0)']]); ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x + 70, -300); ctx.lineTo(x + 260, 1500); ctx.lineTo(x + 120, 1500); ctx.fill(); } ctx.restore();
        ttMotes(ctx, t, -100, -300, 1300, 2300, 90, '#a8e0d0', 0.35, 3); });
    // mercury sinking: silver droplets of different sizes
    L(ctx, cam, 0.6, () => { const r = rngFrom(9); for (let k = 0; k < 26; k++) { const x = r() * 1100, sp = 60 + r() * 120, y = ((r() * 2000 + (t - 28) * sp) % 2000) - 200; dcHgDrop(ctx, x + Math.sin(t + k) * 10, y, 4 + r() * 9); } });
    L(ctx, cam, 1, () => {
        // plankton: tiny translucent green cells, each with a red dot of what it has taken in
        const r = rngFrom(13); for (let k = 0; k < 40; k++) { const x = r() * 1100, y = 300 + r() * 600 + Math.sin(t * 1.3 + k) * 14; ctx.fillStyle = 'rgba(140,230,170,0.5)'; ellipse(ctx, x, y, 10 + r() * 8, 6 + r() * 4, r() * 3); ctx.fill(); ctx.fillStyle = 'rgba(255,70,40,0.8)'; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, TAU); ctx.fill(); }
        // a school of small fish swimming through the plankton (left to right), each with a few red specks
        for (let k = 0; k < 9; k++) { const x = ((t - 28.2) * 300 + k * 90 + hash(k) * 160) % 1500 - 200, y = 980 + hash(k + 3) * 260 + Math.sin(t * 3 + k) * 20; dcFish(ctx, x, y, 0.8, Math.sin(t * 8 + k) * 0.08, 0, { col: '#9aaab4' }); dcHgSpecks(ctx, x, y, 60, 16, 6, t, k + 1, 0.9); }
        // the big fish, a sea bream, coming from the right, mouth opening as it takes one; dense with red
        const bx = lerp(1500, 500, easeOut(span(t, 28.5, 29.9), 2)), by = 1450 + Math.sin(t * 1.4) * 20;
        dcFish(ctx, bx, by, 3.4, Math.PI + Math.sin(t * 5) * 0.04, 0, { col: '#b8a8a0' }); dcHgSpecks(ctx, bx, by, 330, 90, 60 + 40 * eat, t, 77, 1);
    });
    ctx.fillStyle = rg(ctx, 540, 900, 300, 1300, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,4,8,0.6)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(20,70,80,0.15)', vig: 1.0 }, name: 'M3 food chain' });
// ---------------------------------------------------------------- M4 · 30.033 match cuts: net, grill, the cat, the chopsticks
shot(30.033, 31.8, (ctx, lt, t, dur) => {
    const B = 0.441667, k = Math.min(3, Math.floor(lt / B)), st = lt - k * B, pz = 1 + 0.05 * st / B;
    ctx.save(); ctx.translate(540, 960); ctx.scale(pz, pz); ctx.translate(-540, -960);
    // the fish is in the same place, the same size, in every cut: the eye at (540, 900)
    const fishAt = (o) => { dcFish(ctx, 540, 900, 4.2, 0.05, 1, o); dcHgSpecks(ctx, 540, 900, 420, 110, 90, t, 5, 0.8); };
    if (k === 0) { // in the net, dawn, wet
        const T = DC_TOD.dawn; dcSky(ctx, T, -200, 1920, 700, 400, t); ctx.fillStyle = 'rgba(20,20,40,0.4)'; ctx.fillRect(0, 0, W, H);
        fishAt({ col: '#b8c4cc' }); ctx.strokeStyle = 'rgba(40,36,30,0.8)'; ctx.lineWidth = 4; for (let q = -20; q < 30; q++) { ctx.beginPath(); ctx.moveTo(q * 60, 0); ctx.lineTo(q * 60 + 900, 1920); ctx.moveTo(q * 60, 0); ctx.lineTo(q * 60 - 900, 1920); ctx.stroke(); }
    } else if (k === 1) { // on the grill over charcoal
        ctx.fillStyle = '#1a0c08'; ctx.fillRect(0, 0, W, H); ttCoals(ctx, 540, 1300, 1100, 600, t, 1, 4); glow(ctx, 540, 1100, 800, '#ff6a20', 0.4);
        fishAt({ grilled: true }); ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 10; for (let q = 0; q < 10; q++) { ctx.beginPath(); ctx.moveTo(q * 120 - 40, 700); ctx.lineTo(q * 120 - 40, 1100); ctx.stroke(); }
        ttSmoke(ctx, t, 540, 800, '#c8b8a8', 0.2, 4, 8, 500, 1.5);
    } else if (k === 2) { // the cat's jaws on it (the mew at 30.92)
        const T = DC_TOD.dawn; ctx.fillStyle = lg(ctx, 0, 0, 0, 1920, [[0, '#2a2236'], [1, '#6a4a3a']]); ctx.fillRect(0, 0, W, H);
        fishAt({ col: '#a8b4bc' }); const p = catEat(t, 1.4); catHead(ctx, 880, 600, 2.6, CATS.mike, Object.assign({}, p.head, { yaw: -0.45, pitch: 0.4, mouth: 0.5 + 0.2 * Math.sin(t * 15) }), LT_DAWNF, t);
    } else { // lifted by chopsticks to a child's mouth, lamp-lit
        ctx.fillStyle = '#20120e'; ctx.fillRect(0, 0, W, H); glow(ctx, 600, 400, 800, '#ffb860', 0.3);
        softA(ctx, 'm4girl', 4, c => hvFace(c, 560, 420, 1.1, DC.girl, hx('joy', 'tender', 0.5, { lookY: 0.5, jaw: 0.25, still: 1 }), LT_LAMP_D, t));
        fishAt({ grilled: true }); dcChopsticks(ctx, 900, 1300, -2.3, 520, 0.08);
    }
    ctx.restore();
    // a hard flash-frame on each cut
    if (st < 0.05) { ctx.fillStyle = `rgba(255,240,230,${0.5 * (1 - st / 0.05)})`; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = rg(ctx, 540, 900, 350, 1250, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.55)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(80,30,30,0.12)', vig: 1.0 }, name: 'M4 match cuts' });
// ---------------------------------------------------------------- M5 · 31.800 the nerves
const DC_NEU = (() => { const r = rngFrom(31), N = []; for (let k = 0; k < 16; k++) { const x = 80 + r() * 920, y = 120 + r() * 1700, br = []; for (let q = 0; q < 6; q++) { const a = r() * TAU; let px = x, py = y, aa = a; const seg = []; for (let s = 0; s < 5; s++) { aa += (r() - 0.5) * 0.9; const L_ = 50 + r() * 60; const nx = px + Math.cos(aa) * L_, ny = py + Math.sin(aa) * L_; seg.push([px, py, nx, ny, 14 - s * 2.4]); px = nx; py = ny; } br.push(seg); } N.push({ x, y, r: 36 + r() * 20, br, hit: 32.0 + r() * 1.4 }); } return N; })();
shot(31.8, 33.567, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: 0, y: 0, z: 1.0 + 0.12 * easeIn(u, 2), r: 0.02 * u };
    L(ctx, cam, 0.3, () => { ctx.fillStyle = rg(ctx, 540, 900, 100, 1400, [[0, '#141a3a'], [1, '#04050e']]); ctx.fillRect(-300, -300, 1700, 2600); ttMotes(ctx, t, -100, -100, 1300, 2100, 70, '#8a9ad8', 0.3, 5); });
    L(ctx, cam, 1, () => {
        ctx.lineCap = 'round';
        for (const n of DC_NEU) { const dmg = smooth(span(t, n.hit, n.hit + 0.5)), fl = Math.exp(-Math.max(0, t - n.hit) / 0.12) * (t > n.hit ? 1 : 0);
            for (const seg of n.br) seg.forEach(([a, b, c, d, w], s) => { const gap = dmg * (0.2 + 0.5 * hash(a + b)); if (s > 4 - 3 * dmg) return;
                const cc = ttM('#7a8ad8', '#c83a2a', dmg), x1 = lerp(a, c, 1 - gap), y1 = lerp(b, d, 1 - gap); ctx.strokeStyle = cc; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(x1, y1); ctx.stroke();
                // a travelling pulse (healthy nerves fire gold)
                const ph = ((t * 2.2 + n.x * 0.01 + s * 0.2) % 1); if (dmg < 0.5 && s < 3) { ctx.fillStyle = `rgba(255,220,140,${0.8 * (1 - dmg * 2)})`; ctx.beginPath(); ctx.arc(lerp(a, c, ph), lerp(b, d, ph), w * 0.6, 0, TAU); ctx.fill(); } });
            ctx.fillStyle = rg(ctx, n.x - 10, n.y - 10, 4, n.r * 1.2, [[0, ttM('#e0e8ff', '#ffb0a0', dmg)], [0.6, ttM('#6a7ac8', '#a82a2a', dmg)], [1, ttM('#1a2050', '#3a0808', dmg)]]); ctx.beginPath(); ctx.arc(n.x, n.y, n.r * (1 - 0.25 * dmg), 0, TAU); ctx.fill();
            if (fl > 0.02) glow(ctx, n.x, n.y, 200, '#ff4020', 0.7 * fl);
            if (dmg > 0.2) dcHgSpecks(ctx, n.x, n.y, n.r * 1.4, n.r * 1.4, 10, t, n.x | 0, dmg); }
        // the mercury drifting in from above
        const r = rngFrom(41); for (let k = 0; k < 30; k++) { const x = r() * 1100, y = ((r() * 1900 + (t - 31.8) * (200 + r() * 200)) % 2100) - 100; dcHgDrop(ctx, x, y, 4 + r() * 6); }
    });
    ctx.fillStyle = rg(ctx, 540, 900, 300, 1200, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.6)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(40,20,60,0.15)', vig: 1.0 }, name: 'M5 nerves' });
// ---------------------------------------------------------------- M6 · 33.567 the cat's eyes, the damage behind them
shot(33.567, 35.333, (ctx, lt, t, dur) => {
    const u = lt / dur, z = 1 + 0.1 * easeIn(u, 2), hit = decayFrom('hyoshigi', t, 0.15);
    ctx.save(); ctx.translate(540, 800); ctx.scale(z, z); ctx.translate(-540, -800);
    catEyesECU(ctx, CATS.mike, 540, 800, 1.14, t, { x: 0.2, key: '#ffb0a0', amb: '#1a0a14', rim: '#ff6a50', rimK: 1.2, k: 0.9 }, { pupil: 0.6 + 0.4 * smooth(span(t, 33.6, 34.4)), open: 1.15, nyst: 1, trem: 0.6, wet: 0.9, third: 0.15 });
    ctx.restore();
    // the damage: red vessels / nerve tracks glowing up through the fur from the edges, pulsing with the clap
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round'; const r = rngFrom(51), grow = easeOut(span(t, 33.6, 35.2), 2);
    for (let k = 0; k < 24; k++) { const side = k % 2 ? 1 : -1; let x = side > 0 ? 1120 : -40, y = 200 + r() * 1500, a = side > 0 ? Math.PI + (r() - 0.5) : (r() - 0.5); ctx.strokeStyle = `rgba(255,50,30,${(0.25 + 0.35 * hit) * grow})`; ctx.lineWidth = 5 + r() * 4; ctx.beginPath(); ctx.moveTo(x, y);
        for (let s = 0; s < 7 * grow; s++) { a += (r() - 0.5) * 0.8; x += Math.cos(a) * 60; y += Math.sin(a) * 60; ctx.lineTo(x, y); } ctx.stroke(); }
    ctx.restore(); glow(ctx, 540, 800, 900, '#ff2010', 0.1 + 0.15 * hit);
    ctx.fillStyle = rg(ctx, 540, 800, 400, 1300, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(10,0,0,0.65)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(90,20,20,0.15)', vig: 1.1 }, name: 'M6 eyes' });
