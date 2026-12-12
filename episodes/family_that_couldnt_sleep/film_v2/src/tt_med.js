// ============================================================================
// TETANUS · the medical sequences, drawn as cinematic microscopy and anatomy rather than diagrams.
//   ttMicroM  inside the puncture: torn tissue, rust and soil; spores drift into a dark airless pocket, germinate
//             into drumstick rods (C. tetani), and on the ping the first toxin glows and seeps away.
//   ttNerveM  the spinal cord: a motor neuron, an inhibitory cell (blue) that says "relax", the muscle fibre.
//             The toxin travels up the nerve and silences the blue synapse; the "contract" pulses run unchecked.
//             It does NOT show bacteria attacking nerves: the bacteria stay in the wound; only the toxin travels.
//   ttChestM  the breathing muscles: ribs, intercostals, the diaphragm, the lungs; a normal breath, then the lock.
// All three take o.u = shot progress 0..1 (or explicit phase values) so they are pure functions of time.
// ============================================================================
'use strict';
// ---------------------------------------------------------------- shared: depth-of-field particles, cell sprites
function ttMedSpecks(ctx, t, n, c, a, seed, size = 3, drift = 10) { const r = rngFrom(seed); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const z = r(), px = ((r() * 1400 + t * drift * (0.3 + z)) % 1400) - 160, py = ((r() * 2200 - t * drift * 0.6 * (0.3 + z)) % 2200 + 2200) % 2200 - 140, s = size * (0.4 + z * 1.6);
        ctx.fillStyle = rg(ctx, px, py, 0, s * 3, [[0, col(c, a * (0.3 + 0.7 * z))], [1, col(c, 0)]]); ctx.fillRect(px - s * 3, py - s * 3, s * 6, s * 6); } ctx.restore(); }
// a tissue cell: membrane, cytoplasm, nucleus with a nucleolus; soft = out of focus
function ttCell(ctx, x, y, r, rot, c, t, seed) { const R = rngFrom(seed); ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const pts = []; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; pts.push([Math.cos(a) * r * (1 + 0.12 * Math.sin(a * 3 + seed) + 0.04 * Math.sin(t * 1.3 + k)), Math.sin(a) * r * 0.7 * (1 + 0.1 * Math.cos(a * 2 + seed))]); }
    smoothPath(ctx, pts, true, 0.9); ctx.fillStyle = rg(ctx, -r * 0.2, -r * 0.2, 2, r * 1.1, [[0, col(mix(c, '#ffffff', 0.35), 0.75)], [0.7, col(c, 0.55)], [1, col(mix(c, '#000000', 0.3), 0.7)]]); ctx.fill();
    ctx.strokeStyle = col(mix(c, '#ffffff', 0.5), 0.6); ctx.lineWidth = Math.max(1.5, r * 0.04); ctx.stroke();
    ctx.fillStyle = col(mix(c, '#401030', 0.55), 0.8); ellipse(ctx, r * 0.12 * (R() - 0.5), 0, r * 0.32, r * 0.26); ctx.fill(); ctx.fillStyle = col('#200818', 0.7); ellipse(ctx, r * 0.06, -r * 0.04, r * 0.08, r * 0.07); ctx.fill();
    for (let k = 0; k < 8; k++) { ctx.fillStyle = col(mix(c, '#ffffff', 0.6), 0.35); ellipse(ctx, (R() - 0.5) * r * 1.2, (R() - 0.5) * r * 0.8, r * 0.04, r * 0.04); ctx.fill(); }
    ctx.restore(); }
// collagen fibre bundle: a wavy band of parallel strands
function ttFibre(ctx, x0, y0, x1, y1, w, c, a, t, seed, torn = 0) { const R = rngFrom(seed), n = 9, L = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0);
    ctx.save(); ctx.translate(x0, y0); ctx.rotate(ang); ctx.lineCap = 'round';
    for (let k = 0; k < n; k++) { const off = (k / (n - 1) - 0.5) * w, ph = R() * 6, end = torn && R() < torn ? L * (0.5 + R() * 0.4) : L;
        ctx.strokeStyle = col(mix(c, k % 3 ? '#ffffff' : '#000000', k % 3 ? 0.25 : 0.2), a * (0.5 + R() * 0.5)); ctx.lineWidth = w / n * (0.8 + R() * 0.8); ctx.beginPath();
        for (let s = 0; s <= end; s += 18) { const yy = off + Math.sin(s * 0.025 + ph + t * 0.6) * w * 0.12; s ? ctx.lineTo(s, yy) : ctx.moveTo(s, yy); } ctx.stroke();
        if (end < L) { ctx.fillStyle = col(c, a); ellipse(ctx, end, off, 4, 3); ctx.fill(); } }
    ctx.restore(); }
