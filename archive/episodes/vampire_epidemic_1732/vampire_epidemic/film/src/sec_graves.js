// ============================================================================
// INVESTIGATION & DISCOVERY (bars 14-22, 25.08-39.40 s): the build
//  25.08  organ + crash: the graves are dug open by torchlight, soil flying on every beat
//  26.87  POV from inside the grave: faces peer down over the rim, shovels bite toward the lens
//  28.66  Imperial officials arrive: the officer and the regimental surgeon at the graveside
//  30.45  the coffin is uncovered; the lid rattles, a spade pries it...
//  31.79  FREEZE: a pale hand lies over the coffin edge, eyes in the gap
//  32.24  rapid shocked close-ups on the beat: officer, surgeon, baba, Miloš
//  34.03  the surgeon kneels with a lantern and lifts the shroud
//  35.82  overhead: the body looks fresh, blood on the lips
//  37.61  stop-time turn: a stake is raised against the moon (punch-ins on the three hits), bats circle
// ============================================================================
'use strict';
const SKY_GRAVE = { red: 1, top: '#0b0207', mid: '#3a0a14', bot: '#7a2018' };
const beatsIn = (a, b) => EVT('beat').filter(x => x >= a - 0.01 && x < b - 0.01);
// digging motion: blade drives in on the beat, then heaves soil up and over the shoulder
function dig(t, beats, ph = 0) {
    const e = lastEvent(beats, t - ph * 0.12), d = t - e;
    if (d < 0 || d > BM.beat * 1.2) return { drive: 0, heave: 0.5 };
    const u = d / BM.beat;
    return { drive: Math.exp(-u * 6), heave: smooth(span(u, 0.15, 0.75)) };
}
function digger(ctx, t, ch, P, x, y, s, beats, ph, o = {}) {
    fig(ctx, ch, tt => { const g = dig(tt, beats, ph);
        const p = scared(tt, P, { x, y, s, expr: o.expr || 'anger', light: o.light || TORCH, lookAt: o.lookAt ?? 0.4, shake: 0.2,
            pose: { yaw: o.yaw ?? 0.35, pitch: 0.25 - g.heave * 0.25, lean: 0.22 - g.heave * 0.3 + g.drive * 0.08, mouthOpen: 0.3 + g.drive * 0.4,
                armR: arm(lerp(80, 150, g.heave), lerp(120, -170, g.heave), 1), handR: { ...H_GRIP, prop: 'shovel', rot: lerp(1.2, -1.9, g.heave) },
                armL: arm(lerp(20, 60, g.heave), lerp(40, -60, g.heave), -1), handL: H_GRIP } });
        if (o.sil) p.sil = o.sil; return p; }, t);
}
// ---- S19 the graves are opened (25.075 - 26.866)
shot(B(14), B(15), (ctx, lt, t) => {
    const beats = beatsIn(B(14), B(15));
    const cam = musicCam({ x: 0, y: 20 - lt * 30, z: 1.0 + lt * 0.06 }, t, { shake: 26, punch: 0.07 });
    scene(ctx, cam, [
        [0.2, () => vSky(ctx, t, Object.assign({}, SKY_GRAVE, { moon: { x: 780, y: 520, r: 300 }, clouds: [[2, 200, 380, 1.0, 16, 0.9], [4, 900, 980, 0.8, -12, 0.8], [6, 420, 120, 0.7, 8, 0.6]] }))],
        [0.4, () => { bats(ctx, t, { x: 780, y: 520, r: 380, n: 14, s: 0.6, seed: 41 }); hills(ctx, 1150, 14, '#22060e', { amp: 50, trees: 30 }); church(ctx, 190, 1210, 0.4, t, { red: 1, col: '#10040a', rim: RIM_RED, lit: 0.8, bell: Math.sin(t * 3) * 0.2 }); }],
        [0.6, () => { graveRows(ctx, t, 1260, 0.6, 51, { rim: RIM_RED, col: '#12040a', n: 10, x0: -200, dx: 170 }); fogLayer(ctx, t, 1230, 220, '#7a2a36', 0.5, 22, 9, 1.4);
            // a ring of torch-bearers behind the grave
            const C = crowd(8, 210);
            [[120, 1500, 0.5, 0], [300, 1470, 0.48, 1], [760, 1470, 0.48, 2], [940, 1500, 0.5, 3], [530, 1440, 0.44, 4]].forEach(([x, y, s, i]) =>
                fig(ctx, C[i], tt => scared(tt, per(200 + i), { x, y, s, expr: i % 2 ? 'dread' : 'stern', light: TORCH, lookAt: (540 - x) / 700, shake: 0.4, pose: Object.assign({ yaw: (540 - x) / 1400, pitch: 0.15 }, i === 4 ? ARMS.cross() : ARMS.torchUp(x < 540 ? 1 : -1)) }), t));
            [120, 300, 760, 940].forEach((x, i) => warmPool(ctx, x, 1520, 300, t, i, 0.3)); }],
        [1.0, () => {
            dirtGround(ctx, 1560, '#140508', 17, { top: '#4a1a1c', n: 110, lit: 'rgba(255,130,80,0.12)' });
            // spoil heaps either side, the open pit in the middle
            mound(ctx, 160, 1800, 420, 170, '#1e0a0a', { top: '#5a2a22' }); mound(ctx, 930, 1790, 400, 160, '#1e0a0a', { top: '#5a2a22' });
            graveCross(ctx, 880, 1640, 1.0, 0.35, '#0a0206', { rim: RIM_RED });     // the pulled-up cross leaning on a heap
            ctx.fillStyle = '#050102'; ctx.beginPath(); ctx.moveTo(280, 1700); ctx.lineTo(800, 1700); ctx.lineTo(840, 1820); ctx.lineTo(240, 1820); ctx.closePath(); ctx.fill();
            // diggers waist-deep in the pit
            digger(ctx, t, crowd(8, 220)[0], per(221), 400, 2120, 1.05, beats, 0, { yaw: 0.4, lookAt: 0.5 });
            digger(ctx, t, crowd(8, 220)[3], per(222), 690, 2140, 1.1, beats, 1.5, { yaw: -0.4, lookAt: -0.5, light: TORCHR });
            // front lip of the pit hides their legs
            ctx.fillStyle = '#1a0808'; ctx.beginPath(); ctx.moveTo(-200, 1820); ctx.quadraticCurveTo(540, 1790, 1300, 1820); ctx.lineTo(1300, 2400); ctx.lineTo(-200, 2400); ctx.fill();
            ctx.strokeStyle = 'rgba(255,120,80,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-200, 1820); ctx.quadraticCurveTo(540, 1790, 1300, 1820); ctx.stroke();
            beats.forEach((b, i) => { dirtBurst(ctx, t, b + 0.12, i % 2 ? 700 : 380, 1720, 0.55, 60 + i, 40); });
            crumbs(ctx, t, [250, 1500, 600, 300], 30, 5, '#3a1a12');
        }],
        [1.35, () => { torchPole(ctx, 60, 2050, 1.5, t, 3); torchPole(ctx, 1030, 2080, 1.5, t, 7); grassFG(ctx, 1980, t, 12, '#030102', 120); }],
    ]);
    emberRise(ctx, t, 40, 0.6, 21, [0, 1100, W, 900]);
}, { flash: 0.6, flashCol: '255,215,200', post: { grade: 'rgba(120,20,20,0.22)' } });

