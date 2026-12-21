// ============================================================================
// THE MAD HATTERS · the memory and the factory (6.364 – 16.364 s)
//  B1 6.364 – 7.273  INSERT, the warm workshop: his steady hands tie the red ribbon into a bow on the little felt
//                    hat on its block (pulls on the eighths); on the stop (6.818) the bow is done and the hands hold
//                    still; a glint runs along the ribbon; only the watch ticks.
//  B2 7.273 – 8.182  DROP. Two-shot: he sets the hat on his daughter's head on the downbeat; she lights up.
//  B3 8.182 – 9.091  Wide, the workshop: she spins, the ribbon tails flying; he kneels and claps on the claps.
//  B4 9.091 – 10.909 She runs into his arms: the hug; his eyes close; warm window light.
//  B5 10.909 – 12.727 SLIP (darker). The hat factory: rows of workers at the benches, felt drying overhead, belts
//                    running, steam from the vats through the shafts of sun; the camera trucks along the row to him.
//  B6 12.727 – 13.636 ECU: the brush dips in the orange carroting solution and strokes the fur, on the beats.
//  B7 13.636 – 14.545 The vapour rises into his face; he breathes it in without a thought (the run builds).
//  B8 14.545 – 16.364 MERCURY. The bottle in a hard cold light on the tutti hit; the stop holds everything still
//                    (only the watch); then the poison vapour drifts again.
// ============================================================================
'use strict';
const MH_G = mhGirl({ redHat: 1 });
const MH_LT_WARM = { x: -0.65, key: '#ffd8a0', amb: '#3a2418', rim: '#fff0c8', rimK: 0.85, k: 1 };
// ---------------------------------------------------------------- B1 · tying the bow (6.364 – 7.273)
const MH_ARM = (ctx, wx, wy, ang, len, S, sleeveLen = 900) => {   // a bare forearm (rolled shirt sleeve) reaching back from the wrist
    const ex = wx - Math.cos(ang) * len, ey = wy - Math.sin(ang) * len, sx = ex - Math.cos(ang) * sleeveLen, sy = ey - Math.sin(ang) * sleeveLen;
    b5Sleeve(ctx, sx, sy, ex, ey, 0.17 * len + 40, 0.15 * len + 34, '#ece6d8', '#f6f0e4', 1);
    b5Sleeve(ctx, ex, ey, wx, wy, 0.12 * len + 26, 0.09 * len + 18, S.base, S.base, 1);
};
shot(MH_T(4, 3), MH_B(5), (ctx, lt, t) => {
    const stop = 6.818, done = smooth(span(t, 6.40, 6.78)), ev = MH_EV('eighth').filter(e => e > 6.35 && e < 6.8);
    const pull = ev.reduce((a, e) => a + (t >= e ? Math.exp(-(t - e) / 0.07) * (1 - Math.exp(-(t - e) / 0.015)) : 0), 0);
    const still = t >= stop, cam = { x: 0, y: 0, z: 1.05 + 0.05 * clamp(lt / 0.9) + (still ? 0.02 * easeOut(clamp((t - stop) / 0.45), 2) : 0), r: 0 };
    soft(ctx, 'b1bg', 7, c => mhDayShop(c, t, { x: 200, y: 300, z: 1.4, r: 0 }, {}));
    const S = MH_SKIN.hatter;
    layer(ctx, cam, 1, () => {
        ctx.fillStyle = lg(ctx, 0, 1180, 0, 1920, [[0, '#8a5a32'], [0.1, '#5a3820'], [1, '#2a180c']]); ctx.fillRect(-200, 1180, 1500, 800); ttGrime(ctx, -200, 1180, 1500, 700, 0.3, 4);
        mhShears(ctx, 760, 1560, 0.9, 0.2, 0.18); ctx.fillStyle = '#c8202c'; ctx.beginPath(); ctx.ellipse(250, 1600, 70, 14, 0, 0, TAU); ctx.fill();
        mhHatBlock(ctx, 540, 1220, 1.6, { wood: '#a87a4a', lx: -0.6 });
        ctx.save(); ctx.translate(540, 1000); mhGirlHat(ctx, 1.7, MH_LT_WARM, t, { bow: done, tails: false, flutter: still ? 0 : 1 }); ctx.restore();
        // the two ribbon ends drawn out to each side while the bow is tied (they shorten into the loops)
        const bx = 540 - 96 * 1.7, by = 1000 - 28 * 1.7, sp = (1 - done) * 110 + pull * 26;
        const tipL = [lerp(bx - 210 - sp, 205, done), lerp(by + 110, 1010, done)], tipR = [lerp(bx + 170 + sp, 880, done), lerp(by + 190, 1010, done)];
        if (done < 0.97) { ctx.save(); ctx.globalAlpha = 1 - smooth(span(done, 0.8, 0.97)); ctx.strokeStyle = '#b81c28'; ctx.lineWidth = 20; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo((bx + tipL[0]) / 2, by + 50, tipL[0] + 20, tipL[1] - 6); ctx.moveTo(bx, by); ctx.quadraticCurveTo((bx + tipR[0]) / 2, by + 110, tipR[0] - 20, tipR[1] - 8); ctx.stroke(); ctx.restore(); }
        // his steady hands hold the ends in loose fists (left from the lower left, right from the lower right); the arms reach out of frame
        const hs = 1.55, aL = -0.75, aR = Math.PI + 0.75, R = (a, x, y) => [Math.cos(a) * x - Math.sin(a) * y, Math.sin(a) * x + Math.cos(a) * y];
        const oL = R(aL, 150 * hs, 35 * hs), oR = R(aR, 150 * hs, -35 * hs), wL = [tipL[0] - oL[0], tipL[1] - oL[1]], wR = [tipR[0] - oR[0], tipR[1] - oR[1]];
        MH_ARM(ctx, wL[0], wL[1], aL, 360, S); MH_ARM(ctx, wR[0], wR[1], aR, 360, S);
        const fist = { curl: [1.25, 1.35, 1.4, 1.35].map(c => lerp(c, 0.9, done)), tcurl: 0.8, tang: 0.5, spread: 0 };
        b5Hand(ctx, Object.assign({ x: wL[0], y: wL[1], ang: aL, s: hs, flip: false, skin: S }, fist));
        b5Hand(ctx, Object.assign({ x: wR[0], y: wR[1], ang: aR, s: hs, flip: true, skin: S }, fist));
        if (still) { const q = clamp((t - stop) / 0.4); glow(ctx, lerp(380, 700, q), 950 + Math.sin(q * 3) * 10, 90, '#fff2d8', 0.6 * Math.sin(q * Math.PI)); }
    });
    bd2Light(ctx, '#b08868', [{ x: 120, y: 500, r: 1600, c: '#fff0d0', k: 0.75 }, { x: 600, y: 1000, r: 700, c: '#ffe0b0', k: 0.25 }]);
    ttMotes(ctx, t, 0, 300, 1080, 1300, 60, '#ffe8c0', 0.5, 12);
}, { post: { grade: 'rgba(130,80,30,0.22)', vig: 0.75 } });
// ---------------------------------------------------------------- B2 · the hat on her head (7.273 – 8.182)
shot(MH_B(5), MH_T(5, 3), (ctx, lt, t) => {
    const land = 7.30, h = t < land ? lerp(0.45, 1, smooth(span(t, 7.12, land))) : 1 + 0.03 * Math.sin((t - land) * 30) * Math.exp(-(t - land) / 0.08);
    const joy = smooth(span(t, 7.33, 7.55)), away = smooth(span(t, 7.42, 7.85));
    const cam = { x: -10 * clamp(lt), y: 0, z: 1.03 + 0.04 * clamp(lt / 0.9), r: 0 };
    soft(ctx, 'b2bg', 6, c => mhDayShop(c, t, { x: -80, y: 120, z: 1.25, r: 0 }, {}));
    const S = MH_SKIN.hatter, gx = 770, gy = 980, gs = 0.98;
    layer(ctx, cam, 1, () => {
        const fe = Object.assign({}, TT_EX.tender, { yaw: 0.32, lookX: 0.45, lookY: 0.12, smile: 0.5 + 0.35 * joy, cheek: 0.45 + 0.25 * joy });
        ttFace(ctx, 330, 800, 1.18, MH_H1, fe, MH_LT_WARM, t);
        // his arm rises past his shoulder; the hand comes down on the crown and sets the hat on her head
        const crownY = gy - gs * (214 + (1 - clamp(h)) * 260 + 0.98 * 128), wx = 640 - 40 * away, wy = crownY - 34 - 700 * easeIn(away, 2);
        b5Sleeve(ctx, 700, 1700, wx - 40, wy + 300, 92, 70, '#ece6d8', '#f6f0e4', 1);
        b5Sleeve(ctx, wx - 40, wy + 300, wx, wy, 56, 42, S.base, S.base, 1);
        const ge = Object.assign({}, TT_EX.sweet, { yaw: -0.3, smile: lerp(0.3, 1, joy), jaw: lerp(0.02, 0.1, joy), squint: lerp(0, 0.3, joy), browUp: lerp(0.55, 0.35, joy), lookY: lerp(-0.6, 0.05, joy), lookX: lerp(0, -0.4, joy), hat: clamp(h), hatTilt: 0.04 * Math.sin((t - land) * 22) * Math.exp(-Math.max(0, t - land) / 0.12), hairLag: 0.3 * Math.exp(-Math.max(0, t - land) / 0.2) * Math.sin((t - land) * 14) });
        ttFace(ctx, gx, gy, gs, MH_G, ge, MH_LT_WARM, t);
        b5Hand(ctx, { x: wx, y: wy, ang: 0.38 - 0.5 * away, s: 1.15, flip: false, skin: S, curl: [0.35, 0.4, 0.45, 0.5].map(c => lerp(c, 0.15, away)), tcurl: 0.2, tang: 0.3, spread: 0.05 });
    });
    bd2Light(ctx, '#a07858', [{ x: -60, y: 500, r: 1600, c: '#fff0d0', k: 0.8 }, { x: 760, y: 820, r: 600, c: '#ffe8c8', k: 0.25 }]);
    ttMotes(ctx, t, 0, 200, 1080, 1300, 50, '#ffe8c0', 0.5, 14);
}, { post: { grade: 'rgba(130,80,30,0.22)', vig: 0.75 } });
// ---------------------------------------------------------------- B3 · she spins, he claps (8.182 – 9.091)
shot(MH_T(5, 3), MH_B(6), (ctx, lt, t) => {
    const cam = { x: 20 - 30 * clamp(lt / 0.9), y: 0, z: 1.0, r: 0 };
    mhDayShop(ctx, t, cam, {});
    const claps = MH_EV('clap').filter(e => e > 8 && e < 9.2);
    layer(ctx, cam, 0.9, () => {
        // father kneeling (left), clapping on the claps
        const cl = claps.reduce((a, e) => Math.max(a, t >= e - 0.08 && t < e + 0.15 ? 1 - Math.abs(t - e) / 0.15 : 0), 0);
        const fp = ttIdlePose(t, { turn: 0.5, seed: 3, ex: Object.assign({}, TT_EX.proud, { yaw: 0.3, lookX: 0.5, lookY: 0.25, smile: 0.85, jaw: 0.08 }), handN: [120 - 55 * cl, 250 - 20 * cl], handF: [20 + 25 * cl, 255 - 20 * cl] }); ttFigure(ctx, 240, 1820, 1.02, Object.assign({}, MH_H1, { outfit: 'hatter' }), fp, MH_LT_WARM, t);
        contactShadow(ctx, 260, 1802, 280, 0.45);
        // the daughter spinning (one turn, 8.22 - 8.78), skirt and ribbons flaring, then a little bow with arms out
        const sp = easeInOut(span(t, 8.22, 8.78), 2), th = sp * TAU, sx = Math.cos(th), fl = Math.sin(sp * Math.PI);
        const gp = ttIdlePose(t, { turn: 0.45, dir: -1, ex: Object.assign({}, TT_EX.giggle, { yaw: -0.25, jaw: 0.06, hairLag: 0.8 * fl * Math.sin(t * 9) }), handN: [120 + 60 * fl, 120 - 60 * fl], handF: [-110 - 40 * fl, 140 - 60 * fl] });
        gp.skirtV = 1.2 * fl; gp.hy = -10 * fl;
        ctx.save(); ctx.translate(700, 0); ctx.scale(Math.abs(sx) < 0.12 ? 0.12 * Math.sign(sx || 1) : sx, 1); ctx.translate(-700, 0);
        ttFigure(ctx, 700, 1790, 1.15, MH_G, gp, MH_LT_WARM, t); ctx.restore();
        contactShadow(ctx, 700, 1792, 240, 0.45);
        if (fl > 0.05) { ctx.save(); ctx.globalAlpha = 0.25 * fl; ctx.strokeStyle = '#c8202c'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(700, 900, 170, 36, 0, th, th + 2); ctx.stroke(); ctx.restore(); }   // the ribbon's arc
    });
    bd2Light(ctx, '#a07858', [{ x: -60, y: 500, r: 1700, c: '#fff0d0', k: 0.8 }, { x: 660, y: 1100, r: 600, c: '#ffe8c8', k: 0.2 }]);
}, { post: { grade: 'rgba(130,80,30,0.22)', vig: 0.75 } });
// ---------------------------------------------------------------- B4 · the hug (9.091 – 10.909)
shot(MH_B(6), MH_B(7), (ctx, lt, t) => {
    const run = easeOut(span(t, 9.091, 9.30), 2.5), sq = MH_EV('down').filter(e => e > 9.5 && e < 11).reduce((a, e) => a + (t >= e ? Math.exp(-(t - e) / 0.25) * (1 - Math.exp(-(t - e) / 0.05)) : 0), 0);
    const cam = { x: 0, y: -10 * clamp(lt / 1.8), z: 1.04 + 0.07 * easeInOut(clamp(lt / 1.8), 2), r: 0 };
    soft(ctx, 'b4bg', 7, c => mhDayShop(c, t, { x: -160, y: 60, z: 1.3, r: 0 }, {}));
    const SH = MH_SKIN.hatter, SG = MH_SKIN.girl, close = smooth(span(t, 9.25, 9.45)), hold = smooth(span(t, 9.2, 9.42));
    const fx0 = 400, fy0 = 820, gx = lerp(1150, 660, run), gy = 900 + 8 * sq;
    layer(ctx, cam, 1, () => {
        // her far arm goes round his neck: the sleeve passes behind his head (drawn first), her hand appears on his far shoulder
        if (hold > 0.01) { ctx.save(); ctx.globalAlpha = hold; b5Sleeve(ctx, gx - 90, gy + 330, lerp(gx - 120, 170, hold), lerp(gy + 280, 1050 - 6 * sq, hold), 54, 44, '#4e6a4a', '#4e6a4a', 1); ctx.restore(); }
        const fe = Object.assign({}, TT_EX.content, { yaw: 0.3, smile: 0.75, cheek: 0.6, squint: 0.3 + 0.5 * close, blink: close * 0.92, lookX: 0.3, roll: 0.06 * close + 0.02 * sq });
        ttFace(ctx, fx0, fy0, 1.22, MH_H1, fe, MH_LT_WARM, t);
        if (hold > 0.01) { ctx.save(); ctx.globalAlpha = hold; b5Hand(ctx, { x: 175, y: 1052 - 6 * sq, ang: Math.PI + 0.35, s: 0.95, flip: true, skin: SG, curl: [0.5, 0.55, 0.6, 0.65], tcurl: 0.3, tang: 0.3, spread: 0 }); ctx.restore(); }
        const ge = Object.assign({}, TT_EX.giggle, { yaw: -0.35, smile: 0.95, jaw: 0.04, squint: 0.5, blink: close * 0.9, roll: -0.12 * close, hairLag: (1 - run) * 0.6 + 0.1 * Math.sin(t * 3), hat: 1, hatTilt: -0.06 * close });
        ttFace(ctx, gx, gy, 0.98, MH_G, ge, MH_LT_WARM, t);
        // his hand spread on her back (from below, out of frame)
        const hq = smooth(span(t, 9.3, 9.55)), hx = gx + 190, hy = lerp(1900, 1420, hq) - 10 * sq;
        b5Sleeve(ctx, hx + 60, 2100, hx + 20, hy + 260, 80, 64, '#ece6d8', '#f6f0e4', 1);
        b5Sleeve(ctx, hx + 20, hy + 260, hx, hy, 50, 40, SH.base, SH.base, 1);
        b5Hand(ctx, { x: hx, y: hy, ang: -Math.PI / 2 - 0.25, s: 1.25, flip: true, skin: SH, curl: [0.12, 0.1, 0.12, 0.15], tcurl: 0.1, tang: 0.6, spread: 0.25 });
    });
    bd2Light(ctx, '#a07858', [{ x: -40, y: 600, r: 1700, c: '#fff0d0', k: 0.85 }, { x: 600, y: 800, r: 700, c: '#ffe8c8', k: 0.3 }]);
    ttMotes(ctx, t, 0, 200, 1080, 1300, 50, '#ffe8c0', 0.5, 16);
}, { post: { grade: 'rgba(130,80,30,0.22)', vig: 0.8 } });
// ---------------------------------------------------------------- B5 · the factory (10.909 – 12.727)
shot(MH_B(7), MH_B(8), (ctx, lt, t) => {
    const u = easeInOut(clamp(lt / 1.8), 2);
    const cam = { x: lerp(260, -40, u), y: lerp(-40, 20, u), z: lerp(1.0, 1.1, u), r: 0 };
    mhFactory(ctx, t, cam, {});
    const Lt = { x: -0.5, key: '#ffe0b0', amb: '#2a2026', rim: '#ffe8c8', rimK: 0.7, k: 1 };
    layer(ctx, cam, 0.65, () => { mhVat(ctx, -200, 1180, 0.8, t, 3); mhWorkRow(ctx, t, 1060, 0.44, [-260, -60, 140, 340, 540, 740, 940, 1140, 1340], 3, Lt, { women: true }); mhVat(ctx, 1300, 1200, 0.9, t, 5); });
    layer(ctx, cam, 0.85, () => { mhWorkRow(ctx, t, 1400, 0.58, [-360, -100, 160, 680, 940, 1200], 7, Lt);
        // the hatter at the front bench (centre), working a pelt with the brush, in his waistcoat
        const act = (t / (BM.beat * 2)) % 1, wk = Math.sin(act * TAU);
        ttFigure(ctx, 420, 1400 + 420 * 0.62, 0.62, Object.assign({}, MH_H1, { outfit: 'hatter' }), { dir: 1, turn: 0.45, lean: 0.15, bend: 0.1, handN: [110 + 60 * wk, 300], handF: [-10, 310], ex: Object.assign({}, TT_EX.work, { lookY: 0.55, yaw: 0.15 }), headTurn: 0.35, tilt: 0.05 }, Lt, t);
        ctx.fillStyle = lg(ctx, 0, 1400, 0, 1700, [[0, '#6a4426'], [0.15, '#3a2414'], [1, '#1a0e08']]); ctx.fillRect(250, 1400, 330, 600); ctx.fillStyle = '#7a5232'; ctx.fillRect(250, 1392, 330, 10);
        mhPelt(ctx, 470, 1395, 0.42, t, { seed: 9, strokes: [[-200, 0, 200, 0, 0.5 + 0.5 * Math.sin(t)]] }); mhBasin(ctx, 330, 1400, 0.25, t, { vapour: 0.5 }); });
    // sun shafts through the high windows, steam crossing them
    layer(ctx, cam, 0.5, () => { ctx.save(); ctx.globalCompositeOperation = 'screen';
        for (const [x0, a] of [[-300, 0.16], [0, 0.2], [300, 0.14], [600, 0.18], [900, 0.12]]) { ctx.fillStyle = lg(ctx, x0, 100, x0 + 600, 1800, [[0, `rgba(255,225,170,${a})`], [1, 'rgba(255,225,170,0)']]); ctx.beginPath(); ctx.moveTo(x0, 100); ctx.lineTo(x0 + 140, 100); ctx.lineTo(x0 + 760, 1800); ctx.lineTo(x0 + 520, 1800); ctx.closePath(); ctx.fill(); }
        ctx.restore(); });
    bd2Fog(ctx, t, 900, 700, '#e8d8c0', 0.18, 14, 3, 1.4);
    bd2Light(ctx, '#584848', [{ x: 300, y: 300, r: 1700, c: '#ffe8c0', k: 0.7 }, { x: 500, y: 1500, r: 800, c: '#ffd8a8', k: 0.25 }]);
    ttMotes(ctx, t, 0, 200, 1080, 1500, 90, '#ffe8c0', 0.5, 21);
}, { post: { grade: 'rgba(90,70,40,0.22)', vig: 0.9 } });
// ---------------------------------------------------------------- B6 · the brush (12.727 – 13.636)
shot(MH_B(8), MH_T(8, 3), (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.02 + 0.04 * clamp(lt / 0.9), r: 0 };
    soft(ctx, 'b6bg', 6, c => mhFactory(c, t, { x: 100, y: 500, z: 1.3, r: 0 }, {}));
    // dip (12.73 - 12.95), lift dripping (12.95 - 13.15), stroke 1 (13.17 - 13.40), stroke 2 (13.41 - 13.63); the strokes run right to left
    const dip = smooth(span(t, 12.73, 12.86)) * (1 - smooth(span(t, 12.95, 13.12))), lift = smooth(span(t, 12.95, 13.15));
    const s1 = smooth(span(t, 13.17, 13.40)), s2 = smooth(span(t, 13.41, 13.63)), S = MH_SKIN.hatter;
    layer(ctx, cam, 1, () => {
        ctx.fillStyle = lg(ctx, 0, 1000, 0, 1920, [[0, '#6a4426'], [0.06, '#4a2e1a'], [1, '#1e120a']]); ctx.fillRect(-200, 1000, 1500, 1000); ttGrime(ctx, -200, 1000, 1500, 900, 0.45, 7);
        mhPelt(ctx, 600, 1400, 1.15, t, { seed: 11, fur: '#a8907a', strokes: [[200, -60, -220, -50, s1], [200, 50, -220, 60, s2]] });
        mhBasin(ctx, 230, 1120, 0.85, t, { vapour: 0.75, dip: dip * 20 });
        // the bristle tip's path; the brush points down-left, its handle up-right towards the hand
        let tip, br;
        if (t < 13.17) { tip = [lerp(330, 250, dip) + 120 * lift, lerp(930, 1110, dip) - 160 * lift + 160 * smooth(span(t, 13.1, 13.17))]; br = lerp(1.95, 2.15, dip) + 0.45 * lift; }
        else if (t < 13.405) { tip = [lerp(860, 380, s1), 1335 + 8 * Math.sin(s1 * Math.PI)]; br = 2.6; }
        else { tip = [lerp(860, 380, s2), 1450 + 8 * Math.sin(s2 * Math.PI)]; br = 2.6; }
        const d = [Math.cos(br), Math.sin(br)], bx = tip[0] - d[0] * 300, by = tip[1] - d[1] * 300;
        if (t > 12.95 && t < 13.2) for (let k = 0; k < 4; k++) { const q = ((t - 12.95) * 2.2 + k * 0.25) % 1; ctx.fillStyle = `rgba(217,118,42,${0.85 * (1 - q)})`; ellipse(ctx, tip[0], tip[1] + q * 220, 6, 10); ctx.fill(); }
        // the hand: a fist round the handle (the handle crosses the fist, its butt out of the index side); bare forearm, rolled sleeve
        const hs = 1.45, a = br - Math.PI / 2, g = [bx + d[0] * 30, by + d[1] * 30], o = [Math.cos(a) * 150 * hs - Math.sin(a) * 35 * hs, Math.sin(a) * 150 * hs + Math.cos(a) * 35 * hs];
        const wx = g[0] - o[0], wy = g[1] - o[1];
        MH_ARM(ctx, wx, wy, a, 400, S);
        mhBrush(ctx, bx, by, 1.0, br, 1);
        b5Hand(ctx, { x: wx, y: wy, ang: a, s: hs, flip: false, skin: S, curl: [1.4, 1.5, 1.5, 1.4], tcurl: 0.9, tang: 0.5, spread: 0 });
        mhVapour(ctx, 640, 1330, t, 0.6 * (s1 + s2) / 2 + 0.2, 400, 600, 6);
    });
    bd2Light(ctx, '#5a4a48', [{ x: 300, y: 600, r: 1600, c: '#ffe8c0', k: 0.75 }, { x: 260, y: 1100, r: 500, c: '#ffb060', k: 0.35 }]);
}, { post: { grade: 'rgba(110,70,30,0.22)', vig: 0.9 } });
// ---------------------------------------------------------------- B7 · he breathes it in (13.636 – 14.545)
shot(MH_T(8, 3), MH_B(9), (ctx, lt, t) => {
    const u = clamp(lt / 0.9), cam = { x: 30 * u, y: -40 * u, z: 1.0 + 0.22 * easeIn(u, 2), r: 0.01 * u };
    soft(ctx, 'b7bg', 7, c => mhFactory(c, t, { x: -200, y: 300, z: 1.35, r: 0 }, {}));
    const inh = MH_EV('beat').filter(e => e > 13.6 && e < 14.6).reduce((a, e) => a + (t >= e ? Math.exp(-(t - e) / 0.3) * (1 - Math.exp(-(t - e) / 0.08)) : 0), 0);
    layer(ctx, cam, 1, () => {
        const ex = Object.assign({}, TT_EX.work, { yaw: 0.38, pitch: 0.18, lookY: 0.6, lookX: 0.25, breath: 0.4 * inh, flare: 0.5 * inh, jaw: 0.06, sweat: 0.4, squint: 0.3 + 0.2 * inh });
        ttFace(ctx, 480, 780, 1.45, MH_H1, ex, Object.assign({}, MH_LT_WARM, { key: '#ffc890' }), t);
        // the vapour coming up from below (the basin out of frame), curling into his nose and mouth
        mhVapour(ctx, 620, 1700, t, 0.75, 500, 1100, 9, -120);
        ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let k = 0; k < 40; k++) { const r = rngFrom(300 + k), ph = (t * (0.5 + r() * 0.3) + r()) % 1, sx = 700 + (r() - 0.5) * 300, sy = 1500, ex2 = 560 + 2.05 * 0 + 1.45 * 46 * 0.38 * 3, ey2 = 780 + 1.45 * 90;
            const px = lerp(sx, ex2, easeIn(ph, 1.6)) + Math.sin(ph * 9 + k) * 30 * (1 - ph), py = lerp(sy, ey2, ph); ctx.fillStyle = `rgba(${r() < 0.5 ? '255,200,130' : '225,232,240'},${0.7 * Math.sin(ph * Math.PI)})`; ellipse(ctx, px, py, 2.5 + r() * 2.5, 2.5 + r() * 2.5); ctx.fill(); }
        ctx.restore();
    });
    bd2Light(ctx, '#5a4440', [{ x: 200, y: 500, r: 1500, c: '#ffe0b0', k: 0.75 }, { x: 650, y: 1500, r: 800, c: '#ff9a40', k: 0.4 }]);
}, { post: { grade: 'rgba(110,70,30,0.24)', vig: 0.95 } });
// ---------------------------------------------------------------- B8 · MERCURY (14.546 – 16.364)
shot(MH_B(9), MH_B(10) + 0.2, (ctx, lt, t) => {
    const fz0 = BM.freezes[1].t0, fz1 = BM.freezes[1].t1;
    const tv = t < fz0 ? t : t < fz1 ? fz0 : t - (fz1 - fz0);   // the world's clock stops on the musical stop
    const hit = Math.exp(-lt / 0.12), cam = { x: 0, y: 0, z: 1.12 - 0.06 * easeOut(clamp(lt / 0.5), 3) + 0.03 * clamp((t - fz1) / 0.9), r: 0 };
    const sk = shake(t, 12 * hit, 5); cam.x += sk.x; cam.y += sk.y;
    soft(ctx, 'b8bg', 7, c => mhFactory(c, tv, { x: 300, y: 600, z: 1.4, r: 0 }, {}));
    ctx.save(); ctx.fillStyle = 'rgba(10,14,24,0.45)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    layer(ctx, cam, 1, () => {
        ctx.fillStyle = lg(ctx, 0, 1120, 0, 1920, [[0, '#4a3020'], [0.06, '#2e1c10'], [1, '#120a06']]); ctx.fillRect(-200, 1120, 1500, 900);
        mhBasin(ctx, 860, 1180, 0.5, tv, { vapour: 0.4 });
        mhBottle(ctx, 500, 1170, 1.25, tv, { lx: 0.5, key: '#e8f0ff' });
        mhPelt(ctx, 160, 1200, 0.45, tv, { seed: 13, strokes: [[-200, 0, 200, 0, 1]] });
        // a few beads of quicksilver on the bench, trembling
        for (let k = 0; k < 6; k++) { const r = rngFrom(k + 70), x = 300 + r() * 500, y = 1240 + r() * 120, rr = 6 + r() * 10; ctx.fillStyle = lg(ctx, x, y - rr, x, y + rr, [[0, '#ffffff'], [0.5, '#a8b0bc'], [1, '#2a3038']]); ellipse(ctx, x + Math.sin(tv * 20 + k) * 0.8, y, rr, rr * 0.6); ctx.fill(); }
        mhVapour(ctx, 520, 600, tv, 0.55, 600, 600, 12);
    });
    // a hard cold key from above right on the hit, decaying into a sickly warm-cold split
    bd2Light(ctx, '#2a2a3a', [{ x: 800, y: 300, r: 1500, c: '#e8f0ff', k: 0.55 + 0.4 * hit }, { x: 300, y: 1300, r: 800, c: '#ff8a40', k: 0.3 }]);
    if (t >= fz0 && t < fz1) { const q = (t - fz0) / (fz1 - fz0); ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${0.45 * Math.sin(q * Math.PI)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { grade: 'rgba(40,60,90,0.24)', vig: 1.0 } });
