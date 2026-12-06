// ============================================================================
// PART C · 37.895 – 55.94 s : the procession to the capital, the climax in F minor, the king's fall.
// ============================================================================
'use strict';

// a crown on its own (for the fall)
function crownObj(ctx, x, y, s, rot, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = '#8e1420'; ctx.strokeStyle = MGP.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-80, -40); ctx.bezierCurveTo(-74, -150, 74, -150, 80, -40); ctx.closePath(); ctx.fill(); ctx.stroke();
    const g = ctx.createLinearGradient(0, -120, 0, 40); g.addColorStop(0, '#fff2b8'); g.addColorStop(0.45, '#e2b450'); g.addColorStop(1, '#7a4a14');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-86, 40); ctx.lineTo(-90, -40); for (let i = 0; i <= 6; i++) ctx.lineTo(-90 + i * 30, i % 2 ? -50 : -96); ctx.lineTo(86, 40); ctx.quadraticCurveTo(0, 60, -86, 40); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff4c8'; for (let i = 0; i <= 6; i += 2) { ellipse(ctx, -90 + i * 30, -104, 8, 8); ctx.fill(); }
    [[-44, '#c8202a'], [0, '#2a6ac8'], [44, '#1a9a5a']].forEach(([dx, c]) => { ctx.fillStyle = c; ellipse(ctx, dx, 6, 11, 13); ctx.fill(); ctx.stroke(); });
    ctx.restore();
    glow(ctx, x, y - 20 * s, 160 * s, '#ffd27a', 0.35);
}
// the capital: Antananarivo on its ridge, houses stacked on the slopes, the Rova on the summit
function capitalHill(ctx, t, o = {}) {
    const cx = o.x ?? 540, top = o.top ?? 900, base = o.base ?? 1400, s = o.s ?? 1;
    ctx.fillStyle = o.hill || '#1e0c18'; ctx.beginPath(); ctx.moveTo(-400, base + 200); ctx.lineTo(-400, base); ctx.bezierCurveTo(cx - 500 * s, base - 60, cx - 260 * s, top + 40, cx - 90 * s, top); ctx.lineTo(cx + 90 * s, top); ctx.bezierCurveTo(cx + 260 * s, top + 40, cx + 500 * s, base - 60, 1480, base); ctx.lineTo(1480, base + 200); ctx.closePath(); ctx.fill();
    // houses on the slopes, row by row (back rows first), windows lit
    const r = rngFrom(o.seed || 77);
    for (let row = 0; row < 6; row++) { const yy = top + 90 + row * (base - top) / 6, half = 120 * s + row * 95 * s, n = 3 + row * 2;
        for (let i = 0; i < n; i++) { const x = cx - half + (i + 0.5) * 2 * half / n + (r() - 0.5) * 30; if (Math.abs(x - cx) < 70 * s && row < 1) continue;
            merinaHouse(ctx, x, yy + (r() - 0.5) * 16, (0.16 + row * 0.025) * s, { t, seed: row * 20 + i, side: x < cx ? 1 : -1, lit: o.lit ?? 0.9, fog: o.fog || '#2a1020', fogK: 0.35 - row * 0.04, rich: r() < 0.3 }); } }
    rova(ctx, cx, top + 10, 0.36 * s, t, { lit: o.rovaLit ?? 1, fog: o.fog || '#2a1020', fogK: 0.2, palisade: true });
}
// streams of torches climbing the switchback paths to the palace
function torchStreams(ctx, t, cx, top, base, s, n, k = 1) {
    for (let p = 0; p < 4; p++) {
        const side = p % 2 ? 1 : -1, off = p < 2 ? 0 : 0.5;
        for (let i = 0; i < n; i++) {
            const u = ((i / n) + t * 0.05 * k + off * 0.1) % 1;     // 0 at the bottom, 1 at the summit
            const zig = Math.sin(u * Math.PI * 3 + p) * (1 - u) * 260 * s;
            const x = cx + side * (40 + (1 - u) * 520 * s) * (p < 2 ? 1 : 0.55) + zig * 0.3, y = lerp(base + 40, top + 80, u);
            const fl = 0.7 + 0.3 * Math.sin(t * 13 + i * 3 + p);
            ctx.fillStyle = `rgba(255,${160 + 60 * fl | 0},80,${0.9 * fl})`; ellipse(ctx, x, y, 3.2 * s, 5 * s); ctx.fill();
            if (i % 3 === 0) glow(ctx, x, y, 40 * s, '#ff9a40', 0.25 * fl);
        }
    }
}

