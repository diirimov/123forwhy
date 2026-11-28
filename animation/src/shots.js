// ============================================================================
// SHOTS — the edit. Every cut lands on a bar / beat / hit from the score.
// ============================================================================
'use strict';
const WARM = { x: -0.65, warm: '#ffc27a', rim: '#ffcf8a', k: 1, cool: '#0b1230' };
const WARMR = { x: 0.65, warm: '#ffc27a', rim: '#ffcf8a', k: 1, cool: '#0b1230' };
const MOON = { x: 0.7, warm: '#9fb4ff', rim: '#b4c8ff', k: 0.9, cool: '#05081a' };
const FIREL = { x: -0.3, warm: '#ff8a3a', rim: '#ffa050', k: 1.15, cool: '#1a0508' };
const lit = (base, o = {}) => Object.assign({}, base, o);
const beat = (bar, b) => STEP(bar, b * 4);
const kp = (t, d = 0.12) => pulse(MUSIC.kick, t, d);

// kneeling nun at depth; P overrides
function nun(ctx, x, y, s, t, o) { drawFigure(ctx, x, y, s, pose(Object.assign({ t, full: true, sway: t * 1.3 + (o.seed || 0) }, o))); }

// a lift (head-raise) envelope with a snappy ease
const liftAt = (t, ts, dur = 0.22) => backOut(span(t, ts, ts + dur), 1.4);

function vignetteDark(ctx, a = 0.6, cy = 900) {
    const g = ctx.createRadialGradient(W / 2, cy, 200, W / 2, cy, 1300);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function bokeh(ctx, t, n, seed, color = '#ffb060', a = 0.35) {
    const r = rngFrom(seed);
    for (let i = 0; i < n; i++) {
        const x = r() * W, y = 300 + r() * 1300, s = 40 + r() * 110;
        glow(ctx, x + Math.sin(t * 0.4 + i) * 20, y, s, color, a * (0.5 + 0.5 * fbm(t * 2 + i, i)));
    }
}
function floorShadow(ctx, x, y, w, a = 0.5) { ctx.save(); ctx.fillStyle = `rgba(0,0,0,${a})`; ellipse(ctx, x, y, w, w * 0.18); ctx.fill(); ctx.restore(); }

// ---------------------------------------------------------------- the chapel group used several times
function prayingRow(ctx, t, o) {
    // 5 nuns, centre one largest. o.pose(i,t) -> overrides
    const slots = [
        { x: 140, y: 1330, s: 0.82, i: 3 }, { x: 940, y: 1330, s: 0.82, i: 4 },
        { x: 315, y: 1440, s: 1.0, i: 1 }, { x: 765, y: 1440, s: 1.0, i: 2 },
        { x: 540, y: 1560, s: 1.2, i: 0 },
    ];
    slots.forEach(sl => {
        const ov = o.pose ? o.pose(sl.i, t) : {};
        floorShadow(ctx, sl.x, sl.y + 330 * sl.s, 250 * sl.s, 0.5);
        nun(ctx, sl.x, sl.y, sl.s, t, Object.assign({ seed: sl.i * 3 + 1, light: sl.x < 540 ? WARMR : WARM, eyes: 'closed', lift: 0.15, type: sl.i === 0 && o.abbessCentre ? 'abbess' : 'nun' }, ov));
    });
}

const SHOTS = [];
function shot(a, b, fn, extra = {}) { SHOTS.push(Object.assign({ a, b, fn }, extra)); }

// =============================================================== 0 HOOK
// S01 exterior, push to the lit window, whip in
shot(0, BAR(1), (ctx, lt, t, d) => {
    const p = easeInOut(span(lt, 0, d), 2.2), whip = easeIn(span(lt, d - 0.22, d), 3);
    const cam = { x: lerp(0, 20, p), y: lerp(0, -40, p), z: lerp(1.0, 1.45, p) + whip * 2.6, r: 0 };
    withCam(ctx, cam, 0.25, () => nightSky(ctx, t, { mx: 790, my: 300 }));
    withCam(ctx, cam, 1, () => { conventExterior(ctx, t, { base: 1520, lit: 1 + whip, belfry: pulseAt([0], t, 0.6) }); fogLayer(ctx, t, 1500, 300, '#6a7aa8', 0.5, 30, 2); });
    withCam(ctx, cam, 1.5, () => { graveyard(ctx, t, 1760, 4, 1.1); deadTree(ctx, 40, 1830, 1.6, 3, t); });
    withCam(ctx, cam, 1.9, () => { fogLayer(ctx, t * 1.3, 1800, 360, '#2a3050', 0.7, 50, 6); });
    if (whip > 0) { ctx.fillStyle = `rgba(255,200,130,${whip * 0.9})`; ctx.fillRect(0, 0, W, H); }
}, { grade: 'rgba(40,60,120,0.3)' });

// S02 praying row; centre nun lifts head on the 8th 16th of bar 1; the rest follow on the impact (bar 2)
shot(BAR(1), beat(2, 2), (ctx, lt, t, d) => {
    const imp = pulseAt([BAR(2)], t, 0.18);
    const cam = { x: 0, y: lerp(30, -10, easeOut(span(lt, 0, d))), z: lerp(1.06, 1.16, span(lt, 0, d)) + 0.06 * imp, r: 0 };
    const sh = shake(t, 10 * imp);
    cam.x += sh.x; cam.y += sh.y;
    withCam(ctx, cam, 0.4, () => chapel(ctx, t, { k: 0.8 }));
    withCam(ctx, cam, 0.4, () => { ctx.fillStyle = 'rgba(5,5,12,0.45)'; ctx.fillRect(-500, -500, 2200, 3000); });
    withCam(ctx, cam, 1, () => {
        dustMotes(ctx, t, 50, [0, 300, 1080, 1500], '#ffe3b0', 4, 0.5);
        prayingRow(ctx, t, {
            pose: (i, t) => {
                const ts = i === 0 ? STEP(1, 8) : BAR(2) + (i - 1) * 0.035;
                const l = liftAt(t, ts, i === 0 ? 0.5 : 0.16);
                return { lift: lerp(0.15, 1, l), eyes: l > 0.5 ? 'possessed' : 'closed', glow: l * 0.6, tilt: i === 0 ? 0 : (i % 2 ? 0.06 : -0.06) * l };
            }
        });
    });
    withCam(ctx, cam, 1.6, () => { candle(ctx, 60, 1900, 1.5, t, { seed: 1, h: 220 }); candle(ctx, 1030, 1950, 1.6, t, { seed: 2, h: 260 }); });
    if (imp > 0.5) { ctx.fillStyle = `rgba(255,230,200,${(imp - 0.5) * 0.6})`; ctx.fillRect(0, 0, W, H); }
});

// =============================================================== FIRST SIGNS
// S03 candle close-up: the flame bends on the kicks, turns faintly blue
shot(beat(2, 2), BAR(3) + 0.909, (ctx, lt, t, d) => {
    const cam = { x: 0, y: lerp(20, -30, span(lt, 0, d)), z: lerp(1.0, 1.12, span(lt, 0, d)), r: lerp(-0.02, 0.02, span(lt, 0, d)) };
    ctx.fillStyle = '#07060b'; ctx.fillRect(0, 0, W, H);
    withCam(ctx, cam, 0.3, () => { bokeh(ctx, t, 14, 3, '#ff9f45', 0.25); });
    // nun's face, soft & dark, behind the flame
    withCam(ctx, cam, 0.6, () => {
        ctx.save(); ctx.filter = 'blur(5px)'; ctx.globalAlpha = 0.55;
        drawFigure(ctx, 700, 1650, 2.2, pose({ t, eyes: 'down', lift: 0.6, turn: -0.2, light: WARM, arms: 'pray' }));
        ctx.restore();
    });
    const wild = 0.9 * kp(t, 0.18), blue = smooth(span(t, BAR(3) + 0.4, BAR(3) + 1.0)) * 0.6;
    withCam(ctx, cam, 1, () => candle(ctx, 420, 1700, 3.2, t, { seed: 5, h: 260, wild, blue, lean: -wild * 0.5 }));
});
// S04 the shadow on the wall moves on its own
shot(BAR(3) + 0.909, BAR(4), (ctx, lt, t, d) => {
    const cam = { x: lerp(-60, 60, easeInOut(span(lt, 0, d))), y: 0, z: 1.05, r: 0 };
    withCam(ctx, cam, 0.8, () => {
        stoneWall(ctx, -400, -400, 2000, 2800, -0.15);
        glow(ctx, 200, 1400, 900, '#ff9a40', 0.45);
        // the shadow: same nun, but it turns its head and lifts a hand
        const turn = easeInOut(span(lt, 0.25, 0.7));
        ctx.save(); ctx.filter = 'blur(2.5px)'; ctx.globalAlpha = 0.88;
        ctx.translate(640, 1350); ctx.transform(1, 0, -0.18, 1, 0, 0);
        drawFigure(ctx, 0, 0, 1.55, pose({ t, sil: '#050307', light: { x: 0, k: 0, warm: '#000', rim: '#000' }, turn: turn * 0.8, tilt: turn * 0.35, lift: 1, arms: { L: [-90, -110 - turn * 280, 'claw'], R: [40, -150, 'fist'] } }));
        ctx.restore();
    });
    withCam(ctx, cam, 1.4, () => {
        nun(ctx, 230, 1820, 1.25, t, { light: lit(WARM, { x: -0.9 }), eyes: 'closed', lift: 0.2, turn: 0.35 });
        candle(ctx, 40, 1500, 1.0, t, { seed: 7, h: 200, wild: 0.3 * kp(t, 0.15) });
    });
});
// S05 the abbess notices (bar 4: the Phrygian slip + bell)
shot(BAR(4), BAR(4) + 0.909, (ctx, lt, t, d) => {
    const cam = { x: 0, y: -40, z: lerp(1.0, 1.22, easeOut(span(lt, 0, d))), r: 0 };
    withCam(ctx, cam, 0.4, () => { chapel(ctx, t, { k: 0.7 }); ctx.fillStyle = 'rgba(5,5,12,0.55)'; ctx.fillRect(-500, -500, 2200, 3000); });
    withCam(ctx, cam, 1, () => {
        const look = easeInOut(span(lt, 0.15, 0.4));
        drawFigure(ctx, 540, 1700, 2.0, pose({ t, type: 'abbess', light: WARM, eyes: look > 0.1 ? 'open' : 'down', lookX: look * 0.9, brow: look * 0.8, lift: lerp(0.6, 1, look), turn: look * 0.25, arms: 'pray' }));
    });
    withCam(ctx, cam, 1.5, () => candle(ctx, 960, 1850, 1.4, t, { seed: 8, h: 220 }));
});
// S06 her hand opens, the rosary falls
shot(BAR(4) + 0.909, BAR(5), (ctx, lt, t, d) => {
    const cam = { x: 0, y: lerp(-100, 200, easeIn(span(lt, 0.2, d))), z: 1.0, r: 0 };
    ctx.fillStyle = '#0a080d'; ctx.fillRect(0, 0, W, H);
    withCam(ctx, cam, 0.5, () => bokeh(ctx, t, 10, 9, '#ff9f45', 0.22));
    withCam(ctx, cam, 1, () => {
        const P = pose({ t, light: WARM, type: 'abbess' });
        const open = easeOut(span(lt, 0.12, 0.3));
        ctx.save(); ctx.translate(540, 800); ctx.scale(3.2, 3.2);
        sleeve(ctx, P, -260, -230, -150, -90, -40, -40, PAL.habit);
        hand(ctx, P, -26, -34, 0.45, open > 0.5 ? 'open' : 'fist', t, 3);
        ctx.restore();
        // rosary: held -> released at rel, beads fall with stagger
        const rel = BAR(4) + 0.909 + 0.2;
        const pts = [];
        for (let i = 0; i <= 30; i++) {
            const u = i / 30;
            let x = 540 + 30 + Math.sin(u * Math.PI) * 110 - u * 40, y = 820 + Math.sin(u * Math.PI) * 260 + u * 140;
            const tf = t - rel - (1 - Math.sin(u * Math.PI)) * 0.03;
            if (tf > 0) { y += 0.5 * 4200 * tf * tf; x += Math.sin(i) * tf * 60; }
            pts.push([x, y]);
        }
        ctx.save(); ctx.translate(570, 860); ctx.scale(1.8, 1.8); ctx.translate(-570, -860); rosary(ctx, pts, t); ctx.restore();
    });
});
// S07 beads hit the floor (bar 5) ... then trembling hands
shot(BAR(5), BAR(5) + 0.68, (ctx, lt, t, d) => {
    const hitT = BAR(5);
    const imp = pulseAt([hitT], t, 0.15);
    const cam = { x: 0, y: 0, z: 1.05 + 0.05 * imp, r: -0.04 };
    const sh = shake(t, 8 * imp); cam.x += sh.x; cam.y += sh.y;
    withCam(ctx, cam, 1, () => {
        // stone floor in perspective
        ctx.fillStyle = '#100c0c'; ctx.fillRect(-300, -300, 1700, 2600);
        ctx.strokeStyle = 'rgba(255,200,150,0.08)'; ctx.lineWidth = 3;
        for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 90, 600); ctx.lineTo(540 + i * 420, 2300); ctx.stroke(); }
        for (let j = 0; j < 7; j++) { const y = 600 + Math.pow(j / 7, 1.7) * 1700; ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(1400, y); ctx.stroke(); }
        glow(ctx, 300, 900, 900, '#ff9a45', 0.35);
        // beads scattered with bounce
        const pts = []; const r = rngFrom(4);
        for (let i = 0; i <= 30; i++) {
            const fx = 330 + i * 16 + (r() - .5) * 60, fy = 1250 + Math.sin(i * 0.5) * 60 + (r() - .5) * 30;
            const tt = t - hitT - i * 0.004;
            const bounce = tt > 0 ? Math.abs(Math.sin(tt * 18)) * Math.exp(-tt * 9) * 60 : 0;
            const fall = tt < 0 ? -(-tt) * 3000 : 0;
            pts.push([fx + (tt > 0 ? (r() - .5) * 50 * (1 - Math.exp(-tt * 8)) : 0), fy - bounce + fall]);
        }
        ctx.save(); ctx.translate(560, 1250); ctx.scale(1.9, 1.9); ctx.translate(-560, -1250); rosary(ctx, pts, t); ctx.restore();
        glow(ctx, 560, 1200, 500, '#ffb060', 0.25);
        // dust puff
        const da = imp; if (da > 0.01) { fogLayer(ctx, t, 1250, 200, '#c8a888', da * 0.6, 0, 3, 0.6); }
    });
});
shot(BAR(5) + 0.68, BAR(6), (ctx, lt, t, d) => {
    const tr = lerp(0.2, 1.6, easeIn(span(lt, 0, d), 2));
    const cam = { x: 0, y: 0, z: lerp(1.0, 1.25, easeIn(span(lt, 0, d), 2)), r: 0 };
    ctx.fillStyle = '#08070b'; ctx.fillRect(0, 0, W, H);
    withCam(ctx, cam, 0.4, () => bokeh(ctx, t, 12, 15, '#ff9f45', 0.28));
    withCam(ctx, cam, 1, () => {
        drawFigure(ctx, 540, 1000 + 112 * 3.6, 3.6, pose({ t, light: WARM, tremble: tr, eyes: 'closed', lift: 0.3, arms: 'pray', seed: 4 }));
    });
});

