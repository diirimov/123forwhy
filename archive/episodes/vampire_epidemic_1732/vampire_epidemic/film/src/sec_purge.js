// ============================================================================
// THE PURGE (bars 22-28, 39.40-50.15 s): the Gravediggers' Dance
//  39.40  the stake is driven in, in silhouette against the fire: one blow on the impact, three on the shovel hits
//  41.19  Jelena shields Ana; they flinch on each blow off-screen
//  42.99  a spade is raised high against the moon... it falls (cut on the swing)
//  43.88  the pyre of shrouded bodies; a torch is hurled onto it (44.55)
//  44.78  the fire erupts; faces lit orange, flares on the hits
//  46.57  smoke rolls past the bell tower as the bell tolls
//  47.46  night river: the ashes are tipped from a sack into the black water
// ============================================================================
'use strict';
const SKY_FIRE = { red: 1, top: '#100204', mid: '#4a0c0c', bot: '#a8301a' };
// hammer arm: raised in the anticipation, slammed down on each hit
function hammerPose(t, hits) { const sw = accentList(hits, t, { antic: 0.16, decay: 0.1, dip: 1.0, wob: 0 }); return { up: clamp(-sw), down: clamp(sw) }; }
function bloodSpray(ctx, t, hits, x, y, k = 1) {
    hits.forEach((h, j) => { const d = t - h; if (d < 0 || d > 0.6) return;
        for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (hash(i * 3.1 + j) - 0.5) * 2.2, v = (300 + hash(i * 7.7 + j) * 600) * k;
            const px = x + Math.cos(a) * v * d, py = y + Math.sin(a) * v * d + 900 * d * d, r = (3 + hash(i) * 6) * (1 - d / 0.6);
            ctx.fillStyle = `rgba(${hash(i * 2) < 0.5 ? '20,0,2' : '120,6,10'},${0.9 * (1 - d / 0.6)})`; ellipse(ctx, px, py, r, r); ctx.fill(); } });
}
// ---- S28 the stake is driven in (39.403 - 41.194)
shot(B(22), B(23), (ctx, lt, t) => {
    const hits = [39.403, 40.30, 40.64, 40.97], hp = hammerPose(t, hits), hk = pulseAt(hits, t, 0.1);
    const cam = musicCam({ x: 0, y: 0, z: 1.03 + lt * 0.05 + hk * 0.04 }, t, { shake: 20, idle: 3 });
    const sh = shake(t, hk * 26, 12, 13);
    scene(ctx, { x: cam.x + sh.x, y: cam.y + sh.y, z: cam.z, r: cam.r }, [
        [0.2, () => { vSky(ctx, t, Object.assign({}, SKY_FIRE, { moon: { x: 700, y: 640, r: 380 }, clouds: [[3, 200, 300, 0.9, 18, 0.85], [8, 900, 1100, 0.8, -12, 0.8]] })); bats(ctx, t, { mode: 'stream', n: 14, y: 500, spread: 300, seed: 101, s: 0.7 }); }],
        [0.45, () => { hills(ctx, 1250, 41, '#1e0408', { amp: 40, trees: 26 }); church(ctx, 180, 1300, 0.45, t, { red: 1, col: '#0c0206', rim: RIM_RED, lit: 0.6 }); glow(ctx, 900, 1300, 700, '#ff5a1a', 0.35 * flick(t, 3)); fogLayer(ctx, t, 1280, 220, '#7a2a20', 0.5, 20, 11, 1.4); }],
        [1.0, () => {
            ctx.fillStyle = '#080103'; ctx.beginPath(); ctx.moveTo(-300, 1700); ctx.quadraticCurveTo(540, 1640, 1400, 1700); ctx.lineTo(1400, 2600); ctx.lineTo(-300, 2600); ctx.fill();
            // the open coffin on the ground (side view), lid flung back
            coffin(ctx, 560, 1860, 760, 170, t, { lid: 1 }); glow(ctx, 560, 1760, 500, '#ff5a2a', 0.25 * flick(t, 4));
            // the man holding the stake (kneeling) and the man with the mallet, both black against the sky
            fig(ctx, crowd(8, 300)[1], tt => { const p = scared(tt, per(301), { x: 380, y: 1900, s: 1.45, expr: 'resolve', light: BLOOD, lookAt: 0.3, shake: 0.4, hitK: 'shovel',
                pose: { kneel: 1, yaw: 0.4, pitch: 0.35, lean: 0.25, armL: arm(110, 170, -1), armR: arm(140, 120, 1), handL: { ...H_GRIP, prop: 'stake' }, handR: H_GRIP } }); p.sil = '#060102'; p.stakeRot = 0; return p; }, t);
            fig(ctx, VC.milos, tt => { const q = hammerPose(tt, hits); const p = scared(tt, per(302), { x: 820, y: 1960, s: 1.55, expr: 'anger', light: BLOOD, lookAt: -0.4, shake: 0.3,
                pose: { yaw: -0.45, pitch: 0.15 + q.down * 0.2, lean: -0.1 + q.down * 0.25, armR: arm(lerp(-60, -200, q.down) + q.up * 30, lerp(-330, 40, q.down) - q.up * 120, 1), handR: { ...H_GRIP, prop: 'hammer', rot: lerp(-2.4, -0.2, q.down) - q.up * 0.5 },
                    armL: arm(lerp(-50, -180, q.down), lerp(-310, 50, q.down) - q.up * 110, -1), handL: H_GRIP } }); p.sil = '#060102'; return p; }, t);
            bloodSpray(ctx, t, hits, 540, 1720, 1.2);
            // a spark of impact light at the stake head
            glow(ctx, 540, 1640, 300, '#ffb070', 0.6 * hk);
        }],
        [1.35, () => grassFG(ctx, 1990, t, 31, '#020001', 120)],
    ]);
    emberRise(ctx, t, 40, 0.7, 31, [0, 900, W, 1000]);
    if (hk > 0.2) flash(ctx, hk * 0.25, '255,120,90');
}, { flash: 0.6, flashCol: '255,190,170', post: { grade: 'rgba(130,20,10,0.24)' } });