// ---- S20 POV from inside the grave (26.866 - 28.657)
shot(B(15), B(16), (ctx, lt, t) => {
    const beats = beatsIn(B(15), B(16)), hit = pulseAt(beats, t, 0.1);
    const z = 1.0 + lt * 0.05 + hit * 0.02, sh = shake(t, 4 + hit * 16, 7, 11);
    ctx.save(); ctx.translate(W / 2 + sh.x, H * 0.42 + sh.y); ctx.scale(z, z); ctx.rotate(sh.r * 0.5 + Math.sin(t * 0.6) * 0.01); ctx.translate(-W / 2, -H * 0.42);
    // the opening: a quadrilateral of red sky high in frame
    const O = [[230, 240], [850, 240], [1000, 1250], [80, 1250]];
    ctx.save(); ctx.beginPath(); O.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.clip();
    vSky(ctx, t, Object.assign({}, SKY_GRAVE, { moon: { x: 560, y: 560, r: 200 }, clouds: [[3, 400, 800, 0.7, 20, 0.8]] }));
    bats(ctx, t, { x: 560, y: 560, r: 260, n: 10, s: 0.5, seed: 52 });
    // faces around the rim looking down into the grave (bodies foreshortened toward the sky)
    const L = { x: 0, warm: '#ffb45a', rim: '#ffb066', k: 1.15, cool: '#1a0608' };
    const peer = (ch, P, x, y, rot, s, expr, ex = {}) => fig(ctx, ch, tt => { const p = scared(tt, P, { x, y, s, expr, light: L, lookAt: 0, shake: 0.6, pose: Object.assign({ pitch: 0.35, yaw: 0, lean: 0.1 }, ex) }); p.tilt = rot; return p; }, t);
    const atHead = (hx, hy, rot, s) => [hx - 748 * s * Math.sin(rot), hy + 748 * s * Math.cos(rot)];
    let q = atHead(300, 640, 0.6, 1.3); peer(VC.baba, per(231), q[0], q[1], 0.6, 1.3, 'dread', { armR: arm(60, -200, 1), handR: { ...H_GRIP, prop: 'ocross' } });
    q = atHead(780, 620, -0.6, 1.3); peer(VC.priest, per(232), q[0], q[1], -0.6, 1.3, 'stern', { armL: arm(-60, -200, -1), handL: { ...H_GRIP, prop: 'candle' } });
    peer(VC.milos, per(233), 545, 1080 + 748 * 1.5, 0, 1.5, 'terror', ARMS.torchUp(1));
    ctx.restore();
    // the earth walls of the pit converging to the opening
    const wall = (pts, c0, c1) => { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.fill(); };
    wall([[-300, -300], [230, 240], [80, 1250], [-300, H + 300]], '#3a1a12', '#0c0404');
    wall([[1380, -300], [850, 240], [1000, 1250], [1380, H + 300]], '#2a120c', '#080202');
    wall([[-300, -300], [1380, -300], [850, 240], [230, 240]], '#1a0a08', '#2a120c');
    wall([[-300, H + 300], [80, 1250], [1000, 1250], [1380, H + 300]], '#3a1a0c', '#0a0302');
    // the coffin lid we lie on: its edge and brass cross at the bottom of frame
    ctx.fillStyle = '#3a2414'; ctx.beginPath(); ctx.moveTo(-100, 1720); ctx.lineTo(1180, 1660); ctx.lineTo(1180, 2100); ctx.lineTo(-100, 2100); ctx.fill(); ctx.strokeStyle = 'rgba(255,150,90,0.45)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-100, 1720); ctx.lineTo(1180, 1660); ctx.stroke();
    ctx.fillStyle = '#c8a050'; ctx.fillRect(520, 1700, 30, 260); ctx.fillRect(430, 1760, 210, 26); glow(ctx, 540, 1300, 700, '#ff8a3a', 0.18 * flick(t, 5));
    // strata, roots and stones in the walls
    const r = rngFrom(77); for (let i = 0; i < 70; i++) { const side = r(), x = side < 0.5 ? r() * 200 : 880 + r() * 200, y = 300 + r() * 1500; ctx.fillStyle = `rgba(${r() < 0.5 ? '90,60,40' : '10,4,2'},${0.3 + r() * 0.4})`; ellipse(ctx, x, y, 8 + r() * 30, 6 + r() * 16, r() * 3); ctx.fill(); }
    ctx.strokeStyle = 'rgba(60,40,25,0.8)'; ctx.lineWidth = 4; for (let i = 0; i < 6; i++) { const x0 = i < 3 ? 40 + i * 50 : 900 + (i - 3) * 50; ctx.beginPath(); ctx.moveTo(x0, 400 + i * 160); ctx.quadraticCurveTo(x0 + (i < 3 ? 60 : -60), 520 + i * 160, x0 + (i < 3 ? 20 : -20), 700 + i * 160); ctx.stroke(); }
    // torchlight spilling over the rim
    glow(ctx, 540, 1250, 600, '#ff7a2a', 0.25 * flick(t, 4));
    ctx.strokeStyle = 'rgba(255,140,80,0.5)'; ctx.lineWidth = 5; ctx.beginPath(); O.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.stroke();
    // a spade bites down toward the lens on each beat, raining soil
    beats.forEach((b, i) => { const u = span(t, b - 0.12, b + 0.25); if (u <= 0 || u >= 1) return; const k = Math.sin(u * Math.PI), sx = i % 2 ? 300 : 760;
        ctx.save(); ctx.translate(sx, 240 + k * 900); ctx.rotate(i % 2 ? 0.25 : -0.25); ctx.scale(1 + k * 1.6, 1 + k * 1.6);
        ctx.fillStyle = '#4a4c52'; ctx.beginPath(); ctx.moveTo(-60, -80); ctx.lineTo(60, -80); ctx.lineTo(56, 30); ctx.quadraticCurveTo(0, 80, -56, 30); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = '#3a1e10'; ctx.fillRect(-10, -400, 20, 320); ctx.restore(); });
    beats.forEach((b, i) => dirtBurst(ctx, t, b + 0.05, i % 2 ? 360 : 720, 900, 1.3, 80 + i, 60));
    crumbs(ctx, t, [150, 300, 780, 1600], 70, 9, '#2a140c');
    ctx.restore();
    vignette(ctx, 0.8);
}, { flash: 0.3, post: { grade: 'rgba(110,30,20,0.22)' } });

