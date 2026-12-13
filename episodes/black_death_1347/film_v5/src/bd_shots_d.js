// ============================================================================
// THE BLACK DEATH · shots S33-S48 (59.105 - 90.000 s): the hands, the mother's tears, the empty chair, the silent
// market, mother and daughter, the empty lane, a third to half of Europe, the map, Ragusa 1377 and quarantine, the
// modern laboratory, antibiotics, the dawn harbour (the lantern goes out on the final hit; loops to frame 0).
// ============================================================================
'use strict';
// a modern bust (no rig costume exists for today): neck, shoulders, a white lab coat or teal scrubs, then the face
function bdModernBust(ctx, x, y, s, P, ex, Lt, t, kind = 'coat') {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const S = P.skin, lx = Lt.x ?? 0.5;
    ctx.fillStyle = lg(ctx, -70, 0, 70, 0, [[0, shade(S.base, 0.35)], [0.55, S.base], [1, shade(S.base, 0.4)]]); ctx.fillRect(-66, 100, 132, 230);
    const c = kind === 'coat' ? '#f2f4f6' : kind === 'gown' ? '#a8c4d8' : '#3a8a8a', cd = kind === 'coat' ? '#b8c0c8' : ttHex(mix(c, '#102020', 0.35));
    ctx.fillStyle = lg(ctx, -400, 0, 400, 0, [[0, lx > 0 ? cd : c], [0.5, c], [1, lx > 0 ? c : cd]]);
    ctx.beginPath(); ctx.moveTo(-90, 280); ctx.quadraticCurveTo(-330, 300, -390, 420); ctx.lineTo(-430, 1000); ctx.lineTo(430, 1000); ctx.lineTo(390, 420); ctx.quadraticCurveTo(330, 300, 90, 280); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(30,40,50,0.6)'; ctx.lineWidth = 4; ctx.stroke();
    if (kind === 'coat') { ctx.fillStyle = '#5a7a9a'; ctx.beginPath(); ctx.moveTo(-90, 280); ctx.lineTo(0, 470); ctx.lineTo(90, 280); ctx.closePath(); ctx.fill();   // a blue shirt in the V
        ctx.strokeStyle = '#9aa4ae'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-100, 285); ctx.lineTo(-20, 560); ctx.lineTo(-40, 1000); ctx.moveTo(100, 285); ctx.lineTo(20, 560); ctx.lineTo(40, 1000); ctx.stroke();   // lapels
        ctx.fillStyle = '#2a3a4a'; ctx.fillRect(180, 520, 90, 14); }   // a pen in the pocket
    else { ctx.strokeStyle = cd; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-90, 285); ctx.lineTo(0, 420); ctx.lineTo(90, 285); ctx.stroke(); }
    ctx.restore(); ttFace(ctx, x, y, s, P, ex, Lt, t, { bust: false });
}

// ---------------------------------------------------------------- S33 · HANDS (59.105 - 60.896)
// Close: her hand holds his on the quilt; her thumb moves over his knuckles; the candle breathes.
shot(BAR_T(33), BAR_T(34), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.04, r: 0 }, fl = 0.85 + 0.15 * fbm(t * 4, 3);
    layer(ctx, cam, 0.5, () => { ctx.fillStyle = '#120c0a'; ctx.fillRect(-300, -300, W + 600, H + 600); glow(ctx, 900, 500, 700, '#ffb060', 0.28 * fl); });
    layer(ctx, cam, 1.0, () => {
        // the quilt (patchwork) filling the lower frame
        const r = rngFrom(23); for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) { ctx.fillStyle = ['#7a3a32', '#3a4a6a', '#c8b890', '#5a6a3a', '#8a6a4a', '#9a4a3a'][Math.floor(r() * 6)]; ctx.fillRect(-100 + i * 220, 500 + j * 180 + (i % 2) * 40, 222, 182); }
        ctx.fillStyle = 'rgba(20,10,10,0.45)'; ctx.fillRect(-100, 400, W + 200, 1600); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 4; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-100, 700 + k * 200); ctx.quadraticCurveTo(540, 650 + k * 210 + Math.sin(k) * 40, W + 100, 720 + k * 200); ctx.stroke(); }
        // his hand lying limp (pale), hers over it
        const S = Object.assign({}, PIERO.skin, { base: ttHex(mix(PIERO.skin.base, '#c8c0c0', 0.3)) });
        armHand(ctx, 470, 960, 1.3, 1.15, 1, S, BD_LT.candle, { curl: 0.35, spread: 0.05, armLen: 600 }, '#b88a3a', null);
        const th = Math.sin(lt * 2.2) * 0.08;
        armHand(ctx, 600, 900, 1.3, -1.9 + th, -1, AGNESE.skin, BD_LT.candle, { curl: 0.55, spread: 0, armLen: 600 }, '#3e5a5e', null);
        ttPool(ctx, 540, 960, 600, 300, '#ffb060', 0.25 * fl);
    });
}, { post: { grade: 'rgba(80,40,60,0.16)', vig: 1.0 }, name: 'S33 hands' });

