// ============================================================================
// PART D · 44.348 – 61.739 s : CLIMAX (the rain: hydrophobia), the map of Bali, the hospital, the empty beds,
// mourning, prevention, the final hit on the glass and the loop to frame 0.
// Music: CLIMAX gong 44.348 (drops double the melody), angsel 47.174, riser/fill 50.435/50.87, gong 51.304,
// angsel 54.130, kempur 54.783, riser/fill 56.957/57.391, final phrase 58.261, fill 59.13, FINAL HIT 60.0,
// last drops E6 B5 G5 F5 at 60.870–61.522.
// ============================================================================
'use strict';
// ---------------------------------------------------------------- 44.348 – 46.087  CLIMAX: lightning, the shutters burst open, rain pours in; he convulses in the corner
shot(44.348, 46.087, (ctx, tl, t) => {
    const lt = Math.max(Math.exp(-(t - 44.348) / 0.12), 0.6 * Math.exp(-Math.max(0, t - 45.0) / 0.1) * (t > 45.0 ? 1 : 0));
    const c = hpCam([[0, { x: 0, y: 0, z: 1.18 }], [1.739, { x: 0, y: 0, z: 1.02 }]], tl, t, { drift: 6, kick: 0.012, shake: 8 * Math.exp(-(t - 44.348) / 0.4) });
    setRoom(ctx, t, c, { lampX: 160, lampY: 1250, winX: 640, winY: 430, storm: true, rain: 1, shutter: 1 - easeOut(span(t, 44.348, 44.5), 2), lamp: 0.75 });
    L(ctx, c, 1.0, () => {
        // rain blowing in through the window onto the floor; each melody drop is a big splash by his feet
        hpRain(ctx, t, 1, [420, 220, 520, 1500], { n: 160, slant: -0.35, v: 2400, a: 1.1, seed: 8 });
        for (const e of evsIn('drop_melody', t - 0.8, t + 0.01)) hpSplash(ctx, 300 + hash(e.t * 3) * 500, 1700, t, e.t, 1.2, Math.floor(e.t * 100), { n: 12 });
        const cv = pulses(evsIn('kick', 44.3, 46.1), t, 0.09, 0.02), tr = tremor(t, 2.5, 6);
        face(ctx, 820 + tr.x, 980 + tr.y, 1.15, hpSick(1), { yaw: -0.35, lookX: -0.9, lookY: -0.4, browIn: 1, browUp: 1, wide: 1, open: 1.35, jaw: 0.75 + 0.2 * cv, spasm: 1, swallow: cv, pitch: -0.6 * cv - 0.2, roll: 0.2, shoulders: 0.7 * cv + 0.3, sweat: 1, tear: 0.8, stream: 0.6 }, { x: -0.6, key: '#c8d8ff', amb: '#060810', rim: '#e0e8ff', rimK: 0.9, k: 0.8 + 0.6 * lt }, t);
        // V3: his hand thrown up against the rain blowing in (palm out, fingers together), the arm in his shirt sleeve
        // V4: a bent arm, not a pole: the upper arm from his shoulder to the elbow low in front of him, the forearm
        // raised in front of his face, the palm turned to the rain. It jerks on every kick (the spasm) and the fingers
        // clench and release; the forearm keeps its length so the hand never detaches.
        { const sl = HP.made.shirt, sh = [700 + tr.x * 0.5, 1420], el = [400 + tr.x * 0.6 + 14 * cv, 1300 + tr.y * 0.6], ang = 0.12 + 0.2 * cv + 0.04 * Math.sin(t * 31), fl = 400;
          const hx = el[0] + Math.sin(ang) * fl, hy = el[1] - Math.cos(ang) * fl;
          ctx.fillStyle = lg(ctx, 0, 1250, 0, 1480, [[0, col(mix(sl, '#c8d8ff', 0.3))], [0.6, sl], [1, shade(sl, 0.5)]]); tube(ctx, sh[0], sh[1], el[0], el[1], 92, 70, 6); ctx.fill(); ctx.strokeStyle = 'rgba(20,10,10,0.7)'; ctx.lineWidth = 3.5; ctx.stroke();
          ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 4; for (const k of [-30, 25]) { ctx.beginPath(); ctx.moveTo(sh[0] - 60, sh[1] + k); ctx.quadraticCurveTo((sh[0] + el[0]) / 2, (sh[1] + el[1]) / 2 + k + 15, el[0] + 40, el[1] + k * 0.6); ctx.stroke(); }
          hand(ctx, hx, hy, 1.05, ang, -1, hpSick(1).skin, HL.moon, { curl: 0.18 + 0.35 * cv, spread: 0, back: false, armLen: fl / 1.05 + 30, sleeveFrom: 190, sleeveW: 56, flare: 1.15 });
          ctx.fillStyle = col(mix(sl, '#000000', 0.15)); ellipse(ctx, el[0], el[1], 62, 58); ctx.fill(); ctx.strokeStyle = 'rgba(20,10,10,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(el[0], el[1], 60, 1.2, 3.6); ctx.stroke();
          // rain beading and running on the forearm and the palm
          for (let k = 0; k < 6; k++) { const u = (hash(k * 3.1) + t * 0.8) % 1; hpDrop(ctx, hx - 30 + hash(k * 7.3) * 60 + Math.sin(ang) * 260 * u, hy + 40 + 300 * u, 5, 1, 0.7 * (1 - u)); } }
    });
    flash(ctx, 0.7 * lt, '220,230,255');
}, { post: { grade: 'rgba(40,70,170,0.24)', vig: 1.0 } });

