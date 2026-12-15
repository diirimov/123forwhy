// ============================================================================
// ALZHEIMER'S final · F10 (44.308 - 53.538) · the climax: the song brings her back to the dance.
//   F10a 44.308  the box opens (the approved V2 opening shot, played again: her hand lifts the lid; the porcelain
//                couple rises and turns)
//   F10b 45.692  her face as the song reaches her: recognition, then joy; she looks up at her daughter
//   F10c 47.077  they dance in the living room: her face over her daughter's shoulder, eyes closed (rhymes S2)
//   F10d 48.923  match cut: the same dance, 1968, with him (the ballroom; S2's framing)
//   F10e 49.846  match cut: the same dance, 1989, the little girl on her feet (F1's faces)
//   F10f 50.769  wide: the two of them at the window, silhouettes, swaying in the low sun
//   F10g 51.692  her head on her daughter's shoulder; her daughter's quiet tears and smile
// ============================================================================
'use strict';
const AZ_F10 = BM.bars[24], AZ_F10_B = 45.692, AZ_F10_C = 47.077, AZ_F10_D = 48.923, AZ_F10_E = 49.846, AZ_F10_F = 50.769, AZ_F10_G = 51.692, AZ_F10_END = BM.bars[29];

// ---------------------------------------------------------------- her daughter from behind (long chestnut hair, the sage knit)
function azDtrBack(ctx, o) {
    const P = AZ_DTR, S = P.skin, kn = P.knit, hc = P.hairCol, INK = '#140e0c', rimC = o.rimC || '255,214,160', rimK = o.rim ?? 1, sw = o.hairSw || 0;
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(o.s, o.s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const body = c => { c.beginPath(); c.moveTo(-80, 150); c.bezierCurveTo(-160, 172, -240, 200, -290, 262); c.bezierCurveTo(-336, 330, -346, 430, -360, 1600); c.lineTo(360, 1600);
        c.bezierCurveTo(346, 430, 336, 330, 290, 262); c.bezierCurveTo(240, 200, 160, 172, 80, 150); c.bezierCurveTo(40, 142, -40, 142, -80, 150); c.closePath(); };
    body(ctx); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = lg(ctx, -360, 0, 360, 0, [[0, ttHex(mix(kn, '#000000', 0.5))], [0.55, ttHex(mix(kn, '#000000', 0.25))], [1, ttHex(mix(kn, '#ffd8a8', 0.12))]]); ctx.fill();
    ctx.save(); body(ctx); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, 150, 0, 1300, [[0, 'rgba(255,220,180,0.1)'], [0.4, 'rgba(0,0,0,0.1)'], [1, 'rgba(0,0,0,0.45)']]); ctx.fillRect(-400, 100, 800, 1600);
    ctx.strokeStyle = 'rgba(20,30,24,0.16)'; ctx.lineWidth = 3; for (let x = -350; x < 360; x += 15) { ctx.beginPath(); ctx.moveTo(x, 160); ctx.quadraticCurveTo(x * 1.04, 700, x * 1.06, 1600); ctx.stroke(); }
    ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(6px)'; ctx.lineWidth = 22; ctx.strokeStyle = `rgba(${rimC},${0.3 * rimK})`;
    ctx.beginPath(); ctx.moveTo(80, 150); ctx.bezierCurveTo(160, 172, 240, 200, 290, 262); ctx.bezierCurveTo(336, 330, 346, 430, 352, 900); ctx.stroke(); ctx.filter = 'none';
    ctx.restore();
    // the hair: the back of the head and the long fall past her shoulders, strands, a warm rim
    const hair = c => { c.beginPath(); c.moveTo(-136, -40); c.bezierCurveTo(-140, -168, -76, -200, 0, -200); c.bezierCurveTo(76, -200, 140, -168, 136, -40);
        c.bezierCurveTo(134, 40, 128, 110, 150 + sw * 8, 200); c.bezierCurveTo(176 + sw * 12, 260, 196 + sw * 16, 330, 186 + sw * 16, 384); c.quadraticCurveTo(150, 400, 120, 376); c.quadraticCurveTo(80, 410, 30, 384);
        c.quadraticCurveTo(-20, 412, -70, 386); c.quadraticCurveTo(-120, 404, -150 + sw * 16, 380); c.bezierCurveTo(-192 + sw * 16, 330, -176 + sw * 12, 260, -150 + sw * 8, 200); c.bezierCurveTo(-128, 110, -134, 40, -136, -40); c.closePath(); };
    hair(ctx); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = lg(ctx, -180, 0, 180, 0, [[0, ttHex(mix(hc, '#000000', 0.45))], [0.5, hc], [0.85, ttHex(mix(hc, '#ffd0a0', 0.18))], [1, ttHex(mix(hc, '#000000', 0.2))]]); ctx.fill();
    ctx.save(); hair(ctx); ctx.clip(); const r = rngFrom(733);
    for (let i = 0; i < 140; i++) { const x0 = (r() - 0.5) * 230, y0 = -180 + r() * 60, x1 = x0 * (1.3 + r() * 0.2) + sw * 14, y1 = 300 + r() * 140;
        ctx.strokeStyle = r() < 0.4 ? `rgba(255,200,150,${0.05 + r() * 0.08})` : `rgba(20,8,4,${0.08 + r() * 0.1})`; ctx.lineWidth = 1.5 + r() * 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 * 1.1, (y0 + y1) / 2, x1, y1); ctx.stroke(); }
    ctx.fillStyle = lg(ctx, 0, -180, 0, 440, [[0, 'rgba(255,230,200,0.12)'], [0.3, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.25)']]); ctx.fillRect(-200, -200, 400, 660);
    ctx.save(); ctx.filter = 'blur(6px)'; ctx.strokeStyle = 'rgba(255,214,170,0.28)'; ctx.lineWidth = 26; ctx.beginPath(); ctx.ellipse(10, -60, 120, 70, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); ctx.restore();
    ctx.restore();
    ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(5px)'; ctx.strokeStyle = `rgba(${rimC},${0.5 * rimK})`; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(30, -184); ctx.bezierCurveTo(100, -180, 132, -140, 128, -40); ctx.bezierCurveTo(140, 80, 170, 260, 182, 400); ctx.stroke(); ctx.filter = 'none';
    ctx.restore();
}
// the present-day dance over her daughter's shoulder (S2's composition): o = { t, k, gx, gy, ef, sway, rise, Lt }
function azDanceOTSNow(ctx, o) {
    const t = o.t, k = o.k, sw = o.sway || 0, rs = o.rise || 0, sD = 1.42 * k, sM = 1.2 * k;
    const G = (x, y) => [o.gx + x * k, o.gy + y * k];
    const hd = G(-14 * sw, -6 * rs), hm = G(380 + 10 * sw, 6 - 8 * rs);
    const ef = o.ef, mom = { P: AZ_MOM, ex: ef, Lt: o.Lt, t, s: sM, twist: -0.16, lean: -0.03 + 0.012 * sw, armL: null };
    mom.x = hm[0] - ((ef.roll || 0) * 70 + (ef.yaw || 0) * 40) * sM; mom.y = hm[1] + 300 * sM;
    const hdS = (lx, ly) => [hd[0] + lx * sD, hd[1] + ly * sD];
    const hand = st2Inv(mom, ...hdS(285, 300)), elbow = st2Inv(mom, ...hdS(440, 450));
    mom.armR = { hand, elbow, ang: 2.62, noCap: true, sleeve: AZ_MOM.sleeve, custom: (c, g) => {
        const s_ = 0.92, rot = g.ang + Math.PI / 2, ox = g.wx + Math.cos(g.ang) * 112 * s_, oy = g.wy + Math.sin(g.ang) * 112 * s_;
        c.save(); c.translate(ox + 10, oy + 16); c.rotate(rot); c.scale(-s_, s_); c.filter = 'blur(7px)'; azHandBack(c, { x: 0, y: 0, s: 1, rot: 0, grip: 0.42, sil: 'rgba(10,6,4,0.5)', armLen: 150 }); c.filter = 'none'; c.restore();
        c.save(); c.translate(ox, oy); c.rotate(rot); c.scale(-s_, s_); azHandBack(c, { x: 0, y: 0, s: 1, rot: 0, grip: 0.42, spread: -0.3, skin: AZ_SKIN.mom, ring: true, lx: 0.6, armLen: 150, tcurl: 0.3, tang: 0.25, warm: 0.4, t }); c.restore(); } };
    stFig(ctx, Object.assign({}, mom, { pass: 'body' }));
    soft(ctx, 'dtrBack', o.blur ?? 3, x => azDtrBack(x, { x: hd[0], y: hd[1], s: sD, rot: 0.05 + 0.02 * sw, t, rim: 1, hairSw: -0.6 * sw }));
    stFig(ctx, Object.assign({}, mom, { pass: 'arms' }));
}
function azLivingWarm(ctx, cam, t, key, sc = 1.25, dx = 0) {
    soft(ctx, key, 6, x => layer(x, cam, 0.35, () => { x.save(); x.translate(540, 900); x.scale(sc, sc); x.translate(-540 + dx, -760); azRoom(x, t, { photos: true }); x.restore(); }));
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(255,190,130,0.55)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 860, 420, 40, 1100, [[0, 'rgba(255,200,140,0.35)'], [1, 'rgba(255,200,140,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}
const AZ_F10_POST = { grade: AZ_GR.gold, vig: 0.84, bloom: 0.12, grain: 0.07 };

// ---------------------------------------------------------------- F10a · the box opens (S1, again)
shot(AZ_F10, AZ_F10_B, (ctx, lt, t) => {
    const sh = SHOTS.find(z => z.name === 'S1 the music box');
    sh.fn(ctx, lt, lt, sh.b - sh.a);
}, { post: { grade: lt => AZ_GR.gold, vig: 0.85, bloom: 0.08, grain: 0.07 }, name: 'F10a the box opens' });

// ---------------------------------------------------------------- F10b · the song reaches her
const AZ_F10_MOM = [[0, { smile: 0.1, cheek: 0.08, browUp: 0.26, browIn: 0.16, open: 0.98, lookX: 0.0, lookY: 0.5, yaw: 0.04, pitch: 0.1, shut: 1 }],
    [0.3, { browUp: 0.5, browIn: 0.06, open: 1.08, wide: 0.1, lookY: 0.45, smile: 0.24, cheek: 0.2 }, { shape: 'settle' }],
    [0.7, { smile: 0.66, cheek: 0.62, squint: 0.3, shut: 0.85, browUp: 0.4, wide: 0, open: 0.96, lookY: 0.3, tear: 0.3, roll: 0.05 }, { shape: 'settle' }],
    [1.05, { smile: 0.76, cheek: 0.72, squint: 0.34, lookX: 0.55, lookY: -0.2, yaw: 0.2, pitch: -0.06, roll: 0.08, tear: 0.35 }, { shape: 'settle' }],
    [1.385, { smile: 0.78, cheek: 0.74, roll: 0.09 }]];
shot(AZ_F10_B, AZ_F10_C, (ctx, lt, t) => {
    const cam = { z: 1.0 + 0.05 * easeInOut(clamp(lt / 1.385), 2), x: 0, y: 0, r: 0 };
    azLivingWarm(ctx, cam, t, 'f10bbg', 1.3, 200);
    const ex = azEx(AZ_F10_MOM, lt, [0.55]);
    stCU(ctx, cam, { P: AZ_MOM, ex, Lt: Object.assign({}, AZ_LT.gold, { x: 0.2 }), t: lt + 59, cx: 500, cy: 820, s: 1.9, twist: 0.12, lean: 0.03, armL: null, armR: null });
    // the box's glow from below on her face, pulsing with the tune
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 520, 1500, 40, 900, [[0, `rgba(255,200,120,${0.32 + 0.12 * azNote(t)})`], [1, 'rgba(255,200,120,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    azPetals(ctx, t, 24, 101, ['#fff2d0', '#ffe0b0'], [0, 0, W, H], { fall: -24, drift: 30, size: 3, a: 0.4 });
}, { post: AZ_F10_POST, name: 'F10b the song reaches her' });

// ---------------------------------------------------------------- F10c · they dance (now), over her daughter's shoulder
function azF10Sway(t) { const ph = TAU * (t - AZ_F10_C) / (2 * BM.beat) + 0.6; return { sway: Math.sin(ph), rise: 0.5 - 0.5 * Math.cos(2 * ph), lag: 0.9 * Math.cos(ph - 0.7) }; }
const AZ_F10_DANCE = [[0, { shut: 1, smile: 0.44, cheek: 0.36, squint: 0.0, open: 0.42, browUp: 0.3, browIn: 0.06, lookX: -0.2, lookY: 0.5, yaw: -0.2, roll: -0.12 }],
    [1.0, { smile: 0.5, cheek: 0.42, open: 0.34, roll: -0.15 }], [1.846, { smile: 0.52, open: 0.3, roll: -0.16 }]];
shot(AZ_F10_C, AZ_F10_D, (ctx, lt, t) => {
    const cam = { z: 1, x: 0, y: 0, r: 0 }, S = azF10Sway(t);
    azLivingWarm(ctx, cam, t, 'f10cbg', 1.25, -lt * 120);
    glow(ctx, 790, 430, 520, '#ffcc8a', 0.2 + 0.06 * azNote(t));
    const ef = Object.assign(azEx(AZ_F10_DANCE, lt, []), { hairLag: S.lag });
    azDanceOTSNow(ctx, { t, k: 1, gx: 330, gy: 700, ef, sway: S.sway, rise: S.rise, Lt: Object.assign({}, AZ_LT.goldL, { k: 0.9 }) });
    azPetals(ctx, t, 26, 103, ['#fff2d0', '#ffe0b0'], [0, 0, W, H], { fall: 20, drift: 40, size: 4, a: 0.4 });
}, { post: AZ_F10_POST, name: 'F10c they dance' });

// ---------------------------------------------------------------- F10d · match cut: 1968
shot(AZ_F10_D, AZ_F10_E, (ctx, lt, t) => {
    const S = azF10Sway(t);
    soft(ctx, 'f10dbg', 5, x => { x.save(); x.translate(W / 2, H / 2); x.scale(1.08, 1.08); x.translate(-W / 2, -H / 2); azBallroom(x, t, { scroll: -(t - AZ_F10_D) * 900 }); x.restore(); });
    glow(ctx, 790, 430, 520, '#ffcc8a', 0.22 + 0.06 * azNote(t));
    const ef = azAct([[0, { shut: 0.9, smile: 0.52, cheek: 0.46, squint: 0.16, open: 0.9, browUp: 0.26, jaw: 0.02, lookX: -0.26, lookY: -0.18, yaw: -0.24, roll: -0.09 }], [0.92, { smile: 0.58, roll: -0.11 }]], lt);
    azDanceOTS(ctx, { t, k: 1, gx: 330, gy: 700, ef, sway: S.sway, rise: S.rise, hairLag: S.lag, blur: 3 });
}, { post: { grade: AZ_GR.gold, vig: 0.85, bloom: 0.1, grain: 0.09 }, name: 'F10d 1968' });

// ---------------------------------------------------------------- F10e · match cut: 1989 (the kitchen, the girl on her feet)
shot(AZ_F10_E, AZ_F10_F, (ctx, lt, t) => {
    const tt = 10.1 + lt * 0.9;   // F1's faces, already past its whip-tilt
    azF1Faces(ctx, tt, tt - AZ_F1);
}, { post: { grade: AZ_GR.gold, vig: 0.84, bloom: 0.1, grain: 0.09 }, name: 'F10e 1989' });

// ---------------------------------------------------------------- F10f · silhouettes at the window
function azSilFig(ctx, x, y, s, o) {   // a dancing figure as a silhouette: head (bun or long hair), neck, shoulders and back
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s * (o.flip || 1), s);
    const E = (cx, cy, rx, ry, r = 0) => { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, r, 0, TAU); ctx.fill(); };
    E(0, -300, 66, 82); if (o.bun) E(-46, -320, 36, 32);
    if (o.long) { ctx.beginPath(); ctx.moveTo(-66, -320); ctx.bezierCurveTo(-90, -220, -96, -130, -84, -60); ctx.lineTo(74, -60); ctx.bezierCurveTo(90, -150, 84, -240, 66, -320); ctx.closePath(); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-34, -240); ctx.lineTo(-38, -196); ctx.bezierCurveTo(-120, -186, -184, -160, -198, -70); ctx.lineTo(-214, 520); ctx.lineTo(206, 520); ctx.lineTo(190, -70); ctx.bezierCurveTo(176, -160, 116, -186, 34, -196); ctx.lineTo(34, -240); ctx.closePath(); ctx.fill();
    ctx.restore();
}
shot(AZ_F10_F, AZ_F10_G, (ctx, lt, t) => {
    const S = azF10Sway(t), z = 1.0 + 0.04 * lt;
    ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-540, -960);
    // the room in shadow; the big window: low sun, sheer curtains glowing
    ctx.fillStyle = '#2a1a14'; ctx.fillRect(-100, -100, W + 200, H + 200);
    const wx = 150, wy = 300, ww = 780, wh = 1180;
    ctx.fillStyle = lg(ctx, 0, wy, 0, wy + wh, [[0, '#ffd28a'], [0.55, '#ffb86a'], [1, '#e8904a']]); ctx.fillRect(wx, wy, ww, wh);
    glow(ctx, wx + ww * 0.62, wy + wh * 0.56, 520, '#fff4d0', 0.95); glow(ctx, wx + ww * 0.62, wy + wh * 0.56, 160, '#ffffff', 0.9);
    ctx.fillStyle = 'rgba(255,236,200,0.28)'; for (let k = 0; k < 6; k++) { const x = wx + k * ww / 6 + 10 * Math.sin(t * 0.8 + k); ctx.fillRect(x, wy, 40, wh); }
    ctx.strokeStyle = '#2a1a14'; ctx.lineWidth = 26; ctx.strokeRect(wx, wy, ww, wh); ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh * 0.38); ctx.lineTo(wx + ww, wy + wh * 0.38); ctx.stroke();
    // the two of them, black against the light, swaying as one; the light wraps their edges
    const cx = 560 + 18 * S.sway, cy = 1180 - 8 * S.rise;
    ctx.save(); ctx.filter = 'blur(1.5px)'; ctx.fillStyle = '#140c0a';
    azSilFig(ctx, cx + 100, cy - 10, 1.06, { rot: -0.05 + 0.03 * S.sway, long: true, flip: -1 });
    azSilFig(ctx, cx - 90, cy + 40, 0.96, { rot: 0.2 + 0.03 * S.sway, bun: true });
    // her daughter's arm round her back, her hand on her daughter's shoulder
    ctx.lineCap = 'round'; ctx.strokeStyle = '#140c0a'; ctx.lineWidth = 58; ctx.beginPath(); ctx.moveTo(cx + 10, cy - 60); ctx.quadraticCurveTo(cx - 120, cy - 40, cx - 220, cy + 10); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx - 230, cy + 14, 40, 30, 0.4, 0, TAU); ctx.fill();
    ctx.lineWidth = 50; ctx.beginPath(); ctx.moveTo(cx - 30, cy - 40); ctx.quadraticCurveTo(cx + 60, cy - 150, cx + 150, cy - 178); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(18px)'; ctx.fillStyle = 'rgba(255,200,130,0.3)'; ctx.beginPath(); ctx.ellipse(cx, cy - 300, 260, 120, 0, 0, TAU); ctx.fill();
    // the light wraps their outlines (a rim on the heads and shoulders)
    ctx.filter = 'blur(6px)'; ctx.strokeStyle = 'rgba(255,214,150,0.55)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(cx + 100, cy - 10 - 318, 70, 86, 0, Math.PI * 1.1, Math.PI * 1.95); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx - 90 + 60, cy + 40 - 290, 64, 80, 0.2, Math.PI * 1.05, Math.PI * 1.9); ctx.stroke(); ctx.restore();
    // the floor: their long shadow toward us, dust in the beam
    ctx.fillStyle = '#1a100c'; ctx.fillRect(-100, wy + wh, W + 200, H);
    ctx.fillStyle = 'rgba(255,190,120,0.18)'; ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx + ww, wy + wh); ctx.lineTo(wx + ww + 300, H + 100); ctx.lineTo(wx - 300, H + 100); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(10,6,4,0.7)'; ctx.beginPath(); ctx.moveTo(cx - 200, wy + wh); ctx.lineTo(cx + 200, wy + wh); ctx.lineTo(cx + 380, H + 100); ctx.lineTo(cx - 380, H + 100); ctx.closePath(); ctx.fill();
    azPetals(ctx, t, 60, 107, ['#fff0c8', '#ffd890'], [wx - 100, wy, ww + 200, wh + 300], { fall: -10, drift: 26, size: 3, a: 0.7 });
    ctx.restore();
}, { post: { grade: 'rgba(255,150,80,0.22)', vig: 0.86, bloom: 0.2, grain: 0.08 }, name: 'F10f silhouettes' });

