// ============================================================================
// ALZHEIMER'S final · F5 (22.154 - 29.538) · the hallway at night: her own home turns strange (music: "strange").
//   F5a 22.154  behind her, following: she pads down the moonlit hall with her robe tied; a line of lamplight under
//               her daughter's door at the far end
//   F5b 24.000  (Fm) she stops: the hall pulls away from her (dolly-zoom), more doors than there should be
//   F5c 24.923  her face, lost; the stretched hall behind her; her eyes search the doors
//   F5d 25.846  (A♭) the family photographs: the faces fade from them, the newest first (her daughter, then the little
//               girl); the wedding stays (old memories last longer)
//   F5e 27.231  her eyes on the photographs
//   F5f 27.692  (E7♭9) high and wide: the floor turns under her, the hall swims
//   F5g 28.615  warm light from her daughter's door; a hand on her shoulder; she comes back to herself
// ============================================================================
'use strict';
const AZ_F5 = BM.bars[12], AZ_F5_B = BM.bars[13], AZ_F5_C = 24.923, AZ_F5_D = BM.bars[14], AZ_F5_E = 27.231, AZ_F5_F = BM.bars[15], AZ_F5_G = 28.615, AZ_F5_END = BM.bars[16];
const AZ_LT_MOON = { x: 0.35, key: '#c8d6f2', amb: '#121828', rim: '#9ab4ff', rimK: 0.65, k: 0.86 };
const AZ_LT_LAMP = { x: 0.6, key: '#ffd2a4', amb: '#1e1a24', rim: '#ffc888', rimK: 0.85, k: 0.98 };
function azLtMix(A, B, u) { return { x: lerp(A.x, B.x, u), key: ttHex(mix(A.key, B.key, u)), amb: ttHex(mix(A.amb, B.amb, u)), rim: ttHex(mix(A.rim, B.rim, u)), rimK: lerp(A.rimK, B.rimK, u), k: lerp(A.k, B.k, u) }; }
// the picture swims: redraw a canvas in horizontal bands with a travelling sine offset
function azSwim(ctx, c, amp, t, band = 24) {
    if (amp < 0.3) { ctx.drawImage(c, 0, 0); return; }
    for (let y = 0; y < H; y += band) { const dx = amp * Math.sin(y * 0.006 + t * 3.1) + amp * 0.4 * Math.sin(y * 0.017 - t * 4.7); ctx.drawImage(c, 0, y, W, band, dx, y, W, band); }
}
const AZ_F5_POST = { grade: 'rgba(60,90,170,0.3)', vig: 0.72, bloom: 0.1, grain: 0.09 };

// ---------------------------------------------------------------- F5a · following her down the hall
shot(AZ_F5, AZ_F5_B, (ctx, lt, t) => {
    const cz = 10 + 30 * lt, zm = cz + 132, sway = 4 * Math.sin(t * 1.3);
    const C = azHall(ctx, t, { cz, dx: sway, dy: 2 * Math.sin(t * 2.1) });
    azHallMom(ctx, C, zm, t, { walk: true, x: -26 });
}, { post: AZ_F5_POST, name: 'F5a the hall' });