// ---- S29 Jelena shields Ana; they flinch on the blows (41.194 - 42.985)
shot(B(23), B(24), (ctx, lt, t) => {
    const hits = [42.09, 42.43, 42.76], hk = pulseAt(hits, t, 0.12);
    const cam = musicCam({ x: 0, y: 0, z: 1.02 + lt * 0.06 }, t, { shake: 10 });
    const L = { x: 0.6, warm: '#ffa060', rim: '#ff8a50', k: 1.1 + hk * 0.4, cool: '#140306' };
    scene(ctx, cam, [
        [0.25, () => { vSky(ctx, t, Object.assign({}, SKY_FIRE, { moon: { x: 220, y: 420, r: 230 }, clouds: [[4, 700, 500, 0.9, 14, 0.85]] })); }],
        [0.5, () => { hills(ctx, 1150, 44, '#1a0408', { amp: 30, trees: 24 }); fogLayer(ctx, t, 1150, 240, '#7a3020', 0.5, 20, 6, 1.3);
            // the crowd watching the purge, black against the firelight, one torch raised
            const C = crowd(10, 320); [[80, 1480, 0.55], [230, 1470, 0.52], [860, 1460, 0.52], [1000, 1480, 0.55]].forEach(([x, y, s], i) =>
                fig(ctx, C[i], tt => { const p = scared(tt, per(310 + i), { x, y, s, expr: 'dread', light: L, lookAt: 0.6, shake: 0.4, hitK: 'shovel', pose: Object.assign({ yaw: 0.5 }, i === 2 ? ARMS.torchUp(1) : {}) }); p.sil = '#0a0204'; return p; }, t));
            glow(ctx, 1080, 1200, 900, '#ff6a1a', (0.3 + hk * 0.4) * flick(t, 7)); }],
        [1.0, () => {
            figs(ctx, t, [
                { ch: VC.jelena, z: 0, pose: tt => scared(tt, per(321), { x: 640, y: 2560, s: 2.0, expr: 'grief', light: L, lookAt: 0.5, shake: 0.8, hitK: 'shovel',
                    pose: { yaw: 0.3, pitch: 0.05, lidL: 0.7, lidR: 0.7, browIn: 1.8, armL: arm(-120, 40, -1), handL: { ...H_OPEN, rot: 0.4 }, armR: arm(-60, 10, 1), handR: H_OPEN, tear: 1 } }) },
                { ch: VC.ana, z: 1, pose: tt => { const h = pulseAt(hits, tt, 0.15); const p = scared(tt, per(322), { x: 400, y: 2600, s: 2.0, expr: 'terror', light: L, lookAt: 0.3, shake: 1.2, hitK: 'shovel',
                    pose: { yaw: 0.45, pitch: 0.12 + h * 0.08, lidL: 0.15 + 0.3 * (1 - h), lidR: 0.15 + 0.3 * (1 - h), mouthOpen: 0.5 + h * 0.5, armL: arm(-70, -190, -1), armR: arm(70, -190, 1), handL: { ...H_OPEN, rot: 2.2 }, handR: { ...H_OPEN, rot: -2.2 }, tear: 1 } }); p.bob -= h * 20; return p; } },
            ]);
            // flashes of the off-screen fire on each blow
            glow(ctx, W + 100, 900, 1100, '#ffb070', 0.35 * hk, 'screen');
        }],
    ]);
    ashFall(ctx, t, 30, 0.35, 23, '255,150,120');
}, { flash: 0.25, post: { grade: 'rgba(120,30,20,0.22)' } });