// ---------------------------------------------------------------- 46.087 – 47.826  reflections: his face in the puddles, broken by every drop of the melody
shot(46.087, 47.826, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.739, { x: 0, y: 20, z: 1.15 }]], tl, t, { drift: 3, impact: 0.05 });
    fill(ctx, '#06070c');
    L(ctx, c, 1.0, () => {
        ctx.fillStyle = vgr(ctx, 0, 1920, [[0, '#14100c'], [1, '#0a0806']]); ctx.fillRect(-200, -200, W + 400, H + 400);
        const drops = evsIn('drop_melody', t - 1.3, t + 0.01).map(e => ({ t: e.t, x: 300 + hash(e.t * 7) * 480, y: 800 + hash(e.t * 11) * 500, R: 260 }));
        hpPuddle(ctx, 540, 1000, 520, 420, t, drops, { c0: 'rgba(50,70,110,0.85)', c1: 'rgba(14,18,30,0.9)', reflect: (x) => {
            const wob = drops.reduce((a, d) => a + Math.exp(-(t - d.t) / 0.4), 0);
            x.save(); x.translate(540 + Math.sin(t * 15) * 14 * wob, 940); x.scale(1 + 0.03 * Math.sin(t * 25) * wob, 1); face(x, 0, 0, 1.25, hpSick(1), { browIn: 1, browUp: 1, wide: 1, open: 1.3, jaw: 0.6, spasm: 1, sweat: 1, tear: 0.8, stream: 0.7 }, HL.moon, t); x.restore();
            x.fillStyle = 'rgba(20,40,90,0.35)'; x.fillRect(0, 500, W, 1000); } });
        // the drops falling into the frame, one per melody note
        for (const e of evsIn('drop_melody', t - 0.5, t + 0.5)) { const x = 300 + hash(e.t * 7) * 480, y = 800 + hash(e.t * 11) * 500; if (t < e.t) { const u = (e.t - t) / 0.5; hpDrop(ctx, x, y - u * u * 900, 14, 1.4, 1); } else hpSplash(ctx, x, y, t, e.t, 1.0, Math.floor(e.t * 100), { n: 10 }); }
    });
    hpRain(ctx, t, 0.5, [0, 0, W, H], { n: 120, slant: -0.2, a: 0.6, seed: 9 });
    impactBloom(ctx, t, 47.174, '#c0d0ff', 0.25, 0.25);
}, { post: { grade: 'rgba(40,70,170,0.24)', vig: 1.0 } });