// =============================================================== THE CHANGE SPREADS
// S08 nun A: head snaps sideways
shot(BAR(6), STEP(6, 8), (ctx, lt, t, d) => {
    const snap = backOut(span(t, BAR(6), BAR(6) + 0.12), 2.5);
    const imp = pulseAt([BAR(6)], t, 0.12);
    const cam = { x: 0, y: -40, z: 1.0 + 0.08 * imp + 0.06 * span(lt, 0, d), r: 0.03 * imp };
    withCam(ctx, cam, 0.4, () => { chapel(ctx, t, { k: 0.8 }); ctx.fillStyle = 'rgba(5,5,12,0.5)'; ctx.fillRect(-500, -500, 2200, 3000); });
    withCam(ctx, cam, 1, () => drawFigure(ctx, 540, 1720, 2.0, pose({ t, light: WARM, tilt: snap * 0.42, turn: snap * 0.5, eyes: snap > 0.3 ? 'possessed' : 'closed', glow: snap * 0.6, lift: lerp(0.3, 1, snap), arms: 'pray', tremble: 0.6 })));
});
// S09 nun B: arches backward, silhouette against the moonlit window
shot(STEP(6, 8), BAR(7), (ctx, lt, t, d) => {
    const a = easeOut(span(lt, 0.02, 0.3), 3);
    const cam = { x: 0, y: 0, z: lerp(1.15, 1.05, span(lt, 0, d)), r: 0 };
    withCam(ctx, cam, 0.5, () => {
        ctx.fillStyle = '#05050b'; ctx.fillRect(-300, -300, 1700, 2600);
        gothicWindow(ctx, 540, 820, 560, 1200, t, { k: 1, seed: 11, c0: '#a8b8ee', c1: '#3a4888' });
        lightShaft(ctx, 540, 820, 500, 540, 2200, 900, '#9fb0ff', 0.18, t);
    });
    withCam(ctx, cam, 1, () => drawFigure(ctx, 600, 1560, 1.3, pose({ t, sil: '#06050a', light: MOON, arch: -0.55 * a, tilt: -0.55 * a, lift: 1, flip: false, arms: { L: [-210, -60 - a * 120, 'open'], R: [210, -60 - a * 120, 'open'] } })));
}, { grade: 'rgba(30,50,120,0.35)' });
// S10 nun C: the head turns too far, too fast
shot(BAR(7), STEP(7, 8), (ctx, lt, t, d) => {
    const u = span(lt, 0.06, 0.3), turn = lerp(-0.7, 0.75, backOut(u, 3)), tilt = 0.35 * easeOut(span(lt, 0.18, 0.5));
    const cam = { x: lerp(-30, 30, span(lt, 0, d)), y: 0, z: lerp(1.0, 1.1, span(lt, 0, d)), r: 0 };
    ctx.fillStyle = '#0a080c'; ctx.fillRect(0, 0, W, H);
    withCam(ctx, cam, 0.4, () => bokeh(ctx, t, 12, 21, '#ffa050', 0.3));
    withCam(ctx, cam, 1, () => drawFigure(ctx, 540, 1840, 2.9, pose({ t, light: WARMR, turn, tilt, eyes: u > 0.2 ? 'possessed' : 'open', glow: u * 0.5, lift: 1, arms: 'pray', veilWind: (turn - 0) * 0.3 })));
});
// S11 eyes cut-ins on the beats
shot(STEP(7, 8), BAR(8), (ctx, lt, t, d) => {
    const k = Math.floor((t - STEP(7, 8)) / (MUSIC.s16 * 2));    // a new cut every 8th
    const s0 = STEP(7, 8) + k * MUSIC.s16 * 2, lt2 = t - s0;
    const cam = { x: 0, y: 0, z: 1 + 0.12 * easeOut(span(lt2, 0, 0.2)), r: 0 };
    ctx.fillStyle = '#060509'; ctx.fillRect(0, 0, W, H);
    withCam(ctx, cam, 1, () => {
        const types = ['nun', 'nun', 'novice', 'nun', 'abbess', 'nun', 'nun', 'nun'];
        const sc = 6.2;
        drawFigure(ctx, 540 + (k % 2 ? 60 : -60), 960 + 364 * sc - 50, sc, pose({ t, type: types[k % 8], light: k % 2 ? WARM : WARMR, eyes: lt2 < 0.05 ? 'closed' : 'possessed', glow: 0.8, lift: 1, turn: (k % 3 - 1) * 0.2, arms: 'pray', seed: k }));
    });
    vignetteDark(ctx, 0.7, 960);
});
// S12 synchronized sway: the whole room moves as one
shot(BAR(8), BAR(9), (ctx, lt, t, d) => {
    const cam = { x: lerp(-80, 80, easeInOut(span(lt, 0, d))), y: lerp(40, -40, span(lt, 0, d)), z: 1.08 + 0.02 * kp(t), r: lerp(-0.015, 0.015, span(lt, 0, d)) };
    const ph = (t - BAR(8)) / (MUSIC.s16 * 8) * Math.PI;          // sway period = 2 beats
    withCam(ctx, cam, 0.4, () => chapel(ctx, t, { k: 0.85 }));
    withCam(ctx, cam, 1, () => {
        dustMotes(ctx, t, 40, [0, 300, 1080, 1500], '#ffe3b0', 9, 0.4);
        const sl = [[110, 1260, 0.62], [330, 1240, 0.62], [750, 1240, 0.62], [970, 1260, 0.62], [220, 1430, 0.85], [540, 1400, 0.8], [860, 1430, 0.85], [540, 1640, 1.05]];
        sl.forEach(([x, y, s], i) => {
            const sw = Math.sin(ph);
            floorShadow(ctx, x, y + 330 * s, 240 * s, 0.5);
            nun(ctx, x, y, s, t, { seed: i, light: x < 540 ? WARMR : WARM, lean: sw * 0.16, tilt: sw * 0.25, eyes: 'possessed', glow: 0.5, lift: 1, arms: { L: [-170, -330 - 60 * Math.max(0, sw), 'open'], R: [170, -330 - 60 * Math.max(0, -sw), 'open'] } });
        });
    });
    withCam(ctx, cam, 1.6, () => { candle(ctx, 80, 1980, 1.6, t, { seed: 3, h: 240, wild: 0.3 }); candle(ctx, 1010, 1930, 1.5, t, { seed: 4, h: 220, wild: 0.3 }); });
});
// S13 fear spreads: the novice backs away while the candles die on each beat
shot(BAR(9), BAR(10), (ctx, lt, t, d) => {
    const outs = [0, 1, 2, 3].map(i => smooth(span(t, beat(9, i), beat(9, i) + 0.12)));
    const dark = outs.reduce((a, b) => a + b, 0) / 4;
    const cam = { x: 0, y: 0, z: lerp(1.0, 1.18, easeIn(span(lt, 0, d))), r: 0 };
    withCam(ctx, cam, 0.35, () => { chapel(ctx, t, { k: 0.7 * (1 - dark * 0.8) }); ctx.fillStyle = `rgba(3,3,8,${0.45 + dark * 0.4})`; ctx.fillRect(-500, -500, 2200, 3000); });
    withCam(ctx, cam, 0.7, () => {
        [[150, 1350], [930, 1350], [330, 1300], [750, 1300]].forEach(([x, y], i) => nun(ctx, x, y, 0.75, t, { sil: '#07060a', light: lit(WARM, { k: 0.6 * (1 - dark) }), arms: { L: [-170, -380, 'claw'], R: [170, -380, 'claw'] }, lean: Math.sin(t * 4 + i) * 0.1, lift: 1 }));
    });
    withCam(ctx, cam, 1, () => drawFigure(ctx, 540, 1900, 2.1, pose({ t, type: 'novice', light: lit(WARM, { k: 1 - dark * 0.4 }), eyes: 'wide', brow: 1, lookX: Math.sin(t * 3) * 0.6, lean: -0.08 * easeOut(span(lt, 0, d)), mouth: 0.2, arms: 'pray', tremble: 0.8 })));
    withCam(ctx, cam, 1.5, () => {
        [[90, 1800], [330, 1960], [760, 1960], [1000, 1800]].forEach(([x, y], i) => candle(ctx, x, y, 1.1, t, { seed: 30 + i, h: 200, out: outs[i], smoke: outs[i] }));
    });
});

