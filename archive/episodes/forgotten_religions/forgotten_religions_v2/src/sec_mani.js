// ============================================================================
// MANI (bars 20-27, 37.5-52.5 s). Story: Shirin, a young Hearer, brings melons to a courtyard where Mani teaches
// from his painted book. His teaching opens into a painted vision (framed as "in his teaching"): Darkness invades
// the Light, sparks of Light fall and are trapped in matter. Back in the world: light hidden in fruit, trees and
// people; the Elect eat fruit to free it; the faith spreads along the Silk Road to China, lasts a thousand years, and fades.
// ============================================================================
'use strict';
const DUSK = { x: -0.6, warm: '#ffc88a', rim: '#ffe0b0', k: 1, cool: '#1a1030' };
const SHIRIN = { name: 'Shirin', costume: 'hearer', male: false, h: 0.94, hat: 'veil', hatCol: '#c8a24a', hair: 'wavy', hairCol: '#1e140e', cloth: '#2e5a7a', trim: '#e8c060', palla: '#d9c8a8',
    face: { w: 0.94, jaw: 0.15, chin: 0.95, cheek: 1.1, eye: 1.18, eyeSp: 1.0, tilt: 0.12, lid: 0.15, brow: 0.75, arch: 1.25, nose: 0.95, noseW: 0.95, hook: 0.2, mouthW: 0.95, lip: 1.15, age: 0.05, freckle: 0, skin: '#d8a882', iris: '#3a2a1c' } };
const SP_ = persona(2001, { energy: 0.8, blink: 2.6, smile: 0.4, idleStyle: 0, expr: 'joy' });
const MANI = C2.mani, MNP = persona(2002, { energy: 0.6, blink: 3.6, idleStyle: 0 });
const HEAR = crowdOf('hearer', 16, 61), ELECT = crowdOf('elect', 8, 71);

// ---------------------------------------------------------------- Persian courtyard
function courtyard(ctx, t, o = {}) {
    skyGrad(ctx, [[0, '#3a4a8a'], [0.45, '#e0a878'], [0.7, '#f4c890'], [1, '#e8a060']], -300, 1300);
    clouds(ctx, t, { y0: 0, h: 400, col: '#ffe8d0', shade: '#c08a7a', a: 0.35, seed: 12 });
    birds(ctx, t, { y0: 120, n: 5, seed: 14, speed: 50, col: 'rgba(30,20,40,0.7)' });
    // iwan: a great pointed arch with blue tile frame
    ctx.save(); ctx.translate(540, 1350);
    ctx.fillStyle = '#d8b890'; ctx.fillRect(-620, -1100, 1240, 1100);
    ctx.fillStyle = '#1e4a7a'; ctx.beginPath(); ctx.moveTo(-380, 0); ctx.lineTo(-380, -620); ctx.quadraticCurveTo(-380, -900, 0, -1000); ctx.quadraticCurveTo(380, -900, 380, -620); ctx.lineTo(380, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = vgrad(ctx, -940, 0, [[0, '#2a1a20'], [1, '#5a3a2a']]); ctx.beginPath(); ctx.moveTo(-320, 0); ctx.lineTo(-320, -600); ctx.quadraticCurveTo(-320, -840, 0, -930); ctx.quadraticCurveTo(320, -840, 320, -600); ctx.lineTo(320, 0); ctx.closePath(); ctx.fill();
    // muqarnas hint inside the arch
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6 + r; i++) { const x = -250 + (i + 0.5) * 500 / (6 + r), y = -880 + r * 70; ctx.fillStyle = r % 2 ? '#6a4a3a' : '#7a5a44'; archPath(ctx, x, y + 50, 500 / (6 + r) - 6, 60); ctx.fill(); }
    // tile pattern on the frame
    for (let i = 0; i < 30; i++) { const a = i / 29; const x = lerp(-350, 350, a); const y = -620 - Math.sin(a * Math.PI) * 340; ctx.fillStyle = i % 2 ? '#e8c060' : '#f2f0e0'; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-9, -9, 18, 18); ctx.restore(); }
    for (let i = 0; i < 14; i++) { [-350, 350].forEach(x => { ctx.fillStyle = i % 2 ? '#e8c060' : '#f2f0e0'; ctx.save(); ctx.translate(x, -40 - i * 42); ctx.rotate(Math.PI / 4); ctx.fillRect(-9, -9, 18, 18); ctx.restore(); }); }
    // side arcades
    [-1, 1].forEach(sd => { for (let i = 0; i < 2; i++) { const x = sd * (470 + i * 0); ctx.fillStyle = '#3a2a2a'; archPath(ctx, x, -60, 140, 380); ctx.fill(); ctx.strokeStyle = '#1e4a7a'; ctx.lineWidth = 10; archPath(ctx, x, -60, 150, 386); ctx.stroke(); } });
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-620, -1100, 1240, 1100);
    ctx.restore();
    // hanging lamps in the iwan
    for (let i = 0; i < 3; i++) { const x = 400 + i * 140, y = 700 + (i % 2) * 60 + Math.sin(t * 1.2 + i) * 4; ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 420); ctx.lineTo(x, y); ctx.stroke(); ctx.fillStyle = '#d8a040'; ellipse(ctx, x, y + 14, 16, 18); ctx.fill(); glow(ctx, x, y + 14, 140, '#ffb860', 0.5); }
    // floor of the courtyard with a pool
    ctx.fillStyle = vgrad(ctx, 1350, 2000, [[0, '#c8a47a'], [1, '#6a4a38']]); ctx.fillRect(-500, 1350, 2100, 700);
    for (let i = 0; i < 9; i++) { ctx.strokeStyle = 'rgba(80,50,30,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-500, 1350 + i * i * 9); ctx.lineTo(1600, 1350 + i * i * 9); ctx.stroke(); }
    // a pomegranate tree in a planter (left)
    ctx.fillStyle = '#5a3a1e'; ctx.fillRect(40, 1000, 22, 380);
    for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? '#3a5a2a' : '#4a6e32'; ellipse(ctx, 50 + Math.cos(i * 1.3) * 120, 960 + Math.sin(i * 2.1) * 80, 70, 50); ctx.fill(); }
    for (let i = 0; i < 7; i++) { const fx = 50 + Math.cos(i * 2.3) * 110, fy = 960 + Math.sin(i * 1.7) * 70; ctx.fillStyle = '#b02a2a'; ellipse(ctx, fx, fy, 13, 13); ctx.fill(); if (o.fruitGlow) glow(ctx, fx, fy, 60, '#fff2b0', o.fruitGlow * (0.6 + 0.4 * Math.sin(t * 4 + i))); }
    inkRect(ctx, -10, 1340, 120, 50, '#1e4a7a', 2.4);
}
// Mani's painted book (the Ardahang / "Picture Book"), open
function paintedBook(ctx, x, y, s, t, glowK = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (glowK > 0) glow(ctx, 0, -30, 420, '#ffe8a0', 0.7 * glowK);
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-180, -10); ctx.quadraticCurveTo(-90, -30, 0, 0); ctx.quadraticCurveTo(90, -30, 180, -10); ctx.lineTo(180, 110); ctx.quadraticCurveTo(90, 90, 0, 120); ctx.quadraticCurveTo(-90, 90, -180, 110); ctx.closePath(); }, '#efe2c2', { lw: 3 });
    // miniature paintings: gold frame, small figures in red/blue, a tree
    [[-160, -4], [20, 6]].forEach(([px, py], k) => { ctx.fillStyle = k ? '#1e3a7a' : '#8a1e2a'; ctx.fillRect(px, py + 14, 140, 70); ctx.strokeStyle = '#e0aa4c'; ctx.lineWidth = 4; ctx.strokeRect(px, py + 14, 140, 70);
        ctx.fillStyle = '#f2e6c8'; for (let i = 0; i < 3; i++) { ellipse(ctx, px + 30 + i * 40, py + 40, 8, 9); ctx.fill(); ctx.fillRect(px + 23 + i * 40, py + 48, 14, 30); } });
    ctx.restore();
}

