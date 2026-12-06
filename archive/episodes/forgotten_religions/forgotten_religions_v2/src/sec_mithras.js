// ============================================================================
// MITHRAS (bars 12-19, 22.5-37.5 s). Story: Gaius, a soldier, crosses a night street, knocks on a plain door,
// is let in with the handshake of the initiates, descends to an underground cave-temple, shares the meal,
// and sees the hidden image of Mithras slaying the bull. Only attested elements are shown:
// the handshake (syndexioi), the cave-like hall with benches, the communal meal, the seven grades and their symbols
// (as on the mosaic of the Mithraeum of Felicissimus, Ostia), and the tauroctony.
// ============================================================================
'use strict';
const NIGHT = { x: 0.7, warm: '#ffb060', rim: '#ffc890', k: 1, cool: '#05081a' };
const MOON = { x: -0.5, warm: '#a8c0ff', rim: '#b8ccff', k: 0.8, cool: '#02040e' };
const GAIUS = C2.gaius, GP = persona(1201, { energy: 0.7, blink: 3.2, smile: 0.1, idleStyle: 0 });
const INIS = crowdOf('initiate', 24, 41);

// ---------------------------------------------------------------- night street
function nightStreet(ctx, t, camX, o = {}) {
    layer(ctx, { x: camX, y: 0, z: 1 }, 0.08, () => {
        skyGrad(ctx, [[0, '#02040c'], [0.5, '#0c1430'], [1, '#22305a']], -400, 1400);
        stars(ctx, t, 1, 7, 200, [-400, -200, 1900, 1100]);
        ctx.fillStyle = '#eef2ff'; ellipse(ctx, 820, 260, 60, 60); ctx.fill(); glow(ctx, 820, 260, 500, '#a8c0ff', 0.4);
    });
    layer(ctx, { x: camX, y: 0, z: 1 }, 0.4, () => {
        // distant roofs & an aqueduct silhouette
        ctx.fillStyle = '#0a0e1e'; for (let i = 0; i < 12; i++) { const x = -600 + i * 260, h = 300 + hash(i * 3) * 260; ctx.fillRect(x, 1200 - h, 240, h); poly(ctx, [[x - 10, 1200 - h], [x + 250, 1200 - h], [x + 120, 1150 - h]]); ctx.fill(); if (hash(i + 7) < 0.6) { ctx.fillStyle = '#ffb45a'; ctx.fillRect(x + 60, 1240 - h, 26, 34); glow(ctx, x + 73, 1257 - h, 80, '#ff9a40', 0.4); ctx.fillStyle = '#0a0e1e'; } }
        ctx.fillStyle = '#0e1428'; for (let i = 0; i < 10; i++) { archPath(ctx, -400 + i * 260, 900, 200, 260); ctx.fill(); } ctx.fillRect(-500, 560, 2800, 120);
    });
    layer(ctx, { x: camX, y: 0, z: 1 }, 1, () => {
        // near wall: tavern with lit doorway & window, then a long blank wall with the plain door
        ctx.fillStyle = vgrad(ctx, 400, 1700, [[0, '#3e3a5a'], [1, '#1c1828']]); ctx.fillRect(-800, 400, 4400, 1300);
        stoneWall(ctx, -800, 400, 4400, 1300, 0.2);
        glow(ctx, 900, 700, 900, '#8aa0e0', 0.18);
        ctx.fillStyle = 'rgba(30,50,20,0.7)'; for (let i = 0; i < 40; i++) { ellipse(ctx, 2000 + Math.sin(i) * 60 + i * 4, 420 + i * 18, 22, 12); ctx.fill(); }
        // upper storeys of the insula: shuttered windows, a few lit, a wooden balcony with laundry, a lamp-lit neighbour leaning out
        for (let i = 0; i < 11; i++) { const wx = -560 + i * 330, wy = 640 + (i % 2) * 30, lit = hash(i * 5 + 1) < 0.45;
            ctx.fillStyle = lit ? '#ffb860' : '#120e1c'; ctx.fillRect(wx, wy, 110, 150); if (lit) glow(ctx, wx + 55, wy + 75, 220, '#ff9a40', 0.3);
            ctx.fillStyle = '#2a1e2c'; ctx.fillRect(wx - 34, wy, 34, 150); ctx.fillRect(wx + 110, wy, 34, 150); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(wx, wy, 110, 150);
            ctx.fillStyle = '#3a3050'; ctx.fillRect(wx - 14, wy + 150, 138, 16); }
        ctx.fillStyle = '#2a1c14'; ctx.fillRect(560, 900, 620, 24); for (let k = 0; k < 13; k++) ctx.fillRect(570 + k * 48, 924, 8, 90); ctx.fillRect(560, 1010, 620, 14);
        ctx.strokeStyle = '#1a1010'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(580, 940); ctx.quadraticCurveTo(870, 1000, 1160, 940); ctx.stroke();
        [[640, '#8a7a9a'], [740, '#6a3030'], [860, '#a89a7a'], [980, '#4a5a7a'], [1080, '#8a6a4a']].forEach(([lx, c], k) => { ctx.save(); ctx.translate(lx, 950 + Math.sin((lx - 870) / 290 * 1.5) * -18); ctx.rotate(Math.sin(t * 1.4 + k) * 0.06); ctx.fillStyle = c; ctx.fillRect(-30, 0, 60, 90 + (k % 2) * 30); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-30, 0, 60, 90 + (k % 2) * 30); ctx.restore(); });
        torchWall(ctx, (o.doorX ?? 1500) + 200, 1200, t, 0.8, 6);
        // tavern (popina)
        const tx = 120;
        ctx.fillStyle = '#ffb860'; archPath(ctx, tx + 140, 1700, 220, 330); ctx.fill();
        ctx.save(); archPath(ctx, tx + 140, 1700, 220, 330); ctx.clip(); ctx.fillStyle = vgrad(ctx, 1370, 1700, [[0, '#ffcc80'], [1, '#a8501c']]); ctx.fillRect(tx, 1370, 300, 330);
        for (let i = 0; i < 3; i++) { const P = persona(1210 + i); fig(ctx, INIS[i + 10], tt => { const p = idle(tt, P, { x: tx + 70 + i * 70, y: 1760, s: 0.34 }); p.sil = '#3a1a0c'; p.armR = arm(60, -100 + Math.sin(tt * 2 + i) * 40, 1); return p; }, t); }
        ctx.restore();
        ctx.strokeStyle = INK; ctx.lineWidth = 3; archPath(ctx, tx + 140, 1700, 228, 334); ctx.stroke();
        glow(ctx, tx + 140, 1560, 420, '#ff9a40', 0.35);
        // tavern sign: a painted jug on a board
        ctx.fillStyle = '#5a3a1c'; ctx.fillRect(tx + 30, 1250, 220, 70); ctx.strokeStyle = INK; ctx.strokeRect(tx + 30, 1250, 220, 70);
        amphora(ctx, tx + 140, 1314, 0.42, '#c06030', 0); ctx.fillStyle = '#e8d8b0'; ctx.font = '700 26px Cinzel'; ctx.textAlign = 'left'; ctx.fillText('VINVM', tx + 40, 1294);
        torchWall(ctx, tx + 330, 1300, t, 0.9, 3);
        // the plain door of the mithraeum's entrance (far along the wall)
        const dx = o.doorX ?? 1500;
        ctx.fillStyle = '#100c14'; archPath(ctx, dx, 1700, 230, 420); ctx.fill();
        ctx.fillStyle = vgrad(ctx, 1290, 1700, [[0, '#4a3020'], [1, '#2a1a10']]); ctx.fillRect(dx - 100, 1340, 200, 360);
        ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 3; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(dx - 100 + i * 40, 1340); ctx.lineTo(dx - 100 + i * 40, 1700); ctx.stroke(); }
        ctx.fillStyle = '#8a7a5a'; ellipse(ctx, dx + 70, 1530, 8, 8); ctx.fill();
        const crack = o.crack || 0;
        if (crack > 0) { ctx.fillStyle = `rgba(255,190,110,${0.9 * crack})`; ctx.fillRect(dx - 100, 1340, 22 * crack + 4, 360); glow(ctx, dx - 90, 1520, 300 * crack, '#ffa050', 0.6 * crack); }
        ctx.strokeStyle = INK; ctx.lineWidth = 3; archPath(ctx, dx, 1700, 236, 426); ctx.stroke();
        // street
        basaltStreet(ctx, -800, 4000, 1700, 2400, { far: '#24203a', near: '#0c0a14', stone: '#3a3650', seed: 31 });
        if (o.puddles) { ctx.fillStyle = 'rgba(160,180,255,0.15)'; ellipse(ctx, 700, 1950, 160, 18); ctx.fill(); ellipse(ctx, 1300, 2100, 200, 20); ctx.fill(); }
        if (o.cast) o.cast(ctx);
    });
}

