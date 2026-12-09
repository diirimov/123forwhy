// ============================================================================
// THE DANCING CATS · V2 · THE OPENING (0 – 7.067): no establishing shot. The film starts on the symptom.
//  0.000  S1  ECU: a cat's forepaws on the wet planks at dawn, trembling; the claws grip on the odaiko; the toes
//             twitch on the shamisen notes; the near paw lifts (0.3), hangs, and comes down on its back (knuckled)
//             on the kachi at 0.882. Slow push-in. Voice: "In 1956 …" (cut on the kachi at 1.105: about one second)
//  1.105  S2  pull back: the whole cat on the pier, legs splayed, fighting for balance; it lurches on "dancing" (2.43)
//  2.650  S3  ECU: its eyes. Pupils blow wide on the chu (2.873); the eyes flick (nystagmus) under the shime roll
//  3.533  S4  THE DROP. Low angle from the planks: the cat spinning in the foreground; above it the villagers lean in,
//             backlit by the sunrise; flash on the odaiko; title MINAMATA, JAPAN · 1956 blows in like sea spray
//  5.300  S5  CU: the girl, frightened; her mother's hand closes on her shoulder; she flinches on the chu (5.963)
// ============================================================================
'use strict';
const LT_DAWNB = { x: -0.25, key: '#ffc890', amb: '#1a1830', rim: '#ffd2a0', rimK: 1.25, k: 1 };
const LT_DAWNF = { x: -0.55, key: '#ffcf9a', amb: '#241c34', rim: '#ffcf98', rimK: 1.5, k: 1 };
const bump = (t, a, b, c, d) => smooth(span(t, a, b)) * (1 - smooth(span(t, c, d)));
// soft() for a layer with transparency: clears its low-res canvases first (soft() assumes an opaque layer)
function softA(ctx, key, k, fn) { const d = Math.max(1, Math.round(k)), w = Math.ceil(W / d), h = Math.ceil(H / d);
    for (const kk of ['soft' + key, 'soft2' + key]) { const c = pooled(kk, w, h).getContext('2d'); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.restore(); }
    soft(ctx, key, k, fn); }
