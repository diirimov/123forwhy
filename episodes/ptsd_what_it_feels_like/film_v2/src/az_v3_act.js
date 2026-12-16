// ============================================================================
// ALZHEIMER'S V3 · the acting pass (29.5 - 41.8): same frames and cuts, but bodies that breathe and hands that mean it.
//   F6b  she remembers him: the in-breath of recognition, the eyes widen, then her fingertips rise to her lips (the
//        wedding ring catches the light) while the smile comes; a long, warm exhale
//   F6d  polite blankness: an even, shallow breath; her head turns to the woman beside her, the eyes don't quite land
//   F7   "Mom?": she leans in, breathes in before she speaks, her hand reaches across to her mother's; no answer comes:
//        the smile ebbs, the brows knit, the eyes fill, the breath is held
//   F8   "Who are you?": her mother, kind and still; at the edge of the frame the daughter's shoulder catches on a breath
//   F9a  the words land: three small catches of breath, her hand goes to her mouth, the lips tremble behind it; then she
//        lowers it and finds a small smile for her mother, a tear running
// ============================================================================
'use strict';
function az3Replace(nm, a, b, fn, post) { const i = SHOTS.findIndex(z => z.name === nm); const p = post ?? (i >= 0 ? SHOTS[i].post : {}); if (i >= 0) SHOTS.splice(i, 1); shot(a, b, fn, { post: p, name: nm }); }
const az3Bump = (x, a, b) => x <= a || x >= b ? 0 : Math.sin(Math.PI * (x - a) / (b - a));
// a hand placed by a fingertip (index) at (tx, ty) on screen
function az3HandAt(o, tx, ty, f = 1) { const tip = azhTip(Object.assign({}, o, { x: 0, y: 0, rot: 0, s: 1 }), f), c = Math.cos(o.rot), s = Math.sin(o.rot); return Object.assign({}, o, { x: tx - (c * tip[0] - s * tip[1]) * o.s, y: ty - (s * tip[0] + c * tip[1]) * o.s }); }

// ---------------------------------------------------------------- F6b · she remembers him
const AZ3_F6B = [[0, { smile: 0.1, cheek: 0.08, browUp: 0.26, open: 0.9, lookX: 0.05, lookY: 0.6, yaw: 0.06, pitch: 0.16, roll: -0.03 }],
    [0.3, { smile: 0.14, cheek: 0.1, browUp: 0.52, browIn: 0.08, open: 1.08, wide: 0.12, lookY: 0.5, pitch: 0.1 }, { shape: 'settle' }],
    [0.78, { smile: 0.58, cheek: 0.55, squint: 0.22, browUp: 0.42, browIn: 0.06, open: 1.0, wide: 0, lookX: 0.16, lookY: 0.02, yaw: 0.12, pitch: 0.0, roll: 0.05, tear: 0.22 }, { shape: 'settle' }],
    [1.3, { smile: 0.72, cheek: 0.68, squint: 0.32, browUp: 0.36, lookX: 0.24, lookY: -0.1, yaw: 0.14, pitch: -0.04, roll: 0.08, tear: 0.32 }, { shape: 'settle' }],
    [1.85, { smile: 0.74, cheek: 0.7, squint: 0.34, roll: 0.09, lookY: -0.14, tear: 0.36 }]];