// ---------------------------------------------------------------- SHOT M1: night street & the door (bar 12-13 first half)
const M1 = { a: SB(12), b: SB(13) + BEAT * 2 };
const gaiusX = t => 980 + 290 * Math.min(t - M1.a, 4.0);           // walks right, reaches the door ~ 1460
shot(M1.a, M1.b, (ctx, lt, t) => {
    const arrive = SB(13) - 0.1;
    const gx = t < arrive ? gaiusX(t) : gaiusX(arrive);
    const camX = gx - 420;
    const knocks = EVT('kick').filter(e => e >= SB(13) && e < SB(13) + BEAT * 2.1);
    const crack = easeOut(span(t, SB(13) + BEAT * 1.6, SB(13) + BEAT * 2), 2);
    nightStreet(ctx, t, camX, { doorX: 1640, crack, puddles: true, cast: (c) => {
        // patrol of two soldiers with a torch passing the other way
        for (let i = 0; i < 2; i++) { const P = persona(1220 + i), X = u => 1400 - 170 * (u - M1.a) + i * 150;
            fig(c, INIS[i * 3 + 1], u => { const p = walker(u, P, { X, y: 1760 + i * 16, s: 0.62, light: NIGHT, t0: M1.a, step: 0.5 }); if (i === 0) { p.armR = arm(80, -150, 1); p.handR = { ...H_GRIP, prop: 'torch' }; } return p; }, t);
            if (i === 0) glow(c, X(t) + 40, 1340, 380, '#ff9a40', 0.3); }
        // a dog sniffing at the tavern door (simple silhouette, tail wagging)
        const dgx = 380, wag = Math.sin(t * 12) * 0.4;
        c.fillStyle = '#0a0810'; ellipse(c, dgx, 1800, 60, 24); c.fill(); ellipse(c, dgx + 58, 1784 + Math.sin(t * 3) * 6, 22, 16); c.fill();
        c.fillRect(dgx - 44, 1800, 8, 40); c.fillRect(dgx + 30, 1800, 8, 40); c.save(); c.translate(dgx - 58, 1792); c.rotate(-0.8 + wag); c.fillRect(0, -3, 40, 6); c.restore();
        // GAIUS: walks, glances back over his shoulder (secretive), stops at the door and knocks
        shadowEll(c, gx, 1880, 150, 0.45);
        fig(c, GAIUS, u => {
            let p = u < arrive ? walker(u, GP, { X: gaiusX, y: 1880, s: 1.0, light: NIGHT, t0: M1.a, step: 0.47 }) : idle(u, GP, { x: gaiusX(arrive), y: 1880, s: 1.0, light: NIGHT, lookAt: 1 });
            const glance = span(u, M1.a + 1.0, M1.a + 1.2) * (1 - span(u, M1.a + 1.6, M1.a + 1.8));
            p.yaw = lerp(p.yaw || 0.3, -0.8, glance); p.lookX = lerp(p.lookX || 0, -1, glance); p.browIn = 0.4 + glance * 0.4;
            if (u >= arrive) { const k = accentList(knocks, u, { antic: 0.12, decay: 0.08, dip: 0.8, wob: 0 }); p.armR = arm(150 + k * 20, -60 + k * 10, 1); p.handR = H_FIST; p.lean = 0.05; }
            return p;
        }, t);
    } });
    fogLayer(ctx, t, 1700, 300, '#2a3460', 0.35, 14, 5, 1.2);
    grade(ctx, '#1a2650', 0.12, 'multiply');
    vignette(ctx, 0.6);
});
title(M1.a + 0.1, M1.a + 2.4, 'MITHRAISM', 'A SECRET CULT · 1ST – 4TH CENTURY AD', { y: 320 });

// ---------------------------------------------------------------- SHOT M1b: the handshake (second half of bar 13)
const M1b = { a: M1.b, b: SB(14) };
function bigHand(ctx, x, y, s, ang, skin, sleeve, flip) {       // a large clasping right hand + forearm
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(flip ? -s : s, s);
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-900, -110); ctx.lineTo(-200, -90); ctx.lineTo(-190, 90); ctx.lineTo(-900, 120); ctx.closePath(); }, sleeve, { lw: 4 });
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-900, 40, 700, 70);
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-210, -70); ctx.bezierCurveTo(-80, -90, 20, -110, 110, -80); ctx.bezierCurveTo(170, -60, 190, 20, 150, 60); ctx.bezierCurveTo(80, 100, -60, 90, -210, 70); ctx.closePath(); }, hgrad(ctx, -210, 190, [[0, col(mix(skin, '#000', 0.25))], [1, col(skin)]]), { lw: 4 });
    // thumb over the other hand
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(40, -86); ctx.bezierCurveTo(110, -150, 190, -150, 230, -120); ctx.bezierCurveTo(250, -100, 230, -80, 200, -84); ctx.bezierCurveTo(150, -90, 110, -70, 80, -50); ctx.closePath(); }, col(skin), { lw: 4 });
    ctx.strokeStyle = 'rgba(90,40,20,0.5)'; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(60 + i * 30, 70); ctx.quadraticCurveTo(80 + i * 30, 20, 70 + i * 30, -40); ctx.stroke(); }
    ctx.restore();
}
shot(M1b.a, M1b.b, (ctx, lt, t) => {
    const u = easeOut(span(t, M1b.a, M1b.a + 0.35), 3), clasp = accentAt(t, SB(13) + BEAT * 3, { antic: 0.1, decay: 0.12, dip: 0.3 });
    fill(ctx, '#0a0608');
    glow(ctx, 760, 900, 1100, '#ff9a40', 0.55); glow(ctx, 540, 960, 500, '#ffd8a0', 0.25);
    // doorframe edge & warm light pouring out
    ctx.fillStyle = '#1a0e08'; ctx.fillRect(820, -100, 80, 2200); sunbeams(ctx, 900, 400, Math.PI * 0.85, 1400, 600, 6, t, '#ffc070', 0.15);
    const jx = lerp(-160, 0, u);
    bigHand(ctx, 520 + jx - clasp * 8, 980 + clasp * 10, 1.0, 0.12, '#d4a682', '#8c2a22', false);
    bigHand(ctx, 600 - jx + clasp * 8, 960 + clasp * 10, 1.0, -0.12, '#c89670', '#3a2a4a', true);
    flash(ctx, Math.max(0, clasp) * 0.15, '255,200,140');
    vignette(ctx, 0.6);
});