// =============================================================== EXORCISM
// S14 the doors burst open: priests in the light
shot(BAR(10), BAR(10) + 0.909, (ctx, lt, t, d) => {
    const open = easeOut(span(lt, 0, 0.35), 3);
    const cam = { x: 0, y: 0, z: lerp(1.0, 1.14, easeOut(span(lt, 0, d))), r: 0 };
    ctx.fillStyle = '#050407'; ctx.fillRect(0, 0, W, H);
    withCam(ctx, cam, 1, () => {
        stoneWall(ctx, -400, -400, 2000, 2800, 0.25);
        bigDoors(ctx, 540, 1000, 640, 1200, open, t);
        [[400, 1560, 1.0], [540, 1580, 1.08], [680, 1560, 1.0]].forEach(([x, y, s], i) => drawFigure(ctx, x, y, s, pose({ t, type: 'priest', sil: '#0a0708', light: lit(WARM, { x: 0, k: 0.9 * open }), full: true, lift: 1, cap: i === 1, arms: i === 1 ? { L: [-110, -120, 'book'], R: [120, -470, 'cross'] } : 'pray' })));
        // long shadows on the floor
        ctx.save(); ctx.globalAlpha = 0.6 * open; ctx.fillStyle = '#000';
        [400, 540, 680].forEach(x => { ctx.beginPath(); ctx.moveTo(x - 60, 1890); ctx.lineTo(x + 60, 1890); ctx.lineTo(x * 1.8 - 432 + 120, 2600); ctx.lineTo(x * 1.8 - 432 - 120, 2600); ctx.fill(); });
        ctx.restore();
    });
    lightShaft(ctx, 540, 600, 640, 540, 2200, 1400, '#ffd59a', 0.25 * open, t);
    dustMotes(ctx, t, 80, [200, 500, 880, 1900], '#fff0cc', 11, 0.7 * open);
});
// S15 low angle: the crucifix raised
shot(BAR(10) + 0.909, BAR(11), (ctx, lt, t, d) => {
    const raise = easeOut(span(lt, 0, 0.35));
    const cam = { x: 0, y: lerp(60, -60, span(lt, 0, d)), z: 1.05, r: 0.05 };
    withCam(ctx, cam, 0.4, () => { chapel(ctx, t, { k: 0.5 }); ctx.fillStyle = 'rgba(5,5,12,0.55)'; ctx.fillRect(-500, -500, 2200, 3000); });
    withCam(ctx, cam, 1, () => {
        drawFigure(ctx, 470, 2250, 2.6, pose({ t, type: 'priest', light: lit(WARMR, { k: 1.1 }), eyes: 'open', lookX: 0.5, lookY: -1, lift: 1, brow: 0.6, turn: 0.3, mouth: 0.4 * Math.abs(Math.sin(t * 9)), arms: { L: [-120, -100, 'book'], R: [180, -520 - 120 * raise, 'cross'] } }));
    });
    glow(ctx, 900, 260, 420, '#ffcf7a', 0.35 * raise);
});
// S16 rapid exorcism cut-ins (the clap roll): every beat, then every 8th
function exorcismBeat(ctx, t, k, lt2) {
    const zoom = 1 + 0.1 * easeOut(span(lt2, 0, 0.18));
    const cam = { x: 0, y: 0, z: zoom, r: (k % 2 ? 1 : -1) * 0.02 };
    const v = k % 6;
    ctx.fillStyle = '#060509'; ctx.fillRect(0, 0, W, H);
    withCam(ctx, cam, 1, () => {
        if (v === 0) { // nun recoils, laughing
            bokeh(ctx, t, 10, 31 + k, '#ff9f45', 0.3);
            drawFigure(ctx, 540, 1900, 2.3, pose({ t, light: WARM, arch: -0.25, tilt: -0.3, eyes: 'possessed', glow: 0.7, smile: 1, mouth: 0.7, lift: 1, arms: { L: [-200, -420, 'claw'], R: [200, -380, 'claw'] }, seed: k }));
        } else if (v === 1) { // the book, pages flicking
            ctx.fillStyle = '#120b08'; ctx.fillRect(0, 0, W, H); glow(ctx, 540, 900, 700, '#ff9f45', 0.4);
            ctx.save(); ctx.translate(540, 950); ctx.scale(6, 6); drawBook(ctx, 0, 0, pose({ light: WARM })); ctx.restore();
            for (let i = 0; i < 4; i++) { const a = ((t * 7 + i * 0.25) % 1); ctx.save(); ctx.translate(540, 950); ctx.scale(Math.cos(a * Math.PI), 1); ctx.fillStyle = `rgba(239,227,198,${0.9 - i * 0.15})`; ctx.fillRect(0, -132, 190, 264); ctx.restore(); }
            ctx.save(); ctx.fillStyle = '#5a1616'; ctx.font = '700 40px "Cormorant Garamond"'; ctx.textAlign = 'center'; ctx.fillText('EXORCIZO TE', 445, 930); ctx.restore();
        } else if (v === 2) { // priest commanding
            chapelDark(ctx, t);
            drawFigure(ctx, 540, 1900, 2.3, pose({ t, type: 'priest', light: WARMR, eyes: 'open', brow: 0.8, lookY: -0.3, mouth: 0.6, lift: 1, arms: { L: [-120, -100, 'book'], R: [160, -470, 'cross'] } }));
        } else if (v === 3) { // shadow of the cross grows over writhing silhouettes
            stoneWall(ctx, -400, -400, 2000, 2800, 0.0); glow(ctx, 540, 1700, 900, '#ff9a40', 0.45);
            ctx.save(); ctx.globalAlpha = 0.75; ctx.filter = 'blur(4px)'; drawCrucifix(ctx, 540, 1100, 7 * (0.8 + 0.3 * span(lt2, 0, 0.4)), { sil: '#030203' }); ctx.restore();
            [300, 780].forEach((x, i) => nun(ctx, x, 1700, 1.1, t, { sil: '#050407', light: WARM, arch: -0.3 * Math.sin(t * 8 + i), arms: { L: [-200, -400, 'claw'], R: [200, -380, 'claw'] } }));
        } else if (v === 4) { // a nun collapses forward
            chapelDark(ctx, t);
            const f = easeIn(span(lt2, 0, 0.3), 2);
            drawFigure(ctx, 540, 1800 + f * 120, 2.0, pose({ t, light: WARM, lean: f * 0.5, tilt: f * 0.4, eyes: 'closed', lift: 1 - f, arms: { L: [-180, -60, 'open'], R: [150, -80, 'open'] } }));
        } else { // crucifix extreme close, flare
            ctx.fillStyle = '#070508'; ctx.fillRect(0, 0, W, H);
            drawCrucifix(ctx, 540, 1250, 7.5, null, 1.4);
            glow(ctx, 540, 900, 600, '#ffe0a0', 0.4);
        }
    });
}
function chapelDark(ctx, t) { chapel(ctx, t, { k: 0.6 }); ctx.fillStyle = 'rgba(4,4,10,0.6)'; ctx.fillRect(-500, -500, 2200, 3000); }
shot(BAR(11), BAR(12), (ctx, lt, t, d) => {
    const s16 = MUSIC.s16; let k, s0;
    if (lt < s16 * 8) { k = Math.floor(lt / (s16 * 4)); s0 = BAR(11) + k * s16 * 4; }
    else if (lt < s16 * 12) { k = 2 + Math.floor((lt - s16 * 8) / (s16 * 2)); s0 = BAR(11) + s16 * 8 + (k - 2) * s16 * 2; }
    else { k = 4 + Math.floor((lt - s16 * 12) / s16); s0 = BAR(11) + s16 * 12 + (k - 4) * s16; }
    exorcismBeat(ctx, t, k, t - s0);
});