// ---------------------------------------------------------------- S34 · TEARS (60.896 - 62.687)  LIFT
// Agnese's face in the window's grey dawn; a tear runs; Bianca in the doorway behind, small, out of focus.
shot(BAR_T(34), BAR_T(35), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.03, r: 0 };
    layer(ctx, cam, 0.5, () => soft(ctx, 's34', 6, c => { ttRoomW(c, t, { x: -250, y: 60, z: 1.25, r: 0 }, { candle: 0.2, op: 0.4 });
        c.fillStyle = '#2a1a10'; c.fillRect(760, 520, 230, 820); c.fillStyle = '#c8b898'; c.fillRect(780, 540, 190, 800);   // the doorway, lit beyond
        ttFigure(c, 875, 1330, 0.7, BIANCA, ttIdlePose(t, { dir: -1, turn: 0.3, ex: TT_EX.grief, handN: [40, 60], handF: [20, 80] }), BD_LT.dusk, t); }));
    layer(ctx, cam, 1.0, () => { const ex = ttMix(TT_EX.grief, { lookY: 0.4, lookX: -0.2 }, 1); ex.yaw = -0.2; ex.tear = 1; ex.blink = Math.max(blinkAt(t, 11), 0.25);
        ttFace(ctx, 420, 980, 1.2, AGNESE, ex, Object.assign({}, BD_LT.moon, { x: 0.6 }), t);
        const ty = 1000 + ((lt * 160) % 260); ctx.fillStyle = 'rgba(220,235,255,0.85)'; ellipse(ctx, 380, ty, 7, 11); ctx.fill(); });
}, { post: { grade: 'rgba(60,70,110,0.16)', vig: 1.0 }, name: 'S34 tears' });

// ---------------------------------------------------------------- S35 · THE EMPTY CHAIR (62.687 - 64.478)
// His chair by the window, his baker's apron folded on it, a loaf on the sill; dust turning in the shaft of light.
shot(BAR_T(35), BAR_T(36), (ctx, lt, t, dur) => {
    const cam = { x: -40 + lt * 30, y: 100, z: 1.1, r: 0 };
    layer(ctx, cam, 0.7, () => {
        ctx.fillStyle = '#5a5248'; ctx.fillRect(-600, -600, W + 1200, H + 1200); ttGrime(ctx, -600, -600, W + 1200, H + 1200, 1, 15, 0.9);
        const wx = 520, wy = 420, ww = 360, wh = 520; ctx.fillStyle = '#1a1410'; ctx.fillRect(wx - 30, wy - 30, ww + 60, wh + 60); ctx.fillStyle = lg(ctx, 0, wy, 0, wy + wh, [[0, '#dfe6ee'], [1, '#f6eedc']]); ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = '#9aa0a8'; for (let k = 0; k < 6; k++) ctx.fillRect(wx + k * 64, wy + wh - 120 - (k % 3) * 50, 60, 120 + (k % 3) * 50);   // roofs outside
        ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 12; ctx.strokeRect(wx, wy, ww, wh); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
        ctx.fillStyle = '#3a2414'; ctx.fillRect(wx - 50, wy + wh + 20, ww + 100, 30);
        ctx.fillStyle = '#c88a3a'; ellipse(ctx, wx + ww - 60, wy + wh + 6, 46, 24); ctx.fill(); ctx.strokeStyle = '#5a2a0e'; ctx.lineWidth = 3; ctx.stroke();
        ttShaft(ctx, [[wx, wy], [wx + ww, wy], [wx + ww - 100, 1900], [wx - 500, 1900]], '#fff4dc', 0.18);
        ctx.fillStyle = '#2a1c12'; ctx.fillRect(-600, 1500, W + 1200, 700); ttFillTile(ctx, ttPlankTile('#3a2616'), -600, 1500, W + 1200, 700, 0.8);
    });
    layer(ctx, cam, 1.0, () => {   // the chair (empty), the folded apron over the backrest
        const cx = 480, cy = 1720; ctx.strokeStyle = '#3a2210'; ctx.lineCap = 'round';
        ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(cx - 150, cy); ctx.lineTo(cx - 150, cy - 720); ctx.moveTo(cx + 150, cy); ctx.lineTo(cx + 150, cy - 720); ctx.stroke();
        ctx.lineWidth = 18; for (const yy of [cy - 680, cy - 560, cy - 440]) { ctx.beginPath(); ctx.moveTo(cx - 150, yy); ctx.lineTo(cx + 150, yy); ctx.stroke(); }
        ctx.fillStyle = lg(ctx, 0, cy - 380, 0, cy - 330, [[0, '#6a4426'], [1, '#3a2412']]); ctx.beginPath(); ctx.moveTo(cx - 190, cy - 380); ctx.lineTo(cx + 190, cy - 380); ctx.lineTo(cx + 220, cy - 330); ctx.lineTo(cx - 220, cy - 330); ctx.closePath(); ctx.fill();
        ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(cx - 200, cy - 330); ctx.lineTo(cx - 210, cy); ctx.moveTo(cx + 200, cy - 330); ctx.lineTo(cx + 210, cy); ctx.stroke();
        const sw = Math.sin(t * 0.9) * 4; ctx.fillStyle = lg(ctx, cx - 160, 0, cx + 160, 0, [[0, '#b8ac94'], [0.5, '#e8dcc4'], [1, '#a89c84']]); ctx.beginPath(); ctx.moveTo(cx - 170, cy - 700); ctx.lineTo(cx + 170, cy - 700); ctx.lineTo(cx + 160 + sw, cy - 470); ctx.quadraticCurveTo(cx, cy - 440, cx - 160 + sw, cy - 470); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(80,70,60,0.5)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = '#a89c84'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx - 120, cy - 470); ctx.quadraticCurveTo(cx - 140, cy - 380, cx - 110 + sw, cy - 300); ctx.stroke();   // the apron string hanging
        contactShadow(ctx, cx, cy, 260, 0.45);
        ttMotes(ctx, t, 100, 300, 800, 1400, 90, '#fff0d0', 0.6, 21);
    });
}, { post: { grade: 'rgba(120,110,100,0.12)', vig: 0.95 }, name: 'S35 empty chair' });