// a C. tetani rod with its terminal spore (the "drumstick"); g 0..1 growth from a spore
function ttRod(ctx, x, y, s, rot, t, g = 1, glowK = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot + Math.sin(t * 1.7 + x) * 0.05); ctx.scale(s, s);
    const L = 30 + 110 * g;
    if (g > 0.05) { ctx.fillStyle = lg(ctx, 0, -14, 0, 14, [[0, '#d8a8c8'], [0.45, '#9a5a8a'], [1, '#4a2048']]); ctx.beginPath(); ctx.roundRect(-L, -11, L + 8, 22, 11); ctx.fill(); ctx.strokeStyle = 'rgba(255,220,240,0.5)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = 'rgba(80,20,70,0.4)'; for (let k = 0; k < 4; k++) { ellipse(ctx, -L + 20 + k * (L - 30) / 3, 0, 5, 3); ctx.fill(); }
        ctx.strokeStyle = 'rgba(220,180,220,0.35)'; ctx.lineWidth = 1.2; for (let k = 0; k < 8; k++) { const fx = -L + k * L / 8; ctx.beginPath(); ctx.moveTo(fx, 10); ctx.quadraticCurveTo(fx + 6 + Math.sin(t * 5 + k) * 4, 24, fx - 2, 34); ctx.stroke(); } }   // flagella
    // the spore: a bright refractile oval at the end
    ctx.fillStyle = rg(ctx, 8, -4, 1, 20, [[0, '#ffffff'], [0.4, '#f0e6ff'], [1, '#8a7aa8']]); ellipse(ctx, 10, 0, 20 * (1 - 0.2 * g), 16 * (1 - 0.2 * g)); ctx.fill(); ctx.strokeStyle = 'rgba(60,40,80,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore(); if (glowK > 0) glow(ctx, x, y, 90 * s * glowK, '#ff4a2a', 0.5 * glowK); }
function ttToxinP(ctx, x, y, r, a) { glow(ctx, x, y, r * 5, '#ff3a1a', 0.35 * a); ctx.fillStyle = `rgba(255,120,60,${0.9 * a})`; ctx.beginPath(); for (let k = 0; k < 6; k++) { const an = k / 6 * TAU; ctx.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); } ctx.closePath(); ctx.fill(); ctx.fillStyle = `rgba(255,230,180,${0.8 * a})`; ellipse(ctx, x, y, r * 0.4, r * 0.4); ctx.fill(); }

