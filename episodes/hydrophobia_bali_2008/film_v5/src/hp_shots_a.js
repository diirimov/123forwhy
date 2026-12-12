// ============================================================================
// PART A · 0 – 16.522 s : the glass (hook), Bali, the boat, the dog, the bite.
// Music: hook (suling + gangsa) with the drops answering at 1.739; BEAT IN on the gong at 2.609;
// reyong 6.087; kempur + kotekan + drips 9.565; angsel 12.391; bite on the kick+clap 14.348; riser 16.087.
// ============================================================================
'use strict';
const HL = {
    lamp: { x: -0.65, key: '#ffb870', amb: '#160a08', rim: '#ffd090', rimK: 0.7, k: 1.0 },
    lampR: { x: 0.65, key: '#ffb870', amb: '#160a08', rim: '#ffd090', rimK: 0.7, k: 1.0 },
    moon: { x: 0.6, key: '#9ab0e8', amb: '#060812', rim: '#b8ccff', rimK: 0.8, k: 0.7 },
    dusk: { x: 0.6, key: '#ffa070', amb: '#1c0e1c', rim: '#ffc090', rimK: 0.9, k: 0.95 },
    fever: { x: -0.5, key: '#ffcf80', amb: '#200c06', rim: '#ff9a50', rimK: 0.9, k: 1.0 },
    neon: { x: 0.2, key: '#dff4ec', amb: '#26302c', rim: '#f0fff8', rimK: 0.5, k: 0.85 },
    day: { x: 0.55, key: '#ffe8c0', amb: '#2a3028', rim: '#fff4d8', rimK: 0.7, k: 0.95 },
};
// the room behind the hook (warm, lamp left), soft and dark
function hookRoom(ctx, t, c, blur = 0) {
    setRoom(ctx, t, c, { lampX: 160, lampY: 1250, winX: 820, winY: 520 });
}

// ---------------------------------------------------------------- 0.000 – 0.870  ECU: the glass shakes in his hand
shot(0, 0.87, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 40, z: 1.02 }], [0.87, { x: 10, y: 0, z: 1.14 }]], tl, t, { drift: 3 });
    hookRoom(ctx, t, c);
    hpBlurAll(ctx, 10);
    // his face behind, out of focus (rack: the glass is sharp)
    L(ctx, c, 0.9, () => { face(ctx, 600, 470, 1.25, hpSick(0.3), { browIn: 0.9, browUp: 0.5, wide: 0.5, lookY: 0.6, lookX: -0.1, sweat: 0.7, blink: 0 }, HL.lamp, t); });
    hpBlurAll(ctx, 6);
    // the hand and the glass, sharp; tremor spikes on every melody note (E E F)
    const tr = tremor(t, 1.4 + 2.5 * pulses(evsIn('melody', t - 1, t + 0.05), t, 0.12), 5);
    L(ctx, c, 1.0, () => {
        const gx = 560 + tr.x * 2, gy = 1160 + tr.y * 2;
        ctx.save(); ctx.translate(gx, gy); ctx.rotate(tr.r * 3); ctx.translate(-gx, -gy);
        hpGripHand(ctx, gx, gy - 160, 300, 1.25, HP.made.skin, HL.lamp, 'back');
        hpGlass(ctx, gx, gy, 300, 480, { level: 0.72, t, tremble: 1 + 3 * pulses(evsIn('melody', t - 1, t + 0.05), t, 0.1), lx: -1 });
        // rings on the surface for each note
        for (const e of evsIn('melody', t - 1.2, t + 0.01)) hpRipple(ctx, gx, gy - 480 * 0.72 + 10, t, e.t, 110, 0.2, 2, 0.6, '255,240,220', 0.6);
        hpGripHand(ctx, gx, gy - 160, 300, 1.25, HP.made.skin, HL.lamp, 'front', { wiggle: [Math.sin(t * 40) * 0.3, Math.sin(t * 37 + 1) * 0.3, Math.sin(t * 43 + 2) * 0.3, 0] });
        ctx.restore();
    });
    hpCutFlash(ctx, tl, '255,230,200', 0.0);
}, { post: { grade: 'rgba(120,60,20,0.16)', vig: 0.9 } });

