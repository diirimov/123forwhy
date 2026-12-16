// ============================================================================
// THE TEN PLAGUES OF EGYPT · V5 · PLAGUE IX DARKNESS (48.358-53.731)
// Exodus 10:21-23: "darkness over the land of Egypt, even darkness which may be felt … they saw not one another,
// neither rose any from his place for three days: but all the children of Israel had light in their dwellings."
//
//   D1 48.358 → 50.149  WIDE, a street of the capital at golden hour, closed by a temple pylon with the sun above its
//                       gate. A wall of darkness pours down from the sky in surges (clap 48.806 swallows the sun, doum
//                       49.254 the far street, clap 49.702 the people, 50.0 the camera); it falls down the frame, so in
//                       perspective it swallows the city street by street. A woman pulls her son against her; an old
//                       man lowers the hand that shaded his eyes; a porter stops and looks back; a man in his doorway
//                       strikes a lamp alight (tabl 49.478): the only light left. The camera cranes down with the dark.
//   D2 50.149 → 51.045  CLOSE, inside: Meryt, Sahu and Kha (the family of the opening) kneel round one small lamp. The
//                       dark beyond its reach is thick; they stare past each other; mother and son grope for each other's
//                       hands, which meet over the flame on the clap (50.597).
//   D3 51.045 → 52.836  GOSHEN: the Hebrew village in warm light; beyond the canal Egypt is a black wall from the earth
//                       to the top of the sky. Ezra points (clap 51.492), Eli draws him back (tabl 51.940), Adah holds Noa
//                       in the doorway (clap 52.388). The camera pushes in on the family. The memorable image.
//   D4 52.836 → 53.731  CLOSE-UP: Pharaoh in the dark throne room, his hands cupped round a guttering lamp; the flame
//                       stutters on the tek roll (53.284 →) and is almost gone on the boom that opens plague X.
// Restraint: no dancing, no shake; fear is acting (eyes, hands, breath). Light is always motivated: the sun, then lamps.
// ============================================================================
'use strict';
const DK = { T0: 48.3582, T1: 50.1493, T2: 51.0448, T3: 52.8358, T4: 53.7313 };
DK.ev = (name, a, b) => ((BM.events && BM.events[name]) || []).map(e => (typeof e === 'number' ? e : e.t)).filter(v => v >= a && v < b);
DK.CLAP = DK.ev('clap', 48.3, 53.8);
DK.TEK = DK.ev('tek', 53.25, 53.73);
DK.hit = (list, t, tau = 0.12, lead = 0.012) => { let v = 0; for (const e of list) { const u = t - (e - lead); if (u >= 0 && u < tau * 6) v = Math.max(v, Math.exp(-u / tau)); } return v; };
DK.rel = (X, Y, S) => p => [(p[0] - X) / S, (p[1] - Y) / S];      // screen point → figure space of a figure at X, Y, S

// ---------------------------------------------------------------- shared: the darkness as a multiply mask
// A quarter-resolution mask, white where the light is untouched, a deep indigo where the darkness lies, with warm
// holes where lamps burn. Multiplied over the finished frame, it darkens people and world alike (one light for all).
DK.MW = 270; DK.MH = 480;
DK.maskBegin = function (ctx, base) {
    const c = pooled('DK_mask', DK.MW, DK.MH), x = c.getContext('2d'), m = ctx.getTransform();
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = base || '#ffffff'; x.fillRect(0, 0, DK.MW, DK.MH);
    x.setTransform(m.a / 4, m.b / 4, m.c / 4, m.d / 4, m.e / 4, m.f / 4);
    return [c, x];
};
DK.maskApply = function (ctx, c, a = 1) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = a; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(c, 0, 0, DK.MW, DK.MH, 0, 0, W, H); ctx.restore();
};
// a warm pool of lamplight punched into the mask (r: reach; k: 0..1 strength)
DK.hole = function (x, p, r, k, c = [255, 214, 160], sy = 1) {
    if (k <= 0.005) return;
    x.save(); x.globalCompositeOperation = 'lighter'; x.translate(p[0], p[1]); x.scale(1, sy);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${0.95 * k})`); g.addColorStop(0.25, `rgba(${c[0]},${c[1] - 20},${c[2] - 40},${0.62 * k})`);
    g.addColorStop(0.55, `rgba(${c[0] - 40},${c[1] - 70},${c[2] - 90},${0.22 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(-r, -r, 2 * r, 2 * r); x.restore();
};
// "darkness which may be felt": a slow, thick, granular haze (cached noise), drifting; and warm dust in lamplight
DK.smokeTex = function () {
    return W4.cache('DK_smoke', 1024, 512, (x, w, h) => {
        const n = P4.fbmTex(w, h, 913, [170, 70, 28, 10], [0.5, 0.28, 0.15, 0.07]), id = x.createImageData(w, h), D = id.data;
        for (let i = 0; i < w * h; i++) { const v = smooth((n[i] - 0.38) / 0.3); D[i * 4] = 14; D[i * 4 + 1] = 12; D[i * 4 + 2] = 26; D[i * 4 + 3] = Math.round(255 * v); }
        x.putImageData(id, 0, 0);
    });
};
DK.haze = function (ctx, t, a, o = {}) {   // dark drifting haze over the whole frame (screen space)
    const tex = DK.smokeTex(), sc = o.sc || 2.2, w = 1024 * sc, h = 512 * sc, vx = o.vx ?? 26, vy = o.vy ?? -10;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.globalCompositeOperation = o.mode || 'source-over';
    const ox = (((t * vx) % w) + w) % w, oy = (((t * vy) % h) + h) % h;
    for (let yy = -oy; yy < H; yy += h) for (let xx = -ox; xx < W; xx += w) ctx.drawImage(tex, xx, yy, w, h);
    ctx.restore();
};
DK.motes = function (ctx, t, p, r, n, seed, a = 0.6) {   // dust caught in a lamp's light
    const rr = rngFrom(seed); ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < n; i++) {
        const ang = rr() * TAU, d = Math.sqrt(rr()) * r, sp = 6 + rr() * 16, ph = rr() * 40;
        const x = p[0] + Math.cos(ang) * d + Math.sin(t * 0.6 + ph) * 10, y = p[1] + Math.sin(ang) * d * 0.8 - ((t * sp + ph * 9) % 80) + 40;
        const k = (1 - d / r) * (0.4 + 0.6 * rr()); ctx.fillStyle = `rgba(255,214,160,${a * k})`; ctx.beginPath(); ctx.arc(x, y, 0.8 + rr() * 1.6, 0, TAU); ctx.fill();
    }
    ctx.restore();
};
// a small clay oil lamp (a saucer with a pinched spout); returns the wick point
DK.clayLamp = function (ctx, x, y, s, Lw, dir = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    const body = P4.path([[-34, -6], [-30, -16], [-10, -22], [14, -22], [34, -20], [52, -24], [58, -20], [44, -10], [30, 0], [-26, 2]], true, 0.4);
    P4.paint(ctx, [-60, -40, 70, 12], [body], '#9a5a34', W4.look(Lw, { tex: 'plaster', texA: 0.45, core: 0.7, coreBlur: 8, hi: 0.5, hiBlur: 4, inkW: 1.1 }), a => {
        a.fillStyle = '#2a1408'; a.beginPath(); a.ellipse(-2, -19, 20, 4.5, 0, 0, TAU); a.fill(); a.fillStyle = 'rgba(200,150,60,0.6)'; a.beginPath(); a.ellipse(-2, -18, 14, 2.4, 0, 0, TAU); a.fill();
    });
    ctx.restore();
    return [x + 52 * s * dir, y - 24 * s];
};