// =============================================================== ORGAN: the possessed circle
shot(BAR(12), BAR(13), (ctx, lt, t, d) => {
    const imp = pulseAt([BAR(12)], t, 0.2);
    const orgP = pulse(MUSIC.organ, t, 0.07);
    const cam = { x: 0, y: lerp(60, -20, span(lt, 0, d)), z: 1.05 + 0.08 * imp + 0.012 * kp(t), r: lerp(-0.04, 0.04, span(lt, 0, d)) };
    const sh = shake(t, 14 * imp); cam.x += sh.x; cam.y += sh.y;
    withCam(ctx, cam, 0.35, () => { chapel(ctx, t, { k: 0.75 + 0.2 * orgP, wild: 0.6 }); ctx.fillStyle = 'rgba(5,4,10,0.4)'; ctx.fillRect(-500, -500, 2200, 3000); });
    withCam(ctx, cam, 1, () => {
        const n = 8, rot = (t - BAR(12)) * 1.1;
        const items = [];
        for (let i = 0; i < n; i++) { const a = rot + i / n * TAU; items.push({ i, a, x: 540 + Math.cos(a) * 400, y: 1380 + Math.sin(a) * 170, s: 0.62 + 0.22 * (Math.sin(a) + 1) / 2 }); }
        items.push({ priest: true, x: 540, y: 1380, s: 0.85 });
        items.sort((A, B) => A.y - B.y);
        glow(ctx, 540, 1250, 520, '#ffcf7a', 0.25 + 0.15 * orgP);
        items.forEach(it => {
            if (it.priest) { drawFigure(ctx, it.x, it.y, it.s, pose({ t, type: 'priest', light: WARMR, full: true, lift: 1, eyes: 'open', lookY: -0.6, brow: 0.7, arms: { L: [-110, -110, 'book'], R: [130, -520, 'cross'] } })); return; }
            const ph = (t - BAR(12)) / MUSIC.s16 * Math.PI / 2 + it.i * 0.8;   // moves on the 16ths
            floorShadow(ctx, it.x, it.y + 330 * it.s, 230 * it.s, 0.45);
            nun(ctx, it.x, it.y, it.s, t, { seed: it.i, light: it.x < 540 ? WARMR : WARM, eyes: 'possessed', glow: 0.6, lift: 1, lean: Math.sin(ph) * 0.1, tilt: Math.sin(ph * 0.5) * 0.3, turn: -Math.cos(it.a) * 0.4, arms: { L: [-190, -420 - 40 * Math.sin(ph), 'open'], R: [190, -420 + 40 * Math.sin(ph), 'open'] } });
        });
    });
    if (imp > 0.4) { ctx.fillStyle = `rgba(255,220,170,${(imp - 0.4) * 0.8})`; ctx.fillRect(0, 0, W, H); }
});
// S18 staggered collapse on the beats
shot(BAR(13), BAR(14), (ctx, lt, t, d) => {
    const cam = { x: lerp(40, -40, span(lt, 0, d)), y: 0, z: 1.1 + 0.015 * kp(t), r: 0 };
    withCam(ctx, cam, 0.35, () => chapelDark(ctx, t));
    withCam(ctx, cam, 1, () => {
        [[180, 1450, 0.9], [400, 1420, 0.9], [680, 1420, 0.9], [900, 1450, 0.9]].forEach(([x, y, s], i) => {
            const f = easeIn(span(t, beat(13, i), beat(13, i) + 0.28), 2);
            const dir = i % 2 ? 1 : -1;
            floorShadow(ctx, x, y + 330 * s, 230 * s, 0.5);
            nun(ctx, x + dir * f * 60, y + f * 80, s, t, { seed: i, light: x < 540 ? WARMR : WARM, lean: dir * f * 1.1, tilt: dir * f * 0.5, eyes: f > 0.2 ? 'closed' : 'possessed', glow: 0.5 * (1 - f), lift: 1, arms: f > 0.3 ? { L: [-200, -100, 'open'], R: [200, -60, 'open'] } : { L: [-190, -420, 'open'], R: [190, -420, 'open'] } });
        });
    });
    withCam(ctx, cam, 1.5, () => drawFigure(ctx, 830, 2300, 2.2, pose({ t, type: 'priest', sil: '#040305', light: WARM, lift: 1, arms: { L: [-100, -100, 'book'], R: [-40, -460, 'cross'] } })));
});

// =============================================================== PUBLIC SPECTACLE
// S19 crowds arrive at the convent gates with torches (crane down)
shot(BAR(14), BAR(15), (ctx, lt, t, d) => {
    const p = easeInOut(span(lt, 0, d), 2);
    const cam = { x: 0, y: lerp(-500, 60, p), z: 1.0, r: 0 };
    withCam(ctx, cam, 0.3, () => nightSky(ctx, t, { mx: 260, my: -200, mr: 70 }));
    withCam(ctx, cam, 0.8, () => { conventExterior(ctx, t, { base: 1300, lit: 1.2 }); bigDoors(ctx, 560, 1180, 220, 240, 1, t); });
    withCam(ctx, cam, 1, () => {
        fogLayer(ctx, t, 1350, 200, '#5a5070', 0.4, 20, 3);
        for (let row = 0; row < 3; row++) for (let i = 0; i < 11; i++) {
            const x = -60 + i * 110 + row * 40 + Math.sin(i * 3 + row) * 20, y = 1500 + row * 150;
            const walk = Math.abs(Math.sin(t * 6 + i + row)) * 8;
            crowdPerson(ctx, x + (t - BAR(14)) * 25 * (i % 2 ? 1 : -1) * 0, y, 1.0 + row * 0.35, i * 13 + row * 101, t, { bob: walk, rim: '#ff9a45', rimSide: x < 540 ? 1 : -1, rimA: 0.7 });
            if ((i + row) % 3 === 0) { const tx = x + 40, ty = y - 220 - row * 60 - walk; ctx.fillStyle = '#1a0f08'; ctx.fillRect(tx - 5, ty, 10, 160); fire(ctx, tx, ty, 34, 90, t + i, 1, i); }
        }
    });
});
// S20 inside: the crowd watches; a woman crosses herself
shot(BAR(15), BAR(16), (ctx, lt, t, d) => {
    const cam = { x: lerp(-40, 40, span(lt, 0, d)), y: 0, z: 1.04 + 0.012 * kp(t), r: 0 };
    withCam(ctx, cam, 0.35, () => chapel(ctx, t, { k: 0.9 }));
    withCam(ctx, cam, 0.6, () => {
        [[300, 1150], [540, 1120], [780, 1150]].forEach(([x, y], i) => nun(ctx, x, y, 0.55, t, { seed: i, light: WARM, eyes: 'possessed', glow: 0.6, lift: 1, arch: -0.25 * Math.max(0, Math.sin(t * 6 + i)), arms: { L: [-190, -400, 'open'], R: [190, -400, 'open'] } }));
    });
    withCam(ctx, cam, 1, () => {
        for (let row = 0; row < 2; row++) for (let i = 0; i < 9; i++) {
            const x = -40 + i * 140 + row * 70, y = 1520 + row * 210;
            crowdPerson(ctx, x, y, 1.3 + row * 0.5, i * 7 + row * 31 + 5, t, { bob: kp(t, 0.15) * 6 * ((i + row) % 2), rim: '#ffb060', rimSide: x < 540 ? 1 : -1, rimA: 0.55 });
        }
    });
    withCam(ctx, cam, 1.25, () => {
        // the woman in front, turning to us, crossing herself (forehead, chest, shoulders)
        const seq = span(lt, 0.25, 1.4);
        const pts = [[0, -470], [0, -250], [-80, -340], [80, -340]];
        const seg = Math.min(2, Math.floor(seq * 3)), u = easeInOut(seq * 3 - seg);
        const hx = lerp(pts[seg][0], pts[seg + 1][0], u), hy = lerp(pts[seg][1], pts[seg + 1][1], u);
        drawFigure(ctx, 820, 2250, 1.9, pose({ t, type: 'novice', sil: null, light: lit(WARM, { k: 1.1 }), eyes: 'wide', brow: 1, lookX: -0.6, turn: -0.35, lift: 1, mouth: 0.25, arms: { L: [-60, -150, 'fist'], R: [hx, hy, 'fist'] } }));
    });
});
// S21 the chapel as a stage: from behind the crowd, the nuns writhe in unison in the light
shot(BAR(16), BAR(17), (ctx, lt, t, d) => {
    const p = easeInOut(span(lt, 0, d));
    const cam = { x: 0, y: lerp(200, -80, p), z: lerp(1.0, 1.12, p) + 0.012 * kp(t), r: 0 };
    const orgP = pulse(MUSIC.organ, t, 0.08);
    withCam(ctx, cam, 0.35, () => chapel(ctx, t, { k: 1.0 + 0.2 * orgP, wild: 0.5 }));
    withCam(ctx, cam, 0.65, () => {
        lightShaft(ctx, 540, 0, 300, 540, 1500, 900, '#ffdca0', 0.2 + 0.1 * orgP, t);
        const ph = (t - BAR(16)) / (MUSIC.s16 * 4) * Math.PI;
        for (let i = 0; i < 6; i++) {
            const x = 160 + i * 152, s = 0.62;
            nun(ctx, x, 1120, s, t, { seed: i, light: x < 540 ? WARMR : WARM, eyes: 'possessed', glow: 0.7, lift: 1, lean: Math.sin(ph) * 0.18, tilt: Math.sin(ph + 0.6) * 0.35, arch: -0.15 * Math.abs(Math.sin(ph)), arms: { L: [-200, -360 - 90 * Math.sin(ph), 'open'], R: [200, -360 + 90 * Math.sin(ph), 'open'] } });
        }
    });
    withCam(ctx, cam, 1.1, () => {
        for (let row = 0; row < 3; row++) for (let i = 0; i < 10; i++) {
            const x = -80 + i * 128 + (row % 2) * 60, y = 1580 + row * 190;
            crowdPerson(ctx, x, y, 1.15 + row * 0.42, i * 11 + row * 17 + 2, t, { bob: kp(t, 0.15) * 7 * ((i + row) % 2), rim: '#ffcf8a', rimSide: x < 540 ? 1 : -1, rimA: 0.45 + row * 0.1 });
        }
    });
});
// S22 quick cuts: faces in the crowd -> the nuns point in unison
shot(BAR(17), BAR(18), (ctx, lt, t, d) => {
    const s16 = MUSIC.s16, k = Math.min(3, Math.floor(lt / (s16 * 4))), lt2 = lt - k * s16 * 4;
    const cam = { x: 0, y: 0, z: 1 + 0.08 * easeOut(span(lt2, 0, 0.2)), r: 0 };
    ctx.fillStyle = '#070509'; ctx.fillRect(0, 0, W, H);
    withCam(ctx, cam, 1, () => {
        if (k < 2) {
            bokeh(ctx, t, 12, 40 + k, '#ff9a45', 0.3);
            drawFigure(ctx, 540, 2150, 2.5, pose({ t, type: k ? 'woman' : 'man', light: lit(WARM, { x: k ? -0.7 : 0.7 }), eyes: 'wide', brow: 1, mouth: 0.35, lookX: k ? 0.5 : -0.5, turn: k ? 0.2 : -0.2, lift: 1, arms: k ? { L: [-40, -330, 'fist'], R: [60, -150, 'fist'] } : { L: [-70, -110, 'fist'], R: [70, -110, 'fist'] } }));
        } else {
            chapelDark(ctx, t);
            const pnt = backOut(span(t, BAR(17) + s16 * 8, BAR(17) + s16 * 8 + 0.12), 2);
            if (k === 3) { ctx.translate(540, 900); ctx.scale(1.7, 1.7); ctx.translate(-540, -780); }
            [[180, 1500], [400, 1450], [680, 1450], [900, 1500]].forEach(([x, y], i) => {
                nun(ctx, x, y, 0.9, t, { seed: i, light: WARM, eyes: 'possessed', glow: 0.8, turn: -0.5, lift: 1, tilt: -0.1, arms: { L: [lerp(-120, -330, pnt), lerp(-150, -330, pnt), 'point', 1], R: [100, -150, 'fist'] } });
            });
        }
    });
});