// ---------------------------------------------------------------- 37.895 – 39.699  she carries the dead queen's belongings
shot(B(21), B(22), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: 200, z: 1.55 }], [B(1), { x: 0, y: 150, z: 1.4 }]], tl, t, { kick: 0.004 });
    L(ctx, c, 0.25, () => skyMG(ctx, t, 'blood', { moonX: 820, moonY: 520, moonR: 90, nClouds: 5, cseed: 30 }));
    L(ctx, c, 0.4, () => ghostQueen(ctx, t, 820, 1500, 0.55, { a: 0.35, lid: 0.4, armUp: 0.2, core: 0.5 }));
    L(ctx, c, 0.6, () => { ridge(ctx, 1260, 140, 31, '#2a0c18'); groundMG(ctx, 1300, 1920, t, { top: '#3a1418', bot: '#12060a' });
        crowdField(ctx, t, [{ y: 1420, s: 0.45, n: 16, fogK: 0.3, light: 0.6 }], { fog: '#3a1020', seed: 101 }); crowdTorches(ctx, t, 5, 1360, 0.6, { seed: 31 }); });
    L(ctx, c, 1.0, () => {
        // the red royal parasol carried behind her (the late queen's)
        const px = 820 + Math.sin(t * 2) * 6, py = 920 + Math.sin(t / BEAT * Math.PI) * 6;
        ctx.strokeStyle = '#2a180c'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 20, py + 900); ctx.stroke();
        ctx.fillStyle = '#a0182a'; ctx.beginPath(); ctx.moveTo(px - 260, py + 60); ctx.quadraticCurveTo(px, py - 140, px + 260, py + 60); for (let k = 0; k <= 8; k++) ctx.quadraticCurveTo(px + 260 - k * 65 - 32, py + 100, px + 260 - (k + 1) * 65, py + 60); ctx.closePath(); ctx.fill(); ctx.strokeStyle = MGP.ink; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = MGP.gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(px - 250, py + 64); ctx.quadraticCurveTo(px, py + 30, px + 250, py + 64); ctx.stroke();
        person(ctx, mg(811, { male: true }), D(811, 860, 1980, 1.15, LT.blood, { move: 'possessed', k: 0.6, flip: true }), t);
        // the carrier: basket of the queen's things on her head, eyes rolled up
        const ch = mg(810, { male: false, over: { cloth: '#7a1e26' } });
        person(ctx, ch, tt => { const p = D(810, 470, 1990, 1.3, LT.blood, { move: 'carry', k: 1 })(tt); p.lidL = 0.3; p.lidR = 0.3; p.lookY = -1; p.mouthOpen = 0.15;
            p.prop = { after: (cx, Bd) => { const h = V.add(Bd.headC, [0, -150]); cx.save(); cx.translate(h[0], h[1]); basketMG(cx, 0, 30, 1.5, '#b08a4a');
                cx.fillStyle = '#9a1824'; cx.beginPath(); cx.moveTo(-70, -20); cx.quadraticCurveTo(0, -70, 70, -20); cx.lineTo(60, 10); cx.lineTo(-60, 10); cx.closePath(); cx.fill(); cx.fillStyle = MGP.gold; ellipse(cx, -10, -36, 10, 10); cx.fill(); ellipse(cx, 24, -30, 8, 8); cx.fill(); cx.restore(); glow(cx, h[0], h[1] - 20, 140, '#ffd27a', 0.3); } };
            return p; }, t);
    });
    airMotes(ctx, t, 50, '#ff9a70', 0.5, 13);
}, { post: { grade: GRADES.blood } });