// ---------------------------------------------------------------- S36 · THE SILENT MARKET (64.478 - 66.269)
// The same square, now empty: shuttered stalls, straw blowing, a lone dog crossing.
function bdDog(ctx, x, y, s, t, o = {}) { const ph = t * (o.speed || 3), d = o.dir || 1; ctx.save(); ctx.translate(x, y); ctx.scale(s * d, s); const c = '#6a5440', cd = '#3a2a1e', bob = Math.abs(Math.sin(ph * Math.PI)) * 4;
    for (const [lx, q, cc] of [[-60, 0.5, cd], [50, 0, cd], [-50, 0, c], [60, 0.5, c]]) { const a = Math.sin((ph + q) * Math.PI * 2) * 0.4; ctx.strokeStyle = cc; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lx, -70 - bob); ctx.lineTo(lx + Math.sin(a) * 50, 0); ctx.stroke(); }
    ctx.fillStyle = c; ellipse(ctx, 0, -84 - bob, 90, 34); ctx.fill(); ctx.beginPath(); ctx.moveTo(70, -100 - bob); ctx.quadraticCurveTo(100, -150 - bob, 130, -140 - bob); ctx.lineTo(150, -118 - bob); ctx.lineTo(110, -96 - bob); ctx.fill(); ctx.fillStyle = cd; ctx.beginPath(); ctx.moveTo(110, -146 - bob); ctx.lineTo(102, -170 - bob); ctx.lineTo(122, -150 - bob); ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-86, -90 - bob); ctx.quadraticCurveTo(-120, -110, -130, -70 + Math.sin(t * 6) * 6); ctx.stroke(); ctx.restore(); }
shot(BAR_T(36), BAR_T(37), (ctx, lt, t, dur) => {
    const cam = { x: -40 + lt * 40, y: -20, z: 1.0, r: 0 };
    bdMarket(ctx, t, cam, { empty: true, time: 'dusk' });
    layer(ctx, cam, 1.0, () => { bdDog(ctx, 1100 - lt * 320, 1560, 0.9, t, { dir: -1, speed: 2.2 }); contactShadow(ctx, 1100 - lt * 320, 1560, 110, 0.35); });
    fogLayer(ctx, t, 1150, 500, 'rgb(150,140,160)', 0.22, 10, 4);
}, { post: { grade: 'rgba(80,90,120,0.18)' }, name: 'S36 empty market' });

// ---------------------------------------------------------------- S37 · MOTHER AND DAUGHTER (66.269 - 68.060)
// They cross the empty square hand in hand, slowly; an abandoned bread basket in the foreground.
shot(BAR_T(37), BAR_T(38), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 120, z: 1.15, r: 0 }, cad = 0.8, d = ttWalkDist(lt, { cad, step: 150 });
    bdMarket(ctx, t, cam, { empty: true, time: 'dusk', seedK: 3 });
    layer(ctx, cam, 1.0, () => {
        const ax = 300 + d * 0.66, exA = ttMix(TT_EX.grief, { lookY: 0.3 }, 1), exB = ttMix(TT_EX.grief, { lookX: 0.4, lookY: -0.2 }, 0.8);
        ttFigure(ctx, ax, 1600, 0.66, AGNESE, ttWalkPose(lt, { dir: 1, cad, step: 150, ex: exA, handF: [-90, 300], armK: 0.4 }), BD_LT.dusk, t);
        ttFigure(ctx, ax - 120, 1610, 0.46, BIANCA, ttWalkPose(lt, { dir: 1, cad, step: 120, ph0: 0.3, ex: exB, handN: [90, 230], armK: 0.4 }), BD_LT.dusk, t);
        contactShadow(ctx, ax, 1600, 120, 0.35); contactShadow(ctx, ax - 120, 1610, 90, 0.3);
    });
    layer(ctx, cam, 1.35, () => {   // the basket on its side, two loaves spilled, out of focus
        ctx.save(); ctx.translate(850, 1900); ctx.rotate(0.4); ctx.fillStyle = '#7a5a2e'; ctx.beginPath(); ctx.ellipse(0, 0, 160, 80, 0, 0, Math.PI); ctx.fill(); ctx.strokeStyle = '#4a3418'; ctx.lineWidth = 6; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * 40, 0); ctx.lineTo(k * 36, 70); ctx.stroke(); } ctx.restore();
        ctx.fillStyle = '#b07a32'; ellipse(ctx, 650, 1890, 70, 40, 0.2); ctx.fill(); ellipse(ctx, 520, 1910, 60, 34, -0.3); ctx.fill();
    });
    fogLayer(ctx, t, 1200, 500, 'rgb(150,140,160)', 0.2, 8, 6);
}, { post: { grade: 'rgba(80,90,120,0.18)' }, name: 'S37 mother daughter' });