// =============================================================== ACCUSATION
// S23 reveal: Urbain Grandier, alone in a pool of light
shot(BAR(18), BAR(19), (ctx, lt, t, d) => {
    const imp = pulseAt([BAR(18)], t, 0.25);
    const p = easeOut(span(lt, 0, d), 2);
    const cam = { x: 0, y: lerp(0, -120, p), z: lerp(1.0, 1.25, p) + 0.06 * imp, r: 0 };
    ctx.fillStyle = '#040306'; ctx.fillRect(0, 0, W, H);
    withCam(ctx, cam, 0.5, () => { stoneWall(ctx, -400, -400, 2000, 2800, 0.25); });
    withCam(ctx, cam, 1, () => {
        lightShaft(ctx, 540, -200, 200, 540, 1900, 700, '#ffe0b0', 0.3, t);
        glow(ctx, 540, 1800, 500, '#ffcf8a', 0.35);
        floorShadow(ctx, 540, 1880, 260, 0.6);
        drawFigure(ctx, 540, 1500, 1.25, pose({ t, type: 'grandier', full: true, light: lit(WARM, { x: 0.2, k: 1.1 }), eyes: 'open', lookX: Math.sin(t * 1.5) * 0.5, brow: 0.5, lift: 1, arms: { L: [-90, -80, 'fist'], R: [90, -80, 'fist'] }, hairWind: 0.3 * Math.sin(t) }));
    });
    withCam(ctx, cam, 1.6, () => {
        // accusing nuns in the foreground, silhouettes pointing at him
        const pnt = backOut(span(t, BAR(18) + 0.1, BAR(18) + 0.3), 2);
        drawFigure(ctx, 60, 2050, 1.9, pose({ t, sil: '#030204', light: lit(WARM, { x: 0.8, k: 0.8 }), lift: 1, turn: 0.4, arms: { L: [-90, -120, 'fist'], R: [lerp(120, 330, pnt), lerp(-150, -330, pnt), 'point', -1] } }));
        drawFigure(ctx, 1020, 2100, 2.0, pose({ t, sil: '#030204', flip: true, light: lit(WARM, { x: 0.8, k: 0.8 }), lift: 1, turn: 0.4, arms: { L: [-90, -120, 'fist'], R: [lerp(120, 330, pnt), lerp(-150, -300, pnt), 'point', -1] } }));
    });
}, { grade: 'rgba(60,40,90,0.25)' });
// S24 half-time: frenzy / Grandier / guards / surrounded
shot(BAR(19), BAR(20), (ctx, lt, t, d) => {
    const s16 = MUSIC.s16, k = Math.min(3, Math.floor(lt / (s16 * 4))), lt2 = lt - k * s16 * 4;
    const hit = 1 + 0.06 * easeOut(span(lt2, 0, 0.25));
    const cam = { x: 0, y: 0, z: hit + lt2 * 0.05, r: 0 };
    ctx.fillStyle = '#050407'; ctx.fillRect(0, 0, W, H);
    withCam(ctx, cam, 1, () => {
        if (k === 0) {
            bokeh(ctx, t, 10, 55, '#ff9f45', 0.3);
            drawFigure(ctx, 540, 1950, 2.4, pose({ t, light: WARM, tilt: Math.sin(t * 22) * 0.25, eyes: 'possessed', glow: 0.9, mouth: 0.8, smile: 0.4, lift: 1, arms: { L: [-180, -440, 'claw'], R: [180, -440, 'claw'] }, tremble: 1.5 }));
        } else if (k === 1) {
            stoneWall(ctx, -400, -400, 2000, 2800, 0.3); glow(ctx, 540, 700, 700, '#ffcf8a', 0.25);
            drawFigure(ctx, 540, 2100, 2.6, pose({ t, type: 'grandier', light: lit(WARM, { x: 0.3 }), eyes: 'wide', brow: 0.9, lookX: lerp(-0.8, 0.8, smooth(span(lt2, 0, 0.35))), turn: lerp(-0.25, 0.25, smooth(span(lt2, 0, 0.4))), lift: 1, arms: { L: [-90, -80, 'fist'], R: [90, -80, 'fist'] } }));
        } else {
            stoneWall(ctx, -400, -400, 2000, 2800, 0.3);
            lightShaft(ctx, 540, -200, 200, 540, 1900, 700, '#ffe0b0', 0.25, t);
            const close = easeOut(span(lt2, 0, 0.4));
            drawFigure(ctx, 540, 1500, 1.1, pose({ t, type: 'grandier', full: true, light: lit(WARM, { x: 0.2 }), eyes: 'open', brow: 0.7, lift: 1, arms: { L: [-90, -80, 'fist'], R: [90, -80, 'fist'] } }));
            const off = k === 2 ? lerp(380, 200, close) : lerp(200, 150, close);
            [-1, 1].forEach(sd => {
                const x = 540 + sd * off;
                drawFigure(ctx, x, 1560, 1.25, pose({ t, type: 'guard', sil: '#060408', full: true, light: lit(WARM, { x: -sd, k: 0.9 }), lift: 1, flip: sd > 0, arms: { L: [-60, -150, 'fist'], R: [60, -150, 'fist'] } }));
                ctx.save(); ctx.fillStyle = '#0a0709'; ctx.fillRect(x - sd * 60 - 6, 520, 12, 1300); // halberd
                ctx.beginPath(); ctx.moveTo(x - sd * 60, 520); ctx.lineTo(x - sd * 60 - sd * 70, 600); ctx.lineTo(x - sd * 60, 680); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - sd * 60, 470); ctx.lineTo(x - sd * 60 - 10, 530); ctx.lineTo(x - sd * 60 + 10, 530); ctx.fill(); ctx.restore();
            });
        }
    });
});