// 39.699 – 41.504  the procession on the ridge road, the capital far away on its hill
shot(B(22), B(23), (ctx, tl, t) => {
    const c = cam([[0, { x: -40, y: 0, z: 1.0 }], [B(1), { x: 40, y: -30, z: 1.06 }]], tl, t, {});
    L(ctx, c, 0.2, () => skyMG(ctx, t, 'blood', { moonX: 260, moonY: 420, moonR: 70, nClouds: 6, cseed: 33 }));
    L(ctx, c, 0.35, () => { capitalHill(ctx, t, { x: 760, top: 860, base: 1080, s: 0.45, hill: '#2a0e1c', fog: '#4a1a2a', lit: 0.7 }); torchStreams(ctx, t, 760, 860, 1080, 0.45, 18); });
    L(ctx, c, 0.6, () => {
        ridge(ctx, 1150, 120, 35, '#1e0814');
        // the ridge road: the column of dancers walks left to right along it, torches above
        const sh = (t - B(22)) * 70;
        crowdField(ctx, t, [{ y: 1200, s: 0.3, n: 34, x0: -400 + sh, x1: 1300 + sh, fogK: 0.25, light: 0.6, jit: 20 }], { fog: '#3a1020', seed: 121 });
        crowdTorches(ctx, t, 10, 1100, 0.45, { seed: 41, x0: -300 + sh, x1: 1300 + sh });
        ctx.fillStyle = '#1a0810'; ctx.fillRect(-400, 1215, 1880, 900);
    });
    L(ctx, c, 0.9, () => { groundMG(ctx, 1380, 1920, t, { top: '#2a0c14', bot: '#0e0408' }); const sh = (t - B(22)) * 120;
        crowdField(ctx, t, [{ y: 1520, s: 0.55, n: 14, x0: -500 + sh, x1: 1300 + sh, light: 0.7 }], { seed: 122 }); crowdTorches(ctx, t, 6, 1380, 0.8, { seed: 42, x0: -400 + sh, x1: 1300 + sh }); });
    L(ctx, c, 1.05, () => { const sh = (t - B(22)) * 170; crowdField(ctx, t, [{ y: 1860, s: 0.85, n: 7, x0: -600 + sh, x1: 1200 + sh, light: 0.9, sil: '#0a0306' }], { seed: 123 }); crowdTorches(ctx, t, 3, 1560, 1.1, { seed: 43, x0: -500 + sh, x1: 1100 + sh }); });
    impactBloom(ctx, t, 39.2481, '#ffb0a0', 0.15, 0.4);
}, { post: { grade: GRADES.blood } });

// 41.504 – 43.308  low angle: bare feet hit the road on every kick, dust rises, the queen's face in the clouds
shot(B(23), B(24), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: 220, z: 1.2 }], [B(1), { x: 0, y: 200, z: 1.28 }]], tl, t, { kick: 0.008 });
    L(ctx, c, 0.2, () => { skyMG(ctx, t, 'blood', { moonX: 760, moonY: 560, moonR: 60, nClouds: 7, cseed: 36 }); });
    L(ctx, c, 0.3, () => ghostQueen(ctx, t, 540, 1700, 0.55, { a: 0.4, lid: 0.55, core: 0.45, eyes: 1.5, hue: 330, sat: 1.3 }));
    L(ctx, c, 1.0, () => {
        groundMG(ctx, 1600, 1920, t, { top: '#4a1e1a', bot: '#1a0a08' });
        // walkers seen low: their feet land on the beat (the walker's own step grid = beats)
        const xs = [-60, 180, 420, 660, 900, 1140];
        xs.forEach((x0, i) => person(ctx, mg(830 + i, { male: i % 2 === 0 }), Wk(830 + i, tt => x0 + (tt - B(23)) * 150 - (i % 2) * 40, 1700 + (i % 3) * 30, 1.25, LT.blood, {}), t, { shA: 0.4 }));
        const te = lastEv('kick', t), u = t - te;
        if (u < 0.4) smokeMG(ctx, t, 540, 1720, 1100 * (0.7 + u), 140, 0.45 * (1 - u / 0.4), Math.floor(te * 7), '#a05a40');
    });
}, { post: { grade: GRADES.blood } });