// ---------------------------------------------------------------- the underground: stairs + mithraeum hall
function stairsDown(ctx, t, camX, camY, g) {
    layer(ctx, { x: camX, y: camY, z: 1 }, 1, () => {
        ctx.fillStyle = '#120c0e'; ctx.fillRect(-1000, -1000, 5000, 5000);
        // vaulted corridor wall in stone blocks, descending diagonal
        for (let r = 0; r < 40; r++) for (let c = 0; c < 22; c++) {
            const x = -600 + c * 140 + (r % 2) * 70, y = -400 + r * 70;
            const lit = Math.max(0, 1 - Math.hypot(x - g.x, y - g.y + 300) / 900);
            ctx.fillStyle = col(mix('#1a1214', '#a8705a', lit * 0.8)); ctx.fillRect(x + 3, y + 3, 134, 64);
        }
        // carved niches with clay lamps along the wall
        for (let i = 0; i < 5; i++) { const nx = 200 + i * 520, ny = 600 + i * 330; ctx.fillStyle = '#0a0608'; archPath(ctx, nx, ny, 110, 150); ctx.fill(); lamp(ctx, nx, ny - 6, t, i); }
        // a carved relief panel on the wall: the rock-birth of Mithras (Mithras emerging from the rock with torch & dagger)
        reliefRockBirth(ctx, 1300, 1150, 0.9, Math.max(0, 1 - Math.hypot(1300 - g.x, 1000 - g.y) / 900));
        // the steps: diagonal from top-left to bottom-right
        ctx.fillStyle = '#2a1e1c';
        for (let i = 0; i < 26; i++) { const x = -300 + i * 120, y = 900 + i * 76; const lit = Math.max(0, 1 - Math.hypot(x - g.x, y - g.y) / 800);
            ctx.fillStyle = col(mix('#1a1214', '#8a5a44', lit)); ctx.fillRect(x, y, 122, 1000); ctx.fillStyle = col(mix('#2a1e1c', '#c08a6a', lit)); ctx.fillRect(x, y, 122, 14); }
        if (g.cast) g.cast(ctx);
    });
}
function lamp(ctx, x, y, t, seed) {
    ctx.fillStyle = '#8a5a30'; ellipse(ctx, x, y, 26, 10); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
    flame(ctx, x + 18, y - 6, 14, 32, t, 1, seed + 2); glow(ctx, x + 18, y - 20, 180, '#ff9a40', 0.35);
}
function reliefRockBirth(ctx, x, y, s, lit) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const st = mix('#2a1e1c', '#d8b898', lit);
    inkRect(ctx, -170, -380, 340, 400, col(mix('#1a1214', '#8a6a52', lit)), 3);
    ctx.fillStyle = col(st); ctx.beginPath(); ctx.moveTo(-130, 0); ctx.bezierCurveTo(-140, -90, -70, -140, 0, -140); ctx.bezierCurveTo(70, -140, 140, -90, 130, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    // youth emerging: torso, cap, raised arms with torch and dagger
    ctx.beginPath(); ctx.ellipse(0, -190, 36, 40, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-36, -200); ctx.quadraticCurveTo(-10, -280, 30, -250); ctx.lineTo(36, -200); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-50, -150); ctx.lineTo(50, -150); ctx.lineTo(40, -60); ctx.lineTo(-40, -60); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 16; ctx.strokeStyle = col(st); ctx.beginPath(); ctx.moveTo(-46, -140); ctx.lineTo(-110, -260); ctx.moveTo(46, -140); ctx.lineTo(110, -260); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-110, -260); ctx.lineTo(-120, -330); ctx.moveTo(110, -260); ctx.lineTo(126, -320); ctx.stroke();
    if (lit > 0.2) flame(ctx, -120, -330, 26, 50, 0, lit, 4);
    ctx.restore();
}
// the hall in one-point perspective: vault with painted stars, benches along both sides, curtain at the far end
const VP = { x: 540, y: 900 };
function mithraeum(ctx, t, o = {}) {
    const lightK = o.lightK ?? 1;
    fill(ctx, '#0a0608');
    // vault: concentric arches shrinking towards the vanishing point
    for (let i = 14; i >= 0; i--) {
        const k = Math.pow(0.82, i), w = 1500 * k, h = 1300 * k, y0 = VP.y + 900 * k;
        const lit = (o.torchK ?? 1) * lightK * (0.35 + 0.65 * (1 - i / 14));
        ctx.fillStyle = col(mix('#120a0c', '#6a3a2e', lit * 0.8)); archPath(ctx, VP.x, y0, w, h + 200 * k); ctx.fill();
        ctx.fillStyle = col(mix('#0c0812', '#1a2a5a', lit * 0.9)); archPath(ctx, VP.x, y0 - 40 * k, w * 0.9, h + 140 * k); ctx.fill();
        // painted stars on the vault (the cave as the cosmos)
        for (let s = 0; s < 9; s++) { const a = Math.PI + (s + 0.5) / 9 * Math.PI, rr = w * 0.43; const sx = VP.x + Math.cos(a) * rr, sy = y0 - h + w * 0.45 + 200 * k + Math.sin(a) * rr * 0.95;
            ctx.fillStyle = `rgba(255,220,140,${0.9 * lit + 0.2})`; ellipse(ctx, sx, sy, 9 * k + 2, 9 * k + 2); ctx.fill(); }
    }
    // the far wall: the cult niche behind a curtain
    const nw = 380, nh = 520, ny = VP.y + 170;
    if (o.niche) o.niche(ctx, VP.x, ny, nw, nh);
    // side benches (podia) in perspective, lit by torches
    [-1, 1].forEach(sd => {
        const nearX = VP.x + sd * 760, farX = VP.x + sd * 150;
        ctx.fillStyle = col(mix('#1a1010', '#7a4a32', 0.6 * lightK * (o.torchK ?? 1)));
        poly(ctx, [[nearX, 1500], [farX, VP.y + 120], [farX, VP.y + 160], [nearX, 2000]]); ctx.fill();
        ctx.fillStyle = col(mix('#120a0a', '#4a2a1c', 0.6 * lightK * (o.torchK ?? 1)));
        poly(ctx, [[VP.x + sd * 470, 2000], [VP.x + sd * 120, VP.y + 160], [farX, VP.y + 160], [nearX, 2000]]); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(nearX, 1500); ctx.lineTo(farX, VP.y + 120); ctx.stroke();
    });
    // central aisle floor
    ctx.fillStyle = vgrad(ctx, VP.y + 160, H, [[0, '#2a1814'], [1, '#0e0806']]); poly(ctx, [[VP.x - 470, 2000], [VP.x - 120, VP.y + 160], [VP.x + 120, VP.y + 160], [VP.x + 470, 2000]]); ctx.fill();
}
function torchesHall(ctx, t, k = 1, snuffed = []) {     // wall torches along the hall
    [[-1, 0.55], [1, 0.55], [-1, 0.75], [1, 0.75], [-1, 0.9], [1, 0.9]].forEach(([sd, d], i) => {
        const x = lerp(VP.x + sd * 150, VP.x + sd * 760, d), y = lerp(VP.y - 40, 1250, d);
        if (snuffed[i] >= 1) { smokeWisp(ctx, x, y, t, 0.4, i); return; }
        torchWall(ctx, x, y, t, k * d * (1 - (snuffed[i] || 0)), i + 2);
    });
}