// =============================================================== TRIAL & PACT
// S25 the bells alone: judges in red, high above
shot(BAR(20), BAR(21), (ctx, lt, t, d) => {
    const p = easeInOut(span(lt, 0, d));
    const cam = { x: 0, y: lerp(-60, 40, p), z: lerp(1.0, 1.15, p), r: 0 };
    withCam(ctx, cam, 0.4, () => {
        stoneWall(ctx, -500, -500, 2200, 3000, 0.1);
        [[220, 520], [540, 480], [860, 520]].forEach(([x, y], i) => { gothicWindow(ctx, x, y, 190, 560, t, { k: 0.9, seed: 20 + i, c0: '#b0c0f0', c1: '#405090' }); lightShaft(ctx, x, y, 180, x - 120, 1900, 380, '#a8baf0', 0.1, t, i); });
    });
    withCam(ctx, cam, 0.8, () => {
        ctx.fillStyle = '#170d0c'; ctx.fillRect(-300, 1060, 1700, 300);
        ctx.fillStyle = '#5e1622'; ctx.fillRect(-300, 1080, 1700, 200);
        ctx.fillStyle = PAL.gold; ctx.fillRect(-300, 1078, 1700, 6);
        [[300, 1070, 0.7], [540, 1050, 0.78], [780, 1070, 0.7]].forEach(([x, y, s], i) => drawFigure(ctx, x, y, s, pose({ t, type: 'judge', light: MOON, eyes: i === 1 ? 'open' : 'down', lookY: 0.6, lift: 1, turn: (1 - i) * 0.2, arms: { L: [-80, -120, 'fist'], R: [80, -120, 'fist'] } })));
        // papers
        for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(200 + i * 160, 1090); ctx.rotate((i - 2) * 0.08); ctx.fillStyle = '#d9c7a0'; ctx.fillRect(-40, -14, 80, 26); ctx.restore(); }
    });
    withCam(ctx, cam, 1.35, () => drawFigure(ctx, 540, 2330, 1.9, pose({ t, type: 'grandier', sil: '#050306', light: MOON, lift: 1, arms: { L: [-80, -80, 'fist'], R: [80, -80, 'fist'] } })));
}, { grade: 'rgba(30,50,120,0.35)' });
// S26 the pact: seal slams as everything comes back (bar 21)
shot(BAR(21), beat(21, 2), (ctx, lt, t, d) => {
    const imp = pulseAt([BAR(21)], t, 0.18);
    const cam = { x: 0, y: 0, z: lerp(1.1, 1.22, span(lt, 0, d)) + 0.08 * imp, r: lerp(0.03, -0.01, span(lt, 0, d)) };
    const sh = shake(t, 16 * imp); cam.x += sh.x; cam.y += sh.y;
    ctx.fillStyle = '#0b0706'; ctx.fillRect(0, 0, W, H);
    glow(ctx, 540, 900, 1000, '#ff8a3a', 0.35);
    withCam(ctx, cam, 1, () => {
        pact(ctx, 540, 900, 1.25, t, { write: 0.35 + span(lt, 0, d) * 0.65, seal: span(lt, -0.001, 0.12) > 0 ? 1 : 0, sig: span(lt, 0.15, 0.85) });
        candle(ctx, 960, 1700, 1.2, t, { seed: 61, h: 200 });
    });
    if (imp > 0.4) { ctx.fillStyle = `rgba(180,20,30,${(imp - 0.4) * 0.5})`; ctx.fillRect(0, 0, W, H); }
});
// S27 Grandier denies: tense push into his face
shot(beat(21, 2), BAR(22), (ctx, lt, t, d) => {
    const p = easeIn(span(lt, 0, d), 1.6);
    const cam = { x: 0, y: lerp(0, -260, p), z: lerp(1.0, 1.5, p), r: 0 };
    ctx.fillStyle = '#060508'; ctx.fillRect(0, 0, W, H);
    withCam(ctx, cam, 0.4, () => { glow(ctx, 900, 400, 800, '#8aa0e0', 0.25); });
    withCam(ctx, cam, 1, () => drawFigure(ctx, 540, 2250, 2.9, pose({ t, type: 'grandier', light: lit(MOON, { x: 0.8, k: 1 }), eyes: 'open', brow: 0.4, lookY: 0.2, turn: Math.sin(lt * 9) * 0.22 * (1 - p * 0.5), lift: 1, arms: { L: [-90, -80, 'fist'], R: [90, -80, 'fist'] } })));
}, { grade: 'rgba(30,50,120,0.3)' });
// S28 the 7/8 stabs: judge points / CONDAMNÉ / his eyes / black
shot(BAR(22), BAR(23), (ctx, lt, t, d) => {
    const st = [0, 4, 8, 11].map(s => STEP(22, s));
    let k = 0; for (let i = 0; i < 4; i++) if (t >= st[i] - 1e-6) k = i;
    const lt2 = t - st[k];
    const cam = { x: 0, y: 0, z: 1 + 0.1 * easeOut(span(lt2, 0, 0.15)), r: (k - 1.5) * 0.02 };
    ctx.fillStyle = '#050305'; ctx.fillRect(0, 0, W, H);
    withCam(ctx, cam, 1, () => {
        if (k === 0) {
            glow(ctx, 540, 700, 800, '#8a2a30', 0.4);
            drawFigure(ctx, 540, 2000, 2.3, pose({ t, type: 'judge', light: lit(WARM, { k: 1.1 }), eyes: 'open', brow: 0.6, lift: 1, lookX: -0.5, turn: -0.2, arms: { L: [-260, -300, 'point'], R: [90, -80, 'fist'] } }));
        } else if (k === 1) {
            ctx.drawImage(TEX.parch, 40, 300, 1000, 1300);
            const sl = backOut(span(lt2, 0, 0.1), 2.5);
            ctx.save(); ctx.translate(540, 950); ctx.rotate(-0.12); ctx.scale(lerp(1.8, 1, sl), lerp(1.8, 1, sl));
            ctx.strokeStyle = '#8a1018'; ctx.lineWidth = 10; ctx.strokeRect(-380, -90, 760, 180);
            ctx.fillStyle = '#8a1018'; ctx.font = '700 132px "Cinzel"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CONDAMNÉ', 0, 8);
            ctx.restore();
        } else if (k === 2) {
            const sc = 6.4;
            drawFigure(ctx, 540, 960 + 364 * sc - 40, sc, pose({ t, type: 'grandier', light: lit(MOON, { x: 0.6 }), eyes: 'wide', brow: 0.8, lift: 1 }));
        } else {
            const f = span(lt2, 0, 0.36);
            ctx.fillStyle = `rgba(255,170,90,${(1 - f) * 0.5})`; ctx.fillRect(0, 0, W, H);
            fire(ctx, 540, 1900, 600, 900 * f, t, f, 3);
        }
    });
    vignetteDark(ctx, 0.6, 960);
});