// ---- S30a the spade is raised against the moon... and falls (42.985 - 43.880)
shot(B(24), 43.88, (ctx, lt, t) => {
    const lift = easeOut(span(lt, 0, 0.55), 2), fall = easeIn(span(t, 43.76, 43.88), 2);
    const cam = musicCam({ x: 0, y: 0, z: 1.0 + lt * 0.15 }, t, { shake: 8 });
    scene(ctx, cam, [
        [0.15, () => { vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 540, y: 760, r: 480 }, clouds: [[5, 160, 1260, 1.0, 12, 0.9], [2, 900, 260, 0.8, -10, 0.7]] })); bats(ctx, t, { x: 540, y: 760, r: 560, n: 18, s: 0.7, seed: 111 }); }],
        [1.0, () => {
            ctx.fillStyle = '#060103'; ctx.beginPath(); ctx.moveTo(-300, 1820); ctx.quadraticCurveTo(540, 1660, 1400, 1820); ctx.lineTo(1400, 2600); ctx.lineTo(-300, 2600); ctx.fill();
            fig(ctx, crowd(8, 300)[4], tt => { const p = scared(tt, per(331), { x: 540, y: 1830, s: 1.4, expr: 'anger', light: BLOOD, lookAt: 0, shake: 0.3,
                pose: { yaw: 0.05, pitch: -0.2 + fall * 0.5, lean: fall * 0.35, armL: arm(-40, lerp(-100, -480, lift) + fall * 520, -1), armR: arm(40, lerp(-90, -470, lift) + fall * 520, 1), handL: H_GRIP, handR: { ...H_GRIP, prop: 'shovel', rot: lerp(-1.57, -1.57, lift) + fall * 3 } } }); p.sil = '#050102'; p.shovelRot = 0; return p; }, t);
            // watchers at the edges, black
            [[90, 2050, 1.3, 0.4], [990, 2060, 1.3, -0.4]].forEach(([x, y, s, yw], i) => fig(ctx, crowd(8, 340)[i], tt => { const p = scared(tt, per(335 + i), { x, y, s, expr: 'dread', light: BLOOD, lookAt: yw, shake: 0.5, pose: Object.assign({ yaw: yw }, i ? ARMS.torchUp(-1) : ARMS.cross()) }); p.sil = '#040001'; return p; }, t));
        }],
    ]);
    if (fall > 0.6) { ctx.fillStyle = `rgba(0,0,0,${(fall - 0.6) / 0.4})`; ctx.fillRect(0, 0, W, H); }
}, { flash: 0.2, post: { grade: 'rgba(130,10,20,0.28)' } });

