// ============================================================================
// HYDROPHOBIA V2 · PART C · 30.435 – 47.826 s : hallucinations, the water he cannot drink, the storm (climax).
// Music: GONG 30.435 (section 3, the plunks 30.435 / 33.913 / 37.391 / 40.87), angsel 35.0/35.326, STOP 36.957–37.391,
// kempur 37.391, angsel 41.957/42.283, STOP 43.478–44.348, GONG + crash 44.348 (climax, drop melody), angsel 47.174/47.5.
// ============================================================================
'use strict';
const plunkK = (t, tau = 0.25) => pulses(evsIn('plunk', t - 2, t + 0.02).map(e => e.t), t, tau);
// a clawing shadow hand (for the hallucinated shadows on the wall): palm + five long fingers that curl with k
function hpShadowHand(ctx, x, y, s, a, k, colr = 'rgba(8,4,10,0.85)') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.fillStyle = colr; ctx.strokeStyle = colr; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-40, 260, -60, 600); ctx.lineTo(60, 600); ctx.quadraticCurveTo(40, 260, 30, 0); ctx.closePath(); ctx.fill();   // forearm
    ctx.beginPath(); ctx.ellipse(0, -20, 42, 52, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 5; i++) { const fa = -0.62 + i * 0.31, len = i === 0 ? 100 : 170 - Math.abs(i - 2.6) * 18; ctx.save(); ctx.translate(Math.sin(fa) * 34, -40); ctx.rotate(fa * 0.8);
        // three bony segments, curling forward with k
        let px = 0, py = 0, ang = 0; ctx.lineWidth = 17 - i * 0.5; ctx.beginPath(); ctx.moveTo(0, 0);
        for (let j = 0; j < 3; j++) { ang += k * 0.45; const l = len / 3; px += Math.sin(ang) * l; py -= Math.cos(ang) * l; ctx.lineTo(px, py); } ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.sin(ang) * 22, py - Math.cos(ang) * 22); ctx.lineWidth = 5; ctx.stroke();   // a nail like a claw
        ctx.restore(); }
    ctx.restore();
}

// ---------------------------------------------------------------- 30.435 – 32.174  GONG · the courtyard at night: the guardian statues turn their heads on the plunks
shot(30.435, 32.174, (ctx, tl, t) => {
    const pk = plunkK(t, 0.35), turn = easeOut(span(t, 30.435, 30.65), 3);
    const c = hpCam([[0, { x: 0, y: 60, z: 1.15 }], [1.739, { x: 0, y: 0, z: 1.0 }]], tl, t, { drift: 4, punch: 0.06 });
    setCourt(ctx, t, c, { tod: 'night', statues: false, puddles: [[540, 1660, 240, 36]] });
    L(ctx, c, 1.0, () => { hpStatue(ctx, 220, 1640, 1.15, t, { rim: '#a8c0ff', turn: turn, eyes: 0.4 + 0.6 * pk }); hpStatue(ctx, 860, 1640, 1.15, t, { rim: '#a8c0ff', flip: true, turn: -turn, eyes: 0.4 + 0.6 * pk }); });
    // dog shadows slide along the far wall (no dog casts them)
    L(ctx, c, 0.6, () => { ctx.save(); ctx.globalAlpha = 0.55; for (let i = 0; i < 2; i++) hpDog(ctx, 200 + ((t - 30.435) * 260 + i * 500) % 1000, 1200, 0.45, t, { dir: 1, phase: (t - 30) / (BEAT * 2), moving: 1, sil: '#05030a', head: 0.2 }); ctx.restore(); });
    // Made in the gateway, foreground left, looking from statue to statue
    L(ctx, c, 1.15, () => hpFig(ctx, HP2.made, HPOSE(3, { x: 540, y: 1900, s: 0.95, light: LT.nightB, emo: 'terror', emoK: 0.9, after: (p, tt) => { Object.assign(p, { sick: 0.7, sweat: 1 }); p.lookX = Math.sin((tt - 30.435) * 2.2) > 0 ? 0.9 : -0.6; p.head = p.lookX * 0.12; p.armL = { ik: [-20, -30], bend: 1 }; p.handL = H_GRIP; } }), t));
    hpDouble(ctx, 0.35 + 0.4 * pk, 18, 0, 0.3);
}, { post: { grade: 'rgba(40,40,130,0.18)', vig: 1.1 } });