// ---------------------------------------------------------------- SHOT N1: the courtyard (bars 20-21)
const N1 = { a: SB(20), b: SB(22) };
shot(N1.a, N1.b, (ctx, lt, t) => {
    const raise = SB(21);
    const cam = { x: 0, y: lerp(60, 0, easeOut(lt / 1.5, 2)), z: 1.02 + lt * 0.012 };
    const bookGlow = span(t, raise, raise + 0.6) * (0.7 + 0.3 * decayFrom('bellacc', t, 0.3));
    layer(ctx, cam, 0.5, () => courtyard(ctx, t));
    layer(ctx, cam, 1, () => {
        // Mani on a low dais at the centre, teaching with the book; at bar 21 he lifts it and it glows
        inkRect(ctx, 300, 1380, 480, 60, '#a8805a', 2.6); ctx.fillStyle = '#8a1e2a'; ctx.fillRect(320, 1384, 440, 20);
        shadowEll(ctx, 540, 1390, 140, 0.4);
        fig(ctx, MANI, tt => {
            const p = idle(tt, MNP, { x: 540, y: 1390, s: 0.88, light: DUSK, lookAt: Math.sin(tt * 0.6) * 0.6 });
            const lift = span(tt, raise, raise + 0.5);
            p.armL = arm(-60, lerp(40, -120, lift), -1); p.handL = { ...H_GRIP, prop: 'book' };
            const gest = Math.sin(tt * 2.3) * (1 - lift);
            p.armR = arm(lerp(110 + gest * 30, 150, lift), lerp(-20 + gest * 40, -260, lift), 1); p.handR = lift > 0.5 ? H_OPEN : (gest > 0.3 ? H_POINT : H_OPEN);
            p.mouthOpen = (1 - lift) * Math.max(0, Math.sin(tt * 9)) * 0.35 + lift * 0.3; p.browOut = lift * 0.6; p.pitch = -lift * 0.15;
            return p; }, t);
        glow(ctx, 470, lerp(1050, 930, span(t, raise, raise + 0.5)), 360, '#ffe8a0', 0.8 * bookGlow);
        // listeners: Hearers in colour on both sides, two Elect in white near Mani
        const L = [[120, 1560, 0.62, 0], [300, 1610, 0.68, 1], [790, 1600, 0.66, 2], [960, 1550, 0.6, 3], [200, 1450, 0.5, 4], [880, 1450, 0.5, 5]];
        L.forEach(([x, y, s, i]) => { const P = persona(2010 + i), ch = i >= 4 ? ELECT[i - 4] : HEAR[i * 2];
            fig(ctx, ch, tt => { const p = idle(tt, P, { x, y, s, light: DUSK, lookAt: x < 540 ? 0.7 : -0.7 });
                const re = react(tt, raise, P, 0.4); const nod = accent('kick', tt - P.lag, { decay: 0.15 }) * 0.08 * (1 - re);
                p.pitch = nod - re * 0.2; p.browOut = re * 0.8; p.mouthOpen = re * (i % 2 ? 0.45 : 0.2); p.lean = (x < 540 ? 1 : -1) * re * 0.06;
                if (i === 1 || i === 2) { p.armR = arm(x < 540 ? 40 : 100, lerp(150, 0, re), 1); p.handR = H_OPEN; }
                if (i === 4 || i === 5) { p.pray = re > 0.5; }
                return p; }, t); });
        // Shirin arrives with her basket of melons (from the left), sets it down and listens
        const arr = N1.a + 1.6;
        const SX = tt => lerp(-200, 380, easeOut(span(tt, N1.a, arr), 1.6));
        shadowEll(ctx, SX(t), 1800, 150, 0.4);
        fig(ctx, SHIRIN, tt => {
            const p = tt < arr ? walker(tt, SP_, { X: SX, y: 1800, s: 0.98, light: DUSK, t0: N1.a, step: 0.45 }) : idle(tt, SP_, { x: SX(arr), y: 1800, s: 0.98, light: DUSK, lookAt: 0.6 });
            const set = span(tt, arr, arr + 0.4);
            p.armL = arm(-90, lerp(-120, 140, set), -1); p.handL = set < 0.6 ? { ...H_GRIP } : H_REL;
            const re = react(tt, raise, SP_, 0.35); p.browOut = re; p.mouthOpen = re * 0.4; p.lidL = p.lidR = 1 + re * 0.15; if (re > 0) { p.armR = arm(-10, lerp(150, 20, re), 1); p.handR = H_OPEN; }
            return p; }, t);
        // the basket: on her head, then on the ground
        const set = span(t, arr, arr + 0.4);
        const bx = lerp(SX(t) - 40, SX(arr) - 120, set), by = lerp(1800 - 0.98 * 820, 1800, easeIn(set, 2));
        basket(ctx, bx, by, 130, 70, '#e8d060', 21);
    });
    vignette(ctx, 0.4);
});
title(N1.a + 0.1, N1.a + 1.75, 'MANICHAEISM', 'PERSIA · 3RD CENTURY AD', { y: 300 });

