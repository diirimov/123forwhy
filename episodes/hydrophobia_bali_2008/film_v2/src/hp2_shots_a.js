// ============================================================================
// HYDROPHOBIA V2 · PART A · 0 – 16.522 s : the hook (the glass), Bali alive, the stray, the bite.
// Music: suling hook from sample 0; drop answers 1.739 / 1.848 / 1.956 (the three spasms); GONG + beat in 2.609;
// reyong 6.087; kempur + kotekan + drips 9.565; angsel 12.391/12.717; the bite on the kick + clap 14.348.
// ============================================================================
'use strict';
const HP2 = {};
HP2.made = HPC.made;
// shattering glass: shards fly out under gravity from (x, y) at te, a splash, then the water spreads
function hpShatter(ctx, x, y, t, te, s = 1, o = {}) {
    if (t < te) return;
    const u = t - te, r = rngFrom(o.seed || 77);
    hpSplash(ctx, x, y, t, te, 1.4 * s, 5, { n: 22, power: 1.3 });
    for (let i = 0; i < 18; i++) {
        const a = -Math.PI * (0.1 + r() * 0.8), v = (500 + r() * 900) * s, px = x + Math.cos(a) * v * u, py = y + Math.sin(a) * v * u + 0.5 * 3200 * u * u * s, rot = r() * 6 + u * (r() - 0.5) * 30;
        const land = y + (r() * 60 - 10) * s, yy = Math.min(py, land), sz = (8 + r() * 18) * s;
        ctx.save(); ctx.translate(px, yy); ctx.rotate(py > land ? r() * 6 : rot); ctx.globalAlpha = clamp(1.4 - u * 0.5);
        ctx.fillStyle = 'rgba(210,235,250,0.55)'; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-sz, 0); ctx.lineTo(sz * 0.3, -sz * 0.6); ctx.lineTo(sz * 0.8, sz * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
}
// Made's hook pose: big, 3/4 to the lamp, the glass in his right hand; the face overrides come from f(tt, p)
function madeHook(o, f) {
    return HPOSE(3, Object.assign({ light: LT.lamp, emo: 'fear', emoK: 0.9, after: (p, tt) => {
        Object.assign(p, { sick: 0.45, sweat: 1, yaw: 0.25, lookX: 0.15, lookY: 0.45 });
        p.handR = Object.assign({}, H_GRIP, { prop: 'glass' }); p.glassTremble = 2;
        p.handL = H_GRIP;
        if (f) f(tt, p);
    } }, o));
}
// a tremor that spikes on each suling note (E E F — B)
function hookTremor(t, base = 1) { const k = base + 2.2 * pulses(evsIn('melody', t - 1, t + 0.02).map(e => e.t), t, 0.12); return tremor(t, k, 5); }

// ---------------------------------------------------------------- 0.000 – 0.870  his hands: the glass shakes; the face above, wet with sweat
shot(0, 0.87, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 30, z: 1.0 }], [0.87, { x: 0, y: -10, z: 1.06 }]], tl, t, { drift: 3 });
    setBale(ctx, t, c, { lampX: 170, lampY: 900, rain: 1, net: 0, doorX: 800 });
    const tr = hookTremor(t, 1.2);
    L(ctx, c, 1.0, () => {
        hpFig(ctx, HP2.made, madeHook({ x: 500, y: 2900, s: 3.0 }, (tt, p) => {
            p.armR = { ik: [62 + tr.x * 1.6, -40 + tr.y * 1.6], bend: -1 }; p.armL = { ik: [-100, 165], bend: 1 }; p.handL = Object.assign({}, H_CUP, { rot: -0.6 });
            p.lookY = 0.55; p.lookX = 0.35; p.swallow = 0.4 * pulses(evsIn('melody', tt - 1, tt + 0.02).map(e => e.t), tt, 0.2); p.head = -0.04; p.pitch = 0.12;
            p.glassTremble = 2 + 4 * pulses(evsIn('melody', tt - 1, tt + 0.02).map(e => e.t), tt, 0.1);
        }), t);
    });
    // a fly-wing of foreground: the mosquito net edge, out of focus
    L(ctx, c, 1.3, () => { ctx.fillStyle = 'rgba(235,230,220,0.10)'; ctx.fillRect(900, -200, 400, 2400); });
}, { post: { grade: 'rgba(120,60,20,0.16)', vig: 0.95 } });