// ---------------------------------------------------------------- S38 · THE EMPTY LANE (68.060 - 69.851)
// Doors shut and marked with crosses, a banner flapping, crows on the gables; the wind on the beat.
shot(BAR_T(38), BAR_T(39), (ctx, lt, t, dur) => {
    const cam = { x: 30 - lt * 30, y: 0, z: 1.05 + lt * 0.03, r: 0 };
    ttStreetW(ctx, t, cam, { time: 'night', lamp: 0 });
    layer(ctx, cam, 0.55, () => { // crows on the ridges, hopping on the kicks
        for (let k = 0; k < 7; k++) { const x = 120 + k * 140, y = 760 + (k % 3) * 40, hop = pls(KICKS, t + k * 0.07, 0.12) * 18; ctx.fillStyle = '#0e0c10'; ctx.save(); ctx.translate(x, y - hop); ctx.scale(k % 2 ? -1 : 1, 1); ellipse(ctx, 0, 0, 24, 14); ctx.fill(); ellipse(ctx, 18, -10, 10, 9); ctx.fill(); ctx.beginPath(); ctx.moveTo(26, -10); ctx.lineTo(38, -7); ctx.lineTo(26, -5); ctx.fill(); ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-40, 8); ctx.lineTo(-20, 6); ctx.fill(); ctx.restore(); }
    });
    layer(ctx, cam, 1.0, () => {   // a painted cross on a shut door (the mark of a stricken house); a torn banner
        ctx.fillStyle = '#2a1a10'; ctx.fillRect(40, 980, 170, 280); ctx.strokeStyle = '#a82a22'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(125, 1010); ctx.lineTo(125, 1180); ctx.moveTo(70, 1070); ctx.lineTo(180, 1070); ctx.stroke();
        const fl = Math.sin(t * 4) * 18 + pls(KICKS, t, 0.2) * 20; ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(900, 520); ctx.lineTo(1100, 520); ctx.stroke();
        ctx.fillStyle = '#6a1a1e'; ctx.beginPath(); ctx.moveTo(920, 520); ctx.lineTo(1060, 520); ctx.lineTo(1060 + fl * 0.4, 760 + fl * 0.3); ctx.lineTo(1000 + fl * 0.6, 720); ctx.lineTo(950 + fl * 0.5, 790); ctx.lineTo(920 + fl * 0.3, 740); ctx.closePath(); ctx.fill();
        const r = rngFrom(17); ctx.strokeStyle = 'rgba(200,170,90,0.6)'; ctx.lineWidth = 3; for (let k = 0; k < 30; k++) { const sx = ((r() * 1600 + t * (160 + r() * 160)) % 1600) - 260, sy = 1300 + r() * 600, a = t * 4 + k; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a) * 18, sy + Math.sin(a) * 6); ctx.stroke(); }
    });
    fogLayer(ctx, t, 1100, 600, 'rgb(60,70,110)', 0.3, 14, 8);
}, { post: { grade: 'rgba(40,50,110,0.2)' }, name: 'S38 empty lane' });

// ---------------------------------------------------------------- S39 · A THIRD TO HALF (69.851 - 73.433)
// A field of townspeople facing us, row behind row. On every beat a scatter of them fades to a pale outline, until
// one in three, then one in two, are gone. Nobody dances: they stand.
const BD_FIELD = (() => { const out = [], R = rngFrom(901); for (let row = 0; row < 7; row++) for (let k = 0; k < 7 + row; k++) { const s = 0.62 - row * 0.06, y = 1840 - row * 120, x = (k + 0.5) / (7 + row) * (W + 120) - 60 + (R() - 0.5) * 50;
    out.push({ x, y, s, seed: 1000 + row * 20 + k, ord: R(), dir: R() < 0.5 ? 1 : -1 }); } return out.sort((a, b) => a.y - b.y); })();
