// ============================================================================
// TETANUS · sets. Every set is a pure function of t (and the camera), drawn in 1080x1920 world space with parallax
// layers (layer(ctx, cam, depth, fn): depth < 1 far, > 1 foreground). Locations:
//   ttForge       the smithy at night: brick hearth, hood, bellows, tool wall, window shaft, anvil on a stump, barrel
//   ttStreet      the village, 1880: timber-framed gables in three rows, church tower closing the street, cobbles
//   ttKitchen     the family table by candle: bread, soup, window at dusk, dresser with plates, wall clock
//   ttSickroom    the bed at night: moon window, curtains, candle on the nightstand, quilt, chair, the doctor's bag
//   ttMicro       the wound under the microscope: tissue, the puncture, Clostridium tetani with terminal spores, toxin
//   ttNerve       the signal: motor neuron, inhibitory interneuron, muscle fibre; normal vs toxin-blocked inhibition
//   ttChest       the breathing muscles: ribs, intercostals, diaphragm, lungs (x-ray look)
//   ttClinic      today: a clean clinic, a vaccine vial and syringe on a tray, daylight
// ============================================================================
'use strict';
const TT_PAL = { night: '#0b1230', moon: '#a9bcff', candle: '#ffc27a', fire: '#ff8a3a', fireR: '#ffb060', fireS: '#1a0508', ink: '#1a0e08' };
// ---------------------------------------------------------------- shared texture tiles (made once)
const TT_TEX = {};
function ttTex(key, w, h, fn) { if (TT_TEX[key]) return TT_TEX[key]; const c = mkCanvas(w, h), x = c.getContext('2d'); fn(x, w, h); return TT_TEX[key] = c; }
// rough stone and brick courses
function ttStoneTile(base) {
    return ttTex('stone' + base, 512, 512, (x, w, h) => {
        x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rngFrom(41); let y = 0;
        while (y < h) { const rh = 34 + r() * 26; let xx = -r() * 60;
            while (xx < w) { const rw = 50 + r() * 70, c = shade(base, 0.05 + r() * 0.3);
                x.fillStyle = c; x.beginPath(); x.roundRect(xx + 3, y + 3, rw - 6, rh - 6, 8 + r() * 6); x.fill();
                x.fillStyle = col(tint(base, 0.2), 0.18); x.beginPath(); x.roundRect(xx + 6, y + 5, rw - 16, 6, 3); x.fill();
                for (const ox of [-w, w]) { x.fillStyle = c; x.beginPath(); x.roundRect(xx + 3 + ox, y + 3, rw - 6, rh - 6, 10); x.fill(); }
                xx += rw; }
            y += rh; }
        for (let k = 0; k < 900; k++) { x.fillStyle = `rgba(0,0,0,${r() * 0.12})`; x.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
    });
}
function ttBrickTile(base) {
    return ttTex('brick' + base, 256, 256, (x, w, h) => {
        x.fillStyle = shade(base, 0.6); x.fillRect(0, 0, w, h); const r = rngFrom(17), bh = 22, bw = 64;
        for (let row = 0; row * bh < h; row++) for (let k = -1; k * bw < w + bw; k++) { const xx = k * bw + (row % 2) * bw / 2;
            x.fillStyle = shade(base, r() * 0.3); x.fillRect(xx + 2, row * bh + 2, bw - 4, bh - 4); x.fillStyle = 'rgba(255,220,180,0.06)'; x.fillRect(xx + 3, row * bh + 3, bw - 8, 3); }
    });
}
function ttPlankTile(base, vertical = false) {
    return ttTex('plank' + base + vertical, 512, 512, (x, w, h) => {
        x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rngFrom(23), pw = 64;
        for (let k = 0; k * pw < w; k++) { x.fillStyle = shade(base, r() * 0.25); x.fillRect(k * pw + 1, 0, pw - 2, h);
            x.strokeStyle = col(shade(base, 0.5), 0.35); x.lineWidth = 1.2; for (let g = 0; g < 7; g++) { const gx = k * pw + 6 + r() * (pw - 12); x.beginPath(); x.moveTo(gx, 0); for (let yy = 0; yy <= h; yy += 32) x.lineTo(gx + Math.sin(yy * 0.02 + g) * 2.5, yy); x.stroke(); }
            x.fillStyle = col(shade(base, 0.7), 0.9); x.fillRect(k * pw, 0, 2, h);
            for (let n = 0; n < 2; n++) { x.fillStyle = shade(base, 0.75); ellipse(x, k * pw + pw / 2 + (r() - 0.5) * 30, r() * h, 3, 3); x.fill(); } }
    });
}
// draw a tile over a rect (optionally in perspective rows)
function ttFillTile(ctx, tile, x, y, w, h, sc = 1, ox = 0, oy = 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); const tw = tile.width * sc, th = tile.height * sc;
    for (let yy = y - ((oy % th) + th) % th; yy < y + h; yy += th) for (let xx = x - ((ox % tw) + tw) % tw; xx < x + w; xx += tw) ctx.drawImage(tile, xx, yy, tw, th);
    ctx.restore();
}
// a light pool / a cast shaft
function ttShaft(ctx, pts, c, a) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
    const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]); g.addColorStop(0, col(c, a)); g.addColorStop(1, col(c, 0)); ctx.fillStyle = g; ctx.fill(); ctx.restore(); }
