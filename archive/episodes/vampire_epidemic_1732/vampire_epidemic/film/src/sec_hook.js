// ============================================================================
// HOOK (bar 0, 0-1.79 s) and LAST CALL (bars 35-36, 62.69-65.33 s)
//   0.000  impact + coffin slam: a fresh grave bursts open under a blood-red moon, villagers recoil
//   0.672  hook note 3: terrified torchlit faces, torches shaking
//   1.343  hook note 5: the pale hand claws out of the soil against the moon
//   62.69  the last call returns to the same grave: the soil trembles on every hook note
//   64.48  final slam: cracks race across the mound -> the film loops straight into the burst at 0.00
// ============================================================================
'use strict';
// the shared graveyard tableau (used by the opening and the loop ending)
function graveTableau(ctx, lt, t, o = {}) {
    const te = o.burst ?? 1e9, cam = musicCam(o.cam || { x: 0, y: 0, z: 1 }, t, { shake: 34, punch: 0.08 });
    const tremble = o.tremble || 0;
    scene(ctx, cam, [
        [0.15, () => vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 560, y: 600, r: 330 }, clouds: [[1, 160, 1040, 1.1, 14, 0.95], [2, 1060, 260, 0.9, -10, 0.85], [5, 300, 140, 0.7, 6, 0.6]] }))],
        [0.3, () => { bats(ctx, t, { x: 560, y: 560, r: 420, n: 16, s: 0.7, seed: 3 }); hills(ctx, 1210, 3, '#2a0610', { amp: 50, trees: 26 }); forest(ctx, 1240, -300, 1400, 50, 130, '#1c040a', 5, t); church(ctx, 210, 1300, 0.32, t, { red: 1, col: '#12030a', rim: RIM_RED, lit: 0.6, bell: Math.sin(t * 4) * 0.25 }); }],
        [0.5, () => { fogLayer(ctx, t, 1290, 220, '#7a2a36', 0.55, 24, 3, 1.4); graveRows(ctx, t, 1340, 0.55, 8, { rim: RIM_RED, col: '#14040a', n: 10, x0: -260, dx: 170 }); }],
        [0.75, () => { dirtGround(ctx, 1420, '#0c0406', 6, { top: '#2a0e12', lit: 'rgba(255,120,90,0.08)' }); graveRows(ctx, t, 1470, 0.85, 12, { rim: RIM_RED, col: '#0a0206', n: 7, x0: -300, dx: 290 });
            gnarledTree(ctx, 1010, 1470, 0.9, 4, t, '#0a0206'); fogLayer(ctx, t, 1440, 200, '#5a1a26', 0.5, 30, 7, 1.2); }],
        [1, () => {
            // the fresh grave: mound, leaning cross, burst, hand
            const gx = 540, gy = 1640, jit = tremble * fbm(t * 40, 2) * 6;
            ctx.save(); ctx.translate(jit, 0);
            graveCross(ctx, gx + 10, gy - 40, 1.2, -0.12 - (t > te ? easeOut(span(t, te, te + 0.3)) * 0.35 : 0) + tremble * fbm(t * 30, 5) * 0.03, '#0a0206', { rim: RIM_RED, wreath: true });
            if (t < te + 0.02) mound(ctx, gx, gy + 90, 560, 110 + tremble * 6, '#140608', { top: '#4a2224' });
            else { // torn open: a dark pit with scattered rims of soil
                ctx.fillStyle = '#050102'; ctx.beginPath(); ctx.ellipse(gx, gy + 100, 230, 46, 0, 0, TAU); ctx.fill();
                mound(ctx, gx - 250, gy + 100, 260, 70, '#140608', { top: '#4a2224' }); mound(ctx, gx + 250, gy + 104, 280, 76, '#140608', { top: '#4a2224' }); }
            if (o.cracks) { ctx.strokeStyle = `rgba(255,90,60,${0.7 * o.cracks})`; ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { const a = -Math.PI + i / 8 * Math.PI, L = 60 + o.cracks * (120 + hash(i) * 160);
                ctx.beginPath(); ctx.moveTo(gx, gy + 60); let x = gx, y = gy + 60; for (let k = 0; k < 5; k++) { x += Math.cos(a + (hash(i * 9 + k) - 0.5)) * L / 5; y += Math.sin(a + (hash(i * 9 + k) - 0.5)) * L / 5 * 0.4; ctx.lineTo(x, y); } ctx.stroke(); }
                glow(ctx, gx, gy + 60, 200 * o.cracks, '#ff3a1a', 0.35 * o.cracks); }
            if (t >= te) { graveHand(ctx, gx + 20, gy + 110, 1.25, t, span(t, te + 0.05, te + 0.55), { grab: 0.3 + 0.6 * span(t, te + 0.3, te + 0.7) }); dirtBurst(ctx, t, te, gx, gy + 80, 1.1, 4, 120); }
            ctx.restore();
        }],
        [1.35, () => {   // foreground villagers framing the grave, recoiling on the burst
            const rec = t >= te ? easeOut(span(t, te, te + 0.25)) : 0;
            figs(ctx, t, [
                { ch: VC.milos, z: 1, pose: tt => scared(tt, per(11), { x: 170 - rec * 40, y: 2250, s: 1.6, expr: rec > 0.2 ? 'terror' : 'dread', light: TORCHR, lookAt: 0.6, shake: 0.9,
                    pose: Object.assign({ yaw: 0.45, lean: -0.08 * rec }, ARMS.torchUp(1), { armL: arm(-60, -40, -1), handL: H_FIST }) }) },
                { ch: VC.baba, z: 1, pose: tt => scared(tt, per(12), { x: 920 + rec * 40, y: 2230, s: 1.6, expr: rec > 0.2 ? 'terror' : 'dread', light: TORCH, lookAt: -0.6, flip: false, shake: 0.9,
                    pose: Object.assign({ yaw: -0.45, lean: 0.08 * rec }, ARMS.mouthCover()) }) },
            ]);
            warmPool(ctx, 160, 1880, 500, t, 1, 0.35); warmPool(ctx, 940, 1880, 500, t, 2, 0.3);
        }],
    ]);
}
// ---- S01: the grave bursts (0.000 - 0.672)
shot(0, 0.672, (ctx, lt, t) => {
    graveTableau(ctx, lt, t, { burst: 0, cam: { x: 0, y: 40 - lt * 60, z: 1.06 - lt * 0.05 } });
}, { flash: 0.6, flashCol: '255,200,190', post: { grade: 'rgba(120,10,20,0.25)' } });
// ---- S02: torchlit faces, shaking (0.672 - 1.343)
function torchFaces(ctx, lt, t, o = {}) {
    const cam = musicCam({ x: 0, y: 0, z: 1.0 + lt * 0.06 }, t, { shake: 16 });
    scene(ctx, cam, [
        [0.2, () => { vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 820, y: 360, r: 260 }, clouds: [[2, 200, 600, 1.0, 20, 0.9]] })); bats(ctx, t, { mode: 'stream', n: 10, y: 380, spread: 300, seed: 6, s: 0.8 }); }],
        [0.5, () => { hills(ctx, 1300, 9, '#22040c', { amp: 40, trees: 30 }); graveRows(ctx, t, 1330, 0.5, 4, { rim: RIM_RED, col: '#14040a', n: 9 }); fogLayer(ctx, t, 1300, 300, '#6a2030', 0.5, 30, 2, 1.3); }],
        [1, () => {
            figs(ctx, t, [
                { ch: crowd(6, 40)[2], z: 0, pose: tt => scared(tt, per(21), { x: 250, y: 2950, s: 2.0, expr: 'terror', light: TORCHR, lookAt: 0.2, shake: 1.2, pose: Object.assign({ yaw: 0.2 }, ARMS.torchUp(1)) }) },
                { ch: crowd(6, 40)[1], z: 0, pose: tt => scared(tt, per(22), { x: 860, y: 2950, s: 2.0, expr: 'shock', light: TORCH, lookAt: -0.2, shake: 1.2, pose: Object.assign({ yaw: -0.25 }, ARMS.torchUp(-1)) }) },
                { ch: VC.jelena, z: 1, pose: tt => scared(tt, per(23), { x: 560, y: 3150, s: 2.55, expr: 'terror', light: TORCH, lookAt: 0, shake: 1.4, pose: Object.assign({ yaw: 0.05, pitch: -0.1 }, ARMS.mouthCover()) }) },
            ]);
        }],
    ]);
    leak(ctx, 0, 1500, 700, '#ff7a2a', 0.25 * flick(t, 3)); leak(ctx, W, 1400, 600, '#ff7a2a', 0.22 * flick(t, 5));
    emberRise(ctx, t, 40, 0.7, 7, [0, 900, W, 1100]);
}
shot(0.672, 1.343, (ctx, lt, t) => torchFaces(ctx, lt, t), { flash: 0.35, post: { grade: 'rgba(120,30,10,0.22)' } });
// ---- S03: the hand against the moon, low angle (1.343 - 1.791)
shot(1.343, B(1), (ctx, lt, t) => {
    const cam = musicCam({ x: 0, y: 0, z: 1.0 + lt * 0.18 }, t, { shake: 20 });
    scene(ctx, cam, [
        [0.2, () => vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 540, y: 700, r: 460 }, clouds: [[3, 900, 1200, 1.0, -30, 0.9], [1, 100, 260, 0.8, 30, 0.7]] }))],
        [0.6, () => { graveCross(ctx, 180, 1500, 1.6, 0.15, '#0a0206', { rim: RIM_RED }); graveCross(ctx, 930, 1450, 1.3, -0.2, '#0a0206', { rim: RIM_RED }); bats(ctx, t, { mode: 'burst', x: 540, y: 900, te: 1.343, n: 18, seed: 9, s: 1.1 }); }],
        [1, () => { graveHand(ctx, 540, 2050, 1.7, t, 0.45 + lt * 1.1, { grab: 0.2 + lt * 1.6, shake: 0.5 }); crumbs(ctx, t, [380, 900, 320, 900], 40, 3); }],
        [1.3, () => { dirtGround(ctx, 1760, '#050102', 2, { top: '#1c0608', n: 60, tufts: 30 }); grassFG(ctx, 1900, t, 4, '#030102', 160); }],
    ]);
    dirtBurst(ctx, t, 1.343, 540, 1700, 1.4, 11, 70);
}, { flash: 0.3, post: { grade: 'rgba(120,10,20,0.25)' } });

// ---- S40: LAST CALL - back at the same grave, the soil heaves on each hook note (62.687 - 64.478)
shot(B(35), B(36), (ctx, lt, t) => {
    const hk = pulse(EVT('hook'), t, 0.12);
    graveTableau(ctx, lt, t, { tremble: 0.6 + hk * 2, cam: { x: 0, y: 140 - lt * 50, z: 1.12 + lt * 0.03 }, cracks: 0.15 + 0.3 * span(lt, 0, 1.79) + hk * 0.3 });
}, { flash: 0.5, post: { grade: 'rgba(120,10,20,0.25)' } });
// ---- S41: final slam - the cracks race across the mound, the cross snaps upright... and the film loops into the burst (64.478 - end)
shot(B(36), BM.duration + 1, (ctx, lt, t) => {
    const k = easeOut(span(lt, 0, 0.5), 2);
    graveTableau(ctx, lt, t, { tremble: 2.2 - lt, cam: { x: 0, y: 60 - lt * 30, z: 1.08 - 0.02 * lt }, cracks: 0.5 + 0.5 * k });
}, { flash: 0.8, flashCol: '255,210,200', post: { grade: 'rgba(120,10,20,0.28)' } });
