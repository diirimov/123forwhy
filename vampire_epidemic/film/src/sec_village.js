// ============================================================================
// SETUP (bars 1-7, 1.79-12.54 s): narration space
//   1.79  crane down from the red moon onto the village: church, bell tower, smoking chimneys, a lantern walker
//   4.48  a night burial: the priest, the widow, the old woman; candles in the wind
//   6.71  FREEZE (creak): the fresh grave holds still... a red crack opens in the soil
//   7.15  the dead man walks the village street
//   8.96  baba Milica sees him through her window, crosses herself, the shutters slam (bats)
//  10.75  a family hides by the icon lamp; a shadow rises at the window, eyes ignite, the candle dies
// ============================================================================
'use strict';
const SKY_VILLAGE = { red: 1, top: '#05030c', mid: '#21101e', bot: '#5a1c22' };
// ---- S04 establishing crane (1.791 - 4.478)
shot(B(1), BT(2, 2), (ctx, lt, t, dur) => {
    const u = easeInOut(span(lt, 0, 1.9), 3);
    const cam = musicCam({ x: 0, y: lerp(-620, 120, u), z: lerp(1.15, 1.12, u) }, t, { shake: 8 });
    scene(ctx, cam, [
        [0.25, () => vSky(ctx, t, Object.assign({}, SKY_VILLAGE, { moon: { x: 700, y: -160, r: 300 }, clouds: [[1, -100, 200, 1.0, 16, 0.9], [2, 1000, -650, 0.9, -12, 0.85], [5, 400, 700, 0.8, 10, 0.75], [3, 900, 500, 0.7, -8, 0.6]] }))],
        [0.45, () => { bats(ctx, t, { x: 300, y: 600, r: 260, n: 12, s: 0.55, seed: 4 }); hills(ctx, 1180, 3, '#1c0a16', { amp: 70, trees: 24 }); forest(ctx, 1210, -500, 1600, 50, 120, '#14060e', 3, t); }],
        [0.7, () => { church(ctx, 600, 1420, 0.78, t, { red: 1, col: '#0c050c', rim: RIM_RED, lit: 0.9, bell: Math.sin(t * 2.4) * 0.12 }); fogLayer(ctx, t, 1400, 200, '#5a2a3a', 0.5, 18, 5, 1.4); }],
        [1.0, () => {
            villageRow(ctx, t, 1600, 0.85, 7, { plaster: '#3c2a3c', dark: '#160a14', roof: '#1a1210', rim: RIM_RED, xs: [-380, -20, 340, 700, 1060, 1420] });
            dirtGround(ctx, 1600, '#08040a', 9, { top: '#1e1018', n: 90, tufts: 30 });
            // a villager with a lantern hurries home along the street
            const X = tt => -120 + (tt - B(1)) * 260;
            fig(ctx, villager(301), tt => walker(tt, per(31), { X, y: 1790, s: 0.42, step: BM.beat, light: NIGHT, pose: { armR: arm(60, 60, 1), handR: { ...H_GRIP, prop: 'lantern' }, yaw: 0.5, browIn: 0.6 } }), t);
            fogLayer(ctx, t, 1700, 200, '#4a2030', 0.45, 26, 8, 1.2);
        }],
        [1.4, () => { fence(ctx, -100, 1200, 1930, 120, 6, '#050205'); grassFG(ctx, 1960, t, 7, '#040204', 110); }],
    ]);
}, { post: { grade: 'rgba(80,20,60,0.22)' } });
// ---- S05 the night burial (4.478 - 6.712); freeze holds it and a crack glows in the soil
function burial(ctx, lt, t) {
    const cam = musicCam({ x: 40 - lt * 30, y: 0, z: 1.0 + lt * 0.035 }, t, { shake: 10 });
    scene(ctx, cam, [
        [0.25, () => vSky(ctx, t, Object.assign({}, SKY_VILLAGE, { moon: { x: 230, y: 380, r: 200 }, clouds: [[2, 700, 300, 0.8, -14, 0.85], [6, 100, 640, 0.7, 10, 0.7]] }))],
        [0.5, () => { hills(ctx, 1000, 5, '#1a0812', { amp: 40, trees: 28 }); church(ctx, 880, 1080, 0.42, t, { red: 1, col: '#0e050c', rim: RIM_RED, lit: 0.8 }); graveRows(ctx, t, 1120, 0.5, 21, { rim: RIM_RED, col: '#12060c', n: 10 }); fogLayer(ctx, t, 1100, 220, '#6a3040', 0.5, 20, 4, 1.3); }],
        [0.8, () => { dirtGround(ctx, 1220, '#0a0508', 4, { top: '#24121a', n: 80, tufts: 40 }); gnarledTree(ctx, 70, 1260, 1.0, 9, t, '#0a0408'); }],
        [1.0, () => {
            const turn = smooth(span(t, 5.85, 6.25));   // baba turns her head towards the grave just before the freeze
            figs(ctx, t, [
                { ch: crowd(6, 90)[0], z: 0, pose: tt => scared(tt, per(51), { x: 150, y: 1560, s: 0.78, expr: 'grief', light: CANDLE, lookAt: 0.5, shake: 0.2, pose: Object.assign({ yaw: 0.3 }, { armR: arm(40, -30, 1), handR: { ...H_GRIP, prop: 'candle' } }) }) },
                { ch: crowd(6, 90)[3], z: 0, pose: tt => scared(tt, per(52), { x: 330, y: 1540, s: 0.74, expr: 'grief', light: CANDLE, lookAt: 0.4, shake: 0.2, pose: { yaw: 0.3, armL: arm(-30, -20, -1), handL: { ...H_GRIP, prop: 'candle' } } }) },
                { ch: VC.priest, z: 1, pose: tt => scared(tt, per(53), { x: 520, y: 1640, s: 0.92, expr: 'stern', light: CANDLE, lookAt: 0.3, shake: 0.1, pose: Object.assign({ yaw: 0.25, mouthOpen: 0.25 + 0.2 * Math.sin(tt * 7) }, ARMS.cross()) }) },
                { ch: VC.jelena, z: 2, pose: tt => scared(tt, per(54), { x: 250, y: 1800, s: 1.05, expr: 'grief', light: CANDLE, lookAt: 0.6, shake: 0.3, pose: { yaw: 0.4, armR: arm(46, -40, 1), handR: { ...H_GRIP, prop: 'candle' }, armL: arm(-40, 40, -1), handL: H_REL } }) },
                { ch: VC.baba, z: 3, pose: tt => scared(tt, per(55), { x: 860, y: 1980, s: 1.22, expr: turn > 0.5 ? 'dread' : 'grief', light: CANDLE, lookAt: lerp(-0.2, -0.85, turn), flip: true, shake: 0.4 + turn,
                    pose: { yaw: lerp(0.2, 0.55, turn), armL: arm(-40, -30, -1), handL: { ...H_GRIP, prop: 'candle' }, armR: arm(40, 40, 1) } }) },
            ]);
        }],
        [1.15, () => { // the fresh grave in the foreground: mound, new cross, a spade left standing
            mound(ctx, 620, 1900, 620, 120, '#120608', { top: '#4a2a26' }); graveCross(ctx, 820, 1840, 1.05, 0.06, '#0e0608', { rim: 'rgba(255,170,110,0.6)', wreath: true });
            ctx.save(); ctx.translate(420, 1880); ctx.rotate(-0.25); ctx.fillStyle = '#2a180c'; ctx.fillRect(-7, -300, 14, 300); ctx.fillStyle = '#3a3c42'; ctx.fillRect(-36, -10, 72, 90); ctx.restore();
            warmPool(ctx, 400, 1800, 600, t, 4, 0.3);
        }],
    ]);
    smokeWisp2(ctx, 560, 1560, t, 0.25, 3);   // the priest's censer smoke drifting
}
const S05 = { fn: (ctx, lt, t) => burial(ctx, lt, t) };
shot(BT(2, 2), FRZ0(), S05.fn, { flash: 0.2, post: { grade: 'rgba(90,30,40,0.2)' },
    freezeX: 640, freezeY: 1760,
    freezeFx: (ctx, u) => {   // the crack opens in the soil while the band holds its breath
        const k = easeOut(u, 2), gx = 640, gy = 1830;
        ctx.save(); ctx.strokeStyle = `rgba(255,60,30,${0.9})`; ctx.lineWidth = 4; ctx.shadowColor = '#ff2a10'; ctx.shadowBlur = 20;
        for (let i = 0; i < 6; i++) { const a = -Math.PI + 0.3 + i / 5 * (Math.PI - 0.6); let x = gx, y = gy; ctx.beginPath(); ctx.moveTo(x, y);
            for (let s2 = 0; s2 < 6; s2++) { x += Math.cos(a + (hash(i * 7 + s2) - 0.5) * 1.2) * 40 * k; y += Math.sin(a + (hash(i * 7 + s2) - 0.5) * 1.2) * 14 * k; ctx.lineTo(x, y); } ctx.stroke(); }
        ctx.restore(); glow(ctx, gx, gy, 260 * k, '#ff2a10', 0.45 * k);
    } });