// ---------------------------------------------------------------- SHOT M2: down the stairs (bar 14)
const M2 = { a: SB(14), b: SB(15) };
shot(M2.a, M2.b, (ctx, lt, t) => {
    const u = lt / (M2.b - M2.a);
    const X = tt => 120 + 760 * span(tt, M2.a, M2.b), Y = tt => 1000 + 480 * span(tt, M2.a, M2.b);
    const gx = X(t), gy = Y(t);
    stairsDown(ctx, t, gx - 470, gy - 1300, { x: gx + 60, y: gy - 300, cast: (c) => {
        // his huge shadow on the wall, cast by the torch
        c.save(); c.globalAlpha = 0.5; c.translate(gx - 220, gy - 120); c.scale(1.9, 1.6); c.translate(-gx, -gy);
        fig(c, GAIUS, tt => { const p = walker(tt, GP, { X, y: Y(tt), s: 1.0, t0: M2.a, step: 0.47 }); p.sil = '#050204'; return p; }, t);
        c.restore();
        fig(c, GAIUS, tt => { const p = walker(tt, GP, { X, y: Y(tt), s: 1.0, light: NIGHT, t0: M2.a, step: 0.47, bounce: 1.4 });
            p.armR = arm(170, -60, 1); p.handR = { ...H_GRIP, prop: 'torch' }; p.pitch = 0.25; p.browIn = 0.3; p.lookY = 0.4; return p; }, t);
        glow(c, gx + 100, gy - 860, 700, '#ff9a40', 0.45);
    } });
    dustMotes(ctx, t, 40, [0, 0, W, H], '#ffd8a0', 5, 0.5);
    vignette(ctx, 0.7);
});

// ---------------------------------------------------------------- SHOT M3: into the hall (bar 15)
const M3 = { a: SB(15), b: SB(16) };
function hallCast(ctx, t, o = {}) {      // initiates seated along the benches (only the upper body shows above the podium edge)
    const rows = [];
    [-1, 1].forEach(sd => { for (let i = 0; i < 4; i++) { const d = 0.45 + i * 0.16; rows.push({ sd, d, i }); } });
    rows.sort((a, b) => a.d - b.d).forEach(({ sd, d, i }) => {
        const x = lerp(VP.x + sd * 150, VP.x + sd * 690, d), y = lerp(VP.y + 140, 1640, d) + 120 * d, s = 0.25 + d * 0.75;
        const idx = (i * 2 + (sd > 0 ? 1 : 0)), P = persona(1300 + idx);
        fig(ctx, INIS[idx % 24], tt => { const p = o.pose ? o.pose(tt, P, idx, x, y, s, sd) : idle(tt, P, { x, y, s, light: NIGHT, lookAt: -sd * 0.7 }); return p; }, t);
        // podium front hides the legs
        ctx.fillStyle = vgrad(ctx, y - 230 * s, y + 30 * s, [[0, '#9a6448'], [1, '#3a2018']]); ctx.fillRect(x - 170 * s, y - 230 * s, 340 * s, 260 * s);
        ctx.fillStyle = '#c8906a'; ctx.fillRect(x - 170 * s, y - 236 * s, 340 * s, 12 * s);
        ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x - 170 * s, y - 236 * s, 340 * s, 266 * s);
    });
}
function curtainNiche(open, t) {
    return (ctx, x, y, w, h) => {
        ctx.fillStyle = '#060406'; ctx.fillRect(x - w / 2, y - h, w, h);
        if (open > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2, y - h, w, h); ctx.clip(); tauroctony(ctx, x, y - h / 2, w / 1000 * 0.98, t, open); ctx.restore(); }
        const cw = w / 2 * (1 - open * 0.92);
        [-1, 1].forEach(sd => { ctx.save(); ctx.translate(x + sd * w / 2, y - h); ctx.scale(-sd, 1); cloth(ctx, 0, 0, -cw * 0 + cw, h, t * 0.5, { color: '#7a1420', dark: '#2a0408', light: '#c0303a', wind: 0.25, seed: 3 + sd }); ctx.restore(); });
        ctx.strokeStyle = '#c8902a'; ctx.lineWidth = 6; ctx.strokeRect(x - w / 2, y - h, w, h);
    };
}
shot(M3.a, M3.b, (ctx, lt, t) => {
    const stop = ST(15, 12), u = easeOut(span(t, M3.a, M3.a + 1.2), 2);
    ctx.save(); ctx.translate(W / 2, H / 2); const z = lerp(1.25, 1.0, u); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2 + lerp(120, 0, u));
    mithraeum(ctx, t, { niche: curtainNiche(0, t), torchK: 1 });
    torchesHall(ctx, t, 1);
    hallCast(ctx, t, { pose: (tt, P, i, x, y, s, sd) => { const turn = react(tt, stop - 0.25, P, 0.25); const p = idle(holdT(tt, stop, M3.b), P, { x, y, s, light: NIGHT, lookAt: lerp(-sd * 0.6, 0, turn) }); p.pitch = lerp(0, 0.35, turn); p.browOut = turn * 0.6; p.lidL = p.lidR = 1 + turn * 0.1; return p; } });
    // Gaius steps into the aisle at the bottom, torch lowered
    fig(ctx, GAIUS, tt => { const p = walker(holdT(tt, stop, M3.b), GP, { X: u2 => 540, y: 2150 - 160 * span(holdT(tt, stop, M3.b), M3.a, stop), s: 1.25, light: NIGHT, t0: M3.a, step: 0.47 });
        p.footL = [-30, 0]; p.footR = [30, 0]; p.armR = arm(110, 60, 1); p.handR = { ...H_GRIP, prop: 'torch' }; p.yaw = 0; p.sil = null; p.lookX = 0; p.browOut = 0.4; return p; }, t);
    ctx.restore();
    dustMotes(ctx, t, 50, [0, 300, W, 1500], '#ffd8a0', 8, 0.4);
    vignette(ctx, 0.65);
});

