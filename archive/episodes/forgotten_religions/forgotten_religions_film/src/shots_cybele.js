// ============================================================================
// STORY ONE — THE CULT OF CYBELE  (bars 2–11, 3.69–22.15 s)
// ============================================================================
'use strict';
const LCY = { x: -0.55, warm: '#ffb060', rim: '#ffcf8a', k: 1 };
const LCY_RED = { x: 0.5, warm: '#ff5a3a', rim: '#ff7a5a', k: 1 };
const ROM = crowdOf('roman', 26, 101);

// background street: sky, temple + statue far away, facades on both sides, banners, braziers, paving
function cyStreet(ctx, t, cam, o = {}) {
    withCam(ctx, cam, 0.15, () => duskSky(ctx, t, { sy: 1000, top: o.red ? '#1a0306' : undefined, mid: o.red ? '#6a0a12' : undefined }));
    withCam(ctx, cam, 0.35, () => {
        templeMM(ctx, 540, 1180, 0.62, t, 1);
        cybeleStatue(ctx, 540, 1110, 0.3, t, { eye: o.eye || 0 });
        insula(ctx, -260, 1180, 420, 640, 3, LCY, t, { tint: '#8a3a1a', light: 0.7 });
        insula(ctx, 920, 1180, 420, 700, 4, LCY, t, { tint: '#9a4a22', light: 0.6 });
    });
    withCam(ctx, cam, 0.6, () => {
        insula(ctx, -420, 1330, 520, 900, 7, LCY, t, { tint: '#7a2a14' });
        insula(ctx, 980, 1330, 560, 960, 8, LCY, t, { tint: '#8a3018' });
        banner(ctx, 150, 1330, 820, t, CY.crimson, 2); banner(ctx, 930, 1330, 860, t, '#b8282a', 5);
        fogLayer(ctx, t, 1260, 180, '#ff8a4a', 0.18, 20, 17, 1.2);
    });
    withCam(ctx, cam, 0.85, () => romanPaving(ctx, 1320, t, { petals: 70, seed: 9 }));
}

// ----------------------------------------------------------------------------- C1 (bar 2): the procession, Marcus watches
shot(SB(2), SB(3), (ctx, lt, t) => {
    const cam = { x: lerp(-40, 40, lt / 2), y: 0, z: 1.02 };
    cyStreet(ctx, t, cam);
    // procession of Galli crossing the middle ground, each step on a kick
    withCam(ctx, cam, 0.75, () => {
        const walk = walkOnKicks(t, SB(2), SB(4), 60);
        [C2.gallus1, C2.gallus2, C2.gallus3, C2.gallus1].forEach((ch, i) => {
            const x = -180 + i * 300 + walk.dist * 0.9, y = 1500, s = 0.62;
            shadowEll(ctx, x, y, 120 * s);
            const pose = i % 2 ? cymbalPose(t, i, {}) : drummerPose(t, i, {});
            fig(ctx, i === 3 ? C2.gallus3 : ch, tt => P(Object.assign(i % 2 ? cymbalPose(tt, i) : drummerPose(tt, i), { x: -180 + i * 300 + walkOnKicks(tt, SB(2), SB(4), 60).dist * 0.9, y, s, light: LCY, bob: walkOnKicks(tt, SB(2), SB(4), 60).bob })), t);
        });
        // spectators behind (back row)
        for (let i = 0; i < 6; i++) { const ch = ROM[i], x = 40 + i * 190, s = 0.5; fig(ctx, ch, tt => P(Object.assign(cyDance(tt, i, 0.15, i % 4), { x, y: 1420, s, light: LCY, pray: false, armL: arm(-40, 60, 1), armR: arm(40, 60, -1), handL: H_REL, handR: H_REL, yaw: Math.sin(i) * 0.4 })), t); }
    });
    // Marcus, foreground right: head turns with the claps, eyes follow the drums
    const hs = headSnaps(t, 'clap', SB(2), SB(3), 0.6, 2);
    fig(ctx, C2.marcus, tt => { const h = headSnaps(tt, 'clap', SB(2), SB(3), 0.6, 2); return P({ x: 820, y: 1960, s: 1.15, light: LCY, pray: false, armL: arm(-50, 110, 1), armR: arm(60, 100, -1), handL: H_REL, handR: H_REL, yaw: -0.45 + h.yaw * 0.4, head: h.head * 0.5, lookX: -0.6, lidL: 1.15, lidR: 1.15, browIn: 0.3, mouthOpen: 0.08 + 0.1 * clapP(tt) }); }, t);
    petalsFalling(ctx, t, 26, 3, 0.9);
});