// ---------------------------------------------------------------- 47.826 – 51.304  THE MAP: Bali; villages turn red from the Bukit peninsula outward, counting to 221
const BALI = [[114.43, -8.10], [114.60, -8.14], [114.80, -8.16], [115.00, -8.12], [115.10, -8.10], [115.30, -8.10], [115.45, -8.16], [115.55, -8.24], [115.65, -8.33], [115.71, -8.40], [115.68, -8.46], [115.60, -8.50], [115.51, -8.53], [115.40, -8.58], [115.30, -8.65], [115.26, -8.72], [115.24, -8.77], [115.23, -8.80], [115.20, -8.85], [115.12, -8.85], [115.09, -8.81], [115.13, -8.76], [115.16, -8.73], [115.13, -8.66], [115.08, -8.62], [114.95, -8.53], [114.80, -8.45], [114.65, -8.40], [114.50, -8.30], [114.44, -8.22]];
const MAPK = 760, MAP0 = [114.43, -8.10];
const mp = ([lo, la]) => [70 + (lo - MAP0[0]) * MAPK, 560 + (MAP0[1] - la) * MAPK];
let _VILL = null;
function villages() {
    if (_VILL) return _VILL;
    const poly = BALI.map(mp), inside = (x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
    const r = rngFrom(221), V = [], [ux, uy] = mp([115.17, -8.83]);       // Ungasan, Bukit peninsula: the first confirmed cases (Nov 2008)
    while (V.length < 260) { const x = 70 + r() * 980, y = 560 + r() * 600; if (inside(x, y)) V.push({ x, y, d: Math.hypot(x - ux, (y - uy) * 1.3) + r() * 120 }); }
    V.sort((a, b) => a.d - b.d); V.forEach((v, i) => v.i = i);
    return _VILL = V;
}
function baliMap(ctx, t, prog, o = {}) {
    // sea with a slow swell, the island with its mountain spine, villages as dots
    ctx.fillStyle = vgr(ctx, 0, 1920, [[0, '#06101c'], [1, '#020610']]); ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.strokeStyle = 'rgba(80,140,200,0.12)'; ctx.lineWidth = 2; for (let k = 0; k < 14; k++) { ctx.beginPath(); for (let x = -100; x < 1200; x += 30) { const y = 300 + k * 110 + Math.sin(x / 90 + t * 1.5 + k) * 8; x === -100 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
    const poly = BALI.map(mp);
    ctx.save(); ctx.shadowColor = 'rgba(120,200,255,0.6)'; ctx.shadowBlur = 30; pathPts(ctx, poly); ctx.fillStyle = '#1a2a22'; ctx.fill(); ctx.restore();
    ctx.save(); pathPts(ctx, poly); ctx.clip();
    ctx.fillStyle = rg(ctx, 760, 700, 20, 420, [[0, '#4a5a3a'], [1, '#1e2e24']]); ctx.fillRect(0, 400, W, 900);
    ctx.fillStyle = 'rgba(90,100,80,0.6)'; [[115.51, -8.34, 70], [115.38, -8.24, 50], [115.15, -8.28, 55], [114.85, -8.27, 45]].forEach(([lo, la, rr]) => { const [x, y] = mp([lo, la]); ctx.beginPath(); ctx.moveTo(x - rr, y + rr * 0.6); ctx.lineTo(x, y - rr * 0.7); ctx.lineTo(x + rr, y + rr * 0.6); ctx.fill(); });
    ctx.restore();
    pathPts(ctx, poly); ctx.strokeStyle = 'rgba(190,230,255,0.9)'; ctx.lineWidth = 4; ctx.stroke();
    // labels
    ctx.font = '700 26px Inter'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(220,235,245,0.75)';
    [['Mt Agung', 115.51, -8.30], ['Denpasar', 115.22, -8.62], ['Singaraja', 115.10, -8.17]].forEach(([n, lo, la]) => { const [x, y] = mp([lo, la]); ctx.fillText(n, x, y - 18); ctx.fillRect(x - 3, y - 3, 6, 6); });
    // villages
    const V = villages(), nRed = Math.round(prog * 221);
    V.forEach(v => {
        const red = v.i < nRed, ti = v.i / 221;
        if (red) { const age = clamp((prog - ti) * 6); glow(ctx, v.x, v.y, 26 + 30 * (1 - age), '#ff2a1a', 0.7); ctx.fillStyle = '#ff4a36'; ellipse(ctx, v.x, v.y, 6, 6); ctx.fill(); if (age < 1) { ctx.strokeStyle = `rgba(255,80,60,${1 - age})`; ctx.lineWidth = 3; ellipse(ctx, v.x, v.y, 10 + 30 * age, 10 + 30 * age); ctx.stroke(); } }
        else { ctx.fillStyle = 'rgba(220,240,230,0.55)'; ellipse(ctx, v.x, v.y, 4, 4); ctx.fill(); }
    });
}
function mapCounter(ctx, t, nRed) {
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const pop = 1 + 0.08 * decayFrom('drop_melody', t, 0.1);
    ctx.translate(540, 360); ctx.scale(pop, pop); ctx.font = '900 190px Inter'; ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(String(nRed), 0, 0); ctx.fillStyle = '#ff4a36'; ctx.fillText(String(nRed), 0, 0);
    ctx.restore();
}
shot(47.826, 51.304, (ctx, tl, t) => {
    // red spreads on the climax drops; the last villages fall on the fill; it locks at 221 on 50.87
    const nDrops = countEv('drop_melody', 47.8, t), prog = t >= 50.87 ? 1 : clamp(nDrops / 20 * 0.94 + 0.02 * (1 - decayFrom('drop_melody', t, 0.15)));
    const c = hpCam([[0, { x: 0, y: 140, z: 1.25 }], [2.0, { x: 0, y: 60, z: 1.0 }], [3.478, { x: 0, y: 60, z: 1.06 }]], tl, t, { drift: 3, kick: 0.006 });
    L(ctx, c, 1.0, () => baliMap(ctx, t, prog));
    mapCounter(ctx, t, Math.round(prog * 221));
    hpCutFlash(ctx, tl, '120,200,255', 0.4, 0.15);
    if (t >= 50.87) impactBloom(ctx, t, 50.87, '#ff3020', 0.3, 0.35);
}, { post: { grade: 'rgba(40,60,120,0.16)', vig: 0.85, grain: 0.06 } });

// V3 set dressing for the ward corridor (drawn in the corridor's perspective): notice boards, a clock, fans
function hospDressing(ctx, t) {
    const vx = 540, vy = 900;
    for (const sd of [-1, 1]) {
        // notices and a cross-stitched health poster on each wall, receding
        for (let k = 0; k < 3; k++) { const u = Math.pow((k + 0.6) / 3.4, 1.5), x = lerp(vx + sd * 150, vx + sd * 1000, u), y = lerp(vy - 70, 300, u), w = lerp(14, 150, u), h = w * 1.3;
            ctx.save(); ctx.translate(x, y); ctx.transform(1, sd * -0.3, 0, 1, 0, 0);
            ctx.fillStyle = k === 1 ? '#f2ead8' : '#e8f0f0'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = 'rgba(40,50,50,0.6)'; ctx.lineWidth = 2; ctx.strokeRect(-w / 2, -h / 2, w, h);
            ctx.fillStyle = k === 1 ? '#c83a2a' : '#3a7a7a'; ctx.fillRect(-w * 0.4, -h * 0.4, w * 0.8, h * 0.18); ctx.fillStyle = 'rgba(40,50,50,0.45)'; for (let r = 0; r < 4; r++) ctx.fillRect(-w * 0.4, -h * 0.1 + r * h * 0.12, w * 0.8 * (r % 2 ? 0.6 : 0.9), h * 0.05);
            ctx.restore(); }
    }
    // a clock over the far door; the second hand ticks on the kicks
    ctx.fillStyle = '#f4f4ee'; ellipse(ctx, vx, vy - 190, 30, 30); ctx.fill(); ctx.strokeStyle = '#3a4444'; ctx.lineWidth = 4; ctx.stroke();
    const sec = countEv('kick', 0, t) * TAU / 60; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(vx, vy - 190); ctx.lineTo(vx + Math.sin(sec) * 24, vy - 190 - Math.cos(sec) * 24); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(vx, vy - 190); ctx.lineTo(vx + 12, vy - 200); ctx.stroke();
    // ceiling fans turning
    for (const [x, y, s] of [[vx, 380, 0.6], [vx, 70, 1.2]]) { ctx.strokeStyle = '#4a5454'; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(x, y - 120 * s); ctx.lineTo(x, y); ctx.stroke();
        for (let k = 0; k < 3; k++) { const a = t * 9 + k * TAU / 3, bx = Math.cos(a) * 200 * s; ctx.fillStyle = 'rgba(70,84,84,0.85)'; ctx.beginPath(); ctx.ellipse(x + bx / 2, y + 4 * s, Math.abs(bx / 2) + 6 * s, 9 * s, 0, 0, TAU); ctx.fill(); }
        ctx.fillStyle = '#3a4444'; ellipse(ctx, x, y, 22 * s, 12 * s); ctx.fill(); }
}
// ---------------------------------------------------------------- 51.304 – 53.044  GONG: the hospital, overwhelmed: beds in the corridor, nurses hurrying (steps on the kicks)
shot(51.304, 53.044, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 100, z: 1.02 }], [1.739, { x: 0, y: 90, z: 1.12 }]], tl, t, { drift: 3 });
    setWard(ctx, t, c, { flicker: 1 });
    // V3: a real ward: beds with frames along both walls, a patient lying in every one (head on the pillow,
    // body under the blanket, an arm on top), relatives sitting with them, a masked nurse at a drip; notices,
    // a clock and ceiling fans on the walls. Patients shiver on the hats, the relatives lean in on the claps.
    L(ctx, c, 1.0, () => {
        const PAT = [hpSick(0.7), hpSick(0.5), hpSick(0.85), Object.assign({}, HP.wife, { skin: hpSick(0.7).skin }), Object.assign({}, HP.doc, { skin: hpSick(0.8).skin, outfit: null }), hpSick(0.6), Object.assign({}, HP.girl, { skin: hpSick(0.6).skin }), hpSick(0.9)];
        const REL = [Object.assign({}, HP.wife, { kebaya: '#f2d8a0', sash: '#5a8a4a', seed: 21 }), Object.assign({}, HP.made, { shirt: '#9ab0c8', seed: 23, beard: 0, age: 0.5 }), Object.assign({}, HP.girl, { child: false, age: 0.15, kebaya: '#e8c8d8', seed: 25 })];
        const lean = pulses(evsIn('clap', t - 1, t + 0.01), t, 0.18, 0.04);
        const beds = [[0.22, -1], [0.22, 1], [0.6, 1], [0.6, -1], [1.02, -1], [1.02, 1]];
        beds.forEach(([u, sd], i) => {
            // V4: not a mirror image: each bed is offset a little along and across the room
            const jx = [18, -26, 34, -12, -30, 22][i], jy = [-10, 14, 22, -18, 0, 26][i];
            const k = u * u, s = lerp(0.42, 1.0, k), x = 540 + sd * lerp(300, 450, k) + jx * s, y = lerp(1120, 1660, k) + jy * s, dir = u > 0.8 ? sd : -sd;   // the near beds turn their heads to the aisle
            // a relative sitting by the head of the bed (the mattress hides them from the chest down)
            // relatives sit by the middle beds, a masked nurse checks a drip at the far one: their busts are
            // clipped at the mattress so the bed hides them from the chest down
            const behind = (fn) => { ctx.save(); ctx.beginPath(); ctx.rect(-2000, -2000, 5000, y - 30 * s + 2000); ctx.clip(); fn(); ctx.restore(); };
            if (i === 2 || i === 3) { const R = REL[i === 3 ? 0 : 1], rx = x + dir * 60 * s, ry = y - 340 * s;
                behind(() => face(ctx, rx, ry + 12 * s * lean, 0.46 * s, R, { yaw: dir * 0.35, lookX: -dir * 0.5, lookY: 0.6, browIn: 0.9, browUp: 0.7, lid: 0.3, tear: 0.5, pitch: 0.3 + 0.2 * lean, blink: blinkAt(t, 30 + i) }, HL.neon, t)); }
            if (i === 1) { const nx = x - dir * 150 * s, ny = y - 350 * s, e = { yaw: -dir * 0.3, lookX: dir * 0.4, lookY: 0.3, browIn: 0.6, lid: 0.3, blink: blinkAt(t, 40) };
                behind(() => { face(ctx, nx, ny, 0.46 * s, HP.nurse, e, HL.neon, t); hpMask(ctx, nx, ny, 0.46 * s, e); }); }
            if (u < 0.8) hpCabinet(ctx, x - dir * 400 * s, y - 20 * s, s * 0.9, t);
            hpWardBed(ctx, x, y, s, t, { dir, iv: u < 0.8 && (i % 2 === 0 || i === 3) });
            hp4WardClutter(ctx, x, y, s, t, i, dir);
            const tr = tremor(t, 0.5 + 0.5 * decayFrom('kempli', t, 0.1), 7 + i);
            hpWardPatient(ctx, x + tr.x * s, y, s, t, PAT[i], { dir, seed: i * 1.7, rate: 4 + i * 0.6, blanket: ['#c8d8dc', '#d8d0c0', '#b8c8d0', '#d0d8c8', '#c8c0d8', '#d8dcd4', '#c0d0d4', '#d4ccc0'][i], ex: { lid: 0.4 + 0.3 * hash(i), browUp: 0.6, jaw: 0.15 } });
        });
        // the relative at the nearest bed reaches out and holds the patient's hand (fingers together)
    });
    impactBloom(ctx, t, 51.304, '#f0fff8', 0.4, 0.35);
}, { post: { grade: 'rgba(60,120,100,0.12)', vig: 0.85 } });