// ---------------------------------------------------------------- SHOT M4: the shared meal (bar 16) + the seven grades (bar 17)
const M4 = { a: SB(16), b: SB(18) };
const GRADES = [
    ['Corax', 'Raven'], ['Nymphus', 'Bridegroom'], ['Miles', 'Soldier'], ['Leo', 'Lion'], ['Perses', 'Persian'], ['Heliodromus', 'Sun-runner'], ['Pater', 'Father'],
];
function gradeIcon(ctx, i, x, y, s, k) {         // emblems after the Felicissimus mosaic (Ostia)
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * backOut(k), s * backOut(k)); ctx.globalAlpha = clamp(k * 1.5);
    ctx.fillStyle = 'rgba(20,10,8,0.85)'; ellipse(ctx, 0, 0, 70, 70); ctx.fill(); ctx.strokeStyle = '#e0aa4c'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = '#f2d090'; ctx.fillStyle = '#f2d090'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    if (i === 0) { ctx.beginPath(); ctx.ellipse(0, 6, 30, 18, -0.3, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(24, -16, 13, 12, 0, 0, TAU); ctx.fill(); poly(ctx, [[34, -18], [52, -12], [34, -10]]); ctx.fill(); ctx.beginPath(); ctx.moveTo(-26, 12); ctx.lineTo(-44, 26); ctx.stroke(); }              // raven
    if (i === 1) { ctx.beginPath(); ctx.ellipse(0, 18, 34, 12, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(30, 14); ctx.lineTo(44, 8); ctx.stroke(); flame(ctx, 44, 6, 12, 26, 0, 1, 2); ctx.beginPath(); ctx.arc(0, -16, 22, Math.PI, 0); ctx.stroke(); }    // lamp + diadem
    if (i === 2) { ctx.beginPath(); ctx.arc(0, -2, 26, Math.PI, 0); ctx.lineTo(26, 14); ctx.lineTo(-26, 14); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(-40, 40); ctx.lineTo(40, -40); ctx.stroke(); }     // helmet + spear
    if (i === 3) { ctx.beginPath(); ctx.moveTo(-30, 34); ctx.lineTo(-30, -20); ctx.lineTo(30, -20); ctx.lineTo(30, 34); ctx.stroke(); flame(ctx, 0, -20, 30, 40, 0, 1, 5); ctx.beginPath(); ctx.moveTo(0, 34); ctx.lineTo(0, 50); ctx.stroke(); }     // fire shovel
    if (i === 4) { ctx.beginPath(); ctx.arc(0, -10, 26, 0.6, Math.PI * 2 - 0.6, false); ctx.stroke(); ctx.beginPath(); ctx.arc(10, -10, 20, 0.9, Math.PI * 2 - 0.9, false); ctx.fill(); ctx.beginPath(); ctx.moveTo(-34, 40); ctx.quadraticCurveTo(-10, 0, 20, 30); ctx.stroke(); }  // crescent + sickle
    if (i === 5) { for (let r = 0; r < 7; r++) { const a = Math.PI + (r + 0.5) / 7 * Math.PI; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 20, -4 + Math.sin(a) * 20); ctx.lineTo(Math.cos(a) * 40, -4 + Math.sin(a) * 40); ctx.stroke(); } ctx.beginPath(); ctx.arc(0, -4, 18, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.moveTo(-30, 40); ctx.quadraticCurveTo(0, 10, 34, 30); ctx.stroke(); }  // radiate crown + whip
    if (i === 6) { ctx.beginPath(); ctx.moveTo(-24, 10); ctx.quadraticCurveTo(-26, -34, 10, -30); ctx.quadraticCurveTo(26, -26, 24, 10); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(-40, 44); ctx.lineTo(-40, -40); ctx.stroke(); ctx.beginPath(); ctx.ellipse(28, 34, 18, 6, 0, 0, TAU); ctx.fill(); }   // Phrygian cap + staff + patera
    ctx.globalAlpha = clamp(k * 1.5); ctx.textAlign = 'center'; ctx.fillStyle = '#ffe8b0'; ctx.font = '700 30px Cinzel'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,0.9)';
    ctx.strokeText(GRADES[i][0].toUpperCase(), 0, 104); ctx.fillText(GRADES[i][0].toUpperCase(), 0, 104);
    ctx.font = '600 22px Inter'; ctx.fillStyle = '#d8c8a8'; ctx.strokeText(GRADES[i][1], 0, 134); ctx.fillText(GRADES[i][1], 0, 134);
    ctx.restore();
}
function mealWall(ctx, t, k) {     // side view of one bench: frescoed wall, niche lamps, the long podium with bread & cups
    ctx.fillStyle = vgrad(ctx, 0, 1500, [[0, '#120c18'], [0.5, col(mix('#2a1a22', '#6a3a2a', k))], [1, '#2a160e']]); ctx.fillRect(-500, -500, 2200, 2600);
    // painted vault band with stars
    ctx.fillStyle = '#14204a'; ctx.beginPath(); ctx.moveTo(-500, 0); ctx.quadraticCurveTo(540, -260, 1600, 0); ctx.lineTo(1600, 420); ctx.quadraticCurveTo(540, 200, -500, 420); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 40; i++) { const x = -400 + hash(i) * 1900, y = 60 + hash(i + 7) * 260 - Math.sin((x + 500) / 2100 * Math.PI) * 120; ctx.fillStyle = `rgba(255,220,140,${0.5 + 0.4 * Math.sin(t * 2 + i)})`; ellipse(ctx, x, y, 5, 5); ctx.fill(); }
    ctx.strokeStyle = '#c8902a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-500, 420); ctx.quadraticCurveTo(540, 200, 1600, 420); ctx.stroke();
    // fresco panels in red ochre with figures of torch-bearers (very simplified)
    for (let i = 0; i < 4; i++) { const px = -80 + i * 330; ctx.fillStyle = '#7a2a1a'; ctx.fillRect(px, 520, 240, 420); ctx.strokeStyle = '#d8a050'; ctx.lineWidth = 4; ctx.strokeRect(px + 10, 530, 220, 400);
        ctx.fillStyle = 'rgba(240,210,160,0.55)'; ellipse(ctx, px + 120, 640, 22, 26); ctx.fill(); ctx.fillRect(px + 96, 666, 48, 150); ctx.fillRect(px + 150, 600, 8, 120); flame(ctx, px + 154, 600, 14, 28, t, 1, i); }
    torchWall(ctx, 80, 700, t, 1.1 * k, 2); torchWall(ctx, 1000, 700, t, 1.1 * k, 5);
}
shot(M4.a, M4.b, (ctx, lt, t) => {
    const crash = decayFrom('crash', t, 0.3);
    const tg = SB(17);
    const cam = { x: Math.sin(lt * 0.6) * 20, y: 0, z: 1 + lt * 0.02 };
    layer(ctx, cam, 0.6, () => mealWall(ctx, t, 1 + crash * 0.3));
    layer(ctx, cam, 1, () => {
        const toasts = EVT('clap').filter(e => e >= M4.a && e < tg);
        const seats = [[60, 0], [290, 1], [540, 2], [790, 3], [1020, 4]];
        seats.forEach(([x, i]) => {
            const P = persona(1500 + i, { energy: 0.8 }), ch = i === 2 ? GAIUS : INIS[(i * 5 + 2) % 24];
            fig(ctx, ch, tt => {
                const p = idle(tt, P, { x, y: 1840, s: 1.05, light: NIGHT, lookAt: i < 2 ? 0.6 : i > 2 ? -0.6 : 0 });
                const up = Math.max(decayFrom('crash', tt - P.lag, 0.6), tt < tg ? clamp(accentList(toasts, tt - P.lag, { antic: 0.15, decay: 0.25, dip: 0.2, wob: 0.5 })) * 0.7 : 0);
                p.armR = arm(60 + up * 30, lerp(30, -250, clamp(up)), 1); p.handR = { ...H_GRIP, prop: 'cup' }; p.cupFlash = clamp(up);
                if (i % 2) { p.armL = arm(-60, 40, -1); p.handL = { ...H_GRIP, prop: 'loaf' }; }
                p.smile = 0.5 + up * 0.5; p.mouthOpen = clamp(up) * 0.45 + Math.max(0, Math.sin(tt * 2.6 + i * 2)) * 0.2; p.pitch = -up * 0.15;
                if (i === 2) { p.lookX = Math.sin(tt * 0.8) * 0.6; p.smile = 0.3 + up * 0.6; }
                return p; }, t);
        });
        // the podium (the long bench-table) in front: bread, cups, a jug, grapes
        ctx.fillStyle = vgrad(ctx, 1390, 1920, [[0, '#a06a4a'], [1, '#2a160e']]); ctx.fillRect(-300, 1400, 1700, 600);
        ctx.fillStyle = '#d8a07a'; ctx.fillRect(-300, 1390, 1700, 22); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-300, 1390); ctx.lineTo(1400, 1390); ctx.stroke();
        for (let i = 0; i < 6; i++) { const bx = -40 + i * 210; ctx.fillStyle = '#c8823a'; ellipse(ctx, bx, 1376, 44, 22); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
            ctx.strokeStyle = '#7a4018'; for (let k2 = 0; k2 < 4; k2++) { const a = k2 / 4 * Math.PI; ctx.beginPath(); ctx.moveTo(bx, 1376); ctx.lineTo(bx + Math.cos(a) * 40, 1376 - Math.sin(a) * 18); ctx.stroke(); } }
        amphora(ctx, 700, 1392, 0.6, '#a04a24', 0); amphora(ctx, 180, 1392, 0.5, '#b0602c', 0);
        for (let g = 0; g < 9; g++) { ctx.fillStyle = '#4a1a4a'; ellipse(ctx, 420 + (g % 3) * 14, 1370 - Math.floor(g / 3) * 12, 9, 9); ctx.fill(); }
    });
    // the seven grades appear above the hall, one on each note of bar 17
    const pops = EVT('bell').filter(e => e >= tg - 0.01 && e < M4.b).concat(EVT('beat').filter(e => e >= tg && e < M4.b)).sort((a, b) => a - b).filter((e, i, A) => i === 0 || e - A[i - 1] > 0.1).slice(0, 7);
    const dim = span(t, tg - 0.1, tg + 0.3); grade(ctx, '#000', dim * 0.5, 'source-over');
    GRADES.forEach((g, i) => { const k = pops[i] ? span(t, pops[i], pops[i] + 0.25) : 0; const x = 150 + (i % 4) * 260 + (i >= 4 ? 130 : 0), y = i < 4 ? 430 : 760; gradeIcon(ctx, i, x, y, 1.15, k); });
    flash(ctx, crash * 0.25, '255,200,140');
    vignette(ctx, 0.6);
});