// ----------------------------------------------------------------------------- C2 (bar 3): drums rise / Marcus close-up
shot(SB(3), SS(3, 8), (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1 + lt * 0.04 };
    withCam(ctx, cam, 0.3, () => { duskSky(ctx, t, { sy: 760 }); insula(ctx, -100, 1250, 620, 900, 12, LCY, t, { tint: '#7a2a14' }); insula(ctx, 560, 1250, 640, 1000, 13, LCY, t, { tint: '#8a3a1a' }); });
    withCam(ctx, cam, 0.6, () => { brazier(ctx, 160, 1500, 1.3, t, 1, 2, 0.4 * bassP(t)); brazier(ctx, 930, 1520, 1.2, t, 1, 5, 0.4 * bassP(t)); romanPaving(ctx, 1500, t, { petals: 30 }); });
    withCam(ctx, cam, 1, () => {
        // two Galli in medium shot raising the drums; strokes land on the kicks
        const up = easeOut(span(t, SB(3), SB(3) + 0.35), 3);
        [[C2.gallus2, 300, 0], [C2.gallus1, 760, 1]].forEach(([ch, x, i]) => {
            shadowEll(ctx, x, 1900, 200);
            fig(ctx, ch, tt => { const p = drummerPose(tt, i); p.armL = arm(-150, lerp(60, -250, up), 1); return P(Object.assign(p, { x, y: 1990, s: 1.25, light: LCY, yaw: i ? -0.3 : 0.3, lidL: 0.55, lidR: 0.55, mouthOpen: 0.3 * kickP(tt) })); }, t);
        });
    });
});
shot(SS(3, 8), SB(4), (ctx, lt, t) => {
    // Marcus close-up: fascinated; the eyes widen on the tok fill (3·12)
    withCam(ctx, { x: 0, y: 0, z: 1 }, 0.3, () => { duskSky(ctx, t, { sy: 700 }); });
    withCam(ctx, { x: 0, y: 0, z: 1 }, 0.5, () => { for (let i = 0; i < 7; i++) { const x = -60 + i * 190; fig(ctx, ROM[i + 6], tt => P(Object.assign(cyDance(tt, i, 0.5, i % 4), { x, y: 1260, s: 0.45, light: LCY })), t); } brazier(ctx, 900, 1280, 0.8, t, 1, 7); });
    ctx.fillStyle = 'rgba(40,6,10,0.35)'; ctx.fillRect(0, 0, W, H);
    const wide = hitEnv(t, SS(3, 12), { antic: 0.08, settle: 0.4 });
    fig(ctx, C2.marcus, tt => { const w = hitEnv(tt, SS(3, 12), { antic: 0.08, settle: 0.4 }); return P({ x: 560, y: 3020, s: 2.9, light: LCY, pray: false, armL: arm(-40, 140, 1), armR: arm(40, 140, -1), yaw: -0.25 + 0.1 * Math.sin(tt * 2), lookX: -0.4 + 0.5 * w, lookY: -0.1, lidL: lerp(1.05, 1.4, clamp(w)), lidR: lerp(1.05, 1.4, clamp(w)), browIn: 0.2, browOut: 0.6 * w, mouthOpen: 0.08 + 0.22 * clamp(w), smile: 0.15 * w, pitch: -0.1 }); }, t);
    glow(ctx, 200, 900, 500, '#ff8a3a', 0.25 + 0.15 * hatP(t));
    petalsFalling(ctx, t, 14, 8, 0.8);
});