// ================================================================ D1 · the street swallowed
DK.LT1 = QT.lit(-0.3, '#ffd49a', '#4a3048', '#ffe4b0', { rimK: 0.95, rimA: 0.7 });
DK.HZ1 = 1000;                       // the horizon / street end (world y)
DK.SUN1 = [556, 706, 58];
DK.LAMP1 = [212, 1158];              // the lamp the man lights at his door (world)
DK.sky1 = function () {
    return W4.cache('DK_sky1', W, 1300, (x) => {
        x.translate(0, 250);           // world y -250 .. 1050
        x.fillStyle = lg(x, 0, -250, 0, 1040, [[0, '#a85a3a'], [0.3, '#d8884e'], [0.62, '#f2b266'], [0.86, '#ffd896'], [1, '#ffe8b8']]); x.fillRect(0, -250, W, 1300);
        // the sun's bloom
        const [sx, sy] = DK.SUN1; x.fillStyle = rg(x, sx, sy, 10, 760, [[0, 'rgba(255,246,214,0.9)'], [0.2, 'rgba(255,214,140,0.45)'], [0.6, 'rgba(255,170,90,0.14)'], [1, 'rgba(255,150,80,0)']]); x.fillRect(0, -250, W, 1300);
        // long stratus bars lit from below, gold edges, violet bodies
        const r = rngFrom(707);
        for (let i = 0; i < 9; i++) {
            const cy = 120 + i * 70 + r() * 40, cx = r() * W, len = 300 + r() * 500, th = 10 + r() * 16;
            x.save(); x.filter = 'blur(3px)'; x.fillStyle = `rgba(150,84,96,${0.35 + 0.2 * r()})`; x.beginPath(); x.ellipse(cx, cy, len / 2, th, 0, 0, TAU); x.fill();
            x.fillStyle = `rgba(255,214,150,${0.5 + 0.3 * r()})`; x.beginPath(); x.ellipse(cx + 10, cy + th * 0.55, len / 2 * 0.9, th * 0.35, 0, 0, TAU); x.fill(); x.restore();
        }
        P4.texFill(x, null, 'wash', 0.22, 'soft-light', 2.4, 0, 0);
        // the far city on the horizon: flat roofs, an obelisk pair, palms, all in haze
        x.fillStyle = '#c8907a';
        for (let i = 0; i < 22; i++) { const bx = -20 + i * 52 + (i * 37 % 23), bh = 16 + (i * 53 % 40); x.fillRect(bx, DK.HZ1 - bh - 4, 44 + (i % 3) * 10, bh + 8); }
        for (const ox of [366, 748]) { x.beginPath(); x.moveTo(ox - 9, DK.HZ1 - 4); x.lineTo(ox - 6, DK.HZ1 - 150); x.lineTo(ox, DK.HZ1 - 164); x.lineTo(ox + 6, DK.HZ1 - 150); x.lineTo(ox + 9, DK.HZ1 - 4); x.fill(); }
        x.globalAlpha = 0.8; for (let i = 0; i < 7; i++) W4.palm(x, 40 + i * 170 + (i * 41 % 50), DK.HZ1 + 2, 0.16 + (i % 3) * 0.03, 300 + i, 0, { L: DK.LT1.Lw, noDates: true, frond: '#a07a6a', trunk: '#b08a7a' }); x.globalAlpha = 1;
        x.fillStyle = lg(x, 0, DK.HZ1 - 120, 0, DK.HZ1 + 10, [[0, 'rgba(255,220,170,0)'], [1, 'rgba(255,226,180,0.55)']]); x.fillRect(0, DK.HZ1 - 120, W, 130);
    });
};
// the street: two rows of houses stepping back to a pylon that closes the view, the sun above its gate
DK.HOUSES1 = [   // [x, base y, scale, w, h, side, seed, opts] (left row: side +, right row: side -)
    [300, 1010, 0.34, 330, 280, 70, 11, { roof: [['jar', 0.3], ['sheaf', 0.7]] }],
    [170, 1038, 0.5, 330, 300, 60, 12, { frieze: true, roof: [['malqaf', 0.6]] }],
    [-30, 1094, 0.72, 330, 320, 52, 13, { awning: { c: '#e8dcc0', stripe: 'rgba(168,58,38,0.8)' }, roof: [['rug', 0.3]] }],
    [-200, 1214, 1.0, 380, 390, 46, 14, { door: true, dx: 236, dw: 70, dh: 150, frieze: true, roof: [['jar', 0.2], ['basket', 0.5]] }],
    [652, 1008, 0.34, 330, 300, -70, 21, { roof: [['sheaf', 0.4]] }],
    [745, 1036, 0.5, 340, 270, -60, 22, { roof: [['jar', 0.6], ['rug', 0.2]] }],
    [840, 1090, 0.72, 320, 350, -50, 23, { frieze: true, roof: [['malqaf', 0.4]] }],
    [900, 1210, 1.0, 360, 400, -46, 24, { door: true, dx: 40, roof: [['sheaf', 0.4]] }],
];
DK.city1 = function () {
    const Lw = DK.LT1.Lw;
    return W4.cache('DK_city1', W, 1300, (x) => {
        x.translate(0, -700);          // world y 700 .. 2000
        // the pylon closing the street (backlit: its face in warm shade)
        W4.pylon(x, 540, DK.HZ1 + 4, 0.6, W4.light([0.2, 1], 'rgba(255,220,160,0.25)', 'rgba(70,40,60,0.55)', { rim: 'rgba(255,226,170,0.9)', rimA: 0.8 }), {});
        // the street ground: warm sand, a paler beaten path down the middle, ruts and footprints converging on the gate
        x.save(); x.beginPath(); x.rect(0, DK.HZ1 - 2, W, 1000); x.clip();
        W4.ground(x, 0, DK.HZ1 - 2, W, 2000, '#e2bc88', '#a87a52', 91, { pebbles: 220, prints: 60 });
        x.fillStyle = 'rgba(255,232,190,0.28)'; x.beginPath(); x.moveTo(510, DK.HZ1); x.lineTo(570, DK.HZ1); x.lineTo(900, 2000); x.lineTo(180, 2000); x.fill();
        x.strokeStyle = 'rgba(110,70,44,0.25)'; x.lineWidth = 3; for (const k of [-0.42, -0.2, 0.18, 0.4]) { x.beginPath(); x.moveTo(540 + k * 40, DK.HZ1); x.lineTo(540 + k * 1300, 2000); x.stroke(); }
        // the long shadows of the houses thrown toward us by the low sun
        x.fillStyle = 'rgba(90,50,60,0.28)';
        x.beginPath(); x.moveTo(0, 1100); x.lineTo(360, 1012); x.lineTo(420, 1040); x.lineTo(150, 1260); x.lineTo(0, 1330); x.fill();
        x.beginPath(); x.moveTo(W, 1100); x.lineTo(700, 1010); x.lineTo(650, 1040); x.lineTo(930, 1250); x.lineTo(W, 1320); x.fill();
        x.restore();
        // palms rising behind the roofs
        for (const [px, py, s, sd] of [[120, 1060, 0.62, 61], [452, 1006, 0.3, 62], [636, 1004, 0.33, 63], [980, 1070, 0.7, 64]]) W4.palm(x, px, py, s, sd, 0, { L: Lw, lean: px < 540 ? -0.15 : 0.15 });
        for (const [hx, hy, k, w, h, sd, seed, o] of DK.HOUSES1) { x.save(); x.translate(hx, hy); x.scale(k, k); W4.house(x, 0, 0, w, h, seed, Lw, Object.assign({ side: sd }, o)); x.restore(); }
        // the foreground: water jars by the left door, a basket, a pile of reed mats
        W4.jar(x, 70, 1660, 1.3, Lw, { c: '#b0683c' }); W4.jar(x, 150, 1690, 1.1, Lw, { c: '#c48a58' }); W4.basket(x, 1010, 1720, 1.2, Lw, 7);
        P4.contact(x, 110, 1690, 130, 20, 0.5); P4.contact(x, 1010, 1722, 90, 14, 0.45);
    });
};
// the darkness front: a curtain falling down the frame in surges; returns the edge height (world y) at x
DK.front1 = function (t) {
    let y = 30 + (t - DK.T0) * 80;
    for (const [te, add, d] of [[48.806, 560, 0.34], [49.254, 380, 0.3], [49.702, 470, 0.3], [49.94, 900, 0.36]]) y += add * easeOut(clamp((t - te + 0.03) / d), 2.4);
    return y;
};
DK.edge1 = (x, t, y) => y + 70 * fbm(x * 0.0045 + t * 0.32, 11) + 32 * Math.sin(x * 0.012 - t * 1.6) + 18 * Math.sin(x * 0.031 + t * 2.3);
// people of the street (world coordinates), each acts on the music
DK.P1 = {
    mother: C5.citizen(52, { female: true, over: { hair: 'veil', veilCol: '#ddd0b2', linen: '#e8dcc0', sash: '#a8322a', collar: true, collarRows: 2, collarCols: [EG_CARN, EG_GOLD] } }),
    son: C5.citizen(57, { child: true, female: false, over: { hair: 'lock', linen: '#f0e8d6' } }),
    elder: C5.citizen(63, { elder: true, female: false, over: { hair: 'shaved', linen: '#e6dcc8' } }),
    porter: C5.citizen(71, { female: false, child: false, elder: false, over: { hair: 'headcloth', hoodCol: '#e6dcc8', hoodStripe: null, cord: null, skin: EG_SKIN.umber } }),
    lampman: C5.citizen(83, { female: false, child: false, elder: false, over: { hair: 'crop', skin: EG_SKIN.bronze } }),
};
DK.runFar = function (ctx, t) {   // three small figures hurrying for their doors at the far end
    for (const [x0, y0, s, ph, vx, seed] of [[470, 1062, 0.2, 0.1, -60, 91], [604, 1060, 0.19, 0.27, 50, 92], [560, 1080, 0.22, 0.05, -40, 93]]) {
        const u = t - DK.T0, x = x0 + vx * u, P = C5.citizen(seed);
        P4.contact(ctx, x, y0, 34 * s * 3, 6, 0.4);
        HU.draw(ctx, x, y0, s, P, QT.runPose(t, ph, { fd: vx < 0 ? -1 : 1, yaw: vx < 0 ? -0.3 : 0.3 }), DK.LT1.Lt, t, { L: DK.LT1.L });
    }
};
DK.shotD1 = function (ctx, t, lt) {
    const u = lt, LT = DK.LT1, fy = DK.front1(t);
    const cam = 210 * (1 - smoother(clamp(u / 1.7)));          // the crane comes down with the dark
    ctx.save(); ctx.translate(0, cam);
    ctx.drawImage(DK.sky1(), 0, -250);
    // the sun: whitening, then reddening and dimming as the dark mass reaches it; gone on the clap
    { const [sx, sy, sr] = DK.SUN1, k = clamp((sy + 40 - DK.edge1(sx, t, fy)) / -260), dim = 1 - smooth(clamp((t - 48.62) / 0.3));
      glow(ctx, sx, sy, 300, '#ffd090', 0.35 * dim, 'screen'); ctx.save(); ctx.fillStyle = `rgba(255,${Math.round(lerp(150, 246, dim))},${Math.round(lerp(90, 214, dim))},${0.4 + 0.6 * dim})`; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill(); ctx.restore(); void k; }
    // the mass of darkness in the sky: a thick, billowing body with a sun-lit underside where it advances
    { const tex = DK.smokeTex(), drift = (t - DK.T0) * 40;
      ctx.save(); ctx.beginPath(); ctx.moveTo(0, -400);
      for (let xx = 0; xx <= W; xx += 20) ctx.lineTo(xx, DK.edge1(xx, t, fy) + 30);
      ctx.lineTo(W, -400); ctx.closePath(); ctx.clip();
      ctx.fillStyle = lg(ctx, 0, fy - 700, 0, fy + 40, [[0, '#0e0a16'], [0.7, '#1c1424'], [1, '#3a2232']]); ctx.fillRect(0, -400, W, fy + 500);
      for (let k = 0; k < 2; k++) { const sc = 1.6 + k * 0.8, w = 1024 * sc; for (let xx = -((drift * (1 + k) % w) + w) % w; xx < W; xx += w) { ctx.globalAlpha = 0.9; ctx.drawImage(tex, xx, fy - 512 * sc * 0.75 + k * 60, w, 512 * sc); } }
      ctx.restore();
      // the underside catches the last of the sun
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
      for (const [lw, a] of [[46, 0.16], [18, 0.26], [6, 0.4]]) { ctx.strokeStyle = `rgba(255,150,80,${a * clamp((DK.HZ1 + 100 - fy) / 400)})`; ctx.lineWidth = lw; ctx.beginPath(); for (let xx = 0; xx <= W; xx += 20) ctx.lineTo(xx, DK.edge1(xx, t, fy) + 30); ctx.stroke(); }
      ctx.restore(); }
    ctx.drawImage(DK.city1(), 0, 700);
    DK.runFar(ctx, t);
    // the people (back to front)
    const c1 = DK.CLAP[0], c2 = DK.CLAP[1];   // 48.806, 49.702
    const P = DK.P1;
    // the porter: walking toward us, stops on the clap and looks back over his shoulder at the dark
    { const X = 384 - 20 * smooth(clamp((t - DK.T0) / 0.5)), Y = 1296, S = 0.5, st = smooth(clamp((t - c1 + 0.05) / 0.25));
      const walk = (1 - st) * Math.sin((t - DK.T0) * Math.PI / 0.45);
      P4.contact(ctx, X, Y, 70, 10, 0.45);
      HU.drawLive(ctx, X, Y, S, P.porter, tt => { const s2 = smooth(clamp((tt - c1 + 0.05) / 0.25)), w2 = (1 - s2) * Math.sin((tt - DK.T0) * Math.PI / 0.45);
        return { fd: -1, yaw: lerp(-0.2, 0.45, s2), lean: 0.08 - 0.1 * s2, legL: { f: [-48 + 60 * w2, 0] }, legR: { f: [48 - 60 * w2, 0] },
          armL: { w: [-90 - 30 * w2, -390], hand: 'relax' }, armR: { w: K => P4.add(K.S.shR, [30, -80]), hand: 'grip', front: false },
          head: { ex: { yaw: lerp(-0.25, 0.6, s2), pitch: lerp(0.05, -0.25, s2), wide: 0.7 * s2, browUp: s2, browIn: 0.6 * s2, jaw: 0.25 * s2 } } }; }, LT.Lt, t, { L: LT.L, props: (c, K, arms, st2) => { if (st2 !== 'front') return; const A = arms.R; c.save(); c.translate(A.Wr[0], A.Wr[1] - 50); c.rotate(-0.25); W4.jar(c, 0, 60, 0.9, LT.Lw, { c: '#b8683c' }); c.restore(); } });
      void walk; }
    // the old man, centre: shading his eyes at the sky; on the clap his hand sinks, his mouth falls open
    { const X = 560, Y = 1236, S = 0.44;
      P4.contact(ctx, X, Y, 64, 9, 0.45);
      HU.drawLive(ctx, X, Y, S, P.elder, tt => { const k = smooth(clamp((tt - c1) / 0.4)), k2 = smooth(clamp((tt - c2 + 0.1) / 0.3));
        return { fd: -1, yaw: -0.4, lean: -0.06 + 0.1 * k2, armL: { w: [-110, -380], hand: 'relax' },
          armR: { w: K => k < 0.5 ? P4.add(K.face.brow, [-26, -8]) : P4.add(K.S.shR, [-30 - 60 * (1 - k2), 220 - 60 * (1 - k)]), hand: k < 0.5 ? 'open' : 'relax', front: true, ha: -0.3 },
          head: { ex: { yaw: -0.45, pitch: -0.32 + 0.2 * k2, browUp: 0.4 + 0.6 * k, browIn: 0.5 + 0.4 * k, wide: 0.6 * k, jaw: 0.35 * k, squint: 0.5 * (1 - k) } } }; }, LT.Lt, t, { L: LT.L });
    }
    // the lamp man at his door (left): fumbling with flint and wick; the lamp catches on the tabl (49.478)
    const lit = smooth(clamp((t - 49.478 + 0.01) / 0.06));
    { const X = 300, Y = 1372, S = 0.62, F = DK.rel(X, Y, S), L0 = DK.LAMP1;
      P4.contact(ctx, X, Y, 90, 13, 0.5);
      HU.drawLive(ctx, X, Y, S, P.lampman, tt => { const k = smooth(clamp((tt - c1 + 0.05) / 0.3)), strike = Math.sin(Math.max(0, tt - 48.95) * 34) * (1 - smooth(clamp((tt - 49.47) / 0.05))) * (tt > 48.95 ? 1 : 0), up = smooth(clamp((tt - 49.5) / 0.35));
        return { fd: -1, yaw: -0.35, hipY: -442 + 120 * k * (1 - up * 0.6), lean: 0.12 + 0.2 * k * (1 - up), bend: 0.1 * k,
          legL: { f: [-90, 0], bend: 1 }, legR: { f: [40, 0], bend: 1 },
          armL: { w: F(P4.add(L0, [-26, 16 - 70 * up])), hand: 'cup', front: true, ha: 0.2 },
          armR: { w: F(P4.add(L0, [24 + 6 * strike, 10 + 10 * strike - 70 * up])), hand: up > 0.5 ? 'cup' : 'grip', front: true },
          head: { ex: { yaw: lerp(-0.2, -0.55, up), pitch: lerp(0.25, -0.15, up), browIn: 0.8, browUp: 0.3 + 0.6 * up, wide: 0.4 + 0.4 * up, jaw: 0.15 + 0.25 * up, lookY: lerp(0.5, -0.2, up) } } }; },
        LT.Lt, t, { L: LT.L, props: (c, K, arms, st2) => { if (st2 !== 'front') return; } });
      const up = smooth(clamp((t - 49.5) / 0.35)), lp = DK.LAMP1;
      DK.lampAt1 = [lp[0], lp[1] - 70 * up];
      DK.clayLamp(ctx, DK.lampAt1[0] - 10, DK.lampAt1[1] + 8, 0.9, LT.Lw, -1);
    }
    // the mother and her son (right, foreground): she looks up; on the clap she pulls him into her side; he clutches her
    { const XM = 790, XS = 668, Y = 1590, S = 0.8;
      P4.contact(ctx, XM, Y, 120, 16, 0.5); P4.contact(ctx, XS, Y, 90, 13, 0.5);
      const pull = tt => smooth(clamp((tt - c1 - 0.05) / 0.35));
      const sonPose = tt => { const k = pull(tt), k2 = smooth(clamp((tt - c2) / 0.3));
        return { x: 40 * k, fd: 1, yaw: lerp(-0.2, 0.3, k), lean: 0.05 + 0.12 * k, legL: { f: [-40 + 30 * k, 0] }, legR: { f: [50 + 30 * k, 0] },
          armL: { w: [lerp(-100, 120, k), lerp(-300, -380, k)], hand: k > 0.5 ? 'grip' : 'relax', front: true }, armR: { w: [lerp(100, 140, k), lerp(-320, -420, k)], hand: k > 0.5 ? 'grip' : 'relax' },
          head: { ex: { yaw: lerp(-0.5, 0.2, k), pitch: lerp(-0.3, 0.05, k) - 0.1 * k2, browUp: 0.3 + 0.7 * k, browIn: 0.4 + 0.6 * k, wide: 0.3 + 0.6 * k2, jaw: 0.2 * k } } }; };
      HU.drawLive(ctx, XS, Y, S, P.son, sonPose, LT.Lt, t, { L: LT.L });
      const sonK = HU.skel(P.son, HU.pose(sonPose(t - 0.05)), t), sonSh = [XS + S * sonK.S.shL[0], Y + S * sonK.S.shL[1]], F = DK.rel(XM, Y, S);
      HU.drawLive(ctx, XM, Y, S, P.mother, tt => { const k = pull(tt), k2 = smooth(clamp((tt - c2) / 0.35));
        return { fd: -1, yaw: lerp(-0.3, -0.45, k), lean: -0.04 + 0.12 * k, twist: 0.2 * k,
          armR: { w: k < 0.05 ? [80, -390] : F(P4.add(sonSh, [10 - 20 * k, 30])), hand: k > 0.4 ? 'open' : 'relax', front: true, ha: 0.4 },
          armL: { w: K => k < 0.3 ? P4.add(K.face.chin, [-20, 40 + 140 * (1 - k * 3)]) : P4.add(K.face.mouth, [6 - 10 * k2, 26 + 30 * (1 - k2)]), hand: k2 > 0.5 ? 'cover' : 'relax', front: true, ha: 0.2 },
          head: { ex: { yaw: lerp(-0.4, -0.15, k), pitch: lerp(-0.35, -0.1, k) + 0.12 * k2, browUp: 0.4 + 0.6 * k, browIn: 0.3 + 0.7 * k, wide: 0.3 + 0.7 * k2, jaw: 0.1 + 0.3 * k - 0.2 * k2, lookY: lerp(-0.7, 0, k), lookX: lerp(-0.2, 0.5, k2) } } }; }, LT.Lt, t, { L: LT.L });
    }
    // ---- the dark: everything above the falling edge (soft, billowing); the lamp and the windows punch light back
    const [mc, mx] = DK.maskBegin(ctx);
    mx.save(); mx.filter = 'blur(7px)'; mx.fillStyle = '#1a1c33'; mx.beginPath(); mx.moveTo(-50, -600);
    for (let xx = -50; xx <= W + 50; xx += 20) mx.lineTo(xx, DK.edge1(xx, t, fy));
    mx.lineTo(W + 50, -600); mx.closePath(); mx.fill();
    mx.fillStyle = lg(mx, 0, fy - 160, 0, fy + 40, [[0, 'rgba(26,28,51,0)'], [1, 'rgba(26,28,51,0)']]); mx.restore();
    // the horizon keeps a faint violet glow, so roofs and heads stand against it
    if (fy > DK.HZ1 - 200) { const k = clamp((fy - DK.HZ1 + 200) / 400); mx.save(); mx.globalCompositeOperation = 'lighter'; mx.fillStyle = lg(mx, 0, DK.HZ1 - 380, 0, DK.HZ1 + 60, [[0, 'rgba(0,0,0,0)'], [0.75, `rgba(40,30,60,${0.9 * k})`], [1, 'rgba(0,0,0,0)']]); mx.fillRect(0, DK.HZ1 - 380, W, 440); mx.restore(); }
    const fl = 0.88 + 0.12 * noise1(t * 9 + 2);
    DK.hole(mx, DK.lampAt1, 340 * fl, lit);
    for (const [wx, wy, tw, r] of [[208, 1032, 49.82, 60], [902, 1040, 49.9, 70], [990, 1105, 49.98, 90]]) DK.hole(mx, [wx, wy], r, smooth(clamp((t - tw) / 0.15)) * 0.7, [255, 190, 120], 0.8);
    DK.maskApply(ctx, mc);
    // live light on top: the flame, its bloom, warm motes
    if (lit > 0) { const p = DK.lampAt1; P4.light(ctx, p[0], p[1] - 10, 260, '#ff9a50', 0.3 * lit * fl, 'screen'); QT.lampFlame(ctx, [p[0] + 2, p[1] - 2], t, 41, lit * (0.7 + 0.3 * smooth(clamp((t - 49.5) / 0.2))), 0.3 * (1 - lit), 0.9); DK.motes(ctx, t, p, 200, 26, 7, 0.5 * lit); }
    DK.haze(ctx, t, 0.22 * smooth(clamp((t - 49.5) / 0.5)));
    ctx.restore();
};