// ---------------------------------------------------------------- 53.044 – 54.783  the doctor, masked, exhausted; ANGSEL (54.13): she looks straight at us
shot(53.044, 54.783, (ctx, tl, t) => {
    const lk = easeOut(span(t, 54.13, 54.35), 3);
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.739, { x: 0, y: 0, z: 1.1 }]], tl, t, { drift: 3, impact: 0.04 });
    setWard(ctx, t, { x: c.x + 200, y: c.y, z: 1.3, r: 0 }, { flicker: 1 });
    L(ctx, { x: c.x + 200, y: c.y, z: 1.3, r: 0 }, 0.9, () => { hpCabinet(ctx, 80, 1180, 0.8, t); hpWardBed(ctx, 300, 1300, 0.8, t, { iv: true }); hpWardPatient(ctx, 300, 1300, 0.8, t, hpSick(0.8), { dir: 1 }); hpWardBed(ctx, 860, 1200, 0.6, t, { iv: true, dir: -1 }); hpWardPatient(ctx, 860, 1200, 0.6, t, hpSick(0.6), { dir: -1 }); }); hpBlurAll(ctx, 10);
    L(ctx, c, 1.0, () => {
        const P = HP.nurse, e = { yaw: 0.35 * (1 - lk), lookX: lerp(0.8, 0, lk), browIn: 0.8, browUp: 0.3, lid: 0.3, squint: 0.15, blink: blinkAt(t, 2), sweat: 0.5 };
        face(ctx, 560, 720, 1.4, P, e, HL.neon, t); hpMask(ctx, 560, 720, 1.4, e);
    });
}, { post: { grade: 'rgba(60,120,100,0.12)', vig: 0.9 } });

