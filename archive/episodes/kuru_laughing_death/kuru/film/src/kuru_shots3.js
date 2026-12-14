// ============================================================================
// KURU · shot list, part 3: the rite (41.14 – 46.29), the prions (46.29 – 49.71), the decades (49.71 – 54.86),
// no cure (54.86 – 58.29), the end of the ritual (56.57 – 63.43), the final image (63.43 – end)
// ============================================================================
'use strict';
const DUR = 67.593;
// ------------------------------------------------------------------ S24 41.14–42.86  PEAK: the ring of mourners around the great fire, the dead wrapped in bark cloth
shot(B(24), B(25), (ctx, tl, t) => {
    const u = tl / BAR, cam = bcam({ x: lerp(-40, 40, u), y: lerp(-80, 200, easeOut(u, 2)), z: lerp(1.05, 1.3, easeOut(u, 2)) }, t, { punch: 0.1, kick: 0.025 });
    ceremony(ctx, t, cam, { fire: 1.0 + 0.12 * kickEnv(t, 0.15) });
    // the great fire throws light up the frame; embers ride the kick
    glow(ctx, 540, 1900, 900, '#ff6a20', 0.25 * flick(t, 6) + 0.12 * kickEnv(t, 0.12));
    emberRise(ctx, t, 120, 1.0, 31, [80, 300, 920, 1600]);
    layer(ctx, cam, 1.5, () => { ctx.fillStyle = '#050302'; [[-60, 1950, 260], [1140, 1980, 300]].forEach(([x, y, r]) => { ellipse(ctx, x, y, r, r * 1.5); ctx.fill(); }); });
}, { post: { grade: 'rgba(100,40,15,0.2)' }, flash: 0.6, flashCol: '255,170,90' });

// ------------------------------------------------------------------ S25 42.86–44.57  hands lay leaves over the shroud, one on each beat; a hand rests on top
function shroud(ctx, t, L) {
    // bark-cloth bundle filling the lower frame
    const g = ctx.createLinearGradient(0, 900, 0, 1920); g.addColorStop(0, '#9a7650'); g.addColorStop(0.5, '#6a4c30'); g.addColorStop(1, '#24160c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-100, 1920); ctx.lineTo(-100, 1180); ctx.bezierCurveTo(200, 960, 760, 940, 1180, 1100); ctx.lineTo(1180, 1920); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(40,24,12,0.35)'; ctx.lineWidth = 6;
    for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.moveTo(-100, 1100 + i * 34); ctx.bezierCurveTo(300, 1000 + i * 36, 700, 990 + i * 37, 1180, 1060 + i * 34); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,200,140,0.12)'; ctx.lineWidth = 3; for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.moveTo(-100, 1112 + i * 34); ctx.bezierCurveTo(300, 1012 + i * 36, 700, 1002 + i * 37, 1180, 1072 + i * 34); ctx.stroke(); }
    // binding cords
    ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 16; [200, 560, 900].forEach(x => { ctx.beginPath(); ctx.moveTo(x - 40, 960); ctx.quadraticCurveTo(x + 10, 1400, x - 20, 1920); ctx.stroke(); });
    glow(ctx, 900, 1150, 700, L.key, 0.22 * L.k, 'source-over');
    ctx.restore();
}
let S25_OFF = null;
shot(B(25), B(26), (ctx, tl, t) => {
    const u = tl / BAR, cam = bcam({ x: 0, y: lerp(0, -30, u), z: lerp(1.0, 1.08, u) }, t, { kick: 0.015 });
    const L = withK(L_FIREr, t);
    ctx.fillStyle = '#0c0705'; ctx.fillRect(0, 0, W, H);
    at1(ctx, cam, () => {
        // the mourners behind, out of focus
        // drawn once at half size, then blurred once (a ctx.filter over the whole set blurred every stroke: minutes per frame)
        const off = (S25_OFF ||= Object.assign(document.createElement('canvas'), { width: W / 2, height: H / 2 })), oc = off.getContext('2d');
        oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, off.width, off.height); oc.setTransform(0.5, 0, 0, 0.5, 0, 0);
        ceremony(oc, t, { x: 0, y: 650, z: 1.7 }, { body: false, fireOn: false });
        ctx.save(); ctx.filter = 'blur(5px)'; ctx.drawImage(off, 0, 0, W, H); ctx.restore();
        ctx.fillStyle = 'rgba(8,4,2,0.4)'; ctx.fillRect(-300, -300, 1700, 2600);
        glow(ctx, 1000, 600, 700, '#ff7a2a', 0.3 * flick(t, 3));
        shroud(ctx, t, L);
        // leaves, one laid on every beat (accumulating)
        const LV = [[300, 1150, -0.5, '#3e5a2c'], [720, 1110, 0.4, '#2e4a24'], [500, 1240, -0.1, '#4a6a30'], [860, 1260, 0.7, '#35522a']];
        LV.forEach(([x, y, a, c], i) => { const tb = BT(25, i), k = easeOut(span(t, tb - 0.05, tb + 0.12), 3); if (t < tb - 0.25) return;
            const hx = x + (1 - k) * 160, hy = y - (1 - k) * 320;
            bananaLeaf(ctx, hx, hy, a + (1 - k) * 0.6, 260, c, rngFrom(40 + i), null, 1);
            // the hand that lays it (arrives just before the beat, leaves after)
            const ha = 1 - easeIn(span(t, tb + 0.12, tb + 0.4), 2); if (ha > 0.01 && i < 3) bigHand(ctx, hx + 60, hy - 150 - (1 - ha) * 400, 1.05, Math.PI / 2 + 0.25, { curl: 0.25, who: i % 2 ? 'elder' : 'man' }, L, t);
        });
        // the last beat: a hand rests on the leaves and stays
        const rk = easeOut(span(t, BT(25, 3) + 0.05, BT(25, 3) + 0.3), 2); if (rk > 0) bigHand(ctx, 640, 1220 - (1 - rk) * 300, 1.25, Math.PI / 2 - 0.2, { curl: 0.15, spread: 0.2, who: 'yagi', side: -1 }, L, t);
    });
    emberRise(ctx, t, 30, 0.6, 33, [0, 0, W, 1100]);
}, { post: { grade: 'rgba(100,45,15,0.2)' } });