// ---------------------------------------------------------------- 32.174 – 33.913  the holy-water bowl: his reflection warps into a dog's face; the plunk shatters it
shot(32.174, 33.913, (ctx, tl, t) => {
    const u = span(t, 32.174, 33.913), morph = easeInOut(span(t, 32.6, 33.85), 2);
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.739, { x: 0, y: 30, z: 1.16 }]], tl, t, { drift: 2 });
    // dark stone around a bronze bowl seen from above, a canang offering on its rim
    ctx.fillStyle = rg(ctx, 540, 900, 50, 1300, [[0, '#2a2630'], [1, '#08060c']]); ctx.fillRect(0, 0, W, H);
    L(ctx, c, 1.0, () => {
        const bx = 540, by = 880, R = 470;
        ctx.fillStyle = lg(ctx, bx - R, 0, bx + R, 0, [[0, '#6a4a1a'], [0.4, '#c8963a'], [1, '#4a3010']]); ellipse(ctx, bx, by, R + 40, R + 40); ctx.fill(); ctx.strokeStyle = HP2_INK; ctx.lineWidth = 5; ctx.stroke();
        ctx.save(); ellipse(ctx, bx, by, R, R); ctx.clip();
        ctx.fillStyle = rg(ctx, bx, by, 20, R, [[0, '#2a3a4a'], [1, '#0a1018']]); ctx.fillRect(bx - R, by - R, 2 * R, 2 * R);
        // the reflection: his face (rig) slowly giving way to the dog's
        const wob = Math.sin(t * 5) * 6 + 30 * decayFrom('plunk', t, 0.3);
        ctx.save(); ctx.globalAlpha = 0.85 * (1 - morph); ctx.translate(wob, 0);
        hpFig(ctx, HP2.made, HPOSE(3, { x: bx, y: by + 744 * 1.6 + 60, s: 1.6, light: LT.nightB, emo: 'terror', after: (p) => Object.assign(p, { sick: 0.7, sweat: 1, lookY: 0.6 }) }), t); ctx.restore();
        ctx.save(); ctx.globalAlpha = 0.9 * morph; hpDogHeadFront(ctx, bx - wob, by + 40, 1.5, t, { snarl: 0.6 + 0.4 * morph, jaw: 0.2 + 0.3 * decayFrom('kick', t, 0.15), look: 0 }); ctx.restore();
        hpWarp(ctx, t, 0.25 + 0.5 * morph, 0.02, 14, 4, 6);
        ctx.fillStyle = 'rgba(80,120,160,0.2)'; ctx.fillRect(bx - R, by - R, 2 * R, 2 * R);
        for (const e of evsIn('water', t - 1.4, t + 0.01)) hpRipple(ctx, bx + (hash(e.t) - 0.5) * 200, by + (hash(e.t * 3) - 0.5) * 200, t, e.t, 300, 1, 3, 0.6);
        for (const e of evsIn('plunk', t - 1.4, t + 0.01)) hpRipple(ctx, bx, by, t, e.t, 520, 1, 5, 1);
        ctx.restore();
        hpCanang(ctx, bx + 330, by - 360, 2.0);
        // a drop falls into the centre on the plunk (33.913)
        hpFallingDrop(ctx, bx, -100, by, t, 33.913, 2.2, { splash: true, ripple: false });
    });
}, { post: { grade: 'rgba(40,50,120,0.16)', vig: 1.1 } });