shot(BAR_T(39), BAR_T(41), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.015, r: 0 };
    layer(ctx, cam, 0.3, () => { bdSky(ctx, t, { kind: 'storm', y1: 1100, cy1: 700, cloudA: 0.55, cloud: '#5a5068', seed: 33 }); ctx.save(); ctx.translate(0, 100); for (let k = 0; k < 8; k++) ttJettyHouse(ctx, -150 + k * 190, 1080, 170, 230 + (k % 3) * 80, { seed: 140 + k, lit: 0.15, fog: 0.4, fogC: '#5a5068' }); ctx.restore(); });
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = lg(ctx, 0, 1080, 0, 1920, [[0, '#4a4048'], [1, '#1a1418']]); ctx.fillRect(-300, 1080, W + 600, 900); });
    const nb = Math.floor(lt / BEAT), target = nb < 4 ? 0.34 * (nb + 1) / 4 : 0.34 + 0.16 * clamp((nb - 3) / 4);   // 1/3 by bar 40, 1/2 by bar 41
    layer(ctx, cam, 1.0, () => { for (const p of BD_FIELD) { const gone = p.ord < target, tg = p.ord / Math.max(0.001, target), fadeT = Math.floor(tg * (nb + 1)) * BEAT, u = gone ? clamp((lt - fadeT) / 0.35) : 0;
        const P = bdTownsperson(p.seed, { adult: p.seed % 5 !== 0 }), ex = ttMix(TT_EX.grave, { lookX: (540 - p.x) / 1400 }, 1);
        if (u < 1) { ctx.save(); ctx.globalAlpha = 1 - u; ttFigure(ctx, p.x, p.y, p.s, P, ttIdlePose(t, { dir: p.dir, turn: 0.1, ex, seed: p.seed, handN: [30, 290], handF: [20, 300] }), BD_LT.moon, t); ctx.restore(); }
        if (u > 0) { ctx.save(); ctx.globalAlpha = 0.55 * u; ctx.strokeStyle = '#e8ecff'; ctx.lineWidth = 3; const h = 980 * p.s; ctx.beginPath(); ctx.ellipse(p.x, p.y - h + 70 * p.s, 66 * p.s, 84 * p.s, 0, 0, TAU); ctx.moveTo(p.x - 150 * p.s, p.y); ctx.lineTo(p.x - 160 * p.s, p.y - h * 0.72); ctx.quadraticCurveTo(p.x, p.y - h * 0.86, p.x + 160 * p.s, p.y - h * 0.72); ctx.lineTo(p.x + 150 * p.s, p.y); ctx.stroke(); ctx.restore(); } } });
    // the tally (top): 1/3 ... 1/2
    ctx.save(); ctx.textAlign = 'center'; ctx.font = '700 120px Cinzel'; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineJoin = 'round'; const txt = nb < 4 ? '1 / 3' : '1 / 2', q = easeOut(clamp((lt % (4 * BEAT)) / 0.3), 2);
    ctx.globalAlpha = q; ctx.strokeText(txt, W / 2, 330); ctx.fillStyle = '#ff5a46'; ctx.fillText(txt, W / 2, 330); ctx.restore();
}, { post: { grade: 'rgba(40,40,90,0.2)', vig: 1.0 }, name: 'S39 a third to half' });

// ---------------------------------------------------------------- S40 · THE MAP DARKENS (73.433 - 75.224; stop 74.776)
shot(BAR_T(41), BAR_T(42), (ctx, lt, t, dur) => {
    const u = clamp(lt / 1.3), dark = easeInOut(u, 2) * 0.9, yr = 1347 + Math.min(4, Math.floor(u * 4.99));
    bdMap(ctx, t, { sc: 1.15, cx: 420, cy: 400, dark, labels: ['Messina', 'Genoa', 'Venice', 'Marseille', 'Paris', 'London', 'Constantinople'], hot: ['Messina'] });
    ctx.save(); ctx.textAlign = 'center'; ctx.font = '700 130px Cinzel'; ctx.lineJoin = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(232,214,174,0.95)'; ctx.strokeText(String(yr), W / 2, 300); ctx.fillStyle = '#8a1a14'; ctx.fillText(String(yr), W / 2, 300); ctx.restore();
}, { post: { grade: 'rgba(110,60,30,0.12)', vig: 0.8 }, name: 'S40 map darkens' });

// ---------------------------------------------------------------- S41 · RAGUSA, 1377 (75.224 - 77.015)  CLIMAX
// The walled city on the sea at golden hour; ships under sail; the place card.
shot(BAR_T(42), BAR_T(43), (ctx, lt, t, dur) => {
    const cam = { x: -40 + lt * 50, y: 0, z: 1.04, r: 0 };
    bdRagusa(ctx, t, cam, { horizon: 1000 });
    layer(ctx, cam, 0.9, () => { bdCog(ctx, 900 - lt * 60, 1520, 0.9, t, { sail: 1, dir: -1, roll: 0.8, crew: false }); bdCog(ctx, 300 + lt * 30, 1240, 0.45, t + 2, { sail: 1, dir: 1, roll: 0.6, crew: false }); });
    layer(ctx, cam, 0.5, () => { for (let i = 0; i < 6; i++) bdGull(ctx, 200 + i * 150 + Math.sin(t * 0.5 + i) * 50, 400 + i * 30, 0.6, t, i); });
}, { post: { grade: 'rgba(180,120,60,0.1)' }, name: 'S41 ragusa' });