// 43.308 – 45.113  crane up over the crest on the riser: the capital, the palace, the river of torches
shot(B(24), B(25), (ctx, tl, t) => {
    const u = easeInOut(span(t, B(24), B(25)), 2);
    const c = { x: 0, y: lerp(520, -100, u), z: lerp(1.25, 1.0, u), r: 0 };
    L(ctx, c, 0.2, () => skyMG(ctx, t, 'blood', { moonX: 540, moonY: 380, moonR: 100, nClouds: 6, cseed: 38 }));
    L(ctx, c, 0.4, () => { capitalHill(ctx, t, { x: 540, top: 820, base: 1180, s: 0.75, hill: '#260c1a', fog: '#4a1a2a' }); torchStreams(ctx, t, 540, 820, 1180, 0.75, 22, 1 + u); });
    L(ctx, c, 0.75, () => { ridge(ctx, 1320, 60, 40, '#160610'); crowdTorches(ctx, t, 12, 1300, 0.5, { seed: 44 }); crowdField(ctx, t, [{ y: 1400, s: 0.4, n: 30, fogK: 0.2, light: 0.6 }], { fog: '#2a0c18', seed: 131 }); });
    L(ctx, c, 1.0, () => { ctx.fillStyle = '#0e0408'; ctx.beginPath(); ctx.moveTo(-200, 1640); ctx.quadraticCurveTo(540, 1560, 1280, 1640); ctx.lineTo(1280, 2400); ctx.lineTo(-200, 2400); ctx.closePath(); ctx.fill();
        crowdField(ctx, t, [{ y: 1780, s: 0.7, n: 9, light: 0.7, sil: '#12060a' }, { y: 1950, s: 0.9, n: 6, light: 0.8, sil: '#0a0306' }], { seed: 132, mood: u > 0.5 ? 'dance' : 'dance' }); });
}, { post: { grade: GRADES.blood } });

// ---------------------------------------------------------------- 45.113 – 46.917  CLIMAX (F minor): Antananarivo at night under a blood sky
shot(B(25), B(26), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: -120, z: 1.18 }], [B(1), { x: 0, y: -60, z: 1.05 }]], tl, t, { punch: 0.03 });
    L(ctx, c, 0.15, () => { skyMG(ctx, t, 'blood', { moonX: 540, moonY: 330, moonR: 150, nClouds: 7, cseed: 41 }); });
    L(ctx, c, 0.3, () => ghostQueen(ctx, t, 540, 1180, 0.62, { a: 0.6, armUp: 0.75, lid: 0.6, eyes: 1.6, core: 0.6, hue: 320, sat: 1.2 }));
    L(ctx, c, 0.45, () => { capitalHill(ctx, t, { x: 540, top: 860, base: 1300, s: 1.0, hill: '#200a16', fog: '#3a1020' }); torchStreams(ctx, t, 540, 860, 1300, 1.0, 26, 1.5); });
    L(ctx, c, 0.8, () => { groundMG(ctx, 1380, 1920, t, { top: '#2a0c14', bot: '#0e0408' }); crowdTorches(ctx, t, 10, 1400, 0.7, { seed: 45 });
        crowdField(ctx, t, [{ y: 1460, s: 0.42, n: 30, fogK: 0.15, light: 0.7 }, { y: 1600, s: 0.55, n: 22, light: 0.75 }], { fog: '#2a0c18', seed: 141, moves: 'stomp' }); });
    L(ctx, c, 1.0, () => crowdField(ctx, t, [{ y: 1850, s: 0.85, n: 8, light: 0.9, sil: '#0a0306' }], { seed: 142 }));
    impactBloom(ctx, t, B(25), '#ff8a70', 0.35, 0.6);
    airMotes(ctx, t, 80, '#ff9a60', 0.6, 15);
}, { post: { grade: GRADES.blood } });