// ---------------------------------------------------------------- 33.913 – 35.652  the moonlit wall: the palm-frond shadows grow fingers and reach for him; head snap on the angsel
shot(33.913, 35.652, (ctx, tl, t) => {
    const u = span(t, 33.913, 35.652), grab = easeIn(span(t, 34.2, 35.0), 2), snap = pulses([35.0, 35.326], t, 0.12);
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.739, { x: 0, y: 0, z: 1.1 }]], tl, t, { drift: 3, shake: 12 * snap });
    L(ctx, c, 0.7, () => {
        // a whitewashed wall in moonlight
        ctx.fillStyle = vgr(ctx, -200, 2100, [[0, '#7a86b0'], [1, '#2a3050']]); ctx.fillRect(-300, -300, 1700, 2600);
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; const r = rngFrom(8); for (let i = 0; i < 40; i++) { ellipse(ctx, r() * 1080, r() * 1920, 20 + r() * 60, 6 + r() * 16); ctx.fill(); }
        // the window light patch with the shadows inside it
        ctx.save(); ctx.beginPath(); ctx.moveTo(140, 200); ctx.lineTo(980, 260); ctx.lineTo(1000, 1500); ctx.lineTo(120, 1440); ctx.closePath(); ctx.clip();
        ctx.fillStyle = 'rgba(200,215,255,0.35)'; ctx.fillRect(0, 0, W, H);
        // frond shadows sway with the wind; then fingers grow out of them
        ctx.globalAlpha = 1 - grab * 0.6; hpFoliage(ctx, 540, 1600, 1.4, t, { n: 9, seed: 51, kind: 'frond', c: '#0a0812', c2: '#0a0812', detail: false, rimA: 0, spread: 2.4 }); ctx.globalAlpha = 1;
        for (let i = 0; i < 4; i++) { const ang = -0.9 + i * 0.6, reach = grab * (0.8 + 0.2 * Math.sin(t * 3 + i)); hpShadowHand(ctx, 540 + Math.sin(ang) * (360 - 120 * reach) + 200 * reach, 1300 - Math.cos(ang) * (420 + 160 * reach), 1.0 + 0.4 * reach, ang + 0.2 * reach, 0.2 + 0.8 * reach); }
        ctx.restore();
    });
    // Made cowering in the corner, foreground right: the head snaps toward us on the angsel
    L(ctx, c, 1.1, () => hpFig(ctx, HP2.made, HPOSE(3, { x: 880, y: 2150, s: 1.5, light: LT.nightB, emo: 'terror', emoK: 1, flip: true, after: (p, tt) => { Object.assign(p, { sick: 0.75, sweat: 1, spasm: 0.3 }); p.lean = -0.1; p.armL = { ik: [-20, -60], bend: 1 }; p.armR = { ik: [40, -110], bend: -1 }; p.handL = H_FIST; p.handR = H_CUP; const sn = pulses([35.0, 35.326], tt, 0.12); p.head = -0.2 * sn; p.lookX = -0.9 + 1.6 * clamp((tt - 35.0) / 0.1); } }), t));
}, { post: { grade: 'rgba(30,40,130,0.2)', vig: 1.1 } });