// ---------------------------------------------------------------- 0.870 – 1.739  he lifts it to his lips (the tritone leap F→B)
shot(0.87, 1.739, (ctx, tl, t) => {
    const u = easeInOut(span(t, 0.87, 1.6), 2);
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [0.87, { x: 40, y: -30, z: 1.16 }]], tl, t, { drift: 3 });
    hookRoom(ctx, t, c); hpBlurAll(ctx, 8);
    const P = hpSick(0.3), tr = tremor(t, 1.5, 7);
    L(ctx, c, 1.0, () => {
        const ex = { yaw: 0.36, browIn: 0.95, browUp: 0.55, wide: 0.6 * u, lookX: 0.5, lookY: 0.4 - 0.3 * u, sweat: 0.8, jaw: 0.08 * u, pitch: -0.15 * u, flare: 0.5 * u, breath: Math.sin(t * 9) * 0.4 };
        face(ctx, 470 + tr.x, 700 + tr.y, 1.35, P, ex, HL.lamp, t);
        // the glass rises from below frame to the lips
        const gx = lerp(840, 690, u) + tr.x * 2, gy = lerp(1900, 1110, u) + tr.y * 2, tilt = -0.25 * u;
        ctx.save(); ctx.translate(gx, gy); ctx.rotate(tilt + tr.r * 3); ctx.translate(-gx, -gy);
        hpGripHand(ctx, gx, gy - 140, 240, 1.15, P.skin, HL.lamp, 'back', { flip: true, armRot: -0.5 });
        hpGlass(ctx, gx, gy, 240, 380, { level: 0.7, t, tilt: -tilt, tremble: 2, lx: -1 });
        hpGripHand(ctx, gx, gy - 140, 240, 1.15, P.skin, HL.lamp, 'front', { flip: true, armRot: -0.5 });
        ctx.restore();
    });
}, { post: { grade: 'rgba(120,60,20,0.16)', vig: 0.9 } });

// ---------------------------------------------------------------- 1.739 – 2.609  SPASM: the throat locks on the drops' answer; the water spills; push to the eyes on the fill
shot(1.739, 2.609, (ctx, tl, t) => {
    const sp = pulses([1.739, 1.848, 1.956], t, 0.18, 0.02), hold = span(t, 1.739, 1.8);
    const push = easeIn(span(t, 2.065, 2.609), 2), fill = pulses(evsIn('kendang_fill', 2.1, 2.6), t, 0.06);
    const c = { x: 60 * push, y: -140 * push, z: (1.1 + push * 1.3) * (1 + 0.03 * fill + 0.02 * sp), r: 0 };
    const sh = shake(t, 10 * sp + 4 * fill, 9, 14); c.x += sh.x; c.y += sh.y;
    hookRoom(ctx, t, c); hpBlurAll(ctx, 8);
    const P = hpSick(0.35);
    L(ctx, c, 1.0, () => {
        const ex = { yaw: 0.3, browIn: 1, browUp: 0.8, wide: 0.9, open: 1.25, lookX: 0.2, lookY: -0.2, sweat: 1, jaw: 0.25 + 0.3 * sp, press: 0, pitch: -0.7 * hold - 0.4 * sp, flare: 0.4, shoulders: 0.6 * sp + 0.3, spasm: clamp(0.6 + sp), swallow: sp, roll: -0.06 * sp };
        face(ctx, 470, 700, 1.35, P, ex, HL.lamp, t);
        // the glass jerks away; water leaves the lip in three throws (one per drop)
        const gx = 700 + 60 * hold, gy = 1150 + 40 * hold, tilt = 0.5 * hold + 0.15 * sp;
        ctx.save(); ctx.translate(gx, gy); ctx.rotate(tilt); ctx.translate(-gx, -gy);
        hpGripHand(ctx, gx, gy - 140, 240, 1.15, P.skin, HL.lamp, 'back', { flip: true, armRot: -0.5 });
        hpGlass(ctx, gx, gy, 240, 380, { level: 0.6 - 0.25 * span(t, 1.74, 2.4), t, tilt: -tilt, slosh: 1.2, lx: -1 });
        hpGripHand(ctx, gx, gy - 140, 240, 1.15, P.skin, HL.lamp, 'front', { flip: true, armRot: -0.5 });
        ctx.restore();
        // V3: no water blob at his mouth: on each drop a few clear drops leave the far rim of the glass
        [1.739, 1.848, 1.956].forEach((te, i) => { if (t < te) return; const u = t - te; for (let k = 0; k < 4; k++) { const vx = 260 + 140 * hash(te * 31 + k), vy = -700 - 300 * hash(te * 17 + k);
            hpDrop(ctx, gx + 70 + vx * u, gy - 330 + vy * u + 2600 * u * u, 9 - k, 1, clamp(1 - u / 0.7) * 0.9); } });
    });
    // big foreground drops in the lens on the answer notes
    [1.739, 1.848, 1.956].forEach((te, i) => { const a = clamp(1 - (t - te) / 0.6); if (t >= te) hpDrop(ctx, [130, 960, 880][i], [300, 260, 1500][i] + (t - te) * 900, 34 - i * 6, 1.4, a * 0.85); });   // V3: kept off his face
    impactBloom(ctx, t, 1.739, '#ffe0c0', 0.25, 0.25);
}, { post: { grade: 'rgba(120,50,20,0.18)', vig: 1.0 } });