// soft background for the plank-level shots: the harbour at dawn, blurred, with the pier's far planks in it
function dcPlankBG(ctx, t, cam, key, hz = 1000, blur = 6) {
    soft(ctx, key, blur, c => dcDock(c, t, cam, { hz, props: false, sunX: 700 }));
}
// a puddle on the planks that mirrors the dawn sky and whatever stands in it (fn draws the subject, flipped about gy)
function dcPuddle(ctx, t, x, y, rx, ry, gy, fn, o = {}) {
    const T = DC_TOD.dawn;
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, y - ry, 0, y + ry, [[0, T.sky[3]], [0.5, T.sky[2]], [1, T.sky[1]]]); ctx.globalAlpha = 0.75; ctx.fillRect(x - rx, y - ry, rx * 2, ry * 2); ctx.globalAlpha = 1;
    if (fn) { ctx.save(); ctx.translate(0, gy * 2); ctx.scale(1, -1); ctx.globalAlpha = 0.42; fn(ctx); ctx.restore(); ctx.globalAlpha = 1; }
    // the ripples (o.hits: times a ring starts)
    for (const h of (o.hits || [])) { const d = t - h; if (d < 0 || d > 1.2) continue; const u = d / 1.2; ctx.strokeStyle = col('#fff4e0', 0.5 * (1 - u)); ctx.lineWidth = 3 * (1 - u) + 1;
        for (let q = 0; q < 3; q++) { const uu = clamp(u * 1.4 - q * 0.18); if (uu <= 0) continue; ctx.beginPath(); ctx.ellipse(o.rx0 ?? x, y + ry * 0.1, rx * 1.1 * uu, ry * 1.1 * uu, 0, 0, TAU); ctx.stroke(); } }
    ctx.fillStyle = rg(ctx, x, y, rx * 0.2, rx, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(20,14,20,0.4)']]); ctx.fillRect(x - rx, y - ry, rx * 2, ry * 2);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,220,180,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
}
// ---------------------------------------------------------------- S1 · 0.000 the paws
shot(0, 1.105, (ctx, lt, t, dur) => {
    const C = CATS.mike, z = 1 + 0.07 * easeInOut(lt / dur, 2), hit = decayFrom('odaiko', t, 0.45), hk = noteOn('hook', t, 0.09);
    ctx.save(); ctx.translate(540, 1560); ctx.scale(z, z); ctx.translate(-540, -1560);
    const cam = { x: 0, y: -260, z: 1, r: 0 };
    dcPlankBG(ctx, t, cam, 's1bg', 1000, 7);
    // the pier's near planks, sharp where the paws stand
    ctx.save(); ctx.beginPath(); ctx.rect(-200, 1500, 1500, 600); ctx.clip(); layer(ctx, cam, 1, () => dcDeck(ctx, t, DC_TOD.dawn, 1000, 1420, 2300, { vx: 540, puddles: 0, sunX: 700 })); ctx.restore();
    ctx.fillStyle = lg(ctx, 0, 1460, 0, 1560, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(10,8,14,0)']]); ctx.fillRect(0, 1460, W, 100);
    // the paws: the far one (left) dimmer; the near one (right, the orange patch) is the one that fails
    const trem = 0.5 + 0.45 * lt / dur + 0.4 * hit, claw = clamp(0.25 + 0.75 * hit + 0.3 * hk);
    const lift = 0.55 * bump(t, 0.3, 0.5, 0.7, 0.882), kn = 0.9 * smooth(span(t, 0.62, 0.882)), land = decayFrom('kachi', t, 0.12) * (t > 0.86 ? 1 : 0);
    const farP = c => catPawECU(c, C, 300, 1700, 1.55, t, LT_DAWNB, { trem, claw: claw * 0.9, dim: 0.22, seed: 2, lean: 0.07, spread: 0.2 + 0.25 * hk, top: -720 });
    const nearP = c => catPawECU(c, C, 790, 1790 - land * 10, 1.72, t, LT_DAWNB, { trem: trem + land, claw: clamp(claw * (1 - kn * 0.6)), lift, knuckle: kn, seed: 3, patch: true, lean: -0.05 + lift * 0.1 + kn * 0.05, spread: 0.2 + 0.3 * hk, top: -700 });
    dcPuddle(ctx, t, 640, 1850, 440, 64, 1790, nearP, { hits: [0, 0.882] });
    farP(ctx); nearP(ctx);
    // the chest and the breast fur over the tops of the legs, out of focus, breathing fast
    softA(ctx, 's1ch', 4, c => catChestECU(c, C, 545, 330, 1.45, t, LT_DAWNB, { trem: 0.7 }));
    dcScratch(ctx, 300, 1710, 1.55, claw * 0.8, 3); dcScratch(ctx, 790, 1800, 1.7, claw * (1 - kn) * 0.8, 5);
    // a drop of water shaken off the lifted paw
    if (t > 0.5 && t < 1.1) { const u = (t - 0.5) / 0.6; ctx.fillStyle = 'rgba(255,236,210,0.8)'; ellipse(ctx, 800 + u * 40, 1700 - 140 * lift + u * u * 300, 5, 7); ctx.fill(); }
    ctx.restore();
    ttMotes(ctx, t, 0, 600, W, 1300, 40, '#ffe0b8', 0.5, 5);
}, { post: { grade: 'rgba(60,50,110,0.14)', vig: 0.95 }, name: 'S1 paws' });
// ---------------------------------------------------------------- S2 · 1.767 the reveal: the cat fighting for balance
shot(1.105, 2.65, (ctx, lt, t, dur) => {
    const C = CATS.mike, u = easeOut(clamp(lt / dur), 2.2);
    const cam = { x: lerp(60, 0, u), y: lerp(-80, 0, u), z: lerp(1.55, 1.04, u), r: -0.015 * (1 - u) };
    soft(ctx, 's2bg', 3, c => { dcDock(c, t, cam, { hz: 640, props: false, sunX: 720 }); });
    // the cat: a trembling stand becoming an ataxic stumble; it lurches on "dancing" (2.43)
    const st = bump(t, 2.38, 2.46, 2.6, 2.75), p = catAtaxia(t * 0.9 + 3, 0.55 + 0.5 * st);
    const tr = catTrembleStand(t, 1); p.trem = Math.max(p.trem, 0.8); p.claw = 0.6;
    p.roll = (p.roll || 0) - 0.12 * st; p.sy += 18 * st; p.feet.FN[0] += 50 * st; p.knuckle.FN = Math.max(p.knuckle.FN || 0, 0.9 * st);
    p.head = Object.assign({}, p.head, { pupil: 0.9, ears: 0.5, open: 1.15, nyst: 0.5, lookX: -0.2, drool: 0.3, whisk: -0.4 });
    L(ctx, cam, 1, () => catFig(ctx, 600 - 30 * st, 1220, 1.6, C, p, LT_DAWNB, t, { dir: -1 }));
    // foreground: a coil of rope and the edge of a fish basket, out of focus, passing the lens as the camera pulls back
    softA(ctx, 's2fg', 5, c => L(c, cam, 1.6, () => { dcRope(c, 1000, 1880, 2.4, DC_TOD.dawn); dcFloats(c, -60, 1800, 2.2, DC_TOD.dawn, 3); dcBasket(c, 120, 1960, 2.0, DC_TOD.dawn, t); }));
}, { post: { grade: 'rgba(60,50,110,0.12)', vig: 0.9 }, name: 'S2 reveal' });
// ---------------------------------------------------------------- S3 · 2.650 the eyes
shot(2.65, 3.533, (ctx, lt, t, dur) => {
    const C = CATS.mike, z = 1 + 0.08 * easeIn(lt / dur, 1.5), dil = smooth(span(t, 2.84, 2.96)), roll = noteOn('shime', t, 0.06);
    ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900);
    catEyesECU(ctx, C, 540 + 6 * Math.sin(t * 2.3), 800, 1.14, t, LT_DAWNB, { pupil: 0.3 + 0.7 * dil, open: 1.0 + 0.12 * dil, nyst: 0.3 + 0.5 * dil, lookX: -0.1, trem: 0.6 + 0.5 * roll + 0.3 * dil, wet: 0.7, third: 0.18 * (1 - dil) });
    ctx.restore();
}, { post: { grade: 'rgba(60,50,110,0.12)', vig: 1.0 }, name: 'S3 eyes' });
// ---------------------------------------------------------------- S4 · 3.533 the drop: the villagers above the spinning cat
shot(3.533, 5.3, (ctx, lt, t, dur) => {
    const T = DC_TOD.dawn, hit = decayFrom('odaiko', t, 0.25);
    const cam = { x: -20 + lt * 30, y: 0, z: 1.02 + lt * 0.025 + hit * 0.03, r: 0.01 * Math.sin(t * 0.8) };
    // the sky behind them, low sun, the eave of a house top left with a red lantern swinging; a pine bough top right
    L(ctx, cam, 0.1, () => dcSky(ctx, T, -400, 1500, 640, 1420, t));
    soft(ctx, 's4bg', 3, c => L(c, cam, 0.3, () => { dcFactoryFar(c, 220, 1500, 0.9, t, T); dcIslands(c, 1500, T, 7, 2);
        c.strokeStyle = 'rgba(20,14,20,0.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-200, 250); c.quadraticCurveTo(400, 330, 1300, 230); c.stroke();
        for (const [lx_, ly_] of [[110, 300], [560, 330], [930, 290]]) dcChochin(c, lx_ + 10 * Math.sin(t * 1.7 + lx_), ly_ + 60, 0.9, t, 1);
        dcPine(c, 1180, 1500, 1.3, t, T, { seed: 9, dir: -1 }); }));
    // the villagers, looking down at the cat; all of them flinch on the odaiko
    const Lt = LT_DAWNF, fl = hit * 18;
    const people = [
        [DC.grand, 1000, 980, 0.56, hx('sorrow', 'worry', 0.4, { lookY: 0.45, lookX: -0.4, pitch: 0.12, yaw: -0.25 }), 3],
        [DC.neigh, 90, 1010, 0.58, hx('worry', 'shock', 0.5 * hit + 0.2, { lookY: 0.4, lookX: 0.35, pitch: 0.1, yaw: 0.28 }), 3],
        [DC.father, 290, 720, 0.98, hx('concern', 'shock', 0.6 * hit + 0.15, { lookY: 0.5, lookX: 0.25, pitch: 0.14, yaw: 0.2, sweat: 0.2 }), 1.6],
        [DC.mother, 820, 770, 0.92, hx('worry', 'shock', 0.5 * hit, { lookY: 0.45, lookX: -0.25, pitch: 0.12, yaw: -0.2 }), 1.6],
        [DC.girl, 560, 1050, 0.78, { fearBrow: 0.9, browIn: 0.5, browUp: 0.55, wide: 0.45 + 0.3 * hit, jaw: 0.08, fearMouth: 0.25, lookY: 0.55, lookX: -0.05, pitch: 0.14 }, 1.6],
    ];
    for (const [P, x, y, s, ex, bl] of people) softA(ctx, 's4p' + P.seed, bl, c => L(c, cam, 0.7, () => { const b = fbm(t * 0.6, P.seed) * 8; ex.blink = hxBlink(t, P.seed); hvFace(c, x + b, y - fl * s + b * 0.5, s, P, ex, Lt, t); }));
    // their bodies fall into the shadow of the eaves; the low sun rims their heads
    ctx.fillStyle = lg(ctx, 0, 1050, 0, 1560, [[0, 'rgba(14,10,20,0)'], [1, 'rgba(14,10,20,0.85)']]); ctx.fillRect(0, 1050, W, 520);
    // the planks the camera lies on, and the cat spinning on them in the foreground (catSpin: the turn, the sway)
    L(ctx, cam, 1, () => { ctx.fillStyle = lg(ctx, 0, 1300, 0, 1920, [[0, 'rgba(26,18,26,0)'], [0.35, 'rgba(26,18,26,0.92)'], [1, '#0c080c']]); ctx.fillRect(-300, 1300, 1700, 700);
        const sp = catSpin(t, 1.15, 1); catFig(ctx, 560, 1930, 1.7, CATS.mike, sp.p, LT_DAWNB, t, { dir: sp.dir, sq: sp.sq }); });
}, { post: { grade: 'rgba(80,50,90,0.12)', vig: 0.85 }, name: 'S4 villagers' });
// ---------------------------------------------------------------- S5 · 5.300 the girl
shot(5.3, 7.067, (ctx, lt, t, dur) => {
    const P = DC.girl, Lt = LT_DAWNF, fl = decayFrom('chu', t, 0.18) * (t > 5.9 ? 1 : 0.35), grip = smooth(span(t, 5.5, 5.95)) + 0.3 * fl;
    const cam = { x: lt * 14, y: lt * -6, z: 1.0 + lt * 0.035, r: 0 };
    soft(ctx, 's5bg', 6, c => { dcDock(c, t, { x: 260, y: -120, z: 1.3, r: 0 }, { hz: 1100, props: false, sunX: 520 }); dcChochin(c, 180, 420, 1.6, t, 1);
        hvFace(c, 120, 980, 0.8, DC.neigh, { lookY: 0.4, lookX: 0.3, browIn: 0.7, yaw: 0.3 }, Lt, t); });
    const k = smooth(span(t, 5.3, 6.6)), ex = { fearBrow: 0.6 + 0.4 * k, browIn: 0.45 + 0.15 * k, browUp: 0.5 + 0.3 * fl, wide: 0.25 + 0.3 * k + 0.4 * fl, jaw: 0.02 + 0.06 * fl, fearMouth: 0.08 + 0.1 * k, press: 0.35 * (1 - fl), frown: 0.3 * k, lookY: 0.4 - 0.25 * fl, lookX: -0.3, pitch: 0.06 - 0.05 * fl, yaw: -0.12, roll: -0.03 * fl, tear: 0.6 * k, stream: 0.3 * k };
    ex.blink = Math.max(hxBlink(t, 5, 2.4), clamp(fl * 1.6 - 0.6));
    L(ctx, cam, 1, () => { const x = 540 - 10 * fl, y = 820 - 14 * fl; hvFace(ctx, x, y, 1.35, P, ex, Lt, t);
        // her mother's hand from the right, on her shoulder; it tightens when she flinches
        const [sx, sy] = hvShoulder(x, y, 1.35, P, 1);
        hvArm(ctx, 1260, 1260, 1130, 1520, sx - 110, sy - 30 + 10 * grip, 1.15, DC.mother, Lt, { sleeve: { col: '#4a5a74', len: 0.55 }, hand: { curl: 0.35 + 0.4 * grip, spread: 0.12, side: -1, back: true } }); });
}, { post: { grade: 'rgba(70,50,100,0.12)', vig: 0.9 }, name: 'S5 girl' });