// ---------------------------------------------------------------- 0.870 – 1.739  close: the glass rises to his lips (the leap to B)
shot(0.87, 1.739, (ctx, tl, t) => {
    const u = easeInOut(span(t, 0.9, 1.68), 2);
    const c = hpCam([[0, { x: 20, y: 0, z: 1.0 }], [0.87, { x: 0, y: -20, z: 1.08 }]], tl, t, { drift: 3 });
    setBale(ctx, t, c, { lampX: 120, lampY: 700, rain: 1, doorX: 820 });
    hpBlurAll(ctx, 6);
    const tr = hookTremor(t, 1.4);
    L(ctx, c, 1.0, () => {
        hpFig(ctx, HP2.made, madeHook({ x: 520, y: 3240, s: 3.6 }, (tt, p) => {
            p.armR = { ik: [lerp(60, 34, u) + tr.x, lerp(60, -118, u) + tr.y], bend: -1 }; p.armL = { ik: [-60, 170], bend: 1 };
            p.glassTilt = 0.4 * u; p.lookY = lerp(0.7, 0.35, u); p.lookX = 0.25; p.pitch = lerp(0.1, -0.05, u);
            p.browIn = 1; p.lidL = p.lidR = lerp(1, 1.15, u); p.mouthOpen = 0.12 * u; p.swallow = 0.6 * u;
        }), t);
    });
}, { post: { grade: 'rgba(120,60,20,0.16)', vig: 0.95 } });

// ---------------------------------------------------------------- 1.739 – 2.609  the water touches his lips: three spasms on the drop answers
shot(1.739, 2.609, (ctx, tl, t) => {
    const sp = pulses([1.739, 1.848, 1.956], t, 0.09), any = t >= 1.739 ? 1 : 0;
    const c = hpCam([[0, { x: 0, y: -40, z: 1.12 }], [0.87, { x: 10, y: -30, z: 1.16 }]], tl, t, { drift: 2, shake: 14 * sp });
    setBale(ctx, t, c, { lampX: 120, lampY: 700, rain: 1, doorX: 820 });
    hpBlurAll(ctx, 7);
    const tr = hookTremor(t, 1.6);
    L(ctx, c, 1.0, () => {
        hpFig(ctx, HP2.made, madeHook({ x: 520, y: 3240, s: 3.6, emo: 'terror', emoK: 0.9 }, (tt, p) => {
            const s2 = pulses([1.739, 1.848, 1.956], tt, 0.09), away = easeOut(span(tt, 1.75, 2.3), 2);
            p.armR = { ik: [34 + 80 * away + tr.x + 20 * s2, -118 + 110 * away + tr.y + 30 * s2], bend: -1 }; p.armL = { ik: [-60, 160 - 60 * away], bend: 1 };
            p.glassTilt = 0.4 - 0.7 * away - 0.25 * s2; p.glassSlosh = 1.2 * s2 + 0.4 * away;
            p.spasm = clamp(0.4 + s2 * 1.2); p.swallow = clamp(0.5 + s2); p.pitch = -0.2 * s2 - 0.06; p.head = -0.08 * s2; p.neck = -0.05 * s2;
            p.lidL = p.lidR = lerp(1.15, 0.15, s2); p.browIn = 1; p.browDown = 0.5 * s2; p.mouthOpen = 0.05 + 0.25 * s2; p.mouthWide = 0.6 * s2; p.jaw = 0.1 * s2;
            p.lookY = 0.2; p.lookX = 0.2;
        }), t);
        // drops thrown off the glass rim on each spasm (from the glass, never from his mouth)
        for (const te of [1.739, 1.848, 1.956]) if (t >= te && t < te + 0.6) { const u = t - te, r = rngFrom(Math.floor(te * 1000));
            for (let i = 0; i < 6; i++) { const vx = 300 + r() * 500, vy = -300 - r() * 500; hpDrop(ctx, 720 + vx * u, 900 + vy * u + 0.5 * 3000 * u * u, 8 + r() * 6, 0.5, 1); } }
    });
    impactBloom(ctx, t, 1.739, '#ffe0b0', 0.25, 0.2);
}, { post: { grade: 'rgba(120,60,20,0.18)', vig: 1.0 } });