// ---------------------------------------------------------------- 2.609 – 3.478  GONG: his eyes, wide with terror; a drop runs down his cheek
shot(2.609, 3.478, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [0.87, { x: 0, y: 0, z: 1.09 }]], tl, t, { drift: 2, kick: 0.012, punch: 0.05 });
    fill(ctx, '#140906');
    const P = hpSick(0.4), tr = tremor(t, 2.2, 3);
    L(ctx, c, 1.0, () => {
        const ex = { browIn: 1, browUp: 1, wide: 1, open: 1.3, lookX: 0.15 * Math.sin(t * 14), lookY: 0.1, sweat: 1, jaw: 0.35, pitch: -0.1, flare: 0.3, tear: 0.4, spasm: 0.8 + 0.2 * decayFrom('kick', t, 0.1) };
        face(ctx, 540 + tr.x, 640 + tr.y, 2.7, P, ex, HL.lamp, t);
        // a bead of water rolling from the eye corner, gathering on the kicks
        const d = clamp((t - 2.609) / 0.85); hpDrop(ctx, 690 + tr.x, 760 + d * 260 + tr.y, 16, 0.4, 0.9);
    });
    impactBloom(ctx, t, 2.609, '#ffd0a0', 0.45, 0.4);
}, { post: { grade: 'rgba(130,40,20,0.2)', vig: 1.0 } });

// ---------------------------------------------------------------- 3.478 – 4.348  the glass hits the floor (kick): a crown of water, shards
shot(3.478, 4.348, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 0, z: 1.12 }], [0.87, { x: 0, y: 30, z: 1.0 }]], tl, t, { drift: 3, kick: 0.01 });
    setRoom(ctx, t, { x: c.x, y: c.y + 500, z: c.z, r: 0 }, { lampX: 200, lampY: 1300, table: true });
    L(ctx, c, 1.0, () => {
        // floor plane close to the lens; his bare feet step back on the kicks
        ctx.fillStyle = vgr(ctx, 1000, 1920, [[0, '#4a2c16'], [1, '#1a0e06']]); ctx.fillRect(-300, 1050, W + 600, 1000);
        ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 4; for (let k = 0; k < 10; k++) { ctx.beginPath(); ctx.moveTo(-200 + k * 160, 1050); ctx.lineTo(-700 + k * 280, 1920); ctx.stroke(); }
        const back = easeOut(span(t, 3.478, 3.9), 2);
        for (const [fx2, d] of [[340, 0], [770, 0.21]]) { const b2 = easeOut(span(t, 3.478 + d, 3.9 + d), 3); hpLeg(ctx, fx2 - 80 * b2, 1180 - 90 * b2, 0.75 - 0.08 * b2, HP.made.skin, t, { dir: fx2 < 540 ? -1 : 1, sarong: '#3a2a4a' }); }
        // the glass: falls in the first frames, breaks on 3.478
        const gx = 540, gy = 1420;
        hpSplash(ctx, gx, gy, t, 3.478, 2.6, 7, { n: 30, power: 1.2, dur: 0.85 });
        hpRipple(ctx, gx, gy, t, 3.478, 420, 0.18, 4, 0.8, '255,235,210', 1.2);
        hpPuddle(ctx, gx, gy + 30, 380 * easeOut(span(t, 3.478, 4.2), 2) + 1, 70 * easeOut(span(t, 3.478, 4.2), 2) + 1, t, [], { c0: 'rgba(255,190,130,0.35)', c1: 'rgba(60,30,20,0.5)' });
        const r = rngFrom(4);
        for (let k = 0; k < 14; k++) { const a = r() * Math.PI, sp2 = 300 + r() * 600, u = clamp(t - 3.478, 0, 0.5); const px = gx + Math.cos(a) * sp2 * u * (r() < 0.5 ? -1 : 1), py = gy - Math.sin(a) * 200 * u + 900 * u * u * 2; ctx.save(); ctx.translate(px, Math.min(py, gy + 60 * r())); ctx.rotate(r() * 6 + u * 10); ctx.fillStyle = 'rgba(220,240,255,0.6)'; ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(12, 8); ctx.lineTo(-10, 10); ctx.closePath(); ctx.fill(); ctx.restore(); }
    });
    impactBloom(ctx, t, 3.478, '#fff0e0', 0.3, 0.2);
}, { post: { grade: 'rgba(120,60,20,0.16)', vig: 0.95 } });