// ---- S21 Imperial officials arrive at the graveside (28.657 - 30.448)
shot(B(16), B(17), (ctx, lt, t) => {
    const arrive = easeOut(span(lt, 0, 0.75), 2);
    const cam = musicCam({ x: 30 - lt * 40, y: 0, z: 1.02 + lt * 0.05 }, t, { shake: 12 });
    scene(ctx, cam, [
        [0.2, () => vSky(ctx, t, Object.assign({}, SKY_GRAVE, { moon: { x: 300, y: 500, r: 330 }, clouds: [[5, 800, 340, 0.9, -16, 0.85], [1, 120, 900, 0.8, 10, 0.7]] }))],
        [0.4, () => { bats(ctx, t, { mode: 'stream', n: 12, y: 420, spread: 260, seed: 61, s: 0.7 }); hills(ctx, 1180, 21, '#22060e', { amp: 40, trees: 28 }); church(ctx, 820, 1250, 0.5, t, { red: 1, col: '#0e040a', rim: RIM_RED, lit: 0.9 }); fogLayer(ctx, t, 1230, 200, '#6a2030', 0.5, 20, 7, 1.3); }],
        [0.7, () => { dirtGround(ctx, 1320, '#100406', 23, { top: '#3a1418', n: 60 }); graveRows(ctx, t, 1360, 0.6, 62, { rim: RIM_RED, col: '#0e0208', n: 8 });
            // soldiers of the Imperial garrison with torches behind
            [[140, 1640], [330, 1610]].forEach(([x, y], i) => fig(ctx, villager(640 + i), tt => { const p = scared(tt, per(240 + i), { x, y, s: 0.55, expr: 'stern', light: TORCH, lookAt: 0.3, shake: 0.2, pose: Object.assign({ yaw: 0.3 }, ARMS.torchUp(1)) }); return p; }, t)); }],
        [1.0, () => {
            dirtGround(ctx, 1900, '#140508', 24, { top: '#4a1a1c', n: 40 });
            // the officials stride in from the right and stop at the edge of the open grave
            const X0 = lerp(1300, 620, arrive), X1 = lerp(1500, 880, arrive);
            figs(ctx, t, [
                { ch: VC.surgeon, z: 0, pose: tt => { const a = easeOut(span(tt - B(16), 0, 0.75), 2); const p = a < 1 ? walker(tt, per(251), { X: () => lerp(1500, 880, a), y: 2120, s: 1.05, step: BM.beat, light: TORCH }) : scared(tt, per(251), { x: 880, y: 2120, s: 1.05, expr: 'stern', light: TORCH, lookAt: -0.5, shake: 0.2 });
                    Object.assign(p, { yaw: -0.4, pitch: 0.18, lookX: -0.5, lookY: 0.4, flip: false }); p.armR = arm(130, 40, 1); p.handR = { ...H_GRIP, prop: 'lantern' }; return p; } },
                { ch: VC.officer, z: 1, pose: tt => { const a = easeOut(span(tt - B(16), 0, 0.75), 2); const p = a < 1 ? walker(tt, per(252), { X: () => lerp(1300, 620, a), y: 2250, s: 1.2, step: BM.beat, light: TORCH }) : scared(tt, per(252), { x: 620, y: 2250, s: 1.2, expr: 'stern', light: TORCH, lookAt: -0.4, shake: 0.15 });
                    Object.assign(p, { yaw: -0.35, pitch: 0.12, lookX: -0.4, lookY: 0.3 }); if (a >= 1) { p.armL = arm(-40, 30, -1); p.armR = arm(40, 34, 1); p.handL = H_FIST; p.handR = H_FIST; } return p; } },
            ]);
            // the pit edge in the foreground left, its darkness
            ctx.fillStyle = '#040101'; ctx.beginPath(); ctx.moveTo(-200, 2000); ctx.lineTo(380, 2010); ctx.lineTo(300, 2400); ctx.lineTo(-200, 2400); ctx.fill();
            mound(ctx, 60, 2010, 520, 120, '#1e0a0a', { top: '#5a2a22' });
            warmPool(ctx, 760, 2150, 600, t, 5, 0.35);
        }],
        [1.4, () => { torchPole(ctx, 1010, 2250, 1.7, t, 9); }],
    ]);
}, { flash: 0.5, post: { grade: 'rgba(110,30,20,0.2)' } });