// ---------------------------------------------------------------- 2.609 – 3.478  GONG: he recoils from the glass, hands at his throat; the glass falls
shot(2.609, 3.478, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 40, z: 1.1 }], [0.87, { x: -20, y: 0, z: 1.0 }]], tl, t, { drift: 4, punch: 0.06 });
    const L1 = setBale(ctx, t, c, { lampX: 250, lampY: 820, rain: 1, net: 1, storm: 0.6 });
    L(ctx, c, 1.0, () => {
        hpFig(ctx, HP2.made, HPOSE(3, { x: 560, y: 2100, s: 1.75, light: LT.lamp, emo: 'terror', emoK: 1, after: (p, tt) => {
            const k = easeOut(span(tt, 2.609, 2.8), 3);
            Object.assign(p, { sick: 0.45, sweat: 1, spasm: 0.8 * (1 - span(tt, 3.0, 3.4)) + 0.3, swallow: 0.8, yaw: 0.2 });
            p.lean = -0.12 * k; p.pitch = -0.12 * k; p.head = -0.08 * k;
            p.armL = { ik: [-10, -20], bend: 1 }; p.armR = { ik: [22, -100], bend: -1 }; p.handL = H_GRIP; p.handR = H_CUP;   // fingers together at the throat
            p.lookX = 0.5; p.lookY = 0.6;
        } }), t);
        // the glass he let go of: falls out of frame bottom-right before the cut
        const gu = t - 2.609; if (gu < 0.7) { ctx.save(); ctx.translate(820 + gu * 120, 1380 + 0.5 * 3000 * gu * gu); ctx.rotate(gu * 5); hpGlass(ctx, 0, 60, 120, 200, { level: 0.6, t, slosh: 2 }); ctx.restore(); }
    });
    impactBloom(ctx, t, 2.609, '#ffd8a0', 0.35, 0.3);
}, { post: { grade: 'rgba(130,50,20,0.2)', vig: 1.0 } });

// ---------------------------------------------------------------- 3.478 – 4.348  floor level: the glass shatters, the water spreads; his face in it
shot(3.478, 4.348, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 0, z: 1.05 }], [0.87, { x: 0, y: 20, z: 1.12 }]], tl, t, { drift: 2 });
    setBale(ctx, t, c, { lampX: 220, lampY: 700, rain: 1, doorX: 760 });
    hpBlurAll(ctx, 9);
    const te = 3.52, spread = easeOut(span(t, te, te + 0.6), 2);
    L(ctx, c, 1.0, () => {
        // the mat in close-up
        ctx.fillStyle = vgr(ctx, 1150, 1920, [[0, 'rgba(60,36,16,0.6)'], [1, '#22140a']]); ctx.fillRect(-200, 1150, 1500, 900);
        ctx.fillStyle = hpPat(ctx, 'gedeg', 1.4); ctx.globalAlpha = 0.25; ctx.fillRect(-200, 1150, 1500, 900); ctx.globalAlpha = 1;
        // the puddle grows; it reflects his face (upside down, wobbling with the ripples)
        if (t >= te) hpPuddle(ctx, 540, 1480, 60 + 420 * spread, 14 + 110 * spread, t, evsIn('water', te, t + 0.01).map(e => ({ t: e.t, x: 540 + (hash(e.t) - 0.5) * 300, y: 1480, R: 200 })).concat([{ t: te, x: 540, y: 1480, R: 380 }]), { c0: 'rgba(90,70,60,0.7)', c1: 'rgba(30,20,16,0.8)', reflect: (cx) => {
            cx.save(); cx.globalAlpha = 0.7 * spread; cx.translate(540 + Math.sin(t * 6) * 8, 1400); cx.scale(1, -0.5);
            const p = HPOSE(3, { x: 0, y: -280 + 744 * 0.75, s: 0.75, light: LT.lamp, emo: 'terror', after: (q) => Object.assign(q, { sick: 0.5, sweat: 1, spasm: 0.6, lookY: 0.8 }) })(t); mgFig(cx, HP2.made, p); cx.restore();
 } });
        hpFig(ctx, HP2.made, HPOSE(3, { x: 640, y: 1330, s: 2.6, light: LT.lamp, after: (p) => Object.assign(p, { sick: 0.5 }) }), t);
        ctx.fillStyle = vgr(ctx, 0, 900, [[0, 'rgba(10,5,3,0.95)'], [1, 'rgba(10,5,3,0)']]); ctx.fillRect(-200, -200, 1500, 1100);
        // the falling glass, then the shatter
        if (t < te) { const u = t - 3.478; ctx.save(); ctx.translate(540, 1300 + u * 400); ctx.rotate(0.6 + u * 4); hpGlass(ctx, 0, 0, 140, 230, { level: 0.6, t, slosh: 2 }); ctx.restore(); }
        hpShatter(ctx, 540, 1470, t, te, 1.3);
    });
    impactBloom(ctx, t, te, '#e8f4ff', 0.3, 0.2);
}, { post: { grade: 'rgba(110,60,30,0.18)', vig: 1.0 } });

