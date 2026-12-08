// ============================================================================
// HANTAVIRUS 1993 · PART A · 0 – 21.176 s: the hook (drowning on dry land), the runner, the dance, her fever,
// her breath failing, his drive to the funeral. Bars 0-3 = HOOK INTRO, 4-11 = GROOVE A.
// ============================================================================
'use strict';

// ---------------------------------------------------------------- the cracked lakebed at dawn (shared by the hook and the ending)
function hvLakeWorld(ctx, t, c, o = {}) {
    const hy = o.hy ?? 1000, tod = o.tod || 'dawn';
    L(ctx, c, 0.15, () => hvSky(ctx, t, { tod, hy, sunR: o.sunR ?? 62, sunX: o.sunX ?? 700, sunY: o.sunY ?? hy - 40, clouds: 6, seed: 12, stars: tod === 'night' ? 1 : 0 }));
    L(ctx, c, 0.3, () => hvMesas(ctx, hy, 3, { pal: tod === 'night' ? { body: '#1a1a34', shadow: '#0a0a1a', lit: '#3a4a7a' } : { body: '#8a3a3a', shadow: '#3a1830', lit: '#ff9a6a', haze: '#ffb080', hazeA0: 0.2, hazeA1: 0.65 }, h: 190, w: 560 }));
    L(ctx, c, 0.6, () => { fogLayer(ctx, t, hy - 60, 160, tod === 'night' ? '#4a5a8a' : '#ffc090', 0.35, 14, 3); });
    L(ctx, c, 1.0, () => hvCracked(ctx, hy, { pal: tod === 'night' ? 'night' : 'dawn' }));
}
// the runner kneeling, clutching his chest, head thrown back gasping (pose factory)
function hvKneelGasp(x, y, s, k = 1, o = {}) {
    return hvP({ x, y, s, light: o.light || LT.gold, seed: 3, emo: 'terror', emoK: 0.9, look: o.look ?? 0.1, pose: tt => {
        const p = { bob: 230 * k, footL: [-120, 0], footR: [110, 0], heelL: 0.6, heelR: 0.2, kneeOut: 0.9, lean: 0.05 * k, armL: { ik: [-10, 40], bend: 1 }, armR: { ik: [34, -40], bend: -1 },
            handL: { curl: [0.3, 0.35, 0.4, 0.45, 0.4], spread: 0, rot: -1.0 }, handR: { curl: [0.6, 0.7, 0.75, 0.8, 0.6], spread: 0, rot: 1.2 } };
        hvGasp(p, tt, k * 1.2, BEAT); p.pitch -= 0.2 * k; return p; } });
}
// approximate mouth position of a figure (for bubbles): head centre minus a little
const hvMouth = (x, y, s, ch, bob = 0) => [x, y - (HV_HEAD - bob - 26) * s * (ch.h || 1)];

// ---------------------------------------------------------------- S01 0.000 – 1.765  in motion from frame 0: he kneels on the dry lakebed, drowning
shot(0, B(1), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: 40, z: 1.06 }], [B(1), { x: 0, y: 10, z: 1.17 }]], tl, t, { kick: 0.008 });
    hvLakeWorld(ctx, t, c, { sunX: 760 });
    const ch = HVC.runner, s = 1.28, X = 520, Y = 2030;
    L(ctx, c, 1.0, () => {
        // dust devils of fine silt crawl over the cracks
        hvDust(ctx, t, 60, { region: [0, 1300, W, 600], k: 0.8, color: '#ffd8b0', a: 0.5, mode: 'source-over', size: 1.4 });
        hvPerson(ctx, ch, hvKneelGasp(X, Y, s, 1), t, { shA: 0.55 });
        const m = hvMouth(X, Y, s, ch, 230); hvBubbles(ctx, t, m[0] + 20, m[1], 16, 1, { s: 1.3, rise: 820 });
    });
    hvCaustics(ctx, t, 0.5 + 0.12 * Math.sin(t * 2));
    impactBloom(ctx, t, 0, '#bff0ff', 0.3, 0.5);
}, { post: { grade: 'rgba(40,110,140,0.16)' } });