// ---- S30b the pyre; a torch is hurled onto it (43.880 - 44.776)
const TORCH_THROW = 44.33, TORCH_LAND = 44.62;
function pyreSet(ctx, t, k, o = {}) {
    [[150, 1600, 0.62, 0], [330, 1560, 0.58, 1], [760, 1560, 0.58, 2], [940, 1600, 0.62, 3]].forEach(([x, y, s, i]) =>
        fig(ctx, crowd(10, 360)[i], tt => scared(tt, per(340 + i), { x, y, s, expr: k > 0.3 ? 'shock' : 'dread', light: { x: (540 - x) / 500, warm: '#ffa050', rim: '#ffb070', k: 0.8 + k * 0.6, cool: '#140306' }, lookAt: (540 - x) / 600, shake: 0.5,
            pose: Object.assign({ yaw: (540 - x) / 1200, pitch: -0.1 * k }, k > 0.3 ? ARMS.recoil() : i % 2 ? ARMS.torchUp(x < 540 ? 1 : -1) : {}) }), t));
    pyre(ctx, 600, 1720, o.s || 1.25, t, k, { bodies: [1, 1] });
}
shot(43.88, B(25), (ctx, lt, t) => {
    const cam = musicCam({ x: 0, y: 0, z: 1.0 + lt * 0.05 }, t, { shake: 14 });
    const ign = span(t, TORCH_LAND, TORCH_LAND + 0.4) * 0.45;
    scene(ctx, cam, [
        [0.2, () => vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 860, y: 420, r: 230 }, clouds: [[6, 200, 400, 0.9, 16, 0.85], [1, 700, 900, 0.8, -10, 0.7]] }))],
        [0.5, () => { hills(ctx, 1260, 51, '#1e0408', { amp: 40, trees: 26 }); church(ctx, 900, 1290, 0.38, t, { red: 1, col: '#0c0206', rim: RIM_RED, lit: 0.6 }); fogLayer(ctx, t, 1270, 220, '#7a2a30', 0.5, 20, 4, 1.4); }],
        [1.0, () => {
            dirtGround(ctx, 1500, '#120406', 52, { top: '#3a1418', n: 60, lit: 'rgba(255,140,80,0.1)' });
            pyreSet(ctx, t, ign);
            // the thrower in the foreground, arm whipping forward
            const thr = smooth(span(t, TORCH_THROW - 0.2, TORCH_THROW));
            fig(ctx, VC.milos, tt => scared(tt, per(351), { x: 150, y: 2300, s: 1.15, expr: 'anger', light: TORCHR, lookAt: 0.6, shake: 0.3,
                pose: Object.assign({ yaw: 0.5, lean: thr * 0.15, mouthOpen: 0.6 }, t < TORCH_THROW ? { armR: arm(lerp(-60, 120, thr), lerp(-260, -200, thr), 1), handR: { ...H_GRIP, prop: 'torch2' } } : { armR: arm(240, -120, 1), handR: H_OPEN }) }), t);
            // the flying torch, tumbling end over end
            if (t >= TORCH_THROW && t < TORCH_LAND) { const u = span(t, TORCH_THROW, TORCH_LAND), x = lerp(330, 600, u), y = lerp(1700, 1420, u) - Math.sin(u * Math.PI) * 380;
                ctx.save(); ctx.translate(x, y); ctx.rotate(u * 9); ctx.fillStyle = '#3a2210'; ctx.fillRect(-8, -10, 16, 170); ctx.restore(); fire(ctx, x, y, 50, 140, t, 1, 4); glow(ctx, x, y, 300, '#ff7a2a', 0.5); }
            warmPool(ctx, 540, 1650, 700, t, 2, 0.25 + ign);
        }],
        [1.4, () => grassFG(ctx, 2000, t, 33, '#030102', 110)],
    ]);
}, { flash: 0.7, flashCol: '255,140,110', post: { grade: 'rgba(120,30,10,0.22)' } });