// =============================================================== EXECUTION (climax)
function squareCrowd(ctx, t, glowK, rows = 2, y0 = 1650, faces = false) {
    for (let row = 0; row < rows; row++) for (let i = 0; i < 11; i++) {
        const x = -60 + i * 115 + (row % 2) * 55, y = y0 + row * 180;
        crowdPerson(ctx, x, y, 1.15 + row * 0.4, i * 19 + row * 23 + 7, t, { bob: kp(t, 0.15) * 6 * ((i + row) % 2), rim: '#ff8a3a', rimSide: x < 540 ? 1 : -1, rimA: 0.4 + 0.5 * glowK, face: faces && row === rows - 1 && i % 3 === 1 ? '#c98a6a' : null, fear: true });
    }
}
// S29 the square: Grandier led to the stake
shot(BAR(23), BAR(24), (ctx, lt, t, d) => {
    const imp = pulseAt([BAR(23)], t, 0.25);
    const p = span(lt, 0, d);
    const cam = { x: lerp(60, -20, p), y: 0, z: 1.02 + 0.06 * imp + 0.012 * kp(t), r: 0 };
    const sh = shake(t, 16 * imp); cam.x += sh.x; cam.y += sh.y;
    withCam(ctx, cam, 0.2, () => nightSky(ctx, t, { mx: 820, my: 280, mr: 80, bot: '#3a1e26' }));
    withCam(ctx, cam, 0.6, () => townSquare(ctx, t, { fire: 0.2 }));
    withCam(ctx, cam, 0.85, () => { stake(ctx, 540, 1430, 1.0, t); fogLayer(ctx, t, 1400, 160, '#4a3040', 0.4, 18, 7); });
    withCam(ctx, cam, 1, () => {
        const wx = lerp(980, 700, p), bob = Math.abs(Math.sin(lt * 7)) * 10;
        drawFigure(ctx, wx, 1480 - bob, 0.62, pose({ t, type: 'grandier', full: true, light: lit(FIREL, { x: 0.5 }), eyes: 'down', lift: 0.5, arms: { L: [-30, -120, 'fist'], R: [30, -120, 'fist'] } }));
        [wx - 110, wx + 120].forEach((gx, i) => drawFigure(ctx, gx, 1490 - Math.abs(Math.sin(lt * 7 + 1)) * 10, 0.66, pose({ t, type: 'guard', full: true, sil: '#07050a', light: FIREL, flip: i > 0, lift: 1, arms: { L: [-60, -150, 'fist'], R: [60, -150, 'fist'] } })));
        squareCrowd(ctx, t, 0.3, 2, 1680);
        [120, 960].forEach((tx, i) => { ctx.fillStyle = '#140b06'; ctx.fillRect(tx - 6, 1350, 12, 260); fire(ctx, tx, 1350, 40, 110, t + i * 3, 1, 9 + i); });
    });
    if (imp > 0.45) { ctx.fillStyle = `rgba(255,200,150,${(imp - 0.45) * 0.8})`; ctx.fillRect(0, 0, W, H); }
}, { grade: 'rgba(90,40,40,0.25)' });
// S30 faces in the torchlight; torches rise in unison on the kicks
shot(BAR(24), BAR(25), (ctx, lt, t, d) => {
    const cam = { x: lerp(-60, 60, span(lt, 0, d)), y: 0, z: 1.08 + 0.015 * kp(t), r: 0 };
    ctx.fillStyle = '#0a0507'; ctx.fillRect(0, 0, W, H);
    withCam(ctx, cam, 0.5, () => { glow(ctx, 540, 600, 900, '#ff6a20', 0.3); bokeh(ctx, t, 16, 77, '#ff9040', 0.3); });
    withCam(ctx, cam, 1, () => {
        for (let i = 0; i < 5; i++) {
            const x = 60 + i * 240, y = 1500 + (i % 2) * 220, up = kp(t, 0.2) * 40;
            ctx.fillStyle = '#140b06'; ctx.save(); ctx.translate(x + 75, y + 420 - (480 + up) * 1.25 - 60); ctx.rotate(0.15 - (i % 2) * 0.3); ctx.fillRect(-7, 0, 14, 200); fire(ctx, 0, 0, 50, 150, t + i, 1, 20 + i); ctx.restore();
            drawFigure(ctx, x, y + 420, 1.25, pose({ t, type: i % 2 ? 'woman' : 'man', light: lit(FIREL, { x: 0.6 }), eyes: i % 2 ? 'wide' : 'open', brow: 0.8, lift: 1, lookY: -0.4, turn: (i - 2) * 0.1, mouth: i === 2 ? 0.3 : 0, arms: { L: [60, -480 - up, 'fist'], R: [80, -150, 'fist'] }, seed: i }));
        }
    });
}, { grade: 'rgba(90,40,40,0.25)' });
// S31 the torch meets the pyre (bar 25) -> flames rise around the stake
shot(BAR(25), BAR(26), (ctx, lt, t, d) => {
    const ign = BAR(25) + 0.25;
    const f = easeOut(span(t, ign, ign + 1.2), 2);
    const wide = lt > d * 0.5;
    const cam = wide ? { x: 0, y: lerp(0, -60, span(lt, d * 0.5, d)), z: 1.0 + 0.015 * kp(t), r: 0 } : { x: 0, y: 0, z: lerp(1.2, 1.3, span(lt, 0, d * 0.5)), r: 0.05 };
    ctx.fillStyle = '#080406'; ctx.fillRect(0, 0, W, H);
    if (!wide) {
        withCam(ctx, cam, 1, () => {
            stake(ctx, 540, 1700, 2.2, t);
            const tx = lerp(1100, 680, easeOut(span(t, BAR(25), ign))), ty = lerp(900, 1300, easeOut(span(t, BAR(25), ign)));
            ctx.save(); ctx.translate(tx, ty); ctx.rotate(-0.9); ctx.fillStyle = '#1a0e06'; ctx.fillRect(-10, 0, 20, 600); fire(ctx, 0, 0, 60, 160, t, 1, 4); ctx.restore();
            fire(ctx, 640, 1600, 300 * f + 20, 500 * f + 40, t, Math.max(0.2, f), 5);
            embers(ctx, 640, 1600, 400, 900, t, f, 40);
        });
    } else {
        withCam(ctx, cam, 0.25, () => nightSky(ctx, t, { moon: false, top: '#0a0408', mid: '#2a0f14', bot: '#5a2010' }));
        withCam(ctx, cam, 0.6, () => townSquare(ctx, t, { fire: f }));
        withCam(ctx, cam, 1, () => {
            stake(ctx, 540, 1500, 1.15, t);
            drawFigure(ctx, 540, 1060, 0.62, pose({ t, type: 'grandier', sil: '#050203', light: lit(FIREL, { k: 1 }), lift: 0.8, arms: { L: [-60, 60, 'fist'], R: [60, 60, 'fist'] } }));
            smoke(ctx, 540, 1100, 400, 1300, t, f, '#2a1a1e');
            fire(ctx, 540, 1520, 520 * f, 700 * f, t, f, 6);
            embers(ctx, 540, 1400, 600, 1400, t, f, 70);
            squareCrowd(ctx, t, f, 1, 1760);
        });
    }
}, { grade: 'rgba(90,40,40,0.25)' });
// S32 silhouette against towering fire
shot(BAR(26), BAR(27), (ctx, lt, t, d) => {
    const p = span(lt, 0, d);
    const cam = { x: 0, y: lerp(40, -80, p), z: lerp(1.05, 1.3, easeInOut(p)) + 0.012 * kp(t), r: 0 };
    const sh = shake(t, 4); cam.x += sh.x;
    withCam(ctx, cam, 0.3, () => { ctx.fillStyle = '#1c0806'; ctx.fillRect(-500, -500, 2200, 3000); glow(ctx, 540, 1100, 1300, '#ff5a10', 0.5); });
    withCam(ctx, cam, 0.7, () => smoke(ctx, 540, 900, 600, 1500, t, 1, '#1a0d10', 9));
    withCam(ctx, cam, 1, () => {
        fire(ctx, 540, 1750, 820, 1500, t, 1.0, 7);
        stake(ctx, 540, 1800, 1.9, t);
        drawFigure(ctx, 540, 1150, 1.15, pose({ t, type: 'grandier', sil: '#030102', light: lit(FIREL, { x: 0, k: 1.2 }), lift: 0.9, tilt: 0.05 * Math.sin(t), arms: { L: [-60, 60, 'fist'], R: [60, 60, 'fist'] }, hairWind: Math.sin(t * 3) }));
        fire(ctx, 540, 1900, 700, 900, t + 3, 1.0, 8);
        embers(ctx, 540, 1700, 900, 1800, t, 1, 90, 8);
    });
}, { grade: 'rgba(120,40,30,0.25)' });
// S33 reactions: a woman crosses herself / the nuns watch from a window, unmoved
shot(BAR(27), BAR(28), (ctx, lt, t, d) => {
    const half = MUSIC.s16 * 8;
    if (lt < half) {
        const cam = { x: 0, y: 0, z: lerp(1.05, 1.15, lt / half), r: 0 };
        ctx.fillStyle = '#0b0507'; ctx.fillRect(0, 0, W, H);
        withCam(ctx, cam, 0.4, () => { glow(ctx, 300, 700, 900, '#ff6a20', 0.45); bokeh(ctx, t, 14, 91, '#ff8a30', 0.35); });
        const seq = span(lt, 0.05, half - 0.05), pts = [[0, -480], [0, -250], [-80, -350], [80, -350]];
        const seg = Math.min(2, Math.floor(seq * 3)), u = easeInOut(seq * 3 - seg);
        withCam(ctx, cam, 1, () => drawFigure(ctx, 540, 2150, 2.4, pose({ t, type: 'novice', light: lit(FIREL, { x: -0.8, k: 1.2 }), eyes: 'wide', brow: 1, lookX: -0.4, lift: 1, mouth: 0.3, turn: -0.2, arms: { L: [-60, -150, 'fist'], R: [lerp(pts[seg][0], pts[seg + 1][0], u), lerp(pts[seg][1], pts[seg + 1][1], u), 'fist'] } })));
    } else {
        const l2 = lt - half;
        const cam = { x: 0, y: 0, z: lerp(1.0, 1.12, l2 / half), r: 0 };
        withCam(ctx, cam, 1, () => {
            ctx.fillStyle = '#0a0709'; ctx.fillRect(-300, -300, 1700, 2600);
            stoneWall(ctx, -300, -300, 1700, 2600, 0.2);
            // window opening with three nuns, lit by distant fire
            ctx.fillStyle = '#120806'; ctx.fillRect(150, 520, 780, 1000);
            glow(ctx, 540, 1100, 700, '#ff6a20', 0.35);
            [[310, 1420], [540, 1400], [770, 1420]].forEach(([x, y], i) => nun(ctx, x, y, 0.85, t, { seed: i, light: lit(FIREL, { x: 0, k: 1.1 }), eyes: 'open', lift: 1, glow: 0.3, arms: 'pray', turn: 0 }));
            ctx.fillStyle = '#1b1411'; ctx.fillRect(110, 1500, 860, 120); ctx.fillRect(110, 480, 860, 60);
        });
    }
}, { grade: 'rgba(90,40,40,0.25)' });
// S34 the flames tower, the camera rises with the smoke to the sky -> white
shot(BAR(28), BAR(29), (ctx, lt, t, d) => {
    const p = easeIn(span(lt, 0, d), 1.8);
    const cam = { x: 0, y: lerp(0, -1400, p), z: lerp(1.0, 1.1, p), r: 0 };
    withCam(ctx, cam, 0.5, () => nightSky(ctx, t, { mx: 540, my: -700, mr: 110, top: '#05040a', mid: '#1a0c14', bot: '#5a1a0c' }));
    withCam(ctx, cam, 1, () => {
        smoke(ctx, 540, 1200, 700, 2600, t, 1, '#1d1216', 11);
        fire(ctx, 540, 1800, 900, 1700, t, 1.1, 10);
        stake(ctx, 540, 1850, 1.6, t);
        embers(ctx, 540, 1700, 1000, 3200, t, 1, 140, 12);
    });
    const wf = easeIn(span(lt, d - 0.3, d), 2);
    if (wf > 0) { ctx.fillStyle = `rgba(255,236,210,${wf})`; ctx.fillRect(0, 0, W, H); }
}, { grade: 'rgba(110,40,30,0.25)' });