// ---- S22 the coffin uncovered: the lid rattles, a spade pries it (30.448 - 31.787) -> FREEZE: a pale hand over the edge
function coffinPit(ctx, lt, t, o = {}) {
    const prs = o.pry ?? smooth(span(t, 31.25, 31.75));
    const cam = musicCam({ x: 0, y: 0, z: 1.04 + lt * 0.1 }, t, { shake: 14 });
    scene(ctx, cam, [
        [1.0, () => {
            // looking down into the pit: earth walls, the coffin lying at the bottom
            ctx.fillStyle = '#1a0a08'; ctx.fillRect(-300, -300, W + 600, H + 600);
            const g = ctx.createRadialGradient(540, 1150, 100, 540, 1150, 900); g.addColorStop(0, '#2a1208'); g.addColorStop(1, '#050101'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
            const r = rngFrom(81); for (let i = 0; i < 120; i++) { ctx.fillStyle = `rgba(${r() < 0.5 ? '80,50,30' : '0,0,0'},${0.2 + r() * 0.4})`; ellipse(ctx, r() * W, r() * H, 6 + r() * 26, 4 + r() * 14, r() * 3); ctx.fill(); }
            // coffin from above in perspective (lid hinged on the left)
            ctx.save(); ctx.translate(540, 1150); ctx.rotate(-0.08);
            const hex = () => { ctx.beginPath(); ctx.moveTo(-130, -520); ctx.lineTo(130, -520); ctx.lineTo(210, -300); ctx.lineTo(150, 520); ctx.lineTo(-150, 520); ctx.lineTo(-210, -300); ctx.closePath(); };
            ctx.fillStyle = '#0a0503'; ctx.save(); ctx.translate(18, 30); hex(); ctx.fill(); ctx.restore();
            hex(); ctx.fillStyle = '#1a0c06'; ctx.fill();
            // the lid: rattles, then lifts on the right edge
            const jit = (o.rattle ?? 1) * (Math.sin(t * 70) * 3 + fbm(t * 30, 2) * 5);
            ctx.save(); ctx.translate(-210 + jit, 0); ctx.transform(1 - prs * 0.35, -prs * 0.05, 0, 1, 0, 0); ctx.translate(210, -prs * 30);
            hex(); const lg = ctx.createLinearGradient(-200, 0, 200, 0); lg.addColorStop(0, '#3a2414'); lg.addColorStop(0.5, '#6a4426'); lg.addColorStop(1, '#3a2414'); ctx.fillStyle = lg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 50, -500); ctx.lineTo(i * 46, 500); ctx.stroke(); }
            ctx.fillStyle = '#c8a050'; ctx.fillRect(-12, -330, 24, 300); ctx.fillRect(-90, -250, 180, 24); ctx.save(); ctx.translate(0, -100); ctx.rotate(-0.35); ctx.fillRect(-60, -10, 120, 20); ctx.restore();
            ctx.restore();
            // the dark gap opening along the right edge as the lid lifts
            if (prs > 0.02) { ctx.fillStyle = '#000'; ctx.beginPath(); ctx.moveTo(130, -520); ctx.lineTo(210 , -300); ctx.lineTo(150, 520); ctx.lineTo(150 - 160 * prs, 520); ctx.lineTo(210 - 180 * prs, -300); ctx.lineTo(130 - 150 * prs, -520); ctx.closePath(); ctx.fill(); }
            ctx.restore();
            // the spade wedged under the lid
            ctx.save(); ctx.translate(820, 1180 - prs * 40); ctx.rotate(-0.9 - prs * 0.25); ctx.fillStyle = '#3a1e10'; ctx.fillRect(0, -12, 700, 24); ctx.fillStyle = '#5c6068'; ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(-120, -36); ctx.quadraticCurveTo(-150, 0, -120, 36); ctx.lineTo(0, 40); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
            // torchlight from above, soil trickling
            glow(ctx, 300, 300, 1100, '#ff7a2a', 0.5 * flick(t, 2)); glow(ctx, 900, 200, 800, '#ff6a2a', 0.35 * flick(t, 6));
            crumbs(ctx, t, [100, 0, 880, 1500], 50, 14, '#3a1e12');
            // the diggers' shadows across the coffin
            ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(250, 600, 220, 90, 0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(880, 700, 200, 80, -0.3, 0, TAU); ctx.fill();
        }],
    ]);
    // the knocking from inside: dust jumps on the kicks
    const kk = kickEnv(t, 0.08); if (kk > 0.1) dirtBurst(ctx, t, lastEvent(EVT('kick'), t), 540, 1100, 0.4, Math.floor(t * 3), 24);
}
shot(B(17), BM.freezes[2][0], (ctx, lt, t) => coffinPit(ctx, lt, t), { flash: 0.3, post: { grade: 'rgba(100,30,20,0.2)' }, freezeX: 640, freezeY: 1100,
    freezeFx: (ctx, u, t) => {   // a pale hand slides out over the coffin edge; two points of light in the gap
        const k = easeOut(span(u, 0, 0.45), 3);
        ctx.save(); ctx.translate(640, 1100); ctx.rotate(-0.08 + 1.75); ctx.globalAlpha = Math.min(1, k * 1.5);
        graveHand(ctx, 0, 140, 0.9, t, 0.4 + k * 0.45, { grab: 0.15 + 0.3 * k, skin: '#c6ccc2' }); ctx.restore();
        [-1, 1].forEach(s => { glow(ctx, 640 + s * 22, 800, 40, '#ff2a1a', 0.9 * k); ctx.fillStyle = `rgba(255,120,90,${k})`; ellipse(ctx, 640 + s * 22, 800, 7, 3); ctx.fill(); });
    } });