// ============================================================ helpers for crowds and offerings
// a tall offering tower (gebogan) of fruit and cakes, carried on the head; o.after hook in the rig's frame
function hpGebogan(ctx, x, y, s, seed = 1) {
    const r = rngFrom(seed * 7 + 3), cols = ['#e8c030', '#d83a2a', '#f08a30', '#6aa040', '#f2e8c8', '#c83a6a'];
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.lineTo(22, -24); ctx.lineTo(-22, -24); ctx.closePath(); }, '#c8a040', { lw: 2 });
    for (let k = 0; k < 7; k++) { const w = 40 - k * 4, yy = -30 - k * 26; for (let i = -2; i <= 2; i++) { ctx.fillStyle = cols[Math.floor(r() * cols.length)]; ellipse(ctx, i * w * 0.42, yy, 12, 12); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); } }
    ctx.strokeStyle = '#f2e8c8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -200); ctx.quadraticCurveTo(10, -240, -6, -270); ctx.stroke(); ctx.fillStyle = '#fff6e0'; ellipse(ctx, -6, -272, 10, 7); ctx.fill();
    ctx.restore();
}
const withOffering = (seed) => (p) => { p.prop = { after: (ctx, J) => hpGebogan(ctx, J.headC[0], J.headC[1] - 80, 1.0, seed) }; };
// draw a list of people back-to-front; each: { ch, pose (fn) }, sorted by pose y
function hpCrowd(ctx, t, list) {
    const ps = list.map(it => ({ it, y: typeof it.y === 'number' ? it.y : 0 })).sort((a, b) => a.y - b.y);
    for (const { it } of ps) hpFig(ctx, it.ch, it.pose, t, it.o || {});
}
// a villager pose shorthand
function vp(seed, x, y, s, style, light, extra = {}) { return HPOSE(seed, Object.assign({ x, y, s, style, light }, extra)); }

// ---------------------------------------------------------------- 4.348 – 6.087  crane down over the village: penjor, the temple gate, a procession
shot(4.348, 6.087, (ctx, tl, t) => {
    const u = easeInOut(span(t, 4.348, 6.0), 2);
    const c = hpCam([[0, { x: 0, y: -520, z: 1.25 }], [1.739, { x: 0, y: 0, z: 1.0 }]], tl, t, { drift: 4 });
    setStreet(ctx, t, c, { tod: 'dusk', near: false });
    L(ctx, c, 1.0, () => {
        const ppl = [];
        for (let i = 0; i < 7; i++) { const sd = 200 + i, fem = i % 3 !== 2, x0 = 240 + i * 95 - (i % 2) * 40, yy = 1380 + (i % 2) * 40;
            ppl.push({ ch: bali(sd, { male: !fem }), y: yy, pose: HPOSE(sd, { style: 'march', carry: fem, x: (tt) => x0 - (tt - 4.348) * 60, y: yy, s: 0.42, light: LT.duskB, off: (i % 2) * BEAT, after: fem ? withOffering(sd) : null }) }); }
        hpCrowd(ctx, t, ppl);
        hpDog(ctx, lerp(880, 760, u), 1520, 0.32, t, { dir: -1, phase: (t - 4.348) / (BEAT * 2), moving: 1, tail: 0.9, wag: 1 });
        hpFoliage(ctx, -40, 1960, 1.3, t, { n: 8, seed: 21, rim: '#ffb080', c: '#12261a', c2: '#1a321e', drip: 2000 });
        hpFoliage(ctx, 1130, 1980, 1.1, t, { n: 6, seed: 22, kind: 'ear', rim: '#ffb080', c: '#12261a', c2: '#1a321e' });
    });
}, { post: { grade: 'rgba(120,50,60,0.12)', vig: 0.8 } });