// ================================================================ D2 · round one small lamp
DK.LT2 = QT.lit(0.05, '#ffb86a', '#0c0c18', '#ffcf90', { rimK: 0.9, rimA: 0.7 });
DK.LAMP2 = [548, 1142];
DK.room2 = function () {
    const Lw = W4.light([0, -1], 'rgba(255,200,140,0.35)', 'rgba(30,16,20,0.6)');
    return W4.cache('DK_room2', W, H, (x) => {
        // a mud-plaster room: the back wall with a niche and a shelf of jars, a hanging basket, a reed mat on the floor
        x.fillStyle = lg(x, 0, 0, 0, H, [[0, '#6a4a34'], [0.62, '#8a6444'], [0.63, '#5a3e2a'], [1, '#3a281c']]); x.fillRect(0, 0, W, H);
        P4.texFill(x, null, 'plaster', 0.6, 'overlay', 0.9, 0, 0);
        x.fillStyle = 'rgba(30,18,12,0.85)'; x.beginPath(); x.moveTo(150, 900); x.lineTo(150, 700); x.quadraticCurveTo(230, 610, 310, 700); x.lineTo(310, 900); x.fill();
        x.fillStyle = '#6a4630'; x.fillRect(620, 760, 380, 18);
        for (const [jx, s, c] of [[660, 0.8, '#a85a30'], [740, 1.0, '#b8683c'], [840, 0.7, '#c88a58'], [920, 0.9, '#9a5a34']]) W4.jar(x, jx, 760, s, Lw, { c });
        W4.basket(x, 230, 890, 0.9, Lw, 3);
        x.fillStyle = '#7a5a34'; x.fillRect(0, 1190, W, 730);
        x.strokeStyle = 'rgba(40,24,12,0.4)'; x.lineWidth = 3; for (let yy = 1200; yy < H; yy += 18) { x.beginPath(); x.moveTo(0, yy); x.lineTo(W, yy + 6); x.stroke(); }
        P4.texFill(x, null, 'linen', 0.4, 'overlay', 1.4, 0, 0);
    });
};
DK.P2 = { mother: C5.meryt, father: C5.sahu, son: C5.kha };
DK.shotD2 = function (ctx, t, lt) {
    const LT = DK.LT2, touch = DK.CLAP[2];   // 50.597
    const z = 1 + 0.05 * smooth(clamp(lt / 0.9)), cx = 580, cy = 990;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(DK.room2(), 0, 0);
    const meet = [578, 1000];
    // Sahu, behind the lamp, kneeling: eyes searching the dark, one hand feeling the air
    { const X = 600, Y = 1376, S = 0.98;
      HU.drawLive(ctx, X, Y, S, DK.P2.father, tt => ({ fd: 1, yaw: 0.1, hipY: -206, lean: 0.18, bend: 0.1,
        legL: { f: [-150, 0], bend: -1, kneel: true }, legR: { f: [-110, 0], bend: -1, kneel: true },
        armL: { w: [-40 + 30 * Math.sin(tt * 2.1), -330], hand: 'open', front: true, ha: -0.3 }, armR: { w: [130, -260], hand: 'relax' },
        head: { ex: { yaw: 0.1 + 0.25 * Math.sin(tt * 1.7), pitch: 0.05, browUp: 0.9, browIn: 0.8, wide: 0.7, jaw: 0.2, lookX: 0.8 * Math.sin(tt * 2.6), lookY: -0.2 } } }), LT.Lt, t, { L: LT.L, live: { gazeAmt: 1.8, gazeRate: 2 } });
    }
    // Meryt (left) and Kha (right), kneeling, reaching; their hands find each other over the flame on the clap
    const FM = DK.rel(300, 1500, 1.22), FK = DK.rel(842, 1500, 1.22);
    const reach = (tt, sd) => { const k = smooth(clamp((tt - DK.T1) / (touch - DK.T1))), g = 1 - k; return P4.add(meet, [sd * (16 + 90 * g) + Math.sin(tt * 7 + sd) * 10 * g, -14 * g + Math.cos(tt * 5) * 8 * g]); };
    HU.drawLive(ctx, 842, 1500, 1.22, DK.P2.son, tt => { const k = smooth(clamp((tt - touch) / 0.2));
        return { fd: -1, yaw: -0.3, hipY: -206, lean: 0.28 + 0.06 * k, bend: 0.1,
          legL: { f: [150, 0], bend: 1, kneel: true }, legR: { f: [110, 0], bend: 1, kneel: true },
          armR: { w: FK(reach(tt, 1)), hand: k > 0.5 ? 'grip' : 'spread', front: true, ha: 0.3 }, armL: { w: [30, -250], hand: 'fist', front: true },
          head: { ex: { yaw: -0.3, pitch: 0.12, browUp: 1, browIn: 0.9, wide: 0.9 - 0.4 * k, jaw: 0.3 - 0.1 * k, lookX: 0.7 - 1.0 * k, lookY: 0.1, tear: 0.4 } } }; }, LT.Lt, t, { L: LT.L });
    HU.drawLive(ctx, 300, 1500, 1.22, DK.P2.mother, tt => { const k = smooth(clamp((tt - touch) / 0.25));
        return { fd: 1, yaw: 0.32, hipY: -206, lean: 0.3 + 0.08 * k, bend: 0.12,
          legL: { f: [-150, 0], bend: -1, kneel: true }, legR: { f: [-110, 0], bend: -1, kneel: true },
          armL: { w: FM(reach(tt, -1)), hand: k > 0.5 ? 'grip' : 'spread', front: true, ha: -0.2 }, armR: { w: K => P4.add(K.face.chin, [10, 120]), hand: 'cover', front: true },
          head: { ex: { yaw: 0.32, pitch: 0.1, browUp: 1, browIn: 1, wide: 0.8 - 0.5 * k, jaw: 0.25 + 0.15 * k, lookX: -0.6 + 1.0 * k, lookY: 0.05, tear: 0.5, stream: 0.2 * k } } }; }, LT.Lt, t, { L: LT.L });
    const wick = DK.clayLamp(ctx, DK.LAMP2[0], DK.LAMP2[1], 1.3, LT.Lw);
    P4.contact(ctx, DK.LAMP2[0], DK.LAMP2[1] + 2, 90, 10, 0.6);
    // the dark: only the lamp's small reach
    const fl = 0.9 + 0.1 * noise1(t * 8 + 5) + 0.05 * noise1(t * 21);
    const [mc, mx] = DK.maskBegin(ctx, '#0c0d1a');
    DK.hole(mx, [wick[0], wick[1] - 40], 560 * fl, 1, [255, 206, 150], 0.95);
    DK.maskApply(ctx, mc);
    DK.haze(ctx, t, 0.35, { sc: 1.8, vx: 18, vy: -14 });
    P4.light(ctx, wick[0], wick[1] - 20, 300, '#ff9a50', 0.28 * fl, 'screen');
    QT.lampFlame(ctx, wick, t, 23, 1, 0, 1.25);
    DK.motes(ctx, t, [wick[0], wick[1] - 80], 260, 40, 19, 0.55);
    ctx.restore();
};