shot(BM.freezes[2][0], BM.freezes[2][1], (ctx, lt, t) => coffinPit(ctx, lt, t));

// ---- S24 shocked close-ups on the beat (32.227 - 34.030)
function closeUp(ctx, t, lt, ch, P, o) {
    const cam = musicCam({ x: 0, y: 0, z: 1.0 + lt * 0.12 }, t, { shake: 18, punch: 0.06 });
    scene(ctx, cam, [
        [0.3, () => { vSky(ctx, t, Object.assign({}, SKY_GRAVE, { moon: { x: o.mx ?? 820, y: 520, r: 260 }, clouds: [[o.seed || 1, 200, 700, 0.9, 20, 0.85]] })); bats(ctx, t, { mode: 'stream', n: 8, y: 520, spread: 200, seed: 70 + (o.seed || 0), s: 0.7 }); }],
        [0.5, () => { hills(ctx, 1500, 30 + (o.seed || 0), '#1a040a', { amp: 40, trees: 24 }); fogLayer(ctx, t, 1500, 300, '#6a2030', 0.55, 24, 3, 1.4); }],
        [1, () => {
            fig(ctx, ch, tt => { const p = scared(tt, P, Object.assign({ x: 540, y: 2400, s: 2.6, light: { x: o.lx ?? -0.4, warm: '#ff9a5a', rim: '#ff6a4a', k: 1.2, cool: '#140206' }, lookAt: o.look ?? 0, shake: 1.2, hitK: 'beat' }, o.fig)); if (o.after) o.after(p, tt); return p; }, t);
            // red underlight from the open coffin
            glow(ctx, 540, 2100, 900, '#ff2a1a', 0.22);
        }],
    ]);
}
const CU = [32.227, ...beatsIn(32.3, 34.03).slice(0, 3), B(19)];
[[VC.officer, 261, { expr: 'shock', pose: { yaw: 0.15, pitch: 0.12, lookY: 0.5 } }, 1, 760],
 [VC.surgeon, 262, { expr: 'shock', pose: Object.assign({ yaw: -0.2, pitch: 0.1, lookY: 0.5 }, ARMS.recoil()) }, 2, 260],
 [VC.baba, 263, { expr: 'terror', pose: Object.assign({ yaw: 0.2 }, ARMS.mouthCover()) }, 3, 820],
 [VC.milos, 264, { expr: 'terror', pose: Object.assign({ yaw: -0.15, pitch: -0.05 }, ARMS.torchUp(1)) }, 4, 300]].forEach(([ch, sd, f, seed, mx], i) => {
    shot(CU[i], CU[i + 1], (ctx, lt, t) => closeUp(ctx, t, lt, ch, per(sd), { fig: f, seed, mx, lx: i % 2 ? 0.4 : -0.4 }), { flash: i ? 0.25 : 0.5, post: { grade: 'rgba(120,20,20,0.22)' } });
});

