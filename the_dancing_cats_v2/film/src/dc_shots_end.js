// ============================================================================
// THE DANCING CATS · V2 · CLIMAX and RESOLUTION
// 49.467  C1  the "dance": the calico spinning in a red pool of light, its after-images behind it, the nerves burning
// 51.233  C2  1968: the government's statement on the desk; the seal comes down on the beat
// 53.000  C3  the certified: the family in front, and behind them rows and rows of people, out to the dark
// 54.767  C4  tōrō nagashi: lanterns set on the bay for the dead; most of them blank, drifting out unnamed
// 56.533  C5  the globe; the light at Minamata, and the treaty's lines going out from it
// 58.300  C6  dusk on the pier: the mother and the girl, older; a young cat walks along the boards in front of them
// 60.067  R   dawn over the bay, the empty pier; a cat walks away along it, stops, looks back and mews (62.5); fade
// ============================================================================
'use strict';
// ---------------------------------------------------------------- C1 · 49.467 the "dance"
shot(49.467, 51.233, (ctx, lt, t, dur) => {
    const u = lt / dur, hit = decayFrom('odaiko', t, 0.5), z = 1.0 + 0.06 * u;
    ctx.fillStyle = '#060204'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100);
    // the nerves, faint, burning behind
    ctx.save(); ctx.globalAlpha = 0.35; ctx.lineCap = 'round'; for (const n of DC_NEU) { ctx.strokeStyle = '#a8201a'; for (const seg of n.br) seg.forEach(([a, b, c, d, w], s) => { if (s > 2) return; ctx.lineWidth = w * 0.7; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(lerp(a, c, 0.7), lerp(b, d, 0.7)); ctx.stroke(); }); } ctx.restore();
    // the pool of red light on the planks
    ctx.fillStyle = rg(ctx, 540, 1420, 20, 620, [[0, 'rgba(255,60,40,0.55)'], [0.6, 'rgba(160,20,20,0.25)'], [1, 'rgba(60,0,0,0)']]); ellipse(ctx, 540, 1420, 620, 200); ctx.fill();
    glow(ctx, 540, 900, 700, '#ff2a1a', 0.2 + 0.25 * hit);
    // after-images, then the cat
    const Lr = { x: 0.1, key: '#ff8a70', amb: '#1a0406', rim: '#ff5a40', rimK: 1.6, k: 0.9 };
    for (let g = 4; g >= 1; g--) { const tg = t - g * 0.06, sp = catSpin(tg, 2.0, 1); ctx.save(); ctx.globalAlpha = 0.18 * (1 - g / 5); catFig(ctx, 540, 1420, 1.6, CATS.mike, sp.p, Lr, tg, { dir: sp.dir, sq: sp.sq, shadow: false }); ctx.restore(); }
    const sp = catSpin(t, 2.0, 1); catFig(ctx, 540, 1420, 1.6, CATS.mike, sp.p, Lr, t, { dir: sp.dir, sq: sp.sq });
    ctx.restore();
    ctx.fillStyle = rg(ctx, 540, 1100, 350, 1200, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.7)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(90,10,10,0.15)', vig: 1.1 }, name: 'C1 the dance' });
// ---------------------------------------------------------------- C2 · 51.233 1968
shot(51.233, 53.0, (ctx, lt, t, dur) => {
    const Lt = LT_LAMP_D, u = lt / dur, cam = { x: 0, y: 0, z: 1.02 + 0.05 * u, r: -0.02 }, ts = 52.117, down = t >= ts, pre = easeIn(span(t, 51.75, ts), 2);
    ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, W, H);
    L(ctx, cam, 1, () => {
        // the desk: dark wood grain under a lamp
        ctx.fillStyle = lg(ctx, 0, 0, 0, 1920, [[0, '#3a2414'], [1, '#1a0e08']]); ctx.fillRect(-200, -200, 1500, 2400); const r = rngFrom(19);
        ctx.strokeStyle = 'rgba(10,6,4,0.35)'; ctx.lineWidth = 3; for (let k = 0; k < 50; k++) { const y = -100 + k * 44; ctx.beginPath(); ctx.moveTo(-200, y); ctx.bezierCurveTo(300, y + r() * 30, 700, y - r() * 30, 1300, y + r() * 20); ctx.stroke(); }
        glow(ctx, 520, 700, 900, '#ffcf8a', 0.3);
        // the document
        ctx.save(); ctx.translate(540, 800); ctx.rotate(-0.04); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(-370, -560, 760, 1140); ctx.fillStyle = lg(ctx, 0, -560, 0, 560, [[0, '#f4eedc'], [1, '#dcd2b8']]); ctx.fillRect(-380, -580, 760, 1140);
        ctx.fillStyle = '#1a1614'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 54px IPAGothic'; ctx.fillText('水俣病に関する', 0, -470); ctx.fillText('政府見解', 0, -400);
        ctx.font = '400 34px IPAGothic'; ctx.fillText('昭和四十三年九月二十六日', 0, -320); ctx.fillRect(-300, -285, 600, 3);
        ctx.textAlign = 'left'; ctx.font = '400 30px IPAGothic'; const L_ = ['熊本県水俣湾周辺に発生した水俣病は、', '新日本窒素肥料水俣工場の', 'アセトアルデヒド酢酸設備内で生成された', 'メチル水銀化合物が原因である。', '', '工場排水に含まれて排出され、', '魚介類を汚染し、その体内で濃縮され、', 'これを地域住民が摂食することによって', '生じたものと認められる。'];
        L_.forEach((s, i) => ctx.fillText(s, -320, -220 + i * 56));
        ctx.font = '400 30px IPAGothic'; ctx.textAlign = 'right'; ctx.fillText('厚生省', 300, 420);
        // the seal: lifted, then down on the beat, leaving the red mark
        if (down) { ctx.fillStyle = '#b8241a'; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.rect(150, 340, 140, 140); ctx.fill(); ctx.fillStyle = '#f4eedc'; ctx.font = '700 52px IPAGothic'; ctx.textAlign = 'center'; ctx.fillText('厚生', 220, 385); ctx.fillText('之印', 220, 440); ctx.globalAlpha = 1; }
        ctx.restore();
        // the hand with the seal
        const hy = down ? 1320 - 450 * easeOut(clamp((t - ts - 0.15) / 0.5), 2) : 1320 - 600 * (1 - pre), hx_ = 760;
        ctx.save(); ctx.translate(hx_, hy - 60); ctx.fillStyle = lg(ctx, -50, 0, 50, 0, [[0, '#3a1a10'], [0.5, '#7a3a22'], [1, '#2a120a']]); ctx.fillRect(-48, -260, 96, 250); ctx.fillStyle = '#c8b090'; ctx.fillRect(-56, -10, 112, 30); ctx.restore();
        dcHand(ctx, hx_ - 10, hy - 300, 1.5, Math.PI - 0.4, 1, DC.doc.skin, Lt, { curl: 0.85, spread: 0.05, armLen: 700, sleeve: '#2a2a30' });
    });
    if (down) { const k = Math.exp(-(t - ts) / 0.08); ctx.fillStyle = `rgba(255,240,220,${0.25 * k})`; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = rg(ctx, 540, 900, 400, 1250, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(8,4,2,0.65)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(90,60,30,0.12)', vig: 1.0 }, name: 'C2 1968' });
// ---------------------------------------------------------------- C3 · 53.000 the certified
shot(53.0, 54.767, (ctx, lt, t, dur) => {
    const T = DC_TOD.dawn, Lt = LT_DAWNF, u = lt / dur, cam = { x: 0, y: 0, z: 1.12 - 0.12 * easeOut(u, 2), r: 0 };
    L(ctx, cam, 0.1, () => { dcSky(ctx, T, -300, 820, 540, 800, t); dcIslands(ctx, 820, T, 2, 2); dcSea(ctx, t, 816, 1300, T, 540); });
    // rows of people out to the shore, darker and smaller with distance (silhouettes with a rim of dawn)
    for (let row = 6; row >= 1; row--) { const s = 0.12 + 0.07 * (6 - row), y = 840 + (6 - row) * 70, n = Math.round(14 - row);
        L(ctx, cam, 0.3 + 0.1 * (6 - row), () => { for (let k = 0; k < n + 6; k++) { const x = (k + 0.5 * (row % 2)) * (1300 / (n + 4)) - 100, sw = fbm(t * 0.4, k + row * 9) * 6;
            ctx.fillStyle = dcM('#1a1420', T.haze, 0.4 * row / 6); ctx.beginPath(); ctx.ellipse(x + sw, y - 330 * s, 95 * s, 115 * s, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 300 * s, y + 400 * s); ctx.quadraticCurveTo(x - 280 * s, y - 180 * s, x, y - 200 * s); ctx.quadraticCurveTo(x + 280 * s, y - 180 * s, x + 300 * s, y + 400 * s); ctx.fill();
            ctx.strokeStyle = col(T.rim, 0.25); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x + sw, y - 330 * s, 95 * s, 115 * s, 0, -2.6, -0.6); ctx.stroke(); } }); }
    // the front: the family and their neighbours, looking at us
    L(ctx, cam, 1, () => {
        const F = [[150, 1150, 0.5, DC.neigh, 'numb'], [930, 1150, 0.5, DC.grand, 'sorrow'], [340, 1250, 0.62, DC_FATHER_PAT, 'numb'], [760, 1240, 0.6, DC.mother, 'sorrow'], [550, 1380, 0.66, DC_GIRL_PAT, 'numb']];
        for (const [x, y, s, P, e] of F) hvFace(ctx, x, y, s, P, hx(e, 'resolve', 0.3, P === DC_GIRL_PAT ? { camera: true, lookX: 0, lookY: 0.02, asym: 0.2 } : { lookX: (x < 540 ? 0.35 : -0.35), lookY: 0.35 + 0.1 * hash(x), pitch: 0.08, asym: P === DC.neigh ? 0.6 : 0.2 }), Lt, t);
    });
    ctx.fillStyle = lg(ctx, 0, 1500, 0, 1920, [[0, 'rgba(10,6,14,0)'], [1, 'rgba(10,6,14,0.85)']]); ctx.fillRect(0, 1500, W, 420);
}, { post: { grade: 'rgba(80,60,90,0.12)', vig: 0.95 }, name: 'C3 certified' });
// ---------------------------------------------------------------- C4 · 54.767 lanterns on the bay
function dcToro(ctx, x, y, s, lit, t, seed) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const fl = lit * (0.85 + 0.15 * Math.sin(t * 8 + seed));
    ctx.fillStyle = `rgba(255,170,80,${0.25 * fl})`; ellipse(ctx, 0, 70, 120, 26); ctx.fill();
    ctx.fillStyle = '#2a1a10'; ctx.fillRect(-60, 30, 120, 16);
    ctx.fillStyle = lit ? lg(ctx, 0, -70, 0, 40, [[0, col('#fff0c8', 0.9 * fl + 0.1)], [1, col('#ffb060', 0.9 * fl + 0.1)]]) : '#d8d0c0'; ctx.beginPath(); ctx.moveTo(-50, 32); ctx.lineTo(-44, -70); ctx.lineTo(44, -70); ctx.lineTo(50, 32); ctx.fill();
    ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 6; ctx.strokeRect(-47, -70, 94, 102); ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(0, 32); ctx.stroke();
    if (lit > 0.5 && seed % 3 === 0) { ctx.fillStyle = 'rgba(40,20,10,0.7)'; ctx.font = '700 28px IPAGothic'; ctx.textAlign = 'center'; ctx.fillText('霊', -22, -10); }
    ctx.restore(); if (lit) glow(ctx, x, y - 20 * s, 160 * s, '#ffb060', 0.35 * fl);
}
shot(54.767, 56.533, (ctx, lt, t, dur) => {
    const T = DC_TOD.night, u = lt / dur, cam = { x: 0, y: 80 * u, z: 1.15 - 0.2 * easeInOut(u, 2), r: 0 };
    L(ctx, cam, 0.1, () => { dcSky(ctx, T, -300, 500, 540, 480, t); dcIslands(ctx, 500, T, 4, 2); });
    L(ctx, cam, 0.5, () => { ctx.fillStyle = lg(ctx, 0, 490, 0, 2200, [[0, '#0c1430'], [1, '#02040a']]); ctx.fillRect(-400, 490, 1900, 1800); });
    // the lanterns: perspective rows drifting out; near ones lit, far ones blank and dim, fading into the dark
    const r = rngFrom(71), Ls = []; for (let k = 0; k < 150; k++) { const d = Math.pow(r(), 0.7), y = 520 + (1 - d) * 1500, x = 540 + (r() - 0.5) * (300 + (1 - d) * 2200) + (t - 54.7) * (10 + r() * 20) * (1 - d), lit = r() < 0.18 + 0.5 * (1 - d) ? 1 : 0; Ls.push([x, y, 0.1 + (1 - d) * 0.9, lit, k]); }
    Ls.sort((a, b) => a[1] - b[1]);
    L(ctx, cam, 1, () => { for (const [x, y, s, lit, k] of Ls) { if (lit) { ctx.fillStyle = rg(ctx, x, y + 60 * s, 2, 200 * s, [[0, 'rgba(255,160,70,0.3)'], [1, 'rgba(255,160,70,0)']]); ctx.fillRect(x - 40 * s, y, 80 * s, 300 * s); }
        ctx.save(); ctx.globalAlpha = clamp(0.25 + s); dcToro(ctx, x, y + Math.sin(t * 1.3 + k) * 4 * s, s, lit, t, k); ctx.restore(); } });
    ctx.fillStyle = rg(ctx, 540, 1100, 400, 1300, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,6,0.6)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(30,40,90,0.14)', vig: 1.0 }, name: 'C4 lanterns' });
// ---------------------------------------------------------------- C5 · 56.533 the treaty
shot(56.533, 58.3, (ctx, lt, t, dur) => {
    const u = lt / dur, R = 430, cx = 540, cy = 980, rot = 2.35 + 0.25 * u, tilt = 0.45, P0 = [130.4 * Math.PI / 180, 32.2 * Math.PI / 180];
    ctx.fillStyle = '#02040a'; ctx.fillRect(0, 0, W, H); stars(ctx, t, 0.8, 17, 260);
    const proj = (lon, lat) => { const x = Math.cos(lat) * Math.sin(lon - rot), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon - rot); const y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt); return [cx + x * R, cy - y2 * R, z2]; };
    const z = 1 + 0.1 * u; ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    glow(ctx, cx, cy, R * 1.5, '#3a6ab8', 0.25);
    ctx.fillStyle = rg(ctx, cx - 150, cy - 160, 40, R, [[0, '#2a5a8a'], [0.7, '#0e2a4a'], [1, '#050e1e']]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
    // the graticule
    ctx.lineWidth = 1.5; for (let la = -75; la <= 75; la += 15) { ctx.beginPath(); let pen = false; for (let lo = 0; lo <= 360; lo += 4) { const [x, y, zz] = proj(lo * Math.PI / 180, la * Math.PI / 180); if (zz > 0) { pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; } else pen = false; } ctx.strokeStyle = 'rgba(140,190,255,0.18)'; ctx.stroke(); }
    for (let lo = 0; lo < 360; lo += 15) { ctx.beginPath(); let pen = false; for (let la = -90; la <= 90; la += 4) { const [x, y, zz] = proj(lo * Math.PI / 180, la * Math.PI / 180); if (zz > 0) { pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; } else pen = false; } ctx.stroke(); }
    // the arcs: from Minamata out to points around the world, drawing on in turn
    const [mx, my, mz] = proj(P0[0], P0[1]), r = rngFrom(5);
    for (let k = 0; k < 18; k++) { const lo = (r() * 360) * Math.PI / 180, la = (r() * 120 - 50) * Math.PI / 180, st = 56.6 + k * 0.07, g = easeOut(clamp((t - st) / 0.6), 2); if (g <= 0) continue;
        ctx.strokeStyle = `rgba(255,210,140,${0.6})`; ctx.lineWidth = 2.5; ctx.beginPath(); let pen = false, last = null;
        for (let q = 0; q <= 30 * g; q++) { const v = q / 30, lon = lerp(P0[0], lo, v), lat = lerp(P0[1], la, v), lift = 1 + 0.07 * Math.sin(v * Math.PI); let [x, y, zz] = proj(lon, lat); x = cx + (x - cx) * lift; y = cy + (y - cy) * lift; if (zz > -0.1) { pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; last = [x, y]; } else pen = false; }
        ctx.stroke(); if (last && g >= 1) glow(ctx, last[0], last[1], 18, '#ffd28a', 0.8); }
    if (mz > 0) { glow(ctx, mx, my, 90 + 20 * Math.sin(t * 4), '#ffd28a', 0.9); glow(ctx, mx, my, 16, '#ffffff', 1); }
    ctx.fillStyle = rg(ctx, cx + 160, cy + 160, R * 0.4, R * 1.05, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,10,0.75)']]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(140,190,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
    ctx.restore();
    // the name, quietly, above the globe
    const nk = easeOut(clamp((t - 57.0) / 0.6), 2); ctx.save(); ctx.globalAlpha = nk; ctx.textAlign = 'center'; ctx.font = '700 92px Cinzel'; ctx.fillStyle = '#f2d090'; ctx.letterSpacing = '18px'; ctx.fillText('MINAMATA', 540, 380); ctx.font = '500 40px IPAGothic'; ctx.fillStyle = 'rgba(240,220,180,0.8)'; ctx.letterSpacing = '0px'; ctx.fillText('水俣', 540, 450); ctx.restore();
}, { post: { grade: 'rgba(30,40,80,0.1)', vig: 0.9 }, name: 'C5 treaty' });
// ---------------------------------------------------------------- C6 · 58.300 dusk, the mother and the girl
shot(58.3, 60.067, (ctx, lt, t, dur) => {
    const T = DC_TOD.dusk, Lt = { x: -0.2, key: '#ffb070', amb: '#1a1020', rim: '#ffb070', rimK: 1.6, k: 0.9 }, u = lt / dur, cam = { x: 20 - 40 * u, y: 0, z: 1.0 + 0.04 * u, r: 0 };
    soft(ctx, 'c6bg', 5, c => dcDock(c, t, { x: 0, y: 120, z: 1.1, r: 0 }, { hz: 980, tod: 'dusk', props: true, sunX: 540 }));
    ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 540, 900, 700, '#ff9a4a', 0.25); ctx.restore();
    L(ctx, cam, 1, () => {
        const M = DC.mother, G = DC.girl, look = smooth(span(t, 58.9, 59.5));
        hvFace(ctx, 720, 760, 0.82, M, hx('sorrow', 'tender', 0.6, { lookX: -0.35 + 0.1 * look, lookY: 0.4, yaw: -0.2, pitch: 0.1 }), Lt, t);
        hvFace(ctx, 380, 980, 0.72, G, hx('sorrow', 'tender', 0.3 + 0.5 * look, { lookX: 0.1, lookY: 0.55, yaw: 0.1, pitch: 0.12, smile: 0.15 * look }), Lt, t);
        const [rs, rsy] = hvShoulder(720, 760, 0.82, M, -1); hvArm(ctx, rs + 30, rsy + 10, 520, 1200, 480, 1290, 0.78, M, Lt, { soft: true, sleeve: { col: '#4a4a60', len: 0.8 }, hand: { curl: 0.3, side: -1, back: true } });
        // the planks they stand on, and a young cat walking along them, past the girl's feet
        ctx.fillStyle = lg(ctx, 0, 1600, 0, 1920, [[0, '#4a3428'], [1, '#1a100c']]); ctx.fillRect(-100, 1620, 1300, 400); ctx.fillStyle = col(T.key, 0.4); ctx.fillRect(-100, 1616, 1300, 6);
        const p = catAtaxia(t, 0.08); p.trem = 0; p.roll = 0; p.head = Object.assign({}, p.head, { drool: 0, nyst: 0, pupil: 0.45, ears: 0, open: 1, mouth: 0, trem: 0 }); catFig(ctx, lerp(-100, 640, clamp((t - 58.3) / 1.77)), 1720, 0.9, CATS.tora, p, Lt, t, { dir: 1 });
    });
    ctx.fillStyle = rg(ctx, 540, 1000, 400, 1300, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(14,6,12,0.55)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(100,50,40,0.12)', vig: 0.95 }, name: 'C6 dusk' });
// ---------------------------------------------------------------- R · 60.067 dawn, the empty pier
shot(60.067, 64.6, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: 0, y: -40 * u, z: 1.08 - 0.08 * easeOut(u, 2), r: 0 }, mew = decayFrom('mew', t, 0.6) * (t > 62.4 ? 1 : 0), stop = bump(t, 62.0, 62.3, 63.0, 63.4);
    dcDock(ctx, t, cam, { hz: 900, tod: 'dawn', props: true, sunX: 600 });
    // the cat walking away along the boards (left), stopping, looking back and mewing, then going on
    const walked = (t - 60.067) - 0.8 * smooth(span(t, 62.0, 63.4)), x = 760 - walked * 95, s = 0.8;
    L(ctx, cam, 1, () => { const p = catAtaxia(t * (1 - stop * 0.95), 0.08 * (1 - stop)); p.trem = 0; p.roll = 0; p.head = Object.assign({}, p.head, { yaw: lerp(p.head.yaw ?? 0.25, 0.6, stop), mouth: 0.6 * mew, squint: 0.3 * mew, drool: 0, nyst: 0, trem: 0, pupil: 0.45, ears: 0, open: 1 });
        p.neck = lerp(p.neck, -0.5, stop); catFig(ctx, x, 1230, s, CATS.mike, p, LT_DAWNF, t, { dir: -1 }); });
    // the fade to black at the end (the loop seam: frame 0 rises out of the same dark)
    const f = smooth(span(t, 64.0, 64.6)); if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = rg(ctx, 540, 1000, 450, 1350, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(14,8,18,0.5)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(80,60,90,0.1)', vig: 0.9 }, name: 'R dawn' });