// 46.917 – 48.722  street level: the flood of dancers, a stomp on every beat
shot(B(26), B(27), (ctx, tl, t) => {
    const c = cam([[0, { x: -30, y: 80, z: 1.15 }], [B(1), { x: 30, y: 60, z: 1.22 }]], tl, t, { kick: 0.01 });
    L(ctx, c, 0.3, () => { skyMG(ctx, t, 'blood', { moonX: 860, moonY: 300, moonR: 70, nClouds: 5, cseed: 44 }); rova(ctx, 540, 1000, 0.5, t, { lit: 1, fog: '#3a1020', fogK: 0.35 }); });
    L(ctx, c, 0.6, () => { [[-1], [1]].forEach(([sd]) => { for (let k = 3; k >= 0; k--) merinaHouse(ctx, 540 + sd * (230 + k * 110), 1180 + k * 80, 0.42 + k * 0.1, { t, seed: 60 + k * 2 + (sd > 0), side: -sd, lit: 1, fog: '#2a0c18', fogK: 0.25 - k * 0.05 }); });
        groundMG(ctx, 1220, 1920, t, { top: '#2a0c14', bot: '#0e0408', n: 0 });
        crowdField(ctx, t, [{ y: 1260, s: 0.3, n: 26, x0: 220, x1: 860, fogK: 0.35, light: 0.6 }, { y: 1340, s: 0.38, n: 26, x0: 120, x1: 960, fogK: 0.2, light: 0.65 }], { fog: '#2a0c18', seed: 151 }); crowdTorches(ctx, t, 8, 1230, 0.55, { seed: 46, x0: 200, x1: 880 }); });
    L(ctx, c, 1.0, () => {
        crowdField(ctx, t, [{ y: 1560, s: 0.6, n: 14, light: 0.75 }], { seed: 152 });
        [[150, 1960, 861, 0], [420, 2010, 862, 1], [690, 1990, 863, 0], [940, 2000, 864, 1]].forEach(([x, y, sd, m]) => person(ctx, mg(sd, { male: m === 1 }), D(sd, x, y, 1.05, x < 540 ? LT.torch : LT.torchR, { move: 'stamp', k: 1 }), t));
        const te = lastEv('stomp', t), u = t - te; if (u < 0.3) smokeMG(ctx, t, 540, 1990, 1200, 120, 0.4 * (1 - u / 0.3), Math.floor(te * 5), '#7a3a30');
    });
}, { post: { grade: GRADES.blood } });

// 48.722 – 50.526  the crowd surrounds the palace: torches ring the palisade
shot(B(27), B(28), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: -20, z: 1.0 }], [B(1), { x: 0, y: -80, z: 1.15 }]], tl, t, {});
    L(ctx, c, 0.2, () => skyMG(ctx, t, 'blood', { moonX: 220, moonY: 320, moonR: 80, nClouds: 6, cseed: 46 }));
    L(ctx, c, 0.5, () => { rova(ctx, 540, 1250, 0.95, t, { lit: 1, fog: '#2a0c18', fogK: 0.05, palisade: true }); });
    L(ctx, c, 0.7, () => { groundMG(ctx, 1260, 1920, t, { top: '#2a0c14', bot: '#0e0408', n: 0 });
        ringCrowd(ctx, t, 540, 1300, 640, 70, 34, 0.36, 1, 900, { speed: 0.08, light: 0.7, fog: '#2a0c18', fogK: 0.25 });
        crowdTorches(ctx, t, 14, 1250, 0.6, { seed: 47 }); });
    L(ctx, c, 1.0, () => { crowdField(ctx, t, [{ y: 1520, s: 0.55, n: 18, light: 0.75 }, { y: 1760, s: 0.75, n: 10, light: 0.9, sil: '#0a0306' }], { seed: 161 }); crowdTorches(ctx, t, 6, 1500, 0.9, { seed: 48 }); });
}, { post: { grade: GRADES.blood } });