// ---------------------------------------------------------------- the vision: Light vs Darkness (painted, framed as his teaching)
function darkness(ctx, t, reach, seed = 3) {     // roiling black smoke with ember edges rising from below
    for (let i = 0; i < 26; i++) {
        const r = rngFrom(seed + i); const bx = r() * W, sp = 0.3 + r() * 0.5;
        const y = H + 200 - reach * (700 + r() * 600) + Math.sin(t * sp * 3 + i) * 40;
        const rr = 160 + r() * 220;
        const g = ctx.createRadialGradient(bx, y, 0, bx, y, rr); g.addColorStop(0, 'rgba(6,2,10,0.95)'); g.addColorStop(0.7, 'rgba(14,4,18,0.8)'); g.addColorStop(1, 'rgba(14,4,18,0)');
        ctx.fillStyle = g; ctx.fillRect(bx - rr, y - rr, rr * 2, rr * 2);
    }
    // tendrils reaching up
    for (let k = 0; k < 7; k++) {
        const x0 = 80 + k * 150, len = reach * (500 + hash(k) * 600);
        ctx.strokeStyle = '#08040c'; ctx.lineWidth = 46 - k % 3 * 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, H + 50);
        for (let j = 1; j <= 12; j++) { const u = j / 12; ctx.lineTo(x0 + Math.sin(u * 5 + t * 2 + k) * 80 * u, H + 50 - len * u); }
        ctx.stroke(); ctx.strokeStyle = 'rgba(200,40,60,0.35)'; ctx.lineWidth = 4; ctx.stroke();
    }
}
function lightRealm(ctx, t, k, y0 = 0) {        // radiant gold realm above: luminous trees and a palace of light
    ctx.fillStyle = vgrad(ctx, y0, y0 + 1100, [[0, '#fffbe8'], [0.4, '#ffe8a0'], [1, 'rgba(255,200,100,0)']]); ctx.fillRect(0, y0, W, 1100);
    godRays(ctx, 540, y0 + 200, 18, 1200, t, '#fff2c0', 0.25 * k, TAU, t * 0.05, 4);
    for (let i = 0; i < 5; i++) { const x = 100 + i * 220, y = y0 + 620 - Math.abs(i - 2) * 30;
        ctx.fillStyle = 'rgba(255,240,200,0.9)'; ctx.fillRect(x - 8, y - 160, 16, 160); for (let j = 0; j < 5; j++) { ctx.fillStyle = 'rgba(255,250,220,0.9)'; ellipse(ctx, x + Math.cos(j * 1.3) * 50, y - 190 + Math.sin(j * 2) * 30, 50, 34); ctx.fill(); } glow(ctx, x, y - 180, 180, '#fff0b0', 0.5); }
    // palace of light: domes
    ctx.fillStyle = 'rgba(255,250,230,0.95)'; [[540, 320, 120], [380, 380, 70], [700, 380, 70]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y0 + y, r, Math.PI, 0); ctx.fill(); ctx.fillRect(x - r, y0 + y, r * 2, 120); });
}
function sparks(ctx, t, n, t0, o = {}) {       // particles of light: burst from the clash point, then fall into the world
    const r = rngFrom(o.seed || 9);
    for (let i = 0; i < n; i++) {
        const a = r() * TAU, sp = 300 + r() * 900, life = t - t0 - r() * 0.15;
        if (life < 0) continue;
        const fall = o.freeze ? Math.min(life, o.freeze) : life;
        const x = (o.x ?? 540) + Math.cos(a) * sp * (1 - Math.exp(-fall * 2.2)) / 2.2;
        const y = (o.y ?? 900) + Math.sin(a) * sp * (1 - Math.exp(-fall * 2.2)) / 2.2 + 260 * fall * fall * (o.g ?? 1);
        const tw = 0.6 + 0.4 * Math.sin(t * 9 + i);
        glow(ctx, x, y, 26 + r() * 30, '#fff2b0', 0.8 * tw);
    }
}
function bookFrame(ctx, k) {    // gold manuscript border marking the vision as a painting from Mani's book
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = '#e0aa4c'; ctx.lineWidth = 16; ctx.strokeRect(30, 30, W - 60, H - 60); ctx.lineWidth = 4; ctx.strokeRect(56, 56, W - 112, H - 112);
    for (let i = 0; i < 20; i++) { ctx.fillStyle = i % 2 ? '#8a1e2a' : '#1e3a7a'; ctx.fillRect(40 + i * (W - 80) / 20, 36, (W - 80) / 40, 12); ctx.fillRect(40 + i * (W - 80) / 20, H - 48, (W - 80) / 40, 12); }
    ctx.restore();
}
const N2 = { a: SB(22), b: SB(24) };
shot(N2.a, N2.b, (ctx, lt, t) => {
    const clash = SB(22) + BEAT * 2, burst = SB(23), stop = ST(23, 12);
    const zoomIn = easeInOut(span(t, N2.a, N2.a + 0.6), 3);
    fill(ctx, '#0a0612');
    // the page fills the screen: we enter the painting
    ctx.save(); const z = lerp(0.45, 1, zoomIn); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    ctx.fillStyle = '#1a0e2a'; ctx.fillRect(0, 0, W, H);
    const reach = easeInOut(span(t, N2.a + 0.2, clash), 2) * (1 - 0.3 * span(t, burst, burst + 0.4));
    const lk = 1 - 0.5 * span(t, clash, burst) + decayFrom('bellacc', t, 0.3) * 0.3;
    lightRealm(ctx, t, lk, -200 + reach * 120);
    darkness(ctx, t, reach);
    // the First Man, a warrior of Light, descends to fight the Darkness; on bar 23 he is engulfed and shatters
    if (t < burst + 0.05) {
        const dz = easeOut(span(t, N2.a + 0.3, clash), 2), hy = lerp(300, 1020, dz);
        const PM = persona(2200, { energy: 1.2 });
        glow(ctx, 540, hy - 260, 520, '#fff2c0', 0.7);
        fig(ctx, C2.gaius, tt => { const p = dancer(tt, PM, { move: 'pump', x: 540, y: hy, s: 0.9 }); p.sil = '#fff8e4'; p.armL = arm(-150, -200, -1); p.armR = arm(170, -60 - 80 * decayFrom('call', tt, 0.2), 1); p.handR = { ...H_GRIP, prop: 'staff' }; return p; }, t);
        // dark claws closing round him
        const grab = span(t, clash, burst);
        for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.45, base = [540 + Math.cos(a + Math.PI) * 700, 1900];
            ctx.strokeStyle = '#06020a'; ctx.lineWidth = 60 - k * 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(base[0], base[1]);
            ctx.quadraticCurveTo(lerp(base[0], 540, 0.4), 1500 - grab * 200, lerp(base[0], 540 + (k - 2.5) * 60, 0.4 + grab * 0.55), lerp(1700, hy - 200, 0.3 + grab * 0.7)); ctx.stroke();
            ctx.strokeStyle = 'rgba(220,50,70,0.5)'; ctx.lineWidth = 5; ctx.stroke(); }
    }
    // the clash line: Light pushes back on every call
    const hit = decayFrom('call', t, 0.25);
    if (t > clash - 0.1) { glow(ctx, 540, 900, 500 + hit * 300, '#fff6d0', 0.6 + hit * 0.4); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + t; ctx.strokeStyle = `rgba(255,250,220,${0.5 * hit})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(540, 900); ctx.lineTo(540 + Math.cos(a) * 400 * hit, 900 + Math.sin(a) * 300 * hit); ctx.stroke(); } }
    // bar 23: the Light shatters into sparks that fall into the world; stop-time on the roll
    if (t > burst) {
        flash(ctx, (1 - span(t, burst, burst + 0.2)) * 0.8);
        // the world forming below: mountains, rivers in dark matter
        ctx.fillStyle = 'rgba(30,20,40,0.95)'; ctx.beginPath(); ctx.moveTo(0, H); for (let i = 0; i <= 12; i++) ctx.lineTo(i * W / 12, 1500 - Math.abs(Math.sin(i * 1.7)) * 240 * span(t, burst, burst + 0.8)); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
        sparks(ctx, t, 90, burst, { x: 540, y: 900, freeze: stop - burst + (t > stop ? (t - stop) * 0.1 : 0) > 0 && t > stop ? stop - burst + (t - stop) * 0.1 : undefined, g: 1.3 });
    }
    ctx.restore();
    bookFrame(ctx, zoomIn);
    ctx.save(); ctx.globalAlpha = zoomIn; ctx.fillStyle = '#e0aa4c'; ctx.font = '700 30px Cinzel'; ctx.textAlign = 'center'; ctx.fillText('— AS MANI TAUGHT —', W / 2, 110); ctx.restore();
    vignette(ctx, 0.5);
});

// ---------------------------------------------------------------- SHOT N3: light hidden in the world; the Elect free it (bars 24-25)
const N3 = { a: SB(24), b: SB(26) };
shot(N3.a, N3.b, (ctx, lt, t) => {
    const crash = decayFrom('crash', t, 0.3), elect = SB(25);
    const reveal = easeOut(span(t, N3.a, N3.a + 0.4), 2);
    const cam = { x: lerp(-120, 120, easeInOut(span(t, N3.a, N3.b), 2)), y: 0, z: 1.08 };
    layer(ctx, cam, 0.5, () => courtyard(ctx, t, { fruitGlow: reveal }));
    grade(ctx, '#20103a', 0.35 * reveal, 'multiply');          // the world dims so the hidden light shows
    layer(ctx, cam, 1, () => {
        // Shirin holds up a melon: it glows from within; a faint light in her chest too
        const P = SP_;
        fig(ctx, SHIRIN, tt => { const p = idle(tt, P, { x: 300, y: 1880, s: 1.15, light: DUSK, lookAt: 0.5 }); const up = span(tt, N3.a, N3.a + 0.4);
            p.armR = arm(80, lerp(60, -140, up), 1); p.handR = { ...H_GRIP, prop: 'melon' }; p.melonGlow = reveal * (0.7 + 0.3 * decayFrom('bell', tt, 0.25)); p.browOut = 0.6; p.smile = 0.4; p.mouthOpen = 0.2; return p; }, t);
        glow(ctx, 300, 1880 - 1.15 * 560, 150 * reveal, '#fff2b0', 0.45 * reveal * (0.7 + 0.3 * Math.sin(t * 3)));
        // at bar 25 two Elect in white receive the fruit and eat; the freed light rises out of them towards the moon
        const ek = span(t, elect, elect + 0.4);
        [[700, 1820, 0], [920, 1780, 1]].forEach(([x, y, i]) => { const PE = persona(2050 + i);
            fig(ctx, ELECT[i + 2], tt => { const p = idle(tt, PE, { x, y, s: 1.0, light: DUSK, lookAt: -0.5 });
                const bite = Math.max(0, Math.sin((tt - elect) * 5 + i)) * span(tt, elect, elect + 0.3);
                p.armR = arm(40, lerp(80, -120, ek * (0.6 + 0.4 * bite)), 1); p.handR = { ...H_GRIP, prop: 'melon' }; p.melonGlow = 0.5; p.mouthOpen = bite * 0.4; p.lidL = p.lidR = 0.6; p.smile = 0.3; return p; }, t);
            // light rising from them
            if (t > elect) for (let k = 0; k < 14; k++) { const u = ((t - elect) * 0.6 + k / 14) % 1; const yy = y - 500 - u * 1200, xx = x + Math.sin(u * 7 + k) * 60; glow(ctx, xx, yy, 30, '#fff2b0', 0.8 * (1 - u) * ek); }
        });
    });
    // the moon as a vessel filling with light (in Mani's teaching the moon carries freed light to the sun)
    const mk = span(t, elect, N3.b);
    if (mk > 0) { glow(ctx, 860, 260, 260, '#fff6d0', 0.4 + mk * 0.5); ctx.fillStyle = '#f6f0d8'; ellipse(ctx, 860, 260, 70, 70); ctx.fill(); ctx.fillStyle = 'rgba(40,40,80,0.9)'; ellipse(ctx, 860 + 70 * mk + 20, 250, 64, 64); ctx.fill(); }
    flash(ctx, crash * 0.4, '255,240,200');
    vignette(ctx, 0.45);
});

// ---------------------------------------------------------------- SHOT N4: the Silk Road, the map, the temple in China (bars 26-27)
function camel(ctx, x, y, s, t, seed = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const step = t * 4 + seed, lg = (k) => Math.sin(step + k * Math.PI) * 18;
    ctx.fillStyle = '#7a5434'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    [[-90, 0], [-60, 1], [70, 1], [100, 0]].forEach(([lx, k]) => { ctx.beginPath(); ctx.moveTo(lx - 10, -170); ctx.lineTo(lx + lg(k) - 6, 0); ctx.lineTo(lx + lg(k) + 10, 0); ctx.lineTo(lx + 12, -170); ctx.closePath(); ctx.fill(); ctx.stroke(); });
    const body = () => { ctx.beginPath(); ctx.moveTo(-130, -170); ctx.bezierCurveTo(-140, -230, -90, -250, -50, -300); ctx.bezierCurveTo(-20, -330, 10, -300, 20, -260); ctx.bezierCurveTo(40, -320, 90, -320, 110, -260); ctx.bezierCurveTo(130, -220, 140, -180, 130, -160); ctx.closePath(); };
    inked(ctx, body, hgrad(ctx, -140, 140, [[0, '#a87a4a'], [1, '#5a3a20']]), { lw: 3 });
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(120, -200); ctx.bezierCurveTo(170, -230, 180, -300, 200, -330); ctx.bezierCurveTo(220, -350, 260, -340, 262, -320); ctx.bezierCurveTo(250, -300, 220, -310, 210, -290); ctx.bezierCurveTo(200, -240, 170, -190, 130, -170); ctx.closePath(); }, '#9a6a3a', { lw: 3 });
    ctx.fillStyle = INK; ellipse(ctx, 236, -330, 4, 4); ctx.fill();
    // saddle bags & rug
    ctx.fillStyle = '#8a1e2a'; ctx.fillRect(-60, -300, 140, 60); ctx.fillStyle = '#1e3a7a'; ctx.fillRect(-50, -290, 120, 10); ctx.fillStyle = '#c8a24a'; ellipse(ctx, -70, -230, 40, 50); ctx.fill(); ctx.stroke();
    ctx.restore();
}
function eurasiaMap(ctx, t, k, x0, y0, w, h) {     // parchment map: the faith travels from Persia west to Roman Africa and east to China
    ctx.save(); ctx.globalAlpha = k;
    const pg = ctx.createRadialGradient(x0 + w / 2, y0 + h / 2, 50, x0 + w / 2, y0 + h / 2, w * 0.75); pg.addColorStop(0, '#f0dfb4'); pg.addColorStop(1, '#c8a670');
    ctx.fillStyle = pg; ctx.fillRect(x0, y0, w, h); ctx.strokeStyle = '#7a4a1e'; ctx.lineWidth = 8; ctx.strokeRect(x0 + 12, y0 + 12, w - 24, h - 24);
    ctx.lineWidth = 2; ctx.strokeRect(x0 + 24, y0 + 24, w - 48, h - 48);
    const P = (u, v) => [x0 + u * w, y0 + v * h];
    const blob = (pts, fillC, strokeC) => { ctx.beginPath(); pts.forEach((q, i) => { const [x, y] = P(q[0], q[1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fillStyle = fillC; ctx.fill(); if (strokeC) { ctx.strokeStyle = strokeC; ctx.lineWidth = 3; ctx.stroke(); } };
    const SEA = '#9ab8bc', SHORE = '#5a7a80';
    blob([[0.03, 0.46], [0.12, 0.41], [0.2, 0.45], [0.27, 0.42], [0.31, 0.47], [0.25, 0.53], [0.15, 0.55], [0.05, 0.53]], SEA, SHORE);   // Mediterranean
    blob([[0.33, 0.27], [0.37, 0.24], [0.39, 0.33], [0.35, 0.37]], SEA, SHORE);                                                            // Caspian
    blob([[0.38, 0.6], [0.44, 0.58], [0.47, 0.68], [0.4, 0.7]], SEA, SHORE);                                                              // Persian Gulf
    blob([[0.9, 0.3], [0.99, 0.25], [0.99, 0.9], [0.86, 0.85], [0.88, 0.62], [0.85, 0.5]], SEA, SHORE);                                   // the eastern sea
    // mountains (little ink triangles)
    ctx.strokeStyle = '#8a6a40'; ctx.lineWidth = 3;
    [[0.5, 0.3], [0.54, 0.33], [0.58, 0.29], [0.62, 0.55], [0.66, 0.58], [0.7, 0.54], [0.46, 0.5]].forEach(([u, v]) => { const [x, y] = P(u, v); ctx.beginPath(); ctx.moveTo(x - 18, y + 12); ctx.lineTo(x, y - 14); ctx.lineTo(x + 18, y + 12); ctx.stroke(); });
    // regions
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const region = (nm, u, v, d) => { const kk = easeOut(span(t, d, d + 0.18), 2); if (kk <= 0) return; const [x, y] = P(u, v); ctx.globalAlpha = k * kk; ctx.font = '700 54px Cinzel'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(240,223,180,0.9)'; ctx.strokeText(nm, x, y); ctx.fillStyle = '#6a1a1a'; ctx.fillText(nm, x, y); ctx.globalAlpha = k; };
    // the route grows out of Persia: west to Roman Africa, east to China
    const west = [[0.4, 0.55], [0.32, 0.5], [0.24, 0.57], [0.14, 0.6], [0.09, 0.62]];
    const east = [[0.4, 0.55], [0.5, 0.42], [0.62, 0.42], [0.72, 0.46], [0.8, 0.47], [0.84, 0.56]];
    const grow = (pts, u) => { const segs = pts.length - 1, f = clamp(u) * segs; ctx.beginPath(); let last = P(...pts[0]); ctx.moveTo(...last);
        for (let i = 0; i < segs; i++) { const kk = clamp(f - i); if (kk <= 0) break; const A = P(...pts[i]), B = P(...pts[i + 1]); last = [lerp(A[0], B[0], kk), lerp(A[1], B[1], kk)]; ctx.lineTo(...last); } ctx.stroke(); return last; };
    ctx.strokeStyle = '#8a1e2a'; ctx.lineWidth = 7; ctx.setLineDash([18, 10]); ctx.lineCap = 'round';
    const uw = easeInOut(span(t, 0.12, 0.6), 2), ue = easeInOut(span(t, 0.12, 0.85), 2);
    const hw = grow(west, uw), he = grow(east, ue); ctx.setLineDash([]);
    [hw, he].forEach(([x, y]) => { glow(ctx, x, y, 90, '#ffd060', 0.9); ctx.fillStyle = '#fff4c0'; ellipse(ctx, x, y, 10, 10); ctx.fill(); });
    const dot = (u, v, nm, d) => { const kk = easeOut(span(t, d, d + 0.12), 2); if (kk <= 0) return; const [x, y] = P(u, v); glow(ctx, x, y, 80, '#ffd060', 0.8 * kk); ctx.fillStyle = '#8a1e2a'; ellipse(ctx, x, y, 11, 11); ctx.fill();
        if (nm) { ctx.globalAlpha = k * kk; ctx.font = '700 28px Inter'; ctx.fillStyle = '#3a2010'; ctx.fillText(nm, x, y + 34); ctx.globalAlpha = k; } };
    dot(0.4, 0.55, '', 0); dot(0.09, 0.62, '', 0.6); dot(0.84, 0.56, '', 0.85);
    region('PERSIA', 0.42, 0.78, 0.0);
    region('AFRICA', 0.15, 0.74, 0.55);
    region('CHINA', 0.75, 0.66, 0.8);
    ctx.restore();
}
function chineseTemple(ctx, t, lightK) {      // Cao'an, Fujian: the last Manichaean temple, Mani honoured as "Buddha of Light"
    skyGrad(ctx, [[0, '#0a1430'], [0.6, '#3a2a5a'], [1, '#a05a4a']], -200, 1400);
    stars(ctx, t, 1, 3, 120, [0, 0, W, 900]);
    ctx.fillStyle = '#f4ecd8'; ellipse(ctx, 830, 330, 54, 54); ctx.fill(); glow(ctx, 830, 330, 380, '#c8c0ff', 0.35);
    // misty karst peaks of Fujian, three layers fading into the dusk
    [['#4a3a6a', 700, 0.5], ['#33294e', 820, 0.7], ['#241c3a', 940, 0.9]].forEach(([c, base, k], j) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-100, base + 300);
        for (let i = 0; i <= 8; i++) { const x = -100 + i * 170 + j * 60, h = 180 + hash(i * 3 + j * 11) * 260 * k; ctx.quadraticCurveTo(x + 40, base - h, x + 85, base - h + 20); ctx.quadraticCurveTo(x + 130, base - h * 0.3, x + 170, base + 40); }
        ctx.lineTo(1300, base + 300); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(200,170,220,0.12)'; ctx.fillRect(-100, base, 1400, 80); });
    // hills
    ctx.fillStyle = '#1a1a30'; ctx.beginPath(); ctx.moveTo(-100, 1300); ctx.quadraticCurveTo(250, 900, 600, 1150); ctx.quadraticCurveTo(900, 950, 1200, 1250); ctx.lineTo(1200, 1500); ctx.lineTo(-100, 1500); ctx.closePath(); ctx.fill();
    // temple: stone hall with sweeping roof
    ctx.fillStyle = '#6a5a52'; ctx.fillRect(220, 1050, 640, 450);
    ctx.fillStyle = '#2a1a1a'; ctx.beginPath(); ctx.moveTo(140, 1060); ctx.quadraticCurveTo(540, 1000, 940, 1060); ctx.quadraticCurveTo(980, 1030, 1000, 990); ctx.quadraticCurveTo(840, 1000, 760, 900); ctx.lineTo(320, 900); ctx.quadraticCurveTo(240, 1000, 80, 990); ctx.quadraticCurveTo(100, 1030, 140, 1060); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c8902a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(320, 900); ctx.lineTo(760, 900); ctx.stroke();
    // open doorway with the statue of Mani as the Buddha of Light (seated, halo)
    ctx.fillStyle = '#120a0a'; ctx.fillRect(420, 1170, 240, 330);
    glow(ctx, 540, 1320, 260, '#ffd890', 0.6 * lightK);
    ctx.save(); ctx.globalAlpha = 0.95; ctx.fillStyle = col(mix('#2a2a2a', '#c8a870', lightK)); ellipse(ctx, 540, 1255, 26, 30); ctx.fill(); ctx.beginPath(); ctx.moveTo(490, 1460); ctx.quadraticCurveTo(480, 1300, 540, 1290); ctx.quadraticCurveTo(600, 1300, 590, 1460); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(mix('#2a2a2a', '#ffe8a0', lightK)); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(540, 1260, 56, 0, TAU); ctx.stroke(); ctx.restore();
    // lanterns
    for (let i = 0; i < 4; i++) { const x = 260 + i * 190, y = 1110 + Math.sin(t * 1.5 + i) * 4; ctx.fillStyle = '#c0282a'; ellipse(ctx, x, y, 22, 28); ctx.fill(); glow(ctx, x, y, 110, '#ff8a5a', 0.6 * lightK); }
    ctx.fillStyle = '#3a2a22'; ctx.fillRect(-100, 1500, 1300, 500);
    // stone steps up to the hall
    for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#4a3a30' : '#56463a'; ctx.fillRect(380 - i * 30, 1500 + i * 26, 320 + i * 60, 26); }
    // two believers keep the lamps: an Elect in white bows at the threshold, a hearer climbs the steps carrying an oil lamp
    const PE = persona(2600, { idleStyle: 1 }), PH = persona(2601);
    fig(ctx, ELECT[0], tt => { const p = idle(tt, PE, { x: 330, y: 1540, s: 0.34, light: DUSK, lookAt: 1, calm: true }); p.kneel = 1; p.lean = 0.35 + Math.sin(tt * 1.2) * 0.05; p.pitch = 0.4; p.armL = arm(-20, -120, -1); p.armR = arm(20, -120, 1); p.handL = p.handR = H_OPEN; p.lidL = p.lidR = 0.2; return p; }, t);
    fig(ctx, HEAR[3], tt => { const p = idle(tt, PH, { x: 760, y: 1570, s: 0.36, light: DUSK, lookAt: -1, calm: true }); p.armR = arm(-30, -40, 1); p.handR = H_CUP; p.yaw = -0.5; return p; }, t);
    flame(ctx, 745, 1345, 8 * lightK, 20 * lightK, t, 1, 61); glow(ctx, 745, 1350, 140, '#ffb060', 0.5 * lightK);
    // a gnarled pine on the left edge, its needles in soft tufted clumps catching the moonlight
    ctx.save(); ctx.translate(-30, 1800); ctx.fillStyle = '#120e1c'; ctx.strokeStyle = '#120e1c'; ctx.lineWidth = 26; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(60, -500, 30, -900); ctx.stroke(); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(40, -620); ctx.quadraticCurveTo(140, -680, 200, -760); ctx.stroke(); ctx.beginPath(); ctx.moveTo(34, -860); ctx.quadraticCurveTo(110, -920, 170, -1010); ctx.stroke();
    [[200, -770, 90], [170, -1020, 80], [40, -930, 100], [110, -700, 70]].forEach(([x, y, r], k) => { for (let j = 0; j < 7; j++) { const a = j / 7 * TAU; ctx.fillStyle = j % 2 ? '#1a1628' : '#141020'; ellipse(ctx, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.25, r * 0.5, r * 0.22); ctx.fill(); }
        ctx.fillStyle = 'rgba(160,150,210,0.18)'; ellipse(ctx, x + 10, y - r * 0.18, r * 0.7, r * 0.1); ctx.fill(); });
    ctx.restore();
}
const N4 = { a: SB(26), b: SB(28) };
shot(N4.a, N4.b, (ctx, lt, t) => {
    const mapA = SB(26) + BEAT * 1.5, mapB = SB(27) + BEAT, stop = ST(27, 12);
    if (t < mapA) {          // caravan at dusk, a scribe copying a book in the foreground
        const cx = lt * 140;
        layer(ctx, { x: cx, y: 0, z: 1 }, 0.1, () => { skyGrad(ctx, [[0, '#3a2a6a'], [0.5, '#e08a5a'], [1, '#f2c070']], -200, 1500); glow(ctx, 700, 1000, 700, '#ffd090', 0.5); });
        layer(ctx, { x: cx, y: 0, z: 1 }, 0.4, () => { ctx.fillStyle = '#c88a5a'; ctx.beginPath(); ctx.moveTo(-400, 1300); for (let i = 0; i <= 10; i++) ctx.lineTo(-400 + i * 260, 1180 - Math.sin(i * 1.3) * 80); ctx.lineTo(2400, 1600); ctx.lineTo(-400, 1600); ctx.closePath(); ctx.fill(); });
        layer(ctx, { x: cx, y: 0, z: 1 }, 1, () => {
            ctx.fillStyle = vgrad(ctx, 1350, 2000, [[0, '#d8a06a'], [1, '#8a5a3a']]); ctx.fillRect(-600, 1350, 3000, 700);
            for (let i = 0; i < 3; i++) camel(ctx, 200 + i * 380 + lt * 190, 1560 + i * 10, 0.95 - i * 0.05, t, i);
            for (let i = 0; i < 2; i++) { const P = persona(2100 + i); const X = u => 60 + i * 380 + (u - N4.a) * 190; fig(ctx, HEAR[8 + i * 3], u => walker(u, P, { X, y: 1580, s: 0.62, light: DUSK, t0: N4.a, step: 0.47 }), t); }
        });
        // foreground: a scribe's hands copying an illuminated page
        ctx.save(); ctx.translate(0, 0);
        ctx.fillStyle = '#3a2014'; ctx.fillRect(0, 1600, W, 400);
        ctx.fillStyle = '#efe2c2'; poly(ctx, [[160, 1660], [920, 1640], [960, 1900], [120, 1920]]); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#8a1e2a'; ctx.fillRect(220, 1690, 220, 120); ctx.strokeStyle = '#e0aa4c'; ctx.lineWidth = 5; ctx.strokeRect(220, 1690, 220, 120);
        const wr = span(t, N4.a, mapA); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 3; for (let l = 0; l < 6; l++) { const len = clamp(wr * 6 - l) * 380; ctx.beginPath(); ctx.moveTo(480, 1700 + l * 30); ctx.lineTo(480 + len, 1700 + l * 30); ctx.stroke(); }
        const px = 480 + (clamp(wr * 6 - Math.floor(wr * 6)) * 380), py = 1700 + Math.min(5, Math.floor(wr * 6)) * 30;
        ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 120, py - 200); ctx.stroke();
        ctx.fillStyle = '#c89670'; ellipse(ctx, px + 40, py - 50, 46, 30); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.restore();
    } else if (t < mapB) {   // the brief map
        fill(ctx, '#1a1008');
        const k = easeOut(span(t, mapA, mapA + 0.2), 2);
        ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(lerp(0.9, 1, k), lerp(0.9, 1, k)); ctx.translate(-W / 2, -H / 2);
        eurasiaMap(ctx, (t - mapA) / (mapB - mapA), k, 24, 470, 1032, 900);
        ctx.restore();
    } else {                // the temple in China, lights going out on the roll
        const out = span(t, stop, N4.b);
        const z = 1 + (t - mapB) * 0.06; ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
        chineseTemple(ctx, t, 1 - out);
        ctx.restore();
        grade(ctx, '#000', out * 0.85, 'source-over');
    }
    vignette(ctx, 0.5);
});