// ---------------------------------------------------------------- S02 1.765 – 2.206  ECU: his face, eyes wide, the water line rising over the mouth
shot(B(1), 2.206, (ctx, tl, t) => {
    const ch = HVC.runner, s = 3.3, cy = 900;
    const c = cam([[0, { z: 1.0 }], [0.44, { z: 1.06 }]], tl, t);
    L(ctx, c, 0.6, () => { ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#ff9a70'], [1, '#6a2a3a']]); ctx.fillRect(-300, -300, W + 600, H + 600); glow(ctx, 860, 520, 600, '#ffe0a0', 0.5); });
    L(ctx, c, 1.0, () => { hvPerson(ctx, ch, hvP({ x: 560, y: hvHeadY(cy, s, ch), s, light: LT.gold, seed: 4, emo: 'terror', look: -0.15, pose: tt => { const p = { armL: { ik: [-60, 200], bend: 1 }, armR: { ik: [60, 200], bend: -1 } }; hvGasp(p, tt, 1.4, BEAT / 2); p.pitch -= 0.15; return p; } }), t, { shadow: false });
        const lv = lerp(1500, 1080, easeIn(span(tl, 0, 0.44), 2));
        ctx.fillStyle = 'rgba(80,170,200,0.35)'; ctx.fillRect(-300, lv, W + 600, H); ctx.strokeStyle = 'rgba(230,255,255,0.8)'; ctx.lineWidth = 6; ctx.beginPath(); for (let x = -40; x <= W + 40; x += 30) { const y = lv + Math.sin(x * 0.02 + t * 8) * 10; x < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
        hvBubbles(ctx, t, 560, 1180, 10, 1, { s: 1.8, rise: 1100, spread: 3 }); });
    hvCaustics(ctx, t, 0.6);
    hvFlash(ctx, tl, 0.08, 0.35);
}, { post: { grade: 'rgba(40,110,140,0.18)' } });

// ---------------------------------------------------------------- S03 2.206 – 3.529  "drowning": the chest film, both lungs filling with water from the bases
shot(2.206, B(2), (ctx, tl, t) => {
    const c = cam([[0, { z: 1.12 }], [1.32, { z: 1.0 }]], tl, t, { kick: 0.01 });
    L(ctx, c, 1.0, () => {
        ctx.fillStyle = '#04070a'; ctx.fillRect(-300, -300, W + 600, H + 600);
        glow(ctx, 540, 860, 900, '#bfe6ff', 0.18);
        const f = lerp(0.12, 0.95, easeInOut(span(tl, 0.05, 1.25), 2));
        hvXrayLungs(ctx, 540, 860, 2.05, f, t);
        // a water surface line climbing with the white-out, bubbles inside the film
        const lv = lerp(1340, 420, f); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(160,230,255,0.45)'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = 120; x <= 960; x += 20) { const y = lv + Math.sin(x * 0.03 + t * 9) * 8; x === 120 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); ctx.restore();
        hvBubbles(ctx, t, 540, 1300, 18, 0.8, { s: 1.0, rise: 1300 - lv + 200, spread: 8 });
        ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = '700 30px Inter'; ctx.textAlign = 'left'; ctx.fillText('R', 150, 330); ctx.fillText('CHEST PA · 05/1993', 150, 1390);
    });
    impactBloom(ctx, t, 2.206, '#e0f6ff', 0.35, 0.25);
}, { post: { grade: 'rgba(40,90,140,0.2)', vig: 1 } });

// ---------------------------------------------------------------- S04 3.529 – 5.294  wide, low: he pitches forward into the cracked earth; a dust burst on the kick
shot(B(2), B(3), (ctx, tl, t) => {
    const c = cam([[0, { x: -30, y: 0, z: 1.0 }], [B(1), { x: 20, y: -20, z: 1.08 }]], tl, t, { kick: 0.006, punch: 0.04 });
    hvLakeWorld(ctx, t, c, { sunX: 820, hy: 1080 });
    const ch = HVC.runner, X = 470, Y = 1720, s = 0.86, tf = 4.412;    // the fall lands on the beat at 4.412
    const fall = easeIn(span(t, 3.95, tf), 2.2), lie = t > tf ? 1 : 0;
    L(ctx, c, 1.0, () => {
        const pose = hvP({ x: X, y: Y, s, light: LT.gold, seed: 3, emo: t < tf ? 'terror' : 'exhaustion', pose: tt => {
            const k = 1 - fall; const p = { bob: 230 * k + 60 * fall, footL: [-120 * k - 40, 0], footR: [110 * k + 40, 0], kneeOut: 0.9, tilt: fall * 1.38 + lie * 0.04,
                armL: { ik: [-10 + 160 * fall, 40 + 60 * fall], bend: 1 }, armR: { ik: [34 + 120 * fall, -40 + 140 * fall], bend: -1 }, handL: H_OPEN, handR: HV_HANG };
            if (tt < tf) { hvGasp(p, tt, 1.2); p.pitch -= 0.2; } else { p.lidL = 0.35; p.lidR = 0.35; p.mouthOpen = 0.3; } return p; } });
        hvPerson(ctx, ch, pose, t, { shA: 0.5 * (1 - fall) });
        debris(ctx, t, tf, X + 520 * s, Y - 30, 46, 7, '#c8906a');
        if (t > tf) { const u = clamp((t - tf) / 0.9); ctx.fillStyle = `rgba(230,190,150,${0.5 * (1 - u)})`; for (let k = 0; k < 7; k++) { ellipse(ctx, X + 300 + k * 70 + u * 60 * (k - 3), Y - 30 - u * 120 - hash(k) * 40, 60 + u * 90, 30 + u * 50); ctx.fill(); } }
        if (t < tf) { const m = hvMouth(X, Y, s, ch, 230); hvBubbles(ctx, t, m[0], m[1], 10, 1 - fall, { s: 0.8, rise: 500 }); }
    });
    hvCaustics(ctx, t, 0.28 * (1 - clamp((t - tf) / 0.6)));
}, { post: { grade: 'rgba(140,60,40,0.12)' } });

// ---------------------------------------------------------------- S05 5.294 – 6.618  macro: his hand on the cracks, fingers curl; something watches from a crack
shot(B(3), 6.618, (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: 0, z: 1.0 }], [1.32, { x: 30, y: 20, z: 1.12 }]], tl, t);
    L(ctx, c, 0.9, () => {
        ctx.save(); ctx.translate(540, 300); ctx.scale(2.6, 2.6); ctx.translate(-540, -1000); hvCracked(ctx, 1000, {}); ctx.restore();
        // a deep crack across the frame with a dark interior; two tiny eyes glint inside at 6.0
        ctx.fillStyle = '#140806'; ctx.beginPath(); ctx.moveTo(-100, 1420); ctx.lineTo(300, 1380); ctx.lineTo(520, 1440); ctx.lineTo(760, 1400); ctx.lineTo(1180, 1460); ctx.lineTo(1180, 1500); ctx.lineTo(760, 1450); ctx.lineTo(520, 1490); ctx.lineTo(300, 1425); ctx.lineTo(-100, 1470); ctx.closePath(); ctx.fill();
        const eye = span(t, 5.95, 6.1) * (1 - span(t, 6.45, 6.55));
        if (eye > 0) [[812, 1436], [840, 1434]].forEach(([ex, ey]) => { glow(ctx, ex, ey, 30, '#ffe0a0', 0.8 * eye); ctx.fillStyle = col('#fff6d8', eye); ctx.beginPath(); ctx.arc(ex, ey, 4, 0, TAU); ctx.fill(); });
    });
    L(ctx, c, 1.0, () => {
        const ch = HVC.runner, cu = easeInOut(span(t, 5.4, 6.4), 2);
        ctx.save(); ctx.translate(470, 1040); ctx.rotate(0.35); ctx.scale(3.2, 3.2);
        // the forearm entering from the top-left
        inked(ctx, () => limbPath(ctx, [-260, -160], [-130, -60], [-20, -6], 48, 40, 32, 6), skinFill(ctx, ch, LT.gold, [-260, -160], [-20, -6], null, 0), { lw: 1.2, rim: '#ffd8a0', rimA: 0.5, rimDx: -2, rimDy: -2, rimW: 4 });
        drawHand(ctx, ch, P_({ light: LT.gold }), { curl: [0.2 + 0.5 * cu, 0.1 + 0.75 * cu, 0.1 + 0.8 * cu, 0.12 + 0.8 * cu, 0.1 + 0.7 * cu], spread: 0.25 * (1 - cu), rot: 0 }, LT.gold, 1);
        ctx.restore();
        hvDust(ctx, t, 40, { region: [300, 900, 600, 500], k: 0.4, color: '#ffe0c0', a: 0.6, mode: 'source-over' });
    });
}, { post: { grade: 'rgba(140,60,40,0.12)' } });

