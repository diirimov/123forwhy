// ============================================================================
// THE GREAT SMOG OF LONDON · ZERO VISIBILITY and THE BLIND CITY (21.492 - 34.030)
// ============================================================================
'use strict';
Object.assign(GSP, { dark: { grade: 'rgba(110,84,20,0.24)', vig: 1.0, grain: 0.09 } });
function gsMurk(ctx, t, a = '#8a7a44', b = '#3e3418') { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, b], [0.5, a], [1, ttHex(mix(a, b, 0.6))]]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
// a chrome 1950s hand torch, lens at +x
function gsTorch(c, s) { c.save(); c.scale(s, s); c.strokeStyle = TT_INK; c.lineWidth = 4; c.fillStyle = lg(c, 0, -14, 0, 14, [[0, '#f4f2ea'], [0.4, '#a8a69e'], [1, '#4a4844']]); c.beginPath(); c.roundRect(-46, -13, 96, 26, 6); c.fill(); c.stroke(); c.beginPath(); c.moveTo(48, -13); c.lineTo(76, -25); c.lineTo(84, -25); c.lineTo(84, 25); c.lineTo(76, 25); c.lineTo(48, 13); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fffbe0'; c.beginPath(); c.ellipse(85, 0, 7, 23, 0, 0, TAU); c.fill(); c.restore(); }
// a volumetric beam: a soft cone with drifting smoke in it
function gsBeam(ctx, t, x, y, ang, len, spread, k, colr = '255,236,180') { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.translate(x, y); ctx.rotate(ang); for (let q = 0; q < 16; q++) { const sp = spread * (0.12 + q * 0.066), g = ctx.createLinearGradient(0, 0, len, 0); g.addColorStop(0, `rgba(${colr},${0.115 * k})`); g.addColorStop(0.35, `rgba(${colr},${0.046 * k})`); g.addColorStop(1, `rgba(${colr},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(len, -len * sp); ctx.lineTo(len, len * sp); ctx.lineTo(0, 6); ctx.fill(); }
    const r = rngFrom(71); for (let q = 0; q < 14; q++) { const u = (r() + t * (0.1 + r() * 0.15)) % 1, rad = len * (0.05 + 0.16 * u); ctx.globalAlpha = 0.16 * k * Math.sin(u * Math.PI); ctx.drawImage(gsPuffSprite('#fff0c0', q % 3), u * len - rad, (r() - 0.5) * u * len * spread * 1.6 - rad, rad * 2, rad * 2); } ctx.restore(); glow(ctx, x, y, 150, '#fff2c8', 0.8 * k); glow(ctx, x, y, 34, '#ffffff', k); }
// ---------------------------------------------------------------- Z1 · 21.492 - 22.836 · HE STEPS DOWN
// From the lit platform into nothing: the smog takes his boots, then his knees.
shot(GS_T(13, 1), GS_T(13, 4), (ctx, lt, t, dur) => {
    const u = lt / dur, q = { xL: -3.55, Z: 9 }, gv = Object.assign({}, GSV); Object.assign(GSV, { camZ: lerp(6.15, 5.7, smooth(u)), eye: 1.75, camX: lerp(-3.05, -3.35, smooth(u)), vx: 520, vy: 830 });
    const P = gsHarryFig(), st = easeInOut(clamp((lt - 0.12) / 0.75), 2), X = lerp(q.xL + 0.52, q.xL + 0.18, st), Z = lerp(q.Z + 0.1, q.Z - 0.75, st), h = GS_PLAT.h * (1 - smooth(span(st, 0.35, 0.8))), s = gsS(Z) * 1.55 / 990; let L = [];
    gsStreet(ctx, t, { smog: 1, vis: 4.2, air: '#80703c', street: c => { L = gsStreetLife(c, t, { smog: 1, mainBus: false, crossers: false, extra: [{ z: q.Z, fn: (c2, li) => gsBusRear(c2, t, q.xL, q.Z, { lights: li }) }] }); } }); gsHalos(ctx, L.filter(l => l.z < 40), 1);
    glow(ctx, gsX(q.xL + 0.6, q.Z), gsY(1.5, q.Z), 520, '#ffd080', 0.4);
    const wk = Math.sin(st * Math.PI);
    ttFigure(ctx, gsX(X, Z), gsY(h, Z), s, P, { dir: -1, turn: 0.35, lean: 0.06 + 0.06 * wk, hy: 16 * wk, footN: [60 * Math.sin(st * 6.3), -60 * wk], footF: [-50 * Math.sin(st * 6.3), 0], handN: [150 - 60 * u, 200], handF: [lerp(-150, -60, st), lerp(60, 330, st)], curlN: 0.3, curlF: 1.0, headTurn: 0.1, headY: 18, ex: { lookY: 0.7, pitch: 0.2, browIn: 0.8, browUp: 0.5, squint: 0.2, pallor: 0.3, jaw: 0.1 } }, { x: 0.4, key: '#f0dcae', amb: '#3a3020', rim: '#ffd490', rimK: 1, k: 1 }, t);
    // the ground fog boils up over his legs
    const gy = gsY(0, Z); gsFogSprites(ctx, t, { n: 46, a: 0.9, seed: 77, y0: gy - 250 * smooth(u * 1.3), y1: gy + 420, r0: 170, r1: 330, v: 80, flat: 0.6, col: '#8c7a42' }); gsFogSprites(ctx, t, { n: 18, a: 0.35, seed: 14, y0: 200, y1: 1300, r0: 200, r1: 420, v: 60, col: '#8c7a42' });
    { const fx = gsX(X, Z), r = rngFrom(5); for (let k = 0; k < 22; k++) { const rad = 90 + 90 * r(), a = smooth(span(st, 0.3, 0.9)); ctx.globalAlpha = 0.85 * a; ctx.drawImage(gsPuffSprite('#8c7a42', k % 3), fx + (r() - 0.5) * 420 + Math.sin(t * 1.6 + k) * 24 - rad, gy - 210 + r() * 260 - rad * 0.6, rad * 2, rad * 1.2); } ctx.globalAlpha = 1; }
    gsFogSprites(ctx, t, { n: 16, a: 0.7, seed: 31, y0: -60, y1: 330, r0: 220, r1: 420, v: 30, col: '#75652f' });
    Object.assign(GSV, gv); gsSootSpecks(ctx, t, 100);
}, { post: GSP.murk });
// ---------------------------------------------------------------- Z2 · 22.836 - 24.627 · HE CANNOT SEE HIS OWN SHOES (his eyes)
shot(GS_T(13, 4), GS_T(14, 4), (ctx, lt, t, dur) => {
    const u = lt / dur, fogK = smooth(span(lt, 0.05, 1.05)), stp = Math.sin(lt * 5) * 14, cam = { x: Math.sin(lt * 2) * 8, y: 0, z: 1.04 + 0.03 * u, r: 0.012 * Math.sin(lt * 2.2) };
    layer(ctx, cam, 1, () => {
        // wet setts under him
        ctx.fillStyle = '#3a3626'; ctx.fillRect(-100, -100, W + 200, H + 200); const r = rngFrom(6); for (let j = -1; j < 19; j++) for (let i = -1; i < 9; i++) { const x = i * 140 + (j % 2) * 70, y = j * 104, v = r(); ctx.fillStyle = lg(ctx, 0, y, 0, y + 96, [[0, ttHex(mix('#7a7050', '#a89a68', v))], [1, ttHex(mix('#3e3a28', '#565038', v))]]); ctx.beginPath(); ctx.roundRect(x + 5, y + 5, 130, 94, 24); ctx.fill(); ctx.fillStyle = 'rgba(240,226,170,0.22)'; ellipse(ctx, x + 50 + v * 20, y + 26, 30, 7); ctx.fill(); }
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, 540, 900, 330, 150); ctx.fill();
        // shoes, trouser legs, the hem of the jacket, the cash bag: foreshortened, from above
        for (const sd of [-1, 1]) { const fx = 540 + sd * 128, fy = 830 + sd * stp; ctx.strokeStyle = TT_INK; ctx.lineWidth = 6; ctx.fillStyle = lg(ctx, fx - 70, 0, fx + 70, 0, [[0, '#0c0a0c'], [0.45, '#4a4448'], [1, '#100c0e']]); smoothPath(ctx, [[fx - 58, fy + 130], [fx - 64, fy - 10], [fx - 40 + sd * 8, fy - 108], [fx + sd * 12, fy - 130], [fx + 42 + sd * 8, fy - 104], [fx + 64, fy], [fx + 58, fy + 130]], true, 0.2); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,240,190,0.4)'; ellipse(ctx, fx + sd * 10 - 12, fy - 72, 20, 26); ctx.fill(); ctx.strokeStyle = '#0a0808'; ctx.lineWidth = 5; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(fx - 24, fy + 10 + k * 22); ctx.lineTo(fx + 24, fy + 18 + k * 22); ctx.stroke(); }
            ctx.fillStyle = lg(ctx, fx - 130, 0, fx + 130, 0, [[0, '#101828'], [0.5, '#2c3a58'], [1, '#0e1422']]); smoothPath(ctx, [[fx - 78, fy + 92], [fx + 78, fy + 92], [fx + 118 - sd * 8, 1300], [fx + 150 - sd * 30, 1760], [fx - 150 - sd * 30, 1760], [fx - 118 - sd * 8, 1300]], true, 0.12); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = 'rgba(130,150,190,0.3)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(fx, fy + 100); ctx.quadraticCurveTo(fx + sd * 4, 1300, fx - sd * 14, 1700); ctx.stroke(); }
        ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, '#0e1422'], [0.5, '#25314c'], [1, '#0e1422']]); smoothPath(ctx, [[60, 2100], [150, 1640], [380, 1570], [700, 1570], [930, 1640], [1020, 2100]], true, 0.15); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(8,10,20,0.8)'; ctx.beginPath(); ctx.moveTo(548, 1572); ctx.lineTo(556, 2000); ctx.stroke(); for (const y of [1660, 1800]) { ctx.fillStyle = '#d8d4c8'; ellipse(ctx, 590, y, 17, 17); ctx.fill(); }
        ctx.fillStyle = lg(ctx, 760, 0, 1000, 0, [[0, '#8a5630'], [1, '#4a2a14']]); ctx.save(); ctx.translate(870, 1560 + stp * 0.6); ctx.rotate(0.12 + 0.03 * Math.sin(lt * 4)); ctx.beginPath(); ctx.roundRect(-120, -70, 240, 210, 24); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 6; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-120, 0); ctx.quadraticCurveTo(0, 50, 120, 0); ctx.stroke(); ctx.fillStyle = '#d8b060'; ctx.fillRect(-14, 18, 28, 32); ctx.restore();
        // the smog closes over them from the ground up
        ctx.globalAlpha = 1; const g = ctx.createLinearGradient(0, 0, 0, 1750), c = '138,122,68'; g.addColorStop(0, `rgba(${c},${0.55 + 0.44 * fogK})`); g.addColorStop(0.55, `rgba(${c},${0.18 + 0.8 * fogK})`); g.addColorStop(0.72, `rgba(${c},${0.55 * fogK})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(-100, -100, W + 200, 1900);
        gsFogSprites(ctx, t, { local: 1, n: 54, a: 0.25 + 0.6 * fogK, seed: 21, y0: 0, y1: 1280, r0: 180, r1: 380, v: 90, flat: 0.8, col: '#94824a' });
        // his hand goes down after them and dissolves too
        const hq = easeInOut(clamp((lt - 0.62) / 0.75), 2), hx = lerp(150, 400, hq), hy = lerp(1900, 1210, hq); if (hq > 0) { b5Hand(ctx, { x: hx, y: hy, ang: -1.02 + 0.1 * Math.sin(lt * 6), s: 1.35, flip: true, skin: GS_SKIN.harry, curl: [0.1, 0.12, 0.16, 0.22], tcurl: 0.1, tang: 0.6, spread: 0.4 }); gsArm(ctx, hx - 330, hy + 560, hx - 4, hy + 6, 140, 74, GS_NAVY, '#e6e2d8'); gsFogSprites(ctx, t, { local: 1, n: 20, a: 0.55 * smooth(span(hq, 0, 0.5)), seed: 90, y0: hy - 330, y1: hy - 60, r0: 120, r1: 260, v: 110, col: '#94824a' }); }
    }); gsSootSpecks(ctx, t, 90);
}, { post: GSP.murk });
// ---------------------------------------------------------------- Z3 · 24.627 - 25.522 · OUT OF NOWHERE
// A man in a trilby, a scarf over his mouth, comes out of the wall of smog at arm's length; both recoil.
shot(GS_T(14, 4), GS_T(15, 2), (ctx, lt, t, dur) => {
    const q = easeIn(clamp(lt / 0.44), 1.7), rec = easeOut(clamp((lt - 0.46) / 0.4), 2), al = smooth(span(lt, 0.02, 0.36)), sc = lerp(0.62, 1.72, q) - 0.14 * rec, x = lerp(620, 560, q) + 130 * rec, y = lerp(860, 760, q); gsMurk(ctx, t);
    glow(ctx, 260, 520, 420, '#ffd070', 0.35); gsFogSprites(ctx, t, { n: 24, a: 0.4, seed: 3, r0: 260, r1: 520, v: 50, col: '#9a884e' });
    const P = gsLondoner(7, { sex: 'm', P: { trilby: true, bowler: false, flatCap: false, hatCol: '#4a3e32', moustache: 0, mask: true, outfit: 'overcoat', coatCol: '#4a4440', eyeS: 1.08 } }), c = pooled('gsLoom', W, H), k = c.getContext('2d');
    ttFace(k, x, y, sc, P, Object.assign({}, TT_EX0, { yaw: lerp(0.1, 0.3, rec), roll: 0.02 + 0.07 * rec, wide: 0.9 * q, open: lerp(0.8, 1.2, q), browUp: 0.9 * q, browIn: 0.6, lookX: -0.1, shoulders: 0.7 * rec, pallor: 0.2 }), GS_LT_COUGH, t);
    // his hands come up
    if (rec > 0) for (const sd of [-1, 1]) { const hx = x + sd * 360, hy = lerp(1900, 1290, rec); b5Hand(k, { x: hx, y: hy, ang: -1.57 - sd * 0.12, s: 1.25, flip: sd > 0, skin: P.skin, curl: [0.08, 0.1, 0.12, 0.2], tcurl: 0.05, tang: 0.7, spread: 0.7 }); gsArm(k, hx + sd * 120, 2150, hx, hy + 8, 150, 78, '#4a4440', '#e8e2d4'); }
    k.globalCompositeOperation = 'source-atop'; k.fillStyle = `rgba(132,116,64,${0.95 * (1 - al)})`; k.fillRect(0, 0, W, H); k.globalCompositeOperation = 'source-over'; ctx.globalAlpha = smooth(span(lt, 0, 0.16)); ctx.drawImage(c, 0, 0); ctx.globalAlpha = 1;
    bd2Light(ctx, '#9a8e68', [{ x: 260, y: 520, r: 1300, c: '#ffe0a0', k: 0.7 }]); gsFogSprites(ctx, t, { n: 16, a: 0.42, seed: 9, y0: 900, y1: 1900, r0: 220, r1: 420, v: 140, col: '#94824a' }); gsSootSpecks(ctx, t, 100);
}, { post: GSP.murk });
// ---------------------------------------------------------------- Z4 · 25.522 - 26.866 · WHAT HE SEES
// First person: an arm held out, the fingertips already gone; shapes come up out of the yellow dark and sink back.
shot(GS_T(15, 2), GS_T(16, 1), (ctx, lt, t, dur) => {
    const u = lt / dur, bob = Math.sin(lt * 7) * 9; gsMurk(ctx, t, '#84733c', '#2e2610');
    glow(ctx, 720, 560 + bob * 0.4, 520, '#ffc860', 0.4 * (0.75 + 0.25 * Math.sin(t * 3))); glow(ctx, 720, 560 + bob * 0.4, 70, '#fff0c0', 0.6);
    const sil = (seed, x, s, t0, t1, d) => { const a = smooth(span(lt, t0, t0 + 0.35)) * (1 - smooth(span(lt, t1 - 0.3, t1))); if (a <= 0) return; const c = pooled('gsSil', W, H), k = c.getContext('2d'); ttFigure(k, x + d * lt * 60, 1500 + bob, s, gsLondoner(seed, {}), ttWalkPose(t, { cad: 0.7, step: 120, handN: [140, 180], handF: [110, 210], over: { dir: d, turn: 0.4, headY: 20 } }), GS_LT_STREET, t); k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(58,48,22,0.93)'; k.fillRect(0, 0, W, H); k.globalCompositeOperation = 'source-over'; ctx.save(); ctx.globalAlpha = 0.6 * a; ctx.filter = 'blur(7px)'; ctx.drawImage(c, 0, 0); ctx.restore(); };
    sil(41, 300, 0.78, 0, 0.8, 1); sil(52, 830, 0.95, 0.35, 1.25, -1); sil(63, 480, 0.66, 0.75, 1.6, 1);
    gsFogSprites(ctx, t, { n: 40, a: 0.5, seed: 15, r0: 240, r1: 520, v: 80, col: '#8e7c42' });
    const g = Math.sin(lt * 4.2), hx = 560 + g * 90, hy = 1120 + bob + Math.cos(lt * 3.1) * 36; b5Hand(ctx, { x: hx, y: hy, ang: -1.35 + g * 0.14, s: 1.5, flip: false, skin: GS_SKIN.harryS, curl: [0.06, 0.08, 0.12, 0.18].map((v, i) => v + 0.1 * Math.max(0, Math.sin(lt * 6 + i))), tcurl: 0.1, tang: 0.6, spread: 0.65 }); gsArm(ctx, 830, 2060, hx + 4, hy + 14, 190, 84, GS_NAVY, '#d8d2c0');
    gsFogSprites(ctx, t, { n: 24, a: 0.62, seed: 91, y0: hy - 440, y1: hy - 140, r0: 150, r1: 300, v: 120, col: '#8e7c42' }); gsSootSpecks(ctx, t, 130);
}, { post: GSP.dark });
// ---------------------------------------------------------------- the guide and his bus
// Harry walks up the middle of the road with a torch; the bus creeps after him, nose almost at his back; the camera backs
// away in front of them. d: 0 far .. 1 near
function gsGuide(ctx, t, lt, o) {
    const gv = Object.assign({}, GSV), adv = 0.85 * lt, cz = 46 - adv; Object.assign(GSV, { camZ: cz, eye: o.eye, camX: 0, vx: 540, vy: o.vy }); const Zh = cz + o.zh, Zb = cz + o.zb, xb = o.xb ?? -1.0, xh = o.xh ?? -0.05; let L = [];
    gsStreet(ctx, t, { smog: 1, vis: o.vis, air: '#5e4e26', smoke: false, street: c => { L = gsStreetLife(c, t, { smog: 1, mainBus: false, crossers: false, banks: c2 => gsSmogBanks(c2, t * 2, { col: '#5a4a22', k: 0.8 }), banksZ: Zb + 1.5 }); } });
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(128,112,82)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    gsHalos(ctx, L.filter(l => l.z > Zb + 3 && l.z < cz + 30 && !l.small), 1);
    GSAIR = { col: '#4a3c1c', vis: o.vis * 1.25, k: 0.92 }; const jolt = Math.sin(t * 9) * 0.006; gsFogged(ctx, Zb, c => gsBus(c, t, xb, Zb, { lamps: true }), { slot: 7 });
    const s = gsS(Zb), hl = [0.17, 0.83].map(k => [gsX(xb + 2.29 * k, Zb), gsY(0.82 + jolt, Zb)]);
    for (const [x, y] of hl) { gsBeam(ctx, t, x, y, Math.PI / 2 + (x < 540 ? 0.35 : -0.35), s * 4.4, 0.5, 0.6 * (o.lk ?? 1)); glow(ctx, x, y, s * 1.1, '#ffe0a0', 0.5 * (o.lk ?? 1)); glow(ctx, x, y, s * 0.3, '#ffffff', 0.4 + 0.6 * (o.lk ?? 1)); }
    glow(ctx, gsX(xb + 1.14, Zb), gsY(3.75, Zb), s * 1.5, '#ffd080', 0.35);
    gsFogSprites(ctx, t, { n: 22, a: 0.34, seed: 40, y0: 500, y1: 1500, r0: 200, r1: 440, v: 60, col: '#857036' });
    // Harry
    let T = null; const sw = Math.sin(t * 2.4), P = gsHarryFig({ skin: GS_SKIN.harryS, mask: true, maskCol: '#dcd4c0' }), Lh = { x: -0.35, key: '#f0d8a0', amb: '#2e2614', rim: '#fff0c0', rimK: 1.4, k: 1 };
    const pose = ttWalkPose(t, { cad: 0.82, step: 150, hy: -8, handN: [96 + 30 * sw, 262 + 8 * Math.cos(t * 2.4)], handF: [-110, 250], over: { dir: 1, turn: 0.3, headTurn: 0.12 * sw, headY: 14, curlN: 1.3, curlF: 0.35, ex: { squint: 0.4, browIn: 0.85, browUp: 0.3, lookX: 0.4 * sw, pallor: 0.35, lookY: 0.2 }, hold: (c, hN) => { c.save(); c.translate(hN[0] + 8, hN[1]); c.rotate(0.85 + 0.25 * sw); gsTorch(c, 0.95); const m = c.getTransform(); T = [m.a * 82 + m.e, m.b * 82 + m.f, Math.atan2(m.b, m.a)]; c.restore(); } } });
    contactShadow(ctx, gsX(xh, Zh), gsY(0, Zh), 0.5 * gsS(Zh), 0.5); ttFigure(ctx, gsX(xh, Zh), gsY(0, Zh), gsS(Zh) * 1.76 / 990, P, pose, Lh, t);
    if (T) gsBeam(ctx, t, T[0], T[1], T[2], gsS(Zh) * 2.2, 0.42, 1.0);
    const gy = gsY(0, Zh); { const g = ctx.createLinearGradient(0, gy - 120, 0, gy + 260); g.addColorStop(0, 'rgba(100,84,42,0)'); g.addColorStop(1, 'rgba(100,84,42,0.93)'); ctx.fillStyle = g; ctx.fillRect(0, gy - 120, W, H); }
    gsFogSprites(ctx, t, { n: 46, a: 0.6, seed: 52, y0: gy - 60, y1: Math.max(gy + 260, H), r0: 170, r1: 340, v: 70, flat: 0.55, col: '#7e6a34' });
    Object.assign(GSV, gv); gsSootSpecks(ctx, t, 150);
}
// ---------------------------------------------------------------- B1 · 26.866 - 28.657 · A LIGHT
// Black-yellow murk. One small light swings in it; behind, two dim eyes open, and something huge takes shape.
shot(GS_T(16, 1), GS_T(17, 1), (ctx, lt, t, dur) => { const u = easeInOut(clamp(lt / dur), 1.5); gsGuide(ctx, t, lt, { zh: lerp(3.7, 2.5, u), zb: lerp(8.0, 5.9, u), vis: lerp(4, 7.5, u), eye: 1.0, vy: lerp(850, 790, u), xh: -0.16, lk: smooth(span(lt, 0.25, 1.1)) }); }, { post: GSP.dark });
// ---------------------------------------------------------------- B2 · 28.657 - 31.343 · GUIDED ON FOOT
shot(GS_T(17, 1), GS_T(18, 3), (ctx, lt, t, dur) => { const u = lt / dur; gsGuide(ctx, t, lt + 1.79, { zh: lerp(1.98, 1.8, u), zb: lerp(5.2, 4.7, u), vis: 9, eye: 1.0, vy: 740, xb: -0.82, xh: -0.2 }); }, { post: GSP.dark });
// ---------------------------------------------------------------- B3 · 31.343 - 32.239 · THE DRIVER
shot(GS_T(18, 3), GS_T(19, 1), (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: 6 * Math.sin(lt * 3), y: 0, z: 1.02 + 0.04 * u, r: 0 }, sw = Math.sin(t * 2.4); ctx.fillStyle = '#1a140a'; ctx.fillRect(0, 0, W, H);
    layer(ctx, cam, 0.8, () => { ctx.fillStyle = lg(ctx, 0, 200, 0, 1300, [[0, '#2a2016'], [1, '#141008']]); ctx.fillRect(-60, 0, W + 120, 1500); ctx.fillStyle = '#4a1a14'; ctx.fillRect(-60, 0, 260, 1500); ctx.fillStyle = 'rgba(255,200,110,0.25)'; ctx.fillRect(840, 260, 170, 420);
        const P = gsHarry({ name: 'driver', moustache: 0, clipped: 0, stubble: 0.5, w: 1.1, jawW: 1.1, age: 0.6, gaunt: 0, hairCol: '#8a8278', skin: TT_SKIN.old, iris: '#4a4a3a', noseW: 1.25, noseLong: 0.3, eyeTilt: -0.1, seed: 77, browW: 1.4 });
        ttFace(ctx, 530, 700 + 10 * smooth(u), 1.12, P, Object.assign({}, TT_EX0, { yaw: 0.05 * sw, pitch: 0.1, squint: 0.55, browIn: 0.9, browDown: 0.3, lookX: 0.5 * sw, lookY: 0.35, frown: 0.7, press: 0.5, jaw: 0, sweat: 0.4, shoulders: 0.5, breath: Math.sin(lt * 5) * 0.4 }), { x: -0.3, key: '#ffdf9a', amb: '#2a2010', rim: '#ffcf80', rimK: 0.9, k: 1 }, t);
        // the big wheel, his hands on it
        ctx.strokeStyle = '#0e0c0c'; ctx.lineWidth = 46; ctx.beginPath(); ctx.ellipse(530, 1480, 400, 250, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke(); ctx.strokeStyle = 'rgba(255,220,150,0.35)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(530, 1470, 408, 258, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); const wr = 0.03 * Math.sin(lt * 4); gsFist(ctx, 250, 1370, 0.72, -0.5 + wr, TT_SKIN.old, { lx: 0.4, mirror: true }); gsFist(ctx, 810, 1370, 0.72, 0.5 + wr, TT_SKIN.old, { lx: -0.4 }); });
    bd2Light(ctx, '#6a5c40', [{ x: 540 + 260 * sw, y: 1150, r: 900, c: '#fff0c0', k: 0.8 }, { x: 880, y: 460, r: 600, c: '#ffc060', k: 0.4 }]);
    // the windscreen: soot film, the wiper's clean arc, the torch swinging as a reflection
    layer(ctx, cam, 1, () => { const wa = -0.5 + 1.0 * Math.abs(Math.sin(lt * 2.6)), cx = 540, cy = 250; ctx.save(); const c = pooled('gsFilm', 540, 960), x = c.getContext('2d'); x.fillStyle = 'rgba(120,102,50,0.42)'; x.fillRect(0, 0, 540, 960); const r = rngFrom(8); for (let k = 0; k < 500; k++) { x.fillStyle = `rgba(30,22,8,${0.1 + r() * 0.35})`; x.beginPath(); x.arc(r() * 540, r() * 960, 0.8 + r() * 2.4, 0, TAU); x.fill(); } x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,0.86)'; x.beginPath(); x.moveTo(cx / 2, cy / 2); x.arc(cx / 2, cy / 2, 400, Math.PI / 2 - 0.62, Math.PI / 2 + 0.62); x.closePath(); x.fill(); x.globalCompositeOperation = 'source-over'; ctx.drawImage(c, 0, 0, W, H); ctx.restore();
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(-wa); ctx.strokeStyle = '#0c0a0a'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 560); ctx.stroke(); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-14, 180); ctx.lineTo(-14, 780); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(255,240,200,0.07)'; ctx.beginPath(); ctx.moveTo(160, 1300); ctx.lineTo(420, 200); ctx.lineTo(560, 200); ctx.lineTo(300, 1300); ctx.fill(); ctx.restore(); glow(ctx, 540 + 300 * sw, 1120, 300, '#fff0c0', 0.35); glow(ctx, 540 + 300 * sw, 1120, 40, '#ffffff', 0.8);
        // the cab front around the glass
        ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, '#7a1012'], [0.3, '#c02420'], [1, '#6a0e10']]); ctx.beginPath(); ctx.rect(-100, -100, W + 200, H + 200); ctx.roundRect(70, 200, 940, 1180, 70); ctx.fill('evenodd'); ctx.strokeStyle = '#0e0a0a'; ctx.lineWidth = 22; ctx.beginPath(); ctx.roundRect(70, 200, 940, 1180, 70); ctx.stroke(); ctx.strokeStyle = 'rgba(255,220,180,0.35)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(54, 184, 972, 1212, 82); ctx.stroke(); ctx.fillStyle = '#e8d8a8'; ctx.fillRect(-100, 1470, W + 200, 60); ctx.fillStyle = 'rgba(30,8,6,0.5)'; ctx.fillRect(-100, 1530, W + 200, 8); const r3 = rngFrom(3); for (let k = 0; k < 60; k++) { ctx.fillStyle = `rgba(20,12,6,${0.05 + r3() * 0.14})`; ctx.fillRect(r3() * W, 1400 + r3() * 100, 4 + r3() * 8, 60 + r3() * 300); } });
    gsFogSprites(ctx, t, { n: 18, a: 0.3, seed: 66, r0: 240, r1: 480, v: 120, col: '#94803e' }); gsSootSpecks(ctx, t, 90);
}, { post: GSP.dark });
// ---------------------------------------------------------------- B4 · 32.239 - 34.030 · THE BLIND CITY
// The torch passes along the kerb: a taxi left with its door open, people feeling their way by the railings.
shot(GS_T(19, 1), GS_T(20, 1), (ctx, lt, t, dur) => {
    const u = lt / dur, tr = lerp(0, 620, u), G = 1270; gsMurk(ctx, t, '#8a7438', '#3a2e14');
    const far = 0.35 * tr; for (let k = 0; k < 4; k++) { const x = 60 + k * 420 - far; ctx.save(); ctx.globalAlpha = 0.35; ctx.filter = 'blur(6px)'; ctx.fillStyle = '#2e2412'; ctx.fillRect(x, 250, 400, 1050); ctx.fillStyle = '#e8b050'; for (const [a, b] of [[50, 400], [240, 400], [50, 700], [240, 700]]) if ((k + a + b) % 3) ctx.fillRect(x + a, b, 90, 170); ctx.restore(); glow(ctx, x + 120, 480, 220, '#ffc050', 0.18); }
    ctx.fillStyle = lg(ctx, 0, G - 100, 0, H, [[0, 'rgba(60,48,24,0)'], [0.25, '#4e4224'], [1, '#2a2210']]); ctx.fillRect(0, G - 100, W, H); gsFogSprites(ctx, t, { n: 24, a: 0.45, seed: 18, y0: 200, y1: 1300, r0: 240, r1: 460, v: 40, col: '#7a6630' });
    const mist = (fn, a) => { const c = pooled('gsMist', W, H), x = c.getContext('2d'); fn(x); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(104,88,42,${a})`; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; ctx.drawImage(c, 0, 0); };
    // the lamp and the abandoned taxi, headlight still burning
    mist(c => { const tex = gsTaxiSideTex(), w = 940, h = w * tex.height / tex.width, x = 420 - tr * 0.75; c.fillStyle = 'rgba(0,0,0,0.5)'; ellipse(c, x + w / 2, G - 6, w * 0.5, 26); c.fill(); c.drawImage(tex, x, G - h, w, h); c.save(); c.translate(x + w * 0.44, G - h * 0.86); c.transform(-0.42, 0.1, 0, 1, 0, 0); c.fillStyle = '#16141a'; c.strokeStyle = TT_INK; c.lineWidth = 5; c.beginPath(); c.roundRect(0, 0, 230, h * 0.7, 20); c.fill(); c.stroke(); c.fillStyle = 'rgba(160,140,80,0.55)'; c.beginPath(); c.roundRect(24, 22, 180, h * 0.26, 14); c.fill(); c.restore(); }, 0.42);
    { const x = 420 - tr * 0.75; gsBeam(ctx, t, x + 14, G - 150, Math.PI - 0.06, 560, 0.24, 0.55 + 0.1 * Math.sin(t * 17)); }
    // four people, each feeling a way forward
    const ppl = [[41, 'm', 130, 0.92, 1, 0.34], [52, 'f', 560, 0.95, 1, 0.3], [96, 'f', 1190, 0.9, -1, 0.26], [63, 'm', 1640, 1.0, -1, 0.12]];
    ppl.forEach(([sd, sx, x0, s, d, a], i) => mist(c => { const x = x0 - tr * 0.95 + d * lt * 70, g = Math.sin(t * 2.2 + i * 2); contactShadow(c, x, G + 40, 130, 0.4); ttFigure(c, x, G + 40, s, gsLondoner(sd, { sex: sx, P: { mask: i !== 1 } }), ttWalkPose(t + i * 0.6, { cad: 0.62, step: 105, hy: -6, handN: [210 + 26 * g, 90 + 24 * g], handF: [170 - 20 * g, 150 - 24 * g], over: { dir: d, turn: 0.35, headY: 16, headTurn: 0.3 * g, curlN: 0.15, curlF: 0.2, ex: { wide: 0.6, browIn: 0.9, browUp: 0.8, lookX: 0.6 * g, jaw: 0.1, pallor: 0.3 } } }), { x: 0.4, key: '#ecd49a', amb: '#2e2614', rim: '#ffe0a0', rimK: 1, k: 1 }, t); }, a));
    // the torch's pool of light passes over them
    const lx = 260 + 560 * Math.sin(u * 2.6); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rg(ctx, lx, 1000, 140, 900, [[0, 'rgb(255,246,220)'], [0.5, 'rgb(206,188,146)'], [1, 'rgb(128,110,70)']]); ctx.fillRect(0, 0, W, H); ctx.restore(); glow(ctx, lx, 960, 620, '#ffe4a0', 0.2);
    // foreground railings slide by, out of focus
    ctx.save(); ctx.filter = 'blur(6px)'; ctx.fillStyle = '#0c0a08'; ctx.fillRect(0, 1620, W, 26); for (let k = -1; k < 22; k++) { const x = k * 96 - ((tr * 1.7) % 96); ctx.fillRect(x, 1560, 20, 460); ctx.beginPath(); ctx.moveTo(x - 9, 1565); ctx.lineTo(x + 10, 1506); ctx.lineTo(x + 29, 1565); ctx.fill(); } ctx.restore();
    gsFogSprites(ctx, t, { n: 26, a: 0.42, seed: 24, y0: 1150, y1: 1900, r0: 220, r1: 440, v: 90, flat: 0.55, col: '#7e6a34' }); gsSootSpecks(ctx, t, 140);
}, { post: GSP.dark });