// ------------------------------------------------------------------ S26 44.57–46.29  faces of grief in firelight (husband, then daughter)
shot(B(26), B(27), (ctx, tl, t) => {
    const h = tl < BAR / 2 ? 0 : 1, lt = tl - h * BAR / 2;
    const cam = bcam({ x: (h ? -1 : 1) * 18 * lt, y: 0, z: 1.0 + 0.06 * lt }, t);
    at1(ctx, cam, () => {
        ceremony(ctx, t, { x: 0, y: 520, z: 1.6 }, { body: false });
        ctx.fillStyle = 'rgba(6,3,2,0.55)'; ctx.fillRect(-300, -300, 1700, 2600);
        const L = withK(h ? L_FIREr : L_FIRE, t);
        if (!h) portrait(ctx, 540, 900, 2.05, 'man', { clay: 0.5, lid: 0.35, tear: 1, browUp: 1.2, browKnit: 0.9, open: 0.12, frown: 0.9, cry: 0.4, tilt: -0.05, lookY: 0.6 }, L, t);
        else portrait(ctx, 540, 920, 2.1, 'girl', { lid: 0.55, tear: 1, cry: 1, browUp: 1.4, browKnit: 0.8, open: 0.4 + 0.1 * Math.sin(t * 8), frown: 1, mWide: 0.3, tremor: 0.3, lookY: 0.5, tilt: 0.08 }, L, t);
    });
    emberRise(ctx, t, 26, 0.7, 41 + h, [0, 900, W, 1000]);
    cutFlash(ctx, lt, 0.2, '255,180,110');
}, { post: { grade: 'rgba(90,40,20,0.2)' } });