// the body in its coffin, seen from above: grey-rosy skin, shroud, blood at the lips (drawn as a standing figure seen frontally)
function corpseTop(ctx, t, x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const hex = () => { ctx.beginPath(); ctx.moveTo(-170, -660); ctx.lineTo(170, -660); ctx.lineTo(270, -380); ctx.lineTo(200, 660); ctx.lineTo(-200, 660); ctx.lineTo(-270, -380); ctx.closePath(); };
    hex(); ctx.fillStyle = '#4a2c16'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    ctx.save(); ctx.scale(0.88, 0.94); hex(); ctx.fillStyle = '#120806'; ctx.fill(); ctx.clip();
    // shroud linen
    ctx.fillStyle = '#cfc6b0'; ctx.beginPath(); ctx.moveTo(-200, -300); ctx.quadraticCurveTo(0, -360, 200, -300); ctx.lineTo(170, 700); ctx.lineTo(-170, 700); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,50,0.45)'; ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-160 + i * 40, -280); ctx.quadraticCurveTo(-150 + i * 40 + Math.sin(i) * 20, 200, -150 + i * 38, 700); ctx.stroke(); }
    ctx.restore();
    // the dead man, arms crossed over the chest, head on a straw pillow
        fig(ctx, VC.revenant, tt => { const p = idle(tt, per(270), { x: 0, y: 330, s: 1.08, light: o.light || { x: -0.3, warm: '#ffb070', rim: '#ff9a6a', k: 1.0, cool: '#100406' }, noReact: true,
        pose: { yaw: 0, pitch: 0, head: 0, bob: 0, armL: arm(60, 20, -1), armR: arm(-60, 10, 1), handL: H_REL, handR: H_REL, lidL: o.lid ?? 0.02, lidR: o.lid ?? 0.02, mouthOpen: 0.22, mouthWide: 0.1 } });
        p.drip = o.drip ?? 1; p.eyeGlow = o.eyeGlow || 0; return p; }, t);
    ctx.restore();
}
// ---- S25 the surgeon kneels with his lantern and lifts the shroud (34.030 - 35.821)
shot(B(19), B(20), (ctx, lt, t) => {
    const lift = smooth(span(lt, 0.3, 1.1));
    const cam = musicCam({ x: 0, y: 0, z: 1.02 + lt * 0.05 }, t, { shake: 10 });
    scene(ctx, cam, [
        [0.25, () => vSky(ctx, t, Object.assign({}, SKY_GRAVE, { moon: { x: 820, y: 360, r: 220 }, clouds: [[7, 300, 400, 0.8, 14, 0.85]] }))],
        [0.5, () => { hills(ctx, 960, 31, '#1e060c', { amp: 40, trees: 30 }); graveRows(ctx, t, 1030, 0.5, 71, { rim: RIM_RED, col: '#12040a', n: 10 }); fogLayer(ctx, t, 1000, 220, '#6a2030', 0.5, 22, 5, 1.3);
            // onlookers behind, the officer with a handkerchief to his nose
            fig(ctx, VC.officer, tt => scared(tt, per(281), { x: 820, y: 1500, s: 0.85, expr: 'dread', light: TORCH, lookAt: -0.5, shake: 0.4, pose: Object.assign({ yaw: -0.35, pitch: 0.2 }, ARMS.mouthCover()) }), t);
            fig(ctx, VC.priest, tt => scared(tt, per(282), { x: 520, y: 1470, s: 0.8, expr: 'dread', light: TORCHR, lookAt: 0.2, shake: 0.4, pose: Object.assign({ yaw: 0.35, pitch: 0.2 }, ARMS.cross()) }), t); }],
        [1.0, () => {
            dirtGround(ctx, 1450, '#140508', 34, { top: '#3a1418', n: 50 });
            // the open coffin tilted toward camera at the bottom of the frame
            ctx.save(); ctx.translate(620, 1860); ctx.transform(1, 0, -0.2, 0.56, 0, 0); corpseTop(ctx, t, 0, 0, 1.15, { drip: 1 });
            // shroud flap peeling back from the face
            ctx.fillStyle = '#d6cdb6'; ctx.beginPath(); ctx.moveTo(-220, -700 + lift * 500); ctx.quadraticCurveTo(0, -760 + lift * 480, 220, -700 + lift * 500); ctx.lineTo(220, 100); ctx.lineTo(-220, 100); ctx.fill(); ctx.strokeStyle = 'rgba(90,70,50,0.6)'; ctx.lineWidth = 4; ctx.stroke();
            ctx.restore();
            // the surgeon kneeling at its head with a lantern
            fig(ctx, VC.surgeon, tt => scared(tt, per(283), { x: 220, y: 1880, s: 1.2, expr: lift > 0.6 ? 'shock' : 'stern', light: { x: 0.7, warm: '#ffc070', rim: '#ffcf8a', k: 1.15, cool: '#140806' }, lookAt: 0.6, shake: 0.3,
                pose: { kneel: 1, yaw: 0.45, pitch: 0.3, lookY: 0.6, armR: arm(240, -40 - lift * 80, 1), handR: H_GRIP, armL: arm(160, 40, -1), handL: { ...H_GRIP, prop: 'lantern' } } }), t);
            glow(ctx, 430, 1680, 500, '#ffb050', 0.35 * flick(t, 8));
        }],
        [1.3, () => grassFG(ctx, 2000, t, 19, '#030102', 120)],
    ]);
}, { flash: 0.2, post: { grade: 'rgba(110,40,20,0.2)' } });