// ---------------------------------------------------------------- 6.087 – 7.826  street level, tracking: women with offerings stepping on the kicks, a boy, the reyong
shot(6.087, 7.826, (ctx, tl, t) => {
    const c = hpCam([[0, { x: -120, y: 60, z: 1.05 }], [1.739, { x: 120, y: 40, z: 1.08 }]], tl, t, { drift: 3 });
    setStreet(ctx, t, c, { tod: 'dusk', near: false });
    L(ctx, c, 1.0, () => {
        const ppl = [];
        // a reyong player under the gate, his mallets on the reyong notes
        ppl.push({ ch: bali(311, { male: true }), y: 1350, pose: HPOSE(311, { x: 820, y: 1350, s: 0.5, light: LT.duskB, after: (p, tt) => { const h = pulses(evsIn('reyong', tt - 0.5, tt + 0.03).map(e => e.t), tt, 0.08); p.armL = { ik: [-60, 60 + h * 30], bend: 1 }; p.armR = { ik: [60, 60 + h * 30], bend: -1 }; p.head = 0.05 * h; } }) });
        for (let i = 0; i < 5; i++) { const sd = 300 + i, x0 = 1100 + i * 210;
            ppl.push({ ch: bali(sd, { male: i === 3, child: i === 4 }), y: 1640 + (i % 2) * 70, pose: HPOSE(sd, { style: 'march', carry: i < 3, x: (tt) => x0 - (tt - 6.087) * 330, y: 1640 + (i % 2) * 70, s: i === 4 ? 0.9 : 0.85, light: LT.duskB, off: (i % 2) * BEAT, emo: 'calm', after: i < 3 ? withOffering(sd) : null }) }); }
        hpCrowd(ctx, t, ppl);
        hpDog(ctx, 300 - (t - 6.087) * 120, 1800, 0.6, t, { dir: -1, phase: (t - 6.087) / (BEAT * 2), moving: 1, tail: 0.9, wag: 1, head: 0.2 });
    });
    // foreground: banana leaves dripping on the water layer, sliding past
    L(ctx, c, 1.4, () => { hpFoliage(ctx, -80, 2000, 1.4, t, { n: 7, seed: 31, rim: '#ffb080', c: '#0e1e12', c2: '#16281a', drip: 2100 }); });
}, { post: { grade: 'rgba(120,50,60,0.12)', vig: 0.85 } });

// ---------------------------------------------------------------- 7.826 – 9.565  the village edge at sunset: a stray walks out of the mist (no one knows where from)
shot(7.826, 9.565, (ctx, tl, t) => {
    const u = span(t, 7.826, 9.565);
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.739, { x: 0, y: 40, z: 1.14 }]], tl, t, { drift: 3 });
    setEdge(ctx, t, c);
    L(ctx, c, 0.85, () => {
        // the dog grows out of the mist, walking toward camera on the kicks; head low, ribs showing
        const s = lerp(0.25, 0.75, easeIn(u, 1.5)), y = lerp(1180, 1560, easeIn(u, 1.5));
        ctx.save(); ctx.globalAlpha = clamp(u * 3); hpDog(ctx, 560, y, s, t, { dir: -1, phase: (t - 7.826) / (BEAT * 2), moving: 1, head: 0.35, tail: 0.2, ears: 0.3, sil: u < 0.4 ? '#2a1418' : null, rim: '#ffb080', thin: 1 }); ctx.restore();
        fogLayer(ctx, t, 1250, 260, '#e0a0a0', 0.35 * (1 - u), 16, 12);
    });
    L(ctx, c, 1.3, () => { hpFoliage(ctx, 1100, 2000, 1.3, t, { n: 7, seed: 41, kind: 'frond', c: '#140a10', c2: '#1a0e14', detail: false, rimA: 0.4, rim: '#ffa070' }); });
}, { post: { grade: 'rgba(150,50,50,0.14)', vig: 0.95 } });

