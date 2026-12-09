// ============================================================================
// THE DANCING CATS · V2 · THE VILLAGE (7.067 – 12.367): the bay that fed everyone, and what it fed them.
//  7.067  F1  on the water at sunrise: father and neighbour haul the net over the gunwale hand over hand, a pull on
//             every kick; the net comes up streaming water and silver fish; boats and their reflections behind; wind
//  8.833  F2  on the pier, plank level: the catch flapping on the wet boards; the calico eats a fish the men threw
//             away; the girl crouches and holds out a fish head to it, smiling (on the clap it takes it)
// 10.600  D1  supper at home under the lamp: the whole family round the low table; the father lays fish in his
//             daughter's bowl; at the open door the cat eats from its dish
// ============================================================================
'use strict';
const LT_SUNRISE = { x: 0.55, key: '#ffcf98', amb: '#2a2038', rim: '#ffd8a8', rimK: 1.3, k: 1 };
// the cat crouched over food: head down at the paws, jaw working
function catEat(t, k = 1, o = {}) {
    const chew = Math.abs(Math.sin(t * 7.5)), tug = Math.max(0, Math.sin(t * 1.9)) * 0.5;
    return catPose({ sx: 112, sy: -212, hx: -112, hy: -222, arch: 0.18, neck: 0.95 + 0.06 * Math.sin(t * 2.2) - tug * 0.2, headY: 18, headX: 6, claw: 0,
        feet: { FN: [150, 0], FF: [118, 0], HN: [-120, 0], HF: [-150, 0] }, tail: { a: -2.6, curl: 0.5, wag: 0.4 },
        head: Object.assign({ pitch: 0.35, yaw: 0.35, mouth: 0.08 + 0.22 * chew * k, squint: 0.35, ears: 0.1, pupil: 0.3, whisk: 0.3 }, o.head || {}) });
}
// a hauled net: the head rope over the gunwale, the mesh bellying down into the water, fish caught in it, dripping
function dcNetHaul(ctx, t, x0, y0, x1, y1, depth, T, o = {}) {
    const nc = o.col || '#5a6a72', cols = 22, rows = 10, sw = Math.sin(t * 1.6) * 10;
    const P = (i, j) => { const u = i / cols, v = j / rows, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + v * depth * (0.55 + 0.45 * Math.sin(u * Math.PI)); return [x + sw * v + Math.sin(t * 2 + u * 6) * 6 * v, y]; };
    // the water-heavy mass, darker where it bunches
    ctx.save(); ctx.beginPath(); for (let i = 0; i <= cols; i++) { const [px, py] = P(i, 0); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } for (let i = cols; i >= 0; i--) { const [px, py] = P(i, rows); ctx.lineTo(px, py); } ctx.closePath();
    ctx.fillStyle = col(nc, 0.28); ctx.fill(); ctx.clip();
    // fish caught in the mesh: silver flanks flashing as the net swings
    const r = rngFrom(o.seed || 3); for (let k = 0; k < (o.fish ?? 16); k++) { const i = 1 + r() * (cols - 2), j = 2 + r() * (rows - 3), [fx, fy] = P(i, j), a = (r() - 0.5) * 1.4 + Math.sin(t * 6 + k) * 0.25;
        dcFish(ctx, fx, fy, 0.38 + r() * 0.2, a, 0, { col: r() < 0.5 ? '#b8c4cc' : '#9aa8b4' }); if (Math.sin(t * 5 + k * 1.7) > 0.85) glow(ctx, fx, fy - 4, 40, '#fff6e0', 0.5); }
    ctx.restore();
    ctx.strokeStyle = col(nc, 0.85); ctx.lineWidth = 1.6;
    for (let j = 0; j <= rows; j++) { ctx.beginPath(); for (let i = 0; i <= cols; i++) { const [px, py] = P(i, j); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
    for (let i = 0; i <= cols; i++) { ctx.beginPath(); for (let j = 0; j <= rows; j++) { const [px, py] = P(i, j); j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
    // head rope with cork floats
    ctx.strokeStyle = '#8a7650'; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= cols; i++) { const [px, py] = P(i, 0); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    ctx.fillStyle = '#c87a3a'; for (let i = 1; i < cols; i += 3) { const [px, py] = P(i, 0); ellipse(ctx, px, py, 11, 8); ctx.fill(); }
    // water streaming off the mesh: drops falling from the lowest knots, catching the sun
    const R = rngFrom(11); for (let k = 0; k < 60; k++) { const i = R() * cols, [px, py] = P(i, rows), ph = (t * (1.4 + R()) + R()) % 1, yy = py + ph * ph * 260;
        ctx.fillStyle = `rgba(255,236,200,${0.7 * (1 - ph)})`; ellipse(ctx, px, yy, 2.4, 5 + ph * 6); ctx.fill(); }
}
// a fish flapping on the planks: a hop, a twist, the tail slapping (seeded so each fish has its own rhythm)
function dcFlop(ctx, x, y, s, t, seed, T) {
    const r = rngFrom(seed), per = 0.5 + r() * 0.5, ph = ((t + r() * 3) % per) / per, hop = Math.sin(ph * Math.PI) * (ph < 0.6 ? 1 : 0), a = (r() - 0.5) * 0.8 + Math.sin(t * 9 + seed) * 0.3 * hop;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.55); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(ctx, 0, 0, 120 * s, 30 * s); ctx.fill(); ctx.restore();
    dcFish(ctx, x, y - 14 * s - hop * 40 * s, s, a + (r() < 0.5 ? Math.PI : 0) * 0, 0, { col: r() < 0.5 ? '#b8c4cc' : '#a4b0bc' });
    if (hop > 0.6) { ctx.fillStyle = 'rgba(255,240,220,0.6)'; for (let k = 0; k < 5; k++) ellipse(ctx, x + (k - 2) * 26 * s, y - 20 * s - hop * 30 * s * (1 + k % 2), 3, 3); ctx.fill(); }
}
// ---------------------------------------------------------------- F1 · 7.067 hauling the net
shot(7.067, 8.833, (ctx, lt, t, dur) => {
    const T = DC_TOD.dawn, kick = noteOn('kick', t, 0.12), pull = Math.sin(((t - 7.067) / BM.beat) * Math.PI);   // hand over hand: one hand per beat
    const cam = { x: -40 + lt * 40, y: 10 * Math.sin(t * 1.3), z: 1.03 + lt * 0.02, r: 0.012 * Math.sin(t * 1.1) };   // the camera rides the swell
    L(ctx, cam, 0.06, () => dcSky(ctx, T, -500, 980, 820, 950, t));
    L(ctx, cam, 0.12, () => { dcIslands(ctx, 974, T, 3, 3); dcFactoryFar(ctx, 140, 950, 0.45, t, T); });
    L(ctx, cam, 0.25, () => { dcSea(ctx, t, 974, 2200, T, 820); dcGulls(ctx, t, 400, 520, 7, 1.2, T, 8);
        dcBoat(ctx, 860, 1060, 0.4, t + 1, T, { dir: -1, flag: '#e8e2d0' }); dcBoat(ctx, 160, 1100, 0.52, t + 3, T, { dir: 1 }); });
    // the men behind the gunwale (busts) with their arms over it
    const Lt = LT_SUNRISE, rock = Math.sin(t * 1.1) * 0.03;
    L(ctx, cam, 0.85, () => { ctx.save(); ctx.translate(540, 1300); ctx.rotate(rock); ctx.translate(-540, -1300);
        // the neighbour at the stern, behind, coiling the rope
        hvFace(ctx, 200, 860, 0.66, DC.neigh, hx('focus', 'joy', 0.2, { lookX: 0.4, lookY: 0.4, yaw: 0.3, squint: 0.4, pitch: 0.1 }), Lt, t);
        // the father, hauling: leaning back on each pull
        const P = DC.father, fx = 600 + 10 * pull, fy = 800 + 12 * Math.abs(pull), fs = 0.86;
        hvFace(ctx, fx, fy, fs, P, hx('effort', 'joy', 0.35, { lookX: 0.35, lookY: 0.45, yaw: 0.2, pitch: 0.12 + 0.04 * Math.abs(pull), squint: 0.4, still: 0.5 }), Lt, t);
        const [lsx, lsy] = hvShoulder(fx, fy, fs, P, -1), [rsx, rsy] = hvShoulder(fx, fy, fs, P, 1);
        const hA = [760 + 50 * pull, 1150 - 60 * Math.max(0, pull)], hB = [900 - 50 * pull, 1150 - 60 * Math.max(0, -pull)];
        hvArm(ctx, lsx + 60, lsy + 10, 600, 1260, hA[0], hA[1], 0.78, P, Lt, { soft: true, sleeve: { col: '#2a3a5a', len: 0.7 }, hand: { curl: 0.75, side: 1, back: true } });
        hvArm(ctx, rsx - 30, rsy + 10, 960, 1280, hB[0], hB[1], 0.78, P, Lt, { soft: true, sleeve: { col: '#2a3a5a', len: 0.7 }, hand: { curl: 0.75, side: -1, back: true } });
        // the hull's side, seen from the water: tarred planks from the gunwale down to the waterline
        const gy = 1230; ctx.fillStyle = lg(ctx, 0, gy, 0, 1560, [[0, '#6a5038'], [0.15, '#4a3626'], [1, '#1e140e']]); ctx.beginPath(); ctx.moveTo(-200, gy + 30); ctx.quadraticCurveTo(540, gy - 20, 1300, gy + 10); ctx.lineTo(1300, 1560); ctx.lineTo(-200, 1560); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(20,12,8,0.6)'; ctx.lineWidth = 3; for (let k = 1; k < 7; k++) { ctx.beginPath(); ctx.moveTo(-200, gy + 30 + k * 48); ctx.quadraticCurveTo(540, gy - 20 + k * 50, 1300, gy + 10 + k * 47); ctx.stroke(); }
        ttGrime(ctx, -200, gy, 1500, 330, 0.4, 6, 0.8);
        ctx.strokeStyle = '#b89a70'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-200, gy + 30); ctx.quadraticCurveTo(540, gy - 20, 1300, gy + 10); ctx.stroke();
        ctx.strokeStyle = col(Lt.key, 0.6); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-200, gy + 22); ctx.quadraticCurveTo(540, gy - 28, 1300, gy + 2); ctx.stroke();
        // the hands over the gunwale; the net coming up over it, streaming
        dcNetHaul(ctx, t, 700, 1180, 1240, 1250, 520, T, { seed: 4 });
        ctx.restore(); });
    // the water in front: the hull's dark reflection broken by ripples, the sun's glitter
    L(ctx, cam, 1, () => { ctx.fillStyle = lg(ctx, 0, 1550, 0, 1920, [[0, '#24202e'], [1, '#141420']]); ctx.fillRect(-300, 1550, 1700, 500);
        const r = rngFrom(2); for (let k = 0; k < 90; k++) { const y = 1560 + Math.pow(r(), 1.4) * 400, x = ((r() * 1600 + t * 30 * (r() - 0.3)) % 1600) - 200, w = 20 + r() * 120; ctx.strokeStyle = `rgba(255,${190 + r() * 50 | 0},150,${0.15 + 0.35 * Math.max(0, Math.sin(t * 3 + k))})`; ctx.lineWidth = 2 + r() * 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke(); } });
    // spray and the wind across the lens
    softA(ctx, 'f1fg', 4, c => { c.fillStyle = 'rgba(255,240,220,0.5)'; const r = rngFrom(5); for (let k = 0; k < 30; k++) { const ph = (t * (0.6 + r()) + r()) % 1; c.beginPath(); c.arc(-100 + r() * 1300 + ph * 300, 1900 - ph * 700 * r(), 3 + r() * 8, 0, TAU); c.fill(); } });
    flash(ctx, 0.08 * kick, '255,230,200');
}, { post: { grade: 'rgba(80,50,90,0.1)', vig: 0.85 }, name: 'F1 hauling' });
// ---------------------------------------------------------------- F2 · 8.833 the catch on the pier; the cat eats
shot(8.833, 10.6, (ctx, lt, t, dur) => {
    const T = DC_TOD.day, cam = { x: 30 - lt * 40, y: 0, z: 1.02 + lt * 0.03, r: 0 }, take = smooth(span(t, 9.25, 9.45));   // the clap at 9.28: it snatches the head
    soft(ctx, 'f2bg', 4, c => dcDock(c, t, { x: cam.x, y: -60, z: 1.1, r: 0 }, { hz: 820, tod: 'day', props: false, sunX: 900 }));
    L(ctx, cam, 1, () => {
        // the baskets and the flapping catch (foreground, sharp)
        dcBasket(ctx, 980, 1250, 1.2, T, t);
        // the girl, crouched at the right, holding out a fish head; she laughs when the cat takes it
        const G = DC.girl, gx = 980, gy = 860, gs = 0.98;
        hvFace(ctx, gx, gy, gs, G, hx('tender', 'joy', take * 0.9, { lookX: -0.45, lookY: 0.5, yaw: -0.25, pitch: 0.12 }), LT_DAY_DC, t);
        const [sx, sy] = hvShoulder(gx, gy, gs, G, -1), hx_ = lerp(610, 660, take), hy_ = lerp(1450, 1400, take);
        hvArm(ctx, sx + 30, sy + 20, 700, 1480, hx_, hy_, 0.82, G, LT_DAY_DC, { soft: true, sleeve: { col: '#a8302c', len: 0.75 }, hand: { curl: 0.5, side: 1, back: true } });
        if (take < 1) dcFish(ctx, hx_ - 30 - 60 * take, hy_ + 30 + 40 * take, 0.55, 1.2, 1, { col: '#a8b4bc' });
        // the calico, eating at her hand
        const p = catEat(t); if (take > 0 && take < 1) { p.neck -= 0.3 * Math.sin(take * Math.PI); p.headX = (p.headX || 0) + 30 * Math.sin(take * Math.PI); }
        catFig(ctx, 250, 1640, 1.45, CATS.mike, p, LT_DAY_DC, t, { dir: 1 });
        if (take >= 1) dcFish(ctx, 520, 1590, 0.5, 0.2, 1, { col: '#a8b4bc' });
        // fish on the planks in front, still alive
        dcFlop(ctx, 160, 1840, 1.5, t, 3, T); dcFlop(ctx, 860, 1800, 1.4, t, 5, T);
    });
}, { post: { grade: 'rgba(60,70,90,0.08)', vig: 0.8 }, name: 'F2 the catch' });
const LT_DAY_DC = { x: 0.5, key: '#fff0d8', amb: '#2a3040', rim: '#fff4e0', rimK: 0.9, k: 1 };
// ---------------------------------------------------------------- D1 · 10.600 supper: the whole family, fish every day
shot(10.6, 12.367, (ctx, lt, t, dur) => {
    const Lt = LT_LAMP_D, cam = { x: 30 - lt * 30, y: -10, z: 1.0 + lt * 0.03, r: 0 }, serve = smooth(span(t, 10.75, 11.3)) * (1 - smooth(span(t, 11.6, 12.1)));
    soft(ctx, 'd1bg', 2, c => dcHome(c, t, cam, { lampX: 560, lampY: 220, flicker: 1 }));
    ctx.fillStyle = 'rgba(18,8,10,0.3)'; ctx.fillRect(0, 0, W, H); glow(ctx, 560, 260, 380, '#ffcf80', 0.3);
    L(ctx, cam, 1, () => {
        // the grandmother at the back, the girl right, the mother left, the father nearest (right)
        hvFace(ctx, 640, 700, 0.54, DC.grand, hx('tender', 'joy', 0.3, { lookX: 0.3, lookY: 0.4, yaw: 0.1, pitch: 0.1 }), Lt, t);
        hvFace(ctx, 360, 760, 0.6, DC_MOTHER_HOME, hx('joy', 'tender', 0.4, { lookX: 0.5, lookY: 0.35, yaw: 0.3, pitch: 0.08 }), Lt, t);
        hvFace(ctx, 880, 850, 0.64, DC.girl, hx('joy', 'laughing', 0.4 * serve, { lookX: -0.4, lookY: 0.45, yaw: -0.25, pitch: 0.1 }), Lt, t);
        const P = DC_FATHER_HOME, fx = 240, fy = 1000, fs = 0.8;
        hvFace(ctx, fx, fy, fs, P, hx('tender', 'joy', 0.5, { lookX: 0.6, lookY: 0.45, yaw: 0.45, pitch: 0.12 }), Lt, t);
        ctx.fillStyle = lg(ctx, 0, 1520, 0, 1800, [[0, 'rgba(14,8,8,0)'], [0.25, 'rgba(14,8,8,0.92)'], [1, 'rgba(8,4,4,0.97)']]); ctx.fillRect(-100, 1520, W + 200, 500);
        dcChabudai(ctx, t, 540, 1500, 1.5, { rice: [[-300, -30], [280, -40], [-40, -80]], soup: [[-170, 24], [160, 20]] });
        // his arm reaching with chopsticks: a piece of fish carried to his daughter's bowl
        const [sx, sy] = hvShoulder(fx, fy, fs, P, 1), wx = lerp(470, 760, serve), wy = lerp(1400, 1380 - 40 * Math.sin(serve * Math.PI), serve);
        hvArm(ctx, sx - 30, sy + 20, 560, 1490, wx, wy, 0.7, P, Lt, { soft: true, sleeve: { col: '#3a4048', len: 0.8 }, hand: { curl: 0.55, side: -1, back: true } });
        const tip = dcChopsticks(ctx, wx + 10, wy, 0.6, 200, 0.05); if (serve > 0.05 && serve < 0.98) dcFlake(ctx, tip[0], tip[1] + 6, 1.1, 0.4);
    });
    // the cat at the open door (left), eating from its dish in the blue night light
    softA(ctx, 'd1cat', 3, c => { catFig(c, 200, 1930, 1.0, CATS.mike, catEat(t), Lt, t, { dir: 1 }); c.fillStyle = '#c8c0b0'; ellipse(c, 350, 1915, 60, 15); c.fill(); dcFish(c, 350, 1902, 0.6, 0.1, 1, { grilled: true }); });
    ctx.fillStyle = rg(ctx, 560, 900, 420, 1300, [[0, 'rgba(8,4,8,0)'], [1, 'rgba(8,4,8,0.55)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(90,50,40,0.12)', vig: 1.0 }, name: 'D1 supper' });