// ---------------------------------------------------------------- 35.652 – 37.391  Ayu brings a glass of water; he reaches for it — and the music stops (freeze 36.957)
function hpOffer(ctx, t, c, reachK) {
    setBale(ctx, t, c, { net: 0, lampX: 200, lampY: 740, rain: 1, doorX: 780 });
    L(ctx, c, 1.0, () => {
        hpFig(ctx, HPC.ayu, HPOSE(11, { x: 860, y: 1720, s: 1.15, light: LT.lamp, emo: 'worry', emoK: 1, flip: true, look: -1, after: (p) => { p.handR = Object.assign({}, H_GRIP, { prop: 'glass' }); p.armR = { ik: [130, -10], bend: -1 }; p.lean = 0.15; p.glassLevel = 0.75; p.lookX = -0.5; } }), t);
        hpFig(ctx, HP2.made, HPOSE(3, { x: 300, y: 1760, s: 1.2, light: LT.lamp, emo: { a: 'fear', b: 'terror', k: 0.5 }, emoK: 1, after: (p, tt) => { const tr = tremor(tt, 2.5, 3); Object.assign(p, { sick: 0.75, sweat: 1, swallow: 0.6, spasm: 0.4 * reachK }); p.lean = 0.12 * reachK; p.armR = { ik: [100 + 140 * reachK + tr.x, -10 + tr.y], bend: -1 }; p.handR = H_OPEN; p.armL = { ik: [-10, -100], bend: 1 }; p.handL = H_CUP; p.lookX = 0.8; p.lookY = 0.1; } }), t);
    });
}
shot(35.652, 36.957, (ctx, tl, t) => {
    const reachK = easeOut(span(t, 35.75, 36.9), 2);
    const c = hpCam([[0, { x: 0, y: 40, z: 1.0 }], [1.305, { x: 0, y: 0, z: 1.12 }]], tl, t, { drift: 3 });
    hpOffer(ctx, t, c, reachK);
}, { post: { grade: 'rgba(130,70,20,0.16)', vig: 1.0 } });
shot(36.957, 37.391, (ctx, tl, t) => {   // the STOP: the frame holds (36.957), punches in, drains of colour, a heartbeat
    const c = hpCam([[0, { x: 0, y: 0, z: 1.12 }]], 0, 36.957, { drift: 0, kick: 0, punch: 0 });
    const z = 1 + 0.08 * easeOut(clamp(tl / 0.3), 3), cc = { x: c.x + 60 * z, y: c.y + 60, z: c.z * z, r: 0 };
    hpOffer(ctx, 36.957, cc, 1);
    hpFreezeLook(ctx, 0.85, 'rgba(120,150,200,0.35)');
}, { post: { grade: 'rgba(20,40,90,0.2)', vig: 1.3 } });

// ---------------------------------------------------------------- 37.391 – 39.13  KEMPUR · the spasm: he throws the glass; the water hangs in the air in drops on the water notes
shot(37.391, 39.13, (ctx, tl, t) => {
    const k = pulses([37.391], t, 0.25), u = t - 37.391;
    const c = hpCam([[0, { x: 0, y: 0, z: 1.12 }], [1.739, { x: 0, y: -20, z: 1.0 }]], tl, t, { drift: 3, shake: 22 * Math.exp(-u / 0.2), punch: 0.08 });
    setBale(ctx, t, c, { net: 0, lampX: 200, lampY: 740, rain: 1, doorX: 780, storm: 0.6 });
    L(ctx, c, 1.0, () => {
        hpFig(ctx, HPC.ayu, HPOSE(11, { x: 880, y: 1720, s: 1.15, light: LT.lamp, emo: 'terror', emoK: 1, flip: true, look: -1, after: (p) => { p.lean = -0.15; p.armR = { ik: [-30, -90], bend: -1 }; p.armL = { ik: [10, -100], bend: 1 }; p.handR = H_CUP; p.handL = H_CUP; } }), t);
        hpFig(ctx, HP2.made, HPOSE(3, { x: 300, y: 1760, s: 1.2, light: LT.lamp, emo: 'terror', emoK: 1, after: (p, tt) => { const a = pulses(evsIn('spasm_drop', tt - 1, tt + 0.02).map(e => e.t), tt, 0.1); Object.assign(p, { sick: 0.8, sweat: 1, spasm: clamp(0.7 + a), swallow: 1 }); p.lean = -0.25 - 0.1 * a; p.pitch = -0.25 - 0.1 * a; p.head = -0.1; p.armR = { ik: [180, -200], bend: -1 }; p.handR = H_OPEN; p.armL = { ik: [-160, -40], bend: 1 }; p.handL = H_OPEN; p.lidL = p.lidR = 0.3; p.mouthOpen = 0.35; p.mouthWide = 0.5; } }), t);
        // the glass flies up and right, turning; its water breaks into drops that freeze for a beat on each water note
        if (u < 1.2) { ctx.save(); ctx.translate(560 + u * 500, 1000 - u * 900 + 0.5 * 1800 * u * u); ctx.rotate(u * 8); hpGlass(ctx, 0, 40, 90, 150, { level: 0.3 * (1 - u), t, slosh: 2 }); ctx.restore(); }
        const r = rngFrom(4);
        for (let i = 0; i < 34; i++) { const vx = 200 + r() * 700, vy = -900 + r() * 700, hang = pulses(evsIn('water', t - 1, t + 0.02).map(e => e.t), t, 0.15);
            const uu = u * (1 - 0.6 * hang); hpDrop(ctx, 560 + vx * uu, 1000 + vy * uu + 0.5 * 1800 * uu * uu, 8 + r() * 10, 0.4, clamp(1.5 - u)); }
    });
    impactBloom(ctx, t, 37.391, '#ffffff', 0.45, 0.25);
}, { post: { grade: 'rgba(140,50,20,0.2)', vig: 1.05 } });