// ------------------------------------------------------------------ S27 46.29–48.00  an ember carries us into the body: healthy proteins... then the stop: one turns red
function microBg(ctx, t, red = 0) {
    ctx.fillStyle = vgr(ctx, 0, H, [[0, col(mix('#04121a', '#1a0406', red))], [1, col(mix('#0a0614', '#0c0204', red))]]); ctx.fillRect(0, 0, W, H);
    motes(ctx, t, 90, 0.35, 12, red > 0.5 ? '255,120,90' : '140,220,230', [0, 0, W, H], 10);
    // soft cell membranes drifting behind
    for (let i = 0; i < 7; i++) { const x = (hash(i * 3.3) * 1300 - 100 + t * 14 * (i % 2 ? 1 : -1)) % 1300 - 100, y = hash(i * 9.1) * 1920; ctx.strokeStyle = red > 0.5 ? 'rgba(255,90,70,0.08)' : 'rgba(120,220,230,0.08)'; ctx.lineWidth = 14; ellipse(ctx, x, y, 240 + i * 20, 180 + i * 14, i); ctx.stroke(); }
}
shot(B(27), B(28), (ctx, tl, t) => {
    const STOP = 47.571, zin = easeIn(span(t, B(27), B(27) + 0.45), 2);
    if (t < B(27) + 0.45) {   // the ember: zoom into one glowing spark
        ctx.fillStyle = '#0a0503'; ctx.fillRect(0, 0, W, H);
        const r = lerp(40, 1600, zin); glow(ctx, 540, 960, r, '#ff8a3a', 0.9); glow(ctx, 540, 960, r * 0.4, '#fff0d0', 0.8);
        emberRise(ctx, t, 60, 1 - zin, 51, [0, 0, W, H]);
        return;
    }
    const k = span(t, B(27) + 0.45, B(27) + 0.75);
    const cam = bcam({ x: 0, y: 0, z: lerp(1.25, 1.0, easeOut(k, 2)) }, t);
    microBg(ctx, t, 0);
    at1(ctx, cam, () => {
        PFIELD.forEach((p, i) => { if (Math.hypot(p.x - 540, p.y - 960) < 160) return; ctx.globalAlpha = t >= STOP ? 0.35 : 1; protein(ctx, p.x + Math.sin(t + p.seed) * 6, p.y + Math.cos(t * 0.8 + p.seed) * 6, p.s * (1 + 0.04 * kickEnv(t, 0.15)), p.rot, 0, t, p.seed); ctx.globalAlpha = 1; });
        // the one in the middle: healthy, then (on the stop) it folds wrong
        const m = easeOut(clamp((t - STOP) / 0.14), 3);
        protein(ctx, 540, 960, 1.25 + 0.3 * m, 0.2, m, t, 7);
        if (t >= STOP) { const p = 1 - clamp((t - STOP) / 0.4); glow(ctx, 540, 960, 600, '#ff2a10', 0.5 * p + 0.25); }
    });
    if (t < B(27) + 0.75) flash(ctx, (1 - k) * 0.8, '255,220,180');
    if (t >= STOP) { ctx.fillStyle = `rgba(0,0,0,${0.35 * clamp((t - STOP) / 0.1)})`; ctx.fillRect(0, 0, W, H); }
}, { post: { grade: 'rgba(30,40,60,0.15)', grain: 0.06 } });

// ------------------------------------------------------------------ S28 48.00–49.71  IMPACT: the misfold spreads; every healthy protein it touches turns, on the 16ths
shot(B(28), B(29), (ctx, tl, t) => {
    const u = tl / BAR, red = clamp(u * 1.4);
    const cam = bcam({ x: 0, y: 0, z: lerp(1.0, 0.86, easeOut(u, 2)), r: lerp(0, 0.05, u) }, t, { punch: 0.1, shake: 18 });
    microBg(ctx, t, red);
    at1(ctx, cam, () => proteinField(ctx, t, { src: [540, 960], t0: B(28), speed: 560 }));
    glow(ctx, 540, 960, 1200, '#ff2a10', 0.18 * red + 0.15 * kickEnv(t, 0.1));
}, { post: { grade: 'rgba(80,15,10,0.2)', grain: 0.07 }, flash: 0.6, flashCol: '255,80,50' });