// ---------------------------------------------------------------- 9.565 – 11.304  KEMPUR · night street: the stray attacks a village dog; villagers at the gates
shot(9.565, 11.304, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 0, z: 1.12 }], [1.739, { x: 40, y: -20, z: 1.0 }]], tl, t, { drift: 3, punch: 0.05 });
    setStreet(ctx, t, c, { tod: 'night', near: false });
    L(ctx, c, 1.0, () => {
        const ppl = [[401, 160, 1360, 0.5, true], [402, 900, 1360, 0.48, false], [403, 1010, 1380, 0.5, true]].map(([sd, x, y, s, m]) => ({ ch: bali(sd, { male: m }), y, pose: HPOSE(sd, { x, y, s, light: LT.nightB, emo: 'fear', emoK: 0.8, look: x < 540 ? 1 : -1, after: (p) => { p.handR = H_CUP; p.armR = { ik: [20, -110], bend: -1 }; } }) }));
        hpCrowd(ctx, t, ppl);
        // the fight: two silhouettes in the lamp light; the lunges land on the angsel/kicks
        const lu = pulses(evsIn('kick', t - 1, t + 0.05).map(e => e.t), t, 0.12);
        glow(ctx, 540, 1540, 380, '#ffa050', 0.25);
        hpDog(ctx, 450, 1600, 0.45, t, { dir: 1, phase: 0.2, moving: 0, head: -0.2, jaw: 0.6 * lu + 0.2, snarl: 1, hackles: 1, lunge: lu, ears: -0.5, sil: '#0a0608', rim: '#ffb070' });
        hpDog(ctx, 640, 1610, 0.42, t, { dir: -1, phase: 0.6, moving: 0, head: -0.1, crouch: 0.6, jaw: 0.3, snarl: 0.6, ears: -1, tail: 0, sil: '#0a0608', rim: '#ffb070' });
    });
}, { post: { grade: 'rgba(40,50,120,0.18)', vig: 1.0 } });

// ---------------------------------------------------------------- 11.304 – 13.043  Made walks home with a lamp; the dog in his path stops and snarls on the angsel
shot(11.304, 13.043, (ctx, tl, t) => {
    const stop = t >= 12.391;
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.087, { x: 0, y: 0, z: 1.04 }], [1.2, { x: 0, y: 0, z: 1.15 }], [1.739, { x: 0, y: 0, z: 1.18 }]], tl, t, { drift: 3 });
    setStreet(ctx, t, c, { tod: 'night', near: false, puddles: [[540, 1760, 260, 40]] });
    L(ctx, c, 1.0, () => {
        hpFig(ctx, HP2.made, HPOSE(3, { style: stop ? 'stand' : 'march', x: (tt) => 640 + Math.min(tt, 12.391) * 0 - (Math.min(tt, 12.391) - 11.304) * 60, y: 1500, s: 0.75, light: LT.lamp, emo: stop ? 'fear' : 'calm', emoK: 0.8, look: -1, after: (p) => { p.handR = Object.assign({}, H_GRIP, { prop: 'oillamp' }); p.armR = { ik: [70, 60], bend: -1 }; if (stop) { p.lean = -0.05; } } }), t);
        const sn = stop ? easeOut(span(t, 12.391, 12.5), 2) : 0, hk = stop ? pulses([12.391, 12.717], t, 0.1) : 0;
        hpDog(ctx, 300 + (stop ? 0 : (12.391 - t) * -80), 1720, 0.75, t, { dir: 1, phase: (t - 11.304) / (BEAT * 2), moving: stop ? 0 : 1, head: stop ? -0.15 : 0.3, snarl: sn, jaw: 0.2 * sn + 0.3 * hk, ears: stop ? 1 : 0.4, hackles: sn, drool: 0.8, eye: 0.6 * sn, rim: '#ffb070', tail: stop ? 0.3 : 0.5, lunge: 0.4 * hk });
    });
}, { post: { grade: 'rgba(40,50,120,0.16)', vig: 1.0 } });

// ---------------------------------------------------------------- 13.043 – 14.348  his POV: the dog's head fills the frame, snarling on the kicks
shot(13.043, 14.348, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.3, { x: 0, y: 30, z: 1.3 }]], tl, t, { drift: 5, shake: 4 });
    setStreet(ctx, t, c, { tod: 'night', near: false });
    hpBlurAll(ctx, 10);
    const k = pulses(evsIn('kick', t - 1, t + 0.05).map(e => e.t), t, 0.12), u = span(t, 13.043, 14.348);
    L(ctx, c, 1.0, () => { glow(ctx, 540, 1100, 600, '#ff9040', 0.2); hpDogHeadFront(ctx, 540, 1080 + 60 * u, 2.4 + 1.4 * u + 0.15 * k, t, { snarl: 1, jaw: 0.25 + 0.35 * k, look: 0, roll: Math.sin(t * 3) * 0.04 }); });
    // the oil lamp in his shaking hand, foreground
    L(ctx, c, 1.4, () => { const tr = tremor(t, 2, 7); hpFig(ctx, HP2.made, HPOSE(3, { x: 1100 + tr.x, y: 3500, s: 2.6, light: LT.lamp, after: (p) => { p.handR = Object.assign({}, H_GRIP, { prop: 'oillamp' }); p.armR = { ik: [-30, -40], bend: -1 }; } }), t); });
}, { post: { grade: 'rgba(60,30,30,0.2)', vig: 1.1 } });