// ---- S26 overhead: the body looks fresh, blood at the lips; push in to the mouth (35.821 - 37.612)
shot(B(20), B(21), (ctx, lt, t) => {
    const u = easeInOut(span(lt, 0, 1.75), 2), z = lerp(1.0, 2.3, u) * (1 + 0.04 * decayFrom('impact', t, 0.25));
    const fy = lerp(1000, 520, u);
    const sh = shake(t, 3 + 24 * decayFrom('thud', t, 0.25), 4, 11);
    ctx.save(); ctx.translate(W / 2 + sh.x, H * 0.45 + sh.y); ctx.scale(z, z); ctx.rotate(lerp(-0.04, 0.02, u)); ctx.translate(-540, -fy);
    ctx.fillStyle = '#0c0503'; ctx.fillRect(-500, -500, W + 1000, H + 1000);
    const r = rngFrom(91); for (let i = 0; i < 160; i++) { ctx.fillStyle = `rgba(${r() < 0.5 ? '70,40,24' : '0,0,0'},${0.3 + r() * 0.4})`; ellipse(ctx, -200 + r() * 1500, -200 + r() * 2400, 8 + r() * 30, 5 + r() * 16, r() * 3); ctx.fill(); }
    corpseTop(ctx, t, 540, 1260, 1.25, { drip: 1, light: { x: -0.2, warm: '#ffc080', rim: '#ffb080', k: 1.15, cool: '#100406' } });
    // torch flames at the frame edges, lantern hand
    glow(ctx, 80, 500, 700, '#ff7a2a', 0.35 * flick(t, 3)); glow(ctx, 1000, 900, 600, '#ff6a2a', 0.3 * flick(t, 9));
    ctx.restore();
    // a fresh drop of blood rolls from the lip corner near the end
    const dk = span(lt, 1.0, 1.75); if (dk > 0) { const dy = 1000 + easeIn(dk, 2) * 260; glow(ctx, 520, dy, 50, '#ff1a10', 0.4 * dk); ctx.fillStyle = '#8a0a0e'; ellipse(ctx, 520, dy, 9 + dk * 5, 13 + dk * 8); ctx.fill(); }
    vignette(ctx, 0.75);
}, { flash: 0.55, flashCol: '255,200,190', post: { grade: 'rgba(110,20,20,0.18)' } });