// ---------------------------------------------------------------- F10g · her head on her daughter's shoulder
const AZ_F10_HM = [[0, { shut: 1, smile: 0.5, cheek: 0.46, squint: 0.1, open: 0.2, browUp: 0.24, lookY: 0.3, yaw: 0.18, roll: 0.32, pitch: 0.06 }], [1.846, { smile: 0.56, cheek: 0.5, open: 0.18, roll: 0.34 }]];
const AZ_F10_HD = [[0, { shut: 1, smile: 0.4, cheek: 0.36, browUp: 0.42, browIn: 0.34, open: 0.7, lookX: -0.4, lookY: 0.62, yaw: -0.2, roll: -0.12, pitch: 0.1, tear: 0.5, stream: 0.3 }],
    [0.7, { smile: 0.46, open: 0.5, tear: 0.55, stream: 0.4 }, { shape: 'settle' }], [1.2, { open: 0.25, smile: 0.5, cheek: 0.42 }], [1.846, { smile: 0.5, roll: -0.14 }]];
shot(AZ_F10_G, AZ_F10_END, (ctx, lt, t) => {
    const S = azF10Sway(t), cam = { z: 1.0 + 0.04 * lt, x: 0, y: 0, r: 0.01 * S.sway };
    azLivingWarm(ctx, cam, t, 'f10gbg', 1.3, 260);
    glow(ctx, 900, 380, 600, '#ffcc8a', 0.2);
    const sw = 10 * S.sway;
    stCU(ctx, cam, { P: AZ_DTR, ex: azEx(AZ_F10_HD, lt, []), Lt: AZ_LT.goldL, t: lt + 61, cx: (window.F10DX ?? 800) + sw, cy: 610, s: 1.75, twist: -0.32, lean: -0.08, armL: null, armR: null, breathK: 1.4 });
    stCU(ctx, cam, { P: AZ_MOM, ex: azEx(AZ_F10_HM, lt, []), Lt: AZ_LT.gold, t: lt + 67, cx: (window.F10MX ?? 250) + sw, cy: window.F10MY ?? 1190, s: 1.62, twist: 0.3, lean: 0.06, armL: null, armR: null });
    azPetals(ctx, t, 26, 109, ['#fff2d0', '#ffe0b0'], [0, 0, W, H], { fall: 16, drift: 30, size: 3, a: 0.35 });
}, { post: AZ_F10_POST, name: 'F10g her head on her shoulder' });