// ================================================================ D3 · Goshen has light
DK.LT3 = QT.lit(0.55, '#ffe2b0', '#5a4a5a', '#fff0d0', { rimK: 0.8, rimA: 0.6 });
DK.HZ3 = 930;
DK.wall3 = (y, t) => 560 + 0.18 * (DK.HZ3 - y) + 40 * fbm(y * 0.004 + t * 0.25, 5) + 14 * Math.sin(y * 0.02 + t * 1.2);   // the darkness boundary x at height y
DK.goshen = function () {
    const Lw = DK.LT3.Lw;
    return W4.cache('DK_goshen', W, H, (x) => {
        // Goshen's sky: a clear, warm morning light
        x.fillStyle = lg(x, 0, 0, 0, DK.HZ3, [[0, '#7fa2c4'], [0.5, '#c9c6b4'], [0.82, '#f2d8a8'], [1, '#fbe6bc']]); x.fillRect(0, 0, W, DK.HZ3 + 10);
        x.fillStyle = rg(x, 900, 520, 20, 700, [[0, 'rgba(255,246,220,0.55)'], [1, 'rgba(255,240,210,0)']]); x.fillRect(0, 0, W, DK.HZ3);
        const r = rngFrom(3303);
        for (let i = 0; i < 6; i++) { const cy = 260 + i * 90 + r() * 30, cx = 600 + r() * 600; x.save(); x.filter = 'blur(4px)'; x.fillStyle = 'rgba(255,248,232,0.45)'; x.beginPath(); x.ellipse(cx, cy, 160 + r() * 140, 14 + r() * 10, 0, 0, TAU); x.fill(); x.restore(); }
        P4.texFill(x, null, 'wash', 0.2, 'soft-light', 2.4, 0, 0);
        // fields of Goshen: green barley and flax strips, a canal (the boundary), the pasture in front
        x.fillStyle = lg(x, 0, DK.HZ3, 0, 1400, [[0, '#a8a060'], [0.3, '#7e8a44'], [1, '#6a7238']]); x.fillRect(0, DK.HZ3, W, 500);
        for (let i = 0; i < 9; i++) { const y0 = DK.HZ3 + 6 + i * i * 6; x.fillStyle = i % 2 ? 'rgba(200,190,100,0.25)' : 'rgba(70,100,40,0.25)'; x.fillRect(0, y0, W, 4 + i * 3); }
        P4.texFill(x, null, 'sand', 0.3, 'overlay', 0.8, 0, 0);
        x.fillStyle = lg(x, 0, 1020, 0, 1046, [[0, '#7aa0b0'], [1, '#4a6a78']]); x.beginPath(); x.moveTo(0, 1060); x.quadraticCurveTo(500, 1010, W, 1034); x.lineTo(W, 1048); x.quadraticCurveTo(500, 1026, 0, 1078); x.fill();
        x.fillStyle = 'rgba(255,250,236,0.5)'; x.fillRect(0, 1030, W, 1);
        // the pasture and the village path, the family's yard in front
        x.fillStyle = lg(x, 0, 1050, 0, H, [[0, '#9a9a58'], [0.3, '#b49a68'], [1, '#8a6a48']]); x.beginPath(); x.moveTo(0, 1078); x.quadraticCurveTo(500, 1026, W, 1048); x.lineTo(W, H); x.lineTo(0, H); x.fill();
        W4.ground(x, 0, 1200, W, H, 'rgba(200,170,120,0.0)', 'rgba(140,100,70,0.0)', 33, { pebbles: 120, prints: 20 });
        // the Hebrew village: low houses with palms behind, a sheepfold
        for (const [px, py, s, sd] of [[700, 1000, 0.38, 71], [820, 990, 0.32, 72], [1040, 1010, 0.42, 73], [610, 1004, 0.28, 74]]) W4.palm(x, px, py, s, sd, 0, { L: Lw });
        for (const [hx, hy, k, w, h, sd, seed] of [[660, 1012, 0.3, 320, 230, -50, 41], [770, 1016, 0.36, 300, 260, -40, 42], [880, 1022, 0.4, 330, 240, 40, 43]]) { x.save(); x.translate(hx, hy); x.scale(k, k); W4.house(x, 0, 0, w, h, seed, Lw, { side: sd, roof: [['sheaf', 0.4]], door: true }); x.restore(); }
        // the sheepfold: a low mud wall; sheep resting and grazing in the warm light
        W4.wall(x, 560, 1110, 900, 1120, 40, 46, Lw, 5, {});
        // the family's house: its corner and doorway fill the right edge
        x.save(); x.translate(860, 1640); W4.house(x, 0, 0, 420, 820, 44, Lw, { side: -60, door: true, dx: 70, dw: 150, dh: 330, frieze: false, win: 1, roof: [['jar', 0.5]] }); x.restore();
    });
};
DK.sheep3 = function (ctx, t) {
    const L = DK.LT3.L, rim = 'rgba(255,240,210,0.9)';
    BEAST.draw(ctx, 640, 1118, 0.32, 'sheep', 'wool', BK.lie, t, { seed: 61, L, rim });
    BEAST.draw(ctx, 742, 1122, 0.34, 'sheep', 'woolbrown', BEAST.lerpPose(BK.stand, BK.headLow, 0.7), t, { seed: 62, L, rim, dir: -1 });
    BEAST.draw(ctx, 840, 1116, 0.3, 'goat', 'goatpied', BK.stand, t, { seed: 63, L, rim });
};
DK.P3 = { eli: C5.eli, adah: C5.adah, noa: C5.noa, ezra: C5.ezra };
DK.shotD3 = function (ctx, t, lt) {
    const LT = DK.LT3, c1 = DK.CLAP[3], tb = 51.940, c2 = DK.CLAP[4];   // 51.492, 51.940, 52.388
    const z = 1 + 0.075 * smoother(clamp(lt / 1.79)), cx = 700, cy = 880;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(DK.goshen(), 0, 0);
    DK.sheep3(ctx, t);
    // the wall of darkness over Egypt: from the earth to the top of the sky, its face billowing, a faint gold rim where
    // Goshen's light touches it
    { const tex = DK.smokeTex();
      ctx.save(); ctx.beginPath(); ctx.moveTo(-50, -50); for (let y = -50; y <= 1100; y += 25) ctx.lineTo(DK.wall3(y, t), y); ctx.lineTo(-50, 1100); ctx.closePath(); ctx.clip();
      ctx.fillStyle = lg(ctx, 0, 0, 700, 0, [[0, '#06060c'], [0.7, '#0e0c18'], [1, '#1c1626']]); ctx.fillRect(-50, -50, 900, 1200);
      for (let k = 0; k < 2; k++) { const sc = 1.4 + k * 0.7; ctx.globalAlpha = 0.8; ctx.save(); ctx.translate(DK.wall3(400, t) - 1024 * sc * 0.8, -100 + (t * 14 * (k + 1)) % 200); ctx.rotate(Math.PI / 2 * 0); ctx.drawImage(tex, 0, 0, 1024 * sc, 512 * sc); ctx.drawImage(tex, 0, 512 * sc, 1024 * sc, 512 * sc); ctx.restore(); }
      ctx.restore();
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
      for (const [lw, a] of [[60, 0.1], [22, 0.2], [6, 0.35]]) { ctx.strokeStyle = `rgba(255,214,150,${a})`; ctx.lineWidth = lw; ctx.beginPath(); for (let y = -50; y <= 1080; y += 25) ctx.lineTo(DK.wall3(y, t), y); ctx.stroke(); }
      ctx.restore();
      // where it meets the land: the far bank is black, the near bank catches Goshen's light
      ctx.fillStyle = lg(ctx, 0, 1000, 0, 1080, [[0, 'rgba(10,8,16,0.0)'], [1, 'rgba(10,8,16,0)']]); }
    // the family at their door (right of frame), looking toward the dark (left)
    const XE = 452, YE = 1600, SE = 1.0, XL = 650, YL = 1610, SL = 0.98, XA = 900, YA = 1622, SA = 0.98, XN = 788, YN = 1626, SN = 1.0;
    for (const [px, py, r] of [[XE, YE, 80], [XL, YL, 100], [XN, YN, 80], [XA, YA, 100]]) P4.contact(ctx, px, py, r, 14, 0.5);
    const ezraPose = tt => { const p = smooth(clamp((tt - c1 + 0.05) / 0.28)), back = smooth(clamp((tt - tb) / 0.35));
        return { x: -30 * back, fd: -1, yaw: -0.35 + 0.25 * back, lean: 0.06 + 0.06 * p - 0.1 * back, legL: { f: [-70 + 20 * back, 0] }, legR: { f: [40, 0] },
          armR: { w: [lerp(-60, -250, p * (1 - 0.6 * back)), lerp(-360, -760, p * (1 - 0.5 * back))], hand: 'open', front: true, ha: -0.4 }, armL: { w: [60, -370], hand: 'relax' },
          head: { ex: { yaw: -0.4 + 0.5 * back, pitch: -0.15, browUp: 0.8, browIn: 0.5, wide: 0.7, jaw: 0.3 * p, lookX: -0.4 + 0.8 * back, lookY: -0.3 } } }; };
    HU.drawLive(ctx, XE, YE, SE, DK.P3.ezra, ezraPose, LT.Lt, t, { L: LT.L });
    const eK = HU.skel(DK.P3.ezra, HU.pose(ezraPose(t - 0.06)), t), eSh = [XE + SE * eK.S.shR[0], YE + SE * eK.S.shR[1]], FL = DK.rel(XL, YL, SL);
    HU.drawLive(ctx, XL, YL, SL, DK.P3.eli, tt => { const k = smooth(clamp((tt - tb + 0.12) / 0.3));
        return { fd: -1, yaw: -0.3, lean: 0.05 + 0.1 * k, x: -20 * k, legL: { f: [-70 - 40 * k, 0] }, legR: { f: [40, 0] },
          armR: { w: k > 0.02 ? FL(P4.add(eSh, [6, 8])) : [-60, -400], hand: k > 0.5 ? 'open' : 'relax', front: true, ha: 0.5 }, armL: { w: [80, -390], hand: 'relax' },
          head: { ex: { yaw: -0.35, pitch: -0.08 + 0.12 * k, browIn: 0.7, browUp: 0.5, frown: 0.3, lookX: -0.5, lookY: -0.2 + 0.4 * k } } }; }, LT.Lt, t, { L: LT.L });
    // Adah in the doorway, one hand on the post, the other round Noa, who hides her face in her mother's side
    const noaPose = tt => ({ fd: 1, yaw: 0.4, lean: 0.12, legL: { f: [-40, 0] }, legR: { f: [40, 0] }, armL: { w: [120, -420], hand: 'grip', front: true }, armR: { w: [140, -440], hand: 'grip' },
        head: { ex: { yaw: 0.5, pitch: 0.15, browUp: 0.7, browIn: 0.7, squint: 0.5, lookX: 0.8 } } });
    HU.drawLive(ctx, XN, YN, SN, DK.P3.noa, noaPose, LT.Lt, t, { L: LT.L });
    const nK = HU.skel(DK.P3.noa, HU.pose(noaPose(t)), t), nSh = [XN + SN * nK.S.shL[0], YN + SN * nK.S.shL[1]], FA = DK.rel(XA, YA, SA);
    HU.drawLive(ctx, XA, YA, SA, DK.P3.adah, tt => { const k = smooth(clamp((tt - c2) / 0.3));
        return { fd: -1, yaw: -0.3, lean: 0.04 + 0.06 * k, armL: { w: FA(P4.add(nSh, [10, 20 - 10 * k])), hand: 'open', front: true, ha: 0.6 },
          armR: { w: FA([1000, 1080]), hand: 'grip', ha: -0.3 },
          head: { ex: { yaw: -0.35, pitch: -0.05 + 0.06 * k, browUp: 0.75, browIn: 0.8, wide: 0.3, press: 0.3 * k, lookX: -0.6, lookY: -0.25 } } }; }, LT.Lt, t, { L: LT.L });
    ctx.restore();
};