function ttClouds(ctx, t, x0, x1, y0, y1, c, a, seed = 1, n = 9) { const r = rngFrom(seed);
    for (let k = 0; k < n; k++) { const cx = lerp(x0, x1, r()) + t * (6 + r() * 6), cy = lerp(y0, y1, r()), w = 160 + r() * 260;
        for (let b = 0; b < 6; b++) { const bx = cx + (b - 2.5) * w * 0.18, by = cy - Math.sin(b / 5 * Math.PI) * w * 0.12;
            ctx.fillStyle = rg(ctx, bx, by, 2, w * 0.24, [[0, col(c, a)], [1, col(c, 0)]]); ctx.beginPath(); ctx.arc(bx, by, w * 0.24, 0, TAU); ctx.fill(); }
        ctx.fillStyle = col(tint(c, 0.4), a * 0.5); ellipse(ctx, cx, cy - w * 0.1, w * 0.4, w * 0.06); ctx.fill(); }
}
// ---------------------------------------------------------------- forge props
// anvil (horn to the left) on an elm stump; returns the face of the anvil (where the iron lies)
function ttAnvil(ctx, x, y, s, t, heat = 0, Lt = { x: -0.7 }) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // stump
    ctx.fillStyle = lg(ctx, -95, 0, 95, 0, [[0, '#2a1a10'], [0.3, '#5a3a22'], [0.7, '#3a2414'], [1, '#1a0e08']]); ctx.beginPath(); ctx.moveTo(-90, -150); ctx.lineTo(90, -150); ctx.lineTo(104, 10); ctx.lineTo(-104, 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(20,10,4,0.5)'; ctx.lineWidth = 2; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(-80 + k * 26, -146); ctx.lineTo(-86 + k * 29, 6); ctx.stroke(); }
    ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 7; for (const yy of [-120, -20]) { ctx.beginPath(); ctx.moveTo(-94, yy); ctx.lineTo(96, yy); ctx.stroke(); }
    ctx.fillStyle = '#6a4a30'; ellipse(ctx, 0, -150, 90, 16); ctx.fill();
    // body: waist, feet, face, horn, heel
    const g = lg(ctx, 0, -260, 0, -150, [[0, '#6a6e74'], [0.18, '#3a3c40'], [1, '#18191c']]);
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(-70, -150); ctx.lineTo(-48, -190); ctx.lineTo(-40, -222); ctx.lineTo(-90, -232); ctx.quadraticCurveTo(-190, -236, -250, -258); ctx.quadraticCurveTo(-170, -270, -96, -270);
    ctx.lineTo(150, -270); ctx.lineTo(156, -232); ctx.lineTo(62, -224); ctx.lineTo(54, -190); ctx.lineTo(80, -150); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(10,8,8,0.8)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = lg(ctx, -96, 0, 150, 0, [[0, '#8a8e94'], [0.5, '#c8ccd0'], [1, '#6a6e74']]); ctx.fillRect(-96, -274, 246, 8);   // polished face
    ctx.fillStyle = '#101012'; ctx.fillRect(100, -270, 14, 6); ellipse(ctx, 128, -268, 5, 3); ctx.fill();   // hardy & pritchel holes
    if (heat > 0) { glow(ctx, 30, -276, 160, '#ff8a3a', 0.4 * heat); }
    ctx.restore();
    return [x + 30 * s, y - 274 * s];
}
// hot sparks from a strike at t0: deterministic ballistic particles with drag; bright heads, streaked tails
function ttSparks(ctx, x, y, t, t0, n = 46, seed = 1, k = 1) {
    const dt = t - t0; if (dt < 0 || dt > 1.1) return; const r = rngFrom(seed * 131 + Math.round(t0 * 100));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < n * k; i++) {
        const a = -Math.PI / 2 + (r() - 0.5) * 2.6, sp = 500 + r() * 1100, life = 0.25 + r() * 0.75, dr = 2.6;
        if (dt > life) continue; const e = (1 - Math.exp(-dr * dt)) / dr;
        const px = x + Math.cos(a) * sp * e, py = y + Math.sin(a) * sp * e + 900 * dt * dt * 0.5;
        const vx = Math.cos(a) * sp * Math.exp(-dr * dt), vy = Math.sin(a) * sp * Math.exp(-dr * dt) + 900 * dt, f = 1 - dt / life;
        ctx.strokeStyle = `rgba(255,${(150 + 90 * f) | 0},${(60 + 120 * f * f) | 0},${0.9 * f})`; ctx.lineWidth = 1.5 + 2.5 * f;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - vx * 0.022, py - vy * 0.022); ctx.stroke();
    }
    glow(ctx, x, y, 220 * Math.exp(-dt / 0.08), '#ffd890', 0.9 * Math.exp(-dt / 0.08));
    ctx.restore();
}
function ttCoals(ctx, x, y, w, h, t, k = 1, seed = 1) {
    const r = rngFrom(seed);
    ctx.fillStyle = '#1a0806'; ctx.beginPath(); ctx.ellipse(x, y, w / 2, h / 2, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 70; i++) { const px = x + (r() - 0.5) * w * 0.9, py = y + (r() - 0.5) * h * 0.6, rr = 8 + r() * 16, fl = 0.55 + 0.45 * fbm(t * (1.5 + r()) + i, seed);
        ctx.fillStyle = `rgb(${(120 + 135 * fl * k) | 0},${(30 + 110 * fl * fl * k) | 0},${(10 + 40 * fl * fl * fl * k) | 0})`; ctx.beginPath(); ctx.ellipse(px, py, rr, rr * 0.6, r() * 3, 0, TAU); ctx.fill(); }
    glow(ctx, x, y, w * 0.8, '#ff6a1a', 0.55 * k); glow(ctx, x, y, w * 0.35, '#ffd890', 0.35 * k);
}
function ttToolWall(ctx, x, y, w, t) {
    ctx.fillStyle = '#2a1a10'; ctx.fillRect(x, y, w, 14); ctx.fillStyle = 'rgba(255,200,140,0.12)'; ctx.fillRect(x, y, w, 3);
    const r = rngFrom(61); let xx = x + 24;
    while (xx < x + w - 30) { const kind = Math.floor(r() * 4), sw = Math.sin(t * 0.7 + xx) * 0.02;
        ctx.save(); ctx.translate(xx, y + 10); ctx.rotate(sw); ctx.strokeStyle = '#1a1614'; ctx.fillStyle = '#2c2a2a'; ctx.lineCap = 'round';
        if (kind === 0) { ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-10, 190); ctx.moveTo(6, 0); ctx.lineTo(12, 190); ctx.stroke(); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-10, 190); ctx.lineTo(-4, 230); ctx.moveTo(12, 190); ctx.lineTo(4, 230); ctx.stroke(); }   // tongs
        else if (kind === 1) { ctx.fillStyle = '#5a3a22'; ctx.fillRect(-5, 0, 10, 150); ctx.fillStyle = '#3a3c40'; ctx.fillRect(-26, 150, 52, 30); }   // hammer, head down
        else if (kind === 2) { ctx.lineWidth = 9; ctx.strokeStyle = '#3a3634'; ctx.beginPath(); ctx.arc(0, 40, 28, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke(); }   // horseshoe
        else { ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 120); ctx.stroke(); ctx.fillStyle = '#3a3634'; ctx.beginPath(); ctx.moveTo(-14, 120); ctx.lineTo(14, 120); ctx.lineTo(0, 170); ctx.closePath(); ctx.fill(); }   // punch / chisel
        ctx.restore(); xx += 44 + r() * 30; }
}
// ---------------------------------------------------------------- THE FORGE
// o: {heat 0..1, strikes: [t...] for sparks at the anvil, anvil: false to omit, night: 0..1 window colour}
function ttForge(ctx, t, cam, o = {}) {
    const heat = o.heat ?? 1, flick = 0.85 + 0.15 * fbm(t * 3.1, 9) + 0.08 * Math.sin(t * 17.3), hf = heat * flick;
    // far: roof rafters and back wall
    layer(ctx, cam, 0.7, () => {
        ctx.fillStyle = '#0c0806'; ctx.fillRect(-300, -300, W + 600, H + 600);
        ttFillTile(ctx, ttStoneTile('#4a3a30'), -300, 120, W + 600, 1100, 0.9);
        ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, `rgba(255,140,60,${0.32 * hf})`], [0.5, 'rgba(60,30,20,0.25)'], [1, 'rgba(10,12,24,0.55)']]); ctx.globalCompositeOperation = 'multiply'; ctx.fillRect(-300, 120, W + 600, 1100); ctx.globalCompositeOperation = 'source-over';
        // rafters
        ctx.fillStyle = '#140c08'; ctx.fillRect(-300, -300, W + 600, 430);
        for (let k = -2; k < 9; k++) { ctx.fillStyle = k % 2 ? '#22140c' : '#1c100a'; ctx.beginPath(); ctx.moveTo(k * 150 - 40, 130); ctx.lineTo(k * 150 + 120, -300); ctx.lineTo(k * 150 + 150, -300); ctx.lineTo(k * 150 - 10, 130); ctx.fill(); }
        ctx.fillStyle = lg(ctx, 0, 100, 0, 160, [[0, '#2a1a10'], [1, '#120a06']]); ctx.fillRect(-300, 100, W + 600, 60);
        ctx.fillStyle = `rgba(255,150,80,${0.18 * hf})`; ctx.fillRect(-300, 100, 700, 6);
        // window (right), night-blue panes, mullions, a cast shaft with smoke
        const wx = 700, wy = 300, ww = 260, wh = 330, night = o.night ?? 1;
        ctx.fillStyle = '#100a08'; ctx.fillRect(wx - 22, wy - 22, ww + 44, wh + 44);
        ctx.fillStyle = lg(ctx, 0, wy, 0, wy + wh, night ? [[0, '#1a2a5a'], [1, '#4a5a8a']] : [[0, '#c8d8e8'], [1, '#e8e0c8']]); ctx.fillRect(wx, wy, ww, wh);
        if (night) { ctx.fillStyle = '#e8eeff'; ellipse(ctx, wx + 190, wy + 80, 26, 26); ctx.fill(); glow(ctx, wx + 190, wy + 80, 110, '#a9bcff', 0.4); }
        ctx.strokeStyle = '#140c08'; ctx.lineWidth = 12; ctx.strokeRect(wx, wy, ww, wh); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(wx, wy, ww, 30);
        ttToolWall(ctx, 470, 520, 220, t);
        // horseshoes on the post, a lantern hook
        ctx.fillStyle = '#1e120a'; ctx.fillRect(440, 130, 34, 1100); ctx.fillRect(1010, 130, 34, 1100);
    });
    // the hearth: brick mass, glowing firebed, hood and chimney; bellows at the far left
    layer(ctx, cam, 0.85, () => {
        const hx = -40, hw = 470, top = 560, bed = 900;
        ctx.save(); ctx.beginPath(); ctx.moveTo(hx + 80, -300); ctx.lineTo(hx + 330, -300); ctx.lineTo(hx + 330, 300); ctx.lineTo(hx + hw + 30, top); ctx.lineTo(hx - 60, top); ctx.lineTo(hx + 80, 300); ctx.closePath(); ctx.clip();
        ttFillTile(ctx, ttBrickTile('#7a4030'), hx - 100, -300, hw + 200, top + 300, 1.0); ctx.fillStyle = lg(ctx, 0, 0, 0, top, [[0, 'rgba(6,4,4,0.85)'], [0.7, 'rgba(30,10,4,0.4)'], [1, `rgba(255,120,40,${0.3 * hf})`]]); ctx.fillRect(hx - 100, -300, hw + 300, top + 300); ctx.restore();
        ctx.fillStyle = '#1a0e08'; ctx.fillRect(hx - 60, top - 20, hw + 90, 26);
        // hearth body
        ttFillTile(ctx, ttBrickTile('#6a3424'), hx, top, hw, 680, 1.0, 20);
        ctx.fillStyle = lg(ctx, hx, 0, hx + hw, 0, [[0, 'rgba(0,0,0,0.55)'], [0.8, 'rgba(0,0,0,0.05)'], [1, 'rgba(0,0,0,0.4)']]); ctx.fillRect(hx, top, hw, 680);
        ctx.fillStyle = '#100604'; ctx.beginPath(); ctx.roundRect(hx + 60, bed - 120, hw - 120, 220, [80, 80, 6, 6]); ctx.fill();
        ttCoals(ctx, hx + hw / 2, bed + 50, hw - 150, 90, t, hf, 3);
        for (let k = 0; k < 4; k++) flame(ctx, hx + 140 + k * 70, bed + 40, 50 + k * 4, 120 + 40 * fbm(t * 2 + k, k) * heat, t, heat, k + 1);
        glow(ctx, hx + hw / 2, bed, 520, '#ff7a2a', 0.5 * hf);
        ctx.fillStyle = '#2a1a12'; ctx.fillRect(hx - 10, bed + 160, hw + 20, 26); ctx.fillStyle = `rgba(255,160,90,${0.35 * hf})`; ctx.fillRect(hx - 10, bed + 160, hw + 20, 4);
        // bellows (leather wedge, boards, nozzle)
        const pump = 0.5 + 0.5 * Math.sin(t * 2.2);
        ctx.save(); ctx.translate(hx - 20, bed - 260); ctx.fillStyle = '#3a2214'; ctx.beginPath(); ctx.moveTo(0, -60 - pump * 30); ctx.lineTo(170, -10); ctx.lineTo(170, 10); ctx.lineTo(0, 60); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#140a04'; ctx.lineWidth = 3; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(k * 30, -50 + k * 9 - pump * 30 * (1 - k / 6)); ctx.lineTo(k * 30, 50 - k * 9); ctx.stroke(); } ctx.restore();
        glow(ctx, hx + hw / 2, bed - 200, 300, '#ff9a48', 0.18 * hf);
    });
    // floor
    layer(ctx, cam, 1.0, () => {
        const fy = 1190;
        ctx.fillStyle = lg(ctx, 0, fy, 0, H + 300, [[0, '#2a1c14'], [0.4, '#1c120c'], [1, '#0a0604']]); ctx.fillRect(-300, fy, W + 600, H + 300 - fy);
        const r = rngFrom(71); for (let k = 0; k < 260; k++) { const px = r() * (W + 400) - 200, py = fy + Math.pow(r(), 1.6) * (H - fy + 200), sz = 1 + (py - fy) / 260;
            ctx.fillStyle = r() < 0.5 ? 'rgba(10,6,4,0.5)' : 'rgba(120,90,70,0.18)'; ellipse(ctx, px, py, (2 + r() * 6) * sz, (1 + r() * 2) * sz, r()); ctx.fill(); }
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 260, fy + 60, 10, 700, [[0, `rgba(255,120,50,${0.35 * hf})`], [1, 'rgba(255,120,50,0)']]); ctx.fillRect(-300, fy, W + 600, 900); ctx.restore();
        ttShaft(ctx, [[720, 640], [960, 640], [700, fy + 300], [300, fy + 300]], o.night === 0 ? '#ffe8c0' : '#8aa0e0', 0.12);
        // quench barrel (right) with a reflection
        const bx = 950, by = 1390; ctx.fillStyle = lg(ctx, bx - 110, 0, bx + 110, 0, [[0, '#1a0e08'], [0.4, '#4a2e1a'], [1, '#140a06']]); ctx.beginPath(); ctx.moveTo(bx - 100, by - 220); ctx.quadraticCurveTo(bx - 120, by - 110, bx - 100, by); ctx.lineTo(bx + 100, by); ctx.quadraticCurveTo(bx + 120, by - 110, bx + 100, by - 220); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#2a2624'; ctx.lineWidth = 8; for (const yy of [by - 190, by - 40]) { ctx.beginPath(); ctx.moveTo(bx - 108, yy); ctx.lineTo(bx + 108, yy); ctx.stroke(); }
        ctx.fillStyle = '#0a1018'; ellipse(ctx, bx, by - 220, 100, 20); ctx.fill(); ctx.fillStyle = `rgba(255,150,80,${0.4 * hf})`; ellipse(ctx, bx - 30, by - 222, 40, 5); ctx.fill();
        if (o.anvil !== false) ttAnvil(ctx, o.ax ?? 660, o.ay ?? 1470, o.as ?? 1.0, t, o.anvilHeat ?? 0.6);
    });
    // air: smoke and embers rising from the hearth, sparks at the anvil
    layer(ctx, cam, 1.0, () => {
        fogLayer(ctx, t, 420, 600, '#5a3a2a', 0.22, 14, 4); fogLayer(ctx, t, 900, 500, '#3a2a24', 0.16, 9, 5);
        const r = rngFrom(19); ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 40; i++) { const ph = (t * (0.18 + r() * 0.2) + r()) % 1, ex = 60 + r() * 380 + Math.sin(ph * 9 + i) * 40, ey = 900 - ph * 900;
            ctx.fillStyle = `rgba(255,${(150 + r() * 80) | 0},70,${(1 - ph) * 0.8})`; ctx.beginPath(); ctx.arc(ex, ey, 1.5 + r() * 2.5, 0, TAU); ctx.fill(); }
        ctx.restore();
        if (o.fg !== false) layer(ctx, cam, 1.3, () => { const gx = -30, gy = 1860; ctx.fillStyle = '#140a06'; ctx.fillRect(gx - 40, gy - 260, 40, 260); ctx.fillRect(gx + 160, gy - 260, 40, 260); ctx.fillRect(gx - 60, gy - 280, 280, 30);
            ctx.fillStyle = lg(ctx, gx + 80, gy - 520, gx + 80, gy - 280, [[0, '#4a4440'], [1, '#1a1614']]); ctx.beginPath(); ctx.arc(gx + 80, gy - 400, 150, 0, TAU); ctx.fill(); ctx.strokeStyle = `rgba(255,140,70,${0.3 * hf})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(gx + 80, gy - 400, 146, -2.6, -1.4); ctx.stroke();
            ctx.fillStyle = '#100806'; ctx.beginPath(); ctx.moveTo(1000, gy); ctx.lineTo(1030, gy - 200); ctx.lineTo(1220, gy - 200); ctx.lineTo(1240, gy); ctx.fill(); const r = rngFrom(4); for (let k = 0; k < 20; k++) { ctx.fillStyle = '#1e1a18'; ellipse(ctx, 1040 + r() * 180, gy - 200 - r() * 30, 14, 10, r()); ctx.fill(); } });
        if (o.strikes && o.anvil !== false) { const ap = [(o.ax ?? 660) + 30 * (o.as ?? 1), (o.ay ?? 1470) - 274 * (o.as ?? 1)]; for (const s of o.strikes) if (t >= s && t < s + 1.1) ttSparks(ctx, ap[0], ap[1], t, s, 46, 2); }
    });
}
// ---------------------------------------------------------------- THE VILLAGE STREET
// timber-framed house with a tiled gable; front facing, x = centre, y = ground
function ttHouse(ctx, x, y, w, h, o = {}) {
    const r = rngFrom(o.seed || 1), roofH = w * (0.55 + r() * 0.2), plaster = o.plaster || ['#d8c8a8', '#cbb894', '#e0d0b4', '#c8b090'][Math.floor(r() * 4)], beam = o.beam || '#3a2414', lit = o.lit ?? 0.5, fog = o.fog ?? 0;
    const L = x - w / 2, R = x + w / 2, T = y - h;
    ctx.fillStyle = plaster; ctx.fillRect(L, T, w, h);
    ctx.fillStyle = lg(ctx, L, 0, R, 0, [[0, 'rgba(0,0,0,0.05)'], [1, 'rgba(0,0,0,0.3)']]); ctx.fillRect(L, T, w, h);
    // half-timbering: posts, rails, braces
    ctx.strokeStyle = beam; ctx.lineWidth = Math.max(3, w * 0.035); ctx.lineCap = 'square';
    const posts = 3 + Math.floor(r() * 3); ctx.beginPath();
    for (let k = 0; k <= posts; k++) { const px = L + w * k / posts; ctx.moveTo(px, T); ctx.lineTo(px, y); }
    const floors = h > w * 1.1 ? 2 : 1; for (let f = 0; f <= floors; f++) { const py = T + h * f / floors; ctx.moveTo(L, py); ctx.lineTo(R, py); }
    for (let k = 0; k < posts; k++) if (r() < 0.6) { const px = L + w * k / posts, py = T + h * (floors > 1 ? 0.5 : 0); ctx.moveTo(px, py + h / floors); ctx.lineTo(px + w / posts, py); }
    ctx.stroke();
    // windows (warm when lit), shutters, a door
    for (let f = 0; f < floors; f++) for (let k = 0; k < posts; k++) { if (f === floors - 1 && k === Math.floor(posts / 2)) continue; if (r() < 0.25) continue;
        const cx = L + w * (k + 0.5) / posts, cy = T + h * (f + 0.45) / floors, ww = w / posts * 0.42, wh = h / floors * 0.36, on = r() < lit;
        ctx.fillStyle = '#1a1210'; ctx.fillRect(cx - ww / 2 - 3, cy - wh / 2 - 3, ww + 6, wh + 6);
        ctx.fillStyle = on ? lg(ctx, 0, cy - wh / 2, 0, cy + wh / 2, [[0, '#ffd890'], [1, '#e8902a']]) : '#2a3448'; ctx.fillRect(cx - ww / 2, cy - wh / 2, ww, wh);
        ctx.strokeStyle = '#1a1210'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy - wh / 2); ctx.lineTo(cx, cy + wh / 2); ctx.moveTo(cx - ww / 2, cy); ctx.lineTo(cx + ww / 2, cy); ctx.stroke();
        if (on) glow(ctx, cx, cy, ww * 2.2, '#ffb060', 0.28);
        ctx.fillStyle = o.shutter || '#4a5a3a'; ctx.fillRect(cx - ww / 2 - ww * 0.38, cy - wh / 2, ww * 0.32, wh); ctx.fillRect(cx + ww / 2 + ww * 0.06, cy - wh / 2, ww * 0.32, wh); }
    { const dx = L + w * (Math.floor(posts / 2) + 0.5) / posts, dw = w / posts * 0.5, dh = Math.min(h / floors * 0.72, dw * 2.2); ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.roundRect(dx - dw / 2, y - dh, dw, dh, [dw / 2, dw / 2, 0, 0]); ctx.fill(); ctx.fillStyle = 'rgba(255,200,140,0.08)'; ctx.fillRect(dx - dw / 2 + 4, y - dh + dw / 2, 3, dh - dw / 2); }
    // gable roof with tile courses and an overhang; a chimney
    const rc = o.roof || ['#7a3a28', '#6a3226', '#5a2e24', '#4a3a34'][Math.floor(r() * 4)];
    ctx.fillStyle = plaster; ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(x, T - roofH); ctx.lineTo(R, T); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = beam; ctx.lineWidth = Math.max(3, w * 0.03); ctx.beginPath(); ctx.moveTo(x, T - roofH * 0.9); ctx.lineTo(x, T); ctx.moveTo(L + w * 0.2, T - roofH * 0.2); ctx.lineTo(x, T - roofH * 0.6); ctx.lineTo(R - w * 0.2, T - roofH * 0.2); ctx.stroke();
    if (r() < 0.7) { ctx.fillStyle = '#2a3448'; ctx.fillRect(x - w * 0.06, T - roofH * 0.45, w * 0.12, roofH * 0.2); }
    const ov = w * 0.08; ctx.fillStyle = rc; ctx.beginPath(); ctx.moveTo(L - ov, T + 6); ctx.lineTo(x, T - roofH - ov * 0.6); ctx.lineTo(R + ov, T + 6); ctx.lineTo(R + ov - 14, T + 18); ctx.lineTo(x, T - roofH + 14); ctx.lineTo(L - ov + 14, T + 18); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(rc, 0.5); ctx.lineWidth = 2; ctx.stroke();
    if (r() < 0.8) { const cx = x + w * (r() < 0.5 ? -0.22 : 0.22), cy = T - roofH * 0.55; ctx.fillStyle = '#5a3a2e'; ctx.fillRect(cx - w * 0.04, cy - roofH * 0.35, w * 0.08, roofH * 0.4); ctx.fillStyle = '#2a1a14'; ctx.fillRect(cx - w * 0.05, cy - roofH * 0.37, w * 0.1, 8); }
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(L, T, w, 14);
    if (fog) { ctx.fillStyle = col(o.fogC || '#8a90b0', fog); ctx.fillRect(L - ov, T - roofH - ov, w + ov * 2, h + roofH + ov + 2); }
    return { roofTop: [x, T - roofH], L, R, T };
}
function ttChurch(ctx, x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const st = o.stone || '#8a8478', fog = o.fog ?? 0;
    ctx.fillStyle = st; ctx.fillRect(-260, -300, 520, 300);                                    // nave end
    ctx.fillStyle = '#5a3a30'; ctx.beginPath(); ctx.moveTo(-290, -300); ctx.lineTo(0, -470); ctx.lineTo(290, -300); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(st, 0.1); ctx.fillRect(-90, -900, 180, 900);                              // tower
    ctx.fillStyle = shade(st, 0.3); ctx.fillRect(40, -900, 50, 900);
    ctx.fillStyle = '#2a2a3a'; for (const yy of [-760, -560]) { ctx.beginPath(); ctx.roundRect(-30, yy, 60, 110, [30, 30, 0, 0]); ctx.fill(); }
    ctx.fillStyle = '#2a2430'; ctx.beginPath(); ctx.moveTo(-26, -340); ctx.lineTo(-26, -400); ctx.arc(0, -400, 26, Math.PI, 0); ctx.lineTo(26, -340); ctx.closePath(); ctx.fill();   // Black Death: a lancet opening (no clock face)
    ctx.strokeStyle = '#4a4040'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-24, -392 + k * 14); ctx.lineTo(24, -386 + k * 14); ctx.stroke(); }
    ctx.fillStyle = '#3a4a48'; ctx.beginPath(); ctx.moveTo(-110, -900); ctx.lineTo(0, -1320); ctx.lineTo(110, -900); ctx.closePath(); ctx.fill();   // spire (green copper)
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.moveTo(0, -1320); ctx.lineTo(110, -900); ctx.lineTo(30, -900); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -1320); ctx.lineTo(0, -1400); ctx.moveTo(-22, -1372); ctx.lineTo(22, -1372); ctx.stroke();
    ctx.fillStyle = '#2a2a3a'; ctx.beginPath(); ctx.roundRect(-140, -230, 80, 150, [40, 40, 0, 0]); ctx.fill(); ctx.beginPath(); ctx.roundRect(60, -230, 80, 150, [40, 40, 0, 0]); ctx.fill();
    if (fog) { ctx.fillStyle = col(o.fogC || '#8a90b0', fog); ctx.fillRect(-300, -1410, 600, 1412); }
    ctx.restore();
}
// o: {time: 'day'|'dusk'|'night'}
function ttStreet(ctx, t, cam, o = {}) {
    const tm = o.time || 'dusk', sky = { day: [['#7aa0c8', 0], ['#c8d8e0', 0.7], ['#e8dcc0', 1]], dusk: [['#2a3a6a', 0], ['#a86a5a', 0.65], ['#f0b070', 1]], night: [['#060a1a', 0], ['#1a2448', 0.7], ['#3a4468', 1]] }[tm];
    const fogC = { day: '#b8c4c8', dusk: '#9a7a8a', night: '#2a3458' }[tm], lit = tm === 'day' ? 0.05 : tm === 'dusk' ? 0.55 : 0.75;
    layer(ctx, cam, 0.15, () => {
        ctx.fillStyle = lg(ctx, 0, -300, 0, 1000, sky.map(([c, s]) => [s, c])); ctx.fillRect(-400, -400, W + 800, 1500);
        if (tm !== 'day') { const mx = 760, my = 260; glow(ctx, mx, my, 260, tm === 'night' ? '#a9bcff' : '#ffd0a0', 0.4); ctx.fillStyle = tm === 'night' ? '#eef2ff' : '#fff0d8'; ellipse(ctx, mx, my, 44, 44); ctx.fill(); }
        ttClouds(ctx, t, -200, 1300, 80, 620, tm === 'day' ? '#ffffff' : tm === 'dusk' ? '#c88a7a' : '#3a4a78', 0.5, 3, 10);
        if (tm !== 'day') { const r = rngFrom(4); ctx.fillStyle = '#ffffff'; for (let k = 0; k < 80; k++) { ctx.globalAlpha = r() * (tm === 'night' ? 0.8 : 0.3); ctx.fillRect(r() * W * 1.4 - 200, r() * 500, 2, 2); } ctx.globalAlpha = 1; }
        // birds
        ctx.strokeStyle = 'rgba(20,16,24,0.7)'; ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { const bx = ((t * 40 + k * 170) % 1500) - 200, by = 360 + Math.sin(k * 3 + t * 0.6) * 40 + k * 18, fl = Math.sin(t * 9 + k) * 8; ctx.beginPath(); ctx.moveTo(bx - 14, by - fl); ctx.quadraticCurveTo(bx - 6, by - 4, bx, by); ctx.quadraticCurveTo(bx + 6, by - 4, bx + 14, by - fl); ctx.stroke(); }
    });
    // row 3: church closing the street + small far gables (fogged)
    layer(ctx, cam, 0.35, () => {
        const r = rngFrom(8); for (let k = 0; k < 8; k++) ttHouse(ctx, 120 + k * 130 + (r() - 0.5) * 30, 1020, 150, 150 + r() * 60, { seed: 30 + k, lit, fog: 0.45, fogC });
        ttChurch(ctx, 560, 1000, 0.62, { fog: 0.32, fogC });
    });
    // row 2: mid houses
    layer(ctx, cam, 0.6, () => { const r = rngFrom(9);
        for (const [x, w, h] of [[-40, 300, 360], [250, 250, 300], [830, 260, 310], [1110, 300, 380]]) ttHouse(ctx, x, 1100, w, h, { seed: 50 + x, lit, fog: 0.2, fogC });
        fogLayer(ctx, t, 1000, 260, fogC, 0.35, 10, 2);
    });
    // street: cobbles in perspective, gutters, near houses at both edges
    layer(ctx, cam, 1.0, () => {
        const vy = 1060, vx = 560;
        ctx.fillStyle = lg(ctx, 0, vy, 0, H + 200, [[0, '#5a5048'], [0.3, '#4a4038'], [1, '#221a14']]); ctx.fillRect(-300, vy, W + 600, H - vy + 300);
        const r = rngFrom(13); for (let row = 0; row < 60; row++) { const u = row / 60, y = vy + Math.pow(u, 1.9) * (H - vy + 260), sz = 6 + u * 70, span_ = 200 + u * 1900;
            for (let k = 0; k < span_ / sz; k++) { const x = vx - span_ / 2 + k * sz + (row % 2) * sz / 2 + (r() - 0.5) * sz * 0.2;
                ctx.fillStyle = `rgb(${(70 + r() * 40) | 0},${(62 + r() * 34) | 0},${(54 + r() * 30) | 0})`; ctx.beginPath(); ctx.ellipse(x, y, sz * 0.44, sz * 0.2, 0, 0, TAU); ctx.fill();
                ctx.fillStyle = 'rgba(255,230,200,0.08)'; ctx.beginPath(); ctx.ellipse(x - sz * 0.08, y - sz * 0.06, sz * 0.26, sz * 0.08, 0, 0, TAU); ctx.fill(); } }
        ctx.fillStyle = lg(ctx, 0, vy, 0, vy + 160, [[0, col(fogC, 0.6)], [1, col(fogC, 0)]]); ctx.fillRect(-300, vy, W + 600, 160);
        if (tm !== 'day') { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 860, 1500, 10, 500, [[0, 'rgba(255,140,60,0.35)'], [1, 'rgba(255,140,60,0)']]); ctx.fillRect(400, 1100, 900, 900); ctx.restore(); }
    });
    // near frontage, left: houses close to the camera (big), right: THE FORGE with its open door and the horseshoe sign
    layer(ctx, cam, 1.25, () => {
        ttHouse(ctx, -120, 1560, 480, 900, { seed: 77, lit, shutter: '#3a4a5a' });
        // the forge: stone ground floor, open double door with firelight, timber upper floor, iron sign on a bracket
        const fx = 1060, fy = 1580;
        ttFillTile(ctx, ttStoneTile('#6a6058'), fx - 240, fy - 520, 480, 520, 0.8);
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(fx - 240, fy - 520, 480, 520);
        ctx.fillStyle = '#140806'; ctx.beginPath(); ctx.roundRect(fx - 200, fy - 380, 260, 380, [120, 120, 0, 0]); ctx.fill();
        const fl = 0.8 + 0.2 * fbm(t * 3, 2); ctx.save(); ctx.beginPath(); ctx.roundRect(fx - 200, fy - 380, 260, 380, [120, 120, 0, 0]); ctx.clip();
        ctx.fillStyle = rg(ctx, fx - 70, fy - 120, 10, 300, [[0, `rgba(255,170,80,${0.9 * fl})`], [0.5, `rgba(200,70,20,${0.5 * fl})`], [1, 'rgba(40,10,4,0.2)']]); ctx.fillRect(fx - 220, fy - 400, 300, 420);
        ctx.restore(); glow(ctx, fx - 70, fy - 150, 340, '#ff8a3a', 0.35 * fl);
        ctx.fillStyle = '#3a2414'; ctx.save(); ctx.translate(fx - 200, fy - 380); ctx.transform(1, 0.12, 0, 1, 0, 0); ctx.fillRect(-130, 0, 130, 380); ctx.restore();
        ttHouse(ctx, fx, fy - 520, 480, 380, { seed: 91, lit: 0.9, shutter: '#5a2a22' });
        ctx.strokeStyle = '#1a1210'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(fx - 240, fy - 600); ctx.lineTo(fx - 400, fy - 600); ctx.moveTo(fx - 240, fy - 650); ctx.lineTo(fx - 380, fy - 600); ctx.stroke();
        const sw = Math.sin(t * 1.3) * 0.08; ctx.save(); ctx.translate(fx - 360, fy - 596); ctx.rotate(sw); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-30, 40); ctx.moveTo(30, 0); ctx.lineTo(30, 40); ctx.stroke();
        ctx.lineWidth = 14; ctx.strokeStyle = '#2a2624'; ctx.beginPath(); ctx.arc(0, 90, 46, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke(); ctx.fillStyle = '#1a1210'; ctx.fillRect(-46, 40, 92, 10); ctx.restore();
        // barrels and a cart wheel by the door
        for (const [bx, s] of [[fx - 280, 1], [fx - 360, 0.85]]) { ctx.fillStyle = lg(ctx, bx - 50 * s, 0, bx + 50 * s, 0, [[0, '#1e120a'], [0.4, '#5a3a22'], [1, '#1a0e08']]); ctx.fillRect(bx - 46 * s, fy - 130 * s, 92 * s, 130 * s); ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 5; for (const yy of [0.2, 0.8]) { ctx.beginPath(); ctx.moveTo(bx - 48 * s, fy - 130 * s * yy); ctx.lineTo(bx + 48 * s, fy - 130 * s * yy); ctx.stroke(); } }
        ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(280, 1640, 120, 0, TAU); ctx.stroke(); ctx.lineWidth = 6; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI; ctx.beginPath(); ctx.moveTo(280 + Math.cos(a) * 118, 1640 + Math.sin(a) * 118); ctx.lineTo(280 - Math.cos(a) * 118, 1640 - Math.sin(a) * 118); ctx.stroke(); }
        ctx.fillStyle = '#3a2414'; ellipse(ctx, 280, 1640, 22, 22); ctx.fill();
    });
}
// ---------------------------------------------------------------- THE KITCHEN TABLE (candle)
function ttKitchen(ctx, t, cam, o = {}) {
    const fl = 0.86 + 0.14 * fbm(t * 4, 3), cx = 560, cy = 1080;
    layer(ctx, cam, 0.6, () => {
        ttFillTile(ctx, ttPlankTile('#4a3426', true), -300, -300, W + 600, 1500, 1);
        ctx.fillStyle = rg(ctx, cx, cy - 200, 40, 900, [[0, `rgba(255,170,90,${0.25 * fl})`], [0.5, 'rgba(40,20,10,0.4)'], [1, 'rgba(6,4,8,0.85)']]); ctx.fillRect(-300, -300, W + 600, 1500);
        // window with dusk blue, a pot of herbs on the sill
        const wx = 120, wy = 360, ww = 280, wh = 380; ctx.fillStyle = '#1a0e08'; ctx.fillRect(wx - 24, wy - 24, ww + 48, wh + 60);
        ctx.fillStyle = lg(ctx, 0, wy, 0, wy + wh, [[0, '#1a2448'], [1, '#5a5a7a']]); ctx.fillRect(wx, wy, ww, wh);
        ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip(); ttClouds(ctx, t, wx - 50, wx + ww, wy + 40, wy + 200, '#6a6a8a', 0.4, 6, 3); ctx.restore();
        ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh / 3); ctx.lineTo(wx + ww, wy + wh / 3); ctx.moveTo(wx, wy + 2 * wh / 3); ctx.lineTo(wx + ww, wy + 2 * wh / 3); ctx.stroke();
        ctx.fillStyle = '#7a3a28'; ctx.fillRect(wx + 30, wy + wh - 40, 60, 46); ctx.fillStyle = '#3a5a2a'; for (let k = 0; k < 9; k++) { ellipse(ctx, wx + 60 + Math.sin(k * 2) * 26, wy + wh - 60 - k * 6, 16, 8, k); ctx.fill(); }
        // dresser with plates (right)
        const dx = 700; ctx.fillStyle = '#3a2416'; ctx.fillRect(dx, 300, 380, 900); ctx.fillStyle = '#2a1a10'; for (const yy of [420, 560, 700]) ctx.fillRect(dx, yy, 380, 16);
        for (const [yy, n] of [[420, 4], [560, 4], [700, 3]]) for (let k = 0; k < n; k++) { const px = dx + 60 + k * 90; ctx.fillStyle = '#d8d0c0'; ellipse(ctx, px, yy - 50, 40, 46); ctx.fill(); ctx.strokeStyle = '#3a5a8a'; ctx.lineWidth = 4; ellipse(ctx, px, yy - 50, 30, 35); ctx.stroke(); }
        // wall clock
        ctx.fillStyle = '#3a2416'; ctx.beginPath(); ctx.roundRect(470, 180, 140, 320, 20); ctx.fill(); ctx.fillStyle = '#e8dcc0'; ellipse(ctx, 540, 260, 50, 50); ctx.fill(); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(540, 260); ctx.lineTo(540, 226); ctx.moveTo(540, 260); ctx.lineTo(566, 270); ctx.stroke();
        const pend = Math.sin(t * Math.PI * 136 / 60) * 0.25; ctx.save(); ctx.translate(540, 330); ctx.rotate(pend); ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 130); ctx.stroke(); ctx.fillStyle = '#c8a050'; ellipse(ctx, 0, 140, 16, 16); ctx.fill(); ctx.restore();
    });
    // the table in perspective with the meal and the candle
    layer(ctx, cam, 1.0, () => {
        const ty = 1220; ctx.fillStyle = '#1a100a'; ctx.fillRect(-300, ty + 40, W + 600, H);
        ctx.save(); ctx.beginPath(); ctx.rect(-300, 1180, W + 600, H); ctx.clip(); for (let k = -8; k < 18; k++) { const x0 = 540 + k * 60, x1 = 540 + k * 200; ctx.fillStyle = k % 2 ? '#2e1e14' : '#281a10'; ctx.beginPath(); ctx.moveTo(x0, 1180); ctx.lineTo(x0 + 60, 1180); ctx.lineTo(x1 + 200, H + 300); ctx.lineTo(x1, H + 300); ctx.closePath(); ctx.fill(); } ctx.restore();
        ctx.fillStyle = rg(ctx, 560, 1600, 20, 700, [[0, 'rgba(255,170,90,0.12)'], [1, 'rgba(0,0,0,0.5)']]); ctx.fillRect(-300, 1180, W + 600, H);
        for (const [lx_, lw] of [[-40, 44], [1120, 44], [120, 34], [960, 34]]) { ctx.fillStyle = lg(ctx, lx_ - lw, 0, lx_ + lw, 0, [[0, '#1a0e08'], [0.5, '#4a2e1a'], [1, '#1a0e08']]); ctx.fillRect(lx_ - lw / 2, ty + 100, lw, lx_ < 0 || lx_ > 1080 ? 700 : 300); }
        for (const [chx, sd] of [[60, 1], [1010, -1]]) { ctx.fillStyle = '#3a2414'; ctx.fillRect(chx - 20, ty - 340, 40, 380); ctx.fillRect(chx - 20 + sd * 140, ty - 40, 40, 360); ctx.fillStyle = '#4a2e1a'; ctx.fillRect(chx - 30, ty - 360, 60, 30); for (let k = 0; k < 3; k++) ctx.fillRect(chx - 10, ty - 300 + k * 70, sd * 150, 16); }
        ctx.fillStyle = lg(ctx, 0, ty - 160, 0, ty + 60, [[0, '#6a4428'], [1, '#3a2414']]); ctx.beginPath(); ctx.moveTo(60, ty - 150); ctx.lineTo(1020, ty - 150); ctx.lineTo(1180, ty + 60); ctx.lineTo(-100, ty + 60); ctx.closePath(); ctx.fill();
        ttFillTile(ctx, ttPlankTile('#5a3a22'), -100, ty + 60, 1280, 50, 0.5); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(-100, ty + 60, 1280, 50);
        ctx.fillStyle = 'rgba(230,220,200,0.85)'; ctx.beginPath(); ctx.moveTo(260, ty - 150); ctx.lineTo(820, ty - 150); ctx.lineTo(880, ty + 60); ctx.lineTo(200, ty + 60); ctx.closePath(); ctx.fill();   // runner
        // bread, bowls with steam, a jug
        ctx.fillStyle = lg(ctx, 0, ty - 120, 0, ty - 40, [[0, '#c88a40'], [1, '#7a4a1a']]); ctx.beginPath(); ctx.ellipse(400, ty - 70, 90, 46, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(80,40,10,0.6)'; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(350 + k * 40, ty - 104); ctx.lineTo(370 + k * 40, ty - 50); ctx.stroke(); }
        for (const [bx, by] of [[220, ty - 20], [760, ty - 30], [640, ty - 110]]) { ctx.fillStyle = '#d8d0c0'; ctx.beginPath(); ctx.ellipse(bx, by, 80, 26, 0, 0, Math.PI); ctx.fill(); ctx.fillStyle = '#8a5a2a'; ellipse(ctx, bx, by, 70, 18); ctx.fill();
            ctx.strokeStyle = 'rgba(255,240,220,0.18)'; ctx.lineWidth = 6; for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let s = 0; s < 1; s += 0.1) { const yy = by - 20 - s * 160, xx = bx + Math.sin(s * 8 + t * 2 + k * 3) * 14 * s; s ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } }
        ctx.fillStyle = lg(ctx, 860, 0, 940, 0, [[0, '#4a5a7a'], [0.5, '#8a9ab8'], [1, '#3a4a6a']]); ctx.beginPath(); ctx.moveTo(870, ty - 260); ctx.quadraticCurveTo(840, ty - 140, 880, ty - 70); ctx.lineTo(960, ty - 70); ctx.quadraticCurveTo(990, ty - 140, 950, ty - 260); ctx.closePath(); ctx.fill();
        // candle
        ctx.fillStyle = '#c8a050'; ellipse(ctx, cx, ty - 90, 46, 12); ctx.fill(); ctx.fillStyle = lg(ctx, cx - 18, 0, cx + 18, 0, [[0, '#c8b898'], [0.5, '#f8f0dc'], [1, '#b8a888']]); ctx.fillRect(cx - 17, ty - 260, 34, 170);
        flame(ctx, cx, ty - 262, 20, 62 * fl, t, 1, 4); glow(ctx, cx, ty - 300, 520, '#ffc27a', 0.42 * fl); glow(ctx, cx, ty - 290, 90, '#fff0c0', 0.5);
    });
}
// ---------------------------------------------------------------- THE SICKROOM (night, candle)
// o: {moon 0..1, candle 0..1, bed: false}
function ttSickroom(ctx, t, cam, o = {}) {
    const fl = (o.candle ?? 1) * (0.84 + 0.16 * fbm(t * 4.2, 6)), moon = o.moon ?? 1;
    layer(ctx, cam, 0.6, () => {
        ctx.fillStyle = '#2a2a3a'; ctx.fillRect(-300, -300, W + 600, 1600);
        ttFillTile(ctx, ttTex('wallpaper', 160, 160, (x, w, h) => { x.fillStyle = '#3a3a4e'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(200,190,160,0.12)'; for (const [px, py] of [[40, 40], [120, 120]]) { for (let k = 0; k < 6; k++) { ellipse(x, px + Math.cos(k) * 16, py + Math.sin(k) * 16, 8, 4, k); x.fill(); } } x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(78, 0, 4, h); }), -300, -300, W + 600, 1600, 1);
        ctx.fillStyle = rg(ctx, 170, 1000, 30, 900, [[0, `rgba(255,170,90,${0.35 * fl})`], [1, 'rgba(255,170,90,0)']]); ctx.globalCompositeOperation = 'screen'; ctx.fillRect(-300, -300, W + 600, 1600); ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, 'rgba(0,0,0,0.2)'], [0.6, 'rgba(10,18,48,0.45)'], [1, 'rgba(10,18,48,0.2)']]); ctx.globalCompositeOperation = 'multiply'; ctx.fillRect(-300, -300, W + 600, 1600); ctx.globalCompositeOperation = 'source-over';
        // window with moon, curtains (gently moving), a sill
        const wx = 640, wy = 240, ww = 320, wh = 460;
        ctx.fillStyle = '#140e10'; ctx.fillRect(wx - 26, wy - 26, ww + 52, wh + 70);
        ctx.fillStyle = lg(ctx, 0, wy, 0, wy + wh, [[0, '#0a1230'], [1, '#2a3a6a']]); ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = '#eef2ff'; ellipse(ctx, wx + 200, wy + 120, 40, 40); ctx.fill(); glow(ctx, wx + 200, wy + 120, 200, '#a9bcff', 0.5 * moon);
        ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip(); ttClouds(ctx, t, wx - 60, wx + ww, wy + 60, wy + 260, '#4a5a8a', 0.5, 11, 3); ctx.restore();
        ctx.strokeStyle = '#140e10'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); for (let k = 1; k < 3; k++) { ctx.moveTo(wx, wy + wh * k / 3); ctx.lineTo(wx + ww, wy + wh * k / 3); } ctx.stroke();
        for (const sd of [-1, 1]) { const cx = sd < 0 ? wx - 30 : wx + ww + 30, sw = Math.sin(t * 0.8 + sd) * 10;
            ctx.fillStyle = lg(ctx, cx - 70, 0, cx + 70, 0, [[0, '#4a2a2a'], [0.5, '#7a3a34'], [1, '#3a2024']]); ctx.beginPath(); ctx.moveTo(cx - 70, wy - 50); ctx.lineTo(cx + 70, wy - 50); ctx.quadraticCurveTo(cx + 40 + sw, wy + wh * 0.5, cx + 60 * -sd + sw, wy + wh + 120); ctx.lineTo(cx - 60 * sd - 40 + sw, wy + wh + 120); ctx.quadraticCurveTo(cx - 50, wy + wh * 0.5, cx - 70, wy - 50); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(cx - 50 + k * 30, wy - 40); ctx.lineTo(cx - 40 + k * 26 + sw, wy + wh + 110); ctx.stroke(); } }
        ctx.fillStyle = '#1e140e'; ctx.fillRect(wx - 50, wy - 70, ww + 100, 22);
        // picture frame and a crucifix-free plain wall: a framed embroidered sampler
        ctx.fillStyle = '#5a3a22'; ctx.fillRect(160, 320, 220, 280); ctx.fillStyle = '#d8ccb0'; ctx.fillRect(180, 340, 180, 240); ctx.strokeStyle = 'rgba(120,40,40,0.6)'; ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(200, 370 + k * 34); ctx.lineTo(340, 370 + k * 34); ctx.stroke(); }
        ttShaft(ctx, [[wx, wy], [wx + ww, wy], [wx - 120, 1560], [wx - 600, 1560]], '#8aa0e0', 0.16 * moon);
    });
    layer(ctx, cam, 1.0, () => {
        const fy = 1250; ctx.save(); ctx.beginPath(); ctx.rect(-300, fy, W + 600, H); ctx.clip();
        for (let k = -8; k < 18; k++) { const x0 = 540 + k * 40, x1 = 540 + k * 170; ctx.fillStyle = k % 2 ? '#3a2618' : '#34221a'; ctx.beginPath(); ctx.moveTo(x0, fy); ctx.lineTo(x0 + 40, fy); ctx.lineTo(x1 + 170, H + 300); ctx.lineTo(x1, H + 300); ctx.closePath(); ctx.fill(); }
        ctx.fillStyle = lg(ctx, 0, fy, 0, H, [[0, 'rgba(0,0,0,0.4)'], [1, 'rgba(0,0,0,0.7)']]); ctx.fillRect(-300, fy, W + 600, H); ctx.restore();
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 170, fy + 80, 10, 600, [[0, `rgba(255,160,80,${0.3 * fl})`], [1, 'rgba(255,160,80,0)']]); ctx.fillRect(-300, fy, W + 600, 900); ctx.restore();
        ctx.fillStyle = '#5a2a2a'; ctx.beginPath(); ctx.ellipse(560, 1660, 520, 90, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(220,170,110,0.35)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(560, 1660, 470, 72, 0, 0, TAU); ctx.stroke();
        { const chx = 980, chy = 1560; ctx.fillStyle = '#3a2414'; ctx.fillRect(chx - 70, chy - 420, 22, 420); ctx.fillRect(chx + 70, chy - 200, 22, 200); ctx.fillRect(chx - 70, chy - 210, 160, 22); ctx.fillRect(chx - 50, chy - 200, 22, 200);
          ctx.fillStyle = '#6a5a7a'; ctx.beginPath(); ctx.moveTo(chx - 80, chy - 420); ctx.quadraticCurveTo(chx - 20, chy - 300, chx - 90, chy - 180); ctx.lineTo(chx - 60, chy - 180); ctx.quadraticCurveTo(chx - 40, chy - 320, chx - 40, chy - 420); ctx.fill();
          ttBag(ctx, [chx + 10, chy - 300], 0.5); }
        if (o.bed !== false) ttBed(ctx, o.bx ?? 520, o.by ?? 1560, o.bs ?? 1.12, t);
        // nightstand with candle, water jug and a cup
        const nx = 120, ny = 1420; ctx.fillStyle = lg(ctx, nx - 110, 0, nx + 110, 0, [[0, '#2a1a10'], [0.6, '#5a3a22'], [1, '#2a1a10']]); ctx.fillRect(nx - 110, ny - 260, 220, 260); ctx.fillStyle = '#6a4a2a'; ctx.fillRect(nx - 124, ny - 276, 248, 20);
        ctx.fillStyle = '#c8bca4'; ctx.beginPath(); ctx.moveTo(nx + 30, ny - 380); ctx.quadraticCurveTo(nx + 10, ny - 320, nx + 34, ny - 276); ctx.lineTo(nx + 96, ny - 276); ctx.quadraticCurveTo(nx + 118, ny - 320, nx + 96, ny - 380); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#c8a050'; ellipse(ctx, nx - 50, ny - 280, 30, 8); ctx.fill(); ctx.fillStyle = '#efe6d0'; ctx.fillRect(nx - 62, ny - 380, 24, 100);
        flame(ctx, nx - 50, ny - 382, 14, 44 * fl, t, o.candle ?? 1, 8); glow(ctx, nx - 50, ny - 410, 420, '#ffc27a', 0.4 * fl); glow(ctx, nx - 50, ny - 400, 60, '#fff0c0', 0.5 * (o.candle ?? 1));
    });
}
// the bed, side view: head to the left. x = centre, y = floor. Returns the mattress top line for the patient.
function ttBed(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const L = -420, R = 420, top = -250;
    ctx.fillStyle = lg(ctx, 0, -620, 0, 0, [[0, '#5a3a22'], [1, '#2a1a10']]); ctx.beginPath(); ctx.moveTo(L - 40, 0); ctx.lineTo(L - 40, -560); ctx.quadraticCurveTo(L + 30, -640, L + 60, -560); ctx.lineTo(L + 60, -200); ctx.lineTo(L, -200); ctx.lineTo(L, 0); ctx.closePath(); ctx.fill();   // headboard
    ctx.strokeStyle = 'rgba(255,200,140,0.15)'; ctx.lineWidth = 3; ctx.strokeRect(L - 20, -520, 60, 260);
    ctx.fillStyle = '#3a2414'; ctx.fillRect(R - 30, -380, 60, 380); ctx.fillStyle = '#4a2e1a'; ctx.fillRect(R - 40, -400, 80, 26);    // footboard
    ctx.fillStyle = '#2a1a10'; ctx.fillRect(L, -130, R - L, 50);                                                            // rail
    ctx.fillStyle = lg(ctx, 0, top - 40, 0, -130, [[0, '#e0d8c8'], [1, '#a8a090']]); ctx.beginPath(); ctx.roundRect(L + 40, top - 30, R - L - 80, 160, 30); ctx.fill();   // mattress + sheet
    ctx.fillStyle = lg(ctx, L + 60, top - 100, L + 60, top, [[0, '#f4ece0'], [1, '#c8c0b0']]); ctx.beginPath(); ctx.ellipse(L + 160, top - 50, 120, 50, -0.05, 0, TAU); ctx.fill();   // pillow
    ctx.strokeStyle = 'rgba(120,110,100,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(L + 90, top - 60); ctx.quadraticCurveTo(L + 160, top - 30, L + 230, top - 66); ctx.stroke();
    ctx.restore();
    return { headX: x + (L + 160) * s, top: y + (top - 40) * s, L: x + L * s, R: x + R * s };
}
// the quilt laid over a body line (array of points along the patient's upper contour), drawn after the patient
function ttQuilt(ctx, pts, y1, t, o = {}) {
    const c = o.c || '#7a3a34', c2 = o.c2 || '#c8a070';
    ctx.save(); ctx.beginPath(); ctx.moveTo(pts[0][0] + 50, y1); pts.forEach(q => ctx.lineTo(q[0], q[1])); ctx.lineTo(pts[pts.length - 1][0] + 30, y1 + 60); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, Math.min(...pts.map(q => q[1])), 0, y1 + 60, [[0, c], [1, shade(c, 0.5)]]); ctx.fill(); ctx.clip();
    for (let k = 0; k < 40; k++) for (let j = 0; j < 12; j++) { if ((k + j) % 2) continue; ctx.fillStyle = col(c2, 0.12); ctx.fillRect(pts[0][0] + k * 34, y1 - 400 + j * 34, 34, 34); }
    ctx.strokeStyle = col(c2, 0.25); ctx.lineWidth = 2; ctx.setLineDash([6, 6]); for (let k = 0; k < 40; k++) { ctx.beginPath(); ctx.moveTo(pts[0][0] + k * 68, y1 - 400); ctx.lineTo(pts[0][0] + k * 68, y1 + 60); ctx.stroke(); } ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(pts[0][0] + 80 + k * 130, y1 + 40); ctx.quadraticCurveTo(pts[0][0] + 120 + k * 130, y1 - 60, pts[0][0] + 90 + k * 130, y1 - 140); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,230,200,0.25)'; ctx.lineWidth = 4; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
}
// ---------------------------------------------------------------- MICROSCOPY: THE WOUND
// Clostridium tetani: a slim rod, ~2-5 µm, with a round TERMINAL spore (the "drumstick" / "tennis racket" shape).
function ttBacillus(ctx, x, y, s, rot, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const wig = Math.sin(t * 3 + (o.seed || 0)) * 3;
    ctx.fillStyle = lg(ctx, 0, -14, 0, 14, [[0, '#a8e0b0'], [0.5, '#5aa878'], [1, '#1a4a3a']]); ctx.beginPath(); ctx.roundRect(-70, -11, 120, 22, 11); ctx.fill();
    ctx.strokeStyle = 'rgba(200,255,220,0.4)'; ctx.lineWidth = 2; ctx.stroke();
    if (o.flag !== false) { ctx.strokeStyle = 'rgba(160,230,190,0.45)'; ctx.lineWidth = 1.6; for (let k = 0; k < 7; k++) { const px = -60 + k * 18; ctx.beginPath(); ctx.moveTo(px, k % 2 ? -10 : 10); for (let s_ = 1; s_ <= 6; s_++) ctx.lineTo(px + Math.sin(s_ + t * 6 + k) * 6, (k % 2 ? -10 - s_ * 7 : 10 + s_ * 7) + wig * 0.3); ctx.stroke(); } }
    if (o.spore !== false) { ctx.fillStyle = rg(ctx, 62, -4, 2, 24, [[0, '#f4fff0'], [0.5, '#b8e8c0'], [1, '#3a7a5a']]); ctx.beginPath(); ctx.arc(60, 0, 21, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(240,255,240,0.6)'; ctx.lineWidth = 2.5; ctx.stroke(); }
    glow(ctx, 0, 0, 120, '#5ad890', 0.18);
    ctx.restore();
}
function ttToxin(ctx, x, y, r, t, k = 1) { glow(ctx, x, y, r * 4, '#ff3a24', 0.35 * k); ctx.fillStyle = `rgba(255,${(90 + 60 * Math.sin(t * 6 + x)) | 0},60,${0.9 * k})`; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t, rr = r * (i % 2 ? 0.6 : 1); i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
// o: {spread 0..1 (how many germinate / how much toxin), nail 0..1 (the nail tip in the channel)}
function ttMicro(ctx, t, cam, o = {}) {
    const spread = o.spread ?? 0.6;
    layer(ctx, cam, 0.5, () => {
        ctx.fillStyle = '#12040a'; ctx.fillRect(-400, -400, W + 800, H + 800);
        // tissue: cells as soft polygons (seeded jitter grid), dermis fibres
        const r = rngFrom(5); for (let gy = -2; gy < 22; gy++) for (let gx = -2; gx < 13; gx++) { const cx = gx * 100 + (gy % 2) * 50 + (r() - 0.5) * 40, cy = gy * 92 + (r() - 0.5) * 30, rr = 44 + r() * 14, sh = fbm(gx * 0.3 + gy * 0.2, 2);
            ctx.fillStyle = `rgb(${(110 + 40 * sh) | 0},${(28 + 14 * sh) | 0},${(44 + 16 * sh) | 0})`; ctx.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, q = rr * (0.85 + r() * 0.2); i ? ctx.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q) : ctx.moveTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(255,140,160,0.18)'; ctx.lineWidth = 3; ctx.stroke();
            ctx.fillStyle = 'rgba(60,10,40,0.85)'; ellipse(ctx, cx + (r() - 0.5) * 10, cy + (r() - 0.5) * 10, 13, 11); ctx.fill(); }
    });
    layer(ctx, cam, 0.8, () => {
        // the puncture channel: a dark, oxygen-poor pocket (anaerobic) driven deep from the top
        ctx.fillStyle = lg(ctx, 400, 0, 680, 0, [[0, 'rgba(10,2,6,0)'], [0.3, 'rgba(10,2,6,0.92)'], [0.7, 'rgba(10,2,6,0.92)'], [1, 'rgba(10,2,6,0)']]);
        ctx.beginPath(); ctx.moveTo(380, -300); ctx.lineTo(700, -300); ctx.quadraticCurveTo(640, 700, 560, 1180); ctx.quadraticCurveTo(470, 700, 380, -300); ctx.fill();
        ctx.fillStyle = rg(ctx, 545, 1000, 10, 320, [[0, 'rgba(30,6,14,0.9)'], [1, 'rgba(30,6,14,0)']]); ctx.fillRect(100, 600, 900, 900);
        // the rusty nail tip
        const nk = o.nail ?? 1; if (nk > 0) { ctx.save(); ctx.translate(545, -260 + 600 * nk); ctx.fillStyle = lg(ctx, -70, 0, 70, 0, [[0, '#3a1a0a'], [0.4, '#8a4a22'], [0.6, '#a85a2a'], [1, '#3a1a0a']]); ctx.beginPath(); ctx.moveTo(-60, -900); ctx.lineTo(60, -900); ctx.lineTo(60, 120); ctx.lineTo(0, 320); ctx.lineTo(-60, 120); ctx.closePath(); ctx.fill();
            const rr = rngFrom(31); for (let k = 0; k < 40; k++) { ctx.fillStyle = `rgba(${(120 + rr() * 60) | 0},${(50 + rr() * 30) | 0},20,0.7)`; ellipse(ctx, (rr() - 0.5) * 110, -800 + rr() * 1000, 6 + rr() * 14, 4 + rr() * 8, rr()); ctx.fill(); } ctx.restore(); }
    });
    layer(ctx, cam, 1.0, () => {
        // bacilli in the pocket (spore-bearing), germinating ones lose the spore; toxin drifts outward to a nerve ending
        const r = rngFrom(9); for (let i = 0; i < 22; i++) { const bx = 545 + (r() - 0.5) * 300 * (0.4 + r()), by = 520 + r() * 620, rot = r() * TAU + Math.sin(t * 0.6 + i) * 0.3, s = 0.7 + r() * 0.5, ger = r() < spread;
            ttBacillus(ctx, bx + Math.sin(t * 0.7 + i) * 8, by + Math.cos(t * 0.5 + i) * 6, s, rot, t, { spore: !ger, seed: i }); }
        const n = Math.round(60 * spread); for (let i = 0; i < n; i++) { const ph = ((t * 0.12 + r()) % 1), a = r() * TAU, d0 = 80 + ph * 620, px = 545 + Math.cos(a) * d0 * 0.9, py = 860 + Math.sin(a) * d0 * 0.7 + ph * 120;
            ttToxin(ctx, px, py, 7 + r() * 5, t + i, (1 - ph * 0.6)); }
        // the nerve ending (bottom right) the toxin reaches
        ctx.strokeStyle = 'rgba(255,220,150,0.85)'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1200, 1500); ctx.bezierCurveTo(1000, 1420, 900, 1450, 820, 1380); ctx.stroke();
        ctx.lineWidth = 6; for (const [ex, ey] of [[800, 1320], [770, 1400], [840, 1330]]) { ctx.beginPath(); ctx.moveTo(830, 1385); ctx.lineTo(ex, ey); ctx.stroke(); }
        glow(ctx, 820, 1380, 180, '#ffd890', 0.35 + 0.2 * Math.sin(t * 4));
    });
    // microscope look: round field, chromatic rim, focus breathing
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const R = 640;
    ctx.fillStyle = rg(ctx, W / 2, H * 0.47, R * 0.75, R * 1.25, [[0, 'rgba(0,0,0,0)'], [0.8, 'rgba(0,0,0,0.85)'], [1, 'rgba(0,0,0,1)']]); ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(120,200,255,0.12)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(W / 2, H * 0.47, R * 0.98, 0, TAU); ctx.stroke(); ctx.restore();
}
// ---------------------------------------------------------------- THE NERVE SIGNAL
// o: {blocked 0..1}: 0 = healthy (blue inhibitory pulses arrive, the muscle relaxes between impulses), 1 = toxin blocks
// the inhibitory release, excitatory impulses run unchecked, the fibre stays contracted
function ttNerve(ctx, t, cam, o = {}) {
    const bl = o.blocked ?? 0, beat = BM.beat;
    layer(ctx, cam, 0.4, () => { ctx.fillStyle = rg(ctx, W / 2, H / 2, 100, 1300, [[0, '#14102a'], [1, '#04040c']]); ctx.fillRect(-400, -400, W + 800, H + 800);
        const r = rngFrom(2); for (let k = 0; k < 60; k++) { ctx.strokeStyle = `rgba(120,100,200,${0.05 + r() * 0.08})`; ctx.lineWidth = 2 + r() * 6; ctx.beginPath(); const x0 = r() * W, y0 = r() * H; ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + (r() - 0.5) * 500, y0 + (r() - 0.5) * 500, x0 + (r() - 0.5) * 500, y0 + (r() - 0.5) * 500, x0 + (r() - 0.5) * 900, y0 + (r() - 0.5) * 900); ctx.stroke(); } });
    layer(ctx, cam, 1.0, () => {
        // motor neuron soma (top left) → axon → muscle fibre (bottom)
        const soma = [260, 420], axon = [[260, 420], [420, 640], [560, 900], [600, 1180], [560, 1400]];
        const path = () => { ctx.beginPath(); ctx.moveTo(axon[0][0], axon[0][1]); ctx.bezierCurveTo(axon[1][0], axon[1][1], axon[2][0], axon[2][1], axon[3][0], axon[3][1]); ctx.quadraticCurveTo(590, 1300, axon[4][0], axon[4][1]); };
        const r = rngFrom(7); ctx.strokeStyle = '#c89a5a'; ctx.lineCap = 'round';
        for (let k = 0; k < 9; k++) { const a = r() * TAU; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(soma[0], soma[1]); const mx = soma[0] + Math.cos(a) * 140, my = soma[1] + Math.sin(a) * 140; ctx.quadraticCurveTo(mx, my, mx + Math.cos(a + 0.6) * 120, my + Math.sin(a + 0.6) * 120); ctx.stroke(); }
        ctx.lineWidth = 34; ctx.strokeStyle = '#6a4a2a'; path(); ctx.stroke(); ctx.lineWidth = 22; ctx.strokeStyle = '#d8aa6a'; path(); ctx.stroke();
        ctx.fillStyle = rg(ctx, soma[0] - 20, soma[1] - 20, 10, 110, [[0, '#ffe0a8'], [1, '#a86a3a']]); ellipse(ctx, soma[0], soma[1], 100, 86); ctx.fill(); ctx.fillStyle = '#5a2a3a'; ellipse(ctx, soma[0] + 10, soma[1], 34, 30); ctx.fill();
        // inhibitory interneuron synapsing on the soma (from the right)
        const ix = 780, iy = 300; ctx.strokeStyle = '#7aa8ff'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(ix, iy); ctx.quadraticCurveTo(560, 300, 380, 400); ctx.stroke(); ctx.fillStyle = rg(ctx, ix, iy, 10, 80, [[0, '#d8e8ff'], [1, '#4a6aba']]); ellipse(ctx, ix, iy, 70, 60); ctx.fill();
        ctx.fillStyle = '#9ab8ff'; ellipse(ctx, 376, 404, 22, 22); ctx.fill();
        // impulses: excitatory (orange) beads travel down the axon on each beat; inhibitory (blue) arrive between them
        const along = u => { const b = (a0, a1, a2, a3, s) => Math.pow(1 - s, 3) * a0 + 3 * Math.pow(1 - s, 2) * s * a1 + 3 * (1 - s) * s * s * a2 + s * s * s * a3; const s = clamp(u * 1.15); return [b(axon[0][0], axon[1][0], axon[2][0], axon[3][0], s), b(axon[0][1], axon[1][1], axon[2][1], axon[3][1], s)]; };
        const rate = lerp(1, 4, bl), per = beat * 2 / rate;
        for (let k = 0; k < 8; k++) { const u = ((t / per + k / (8 / rate * 0.5)) % 1 + 1) % 1; if (u > 1) continue; const [px, py] = along(u); glow(ctx, px, py, 70, '#ffb050', 0.9); ctx.fillStyle = '#fff0c0'; ellipse(ctx, px, py, 10, 10); ctx.fill(); }
        for (let k = 0; k < 3; k++) { const u = ((t / (beat * 2) + k / 3) % 1); const px = lerp(ix - 40, 380, u), py = lerp(iy, 400, u) - Math.sin(u * Math.PI) * 60;
            const stop = bl > 0.5 && u > 0.82; if (stop) continue; glow(ctx, px, py, 60, '#7aa8ff', 0.8 * (1 - bl * (u > 0.7 ? 1 : 0))); ctx.fillStyle = '#e8f0ff'; ellipse(ctx, px, py, 8, 8); ctx.fill(); }
        // toxin at the inhibitory synapse
        if (bl > 0) { const rr = rngFrom(3); for (let k = 0; k < 14 * bl; k++) ttToxin(ctx, 376 + (rr() - 0.5) * 90 + Math.sin(t * 2 + k) * 6, 404 + (rr() - 0.5) * 90, 9, t + k, bl); }
        // muscle fibre: striations compress when contracted
        const ctr = clamp(bl * 0.85 + (1 - bl) * 0.35 * Math.max(0, Math.sin(t * Math.PI / beat))), fx0 = -100, fx1 = W + 100, fy = 1560;
        ctx.fillStyle = lg(ctx, 0, fy - 130, 0, fy + 130, [[0, '#5a1420'], [0.5, '#c83a3a'], [1, '#4a1018']]); ctx.beginPath(); ctx.roundRect(fx0, fy - 120 - ctr * 30, fx1 - fx0, 240 + ctr * 60, 120); ctx.fill();
        const gap = lerp(34, 18, ctr); ctx.strokeStyle = 'rgba(255,200,200,0.35)'; ctx.lineWidth = 6; for (let x = fx0; x < fx1; x += gap) { ctx.beginPath(); ctx.moveTo(x, fy - 110 - ctr * 26); ctx.lineTo(x + 6, fy + 110 + ctr * 26); ctx.stroke(); }
        ctx.fillStyle = '#d8aa6a'; ellipse(ctx, 560, 1420, 60, 26); ctx.fill(); glow(ctx, 560, 1430, 160, bl ? '#ff5a3a' : '#ffd890', 0.4 + 0.4 * ctr);
    });
}
// ---------------------------------------------------------------- THE BREATHING MUSCLES (x-ray)
// o: {breath 0..1 (inspiration), lock 0..1 (spasm: the chest stops moving, muscles glow red)}
function ttChest(ctx, t, cam, o = {}) {
    const lock = o.lock ?? 0, br = o.breath ?? (0.5 + 0.5 * Math.sin(t * 1.6)) * (1 - lock) + 0.15 * lock;
    layer(ctx, cam, 0.5, () => { ctx.fillStyle = rg(ctx, W / 2, 900, 100, 1300, [[0, '#0e2040'], [1, '#02040c']]); ctx.fillRect(-400, -400, W + 800, H + 800);
        const r = rngFrom(4); ctx.strokeStyle = 'rgba(100,160,255,0.05)'; ctx.lineWidth = 1; for (let y = -400; y < H + 400; y += 6) { ctx.beginPath(); ctx.moveTo(-400, y + r() * 2); ctx.lineTo(W + 400, y); ctx.stroke(); } });
    layer(ctx, cam, 1.0, () => {
        const cx = 540, cy = 900, ex = 1 + br * 0.1;
        // torso silhouette
        ctx.fillStyle = 'rgba(120,170,255,0.08)'; ctx.beginPath(); ctx.moveTo(cx - 140, 260); ctx.quadraticCurveTo(cx - 470 * ex, 330, cx - 400 * ex, 700); ctx.lineTo(cx - 360, 1500); ctx.lineTo(cx + 360, 1500); ctx.lineTo(cx + 400 * ex, 700); ctx.quadraticCurveTo(cx + 470 * ex, 330, cx + 140, 260); ctx.closePath(); ctx.fill();
        // lungs
        for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, cx + sd * 180, cy - 60, 20, 340 * ex, [[0, 'rgba(160,210,255,0.55)'], [1, 'rgba(60,120,220,0.08)']]); ctx.beginPath(); ctx.moveTo(cx + sd * 50, 430); ctx.quadraticCurveTo(cx + sd * 330 * ex, 420, cx + sd * 330 * ex, 900 + br * 60); ctx.quadraticCurveTo(cx + sd * 200, 1080 + br * 90, cx + sd * 60, 1000 + br * 60); ctx.closePath(); ctx.fill(); }
        // diaphragm dome: flattens on inspiration; in spasm it is rigid and red
        ctx.strokeStyle = lock ? `rgba(255,${(120 - 80 * lock) | 0},90,0.95)` : 'rgba(255,150,140,0.8)'; ctx.lineWidth = 18 + lock * 8; ctx.beginPath(); ctx.moveTo(cx - 380, 1130 + br * 60); ctx.quadraticCurveTo(cx - 180, 900 + br * 160, cx, 1010 + br * 100); ctx.quadraticCurveTo(cx + 180, 900 + br * 160, cx + 380, 1130 + br * 60); ctx.stroke();
        // ribs (12 pairs, the lower ones shorter), intercostal muscles between them
        for (let k = 0; k < 10; k++) { const y0 = 380 + k * 68 - br * k * 4, w = (240 + Math.sin(k / 10 * Math.PI) * 170) * ex, dip = 70 + k * 6;
            for (const sd of [-1, 1]) {
                if (k < 9) { const g = lock * (0.6 + 0.4 * Math.sin(t * 22 + k)); ctx.strokeStyle = `rgba(255,${(80 + 60 * (1 - lock)) | 0},70,${0.18 + 0.6 * g})`; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(cx + sd * 40, y0 + 34); ctx.quadraticCurveTo(cx + sd * w, y0 + 34 - 30, cx + sd * (w - 30), y0 + dip + 30); ctx.stroke(); }
                ctx.strokeStyle = 'rgba(230,240,255,0.85)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(cx + sd * 30, y0); ctx.quadraticCurveTo(cx + sd * w, y0 - 40, cx + sd * (w - 20), y0 + dip); ctx.stroke(); } }
        ctx.fillStyle = 'rgba(230,240,255,0.85)'; ctx.beginPath(); ctx.roundRect(cx - 22, 360, 44, 520, 18); ctx.fill();   // sternum
        for (let k = 0; k < 18; k++) { ctx.fillStyle = 'rgba(200,220,255,0.35)'; ctx.beginPath(); ctx.roundRect(cx - 26, 280 + k * 66, 52, 50, 10); ctx.fill(); }   // spine (behind)
        for (const sd of [-1, 1]) { ctx.strokeStyle = 'rgba(230,240,255,0.8)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(cx + sd * 40, 300); ctx.quadraticCurveTo(cx + sd * 220, 280, cx + sd * 380, 320); ctx.stroke(); }   // clavicles
        if (lock) glow(ctx, cx, 760, 600, '#ff3a24', 0.18 * lock);
    });
}
// ---------------------------------------------------------------- TODAY: THE CLINIC
function ttVial(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(220,240,255,0.35)'; ctx.beginPath(); ctx.roundRect(-46, -170, 92, 170, 12); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = 'rgba(240,248,255,0.6)'; ctx.fillRect(-40, -110, 80, 104);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-46, -120, 92, 76); ctx.fillStyle = '#2a8a8a'; ctx.fillRect(-46, -120, 92, 16);
    ctx.fillStyle = '#1a2a3a'; ctx.font = '800 15px Inter'; ctx.textAlign = 'center'; ctx.fillText('TETANUS', 0, -76); ctx.font = '600 11px Inter'; ctx.fillText('VACCINE', 0, -60);
    ctx.fillStyle = '#c8ccd0'; ctx.fillRect(-30, -196, 60, 26); ctx.fillStyle = '#2a8a8a'; ctx.beginPath(); ctx.roundRect(-34, -214, 68, 22, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-36, -160, 8, 150);
    ctx.restore();
}
function ttClinic(ctx, t, cam, o = {}) {
    layer(ctx, cam, 0.5, () => {
        ctx.fillStyle = lg(ctx, 0, 0, 0, 1300, [[0, '#d8e8e8'], [1, '#a8c4c8']]); ctx.fillRect(-400, -400, W + 800, 1700);
        // window with daylight and blinds, soft shaft
        ctx.fillStyle = '#f4fbff'; ctx.fillRect(560, 160, 420, 640); ctx.fillStyle = 'rgba(120,170,200,0.25)'; for (let k = 0; k < 16; k++) ctx.fillRect(560, 160 + k * 40, 420, 14);
        ctx.strokeStyle = '#e8eef0'; ctx.lineWidth = 14; ctx.strokeRect(560, 160, 420, 640);
        ttShaft(ctx, [[560, 160], [980, 160], [700, 1500], [100, 1500]], '#ffffff', 0.25);
        // poster (an abstract body diagram), a sink, a cabinet
        ctx.fillStyle = '#ffffff'; ctx.fillRect(110, 260, 300, 420);   // a vaccination calendar: rows of doses, ticked
        for (let r_ = 0; r_ < 5; r_++) { ctx.fillStyle = 'rgba(42,138,138,0.25)'; ctx.fillRect(140, 330 + r_ * 66, 140, 14); for (let c_ = 0; c_ < 3; c_++) { ctx.strokeStyle = '#2a8a8a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(310 + c_ * 30, 337 + r_ * 66, 11, 0, TAU); ctx.stroke(); if ((r_ + c_) % 3 !== 2) { ctx.fillStyle = '#2a8a8a'; ctx.beginPath(); ctx.arc(310 + c_ * 30, 337 + r_ * 66, 6, 0, TAU); ctx.fill(); } } }
        ctx.fillStyle = '#2a8a8a'; ctx.fillRect(130, 280, 260, 10);
        ctx.fillStyle = '#c8d8dc'; ctx.fillRect(-200, 1000, W + 400, 400);
    });
    layer(ctx, cam, 1.0, () => {
        const ty = 1160; ctx.fillStyle = lg(ctx, 0, ty, 0, H, [[0, '#e8eef0'], [1, '#98aab0']]); ctx.fillRect(-300, ty, W + 600, H);
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-300, ty, W + 600, 10);
        // stainless tray
        ctx.fillStyle = lg(ctx, 0, ty + 60, 0, ty + 300, [[0, '#dce4e8'], [0.5, '#a8b4bc'], [1, '#7a8890']]); ctx.beginPath(); ctx.roundRect(170, ty + 70, 740, 250, 30); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; ctx.stroke();
        ttVial(ctx, 420, ty + 250, 1.4, t);
        // syringe
        ctx.save(); ctx.translate(560, ty + 210); ctx.rotate(-0.12); ctx.fillStyle = 'rgba(240,250,255,0.75)'; ctx.fillRect(0, -22, 260, 44); ctx.strokeStyle = 'rgba(120,140,160,0.8)'; ctx.lineWidth = 3; ctx.strokeRect(0, -22, 260, 44);
        for (let k = 1; k < 10; k++) { ctx.beginPath(); ctx.moveTo(k * 24, -22); ctx.lineTo(k * 24, -8); ctx.stroke(); }
        ctx.fillStyle = '#2a8a8a'; ctx.fillRect(260, -30, 14, 60); ctx.fillStyle = '#c8ccd0'; ctx.fillRect(274, -6, 120, 12); ctx.fillStyle = '#e8eef0'; ctx.fillRect(-60, -14, 60, 28); ctx.fillRect(-80, -30, 20, 60);
        ctx.strokeStyle = '#c8d0d8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(394, 0); ctx.lineTo(470, 0); ctx.stroke(); ctx.restore();
        ctx.fillStyle = '#ffffff'; for (const [x, y] of [[760, ty + 140], [800, ty + 160]]) { ctx.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; ctx.lineTo(x + Math.cos(a) * (24 + (k % 2) * 6), y + Math.sin(a) * (18 + (k % 2) * 4)); } ctx.fill(); }
        glow(ctx, 420, ty + 60, 300, '#e8fbff', 0.3);
    });
}