// ---------------------------------------------------------------- 4.348 – 6.087  BALI: crane down from Agung to the temple gate (dusk, fog)
shot(4.348, 6.087, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: -520, z: 1.05 }], [1.739, { x: 0, y: 40, z: 1.0 }, (u) => easeInOut(u, 2)]], tl, t, { drift: 4 });
    setVillage(ctx, t, c, {});
    hpCutFlash(ctx, tl, '255,200,160', 0.3);
}, { post: { grade: 'rgba(150,60,80,0.14)', vig: 0.8 } });

// ---------------------------------------------------------------- 6.087 – 7.826  the procession past the wall; Made among them (reyong stabs light the lamps)
shot(6.087, 7.826, (ctx, tl, t) => {
    const c = hpCam([[0, { x: -60, y: 0, z: 1.0 }], [1.739, { x: 60, y: 0, z: 1.04 }]], tl, t, { drift: 3 });
    L(ctx, c, 0.1, () => hpSky(ctx, t, 'dusk', { sun: [880, 700, 50], y0: -300, y1: 1000, clouds: 7, seed: 5 }));
    L(ctx, c, 0.3, () => { hpAgung(ctx, 300, 900, 0.7, '#2a1a3a'); hpTreeLine(ctx, -400, 1500, 960, 90, '#1c1024', 9); hpMeru(ctx, 820, 990, 0.6, 9, { c: '#150a16', rim: 'rgba(255,150,110,0.7)' }); });
    L(ctx, c, 0.6, () => {
        hpWall(ctx, -500, 1600, 1180, 300, { shade: 'rgba(40,14,24,0.55)', step: 220, scale: 1.6 });
        // shrine lamps along the wall light one by one on the reyong stabs
        evsIn('reyong', 6.0, 7.9).forEach((e, i) => { const x = -60 + i * 260; const on = t >= e.t ? 0.6 + 0.4 * Math.exp(-(t - e.t) / 0.2) : 0; ctx.fillStyle = '#1a1014'; ctx.fillRect(x - 26, 830, 52, 52); if (on) { glow(ctx, x, 860, 180, '#ff9a40', 0.6 * on * lampFlick(t + i)); ctx.fillStyle = '#ffd080'; ellipse(ctx, x, 860, 8, 11); ctx.fill(); } });
        // V4: the wall gets carved paras-stone bands, moss at its foot and two small shrines with offerings and incense
        ctx.fillStyle = '#6a5a4e'; ctx.fillRect(-500, 1170, W + 1000, 18); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-500, 1186, W + 1000, 4);
        ctx.fillStyle = '#5e5046'; ctx.fillRect(-500, 1010, W + 1000, 26); ctx.strokeStyle = 'rgba(30,14,12,0.6)'; ctx.lineWidth = 2;
        for (let x = -480; x < W + 500; x += 36) { ctx.beginPath(); ctx.arc(x, 1023, 9, 0, TAU); ctx.stroke(); }
        ctx.fillStyle = 'rgba(40,64,32,0.45)'; for (let x = -480; x < W + 500; x += 22) { const h = 14 + 22 * hash(x * 0.13); ellipse(ctx, x, 1172, 16, h * 0.5); ctx.fill(); }
        hpShrine(ctx, 330, 1170, 0.55, t, { rim: 'rgba(255,150,110,0.6)', lit: 0.7 * lampFlick(t), seed: 4 }); hpShrine(ctx, 1010, 1170, 0.5, t, { rim: 'rgba(255,150,110,0.6)', poleng: true, seed: 6 });
        hpPenjor(ctx, 120, 1220, 0.9, t, 3, { c: '#140c0a' }); hpPenjor(ctx, 930, 1220, 0.9, t, 4, { c: '#140c0a', dir: -1 });
        ctx.fillStyle = vgr(ctx, 1180, 1920, [[0, '#3a2224'], [1, '#160a0c']]); ctx.fillRect(-500, 1180, W + 1000, 800);
        // stone paving in perspective, petals and offerings on the ground
        ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2; for (let k = 1; k < 8; k++) { const y = 1190 + 740 * (k / 8) ** 1.7; ctx.beginPath(); ctx.moveTo(-500, y); ctx.lineTo(W + 500, y); ctx.stroke(); }
        for (let k = -12; k <= 12; k++) { ctx.beginPath(); ctx.moveTo(540 + k * 90, 1190); ctx.lineTo(540 + k * 260, 1940); ctx.stroke(); }
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 880, 1200, 10, 700, [[0, 'rgba(255,140,80,0.22)'], [1, 'rgba(255,140,80,0)']]); ctx.fillRect(-500, 1180, W + 1000, 800); ctx.restore();
        hp4Petals(ctx, -100, 1180, 1200, 1900, 26, 9, true, 0.6);
        hp4Offering(ctx, 760, 1240, 0.5, t, 3); hp4Offering(ctx, -20, 1300, 0.62, t, 5);
    });
    // villagers walking left to right, feet on the beat; women with offering baskets on their heads
    L(ctx, c, 0.85, () => hpCrowd(ctx, t, 6, 1330, 430, -100, 1180, 7, { walk: true, fig: { lit: '#ffb070' } }));
    L(ctx, c, 1.0, () => {
        const ph = (t - 6.087) / BEAT;         // one step per beat
        // V5: they walk toward us (grow and come down the frame a little) instead of sliding sideways while facing us
        const ap = (t - 6.087) / 1.739;
        hpVillager(ctx, 470 + ap * 30, 1760 + ap * 40, 820 * (1 + 0.06 * ap), t, { male: true, top: '#e6dcc6', sarong: '#3a2a4a', udeng: '#e8e2d2', walk: ph, lit: '#ffb070', pattern: true, saput: '#e0c890', look: 0.2 });
        hpVillager(ctx, 160 + ap * 20, 1820 + ap * 46, 760 * (1 + 0.07 * ap), t, { male: false, top: '#e8eef2', sarong: '#6a2a3a', basket: true, walk: ph + 0.5, lit: '#ffb070', pattern: true });
    });
    L(ctx, c, 1.3, () => { hpBanana(ctx, 1120, 2050, 1.2, t, 6, '#07050a', { rim: 'rgba(255,140,100,0.35)' }); hp4Fireflies(ctx, t, -100, 1180, 700, 1150, 10, 7); });
}, { post: { grade: 'rgba(150,60,80,0.14)', vig: 0.85 } });