// ---------------------------------------------------------------- F5b · (Fm) the hall pulls away
shot(AZ_F5_B, AZ_F5_C, (ctx, lt, t) => {
    const st = easeInOut(clamp(lt / 0.85), 2), zm = 132 + 40 + 30 * 1.85, f = 1 - 0.42 * st, cz = zm - 132 * f;
    const c = pooled('f5b', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    const C = azHall(x, t, { cz, stretch: st, roll: 0.025 * Math.sin(t * 2.3) * st });
    azHallMom(x, C, zm, t, { walk: false, x: -26, rot: 0.02 * Math.sin(t * 1.7) });
    azSwim(ctx, c, 6 * st, t);
    ctx.fillStyle = `rgba(0,0,10,${0.25 * st})`; ctx.fillRect(0, 0, W, H);
}, { post: AZ_F5_POST, name: 'F5b the hall stretches' });

// ---------------------------------------------------------------- F5c · her face: lost
const AZ_F5_LOST = [[0, { browIn: 0.5, browUp: 0.58, wide: 0.14, press: 0.08, open: 1.08, lookX: -0.5, lookY: -0.05, yaw: -0.12, roll: 0.02, pitch: -0.04 }],
    [0.3, { lookX: 0.48, lookY: -0.1, yaw: 0.1, roll: -0.03 }, { shape: 'settle' }],
    [0.62, { lookX: -0.15, lookY: 0.05, yaw: -0.04, browIn: 0.58, browUp: 0.64, jaw: 0.03, press: 0.0 }, { shape: 'settle' }],
    [0.92, { lookX: -0.25, browIn: 0.6, jaw: 0.035 }]];
function azF5Back(ctx, cam, t, key, o) { soft(ctx, key, 4, x => layer(x, cam, 0.3, () => azHall(x, t, Object.assign({ rev: true, cz: 20, dy: 120 }, o)))); }
shot(AZ_F5_C, AZ_F5_D, (ctx, lt, t) => {
    const cam = { z: 1.0 + 0.05 * lt, x: 0, y: 0, r: 0.01 * Math.sin(t * 2) };
    azF5Back(ctx, cam, t, 'f5cbg', { stretch: 1, roll: 0.02 * Math.sin(t * 1.9) });
    ctx.fillStyle = 'rgba(4,6,14,0.25)'; ctx.fillRect(0, 0, W, H);
    const ex = azEx(AZ_F5_LOST, lt, [0.46]); ex.breath = (ex.breath || 0) + 0.4 * Math.sin(lt * 7);
    stCU(ctx, cam, { P: AZ_MOM, ex, Lt: AZ_LT_MOON, t: lt + 17, cx: 540, cy: 820, s: 1.8, twist: 0.0, lean: 0.02, armL: null, armR: null });
    glow(ctx, 900, 300, 700, '#9ab4ff', 0.12);
}, { post: AZ_F5_POST, name: 'F5c lost' });

// ---------------------------------------------------------------- F5d · (A♭) the photographs lose their faces
function azWallFrame(ctx, x, y, w, h, key, k, o = {}) {
    const b = Math.min(w, h) * 0.09, m = Math.min(w, h) * 0.07;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
    ctx.fillStyle = 'rgba(0,0,8,0.45)'; ctx.filter = 'blur(12px)'; ctx.fillRect(-w / 2 - b + 14, -h / 2 - b + 22, w + 2 * b, h + 2 * b); ctx.filter = 'none';
    ctx.fillStyle = lg(ctx, -w / 2 - b, -h / 2 - b, w / 2 + b, h / 2 + b, [[0, '#8a6a46'], [0.5, '#4a3622'], [1, '#2a1e12']]); ctx.fillRect(-w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b);
    ctx.strokeStyle = 'rgba(255,230,190,0.25)'; ctx.lineWidth = 2; ctx.strokeRect(-w / 2 - b + 3, -h / 2 - b + 3, w + 2 * b - 6, h + 2 * b - 6);
    ctx.fillStyle = '#d8d0c0'; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.drawImage(azFadedPrint(key, k), -w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-w / 2 + m, -h / 2 + m, w - 2 * m, 4);
    // glass: a cold reflection band
    ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip(); ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = lg(ctx, -w / 2, -h / 2, w / 2, h / 2, [[0, 'rgba(180,200,255,0.0)'], [0.42, 'rgba(180,200,255,0.0)'], [0.5, 'rgba(200,215,255,0.22)'], [0.62, 'rgba(180,200,255,0.0)']]); ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore();
    ctx.restore();
}
shot(AZ_F5_D, AZ_F5_E, (ctx, lt, t) => {
    const px = -40 * lt, z = 1.0 + 0.03 * lt;
    ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540 + px, -900);
    // the wall: wallpaper stripes over panelling, moonlight across it
    ctx.fillStyle = lg(ctx, 0, 0, W, H, [[0, '#2e3a52'], [1, '#1a2236']]); ctx.fillRect(-200, -200, W + 400, H + 400);
    for (let x = -200; x < W + 200; x += 54) { ctx.fillStyle = 'rgba(150,170,215,0.07)'; ctx.fillRect(x, -200, 6, 1700); ctx.fillRect(x + 16, -200, 2, 1700); }
    ctx.fillStyle = 'rgba(6,8,16,0.4)'; ctx.fillRect(-200, 1640, W + 400, 600); ctx.fillStyle = 'rgba(170,186,220,0.3)'; ctx.fillRect(-200, 1634, W + 400, 8);
    ttGrime(ctx, -200, -200, W + 400, H + 400, 0.1, 29, 1.2);
    // the newest first: her daughter grown up, then the little girl; the wedding stays
    const fDtr = easeInOut(clamp((t - 25.95) / 0.7), 2), fKid = easeInOut(clamp((t - 26.45) / 0.65), 2);
    azWallFrame(ctx, 330, 760, 380, 456, 'wedding', 0, { rot: -0.015 });
    azWallFrame(ctx, 800, 860, 290, 348, 'dance', fKid, { rot: 0.02 });
    azWallFrame(ctx, 560, 1330, 320, 384, 'dtr', fDtr, { rot: -0.01 });
    // the moonlight: a slanting window-shaped patch that keeps the wedding photograph lit
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(26px)'; ctx.fillStyle = 'rgba(150,180,240,0.3)';
    ctx.beginPath(); ctx.moveTo(80, 420); ctx.lineTo(620, 340); ctx.lineTo(700, 1120); ctx.lineTo(160, 1200); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,10,0.18)'; ctx.fillRect(0, 0, W, H);
}, { post: AZ_F5_POST, name: 'F5d the photographs' });