// ----------------------------------------------------------------------------- C3 (bar 4): the colossal Cybele between her lions
shot(SB(4), SB(5), (ctx, lt, t) => {
    const cam = { x: 0, y: lerp(120, -60, easeInOut(lt / 1.85, 2)), z: 1 };
    withCam(ctx, cam, 0.2, () => duskSky(ctx, t, { sy: 1400, horizon: 1700 }));
    withCam(ctx, cam, 0.5, () => { column(ctx, 70, 1900, 300, 90); column(ctx, 1010, 1900, 300, 90); });
    withCam(ctx, cam, 0.7, () => {
        const eye = noteOn('echo', t, 0.5) * 0.6;
        lion(ctx, 130, 1650, 0.95, false, t, 0.4 * bassP(t)); lion(ctx, 950, 1650, 0.95, true, t, 0.4 * bassP(t));
        cybeleStatue(ctx, 540, 1700, 0.98, t, { eye });
        brazier(ctx, 110, 1840, 1.1, t, 1, 3, 0.8 * bassP(t)); brazier(ctx, 970, 1840, 1.1, t, 1, 6, 0.8 * bassP(t));
    });
    // worshippers' raised hands in the foreground silhouette, rising with the melody
    withCam(ctx, cam, 1, () => { for (let i = 0; i < 5; i++) { const x = 80 + i * 230; fig(ctx, ROM[i + 12], tt => P(Object.assign(cyDance(tt, i, 0.7, 0), { x, y: 2420, s: 1.0, light: LCY, sil: '#1a0508' })), t); } });
    godRays(ctx, 540, 560 + cam.y * 0.3, 16, 1500, t, '#ffd08a', 0.12, Math.PI, 0, 4);
});

// ----------------------------------------------------------------------------- C4 (bar 5): cymbals clash, dancing begins
shot(SB(5), SS(5, 8), (ctx, lt, t) => {
    // insert: a pair of hands with bronze cymbals; they meet on the claps (5·4)
    fill(ctx, '#200508');
    glow(ctx, 540, 900, 900, '#d0602a', 0.5);
    fogLayer(ctx, t, 900, 500, '#ff8a3a', 0.2, 20, 3, 1.5);
    const p = cymbalPose(t, 0, {});
    p.armL = arm(-lerp(150, 30, clamp(1 - (p.cymFlash > 0 ? 0 : 0))) * 1, -140, 1);
    const cp2 = cymbalPose(t, 0, {});
    fig(ctx, C2.gallus2, () => P(Object.assign(cp2, { x: 540, y: 2350, s: 2.0, light: LCY, lidL: 0.5 + 0.7 * (cp2.cymFlash || 0), lidR: 0.5 + 0.7 * (cp2.cymFlash || 0), browOut: 0.5 * (cp2.cymFlash || 0) })), t);
    embers(ctx, 540, 900, 700, 900, t, 0.6 + (cp2.cymFlash || 0), 40, 6);
    flash(ctx, 0.35 * (p.cymFlash || 0), '255,220,160');
});
shot(SS(5, 8), SB(6), (ctx, lt, t) => {
    const cam = { x: lerp(30, -30, lt), y: 0, z: 1.05 };
    cyStreet(ctx, t, cam);
    withCam(ctx, cam, 0.8, () => {
        for (let i = 0; i < 7; i++) {
            const x = -40 + i * 190, start = SS(5, 8) + i * 0.08, k = 0.55 * easeOut(span(t, start, start + 0.5), 2);
            shadowEll(ctx, x, 1560, 70);
            fig(ctx, ROM[i], tt => P(Object.assign(cyDance(tt, i, 0.55 * easeOut(span(tt, start, start + 0.5), 2), i % 4), { x, y: 1560, s: 0.7, light: LCY })), t);
        }
    });
    // rimshots: the women at the front snap their heads (5·11, 5·14)
    withCam(ctx, cam, 1, () => {
        [[ROM[15], 230], [ROM[17], 820]].forEach(([ch, x], i) => fig(ctx, ch, tt => P(Object.assign(cyDance(tt, i + 2, 0.7, 2), { x, y: 2080, s: 1.18, light: LCY, head: 0.3 * (layerPulse('rim', tt, { decay: 0.25 }) * (i ? 1 : -1)) })), t));
    });
    petalsFalling(ctx, t, 30, 5);
});

