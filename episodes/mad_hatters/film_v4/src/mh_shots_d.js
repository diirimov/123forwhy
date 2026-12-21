// ============================================================================
// THE MAD HATTERS · the change (32.727 – 47.273 s)
//  E1 32.727 – 34.545 DROP 2. The workshop, greyer. He fights his trembling hands at the bench; his daughter comes
//                     with a cup of tea; on the clap (33.18) he snaps his head round at her; she stops.
//  E2 34.545 – 35.455 Insert: his shaking elbow knocks the hat off the bench; it tumbles to the floor and rolls.
//  E3 35.455 – 36.364 CU: the rage builds (brows down, nostrils, jaw), the fist rises into frame.
//  E4 36.364 – 37.273 SLAM (crash): the fist hits the table, the tools jump, dust.
//  E5 37.273 – 38.182 CU: she flinches, her fingers together over her mouth, eyes filling.
//  E6 38.182 – 40.000 CU: the anger drains out of him into regret; he looks at his hand, then at her; a tear.
//  F1 40.000 – 41.818 STREET (climax). He walks unsteadily down Main Street among the passers-by; he lurches on 40.9.
//  F2 41.818 – 42.727 CU: at a stall he tries to speak; the words stutter, his lips tremble.
//  F3 42.727 – 43.636 Two townspeople exchange a suspicious look.
//  F4 43.636 – 45.455 A man laughs and points; two women whisper behind their hands; he stands lost in the middle.
//  F5 45.455 – 47.273 The camera trucks past the neighbouring workshops: in every window a hatter trembles.
// ============================================================================
'use strict';
const MH_LT_GREY = { x: -0.6, key: '#f0dcc0', amb: '#2e2a2a', rim: '#e8e0d0', rimK: 0.7, k: 1 };
const mhStutter = (t, k) => k * clamp(0.5 + 0.5 * Math.sin(t * 38) * Math.sin(t * 7.3 + 1) + 0.25 * Math.sin(t * 61));
// ---------------------------------------------------------------- E1 · she brings him tea; he snaps (32.727 – 34.545)
shot(MH_B(19), MH_B(20), (ctx, lt, t) => {
    const snap = easeOut(span(t, 33.18, 33.3), 3), back = easeInOut(span(t, 33.9, 34.4), 2), come = easeOut(span(t, 32.73, 33.2), 2.2);
    const crash = Math.exp(-lt / 0.2), cam = { x: 0, y: 0, z: 1.06 - 0.04 * easeOut(clamp(lt / 0.4), 3) + 0.03 * snap, r: 0 };
    const sk = shake(t, 6 * crash, 3); cam.x += sk.x; cam.y += sk.y;
    soft(ctx, 'e1bg', 7, c => mhDayShop(c, t, { x: 60, y: 100, z: 1.35, r: 0 }, {}));
    ctx.save(); ctx.fillStyle = 'rgba(40,40,50,0.12)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    const S = MH_SKIN.hatterSick, tr = mhTremor(t, 0.8, 0.8, 21);
    layer(ctx, cam, 1, () => {
        // her, coming in from the right with a cup in both hands; she stops dead and steps back
        const gx = lerp(1180, 860, come) + 60 * back, gy = 1010 + 6 * Math.sin(t * 6) * (1 - snap);
        const ge = { yaw: -0.35, smile: 0.7 * (1 - snap), open: 0.3 * snap, browUp: 0.2 + 0.6 * snap, squint: 0, cheek: 0.5 * (1 - snap), lookX: -0.6, sad: 0.6 * snap, hat: 0, hairLag: 0.4 * (1 - come) };
        mhKidBust(ctx, gx, gy, 0.82, ge, MH_LT_GREY, t);
        const cx = gx - 70, cy = gy + 420 + 8 * snap; mhCup(ctx, cx, cy, { s: 0.9, lx: -0.5, rot: 0.04 * Math.sin(t * 9) * snap });
        if (come < 1) mhSteam(ctx, cx, cy - 40, t, 0.35, 5, 50, 160);
        for (const sd of [-1, 1]) b5Hand(ctx, { x: cx + sd * 75, y: cy + 20, ang: sd < 0 ? -0.3 : Math.PI + 0.3, s: 0.62, flip: sd > 0, skin: MH_KID.skin, curl: [0.7, 0.75, 0.8, 0.85], tcurl: 0.3, tang: 0.3, spread: 0.02 });
        // him at the bench, his hands fighting the brim; the head snaps round at her
        const ex = Object.assign({}, TT_EX.strainH, { yaw: lerp(-0.15, 0.4, snap), lookX: lerp(-0.2, 0.75, snap), lookY: lerp(0.6, 0.15, snap), jaw: 0.28 * snap * (1 - back * 0.7), browDown: 0.6 + 0.3 * snap - 0.4 * back, browIn: 0.9, browUp: 0.35 * back, flush: 0.3 * snap, sweat: 0.4, smile: 0, frown: 0.5 + 0.2 * snap, press: 0.75 * (1 - snap) + 0.5 * back, squint: 0.3 + 0.25 * snap * (1 - back), clench: 0.6 * (1 - snap), flare: 0.3 + 0.5 * snap });
        ttFace(ctx, 380, 760, 1.15, MH_H3, ex, MH_LT_GREY, t);
        ctx.fillStyle = lg(ctx, 0, 1460, 0, 1920, [[0, '#7a5434'], [0.08, '#4a3020'], [1, '#1a100a']]); ctx.fillRect(-200, 1460, 1500, 600);
        ctx.save(); ctx.translate(385, 1560); mhHatSide(ctx, 'top', 1.1, '#3a3038', -0.5); ctx.restore();
        // his arms, not mirrored: the near (right) hand grips the brim, its elbow out to the side; the far hand holds the
        // crown lower down, its elbow tucked in; both hands shake, the near one jerks off the brim on the snap
        const arms = [[[175, 1130], [250 + tr.wristY * 2, 1600 + tr.wristY * 2], -1, 0.55], [[590, 1140], [520 + tr.wristY * 3 + 40 * snap * (1 - back), 1555 + tr.wristY * 2 - 70 * snap * (1 - back)], 1, 0]];
        for (const [sh, w, sd, tuck] of arms) {
            const j1 = ttIk2(sh[0], sh[1], w[0], w[1], 250, 250, 1), j2 = ttIk2(sh[0], sh[1], w[0], w[1], 250, 250, -1), bend = (j1[0] - j2[0]) * sd > 0 ? 1 : -1;
            const el = mhLimb(ctx, sh, w, 250, 250, bend, 64, 56, 44, '#e8e0d0', MH_LT_GREY);
            mhSeg(ctx, [lerp(el[0], w[0], 0.2), lerp(el[1], w[1], 0.2)], w, 40, 32, S.base, MH_LT_GREY);
            const ca = Math.atan2(w[1] - el[1], w[0] - el[0]); ctx.fillStyle = '#ece4d4'; ellipse(ctx, lerp(el[0], w[0], 0.18), lerp(el[1], w[1], 0.18), 50, 28, ca + Math.PI / 2); ctx.fill();
            b5Hand(ctx, { x: w[0], y: w[1], ang: ca + tr.wrist * 2, s: 1.25, flip: sd > 0, skin: S, curl: [1.1, 1.15, 1.2, 1.1].map((c, i) => c - 0.4 * tuck + tr.fingers[i] * 2.5), tcurl: 0.5, tang: 0, spread: 0.04 * sd }); }
    });
    bd2Light(ctx, '#8a7670', [{ x: 0, y: 400, r: 1500, c: '#f0e0c8', k: 0.6 }]);
}, { post: { grade: 'rgba(70,70,80,0.2)', vig: 0.9 } });
// ---------------------------------------------------------------- E2 · the hat falls (34.545 – 35.455)
shot(MH_B(20), MH_B(20) + MH_BAR / 2, (ctx, lt, t) => {
    const knock = 34.78, f = clamp((t - knock) / 0.45), tr = mhTremor(t, 0.9, 0.9, 23), S = MH_SKIN.hatterSick;
    const cam = { x: 0, y: 40 * f, z: 1.05, r: 0 };
    soft(ctx, 'e2bg', 8, c => mhDayShop(c, t, { x: -300, y: 500, z: 1.6, r: 0 }, {}));
    layer(ctx, cam, 1, () => {
        // the bench edge, the hat on the block slides off as his elbow jerks into it
        ctx.fillStyle = lg(ctx, 0, 1000, 0, 1140, [[0, '#8a5e3a'], [1, '#4a3020']]); ctx.fillRect(-200, 1000, 900, 140); ctx.fillStyle = '#2a1a10'; ctx.fillRect(-200, 1140, 900, 30);
        ctx.fillStyle = lg(ctx, 0, 1170, 0, 1920, [[0, '#1a100a'], [1, '#0a0604']]); ctx.fillRect(-200, 1170, 1500, 800); mhFloorboards(ctx, -200, 1700, 1500, 300, '#3a2414', 540);
        const hx = lerp(500, 720, easeIn(f, 1.5)) + 260 * f * f * 0, hy = lerp(990, 1760, f * f), rot = 2.4 * easeIn(f, 1.3);
        const roll = clamp((t - knock - 0.45) / 0.45);
        ctx.save(); ctx.translate(hx + 160 * roll, hy - 30 * Math.sin(roll * Math.PI) * 0.4); ctx.rotate(rot + roll * 2.2); mhHatSide(ctx, 'top', 1.4, '#2a2228', -0.5); ctx.restore();
        // his forearm and elbow jerk in from the left
        const jerk = Math.exp(-Math.max(0, t - knock) / 0.12) * (t > knock - 0.05 ? 1 : 0), ex = 230 + 120 * jerk + tr.wristY * 4, ey = 900 + tr.wristY * 3;
        MH_ARM(ctx, ex, ey, -0.25 + tr.wrist, 340, S, 800);
        b5Hand(ctx, { x: ex, y: ey, ang: -0.25 + tr.wrist * 2, s: 1.5, flip: false, skin: S, curl: [0.9, 0.95, 1.0, 0.9].map((c, i) => c + tr.fingers[i] * 2.5), tcurl: 0.4, tang: 0.2, spread: 0.05 });
        if (roll > 0 && roll < 1) ttMotes(ctx, t, 500, 1600, 600, 200, 20, '#d8c8a8', 0.5 * (1 - roll), 7);
    });
    bd2Light(ctx, '#8a7670', [{ x: 300, y: 600, r: 1400, c: '#f0e0c8', k: 0.6 }]);
}, { post: { grade: 'rgba(70,70,80,0.2)', vig: 0.95 } });
// ---------------------------------------------------------------- E3 · the rage builds (35.455 – 36.364)
shot(MH_B(20) + MH_BAR / 2, MH_B(21), (ctx, lt, t) => {
    const u = clamp(lt / 0.909), rise = easeIn(span(t, 35.95, 36.36), 2), tr = mhTremor(t, 1, 0.6 + 0.4 * u, 25), S = MH_SKIN.hatterSick;
    const cam = { x: 0, y: -20 * u, z: 1.05 + 0.16 * easeIn(u, 2), r: 0.01 * u };
    soft(ctx, 'e3bg', 8, c => mhDayShop(c, t, { x: 200, y: 100, z: 1.5, r: 0 }, {}));
    ctx.save(); ctx.fillStyle = `rgba(60,10,10,${0.2 * u})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    layer(ctx, cam, 1, () => {
        const ex = Object.assign({}, TT_EX.strainH, { yaw: 0.12, browDown: 0.6 + 0.4 * u, browIn: 1, flare: 0.5 + 0.5 * u, nostril: 0.6 * u, clench: 0.5 + 0.5 * u, press: 0.8, flush: 0.2 + 0.45 * u, lookX: 0.4, lookY: 0.3, open: 1.05 - 0.15 * u, breath: 0.5 * Math.max(0, Math.sin(t * 9)), sweat: 0.6, veins: 0.4 * u });
        ttFace(ctx, 540, 800, 1.4, MH_H3, ex, MH_LT_GREY, t);
        // the fist rises into frame
        const fx = 900 + tr.wristY * 3, fy = lerp(2200, 1640, easeOut(span(t, 35.6, 35.95), 2)) - 120 * rise;
        MH_ARM(ctx, fx, fy, -1.35 + tr.wrist, 360, S, 900);
        b5Hand(ctx, { x: fx, y: fy, ang: -1.35 + tr.wrist * 2, s: 1.6, flip: true, skin: S, curl: [1.4, 1.5, 1.5, 1.4].map((c, i) => c + tr.fingers[i]), tcurl: 0.7, tang: -0.2, spread: 0 });
    });
    bd2Light(ctx, '#7a6460', [{ x: 0, y: 500, r: 1400, c: '#f0d8c0', k: 0.55 }, { x: 1000, y: 1500, r: 900, c: '#ff6a40', k: 0.2 * u }]);
}, { post: { grade: 'rgba(90,40,40,0.22)', vig: 1.0 } });
// ---------------------------------------------------------------- E4 · SLAM (36.364 – 37.273)
shot(MH_B(21), MH_B(21) + MH_BAR / 2, (ctx, lt, t) => {
    const hit = 36.38, d = t - hit, imp = d > 0 ? Math.exp(-d / 0.1) : 0, down = t < hit ? easeIn(clamp((t - 36.364) / 0.016), 2) : 1, S = MH_SKIN.hatterSick, tr = mhTremor(t, 1, 0.8, 27);
    const sk = shake(t, 26 * imp, 9), cam = { x: sk.x, y: sk.y, z: 1.0 + 0.04 * imp, r: 0.01 * imp };
    soft(ctx, 'e4bg', 8, c => mhDayShop(c, t, { x: -200, y: 700, z: 1.6, r: 0 }, {}));
    layer(ctx, cam, 1, () => {
        ctx.fillStyle = lg(ctx, 0, 960, 0, 1920, [[0, '#8a5e3a'], [0.1, '#6a4428'], [1, '#2a180c']]); ctx.fillRect(-200, 960, 1500, 1000); ttGrime(ctx, -200, 960, 1500, 900, 0.35, 8);
        // the tools jump on the impact and settle
        const jump = (k, x, y) => { const h = d > 0 ? Math.abs(Math.sin(d * 18 + k)) * Math.exp(-d / (0.12 + k * 0.02)) * (60 + k * 20) : 0; return [x, y - h]; };
        { const p = jump(1, 840, 1180); mhShears(ctx, p[0], p[1], 1.1, 0.4 + (d > 0 ? Math.sin(d * 20) * 0.3 * Math.exp(-d / 0.15) : 0), 0.15); }
        for (const [k, x, c] of [[2, 230, '#c8202c'], [3, 330, '#2a4a8a'], [4, 1000, '#d8b040']]) { const p = jump(k, x, k === 3 ? 1130 : 1160); ctx.fillStyle = shade(c, 0.3); ctx.fillRect(p[0] - 40, p[1] - 70, 80, 70); ctx.fillStyle = c; ellipse(ctx, p[0], p[1] - 70, 40, 14); ctx.fill(); ctx.fillStyle = '#d8c8a0'; ellipse(ctx, p[0], p[1] - 70, 12, 5); ctx.fill(); }
        if (d > 0) ttMotes(ctx, t, 300, 900, 500, 300, 40, '#e8d8b8', 0.7 * Math.exp(-d / 0.4), 11);
        // the fist on the table, the arm down from the top
        const fx = 560 + tr.wristY * (1 - imp), fy = lerp(480, 1060, down) + 8 * imp;
        MH_ARM(ctx, fx, fy, 1.32 + tr.wrist * 0.5, 380, S, 900);
        b5Hand(ctx, { x: fx, y: fy, ang: 1.32 + tr.wrist, s: 1.9, flip: false, skin: S, curl: [1.45, 1.5, 1.5, 1.45], tcurl: 0.7, tang: -0.2, spread: 0 });
    });
    if (d > 0) flash(ctx, 0.5 * Math.exp(-d / 0.06), '255,220,200');
    bd2Light(ctx, '#7a6460', [{ x: 540, y: 900, r: 1300, c: '#f0d8c0', k: 0.6 }]);
}, { post: { grade: 'rgba(90,40,40,0.2)', vig: 1.0 } });
// ---------------------------------------------------------------- E5 · she flinches (37.273 – 38.182)
shot(MH_B(21) + MH_BAR / 2, MH_B(22), (ctx, lt, t) => {
    const fl = Math.exp(-lt / 0.25), hands = easeOut(span(t, 37.3, 37.5), 2.5), well = smooth(span(t, 37.5, 38.1));
    const cam = { x: 0, y: 0, z: 1.12 + 0.05 * clamp(lt / 0.9), r: 0 };
    soft(ctx, 'e5bg', 8, c => mhDayShop(c, t, { x: 400, y: 200, z: 1.5, r: 0 }, {}));
    layer(ctx, cam, 1, () => {
        const ge = { yaw: -0.15, open: 1.2, browUp: 1, squint: 0, smile: 0, sad: 0.8, tear: 0.8 * well, lookX: -0.45, lookY: 0.1, hat: 0, hairLag: 0.5 * fl, roll: 0.06 * fl };
        mhKidBust(ctx, 540 + 20 * fl, 760 - 30 * fl, 1.25, ge, MH_LT_GREY, t, { head: true });
        // both hands come up over her mouth, fingers together; forearms in her green sleeves from the elbows
        const by = (1 - hands) * 520, sx = 20 * fl;
        const hands2 = [[-1, 452 + sx, 1062 + by, -1.1, 300 + sx, 1430 + by * 0.6], [1, 622 + sx, 1074 + by, Math.PI + 1.1, 760 + sx, 1440 + by * 0.6]];
        for (const [sd, wx, wy, a, ex2, ey2] of hands2) { b5Sleeve(ctx, ex2, ey2, wx - Math.cos(a) * 30, wy - Math.sin(a) * 30, 62, 44, '#3e5a40', '#e8e0d0', 1);
            b5Hand(ctx, { x: wx, y: wy, ang: a, s: 1.0, flip: sd > 0, skin: MH_KID.skin, curl: [0.18, 0.15, 0.14, 0.12], tcurl: 0.35, tang: 0.4, spread: 0 }); }
    });
    bd2Light(ctx, '#8a7670', [{ x: 100, y: 400, r: 1400, c: '#f0e0c8', k: 0.6 }]);
}, { post: { grade: 'rgba(70,70,90,0.2)', vig: 0.95 } });
// ---------------------------------------------------------------- E6 · regret (38.182 – 40.0)
shot(MH_B(22), MH_B(23), (ctx, lt, t) => {
    const u = clamp(lt / 1.818), melt = easeInOut(span(t, 38.2, 38.9), 2), hand = easeInOut(span(t, 38.6, 39.1), 2), toHer = easeInOut(span(t, 39.25, 39.7), 2), tr = mhTremor(t, 0.9, 0.7, 29), S = MH_SKIN.hatterSick;
    const cam = { x: 0, y: 0, z: 1.08 + 0.1 * u, r: 0 };
    soft(ctx, 'e6bg', 8, c => mhDayShop(c, t, { x: 100, y: 100, z: 1.5, r: 0 }, {}));
    layer(ctx, cam, 1, () => {
        const ex = ttMix(Object.assign({}, TT_EX.strainH, { flush: 0.4 }), Object.assign({}, TT_EX.grief, { stream: 0.3 * toHer }), melt);
        Object.assign(ex, { yaw: lerp(0.1, -0.05, hand) + 0.3 * toHer, lookX: lerp(0.3, -0.35, hand) + 0.9 * toHer, lookY: lerp(0.2, 0.55, hand) - 0.45 * toHer, tear: 0.4 + 0.5 * toHer, sweat: 0.5,
            smile: 0, frown: lerp(0.55, 0.3, toHer), press: lerp(0.5, 0.1, toHer), jaw: 0.07 * toHer, browUp: lerp(ex.browUp ?? 0.5, 0.8, toHer), browDown: 0, squint: 0.25 * (1 - toHer), clench: 0, open: lerp(1, 1.12, toHer), blink: 0, wide: 0.15 * toHer });
        ttFace(ctx, 560, 800, 1.35, MH_H3, ex, MH_LT_GREY, t);
        // his own hand, raised from his side to look at it (the fist that hit the table), opening and trembling;
        // as he turns to her it sinks, palm open towards her
        const sh = [260, 1290], hx = lerp(210, 300, hand) - 30 * toHer + tr.wristY * 3, hy = lerp(1900, 1180, hand) + 320 * toHer + tr.wristY * 2;
        const el = mhLimb(ctx, sh, [hx, hy], 250, 240, 'low', 64, 54, 40, '#e8e0d0', MH_LT_GREY);
        mhSeg(ctx, [lerp(el[0], hx, 0.2), lerp(el[1], hy, 0.2)], [hx, hy], 38, 30, S.base, MH_LT_GREY);
        const ang = Math.atan2(hy - el[1], hx - el[0]) + tr.wrist * 2;
        ctx.fillStyle = '#ece4d4'; ellipse(ctx, lerp(el[0], hx, 0.18), lerp(el[1], hy, 0.18), 48, 26, ang + Math.PI / 2); ctx.fill();
        b5Hand(ctx, { x: hx, y: hy, ang, s: 1.45, flip: true, skin: S, curl: [0.55, 0.5, 0.45, 0.4].map((c, i) => lerp(c + 0.6, c, hand) + tr.fingers[i] * 2.5), tcurl: 0.25, tang: 0.5, spread: 0.1 + 0.1 * toHer });
    });
    // she is there, in the soft foreground on the right, still frightened: the reason he softens
    const her = smooth(span(t, 39.1, 39.5));
    if (her > 0.01) layer(ctx, { x: cam.x * 1.3, y: cam.y, z: cam.z, r: 0 }, 1.3, () => soft(ctx, 'e6her', 5, c => { c.save(); c.globalAlpha = her;
        mhKidBust(c, lerp(1260, 1060, her), 980, 1.25, { yaw: -0.45, open: 0.12, browUp: 0.9, sad: 0.8, smile: 0, lookX: -0.6, lookY: -0.2, hat: 0, hairLag: 0.1 }, MH_LT_GREY, t); c.restore(); }));
    bd2Light(ctx, '#8a7670', [{ x: 0, y: 500, r: 1400, c: '#f0e0c8', k: 0.55 }]);
}, { post: { grade: 'rgba(70,70,90,0.22)', vig: 0.95 } });
// ---------------------------------------------------------------- F1 · the unsteady walk (40.0 – 41.818)
shot(MH_B(23), MH_B(24), (ctx, lt, t) => {
    const cam = { x: 120 * clamp(lt / 1.8), y: 0, z: 1.0 + 0.04 * clamp(lt / 1.8), r: 0 }, Lt = { x: -0.7, key: '#f0d8b8', amb: '#3a3034', rim: '#ffe0c0', rimK: 0.7, k: 1 };
    mhStreet(ctx, t, cam, {});
    ctx.save(); ctx.fillStyle = 'rgba(60,60,70,0.1)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    layer(ctx, cam, 1, () => {
        // passers-by behind him, both ways
        for (const [sd, x0, dir, sp, y, s] of [[61, -100, 1, 0.9, 1560, 0.5], [62, 1250, -1, 1.0, 1575, 0.52], [63, 300, -1, 0.85, 1590, 0.55], [64, 900, 1, 0.95, 1555, 0.48]]) {
            const P = mhTownsperson(sd, { adult: true }), x = x0 + dir * ttWalkDist(lt + sd, { cad: sp }) * s - dir * ttWalkDist(sd, { cad: sp }) * s;
            ttFigure(ctx, x, y, s, P, ttWalkPose(lt + sd, { dir, cad: sp, turn: 0.35, ex: { lookX: (sd % 2 ? 0.5 : -0.5) } }), Lt, t + sd); contactShadow(ctx, x, y + 2, 90 * s, 0.3); }
        // him: a lurching walk, arms out for balance, a stumble on the beat at 40.91
        const st = 40.91, stumble = t > st ? Math.exp(-(t - st) / 0.3) * Math.sin((t - st) * 9) : 0;
        const x = 60 + ttWalkDist(lt, { cad: 0.75 }) * 0.95, pose = ttWalkPose(lt, { dir: 1, cad: 0.75, turn: 0.45, limp: 0.4, handN: [140 + 40 * Math.sin(t * 2.3), 160], handF: [-60, 200 + 30 * Math.sin(t * 3)],
            ex: Object.assign({}, TT_EX.unease, { yaw: 0.3, lookX: 0.4 + 0.3 * Math.sin(t * 1.7), browIn: 0.8, sweat: 0.5 }) });
        pose.lean = 0.06 + 0.1 * Math.sin(t * 2.6) + 0.25 * stumble; pose.tilt = 0.08 * Math.sin(t * 1.9) - 0.1 * stumble; pose.hx = (pose.hx || 0) + 30 * Math.sin(t * 2.6);
        ttFigure(ctx, x, 1880, 0.95, Object.assign({}, MH_H3, { outfit: 'hatter', topHat: true, colors: Object.assign({}, MH_HATTER_COL, { apron: null, noApron: true }) }), pose, Lt, t); contactShadow(ctx, x, 1882, 190, 0.4);
    });
    bd2Light(ctx, '#a08e88', [{ x: 0, y: 500, r: 1800, c: '#ffe8c8', k: 0.55 }]);
}, { post: { grade: 'rgba(80,80,90,0.18)', vig: 0.9 } });
// ---------------------------------------------------------------- F2 · the words won't come (41.818 – 42.727)
shot(MH_B(24), MH_B(24) + MH_BAR / 2, (ctx, lt, t) => {
    const cam = { x: 0, y: 0, z: 1.1 + 0.05 * clamp(lt / 0.9), r: 0 };
    soft(ctx, 'f2bg', 8, c => mhStreet(c, t, { x: 300, y: 300, z: 1.5, r: 0 }, {}));
    layer(ctx, cam, 1, () => {
        const st = mhStutter(t, 1), ex = Object.assign({}, TT_EX.unease, { yaw: 0.32, lookX: 0.55, lookY: 0.1, jaw: 0.04 + 0.14 * st, press: 0.3 * (1 - st), browIn: 0.9, browUp: 0.55, sweat: 0.6, flare: 0.3, lip: 0.3 + 0.4 * st });
        ttFace(ctx, 480, 820, 1.4, Object.assign({}, MH_H3, { topHat: true }), ex, MH_LT_GREY, t);
    });
    bd2Light(ctx, '#94827c', [{ x: 1000, y: 400, r: 1500, c: '#ffe8c8', k: 0.55 }]);
}, { post: { grade: 'rgba(80,80,90,0.2)', vig: 0.95 } });
// ---------------------------------------------------------------- F3 · suspicious looks (42.727 – 43.636)
shot(MH_B(24) + MH_BAR / 2, MH_B(25), (ctx, lt, t) => {
    const look = easeInOut(span(t, 42.85, 43.15), 2), cam = { x: 0, y: 0, z: 1.05 + 0.04 * clamp(lt / 0.9), r: 0 };
    soft(ctx, 'f3bg', 8, c => mhStreet(c, t, { x: -300, y: 300, z: 1.5, r: 0 }, {}));
    layer(ctx, cam, 1, () => {
        const A = mhTownsperson(81, { adult: true, sex: 'f' }), B = mhTownsperson(84, { adult: true, sex: 'm' });
        ttFace(ctx, 300, 860, 1.05, A, Object.assign({}, TT_EX.grave, { yaw: lerp(-0.3, 0.3, look), lookX: lerp(-0.6, 0.7, look), browUp: 0.3, browIn: 0.4, press: 0.5 }), MH_LT_GREY, t);
        ttFace(ctx, 800, 820, 1.1, B, Object.assign({}, TT_EX.grave, { yaw: lerp(-0.1, -0.35, look), lookX: lerp(-0.6, -0.7, look), browDown: 0.4, press: 0.4, smile: 0.15 * look }), MH_LT_GREY, t);
    });
    bd2Light(ctx, '#94827c', [{ x: 0, y: 400, r: 1500, c: '#ffe8c8', k: 0.55 }]);
}, { post: { grade: 'rgba(80,80,90,0.2)', vig: 0.95 } });
// ---------------------------------------------------------------- F4 · laughter and whispers (43.636 – 45.455)
shot(MH_B(25), MH_B(26), (ctx, lt, t) => {
    const u = clamp(lt / 1.818), cam = { x: -60 * u, y: 0, z: 1.0 + 0.05 * u, r: 0 }, Lt = { x: -0.7, key: '#f0d8b8', amb: '#3a3034', rim: '#ffe0c0', rimK: 0.7, k: 1 };
    const laughs = mhPulse('clap', t, 43.6, 45.5, 0.2);
    soft(ctx, 'f4bg', 3, c => mhStreet(c, t, cam, {}));
    ctx.save(); ctx.fillStyle = 'rgba(60,60,70,0.1)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    layer(ctx, cam, 1, () => {
        // two women whispering behind their hands, glancing at him
        for (const [sd, x, dir] of [[91, 120, 1], [93, 300, -1]]) { const P = mhTownsperson(sd, { adult: true, sex: 'f' }), g = 0.5 + 0.5 * Math.sin(t * 2 + sd);
            ttFigure(ctx, x, 1640, 0.7, P, ttIdlePose(t + sd, { seed: sd, dir, turn: 0.6, handN: dir > 0 ? [150, -40] : [110, -40], ex: Object.assign({}, TT_EX.grave, { yaw: 0.4 * dir, lookX: 0.8 * g * (dir > 0 ? 1 : 1), smile: 0.2, press: 0.3 }) }), Lt, t + sd); contactShadow(ctx, x, 1642, 110, 0.35); }
        // the man laughing and pointing (on the claps the laugh shakes him)
        { const P = mhTownsperson(95, { adult: true, sex: 'm' }), x = 760; const pose = ttIdlePose(t, { seed: 95, dir: -1, turn: 0.4, handN: [260, -20], handF: [40, 220], ex: Object.assign({}, TT_EX.laugh, { yaw: -0.3, jaw: 0.25 + 0.15 * laughs, lookX: -0.6 }) });
          pose.lean = -0.06 - 0.05 * laughs; pose.hy = (pose.hy || 0) + 10 * laughs; ttFigure(ctx, x, 1660, 0.72, P, pose, Lt, t + 95); contactShadow(ctx, x, 1662, 120, 0.35); }
        // him, foreground left, his back half to us, turning his head, lost
        { const x = 900 + 0 * u, pose = ttIdlePose(t, { seed: 5, dir: -1, turn: 0.9, handN: [60, 240], handF: [-40, 240], tremor: 0.6, ex: Object.assign({}, TT_EX.unease, { yaw: -0.5 + 0.2 * Math.sin(t * 1.5), lookX: -0.6, browIn: 0.9, browUp: 0.6 }) });
          ttFigure(ctx, x, 1920, 0.92, Object.assign({}, MH_H3, { outfit: 'hatter', topHat: true, colors: Object.assign({}, MH_HATTER_COL, { apron: null, noApron: true }) }), pose, Lt, t); }
    });
    bd2Light(ctx, '#a08e88', [{ x: 0, y: 500, r: 1800, c: '#ffe8c8', k: 0.55 }]);
}, { post: { grade: 'rgba(80,80,90,0.2)', vig: 0.9 } });
// ---------------------------------------------------------------- F5 · the other hatters (45.455 – 47.273)
shot(MH_B(26), MH_B(27), (ctx, lt, t) => {
    const u = lt / 1.818, cam = { x: -260 + 620 * u, y: 0, z: 1.0, r: 0 }, Lt = { x: -0.5, key: '#ffc880', amb: '#2a2030', rim: '#ffd8a0', rimK: 0.8, k: 1 };
    layer(ctx, cam, 1, () => {
        mhBrick(ctx, -600, -200, 2400, 2400);
        for (let i = 0; i < 4; i++) {
            const wx = -320 + i * 520, wy = 520, ww = 420, wh = 760;
            ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
            ctx.fillStyle = rg(ctx, wx + ww / 2, wy + wh * 0.6, 20, 500, [[0, '#8a5a30'], [1, '#2a180c']]); ctx.fillRect(wx, wy, ww, wh);
            mhHatShelf(ctx, wx - 40, wy + 150, ww + 80, 0.6, 30 + i, -0.4);
            const P = Object.assign(mhTownsperson(120 + i * 7, { adult: true, worker: true, sex: 'm' }), { skin: MH_SKIN.hatterSick, topHat: false, bowler: false });
            const tr = mhTremor(t, 0.9, 0.8, 40 + i), ex = Object.assign({}, TT_EX.work, { yaw: (i % 2 ? -0.25 : 0.25), lookY: 0.6, browIn: 0.8, sweat: 0.5, jaw: 0.03 + 0.04 * Math.abs(Math.sin(t * 11 + i)) });
            ttFace(ctx, wx + ww / 2 + tr.wristY, wy + 380, 0.75, P, ex, Lt, t + i);
            ctx.fillStyle = '#4a3020'; ctx.fillRect(wx, wy + 640, ww, 130);
            const hx = wx + ww / 2 + 60 + tr.wristY * 3, hy = wy + 650; b5Hand(ctx, { x: hx, y: hy, ang: -1.2 + tr.wrist * 2, s: 0.8, flip: i % 2 === 1, skin: MH_SKIN.hatterSick, curl: [0.8, 0.8, 0.8, 0.7].map((c, k) => c + tr.fingers[k] * 2.5), tcurl: 0.4, tang: 0.2, spread: 0.05 });
            ctx.restore();
            ctx.strokeStyle = '#1a100a'; ctx.lineWidth = 26; ctx.strokeRect(wx, wy, ww, wh); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh * 0.42); ctx.lineTo(wx + ww, wy + wh * 0.42); ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.moveTo(wx + 14, wy + 14); ctx.lineTo(wx + ww * 0.4, wy + 14); ctx.lineTo(wx + 14, wy + wh * 0.3); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#3a2a20'; ctx.fillRect(wx - 30, wy + wh, ww + 60, 40);
            // a painted sign above each window
            ctx.fillStyle = '#2a1a12'; ctx.fillRect(wx, wy - 150, ww, 90); ctx.fillStyle = '#d8b060'; ctx.font = '700 40px Cinzel'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(['HATTER', 'HATS & CAPS', 'FELT WORKS', 'HATTER'][i], wx + ww / 2, wy - 105);
        }
        ctx.fillStyle = lg(ctx, 0, 1360, 0, 1920, [[0, '#4a4440'], [1, '#2a2622']]); ctx.fillRect(-600, 1360, 2400, 600);
        // flagstones, a kerb and cobbles, with the warm spill of each window on the wet pavement
        ctx.strokeStyle = 'rgba(20,14,10,0.55)'; ctx.lineWidth = 4;
        for (let r = 0; r < 4; r++) { const y0 = 1360 + r * 70; ctx.beginPath(); ctx.moveTo(-600, y0); ctx.lineTo(1800, y0); ctx.stroke(); for (let k = 0; k < 18; k++) { const x0 = -600 + k * 150 + (r % 2) * 75; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + 70); ctx.stroke(); } }
        ctx.fillStyle = '#5a524a'; ctx.fillRect(-600, 1640, 2400, 26); ctx.fillStyle = '#1e1a16'; ctx.fillRect(-600, 1666, 2400, 14);
        { const r = rngFrom(77); for (let row = 0; row < 6; row++) for (let k = 0; k < 40; k++) { const cx = -600 + k * 62 + (row % 2) * 31 + r() * 6, cy = 1700 + row * 40 + r() * 4;
            ctx.fillStyle = col(mix('#3a3632', '#5a544c', r()), 1); ellipse(ctx, cx, cy, 27, 15, 0); ctx.fill(); ctx.fillStyle = 'rgba(255,220,170,0.08)'; ellipse(ctx, cx - 4, cy - 5, 14, 5, 0); ctx.fill(); } }
        for (let i = 0; i < 4; i++) { const wx = -320 + i * 520; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, 1320, 0, 1900, [[0, 'rgba(255,190,110,0.32)'], [1, 'rgba(255,190,110,0)']]);
            ctx.beginPath(); ctx.moveTo(wx, 1320); ctx.lineTo(wx + 420, 1320); ctx.lineTo(wx + 560, 1900); ctx.lineTo(wx - 140, 1900); ctx.closePath(); ctx.fill(); ctx.restore(); }
    });
    // a gas lamp sliding past in the foreground (parallax)
    layer(ctx, cam, 1.5, () => { const lx = 1180; ctx.fillStyle = '#16100c'; ctx.fillRect(lx - 16, 600, 32, 1400); ctx.fillRect(lx - 40, 1840, 80, 80);
        ctx.fillRect(lx - 50, 470, 100, 20); ctx.beginPath(); ctx.moveTo(lx - 44, 490); ctx.lineTo(lx + 44, 490); ctx.lineTo(lx + 30, 600); ctx.lineTo(lx - 30, 600); ctx.closePath(); ctx.fillStyle = '#ffd890'; ctx.fill(); ctx.strokeStyle = '#16100c'; ctx.lineWidth = 8; ctx.stroke();
        glow(ctx, lx, 545, 220, '#ffc870', 0.45); });
    bd2Light(ctx, '#6a5e70', [{ x: 540, y: 900, r: 1500, c: '#ffd8a0', k: 0.5 }]);
}, { post: { grade: 'rgba(60,60,80,0.22)', vig: 0.95 } });