// ---------------------------------------------------------------- 14.348 – 14.783  THE BITE: silhouette against the lamp, frozen for a beat
shot(14.348, 14.783, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 0, z: 1.12 }], [0.435, { x: 0, y: 0, z: 1.06 }]], tl, t, { shake: 18 * Math.exp(-tl / 0.12) });
    ctx.fillStyle = rg(ctx, 540, 1150, 30, 1100, [[0, '#ffd8a0'], [0.4, '#d0602a'], [1, '#2a0808']]); ctx.fillRect(0, 0, W, H);
    L(ctx, c, 1.0, () => {
        hpFig(ctx, HP2.made, HPOSE(3, { x: 600, y: 1700, s: 1.0, light: LT.lamp, sil: '#0a0406', after: (p) => { p.lean = -0.18; p.armR = { ik: [150, -120], bend: -1 }; p.armL = { ik: [-120, 40], bend: 1 }; p.handR = H_OPEN; p.footL = [-80, -40]; } }), t);
        ctx.save(); ctx.translate(430, 1700); ctx.rotate(-0.35); ctx.translate(-430, -1700); hpDog(ctx, 430, 1700, 0.85, t, { dir: 1, phase: 0.1, moving: 0, head: 0.1, jaw: 0.1, snarl: 1, lunge: 1, ears: -0.6, sil: '#0a0406', tail: 0 }); ctx.restore();
    });
    impactBloom(ctx, t, 14.348, '#ffffff', 0.6, 0.15);
}, { post: { grade: 'rgba(160,20,20,0.25)', vig: 1.1 } });

// ---------------------------------------------------------------- 14.783 – 16.522  home: he shrugs off the wound; Ayu in the doorway; rain off the eaves
shot(14.783, 16.522, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 60, y: 0, z: 1.08 }], [1.739, { x: -20, y: -20, z: 1.0 }]], tl, t, { drift: 3 });
    setCourt(ctx, t, c, { tod: 'night', statues: false, puddles: [[540, 1760, 300, 46]] });
    L(ctx, c, 1.0, () => {
        hpRain(ctx, t, 0.6, [-200, 0, 1500, 1920], { n: 160, slant: -0.1, a: 0.4, seed: 9 });
        hpFig(ctx, HPC.ayu, HPOSE(11, { x: 300, y: 1560, s: 0.85, light: LT.lamp, emo: 'worry', emoK: 0.9, look: 1, after: (p) => { p.handL = H_CUP; p.armL = { ik: [-10, -40], bend: 1 }; } }), t);
        hpFig(ctx, HP2.made, HPOSE(3, { x: 700, y: 1640, s: 0.95, light: LT.lamp, emo: 'calm', flip: true, after: (p, tt) => { const w = Math.sin((tt - 14.783) / BEAT * Math.PI) ; p.armR = { ik: [120 + 30 * w, 0], bend: -1 }; p.handR = H_OPEN; p.smile = 0.3; p.lookX = -0.4; } }), t);
    });
    L(ctx, c, 1.3, () => { ctx.fillStyle = '#120a08'; ctx.fillRect(-300, -200, 1700, 260); hpInk(ctx, () => { ctx.beginPath(); ctx.moveTo(-300, 60); ctx.lineTo(1400, 60); ctx.lineTo(1400, 90); ctx.lineTo(-300, 90); ctx.closePath(); }, '#2a1a10');
        for (const e of evsIn('water', t - 1.2, t + 0.9)) hpFallingDrop(ctx, 80 + hash(e.t * 5) * 920, 92, 1780, t, e.t, 1.4, { squash: 0.15 }); });
}, { post: { grade: 'rgba(40,50,110,0.14)', vig: 1.0 } });