// =============================================================== THE TWIST
// S35 dawn: ash falls on the empty square
shot(BAR(29), BAR(30), (ctx, lt, t, d) => {
    const cam = { x: lerp(-40, 40, span(lt, 0, d)), y: 0, z: 1.05, r: 0 };
    withCam(ctx, cam, 0.3, () => nightSky(ctx, t, { moon: false, top: '#3a4a70', mid: '#a48aa0', bot: '#e8b8a0' }));
    withCam(ctx, cam, 0.6, () => { ctx.save(); ctx.globalAlpha = 0.85; townSquare(ctx, t, { fire: 0 }); ctx.restore(); fogLayer(ctx, t, 1350, 300, '#d8c8d0', 0.35, 10, 5); });
    withCam(ctx, cam, 1, () => {
        ctx.save(); ctx.globalAlpha = 0.9; stake(ctx, 540, 1520, 1.1, t); ctx.restore();
        ctx.fillStyle = '#0d0a0c'; ellipse(ctx, 540, 1540, 260, 50); ctx.fill();
        smokeWisp(ctx, 540, 1100, t, 0.8, 2); smokeWisp(ctx, 560, 1300, t + 1, 0.6, 5);
    });
    ash(ctx, t, 90, 0.7);
    const wf = 1 - easeOut(span(lt, 0, 0.5)); if (wf > 0) { ctx.fillStyle = `rgba(255,236,210,${wf})`; ctx.fillRect(0, 0, W, H); }
}, { grade: 'rgba(120,110,150,0.15)', grain: 0.06 });
// S36 back in the convent, morning: peace
shot(BAR(30), BAR(31), (ctx, lt, t, d) => {
    const cam = { x: 0, y: lerp(20, -20, span(lt, 0, d)), z: lerp(1.0, 1.08, span(lt, 0, d)), r: 0 };
    withCam(ctx, cam, 0.4, () => { chapel(ctx, t, { k: 1.2, winK: 1.4 }); lightShaft(ctx, 540, 400, 300, 540, 1800, 900, '#ffe6c0', 0.18, t); });
    withCam(ctx, cam, 1, () => { dustMotes(ctx, t, 90, [0, 300, 1080, 1700], '#fff4d8', 21, 0.6); prayingRow(ctx, t, { pose: (i) => ({ light: lit(i % 2 ? WARM : WARMR, { warm: '#ffe6c0', rim: '#fff0d8' }), eyes: 'closed', lift: 0.15 }) }); });
}, { grade: 'rgba(120,110,100,0.12)' });
// S37 an extinguished candle ... it relights by itself when the minor key returns (bar 32)
shot(BAR(31), STEP(32, 6), (ctx, lt, t, d) => {
    const relight = BAR(32);
    const on = t >= relight ? easeOut(span(t, relight, relight + 0.15)) : 0;
    const imp = pulseAt([relight], t, 0.2);
    const cam = { x: 0, y: 0, z: lerp(1.0, 1.15, span(lt, 0, d)) + 0.05 * imp, r: 0 };
    ctx.fillStyle = col(mix('#2a2430', '#07050a', on)); ctx.fillRect(0, 0, W, H);
    withCam(ctx, cam, 0.4, () => { glow(ctx, 540, 600, 900, '#c8d0f0', 0.2 * (1 - on)); bokeh(ctx, t, 8, 71, on ? '#ff9050' : '#d0d8ff', 0.2); });
    withCam(ctx, cam, 1, () => candle(ctx, 540, 1750, 3.2, t, { seed: 13, h: 260, out: 1 - on, smoke: 1 - on, blue: 0.35 * on, size: 1 + imp * 0.6 }));
}, { grade: 'rgba(60,60,110,0.2)' });
// S38 one head lifts... then another... then all of them
shot(STEP(32, 6), BAR(33), (ctx, lt, t, d) => {
    const cam = { x: 0, y: 0, z: lerp(1.08, 1.18, span(lt, 0, d)), r: 0 };
    withCam(ctx, cam, 0.4, () => { chapel(ctx, t, { k: 0.55, winK: 0.6 }); ctx.fillStyle = 'rgba(4,4,10,0.55)'; ctx.fillRect(-500, -500, 2200, 3000); });
    withCam(ctx, cam, 1, () => prayingRow(ctx, t, {
        pose: (i, t) => {
            const ts = [STEP(32, 7), STEP(32, 9), STEP(32, 10), STEP(32, 11), STEP(32, 11.5)][[2, 0, 3, 1, 4][i]] ?? STEP(32, 8);
            const l = liftAt(t, ts, 0.3);
            return { lift: lerp(0.15, 1, l), eyes: l > 0.5 ? 'possessed' : 'closed', glow: l * 0.8, tilt: (i % 2 ? 0.08 : -0.08) * l, light: lit(i % 2 ? WARM : WARMR, { k: 0.85 }) };
        }
    }));
    withCam(ctx, cam, 1.6, () => { candle(ctx, 60, 1900, 1.5, t, { seed: 1, h: 220, blue: 0.3 }); candle(ctx, 1030, 1950, 1.6, t, { seed: 2, h: 260, blue: 0.3 }); });
});

// =============================================================== FINAL
// S39 (impact) all of them stare straight at us
shot(BAR(33), BAR(34), (ctx, lt, t, d) => {
    const imp = pulseAt([BAR(33)], t, 0.25);
    const cam = { x: 0, y: lerp(40, -40, span(lt, 0, d)), z: lerp(1.0, 1.1, span(lt, 0, d)) + 0.08 * imp, r: 0 };
    const sh = shake(t, 10 * imp); cam.x += sh.x; cam.y += sh.y;
    withCam(ctx, cam, 0.4, () => { chapel(ctx, t, { k: 0.6, wild: 0.4, blue: 0.3 }); ctx.fillStyle = 'rgba(4,4,10,0.55)'; ctx.fillRect(-500, -500, 2200, 3000); });
    withCam(ctx, cam, 1, () => {
        const rows = [[1180, 0.55, 7], [1330, 0.72, 6], [1500, 0.92, 5], [1700, 1.15, 4]];
        rows.forEach(([y, s, n], ri) => {
            for (let i = 0; i < n; i++) {
                const x = 540 + (i - (n - 1) / 2) * (W / (n - 0.2));
                nun(ctx, x, y, s, t, { seed: ri * 10 + i, light: x < 540 ? WARMR : WARM, eyes: 'possessed', glow: 0.9, lift: 1, tilt: Math.sin(ri + i) * 0.06, lookX: (540 - x) / 1600, type: ri === 3 && i === 1 ? 'abbess' : 'nun' });
            }
        });
    });
    if (imp > 0.45) { ctx.fillStyle = `rgba(255,220,180,${(imp - 0.45) * 0.8})`; ctx.fillRect(0, 0, W, H); }
});
// S40 fast push-in on the mother superior's eyes, candlelight flickering
shot(BAR(34), BAR(35), (ctx, lt, t, d) => {
    const p = easeIn(span(lt, 0, d), 2.4);
    const sc = lerp(2.2, 8.5, p);
    const fl = 0.75 + 0.25 * fbm(t * 14, 3);
    ctx.fillStyle = '#060408'; ctx.fillRect(0, 0, W, H);
    bokeh(ctx, t, 10, 123, '#ff9050', 0.25 * fl);
    drawFigure(ctx, 540, 900 + 364 * sc, sc, pose({ t, type: 'abbess', light: lit(WARM, { k: fl }), eyes: 'possessed', glow: 0.6 + 0.4 * p, lift: 1, tilt: 0.12 * easeInOut(span(lt, 0.6, 1.2)), arms: 'pray' }));
    vignetteDark(ctx, 0.75, 900);
});
// S41 black. the question.
shot(BAR(35), 99, (ctx, lt, t, d) => {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const hitP = pulseAt([BAR(36)], t, 0.6);
    glow(ctx, 540, 900, 700, '#5a1018', 0.25 * hitP);
}, { grade: 'rgba(0,0,0,0)', grain: 0.05, vig: 0.4 });

// ---------------------------------------------------------------- captions & titles
const CAPTIONS = [
    { t0: BAR(3) + 0.05, t1: BAR(6) - 0.25, lines: ['It began with', 'strange visions.'], hl: ['visions'] },
    { t0: BAR(6) + 0.2, t1: BAR(10) - 0.3, lines: ['Soon, other nuns', 'began acting strangely.'], hl: ['strangely'] },
    { t0: BAR(10) + 0.25, t1: BAR(14) - 0.25, lines: ['The Church believed', 'demons were responsible.'], hl: ['demons'] },
    { t0: BAR(14) + 0.2, t1: BAR(18) - 0.25, lines: ['Crowds gathered to', 'witness the exorcisms.'], hl: ['exorcisms'] },
    { t0: BAR(18) + 0.25, t1: BAR(20) - 0.2, lines: ['The nuns accused priest', 'Urbain Grandier', 'of witchcraft.'], hl: ['Urbain', 'Grandier'] },
    { t0: BAR(20) + 0.3, t1: BAR(22) - 0.1, lines: ['An alleged pact with the Devil', 'sealed his fate.'], hl: ['Devil'], size: 64 },
    { t0: BAR(23) + 0.3, t1: BAR(28) - 0.2, lines: ['In 1634, he was', 'burned at the stake.'], hl: ['1634,'] },
    { t0: BAR(32) + 0.05, t1: BAR(35) - 0.3, lines: ['But the possessions', 'continued…'], hl: ['continued…'] },
];
function titles(ctx, t) {
    // opening place card on the impact
    const a0 = BAR(2), a1 = BAR(3) - 0.35;
    if (t > a0 - 0.05 && t < a1 + 0.5) {
        const a = smooth(span(t, a0, a0 + 0.25)) * (1 - smooth(span(t, a1, a1 + 0.4)));
        const sp = lerp(40, 14, easeOut(span(t, a0, a0 + 0.8)));
        ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 24;
        ctx.fillStyle = '#e9b765'; ctx.font = '700 150px "Cinzel"'; spacedText(ctx, '1632', 540, 340, sp);
        ctx.fillStyle = '#f3eadb'; ctx.font = '600 50px "Cinzel"'; spacedText(ctx, 'LOUDUN · FRANCE', 540, 455, 8);
        ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(233,183,101,0.8)'; ctx.lineWidth = 2;
        const lw = 260 * easeOut(span(t, a0, a0 + 0.5));
        ctx.beginPath(); ctx.moveTo(540 - 40 - lw, 400); ctx.lineTo(540 - 40, 400); ctx.moveTo(540 + 40, 400); ctx.lineTo(540 + 40 + lw, 400); ctx.stroke();
        ctx.fillStyle = '#e9b765'; ctx.save(); ctx.translate(540, 400); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12); ctx.restore();
        ctx.restore();
    }
    // final question
    if (t > BAR(35)) {
        const q1 = smooth(span(t, BAR(35) + 0.12, BAR(35) + 0.6)), q2 = smooth(span(t, beat(35, 2), beat(35, 2) + 0.5));
        const hitP = pulseAt([BAR(36)], t, 0.5), fo = 1 - smooth(span(t, BAR(36) + 0.75, BAR(36) + 1.2));
        ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.globalAlpha = q1 * fo; ctx.fillStyle = '#e9b765'; ctx.font = '600 128px "Cormorant Garamond"';
        ctx.shadowColor = '#a0302a'; ctx.shadowBlur = 30 * hitP;
        ctx.fillText('Demons…', 540, 840 - (1 - q1) * 30);
        ctx.globalAlpha = q2 * fo; ctx.fillStyle = '#f3eadb'; ctx.font = 'italic 500 96px "Cormorant Garamond"';
        ctx.fillText('or mass hysteria?', 540, 990 + (1 - q2) * 30);
        const tt = smooth(span(t, BAR(36), BAR(36) + 0.4)) * fo;
        ctx.globalAlpha = tt * 0.85; ctx.shadowBlur = 0; ctx.fillStyle = '#b89a6a'; ctx.font = '600 34px "Cinzel"'; spacedText(ctx, 'THE POSSESSED NUNS — 1632', 540, 1180, 6);
        ctx.restore();
    }
}
