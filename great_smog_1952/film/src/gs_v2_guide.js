// ============================================================================
// V2 · 26.866 - 31.343 · GUIDED ON FOOT. He walks: every boot is put down on the road and stays there until the other one has
// the weight; the camera travels with him. Three set-ups on the beat: the light coming (front, far), alongside at the
// height of his hip (his whole stride, the bus nosing after him), and close in front as he checks the bus is following.
// ============================================================================
'use strict';
const GS_GT0 = GS_T(16, 1), gsGuideS = t => { const q = t - GS_GT0; return 0.74 * q + 0.018 * Math.sin(q * 5.1); };   // metres walked
const gsGuideP = () => gsHarryFig({ skin: GS_SKIN.harryS, mask: true, maskCol: '#dcd4c0' });
const GS_GWALK = s => ({ s: s + 0.1, L: 0.46, duty: 0.63, lift: 0.055, width: 0.075 });
function gsGuideFront(ctx, t, o) {
    const s = gsGuideS(t), gv = Object.assign({}, GSV), hh = gsHandheld(t, 1.5, 2), cz = 46 - s; Object.assign(GSV, { f: 1000, camZ: cz, eye: o.eye + hh[1], camX: (o.camX || 0) + hh[0], vx: 540, vy: o.vy }); const Zh = cz + o.zh, Zb = cz + o.zb, xb = o.xb ?? -1.0, xh = -0.14; let L = [];
    gsStreet(ctx, t, { smog: 1, vis: o.vis, air: '#5e4e26', smoke: false, street: c => { L = gsStreetLife(c, t, { smog: 1, mainBus: false, crossers: false, banks: c2 => gsSmogBanks(c2, t * 2, { col: '#5a4a22', k: 0.8 }), banksZ: Zb + 1.5 }); } });
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(128,112,82)'; ctx.fillRect(0, 0, W, H); ctx.restore(); gsHalos(ctx, L.filter(l => l.z > Zb + 3 && l.z < cz + 30 && !l.small), 1);
    GSAIR = { col: '#4a3c1c', vis: o.vis * 1.25, k: 0.92 }; const jolt = Math.sin(t * 9) * 0.006; gsFogged(ctx, Zb, c => gsBus(c, t, xb, Zb, { lamps: true }), { slot: 7 }); const sb = gsS(Zb), lk = o.lk ?? 1;
    for (const k of [0.17, 0.83]) { const x = gsX(xb + 2.29 * k, Zb), y = gsY(0.82 + jolt, Zb); gsBeam(ctx, t, x, y, Math.PI / 2 + (x < 540 ? 0.35 : -0.35), sb * 4.4, 0.5, 0.5 * lk); glow(ctx, x, y, sb * 1.0, '#ffe0a0', 0.45 * lk); glow(ctx, x, y, sb * 0.28, '#ffffff', 0.35 + 0.6 * lk); }
    glow(ctx, gsX(xb + 1.14, Zb), gsY(3.75, Zb), sb * 1.5, '#ffd080', 0.35); gsFogSprites(ctx, t, { n: 20, a: 0.3, seed: 40, y0: 500, y1: 1500, r0: 200, r1: 440, v: 60, col: '#857036' });
    const sw = Math.sin((t - GS_GT0) * 2.1), swH = Math.sin((t - GS_GT0) * 2.1 - 0.35), bk = o.back || 0, tor = { T: null }, Lh = { x: 0.4, key: '#f0d8a0', amb: '#2e2614', rim: '#fff0c0', rimK: 1.5, k: 1 }, S = gsS(Zh), gy = gsY(0, Zh);
    contactShadow(ctx, gsX(xh, Zh), gy, 0.42 * S, 0.55);
    gsActor(ctx, { X: xh, Z: Zh, H: 1.76, h: 0.05 + 0.03 * sw, P: gsGuideP(), walk: GS_GWALK(s), lean: 0.07, twist: 0.05 + 0.05 * sw + 0.12 * bk, brate: 2.6, head: { yaw: lerp(0.16 * swH, 0.52, bk), pitch: lerp(0.13, 0.02, bk), fwd: 0.02 }, gaze: [lerp(0.35 * swH, 0.7, bk), lerp(0.35, 0.05, bk)], ex: { squint: 0.35, browIn: 0.85, browUp: 0.35, pallor: 0.35 },
        armR: { t: [0.34, -0.23 + 0.012 * Math.sin(t * 4.2), -0.1 + 0.035 * sw], pose: 'grip', dorsal: [0.5, 0.6, -0.7], pole: [-0.7, -0.6, -0.55], over: true, prop: (c, x, y, a, s_) => gsHeldTorch(c, x, y, a, s_, Math.PI / 2 - 0.1 - 0.42 * sw, tor) },
        armL: bk > 0.02 ? { t: gsV.mix([0.1, -0.5, 0.24], [0.02, -0.12, 0.5], bk), pose: 'open', dorsal: [lerp(0.3, 1, bk), 0.1, lerp(1, 0.3, bk)], pole: [-0.5, -0.8, 0.5], da: 0.14 * Math.sin(t * 6.5) * bk, over: true } : { t: [0.1 + 0.05 * Math.sin(t * 2.2), -0.5, 0.24], pose: 'relax', dorsal: [0.4, 0.1, 1], over: true } }, Lh, t);
    if (tor.T) gsBeam(ctx, t, tor.T[0], tor.T[1], tor.T[2], S * 1.9, 0.42, 0.9);
    { const g = ctx.createLinearGradient(0, gy - 40, 0, gy + 380); g.addColorStop(0, 'rgba(100,84,42,0)'); g.addColorStop(1, 'rgba(100,84,42,0.75)'); ctx.fillStyle = g; ctx.fillRect(0, gy - 40, W, H); }
    gsFogSprites(ctx, t, { n: 26, a: 0.4, seed: 52, y0: gy + 40, y1: Math.max(gy + 360, H), r0: 170, r1: 340, v: 70, flat: 0.5, col: '#7e6a34' }); Object.assign(GSV, gv); gsSootSpecks(ctx, t, 60); }