function FRZ0() { return BM.freezes[0][0] + 0.0001; }
// the hold shot during the freeze is the burial itself (main.js holds the last frame before 6.712)
shot(FRZ0(), BM.freezes[0][1], S05.fn);

// ---- S07 the dead man walks the street (7.152 - 8.955)
shot(BM.freezes[0][1], B(5), (ctx, lt, t) => {
    const X = tt => 200 + (tt - BM.freezes[0][1]) * 150;
    const cam = musicCam({ x: (X(t) - 540) * 0.55, y: 0, z: 1.08 - lt * 0.04 }, t, { shake: 12 });
    scene(ctx, cam, [
        [0.2, () => vSky(ctx, t, Object.assign({}, SKY_VILLAGE, { moon: { x: 300, y: 330, r: 220 }, clouds: [[3, 900, 520, 0.9, -12, 0.85], [1, 100, 760, 0.7, 14, 0.7]] }))],
        [0.45, () => { hills(ctx, 1050, 11, '#1a0812', { amp: 40, trees: 26 }); villageRow(ctx, t, 1250, 0.6, 13, { plaster: '#2e2234', dark: '#140a14', rim: RIM_RED, xs: [-600, -280, 40, 360, 680, 1000, 1320, 1640] }); }],
        [0.75, () => { villageRow(ctx, t, 1480, 0.9, 17, { plaster: '#3a2a3a', dark: '#160a14', rim: RIM_RED, xs: [-500, -100, 300, 700, 1100, 1500], houseOpt: i => ({ lit: i % 2 ? 0.9 : 0, shut: i === 2 ? smooth(span(t, 8.2, 8.5)) : 0 }) }); fogLayer(ctx, t, 1500, 240, '#5a2a3a', 0.55, 30, 9, 1.4); }],
        [1.0, () => {
            dirtGround(ctx, 1560, '#08040a', 12, { top: '#1e1016', n: 80 });
            // the revenant: slow, heavy steps; head hangs then lifts towards us
            const lift = smooth(span(t, 8.1, 8.6));
            fig(ctx, VC.revenant, tt => { const p = walker(tt, per(71), { X, y: 1880, s: 0.95, step: BM.beat * 2, light: { x: -0.6, warm: '#ff7a6a', rim: '#ff8a70', k: 1.0, cool: '#0a0010' }, reach: 0.25, bounce: 0.5, leanK: 0.4, yawK: 0.4,
                pose: { armL: arm(-80, 60, -1), armR: arm(84, 50, 1), handL: { ...H_REL, curl: [0.5, 0.6, 0.6, 0.6, 0.5] }, handR: { ...H_REL, curl: [0.6, 0.6, 0.7, 0.6, 0.5] } } });
                p.pitch = lerp(0.25, -0.05, lift); p.yaw = lerp(0.6, 0.15, lift); p.lookX = lerp(0.6, 0.0, lift); p.lidL = p.lidR = 0.8; p.eyeGlow = 0.35 + 0.5 * lift; p.mouthOpen = 0.1; p.drip = 0.5; return p; }, t);
            fogLayer(ctx, t, 1820, 160, '#3a1a28', 0.5, 40, 14, 1.0);
        }],
        [1.45, () => { fence(ctx, -400, 1600, 1950, 200, 3, '#030103'); }],
    ]);
}, { flash: 0.3, post: { grade: 'rgba(70,20,70,0.24)' } });

