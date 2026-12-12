// ============================================================================
// HYDROPHOBIA — sets and shot helpers. Every set is layered for parallax and closed at the back (a temple,
// a volcano, a wall): no empty skies, no open streets.
// ============================================================================
'use strict';
const BT = (n, step = 0) => BM.bars[n] + step * S16;      // song bar n (0-based; bar 0 = beat entrance 2.609 s)
const HB2 = n => BM.bars[n] + BAR / 2;
// camera from keys + the beat: kicks breathe, gongs punch, a handheld drift
function hpCam(keys, tl, t, o = {}) {
    const c = camAt(tl, keys), d = drift(t, o.drift ?? 5, o.seed ?? 2);
    const k = decayFrom('kick', t, 0.1) * (o.kick ?? 0.006), g = decayFrom('crash', t, 0.35) * (o.punch ?? 0.035), im = decayFrom('impact', t, 0.2) * (o.impact ?? 0.015);
    const sh = o.shake ? shake(t, o.shake, o.seed ?? 4, 11) : { x: 0, y: 0, r: 0 };
    return { x: c.x + d.x + sh.x, y: c.y + d.y + sh.y, z: c.z * (1 + k + g + im), r: (c.r || 0) + sh.r };
}
// soft flash at a cut (light leak) and a 2-frame dip
function hpCutFlash(ctx, tl, color = '255,240,220', a = 0.25, len = 0.12) { if (tl < len) flash(ctx, a * (1 - tl / len), color); }
// chromatic / double-image "fever" distortion of what has been drawn so far
function hpDouble(ctx, k, dx = 14, dy = 0, alpha = 0.35) {
    if (k <= 0.01) return;
    const c = pooled('dbl', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.drawImage(ctx.canvas, 0, 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha * k; ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(c, dx * k, dy * k); ctx.globalAlpha = alpha * k * 0.8; ctx.drawImage(c, -dx * k, -dy * k); ctx.restore();
}
// horizontal wave warp (heat / hallucination): slices of the frame shifted by a sine
function hpWarp(ctx, t, k, freq = 0.012, amp = 22, speed = 3, band = 8) {
    if (k <= 0.01) return;
    const c = pooled('warp', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.drawImage(ctx.canvas, 0, 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let y = 0; y < H; y += band) { const off = Math.sin(y * freq + t * speed) * amp * k + Math.sin(y * freq * 2.7 - t * speed * 1.3) * amp * 0.4 * k; ctx.drawImage(c, 0, y, W, band, off, y, W, band); }
    ctx.restore();
}
// radial "bulge" (fish-eye) by redrawing scaled rings: cheap lens bend for the hallucinations
function hpBulge(ctx, k, cx = W / 2, cy = H / 2) {
    if (k <= 0.01) return;
    const c = pooled('blg', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.drawImage(ctx.canvas, 0, 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 10; i >= 1; i--) {
        const r = i / 10 * H * 0.6, sc = 1 + k * 0.25 * (1 - i / 10);
        ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy); ctx.drawImage(c, 0, 0); ctx.restore();
    }
    ctx.restore();
}
// desaturate + tint (freezes)
function hpFreezeLook(ctx, k, tintC = 'rgba(160,20,30,0.25)') {
    if (k <= 0.01) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = k * 0.85; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = k; ctx.fillStyle = tintC; ctx.fillRect(0, 0, W, H); ctx.restore();
}
// a blurred copy of the frame (depth of field / rack focus): blur everything drawn so far
function hpBlurAll(ctx, px) {
    if (px <= 0.3) return;
    const c = pooled('bla', W / 2, H / 2), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.filter = `blur(${px / 2}px)`; x.clearRect(0, 0, W / 2, H / 2); x.drawImage(ctx.canvas, 0, 0, W / 2, H / 2); x.filter = 'none';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, 0, 0, W, H); ctx.restore();
}
// the music-coupled light flicker of a kerosene lamp
function lampFlick(t) { return 0.86 + 0.08 * Math.sin(t * 19) + 0.06 * fbm(t * 8, 4) + 0.12 * decayFrom('kempli', t, 0.08); }

// ---------------------------------------------------------------- 1. the village at dusk (temple gate at the end of the road, Agung behind)
function setVillage(ctx, t, c, o = {}) {
    const tod = o.tod || 'dusk', rim = o.rim || 'rgba(255,150,110,0.75)', lit = o.lit ?? 1;
    L(ctx, c, 0.08, () => hpSky(ctx, t, tod, { sun: o.sun ?? [760, 980, 54], y0: -300, y1: 1150, clouds: 8, seed: 3 }));
    L(ctx, c, 0.2, () => { hpAgung(ctx, 520, 1080, 0.95, '#2a1a3a', { rim: 'rgba(255,140,120,0.45)' }); fogLayer(ctx, t, 980, 220, '#c87080', 0.55 + 0.2 * decayFrom('crash', t, 1.2), 14, 2); });
    L(ctx, c, 0.4, () => {
        hpTreeLine(ctx, -400, 1500, 1120, 110, '#1c1024', 3);
        hpPalm(ctx, 40, 1150, 0.55, t, 11, { c: '#1a0e1e' }); hpPalm(ctx, 980, 1140, 0.5, t, 12, { c: '#1a0e1e' }); hpPalm(ctx, 1150, 1160, 0.6, t, 13, { c: '#1a0e1e' });
        hpMeru(ctx, 250, 1160, 0.78, 11, { c: '#150a16', rim }); hpMeru(ctx, 830, 1170, 0.66, 9, { c: '#150a16', rim }); hpMeru(ctx, 680, 1150, 0.45, 5, { c: '#150a16', rim });
        fogLayer(ctx, t, 1150, 160, '#a85a70', 0.5, 22, 5);
    });
    L(ctx, c, 0.62, () => {
        ctx.fillStyle = '#1a0e14'; ctx.fillRect(-500, 1240, W + 1000, 900);
        hpWall(ctx, -400, 300, 1300, 90, { shade: 'rgba(30,10,20,0.75)', step: 140 }); hpWall(ctx, 780, 1500, 1300, 90, { shade: 'rgba(30,10,20,0.75)', step: 140 });
        hpCandiBentar(ctx, 540, 1310, 0.72, { c: '#1c0c12', rim, gap: 120 });
        // the lit inner court through the gate
        glow(ctx, 540, 1200, 200, '#ff9a50', 0.35 * lit);
        hpBale(ctx, 60, 1300, 0.55, { lit: 0.9 * lit * lampFlick(t), c: '#140a10', rim }); hpBale(ctx, 1030, 1300, 0.5, { lit: 0.8 * lit * lampFlick(t + 1), c: '#140a10', rim });
        // V4: lanterns hanging in the gate, swaying with the kick; fireflies over the walls
        if (lit) { hpLantern(ctx, 470, 1080, 70, 0.55, t, { seed: 2 }); hpLantern(ctx, 610, 1080, 70, 0.55, t, { seed: 3 }); }
        hp4Fireflies(ctx, t, -100, 1180, 1080, 1290, 16, 3);
    });
    L(ctx, c, 0.85, () => {
        // the road (packed earth), lined with penjor that bow to the beat
        ctx.fillStyle = vgr(ctx, 1300, 1920, [[0, '#3a2224'], [1, '#160c0e']]); ctx.beginPath(); ctx.moveTo(440, 1310); ctx.lineTo(640, 1310); ctx.lineTo(1500, 2200); ctx.lineTo(-420, 2200); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#120a0e'; ctx.beginPath(); ctx.moveTo(-500, 1310); ctx.lineTo(440, 1310); ctx.lineTo(-420, 2200); ctx.lineTo(-500, 2200); ctx.fill(); ctx.beginPath(); ctx.moveTo(640, 1310); ctx.lineTo(1600, 1310); ctx.lineTo(1600, 2200); ctx.lineTo(1500, 2200); ctx.fill();
        // V4: the light from the gate on the road, stone curbs, petals and offerings with incense
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 540, 1330, 10, 420, [[0, `rgba(255,150,80,${0.3 * lit})`], [1, 'rgba(255,150,80,0)']]); ctx.scale(1, 1); ctx.fillRect(0, 1300, W, 500); ctx.restore();
        ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; for (let k = 1; k < 9; k++) { const u = (k / 9) ** 2, y = lerp(1312, 2000, u); ctx.beginPath(); ctx.moveTo(lerp(440, -420, u * 0.97), y); ctx.lineTo(lerp(640, 1500, u * 0.97), y); ctx.stroke(); }
        hp4Curb(ctx, 440, 1312, -420, 2200, 4, 40, 14); hp4Curb(ctx, 640, 1312, 1500, 2200, 4, 40, 14, '#4a3436');
        hp4Petals(ctx, 380, 700, 1340, 1900, 34, 4, true, 0.7);
        [[0.18, -1], [0.18, 1], [0.45, -1], [0.45, 1]].forEach(([u, sd], i) => { const y = lerp(1330, 1900, u), x = 540 + sd * lerp(120, 420, u), sc = lerp(0.35, 0.8, u); hp4Offering(ctx, x, y, sc, t, i + 2); });
        for (let i = 0; i < 4; i++) { const u = i / 3, y = lerp(1330, 1700, u * u), s = lerp(0.35, 1.0, u * u); hpPenjor(ctx, lerp(400, 0, u * u) - 40 * u, y, s, t, i + 1, { c: '#140c0a' }); hpPenjor(ctx, lerp(680, 1080, u * u) + 40 * u, y, s, t, i + 7, { c: '#140c0a', dir: -1 }); }
        if (o.crowd !== false) hpCrowd(ctx, t, 6, 1420, 190, 300, 800, 4, { walk: true, fig: { lit: '#ffb070', sil: o.silCrowd } });
    });
    if (o.fg !== false) L(ctx, c, 1.3, () => { hpBanana(ctx, -60, 2050, 1.3, t, 5, '#07050a', { rim: 'rgba(255,140,100,0.35)' }); hpPalm(ctx, 1080, 2100, 1.6, t, 21, { c: '#06040a', h: 900, lean: -0.3 }); });
}
// ---------------------------------------------------------------- 2. the beach at sunset (outrigger boats come in)
function setBeach(ctx, t, c, o = {}) {
    L(ctx, c, 0.08, () => hpSky(ctx, t, 'dusk', { sun: [o.sunX ?? 560, 860, 80], y0: -300, y1: 980, clouds: 9, seed: 8 }));
    L(ctx, c, 0.2, () => { ctx.save(); ctx.globalAlpha = 0.85; hpAgung(ctx, 940, 960, 0.5, '#3a1e3e'); ctx.restore(); hpTreeLine(ctx, 700, 1600, 960, 40, '#2a1430', 4); });
    L(ctx, c, 0.3, () => hpSea(ctx, t, 958, { sunX: o.sunX ?? 560 }));
    L(ctx, c, 0.5, () => { (o.boats || []).forEach(b => {
        // V4: each boat's reflection, broken into wavering slices, then the boat with its painted hull and eye when near
        const near = b.s > 0.4, bo = { c: '#140a12', dir: b.dir, sailLit: 'rgba(255,140,90,0.15)', rim: 'rgba(255,160,110,0.6)', hull: near ? '#2a1418' : null, eye: near, stripe: near };
        ctx.save(); ctx.beginPath(); ctx.rect(-500, b.y - 4, W + 1000, 900 * b.s + 40); ctx.clip();
        for (let k = 0; k < 14; k++) { const y0 = b.y - 4 + k * 40 * b.s, sx = Math.sin(t * 1.1 + k * 0.55 + b.x) * (1.5 + k * 0.9) * b.s * 2;   // V5: a slower, smaller ripple of the reflection
            ctx.save(); ctx.beginPath(); ctx.rect(-500, y0, W + 1000, 40 * b.s + 1); ctx.clip(); ctx.translate(sx, 2 * b.y); ctx.scale(1, -1); ctx.globalAlpha = 0.32 * (1 - k / 14);
            hpJukung(ctx, b.x, b.y, b.s, t + b.x, Object.assign({}, bo, { rim: null, sailLit: null })); ctx.restore(); }
        ctx.restore();
        hpJukung(ctx, b.x, b.y, b.s, t + b.x, bo);
        // a wake of small ripples at the waterline
        ctx.strokeStyle = 'rgba(255,200,160,0.35)'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { const ph = (t * 0.8 + k / 3) % 1; ctx.globalAlpha = 1 - ph; ellipse(ctx, b.x, b.y + 4, 380 * b.s * (0.8 + ph * 0.6), 14 * b.s * (1 + ph)); ctx.stroke(); } ctx.globalAlpha = 1;
    }); });
    L(ctx, c, 0.8, () => {
        // wet sand catching the sky, the foam line pulsing with the bass
        const fy = 1460 + Math.sin(t * 1.2) * 14 + E('bass', t) * 10;
        ctx.fillStyle = vgr(ctx, 1400, 2000, [[0, '#7a3a48'], [0.3, '#4a2230'], [1, '#1e0e14']]); ctx.beginPath(); ctx.moveTo(-500, fy); for (let x = -500; x <= 1600; x += 60) ctx.lineTo(x, fy + Math.sin(x / 120 + t * 1.5) * 10); ctx.lineTo(1600, 2200); ctx.lineTo(-500, 2200); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,220,200,0.6)'; ctx.lineWidth = 4; ctx.beginPath(); for (let x = -500; x <= 1600; x += 30) { const yy = fy + Math.sin(x / 120 + t * 1.5) * 10; x === -500 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke();
        // V4: a soft sun streak on the wet sand (was a hard rectangle), the wet band, receding foam, sand ripples, shells
        const sxx = o.sunX ?? 560;
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        for (let k = 0; k < 22; k++) { const yy = fy + 8 + k * k * 0.75, ww = 60 + k * 9 + Math.sin(t * 2.2 + k * 1.7) * 18, a = 0.32 * (1 - k / 22) ** 1.4;
            ctx.fillStyle = lg(ctx, sxx - ww / 2, 0, sxx + ww / 2, 0, [[0, 'rgba(255,170,110,0)'], [0.5, `rgba(255,175,115,${a})`], [1, 'rgba(255,170,110,0)']]); ctx.fillRect(sxx - ww / 2 + Math.sin(t * 1.6 + k) * 8, yy, ww, 3 + k * 0.35); }
        ctx.fillStyle = lg(ctx, 0, fy, 0, fy + 90, [[0, 'rgba(255,170,150,0.22)'], [1, 'rgba(255,170,150,0)']]); ctx.fillRect(-500, fy, W + 1000, 90);
        ctx.restore();
        for (let k = 1; k <= 2; k++) { const ph = (t * 0.35 + k * 0.4) % 1, yy = fy + 14 + ph * 70; ctx.strokeStyle = `rgba(255,225,205,${0.35 * (1 - ph)})`; ctx.lineWidth = 2.5; ctx.beginPath(); for (let x = -500; x <= 1600; x += 30) { const v = yy + Math.sin(x / 90 + k * 2 + t) * 8; x === -500 ? ctx.moveTo(x, v) : ctx.lineTo(x, v); } ctx.stroke(); }
        ctx.strokeStyle = 'rgba(20,6,12,0.25)'; ctx.lineWidth = 2; for (let k = 0; k < 10; k++) { const yy = fy + 130 + k * k * 6; ctx.beginPath(); for (let x = -500; x <= 1600; x += 40) { const v = yy + Math.sin(x / 70 + k * 1.7) * (4 + k); x === -500 ? ctx.moveTo(x, v) : ctx.lineTo(x, v); } ctx.stroke(); }
        { const r = rngFrom(77); for (let i = 0; i < 18; i++) { const x = -60 + r() * 1200, y = fy + 120 + r() * 380, sc = 0.5 + (y - fy) / 380; ctx.fillStyle = r() < 0.5 ? 'rgba(240,210,200,0.55)' : 'rgba(40,16,22,0.55)'; ellipse(ctx, x, y, 7 * sc, 4 * sc, r()); ctx.fill(); } }
        // foam spray at the foam line
        for (let i = 0; i < 24; i++) { const x = -40 + i * 50 + Math.sin(i * 3.1) * 20, y = fy + Math.sin(x / 120 + t * 1.5) * 10 - 2, a = 0.3 + 0.3 * Math.sin(t * 3 + i); ctx.fillStyle = `rgba(255,235,220,${a})`; ellipse(ctx, x, y, 10 + 6 * hash(i), 3); ctx.fill(); }
    });
    if (o.fg !== false) L(ctx, c, 1.25, () => { hpPalm(ctx, -60, 2000, 1.7, t, 31, { c: '#08040a', h: 1050, lean: 0.35, rim: 'rgba(255,140,90,0.4)' }); hpPalm(ctx, 1140, 1980, 1.3, t, 32, { c: '#08040a', h: 980, lean: -0.4 }); });
}
// ---------------------------------------------------------------- 3. the lane at night (walls both sides, the gate closing the street, moon)
function setLane(ctx, t, c, o = {}) {
    L(ctx, c, 0.1, () => hpSky(ctx, t, 'night', { moon: [760, 360, 70], y0: -400, y1: 1100, clouds: 6, seed: 12 }));
    L(ctx, c, 0.3, () => { hpTreeLine(ctx, -500, 1600, 1000, 120, '#0a1020', 6); hpPalm(ctx, 160, 1000, 0.6, t, 41, { c: '#060a16' }); hpPalm(ctx, 930, 990, 0.7, t, 42, { c: '#060a16' }); hpMeru(ctx, 540, 1030, 0.5, 7, { c: '#060a16', rim: 'rgba(160,180,255,0.6)' }); });
    L(ctx, c, 0.55, () => {
        hpCandiBentar(ctx, 540, 1120, 0.42, { c: '#0e0c18', rim: 'rgba(160,180,255,0.7)', gap: 90 });
        // walls in perspective converging on the gate
        for (const sd of [-1, 1]) {
            ctx.fillStyle = hpPat(ctx, 'brick', 1.2); ctx.beginPath(); ctx.moveTo(540 + sd * 120, 1120); ctx.lineTo(540 + sd * 120, 1040); ctx.lineTo(540 + sd * 900, 700); ctx.lineTo(540 + sd * 900, 1500); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(8,10,30,0.72)'; ctx.fill();
            ctx.fillStyle = '#1a1a26'; ctx.beginPath(); ctx.moveTo(540 + sd * 120, 1040); ctx.lineTo(540 + sd * 900, 700); ctx.lineTo(540 + sd * 900, 676); ctx.lineTo(540 + sd * 120, 1030); ctx.closePath(); ctx.fill();
            // shrines on the wall with lamps
            for (let k = 0; k < 3; k++) { const u = (k + 1) / 4, x = 540 + sd * lerp(120, 900, u * u), y = lerp(1040, 700, u * u) - 40 * (1 + u * 2), s2 = 0.3 + u * u; ctx.fillStyle = '#121020'; ctx.fillRect(x - 30 * s2, y - 40 * s2, 60 * s2, 50 * s2); ctx.beginPath(); ctx.moveTo(x - 46 * s2, y - 40 * s2); ctx.lineTo(x, y - 90 * s2); ctx.lineTo(x + 46 * s2, y - 40 * s2); ctx.fill(); glow(ctx, x, y - 16 * s2, 90 * s2, '#ff9a40', 0.5 * lampFlick(t + k)); ctx.fillStyle = '#ffc070'; ellipse(ctx, x, y - 16 * s2, 5 * s2, 7 * s2); ctx.fill(); }
        }
        // ground: earth lane with puddles that hold the moon
        ctx.fillStyle = vgr(ctx, 1120, 2000, [[0, '#1a1824'], [1, '#0c0a10']]); ctx.beginPath(); ctx.moveTo(420, 1120); ctx.lineTo(660, 1120); ctx.lineTo(1440, 2200); ctx.lineTo(-360, 2200); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#0a0810'; ctx.beginPath(); ctx.moveTo(-600, 1500); ctx.lineTo(420, 1120); ctx.lineTo(-360, 2200); ctx.lineTo(-600, 2200); ctx.fill(); ctx.beginPath(); ctx.moveTo(1700, 1500); ctx.lineTo(660, 1120); ctx.lineTo(1440, 2200); ctx.lineTo(1700, 2200); ctx.fill();
        hpPuddle(ctx, 640, 1500, 150, 26, t, waterEvents(t - 1.3, t + 0.01, ['drip']).map(e => ({ t: e.t, x: 600 + hash(e.t) * 80, R: 90 })), { c0: 'rgba(80,100,160,0.7)', c1: 'rgba(20,24,40,0.8)' });
        hpPuddle(ctx, 360, 1720, 200, 34, t, [], { c0: 'rgba(70,90,150,0.6)', c1: 'rgba(16,20,36,0.8)' });
    });
    fogLayer(ctx, t, 1150, 200, '#5a6a9a', 0.3, 18, 7);
}
// ---------------------------------------------------------------- 4. the house at night (woven bamboo walls, a window on the palms, the lamp)
function setRoom(ctx, t, c, o = {}) {
    const lamp = o.lamp ?? 1, fl = lampFlick(t) * lamp, lx = o.lampX ?? 220, ly = o.lampY ?? 1180;
    L(ctx, c, 0.7, () => {
        ctx.fillStyle = hpPat(ctx, 'gedeg', 1.6); ctx.fillRect(-500, -500, W + 1000, 1900);
        ctx.fillStyle = 'rgba(20,10,6,0.55)'; ctx.fillRect(-500, -500, W + 1000, 1900);
        // window: shutters open on the night (palms against the moon)
        const wx = o.winX ?? 720, wy = o.winY ?? 520;
        ctx.save(); ctx.beginPath(); ctx.rect(wx - 170, wy - 210, 340, 380); ctx.clip();
        ctx.fillStyle = vgr(ctx, wy - 210, wy + 170, o.storm ? SKY.storm : SKY.night); ctx.fillRect(wx - 170, wy - 210, 340, 380);
        if (!o.storm) { glow(ctx, wx + 60, wy - 100, 160, '#9ab0ff', 0.5); ctx.fillStyle = '#eef0ff'; ellipse(ctx, wx + 60, wy - 100, 34, 34); ctx.fill(); }
        hpPalm(ctx, wx - 60, wy + 260, 0.5, t, 51, { c: '#04060c' }); hpPalm(ctx, wx + 120, wy + 280, 0.4, t, 52, { c: '#04060c' });
        if (o.rain) hpRain(ctx, t, o.rain, [wx - 170, wy - 210, 340, 380], { n: 120, a: 1.2, seed: 3 });
        if (o.lightning) flash(ctx, 0);
        ctx.restore();
        ctx.fillStyle = '#2a1a10'; ctx.fillRect(wx - 186, wy - 226, 372, 22); ctx.fillRect(wx - 186, wy + 166, 372, 26); ctx.fillRect(wx - 186, wy - 226, 22, 410); ctx.fillRect(wx + 164, wy - 226, 22, 410); ctx.fillRect(wx - 6, wy - 210, 12, 380);
        const sh = o.shutter ?? 0;
        for (const sd of [-1, 1]) { ctx.save(); ctx.translate(wx + sd * 186, wy - 220); ctx.scale(1 - 0.75 * (1 - sh), 1); ctx.fillStyle = '#3a2414'; ctx.fillRect(sd > 0 ? 0 : -180, 0, 180, 400); ctx.strokeStyle = '#1a0e06'; ctx.lineWidth = 4; for (let k = 1; k < 9; k++) { ctx.beginPath(); ctx.moveTo(sd > 0 ? 0 : -180, k * 44); ctx.lineTo(sd > 0 ? 180 : 0, k * 44); ctx.stroke(); } ctx.restore(); }
        // posts and a beam
        ctx.fillStyle = lg(ctx, 0, 0, 60, 0, [[0, '#2a180c'], [0.5, '#5a3a20'], [1, '#2a180c']]); ctx.fillRect(40, -500, 60, 1900); ctx.fillRect(980, -500, 60, 1900);
        ctx.fillStyle = '#3a2414'; ctx.fillRect(-500, 140, W + 1000, 50);
        // a shelf with the household shrine: canang offering, incense
        ctx.fillStyle = '#4a2e18'; ctx.fillRect(160, 760, 240, 18); hpCanang(ctx, 230, 760, 1.1); hpCanang(ctx, 320, 760, 0.9); hpSmoke(ctx, 280, 740, t, 0.35, 3, 260);
        // floor
        ctx.fillStyle = vgr(ctx, 1300, 2000, [[0, '#3a2414'], [1, '#160c06']]); ctx.fillRect(-500, 1300, W + 1000, 900);
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(-400 + k * 160, 1300); ctx.lineTo(-900 + k * 260, 2000); ctx.stroke(); }
    });
    // the lamp's warm light over everything (multiplicative falloff), the shadows breathe with the flame
    L(ctx, c, 0.7, () => {
        ctx.save(); ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = rg(ctx, lx, ly - 80, 60, 1300 * (0.9 + 0.1 * fl), [[0, 'rgba(255,220,170,1)'], [0.45, 'rgba(170,110,80,1)'], [1, 'rgba(30,20,40,1)']]); ctx.fillRect(-600, -600, W + 1200, H + 1200);
        ctx.restore();
        if (o.table !== false) { ctx.fillStyle = '#3a2414'; ctx.fillRect(lx - 120, ly, 240, 20); ctx.fillRect(lx - 100, ly + 20, 16, 260); ctx.fillRect(lx + 84, ly + 20, 16, 260); hpLamp(ctx, lx, ly, 1.2, t, { k: lamp }); }
    });
}
// a wooden bed with a batik sheet (perspective from the foot)
function hpBed(ctx, x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#3a2210'; ctx.fillRect(-460, -40, 920, 60); ctx.fillRect(-460, 20, 40, 160); ctx.fillRect(420, 20, 40, 160);
    ctx.fillStyle = '#4a2c14'; ctx.fillRect(-480, -260, 40, 440); ctx.fillStyle = 'rgba(255,200,140,0.2)'; ctx.fillRect(-480, -260, 10, 440);
    ctx.fillStyle = o.sheet ? hpPat(ctx, 'batik', 1.6) : '#d8d0c0'; ctx.beginPath(); ctx.moveTo(-440, -40); ctx.quadraticCurveTo(-200, -90, 0, -70); ctx.quadraticCurveTo(250, -60, 440, -50); ctx.lineTo(450, 40); ctx.lineTo(-450, 40); ctx.closePath(); ctx.fill();
    ctx.restore();
}
// ---------------------------------------------------------------- 5. the hospital corridor (overwhelmed: beds in the hall, fluorescent tubes)
function setHospital(ctx, t, c, o = {}) {
    const vx = 540, vy = 900, fl = o.flicker ?? 0;
    L(ctx, c, 0.8, () => {
        ctx.fillStyle = '#c8d4c8'; ctx.fillRect(-500, -500, W + 1000, H + 1000);
        // ceiling, floor and walls converging on the far door
        ctx.fillStyle = '#e4e8e0'; ctx.beginPath(); ctx.moveTo(-600, -400); ctx.lineTo(1680, -400); ctx.lineTo(vx + 120, vy - 140); ctx.lineTo(vx - 120, vy - 140); ctx.closePath(); ctx.fill();
        ctx.fillStyle = hpPat(ctx, 'tile', 1.4); ctx.beginPath(); ctx.moveTo(-600, 2300); ctx.lineTo(1680, 2300); ctx.lineTo(vx + 120, vy + 120); ctx.lineTo(vx - 120, vy + 120); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(40,50,40,0.25)'; ctx.fill();
        for (const sd of [-1, 1]) {
            ctx.fillStyle = '#d8e0d4'; ctx.beginPath(); ctx.moveTo(vx + sd * 120, vy - 140); ctx.lineTo(vx + sd * 1200, -400); ctx.lineTo(vx + sd * 1200, 2300); ctx.lineTo(vx + sd * 120, vy + 120); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#7a9a8a'; ctx.beginPath(); ctx.moveTo(vx + sd * 120, vy + 40); ctx.lineTo(vx + sd * 1200, 1300); ctx.lineTo(vx + sd * 1200, 2300); ctx.lineTo(vx + sd * 120, vy + 120); ctx.closePath(); ctx.fill();
            // doors receding
            for (let k = 0; k < 4; k++) { const u = Math.pow((k + 0.5) / 4, 1.6), x0 = lerp(vx + sd * 140, vx + sd * 1100, u), x1 = lerp(vx + sd * 160, vx + sd * 1180, Math.pow((k + 0.85) / 4, 1.6)); const yt = lerp(vy - 110, -200, u), yb = lerp(vy + 110, 2100, u); ctx.fillStyle = '#6a7a8a'; ctx.beginPath(); ctx.moveTo(x0, yt + (yb - yt) * 0.25); ctx.lineTo(x1, yt + (yb - yt) * 0.22 - 20 * u); ctx.lineTo(x1, yb + 40 * u); ctx.lineTo(x0, yb); ctx.closePath(); ctx.fill(); }
        }
        ctx.fillStyle = '#5a6a6a'; ctx.fillRect(vx - 120, vy - 140, 240, 260); ctx.fillStyle = '#a8c8c0'; ctx.fillRect(vx - 60, vy - 100, 120, 200); glow(ctx, vx, vy, 200, '#e8fff0', 0.5);
        // fluorescent tubes (they stutter on the claps)
        for (let k = 0; k < 5; k++) { const u = Math.pow((k + 0.3) / 5, 1.5), y = lerp(vy - 150, -300, u), w2 = lerp(30, 520, u), on = 1 - fl * decayFrom('clap', t + k * 0.05, 0.06) * (k % 2 ? 1 : 0.3); ctx.fillStyle = `rgba(240,255,250,${0.9 * on})`; ctx.fillRect(vx - w2 / 2, y, w2, 10 + 30 * u); glow(ctx, vx, y + 10, 200 + 500 * u, '#e8fff4', 0.25 * on); }
    });
}
// a hospital bed seen at an angle in the corridor, optional patient and IV with drops on the water events
function hpHospBed(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir ?? 1), s);
    ctx.strokeStyle = '#8a9498'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-300, 0); ctx.lineTo(-300, 140); ctx.moveTo(300, 0); ctx.lineTo(300, 140); ctx.moveTo(-320, -160); ctx.lineTo(-320, 140); ctx.stroke();
    ctx.fillStyle = '#e8ece8'; ctx.beginPath(); ctx.moveTo(-320, -40); ctx.lineTo(320, -40); ctx.lineTo(330, 30); ctx.lineTo(-330, 30); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; ctx.stroke();
    if (o.empty) { ctx.fillStyle = '#f2f4f0'; ellipse(ctx, -230, -56, 80, 26); ctx.fill(); ctx.fillStyle = '#d8dcd6'; ctx.beginPath(); ctx.moveTo(-120, -44); ctx.quadraticCurveTo(100, -70, 320, -46); ctx.lineTo(320, -30); ctx.lineTo(-120, -30); ctx.fill(); }
    // IV pole with a bag; a drop falls in the chamber on each water event
    if (o.iv) { ctx.strokeStyle = '#9aa4a8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-380, 140); ctx.lineTo(-380, -520); ctx.lineTo(-330, -520); ctx.stroke(); ctx.fillStyle = 'rgba(220,240,250,0.7)'; ctx.fillRect(-360, -510, 50, 80); ctx.strokeStyle = 'rgba(160,190,200,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-335, -430); ctx.quadraticCurveTo(-320, -200, -250, -70); ctx.stroke();
        const d = t - lastEv('water', t); if (d < 0.3) hpDrop(ctx, -335, -425 + d * 120, 4, 0.5, 1 - d / 0.3); }
    ctx.restore();
}
// light leak / bloom on impacts (from the Dead Queen helpers)
function impactBloom(ctx, t, te, color = '#ffd8a0', a = 0.35, len = 0.35) {
    const u = (t - te) / len; if (u < 0 || u > 1) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * Math.pow(1 - u, 2);
    ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); ctx.restore();
}