// ----------------------------------------------------------------------------- C5 (bar 6): tracking through the dancers
cap(SB(6) + 0.15, SB(7) - 0.05, ['With wild music', 'and ecstatic dancing.'], ['wild', 'ecstatic', 'dancing']);
shot(SB(6), SB(7), (ctx, lt, t) => {
    const cam = { x: lerp(-260, 260, easeInOut(lt / 1.85, 1.6)), y: 0, z: 1.05 };
    cyStreet(ctx, t, cam);
    const rows = [[1330, 0.42, 0.55, 9], [1530, 0.62, 0.75, 7], [1800, 0.9, 0.95, 5]];
    rows.forEach(([y, s, depth, n], r) => withCam(ctx, cam, depth, () => {
        for (let i = 0; i < n; i++) {
            const x = -300 + i * (1700 / n) + (r % 2) * 90, idx = (i * 3 + r * 7) % ROM.length;
            shadowEll(ctx, x, y, 140 * s);
            const spin = i === 2 && r === 2 ? hitEnv(t, SS(6, 3), { antic: 0.1 }) : 0;   // the bell: one dancer spins
            fig(ctx, ROM[idx], tt => P(Object.assign(cyDance(tt, i + r, 0.85, (i + r) % 4), { x, y, s, light: LCY, flip: spin > 0.5 && spin < 1.05 })), t);
        }
    }));
    withCam(ctx, cam, 1.25, () => { brazier(ctx, -120, 2000, 1.6, t, 1, 4, bassP(t)); brazier(ctx, 1250, 2000, 1.6, t, 1, 8, bassP(t)); });
    petalsFalling(ctx, t, 36, 6, 1, 1.4);
});

// ----------------------------------------------------------------------------- C6 (bar 7): Marcus joins… the FREEZE at the break (7·12)
shot(SB(7), SB(8), (ctx, lt, t) => {
    const tb = SS(7, 12);   // measured break 14.31
    const tf = Math.min(t, tb);   // everything stops at the break; only flames continue
    const cam = { x: 0, y: 0, z: 1 + 0.06 * easeOut(span(t, SB(7), tb), 2) + (t > tb ? 0.05 * easeOut(span(t, tb, tb + 0.4), 3) : 0) };
    cyStreet(ctx, tf, cam);
    withCam(ctx, cam, 0.8, () => { for (let i = 0; i < 6; i++) { const x = -20 + i * 220; fig(ctx, ROM[(i + 4) % 26], tt => P(Object.assign(cyDance(Math.min(tt, tb), i, 0.9, i % 4), { x, y: 1600, s: 0.72, light: LCY })), tf); } });
    // Marcus: hesitates on the call, joins on the echo (arms up), freezes mid-leap
    const join = easeOut(span(t, SS(7, 8), SS(7, 9)), 3);
    fig(ctx, C2.marcus, tt0 => {
        const tt = Math.min(tt0, tb), j = easeOut(span(tt, SS(7, 8), SS(7, 9)), 3);
        const d = cyDance(tt, 1, 0.9 * j, 0);
        const hes = { pray: false, armL: arm(-50, 100, 1), armR: arm(30, 20, -1), handR: H_REL, handL: H_REL, yaw: Math.sin(tt * 4) * 0.3, lookX: Math.sin(tt * 3) * 0.6, browIn: 0.5, lidL: 1.1, lidR: 1.1 };
        const p = j < 0.01 ? hes : Object.assign(d, { smile: 0.5 * j, lidL: 1.2, lidR: 1.2, mouthOpen: 0.3 * j });
        return P(Object.assign(p, { x: 540, y: 2050, s: 1.25, light: LCY }));
    }, t);
    if (t > tb) { // the held breath: dim, letterbox, embers keep falling
        const k = easeOut(span(t, tb, tb + 0.15), 2);
        ctx.fillStyle = `rgba(20,2,6,${0.35 * k})`; ctx.fillRect(0, 0, W, H); letterbox(ctx, k);
        embers(ctx, 540, 1200, 900, 900, t, k, 40, 11);
    }
});