// ---------------------------------------------------------------- S06 6.618 – 7.059  the tom fill: four inserts, one per hit (sun / his eye / the eyes in the crack / black)
shot(6.618, B(4), (ctx, tl, t) => {
    const hits = EVT('tom').filter(x => (x.t ?? x) >= 6.6 && (x.t ?? x) < 7.06).map(x => x.t ?? x);
    let k = 0; hits.forEach((h, i) => { if (t >= h - 0.005) k = i; });
    const u = t - hits[k];
    if (k === 0) { ctx.fillStyle = lg(ctx, 0, 0, 0, H, HV_SKY.dawn.stops); ctx.fillRect(0, 0, W, H); glow(ctx, 540, 960, 900 + u * 900, '#fff0c0', 0.9); ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(540, 960, 160 + u * 200, 0, TAU); ctx.fill(); }
    else if (k === 1) { const ch = HVC.runner, s = 6.0; hvPerson(ctx, ch, hvP({ x: 560, y: hvHeadY(1100, s, ch), s, light: LT.gold, seed: 4, life: false, pose: { lidL: lerp(1, 0.15, u / 0.1), lidR: lerp(1, 0.15, u / 0.1), browIn: 0.9, lookY: -0.4 } }), t, { shadow: false }); }
    else if (k === 2) { ctx.fillStyle = '#0a0604'; ctx.fillRect(0, 0, W, H); [[470, 960], [610, 955]].forEach(([ex, ey]) => { glow(ctx, ex, ey, 200, '#ffd890', 0.7); ctx.fillStyle = '#060404'; ellipse(ctx, ex, ey, 46, 50); ctx.fill(); ctx.fillStyle = '#fff8e0'; ellipse(ctx, ex - 12, ey - 14, 13, 13); ctx.fill(); }); }
    else { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
    hvFlash(ctx, u, 0.05, 0.4);
}, { post: { grade: 'rgba(60,40,40,0.1)' } });

// ================================================================ GROOVE A
// ---------------------------------------------------------------- S07 7.059 – 8.824  weeks before: he runs at sunrise on a red dirt road past the hogan
shot(B(4), B(5), (ctx, tl, t) => {
    const scroll = tl * 420;
    const c = cam([[0, { x: 0, y: 0, z: 1.08 }], [B(1), { x: 0, y: -10, z: 1.02 }]], tl, t, { kick: 0.006 });
    const hy = 980;
    L(ctx, c, 0.15, () => hvSky(ctx, t, { tod: 'dawn', hy, sunR: 54, sunX: 250, sunY: hy - 70, clouds: 6, seed: 2 }));
    L(ctx, c, 0.3, () => { ctx.save(); ctx.translate(-scroll * 0.05, 0); hvMesas(ctx, hy, 17, { pal: { body: '#9a4a32', shadow: '#4a1e28', lit: '#ffa070', haze: '#ffb080', hazeA0: 0.15, hazeA1: 0.6 }, h: 250, w: 600 }); ctx.restore(); });
    L(ctx, c, 0.55, () => { ctx.save(); ctx.translate(-scroll * 0.35, 0);
        ctx.fillStyle = lg(ctx, 0, hy, 0, hy + 400, [[0, '#e0a070'], [1, '#c87a4a']]); ctx.fillRect(-900, hy - 2, W + 2400, 600);
        hvHogan(ctx, 330, hy + 170, 0.5, t, { blanket: true }); hvHouse(ctx, 1000, hy + 150, 0.42, t, {}); hvPickup(ctx, 1370, hy + 175, 0.42, t, { color: '#2a5a8a' }); hvPinon(ctx, 720, hy + 190, 0.55, 5, t); hvPinon(ctx, 1650, hy + 200, 0.6, 8, t);
        for (let k = 0; k < 14; k++) hvSage(ctx, -200 + k * 190 + hash(k) * 80, hy + 220 + hash(k + 4) * 60, 0.45, k);
        ctx.restore(); });
    L(ctx, c, 1.0, () => {
        // the road he runs on (side view: a band), then the near verge
        ctx.fillStyle = lg(ctx, 0, hy + 300, 0, 2000, [[0, '#c86a3a'], [1, '#8a3e22']]); ctx.fillRect(-900, hy + 300, W + 1800, 1800);
        ctx.fillStyle = 'rgba(80,30,20,0.25)'; for (let k = 0; k < 30; k++) { const x = ((k * 130 - scroll) % 3900 + 3900) % 3900 - 1400; ctx.fillRect(x, 1600 + hash(k) * 200, 60 + hash(k + 3) * 80, 6); }
        const ch = HVC.runner, s = 0.95, X = 470;
        hvPerson(ctx, ch, dz(3, { style: 'run', x: X, y: 1760, s, light: LT.goldL, k: 1, emo: { a: 'calm', b: 'awe', k: 0.2 }, look: 0.25, vx: 0 }), t, { shA: 0.55 });
        // dust kicked up at each footfall
        const lk = lastEvTime(beatGrid(BEAT), t), du = t - lk; if (du < 0.4) { ctx.fillStyle = `rgba(230,170,120,${0.5 * (1 - du / 0.4)})`; ellipse(ctx, X - 40 - du * 120, 1750, 30 + du * 80, 12 + du * 20); ctx.fill(); }
        for (let k = 0; k < 6; k++) hvSage(ctx, ((k * 420 - scroll * 1.6) % 2600 + 2600) % 2600 - 600, 1960, 1.6, k + 40);
    });
    hvFlash(ctx, tl, 0.14, 0.45);
}, { post: { grade: 'rgba(140,80,30,0.12)' } });

// ---------------------------------------------------------------- S08 8.824 – 10.588  the spring dance: the whole town in line, the couple in front; she spins under his hand
shot(B(5), B(6), (ctx, tl, t) => {
    const c = cam([[0, { x: 40, y: -60, z: 1.0 }], [B(1), { x: -10, y: 20, z: 1.1 }]], tl, t, { kick: 0.008 });
    hvFairWorld(ctx, t, c, { crowd: [{ y: 1300, s: 0.4, n: 10, seed: 40, fog: 0.15 }, { y: 1470, s: 0.52, n: 8, seed: 60 }, { y: 1640, s: 0.64, n: 6, seed: 80 }],
        leads: [{ ch: HVC.runnerDance, pose: dz(11, { style: 'line', x: 330, y: 1960, s: 0.92, light: LT.dusk, k: 0.9, emo: { a: 'calm', b: 'ecstasy', k: 0.35 }, look: 0.5, after: p => { p.smile = 0.5; if (t > 9.6) { p.armR = A(150, -230, 1, 1); p.handR = { curl: [0.4, 0.5, 0.55, 0.6, 0.5], spread: 0, rot: 0 }; } } }) },
                { ch: HVC.fiancee, pose: dz(12, { style: 'twirl', turnPar: 0, x: 700, y: 1950, s: 0.9, light: LT.dusk, k: 0.9, emo: { a: 'calm', b: 'ecstasy', k: 0.45 }, look: -0.5, after: p => { p.smile = 0.6; } }) }] });
}, { post: { grade: 'rgba(140,60,90,0.12)' } });

// ---------------------------------------------------------------- S09 10.588 – 12.353  under the string lights she falters, a hand to her forehead; he catches her
shot(B(6), B(7), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: 0, z: 1.0 }], [B(1), { x: -20, y: -30, z: 1.09 }]], tl, t);
    const wob = easeInOut(span(t, 10.9, 11.6), 2);
    L(ctx, c, 0.6, () => { soft(ctx, 'fairbg', 5, x => { x.save(); hvFairWorld(x, t, { x: 0, y: -200, z: 1, r: 0 }, { crowd: [{ y: 1500, s: 0.6, n: 6, seed: 140 }], band: false }); x.restore(); }); });
    L(ctx, c, 1.0, () => {
        const sf = 1.55, sy = 2700;
        hvPerson(ctx, HVC.runnerDance, hvP({ x: 300 + 40 * wob, y: sy, s: sf, light: LT.dusk, seed: 11, emo: { a: 'calm', b: 'worry', k: wob }, look: 0.6, pose: { lean: 0.05 * wob, armR: { ik: [190 * wob + 40, 40], bend: -1 }, handR: { curl: [0.5, 0.6, 0.6, 0.65, 0.5], spread: 0, rot: 0.5 } } }), t, { shadow: false });
        hvPerson(ctx, HVC.fiancee, hvP({ x: 760, y: sy, s: sf * 0.97, light: LT.dusk, seed: 12, emo: { a: 'calm', b: 'exhaustion', k: wob }, look: -0.2, pose: tt => {
            const sway = Math.sin(tt * 3.1) * 0.05 * wob; return { lean: -0.06 * wob + sway, head: -0.12 * wob, pitch: 0.1 * wob, armR: { ik: [lerp(60, 34, wob), lerp(170, -150, wob)], bend: -1 }, handR: { curl: [0.25, 0.2, 0.2, 0.25, 0.2], spread: 0.02, rot: 1.6 * wob }, chestY: 6 * wob }; } }), t, { shadow: false });
        if (wob > 0.3) { ctx.save(); ctx.globalAlpha = 0.25 * wob; ctx.fillStyle = '#ff9a6a'; ctx.globalCompositeOperation = 'soft-light'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    });
    // her fever: heat shimmer + the lights smear
    hvFade(ctx, 0.12 * wob * (0.5 + 0.5 * Math.sin(t * 6)), '255,140,80');
}, { post: { grade: 'rgba(160,70,60,0.14)' } });