// ---------------------------------------------------------------- 54.783 – 56.522  KEMPUR: the empty ward at dawn; the last drops in the IV chambers slow
shot(54.783, 56.522, (ctx, tl, t) => {
    const c = hpCam([[0, { x: -40, y: 0, z: 1.05 }], [1.739, { x: 40, y: 0, z: 1.0 }]], tl, t, { drift: 2 });
    setWard(ctx, t, c, { flicker: 0, day: 1 });
    L(ctx, c, 1.0, () => {
        // dawn light through a side window: long slanted shafts over the rows of stripped beds
        // the same ward, emptied at dawn: stripped beds, folded blankets, the glasses still full on the cabinets
        for (const [u, sd] of [[0.22, -1], [0.22, 1], [0.6, 1], [0.6, -1], [1.02, -1], [1.02, 1]]) { const k = u * u, s = lerp(0.42, 1.0, k), x = 540 + sd * lerp(300, 450, k), y = lerp(1120, 1660, k), dir = u > 0.8 ? sd : -sd;
            if (u < 0.8) hpCabinet(ctx, x - dir * 400 * s, y - 20 * s, s * 0.9, t); hpWardBed(ctx, x, y, s, t, { dir, empty: true }); }
        ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let k = 0; k < 4; k++) { ctx.fillStyle = 'rgba(255,220,170,0.10)'; ctx.beginPath(); ctx.moveTo(-200 + k * 260, -200); ctx.lineTo(-40 + k * 260, -200); ctx.lineTo(600 + k * 260, 2100); ctx.lineTo(380 + k * 260, 2100); ctx.closePath(); ctx.fill(); } ctx.restore();
        dustMotes(ctx, t, 50, [0, 0, W, H], '#ffe8c8', 4, 0.5);
    });
    impactBloom(ctx, t, 54.783, '#ffe0c0', 0.3, 0.5);
}, { post: { grade: 'rgba(140,110,90,0.14)', vig: 0.95 } });