// ---------------------------------------------------------------- S42 · THE HEALTH OFFICER (77.015 - 78.806)
// A rowing boat meets the arriving ship; the officer stands and raises his hand: stop. A yellow flag on the bow.
shot(BAR_T(43), BAR_T(44), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1.0, r: 0 }, stop = easeOut(clamp((lt - BEAT) / 0.3), 2);
    layer(ctx, cam, 0.12, () => bdSky(ctx, t, { kind: 'gold', sun: [200, 560], y1: 1000, cloudA: 0.35, cloud: '#ffe0c0', seed: 16 }));
    layer(ctx, cam, 0.3, () => { ctx.save(); ctx.translate(-300, 0); ctx.scale(0.8, 1); bdCityWall(ctx, 0, 1000, 960, 120, { step: 200 }); ctx.restore(); });
    layer(ctx, cam, 0.45, () => bdSea(ctx, t, 960, 2400, { streakX: 200, c0: '#7a8aa0', c1: '#1a2a40', hl: '#ffd8a0', foam: '230,235,245' }));
    layer(ctx, cam, 0.8, () => bdCog(ctx, 760, 1280, 1.0, t, { sail: 0.3 + 0.5 * (1 - stop), dir: -1, roll: 0.6, crew: false }));
    layer(ctx, cam, 1.0, () => {
        const bx = 330, by = 1720 + Math.sin(t * 1.3) * 8, rk = Math.sin(t * 1.1) * 0.03;
        ctx.save(); ctx.translate(bx, by); ctx.rotate(rk);
        const off = bdTownsperson(1301, { sex: 'm', adult: true }), ex = ttMix(TT_EX.grave, { lookX: 0.6, browDown: 0.4 }, 1); ex.yaw = 0.3;
        ttFigure(ctx, 20, -60, 0.75, off, ttIdlePose(t, { dir: 1, turn: 0.2, ex, handN: [120 + 60 * stop, -60 - 380 * stop], handF: [0, 150] }), BD_LT.gold, t);
        bdStander(ctx, t, -200, -40, 0.62, bdTownsperson(1305, { sex: 'm', adult: true }), { dir: 1, ex: TT_EX.work, handN: [140, 60], handF: [120, 80], Lt: BD_LT.gold, seed: 7, over: { sit: 1 } });
        ctx.fillStyle = lg(ctx, 0, -80, 0, 60, [[0, '#7a5434'], [1, '#2a1a0e']]); ctx.beginPath(); ctx.moveTo(-380, -80); ctx.lineTo(380, -80); ctx.quadraticCurveTo(360, 40, 200, 70); ctx.lineTo(-240, 70); ctx.quadraticCurveTo(-380, 40, -380, -80); ctx.fill(); ctx.strokeStyle = BD_INK; ctx.lineWidth = 4; ctx.stroke();
        ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-240, -60); ctx.lineTo(-420 + Math.sin(t * 2) * 30, 140); ctx.stroke();   // oar
        ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(350, -80); ctx.lineTo(350, -360); ctx.stroke(); const fl = Math.sin(t * 5) * 10; ctx.fillStyle = '#e8c030'; ctx.beginPath(); ctx.moveTo(350, -360); ctx.lineTo(480, -340 + fl); ctx.lineTo(350, -270); ctx.fill();
        ctx.restore();
    });
}, { post: { grade: 'rgba(180,120,60,0.1)' }, name: 'S42 officer' });

// ---------------------------------------------------------------- S43 · WAITING (78.806 - 80.597)
// Ships at anchor by an island; on the parchment above, the waiting days are counted off on the beat: 30 DAYS.
shot(BAR_T(44), BAR_T(45), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1.02 + lt * 0.02, r: 0 };
    layer(ctx, cam, 0.12, () => bdSky(ctx, t, { kind: 'dusk', sun: [820, 820], y1: 1150, cloudA: 0.35, seed: 18 }));
    layer(ctx, cam, 0.4, () => bdSea(ctx, t, 1100, 2400, { streakX: 820, c0: '#6a5a7a', c1: '#141a2a' }));
    layer(ctx, cam, 0.5, () => { ctx.fillStyle = '#4a4a3a'; ctx.beginPath(); ctx.moveTo(-200, 1110); ctx.quadraticCurveTo(200, 960, 560, 1105); ctx.fill(); for (let k = 0; k < 9; k++) bdPoplar(ctx, -100 + k * 60, 1080 - Math.sin(k / 9 * Math.PI) * 60, 90, t, k + 40); });
    layer(ctx, cam, 0.8, () => { for (let k = 0; k < 4; k++) bdCog(ctx, 420 + k * 210, 1240 + k * 60, 0.4 + k * 0.1, t + k, { sail: 0, dir: k % 2 ? 1 : -1, roll: 0.5, crew: false }); });
    // the tally plate
    const n = Math.min(30, Math.floor(lt / (BEAT / 2)) * 2 + 2);
    ctx.save(); ctx.fillStyle = 'rgba(232,214,174,0.94)'; ctx.beginPath(); ctx.roundRect(140, 180, 800, 330, 18); ctx.fill(); ttGrime(ctx, 140, 180, 800, 330, 0.4, 41, 1); ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), j = i % 5, x = 190 + g * 120 + j * 20, y = 230; if (j < 4) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 4, y + 110); ctx.stroke(); } else { ctx.beginPath(); ctx.moveTo(x - 90, y + 20); ctx.lineTo(x + 10, y + 90); ctx.stroke(); } }
    ctx.textAlign = 'center'; ctx.font = '700 70px Cinzel'; ctx.fillStyle = '#8a1a14'; ctx.fillText(`${n} DAYS`, 540, 460); ctx.restore();
}, { post: { grade: 'rgba(150,90,80,0.12)' }, name: 'S43 waiting' });