// ---- S31 the fire erupts (44.776 - 46.567)
shot(B(25), B(26), (ctx, lt, t) => {
    const hits = [45.67, 46.02, 46.34], hk = pulseAt(hits, t, 0.14), k = 0.5 + easeOut(span(lt, 0, 0.35), 2) * 0.5 + hk * 0.2;
    const cam = musicCam({ x: 0, y: 40 - lt * 60, z: 1.08 - lt * 0.04 + hk * 0.03 }, t, { shake: 18 });
    const L = { x: 0, warm: '#ffb060', rim: '#ffc080', k: 1.2 + hk * 0.3, cool: '#1a0604' };
    scene(ctx, cam, [
        [0.2, () => vSky(ctx, t, Object.assign({}, SKY_FIRE, { moon: { x: 820, y: 360, r: 200 }, clouds: [[7, 200, 300, 0.9, 20, 0.85]] }))],
        [0.5, () => { hills(ctx, 1300, 61, '#200408', { amp: 30, trees: 26 }); smoke(ctx, 540, 1400, 900, 1300, t, 0.6, '#2a1c20', 3); }],
        [0.8, () => { dirtGround(ctx, 1500, '#180806', 62, { top: '#5a2418', n: 60, lit: 'rgba(255,160,90,0.18)' }); pyre(ctx, 540, 1560, 1.05, t, k, { bodies: [1, 1] }); }],
        [1.0, () => {
            // faces in the foreground lit by the blaze, looking up
            figs(ctx, t, [
                { ch: VC.priest, z: 0, pose: tt => scared(tt, per(361), { x: 840, y: 2300, s: 1.35, expr: 'dread', light: { ...L, x: -0.5 }, lookAt: -0.4, shake: 0.4, pose: Object.assign({ yaw: -0.3, pitch: -0.15 }, ARMS.cross()) }) },
                { ch: VC.baba, z: 0, pose: tt => scared(tt, per(362), { x: 560, y: 2240, s: 1.15, expr: 'grief', light: L, lookAt: 0, shake: 0.6, pose: Object.assign({ yaw: 0.05, pitch: -0.15 }, ARMS.mouthCover()) }) },
                { ch: VC.milos, z: 1, pose: tt => scared(tt, per(363), { x: 220, y: 2420, s: 1.55, expr: 'resolve', light: { ...L, x: 0.5 }, lookAt: 0.4, shake: 0.4, pose: { yaw: 0.35, pitch: -0.15 } }) },
            ]);
        }],
    ]);
    emberRise(ctx, t, 90, 1.0, 41, [0, 300, W, 1500]);
    leak(ctx, 540, 1200, 900, '#ff7a2a', 0.2 + hk * 0.25);
}, { flash: 0.8, flashCol: '255,200,120', post: { grade: 'rgba(140,50,10,0.22)' } });

// ---- S32 smoke past the bell tower, the bell tolls (46.567 - 47.462)
shot(B(26), BT(26, 2), (ctx, lt, t) => {
    const sw = Math.sin((t - B(26)) / (BM.beat * 2) * Math.PI) * 0.4;
    const cam = musicCam({ x: 0, y: lerp(60, -60, lt / 0.9), z: 1.05 }, t, { shake: 16 });
    scene(ctx, cam, [
        [0.2, () => vSky(ctx, t, Object.assign({}, SKY_FIRE, { moon: { x: 300, y: 520, r: 300 }, clouds: [[3, 800, 300, 0.9, 12, 0.85]] }))],
        [0.6, () => { church(ctx, 600, 2000, 1.35, t, { red: 1, col: '#0a0206', rim: 'rgba(255,140,80,0.65)', lit: 1, bell: sw, bellLight: 0.6 }); }],
        [0.8, () => { smoke(ctx, 300, 1000, 1200, 1600, t, 0.9, '#2a1c20', 5); smoke(ctx, 900, 1300, 900, 1400, t + 2, 0.7, '#2a1c20', 9); glow(ctx, 540, 2100, 1100, '#ff5a1a', 0.4 * flick(t, 2)); }],
        [1.0, () => { bats(ctx, t, { mode: 'burst', x: 600, y: 700, te: B(26), n: 26, seed: 121, s: 1.0 }); }],
    ]);
    ashFall(ctx, t, 90, 0.6, 41, '220,210,210');
    emberRise(ctx, t, 30, 0.7, 51, [0, 1000, W, 900]);
}, { flash: 0.5, post: { grade: 'rgba(120,30,20,0.22)' } });

