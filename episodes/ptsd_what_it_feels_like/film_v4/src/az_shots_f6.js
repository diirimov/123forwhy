// ============================================================================
// ALZHEIMER'S final · F6 (29.538 - 36.923) · the album (music: "old", the hook returns warm).
//   F6a 29.538  her finger finds the wedding photograph and traces him; the print lives (the V2 portrait breathing)
//   F6b 31.385  her face lights: she remembers him (her daughter beside her, soft, watching her remember)
//   F6c 33.231  she turns the page: her daughter today, Christmas 2025; her finger stops short of it
//   F6d 35.077  polite blankness: a kind, empty smile; she looks up at the woman beside her
// ============================================================================
'use strict';
const AZ_F6 = BM.bars[16], AZ_F6_B = BM.bars[17], AZ_F6_C = BM.bars[18], AZ_F6_D = BM.bars[19], AZ_F6_END = BM.bars[20];
const AZ_F6_POST = { grade: AZ_GR.amber, vig: 0.8, bloom: 0.12, grain: 0.07 };
function azMomPoint(o) { return Object.assign({ grips: [0.04, 0.8, 0.86, 0.9], tang: 0.5, tcurl: 1.0, skin: AZ_SKIN.mom, ring: true, cuff: AZ_MOM.knit, armLen: 430, lx: 0.6 }, o); }
// place a pointing hand so its index tip lands on (tx, ty) (screen), from direction rot
function azTipAt(o, tx, ty) { const tip = azhTip(Object.assign({}, o, { x: 0, y: 0, rot: 0, s: 1 }), 0), c = Math.cos(o.rot), s = Math.sin(o.rot); return Object.assign({}, o, { x: tx - (c * tip[0] - s * tip[1]) * o.s, y: ty - (s * tip[0] + c * tip[1]) * o.s }); }
// the album in the frame (camera z, centre) with her pointing hand
function azAlbumShot(ctx, t, lt, o) {
    const z = o.z, fx = o.fx, fy = o.fy;
    ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-fx, -fy);
    azAlbum(ctx, t, o);
    if (o.hand) { const h = o.hand, ho = azTipAt(azMomPoint({ s: 1.5, rot: h.rot, t, warm: 0.5 }), h.x, h.y); ho.x += h.ox || 0; ho.y += h.oy || 0;
        azHandShadow(ctx, ho, -26 - 20 * (h.lift || 0), 34 + 26 * (h.lift || 0), 16, 0.45); azHandBack(ctx, ho); }
    ctx.restore();
}
// album page space -> screen (for the finger): page origin = spine top, then the album's rotation about its centre
function azAlbPt(u, v, side) { const x = side === 'L' ? -AZA.pw + u * AZA.pw : u * AZA.pw, y = v * AZA.ph - AZA.ph / 2, c = Math.cos(AZA.rot), s = Math.sin(AZA.rot); return [AZA.cx + c * x - s * y, AZA.cy + s * x + c * y]; }

// ---------------------------------------------------------------- F6a · the finger traces him; the print lives
shot(AZ_F6, AZ_F6_B, (ctx, lt, t) => {
    const wedImg = azLivePrint(7.0 + 0.45 * lt, 1);
    // his cheek in the print, then along to her face: a slow caress (the print spans u .19-.81, v .07-.65 of the page)
    const p = (pu, pv) => azAlbPt(0.5 + (pu - 0.5) * 290 / AZA.pw, 0.36 + (pv - 0.5) * 348 / AZA.ph, 'L');
    const k = easeInOut(clamp((lt - 0.5) / 1.1), 2), a = p(0.24, 0.42), b = p(0.42, 0.47), tip = [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + 6 * Math.sin(k * Math.PI)];
    const en = easeOut(clamp(lt / 0.45), 2.2);
    azAlbumShot(ctx, t, lt, { z: 1.55 + 0.15 * easeInOut(clamp(lt / 1.85), 2), fx: 360, fy: 790, wedImg, hand: { x: tip[0], y: tip[1], rot: -0.34, ox: 220 * (1 - en), oy: 420 * (1 - en), lift: 0.4 * (1 - en) } });
}, { post: AZ_F6_POST, name: 'F6a the wedding photograph' });

// ---------------------------------------------------------------- F6b · she remembers him
const AZ_F6_MOM = [[0, { smile: 0.18, cheek: 0.14, browUp: 0.3, open: 0.94, lookX: 0.05, lookY: 0.55, yaw: 0.08, pitch: 0.12, roll: -0.03 }],
    [0.35, { smile: 0.5, cheek: 0.48, shut: 0.85, browUp: 0.52, browIn: 0.1, open: 1.04, wide: 0.06, lookY: 0.5, tear: 0.15 }, { shape: 'settle' }],
    [0.95, { smile: 0.72, cheek: 0.68, squint: 0.3, browUp: 0.36, lookX: 0.25, lookY: -0.12, yaw: 0.14, pitch: -0.04, roll: 0.07, tear: 0.3, shoulders: 0.15 }, { shape: 'settle' }],
    [1.85, { smile: 0.74, cheek: 0.7, squint: 0.32, roll: 0.09, lookY: -0.15 }]];