// ----------------------------------------------------------------------------- C7 (bar 8): IMPACT — the whole city dances around the goddess
shot(SB(8), SB(9), (ctx, lt, t) => {
    const ti = SB(8);
    const cam = { x: 0, y: lerp(-80, 40, easeOut(lt / 1.85, 2)), z: lerp(1.12, 1.0, easeOut(lt / 1.85, 3)) };
    const sh = shake(t, 14 * Math.exp(-(t - ti) / 0.25), 3);
    cam.x += sh.x; cam.y += sh.y;
    withCam(ctx, cam, 0.2, () => duskSky(ctx, t, { sy: 600, horizon: 900 }));
    withCam(ctx, cam, 0.45, () => { templeMM(ctx, 540, 780, 0.5, t, 1.4); lion(ctx, 290, 860, 0.5, false, t, bassP(t)); lion(ctx, 790, 860, 0.5, true, t, bassP(t)); cybeleStatue(ctx, 540, 880, 0.55, t, { eye: noteOn('lead', t, 0.3) * 0.5 }); });
    // concentric rings of dancers seen from above the crowd: the rings move together (unison)
    const rings = [[980, 0.3, 11, 0.6], [1180, 0.4, 9, 0.75], [1430, 0.55, 7, 0.9], [1760, 0.8, 5, 1.05]];
    rings.forEach(([y, s, n, depth], r) => withCam(ctx, cam, depth, () => {
        if (r === 0) romanPaving(ctx, 900, t, { petals: 120, seed: 21 });
        for (let i = 0; i < n; i++) {
            const x = 540 + (i - (n - 1) / 2) * (1100 / n) * (1 + r * 0.25), idx = (i * 5 + r * 3) % ROM.length;
            shadowEll(ctx, x, y, 140 * s);
            fig(ctx, i % 4 === 1 && r === 2 ? C2.gallus2 : ROM[idx], tt => P(Object.assign(i % 4 === 1 && r === 2 ? drummerPose(tt, i) : cyDance(tt, 0, 1, 0), { x, y, s, light: LCY })), t);
        }
        if (r === 1) { brazier(ctx, 40, 1250, 0.8, t, 1, 2, 1.5 * hitPulse(t, ti, { decay: 0.5 })); brazier(ctx, 1040, 1250, 0.8, t, 1, 9, 1.5 * hitPulse(t, ti, { decay: 0.5 })); }
    }));
    petalsFalling(ctx, t, 60, 12, 1, 1.6);
    flash(ctx, 0.6 * Math.exp(-(t - ti) / 0.12), '255,214,150');
});

// ----------------------------------------------------------------------------- C8 (bar 9): the light turns red; crimson cloths rise
cap(SB(9) + 0.2, SB(10) - 0.12, ['One sacred festival', 'was called…'], ['sacred', 'festival']);
shot(SB(9), SB(10), (ctx, lt, t) => {
    const red = easeInOut(span(t, SB(9), SB(9) + 1.2), 2);
    const cam = { x: lerp(40, -20, lt / 1.85), y: 0, z: 1.05 + lt * 0.02 };
    cyStreet(ctx, t, cam, { red: red > 0.5 });
    ctx.fillStyle = `rgba(120,0,20,${0.35 * red})`; ctx.globalCompositeOperation = 'multiply'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
    withCam(ctx, cam, 0.85, () => {
        // two priests lift long crimson cloths on poles; they rise with each echo
        [[230, 1], [850, -1]].forEach(([x, sd], i) => {
            const lift = easeOut(span(t, SS(9, 8), SS(9, 10)), 3) * 0.6 + 0.4 * easeOut(span(t, SB(9), SB(9) + 0.5), 2);
            cloth(ctx, x - 200, 1500 - 760 * lift, 400, 760 * lift, t, { color: '#8e0f1e', wind: 0.8, seed: 3 + i, a: 0.95 });
            fig(ctx, i ? C2.gallus3 : C2.gallus1, tt => P({ x, y: 1640, s: 0.72, light: LCY_RED, pray: false, armL: arm(-80, -260, 1), armR: arm(80, -260, -1), handL: H_GRIP, handR: H_GRIP, lidL: 0.4, lidR: 0.4, head: 0.05 * Math.sin(tt * 2), bob: -kickP(tt) * 6 }), t);
        });
    });
    // the dancing slows into swaying (intensity falls)
    withCam(ctx, cam, 1, () => { for (let i = 0; i < 4; i++) { const x = 140 + i * 270; fig(ctx, ROM[i + 18], tt => P(Object.assign(cyDance(tt, i, lerp(0.8, 0.25, red), 3), { x, y: 2120, s: 1.05, light: LCY_RED, lidL: 0.5, lidR: 0.5 })), t); } });
});

