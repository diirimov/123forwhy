// ============================================================================
// PANIC & FEAR (bars 7-14, 12.54-25.08 s): the dark verse
//  12.54  the death knell: the great bell swings, the ringer hauls the rope, bats burst from the belfry
//  14.33  graves multiply: a new cross punches up on every beat while a coffin procession crosses the hill
//  16.12  Jelena weeps at her husband's grave... turns her head
//  17.46  FREEZE (bats + heart): a pale face is right behind her
//  17.90  shutters slam house after house on the claps
//  19.70  Miloš nails a cross to the door (timpani), 20.60 POV through the door crack: something in the fog
//  21.49  the village gathers with torches: anger; 23.28 they march; 24.18 stop-time: the cemetery gate creaks open
// ============================================================================
'use strict';
// ---- S10 the bell tower (12.537 - 14.328)
shot(B(7), B(8), (ctx, lt, t) => {
    const ph = (t - B(7)) / (BM.beat * 2) * Math.PI, sw = Math.sin(ph) * 0.55;   // a full swing every two beats
    const strike = pulse(EVT('beat').filter(b => b >= B(7) - 0.01), t, 0.12);
    const cam = musicCam({ x: 0, y: 0, z: 1.0 + lt * 0.06 }, t, { shake: 26, punch: 0.06 });
    scene(ctx, cam, [
        [0.3, () => { vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 540, y: 760, r: 330 }, clouds: [[2, 300, 1050, 0.9, 22, 0.85]] })); bats(ctx, t, { mode: 'burst', x: 540, y: 700, te: B(7), n: 34, seed: 21, s: 1.0 }); }],
        [1.0, () => {
            // stone belfry: two piers, arch, timber beam
            const stone = '#1a0e12';
            ctx.fillStyle = stone; ctx.fillRect(-300, -200, 380, 2400); ctx.fillRect(1000, -200, 400, 2400); ctx.fillRect(-300, 1500, 1800, 800);
            ctx.save(); ctx.beginPath(); ctx.rect(-300, -200, 1800, 400); ctx.moveTo(80, 520); ctx.arc(540, 520, 460, Math.PI, 0); ctx.lineTo(1000, -200); ctx.lineTo(80, -200); ctx.fillStyle = stone; ctx.fill(); ctx.restore();
            ctx.fillStyle = stone; ctx.beginPath(); ctx.moveTo(80, 600); ctx.lineTo(80, 300); ctx.arc(540, 560, 460, Math.PI, 0); ctx.lineTo(1000, 300); ctx.lineTo(1000, -300); ctx.lineTo(80, -300); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = RIM_RED; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(540, 560, 460, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(80, 560); ctx.lineTo(80, 1500); ctx.moveTo(1000, 560); ctx.lineTo(1000, 1500); ctx.stroke();
            const r = rngFrom(5); for (let i = 0; i < 40; i++) { ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 3; const x = r() < 0.5 ? -280 + r() * 340 : 1010 + r() * 370, y = r() * 1500; ctx.strokeRect(x, y, 90 + r() * 60, 50); }
            ctx.fillStyle = '#120806'; ctx.fillRect(60, 220, 960, 56); ctx.strokeStyle = RIM_RED; ctx.lineWidth = 3; ctx.strokeRect(60, 220, 960, 56);
            // ONE RIG: the bell, its headstock and a rope wheel turn together; the rope is tied to the wheel rim
            // and hangs straight down to the ringer's hands, so the bell, the rope and his arms move as one.
            const R = 170, px = 540, py = 276, ropeX = px + R;
            const ropeHand = 1290 - R * sw * 1.1;              // the rope pays out as the wheel turns
            ctx.save(); ctx.translate(px, py); ctx.rotate(sw);
            // wheel (behind the bell): rim, spokes, the rope wrapped in its groove
            ctx.strokeStyle = '#2a1408'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
            ctx.strokeStyle = '#4a2a14'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, R - 2, 0, TAU); ctx.stroke();
            ctx.strokeStyle = '#2a1408'; ctx.lineWidth = 9; for (let k = 0; k < 6; k++) { const a2 = k / 6 * TAU; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a2) * R, Math.sin(a2) * R); ctx.stroke(); }
            ctx.strokeStyle = '#a07a44'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, R + 2, -sw - 0.1, Math.PI * 0.5 - sw * 0.2); ctx.stroke();
            // headstock beam the bell hangs from
            ctx.fillStyle = '#2a1408'; ctx.fillRect(-110, -26, 220, 70); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-110, -26, 220, 70);
            ctx.fillStyle = '#1a0c06'; [-80, 80].forEach(x => { ctx.fillRect(x - 8, 30, 16, 40); });
            const bell = () => { ctx.beginPath(); ctx.moveTo(-70, 44); ctx.bezierCurveTo(-90, 120, -120, 300, -230, 430); ctx.quadraticCurveTo(0, 470, 230, 430); ctx.bezierCurveTo(120, 300, 90, 120, 70, 44); ctx.closePath(); };
            // clapper first (inside the bell, lagging the swing), then the bell body
            ctx.save(); ctx.rotate(-sw * 0.5); ctx.fillStyle = '#1a0e06'; ctx.fillRect(-9, 60, 18, 300); ellipse(ctx, 0, 372, 32, 38); ctx.fill(); ctx.restore();
            const bg = ctx.createLinearGradient(-230, 0, 230, 0); bg.addColorStop(0, '#2a1a0a'); bg.addColorStop(0.35, '#a8783a'); bg.addColorStop(0.55, '#e8b868'); bg.addColorStop(1, '#3a220e');
            bell(); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
            ctx.save(); bell(); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 440, 220, 36, 0, 0, TAU); ctx.fill(); ctx.restore();
            ctx.strokeStyle = 'rgba(60,30,10,0.8)'; ctx.lineWidth = 6; [130, 330].forEach(y => { ctx.beginPath(); ctx.moveTo(-60 - y * 0.42, y); ctx.quadraticCurveTo(0, y + 12, 60 + y * 0.42, y); ctx.stroke(); });
            glow(ctx, 0, 300, 400, '#ffb050', 0.25 * strike);
            ctx.restore();
            // iron bearings on the beam
            ctx.fillStyle = '#0a0606'; ctx.beginPath(); ctx.arc(px, py, 22, 0, TAU); ctx.fill(); ctx.strokeStyle = RIM_RED; ctx.lineWidth = 3; ctx.stroke();
            // sound rings on each strike
            for (let k = 0; k < 3; k++) { const a = clamp(strike - k * 0.25); if (a > 0) { ctx.strokeStyle = `rgba(255,180,120,${0.35 * a})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(540, 720, 300 + (1 - a) * 500, 120 + (1 - a) * 200, 0, 0, TAU); ctx.stroke(); } }
            // the rope: from the wheel's tangent point straight down through the ringer's fists, the tail swinging below
            const tail = Math.sin(ph * 2 + 0.6) * 30;
            ctx.strokeStyle = '#6a4a22'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ropeX, py); ctx.lineTo(ropeX, ropeHand + 120); ctx.quadraticCurveTo(ropeX + tail * 0.5, ropeHand + 260, ropeX + tail, ropeHand + 380); ctx.stroke();
            ctx.strokeStyle = '#a8844a'; ctx.lineWidth = 7; ctx.stroke();
            // sally (the woollen grip) just above his hands
            ctx.fillStyle = '#8a1a1a'; ctx.fillRect(ropeX - 13, ropeHand - 170, 26, 120); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(ropeX - 13, ropeHand - 170, 26, 120);
            // the ringer: both fists on the rope (hands placed exactly on it), body dipping as he hauls
            const fx = 790, fy = 2380, fs = 1.55, chestY = fy - 580 * fs;
            const hx = (ropeX - fx) / fs, hyU = (ropeHand - 60 - chestY) / fs, hyL = (ropeHand + 30 - chestY) / fs;
            const pull = clamp((ropeHand - 1100) / 380);
            fig(ctx, crowd(8, 120)[5], tt => scared(tt, per(101), { x: fx, y: fy, s: fs, expr: 'grief', light: { x: -0.3, warm: '#ff7a5a', rim: '#ff8a6a', k: 1, cool: '#100006' }, lookAt: -0.3, shake: 0.3,
                pose: { yaw: -0.35, pitch: -0.15 + pull * 0.25, bob: pull * 30, lean: -0.05 + pull * 0.08, armL: arm(hx, hyU, -1), armR: arm(hx + 6, hyL, -1), handL: { ...H_GRIP, rot: 1.5 }, handR: { ...H_GRIP, rot: 1.5 } } }), t);
            // rope in front of the fists (they wrap round it)
            ctx.strokeStyle = '#a8844a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(ropeX, ropeHand - 110); ctx.lineTo(ropeX, ropeHand - 70); ctx.moveTo(ropeX, ropeHand + 10); ctx.lineTo(ropeX, ropeHand + 50); ctx.stroke();
        }],
    ]);
}, { flash: 0.55, post: { grade: 'rgba(110,20,20,0.24)' } });

// ---- S11 graves multiply (14.328 - 16.119)
shot(B(8), B(9), (ctx, lt, t) => {
    const cam = musicCam({ x: lt * 40, y: 0, z: 1.04 - lt * 0.02 }, t, { shake: 10 });
    const beats = [0, 1, 2, 3].map(i => B(8) + i * BM.beat);
    scene(ctx, cam, [
        [0.2, () => vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 760, y: 640, r: 280 }, clouds: [[4, 200, 360, 0.9, 16, 0.8], [1, 900, 1000, 0.8, -12, 0.7]] }))],
        [0.5, () => {
            // the hill with the procession in silhouette against the moon
            ctx.fillStyle = '#12040a'; ctx.beginPath(); ctx.moveTo(-400, 1200); ctx.quadraticCurveTo(540, 870, 1500, 1160); ctx.lineTo(1500, 2400); ctx.lineTo(-400, 2400); ctx.fill();
            const px = tt => 60 + (tt - B(8)) * 200;
            for (let i = 0; i < 6; i++) { const x = px(t) + i * 90 - 160, y = 1060 - Math.sin(clamp((x + 400) / 1900) * Math.PI) * 120 + 70;
                fig(ctx, i === 2 || i === 3 ? crowd(8, 130)[i] : villager(400 + i), tt => { const p = walker(tt, per(110 + i), { X: tt2 => px(tt2) + i * 90 - 160, y, s: 0.3, step: BM.beat, light: NIGHT, bounce: 0.6 }); p.sil = '#0a0206'; p.armL = arm(-50, -190, -1); p.armR = arm(50, -190, 1); return p; }, t); }
            // the coffin on their shoulders
            const cx = px(t) + 75 - 160, cy = 1060 - Math.sin(clamp((cx + 400) / 1900) * Math.PI) * 120 + 70 - 250;
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.05); ctx.fillStyle = '#0a0206'; ctx.beginPath(); ctx.moveTo(-200, -14); ctx.lineTo(200, -20); ctx.lineTo(225, 18); ctx.lineTo(-225, 22); ctx.fill(); ctx.restore();
            fogLayer(ctx, t, 1150, 220, '#7a2a3a', 0.5, 20, 6, 1.3);
        }],
        [1.0, () => {
            dirtGround(ctx, 1380, '#1a060c', 14, { top: '#5a1a22', n: 120, lit: 'rgba(255,120,90,0.12)' });
            fogLayer(ctx, t, 1420, 240, '#9a3a40', 0.45, 20, 13, 1.4); lightPool(ctx, 540, 1650, 900, '#ff4a2a', 0.25);
            // crosses punch up out of the ground on each beat, nearest last
            const spots = [[200, 1560, 1.05], [880, 1590, 1.1], [400, 1790, 1.4], [740, 1880, 1.6]];
            graveRows(ctx, t, 1430, 0.55, 33, { rim: RIM_RED, col: '#0e0208', n: 9 });
            spots.forEach(([x, y, s], i) => { const te = beats[i], k = t < te ? 0 : backOut(span(t, te, te + 0.18), 2.2);
                if (k <= 0) return; mound(ctx, x, y + 20 * s, 220 * s, 40 * s * k, '#120408', { top: '#4a1a20' }); graveCross(ctx, x, y + (1 - k) * 260 * s, s * Math.min(1, k), (hash(i) - 0.5) * 0.2, '#0a0206', { rim: RIM_RED, wreath: i % 2 === 0 });
                dirtBurst(ctx, t, te, x, y, 0.45, 20 + i, 30); });
        }],
        [1.35, () => grassFG(ctx, 1940, t, 3, '#030102', 130)],
    ]);
}, { flash: 0.25, post: { grade: 'rgba(110,20,20,0.24)' } });

// ---- S12 Jelena weeps at the grave; the freeze reveals the face behind her (16.119 - 17.459 + freeze)
function widow(ctx, lt, t) {
    const turn = smooth(span(t, 16.95, 17.35));
    const cam = musicCam({ x: 0, y: 0, z: 1.02 + lt * 0.05 }, t, { shake: 8 });
    scene(ctx, cam, [
        [0.25, () => vSky(ctx, t, Object.assign({}, SKY_VILLAGE, { moon: { x: 820, y: 420, r: 210 }, clouds: [[6, 200, 500, 0.9, 12, 0.85]] }))],
        [0.55, () => { hills(ctx, 1050, 6, '#1a0812', { amp: 30, trees: 30 }); graveRows(ctx, t, 1180, 0.6, 41, { rim: RIM_RED, col: '#12060c', n: 9 }); fogLayer(ctx, t, 1160, 240, '#6a3040', 0.55, 24, 4, 1.4); gnarledTree(ctx, 900, 1220, 0.9, 6, t, '#0e050a'); }],
        [1.0, () => {
            dirtGround(ctx, 1300, '#0a0508', 7, { top: '#24121a', n: 70 });
            graveCross(ctx, 820, 1900, 1.4, 0.05, '#0c0408', { rim: 'rgba(255,170,110,0.6)', wreath: true }); mound(ctx, 840, 2000, 600, 120, '#120608', { top: '#4a2a26' });
            candleStick(ctx, 700, 1880, 0.8, t, 1, Math.sin(t * 2) * 0.4);
            fig(ctx, VC.jelena, tt => scared(tt, per(121), { x: 420, y: 2650, s: 2.2, expr: turn > 0.5 ? 'dread' : 'grief', light: CANDLE, lookAt: lerp(0.7, -0.7, turn), shake: 0.5 + turn * 0.6,
                pose: { yaw: lerp(0.45, -0.35, turn), pitch: lerp(0.18, -0.05, turn), kneel: 1, armL: arm(-20, -40, -1), armR: arm(30, -30, 1), handL: H_GRIP, handR: H_GRIP, tear: 1 - turn * 0.5 } }), t);
            warmPool(ctx, 700, 1900, 500, t, 3, 0.3);
        }],
    ]);
    ashFall(ctx, t, 25, 0.25, 4);
}
shot(B(9), BM.freezes[1][0], (ctx, lt, t) => widow(ctx, lt, t), { flash: 0.2, post: { grade: 'rgba(80,20,40,0.22)' }, freezeX: 420, freezeY: 900,
    freezeFx: (ctx, u, t) => {   // a pale face looms right behind her shoulder, eyes burning
        const k = easeOut(span(u, 0, 0.35), 3);
        ctx.save(); ctx.globalAlpha = k;
        fig(ctx, VC.revenant, tt => { const p = idle(tt, per(129), { x: 830, y: 2650 + (1 - k) * 200, s: 2.0, light: { x: -0.4, warm: '#ff6a5a', rim: '#ff8a70', k: 1, cool: '#0a0010' }, noReact: true,
            pose: { yaw: -0.25, pitch: 0.1, armL: arm(-120, -60, -1), armR: arm(140, -40, 1), handL: H_OPEN, handR: H_OPEN, lidL: 1.2, lidR: 1.2, pupil: 0.4, mouthOpen: 0.5, mouthWide: 0.3, lookX: -0.8 } }); p.eyeGlow = 1; p.drip = 1; return p; }, t);
        ctx.restore();
        speedLines(ctx, 830, 900, 0.5 * k, t);
    } });
shot(BM.freezes[1][0], BM.freezes[1][1], (ctx, lt, t) => widow(ctx, lt, t));

// ---- S14 shutters slam house after house on the claps (17.898 - 19.701)
shot(BM.freezes[1][1], B(11), (ctx, lt, t) => {
    const claps = EVT('clap').filter(c => c >= BM.freezes[1][1] - 0.01 && c < B(11)), slamAt = i => claps[Math.min(i, claps.length - 1)] ?? 99;
    const cam = musicCam({ x: -40 + lt * 50, y: 0, z: 1.06 }, t, { shake: 10, kick: 0.01 });
    scene(ctx, cam, [
        [0.2, () => vSky(ctx, t, Object.assign({}, SKY_VILLAGE, { moon: { x: 880, y: 320, r: 190 }, clouds: [[2, 300, 420, 0.8, 14, 0.85]] }))],
        [0.5, () => { hills(ctx, 980, 12, '#1a0812', { amp: 30, trees: 24 }); church(ctx, 760, 1120, 0.45, t, { red: 1, col: '#0e050c', rim: RIM_RED, lit: 0.3 }); }],
        [1.0, () => {
            const xs = [-260, 100, 460, 820, 1180];
            xs.forEach((x, i) => { const sk = smooth(span(t, slamAt(i) - 0.06, slamAt(i) + 0.02));
                house(ctx, x, 1560, 320, 270, 50 + i, t, { plaster: '#3c2a3a', dark: '#160a14', roof: '#1a1210', rim: RIM_RED, lit: 0.95 * (1 - sk * 0.85), shut: sk, winX: 70, garlic: i % 2 === 1, doorCross: i % 2 === 0 });
                if (t > slamAt(i)) { const d = decayFrom('clap', t, 0.12); crumbs(ctx, t, [x + 20, 1560 - 270, 120, 200], Math.round(10 * d), i, '#3a2a2a'); } });
            dirtGround(ctx, 1570, '#08040a', 21, { top: '#1e1016', n: 60 });
            // a mother hurries her child inside
            const run = tt => 640 - (tt - 17.9) * 260;
            fig(ctx, crowd(8, 150)[1], tt => { const p = walker(tt, per(141), { X: run, y: 1780, s: 0.5, step: BM.beat / 2, light: NIGHT, pose: { armR: arm(80, 40, 1) } }); Object.assign(p, EXPR.terror); p.yaw = -0.3; p.lookX = 0.7; return p; }, t);
            fig(ctx, VC.ana, tt => { const p = walker(tt, per(142), { X: tt2 => run(tt2) + 90, y: 1800, s: 0.5, step: BM.beat / 2, light: NIGHT, pose: { armL: arm(-80, 0, -1) } }); Object.assign(p, EXPR.dread); p.yaw = 0.2; return p; }, t);
            fogLayer(ctx, t, 1720, 200, '#4a2030', 0.5, 30, 11, 1.2);
        }],
    ]);
}, { flash: 0.4, post: { grade: 'rgba(80,20,50,0.22)' } });

// ---- S15a Miloš nails a cross over the door, garlic beside it (19.701 - 20.597)
shot(B(11), BT(11, 2), (ctx, lt, t) => {
    const hits = [B(11), B(11) + BM.beat * 0.75, B(11) + BM.beat * 1.5], hk = Math.max(...hits.map(h => t >= h ? Math.exp(-(t - h) / 0.08) : 0));
    const swing = accentList(hits, t, { antic: 0.14, decay: 0.08, dip: 1.0, wob: 0 });
    const cam = musicCam({ x: 0, y: 0, z: 1.05 + lt * 0.05 }, t, { shake: 14 });
    scene(ctx, cam, [
        [1, () => {
            // planked door filling the frame
            ctx.fillStyle = '#24140a'; ctx.fillRect(-200, -200, W + 400, H + 400);
            for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#2e1a0c' : '#28160a'; ctx.fillRect(-100 + i * 170, -200, 166, H + 400); ctx.strokeStyle = '#0e0604'; ctx.lineWidth = 6; ctx.strokeRect(-100 + i * 170, -200, 166, H + 400);
                for (let k = 0; k < 6; k++) { ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-90 + i * 170 + k * 26, -200); ctx.quadraticCurveTo(-80 + i * 170 + k * 26, 900, -90 + i * 170 + k * 28, H + 200); ctx.stroke(); } }
            ctx.fillStyle = '#100804'; ctx.fillRect(-200, 420, W + 400, 60); ctx.fillRect(-200, 1500, W + 400, 60);
            glow(ctx, 200, 1200, 800, '#ff8a3a', 0.3 * flick(t, 2));
            // the cross being nailed and a garlic braid
            ctx.save(); ctx.translate(560, 700); ctx.rotate(hk * 0.02); ctx.fillStyle = '#c8943a'; ctx.strokeStyle = INK; ctx.lineWidth = 3; [[-12, -160, 24, 340], [-90, -90, 180, 24], [-50, -130, 100, 16]].forEach(r => { ctx.fillRect(...r); ctx.strokeRect(...r); });
            ctx.save(); ctx.translate(0, 110); ctx.rotate(-0.35); ctx.fillRect(-60, -9, 120, 18); ctx.strokeRect(-60, -9, 120, 18); ctx.restore(); glow(ctx, 0, 0, 260, '#ffd27a', 0.2 + 0.4 * hk); ctx.restore();
            ctx.save(); ctx.translate(330, 520); ctx.rotate(Math.sin(t * 3) * 0.06 + hk * 0.1); ctx.strokeStyle = '#b8a47a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 400); ctx.stroke();
            for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? '#ece4ce' : '#d8ccb0'; ellipse(ctx, i % 2 ? 18 : -18, 40 + i * 30, 24, 26); ctx.fill(); ctx.strokeStyle = 'rgba(110,90,60,0.7)'; ctx.lineWidth = 1.5; ctx.stroke(); } ctx.restore();
            // Miloš in profile, hammer coming down on each hit, a nail in his teeth
            fig(ctx, VC.milos, tt => scared(tt, per(151), { x: 900, y: 2780, s: 2.2, expr: 'resolve', light: TORCH, lookAt: -0.9, shake: 0.3,
                pose: { yaw: -0.75, armR: arm(lerp(-230, -170, clamp(swing)), lerp(-120, -300, clamp(-swing)) , 1), handR: { ...H_GRIP, prop: 'hammer', rot: lerp(0.4, -0.9, clamp(-swing)) }, armL: arm(-200, -160, -1), handL: H_GRIP, pitch: -0.05 } }), t);
            if (hk > 0.3) flash(ctx, hk * 0.12, '255,220,180');
        }],
    ]);
}, { flash: 0.3, post: { grade: 'rgba(90,40,20,0.2)' } });
// ---- S15b POV through the door crack: something in the fog (20.597 - 21.493)
shot(BT(11, 2), B(12), (ctx, lt, t) => {
    const beat = kickEnv(t, 0.1), z = 1.0 + lt * 0.12 + beat * 0.02;
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    ctx.save(); ctx.beginPath(); ctx.moveTo(430, -100); ctx.lineTo(650, -100); ctx.lineTo(610, H + 100); ctx.lineTo(470, H + 100); ctx.closePath(); ctx.clip();
    ctx.save(); ctx.translate(-200, 0);
    vSky(ctx, t, Object.assign({}, SKY_VILLAGE, { moon: { x: 760, y: 420, r: 160 }, clouds: [] }));
    villageRow(ctx, t, 1150, 0.5, 61, { plaster: '#2e2234', dark: '#140a14', rim: RIM_RED, xs: [100, 500, 900, 1300] });
    fogLayer(ctx, t, 1120, 300, '#5a2a3a', 0.6, 20, 2, 1.0);
    dirtGround(ctx, 1200, '#08040a', 2, { top: '#1e1016', n: 30 });
    fig(ctx, VC.revenant, tt => { const p = idle(tt, per(159), { x: 740, y: 1420, s: 0.32, light: { x: -0.6, warm: '#ff7a6a', rim: '#ff8a70', k: 1, cool: '#0a0010' }, noReact: true, pose: { yaw: 0, armL: arm(-80, 70, -1), armR: arm(80, 70, 1) } }); p.eyeGlow = 1; return p; }, t);
    fogLayer(ctx, t, 1400, 200, '#4a2030', 0.55, 30, 6, 0.9);
    ctx.restore(); ctx.restore();
    // the planks around the crack, with a sliver of warm light on their edges
    ctx.fillStyle = '#0a0503'; ctx.beginPath(); ctx.rect(-200, -200, W + 400, H + 400); ctx.moveTo(430, -100); ctx.lineTo(470, H + 100); ctx.lineTo(610, H + 100); ctx.lineTo(650, -100); ctx.closePath(); ctx.fill('evenodd');
    ctx.strokeStyle = 'rgba(255,140,80,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(430, -100); ctx.lineTo(470, H + 100); ctx.moveTo(650, -100); ctx.lineTo(610, H + 100); ctx.stroke();
    for (let i = 0; i < 5; i++) { ctx.strokeStyle = 'rgba(40,24,14,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(100 + i * 60, -100); ctx.lineTo(120 + i * 60, H + 100); ctx.stroke(); ctx.beginPath(); ctx.moveTo(720 + i * 70, -100); ctx.lineTo(700 + i * 70, H + 100); ctx.stroke(); }
    ctx.restore();
    vignette(ctx, 0.7);
}, { flash: 0.15, post: { grade: 'rgba(60,10,30,0.25)' } });

// ---- S16 the village gathers with torches (21.493 - 23.284)
shot(B(12), B(13), (ctx, lt, t) => {
    const cam = musicCam({ x: 0, y: 30, z: 1.0 + lt * 0.07 }, t, { shake: 10 });
    const point = smooth(span(t, 22.4, 22.7));
    scene(ctx, cam, [
        [0.25, () => vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 300, y: 380, r: 230 }, clouds: [[1, 700, 300, 0.9, -14, 0.85]] }))],
        [0.5, () => { church(ctx, 640, 1250, 0.7, t, { red: 1, col: '#0e040a', rim: RIM_RED, lit: 1, doorLight: 0.6, bell: Math.sin(t * 3) * 0.1 }); fogLayer(ctx, t, 1230, 200, '#6a2030', 0.45, 20, 3, 1.3); }],
        [1.0, () => {
            dirtGround(ctx, 1300, '#0a0406', 31, { top: '#2a1014', n: 40 });
            const C = crowd(12, 160);
            const back = [[60, 1640, 0.62, 0], [210, 1600, 0.6, 1], [880, 1610, 0.6, 2], [1030, 1650, 0.64, 3], [380, 1580, 0.56, 4], [720, 1590, 0.56, 5]];
            back.forEach(([x, y, s, i]) => fig(ctx, C[i], tt => scared(tt, per(160 + i), { x, y, s, expr: i % 2 ? 'anger' : 'dread', light: TORCH, lookAt: (540 - x) / 900, shake: 0.4, pose: Object.assign({ yaw: (540 - x) / 1500 }, i % 2 ? ARMS.torchUp(x < 540 ? 1 : -1) : { armR: arm(70, -200, 1), handR: { ...H_GRIP, prop: 'shovel', rot: -1.3 } }) }), t));
            figs(ctx, t, [
                { ch: VC.priest, z: 0, pose: tt => scared(tt, per(171), { x: 560, y: 1700, s: 0.75, expr: 'stern', light: TORCH, lookAt: 0.3, shake: 0.2, pose: Object.assign({ yaw: 0.2 }, ARMS.cross()) }) },
                { ch: VC.baba, z: 1, pose: tt => scared(tt, per(172), { x: 860, y: 2100, s: 1.15, expr: 'anger', light: TORCH, lookAt: -0.8, flip: true, shake: 0.5, pose: Object.assign({ yaw: 0.45, mouthOpen: 0.5 + 0.3 * Math.sin(tt * 9) }, point > 0.1 ? ARMS.point(-1) : { armL: arm(-60, 40, -1) }) }) },
                { ch: VC.milos, z: 2, pose: tt => scared(tt, per(173), { x: 270, y: 2240, s: 1.3, expr: 'anger', light: TORCHR, lookAt: 0.5, shake: 0.5, pose: Object.assign({ yaw: 0.4, mouthOpen: 0.45 }, ARMS.torchUp(1)) }) },
            ]);
            emberRise(ctx, t, 40, 0.6, 3, [0, 1200, W, 900]);
        }],
    ]);
}, { flash: 0.2, post: { grade: 'rgba(120,40,10,0.22)' } });

// ---- S17 they march: torches and shovels, low angle against the moon (23.284 - 24.179)
shot(B(13), BT(13, 2), (ctx, lt, t) => {
    const cam = musicCam({ x: lt * 60, y: 0, z: 1.08 }, t, { shake: 14, kick: 0.014 });
    scene(ctx, cam, [
        [0.3, () => vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 560, y: 760, r: 420 }, clouds: [[3, 200, 300, 0.8, 30, 0.8]] }))],
        [1.0, () => {
            ctx.fillStyle = '#0a0206'; ctx.beginPath(); ctx.moveTo(-300, 1500); ctx.quadraticCurveTo(540, 1380, 1400, 1520); ctx.lineTo(1400, 2400); ctx.lineTo(-300, 2400); ctx.fill();
            for (let i = 0; i < 7; i++) { const X = tt => -400 + i * 230 + (tt - B(13)) * 420, sh = i % 3;
                fig(ctx, villager(500 + i), tt => { const p = walker(tt, per(180 + i), { X, y: 1560 + (i % 2) * 40, s: 0.9 + (i % 2) * 0.1, step: BM.beat, light: TORCH, lift: 50 });
                    p.sil = '#070104'; if (sh === 0) { p.armR = arm(110, -200, 1); p.handR = { ...H_GRIP, prop: 'torch2' }; } else if (sh === 1) { p.armR = arm(60, -180, 1); p.handR = { ...H_GRIP, prop: 'shovel', rot: -1.4 }; } else { p.armL = arm(-90, -210, -1); p.handL = { ...H_GRIP, prop: 'torch2' }; } return p; }, t); }
            for (let i = 0; i < 7; i++) if (i % 3 !== 1) glow(ctx, -400 + i * 230 + (t - B(13)) * 420 + 80, 760, 260, '#ff7a2a', 0.25 * flick(t, i));
        }],
    ]);
    emberRise(ctx, t, 50, 0.8, 9, [0, 400, W, 1000]);
}, { flash: 0.3, post: { grade: 'rgba(120,20,20,0.2)' } });
// ---- S18 stop-time: the cemetery gate creaks open, heart racing, bats pour out (24.179 - 25.075)
shot(BT(13, 2), B(14), (ctx, lt, t) => {
    const open = easeInOut(span(lt, 0.05, 0.75), 2), z = 1.0 + easeIn(span(lt, 0, 0.9), 2) * 0.55 + kickEnv(t, 0.07) * 0.03;
    ctx.save(); ctx.translate(W / 2, H * 0.52); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.52);
    vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 540, y: 700, r: 300 }, clouds: [[2, 540, 1000, 1.0, 10, 0.9]] }));
    // the cemetery ground: dark earth from the horizon down, a worn path running through the gate
    hills(ctx, 1150, 72, '#1c0408', { amp: 30, trees: 24 });
    dirtGround(ctx, 1180, '#0c0306', 72, { top: '#2a0e12', n: 90, tufts: 40 });
    ctx.fillStyle = '#1e0c0e'; ctx.beginPath(); ctx.moveTo(500, 1190); ctx.lineTo(580, 1190); ctx.lineTo(760, 2200); ctx.lineTo(320, 2200); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,120,90,0.06)'; ctx.beginPath(); ctx.moveTo(520, 1190); ctx.lineTo(560, 1190); ctx.lineTo(640, 2200); ctx.lineTo(440, 2200); ctx.closePath(); ctx.fill();
    graveRows(ctx, t, 1250, 0.6, 71, { rim: RIM_RED, col: '#12040a', n: 10 });
    [[300, 1300, 0.9], [820, 1320, 0.95], [210, 1420, 1.2], [900, 1440, 1.25]].forEach(([x, y, s2], i) => { mound(ctx, x, y + 20, 160 * s2, 34 * s2, '#140608', { top: '#3a1a1c' }); graveCross(ctx, x, y, s2 * 0.9, (hash(i) - 0.5) * 0.3, '#0c0306', { rim: RIM_RED }); });
    fogLayer(ctx, t, 1240, 260, '#7a2a36', 0.5, 30, 5, 1.4);
    // stone gateposts + wrought-iron gates swinging inward
    ctx.fillStyle = '#0c0408'; ctx.fillRect(140, 600, 120, 1500); ctx.fillRect(820, 600, 120, 1500); ctx.fillRect(110, 560, 180, 60); ctx.fillRect(790, 560, 180, 60);
    graveCross(ctx, 200, 560, 0.5, 0, '#0c0408'); graveCross(ctx, 880, 560, 0.5, 0, '#0c0408');
    [-1, 1].forEach(sd => { const hx = sd < 0 ? 260 : 820, w2 = 280 * Math.cos(open * 1.25) * 1; ctx.save(); ctx.translate(hx, 0); ctx.scale(sd < 0 ? 1 : -1, 1);
        ctx.strokeStyle = '#050104'; ctx.lineWidth = 10; ctx.strokeRect(0, 900, w2, 900); for (let i = 0; i <= 6; i++) { const x = i / 6 * w2; ctx.beginPath(); ctx.moveTo(x, 860); ctx.lineTo(x, 1800); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 10, 870); ctx.lineTo(x, 830); ctx.lineTo(x + 10, 870); ctx.fill(); }
        ctx.beginPath(); ctx.arc(w2 / 2, 1300, Math.max(10, w2 * 0.3), 0, TAU); ctx.stroke(); ctx.restore(); });
    // ground in front of the gate: earth, grass, a toppled cross
    dirtGround(ctx, 1800, '#060104', 73, { top: '#1e0a0e', n: 60, tufts: 40 }); grassFG(ctx, 1830, t, 74, '#030102', 120);
    graveCross(ctx, 1000, 1900, 1.3, 0.5, '#040102', { rim: RIM_RED });
    bats(ctx, t, { mode: 'burst', x: 540, y: 1250, te: BT(13, 2) + 0.15, n: 40, seed: 31, s: 1.2 });
    ctx.restore();
    const blk = span(lt, 0.78, 0.9); if (blk > 0) { ctx.fillStyle = `rgba(0,0,0,${blk})`; ctx.fillRect(0, 0, W, H); }
}, { flash: 0.35, post: { grade: 'rgba(120,10,20,0.26)' } });