// ---------------------------------------------------------------- 50.526 – 52.331  the king at the window, over his shoulder
shot(B(28), B(29), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: 0, z: 1.0 }], [B(1), { x: 30, y: -20, z: 1.1 }]], tl, t, {});
    L(ctx, c, 0.4, () => {
        // the view through the window: the courtyard below full of torches and dancers
        skyMG(ctx, t, 'blood', { moonX: 700, moonY: 360, moonR: 60, nClouds: 4, cseed: 48 });
        groundMG(ctx, 900, 1920, t, { top: '#2a0c14', bot: '#0e0408', n: 0 });
        crowdField(ctx, t, [{ y: 960, s: 0.18, n: 40, fogK: 0.3, light: 0.6 }, { y: 1040, s: 0.22, n: 36, fogK: 0.2, light: 0.7 }, { y: 1140, s: 0.27, n: 30, light: 0.75 }], { fog: '#2a0c18', seed: 171 });
        crowdTorches(ctx, t, 16, 980, 0.35, { seed: 49 }); crowdTorches(ctx, t, 10, 1110, 0.45, { seed: 50 });
    });
    L(ctx, c, 0.9, () => {
        // the wooden window frame (dark interior around it)
        ctx.fillStyle = '#140a08'; ctx.beginPath(); ctx.rect(-400, -400, 1880, 2800); ctx.rect(260, 420, 640, 900); ctx.fill('evenodd');
        ctx.strokeStyle = '#3a2214'; ctx.lineWidth = 26; ctx.strokeRect(260, 420, 640, 900); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(580, 420); ctx.lineTo(580, 1320); ctx.moveTo(260, 820); ctx.lineTo(900, 820); ctx.stroke();
        glow(ctx, 580, 1000, 600, '#ff7a50', 0.18 * flick(t, 3));
    });
    L(ctx, c, 1.0, () => {
        // the king in silhouette, rim-lit by the torches below; he steps back on the clap
        const back = easeInOut(span(t, B(28) + 1.0, B(28) + 1.5), 2);
        person(ctx, MGC.king, tt => { const p = P_({ x: 300 - back * 40, y: 2100 + back * 40, s: 1.6, yaw: 0.6, pitch: 0.12, head: -0.05, armL: arm(-60, 120, -1), armR: arm(lerp(60, 120, back), lerp(120, -60, back), 1), handL: H_REL, handR: back > 0.5 ? H_GRIP : H_REL,
            browIn: 0.8, browDown: 0.5, lidL: 0.8, lidR: 0.8, light: { x: 0.9, warm: '#ff8a50', rim: '#ffb080', k: 1.2, cool: '#0a0406' } }); p.hat = 'crown'; return life(p, tt, pers(181), { lookAt: 1 }); }, t, { shadow: false });
    });
}, { post: { grade: GRADES.interior } });