// ---- S27 stop-time: the stake is raised against the moon (37.612 - 39.403)
shot(B(21), B(22), (ctx, lt, t) => {
    const hits = [37.612, 37.96, 38.28], hk = pulseAt(hits, t, 0.14), n = hits.filter(h => t >= h).length;
    const z = 1.0 + n * 0.06 + hk * 0.04 + easeIn(span(t, 38.4, 39.4), 2) * 0.15;
    const cam = musicCam({ x: 0, y: 0, z }, t, { shake: 6, punch: 0.02 });
    const raise = easeOut(span(lt, 0, 0.5), 2);
    scene(ctx, cam, [
        [0.15, () => { vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 540, y: 820, r: 520 }, clouds: [[2, 120, 1300, 1.0, 12, 0.9], [3, 980, 300, 0.8, -10, 0.7]] }));
            bats(ctx, t, { x: 540, y: 800, r: 640, n: 24, s: 0.8, seed: 91, speed: 1.6 }); }],
        [1.0, () => {
            // low angle silhouettes: a man lifts the stake and the mallet high, the priest raises his cross
            ctx.fillStyle = '#060104'; ctx.beginPath(); ctx.moveTo(-300, 1750); ctx.quadraticCurveTo(540, 1620, 1400, 1760); ctx.lineTo(1400, 2600); ctx.lineTo(-300, 2600); ctx.fill();
            fig(ctx, VC.milos, tt => { const p = scared(tt, per(291), { x: 560, y: 2480, s: 1.55, expr: 'resolve', light: BLOOD, lookAt: 0, shake: 0.3,
                pose: { yaw: 0.1, pitch: -0.25, armL: arm(-150, lerp(-60, -420, raise), -1), handL: { ...H_GRIP, prop: 'stake', }, armR: arm(170, lerp(-20, -380, raise), 1), handR: { ...H_GRIP, prop: 'hammer', rot: -1.6 } } }); p.stakeRot = 0; p.sil = '#070104'; return p; }, t);
            fig(ctx, VC.priest, tt => { const p = scared(tt, per(292), { x: 150, y: 2400, s: 1.5, expr: 'stern', light: BLOOD, lookAt: 0.4, shake: 0.2, pose: { yaw: 0.4, armR: arm(160, -330, 1), handR: { ...H_GRIP, prop: 'ocross' } } }); p.sil = '#070104'; return p; }, t);
            fig(ctx, VC.surgeon, tt => { const p = scared(tt, per(293), { x: 960, y: 2420, s: 1.5, expr: 'stern', light: BLOOD, lookAt: -0.4, shake: 0.2, pose: { yaw: -0.4 } }); p.sil = '#070104'; return p; }, t);
            // a rim of red moonlight on the stake point
            glow(ctx, 380, 900, 140, '#ff3a1a', 0.3 + hk * 0.4);
        }],
    ]);
    ashFall(ctx, t, 30, 0.3, 17, '255,140,120');
}, { flash: 0.4, post: { grade: 'rgba(130,10,20,0.28)' } });