// ---------------------------------------------------------------- 39.13 – 40.87  he grips his collar, the throat locks on each clap; Putu weeps behind
shot(39.13, 40.87, (ctx, tl, t) => {
    const cl = pulses(evsIn('clap', t - 1, t + 0.02).map(e => e.t), t, 0.1);
    const c = hpCam([[0, { x: -40, y: 0, z: 1.0 }], [1.739, { x: 40, y: 0, z: 1.08 }]], tl, t, { drift: 2, shake: 6 * cl });
    setBale(ctx, t, c, { net: 1, lampX: 900, lampY: 700, rain: 1, doorX: -500 });
    L(ctx, c, 0.85, () => hpFig(ctx, HPC.putu, HPOSE(21, { x: 820, y: 1500, s: 0.9, light: LT.lampR, emo: 'grief', emoK: 1, flip: true, after: (p) => { p.tear = 1; p.armL = { ik: [-20, -100], bend: 1 }; p.armR = { ik: [20, -100], bend: -1 }; p.handL = H_CUP; p.handR = H_CUP; } }), t));
    hpBlurAll(ctx, 5);
    L(ctx, c, 1.0, () => hpFig(ctx, HP2.made, HPOSE(3, { x: 420, y: 2700, s: 2.5, light: LT.lampR, emo: 'terror', emoK: 1, after: (p, tt) => { const a = pulses(evsIn('clap', tt - 1, tt + 0.02).map(e => e.t), tt, 0.1); Object.assign(p, { sick: 0.85, sweat: 1, spasm: clamp(0.5 + a), swallow: clamp(0.3 + a), yaw: 0.35 }); p.pitch = -0.1 - 0.15 * a; p.armL = { ik: [-10, -20], bend: 1 }; p.armR = { ik: [22, -100], bend: -1 }; p.handL = H_GRIP; p.handR = H_CUP; p.lidL = p.lidR = 1 - 0.7 * a; p.lookX = 0.4; p.lookY = -0.3; } }), t));
}, { post: { grade: 'rgba(140,60,20,0.18)', vig: 1.05 } });