// 52.331 – 54.135  the council turns on him: the king holds the charter he signed with the Europeans; on each clap one of his
// officials steps back from him (folded arms, a pointing hand); on the last beat the guards' spears cross in front of him
const COUNCIL = [MGC.minister, mg(1901, { male: true, age: 0.75, over: { hat: null } }), MGC.officer, mg(1902, { male: true, age: 0.6, over: { hat: null } })];
shot(B(29), B(30), (ctx, tl, t) => {
    const c = cam([[0, { x: 0, y: 140, z: 1.18 }], [B(1), { x: 0, y: 200, z: 1.32 }]], tl, t, { kick: 0.002 });
    const claps = evsIn('clap', B(29) - 0.5, B(30)).map(e => e.t);   // 51.87 52.78 53.68
    L(ctx, c, 0.6, () => palaceInterior(ctx, t, { pillars: [60, 1020], lamps: [[300, 430], [780, 430]] }));
    L(ctx, c, 0.85, () => {
        // the council, in a row behind him
        const xs = [190, 400, 680, 890];
        COUNCIL.forEach((ch, i) => {
            const tj = (claps[[0, 1, 1, 2][i]] ?? B(29)) + (i === 2 ? 0.12 : 0), go = easeInOut(clamp((t - tj) / 0.35), 2);
            person(ctx, ch, dz(1910 + i, { style: 'stand', x: xs[i] + (xs[i] < 540 ? -1 : 1) * 70 * go, y: 1600 - 20 * go, s: 0.72, light: LT.candle, flip: i >= 2, look: i < 2 ? 0.8 : -0.8,
                emo: tt => tt < tj ? 'stern' : (i % 2 ? 'contempt' : 'anger'),
                after: (q, tt) => { const g = easeInOut(clamp((tt - tj) / 0.35), 2); q.yaw = (i < 2 ? 0.5 : -0.5) * (1 - g * 0.6); q.pitch = 0.04 - 0.08 * g;
                    if (i % 2 === 0) { q.armR = A(lerp(100, 230, g), lerp(165, -60, g), 1); q.handR = g > 0.5 ? H_POINT : H_REL; }   // pointing at him
                    else { q.armL = A(lerp(-100, 50, g), lerp(165, 40, g), -1, 1); q.armR = A(lerp(100, -50, g), lerp(165, 60, g), 1, -1); } } }), t);   // arms folded
        });
    });
    L(ctx, c, 1.0, () => {
        // the king: the charter in his hands, looking from one to the next
        const look = t < claps[1] ? 0.7 : t < claps[2] ? -0.7 : 0;
        person(ctx, MGC.king, dz(1920, { style: 'stand', x: 540, y: 2060, s: 1.2, light: LT.candle, emo: tt => ({ a: 'worry', b: 'fear', k: span(tt, B(29), B(30)) }), look,
            after: (q, tt) => { q.hat = 'crown'; q.armL = A(-60, 70, -1); q.armR = A(60, 70, 1); q.handL = H_GRIP; q.handR = H_GRIP; q.pitch = 0.05; } }), t);
        // the paper between his hands
        ctx.save(); ctx.translate(540, 2060 - 1.2 * 1.04 * 530); ctx.rotate(-0.04); ctx.fillStyle = '#efe4c8'; ctx.strokeStyle = MGP.ink; ctx.lineWidth = 3; ctx.fillRect(-90, -50, 180, 120); ctx.strokeRect(-90, -50, 180, 120);
        ctx.fillStyle = 'rgba(40,30,30,0.6)'; for (let k = 0; k < 6; k++) ctx.fillRect(-70, -34 + k * 15, 140 - (k % 3) * 20, 4); ctx.fillStyle = '#a01e28'; ellipse(ctx, 50, 52, 12, 12); ctx.fill(); ctx.restore();
        // guards' spears swing in on the last clap and cross in front of him
        const g = easeOut(clamp((t - claps[2]) / 0.22), 3);
        if (g > 0) [-1, 1].forEach(sg => { ctx.save(); ctx.translate(540 + sg * 820, 2500); ctx.rotate(-sg * lerp(0.05, 0.6, g)); ctx.fillStyle = '#0c0606'; ctx.fillRect(-9, -1700, 18, 1700);
            ctx.fillStyle = '#9aa3ad'; ctx.beginPath(); ctx.moveTo(-16, -1700); ctx.lineTo(0, -1800); ctx.lineTo(16, -1700); ctx.closePath(); ctx.fill(); ctx.restore(); });
        candle(ctx, 120, 1900, 1.6, t, {}); candle(ctx, 960, 1900, 1.6, t + 1, {}); glow(ctx, 540, 1700, 700, '#ffb060', 0.25 * flick(t, 4));
    });
}, { post: { grade: GRADES.interior } });