// ---------------------------------------------------------------- the fiancée in bed (pose factory): lying on her back, head left, the blanket drawn by the shot
function hvLying(x, y, s, ch, o = {}) {
    return hvP({ x, y, s, light: o.light || LT.candle, seed: o.seed || 12, emo: o.emo || 'exhaustion', look: o.look ?? -0.2, pose: tt => {
        const p = { tilt: -Math.PI / 2 + 0.06, armL: { ik: [-40, 120], bend: 1 }, armR: { ik: o.armR || [70, 150], bend: -1 }, handR: o.handR || HV_HANG, noLegs: true };
        if (o.gasp) hvGasp(p, tt, o.gasp, o.per || BEAT / 2);
        if (o.shiver) { const sh = o.shiver(tt); p.x = x + (hash(Math.floor(tt * 30)) - 0.5) * 6 * sh; p.head = (p.head || 0) + (hash(Math.floor(tt * 30) + 3) - 0.5) * 0.06 * sh; }
        if (o.extra) o.extra(p, tt); return p; } });
}
// ---------------------------------------------------------------- S10 12.353 – 14.118  her bedroom: fever chills; she shudders on the rattle; her mother reads the thermometer
shot(B(7), B(8), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: 0, z: 1.0 }], [B(1), { x: 20, y: 0, z: 1.06 }]], tl, t);
    hvBedroomWorld(ctx, t, c, { lamp: 0.8 });
    L(ctx, c, 1.0, () => {
        hvBedFrame(ctx, 470, 1560, 820, { pillow: true });
        const shiv = tt => 0.4 + 1.6 * decayFrom('rattle', tt, 0.5) + 0.4 * decayFrom('shk', tt, 0.05);
        hvPerson(ctx, HVC.fianceeSick, hvLying(150, 1250, 0.62, HVC.fianceeSick, { shiver: shiv, emo: 'fear' }), t, { shadow: false });
        const sh = (hash(Math.floor(t * 30)) - 0.5) * 8 * shiv(t);
        hvBlanket(ctx, [[150 + sh, 1250], [700, 1230], [860, 1260], [880, 1360], [150, 1370]]);
        // her mother at the bedside holding the thermometer up to the lamp
        const mom = hvTown(305, { male: false, age: 0.62, navajo: true, over: { top: 'velvet', topCol: '#2a4a6a', legs: 'skirt', skirtCol: '#6a2a5a', hat: null } });
        const up = easeOut(span(t, 13.0, 13.5), 2);
        hvPerson(ctx, mom, hvP({ x: 860, y: 1830, s: 0.8, light: LT.candle, seed: 31, emo: { a: 'worry', b: 'fear', k: up }, look: -0.3, pose: { flip: false, armR: { ik: [lerp(60, 30, up), lerp(60, -190, up)], bend: -1 }, handR: { curl: [0.6, 0.7, 0.75, 0.8, 0.6], spread: 0, rot: 0.2, prop: 'thermo' }, armL: { ik: [-90, 60], bend: 1 } } }), t, { shA: 0.4 });
        // the reading, magnified in an inset as she lifts it
        if (up > 0.5) { const a = clamp((up - 0.5) * 2); ctx.save(); ctx.globalAlpha = a; ctx.translate(820, 500); hvInk(ctx, () => { ctx.beginPath(); ctx.roundRect(-190, -60, 380, 120, 60); }, 'rgba(250,250,245,0.95)', 4); ctx.fillStyle = '#c8282a'; ctx.fillRect(-150, -10, 40 + 210 * a, 20); ctx.fillStyle = '#1a1a1a'; ctx.font = '900 52px Inter'; ctx.textAlign = 'right'; ctx.fillText('103°F', 170, 18); ctx.restore(); }
    });
}, { post: { grade: 'rgba(150,80,40,0.14)' } });