// ---------------------------------------------------------------- 56.522 – 58.261  mourning: she prays at the family shrine; incense; the girl beside her (riser 56.957, fill 57.391 lifts the camera)
shot(56.522, 58.261, (ctx, tl, t) => {
    const up = easeIn(span(t, 56.957, 58.261), 2);
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.739, { x: 0, y: -120, z: 1.08 }]], tl, t, { drift: 2 });
    L(ctx, c, 0.1, () => hpSky(ctx, t, 'dawn', { y0: -300, y1: 1100, clouds: 7, seed: 31, sun: [900, 900, 40] }));
    // V3: the family temple (merajan) at dawn, in depth: Agung and the tree line, the split gate with thatched meru
    // shrines either side, ceremonial umbrellas and a frangipani dropping petals on the melody; at the front the
    // carved stone shrine with white-and-yellow cloth, offerings and incense, a brick wall, paving with canang.
    const rim = 'rgba(255,200,160,0.8)';
    L(ctx, c, 0.3, () => { hpAgung(ctx, 420, 1000, 0.62, '#5a5070'); hpTreeLine(ctx, -400, 1500, 1060, 110, '#2a2030', 17); });
    L(ctx, c, 0.5, () => {
        hpMeru(ctx, 160, 1090, 0.62, 9, { c: '#2a1a24', thatch: true, rim }); hpMeru(ctx, 930, 1080, 0.55, 5, { c: '#2a1a24', thatch: true, rim });
        hpCandiBentar(ctx, 560, 1110, 0.55, { c: '#3a2420', brick: true, stone: '#7a7068', rim, gap: 100 });
        hpPalm(ctx, 1010, 1100, 0.55, t, 44, { c: '#1e1820' });
        hpWall(ctx, -400, 1500, 1110, 110, { shade: 'rgba(60,30,40,0.4)', step: 180, cap: '#4a3a34' });
    });
    L(ctx, c, 0.7, () => {
        ctx.fillStyle = vgr(ctx, 1240, 1920, [[0, '#5a4a44'], [1, '#2a1e1c']]); ctx.fillRect(-500, 1240, W + 1000, 1000);
        ctx.strokeStyle = 'rgba(30,20,18,0.45)'; ctx.lineWidth = 3; for (let k = 0; k < 7; k++) { const y = 1250 + k * k * 18; ctx.beginPath(); ctx.moveTo(-500, y); ctx.lineTo(W + 500, y); ctx.stroke(); }
        for (let k = -8; k < 16; k++) { ctx.beginPath(); ctx.moveTo(540 + k * 60, 1250); ctx.lineTo(540 + k * 260, 2000); ctx.stroke(); }
        hpWall(ctx, -500, 1600, 1250, 170, { shade: 'rgba(40,20,30,0.35)', step: 220, cap: '#5a4a40' });
        hpUmbrella(ctx, 450, 1250, 0.9, t, { ucol: '#e8e2d0', rim }); hpUmbrella(ctx, 40, 1250, 0.95, t, { ucol: '#e8b030', rim });
        hpFrangipani(ctx, 960, 1260, 1.05, t, { seed: 4, rim, petals: true, ground: 1700 });
        hpShrine(ctx, 240, 1270, 1.35, t, { rim, seed: 7, lit: 0.6 });
        for (const [x, y, sc] of [[120, 1330, 1.3], [370, 1350, 1.2], [560, 1320, 1.0]]) hpCanang(ctx, x, y, sc);
        hpSmoke(ctx, 360, 1330, t, 0.45, 9, 380);
    });
    L(ctx, c, 1.0, () => {
        // V3: her profile in prayer, the hands pressed together (sembah) with a frangipani at the fingertips, the
        // forearms in her kebaya sleeves; she bows on the kicks. The girl stands beside her, below the caption.
        const bow = 0.06 * decayFrom('kick', t, 0.3);
        face(ctx, 660, 850 + 20 * bow, 1.0, HP.wife, { yaw: -0.45, lookX: -0.6, lookY: 0.6, lid: 0.6, blink: 0.75, browIn: 0.8, browUp: 0.5, tear: 1, stream: 1, pitch: 0.4 + bow * 3 }, HL.day, t);
        hpPrayHands(ctx, 500, 1140 + 22 * bow, 0.95, HP.wife.skin, HL.day, HP.wife.kebaya, t, { elbows: [[90, 360], [230, 300]] });
        face(ctx, 920, 1150, 0.62, HP.girl, { yaw: -0.3, lookX: -0.8, browIn: 0.7, browUp: 0.6, tear: 0.6, blink: blinkAt(t, 13) }, HL.day, t);
    });
    hpBlurAll(ctx, 10 * up * up);
}, { post: { grade: 'rgba(150,120,110,0.14)', vig: 0.9 } });