// ---- S08 baba Milica at her window: sees him, crosses herself, shutters slam on the bats (8.955 - 10.746)
shot(B(5), B(6), (ctx, lt, t) => {
    const cam = musicCam({ x: 0, y: lerp(0, -60, easeInOut(span(lt, 0, 1.4), 2)), z: 1.0 + easeInOut(span(lt, 0, 1.45), 2) * 0.16 }, t, { shake: 10 });
    const slam = smooth(span(t, 10.40, 10.56));
    scene(ctx, cam, [
        [1, () => {
            // the house wall: whitewash under red moonlight, timber frame
            const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#3a2632'); g.addColorStop(1, '#1a0e18'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
            const r = rngFrom(81); for (let i = 0; i < 70; i++) { ctx.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.08})`; ellipse(ctx, r() * W, r() * H, 20 + r() * 70, 10 + r() * 40, r() * 3); ctx.fill(); }
            ctx.fillStyle = '#0e0806'; ctx.fillRect(-300, 220, W + 600, 40); ctx.fillRect(-300, 1640, W + 600, 50); ctx.fillRect(60, -300, 46, 2400); ctx.fillRect(980, -300, 46, 2400);
            ctx.save(); ctx.strokeStyle = '#0e0806'; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(80, 1640); ctx.lineTo(240, 1400); ctx.moveTo(1000, 1640); ctx.lineTo(840, 1400); ctx.stroke(); ctx.restore();
            // the window opening
            const wx = 540, wy = 860, ww = 620, wh = 760;
            ctx.save(); ctx.beginPath(); ctx.rect(wx - ww / 2, wy - wh / 2, ww, wh); ctx.clip();
            const ig = ctx.createRadialGradient(wx - 60, wy + 120, 40, wx, wy, 700); ig.addColorStop(0, '#7a4020'); ig.addColorStop(0.6, '#2a140c'); ig.addColorStop(1, '#0e0604'); ctx.fillStyle = ig; ctx.fillRect(wx - ww / 2, wy - wh / 2, ww, wh);
            ctx.fillStyle = '#1a0c06'; ctx.fillRect(wx - ww / 2, wy - wh / 2 + 80, ww, 20); ctx.fillStyle = '#5a2a14'; for (let i = 0; i < 4; i++) { ellipse(ctx, wx - 220 + i * 60, wy - wh / 2 + 60, 18, 22); ctx.fill(); }
            const cross = span(t, 9.35, 10.25), ph = cross * 4;   // Orthodox sign of the cross: forehead, chest, right shoulder, left shoulder
            const tgt = [[16, -240], [16, -40], [80, -130], [-50, -130], [-50, -130]], i0 = Math.min(3, Math.floor(ph)), f = easeInOut(ph - i0, 2);
            const hp = cross > 0 && cross < 1 ? [lerp(tgt[i0][0], tgt[i0 + 1][0], f), lerp(tgt[i0][1], tgt[i0 + 1][1], f)] : [40, -40];
            fig(ctx, VC.baba, tt => scared(tt, per(81), { x: 560, y: 2330, s: 2.2, expr: tt > 9.25 ? 'terror' : 'dread', light: CANDLE, lookAt: 0.55, shake: 1.1,
                pose: { yaw: 0.35, armR: arm(hp[0], hp[1], 1), handR: { curl: [0.6, 0.0, 0.0, 0.85, 0.85], spread: 0, rot: 0.4 }, armL: arm(-60, -20, -1), handL: { ...H_GRIP, prop: 'candle' } } }), t);
            // glass: moon reflection, the passing figure mirrored faintly, frost
            ctx.fillStyle = 'rgba(255,120,110,0.07)'; ctx.fillRect(wx - ww / 2, wy - wh / 2, ww, wh);
            glow(ctx, wx + 160, wy - 220, 140, '#ff7a6a', 0.35);
            // the dead man passes behind her, mirrored in the glass: a dark silhouette, two ember eyes that turn towards us
            { const vis = smooth(span(t, 9.0, 9.5)) * (1 - smooth(span(t, 10.15, 10.4))), X = tt => wx + 330 - (tt - 9.0) * 210, look = smooth(span(t, 9.6, 9.9));
              if (vis > 0.01) { ctx.save(); ctx.globalAlpha = 0.62 * vis; ctx.filter = 'brightness(0.12) saturate(0)';
                fig(ctx, VC.revenant, tt => { const p = walker(tt, per(82), { X, y: wy + 420, s: 0.62, step: BM.beat * 2, light: { x: -0.6, warm: '#ff7a6a', rim: '#ff8a70', k: 1, cool: '#0a0010' }, flip: true }); p.sil = '#06020a'; p.yaw = lerp(-0.6, 0.1, look); p.pitch = 0.1; return p; }, t);
                ctx.restore(); const ex = X(t) + lerp(-10, 0, look), ey = wy + 420 - 748 * 0.62;
                [-1, 1].forEach(sd => { glow(ctx, ex + sd * 11, ey, 36, '#ff2a14', 0.6 * vis * look); ctx.fillStyle = `rgba(255,170,120,${vis * look})`; ellipse(ctx, ex + sd * 11, ey, 6, 2.5); ctx.fill(); }); } }
            ctx.restore();
            ctx.strokeStyle = '#120806'; ctx.lineWidth = 36; ctx.strokeRect(wx - ww / 2, wy - wh / 2, ww, wh);
            ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(wx, wy - wh / 2); ctx.lineTo(wx, wy + wh / 2); ctx.moveTo(wx - ww / 2, wy - 40); ctx.lineTo(wx + ww / 2, wy - 40); ctx.stroke();
            // shutters swing shut (slam on the bats)
            [-1, 1].forEach(sd => { const a = (1 - slam) * 1.45, w2 = ww / 2 * Math.cos(a), x0 = wx + sd * ww / 2;
                ctx.save(); const left = sd < 0 ? x0 - (slam < 0.02 ? 24 : 0) : x0 - w2, wd = slam < 0.02 ? 24 : w2;
                ctx.fillStyle = '#2a170c'; const sx = sd < 0 ? (slam < 0.02 ? x0 - 40 : x0) : (slam < 0.02 ? x0 + 16 : x0 - w2); ctx.fillRect(sx, wy - wh / 2 - 10, Math.max(24, wd), wh + 20);
                ctx.strokeStyle = '#0a0604'; ctx.lineWidth = 4; ctx.strokeRect(sx, wy - wh / 2 - 10, Math.max(24, wd), wh + 20);
                for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(sx, wy - wh / 2 + k * wh / 6); ctx.lineTo(sx + Math.max(24, wd), wy - wh / 2 + k * wh / 6); ctx.stroke(); }
                ctx.restore(); });
            if (slam > 0.98) { glow(ctx, wx, wy, 300, '#ff8a40', 0.12); }
        }],
        [1.3, () => { bats(ctx, t, { mode: 'stream', n: 14, y: 900, spread: 900, seed: 12, s: 1.6, speed: 1500, dir: -1 }); }],
    ]);
    const dust = decayFrom('bats', t, 0.25); if (t > 10.5) flash(ctx, dust * 0.18, '255,200,170');
}, { flash: 0.25, post: { grade: 'rgba(90,30,30,0.2)' } });

// ---- S09 the family by the icon lamp; a shadow rises at the window; eyes ignite; the candle dies (10.746 - 12.537)
shot(B(6), B(7), (ctx, lt, t) => {
    const rise = smooth(span(t, 10.9, 11.64)), eyes = smooth(span(t, 11.64, 11.75)), hand = smooth(span(t, 12.0, 12.3)), out = span(t, 12.28, 12.42);
    const cam = musicCam({ x: lerp(-60, 60, lt / 1.8), y: 40, z: 1.02 + lt * 0.05 + 0.08 * easeIn(span(t, 11.64, 12.5), 2) }, t, { shake: 14 });
    scene(ctx, cam, [
        [0.85, () => { interior(ctx, t, { shadow: rise, eyes, hand, lean: hand * 20, red: 1, moonShaft: 1 - out * 0.7 }); interiorFurniture(ctx, t, { candle: 1 - out, candleBend: span(t, 11.9, 12.3) * 1.4, fire: 0.6 }); }],
        [1.0, () => {
            const look = 0.6 + 0.3 * rise;
            figs(ctx, t, [
                { ch: VC.milos, z: 1, pose: tt => scared(tt, per(91), { x: 330, y: 1960, s: 1.12, expr: eyes > 0.3 ? 'terror' : 'dread', light: CANDLE, lookAt: look, shake: 0.6 + eyes,
                    pose: Object.assign({ yaw: 0.5, lean: -0.05 * eyes }, ARMS.cross()) }) },
                { ch: VC.jelena, z: 2, pose: tt => scared(tt, per(92), { x: 560, y: 2040, s: 1.18, expr: eyes > 0.3 ? 'terror' : 'dread', light: CANDLE, lookAt: look, shake: 0.7 + eyes,
                    pose: { yaw: 0.45, kneel: 0.65, armL: arm(-40, 30, -1), armR: arm(110, 40, 1), handL: H_GRIP, handR: H_OPEN } }) },
                { ch: VC.ana, z: 3, pose: tt => scared(tt, per(93), { x: 700, y: 2060, s: 1.12, expr: 'terror', light: CANDLE, lookAt: look, shake: 1.0 + eyes,
                    pose: Object.assign({ yaw: 0.4 }, ARMS.clutch()) }) },
            ]);
        }],
    ]);
    // the candle goes out: the room drops to the red window light
    if (out > 0) { ctx.save(); ctx.fillStyle = `rgba(4,0,2,${0.55 * out})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    speedLines(ctx, 830, 600, 0.35 * eyes * (1 - span(t, 11.8, 12.1)), t);
}, { flash: 0.2, post: { grade: 'rgba(80,20,30,0.22)' } });