// ============================================================================ MICRO: inside the wound
function ttMicroM(ctx, t, cam, o = {}) {
    const u = o.u ?? 0.5, ping = o.ping ?? 0.875;
    layer(ctx, cam, 0.4, () => {   // deep tissue, out of focus
        ctx.fillStyle = lg(ctx, 0, -300, 0, 2200, [[0, '#4a1020'], [0.5, '#6a1a2a'], [1, '#2a0812']]); ctx.fillRect(-600, -600, 2400, 3200);
        soft(ctx, 'mdeep', 6, c => { const r = rngFrom(3); for (let k = 0; k < 26; k++) ttCell(c, r() * 1400 - 160, r() * 2200 - 140, 90 + r() * 80, r() * 3, '#c86070', t, k); });
    });
    layer(ctx, cam, 0.7, () => {   // collagen bundles crossing; a capillary with red cells and oxygen
        const r = rngFrom(5); for (let k = 0; k < 9; k++) { const y0 = -200 + k * 260 + r() * 80; ttFibre(ctx, -300, y0, 1400, y0 + (r() - 0.5) * 500, 90 + r() * 60, '#e8a0a0', 0.5, t, 10 + k); }
        // capillary (right edge): a tube with red discs flowing, blue O2 dots near it
        ctx.fillStyle = 'rgba(160,40,50,0.55)'; ctx.beginPath(); ctx.moveTo(900, -400); ctx.bezierCurveTo(980, 400, 820, 1200, 960, 2300); ctx.lineTo(1160, 2300); ctx.bezierCurveTo(1020, 1200, 1180, 400, 1100, -400); ctx.closePath(); ctx.fill();
        for (let k = 0; k < 16; k++) { const ph = ((t * 0.12 + k / 16) % 1), yy = -400 + ph * 2700, xx = 1000 + Math.sin(ph * 6) * 50; ctx.fillStyle = rg(ctx, xx, yy, 2, 34, [[0, '#a8202a'], [0.6, '#e04040'], [1, '#801820']]); ellipse(ctx, xx, yy, 34, 22, ph * 3); ctx.fill(); ctx.fillStyle = 'rgba(80,0,10,0.4)'; ellipse(ctx, xx, yy, 14, 8, ph * 3); ctx.fill(); }
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rr = rngFrom(9); for (let k = 0; k < 60; k++) { const ph = (t * 0.05 + rr()) % 1, xx = 1000 + (rr() - 0.5) * 380 - ph * 160, yy = rr() * 2000; ctx.fillStyle = `rgba(120,180,255,${0.5 * Math.sin(ph * Math.PI)})`; ellipse(ctx, xx, yy, 5, 5); ctx.fill(); } ctx.restore();
    });
    layer(ctx, cam, 1.0, () => {
        // the puncture channel: torn fibres around a dark tunnel coming in from the top, ending in the airless pocket
        const px = 420, py = 1240;
        ctx.fillStyle = 'rgba(20,4,10,0.75)'; ctx.beginPath(); ctx.moveTo(250, -400); ctx.quadraticCurveTo(300, 700, px - 160, py - 60); ctx.quadraticCurveTo(px - 220, py + 260, px, py + 300); ctx.quadraticCurveTo(px + 250, py + 260, px + 180, py - 60); ctx.quadraticCurveTo(560, 700, 600, -400); ctx.closePath(); ctx.fill();
        ctx.fillStyle = rg(ctx, px, py + 80, 10, 300, [[0, 'rgba(30,10,40,0.85)'], [1, 'rgba(30,10,40,0)']]); ctx.fillRect(px - 400, py - 300, 800, 800);   // no oxygen here: dark, violet, still
        for (let k = 0; k < 6; k++) { ttFibre(ctx, 80, 200 + k * 180, 360, 260 + k * 170, 40, '#e89090', 0.75, t, 30 + k, 0.7); ttFibre(ctx, 860, 160 + k * 190, 560, 230 + k * 175, 40, '#e89090', 0.75, t, 40 + k, 0.7); }
        // rust flakes and soil grains along the channel
        const r = rngFrom(12); for (let k = 0; k < 26; k++) { const yy = -200 + r() * 1500, xx = 300 + (yy / 1500) * 80 + (r() - 0.5) * 220, s = 8 + r() * 22; ctx.fillStyle = r() < 0.5 ? '#8a3a14' : '#5a3a22'; ctx.beginPath(); for (let n = 0; n < 6; n++) { const a = n / 6 * TAU; ctx.lineTo(xx + Math.cos(a) * s * (0.6 + r() * 0.6), yy + Math.sin(a) * s * (0.6 + r() * 0.6)); } ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,170,90,0.3)'; ellipse(ctx, xx - 2, yy - 3, s * 0.3, s * 0.2); ctx.fill(); }
        // spores fall down the channel and settle in the pocket, then germinate into rods; on the ping the toxin glows
        const R = rngFrom(21);
        for (let k = 0; k < 9; k++) { const d0 = R() * 0.25, tx = px + (R() - 0.5) * 260, ty = py + 60 + (R() - 0.5) * 160, sx = 380 + (R() - 0.5) * 120, sy = -200 - R() * 400;
            const fall = easeOut(clamp((u - d0) / 0.42), 2), x = lerp(sx, tx, fall) + Math.sin(u * 20 + k) * 12 * (1 - fall), y = lerp(sy, ty, fall);
            const g = smooth(clamp((u - 0.5 - k * 0.012) / 0.25)), tox = clamp((u - ping) / 0.1);
            ttRod(ctx, x, y, 0.9, R() * TAU, t, g, tox * (0.6 + 0.4 * Math.sin(t * 9 + k)));
            if (g > 0 && g < 0.6) { ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - g / 0.6)})`; ctx.lineWidth = 2; ellipse(ctx, x + 9, y, 26, 22); ctx.stroke(); }   // the spore coat cracks
            if (tox > 0) { const r2 = rngFrom(100 + k); for (let n = 0; n < 7; n++) { const a = r2() * TAU, dd = (u - ping) * (300 + r2() * 600) * (1 + n * 0.1); ttToxinP(ctx, x + Math.cos(a) * dd, y + Math.sin(a) * dd - dd * 0.3, 5 + r2() * 4, clamp(1 - (u - ping) * 2) * tox + 0.4 * tox); } } }
    });
    ttMedSpecks(ctx, t, 50, '#ffd0d8', 0.35, 4, 4, 20);
    soft(ctx, 'mfg', 7, c => { layer(c, cam, 1.5, () => { const r = rngFrom(31); for (let k = 0; k < 5; k++) ttCell(c, r() < 0.5 ? -120 + r() * 200 : 1000 + r() * 220, r() * 2000, 200 + r() * 120, r() * 3, '#e07080', t, 80 + k); }); });
}

// ============================================================================ NERVE: the relax signal is silenced
// o.u progress; o.mode 'block' (shot 9) or 'runaway' (shot 23); o.burst: list of local times for volleys
function ttNerveM(ctx, t, cam, o = {}) {
    const u = o.u ?? 0.5, run = o.mode === 'runaway', blk = run ? 1 : smooth(clamp((u - 0.42) / 0.2)), tox = run ? 1 : clamp((u - 0.05) / 0.45);
    // geometry (world): soma centre, the inhibitory cell up-left, the motor axon down to the muscle at the bottom right
    const S = [520, 760], I = [200, 380], M = [[520, 900], [580, 1150], [700, 1350], [820, 1500], [900, 1620]];
    layer(ctx, cam, 0.4, () => {
        ctx.fillStyle = lg(ctx, 0, -300, 0, 2200, [[0, '#0c1024'], [0.5, '#141a3a'], [1, '#0a0c1c']]); ctx.fillRect(-600, -600, 2400, 3200);
        soft(ctx, 'ndeep', 6, c => { const r = rngFrom(7); c.lineCap = 'round'; for (let k = 0; k < 40; k++) { c.strokeStyle = `rgba(${90 + r() * 60 | 0},${100 + r() * 60 | 0},${170 + r() * 60 | 0},0.22)`; c.lineWidth = 6 + r() * 16; c.beginPath(); let x = r() * 1400 - 160, y = r() * 2200 - 140; c.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (r() - 0.5) * 300; y += (r() - 0.5) * 300; c.lineTo(x, y); } c.stroke(); } });
    });
    layer(ctx, cam, 1.0, () => {
        ctx.lineCap = 'round';
        // muscle fibre at the bottom: striated, it bunches when the motor neuron fires without inhibition
        const fire = run ? 1 : blk, cont = fire * (0.6 + 0.4 * Math.max(0, Math.sin(t * 22))) + (1 - fire) * 0.25 * Math.max(0, Math.sin(t * 4.4));
        ctx.save(); ctx.translate(0, 1720); const len = 1400 * (1 - 0.08 * cont);
        ctx.fillStyle = lg(ctx, 0, -110, 0, 110, [[0, '#7a1a22'], [0.3, '#d8505a'], [0.7, '#a82a34'], [1, '#4a0c12']]); ctx.beginPath(); ctx.roundRect(-200, -110 - 20 * cont, len + 200, 220 + 40 * cont, 100); ctx.fill();
        ctx.strokeStyle = 'rgba(60,0,10,0.5)'; ctx.lineWidth = 4; const sp = 34 * (1 - 0.35 * cont); for (let x = -200; x < len; x += sp) { ctx.beginPath(); ctx.moveTo(x, -100 - 18 * cont); ctx.lineTo(x, 100 + 18 * cont); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(255,200,200,0.25)'; ctx.lineWidth = 2; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(-200, k * 28); ctx.lineTo(len, k * 28 * (1 + 0.2 * cont)); ctx.stroke(); }
        ctx.restore(); if (fire > 0.1) glow(ctx, 900, 1700, 420, '#ff3020', 0.25 * fire * (0.5 + 0.5 * Math.sin(t * 22)));
        // the motor axon (myelin segments) to the endplate on the muscle
        for (let k = 0; k < M.length - 1; k++) { const [a, b] = [M[k], M[k + 1]]; ctx.strokeStyle = '#3a4878'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.strokeStyle = '#c8d0e8'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(lerp(a[0], b[0], 0.1), lerp(a[1], b[1], 0.1)); ctx.lineTo(lerp(a[0], b[0], 0.9), lerp(a[1], b[1], 0.9)); ctx.stroke(); }
        ctx.fillStyle = '#c8d0e8'; for (let k = 0; k < 5; k++) { const a = -0.6 + k * 0.3; ellipse(ctx, 900 + Math.cos(a) * 70, 1650 + Math.sin(a) * 26, 26, 14, a); ctx.fill(); }
        // the motor neuron: soma with dendrites, nucleus
        const R = rngFrom(4); ctx.strokeStyle = '#8a94c8'; for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + 0.3; let x = S[0] + Math.cos(a) * 110, y = S[1] + Math.sin(a) * 110; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(S[0], S[1]); for (let s = 0; s < 4; s++) { x += Math.cos(a + (R() - 0.5)) * 110; y += Math.sin(a + (R() - 0.5)) * 110; ctx.lineTo(x, y); ctx.lineWidth = 16 - s * 3; } ctx.stroke(); }
        const sFire = run ? 0.8 + 0.2 * Math.sin(t * 30) : blk * (0.7 + 0.3 * Math.sin(t * 26)) + (1 - blk) * 0.15;
        ctx.fillStyle = rg(ctx, S[0] - 30, S[1] - 30, 10, 190, [[0, ttM('#d8e0ff', '#ffb0a0', sFire)], [0.6, ttM('#7a86c8', '#c84a4a', sFire)], [1, ttM('#2a3060', '#5a1418', sFire)]]); ctx.beginPath(); ctx.ellipse(S[0], S[1], 175, 150, 0.3, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(30,20,60,0.6)'; ellipse(ctx, S[0] + 10, S[1] - 6, 60, 52); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ellipse(ctx, S[0], S[1] - 18, 14, 14); ctx.fill();
        if (sFire > 0.3) glow(ctx, S[0], S[1], 380, '#ff4a30', 0.4 * sFire);
        // the inhibitory interneuron (blue) and its axon ending on the soma (the "relax" synapse)
        const K = [S[0] - 150, S[1] - 110];
        ctx.strokeStyle = '#3a6ab8'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(I[0], I[1]); ctx.quadraticCurveTo(I[0] + 40, K[1] - 40, K[0], K[1]); ctx.stroke();
        ctx.fillStyle = rg(ctx, I[0] - 20, I[1] - 20, 6, 110, [[0, '#d8ecff'], [0.6, '#5a8ad8'], [1, '#1a3a7a']]); ctx.beginPath(); ctx.ellipse(I[0], I[1], 100, 86, -0.4, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(20,30,80,0.6)'; ellipse(ctx, I[0], I[1], 34, 30); ctx.fill();
        // its knob: open (blue sparkles released) or jammed by toxin (red, dim)
        ctx.fillStyle = ttM('#5a9ae8', '#8a2a30', blk); ellipse(ctx, K[0], K[1], 46, 40); ctx.fill(); ctx.strokeStyle = ttM('#d8ecff', '#ff6a4a', blk); ctx.lineWidth = 4; ctx.stroke();
        // pulses: blue "relax" pulses run along the inhibitory axon; they release sparkles only while the knob works
        for (let k = 0; k < 4; k++) { const ph = (t * 1.4 + k / 4) % 1, x = lerp(I[0], K[0], ph), y = lerp(I[1], K[1], ph) - Math.sin(ph * Math.PI) * 30; const stopped = blk > 0.5 && ph > 0.85; if (!stopped) glow(ctx, x, y, 50, '#6ab0ff', 0.7); }
        if (blk < 1) { const r = rngFrom(Math.floor(t * 6)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 18; k++) { const a = r() * 1.6 - 0.2, d = 30 + r() * 80; ctx.fillStyle = `rgba(140,200,255,${0.8 * (1 - blk)})`; ellipse(ctx, K[0] + Math.cos(a) * d, K[1] + Math.sin(a) * d, 4, 4); ctx.fill(); } ctx.restore(); }
        if (blk > 0.3) { ctx.strokeStyle = `rgba(255,90,60,${blk})`; ctx.lineWidth = 8; for (const a of [0.8, -0.8]) { ctx.beginPath(); ctx.moveTo(K[0] - Math.cos(a) * 60, K[1] - Math.sin(a) * 60); ctx.lineTo(K[0] + Math.cos(a) * 60, K[1] + Math.sin(a) * 60); ctx.stroke(); } }
        // red "contract" volleys down the motor axon: few and spaced when inhibited, a torrent when not
        const rate = 1.2 + 9 * (run ? 1 : blk), n = Math.ceil(rate);
        for (let k = 0; k < n; k++) { const ph = (t * 1.6 + k / n) % 1, seg = ph * (M.length - 1), i = Math.min(M.length - 2, Math.floor(seg)), f = seg - i; const x = lerp(M[i][0], M[i + 1][0], f), y = lerp(M[i][1], M[i + 1][1], f); glow(ctx, x, y, 70, '#ff5a3a', 0.9); glow(ctx, x, y, 20, '#fff0c0', 0.8); }
        // the toxin travels UP the motor nerve from the muscle (retrograde) into the cord and to the blue synapse
        for (let k = 0; k < 12; k++) { const ph = clamp(tox * 1.4 - k * 0.05), path = [...M].reverse().concat([S, K]), seg = ph * (path.length - 1), i = Math.min(path.length - 2, Math.floor(seg)), f = seg - i;
            if (ph <= 0) continue; const x = lerp(path[i][0], path[i + 1][0], f) + Math.sin(k * 3 + t * 3) * 16, y = lerp(path[i][1], path[i + 1][1], f) + Math.cos(k * 2 + t * 3) * 16; ttToxinP(ctx, x, y, 9, 0.9); }
        if (run) { for (const [ox, oy, s] of [[-260, 1200, 0.55], [900, 420, 0.6], [1060, 1100, 0.5]]) { ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s); ctx.fillStyle = rg(ctx, 0, 0, 10, 180, [[0, '#ffb0a0'], [0.6, '#c84a4a'], [1, '#5a1418']]); ctx.beginPath(); ctx.ellipse(0, 0, 175, 150, 0.3, 0, TAU); ctx.fill(); ctx.restore(); glow(ctx, ox, oy, 300 * s, '#ff4a30', 0.4 + 0.3 * Math.sin(t * 24 + ox)); } }
    });
    ttMedSpecks(ctx, t, 50, '#b0c8ff', 0.3, 6, 4, 14);
}

// ============================================================================ CHEST: breathing, then the lock
// o.breath 0..1 (lung volume), o.lock 0..1 (all breathing muscles in spasm), o.tremor
function ttChestM(ctx, t, cam, o = {}) {
    const b = o.breath ?? 0.5, lk = o.lock ?? 0, tr = lk * (Math.sin(t * 47) * 2.5 + Math.sin(t * 31) * 1.5);
    const cx = 540, top = 380;
    layer(ctx, cam, 0.5, () => { ctx.fillStyle = lg(ctx, 0, -300, 0, 2200, [[0, '#0a0c16'], [0.5, '#121628'], [1, '#06070e']]); ctx.fillRect(-600, -600, 2400, 3200);
        // the body silhouette (skin, translucent) for orientation: neck, shoulders, waist
        ctx.fillStyle = 'rgba(200,160,140,0.08)'; ctx.strokeStyle = 'rgba(230,200,180,0.25)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx - 90, 40); ctx.lineTo(cx - 90, 200); ctx.quadraticCurveTo(cx - 420, 230, cx - 470, 420); ctx.lineTo(cx - 400, 1500); ctx.quadraticCurveTo(cx - 380, 1800, cx - 330, 2000); ctx.lineTo(cx + 330, 2000); ctx.quadraticCurveTo(cx + 380, 1800, cx + 400, 1500); ctx.lineTo(cx + 470, 420); ctx.quadraticCurveTo(cx + 420, 230, cx + 90, 200); ctx.lineTo(cx + 90, 40); ctx.fill(); ctx.stroke(); });
    layer(ctx, cam, 1.0, () => {
        ctx.save(); ctx.translate(tr, tr * 0.5);
        const ex = 1 + 0.09 * b, lift = 26 * b, dia = 1290 + 120 * b;    // ribs widen and lift on inhale, the diaphragm flattens and drops
        // lungs (behind the ribs): spongy pink, they fill with breath
        for (const sd of [-1, 1]) { ctx.save(); ctx.translate(cx + sd * 30, 0); ctx.scale(sd, 1);
            const lw = (300 + 60 * b) * (sd > 0 ? 1 : 0.92), path = () => { ctx.beginPath(); ctx.moveTo(30, 440 - lift); ctx.quadraticCurveTo(150, 360 - lift, lw * 0.75, 600); ctx.quadraticCurveTo(lw + 20, 1000, lw * 0.95, dia - 40); ctx.quadraticCurveTo(lw * 0.5, dia - 140 + 90 * (1 - b), 60, dia - 70); ctx.quadraticCurveTo(10, 900, 30, 440 - lift); ctx.closePath(); };
            path(); ctx.fillStyle = rg(ctx, lw * 0.45, 800, 30, lw, [[0, ttM('#ffc0c4', '#c07890', lk * 0.5)], [0.7, ttM('#e07a88', '#8a5a7a', lk * 0.6)], [1, '#6a2a3a']]); ctx.fill();
            ctx.save(); path(); ctx.clip(); const r = rngFrom(sd + 5); for (let k = 0; k < 160; k++) { ctx.fillStyle = `rgba(90,20,40,${0.12 + r() * 0.15})`; ellipse(ctx, r() * lw, 400 + r() * 900, 6 + r() * 12, 5 + r() * 9); ctx.fill(); }
            ctx.strokeStyle = 'rgba(255,220,230,0.3)'; ctx.lineWidth = 3; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(40, 520 + k * 20); ctx.quadraticCurveTo(lw * 0.4, 560 + k * 90, lw * (0.5 + 0.06 * k), 640 + k * 100); ctx.stroke(); } ctx.restore(); ctx.restore(); }
        // trachea and bronchi
        ctx.strokeStyle = '#d8d0e8'; ctx.lineWidth = 46; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, 60); ctx.lineTo(cx, 470); ctx.moveTo(cx, 470); ctx.quadraticCurveTo(cx - 60, 520, cx - 150, 600); ctx.moveTo(cx, 470); ctx.quadraticCurveTo(cx + 60, 520, cx + 150, 600); ctx.stroke();
        ctx.strokeStyle = 'rgba(120,110,150,0.6)'; ctx.lineWidth = 3; for (let y = 90; y < 460; y += 24) { ctx.beginPath(); ctx.moveTo(cx - 22, y); ctx.quadraticCurveTo(cx, y + 6, cx + 22, y); ctx.stroke(); }
        // the air: blue flow into the trachea while breathing works; it stops dead at the lock
        const flow = (o.dBreath ?? 0) * (1 - lk); if (Math.abs(flow) > 0.02) for (let k = 0; k < 8; k++) { const ph = ((t * 2.2 * Math.sign(flow) + k / 8) % 1 + 1) % 1, yy = lerp(-40, 560, ph); glow(ctx, cx + Math.sin(ph * 9) * 8, yy, 34, '#8ac8ff', 0.7 * Math.min(1, Math.abs(flow) * 3)); }
        // ribs: 10 pairs curving from the spine round to the sternum, cartilage at the front; intercostal muscle between
        for (let i = 0; i < 10; i++) { const y0 = top + i * 82 - lift * (1 - i * 0.06), w = (250 + i * 26 - Math.max(0, i - 6) * 40) * ex, sag = 70 + i * 6 - lift * 0.8;
            for (const sd of [-1, 1]) {
                // intercostal band below this rib (red, striated; bright and quivering when locked)
                if (i < 9) { const y1 = y0 + 82, w1 = (250 + (i + 1) * 26 - Math.max(0, i - 5) * 40) * ex; ctx.fillStyle = ttM('#8a2a34', '#e0303a', lk, 0.42 + 0.4 * lk); ctx.beginPath(); ctx.moveTo(cx + sd * 70, y0 + 10); ctx.quadraticCurveTo(cx + sd * w * 1.05, y0 + sag * 0.2, cx + sd * w * 0.9, y0 + sag); ctx.lineTo(cx + sd * w1 * 0.9, y1 + sag - 6); ctx.quadraticCurveTo(cx + sd * w1 * 1.05, y1 + sag * 0.2, cx + sd * 70, y1 + 10); ctx.closePath(); ctx.fill();
                    ctx.strokeStyle = `rgba(60,0,10,${0.4 + 0.3 * lk})`; ctx.lineWidth = 2; for (let k = 0; k < 9; k++) { const f = (k + 0.5) / 9; ctx.beginPath(); ctx.moveTo(cx + sd * lerp(80, w * 0.95, f), y0 + 12 + sag * f * f * 0.9); ctx.lineTo(cx + sd * lerp(80, w1 * 0.95, f) - sd * 14, y1 + 8 + sag * f * f * 0.9); ctx.stroke(); } }
                ctx.strokeStyle = '#efe6d4'; ctx.lineWidth = 24 - i * 0.6; ctx.beginPath(); ctx.moveTo(cx + sd * 70, y0); ctx.quadraticCurveTo(cx + sd * w * 1.08, y0 + sag * 0.15, cx + sd * w * 0.9, y0 + sag); ctx.stroke();
                ctx.strokeStyle = 'rgba(120,100,80,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + sd * 80, y0 + 8); ctx.quadraticCurveTo(cx + sd * w, y0 + sag * 0.2 + 8, cx + sd * w * 0.88, y0 + sag + 8); ctx.stroke();
                if (i < 7) { ctx.strokeStyle = 'rgba(170,200,220,0.85)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(cx + sd * 70, y0); ctx.lineTo(cx + sd * 30, y0 + 10); ctx.stroke(); } } }
        // sternum and clavicles
        ctx.fillStyle = '#efe6d4'; ctx.beginPath(); ctx.roundRect(cx - 34, top - 70 - lift, 68, 640, 26); ctx.fill(); ctx.strokeStyle = 'rgba(120,100,80,0.5)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = '#efe6d4'; ctx.lineWidth = 30; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + sd * 40, top - 70 - lift); ctx.quadraticCurveTo(cx + sd * 200, top - 120 - lift, cx + sd * 420, top - 60 - lift * 0.5); ctx.stroke(); }
        // the diaphragm: a red muscular dome under the lungs; it contracts (drops, flattens) to breathe in
        ctx.fillStyle = lg(ctx, 0, dia - 200, 0, dia + 120, [[0, ttM('#c84a54', '#ff3a40', lk)], [1, '#4a0c14']]); ctx.beginPath(); ctx.moveTo(cx - 470, dia + 160); ctx.quadraticCurveTo(cx - 420, dia - 260 + 110 * b, cx, dia - 150 + 120 * b); ctx.quadraticCurveTo(cx + 420, dia - 260 + 110 * b, cx + 470, dia + 160); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(60,0,10,0.45)'; ctx.lineWidth = 3; for (let k = -8; k <= 8; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 22, dia - 140 + 120 * b + Math.abs(k) * 6); ctx.lineTo(cx + k * 56, dia + 160); ctx.stroke(); }
        if (lk > 0.05) { glow(ctx, cx, dia, 600, '#ff2a2a', 0.3 * lk * (0.6 + 0.4 * Math.sin(t * 30))); glow(ctx, cx, 800, 700, '#ff2a2a', 0.18 * lk); }
        ctx.restore();
        // a breath trace at the bottom: a calm wave that flattens into a trembling line at the lock
        const gy = 1760; ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(140, gy); ctx.lineTo(940, gy); ctx.stroke();
        if (o.trace) { ctx.strokeStyle = '#8ac8ff'; ctx.lineWidth = 6; ctx.beginPath(); o.trace.forEach((v, i) => { const x = 140 + i / (o.trace.length - 1) * 800, y = gy - v * 120; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); const lv = o.trace[o.trace.length - 1]; glow(ctx, 940, gy - lv * 120, 50, lk > 0.5 ? '#ff4a3a' : '#8ac8ff', 0.8); }
    });
    ttMedSpecks(ctx, t, 30, '#c0d0ff', 0.2, 9, 3, 8);
}