// alongside: the picture plane is parallel to his path. World X runs with the walk; the camera tracks at his speed with a lag
function gsGuideSide(ctx, t, lt, dur) {
    const s = gsGuideS(t), u = lt / dur, gv = Object.assign({}, GSV), hh = gsHandheld(t, 2.2, 5), X = s, f = 1340; Object.assign(GSV, { f, camX: X + 0.02 + 0.1 * u + hh[0], camZ: 0.1 * u, eye: 0.98 + hh[1], vx: 540, vy: 800 }); const Zh = 2.75;
    GSAIR = { col: '#5a4a24', vis: 5.2, k: 1 }; gsMurk(ctx, t, '#6e5c2c', '#2c220e');
    // the far side of the road: house fronts parallel to us, lamps burning at noon
    const Zw = 9.5; const F = GS_LEFT.slice(1, 5); let x0 = -9; F.forEach(b => { gsFront(ctx, gsBuildingTex(Object.assign({ sky: '#6a6040', litAll: true }, b.B)), x0 + b.len / 2, Zw, b.len, gsBuildingTex(Object.assign({ sky: '#6a6040', litAll: true }, b.B)).height / GS_PPM); x0 += b.len; });
    { const c = pooled('gsSideRoad', W, H), x = c.getContext('2d'), y0 = gsY(0, 8.2); x.clearRect(0, 0, W, H); x.fillStyle = lg(x, 0, y0, 0, H, [[0, '#6a5c38'], [0.35, '#5e5232'], [1, '#3e3622']]); x.fillRect(0, y0, W, H); x.fillStyle = '#6e6242'; x.fillRect(0, y0 - 0.13 * gsS(8.2), W, 0.13 * gsS(8.2));
      // tarmac grain, wet patches and setts scroll with the ground, by depth
      const r = rngFrom(12); for (let k = 0; k < 900; k++) { const Z = 1.75 + Math.pow(r(), 1.6) * 6.4, wx = r() * 9, xx = ((wx - GSV.camX) % 9 + 13.5) % 9 - 4.5, S = f / (Z - GSV.camZ), px = 540 + xx * S, py = gsY(0, Z); x.fillStyle = `rgba(${r() < 0.55 ? '12,10,6' : '190,166,110'},${0.1 + r() * 0.16})`; x.fillRect(px, py, S * (0.02 + 0.07 * r()), Math.max(1, S * 0.012)); }
      for (let k = 0; k < 26; k++) { const Z = 2 + r() * 5.5, wx = r() * 9, xx = ((wx - GSV.camX) % 9 + 13.5) % 9 - 4.5, S = f / (Z - GSV.camZ); x.fillStyle = `rgba(226,190,112,${0.05 + 0.08 * r()})`; ellipse(x, 540 + xx * S, gsY(0, Z), S * (0.2 + 0.5 * r()), S * 0.025); x.fill(); } ctx.drawImage(c, 0, 0); }
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(150,130,92)'; ctx.fillRect(0, 0, W, H); ctx.restore(); for (const lx of [-3.2, 3.4, 10]) { const x = gsX(lx, 8), y = gsY(4.4, 8); glow(ctx, x, y, 360, '#ffce7a', 0.4); glow(ctx, x, y, 50, '#fff2c8', 0.6); }
    gsFogSprites(ctx, t, { n: 22, a: 0.36, seed: 33, y0: 100, y1: 1200, r0: 240, r1: 460, v: -60, col: '#7a6630' });
    // the bus: its nose a car's length behind him, rocking on its springs
    const Zb = 4.0, nose = X - 0.78, jolt = 0.008 * Math.sin(t * 8.4) + 0.005 * Math.sin(t * 13.1), tex = gsBusSideTex({ lamps: true }), sb = gsS(Zb); GSAIR = { col: '#5a4a24', vis: 8, k: 1 };
    gsFogged(ctx, Zb, c => { contactShadow(c, gsX(nose - 3, Zb), gsY(0, Zb), 3.4 * sb, 0.5); c.save(); c.translate(gsX(nose, Zb), gsY(4.37 + jolt, Zb)); c.rotate(0.002 * Math.sin(t * 5)); c.drawImage(tex, -8.38 * sb, 0, 8.38 * sb, 4.37 * sb); // the half cab: the driver at his window, leaning forward to see
        c.fillStyle = '#15100c'; c.beginPath(); c.roundRect(-1.0 * sb, 2.22 * sb - 0.0, 0.72 * sb, 0.78 * sb, 0.06 * sb); c.fill(); c.fillStyle = lg(c, 0, 2.2 * sb, 0, 3 * sb, [[0, '#a98a4c'], [1, '#4a3a1e']]); c.beginPath(); c.roundRect(-0.96 * sb, 2.26 * sb, 0.64 * sb, 0.7 * sb, 0.05 * sb); c.fill(); c.fillStyle = '#241a12'; ellipse(c, -0.56 * sb, 2.58 * sb, 0.12 * sb, 0.15 * sb); c.fill(); c.fillRect(-0.72 * sb, 2.44 * sb, 0.32 * sb, 0.07 * sb); c.beginPath(); c.ellipse(-0.64 * sb, 2.98 * sb, 0.26 * sb, 0.26 * sb, 0, Math.PI, 0); c.fill();
        c.fillStyle = '#c8c0a8'; ellipse(c, -0.06 * sb, 3.52 * sb, 0.07 * sb, 0.13 * sb); c.fill(); c.restore(); }, { slot: 7 });
    { const x = gsX(nose, Zb), y = gsY(0.85 + jolt, Zb); gsBeam(ctx, t, x, y, 0.16, sb * 3.6, 0.34, 0.75); glow(ctx, x, y, sb * 0.7, '#ffe0a0', 0.6); }
    const q = t - GS_GT0, sw = Math.sin(q * 2.1), tor = { T: null }, S = gsS(Zh), gy = gsY(0, Zh), Lh = { x: -0.45, key: '#f0d8a0', amb: '#2e2614', rim: '#fff0c0', rimK: 1.6, k: 1 };
    contactShadow(ctx, gsX(X, Zh), gy, 0.5 * S, 0.55);
    gsActor(ctx, { X, Z: Zh, H: 1.76, h: 1.2, P: gsGuideP(), walk: GS_GWALK(s), lean: 0.09, twist: -0.1, brate: 2.6, head: { yaw: -0.3 + 0.1 * sw, pitch: 0.12, fwd: 0.03 }, gaze: [0.5, 0.35 + 0.1 * sw], ex: { squint: 0.35, browIn: 0.85, browUp: 0.35, pallor: 0.35 },
        armR: { t: [0.37, -0.25 + 0.015 * Math.sin(t * 4.2), 0.0], pose: 'grip', dorsal: [0.1, 0.7, -1], pole: [-0.7, -0.7, -0.3], over: true, prop: (c, x, y, a, s_) => gsHeldTorch(c, x, y, a, s_, 0.42 + 0.2 * sw, tor) }, armL: { swing: 0 }, armK: 0.3 }, Lh, t);
    if (tor.T) gsBeam(ctx, t, tor.T[0], tor.T[1], tor.T[2], S * 1.7, 0.36, 1);
    gsFogSprites(ctx, t, { n: 20, a: 0.32, seed: 52, y0: gy + 60, y1: H + 60, r0: 170, r1: 340, v: -110, flat: 0.5, col: '#7e6a34' }); Object.assign(GSV, gv); gsSootSpecks(ctx, t, 60); }
gsReshoot(GS_T(16, 1), GS_T(17, 1), (ctx, lt, t, dur) => { const u = easeInOut(clamp(lt / dur), 1.5); gsGuideFront(ctx, t, { zh: lerp(3.8, 2.7, u), zb: lerp(8.0, 6.0, u), vis: lerp(4, 7.5, u), eye: 1.05, vy: lerp(860, 800, u), camX: lerp(-0.3, -0.12, u), lk: smooth(span(lt, 0.25, 1.1)) }); }, { post: GSP.dark });
gsReshoot(GS_T(17, 1), GS_T(17, 4), (ctx, lt, t, dur) => gsGuideSide(ctx, t, lt, dur), { post: GSP.dark });
shot(GS_T(17, 4), GS_T(18, 3), (ctx, lt, t, dur) => { const u = lt / dur, bk = smooth(span(lt, 0.22, 0.6)) * (1 - smooth(span(lt, 1.02, 1.32))); gsGuideFront(ctx, t, { zh: lerp(2.0, 1.86, u), zb: lerp(5.2, 4.8, u), vis: 9, eye: 1.18, vy: 800, xb: -0.86, camX: lerp(0.02, -0.12, u), back: bk }); }, { post: GSP.dark, v2: 1 });