// ---------------------------------------------------------------- 7.826 – 9.565  the boats come in at sunset (the virus arrives)
shot(7.826, 9.565, (ctx, tl, t) => {
    const u = span(t, 7.826, 9.565);
    const c = hpCam([[0, { x: 0, y: -60, z: 1.0 }], [1.739, { x: 0, y: 40, z: 1.12 }]], tl, t, { drift: 2, kick: 0.002 });
    setBeach(ctx, t, c, { boats: [{ x: 210, y: 1030, s: 0.22, dir: 1 }, { x: 860, y: 1010, s: 0.16, dir: -1 }, { x: lerp(620, 560, u), y: lerp(1160, 1330, u), s: lerp(0.45, 0.75, u), dir: -1 }] });
    hpCutFlash(ctx, tl, '255,190,140', 0.3);
}, { post: { grade: 'rgba(160,60,60,0.14)', vig: 0.8 } });

// ---------------------------------------------------------------- 9.565 – 11.304  KEMPUR: the bow grounds; a dog leaps onto the sand and shakes off the sea (droplets on the drips)
shot(9.565, 11.304, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 60, y: 120, z: 1.18 }], [1.739, { x: -40, y: 120, z: 1.26 }]], tl, t, { drift: 3, impact: 0.02 });
    setBeach(ctx, t, c, { sunX: 380, boats: [{ x: 840, y: 1420, s: 0.95, dir: -1 }, { x: 160, y: 1040, s: 0.2, dir: 1 }], fg: false });
    L(ctx, c, 0.8, () => {
        // the dog: out of the boat in an arc (10.0), lands on the kick (10.435), trots, shakes on the drips (11.0–11.3)
        const jump = span(t, 9.9, 10.435), land = t >= 10.435, run = Math.max(0, t - 10.435);
        let dx, dy, opt;
        if (!land) { dx = lerp(800, 600, jump); dy = 1500 - Math.sin(jump * Math.PI) * 220 - (1 - jump) * 60; opt = { phase: 0.25, moving: 0, crouch: 0, lunge: 0.6 * Math.sin(jump * Math.PI), head: -0.1 }; }
        else { dx = 600 - run * 220; dy = 1560; opt = { phase: run / (BEAT * 2), moving: 1, head: 0.1 }; }
        const shake2 = clamp((t - 10.95) / 0.35) * (t < 11.3 ? 1 : 0);
        ctx.save(); if (shake2 > 0) { ctx.translate(dx, dy - 150); ctx.rotate(Math.sin(t * 60) * 0.05 * shake2); ctx.translate(-dx, -(dy - 150)); }
        hpDog(ctx, dx, dy, 0.55, t, Object.assign({ dir: -1, sil: '#0e070c', tail: 0.6 }, opt));
        ctx.restore();
        // drops thrown off the coat on each drip
        for (const e of evsIn('drip', 10.4, t + 0.01)) { const r = rngFrom(Math.floor(e.t * 1000)); for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.6, v = 300 + r() * 300, uu = t - e.t; if (uu > 0.6) continue; hpDrop(ctx, dx - 40 + Math.cos(a) * v * uu - (t - e.t) * 100, dy - 200 + Math.sin(a) * v * uu + 900 * uu * uu, 5 + r() * 4, 0.5, 1 - uu / 0.6, '#ffd0a0'); } }
        // the wet paw prints appear behind it on the kicks
        evsIn('kick', 10.43, t + 0.01).forEach((e, i) => { const px = 600 - (e.t - 10.435) * 220 + 40; ctx.fillStyle = 'rgba(20,8,14,0.5)'; ellipse(ctx, px + (i % 2) * 30, 1575 + (i % 2) * 14, 16, 7); ctx.fill(); });
    });
    impactBloom(ctx, t, 9.565, '#ffb080', 0.25, 0.3);
}, { post: { grade: 'rgba(160,60,60,0.14)', vig: 0.85 } });