const AZ_F6_DTR = [[0, { smile: 0.36, cheek: 0.3, browUp: 0.3, browIn: 0.12, lookX: -0.55, lookY: 0.3, yaw: -0.25, roll: -0.05, shut: 1 }], [1.85, { smile: 0.44, cheek: 0.36, roll: -0.07, tear: 0.12 }]];
function azSofaBg(ctx, cam, t, key) { soft(ctx, key, 6, x => layer(x, cam, 0.35, () => { x.save(); x.translate(540, 900); x.scale(1.25, 1.25); x.translate(-640, -760); azRoom(x, t, { photos: false }); x.restore(); })); }
shot(AZ_F6_B, AZ_F6_C, (ctx, lt, t) => {
    const cam = { z: 1.0 + 0.03 * lt, x: 0, y: 0, r: 0 };
    azSofaBg(ctx, cam, t, 'f6bbg');
    ctx.fillStyle = 'rgba(255,170,110,0.16)'; ctx.fillRect(0, 0, W, H);
    // her daughter beside her, nearer the window, soft (out of focus), watching her remember
    soft(ctx, 'f6bdtr', 7, x => stCU(x, cam, { P: AZ_DTR, ex: azEx(AZ_F6_DTR, lt, [1.2]), Lt: AZ_LT.goldL, t: lt + 29, cx: 1000, cy: 760, s: 1.55, twist: -0.35, lean: -0.05, armL: null, armR: null }));
    const ex = azEx(AZ_F6_MOM, lt, [0.62, 1.6]);
    stCU(ctx, cam, { P: AZ_MOM, ex, Lt: AZ_LT.gold, t: lt + 31, cx: 450, cy: 860, s: 1.85, twist: 0.12, lean: 0.03, armL: null, armR: null });
    // a warm bounce from the album on her lap
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 450, 1500, 20, 700, [[0, 'rgba(255,210,150,0.3)'], [1, 'rgba(255,210,150,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: AZ_F6_POST, name: 'F6b she remembers' });

// ---------------------------------------------------------------- F6c · the page turns: her daughter, today
shot(AZ_F6_C, AZ_F6_D, (ctx, lt, t) => {
    const flip = easeInOut(clamp((lt - 0.12) / 0.62), 2.2);
    // the print of her daughter (right page of B): her finger comes to it and stops short, hovering
    const pr = azAlbPt(0.5, 0.48, 'R'), en = easeOut(clamp((lt - 0.95) / 0.5), 2.2), hov = 10 * Math.sin(lt * 5);
    const zz = 1.08 + 0.22 * easeInOut(clamp((lt - 0.7) / 1.1), 2), fxx = lerp(540, 720, easeInOut(clamp((lt - 0.6) / 0.9), 2));
    azAlbumShot(ctx, t, lt, { z: zz, fx: fxx, fy: 800, flip, hand: lt > 0.9 ? { x: pr[0] - 40, y: pr[1] + 230 + hov, rot: -0.3, ox: 160 * (1 - en), oy: 380 * (1 - en), lift: 1 } : null });
}, { post: AZ_F6_POST, name: 'F6c her daughter today' });

// ---------------------------------------------------------------- F6d · polite blankness
const AZ_F6_BLANK = [[0, { smile: 0.12, cheek: 0.1, browUp: 0.22, browIn: 0.06, open: 0.96, lookX: 0.05, lookY: 0.55, yaw: 0.08, pitch: 0.12 }],
    [0.45, { browIn: 0.22, browUp: 0.3, lookY: 0.5, press: 0.06 }],
    [0.95, { smile: 0.3, cheek: 0.24, shut: 1, browUp: 0.36, browIn: 0.08, press: 0, lookX: 0.6, lookY: -0.12, yaw: 0.22, pitch: -0.02, roll: 0.05 }, { shape: 'settle' }],
    [1.85, { smile: 0.32, cheek: 0.26, roll: 0.06 }]];
const AZ_F6_DTR2 = [[0, { smile: 0.4, cheek: 0.34, browUp: 0.36, browIn: 0.16, lookX: -0.55, lookY: 0.32, yaw: -0.25, roll: -0.05, shut: 1 }], [1.85, { smile: 0.34, browIn: 0.28, roll: -0.04 }]];
shot(AZ_F6_D, AZ_F6_END, (ctx, lt, t) => {
    const cam = { z: 1.0 + 0.03 * lt, x: 0, y: 0, r: 0 };
    azSofaBg(ctx, cam, t, 'f6dbg');
    ctx.fillStyle = 'rgba(200,160,130,0.1)'; ctx.fillRect(0, 0, W, H);
    soft(ctx, 'f6ddtr', 7, x => stCU(x, cam, { P: AZ_DTR, ex: azEx(AZ_F6_DTR2, lt, [0.4]), Lt: AZ_LT.goldL, t: lt + 37, cx: 1000, cy: 760, s: 1.55, twist: -0.35, lean: -0.05, armL: null, armR: null }));
    stCU(ctx, cam, { P: AZ_MOM, ex: azEx(AZ_F6_BLANK, lt, [0.7]), Lt: AZ_LT.day, t: lt + 41, cx: 450, cy: 860, s: 1.85, twist: 0.12, lean: 0.03, armL: null, armR: null });
}, { post: { grade: AZ_GR.cool, vig: 0.82, bloom: 0.06, grain: 0.07 }, name: 'F6d polite blankness' });
