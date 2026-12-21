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
        const fist = { curl: [1.25, 1.35, 1.4, 1.35].map(c => lerp(c, 0.9, done)), tcurl: 0.65, tang: -0.2, spread: 0 };
        b5Hand(ctx, Object.assign({ x: wL[0], y: wL[1], ang: aL, s: hs, flip: false, skin: S }, fist));
        b5Hand(ctx, Object.assign({ x: wR[0], y: wR[1], ang: aR, s: hs, flip: true, skin: S }, fist));
        if (still) { const q = clamp((t - stop) / 0.4); glow(ctx, lerp(380, 700, q), 950 + Math.sin(q * 3) * 10, 90, '#fff2d8', 0.6 * Math.sin(q * Math.PI)); }
    });
    bd2Light(ctx, '#b08868', [{ x: 120, y: 500, r: 1600, c: '#fff0d0', k: 0.75 }, { x: 600, y: 1000, r: 700, c: '#ffe0b0', k: 0.25 }]);
    ttMotes(ctx, t, 0, 300, 1080, 1300, 60, '#ffe8c0', 0.5, 12);
}, { post: { grade: 'rgba(130,80,30,0.22)', vig: 0.75 } });
// ---------------------------------------------------------------- B2 · the hat on her head (7.273 – 8.182)
// Over his shoulder: his two hands hold the hat by the brim and lower it onto her head on the drop (7.30); the fingers
// open, and the hands draw back along the forearms out of frame (whole arms move: the limb lengths never change).
const MH_ROT = (a, x, y) => [Math.cos(a) * x - Math.sin(a) * y, Math.sin(a) * x + Math.cos(a) * y];
shot(MH_B(5), MH_T(5, 3), (ctx, lt, t) => {
    const land = 7.30, h = t < land ? lerp(0.42, 1, easeInOut(span(t, 7.10, land), 2)) : 1;
    const bounce = t > land ? 0.025 * Math.sin((t - land) * 34) * Math.exp(-(t - land) / 0.09) : 0;
    const joy = smooth(span(t, 7.31, 7.5)), rel = smooth(span(t, 7.36, 7.46)), away = easeInOut(span(t, 7.44, 7.86), 2);
    const cam = { x: 6 * clamp(lt), y: -6 * clamp(lt), z: 1.02 + 0.05 * easeOut(clamp(lt / 0.9), 2), r: 0 };
    soft(ctx, 'b2bg', 6, c => mhDayShop(c, t, { x: 120, y: 160, z: 1.3, r: 0 }, {}));
    const S = MH_SKIN.hatter, gx = 610, gy = 1030, gs = 1.0;
    layer(ctx, cam, 1, () => {
        const ge = { yaw: 0.12, lookY: lerp(-0.75, 0.0, joy), lookX: lerp(0.05, -0.15, joy), browUp: lerp(0.85, 0.45, joy), smile: lerp(0.25, 1, joy), open: lerp(0.35, 0.55, joy) * (1 - smooth(span(t, 7.8, 8.1)) * 0.6),
            squint: joy * 0.7 * (1 - smooth(span(t, 7.75, 7.95))), cheek: 0.4 + 0.5 * joy, hat: clamp(h) + bounce, hatTilt: bounce * 2, hairLag: 0.25 * Math.sin((t - land) * 12) * Math.exp(-Math.max(0, t - land) / 0.25) * (t > land ? 1 : 0), blinkSet: 1, blink: 0 };
        mhKidBust(ctx, gx, gy, gs, ge, MH_LT_WARM, t);
        // the brim's two edges in screen space (the hat is drawn by her head at (fx-8, -196 - (1-h)260), rot -0.07, scale 0.9)
        const by = gy + gs * (-196 - (1 - clamp(h + bounce)) * 260), bxc = gx + gs * (ge.yaw * 10 - 8 + 1.2);
        const gL = [bxc - 0.9 * 205 * gs, by + 12], gR = [bxc + 0.9 * 205 * gs, by - 14];
        const hs = 1.15, aL = -1.05, aR = Math.PI + 1.2, back = 620 * away;
        const oL = MH_ROT(aL, 150 * hs, 35 * hs), oR = MH_ROT(aR, 150 * hs, -35 * hs);
        const wL = [gL[0] - oL[0] - Math.cos(aL) * back, gL[1] - oL[1] - Math.sin(aL) * back], wR = [gR[0] - oR[0] - Math.cos(aR) * back, gR[1] - oR[1] - Math.sin(aR) * back];
        const curl = [1.3, 1.4, 1.45, 1.4].map(c => lerp(c, 0.35, rel)), tc = lerp(0.65, 0.25, rel);
        MH_ARM(ctx, wL[0], wL[1], aL, 380, S); b5Hand(ctx, { x: wL[0], y: wL[1], ang: aL, s: hs, flip: false, skin: S, curl, tcurl: tc, tang: lerp(-0.2, 0.5, rel), spread: 0.05 * rel });
        MH_ARM(ctx, wR[0], wR[1], aR, 380, S); b5Hand(ctx, { x: wR[0], y: wR[1], ang: aR, s: hs, flip: true, skin: S, curl, tcurl: tc, tang: lerp(-0.2, 0.5, rel), spread: 0.05 * rel });
    });
    // his shoulder and the back of his head in the near foreground (out of focus): the over-the-shoulder frame
    soft(ctx, 'b2fg', 5, c => { c.save(); c.translate(-30 * clamp(lt), 0);
        c.fillStyle = lg(c, -100, 1350, 500, 1920, [[0, '#3a0e16'], [1, '#5e1a24']]); c.beginPath(); c.moveTo(-200, 1320); c.quadraticCurveTo(200, 1250, 420, 1500); c.lineTo(560, 1920); c.lineTo(-200, 1920); c.closePath(); c.fill();
        c.fillStyle = '#d8d0c0'; c.beginPath(); c.moveTo(60, 1290); c.quadraticCurveTo(220, 1270, 300, 1360); c.lineTo(250, 1400); c.quadraticCurveTo(160, 1330, 40, 1340); c.closePath(); c.fill();
        c.fillStyle = lg(c, -150, 900, 250, 1350, [[0, '#2a160c'], [1, '#4a2814']]); ellipse(c, 40, 1120, 230, 260); c.fill();
        c.strokeStyle = 'rgba(255,220,170,0.35)'; c.lineWidth = 14; c.beginPath(); c.ellipse(40, 1120, 230, 260, 0, -1.2, 0.2); c.stroke(); c.restore(); });
    bd2Light(ctx, '#a07858', [{ x: 200, y: 400, r: 1600, c: '#fff0d0', k: 0.8 }, { x: 610, y: 900, r: 650, c: '#ffe8c8', k: 0.3 }]);
    ttMotes(ctx, t, 0, 200, 1080, 1300, 50, '#ffe8c0', 0.5, 14);
}, { post: { grade: 'rgba(130,80,30,0.22)', vig: 0.75 } });
// ---------------------------------------------------------------- B3 · a joyful half-turn and hop, then two little hops to her father (8.182 – 9.091)
// No squash: her body turns by yaw from 3/4 left (towards him) through the front to 3/4 right while she is in the air,
// lands on the beat (8.636), turns back and hops twice towards him (both feet leave the floor; she only moves in the air).
shot(MH_T(5, 3), MH_B(6), (ctx, lt, t) => {
    const cam = { x: 10 - 20 * clamp(lt / 0.9), y: 0, z: 1.06, r: 0 };
    mhDayShop(ctx, t, cam, {});
    const claps = MH_EV('clap').filter(e => e > 8 && e < 9.2), Lt = MH_LT_WARM;
    layer(ctx, cam, 0.92, () => {
        // father (left): claps on the claps with his whole body: the weight rocks from foot to foot on the half bars,
        // the knees give on each kick, the shoulders rise into each clap and settle, the head follows a beat late;
        // from 8.75 he takes a small step towards her and leans in, arms opening.
        const cl = claps.reduce((a, e) => Math.max(a, t >= e - 0.08 && t < e + 0.15 ? 1 - Math.abs(t - e) / 0.15 : 0), 0), lean = smooth(span(t, 8.75, 9.09));
        const kd = MH_EV('kick').filter(e => e > 7.9 && e < 9.2).reduce((a, e) => a + (t >= e ? Math.exp(-(t - e) / 0.12) * (1 - Math.exp(-(t - e) / 0.03)) : 0), 0);
        const rock = Math.sin(TAU * (t - 7.273) / (BM.beat * 2)), rockL = Math.sin(TAU * (t - 7.273 - 0.12) / (BM.beat * 2));
        const fp = ttIdlePose(t, { turn: 0.5, seed: 3, ex: Object.assign({}, TT_EX.proud, { yaw: 0.3, lookX: 0.5, lookY: 0.3, smile: 0.85, jaw: 0.08 + 0.1 * cl, roll: 0.05 * rockL - 0.04 * lean }), handN: [120 - 55 * cl + 20 * lean, 250 - 26 * cl + 20 * lean], handF: [20 + 25 * cl + 50 * lean, 255 - 26 * cl] });
        fp.hx = 20 * rock * (1 - lean) + 30 * lean; fp.hy = 9 * kd - 6 * cl; fp.lean = 0.06 + 0.12 * lean + 0.02 * cl; fp.bend = 0.14 * lean + 0.04 * kd; fp.tilt = 0.035 * rockL + 0.03 * lean;
        fp.footN = [70 + 50 * easeInOut(span(t, 8.75, 8.95), 2), 0]; fp.footF = [-60, 0];
        ttFigure(ctx, 250, 1830, 1.2, Object.assign({}, MH_H1, { outfit: 'hatter' }), fp, Lt, t); contactShadow(ctx, 260 + fp.hx, 1832, 320, 0.45);
        // her: anticipation crouch (8.18-8.36; arms swing back, shoulders drop, chest over the knees), take-off (arms
        // swing up, shoulders lift), a half-turn in the air, a landing on the beat with a soft knee-bend and the arms out
        // for balance, a little overshoot and recovery, then two hops to him with the weight shifting before each one.
        const B = 8.636, c1 = span(t, 8.18, 8.36), air = span(t, 8.36, B), set = span(t, B, B + 0.22);
        let x = 720, hop = 0, sq = 0, yaw = -0.45, arms = 0, fl = 0, gl = 0, shrug = 0, shTilt = 0, hipX = 0, bal = 0, back = 0;
        if (t < 8.36) { const q = easeInOut(c1, 2); sq = 0.95 * q; gl = -0.16 * q; back = q; shrug = -0.5 * q; fl = 0.15 * q; }
        else if (t < B) { hop = Math.sin(air * Math.PI) * 115; yaw = lerp(-0.45, 0.45, easeInOut(air, 2)); arms = Math.sin(Math.min(1, air * 1.6) * Math.PI * 0.5) * (1 - 0.5 * smooth(span(air, 0.6, 1))); shrug = 0.9 * arms; fl = Math.sin(air * Math.PI) * (air < 0.5 ? 1 : 0.6); gl = 0.04 - 0.08 * air; }
        else if (t < 8.78) { const sp = Math.exp(-(t - B) / 0.07) * (1 - Math.exp(-(t - B) / 0.015)); sq = 1.0 * sp + 0.12 * Math.sin(set * Math.PI) * (1 - set); bal = Math.exp(-(t - B) / 0.16); gl = -0.1 * sp; shrug = -0.6 * sp + 0.15 * Math.sin(set * Math.PI * 2) * (1 - set);
            yaw = lerp(0.45, -0.5, easeInOut(span(t, B + 0.05, 8.78), 2)); fl = -0.5 * Math.exp(-(t - B) / 0.1) + 0.2 * Math.sin((t - B) * 26) * Math.exp(-(t - B) / 0.12); shTilt = 0.4 * Math.sin((t - B) * 14) * Math.exp(-(t - B) / 0.15); }
        else { const k = t < 8.94 ? span(t, 8.78, 8.94) : span(t, 8.94, 9.09), n = t < 8.94 ? 0 : 1, dip = k < 0.25 ? Math.sin(clamp(k / 0.25) * Math.PI) : 0, air2 = clamp((k - 0.2) / 0.8);
            hop = Math.sin(air2 * Math.PI) * 42; sq = 0.45 * dip; x = 720 - 70 * (n + easeInOut(air2, 2)); yaw = -0.5; fl = 0.35 * Math.sin(air2 * Math.PI); arms = 0.3; gl = -0.08 - 0.04 * Math.sin(air2 * Math.PI);
            hipX = (n ? 8 : -8) * (1 - air2); shTilt = (n ? -0.35 : 0.35) * Math.sin(air2 * Math.PI); shrug = 0.3 * Math.sin(air2 * Math.PI) - 0.2 * dip; }
        const ex = { yaw: yaw * 0.9 - 0.05, smile: 1, open: 0.35 + 0.35 * arms, squint: 0.2 + 0.6 * arms, cheek: 0.8, roll: -0.12 * shTilt + 0.05 * gl,
            hairLag: -0.8 * (yaw - lerp(-0.45, 0.45, 0.5)) * (t > 8.36 && t < 8.8 ? 1 : 0.3) + 0.3 * Math.sin(t * 8) - 0.5 * bal, hatTilt: 0.04 * Math.sin(t * 9) * arms - 0.06 * bal * Math.sin((t - B) * 20) };
        // arm targets relative to each shoulder: hanging; swung back in the crouch; up in the air; out to the sides on landing
        const sg = yaw >= 0 ? 1 : -1, armP = side => { const ox = side * sg;
            let hx = ox * 30, hy = 270;
            hx = lerp(hx, -sg * 80 + ox * 10, back); hy = lerp(hy, 240, back);
            hx = lerp(hx, ox * 170, arms); hy = lerp(hy, -10, arms);
            hx = lerp(hx, ox * 190, bal * 0.9); hy = lerp(hy, 110, bal * 0.9); return [hx, hy]; };
        const pose = { yaw, hop, sq, lean: gl, shrug, shTilt, hipX, skirtV: fl, handN: armP(-1), handF: armP(1), footN: [30 + 10 * arms + 14 * bal, hop > 2 ? 30 * arms : 0], footF: [-40 - 10 * bal, hop > 2 ? 20 : 0], ex };
        mhKidFigure(ctx, x, 1820, 0.76, pose, Lt, t);
        contactShadow(ctx, x, 1822, 160 * (1 - clamp(hop / 300)), 0.45 * (1 - clamp(hop / 260)));
    });
    bd2Light(ctx, '#a07858', [{ x: 200, y: 400, r: 1600, c: '#fff0d0', k: 0.8 }, { x: 610, y: 900, r: 650, c: '#ffe8c8', k: 0.3 }]);
    ttMotes(ctx, t, 0, 200, 1080, 1300, 50, '#ffe8c0', 0.5, 14);
}, { post: { grade: 'rgba(130,80,30,0.22)', vig: 0.75 } });
// ---------------------------------------------------------------- B3 · a joyful half-turn and hop, then two little hops to her father (8.182 – 9.091)
// No squash: her body turns by yaw from 3/4 left (towards him) through the front to 3/4 right while she is in the air,
// lands on the beat (8.636), turns back and hops twice towards him (both feet leave the floor; she only moves in the air).
shot(MH_T(5, 3), MH_B(6), (ctx, lt, t) => {
    const cam = { x: 10 - 20 * clamp(lt / 0.9), y: 0, z: 1.06, r: 0 };
    mhDayShop(ctx, t, cam, {});
    const claps = MH_EV('clap').filter(e => e > 8 && e < 9.2), Lt = MH_LT_WARM;
    layer(ctx, cam, 0.92, () => {
        // father (left), clapping on the claps, leaning a little towards her as she comes
        const cl = claps.reduce((a, e) => Math.max(a, t >= e - 0.08 && t < e + 0.15 ? 1 - Math.abs(t - e) / 0.15 : 0), 0), lean = smooth(span(t, 8.75, 9.09));
        const fp = ttIdlePose(t, { turn: 0.5, seed: 3, ex: Object.assign({}, TT_EX.proud, { yaw: 0.3, lookX: 0.5, lookY: 0.3, smile: 0.85, jaw: 0.08 + 0.1 * cl }), handN: [120 - 55 * cl - 40 * lean, 250 - 20 * cl + 60 * lean], handF: [20 + 25 * cl, 255 - 20 * cl + 40 * lean] });
        fp.lean = 0.06 + 0.1 * lean; fp.bend = 0.12 * lean;
        ttFigure(ctx, 250, 1830, 1.2, Object.assign({}, MH_H1, { outfit: 'hatter' }), fp, Lt, t); contactShadow(ctx, 260, 1832, 320, 0.45);
        // her: crouch (8.18-8.36), hop and half-turn in the air (8.36-8.636), land on the beat, settle, turn back, two hops left
        const B = 8.636, c1 = span(t, 8.18, 8.36), air = span(t, 8.36, B), set = span(t, B, B + 0.1);
        let x = 720, hop = 0, sq = 0, yaw = -0.45, arms = 0, fl = 0;
        if (t < 8.36) { sq = Math.sin(c1 * Math.PI * 0.5) * 0.9; yaw = -0.45; }
        else if (t < B) { hop = Math.sin(air * Math.PI) * 110; yaw = lerp(-0.45, 0.45, easeInOut(air, 2)); arms = Math.sin(air * Math.PI); fl = Math.sin(air * Math.PI) * (air < 0.5 ? 1 : 0.6); }
        else if (t < 8.78) { sq = Math.sin(set * Math.PI) * 0.8 * (t < B + 0.1 ? 1 : 0); yaw = lerp(0.45, -0.5, easeInOut(span(t, B + 0.05, 8.78), 2)); fl = -0.5 * Math.exp(-(t - B) / 0.1); }
        else { const k = t < 8.94 ? span(t, 8.78, 8.94) : span(t, 8.94, 9.09), n = t < 8.94 ? 0 : 1; hop = Math.sin(k * Math.PI) * 40; x = 720 - 70 * (n + easeInOut(k, 2)); yaw = -0.5; fl = 0.35 * Math.sin(k * Math.PI); arms = 0.3; }
        const ex = { yaw: yaw * 0.9 - 0.05, smile: 1, open: 0.35 + 0.35 * arms, squint: 0.2 + 0.6 * arms, cheek: 0.8, hairLag: -0.8 * (yaw - lerp(-0.45, 0.45, 0.5)) * (t > 8.36 && t < 8.8 ? 1 : 0.3) + 0.3 * Math.sin(t * 8), hatTilt: 0.04 * Math.sin(t * 9) * arms };
        const up = [-140 - 30 * arms, lerp(250, -10, arms)], up2 = [140 + 30 * arms, lerp(250, -10, arms)];
        const pose = { yaw, hop, sq, skirtV: fl, handN: yaw >= 0 ? up : up2, handF: yaw >= 0 ? up2 : up, footN: [30 + 10 * arms, hop > 2 ? 30 * arms : 0], footF: [-40, hop > 2 ? 20 : 0], ex };
        mhKidFigure(ctx, x, 1820, 0.76, pose, Lt, t);
        contactShadow(ctx, x, 1822, 160 * (1 - clamp(hop / 300)), 0.45 * (1 - clamp(hop / 260)));
    });
    bd2Light(ctx, '#a07858', [{ x: -60, y: 500, r: 1700, c: '#fff0d0', k: 0.8 }, { x: 660, y: 1100, r: 600, c: '#ffe8c8', k: 0.2 }]);
}, { post: { grade: 'rgba(130,80,30,0.22)', vig: 0.75 } });
// ---------------------------------------------------------------- B4 · the hug (9.091 – 10.909)
// V4 rebuilt as a face-to-face hug in a waist-up two-shot (him left, her right). She runs in reaching up for him
// (9.09 - 9.35); he bends down to her (head drops, roll and lean towards her, 9.12 - 9.5); her far arm goes up over his
// shoulder, the hand round the back of his neck; his near arm wraps round her back, the hand spreading between her
// shoulder blades, and pulls her in (9.35 - 9.7). Held: slow breathing on both (different rates), a gentle squeeze on
// each downbeat (his fingers press, she nestles), eyes closed; at 10.25 she opens her eyes and looks up, he looks down
// at her. Her plaits and the hat ribbons swing on with the run and settle.
shot(MH_B(6), MH_B(7), (ctx, lt, t) => {
    const run = easeOut(span(t, 9.091, 9.36), 2.4), bend = easeInOut(span(t, 9.12, 9.52), 2), reach = easeInOut(span(t, 9.1, 9.38), 2);
    const wrap = easeInOut(span(t, 9.33, 9.66), 2), pull = easeInOut(span(t, 9.5, 9.85), 2), look = smooth(span(t, 10.22, 10.5));
    const sq = MH_EV('down').filter(e => e > 9.6 && e < 11).reduce((a, e) => a + (t >= e ? Math.exp(-(t - e) / 0.32) * (1 - Math.exp(-(t - e) / 0.07)) : 0), 0);
    const cam = { x: 0, y: 0, z: 1.0 + 0.06 * easeInOut(clamp(lt / 1.8), 2), r: 0 };
    soft(ctx, 'b4bg', 7, c => mhDayShop(c, t, { x: -60, y: 40, z: 1.35, r: 0 }, {}));
    const SH = MH_SKIN.hatter, SG = MH_KID.skin, Lt = MH_LT_WARM;
    const brF = Math.sin(TAU * t / 3.1) , brG = Math.sin(TAU * t / 2.2 + 1);          // two breathing rates
    // him: the head comes down and leans to her; the torso follows (weight forward), the cheek comes to rest on her head
    const fs = 1.0, fx0 = 300 + 80 * bend + 5 * sq, fy0 = 430 + 230 * bend + 4 * brF + 3 * sq;
    const fe = Object.assign({}, TT_EX.content, { yaw: 0.32, pitch: 0.28 * bend - 0.12 * look, roll: 0.16 * bend + 0.03 * sq, smile: 0.4 + 0.3 * wrap,
        cheek: 0.5 + 0.3 * wrap, squint: 0.3 + 0.4 * wrap * (1 - look), blink: 0.92 * smooth(span(t, 9.6, 9.8)) * (1 - 0.7 * look), lookX: 0.6, lookY: 0.6,
        browUp: 0.25 + 0.25 * wrap, browIn: 0.15 + 0.2 * wrap, breath: 0.25 * brF });
    // her: runs in from the right reaching up; pulled in against his chest in near-profile, the face turned out to us
    const gs = 0.8, gx = lerp(1020, 700, run) - 60 * pull - 5 * sq, gy = lerp(930, 1010, pull) - 25 * reach * (1 - pull) + 3 * brG;
    const rl = (t - 9.36), swing = t > 9.36 ? Math.exp(-rl / 0.35) * Math.sin(rl * 11) : 0;
    const ge = { yaw: -0.5 + 0.12 * pull, roll: -0.06 * reach - 0.1 * pull - 0.035 * sq + 0.05 * look, pitch: -0.3 * reach * (1 - pull) + 0.12 * look, smile: 0.65 + 0.3 * pull,
        squint: 0.95 * pull * (1 - look), blink: 0, blinkSet: 1, cheek: 0.6 + 0.35 * pull, lookY: lerp(-0.55, -0.7, look), lookX: -0.6,
        hairLag: 0.9 * (1 - run) + 0.5 * swing + 0.05 * Math.sin(t * 3), hat: 1, hatTilt: 0.05 - 0.06 * pull + 0.05 * swing, open: 0.25 * reach * (1 - pull) + 0.1 * look, breath: 0.5 * brG };
    const ik = (a, b, l1, l2, wantX) => { const j1 = ttIk2(a[0], a[1], b[0], b[1], l1, l2, 1), j2 = ttIk2(a[0], a[1], b[0], b[1], l1, l2, -1); return (j1[0] - j2[0]) * wantX >= 0 ? 1 : -1; };
    layer(ctx, cam, 1, () => {
        ttFace(ctx, fx0, fy0, fs, MH_H1, fe, Lt, t, {});
        // his near arm: down from his shoulder over hers, the elbow out past her back, the forearm round her back,
        // the hand spread between her shoulder blades (it opens wide before, then closes on her)
        const shN = [fx0 + 290 * fs, fy0 + 350 * fs];
        const backH = [gx + 200 * gs + 6 * sq, gy + 235 * gs + 4 * brG], openH = [fx0 + 560, fy0 + 470];
        const hh = [lerp(openH[0], backH[0], wrap), lerp(openH[1], backH[1], wrap)];
        const el = mhLimb(ctx, shN, hh, 250, 235, ik(shN, hh, 250, 235, 1), 62, 52, 40, '#ece6d8', Lt);
        const ha = Math.atan2(hh[1] - el[1], hh[0] - el[0]);
        ctx.fillStyle = '#f4eee2'; ellipse(ctx, lerp(el[0], hh[0], 0.82), lerp(el[1], hh[1], 0.82), 44, 26, ha + Math.PI / 2); ctx.fill(); ctx.strokeStyle = col('#8a7a60', 0.5); ctx.lineWidth = 2; ctx.stroke();
        mhKidBust(ctx, gx, gy, gs, ge, Lt, t, { head: false });
        b5Hand(ctx, { x: hh[0], y: hh[1], ang: ha, s: 0.92, flip: true, skin: SH, curl: [0.22, 0.2, 0.24, 0.3].map(c => c + 0.2 * sq + 0.3 * (1 - wrap)), tcurl: 0.2, tang: 0.6, spread: 0.14 * wrap });
        // her near arm: reaching up to him, then the small hand grips the side of his waistcoat
        const shG = [gx - 30 * gs, gy + 280 * gs];
        const upH = [gx - 230, gy - 120], gripH = [gx - 165, gy + 190 + 2 * sq];
        const gh = [lerp(upH[0], gripH[0], wrap), lerp(upH[1], gripH[1], wrap)];
        const gel = mhLimb(ctx, shG, gh, 120, 112, ik(shG, gh, 120, 112, 1 - 2 * wrap), 34, 30, 22, MH_KID.dress, Lt);
        const ga = Math.atan2(gh[1] - gel[1], gh[0] - gel[0]);
        ctx.fillStyle = MH_KID.collar; ellipse(ctx, lerp(gel[0], gh[0], 0.78), lerp(gel[1], gh[1], 0.78), 26, 16, ga + Math.PI / 2); ctx.fill();
        b5Hand(ctx, { x: gh[0], y: gh[1], ang: ga, s: 0.6, flip: true, skin: SG, curl: [0.3, 0.3, 0.32, 0.36].map(c => lerp(c, 1.15 + 0.1 * sq, wrap)), tcurl: lerp(0.2, 0.7, wrap), tang: 0.35, spread: 0.12 * (1 - wrap) });
        // her head, the cheek on his chest, under his chin
        mhKidHead(ctx, gx, gy, gs, ge, Lt, t);
    });
    bd2Light(ctx, '#a07858', [{ x: -40, y: 600, r: 1700, c: '#fff0d0', k: 0.85 }, { x: 640, y: 900, r: 750, c: '#ffe8c8', k: 0.3 }]);
    ttMotes(ctx, t, 0, 200, 1080, 1300, 50, '#ffe8c0', 0.5, 16);
}, { post: { grade: 'rgba(130,80,30,0.22)', vig: 0.8 } });
// ---------------------------------------------------------------- B5 · the factory (10.909 – 12.727)
shot(MH_B(7), MH_B(8), (ctx, lt, t) => {
    const u = easeInOut(clamp(lt / 1.8), 2);
    const cam = { x: lerp(260, -40, u), y: lerp(-40, 20, u), z: lerp(1.0, 1.1, u), r: 0 };
    mhFactory(ctx, t, cam, {});
    const Lt = { x: -0.5, key: '#ffe0b0', amb: '#2a2026', rim: '#ffe8c8', rimK: 0.7, k: 1 };
    layer(ctx, cam, 0.55, () => { // a far row at the vats; a carrier crossing behind it
        { const x = -300 + ((t - 10.6) * 140) % 1700; mhCarrier(ctx, t, x, 880 + 420 * 0.33, 0.33, 77, 1, 0.8, Lt, 'cones'); }
        mhWorkRow2(ctx, t, 880, 0.32, [-300, -140, 30, 200, 360, 520, 700, 860, 1040, 1220], 11, Lt, { women: 0.45, tasks: ['stir', 'brush', 'inspect', 'shears', 'brush', 'crank', 'rest', 'brush', 'shears', 'inspect'] });
});
    layer(ctx, cam, 0.65, () => { mhVat(ctx, -200, 1180, 0.8, t, 3);
        // a man stirring the near vat with a long paddle, leaning into it on his own slow rhythm
        { const a = t * TAU / (BM.beat * 3.1), P = mhTownsperson(88, { worker: true, adult: true, sex: 'm' }); P.beard = 0.8; P.hairCol = '#9a948a';
          ttFigure(ctx, -40, 1240, 0.46, P, { dir: -1, turn: 0.45, lean: 0.2 + 0.06 * Math.sin(a), bend: 0.1, handN: [90 + 40 * Math.cos(a), 150 + 30 * Math.sin(a)], handF: [40 + 40 * Math.cos(a), 60 + 30 * Math.sin(a)], ex: Object.assign({}, TT_EX.work || {}, { lookY: 0.5, lookX: -0.2 }), headTurn: 0.4, tilt: 0.06 }, Lt, t);
          ctx.strokeStyle = '#6a4426'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-150 + 20 * Math.cos(a), 900 + 20 * Math.sin(a)); ctx.lineTo(-190 + 10 * Math.cos(a), 1150); ctx.stroke(); }
        { const x = 1300 - ((t - 10.6) * 190) % 1800; mhCarrier(ctx, t, x, 1060 + 420 * 0.46, 0.46, 31, -1, 1.1, Lt, 'pelts'); }   // behind the bench: it hides his legs
        mhWorkRow2(ctx, t, 1060, 0.44, [80, 280, 470, 660, 860, 1060], 3, Lt, { women: 0.5, tasks: ['inspect', 'shears', 'brush', 'rest', 'crank', 'brush'] }); mhVat(ctx, 1300, 1200, 0.9, t, 5); });
    layer(ctx, cam, 0.85, () => { mhWorkRow2(ctx, t, 1400, 0.58, [-360, -100, 160, 680, 940, 1200], 7, Lt, { women: 0.35, tasks: ['shears', 'brush', 'inspect', 'brush', 'stir', 'shears'] });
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
        b5Hand(ctx, { x: wx, y: wy, ang: a, s: hs, flip: false, skin: S, curl: [1.4, 1.5, 1.5, 1.4], tcurl: 0.65, tang: -0.2, spread: 0 });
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