// ---------------------------------------------------------------- S11 14.118 – 15.882  close: her face on the pillow, sweat, fast shallow breaths on the eighths
shot(B(8), B(9), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: 0, z: 1.0 }], [B(1), { x: 0, y: 0, z: 1.08 }]], tl, t);
    L(ctx, c, 0.9, () => { ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#3a2018'], [1, '#1a0c0a']]); ctx.fillRect(-300, -300, W + 600, H + 600); glow(ctx, 900, 400, 700, '#ffb060', 0.35);
        hvInk(ctx, () => { ctx.beginPath(); ctx.ellipse(380, 1040, 560, 250, -0.05, 0, TAU); }, '#efe8dc', 4); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ellipse(ctx, 420, 1090, 500, 160, -0.05); ctx.fill(); });
    L(ctx, c, 1.0, () => {
        const ch = HVC.fianceeSick, s = 2.5;
        hvPerson(ctx, ch, hvLying(-1290, 1020, s, ch, { gasp: 1.3, per: BEAT / 2, emo: 'exhaustion', look: 0.3, light: LT.candle, extra: (p, tt) => { p.lidL = Math.min(p.lidL, 0.45); p.lidR = Math.min(p.lidR, 0.45); p.tear = 0.3; p.browIn = 0.9; } }), t, { shadow: false });
        // sweat beads catching the lamp
        for (let k = 0; k < 9; k++) { const x = 640 + hash(k) * 220, y = 760 + hash(k + 4) * 300, sh = 0.5 + 0.5 * Math.sin(t * 2 + k); ctx.fillStyle = `rgba(255,250,235,${0.5 + 0.4 * sh})`; ellipse(ctx, x, y + (t * 6 + k * 20) % 30, 5, 7); ctx.fill(); }
        hvBlanket(ctx, [[-200, 1290], [1300, 1250], [1300, 2100], [-200, 2100]], { base: '#7a2420' });
    });
}, { post: { grade: 'rgba(150,80,40,0.16)' } });