// ---------------------------------------------------------------- 40.87 – 42.609  the eave drips into a bowl; he flinches at each drop; ears covered on the angsel
shot(40.87, 42.609, (ctx, tl, t) => {
    const an = pulses([41.957, 42.283], t, 0.15), ears = t >= 41.957 ? easeOut(span(t, 41.957, 42.05), 2) : 0;
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.739, { x: 0, y: 0, z: 1.06 }]], tl, t, { drift: 2, shake: 8 * an });
    setBale(ctx, t, c, { net: 0, lampX: 160, lampY: 700, rain: 1.2, doorX: 640 });
    L(ctx, c, 0.9, () => hpFig(ctx, HP2.made, HPOSE(3, { x: 330, y: 1620, s: 1.0, light: LT.lamp, emo: 'terror', emoK: 1, after: (p, tt) => { const f = pulses(evsIn('water', tt - 1, tt + 0.02).map(e => e.t), tt, 0.12); Object.assign(p, { sick: 0.85, sweat: 1, spasm: 0.4 + 0.4 * f }); p.head = 0.15 * f; p.lean = -0.08 * f; p.lidL = p.lidR = 1 - 0.8 * f;
        if (ears > 0) { p.armL = { ik: [-60, lerp(100, -150, ears)], bend: 1 }; p.armR = { ik: [60, lerp(100, -150, ears)], bend: -1 }; p.handL = H_CUP; p.handR = H_CUP; } else { p.armL = { ik: [-30, -20], bend: 1 }; p.armR = { ik: [30, -20], bend: -1 }; p.handL = H_FIST; p.handR = H_FIST; } p.lookX = 0.7; p.lookY = 0.5; } }), t));
    // foreground: the eave edge at the top, the bowl at the bottom right, every drop on the water layer
    L(ctx, c, 1.25, () => {
        ctx.fillStyle = '#120a06'; ctx.fillRect(-300, -300, 1700, 420); hpInk(ctx, () => { ctx.beginPath(); ctx.rect(-300, 100, 1700, 34); }, '#2a1a10');
        const bx = 780, by = 1700;
        inked(ctx, () => { ctx.beginPath(); ctx.moveTo(bx - 210, by - 40); ctx.quadraticCurveTo(bx - 200, by + 120, bx, by + 130); ctx.quadraticCurveTo(bx + 200, by + 120, bx + 210, by - 40); ctx.closePath(); }, '#5a3a1a', { lw: 4 });
        hpPuddle(ctx, bx, by - 40, 206, 44, t, evsIn('water', t - 1.3, t + 0.01).map(e => ({ t: e.t, x: bx, y: by - 40, R: 190 })), { c0: 'rgba(140,160,175,0.85)', c1: 'rgba(50,60,70,0.9)' });
        for (const e of evsIn('water', t - 0.8, t + 1.0)) hpFallingDrop(ctx, bx + (hash(e.t) - 0.5) * 40, 136, by - 40, t, e.t, 1.8, { ripple: false });
    });
}, { post: { grade: 'rgba(120,60,20,0.18)', vig: 1.05 } });

// ---------------------------------------------------------------- 42.609 – 43.478  Ayu slams the shutters against the storm
shot(42.609, 43.478, (ctx, tl, t) => {
    const shut = easeIn(span(t, 42.65, 43.1), 2.5), hit = t >= 43.1 ? Math.exp(-(t - 43.1) / 0.08) : 0;
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [0.87, { x: 0, y: 0, z: 1.08 }]], tl, t, { drift: 2, shake: 16 * hit });
    // outside: the storm courtyard through the window
    ctx.save(); ctx.beginPath(); ctx.rect(240, 320, 600, 900); ctx.clip(); setCourt(ctx, t, c, { tod: 'storm', statues: false }); hpRain(ctx, t, 1.4, [0, 0, W, H], { n: 260, slant: -0.25, a: 0.7 }); ctx.restore();
    // the wall around, the two shutters swinging in
    ctx.fillStyle = hpPat(ctx, 'gedeg', 0.55); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(840, 320, -600, 900); ctx.fill('evenodd'); ctx.fillStyle = 'rgba(30,12,4,0.55)'; ctx.fill('evenodd');
    for (const sd of [-1, 1]) { const hx = sd < 0 ? 240 : 840, w = 300 * Math.cos((1 - shut) * 1.3) * -sd; hpInk(ctx, () => { ctx.beginPath(); ctx.moveTo(hx, 320); ctx.lineTo(hx + w, 330); ctx.lineTo(hx + w, 1210); ctx.lineTo(hx, 1220); ctx.closePath(); }, '#5a3418', { lw: 4 });
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; for (let k = 1; k < 10; k++) { ctx.beginPath(); ctx.moveTo(hx, 320 + k * 90); ctx.lineTo(hx + w, 330 + k * 88); ctx.stroke(); } }
    // her arms pushing them, silhouetted
    hpFig(ctx, HPC.ayu, HPOSE(11, { x: 540, y: 2400, s: 2.0, light: LT.storm, sil: '#0a0608', after: (p) => { p.armL = { ik: [-160, -180], bend: 1 }; p.armR = { ik: [160, -180], bend: -1 }; p.handL = H_OPEN; p.handR = H_OPEN; } }), t);
}, { post: { grade: 'rgba(40,40,100,0.2)', vig: 1.1 } });