// ----------------------------------------------------------------------------- C9 (bar 10): THE DAY OF BLOOD
cap(SB(10) + 0.12, SB(11) + 0.6, ['THE DAY OF BLOOD.'], [], { allHl: true, hlCol: '#ff4a4a', size: 82, font: 'Cinzel', weight: 700, pulse: 'kick', y: 1330 });
shot(SB(10), SB(11), (ctx, lt, t) => {
    const t0 = SB(10);
    fill(ctx, '#120204');
    const g = ctx.createRadialGradient(540, 620, 50, 540, 760, 1100); g.addColorStop(0, '#ff6a4a'); g.addColorStop(0.3, '#c8202a'); g.addColorStop(0.7, '#4a0610'); g.addColorStop(1, '#0a0103');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // the statue looms, backlit, a silhouette with burning eyes
    cybeleStatue(ctx, 540, 1350, 0.82, t, { sil: '#140206', eye: 0.7 + 0.3 * noteOn('lead', t, 0.3) });
    godRays(ctx, 540, 260, 22, 1800, t, '#ff5a4a', 0.16, Math.PI, 0, 7);
    // a giant crimson cloth unfurls from the top on the downbeat
    const un = easeOut(span(t, t0, t0 + 0.45), 3);
    cloth(ctx, -40, -40, 330, 1900, t, { color: '#8e0a18', dark: '#2a0206', light: '#d02a3a', wind: 0.5, seed: 9, unroll: un, a: 0.96 });
    cloth(ctx, 790, -40, 330, 1900, t, { color: '#8e0a18', dark: '#2a0206', light: '#d02a3a', wind: 0.5, seed: 12, unroll: un, a: 0.96 });
    cloth(ctx, -40, -60, 1160, 240 * un, t, { color: '#a01020', dark: '#300208', light: '#e0404a', wind: 0.3, seed: 15, a: 1 });
    // kneeling worshippers in long shadows
    for (let i = 0; i < 7; i++) {
        const x = 60 + i * 160, d = i * 0.06, kn = easeOut(span(t, t0 + 0.3 + d, t0 + 0.9 + d), 3);
        fig(ctx, ROM[(i * 3) % 26], tt => P({ x, y: 1940, s: 0.95, kneel: easeOut(span(tt, t0 + 0.3 + d, t0 + 0.9 + d), 3), pray: true, sil: '#0c0103', light: LCY_RED, head: 0.25 * kn, pitch: 0.4 }), t);
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.moveTo(x - 80, 1940); ctx.lineTo(x + 80, 1940); ctx.lineTo(x + 300, 2200); ctx.lineTo(x + 60, 2200); ctx.closePath(); ctx.fill();
    }
    flash(ctx, 0.55 * Math.exp(-(t - t0) / 0.1), '255,60,60');
});