// ================================================================ D4 · Pharaoh and the last flame
DK.LT4 = QT.lit(0.7, '#ffb070', '#0a0a16', '#ffcf90', { rimK: 1, rimA: 0.8 });
DK.throne4 = function () {
    const Lw = W4.light([-0.8, -0.5], 'rgba(255,190,120,0.4)', 'rgba(20,12,24,0.7)');
    return W4.cache('DK_throne4', W, H, (x) => {
        x.fillStyle = '#100c14'; x.fillRect(0, 0, W, H);
        // a papyrus column at the left, the gilded high back of the throne behind him, a painted wall beyond
        x.fillStyle = lg(x, 0, 0, W, 0, [[0, '#2a2030'], [1, '#3a2a2a']]); x.fillRect(0, 0, W, H); P4.texFill(x, null, 'plaster', 0.5, 'overlay', 1, 0, 0);
        for (let i = 0; i < 5; i++) { x.fillStyle = [QT.GC.blue, QT.GC.red, '#c8902a', QT.GC.green, '#c8902a'][i]; x.globalAlpha = 0.35; x.fillRect(0, 380 + i * 14, W, 8); } x.globalAlpha = 1;
        QT.papyrusColumn(x, 110, 120, 2000, 120, Lw, 3);
        P4.paint(x, [250, 300, 900, 1500], [P4.path([[300, 1500], [290, 560], [330, 470], [580, 440], [830, 470], [870, 560], [860, 1500]], true, 0.3)], '#b08a3a', W4.look(Lw, { tex: 'wood', texA: 0.4, core: 0.7, coreBlur: 30, hi: 0.5, hiBlur: 10 }), a => {
            a.fillStyle = 'rgba(30,20,40,0.6)'; a.fillRect(340, 520, 480, 980);
            QT.wingedSun(a, 580, 600, 460);
            for (let i = 0; i < 14; i++) { a.fillStyle = i % 2 ? QT.GC.blue : '#d6a648'; a.fillRect(340 + i * 34.3, 1460, 30, 30); }
        });
    });
};
DK.PH4 = { x: 446, y: 2420, s: 2.12 };
DK.shotD4 = function (ctx, t, lt) {
    const LT = DK.LT4, B = DK.PH4, F = DK.rel(B.x, B.y, B.s);
    const roll = DK.hit(DK.TEK, t, 0.05, 0.005), gut = smooth(clamp((t - 53.27) / 0.42));
    const k = (1 - 0.82 * gut) * (1 - 0.35 * roll), lean = -0.6 * roll * Math.sin(t * 61) - 0.4 * gut;
    const z = 1 + 0.04 * smooth(clamp(lt / 0.9)), cx = 560, cy = 900;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(DK.throne4(), 0, 0);
    const wick = [826, 1176];
    // his hands cup the flame; when it gutters he leans in, eyes darting, breath held
    HU.drawLive(ctx, B.x, B.y, B.s, C4.pharaoh, tt => { const g = smooth(clamp((tt - 53.27) / 0.42)), r2 = DK.hit(DK.TEK, tt, 0.05, 0.005);
        return { fd: 1, yaw: 0.36, lean: 0.06 + 0.06 * g, breath: 0.5 + 0.3 * Math.sin(tt * 9), shrug: 0.3 + 0.4 * g,
          armL: { w: F(P4.add(wick, [-48 - 4 * g, 4 + 6 * g])), hand: 'cup', front: true, ha: 0.45 },
          armR: { w: F(P4.add(wick, [52 - 10 * g, 6 + 4 * g])), hand: 'cup', front: true, ha: -0.5 },
          head: { ex: { yaw: 0.3 + 0.15 * g, pitch: 0.2 + 0.08 * g, browUp: 0.85 + 0.15 * g, browIn: 1, wide: 0.5 + 0.4 * g, jaw: 0.12 + 0.15 * g, press: 0.2 * (1 - g), sweat: 0.6, lookX: 0.6 + 0.3 * Math.sin(tt * 13) * (1 - g) + 0.3 * r2, lookY: 0.45 } } }; },
        LT.Lt, t, { L: LT.L, live: { gazeAmt: 1.6, gazeRate: 2.2, breathRate: 0.9, breathK: 1.5 } });
    const fl = 0.85 + 0.15 * noise1(t * 11 + 2);
    const [mc, mx] = DK.maskBegin(ctx, '#0a0b16');
    DK.hole(mx, [wick[0] - 40, wick[1] - 120], 640 * k * fl, 0.95 * Math.sqrt(k), [255, 200, 140], 0.95);
    DK.maskApply(ctx, mc);
    DK.haze(ctx, t, 0.3, { sc: 2, vx: -20, vy: -8 });
    P4.light(ctx, wick[0], wick[1] - 20, 260 * k, '#ff9a50', 0.35 * k * fl, 'screen');
    QT.lampFlame(ctx, wick, t, 57, k, lean, 1.3);
    ctx.restore();
};

// ---------------------------------------------------------------- registration (tiles 48.358 → 53.731)
F5.shot(DK.T0, DK.T1, DK.shotD1, { grade: 'rgba(60,40,90,0.18)', vig: 0.55, grain: 0.07 });
F5.shot(DK.T1, DK.T2, DK.shotD2, { grade: 'rgba(30,30,80,0.16)', vig: 0.7, grain: 0.075 });
F5.shot(DK.T2, DK.T3, DK.shotD3, { grade: 'rgba(90,70,40,0.12)', vig: 0.45, grain: 0.06 });
F5.shot(DK.T3, DK.T4, DK.shotD4, { grade: 'rgba(30,30,80,0.18)', vig: 0.72, grain: 0.075 });