// ---------------------------------------------------------------- 43.478 – 44.348  STOP: his eye. Total stillness; the lightning in the pupil
shot(43.478, 44.348, (ctx, tl, t) => {
    ctx.fillStyle = '#0a0406'; ctx.fillRect(0, 0, W, H);
    // the rig head at a huge scale so one eye fills the frame
    hpFig(ctx, HP2.made, HPOSE(3, { x: 960, y: 1060 + 744 * 15, s: 15, light: LT.lamp, emo: 'terror', emoK: 1, after: (p) => { Object.assign(p, { sick: 0.85, sweat: 1, lookX: -0.2, lookY: 0, pupil: 0.45, yaw: 0, head: 0, pitch: 0, lean: 0, spine: 0, bob: 0, hipX: 0 }); p.lidL = p.lidR = 1.2; } }), 43.478);
    const fl = Math.exp(-Math.max(0, t - 43.9) / 0.05) * (t > 43.9 ? 1 : 0);
    if (fl > 0.01) glow(ctx, 540, 900, 300, '#e0e8ff', 0.5 * fl);
}, { post: { grade: 'rgba(60,20,20,0.15)', vig: 1.3 } });

// ---------------------------------------------------------------- 44.348 – 46.087  GONG + CRASH · the climax: the shutters burst, rain pours in, the convulsion in silhouette against the lightning
shot(44.348, 46.087, (ctx, tl, t) => {
    const lt = Math.max(...evsIn('drop_melody', t - 0.5, t + 0.01).map(e => Math.exp(-(t - e.t) / 0.07)), Math.exp(-(t - 44.348) / 0.15), 0);
    const c = hpCam([[0, { x: 0, y: 0, z: 1.2 }], [1.739, { x: 0, y: -20, z: 1.0 }]], tl, t, { drift: 5, shake: 18 * Math.exp(-tl / 0.3) + 4, punch: 0.1 });
    L(ctx, c, 0.6, () => {
        ctx.fillStyle = vgr(ctx, -300, 2200, [[0, col(mix('#0a0c20', '#c8d4ff', lt))], [1, '#04040a']]); ctx.fillRect(-400, -400, 1900, 2800);
        // the window frame and the burst shutters swinging
        const sw = Math.sin((t - 44.348) * 9) * Math.exp(-(t - 44.348) * 1.5);
        for (const sd of [-1, 1]) { const hx = sd < 0 ? 140 : 940, w = (260 + 40 * sw) * sd; hpInk(ctx, () => { ctx.beginPath(); ctx.moveTo(hx, 260); ctx.lineTo(hx + w, 300); ctx.lineTo(hx + w, 1220); ctx.lineTo(hx, 1260); ctx.closePath(); }, '#140a08', { lw: 4 }); }
        if (lt > 0.1) { ctx.strokeStyle = `rgba(240,245,255,${lt})`; ctx.lineWidth = 6; ctx.beginPath(); let x = 640, y = 260; ctx.moveTo(x, y); const r = rngFrom(Math.floor(t * 4)); while (y < 900) { x += (r() - 0.5) * 120; y += 60 + r() * 50; ctx.lineTo(x, y); } ctx.stroke(); glow(ctx, 640, 500, 500, '#c8d8ff', 0.5 * lt); }
    });
    L(ctx, c, 1.0, () => {
        hpRain(ctx, t, 1.6, [-300, -200, 1700, 2400], { n: 360, slant: -0.3, a: 0.75 });
        hpFig(ctx, HP2.made, HPOSE(3, { x: 540, y: 1780, s: 1.4, light: LT.storm, sil: '#05030a', after: (p, tt) => { const a = pulses(evsIn('drop_melody', tt - 1, tt + 0.02).map(e => e.t), tt, 0.1); p.lean = -0.25 - 0.15 * a; p.pitch = -0.3; p.head = -0.2 * a; p.armL = { ik: [-200, -60 - 60 * a], bend: 1 }; p.armR = { ik: [200, -60 + 40 * a], bend: -1 }; p.handL = H_OPEN; p.handR = H_OPEN; } }), t);
        hpFig(ctx, HPC.ayu, HPOSE(11, { x: 160, y: 1900, s: 1.3, light: LT.storm, sil: '#05030a', after: (p) => { p.armR = { ik: [140, -60], bend: -1 }; p.lean = 0.2; } }), t);
        ctx.fillStyle = 'rgba(150,170,220,0.25)'; ctx.fillRect(-300, 1780, 1700, 600);
        for (const e of evsIn('drop_melody', t - 1.2, t + 0.01)) hpRipple(ctx, 540 + (hash(e.t) - 0.5) * 700, 1830, t, e.t, 220, 0.2, 3, 0.8);
    });
}, { post: { grade: 'rgba(30,40,120,0.2)', vig: 1.15 } });

