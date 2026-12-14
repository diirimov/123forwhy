// ============================================================================
// SHOTS B — 20.57 to 41.14 s: cannons and tar fires, bloodletting, the hospital, the false recovery,
// the relapse, the doors slamming shut.
// ============================================================================
'use strict';
function bonfire(ctx, x, y, s, t, k = 1, seed = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillStyle = '#2a1a10'; for (let i = -2; i <= 2; i++) { ctx.save(); ctx.rotate(i * 0.35); rr(ctx, -12, -90, 24, 110, 8); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.restore();
    glow(ctx, x, y - 120 * s, 700 * s, '#ff8a30', 0.6 * k);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) {
        const ph = i * 1.7 + seed, hgt = (180 + 120 * Math.abs(fbm(t * 3 + i, seed))) * s * k, w = (40 + (i % 3) * 20) * s, ox = (i - 4) * 18 * s, sw = fbm(t * 4 + ph, seed) * 40 * s;
        ctx.fillStyle = ['rgba(255,120,40,0.55)', 'rgba(255,180,70,0.6)', 'rgba(255,240,180,0.7)'][i % 3];
        ctx.beginPath(); ctx.moveTo(x + ox - w / 2, y - 30 * s); ctx.quadraticCurveTo(x + ox - w * 0.6, y - hgt * 0.5, x + ox + sw, y - hgt); ctx.quadraticCurveTo(x + ox + w * 0.6, y - hgt * 0.5, x + ox + w / 2, y - 30 * s); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    smokeColumn(ctx, x, y - 260 * s, t, { seed, s: s * 1.8, a: 0.5, wind: 40, col: '#2a2420', speed: 0.18 });
    motes(ctx, t, 30, [x - 300 * s, y - 900 * s, 600 * s, 900 * s], { col: '#ffb050', a: 0.9, rise: 3, wind: 0.6, s: 1.4, seed });
}
// pillow face (top-down): the patient's face fills the frame
function pillowFace(ctx, t, o) {
    ctx.save(); ctx.translate(540, 820); ctx.scale(2.6, 2.6); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillStyle = lg(ctx, -200, -200, 200, 200, [[0, '#f2ece0'], [1, '#a8a090']]); rr(ctx, -230, -170, 460, 330, 90); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-200 + i * 70, -150); ctx.quadraticCurveTo(-180 + i * 70, 0, -210 + i * 70, 150); ctx.stroke(); } ctx.restore();
    const conv = o.convulse ? Math.sin(t * 38) * 4 * o.convulse : 0;
    ctx.save(); ctx.translate(540 + conv, 860); ctx.rotate((o.rot ?? -0.22) + Math.sin(t * 1.7) * 0.04); ctx.scale(6.2, 6.2); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.lineJoin = 'round';
    drawHead(ctx, o.ch || CAST.father, { turn: o.turn ?? -0.15, f: o.f, look: o.look || [0, 0], blink: o.blink || 0, sick: o.sick, sweat: o.sweat ?? 1, tears: o.tears || 0, t });
    ctx.restore();
    ctx.save(); ctx.translate(540, 1720); ctx.scale(2.4, 2.4); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillStyle = lg(ctx, 0, -120, 0, 120, [[0, o.sheet || '#e8e0cc'], [1, '#8a8270']]);
    ctx.beginPath(); ctx.moveTo(-300, -60 + conv * 0.5); ctx.quadraticCurveTo(0, -130 - Math.sin(t * 3) * 8, 300, -60); ctx.lineTo(300, 200); ctx.lineTo(-300, 200); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
