// eg4_qt2.js — quality test, the seventh plague (montage 7.167 → 10.749): HAIL AND FIRE, the visual peak.
// H1 (7.167 → 8.958) wide: a storm deck rolls over the town; lightning on the drop (7.167) splits the sky behind the
// temple pylon and lights the whole town in true colour; hail hammers roofs, jars and the barley; fire runs along the
// ground through the field (Exodus 9:24), smoke streams downwind, flags whip; Ipy, Nebet and Baki run for home under his
// cloak. Beats: 7.615 clap - a stone shatters a rooftop jar; 8.063 doum - a frond tears off the palm and tumbles away;
// 8.287 tabl - a stone bursts on the path; 8.510 clap - the striped awning rips and flies; far lightning on 8.063.
// H2 (8.958 → 10.749) medium: the family reaches their doorway, Ipy holds his cloak over his wife and son; a jar on the
// step shatters on 9.406; lightning on 9.854 lights their faces; Ipy looks up at the sky; they draw back on 10.302.
QT.HL = QT.lit(0.55, '#eef0ff', '#2a2a44', '#f6f6ff', { rimK: 0.8, rimA: 0.5 });
QT.H1F = [
    { t: 7.167, bolt: [[790, -20], [850, 610]], seed: 71, deck: [800, 120, 900] },
    { t: 8.063, bolt: [[170, 120], [120, 560]], seed: 83, deck: [180, 180, 520], k: 0.75 },
    { t: 8.510, deck: [520, 160, 700], k: 0.6 },
];
QT.flashAt = (list, t) => { let f = 0; for (const e of list) f = Math.max(f, ST4.strike(t, e.t) * (e.k || 1)); return f; };
QT.stormDecks = function () {
    return {
        hi: W4.cloudField('stormHi', W + 600, 760, 41, { oct: [[640, 220, 0.55], [250, 96, 0.25], [84, 36, 0.13], [26, 12, 0.07]], env: v => 0.95 + 0.25 * (1 - v), th: 0.34, soft: 0.1, Ld: [0.3, 1], off: 26, light: '#c6cadc', base: '#7c8098', shade: '#34344a', amb: 0.45, edgeK: 1.1, thickK: 1.3, topK: -0.1, baseK: 0.3, wash: 0.4 }),
        lo: W4.cloudField('stormLo', W + 800, 440, 47, { oct: [[300, 110, 0.5], [120, 50, 0.27], [46, 20, 0.15], [16, 8, 0.08]], env: v => smooth(clamp(v / 0.3)) * (1 - smooth(clamp((v - 0.65) / 0.35))) * 1.15, th: 0.46, soft: 0.07, Ld: [0.2, 1], off: 18, light: '#b8bcd0', base: '#6a6c84', shade: '#2a2a3c', amb: 0.5, edgeK: 1.2, thickK: 1.2, baseK: 0.35 }),
    };
};
QT.HOUSES1 = [   // x, base y, w, h, seed, opts
    [-70, 1040, 250, 250, 21, { side: 30, roof: [['jar', 0.2], ['sheaf', 0.55], ['rug', 0.85]], door: true, mat: true }],
    [190, 1046, 230, 300, 26, { side: 26, frieze: true, roof: [['basket', 0.3], ['malqaf', 0.7]], door: true }],
    [430, 1040, 200, 220, 33, { side: 28, roof: [['sheaf', 0.4], ['jar', 0.8]], door: true, mat: true }],
];
QT.hailTown = function () {
    const Lw = QT.HL.Lw;
    return W4.cache('hailTown', W + 120, 1320, (x) => {
        x.translate(60, 0);
        // far bank: a village and palms under the storm
        x.save(); x.fillStyle = '#8a8ca4';
        for (let i = 0; i < 12; i++) { const bx = -60 + i * 100 + (i % 3) * 14, bh = 34 + (i * 29 % 46); x.fillRect(bx, 1000 - bh, 80 + (i % 2) * 20, bh + 10); }
        x.restore();
        for (let i = 0; i < 9; i++) { x.save(); x.globalAlpha = 0.85; W4.palm(x, -40 + i * 140 + (i * 37 % 60), 1004, 0.32 + (i % 3) * 0.04, 200 + i, 0, { L: Lw, noDates: true, frond: '#5a6a60', trunk: '#7a7070', lean: 0.25 }); x.restore(); }
        W4.fade(x, -60, 700, W + 120, 320, '#9a9cb6', 0.35);
        // the temple pylon on the right, the town houses on the left
        W4.pylon(x, 820, 1030, 0.86, Lw, {});
        for (const [hx, hy, hw, hh, sd, o] of QT.HOUSES1) W4.house(x, hx, hy, hw, hh, sd, Lw, o);
        // the field: dark earth band behind the barley, the path in front of the houses
        x.fillStyle = lg(x, 0, 1030, 0, 1320, [[0, '#8c7a5c'], [0.2, '#7a6a48'], [1, '#5a5034']]); x.fillRect(-60, 1036, W + 120, 290);
        x.fillStyle = 'rgba(180,160,120,0.6)'; x.beginPath(); x.moveTo(-60, 1040); x.lineTo(W + 60, 1040); x.lineTo(W + 60, 1068); x.quadraticCurveTo(500, 1076, -60, 1064); x.fill();
        P4.texAtop(x, 'sand', 0.5, 'overlay', 1.2);
    });
};
// a palm frond torn loose: the rachis curves, leaflets hang off it; tumbles with the wind
QT.frond = function (ctx, x, y, s, ang, t, c = '#4a6a40') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.lineCap = 'round';
    ctx.strokeStyle = '#7a6a40'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(110, -40, 230, 10); ctx.stroke();
    ctx.strokeStyle = c; ctx.lineWidth = 3;
    for (let i = 2; i < 22; i++) {
        const u = i / 22, px = 230 * u, py = -40 * 2 * u * (1 - u) * 1.2 + 10 * u * u, L = 60 * Math.sin(u * Math.PI) + 14, fl = Math.sin(t * 18 + i) * 0.2;
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 14 + Math.cos(0.9 + fl) * L * 0.3, py + sd * L * (0.7 + fl * 0.3)); ctx.stroke(); }
    }
    ctx.restore();
};
QT.runPose = (t, ph, o = {}) => {
    const c = Math.sin((t + ph) * Math.PI / 0.19), d = Math.abs(Math.cos((t + ph) * Math.PI / 0.19)), k = o.child ? 0.78 : 1;
    const base = { fd: -1, yaw: -0.3, lean: 0.22, hipY: (-424 + 14 * d) * k,
        legL: { f: [(-115 * c - 10) * k, -75 * Math.max(0, c) * k], bend: -1 }, legR: { f: [(115 * c - 10) * k, -75 * Math.max(0, -c) * k], bend: -1 },
        armL: { w: [(80 * c + 10) * k, -470 * k], hand: 'fist', bend: 1 }, armR: { w: [(-80 * c - 10) * k, -480 * k], hand: 'fist', bend: 1, front: true },
        head: { ex: { yaw: -0.3, wide: 0.9, browUp: 1, browIn: 0.9, jaw: 0.5 * (0.6), pitch: -0.05 } } };
    delete o.child;
    return Object.assign(base, o);
};
QT.shotH1 = function (ctx0, t, lt) {
    let ctx = ctx0;
    const LS = QT.HL, Lw = LS.Lw, fl = QT.flashAt(QT.H1F, t), wind = 0.85;
    const z = 1 + 0.035 * smooth(clamp(lt / 1.8)), cx = 540, cy = 1000;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    // sky: a base gradient, then the high deck and the low rolling deck, each lit from within by the strikes
    ctx.fillStyle = lg(ctx, 0, 0, 0, 1050, [[0, '#5a5e7a'], [0.6, '#8a8ca6'], [1, '#b0aab8']]); ctx.fillRect(-60, -60, W + 120, 1110);
    const D = QT.stormDecks(), fls = QT.H1F.filter(e => e.deck).map(e => ({ x: e.deck[0], y: e.deck[1], r: e.deck[2], a: ST4.strike(t, e.t) * (e.k || 1) }));
    const hx = -260 - lt * 30, lx = -300 - lt * 110;
    ST4.litDeck(ctx, D.hi, hx, -40, fls, { k: 'h' });
    for (const e of QT.H1F) if (e.bolt) ST4.bolt(ctx, ST4.boltGeo('h1b' + e.seed, e.bolt[0], e.bolt[1], e.seed), ST4.strike(t, e.t) * (e.k || 1), e.k || 1);
    ST4.litDeck(ctx, D.lo, lx, 420, fls.map(f => Object.assign({}, f, { r: f.r * 0.8 })), { k: 'l' });
    // the town
    ctx.drawImage(QT.hailTown(), -60, 0);
    // flags on the pylon masts whip in the wind
    for (const [fx, fc, sd] of [[820 - 0.86 * 182, '#c03a2a', 1], [820 - 0.86 * 98, '#e8d8b0', 2], [820 + 0.86 * 98, '#2e5a8a', 3], [820 + 0.86 * 182, '#c03a2a', 4]])
        W4.flag(ctx, [fx, 1030 - 0.86 * 60], [fx + 6, 1030 - 0.86 * 520], 90, 16, t, wind, fc, sd);
    // rooftop jar (house 2) until the stone hits it on 7.615
    if (t < 7.615) W4.jar(ctx, 300, 1046 - 300, 0.62, Lw, { c: '#b0623a' });
    // the striped awning on house 1 flaps, then rips loose on 8.510 and flies off downwind
    { const rip = t - 8.510, ax = 40, ay = 1040 - 160;
      const N = 12, U = [], Dn = [], k = rip > 0 ? Math.min(1, rip / 0.4) : 0;
      for (let i = 0; i <= N; i++) { const u = i / N, wv = Math.sin(u * 6 - t * 16) * 8 * u + Math.sin(u * 11 - t * 27) * 3;
        const ox = rip > 0 ? rip * 900 * (0.6 + u * 0.4) : 0, oy = rip > 0 ? -rip * 260 + Math.sin(rip * 9 + u * 3) * 30 : 0;
        U.push([ax + u * 120 + ox, ay + wv * 0.5 + oy - u * 10 * k]); Dn.push([ax + u * 120 + 10 + ox + 30 * u * wind, ay + 54 + wv + oy]); }
      ctx.save(); ctx.fillStyle = '#e2d4b4'; ctx.beginPath(); U.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); for (let i = N; i >= 0; i--) ctx.lineTo(Dn[i][0], Dn[i][1]); ctx.closePath(); ctx.fill();
      ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(170,60,40,0.75)'; for (let i = 1; i < N; i += 3) { ctx.beginPath(); ctx.moveTo(U[i][0], U[i][1]); ctx.lineTo(U[i + 1][0], U[i + 1][1]); ctx.lineTo(Dn[i + 1][0], Dn[i + 1][1]); ctx.lineTo(Dn[i][0], Dn[i][1]); ctx.fill(); } ctx.restore();
      if (rip < 0) { ctx.strokeStyle = '#5a4028'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ax + 4, ay); ctx.lineTo(ax + 4, ay + 120); ctx.moveTo(ax + 120, ay); ctx.lineTo(ax + 124, ay + 120); ctx.stroke(); } }
    // the big palm by the houses bends hard; a frond tears loose on 8.063 and tumbles away
    W4.palm(ctx, 650, 1062, 0.78, 91, t, { L: Lw, wind: 2.4, lean: 0.25 });
    if (t > 8.063) { const u = t - 8.063; QT.frond(ctx, 760 + u * 520, 600 - u * 160 + u * u * 140, 0.9, -0.3 + u * 5.5, t); }
    // the family running home along the path under the storm (they reach the doorway in H2)
    const [Fc, fx] = QT.layer('H1f', ctx);
    const run = clamp((t - 7.167) / 1.79), px = lerp(1030, 160, run);
    const Lr = { L: LS.L };
    QT.human(fx, px + 150, 1064, 0.3, C4.baki, QT.runPose(t, 0.09, { child: true, head: { ex: { yaw: -0.3, wide: 1, browUp: 1, jaw: 0.5 * (0.9), pitch: -0.1 } } }), LS, t, Lr);
    QT.human(fx, px + 70, 1062, 0.34, C4.nebet, QT.runPose(t, 0.05, { armL: { w: [-40, -700], hand: 'open', bend: 1 } }), LS, t, Lr);
    QT.human(fx, px, 1060, 0.36, C4.ipy, QT.runPose(t, 0, { armL: { w: [30, -900], hand: 'grip', bend: 1 }, armR: { w: [-130, -880], hand: 'grip', bend: 1, front: true } }), LS, t, Object.assign({}, Lr, { props: (c, K, arms, st) => {
        if (st !== 'front') return;   // his cloak held up over his head, streaming in the wind
        const a = arms.L.Wr, b = arms.R.Wr, m = P4.v(a, b, 0.5), wv = Math.sin(t * 15) * 8;
        c.save(); c.fillStyle = '#7a2e24'; c.beginPath(); c.moveTo(b[0], b[1]); c.quadraticCurveTo(m[0], m[1] - 50, a[0], a[1]); c.quadraticCurveTo(a[0] + 120, a[1] + 40 + wv, a[0] + 230, a[1] + 120 + wv); c.quadraticCurveTo(a[0] + 120, a[1] + 120, b[0] + 30, b[1] + 60); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(30,10,10,0.6)'; c.lineWidth = 3; c.stroke(); c.restore(); } }));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Fc, 0, 0); ctx.restore();
    // the field in perspective: barley bands from the path to the camera; fire runs diagonally across it toward us
    const ft0 = 7.24, fdur = 1.7, P0 = [-60, 1130], P1 = [1150, 1700];
    const fpt = u => [lerp(P0[0], P1[0], u), lerp(P0[1], P1[1], u) + Math.sin(u * 7) * 18];
    const fu = clamp((t - ft0) / fdur), zf = y => clamp((y - 1040) / 880);
    // burnt: a field point is burnt once the front has passed its nearest point on the fire line
    const burnAt = (x, y) => { const u = clamp(((x - P0[0]) * (P1[0] - P0[0]) + (y - P0[1]) * (P1[1] - P0[1])) / ((P1[0] - P0[0]) ** 2 + (P1[1] - P0[1]) ** 2)); const ta = ft0 + u * fdur, q = fpt(u); const dd = Math.abs(y - q[1]); return clamp((t - ta - 0.3 - dd / 600) / 0.9) * clamp(1 - dd / 260); };
    ctx.fillStyle = lg(ctx, 0, 1060, 0, 1940, [[0, '#7a6a48'], [0.4, '#5e5236'], [1, '#3a3022']]); ctx.fillRect(-60, 1066, W + 120, 880);
    const bands = [[1110, 0.55, 260, 3], [1180, 0.75, 240, 4], [1270, 1.0, 220, 5], [1380, 1.3, 190, 6], [1500, 1.6, 160, 7], [1640, 2.0, 130, 8]];
    const flames = []; for (let i = 0; i < 64; i++) { const u = (i * 0.5 + hash(i * 3.7) * 0.8) / 32, q = fpt(u), dz = (hash(i * 5.9) - 0.5) * (40 + 120 * zf(q[1])); flames.push([u, [q[0] - dz * 0.4, q[1] + dz]]); } flames.sort((a, b) => a[1][1] - b[1][1]);
    let fi = 0;
    const fireUpTo = (yMax, hot) => {   // draw the flames that lie behind this band
        for (; fi < flames.length && flames[fi][1][1] < yMax; fi++) {
            const [u, q] = flames[fi], ta = ft0 + u * fdur, age = t - ta; if (age < 0) continue;
            const kk = clamp(age / 0.25) * (0.4 + 0.6 * (age > 1.3 ? clamp(1 - (age - 1.3) / 0.8) : 1)), sc = 0.5 + zf(q[1]) * 1.4;
            if (!hot) { glow(ctx, q[0], q[1] - 40 * sc, 150 * sc, '#ff7a2a', 0.3 * kk, 'lighter'); continue; }
            ST4.flame(ctx, q[0], q[1], 80 * sc * (0.7 + 0.5 * hash(fi * 2.3)), 210 * sc * (0.6 + 0.7 * hash(fi * 9.7)), t, 30 + fi, kk, { wind: 0.5 });
        }
    };
    for (const [yb, k, n, sd] of bands) {
        fireUpTo(yb - 8);
        W4.barley(ctx, -60, W + 60, yb, 60 + 80 * k, n, sd, t, { wind, c0: '#c8b060', c1: '#7a7a34', k, bend: 0.28 + 0.05 * k, burn: x => burnAt(x, yb) });
        ST4.pile(ctx, t, 7.3, 9.3, 60, sd, j => [lerp(-40, W + 40, hash(j * 3.1 + sd)), yb + 4 + hash(j * 1.3 + sd) * 30, zf(yb)]);
    }
    fireUpTo(1e9);
    ST4.embers(ctx, t, { x0: P0[0], x1: lerp(P0[0], P1[0], fu), y: x => fpt(clamp((x - P0[0]) / (P1[0] - P0[0])))[1], n: 80, seed: 4, wind: 0.5, rise: 560 });
    W4.basket(ctx, 860, 1800, 1.7, Lw, 9, { fill: '#9a8040' });
    ST4.pile(ctx, t, 7.3, 9.3, 220, 3, j => { const zz = hash(j * 1.7 + 0.3); return [lerp(-40, W + 40, hash(j * 3.1 + 0.7)), lerp(1700, 1930, zz), 0.7 + zz * 0.3]; });
    W4.barley(ctx, -80, W + 80, 1950, 280, 80, 9, t, { wind: wind * 1.1, c0: '#b8a058', c1: '#6a6a30', k: 2.7, bend: 0.38 + 0.25 * smooth(clamp((t - 7.4) / 1.4)) });
    // the storm grade (the strikes ease it off and show the town in true colour); fire light after it
    ctx.restore();
    ST4.grade(ctx, 0.62, fl, { c: '#4a5480', top: 0.25 });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    { const q = fpt(fu * 0.7), r0 = 700; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, q[0], q[1] - 120, 0, r0, [[0, `rgba(255,120,40,${(0.32 + 0.06 * noise1(t * 9)) * clamp((t - ft0) / 0.4)})`], [0.5, 'rgba(255,110,40,0.12)'], [1, 'rgba(255,110,40,0)']]); ctx.fillRect(q[0] - r0, q[1] - 120 - r0, 2 * r0, 2 * r0); ctx.restore(); }
    // smoke from the burnt line streams downwind and up across the town
    for (let i = 0; i < 6; i++) { const u = i / 5, q = fpt(u), st0 = ft0 + u * fdur + 0.15; if (t > st0) ST4.smoke(ctx, q[0], q[1] - 40, t, 50 + i, { t0: st0, n: 10, rise: 760, drift: 420, r: 70 + zf(q[1]) * 70, a: 0.5, rate: 0.75, c: '#7a625a', fire: true }); }
    // flames again on top of the grade, additively (so they stay hot)
    { const [Hc, hx2] = QT.layer('H1fire', ctx); const keep = ctx; fi = 0; const cc = ctx; ctx = hx2; fireUpTo(1e9, true); ctx = cc;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(5px)'; ctx.drawImage(Hc, 0, 0); ctx.filter = 'blur(1.2px)'; ctx.drawImage(Hc, 0, 0); ctx.restore(); }
    // hail over everything; big stones on the beats
    ST4.hail(ctx, t, { t0: 7.1, n: 300, period: 0.75, yTop: -60, ground: (zz) => lerp(1060, 1940, zz), r: zz => lerp(1.8, 9, zz * zz), wind: 0.2, v: 2700, seed: 9, surf: QT.HOUSES1.map(([hx, hy, hw, hh]) => [hx, hx + hw, hy - hh, 0, 0.12]).concat([[820 - 0.86 * 370, 820 + 0.86 * 370, 1030 - 0.86 * 420, 0, 0.1]]) });
    ST4.impact(ctx, t, 7.615, 300, 1046 - 300 - 10, 1.0, { frag: [['#eef6ff', 8], ['#b0623a', 12]], seed: 1, wind: 0.2 });
    ST4.impact(ctx, t, 8.287, 760, 1790, 1.6, { frag: [['#eef6ff', 12], ['#c8b060', 10]], seed: 2, dust: '150,140,130', floor: 1820, straw: true });
    ST4.impact(ctx, t, 8.510, 100, 1040 - 160, 0.9, { frag: [['#eef6ff', 8], ['#e2d4b4', 6]], seed: 3, straw: true });
    ctx.restore();
};

// ---------------------------------------------------------------- H2: the doorway
// Close and low: the family's doorway fills the right of frame; the street and its houses recede on the left into the
// storm. Ipy, behind, holds his cloak out over Nebet and Baki like a roof; the lamp inside rims them warm; hail bursts
// on the step and piles in the street; the 9.854 strike lights their faces cold from the left.
QT.hailDoor = function () {
    const Lw = QT.HL.Lw;
    return W4.cache('hailDoor2', W + 80, H, (x) => {
        x.translate(40, 0);
        // the street receding on the left: two house fronts in perspective, closed by a far wall
        x.fillStyle = lg(x, 0, 0, 0, 1100, [[0, '#4a4e6a'], [1, '#8a8aa4']]); x.fillRect(-40, 0, 520, 1100);
        W4.house(x, 150, 1040, 230, 380, 47, Lw, { side: 0, door: true, roof: [['sheaf', 0.3], ['jar', 0.75]], awning: { x: 170, w: 120, h: 100, c: '#d8c8a8', stripe: 'rgba(160,60,40,0.5)' } });
        W4.house(x, -140, 1110, 300, 600, 44, Lw, { side: 70, door: true, roof: [['jar', 0.3], ['rug', 0.7]], mat: true });
        // the street floor, packed earth darkening toward us
        x.fillStyle = lg(x, 0, 1030, 0, H, [[0, '#8a7a60'], [0.4, '#6a5a44'], [1, '#3a3026']]); x.fillRect(-40, 1030, W + 80, H - 1030);
        P4.texAtop(x, 'sand', 0.45, 'overlay', 1.4);
        // the family's house front, close: plastered mudbrick, frieze, the door frame, the dark room with a lamp
        W4.house(x, 440, 1500, 720, 1560, 52, Lw, { side: -90, door: false, win: 0, beams: true, frieze: true, roof: [], bare: 1 });
        x.save(); x.fillStyle = 'rgba(150,70,44,0.75)'; x.fillRect(350, 1200, 260, 300); x.fillStyle = 'rgba(40,24,20,0.6)'; x.fillRect(350, 1196, 260, 8); x.fillStyle = 'rgba(46,90,138,0.7)'; x.fillRect(350, 1212, 260, 6);
        x.strokeStyle = 'rgba(80,50,36,0.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(470, 640); x.lineTo(486, 760); x.lineTo(478, 860); x.moveTo(486, 760); x.lineTo(520, 800); x.stroke();
        x.fillStyle = 'rgba(30,18,14,0.9)'; x.fillRect(450, 900, 90, 120); x.fillStyle = 'rgba(255,170,90,0.5)'; x.fillRect(462, 912, 66, 96); x.fillStyle = '#5a3e26'; for (let k = 0; k < 4; k++) x.fillRect(458 + k * 22, 900, 6, 120);
        x.restore();
        x.save(); x.fillStyle = '#160c0a'; x.fillRect(620, 500, 430, 1000);
        x.fillStyle = rg(x, 900, 980, 0, 460, [[0, 'rgba(255,176,96,0.75)'], [0.45, 'rgba(190,96,44,0.3)'], [1, 'rgba(40,20,14,0)']]); x.fillRect(620, 500, 430, 1000);
        // inside: a shelf with jars and a lamp niche, barely seen
        x.fillStyle = 'rgba(90,56,36,0.8)'; x.fillRect(880, 760, 170, 10); x.fillStyle = 'rgba(150,90,50,0.8)'; for (let k = 0; k < 3; k++) { x.beginPath(); x.ellipse(910 + k * 46, 736, 16, 24, 0, 0, TAU); x.fill(); }
        glow(x, 980, 700, 60, '#ffc070', 0.8); x.fillStyle = '#ffe0a0'; x.beginPath(); x.ellipse(980, 706, 5, 9, 0, 0, TAU); x.fill();
        x.restore();
        P4.paint(x, [580, 420, 1120, 1540], [P4.poly([[596, 1502], [596, 486], [1090, 486], [1090, 1502], [1070, 1502], [1070, 506], [618, 506], [618, 1502]]), P4.poly([[574, 486], [578, 446], [1100, 446], [1104, 486]])], '#6a4a2e', W4.look(Lw, { tex: 'wood', texA: 0.5, texS: 0.6, core: 0.5, coreBlur: 8 }), a => { a.fillStyle = '#2e5a8a'; a.fillRect(582, 454, 516, 8); a.fillStyle = '#b8902e'; a.fillRect(582, 466, 516, 6); a.fillStyle = '#a8462e'; a.fillRect(582, 476, 516, 5); });
        P4.paint(x, [520, 1470, 1140, 1560], [P4.poly([[560, 1500], [1120, 1500], [1130, 1540], [548, 1540]])], '#b4a080', W4.look(Lw, { tex: 'plaster', texA: 0.5, core: 0.4 }));
    });
};
QT.shotH2 = function (ctx, t, lt) {
    const LS = QT.HL, Lw = LS.Lw, F2 = [{ t: 9.854, deck: [200, 100, 700] }, { t: 8.958, deck: [200, 100, 500], k: 0.45 }], fl = QT.flashAt(F2, t), wind = 0.8;
    const z = 1.0 + 0.035 * smooth(clamp(lt / 1.8)), cx = 600, cy = 900;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    const D = QT.stormDecks();
    ST4.litDeck(ctx, D.lo, -420 - lt * 100, 40, F2.map(e => ({ x: e.deck[0], y: e.deck[1], r: e.deck[2], a: ST4.strike(t, e.t) * (e.k || 1) })), { k: 'd' });
    ctx.drawImage(QT.hailDoor(), -40, 0);
    if (t < 9.406) W4.jar(ctx, 470, 1520, 1.5, Lw, { c: '#b46a3e', band: 'rgba(40,70,100,0.7)' });
    // the family
    const [Fc, fx] = QT.layer('H2f', ctx);
    const flinch = QT.hit([9.406], t, 0.2), look = smooth(clamp((t - 9.72) / 0.3)), back = smooth(clamp((t - 10.302) / 0.45)), arrive = 1 - smooth(clamp((t - 8.958) / 0.35));
    const ix = 860 + back * 50 - arrive * 60, iy = 1520, is = 1.16;
    let G = null;
    const F = p => [(p[0] - ix) / is, (p[1] - iy) / is];
    const ipy = { fd: -1, yaw: -0.3, lean: 0.3 + flinch * 0.05 - look * 0.08, bend: 0.15,
        armL: { w: F([470 + back * 30, 600]), hand: 'grip', bend: 1 }, armR: { w: F([705 + back * 30, 560]), hand: 'grip', bend: 1, front: true },
        legL: { f: [-60, 0] }, legR: { f: [40, 0] },
        head: { dx: -4, ex: { yaw: -0.36, wide: 0.6 + look * 0.5, browUp: 0.8 + look * 0.3, browIn: 1, jaw: 0.5 * (0.35 + look * 0.5), pitch: 0.18 - look * 0.4, lookY: -0.45 * look } } };
    QT.human(fx, ix, iy, is, C4.ipy, ipy, LS, t, { props: (c, K, arms, st) => { if (st !== 'front') return; const M = c.getTransform(); const tp = p => { const q = M.transformPoint(new DOMPoint(p[0], p[1])); return [q.x, q.y]; };
        G = { a: tp(arms.L.Wr), b: tp(arms.R.Wr), n: tp([K.neckTop[0], K.neckTop[1] - 250]), s: tp(K.S.shL[0] > K.S.shR[0] ? K.S.shL : K.S.shR) }; } });
    const nebet = { fd: -1, yaw: -0.4, lean: 0.22 + flinch * 0.12, bend: 0.12, armL: { w: K => P4.add(K.face.mouth, [-6, 64]), hand: 'cover', bend: 1, front: true, fsU: 0.62, fsF: 0.86, ha: -0.1 }, armR: { w: [-150, -470], hand: 'open', bend: 1, front: true },
        legL: { f: [-40, 0] }, legR: { f: [30, 0] }, head: { dx: -4, ex: { yaw: -0.42, wide: 0.75 + flinch * 0.3 + look * 0.2, browUp: 1, browIn: 1, squint: flinch * 0.7, jaw: 0.5 * (0.45 + flinch * 0.4), pitch: 0.12 + flinch * 0.22 - look * 0.22, lookY: -0.2 * look } } };
    QT.human(fx, 690 + back * 40 - arrive * 50, 1530, 1.06, C4.nebet, nebet, LS, t, {});
    const baki = { fd: -1, yaw: -0.2, lean: 0.06 + flinch * 0.15, armL: { w: [90, -560], hand: 'open', bend: -1 }, armR: { w: [150, -520], hand: 'open', bend: -1, front: true },
        legL: { f: [-30, 0] }, legR: { f: [26, 0] }, head: { ex: { yaw: -0.3, wide: 1, browUp: 1, browIn: 0.9, jaw: 0.5 * (0.6 + flinch * 0.3), pitch: -0.12 + flinch * 0.3, squint: flinch * 0.6 } } };
    QT.human(fx, 560 + back * 40 - arrive * 40, 1536, 1.06, C4.baki, baki, LS, t, {});
    // the cloak: over his head and back, held out on both hands like a roof over his wife and son; its loose front
    // corner flaps in the wind
    if (G) {
        const { a, b, n, s: sh } = G, wv = Math.sin(t * 13) * 12 + Math.sin(t * 21) * 6, m = P4.v(a, b, 0.5);
        const outer = [[sh[0] + 130, sh[1] + 330], [sh[0] + 110, sh[1] + 40], [n[0] + 90, n[1] + 10], [n[0] + 10, n[1] - 30], [P4.v(n, a, 0.5)[0], Math.min(n[1], a[1]) - 26], [a[0] - 6, a[1] - 30],
            [a[0] - 70 - wv * 0.4, a[1] + 40], [a[0] - 96 + wv, a[1] + 170], [a[0] - 44 + wv * 0.5, a[1] + 120], [a[0] + 4, a[1] + 60], [m[0], m[1] + 64], [b[0] + 20, b[1] + 44], [b[0] + 70, b[1] + 30], [sh[0] + 80, sh[1] + 120], [sh[0] + 76, sh[1] + 300]];
        P4.paint(fx, [a[0] - 220, Math.min(n[1], a[1]) - 200, sh[0] + 260, sh[1] + 420], [P4.path(outer, true, 0.4)], '#7a2e24', W4.look(Lw, { tex: 'linen', texA: 0.55, core: 0.75, coreBlur: 18, hi: 0.35, inkW: 1.3 }), mm => {
            mm.strokeStyle = 'rgba(40,10,10,0.5)'; mm.lineWidth = 3.5;
            for (let k = 0; k < 5; k++) { const u = (k + 1) / 6, p = P4.v(a, n, u); mm.beginPath(); mm.moveTo(a[0], a[1]); mm.quadraticCurveTo(p[0], p[1] - 30, p[0] + 20, p[1] + 90); mm.stroke(); }
            for (let k = 0; k < 4; k++) { mm.beginPath(); mm.moveTo(n[0] + 40 + k * 14, n[1]); mm.quadraticCurveTo(sh[0] + 90 + k * 10, sh[1] + 40, sh[0] + 84 + k * 12, sh[1] + 220 + k * 30); mm.stroke(); }
            mm.strokeStyle = 'rgba(210,150,80,0.8)'; mm.lineWidth = 6; mm.beginPath(); mm.moveTo(a[0] + 4, a[1] + 62); mm.quadraticCurveTo(m[0], m[1] + 78, b[0] + 20, b[1] + 46); mm.stroke();
        });
    }
    QT.shadow(ctx, Fc, 1520, { a: 0.35, k: 0.1, skew: -0.5, blur: 6 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Fc, 0, 0); ctx.restore();
    ST4.pile(ctx, t, 8.9, 10.8, 420, 5, j => { const zz = hash(j * 1.9 + 0.4); return [lerp(-40, 560, hash(j * 2.3 + 0.1)), lerp(1060, 1930, zz), 0.3 + zz * 0.7]; });
    ST4.pile(ctx, t, 8.9, 10.8, 200, 6, j => { const zz = hash(j * 1.3 + 0.2); return [lerp(500, W + 40, hash(j * 2.9 + 0.5)), lerp(1560, 1930, zz), 0.6 + zz * 0.4]; });
    W4.basket(ctx, 150, 1800, 2.1, Lw, 11, { fill: '#9a8040' });
    ctx.restore();
    ST4.grade(ctx, 0.58, fl, { c: '#4a5480', top: 0.2 });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 960, 960, 0, 620, [[0, 'rgba(255,160,80,0.38)'], [0.6, 'rgba(255,140,70,0.12)'], [1, 'rgba(255,140,70,0)']]); ctx.fillRect(300, 300, 1400, 1400); ctx.restore();
    ST4.hail(ctx, t, { t0: 8.4, n: 240, period: 0.7, yTop: -60, ground: (zz) => lerp(1050, 1940, zz), r: zz => lerp(2, 10, zz * zz), wind: 0.22, v: 2800, seed: 13, x0: -100, x1: 600 });
    ST4.hail(ctx, t, { t0: 8.4, n: 50, period: 0.7, yTop: -60, ground: (zz) => lerp(1560, 1940, zz), wind: 0.22, v: 2800, seed: 17, x0: 600, x1: 1180, r: zz => lerp(4, 11, zz) });
    ST4.impact(ctx, t, 9.406, 470, 1470, 1.5, { frag: [['#eef6ff', 10], ['#b46a3e', 16]], seed: 5, floor: 1560 });
    ctx.restore();
};
QT.SHOTS.push(
    { a: 7.167, b: 8.958, fn: QT.shotH1, post: { grade: 'rgba(40,50,90,0.1)', vig: 0.45, grain: 0.07 } },
    { a: 8.958, b: 10.749, fn: QT.shotH2, post: { grade: 'rgba(40,50,90,0.1)', vig: 0.45, grain: 0.07 } });
QT.SHOTS.sort((a, b) => a.a - b.a);
