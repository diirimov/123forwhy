// ============================================================================
// COTARD SYNDROME · shots, part B (17.910 - 39.403): the plate, the street, the clinic and the name.
//   S11 bar 10  overhead: Mom's hands set down a warm plate (steam, sun on the table)
//   S12 bar 11  Elise looks at the plate, cold: "Why eat if you're already dead?"
//   S13 bar 12  overhead: her pale hand pushes the plate away on the sax stabs; the plate crosses into cold (match cut)
//   S14 bar 13  Mom: hopeful smile -> worry
//   S15 bar 14  the street: she walks slowly, the crowd streams past her (time-lapse)
//   S16 bar 15  the shop window: others are reflected, she is not
//   S17 bar 16  she stands still; backlit passers-by rush past and through her on the beats
//   S18 bar 17  close profile walking; her edges dissolve
//   S19 bar 18  the clinic; the doctor writes; the stop (33.134): the pen stops, he looks up
//   S20 bar 19  the title COTARD SYNDROME (one letter per knock note)
//   S21 bar 20  the doctor explains at the lightbox
//   S22 bar 21  Mom's warm hand covers Elise's cold hand
// ============================================================================
'use strict';
const SAX_T = bmTimes('sax'), KICK_T = bmTimes('kick');
// ---------------------------------------------------------------- S11: the warm plate arrives
shot(bt(10), bt(11), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: lerp(30, -10, easeOut(k, 2)), z: lerp(1.1, 1.0, easeOut(k, 2)) };
    const land = easeOut(span(t, bt(10), bt(10, 4)), 3), lift = easeInOut(span(t, bt(10, 8), bt(10, 14)), 2);
    const py = lerp(-200, 980, land);
    layer(ctx, cam, 1.0, () => {
        csTableTop(ctx, t);
        csNapkin(ctx, 170, 1250, 1.0, 0.2, '#c84a3a');
        csGlassTop(ctx, 880, 560, 1.3, '#ffb030');
        csFlowers(ctx, 220, 420, 0.9, t);
        csPlateTop(ctx, 560, py, 1.45, t, { steam: land });
        // Mom's hands holding the rim from the far side (fingers pointing down toward us), then letting go
        const hy = py - 320 - lift * 380;
        csHandBack(ctx, { x: 360, y: hy, s: 1.7, rot: Math.PI - 0.35, skin: MOM.skin, cuff: '#b4643e', ring: true, grip: 0.25, armLen: 430, lx: 0.4 });
        csHandBack(ctx, { x: 760, y: hy - 10, s: 1.7, rot: Math.PI + 0.35, skin: MOM.skin, cuff: '#b4643e', grip: 0.25, mirror: true, armLen: 430, lx: 0.4 });
    });
    csShafts(ctx, t, [{ x0: -100, y0: -100, x1: 900, y1: 1500, w0: 140, w1: 420, a: 0.16, col: '#ffd59a' }]);
    csDust(ctx, t, { x: 0, y: 0, w: W, h: H, n: 60, a: 0.45, seed: 41 });
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,180,100,0.35)'; ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { bloom: 0.42, grade: 'rgba(70,40,20,0.1)', vig: 0.65 } });
CS_FLASH.push([bt(10), 0.35, '255,232,196', 0.1]);
// ---------------------------------------------------------------- S12: Elise looks at the plate, cold
shot(bt(11), bt(12), (ctx, u, t) => {
    const k = u / BAR, cam = { x: lerp(-20, 10, k), y: 0, z: lerp(1.04, 1.12, easeInOut(k, 2)) };
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = lgr(ctx, 0, 0, W, H, [[0, '#8a96a2'], [1, '#3a4450']]); ctx.fillRect(-300, -300, W + 600, H + 600);
        // the kitchen behind, soft: a window and hanging pans
        csSoft(ctx, 'kit12', 18, c => { c.fillStyle = '#d8e4ec'; c.fillRect(620, 100, 380, 560); c.fillStyle = '#6a7680'; for (const x of [120, 260, 400]) { c.beginPath(); c.arc(x, 300, 60, 0, TAU); c.fill(); c.fillRect(x - 4, 120, 8, 120); } });
    });
    layer(ctx, cam, 1.0, () => {
        csFig(ctx, 520, 760, 1.9, ELISE, { yaw: -0.15, pitch: 0.22, lookY: 0.8, blink: 0.35, ghost: 0.9, pallor: 1, hollow: 0.2, browIn: 0.15 + 0.2 * smooth(span(t, 20.4, 21.0)) }, CS_LT.coldL, t, { outfit: 'knit', twist: -0.1 });
        // the plate edge at the bottom of frame, steaming warm (the only warm thing)
        ctx.save(); ctx.translate(560, 1840); ctx.scale(1, 0.35); csPlateTop(ctx, 0, 0, 1.8, t, { steam: 0 }); ctx.restore();
    });
    csSteam(ctx, 560, 1760, 400, t, 0.9, { n: 6, h: 600, lw: 30, a: 0.22 });
    csDrain(ctx, 0.6, { mask: m => { m.fillStyle = lgr(m, 0, 1500, 0, 1300, [[0, 'rgba(255,255,255,0)'], [1, '#fff']]); m.fillRect(0, 0, W, H); } });
}, { post: { bloom: 0.22, grade: 'rgba(30,60,100,0.16)', vig: 0.82 } });
// ---------------------------------------------------------------- S13: she pushes the plate away; it slides into the cold
shot(bt(12), bt(13), (ctx, u, t) => {
    const k = u / BAR, p1 = easeOut(span(t, SAX_T.find(x => x > bt(12)) || bt(12, 10), (SAX_T.find(x => x > bt(12)) || bt(12, 10)) + 0.25), 3), p2 = easeOut(span(t, SAX_T.filter(x => x > bt(12))[1] || bt(12, 14), (SAX_T.filter(x => x > bt(12))[1] || bt(12, 14)) + 0.3), 3);
    const push = 0.3 * p1 + 0.7 * p2, py = lerp(1080, 420, push), split = 760;   // the warm/cold line: above it, cold
    const cam = { x: 0, y: lerp(10, -30, k), z: 1.02 };
    const draw = (c, cold) => { layer(c, cam, 1.0, () => {
        csTableTop(c, t, { cold });
        csGlassTop(c, 880, 300, 1.3, '#ffb030', cold);
        csPlateTop(c, 560, py, 1.45, t, { cold, steam: cold ? 0 : 1 });
        // her hand: from the bottom, fingertips on the near rim
        const hx = 600, hy = py + 400 + 40 * (1 - Math.min(1, (t - bt(12)) / 0.4));
        csHandBack(c, { x: hx, y: hy, s: 1.8, rot: 0.08, skin: ELISE.skin, cuff: '#e9dcc4', ghost: 0.8, grips: [0.2, 0.15, 0.15, 0.25], armLen: 430 });
    }); };
    draw(ctx, 0);
    const cc = pooled('s13cold', W, H), cx = cc.getContext('2d'); draw(cx, 1);
    cx.globalCompositeOperation = 'destination-in'; cx.fillStyle = lgr(cx, 0, split + 40, 0, split - 40, [[0, 'rgba(255,255,255,0)'], [1, '#fff']]); cx.fillRect(0, 0, W, H);
    ctx.drawImage(cc, 0, 0);
    // the seam: a thin frost line where warm turns cold
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lgr(ctx, 0, split - 30, 0, split + 30, [[0, 'rgba(180,220,255,0)'], [0.5, 'rgba(200,230,255,0.35)'], [1, 'rgba(180,220,255,0)']]); ctx.fillRect(0, split - 30, W, 60); ctx.restore();
    csDrain(ctx, 0.85, { mask: m => { m.fillStyle = lgr(m, 0, split + 40, 0, split - 40, [[0, 'rgba(255,255,255,0)'], [1, '#fff']]); m.fillRect(0, 0, W, H); } });
}, { post: { bloom: 0.3, grade: 'rgba(40,50,70,0.12)', vig: 0.75 } });
// ---------------------------------------------------------------- S14: Mom: hope, then worry
shot(bt(13), bt(14), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: 0, z: lerp(1.0, 1.12, easeInOut(k, 2)) }, w = smooth(span(t, bt(13, 2), bt(13, 8)));
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = lgr(ctx, 0, 0, W, 0, [[0, '#ffe2b0'], [0.5, '#c88a5a'], [1, '#5a3a2a']]); ctx.fillRect(-300, -300, W + 600, H + 600);
        csBokeh(ctx, t, { x: 0, y: 100, w: 600, h: 1300, n: 16, r: 70, cols: ['#fff0d0', '#ffd8a0'], a: 0.35, seed: 14 }); });
    layer(ctx, cam, 1.0, () => {
        csFig(ctx, 560, 800, 2.0, MOM, { yaw: -0.25, pitch: 0.14, lookX: -0.25, lookY: 0.45, smile: 0.45 * (1 - w), browIn: 0.65 * w, browUp: 0.45 * w, sad: 0.35 * w, blink: smooth(span(t, 24.3, 24.4)) * (1 - smooth(span(t, 24.42, 24.55))) }, CS_LT.sunL, t, { outfit: 'cardigan', twist: -0.25 });
    });
    // Elise's cold shoulder, soft, in the foreground right
    layer(ctx, cam, 1.3, () => csSoft(ctx, 'fg14', 16, c => csBackHead(c, 1060, 1500, 1.6, ELISE, t, { ghost: 0.8 })));
    csShafts(ctx, t, [{ x0: -100, y0: 100, x1: 900, y1: 1300, w0: 120, w1: 380, a: 0.2, col: '#ffdcaa' }]);
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lgr(ctx, 0, 0, W, H, [[0, 'rgba(255,190,110,0.5)'], [1, 'rgba(40,20,50,0.3)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { bloom: 0.38, grade: 'rgba(70,40,20,0.1)', vig: 0.72 } });
// ---------------------------------------------------------------- GHOST: the street
function eliseWalk(ctx, x, y, s, t, ex, o = {}) {   // a bust walking toward camera: bob on the steps, slight sway
    const step = t * (o.rate || 1.1) * Math.PI, bob = Math.abs(Math.sin(step)) * 10, sway = Math.sin(step) * 0.03;
    ctx.save(); ctx.translate(x, y - bob * s); ctx.rotate(sway * 0.3);
    csFig(ctx, 0, 0, s, ELISE, Object.assign({ roll: sway * 0.5 }, ex), o.Lt || CS_LT.coldL, t, { outfit: 'coat', twist: (ex.yaw || 0) * 0.5, breath: 0.5 });
    ctx.restore();
}
shot(bt(14), bt(15), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: lerp(40, 0, k), z: lerp(1.0, 1.06, k) };
    layer(ctx, cam, 0.7, () => { csStreet(ctx, t, { cold: 0.15 }); csCrowd(ctx, t, { z0: 0.25, z1: 0.5, n: 16, speed: 1400, seed: 3, smear: 5 }); });
    // Elise, slow, slightly transparent, in the middle of the stream
    layer(ctx, cam, 1.0, () => { ctx.save(); ctx.globalAlpha = 0.82; eliseWalk(ctx, 540, 1000, 1.05, t * 0.5, { yaw: 0.0, pitch: 0.06, lookY: 0.15, ghost: 0.75, pallor: 0.8 }, { rate: 1 }); ctx.restore(); });
    layer(ctx, cam, 1.1, () => csCrowd(ctx, t, { z0: 0.8, z1: 1.3, n: 7, speed: 1600, seed: 9, smear: 7, a: 0.9 }));
    csDrain(ctx, 0.35);
}, { post: { bloom: 0.45, grade: 'rgba(40,40,80,0.14)', vig: 0.8 } });
// the bakery shopfront: dark green frame, gold lettering, the warm interior, reflections of the street in the glass
const BAK = { gx: 120, gy: 380, gw: 860, gh: 1060 };
function bakeryFront(ctx, t, o = {}) {
        // the shopfront: a dark green frame, gold lettering, the warm interior
        ctx.fillStyle = '#1e3a30'; ctx.fillRect(-300, -300, W + 600, H + 600);
        const { gx, gy, gw, gh } = BAK;
        ctx.fillStyle = lgr(ctx, 0, gy, 0, gy + gh, [[0, '#ffe2a8'], [1, '#c88a4a']]); ctx.fillRect(gx, gy, gw, gh);
        // shelves of bread inside
        for (let sh = 0; sh < 4; sh++) { const y = gy + 160 + sh * 240; ctx.fillStyle = '#7a4a2a'; ctx.fillRect(gx, y + 60, gw, 18);
            for (let i = 0; i < 7; i++) { const bx = gx + 70 + i * 120 + (sh % 2) * 40; ctx.fillStyle = rgr(ctx, bx - 10, y + 20, 5, 70, [[0, '#f0b868'], [1, '#a8642a']]); ellipse(ctx, bx, y + 30, 54, 30, 0.1 * (i % 3)); ctx.fill(); ctx.strokeStyle = 'rgba(80,40,20,0.6)'; ctx.lineWidth = 2; ctx.stroke();
                ctx.strokeStyle = 'rgba(255,230,180,0.6)'; for (let c = -1; c <= 1; c++) { ctx.beginPath(); ctx.moveTo(bx + c * 18 - 8, y + 16); ctx.lineTo(bx + c * 18 + 8, y + 42); ctx.stroke(); } } }
        for (const x of [gx + 200, gx + 620]) { ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, gy + 90); ctx.stroke(); ctx.fillStyle = '#ffe8b0'; ellipse(ctx, x, gy + 100, 26, 18); ctx.fill(); glow(ctx, x, gy + 110, 220, '#ffd890', 0.6, 'screen'); }
        // reflections in the glass: the street lamps and the passers-by (not her)
        ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.35;
        ctx.save(); ctx.translate(0, 120); ctx.scale(1, 1); csCrowd(ctx, t, { z0: 0.5, z1: 0.7, n: 8, speed: 900, seed: 17, smear: 3, cols: ['#8a9aaa', '#aab4c0', '#7a8a9a'] }); ctx.restore();
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip(); ctx.translate(gx + gw * 0.3, 0); ctx.rotate(0.3); ctx.fillRect(0, -200, 90, 2400); ctx.fillRect(160, -200, 30, 2400); ctx.restore();
        if (o.refl) { ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip(); o.refl(ctx); ctx.restore(); }
        // frame + lettering
        ctx.strokeStyle = '#12261e'; ctx.lineWidth = 40; ctx.strokeRect(gx, gy, gw, gh); ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 4; ctx.strokeRect(gx - 16, gy - 16, gw + 32, gh + 32);
        ctx.font = '700 92px Cinzel'; ctx.textAlign = 'center'; ctx.fillStyle = lgr(ctx, 0, 220, 0, 320, [[0, '#fff0b8'], [0.5, '#e0b050'], [1, '#9a6a20']]); ctx.fillText('BAKERY', 540, 300);
        if (o.inGlass) { ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip(); o.inGlass(ctx); ctx.restore(); }
}
// ---------------------------------------------------------------- S16: the shop window: no reflection of her
shot(bt(15), bt(16), (ctx, u, t) => {
    const k = u / BAR, cam = { x: lerp(30, -10, k), y: 0, z: lerp(1.0, 1.06, easeInOut(k, 2)) }, raise = easeInOut(span(t, bt(15, 6), bt(15, 13)), 2);
    layer(ctx, cam, 1.0, () => {
        bakeryFront(ctx, t);
        // where her reflection should be: her hand meets the glass, and nothing meets it from the other side
        const hy = lerp(1700, 1080, raise);
        csHandBack(ctx, { x: 640, y: hy, s: 1.5, rot: 0.1, skin: ELISE.skin, cuff: '#6c869c', ghost: 0.7, armLen: 430, spread: 0.2 });
    });
    // Elise herself, foreground left, turned to the glass (3/4)
    layer(ctx, cam, 1.2, () => { csFig(ctx, 200, 1200, 1.45, ELISE, { yaw: 0.45, pitch: 0.02, lookX: 0.4, ghost: 0.7, pallor: 0.8, browIn: 0.3 * raise, sad: 0.2 }, CS_LT.sun, t, { outfit: 'coat', twist: 0.4 }); });
    csDrain(ctx, 0.3);
}, { post: { bloom: 0.45, grade: 'rgba(50,40,60,0.1)', vig: 0.75 } });
// ---------------------------------------------------------------- S17: she stands still; the crowd rushes past and through her
// a passer-by in profile, as a backlit silhouette (feet at y = 0, facing +x when dir = 1)
function csWalkerSide(ctx, x, y, s, ph, dir, c, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const A = Math.sin(ph), B = -A, bob = Math.abs(Math.cos(ph)) * 10;
    ctx.translate(0, -bob);
    for (const sw of [A, B]) { ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(0, -330); ctx.lineTo(sw * 46 + 12, -168); ctx.lineTo(sw * 84 - (sw < 0 ? 18 : 0), -8); ctx.stroke(); ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(sw * 84 - 8, -6); ctx.lineTo(sw * 84 + 34, 0); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-30, -566); ctx.quadraticCurveTo(-58, -470, -62, o.coat ? -250 : -310); ctx.lineTo(o.coat ? 70 : 58, o.coat ? -250 : -310); ctx.quadraticCurveTo(54, -460, 34, -566); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 24; for (const sw of [B, A]) { ctx.beginPath(); ctx.moveTo(2, -540); ctx.lineTo(sw * 46, -432); ctx.lineTo(sw * 78 + 10, -336); ctx.stroke(); }
    if (o.bag) { ctx.fillRect(B * 78 - 10, -350, 70, 90); }
    ctx.fillRect(-8, -604, 24, 50); ctx.beginPath(); ctx.ellipse(8, -634, 36, 42, 0.1, 0, TAU); ctx.fill();
    if (o.hat) { ctx.fillRect(-40, -672, 104, 10); ctx.fillRect(-20, -712, 64, 44); }
    if (o.hair) { ctx.beginPath(); ctx.ellipse(-12, -610, 30, 46, 0.3, 0, TAU); ctx.fill(); }
    ctx.restore();
}
function csWalkLane(ctx, t, o) {
    const r = rngFrom(o.seed || 1);
    for (let i = 0; i < o.n; i++) {
        const dir = r() < 0.5 ? 1 : -1, sp = o.speed * (0.75 + r() * 0.5), x0 = r() * 2400, x = ((x0 + dir * t * sp) % 2400 + 2400) % 2400 - 660, s = o.s * (0.9 + r() * 0.2), ph = t * sp / (90 * s) + i;
        const oo = { hat: r() < 0.25, coat: r() < 0.5, bag: r() < 0.3, hair: r() < 0.3 };
        for (let k = o.smear - 1; k >= 0; k--) { ctx.globalAlpha = o.a * (k === 0 ? 1 : 0.3 / k); csWalkerSide(ctx, x - dir * k * 22 * s, o.y, s, ph - k * 0.1, dir, o.col, oo); }
    }
    ctx.globalAlpha = 1;
}
shot(bt(16), bt(17), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: 0, z: lerp(1.0, 1.12, easeInOut(k, 2)) };
    layer(ctx, cam, 0.55, () => csSoft(ctx, 's17bg', 14, c => { c.save(); c.translate(0, 200); csStreet(c, t, { cold: 0.2 }); c.restore(); }));
    layer(ctx, cam, 0.75, () => csWalkLane(ctx, t, { y: 1240, s: 0.62, n: 16, speed: 1100, seed: 5, col: '#2a2028', a: 0.9, smear: 4 }));
    const elise = c => csFig(c, 540, 800, 1.42, ELISE, { yaw: 0.02, pitch: 0.05, lookY: 0.08, ghost: 0.75, pallor: 0.9, hollow: 0.12, blink: lagPulse(t, bt(16, 9), 0.16) }, CS_LT.coldL, t, { outfit: 'coat', breath: 0.25 });
    layer(ctx, cam, 1.0, () => elise(ctx));
    // the near lane: big, blurred silhouettes cross her on the beats (one each way per beat pair)
    layer(ctx, cam, 1.25, () => csSoft(ctx, 's17fg', 10, c => {
        for (let b = -1; b < 6; b++) { const tb = bt(16) + b * BEAT + 0.12, dir = b % 2 ? -1 : 1, sp = 2600, x = 540 + dir * (t - tb) * sp;
            if (Math.abs(x - 540) > 1500) continue;
            for (let kk = 5; kk >= 0; kk--) { c.globalAlpha = kk === 0 ? 0.95 : 0.3 / kk; csWalkerSide(c, x - dir * kk * 40, 2050, 2.7, t * 14 + b, dir, '#120e14', { coat: b % 3 === 0, hat: b === 2, bag: b === 3 }); }
            c.globalAlpha = 1; }
    }, 0.5));
    // she stays faintly visible on top: they pass through her
    layer(ctx, cam, 1.0, () => { ctx.save(); ctx.globalAlpha = 0.32; elise(ctx); ctx.restore(); });
    csDrain(ctx, 0.35);
}, { post: { bloom: 0.45, grade: 'rgba(40,40,80,0.14)', vig: 0.82 } });
// ---------------------------------------------------------------- S18: close profile walking; she dissolves at the edges
shot(bt(17), bt(18), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: 0, z: lerp(1.0, 1.08, k) };
    layer(ctx, cam, 0.5, () => { ctx.fillStyle = lgr(ctx, 0, 0, 0, H, [[0, '#1c1a2c'], [1, '#3a2830']]); ctx.fillRect(-300, -300, W + 600, H + 600);
        // light streaks of the street sliding past (she walks right)
        ctx.save(); ctx.globalCompositeOperation = 'screen'; const r = rngFrom(71); for (let i = 0; i < 26; i++) { const y = 200 + r() * 1400, x = ((r() * 2400 - t * (600 + r() * 600)) % 2400 + 2400) % 2400 - 600, L = 200 + r() * 300, c = ['255,200,120', '255,170,90', '255,230,180'][i % 3];
            ctx.fillStyle = lgr(ctx, x, 0, x + L, 0, [[0, `rgba(${c},0)`], [0.5, `rgba(${c},0.55)`], [1, `rgba(${c},0)`]]); ctx.fillRect(x, y, L, 10 + r() * 30); } ctx.restore(); });
    layer(ctx, cam, 1.0, () => {
        const off = pooled('s18', W, H), ox = off.getContext('2d');
        eliseWalk(ox, 560, 860, 1.8, t, { yaw: 0.5, pitch: 0.04, lookX: 0.3, ghost: 0.85, pallor: 1, hollow: 0.15 }, { rate: 1.2, Lt: CS_LT.cold });
        // dissolve the silhouette's trailing edge (left) into the air
        ox.globalCompositeOperation = 'destination-out'; const e = 0.4 + 0.6 * k; ox.fillStyle = lgr(ox, 0, 0, 560, 0, [[0, `rgba(0,0,0,${e})`], [1, 'rgba(0,0,0,0)']]); ox.fillRect(0, 0, W, H);
        ctx.drawImage(off, 0, 0);
        const pts = []; const r = rngFrom(81); for (let i = 0; i < 140; i++) pts.push([180 + r() * 300, 500 + r() * 1100]);
        csMotes(ctx, pts, (k * 1.2 + 0.1) % 1, { lift: 200, vx: -400, a: 0.7, seed: 6, size: 3 });
    });
    csDrain(ctx, 0.4);
}, { post: { bloom: 0.45, grade: 'rgba(40,40,90,0.16)', vig: 0.85 } });
// ---------------------------------------------------------------- NAME: the clinic
function clinicDesk(ctx, t, y, d = 190) {
    ctx.fillStyle = lgr(ctx, 0, y, 0, y + d, [[0, '#7a573e'], [1, '#a07656']]); ctx.fillRect(-300, y, W + 600, d);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lgr(ctx, 0, y, W, y + d, [[0, 'rgba(255,240,210,0)'], [0.6, 'rgba(255,240,210,0.16)'], [1, 'rgba(255,240,210,0)']]); ctx.fillRect(-300, y, W + 600, d); ctx.restore();
    ctx.fillStyle = '#4e3626'; ctx.fillRect(-300, y + d, W + 600, 20);
    ctx.fillStyle = lgr(ctx, 0, y + d + 20, 0, H + 300, [[0, '#3e2a1e'], [1, '#1c120c']]); ctx.fillRect(-300, y + d + 20, W + 600, H);
    ctx.strokeStyle = csA(CS_INK, 0.6); ctx.lineWidth = 3; for (const yy of [y, y + d]) { ctx.beginPath(); ctx.moveTo(-300, yy); ctx.lineTo(W + 300, yy); ctx.stroke(); }
}
function deskLamp(ctx, x, y, s, on = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = '#2a3a34'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, -200); ctx.lineTo(60, -300); ctx.stroke(); ellipse(ctx, 0, 4, 70, 14); ctx.fillStyle = '#2a3a34'; ctx.fill();
    ctx.save(); ctx.translate(60, -300); ctx.rotate(0.5); ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(50, 0); ctx.lineTo(80, 80); ctx.lineTo(-80, 80); ctx.closePath(); ctx.fillStyle = '#3a5a4a'; ctx.fill(); ctx.strokeStyle = '#1a2a24'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#fff2c8'; ellipse(ctx, 0, 80, 70, 12); ctx.fill(); ctx.restore(); ctx.restore();
    glow(ctx, x + 100 * s, y - 180 * s, 340 * s, '#ffd890', 0.5 * on, 'screen');
}
shot(bt(18), bt(19), (ctx, u, t) => {
    const st = BM.stops[1].t0, stopped = t >= st, k = u / BAR, look = easeInOut(span(t, st, st + 0.45), 2);
    const cam = { x: 0, y: lerp(0, -30, k), z: lerp(1.0, 1.06, k) + (stopped ? 0.08 * easeInOut(span(t, st, bt(19)), 2) : 0) };
    const pen = stopped ? 0 : Math.sin(t * 22) * 6;
    layer(ctx, cam, 0.8, () => csClinic(ctx, t, { lightbox: true }));
    layer(ctx, cam, 1.0, () => {
        csFig(ctx, 600, 860, 1.25, DOC, { yaw: -0.08, pitch: lerp(0.28, 0.02, look), lookY: lerp(0.7, 0, look), lookX: lerp(0, -0.1, look), browUp: 0.15 * look, blink: 0.15 * (1 - look) }, CS_LT.clinic, t, { outfit: 'labcoat', twist: -0.05 });
        clinicDesk(ctx, t, 1250);
        // the file and the pen hand
        ctx.save(); ctx.translate(640, 1350); ctx.fillStyle = 'rgba(40,24,14,0.25)'; ctx.beginPath(); ctx.moveTo(-196, -56); ctx.lineTo(196, -56); ctx.lineTo(214, 76); ctx.lineTo(-214, 76); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f4efe4'; ctx.beginPath(); ctx.moveTo(-180, -66); ctx.lineTo(180, -66); ctx.lineTo(196, 66); ctx.lineTo(-196, 66); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(60,60,70,0.35)'; for (let i = 0; i < 4; i++) ctx.fillRect(-150 - i * 3, -40 + i * 26, 210 + (i % 2) * 70, 5); ctx.restore();
        // his forearm lies on the desk top: it starts at the far edge of the desk (clip), the hand towards us
        ctx.save(); ctx.beginPath(); ctx.rect(-300, 1253, W + 600, H); ctx.clip();
        csHandBack(ctx, { x: 720 + pen, y: 1390, s: 0.85, rot: Math.PI - 0.3, skin: DOC.skin, cuff: '#f2f2ee', grip: 0.5, armLen: 430, lx: -0.4 }); ctx.restore();
        ctx.strokeStyle = '#1e2430'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(700 + pen, 1478); ctx.lineTo(756 + pen, 1350); ctx.stroke(); ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(752 + pen, 1362); ctx.lineTo(758 + pen, 1346); ctx.stroke();
        deskLamp(ctx, 220, 1300, 1.0);
    });
    // Mom and Elise from behind, soft, in the foreground
    layer(ctx, cam, 1.35, () => csSoft(ctx, 'fg19', 12, c => { csBackHead(c, 190, 1500, 1.25, ELISE, t, { outfit: 'coat', ghost: 0.5 }); csBackHead(c, 930, 1460, 1.2, MOM, t, { outfit: 'cardigan' }); }));
    if (stopped) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(180,196,206,${0.35 * easeOut(span(t, st, st + 0.15), 2)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { bloom: 0.3, grade: 'rgba(40,60,70,0.1)', vig: 0.72 } });
// ---------------------------------------------------------------- S20: the title on the six knock notes of bar 19
const TITLE_T = BM.events.lead.filter(e => e.bar === 19).map(e => e.t);
shot(bt(19), bt(20, 8), (ctx, u, t) => {
    const k = u / (BAR * 1.5), cam = { x: 0, y: 0, z: lerp(1.08, 1.0, easeOut(k, 2)) };
    layer(ctx, cam, 0.7, () => { csClinic(ctx, t, { lightbox: false }); });
    ctx.fillStyle = 'rgba(8,16,20,0.72)'; ctx.fillRect(0, 0, W, H);
    layer(ctx, cam, 0.9, () => { ctx.save(); ctx.globalAlpha = 0.55; csBrainScan(ctx, 540, 960, 2.1, t, 0.25 + 0.5 * smooth(span(t, 35.3, 35.8))); ctx.restore(); });
    ctx.fillStyle = rgr(ctx, 540, 960, 100, 900, [[0, 'rgba(6,12,16,0.2)'], [1, 'rgba(6,12,16,0.85)']]); ctx.fillRect(0, 0, W, H);
    // COTARD: one letter per knock
    const word = 'COTARD'; ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 172px Cinzel';
    const ws = [...word].map(c => ctx.measureText(c).width), sp = 14, tot = ws.reduce((a, b) => a + b, 0) + sp * 5; let x = 540 - tot / 2;
    [...word].forEach((c, i) => { const t0 = TITLE_T[i] ?? bt(19, i * 2), a = easeOut(span(t, t0, t0 + 0.12), 2), dy = (1 - easeOut(span(t, t0, t0 + 0.22), 3)) * -60, cx = x + ws[i] / 2;
        if (a > 0) { ctx.globalAlpha = a; ctx.save(); ctx.shadowColor = 'rgba(160,220,255,0.8)'; ctx.shadowBlur = 30 * (1 - span(t, t0, t0 + 0.5)) + 10;
            ctx.fillStyle = lgr(ctx, 0, 820, 0, 960, [[0, '#ffffff'], [0.5, '#e8f2f8'], [1, '#9fb8c8']]); ctx.fillText(c, cx, 880 + dy); ctx.restore();
            glow(ctx, cx, 880, 160, '#bfe4ff', 0.35 * a * Math.exp(-(t - t0) / 0.15), 'screen'); }
        x += ws[i] + sp; });
    // SYNDROME, spaced, under a thin rule
    const sa = easeOut(span(t, TITLE_T[4] ?? 35.37, (TITLE_T[4] ?? 35.37) + 0.4), 2);
    ctx.globalAlpha = sa; ctx.font = '600 78px Cinzel'; ctx.fillStyle = '#c8e2f0'; spacedText(ctx, 'SYNDROME', 540, 1030, 26);
    ctx.strokeStyle = `rgba(200,226,240,${sa * 0.8})`; ctx.lineWidth = 2; const rw = 330 * easeOut(span(t, 35.0, 35.8), 3); ctx.beginPath(); ctx.moveTo(540 - rw, 970); ctx.lineTo(540 + rw, 970); ctx.stroke();
    ctx.restore();
}, { post: { bloom: 0.5, grade: 'rgba(20,50,70,0.15)', vig: 0.9 } });
for (const tt of TITLE_T) CS_FLASH.push([tt, 0.12, '200,230,255', 0.05]);
CS_FLASH.push([bt(19), 0.55, '220,240,255', 0.12]);
// ---------------------------------------------------------------- S21: the doctor explains at the lightbox (set mirrored: he stands left, points right)
shot(bt(20, 8), bt(21, 4), (ctx, u, t) => {
    const k = u / (bt(21, 4) - bt(20, 8)), cam = { x: lerp(20, 0, k), y: 0, z: lerp(1.12, 1.18, k) }, hl = smooth(span(t, bt(20, 9), bt(20, 14)));
    layer(ctx, cam, 0.9, () => { ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); csClinic(ctx, t, { lightbox: true, hl }); ctx.restore(); });
    layer(ctx, cam, 1.0, () => {
        const talk = Math.max(0, Math.sin(t * 9) * Math.sin(t * 3.1)) * 0.22, rot = 0.22 + Math.sin(t * 5) * 0.03;
        csFig(ctx, 330, 820, 1.2, DOC, { yaw: 0.22, pitch: 0.02, lookX: 0.3, open: 1 + talk, jaw: talk * 0.3, smile: 0.06, browUp: 0.1 }, CS_LT.clinic, t, { outfit: 'labcoat', twist: 0.2 });
        // the region he talks about pulses on the beat
        const pb = pulse(KICK_T, t, 0.2); glow(ctx, 740, 720, 160 + 40 * pb, '#ffc890', (0.25 + 0.35 * pb) * hl, 'screen');
    });
}, { post: { bloom: 0.3, grade: 'rgba(40,60,70,0.1)', vig: 0.72 } });
// ---------------------------------------------------------------- S22: Mom's warm hand covers Elise's cold hand
shot(bt(21, 4), bt(22), (ctx, u, t) => {
    const k = u / (bt(22) - bt(21, 4)), cam = { x: 0, y: 0, z: lerp(1.0, 1.08, easeInOut(k, 2)) + 0.08 * easeIn(span(t, bt(21, 13), bt(22)), 3) }, cover = easeInOut(span(t, bt(21, 4), bt(21, 9)), 2);
    layer(ctx, cam, 1.0, () => {
        ctx.fillStyle = lgr(ctx, 0, 0, 0, H, [[0, '#6a4a36'], [1, '#2e1e14']]); ctx.fillRect(-300, -300, W + 600, H + 600);
        ctx.strokeStyle = 'rgba(30,18,10,0.3)'; ctx.lineWidth = 3; for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.moveTo(-300, i * 70); ctx.bezierCurveTo(300, i * 70 + 30, 700, i * 70 - 20, W + 300, i * 70 + 10); ctx.stroke(); }
        csHandBack(ctx, { x: 500, y: 1020, s: 2.3, rot: -0.15, skin: ELISE.skin, cuff: '#6c869c', ghost: 0.85, armLen: 430 });
        // Mom's hand slides in from the right and settles over the back of hers
        const hx = lerp(1120, 385, cover), hy = lerp(1260, 1100, cover);
        ctx.save(); ctx.fillStyle = 'rgba(20,10,5,0.35)'; ctx.filter = 'blur(18px)'; ellipse(ctx, hx + 40, hy + 120, 300, 120, -0.25); ctx.fill(); ctx.restore();
        csHandBack(ctx, { x: hx, y: hy, s: 2.35, rot: -1.3, skin: MOM.skin, cuff: '#b4643e', ring: true, grip: 0.25, armLen: 430, warm: 0.6 });
        glow(ctx, 520, 1140, 420, '#ffb070', 0.32 * cover, 'screen');
    });
    // the warmth spreads from her hand
    csDrain(ctx, 0.7, { mask: m => { const R = lerp(10, 760, cover); const g = m.createRadialGradient(520, 1140, R * 0.5, 520, 1140, R + 200); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, '#fff'); m.fillStyle = g; m.fillRect(0, 0, W, H); } });
}, { post: { bloom: 0.35, grade: 'rgba(60,40,30,0.1)', vig: 0.85 } });