// ---------------------------------------------------------------- the tauroctony: Mithras slaying the bull (painted relief)
function limb(ctx, pts, w0, w1, c) {        // tapered inked limb along a polyline
    const n = pts.length;
    const side = (k) => { const out = [], back = []; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / (n - 1)) / 2 + k;
        out.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); back.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); } return out.concat(back.reverse()); };
    ctx.lineJoin = 'round'; poly(ctx, side(0)); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
}
function tauroctony(ctx, x, y, s, t, k = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = clamp(k * 1.4);
    // the cave: starry vault, rocky arch
    ctx.fillStyle = vgrad(ctx, -520, 520, [[0, '#14224e'], [1, '#2a1a20']]); ctx.fillRect(-500, -520, 1000, 1040);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(255,230,160,0.85)'; const r = 2 + hash(i + 9) * 4; ellipse(ctx, -460 + hash(i) * 920, -500 + hash(i + 40) * 360, r, r); ctx.fill(); }
    ctx.fillStyle = '#3a2a22'; ctx.beginPath(); ctx.moveTo(-500, 520); ctx.lineTo(-500, -520); ctx.lineTo(500, -520); ctx.lineTo(500, 520); ctx.lineTo(440, 520); ctx.lineTo(440, -160);
    ctx.bezierCurveTo(430, -470, -430, -470, -440, -160); ctx.lineTo(-440, 520); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(90,60,40,0.8)'; for (let i = 0; i < 14; i++) { const a = Math.PI + i / 13 * Math.PI; ellipse(ctx, Math.cos(a) * 450, -160 + Math.sin(a) * 300, 30 + hash(i) * 20, 18); ctx.fill(); }
    // Sol & Luna
    glow(ctx, -330, -300, 170, '#ffd070', 0.8); ctx.fillStyle = '#f2c050'; ellipse(ctx, -330, -300, 40, 40); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#f2c050'; ctx.lineWidth = 5; for (let r = 0; r < 10; r++) { const a = r / 10 * TAU; ctx.beginPath(); ctx.moveTo(-330 + Math.cos(a) * 48, -300 + Math.sin(a) * 48); ctx.lineTo(-330 + Math.cos(a) * 70, -300 + Math.sin(a) * 70); ctx.stroke(); }
    glow(ctx, 330, -300, 140, '#c8d8ff', 0.5); ctx.fillStyle = '#e8eeff'; ellipse(ctx, 330, -300, 38, 38); ctx.fill(); ctx.fillStyle = '#14224e'; ellipse(ctx, 350, -310, 32, 32); ctx.fill();
    // a ray of light from Sol towards Mithras, and the raven flying along it
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,220,140,0.18)'; poly(ctx, [[-300, -290], [-40, -330], [-40, -300], [-300, -270]]); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#0c080c'; ctx.beginPath(); ctx.ellipse(-190, -318, 26, 12, -0.1, 0, TAU); ctx.fill(); poly(ctx, [[-196, -322], [-226, -366], [-178, -326]]); ctx.fill(); poly(ctx, [[-166, -318], [-150, -314], [-166, -310]]); ctx.fill();
    // ground
    ctx.fillStyle = '#4a3428'; ctx.fillRect(-440, 290, 880, 230); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-440, 290); ctx.lineTo(440, 290); ctx.stroke();
    const bullC = '#efe6d6', bullD = '#b8a88e';
    // far legs of the bull (behind)
    limb(ctx, [[180, 150], [240, 220], [330, 280]], 44, 22, bullD);
    limb(ctx, [[-150, 160], [-120, 230], [-170, 280]], 40, 22, bullD);
    // the bull's body: hump, back, rump, belly, chest
    const bull = () => { ctx.beginPath(); ctx.moveTo(-240, 40); ctx.bezierCurveTo(-230, -40, -170, -70, -110, -64); ctx.bezierCurveTo(0, -50, 150, -40, 240, -30);
        ctx.bezierCurveTo(320, -20, 340, 60, 320, 120); ctx.bezierCurveTo(300, 180, 240, 190, 180, 180); ctx.bezierCurveTo(80, 196, -40, 200, -130, 190); ctx.bezierCurveTo(-200, 180, -250, 120, -240, 40); ctx.closePath(); };
    inked(ctx, bull, hgrad(ctx, -250, 340, [[0, '#fbf4e8'], [0.6, bullC], [1, bullD]]), { lw: 4 });
    ctx.strokeStyle = 'rgba(120,100,70,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-60, 150); ctx.quadraticCurveTo(60, 120, 180, 150); ctx.moveTo(200, 40); ctx.quadraticCurveTo(250, 90, 230, 160); ctx.stroke();
    // near legs: foreleg folded under, hind leg stretched back, pinned by Mithras's foot
    limb(ctx, [[-170, 150], [-200, 230], [-120, 270], [-80, 268]], 52, 26, bullC);
    limb(ctx, [[230, 140], [310, 210], [400, 270]], 56, 26, bullC);
    ctx.fillStyle = INK; ellipse(ctx, 404, 272, 16, 12); ctx.fill(); ellipse(ctx, -74, 268, 16, 12); ctx.fill();
    // tail ending in ears of wheat (life springing from the sacrifice)
    ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(320, 30); ctx.bezierCurveTo(400, 0, 390, -100, 420, -160); ctx.stroke();
    ctx.strokeStyle = '#e8c060'; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(420, -160); ctx.quadraticCurveTo(410 + i * 12, -190, 404 + i * 18, -226); ctx.stroke(); for (let j = 0; j < 4; j++) { ctx.fillStyle = '#e8c060'; ellipse(ctx, 408 + i * 16 - j * 1, -184 - j * 10, 5, 8); ctx.fill(); } }
    // neck and head wrenched up and back
    const head = () => { ctx.beginPath(); ctx.moveTo(-230, 70); ctx.bezierCurveTo(-280, 20, -300, -40, -300, -80); ctx.bezierCurveTo(-310, -120, -340, -150, -360, -170); ctx.bezierCurveTo(-376, -186, -360, -206, -340, -196);
        ctx.bezierCurveTo(-300, -180, -270, -150, -250, -110); ctx.bezierCurveTo(-230, -70, -200, -40, -180, 0); ctx.closePath(); };
    inked(ctx, head, hgrad(ctx, -370, -180, [[0, bullD], [1, bullC]]), { lw: 4 });
    ctx.fillStyle = '#d0a090'; ellipse(ctx, -356, -186, 14, 10); ctx.fill(); ctx.fillStyle = INK; ellipse(ctx, -350, -190, 4, 3); ctx.fill();
    ctx.fillStyle = INK; ellipse(ctx, -306, -128, 8, 6); ctx.fill(); ctx.fillStyle = '#fff'; ellipse(ctx, -304, -130, 2.5, 2.5); ctx.fill();
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-290, -150); ctx.bezierCurveTo(-300, -200, -270, -230, -240, -226); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(120,100,70,0.6)'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-250 + i * 8, -40 + i * 20); ctx.quadraticCurveTo(-230 + i * 10, -30 + i * 22, -215 + i * 10, -20 + i * 26); ctx.stroke(); }
    // dog and snake leaping towards the wound, scorpion at the belly
    ctx.save(); ctx.translate(-120, 220); ctx.rotate(-0.9);
    inked(ctx, () => { ctx.beginPath(); ctx.ellipse(0, 0, 70, 24, 0, 0, TAU); }, '#7a5634', { lw: 3 });
    inked(ctx, () => { ctx.beginPath(); ctx.ellipse(80, -6, 30, 18, 0.2, 0, TAU); }, '#7a5634', { lw: 3 }); poly(ctx, [[100, -20], [128, -14], [104, -2]]); ctx.fillStyle = '#7a5634'; ctx.fill();
    limb(ctx, [[-50, 10], [-80, 60]], 14, 10, '#6a4a2c'); limb(ctx, [[40, 10], [60, 50]], 14, 10, '#6a4a2c');
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-420, 280); ctx.bezierCurveTo(-330, 230, -250, 290, -180, 230); ctx.bezierCurveTo(-140, 190, -160, 140, -175, 110); ctx.stroke();
    ctx.strokeStyle = '#4a7a2a'; ctx.lineWidth = 10; ctx.stroke(); ctx.fillStyle = '#4a7a2a'; ellipse(ctx, -178, 104, 12, 9); ctx.fill();
    ctx.fillStyle = '#2a1a14'; ellipse(ctx, 60, 200, 22, 12); ctx.fill(); ctx.strokeStyle = '#2a1a14'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(78, 196); ctx.quadraticCurveTo(110, 170, 92, 150); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(44, 196); ctx.lineTo(30, 186); ctx.moveTo(44, 204); ctx.lineTo(28, 210); ctx.stroke();
    // ---- MITHRAS. far leg: knee pressed on the bull's back. Red cloak flying behind him.
    const sw = Math.sin(t * 1.3) * 10;
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-40, -270); ctx.bezierCurveTo(40, -330, 180, -370, 290 + sw, -330); ctx.bezierCurveTo(250, -290, 300, -250, 240 + sw, -210); ctx.bezierCurveTo(260, -170, 180, -160, 120, -170); ctx.bezierCurveTo(60, -170, 20, -190, -10, -200); ctx.closePath(); }, hgrad(ctx, -40, 300, [[0, '#d02a30'], [1, '#7a0e16']]), { lw: 4 });
    ctx.fillStyle = '#1a2a6a'; ctx.beginPath(); ctx.moveTo(30, -290); ctx.bezierCurveTo(120, -320, 210, -330, 270 + sw, -320); ctx.bezierCurveTo(210, -300, 120, -270, 40, -250); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 7; i++) { ctx.fillStyle = '#f2d070'; ellipse(ctx, 80 + i * 28, -296 + Math.sin(i * 1.7) * 8, 4, 4); ctx.fill(); }
    limb(ctx, [[20, -110], [90, -60], [50, -20]], 62, 44, '#24346e');                 // knee on the back
    limb(ctx, [[-20, -110], [120, -40], [250, 110], [330, 210]], 64, 34, '#2c3e80');    // leg stretched back, foot on the hoof
    inked(ctx, () => { ctx.beginPath(); ctx.ellipse(340, 222, 36, 16, 0.6, 0, TAU); }, '#3a2414', { lw: 3 });
    // torso in the belted tunic, leaning forward over the bull
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-90, -260); ctx.bezierCurveTo(-40, -290, 30, -280, 50, -230); ctx.bezierCurveTo(60, -180, 60, -130, 40, -90); ctx.lineTo(-60, -80); ctx.bezierCurveTo(-90, -140, -110, -210, -90, -260); ctx.closePath(); }, hgrad(ctx, -110, 60, [[0, '#e8803a'], [1, '#a84a1c']]), { lw: 4 });
    ctx.fillStyle = '#e0aa4c'; ctx.fillRect(-70, -122, 112, 12);
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-64, -84); ctx.lineTo(44, -94); ctx.bezierCurveTo(60, -60, 50, -40, 30, -30); ctx.lineTo(-70, -30); ctx.closePath(); }, '#c8602a', { lw: 4 });
    // left arm reaching forward to grip the bull's nostrils; right arm driving the dagger into the neck
    limb(ctx, [[-70, -240], [-200, -200], [-330, -190]], 34, 24, '#c8602a');
    inked(ctx, () => { ctx.beginPath(); ctx.ellipse(-344, -190, 20, 17, 0, 0, TAU); }, '#e8b890', { lw: 3 });
    limb(ctx, [[0, -230], [-60, -150], [-150, -70]], 34, 24, '#d8703a');
    inked(ctx, () => { ctx.beginPath(); ctx.ellipse(-158, -64, 20, 17, 0, 0, TAU); }, '#e8b890', { lw: 3 });
    ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-160, -60); ctx.lineTo(-196, -10); ctx.stroke(); ctx.strokeStyle = '#dfe4ea'; ctx.lineWidth = 7; ctx.stroke();
    ctx.fillStyle = 'rgba(190,20,30,0.85)'; ellipse(ctx, -200, -4, 10, 14); ctx.fill();
    // head turned back over the shoulder toward Sol's messenger; Phrygian cap
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-60, -260); ctx.lineTo(-40, -300); ctx.lineTo(-10, -296); ctx.lineTo(-20, -256); ctx.closePath(); }, '#e0b088', { lw: 3 });
    inked(ctx, () => { ctx.beginPath(); ctx.ellipse(-30, -330, 42, 48, 0.1, 0, TAU); }, hgrad(ctx, -72, 12, [[0, '#f6d8b4'], [1, '#c89068']]), { lw: 4 });
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-74, -330); ctx.bezierCurveTo(-90, -410, -20, -430, 24, -420); ctx.bezierCurveTo(60, -416, 80, -384, 60, -356); ctx.bezierCurveTo(46, -372, 26, -376, 18, -356); ctx.lineTo(12, -334); ctx.bezierCurveTo(-20, -352, -50, -352, -74, -330); ctx.closePath(); }, '#c01c26', { lw: 4 });
    ctx.fillStyle = '#3a2010'; ctx.beginPath(); ctx.moveTo(-72, -330); ctx.quadraticCurveTo(-80, -300, -62, -290); ctx.lineTo(-56, -330); ctx.closePath(); ctx.fill();
    ctx.fillStyle = INK; ellipse(ctx, -50, -334, 5, 6); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-60, -352); ctx.lineTo(-40, -356); ctx.moveTo(-58, -302); ctx.quadraticCurveTo(-48, -298, -40, -304); ctx.stroke();
    // torch-bearers Cautes (torch up, dawn) and Cautopates (torch down, dusk), legs crossed
    [[-380, 1], [380, -1]].forEach(([tx, up]) => {
        limb(ctx, [[tx - 10, 150], [tx + 14, 220], [tx - 4, 286]], 30, 18, '#24346e'); limb(ctx, [[tx + 10, 150], [tx - 14, 220], [tx + 6, 286]], 30, 18, '#2c3e80');
        inked(ctx, () => { ctx.beginPath(); ctx.moveTo(tx - 34, 170); ctx.lineTo(tx - 28, 70); ctx.lineTo(tx + 28, 70); ctx.lineTo(tx + 34, 170); ctx.closePath(); }, '#c8602a', { lw: 3 });
        inked(ctx, () => { ctx.beginPath(); ctx.moveTo(tx - 30, 72); ctx.bezierCurveTo(tx - 50, 120, tx - 40, 160, tx - 46, 190); ctx.lineTo(tx - 26, 170); ctx.closePath(); }, '#b01c24', { lw: 2.5 });
        inked(ctx, () => { ctx.beginPath(); ctx.ellipse(tx, 40, 26, 30, 0, 0, TAU); }, '#ecc49a', { lw: 3 });
        inked(ctx, () => { ctx.beginPath(); ctx.moveTo(tx - 28, 38); ctx.bezierCurveTo(tx - 30, -6, tx + 10, -16, tx + 28, 4); ctx.bezierCurveTo(tx + 20, 10, tx + 18, 20, tx + 26, 32); ctx.closePath(); }, '#b01c24', { lw: 3 });
        ctx.fillStyle = INK; ellipse(ctx, tx - 8, 42, 3.5, 4); ctx.fill(); ellipse(ctx, tx + 10, 42, 3.5, 4); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(tx + 26, 110 + up * 30); ctx.lineTo(tx + 26, 110 - up * 90); ctx.stroke(); ctx.strokeStyle = '#6a4a24'; ctx.lineWidth = 8; ctx.stroke();
        limb(ctx, [[tx + 20, 80], [tx + 30, 110]], 20, 16, '#c8602a');
        ctx.save(); ctx.translate(tx + 26, 110 - up * 90); if (up < 0) ctx.scale(1, -1); flame(ctx, 0, 0, 24, 54, t, 1, tx > 0 ? 3 : 4); ctx.restore();
    });
    ctx.restore();
}