// ---------------------------------------------------------------- 11.304 – 13.043  night: the dog comes down the lane; ANGSEL — it stops and turns its head to us
shot(11.304, 13.043, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 100, z: 1.0 }], [1.739, { x: 0, y: 140, z: 1.1 }]], tl, t, { drift: 3, impact: 0.04 });
    setLane(ctx, t, c);
    L(ctx, c, 1.0, () => {
        const stop = t >= 12.391, u = span(t, 11.304, 12.391), snap = pulses([12.391, 12.717], t, 0.12, 0.02);
        const y = lerp(1300, 1640, easeOut(u, 1.2)), s = lerp(0.42, 0.7, easeOut(u, 1.2));
        hpDog(ctx, 560 - (1 - u) * 60, y, s, t, { dir: 1, phase: stop ? 0.3 : (t - 11.304) / (BEAT * 2), moving: stop ? 0 : 1, head: stop ? -0.15 : 0.25, snarl: stop ? clamp((t - 12.391) / 0.15) : 0, jaw: stop ? 0.15 : 0, ears: stop ? 1 : 0.6, hackles: stop ? 1 : 0.3, drool: 0.7, eye: stop ? 0.6 : 0.2, rim: '#a8c0ff', tail: stop ? 0.3 : 0.7 });
        if (stop) hpDogHeadSide; // (head snaps are carried by the camera punch below)
    });
    const sn = pulses([12.391, 12.717], t, 0.1, 0.02); if (sn > 0) { const sh = shake(t, 10 * sn, 5, 20); ctx.translate(0, 0); }
}, { post: { grade: 'rgba(40,60,140,0.2)', vig: 0.95 } });