// ---------------------------------------------------------------- 58.261 – 59.130  prevention: a vaccinator vaccinates a village dog (Bali vaccinated its dogs island-wide)
shot(58.261, 59.13, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 0, z: 1.1 }], [0.87, { x: 0, y: 0, z: 1.0 }]], tl, t, { drift: 2 });
    setVillage(ctx, t, { x: c.x, y: c.y + 300, z: 1.5, r: 0 }, { tod: 'day', sun: [900, 500, 50], crowd: false, fg: false }); hpBlurAll(ctx, 8);
    L(ctx, c, 1.0, () => {
        // the dog, calm, wagging, with a red collar; the gloved hand and the syringe on its shoulder
        hpDog(ctx, 520, 1620, 1.25, t, { dir: 1, moving: 0, phase: 0.25, head: 0.1, ears: 0.7, wag: 1, tail: 0.9, rim: '#fff0d0' });
        ctx.strokeStyle = '#c82a2a'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(740, 1170); ctx.quadraticCurveTo(790, 1250, 760, 1320); ctx.stroke();
        const inj = easeOut(span(t, 58.45, 58.7), 2);
        ctx.save(); ctx.translate(560 + 20 * (1 - inj), 1120 - 30 * (1 - inj)); ctx.rotate(0.5); ctx.scale(1.7, 1.7);
        ctx.fillStyle = 'rgba(230,240,250,0.9)'; ctx.fillRect(-12, -180, 24, 150); ctx.fillStyle = '#7fd0ff'; ctx.fillRect(-9, -120 + 80 * inj, 18, 80 - 80 * inj); ctx.strokeStyle = '#c8d0d8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 10); ctx.stroke(); ctx.fillStyle = '#3a6ab0'; ctx.fillRect(-28, -190, 56, 12);
        // V3: the vaccinator's gloved hand holds the barrel (fingers round it, thumb on the plunger); the arm runs
        // up and out of frame to the right in a khaki uniform sleeve
        hand(ctx, 10, -112, 0.5, -2.86, 1, { base: '#4a7ac0', dark: '#1a3a70', light: '#8ab0e8', lip: '#000', lipL: '#000' }, HL.day, { curl: 0.72, spread: 0, armLen: 900, sleeveFrom: 200 });
        ctx.restore();

    });
}, { post: { grade: 'rgba(120,110,80,0.1)', vig: 0.8 } });