// ----------------------------------------------------------------------------- C10 (bar 11): the sacred pine of Attis; crimson wipe into Mithras
shot(SB(11), SB(12), (ctx, lt, t) => {
    const cam = { x: 0, y: lerp(0, -260, easeInOut(lt / 1.85, 2)), z: 1.05 };
    withCam(ctx, cam, 0.2, () => duskSky(ctx, t, { top: '#14020a', mid: '#5a0a14', sy: 1500 }));
    withCam(ctx, cam, 0.5, () => { cybeleStatue(ctx, 540, 1500, 0.9, t, { eye: noteOn('lead', t, 0.35) * 0.6 }); });
    withCam(ctx, cam, 0.8, () => {
        // the pine (arbor intrat), wrapped in wool and violets, carried by priests on the kicks
        const walk = walkOnKicks(t, SB(11), SB(12), 50);
        const px = 140 + walk.dist * 0.6;
        ctx.save(); ctx.translate(px - 260, 1560 + walk.bob * 0.5); ctx.rotate(-2.2);
        ctx.fillStyle = '#4a2a14'; ctx.fillRect(-16, -120, 32, 760); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-16, -120, 32, 760);
        ctx.strokeStyle = '#3a2210'; ctx.lineWidth = 12; [[-1, 520], [1, 600], [-1, 660]].forEach(([sd, yy]) => { ctx.beginPath(); ctx.moveTo(0, yy); ctx.quadraticCurveTo(sd * 60, yy + 40, sd * 90, yy + 110); ctx.stroke(); });
        // umbrella crown of the stone pine
        for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI, rr = 230; ctx.fillStyle = col(mix('#2e4a22', '#14260e', (k % 3) / 3)); ellipse(ctx, Math.cos(a) * rr * 0.9 * (k % 2 ? 1 : -1) * 0.6, 700 + Math.sin(a) * 80, 120, 70, 0.3 * (k % 2 ? 1 : -1)); ctx.fill(); }
        ctx.strokeStyle = '#f0e2c8'; ctx.lineWidth = 12; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-20, 60 + k * 90); ctx.lineTo(20, 100 + k * 90); ctx.stroke(); }
        ctx.fillStyle = '#7a3aa8'; for (let k = 0; k < 22; k++) { ellipse(ctx, Math.sin(k * 2.3) * 140, 640 + Math.cos(k * 1.7) * 70, 8, 8); ctx.fill(); }
        // ribbons fluttering
        ctx.strokeStyle = '#c8202e'; ctx.lineWidth = 6; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(0, 200 + k * 140); for (let q = 1; q <= 6; q++) ctx.lineTo(30 + q * 14 + Math.sin(t * 6 + q + k) * 10, 200 + k * 140 + q * 22); ctx.stroke(); }
        ctx.restore();
        [[px - 160, C2.gallus1], [px + 200, C2.gallus2]].forEach(([x, ch], i) => fig(ctx, ch, tt => { const w = walkOnKicks(tt, SB(11), SB(12), 50); return P({ x: x, y: 1700, s: 0.85, light: LCY_RED, pray: false, armL: arm(-40, -160, 1), armR: arm(40, -160, -1), handL: H_GRIP, handR: H_GRIP, bob: w.bob, lidL: 0.4, lidR: 0.4 }); }, t));
    });
    // tok roll (11·10–15): the crimson fabric sweeps across the frame on each stroke
    const wp = easeIn(span(t, SS(11, 10), SB(12)), 2);
    if (wp > 0) cloth(ctx, lerp(-1300, -40, wp), -60, 1300, 2100, t, { color: '#7a0814', dark: '#1a0104', light: '#c0202e', wind: 1.4, seed: 4, a: 1 });
    if (wp > 0.85) { ctx.fillStyle = `rgba(0,0,0,${(wp - 0.85) / 0.15})`; ctx.fillRect(0, 0, W, H); }
});

title(SB(2) + 0.08, SB(3) + 0.5, ['THE CULT', 'OF CYBELE'], 'ROME · 204 BC – 4th CENTURY AD', { y: 360, col: '#f2b04a' });
cap(SB(4) + 0.15, SB(5) - 0.05, ['They worshipped', 'the Mother of Gods.'], ['Mother', 'Gods']);
