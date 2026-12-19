// ============================================================================
// STOCKHOLM SYNDROME — 1973 · opening V2, section A (0 – 5.455): the vault at night
//   S01 (0 – 1.818)      her eyes: the ring jolts her, the thump overhead, the frightened glance at him on the clap
//   S02 (1.818 – 3.636)  the rack focus: she listens, a stolen glance on 2.273, on the stop (3.182) her eyes go to
//                        him and hold, the breath held; the focus pulls to him and he turns his head to her
//   S03 (3.636 – 5.455)  the vault, medium-wide, under the title: the four hostages and the gunman, each with their
//                        own breathing and business (everyone flinches on the slam; he looks to the gap on 4.091 and back
//                        on 4.997; Elin, lying, is awake: heavy lids, a slow blink, her hand creeping up to her face)
// The police light is a rotating beacon outside the vault door (ssBeacon): it is never a screen overlay. It lights
// what faces the door: a blue fill and a silhouette rim on the door side of each figure (sALit: the figure is drawn
// into its own layer, the light is added only where the figure is), a blue catchlight, and a projected patch that
// slides over the walls, the deposit boxes and the door's steel as the beam turns (sAVault).
// ============================================================================
'use strict';
ssSection(0, 5.4545, 'A');
const SA_BLUE = '#5a80ff', SA_BLUE2 = '#a8c0ff', SA_LAMP = '#ffbe78';
// the beacon as seen in the vault: b the flash through the gap (sharp), w a wider glow round it, ang the beam angle
function sABeam(t, ph = 0.1) { const bc = ssBeacon(t, ph, 2), c = Math.max(0, Math.cos(bc.ang)); return { b: bc.b, w: Math.pow(c, 2), ang: bc.ang, u: bc.u }; }
// ---------------------------------------------------------------- a figure lit in its own layer
// draw(c) paints the figure into a screen-sized layer (in the caller's transform). Then, only where the figure is:
//   o.shade: [amb, lights] a multiply light map (ssLightPass, atop)
//   o.pools: [{x, y, r, c, a, sx, sy, rot}] light added (screen) in the caller's space
//   o.rims:  [{dx, dy, c, a, blur}] a rim on the edges that face the light: the figure's alpha minus itself shifted
//            away from the light (dx, dy in device px, pointing from the light into the figure), blurred, added
// and the layer is composited onto ctx.
function sALit(ctx, key, draw, o = {}) {
    const M = ctx.getTransform(), L = pooled('sAL' + key, W, H), lc = L.getContext('2d');
    const reset = c => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; };
    reset(lc); lc.clearRect(0, 0, W, H); lc.setTransform(M); lc.save(); try { draw(lc); } finally { lc.restore(); }
    if (o.shade) { reset(lc); lc.setTransform(M); ssLightPass(lc, o.shade[0], o.shade[1], { atop: true }); }
    const T = pooled('sAT', W, H), tc = T.getContext('2d'), T2 = pooled('sAT2', W, H), t2 = T2.getContext('2d');
    if (o.pools && o.pools.length) {
        reset(tc); tc.clearRect(0, 0, W, H); tc.setTransform(M);
        for (const l of o.pools) { if ((l.a ?? 1) < 0.004) continue; tc.save(); tc.translate(l.x, l.y); if (l.rot) tc.rotate(l.rot); tc.scale(l.sx || 1, l.sy || 1);
            tc.fillStyle = rg(tc, 0, 0, 0, l.r, [[0, col(l.c, l.a ?? 1)], [l.core ?? 0.3, col(l.c, (l.a ?? 1) * 0.7)], [1, col(l.c, 0)]]); tc.beginPath(); tc.arc(0, 0, l.r, 0, TAU); tc.fill(); tc.restore(); }
        reset(tc); tc.globalCompositeOperation = 'destination-in'; tc.drawImage(L, 0, 0);
        reset(lc); lc.globalCompositeOperation = 'screen'; lc.drawImage(T, 0, 0); reset(lc);
    }
    for (const r of o.rims || []) { if ((r.a ?? 1) < 0.01) continue;
        reset(tc); tc.clearRect(0, 0, W, H); tc.drawImage(L, 0, 0); tc.globalCompositeOperation = 'destination-out'; tc.drawImage(L, r.dx, r.dy);
        tc.globalCompositeOperation = 'source-in'; tc.fillStyle = r.c; tc.fillRect(0, 0, W, H);
        reset(t2); t2.clearRect(0, 0, W, H); t2.filter = `blur(${r.blur ?? 3}px)`; t2.drawImage(T, 0, 0); reset(t2); t2.globalCompositeOperation = 'destination-in'; t2.drawImage(L, 0, 0);
        reset(lc); lc.globalCompositeOperation = 'lighter'; lc.globalAlpha = clamp(r.a ?? 1); lc.drawImage(T2, 0, 0); reset(lc); }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = o.alpha ?? 1; if (o.blur > 0.4) ctx.filter = `blur(${o.blur.toFixed(2)}px)`; ctx.drawImage(L, 0, 0); ctx.restore();
}
// ---------------------------------------------------------------- Karin's fear, layered
// The base is the approved fear face (V1 ssKarinNight); on top: irregular fast breathing with catches, small nervous
// eye darts, a trembling lower lip, a slight asymmetry of the brows (it drifts), shoulders held up.
function sAKarinFear(t, o = {}) {
    const fb = ssFearBreath(t, o.seed ?? 11, o.rate ?? 1.75, 0.5), hold = o.hold ?? 0, br = lerp(fb.br, o.holdBr ?? 0.72, hold);
    const d = ssDart(t, (o.seed ?? 11) + 4, (o.dart ?? 0.07) * (1 - 0.6 * hold), 3.4), j = 0.018 * noise1(t * 31, 3) + 0.012 * noise1(t * 53, 5);
    const e = { fearBrow: 0.62, browIn: 0.55, browUp: 0.24, wide: 0.3, tear: 0.4, press: 0.12, sad: 0.18, browTw: 0.45,
        browAsym: 0.24 + 0.08 * fbm(t * 0.7, 17), lipQ: clamp((o.lipQ ?? 0.55) + 0.25 * hold + 0.15 * fb.catch),
        shoulders: (o.sh ?? 0.38) + 0.14 * br + 0.1 * fb.catch, breath: 0.25 + 0.55 * br, jaw: 0.035 + 0.025 * br * (1 - hold), roll: 0.02 };
    return { e, dart: [d.x + j, d.y + j * 0.6], br, fb };
}
function sAMerge(base, add) { const e = Object.assign({}, base); for (const k in add) e[k] = add[k]; return e; }
// ---------------------------------------------------------------- the improved vault (sAVault) is below; S01, S02
// ---------------------------------------------------------------- S01 · her eyes (0 – 1.818)
// The ring at 0.000 jolts her (the lids fly open, the shoulders jump, the head checks back a little, the hair
// follows); her breath goes fast and ragged; on the thump overhead (0.915) she freezes, holding it, her eyes go up
// and right; on the clap (1.364) her eyes snap left to him, the head follows a beat later and turns toward him;
// she holds the look, then (1.70) her eyes drop away from him, afraid to be caught looking.
shot2(0, 1.8182, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 11), pull = easeInOut(clamp(t / 1.818), 2), s = lerp(2.62, 2.08, pull), fx0 = lerp(650, 680, pull), fy0 = lerp(760, 805, pull);
    const BM_ = sABeam(t, 0.1);
    ctx.save(); ctx.translate(hh.x, hh.y); ctx.rotate(hh.r);
    // the vault behind her toward the door, with him in it, soft
    cvBlurLayer(ctx, 's01bg', 15, c => { const C = cvCam({ f: 1150, cx: 120, hy: 690, X: 0.05, Y: 1.05 }); C.near = 0.6; sAVault(c, t, C, { ajar: 0.42, far: true });
        sAGunman(c, C, 0.12, 3.5, t, { yaw: 0.15, ex: { yaw: 0.1, lookX: 0.4 } }); sAVaultFinish(c, t, C, {}); });
    // ---- the acting
    const ring = ssGasp(t, 0.0, 0.05, 0.65), up = smooth(span(t, 0.93, 1.06)) * (1 - smooth(span(t, 1.364, 1.40)));
    const eyesL = smooth(span(t, 1.364, 1.41)), headL = easeInOut(clamp((t - 1.40) / 0.2), 2), away = smooth(span(t, 1.70, 1.76));
    const hold = smooth(span(t, 0.93, 1.0)) * (1 - smooth(span(t, 1.30, 1.40)));   // she holds her breath while she listens
    const F = sAKarinFear(t, { seed: 11, rate: lerp(1.6, 2.1, clamp(t / 0.6)), hold, lipQ: 0.5 });
    const look = [lerp(0.12, 0.5, up) * (1 - eyesL) + eyesL * lerp(-0.88, -0.35, away), lerp(0.04, -0.55, up) * (1 - eyesL) + eyesL * lerp(0.0, 0.38, away)];
    const ex = sAMerge(F.e, { yaw: 0.05 - 0.26 * headL + 0.07 * away, pitch: -0.05 * up - 0.06 * ring + 0.05 * away + 0.03 * headL, roll: 0.03 - 0.05 * headL,
        wide: 0.3 + 0.5 * ring + 0.18 * up + 0.12 * eyesL * (1 - away), browUp: 0.24 + 0.5 * ring + 0.22 * up + 0.1 * eyesL, shoulders: F.e.shoulders + 0.35 * ring + 0.08 * eyesL,
        lookX: look[0] + F.dart[0], lookY: look[1] + F.dart[1], hairLag: 0.5 * ring * Math.cos((t) * 22) * Math.exp(-t / 0.3) - 0.35 * (headL - easeInOut(clamp((t - 1.46) / 0.2), 2)),
        blink: (t > 0.42 && t < 0.54 ? Math.sin((t - 0.42) / 0.12 * Math.PI) : 0) + (t > 1.762 && t < 1.818 ? 0.35 * Math.sin((t - 1.762) / 0.11 * Math.PI) : 0), still: true });
    const fx = fx0 - 8 * headL * s, fy = fy0 - 12 * ring * s;
    // the light on her (the approved night look): the door's blue from the left is the key, the lamp warm and low from
    // the right; the beacon makes the blue breathe: dim between turns (the hall's blue through the gap), a flash when
    // the beam faces the gap, and its pool slides across her face as it turns
    const b = BM_.b, sl = Math.sin(BM_.ang) * 70 * s;
    const Lt = { x: -0.6 + 0.12 * b, key: col(mix('#7c8cc4', '#dce6ff', b)), amb: '#0c1228', rim: '#ffc890', rimK: 0.85, k: 0.78 + 0.12 * b };
    sALit(ctx, 'k1', c => { c.save(); c.beginPath(); c.rect(-200, -200, W + 400, fy + 900 * s); c.clip(); hvFace(c, fx, fy, s, SS.karin, ex, Lt, t, { arms: { L: false, R: false } }); c.restore();
            ssBlanket(c, fx + 10, fy + 296 * s - ex.shoulders * 30 * s, 3000, 345 * s, Lt, t, { col: '#585c66', stripe: null, seed: 9, kx: -0.4, rim: '#8aa6ff', rimK: 0.3 + 0.5 * b, breath: ex.breath }); },
        { shade: ['#2c3352', [{ x: fx - 250 * s + sl, y: fy - 50 * s, r: 430 * s, c: '#c8d4ff', a: 0.42 + 0.38 * b, core: 0.35 }, { x: fx + 280 * s, y: fy + 140 * s, r: 250 * s, c: '#ffc080', a: 0.5 },
                  { x: fx - 120 * s + 1.6 * sl, y: fy + 640 * s, r: 520 * s, c: '#8a98d0', a: 0.18 + 0.32 * b }]],
          pools: [{ x: fx - 220 * s + sl, y: fy - 30 * s, r: 300 * s, c: SA_BLUE, a: 0.02 + 0.2 * b + 0.04 * BM_.w, sx: 0.8, sy: 1.3 }],
          rims: [{ dx: Math.round(8 * s), dy: Math.round(2 * s), c: SA_BLUE2, a: 0.12 + 0.48 * b, blur: 3.2 * s }, { dx: -Math.round(5 * s), dy: Math.round(2 * s), c: '#ffc890', a: 0.2, blur: 2.2 * s }] });
    const eyes = cvEyes(fx, fy, s, SS.karin, ex);
    ssCatch(ctx, eyes, s, '#cfe0ff', 0.3 + 0.7 * b, { dx: -4, dy: 6 , open: 1 - clamp(Math.max(ex.blink || 0, ex.closed || 0)) });
    ssCatch(ctx, eyes, s, '#ffd8a8', 0.22, { dx: 6, dy: 2 , open: 1 - clamp(Math.max(ex.blink || 0, ex.closed || 0)) });
    ctx.restore();
}, { post: { grade: 'rgba(40,60,130,0.2)', vig: 1.0 }, name: 'S01 her eyes: the ring, the thump overhead, the frightened glance at him' });
// ---------------------------------------------------------------- S02 · the rack focus (1.818 – 3.636)
// Karin three-quarter at the right, close; him by the door, out of focus. She listens, the breath quick and uneven;
// on the clap (2.273) a stolen glance at him, eyes only, and away at once; on the stop (3.182) her eyes go to him and
// hold, the breath held, the lip trembling; the focus pulls to him: he has turned his head to her (3.2 – 3.42).
shot2(1.8182, 3.6364, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 17), rack = smooth(span(t, 3.18, 3.42)), z = 1 + 0.04 * easeInOut(clamp(lt / 1.818), 2), BM_ = sABeam(t, 0.1);
    ctx.save(); ctx.translate(540 + hh.x, 900 + hh.y); ctx.scale(z, z); ctx.translate(-540, -900);
    const turn = smooth(span(t, 3.2, 3.42)), C = cvCam({ f: 1250, cx: 380, hy: 640, X: -0.1, Y: 1.2 }); C.near = 0.6;
    cvBlurLayer(ctx, 's02bg', lerp(9, 0.3, rack), c => { sAVault(c, t, C, { ajar: 0.42, far: true });
        sALit(c, 'gm2', cc => sAGunman(cc, C, -0.05, 2.55, t, { yaw: lerp(0.0, 0.3, turn), aim: 0.15, ex: { yaw: lerp(-0.2, 0.42, turn), lookX: lerp(-0.4, 0.85, turn), browDown: 0.45 + 0.1 * turn, browIn: 0.2, blink: 0 }, rimK: 2.6 }),
            { rims: [{ dx: -4, dy: 0, c: SA_BLUE2, a: 0.2 + 0.6 * BM_.b, blur: 2 }, { dx: -8, dy: 0, c: SA_BLUE, a: 0.12 + 0.3 * BM_.b, blur: 5 }] });
        sAVaultFinish(c, t, C, {}); });
    // the acting
    const g1 = smooth(span(t, 2.273, 2.31)) * (1 - smooth(span(t, 2.52, 2.6))), cut = smooth(span(t, 3.182, 3.24)), head = easeInOut(clamp((t - 3.22) / 0.22), 2);
    const hold = smooth(span(t, 3.19, 3.26));   // the stop: she holds her breath
    const F = sAKarinFear(t, { seed: 23, rate: 1.9, hold, holdBr: 0.6, lipQ: 0.5, sh: 0.42 });
    const down = 1 - Math.max(g1, cut);   // between the looks she keeps her eyes down and to the side
    const ex = sAMerge(F.e, { yaw: -0.24 - 0.06 * head, roll: -0.04, pitch: 0.03 * down,
        lookX: -0.25 * down - 0.95 * Math.max(g1, cut) + F.dart[0], lookY: 0.28 * down - 0.05 * Math.max(g1, cut) + F.dart[1],
        wide: 0.28 + 0.22 * g1 + 0.38 * cut, browUp: 0.22 + 0.2 * g1 + 0.35 * cut, shoulders: F.e.shoulders + 0.1 * g1 + 0.15 * cut,
        blink: hxBlink(t, 71, 2.2) * (1 - cut) * (1 - g1) + (t > 2.60 && t < 2.70 ? Math.sin((t - 2.6) / 0.1 * Math.PI) * 0.9 : 0), still: true, hairLag: -0.2 * (head - easeInOut(clamp((t - 3.28) / 0.22), 2)) });
    const s = 1.12, fx = 790 - 8 * head, fy = 930, b = BM_.b, sl = Math.sin(BM_.ang) * 60 * s;
    const Lt = { x: -0.7 + 0.12 * b, key: col(mix('#8090c8', '#dce6ff', b)), amb: '#0a1024', rim: '#ffbf80', rimK: 0.95, k: 0.8 + 0.1 * b };
    cvBlurLayer(ctx, 's02fg', lerp(0.2, 7, rack), c => sALit(c, 'k2', cc => { cc.save(); cc.beginPath(); cc.rect(0, 0, W, fy + 900 * s); cc.clip(); hvFace(cc, fx, fy, s, SS.karin, ex, Lt, t, { arms: { L: false, R: false } }); cc.restore();
            ssBlanket(cc, fx - 30, fy + 296 * s - ex.shoulders * 30 * s, 2400, 345 * s, Lt, t, { col: '#585c66', stripe: '#c86a2a', seed: 9, kx: -0.5, rim: '#8aa6ff', rimK: 0.3 + 0.45 * b, breath: ex.breath }); },
        { shade: ['#363f60', [{ x: fx - 240 * s + sl, y: fy - 40 * s, r: 400 * s, c: '#c8d4ff', a: 0.38 + 0.36 * b }, { x: fx + 260 * s, y: fy + 120 * s, r: 280 * s, c: '#ffc890', a: 0.45 },
                  { x: fx, y: fy, r: 200 * s, c: '#8890b0', a: 0.3 }, { x: fx - 200 * s + 1.5 * sl, y: fy + 560 * s, r: 460 * s, c: '#8a98d0', a: 0.15 + 0.3 * b }]],
          pools: [{ x: fx - 210 * s + sl, y: fy, r: 300 * s, c: SA_BLUE, a: 0.02 + 0.2 * b + 0.04 * BM_.w, sx: 0.8, sy: 1.3 }],
          rims: [{ dx: 9, dy: 2, c: SA_BLUE2, a: 0.12 + 0.5 * b, blur: 3.5 }, { dx: -6, dy: 2, c: '#ffc890', a: 0.2, blur: 2.2 }] }));
    const eyes = cvEyes(fx, fy, s, SS.karin, ex);
    ssCatch(ctx, eyes, s, '#cfe0ff', (0.3 + 0.7 * b) * (1 - 0.7 * rack), { dx: -4, dy: 6 , open: 1 - clamp(Math.max(ex.blink || 0, ex.closed || 0)) });
    ctx.restore();
}, { post: { grade: 'rgba(40,60,130,0.2)', vig: 1.0 }, name: 'S02 rack focus: the stolen glance, the stop, he turns to her' });
// ---------------------------------------------------------------- S03 · the vault, wide (3.636 – 5.455): the title
// A medium-wide at seated eye height plus a little, under STOCKHOLM SYNDROME (the title owns y 260 – 850, so every
// face sits below it). Depth, back to front: the round door ajar with the blue in the gap, the barred day gate folded
// against the wall, the gunman at the hinge side (Z 4.0); Sven against the left wall of deposit boxes (3.6); Maj
// hugging her knees off the wall (3.1); Elin lying on a coat across the middle ground (2.5), awake; Karin in the
// foreground, right (1.0). Everyone breathes on their own clock; nobody's head overlaps another's.
//   3.636 impact: everyone flinches (Karin's gasp, Maj's jolt, Sven's head comes off the boxes, Elin's eyes open)
//   4.091 clap:   a sound outside; the gunman's head snaps to the gap, the gun comes up a little
//   4.32 – 4.62   Elin's hand creeps up to her face; a slow blink; her head settles on the coat (4.6)
//   4.545 kick:   Maj's eyes flick to Karin and back to him
//   4.997 clap:   he turns back to the room, to Karin; her eyes drop away
//   shaker 16ths  Sven's fingers tap on his knee
const SA_CAM3 = { X: -1.05, Y: 1.3 };
shot2(3.6364, 5.4545, (ctx, lt, t) => {
    const hh = ssHand(t, 4, 31), z = easeInOut(clamp(lt / 1.818), 2), BB = sABeam(t, 0.1), b = BB.b;   // the slam's flash is the driver's (SS_FLASH)
    const C = cvCam({ f: lerp(1060, 1110, z), cx: 540 + hh.x, hy: 990 + hh.y, X: SA_CAM3.X + 0.04 * z, Y: SA_CAM3.Y }); C.near = 0.6;
    const fl = (t0, k = 1) => ssGasp(t, t0, 0.06, 0.45) * k;   // a flinch envelope
    sAVault(ctx, t, C, { ajar: 0.42 });
    sAProps(ctx, t, C, 'far');
    // ---- the gunman at the hinge side of the door, in the blue from the gap
    const toGap = smooth(span(t, 4.09, 4.2)) * (1 - smooth(span(t, 4.99, 5.16))), back = smooth(span(t, 4.99, 5.16));
    sALit(ctx, 'gm', c => sAGunman(c, C, -0.45, 4.0, t, { yaw: 0.12 + 0.18 * toGap - 0.05 * back, aim: 0.08 + 0.14 * toGap, rimK: 3.0,
        ex: { yaw: lerp(-0.1, 0.55, toGap) - 0.25 * back, lookX: lerp(-0.2, 0.9, toGap) - 0.7 * back, browDown: 0.35 + 0.2 * toGap, browIn: 0.2, blink: hxBlink(t, 311, 3.1) * (1 - toGap) } }),
        { rims: [{ dx: -3, dy: 0, c: SA_BLUE2, a: 0.25 + 0.65 * b, blur: 1.4 }, { dx: -6, dy: 0, c: SA_BLUE, a: 0.15 + 0.35 * b, blur: 4 }] });
    // ---- the hostages
    const LtH = { x: 0.5, key: '#ffd2a2', amb: '#141a30', rim: '#8aa6ff', rimK: 1.1, k: 0.95 };
    sAProps(ctx, t, C, 'mid');
    // Sven: sitting on the floor, his back against the boxes, knees drawn up, both forearms resting on his knees, the
    // hands hanging loose; the blanket over his shoulders only. He lifts his head off the boxes on the hit; on the
    // shaker his right hand lifts a little at the wrist (a nervous tap, the fingers stay together)
    { const f0 = fl(3.66, 1), B = ssFearBreath(t, 41, 1.3, 0.35), tap = decayFrom('shaker', t, 0.07);
      sALit(ctx, 'sv', c => sAFloorSitter(c, C, -1.98, 3.05, SS.sven, { lookX: 0.55 + 0.1 * toGap, lookY: -0.05, yaw: 0.28, pitch: -0.08 + 0.08 * f0, browIn: 0.35, fearBrow: 0.3, browUp: 0.15 + 0.4 * f0, wide: 0.1 + 0.4 * f0,
            blink: hxBlink(t, 501, 3.3), shoulders: 0.08 + 0.25 * f0, breath: 0.3 + 0.5 * B.br, sad: 0.2, still: false }, LtH, t,
          { k: 1.08, seat: 0.7, lean: -0.04 * (1 - f0), tap, blanket: { col: '#5a5e4c', stripe: '#b84a30', seed: 3, kx: 0.0, kh: 0.0 }, pants: '#3a3b42', shoe: '#2a1a10', jacket: '#6a4a2c' }),
        { rims: [{ dx: -3, dy: 1, c: '#a8c0ff', a: 0.35 + 0.45 * b, blur: 1.5 }, { dx: 0, dy: 3, c: '#ffc890', a: 0.3, blur: 1.5 }] }); }
    // Maj: hugging her knees, glasses, the fear plain; she jolts on the hit; on 4.545 her eyes go to Karin and back
    { const f0 = fl(3.64, 1), B = ssFearBreath(t, 33, 2.3, 0.55), fk = smooth(span(t, 4.545, 4.6)) * (1 - smooth(span(t, 4.78, 4.86))), tr = 0.012 * noise1(t * 19, 8);
      sALit(ctx, 'mj', c => sAFloorSitter(c, C, -1.22, 3.0, SS.maj, { lookX: lerp(0.75, 0.95, toGap) - 0.25 * fk, lookY: -0.12 + 0.2 * fk, yaw: 0.3 + tr, roll: -0.05 + tr, pitch: 0.06,
            fearBrow: 0.65, browIn: 0.55, browUp: 0.3 + 0.45 * f0, wide: 0.35 + 0.35 * f0, press: 0.2, sad: 0.25, lipQ: 0.45, browAsym: -0.18, browTw: 0.4,
            blink: hxBlink(t, 503, 2.4) * (1 - f0), shoulders: 0.3 + 0.35 * f0 + 0.1 * B.br, breath: 0.3 + 0.55 * B.br, jaw: 0.03 + 0.05 * f0, still: true }, LtH, t,
          { seat: 0.74, k: 0.97, arms: 'hug', grip: 0.35 + 0.3 * f0, legs: { kn: { L: [-0.07, 0.46, 0.21], R: [0.08, 0.46, 0.22] }, an: { L: [-0.07, 0.08, 0.3], R: [0.08, 0.08, 0.31] } },
            shawl: 700, pool: true, blanket: { col: '#6a4a36', stripe: '#d0a050', seed: 5, kx: 0.0, kh: 0.0 }, skirt: '#4a3a2a', pants: '#a88a74', shoe: '#5a2a1a', jacket: '#6c6a32', sleeve: '#6c6a32' }),
        { rims: [{ dx: -3, dy: 1, c: '#a8c0ff', a: 0.35 + 0.45 * b, blur: 1.6 }, { dx: -1, dy: 3, c: '#ffc890', a: 0.35, blur: 1.6 }] }); }
    // Elin: lying on her side on a coat, head toward the door, awake: heavy lids, slow blinks, slow deep breaths
    { const B = 0.5 + 0.5 * Math.sin((t - 3.6) * TAU / 2.6 - 1.2), sigh = ssGasp(t, 4.55, 0.35, 0.7), reach = easeInOut(clamp((t - 4.32) / 0.3), 2), settle = easeInOut(clamp((t - 4.6) / 0.35), 2), f0 = fl(3.66, 0.6);
      const sb = (t0, d) => t > t0 && t < t0 + d ? Math.sin((t - t0) / d * Math.PI) : 0;
      sALit(ctx, 'el', c => sALyer(c, C, -1.6, 2.15, SS.elin, { closed: clamp(0.3 - 0.22 * f0 + 0.05 * Math.sin(t * 1.3)), blink: sb(3.8, 0.3) + sb(4.86, 0.34), sad: 0.45, wide: 0.05, browIn: 0.35, fearBrow: 0.3, browUp: 0.1 + 0.25 * f0,
            lookX: -0.15 + 0.1 * toGap, lookY: -0.35, jaw: 0.04 + 0.04 * B, still: true }, LtH, t,
          { coat: '#4a3424', col: '#5a6450', stripe: '#c8a050', breath: B + 0.6 * sigh, reach, settle, wake: f0 }),
        { rims: [{ dx: 0, dy: 3, c: '#a8c0ff', a: 0.3 + 0.4 * b, blur: 1.8 }, { dx: -3, dy: 0, c: '#ffc890', a: 0.25, blur: 1.6 }] }); }
    sAProps(ctx, t, C, 'near');
    // the room's light over all of it (the lamp, the gap, the floor pools), with a pool on each face so the fear reads
    const fp = (X, Y, Z, r, c, a) => { const p = cvP(C, X, Y, Z), s = C.f / Z; return { x: p[0], y: p[1], r: r * s, c, a }; };
    sAVaultFinish(ctx, t, C, { amb: '#262d4c', lights: [fp(-2.0, 0.72, 3.08, 0.6, '#ffd8b0', 0.55), fp(-1.22, 0.8, 3.0, 0.55, '#ffd8b0', 0.6), fp(-0.95, 0.25, 2.15, 0.6, '#ffd0a8', 0.55), fp(-0.45, 1.7, 4.0, 0.5, '#b8c8ff', 0.4 + 0.4 * b)] });
    // Karin in the foreground, right: the flinch on the title hit; she watches him; when he turns back (4.997) her
    // eyes drop away from him
    { const fk = ssGasp(t, 3.6364, 0.06, 0.55), F = sAKarinFear(t, { seed: 37, rate: 2.0, sh: 0.4, lipQ: 0.5 }), drop = smooth(span(t, 5.02, 5.1));
      const P = ssAt(C, -0.72, 0.86, 1.02), s = P.s, fx = P.x, fy = P.y - 40 * fk * s;
      const ex = sAMerge(F.e, { yaw: -0.3 - 0.05 * toGap, roll: -0.04, pitch: 0.06 * drop - 0.06 * fk,
          lookX: lerp(-0.7, -0.55, toGap) * (1 - drop) - 0.15 * drop + F.dart[0], lookY: -0.22 * (1 - drop) + 0.35 * drop + F.dart[1],
          wide: 0.3 + 0.5 * fk, browUp: 0.24 + 0.45 * fk, shoulders: F.e.shoulders + 0.4 * fk, blink: hxBlink(t, 505, 2.9) * (1 - fk), hairLag: 0.4 * fk * Math.cos((t - 3.64) * 22), still: true });
      const Lt = { x: -0.6 + 0.1 * b, key: col(mix('#8090c8', '#d8e2ff', b)), amb: '#0a1024', rim: '#ffbf80', rimK: 0.9, k: 0.78 + 0.1 * b };
      sALit(ctx, 'k3', c => { c.save(); c.beginPath(); c.rect(0, 0, W, fy + 900 * s); c.clip(); hvFace(c, fx, fy, s, SS.karin, ex, Lt, t, { arms: { L: false, R: false } }); c.restore();
              ssBlanket(c, fx - 20 * s, fy + 296 * s - ex.shoulders * 30 * s, H + 200, 345 * s, Lt, t, { col: '#585c66', stripe: '#c86a2a', seed: 9, kx: -0.6, kh: 0.2, rim: '#8aa6ff', rimK: 0.3 + 0.4 * b, breath: ex.breath }); },
          { shade: ['#3a4262', [{ x: fx - 240 * s, y: fy - 40 * s, r: 420 * s, c: '#c8d4ff', a: 0.36 + 0.36 * b }, { x: fx + 260 * s, y: fy + 120 * s, r: 280 * s, c: '#ffc890', a: 0.4 }, { x: fx, y: fy, r: 220 * s, c: '#8890b0', a: 0.3 }]],
            rims: [{ dx: Math.round(7 * s * 2), dy: 2, c: SA_BLUE2, a: 0.15 + 0.5 * b, blur: 3 }, { dx: -5, dy: 2, c: '#ffc890', a: 0.18, blur: 2 }] });
      ssCatch(ctx, cvEyes(fx, fy, s, SS.karin, ex), s, '#cfe0ff', 0.3 + 0.6 * b, { dx: -4, dy: 6 , open: 1 - clamp(Math.max(ex.blink || 0, ex.closed || 0)) }); }
}, { post: { grade: 'rgba(40,60,130,0.16)', vig: 0.95 }, name: 'S03 the vault, wide: STOCKHOLM SYNDROME' });
// ---------------------------------------------------------------- the vault, V2
// sAVault draws V1's vault (ssVault: the room, the round door ajar, the deposit boxes, the pipes) and adds what the
// brief asks for: water stains on the concrete, the barred day gate folded back against the wall, the door's hinge
// block, a vent grille, the police lamp's cable along the ceiling, the telephone line snaking in under the door,
// brass number plates on the near boxes, and the beacon's patch sliding over the deposit boxes as the beam turns.
function sAVault(ctx, t, C, o = {}) { ssVault(ctx, t, C, o); sAVaultDetail(ctx, t, C, o); }
function sAVaultFinish(ctx, t, C, o = {}) { ssVaultFinish(ctx, t, C, o); }
function sAVaultDetail(ctx, t, C, o = {}) {
    const V = SS_VAULT, D = V.door, BB = sABeam(t, o.bph ?? 0.1), b = BB.b, P = (X, Y, Z) => cvP(C, X, Y, Z), LL = { b };
    const lc = (c, X, Y, Z, k = 1, a = 1) => { const l = ssVaultLight(X, Y, Z, t, LL); let m = mix(c, '#04060c', 0.22); m = mix(m, mix(c, SS_LAMP, 0.55), clamp(l.lamp * 0.9 * k)); m = mix(m, mix(c, SS_BLUE, 0.7), clamp(l.blue * 0.75 * k)); return col(m, a); };
    const ZW = V.ZB - 0.012, onBack = fn => { const p = P(0, 0, ZW), px = P(1, 0, ZW), py = P(0, 1, ZW); ctx.save(); ctx.transform(px[0] - p[0], px[1] - p[1], py[0] - p[0], py[1] - p[1], p[0], p[1]); fn(); ctx.restore(); };   // metres, y up
    const R = rngFrom(4401);
    // ---- the back wall: stains running down from the ceiling, damp rising from the floor (not over the opening)
    onBack(() => { ctx.beginPath(); ctx.rect(V.X0, 0, V.X1 - V.X0, V.H); ctx.arc(D.x, D.y, D.r + 0.2, 0, TAU, true); ctx.clip();
        for (let i = 0; i < 11; i++) { const x = V.X0 + 0.15 + R() * (V.X1 - V.X0 - 0.3), w = 0.04 + R() * 0.16, len = 0.35 + R() * 1.2;
            ctx.fillStyle = lg(ctx, 0, V.H, 0, V.H - len, [[0, 'rgba(18,14,10,0.32)'], [1, 'rgba(18,14,10,0)']]); ctx.beginPath(); ctx.moveTo(x - w, V.H); ctx.lineTo(x + w, V.H); ctx.lineTo(x + w * 0.3, V.H - len); ctx.lineTo(x - w * 0.2, V.H - len * 0.9); ctx.closePath(); ctx.fill(); }
        ctx.fillStyle = lg(ctx, 0, 0, 0, 0.45, [[0, 'rgba(20,18,12,0.38)'], [1, 'rgba(20,18,12,0)']]); ctx.beginPath(); ctx.moveTo(V.X0, 0); for (let x = V.X0; x <= V.X1 + 0.01; x += 0.2) ctx.lineTo(x, 0.22 + 0.12 * noise1(x * 3, 9)); ctx.lineTo(V.X1, 0); ctx.closePath(); ctx.fill(); });
    // ---- the hinge block at the left of the ring: two heavy knuckles and the arm into the door
    onBack(() => { const hx = D.x - D.r - 0.3, st = lc('#6a6e78', hx, D.y, ZW, 1.1);
        for (const yy of [D.y + 0.42, D.y - 0.42]) { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(hx - 0.075, yy - 0.2, 0.17, 0.4);
            ctx.fillStyle = lg(ctx, hx - 0.07, 0, hx + 0.07, 0, [[0, st], [0.45, lc('#9a9ea8', hx, yy, ZW, 1.2)], [1, lc('#3a3c44', hx, yy, ZW)]]); ctx.beginPath(); ctx.roundRect(hx - 0.07, yy - 0.18, 0.14, 0.36, 0.03); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 0.01; for (const k of [-0.09, 0.09]) { ctx.beginPath(); ctx.moveTo(hx - 0.07, yy + k); ctx.lineTo(hx + 0.07, yy + k); ctx.stroke(); } } });
    // ---- the barred day gate, folded back against the wall left of the door; its bars' shadows on the concrete
    onBack(() => { const x0 = -2.05, x1 = -0.95, y1 = 2.0, sh = (x) => -0.05 - 0.04 * (x - V.lamp[0]);
        ctx.lineCap = 'butt';
        for (let x = x0; x <= x1 + 1e-6; x += 0.105) { ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 0.026; ctx.beginPath(); ctx.moveTo(x + sh(x), 0.02); ctx.lineTo(x + sh(x) * 1.4, y1 - 0.06); ctx.stroke(); }
        const bar = (xa, ya, xb, yb, wdt, ky) => { ctx.strokeStyle = lc('#3e4048', (xa + xb) / 2, ky, ZW - 0.05, 1.2); ctx.lineWidth = wdt; ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(xb, yb); ctx.stroke(); };
        for (let x = x0; x <= x1 + 1e-6; x += 0.105) { bar(x, 0.02, x, y1, 0.024, 1.0); ctx.strokeStyle = lc('#9aa0b0', x, 1.0, ZW - 0.05, 1.3, 0.55); ctx.lineWidth = 0.007; ctx.beginPath(); ctx.moveTo(x + 0.009, 0.05); ctx.lineTo(x + 0.009, y1 - 0.03); ctx.stroke(); }
        for (const y of [0.1, 1.02, 1.93]) { ctx.fillStyle = lc('#4a4c54', -1.5, y, ZW - 0.05, 1.2); ctx.fillRect(x0 - 0.04, y - 0.03, x1 - x0 + 0.08, 0.06); ctx.fillStyle = lc('#a0a4b0', -1.5, y, ZW, 1.2, 0.5); ctx.fillRect(x0 - 0.04, y + 0.022, x1 - x0 + 0.08, 0.008); }
        ctx.fillStyle = lc('#5a5048', x1, 1.0, ZW, 1.2); ctx.fillRect(x1 - 0.12, 0.92, 0.16, 0.22); ctx.fillStyle = 'rgba(10,10,12,0.8)'; ctx.beginPath(); ctx.arc(x1 - 0.04, 1.03, 0.018, 0, TAU); ctx.fill(); });
    // ---- a vent grille high on the wall
    onBack(() => { const x0 = -1.75, y0 = 2.13, w = 0.5, h = 0.26; ctx.fillStyle = lc('#5a5c62', x0, y0, ZW, 1.1); ctx.fillRect(x0 - 0.03, y0 - 0.03, w + 0.06, h + 0.06); ctx.fillStyle = '#0a0b0e'; ctx.fillRect(x0, y0, w, h);
        for (let k = 0; k < 6; k++) { const y = y0 + 0.02 + k * 0.04; ctx.fillStyle = lc('#6e7078', x0, y, ZW, 1.2); ctx.fillRect(x0, y, w, 0.016); } });
    // ---- the police lamp's cable along the ceiling to the gap, stapled, sagging between the staples
    { const pts = [[V.lamp[0], V.H, V.lamp[2]], [-0.55, V.H - 0.05, 3.7], [-0.05, V.H, 4.1], [0.5, V.H - 0.06, 4.5], [1.05, V.H - 0.02, V.ZB - 0.02], [1.25, 2.2, V.ZB - 0.02], [1.3, 1.7, V.ZB - 0.02]].map(q => P(...q));
      ctx.strokeStyle = '#0c0c0e'; ctx.lineWidth = Math.max(1.2, C.f * 0.012 / 3.8); smoothPath(ctx, pts, false, 0.5); ctx.stroke(); }
    // ---- the telephone line: in under the door, across the floor to the phone by his feet
    { const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14, Z = lerp(V.ZB - 0.05, 3.95, u), X = lerp(1.25, 0.05, u) + 0.07 * Math.sin(u * 9 + 1); pts.push(P(X, 0.005, Z)); }
      ctx.strokeStyle = 'rgba(8,8,10,0.9)'; ctx.lineWidth = Math.max(1.2, C.f * 0.01 / 4.3); smoothPath(ctx, pts, false, 0.5); ctx.stroke(); }
    // ---- brass number plates on the near deposit boxes (the same grid as ssBoxWall), and the beacon's patch
    for (const sd of [-1, 1]) { const X = sd < 0 ? V.X0 : V.X1, z0 = Math.max(V.ZN, 0.2);
        const rows = [[0.4, 0.62], [0.64, 0.86], [0.88, 1.1], [1.12, 1.28], [1.3, 1.46], [1.48, 1.64], [1.66, 1.82], [1.84, 2.0], [2.02, 2.18], [2.2, 2.36]];
        let n = 0; for (let zz = 0.36; zz < V.ZB - 0.05; zz += 0.32) { const za = Math.max(zz, z0), zb = Math.min(V.ZB - 0.04, zz + 0.3); if (zb <= za + 0.02) continue;
            for (const [ya, yb] of rows) { n++; const pxW = C.f * 0.3 / za; if (pxW < 48) continue;
                const Y = lerp(ya, yb, 0.62), Zc = lerp(za, zb, 0.72), p = P(X, Y, Zc), pu = P(X, Y, Zc - sd * 0.01), pv = P(X, Y + 0.01, Zc);
                ctx.save(); ctx.transform(pu[0] - p[0], pu[1] - p[1], pv[0] - p[0], pv[1] - p[1], p[0], p[1]);   // centimetres on the wall, y up
                ctx.fillStyle = lc('#b89850', X, Y, Zc, 1.3); ctx.fillRect(-3.4, -1.6, 6.8, 3.2); ctx.strokeStyle = 'rgba(40,28,10,0.7)'; ctx.lineWidth = 0.3; ctx.strokeRect(-3.4, -1.6, 6.8, 3.2);
                ctx.scale(1, -1); ctx.fillStyle = 'rgba(30,20,8,0.85)'; ctx.font = '700 2.4px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(100 + n * 7 % 400 + (sd > 0 ? 400 : 0)), 0, 0.15);
                ctx.restore(); } } }
    // the beacon's patch on the left wall: thrown through the gap, it slides along the boxes while the beam faces us
    { const c = Math.max(0, Math.cos(BB.ang)), k = Math.pow(c, 3) * (o.beaconK ?? 1); if (k > 0.01) {
        const Zc = 3.0 - 1.4 * Math.sin(BB.ang), p = P(V.X0, 1.25, Zc), s = C.f / Zc;
        ctx.save(); cvQuad(ctx, C, [[V.X0, 0, Math.max(V.ZN, 0.6)], [V.X0, V.H, Math.max(V.ZN, 0.6)], [V.X0, V.H, V.ZB], [V.X0, 0, V.ZB]]); ctx.clip(); ctx.globalCompositeOperation = 'screen';
        ctx.translate(p[0], p[1]); ctx.scale(0.55, 1); ctx.fillStyle = rg(ctx, 0, 0, 0, s * 0.95, [[0, col(SS_BLUE2, 0.42 * k)], [0.5, col(SS_BLUE, 0.2 * k)], [1, col(SS_BLUE, 0)]]); ctx.beginPath(); ctx.arc(0, 0, s * 0.95, 0, TAU); ctx.fill(); ctx.restore(); } }
}
// the hostages' things on the floor, by depth band ('far' behind Sven, 'mid' between Sven and Maj, 'near' in front)
function sAProps(ctx, t, C, band) {
    const b = sABeam(t, 0.1).b, items = { far: [[0.05, 3.9, 'phone'], [-1.15, 4.35, 'radio'], [-0.9, 4.5, 'papers']], mid: [[-0.85, 3.3, 'bag'], [-1.55, 3.45, 'thermos'], [-1.45, 3.3, 'cup'], [-1.62, 3.32, 'cup2']],
        near: [[-1.85, 1.95, 'shoes'], [-0.45, 2.3, 'papers']] }[band] || [];
    for (const [X, Z, k] of items) { if (Z < (C.near ?? 0.6)) continue; const p = cvP(C, X, 0, Z), s = C.f / Z, l = ssVaultLight(X, 0.2, Z, t, { b });
        const lc = c => col(mix(mix(mix(c, '#04060c', 0.45), mix(c, SS_LAMP, 0.5), clamp(l.lamp)), mix(c, SS_BLUE, 0.6), clamp(l.blue * 0.5)));
        contactShadow(ctx, p[0], p[1], s * (k === 'coat' ? 0.5 : 0.2), 0.55);
        if (k === 'bag') { ctx.fillStyle = lc('#6a2a1e'); ctx.beginPath(); ctx.roundRect(p[0] - s * 0.15, p[1] - s * 0.22, s * 0.3, s * 0.22, s * 0.04); ctx.fill(); ctx.fillStyle = lc('#8a3a28'); ctx.fillRect(p[0] - s * 0.15, p[1] - s * 0.22, s * 0.3, s * 0.06);
            ctx.strokeStyle = lc('#3a160e'); ctx.lineWidth = s * 0.012; ctx.beginPath(); ctx.arc(p[0], p[1] - s * 0.22, s * 0.09, Math.PI, TAU); ctx.stroke(); ctx.fillStyle = lc('#d8b060'); ctx.fillRect(p[0] - s * 0.02, p[1] - s * 0.19, s * 0.04, s * 0.03); }
        if (k === 'cup' || k === 'cup2') { const tip = k === 'cup2'; ctx.save(); ctx.translate(p[0], p[1]); if (tip) { ctx.rotate(1.45); ctx.translate(-s * 0.03, -s * 0.02); }
            ctx.fillStyle = lc('#e8e0cc'); ctx.beginPath(); ctx.moveTo(-s * 0.035, -s * 0.1); ctx.lineTo(s * 0.035, -s * 0.1); ctx.lineTo(s * 0.026, 0); ctx.lineTo(-s * 0.026, 0); ctx.closePath(); ctx.fill();
            ctx.fillStyle = lc('#c8bfa8'); ctx.beginPath(); ctx.ellipse(0, -s * 0.1, s * 0.035, s * 0.01, 0, 0, TAU); ctx.fill(); if (!tip) { ctx.fillStyle = lc('#3a2210'); ctx.beginPath(); ctx.ellipse(0, -s * 0.098, s * 0.029, s * 0.007, 0, 0, TAU); ctx.fill(); } ctx.restore(); }
        if (k === 'thermos') { ctx.fillStyle = lc('#b83a2a'); ctx.beginPath(); ctx.roundRect(p[0] - s * 0.045, p[1] - s * 0.32, s * 0.09, s * 0.32, s * 0.02); ctx.fill(); ctx.fillStyle = lc('#e0d6c4'); ctx.fillRect(p[0] - s * 0.048, p[1] - s * 0.36, s * 0.096, s * 0.06);
            ctx.fillStyle = 'rgba(255,240,220,0.25)'; ctx.fillRect(p[0] + s * 0.015, p[1] - s * 0.3, s * 0.012, s * 0.26); }
        if (k === 'shoes') for (const [dx, fl_, r] of [[-0.07, 1, 0.08], [0.09, -1, -0.12]]) { ctx.save(); ctx.translate(p[0] + s * dx, p[1]); ctx.rotate(r); ctx.scale(fl_ * s, s);   // pumps, one tipped over
            ctx.fillStyle = lc('#6a2a1c'); ctx.beginPath(); ctx.moveTo(-0.12, 0); ctx.lineTo(0.11, 0); ctx.quadraticCurveTo(0.13, -0.035, 0.08, -0.045); ctx.quadraticCurveTo(0.0, -0.05, -0.07, -0.075); ctx.lineTo(-0.11, -0.075); ctx.lineTo(-0.11, -0.012); ctx.closePath(); ctx.fill();
            ctx.fillStyle = lc('#2a120a'); ctx.beginPath(); ctx.ellipse(0.0, -0.05, 0.06, 0.012, -0.15, 0, TAU); ctx.fill(); ctx.fillStyle = lc('#3a1a10'); ctx.fillRect(-0.115, -0.07, 0.022, 0.07);
            ctx.fillStyle = 'rgba(255,220,190,0.25)'; ctx.fillRect(-0.05, -0.068, 0.09, 0.006); ctx.restore(); }
        if (k === 'papers') for (let i = 0; i < 4; i++) { const q = cvP(C, X + i * 0.1 - 0.15, 0.002, Z + (i % 2) * 0.1); ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(1, 0.25); ctx.rotate(i * 0.6); ctx.fillStyle = lc(i % 2 ? '#e8e2d2' : '#d8d2c0'); ctx.fillRect(-s * 0.1, -s * 0.14, s * 0.2, s * 0.28); ctx.restore(); }
        if (k === 'radio') { ctx.fillStyle = lc('#2a2a2c'); ctx.beginPath(); ctx.roundRect(p[0] - s * 0.13, p[1] - s * 0.14, s * 0.26, s * 0.14, s * 0.02); ctx.fill(); ctx.fillStyle = lc('#c8b890'); ctx.fillRect(p[0] - s * 0.11, p[1] - s * 0.12, s * 0.12, s * 0.09); ctx.strokeStyle = lc('#8a8a8a'); ctx.lineWidth = s * 0.006; ctx.beginPath(); ctx.moveTo(p[0] + s * 0.1, p[1] - s * 0.14); ctx.lineTo(p[0] + s * 0.2, p[1] - s * 0.4); ctx.stroke(); }
        if (k === 'phone') { ctx.fillStyle = lc('#d8ccb0'); ctx.beginPath(); ctx.moveTo(p[0] - s * 0.12, p[1]); ctx.lineTo(p[0] + s * 0.12, p[1]); ctx.lineTo(p[0] + s * 0.09, p[1] - s * 0.09); ctx.lineTo(p[0] - s * 0.09, p[1] - s * 0.09); ctx.closePath(); ctx.fill();
            ctx.fillStyle = lc('#bfb294'); ctx.beginPath(); ctx.ellipse(p[0], p[1] - s * 0.045, s * 0.05, s * 0.025, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = lc('#e4d8be'); ctx.beginPath(); ctx.roundRect(p[0] - s * 0.13, p[1] - s * 0.13, s * 0.26, s * 0.045, s * 0.02); ctx.fill(); }
        if (k === 'coat') { ctx.fillStyle = lc('#3a3a46'); smoothPath(ctx, [[p[0] - s * 0.45, p[1]], [p[0] - s * 0.3, p[1] - s * 0.16], [p[0] + s * 0.05, p[1] - s * 0.2], [p[0] + s * 0.4, p[1] - s * 0.1], [p[0] + s * 0.45, p[1]]], true, 0.6); ctx.fill();
            ctx.strokeStyle = lc('#22222a'); ctx.lineWidth = s * 0.012; ctx.beginPath(); ctx.moveTo(p[0] - s * 0.2, p[1] - s * 0.15); ctx.quadraticCurveTo(p[0], p[1] - s * 0.05, p[0] + s * 0.25, p[1] - s * 0.12); ctx.stroke(); }
    }
}
// ---------------------------------------------------------------- the seated hostage
// A bust under a blanket (ssSitter's construction) sitting on the floor at world (X, Z), with what shows of the body:
// o.feet  shoes peeping out under the blanket's front edge (knees drawn up)
// o.legOut one leg stretched out toward us, the trouser and the shoe, out from under the blanket
// o.hand  'hug' both hands clasped over the knees; 'drape' a hand hanging over the knee (tap: the fingers lift)
// A contact shadow under the seat and the feet; o.lean tips the bust back (resting on the wall behind)
function sASeated(ctx, C, X, Z, P, ex, Lt, t, o = {}) {
    const A = ssAt(C, X, o.seat ?? 0.86, Z), F = ssAt(C, X, 0, Z), s = A.s, w = 345 * s;
    contactShadow(ctx, F.x + w * 0.2, F.y, w * 1.9, 0.6);
    if (o.legOut) { const g = o.legOut, k0 = cvP(C, X + g.dx, 0.12, Z - 0.05), k1 = cvP(C, X + g.dx + 0.04, 0.07, Z - g.len), s1 = C.f / (Z - g.len), s0 = C.f / Z;
        contactShadow(ctx, k1[0], k1[1] + s1 * 0.05, s1 * 0.25, 0.6);
        ctx.fillStyle = col(mix(g.col, '#06080e', 0.35)); ctx.beginPath(); ctx.moveTo(k0[0] - s0 * 0.07, k0[1] - s0 * 0.06); ctx.lineTo(k1[0] - s1 * 0.06, k1[1] - s1 * 0.05); ctx.lineTo(k1[0] + s1 * 0.06, k1[1] + s1 * 0.02); ctx.lineTo(k0[0] + s0 * 0.08, k0[1] + s0 * 0.06); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(mix(g.col, Lt.key, 0.3), 0.5); ctx.lineWidth = Math.max(1, s1 * 0.008); ctx.beginPath(); ctx.moveTo(k0[0] - s0 * 0.07, k0[1] - s0 * 0.06); ctx.lineTo(k1[0] - s1 * 0.06, k1[1] - s1 * 0.05); ctx.stroke();
        ctx.fillStyle = col(g.shoe); ctx.beginPath(); ctx.ellipse(k1[0] + s1 * 0.01, k1[1] + s1 * 0.02, s1 * 0.065, s1 * 0.05, 0.2, 0, TAU); ctx.fill(); ctx.fillStyle = col(mix(g.shoe, Lt.key, 0.25)); ctx.beginPath(); ctx.ellipse(k1[0] - s1 * 0.01, k1[1] - s1 * 0.025, s1 * 0.035, s1 * 0.015, 0.2, 0, TAU); ctx.fill(); }
    ctx.save(); ctx.translate(A.x, A.y); ctx.rotate(o.lean || 0); ctx.translate(-A.x, -A.y);
    ctx.save(); ctx.beginPath(); ctx.rect(A.x - 2000 * s, A.y - 2000 * s, 4000 * s, 2000 * s + 600 * s); ctx.clip();
    hvFace(ctx, A.x, A.y, s, P, ex, Lt, t, { arms: { L: false, R: false } }); ctx.restore(); ctx.restore();
    const bo = Object.assign({ breath: ex.breath }, o.blanket || {}), bl = ssBlanket(ctx, A.x, A.y + 296 * s - (ex.breath || 0) * 10 * s - (ex.shoulders || 0) * 30 * s, F.y, w, Lt, t, bo);
    if (o.feet) for (const f of o.feet) { const q = cvP(C, X + f.dx, 0, Z - f.dz), sq = C.f / (Z - f.dz); contactShadow(ctx, q[0], q[1], sq * 0.09, 0.55);
        ctx.fillStyle = col(f.shoe); ctx.beginPath(); ctx.ellipse(q[0], q[1] - sq * 0.025, sq * 0.05, sq * 0.035, 0, Math.PI, TAU); ctx.lineTo(q[0] + sq * 0.05, q[1]); ctx.lineTo(q[0] - sq * 0.05, q[1]); ctx.fill();
        ctx.fillStyle = col(mix(f.shoe, Lt.key, 0.3), 0.7); ctx.beginPath(); ctx.ellipse(q[0] + sq * 0.012, q[1] - sq * 0.045, sq * 0.02, sq * 0.008, 0, 0, TAU); ctx.fill(); }
    // the knees drawn up under the blanket: the blanket's front falls over them as a mound (lit on top, a stripe at its
    // hem); below the hem the shins and the shoes on the floor; far leg first
    let KN = null;
    if (o.knees) { const k = o.knees, lx = Lt.x ?? 0.5, bc = (o.blanket || {}).col || '#6a6a58', bst = (o.blanket || {}).stripe; KN = [];
        const legs = (k.only ? [k.only] : (lx >= 0 ? [-1, 1] : [1, -1]));
        for (const sd of legs) { const sh0 = cvP(C, X + k.dx + sd * 0.07, 0.27, Z - k.fwd - 0.03), an = cvP(C, X + k.dx + sd * 0.075, 0.09, Z - k.fwd - 0.12), sa = C.f / (Z - k.fwd - 0.12);
            ctx.fillStyle = lg(ctx, an[0] - sa * 0.05, 0, an[0] + sa * 0.05, 0, [[0, col(mix(k.col, '#06080e', lx < 0 ? 0.05 : 0.4))], [1, col(mix(k.col, '#06080e', lx >= 0 ? 0.05 : 0.4))]]);
            ctx.beginPath(); ctx.moveTo(sh0[0] - sa * 0.042, sh0[1]); ctx.lineTo(an[0] - sa * 0.034, an[1]); ctx.lineTo(an[0] + sa * 0.034, an[1]); ctx.lineTo(sh0[0] + sa * 0.042, sh0[1]); ctx.closePath(); ctx.fill();
            contactShadow(ctx, an[0], an[1] + sa * 0.03, sa * 0.1, 0.65);
            ctx.fillStyle = col(mix(k.shoe, '#06080e', 0.2)); ctx.beginPath(); ctx.ellipse(an[0], an[1] + sa * 0.012, sa * 0.05, sa * 0.03, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = col(mix(k.shoe, Lt.key, 0.35), 0.7); ctx.beginPath(); ctx.ellipse(an[0] + sa * 0.008, an[1] + sa * 0.0, sa * 0.024, sa * 0.008, 0, 0, TAU); ctx.fill(); }
        // the mound: from the knee tops down to the hem, as wide as the knees (one knee: narrower)
        const n2 = legs.length, cx_ = X + k.dx + (n2 === 1 ? legs[0] * 0.07 : 0), hw = n2 === 1 ? 0.1 : 0.17, zk = Z - k.fwd, sk = C.f / zk;
        const top = cvP(C, cx_, k.h + 0.05, zk), hem = cvP(C, cx_, 0.25, zk - 0.06), shm = C.f / (zk - 0.06);
        const pts = [[hem[0] - hw * 1.15 * shm, hem[1]], [top[0] - hw * 1.05 * sk, top[1] + 0.07 * sk], [top[0] - hw * 0.55 * sk, top[1]], [top[0], top[1] + (n2 === 1 ? 0 : 0.02 * sk)], [top[0] + hw * 0.55 * sk, top[1]], [top[0] + hw * 1.05 * sk, top[1] + 0.07 * sk], [hem[0] + hw * 1.15 * shm, hem[1]],
            [hem[0] + hw * 0.4 * shm, hem[1] + 0.015 * shm], [hem[0] - hw * 0.4 * shm, hem[1] + 0.01 * shm]];
        ctx.save(); smoothPath(ctx, pts, true, 0.45); ctx.fillStyle = lg(ctx, 0, top[1], 0, hem[1], [[0, col(mix(bc, Lt.key, 0.3))], [0.35, col(bc)], [1, col(_dk(bc, 0.35))]]); ctx.fill(); ctx.clip();
        ctx.fillStyle = lg(ctx, top[0] - hw * sk, 0, top[0] + hw * sk, 0, [[0, col(_dk(bc, lx >= 0 ? 0.45 : 0), lx >= 0 ? 0.6 : 0)], [0.5, col(bc, 0)], [1, col(_dk(bc, lx < 0 ? 0.45 : 0), lx < 0 ? 0.6 : 0)]]); ctx.fillRect(top[0] - 2 * hw * sk, top[1] - 10, 4 * hw * sk, hem[1] - top[1] + 40);
        ctx.strokeStyle = col(_dk(bc, 0.55), 0.4); ctx.lineWidth = Math.max(1, sk * 0.008); for (const u of [-0.5, 0.1, 0.6]) { ctx.beginPath(); ctx.moveTo(top[0] + u * hw * sk, top[1] + 0.03 * sk); ctx.quadraticCurveTo(top[0] + u * hw * sk * 1.2, (top[1] + hem[1]) / 2, hem[0] + u * hw * shm * 1.3, hem[1]); ctx.stroke(); }
        if (bst) { ctx.strokeStyle = col(bst, 0.75); ctx.lineWidth = Math.max(1.5, shm * 0.014); ctx.beginPath(); ctx.moveTo(hem[0] - hw * 1.3 * shm, hem[1] - 0.04 * shm); ctx.quadraticCurveTo(hem[0], hem[1] - 0.025 * shm, hem[0] + hw * 1.3 * shm, hem[1] - 0.045 * shm); ctx.stroke(); }
        ctx.restore(); KN.push({ top, hem, sk }); }
    const h = o.hand; if (h) { const [kx_, ky_] = KN && KN.length ? [KN[0].top[0], KN[0].top[1]] : bl.knee, sk = KN && KN.length ? KN[0].sk : C.f / Z;
        const cuff = (x, y, r, c) => { ctx.fillStyle = col(mix(c, '#06080e', 0.25)); ctx.beginPath(); ctx.ellipse(x, y, 40 * s, 30 * s, r, 0, TAU); ctx.fill(); };
        if (h.pose === 'hug') { const g = h.grip ?? 0.4, sc = h.sleeve || '#6c6a32', yy = ky_ + 0.035 * sk;   // the hands out from under the blanket, locked over the knees
            cuff(kx_ - 95 * s, yy + 6 * s, 0.2, sc); cuff(kx_ + 95 * s, yy + 10 * s, -0.2, sc);
            cvHand2(ctx, kx_ - 50 * s, yy + 4 * s, s * 0.95, 1.5, -1, P.skin, Lt, { poseA: 'clasp', poseB: 'fist', k: g, roll: 0.3 });
            cvHand2(ctx, kx_ + 45 * s, yy + 14 * s, s * 0.95, -1.5, 1, P.skin, Lt, { poseA: 'clasp', poseB: 'fist', k: g * 0.8, roll: 0.25 }); }
        if (h.pose === 'drape') { const tp = h.tap || 0, sc = h.sleeve || '#6a4a2c';   // the forearm over the knee, the hand hanging past it
            ctx.strokeStyle = col(mix(sc, '#06080e', 0.3)); ctx.lineCap = 'round'; ctx.lineWidth = 58 * s; ctx.beginPath(); ctx.moveTo(kx_ - 120 * s, ky_ + 40 * s); ctx.lineTo(kx_ + 40 * s, ky_ + 4 * s); ctx.stroke();
            cvHand2(ctx, kx_ + 62 * s, ky_ + 30 * s, s * 0.95, Math.PI - 0.5 + 0.25 * tp, 1, P.skin, Lt, { poseA: 'relaxed', poseB: 'open', k: 0.15 + 0.6 * tp, roll: 0.2 }); } }
    return { A, F, s, bl };
}
// ---------------------------------------------------------------- sitting on the floor, knees drawn up
// Hips on the floor at world (X, Z), knees drawn up, the shins down to the shoes flat on the floor in front of the
// seat (o.legs: knee and ankle points, metres: [x, y, toward-us]). The blanket is a shawl over the shoulders only
// (o.shawl: its length), so the legs show; o.pool spreads the blanket's end on the floor round the seat.
// o.arms 'rest': the forearms across the knees, the hands hanging loose over them, fingers together (o.tap lifts the
// right hand a little at the wrist); 'hug': the arms round the shins below the knees, the hands locked (o.grip).
// o.skirt: a skirt over the knees, draping down to the seat (the shins in o.pants are then stockings).
// o.k scales the figure (every offset is in metres before it). Contact shadows under the seat and each shoe.
function sAFloorSitter(ctx, C, X, Z, P, ex, Lt, t, o = {}) {
    const k = o.k ?? 1, W3 = (q) => cvP(C, X + k * q[0], k * q[1], Z - k * q[2]), Sz = dz => C.f / (Z - k * dz) * k, lx = Lt.x ?? 0.5;
    const A = ssAt(C, X - 0.03 * k, k * (o.seat ?? 0.7), Z + 0.04 * k), s = A.s * k, F = W3([0, 0, 0]), sf = Sz(0);
    const pants = o.pants || '#3e3428', shoe = o.shoe || '#22160e', jac = o.jacket || '#6a4a2c', slv = o.sleeve || jac, hug = o.arms === 'hug';
    const tone = (c, q) => col(mix(c, q >= 0 ? (Lt.key || '#ffffff') : '#06080e', Math.abs(q)));
    const L0 = o.legs || { kn: { L: [-0.16, 0.41, 0.25], R: [0.19, 0.39, 0.26] }, an: { L: [-0.11, 0.085, 0.34], R: [0.17, 0.085, 0.35] } }, kn = L0.kn, an = L0.an, hp = { L: [-0.1, 0.13, 0.03], R: [0.1, 0.13, 0.03] };
    const bc = (o.blanket || {}).col || '#6a6a58';
    // ---- the seat's shadow on the floor and the wall base; the blanket's end pooled on the floor round the seat
    contactShadow(ctx, F[0], F[1], sf * 0.42, 0.8); contactShadow(ctx, F[0] - sf * 0.05, F[1] - sf * 0.02, sf * 0.26, 0.55);
    if (o.pool) { const pl = W3([-0.3, 0.0, 0.05]), pr = W3([0.3, 0.0, 0.05]), pb = W3([0, 0.0, -0.15]), pt = W3([0, 0.25, -0.05]);
        ctx.fillStyle = lg(ctx, 0, pt[1], 0, pl[1], [[0, tone(bc, -0.25)], [1, tone(bc, -0.55)]]); smoothPath(ctx, [[pl[0], pl[1]], [pl[0] + 0.05 * sf, pt[1]], [pt[0], pt[1] - 0.04 * sf], [pr[0] - 0.05 * sf, pt[1]], [pr[0], pr[1]], [pb[0], pl[1] + 0.03 * sf]], true, 0.6); ctx.fill(); }
    // ---- the lower body: the jacket (or cardigan) down to the seat
    { const b0 = A.y + 520 * s, wT = 190 * s, hl = W3([-0.19, 0.1, 0.0]), hr = W3([0.19, 0.1, 0.0]);
      ctx.fillStyle = lg(ctx, A.x - wT, 0, A.x + wT, 0, [[0, tone(jac, lx >= 0 ? -0.55 : -0.15)], [0.55, tone(jac, -0.25)], [1, tone(jac, lx >= 0 ? -0.1 : -0.55)]]);
      ctx.beginPath(); ctx.moveTo(A.x - wT, b0); ctx.lineTo(hl[0], hl[1]); ctx.quadraticCurveTo(F[0], F[1] + 0.03 * sf, hr[0], hr[1]); ctx.lineTo(A.x + wT, b0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = tone(o.skirt || pants, -0.6); ctx.beginPath(); ctx.ellipse(F[0], F[1] - 0.06 * sf, 0.14 * sf, 0.05 * sf, 0, 0, TAU); ctx.fill(); }
    // ---- the bust (head, neck, the top's shoulders), leaning back a little against the boxes
    ctx.save(); ctx.translate(A.x, A.y + 500 * s); ctx.rotate(o.lean || 0); ctx.translate(-A.x, -A.y - 500 * s);
    ctx.save(); ctx.beginPath(); ctx.rect(A.x - 2000 * s, A.y - 2000 * s, 4000 * s, 2000 * s + 600 * s); ctx.clip();
    hvFace(ctx, A.x, A.y, s, P, ex, Lt, t, { arms: { L: false, R: false } }); ctx.restore();
    // the upper arms, down from the shoulders and forward to the elbows beside the knees (mostly under the shawl)
    const E = { L: W3([kn.L[0] - (hug ? 0.1 : 0.08), kn.L[1] - (hug ? 0.06 : -0.06), kn.L[2] - 0.06]), R: W3([kn.R[0] + (hug ? 0.1 : 0.08), kn.R[1] - (hug ? 0.06 : -0.06), kn.R[2] - 0.06]) };
    for (const sd of ['L', 'R']) { const sx = A.x + (sd === 'L' ? -1 : 1) * 170 * s, sy = A.y + 360 * s; ctx.strokeStyle = tone(slv, (sd === 'R') === (lx >= 0) ? -0.15 : -0.5); ctx.lineCap = 'round'; ctx.lineWidth = 92 * s;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(E[sd][0], E[sd][1]); ctx.stroke(); }
    // the shawl over the shoulders, short: it ends above the knees
    ssBlanket(ctx, A.x, A.y + 296 * s - (ex.breath || 0) * 10 * s - (ex.shoulders || 0) * 30 * s, A.y + (o.shawl ?? 640) * s, 345 * s, Lt, t, Object.assign({ breath: ex.breath }, o.blanket || {}));
    ctx.restore();
    // ---- a skirt over the knees, falling between them to the seat
    if (o.skirt) { const KL = W3(kn.L), KR = W3(kn.R), sk = Sz(kn.L[2]), sl = W3([-0.2, 0.05, 0.0]), sr = W3([0.2, 0.05, 0.0]);
        ctx.fillStyle = lg(ctx, 0, KL[1], 0, sl[1], [[0, tone(o.skirt, -0.2)], [1, tone(o.skirt, -0.6)]]);
        ctx.beginPath(); ctx.moveTo(KL[0] - 0.07 * sk, KL[1]); ctx.lineTo(sl[0], sl[1]); ctx.lineTo(sr[0], sr[1]); ctx.lineTo(KR[0] + 0.07 * sk, KR[1]); ctx.closePath(); ctx.fill(); }
    // ---- the legs: thighs from the hips up to the knees, the shins down to the shoes; far (shadow-side) leg first
    for (const sd of (lx >= 0 ? ['L', 'R'] : ['R', 'L'])) { const K = W3(kn[sd]), N = W3(an[sd]), Hh = W3(hp[sd]), sk = Sz(kn[sd][2]), sa = Sz(an[sd][2]), lit = (sd === 'R') === (lx >= 0), lc_ = o.skirt || pants;
        ctx.strokeStyle = tone(lc_, lit ? -0.2 : -0.5); ctx.lineCap = 'round'; ctx.lineWidth = 0.14 * sk; ctx.beginPath(); ctx.moveTo(Hh[0], Hh[1]); ctx.lineTo(K[0], K[1]); ctx.stroke();
        const sw = o.skirt ? 0.8 : 1;   // stockinged shins are slimmer than trousers
        ctx.fillStyle = lg(ctx, K[0] - 0.06 * sk, 0, K[0] + 0.06 * sk, 0, [[0, tone(pants, lx >= 0 ? -0.5 : 0.12)], [0.6, tone(pants, -0.15)], [1, tone(pants, lx >= 0 ? 0.15 : -0.5)]]);
        ctx.beginPath(); ctx.moveTo(K[0] - 0.06 * sk * sw, K[1]); ctx.lineTo(N[0] - 0.042 * sa * sw, N[1]); ctx.lineTo(N[0] + 0.042 * sa * sw, N[1]); ctx.lineTo(K[0] + 0.06 * sk * sw, K[1]); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.ellipse(K[0], K[1], 0.064 * sk * sw, 0.056 * sk * sw, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = tone(pants, 0.2); ctx.beginPath(); ctx.ellipse(K[0] + 0.012 * sk * (lx >= 0 ? 1 : -1), K[1] - 0.03 * sk, 0.033 * sk * sw, 0.016 * sk, 0, 0, TAU); ctx.fill();   // the light on the knee
        if (o.skirt) { ctx.fillStyle = tone(o.skirt, -0.15); ctx.beginPath(); ctx.ellipse(K[0], K[1] - 0.035 * sk, 0.075 * sk, 0.035 * sk, 0, Math.PI, TAU); ctx.fill(); }   // the hem over the knee
        else { ctx.strokeStyle = tone(pants, -0.6); ctx.lineWidth = Math.max(1, 0.006 * sk); ctx.beginPath(); ctx.moveTo(K[0] + 0.01 * sk, K[1] + 0.06 * sk); ctx.lineTo(N[0], N[1] - 0.02 * sa); ctx.stroke(); }
        // the shoe, flat on the floor, the toe toward us; its shadow
        const toe = W3([an[sd][0] + (sd === 'R' ? 0.02 : -0.01), 0.03, an[sd][2] + 0.12]), heel = W3([an[sd][0], 0.035, an[sd][2] - 0.02]), so = Sz(an[sd][2] + 0.06);
        contactShadow(ctx, (toe[0] + heel[0]) / 2, Math.max(toe[1], heel[1]) + 0.03 * so, 0.12 * so, 0.75);
        ctx.fillStyle = tone(shoe, -0.1); ctx.beginPath(); ctx.ellipse((toe[0] + heel[0]) / 2, (toe[1] + heel[1]) / 2, 0.055 * so * sw, Math.abs(toe[1] - heel[1]) / 2 + 0.033 * so, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = tone(shoe, 0.35); ctx.beginPath(); ctx.ellipse(toe[0] + 0.01 * so * (lx >= 0 ? 1 : -1), toe[1] - 0.025 * so, 0.023 * so, 0.011 * so, 0, 0, TAU); ctx.fill();
        if (!o.skirt) { ctx.fillStyle = tone(pants, -0.35); ctx.fillRect(N[0] - 0.045 * sa, N[1] - 0.012 * sa, 0.09 * sa, 0.03 * sa); } }   // the trouser hem over the shoe
    // ---- the forearms and the hands
    if (!hug) { const tap = o.tap || 0;   // across the knees, the hands hanging over them, closed and relaxed
        for (const sd of ['L', 'R']) { const q = kn[sd], W_ = W3([q[0] + (sd === 'L' ? 0.04 : -0.04), q[1] + 0.045, q[2] + 0.09]), sk = Sz(q[2]);
            ctx.strokeStyle = tone(slv, (sd === 'R') === (lx >= 0) ? -0.1 : -0.45); ctx.lineCap = 'round'; ctx.lineWidth = 0.085 * sk; ctx.beginPath(); ctx.moveTo(E[sd][0], E[sd][1]); ctx.lineTo(W_[0], W_[1]); ctx.stroke();
            ctx.strokeStyle = tone('#e6d8b8', -0.25); ctx.lineWidth = 0.02 * sk; ctx.beginPath(); ctx.moveTo(W_[0] - 0.035 * sk, W_[1] + 0.012 * sk); ctx.lineTo(W_[0] + 0.035 * sk, W_[1] + 0.012 * sk); ctx.stroke();   // the shirt cuff
            const tp = sd === 'R' ? tap : 0;
            cvHand2(ctx, W_[0], W_[1] + 0.01 * sk, s * 0.95, Math.PI + (sd === 'L' ? 0.28 : -0.28) - 0.12 * tp, sd === 'L' ? -1 : 1, P.skin, Lt, { poseA: 'drape', poseB: 'clasp', k: 0.35 + 0.15 * tp, roll: 0.25 }); } }
    else { const g = o.grip ?? 0.4, mid = W3([(kn.L[0] + kn.R[0]) / 2, (kn.L[1] + an.L[1]) * 0.62, (kn.L[2] + an.L[2]) / 2 + 0.06]), sk = Sz(kn.L[2]);   // round the shins, the hands locked in front
        for (const sd of ['L', 'R']) { const w_ = [mid[0] + (sd === 'L' ? -0.05 : 0.05) * sk, mid[1] - 0.01 * sk];
            ctx.strokeStyle = tone(slv, (sd === 'R') === (lx >= 0) ? -0.1 : -0.45); ctx.lineCap = 'round'; ctx.lineWidth = 0.08 * sk; ctx.beginPath(); ctx.moveTo(E[sd][0], E[sd][1]); ctx.quadraticCurveTo(E[sd][0] + (sd === 'L' ? 0.02 : -0.02) * sk, w_[1] + 0.02 * sk, w_[0], w_[1]); ctx.stroke(); }
        cvHand2(ctx, mid[0] - 0.03 * sk, mid[1], s * 0.92, 1.5, -1, P.skin, Lt, { poseA: 'clasp', poseB: 'fist', k: g, roll: 0.3 });
        cvHand2(ctx, mid[0] + 0.03 * sk, mid[1] + 0.012 * sk, s * 0.92, -1.5, 1, P.skin, Lt, { poseA: 'clasp', poseB: 'fist', k: g * 0.8, roll: 0.25 }); }
    return { A, F, s };
}
// ---------------------------------------------------------------- Elin, lying on her side, awake
// The head toward +X (the door), on a folded coat, facing us: the lids heavy, the blinks slow; the body under the
// blanket breathing slow and deep (the shoulder and the hip line rise with it); o.reach brings her hand up to her face
// on the coat, o.settle shifts the head on the coat; o.wake lifts the lids for a moment (the hit)
function sALyer(ctx, C, X, Z, P, ex, Lt, t, o = {}) {
    const A = ssAt(C, X, 0.2, Z), F = ssAt(C, X, 0, Z), s = A.s, L = 1.55 * C.f / Z, br = o.breath ?? 0.5, y0 = F.y, st = o.settle || 0;
    const M = x => 2 * A.x - x;   // mirror about A.x: the V1 lyer's head was at -X
    contactShadow(ctx, A.x, y0, L * 0.62, 0.6);
    // the folded coat under her head
    ctx.fillStyle = col(o.coat || '#4a3424'); ctx.beginPath(); ctx.roundRect(M(A.x - L * 0.32), y0 - L * 0.075, L * 0.26, L * 0.075, L * 0.03); ctx.fill();
    ctx.fillStyle = col(_lt(o.coat || '#4a3424', 0.15)); ctx.beginPath(); ctx.roundRect(M(A.x - L * 0.32), y0 - L * 0.075, L * 0.26, L * 0.02, L * 0.01); ctx.fill();
    // the body under the blanket: shoulder high near the head, the waist dipping, the hip high, knees drawn up
    const c = o.col || '#5a6a5a', bb = br * L * 0.014, pts = [[A.x - L * 0.37, y0 - L * 0.09 - bb * 0.5], [A.x - L * 0.3, y0 - L * 0.165 - bb], [A.x - L * 0.16, y0 - L * 0.17 - bb], [A.x + L * 0.04, y0 - L * 0.115 - bb * 0.4], [A.x + L * 0.24, y0 - L * 0.19 - bb * 0.2],
        [A.x + L * 0.38, y0 - L * 0.15], [A.x + L * 0.52, y0 - L * 0.09], [A.x + L * 0.62, y0 - L * 0.03], [A.x + L * 0.6, y0 + L * 0.015], [A.x + L * 0.42, y0 + L * 0.04], [A.x + L * 0.3, y0 + L * 0.015], [A.x - L * 0.4, y0 + L * 0.012]].map(([x, y]) => [M(x), y]);
    smoothPath(ctx, pts, true, 0.7); ctx.fillStyle = lg(ctx, 0, y0 - L * 0.18, 0, y0, [[0, col(mix(c, Lt.key || '#fff', 0.22))], [0.6, col(c)], [1, col(_dk(c, 0.55))]]); ctx.fill();
    ctx.save(); smoothPath(ctx, pts, true, 0.7); ctx.clip(); ctx.strokeStyle = col(_dk(c, 0.5), 0.35); ctx.lineWidth = Math.max(1.5, L * 0.008);
    for (let k = 0; k < 5; k++) { const xx = M(A.x + L * (-0.25 + k * 0.18)); ctx.beginPath(); ctx.moveTo(xx, y0 - L * 0.16); ctx.quadraticCurveTo(xx - L * 0.05, y0 - L * 0.07, xx - L * 0.02, y0); ctx.stroke(); }
    ctx.strokeStyle = col(o.stripe || '#c8a050', 0.7); ctx.lineWidth = Math.max(1.5, L * 0.012); ctx.beginPath(); ctx.moveTo(M(A.x + L * 0.42), y0 - L * 0.12); ctx.quadraticCurveTo(M(A.x + L * 0.5), y0 - L * 0.05, M(A.x + L * 0.46), y0 + L * 0.01); ctx.stroke(); ctx.restore();
    // her feet in socks out of the blanket's end (the shoes are off, beside her)
    { const fx = M(A.x + L * 0.6), fy = y0 - L * 0.02; ctx.fillStyle = col(mix('#c8c0b0', '#06080e', 0.35)); ctx.beginPath(); ctx.ellipse(fx - L * 0.02, fy, L * 0.035, L * 0.022, -0.3, 0, TAU); ctx.fill(); }
    // the head: on its side (the crown toward +X), the face to us; settling on the coat at 4.6
    const hx = M(A.x - L * 0.42) - 6 * s * st, hy = y0 - L * 0.12 + 10 * s * st;
    ctx.save(); ctx.beginPath(); ctx.ellipse(hx + 40 * s, hy, 340 * s, 270 * s, 0, 0, TAU); ctx.clip();
    hvFace(ctx, hx, hy, s, P, Object.assign({ yaw: -0.25, roll: 1.35 + 0.06 * st - 0.02 * (o.wake || 0), breath: br * 0.5, hairLag: 0.15 * (st - easeInOut(clamp((t - 4.75) / 0.3), 2)) }, ex), Lt, t, { arms: { L: false, R: false } }); ctx.restore();
    // her hand on the coat in front of her face; it creeps up (o.reach) and the fingers curl a little
    { const r = o.reach || 0, hx2 = hx - lerp(245, 215, r) * s, hy2 = hy + lerp(300, 250, r) * s;
      const sx0 = M(A.x - L * 0.3), sy0 = y0 - L * 0.1, kc = o.knit || '#c8902c';   // her sleeve from under the blanket to the hand
      ctx.strokeStyle = col(mix(kc, '#06080e', 0.35)); ctx.lineCap = 'round'; ctx.lineWidth = 64 * s; ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.quadraticCurveTo((sx0 + hx2) / 2 + 30 * s, sy0 + 40 * s, hx2 + 40 * s, hy2 + 40 * s); ctx.stroke();
      ctx.strokeStyle = col(mix(kc, Lt.key, 0.2), 0.45); ctx.lineWidth = 16 * s; ctx.beginPath(); ctx.moveTo(sx0, sy0 - 22 * s); ctx.quadraticCurveTo((sx0 + hx2) / 2 + 30 * s, sy0 + 18 * s, hx2 + 40 * s, hy2 + 18 * s); ctx.stroke();
      cvHand2(ctx, hx2, hy2, s * 1.0, 1.7 - 0.4 * r, -1, P.skin, Lt, { poseA: 'drape', poseB: 'clasp', k: 0.2 + 0.5 * r, roll: 0.3 }); }
}
// the gunman, lit from the gap: the blue on the edge that faces the door, pulsing with the beacon
function sAGunman(ctx, C, X, Z, t, o = {}) {
    const b = sABeam(t, 0.1).b;
    return ssGunmanFig(ctx, C, X, Z, { x: 0.8, key: '#8aa0e8', amb: '#05070d', rim: '#b0c8ff', rimK: (o.rimK ?? 2.8) * (0.55 + 0.45 * b), k: 0.28 }, t, Object.assign({ P: SS.gunmanBare }, o));
}