// ---------------------------------------------------------------- 46.087 – 47.826  the village puddles: each drop of the melody shatters a reflection of a lit window
shot(46.087, 47.826, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 200, z: 1.0 }], [1.739, { x: 0, y: 120, z: 1.1 }]], tl, t, { drift: 3 });
    setStreet(ctx, t, c, { tod: 'night', near: false, puddles: [] });
    L(ctx, c, 1.0, () => {
        hpRain(ctx, t, 1.0, [-300, -200, 1700, 2400], { n: 220, slant: -0.2, a: 0.55 });
        // a big puddle in the foreground, reflecting the gate, lanterns and a figure carrying a lamp toward the sick house
        hpPuddle(ctx, 540, 1720, 560, 150, t, evsIn('drop_melody', t - 1.4, t + 0.01).map(e => ({ t: e.t, x: 540 + (hash(e.t * 7) - 0.5) * 700, y: 1720 + (hash(e.t * 3) - 0.5) * 120, R: 320 })), { c0: 'rgba(70,70,110,0.75)', c1: 'rgba(16,14,30,0.85)', reflect: (cx) => {
            const brk = decayFrom('drop_melody', t, 0.25);
            cx.save(); cx.translate(Math.sin(t * 20) * 14 * brk, 0); cx.translate(0, 1720 * 2 - 140); cx.scale(1, -1); cx.globalAlpha = 0.7;
            hpCandiBentar(cx, 540, 1720, 0.5, { c: '#2a1416', rim: 'rgba(255,160,100,0.7)', brick: true }); glow(cx, 540, 1640, 260, '#ffa050', 0.5);
            hpLantern(cx, 330, 1300, 120, 0.7, t, { seed: 4 }); hpLantern(cx, 760, 1300, 120, 0.7, t, { seed: 5 });
            cx.restore(); hpWarp(cx, t, 0.3 + 0.8 * brk, 0.03, 18, 5, 6); } });
        // feet running through, splashing on the kicks
        const rx = lerp(-200, 1300, span(t, 46.2, 47.8));
        hpFig(ctx, bali(851, { male: true }), HPOSE(851, { style: 'march', vx: 900, x: rx, y: 1560, s: 0.85, light: LT.nightB, after: (p) => { p.handR = Object.assign({}, H_GRIP, { prop: 'oillamp' }); p.armR = { ik: [80, 60], bend: -1 }; p.lean = 0.12; } }), t);
        for (const e of evsIn('kick', t - 0.6, t + 0.01)) hpSplash(ctx, lerp(-200, 1300, span(e.t, 46.2, 47.8)) + 20, 1570, t, e.t, 0.7, Math.floor(e.t * 10), { n: 12, power: 0.8 });
    });
}, { post: { grade: 'rgba(40,40,120,0.18)', vig: 1.05 } });