// ---------------------------------------------------------------- 13.043 – 14.130  Made walks home with the water bucket; the dog in the foreground, watching
shot(13.043, 14.13, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 160, z: 1.06 }], [1.087, { x: 30, y: 160, z: 1.16 }]], tl, t, { drift: 3 });
    setLane(ctx, t, c);
    L(ctx, c, 1.0, () => {
        const ph = (t - 13.043) / BEAT;
        hpVillager(ctx, 640 - (t - 13.043) * 12, 1560 + (t - 13.043) * 30, 640 * (1 + 0.05 * (t - 13.043)), t, { male: true, top: '#e6dcc6', sarong: '#3a2a4a', udeng: '#e8e2d2', walk: ph, lit: '#b8ccff', pattern: true, saput: '#e0c890', bucket: true, dir: -1, look: -0.2 });
    });
    // the dog's head and shoulders, dark, low in the foreground: the ears rise on the kicks
    L(ctx, c, 1.35, () => { hpDog(ctx, 200, 2150, 1.6, t, { dir: 1, phase: 0.3, moving: 0, head: -0.25, ears: 0.8 + 0.2 * decayFrom('kick', t, 0.15), snarl: 0.3 + 0.3 * decayFrom('clap', t, 0.2), sil: '#06060c', rim: '#8aa4ff' }); });
}, { post: { grade: 'rgba(40,60,140,0.2)', vig: 0.95 } });