az3Replace('F6b she remembers', AZ_F6_B, AZ_F6_C, (ctx, lt, t) => {
    const cam = { z: 1.0 + 0.035 * lt, x: 0, y: 0, r: 0 };
    azSofaBg(ctx, cam, t, 'f6bbg');
    ctx.fillStyle = 'rgba(255,170,110,0.16)'; ctx.fillRect(0, 0, W, H);
    soft(ctx, 'f6bdtr', 7, x => stCU(x, cam, { P: AZ_DTR, ex: azEx(AZ_F6_DTR, lt, [1.2]), Lt: AZ_LT.goldL, t: lt + 29, cx: 1000, cy: 760, s: 1.55, twist: -0.35, lean: -0.05, armL: null, armR: null }));
    // the breath of recognition (in at 0.25, held, a long warm exhale from 1.0), the shoulders with it
    const inb = smooth(clamp((lt - 0.22) / 0.26)), outb = smooth(clamp((lt - 1.0) / 0.8)), br = 0.25 + 0.75 * inb - 0.7 * outb + 0.05 * Math.sin(lt * 5);
    const ex = azEx(AZ3_F6B, lt, [0.62, 1.62]); ex.breath = (ex.breath || 0) + 0.5 * inb - 0.4 * outb;
    stCU(ctx, cam, { P: AZ_MOM, ex, Lt: AZ_LT.gold, t: lt + 31, cx: 450, cy: 860, s: 1.85, twist: 0.12, lean: 0.03 - 0.015 * inb, armL: null, armR: null, breath: br, shrugL: 0.1 * inb * (1 - outb), shrugR: 0.12 * inb * (1 - outb) });
    // her fingertips rise to her lips (the ring on her finger), resting there while she smiles
    const en = easeOut(clamp((lt - 0.48) / 0.5), 2.2), ho = az3HandAt(azMomPoint({ s: 1.55, rot: (window.F6R ?? 0.45) - 0.25 * (1 - en), t, warm: 0.6, grips: window.F6G ?? [0.34, 0.44, 0.52, 0.6], spread: window.F6S ?? -0.75, tang: 0.55, tcurl: 0.9, lx: 0.5 }),
        (window.F6X ?? 470) + 60 * (1 - en), (window.F6Y ?? 1062) + 520 * (1 - en) + 3 * Math.sin(lt * 2.2));
    if (en > 0.01) { azHandShadow(ctx, ho, 18, 26, 14, 0.32 * en); azHandBack(ctx, ho); }
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 450, 1500, 20, 700, [[0, 'rgba(255,210,150,0.3)'], [1, 'rgba(255,210,150,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
});

// ---------------------------------------------------------------- F6d · polite blankness
const AZ3_F6D = [[0, { smile: 0.1, cheek: 0.08, browUp: 0.22, browIn: 0.06, open: 0.96, lookX: 0.05, lookY: 0.55, yaw: 0.06, pitch: 0.12 }],
    [0.45, { browIn: 0.2, browUp: 0.3, lookY: 0.5, press: 0.06, yaw: 0.08 }],
    [0.95, { smile: 0.28, cheek: 0.22, browUp: 0.36, browIn: 0.06, press: 0, lookX: 0.56, lookY: -0.1, yaw: 0.24, pitch: -0.02, roll: 0.05 }, { shape: 'settle' }],
    [1.4, { lookX: 0.44, lookY: -0.04, smile: 0.3 }, { shape: 'settle' }],     // the eyes slide off her, don't quite land
    [1.85, { smile: 0.32, cheek: 0.26, lookX: 0.5, lookY: -0.08, roll: 0.06 }]];
az3Replace('F6d polite blankness', AZ_F6_D, AZ_F6_END, (ctx, lt, t) => {
    const cam = { z: 1.0 + 0.03 * lt, x: 0, y: 0, r: 0 };
    azSofaBg(ctx, cam, t, 'f6dbg');
    ctx.fillStyle = 'rgba(200,160,130,0.1)'; ctx.fillRect(0, 0, W, H);
    soft(ctx, 'f6ddtr', 7, x => stCU(x, cam, { P: AZ_DTR, ex: azEx(AZ_F6_DTR2, lt, [0.4]), Lt: AZ_LT.goldL, t: lt + 37, cx: 1000, cy: 760, s: 1.55, twist: -0.35, lean: -0.05, armL: null, armR: null }));
    const br = 0.45 + 0.18 * Math.sin(TAU * lt / 1.6);
    stCU(ctx, cam, { P: AZ_MOM, ex: azEx(AZ3_F6D, lt, [0.7, 1.55]), Lt: AZ_LT.day, t: lt + 41, cx: 450, cy: 860, s: 1.85, twist: 0.12 + 0.05 * smooth(clamp((lt - 0.6) / 0.5)), lean: 0.03, armL: null, armR: null, breath: br });
});

// ---------------------------------------------------------------- F7 · "Mom?"
const AZ3_F7 = [[0, { smile: 0.34, cheek: 0.28, browUp: 0.5, browIn: 0.28, wide: 0.06, open: 1.04, lookX: -0.5, lookY: 0.1, yaw: -0.22, roll: -0.03, pitch: 0.02 }],
    [0.28, { smile: 0.4, cheek: 0.32, browUp: 0.58, browIn: 0.32, roll: -0.07, pitch: -0.02 }, { shape: 'settle' }],
    [0.78, { smile: 0.36, browUp: 0.6, lookX: -0.47, lookY: 0.12, roll: -0.08 }],
    [1.2, { smile: 0.16, cheek: 0.12, browUp: 0.64, browIn: 0.5, lookX: -0.53, lookY: 0.15, roll: -0.05, tear: 0.32, press: 0.08 }, { shape: 'settle' }],
    [1.85, { smile: 0.04, cheek: 0.04, browUp: 0.68, browIn: 0.58, press: 0.16, tear: 0.48, roll: -0.04, lookX: -0.5 }]];
az3Replace('F7 Mom?', AZ_F7, AZ_F8, (ctx, lt, t) => {
    const lean = easeInOut(clamp(lt / 0.5), 2), cam = { z: 1.0 + 0.06 * easeInOut(clamp(lt / 1.85), 2), x: 0, y: -10 * lt, r: 0 };
    azRoomBg(ctx, cam, t, 'f7bg', 6, 380, 820, 1.3);
    ctx.fillStyle = 'rgba(255,190,140,0.1)'; ctx.fillRect(0, 0, W, H);
    // breath: in before she speaks, out on the word, then held (a little tremor in it) while she waits
    const br = 0.35 + 0.55 * smooth(clamp((lt - 0.04) / 0.22)) - 0.4 * smooth(clamp((lt - 0.3) / 0.3)) + 0.45 * smooth(clamp((lt - 0.95) / 0.35)) + 0.03 * Math.sin(lt * 31) * clamp((lt - 1.2) / 0.3);
    const ex = azEx(AZ3_F7, lt, [1.42]); ex.jaw = (ex.jaw || 0) + stSpeak(lt, 0.3, 0.55, 0.08, 9) + 0.025 * smooth(clamp((lt - 1.3) / 0.3)); ex.breath = (ex.breath || 0) + 0.5 * (br - 0.5);
    stCU(ctx, cam, { P: AZ_DTR, ex, Lt: Object.assign({}, AZ_LT.dayL, { key: '#f2e4d8' }), t: lt + 43, cx: 600, cy: 800, s: 1.9, twist: -0.3, lean: -0.06 - 0.05 * lean, armL: null, armR: null, breath: br, shrugL: 0.1 * smooth(clamp((lt - 1.0) / 0.4)), shrugR: 0.06 * smooth(clamp((lt - 1.0) / 0.4)) });
    // her hand comes to her chest as she says it (hope, held at the heart); when no answer comes the fingers close on the knit
    const en = easeOut(clamp((lt - 0.32) / 0.55), 2.2), hes = smooth(clamp((lt - 1.15) / 0.4));
    const ho = { x: lerp(200, window.F7X ?? 500, en) - 6 * hes, y: lerp(2150, window.F7Y ?? 1660, en) - 14 * br - 10 * hes, s: 1.5, rot: lerp(0.7, window.F7R ?? 1.12, en) - 0.08 * hes, grips: [0.16 + 0.3 * hes, 0.2 + 0.36 * hes, 0.24 + 0.4 * hes, 0.3 + 0.4 * hes], spread: -0.4 - 0.3 * hes, tang: -0.2, skin: AZ_SKIN.dtr, young: true, cuff: AZ_DTR.knit, armLen: 430, lx: 0.5, t };
    if (en > 0.01) { azHandShadow(ctx, ho, 14, 22, 12, 0.34 * en); azHandBack(ctx, ho); }
    glow(ctx, 0, 600, 700, '#ffe2c4', 0.16);
});

// ---------------------------------------------------------------- F8 · "Who are you?"
const AZ3_F8 = [[0, { smile: 0.24, cheek: 0.2, browUp: 0.4, browIn: 0.1, open: 1.0, lookX: 0.5, lookY: -0.12, yaw: 0.2, roll: 0.05, pitch: -0.04 }],
    [0.3, { smile: 0.26, browUp: 0.46, browIn: 0.16, roll: 0.08 }, { shape: 'settle' }],
    [0.9, { smile: 0.36, cheek: 0.32, squint: 0.1, browUp: 0.42, browIn: 0.06, roll: 0.1, lookX: 0.46 }, { shape: 'settle' }],
    [1.4, { lookX: 0.52, lookY: -0.08 }, { shape: 'settle' }],
    [1.85, { smile: 0.36, roll: 0.1, lookX: 0.5 }]];
az3Replace('F8 Who are you?', AZ_F8, AZ_F9, (ctx, lt, t) => {
    const cam = { z: 1.0, x: 0, y: 0, r: 0 };   // locked off: nothing moves but them
    azRoomBg(ctx, cam, t, 'f8bg', 6, 760, 820, 1.3);
    const ex = azEx(AZ3_F8, lt, [1.25]); ex.jaw = (ex.jaw || 0) + stSpeak(lt, 0.2, 0.62, 0.06, 11);
    stCU(ctx, cam, { P: AZ_MOM, ex, Lt: AZ_LT.day, t: lt + 47, cx: 470, cy: 820, s: 1.85, twist: 0.3, lean: 0.02, armL: null, armR: null, breath: 0.5 + 0.16 * Math.sin(TAU * lt / 1.7) });
    // the daughter's shoulder at the edge: it catches on a breath as the words land, and stays up, trembling
    const catchB = smooth(clamp((lt - 0.55) / 0.18)) - 0.3 * smooth(clamp((lt - 1.3) / 0.4));
    azDtrEdge(ctx, (window.F8X ?? 1190) - 8 * catchB, 980 - 24 * catchB + 2 * Math.sin(lt * 23) * clamp((lt - 0.8) / 0.3), 1.25, 1);
});

// ---------------------------------------------------------------- F9a · the words land
const AZ3_F9A = [[0, { smile: 0.02, cheek: 0.0, browUp: 0.64, browIn: 0.66, press: 0.22, wide: 0.08, open: 1.06, lookX: -0.5, lookY: 0.08, yaw: -0.22, roll: -0.03, tear: 0.55 }],
    [0.18, { browUp: 0.7, browIn: 0.74, press: 0.36, lookX: -0.3, lookY: 0.36, yaw: -0.18, pitch: 0.08, tear: 0.65 }, { shape: 'settle' }],
    [0.62, { press: 0.3, lookY: 0.4, tear: 0.7, stream: 0.25 }],
    [0.86, { smile: 0.24, cheek: 0.22, shut: 1, press: 0.04, browIn: 0.48, browUp: 0.52, lookX: -0.5, lookY: 0.1, pitch: 0.0, roll: -0.06, tear: 0.66, stream: 0.35 }, { shape: 'settle' }],
    [1.154, { smile: 0.3, cheek: 0.26, roll: -0.08, stream: 0.42 }]];
az3Replace('F9a she holds it together', AZ_F9, AZ_F9_B, (ctx, lt, t) => {
    const cam = { z: 1.04 + 0.03 * lt, x: 0, y: 0, r: 0 };
    azRoomBg(ctx, cam, t, 'f9abg', 6, 380, 820, 1.3);
    // three catches of breath, the shoulders climbing with them; the release when she decides to smile
    const hitch = smooth(clamp((lt - 0.04) / 0.06)) * 0.3 + smooth(clamp((lt - 0.2) / 0.06)) * 0.25 + smooth(clamp((lt - 0.36) / 0.06)) * 0.22, rel = smooth(clamp((lt - 0.8) / 0.25));
    const br = 0.3 + hitch * (1 - 0.8 * rel) + 0.04 * Math.sin(lt * 29) * (1 - rel), sh = (0.12 + 0.3 * hitch) * (1 - 0.7 * rel);
    const ex = azEx(AZ3_F9A, lt, [0.48]); ex.breath = (ex.breath || 0) + 0.9 * hitch * (1 - rel); ex.jaw = (ex.jaw || 0) + 0.014 * Math.sin(lt * 41) * (1 - rel);
    stCU(ctx, cam, { P: AZ_DTR, ex, Lt: AZ_LT.dayL, t: lt + 53, cx: 600, cy: 800, s: 2.0, twist: -0.3, lean: -0.03, armL: null, armR: null, breath: br, shrugL: sh, shrugR: sh * 0.8 });
    // her hand goes to her mouth, presses there (the fingers tremble), then lowers as she finds the smile
    const up = easeOut(clamp((lt - 0.1) / 0.26), 2.4), down = easeInOut(clamp((lt - 0.8) / 0.34), 2), k = up * (1 - down);
    if (up > 0.01) { const ho = az3HandAt({ s: 1.62, rot: (window.F9AR ?? 0.62) - 0.3 * (1 - up) + 0.25 * down, grips: window.F9AG ?? [0.22, 0.26, 0.3, 0.36], spread: window.F9AS ?? -0.7, tang: 0.3, skin: AZ_SKIN.dtr, young: true, cuff: AZ_DTR.knit, armLen: 430, lx: -0.4, t },
            (window.F9AX ?? 560) + 1.5 * Math.sin(lt * 37) * k - 60 * down, (window.F9AY ?? 930) + 460 * (1 - up) + 420 * down, 1);
        azHandShadow(ctx, ho, 20, 30, 16, 0.36 * k); azHandBack(ctx, ho); }
    glow(ctx, 0, 600, 700, '#dfe8f4', 0.14);
});