// ---------------------------------------------------------------- S44 · THE GATE OPENS (80.597 - 82.388)
// The city gate swings open on the fill; healthy sailors walk in toward us, into the light.
shot(BAR_T(45), BAR_T(46), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.03, r: 0 }, op = easeInOut(clamp(lt / 0.8), 2), cad = 1 / (2 * BEAT);
    layer(ctx, cam, 0.3, () => { bdSky(ctx, t, { kind: 'gold', sun: [540, 900], y1: 1300, cloudA: 0.3, seed: 19, cloud: '#ffe0c0' }); bdSea(ctx, t, 1150, 2400, { streakX: 540, c0: '#9a9aa8', c1: '#3a4a5a', hl: '#fff0c8' }); bdCog(ctx, 760, 1260, 0.5, t, { sail: 0, dir: -1, crew: false }); });
    layer(ctx, cam, 0.85, () => {   // sailors walking through the gate toward camera (they grow as they come)
        for (let k = 0; k < 3; k++) { const q = clamp((lt - 0.4 - k * 0.3) / 1.4); if (q <= 0) continue; const s = lerp(0.35, 0.72, q), x = 540 + (k - 1) * 160 * (0.6 + q), y = lerp(1360, 1720, q);
            ttFigure(ctx, x, y, s, bdTownsperson(1400 + k, { sex: 'm', adult: true }), ttWalkPose(t, { dir: k === 2 ? -1 : 1, cad, step: 120, turn: 0.05, ph0: k * 0.4, ex: ttMix(TT_EX.hope, { lookX: 0 }, 1) }), BD_LT.gold, t); }
    });
    layer(ctx, cam, 1.0, () => {   // the gate: a thick stone arch with two oak doors swinging inward
        ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, W + 800, H + 800); ctx.moveTo(840, 1900); ctx.lineTo(840, 900); ctx.arc(540, 900, 300, 0, Math.PI, true); ctx.lineTo(240, 1900); ctx.closePath(); ctx.fillStyle = '#b8a07a'; ctx.fill('evenodd'); ctx.clip('evenodd'); ttFillTile(ctx, ttStoneTile('#a8906c'), -400, -400, W + 800, H + 800, 0.9); ctx.fillStyle = 'rgba(40,24,10,0.35)'; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore();
        for (const sd of [-1, 1]) { const w = 300 * (1 - op * 0.85); ctx.fillStyle = lg(ctx, 540 + sd * 300 - sd * w, 0, 540 + sd * 300, 0, [[0, '#4a2e16'], [1, '#2a180a']]); ctx.beginPath(); ctx.moveTo(540 + sd * 300, 1900); ctx.lineTo(540 + sd * 300, 900); ctx.lineTo(540 + sd * (300 - w), 880 + op * 60); ctx.lineTo(540 + sd * (300 - w), 1900 + op * 40); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#1a0e06'; ctx.lineWidth = 4; ctx.stroke();
            ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 10; for (const yy of [1100, 1500]) { ctx.beginPath(); ctx.moveTo(540 + sd * 300, yy); ctx.lineTo(540 + sd * (300 - w), yy + op * 20); ctx.stroke(); } }
        ttShaft(ctx, [[300, 900], [780, 900], [1000, 1920], [100, 1920]], '#fff0c8', 0.15 * op);
    });
}, { post: { grade: 'rgba(180,130,70,0.1)' }, name: 'S44 gate' });

// ---------------------------------------------------------------- S45 · THE LABORATORY TODAY (82.388 - 84.179)  FINAL HOOK
// Match cut on the circle: the microscope's lens, then a scientist at the bench focusing the instrument.
shot(BAR_T(46), BAR_T(47), (ctx, lt, t, dur) => {
    const cam = { x: 60 - lt * 40, y: 0, z: 1.0, r: 0 };
    bdLab(ctx, t, cam, { scopeX: 720, scopeS: 1.25 });
    layer(ctx, cam, 1.0, () => { const ex = ttMix(TT_EX.content, { lookX: 0.6, lookY: 0.4, browIn: 0.3 }, 1); ex.yaw = 0.3; ex.blink = blinkAt(t, 13);
        bdModernBust(ctx, 330, 920, 0.95, BD_PERS.scientist, ex, BD_LT.lab, t, 'coat');
        armHand(ctx, 640, 1110, 0.7, -1.2, -1, BD_PERS.scientist.skin, BD_LT.lab, { curl: 0.5, spread: 0, armLen: 480 }, '#f2f4f6', '#dde2e6'); });
    const iris = clamp(1 - lt / 0.35); if (iris > 0) { ctx.save(); ctx.fillStyle = '#04060a'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(540, 820, 520 + (1 - iris) * 900, 0, TAU, true); ctx.fill('evenodd'); ctx.restore(); }
}, { post: { grade: 'rgba(200,220,240,0.06)', vig: 0.6, grain: 0.05 }, name: 'S45 lab' });