// ---------------------------------------------------------------- 14.130 – 14.783  THE BITE (lunge on the kick 13.913+, jaws close on the clap 14.348)
shot(14.13, 14.783, (ctx, tl, t) => {
    const hit = 14.348, pre = span(t, 14.13, hit), post2 = Math.max(0, t - hit);
    const c = { x: 0, y: 0, z: 1.0 + 0.12 * easeIn(pre, 2) + 0.05 * Math.exp(-post2 / 0.15), r: 0 };
    const sh = shake(t, t > hit ? 26 * Math.exp(-post2 / 0.18) : 3, 12, 22); c.x += sh.x; c.y += sh.y; c.r = sh.r * 4;
    setLane(ctx, t, { x: c.x, y: c.y + 150, z: c.z * 1.15, r: c.r });
    hpBlurAll(ctx, 8);
    // V3: the whole dog in frame: it runs in from the left (paws on the kicks), lunges, and clamps on the calf on the clap
    L(ctx, c, 1.0, () => {
        const lx = 910 - 30 * clamp(post2 / 0.1), ly = 1500;
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ellipse(ctx, 560, 1510, 560, 46); ctx.fill();
        hpLeg(ctx, lx, ly, 1.4, HP.made.skin, t, { bite: hit, biteY: -262, blood: false, sarong: '#3a2a4a', hem: Math.sin(t * 20) * 10 });
        const tug = post2 > 0 ? Math.sin(post2 * 34) * 10 * Math.exp(-post2 / 0.25) : 0;
        const dx = lerp(-460, 428, easeOut(pre, 1.6)) + 15 * easeOut(clamp(post2 / 0.06), 2) - 10 * clamp(post2 / 0.2) + tug, dy = 1500;   // V4: the jaws close over the calf
        hpDog(ctx, dx, dy, 1.0, t, { dir: 1, phase: (t - 13.9) / (BEAT * 0.5), moving: t < hit ? 1 : 0.15, lunge: 0.4 + 0.6 * easeIn(pre, 2), head: 0.3, crouch: 0.25 + 0.2 * (post2 > 0 ? 1 : 0),
            jaw: t < hit ? 0.25 + 0.65 * pre : 0.2, snarl: 1, ears: 0.2, tail: 0.25, hackles: 1, drool: 0.7, eye: 0.8, rim: '#ff9a7a' });
        // V4: the far side of the calf hides the tip of the muzzle, so the jaws read as closed around the leg
        if (t >= hit) { const by = ly - 262 * 1.4; ctx.save(); ctx.beginPath(); ctx.rect(lx - 2, by - 120, 260, 240); ctx.clip();
            hpLeg(ctx, lx, ly, 1.4, HP.made.skin, t, { bite: hit, biteY: -262, blood: false, sarong: null, hem: 0 }); ctx.restore();
            ctx.strokeStyle = 'rgba(90,30,20,0.5)'; ctx.lineWidth = 3; for (const d of [-40, 40]) { ctx.beginPath(); ctx.moveTo(lx, by + d); ctx.quadraticCurveTo(lx + 18, by + d * 0.6, lx + 40, by + d * 0.9); ctx.stroke(); } }
    });
    if (t >= hit) { flash(ctx, 0.55 * Math.exp(-post2 / 0.06), '255,255,255'); flash(ctx, 0.35 * Math.exp(-post2 / 0.25), '200,20,20'); }
}, { post: { grade: 'rgba(120,20,30,0.22)', vig: 1.0 } });

// ---------------------------------------------------------------- 14.783 – 16.522  pain; he looks down at the two small wounds; the dog is gone
shot(14.783, 16.522, (ctx, tl, t) => {
    const look = easeInOut(span(t, 15.2, 15.9), 2), whip = span(t, 16.087, 16.522);
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.2, { x: 0, y: 40, z: 1.06 }]], tl, t, { drift: 3 });
    setLane(ctx, t, { x: c.x, y: c.y + 300, z: c.z * 1.4, r: 0 });
    hpBlurAll(ctx, 7);
    L(ctx, c, 1.0, () => {
        const tr = tremor(t, 0.6, 2), pain = Math.exp(-(t - 14.783) / 0.6);
        face(ctx, 540 + tr.x, 720 + tr.y, 1.3, Object.assign({}, HP.made, { udeng: '#e8e2d2' }), { browIn: 0.9, browUp: 0.3, squint: 0.6 * pain, jaw: 0.25 * pain, press: 0.5 * (1 - pain), lookY: 0.9 * look, lookX: -0.2 * look, pitch: 0.3 * look, wide: 0.3 * look, breath: Math.sin(t * 7) * 0.5, shoulders: 0.3 * pain }, HL.moon, t);
    });
    // inset of the wound (as he looks): the bite marks on the calf, his hand pressing them
    const ia = easeOut(span(t, 15.4, 15.75), 2) * (1 - whip);
    if (ia > 0.01) { ctx.save(); ctx.globalAlpha = ia; ctx.beginPath(); ctx.arc(820, 1180, 220, 0, TAU); ctx.clip(); ctx.fillStyle = '#0c0a14'; ctx.fillRect(560, 920, 520, 520);
        hpLeg(ctx, 860, 1900, 1.9, HP.made.skin, t, { bite: 0, blood: true, sarong: '#3a2a4a' }); ctx.restore();
        ctx.save(); ctx.globalAlpha = ia; ctx.strokeStyle = '#e8e2d2'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(820, 1180, 220, 0, TAU); ctx.stroke(); ctx.restore(); }
    if (whip > 0) { const c2 = pooled('wh', W, H), x = c2.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.drawImage(ctx.canvas, 0, 0); smear(ctx, c2, 0, -500 * easeIn(whip, 2), 8); }
}, { post: { grade: 'rgba(40,60,140,0.2)', vig: 0.95 } });
