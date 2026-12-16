// ============================================================================
// ALZHEIMER'S final · F7 - F9 (36.923 - 44.308) · "Mom?" / "Who are you?" / she winds the music box.
//   F7  36.923  (the held high E) her daughter leans in, hopeful: "Mom?"
//   F8  38.769  (the STOP: the music falls silent) stillness; her mother looks at her kindly: "Who are you?"
//   F9a 40.615  (the shatter) the words land; she holds the tears back and finds a small smile for her mother
//   F9b 41.769  she sees the music box on the side table, and reaches for it
//   F9c 42.692  she winds it, the key turning between her fingers (faster on the snare fill, 43.85)
// ============================================================================
'use strict';
const AZ_F7 = BM.bars[20], AZ_F8 = BM.bars[21], AZ_F9 = BM.bars[22], AZ_F9_B = 41.769, AZ_F9_C = 42.692, AZ_F9_END = BM.bars[24];
function azRoomBg(ctx, cam, t, key, d, fx, fy, sc, o = {}) { soft(ctx, key, d, x => layer(x, cam, 0.35, () => { x.save(); x.translate(fx, fy); x.scale(sc, sc); x.translate(-540, -760); azRoom(x, t, Object.assign({ photos: false }, o)); x.restore(); })); }
// her daughter's shoulder and hair, near the lens and out of focus (an over-the-shoulder edge)
function azDtrEdge(ctx, x, y, s, side) {
    ctx.save(); ctx.filter = 'blur(26px)'; ctx.globalAlpha = 0.92; ctx.translate(x, y); ctx.scale(s * side, s);
    ctx.fillStyle = '#5e7262'; ctx.beginPath(); ctx.ellipse(0, 520, 360, 330, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3a2016'; ctx.beginPath(); ctx.ellipse(-60, 40, 230, 330, 0.12, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(40, 380, 180, 260, -0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,214,170,0.25)'; ctx.beginPath(); ctx.ellipse(150, -40, 50, 220, 0.2, 0, TAU); ctx.fill();
    ctx.restore();
}

// ---------------------------------------------------------------- F7 · "Mom?"
const AZ_F7_DTR = [[0, { smile: 0.3, cheek: 0.26, browUp: 0.5, browIn: 0.3, wide: 0.06, open: 1.04, lookX: -0.5, lookY: 0.12, yaw: -0.24, roll: -0.04, pitch: 0.02, shut: 1 }],
    [0.25, { smile: 0.36, browUp: 0.56, browIn: 0.34, roll: -0.07, shut: 0.6 }, { shape: 'settle' }],
    [0.9, { smile: 0.4, cheek: 0.32, browUp: 0.58, browIn: 0.36, roll: -0.08, tear: 0.12, shut: 1 }, { shape: 'settle' }],
    [1.85, { smile: 0.38, browUp: 0.6, roll: -0.09 }]];
shot(AZ_F7, AZ_F8, (ctx, lt, t) => {
    const cam = { z: 1.0 + 0.06 * easeInOut(clamp(lt / 1.85), 2), x: 0, y: -10 * lt, r: 0 };
    azRoomBg(ctx, cam, t, 'f7bg', 6, 380, 820, 1.3);
    ctx.fillStyle = 'rgba(255,190,140,0.1)'; ctx.fillRect(0, 0, W, H);
    const ex = azEx(AZ_F7_DTR, lt, [1.3]); ex.jaw = (ex.jaw || 0) + stSpeak(lt, 0.3, 0.55, 0.08, 9);
    stCU(ctx, cam, { P: AZ_DTR, ex, Lt: Object.assign({}, AZ_LT.dayL, { key: '#f2e4d8' }), t: lt + 43, cx: 600, cy: 800, s: 1.9, twist: -0.3, lean: -0.06 - 0.02 * lt, armL: null, armR: null, breathK: 1.4 });
    glow(ctx, 0, 600, 700, '#ffe2c4', 0.16);
}, { post: { grade: 'rgba(200,150,140,0.2)', vig: 0.84, bloom: 0.06, grain: 0.07 }, name: 'F7 Mom?' });

// ---------------------------------------------------------------- F8 · "Who are you?" (the music stops: hold still)
const AZ_F8_MOM = [[0, { smile: 0.24, cheek: 0.2, browUp: 0.4, browIn: 0.1, open: 1.0, lookX: 0.5, lookY: -0.12, yaw: 0.2, roll: 0.05, pitch: -0.04, shut: 1 }],
    [0.3, { smile: 0.26, browUp: 0.46, browIn: 0.16, roll: 0.08, shut: 0.5 }, { shape: 'settle' }],
    [0.9, { smile: 0.36, cheek: 0.32, squint: 0.1, browUp: 0.42, browIn: 0.06, roll: 0.09, shut: 1 }, { shape: 'settle' }],
    [1.85, { smile: 0.36, roll: 0.09 }]];
shot(AZ_F8, AZ_F9, (ctx, lt, t) => {
    const cam = { z: 1.0, x: 0, y: 0, r: 0 };   // locked off: nothing moves but her
    azRoomBg(ctx, cam, t, 'f8bg', 6, 760, 820, 1.3);
    const ex = azEx(AZ_F8_MOM, lt, [1.25]); ex.jaw = (ex.jaw || 0) + stSpeak(lt, 0.2, 0.62, 0.06, 11);
    stCU(ctx, cam, { P: AZ_MOM, ex, Lt: AZ_LT.day, t: lt + 47, cx: 470, cy: 820, s: 1.85, twist: 0.3, lean: 0.02, armL: null, armR: null });
    azDtrEdge(ctx, window.F8X ?? 1190, 980, 1.25, 1);
}, { post: { grade: AZ_GR.cool, vig: 0.86, bloom: 0.04, grain: 0.06 }, name: 'F8 Who are you?' });

// ---------------------------------------------------------------- F9a · the words land; she holds it together
const AZ_F9_DTR = [[0, { smile: 0.0, cheek: 0.0, browUp: 0.6, browIn: 0.62, press: 0.2, wide: 0.06, open: 1.04, lookX: -0.5, lookY: 0.08, yaw: -0.24, roll: -0.03, tear: 0.4 }],
    [0.2, { browUp: 0.66, browIn: 0.7, press: 0.34, lookX: -0.3, lookY: 0.34, yaw: -0.2, pitch: 0.06, shoulders: 0.2, tear: 0.55 }, { shape: 'settle' }],
    [0.6, { press: 0.3, lookY: 0.38, shoulders: 0.32, tear: 0.6 }],
    [0.85, { smile: 0.3, cheek: 0.26, shut: 1, press: 0.06, browIn: 0.46, browUp: 0.5, lookX: -0.5, lookY: 0.1, pitch: 0.0, roll: -0.06, shoulders: 0.05, tear: 0.62, stream: 0.25 }, { shape: 'settle' }],
    [1.154, { smile: 0.34, cheek: 0.3, roll: -0.08, stream: 0.3 }]];
shot(AZ_F9, AZ_F9_B, (ctx, lt, t) => {
    const cam = { z: 1.04 + 0.03 * lt, x: 0, y: 0, r: 0 };
    azRoomBg(ctx, cam, t, 'f9abg', 6, 380, 820, 1.3);
    const ex = azEx(AZ_F9_DTR, lt, [0.48]); ex.breath = (ex.breath || 0) + 0.6 * Math.sin(clamp((lt - 0.45) / 0.4) * Math.PI);
    stCU(ctx, cam, { P: AZ_DTR, ex, Lt: AZ_LT.dayL, t: lt + 53, cx: 600, cy: 800, s: 2.0, twist: -0.3, lean: -0.03, armL: null, armR: null, breathK: 1.4 });
    glow(ctx, 0, 600, 700, '#dfe8f4', 0.14);
}, { post: { grade: AZ_GR.cool, vig: 0.86, bloom: 0.05, grain: 0.07 }, name: 'F9a she holds it together' });

// ---------------------------------------------------------------- F9b · the music box on the side table
function azBoxCam(o) { return azbAim({ s: o.s, az: o.az, el: o.el, f: o.f ?? 70, piv: [0, 0, 0] }, o.look, o.tx, o.ty); }
shot(AZ_F9_B, AZ_F9_C, (ctx, lt, t) => {
    const u = easeInOut(clamp(lt / 0.92), 2);
    const o = Object.assign(azBoxCam({ s: lerp(30, 38, u), az: -0.35, el: 0.42, look: [0, 5, 0], tx: 540, ty: 1020 }), { t, lid: 0, rise: 0, phi: 0, key: -0.6, glow: 0 });
    const V = azbView(o);
    azRoomPlane(ctx, V, t, 'f9broom', 12, { room: { photos: true } });
    azWoodTable(ctx, V, { lamp: 1 });
    azMusicBox2(ctx, o);
    // her hand comes in from the right to take it (the sage cuff)
    const en = easeOut(clamp((lt - 0.35) / 0.5), 2.2), ho = { x: 980 + 260 * (1 - en), y: 1060 + 120 * (1 - en), s: 1.7, rot: -1.35, grip: 0.3, spread: 0.05, skin: AZ_SKIN.dtr, young: true, cuff: AZ_DTR.knit, lx: -0.6, armLen: 430, t };
    if (en > 0.01) { azHandShadow(ctx, ho, -10, 40, 16, 0.35); azHandBack(ctx, ho); }
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 300, 500, 40, 1100, [[0, 'rgba(255,214,170,0.18)'], [1, 'rgba(255,214,170,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: 'rgba(160,140,150,0.2)', vig: 0.82, bloom: 0.08, grain: 0.07 }, name: 'F9b the music box' });

// ---------------------------------------------------------------- F9c · she winds it
shot(AZ_F9_C, AZ_F9_END, (ctx, lt, t) => {
    const B = AZB, ky = B.y0 + B.H * 0.42;
    // the key turns in strokes: one per beat, then two per beat on the snare fill (43.85); each stroke ends with a regrip
    const strokes = t < 43.85 ? (t - AZ_F9_C) / BM.beat : (43.85 - AZ_F9_C) / BM.beat + (t - 43.85) / (BM.beat / 2);
    const n = Math.floor(strokes), f = strokes - n, turn = easeInOut(clamp(f / 0.7), 2), key = -0.6 - (n + turn) * 1.2;
    const z = 1 + 0.08 * clamp(lt / 1.6);
    const o = Object.assign(azBoxCam({ s: 62 * z, az: window.F9AZ ?? 0.62, el: 0.3, f: 55, look: [B.W / 2 + 1.3, ky, 0.6], tx: 470, ty: 900 }), { t, lid: 0, rise: 0, phi: 0, key, glow: 0 });
    const V = azbView(o);
    azRoomPlane(ctx, V, t, 'f9croom', 16, { room: { photos: true } });
    azWoodTable(ctx, V, { lamp: 1 });
    azMusicBox2(ctx, o);
    // her thumb and forefinger on the butterfly key: the hand turns with it, lifts a little to regrip
    const kp = V.P([B.W / 2 + 1.5, ky + 0.7, 0.6]), lift = f > 0.7 ? Math.sin((f - 0.7) / 0.3 * Math.PI) : 0;
    const ho = azTipAt({ s: 1.9, rot: (window.F9R ?? -1.75) + 0.35 * turn, grips: [0.38, 0.9, 0.94, 0.96], tang: 1.0, tcurl: 1.4, skin: AZ_SKIN.dtr, young: true, cuff: AZ_DTR.knit, lx: 0.4, armLen: 430, t }, kp[0] + 26 * lift, kp[1] - 34 * lift);
    azHandShadow(ctx, ho, -30, 40, 18, 0.35); azHandBack(ctx, ho);
    glow(ctx, kp[0], kp[1], 300, '#ffd890', 0.12 + 0.1 * pls([43.85, 44.08], t, 0.1));
}, { post: { grade: 'rgba(200,150,110,0.22)', vig: 0.82, bloom: 0.1, grain: 0.07 }, name: 'F9c she winds it' });