// ---------------------------------------------------------------- S12 15.882 – 17.647  he sits at her bedside holding her hand; each clap is a cough that shakes her
shot(B(9), B(10), (ctx, tl, t) => {
    const c = cam([[0, { x: -40, y: 0, z: 1.12 }], [B(1), { x: 20, y: -20, z: 1.04 }]], tl, t);
    hvBedroomWorld(ctx, t, c, { lamp: 1, night: true });
    L(ctx, c, 1.0, () => {
        hvBedFrame(ctx, 400, 1620, 820, {});
        const cough = tt => accentList(EVT('clap'), tt, { antic: 0.04, decay: 0.22, dip: 0.6 });
        hvPerson(ctx, HVC.fianceeSick, hvLying(100, 1310, 0.66, HVC.fianceeSick, { gasp: 1, per: BEAT / 2, emo: 'exhaustion', look: 0.5, armR: [180, -40], handR: { curl: [0.4, 0.5, 0.55, 0.6, 0.5], spread: 0, rot: 0 }, extra: (p, tt) => { const k = cough(tt); p.chestY -= k * 26; p.pitch += k * 0.2; p.mouthOpen = Math.max(p.mouthOpen, 0.6 * k); p.lidL = Math.min(p.lidL, 1 - 0.6 * k); p.lidR = Math.min(p.lidR, 1 - 0.6 * k); } }), t, { shadow: false });
        hvBlanket(ctx, [[110, 1310], [720, 1290], [820, 1330], [830, 1420], [110, 1430]], { base: '#7a2420' });
        // him, sitting on a chair, leaning in, both hands around hers
        hvPerson(ctx, HVC.runnerDance, hvP({ x: 770, y: 1990, s: 0.98, light: LT.candle, seed: 11, emo: { a: 'worry', b: 'fear', k: 0.4 + 0.4 * decayFrom('clap', t, 0.5) }, look: -0.7, pose: { bob: 210, footL: [-110, 0], footR: [40, 0], kneeOut: 0.3, lean: -0.28, flip: true, armL: { ik: [-200, 10], bend: 1 }, armR: { ik: [-160, 40], bend: -1 }, handL: { curl: [0.5, 0.55, 0.6, 0.65, 0.5], spread: 0, rot: 0 }, handR: { curl: [0.5, 0.55, 0.6, 0.65, 0.5], spread: 0, rot: 0 } } }), t, { shA: 0.35 });
    });
}, { post: { grade: 'rgba(120,70,60,0.14)' } });