// ------------------------------------------------------------------ S29–S30 49.71–53.14  "They could hide for decades": a man grows old while the calendar flips on the beat
const YEARS = [1957, 1958, 1960, 1962, 1963, 1965, 1966, 1968, 1970, 1971, 1973, 1975, 1977, 1979, 1981, 1983];
shot(B(29), B(31), (ctx, tl, t) => {
    const u = tl / (2 * BAR), bi = clamp(Math.floor(tl / BEAT * 2), 0, YEARS.length - 1);   // a page every 8th
    const age = clamp(u * 1.0) * 0.95;
    const cam = bcam({ x: 0, y: 0, z: lerp(1.0, 1.1, u) }, t, { kick: 0.015 });
    // the hut, getting darker and older behind him
    hutInterior(ctx, t, cam, { fireX: 960, fireY: 1400, post: false, dim: u * 0.4 });
    // twist (51.759): a wrong smile flickers across his face for a moment
    const tw = Math.exp(-Math.max(0, t - 51.759) / 0.18) * (t >= 51.759 ? 1 : 0);
    at1(ctx, cam, () => portrait(ctx, 540, 800, 1.75, 'man', { age, gaunt: age * 0.6, lid: 0.85 - age * 0.25, lookX: -0.2, smile: tw * 0.85, open: tw * 0.3, wide: tw * 0.5, browUp: 0.3 + tw * 0.9, tremor: tw * 0.6 + age * 0.08, beard: 1 }, withK(L_FIREr, t), t));
    // calendar pages tearing off on the 8ths (lower right)
    const tp = tl - bi * BEAT / 2, fly = clamp(tp / 0.18);
    calPage(ctx, 830, 1560, 1.05, 0.06, YEARS[Math.min(bi + 1, YEARS.length - 1)]);
    if (fly < 1) { ctx.save(); ctx.globalAlpha = 1 - fly; calPage(ctx, 830 - fly * 420, 1560 - fly * 260, 1.05 * (1 + fly * 0.3), 0.06 - fly * 1.2, YEARS[bi]); ctx.restore(); }
}, { post: { grade: 'rgba(80,50,30,0.18)' } });