// ---------------------------------------------------------------- 59.130 – 60.000  the fill: after a bite, wash it at once with soap and running water (WHO first aid), then get the vaccine
shot(59.13, 60.0, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [0.87, { x: 0, y: 0, z: 1.1 }]], tl, t, { drift: 2, kick: 0.01 });
    fill(ctx, '#1a2a2a');
    L(ctx, c, 1.0, () => {
        ctx.fillStyle = hpPat(ctx, 'tile', 2.0); ctx.fillRect(-200, -200, W + 400, H + 400); ctx.fillStyle = 'rgba(30,50,50,0.4)'; ctx.fillRect(-200, -200, W + 400, H + 400);
        // tap and running water (the stream wobbles with the kendang fill)
        ctx.fillStyle = '#9aa4a8'; ctx.fillRect(420, 120, 200, 60); ctx.fillRect(560, 120, 60, 200); ctx.fillStyle = '#c8d0d4'; ctx.fillRect(400, 90, 80, 40);
        const fw = pulses(evsIn('kendang_fill', 59.1, 60), t, 0.06);
        ctx.fillStyle = 'rgba(190,230,255,0.55)'; ctx.beginPath(); ctx.moveTo(572, 320); ctx.quadraticCurveTo(565 + fw * 8, 700, 560, 1100); ctx.lineTo(616, 1100); ctx.quadraticCurveTo(611 - fw * 8, 700, 608, 320); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(580, 330); ctx.lineTo(574, 1090); ctx.stroke();
        // a forearm with the small bite marks under the water, a hand lathering with soap
        // the girl's forearm held under the stream (two small bite marks on the wrist), her hand open
        hand(ctx, 640, 1170, 0.95, Math.PI / 2 + 0.15, 1, HP.girl.skin, HL.day, { curl: 0.15, spread: 0.1, armLen: 640 });
        ctx.fillStyle = 'rgba(140,30,30,0.85)'; ellipse(ctx, 470, 1150, 7, 5); ctx.fill(); ellipse(ctx, 500, 1160, 6, 5); ctx.fill();
        for (let k = 0; k < 18; k++) { const r = rngFrom(k + 3); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ellipse(ctx, 460 + r() * 260 + Math.sin(t * 6 + k) * 6, 1090 + r() * 120, 8 + r() * 14, 8 + r() * 14); ctx.fill(); }
        hand(ctx, 720, 1240, 1.0, -1.0, 1, HP.wife.skin, HL.day, { curl: 0.35, armLen: 600 });
        hpSplash(ctx, 590, 1100, t, lastEv('kendang_fill', t), 0.9, 3, { n: 10, power: 0.6 });
    });
}, { post: { grade: 'rgba(80,120,120,0.1)', vig: 0.85 } });

// ---------------------------------------------------------------- 60.000 – 61.739  FINAL HIT: the glass again, now held still; the last drops fall into it (E6 B5 G5 F5) and the loop closes on frame 0
shot(60.0, 61.739, (ctx, tl, t) => {
    const back = easeInOut(span(t, 61.2, 61.739), 2);      // ease into the frame-0 composition
    const c = hpCam([[0, { x: 0, y: 0, z: 1.12 }], [1.2, { x: 0, y: 20, z: 1.05 }], [1.739, { x: 0, y: 40, z: 1.02 }]], tl, t, { drift: 3, punch: 0.04 });
    hookRoom(ctx, t, c); hpBlurAll(ctx, 10);
    L(ctx, c, 0.9, () => { face(ctx, 600, 470, 1.25, hpSick(0.3 * back), { browIn: 0.3 + 0.6 * back, browUp: 0.2 + 0.3 * back, lookY: 0.6, lookX: -0.1, blink: blinkAt(t, 5), smile: 0.1 * (1 - back), sweat: 0.7 * back }, HL.lamp, t); });
    hpBlurAll(ctx, 6);
    L(ctx, c, 1.0, () => {
        const tr = tremor(t, 1.4 * back, 5), gx = 560 + tr.x * 2, gy = 1160 + tr.y * 2;
        hpGripHand(ctx, gx, gy - 160, 300, 1.25, HP.made.skin, HL.lamp, 'back');
        hpGlass(ctx, gx, gy, 300, 480, { level: 0.72, t, tremble: back * 2, lx: -1 });
        const ws = gy - 480 * 0.72 + 10;
        for (const e of evsIn('drop_answer', 60.8, t + 0.6)) hpFallingDrop(ctx, gx + (hash(e.t * 3) - 0.5) * 60, -100, ws, t, e.t, 1.4, { splash: true, squash: 0.2 });
        hpRipple(ctx, gx, ws, t, 60.0, 130, 0.2, 3, 0.8, '255,240,220', 1.0);
        hpGripHand(ctx, gx, gy - 160, 300, 1.25, HP.made.skin, HL.lamp, 'front');
    });
    impactBloom(ctx, t, 60.0, '#ffe0b0', 0.45, 0.5);
}, { post: { grade: 'rgba(120,60,20,0.16)', vig: 0.9 } });