// ---------------------------------------------------------------- S46 · ANTIBIOTICS (84.179 - 85.523)
shot(BAR_T(47), BAR_T(47) + 3 * BEAT, (ctx, lt, t, dur) => {
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#e8eef2'], [1, '#c8d2d8']]); ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(120,140,160,0.12)'; ctx.lineWidth = 2; for (let x = 0; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    bdPetri(ctx, t, 540, 820, 440, { kill: easeOut(clamp(lt / 1.2), 2) });
    glow(ctx, 540, 400, 700, '#ffffff', 0.25);
}, { post: { grade: 'rgba(200,220,240,0.04)', vig: 0.5, grain: 0.05 }, name: 'S46 petri' });

// ---------------------------------------------------------------- S47 · RECOVERY (85.523 - 86.866)
// A clinician hands the medicine to a recovered patient, who smiles.
shot(BAR_T(47) + 3 * BEAT, BAR_T(48) + 2 * BEAT, (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1.0 + lt * 0.03, r: 0 };
    layer(ctx, cam, 0.5, () => soft(ctx, 's47', 6, c => bdLab(c, t, { x: -200, y: -200, z: 1.2, r: 0 }, { scope: false })));
    layer(ctx, cam, 1.0, () => {
        const exP = ttMix(TT_EX.hope, { smile: 0.8, lookX: -0.5 }, 1); exP.yaw = -0.3; bdModernBust(ctx, 780, 900, 0.9, Object.assign({}, bdTownsperson(1501, { sex: 'f', adult: true }), { medieval: false, head: 'none', hair: 'bun' }), exP, BD_LT.lab, t, 'gown');
        const exC = ttMix(TT_EX.content, { smile: 0.5, lookX: 0.5 }, 1); exC.yaw = 0.3; bdModernBust(ctx, 280, 980, 0.95, BD_PERS.clinician, exC, BD_LT.lab, t, 'scrubs');
        const q = easeOut(clamp(lt / 0.5), 2), hx = lerp(420, 560, q);
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(hx - 50, 1180, 100, 150, 14); ctx.fill(); ctx.fillStyle = '#e86a2a'; ctx.fillRect(hx - 50, 1180, 100, 40); ctx.strokeStyle = '#9aa4ae'; ctx.lineWidth = 3; ctx.stroke();
        ttHand(ctx, hx - 40, 1300, 0.55, -1.2, 1, BD_PERS.clinician.skin, BD_LT.lab, { arm: false, curl: 0.7 });
    });
}, { post: { grade: 'rgba(200,220,240,0.05)', vig: 0.6, grain: 0.05 }, name: 'S47 recovery' });

// ---------------------------------------------------------------- S48 · DAWN, THE LANTERN GOES OUT (86.866 - 90.000)
// Back to the harbour: the cog moored and still, its lantern burning; on the final hit (87.761) it gutters and goes
// out, a thread of smoke; the camera pulls back as the light falls to the dusk tone of frame 0 (the loop).
shot(BAR_T(48) + 2 * BEAT, BM.duration + 0.1, (ctx, lt, t, dur) => {
    const hit = BAR_T(49), out = t >= hit, pull = easeInOut(clamp((t - hit) / 2.1), 2), cam = { x: 0, y: -60 * pull, z: 1.6 - 0.6 * pull, r: 0 };
    bdHarbour(ctx, t, cam, { sky: 'dawn', sun: [800, 820], horizon: 900, towerAt: 3 });
    layer(ctx, cam, 0.8, () => bdCog(ctx, 600, 1380, 1.1, t, { sail: 0, dir: -1, roll: 0.3, crew: false }));
    layer(ctx, cam, 1.0, () => {
        const lx = 360, ly = 1080; ctx.strokeStyle = '#1a1008'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(lx, 400); ctx.lineTo(lx, ly - 70); ctx.stroke();
        ttLantern(ctx, lx, ly, 1.6, t, out ? 0 : 1);
        if (!out) glow(ctx, lx, ly, 260, '#ffb060', 0.5); else { glow(ctx, lx, ly, 200, '#ff8a3a', 0.4 * Math.exp(-(t - hit) / 0.15)); ttSmoke(ctx, t - hit, lx, ly - 60, '#c8c0c8', 0.35 * Math.exp(-(t - hit) / 1.8), 5, 7, 300, 0.4); }
    });
    // the light falls back toward the dusk of frame 0 (loop)
    const fall = clamp((t - 88.8) / 1.2); if (fall > 0) { ctx.fillStyle = `rgba(42,30,70,${0.45 * fall})`; ctx.fillRect(0, 0, W, H); }
}, { post: { grade: 'rgba(120,90,110,0.12)' }, name: 'S48 dawn lantern' });