// ---- S33 the ashes are thrown into the river (47.462 - 50.149)
function river(ctx, t, y, o = {}) {
    const g = ctx.createLinearGradient(0, y, 0, y + 1400); g.addColorStop(0, '#4a1016'); g.addColorStop(0.5, '#1a0508'); g.addColorStop(1, '#060103'); ctx.fillStyle = g; ctx.fillRect(-400, y, W + 800, 1600);
    // the red moon broken into ripples on the water
    for (let i = 0; i < 40; i++) { const yy = y + 20 + i * i * 0.9, w = (60 + i * 9) * (0.7 + 0.3 * Math.sin(t * 2 + i)), a = 0.85 * (1 - i / 40);
        ctx.fillStyle = `rgba(255,${80 + i},${60},${a})`; ctx.fillRect((o.mx ?? 540) - w / 2 + Math.sin(t * 1.7 + i * 1.3) * 30, yy, w, 3 + i * 0.12); }
    ctx.strokeStyle = 'rgba(255,140,120,0.12)'; ctx.lineWidth = 2; for (let i = 0; i < 30; i++) { const yy = y + 30 + hash(i) * 1200, x = ((hash(i * 3) * 1600 + t * 40) % 1600) - 260; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + 60 + hash(i * 5) * 120, yy); ctx.stroke(); }
}
function ashStream(ctx, t, t0, x, y, k = 1, seed = 1) {
    for (let i = 0; i < 160; i++) { const life = 1.6 + hash(i + seed) * 1.4, born = t0 + hash(i * 3.3 + seed) * 1.6, a = t - born; if (a < 0 || a > life) continue;
        const u = a / life, px = x + (hash(i * 5.1) - 0.3) * 140 * u + a * 90 + Math.sin(a * 3 + i) * 30 * u, py = y + a * (180 + hash(i * 2.7) * 260) - a * a * 40;
        ctx.fillStyle = `rgba(${200 + hash(i) * 40},${195 + hash(i) * 30},${190},${0.75 * k * (1 - u)})`; const s = 2 + hash(i * 9) * 5; ctx.fillRect(px, py, s, s * 0.7); }
    ctx.save(); ctx.globalAlpha = 0.35 * k; ctx.drawImage(fogSprite(), x - 60, y + 60, 520, 360); ctx.restore();
}
shot(BT(26, 2), 48.81, (ctx, lt, t) => {
    const cam = musicCam({ x: lt * 30, y: 0, z: 1.02 + lt * 0.05 }, t, { shake: 8 });
    scene(ctx, cam, [
        [0.2, () => vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 540, y: 520, r: 260 }, clouds: [[2, 200, 360, 0.9, 12, 0.85], [6, 900, 800, 0.7, -8, 0.7]] }))],
        [0.4, () => { hills(ctx, 1040, 71, '#1a0408', { amp: 30, trees: 30 }); villageRow(ctx, t, 1060, 0.35, 72, { plaster: '#2a1a24', dark: '#100810', rim: RIM_RED, xs: [80, 300, 520, 760, 980] }); smoke(ctx, 760, 700, 400, 500, t, 0.5, '#2a1c20', 7); }],
        [0.7, () => { river(ctx, t, 1100, { mx: 540 }); fogLayer(ctx, t, 1100, 200, '#6a2a30', 0.45, 24, 7, 1.0); }],
        [1.0, () => {
            // the bank: two villagers tip a sack of ash into the water
            ctx.fillStyle = '#080204'; ctx.beginPath(); ctx.moveTo(-300, 1560); ctx.quadraticCurveTo(300, 1520, 700, 1700); ctx.lineTo(760, 2600); ctx.lineTo(-300, 2600); ctx.fill();
            ctx.strokeStyle = 'rgba(255,120,90,0.4)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-300, 1560); ctx.quadraticCurveTo(300, 1520, 700, 1700); ctx.stroke();
            fig(ctx, VC.baba, tt => scared(tt, per(371), { x: 200, y: 2000, s: 0.95, expr: 'grief', light: BLOOD, lookAt: 0.6, shake: 0.4, pose: Object.assign({ yaw: 0.45, pitch: 0.2 }, ARMS.cross()) }), t);
            fig(ctx, VC.milos, tt => scared(tt, per(372), { x: 470, y: 2080, s: 1.1, expr: 'resolve', light: BLOOD, lookAt: 0.6, shake: 0.3, pose: { yaw: 0.5, pitch: 0.25, lean: 0.15, armL: arm(160, -60, -1), armR: arm(220, -20, 1), handL: H_GRIP, handR: H_GRIP } }), t);
            // the sack in his hands, ash pouring out
            ctx.save(); ctx.translate(700, 1430); ctx.rotate(0.9); ctx.fillStyle = '#8a7a5a'; ctx.beginPath(); ctx.ellipse(0, 0, 90, 60, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
            ashStream(ctx, t, BT(26, 2), 760, 1460, 1, 3);
        }],
    ]);
    ashFall(ctx, t, 40, 0.4, 61, '220,210,210');
}, { flash: 0.3, post: { grade: 'rgba(90,20,40,0.22)' } });
shot(48.81, B(28), (ctx, lt, t) => {
    const cam = musicCam({ x: 0, y: lt * 60, z: 1.06 + lt * 0.08 }, t, { shake: 8 });
    scene(ctx, cam, [
        [0.6, () => { ctx.fillStyle = '#060103'; ctx.fillRect(-300, -300, W + 600, H + 600); river(ctx, t, 200, { mx: 600 }); glow(ctx, 600, 700, 700, '#ff3a2a', 0.25); }],
        [1.0, () => {
            // the ash settles on the black water, swirling away downstream
            for (let i = 0; i < 260; i++) { const a = hash(i * 1.7) * TAU + t * (0.3 + hash(i) * 0.4), r = 40 + hash(i * 3.1) * 500 + (t - 48.81) * 60, x = 560 + Math.cos(a) * r * 1.3 + (t - 48.81) * 160, y = 1100 + Math.sin(a) * r * 0.35;
                ctx.fillStyle = `rgba(205,200,195,${0.5 * (1 - hash(i * 5) * 0.6)})`; ctx.fillRect(x, y, 3 + hash(i * 7) * 4, 2); }
            ashStream(ctx, t, 48.81 - 0.8, 400, 200, 1, 9);
            // a wooden crucifix floats past on the current
            ctx.save(); ctx.translate(-100 + (t - 48.81) * 420, 1300 + Math.sin(t * 2) * 10); ctx.rotate(1.4 + Math.sin(t) * 0.05); ctx.fillStyle = '#3a2210'; ctx.fillRect(-12, -150, 24, 300); ctx.fillRect(-80, -80, 160, 22); ctx.strokeStyle = 'rgba(255,120,90,0.5)'; ctx.lineWidth = 3; ctx.strokeRect(-12, -150, 24, 300); ctx.restore();
            // the villagers' torchlit reflections at the top edge
            for (let i = 0; i < 3; i++) glow(ctx, 200 + i * 340, 260, 200, '#ff8a3a', 0.25 * flick(t, i));
            bats(ctx, t, { mode: 'stream', n: 10, y: 600, spread: 300, seed: 131, s: 0.9 });
        }],
    ]);
    vignette(ctx, 0.7);
}, { flash: 0.15, post: { grade: 'rgba(80,20,40,0.24)' } });