// ------------------------------------------------------------------ S31 53.14–54.86  he lies in the hut, weak and shaking; his wife holds his hand
shot(B(31), B(32), (ctx, tl, t) => {
    const u = tl / BAR, cam = bcam({ x: 0, y: 0, z: lerp(1.0, 1.08, u) }, t);
    ctx.fillStyle = '#0a0604'; ctx.fillRect(0, 0, W, H);
    at1(ctx, cam, () => {
        // a woven mat beneath him
        ctx.fillStyle = '#4a3420'; ctx.fillRect(-200, -200, 1500, 2400);
        ctx.strokeStyle = 'rgba(20,10,4,0.45)'; ctx.lineWidth = 5; for (let i = -30; i < 60; i++) { ctx.beginPath(); ctx.moveTo(i * 40, -200); ctx.lineTo(i * 40 - 800, 2200); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i * 40 - 800, -200); ctx.lineTo(i * 40, 2200); ctx.stroke(); }
        lightPool(ctx, 700, 800, 900, '#ff9a50', 0.25 * flick(t, 8));
        portrait(ctx, 600, 820, 1.95, 'man', { age: 0.95, gaunt: 0.8, lid: 0.35, tremor: 0.9, open: 0.2, browUp: 0.8, browKnit: 0.5, lookX: 0.6, tilt: -1.3, tear: 0.4 }, withK({ x: 0.7, key: '#ff9a50', k: 0.8, rim: '#ffcf90', rimK: 0.4, amb: '#18202e' }, t), t);
        // her hand over his (wife, from the right), his trembling hand below
        bigHand(ctx, 860, 1640, 1.15, -Math.PI / 2 - 0.5, { curl: 0.6, tremor: 0.9, who: 'man' }, L_FIREr, t);
        bigHand(ctx, 1060, 1520, 1.2, Math.PI + 0.35, { curl: 0.35, tremor: 0.1, who: 'yagi', side: -1 }, L_FIREr, t);
    });
    ctx.fillStyle = vgr(ctx, 0, H, [[0, 'rgba(0,0,0,0.4)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.5)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(70,45,30,0.2)' } });

// ------------------------------------------------------------------ S32 54.86–56.57  IMPACT · "no cure": his wife beside him, helpless; the fire dims with every unison hit
shot(B(32), B(33), (ctx, tl, t) => {
    const u = tl / BAR, uni = decayFrom('unison', t, 0.25), fk = lerp(1, 0.35, u) + uni * 0.5;
    const cam = bcam({ x: 0, y: 0, z: lerp(1.12, 1.0, easeOut(u, 2)) }, t, { punch: 0.1 });
    hutInterior(ctx, t, cam, { fireX: 980, fireY: 1450, post: false, fire: fk, dim: u * 0.35 });
    const L = { x: 0.75, key: '#ff9040', k: 0.4 + 0.75 * fk, rim: '#8fb4ff', rimK: 0.5, amb: '#18263a' };
    at1(ctx, cam, () => portrait(ctx, 520, 880, 2.15, 'yagi', { lid: 0.7, tear: 1, cry: 0.8, browUp: 1.35, browKnit: 0.9, open: 0.18 + 0.12 * uni, frown: 0.9, tremor: 0.15, lookX: 0.5, lookY: 0.55, tilt: 0.06 }, L, t));
    glow(ctx, 980, 1450, 900, '#ff7a30', 0.3 * uni);
    ctx.fillStyle = `rgba(0,0,0,${0.3 * u})`; ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(80,40,20,0.2)' }, flash: 0.5 });

// ------------------------------------------------------------------ S33 56.57–58.29  "The ritual ended.": the fire goes out in a puff of smoke; dawn comes over the ridges
shot(B(33), B(34), (ctx, tl, t) => {
    const OUT = BT(33, 1), DAWN = BT(33, 2), u = tl / BAR;
    if (t < DAWN) {
        const cam = bcam({ x: 0, y: 360, z: 1.35 }, t, { punch: 0.06 });
        const fk = t < OUT ? 1 : Math.max(0, 1 - (t - OUT) / 0.12);
        ceremony(ctx, t, cam, { fire: Math.max(0.02, fk), body: false, fireOn: fk > 0.03 });
        if (t >= OUT) at1(ctx, cam, () => { const k = (t - OUT) / (DAWN - OUT);
            for (let i = 0; i < 14; i++) { const a = hash(i * 7.3), x = 540 + (a - 0.5) * 140 * (1 + k * 3), y = 1720 - k * (300 + hash(i * 3.1) * 500); ctx.fillStyle = `rgba(150,140,130,${0.35 * (1 - k * 0.6)})`; ellipse(ctx, x, y, 60 + k * 160, 40 + k * 110, a * 3); ctx.fill(); } });
        if (t >= OUT) { ctx.fillStyle = `rgba(0,0,0,${0.5 * clamp((t - OUT) / 0.1)})`; ctx.fillRect(0, 0, W, H); }
    } else {
        const k = (t - DAWN) / (B(34) - DAWN);
        const cam = bcam({ x: 0, y: lerp(120, 0, easeOut(k, 2)), z: lerp(1.15, 1.0, easeOut(k, 2)) }, t);
        vista(ctx, t, cam, { tod: 'dawn', sunX: 540, sunY: lerp(1100, 900, k) });
        village(ctx, t, cam, { tod: 'dawn', huts: [[160, 1580, 1.0, 0], [940, 1620, 1.15, 0]] });
        glow(ctx, 540, 1000, 900, '#ffd8a0', 0.25 * k);
        flash(ctx, (1 - clamp((t - DAWN) / 0.25)) * 0.7, '255,230,190');
    }
}, { post: { grade: 'rgba(90,70,40,0.12)' } });

// ------------------------------------------------------------------ S34 58.29–60.00  years later: daylight, children run and play in the village
shot(B(34), B(35), (ctx, tl, t) => {
    const u = tl / BAR, cam = bcam({ x: lerp(-40, 40, u), y: 260, z: 1.35 }, t, { kick: 0.02 });
    vista(ctx, t, cam, { tod: 'day', yOff: 60 });
    village(ctx, t, cam, { tod: 'day', huts: [[120, 1500, 0.9, 0], [960, 1540, 1.1, 0]] });
    at1(ctx, cam, () => {
        const kids = foreCrowd(4, 611);
        kids.forEach((ch, i) => { ch = Object.assign({}, ch, { h: 0.62 + (i % 2) * 0.08 });
            const x0 = [180, 420, 680, 880][i], dir = i % 2 ? -1 : 1;
            fig(ctx, ch, tt => { const X = q => x0 + dir * ((q - B(34)) * 160) + Math.sin(q * 2 + i) * 20;
                const p = walker(tt, per(620 + i), { X, y: 1760 - (i % 2) * 40, s: 0.78, light: DUSK_L, flip: dir < 0, step: BEAT / 2, leanK: 2, pose: { smile: 0.9, mouthOpen: 0.4 } });
                p.y -= Math.abs(Math.sin((tt + i * 0.1) / BEAT * Math.PI)) * 50 * 0.78; return p; }, t); });
        // a mother watching, smiling
        fig(ctx, FC.yagi, tt => idle(tt, per(640), { x: 1000, y: 1800, s: 0.95, flip: true, light: DUSK_L, style: 1, pose: { smile: 0.7, lookX: -0.6 } }), t);
    });
    birds(ctx, t, { n: 6, y0: 260, s: 1.2, seed: 61 });
}, { post: { grade: 'rgba(80,80,40,0.08)' } });

// ------------------------------------------------------------------ S35–S36 60.00–63.43  "The disease began to disappear.": the markers go out on the beat and on the last tutti
const MARK_OFF = (() => {
    const L = []; for (let i = 0; i < 20; i++) L.push(B(35) + Math.floor(i * 15 / 20) * S16);    // 20 go out over the first bar, on the 16ths
    [61.714, 61.929, 62.044, 62.259, 62.357].forEach(x => L.push(x));                         // 5 on the tutti stop-hits
    L.push(62.571);                                                                            // the last one on the giggle
    return L;
})();
shot(B(35), B(37), (ctx, tl, t) => {
    const u = tl / (2 * BAR), last = 62.571;
    const cam = bcam({ x: lerp(-40, -76, easeInOut(u, 2)), y: lerp(0, 48, easeInOut(u, 2)), z: lerp(1.15, 1.9, easeInOut(u, 2)) }, t, { punch: 0.05 });
    at1(ctx, cam, () => {
        desk(ctx, t, { lampX: 540, lampY: 300 });
        mapSheet(ctx, t, { foreGlow: t < last ? 1 : Math.max(0, 1 - (t - last) / 0.6), head: 'KURU CASES · EASTERN HIGHLANDS', marks: (i) => { const off = MARK_OFF[i] ?? 1e9; return t < off ? 1 : Math.max(0, 1 - (t - off) / 0.08); } });
    });
    // a soft pop of light where each one went out
    const pops = MARK_OFF.reduce((m, o) => Math.max(m, t >= o ? Math.exp(-(t - o) / 0.07) : 0), 0);
    flash(ctx, pops * 0.06, '255,220,170');
    if (t > last) { ctx.fillStyle = `rgba(0,0,0,${0.5 * easeIn(span(t, last + 0.3, B(37)), 2)})`; ctx.fillRect(0, 0, W, H); }
}, { post: { grade: 'rgba(90,60,30,0.16)' } });

// ------------------------------------------------------------------ S37 63.43–end  the final image: Yagi again, but at peace in the morning light; title slam on the final hit
shot(B(37), DUR, (ctx, tl, t) => {
    const FIN = B(38), LAST = 65.687, u = clamp(tl / 3);
    const cam = bcam({ x: 0, y: 0, z: lerp(1.12, 1.0, easeOut(u, 2)) }, t, { punch: 0.08 });
    vista(ctx, t, cam, { tod: 'dawn', sunX: 760, sunY: 820, yOff: -60 });
    village(ctx, t, cam, { tod: 'dawn', huts: [[140, 1560, 0.9, 0], [980, 1600, 1.1, 0]] });
    ctx.fillStyle = 'rgba(10,6,4,0.35)'; ctx.fillRect(0, 0, W, H);
    const lk = Math.exp(-Math.max(0, t - LAST) / 0.25) * (t >= LAST ? 1 : 0);   // the last tiny laugh
    const close = easeInOut(span(t, LAST + 0.35, LAST + 1.2), 2);
    at1(ctx, cam, () => portrait(ctx, 540, 1120, 2.0, 'yagi', { smile: 0.35 + lk * 0.4, open: lk * 0.25, lid: 1 - close * 0.95, browUp: 0.2, tear: 0.35, lookX: -0.15, tilt: -0.04 }, { x: 0.65, key: '#ffc890', k: 1.0, rim: '#ffe0b0', rimK: 0.8, amb: '#2a3040' }, t));
    glow(ctx, 760, 820, 700, '#ffd8a0', 0.22);
    motes(ctx, t, 50, 0.45, 77, '255,230,190', [0, 0, W, H], 8);
    // darken the top for the title, then fade to black at the very end
    ctx.fillStyle = vgr(ctx, 0, 760, [[0, 'rgba(0,0,0,0.65)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, 760);
    if (t >= FIN) flash(ctx, Math.exp(-(t - FIN) / 0.12) * 0.8, '255,240,220');
    ctx.fillStyle = `rgba(0,0,0,${easeIn(span(t, DUR - 1.4, DUR - 0.05), 2)})`; ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(90,60,40,0.12)', vig: 1 } });