// ---------------------------------------------------------------- F5e · her eyes on them
const AZ_F5_EYES = [[0, { browIn: 0.56, browUp: 0.62, open: 1.06, wide: 0.08, lookX: 0.55, lookY: -0.05, yaw: 0.1, tear: 0.35, press: 0.12 }], [0.46, { lookX: 0.4, lookY: 0.08, tear: 0.45 }]];
shot(AZ_F5_E, AZ_F5_F, (ctx, lt, t) => {
    const cam = { z: 1.0 + 0.05 * lt, x: 0, y: 0, r: 0 };
    azF5Back(ctx, cam, t, 'f5ebg', { stretch: 0.6 });
    ctx.fillStyle = 'rgba(4,6,14,0.35)'; ctx.fillRect(0, 0, W, H);
    stCU(ctx, cam, { P: AZ_MOM, ex: azEx(AZ_F5_EYES, lt, []), Lt: AZ_LT_MOON, t: lt + 19, cx: 560, cy: 1060, s: 4.2, twist: 0.05, lean: 0.0, armL: null, armR: null });
    // only a band of moonlight across her eyes (from a door ajar); the rest of the face in the dark
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, 620, 0, 1340, [[0, '#2a3040'], [0.3, '#ffffff'], [0.62, '#ffffff'], [1, '#2a3040']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: AZ_F5_POST, name: 'F5e her eyes' });

// ---------------------------------------------------------------- F5f · (E7♭9) the floor turns; the hall swims
shot(AZ_F5_F, AZ_F5_G, (ctx, lt, t) => {
    const u = easeInOut(clamp(lt / 0.8), 2), roll = 0.2 * u + 0.025 * Math.sin(t * 3.3);
    const c = pooled('f5f', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    x.save(); x.translate(540, 960); x.scale(1.25, 1.25); x.translate(-540, -960);
    const C = azHall(x, t, { cz: 0, eye: 215, dy: -160, roll, stretch: 0.35 + 0.15 * Math.sin(t * 1.6) });
    x.save(); x.translate(C.vx, C.vy); x.rotate(roll); x.translate(-C.vx, -C.vy); azHallMom(x, C, 300, t, { walk: false, rot: 0.06 * Math.sin(t * 2.4) }); x.restore();
    x.restore();
    azSwim(ctx, c, 10 * u, t);
    ctx.fillStyle = `rgba(0,0,10,${0.2 + 0.15 * u})`; ctx.fillRect(0, 0, W, H);
}, { post: AZ_F5_POST, name: 'F5f the floor turns' });

// ---------------------------------------------------------------- F5g · lamplight, a hand on her shoulder
const AZ_F5_HAND = [[0, { browIn: 0.55, browUp: 0.6, wide: 0.1, open: 1.06, lookX: -0.35, lookY: -0.05, yaw: -0.08, jaw: 0.03 }],
    [0.24, { lookX: 0.5, lookY: 0.05, yaw: 0.12, browIn: 0.5, browUp: 0.62 }, { shape: 'settle' }],
    [0.42, { lookX: 0.62, lookY: 0.42, yaw: 0.2, roll: 0.06, pitch: 0.06, browIn: 0.3, browUp: 0.4, jaw: 0.0 }, { shape: 'settle' }],
    [0.7, { smile: 0.3, cheek: 0.3, shut: 0.9, browIn: 0.12, browUp: 0.3, wide: 0, open: 0.9, lookY: 0.3, roll: 0.09, tear: 0.2 }, { shape: 'settle' }],
    [0.92, { smile: 0.34, cheek: 0.32, roll: 0.1 }]];
shot(AZ_F5_G, AZ_F5_END, (ctx, lt, t) => {
    const cam = { z: 1.0 + 0.03 * lt, x: 0, y: 0, r: 0 }, lu = easeOut(clamp(lt / 0.3), 2);
    azF5Back(ctx, cam, t, 'f5gbg', { stretch: 0.15 * (1 - lu), lamp: 0 });
    ctx.fillStyle = 'rgba(4,6,14,0.25)'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 1100, 700, 40, 1100, [[0, `rgba(255,180,100,${0.5 * lu})`], [1, 'rgba(255,180,100,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    const ex = azEx(AZ_F5_HAND, lt, [0.6]);
    const M = stCU(ctx, cam, { P: AZ_MOM, ex, Lt: azLtMix(AZ_LT_MOON, AZ_LT_LAMP, lu), t: lt + 23, cx: 470, cy: 800, s: 1.85, twist: 0.08, lean: 0.02, armL: null, armR: null });
    // her daughter's hand comes to rest on her shoulder (Mom's left, screen right), over the knit
    const en = easeOut(clamp((lt - 0.12) / 0.26), 2.4), rot = Math.PI + (window.F5R ?? 0.8), ho = { x: (window.F5X ?? 800) + 260 * (1 - en), y: (window.F5Y ?? 1250) - 320 * (1 - en), s: 1.6, rot: rot - 0.15 * (1 - en), skin: AZ_SKIN.dtr, young: true, cuff: AZ_DTR.knit, grip: 0.3, spread: 0.08, armLen: 430, lx: 0.6, t, warm: 0.6 * lu };
    if (en > 0.01) { azHandShadow(ctx, ho, -22, 26, 14, 0.4 * en); azHandBack(ctx, ho); }
    glow(ctx, 1080, 760, 640, '#ffc888', 0.18 * lu);
}, { post: { grade: 'rgba(120,100,170,0.24)', vig: 0.78, bloom: 0.1, grain: 0.08 }, name: 'F5g a hand on her shoulder' });