// ---------------------------------------------------------------- S13 17.647 – 19.412  she is gone. Days later he drives to her funeral across the reservation
shot(B(10), B(11), (ctx, tl, t) => {
    const scroll = tl * 520, hy = 1060;
    const c = cam([[0, { x: 0, y: 0, z: 1.0 }], [B(1), { x: 0, y: -10, z: 1.05 }]], tl, t);
    L(ctx, c, 0.15, () => hvSky(ctx, t, { tod: 'day', hy, sunR: 40, sunX: 880, sunY: 220, clouds: 7, seed: 9 }));
    L(ctx, c, 0.3, () => { ctx.save(); ctx.translate(-scroll * 0.04, 0); hvMesas(ctx, hy, 29, { pal: { body: '#b8603a', shadow: '#5a2a2a', lit: '#f0a070', haze: '#c8d8e8', hazeA0: 0.15, hazeA1: 0.5 }, h: 280, w: 560 }); hvButte(ctx, 900, hy, 520, 120, 4, { body: '#a8502e', shadow: '#4a1e1e', lit: '#f0a070', haze: '#c8d8e8', hazeA1: 0.45 }); ctx.restore(); });
    L(ctx, c, 0.7, () => { ctx.save(); ctx.translate(-scroll * 0.4, 0); ctx.fillStyle = lg(ctx, 0, hy, 0, 1700, [[0, '#d89068'], [1, '#b06a40']]); ctx.fillRect(-900, hy - 2, W + 2400, 900); for (let k = 0; k < 18; k++) hvSage(ctx, -300 + k * 170 + hash(k) * 80, hy + 80 + hash(k + 7) * 300, 0.5 + hash(k) * 0.4, k + 70); hvPowerLine(ctx, hy, -200, -200, 2, false); ctx.restore(); });
    L(ctx, c, 1.0, () => {
        ctx.fillStyle = '#5a4a44'; ctx.fillRect(-900, 1500, W + 1800, 160); ctx.fillStyle = '#e8c040'; for (let k = 0; k < 12; k++) { const x = ((k * 260 - scroll * 2.2) % 3120 + 3120) % 3120 - 900; ctx.fillRect(x, 1572, 130, 12); }
        ctx.fillStyle = lg(ctx, 0, 1650, 0, 2000, [[0, '#b06a40'], [1, '#7a4428']]); ctx.fillRect(-900, 1650, W + 1800, 600);
        const bump = decayFrom('kick', t, 0.1) * 5;
        hvPickup(ctx, 560, 1610 - bump, 1.1, t, { color: '#1e2a3a', spin: t * 12 });
        // his silhouette in the cab window, the flowers on the seat
        ctx.save(); ctx.translate(560, 1610 - bump); ctx.scale(1.1, 1.1); ctx.fillStyle = '#0a0a10'; ellipse(ctx, 40, -158, 26, 30); ctx.fill(); ctx.fillRect(14, -138, 60, 20); ctx.fillStyle = '#c8282a'; ctx.fillRect(14, -170, 52, 7); ctx.fillStyle = '#e86a8a'; [[-2, -140], [8, -146], [-6, -150]].forEach(([fx, fy]) => { ctx.beginPath(); ctx.arc(fx, fy, 7, 0, TAU); ctx.fill(); }); ctx.restore();
        // a dust plume behind the truck
        for (let k = 0; k < 9; k++) { const u = ((t * 1.4 + k / 9) % 1); ctx.fillStyle = `rgba(220,170,120,${0.4 * (1 - u)})`; ellipse(ctx, 220 - u * 600, 1560 - u * 140 - hash(k) * 30, 50 + u * 140, 30 + u * 70); ctx.fill(); }
    });
}, { post: { grade: 'rgba(120,90,60,0.1)' } });