// ---------------------------------------------------------------- SHOT M5: the curtain opens (bars 18-19)
const M5 = { a: SB(18), b: SB(20) };
shot(M5.a, M5.b, (ctx, lt, t) => {
    const pull = SB(18) + BEAT * 1.0, open = easeInOut(span(t, pull, pull + 0.9), 3);
    const stop = ST(19, 12);
    const snuff = [0, 1, 2, 3, 4, 5].map(i => { const r = EVT('roll').filter(e => e >= stop - 0.01); const e = r[Math.min(r.length - 1, i + 1)]; return e ? span(t, e, e + 0.1) : 0; });
    const dark = easeIn(span(t, stop, M5.b), 2);
    // camera: from the hall towards the niche, then close on the relief in bar 19
    const z = lerp(1.35, 2.3, easeInOut(span(t, SB(18) + 0.4, SB(19) + 0.4), 3)) + span(t, SB(19), M5.b) * 0.15;
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-VP.x, -(VP.y + 50 - 120 * span(t, SB(18), SB(19))));
    mithraeum(ctx, t, { niche: curtainNiche(open, t), torchK: 1 - dark * 0.8, lightK: 1 });
    torchesHall(ctx, t, 1, snuff);
    glow(ctx, VP.x, VP.y - 90, 600 * open, '#ffd8a0', 0.4 * open * (1 - dark));
    // the Pater pulls the curtain aside
    const PP = persona(1400, { idleStyle: 0 });  // the Father of the community
    fig(ctx, C2.pater, tt => { const p = idle(tt, PP, { x: VP.x - 260 + 60 * open, y: VP.y + 210, s: 0.42, light: NIGHT, lookAt: 0.8 }); p.armR = arm(lerp(100, 220, open), lerp(-100, -40, open), 1); p.handR = H_GRIP; p.armL = arm(-90, 120, -1); p.handL = { ...H_GRIP, prop: 'staff' }; return p; }, t);
    ctx.restore();
    // the worshippers' faces in the foreground, lit by the revealed image
    const awe = span(t, pull + 0.3, pull + 1.0);
    [[180, 0, 0.6], [900, 1, -0.6]].forEach(([x, i, la]) => { const P = persona(1410 + i); fig(ctx, [GAIUS, INIS[4]][i], tt => { const p = idle(tt, P, { x, y: 2760, s: 1.45, light: { ...NIGHT, x: -la, k: 0.6 + awe * 0.5 }, lookAt: la * 0.4 }); p.browOut = awe * 0.8; p.lidL = p.lidR = 1 + awe * 0.15; p.mouthOpen = awe * 0.25; p.pitch = -0.2 * awe; p.yaw = la * 0.5; return p; }, t); });
    grade(ctx, '#000', dark * 0.9, 'source-over');
    vignette(ctx, 0.7);
});