// ---------------------------------------------------------------- S14 20.571–22.286: cannons fired "to purify the air"
shot(20.5714, 22.2857, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.12, x: 60, y: 120 }], [1.71, { z: 1.0, x: 120, y: 80 }]], tl, t, { hand: 6, punch: 0.06, jolt: 14 });
    layer(ctx, c, 0.2, () => sky(ctx, t, { sx: 860, sy: 260, y1: 900 }));
    layer(ctx, c, 0.5, () => { cobbles(ctx, -500, 1040, 1600, 1800, { seed: 9 }); houseRow(ctx, -500, 7, 1060, t, { seed: 31, h: 640, w: 300, lampK: 0.6 }); haze(ctx, t, 1000, 80, 0.35); });
    layer(ctx, c, 1, () => {
        cobbles(ctx, -500, 1240, 1600, 2300, { seed: 10 });
        drawCrowd(ctx, t, [
            ...row(141, 5, 420, 1250, 1500, 0.78, { dir: -1, each: (i) => ({ kind: 'idle', dir: -1, react: [20.6 + i * 0.03, i % 2 ? POSE.coverEars : POSE.recoil, 'fear'], over: (tt, p) => tt > 21.45 + i * 0.1 ? pz(POSE.coverMouth, { prop: PROP.hanky(), f: E('worry') }) : {} }) }),
            { y: 1760, draw: (cx, tt) => cannon(cx, 330, 1760, 1.65, tt, 20.5714, { dir: 1 }) },
            { seed: 142, ch: CAST.carter, x: 40, y: 1900, s: 1.2, dir: 1, kind: 'idle', react: [20.55, POSE.coverEars, 'shout'] },
        ]);
    });
    // smoke rolls toward camera and engulfs the frame
    const sm = span(t, 20.62, 22.2);
    for (let i = 0; i < 10; i++) puff(ctx, 300 + i * 120 + sm * 300, 1300 + Math.sin(i) * 300, 300 + sm * 500, 0.35 * sm, '#d8ccb0');
    flashIn(ctx, tl, 0.18, '#fff0c0', 0.9);
});
cap(21.55, 24.05, ['Cannons were fired', 'to “clean” the air.'], ['Cannons']);
// ---------------------------------------------------------------- S15 22.286–24.0: tar fires and vinegar handkerchiefs
shot(22.2857, 24.0, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.0, x: 60 }], [1.71, { z: 1.1, x: -40, y: -30 }]], tl, t, { hand: 6 });
    layer(ctx, c, 0.25, () => sky(ctx, t, { sx: 300, sy: 300, y1: 900, top: [60, 50, 30], mid: [140, 100, 50], hor: [200, 150, 70] }));
    layer(ctx, c, 0.5, () => { cobbles(ctx, -500, 1000, 1600, 1800, { seed: 11 }); houseRow(ctx, -500, 7, 1020, t, { seed: 37, h: 620, w: 300, lampK: 1, smokeP: 0.8 }); fog(ctx, 0.18, '#3a2a18'); });
    layer(ctx, c, 1, () => {
        cobbles(ctx, -500, 1200, 1600, 2300, { seed: 12, col: '#5a4834' });
        bonfire(ctx, 300, 1500, 1.3, t, 1, 3);
        drawCrowd(ctx, t, [
            ...row(151, 4, 500, 1300, 1450, 0.72, { each: (i) => ({ kind: 'walk', dir: -1, speed: 90, t0: 22.29, light: LIGHT.dusk, over: pz(POSE.coverMouth, { prop: PROP.hanky(), f: E('worry'), hR: 'flat' }) }) }),
            { seed: 152, ch: CAST.freeW, x: 850, y: 1900, s: 1.15, dir: -1, light: LIGHT.dusk, kind: 'walk', speed: 120, t0: 22.29, over: pz(POSE.coverMouth, { prop: PROP.hanky(), f: E('fear') }) },
            { seed: 153, ch: CAST.quaker, x: 620, y: 1820, s: 1.05, dir: -1, light: LIGHT.dusk, kind: 'walk', speed: 100, t0: 22.29, over: pz(POSE.coverMouth, { prop: PROP.hanky(), f: E('worry') }) },
        ]);
    });
    soft(ctx, 's15', 6, x2 => { puff(x2, 900, 400, 500, 0.4, '#2a2420'); puff(x2, 100, 1800, 400, 0.4, '#3a2a20'); });
    whipIn(ctx, tl, 0.12, 1);
}, { post: { grade: 'rgba(160,70,20,0.14)' } });
// ---------------------------------------------------------------- S16 24.0–25.714: bloodletting (stylised, no gore)
shot(24.0, 25.7143, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.0, y: 40 }], [1.71, { z: 1.12, y: 80 }]], tl, t, { hand: 4 });
    layer(ctx, c, 1, () => {
        sickroom(ctx, t, { wx: 760, wy: 200 });
        candle(ctx, 160, 1150, 1.2, t, { seed: 6 });
        // the doctor leans over, lancet raised; the nurse holds the candle steady
        fig(ctx, CAST.drRush, KF([[24.0, { x: 760, y: 1880, s: 1.85, face: -1, turn: 0.45, lean: 0.25, f: E('focus'), sweat: 0.6, prop: PROP.lancet('R'), ikR: [190, -120], ikL: [150, -60] }],
            [24.43, { x: 760, y: 1880, s: 1.85, face: -1, turn: 0.5, lean: 0.3, f: E('stern'), sweat: 0.7, prop: PROP.lancet('R'), ikR: [200, -90], ikL: [150, -60] }],
            [25.71, { x: 760, y: 1880, s: 1.85, face: -1, turn: 0.5, lean: 0.32, f: E('focus'), sweat: 0.8, prop: PROP.lancet('R'), ikR: [205, -80], ikL: [150, -60], head: [0.1, 0] }]]), t, LIGHT.candle, { slot: 'dr' });
        // the patient's arm across the frame (from the bed at left), the pewter bowl below
        const ax = 140, ay = 1240, ex = 560, ey = 1290, sk = col(skinOf(CAST.father, 0.7));
        ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.fillStyle = '#e8e0cc'; rr(ctx, -200, 1180, 380, 170, 40); ctx.fill(); ctx.stroke();
        seg(ctx, -40, 1220, 200, 1250, 46, 40, '#e8e0cc', true);
        ctx.fillStyle = 'rgba(0,0,0,0.15)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(10 + i * 40, 1210); ctx.quadraticCurveTo(30 + i * 40, 1250, 14 + i * 40, 1288); ctx.lineWidth = 2; ctx.stroke(); } ctx.lineWidth = 3;
        seg(ctx, 190, 1252, ex, ey, 34, 24, sk, true);
        ctx.fillStyle = 'rgba(80,60,10,0.25)'; ctx.beginPath(); ctx.moveTo(200, 1270); ctx.quadraticCurveTo(380, 1300, ex, ey + 18); ctx.lineTo(ex, ey + 24); ctx.quadraticCurveTo(380, 1312, 200, 1284); ctx.fill();
        ctx.strokeStyle = 'rgba(90,60,120,0.5)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(250, 1250); ctx.quadraticCurveTo(320, 1262, 420, 1270); ctx.moveTo(300, 1256); ctx.quadraticCurveTo(380, 1282, 470, 1284); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.fillStyle = '#ece4d2'; ctx.fillRect(330, 1250, 40, 56); ctx.strokeRect(330, 1250, 40, 56);         // tourniquet band
        hand(ctx, ex + 10, ey + 4, -0.1, 'open', sk, 1.6);
        // bowl
        ctx.fillStyle = lg(ctx, 300, 1560, 600, 1640, [[0, '#9a9a90'], [0.5, '#d8d8cc'], [1, '#5a5a54']]); ctx.beginPath(); ctx.ellipse(440, 1560, 170, 40, 0, 0, Math.PI); ctx.quadraticCurveTo(440, 1700, 270, 1560); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#4a0c0a'; ellipse(ctx, 440, 1562, 150 * clamp(0.3 + tl * 0.4), 30 * clamp(0.3 + tl * 0.4)); ctx.fill();
        ctx.fillStyle = '#c8c8bc'; ctx.beginPath(); ctx.ellipse(440, 1560, 170, 40, 0, Math.PI, TAU); ctx.lineWidth = 6; ctx.strokeStyle = '#b8b8ac'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = INK;
        // a drop falls on every beat (dark, small)
        for (const b of BM.beats.filter(b => b >= 24.0 && b < 25.72)) { const u = (t - b) / 0.3; if (u < 0 || u > 1) continue; ctx.fillStyle = '#5a0e0c'; const yy = lerp(1310, 1545, easeIn(u, 2)); ctx.beginPath(); ctx.moveTo(440, yy - 16); ctx.quadraticCurveTo(450, yy + 4, 440, yy + 8); ctx.quadraticCurveTo(430, yy + 4, 440, yy - 16); ctx.fill(); }
        fig(ctx, CAST.nurse, idlePose(t, { x: 120, y: 2140, s: 1.6, seed: 5, face: 1, turn: 0.5, p: { f: E('worry'), ikR: [70, -170], prop: PROP.lantern('R') } }), t, LIGHT.candleR, { slot: 'nu' });
    });
    flashIn(ctx, tl, 0.15, '#ffc070', 0.5);
}, { post: { grade: 'rgba(120,40,20,0.16)' } });
title(24.0, 26.9, ['NO ONE KNEW', 'THE TRUTH'], { y: 330, size: 96, spacing: 6 });
// ---------------------------------------------------------------- S17 25.714–27.429: the doctor's face — certainty cracking
shot(25.7143, 27.4286, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.0 }], [1.71, { z: 1.14, y: 30 }]], tl, t, { hand: 4, kick: 0.004 });
    soft(ctx, 's17', 6, x2 => { ward(x2, t, {}); for (let i = 0; i < 6; i++) cot(x2, 150 + i * 160, 1200 + (i % 2) * 120, 0.6, t, { sick: 0.8 }); });
    grade(ctx, '#1a0c06', 0.35, 'source-over');
    layer(ctx, c, 1, () => {
        const k = span(t, 26.3, 27.0);
        ctx.save(); ctx.translate(560, 720); ctx.scale(5.6, 5.6); ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.lineJoin = 'round';
        ctx.fillStyle = col(CAST.drRush.coat); ctx.beginPath(); ctx.moveTo(-90, 100); ctx.quadraticCurveTo(0, 60, 90, 100); ctx.lineTo(110, 260); ctx.lineTo(-110, 260); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ece4d2'; poly(ctx, [[-20, 64], [20, 64], [0, 120]]); ctx.fill(); ctx.stroke();
        drawHead(ctx, CAST.drRush, { turn: lerp(0.35, -0.1, k), f: lerpPose({ f: E('stern') }, { f: E('worry') }, k).f, look: [lerp(0.6, -0.4, k), lerp(0, -0.3, k)], sweat: 1, t, blink: blinkAt(t, 9) });
        ctx.restore();
        candle(ctx, 920, 1900, 1.4, t, { seed: 2 });
    });
    whipIn(ctx, tl, 0.1, -1);
}, { post: { grade: 'rgba(120,50,20,0.14)' } });
// ---------------------------------------------------------------- S18 27.429–29.143: the hospital overflows
shot(27.4286, 29.1429, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.08, y: 60 }], [1.71, { z: 1.0, y: -20 }]], tl, t, { hand: 4 });
    layer(ctx, c, 1, () => {
        ward(ctx, t, {});
        const vx = 540, vy = 820, items = [];
        for (let i = 9; i >= 0; i--) for (const side of [-1, 1]) {
            const z = i * 0.11 + (side > 0 ? 0.05 : 0), P0 = zPlace(vx, vy, side * 420, z, 1.6);
            items.push({ y: P0.y, draw: (cx, tt) => cot(cx, P0.x, P0.y, P0.s, tt, { sick: 0.6 + hash(i + side) * 0.4, arm: (i + side) % 3 === 0, skin: SKINS[(i * 3 + (side > 0 ? 1 : 0)) % 6] }) });
        }
        // nurses and helpers moving between the cots
        [[CAST.nurse, 0.25, -1, 150], [CAST.freeW, 0.45, 1, 120], [CAST.freeM, 0.6, -1, 90]].forEach(([ch, z, dir, sp], k) => { const P0 = zPlace(vx, vy, -60 + k * 80, z, 1.6); items.push({ y: P0.y + 1, draw: (cx, tt) => fig(cx, ch, tt2 => { const p = walkPose(tt2, { X: q => P0.x + dir * sp * P0.s * (q - 27.43), y: P0.y, s: P0.s, dir, step: BEAT }); p.f = E('worry'); p.sweat = 0.6; if (k === 0) p.prop = PROP.lantern('R'); return p; }, tt, LIGHT.candle, { slot: 'w' + k }) }); });
        drawCrowd(ctx, t, items);
        for (let i = 0; i < 4; i++) { const z = 0.15 + i * 0.22, ly = vy - (1 - z) * 500; swarm(ctx, t, vx, ly, 10, { spread: [60 * (1 - z) + 20, 40], size: 0.8 * (1.2 - z), seed: 40 + i }); }
    });
    motes(ctx, t, 40, [0, 300, W, 1400], { col: '#ffb060', a: 0.4 });
    flashIn(ctx, tl, 0.12, '#ffd080', 0.4);
}, { post: { grade: 'rgba(120,60,20,0.12)' } });
cap(27.5, 30.1, 'Hospitals overflowed.', ['overflowed']);
// ---------------------------------------------------------------- S19 29.143–30.857: a mosquito bites the nurse, unnoticed
shot(29.1429, 30.8571, (ctx, tl, t) => {
    const nx = 640, ny = 2010, ns = 2.1, neck = [nx - 6, ny - 250 * ns - 196 * ns];
    const push = easeInOut(span(t, 30.2, 30.857), 2);
    const c = cam([[0, { z: 1.0 }], [1.06, { z: 1.04 }], [1.71, { z: 2.4, x: neck[0] - W / 2, y: neck[1] - H / 2 }]], tl, t, { hand: 4 * (1 - push) + 1 });
    layer(ctx, c, 1, () => {
        ward(ctx, t, { vpx: -200 });
        cot(ctx, 330, 1720, 1.6, t, { sick: 0.9, skin: SKINS[2] });
        fig(ctx, CAST.nurse, idlePose(t, { x: nx, y: ny, s: ns, seed: 12, face: -1, turn: 0.4, p: { f: E('worry', { eye: 0.8 }), lean: 0.12, ikR: [190, -120], hR: 'flat', prop: PROP.hanky('R'), look: [0.8, 0.5] } }), t, LIGHT.candleR, { slot: 'nr' });
        const land = easeOut(span(t, 29.4, 29.6), 2), fed = span(t, 29.8, 30.8);
        mosquito(ctx, lerp(neck[0] + 300, neck[0] + 4, land), lerp(neck[1] - 400, neck[1] - 8, land), 0.42, t, { flip: true, beat: 1 - land, legs: land > 0.6 ? 'land' : 'fly', pAng: 0.35 + land * 0.5, fed, ang: land * 0.3 });
        candle(ctx, 960, 1640, 1.1, t, { seed: 8 });
    });
    zoomBlur(ctx, push * 0.6, W / 2, H / 2);
}, { post: { grade: 'rgba(120,60,20,0.12)' } });
// ---------------------------------------------------------------- S20 30.857–33.857: the fever breaks (false hope)
shot(30.8571, 33.8571, (ctx, tl, t) => {
    const k = smooth(span(t, 31.0, 33.6));
    const c = cam([[0, { z: 1.12, y: 60 }], [3.0, { z: 1.0, y: 0 }]], tl, t, { hand: 3 });
    layer(ctx, c, 1, () => {
        ctx.fillStyle = col(mix('#2a1a0c', '#6a4a24', k)); ctx.fillRect(-300, -300, W + 600, H + 600);
        pillowFace(ctx, t, { sick: lerp(0.9, 0.35, k), f: lerpPose({ f: E('sick', { eye: 0.3 }) }, { f: E('hope', { eye: 0.85, open: 0.1 }) }, k).f, sweat: 1 - k * 0.7, look: [0.5 * k, -0.2], blink: blinkAt(t, 3) * k });
        // the mother's face leans into frame, hope dawning
        ctx.save(); ctx.translate(1010, 380 + (1 - k) * 60); ctx.rotate(0.35); ctx.scale(4.2, 4.2); ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
        drawHead(ctx, CAST.mother, { turn: -0.7, f: lerpPose({ f: E('worry') }, { f: E('hope') }, k).f, tears: 1 - k * 0.5, look: [-1, 0.4], t });
        ctx.restore();
    });
    glow(ctx, 200, 100, 900, '#ffe0a0', 0.25 * k, 'screen');
}, { post: { grade: 'rgba(140,90,30,0.1)' } });
cap(30.95, 33.8, 'Some seemed to recover…', ['recover']);
// ---------------------------------------------------------------- S21 33.857–34.286: the stop — everything holds its breath except the mosquito
shot(33.8571, 34.2857, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.0 }], [0.43, { z: 1.25, x: 230, y: -120 }]], tl, t, { hand: 0 });
    layer(ctx, c, 1, () => {
        drawShotAt(ctx, 30.8571, 33.82);
        ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,0.75)'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
        grade(ctx, '#000', 0.25, 'source-over');
        mosquito(ctx, 820, 470, 0.9, t, { legs: 'land', beat: 0.4 + 0.6 * Math.abs(Math.sin(t * 6)), ang: 0.15, flip: true });
    });
}, { post: { yel: 0.2, vig: 1 } });
// ---------------------------------------------------------------- S22 34.286–37.714: B-flat major — sunlight, he sits up, the girl hugs him
shot(34.2857, 37.7143, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.0, y: 520 }], [3.43, { z: 1.1, y: 560, x: 20 }]], tl, t, { hand: 3, kick: 0.003 });
    const sneak = span(t, 36.9, 37.7);
    layer(ctx, c, 1, () => {
        sickroom(ctx, t, { day: 1, wx: 680, wy: 380, wind: 0.6, view: (cx, x, y, w, h, tt) => { cx.save(); cx.beginPath(); cx.rect(x, y, w, h); cx.clip(); sky(cx, tt, { y0: y - 100, y1: y + h, sx: x + w * 0.4, sy: y + 120, yel: 0.05 }); skyline(cx, x - 200, y + h, 0.35, tt, { col: '#8a7a5a', church: 360 }); birds(cx, tt, 5, [x, y, w, h * 0.5], 8, 1.2); cx.restore(); } });
        bed(ctx, 540, 1900, 1.25, t);
        // father sitting up in bed (body hidden by the sheet), smiling; the girl runs in and hugs him on the beat
        const hugK = smooth(span(t, 34.5, 34.75));
        fig(ctx, CAST.father, KF([[34.29, { x: 470, y: 1990, s: 1.5, face: 1, turn: 0.3, f: E('hope'), sick: 0.32, sweat: 0.1, aL: [-0.3, 0.6], aR: [0.4, 0.8], shadow: false }],
            [34.75, pz({ x: 470, y: 1990, s: 1.5, face: 1, turn: 0.6, f: E('laugh'), sick: 0.3, sweat: 0 }, { ikL: [120, -170], ikR: [150, -150] })],
            [37.0, pz({ x: 470, y: 1990, s: 1.5, face: 1, turn: 0.55, f: E('happy'), sick: 0.3, sweat: 0, head: [0.1, 0] }, { ikL: [120, -170], ikR: [150, -150] })],
            [37.7, pz({ x: 470, y: 1990, s: 1.5, face: 1, turn: 0.4, f: E('worry', { eye: 0.8 }), sick: 0.4, sweat: 0.3, head: [-0.05, 0] }, { ikL: [120, -170], ikR: [150, -150] })]]), t, LIGHT.sunR, { slot: 'fa', shadow: false });
        fig(ctx, CAST.girl, KF([[34.29, { x: 1150, y: 1980, s: 1.6, face: -1, turn: 0.4, f: E('happy') }], [34.75, pz({ x: 720, y: 1980, s: 1.6, face: -1, turn: 0.6, f: E('laugh'), lean: 0.15 }, POSE.hug)], [37.7, pz({ x: 715, y: 1980, s: 1.6, face: -1, turn: 0.7, f: E('happy', { eye: 0.4 }), lean: 0.18 }, POSE.hug)]],
            (tt, p) => tt < 34.75 ? { fL: [Math.sin(tt * 20) * 40, 252 - Math.abs(Math.sin(tt * 20)) * 30], fR: [-Math.sin(tt * 20) * 40, 252] } : {}), t, LIGHT.sunR, { slot: 'gi' });
        // sheet over the father's legs
        sheet(ctx, 540, 2010, 1.25, t, { breathK: 0.3 });
        fig(ctx, CAST.mother, idlePose(t, { x: 140, y: 2120, s: 1.65, seed: 3, face: 1, turn: 0.5, p: pz({ f: E('laugh') }, POSE.chest, { tears: 0.6 }) }), t, LIGHT.sunR, { slot: 'mo' });
        // the swarm slips in through the window
        if (sneak > 0) swarm(ctx, t, lerp(830, 640, sneak), lerp(600, 900, sneak), Math.floor(sneak * 18) + 2, { spread: [120, 80], size: 1.2, seed: 61 });
    });
    flashIn(ctx, tl, 0.3, '#fff4d0', 0.8);
}, { post: { yel: 0.05, grade: 'rgba(255,200,120,0.12)', vig: 0.5 } });
cap(34.35, 37.6, ['The fever broke.', 'Hope returned.'], ['Hope']);
// ---------------------------------------------------------------- S23 37.714–39.429: the relapse — it comes back worse
shot(37.7143, 39.4286, (ctx, tl, t) => {
    const c = cam([[0, { z: 1.25 }], [0.3, { z: 1.08 }, v => easeOut(v, 3)], [1.71, { z: 1.18, y: -30 }]], tl, t, { hand: 9, punch: 0.08, jolt: 20 });
    layer(ctx, c, 1, () => {
        ctx.fillStyle = '#0c0804'; ctx.fillRect(-300, -300, W + 600, H + 600);
        pillowFace(ctx, t, { sick: 1, f: E('dying', { open: 0.5 + kick(t, 0.12) * 0.4, eye: 0.3 }), look: [0, -1], sweat: 1, convulse: 1 - span(t, 38.6, 39.4) * 0.6, sheet: '#b8b090' });
        candle(ctx, 960, 1560, 1.2, t, { seed: 4, gust: span(t, 37.75, 37.95) });
        smokeColumn(ctx, 960, 1400, t - 37.7, { seed: 2, s: 0.6, a: 0.4 * span(t, 37.9, 38.3), col: '#5a5040', n: 8 });
        // the mother's hands reach in
        ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 4;
        const sk = col(skinOf(CAST.mother, 0)); const r = easeOut(span(t, 38.0, 38.5), 3);
        seg(ctx, -60, 1300, lerp(-40, 250, r), lerp(1300, 1100, r), 40, 30, col(CAST.mother.gown), true); hand(ctx, lerp(-30, 265, r), lerp(1290, 1095, r), -0.6, 'spread', sk, 2.4);
        ctx.restore();
    });
    flashIn(ctx, tl, 0.12, '#e8e040', 0.85);
    zoomBlur(ctx, hit('cannon', t, 0.2), 540, 860);
}, { post: { yel: 1, grade: 'rgba(80,90,10,0.2)', vig: 1 } });
cap(37.8, 40.4, ['Then it came back —', 'worse.'], ['worse']);
// ---------------------------------------------------------------- S24 39.429–41.143: doors slam, shutters close (one per kick)
shot(39.4286, 41.1429, (ctx, tl, t) => {
    const c = cam([[0, { x: -320, z: 1.06 }], [1.71, { x: 420, z: 1.0 }]], tl, t, { hand: 5, kick: 0.012 });
    const kicks = BM.ev.kick.filter(k => k >= 39.42 && k < 41.14);
    layer(ctx, c, 0.25, () => sky(ctx, t, { sx: 540, sy: 340, y1: 900, top: [50, 44, 30], mid: [130, 110, 50], hor: [190, 170, 70] }));
    layer(ctx, c, 1, () => {
        cobbles(ctx, -900, 1600, 2400, 2400, { seed: 14, col: '#5a4a36' });
        let x = -760;
        for (let i = 0; i < 8; i++) {
            const kt = kicks[i] ?? 99, sh = easeOut(span(t, kt - 0.05, kt + 0.06), 3), w = 340;
            house(ctx, x, 1620, w, 1250, t, { seed: 70 + i, floors: 3, bays: 2, doorBay: i % 2, shut: sh, doorOpen: 1 - sh, lit: 0.6 * (1 - sh), mark: t > kt + 0.2 && i % 2 === 0, crepe: i % 3 === 1 && t > kt, sign: i % 2 ? { kind: ['mug', 'apoth', 'boot', 'key'][i % 4], swing: 0.3, f: 3 } : null, lamp: 0.6 });
            x += w;
        }
        smokeColumn(ctx, 900, 1300, t, { seed: 5, s: 2, a: 0.3, wind: 60 });
        drawCrowd(ctx, t, [{ seed: 241, ch: CAST.quaker, x: 100, y: 1760, s: 1.0, kind: 'run', dir: 1, speed: 420, t0: 39.43, emo: 'terror' }, { seed: 242, ch: CAST.lady, x: -200, y: 1800, s: 1.05, kind: 'run', dir: 1, speed: 380, t0: 39.43, emo: 'fear', prop: PROP.bundle('L') }]);
    });
    for (const k of kicks) zoomBlur(ctx, hitAt([k], t, 0.06) * 0.35);
}, { post: { grade: 'rgba(60,60,20,0.12)' } });