// ---------------------------------------------------------------- S14 19.412 – 21.176  night, in the cab: his breath fails; the road rushes faster on the snare roll
shot(B(11), B(12), (ctx, tl, t) => {
    const roll = span(t, 20.294, 21.176), spd = 1 + 3 * easeIn(roll, 2);
    const ph = 24 * tl + 34 * easeIn(roll, 2.5);
    const c = cam([[0, { x: 0, y: 0, z: 1.0 }], [B(1), { x: 0, y: 0, z: 1.1 }]], tl, t, { kick: 0.01 });
    hvCabWorld(ctx, t, c, { phase: ph, speed: spd });
    L(ctx, c, 1.0, () => {
        const ch = HVC.runnerDance, s = 1.45, struggle = easeIn(span(t, 19.6, 21.1), 1.6);
        hvPerson(ctx, ch, hvP({ x: 250, y: hvHeadY(980, s, ch), s, light: { x: 0.6, warm: '#7aff9a', rim: '#a8ffc0', k: 0.7, cool: '#060a18' }, seed: 11, emo: { a: 'worry', b: 'terror', k: struggle }, look: lerp(0.4, -0.2, struggle), pose: tt => {
            const p = { armL: { ik: [170, 150], bend: 1 }, armR: { ik: [260, 120], bend: -1 }, handL: H_GRIP, handR: H_GRIP, lean: 0.04 * struggle };
            hvGasp(p, tt, 0.3 + 1.2 * struggle, lerp(BEAT * 2, BEAT / 2, struggle)); return p; } }), t, { shadow: false });
        // the steering wheel in front of him
        ctx.save(); ctx.translate(420, 1290); ctx.rotate(Math.sin(t * 1.3) * 0.05 + struggle * Math.sin(t * 5) * 0.08); ctx.strokeStyle = '#141010'; ctx.lineWidth = 30; ctx.beginPath(); ctx.ellipse(0, 0, 230, 120, 0, 0, TAU); ctx.stroke(); ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(-200, 30); ctx.lineTo(0, 40); ctx.lineTo(200, 30); ctx.stroke(); ctx.restore();
    });
    // his vision: blur creeping in, then the water rises over the windshield on the roll
    hvCaustics(ctx, t, 0.6 * easeIn(roll, 1.5));
    if (roll > 0) { const lv = lerp(H + 50, -80, easeIn(roll, 2)); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(30,90,120,0.5)'; ctx.fillRect(0, lv, W, H); ctx.strokeStyle = 'rgba(220,255,255,0.8)'; ctx.lineWidth = 6; ctx.beginPath(); for (let x = -40; x <= W + 40; x += 30) { const y = lv + Math.sin(x * 0.02 + t * 8) * 12; x < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); ctx.restore(); hvBubbles(ctx, t, 300, 1700, 24, roll, { s: 1.6, rise: 1600, spread: 6 }); }
}, { post: { grade: 'rgba(30,60,120,0.2)' } });