// 54.135 – 55.940  the crown falls, in slow motion; it strikes the floor on the kick, bounces, rolls, is still
shot(B(30), B(31), (ctx, tl, t) => {
    const hitT = (EVT('kick').find(x => x > 54.95) || 55.04);
    const c = cam([[0, { x: 0, y: -260, z: 1.2 }], [hitT - B(30), { x: 0, y: 60, z: 1.3 }], [B(1), { x: 40, y: 80, z: 1.45 }]], tl, t, { kick: 0 });
    L(ctx, c, 0.5, () => { fill(ctx, '#100606'); ctx.fillStyle = rg(ctx, 540, 1300, 0, 1100, [[0, '#4a1414'], [1, '#0a0404']]); ctx.fillRect(-400, -400, 1880, 2800);
        // the empty throne in the dark behind
        ctx.fillStyle = 'rgba(120,80,30,0.35)'; ctx.beginPath(); ctx.moveTo(380, 1000); ctx.lineTo(380, 450); ctx.quadraticCurveTo(540, 270, 700, 450); ctx.lineTo(700, 1000); ctx.closePath(); ctx.fill();
        // the shadows of the dancers outside, thrown huge across the wall by their torches
        crowdField(ctx, t, [{ y: 1000, s: 1.3, n: 6, sil: 'rgba(0,0,0,0.38)', jit: 0 }, { y: 1000, s: 0.9, n: 8, sil: 'rgba(0,0,0,0.25)', jit: 0 }], { seed: 175 });
        // window light falls across the floor
        ctx.fillStyle = 'rgba(255,110,70,0.12)'; ctx.beginPath(); ctx.moveTo(800, -200); ctx.lineTo(1100, -200); ctx.lineTo(820, 1700); ctx.lineTo(200, 1700); ctx.closePath(); ctx.fill(); });
    L(ctx, c, 1.0, () => {
        // the red carpet floor
        ctx.fillStyle = lg(ctx, 0, 980, 0, 1920, [[0, '#3a0a10'], [1, '#6a1018']]); ctx.fillRect(-400, 1000, 1880, 1500);
        ctx.fillStyle = MGP.gold; for (let k = 0; k < 30; k++) ctx.fillRect(-300 + k * 60, 1010, 30, 5);
        { const r = rngFrom(88); for (let i = 0; i < 40; i++) { const x = r() * 1300 - 100, y = 1040 + r() * 900; ctx.fillStyle = r() < 0.6 ? 'rgba(200,40,50,0.8)' : 'rgba(240,220,190,0.6)'; ctx.save(); ctx.translate(x, y); ctx.rotate(r() * 6); ellipse(ctx, 0, 0, 10 + r() * 8, 5 + r() * 3); ctx.fill(); ctx.restore(); }
          crowdField(ctx, t, [{ y: 1900, s: 1.2, n: 4, sil: 'rgba(0,0,0,0.3)', jit: 0 }], { seed: 177 }); }
        // fall (slow), hit, bounce, roll to a stop
        let x, y, rot;
        if (t < hitT) { const u = span(t, B(30), hitT); x = 540 + 40 * u; y = lerp(-250, 1110, easeIn(u, 1.6)); rot = u * 2.4; }
        else { const d = t - hitT; const bounce = Math.max(0, Math.sin(Math.min(d, 0.38) / 0.38 * Math.PI)) * 120 * (d < 0.38 ? 1 : 0); const roll = easeOut(clamp(d / 0.8), 2);
            x = 580 + roll * 150; y = 1110 - bounce; rot = 2.4 + roll * 2.2 - Math.sin(Math.min(1, d / 0.8) * Math.PI * 3) * 0.25 * (1 - roll); }
        { const lf = easeInOut(clamp((t - (hitT + 0.85)) / 0.3), 2); y -= lf * 260; rot = lerp(rot, 0, lf); }
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ellipse(ctx, x, 1145, 120, 20); ctx.fill();
        crownObj(ctx, x, y, 1.3, rot, t);
        // the next ruler: Rasoherina, his widow, bends and takes the crown (red lamba sleeve, gold bracelet) as the bar ends
        const tk = easeInOut(clamp((t - (hitT + 0.55)) / 0.35), 2), lift = easeInOut(clamp((t - (hitT + 0.85)) / 0.3), 2);
        if (tk > 0) { const hx = lerp(1300, x + 40, tk), hy = lerp(700, y - 40, tk) - lift * 260;
            ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#5a0a14'; ctx.lineWidth = 120; ctx.beginPath(); ctx.moveTo(1500, 300); ctx.quadraticCurveTo(1200, hy - 200, hx + 60, hy - 60); ctx.stroke();
            ctx.strokeStyle = '#8a1424'; ctx.lineWidth = 90; ctx.stroke(); ctx.strokeStyle = MGP.gold; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(hx + 40, hy - 40, 30, 0, TAU); ctx.stroke();
            ctx.fillStyle = '#9a6844'; ctx.strokeStyle = MGP.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(hx, hy, 46, 34, -0.6, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
            if (lift > 0) { ctx.fillStyle = 'rgba(0,0,0,0)'; } }
        if (t > hitT && t < hitT + 0.35) { const u = (t - hitT) / 0.35; smokeMG(ctx, t, 580, 1140, 400 * (0.5 + u), 90, 0.4 * (1 - u), 9, '#8a5a4a'); glow(ctx, 580, 1120, 300, '#ffd27a', 0.5 * (1 - u)); }
    });
}, { post: { grade: GRADES.interior } });
